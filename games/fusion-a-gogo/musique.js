// Fusion à gogo : musique « Bocal de lumière » (même thème, variante Fruits / Sous l'eau / Planètes)
var fgMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  off: 0,
  CH: [
    [36, [60, 64, 67, 71, 74]],
    [45, [57, 60, 64, 67, 71]],
    [41, [57, 60, 64, 65, 69]],
    [43, [55, 59, 62, 64, 67]],
    [40, [59, 64, 67, 71, 74]],
    [45, [57, 60, 64, 69, 72]],
    [41, [60, 64, 65, 69, 72]],
    [43, [55, 59, 62, 65, 67]],
  ],
  MEL: [
    [[76, 4], [79, 2], [76, 2]],
    [[74, 6], [72, 2]],
    [[72, 4], [76, 4]],
    [[69, 8]],
    [[72, 3], [74, 1], [76, 4]],
    [[77, 4], [76, 2], [74, 2]],
    [[74, 8]],
    [[0, 4], [71, 2], [74, 2]],
    [[76, 4], [79, 4]],
    [[81, 6], [79, 2]],
    [[76, 4], [72, 4]],
    [[74, 8]],
    [[71, 2], [72, 2], [74, 4]],
    [[76, 4], [72, 4]],
    [[69, 6], [71, 2]],
    [[72, 8]],
  ],
  /* variantes : tempo (s par pas), transposition, filtre, échos */
  V: {
    f: { E: 0.32, tr: 2, lp: 4200, dl: 0.14 },
    e: { E: 0.34, tr: -2, lp: 2900, dl: 0.1 },
    o: { E: 0.34, tr: 5, lp: 3800, dl: 0.1 },
  },
  md() {
    if (this.fm) return this.fm;
    try {
      const m = plMd();
      return "eau" === m ? "e" : "orbite" === m ? "o" : "f";
    } catch (e) {
      return "f";
    }
  },
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const A = void 0 !== AM ? AM : null;
    if (!A || void 0 === mgm || !mgm || this.L) return;
    const out = A.createGain();
    out.gain.value = 0;
    const lp = A.createBiquadFilter();
    ((lp.type = "lowpass"), (lp.frequency.value = 4e3), lp.connect(out), out.connect(mgm));
    const echo = (t, fb) => {
        const d = A.createDelay(2),
          g = A.createGain(),
          f = A.createBiquadFilter();
        return ((d.delayTime.value = t), (g.gain.value = fb), (f.type = "lowpass"), (f.frequency.value = 2200), d.connect(f), f.connect(g), g.connect(d), f.connect(lp), d);
      },
      bus = A.createGain(),
      snd = A.createGain();
    ((snd.gain.value = 0.3), bus.connect(lp), bus.connect(snd));
    const e1 = echo(0.75, 0.38),
      e2 = echo(1.13, 0.3);
    (snd.connect(e1), snd.connect(e2), (this.ed = [e1, e2]));
    const dry = A.createGain();
    dry.connect(lp);
    const pf = A.createBiquadFilter();
    ((pf.type = "lowpass"), (pf.frequency.value = 900), pf.connect(dry));
    const lfo = A.createOscillator(),
      lg = A.createGain();
    ((lfo.frequency.value = 0.07), (lg.gain.value = 350), lfo.connect(lg), lg.connect(pf.frequency), lfo.start());
    const nb = A.createBuffer(1, A.sampleRate * 0.2, A.sampleRate),
      nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const M = {};
    let h = 0;
    (this.MEL.forEach((b) =>
      b.forEach(([n, d]) => {
        (n && (M[h] = [n, d]), (h += d));
      }),
    ),
      (this.L = { out: out, lp: lp, bus: bus, snd: snd, dry: dry, pf: pf, nb: nb, M: M }));
  },
  tone(f, t, a, dst, P) {
    /* P = [[multiple, gain relatif, durée, type], ...] */
    const A = AM;
    P.forEach(([m, g, d, ty]) => {
      const o = A.createOscillator(),
        G = A.createGain();
      ((o.type = ty || "sine"),
        (o.frequency.value = f * m),
        G.gain.setValueAtTime(1e-4, t),
        G.gain.exponentialRampToValueAtTime(a * g, t + 0.006),
        G.gain.exponentialRampToValueAtTime(1e-4, t + d),
        o.connect(G),
        G.connect(dst),
        o.start(t),
        o.stop(t + d + 0.05));
    });
  },
  lead(k, f, t, a, d) {
    const b = this.L.bus;
    "f" === k
      ? this.tone(f, t, a, b, [[1, 1, Math.min(1.2, d)], [4, 0.18, 0.12], [10, 0.04, 0.05]])
      : "e" === k
        ? this.tone(f, t, a, b, [[1, 1, Math.min(1.4, d + 0.2), "triangle"], [2, 0.15, 0.3], [4, 0.1, 0.1]])
        : this.tone(f, t, a, b, [[1, 1, Math.min(1.6, d + 0.3)], [2, 0.3, 0.5], [3, 0.1, 0.25], [4, 0.08, 0.12]]);
  },
  arp(k, f, t, a) {
    const b = this.L.bus;
    "f" === k
      ? this.tone(f, t, a, b, [[1, 1, 0.35, "triangle"], [2, 0.2, 0.12]])
      : "e" === k
        ? this.tone(f, t, a, b, [[1, 1, 0.5, "triangle"], [2, 0.18, 0.15]])
        : this.tone(f, t, a, b, [[1, 1, 0.6], [2, 0.35, 0.3], [4, 0.12, 0.1]]);
  },
  pad(f, t, d, a) {
    const A = AM;
    [-7, 7].forEach((dt) => {
      const o = A.createOscillator(),
        g = A.createGain();
      ((o.type = "sawtooth"),
        (o.frequency.value = f),
        (o.detune.value = dt),
        g.gain.setValueAtTime(1e-4, t),
        g.gain.linearRampToValueAtTime(a, t + 0.4 * d),
        g.gain.linearRampToValueAtTime(1e-4, t + 1.1 * d),
        o.connect(g),
        g.connect(this.L.pf),
        o.start(t),
        o.stop(t + 1.15 * d));
    });
  },
  bass(f, t, d, a) {
    const A = AM,
      o = A.createOscillator(),
      g = A.createGain();
    ((o.type = "sine"),
      (o.frequency.value = f),
      g.gain.setValueAtTime(1e-4, t),
      g.gain.linearRampToValueAtTime(a, t + 0.04),
      g.gain.exponentialRampToValueAtTime(1e-4, t + d),
      o.connect(g),
      g.connect(this.L.dry),
      o.start(t),
      o.stop(t + d + 0.05));
  },
  shk(t, a) {
    const A = AM,
      s = A.createBufferSource(),
      f = A.createBiquadFilter(),
      g = A.createGain();
    ((s.buffer = this.L.nb),
      (f.type = "highpass"),
      (f.frequency.value = 6500),
      g.gain.setValueAtTime(a, t),
      g.gain.exponentialRampToValueAtTime(1e-4, t + 0.07),
      s.connect(f),
      f.connect(g),
      g.connect(this.L.dry),
      s.start(t),
      s.stop(t + 0.1));
  },
  blip(t) {
    const A = AM,
      o = A.createOscillator(),
      g = A.createGain(),
      f = 500 + 500 * Math.random();
    ((o.type = "sine"),
      o.frequency.setValueAtTime(f, t),
      o.frequency.exponentialRampToValueAtTime(2.2 * f, t + 0.12),
      g.gain.setValueAtTime(1e-4, t),
      g.gain.exponentialRampToValueAtTime(0.025, t + 0.01),
      g.gain.exponentialRampToValueAtTime(1e-4, t + 0.14),
      o.connect(g),
      g.connect(this.L.bus),
      o.start(t),
      o.stop(t + 0.2));
  },
  tick() {
    const L = this.L,
      A = void 0 !== AM ? AM : null;
    if (!L || !A) return;
    const k = this.md(),
      V = this.V[k],
      E = V.E,
      mf = (n) => this.mf(n + V.tr);
    (L.lp.frequency.setTargetAtTime(V.lp, A.currentTime, 0.5), L.snd.gain.setTargetAtTime(V.dl, A.currentTime, 0.5));
    /* échos calés sur le tempo (sinon les répétitions tombent à côté du temps) */
    this.ed && (this.ed[0].delayTime.setTargetAtTime(2 * E, A.currentTime, 0.2), this.ed[1].delayTime.setTargetAtTime(3 * E, A.currentTime, 0.2));
    for (this.t < A.currentTime && (this.t = A.currentTime + 0.2); this.t < A.currentTime + 0.9; ) {
      const st = this.s,
        s = st % 16,
        [r, ch] = this.CH[(st >> 4) % 8],
        t = this.t;
      if (0 === s) {
        ch.slice(0, 4).forEach((n) => this.pad(mf(n - 12), t, 16 * E, 0.01));
        this.bass(mf(r), t, 4 * E, 0.13);
      }
      8 === s && this.bass(mf(r + 7), t, 4 * E, 0.09);
      const ap = [0, 2, 4, 1, 3, 4, 2, 1];
      const m = L.M[st % 128];
      (m || s % 2 || this.arp(k, mf(ch[ap[(s / 2) % 8]]), t, s % 4 ? 0.022 : 0.032),
        0);
      "e" === k && 4 === s && Math.random() < 0.15 && this.blip(t);
      "o" === k && 0 === s && Math.random() < 0.5 && this.arp(k, mf(ch[4] + 24), t, 0.01);
      (m && this.lead(k, mf(m[0]), t, "o" === k ? 0.062 : 0.07, m[1] * E),
        (this.t += E),
        (this.s = (this.s + 1) % 128));
    }
  },
  loop() {
    (clearTimeout(this.T),
      this.on &&
        (!this.L && void 0 !== AM && AM && (this.build(), apply()),
        this.nvm !== this.md() && ((this.nvm = this.md()), this.vol(prefs().music)),
        this.L && (!document.hidden || bgOn()) && prefs().music && this.tick(),
        (this.T = setTimeout(() => this.loop(), 120))));
  },
  vol(e) {
    this.L && void 0 !== AM && AM && this.L.out.gain.setTargetAtTime(e && this.on ? { e: 2, o: 1.55 }[this.md()] || 1.7 : 0, AM.currentTime, 1);
  },
  set(e) {
    (e = !!e) !== this.on &&
      ((this.on = e),
      e
        ? (Date.now() - (this.off || 0) > 45e3 && ((this.s = 0), (this.t = 0)), this.build(), this.loop())
        : (clearTimeout(this.T), (this.off = Date.now())),
      void 0 !== AM && AM && void 0 !== music && music && apply());
  },
};
function fgMus(e) {
  "object" == typeof fgMu && fgMu.set(e);
}
