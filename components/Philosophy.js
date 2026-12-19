'use client';
import { useRef, useState } from 'react';
import { PILLARS, FACTS } from '@/data/site';
import { onTouch } from '@/lib/touch';
import { islandMask } from '@/lib/islands';
import { gsap, reduced, useReveal } from '@/lib/motion';

const SHAPES = { nature: 'bali', culture: 'flores', community: 'lombok' };

export default function Philosophy() {
  const root = useRef(null);
  const imgs = useRef([]);
  const [cur, setCur] = useState(0);
  const at = useRef(0);
  const z = useRef(2);
  useReveal(root);

  const show = (i) => {
    if (i === at.current) return;
    at.current = i;
    setCur(i);
    const el = imgs.current[i];
    z.current += 1;
    gsap.killTweensOf(el);
    el.style.zIndex = z.current;
    if (reduced()) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3 }); return; }
    el.style.setProperty('--mask', islandMask(SHAPES[PILLARS[i].id]));
    el.dataset.wipe = '';
    gsap.fromTo(el, { '--ms': '0%', opacity: 1 }, {
      '--ms': '520%', duration: 0.9, ease: 'power2.inOut',
      onComplete: () => { delete el.dataset.wipe; },
    });
  };

  const onKey = (e) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (cur + d + PILLARS.length) % PILLARS.length;
    show(n);
    root.current.querySelector(`#pillar-${PILLARS[n].id}`)?.focus();
  };

  const p = PILLARS[cur];
  return (
    <section id="philosophy" className="sec phil" ref={root}>
      <div className="phil-head">
        <h2 data-rv>Hospitality with impact</h2>
        <p data-rv>
          Plataran means “God’s most favourite courtyard”. Since its inception, the group has built everything around
          three pillars, Nature, Culture and Community: to preserve nature, celebrate cultural heritage and give back,
          through Plataran for the Earth, for the Heritage and for the People. To experience Plataran is to experience
          a true celebration of Indonesia.
        </p>
      </div>
      <div className="phil-body">
        <figure className="phil-photo" data-rv id="pillar-panel" role="tabpanel" aria-labelledby={`pillar-${p.id}`}>
          {PILLARS.map((x, i) => (
            <img
              key={x.id}
              ref={(n) => { imgs.current[i] = n; }}
              className="phil-img"
              src={`/img/${x.img}.webp`}
              alt={i === cur ? x.alt : ''}
              loading="lazy"
              decoding="async"
              width="1400"
              height="900"
              style={{ zIndex: i === 0 ? 2 : 1 }}
            />
          ))}
          <figcaption className="phil-note">
            <strong>{p.programme}</strong>
            <span>{p.note}</span>
          </figcaption>
        </figure>
        <div className="phil-tile" data-rv>
          <div className="phil-tabs" role="tablist" aria-label="The three pillars" aria-orientation="vertical" onKeyDown={onKey}>
            {PILLARS.map((x, i) => (
              <button
                key={x.id}
                id={`pillar-${x.id}`}
                type="button"
                role="tab"
                aria-selected={i === cur}
                aria-controls="pillar-panel"
                tabIndex={i === cur ? 0 : -1}
                onClick={() => show(i)}
                {...onTouch(() => show(i))}
              >
                {x.name}
              </button>
            ))}
          </div>
          <dl className="phil-facts">
            {FACTS.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
