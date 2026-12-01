import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import { HeroVideo } from './HeroVideo';

const exists = (f: string) => fs.existsSync(path.join(process.cwd(), 'public', f));

/**
 * Fond du hero : le poster (image optimisée, prioritaire) s'affiche immédiatement et porte le LCP ;
 * la vidéo n'est chargée qu'ensuite, et seulement si `public/video/hero.mp4|webm` existe (voir `npm run video`).
 */
export function HeroMedia() {
  const mp4 = exists('video/hero.mp4');
  const webm = exists('video/hero.webm');
  return (
    <div className="hero-media" aria-hidden="true">
      <Image src="/hero/poster.webp" alt="" fill priority sizes="100vw" className="hero-poster" quality={70} />
      {(mp4 || webm) && <HeroVideo mp4={mp4 ? '/video/hero.mp4' : undefined} webm={webm ? '/video/hero.webm' : undefined} />}
    </div>
  );
}
