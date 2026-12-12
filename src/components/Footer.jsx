import { COMPANY } from '../data/company';
import { DIVISIONS } from '../data/divisions';
import { KenchainMonogram } from './Header';

export default function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-lockup" onClick={() => onNavigate('home')}>
              <KenchainMonogram size={44} />
              <span className="brand-text">
                <span className="brand-name" style={{ color: '#FFFFFF' }}>
                  {COMPANY.brandShort}
                </span>
                <span className="brand-sub" style={{ color: '#A9B4C8' }}>
                  {COMPANY.brandSub}
                </span>
              </span>
            </div>
            <p className="footer-brand-desc">
              {COMPANY.shortLegalName} — building global businesses across industries, rooted in
              India’s growth story.
            </p>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul className="footer-links">
              <li>
                <button type="button" onClick={() => onNavigate('home')}>
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')}>
                  About us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('divisions')}>
                  Our divisions
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('projects')}>
                  Upcoming projects
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('careers')}>
                  Careers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')}>
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Kenchain 2.0 Platform</h4>
            <ul className="footer-links">
              <li>
                <button type="button" onClick={() => onNavigate('innovation')}>
                  Digital Innovation (/innovation)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('rfq')}>
                  Smart RFQ Portal
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('recommender')}>
                  Division Recommender
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('track')}>
                  Track Enquiry &amp; Application
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('admin')}>
                  BI Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <ul className="footer-links">
              <li>
                <a href="mailto:kenchain@kgfipl.com">kenchain@kgfipl.com</a>
              </li>
              <li>
                <a href="mailto:career@kgfipl.com">career@kgfipl.com</a>
              </li>
              <li>
                <a
                  href={COMPANY.office.mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {COMPANY.office.cityShort}, India
                </a>
              </li>
              <li style={{ fontSize: '13px', color: '#8F9BB0', paddingTop: '6px' }}>
                {COMPANY.office.addressLine1}, {COMPANY.office.addressLine2}
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{COMPANY.copyright}</span>
          <span>{COMPANY.registrationNote}</span>
        </div>
      </div>
    </footer>
  );
}
