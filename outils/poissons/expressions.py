#!/usr/bin/env python3
"""Planche des expressions (LAVIS.MINES) dans le VRAI aquarium : une ligne par espèce, une colonne par expression, tête en gros plan.
   python3 outils/poissons/expressions.py id1,id2,… [sortie.png] [expression1,expression2,…]"""
import sys, time, os, io
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from banc import ouvrir
ESP = sys.argv[1].split(","); OUT = sys.argv[2] if len(sys.argv) > 2 else "expressions.png"
TOUT = [("", "Au repos"), ("content", "Content"), ("rieur", "Rieur"), ("surpris", "Surpris"), ("boudeur", "Boudeur"), ("endormi", "Endormi"), ("gourmand", "Gourmand"), ("savoure", "Savoure"), ("souffle", "Souffle sa bulle"), ("curieux", "Curieux"), ("timide", "Timide"), ("emu", "Ému"), ("baille", "Bâille")]
COL = [q for q in TOUT if len(sys.argv) < 4 or q[0] in sys.argv[3].split(",")]
W, H, T = 340, 300, 44
with sync_playwright() as p:
    b, pg = ouvrir(p, ESP); o = Image.new("RGB", (W * len(COL), H * len(ESP) + T), "#fbf4ea"); d = ImageDraw.Draw(o)
    try: F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    except OSError: F = ImageFont.load_default()
    for c, (_, n) in enumerate(COL): d.text((W * c + W / 2, T / 2), n, fill="#3a4a5c", font=F, anchor="mm")
    for r, i in enumerate(ESP):
        pg.evaluate("i=>{AQ3.finApercu();const v=document.getElementById('_pl');v&&v.remove();const c=document.createElement('canvas');c.id='_pl';c.style.cssText='position:fixed;left:0;top:200px;width:412px;height:364px;z-index:99999;background:#cfe9ea';document.body.append(c);AQ3.apercu(c,i)}", i); time.sleep(.6)
        for c, (m, _) in enumerate(COL):
            raie = i == "raieaur"
            pg.evaluate("([m,ra])=>{AQ3.apercuVue({y:ra?-.55:-.28,x:ra?.3:.02,z:1.25,pris:1});const f=AQ3.apercuPoisson();f.blink=99;if(m)f.mine(m,99);else f.mine('content',0);for(let k=0;k<(m==='emu'?104:60);k++)f.update(.033)}", [m, raie]); time.sleep(.45)
            x, y = pg.evaluate("ra=>{const f=AQ3.apercuPoisson(),b=f.bec;return AQ3.apercuPoint(ra?[b[0]-.2,0,0]:[b[0]-.3,b[1]+.02,0])}", raie)
            im = Image.open(io.BytesIO(pg.screenshot())).convert("RGB"); w = 330 if raie else 330; h = w * H / W; X, Y = x * 824, 400 + y * 728
            o.paste(im.crop((int(X - w / 2), int(Y - h / 2), int(X + w / 2), int(Y + h / 2))).resize((W, H), Image.LANCZOS), (W * c, H * r + T))
    o.save(OUT); print("planche :", OUT); b.close()
