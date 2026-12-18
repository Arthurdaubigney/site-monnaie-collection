'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';

const FORM_ID = process.env.NEXT_PUBLIC_TALLY_FORM_ID || 'o9BvQX';

declare global { interface Window { Tally?: { loadEmbeds: () => void } } }

/** Formulaire Tally affiché directement dans la page (iframe à hauteur dynamique). */
export function ContactForm() {
  const [src, setSrc] = useState(`https://tally.so/embed/${FORM_ID}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1&formEventsForwarding=1`);
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('reference');
    if (ref) setSrc((s) => `${s}&reference=${encodeURIComponent(ref)}`);
  }, []);
  useEffect(() => { window.Tally?.loadEmbeds(); }, [src]);
  return (
    <div className="contact-form">
      <iframe data-tally-src={src} src={src} title="Formulaire d’estimation et de contact" width="100%" height="720" loading="lazy" />
      <Script src="https://tally.so/widgets/embed.js" strategy="lazyOnload" onLoad={() => window.Tally?.loadEmbeds()} />
      <noscript>
        <p>Le formulaire nécessite JavaScript. <a href={`https://tally.so/r/${FORM_ID}`} rel="noopener">Ouvrir le formulaire dans une nouvelle page</a>.</p>
      </noscript>
    </div>
  );
}
