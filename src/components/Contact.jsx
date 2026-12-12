import { useState } from 'react';
import {
  MapPin,
  Clock,
  Mail,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  AlertCircle,
  SearchCheck,
} from 'lucide-react';
import { COMPANY } from '../data/company';
import { DIVISIONS } from '../data/divisions';
import { submitContactEnquiry } from '../services/api';
import SafeImage from './SafeImage';
import corporateImg from '../assets/corporate-finance.jpg';

const INITIAL_CONTACT = {
  name: '',
  email: '',
  phone: '',
  subject: 'General enquiry',
  message: '',
};

export default function Contact({ onNavigate, onTrackRef }) {
  const [form, setForm] = useState(INITIAL_CONTACT);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const subjectOptions = [
    'General enquiry',
    'Corporate partnership',
    ...DIVISIONS.map((d) => `${d.name} Division`),
  ];

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    const digitsOnly = form.phone.replace(/\D/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      next.phone = 'Please enter a valid phone number (7–15 digits).';
    }
    if (!form.subject.trim()) next.subject = 'Please select or enter a subject.';
    if (form.message.trim().length < 10) {
      next.message = 'Please enter a brief message (at least 10 characters).';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    setApiError('');
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const data = await submitContactEnquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSubmitted(data);
      setForm(INITIAL_CONTACT);
    } catch (err) {
      setApiError(err.message || 'Could not submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="visual-banner">
        <SafeImage src={corporateImg} alt="Kenchain corporate campus in Bengaluru" />
        <div className="visual-banner-overlay" />
        <div className="container visual-banner-inner">
          <div className="eyebrow eyebrow-gold">LET’S CONNECT</div>
          <h2>Every partnership starts with a conversation.</h2>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split-form-layout">
            <div className="contact-info-stack">
              <div className="info-card">
                <div className="info-card-head">
                  <span className="info-icon">
                    <MapPin size={20} />
                  </span>
                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 800,
                        letterSpacing: '0.16em',
                        textTransform: 'uppercase',
                        color: 'var(--teal)',
                      }}
                    >
                      REGISTERED CORPORATE OFFICE
                    </div>
                    <h3 style={{ fontSize: '20px' }}>{COMPANY.shortLegalName}</h3>
                  </div>
                </div>
                <p style={{ margin: 0, color: 'var(--muted)', fontSize: '15px' }}>
                  {COMPANY.office.fullAddress}
                </p>
              </div>

              <div className="info-card">
                <div className="info-card-head">
                  <span className="info-icon">
                    <Clock size={20} />
                  </span>
                  <h3 style={{ fontSize: '20px' }}>Working Hours</h3>
                </div>
                <p style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 600 }}>
                  {COMPANY.hours.weekdays}
                </p>
                <p style={{ margin: 0, fontSize: '14.5px', color: 'var(--muted)' }}>
                  {COMPANY.hours.weekend}
                </p>
              </div>

              <div className="info-card">
                <div className="info-card-head">
                  <span className="info-icon">
                    <Mail size={20} />
                  </span>
                  <h3 style={{ fontSize: '20px' }}>Official Email Desks</h3>
                </div>
                <ul className="email-list">
                  {COMPANY.emails.map((item) => (
                    <li className="email-row" key={item.email}>
                      <span style={{ color: 'var(--muted)' }}>{item.label}</span>
                      <a href={`mailto:${item.email}`}>{item.email}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="form-panel">
              <h3>Send an official enquiry</h3>
              <p className="form-sub">
                Enquiries are stored with a unique Reference ID for tracking, or you can{' '}
                {onNavigate ? (
                  <button
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: 'var(--teal)',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                    onClick={() => onNavigate('rfq')}
                  >
                    submit a detailed Smart RFQ
                  </button>
                ) : (
                  'submit a detailed Smart RFQ'
                )}
                .
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="contact-name">Your name *</label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder="Full name"
                      value={form.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        setErrors({ ...errors, name: undefined });
                      }}
                    />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </div>

                  <div className="field">
                    <label htmlFor="contact-email">Your email *</label>
                    <input
                      id="contact-email"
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
                    <label htmlFor="contact-phone">Phone number *</label>
                    <input
                      id="contact-phone"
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

                  <div className="field">
                    <label htmlFor="contact-subject">Subject / Division *</label>
                    <select
                      id="contact-subject"
                      value={form.subject}
                      onChange={(e) => {
                        setForm({ ...form, subject: e.target.value });
                        setErrors({ ...errors, subject: undefined });
                      }}
                    >
                      {subjectOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.subject && <span className="field-error">{errors.subject}</span>}
                  </div>

                  <div className="field full">
                    <label htmlFor="contact-message">How can we help? *</label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      placeholder="Share details of your enquiry, project or partnership interest…"
                      value={form.message}
                      onChange={(e) => {
                        setForm({ ...form, message: e.target.value });
                        setErrors({ ...errors, message: undefined });
                      }}
                    />
                    {errors.message && <span className="field-error">{errors.message}</span>}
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
                  <span>{submitting ? 'Submitting enquiry…' : 'Send enquiry'}</span>
                  <ArrowUpRight size={17} />
                </button>
              </form>

              {submitted && (
                <div className="status-banner success" role="status">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
                    <CheckCircle2 size={18} />
                    <span>Enquiry Registered ({submitted.reference_id})</span>
                  </div>
                  <div>
                    Thank you, <strong>{submitted.customer_name}</strong>. Your enquiry has been
                    recorded with status <strong>{submitted.status}</strong>.
                  </div>
                  {onNavigate && (
                    <div>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '9px 16px', fontSize: '13px' }}
                        onClick={() => {
                          onTrackRef?.({
                            type: 'enquiry',
                            reference_id: submitted.reference_id,
                            email: submitted.email,
                          });
                          onNavigate('track');
                        }}
                      >
                        <SearchCheck size={15} />
                        <span>Track Enquiry Status</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="map-wrap">
            <iframe
              title="Kenchain Global Forces India Pvt. Ltd. Registered Office Map"
              className="map-frame"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={COMPANY.office.mapEmbedUrl}
            />
            <div className="map-caption">
              <span>{COMPANY.office.fullAddress}</span>
              <a
                href={COMPANY.office.mapExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: 'var(--teal)',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span>Open in Google Maps</span>
                <ExternalLink size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
