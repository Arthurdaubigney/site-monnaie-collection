import type { MetadataRoute } from 'next';
import { CATEGORIES } from '@/types/adjudication';
import { categorieSlug, getAll } from '@/lib/data';
import { SITE_URL } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...['', '/archives', '/estimation', '/methodologie'].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, priority: p ? 0.7 : 1 })),
    ...CATEGORIES.map((c) => ({ url: `${SITE_URL}/categorie/${categorieSlug(c)}`, lastModified: now, priority: 0.8 })),
    ...getAll().map((a) => ({ url: `${SITE_URL}/archives/${a.slug}`, lastModified: a.dateVente ? new Date(a.dateVente) : now, priority: 0.6 })),
  ];
}
