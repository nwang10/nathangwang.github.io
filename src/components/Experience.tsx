import { jobs } from '../data/timeline';

export const Experience: React.FC = () => (
  <div id="experience">
    {jobs.map((job) => (
      <section key={job.id} className="stop" data-stop={job.id} aria-labelledby={`${job.id}-title`}>
        <article className="panel">
          <h2 id={`${job.id}-title`}>{job.company}</h2>
          <p className="panel-role">{job.title}</p>
          <p className="muted">
            {[job.dates, job.location].filter(Boolean).join(', ')}
          </p>
          {job.lead && <p className="lead">{job.lead}</p>}
          {job.figure && (
            <p className="figure">
              <strong>{job.figure}</strong> {job.figureLabel}
            </p>
          )}
          <ul>
            {job.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          <p className="muted">{job.skills.join(', ')}</p>
        </article>
      </section>
    ))}
  </div>
);
