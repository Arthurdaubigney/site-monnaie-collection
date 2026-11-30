import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { activeCategories, byCategorie, categorieFromSlug, categorieSlug } from '@/lib/data';
import { toIndexEntry } from '@/lib/index-entry';
import { ArchiveCatalogue } from '@/components/ArchiveCatalogue';
import { breadcrumbJsonLd, itemListJsonLd } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => activeCategories().map((c) => ({ slug: categorieSlug(c) }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = categorieFromSlug((await params).slug);
  if (!c) return {};
  return {
    title: `${c} : valeur & prix`,
    description: `Prix réels et estimations de la catégorie « ${c} » : prix constatés en vente, état, référence catalogue et sources.`,
    alternates: { canonical: `/categorie/${categorieSlug(c)}` },
  };
}

export default async function CategoriePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = categorieFromSlug((await params).slug);
  if (!c) notFound();
  const items = byCategorie(c);
  const path = `/categorie/${categorieSlug(c)}`;
  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([itemListJsonLd(c, items.slice(0, 24), path), breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: c, path }])]) }} />
      <div className="wrap">
        <div className="section-head"><div><p className="eyebrow">Catégorie</p><h1 style={{ fontSize: 'clamp(1.8rem,3.4vw,2.6rem)' }}>{c} : valeur &amp; adjudications</h1>
          <p>{items.length} fiche{items.length > 1 ? 's' : ''}, chacune reliée à sa source.</p></div></div>
        <ArchiveCatalogue initial={items.slice(0, 24).map(toIndexEntry)} total={items.length} lockedCategory={c} />
      </div>
    </section>
  );
}
