import type { MetadataRoute } from 'next';
import { activeCategories, categorieSlug, getAll } from '@/lib/data';
import { pageParams, pageUrl, scopeFor, scopeForCategory } from '@/lib/scopes';
import { SITE_URL } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const lists = [scopeFor('catalogue'), scopeFor('pieces'), scopeFor('billets'), ...activeCategories().flatMap((c) => scopeForCategory(categorieSlug(c)) ?? [])];
  return [
    { url: SITE_URL, lastModified: now, priority: 1 },
    { url: `${SITE_URL}/estimation`, lastModified: now, priority: 0.8 },
    { url: `${SITE_URL}/contact`, lastModified: now, priority: 0.7 },
    ...lists.flatMap((s) => [
      { url: `${SITE_URL}${s.path}`, lastModified: now, priority: 0.8 },
      ...pageParams(s).map((p) => ({ url: `${SITE_URL}${pageUrl(s, Number(p.n))}`, lastModified: now, priority: 0.5 })),
    ]),
    ...getAll().map((a) => ({ url: `${SITE_URL}/catalogue/${a.slug}`, lastModified: a.dateVente ? new Date(a.dateVente) : now, priority: 0.7 })),
  ];
}
