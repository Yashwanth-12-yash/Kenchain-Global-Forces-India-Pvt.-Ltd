import { useState } from 'react';
import {
  ArrowUpRight,
  Upload,
  CheckCircle2,
  AlertCircle,
  SearchCheck,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Copy,
} from 'lucide-react';
import { COMPANY } from '../data/company';
import { DIVISIONS } from '../data/divisions';
import { submitCareerApplication, trackCareerApplication } from '../services/api';
import SafeImage from './SafeImage';
import manpowerImg from '../assets/manpower.jpg';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  position: '',
  experience: '1–2 years',
  message: '',
  resume: null,
};

export default function Careers({ onNavigate }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [submittedApp, setSubmittedApp] = useState(null);
  const [expandedTrack, setExpandedTrack] = useState(COMPANY.careerTracks[0].id);
  const [copied, setCopied] = useState(false);

  // Quick inline application status tracker
  const [trackRef, setTrackRef] = useState('');
  const [trackEmail, setTrackEmail] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedResult, setTrackedResult] = useState(null);

  const positionOptions = [
    ...COMPANY.careerTracks.map((t) => t.title),
    ...DIVISIONS.map((d) => `${d.name} Division`),
  ];

  const handleTrackSelect = (trackTitle) => {
    setForm((prev) => ({ ...prev, position: trackTitle }));
    setErrors((prev) => ({ ...prev, position: undefined }));
    const formEl = document.getElementById('career-application-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setForm((prev) => ({ ...prev, resume: null }));
      return;
    }

    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const lowerName = file.name.toLowerCase();
    const hasAllowedExt = allowedExtensions.some((ext) => lowerName.endsWith(ext));

    if (!hasAllowedExt) {
      setErrors((prev) => ({
        ...prev,
        resume: 'Please upload a PDF, DOC, or DOCX resume file.',
      }));
      setForm((prev) => ({ ...prev, resume: null }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        resume: 'Resume file must be 5 MB or smaller.',
      }));
      setForm((prev) => ({ ...prev, resume: null }));
      return;
    }

    setErrors((prev) => ({ ...prev, resume: undefined }));
    setForm((prev) => ({ ...prev, resume: file }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const digitsOnly = form.phone.replace(/\D/g, '');
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      nextErrors.phone = 'Please enter a valid phone number (7–15 digits).';
    }
    if (!form.position.trim()) {
      nextErrors.position = 'Please select a position or area of interest.';
    }
    if (!form.resume) {
      nextErrors.resume = 'Please attach your resume (PDF, DOC, or DOCX).';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    setApiError('');
    if (Object.keys(validationErrors).length > 0) return;

    const payload = new FormData();
    payload.append('full_name', form.fullName.trim());
    payload.append('email', form.email.trim());
    payload.append('phone', form.phone.trim());
    payload.append('position', form.position);
    payload.append('experience', form.experience);
    payload.append('message', form.message.trim());
    payload.append('resume', form.resume);

    setSubmitting(true);
    try {
      const data = await submitCareerApplication(payload);
      setSubmittedApp(data);
      setTrackRef(data.reference_id);
      setTrackEmail(data.email);
      setForm(INITIAL_FORM);
    } catch (err) {
      setApiError(err.message || 'Could not submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInlineTrack = async (e) => {
    e.preventDefault();
    setTrackError('');
    setTrackedResult(null);
    if (!trackRef.trim() || !trackEmail.trim()) {
      setTrackError('Enter your Application Reference ID and registered email.');
      return;
    }
    setTrackLoading(true);
    try {
      const res = await trackCareerApplication(trackRef.trim(), trackEmail.trim());
      setTrackedResult(res);
    } catch (err) {
      setTrackError(err.message || 'Application not found.');
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <>
      <section className="visual-banner">
        <SafeImage src={manpowerImg} alt="Kenchain workforce and technical engineering team" />
        <div className="visual-banner-overlay" />
        <div className="container visual-banner-inner">
          <div className="eyebrow eyebrow-gold">PEOPLE · POSSIBILITY · PROGRESS</div>
          <h2>Shape the future with Kenchain.</h2>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split-form-layout">
            <div>
              <div className="eyebrow">AREAS OF INTEREST</div>
              <h2
                className="section-heading"
                style={{ fontSize: 'clamp(30px, 3.6vw, 44px)' }}
              >
                Bring your skills. Build with <em className="serif-accent">purpose.</em>
              </h2>
              <p className="lead-copy">
                We welcome expressions of interest from professionals and fresh graduates across our
                business divisions. Every submission generates a trackable Application Reference
                ID.
              </p>

              <div className="tracks-grid" style={{ marginTop: '28px' }}>
                {COMPANY.careerTracks.map((track) => {
                  const isOpen = expandedTrack === track.id;
                  return (
                    <article className="track-card" key={track.id}>
                      <div className="track-card-meta">
                        {track.department} · {track.type}
                      </div>
                      <h3>{track.title}</h3>
                      <p>{track.summary}</p>

                      {isOpen && (
                        <ul
                          style={{
                            margin: '0 0 16px',
                            paddingLeft: '18px',
                            fontSize: '13.5px',
                            color: 'var(--navy)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '5px',
                          }}
                        >
                          {track.details.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      )}

                      <div className="track-actions">
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: '10px 16px', fontSize: '12.5px' }}
                          onClick={() => handleTrackSelect(track.title)}
                        >
                          <Briefcase size={14} />
                          <span>Apply for track</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '10px 14px', fontSize: '12.5px' }}
                          onClick={() => setExpandedTrack(isOpen ? null : track.id)}
                        >
                          <span>{isOpen ? 'Hide details' : 'View details'}</span>
                          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Inline Career Application Tracker */}
              <div className="info-card" id="career-tracker-box">
                <div className="eyebrow">APPLICATION TRACKING</div>
                <h3 style={{ fontSize: '21px', marginBottom: '8px' }}>
                  Track Your Career Application
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--muted)', marginBottom: '16px' }}>
                  Check current hiring stage (Submitted, Under Review, Shortlisted, Interview,
                  Selected, Rejected) using your Reference ID (`KGF-APP-YYYY-XXXX`).
                </p>

                <form onSubmit={handleInlineTrack} className="form-grid" noValidate>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="inline-app-ref">Application Reference ID</label>
                    <input
                      id="inline-app-ref"
                      type="text"
                      placeholder="e.g. KGF-APP-2026-2001"
                      value={trackRef}
                      onChange={(e) => setTrackRef(e.target.value)}
                    />
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="inline-app-email">Registered Email</label>
                    <input
                      id="inline-app-email"
                      type="email"
                      placeholder="you@example.com"
                      value={trackEmail}
                      onChange={(e) => setTrackEmail(e.target.value)}
                    />
                  </div>
                  <div className="field full" style={{ marginBottom: 0, display: 'flex', flexDirection: 'row', gap: '10px', flexWrap: 'wrap' }}>
                    <button type="submit" className="btn" disabled={trackLoading}>
                      <SearchCheck size={16} />
                      <span>{trackLoading ? 'Checking…' : 'Check Application Status'}</span>
                    </button>
                    {onNavigate && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => onNavigate('track')}
                      >
                        <span>Open Full Tracking Portal</span>
                      </button>
                    )}
                  </div>
                </form>

                {trackError && (
                  <p className="field-error" style={{ marginTop: '12px' }}>
                    {trackError}
                  </p>
                )}

                {trackedResult && (
                  <div className="status-banner success" style={{ marginTop: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <strong>
                        {trackedResult.reference_id} — {trackedResult.full_name}
                      </strong>
                      <span className="pill-badge">Status: {trackedResult.status}</span>
                    </div>
                    <div>
                      <strong>Position:</strong> {trackedResult.position} ·{' '}
                      <strong>Latest Update:</strong> {trackedResult.latest_update}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="form-panel" id="career-application-form">
              <h3>Career application</h3>
              <p className="form-sub">
                Submit your profile and resume directly to our SQL-backed Kenchain Talent Desk.
              </p>

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="career-name">Full name *</label>
                    <input
                      id="career-name"
                      type="text"
                      placeholder="Your full name"
                      value={form.fullName}
                      onChange={(e) => {
                        setForm({ ...form, fullName: e.target.value });
                        setErrors({ ...errors, fullName: undefined });
                      }}
                    />
                    {errors.fullName && <span className="field-error">{errors.fullName}</span>}
                  </div>

                  <div className="field">
                    <label htmlFor="career-email">Email address *</label>
                    <input
                      id="career-email"
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        setErrors({ ...errors, email: undefined });
                      }}
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>

                  <div className="field">
                    <label htmlFor="career-phone">Phone number *</label>
                    <input
                      id="career-phone"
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
                    <label htmlFor="career-exp">Experience level</label>
                    <select
                      id="career-exp"
                      value={form.experience}
                      onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    >
                      <option value="Fresher">Fresher</option>
                      <option value="1–2 years">1–2 years</option>
                      <option value="3–5 years">3–5 years</option>
                      <option value="6–10 years">6–10 years</option>
                      <option value="10+ years">10+ years</option>
                    </select>
                  </div>

                  <div className="field full">
                    <label htmlFor="career-position">Position / area of interest *</label>
                    <select
                      id="career-position"
                      value={form.position}
                      onChange={(e) => {
                        setForm({ ...form, position: e.target.value });
                        setErrors({ ...errors, position: undefined });
                      }}
                    >
                      <option value="">Select a career track or division…</option>
                      {positionOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.position && <span className="field-error">{errors.position}</span>}
                  </div>

                  <div className="field full">
                    <label htmlFor="career-resume">Upload resume (PDF, DOC, DOCX · max 5 MB) *</label>
                    <div className="file-upload-box">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px' }}>
                        <Upload size={18} color="#147D78" />
                        <span>
                          {form.resume
                            ? `Selected: ${form.resume.name}`
                            : 'Choose your CV / resume file'}
                        </span>
                      </div>
                      <input
                        id="career-resume"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileChange}
                        style={{ maxWidth: '240px', padding: '6px', border: 'none', background: 'transparent' }}
                      />
                    </div>
                    {errors.resume && <span className="field-error">{errors.resume}</span>}
                  </div>

                  <div className="field full">
                    <label htmlFor="career-message">Tell us about yourself (optional)</label>
                    <textarea
                      id="career-message"
                      rows={3}
                      placeholder="Brief summary of your qualifications, skills or preferred location…"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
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
                  <span>{submitting ? 'Uploading & registering…' : 'Submit Application'}</span>
                  <ArrowUpRight size={17} />
                </button>
              </form>

              {submittedApp && (
                <div className="status-banner success" role="status">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
                    <CheckCircle2 size={18} />
                    <span>Application Submitted &amp; Stored</span>
                  </div>
                  <div className="ref-box" style={{ marginTop: '6px' }}>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--muted)' }}>
                        APPLICATION REFERENCE ID
                      </div>
                      <strong style={{ fontSize: '18px' }}>{submittedApp.reference_id}</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '7px 12px', fontSize: '12px' }}
                      onClick={() => {
                        navigator.clipboard?.writeText(submittedApp.reference_id);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1800);
                      }}
                    >
                      <Copy size={13} />
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <div>
                    Status: <strong>{submittedApp.status}</strong>. Use your Reference ID and email
                    in the Application Tracker to follow updates.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
