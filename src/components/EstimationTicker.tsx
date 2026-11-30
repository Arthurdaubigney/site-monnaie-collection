'use client';

import Link from 'next/link';
import { useState } from 'react';
import { TallyForm } from './TallyForm';

export interface TickerItem {
  slug: string;
  titre: string;
  min: number;
  max: number;
  image: string | null;
}

const eur = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);

/** Bandeau défilant d'estimations : pause au survol, au focus et via le bouton (WCAG 2.2.2). */
export function EstimationTicker({ items }: { items: TickerItem[] }) {
  const [paused, setPaused] = useState(false);
  const row = (hidden: boolean) => (
    <ul className="ticker-row" aria-hidden={hidden || undefined}>
      {items.map((it) => (
        <li key={it.slug}>
          <Link href={`/catalogue/${it.slug}`} tabIndex={hidden ? -1 : undefined} className="ticker-item">
            {it.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={it.image.replace(/\/960px-/, '/250px-')} alt="" width={112} height={112} loading="lazy" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            )}
            <span className="ticker-text">
              <span className="ticker-title">{it.titre}</span>
              <span className="ticker-price">{it.min === it.max ? eur(it.max) : `${eur(it.min)} – ${eur(it.max)}`}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <section className="ticker" aria-label="Estimations de pièces et billets courants" data-paused={paused}>
      <div className="wrap ticker-head">
        <p className="ticker-lead">
          <strong>Estimations de référence</strong>
          Fourchettes de valeur, selon l’état de conservation, pour des pièces et billets courants en France.
        </p>
        <div className="ticker-actions">
          <TallyForm label="Faire estimer les miens" />
          <button type="button" className="ticker-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? 'Reprendre le défilement' : 'Mettre en pause'}
          </button>
        </div>
      </div>
      <div className="ticker-viewport" tabIndex={0} role="region" aria-label="Défilement des estimations (faire défiler à la main possible)">
        <div className="ticker-track">
          {row(false)}
          {row(true)}
        </div>
      </div>
      <p className="wrap ticker-note">Estimations indicatives selon l’état, issues du catalogue Numista. Elles ne garantissent pas un prix de vente.</p>
    </section>
  );
}
