import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { cycleTimeTheme, timeThemes, useTimeTheme, type TimeTheme } from '../lib/timeTheme';

interface HeaderProps {
  onLogoTripleClick: () => void;
}

const sections = [
  { label: 'Experience', to: '/#experience' },
  { label: 'Projects', to: '/#projects' },
  { label: 'Skills', to: '/#skills' },
  { label: 'Now', to: '/now' },
  { label: 'Contact', to: '/#contact' }
];

const names: Record<TimeTheme, string> = { morning: 'Dawn', day: 'Day', night: 'Night' };

const SkyIcon: React.FC<{ theme: TimeTheme }> = ({ theme }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    {theme === 'night' && <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" fill="currentColor" />}
    {theme === 'day' && (
      <>
        <circle cx="12" cy="12" r="4.5" fill="currentColor" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />
      </>
    )}
    {theme === 'morning' && (
      <>
        <path d="M7 17a5 5 0 0 1 10 0Z" fill="currentColor" />
        <path d="M2 17h20M12 5v3M4.5 9.5l2 2M19.5 9.5l-2 2" />
      </>
    )}
  </svg>
);

export const Header: React.FC<HeaderProps> = ({ onLogoTripleClick }) => {
  const [open, setOpen] = useState(false);
  const theme = useTimeTheme();
  const next = timeThemes[(timeThemes.indexOf(theme) + 1) % timeThemes.length];
  const clicks = useRef<number[]>([]);

  const handleLogoClick = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((at) => now - at < 900), now];
    if (clicks.current.length < 3) return;
    clicks.current = [];
    onLogoTripleClick();
  };

  return (
    <header className="header">
      <Link to="/#top" className="logo" onClick={handleLogoClick} aria-label="Nathan Wang, back to top">
        NW
      </Link>
      <nav className={open ? 'nav is-open' : 'nav'} id="nav" aria-label="Main">
        {sections.map(({ label, to }) => (
          <Link key={label} to={to} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
      </nav>
      <button type="button" className="sky-toggle" onClick={cycleTimeTheme} aria-label={`Sky: ${names[theme]}. Change to ${names[next]}`}>
        <SkyIcon theme={theme} />
        {names[theme]}
      </button>
      <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
    </header>
  );
};
