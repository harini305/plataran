import { OFFICE, SOCIAL } from '@/data/site';
import Icon from './Icon';

export default function Footer() {
  return (
    <footer className="footer">
      <a href="#top" className="ft-logo" aria-label="Plataran Indonesia, back to top">
        <img src="/img/logo-light.png" alt="" width="220" height="135" loading="lazy" />
      </a>
      <a href={OFFICE.phoneHref} className="ft-link">T. {OFFICE.phone}</a>
      <a href={`mailto:${OFFICE.email}`} className="ft-link">{OFFICE.email}</a>
      <ul className="ft-social">
        {SOCIAL.map((s) => (
          <li key={s.label}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Plataran on ${s.label}`}><Icon name={s.icon} /></a>
          </li>
        ))}
      </ul>
      <p className="ft-copy">© 2026 Plataran Indonesia</p>
    </footer>
  );
}
