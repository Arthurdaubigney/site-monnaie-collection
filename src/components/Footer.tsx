import Link from 'next/link';
import { activeCategories, categorieSlug } from '@/lib/data';

export function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <h2>Maison Aureus</h2>
            <p style={{ maxWidth: '46ch', fontSize: '.95rem' }}>
              Cote et valeur des pièces et billets : chaque prix publié renvoie à sa source (résultat de vente ou catalogue).
            </p>
          </div>
          <div>
            <h2>Catalogue</h2>
            <ul>
              {activeCategories().map((c) => (
                <li key={c}><Link href={`/categorie/${categorieSlug(c)}`}>{c}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Le site</h2>
            <ul>
              <li><Link href="/catalogue">Tout le catalogue</Link></li>
              <li><Link href="/estimation">Estimation gratuite</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
        </div>
        <p className="foot-small">
          Les prix de vente sont des constats historiques et les estimations des cotes indicatives : aucune garantie de valeur. Images :
          Wikimedia Commons, licences libres indiquées sur chaque fiche.
        </p>
      </div>
    </footer>
  );
}
