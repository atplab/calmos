"""Ouvre le VRAI aquarium (index.html construit) avec les espèces demandées. Commun à mouvement.py et expressions.py."""
import os, time
RAC = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
INIT = """{const RD=Date;const o=new RD(2027,4,12,13,0,0)-RD.now();window.Date=class extends RD{constructor(...a){a.length?super(...a):super(RD.now()+o)}static now(){return RD.now()+o}}}
localStorage.setItem('calmos-family-v1',JSON.stringify({band:'adult'}));['tu:done','nds:visite:noel','stx:i'].forEach(k=>localStorage.setItem(k,'1'));localStorage.setItem('aq:nv','50');localStorage.setItem('aq:unl0','1');"""
NET = "document.querySelectorAll('.sfr,#famlock,#apsc,#ntt,#apm,.pou-cad,#db').forEach(e=>e.remove())"
def ouvrir(p, esp, net=2):
    nav = "/usr/bin/google-chrome"
    b = p.chromium.launch(executable_path=nav if os.path.exists(nav) else None, args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"])
    pg = b.new_page(viewport={"width": 412, "height": 860}, device_scale_factor=net)
    pg.on("pageerror", lambda e: print("ERREUR", str(e)[:300]))
    pg.on("console", lambda m: ("AQ3" in m.text or "THREE" in m.text) and print("CONSOLE", m.text[:600]))
    pg.add_init_script(INIT)
    pg.goto("file://" + RAC + "/index.html", wait_until="domcontentloaded"); time.sleep(6)
    pg.get_by_text("Français", exact=True).first.click(); time.sleep(2); pg.evaluate(NET)
    pg.evaluate("""ids=>{const t=Date.now(),f={};ids.forEach(i=>f[i]={on:1,t,h:t,at:t});const s={f,d:{},p:{},ws:['nuit','sakura'],w:'sakura',at:t,fc:t,wc:t};st.set('aq:md','c');['aq','aq3'].forEach(k=>st.set(k,s))}""", esp)
    pg.evaluate("aquaScreen()"); time.sleep(9); pg.evaluate(NET); time.sleep(2)
    return b, pg
