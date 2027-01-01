// Dormir : le téléphone ne dessine plus rien et ne calcule plus rien. On prépare UNE fois 4 minutes de son, puis un simple lecteur
// audio les joue (comme une musique) : il continue écran éteint, avec ses boutons sur l'écran de verrouillage.
// On peut en mélanger plusieurs : e = ce qui ramène chaque son à la même force (mesuré), pour que le dosage soit le même partout.
// Chaque son = les mêmes enregistrements que les lieux, adoucis : ni oiseaux, ni aigus, ni bruit soudain.
const NUITS = {
  pluie: { nom: "La pluie", img: "pluie", son: [["pluie", .60, 9000]], f: .70, e: 0.79 },
  toit: { nom: "La pluie sur le toit", img: "toit", son: [["toit", .60, 7000]], f: .75, e: 0.83 },
  vagues: { nom: "Les vagues", img: "soleil", son: [["bruit", .60, 9000, { l: 1 }], ["mer", .37, 3200, { l: 1, h: 1 }]], e: 1.04 }, // un fond grave qui ne bouge pas, et la vraie mer qui va et vient dessus
  vent: { nom: "Le vent dans les arbres", img: "foret", son: [["arbre", .55, 2800], ["vent", .35, 800]], e: 1.04 },
  ruisseau: { nom: "Le ruisseau", img: "riviere", son: [["ruisseau", .60, 3000], ["arbre", .14, 1800]], e: 1.59 },
  nuit: { nom: "La nuit d’été", img: "lune", son: [["nuit", .50, 5000], ["arbre", .22, 1500]], e: 1.4 },
  feu: { nom: "Le feu, pluie au loin", img: "bougie", son: [["feu", .50, 3000], ["pluie", .34, 900]], e: 1.3 },
  chute: { nom: "La cascade au loin", img: "cascade", son: [["chute", .50, 1300], ["arbre", .12, 1300]], e: 1.54 },
  bruit: { nom: "Bruit blanc doux", img: "neige", son: [["bruit", .60, 9000, { l: 1 }]], e: 1.07 },
  brun: { nom: "Bruit grave", img: "montagne", son: [["bruit", .60, 380, { l: 1 }]], f: .85, e: 0.89 }
};
const NUIT_DE = { lac: "vagues", riviere: "ruisseau", cascade: "ruisseau", soleil: "vagues", feuilles: "nuit", foret: "vent", montagne: "vent", neige: "vent", hiver: "vent", aurore: "vent", lune: "nuit", pluie: "pluie", bougie: "feu" };
const DODO = {
  on: false, fini: false, pause: false, stop: 0, m: 30, a: null, b: null, c: null, d: null, depuis: 0, url: null, tic: 0, HZ: 24000, DUREE: 240, X: 8, quand: null,
  // ---------- le mélange, calculé d'un coup ----------
  async preparer(ks, cl = .5) { // ks : { son: dosage } ; cl : 0 = plus doux, .5 = tel quel, 1 = plus clair
    const K = Object.keys(ks), fo = K.reduce((a, k) => a + (NUITS[k].f || 1), 0) / K.length, A = window.OfflineAudioContext || window.webkitOfflineAudioContext, D = this.DUREE, ac = new A(2, D * this.HZ, this.HZ), tout = ac.createGain();
    const cp = ac.createDynamicsCompressor(); cp.threshold.value = -20; cp.ratio.value = 3; cp.knee.value = 12; cp.attack.value = .006; cp.release.value = .5; const cou = ac.createBiquadFilter(); cou.type = "highshelf"; cou.frequency.value = 1300; cou.gain.value = 20 * (cl - .5); tout.connect(cou); cou.connect(cp);
    cp.connect(ac.destination);
    const co = up => Float32Array.from({ length: 65 }, (_, i) => up ? Math.sin(i / 64 * Math.PI / 2) : Math.cos(i / 64 * Math.PI / 2)), M = co(1), B = co(0);
    const vag = []; for (let t = 0; t < D + 2;) { const T = 10 + 5 * Math.random(); vag.push([t, T, .55 + .45 * Math.random(), Math.random() < .5 ? .7 : -.7]); t += T; } // une vague toutes les 10 à 15 s, jamais deux pareilles
    const houle = (p, x, f, v) => { const g = ac.createGain(), l = ac.createBiquadFilter(); l.type = "lowpass"; l.Q.value = .3; p.connect(l); l.connect(g); g.connect(v); g.gain.value = .14; l.frequency.value = f * .35;
      for (const [t, T, h, c] of vag) { const o = Math.max(0, t + 1 + c * x), y = Array.from({ length: 49 }, (_, i) => { const u = i / 48; return h * (u < .38 ? Math.sin(u / .38 * Math.PI / 2) ** 2 : Math.cos((u - .38) / .62 * Math.PI / 2) ** 2); }); if (o + T > D) break; g.gain.setValueCurveAtTime(Float32Array.from(y, q => .14 + .86 * q), o, T - 1.45); l.frequency.setValueCurveAtTime(Float32Array.from(y, q => f * (.35 + .65 * q)), o, T - 1.45); } }; // elle monte en 4 s, se retire en 7, et passe d'une oreille à l'autre
    await Promise.all(K.flatMap(k => NUITS[k].son.map(([n, g, f, O = {}]) => [n, g * ks[k] * (NUITS[k].e || 1), f, O])).map(async ([n, g, f, O]) => {
      const r = await FAP.prend("escale/son/" + n + ".webm"); if (!r.ok) throw Error(n); const b = await ac.decodeAudioData(await r.arrayBuffer());
      const fi = ac.createBiquadFilter(), v = ac.createGain(); fi.type = "lowpass"; fi.frequency.value = Math.min(11000, f * 4 ** (2 * cl - 1)); fi.Q.value = .4; v.gain.setValueAtTime(g, 0);
      for (let t = 25; t < D - 20; t += 25) v.gain.linearRampToValueAtTime(g * (.86 + .28 * Math.random()), t); v.gain.linearRampToValueAtTime(g, D); fi.connect(v); v.connect(tout);
      for (const x of O.l ? [-1, 1] : [-.75, .75]) { const p = ac.createStereoPanner(); p.pan.value = x; O.h ? houle(p, x, fi.frequency.value, fi) : p.connect(fi);
        for (let t = 0; t < D - .5;) { const du = Math.min(b.duration - .3, 18 + Math.random() * 18, D - t), F = Math.min(6, du / 2 - .05), s = ac.createBufferSource(), e = ac.createGain(); s.buffer = b; s.connect(e); e.connect(p);
          t > 0 ? e.gain.setValueCurveAtTime(M, t, F) : e.gain.setValueAtTime(1, 0); t + du < D - .5 && e.gain.setValueCurveAtTime(B, t + du - F, F); s.start(t, Math.random() * Math.max(0, b.duration - du - .1), du); if (t + du >= D - .5) break; t += du - F; } }
    }));
    const r = await ac.startRendering(), G = r.getChannelData(0), H = r.getChannelData(1), n = G.length; let q = 0, mx = 0;
    for (let i = 0; i < n; i += 3) { q += G[i] * G[i] + H[i] * H[i]; mx = Math.max(mx, Math.abs(G[i]), Math.abs(H[i])); }
    const vol = Math.min(.07 * fo / Math.sqrt(q / (n / 3 * 2) + 1e-12), .92 / (mx + 1e-6)), w = new DataView(new ArrayBuffer(44 + n * 4)), T = (o, s) => [...s].forEach((c, i) => w.setUint8(o + i, c.charCodeAt(0))); // la même force pour tous les sons
    T(0, "RIFF"); w.setUint32(4, 36 + n * 4, true); T(8, "WAVEfmt "); w.setUint32(16, 16, true); w.setUint16(20, 1, true); w.setUint16(22, 2, true); w.setUint32(24, this.HZ, true); w.setUint32(28, this.HZ * 4, true); w.setUint16(32, 4, true); w.setUint16(34, 16, true); T(36, "data"); w.setUint32(40, n * 4, true);
    const Z = new Int16Array(w.buffer, 44), xf = this.X * this.HZ;
    for (let i = 0; i < n; i++) { const e = vol * 32767 * (i < xf ? Math.sin(i / xf * Math.PI / 2) : i > n - xf ? Math.sin((n - i) / xf * Math.PI / 2) : 1); Z[2 * i] = Math.max(-32767, Math.min(32767, G[i] * e)); Z[2 * i + 1] = Math.max(-32767, Math.min(32767, H[i] * e)); }
    this.mesure = { rms: q, mx, vol }; return new Blob([w.buffer], { type: "audio/wav" });
  },
  // ---------- la lecture ----------
  titre() { const M = this.mu && T(MUSIQUES[this.mu].nom), n = this.ks.map((k, i) => { const x = T(NUITS[k].nom); return i ? x[0].toLowerCase() + x.slice(1) : x; }).join(", "); return !M ? n : !n ? M : T("{a} avec {b}", { a: n, b: M.toLowerCase() }); },
  img() { return "escale/img/v/" + (this.ks[0] ? NUITS[this.ks[0]].img : "aurore") + ".webp"; },
  // N = [a, b] : la nature, deux lecteurs qui se relaient ; c : la musique, lue directement dans son fichier. L'un des deux peut manquer.
  // ef : la musique s'efface entre 40 et 50 minutes, les sons restent
  async lancer(ks, m, vol, mu = null, eq = .5, cl = .5, ef = false) {
    const f = Object.keys(ks).length ? await this.preparer(ks, cl) : null; this.vider(); this.mu = mu; this.url = f && URL.createObjectURL(f); this.ks = Object.keys(ks); this.ef = ef && !!f; this.t = 0; this.vu = Date.now(); this.m = m; this.vol = vol; this.fini = this.pause = false; this.stop = Date.now() + m * 6e4;
    this.gn = mu ? Math.min(1, 2 * (1 - eq)) : 1; this.gm = f ? Math.min(1, 2 * eq) : 1;
    // « loop » est un filet de sécurité : si la page est mise en veille, le lecteur recommence tout seul
    const lecteur = (u, g) => { const e = new Audio(u); e.loop = true; e.preload = "auto"; e.volume = 0; e.ontimeupdate = () => this.pas(); return e; };
    if (f) { this.a = lecteur(this.url, this.gn); this.b = lecteur(this.url, this.gn); } if (mu) { this.c = lecteur(MUS.la[mu], this.gm); if (MUSIQUES[mu].calme) { this.d = lecteur(MUS.la[mu], 0); this.d.preload = "metadata"; } } this.depuis = 0;
    await Promise.all([this.a, this.c].map(e => e && e.play())); this.on = true; this.media(); this.service = await this.fond(); this.tic = setInterval(() => this.pas(), 5000); this.pas();
  },
  pas() { // appelé quelques fois par seconde par le lecteur, et toutes les 5 s sinon : rien d'autre ne tourne
    if (!this.on || this.pause) return; const no = Date.now(), r = this.stop - no, D = this.DUREE; this.t += Math.min(no - this.vu, 6e4); this.vu = no; if (r <= 0) { this.auBout = true; return this.finir(); }
    const F = Math.min(48e4, this.m * 2e4), v = Math.min(1, this.vol) * (r < F ? (r / F) ** 1.6 : 1) * Math.min(1, this.t / 6e3), em = this.ef ? Math.max(0, Math.min(1, (3e6 - this.t) / 6e5)) : 1; // le son arrive en 6 s, et baisse si lentement à la fin (8 minutes) que le silence ne réveille pas
    for (const [e, g] of [[this.a, this.gn], [this.b, this.gn], [this.c, this.gm * em * (this.depuis ? Math.max(0, Math.min(1, (this.c.currentTime - this.depuis) / 7)) : 1)]]) if (e && Math.abs(e.volume - v * g) > .002) e.volume = v * g;
    if (!em && this.c && !this.c.paused) this.c.pause();
    // la musique ralentit et se vide peu à peu : après la première écoute, seule sa moitié la plus calme revient, en fondu
    if (em && this.d && this.c.duration && this.c.currentTime > this.c.duration - 7) { const x = this.c; this.c = this.d; this.d = x; this.depuis = MUSIQUES[this.mu].calme; this.c.volume = 0; this.c.currentTime = this.depuis; this.c.play().catch(() => { this.d = this.c; this.c = x; this.depuis = 0; }); }
    else if (this.d && !this.d.paused && (this.d.currentTime < 200 || this.c.currentTime > this.depuis + 8 && this.depuis)) this.d.pause();
    if (!this.a) return;
    if (this.a.currentTime >= D - this.X && this.b.paused) { this.b.currentTime = 0; const x = this.a; this.a = this.b; this.b = x; this.a.play().catch(() => { this.a = this.b; this.b = this.a; }); } // l'autre prend le relais en fondu : pas de point de boucle
    else if (!this.b.paused && this.a.currentTime > this.X + .1 && this.a.currentTime < D / 2) this.b.pause();
    else if (!this.b.paused && this.b.currentTime < D / 2 && this.a.currentTime > 1) this.b.pause();
  },
  fond() { return LECF.poser("dodo", { titre: this.titre(), texte: T("jusqu’à {h}", { h: this.heure() }), joue: !this.pause, image: this.img(), fin: this.stop }, { pause: () => this.pauser(), lecture: () => this.reprendre(), arreter: () => this.finir() }); },
  media() { const s = navigator.mediaSession; if (!s) return; try {
    s.metadata = new MediaMetadata({ title: this.titre(), artist: "Calmos · " + T("jusqu’à {h}", { h: this.heure() }), artwork: [{ src: new URL(this.img(), location.href).href, sizes: "240x320", type: "image/webp" }] });
    s.setActionHandler("play", () => this.reprendre()); s.setActionHandler("pause", () => this.pauser()); s.setActionHandler("stop", () => this.finir()); s.playbackState = "playing"; } catch (e) {} },
  heure() { return new Date(this.stop).toLocaleTimeString(Langue.code, { hour: "2-digit", minute: "2-digit" }).replace(/^(\d+):(\d+)$/, "$1 h $2"); },
  pauser() { if (!this.on) return; this.pause = true; for (const e of [this.a, this.b, this.c, this.d]) e && e.pause(); try { navigator.mediaSession.playbackState = "paused"; } catch (e) {} this.fond(); this.quand && this.quand(); },
  reprendre() { if (!this.on) return; if (Date.now() > this.stop) return this.finir(); this.pause = false; this.vu = Date.now(); for (const e of [this.a, this.ef && this.t > 3e6 ? null : this.c]) e && e.play().catch(() => {}); try { navigator.mediaSession.playbackState = "playing"; } catch (e) {} this.fond(); this.quand && this.quand(); },
  plus(m) { this.stop += m * 6e4; this.m = Math.max(this.m, m); this.pas(); this.media(); this.fond(); },
  finir() { if (!this.on) return; this.on = false; this.fini = true; this.a_ = this.heure(); this.vider(); this.quand && this.quand(); },
  vider() { clearInterval(this.tic); LECF.retirer("dodo"); for (const e of [this.a, this.b, this.c, this.d]) if (e) { e.ontimeupdate = null; e.pause(); e.removeAttribute("src"); e.load(); } this.a = this.b = this.c = this.d = null; if (this.url) URL.revokeObjectURL(this.url); this.url = null; const s = navigator.mediaSession; if (s) try { s.metadata = null; s.playbackState = "none"; for (const x of ["play", "pause", "stop"]) s.setActionHandler(x, null); } catch (e) {} }
};
