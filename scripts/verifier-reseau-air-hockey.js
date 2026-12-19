/* Test du transport de l air hockey (games/air-hockey/reseau.js) : faux RTCPeerConnection + faux Firestore. node scripts/verifier-reseau-air-hockey.js */
const fs=require('fs');
let id=0;const PCS={};
class DC{constructor(l){this.label=l;this.readyState='connecting';this.bufferedAmount=0}send(d){const p=this.peer;setTimeout(()=>p.onmessage&&p.onmessage({data:d}),1)}close(){if(this.readyState==='closed')return;this.readyState='closed';const p=this.peer;if(p&&p.readyState!=='closed'){p.readyState='closed';setTimeout(()=>p.onclose&&p.onclose(),1)}}}
class PC{constructor(){this.id=++id;PCS[this.id]=this;this.dcs=[];this.iceGatheringState='new';this.connectionState='new';this.iceConnectionState='new';this.ev={}}
 addEventListener(k,f){this.ev[k]=f}removeEventListener(k){delete this.ev[k]}
 createDataChannel(l){const d=new DC(l);this.dcs.push(d);return d}
 async createOffer(){return{type:'offer',sdp:'o'+this.id}}async createAnswer(){return{type:'answer',sdp:'a'+this.id}}
 async setLocalDescription(d){this.localDescription=d;setTimeout(()=>{this.iceGatheringState='complete';this.ev.icegatheringstatechange&&this.ev.icegatheringstatechange()},20)}
 async setRemoteDescription(d){this.remote=d;if(d.type==='answer'){const g=PCS[+d.sdp.slice(1)];setTimeout(()=>{for(const a of this.dcs){const b=new DC(a.label);a.peer=b;b.peer=a;g.ondatachannel({channel:b})}setTimeout(()=>{this.connectionState=g.connectionState='connected';for(const a of this.dcs){a.readyState=a.peer.readyState='open';a.onopen&&a.onopen();a.peer.onopen&&a.peer.onopen()}},5)},5)}}
 close(){this.connectionState='closed';for(const d of this.dcs)d.close()}}
global.RTCPeerConnection=PC;global.window=global;
function fauxDb(){const S={},L={},ops={set:0,del:0,snap:0};
 const snap=p=>({exists:p in S,data:()=>S[p]?JSON.parse(S[p].j):undefined,metadata:{fromCache:false}});
 const emit=p=>(L[p]||[]).forEach(f=>setTimeout(()=>{ops.snap++;f(snap(p))},5));
 return{ops,S,collection:c=>({doc:d=>{const p=c+'/'+d;return{set:async o=>{ops.set++;S[p]={j:JSON.stringify(o)};emit(p)},delete:async()=>{ops.del++;delete S[p];emit(p)},
  onSnapshot:f=>{(L[p]=L[p]||[]).push(f);setTimeout(()=>{ops.snap++;f(snap(p))},5);return()=>{L[p]=L[p].filter(x=>x!==f)}}}}})}}
eval(fs.readFileSync(require('path').join(__dirname,'../games/air-hockey/reseau.js'),'utf8'));
const w=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 // 1. partie complète
 const db=fauxDb(),log=[],rx={h:0,g:0,hc:0,gc:0};let ok=0;
 const H=await AHNET.creer({db,libre:1,code:'abcd2345',moi:'U1',ami:'U2',onOuvert:()=>ok++,onEtat:()=>rx.h++,onCtl:m=>{rx.hc++;m.k==='rev'&&H.envoyerCtl({k:'go',g:1})},onFermer:r=>log.push('h:'+r)});
 await w(50); // l'invitation part après l'offre
 const G=await AHNET.rejoindre({db,libre:1,code:'abcd2345',moi:'U2',ami:'U1',onOuvert:()=>ok++,onEtat:()=>rx.g++,onCtl:()=>rx.gc++,onFermer:r=>log.push('g:'+r)});
 await w(300); const avant=JSON.stringify(db.ops);
 for(let i=0;i<100;i++){H.envoyerEtat({r:'h',i});G.envoyerEtat({r:'g',i})}
 G.envoyerCtl({k:'rev',g:0}); await w(100);
 console.log('1 ouvert',ok,'rx',rx,'ops',avant,'pendant le jeu',JSON.stringify(db.ops)===avant?'0':'BOUGE','docs restants',Object.keys(db.S),'H',H.ops,'G',G.ops);
 G.fermer(); await w(50); console.log('  invité parti ->',log, 'ops apres',db.ops);
 // 2. hôte annule avant la réponse
 const d2=fauxDb(),l2=[];const H2=await AHNET.creer({db:d2,libre:1,code:'zzzz2345',moi:'U1',ami:'U2',onFermer:r=>l2.push('h:'+r)});
 const G2=await AHNET.rejoindre({db:d2,libre:1,code:'zzzz2345',moi:'U2',ami:'U1',onFermer:r=>l2.push('g:'+r)});
 await w(15); H2.fermer(); await w(2300); console.log('2 annulation',l2,Object.keys(d2.S));
 // 3. offre d'un autre hôte ignorée, puis délai 20 s (accéléré : on vérifie seulement qu'aucune réponse n'est écrite)
 const d3=fauxDb();const H3=await AHNET.creer({db:d3,libre:1,code:'yyyy2345',moi:'U7',ami:'U2'});
 const G3=await AHNET.rejoindre({db:d3,libre:1,code:'yyyy2345',moi:'U2',ami:'U1'}); await w(100);
 console.log('3 mauvais hôte : réponse écrite ?', 'ahr/yyyy2345/p/g' in d3.S); H3.fermer();G3.fermer();
 // 4. fermé pendant le ramassage : rien ne reste
 const d4=fauxDb();const p4=AHNET.creer({db:d4,libre:1,code:'xxxx2345',moi:'U1',ami:'U2'});await w(1);(await Promise.race([p4,w(1)]));
 const H4=await p4; H4.fermer(); await w(20); console.log('4 docs restants',Object.keys(d4.S));
 process.exit(0)})();
