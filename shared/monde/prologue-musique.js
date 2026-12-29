const PRT = [
  0,
  { r: 60, s: [0, 2, 4, 5, 7, 9, 11], p: [0, 5, 3, 4, 0, 2, 3, 4], b: 72, l: "bell", h: 0 },
  { r: 62, s: [0, 2, 3, 5, 7, 9, 10], p: [0, 3, 0, 4, 0, 3, 6, 4], b: 62, l: "flute", h: 2 },
  { r: 57, s: [0, 2, 3, 5, 7, 8, 10], p: [0, 5, 2, 6, 0, 5, 3, 4], b: 54, l: "glass", h: 1, sv: 1.2 },
  { r: 64, s: [0, 2, 4, 6, 7, 9, 11], p: [0, 1, 0, 4, 0, 1, 5, 4], b: 56, l: "bell", h: 1 },
  { r: 65, s: [0, 2, 4, 5, 7, 9, 10], p: [0, 6, 3, 0, 0, 6, 3, 4], b: 66, l: "flute", h: 0 },
  { r: 55, s: [0, 2, 4, 5, 7, 9, 11], p: [0, 4, 5, 3, 0, 4, 3, 0], b: 60, l: "bell", h: 2 },
  {
    r: 62,
    s: [0, 2, 3, 5, 7, 8, 10],
    p: [0, 5, 3, 6, 0, 5, 2, 4],
    b: 50,
    l: "cello",
    h: 1,
    sv: 1.3,
    mo: -12,
  },
  { r: 58, s: [0, 2, 4, 5, 7, 9, 11], p: [0, 3, 4, 0, 5, 3, 4, 0], b: 74, l: "bell", h: 0 },
  { r: 57, s: [0, 2, 4, 5, 7, 9, 10], p: [0, 6, 3, 0, 0, 6, 4, 0], b: 68, l: "flute", h: 2 },
  { r: 63, s: [0, 2, 4, 6, 7, 9, 11], p: [0, 1, 4, 0, 5, 1, 0, 4], b: 48, l: "glass", h: 1, sv: 1.4 },
];
function prTheme(e) {
  if (!e)
    return {
      B: 1.04,
      l: "flute",
      h: 0,
      sv: 1,
      lv: 1,
      CH: [
        [36, [55, 60, 64, 71]],
        [33, [55, 60, 64, 69]],
        [41, [53, 57, 60, 64]],
        [43, [55, 59, 62, 64]],
        [40, [55, 59, 62, 67]],
        [45, [57, 60, 64, 71]],
        [41, [53, 57, 60, 64]],
        [43, [55, 62, 65, 67]],
      ],
      ML: [
        [
          [79, 2],
          [76, 1],
          [74, 1],
        ],
        [
          [72, 2],
          [76, 2],
        ],
        [
          [77, 2],
          [76, 1],
          [72, 1],
        ],
        [
          [74, 3],
          [0, 1],
        ],
        [
          [79, 2],
          [83, 1],
          [81, 1],
        ],
        [
          [79, 1.5],
          [76, 0.5],
          [72, 2],
        ],
        [
          [77, 2],
          [74, 1],
          [72, 1],
        ],
        [
          [71, 2],
          [74, 2],
        ],
      ],
    };
  const q = PRT[e];
  let a = 1013 * e;
  const R = () => {
      a = (a + 1831565813) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      return ((t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t), ((t ^ (t >>> 14)) >>> 0) / 4294967296);
    },
    M = (j) => q.r + q.s[((j % 7) + 7) % 7] + 12 * Math.floor(j / 7),
    CH = q.p.map((d) => {
      const t = [0, 2, 4, 6]
        .map((i) => M(d + i))
        .map((n) => {
          for (; n > q.r + 9;) n -= 12;
          for (; n < q.r - 7;) n += 12;
          return n;
        })
        .sort((a, b) => a - b);
      let b = M(d) - 24;
      for (; b < 31;) b += 12;
      return [b, t];
    });
  let pv = q.p[0] + 7;
  const ML = q.p.map((d, bi) => {
    const P = [
        [2, 1, 1],
        [2, 2],
        [1, 1, 2],
        [3, 1],
        [1.5, 0.5, 2],
        [1, 1, 1, 1],
      ],
      pt = 3 === bi ? [3, 1] : 7 === bi ? [2, 2] : P[(R() * P.length) | 0];
    let ix = pv;
    const out = pt.map((du, k) => {
      if (0 === k) {
        const ct = [d, d + 2, d + 4].map((i) => i + 7);
        ix = ct.reduce((a, c) => (Math.abs(c - pv) < Math.abs(a - pv) ? c : a), ct[0]);
      } else ix += (R() < 0.5 ? -1 : 1) * (R() < 0.3 ? 2 : 1);
      return (
        (ix = Math.max(5, Math.min(14, ix))),
        7 === bi && k === pt.length - 1 && (ix = 7),
        3 === bi && 1 === k ? [0, du] : [M(ix) + (q.mo || 0), du]
      );
    });
    return ((pv = ix), out);
  });
  return { B: (1.14 * 60) / q.b, CH, ML, l: q.l, h: q.h, sv: q.sv || 1, lv: 1 };
}
var prMu = {
  on: !1,
  L: null,
  T: 0,
  t: 0,
  n: 0,
  B: 0.909,
  nk: 0,
  ck: null,
  th: null,
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const a = void 0 !== AM ? AM : null;
    if (!a || void 0 === mgm || !mgm || this.L) return;
    const o = a.createGain();
    ((o.gain.value = 0), o.connect(mgm));
    const b = a.createGain(),
      s = a.createGain(),
      l = a.createBiquadFilter(),
      c = a.createConvolver(),
      w = a.createGain(),
      f = a.createBiquadFilter(),
      r = Math.floor(3.6 * a.sampleRate),
      u = a.createBuffer(2, r, a.sampleRate);
    for (let e = 0; e < 2; e++) {
      const t = u.getChannelData(e);
      for (let e = 0; e < r; e++) t[e] = (2 * Math.random() - 1) * Math.pow(1 - e / r, 2.2);
    }
    ((c.buffer = u),
      b.connect(o),
      (s.gain.value = 0.55),
      b.connect(s),
      (l.type = "lowpass"),
      (l.frequency.value = 2600),
      s.connect(l),
      l.connect(c),
      (w.gain.value = 0.72),
      c.connect(w),
      w.connect(o),
      (f.type = "lowpass"),
      (f.frequency.value = 900),
      f.connect(b),
      (this.L = { out: o, bus: b, sl: f }));
  },
  harp(e, t, v) {
    const a = AM,
      o = this.L.bus;
    [
      [1, 1, "triangle"],
      [2, 0.25, "sine"],
    ].forEach(([r, g, y]) => {
      const s = a.createOscillator(),
        n = a.createGain();
      ((s.type = y),
        (s.frequency.value = e * r),
        n.gain.setValueAtTime(1e-4, t),
        n.gain.exponentialRampToValueAtTime(v * g, t + 0.005),
        n.gain.exponentialRampToValueAtTime(1e-4, t + 1.7),
        s.connect(n),
        n.connect(o),
        s.start(t),
        s.stop(t + 1.8));
    });
  },
  str(e, t, d, v) {
    const a = AM,
      o = this.L.sl;
    [-7, 7].forEach((r) => {
      const s = a.createOscillator(),
        n = a.createGain();
      ((s.type = "sawtooth"),
        (s.frequency.value = e),
        (s.detune.value = r),
        n.gain.setValueAtTime(1e-4, t),
        n.gain.linearRampToValueAtTime(v, t + 1.2),
        n.gain.setValueAtTime(v, t + d - 1.4),
        n.gain.linearRampToValueAtTime(1e-4, t + d),
        s.connect(n),
        n.connect(o),
        s.start(t),
        s.stop(t + d + 0.1));
    });
  },
  bass(e, t, d, v) {
    const a = AM,
      s = a.createOscillator(),
      n = a.createGain();
    ((s.type = "sine"),
      (s.frequency.value = e),
      n.gain.setValueAtTime(1e-4, t),
      n.gain.linearRampToValueAtTime(v, t + 0.12),
      n.gain.linearRampToValueAtTime(v * 0.55, t + d),
      n.gain.linearRampToValueAtTime(1e-4, t + d + 0.5),
      s.connect(n),
      n.connect(this.L.bus),
      s.start(t),
      s.stop(t + d + 0.6));
  },
  flute(e, t, d, v) {
    const a = AM,
      o = a.createOscillator(),
      o2 = a.createOscillator(),
      g = a.createGain(),
      g2 = a.createGain(),
      l = a.createOscillator(),
      lg = a.createGain();
    ((o.type = "sine"),
      (o2.type = "sine"),
      (o.frequency.value = e),
      (o2.frequency.value = 2 * e),
      (g2.gain.value = 0.12),
      (l.frequency.value = 4.8),
      lg.gain.setValueAtTime(0, t),
      lg.gain.linearRampToValueAtTime(6, t + 0.6),
      l.connect(lg),
      lg.connect(o.detune),
      g.gain.setValueAtTime(1e-4, t),
      g.gain.linearRampToValueAtTime(v, t + 0.1),
      g.gain.setValueAtTime(v, t + d - 0.1),
      g.gain.linearRampToValueAtTime(1e-4, t + d + 0.3),
      o.connect(g),
      o2.connect(g2),
      g2.connect(g),
      g.connect(this.L.bus));
    [o, o2, l].forEach((e) => {
      (e.start(t), e.stop(t + d + 0.4));
    });
  },
  lead(e, t, d, v, l) {
    const a = AM;
    "bell" === l
      ? this.bell(e, t, Math.min(2.8, 1.3 * d + 0.6), 1.5 * v)
      : "glass" === l
        ? [
            [1, 1],
            [3.01, 0.12],
          ].forEach(([r, g]) => {
            const o = a.createOscillator(),
              n = a.createGain();
            ((o.type = "sine"),
              (o.frequency.value = e * r),
              n.gain.setValueAtTime(1e-4, t),
              n.gain.linearRampToValueAtTime(v * g, t + 0.28),
              n.gain.setValueAtTime(v * g, t + d),
              n.gain.linearRampToValueAtTime(1e-4, t + d + 0.9),
              o.connect(n),
              n.connect(this.L.bus),
              o.start(t),
              o.stop(t + d + 1));
          })
        : "cello" === l
          ? (() => {
              const o = a.createOscillator(),
                n = a.createGain(),
                f = a.createBiquadFilter(),
                q = a.createOscillator(),
                qg = a.createGain();
              ((o.type = "sawtooth"),
                (o.frequency.value = e),
                (f.type = "lowpass"),
                (f.frequency.value = 720),
                qg.gain.setValueAtTime(0, t),
                qg.gain.linearRampToValueAtTime(9, t + 0.7),
                (q.frequency.value = 5),
                q.connect(qg),
                qg.connect(o.detune),
                n.gain.setValueAtTime(1e-4, t),
                n.gain.linearRampToValueAtTime(v * 0.5, t + 0.2),
                n.gain.setValueAtTime(v * 0.5, t + d - 0.1),
                n.gain.linearRampToValueAtTime(1e-4, t + d + 0.4),
                o.connect(f),
                f.connect(n),
                n.connect(this.L.bus),
                [o, q].forEach((x) => {
                  (x.start(t), x.stop(t + d + 0.5));
                }));
            })()
          : this.flute(e, t, d, v);
  },
  bell(e, t, d, v) {
    const a = AM,
      o = this.L.bus;
    [
      [1, 1, d],
      [2.76, 0.1, d * 0.25],
      [5.4, 0.03, d * 0.12],
    ].forEach(([r, g, l]) => {
      const s = a.createOscillator(),
        n = a.createGain();
      ((s.type = "sine"),
        (s.frequency.value = e * r),
        n.gain.setValueAtTime(1e-4, t),
        n.gain.exponentialRampToValueAtTime(v * g, t + 0.006),
        n.gain.exponentialRampToValueAtTime(1e-4, t + l),
        s.connect(n),
        n.connect(o),
        s.start(t),
        s.stop(t + l + 0.1));
    });
  },
  sw(e) {
    this.nk = e || 0;
  },
  /* niveau de chaque chapitre (0 = prologue) : ils s'entendent tous pareil */
  NV: [0.6, 0.81, 0.56, 0.56, 0.84, 0.51, 0.9, 0.86, 0.86, 0.62, 0.52],
  nv() {
    this.L && AM && this.L.out.gain.setTargetAtTime(this.NV[this.nk] || 0.7, AM.currentTime, 1.2);
  },
  bar(t) {
    (null !== this.ck && this.ck === this.nk) ||
      ((this.ck = this.nk), (this.th = prTheme(this.ck)), (this.n = 0), this.nv());
    const T = this.th,
      n = this.n++,
      c = T.CH[n % 8],
      m = T.ML[n % 8],
      B = T.B,
      od = Math.floor(n / 8) % 2;
    (c[1].forEach((e) => this.str(this.mf(e), t, 4 * B + 1.4, 0.016 * T.sv)),
      this.bass(this.mf(c[0]), t, 4 * B, 0.09));
    const A = c[1].concat(c[1].slice(0, 2).map((e) => e + 12)),
      P = [
        [0, 1, 2, 3, 4, 5, 4, 3],
        [0, -1, 2, -1, 4, -1, 2, -1],
        [5, 4, 3, 2, 3, 4, 2, 1],
      ][T.h],
      Q = od && 0 === T.h ? [5, 4, 3, 2, 3, 4, 2, 1] : P;
    Q.forEach((e, k) => {
      e >= 0 && this.harp(this.mf(A[e]), t + (k * B) / 2, 0.024 + 0.008 * Math.random());
    });
    for (let k = 0; k < 3; k++)
      if (Math.random() < 0.7) {
        const q = A[Math.floor(Math.random() * A.length)] + 12;
        this.bell(
          this.mf(q + (Math.random() < 0.5 ? 12 : 0)),
          t + ((0.5 + Math.floor(Math.random() * 7)) * B) / 2,
          3.2,
          0.011,
        );
      }
    let u = 0;
    m.forEach(([e, d]) => {
      (e && this.lead(this.mf(e - (od && n % 8 < 4 ? 12 : 0)), t + u * B, d * B * 0.97, 0.06 * T.lv, T.l),
        (u += d));
    });
  },
  loop() {
    clearTimeout(this.T);
    if (!this.on) return;
    if (!this.__pl && !this.__pg && !$("#sfr .prb")) return this.set(!1);
    if (this.L && void 0 !== AM && AM && (!document.hidden || bgOn()) && prefs().music) {
      const e = AM.currentTime;
      for (this.t < e && (this.t = e + 0.2); this.t < e + 1.4;) (this.bar(this.t), (this.t += 4 * this.th.B));
    }
    this.T = setTimeout(() => this.loop(), 200);
  },
  set(e) {
    (e = !!e) !== this.on &&
      ((this.on = e),
      e
        ? ((this.t = 0),
          (this.n = 0),
          (this.ck = null),
          this.build(),
          this.L && void 0 !== AM && AM && this.nv(),
          this.loop())
        : (clearTimeout(this.T),
          this.L && void 0 !== AM && AM && this.L.out.gain.setTargetAtTime(0, AM.currentTime, 0.6)),
      void 0 !== AM && AM && void 0 !== music && music && apply());
  },
};
function prMus(e, k) {
  "object" == typeof prMu && !e && (prMu.__pg = 0);
  if (PLK && !PLPA && /^pr\d+$/.test(PLK)) return;
  "object" == typeof prMu && ((prMu.nk = k || 0), prMu.set(!(!e || (void 0 !== PLK && PLK && !PLPA))));
}
