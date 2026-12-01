import { notFound } from 'next/navigation';
import { toIndexEntry } from '@/lib/index-entry';
import { PAGE_SIZE, pageCount, pageUrl, type Scope } from '@/lib/scopes';
import { abs, breadcrumbJsonLd, itemListJsonLd } from '@/lib/seo';
import { ArchiveCatalogue } from './ArchiveCatalogue';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';

/** Page de liste rendue côté serveur : H1 unique, fil d'Ariane, 24 fiches et pagination en liens. */
export function CataloguePage({ scope, page = 1 }: { scope: Scope; page?: number }) {
  const pages = pageCount(scope);
  if (page < 1 || page > pages) notFound();
  const slice = scope.items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const trail: Crumb[] = [{ name: 'Accueil', href: '/' }, ...(scope.path !== '/catalogue' ? [{ name: 'Catalogue', href: '/catalogue' }] : []), { name: scope.name, href: scope.path }];
  const ld = [
    itemListJsonLd(scope.name, slice, pageUrl(scope, page)),
    breadcrumbJsonLd(trail.map((c) => ({ name: c.name, path: c.href ?? scope.path }))),
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: scope.h1, url: abs(pageUrl(scope, page)), description: scope.description, inLanguage: 'fr-FR' },
  ];
  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="wrap">
        <Breadcrumbs trail={trail} />
        <header className="page-head">
          <p className="eyebrow">Catalogue</p>
          <h1>{scope.h1}{page > 1 ? <span className="h1-sub">Page {page}</span> : null}</h1>
          <p className="lead">{scope.intro}</p>
        </header>
        <ArchiveCatalogue initial={slice.map(toIndexEntry)} total={scope.items.length} page={page} pages={pages} basePath={scope.path} lockedCategory={scope.lockedCategory} lockedObject={scope.lockedObject} />
      </div>
    </section>
  );
}
