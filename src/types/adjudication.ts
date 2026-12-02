export const CATEGORIES = [
  'Pièces Françaises',
  'Billets Français',
  'Monnaies & Billets de Voyage',
  'Euros Rares',
  'Or & Argent',
] as const;

export type Categorie = (typeof CATEGORIES)[number];

/** Une entrée n'est publiée avec un prix que si l'adjudication est sourcée et vérifiable. */
export type Verification = 'verifie' | 'a-documenter';

export interface Caracteristiques {
  /** Métal (pièces) ou support (billets : « Papier »). */
  metal: string;
  /** Poids en grammes (null si non applicable / non documenté). */
  poids: number | null;
  /** Diamètre en mm (pièces) — ou null. */
  diametre: number | null;
  /** Dimensions en mm pour un billet, ex. « 75 x 140 ». */
  dimensions?: string | null;
  /** Atelier de frappe (pièces) ou imprimeur / lieu d'émission (billets). */
  atelier: string | null;
  /** Référence catalogue, ex. « Le Franc F.531/17 », « Fayette F.63.05 », « Gadoury 1024 ». */
  reference: string;
}

export interface Adjudication {
  id: string;
  slug: string;
  titre: string;
  categorie: Categorie;
  pays: string;
  annee: number;
  /** `adjudication` : prix constaté en vente. `estimation` : cote indicative d'un catalogue (Numista), jamais présentée comme une vente. */
  type?: 'adjudication' | 'estimation';
  /** Montant en euros constaté en vente (hors frais acheteur quand la source l'indique). Absent pour une estimation. */
  prixAdjudication?: number;
  /** Estimation par état de conservation, en euros (f, vf, xf, au, unc…). */
  estimations?: Record<string, number>;
  /** Grade qui sert de prix d'appel pour l'estimation (ex. « xf »). */
  gradeReference?: string;
  prixEstime?: number;
  numistaId?: number;
  /** Lot repéré en vente chez Drouot (fiche d'information : la vente n'est pas faite par le Cabinet). */
  drouot?: { maison: string; dateVente: string; lienLot: string; numeroLot?: string | null; estimationBasse: number; estimationHaute: number };
  /** Estimation basse publiée avant la vente, en euros (optionnelle). */
  estimation?: number | null;
  sourceAdjudication: string;
  /** Lien public vers l'archive qui atteste de l'adjudication. */
  urlSource: string;
  /** Date de clôture de la vente, ISO 8601 (YYYY-MM-DD). */
  dateVente?: string | null;
  /** Numéro de lot / référence de l'archive. */
  lot?: string | null;
  grade?: string | null;
  encherisseurs?: number | null;
  raisonTechnique: string;
  imageUrl: string | null;
  /** Crédit de l'image (auteur / licence Wikimedia Commons). */
  imageCredit?: string | null;
  /** Page Commons de l'image, pour l'attribution. */
  imagePage?: string | null;
  /** Texte alternatif précis de l'image. */
  imageAlt?: string | null;
  caracteristiques: Caracteristiques;
  verification: Verification;
}

/** Version allégée servie au moteur de recherche (public/search-index.json). */
export interface IndexEntry {
  s: string; // slug
  t: string; // titre
  c: Categorie;
  p: string; // pays
  a: number; // année
  e: number; // prix
  i: string | null; // image
  m: string; // métal
  g?: string | null; // grade
  y?: 'e'; // présent si le prix est une estimation
  eg?: string[]; // états disponibles (tb, ttb, sup, neuf, usé)
  d?: 1; // lot vu chez Drouot
  k: string; // texte de recherche normalisé (titre, pays, année, métal, référence…)
}
