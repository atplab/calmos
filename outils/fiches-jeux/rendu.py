"""Peint les fiches de la page Jeux (scenes.js) et écrit shared/ui/fiches-jeux-images.js.
python3 outils/fiches-jeux/rendu.py          toutes les fiches
python3 outils/fiches-jeux/rendu.py quiz     celles-là seulement (les autres images doivent être dans /tmp/fiches-jeux)
Puis node scripts/build-index.js. Nouveau jeu : ajouter S.<id> dans scenes.js (sujet à droite, nom en bas à gauche, étoile en haut à droite)."""
import os
os.makedirs('/tmp/fiches-jeux/out',exist_ok=True)
ICI=os.path.dirname(os.path.abspath(__file__));RACINE=os.path.dirname(os.path.dirname(ICI));os.chdir('/tmp/fiches-jeux')
import sys,io
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':1000,'height':700},device_scale_factor=2)
    pg.goto('file://'+RACINE+'/index.html');pg.wait_for_timeout(3000)
    import re
    src=open(RACINE+'/shared/ui/emojis-svg.js',encoding='utf8').read()
    pg.evaluate('o=>{window.FJEMO=o}',{e:re.search('"'+e+'": \'(.*?)\',?\n',src)[1] for e in '🐚🐡🦀🐬🐙'}) # animaux des cartes Carcaché
    pg.add_script_tag(path=ICI+'/scenes.js')
    ks=sys.argv[1:] or pg.evaluate("Object.keys(FICHES).filter(k=>k[0]!='_')")
    al=pg.evaluate("Object.keys(FICHES).filter(k=>k[0]!='_')")
    for k in ks:
      try:
          pg.evaluate("k=>{document.body.innerHTML='<div id=\"FF\" style=\"position:fixed;left:0;top:0;width:292px;height:203px;z-index:99;overflow:hidden\">'+FICHES[k]()+'</div>'}",k)
          pg.wait_for_timeout(120)
          i=Image.open(io.BytesIO(pg.screenshot(clip=dict(x=0,y=0,width=292,height=203)))).convert('RGB')
          i.save(f'out/{k}.png');i.save(f'out/{k}.webp',quality=74,method=6)
      except Exception as e: print(k,str(e)[:300])
    for k in ks:
        if len(sys.argv)>1 and k not in sys.argv: continue
        pg.evaluate("k=>{FICHES._large(1);document.body.innerHTML='<div style=\"position:fixed;left:0;top:0;width:640px;height:203px;z-index:99;overflow:hidden\">'+FICHES[k]()+'</div>';FICHES._large(0)}",k)
        pg.wait_for_timeout(120)
        Image.open(io.BytesIO(pg.screenshot(clip=dict(x=0,y=0,width=640,height=203)))).convert('RGB').resize((960,305),Image.LANCZOS).save(f'out/{k}_l.webp',quality=66,method=6)

# out/*.webp -> shared/ui/fiches-jeux.js
import base64,os
O='/tmp/fiches-jeux/out/';ids=sorted(f[:-5] for f in os.listdir(O) if f.endswith('.webp'))
nuit={}
import re
L=['/* GÉNÉRÉ par outils/fiches-jeux (scenes.js puis rendu.py) : les fiches peintes de la page Jeux, une image webp par jeu et par catégorie','   (« cat… » = catégorie Bateaux, qui a le même identifiant que son jeu). Ne pas modifier à la main. */','window.FJI = {']
from PIL import Image
for k in ids:
    if k=='demenage' or k.endswith('_l'): continue
    d=open(O+k+'.webp','rb').read()
    im=Image.open(O+k+'.webp').convert('RGB').crop((0,200,12,380)).resize((1,1));c='#%02x%02x%02x'%im.getpixel((0,0))
    L.append(f'  {k}: ["{c}", "data:image/webp;base64,{base64.b64encode(d).decode()}"'+(f', "data:image/webp;base64,{base64.b64encode(open(O+k+"_l.webp","rb").read()).decode()}"' if os.path.exists(O+k+'_l.webp') else '')+'],')
L.append('};')
open(RACINE+'/shared/ui/fiches-jeux-images.js','w').write('\n'.join(L)+'\n')
print(len(ids),os.path.getsize(RACINE+'/shared/ui/fiches-jeux-images.js'))
