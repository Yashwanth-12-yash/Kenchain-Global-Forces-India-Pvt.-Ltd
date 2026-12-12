import { useEffect, useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { HERO_SLIDES } from '../data/slides';

export default function HeroSlider({ onNavigate }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = HERO_SLIDES.length;

  const goToSlide = useCallback(
    (index) => {
      setActiveIndex((index + total) % total);
    },
    [total]
  );

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(nextSlide, 5500);
    return () => clearInterval(timer);
  }, [paused, nextSlide, activeIndex]);

  const currentSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      className="hero-carousel"
      aria-roledescription="carousel"
      aria-label="Kenchain Global Forces core industrial themes"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {HERO_SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
          className={`hero-slide-bg ${idx === activeIndex ? 'active' : ''}`}
          aria-hidden={idx !== activeIndex}
        >
          <img src={slide.image} alt={slide.imageAlt} />
        </div>
      ))}

      <div className="hero-shade" />

      {/* Decorative sweeping gold longitude arcs and concentric rings */}
      <div className="hero-longitude" aria-hidden="true">
        <svg viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" fill="none">
          <g className="arc-drift">
            <path
              d="M -60 760 C 260 40, 880 40, 1280 560"
              stroke="#D6B15B"
              strokeOpacity="0.48"
              strokeWidth="1.4"
              strokeDasharray="7 10"
            />
            <path
              d="M 80 820 C 420 120, 990 120, 1460 480"
              stroke="#6EC6B7"
              strokeOpacity="0.34"
              strokeWidth="1.2"
              strokeDasharray="3 13"
            />
            <path
              d="M -120 560 C 310 180, 960 220, 1480 690"
              stroke="#FFFFFF"
              strokeOpacity="0.22"
              strokeWidth="1"
              strokeDasharray="2 16"
            />
            <circle cx="520" cy="182" r="4.5" fill="#E5CA83" />
            <circle cx="520" cy="182" r="11" stroke="#E5CA83" strokeOpacity="0.35" />
            <circle cx="910" cy="242" r="5" fill="#E5CA83" />
            <circle cx="910" cy="242" r="13" stroke="#E5CA83" strokeOpacity="0.32" />
            <circle cx="1180" cy="405" r="3.5" fill="#6EC6B7" />
          </g>
          <circle
            cx="1260"
            cy="240"
            r="220"
            stroke="#D6B15B"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          <circle
            cx="1260"
            cy="240"
            r="320"
            stroke="#FFFFFF"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
        </svg>
      </div>

      <div className="hero-inner">
        <div className="hero-content" key={currentSlide.id}>
          <div className="hero-eyebrow">{currentSlide.eyebrow}</div>
          <h1 className="hero-title">{currentSlide.headline}</h1>
          <p className="hero-desc">{currentSlide.description}</p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-light"
              onClick={() => onNavigate(currentSlide.primaryCta.page)}
            >
              <span>{currentSlide.primaryCta.label}</span>
              <ArrowUpRight size={17} />
            </button>
            <button
              type="button"
              className="hero-text-link"
              style={{ background: 'none', borderTop: 0, borderLeft: 0, borderRight: 0 }}
              onClick={() => onNavigate(currentSlide.secondaryCta.page)}
            >
              <span>{currentSlide.secondaryCta.label}</span>
              <ArrowUpRight size={16} className="arrow-gold" />
            </button>
          </div>
        </div>

        <div className="hero-bottom-bar">
          <div className="hero-controls-left">
            <div className="hero-dots" role="tablist" aria-label="Choose slide">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Slide ${idx + 1}: ${slide.headline}`}
                  className={`hero-dot ${idx === activeIndex ? 'active' : ''}`}
                  onClick={() => goToSlide(idx)}
                />
              ))}
            </div>

            <div className="hero-arrows">
              <button
                type="button"
                className="hero-arrow-btn"
                aria-label="Previous slide"
                onClick={prevSlide}
              >
                <ArrowLeft size={16} />
              </button>
              <button
                type="button"
                className="hero-arrow-btn"
                aria-label="Next slide"
                onClick={nextSlide}
              >
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="hero-progress-track" aria-hidden="true">
              <div
                key={`${activeIndex}-${paused ? 'paused' : 'run'}`}
                className="hero-progress-fill"
                style={paused ? { animationPlayState: 'paused' } : undefined}
              />
            </div>
          </div>

          <div className="hero-counter-right">
            <div className="hero-counter-num">
              <span className="current">{currentSlide.counter}</span>
              <span className="total">/ 0{total}</span>
            </div>
            <div className="hero-caption">PEOPLE · CAPABILITIES · PARTNERSHIPS</div>
          </div>
        </div>
      </div>
    </section>
  );
}
