import Projects from '../components/Projects';
import CtaBanner from '../components/CtaBanner';

export default function ProjectsPage({ onNavigate }) {
  return (
    <>
      <section className="page-top">
        <div className="container">
          <div className="eyebrow">STRATEGIC ROADMAP</div>
          <h1>
            Upcoming <em className="serif-accent">ventures.</em>
          </h1>
          <p className="page-top-sub">
            Initiatives in planning and feasibility. Locations and timelines will be announced as
            plans are confirmed.
          </p>
        </div>
      </section>

      <Projects previewOnly={false} onNavigate={onNavigate} />
      <CtaBanner onNavigate={onNavigate} />
    </>
  );
}
