import type { Metadata } from 'next';
import { CataloguePage } from '@/components/CataloguePage';
import { pageParams, scopeFor, scopeMetadata } from '@/lib/scopes';

export const dynamicParams = false;
export const generateStaticParams = () => pageParams(scopeFor('catalogue'));

type P = { params: Promise<{ n: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  return scopeMetadata(scopeFor('catalogue'), Number((await params).n));
}

export default async function Page({ params }: P) {
  return <CataloguePage scope={scopeFor('catalogue')} page={Number((await params).n)} />;
}
