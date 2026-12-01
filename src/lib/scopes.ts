import type { Metadata } from 'next';
import type { Adjudication } from '@/types/adjudication';
import { byCategorie, categorieFromSlug, categorieSlug, getAll } from './data';

export const PAGE_SIZE = 24;

export interface Scope {
  path: string;
  name: string;
  h1: string;
  intro: string;
  title: string;
  description: string;
  items: Adjudication[];
  lockedObject?: 'pieces' | 'billets';
  lockedCategory?: string;
}

const isBillet = (a: Adjudication) => a.caracteristiques.metal === 'Papier';

export function scopeFor(key: 'catalogue' | 'pieces' | 'billets'): Scope {
  const all = getAll();
  if (key === 'pieces') {
    const items = all.filter((a) => !isBillet(a));
    return { path: '/pieces', name: 'Pièces', h1: 'Pièces de monnaie : cote et valeur', intro: 'Pièces en or, en argent et monnaies courantes : prix de vente constatés et estimations par état de conservation.', title: 'Pièces de monnaie : cote, valeur et prix', description: 'Toutes les pièces de monnaie du catalogue : or, argent, monnaies courantes. Prix de vente réels, estimations par état et sources vérifiables.', items, lockedObject: 'pieces' };
  }
  if (key === 'billets') {
    const items = all.filter(isBillet);
    return { path: '/billets', name: 'Billets', h1: 'Billets de banque : cote et valeur', intro: 'Billets français et étrangers : prix de vente constatés et estimations par état de conservation.', title: 'Billets de banque : cote, valeur et prix', description: 'Tous les billets du catalogue : billets français et étrangers. Prix de vente réels, estimations par état et sources vérifiables.', items, lockedObject: 'billets' };
  }
  return { path: '/catalogue', name: 'Catalogue', h1: 'Catalogue des pièces et billets', intro: 'Recherche instantanée, filtres par catégorie, période, métal, état et prix.', title: 'Catalogue des pièces et billets : cote et valeur', description: 'Recherchez parmi les pièces et billets : par année, valeur faciale, pays, métal, état ou prix. Prix de vente réels et estimations sourcées.', items: all };
}

export function scopeForCategory(slug: string): Scope | null {
  const c = categorieFromSlug(slug);
  if (!c) return null;
  return { path: `/categorie/${categorieSlug(c)}`, name: c, h1: `${c} : cote et valeur`, intro: `Les fiches de la catégorie « ${c} », chacune reliée à sa source.`, title: `${c} : cote, valeur et prix`, description: `Prix réels et estimations de la catégorie « ${c} » : état, référence catalogue et sources.`, items: byCategorie(c), lockedCategory: c };
}

export const pageCount = (s: Scope) => Math.max(1, Math.ceil(s.items.length / PAGE_SIZE));
export const pageParams = (s: Scope) => Array.from({ length: Math.max(0, pageCount(s) - 1) }, (_, i) => ({ n: String(i + 2) }));
export const pageUrl = (s: Scope, n: number) => (n === 1 ? s.path : `${s.path}/page/${n}`);

export function scopeMetadata(s: Scope, n: number): Metadata {
  const suffix = n > 1 ? ` (page ${n})` : '';
  return { title: `${s.title}${suffix}`, description: s.description, alternates: { canonical: pageUrl(s, n) } };
}
