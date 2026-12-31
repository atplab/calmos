#!/usr/bin/env python3
"""Vrais clics sur les poissons au lavis, un peu partout (tête, corps, queue, nageoires), pendant qu'ils vivent.
   python3 outils/poissons/toucher.py id1,id2,…   → part des clics qui atteignent un poisson, et part où on VOIT une réaction en moins de 0,4 s."""
import sys, time, os, random
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banc import ouvrir
ESP = sys.argv[1].split(",")
with sync_playwright() as p:
    b, pg = ouvrir(p, ESP, 1)
    pg.evaluate("()=>{window.TT=0;const o=AQ3.toucher;AQ3.toucher=f=>{window.TT=f.cid||1;o(f)}}")
    for i in ESP:
        n = ok = vu = 0; ou = {}
        for k in range(36):
            pg.evaluate("i=>{const f=AQ3.anim[i],c=AQ3.ecran(f.g.position);if(!f.vis&&(c[0]<70||c[0]>340||c[1]<130||c[1]>620)){f.pos.set(Math.random()*1.4-.7,Math.random()*2.5-1,0);f.net=1}}", i); pg.wait_for_timeout(150)
            z, q = random.choice([("tête", (.72, 0)), ("corps", (.2, 0)), ("queue", (-.95, 0)), ("dos", (0, .5))])
            pt = pg.evaluate("""([i,q])=>{const f=AQ3.anim[i];if(!f)return null;f.g.updateMatrixWorld();const r=f.g.children[0],W=new AQ3.K.V3(...(i==='raieaur'?[q[0]*.6,q[1]*1.1,0]:[q[0],q[1],0])),v=r.localToWorld(W),c=AQ3.ecran(v);return [c[0],c[1],!!f.vis,!!f.mange,f.gesteT>0]}""", [i, list(q)])
            if not pt or not (6 < pt[0] < 406 and 70 < pt[1] < 700): pg.wait_for_timeout(400); continue
            cible = pg.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);return !!(e&&e.closest('#tank'))&&!e.closest('button,a')}", pt[:2])
            if not cible: continue
            n += 1
            pg.evaluate("i=>{TT=0;const f=AQ3.anim[i];f.zz=[f.U.uB.value.x,f.U.uB.value.y,f.g.rotation.x]}", i)
            pg.mouse.click(pt[0], pt[1]); t = pg.evaluate("TT"); ok += bool(t)
            if not t: ou[z] = ou.get(z, 0) + 1
            pg.wait_for_timeout(random.choice([400, 900, 2500]))
        print(f"{i} : {n} clics sur lui, {ok} reçus, perdus : {ou}")
    b.close()
