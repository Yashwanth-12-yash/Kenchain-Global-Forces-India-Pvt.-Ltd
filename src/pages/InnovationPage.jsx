import {
  Bot,
  Compass,
  FileSpreadsheet,
  SearchCheck,
  BarChart3,
  BriefcaseBusiness,
  ArrowUpRight,
} from 'lucide-react';

const INNOVATION_FEATURES = [
  {
    id: 'ai-assistant',
    number: '01',
    title: 'AI Business Assistant',
    icon: Bot,
    actionLabel: 'Open AI Assistant',
    actionType: 'open-assistant',
    problem:
      'Visitors navigating a 10-division industrial conglomerate struggle to locate exact service capabilities, contact desks, and career instructions quickly.',
    howItWorks:
      'A Python FastAPI Retrieval-Augmented Generation (RAG) pipeline chunks verified Kenchain documentation, stores vector embeddings in SQL, runs cosine-similarity retrieval, and generates source-cited responses.',
    added:
      'Floating chat widget across every page with live OpenAI RAG + deterministic local TF-IDF vector fallback, source citations, and quick-action routing chips.',
    benefit:
      'Instant, accurate 24/7 guided answers grounded strictly in verified company facts without exposing API keys to the browser.',
  },
  {
    id: 'division-recommender',
    number: '02',
    title: 'Intelligent Business Recommendation',
    icon: Compass,
    actionLabel: 'Launch Recommender',
    actionType: 'navigate',
    targetRoute: 'recommender',
    problem:
      'Prospective clients with multi-disciplinary requirements often do not know which of Kenchain’s 10 business divisions best fits their scope.',
    howItWorks:
      'A modular Python weighted scoring engine evaluates project requirements, industry alignment, service expectations, budget tier, and timeline against all 10 verified division profiles.',
    added:
      'Interactive 5-input recommendation wizard displaying ranked matches, match score percentages, transparent point-by-point explanations, and 1-click RFQ prefill.',
    benefit:
      'Reduces enquiry misrouting and gives customers transparent reasoning for every division recommendation.',
  },
  {
    id: 'smart-rfq',
    number: '03',
    title: 'Smart RFQ Management',
    icon: FileSpreadsheet,
    actionLabel: 'Submit Smart RFQ',
    actionType: 'navigate',
    targetRoute: 'rfq',
    problem:
      'Generic contact forms lack structured procurement fields (budget, timeline, company, attachments) and do not issue trackable reference numbers.',
    howItWorks:
      'Validates structured procurement inputs and multipart document uploads in FastAPI, generates a unique KGF-RFQ-YYYY-XXXX reference ID, and persists records and status history in SQL.',
    added:
      'Dedicated Smart RFQ portal with client + server validation, file upload support (.pdf, .docx, .xlsx, images), persistent database storage, and instant tracking handoff.',
    benefit:
      'Captures decision-ready commercial RFQs and gives every client an auditable reference ID immediately.',
  },
  {
    id: 'customer-tracking',
    number: '04',
    title: 'Customer Enquiry Tracking',
    icon: SearchCheck,
    actionLabel: 'Track an Enquiry',
    actionType: 'navigate',
    targetRoute: 'track',
    problem:
      'After submitting an enquiry or RFQ, customers lack visibility into review progress without sending follow-up emails.',
    howItWorks:
      'The tracking endpoint verifies both the unique Reference ID and registered email address on the server before returning restricted enquiry details and chronological history.',
    added:
      'Self-service Customer Tracking portal showing current status, submission date, latest coordinator note, and step-by-step audit timeline.',
    benefit:
      'Protects customer privacy via dual-field verification while delivering transparent post-submission updates.',
  },
  {
    id: 'bi-dashboard',
    number: '05',
    title: 'Business Intelligence Dashboard',
    icon: BarChart3,
    actionLabel: 'Open BI Dashboard',
    actionType: 'navigate',
    targetRoute: 'admin',
    problem:
      'Leadership and division coordinators need real-time visibility into enquiry volume, pending backlog, division demand, and applicant pipeline.',
    howItWorks:
      'Aggregates live SQL rows in FastAPI across enquiries, status histories, and career applications to power KPI cards, division analytics, monthly trends, and status workflows.',
    added:
      'Interactive Admin BI Dashboard with SVG charts, recent activity feed, search/filter management tables, customer detail inspection, and status update controls.',
    benefit:
      'Centralizes operational oversight and accelerates turnaround across all 10 Kenchain divisions.',
  },
  {
    id: 'career-tracking',
    number: '06',
    title: 'Career Application Tracking',
    icon: BriefcaseBusiness,
    actionLabel: 'Explore Careers & Tracking',
    actionType: 'navigate',
    targetRoute: 'careers',
    problem:
      'Static career forms without server persistence or reference IDs leave applicants unable to check hiring progress and HR teams without pipeline controls.',
    howItWorks:
      'Uploads candidate resumes to backend storage, issues a unique KGF-APP-YYYY-XXXX Reference ID, tracks 6 hiring stages (Submitted to Selected/Rejected), and syncs with Admin management.',
    added:
      'Full-stack career submission + candidate Application Tracker + Admin hiring status workflow.',
    benefit:
      'Delivers an enterprise-grade recruitment experience for both applicants and Kenchain HR.',
  },
];

