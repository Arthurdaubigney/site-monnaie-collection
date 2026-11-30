import Link from 'next/link';
import { activeCategories, byCategorie, categorieSlug, eur, getAll, isEstimation, prixAffiche, stats } from '@/lib/data';
import { toIndexEntry } from '@/lib/index-entry';
import { ArchiveCard } from '@/components/ArchiveCard';
import { TallyForm } from '@/components/TallyForm';
import { EstimationCta } from '@/components/EstimationCta';
import { itemListJsonLd, abs, SITE_NAME } from '@/lib/seo';

export default function Home() {
  const all = getAll();
  const s = stats();
  const top = [...all].sort((a, b) => prixAffiche(b) - prixAffiche(a));
  const lead = top.find((a) => a.imageUrl && !isEstimation(a)) ?? top[0]; // plus haute adjudication illustrée par une photographie
  const featured = top.slice(0, 8);
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: abs('/'), inLanguage: 'fr-FR' },
    itemListJsonLd('Adjudications numismatiques les plus élevées', featured, '/'),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow" data-enter="1">Registre d’adjudications numismatiques</p>
            <h1 data-enter="2">Ce que valent vraiment <em>vos pièces et billets</em>, prouvé par les ventes aux enchères</h1>
            <p className="lead" data-enter="3">
              Chaque fiche affiche la photo de l’exemplaire, le prix réellement atteint en vente, l’archive qui l’atteste et le détail technique qui explique ce prix.
            </p>
            <div className="hero-actions" data-enter="3">
              <Link href="/archives" className="btn">Consulter les archives</Link>
              <TallyForm label="Estimation gratuite" />
            </div>
          </div>
          {lead && (
            <Link href={`/archives/${lead.slug}`} className="hero-card card" aria-label={`Voir la fiche : ${lead.titre}`}>
              <div className="figure">
                {lead.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lead.imageUrl} alt={lead.imageAlt ?? lead.titre} title={lead.titre} width={640} height={480} loading="eager" />
                )}
              </div>
              <div className="meta">
                <div><span className="tag">Adjudication à la une</span><h3 style={{ marginTop: 6 }}>{lead.titre}</h3></div>
                <span className="price">{eur(prixAffiche(lead))}</span>
              </div>
            </Link>
          )}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="stats" aria-label="Chiffres du registre">
            <div className="stat"><b>{s.total.toLocaleString('fr-FR')}</b><span>fiches : adjudications et estimations sourcées</span></div>
            <div className="stat"><b>{eur(s.max)}</b><span>plus haute adjudication du registre</span></div>
            <div className="stat"><b>{activeCategories().length}</b><span>familles de collection</span></div>
            <div className="stat"><b>100&nbsp;%</b><span>des prix reliés à une source publique</span></div>
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="wrap">
          <div className="section-head">
            <div><p className="eyebrow">À la une</p><h2>Les plus belles adjudications</h2></div>
            <Link href="/archives?tri=prix-desc" className="btn btn--ghost">Tout voir</Link>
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
                  <span className="tag">{byCategorie(c).length} archive{byCategorie(c).length > 1 ? 's' : ''}</span>
                  <h3 style={{ fontSize: '1.3rem' }}>{c}</h3>
                  <p className="muted" style={{ margin: 0 }}>Voir les adjudications →</p>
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
