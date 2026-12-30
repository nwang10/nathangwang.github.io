import { Link } from 'react-router-dom';
import { asset } from '../lib/asset';

interface HeroProps {
  ready: boolean;
  abducted: number;
  onAbduct: () => void;
}

const canAnimate = !matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Hero: React.FC<HeroProps> = ({ ready, abducted, onAbduct }) => (
  <section className="hero" data-stop="hero">
    {/* The name stands in the field as 3D letters once the scene is up. */}
    <h1 className={ready ? 'hero-name is-built' : 'hero-name'}>Nathan Wang</h1>
    <div className="hero-copy">
      <p className="hero-line">I build useful software and ship fast.</p>
      <p>
        Software developer at IBM in Durham, North Carolina. Also a competitive Excel player,{' '}
        <Link className="text-link" to="/#press">
          as seen in The Washington Post
        </Link>
        .
      </p>
      <div className="actions">
        <a className="button" href={asset('nathan-wang-resume.pdf')} target="_blank" rel="noopener noreferrer">
          Resume
        </a>
        {ready && canAnimate && (
          <button type="button" className="button is-quiet" onClick={onAbduct}>
            Abduct a cow
          </button>
        )}
        <span className="tally" role="status">
          {abducted > 0 && `${abducted} ${abducted === 1 ? 'cow' : 'cows'} abducted. All returned.`}
        </span>
      </div>
    </div>
  </section>
);
