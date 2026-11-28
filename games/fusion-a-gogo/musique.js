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
    f: { E: 0.27, tr: 2, lp: 5200, dl: 0.22 },
    e: { E: 0.38, tr: -3, lp: 1900, dl: 0.5 },
    o: { E: 0.44, tr: 0, lp: 3600, dl: 0.6 },
  },
  md() {
    try {
      const m = plMd();
      return "eau" === m ? "e" : "orbite" === m ? "o" : "f";
    } catch (e) {
      return "f";
    }
  },
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const A = void 0 !== AC ? AC : null;
    if (!A || void 0 === mg || !mg || this.L) return;
    const out = A.createGain();
    out.gain.value = 0;
    const lp = A.createBiquadFilter();
    ((lp.type = "lowpass"), (lp.frequency.value = 4e3), lp.connect(out), out.connect(mg));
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
    (snd.connect(e1), snd.connect(e2));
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
    const A = AC;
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
        ? this.tone(f, t, a, b, [[1, 1, d + 0.8, "triangle"], [2, 0.22, 0.6 * d], [3, 0.06, 0.3 * d]])
        : this.tone(f, t, a, b, [[1, 1, d + 2], [2.76, 0.14, 1], [5.4, 0.05, 0.4]]);
  },
  arp(k, f, t, a) {
    const b = this.L.bus;
    "f" === k
      ? this.tone(f, t, a, b, [[1, 1, 0.35, "triangle"], [2, 0.2, 0.12]])
      : "e" === k
        ? this.tone(f, t, a, b, [[1, 1, 1.8, "triangle"], [2, 0.25, 0.9]])
        : this.tone(f, t, a, b, [[1, 1, 2.6], [2.76, 0.1, 0.8], [2, 0.3, 1.4]]);
  },
  pad(f, t, d, a) {
    const A = AC;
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
    const A = AC,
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
    const A = AC,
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
    const A = AC,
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
      A = void 0 !== AC ? AC : null;
    if (!L || !A) return;
    const k = this.md(),
      V = this.V[k],
      E = V.E,
      mf = (n) => this.mf(n + V.tr);
    (L.lp.frequency.setTargetAtTime(V.lp, A.currentTime, 0.5), L.snd.gain.setTargetAtTime(V.dl, A.currentTime, 0.5));
    for (this.t < A.currentTime && (this.t = A.currentTime + 0.12); this.t < A.currentTime + 0.6; ) {
      const st = this.s,
        s = st % 16,
        [r, ch] = this.CH[(st >> 4) % 8],
        t = this.t;
      if (0 === s) {
        ch.slice(0, 4).forEach((n) => this.pad(mf(n - ("o" === k ? 0 : 12)), t, 16 * E, "o" === k ? 0.016 : 0.01));
        this.bass(mf(r), t, ("f" === k ? 4 : 15) * E, 0.13);
      }
      "f" === k && 8 === s && this.bass(mf(r + 7), t, 4 * E, 0.09);
      const ap = [0, 2, 4, 1, 3, 4, 2, 1];
      "f" === k
        ? (this.arp(k, mf(ch[ap[s % 8]]), t, s % 4 ? 0.03 : 0.045), s % 2 && this.shk(t, s % 4 === 3 ? 0.03 : 0.015))
        : s % 2 == 0 && this.arp(k, mf(ch[ap[(s / 2) % 8]] + ("o" === k ? 12 : 0)), t + 0.02 * Math.random(), "o" === k ? 0.025 : 0.04);
      "e" === k && Math.random() < 0.08 && this.blip(t + 0.1 * Math.random());
      "o" === k && 8 === s && Math.random() < 0.5 && this.arp(k, mf(ch[4] + 24), t, 0.012);
      const m = L.M[st % 128];
      (m && this.lead(k, mf(m[0]), t, "o" === k ? 0.07 : 0.085, m[1] * E),
        (this.t += E),
        (this.s = (this.s + 1) % 128));
    }
  },
  loop() {
    (clearTimeout(this.T),
      this.on &&
        (!this.L && void 0 !== AC && AC && (this.build(), apply()),
        this.L && (!document.hidden || bgOn()) && prefs().music && this.tick(),
        (this.T = setTimeout(() => this.loop(), 120))));
  },
  vol(e) {
    this.L && void 0 !== AC && AC && this.L.out.gain.setTargetAtTime(e && this.on ? 0.9 : 0, AC.currentTime, 1);
  },
  set(e) {
    (e = !!e) !== this.on &&
      ((this.on = e),
      e
        ? (Date.now() - (this.off || 0) > 45e3 && ((this.s = 0), (this.t = 0)), this.build(), this.loop())
        : (clearTimeout(this.T), (this.off = Date.now())),
      void 0 !== AC && AC && void 0 !== music && music && apply());
  },
};
function fgMus(e) {
  "object" == typeof fgMu && fgMu.set(e);
}
