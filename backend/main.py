import json
import os
import random
import re
import shutil
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import Base, SessionLocal, engine, get_db, get_db_dialect
from models import (
    CareerApplication,
    CareerStatusHistory,
    ChatMessage,
    Enquiry,
    EnquiryStatusHistory,
)
from rag import answer_query, ensure_knowledge_indexed, get_rag_status
from recommender import recommend_divisions

BASE_DIR = Path(__file__).resolve().parent
IS_VERCEL = bool(os.environ.get("VERCEL"))
UPLOAD_ROOT = Path("/tmp/kenchain_uploads") if IS_VERCEL else (BASE_DIR / "uploads")
RFQ_UPLOAD_DIR = UPLOAD_ROOT / "rfq"
RESUME_UPLOAD_DIR = UPLOAD_ROOT / "resumes"
RFQ_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
RESUME_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_RESUME_EXTS = {".pdf", ".doc", ".docx"}
ALLOWED_RFQ_EXTS = {".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg", ".xlsx", ".csv"}

ENQUIRY_STATUSES = [
    "Submitted",
    "In Review",
    "Quoted",
    "In Progress",
    "Completed",
    "Closed",
]

CAREER_STATUSES = [
    "Submitted",
    "Under Review",
    "Shortlisted",
    "Interview",
    "Selected",
    "Rejected",
]

ADMIN_ACCESS_KEY = os.environ.get("ADMIN_ACCESS_KEY", "kenchain-admin-2026").strip()

app = FastAPI(
    title="Kenchain Global Forces 2.0 API",
    description="Enterprise FastAPI backend for Kenchain 2.0: Smart RFQ, Tracking, BI Analytics, Recommender & RAG Assistant.",
    version="2.0.0",
)

cors_origins = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]
vercel_url = os.environ.get("VERCEL_URL", "").strip()
if vercel_url:
    cors_origins.append(f"https://{vercel_url}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def init_app_state() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        ensure_knowledge_indexed(db, force_reindex=False)
    finally:
        db.close()


@app.on_event("startup")
def on_startup() -> None:
    init_app_state()


init_app_state()


# ---------------------------------------------------------------------------
# Helpers & Validation
# ---------------------------------------------------------------------------
def _validate_email(email: str) -> str:
    cleaned = (email or "").strip().lower()
    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", cleaned):
        raise HTTPException(status_code=422, detail="Please provide a valid email address.")
    return cleaned


def _validate_phone(phone: str) -> str:
    cleaned = (phone or "").strip()
    digits = re.sub(r"\D", "", cleaned)
    if len(digits) < 7 or len(digits) > 15:
        raise HTTPException(status_code=422, detail="Please provide a valid phone number (7–15 digits).")
    return cleaned


def _generate_ref(prefix: str, db: Session, model) -> str:
    year = datetime.now(timezone.utc).year
    for _ in range(15):
        suffix = random.randint(3000, 9999)
        candidate = f"{prefix}-{year}-{suffix}"
        if not db.query(model.id).filter(model.reference_id == candidate).first():
            return candidate
    raise HTTPException(status_code=500, detail="Could not generate unique reference ID.")


def _save_upload(file: UploadFile, dest_dir: Path, allowed_exts: set, max_mb: int) -> tuple[str, str]:
    orig_name = Path(file.filename or "document").name
    ext = Path(orig_name).suffix.lower()
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=422,
            detail=f"Unsupported file type '{ext}'. Allowed: {', '.join(sorted(allowed_exts))}",
        )
    content = file.file.read()
    if len(content) > max_mb * 1024 * 1024:
        raise HTTPException(status_code=422, detail=f"File exceeds {max_mb} MB size limit.")
    safe_stem = re.sub(r"[^a-zA-Z0-9_-]", "_", Path(orig_name).stem)[:48] or "file"
    stored_name = f"{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}_{random.randint(100,999)}_{safe_stem}{ext}"
    target_path = dest_dir / stored_name
    target_path.write_bytes(content)
    return orig_name, stored_name


def _require_admin(x_admin_key: Optional[str] = Header(default=None)):
    if x_admin_key != ADMIN_ACCESS_KEY:
        raise HTTPException(status_code=401, detail="Invalid or missing admin access key.")


