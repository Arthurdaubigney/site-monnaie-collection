import type { Adjudication, IndexEntry } from '@/types/adjudication';
import { isEstimation, prixAffiche } from './data';

/** Miniature 500 px pour les cartes (motif standard des miniatures Wikimedia Commons). */
export const cardImage = (u: string | null): string | null => (u ? u.replace(/\/960px-/, '/500px-') : null);

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function toIndexEntry(a: Adjudication): IndexEntry {
  return {
    s: a.slug, t: a.titre, c: a.categorie, p: a.pays, a: a.annee, e: prixAffiche(a), ...(isEstimation(a) ? { y: 'e' as const } : {}), i: cardImage(a.imageUrl), m: a.caracteristiques.metal, g: a.grade ?? null,
    k: norm([a.titre, a.pays, a.annee, a.caracteristiques.metal, a.caracteristiques.reference, a.categorie, a.grade ?? ''].join(' ')),
  };
}
