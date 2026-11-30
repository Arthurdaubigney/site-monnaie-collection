'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { TallyForm } from './TallyForm';

const LINKS = [
  { href: '/archives', label: 'Archives' },
  { href: '/categorie/pieces-francaises', label: 'Pièces' },
  { href: '/categorie/billets-francais', label: 'Billets' },
  { href: '/estimation', label: 'Estimer ma pièce' },
  { href: '/methodologie', label: 'Méthodologie' },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-head">
      <div className="wrap">
        <Link href="/" className="brand" aria-label="Archives Numismatiques — accueil">
          <span className="brand-mark" aria-hidden="true">AN</span>
          Archives Numismatiques
        </Link>
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="nav" onClick={() => setOpen((o) => !o)}>
          {open ? 'Fermer' : 'Menu'}
        </button>
        <nav id="nav" className="nav" data-open={open} aria-label="Navigation principale">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={path === l.href || path.startsWith(`${l.href}/`) ? 'page' : undefined} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <TallyForm label="Estimation gratuite" />
        </nav>
      </div>
    </header>
  );
}
