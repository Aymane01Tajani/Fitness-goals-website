"""Génère la version réduite de Font Awesome 6.5.1 utilisée par le site.

Le site ne charge que les icônes qu'il utilise (environ 12 Ko au lieu de 376 Ko).
Après avoir ajouté une nouvelle icône (classe « fa-... ») dans une page ou un
script, relancer depuis la racine du site :

    pip install fonttools brotli        (une seule fois)
    python outils/generer-icones.py

Sortie : Assets/fonts/icones/{icones.css, fa-solid-900.woff2, fa-brands-400.woff2}
Le dossier « outils » n'est pas mis en ligne (voir .assetsignore).
"""
import glob
import io
import os
import re
import urllib.request

from fontTools import subset

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CDN = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/'
CACHE = os.path.join(SITE, 'outils', '.cache-fontawesome')
DEST = os.path.join(SITE, 'Assets', 'fonts', 'icones')

# 0. Fichiers Font Awesome d'origine (téléchargés une fois, gardés en cache)
os.makedirs(CACHE, exist_ok=True)
for nom, chemin in {'all.min.css': 'css/all.min.css',
                    'fa-solid-900.woff2': 'webfonts/fa-solid-900.woff2',
                    'fa-brands-400.woff2': 'webfonts/fa-brands-400.woff2'}.items():
    if not os.path.exists(os.path.join(CACHE, nom)):
        urllib.request.urlretrieve(CDN + chemin, os.path.join(CACHE, nom))

css = io.open(os.path.join(CACHE, 'all.min.css'), encoding='utf-8').read()
entete = re.match(r'/\*!.*?\*/', css, re.S).group(0)
css = css[len(entete):]

# 1. Classes fa-* utilisées par le site (pages HTML + scripts)
utilisees = set()
for f in glob.glob(os.path.join(SITE, '*.html')) + glob.glob(os.path.join(SITE, '*.js')):
    utilisees |= set(re.findall(r'\bfa-[a-z0-9-]+', io.open(f, encoding='utf-8').read()))
BASE = {'fa', 'fas', 'fab', 'fa-solid', 'fa-brands', 'fa-classic'}
autorisees = utilisees | BASE


def regles(texte):
    """Découpe du CSS en règles de premier niveau."""
    out, depth, start = [], 0, 0
    for i, c in enumerate(texte):
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                out.append(texte[start:i + 1])
                start = i + 1
    return out


def garder_selecteurs(sel):
    """Garde les sélecteurs dont toutes les classes .fa* sont utilisées."""
    gardes = []
    for s in sel.split(','):
        classes = set(re.findall(r'\.(fa[a-z0-9-]*)', s))
        if classes and classes <= autorisees:
            gardes.append(s)
        elif not classes and s.strip() in (':root', ':host'):
            gardes.append(s)
    return ','.join(gardes)


# 2. Règles CSS utiles uniquement
sortie, codes = [], set()
for r in regles(css):
    tete, corps = r.split('{', 1)
    tete = tete.strip()
    if tete.startswith('@font-face'):
        continue  # remplacés plus bas par les fichiers réduits
    if tete.startswith('@keyframes'):
        if tete.split()[1] == 'fa-spin':
            sortie.append(r)
        continue
    if tete.startswith('@media'):
        internes = []
        for ri in regles(corps[:-1]):
            t, c = ri.split('{', 1)
            g = garder_selecteurs(t)
            if g:
                internes.append(g + '{' + c)
        if internes:
            sortie.append(tete + '{' + ''.join(internes) + '}')
        continue
    g = garder_selecteurs(tete)
    if g:
        sortie.append(g + '{' + corps)
        for code in re.findall(r'content:"\\([0-9a-f]+)"', corps):
            codes.add(int(code, 16))

# Icônes posées directement en CSS (ex. content: '\f04b' dans style.css)
for f in glob.glob(os.path.join(SITE, '*.css')) + glob.glob(os.path.join(SITE, '*.html')):
    for code in re.findall(r"content:\s*['\"]\\(f[0-9a-f]{3})['\"]", io.open(f, encoding='utf-8').read()):
        codes.add(int(code, 16))

# 3. Polices réduites aux seuls glyphes utilisés
os.makedirs(DEST, exist_ok=True)
for nom in ('fa-solid-900', 'fa-brands-400'):
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.notdef_outline = True
    police = subset.load_font(os.path.join(CACHE, nom + '.woff2'), opts)
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=codes)
    sub.subset(police)
    subset.save_font(police, os.path.join(DEST, nom + '.woff2'), opts)

faces = ('@font-face{font-family:"Font Awesome 6 Free";font-style:normal;font-weight:900;'
         'font-display:block;src:url(fa-solid-900.woff2) format("woff2")}'
         '@font-face{font-family:"Font Awesome 6 Brands";font-style:normal;font-weight:400;'
         'font-display:block;src:url(fa-brands-400.woff2) format("woff2")}')
note = ('/* Version réduite générée pour le site : uniquement les icônes utilisées.\n'
        '   Ne pas modifier à la main : après avoir ajouté une icône, lancer\n'
        '   « python outils/generer-icones.py » à la racine du site. */\n')
io.open(os.path.join(DEST, 'icones.css'), 'w', encoding='utf-8', newline='\n').write(
    entete + '\n' + note + faces + ''.join(sortie) + '\n')

texte = ''.join(sortie)
inconnues = sorted(c for c in utilisees - BASE if not re.search(r'\.' + re.escape(c) + r'[:,{]', texte))
print(f'{len(utilisees - BASE)} classes fa-* utilisées, {len(codes)} glyphes gardés')
if inconnues:
    print('ATTENTION, classes sans icône correspondante :', ', '.join(inconnues))
for f in sorted(os.listdir(DEST)):
    print(f'  {f} : {os.path.getsize(os.path.join(DEST, f)) / 1024:.1f} Ko')
