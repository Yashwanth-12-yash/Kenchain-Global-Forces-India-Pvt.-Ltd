import Careers from '../components/Careers';
import CtaBanner from '../components/CtaBanner';

export default function CareersPage({ onNavigate }) {
  return (
    <>
      <section className="page-top">
        <div className="container">
          <div className="eyebrow">WORK WITH US</div>
          <h1>
            Build what’s <em className="serif-accent">next.</em>
          </h1>
          <p className="page-top-sub">
            Industry exposure, mentorship and growth across multiple sectors. The tracks below
            represent areas of ongoing interest, not a list of confirmed open vacancies.
          </p>
        </div>
      </section>

      <Careers onNavigate={onNavigate} />
      <CtaBanner onNavigate={onNavigate} />
    </>
  );
}
