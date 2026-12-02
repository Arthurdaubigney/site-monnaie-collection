#!/usr/bin/env node
/**
 * Import massif CSV / JSON → src/data/adjudications.json
 *
 *   npm run import -- chemin/export.csv            (fusionne : mise à jour par slug/id, ajout des nouveautés)
 *   npm run import -- export.json --replace        (remplace tout le catalogue)
 *   npm run import -- export.csv --dry-run         (valide et affiche le bilan sans écrire)
 *   npm run validate                               (valide le catalogue actuel)
 *
 * CSV : séparateur « , » ou « ; » détecté automatiquement, UTF-8, guillemets "…" acceptés.
 * Colonnes (en-têtes, ordre libre ; les colonnes marquées * sont obligatoires) :
 *   titre*, categorie*, pays*, annee*, prixAdjudication*, sourceAdjudication*, urlSource*, raisonTechnique*, metal*, reference*,
 *   id, slug, estimation, dateVente (AAAA-MM-JJ), lot, grade, encherisseurs,
 *   imageUrl, imageCredit, imagePage, imageAlt, poids, diametre, dimensions, atelier
 * JSON : tableau d'objets au schéma de src/types/adjudication.ts (ou aux colonnes plates ci-dessus).
 *
 * Règle d'or : aucune ligne n'est acceptée sans prix d'adjudication numérique ET lien public vers l'archive.
 */
const fs = require('fs');
const path = require('path');
const { build } = require('./build-index');

const root = path.resolve(__dirname, '..');
const DATA = path.join(root, 'src/data/adjudications.json');
const CATEGORIES = ['Pièces Françaises', 'Billets Français', 'Monnaies & Billets de Voyage', 'Euros Rares', 'Or & Argent'];

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const file = args.find((a) => !a.startsWith('--'));

const slugify = (s) =>
  String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 90);
const num = (v) => {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(String(v).replace(/\s| /g, '').replace('€', '').replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
};
const str = (v) => (v === undefined || v === null || String(v).trim() === '' ? null : String(v).trim());

function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/, 1)[0];
  const delim = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== '')) rows.push(row);
  const [head, ...body] = rows;
  const keys = head.map((h) => h.trim());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ''])));
}

/** Accepte le schéma imbriqué (JSON) ou plat (CSV). */
function normalise(r) {
  const c = r.caracteristiques || {};
  return {
    id: str(r.id),
    slug: str(r.slug),
    titre: str(r.titre),
    categorie: str(r.categorie),
    pays: str(r.pays),
    annee: num(r.annee),
    prixAdjudication: num(r.prixAdjudication),
    estimation: num(r.estimation),
    sourceAdjudication: str(r.sourceAdjudication),
    urlSource: str(r.urlSource),
    dateVente: str(r.dateVente),
    lot: str(r.lot),
    grade: str(r.grade),
    encherisseurs: num(r.encherisseurs),
    raisonTechnique: str(r.raisonTechnique),
    imageUrl: str(r.imageUrl),
    imageCredit: str(r.imageCredit),
    imagePage: str(r.imagePage),
    imageAlt: str(r.imageAlt),
    caracteristiques: {
      metal: str(c.metal ?? r.metal),
      poids: num(c.poids ?? r.poids),
      diametre: num(c.diametre ?? r.diametre),
      dimensions: str(c.dimensions ?? r.dimensions),
      atelier: str(c.atelier ?? r.atelier),
      reference: str(c.reference ?? r.reference),
    },
    verification: 'verifie',
    ...(r.drouot ? { drouot: r.drouot } : {}),
    ...(r.type === 'estimation' ? { type: 'estimation', prixEstime: num(r.prixEstime), gradeReference: str(r.gradeReference), numistaId: num(r.numistaId), estimations: typeof r.estimations === 'string' ? JSON.parse(r.estimations) : r.estimations ?? null } : {}),
  };
}

