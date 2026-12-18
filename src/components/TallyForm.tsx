import Link from 'next/link';
import type { ReactNode } from 'react';

/** Le formulaire d'estimation vit désormais sur la page /estimation (plus de fenêtre surgissante). */
export function TallyProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Bouton-lien vers la page contact ; `reference` (slug d'une fiche) est transmise au formulaire. */
export function TallyForm({
  label = 'Demander une estimation gratuite',
  reference,
  variant = 'bronze',
  className = '',
}: {
  label?: string;
  reference?: string;
  variant?: 'bronze' | 'ink' | 'ghost';
  className?: string;
}) {
  const v = variant === 'bronze' ? 'btn--bronze' : variant === 'ghost' ? 'btn--ghost' : '';
  const href = reference ? `/estimation?reference=${encodeURIComponent(reference)}` : '/estimation';
  return (
    <Link href={href} className={`btn ${v} ${className}`.trim()} prefetch={false}>
      {label}
    </Link>
  );
}

export default TallyForm;
