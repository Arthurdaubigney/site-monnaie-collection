import raw from '@/data/adjudications.json';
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

export const eur = (n: number): string =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

export const dateFr = (iso?: string | null): string | null => {
  if (!iso) return null;
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime())
    ? null
    : new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
};

export function stats() {
  const prices = all.filter((a) => !isEstimation(a)).map((a) => prixAffiche(a));
  return {
    total: all.length,
    adjudications: prices.length,
    max: prices.length ? Math.max(...prices) : 0,
    categories: CATEGORIES.map((c) => ({ nom: c, slug: categorieSlug(c), n: byCategorie(c).length })),
  };
}
