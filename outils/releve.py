#!/usr/bin/env python3
"""Liste les lots d'un relevé Drouot qui ne sont PAS encore au catalogue.

Usage : python3 outils/releve.py chemin/lots-drouot_N.md [--billets] [--sans-lots-multiples]
  --billets               ne garde que les billets
  --sans-lots-multiples   écarte « [Lot de N billets] », « d'après » (œuvres d'artistes), etc.
Sortie : une ligne par lot (numéro Drouot | maison | titre | estimation | millésime).
Règles du site : seuls les lots AVEC estimation chiffrée sont éligibles (pas de mise à prix seule).
"""
import re, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from _commun import charger, lire_releve, estimation

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opts = {a for a in sys.argv[1:] if a.startswith('--')}
lots = lire_releve(args[0])
cat = charger()
deja_id = {e['id'] for e in cat}
deja_url = {e.get('urlSource') for e in cat}
n_deja = n_sans = 0
for k, v in lots.items():
    if 'drouot-' + k in deja_id or v[-1] in deja_url:
        n_deja += 1
        continue
    if not estimation(v[5]):
        n_sans += 1
        continue
    titre = v[2]
    if '--billets' in opts and not re.search(r'\b[Bb]illets?\b|BILLET|[Bb]anknote|[Cc]ertificat d.argent|Réserve fédérale', titre):
        continue
    if '--sans-lots-multiples' in opts and re.search(r'\[Lot|d.après|\(d.après\)|Feuille de', titre):
        continue
    print(f"{k} | {v[3][:14]} | {titre[:110]} | {v[5][:24]} | {v[9][:10]}")
print(f"-- {len(lots)} lots ; {n_deja} déjà au catalogue ; {n_sans} sans estimation chiffrée (écartés)", file=sys.stderr)
