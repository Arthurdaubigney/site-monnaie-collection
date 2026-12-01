'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, type IndexEntry } from '@/types/adjudication';
import { ArchiveCard } from './ArchiveCard';

const PAGE_SIZE = 24;
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const GRADES = [
  { id: 'use', label: 'Usé / abîmé' },
  { id: 'tb', label: 'TB (très beau)' },
  { id: 'ttb', label: 'TTB (très très beau)' },
  { id: 'sup', label: 'SUP (superbe)' },
  { id: 'neuf', label: 'SPL / Neuf' },
];

type Sort = 'pertinence' | 'prix-desc' | 'prix-asc' | 'annee-asc' | 'annee-desc';
interface State { q: string; cat: string; pays: string; metal: string; etat: string; from: string; to: string; pmin: string; pmax: string; sort: Sort; page: number }
const DEFAULT: State = { q: '', cat: '', pays: '', metal: '', etat: '', from: '', to: '', pmin: '', pmax: '', sort: 'pertinence', page: 1 };

function readUrl(): State {
  const u = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
  return {
    q: u.get('q') ?? '', cat: u.get('cat') ?? '', pays: u.get('pays') ?? '', metal: u.get('metal') ?? '', etat: u.get('etat') ?? '',
    from: u.get('de') ?? '', to: u.get('a') ?? '', pmin: u.get('pmin') ?? '', pmax: u.get('pmax') ?? '',
    sort: (u.get('tri') as Sort) || 'pertinence', page: Math.max(1, Number(u.get('p')) || 1),
  };
}

interface Props {
  /** Fiches de la page courante, rendues côté serveur (lisibles sans JavaScript). */
  initial: IndexEntry[];
  total: number;
  page: number;
  pages: number;
  basePath: string;
  lockedCategory?: string;
  lockedObject?: 'pieces' | 'billets';
}

/**
 * Catalogue : la page courante est rendue côté serveur avec une pagination en vrais liens (`/catalogue/page/2`).
 * Dès qu'un filtre ou une recherche est utilisé, le JavaScript prend le relais avec l'index complet.
 */
