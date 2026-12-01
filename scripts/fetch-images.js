#!/usr/bin/env node
/**
 * Rapatrie les images Wikimedia Commons du catalogue dans public/img/ (performances, SEO, aucune dépendance externe au rendu).
 * Écrit src/data/images.json : { "<imageUrl Commons>": "/img/<fichier>" }. Les images déjà présentes sont ignorées.
 * Usage : node scripts/fetch-images.js
 * Les crédits (auteur, licence) restent affichés sur chaque fiche via imageCredit / imagePage.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data/adjudications.json'), 'utf8'));
const outDir = path.join(root, 'public/img');
const manifestPath = path.join(root, 'src/data/images.json');
fs.mkdirSync(outDir, { recursive: true });
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function download(url, file) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'cabinet-numismatique-build/1.0 (catalogue images)' } });
    if (res.ok && /^image\//.test(res.headers.get('content-type') || '')) {
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      return true;
    }
    await sleep(8000 * (attempt + 1));
  }
  return false;
}

(async () => {
  const urls = [...new Set(data.map((a) => a.imageUrl).filter(Boolean))];
  let ok = 0, ko = 0;
  for (const url of urls) {
    const base = decodeURIComponent(url.split('/').pop()).replace(/^\d+px-/, '');
    const ext = (path.extname(base) || '.jpg').toLowerCase();
    const name = base.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/(^-|-$)/g, '').toLowerCase().slice(0, 80) + ext;
    const file = path.join(outDir, name);
    if (manifest[url] && fs.existsSync(file)) { ok++; continue; }
    if (fs.existsSync(file) || (await download(url, file))) { manifest[url] = `/img/${name}`; ok++; console.log('ok', name); }
    else { ko++; console.log('échec', url); }
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
    await sleep(2500);
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`${ok} image(s) locale(s), ${ko} échec(s)`);
})();
