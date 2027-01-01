import json,os
ICI=os.path.dirname(os.path.abspath(__file__)); os.chdir(ICI)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('file://'+os.path.abspath(ICI+'/../../index.html'),wait_until='domcontentloaded'); pg.wait_for_timeout(5000)
    d=pg.evaluate('''()=>({f:PEF.filter(f=>f.wd===4).map(f=>({id:f.id,n:f.n,r:f.r,x:f.x,nw:f.nw,svg:fishSVG(f)})),z:qzGuy0(""),zok:qzGuy0("ok"),zno:qzGuy0("no"),zj:window.ZJ?ZJ.h(qzGuy0(""),{sans:"ami effet main"}):"",k:PECSVG,roll:String(peRoll)})''')
    json.dump(d,open('donnees.json','w'),ensure_ascii=False)
    b.close()
