# Cabinet Numismatique

Plateforme Next.js (App Router, TypeScript, SSG) d'archives d'adjudications numismatiques.
Une page SEO par référence (`/archives/[slug]`), recherche instantanée, filtres, tri, pagination.

## Démarrage

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_SITE_URL et NEXT_PUBLIC_TALLY_FORM_ID
npm run dev
npm run build && npm start
```

## Données

- Catalogue : `src/data/adjudications.json` (schéma : `src/types/adjudication.ts`).
- Index de recherche : `public/search-index.json`, régénéré avant `dev`/`build` (`npm run index`).
- **Règle** : aucun prix sans archive publique (`urlSource`) ; pas d'estimation inventée.

### Import massif CSV / JSON

```bash
npm run import -- export.csv --dry-run   # validation seule
npm run import -- export.csv             # fusion par slug/id
npm run import -- export.json --replace  # remplace le catalogue
npm run validate                          # valide le catalogue actuel
```

Colonnes CSV : voir l'en-tête de `scripts/import-data.js`. Images : Wikimedia Commons uniquement
(`npm run commons -- "20 francs Marianne coq"` pour trouver une URL de miniature).

## Jeu de données initial

31 références issues des archives publiques e-auctions de cgb.fr (clôtures 2018 à 2024). Chaque lot a été
recoupé (numéro de lot et prix identiques à la liste de vente) ; prix hors frais acheteur.
Deux types de fiches : **adjudications** (archives cgb.fr) et **estimations** (cote indicative du catalogue Numista, par état de conservation, clairement distinguées). Seules les références avec prix vérifié ET photographie Wikimedia Commons du **type** décrit sont publiées.

## Tally

Créez un formulaire Tally avec un champ caché `reference`, puis renseignez `NEXT_PUBLIC_TALLY_FORM_ID`.
`TallyForm.tsx` fournit la modale (header, accueil, chaque fiche).

## Alimenter le catalogue

Remplir `data/import-template.csv` (une ligne par lot : prix, lien de l'archive et photographie obligatoires), puis `npm run import -- data/mon-export.csv --dry-run`.

## Images et SEO

`npm run images` (scripts/fetch-images.js) rapatrie les photos Commons dans `public/img/` ; elles sont servies en AVIF/WebP par `next/image`.
Définir `NEXT_PUBLIC_SITE_URL` (domaine final) pour les canonical, le sitemap et les données structurées.
