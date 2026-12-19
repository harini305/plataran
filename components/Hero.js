'use client';
import { useEffect, useRef, useState } from 'react';
import { HERO_SLIDES } from '@/data/site';
import { gsap, reduced } from '@/lib/motion';

const srcSet = (k) => `/img/${k}-1280.webp 1280w, /img/${k}.webp 1920w`;
const N = HERO_SLIDES.length;
const mod = (a) => ((a % N) + N) % N;

// "Ring of destinations": the visitor stands inside a ring of Plataran's five destinations.
// The pointer turns the head a little; a drag spins the ring, a tap turns to the next or
// previous one (by side), and the camera pulls back while it turns so the ring shows.
// Reduced motion or no WebGL: the photos fade on tap.
export default function Hero() {
  const root = useRef(null);
  const zoom = useRef(null);
  const canvas = useRef(null);
  const imgs = useRef([]);
  const ring = useRef(null);
  const state = useRef({ k: 0, cur: 0, busy: false, drag: null, moved: false, timer: null, inView: true });
  const [ready, setReady] = useState([true, false, false, false, false]);
  const [live, setLive] = useState('');
  const [on, setOn] = useState(false);

  const load = async (i) => {
    setReady((r) => (r[i] ? r : r.map((v, j) => (j === i ? true : v))));
    for (let k = 0; k < 40 && !imgs.current[i]?.getAttribute('src'); k += 1) {
      await new Promise((res) => requestAnimationFrame(res));
    }
    const el = imgs.current[i];
    try { await el.decode(); } catch { /* used when loaded */ }
    return el;
  };

  const announce = (i) => setLive(HERO_SLIDES[i].alt);

  // plain fade, for reduced motion and browsers without WebGL
  const fade = async (to) => {
    const s = state.current;
    if (s.busy || to === s.cur) return;
    s.busy = true;
    announce(to);
    const el = await load(to);
    const from = imgs.current[s.cur];
    gsap.to(el, { opacity: 1, duration: 0.5, ease: 'none' });
    gsap.to(from, { opacity: 0, duration: 0.5, ease: 'none', onComplete: () => { s.cur = to; s.busy = false; } });
  };

  // the ring turns on its own every 6.5s while the hero is on screen; any touch of it restarts the wait
  const HOLD = 6.5;
  const queue = (extra = 0) => {
    const s = state.current;
    s.timer?.kill();
    if (reduced() || !s.inView || document.hidden || s.drag) return;
    s.timer = gsap.delayedCall(HOLD + extra, () => step(1, true));
  };

  // turn the ring to frame k (any integer); pull back while it turns
  const turn = (k, fromDrag) => {
    const rg = ring.current;
    const s = state.current;
    s.k = k;
    s.cur = mod(k);
    announce(s.cur);
    const { st, REST, render } = rg;
    const SEGA = (2 * Math.PI) / N;
    const dist = Math.abs(k * SEGA - st.yaw) / SEGA;
    const dur = Math.min(1.8, 0.9 + dist * 0.5);
    gsap.killTweensOf(st, 'yaw,back,tx');
    gsap.to(st, { yaw: k * SEGA, duration: dur, ease: fromDrag ? 'power3.out' : 'power2.inOut', onUpdate: render });
    queue(dur);
    if (!fromDrag) {
      gsap.timeline({ onUpdate: render })
        .to(st, { back: 0.62, tx: 1.05, duration: dur * 0.45, ease: 'power2.out' }, 0)
        .to(st, { back: REST.back, tx: REST.tx, duration: dur * 0.55, ease: 'power2.inOut' }, dur * 0.45);
    } else {
      gsap.to(st, { back: REST.back, tx: REST.tx, duration: dur, ease: 'power3.out', onUpdate: render });
    }
  };

  const step = (dir) => {
    if (ring.current) turn(state.current.k + dir);
    else { fade(mod(state.current.cur + dir)); queue(0.5); }
  };

  useEffect(() => {
    let kb;
    let rg = null;
    let ro;
    let idle;
    let alive = true;
    let sway;
    const s0 = state.current;
    if (!reduced()) {
      kb = gsap.to(zoom.current, { scale: 1.03, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1, force3D: true });
      const boot = async () => {
        try {
          const { createRing } = await import('@/lib/ring');
          rg = createRing(canvas.current, N);
        } catch { rg = null; }
        if (!rg || !alive) return;
        rg.layout();
        ro = new ResizeObserver(() => rg.layout() || rg.render());
        ro.observe(zoom.current);
        canvas.current.addEventListener('webglcontextlost', () => { ring.current = null; setOn(false); });
        // the current photo and its neighbours first, then the rest
        for (const i of [0, 1, N - 1, 2, 3]) {
          const el = await load(i);
          if (!alive) return;
          await rg.setPhoto(i, el);
          if (i === N - 1) {
            ring.current = rg;
            setOn(true);
            gsap.to(canvas.current, { opacity: 1, duration: 0.6, ease: 'none' });
          }
        }
        // show once that this is a ring: a short look along it and back
        const { st, REST, render } = rg;
        // a slow drift so the resting view is never still
        sway = gsap.fromTo(st, { sway: -0.03 }, { sway: 0.03, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: render });
        if (!s0.inView) sway.pause();
        if (state.current.k === 0 && !state.current.moved) {
          gsap.timeline({ delay: 0.6, onUpdate: render, onComplete: () => queue() })
            .to(st, { back: 0.5, tx: 1.0, yaw: 0.38, duration: 1.1, ease: 'power2.inOut' })
            .to(st, { back: REST.back, tx: REST.tx, yaw: 0, duration: 1.2, ease: 'power2.inOut' });
        } else queue();
      };
      const go = () => { idle = (window.requestIdleCallback || setTimeout)(boot, { timeout: 1200 }); };
      if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    }
    const io = new IntersectionObserver(([e]) => {
      s0.inView = e.isIntersecting;
      if (e.isIntersecting) { kb?.resume(); sway?.resume(); queue(); } else { kb?.pause(); sway?.pause(); s0.timer?.kill(); }
    }, { threshold: 0.05 });
    io.observe(root.current);
    const vis = () => { if (document.hidden) s0.timer?.kill(); else queue(); };
    document.addEventListener('visibilitychange', vis);
    if (!reduced()) setTimeout(() => { if (!ring.current) queue(); }, 4000);
    return () => {
      alive = false; io.disconnect(); ro?.disconnect(); kb?.kill(); sway?.kill(); s0.timer?.kill();
      document.removeEventListener('visibilitychange', vis);
      (window.cancelIdleCallback || clearTimeout)(idle); ring.current?.destroy(); ring.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // pointer: a small turn of the head; drag: spin the ring
  const onDown = (e) => {
    if (e.target.closest('a, button') || !ring.current) return;
    const s = state.current;
    const { st } = ring.current;
    gsap.killTweensOf(st, 'yaw,back,tx,look');
    s.timer?.kill();
    s.drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, t: performance.now(), lx: e.clientX, v: 0, id: e.pointerId };
    s.moved = false;
  };
  const onMove = (e) => {
    const rg = ring.current;
    if (!rg) return;
    const s = state.current;
    const W = root.current.offsetWidth;
    if (s.drag) {
      const dx = e.clientX - s.drag.x;
      if (!s.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - s.drag.y)) {
        s.moved = true;
        root.current.setPointerCapture?.(s.drag.id);
      }
      if (!s.moved) return;
      const now = performance.now();
      s.drag.v = (e.clientX - s.drag.lx) / Math.max(8, now - s.drag.t);
      s.drag.lx = e.clientX; s.drag.t = now;
      const SEGA = (2 * Math.PI) / N;
      rg.st.yaw = s.drag.yaw - (dx / W) * SEGA * 1.4;
      rg.st.back = Math.min(0.62, 0.12 + Math.abs(s.drag.v) * 0.35);
      rg.st.tx = rg.REST.tx + rg.st.back * 0.14;
      rg.render();
    } else if (e.pointerType !== 'touch') {
      gsap.to(rg.st, { look: ((e.clientX / W) - 0.5) * 0.1, duration: 0.8, ease: 'power2.out', overwrite: 'auto', onUpdate: rg.render });
    }
  };
  const onUp = (e) => {
    const s = state.current;
    const d = s.drag;
    s.drag = null;
    if (!d || !ring.current) return;
    queue();
    if (s.moved) {
      const SEGA = (2 * Math.PI) / N;
      const fling = -d.v * 0.9;
      turn(Math.round((ring.current.st.yaw + fling) / SEGA), true);
      return;
    }
    if (e.target.closest('a, button')) return;
    step(e.clientX > root.current.offsetWidth / 2 ? 1 : -1);
  };
  const onClick = (e) => {
    // without the ring, a click on the photo moves on
    if (ring.current && on) return;
    if (e.target.closest('a, button')) return;
    step(1);
  };

  return (
    <section
      id="top"
      className="hero"
      data-ring={on ? '' : undefined}
      ref={root}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => { state.current.drag = null; }}
      onPointerLeave={() => ring.current && gsap.to(ring.current.st, { look: 0, duration: 0.8, onUpdate: ring.current.render })}
      onClick={onClick}
    >
      <div className="hero-frame">
        <div className="hero-zoom" ref={zoom}>
          {HERO_SLIDES.map((s, i) => (
            <img
              key={s.key}
              ref={(n) => { imgs.current[i] = n; }}
              className="hero-img"
              src={ready[i] ? `/img/${s.key}.webp` : undefined}
              srcSet={ready[i] ? srcSet(s.key) : undefined}
              sizes="100vw"
              alt={i === 0 ? s.alt : ''}
              style={{ opacity: i === 0 ? 1 : 0 }}
              fetchPriority={i === 0 ? 'high' : 'low'}
              decoding="async"
              width="1920"
              height="1080"
            />
          ))}
          <canvas className="hero-ring" ref={canvas} aria-hidden="true" />
        </div>
        <div className="hero-shade" aria-hidden="true" />
      </div>
      <div className="hero-copy">
        <h1>True Indonesian icon</h1>
        <p>Hotels, resorts, private cruises and venues in Indonesia’s most iconic destinations, from Jakarta to Komodo.</p>
        <div className="btn-row">
          <a href="#explore" className="btn btn-gold">Explore Indonesia</a>
          <a href="#reserve" className="btn btn-line-light">Reservations</a>
        </div>
      </div>
      <button type="button" className="sr sr-focus hero-next" onClick={(e) => { e.stopPropagation(); step(1); }}>Next destination</button>
      <p className="sr" aria-live="polite">{live}</p>
    </section>
  );
}
