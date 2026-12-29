var lfMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  rep: 0,
  off: 0,
  E: 0.6,
  CH: [
    [33, [57, 60, 64, 67, 71]],
    [29, [57, 60, 64, 69]],
    [36, [55, 60, 64, 67, 71]],
    [31, [55, 59, 62, 66, 69]],
    [38, [57, 60, 64, 65, 69]],
    [29, [57, 60, 64, 69]],
    [28, [55, 59, 62, 67]],
    [33, [57, 60, 64, 67, 71]],
  ],
  MEL: [
    [4, 76, 6],
    [14, 72, 4],
    [22, 74, 8],
    [34, 72, 5],
    [44, 69, 6],
    [52, 71, 8],
    [66, 76, 6],
    [76, 79, 5],
    [84, 76, 8],
    [98, 74, 5],
    [106, 72, 6],
    [114, 71, 5],
    [122, 69, 6],
  ],
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain();
    t.gain.value = 0;
    const a = e.createBiquadFilter();
    ((a.type = "lowpass"), (a.frequency.value = 2600), (a.Q.value = 0.3), a.connect(t), t.connect(mgm));
    const s = (t, s, n) => {
        const o = e.createDelay(3),
          i = e.createGain(),
          r = e.createBiquadFilter(),
          l = e.createGain();
        return (
          (o.delayTime.value = t),
          (i.gain.value = s),
          (r.type = "lowpass"),
          (r.frequency.value = 1500),
          (l.gain.value = n),
          o.connect(r),
          r.connect(i),
          i.connect(o),
          r.connect(l),
          l.connect(a),
          o
        );
      },
      n = s(3 * this.E, 0.38, 0.34),
      o = s(5 * this.E, 0.3, 0.26),
      i = e.createGain();
    (i.connect(a), i.connect(n), i.connect(o));
    const r = e.createGain();
    r.connect(a);
    const l = {};
    (this.MEL.forEach(([e, t, a]) => {
      l[e] = [t, a];
    }),
      (this.L = { out: t, bus: i, dry: r, M: l }));
  },
  pno(e, t, a, s, n) {
    const o = AM;
    [
      [1, 1, "sine"],
      [2, 0.16, "sine"],
      [3, 0.04, "sine"],
      [1, 0.2, "triangle"],
    ].forEach(([i, r, l], c) => {
      const d = o.createOscillator(),
        f = o.createGain();
      ((d.type = l),
        (d.frequency.value = e * i),
        3 === c && (d.detune.value = 4),
        f.gain.setValueAtTime(1e-4, t),
        f.gain.exponentialRampToValueAtTime(s * r, t + 0.025),
        f.gain.exponentialRampToValueAtTime(s * r * 0.35, t + 0.7),
        f.gain.exponentialRampToValueAtTime(1e-4, t + a),
        d.connect(f),
        f.connect(n),
        d.start(t),
        d.stop(t + a + 0.05));
    });
  },
  pad(e, t, a, s, n) {
    const o = AM;
    [-5, 5].forEach((i) => {
      const r = o.createOscillator(),
        l = o.createGain();
      ((r.type = "triangle"),
        (r.frequency.value = e),
        (r.detune.value = i),
        l.gain.setValueAtTime(1e-4, t),
        l.gain.linearRampToValueAtTime(s, t + 0.45 * a),
        l.gain.linearRampToValueAtTime(1e-4, t + 1.1 * a),
        r.connect(l),
        l.connect(n),
        r.start(t),
        r.stop(t + 1.15 * a));
    });
  },
  bass(e, t, a, s, n) {
    const o = AM,
      i = o.createOscillator(),
      r = o.createGain();
    ((i.type = "sine"),
      (i.frequency.value = e),
      r.gain.setValueAtTime(1e-4, t),
      r.gain.linearRampToValueAtTime(s, t + 0.4),
      r.gain.exponentialRampToValueAtTime(1e-4, t + a),
      i.connect(r),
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
          a = (t >> 4) % 8,
          s = t % 16,
          [n, o] = this.CH[a],
          i = this.t,
          r = this.E;
        0 === s &&
          (o.slice(0, 4).forEach((t) => this.pad(this.mf(t - 12), i, 16 * r, 0.01, e.dry)),
          this.bass(this.mf(n), i, 14 * r, 0.16, e.dry));
        const l = { 0: 0, 5: 2, 9: 1, 12: 3 };
        s in l && this.pno(this.mf(o[l[s] % o.length]), i, 6 * r, 0 === s ? 0.06 : 0.04, e.bus);
        const c = e.M[t];
        (c && this.pno(this.mf(c[0]), i, c[1] * r + 1, 0.07, e.bus),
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
      this.L.out.gain.setTargetAtTime(e && this.on ? 1.41 : 0, AM.currentTime, 1);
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
function lfMus(e) {
  "object" == typeof lfMu && lfMu.set(e);
}
