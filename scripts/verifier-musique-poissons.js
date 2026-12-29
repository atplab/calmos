// Vérifie les musiques d'Aide les poissons avec une Web Audio factice et une horloge simulée : partitions, boucle, sons lus au bon moment,
// musique coupée, sortie, retour, appli cachée, sons illisibles, lobby (échanges, allers-retours). Usage : node scripts/verifier-musique-poissons.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const R = path.join(__dirname, ".."), lireF = (f) => fs.readFileSync(path.join(R, f), "utf8");
let now = 0, Q = [], id = 0, J = [], lus = [], panne = 0, bad = 0, applis = 0;
const ok = (c, m) => c || (bad++, console.log("ÉCHEC :", m));
const par = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime(v) { this.cible = v; } });
const node = () => ({ gain: par(), frequency: par(), Q: par(), pan: par(), playbackRate: par(), connect() {}, disconnect() { this.off = 1; } });
const AC = { get currentTime() { return now; }, sampleRate: 48000, createGain: node, createBiquadFilter: node, createStereoPanner: node, createConvolver: node,
  createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }),
  decodeAudioData: (b, o, k) => (b.ok ? o({ duration: 60, nom: b.nom }) : k(Error("illisible"))),
  createBufferSource: () => Object.assign(node(), { start(t, o) { this.t = t; this.o = o; J.push(this); }, stop(t) { this.fin = t; Q.push({ t: Math.max(t, now), f: () => this.onended && this.onended(), id: ++id }); } }) };
const pf = { music: true }, doc = { hidden: false }, boite = new Map();
const ctx = { PLK: null, PLPA: false, AM: undefined, mgm: undefined, prefs: () => pf, bgOn: () => false, apply: () => applis++, document: doc, Math, Date: { now: () => now * 1000 }, console, Promise, Map, Set, Float32Array, Error,
  setTimeout: (f, ms) => (Q.push({ t: now + ms / 1000, f, id: ++id }), id), clearTimeout: (i) => (Q = Q.filter((q) => q.id !== i)),
  fetch: async (u) => { lus.push(u); if (panne) throw Error("hors ligne"); const f = u.split("?")[0]; ok(fs.existsSync(path.join(R, f)), "fichier présent : " + f); const r = { ok: true, arrayBuffer: async () => ({ ok: 1, nom: f }), clone: () => r }; return r; },
  caches: { open: async (n) => (ok(n === "apl-sons-1", "bon cache"), { match: async (u) => boite.get(u), put: async (u, r) => boite.set(u, r), keys: async () => [...boite.keys()].map((url) => ({ url: "https://x/" + url, k: url })), delete: async (k) => boite.delete(k.k) }) } };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["shared/salons/aide-les-poissons/musique.js", "games/pose-tuyaux/musique.js", "games/reunis-les-familles/musique.js", "games/bons-voisins/musique.js"]) vm.runInContext(lireF(f), ctx);
