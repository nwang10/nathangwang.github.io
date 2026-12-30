import { projects } from '../data/projects';

export const Projects: React.FC = () => (
  <div id="projects">
    {projects.map((project) => (
      <section key={project.id} className="stop is-right" data-stop={project.id} aria-labelledby={`${project.id}-title`}>
        <article className="panel">
          <h2 id={`${project.id}-title`}>{project.title}</h2>
          <p className="muted">{project.dates}</p>
          <p className="lead">{project.description}</p>
          <ul>
            {project.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
          <p className="muted">{project.technologies.join(', ')}</p>
          {project.github && (
            <a className="button" href={project.github} target="_blank" rel="noopener noreferrer">
              Code on GitHub
            </a>
          )}
          {project.note && <p className="panel-role">{project.note}</p>}
        </article>
      </section>
    ))}
  </div>
);
