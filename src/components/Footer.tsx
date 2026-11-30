import Link from 'next/link';
import { CATEGORIES } from '@/types/adjudication';
import { categorieSlug } from '@/lib/data';

export function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <h2>Archives Numismatiques</h2>
            <p style={{ maxWidth: '46ch', fontSize: '.95rem' }}>
              Registre indépendant d’adjudications numismatiques : chaque prix publié renvoie à l’archive de vente qui l’atteste.
            </p>
          </div>
          <div>
            <h2>Catalogue</h2>
            <ul>
              {CATEGORIES.map((c) => (
                <li key={c}><Link href={`/categorie/${categorieSlug(c)}`}>{c}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Le site</h2>
            <ul>
              <li><Link href="/archives">Toutes les archives</Link></li>
              <li><Link href="/estimation">Estimation gratuite</Link></li>
              <li><Link href="/methodologie">Sources &amp; méthodologie</Link></li>
            </ul>
          </div>
        </div>
        <p className="foot-small">
          Les prix d’adjudication sont des constats historiques et ne constituent pas une garantie de valeur. Images :
          Wikimedia Commons, licences libres indiquées sur chaque fiche.
        </p>
      </div>
    </footer>
  );
}
