#!/usr/bin/env node
/**
 * Génère public/search-index.json (version allégée du catalogue pour la recherche instantanée).
 * Lancé automatiquement avant `npm run build` / `npm run dev` et après chaque import.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const cardImage = (u) => (u ? u.replace(/\/960px-/, '/500px-') : null);
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function build() {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'src/data/adjudications.json'), 'utf8'));
  const index = data.map((a) => ({
    s: a.slug, t: a.titre, c: a.categorie, p: a.pays, a: a.annee, e: a.type === 'estimation' ? a.prixEstime : a.prixAdjudication, ...(a.type === 'estimation' ? { y: 'e' } : {}), i: cardImage(a.imageUrl),
    m: a.caracteristiques.metal, g: a.grade || null,
    k: norm([a.titre, a.pays, a.annee, a.caracteristiques.metal, a.caracteristiques.reference, a.categorie, a.grade || ''].join(' ')),
  }));
  fs.mkdirSync(path.join(root, 'public'), { recursive: true });
  fs.writeFileSync(path.join(root, 'public/search-index.json'), JSON.stringify(index));
  console.log(`search-index.json : ${index.length} entrées`);
}

module.exports = { build };
if (require.main === module) build();
