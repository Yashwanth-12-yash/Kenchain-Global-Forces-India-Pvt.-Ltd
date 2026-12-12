import { useState } from 'react';
import { ArrowUpRight, Compass, CheckCircle2, Info, Sparkles } from 'lucide-react';
import { getDivisionRecommendations } from '../services/api';

const INDUSTRY_OPTIONS = [
  'Infrastructure & Real Estate',
  'Energy & Utilities',
  'Manufacturing & Food Processing',
  'Agriculture & Agribusiness',
  'Automotive & Electric Mobility',
  'Electrical & Industrial Electronics',
  'Global Trade & Logistics',
  'Finance, Education & Skill Training',
  'Corporate / Government Staffing & Security',
  'Hospitality, Events & Eco-Tourism',
];

const EXPECTATION_OPTIONS = [
  'Turnkey execution & civil works',
  'Clean power & sustainability',
  'Equipment & machinery supply',
  'EV fleet & charging hardware',
  'Export / import logistics',
  'Skilled workforce & security',
  'Consulting & skill training',
  'Hospitality & retreat management',
];

const BUDGET_OPTIONS = [
  'Under ₹10 Lakhs',
  '₹10 Lakhs – ₹50 Lakhs',
  '₹50 Lakhs – ₹2 Cr',
  '₹2 Cr+',
  'Flexible / Exploratory',
];

const TIMELINE_OPTIONS = [
  'Immediate (1–3 months)',
  'Medium-term (3–6 months)',
  'Long-term (6–12+ months)',
  'Exploratory / Concept stage',
];

