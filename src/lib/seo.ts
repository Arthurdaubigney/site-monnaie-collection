import type { Adjudication } from '@/types/adjudication';
import { eur } from './data';

export const SITE_NAME = 'Archives Numismatiques';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.exemple-archives-numismatiques.fr').replace(/\/$/, '');
export const abs = (path: string) => `${SITE_URL}${path}`;

export function faqFor(a: Adjudication) {
  const qa = [
    {
      q: `Quelle est la valeur de « ${a.titre} » en vente aux enchères ?`,
      r: `Un exemplaire de ${a.titre}${a.grade ? ` (état ${a.grade})` : ''} a été adjugé ${eur(a.prixAdjudication)}. Source : ${a.sourceAdjudication}.`,
    },
    {
      q: 'Pourquoi le prix varie-t-il d’un exemplaire à l’autre ?',
      r: a.raisonTechnique,
    },
    {
      q: 'Comment faire estimer un exemplaire similaire ?',
      r: 'Photographiez l’avers et le revers (ou le recto et le verso d’un billet) et transmettez-les via le formulaire : l’estimation est gratuite et confidentielle.',
    },
  ];
  return qa;
}

export function productJsonLd(a: Adjudication) {
  const c = a.caracteristiques;
  return {
    '@context': 'https://schema.org',
    '@type': ['Product', 'IndividualProduct'],
    '@id': abs(`/archives/${a.slug}`),
    name: a.titre,
    description: a.raisonTechnique,
    sku: a.id,
    category: a.categorie,
    ...(a.imageUrl ? { image: a.imageUrl } : {}),
    countryOfOrigin: a.pays,
    material: c.metal,
    ...(c.poids ? { weight: { '@type': 'QuantitativeValue', value: c.poids, unitCode: 'GRM' } } : {}),
    ...(c.diametre ? { width: { '@type': 'QuantitativeValue', value: c.diametre, unitCode: 'MMT' } } : {}),
    productionDate: String(a.annee),
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Référence catalogue', value: c.reference },
      ...(a.grade ? [{ '@type': 'PropertyValue', name: 'État de conservation', value: a.grade }] : []),
    ],
    subjectOf: {
      '@type': 'WebPage',
      name: `Archive d'adjudication — ${a.sourceAdjudication}`,
      url: a.urlSource,
    },
    // Prix constaté en vente (archive) : exposé comme offre historique, non comme annonce de vente.
    offers: {
      '@type': 'Offer',
      price: a.prixAdjudication,
      priceCurrency: 'EUR',
      availability: 'https://schema.org/SoldOut',
      ...(a.dateVente ? { priceValidUntil: a.dateVente } : {}),
      url: a.urlSource,
    },
  };
}

export function faqJsonLd(a: Adjudication) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqFor(a).map((x) => ({
      '@type': 'Question',
      name: x.q,
      acceptedAnswer: { '@type': 'Answer', text: x.r },
    })),
  };
}

export function itemListJsonLd(name: string, items: Adjudication[], path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url: abs(path),
    numberOfItems: items.length,
    itemListElement: items.map((a, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: abs(`/archives/${a.slug}`),
      name: a.titre,
    })),
  };
}

export const breadcrumbJsonLd = (trail: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: abs(t.path) })),
});
