import { ArrowUpRight, ShieldCheck, Award, Compass, Flag, Target, Eye } from 'lucide-react';
import { COMPANY } from '../data/company';
import SafeImage from './SafeImage';
import constructionImg from '../assets/construction.jpg';
import corporateImg from '../assets/corporate-finance.jpg';

const VALUE_ICONS = [ShieldCheck, Award, Compass, Flag];

export default function About({ compact = false, onNavigate }) {
  return (
    <section className="section" id="about-section">
      <div className="container">
        <div className="about-split">
          <div>
            <div className="eyebrow">
              {compact ? 'WHO WE ARE' : 'COMPANY OVERVIEW'}
            </div>
            <h2 className="section-heading">
              {compact ? (
                <>
                  One group. Multiple capabilities. Building what’s{' '}
                  <em className="serif-accent">next.</em>
                </>
              ) : (
                <>
                  A diversified Indian group built for{' '}
                  <em className="serif-accent">long-term impact.</em>
                </>
              )}
            </h2>

            {compact ? (
              <p className="lead-copy">
                Kenchain is a diversified Indian business group building dependable businesses
                across infrastructure, clean energy, manufacturing, agriculture, trade, finance,
                manpower and hospitality — rooted in India and ready for the world.
              </p>
            ) : (
              COMPANY.about.paragraphs.map((p, idx) => (
                <p className="lead-copy" key={idx}>
                  {p}
                </p>
              ))
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '26px' }}>
              {compact ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onNavigate('about')}
                >
                  <span>Learn More About Kenchain</span>
                  <ArrowUpRight size={17} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onNavigate('contact')}
                >
                  <span>Speak with our team</span>
                  <ArrowUpRight size={17} />
                </button>
              )}
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onNavigate('divisions')}
              >
                <span>Explore 10 Divisions</span>
              </button>
            </div>

            {compact && (
              <>
                <div className="stats-grid">
                  {COMPANY.stats.map((stat) => (
                    <div className="stat-card" key={stat.label}>
                      <div className="stat-val">{stat.value}</div>
                      <div className="stat-label">{stat.label}</div>
                    </div>
                  ))}
                </div>
                <div className="stats-footnote">{COMPANY.statsFootnote}</div>
              </>
            )}
          </div>

          <div className="about-collage">
            <div className="collage-main">
              <SafeImage
                src={corporateImg}
                alt="Kenchain Global Forces corporate operations campus in Bengaluru"
              />
              <span className="collage-tag">KENCHAIN · INDIA</span>
            </div>
            <div className="collage-secondary">
              <SafeImage
                src={constructionImg}
                alt="Kenchain infrastructure and engineering capability"
              />
            </div>
            <div className="collage-badge">
              <strong>10 business divisions</strong>
              <span>one connected group</span>
            </div>
          </div>
        </div>

        {!compact && (
          <>
            <div className="mv-grid">
              <article className="mv-card">
                <h3>
                  <Target size={24} color="#D6B15B" />
                  <span>{COMPANY.about.mission.title}</span>
                </h3>
                <p>{COMPANY.about.mission.text}</p>
              </article>

              <article className="mv-card">
                <h3>
                  <Eye size={24} color="#147D78" />
                  <span>{COMPANY.about.vision.title}</span>
                </h3>
                <p>{COMPANY.about.vision.text}</p>
              </article>
            </div>

            <div style={{ marginTop: '64px' }}>
              <div className="eyebrow">CORE VALUES</div>
              <h2 className="section-heading" style={{ fontSize: 'clamp(28px, 3.4vw, 42px)' }}>
                Principles that guide every <em className="serif-accent">commitment.</em>
              </h2>
              <div className="values-grid">
                {COMPANY.about.values.map((val, idx) => {
                  const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
                  return (
                    <article className="value-card" key={val.title}>
                      <div className="value-icon-box">
                        <Icon size={22} />
                      </div>
                      <h3>{val.title}</h3>
                      <p>{val.description}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