export default function InnovationPage({ onNavigate, onOpenAssistant }) {
  const handleExplore = (feat) => {
    if (feat.actionType === 'open-assistant') {
      onOpenAssistant?.();
    } else if (feat.targetRoute) {
      onNavigate(feat.targetRoute);
    }
  };

  return (
    <>
      <section className="page-top">
        <div className="container">
          <div className="eyebrow">KENCHAIN 2.0 PLATFORM UPGRADE</div>
          <h1>
            Kenchain 2.0 – Digital Innovation &amp;{' '}
            <em className="serif-accent">Enhanced Capabilities</em>
          </h1>
          <p className="page-top-sub">
            Extending the Kenchain Global Forces corporate web platform with a Python FastAPI
            backend, relational SQL persistence, Retrieval-Augmented Generation (RAG) AI assistant,
            Smart RFQ workflow, transparent division recommender, customer tracking, and Business
            Intelligence analytics.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '28px' }}>
            <button type="button" className="btn" onClick={() => onNavigate('rfq')}>
              <span>Try Smart RFQ</span>
              <ArrowUpRight size={16} />
            </button>
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('recommender')}>
              <span>Division Recommender</span>
            </button>
            <button type="button" className="btn btn-outline" onClick={() => onNavigate('track')}>
              <span>Track Enquiry / Application</span>
            </button>
            <button type="button" className="btn btn-gold" onClick={() => onNavigate('admin')}>
              <span>Open BI Admin Dashboard</span>
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="eyebrow">SIX CORE PLATFORM CAPABILITIES</div>
          <h2 className="section-heading">
            Built for real-world <em className="serif-accent">enterprise workflows.</em>
          </h2>

          <div className="innovation-grid">
            {INNOVATION_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article className="innovation-card" key={feat.id}>
                  <div className="innovation-card-head">
                    <span className="innovation-icon">
                      <Icon size={22} />
                    </span>
                    <span className="innovation-num">CAPABILITY {feat.number}</span>
                  </div>

                  <h3>{feat.title}</h3>

                  <div className="innovation-details">
                    <div className="innovation-detail-block">
                      <strong>Problem Solved:</strong> {feat.problem}
                    </div>
                    <div className="innovation-detail-block">
                      <strong>How It Works:</strong> {feat.howItWorks}
                    </div>
                    <div className="innovation-detail-block">
                      <strong>Added Functionality:</strong> {feat.added}
                    </div>
                    <div className="innovation-detail-block">
                      <strong>Business Benefit:</strong> {feat.benefit}
                    </div>
                  </div>

                  <div className="innovation-card-foot">
                    <button
                      type="button"
                      className="btn"
                      onClick={() => handleExplore(feat)}
                    >
                      <span>{feat.actionLabel}</span>
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
