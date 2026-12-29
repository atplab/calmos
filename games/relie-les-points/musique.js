var fiMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  rep: 0,
  off: 0,
  E: 0.43,
  SC: [50, 57, 58, 60, 62, 64, 65, 69, 72, 74],
  PH: {
    A: [4, -1, 7, 6, -1, 4, 3, -1],
    B: [4, -1, 6, 5, -1, 3, 4, -1],
    C: [3, -1, 5, 4, -1, 2, 1, -1],
    D: [2, -1, 4, -1, 3, 1, -1, 2],
  },
  SEQ: "ABAC ABDC ABAC ADBC".replace(/ /g, "").split(""),
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain();
    t.gain.value = 0;
    const a = e.createBiquadFilter();
    ((a.type = "lowpass"), (a.frequency.value = 3200), (a.Q.value = 0.3), a.connect(t), t.connect(mgm));
    const s = (t, s, n) => {
        const o = e.createDelay(3),
          i = e.createGain(),
          r = e.createBiquadFilter(),
          l = e.createGain();
        return (
          (o.delayTime.value = t),
          (i.gain.value = s),
          (r.type = "lowpass"),
          (r.frequency.value = 1800),
          (l.gain.value = n),
          o.connect(r),
          r.connect(i),
          i.connect(o),
          r.connect(l),
          l.connect(a),
          o
        );
      },
      n = s(3 * this.E, 0.42, 0.34),
      o = s(5 * this.E, 0.36, 0.28),
      i = e.createGain();
    (i.connect(a), i.connect(n), i.connect(o));
    const r = e.createGain();
    (r.connect(a), (this.L = { out: t, bus: i, dry: r }));
  },
  hp(e, t, a, s) {
    const n = AM;
    [
      [1, 1, 2.8],
      [2, 0.34, 1.4],
      [2.99, 0.1, 0.7],
    ].forEach(([o, i, r]) => {
      const l = n.createOscillator(),
        c = n.createGain();
      ((l.type = "sine"),
        l.frequency.setValueAtTime(e * o * 1.012, t),
        l.frequency.exponentialRampToValueAtTime(e * o, t + 0.05),
        c.gain.setValueAtTime(1e-4, t),
        c.gain.exponentialRampToValueAtTime(a * i, t + 0.005),
        c.gain.exponentialRampToValueAtTime(1e-4, t + r),
        l.connect(c),
        c.connect(s),
        l.start(t),
        l.stop(t + r + 0.05));
    });
  },
  drone(e, t, a, s, n) {
    const o = AM;
    [-3, 3].forEach((i) => {
      const r = o.createOscillator(),
        l = o.createGain();
      ((r.type = "sine"),
        (r.frequency.value = e),
        (r.detune.value = i),
        l.gain.setValueAtTime(1e-4, t),
        l.gain.linearRampToValueAtTime(s, t + 0.4 * a),
        l.gain.linearRampToValueAtTime(1e-4, t + 1.1 * a),
        r.connect(l),
        l.connect(n),
        r.start(t),
        r.stop(t + 1.15 * a));
    });
  },
  tick() {
    const e = this.L,
      t = void 0 !== AM ? AM : null;
    if (e && t)
      for (this.t < t.currentTime && (this.t = t.currentTime + 0.2); this.t < t.currentTime + 0.9;) {
        const t = this.s,
          a = (t >> 3) % 16,
          s = t % 8,
          n = this.E,
          o = this.t + (s ? 0.012 * Math.random() : 0),
          i = this.PH[this.SEQ[a]];
        (t % 32 == 0 &&
          (this.drone(this.mf(38), this.t, 32 * n, 0.05, e.dry),
          this.drone(this.mf(45), this.t, 32 * n, 0.022, e.dry)),
          0 === s && this.hp(this.mf(this.SC[0]), o, 0.13, e.dry));
        const r = i[s];
        (r >= 0 && this.hp(this.mf(this.SC[r] + (this.rep, 0)), o, 0.07 + 0.02 * Math.random(), e.bus),
          s % 2 == 1 &&
            Math.random() < 0.16 &&
            this.hp(this.mf(this.SC[[7, 8, 9][(3 * Math.random()) | 0]]), o, 0.035, e.bus),
          (this.t += n),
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
      this.L.out.gain.setTargetAtTime(e && this.on ? 0.9 : 0, AM.currentTime, 1);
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
function fiMus(e) {
  "object" == typeof fiMu && fiMu.set(e);
}
