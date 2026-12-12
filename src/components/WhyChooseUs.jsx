import { Layers, Compass, Factory, Globe, Leaf, Handshake } from 'lucide-react';
import { COMPANY } from '../data/company';

const ICON_MAP = {
  layers: Layers,
  compass: Compass,
  factory: Factory,
  globe: Globe,
  leaf: Leaf,
  handshake: Handshake,
};

export default function WhyChooseUs() {
  return (
    <section className="section dark-band">
      <div className="container">
        <div className="eyebrow eyebrow-gold">THE KENCHAIN ADVANTAGE</div>
        <h2
          className="section-heading"
          style={{ color: '#FFFFFF', maxWidth: '720px' }}
        >
          Why partner with <em className="serif-gold">Kenchain?</em>
        </h2>
        <p
          className="lead-copy"
          style={{ color: 'rgba(255,255,255,0.78)', maxWidth: '640px' }}
        >
          Built around multi-sector coordination, disciplined execution, regulatory compliance and
          long-term institutional partnerships across India and global trade markets.
        </p>

        <div className="advantages-grid">
          {COMPANY.advantages.map((adv) => {
            const Icon = ICON_MAP[adv.icon] || Layers;
            return (
              <article className="advantage-card" key={adv.num}>
                <div className="advantage-top">
                  <span className="advantage-num">{adv.num}</span>
                  <span className="advantage-icon">
                    <Icon size={21} />
                  </span>
                </div>
                <h3>{adv.title}</h3>
                <p>{adv.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
