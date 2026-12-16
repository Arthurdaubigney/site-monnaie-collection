'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { TallyForm } from './TallyForm';
import { Logo } from './Logo';

const LINKS = [
  { href: '/catalogue', label: 'Catalogue' },
  { href: '/pieces', label: 'Pièces' },
  { href: '/billets', label: 'Billets' },
  { href: '/estimation', label: 'Estimer ma monnaie' },
];

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className="site-head" data-scrolled={scrolled}>
      <div className="wrap">
        <Link href="/" className="brand" aria-label="Maison Aureus — accueil">
          <Logo size={40} />
          <span className="brand-name">Maison <em>Aureus</em></span>
        </Link>
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="nav" onClick={() => setOpen((o) => !o)}>
          {open ? 'Fermer' : 'Menu'}
        </button>
        <nav id="nav" className="nav" data-open={open} aria-label="Navigation principale">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={!l.href.includes('?') && (path === l.href || path.startsWith(`${l.href}/`)) ? 'page' : undefined} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <TallyForm label="Estimation gratuite" />
        </nav>
      </div>
    </header>
  );
}
