import { useEffect, useRef, useState } from 'react';
import { Bot, Send, X, Sparkles, ArrowUpRight, BookOpen } from 'lucide-react';
import { fetchAssistantStatus, sendAssistantChat } from '../services/api';

const STARTER_PROMPTS = [
  'What business divisions does Kenchain operate?',
  'Which division handles solar and clean energy?',
  'How do I submit an RFQ and track my enquiry?',
  'How do I apply for careers and track my application?',
];

export default function AiAssistantWidget({ isOpen, onToggle, onNavigate }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! I am the Kenchain 2.0 AI Business Assistant. Ask me about our 10 business divisions, upcoming ventures, Smart RFQ process, career applications, or official contact desks.',
      sources: [],
      suggested_actions: [
        { label: 'Try Division Recommender', route: '/recommender' },
        { label: 'Submit Smart RFQ', route: '/rfq' },
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [statusInfo, setStatusInfo] = useState(null);
  const [sessionId] = useState(() => `kgf-${Math.random().toString(36).slice(2, 10)}`);
  const endRef = useRef(null);

  useEffect(() => {
    fetchAssistantStatus()
      .then((data) => setStatusInfo(data))
      .catch(() => setStatusInfo(null));
  }, []);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessageText = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    setSending(true);

    try {
      const reply = await sendAssistantChat(trimmed, sessionId);
      if (reply.mode) {
        setStatusInfo((prev) => ({ ...(prev || {}), mode: reply.mode }));
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: reply.answer,
          sources: reply.sources || [],
          mode: reply.mode,
          suggested_actions: reply.suggested_actions || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            'Sorry, I could not reach the Kenchain RAG backend right now. Please ensure the FastAPI service is running or reach us at kenchain@kgfipl.com.',
          sources: [],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessageText(input);
  };

  const routeMap = (route) => {
    const clean = (route || '').replace(/^\//, '');
    onNavigate(clean || 'home');
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          className="assistant-fab"
          aria-label="Open Kenchain AI Business Assistant"
          onClick={() => onToggle(true)}
        >
          <Bot size={22} />
          <span>Kenchain AI Assistant</span>
        </button>
      )}

      {isOpen && (
        <section
          className="assistant-drawer"
          role="dialog"
          aria-label="Kenchain AI Business Assistant"
        >
          <header className="assistant-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="assistant-avatar">
                <Sparkles size={18} />
              </span>
              <div>
                <div style={{ fontWeight: 800, fontSize: '14.5px', fontFamily: 'Manrope, sans-serif' }}>
                  Kenchain Business Assistant
                </div>
                <div style={{ fontSize: '11.5px', color: '#E5CA83' }}>
                  {statusInfo?.mode === 'live-openai-rag'
                    ? `Live OpenAI RAG · ${statusInfo.chunks_indexed} chunks`
                    : `Local RAG Demo Mode · ${statusInfo?.chunks_indexed || 'Verified'} chunks`}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="assistant-close"
              aria-label="Close AI Assistant"
              onClick={() => onToggle(false)}
            >
              <X size={18} />
            </button>
          </header>

          <div className="assistant-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble ${msg.role}`}>
                <div style={{ whiteSpace: 'pre-line' }}>{msg.content}</div>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="chat-sources">
                    <div className="chat-sources-label">
                      <BookOpen size={12} />
                      <span>Retrieved Sources:</span>
                    </div>
                    {msg.sources.map((src, sIdx) => (
                      <span key={sIdx} className="source-chip">
                        {src.title}
                      </span>
                    ))}
                  </div>
                )}

                {msg.suggested_actions && msg.suggested_actions.length > 0 && (
                  <div className="chat-actions">
                    {msg.suggested_actions.map((act) => (
                      <button
                        key={act.route}
                        type="button"
                        className="chat-action-btn"
                        onClick={() => routeMap(act.route)}
                      >
                        <span>{act.label}</span>
                        <ArrowUpRight size={13} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="chat-bubble assistant">
                <span>Searching verified Kenchain knowledge base…</span>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <div className="assistant-starters">
            {STARTER_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                className="starter-chip"
                onClick={() => sendMessageText(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <form className="assistant-input-row" onSubmit={handleSubmit}>
            <label htmlFor="ai-chat-input" className="sr-only">
              Ask Kenchain Business Assistant
            </label>
            <input
              id="ai-chat-input"
              type="text"
              placeholder="Ask about divisions, RFQs, tracking, careers…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="assistant-send-btn" disabled={sending} aria-label="Send message">
              <Send size={16} />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
