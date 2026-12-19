'use client';
import { useEffect, useState } from 'react';
import { OFFICE } from '@/data/site';
import Icon from './Icon';

export default function WhatsAppFloat() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const footer = document.querySelector('.footer');
    if (!footer) return;
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { threshold: 0.01 });
    io.observe(footer);
    return () => io.disconnect();
  }, []);
  const text = encodeURIComponent('Hello Plataran, I would like to make an enquiry.');
  return (
    <a className="wa" data-hidden={hidden ? '' : undefined} href={`https://wa.me/${OFFICE.whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with Plataran on WhatsApp">
      <Icon name="whatsapp" />
    </a>
  );
}
