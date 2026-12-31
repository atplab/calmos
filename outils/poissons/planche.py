#!/usr/bin/env python3
"""Contrôle des poissons au lavis dans le VRAI aquarium (index.html construit) : une planche et un rapport court.
   python3 outils/poissons/planche.py id1,id2,… [sortie.png]   (ids de FISH ; 6 au plus à la fois)
   Planche, une ligne par espèce : 5 angles, la visite avec la bulle, la fiche d'adoption, le geste du toucher.
   Rapport : erreurs, étapes de préparation (ms), phases de la visite, repas, 3 min de vie accélérée, poids."""
import sys, time, os
from PIL import Image
from playwright.sync_api import sync_playwright
ESP = sys.argv[1].split(","); OUT = sys.argv[2] if len(sys.argv) > 2 else "planche.png"
RAC = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
INIT = """{const RD=Date;const o=new RD(2027,4,12,13,0,0)-RD.now();window.Date=class extends RD{constructor(...a){a.length?super(...a):super(RD.now()+o)}static now(){return RD.now()+o}}}
localStorage.setItem('calmos-family-v1',JSON.stringify({band:'adult'}));['tu:done','nds:visite:noel','stx:i'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('aq:nv','50');localStorage.setItem('aq:unl0','1');"""
NET = "document.querySelectorAll('.sfr,#famlock,#apsc,#ntt,#apm,.pou-cad,#db').forEach(e=>e.remove())"
PAS = "n=>{for(let k=0;k<n;k++)for(const i in AQ3.anim)AQ3.anim[i].update(.033)}"
W, H = 300, 260
with sync_playwright() as p:
    nav = "/usr/bin/google-chrome"
    b = p.chromium.launch(executable_path=nav if os.path.exists(nav) else None, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"])
    pg = b.new_page(viewport={"width": 412, "height": 860}, device_scale_factor=2)
    pg.on("pageerror", lambda e: print("ERREUR", str(e)[:300]))
    pg.on("console", lambda m: ("AQ3" in m.text or "THREE" in m.text) and print("CONSOLE", m.text[:400]))
    pg.add_init_script(INIT)
    pg.goto("file://" + RAC + "/index.html", wait_until="domcontentloaded"); time.sleep(6)
    pg.get_by_text("Français", exact=True).first.click(); time.sleep(2); pg.evaluate(NET)
    pg.evaluate("""ids=>{const t=Date.now(),f={};ids.forEach(i=>f[i]={on:1,t,h:t,at:t});const s={f,d:{},p:{},ws:['nuit','sakura'],w:'sakura',at:t,fc:t,wc:t};st.set('aq:md','c');['aq','aq3'].forEach(k=>st.set(k,s));
      window.PREP={};ids.forEach(i=>{const E=AQ3.especes[i],o=E.etapes;if(o)E.etapes=K=>o(K).map(f=>()=>{const t=performance.now();f();(PREP[i]=PREP[i]||[]).push(Math.round(performance.now()-t))})})}""", ESP)
    pg.evaluate("aquaScreen()"); time.sleep(9); pg.evaluate(NET); time.sleep(2)
    print("présents", pg.evaluate("Object.keys(AQ3.anim)"), "| préparation ms", pg.evaluate("PREP"))
    o = Image.new("RGB", (W * 8, H * len(ESP)))
    def photo(r, c, box): pg.screenshot(path="/tmp/_pl.png"); o.paste(Image.open("/tmp/_pl.png").convert("RGB").crop(box).resize((W, H), Image.LANCZOS), (W * c, H * r))
    for r, i in enumerate(ESP):
        for c, y in enumerate([-1.57, -0.79, 0, 3.14, 1.57]):
            pg.evaluate("""([i,y])=>{for(const k in AQ3.anim){const me=k===i;AQ3.anim[k].couche=f=>{f.blink=3;f.vel.set(.02,0,0);f.pos.set(me?0:9,me?.6:9,me?1.4:0);f.yaw=y;f.pitch=f.bank=0;return 0};if(me)AQ3.anim[k].net=1}}""", [i, y]); time.sleep(1.4)
            photo(r, c, (87, 300, 737, 863))
    pg.evaluate("for(const k in AQ3.anim){AQ3.anim[k].couche=null;AQ3.anim[k].pos.set(0,0,0)}")
    for r, i in enumerate(ESP):
        pg.evaluate("i=>{Object.values(AQ3.anim).forEach(f=>AQ3.K.finVis(f));AQ3.K.visite(AQ3.anim[i],'Un pas après l’autre.')}", i); vu = []
        for k in range(140):
            pg.evaluate(PAS, 8); ph = pg.evaluate("i=>(AQ3.anim[i].vis||{}).ph", i)
            if ph not in vu:
                vu.append(ph)
                if ph == "lire": pg.evaluate(PAS, 25); time.sleep(.6); photo(r, 5, (0, 640, 824, 1354))
            if ph is None: break
        print(i, "visite", "ok" if vu[-1] is None and "lire" in vu else vu)
    pg.evaluate("ids=>AQ3.nourrir(ids,[])", ESP)
    for k in range(60): pg.wait_for_timeout(200); pg.evaluate(PAS, 8)
    print("repas, reste (0 attendu)", pg.evaluate("Object.fromEntries(Object.entries(AQ3.anim).map(([i,f])=>[i,f.mange?f.faim:0]))"))
    print("3 min de vie", pg.evaluate("""()=>{const t=performance.now();for(let k=0;k<5400;k++)for(const i in AQ3.anim){const f=AQ3.anim[i];f.update(.033);f.g.updateMatrixWorld();const q=f.g.position,z=q.x+q.y+q.z+f.g.rotation.y;if(!isFinite(z))return 'NaN '+i;if(Math.abs(q.x)>9||Math.abs(q.y)>9)return 'hors du bassin '+i}return 'ok, '+((performance.now()-t)/5400/Object.keys(AQ3.anim).length).toFixed(3)+' ms par poisson et par image'}"""))
    for r, i in enumerate(ESP):
        pg.evaluate("i=>{const c=document.createElement('canvas');c.id='_pl';c.style.cssText='position:fixed;left:0;top:200px;width:412px;height:357px;z-index:99999;background:#bfe6ea';document.body.append(c);AQ3.apercu(c,i)}", i); time.sleep(2.2)
        photo(r, 6, (0, 400, 824, 1114)); pg.evaluate("AQ3.toucherApercu()"); time.sleep(3.2); photo(r, 7, (0, 400, 824, 1114))
        pg.evaluate("AQ3.finApercu();document.getElementById('_pl').remove()")
    print("poids", pg.evaluate("ids=>Object.fromEntries(ids.map(i=>{let m=0,t=0;const s=new Set();AQ3.anim[i].g.traverse(o=>{if(o.geometry&&o.visible){m++;t+=(o.geometry.index||o.geometry.attributes.position).count/3}const x=o.material&&o.material.map;x&&x.image&&s.add(x.image)});let p=0;s.forEach(c=>p+=c.width*c.height*4*1.333);return [i,m+' dessins, '+Math.round(t)+' triangles, '+(p/1048576).toFixed(1)+' Mo']}))", ESP))
    o.save(OUT); print("planche :", OUT); b.close()
