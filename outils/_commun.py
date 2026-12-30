"""Fonctions partagées par les outils du catalogue (Python 3, sans dépendance)."""
import json, re, os, unicodedata, urllib.parse

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DONNEES = os.environ.get('OUTILS_DONNEES') or os.path.join(RACINE, 'src/data/adjudications.json')
IMAGES = os.path.join(RACINE, 'src/data/images.json')
CREDITS = os.path.join(os.path.dirname(__file__), 'credits_commons.json')
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']


def charger():
    with open(DONNEES, encoding='utf8') as f:
        return json.load(f)


def sauver(d):
    # Même mise en forme que le fichier d'origine : indentation 2, UTF-8, saut de ligne final.
    with open(DONNEES, 'w', encoding='utf8') as f:
        f.write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')


def slugifier(s):
    s = unicodedata.normalize('NFD', str(s))
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower().replace('&', ' et ')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:90]


def date_fr(iso):
    a, m, j = iso.split('-')
    return ('1er' if int(j) == 1 else str(int(j))) + ' ' + MOIS[int(m) - 1] + ' ' + a


def nom_fichier_commons(page):
    """URL de page Commons → 'Nom du fichier.jpg' (espaces)."""
    return urllib.parse.unquote(page.split('File:', 1)[1]).replace('_', ' ')


def lire_releve(chemin):
    """Relevé Drouot (tableau markdown) → {numéro de lot Drouot: [colonnes]}.
    Colonnes : 0 #, 1 lot, 2 titre, 3 maison, 4 date, 5 estimation, 6 état, 7 poids, 8 diamètre, 9 millésime, 10 pays, 11 url."""
    texte = open(chemin, encoding='utf8').read()
    lignes = {}
    for bloc in re.split(r'\n(?=\| \d+ \|)', texte):
        m = re.search(r'/l/(\d+)', bloc)
        if m:
            lignes[m.group(1)] = [c.strip() for c in bloc.replace('\n', ' ').split('|')[1:-1]]
    return lignes


def estimation(texte):
    """'Est. 140 - 240 € ...' → (bas, haut) ou None si pas d'estimation (mise à prix seule, « aucune »…)."""
    t = texte.split('/')[0].split(',')[0] if texte.startswith('Est') else None
    if not t or 'MAP' in t:
        return None
    nombres = [int(x.replace(' ', '').replace('\u202f', '')) for x in re.findall(r'\d[\d \u202f]*\d|\d', t.replace('€', ''))]
    return (nombres[0], nombres[-1]) if nombres else None
