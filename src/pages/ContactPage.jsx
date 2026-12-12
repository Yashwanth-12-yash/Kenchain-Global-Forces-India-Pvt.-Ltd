import Contact from '../components/Contact';

export default function ContactPage({ onNavigate, onTrackRef }) {
  return (
    <>
      <section className="page-top">
        <div className="container">
          <div className="eyebrow">GET IN TOUCH</div>
          <h1>
            Let’s make <em className="serif-accent">progress</em> together.
          </h1>
          <p className="page-top-sub">
            Connect with our team for business enquiries, partnerships, projects and career
            opportunities.
          </p>
        </div>
      </section>

      <Contact onNavigate={onNavigate} onTrackRef={onTrackRef} />
    </>
  );
}
