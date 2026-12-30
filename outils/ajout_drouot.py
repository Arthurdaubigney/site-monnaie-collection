#!/usr/bin/env python3
"""Ajoute au catalogue des fiches « Vu chez Drouot » à partir d'un fichier de spécification JSON.

Usage : python3 outils/ajout_drouot.py outils/exemple_spec.json [--test]
  --test : vérifie tout et affiche le résultat SANS écrire dans le catalogue.

Ensuite : node scripts/fetch-images.js  →  npm run validate  →  node scripts/build-index.js  →  npm run build
          python3 outils/audit.py   (doublons, fiches perdues)

Ce que l'outil fait respecter (règles du site) :
  - le lot doit exister dans le relevé et ne pas être déjà au catalogue (id et lien Drouot) ;
  - estimation chiffrée obligatoire (une mise à prix seule est refusée) ;
  - une photo Commons avec crédit connu (cache credits_commons.json ou bloc « commons » de la spec) ;
  - titre et adresse (slug) uniques ;
  - aucune photo Drouot, aucune année inventée.
"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _commun import *

NOTES_PHOTO = {
    'meme_annee': "La photographie montre le même type de {objet}, de même millésime.",
    'autre_annee': "La photographie montre un exemplaire du même type de {objet}, de millésime différent.",
}

args = [a for a in sys.argv[1:] if not a.startswith('--')]
test = '--test' in sys.argv
spec = json.load(open(args[0], encoding='utf8'))
lots = lire_releve(spec['releve'])
credits = json.load(open(CREDITS, encoding='utf8')) if os.path.exists(CREDITS) else {}
for nom, c in spec.get('commons', {}).items():
    credits[nom] = {'url': c['url'], 'page': c['page'], 'credit': f"{c['auteur']} — {c['licence']} (Wikimedia Commons)"}

cat = charger()
ids = {e['id'] for e in cat}
urls = {e.get('urlSource') for e in cat}
slugs = {e['slug'] for e in cat}
titres = {e['titre'] for e in cat}
nouvelles = []
for s in spec['lots']:
    k = s['lot']
    assert k in lots, f"{k} : lot absent du relevé"
    c = lots[k]
    assert 'drouot-' + k not in ids and c[-1] not in urls, f"{k} : DÉJÀ au catalogue (doublon)"
    est = estimation(c[5])
    assert est, f"{k} : pas d'estimation chiffrée ({c[5]!r}) — lot refusé"
    bas, haut = est
    img = s['image']
    assert img in credits, f"{k} : crédit de la photo « {img} » inconnu (voir README)"
    cr = credits[img]
    d = re.search(r'(\d\d)/(\d\d)/(\d{4})', c[4]); assert d, f"{k} : date de vente illisible"
    date = f"{d.group(3)}-{d.group(2)}-{d.group(1)}"
    maison = c[3]
    papier = s.get('metal', 'Papier') == 'Papier'
    objet = 'billet' if papier else 'pièce'
    note = NOTES_PHOTO.get(s['photo'], s['photo']).format(objet=objet)
    grade = c[6] if c[6] not in ('non indiqué', '', '—') and len(c[6]) < 40 else None
    prix = f"{bas}\u00a0€" if bas == haut else f"{bas}\u00a0€ à {haut}\u00a0€"  # espace insécable avant « € », comme sur le site
    txt = s['texte'].rstrip() + ('' if grade else " Le catalogue ne précise pas l'état de conservation.") + ' ' + note
    if 'MAP' in c[5]:
        txt += " La mise à prix annoncée est reprise dans l'estimation."
    txt += f" Estimation de la maison de ventes : {prix}."
    titre = s['titre']
    assert titre not in titres, f"{k} : titre déjà utilisé « {titre} » — ajouter (lot N°) pour distinguer"
    slug = slugifier(titre)[:70].rstrip('-') + '-drouot-' + k  # le numéro de lot complet figure toujours dans l'adresse
    assert slug not in slugs, f"{k} : slug déjà utilisé"
    categorie = s.get('categorie') or (('Billets de France' if s['pays'] == 'France' else 'Billets du monde') if papier else ('Pièces de France' if s['pays'] == 'France' else 'Pièces du monde'))
    f = {
        'id': 'drouot-' + k, 'slug': slug, 'titre': titre, 'categorie': categorie, 'pays': s['pays'], 'annee': s['annee'],
        'type': 'estimation', 'prixEstime': bas,
        'sourceAdjudication': f"Drouot — {maison}, vente du {date_fr(date)}, lot {c[1]}",
        'urlSource': c[-1], 'dateVente': date, 'lot': c[1],
    }
    if grade:
        f['grade'] = grade
    f.update({
        'raisonTechnique': txt, 'imageUrl': cr['url'], 'imagePage': cr['page'], 'imageCredit': cr['credit'],
        'imageAlt': f"{titre} : photographie du type de pièce décrit",
        'caracteristiques': {'metal': s.get('metal', 'Papier'), 'poids': s.get('poids'), 'diametre': s.get('diametre'),
                             'dimensions': s.get('dimensions'), 'atelier': s.get('atelier'), 'reference': s.get('reference')},
        'verification': 'verifie',
        'drouot': {'maison': maison, 'dateVente': date, 'lienLot': c[-1], 'numeroLot': c[1], 'estimationBasse': bas, 'estimationHaute': haut},
    })
    ids.add(f['id']); urls.add(c[-1]); slugs.add(slug); titres.add(titre)
    nouvelles.append(f)
    print(f"+ {titre} | {prix} | photo : {img}")

if test:
    print(f"[test] {len(nouvelles)} fiche(s) valides, rien écrit.")
else:
    sauver(cat + nouvelles)
    print(f"{len(nouvelles)} fiche(s) ajoutée(s) → {len(cat) + len(nouvelles)} au total. Étapes suivantes : voir l'en-tête du script.")
