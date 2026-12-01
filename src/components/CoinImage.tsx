import Image from 'next/image';
import { imgSrc } from '@/lib/data';

/** Photo optimisée (AVIF/WebP via next/image), dans un cadre à ratio fixe : aucun décalage de mise en page. */
export function CoinImage({ url, alt, title, sizes, priority = false }: { url: string | null; alt: string; title?: string; sizes: string; priority?: boolean }) {
  const src = imgSrc(url);
  if (!src) return null;
  return <Image src={src} alt={alt} title={title} fill sizes={sizes} priority={priority} className="cover" />;
}
