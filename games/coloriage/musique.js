var cbMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  rep: 0,
  off: 0,
  CH: [
    [42, [57, 61, 64, 68]],
    [47, [54, 58, 61, 66]],
    [40, [56, 59, 61, 64]],
    [45, [57, 61, 64, 68]],
    [38, [57, 61, 62, 66]],
    [38, [57, 61, 64, 66]],
    [37, [56, 59, 61, 64]],
    [37, [56, 59, 64, 68]],
  ],
  MEL: [
    [
      [73, 3],
      [71, 1],
      [69, 4],
    ],
    [
      [70, 2],
      [71, 2],
      [73, 4],
    ],
    [
      [68, 4],
      [0, 2],
      [71, 2],
    ],
    [
      [69, 6],
      [0, 2],
    ],
    [
      [66, 2],
      [69, 2],
      [73, 3],
      [74, 1],
    ],
    [
      [76, 4],
      [73, 2],
      [69, 2],
    ],
    [
      [71, 3],
      [68, 1],
      [64, 4],
    ],
    [
      [68, 4],
      [0, 4],
    ],
    [
      [0, 2],
      [73, 2],
      [76, 2],
      [73, 2],
    ],
    [
      [71, 4],
      [70, 2],
      [66, 2],
    ],
    [
      [68, 2],
      [71, 2],
      [76, 4],
    ],
    [
      [73, 6],
      [0, 2],
    ],
    [
      [74, 3],
      [73, 1],
      [69, 2],
      [66, 2],
    ],
    [
      [69, 4],
      [73, 4],
    ],
    [
      [71, 2],
      [68, 2],
      [64, 2],
      [68, 2],
    ],
    [
      [64, 6],
      [0, 2],
    ],
  ],
  E: 0.29,
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain();
    t.gain.value = 0;
    const a = e.createBiquadFilter();
    ((a.type = "lowpass"), (a.frequency.value = 3200), a.connect(t), t.connect(mgm));
    const s = e.createDelay(1.5),
      n = e.createGain(),
      o = e.createBiquadFilter(),
      i = e.createGain();
    ((s.delayTime.value = 3 * this.E),
      (n.gain.value = 0.28),
      (o.type = "lowpass"),
      (o.frequency.value = 1800),
      (i.gain.value = 0.34),
      s.connect(o),
      o.connect(n),
      n.connect(s),
      o.connect(i),
      i.connect(a));
    const r = e.createGain();
    (r.connect(a), r.connect(s));
    const l = e.createGain();
    l.connect(a);
    const c = e.createOscillator(),
      d = e.createGain(),
      f = e.createGain();
    ((f.gain.value = 1),
      (c.frequency.value = 4.2),
      (d.gain.value = 0.08),
      c.connect(d),
      d.connect(f.gain),
      c.start(),
      f.connect(r));
    const u = 0.3 * e.sampleRate,
      h = e.createBuffer(1, u, e.sampleRate),
      p = h.getChannelData(0);
    for (let e = 0; e < u; e++) p[e] = 2 * Math.random() - 1;
    const m = {};
    let b = 0;
    (this.MEL.forEach((e) =>
      e.forEach(([e, t]) => {
        (e && (m[b] = [e, t]), (b += t));
      }),
    ),
      (this.L = { out: t, bus: r, dry: l, ep: f, nb: h, M: m }));
  },
  epn(e, t, a, s, n) {
    const o = AM;
    [
      [1, 1, s],
      [2, 0.22, 0.6 * s],
      [7.1, 0.035, 0.18],
    ].forEach(([s, i, r]) => {
      const l = o.createOscillator(),
        c = o.createGain();
      ((l.type = "sine"),
        (l.frequency.value = e * s),
        c.gain.setValueAtTime(1e-4, t),
        c.gain.exponentialRampToValueAtTime(a * i, t + (s > 5 ? 0.002 : 0.012)),
        c.gain.exponentialRampToValueAtTime(1e-4, t + r),
        l.connect(c),
        c.connect(n),
        l.start(t),
        l.stop(t + r + 0.05));
    });
  },
  bass(e, t, a, s, n) {
    const o = AM,
      i = o.createOscillator(),
      r = o.createGain();
    ((i.type = "sine"),
      (i.frequency.value = e),
      r.gain.setValueAtTime(1e-4, t),
      r.gain.exponentialRampToValueAtTime(a, t + 0.02),
      r.gain.exponentialRampToValueAtTime(1e-4, t + s),
      i.connect(r),
      r.connect(n),
      i.start(t),
      i.stop(t + s + 0.05));
  },
  pad(e, t, a, s, n) {
    const o = AM,
      i = o.createOscillator(),
      r = o.createGain();
    ((i.type = "triangle"),
      (i.frequency.value = e),
      r.gain.setValueAtTime(1e-4, t),
      r.gain.linearRampToValueAtTime(s, t + 0.4 * a),
      r.gain.linearRampToValueAtTime(1e-4, t + 1.15 * a),
      i.connect(r),
      r.connect(n),
      i.start(t),
      i.stop(t + 1.2 * a));
  },
  brush(e, t, a, s) {
    const n = AM,
      o = n.createBufferSource(),
      i = n.createBiquadFilter(),
      r = n.createGain();
    ((o.buffer = s),
      (i.type = "bandpass"),
      (i.frequency.value = 3800),
      (i.Q.value = 0.6),
      r.gain.setValueAtTime(1e-4, e),
      r.gain.exponentialRampToValueAtTime(t, e + 0.03),
      r.gain.exponentialRampToValueAtTime(1e-4, e + 0.2),
      o.connect(i),
      i.connect(r),
      r.connect(a),
      o.start(e),
      o.stop(e + 0.25));
  },
  thump(e, t, a) {
    const s = AM,
      n = s.createOscillator(),
      o = s.createGain();
    ((n.type = "sine"),
      n.frequency.setValueAtTime(80, e),
      n.frequency.exponentialRampToValueAtTime(45, e + 0.16),
      o.gain.setValueAtTime(1e-4, e),
      o.gain.exponentialRampToValueAtTime(t, e + 0.008),
      o.gain.exponentialRampToValueAtTime(1e-4, e + 0.24),
      n.connect(o),
      o.connect(a),
      n.start(e),
      n.stop(e + 0.26));
  },
  tick() {
    const e = this.L,
      t = void 0 !== AM ? AM : null;
    if (e && t)
      for (this.t < t.currentTime && (this.t = t.currentTime + 0.2); this.t < t.currentTime + 0.9;) {
        const t = this.s,
          a = (t >> 3) % 16,
          s = t % 8,
          [n, o] = this.CH[a % 8],
          i = this.t,
          r = this.E;
        (0 === s &&
          (o.forEach((t, a) => this.epn(this.mf(t), i + 0.018 * a, 0.05, 2.6, e.ep)),
          o.forEach((t) => this.pad(this.mf(t - 12), i, 8 * r, 0.012, e.dry))),
          (3 === s || (6 === s && a % 2 == 1)) &&
            o.slice(1).forEach((t, a) => this.epn(this.mf(t), i + 0.014 * a, 0.026, 1.2, e.ep)),
          0 === s && this.bass(this.mf(n), i, 0.2, 4.5 * r, e.dry),
          5 === s && this.bass(this.mf(n + (a % 2 ? 7 : 12)), i, 0.11, 2.5 * r, e.dry),
          0 === s && this.rep > 0 && this.thump(i, 0.05, e.dry),
          (2 === s || 6 === s) && this.rep > 0 && this.brush(i, 0.016, e.dry, e.nb));
        const l = e.M[t];
        (l && this.epn(this.mf(l[0] + 12), i, this.rep % 2 ? 0.06 : 0.07, Math.min(3, l[1] * r + 1.2), e.bus),
          (this.t += r),
          (this.s = (this.s + 1) % 128),
          0 === this.s && this.rep++);
      }
  },
  loop() {
    (clearTimeout(this.T),
      this.on &&
        (!this.L && void 0 !== AM && AM && (this.build(), apply()),
        this.L && (!document.hidden || bgOn()) && prefs().music && this.tick(),
        (this.T = setTimeout(() => this.loop(), 110))));
  },
  vol(e) {
    this.L &&
      void 0 !== AM &&
      AM &&
      this.L.out.gain.setTargetAtTime(e && this.on ? 0.9 : 0, AM.currentTime, 0.8);
  },
  set(e) {
    (e = !!e) !== this.on &&
      ((this.on = e),
      e
        ? (Date.now() - (this.off || 0) > 45e3 && ((this.s = 0), (this.rep = 0), (this.t = 0)),
          this.build(),
          this.loop())
        : (clearTimeout(this.T), (this.off = Date.now())),
      void 0 !== AM && AM && void 0 !== music && music && apply());
  },
};
function cbMus(e) {
  "object" == typeof cbMu && cbMu.set(e);
}