def _serialize_enquiry(enq: Enquiry, include_history: bool = False) -> dict:
    data = {
        "id": enq.id,
        "reference_id": enq.reference_id,
        "enquiry_type": enq.enquiry_type,
        "customer_name": enq.customer_name,
        "company_name": enq.company_name,
        "email": enq.email,
        "phone": enq.phone,
        "division": enq.division,
        "subject": enq.subject,
        "requirement": enq.requirement,
        "estimated_budget": enq.estimated_budget,
        "expected_timeline": enq.expected_timeline,
        "document_filename": enq.document_filename,
        "document_stored": enq.document_path,
        "status": enq.status,
        "latest_update": enq.latest_update,
        "created_at": enq.created_at.isoformat() if enq.created_at else None,
        "updated_at": enq.updated_at.isoformat() if enq.updated_at else None,
    }
    if include_history:
        data["history"] = [
            {
                "id": h.id,
                "status": h.status,
                "note": h.note,
                "updated_by": h.updated_by,
                "created_at": h.created_at.isoformat() if h.created_at else None,
            }
            for h in enq.history
        ]
    return data


def _serialize_career(app_obj: CareerApplication, include_history: bool = False) -> dict:
    data = {
        "id": app_obj.id,
        "reference_id": app_obj.reference_id,
        "full_name": app_obj.full_name,
        "email": app_obj.email,
        "phone": app_obj.phone,
        "position": app_obj.position,
        "experience": app_obj.experience,
        "message": app_obj.message,
        "resume_filename": app_obj.resume_filename,
        "resume_stored": app_obj.resume_path,
        "status": app_obj.status,
        "latest_update": app_obj.latest_update,
        "created_at": app_obj.created_at.isoformat() if app_obj.created_at else None,
        "updated_at": app_obj.updated_at.isoformat() if app_obj.updated_at else None,
    }
    if include_history:
        data["history"] = [
            {
                "id": h.id,
                "status": h.status,
                "note": h.note,
                "updated_by": h.updated_by,
                "created_at": h.created_at.isoformat() if h.created_at else None,
            }
            for h in app_obj.history
        ]
    return data


# ---------------------------------------------------------------------------
# Pydantic Schemas
# ---------------------------------------------------------------------------
class ContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: str
    phone: str
    subject: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=10, max_length=4000)


class TrackRequest(BaseModel):
    reference_id: str = Field(..., min_length=4, max_length=40)
    email: str


class StatusUpdatePayload(BaseModel):
    status: str
    note: str = Field(..., min_length=2, max_length=500)
    updated_by: str = Field(default="Admin Coordinator", max_length=80)


class RecommendPayload(BaseModel):
    requirement: str = Field(..., min_length=5, max_length=2000)
    industry: str = Field(default="")
    expectations: List[str] = Field(default_factory=list)
    budget: str = Field(default="")
    timeline: str = Field(default="")


class ChatPayload(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)
    session_id: str = Field(default="default-session", max_length=64)


# ---------------------------------------------------------------------------
# Public Endpoints
# ---------------------------------------------------------------------------
@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    rag_info = get_rag_status(db)
    return {
        "status": "ok",
        "service": "Kenchain 2.0 Backend",
        "database_dialect": get_db_dialect(),
        "rag": rag_info,
    }


@app.post("/api/rfq")
def create_rfq(
    customer_name: str = Form(...),
    company_name: str = Form(""),
    email: str = Form(...),
    phone: str = Form(...),
    division: str = Form(...),
    requirement: str = Form(...),
    estimated_budget: str = Form(""),
    expected_timeline: str = Form(""),
    document: Optional[UploadFile] = File(default=None),
    db: Session = Depends(get_db),
):
    if len(customer_name.strip()) < 2:
        raise HTTPException(status_code=422, detail="Customer name is required.")
    if len(requirement.strip()) < 10:
        raise HTTPException(status_code=422, detail="Please describe your requirement (min 10 characters).")
    if not division.strip():
        raise HTTPException(status_code=422, detail="Please select a business division.")

    clean_email = _validate_email(email)
    clean_phone = _validate_phone(phone)

    orig_doc = None
    stored_doc = None
    if document and document.filename:
        orig_doc, stored_doc = _save_upload(document, RFQ_UPLOAD_DIR, ALLOWED_RFQ_EXTS, max_mb=10)

    ref_id = _generate_ref("KGF-RFQ", db, Enquiry)
    enq = Enquiry(
        reference_id=ref_id,
        enquiry_type="RFQ",
        customer_name=customer_name.strip(),
        company_name=company_name.strip() or None,
        email=clean_email,
        phone=clean_phone,
        division=division.strip(),
        subject=f"RFQ: {division.strip()}",
        requirement=requirement.strip(),
        estimated_budget=estimated_budget.strip() or "Not specified",
        expected_timeline=expected_timeline.strip() or "Not specified",
        document_filename=orig_doc,
        document_path=stored_doc,
        status="Submitted",
        latest_update=f"RFQ submitted for {division.strip()} and queued for technical review.",
    )
    db.add(enq)
    db.flush()

    db.add(
        EnquiryStatusHistory(
            enquiry_id=enq.id,
            status="Submitted",
            note=f"Smart RFQ created ({ref_id}) for {division.strip()}.",
            updated_by="Customer Portal",
        )
    )
    db.commit()
    db.refresh(enq)
    return _serialize_enquiry(enq, include_history=True)


