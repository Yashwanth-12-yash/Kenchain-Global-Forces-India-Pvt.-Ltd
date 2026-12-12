import json
import math
import os
import re
from collections import Counter
from pathlib import Path
from typing import Dict, List, Tuple
import httpx
from sqlalchemy.orm import Session
from models import KnowledgeChunk

KNOWLEDGE_DIR = Path(__file__).resolve().parent / "knowledge"
STOPWORDS = {
    "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
    "into", "across", "your", "our", "you", "can", "will", "have", "has", "about",
    "what", "which", "who", "how", "when", "where", "all", "also", "more", "than",
}


def _tokenize(text: str) -> List[str]:
    tokens = re.findall(r"[a-z0-9]{2,}", text.lower())
    return [t for t in tokens if t not in STOPWORDS]


def _local_vector(text: str) -> Dict[str, float]:
    """Deterministic normalized term-frequency vector for zero-dependency vector search."""
    tokens = _tokenize(text)
    if not tokens:
        return {}
    counts = Counter(tokens)
    # Add bigrams for stronger phrase matching (e.g. "solar power", "make india")
    for i in range(len(tokens) - 1):
        counts[f"{tokens[i]}_{tokens[i+1]}"] += 0.8
    norm = math.sqrt(sum(v * v for v in counts.values())) or 1.0
    return {k: round(v / norm, 6) for k, v in counts.items()}


def _cosine_sparse(a: Dict[str, float], b: Dict[str, float]) -> float:
    if not a or not b:
        return 0.0
    if len(a) > len(b):
        a, b = b, a
    return sum(val * b.get(key, 0.0) for key, val in a.items())


def _cosine_dense(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return dot / (na * nb)


def chunk_markdown_documents() -> List[Dict]:
    """Ingest markdown files from backend/knowledge and split into overlapping section chunks."""
    chunks: List[Dict] = []
    if not KNOWLEDGE_DIR.exists():
        return chunks

    for doc_path in sorted(KNOWLEDGE_DIR.glob("*.md")):
        raw = doc_path.read_text(encoding="utf-8")
        sections = re.split(r"(?m)^##\s+", raw)
        idx = 0
        for sec in sections:
            sec = sec.strip()
            if not sec:
                continue
            lines = sec.splitlines()
            title = lines[0].lstrip("# ").strip()
            body = "\n".join(lines[1:]).strip() if len(lines) > 1 else title
            if not body:
                continue

            # Split large sections cleanly on sentence/whitespace boundaries
            max_len = 750
            if len(body) <= max_len:
                chunks.append(
                    {
                        "source_doc": doc_path.name,
                        "chunk_index": idx,
                        "title": title,
                        "content": f"{title}: {body}",
                    }
                )
                idx += 1
            else:
                paragraphs = [p.strip() for p in re.split(r"\n+", body) if p.strip()]
                current = ""
                for para in paragraphs:
                    if current and len(current) + len(para) + 1 > max_len:
                        chunks.append(
                            {
                                "source_doc": doc_path.name,
                                "chunk_index": idx,
                                "title": title,
                                "content": f"{title}: {current.strip()}",
                            }
                        )
                        idx += 1
                        current = para
                    else:
                        current = f"{current}\n{para}".strip() if current else para
                if current:
                    chunks.append(
                        {
                            "source_doc": doc_path.name,
                            "chunk_index": idx,
                            "title": title,
                            "content": f"{title}: {current.strip()}",
                        }
                    )
                    idx += 1
    return chunks


def _fetch_openai_embeddings(texts: List[str]) -> Tuple[List[List[float]], str] | None:
    api_key = os.environ.get("OPENAI_API_KEY", "").strip()
    if not api_key:
        return None
    model = os.environ.get("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small").strip()
    try:
        with httpx.Client(timeout=12.0) as client:
            resp = client.post(
                "https://api.openai.com/v1/embeddings",
                headers={"Authorization": f"Bearer {api_key}"},
                json={"model": model, "input": texts},
            )
            if resp.status_code == 200:
                data = resp.json().get("data", [])
                vectors = [item["embedding"] for item in data]
                if len(vectors) == len(texts):
                    return vectors, "openai"
    except Exception:
        return None
    return None


def ensure_knowledge_indexed(db: Session, force_reindex: bool = False) -> int:
    """Ensure company documents are chunked, embedded, and stored in SQL."""
    existing_count = db.query(KnowledgeChunk).count()
    if existing_count > 0 and not force_reindex:
        return existing_count

    if force_reindex:
        db.query(KnowledgeChunk).delete()
        db.commit()

    raw_chunks = chunk_markdown_documents()
    if not raw_chunks:
        return 0

    texts = [c["content"] for c in raw_chunks]
    openai_result = _fetch_openai_embeddings(texts)

    for i, chunk in enumerate(raw_chunks):
        local_vec = _local_vector(chunk["content"])
        payload = {"local": local_vec}
        provider = "local-tfidf"
        if openai_result:
            payload["openai"] = openai_result[0][i]
            provider = "openai+local"

        db.add(
            KnowledgeChunk(
                source_doc=chunk["source_doc"],
                chunk_index=chunk["chunk_index"],
                title=chunk["title"],
                content=chunk["content"],
                embedding_json=json.dumps(payload),
                embedding_provider=provider,
            )
        )
    db.commit()
    return len(raw_chunks)


def retrieve_relevant_chunks(db: Session, query: str, top_k: int = 3) -> List[Dict]:
    """Run vector similarity search across indexed knowledge chunks."""
    ensure_knowledge_indexed(db)
    chunks = db.query(KnowledgeChunk).all()
    if not chunks:
        return []

    query_openai_vec = None
    has_openai_chunks = any("openai" in (c.embedding_provider or "") for c in chunks)
    if has_openai_chunks:
        emb = _fetch_openai_embeddings([query])
        if emb:
            query_openai_vec = emb[0][0]

    query_local_vec = _local_vector(query)
    scored: List[Dict] = []

    for c in chunks:
        emb_data = json.loads(c.embedding_json)
        if query_openai_vec and isinstance(emb_data.get("openai"), list):
            sim = _cosine_dense(query_openai_vec, emb_data["openai"])
        else:
            sim = _cosine_sparse(query_local_vec, emb_data.get("local", {}))

        scored.append(
            {
                "id": c.id,
                "title": c.title,
                "source_doc": c.source_doc,
                "content": c.content,
                "score": round(float(sim), 4),
            }
        )

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_k]


