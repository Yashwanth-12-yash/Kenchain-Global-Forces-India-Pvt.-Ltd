import { useEffect, useState } from 'react';
import {
  SearchCheck,
  BriefcaseBusiness,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { trackCareerApplication, trackEnquiry } from '../services/api';

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export default function TrackingPage({ initialLookup }) {
  const [mode, setMode] = useState(initialLookup?.type || 'enquiry'); // enquiry | career
  const [referenceId, setReferenceId] = useState(initialLookup?.reference_id || '');
  const [email, setEmail] = useState(initialLookup?.email || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [record, setRecord] = useState(null);

  useEffect(() => {
    if (initialLookup?.reference_id && initialLookup?.email) {
      setMode(initialLookup.type || 'enquiry');
      setReferenceId(initialLookup.reference_id);
      setEmail(initialLookup.email);
      performLookup(initialLookup.type || 'enquiry', initialLookup.reference_id, initialLookup.email);
    }
  }, [initialLookup]);

  const performLookup = async (lookupMode, ref, mail) => {
    setError('');
    setRecord(null);
    if (!ref.trim() || !mail.trim()) {
      setError('Please enter both your Reference ID and registered email address.');
      return;
    }
    setLoading(true);
    try {
      const data =
        lookupMode === 'career'
          ? await trackCareerApplication(ref.trim(), mail.trim())
          : await trackEnquiry(ref.trim(), mail.trim());
      setRecord(data);
    } catch (err) {
      setError(err.message || 'No matching record found.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(mode, referenceId, email);
  };

  return (
    <>
      <section className="page-top">
        <div className="container">
          <div className="eyebrow">REAL-TIME STATUS TRACKING</div>
          <h1>
            Track your <em className="serif-accent">submission.</em>
          </h1>
          <p className="page-top-sub">
            Verify the live status and update history of your Smart RFQ, corporate enquiry, or
            career application using your unique Reference ID and registered email address.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split-form-layout">
            <div className="form-panel">
              <div className="mode-tabs" role="tablist" aria-label="Tracking type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'enquiry'}
                  className={`filter-btn ${mode === 'enquiry' ? 'active' : ''}`}
                  onClick={() => {
                    setMode('enquiry');
                    setRecord(null);
                    setError('');
                  }}
                >
                  <SearchCheck size={15} style={{ verticalAlign: 'text-bottom', marginRight: '6px' }} />
                  Track Enquiry / RFQ
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'career'}
                  className={`filter-btn ${mode === 'career' ? 'active' : ''}`}
                  onClick={() => {
                    setMode('career');
                    setRecord(null);
                    setError('');
                  }}
                >
                  <BriefcaseBusiness
                    size={15}
                    style={{ verticalAlign: 'text-bottom', marginRight: '6px' }}
                  />
                  Track Career Application
                </button>
              </div>

              <h3 style={{ marginTop: '18px' }}>
                {mode === 'career' ? 'Career Application Lookup' : 'Customer Enquiry / RFQ Lookup'}
              </h3>
              <p className="form-sub">
                Both Reference ID and registered email are verified on the server before displaying
                records.
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="field">
                  <label htmlFor="track-ref">Reference ID *</label>
                  <input
                    id="track-ref"
                    type="text"
                    placeholder={
                      mode === 'career' ? 'e.g. KGF-APP-2026-XXXX' : 'e.g. KGF-RFQ-2026-XXXX'
                    }
                    value={referenceId}
                    onChange={(e) => setReferenceId(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="track-email">Registered email address *</label>
                  <input
                    id="track-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                {error && (
                  <div className="status-banner error" role="alert" style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                      <AlertCircle size={17} />
                      <span>{error}</span>
                    </div>
                  </div>
                )}

                <button type="submit" className="btn" disabled={loading} style={{ width: '100%' }}>
                  <SearchCheck size={17} />
                  <span>{loading ? 'Verifying record…' : 'Check Live Status'}</span>
                </button>
              </form>
            </div>

            <div>
              {!record ? (
                <div className="info-card" style={{ padding: '36px' }}>
                  <div className="eyebrow">CUSTOMER RECORD PROTECTION</div>
                  <h3 style={{ fontSize: '24px', marginBottom: '12px' }}>
                    Secure reference verification
                  </h3>
                  <p style={{ color: 'var(--muted)', marginBottom: '16px' }}>
                    To ensure only the submitting customer or applicant can inspect record details,
                    our backend checks both your unique Reference ID and registered email address.
                  </p>
                  <ul className="modal-list" style={{ marginBottom: 0 }}>
                    <li>View current processing stage &amp; latest coordinator update</li>
                    <li>Inspect submitted division, requirements, or applied position</li>
                    <li>Review full timestamped audit trail of status changes</li>
                  </ul>
                </div>
              ) : (
                <div className="info-card" style={{ padding: '32px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                      marginBottom: '14px',
                    }}
                  >
                    <span className="eyebrow" style={{ marginBottom: 0 }}>
                      {record.reference_id}
                    </span>
                    <span className={`status-pill status-${record.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {record.status}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '24px', marginBottom: '8px' }}>
                    {mode === 'career' ? record.position : record.subject || record.division}
                  </h3>
                  <p style={{ color: 'var(--muted)', fontSize: '14px', marginBottom: '20px' }}>
                    Submitted on {formatDate(record.created_at)} · Last updated{' '}
                    {formatDate(record.updated_at)}
                  </p>

                  <div className="record-summary-grid">
                    <div>
                      <div className="meta-label">
                        {mode === 'career' ? 'Applicant Name' : 'Customer / Company'}
                      </div>
                      <div className="meta-val">
                        {mode === 'career'
                          ? record.full_name
                          : `${record.customer_name}${record.company_name ? ` (${record.company_name})` : ''}`}
                      </div>
                    </div>

                    <div>
                      <div className="meta-label">
                        {mode === 'career' ? 'Experience' : 'Business Division'}
                      </div>
                      <div className="meta-val">
                        {mode === 'career' ? record.experience : record.division}
                      </div>
                    </div>

                    {mode === 'enquiry' && (
                      <>
                        <div>
                          <div className="meta-label">Estimated Budget</div>
                          <div className="meta-val">{record.estimated_budget || '—'}</div>
                        </div>
                        <div>
                          <div className="meta-label">Expected Timeline</div>
                          <div className="meta-val">{record.expected_timeline || '—'}</div>
                        </div>
                      </>
                    )}

                    {(record.document_filename || record.resume_filename) && (
                      <div style={{ gridColumn: '1 / -1' }}>
                        <div className="meta-label">Attached Document</div>
                        <div className="meta-val" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <FileText size={15} color="#147D78" />
                          <span>{record.document_filename || record.resume_filename}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {record.requirement && (
                    <div style={{ marginTop: '18px', fontSize: '14.5px', color: 'var(--navy)' }}>
                      <strong>Requirement Summary:</strong>
                      <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>{record.requirement}</p>
                    </div>
                  )}

                  <div
                    style={{
                      marginTop: '20px',
                      padding: '14px 16px',
                      borderRadius: '12px',
                      background: 'rgba(20, 125, 120, 0.08)',
                      border: '1px solid rgba(20, 125, 120, 0.22)',
                      fontSize: '14px',
                    }}
                  >
                    <strong>Latest Update:</strong> {record.latest_update}
                  </div>

                  <h4 style={{ fontSize: '15px', margin: '24px 0 14px' }}>Status History</h4>
                  <ol className="timeline-list">
                    {(record.history || []).map((item) => (
                      <li key={item.id} className="timeline-item">
                        <span className="timeline-dot">
                          <CheckCircle2 size={14} />
                        </span>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <strong>{item.status}</strong>
                            <span style={{ fontSize: '12px', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Clock size={12} />
                              {formatDate(item.created_at)}
                            </span>
                          </div>
                          <p style={{ margin: '4px 0 2px', fontSize: '14px', color: 'var(--navy)' }}>
                            {item.note}
                          </p>
                          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                            Updated by {item.updated_by}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
