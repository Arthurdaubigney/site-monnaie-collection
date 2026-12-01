'use client';

import { useTally } from './TallyForm';

/** Barre d'action fixe sur mobile : le formulaire d'estimation reste à portée de pouce. */
export function MobileCta() {
  const { open } = useTally();
  return (
    <div className="cta-bar">
      <button type="button" className="btn btn--bronze" onClick={() => open()} aria-haspopup="dialog">Estimation gratuite de ma monnaie</button>
    </div>
  );
}
