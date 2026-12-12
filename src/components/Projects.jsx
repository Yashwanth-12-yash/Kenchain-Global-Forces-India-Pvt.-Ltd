import { useState } from 'react';
import { ArrowUpRight, MapPin, Info, X } from 'lucide-react';
import { PROJECTS, PROJECTS_DISCLAIMER } from '../data/projects';
import SafeImage from './SafeImage';

export default function Projects({ previewOnly = false, onNavigate }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const displayedProjects = previewOnly ? PROJECTS.slice(0, 2) : PROJECTS;

  return (
    <section className="section" style={previewOnly ? { paddingTop: '24px' } : undefined}>
      <div className="container">
        {previewOnly && (
          <div className="section-head-row">
            <div>
              <div className="eyebrow">STRATEGIC ROADMAP</div>
              <h2 className="section-heading" style={{ marginBottom: 0 }}>
                Upcoming <em className="serif-accent">ventures.</em>
              </h2>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate('projects')}
            >
              <span>View all ventures</span>
              <ArrowUpRight size={17} />
            </button>
          </div>
        )}

        <div className="projects-grid">
          {displayedProjects.map((project) => (
            <article className="project-card" key={project.id}>
              <div className="project-media">
                <SafeImage src={project.image} alt={project.name} />
                <span className="project-status-badge">{project.status}</span>
              </div>

              <div className="project-body">
                <div className="project-meta-top">
                  <span>{project.number} / {project.category}</span>
                  <span>{project.disclaimerTag}</span>
                </div>
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
                <div className="project-footer">
                  <span className="project-location">
                    <MapPin size={15} color="#147D78" />
                    <span>{project.location}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '11px 18px', fontSize: '13px' }}
                    onClick={() => setSelectedProject(project)}
                  >
                    <span>View details</span>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="disclaimer-banner" role="note">
          <Info size={19} color="#D6B15B" style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{PROJECTS_DISCLAIMER}</span>
        </div>
      </div>

      {selectedProject && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-hero">
              <SafeImage src={selectedProject.image} alt={selectedProject.name} />
              <button
                type="button"
                className="modal-close-btn"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="eyebrow">
                {selectedProject.number} · {selectedProject.status}
              </div>
              <h3 id="project-modal-title">{selectedProject.name}</h3>
              <p className="lead-copy" style={{ fontSize: '16px', marginBottom: '16px' }}>
                {selectedProject.summary}
              </p>
              <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--teal)', marginBottom: '18px' }}>
                Target Corridor: {selectedProject.location} · Category: {selectedProject.category}
              </p>

              <h4 style={{ fontSize: '15px', marginBottom: '10px' }}>Planned Concept Scope</h4>
              <ul className="modal-list">
                {selectedProject.scopeNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>

              <div className="disclaimer-banner" style={{ marginTop: 0, marginBottom: '22px' }}>
                <Info size={18} color="#D6B15B" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{PROJECTS_DISCLAIMER}</span>
              </div>

              <button
                type="button"
                className="btn"
                onClick={() => {
                  setSelectedProject(null);
                  onNavigate('contact');
                }}
              >
                <span>Discuss partnership opportunities</span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
