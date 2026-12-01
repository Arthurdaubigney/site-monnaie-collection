import raw from '@/data/adjudications.json';
import images from '@/data/images.json';
import { CATEGORIES, type Adjudication, type Categorie } from '@/types/adjudication';

const all = raw as unknown as Adjudication[];

export function getAll(): Adjudication[] {
  return all;
}

export function getBySlug(slug: string): Adjudication | undefined {
  return all.find((a) => a.slug === slug);
}

export const categorieSlug = (c: Categorie): string =>
  c
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, 'et')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export function categorieFromSlug(slug: string): Categorie | undefined {
  return CATEGORIES.find((c) => categorieSlug(c) === slug);
}

/** Catégories qui contiennent au moins une fiche publiée. */
export const activeCategories = (): Categorie[] => CATEGORIES.filter((c) => all.some((a) => a.categorie === c));

export function byCategorie(c: Categorie): Adjudication[] {
  return all.filter((a) => a.categorie === c);
}

/** Fiches proches : même catégorie, année voisine. */
export function related(a: Adjudication, n = 4): Adjudication[] {
  return all
    .filter((b) => b.slug !== a.slug && b.categorie === a.categorie)
    .sort((x, y) => Math.abs(x.annee - a.annee) - Math.abs(y.annee - a.annee))
    .slice(0, n);
}

export const isEstimation = (a: Adjudication): boolean => a.type === 'estimation';
/** Prix affiché : adjudication constatée, ou estimation catalogue. */
export const prixAffiche = (a: Adjudication): number => (isEstimation(a) ? a.prixEstime ?? 0 : a.prixAdjudication ?? 0);
export const GRADES: Record<string, string> = { g: 'Usé (G)', vg: 'Très abîmé (VG)', f: 'Abîmé (F)', vf: 'TB (VF)', xf: 'TTB (XF)', au: 'SUP (AU)', unc: 'SPL/Neuf (UNC)' };

export { eur, dateFr } from './format';

export function stats() {
  const prices = all.filter((a) => !isEstimation(a)).map((a) => prixAffiche(a));
  return {
    total: all.length,
    adjudications: prices.length,
    max: prices.length ? Math.max(...prices) : 0,
    categories: CATEGORIES.map((c) => ({ nom: c, slug: categorieSlug(c), n: byCategorie(c).length })),
  };
}

const manifest = images as Record<string, string>;
/** Image servie depuis notre domaine (rapatriée par scripts/fetch-images.js), sinon l'URL Commons d'origine. */
export const imgSrc = (url: string | null | undefined): string | null => (url ? manifest[url] ?? url : null);

/** États normalisés pour le filtre « état » (grades de vente et grades d'estimation confondus). */
export const GRADE_BUCKETS = [
  { id: 'use', label: 'Usé / abîmé' },
  { id: 'tb', label: 'TB (très beau)' },
  { id: 'ttb', label: 'TTB (très très beau)' },
  { id: 'sup', label: 'SUP (superbe)' },
  { id: 'neuf', label: 'SPL / Neuf' },
] as const;

export function gradeBucket(g: string): string | null {
  const x = g.toLowerCase().replace(/[^a-z]/g, '');
  if (['g', 'vg', 'f', 'b', 'tbm'].includes(x)) return 'use';
  if (['vf'].includes(x)) return 'tb';
  if (['xf'].includes(x)) return 'ttb';
  if (['au'].includes(x)) return  'sup';
  if (['unc'].includes(x)) return 'neuf';
  if (/neuf|spl|fdc|unc|bu|prneuf/.test(x)) return 'neuf';
  if (/^sup/.test(x)) return 'sup';
  if (/^ttb/.test(x)) return 'ttb';
  if (/^tb/.test(x)) return 'tb';
  return null;
}

export function gradesOf(a: Adjudication): string[] {
  const src = isEstimation(a) && a.estimations ? Object.keys(a.estimations) : a.grade ? [a.grade] : [];
  return [...new Set(src.map(gradeBucket).filter((x): x is string => !!x))];
}
