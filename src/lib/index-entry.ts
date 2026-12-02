import type { Adjudication, IndexEntry } from '@/types/adjudication';
import { gradesOf, imgSrc, isEstimation, prixAffiche } from './data';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function toIndexEntry(a: Adjudication): IndexEntry {
  return {
    s: a.slug, t: a.titre, c: a.categorie, p: a.pays, a: a.annee, e: prixAffiche(a), ...(isEstimation(a) ? { y: 'e' as const } : {}),
    ...(a.drouot ? { d: 1 as const } : {}), i: imgSrc(a.imageUrl), m: a.caracteristiques.metal, g: a.grade ?? null, eg: gradesOf(a),
    k: norm([a.titre, a.pays, a.annee, a.caracteristiques.metal, a.caracteristiques.reference, a.categorie, a.grade ?? ''].join(' ')),
  };
}
