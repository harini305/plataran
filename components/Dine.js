'use client';
import { useEffect, useRef, useState } from 'react';
import { VENUES, REGIONS } from '@/data/site';
import { onTouch } from '@/lib/touch';
import { enquire } from '@/lib/enquire';
import { gsap, reduced, useReveal } from '@/lib/motion';

// Liquid Glass: the pane shows a copy of the photo behind it, slightly magnified, bent at its rounded
// edges by an SVG displacement map (made once per pane size on a small canvas). The bend swells and
// settles when a new venue's photo arrives. No backdrop blur; reduced motion shows a solid pane.
function edgeMap(w, h, radius) {
  const k = 0.5;
  const cw = Math.max(2, Math.round(w * k));
  const ch = Math.max(2, Math.round(h * k));
  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const im = ctx.createImageData(cw, ch);
  const band = 34 * k;
  const r = radius * k;
  for (let y = 0; y < ch; y += 1) {
    for (let x = 0; x < cw; x += 1) {
      // distance to the rounded-rectangle edge and the inward direction
      const qx = Math.max(r - x, 0, x - (cw - 1 - r));
      const qy = Math.max(r - y, 0, y - (ch - 1 - r));
      let d;
      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy);
        d = r - len;
        nx = (x < cw / 2 ? 1 : -1) * (qx / len);
        ny = (y < ch / 2 ? 1 : -1) * (qy / len);
      } else {
        const dl = x; const dr = cw - 1 - x; const dt = y; const db = ch - 1 - y;
        d = Math.min(dl, dr, dt, db);
        if (d === dl) nx = 1; else if (d === dr) nx = -1; else if (d === dt) ny = 1; else ny = -1;
      }
      const a = d < band ? (1 - Math.max(0, d) / band) ** 2 : 0;
      const i = (y * cw + x) * 4;
      im.data[i] = 128 + nx * a * 127;
      im.data[i + 1] = 128 + ny * a * 127;
      im.data[i + 2] = 128;
      im.data[i + 3] = 255;
    }
  }
  ctx.putImageData(im, 0, 0);
  return c.toDataURL();
}

