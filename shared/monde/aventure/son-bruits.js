/* Aventure, les bruits de matière : la pierre, la voix du Vacarme, la laine de Filou, la nacre et la gelée. Ils s'ajoutent à son.js et passent par la même porte (sm) et le
   même filtre que les notes. Les notes au toucher et à la réussite ne changent pas : la matière se pose dessous.
   Rien de sec ni d'aigu, pas d'écho, et toujours de quoi s'entendre sur le petit haut-parleur d'un téléphone (300 à 1500 Hz). */
Object.assign(Son, {
  peut() {
    return this.pret() && this.sons();
  },
  /* un souffle déjà fait : deux secondes de bruit doux, qu'on relit à des endroits différents */
  grainS() {
    if (this._gr && this._gr.c === this.ctx) return this._gr.b;
    const R = this.ctx.sampleRate,
      b = this.ctx.createBuffer(1, R * 2, R),
      d = b.getChannelData(0);
    let p = 0,
      q = 0,
      r = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      p = 0.997 * p + w * 0.08;
      q = 0.963 * q + w * 0.22;
      r = 0.57 * r + w * 0.6;
      d[i] = (p + q + r + w * 0.12) * 0.28;
    }
    /* le bout rejoint le début, sans clic */
    for (let i = 0; i < 800; i++) d[d.length - 800 + i] = (d[d.length - 800 + i] * (800 - i) + d[i] * i) / 800;
    this._gr = { c: this.ctx, b };
    return b;
  },
  /* du souffle dans une bande : f vers f1, il monte en a et s'en va en d ; m = une main qui le fait trembler, [secondes, de 0 à 1][].
     pur = filtré deux fois : il ne reste que la note, sans le bruit blanc autour. Pour tout ce qui dure */
  souffle({ t = 0, a = 0.01, d = 0.2, f = 800, f1 = f, q = 1, v = 0.1, m, pur = 0 }) {
    const c = this.ctx,
      t0 = c.currentTime + t,
      s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = this.grainS();
    s.loop = true;
    b.type = "bandpass";
    b.Q.value = q;
    b.frequency.setValueAtTime(f, t0);
    if (f1 !== f) b.frequency.exponentialRampToValueAtTime(f1, t0 + a + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + a);
    g.gain.setTargetAtTime(0.0001, t0 + a, d / 3);
    s.connect(b);
    if (pur) {
      const b2 = c.createBiquadFilter();
      b2.type = "bandpass";
      b2.Q.value = q * 0.7;
      b2.frequency.setValueAtTime(f, t0);
      if (f1 !== f) b2.frequency.exponentialRampToValueAtTime(f1, t0 + a + d);
      b.connect(b2);
      b2.connect(g);
    } else b.connect(g);
    if (m) {
      const h = c.createGain();
      h.gain.setValueAtTime(m[0][1], t0);
      for (const [x, y] of m) h.gain.linearRampToValueAtTime(y, t0 + x);
      g.connect(h);
      h.connect(this.sm);
    } else g.connect(this.sm);
    s.start(t0, Math.random() * 1.2);
    s.stop(t0 + a + d * 2.2);
  },
  /* un coup rond, qui tombe de f à f1 */
  coupS({ t = 0, f = 180, f1 = f * 0.62, d = 0.16, v = 0.1, a = 0.004, type = "sine", b = 0.06 }) {
    const c = this.ctx,
      t0 = c.currentTime + t,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    o.frequency.exponentialRampToValueAtTime(f1, t0 + b);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + a);
    g.gain.setTargetAtTime(0.0001, t0 + a, d / 3);
    o.connect(g);
    g.connect(this.sm);
    o.start(t0);
    o.stop(t0 + a + d * 2.2);
  },
  /* ---------- la pierre ---------- */
  /* un sceau de pierre saute : il craque, il tombe, et deux ou trois éclats roulent */
  sceau(v = 1) {
    if (!this.peut()) return;
    this.nb++;
    this.souffle({ f: 1150, f1: 700, q: 1.4, a: 0.003, d: 0.06, v: 0.3 * v });
    this.souffle({ t: 0.012, f: 480, q: 1.6, a: 0.004, d: 0.16, v: 0.26 * v });
    this.coupS({ f: 230, f1: 128, d: 0.24, v: 0.13 * v });
    this.coupS({ f: 415, f1: 330, d: 0.1, v: 0.06 * v });
    for (const [t, f, w] of [
      [0.17, 980, 0.1],
      [0.26, 1240, 0.065],
      [0.32, 1080, 0.04],
    ]) {
      this.souffle({ t, f, q: 3, a: 0.002, d: 0.03, v: w * v });
      this.coupS({ t, f: f * 0.46, f1: f * 0.4, d: 0.04, v: w * 0.28 * v });
    }
  },
  /* une porte ronde roule : un long frottement qui bute sur le sol, de plus en plus lentement, puis elle se pose. vieille = plus lourde */
  roule(d = 1.3, vieille = 0) {
    if (!this.peut()) return;
    this.nb++;
    const m = [[0, 0.4]];
    let t = 0;
    while (t < d) {
      t += 0.05 + Math.random() * 0.05;
      m.push([t, 0.12 + Math.random() ** 1.5 * 0.88]);
    }
    const g = vieille ? 0.8 : 1;
    /* des grains de pierre qui cèdent un à un : c'est eux qu'on reconnaît */
    for (let x = 0.04; x < d; x += (0.028 + Math.random() * 0.045) * (1 + 0.8 * (x / d)))
      this.souffle({
        t: x,
        f: (460 + Math.random() * 760) * g,
        q: 3.5,
        a: 0.002,
        d: 0.022 + Math.random() * 0.02,
        v: (0.24 + Math.random() * 0.5) * Math.min(1, 0.4 + x * 3),
      });
    this.souffle({ f: 540 * g, f1: 410 * g, q: 0.9, a: d * 0.35, d: d * 0.95, v: 0.3 + 0.05 * vieille, m });
    this.souffle({ f: 980 * g, f1: 720 * g, q: 1.4, a: d * 0.3, d: d * 0.75, v: 0.15, m });
    for (let b = 0.1, p = 0.17 + 0.05 * vieille; b < d; b += p, p *= 1.17) {
      this.coupS({ t: b, f: 175 * g, f1: 118 * g, d: 0.15, v: 0.05 + 0.03 * vieille });
      this.coupS({ t: b, f: 390 * g, f1: 320 * g, d: 0.07, v: 0.03 });
    }
    this.coupS({ t: d, f: 205 * g, f1: 104 * g, d: 0.34, v: 0.13 + 0.03 * vieille, a: 0.008 });
    this.souffle({ t: d, f: 520 * g, f1: 330 * g, q: 1.1, a: 0.006, d: 0.22, v: 0.34 });
  },
  /* ---------- le Vacarme ---------- */
  /* le bruit qui monte du fond : une houle sourde, qui se lève et repasse. Elle prévient, elle ne fait pas sursauter */
  onde(fort = 0.7) {
    if (!this.peut()) return;
    this.nb++;
    const v = 0.55 + 0.6 * fort;
    for (const [t, f, f1, w] of [
      [0, 294, 392, 0.62],
      [0.06, 392, 588, 0.5],
      [0.12, 698, 588, 0.3],
    ])
      this.souffle({ t, f, f1, q: 12, a: 0.3, d: 0.72, v: 1.3 * w * v, pur: 1 });
    for (const [f, w] of [
      [98, 0.05],
      [146.8, 0.04],
      [196, 0.05],
      [294, 0.036],
      [392, 0.026],
    ])
      this.coupS({ f: f * 0.94, f1: f, b: 0.35, a: 0.2, d: 1.15, v: w * v });
  },
  /* sa voix : une plainte ronde, « ou » vers « a », qui monte, tremble un peu et retombe. Il a mal, il ne menace pas. fele = tout en haut, elle se casse un instant */
  voixV({ t = 0, f = 220, haut = 1.42, bas = 0.8, d = 0.95, v = 0.2, tr = 1, fele = 0 }) {
    const c = this.ctx,
      t0 = c.currentTime + t,
      g = c.createGain(),
      l = c.createOscillator(),
      lg = c.createGain();
    l.frequency.value = 6.2;
    lg.gain.setValueAtTime(0, t0);
    lg.gain.linearRampToValueAtTime(f * 0.022 * tr, t0 + d * 0.5);
    l.connect(lg);
    for (const [type, k, w] of [
      ["triangle", 1, 0.8],
      ["sawtooth", 1.004, 0.3],
    ]) {
      const o = c.createOscillator(),
        og = c.createGain();
      o.type = type;
      og.gain.value = w;
      o.frequency.setValueAtTime(f * k * 0.86, t0);
      o.frequency.exponentialRampToValueAtTime(f * k * haut, t0 + d * 0.3);
      if (fele) {
        o.frequency.exponentialRampToValueAtTime(f * k * haut * (1 + 0.16 * fele), t0 + d * 0.37);
        o.frequency.exponentialRampToValueAtTime(f * k * haut * 0.92, t0 + d * 0.42);
      }
      o.frequency.setTargetAtTime(f * k * bas, t0 + d * 0.42, d * 0.24);
      lg.connect(o.frequency);
      o.connect(og);
      og.connect(g);
      o.start(t0);
      o.stop(t0 + d * 2);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + d * 0.16);
    if (fele) {
      /* elle lâche un instant, juste après le plus haut, puis elle revient */
      g.gain.setValueAtTime(v, t0 + d * 0.33);
      g.gain.linearRampToValueAtTime(v * (1 - 0.5 * fele), t0 + d * 0.39);
      g.gain.linearRampToValueAtTime(v * 0.92, t0 + d * 0.45);
      g.gain.setTargetAtTime(0.0001, t0 + d * 0.45, d * 0.22);
    } else {
      g.gain.setValueAtTime(v, t0 + d * 0.36);
      g.gain.setTargetAtTime(0.0001, t0 + d * 0.36, d * 0.24);
    }
    /* la bouche s'ouvre, puis se referme */
    for (const [a, b, e, q, w] of [
      [380, 640, 360, 3.2, 1.1],
      [820, 1120, 760, 4.5, 0.6],
    ]) {
      const m = c.createBiquadFilter(),
        mg1 = c.createGain();
      m.type = "bandpass";
      m.Q.value = q;
      m.frequency.setValueAtTime(a, t0);
      m.frequency.linearRampToValueAtTime(b, t0 + d * 0.32);
      m.frequency.linearRampToValueAtTime(e, t0 + d * 1.1);
      mg1.gain.value = w;
      g.connect(m);
      m.connect(mg1);
      mg1.connect(this.sm);
    }
    l.start(t0);
    l.stop(t0 + d * 2);
  },
  /* son cri : la plainte, et la mer qui la reçoit. mal = de 0 à 1, comme il déborde : un cri sur six, puis deux sur cinq, part un peu plus haut,
     monte encore et se fêle (toujours, si mal dépasse 1). Jamais strident : deux à quatre demi-tons, pas plus */
  criV(fort = 1, mal = 0) {
    if (!this.peut()) return;
    /* deux cris qui se suivent de près : le second plus doux, jamais l'un sur l'autre */
    const e = this.ctx.currentTime - (this._cri || -9);
    if (e >= 0 && e < 0.25) return;
    this._cri = this.ctx.currentTime;
    if (e >= 0) fort *= 0.6 + 0.4 * Math.min(1, e / 1.4);
    this.nb++;
    this._mal = (this._mal ?? 0.45) + 0.16 + 0.24 * Math.min(1, mal) + (mal > 1 ? 1 : 0);
    const h = this._mal >= 1;
    if (h) {
      this._mal = Math.min(0.5, this._mal - 1);
      this._nh = (this._nh || 0) + 1;
      const k = [1.122, 1.189, 1.122, 1.26][this._nh % 4];
      this.voixV({ f: 207.7 * k, haut: 1.5, bas: 0.84, v: 0.42 * fort, d: 1.12, tr: 1.5, fele: 1 });
      this.voixV({ t: 0.03, f: 155.6 * k, v: 0.17 * fort, d: 1.15, tr: 1 });
    } else {
      this.voixV({ f: 207.7, v: 0.47 * fort, d: 1 });
      this.voixV({ t: 0.02, f: 155.6, v: 0.2 * fort, d: 1.1, tr: 0.7 });
    }
    this.coupS({ f: 118, f1: 98, a: 0.05, b: 0.3, d: 1.2, v: 0.08 * fort });
  },
  /* il essaie de parler : une toute petite voix, deux syllabes qui n'arrivent pas à sortir */
  essaieV() {
    if (!this.peut()) return;
    this.nb++;
    this.voixV({ f: 293.7, haut: 1.12, bas: 0.94, v: 0.17, d: 0.24, tr: 0 });
    this.voixV({ t: 0.36, f: 329.6, haut: 1.18, bas: 0.86, v: 0.2, d: 0.34, tr: 0.6 });
  },
  /* le bruit autour de lui, tenu : br = de 0 à 1, k = sa force, asp = quand il aspire. Le même battement lent, et par-dessus une houle de notes
     accordées entre elles (quinte, octaves) qui montent et redescendent chacune à son pas, de plus en plus vite : la pression. Aucun souffle, jamais de bruit blanc */
  bourdon(br, cri = 0, k = 1, asp = 0) {
    if (!this.ctx) return;
    let h = this.T._b;
    const on = this.actif && br > 0 && k > 0;
    if (!h) {
      if (!on) return;
      const c = this.ctx,
        g = c.createGain(),
        p = c.createBiquadFilter();
      g.gain.value = 0;
      p.type = "lowpass";
      p.frequency.value = 600;
      p.connect(g);
      const O = [],
        L = [];
      for (const [x, w, pas] of [
        [1, 0.85],
        [1.027, 0.7],
        [2.01, 0.55],
        [1.5, 0.8, 0.31],
        [3, 1.15, 0.43],
        [4.01, 0.95, 0.59],
      ]) {
        const o = c.createOscillator(),
          og = c.createGain();
        o.type = pas && x > 2 ? "sine" : "triangle";
        o.frequency.value = (138 + 46 * br) * x;
        og.gain.value = pas ? w * 0.5 : w;
        if (pas) {
          const l = c.createOscillator(),
            lg = c.createGain();
          l.frequency.value = pas;
          lg.gain.value = w * 0.3;
          l.connect(lg);
          lg.connect(og.gain);
          l.start(c.currentTime + pas);
          L.push([l, lg, pas, w]);
        }
        o.connect(og);
        og.connect(p);
        o.start();
        O.push([o, x]);
      }
      g.connect(this.sm);
      h = this.T._b = { g, p, O, L, o: { frequency: { setTargetAtTime() {} } } };
    }
    const t = this.ctx.currentTime;
    /* vingt réglages par seconde suffisent : ils glissent tout seuls de l'un à l'autre */
    if (on === h.on && t >= h.t && t - h.t < 0.048) return;
    h.on = on;
    h.t = t;
    for (const [o, x] of h.O) o.frequency.setTargetAtTime((138 + 46 * br + 26 * cri + 44 * asp) * x, t, 0.08);
    for (const [l, lg, pas, w] of h.L) {
      l.frequency.setTargetAtTime(pas * (1 + 2.6 * br), t, 0.4);
      lg.gain.setTargetAtTime(w * (0.26 + 0.22 * Math.min(1, br)), t, 0.3);
    }
    h.p.frequency.setTargetAtTime(420 + 480 * br, t, 0.1);
    h.g.gain.setTargetAtTime(on ? (0.008 + 0.037 * br + 0.012 * cri) * k : 0, t, 0.09);
  },
  /* ---------- d'autres matières ---------- */
  /* une perle sur de la nacre : clair, petit, et elle rebondit */
  nacre(v = 1) {
    if (!this.peut()) return;
    this.nb++;
    for (const [t, w] of [
      [0, 1],
      [0.13, 0.42],
      [0.21, 0.2],
    ]) {
      this.coupS({ t, f: 760, f1: 720, d: 0.12, v: 0.1 * w * v, a: 0.003 });
      this.coupS({ t, f: 1430, f1: 1390, d: 0.06, v: 0.045 * w * v, a: 0.002 });
      this.souffle({ t, f: 1300, q: 1.5, a: 0.002, d: 0.018, v: 0.1 * w * v });
    }
  },
  /* on saute sur une méduse : elle s'enfonce et rebondit */
  gelee(v = 1) {
    if (!this.peut()) return;
    this.nb++;
    const c = this.ctx,
      t0 = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = "triangle";
    [330, 205, 392, 330, 352].forEach((f, i) =>
      i ? o.frequency.linearRampToValueAtTime(f, t0 + [0, 0.07, 0.19, 0.28, 0.36][i]) : o.frequency.setValueAtTime(f, t0),
    );
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.075 * v, t0 + 0.015);
    g.gain.setTargetAtTime(0.0001, t0 + 0.12, 0.09);
    o.connect(g);
    g.connect(this.sm);
    o.start(t0);
    o.stop(t0 + 0.7);
    this.souffle({ f: 480, q: 0.8, a: 0.02, d: 0.09, v: 0.08 * v });
  },
  /* Zeni touche une roche : c'est lui qu'on entend, pas la pierre. Son corps tout rond s'écrase un peu et le renvoie */
  rebond() {
    if (!this.peut()) return;
    this.nb++;
    const c = this.ctx,
      t0 = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = "sine";
    [
      [0, 390],
      [0.045, 285],
      [0.11, 430],
      [0.17, 370],
      [0.24, 400],
    ].forEach(([t, f], i) => (i ? o.frequency.linearRampToValueAtTime(f, t0 + t) : o.frequency.setValueAtTime(f, t0)));
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.078, t0 + 0.012);
    g.gain.setTargetAtTime(0.0001, t0 + 0.07, 0.06);
    o.connect(g);
    g.connect(this.sm);
    o.start(t0);
    o.stop(t0 + 0.5);
    this.souffle({ f: 560, f1: 420, q: 0.8, a: 0.008, d: 0.05, v: 0.16 });
  },
  /* ---------- la laine de Filou ---------- */
  /* un long soupir accordé : du souffle dans trois bandes étroites, sur les notes de l'accord du moment, et un peu d'air chaud dessous.
     a = le temps qu'il met à monter, d = à s'en aller, L = quelles notes de l'accord, v = sa force */
  soupir({ a = 0.9, d = 1.8, L = [1, 2, 3], v = 1, t = 0, bas = 1 }) {
    if (!this.peut()) return;
    this.nb++;
    const A = this.acc[this.k];
    L.forEach((n, i) => {
      let f = A[n % 4] * (n > 3 ? 2 : 1);
      while (f < 260) f *= 2;
      this.souffle({ t: t + i * a * 0.12, f, q: 13, a, d, v: 1.02 * v * (1 - i * 0.16), pur: 1 });
    });
    if (bas) this.souffle({ t, f: 340, f1: 280, q: 5, a: a * 1.1, d: d * 0.9, v: 0.36 * v * bas, pur: 1 });
  },
  /* la mer devient laine : un long souffle chaud passe sur tout */
  laine() {
    this.soupir({ a: 1.1, d: 2.1, L: [1, 2, 3] });
  },
  /* on tire le fil : le même souffle, court, une note plus haut à chaque fois, jamais deux trop près. fin = il est tout décousu */
  fil(i = 0, fin = 0) {
    if (!this.peut()) return;
    if (fin) return this.soupir({ a: 0.4, d: 1.7, L: [1, 3, 6], v: 0.85 });
    const e = this.ctx.currentTime - (this._fl || -9);
    if (e >= 0 && e < 0.42) return;
    this._fl = this.ctx.currentTime;
    this.soupir({ a: 0.22, d: 0.75, L: [1 + (i % 6)], v: 0.8, bas: 0.7 });
  },
  /* une boule de laine se pose : un grand « ouf », sans choc */
  boule(v = 1) {
    this.soupir({ a: 0.14, d: 0.6 + 0.9 * v, L: [0, 1, 2], v: 0.95 * v, bas: 1.6 });
  },
});
