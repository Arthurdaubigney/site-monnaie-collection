#!/usr/bin/env node
/**
 * Génère public/search-index.json (version allégée du catalogue pour la recherche instantanée).
 * Lancé automatiquement avant `npm run build` / `npm run dev` et après chaque import.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function bucket(g) {
  const x = String(g).toLowerCase().replace(/[^a-z]/g, '');
  if (['g', 'vg', 'f', 'b', 'tbm'].includes(x)) return 'use';
  if (x === 'vf') return 'tb';
  if (x === 'xf') return 'ttb';
  if (x === 'au') return 'sup';
  if (x === 'unc') return 'neuf';
  if (/neuf|spl|fdc|unc|bu|prneuf/.test(x)) return 'neuf';
  if (/^sup/.test(x)) return 'sup';
  if (/^ttb/.test(x)) return 'ttb';
  if (/^tb/.test(x)) return 'tb';
  return null;
}

function build() {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data/adjudications.json'), 'utf8'));
  const mp = path.join(root, 'src/data/images.json');
  const manifest = fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp, 'utf8')) : {};
  const index = data.map((a) => {
    const est = a.type === 'estimation';
    const grades = est && a.estimations ? Object.keys(a.estimations) : a.grade ? [a.grade] : [];
    return {
      s: a.slug, t: a.titre, c: a.categorie, p: a.pays, a: a.annee, e: est ? a.prixEstime : a.prixAdjudication, ...(est ? { y: 'e' } : {}),
      ...(a.drouot ? { d: 1 } : {}), i: a.imageUrl ? manifest[a.imageUrl] || a.imageUrl : null, m: a.caracteristiques.metal, g: a.grade || null,
      eg: [...new Set(grades.map(bucket).filter(Boolean))],
      k: norm([a.titre, a.pays, a.annee, a.caracteristiques.metal, a.caracteristiques.reference, a.categorie, a.grade || ''].join(' ')),
    };
  });
  fs.mkdirSync(path.join(root, 'public'), { recursive: true });
  fs.writeFileSync(path.join(root, 'public/search-index.json'), JSON.stringify(index));
  console.log(`search-index.json : ${index.length} entrées`);
}

module.exports = { build };
if (require.main === module) build();
