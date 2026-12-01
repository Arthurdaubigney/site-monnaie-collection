import type { Metadata } from 'next';
import { CataloguePage } from '@/components/CataloguePage';
import { pageParams, scopeFor, scopeMetadata } from '@/lib/scopes';

export const dynamicParams = false;
export const generateStaticParams = () => pageParams(scopeFor('billets'));

type P = { params: Promise<{ n: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  return scopeMetadata(scopeFor('billets'), Number((await params).n));
}

export default async function Page({ params }: P) {
  return <CataloguePage scope={scopeFor('billets')} page={Number((await params).n)} />;
}
