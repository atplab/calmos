import os,sys; ICI=os.path.dirname(os.path.abspath(__file__)); __doc__='Toutes les musiques de Matchalot : python3 outils/tics/matchalot.py'; src=open(ICI+'/banc.py').read().split("cles=sys.argv")[0]; exec(src)
JS='''async([k,q,dur,gel,pas])=>{const V=__VT;PF=null;const f=prefs();f.music=true;f.sfx=true;f.vol=60;audio();
 const sc=u=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
 window.MCL||await sc('matchalot/moteur.js'); (MCL.mondes&&MCL.mondes[k])||await sc('matchalot/'+k+'.js');
 const X={};MCL.avant(X);MCL.mondes[k](X);MCL.apres(X,{get:(c,d)=>d,set(){}}); const N=Object.keys(X.AquaMonde.musiques); if(q>=N.length)return{N};
 V.on=true;V.d0=V.R.now();V.p0=V.R.pn();V.t=0;PLK=null;mlMu.on=true;apply();
 const m=X.AquaMusique.creer({ctx:()=>AM,sortie:()=>mgm,chemin:'musiques/matchalot/'});m.jouer(N[q]);
 let g=null;if(gel){let j=0,s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const G=[];while(j<dur/pas){j+=Math.floor((1.2+r()*2.8)/pas);const l=Math.max(1,Math.round((.15+r()*.35)/pas));for(let z=0;z<l;z++)G[j+z]=1;j+=l;}g=(i)=>G[i];}
 const {b,ms}=await V.jouer(AM,dur,pas,g);V.on=false;
 const u=new Uint8Array(b.getChannelData(0).slice().buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
 return{N,nom:N[q],d:btoa(s),ms,nb:V.ev.filter(e=>e[0]=='+').length,log:V.log.slice(0,3)}}'''
with sync_playwright() as p:
    b=p.chromium.launch()
    for k in 'lagon recif foret grotte epave abysses'.split():
        q=0
        while True:
            pg=b.new_page(); pg.route('**/*',lambda r: r.continue_() if '127.0.0.1' in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
            pg.add_init_script('window.__DUR=%d;'%DUR+open(ICI+'/horloge.js').read()); pg.goto('http://127.0.0.1:%d/index.html'%PORT,wait_until='load'); pg.wait_for_timeout(1000)
            try: r=pg.evaluate(JS,[k,q,DUR,GEL,PAS])
            except Exception as e: print(k,q,'ERR',str(e)[:300]); pg.close(); break
            pg.close()
            if 'd' not in r: break
            x=np.frombuffer(base64.b64decode(r['d']),np.float32); T,rms=tics(x.astype(float)); T.sort(key=lambda a:-a[1])
            print('%-8s %-14s rms %.4f %3dx notes %4d TICS %d %s %s'%(k,r['nom'],rms,DUR*1000/r['ms'],r['nb'],len(T),'; '.join('%.2fs f%.2f'%t for t in T[:4]),r['log'] or ''),flush=True); q+=1
            if q>=len(r['N']): break
    b.close()