export function ArchiveCatalogue({ initial, total, page: ssrPage, pages: ssrPages, basePath, lockedCategory, lockedObject }: Props) {
  const [index, setIndex] = useState<IndexEntry[] | null>(null);
  const [error, setError] = useState(false);
  const [st, setSt] = useState<State>({ ...DEFAULT, cat: lockedCategory ?? '' });
  const [collapsed, setCollapsed] = useState(true);
  const [debounced, setDebounced] = useState('');
  const top = useRef<HTMLDivElement>(null);
  const hydrated = useRef(false);

  const loadIndex = () => {
    if (index || error) return;
    fetch('/search-index.json')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: IndexEntry[]) => setIndex(d))
      .catch(() => setError(true));
  };

  useEffect(() => {
    const s = readUrl();
    const hasFilter = Object.entries(s).some(([k, v]) => k !== 'page' && v !== '' && v !== 'pertinence');
    setSt({ ...s, cat: lockedCategory ?? s.cat });
    setDebounced(s.q);
    hydrated.current = true;
    if (hasFilter) loadIndex();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lockedCategory, lockedObject]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(st.q), 120);
    return () => clearTimeout(t);
  }, [st.q]);

  const active = st.q !== '' || (!lockedCategory && st.cat !== '') || st.pays !== '' || st.metal !== '' || st.etat !== '' || st.from !== '' || st.to !== '' || st.pmin !== '' || st.pmax !== '' || st.sort !== 'pertinence';

  useEffect(() => {
    if (!hydrated.current) return;
    const u = new URLSearchParams();
    if (st.q) u.set('q', st.q);
    if (st.cat && !lockedCategory) u.set('cat', st.cat);
    if (st.pays) u.set('pays', st.pays);
    if (st.metal) u.set('metal', st.metal);
    if (st.etat) u.set('etat', st.etat);
    if (st.from) u.set('de', st.from);
    if (st.to) u.set('a', st.to);
    if (st.pmin) u.set('pmin', st.pmin);
    if (st.pmax) u.set('pmax', st.pmax);
    if (st.sort !== 'pertinence') u.set('tri', st.sort);
    if (active && st.page > 1) u.set('p', String(st.page));
    const qs = u.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, [st, lockedCategory, active]);

  const scope = (e: IndexEntry) => (!lockedObject ? true : lockedObject === 'billets' ? e.m === 'Papier' : e.m !== 'Papier');
  const data = useMemo(() => (index ? index.filter(scope) : initial), [index, initial, lockedObject]); // eslint-disable-line react-hooks/exhaustive-deps
  const facets = useMemo(() => {
    const pays = new Set<string>(), metal = new Set<string>();
    for (const e of data) { pays.add(e.p); metal.add(e.m); }
    return { pays: [...pays].sort((a, b) => a.localeCompare(b, 'fr')), metal: [...metal].sort((a, b) => a.localeCompare(b, 'fr')) };
  }, [data]);

  const results = useMemo(() => {
    const terms = norm(debounced).split(/\s+/).filter(Boolean);
    const from = Number(st.from) || -Infinity, to = Number(st.to) || Infinity;
    const pmin = Number(st.pmin) || 0, pmax = Number(st.pmax) || Infinity;
    const out = data.filter((e) =>
      (!st.cat || e.c === st.cat) && (!st.pays || e.p === st.pays) && (!st.metal || e.m === st.metal) &&
      (!st.etat || (e.eg ?? []).includes(st.etat)) && e.a >= from && e.a <= to && e.e >= pmin && e.e <= pmax && terms.every((t) => e.k.includes(t)));
    const cmp: Record<Sort, (a: IndexEntry, b: IndexEntry) => number> = {
      pertinence: () => 0,
      'prix-desc': (a, b) => b.e - a.e, 'prix-asc': (a, b) => a.e - b.e,
      'annee-asc': (a, b) => a.a - b.a, 'annee-desc': (a, b) => b.a - a.a,
    };
    return st.sort === 'pertinence' ? out : [...out].sort(cmp[st.sort]);
  }, [data, debounced, st.cat, st.pays, st.metal, st.etat, st.from, st.to, st.pmin, st.pmax, st.sort]);

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(st.page, pages);
  const slice = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const set = (patch: Partial<State>) => { loadIndex(); setSt((s) => ({ ...s, page: 1, ...patch })); };
  const go = (p: number) => { setSt((s) => ({ ...s, page: p })); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const reset = () => setSt({ ...DEFAULT, cat: lockedCategory ?? '' });

  const nums = (cur: number, all: number) => [...new Set([1, all, cur - 1, cur, cur + 1])].filter((n) => n >= 1 && n <= all).sort((a, b) => a - b);
  const href = (n: number) => (n === 1 ? basePath : `${basePath}/page/${n}`);

  const showClient = active && index !== null;
  const shown = showClient ? slice : initial;
  const count = showClient ? results.length : total;

  return (
    <div className="catalogue" ref={top}>
      <button type="button" className="btn btn--ghost mobile-filter-btn" aria-expanded={!collapsed} onClick={() => setCollapsed((c) => !c)}>
        {collapsed ? 'Rechercher et filtrer' : 'Masquer la recherche'}
      </button>
      <form className="filters" data-collapsed={collapsed} role="search" aria-label="Rechercher dans le catalogue" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="q">Recherche</label>
          <input id="q" className="input" type="search" placeholder="Année, pays, mot-clé…" value={st.q} onChange={(e) => set({ q: e.target.value })} autoComplete="off" />
        </div>
        {!lockedCategory && (
          <div className="field">
            <label htmlFor="cat">Catégorie</label>
            <select id="cat" className="select" value={st.cat} onChange={(e) => set({ cat: e.target.value })}>
              <option value="">Toutes</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="metal">Métal / support</label>
          <select id="metal" className="select" value={st.metal} onChange={(e) => set({ metal: e.target.value })} onFocus={loadIndex}>
            <option value="">Tous</option>
            {facets.metal.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="etat">État de conservation</label>
          <select id="etat" className="select" value={st.etat} onChange={(e) => set({ etat: e.target.value })}>
            <option value="">Tous</option>
            {GRADES.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pays">Pays</label>
          <select id="pays" className="select" value={st.pays} onChange={(e) => set({ pays: e.target.value })} onFocus={loadIndex}>
            <option value="">Tous</option>
            {facets.pays.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <fieldset className="field">
          <legend>Période (année)</legend>
          <div className="range">
            <input className="input" inputMode="numeric" aria-label="Année minimale" placeholder="De" value={st.from} onChange={(e) => set({ from: e.target.value.replace(/\D/g, '') })} />
            <input className="input" inputMode="numeric" aria-label="Année maximale" placeholder="À" value={st.to} onChange={(e) => set({ to: e.target.value.replace(/\D/g, '') })} />
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Prix (€)</legend>
          <div className="range">
            <input className="input" inputMode="numeric" aria-label="Prix minimal en euros" placeholder="Min" value={st.pmin} onChange={(e) => set({ pmin: e.target.value.replace(/\D/g, '') })} />
            <input className="input" inputMode="numeric" aria-label="Prix maximal en euros" placeholder="Max" value={st.pmax} onChange={(e) => set({ pmax: e.target.value.replace(/\D/g, '') })} />
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="tri">Trier par</label>
          <select id="tri" className="select" value={st.sort} onChange={(e) => set({ sort: e.target.value as Sort })}>
            <option value="pertinence">Pertinence</option>
            <option value="prix-desc">Prix décroissant</option>
            <option value="prix-asc">Prix croissant</option>
            <option value="annee-asc">Année croissante</option>
            <option value="annee-desc">Année décroissante</option>
          </select>
        </div>
        <button type="button" className="btn btn--ghost" onClick={reset}>Réinitialiser</button>
      </form>

      <div>
        <div className="toolbar">
          <p className="count" role="status" aria-live="polite" style={{ margin: 0 }}>
            <strong>{count.toLocaleString('fr-FR')}</strong> fiche{count > 1 ? 's' : ''}
            {st.q && showClient ? <> pour « {st.q} »</> : null}
          </p>
          {error && <p className="muted" style={{ margin: 0 }}>Recherche indisponible : affichage de la page courante.</p>}
          {active && !showClient && !error && <p className="muted" style={{ margin: 0 }}>Chargement…</p>}
        </div>
        {shown.length ? (
          <div className="grid">{shown.map((e) => <ArchiveCard key={e.s} e={e} />)}</div>
        ) : (
          <p className="empty">Aucune fiche ne correspond. Essayez une autre année ou retirez un filtre.</p>
        )}

        {showClient && pages > 1 && (
          <nav className="pager" aria-label="Pagination des résultats">
            <button type="button" disabled={page === 1} onClick={() => go(page - 1)} aria-label="Page précédente">‹</button>
            {nums(page, pages).map((n, i, arr) => (
              <span key={n} style={{ display: 'contents' }}>
                {i > 0 && n - arr[i - 1] > 1 && <span aria-hidden="true">…</span>}
                <button type="button" aria-current={n === page ? 'page' : undefined} aria-label={`Page ${n}`} onClick={() => go(n)}>{n}</button>
              </span>
            ))}
            <button type="button" disabled={page === pages} onClick={() => go(page + 1)} aria-label="Page suivante">›</button>
          </nav>
        )}
        {!showClient && ssrPages > 1 && (
          <nav className="pager" aria-label="Pagination du catalogue">
            {ssrPage > 1 && <Link className="pager-link" href={href(ssrPage - 1)} rel="prev" aria-label="Page précédente">‹</Link>}
            {nums(ssrPage, ssrPages).map((n, i, arr) => (
              <span key={n} style={{ display: 'contents' }}>
                {i > 0 && n - arr[i - 1] > 1 && <span aria-hidden="true">…</span>}
                <Link className="pager-link" href={href(n)} aria-current={n === ssrPage ? 'page' : undefined} aria-label={`Page ${n}`}>{n}</Link>
              </span>
            ))}
            {ssrPage < ssrPages && <Link className="pager-link" href={href(ssrPage + 1)} rel="next" aria-label="Page suivante">›</Link>}
          </nav>
        )}
      </div>
    </div>
  );
}
