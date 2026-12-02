import Image from 'next/image';
import Link from 'next/link';
import { eur } from '@/lib/format';
import type { IndexEntry } from '@/types/adjudication';

export function ArchiveCard({ e }: { e: IndexEntry }) {
  const label = e.t.split(/\s+/)[0].slice(0, 6);
  return (
    <Link href={`/catalogue/${e.s}`} className="card">
      <div className="card-fig">
        {e.i ? (
          <Image src={e.i} alt={`${e.t} — photographie`} title={e.t} fill sizes="(max-width: 600px) 90vw, (max-width: 1000px) 45vw, 280px" className="cover" />
        ) : (
          <span className="noimg"><span className="ring" aria-hidden="true">{label}</span>Photographie à venir</span>
        )}
      </div>
      <div className="card-body">
        <span className="tag">{e.c}</span>
        {e.d ? <span className="badge-drouot">Vu chez Drouot</span> : null}
        <h3>{e.t}</h3>
        <div className="card-foot">
          <span><small className="plabel">{e.d ? 'Estimation dès' : e.y === 'e' ? 'Estimé' : 'Vendu'}</small><br /><span className="price" style={{ fontSize: '1.25rem' }}>{eur(e.e)}</span></span>
          <small>{e.g ? `${e.g} · ` : ''}{e.a}</small>
        </div>
      </div>
    </Link>
  );
}
