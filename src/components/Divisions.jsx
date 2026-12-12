import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X, Mail } from 'lucide-react';
import { DIVISIONS, DIVISION_CATEGORIES, FEATURED_PORTFOLIO } from '../data/divisions';
import SafeImage from './SafeImage';

export default function Divisions({ previewOnly = false, onNavigate, onSelectForRfq }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedDivision, setSelectedDivision] = useState(null);

  const categoryCounts = useMemo(() => {
    const counts = { All: DIVISIONS.length };
    DIVISION_CATEGORIES.slice(1).forEach((cat) => {
      counts[cat] = DIVISIONS.filter((d) => d.category === cat).length;
    });
    return counts;
  }, []);

  const filteredDivisions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DIVISIONS.filter((div) => {
      const matchesCat = activeCategory === 'All' || div.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        div.name.toLowerCase().includes(q) ||
        div.summary.toLowerCase().includes(q) ||
        div.category.toLowerCase().includes(q) ||
        div.capabilities.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, activeCategory]);

  if (previewOnly) {
    return (
      <section className="section" style={{ paddingTop: '24px' }}>
        <div className="container">
          <div className="section-head-row">
            <div>
              <div className="eyebrow">EXPLORE OUR PORTFOLIO</div>
              <h2 className="section-heading" style={{ marginBottom: 0 }}>
                Industries in <em className="serif-accent">motion.</em>
              </h2>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate('divisions')}
            >
              <span>View all divisions</span>
              <ArrowUpRight size={17} />
            </button>
          </div>

          <div className="featured-trio">
            {FEATURED_PORTFOLIO.map((item) => (
              <article
                key={item.kicker}
                className="feature-card"
                onClick={() => onNavigate('divisions')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate('divisions');
                  }
                }}
              >
                <SafeImage src={item.image} alt={item.title} />
                <div className="feature-card-overlay" />
                <div className="feature-card-body">
                  <div className="feature-card-kicker">{item.kicker}</div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div className="divisions-toolbar">
          <div className="search-box">
            <Search size={18} className="search-box-icon" />
            <label htmlFor="division-search" className="sr-only">
              Search business divisions
            </label>
            <input
              id="division-search"
              type="search"
              className="search-input"
              placeholder="Search divisions — solar, freight, EV, security…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-bar" role="group" aria-label="Filter divisions by category">
            {DIVISION_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`filter-btn ${activeCategory === category ? 'active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                <span>{category}</span>
                <span className="filter-count">({categoryCounts[category] ?? 0})</span>
              </button>
            ))}
          </div>
        </div>

        {filteredDivisions.length === 0 ? (
          <div className="info-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
            <h3 style={{ marginBottom: '10px' }}>No matching divisions found</h3>
            <p style={{ color: 'var(--muted)', marginBottom: '18px' }}>
              Try adjusting your search keywords or reset the category filter.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="divisions-grid">
            {filteredDivisions.map((div) => (
              <article
                key={div.id}
                className="division-card"
                style={{ '--division-accent': div.accent }}
              >
                <div className="division-media">
                  <SafeImage src={div.image} alt={div.name} />
                  <span className="division-media-badge">DIVISION {div.number}</span>
                  <span className="division-category-pill">{div.category}</span>
                </div>

                <div className="division-body">
                  <h3>{div.name}</h3>
                  <p className="division-summary">{div.summary}</p>
                  <ul className="division-highlights">
                    {div.capabilities.slice(0, 4).map((cap) => (
                      <li key={cap}>
                        <span className="division-dot" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="division-footer">
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setSelectedDivision(div)}
                    >
                      <span>Explore division</span>
                      <ArrowUpRight size={16} />
                    </button>
                    <a
                      href={`mailto:${div.contactEmail}?subject=${encodeURIComponent(
                        `Enquiry: ${div.name}`
                      )}`}
                      style={{
                        fontSize: '13.5px',
                        fontWeight: 700,
                        color: 'var(--teal)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Mail size={15} />
                      <span>{div.contactEmail}</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedDivision && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="division-modal-title"
          onClick={() => setSelectedDivision(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-hero">
              <SafeImage src={selectedDivision.image} alt={selectedDivision.name} />
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close division details"
                onClick={() => setSelectedDivision(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="eyebrow">
                DIVISION {selectedDivision.number} · {selectedDivision.category}
              </div>
              <h3 id="division-modal-title">{selectedDivision.name}</h3>
              <p className="lead-copy" style={{ fontSize: '16px', marginBottom: '18px' }}>
                {selectedDivision.summary}
              </p>

              <h4 style={{ fontSize: '15px', marginBottom: '10px' }}>Core Focus & Capabilities</h4>
              <ul className="modal-list">
                {selectedDivision.capabilities.map((cap) => (
                  <li key={cap}>{cap}</li>
                ))}
              </ul>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    onSelectForRfq?.({ division: selectedDivision.name });
                    setSelectedDivision(null);
                    onNavigate('rfq');
                  }}
                >
                  <span>Request Smart RFQ</span>
                  <ArrowUpRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setSelectedDivision(null);
                    onNavigate('contact');
                  }}
                >
                  <span>General Enquiry</span>
                </button>
                <a
                  href={`mailto:${selectedDivision.contactEmail}?subject=${encodeURIComponent(
                    `Division Enquiry: ${selectedDivision.name}`
                  )}`}
                  className="btn btn-outline"
                >
                  <Mail size={16} />
                  <span>{selectedDivision.contactEmail}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
