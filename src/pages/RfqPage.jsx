import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Upload,
  CheckCircle2,
  Copy,
  FileText,
  SearchCheck,
  AlertCircle,
} from 'lucide-react';
import { DIVISIONS } from '../data/divisions';
import { submitRfq } from '../services/api';

const BUDGET_OPTIONS = [
  'Under ₹10 Lakhs',
  '₹10 Lakhs – ₹50 Lakhs',
  '₹50 Lakhs – ₹2 Cr',
  '₹2 Cr+',
  'To be discussed',
];

const TIMELINE_OPTIONS = [
  'Immediate (1–3 months)',
  'Medium-term (3–6 months)',
  'Long-term (6–12+ months)',
  'Exploratory / Feasibility',
];

export default function RfqPage({ prefill, onNavigate, onTrackRef }) {
  const [form, setForm] = useState({
    customer_name: '',
    company_name: '',
    email: '',
    phone: '',
    division: prefill?.division || DIVISIONS[0].name,
    requirement: prefill?.requirement || '',
    estimated_budget: prefill?.budget || BUDGET_OPTIONS[2],
    expected_timeline: prefill?.timeline || TIMELINE_OPTIONS[1],
    document: null,
  });

  useEffect(() => {
    if (prefill) {
      setForm((prev) => ({
        ...prev,
        division: prefill.division || prev.division,
        requirement: prefill.requirement || prev.requirement,
        estimated_budget: prefill.budget || prev.estimated_budget,
        expected_timeline: prefill.timeline || prev.expected_timeline,
      }));
    }
  }, [prefill]);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [createdRfq, setCreatedRfq] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setForm((prev) => ({ ...prev, document: null }));
      return;
    }
    const allowed = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.xlsx', '.csv'];
    const lower = file.name.toLowerCase();
    if (!allowed.some((ext) => lower.endsWith(ext))) {
      setErrors((prev) => ({
        ...prev,
        document: 'Supported formats: PDF, DOC, DOCX, PNG, JPG, XLSX, CSV.',
      }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, document: 'File must be 10 MB or smaller.' }));
      return;
    }
    setErrors((prev) => ({ ...prev, document: undefined }));
    setForm((prev) => ({ ...prev, document: file }));
  };

  const validate = () => {
    const next = {};
    if (form.customer_name.trim().length < 2) next.customer_name = 'Customer name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      next.phone = 'Please enter a valid phone number (7–15 digits).';
    }
    if (!form.division) next.division = 'Please select a business division.';
    if (form.requirement.trim().length < 10) {
      next.requirement = 'Please describe your requirement (at least 10 characters).';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valErrors = validate();
    setErrors(valErrors);
    setApiError('');
    if (Object.keys(valErrors).length > 0) return;

    const payload = new FormData();
    payload.append('customer_name', form.customer_name.trim());
    payload.append('company_name', form.company_name.trim());
    payload.append('email', form.email.trim());
    payload.append('phone', form.phone.trim());
    payload.append('division', form.division);
    payload.append('requirement', form.requirement.trim());
    payload.append('estimated_budget', form.estimated_budget);
    payload.append('expected_timeline', form.expected_timeline);
    if (form.document) {
      payload.append('document', form.document);
    }

    setSubmitting(true);
    try {
      const data = await submitRfq(payload);
      setCreatedRfq(data);
      setForm({
        customer_name: '',
        company_name: '',
        email: '',
        phone: '',
        division: DIVISIONS[0].name,
        requirement: '',
        estimated_budget: BUDGET_OPTIONS[2],
        expected_timeline: TIMELINE_OPTIONS[1],
        document: null,
      });
    } catch (err) {
      setApiError(err.message || 'Failed to submit RFQ. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyRef = () => {
    if (!createdRfq?.reference_id) return;
    navigator.clipboard?.writeText(createdRfq.reference_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <section className="page-top">
        <div className="container">
          <div className="eyebrow">SMART RFQ PORTAL</div>
          <h1>
            Request for <em className="serif-accent">Quotation.</em>
          </h1>
          <p className="page-top-sub">
            Submit structured procurement specifications, attach supporting BOQ or technical
            documents, and receive an instant Reference ID to track review progress in real time.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split-form-layout">
            <div className="contact-info-stack">
              <div className="info-card">
                <div className="eyebrow">HOW SMART RFQ WORKS</div>
                <h3 style={{ fontSize: '22px', marginBottom: '12px' }}>
                  Structured intake &amp; persistent tracking
                </h3>
                <ul className="modal-list" style={{ margin: '0 0 18px' }}>
                  <li>Select the matching Kenchain division (or use our Recommender first).</li>
                  <li>Specify estimated budget, expected timeline, and project scope.</li>
                  <li>Attach optional supporting documents (PDF, DOCX, XLSX, images up to 10 MB).</li>
                  <li>Receive a unique <strong>KGF-RFQ-YYYY-XXXX</strong> Reference ID stored in SQL.</li>
                </ul>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => onNavigate('recommender')}
                >
                  <span>Not sure which division? Try Recommender</span>
                  <ArrowUpRight size={16} />
                </button>
              </div>

              {createdRfq && (
                <div className="info-card rfq-success-card" role="status">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#0E5955' }}>
                    <CheckCircle2 size={22} />
                    <strong style={{ fontSize: '18px' }}>RFQ Registered Successfully</strong>
                  </div>
                  <p style={{ margin: '10px 0 14px', fontSize: '14.5px', color: 'var(--navy)' }}>
                    Your quotation request for <strong>{createdRfq.division}</strong> has been
                    saved to our database with status <strong>{createdRfq.status}</strong>.
                  </p>
                  <div className="ref-box">
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.14em', color: 'var(--muted)' }}>
                        UNIQUE REFERENCE ID
                      </div>
                      <div style={{ fontSize: '22px', fontWeight: 800, fontFamily: 'Manrope, sans-serif' }}>
                        {createdRfq.reference_id}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '8px 14px', fontSize: '12.5px' }}
                      onClick={copyRef}
                    >
                      <Copy size={14} />
                      <span>{copied ? 'Copied' : 'Copy ID'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn"
                    style={{ marginTop: '16px', width: '100%' }}
                    onClick={() => {
                      onTrackRef?.({
                        type: 'enquiry',
                        reference_id: createdRfq.reference_id,
                        email: createdRfq.email,
                      });
                      onNavigate('track');
                    }}
                  >
                    <SearchCheck size={16} />
                    <span>Track this RFQ Status Now</span>
                  </button>
                </div>
              )}
            </div>

            <div className="form-panel">
              <h3>Submit RFQ Specification</h3>
              <p className="form-sub">
                All fields marked with * are validated and persisted via `/api/rfq`.
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="rfq-name">Customer name *</label>
                    <input
                      id="rfq-name"
                      type="text"
                      placeholder="Your full name"
                      value={form.customer_name}
                      onChange={(e) => {
                        setForm({ ...form, customer_name: e.target.value });
                        setErrors({ ...errors, customer_name: undefined });
                      }}
                    />
                    {errors.customer_name && <span className="field-error">{errors.customer_name}</span>}
                  </div>

                  <div className="field">
                    <label htmlFor="rfq-company">Company name</label>
                    <input
                      id="rfq-company"
                      type="text"
                      placeholder="Organization / company"
                      value={form.company_name}
                      onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="rfq-email">Email address *</label>
                    <input
                      id="rfq-email"
                      type="email"
                      placeholder="you@company.com"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        setErrors({ ...errors, email: undefined });
                      }}
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>

                  <div className="field">
                    <label htmlFor="rfq-phone">Phone number *</label>
                    <input
                      id="rfq-phone"
                      type="tel"
                      placeholder="+91 98XXXXXXXX"
                      value={form.phone}
                      onChange={(e) => {
                        setForm({ ...form, phone: e.target.value });
                        setErrors({ ...errors, phone: undefined });
                      }}
                    />
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>

                  <div className="field full">
                    <label htmlFor="rfq-division">Business division *</label>
                    <select
                      id="rfq-division"
                      value={form.division}
                      onChange={(e) => setForm({ ...form, division: e.target.value })}
                    >
                      {DIVISIONS.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.number} — {d.name}
                        </option>
                      ))}
                    </select>
                    {errors.division && <span className="field-error">{errors.division}</span>}
                  </div>

                  <div className="field">
                    <label htmlFor="rfq-budget">Estimated budget</label>
                    <select
                      id="rfq-budget"
                      value={form.estimated_budget}
                      onChange={(e) => setForm({ ...form, estimated_budget: e.target.value })}
                    >
                      {BUDGET_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="rfq-timeline">Expected timeline</label>
                    <select
                      id="rfq-timeline"
                      value={form.expected_timeline}
                      onChange={(e) => setForm({ ...form, expected_timeline: e.target.value })}
                    >
                      {TIMELINE_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field full">
                    <label htmlFor="rfq-req">Detailed requirement &amp; specifications *</label>
                    <textarea
                      id="rfq-req"
                      rows={4}
                      placeholder="Describe project scope, capacity, site location, quantities or delivery expectations..."
                      value={form.requirement}
                      onChange={(e) => {
                        setForm({ ...form, requirement: e.target.value });
                        setErrors({ ...errors, requirement: undefined });
                      }}
                    />
                    {errors.requirement && <span className="field-error">{errors.requirement}</span>}
                  </div>

                  <div className="field full">
                    <label htmlFor="rfq-doc">
                      Supporting documents (optional · PDF, DOC, DOCX, XLSX, PNG, JPG · max 10 MB)
                    </label>
                    <div className="file-upload-box">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px' }}>
                        {form.document ? <FileText size={18} color="#147D78" /> : <Upload size={18} color="#147D78" />}
                        <span>
                          {form.document
                            ? `Selected: ${form.document.name}`
                            : 'Attach BOQ, RFP, drawing, or specification sheet'}
                        </span>
                      </div>
                      <input
                        id="rfq-doc"
                        type="file"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.xlsx,.csv"
                        onChange={handleFileChange}
                        style={{ maxWidth: '240px', padding: '6px', border: 'none', background: 'transparent' }}
                      />
                    </div>
                    {errors.document && <span className="field-error">{errors.document}</span>}
                  </div>
                </div>

                {apiError && (
                  <div className="status-banner error" role="alert" style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                      <AlertCircle size={17} />
                      <span>{apiError}</span>
                    </div>
                  </div>
                )}

                <button type="submit" className="btn" disabled={submitting} style={{ width: '100%' }}>
                  <span>{submitting ? 'Submitting RFQ to database…' : 'Generate RFQ Reference & Submit'}</span>
                  <ArrowUpRight size={17} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
