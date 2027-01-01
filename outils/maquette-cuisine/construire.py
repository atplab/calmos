import json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open('donnees.json'))
o={'f':[{k:f[k] for k in('id','n','r','svg')} for f in d['f']],'z':d['z'],'ok':d['zok'],'no':d['zno'],'k':d['k']}
p=open('page.html').read()
for k,v in {'outils':open('outils.js').read(),'donnees':'const DONNEES='+json.dumps(o,ensure_ascii=False).replace('</','<\\/').replace('},{"id"','},\n{"id"')+';','decor':open('decor-cuisine.js').read(),'jeu':open('jeu-cuisine.js').read()}.items(): p=p.replace('/*@%s*/'%k,v)
open('index.html','w').write(p); print(len(p))
