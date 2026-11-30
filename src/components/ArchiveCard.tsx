import Link from 'next/link';
import { eur } from '@/lib/data';
import type { IndexEntry } from '@/types/adjudication';
import { Thumb } from './Thumb';

export function ArchiveCard({ e, priority = false }: { e: IndexEntry; priority?: boolean }) {
  const label = e.t.split(/\s+/)[0].slice(0, 6);
  return (
    <Link href={`/catalogue/${e.s}`} className="card">
      <div className="card-fig">
        {e.i ? (
          <Thumb src={e.i} alt={`${e.t} — photographie`} title={e.t} label={label} priority={priority} />
        ) : (
          <span className="noimg"><span className="ring" aria-hidden="true">{label}</span>Photographie à venir</span>
        )}
      </div>
      <div className="card-body">
        <span className="tag">{e.c}</span>
        <h3>{e.t}</h3>
        <div className="card-foot">
          <span><small className="plabel">{e.y === 'e' ? 'Estimé' : 'Vendu'}</small><br /><span className="price" style={{ fontSize: '1.25rem' }}>{eur(e.e)}</span></span>
          <small>{e.g ? `${e.g} · ` : ''}{e.a}</small>
        </div>
      </div>
    </Link>
  );
}
