/* ===== Regarde bien : musique, ambiance et carillon par monde (CTSND), tout synthétisé. La forêt garde la musique chMu (musique.js). ===== */
var CTSND=(()=>{let A=null,DRY,OUT,MUS,AMB,FX,REV,NZ,on=false,cur='foret',run=null;
const P={
 foret:{r:62,sc:[0,2,4,7,9],dt:.62,ins:'harpe',amb:['vent','oiseaux']},
 plage:{r:60,sc:[0,2,4,6,7,9,11],dt:.7,ins:'marimba',amb:['vagues','mouettes']},
 village:{r:67,sc:[0,2,4,5,7,9,11],dt:.56,ins:'boite',amb:['oiseaux','cloche']},
 eau:{r:57,sc:[0,3,5,7,10],dt:.95,ins:'verre',amb:['fond','bulles']},
 jardin:{r:62,sc:[0,1,5,7,8],dt:.85,ins:'koto',amb:['ruisseau','carillon']},
 montagne:{r:64,sc:[0,2,4,7,9],dt:.8,ins:'cloche',amb:['vent','cloche']},
 serre:{r:65,sc:[0,2,4,6,7,9],dt:.6,ins:'marimba',amb:['gouttes','oiseaux']},
 biblio:{r:64,sc:[0,2,3,5,7,8,11],dt:.75,ins:'celesta',amb:['feu']},
 marche:{r:62,sc:[0,2,4,7,9],dt:.6,ins:'luth',amb:['foule','carillon','grillons']},
 port:{r:55,sc:[0,2,4,5,7,9,10],dt:.66,ins:'accordeon',amb:['clapotis','mouettes','cloche']},
 lagon:{hi:10,r:60,sc:[0,2,4,7,9],dt:.6,ins:'steel',amb:['vagues','oiseaux']},
 fete:{r:65,sc:[0,2,4,5,7,9,11],dt:.46,ins:'boite',amb:['foule','grillons']}};
const hz=m=>440*Math.pow(2,(m-69)/12),rn=(a,b)=>a+Math.random()*(b-a);
const init=()=>{if(A)return;if(typeof AC=='undefined'||!AC||typeof mg=='undefined'||!mg)return;A=AC;OUT=A.createGain();OUT.gain.value=0;OUT.connect(mg);
 const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;lp.connect(OUT);
 REV=A.createGain();[[.43,.42],[.71,.33]].forEach(([d,fb])=>{const dl=A.createDelay(2),g=A.createGain(),f=A.createBiquadFilter(),o=A.createGain();dl.delayTime.value=d;g.gain.value=fb;f.type='lowpass';f.frequency.value=1800;o.gain.value=.35;REV.connect(dl);dl.connect(f);f.connect(g);g.connect(dl);f.connect(o);o.connect(lp)});
 DRY=A.createGain();DRY.gain.value=.34;DRY.connect(lp);const rs=A.createGain();rs.gain.value=.12;DRY.connect(rs);rs.connect(REV);MUS=A.createGain();MUS.gain.value=.34;MUS.connect(lp);MUS.connect(REV);AMB=A.createGain();AMB.gain.value=.55;AMB.connect(lp);
 /* carillon : sa propre sortie, réglée par « Effets sonores » et non par la musique */
 const fl=A.createBiquadFilter();fl.type='lowpass';fl.frequency.value=5200;fl.connect(mg);FX=A.createGain();FX.gain.value=.35;FX.connect(fl);
 const n=A.createBuffer(1,A.sampleRate*6,A.sampleRate),c=n.getChannelData(0);let p=0;for(let k=0;k<c.length;k++){p=.985*p+.015*(Math.random()*2-1);c[k]=p*7}NZ=n;
 document.addEventListener('visibilitychange',maj)};
const osc=(t,f,ty,d)=>{const o=A.createOscillator();o.type=ty||'sine';o.frequency.setValueAtTime(f,t);o.start(t);o.stop(t+d+.05);return o};
const env=(t,a,d,v,dst,sus)=>{const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);if(sus){sus=Math.max(sus,a+.01);g.gain.setValueAtTime(v,t+sus);g.gain.linearRampToValueAtTime(0,t+sus+d)}else g.gain.exponentialRampToValueAtTime(.0005,t+a+d);g.connect(dst);return g};
/* timbres : [rapport, forme, volume, durée] */
const TB={harpe:[[1,'triangle',1,1.6],[2,'sine',.25,.9]],koto:[[1,'triangle',1,1.2],[3,'sine',.15,.5]],luth:[[1,'triangle',1,.9],[2,'triangle',.3,.5]],
 marimba:[[1,'sine',1,.9],[4,'sine',.07,.2]],boite:[[2,'sine',.8,1.8],[5.52,'sine',.15,.5]],verre:[[1,'sine',.8,2.4],[2.01,'sine',.25,1.6]],
 celesta:[[1,'sine',.9,1.5],[4,'sine',.12,.3]],kalimba:[[1,'sine',1,.7],[5.4,'sine',.1,.12]],piano:[[1,'triangle',.7,2.2],[2,'sine',.25,1.2],[3,'sine',.08,.6]],glock:[[1,'sine',.6,1.8],[2.76,'sine',.1,.4]],basse:[[1,'sine',1,1.6]],
 cloche:[[1,'sine',.7,3],[2.4,'sine',.3,2],[3.9,'sine',.12,1.2]],steel:[[1,'sine',.8,1.2],[2,'sine',.22,.7],[3,'sine',.06,.3]]};
const note=(t,m,ins,v,dst,dur)=>{const f=hz(m);if(ins=='accordeon'||ins=='orgue'||ins=='flute'){const D=dur||.5,g=env(t,ins=='orgue'?.02:.06,.18,v*.22,dst,D),lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=ins=='orgue'?2600:1400;lp.connect(g);
  (ins=='flute'?[[1,'sine',1],[2,'sine',.14],[3,'sine',.04]]:ins=='orgue'?[[1,'sine',1],[2,'sine',.5],[3,'sine',.25],[4,'sine',.12]]:[[1,'sawtooth',.5],[1.004,'sawtooth',.5]]).forEach(([k,ty,w])=>{const o=osc(t,f*k,ty,D+.3),gg=A.createGain();gg.gain.value=w;o.connect(gg);gg.connect(lp)});return}
 (TB[ins]||TB.harpe).forEach(([k,ty,w,d])=>{const o=osc(t,f*k,ty,d+.15);if(ins=='koto')o.frequency.linearRampToValueAtTime(f*k*1.012,t+.08);o.connect(env(t,ins=='verre'?.07:ins=='basse'?.06:f<300?.025:.006,d,v*w*.3,dst))})};
const pad=(t,ms,d,dst)=>ms.forEach(m=>{const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;const g=env(t,1.6,2.2,.028,dst,d);lp.connect(g);[0,4].forEach(c=>{const o=osc(t,hz(m),'triangle',d+2.5);o.detune.value=c-2;o.connect(lp)})});
/* ambiances */
const bruit=(f,ty,q,v,lfo,dst)=>{const s=A.createBufferSource();s.buffer=NZ;s.loop=true;const b=A.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const g=A.createGain();g.gain.value=v;s.connect(b);b.connect(g);g.connect(dst);s.start();const st=[s];
 if(lfo){const o=A.createOscillator(),k=A.createGain();o.frequency.value=lfo[0];k.gain.value=lfo[1];o.connect(k);k.connect(lfo[2]=='f'?b.frequency:g.gain);o.start();st.push(o)}return()=>st.forEach(x=>{try{x.stop()}catch(e){}})};
const EV={
 oiseaux:[3,9,(t,d)=>{const n=2+Math.random()*3|0,b=rn(2600,4200);for(let i=0;i<n;i++){const o=osc(t+i*.13,b,'sine',.1);o.frequency.exponentialRampToValueAtTime(b*rn(1.15,1.4),t+i*.13+.07);o.connect(env(t+i*.13,.01,.08,.045,d))}}],
 mouettes:[9,18,(t,d)=>{for(let i=0;i<2+Math.random()*2|0;i++){const s=t+i*.32,o=osc(s,1350,'triangle',.3);o.frequency.exponentialRampToValueAtTime(880,s+.26);const l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=2400;o.connect(l);l.connect(env(s,.03,.24,.04,d))}}],
 cloche:[22,40,(t,d)=>[[1,.05,4],[2.4,.022,2.5],[3.9,.01,1.4]].forEach(([k,v,du])=>osc(t,hz(cur=='port'?57:64)*k,'sine',du).connect(env(t,.01,du,v,d)))],
 carillon:[6,13,(t,d)=>{const sc=P[cur].sc;let ti=t;for(let i=0;i<3+Math.random()*3|0;i++){const m=86+sc[Math.random()*sc.length|0];osc(ti,hz(m),'sine',1.6).connect(env(ti,.005,1.5,.014,d));ti+=rn(.18,.4)}}],
 bulles:[1.2,4,(t,d)=>{for(let i=0;i<2+Math.random()*4|0;i++){const s=t+i*rn(.06,.16),f=rn(320,620),o=osc(s,f,'sine',.09);o.frequency.exponentialRampToValueAtTime(f*2.4,s+.08);o.connect(env(s,.005,.07,.04,d))}}],
 gouttes:[.5,2.2,(t,d)=>{const f=rn(1300,2300),o=osc(t,f,'sine',.08);o.frequency.exponentialRampToValueAtTime(f*.6,t+.06);o.connect(env(t,.002,.06,.03,d))}],
 grillons:[.9,2.2,(t,d)=>{for(let i=0;i<3;i++)osc(t+i*.06,3900,'sine',.05).connect(env(t+i*.06,.01,.03,.004,d))}],
 feu:[7,15,(t,d)=>{const s=A.createBufferSource();s.buffer=NZ;const h=A.createBiquadFilter();h.type='bandpass';h.frequency.value=1600;h.Q.value=.6;s.connect(h);h.connect(env(t,.12,.25,.035,d));s.start(t,Math.random()*5,.5)}]};
const BED={vent:d=>bruit(420,'lowpass',.5,.07,[.05,240,'f'],d),vagues:d=>bruit(650,'lowpass',.4,.07,[.09,.06],d),clapotis:d=>bruit(900,'bandpass',.9,.05,[.35,.03],d),
 ruisseau:d=>{const a=bruit(1700,'bandpass',.7,.03,[.6,.012],d),b=bruit(3400,'bandpass',1.2,.012,[1.3,600,'f'],d);return()=>{a();b()}},fond:d=>bruit(230,'lowpass',.6,.12,[.04,.05],d),
 foule:d=>bruit(480,'bandpass',.9,.035,[.07,.015],d),feu:d=>bruit(300,'lowpass',.5,.012,null,d)};
/* forêt : la musique actuelle du Cherche et trouve de Calmos (chMu), reprise telle quelle */
const CH=[[38,[57,62,64,66,69]],[43,[54,59,62,66,73]],[47,[54,57,61,62,66]],[45,[52,57,59,61,64]],[38,[57,62,64,66,69]],[43,[54,59,62,66,73]],[40,[52,55,59,62,66]],[45,[52,57,61,64,71]]],
MEL=[[[78,6],[76,2]],[[74,8]],[[0,4],[73,2],[74,2]],[[78,8]],[[81,6],[78,2]],[[76,8]],[[0,4],[74,2],[73,2]],[[71,8]],[[69,4],[74,4]],[[76,6],[78,2]],[[73,8]],[[0,8]],[[78,3],[76,1],[74,4]],[[71,4],[69,4]],[[73,6],[71,2]],[[69,8]]],MM={};
{let h=0;MEL.forEach(b=>b.forEach(([m,d])=>{if(m)MM[h]=[m,d];h+=d}))}
const harp=(f,t,a,d,n=2.4)=>[[1,1,n],[2,.25,.5*n],[3,.07,.25*n]].forEach(([k,i,rr])=>{const o=osc(t,f*k,k==1?'triangle':'sine',rr),g=A.createGain();g.gain.setValueAtTime(1e-4,t);g.gain.exponentialRampToValueAtTime(a*i,t+.006);g.gain.exponentialRampToValueAtTime(1e-4,t+rr);o.connect(g);g.connect(d)});
const foret=(g0,alive)=>{const g=A.createGain();g.gain.value=2.2;g.connect(g0);const E=.42,pf=A.createBiquadFilter();pf.type='lowpass';pf.frequency.value=900;pf.Q.value=.5;pf.connect(g);const lo=A.createOscillator(),lk=A.createGain();lo.frequency.value=.06;lk.gain.value=380;lo.connect(lk);lk.connect(pf.frequency);lo.start();
 let st=0,T=A.currentTime+.12;const tk=()=>{if(!alive()){lo.stop();return}while(T<A.currentTime+.6){const a=(st>>4)%8,b=st%16,[n,o]=CH[a];
  if(b==0){o.slice(0,4).forEach(m=>[-6,6].forEach(dt=>{const x=osc(T,hz(m),'sawtooth',16*E*1.15),gg=A.createGain();x.detune.value=dt;gg.gain.setValueAtTime(1e-4,T);gg.gain.linearRampToValueAtTime(.012,T+.4*16*E);gg.gain.linearRampToValueAtTime(1e-4,T+1.1*16*E);x.connect(gg);gg.connect(pf)}));
   const x=osc(T,hz(n),'sine',15*E),gg=A.createGain();gg.gain.setValueAtTime(1e-4,T);gg.gain.linearRampToValueAtTime(.13,T+.3);gg.gain.exponentialRampToValueAtTime(1e-4,T+15*E);x.connect(gg);gg.connect(g)}
  if(b%2==0)harp(hz(o[[0,2,4,1,3,4,2,1][(b/2)%8]]),T+.02*Math.random(),b==0?.07:.045,g);
  const c=MM[st%128];if(c)harp(hz(c[0]),T,.09,g,Math.min(4,c[1]*E+1.6));T+=E;st=(st+1)%128}setTimeout(tk,120)};tk()};
/* morceaux écrits (mélodies originales) : m = temps par mesure, ch = accords [basse,[notes]] par mesure, mel = [note, temps] (0 = silence) */
const CHD={Em:[40,[64,67,71]],C:[36,[60,64,67]],Am:[45,[60,64,69]],B7:[47,[63,66,69]],G:[43,[62,67,71]],B:[47,[63,66,71]],
 F:[41,[65,69,72]],Bb:[46,[65,70,74]],C7:[48,[64,67,70]],G7:[43,[65,71,74]],Cm:[48,[64,67,72]],Dm:[50,[65,69,74]],
 D7M:[50,[62,66,69,73]],Bm7:[47,[62,66,69,71]],G7M:[43,[62,66,67,71]],A:[45,[61,64,69,73]],
 Am2:[45,[57,60,64]],F2:[41,[57,60,65]],C2:[48,[55,60,64]],G2:[43,[55,59,62]]};
const sh=(t,d)=>{const s=A.createBufferSource();s.buffer=NZ;const h=A.createBiquadFilter();h.type='highpass';h.frequency.value=6500;s.connect(h);h.connect(env(t,.003,.04,.05,d));s.start(t,Math.random()*5,.06)},
 tam=(t,d)=>{const o=osc(t,150,'sine',.35);o.frequency.exponentialRampToValueAtTime(72,t+.25);o.connect(env(t,.01,.3,.06,d))};
const PC={
 biblio:{m:3,dt:.58,ins:'celesta',v:.6,ch:'Em C Am B7 Em G Am B Em C Am B7 C Am B7 Em',
  mel:[[76,1],[79,1],[83,1],[84,2],[83,1],[81,1.5],[79,.5],[76,1],[78,2],[75,1],[79,1],[83,1],[88,1],[86,1.5],[83,.5],[79,1],[81,1],[84,1],[88,1],[87,3],
   [88,1.5],[86,.5],[83,1],[79,1.5],[81,.5],[79,1],[78,1],[81,1],[84,1],[83,2],[81,1],[79,1],[76,1],[72,1],[77,1.5],[76,.5],[75,1],[78,1],[81,1],[75,1],[76,3]],
  acc:(T,b,bar,[ba,ct],g,dt)=>{if(!b)note(T,ba,'basse',.35,g);else if(b==1)ct.forEach(m=>note(T,m,'celesta',.08,g));
   if(bar%8==7&&b==2)[0,1,2].forEach(i=>note(T+i*dt/3,ct[i]+24,'celesta',.07,g))}},
 fete:{m:3,dt:.52,ins:'flute',v:.42,ch:'F F Bb F C7 F G7 Cm F Dm Bb F Cm F C7 F',
  mel:[[72,1],[77,1],[81,1],[84,2],[81,1],[82,1],[86,1],[82,1],[81,3],[79,1],[82,1],[76,1],[77,1.5],[79,.5],[81,1],[79,1],[81,1],[83,1],[84,3],
   [84,1],[81,1],[77,1],[86,2],[81,1],[82,1],[77,1],[74,1],[72,1],[77,1],[81,1],[79,1.5],[77,.5],[76,1],[81,2],[77,1],[79,1],[76,1],[72,1],[77,3]],
  acc:(T,b,bar,[ba,ct],g)=>{if(!b)note(T,ba,'basse',.4,g);else if(b==1)ct.forEach(m=>note(T,m-12,'marimba',.1,g))}},
 montagne:{m:4,dt:.5,ins:'glock',v:.7,ch:'D7M Bm7 G7M A D7M Bm7 G7M A',
  mel:[[90,2],[93,2],[90,3],[0,1],[86,2],[83,2],[85,4],[81,1],[86,1],[90,2],[88,2],[86,2],[83,2],[86,1],[83,1],[81,4]],
  acc:(T,b,bar,[ba,ct],g)=>{if(!b)note(T,ba,'basse',.35,g);note(T,ct[[0,2,1,3][b]%ct.length],'piano',.16,g)}},
 serre:{m:4,dt:.44,ins:'marimba',v:.55,ch:'Am2 F2 C2 G2 Am2 F2 C2 G2',
  mel:[[76,1.5],[79,.5],[81,2],[84,1],[81,1],[79,2],[76,1],[79,1],[84,1.5],[81,.5],[79,4],[81,1.5],[84,.5],[86,1],[84,1],[81,2],[79,1],[76,1],[74,1],[76,1],[79,1.5],[76,.5],[81,4]],
  acc:(T,b,bar,[ba,ct],g,dt)=>{if(!b)note(T,ba,'basse',.45,g);[[0,0],[2,2],[3,1]].forEach(([o,i])=>{if(Math.floor(o)==b)note(T+(o-b)*dt,ct[i]+12,'kalimba',.16,g)});
   if(b==0&&bar%2==0)tam(T,g)}}};
const piece=(g,alive,cf)=>{const MT=[];let h=0;cf.mel.forEach(([m,d])=>{MT.push([h,m,d]);h+=d});const L=h,chs=cf.ch.split(' ').map(c=>CHD[c]);let k=0,T=A.currentTime+.2;
 const tk=()=>{if(!alive())return;while(T<A.currentTime+.6){const bt=k%L,bar=Math.floor(bt/cf.m),C=chs[bar%chs.length];cf.acc(T+rn(0,.015),bt%cf.m,bar,C,g,cf.dt);
  if(bt%cf.m==0)pad(T,C[1].slice(0,3).map(x=>x<60?x+12:x),cf.dt*cf.m,g);
  MT.forEach(([s0,m,d])=>{if(!m||s0<bt||s0>=bt+1)return;const t=T+(s0-bt)*cf.dt+rn(-.01,.02),v=cf.v*rn(.82,1.06);note(t,m,cf.ins,v,g,d*cf.dt);
   if(d>=1.5||(d>=1&&s0%cf.m==0)){let hh=0;C[1].forEach(c=>[-12,0,12,24].forEach(o=>{const x=c+o;if(x>=m-9&&x<=m-3&&x>hh)hh=x}));if(hh)note(t,hh,cf.ins,v*.34,g,d*cf.dt)}});T+=cf.dt;k++}setTimeout(tk,120)};tk()};
/* boucle musicale : accords lents + mélodie qui marche sur la gamme, avec des silences */
const lance=w=>{const p=P[w],g=A.createGain();g.gain.value=0;g.gain.setTargetAtTime(1,A.currentTime,.8);g.connect(w=='foret'?MUS:DRY);const ga=A.createGain();ga.gain.value=0;ga.gain.setTargetAtTime(1,A.currentTime,1.2);ga.connect(AMB);
 let alive=1;const stops=[],tm=[],prog=[0,-3,5,7],sc=p.sc,deg=m=>{const o=Math.floor(m/sc.length);return p.r+12*o+sc[((m%sc.length)+sc.length)%sc.length]};let k=0,pos=sc.length+2,T=A.currentTime+.3;
 p.amb.forEach(a=>{if(BED[a])stops.push(BED[a](ga));if(EV[a]){const[a0,a1,fn]=EV[a],go=()=>{if(!alive)return;fn(A.currentTime+.05,ga);tm.push(setTimeout(go,rn(a0,a1)*1e3))};tm.push(setTimeout(go,rn(a0,a1)*500))}});
 if(PC[w])piece(g,()=>alive,PC[w]);else if(w=='foret')foret(g,()=>alive);else{const pas=()=>{if(!alive)return;while(T<A.currentTime+.5){const bar=p.valse?3:8,ch=prog[Math.floor(k/(p.valse?6:bar))%4],b=k%bar;
  if(p.valse){if(!b)note(T,p.r-24+ch,'orgue',.6,g,p.dt*.7);else{note(T,p.r-12+ch+4,'orgue',.2,g,p.dt*.5);note(T,p.r-12+ch+7,'orgue',.2,g,p.dt*.5)}}
  else if(b==0)pad(T,[p.r-24+ch,p.r-12+ch+7,p.r-12+ch+(sc.includes(3)&&!sc.includes(4)?15:16)],p.dt*bar,g);
  if(Math.random()<(p.valse?.75:.55)&&!(k%32>27)){pos+=[-2,-1,-1,1,1,2,0][Math.random()*7|0];pos=Math.max(sc.length,Math.min(p.hi||sc.length*3-1,pos));const t=T+rn(-.01,.02),v=(p.valse?.55:.7)*rn(.8,1.05);note(t,deg(pos),p.ins,v,g,p.dt*.9);if(Math.random()<.3)note(t,deg(pos-2),p.ins,v*.32,g,p.dt*.9)}
  T+=p.dt;k++}tm.push(setTimeout(pas,200))};pas()}
 return()=>{g.gain.setTargetAtTime(0,A.currentTime,.4);ga.gain.setTargetAtTime(0,A.currentTime,.4);alive=0;tm.forEach(clearTimeout);setTimeout(()=>{stops.forEach(f=>f());g.disconnect();ga.disconnect()},2500)}};
const veut=()=>on&&prefs().music&&!(document.hidden&&!(typeof bgOn=='function'&&bgOn()));
const joue=()=>{if(run){run();run=null}if(A&&veut())run=lance(cur)};
/* niveau de chaque monde : ils s'entendent tous pareil */
const NV={jardin:1.78,port:1.72,lagon:1.51,marche:1.5,plage:1.43,eau:1.36,serre:1.35,montagne:1.27,biblio:1.21,village:.92,fete:.88};
function maj(){init();if(!A)return;OUT.gain.setTargetAtTime(veut()?NV[cur]||.9:0,A.currentTime,.3);if(veut()){if(!run)joue()}else if(run){const r=run;run=null;setTimeout(r,600)}}
const arp=(t,ins,p,v,n)=>{for(let i=0;i<n;i++)note(t+i*.14,p.r+12+p.sc[i%p.sc.length]+12*Math.floor(i/p.sc.length),ins,v,FX)};
const tb=p=>p.ins=='accordeon'||p.ins=='orgue'||p.ins=='koto'||p.ins=='flute'?'boite':p.ins=='marimba'?'steel':p.ins;
return{
 /* on : musique et ambiance de ce monde (la forêt garde chMu, voir chMus) */
 etat(x,w){P[w]&&w!==cur&&(cur=w,run&&(run(),run=null));on=!!x;maj()},
 on:()=>!!run,
 vol(){maj()},
 trouve(){init();if(!A||!prefs().sfx)return!1;const p=P[cur],t=A.currentTime+.02,ins=tb(p);note(t,p.r+12+p.sc[2%p.sc.length],ins,.9,FX);note(t+.14,p.r+24,ins,.8,FX);return!0},
 fin(){init();if(!A||!prefs().sfx)return!1;const p=P[cur];arp(A.currentTime+.05,tb(p),p,.7,6);return!0}}})();
