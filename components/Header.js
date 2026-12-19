'use client';
import { useEffect, useState } from 'react';
import { NAV } from '@/data/site';

export default function Header() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    // reload starts at the top, unless the address points at a section
    if (!location.hash) window.scrollTo(0, 0);
    const hero = document.getElementById('top');
    const footer = document.querySelector('.footer');
    const onScroll = () => setSolid(window.scrollY > (hero?.offsetHeight || 600) - 120);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const fo = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { threshold: 0.01 });
    if (footer) fo.observe(footer);
    const ids = NAV.map((n) => n.href.slice(1));
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.concat('top', 'reserve').forEach((id) => { const el = document.getElementById(id); if (el) so.observe(el); });
    return () => { window.removeEventListener('scroll', onScroll); fo.disconnect(); so.disconnect(); };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="hdr" data-solid={solid || open ? '' : undefined} data-hidden={hidden && !open ? '' : undefined}>
      <a href="#top" className="hdr-logo" aria-label="Plataran Indonesia, back to top" onClick={() => setOpen(false)}>
        <img src="/img/logo-light.png" alt="" width="220" height="135" />
      </a>
      <nav className="hdr-nav" aria-label="Sections">
        {NAV.map((n) => (
          <a key={n.href} href={n.href} aria-current={active === n.href.slice(1) ? 'true' : undefined}>{n.label}</a>
        ))}
      </nav>
      <a href="#reserve" className="btn btn-gold hdr-cta" onClick={() => setOpen(false)}>Reservations</a>
      <button className="hdr-menu" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
        <span className="sr">{open ? 'Close menu' : 'Open menu'}</span>
        <i aria-hidden="true" /><i aria-hidden="true" />
      </button>
      <div id="menu" className="menu" data-open={open ? '' : undefined} hidden={!open}>
        <nav aria-label="Menu">
          {NAV.map((n) => <a key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</a>)}
          <a href="#reserve" onClick={() => setOpen(false)}>Reservations</a>
        </nav>
      </div>
    </header>
  );
}
