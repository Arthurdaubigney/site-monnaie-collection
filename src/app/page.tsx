import Link from 'next/link';
import { activeCategories, byCategorie, categorieSlug, getAll, imgSrc, isEstimation, prixAffiche, stats } from '@/lib/data';
import { eur } from '@/lib/format';
import { toIndexEntry } from '@/lib/index-entry';
import { ArchiveCard } from '@/components/ArchiveCard';
import { CoinImage } from '@/components/CoinImage';
import { TallyForm } from '@/components/TallyForm';
import { EstimationCta } from '@/components/EstimationCta';
import { HeroMedia } from '@/components/HeroMedia';
import { EstimationTicker, type TickerItem } from '@/components/EstimationTicker';
import { itemListJsonLd, abs, SITE_NAME } from '@/lib/seo';

export default function Home() {
  const all = getAll();
  const s = stats();
  const top = [...all].sort((a, b) => prixAffiche(b) - prixAffiche(a));
  const lead = top.find((a) => a.imageUrl && !isEstimation(a)) ?? top.find((a) => a.imageUrl) ?? top[0];
  const featured = top.filter((a) => a.slug !== lead.slug).slice(0, 8);

  // Bandeau : pièces et billets courants ou faciles à reconnaître qui valent pourtant un peu d'argent (cotes Numista, avec photo).
  // Sélection éditoriale (ordre voulu, billets mêlés aux pièces), une seule liste dans la page.
  const TICKER_PICKS = [
    '50-francs-le-verrier', '50-francs-hercule-1978', '10-francs-berlioz', '1-franc-semeuse-argent-1916', '100-francs-corneille', '5-francs-hercule-de-dupre',
    '20-francs-bayard', '5-francs-napoleon-iii-tete-nue-1856', '50-francs-racine', '10-deutsche-mark-argent-750-ans-de-berlin', '20-francs-debussy', '1-dollar-morgan',
    '500-francs-chateaubriand', '2-francs-ceres-iiie', '50-francs-quentin', '5-cents-buffalo', '10-francs-coq-marianne-1906', 'billet-20-deutsche-mark-allemagne-1948',
    '50-francs-ceres-type-1933', '1-cent-indian-head', '20-francs-travail-et-science', '5-francs-louis-philippe', '100-francs-sully', '2-euros-commemorative-finlande',
    '50-nouveaux-francs-henri-iv', '1-yen-argent-meiji-japon-1904', '20-francs-napoleon-iii-tete-nue-1859', 'billet-de-100-000-milliards-de-dollars-zimbabwe', 'billet-de-10-000-francs-bonaparte', '20-francs-coq', '10-francs-hercule-argent-1967', '100-francs-pantheon', '5-francs-semeuse-argent-1960', '2-francs-semeuse-argent-1920', 'billet-de-500-francs-pascal-1987', '1-dollar-argent-peace-dollar-1922', 'billet-de-5-francs-pasteur-1967', '25-cents-argent-standing-liberty-quarter-2e-type-1929', 'billet-de-100-francs-cezanne-1997', '500-lire-argent-caravelles-italie-1964',
  ];
  const find = (k: string) => all.find((a) => a.slug.startsWith(k) && isEstimation(a) && a.estimations && a.imageUrl);
  const ticker: TickerItem[] = TICKER_PICKS.map(find)
    .filter((a): a is NonNullable<typeof a> => !!a)
    .map((a) => {
      const v = Object.values(a.estimations as Record<string, number>);
      return { slug: a.slug, titre: a.titre.replace(/\s+—\s+\d{4}$/, ''), min: Math.min(...v), max: Math.max(...v), image: imgSrc(a.imageUrl) };
    });

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: abs('/'), inLanguage: 'fr-FR' },
    itemListJsonLd('Pièces et billets les mieux valorisés', featured, '/'),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="hero">
        <HeroMedia />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow" data-enter="1">Cote et valeur des monnaies et billets</p>
            <h1 data-enter="2">Ce que valent vraiment <em>vos pièces et billets</em></h1>
            <p className="lead" data-enter="3">
              Chaque fiche affiche la photo, le prix de vente constaté ou l’estimation, la source et le détail technique qui explique ce prix.
            </p>
            <div className="hero-actions" data-enter="3">
              <TallyForm label="Estimation gratuite" />
              <Link href="/catalogue" className="btn btn--ghost">Consulter le catalogue</Link>
            </div>
            <ul className="hero-proof" data-enter="3">
              <li>Gratuite et confidentielle</li>
              <li>Prix reliés à leur source</li>
              <li>Réponse personnalisée</li>
            </ul>
          </div>
          {lead && (
            <Link href={`/catalogue/${lead.slug}`} className="hero-card card" aria-label={`Voir la fiche : ${lead.titre}`}>
              <div className="figure">
                <CoinImage url={lead.imageUrl} alt={lead.imageAlt ?? lead.titre} title={lead.titre} sizes="(max-width: 860px) 90vw, 480px" priority />
              </div>
              <div className="meta">
                <div><span className="tag">À la une</span><h2 className="card-title">{lead.titre}</h2></div>
                <span className="price">{eur(prixAffiche(lead))}</span>
              </div>
            </Link>
          )}
        </div>
      </section>

      <EstimationTicker items={ticker} />

      <section className="section" aria-label="Chiffres du catalogue">
        <div className="wrap">
          <div className="stats">
            <div className="stat"><b>{s.total.toLocaleString('fr-FR')}</b><span>fiches de valeur, toutes sourcées</span></div>
            <div className="stat"><b>{eur(s.max)}</b><span>plus haut prix de vente constaté</span></div>
            <div className="stat"><b>{activeCategories().length}</b><span>familles de collection</span></div>
            <div className="stat"><b>100&nbsp;%</b><span>des prix reliés à une source publique</span></div>
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="une-title">
        <div className="wrap">
          <div className="section-head">
            <div><p className="eyebrow">À la une</p><h2 id="une-title">Les plus belles pièces et billets</h2></div>
            <Link href="/catalogue?tri=prix-desc" className="btn btn--ghost">Tout voir</Link>
          </div>
          <div className="grid">{featured.map((a) => <ArchiveCard key={a.slug} e={toIndexEntry(a)} />)}</div>
        </div>
      </section>

      <section className="section" aria-labelledby="familles-title">
        <div className="wrap">
          <div className="section-head"><div><p className="eyebrow">Parcourir</p><h2 id="familles-title">Les familles de collection</h2></div></div>
          <div className="grid">
            <Link href="/pieces" className="card">
              <div className="card-body family"><span className="tag">{all.filter((a) => a.caracteristiques.metal !== 'Papier').length} fiches</span><h3>Pièces</h3><p className="muted">Pièces de France et du monde, anciennes et récentes →</p></div>
            </Link>
            <Link href="/billets" className="card">
              <div className="card-body family"><span className="tag">{all.filter((a) => a.caracteristiques.metal === 'Papier').length} fiches</span><h3>Billets</h3><p className="muted">Billets de France et du monde →</p></div>
            </Link>
            {activeCategories().map((c) => (
              <Link key={c} href={`/categorie/${categorieSlug(c)}`} className="card">
                <div className="card-body family"><span className="tag">{byCategorie(c).length} fiche{byCategorie(c).length > 1 ? 's' : ''}</span><h3>{c}</h3><p className="muted">Voir les fiches →</p></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="wrap" style={{ maxWidth: 820 }}><EstimationCta /></div>
      </section>
    </>
  );
}
