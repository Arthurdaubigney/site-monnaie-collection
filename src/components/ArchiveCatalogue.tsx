'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, type IndexEntry } from '@/types/adjudication';
import { ArchiveCard } from './ArchiveCard';

const PAGE_SIZE = 24;
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

type Sort = 'pertinence' | 'prix-desc' | 'prix-asc' | 'annee-asc' | 'annee-desc';
interface State { q: string; cat: string; obj: string; pays: string; metal: string; from: string; to: string; sort: Sort; page: number }
const DEFAULT: State = { q: '', cat: '', obj: '', pays: '', metal: '', from: '', to: '', sort: 'pertinence', page: 1 };

function readUrl(initialCat?: string): State {
  const u = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
  return {
    q: u.get('q') ?? '', cat: u.get('cat') ?? initialCat ?? '', obj: u.get('objet') ?? '', pays: u.get('pays') ?? '', metal: u.get('metal') ?? '',
    from: u.get('de') ?? '', to: u.get('a') ?? '', sort: (u.get('tri') as Sort) || 'pertinence', page: Math.max(1, Number(u.get('p')) || 1),
  };
}

export function ArchiveCatalogue({ initial, total, lockedCategory }: { initial: IndexEntry[]; total: number; lockedCategory?: string }) {
  const [index, setIndex] = useState<IndexEntry[] | null>(null);
  const [error, setError] = useState(false);
  const [st, setSt] = useState<State>({ ...DEFAULT, cat: lockedCategory ?? '' });
  const [collapsed, setCollapsed] = useState(true);
  const [debounced, setDebounced] = useState('');
  const top = useRef<HTMLDivElement>(null);
  const hydrated = useRef(false);

  useEffect(() => {
    setSt(readUrl(lockedCategory));
    hydrated.current = true;
    fetch('/search-index.json')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: IndexEntry[]) => setIndex(d))
      .catch(() => setError(true));
  }, [lockedCategory]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(st.q), 120);
    return () => clearTimeout(t);
  }, [st.q]);

  useEffect(() => {
    if (!hydrated.current) return;
    const u = new URLSearchParams();
    if (st.q) u.set('q', st.q);
    if (st.cat && !lockedCategory) u.set('cat', st.cat);
    if (st.obj) u.set('objet', st.obj);
    if (st.pays) u.set('pays', st.pays);
    if (st.metal) u.set('metal', st.metal);
    if (st.from) u.set('de', st.from);
    if (st.to) u.set('a', st.to);
    if (st.sort !== 'pertinence') u.set('tri', st.sort);
    if (st.page > 1) u.set('p', String(st.page));
    const qs = u.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, [st, lockedCategory]);

  const data = index ?? initial;
  const facets = useMemo(() => {
    const pays = new Set<string>(), metal = new Set<string>();
    for (const e of data) { pays.add(e.p); metal.add(e.m); }
    return { pays: [...pays].sort((a, b) => a.localeCompare(b, 'fr')), metal: [...metal].sort((a, b) => a.localeCompare(b, 'fr')) };
  }, [data]);

  const results = useMemo(() => {
    const terms = norm(debounced).split(/\s+/).filter(Boolean);
    const from = Number(st.from) || -Infinity, to = Number(st.to) || Infinity;
    const out = data.filter((e) =>
      (!st.cat || e.c === st.cat) && (!st.obj || (st.obj === 'billets' ? e.m === 'Papier' : e.m !== 'Papier')) && (!st.pays || e.p === st.pays) && (!st.metal || e.m === st.metal) &&
      e.a >= from && e.a <= to && terms.every((t) => e.k.includes(t)));
    const cmp: Record<Sort, (a: IndexEntry, b: IndexEntry) => number> = {
      pertinence: () => 0,
      'prix-desc': (a, b) => b.e - a.e, 'prix-asc': (a, b) => a.e - b.e,
      'annee-asc': (a, b) => a.a - b.a, 'annee-desc': (a, b) => b.a - a.a,
    };
    return st.sort === 'pertinence' ? out : [...out].sort(cmp[st.sort]);
  }, [data, debounced, st.cat, st.obj, st.pays, st.metal, st.from, st.to, st.sort]);

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(st.page, pages);
  const slice = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const set = (patch: Partial<State>) => setSt((s) => ({ ...s, page: 1, ...patch }));
  const go = (p: number) => { setSt((s) => ({ ...s, page: p })); top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  const nums = useMemo(() => {
    const set = new Set([1, pages, page - 1, page, page + 1]);
    return [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  }, [page, pages]);

  return (
    <div className="catalogue" ref={top}>
      <button type="button" className="btn btn--ghost mobile-filter-btn" aria-expanded={!collapsed} onClick={() => setCollapsed((c) => !c)}>
        {collapsed ? 'Afficher la recherche et les filtres' : 'Masquer les filtres'}
      </button>
      <form className="filters" data-collapsed={collapsed} role="search" aria-label="Rechercher dans le catalogue" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="q">Recherche</label>
          <input id="q" className="input" type="search" placeholder="Année, pays, mot-clé…" value={st.q} onChange={(e) => set({ q: e.target.value })} autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="objet">Type d’objet</label>
          <select id="objet" className="select" value={st.obj} onChange={(e) => set({ obj: e.target.value })}>
            <option value="">Pièces et billets</option>
            <option value="pieces">Pièces</option>
            <option value="billets">Billets</option>
          </select>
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
          <label htmlFor="pays">Pays</label>
          <select id="pays" className="select" value={st.pays} onChange={(e) => set({ pays: e.target.value })}>
            <option value="">Tous</option>
            {facets.pays.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="metal">Métal / support</label>
          <select id="metal" className="select" value={st.metal} onChange={(e) => set({ metal: e.target.value })}>
            <option value="">Tous</option>
            {facets.metal.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <fieldset className="field">
          <legend>Période (année)</legend>
          <div className="range">
            <input className="input" inputMode="numeric" aria-label="Année minimale" placeholder="De" value={st.from} onChange={(e) => set({ from: e.target.value.replace(/\D/g, '') })} />
            <input className="input" inputMode="numeric" aria-label="Année maximale" placeholder="À" value={st.to} onChange={(e) => set({ to: e.target.value.replace(/\D/g, '') })} />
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
        <button type="button" className="btn btn--ghost" onClick={() => setSt({ ...DEFAULT, cat: lockedCategory ?? '' })}>Réinitialiser</button>
      </form>

      <div>
        <div className="toolbar">
          <p className="count" role="status" aria-live="polite" style={{ margin: 0 }}>
            <strong>{(index ? results.length : total).toLocaleString('fr-FR')}</strong> fiche{results.length > 1 ? 's' : ''}
            {st.q && index ? <> pour « {st.q} »</> : null}
          </p>
          {error && <p className="muted" style={{ margin: 0 }}>Recherche indisponible : affichage des premières fiches.</p>}
        </div>
        {slice.length ? (
          <div className="grid">
            {slice.map((e, i) => <ArchiveCard key={e.s} e={e} priority={i < 4} />)}
          </div>
        ) : (
          <p className="empty">Aucune fiche ne correspond. Essayez une autre année ou retirez un filtre.</p>
        )}
        {index && pages > 1 && (
          <nav className="pager" aria-label="Pagination">
            <button type="button" disabled={page === 1} onClick={() => go(page - 1)} aria-label="Page précédente">‹</button>
            {nums.map((n, i) => (
              <span key={n} style={{ display: 'contents' }}>
                {i > 0 && n - nums[i - 1] > 1 && <span aria-hidden="true">…</span>}
                <button type="button" aria-current={n === page ? 'page' : undefined} aria-label={`Page ${n}`} onClick={() => go(n)}>{n}</button>
              </span>
            ))}
            <button type="button" disabled={page === pages} onClick={() => go(page + 1)} aria-label="Page suivante">›</button>
          </nav>
        )}
      </div>
    </div>
  );
}
