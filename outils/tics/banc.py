"""Joue les musiques de l'app en accéléré et compte les tics (il en faut 0). Playwright + numpy + scipy.
  python3 outils/tics/banc.py brick quiz m3        clés de PLT (shared/musique/lecteur.js) ; ou 'js:xmMu.set(true)'
  GEL=1 : le jeu rame de temps en temps (150 à 500 ms) ; DUR=60 secondes ; PAS=.12 taille des tampons
  SORTIE=AC : pour ce qui joue sur la sortie des effets (Ricochets)
Les sons en dents de scie (recif, garde, crabes) et la grosse caisse de bulles sont comptés à tort : force < 0,2, forme d'onde vérifiée le 29 déc. 2026."""
import sys,json,base64,numpy as np,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
ICI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,ICI); from detecteur import tics
ROOT=os.environ.get('ROOT',os.path.join(ICI,'..','..')); PORT=int(os.environ.get('PORT','8123')); DUR=int(os.environ.get('DUR','60')); GEL=os.environ.get('GEL',''); PAS=float(os.environ.get('PAS','.12'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',PORT),functools.partial(H,directory=ROOT)); threading.Thread(target=srv.serve_forever,daemon=True).start()
cles=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); 
    for k in cles:
        pg=b.new_page(viewport={'width':390,'height':844}); pg.route('**/*',lambda r: r.continue_() if '127.0.0.1' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
        pg.add_init_script('window.__DUR=%d;'%DUR+open(ICI+'/horloge.js').read())
        try:
            pg.goto('http://127.0.0.1:%d/index.html'%PORT,wait_until='load',timeout=90000); pg.wait_for_timeout(1500)
            r=pg.evaluate(('''async([k,dur,gel,pas])=>{const V=__VT;PF=null;const f=prefs();f.music=true;f.sfx=true;f.vol=60;
              V.on=true;V.d0=V.R.now();V.p0=V.R.pn();V.t=0;
              audio();const c=%s||AC;if(!c)return{err:'pas de AC'};
              let g=null;if(gel){let j=0,s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const G=[];while(j<dur/pas){j+=Math.floor((1.2+r()*2.8)/pas);const l=Math.max(1,Math.round((.15+r()*.35)/pas));for(let q=0;q<l;q++)G[j+q]=1;j+=l;}g=(i)=>G[i];}
              if(k.startsWith('js:'))eval(k.slice(3));else{PLK=k;PLPA=false;PLC=PLT.findIndex(t=>t[0]===k);PLT0=Date.now();plApply();}
              const {b,ms}=await V.jouer(c,dur,pas,g);V.on=false;
              const m=new Float32Array(b.length),L=b.getChannelData(0);m.set(L);const u=new Uint8Array(m.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
              return{d:btoa(s),ms,nb:V.ev.filter(e=>e[0]=='+').length,tard:V.ev.filter(e=>e[0]=='+'&&e[3]<-.001&&e[3]>-1e3&&Math.abs(e[1]+0)>0).map(e=>[+e[1].toFixed(2),+e[3].toFixed(3)]).slice(0,400),ev:V.ev.map(e=>[e[0],+e[1].toFixed(4),e[2],+e[3].toFixed(3)]),log:V.log.slice(0,5),ctx:V.ctx.length}}''').replace('%s||AC','AC' if os.environ.get('SORTIE')=='AC' else 'AM'),[k,DUR,GEL,PAS])
            if r.get('err'): print(k,r); continue
            x=np.frombuffer(base64.b64decode(r['d']),np.float32);
            T,rms=tics(x.astype(float)); T.sort(key=lambda a:-a[1])
            def pres(t): return ' '.join('%s%s%+.1f'%(e[0],e[2],(t-e[1])*1000) for e in r['ev'] if abs(e[1]-t)<.004)[:60]
            print('%-12s rms %.4f  %3dx temps réel  notes %4d  tard %3d  TICS %3d  %s %s'%(k,rms,DUR*1000/r['ms'],r['nb'],len([a for a in r['tard'] if a[1]>-900]),len(T),'; '.join('%.2fs f%.2f [%s]'%(t,f,pres(t)) for t,f in T[:4]),r['log'] or ''),flush=True)
        except Exception as e: print(k,'ERR',str(e)[:200],flush=True)
        pg.close()
    b.close()
