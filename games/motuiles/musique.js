var mtMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  rep: 0,
  off: 0,
  E: 0.62,
  CH: [
    [41, [60, 65, 69, 72, 76]],
    [38, [57, 62, 65, 69, 72]],
    [34, [58, 62, 65, 69, 74]],
    [36, [60, 64, 67, 72, 74]],
    [41, [60, 65, 67, 72, 77]],
    [33, [57, 60, 64, 69, 72]],
    [34, [58, 62, 65, 70, 74]],
    [36, [55, 60, 64, 67, 72]],
    [38, [57, 62, 65, 69, 76]],
    [33, [57, 60, 64, 69, 71]],
    [34, [58, 62, 67, 70, 74]],
    [36, [60, 64, 67, 72, 76]],
    [41, [60, 65, 69, 72, 79]],
    [38, [57, 62, 64, 69, 74]],
    [34, [58, 62, 65, 69, 72]],
    [36, [55, 60, 64, 67, 74]],
  ],
  PAT: [0, 2, 4, 1, 3, 2, 4, 2],
  MEL: [
    [0, 0, 76, 8],
    [2, 0, 77, 8],
    [4, 0, 72, 8],
    [6, 0, 74, 8],
    [8, 0, 76, 6],
    [8, 6, 77, 2],
    [10, 0, 74, 8],
    [12, 0, 79, 8],
    [14, 0, 77, 4],
    [14, 4, 76, 4],
    [15, 0, 72, 8],
  ],
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain();
    t.gain.value = 0;
    const a = e.createBiquadFilter();
    ((a.type = "lowpass"), (a.frequency.value = 2200), (a.Q.value = 0.3), a.connect(t), t.connect(mgm));
    const s = (t, s, n) => {
        const o = e.createDelay(3),
          i = e.createGain(),
          r = e.createBiquadFilter(),
          l = e.createGain();
        return (
          (o.delayTime.value = t),
          (i.gain.value = s),
          (r.type = "lowpass"),
          (r.frequency.value = 1700),
          (l.gain.value = n),
          o.connect(r),
          r.connect(i),
          i.connect(o),
          r.connect(l),
          l.connect(a),
          o
        );
      },
      n = s(0.52, 0.42, 0.32),
      o = s(0.83, 0.36, 0.26),
      i = e.createGain();
    (i.connect(a), i.connect(n), i.connect(o));
    const r = e.createGain();
    r.connect(a);
    const l = {};
    (this.MEL.forEach(([e, t, a, s]) => {
      l[8 * e + t] = [a, s];
    }),
      (this.L = { out: t, bus: i, dry: r, M: l }));
  },
  pno(e, t, a, s, n) {
    const o = AM;
    [
      [1, 1, "triangle"],
      [2, 0.18, "sine"],
      [3, 0.06, "sine"],
      [4, 0.02, "sine"],
    ].forEach(([i, r, l], c) => {
      const d = o.createOscillator(),
        f = o.createGain();
      ((d.type = l),
        (d.frequency.value = e * i),
        f.gain.setValueAtTime(1e-4, t),
        f.gain.exponentialRampToValueAtTime(s * r, t + 0.008),
        f.gain.exponentialRampToValueAtTime(s * r * 0.3, t + 0.5),
        f.gain.exponentialRampToValueAtTime(1e-4, t + a),
        d.connect(f),
        f.connect(n),
        d.start(t),
        d.stop(t + a + 0.05));
    });
  },
  vln(e, t, a, s, n) {
    const o = AM,
      i = o.createOscillator(),
      r = o.createOscillator(),
      l = o.createGain(),
      c = o.createBiquadFilter(),
      d = o.createOscillator(),
      f = o.createGain();
    ((i.type = "sawtooth"),
      (r.type = "sine"),
      (i.frequency.value = e),
      (r.frequency.value = e),
      (c.type = "lowpass"),
      (c.frequency.value = 1500),
      (c.Q.value = 0.5),
      (d.frequency.value = 5),
      (f.gain.value = 0.006 * e),
      d.connect(f),
      f.connect(i.frequency),
      f.connect(r.frequency),
      l.gain.setValueAtTime(1e-4, t),
      l.gain.linearRampToValueAtTime(s, t + 0.25),
      l.gain.setTargetAtTime(0.75 * s, t + 0.4, 0.6),
      l.gain.setTargetAtTime(1e-4, t + a - 0.25, 0.18),
      i.connect(c),
      r.connect(c),
      c.connect(l),
      l.connect(n),
      [i, r, d].forEach((e) => {
        (e.start(t), e.stop(t + a + 0.6));
      }));
  },
  bass(e, t, a, s, n) {
    const o = AM,
      i = o.createOscillator(),
      r = o.createGain(),
      l = o.createBiquadFilter();
    ((i.type = "triangle"),
      (i.frequency.value = e),
      (l.type = "lowpass"),
      (l.frequency.value = 420),
      r.gain.setValueAtTime(1e-4, t),
      r.gain.exponentialRampToValueAtTime(s, t + 0.03),
      r.gain.exponentialRampToValueAtTime(0.5 * s, t + 0.5 * a),
      r.gain.exponentialRampToValueAtTime(1e-4, t + a),
      i.connect(l),
      l.connect(r),
      r.connect(n),
      i.start(t),
      i.stop(t + a + 0.05));
  },
  tick() {
    const e = this.L,
      t = void 0 !== AM ? AM : null;
    if (e && t)
      for (this.t < t.currentTime && (this.t = t.currentTime + 0.2); this.t < t.currentTime + 0.9;) {
        const t = this.s,
          a = (t >> 3) % 16,
          s = t % 8,
          [n, o] = this.CH[a],
          i = this.t + (s ? 0.01 * Math.random() : 0),
          r = this.E;
        (0 === s && this.bass(this.mf(n), i, 8 * r, 0.11, e.dry),
          (s % 2 === 0 || Math.random() < 0.35) &&
            this.pno(this.mf(o[this.PAT[s]]), i, 6 * r, 0 === s ? 0.04 : 0.022, e.bus));
        const l = e.M[t];
        (l && this.vln(this.mf(l[0]), i, l[1] * r, 0.018, e.bus),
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
        (this.T = setTimeout(() => this.loop(), 120))));
  },
  vol(e) {
    this.L &&
      void 0 !== AM &&
      AM &&
      this.L.out.gain.setTargetAtTime(e && this.on ? 1.54 : 0, AM.currentTime, 1);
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
function mtMus(e) {
  "object" == typeof mtMu && mtMu.set(e);
}