function validate(a, line) {
  const e = [];
  for (const k of ['titre', 'categorie', 'pays', 'sourceAdjudication', 'urlSource', 'raisonTechnique']) if (!a[k]) e.push(`« ${k} » manquant`);
  if (!a.caracteristiques.metal) e.push('« metal » manquant');
  if (!a.caracteristiques.reference) e.push('« reference » manquante');
  if (a.categorie && !CATEGORIES.includes(a.categorie)) e.push(`catégorie inconnue « ${a.categorie} » (attendu : ${CATEGORIES.join(' | ')})`);
  if (!Number.isInteger(a.annee)) e.push('« annee » invalide');
  if (a.type === 'estimation') {
    if (!(a.prixEstime > 0) || (!a.estimations && !a.drouot)) e.push('estimation : « prixEstime » et « estimations » (par grade) obligatoires');
    if (a.drouot && !/^https:\/\/(www\.)?drouot\.com\//.test(a.drouot.lienLot || '')) e.push('drouot.lienLot doit pointer vers drouot.com');
  } else if (!(a.prixAdjudication > 0)) e.push('« prixAdjudication » absent ou non numérique — aucune estimation inventée n’est acceptée');
  if (a.urlSource && !/^https?:\/\//.test(a.urlSource)) e.push('« urlSource » doit être une URL http(s)');
  if (!a.imageUrl) e.push('« imageUrl » manquante : une fiche n’est publiée qu’avec prix vérifié ET photographie');
  if (a.imageUrl && !/^https:\/\/((upload|thumb|commons)\.wikimedia\.org|images\.metmuseum\.org)\//.test(a.imageUrl))
    e.push('« imageUrl » : seules les images Wikimedia Commons / libres sont acceptées');
  if (a.dateVente && !/^\d{4}-\d{2}-\d{2}$/.test(a.dateVente)) e.push('« dateVente » doit être au format AAAA-MM-JJ');
  return e.map((m) => `ligne ${line} : ${m}`);
}

function main() {
  const existing = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, 'utf8')) : [];
  let incoming = [];
  if (flags.has('--validate-only') && !file) incoming = existing.map((a) => ({ ...a }));
  else {
    if (!file) { console.error('Usage : npm run import -- <fichier.csv|json> [--replace] [--dry-run]'); process.exit(1); }
    const text = fs.readFileSync(path.resolve(file), 'utf8');
    incoming = /\.json$/i.test(file) ? JSON.parse(text) : parseCsv(text);
    if (!Array.isArray(incoming)) { console.error('Le JSON doit être un tableau.'); process.exit(1); }
  }

  const errors = [], ok = [];
  incoming.forEach((r, i) => {
    const a = normalise(r);
    const errs = validate(a, i + 2);
    if (errs.length) errors.push(...errs);
    else ok.push(a);
  });

  const map = new Map(flags.has('--replace') || flags.has('--validate-only') ? [] : existing.map((a) => [a.slug, a]));
  const ids = new Set();
  let added = 0, updated = 0;
  for (const a of ok) {
    a.slug = a.slug ? slugify(a.slug) : slugify(`${a.titre}-${a.annee}-${a.lot || a.grade || a.prixAdjudication}`);
    a.id = a.id || `adj-${a.slug}`;
    if (!a.imageAlt) a.imageAlt = `${a.titre} — photographie de la pièce ou du billet`;
    if (map.has(a.slug)) updated++; else added++;
    map.set(a.slug, Object.fromEntries(Object.entries(a).filter(([, v]) => v !== null)));
  }
  for (const a of map.values()) { if (ids.has(a.id)) errors.push(`id en double : ${a.id}`); ids.add(a.id); }

  console.log(`${incoming.length} ligne(s) lue(s) — ${ok.length} valide(s), ${errors.length} erreur(s) ; +${added} ajout(s), ${updated} mise(s) à jour.`);
  if (errors.length) { console.error('\n' + errors.slice(0, 50).join('\n') + (errors.length > 50 ? `\n… et ${errors.length - 50} autres` : '')); }
  if (flags.has('--validate-only') || flags.has('--dry-run')) process.exit(errors.length ? 1 : 0);
  if (errors.length && !flags.has('--force')) { console.error('\nImport annulé (corrigez les erreurs ou utilisez --force pour ignorer les lignes invalides).'); process.exit(1); }

  const out = [...map.values()].sort((a, b) => a.titre.localeCompare(b.titre, 'fr') || a.annee - b.annee);
  fs.writeFileSync(DATA, JSON.stringify(out, null, 2) + '\n');
  console.log(`Catalogue écrit : ${out.length} références → src/data/adjudications.json`);
  build();
}
main();
