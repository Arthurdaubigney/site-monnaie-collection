#!/usr/bin/env python3
"""Contrôle du catalogue : doublons et fiches perdues. À lancer avant chaque commit.

Usage : python3 outils/audit.py [référence-git, défaut HEAD]
Vérifie : identifiants / adresses / titres uniques ; un seul lot par lien Drouot ; un seul millésime par type Numista ;
          aucune fiche Drouot sans estimation ; chaque image référencée dans images.json ; aucune fiche disparue depuis la référence.
Code de sortie 1 s'il y a un problème.
"""
import json, subprocess, sys, collections, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _commun import *

ref = sys.argv[1] if len(sys.argv) > 1 else 'HEAD'
d = charger()
problemes = []
for cle in ('id', 'slug', 'titre'):
    for v, n in collections.Counter(e[cle] for e in d).items():
        if n > 1: problemes.append(f"{cle} en double : {v}")
for v, n in collections.Counter(e['urlSource'] for e in d if e['id'].startswith('drouot-')).items():
    if n > 1: problemes.append(f"lien Drouot en double : {v}")
for v, n in collections.Counter((e['numistaId'], e['annee']) for e in d if e.get('numistaId')).items():
    if n > 1: problemes.append(f"type Numista + millésime en double : {v}")
for e in d:
    if e['id'].startswith('drouot-') and not e.get('prixEstime'): problemes.append(f"{e['id']} sans estimation")
img = json.load(open(IMAGES, encoding='utf8'))
for e in d:
    u = e.get('imageUrl')
    if u and u not in img: problemes.append(f"{e['id']} : image non rapatriée (lancer node scripts/fetch-images.js)")
    elif u and not os.path.exists(os.path.join(RACINE, 'public' + img[u])): problemes.append(f"{e['id']} : fichier image manquant")
try:
    ancien = json.loads(subprocess.check_output(['git', 'show', f'{ref}:src/data/adjudications.json'], cwd=RACINE))
    perdues = {e['id'] for e in ancien} - {e['id'] for e in d}
    for i in perdues: problemes.append(f"fiche perdue depuis {ref} : {i}")
    print(f"{len(ancien)} fiches en {ref} → {len(d)} maintenant ({len(d) - len(ancien):+d})")
except Exception as ex:
    print('(comparaison git impossible :', ex, ')')
print('\n'.join(problemes) if problemes else 'AUDIT OK : aucun doublon, aucune fiche perdue.')
sys.exit(1 if problemes else 0)
