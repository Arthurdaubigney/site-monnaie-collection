'use client';

import { useEffect, useState } from 'react';

interface NetworkInformation { saveData?: boolean; effectiveType?: string }

/**
 * Vidéo plein écran en fond : lecture automatique, en boucle, sans son, playsinline.
 * Montée seulement après le chargement de la page (pas d'impact sur le LCP), jamais sur mobile étroit,
 * connexion lente ou économiseur de données. Avec « réduire les animations », la vidéo n'est pas lue : sa première image reste affichée en fixe.
 */
export function HeroVideo({ mp4, webm }: { mp4?: string; webm?: string }) {
  const [mount, setMount] = useState(false);
  const [ready, setReady] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    const slow = conn?.saveData || /(^|-)2g|3g/.test(conn?.effectiveType ?? '');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (slow || window.innerWidth < 768) return;
    setStill(reduce);
    const start = () => setMount(true);
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const go = () => (idle ? idle(start, { timeout: 2500 }) : setTimeout(start, 1200));
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => window.removeEventListener('load', go);
  }, []);

  if (!mount) return null;
  return (
    <video className="hero-video" data-ready={ready} autoPlay={!still} loop muted playsInline preload={still ? 'auto' : 'none'} onCanPlay={() => setReady(true)} onLoadedData={() => setReady(true)} tabIndex={-1}>
      {webm && <source src={webm} type="video/webm" />}
      {mp4 && <source src={mp4} type="video/mp4" />}
    </video>
  );
}
