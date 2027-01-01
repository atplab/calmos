// Les sons : de vrais enregistrements (voir « Sources »). Chaque couche rejoue des extraits de 18 à 36 s pris au hasard,
// (deux à la fois, un à gauche, un à droite : un fichier mono suffit pour un son large)
// qui se fondent l'un dans l'autre : il n'y a pas de point de boucle, et le mélange n'est jamais deux fois le même.
const SON = {
  ac: null, gros: null, buf: {}, L: [], coupe: false, vol: .85, jeu: 0, poids: 0, vus: new Set(),
  demarrer() {
    if (this.ac) { this.ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    this.ac = new A({ latencyHint: SONLAT.mus }); this.gros = this.ac.createGain(); this.gros.gain.value = 0; this.gros.connect(this.ac.destination); this.regler(2);
  },
  regler(t = .6, k = 1) {
    MUS.fondre(t, this.coupe ? 0 : this.vol * k); if (!this.ac) return; const n = this.ac.currentTime, g = this.gros.gain;
    g.cancelScheduledValues(n); g.setTargetAtTime(this.coupe ? 0 : this.vol * k, n, t / 3);
  },
  async charger(n) {
    if (!this.buf[n]) this.buf[n] = FAP.prend("escale/son/" + n + ".webm").then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => { if (!this.vus.has(n)) { this.vus.add(n); this.poids += b.byteLength; } return b; }).then(b => this.ac.decodeAudioData(b));
    return this.buf[n];
  },
  // couches : [{ n: fichier, g: volume ou fonction(), f: passe-bas en Hz (facultatif) }]
  async scene(C) {
    if (!this.ac) return; const cle = x => x.id || x.n, no = ++this.jeu, gard = this.L.filter(c => C.some(d => cle(d) === cle(c))), vieux = this.L.filter(c => !gard.includes(c)); this.L = gard;
    for (const c of gard) { const d = C.find(d => cle(d) === cle(c)); c.g = d.g; if (c.fil) c.fil.frequency.setTargetAtTime(d.f || 18000, this.ac.currentTime, .8); c.att && this.lancer(c, no); }
    C = C.filter(d => !gard.some(c => cle(c) === cle(d)));
    for (const c of vieux) { c.fin = true; c.out.gain.setTargetAtTime(0, this.ac.currentTime, .6); c.tm.forEach(clearTimeout); }
    setTimeout(() => { for (const c of vieux) { c.src.forEach(s => { try { s.stop(); } catch (e) {} }); c.out.disconnect(); }
      const garde = new Set(this.L.map(c => c.n)); for (const k in this.buf) garde.has(k) || delete this.buf[k]; }, 3200);
    for (const d of C) {
      const c = { ...d, tm: [], src: new Set(), out: this.ac.createGain() }; c.out.gain.value = 0;
      c.fil = this.ac.createBiquadFilter(); c.fil.type = "lowpass"; c.fil.frequency.value = d.f || 18000; c.fil.Q.value = .4; c.ent = c.fil; c.fil.connect(c.out);
      c.cote = [-.75, .75].map(x => { if (!this.ac.createStereoPanner) return c.ent; const p = this.ac.createStereoPanner(); p.pan.value = x; p.connect(c.ent); return p; });
      c.out.connect(this.gros); this.L.push(c);
c.att = true; this.lancer(c, no);
    }
  },
  lancer(c, no) { this.charger(c.n).then(b => { if (no !== this.jeu || c.fin || !c.att) return; c.att = false; this.extrait(c, b, 0, 1.5); this.extrait(c, b, 1, 2.5); this.suivre(); }).catch(() => { delete this.buf[c.n]; }); },
  extrait(c, b, k, monte = 6) {
    if (c.fin) return; const t = this.ac.currentTime + .05, X = 6, du = Math.min(b.duration - .3, 18 + Math.random() * 18), off = Math.random() * (b.duration - du - .1);
    const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; s.connect(g); g.connect(c.cote[k]);
    const cr = (n, up) => Float32Array.from({ length: 33 }, (_, i) => up ? Math.sin(i / 32 * Math.PI / 2) : Math.cos(i / 32 * Math.PI / 2));
    g.gain.setValueCurveAtTime(cr(0, 1), t, monte); g.gain.setValueCurveAtTime(cr(0, 0), t + du - X, X);
    s.start(t, Math.max(0, off), du); c.src.add(s); s.onended = () => { c.src.delete(s); g.disconnect(); };
    c.tm[k] = setTimeout(() => this.extrait(c, b, k), (du - X) * 1000);
  },
  // la couche qui respire : un vrai vent, plus fort et plus clair quand les poumons se remplissent
  souffle(k, p) { const c = this.ac && this.L.find(c => c.id === "souffle"); if (!c) return; const n = this.ac.currentTime; c.out.gain.setTargetAtTime((.05 + .60 * k) * p, n, .18); c.fil.frequency.setTargetAtTime(320 + 1500 * k * k, n, .18); },
  suivre() { // appelé souvent : les volumes suivent l'image (la pluie qui faiblit s'entend faiblir)
    if (!this.ac) return; const n = this.ac.currentTime;
    for (const c of this.L) if (!c.vif) c.out.gain.setTargetAtTime(Math.max(0, typeof c.g === "function" ? c.g() : c.g), n, .7);
  }
};