export default function Dine() {
  const root = useRef(null);
  const pane = useRef(null);
  const copy = useRef(null);
  const feImg = useRef(null);
  const disp = useRef(null);
  const filt = useRef(null);
  const bgs = useRef({});
  const copies = useRef({});
  const [region, setRegion] = useState('jakarta');
  const [cur, setCur] = useState('dharmawangsa');
  const [seen, setSeen] = useState(() => new Set(['dharmawangsa']));
  const curRef = useRef(cur);
  const curRegion = useRef('jakarta');
  useReveal(root);

  const show = (id) => {
    if (id === curRef.current) return;
    curRef.current = id;
    setCur(id);
    setSeen((s) => (s.has(id) ? s : new Set(s).add(id)));
    const fade = (map) => Object.entries(map).forEach(([k, el]) => {
      gsap.to(el, { opacity: k === id ? 1 : 0, duration: reduced() ? 0.2 : 0.7, ease: 'sine.inOut', overwrite: true });
    });
    fade(bgs.current);
    fade(copies.current);
    if (!reduced() && disp.current) {
      gsap.killTweensOf(disp.current);
      gsap.timeline()
        .to(disp.current, { attr: { scale: 90 }, duration: 0.3, ease: 'power2.out' })
        .to(disp.current, { attr: { scale: 26 }, duration: 0.5, ease: 'power2.inOut' });
      gsap.fromTo(copy.current, { scale: 1.1 }, { scale: 1.06, duration: 0.8, ease: 'power2.out' });
    }
  };

  // load a region's photos before they are asked for, so a change never waits on a decode
  const warm = (rid) => {
    const ids = VENUES.filter((x) => x.region === rid).map((x) => x.id);
    setSeen((s) => (ids.every((i) => s.has(i)) ? s : new Set([...s, ...ids])));
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { warm(curRegion.current); io.disconnect(); }
    }, { rootMargin: '600px 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const pickRegion = (id) => {
    if (id === region) return;
    curRegion.current = id;
    setRegion(id);
    warm(id);
    show(VENUES.find((v) => v.region === id).id);
  };

  // keep the glass copy aligned with the photo behind it, and size the edge map to the pane
  useEffect(() => {
    const sec = root.current;
    const p = pane.current;
    const fit = () => {
      const sr = sec.getBoundingClientRect();
      const pr = p.getBoundingClientRect();
      const c = copy.current;
      c.style.width = `${sr.width}px`;
      c.style.height = `${sr.height}px`;
      c.style.left = `${sr.left - pr.left}px`;
      c.style.top = `${sr.top - pr.top}px`;
      c.style.transformOrigin = `${pr.left - sr.left + pr.width / 2}px ${pr.top - sr.top + pr.height / 2}px`;
      if (reduced()) return;
      const w = Math.round(pr.width);
      const h = Math.round(pr.height);
      ['width', 'height'].forEach((a, i) => {
        filt.current.setAttribute(a, i ? h : w);
        feImg.current.setAttribute(a, i ? h : w);
      });
      feImg.current.setAttribute('href', edgeMap(w, h, 28));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(sec);
    ro.observe(p);
    return () => ro.disconnect();
  }, []);

  // a soft light on the glass follows the pointer
  const lean = (e) => {
    const r = pane.current.getBoundingClientRect();
    pane.current.style.setProperty('--hx', `${((e.clientX - r.left) / r.width) * 100}%`);
    pane.current.style.setProperty('--hy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const v = VENUES.find((x) => x.id === cur);
  const list = VENUES.filter((x) => x.region === region);
  const photo = (x, map, decorative) => (
    <img
      key={x.id}
      ref={(n) => { if (n) map.current[x.id] = n; }}
      src={seen.has(x.id) ? `/img/${x.img}.webp` : undefined}
      alt={decorative || x.id !== cur ? '' : x.alt}
      style={{ opacity: x.id === 'dharmawangsa' ? 1 : 0 }}
      loading="lazy"
      decoding="async"
      width="1920"
      height="1280"
    />
  );

  return (
    <section id="dine" className="sec dine" ref={root}>
      <div className="dine-bg">{VENUES.map((x) => photo(x, bgs, false))}</div>
      <div className="glass" ref={pane} onPointerMove={lean} data-rv>
        <div className="glass-lens" aria-hidden="true">
          <div className="glass-copy" ref={copy}>{VENUES.map((x) => photo(x, copies, true))}</div>
        </div>
        <div className="glass-in">
          <h2>Dine and celebrate</h2>
          <p className="dine-lead">Royal Joglo dining rooms, sunset decks and garden venues for dinners, weddings and events.</p>
          <div className="chips" role="group" aria-label="Region">
            {REGIONS.map((r) => (
              <button key={r.id} type="button" className="chip chip-dark" aria-pressed={region === r.id} data-on={region === r.id ? '' : undefined} onClick={() => pickRegion(r.id)} onPointerEnter={() => warm(r.id)} onFocus={() => warm(r.id)} {...onTouch(() => pickRegion(r.id))}>
                {r.name}
              </button>
            ))}
          </div>
          <ul className="venues">
            {list.map((x) => (
              <li key={x.id}>
                <button type="button" aria-pressed={x.id === cur} data-on={x.id === cur ? '' : undefined} onClick={() => show(x.id)} {...onTouch(() => show(x.id))}>
                  {x.name}
                </button>
              </li>
            ))}
          </ul>
          <ul className="venue-facts" aria-live="polite">
            {v.facts.map((f) => <li key={f}>{f}</li>)}
          </ul>
          <a href="#reserve" className="btn btn-gold" onClick={() => enquire({ property: v.name, topic: 'Wedding or event' })}>Plan an event</a>
        </div>
      </div>
      <svg className="glass-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <filter id="glass-bend" ref={filt} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="400" height="600" colorInterpolationFilters="sRGB">
          <feImage ref={feImg} x="0" y="0" width="400" height="600" preserveAspectRatio="none" result="map" />
          <feDisplacementMap ref={disp} in="SourceGraphic" in2="map" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </section>
  );
}
