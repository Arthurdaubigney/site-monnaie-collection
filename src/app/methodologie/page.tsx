import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sources & méthodologie',
  description: 'Comment sont constituées les archives : sources d’adjudication, vérification, licences des images.',
  alternates: { canonical: '/methodologie' },
};

export default function Methodo() {
  return (
    <section className="section"><div className="wrap" style={{ maxWidth: 780 }}>
      <p className="eyebrow">Méthodologie</p>
      <h1>Sources &amp; méthodologie</h1>
      <h2 style={{ fontSize: '1.3rem', margin: '28px 0 10px' }}>Aucun prix sans archive</h2>
      <p>Un prix n’est publié que s’il renvoie à une archive de vente consultable (lot, date de clôture, source). Les estimations « à vue de nez » sont exclues du registre.</p>
      <h2 style={{ fontSize: '1.3rem', margin: '28px 0 10px' }}>Ce que signifie « adjugé »</h2>
      <p>Le montant correspond au prix constaté en fin de vente. Selon la maison de ventes, des frais acheteur peuvent s’y ajouter ; la mention figure sur la fiche quand la source la donne.</p>
      <h2 style={{ fontSize: '1.3rem', margin: '28px 0 10px' }}>Images</h2>
      <p>Les photographies proviennent de Wikimedia Commons (domaine public ou licences libres). Il s’agit d’illustrations du type de pièce ou de billet décrit, pas nécessairement de l’exemplaire exact vendu.</p>
      <h2 style={{ fontSize: '1.3rem', margin: '28px 0 10px' }}>Importer de nouvelles archives</h2>
      <p>Le catalogue se met à jour par un fichier CSV ou JSON via <code>npm run import -- fichier.csv</code>. Chaque ligne est validée avant publication.</p>
    </div></section>
  );
}
