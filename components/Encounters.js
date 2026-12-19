'use client';
import { useEffect, useRef, useState } from 'react';
import { ENCOUNTERS, ENCOUNTER_TABS } from '@/data/site';
import { onTouch } from '@/lib/touch';
import { enquire } from '@/lib/enquire';
import { createRipple } from '@/lib/ripple';
import { gsap, reduced, useReveal } from '@/lib/motion';

const ALL = Object.values(ENCOUNTERS).flat();
const RESORT = { Komodo: 'Plataran Komodo', 'Labuan Bajo': 'Plataran Komodo', Flores: 'Plataran Komodo', 'West Bali': 'Plataran Menjangan', Borobudur: 'Plataran Borobudur', Bromo: 'Plataran Bromo' };

export default function Encounters() {
  const root = useRef(null);
  const frame = useRef(null);
  const canvas = useRef(null);
  const imgs = useRef({});
  const ripple = useRef(null);
  const [tab, setTab] = useState('adventure');
  const [cur, setCur] = useState(ENCOUNTERS.adventure[0].name);
  const [seen, setSeen] = useState(() => new Set([ENCOUNTERS.adventure[0].img]));
  const curRef = useRef(cur);
  useReveal(root);

  const show = (name) => {
    if (name === curRef.current) return;
    const e = ALL.find((x) => x.name === name);
    curRef.current = name;
    setCur(name);
    setSeen((s) => (s.has(e.img) ? s : new Set(s).add(e.img)));
    ripple.current?.hide();
    const el = imgs.current[e.img];
    Object.values(imgs.current).forEach((p) => { if (p !== el) gsap.to(p, { opacity: 0, duration: 0.5, ease: 'sine.inOut', overwrite: true }); });
    gsap.to(el, { opacity: 1, duration: reduced() ? 0.2 : 0.6, ease: 'sine.inOut', overwrite: true });
  };

  const pickTab = (id) => {
    if (id === tab) return;
    setTab(id);
    show(ENCOUNTERS[id][0].name);
  };

  // the ripple loads only when the section comes near the screen
  useEffect(() => {
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting || ripple.current) return;
      ripple.current = createRipple({
        host: frame.current,
        canvas: canvas.current,
        getSource: () => {
          const e = ALL.find((x) => x.name === curRef.current);
          const img = imgs.current[e.img];
          return img && img.complete && img.naturalWidth ? { img, water: e.water } : null;
        },
      });
      io.disconnect();
    }, { rootMargin: '300px' });
    io.observe(root.current);
    return () => { io.disconnect(); ripple.current?.destroy(); ripple.current = null; };
  }, []);

  const onKey = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = ENCOUNTER_TABS.findIndex((t) => t.id === tab);
    const n = ENCOUNTER_TABS[(i + d + ENCOUNTER_TABS.length) % ENCOUNTER_TABS.length];
    pickTab(n.id);
    root.current.querySelector(`#enc-tab-${n.id}`)?.focus();
  };

  const list = ENCOUNTERS[tab];
  const active = ALL.find((x) => x.name === cur);
  return (
    <section id="encounters" className="sec enc" ref={root}>
      <div className="enc-photo" ref={frame} data-rv data-water={active.water ? '' : undefined}>
        {ALL.map((e, i) => (
          <img
            key={e.img}
            ref={(n) => { if (n) imgs.current[e.img] = n; }}
            src={seen.has(e.img) ? `/img/${e.img}.webp` : undefined}
            alt={e.name === cur ? e.alt : ''}
            style={{ opacity: i === 0 ? 1 : 0 }}
            loading={i === 0 ? 'lazy' : undefined}
            decoding="async"
            width="1400"
            height="900"
          />
        ))}
        <canvas ref={canvas} className="enc-ripple" aria-hidden="true" />
      </div>
      <div className="enc-body">
        <h2 data-rv>Encounters</h2>
        <p className="enc-intro" data-rv>Destination-inspired activities, from cultural and culinary to adventure pursuits, at every Plataran stay.</p>
        <div className="tabs tabs-dark" role="tablist" aria-label="Kind of encounter" onKeyDown={onKey} data-rv>
          {ENCOUNTER_TABS.map((t) => (
            <button key={t.id} id={`enc-tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} tabIndex={tab === t.id ? 0 : -1} aria-controls="enc-list" onClick={() => pickTab(t.id)} {...onTouch(() => pickTab(t.id))}>
              {t.name}
            </button>
          ))}
        </div>
        <ul className="enc-list" id="enc-list" role="tabpanel" data-rv>
          {list.map((e) => {
            const on = e.name === cur;
            return (
              <li key={e.name} data-on={on ? '' : undefined}>
                <button type="button" className="enc-row" aria-expanded={on} onClick={() => show(e.name)} {...onTouch(() => show(e.name))}>
                  <span className="enc-name">{e.name}</span>
                  <span className="enc-place">{e.place}</span>
                </button>
                <div className="enc-more" aria-hidden={!on}>
                  <div>
                    <p>{e.text}</p>
                    <a href="#reserve" className="btn btn-gold" tabIndex={on ? 0 : -1} onClick={() => enquire({ property: RESORT[e.place] || e.place, topic: 'Encounter', message: `Encounter: ${e.name} (${e.place}).` })}>Inquire</a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
