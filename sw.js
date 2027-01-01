/* Calmos : service worker. Le jeu fonctionne sans réseau ; une nouvelle version est prise dès qu'elle est en ligne. */
const V='nds-gs1537',FILES=['./','index.html','politique-confidentialite/index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('nds-')&&n!==V).map(n=>caches.delete(n)))).then(()=>caches.open(V)).then(c=>c.keys().then(k=>Promise.all(k.filter(q=>new URL(q.url).search).map(q=>c.delete(q))))).then(()=>cut('ndx-ext',MAXX)).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 /* polices Google et bibliothèque Firebase : gardées en mémoire pour avoir la même allure hors ligne */
 if(/^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)||(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))){
  e.respondWith(caches.open('ndx-ext').then(c=>c.match(r).then(m=>{const n=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>m);return m||n})));return}
 if(u.origin!==location.origin)return;
 /* sons et extraits (requêtes partielles) : jamais gardés ici, les voix ont leur propre cache */
 /* images du déménagement : à l'adresse de leur contenu (?v=empreinte), prises une seule fois ; une image changée remplace la sienne */
 if(/\/demenage\/[^/]+\.(avif|webp)$/.test(u.pathname)&&u.search){e.respondWith(caches.open('ndc-demenage').then(c=>c.match(r.url).then(m=>m||fetch(r).then(res=>{if(res&&res.status===200)c.put(r.url,res.clone()).then(()=>c.keys()).then(k=>k.forEach(q=>q.url!==r.url&&q.url.split('?')[0]===u.origin+u.pathname&&c.delete(q))).catch(()=>{});return res}))));return}
 /* images des cartes (et la tuile du déménagement) : cache à part (jamais rogné ni effacé à chaque version), servies du cache et rafraîchies en fond */
 if(/\/(cartes\/img|demenage|nouvelles)\/[^/]+\.webp$/.test(u.pathname)){const k=u.origin+u.pathname;e.respondWith(caches.open('ndc-cartes').then(c=>c.match(k).then(m=>{const n=fetch(r).then(res=>{if(res&&res.status===200)c.put(k,res.clone());return res}).catch(()=>m||Response.error());return m||n})));return}
 if(r.headers.has('range')||/\.(mp3|ogg|wav|m4a|mp4|webm)$/i.test(u.pathname))return;
 /* réseau d'abord (version à jour), cache si hors ligne ; une seule copie par fichier (sans « ?… ») */
 const k=u.origin+u.pathname;
 e.respondWith(fetch(r).then(res=>{if(res&&res.status===200&&res.type==='basic'){const cp=res.clone();caches.open(V).then(c=>c.put(k,cp)).then(trim).catch(()=>{})}return res}).catch(()=>caches.match(k).then(m=>m||caches.match(r,{ignoreSearch:true})).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
/* nettoyage automatique : au plus MAX fichiers dans le cache du jeu, et au plus MAXX dans celui des polices */
const MAX=40,MAXX=60;let tt=0;
function trim(){if(tt)return;tt=setTimeout(()=>{tt=0;cut(V,MAX);cut('ndx-ext',MAXX)},3000)}
function cut(n,m){return caches.open(n).then(c=>c.keys().then(k=>Promise.all(k.slice(0,Math.max(0,k.length-m)).map(q=>c.delete(q))))).catch(()=>{})}
