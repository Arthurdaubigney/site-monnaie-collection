import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ContactForm } from '@/components/ContactForm';
import { abs, breadcrumbJsonLd, SITE_NAME } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Contact et estimation gratuite de pièces et billets',
  description: 'Estimation gratuite et confidentielle de vos pièces et billets : envoyez des photos de l’avers et du revers via le formulaire et recevez une réponse personnalisée, sans engagement.',
  alternates: { canonical: '/contact' },
};

const POINTS = [
  { t: 'Gratuit et confidentiel', d: 'Aucun frais, aucune obligation de vente. Vos coordonnées ne servent qu’à vous répondre.' },
  { t: 'Photos de l’avers et du revers', d: 'Recto et verso pour un billet, à la lumière du jour, sans nettoyer l’objet.' },
  { t: 'Réponse personnalisée', d: 'Votre pièce ou billet est comparé aux prix de vente constatés et aux cotes du catalogue.' },
];

const STEPS = [
  { t: 'Photographiez', d: 'L’avers et le revers (recto et verso d’un billet), à la lumière du jour, sans nettoyer l’objet.' },
  { t: 'Envoyez', d: 'Remplissez le formulaire en une minute : photos, année si vous la connaissez, quelques mots sur l’origine.' },
  { t: 'Recevez', d: 'Une réponse personnalisée, comparée aux prix de vente constatés et aux cotes du catalogue. Sans engagement.' },
];

export default function Contact() {
  const trail = [{ name: 'Accueil', href: '/' }, { name: 'Contact', href: '/contact' }];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact — ${SITE_NAME}`,
    url: abs('/contact'),
    description: 'Formulaire d’estimation gratuite et de contact pour pièces et billets.',
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: abs('/') },
  };
  return (
    <section className="section"><div className="wrap" style={{ maxWidth: 860 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(trail.map((t) => ({ name: t.name, path: t.href })))) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Breadcrumbs trail={trail} />
      <header className="page-head" style={{ paddingBottom: 24 }}>
        <p className="eyebrow">Contact · Estimation gratuite</p>
        <h1>Contact et estimation gratuite</h1>
        <p className="lead">Pièces, billets, héritage ou trouvaille : faites estimer vos monnaies gratuitement et en toute confidentialité. Une question ? Utilisez le même formulaire.</p>
      </header>
      <ul className="contact-points">
        {POINTS.map((p) => (<li key={p.t}><h2>{p.t}</h2><p>{p.d}</p></li>))}
      </ul>
      <section className="contact-frame" id="formulaire" aria-labelledby="form-title">
        <h2 id="form-title">Votre demande</h2>
        <p className="muted">Estimation d’une pièce ou d’un billet, question sur une fiche : tout passe par ce formulaire.</p>
        <div className="contact-card"><ContactForm /></div>
      </section>
      <h2 style={{ margin: '56px 0 20px' }}>Comment ça marche</h2>
      <ol className="steps">
        {STEPS.map((s, i) => (<li key={s.t}><span className="step-n" aria-hidden="true">{i + 1}</span><div><h3>{s.t}</h3><p>{s.d}</p></div></li>))}
      </ol>
      <h2 style={{ margin: '56px 0 12px' }}>Les détails qui font varier la valeur</h2>
      <ul className="muted" style={{ paddingLeft: '1.1em' }}>
        <li>La lettre d’atelier ou la marque d’atelier, et la date exacte</li>
        <li>La signature, l’alphabet et le numéro de série (billets)</li>
        <li>L’état de conservation : un nettoyage ou un pli peuvent diviser le prix</li>
        <li>Les variétés de coin et les erreurs de frappe</li>
      </ul>
    </div></section>
  );
}
