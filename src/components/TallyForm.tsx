'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

const FORM_ID = process.env.NEXT_PUBLIC_TALLY_FORM_ID || 'o9BvQX';

type Ctx = { open: (reference?: string) => void };
const TallyContext = createContext<Ctx>({ open: () => {} });

/** Fournit la modale Tally à toute l'application (header, accueil, fiches). */
export function TallyProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState<string | null>(null);

  const open = useCallback((reference?: string) => {
    if (FORM_ID) {
      const params = new URLSearchParams({ alignLeft: '1', hideTitle: '1', transparentBackground: '1', dynamicHeight: '1' });
      if (reference) params.set('reference', reference); // champ caché « reference » à créer dans Tally
      setSrc(`https://tally.so/embed/${FORM_ID}?${params.toString()}`);
    } else {
      setSrc('');
    }
    dialog.current?.showModal();
  }, []);

  const close = useCallback(() => {
    dialog.current?.close();
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const onClose = () => setSrc(null);
    const onBackdrop = (e: MouseEvent) => {
      if (e.target === d) d.close();
    };
    d.addEventListener('close', onClose);
    d.addEventListener('click', onBackdrop);
    return () => {
      d.removeEventListener('close', onClose);
      d.removeEventListener('click', onBackdrop);
    };
  }, []);

  return (
    <TallyContext.Provider value={{ open }}>
      {children}
      <dialog ref={dialog} className="tally-dialog" aria-labelledby="tally-title">
        <div className="tally-head">
          <div>
            <h2 id="tally-title">Estimation gratuite et confidentielle</h2>
            <p className="muted" style={{ margin: '6px 0 0', fontSize: '.95rem' }}>
              Joignez les photos de l’avers et du revers (recto et verso pour un billet).
            </p>
          </div>
          <button type="button" className="tally-close" onClick={close} aria-label="Fermer le formulaire">
            ×
          </button>
        </div>
        <div className="tally-body">
          {src ? (
            <iframe src={src} title="Formulaire d’estimation numismatique" loading="lazy" />
          ) : src === '' ? (
            <p className="empty">
              Le formulaire d’estimation n’est pas encore relié. Renseignez <code>NEXT_PUBLIC_TALLY_FORM_ID</code> dans
              l’environnement du site (voir <code>.env.example</code>).
            </p>
          ) : null}
        </div>
      </dialog>
    </TallyContext.Provider>
  );
}

export const useTally = () => useContext(TallyContext);

/** Bouton qui ouvre le formulaire Tally (header, accueil, chaque fiche). */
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
  const { open } = useTally();
  const v = variant === 'bronze' ? 'btn--bronze' : variant === 'ghost' ? 'btn--ghost' : '';
  return (
    <button type="button" className={`btn ${v} ${className}`.trim()} onClick={() => open(reference)} aria-haspopup="dialog">
      {label}
    </button>
  );
}

export default TallyForm;
