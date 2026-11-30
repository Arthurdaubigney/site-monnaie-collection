import { TallyForm } from './TallyForm';

export function EstimationCta({ reference, titre }: { reference?: string; titre?: string }) {
  return (
    <aside className="cta-box" aria-labelledby="cta-title">
      <h2 id="cta-title">Vous possédez un exemplaire similaire ou de la même série ?</h2>
      <p>
        Un simple détail (lettre d’atelier, signature, état de conservation) peut multiplier sa valeur. Soumettez vos photos
        à nos experts pour une estimation gratuite et confidentielle.
      </p>
      <ul>
        <li>Photos de l’avers et du revers{titre ? ` de votre exemplaire proche de « ${titre} »` : ''}</li>
        <li>Réponse personnalisée, sans engagement ni obligation de vente</li>
      </ul>
      <TallyForm reference={reference} label="Soumettre mes photos" />
    </aside>
  );
}
