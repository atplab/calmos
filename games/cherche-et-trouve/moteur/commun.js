/* Moteur Cherche et trouve (12 mondes, générateur par graine, dessins). Tout reste local à cette fonction ; seul window.CTM est exposé.
   Les fichiers moteur/*.js forment un seul bloc : commun.js l'ouvre, ct.js le ferme (ordre fixé dans index.src.html). */
(()=>{
const R=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const f=n=>n.toFixed(1);
const sh=(x,y,s)=>`<ellipse cx="${f(x-s*.2)}" cy="${f(y)}" rx="${f(s*.62)}" ry="${f(s*.08)}" fill="#050d14" opacity=".32"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s*.28)}" ry="${f(s*.04)}" fill="#050d14" opacity=".35"/>`;
const mix=(a,b,t)=>{const q=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16)),A=q(a),B=q(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const blob=(cx,cy,rx,ry,n,rr)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*6.283-1.57,k=.8+rr()*.32;P.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k])}let d=`M${f((P[0][0]+P[n-1][0])/2)} ${f((P[0][1]+P[n-1][1])/2)}`;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];d+=`Q${f(cx+(a[0]-cx)*1.2)} ${f(cy+(a[1]-cy)*1.2)} ${f((a[0]+b[0])/2)} ${f((a[1]+b[1])/2)}`}return d+'Z'};
let GR=new Map(),CP=0;
const lt=(c,k)=>mix(c,'#ffffff',k),dk=(c,k)=>mix(c,'#000000',k);
const rg=c=>{const id='r'+c.slice(1);GR.set(id,`<radialGradient id="${id}" cx=".64" cy=".26" r=".9"><stop offset="0" stop-color="${lt(c,.3)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dk(c,.4)}"/></radialGradient>`);return`url(#${id})`};
const lg=c=>{const id='l'+c.slice(1);GR.set(id,`<linearGradient id="${id}"><stop offset="0" stop-color="${dk(c,.4)}"/><stop offset=".62" stop-color="${c}"/><stop offset="1" stop-color="${lt(c,.22)}"/></linearGradient>`);return`url(#${id})`};
const vg=c=>{const id='v'+c.slice(1);GR.set(id,`<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="${lt(c,.2)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dk(c,.35)}"/></linearGradient>`);return`url(#${id})`};
const G=(x,y,s,b,w)=>(w?sh(x,y,s*w):'')+`<g transform="translate(${f(x)} ${f(y)}) scale(${f(s/100)})">${b}</g>`;
const ZV=[{c1:"#ffe9f2",c2:"#f29ac0",an:"heart",ac:"bow",ac2:"#ff6f9f"},{c1:"#e9fbff",c2:"#7fcde8",an:"moon",ac:"scarf",ac2:"#ffcf5a"},{c1:"#efffe6",c2:"#8fd47a",an:"leaf",ac:"hat",ac2:"#5a8a3a"},{c1:"#fff6df",c2:"#f2bf6a",an:"drop",ac:"glasses",ac2:"#6a4a8a"},{c1:"#f1ecff",c2:"#a99cf0",an:"flower",ac:"scarf",ac2:"#ff8fa8"},{c1:"#fff0e4",c2:"#d99a6a",an:"none",ac:"hat",ac2:"#a8452e"},{c1:"#ffffff",c2:"#c8d2e8",an:"heart",ac:"glasses",ac2:"#3a6ab8"},{c1:"#fffbe0",c2:"#e8d45a",an:"leaf",ac:"bow",ac2:"#6aa8ff"},{c1:"#ffe8e4",c2:"#ff9a8a",an:"moon",ac:"hat",ac2:"#3a4a8a"},{c1:"#e6fff7",c2:"#6ad0b0",an:"flower",ac:"glasses",ac2:"#a84a6a"}];
const defs=()=>{const s=[...GR.values()].join('');GR=new Map();return`<defs>${s}</defs>`};
