import Link from 'next/link';

/** Barre d'action fixe sur mobile : la page contact reste à portée de pouce. */
export function MobileCta() {
  return (
    <div className="cta-bar">
      <Link href="/estimation" className="btn btn--bronze" prefetch={false}>Estimation gratuite de ma monnaie</Link>
    </div>
  );
}
