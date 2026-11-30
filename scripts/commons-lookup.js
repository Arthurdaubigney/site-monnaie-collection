#!/usr/bin/env node
/**
 * Recherche d'images sur Wikimedia Commons (libres de droit).
 * Usage : node scripts/commons-lookup.js "20 francs Marianne coq" [--n 5] [--width 800]
 * Affiche titre, licence et URL de miniature à copier dans adjudications.json (imageUrl).
 * Toujours vérifier visuellement que l'image correspond EXACTEMENT à la pièce / au billet décrit.
 */
const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf(name); if (i === -1) return def; const v = args[i + 1]; args.splice(i, 2); return v; };
const n = Number(flag('--n', 5));
const width = Number(flag('--width', 800));
const queries = args.filter((a) => !a.startsWith('--'));

async function lookup(q) {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrsearch: q, gsrnamespace: '6', gsrlimit: String(n),
    prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: String(width), iiextmetadatafilter: 'LicenseShortName|Artist',
  }).toString();
  let json;
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'archives-numismatiques-dev/1.0 (catalogue builder)' } });
    const text = await res.text();
    try { json = JSON.parse(text); break; } catch { await new Promise((r) => setTimeout(r, 4000 * (attempt + 1))); }
  }
  if (!json) { console.log(`\n## ${q}\n  (API Commons indisponible)`); return; }
  const pages = Object.values(json.query?.pages ?? {}).sort((a, b) => a.index - b.index);
  console.log(`\n## ${q}`);
  if (!pages.length) console.log('  (aucun résultat)');
  for (const p of pages) {
    const ii = p.imageinfo?.[0];
    console.log(`  - ${p.title} | ${ii?.extmetadata?.LicenseShortName?.value ?? '?'}\n    ${ii?.thumburl ?? ''}`);
  }
}
(async () => { for (const q of queries) { await lookup(q); await new Promise((r) => setTimeout(r, 1500)); } })();
