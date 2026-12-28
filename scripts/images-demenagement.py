# Images du déménagement : python3 scripts/images-demenagement.py <dossier des originaux> [nom…]
# Pour chaque <nom>.webp ou .png des originaux : demenage/<nom>.avif et .webp ; murs, sols et fonds de la boutique : aussi « -c », le milieu
# seul (1408 px sur 2534, à partir de 564 : MUR, games/demenagement/images.js). Ensuite : node scripts/build-index.js. Demande Pillow 11.3+.
import os, sys
from PIL import Image
S, D = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'demenage')
for f in sorted(os.listdir(S)):
    n, e = os.path.splitext(f)
    if e not in ('.webp', '.png') or (sys.argv[2:] and n not in sys.argv[2:]): continue
    i = Image.open(os.path.join(S, f)); i = i if i.mode in ('RGB', 'RGBA') else i.convert('RGBA')
    v = n.endswith('-v'); decor = not v and n.startswith(('z-mur', 'z-sol', 'piece', 'fond', 'quartier', 'ta-', 'fa-', 'r-piece', 'r-mur', 'r-place', 'r-quartier', 'r-soir', 't-piece', 't-mur', 't-place', 't-quartier', 't-soir', 't-sale', 'e-piece', 'e-mur', 'e-place', 'e-quartier', 'e-soir', 'port-'))
    L = [(n, i)] + ([(n + '-c', i.crop((564, 0, 1972, i.height)))] if not v and n.startswith(('z-mur', 'z-sol', 'fond-')) else [])
    for m, x in L:
        x.save(f'{D}/{m}.avif', quality=(43 if n.startswith(('r-', 't-', 'e-', 'port-')) else 47) if decor else 60, speed=3, subsampling='4:2:0')
        x.save(f'{D}/{m}.webp', quality=80, method=6)
    print(n)
