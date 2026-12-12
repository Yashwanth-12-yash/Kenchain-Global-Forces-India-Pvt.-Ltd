import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Info, Mail } from 'lucide-react';

export default function ReviewsSection() {
  const [name, setName] = useState('');
  const [rating, setRating] = useState('5');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !feedback.trim()) {
      setError('Please enter your name and share your experience before submitting.');
      return;
    }
    setError('');
    setSubmitted({
      name: name.trim(),
      rating,
      feedback: feedback.trim(),
    });
    setName('');
    setFeedback('');
  };

  return (
    <section className="section review-band">
      <div className="container">
        <div className="split-form-layout">
          <div>
            <div className="eyebrow eyebrow-gold">REVIEWS & FEEDBACK</div>
            <h2 className="section-heading" style={{ color: '#FFFFFF' }}>
              Your experience helps us <em className="serif-gold">move forward.</em>
            </h2>
            <p className="lead-copy" style={{ color: 'rgba(255,255,255,0.82)' }}>
              We welcome feedback from clients, partners and visitors. Share your experience with
              the Kenchain team.
            </p>
            <div className="review-quote-box">
              “ Real feedback matters. Verified partner and visitor reviews are reviewed by our
              corporate team before publication.
            </div>
          </div>

          <div className="form-panel">
            <h3>Share a review</h3>
            <p className="form-sub">
              Your feedback helps us improve service and partnership coordination.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label htmlFor="review-name">Your name *</label>
                <input
                  id="review-name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="review-rating">Select rating *</label>
                <select
                  id="review-rating"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                >
                  <option value="5">★★★★★ — Excellent</option>
                  <option value="4">★★★★ — Very good</option>
                  <option value="3">★★★ — Good</option>
                  <option value="2">★★ — Fair</option>
                  <option value="1">★ — Needs improvement</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="review-text">Tell us about your experience *</label>
                <textarea
                  id="review-text"
                  rows={3}
                  placeholder="Share your feedback…"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </div>

              {error && (
                <p className="field-error" style={{ marginBottom: '12px' }}>
                  {error}
                </p>
              )}

              <button type="submit" className="btn" style={{ width: '100%' }}>
                <span>Send your feedback</span>
                <ArrowUpRight size={17} />
              </button>

              <div className="form-demo-note">
                <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  Demo mode: Reviews are validated locally and not published automatically.
                </span>
              </div>
            </form>

            {submitted && (
              <div className="status-banner success" role="status">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
                  <CheckCircle2 size={18} />
                  <span>Feedback prepared (Demo mode)</span>
                </div>
                <div>
                  Thank you, <strong>{submitted.name}</strong>. You can send your feedback directly
                  to our corporate desk:
                </div>
                <div>
                  <a
                    href={`mailto:kenchain@kgfipl.com?subject=${encodeURIComponent(
                      `Feedback (${submitted.rating}/5) from ${submitted.name}`
                    )}&body=${encodeURIComponent(submitted.feedback)}`}
                    className="btn btn-outline"
                    style={{ padding: '9px 16px', fontSize: '13px' }}
                  >
                    <Mail size={15} />
                    <span>Email kenchain@kgfipl.com</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
