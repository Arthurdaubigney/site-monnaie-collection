'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { TallyForm } from './TallyForm';
import { eur } from '@/lib/format';

export interface TickerItem {
  slug: string;
  titre: string;
  min: number;
  max: number;
  image: string | null;
}

/**
 * Bandeau d'estimations. La liste n'existe qu'UNE fois, dans le HTML serveur comme dans le DOM final (aucun contenu dupliqué).
 * Pause au survol, au focus et via le bouton (WCAG 2.2.2) ; sans JavaScript ou avec « réduire les animations », la liste reste défilable à la main.
 */
export function EstimationTicker({ items }: { items: TickerItem[] }) {
  const [paused, setPaused] = useState(false);
  const [loop, setLoop] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  pausedRef.current = paused;

  // Défilement continu avec UNE seule liste : le premier élément sorti de l'écran est replacé en fin de liste (aucune copie du contenu).
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = track.current;
    const list = el?.querySelector('ul');
    if (!el || !list) return;
    let offset = 0, last = performance.now(), raf = 0;
    setLoop(true);
    const step = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (!pausedRef.current && !hoverRef.current && !document.hidden) {
        offset -= (dt / 1000) * 42;
        const first = list.firstElementChild as HTMLElement | null;
        if (first) {
          const w = first.getBoundingClientRect().width + 16;
          if (-offset >= w) { list.appendChild(first); offset += w; }
        }
        el.style.transform = `translate3d(${offset}px,0,0)`;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const on = () => { hoverRef.current = true; };
    const off = () => { hoverRef.current = false; };
    const vp = el.parentElement!;
    vp.addEventListener('mouseenter', on); vp.addEventListener('mouseleave', off); vp.addEventListener('focusin', on); vp.addEventListener('focusout', off);
    return () => {
      cancelAnimationFrame(raf); el.style.transform = ''; setLoop(false);
      vp.removeEventListener('mouseenter', on); vp.removeEventListener('mouseleave', off); vp.removeEventListener('focusin', on); vp.removeEventListener('focusout', off);
    };
  }, []);

  return (
    <section className="ticker" aria-labelledby="ticker-title" data-paused={paused} data-loop={loop}>
      <div className="wrap ticker-head">
        <div className="ticker-lead">
          <h2 id="ticker-title">Estimations de référence</h2>
          <p>Pièces et billets que l’on retrouve dans les tiroirs, qui peuvent valoir quelques euros… ou bien plus selon l’état et l’année.</p>
        </div>
        <div className="ticker-actions">
          <TallyForm label="Faire estimer les miens" />
          <button type="button" className="ticker-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? 'Reprendre le défilement' : 'Mettre en pause'}
          </button>
        </div>
      </div>
      <div className="ticker-viewport" tabIndex={0} role="region" aria-label="Estimations de référence, défilement horizontal">
        <div className="ticker-track" ref={track}>
          <ul className="ticker-row">
            {items.map((it) => (
              <li key={it.slug}>
                <Link href={`/catalogue/${it.slug}`} className="ticker-item">
                  {it.image && <Image src={it.image} alt="" width={112} height={112} sizes="112px" />}
                  <span className="ticker-text">
                    <span className="ticker-title">{it.titre}</span>
                    <span className="ticker-price">{it.min === it.max ? eur(it.max) : `${eur(it.min)} – ${eur(it.max)}`}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="wrap ticker-note">Estimations indicatives selon l’état, issues du catalogue Numista. Une année, une variante ou un état différents changent tout : le plus sûr reste de faire expertiser votre exemplaire. Elles ne garantissent pas un prix de vente.</p>
    </section>
  );
}
