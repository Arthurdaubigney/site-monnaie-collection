'use client';

import { useState } from 'react';

/** Image Wikimedia avec repli typographique si le chargement échoue (quota, réseau). */
export function Thumb({ src, alt, title, label, priority = false }: { src: string; alt: string; title: string; label: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span className="noimg"><span className="ring" aria-hidden="true">{label}</span>Photographie à venir</span>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} title={title} width={400} height={400} loading={priority ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}
