import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CataloguePage } from '@/components/CataloguePage';
import { activeCategories, categorieSlug } from '@/lib/data';
import { pageParams, scopeForCategory, scopeMetadata } from '@/lib/scopes';

export const dynamicParams = false;
export const generateStaticParams = () =>
  activeCategories().flatMap((c) => {
    const s = scopeForCategory(categorieSlug(c));
    return s ? pageParams(s).map((p) => ({ slug: categorieSlug(c), ...p })) : [];
  });

type P = { params: Promise<{ slug: string; n: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug, n } = await params;
  const s = scopeForCategory(slug);
  return s ? scopeMetadata(s, Number(n)) : {};
}

export default async function Page({ params }: P) {
  const { slug, n } = await params;
  const s = scopeForCategory(slug);
  if (!s) notFound();
  return <CataloguePage scope={s} page={Number(n)} />;
}
