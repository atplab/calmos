import os
from playwright.sync_api import sync_playwright
BOT='''(o)=>{ // joueur simulé : tourne le doigt en rond, réagit après o.reac secondes
 const s=document.querySelector('#pesc');let a=0,sens=1,vu=0,veut=1,t0=performance.now();window.__stop=0;
 const ev=(n,x,y)=>s.dispatchEvent(new PointerEvent(n,{pointerId:7,clientX:x,clientY:y,bubbles:true}));let bas=0;
 const pas=()=>{ if(window.__stop){return} const v=PECUI.voir(),t=performance.now(),dt=(t-t0)/1000;t0=t;
  if(v.etat==='lutte'){ if(!bas){a=0;bas=1;ev('pointerdown',v.G.px+45,v.G.py)} if(v.C.veut!==veut){veut=v.C.veut;vu=t} if(sens!==veut&&t-vu>o.reac*1000)sens=veut; a+=sens*o.tour*6.283*dt; ev('pointermove',v.G.px+45*Math.cos(a),v.G.py+45*Math.sin(a)); }
  else if(bas){bas=0;ev('pointerup',0,0)} requestAnimationFrame(pas)};pas()}'''
def page(p,w,h,touch=True,dpr=1):
    b=p.chromium.launch(); c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=touch); g=c.new_page(); g.errs=[]; g.on('pageerror',lambda e:g.errs.append(str(e)))
    g.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file') else r.abort()); g.goto('file://'+os.path.dirname(os.path.abspath(__file__))+'/index.html'); g.wait_for_selector('.pret',timeout=20000); g.wait_for_timeout(1200); return b,g
