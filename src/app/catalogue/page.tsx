import type { Metadata } from 'next';
import { CataloguePage } from '@/components/CataloguePage';
import { scopeFor, scopeMetadata } from '@/lib/scopes';

export const metadata: Metadata = scopeMetadata(scopeFor('catalogue'), 1);

export default function Page() {
  return <CataloguePage scope={scopeFor('catalogue')} />;
}
