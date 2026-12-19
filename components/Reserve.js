'use client';
import { useEffect, useRef, useState } from 'react';
import { OFFICE, CONTACTS, TOPICS, PROPERTIES, TRAIL, routeFor } from '@/data/site';
import { ENQUIRE, enquire } from '@/lib/enquire';
import { useReveal } from '@/lib/motion';
import Icon from './Icon';

const EMPTY = { property: '', topic: 'Stay', dates: '', guests: '2', name: '', phone: '', message: '' };

export default function Reserve() {
  const root = useRef(null);
  const dlg = useRef(null);
  const nameRef = useRef(null);
  const [f, setF] = useState(EMPTY);
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [flip, setFlip] = useState(false);
  useReveal(root);

  // every Reserve / Inquire / Plan button on the page fills the card in
  useEffect(() => {
    const on = (e) => {
      const d = e.detail || {};
      setF((x) => ({ ...x, property: d.property ?? x.property, topic: d.topic ?? x.topic, message: d.message ?? x.message }));
      setStatus({ kind: 'info', text: `Filled in for ${d.property || 'your enquiry'}. Add your name and send.` });
    };
    window.addEventListener(ENQUIRE, on);
    return () => window.removeEventListener(ENQUIRE, on);
  }, []);

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const route = routeFor(f.property);
  const to = route?.name || OFFICE.name;

  const compose = () => [
    `Hello Plataran, I would like to enquire about ${f.topic.toLowerCase()}${f.property ? ` at ${f.property}` : ''}.`,
    f.dates && `Dates: ${f.dates}`,
    f.guests && `Guests: ${f.guests}`,
    `Name: ${f.name}`,
    f.phone && `Phone: ${f.phone}`,
    f.message,
  ].filter(Boolean).join('\n');

  const check = () => {
    if (!f.name.trim()) {
      setStatus({ kind: 'error', text: 'Add your name so the team knows who to reply to.' });
      nameRef.current?.focus();
      return false;
    }
    return true;
  };

  const viaWhatsApp = () => {
    if (!check()) return;
    const num = route?.whatsapp || OFFICE.whatsapp;
    const w = window.open(`https://wa.me/${num}?text=${encodeURIComponent(compose())}`, '_blank');
    if (w) {
      w.opener = null;
      setStatus({ kind: 'ok', text: `WhatsApp opened in a new tab with your message to ${route?.whatsapp ? to : OFFICE.name}. Press send there to reach the team.` });
    } else {
      setStatus({ kind: 'error', text: 'Your browser blocked the new tab. Allow pop-ups for this site, or send by email.' });
    }
  };

  const viaEmail = () => {
    if (!check()) return;
    const mail = route?.email || OFFICE.email;
    const subject = `${f.topic} enquiry${f.property ? `: ${f.property}` : ''}`;
    window.location.href = `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(compose())}`;
    setStatus({ kind: 'ok', text: `Your email app opened with the message to ${mail}. Press send there. If nothing opened, write to ${mail}.` });
  };

  return (
    <section id="reserve" className="sec reserve" ref={root}>
      <img className="res-bg" src="/img/reserve-jetty.webp" alt="The Plataran Komodo jetty reaching into a calm sea at sunset" loading="lazy" decoding="async" width="1920" height="1280" />
      <div className="res-shade" aria-hidden="true" />

      <article className="card trail" data-flip={flip ? '' : undefined} data-rv aria-label={TRAIL.title}>
        <div className="card-in">
          <div className="card-face card-front">
            <img src="/img/trail.webp" alt="The pool at Plataran Komodo facing a phinisi on the bay" loading="lazy" decoding="async" width="1100" height="733" />
            <div className="card-cap">
              <h3>{TRAIL.title}</h3>
              <p>{TRAIL.text}</p>
              <button type="button" className="btn btn-line-light" onClick={() => setFlip(true)} tabIndex={flip ? -1 : 0}>See what’s included</button>
            </div>
          </div>
          <div className="card-face card-back">
            <h3>The Komodo leg includes</h3>
            <ul>{TRAIL.komodo.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="card-rate">Rates on request</p>
            <div className="btn-row">
              <button type="button" className="btn btn-gold" tabIndex={flip ? 0 : -1} onClick={() => { enquire({ property: 'Trail of National Parks', topic: 'Trail of National Parks', message: 'I would like to plan the Trail of National Parks.' }); setFlip(false); }}>Plan this trail</button>
              <button type="button" className="btn btn-line" tabIndex={flip ? 0 : -1} onClick={() => setFlip(false)}>Back</button>
            </div>
          </div>
        </div>
      </article>

      <form className="res-card" data-rv onSubmit={(e) => { e.preventDefault(); viaWhatsApp(); }} noValidate>
        <h2>Reservations</h2>
        <div className="res-grid">
          <label className="fld">
            <span>Destination or property</span>
            <input list="res-props" name="property" value={f.property} onChange={set('property')} placeholder="Any Plataran" autoComplete="off" />
            <datalist id="res-props">{PROPERTIES.map((p) => <option key={p} value={p} />)}</datalist>
          </label>
          <label className="fld">
            <span>Topic</span>
            <select name="topic" value={f.topic} onChange={set('topic')}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
          <label className="fld">
            <span>Dates</span>
            <input name="dates" value={f.dates} onChange={set('dates')} placeholder="e.g. 12–15 March" autoComplete="off" />
          </label>
          <label className="fld">
            <span>Guests</span>
            <input type="number" min="1" max="200" inputMode="numeric" name="guests" value={f.guests} onChange={set('guests')} />
          </label>
          <label className="fld">
            <span>Name</span>
            <input ref={nameRef} name="name" value={f.name} onChange={set('name')} autoComplete="name" required aria-invalid={status.kind === 'error' && !f.name.trim() ? true : undefined} />
          </label>
          <label className="fld">
            <span>Phone</span>
            <input type="tel" name="phone" value={f.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" />
          </label>
          <label className="fld fld-wide">
            <span>Message</span>
            <textarea rows="2" name="message" value={f.message} onChange={set('message')} />
          </label>
        </div>
        <div className="btn-row">
          <button type="submit" className="btn btn-gold">Send by WhatsApp</button>
          <button type="button" className="btn btn-line" onClick={viaEmail}>Send by email</button>
        </div>
        <p className="res-status" data-kind={status.kind || undefined} role="status">{status.text || `Goes to ${to}.`}</p>
        <div className="res-office">
          <p>
            <a href={OFFICE.phoneHref}>T. {OFFICE.phone}</a>
            <a href={`mailto:${OFFICE.email}`}>E. {OFFICE.email}</a>
            <button type="button" className="link" onClick={() => dlg.current?.showModal()}>All resort contacts</button>
          </p>
        </div>
      </form>

      <dialog className="dlg" ref={dlg} aria-labelledby="contacts-h" onClick={(e) => { if (e.target === dlg.current) dlg.current.close(); }}>
        <div className="dlg-in">
          <div className="dlg-head">
            <h2 id="contacts-h">Resort contacts</h2>
            <button type="button" className="dlg-x" onClick={() => dlg.current.close()} aria-label="Close"><Icon name="close" /></button>
          </div>
          <ul className="dlg-list dlg-contacts">
            <li>
              <span><strong>{OFFICE.name}</strong><span className="dlg-tag">{OFFICE.address}</span></span>
              <span className="dlg-links"><a href={OFFICE.phoneHref}>{OFFICE.phone}</a><a href={`mailto:${OFFICE.email}`}>{OFFICE.email}</a></span>
            </li>
            {CONTACTS.map((c) => (
              <li key={c.name}>
                <span><strong>{c.name}</strong></span>
                <span className="dlg-links">
                  {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
                  {c.phone && <a href={`tel:${c.phone.replace(/[^+\d]/g, '')}`}>T. {c.phone}</a>}
                  {c.waLabel && <a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer">WA. {c.waLabel}</a>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </section>
  );
}
