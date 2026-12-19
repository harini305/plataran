'use client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

export const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Section entrance: the parts marked data-rv rise in order (heading, text, picture), once.
// The hidden start state only exists while <html> has the class "motion"; layout.js removes that class
// after 2.5s if this code never ran, so content can never stay hidden.
export function useReveal(scope) {
  useGSAP(() => {
    window.__rv = true;
    const root = scope.current;
    if (!root) return;
    const items = root.querySelectorAll('[data-rv]');
    if (!items.length) return;
    if (reduced()) { gsap.set(items, { opacity: 1, y: 0 }); return; }
    gsap.fromTo(items, { opacity: 0, y: 24 }, {
      opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', stagger: 0.07,
      scrollTrigger: { trigger: root, start: 'top 78%', once: true },
    });
  }, { scope });
}

export { gsap, ScrollTrigger, useGSAP };
