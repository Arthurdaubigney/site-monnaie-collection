import Link from 'next/link';
import { activeCategories, byCategorie, categorieSlug, eur, getAll, isEstimation, prixAffiche, stats } from '@/lib/data';
import { toIndexEntry } from '@/lib/index-entry';
import { ArchiveCard } from '@/components/ArchiveCard';
import { TallyForm } from '@/components/TallyForm';
import { Thumb } from '@/components/Thumb';
import { EstimationCta } from '@/components/EstimationCta';
import { EstimationTicker, type TickerItem } from '@/components/EstimationTicker';
import { itemListJsonLd, abs, SITE_NAME } from '@/lib/seo';

export default function Home() {
  const all = getAll();
  const s = stats();
  const top = [...all].sort((a, b) => prixAffiche(b) - prixAffiche(a));
  const lead = top.find((a) => a.imageUrl && !isEstimation(a)) ?? top[0]; // plus haute adjudication illustrée par une photographie
  const featured = top.slice(0, 8);
  // Bandeau : estimations de pièces et billets que l'on retrouve couramment à la maison (cotes Numista, avec photo)
  const ticker: TickerItem[] = all
    .filter((a) => isEstimation(a) && a.estimations && a.imageUrl)
    .map((a) => {
      const v = Object.values(a.estimations as Record<string, number>);
      return { slug: a.slug, titre: a.titre.replace(/\s+—\s+\d{4}$/, ''), min: Math.min(...v), max: Math.max(...v), image: a.imageUrl };
    });
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: abs('/'), inLanguage: 'fr-FR' },
    itemListJsonLd('Prix les plus élevés', featured, '/'),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow" data-enter="1">Cote et valeur des monnaies et billets</p>
            <h1 data-enter="2">Ce que valent vraiment <em>vos pièces et billets</em></h1>
            <p className="lead" data-enter="3">
              Chaque fiche affiche la photo, le prix de vente constaté ou l’estimation, la source et le détail technique qui explique ce prix.
            </p>
            <div className="hero-actions" data-enter="3">
              <Link href="/catalogue" className="btn">Consulter le catalogue</Link>
              <TallyForm label="Estimation gratuite" />
            </div>
          </div>
          {lead && (
            <Link href={`/catalogue/${lead.slug}`} className="hero-card card" aria-label={`Voir la fiche : ${lead.titre}`}>
              <div className="figure">
                {lead.imageUrl && <Thumb src={lead.imageUrl} alt={lead.imageAlt ?? lead.titre} title={lead.titre} label={lead.titre.split(/\s+/)[0].slice(0, 6)} priority />}
              </div>
              <div className="meta">
                <div><span className="tag">À la une</span><h3 style={{ marginTop: 6 }}>{lead.titre}</h3></div>
                <span className="price">{eur(prixAffiche(lead))}</span>
              </div>
            </Link>
          )}
        </div>
      </section>

      <EstimationTicker items={ticker} />

      <section className="section">
        <div className="wrap">
          <div className="stats" aria-label="Chiffres du registre">
            <div className="stat"><b>{s.total.toLocaleString('fr-FR')}</b><span>fiches de valeur, toutes sourcées</span></div>
            <div className="stat"><b>{eur(s.max)}</b><span>plus haut prix de vente constaté</span></div>
            <div className="stat"><b>{activeCategories().length}</b><span>familles de collection</span></div>
            <div className="stat"><b>100&nbsp;%</b><span>des prix reliés à une source publique</span></div>
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="wrap">
          <div className="section-head">
            <div><p className="eyebrow">À la une</p><h2>Les plus belles pièces et billets</h2></div>
            <Link href="/catalogue?tri=prix-desc" className="btn btn--ghost">Tout voir</Link>
          </div>
          <div className="grid">{featured.map((a, i) => <ArchiveCard key={a.slug} e={toIndexEntry(a)} priority={i < 4} />)}</div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head"><div><p className="eyebrow">Parcourir</p><h2>Les familles de collection</h2></div></div>
          <div className="grid">
            {activeCategories().map((c) => (
              <Link key={c} href={`/categorie/${categorieSlug(c)}`} className="card">
                <div className="card-body" style={{ padding: 26 }}>
                  <span className="tag">{byCategorie(c).length} fiche{byCategorie(c).length > 1 ? 's' : ''}</span>
                  <h3 style={{ fontSize: '1.3rem' }}>{c}</h3>
                  <p className="muted" style={{ margin: 0 }}>Voir les fiches →</p>
                </div>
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
