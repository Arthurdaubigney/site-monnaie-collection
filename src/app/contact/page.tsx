import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ContactForm } from '@/components/ContactForm';
import { abs, breadcrumbJsonLd, SITE_NAME } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Contact et estimation gratuite de pièces et billets',
  description: 'Contactez-nous pour une estimation gratuite et confidentielle de vos pièces et billets : envoyez les photos de l’avers et du revers, réponse personnalisée sans engagement.',
  alternates: { canonical: '/contact' },
};

const POINTS = [
  { t: 'Gratuit et confidentiel', d: 'Aucun frais, aucune obligation de vente. Vos coordonnées ne servent qu’à vous répondre.' },
  { t: 'Photos de l’avers et du revers', d: 'Recto et verso pour un billet, à la lumière du jour, sans nettoyer l’objet.' },
  { t: 'Réponse personnalisée', d: 'Votre pièce ou billet est comparé aux prix de vente constatés et aux cotes du catalogue.' },
];

export default function Contact() {
  const trail = [{ name: 'Accueil', href: '/' }, { name: 'Contact', href: '/contact' }];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact — ${SITE_NAME}`,
    url: abs('/contact'),
    description: 'Formulaire de contact et d’estimation gratuite de pièces et billets.',
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: abs('/') },
  };
  return (
    <section className="section"><div className="wrap" style={{ maxWidth: 860 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(trail.map((t) => ({ name: t.name, path: t.href })))) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Breadcrumbs trail={trail} />
      <header className="page-head" style={{ paddingBottom: 24 }}>
        <p className="eyebrow">Estimation gratuite</p>
        <h1>Contact et estimation gratuite</h1>
        <p className="lead">Une question, une pièce ou un billet à faire estimer ? Remplissez le formulaire : nous vous répondons personnellement.</p>
      </header>
      <ul className="contact-points">
        {POINTS.map((p) => (<li key={p.t}><h2>{p.t}</h2><p>{p.d}</p></li>))}
      </ul>
      <div className="contact-card">
        <ContactForm />
      </div>
    </div></section>
  );
}
