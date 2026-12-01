'use client';

import { useEffect, useState } from 'react';

interface NetworkInformation { saveData?: boolean; effectiveType?: string }

/**
 * Vidéo plein écran en fond : lecture automatique, en boucle, sans son, playsinline.
 * Montée seulement après le chargement de la page (pas d'impact sur le LCP), jamais sur mobile étroit,
 * connexion lente, économiseur de données ou « réduire les animations » : le poster reste alors seul affiché.
 */
export function HeroVideo({ mp4, webm }: { mp4?: string; webm?: string }) {
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    const slow = conn?.saveData || /(^|-)2g|3g/.test(conn?.effectiveType ?? '');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (slow || reduce || window.innerWidth < 768) return;
    const start = () => setMount(true);
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const go = () => (idle ? idle(start, { timeout: 2500 }) : setTimeout(start, 1200));
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => window.removeEventListener('load', go);
  }, []);

  if (!mount) return null;
  return (
    <video className="hero-video" data-ready={ready} autoPlay loop muted playsInline preload="none" onCanPlay={() => setReady(true)} tabIndex={-1}>
      {webm && <source src={webm} type="video/webm" />}
      {mp4 && <source src={mp4} type="video/mp4" />}
    </video>
  );
}
