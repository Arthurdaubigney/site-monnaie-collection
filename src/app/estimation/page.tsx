import type { Metadata } from 'next';
import { EstimationCta } from '@/components/EstimationCta';

export const metadata: Metadata = {
  title: 'Estimer ma monnaie : estimation gratuite',
  description: 'Soumettez les photos de vos pièces ou billets : estimation numismatique gratuite et confidentielle, sans engagement.',
  alternates: { canonical: '/estimation' },
};

export default function Estimation() {
  return (
    <section className="section"><div className="wrap" style={{ maxWidth: 820 }}>
      <p className="eyebrow">Estimation</p>
      <h1>Estimer ma monnaie</h1>
      <p className="lead">Photographiez l’avers et le revers à la lumière du jour, sans nettoyer l’objet. Nous comparons votre exemplaire aux prix constatés en vente et aux cotes du catalogue.</p>
      <h2 style={{ fontSize: '1.3rem', margin: '28px 0 10px' }}>Les détails qui font varier la valeur</h2>
      <ul className="muted" style={{ paddingLeft: '1.1em' }}>
        <li>La lettre d’atelier ou la marque d’atelier, et la date exacte</li>
        <li>La signature, l’alphabet et le numéro de série (billets)</li>
        <li>L’état de conservation : un nettoyage ou un pli peuvent diviser le prix</li>
        <li>Les variétés de coin et les erreurs de frappe</li>
      </ul>
      <EstimationCta />
    </div></section>
  );
}
