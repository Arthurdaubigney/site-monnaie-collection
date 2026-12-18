'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

const FORM_ID = process.env.NEXT_PUBLIC_TALLY_FORM_ID || 'o9BvQX';

declare global { interface Window { Tally?: { loadEmbeds: () => void } } }

/** Formulaire Tally affiché directement dans la page (iframe à hauteur dynamique). */
export function ContactForm() {
  const [src, setSrc] = useState(`https://tally.so/embed/${FORM_ID}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1&formEventsForwarding=1`);
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('reference');
    if (ref) setSrc((s) => `${s}&reference=${encodeURIComponent(ref)}`);
  }, []);
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(790);
  useEffect(() => { window.Tally?.loadEmbeds(); }, [src]);
  // Hauteur automatique : le formulaire s'affiche en entier, sans défilement interne.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!String(e.origin).includes('tally.so')) return;
      let d: unknown = e.data;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch { return; } }
      const h = (d as { payload?: { height?: number } } | null)?.payload?.height;
      if (typeof h === 'number' && h > 200) setHeight(Math.ceil(h) + 8);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);
  return (
    <div className="contact-form">
      <iframe ref={frame} data-tally-src={src} src={src} title="Formulaire d’estimation et de contact" width="100%" height={height} style={{ height }} scrolling="no" />
      <Script src="https://tally.so/widgets/embed.js" strategy="lazyOnload" onLoad={() => window.Tally?.loadEmbeds()} />
      <noscript>
        <p>Le formulaire nécessite JavaScript. <a href={`https://tally.so/r/${FORM_ID}`} rel="noopener">Ouvrir le formulaire dans une nouvelle page</a>.</p>
      </noscript>
    </div>
  );
}
