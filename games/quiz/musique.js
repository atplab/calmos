// Quiz « La Grande Bulle » : musique swing qui grandit avec la série de bonnes réponses (qzMu, qzMus)
// Niveau lv : 0 = piano, contrebasse, balais ; 1 = + trompette bouchée ; 2 = + la foule de Zeni qui tape des mains
// et des pieds ; 3 = + la mélodie au vibraphone. Une erreur ramène à 0. rep(ok) joue le son de réponse,
// fin() le final avec applaudissements. Tout est généré en Web Audio (démo : calmos/musique-quiz/).
var qzMu = {
  on: !1,
  L: null,
  T: 0,
  k: 0,
  nx: 0,
  lv: 0,
  pz: 0,
  off: 0,
  mf: (m) => 440 * Math.pow(2, (m - 69) / 12),
  S: {
  bpm: 100,
  sw: 0.66,
  CH: [
    [43, [55, 59, 62, 66]],
    [40, [55, 59, 62, 64]],
    [45, [55, 60, 64, 67]],
    [38, [54, 57, 60, 62]],
  ],
  KS: [0, 6],
  WALK: [
    [43, 47, 50, 52],
    [40, 43, 47, 44],
    [45, 48, 52, 51],
    [38, 42, 45, 44],
  ],
  BR: [
    [6, 2],
    [12, 1],
    [14, 2],
  ],
  ME: [
    [[0, 74, 2], [2, 71, 2], [4, 74, 2], [6, 78, 4], [12, 76, 2], [14, 74, 2]],
    [[0, 71, 3], [4, 67, 2], [6, 71, 2], [8, 74, 4], [14, 76, 2]],
    [[0, 72, 2], [2, 76, 2], [4, 79, 4], [10, 76, 2], [12, 72, 4]],
    [[0, 78, 2], [2, 76, 2], [4, 74, 2], [6, 72, 2], [8, 69, 2], [10, 66, 2], [12, 69, 4]],
  ],
  FA: [67, 71, 74, 79],
  FI: [43, [67, 71, 74, 78, 79]],

  },
  nz(a) {
    if (a.__qzN) return a.__qzN;
    const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate),
      c = b.getChannelData(0);
    for (let k = 0; k < c.length; k++) c[k] = Math.random() * 2 - 1;
    return (a.__qzN = b);
  },
  /* son de bruit filtré : f = fréquence, q, d = durée, v = volume */
  noise(a, o, t, ty, f, q, d, v, at) {
    const s = a.createBufferSource(),
      bf = a.createBiquadFilter(),
      g = a.createGain();
    s.buffer = this.nz(a);
    bf.type = ty;
    bf.frequency.value = f;
    bf.Q.value = q;
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(v, t + (at || 0.002));
    g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    s.connect(bf);
    bf.connect(g);
    g.connect(o);
    s.start(t, Math.random() * 1.5);
    s.stop(t + d + 0.05);
  },
  osc(a, o, t, ty, f, d, v, at, det) {
    const x = a.createOscillator(),
      g = a.createGain();
    x.type = ty;
    x.frequency.value = f;
    if (det) x.detune.value = det;
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(v, t + (at || 0.005));
    g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    x.connect(g);
    g.connect(o);
    x.start(t);
    x.stop(t + d + 0.05);
    return x;
  },
  /* piano électrique (funk), piano (swing) */
  keys(a, o, t, m, d, v) {
    const f = this.mf(m);
    this.osc(a, o, t, "sine", f, d + 0.25, v, 0.004);
    this.osc(a, o, t, "triangle", f, d * 0.6 + 0.1, v * 0.45, 0.003);
    this.osc(a, o, t, "sine", f * 4, 0.12, v * 0.12, 0.002);
  },
  bass(a, o, t, m, d, v, ty) {
    const f = this.mf(m),
      lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 4;
    lp.frequency.setValueAtTime(ty === "walk" ? 700 : 1600, t);
    lp.frequency.exponentialRampToValueAtTime(ty === "walk" ? 300 : 260, t + 0.15);
    lp.connect(o);
    this.osc(a, lp, t, ty === "walk" ? "triangle" : "sawtooth", f, d, v, 0.004);
    this.osc(a, o, t, "sine", f, d, v * 0.8, 0.004);
  },
  /* cuivres : deux dents de scie légèrement désaccordées, filtre qui s'ouvre */
  brass(a, o, t, m, d, v, mute) {
    const f = this.mf(m),
      lp = a.createBiquadFilter(),
      g = a.createGain();
    lp.type = "lowpass";
    lp.Q.value = 1.5;
    lp.frequency.setValueAtTime(f * 1.2, t);
    lp.frequency.exponentialRampToValueAtTime(f * (mute ? 3 : 6), t + 0.06);
    lp.frequency.exponentialRampToValueAtTime(f * (mute ? 2 : 3.5), t + d);
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.035);
    g.gain.linearRampToValueAtTime(v * 0.8, t + Math.max(0.05, d - 0.06));
    g.gain.exponentialRampToValueAtTime(1e-4, t + d + 0.12);
    lp.connect(g);
    g.connect(o);
    [-8, 8].forEach((dt) => {
      const x = a.createOscillator();
      x.type = "sawtooth";
      x.frequency.value = f;
      x.detune.value = dt;
      x.connect(lp);
      x.start(t);
      x.stop(t + d + 0.2);
    });
  },
  kick(a, o, t, v) {
    const x = a.createOscillator(),
      g = a.createGain();
    x.frequency.setValueAtTime(150, t);
    x.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(1e-4, t + 0.35);
    x.connect(g);
    g.connect(o);
    x.start(t);
    x.stop(t + 0.4);
  },
  snare(a, o, t, v) {
    this.noise(a, o, t, "bandpass", 2000, 0.8, 0.16, v);
    this.osc(a, o, t, "triangle", 190, 0.08, v * 0.6, 0.002);
  },
  clap(a, o, t, v) {
    [0, 0.011, 0.023].forEach((d, i) =>
      this.noise(a, o, t + d, "bandpass", 1300, 1.2, i === 2 ? 0.16 : 0.03, v),
    );
  },
  /* la foule de Zeni tape du pied : plusieurs pas presque ensemble */
  stomp(a, o, t, v) {
    for (let i = 0; i < 4; i++) {
      const d = Math.random() * 0.018;
      this.osc(a, o, t + d, "sine", 70 + Math.random() * 20, 0.16, v * 0.5, 0.004);
      this.noise(a, o, t + d, "lowpass", 400, 0.7, 0.1, v * 0.35);
    }
  },
  ride(a, o, t, v) {
    this.noise(a, o, t, "bandpass", 6500, 2.5, 0.35, v);
    this.osc(a, o, t, "sine", 5300, 0.4, v * 0.15, 0.001);
  },
  brush(a, o, t, v, d) {
    this.noise(a, o, t, "bandpass", 3200, 0.6, d, v, d * 0.4);
  },
  crash(a, o, t, v) {
    this.noise(a, o, t, "highpass", 4200, 0.5, 2.4, v);
    this.noise(a, o, t, "bandpass", 9000, 1, 1.6, v * 0.6);
  },
  /* erreur : un « bwoump » doux qui descend */
  faux(a, o, t) {
    [
      [0, 62, 57],
      [0.24, 57, 50],
    ].forEach(([d, m1, m2]) => {
      const x = a.createOscillator(),
        g = a.createGain(),
        lp = a.createBiquadFilter();
      x.type = "triangle";
      x.frequency.setValueAtTime(this.mf(m1), t + d);
      x.frequency.exponentialRampToValueAtTime(this.mf(m2), t + d + 0.3);
      lp.type = "lowpass";
      lp.frequency.value = 900;
      g.gain.setValueAtTime(1e-4, t + d);
      g.gain.exponentialRampToValueAtTime(0.22, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(1e-4, t + d + 0.42);
      x.connect(lp);
      lp.connect(g);
      g.connect(o);
      x.start(t + d);
      x.stop(t + d + 0.5);
    });
  },
  applaudir(a, o, t, d) {
    const sr = a.sampleRate,
      n = Math.ceil(sr * d),
      b = a.createBuffer(2, n, sr),
      L = b.getChannelData(0),
      R = b.getChannelData(1),
      env = (x) => Math.min(1, x / 0.6) * (x < d * 0.35 ? 1 : Math.pow(1 - (x - d * 0.35) / (d * 0.65), 1.6));
    for (let p = 0; p < 40; p++) {
      const fc = 700 + Math.random() * 1300,
        q = 1.5 + Math.random() * 2,
        w = (2 * Math.PI * fc) / sr,
        al = Math.sin(w) / (2 * q),
        cw = Math.cos(w),
        a0 = 1 + al,
        b0 = al / a0,
        a1 = (-2 * cw) / a0,
        a2 = (1 - al) / a0,
        per = 1 / (3.2 + Math.random() * 2.6),
        pan = Math.random(),
        gp = 0.35 + Math.random() * 0.3,
        tau = 0.006 + Math.random() * 0.01;
      let x = Math.random() * 0.25;
      while (x < d - 0.1) {
        const e = env(x);
        if (e > 0.02 && Math.random() > 0.04) {
          const s0 = Math.floor(x * sr),
            len = Math.floor(sr * 0.07),
            g = gp * e * (0.7 + Math.random() * 0.3);
          let x1 = 0,
            x2 = 0,
            y1 = 0,
            y2 = 0;
          for (let k = 0; k < len && s0 + k < n; k++) {
            const tk = k / sr,
              en = tk < 0.002 ? tk / 0.002 : Math.exp(-(tk - 0.002) / tau),
              xi = (Math.random() * 2 - 1) * en,
              y = b0 * xi - b0 * x2 - a1 * y1 - a2 * y2,
              v = (y * 0.92 + xi * 0.08) * g;
            x2 = x1;
            x1 = xi;
            y2 = y1;
            y1 = y;
            L[s0 + k] += v * (1 - pan * 0.7);
            R[s0 + k] += v * (0.3 + pan * 0.7);
          }
        }
        x += per * (0.85 + Math.random() * 0.3);
      }
    }
    const s = a.createBufferSource(),
      hp = a.createBiquadFilter(),
      g = a.createGain();
    hp.type = "highpass";
    hp.frequency.value = 300;
    const lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 4500;
    g.gain.value = 1.3;
    s.buffer = b;
    s.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    g.connect(o);
    s.start(t);
  },
  /* écran de bravo : roulement, deux coups d'accord, accord final, cymbale et applaudissements */
  fin_(a, o, t) {
    const [rt, ch] = this.S.FI;
    for (let i = 0; i < 16; i++) this.snare(a, o, t + i * 0.045, 0.03 + i * 0.008);
    const t1 = t + 0.75;
    [0, 0.3].forEach((d) => {
      this.kick(a, o, t1 + d, 0.8);
      ch.slice(0, 3).forEach((m) => this.brass(a, o, t1 + d, m, 0.14, 0.05));
    });
    const t2 = t1 + 0.6;
    this.kick(a, o, t2, 0.9);
    this.crash(a, o, t2, 0.22);
    this.bass(a, o, t2, rt, 2.2, 0.25);
    ch.forEach((m) => {
      this.brass(a, o, t2, m, 2.2, 0.04);
      this.keys(a, o, t2, m - 12, 2, 0.03);
    });
    this.applaudir(a, o, t2 + 0.05, 5);
  },
  /* vibraphone : sinus avec trémolo et une petite attaque claire */
  lead(a, o, t, m, d, v) {
    const f = this.mf(m),
      g = a.createGain(),
      tr = a.createOscillator(),
      tg = a.createGain();
    g.gain.value = 1;
    tr.frequency.value = 5.5;
    tg.gain.value = 0.35;
    tr.connect(tg);
    tg.connect(g.gain);
    g.connect(o);
    tr.start(t);
    tr.stop(t + d + 1);
    this.osc(a, g, t, "sine", f, d + 0.8, v, 0.003);
    this.osc(a, g, t, "sine", f * 4, 0.25, v * 0.25, 0.002);
  },

  /* une mesure de la boucle, la numéro k, au niveau lv */
  bar(a, o, t, k, lv) {
    /* version calme pour se concentrer : tempo lent, accords qui sonnent longtemps, basse sur 1 et 3,
       batterie aux balais très douce ; la série ajoute peu à peu une trompette feutrée, des claquements
       de doigts et le vibraphone, sans jamais monter fort */
    const S = this.S,
      sx = 60 / S.bpm / 4,
      ts = (s) => t + (s + (s % 4 === 2 ? S.sw : 0)) * sx,
      [, ch] = S.CH[k % 4];
    S.KS.forEach((s, i) => ch.forEach((m) => this.keys(a, o, ts(s) + 0.012 * i, m, sx * (i ? 4 : 7), i ? 0.028 : 0.04)));
    [0, 2].forEach((i) => this.bass(a, o, ts(i * 4), S.WALK[k % 4][i], sx * 7, 0.12, "walk"));
    [0, 4, 8, 12].forEach((s) => this.ride(a, o, ts(s), 0.03));
    [4, 12].forEach((s) => this.brush(a, o, ts(s) - 0.03, 0.045, 0.3));
    if (lv >= 1) S.BR.slice(0, 1).forEach(([s, l]) => ch.slice(1).forEach((m) => this.brass(a, o, ts(s), m + 12, sx * l * 1.2, 0.022, !0)));
    if (lv >= 2) [4, 12].forEach((s) => this.noise(a, o, ts(s), "bandpass", 2400, 2, 0.05, 0.08));
    if (lv >= 3) S.ME[k % 4].forEach(([s, m, l]) => this.lead(a, o, ts(s), m, sx * l * 0.9, 0.05));
    return sx * 16;
  },
  /* bonne réponse : arpège doux de vibraphone et petite clochette */
  bonne(a, o, t) {
    const F = this.S.FA;
    F.forEach((m, i) => this.lead(a, o, t + i * 0.07, m + 12, i === 3 ? 0.5 : 0.12, i === 3 ? 0.07 : 0.055));
    this.osc(a, o, t + 0.21, "sine", this.mf(F[3] + 24), 0.9, 0.018, 0.004);
  },
  build() {
    const a = void 0 !== AM ? AM : null;
    if (!a || void 0 === mgm || !mgm || this.L) return;
    const out = a.createGain(),
      cp = a.createDynamicsCompressor(),
      bus = a.createGain(),
      ir = a.createBuffer(2, a.sampleRate * 1.3, a.sampleRate),
      cv = a.createConvolver(),
      wet = a.createGain();
    out.gain.value = 0;
    cp.threshold.value = -14;
    cp.ratio.value = 3;
    cp.attack.value = 0.01;
    cp.release.value = 0.2;
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    }
    cv.buffer = ir;
    wet.gain.value = 0.16;
    bus.connect(cp);
    bus.connect(cv);
    cv.connect(wet);
    wet.connect(cp);
    /* filtre doux : moins d'aigus, pour une musique de fond qui ne fatigue pas */
    const lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3800;
    cp.connect(lp);
    lp.connect(out);
    out.connect(mgm);
    this.L = { out, bus };
  },
  joue() {
    return !!(this.on && this.L && void 0 !== AM && AM && prefs().music && (!document.hidden || bgOn()));
  },
  tick() {
    const a = AM,
      n = a.currentTime;
    if (n < this.pz) return;
    this.nx < n + 0.05 && (this.nx = n + 0.12);
    for (; this.nx < n + 0.5; ) this.nx += this.bar(a, this.L.bus, this.nx, this.k++, this.lv);
  },
  /* réponse au quiz : la série monte d'un cran ou retombe ; renvoie vrai si la musique a joué le son */
  rep(ok) {
    this.lv = ok ? Math.min(3, this.lv + 1) : 0;
    if (!this.joue()) return !1;
    /* la réponse suit le doigt : sortie des effets, avec la même douceur que la musique */
    const a = AC;
    if (!this.R) {
      const lp = a.createBiquadFilter();
      this.R = a.createGain();
      this.R.gain.value = 0.79;
      lp.type = "lowpass";
      lp.frequency.value = 3800;
      this.R.connect(lp);
      lp.connect(mg);
    }
    ok ? this.bonne(a, this.R, a.currentTime + 0.02) : this.faux(a, this.R, a.currentTime + 0.02);
    return !0;
  },
  /* écran de bravo : final, puis la boucle reprend doucement au niveau de base */
  fin() {
    this.lv = 0;
    if (!this.joue()) return;
    const a = AM,
      t = Math.max(a.currentTime + 0.05, this.nx);
    /* final plus discret que la boucle d'avant, pour rester calme */
    const g = a.createGain();
    g.gain.value = 0.5;
    g.connect(this.L.bus);
    this.fin_(a, g, t);
    this.pz = t + 6.5;
    this.nx = 0;
    this.k = 0;
  },
  loop() {
    (clearTimeout(this.T),
      this.on &&
        (!this.L && void 0 !== AM && AM && (this.build(), apply()),
        this.joue() && this.tick(),
        (this.T = setTimeout(() => this.loop(), 110))));
  },
  vol(e) {
    this.L && void 0 !== AM && AM && this.L.out.gain.setTargetAtTime(e && this.on ? 0.79 : 0, AM.currentTime, e && this.on ? 0.6 : 0.08);
  },
  set(e) {
    (e = !!e) !== this.on &&
      ((this.on = e),
      e
        ? /* on garde nx : au retour au salon (arrêt puis reprise aussitôt), la boucle repart après les notes déjà prévues, sans les jouer en double */
          (Date.now() - (this.off || 0) > 45e3 && ((this.k = 0), (this.lv = 0), (this.nx = 0)), this.build(), this.loop())
        : (clearTimeout(this.T), (this.off = Date.now())),
      void 0 !== AM && AM && void 0 !== music && music && apply());
  },
};
function qzMus(e) {
  "object" == typeof qzMu && qzMu.set(e);
}