// Les musiques de fond : facultatives, donc téléchargées seulement si on le demande, puis gardées dans le téléphone.
// Écrites pour Calmos, jouées avec de vraies notes enregistrées (voir « Sources »). 8 minutes chacune, puis elles recommencent.
// nuit : écrites pour s'endormir (outils/musiques-nuit/composer.py), 12 minutes, dont seule la 2e moitié, la plus calme, revient toute la nuit.
const MUSIQUES = {
  piano: { f: "piano-1", nom: "Piano", d: "Très lent et feutré, il ralentit peu à peu", o: 6600844, v: "3", calme: 240 },
  nappe: { f: "cordes-1", nom: "Cordes", d: "Violons et violoncelles, très lents", o: 6442979, v: "2" },
  harpe: { f: "harpe-1", nom: "Harpe", d: "Une berceuse grave qui ralentit peu à peu", o: 6693936, v: "3", calme: 240 },
  velours: { f: "velours-1", nom: "Velours", d: "Un seul accord, très doux, qui ne change jamais", o: 4951238, v: "1", calme: 360, nuit: 1 },
  flute: { f: "flute-1", nom: "Flûte grave", d: "Une note à la fois, de plus en plus lente", o: 5202023, v: "1", calme: 360, nuit: 1 },
  lointain: { f: "lointain-1", nom: "Piano lointain", d: "Quelques notes étouffées, comme d’une autre pièce", o: 4988894, v: "1", calme: 360, nuit: 1 },
  maree: { f: "maree-1", nom: "Marée", d: "Elle monte et se retire, comme un souffle lent", o: 4944108, v: "1", calme: 360, nuit: 1 },
  abysse: { f: "abysse-1", nom: "Abysse", d: "Le plus grave et le plus sombre", o: 5040197, v: "1", calme: 360, nuit: 1 }
};
const MUS = {
  // app Android : hors de l’app et de ses mises à jour, à l’adresse de son contenu (ESC_MUS, écrit par scripts/build-www.js), comme les musiques d’aquarium
  url(k) { const f = MUSIQUES[k].f, h = window.ESC_MUS && ESC_MUS[f]; return h ? "https://atplab.github.io/calmos-updates/f/" + h + "?m=" + f : "escale/musiques/" + f + ".webm"; },
  k: null, e: null, but: 0, tm: 0, la: {}, cours: {}, vue: () => {},
  // ---------- rangement dans le téléphone ----------
  base() { return this.db || (this.db = new Promise((ok, non) => { const r = indexedDB.open("calmos-escale", 1); r.onupgradeneeded = () => r.result.createObjectStore("musiques"); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); })); },
  async boite(mode, f) { const d = await this.base(); return new Promise((ok, non) => { const t = d.transaction("musiques", mode), r = f(t.objectStore("musiques")); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => non(t.error); }); },
  async ouvrir() { try { for (const c of await this.boite("readonly", s => s.getAllKeys())) { const [k, v] = c.split("|"); if (MUSIQUES[k] && v === MUSIQUES[k].v) { const b = await this.boite("readonly", s => s.get(c)); b && (this.la[k] = URL.createObjectURL(b)); } else await this.boite("readwrite", s => s.delete(c)); } } catch (e) {} this.vue(); },
  async telecharger(k) {
    if (this.la[k] || this.cours[k]) return; this.cours[k] = .001; this.vue();
    try { const r = await fetch(this.url(k)); if (!r.ok) throw Error(r.status); const l = r.body.getReader(), L = []; let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; L.push(value); n += value.length; this.cours[k] = Math.min(.99, n / MUSIQUES[k].o); this.vue(); }
      const b = new Blob(L, { type: "audio/webm" }); this.la[k] = URL.createObjectURL(b); delete this.cours[k]; try { await this.boite("readwrite", s => s.put(b, k + "|" + MUSIQUES[k].v)); } catch (e) {} } // pas de place : elle reste là jusqu'à la fermeture
    catch (e) { delete this.cours[k]; this.rate = k; } this.vue(); return !!this.la[k];
  },
  async retirer() { this.choisir(null); for (const k in this.la) { const u = this.la[k]; setTimeout(() => URL.revokeObjectURL(u), 5000); } this.la = {}; try { await this.boite("readwrite", s => s.clear()); } catch (e) {} this.vue(); },
  // ---------- lecture pendant qu'on regarde ----------
  choisir(k) { if (k === this.k && this.e) return; this.k = k && this.la[k] ? k : null; const v = this.e; if (v) { this.e = null; clearInterval(this.tm); const i = setInterval(() => { v.volume = Math.max(0, v.volume - .03); if (!v.volume) { clearInterval(i); v.pause(); v.removeAttribute("src"); v.load(); } }, 80); }
    if (!this.k) return; const e = this.e = new Audio(this.la[k]); e.loop = true; e.volume = 0; this.fondre(3, SON.coupe ? 0 : SON.vol); },
  fondre(t, v) { this.but = Math.min(1, v * .62); clearInterval(this.tm); const e = this.e; if (!e) return; if (this.but > 0 && e.paused && !document.hidden) e.play().catch(() => {}); const a = e.volume, d = performance.now(), n = Math.max(.05, t) * 1000, b = this.but;
    this.tm = setInterval(() => { const x = Math.min(1, (performance.now() - d) / n); e.volume = a + (b - a) * x; if (x === 1) { clearInterval(this.tm); b || e.pause(); } }, 80); },
  veille(o) { const e = this.e; if (!e) return; if (o) e.pause(); else if (this.but > 0) e.play().catch(() => {}); }
};

