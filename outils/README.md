# Outils du catalogue (sauvegardés dans le dépôt)

Ces scripts servent à ajouter des fiches **sans jamais créer de doublon ni perdre de fiche**. Ils ne touchent pas au site tant qu'on ne lance pas `ajout_drouot.py` sans `--test`. Python 3 uniquement, aucune dépendance.

| Outil | Rôle |
|---|---|
| `releve.py` | Lit un relevé Drouot (`lots-drouot_N.md`) et liste les lots **pas encore au catalogue** et **avec estimation chiffrée**. Options : `--billets`, `--sans-lots-multiples`. |
| `ajout_drouot.py` | Crée les fiches « Vu chez Drouot » à partir d'un fichier de spécification JSON (voir `exemple_spec.json`). `--test` vérifie sans écrire. Refuse : lot déjà au catalogue, lot sans estimation (mise à prix seule), photo sans crédit connu, titre déjà utilisé. |
| `audit.py` | Contrôle final : identifiants, adresses, titres, liens Drouot et (type Numista, millésime) uniques ; images présentes ; **aucune fiche disparue** par rapport à `HEAD`. |
| `credits_commons.json` | Cache des crédits (auteur, licence, adresses) des 737 photos Wikimedia Commons déjà utilisées. Pour une nouvelle photo, ajouter un bloc `commons` dans la spec après avoir **lu la page du fichier sur Commons** (auteur et licence). |
| `_commun.py` | Fonctions partagées (lecture du relevé, estimation, slug, écriture du catalogue). |

## Procédure pour un nouveau relevé
1. `python3 outils/releve.py chemin/lots-drouot_N.md --billets --sans-lots-multiples` → lots candidats.
2. Pour chaque lot retenu : trouver une photo libre exacte sur Wikimedia Commons (même type ; même millésime de préférence, sinon `"photo": "autre_annee"`). Jamais de photo Drouot. Photo d'un autre type = refus.
3. Écrire la spec (copier `exemple_spec.json`), puis `python3 outils/ajout_drouot.py spec.json --test`, puis sans `--test`.
4. `node scripts/fetch-images.js` → `npm run validate` → `node scripts/build-index.js` → `npm run build`.
5. `python3 outils/audit.py` doit afficher **AUDIT OK**. Regarder les nouvelles photos. Commit + push (`main` et la branche de travail).

## Règles du site à respecter
Descriptions rédigées avec nos mots ; photo libre créditée ; badge/notice « Vu chez Drouot » (générés par le site) ; seuls les lots avec estimation ; aucune année ni prix inventés ; une photo Numista doit être du millésime exact pour une pièce. Ne pas contourner un blocage (quota Numista, limites Wikimedia).
