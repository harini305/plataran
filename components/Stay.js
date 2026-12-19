'use client';
import { useEffect, useRef, useState } from 'react';
import { STAYS, STAY_TABS, STAY_NOTES, COLLECTIONS, MORE_STAYS } from '@/data/site';
import { onTouch } from '@/lib/touch';
import { enquire } from '@/lib/enquire';
import { gsap, reduced, useReveal } from '@/lib/motion';
import Icon from './Icon';

function Card({ s, dim, onReserve }) {
  const [flip, setFlip] = useState(false);
  return (
    <article
      className={`card card-${s.size}`}
      data-flip={flip ? '' : undefined}
      data-dim={dim ? '' : undefined}
      onClick={(e) => {
        if (e.target.closest('a, button')) return;
        if (window.matchMedia('(hover: none)').matches) setFlip((f) => !f);
      }}
    >
      <div className="card-in">
        <div className="card-face card-front">
          <img src={`/img/${s.img}.webp`} alt={s.alt} loading="lazy" decoding="async" width="1100" height="733" draggable="false" />
          <div className="card-cap">
            <h3>{s.name}</h3>
            <p>{s.tagline}</p>
          </div>
        </div>
        <div className="card-face card-back">
          <h3>{s.name}</h3>
          <ul>{s.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          <p className="card-rate">Rates on request</p>
          <a href="#reserve" className="btn btn-gold" onClick={() => onReserve(s.name)} onFocus={() => setFlip(true)} onBlur={() => setFlip(false)}>Reserve</a>
        </div>
      </div>
    </article>
  );
}

export default function Stay() {
  const root = useRef(null);
  const track = useRef(null);
  const dlg = useRef(null);
  const [tab, setTab] = useState('hotels');
  const [col, setCol] = useState('all');
  useReveal(root);

  const reserve = (name) => enquire({ property: name, topic: 'Stay' });

  const pick = (id) => {
    if (id === tab) return;
    setTab(id);
    setCol('all');
  };

  // cards re-deal from the left when the tab changes
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    t.scrollLeft = 0;
    if (reduced()) return;
    gsap.fromTo(t.children, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.6, ease: 'power2.out', stagger: 0.06, overwrite: true });
  }, [tab]);

  // drag to scroll with a little momentum (mouse and pen; touch scrolls natively)
  useEffect(() => {
    const t = track.current;
    let down = null;
    let v = 0;
    let raf = 0;
    const onDown = (e) => {
      if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('a, button')) return;
      cancelAnimationFrame(raf);
      down = { x: e.clientX, left: t.scrollLeft, last: e.clientX, time: performance.now(), moved: false };
    };
    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (!down.moved && Math.abs(dx) > 6) { down.moved = true; t.setPointerCapture(e.pointerId); t.dataset.drag = ''; }
      if (!down.moved) return;
      const now = performance.now();
      v = (e.clientX - down.last) / Math.max(1, now - down.time);
      down.last = e.clientX;
      down.time = now;
      t.scrollLeft = down.left - dx;
    };
    const onUp = () => {
      if (!down) return;
      const moved = down.moved;
      down = null;
      delete t.dataset.drag;
      if (!moved || reduced()) return;
      let vel = v * 16;
      const glide = () => {
        vel *= 0.92;
        t.scrollLeft -= vel;
        if (Math.abs(vel) > 0.4) raf = requestAnimationFrame(glide);
      };
      raf = requestAnimationFrame(glide);
    };
    t.addEventListener('pointerdown', onDown);
    t.addEventListener('pointermove', onMove);
    t.addEventListener('pointerup', onUp);
    t.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(raf);
      t.removeEventListener('pointerdown', onDown);
      t.removeEventListener('pointermove', onMove);
      t.removeEventListener('pointerup', onUp);
      t.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const list = STAYS.filter((s) => s.tab === tab);
  // the two pair cards share one column
  const cols = [];
  list.forEach((s) => {
    const last = cols[cols.length - 1];
    if (s.size === 'pair' && last && last.pair && last.items.length < 2) last.items.push(s);
    else cols.push({ pair: s.size === 'pair', items: [s] });
  });
  const note = STAY_NOTES[tab];
  const c = COLLECTIONS.find((x) => x.id === col);

  return (
    <section id="stay" className="sec stay" ref={root}>
      <div className="stay-head">
        <h2 data-rv>Stay with Plataran</h2>
        <div className="tabs" role="tablist" aria-label="Kind of stay" data-rv>
          {STAY_TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} aria-controls="stay-row" onClick={() => pick(t.id)} {...onTouch(() => pick(t.id))}>
              {t.name}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-line" data-rv onClick={() => dlg.current?.showModal()}>Show all stays</button>
      </div>
      <div className="stay-sub" data-rv>
        {tab === 'hotels' ? (
          <>
            <div className="chips" role="group" aria-label="Collections">
              {COLLECTIONS.map((x) => (
                <button key={x.id} type="button" className="chip" aria-pressed={col === x.id} data-on={col === x.id ? '' : undefined} onClick={() => setCol(x.id)} {...onTouch(() => setCol(x.id))}>
                  {x.name}
                </button>
              ))}
            </div>
            <p className="stay-line">
              {c.line}
              {col === 'crafted' && <> <a href="#dine">See the venues</a></>}
            </p>
          </>
        ) : (
          <p className="stay-line">{tab === 'cruises' ? 'Private phinisi cruises from Komodo and Menjangan.' : 'Eco tourism inside West Bali National Park.'}</p>
        )}
      </div>
      <div className="stay-row" id="stay-row" role="tabpanel" ref={track} data-rv>
        {cols.map((cl, k) => (
          <div key={k} className={cl.pair ? 'stay-col stay-pair' : 'stay-col'}>
            {cl.items.map((s) => <Card key={s.id} s={s} dim={col !== 'all' && s.collection !== col} onReserve={reserve} />)}
          </div>
        ))}
        {note && (
          <div className="stay-col stay-note">
            <h3>{note.title}</h3>
            <p>{note.text}</p>
            <a href="#reserve" className="btn btn-gold" onClick={() => reserve(tab === 'cruises' ? 'Private Cruises Komodo' : 'Plataran L’Harmonie – West Bali')}>Enquire</a>
          </div>
        )}
      </div>

      <dialog className="dlg" ref={dlg} aria-labelledby="all-stays-h" onClick={(e) => { if (e.target === dlg.current) dlg.current.close(); }}>
        <div className="dlg-in">
          <div className="dlg-head">
            <h2 id="all-stays-h">All stays</h2>
            <button type="button" className="dlg-x" onClick={() => dlg.current.close()} aria-label="Close"><Icon name="close" /></button>
          </div>
          <ul className="dlg-list">
            {[...STAYS.map((s) => ({ name: s.name, tagline: s.tagline })), ...MORE_STAYS].map((s) => (
              <li key={s.name}>
                <span><strong>{s.name}</strong><span className="dlg-tag">{s.tagline}</span></span>
                <a href="#reserve" className="btn btn-line" onClick={() => { reserve(s.name); dlg.current.close(); }}>Reserve</a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </section>
  );
}