@app.post("/api/contact")
def create_contact_enquiry(payload: ContactCreate, db: Session = Depends(get_db)):
    clean_email = _validate_email(payload.email)
    clean_phone = _validate_phone(payload.phone)
    ref_id = _generate_ref("KGF-ENQ", db, Enquiry)

    enq = Enquiry(
        reference_id=ref_id,
        enquiry_type="CONTACT",
        customer_name=payload.name.strip(),
        company_name=None,
        email=clean_email,
        phone=clean_phone,
        division=payload.subject.strip(),
        subject=payload.subject.strip(),
        requirement=payload.message.strip(),
        estimated_budget="N/A",
        expected_timeline="N/A",
        status="Submitted",
        latest_update="Official enquiry received by Kenchain Corporate Desk.",
    )
    db.add(enq)
    db.flush()

    db.add(
        EnquiryStatusHistory(
            enquiry_id=enq.id,
            status="Submitted",
            note=f"Contact enquiry registered ({ref_id}).",
            updated_by="Customer Portal",
        )
    )
    db.commit()
    db.refresh(enq)
    return _serialize_enquiry(enq, include_history=True)


@app.post("/api/track")
def track_enquiry(payload: TrackRequest, db: Session = Depends(get_db)):
    ref = payload.reference_id.strip().upper()
    clean_email = _validate_email(payload.email)

    enq = (
        db.query(Enquiry)
        .filter(Enquiry.reference_id == ref, Enquiry.email == clean_email)
        .first()
    )
    if not enq:
        raise HTTPException(
            status_code=404,
            detail="No enquiry found matching that Reference ID and registered email address.",
        )
    return _serialize_enquiry(enq, include_history=True)


