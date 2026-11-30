import type { Metadata } from 'next';
import { getAll } from '@/lib/data';
import { toIndexEntry } from '@/lib/index-entry';
import { ArchiveCatalogue } from '@/components/ArchiveCatalogue';
import { itemListJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Archives d’adjudications numismatiques',
  description: 'Recherchez parmi les adjudications de pièces et billets : par année, valeur faciale, pays ou mot-clé. Prix réels, sources vérifiables.',
  alternates: { canonical: '/archives' },
};

export default function ArchivesPage() {
  const all = getAll();
  const initial = all.slice(0, 24).map(toIndexEntry);
  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd('Archives d’adjudications', all.slice(0, 24), '/archives')) }} />
      <div className="wrap">
        <div className="section-head"><div><p className="eyebrow">Catalogue</p><h1 style={{ fontSize: 'clamp(1.8rem,3.4vw,2.6rem)' }}>Archives d’adjudications</h1>
          <p>Recherche instantanée, filtres multi-critères et tri par prix d’adjudication.</p></div></div>
        <ArchiveCatalogue initial={initial} total={all.length} />
      </div>
    </section>
  );
}
