import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight, Sparkles } from 'lucide-react';
import { COMPANY } from '../data/company';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'divisions', label: 'Divisions' },
  { id: 'projects', label: 'Projects' },
  { id: 'careers', label: 'Careers' },
  { id: 'contact', label: 'Contact' },
];

const PLATFORM_2_ITEMS = [
  { id: 'innovation', label: 'Kenchain 2.0 Innovation' },
  { id: 'rfq', label: 'Smart RFQ' },
  { id: 'recommender', label: 'Division Recommender' },
  { id: 'track', label: 'Track Enquiry / App' },
  { id: 'admin', label: 'BI Admin Dashboard' },
];

export function KenchainMonogram({ size = 46 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Subtle circular crest aura */}
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="14"
        fill="#101D38"
        stroke="#D6B15B"
        strokeWidth="1.5"
      />
      {/* Crown above K */}
      <path
        d="M21 19L24.5 13L32 17.5L39.5 13L43 19H21Z"
        fill="#D6B15B"
      />
      {/* Stylized double-line gold K monogram */}
      <path
        d="M22 23V49M26 23V49M26 37L41 23M31 33L43 49M26 39L37 49"
        stroke="#E5CA83"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 52.5H45"
        stroke="#D6B15B"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Header({ currentPage, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    const handleResize = () => {
      if (window.innerWidth > 950) {
        setMobileOpen(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [currentPage]);

  const handleNavClick = (pageId) => {
    setMobileOpen(false);
    onNavigate(pageId);
  };

  return (
    <>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container header-inner">
          <a
            href="#home"
            className="brand-lockup"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            aria-label="Kenchain Global Forces India Pvt. Ltd. Home"
          >
            <KenchainMonogram size={46} />
            <span className="brand-text">
              <span className="brand-name">{COMPANY.brandShort}</span>
              <span className="brand-sub">{COMPANY.brandSub}</span>
            </span>
          </a>

          <div className="header-nav-group">
            <nav className="nav-pill-wrap" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={currentPage === item.id ? 'page' : undefined}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              className={`nav-innovation-btn ${
                ['innovation', 'rfq', 'recommender', 'track', 'admin'].includes(currentPage)
                  ? 'active'
                  : ''
              }`}
              onClick={() => handleNavClick('innovation')}
              title="Kenchain 2.0 Digital Innovation & Platform Tools"
            >
              <Sparkles size={14} />
              <span>2.0 Platform</span>
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <div className="mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mobile-nav-item ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={18} />
              </button>
            ))}

            <div className="mobile-section-label">KENCHAIN 2.0 PLATFORM</div>
            {PLATFORM_2_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mobile-nav-item ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={18} />
              </button>
            ))}
          </div>
          <div className="mobile-drawer-meta">
            <div style={{ fontWeight: 700, color: '#E5CA83', marginBottom: '4px' }}>
              {COMPANY.legalName}
            </div>
            <div>{COMPANY.office.cityShort} · kenchain@kgfipl.com</div>
          </div>
        </div>
      )}
    </>
  );
}
