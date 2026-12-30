import { useState } from 'react';
import { alsoComfortableWith, places, skills, type Place } from '../data/skills';

export const Skills: React.FC = () => {
  const [selected, setSelected] = useState(skills[0]);

  return (
    <section id="skills" className="band" data-cover aria-labelledby="skills-title">
      <div className="band-inner">
        <h2 id="skills-title">Tools, and where I used them</h2>
        <p className="band-intro">The bigger the word, the more places I have put it to work. Pick one to see where.</p>
        <div className="skills">
          <div className="skill-cloud">
            {skills.map((skill) => (
              <button
                key={skill.name}
                type="button"
                className="skill"
                style={{ '--uses': skill.used.length } as React.CSSProperties}
                aria-pressed={skill === selected}
                onClick={() => setSelected(skill)}
                onPointerEnter={(event) => event.pointerType === 'mouse' && setSelected(skill)}
                onFocus={() => setSelected(skill)}
              >
                {skill.name}
              </button>
            ))}
          </div>
          <div className="evidence" aria-live="polite">
            <h3>{selected.name}</h3>
            <ul>
              {(Object.keys(places) as Place[]).map((place) => (
                <li key={place} className={selected.used.includes(place) ? 'is-used' : undefined} aria-hidden={!selected.used.includes(place)}>
                  {places[place]}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="band-foot">
          <p>
            <strong>Also comfortable with</strong>
            {alsoComfortableWith.join(', ')}.
          </p>
          <p>
            <strong>University of Wisconsin–Madison, 2022 – 2026</strong>
            BBA in Computer Science and Business. Coursework in big data systems, artificial intelligence and mobile
            development.
          </p>
        </div>
      </div>
    </section>
  );
};