const A = ctx.APLM, M = { tuyaux: [ctx.tuyMu, ctx.tuyMus], familles: [ctx.fmyMu, ctx.fmyMus], voisins: [ctx.vsnMu, ctx.vsnMus] };
const souffle = () => new Promise((r) => setImmediate(r));
async function avance(d, pas = 0.05) {
  for (const fin = now + d; now < fin - 1e-9; ) {
    const T = Math.min(fin, now + pas);
    for (;;) { Q.sort((a, b) => a.t - b.t || a.id - b.id); if (!Q.length || Q[0].t > T) break; const q = Q.shift(); now = Math.max(now, q.t); q.f(); }
    now = T;
    if (Object.values(M).some(([m]) => m.lit)) await souffle();
  }
}
const vivantes = () => J.filter((s) => s.t <= now && s.fin > now);
(async () => {
  /* partitions : mesures, hauteurs, notes doublées, demi-tons et tritons frappés ensemble */
  for (const g in M) {
    const S = A.P[g];
    ok(S.accords.length === S.mesures, g + " : un accord par mesure");
    for (const tour of [0, 1]) for (let m = 0; m < S.mesures; m++) {
      const N = A.notes(g, m, tour);
      N.forEach((e, i) => {
        ok(e.n > 30 && e.n <= 81 && e.v > 0 && e.d > 0 && isFinite(e.t) && isFinite(e.c), g + " mesure " + (m + 1) + " : note valable");
        for (let j = 0; j < i; j++) Math.abs(N[j].t - e.t) < 0.1 && ok(![0, 1, 11].includes(Math.abs(N[j].n - e.n)), g + " mesure " + (m + 1) + " : ni doublon ni frottement");
      });
    }
    A.FICHIERS[g].forEach((f) => ok(A.TABLE[f], "table du fichier " + f));
  }
  const [t, tM] = M.tuyaux;
  /* avant le premier toucher : pas de contexte audio, rien ne casse, rien n'est lu */
  tM(true); await avance(1); ok(!lus.length && !J.length, "rien avant le premier toucher");
  ctx.AM = AC; ctx.mgm = node();
  pf.music = false; await avance(1); ok(!lus.length, "musique coupée : aucun son lu");
  pf.music = true; await avance(1);
  ok(lus.length === 3 && ["fond", "vents", "tuyaux"].every((f) => lus.some((u) => u.includes("/" + f + ".ogg"))), "seulement les sons du jeu : " + lus);
  ok(J.length > 8, "la musique part"); ok(boite.size === 3, "sons gardés hors ligne");
  /* deux tours sans trou : toujours au moins 5 voix tenues */
  let mini = 99, maxi = 0;
  for (let k = 0; k < 2 * 127 * 4; k++) { await avance(0.25); if (k > 8) { mini = Math.min(mini, vivantes().filter((s) => s.loop).length); maxi = Math.max(maxi, vivantes().length); } }
  ok(mini >= 5, "le fond ne s'arrête jamais (" + mini + " voix)"); ok(maxi <= 40, "au plus 40 sons ensemble (" + maxi + ")"); ok(t.tour >= 1, "la boucle reprend");
  /* set(true) répété (niveau suivant) : rien ne recommence */
  const S0 = t.S; tM(true); await avance(1); ok(t.S === S0, "le niveau suivant ne relance pas la musique");
  /* musique coupée puis remise dans les réglages */
  pf.music = false; t.vol(false); ok(t.L.out.gain.cible === 0, "coupée : silence"); const n1 = J.length; await avance(6); ok(J.length === n1, "coupée : aucune nouvelle note");
  pf.music = true; t.vol(true); await avance(2); ok(J.length > n1 && t.S !== S0, "remise : nouvelle séance"); ok(vivantes().filter((s) => s.loop).length <= 20, "fond jamais en double");
  /* appli cachée */
  doc.hidden = true; await avance(2); const n2 = J.length; await avance(5); ok(J.length === n2, "appli cachée : aucune nouvelle note"); doc.hidden = false; await avance(1); ok(J.length > n2, "retour dans l'appli : la musique reprend");
  /* sortie du jeu */
  const m0 = t.m; tM(false); const n3 = J.length; await avance(1); ok(J.length === n3 && !vivantes().length && t.L.out.gain.cible === 0, "sortie : tout s'éteint");
  tM(true); await avance(1); ok(Math.abs(t.m - m0) <= 1, "retour rapide : on reprend où on en était"); tM(false); await avance(1);
  /* d'un jeu à l'autre : une seule musique, les sons communs ne sont pas relus */
  lus.length = 0; M.familles[1](true); await avance(2); ok(lus.length === 1 && lus[0].includes("familles"), "seul le fichier manquant est lu : " + lus);
  M.familles[1](false); M.voisins[1](true); await avance(2); ok([M.tuyaux, M.familles, M.voisins].filter(([m]) => m.on).length === 1, "une seule musique à la fois"); M.voisins[1](false);
  /* mémoire rendue, puis relue du cache */
  await avance(185, 1); ok(!Object.keys(A.SONS).length, "sons libérés 3 min après la sortie");
  lus.length = 0; panne = 1; tM(true); await avance(1); ok(t.on && !lus.length && Object.keys(A.SONS).length === 3, "hors ligne : joués depuis le cache"); tM(false); await avance(185, 1);
  /* sons introuvables : la musique de l'appli revient, puis nouvel essai */
  boite.clear(); applis = 0; tM(true); await avance(1); ok(!t.on && applis >= 2 && !Object.keys(A.SONS).length, "sons introuvables : la musique de l'appli reprend");
  panne = 0; tM(true); await avance(1); ok(t.on && t.S, "nouvel essai réussi");
  /* bascules très rapides */
  for (let i = 0; i < 9; i++) { tM(i % 2 === 0); await avance(0.05); } await avance(1); ok(t.on && vivantes().filter((s) => s.loop).length <= 10, "bascules rapides : une seule séance"); tM(false); await avance(2);
  /* lobby : la musique du jeu de la grande bulle, une seule à la fois, sans coupure du lobby au niveau et au retour */
  const joue = () => Object.keys(M).filter((g) => M[g][0].on).join(), nv = (g) => (A.theme(null), A.theme(g)); // nv() coupe tout avant chaque page
  pf.music = true; nv("tuyaux"); await avance(2); ok(joue() === "tuyaux" && vivantes().length, "lobby : la musique du jeu choisi");
  const S1 = t.S, G1 = t.L.out.gain; let trou = 99;
  for (const f of [() => A.theme("tuyaux"), () => nv("tuyaux"), () => nv("tuyaux"), () => nv("tuyaux")]) { f(); for (let i = 0; i < 20; i++) { await avance(0.1); trou = Math.min(trou, vivantes().filter((q) => q.loop).length); } }
  ok(t.S === S1 && trou >= 5 && G1.cible > 0.5, "niveau, victoire, retour au lobby : la même musique continue (" + trou + " voix)");
  for (const [de, a] of [["tuyaux", "voisins"], ["voisins", "familles"], ["familles", "tuyaux"], ["tuyaux", "familles"], ["familles", "voisins"], ["voisins", "tuyaux"]]) {
    const av = vivantes(), k = J.length, t0 = now; A.theme(a); await avance(3); const N = J.slice(k);
    ok(joue() === a && N.length > 5, "échange " + de + " vers " + a + " : la nouvelle joue");
    ok(av.every((q) => q.fin <= t0 + 0.8) && N.every((q) => q.t >= t0 + 0.45), "échange " + de + " vers " + a + " : jamais deux musiques ensemble");
    ok(M[de][0].L.out.gain.cible === 0, "échange " + de + " vers " + a + " : l'ancienne est éteinte");
  }
  for (const g of ["familles", "voisins", "tuyaux", "familles", "tuyaux", "voisins"]) { nv(g); await avance(0.12); }
  await avance(1.5); ok(joue() === "voisins" && vivantes().filter((q) => q.loop).length <= 10, "échanges très rapides : une seule musique");
  ctx.PLK = "canal"; nv("familles"); await avance(1); ok(joue() === "" && !vivantes().length, "une autre musique du lecteur : le lobby se tait");
  ctx.PLK = "voisins"; nv("familles"); await avance(1); ok(joue() === "voisins", "celle du lecteur reste"); ctx.PLK = null;
  nv("familles"); pf.music = false; await avance(1); M.familles[0].vol(false); const n4 = J.length; nv("tuyaux"); await avance(2); ok(J.length === n4, "musique coupée : rien dans le lobby"); pf.music = true; await avance(1); ok(J.length > n4, "remise dans le lobby : elle part");
  A.theme(null); await avance(1); ok(joue() === "" && !vivantes().length && t.L.out.gain.cible === 0, "page Jeux : silence, la musique de l'appli reprend");
  const T = ["fond", "vents", "tuyaux", "familles", "voisins"].reduce((a, f) => a + fs.statSync(path.join(R, "musiques/poissons", f + ".ogg")).size, 0);
  console.log(bad ? "bad " + bad : "OK musiques d'Aide les poissons (3 partitions, " + Math.round(T / 1000) + " Ko de sons, " + mini + " voix de fond au moins, " + maxi + " sons ensemble au plus)");
  process.exit(bad ? 1 : 0);
})();