@app.post("/api/careers")
def submit_career_application(
    full_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    position: str = Form(...),
    experience: str = Form("1–2 years"),
    message: str = Form(""),
    resume: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    if len(full_name.strip()) < 2:
        raise HTTPException(status_code=422, detail="Full name is required.")
    if not position.strip():
        raise HTTPException(status_code=422, detail="Position / area of interest is required.")

    clean_email = _validate_email(email)
    clean_phone = _validate_phone(phone)
    orig_resume, stored_resume = _save_upload(resume, RESUME_UPLOAD_DIR, ALLOWED_RESUME_EXTS, max_mb=5)

    ref_id = _generate_ref("KGF-APP", db, CareerApplication)
    app_obj = CareerApplication(
        reference_id=ref_id,
        full_name=full_name.strip(),
        email=clean_email,
        phone=clean_phone,
        position=position.strip(),
        experience=experience.strip() or "1–2 years",
        message=message.strip() or None,
        resume_filename=orig_resume,
        resume_path=stored_resume,
        status="Submitted",
        latest_update="Application and resume received by Kenchain Talent Desk.",
    )
    db.add(app_obj)
    db.flush()

    db.add(
        CareerStatusHistory(
            application_id=app_obj.id,
            status="Submitted",
            note=f"Application submitted ({ref_id}) with resume {orig_resume}.",
            updated_by="Applicant Portal",
        )
    )
    db.commit()
    db.refresh(app_obj)
    return _serialize_career(app_obj, include_history=True)


@app.post("/api/careers/track")
def track_career_application(payload: TrackRequest, db: Session = Depends(get_db)):
    ref = payload.reference_id.strip().upper()
    clean_email = _validate_email(payload.email)

    app_obj = (
        db.query(CareerApplication)
        .filter(CareerApplication.reference_id == ref, CareerApplication.email == clean_email)
        .first()
    )
    if not app_obj:
        raise HTTPException(
            status_code=404,
            detail="No career application found matching that Reference ID and email address.",
        )
    return _serialize_career(app_obj, include_history=True)


@app.post("/api/recommend")
def recommend_division_endpoint(payload: RecommendPayload):
    return recommend_divisions(
        requirement=payload.requirement,
        industry=payload.industry,
        expectations=payload.expectations,
        budget=payload.budget,
        timeline=payload.timeline,
    )


@app.get("/api/assistant/status")
def assistant_status(db: Session = Depends(get_db)):
    return get_rag_status(db)


@app.post("/api/assistant/chat")
def assistant_chat(payload: ChatPayload, db: Session = Depends(get_db)):
    user_msg = payload.message.strip()
    if not user_msg:
        raise HTTPException(status_code=422, detail="Message cannot be empty.")

    db.add(
        ChatMessage(
            session_id=payload.session_id,
            role="user",
            content=user_msg,
            mode="user-input",
        )
    )

    result = answer_query(db, user_msg)

    db.add(
        ChatMessage(
            session_id=payload.session_id,
            role="assistant",
            content=result["answer"],
            sources_json=json.dumps(result["sources"]),
            mode=result["mode"],
        )
    )
    db.commit()
    return result


# ---------------------------------------------------------------------------
# Admin / Business Intelligence Dashboard Endpoints
# ---------------------------------------------------------------------------
@app.get("/api/admin/dashboard")
def admin_dashboard(db: Session = Depends(get_db), _=Depends(_require_admin)):
    enquiries = db.query(Enquiry).order_by(Enquiry.created_at.desc()).all()
    careers = db.query(CareerApplication).order_by(CareerApplication.created_at.desc()).all()

    pending_statuses = {"Submitted", "In Review", "Quoted", "In Progress"}
    completed_statuses = {"Completed", "Closed"}

    total_enquiries = len(enquiries)
    pending_enquiries = sum(1 for e in enquiries if e.status in pending_statuses)
    completed_enquiries = sum(1 for e in enquiries if e.status in completed_statuses)
    career_count = len(careers)

    division_counts = Counter(e.division for e in enquiries)
    division_analytics = [
        {"division": div, "count": cnt}
        for div, cnt in division_counts.most_common()
    ]

    monthly_map = defaultdict(int)
    for e in enquiries:
        if e.created_at:
            monthly_map[e.created_at.strftime("%Y-%m")] += 1
    monthly_trends = [
        {"month": m, "count": monthly_map[m]} for m in sorted(monthly_map.keys())
    ]

    recent_enq_events = (
        db.query(EnquiryStatusHistory)
        .order_by(EnquiryStatusHistory.created_at.desc())
        .limit(8)
        .all()
    )
    recent_car_events = (
        db.query(CareerStatusHistory)
        .order_by(CareerStatusHistory.created_at.desc())
        .limit(8)
        .all()
    )

    activities = []
    for ev in recent_enq_events:
        activities.append(
            {
                "id": f"enq-{ev.id}",
                "type": "Enquiry",
                "reference_id": ev.enquiry.reference_id if ev.enquiry else "",
                "status": ev.status,
                "note": ev.note,
                "updated_by": ev.updated_by,
                "created_at": ev.created_at.isoformat() if ev.created_at else "",
            }
        )
    for ev in recent_car_events:
        activities.append(
            {
                "id": f"car-{ev.id}",
                "type": "Career",
                "reference_id": ev.application.reference_id if ev.application else "",
                "status": ev.status,
                "note": ev.note,
                "updated_by": ev.updated_by,
                "created_at": ev.created_at.isoformat() if ev.created_at else "",
            }
        )
    activities.sort(key=lambda x: x["created_at"], reverse=True)

    return {
        "kpis": {
            "total_enquiries": total_enquiries,
            "pending_enquiries": pending_enquiries,
            "completed_enquiries": completed_enquiries,
            "career_applications": career_count,
        },
        "division_analytics": division_analytics,
        "monthly_trends": monthly_trends,
        "recent_activities": activities[:10],
        "enquiry_statuses": ENQUIRY_STATUSES,
        "career_statuses": CAREER_STATUSES,
    }


@app.get("/api/admin/enquiries")
def admin_list_enquiries(
    search: str = "",
    status: str = "",
    division: str = "",
    db: Session = Depends(get_db),
    _=Depends(_require_admin),
):
    rows = db.query(Enquiry).order_by(Enquiry.created_at.desc()).all()
    q = search.strip().lower()
    filtered = []
    for r in rows:
        if status and r.status != status:
            continue
        if division and r.division != division:
            continue
        if q and not (
            q in r.reference_id.lower()
            or q in r.customer_name.lower()
            or q in (r.company_name or "").lower()
            or q in r.email.lower()
            or q in r.division.lower()
            or q in r.requirement.lower()
        ):
            continue
        filtered.append(_serialize_enquiry(r, include_history=True))
    return {"items": filtered}


@app.patch("/api/admin/enquiries/{reference_id}")
def admin_update_enquiry(
    reference_id: str,
    payload: StatusUpdatePayload,
    db: Session = Depends(get_db),
    _=Depends(_require_admin),
):
    if payload.status not in ENQUIRY_STATUSES:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid status. Allowed: {', '.join(ENQUIRY_STATUSES)}",
        )
    enq = db.query(Enquiry).filter(Enquiry.reference_id == reference_id.strip().upper()).first()
    if not enq:
        raise HTTPException(status_code=404, detail="Enquiry not found.")

    enq.status = payload.status
    enq.latest_update = payload.note.strip()
    enq.updated_at = datetime.now(timezone.utc)
    db.add(
        EnquiryStatusHistory(
            enquiry_id=enq.id,
            status=payload.status,
            note=payload.note.strip(),
            updated_by=payload.updated_by.strip() or "Admin Coordinator",
        )
    )
    db.commit()
    db.refresh(enq)
    return _serialize_enquiry(enq, include_history=True)


