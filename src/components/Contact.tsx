import { asset } from '../lib/asset';

const links = [
  { label: 'Email', value: 'ngwang@wisc.edu', href: 'mailto:ngwang@wisc.edu' },
  { label: 'LinkedIn', value: 'nathangwang', href: 'https://linkedin.com/in/nathangwang' },
  { label: 'GitHub', value: 'nwang10', href: 'https://github.com/nwang10' },
  { label: 'Phone', value: '(331) 229-7983', href: 'tel:+13312297983' },
  { label: 'Resume', value: 'PDF, one page', href: asset('nathan-wang-resume.pdf') }
];

export const Contact: React.FC = () => (
  <section id="contact" className="stop" data-stop="contact" aria-labelledby="contact-title">
    <div className="panel">
      <h2 id="contact-title">Make contact</h2>
      <p className="lead">Always up for interesting projects, good collaborators and spreadsheet duels.</p>
      <ul className="links">
        {links.map(({ label, value, href }) => (
          <li key={label}>
            <a href={href} {...(/^(mailto|tel)/.test(href) ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
              <span>{label}</span>
              <span>{value}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
