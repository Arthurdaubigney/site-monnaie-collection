import type { Metadata } from 'next';
import { getAll } from '@/lib/data';
import { toIndexEntry } from '@/lib/index-entry';
import { ArchiveCatalogue } from '@/components/ArchiveCatalogue';
import { itemListJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Billets : valeur et prix',
  description: 'Tous les billets : billets français et étrangers. Prix de vente réels et estimations sourcées.',
  alternates: { canonical: '/billets' },
};

export default function Page() {
  const items = getAll().filter((a) => a.caracteristiques.metal === 'Papier');
  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd('Billets', items.slice(0, 24), '/billets')) }} />
      <div className="wrap">
        <div className="section-head"><div><p className="eyebrow">Catalogue</p><h1 style={{ fontSize: 'clamp(1.8rem,3.4vw,2.6rem)' }}>Billets</h1>
          <p>{items.length} fiche{items.length > 1 ? 's' : ''} : prix de vente constatés et estimations, chacun relié à sa source.</p></div></div>
        <ArchiveCatalogue initial={items.slice(0, 24).map(toIndexEntry)} total={items.length} lockedObject="billets" />
      </div>
    </section>
  );
}