@app.get("/api/admin/careers")
def admin_list_careers(
    search: str = "",
    status: str = "",
    db: Session = Depends(get_db),
    _=Depends(_require_admin),
):
    rows = db.query(CareerApplication).order_by(CareerApplication.created_at.desc()).all()
    q = search.strip().lower()
    filtered = []
    for r in rows:
        if status and r.status != status:
            continue
        if q and not (
            q in r.reference_id.lower()
            or q in r.full_name.lower()
            or q in r.email.lower()
            or q in r.position.lower()
        ):
            continue
        filtered.append(_serialize_career(r, include_history=True))
    return {"items": filtered}


@app.patch("/api/admin/careers/{reference_id}")
def admin_update_career(
    reference_id: str,
    payload: StatusUpdatePayload,
    db: Session = Depends(get_db),
    _=Depends(_require_admin),
):
    if payload.status not in CAREER_STATUSES:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid status. Allowed: {', '.join(CAREER_STATUSES)}",
        )
    app_obj = (
        db.query(CareerApplication)
        .filter(CareerApplication.reference_id == reference_id.strip().upper())
        .first()
    )
    if not app_obj:
        raise HTTPException(status_code=404, detail="Career application not found.")

    app_obj.status = payload.status
    app_obj.latest_update = payload.note.strip()
    app_obj.updated_at = datetime.now(timezone.utc)
    db.add(
        CareerStatusHistory(
            application_id=app_obj.id,
            status=payload.status,
            note=payload.note.strip(),
            updated_by=payload.updated_by.strip() or "Talent Admin",
        )
    )
    db.commit()
    db.refresh(app_obj)
    return _serialize_career(app_obj, include_history=True)


@app.get("/api/admin/files/{kind}/{filename}")
def admin_download_file(kind: str, filename: str, _=Depends(_require_admin)):
    target_dir = RFQ_UPLOAD_DIR if kind == "rfq" else RESUME_UPLOAD_DIR if kind == "resumes" else None
    if not target_dir:
        raise HTTPException(status_code=400, detail="Invalid file category.")
    safe_name = Path(filename).name
    file_path = (target_dir / safe_name).resolve()
    if not str(file_path).startswith(str(target_dir.resolve())) or not file_path.exists():
        raise HTTPException(status_code=404, detail="Uploaded file not found on server.")
    return FileResponse(path=file_path, filename=safe_name)
