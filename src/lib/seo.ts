import type { Adjudication } from '@/types/adjudication';
import { imgSrc, isEstimation, prixAffiche } from './data';
import { eur } from './format';

export const SITE_NAME = 'Cabinet Numismatique';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.exemple-cabinet-numismatique.fr').replace(/\/$/, '');
export const abs = (path: string) => `${SITE_URL}${path}`;

export function faqFor(a: Adjudication) {
  const qa = [
    {
      q: a.drouot ? `Où est vendu « ${a.titre} » ?` : isEstimation(a) ? `Quelle est la valeur de « ${a.titre} » ?` : `Quelle est la valeur de « ${a.titre} » en vente aux enchères ?`,
      r: a.drouot
        ? `Ce lot a été repéré en vente chez ${a.drouot.maison} via Drouot, estimé de ${eur(a.drouot.estimationBasse)} à ${eur(a.drouot.estimationHaute)}. Il n’est pas vendu par Cabinet Numismatique.`
        : isEstimation(a)
        ? `Le catalogue Numista estime ce type à ${eur(prixAffiche(a))} en état ${a.gradeReference?.toUpperCase()}. Il s’agit d’une cote indicative, pas d’un prix constaté en vente.`
        : `Un exemplaire de ${a.titre}${a.grade ? ` (état ${a.grade})` : ''} a été vendu ${eur(prixAffiche(a))}. Source : ${a.sourceAdjudication}.`,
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
    '@id': abs(`/catalogue/${a.slug}`),
    name: a.titre,
    description: a.raisonTechnique,
    sku: a.id,
    category: a.categorie,
    ...(imgSrc(a.imageUrl) ? { image: ((u) => (u.startsWith('http') ? u : abs(u)))(imgSrc(a.imageUrl) as string) } : {}),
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
      name: isEstimation(a) ? `Estimation catalogue — ${a.sourceAdjudication}` : `Résultat de vente — ${a.sourceAdjudication}`,
      url: a.urlSource,
    },
    // Prix constaté en vente (archive) : offre historique. Une estimation de catalogue n'est pas une offre : aucune balise `offers`.
    ...(isEstimation(a)
      ? {}
      : {
          offers: {
            '@type': 'Offer',
            price: a.prixAdjudication,
            priceCurrency: 'EUR',
            availability: 'https://schema.org/SoldOut',
            ...(a.dateVente ? { priceValidUntil: a.dateVente } : {}),
            url: a.urlSource,
          },
        }),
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
      url: abs(`/catalogue/${a.slug}`),
      name: a.titre,
    })),
  };
}

export const breadcrumbJsonLd = (trail: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: abs(t.path) })),
});

export const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  description: 'Cote et valeur des pièces de monnaie et billets : prix de vente constatés, estimations par état, estimation gratuite.',
  areaServed: 'FR',
  knowsAbout: ['Numismatique', 'Pièces de monnaie françaises', 'Billets de banque', 'Estimation de monnaies'],
};
