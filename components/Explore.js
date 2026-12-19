'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DESTINATIONS } from '@/data/site';
import { MAP, island, islandMask, project } from '@/lib/islands';
import { onTouch } from '@/lib/touch';
import { enquire } from '@/lib/enquire';
import { gsap, reduced, useReveal } from '@/lib/motion';

const W = MAP.width;
const H = MAP.height;
const RISE = ['java', 'bali', 'flores'];
const TURN = { jakarta: -4, westjava: -2, borobudur: 3, bromo: -3, bali: 4, komodo: -5 };
const PARKS = ['bromo', 'bali', 'komodo'];
const harbour = (d) => project(d.lon, d.lat);
const byId = (id) => DESTINATIONS.find((d) => d.id === id);

// a curved sea-route between two harbours, bowing south into the Indian Ocean
const routePath = (a, b) => {
  const [x1, y1] = harbour(a);
  const [x2, y2] = harbour(b);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + 40 + Math.abs(x2 - x1) * 0.12;
  return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
};

export default function Explore() {
  const root = useRef(null);
  const stage = useRef(null);
  const tilt = useRef(null);
  const plane = useRef(null);
  const routes = useRef(null);
  const ship = useRef(null);
  const photos = useRef({});
  const cam = useRef({ first: true });
  const [sel, setSel] = useState('jakarta');
  const [visited, setVisited] = useState(['jakarta']);
  const [segs, setSegs] = useState([]);
  const [place, setPlace] = useState(null);
  const [trail, setTrail] = useState(false);
  const [trailSeen, setTrailSeen] = useState(false);
  useReveal(root);

  const mobile = () => window.matchMedia('(max-width: 899px)').matches;

  // camera: centre the plane on a harbour, turned and zoomed; the outer layer holds the tilt
  const aim = (id, instant) => {
    const st = stage.current;
    if (!st) return;
    const sw = st.offsetWidth;
    const PW = sw;
    const PH = (PW * H) / W;
    plane.current.style.width = `${PW}px`;
    plane.current.style.height = `${PH}px`;
    const over = !id;
    const [mx, my] = over ? project(110.8, -7.6) : harbour(byId(id));
    const s = over ? (mobile() ? 1.25 : 1.7) : mobile() ? 1.8 : 2.6;
    const r = over ? 0 : TURN[id] || 0;
    const hx = (mx / W - 0.5) * PW;
    const hy = (my / H - 0.5) * PH;
    const rad = (r * Math.PI) / 180;
    const x = -(Math.cos(rad) * s * hx - Math.sin(rad) * s * hy);
    const y = -(Math.sin(rad) * s * hx + Math.cos(rad) * s * hy) + st.offsetHeight * 0.08;
    const flat = reduced();
    gsap.set(tilt.current, { rotationX: flat ? 0 : mobile() ? 25 : 46 });
    const to = { xPercent: -50, yPercent: -50, x, y, rotation: r, scale: s, transformOrigin: '50% 50%' };
    if (instant || flat) gsap.set(plane.current, to);
    else gsap.to(plane.current, { ...to, duration: 0.9, ease: 'power2.inOut', overwrite: 'auto' });
  };

  // the chosen island lifts out of the sea in stacked outlines, the rest settle back
  const rise = (name, instant) => {
    const layers = mobile() ? 3 : 4;
    root.current.querySelectorAll('.ex-rise').forEach((st) => {
      const up = st.dataset.isle === name && !reduced();
      st.querySelectorAll('svg').forEach((l, k) => {
        const z = up && k < layers ? k * 5 : 0;
        if (instant) gsap.set(l, { z });
        else gsap.to(l, { z, duration: 0.8, ease: up ? 'power3.out' : 'power2.inOut', delay: up ? 0.35 + k * 0.05 : 0 });
      });
    });
  };

  // the photo opens through the island's own coastline
  const reveal = (id) => {
    const el = photos.current[id];
    if (!el) return;
    Object.values(photos.current).forEach((p) => { p.style.zIndex = p === el ? 3 : p.dataset.on ? 2 : 1; delete p.dataset.on; });
    el.dataset.on = '';
    if (reduced()) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 }); return; }
    el.style.setProperty('--mask', islandMask(byId(id).island));
    el.dataset.wipe = '';
    gsap.fromTo(el, { '--ms': '0%', opacity: 1 }, { '--ms': '560%', duration: 1.0, ease: 'power2.inOut', delay: 0.25, onComplete: () => { delete el.dataset.wipe; } });
  };

  // a gold route draws from the last stop, and the phinisi sails it
  const sail = (from, to) => {
    const g = routes.current;
    const path = g.querySelector(`[data-seg="${from}-${to}"]`);
    if (!path) return;
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    if (reduced()) { path.style.strokeDashoffset = '0'; return; }
    gsap.fromTo(path, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut', delay: 0.2 });
    const boat = ship.current;
    if (mobile()) { gsap.set(boat, { opacity: 0 }); return; }
    const p = { t: 0 };
    gsap.killTweensOf(p);
    gsap.set(boat, { opacity: 1 });
    gsap.to(p, {
      t: 1, duration: 1.3, ease: 'power2.inOut', delay: 0.2,
      onUpdate: () => {
        const a = path.getPointAtLength(p.t * len);
        const b = path.getPointAtLength(Math.min(len, p.t * len + 2));
        const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        const flip = Math.abs(ang) > 90 ? -1 : 1;
        boat.setAttribute('transform', `translate(${a.x} ${a.y}) scale(${flip * 1.9} 1.9) rotate(${flip > 0 ? ang : 180 - ang})`);
      },
    });
  };

  const choose = (id) => {
    if (id === sel) return;
    const from = sel;
    setSel(id);
    setPlace(null);
    aim(id);
    rise(byId(id).island);
    reveal(id);
    setVisited((v) => {
      const nv = v.includes(id) ? v : [...v, id];
      if (!trailSeen && PARKS.every((p) => nv.includes(p))) { setTrail(true); setTrailSeen(true); }
      return nv;
    });
    setSegs((s) => (s.some((x) => x.from === from && x.to === id) ? s : [...s, { from, to: id }]));
    requestAnimationFrame(() => requestAnimationFrame(() => sail(from, id)));
  };

  const clear = () => {
    setSegs([]);
    setVisited([sel]);
    setTrail(false);
    setTrailSeen(false);
    gsap.set(ship.current, { opacity: 0 });
  };

  useEffect(() => {
    aim(null, true);
    rise('java', true);
    const ro = new ResizeObserver(() => aim(cam.current.first ? null : cam.current.id, true));
    ro.observe(stage.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (sel !== 'jakarta' || segs.length) { cam.current.first = false; cam.current.id = sel; } }, [sel, segs.length]);

  const onKey = (e) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = DESTINATIONS.findIndex((x) => x.id === sel);
    const n = DESTINATIONS[(i + d + DESTINATIONS.length) % DESTINATIONS.length];
    choose(n.id);
    root.current.querySelector(`#dest-${n.id}`)?.focus();
  };

  // the sea and the rising coastlines never change: build them once
  const seaLayers = useMemo(() => (
    <>
              <svg className="ex-sea" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="none">
                {MAP.islands.map((i, k) => <path key={k} d={i.d} className={RISE.includes(i.name) ? 'isle isle-main' : i.chain ? 'isle' : 'isle isle-far'} />)}
              </svg>
              {RISE.map((name) => {
                const i = island(name);
                const box = `${i.cx - i.w / 2} ${i.cy - i.h / 2} ${i.w} ${i.h}`;
                return (
                  <div
                    key={name}
                    className="ex-rise"
                    data-isle={name}
                    aria-hidden="true"
                    style={{ left: `${((i.cx - i.w / 2) / W) * 100}%`, top: `${((i.cy - i.h / 2) / H) * 100}%`, width: `${(i.w / W) * 100}%`, height: `${(i.h / H) * 100}%` }}
                  >
                    {[0, 1, 2, 3].map((k) => (
                      <svg key={k} viewBox={box} preserveAspectRatio="none" className={`rise-l rise-${k}`}><path d={i.d} /></svg>
                    ))}
                  </div>
                );
              })}
    </>
  ), []);

  const dest = byId(sel);
  const parksDone = PARKS.every((p) => visited.includes(p));
  return (
    <section id="explore" className="sec explore" ref={root} aria-labelledby="explore-h">
      <div className="ex-map" data-rv>
        <div className="ex-stage" ref={stage}>
          <div className="ex-tilt" ref={tilt}>
            <div className="ex-plane" ref={plane}>
              {seaLayers}
              <svg className="ex-over" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
                <g ref={routes} className="ex-routes">
                  {segs.map((s) => <path key={`${s.from}-${s.to}`} data-seg={`${s.from}-${s.to}`} d={routePath(byId(s.from), byId(s.to))} />)}
                </g>
                <g ref={ship} className="ex-ship" opacity="0" aria-hidden="true">
                  <path d="M-16 2 L16 2 L11 8 L-12 8 Z" className="hull" />
                  <path d="M-6 1 L-6 -17 L5 1 Z M3 1 L3 -13 L12 1 Z" className="sail" />
                </g>
                {DESTINATIONS.map((d) => {
                  const [x, y] = harbour(d);
                  const on = d.id === sel;
                  return (
                    <g
                      key={d.id}
                      className="harbour"
                      data-on={on ? '' : undefined}
                      data-visited={visited.includes(d.id) ? '' : undefined}
                      data-park={parksDone && PARKS.includes(d.id) ? '' : undefined}
                      transform={`translate(${x} ${y})`}
                      onClick={() => choose(d.id)}
                    >
                      <circle r="40" className="hit" />
                      <circle r="16" className="ring" />
                      <circle r="6" className="dot" />
                      <text y={d.id === 'westjava' ? 62 : -32} textAnchor="middle">{d.name}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
        {segs.length > 0 && <button type="button" className="ex-clear" onClick={clear}>Clear route</button>}
        <div className="ex-trail" data-open={trail ? '' : undefined} aria-hidden={!trail} role="status">
          <p className="ex-trail-h">You’ve charted the Trail of National Parks</p>
          <p>Bromo, West Bali and Komodo: one journey, starting where you choose.</p>
          <div className="btn-row">
            <a href="#reserve" className="btn btn-gold" tabIndex={trail ? 0 : -1} onClick={() => enquire({ property: 'Trail of National Parks', topic: 'Trail of National Parks', message: `My route: ${visited.map((v) => byId(v).name).join(', ')}.` })}>Plan this trail</a>
            <button type="button" className="btn btn-line-light" tabIndex={trail ? 0 : -1} onClick={() => setTrail(false)}>Keep exploring</button>
          </div>
        </div>
      </div>

      <div className="ex-foot">
      <p className="ex-lead">Choose a harbour and sail there. Every stop stays on your chart, from Jakarta to Komodo.</p>
      <div className="ex-dests" role="listbox" aria-label="Destinations, use the arrow keys to sail" aria-orientation="horizontal" onKeyDown={onKey}>
        {DESTINATIONS.map((d) => (
          <button
            key={d.id}
            id={`dest-${d.id}`}
            type="button"
            role="option"
            aria-selected={d.id === sel}
            tabIndex={d.id === sel ? 0 : -1}
            data-visited={visited.includes(d.id) ? '' : undefined}
            onClick={() => choose(d.id)}
          >
            {d.name}
          </button>
        ))}
      </div>
      </div>

      <div className="ex-panel">
        <h2 id="explore-h" data-rv>Explore Indonesia</h2>
        <div className="ex-photo" data-rv>
          {DESTINATIONS.map((d) => (
            <img
              key={d.id}
              ref={(n) => { if (n) photos.current[d.id] = n; }}
              src={`/img/${d.img}.webp`}
              alt={d.id === sel ? d.alt : ''}
              data-on={d.id === 'jakarta' ? '' : undefined}
              style={{ zIndex: d.id === 'jakarta' ? 3 : 1 }}
              loading="lazy"
              decoding="async"
              width="1100"
              height="733"
            />
          ))}
          {DESTINATIONS.flatMap((d) => d.places).filter((p) => p.img).map((p) => (
            <img
              key={p.name}
              className="ex-place"
              data-show={place === p.name ? '' : undefined}
              src={place === p.name || p.loaded ? `/img/${p.img}.webp` : undefined}
              alt={place === p.name ? p.name : ''}
              decoding="async"
              width="1100"
              height="733"
            />
          ))}
        </div>
        <div className="ex-info" aria-live="polite">
          <h3>{dest.name}</h3>
          <p>{dest.text}</p>
          <ul className="chips" aria-label={`Plataran in ${dest.name}`}>
            {dest.places.map((p) => (
              <li key={p.name}>
                <button
                  type="button"
                  className="chip"
                  data-on={place === p.name ? '' : undefined}
                  aria-pressed={place === p.name}
                  onClick={() => { if (p.img) { p.loaded = true; setPlace(place === p.name ? null : p.name); } }}
                  {...onTouch(() => { if (p.img) { p.loaded = true; setPlace(p.name); } })}
                >
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
          <a href="#reserve" className="btn btn-gold" onClick={() => enquire({ property: place || dest.places[0].name, topic: 'Stay', message: `Destination: ${dest.name}.` })}>Reservations</a>
        </div>
      </div>
    </section>
  );
}
