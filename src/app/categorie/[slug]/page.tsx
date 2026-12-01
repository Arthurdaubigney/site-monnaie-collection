import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CataloguePage } from '@/components/CataloguePage';
import { activeCategories, categorieSlug } from '@/lib/data';
import { scopeForCategory, scopeMetadata } from '@/lib/scopes';

export const dynamicParams = false;
export const generateStaticParams = () => activeCategories().map((c) => ({ slug: categorieSlug(c) }));

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const s = scopeForCategory((await params).slug);
  return s ? scopeMetadata(s, 1) : {};
}

export default async function Page({ params }: P) {
  const s = scopeForCategory((await params).slug);
  if (!s) notFound();
  return <CataloguePage scope={s} />;
}