// Le repère du souffle, pour les yeux fermés : des notes de harpe qui montent (inspire) ou qui descendent (expire), réparties sur
// tout le temps du souffle, au-dessus d'un lit de cordes dont le volume suit les poumons. Retiens : les cordes seules. Pause : rien.
const REPERE = {
  b: null, out: null, lit: null, src: null, tm: [], f: .8,
  async pret() { if (!this.b) this.b = Promise.all(["rep-notes", "rep-cordes"].map(n => FAP.prend("escale/son/" + n + ".webm").then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); }).then(a => SON.ac.decodeAudioData(a)))).catch(e => { this.b = null; throw e; }); return this.b; },
  async debut(f) { this.f = f; const [, c] = await this.pret(); if (!this.out) { this.out = SON.ac.createGain(); this.out.connect(SON.ac.destination); } this.arret(0); this.out.gain.setTargetAtTime(this.f, SON.ac.currentTime, .1);
    this.lit = SON.ac.createGain(); this.lit.gain.value = 0; this.lit.connect(this.out); this.src = SON.ac.createBufferSource(); this.src.buffer = c; this.src.loop = true; this.src.connect(this.lit); this.src.start(); },
  note(i, g = 1, dans = 0) { this.b && this.b.then(([n]) => { if (!this.out) return; const a = SON.ac, s = a.createBufferSource(), v = a.createGain(); v.gain.value = g; s.buffer = n; s.connect(v); v.connect(this.out); s.start(a.currentTime + dans, i * 4, 3.95); }); },
  // une étape commence : l = son nom, d = sa durée
  temps(l, d) { this.tm.forEach(clearTimeout); this.tm = []; const m = { Inspire: [0, 1, 2, 4, 5], "Encore un peu": [5], Expire: [5, 4, 3, 2, 1, 0] }[l]; if (!m) return;
    const n = Math.max(1, Math.min(m.length, Math.round(d / 1.15))), L = n === m.length ? m : Array.from({ length: n }, (_, i) => m[Math.round(i * (m.length - 1) / Math.max(1, n - 1))]); // toujours de la première à la dernière note
    L.forEach((x, i) => this.tm.push(setTimeout(() => this.note(x, i ? .72 : 1), i * d / n * 1000))); },
  suivre(k) { this.lit && this.lit.gain.setTargetAtTime(.04 + .5 * k, SON.ac.currentTime, .15); },
  fin() { this.tm.forEach(clearTimeout); this.tm = []; [4, 2, 0].forEach((x, i) => this.note(x, .8 - i * .15, .6 + i * 1.3)); this.arret(6); },
  arret(t) { this.tm.forEach(clearTimeout); this.tm = []; const l = this.lit, s = this.src; this.lit = this.src = null; if (!l) return; l.gain.setTargetAtTime(0, SON.ac.currentTime, Math.max(.05, t / 4)); setTimeout(() => { try { s.stop(); } catch (e) {} l.disconnect(); }, t * 1000 + 400); }
};
