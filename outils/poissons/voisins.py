#!/usr/bin/env python3
"""Contrôle « chacun sa place » dans le VRAI aquarium : poissons qui se traversent, qui restent collés, virages, bas de l'écran.
   python3 outils/poissons/voisins.py id1,id2,…   (index.html construit ; sans argument : 14 espèces variées)
   Rapport, avec et sans l'évitement, puis en vue d'ensemble (boutons cachés) : part du temps où une paire se touche, plus long contact,
   vitesse de virage, et le plus bas que va le bas de l'animal (en px sous le bas de l'écran ou des boutons ; négatif = entier)."""
import sys, time, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banc import ouvrir, RAC
ESP = (sys.argv[1] if len(sys.argv) > 1 else "koiciel,raieaur,clown,royal,ange,discus,neon,cardinal,chirurgien,papillon,globe,gourami,platy,tortue").split(",")
VIE = """([n,ev])=>{const A=AQ3,K=A.K,T=K.T,dt=1/60,L=[];Object.values(A.anim).forEach(f=>L.push(f,...(f.banc||[])));
 const C={},V=[];let dur=0,tot=0,lg=0,vm=0,bas=-1e9,qui='',coupe=0,mes=0,qb='';const bx=new T.Box3(),c=new K.V3(),Y=new Map();
 const nav=['.aqfs .aqbar','#nav'].map(q=>document.querySelector(q)).filter(Boolean).map(e=>e.getBoundingClientRect().top),lim=K.ensemble()?innerHeight:Math.min(innerHeight,...nav);
 for(let k=0;k<n;k++){K.G.value+=dt;if(ev)K.ecarter(dt);
  L.forEach(f=>{f.update(dt);A.apresUpdate(f,dt);const q=f.g.rotation.y,o=Y.get(f);if(o!==undefined&&!f.vis){const d=Math.abs(Math.atan2(Math.sin(q-o),Math.cos(q-o)))*60;V.push(d)}Y.set(f,q);K.axe(f)});K.vieUpd(dt,true);
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.vis||b.vis)continue;tot++;const id=i+'-'+j;if(K.presse(a,b)<1){dur++;C[id]=(C[id]||0)+dt;if(C[id]>lg){lg=C[id];qui=a.cid+'/'+b.cid+' '+[a.mode,b.mode,a.busy>0,b.busy>0]}}else C[id]=0}
  if(k%45===0&&k>600)L.forEach(f=>{if(f.vis||f.mange)return;f.g.updateMatrixWorld(true);bx.setFromObject(f.g);const y=A.ecran(c.set(f.g.position.x,bx.min.y,f.g.position.z))[1]-lim;mes++;if(y>0)coupe++;if(y>bas){bas=y;qb=f.cid+' '+[f.mode,f.rest,f.busy>0,f.pause>0]}})}
 V.sort((a,b)=>a-b);return {paires:L.length,contact:(100*dur/tot).toFixed(2)+' %',long:lg.toFixed(1)+' s '+qui,v99:V[Math.floor(V.length*.99)].toFixed(2),v999:V[Math.floor(V.length*.999)].toFixed(2),vmax:V[V.length-1].toFixed(2),bas:Math.round(bas)+' '+qb,coupe:coupe+'/'+mes}}"""
with sync_playwright() as p:
    b, pg = ouvrir(p, ESP, 1); pg.wait_for_timeout(6000)
    pg.evaluate("document.body.classList.remove('dbnu','dbtr','dbfin')"); pg.wait_for_timeout(2500) # le début de l'app cache les boutons
    print("barre", pg.evaluate("[...document.querySelectorAll('.aqfs .aqbar,#nav')].map(e=>getComputedStyle(e).opacity)"))
    def va(nom, ev, n=7200):
        print(nom, pg.evaluate(VIE, [n, ev]), flush=True)
    va("sans évitement", False); va("avec évitement", True)
    pg.screenshot(path="/tmp/normal.png")
    pg.evaluate("AQVUE.basculer?AQVUE.basculer():AQVUE.zoom(1)"); pg.wait_for_timeout(2500)
    va("boutons cachés", True); pg.wait_for_timeout(1500); pg.screenshot(path="/tmp/ensemble.png")
    b.close()
