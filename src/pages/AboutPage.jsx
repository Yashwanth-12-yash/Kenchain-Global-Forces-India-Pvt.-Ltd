import About from '../components/About';
import WhyChooseUs from '../components/WhyChooseUs';
import CtaBanner from '../components/CtaBanner';
import { COMPANY } from '../data/company';

export default function AboutPage({ onNavigate }) {
  return (
    <>
      <section className="page-top">
        <div className="container">
          <div className="eyebrow">{COMPANY.about.eyebrow}</div>
          <h1>
            {COMPANY.about.headlinePrefix}
            <em className="serif-accent">{COMPANY.about.headlineAccent}</em>
          </h1>
          <p className="page-top-sub">{COMPANY.about.subtitle}</p>
        </div>
      </section>

      <About compact={false} onNavigate={onNavigate} />
      <WhyChooseUs />
      <CtaBanner onNavigate={onNavigate} />
    </>
  );
}
