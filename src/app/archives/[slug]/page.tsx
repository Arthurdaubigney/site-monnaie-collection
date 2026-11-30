import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GRADES, dateFr, eur, getAll, getBySlug, categorieSlug, isEstimation, prixAffiche, related } from '@/lib/data';
import { toIndexEntry } from '@/lib/index-entry';
import { ArchiveCard } from '@/components/ArchiveCard';
import { EstimationCta } from '@/components/EstimationCta';
import { abs, breadcrumbJsonLd, faqFor, faqJsonLd, productJsonLd } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => getAll().map((a) => ({ slug: a.slug }));

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const a = getBySlug((await params).slug);
  if (!a) return {};
  const title = `${a.titre} : valeur & adjudication`;
  const description = (isEstimation(a) ? `${a.titre} : estimation ${eur(prixAffiche(a))} (état ${a.gradeReference?.toUpperCase()}). ${a.raisonTechnique}` : `${a.titre} adjugé ${eur(prixAffiche(a))}${a.grade ? ` (état ${a.grade})` : ''}. ${a.raisonTechnique}`).slice(0, 158);
  return {
    title, description,
    alternates: { canonical: `/archives/${a.slug}` },
    openGraph: { title, description, type: 'article', url: abs(`/archives/${a.slug}`), images: a.imageUrl ? [{ url: a.imageUrl, alt: a.imageAlt ?? a.titre }] : undefined },
  };
}

export default async function Fiche({ params }: P) {
  const a = getBySlug((await params).slug);
  if (!a) notFound();
  const c = a.caracteristiques;
  const rel = related(a).map(toIndexEntry);
  const vente = dateFr(a.dateVente);
  const est = isEstimation(a);
  const rows: [string, string | null][] = [
    ['Catégorie', a.categorie], ['Pays', a.pays], ['Année', String(a.annee)], ['Métal / support', c.metal],
    ['Poids', c.poids ? `${c.poids.toString().replace('.', ',')} g` : null], ['Diamètre', c.diametre ? `${c.diametre.toString().replace('.', ',')} mm` : null],
    ['Dimensions', c.dimensions ?? null], ['Atelier / émission', c.atelier], ['Référence catalogue', c.reference], ['État (grade)', a.grade ?? null],
    ['Enchérisseurs', a.encherisseurs ? String(a.encherisseurs) : null], ['Estimation avant vente', a.estimation ? eur(a.estimation) : null],
  ];
  const trail = [{ name: 'Accueil', path: '/' }, { name: 'Archives', path: '/archives' }, { name: a.titre, path: `/archives/${a.slug}` }];
  return (
    <article className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([productJsonLd(a), faqJsonLd(a), breadcrumbJsonLd(trail)]) }} />
      <nav className="crumbs" aria-label="Fil d’Ariane">
        <ol>
          <li><Link href="/">Accueil</Link></li>
          <li><Link href="/archives">Archives</Link></li>
          <li><Link href={`/categorie/${categorieSlug(a.categorie)}`}>{a.categorie}</Link></li>
        </ol>
      </nav>
      <div className="fiche">
        <div className="fiche-fig">
          <div className="frame">
            {a.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={a.imageUrl} alt={a.imageAlt ?? `${a.titre} — photographie de l’exemplaire`} title={a.titre} width={800} height={800} loading="eager" />
            ) : <span className="muted">Photographie à venir</span>}
          </div>
          {a.imageCredit && <p className="credit">Image : {a.imagePage ? <a href={a.imagePage} rel="noopener">{a.imageCredit}</a> : a.imageCredit}</p>}
        </div>
        <div>
          <p className="eyebrow">{a.categorie}</p>
          <h1>{a.titre}<span className="h1-sub">{est ? 'Valeur & Estimation' : 'Valeur & Adjudication'}</span></h1>
          <div className="verdict">
            <span className="big">{eur(prixAffiche(a))}</span>
            <span>{est ? `Estimation catalogue, état ${GRADES[a.gradeReference ?? '']?.split(' ')[0] ?? a.gradeReference}` : `Prix d’adjudication constaté${vente ? ` le ${vente}` : ''}`}</span>
            <small>Source : <a href={a.urlSource} rel="noopener nofollow">{a.sourceAdjudication}</a>{a.lot ? ` — lot ${a.lot}` : ''}</small>
          </div>
          {est && a.estimations && (
            <>
              <h2 style={{ fontSize: '1.2rem', marginTop: 28 }}>Estimation selon l’état</h2>
              <table className="grades"><tbody>
                {Object.entries(a.estimations).map(([g, v]) => <tr key={g}><th scope="row">{GRADES[g] ?? g.toUpperCase()}</th><td>{eur(v)}</td></tr>)}
              </tbody></table>
              <p className="credit">Cote indicative du catalogue <a href={a.urlSource} rel="noopener nofollow">Numista</a>, non constatée en vente.</p>
            </>
          )}
          <h2 style={{ fontSize: '1.2rem', marginTop: 28 }}>{est ? 'Ce qu’il faut savoir' : 'Pourquoi ce prix ?'}</h2>
          <p className="why">{a.raisonTechnique}</p>
          <h2 style={{ fontSize: '1.2rem' }}>Caractéristiques</h2>
          <table className="spec"><tbody>
            {rows.filter(([, v]) => v).map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
          </tbody></table>
          <EstimationCta reference={a.slug} titre={a.titre} />
        </div>
      </div>
      <section className="faq" style={{ maxWidth: 820, paddingBottom: 56 }} aria-labelledby="faq-t">
        <h2 id="faq-t" style={{ marginBottom: 12 }}>Questions fréquentes</h2>
        {faqFor(a).map((x) => <details key={x.q}><summary>{x.q}</summary><p>{x.r}</p></details>)}
      </section>
      {rel.length > 0 && (
        <section style={{ paddingBottom: 72 }} aria-labelledby="rel-t">
          <h2 id="rel-t" style={{ marginBottom: 24 }}>Archives proches</h2>
          <div className="grid">{rel.map((e) => <ArchiveCard key={e.s} e={e} />)}</div>
        </section>
      )}
    </article>
  );
}
