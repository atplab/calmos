#!/usr/bin/env python3
"""Pellicule des gestes du toucher, dans le VRAI aquarium : une ligne par geste, 9 moments.
   python3 outils/poissons/gestes.py id1,id2,… [sortie.png] [nombre de gestes par espèce, 2]"""
import sys, time, os, io
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banc import ouvrir
ESP = sys.argv[1].split(","); OUT = sys.argv[2] if len(sys.argv) > 2 else "gestes.png"; NB = int(sys.argv[3]) if len(sys.argv) > 3 else 2
N, W, H = 9, 250, 300
with sync_playwright() as p:
    b, pg = ouvrir(p, ESP); o = Image.new("RGB", (W * N, H * NB * len(ESP)))
    for r, i in enumerate(ESP):
        for g in range(NB):
            pg.evaluate("""i=>{for(const k in AQ3.anim)if(k!==i){const f=AQ3.anim[k];f.couche=f=>(f.pos.set(9,9,0),0);f.net=1}const f=AQ3.anim[i];f.couche=null;AQ3.K.finVis(f);f.mode=null;f.rest=false;f.mange=0;f.pause=0;f.sigT=99;f.bt=99;f.pos.set(0,.3,.6);f.vel.set(.1,0,0);f.yaw=0;f.ty=0;f.net=1;f.tgt.set(.6,.3,.6)}""", i); time.sleep(1)
            pg.evaluate("i=>AQ3.toucher(AQ3.anim[i])", i); D = pg.evaluate("i=>AQ3.anim[i].busy", i); t0 = time.time()
            for c in range(N):
                but = D * (1 - (c + .35) / N)
                while pg.evaluate("i=>AQ3.anim[i].busy", i) > but and time.time() - t0 < 90: time.sleep(.03)
                im = Image.open(io.BytesIO(pg.screenshot())).convert("RGB").crop((62, 160, 762, 1000)); o.paste(im.resize((W, H), Image.LANCZOS), (W * c, H * (r * NB + g)))
            while pg.evaluate("i=>AQ3.anim[i].busy", i) > 0 and time.time() - t0 < 99: time.sleep(.1)
    o.save(OUT); print("planche :", OUT); b.close()
