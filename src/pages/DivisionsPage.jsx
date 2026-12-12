import Divisions from '../components/Divisions';
import CtaBanner from '../components/CtaBanner';

export default function DivisionsPage({ onNavigate, onSelectForRfq }) {
  return (
    <>
      <section className="page-top">
        <div className="container">
          <div className="eyebrow">OUR PORTFOLIO</div>
          <h1>
            Ten divisions. <em className="serif-accent">One group.</em>
          </h1>
          <p className="page-top-sub">
            Explore the business areas and capabilities within Kenchain Global Forces India Private
            Limited.
          </p>
        </div>
      </section>

      <Divisions previewOnly={false} onNavigate={onNavigate} onSelectForRfq={onSelectForRfq} />
      <CtaBanner onNavigate={onNavigate} />
    </>
  );
}
