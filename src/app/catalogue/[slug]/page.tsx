import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GRADES, categorieSlug, getAll, getBySlug, imgSrc, isEstimation, prixAffiche, related } from '@/lib/data';
import { dateFr, eur } from '@/lib/format';
import { toIndexEntry } from '@/lib/index-entry';
import { ArchiveCard } from '@/components/ArchiveCard';
import { Breadcrumbs, type Crumb } from '@/components/Breadcrumbs';
import { CoinImage } from '@/components/CoinImage';
import { EstimationCta } from '@/components/EstimationCta';
import { abs, breadcrumbJsonLd, faqFor, faqJsonLd, productJsonLd } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => getAll().map((a) => ({ slug: a.slug }));

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const a = getBySlug((await params).slug);
  if (!a) return {};
  const est = isEstimation(a);
  const title = a.drouot ? `${a.titre} : estimation et lot vu chez Drouot` : est ? `${a.titre} : valeur et estimation par état` : `${a.titre} : valeur et prix de vente`;
  const description = (
    est
      ? a.drouot
        ? `${a.titre} : lot vu chez ${a.drouot.maison} via Drouot, estimé de ${eur(a.drouot.estimationBasse)} à ${eur(a.drouot.estimationHaute)}. ${a.raisonTechnique}`
        : `${a.titre} : estimation ${eur(prixAffiche(a))} (état ${a.gradeReference?.toUpperCase()}), cote par état de conservation. ${a.raisonTechnique}`
      : `${a.titre} vendu ${eur(prixAffiche(a))}${a.grade ? ` (état ${a.grade})` : ''}. ${a.raisonTechnique}`
  ).slice(0, 158);
  const img = imgSrc(a.imageUrl);
  return {
    title, description,
    alternates: { canonical: `/catalogue/${a.slug}` },
    openGraph: { title, description, type: 'article', url: abs(`/catalogue/${a.slug}`), images: img ? [{ url: img.startsWith('http') ? img : abs(img), alt: a.imageAlt ?? a.titre }] : undefined },
  };
}

export default async function Fiche({ params }: P) {
  const a = getBySlug((await params).slug);
  if (!a) notFound();
  const c = a.caracteristiques;
  const est = isEstimation(a);
  const rel = related(a).map(toIndexEntry);
  const vente = dateFr(a.dateVente);
  const rows: [string, string | null][] = [
    ['Catégorie', a.categorie], ['Pays', a.pays], ['Année', String(a.annee)], ['Métal / support', c.metal],
    ['Poids', c.poids ? `${c.poids.toString().replace('.', ',')} g` : null], ['Diamètre', c.diametre ? `${c.diametre.toString().replace('.', ',')} mm` : null],
    ['Dimensions', c.dimensions ?? null], ['Atelier / émission', c.atelier], ['Référence catalogue', c.reference], ['État (grade)', a.grade ?? null],
    ['Enchérisseurs', a.encherisseurs ? String(a.encherisseurs) : null], ['Estimation avant vente', a.estimation ? eur(a.estimation) : null],
  ];
  const trail: Crumb[] = [
    { name: 'Accueil', href: '/' }, { name: 'Catalogue', href: '/catalogue' },
    { name: a.categorie, href: `/categorie/${categorieSlug(a.categorie)}` }, { name: a.titre, href: `/catalogue/${a.slug}` },
  ];
  return (
    <article className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([productJsonLd(a), faqJsonLd(a), breadcrumbJsonLd(trail.map((t) => ({ name: t.name, path: t.href! })))]) }} />
      <Breadcrumbs trail={trail} />
      <div className="fiche">
        <div className="fiche-fig">
          <div className="frame">
            {a.imageUrl ? (
              <CoinImage url={a.imageUrl} alt={a.imageAlt ?? `${a.titre} — photographie de l’exemplaire`} title={a.titre} sizes="(max-width: 860px) 92vw, 560px" priority />
            ) : <span className="muted">Photographie à venir</span>}
          </div>
          {a.imageCredit && <p className="credit">Image : {a.imagePage ? <a href={a.imagePage} rel="noopener">{a.imageCredit}</a> : a.imageCredit}</p>}
        </div>
        <div>
          <p className="eyebrow">{a.categorie}</p>
          {a.drouot && <p><span className="badge-drouot">Vu chez Drouot</span></p>}
          <h1>{a.titre}<span className="h1-sub">{est ? 'Valeur & Estimation' : 'Valeur & Prix de vente'}</span></h1>
          <div className="verdict">
            <span className="big">{eur(prixAffiche(a))}</span>
            <span>{a.drouot ? `Estimation de la maison de ventes : ${eur(a.drouot.estimationBasse)} à ${eur(a.drouot.estimationHaute)}` : est ? `Estimation catalogue, état ${GRADES[a.gradeReference ?? '']?.split(' ')[0] ?? a.gradeReference}` : `Prix de vente constaté${vente ? ` le ${vente}` : ''}`}</span>
            <small>Source : <a href={a.urlSource} rel="noopener nofollow">{a.sourceAdjudication}</a>{a.lot ? ` — lot ${a.lot}` : ''}</small>
          </div>
          {a.drouot && (
            <aside className="drouot-note" aria-label="Lot vu chez Drouot">
              <p>Lot vu en vente chez {a.drouot.maison} via Drouot, le {dateFr(a.drouot.dateVente)}. Ce lot n’est pas vendu par Cabinet Numismatique.</p>
              <a className="btn btn--bronze" href={a.drouot.lienLot} target="_blank" rel="nofollow noopener noreferrer">Voir sur Drouot</a>
            </aside>
          )}
          {est && a.estimations && (
            <section aria-labelledby="etat-title">
              <h2 id="etat-title" className="h-sm">Cote selon l’état de conservation</h2>
              <table className="grades"><tbody>
                {Object.entries(a.estimations).map(([g, v]) => <tr key={g}><th scope="row">{GRADES[g] ?? g.toUpperCase()}</th><td>{eur(v)}</td></tr>)}
              </tbody></table>
              <p className="credit">Cote indicative du catalogue <a href={a.urlSource} rel="noopener nofollow">Numista</a>, non constatée en vente.</p>
            </section>
          )}
          <section aria-labelledby="why-title">
            <h2 id="why-title" className="h-sm">{est ? 'Ce qu’il faut savoir' : 'Pourquoi ce prix ?'}</h2>
            <p className="why">{a.raisonTechnique}</p>
          </section>
          <section aria-labelledby="spec-title">
            <h2 id="spec-title" className="h-sm">Caractéristiques techniques</h2>
            <table className="spec"><tbody>
              {rows.filter(([, v]) => v).map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
            </tbody></table>
          </section>
          <EstimationCta reference={a.slug} titre={a.titre} />
        </div>
      </div>
      <section className="faq" style={{ maxWidth: 820, paddingBottom: 56 }} aria-labelledby="faq-t">
        <h2 id="faq-t" style={{ marginBottom: 12 }}>Questions fréquentes</h2>
        {faqFor(a).map((x) => <details key={x.q}><summary>{x.q}</summary><p>{x.r}</p></details>)}
      </section>
      {rel.length > 0 && (
        <section style={{ paddingBottom: 72 }} aria-labelledby="rel-t">
          <h2 id="rel-t" style={{ marginBottom: 24 }}>Fiches proches</h2>
          <div className="grid">{rel.map((e) => <ArchiveCard key={e.s} e={e} />)}</div>
        </section>
      )}
    </article>
  );
}