def _detect_suggested_actions(query: str) -> List[Dict]:
    q = query.lower()
    actions = []
    if any(k in q for k in ["quote", "rfq", "budget", "price", "proposal", "enquir"]):
        actions.append({"label": "Submit Smart RFQ", "route": "/rfq"})
    if any(k in q for k in ["track", "status", "reference", "kgf-"]):
        actions.append({"label": "Track Enquiry / Application", "route": "/track"})
    if any(k in q for k in ["recommend", "which division", "best fit", "suggest"]):
        actions.append({"label": "Try Division Recommender", "route": "/recommender"})
    if any(k in q for k in ["job", "career", "apply", "resume", "hiring", "vacancy"]):
        actions.append({"label": "Explore Careers", "route": "/careers"})
    if not actions:
        actions.append({"label": "Explore All 10 Divisions", "route": "/divisions"})
        actions.append({"label": "Request a Quotation", "route": "/rfq"})
    return actions[:3]


def _synthesize_local_rag_answer(query: str, chunks: List[Dict]) -> str:
    if not chunks or chunks[0]["score"] <= 0.02:
        return (
            "Here is what I can confirm from verified Kenchain Global Forces India Pvt. Ltd. records: "
            "KGFIPL operates across 10 business divisions including Construction, Mining & Woodwork, "
            "Renewable Energy, Manufacturing, Agriculture & Farming, EV Vehicle & Equipment, Electrical & Electronics, "
            "Import & Export, Finance & Education, Security & Manpower Supply, and Hospitality & Adventures. "
            "For tailored assistance, you can submit a Smart RFQ at /rfq or contact kenchain@kgfipl.com."
        )

    top = chunks[0]
    supporting = chunks[1] if len(chunks) > 1 and chunks[1]["score"] > 0.06 else None
    lines = [
        f"Based on verified Kenchain documentation ({top['title']}):",
        "",
        top["content"].replace(f"{top['title']}: ", "", 1),
    ]
    if supporting:
        lines.extend(
            [
                "",
                f"Related context ({supporting['title']}):",
                supporting["content"].replace(f"{supporting['title']}: ", "", 1),
            ]
        )
    return "\n".join(lines)


def answer_query(db: Session, query: str) -> Dict:
    """Execute full RAG pipeline: retrieve top chunks -> generate grounded response."""
    chunks = retrieve_relevant_chunks(db, query, top_k=3)
    actions = _detect_suggested_actions(query)

    sources = [
        {
            "title": c["title"],
            "source_doc": c["source_doc"],
            "relevance": round(c["score"] * 100, 1),
        }
        for c in chunks
        if c["score"] > 0.01
    ]

    api_key = os.environ.get("OPENAI_API_KEY", "").strip()
    if api_key and chunks:
        model = os.environ.get("OPENAI_CHAT_MODEL", "gpt-4o-mini").strip()
        context_block = "\n\n".join(
            f"[Source: {c['title']} ({c['source_doc']})]\n{c['content']}" for c in chunks
        )
        system_prompt = (
            "You are the official Kenchain Global Forces India Pvt. Ltd. (KGFIPL) AI Business Assistant. "
            "Answer strictly using the provided verified company context. Do not invent phone numbers, "
            "awards, client names, financial numbers, or unverified claims. Keep answers concise, "
            "professional, and actionable (directing users to /rfq, /recommender, /track, /careers, or "
            "verified emails like kenchain@kgfipl.com when relevant)."
        )
        try:
            with httpx.Client(timeout=18.0) as client:
                resp = client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {api_key}"},
                    json={
                        "model": model,
                        "temperature": 0.2,
                        "max_tokens": 360,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {
                                "role": "user",
                                "content": f"Verified Context:\n{context_block}\n\nUser Question: {query}",
                            },
                        ],
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    content = data["choices"][0]["message"]["content"].strip()
                    return {
                        "answer": content,
                        "sources": sources,
                        "mode": "live-openai-rag",
                        "suggested_actions": actions,
                    }
        except Exception:
            pass

    return {
        "answer": _synthesize_local_rag_answer(query, chunks),
        "sources": sources,
        "mode": "local-rag-demo",
        "suggested_actions": actions,
    }


def get_rag_status(db: Session) -> Dict:
    count = ensure_knowledge_indexed(db)
    sample = db.query(KnowledgeChunk).first()
    has_key = bool(os.environ.get("OPENAI_API_KEY", "").strip())
    return {
        "chunks_indexed": count,
        "embedding_provider": sample.embedding_provider if sample else "local-tfidf",
        "llm_configured": has_key,
        "mode": "live-openai-rag" if has_key else "local-rag-demo",
    }
