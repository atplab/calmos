var dmMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  rep: 0,
  off: 0,
  E: 0.46,
  CH: [
    [41, [57, 60, 65, 69, 72]],
    [38, [57, 62, 65, 69, 74]],
    [34, [58, 62, 65, 70, 74]],
    [36, [55, 60, 64, 67, 72]],
    [41, [57, 60, 65, 69, 72]],
    [33, [57, 60, 64, 69, 72]],
    [34, [58, 62, 65, 70, 74]],
    [36, [55, 60, 64, 67, 72]],
    [41, [57, 60, 65, 69, 72]],
    [38, [57, 62, 65, 69, 74]],
    [31, [55, 58, 62, 67, 70]],
    [36, [55, 60, 64, 67, 72]],
    [41, [57, 60, 65, 69, 72]],
    [34, [58, 62, 65, 70, 74]],
    [36, [55, 60, 64, 67, 72]],
    [41, [57, 60, 65, 69, 72]],
  ],
  PAT: [0, 2, 1, 3, 2, 4, 3, 1],
  MEL: [
    [0, 0, 81, 4],
    [0, 4, 79, 2],
    [0, 6, 77, 2],
    [1, 0, 74, 4],
    [1, 4, 77, 4],
    [2, 0, 79, 4],
    [2, 4, 77, 2],
    [2, 6, 74, 2],
    [3, 0, 76, 6],
    [3, 6, 72, 2],
    [4, 0, 77, 4],
    [4, 4, 81, 4],
    [5, 0, 84, 4],
    [5, 4, 81, 4],
    [6, 0, 82, 4],
    [6, 4, 79, 2],
    [6, 6, 77, 2],
    [7, 0, 79, 8],
    [8, 0, 81, 4],
    [8, 4, 84, 2],
    [8, 6, 81, 2],
    [9, 0, 77, 4],
    [9, 4, 74, 4],
    [10, 0, 79, 4],
    [10, 4, 82, 4],
    [11, 0, 79, 4],
    [11, 4, 76, 4],
    [12, 0, 77, 4],
    [12, 4, 72, 2],
    [12, 6, 74, 2],
    [13, 0, 77, 4],
    [13, 4, 74, 4],
    [14, 0, 76, 4],
    [14, 4, 79, 4],
    [15, 0, 77, 8],
  ],
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain();
    t.gain.value = 0;
    const a = e.createBiquadFilter();
    ((a.type = "lowpass"), (a.frequency.value = 3e3), (a.Q.value = 0.3), a.connect(t), t.connect(mgm));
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
      n = s(0.37, 0.4, 0.3),
      o = s(0.61, 0.34, 0.24),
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
        (0 === s && this.bass(this.mf(n), i, 8 * r, 0.15, e.dry),
          this.pno(this.mf(o[this.PAT[s]]), i, 5 * r, 0 === s ? 0.055 : s % 2 ? 0.028 : 0.036, e.bus));
        const l = e.M[t];
        (l && this.vln(this.mf(l[0]), i, l[1] * r, 0.03, e.bus),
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
      this.L.out.gain.setTargetAtTime(e && this.on ? 0.68 : 0, AM.currentTime, 1);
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
function dmMus(e) {
  "object" == typeof dmMu && dmMu.set(e);
}
