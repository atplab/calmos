#!/usr/bin/env python3
"""Contrôle du mouvement des poissons au lavis dans le VRAI aquarium : sauts (« téléportations ») et virages brusques.
   python3 outils/poissons/mouvement.py id1,id2,…   (index.html construit)
   Fait vivre chaque espèce 10 min à 60 images par seconde, avec des touchers, des repas et des visites coupés n'importe quand.
   Rapport : plus grand pas de place et d'angle en une image, nombre de sauts (0 attendu), vitesse de virage."""
import sys, time, os
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banc import ouvrir
ESP = sys.argv[1].split(",")
VIE = """([i,n])=>{const f=AQ3.anim[i],K=AQ3.K,dt=1/60,R=[];let p=null,q=null,pm=0,am=0,sp=0,sa=0,ou={};const no=(k)=>(ou[k]=(ou[k]||0)+1);
 let ev='';window.G0=window.G0||0;
 for(let k=0;k<n;k++){const u=Math.random();
  if(u<.0022){AQ3.toucher(f);ev='toucher'}else if(u<.0029){K.visite(f,'Un pas après l’autre.');ev='visite'}else if(u<.0032&&f.vis){K.finVis(f);ev='finVis'}else if(u<.0037){f.pause=0;f.mange=0;K.pickT(f);f.boost=1;ev='cible'}
  K.G.value+=dt;f.update(dt);f.g.updateMatrixWorld();AQ3.apresUpdate(f,dt);
  const P=f.g.position.clone(),Q=f.g.quaternion.clone();
  if(p){const d=P.distanceTo(p),a=Q.angleTo(q);pm=Math.max(pm,d);am=Math.max(am,a);R.push(a*60);
   if(d>.075){sp++;no('place/'+ev+(f.vis?'/'+f.vis.ph:'')+(f.mode?'/'+f.mode:''))}if(a>.16){sa++;no('angle/'+ev+(f.vis?'/'+f.vis.ph:'')+(f.mode?'/'+f.mode:''))}}
  p=P;q=Q}
 R.sort((a,b)=>a-b);return {pm,am,sp,sa,ou,v99:R[Math.floor(R.length*.99)],v999:R[Math.floor(R.length*.999)]}}"""
with sync_playwright() as p:
    b, pg = ouvrir(p, ESP)
    for i in ESP:
        T = dict(pm=0, am=0, sp=0, sa=0, v99=0, v999=0, ou={})
        for lot in range(10):
            if lot % 3 == 1: pg.evaluate("i=>AQ3.nourrir([i],[])", i)
            r = pg.evaluate(VIE, [i, 3600])
            for k in ("pm", "am", "v99", "v999"): T[k] = max(T[k], r[k])
            T["sp"] += r["sp"]; T["sa"] += r["sa"]
            for k, v in r["ou"].items(): T["ou"][k] = T["ou"].get(k, 0) + v
            time.sleep(.3)
        print(f"{i} : pas de place max {T['pm']:.3f}, sauts {T['sp']} | pas d'angle max {T['am']:.3f} rad, sauts {T['sa']} | virage 99 % {T['v99']:.2f}, 99,9 % {T['v999']:.2f} rad/s", dict(sorted(T["ou"].items(), key=lambda x: -x[1])[:8]))
    b.close()