export default function RecommenderPage({ onNavigate, onSelectForRfq }) {
  const [requirement, setRequirement] = useState('');
  const [industry, setIndustry] = useState(INDUSTRY_OPTIONS[0]);
  const [expectations, setExpectations] = useState(['Turnkey execution & civil works']);
  const [budget, setBudget] = useState(BUDGET_OPTIONS[2]);
  const [timeline, setTimeline] = useState(TIMELINE_OPTIONS[1]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const toggleExpectation = (item) => {
    setExpectations((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (requirement.trim().length < 5) {
      setError('Please briefly describe your project or business requirement (at least 5 characters).');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await getDivisionRecommendations({
        requirement: requirement.trim(),
        industry,
        expectations,
        budget,
        timeline,
      });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Could not compute recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className="page-top">
        <div className="container">
          <div className="eyebrow">INTELLIGENT DIVISION RECOMMENDER</div>
          <h1>
            Find the right Kenchain <em className="serif-accent">division.</em>
          </h1>
          <p className="page-top-sub">
            Answer five structured questions about your project scope, industry, expectations,
            budget, and timeline. Our transparent scoring engine ranks the best-fit divisions and
            explains each match.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split-form-layout">
            <div className="form-panel">
              <h3>Tell us what you are building</h3>
              <p className="form-sub">
                Powered by a modular rule-based scoring backend (`/api/recommend`).
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="field">
                  <label htmlFor="rec-req">1. Project or service requirement *</label>
                  <textarea
                    id="rec-req"
                    rows={4}
                    placeholder="Example: Looking for a 500 kWp rooftop solar power system and battery storage for our manufacturing unit in Karnataka..."
                    value={requirement}
                    onChange={(e) => setRequirement(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="rec-ind">2. Primary industry sector</label>
                  <select
                    id="rec-ind"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  >
                    {INDUSTRY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>3. Service expectations (select all that apply)</label>
                  <div className="chip-select-grid">
                    {EXPECTATION_OPTIONS.map((exp) => {
                      const active = expectations.includes(exp);
                      return (
                        <button
                          key={exp}
                          type="button"
                          className={`chip-toggle ${active ? 'active' : ''}`}
                          onClick={() => toggleExpectation(exp)}
                        >
                          {exp}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="rec-budget">4. Estimated budget</label>
                    <select
                      id="rec-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                    >
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="rec-timeline">5. Expected timeline</label>
                    <select
                      id="rec-timeline"
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                    >
                      {TIMELINE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {error && <p className="field-error">{error}</p>}

                <button type="submit" className="btn" disabled={loading} style={{ width: '100%' }}>
                  <Compass size={17} />
                  <span>{loading ? 'Scoring divisions…' : 'Get Division Recommendations'}</span>
                </button>
              </form>
            </div>

            <div>
              {!result ? (
                <div className="info-card" style={{ padding: '36px' }}>
                  <div className="eyebrow">TRANSPARENT SCORING</div>
                  <h3 style={{ fontSize: '26px', marginBottom: '12px' }}>
                    How recommendations are scored
                  </h3>
                  <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>
                    Our engine evaluates every division across four deterministic criteria so you
                    can inspect exactly why a division is recommended:
                  </p>
                  <ul className="modal-list" style={{ marginBottom: '20px' }}>
                    <li>
                      <strong>Requirement Keyword Match (up to 42 pts):</strong> Matches your text
                      against verified division capabilities.
                    </li>
                    <li>
                      <strong>Industry Alignment (up to 26 pts):</strong> Maps your sector to
                      Kenchain’s 10 operational verticals.
                    </li>
                    <li>
                      <strong>Service Expectations (up to 20 pts):</strong> Aligns turnkey, clean
                      power, machinery, export, or workforce goals.
                    </li>
                    <li>
                      <strong>Budget &amp; Timeline Fit (up to 12 pts):</strong> Checks project
                      scale and onboarding horizon.
                    </li>
                  </ul>
                  <div className="disclaimer-banner" style={{ marginTop: 0 }}>
                    <Info size={18} color="#D6B15B" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>
                      Note: This engine uses transparent weighted rule-based scoring (`v1`) and is
                      modularly designed to support ML ranking in future versions.
                    </span>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <div className="info-card" style={{ borderLeft: '4px solid var(--gold)' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
                        <Sparkles size={18} color="#D6B15B" />
                        <span>Top Recommended Kenchain Divisions</span>
                      </div>
                      <span className="pill-badge">Engine: {result.engine_type}</span>
                    </div>
                    <p style={{ margin: '10px 0 0', fontSize: '13.5px', color: 'var(--muted)' }}>
                      {result.ml_note}
                    </p>
                  </div>

                  {result.recommendations.map((rec, idx) => (
                    <article className="info-card" key={rec.division_id}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          marginBottom: '10px',
                        }}
                      >
                        <span className="eyebrow" style={{ marginBottom: 0 }}>
                          RANK #{idx + 1} · {rec.category}
                        </span>
                        <span className="score-pill">
                          {rec.score}% Match · {rec.match_label}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '22px', marginBottom: '10px' }}>{rec.division_name}</h3>

                      <div className="score-bar-track" aria-hidden="true">
                        <div className="score-bar-fill" style={{ width: `${rec.score}%` }} />
                      </div>

                      <ul
                        style={{
                          listStyle: 'none',
                          padding: 0,
                          margin: '14px 0 18px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                          fontSize: '13.5px',
                          color: 'var(--navy)',
                        }}
                      >
                        {rec.reasons.map((r, rIdx) => (
                          <li key={rIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                            <CheckCircle2
                              size={15}
                              color="#147D78"
                              style={{ flexShrink: 0, marginTop: '3px' }}
                            />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: '11px 18px', fontSize: '13px' }}
                          onClick={() => {
                            onSelectForRfq?.({
                              division: rec.division_name,
                              requirement,
                              budget,
                              timeline,
                            });
                            onNavigate('rfq');
                          }}
                        >
                          <span>Request RFQ for {rec.division_name}</span>
                          <ArrowUpRight size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '11px 18px', fontSize: '13px' }}
                          onClick={() => onNavigate('divisions')}
                        >
                          <span>View Division Capabilities</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
