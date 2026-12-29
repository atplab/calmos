var chMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  rep: 0,
  off: 0,
  E: 0.42,
  CH: [
    [38, [57, 62, 64, 66, 69]],
    [43, [54, 59, 62, 66, 73]],
    [47, [54, 57, 61, 62, 66]],
    [45, [52, 57, 59, 61, 64]],
    [38, [57, 62, 64, 66, 69]],
    [43, [54, 59, 62, 66, 73]],
    [40, [52, 55, 59, 62, 66]],
    [45, [52, 57, 61, 64, 71]],
  ],
  MEL: [
    [
      [78, 6],
      [76, 2],
    ],
    [[74, 8]],
    [
      [0, 4],
      [73, 2],
      [74, 2],
    ],
    [[78, 8]],
    [
      [81, 6],
      [78, 2],
    ],
    [[76, 8]],
    [
      [0, 4],
      [74, 2],
      [73, 2],
    ],
    [[71, 8]],
    [
      [69, 4],
      [74, 4],
    ],
    [
      [76, 6],
      [78, 2],
    ],
    [[73, 8]],
    [[0, 8]],
    [
      [78, 3],
      [76, 1],
      [74, 4],
    ],
    [
      [71, 4],
      [69, 4],
    ],
    [
      [73, 6],
      [71, 2],
    ],
    [[69, 8]],
  ],
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain();
    t.gain.value = 0;
    const a = e.createBiquadFilter();
    ((a.type = "lowpass"), (a.frequency.value = 4200), a.connect(t), t.connect(mgm));
    const s = (t, s, n) => {
        const o = e.createDelay(2),
          i = e.createGain(),
          r = e.createBiquadFilter(),
          l = e.createGain();
        return (
          (o.delayTime.value = t),
          (i.gain.value = s),
          (r.type = "lowpass"),
          (r.frequency.value = 2e3),
          (l.gain.value = n),
          o.connect(r),
          r.connect(i),
          i.connect(o),
          r.connect(l),
          l.connect(a),
          o
        );
      },
      n = s(3 * this.E, 0.42, 0.4),
      o = s(5 * this.E, 0.35, 0.3),
      i = e.createGain();
    (i.connect(a), i.connect(n), i.connect(o));
    const r = e.createGain();
    r.connect(a);
    const l = e.createBiquadFilter();
    ((l.type = "lowpass"), (l.frequency.value = 900), (l.Q.value = 0.5));
    const c = e.createGain();
    ((c.gain.value = 1), l.connect(c), c.connect(r));
    const d = e.createOscillator(),
      f = e.createGain();
    ((d.frequency.value = 0.06), (f.gain.value = 380), d.connect(f), f.connect(l.frequency), d.start());
    const u = {};
    let h = 0;
    (this.MEL.forEach((e) =>
      e.forEach(([e, t]) => {
        (e && (u[h] = [e, t]), (h += t));
      }),
    ),
      (this.L = { out: t, bus: i, dry: r, pf: l, M: u }));
  },
  harp(e, t, a, s, n = 2.4) {
    const o = AM;
    [
      [1, 1, n],
      [2, 0.25, 0.5 * n],
      [3, 0.07, 0.25 * n],
    ].forEach(([n, i, r]) => {
      const l = o.createOscillator(),
        c = o.createGain();
      ((l.type = 1 === n ? "triangle" : "sine"),
        (l.frequency.value = e * n),
        c.gain.setValueAtTime(1e-4, t),
        c.gain.exponentialRampToValueAtTime(a * i, t + 0.006),
        c.gain.exponentialRampToValueAtTime(1e-4, t + r),
        l.connect(c),
        c.connect(s),
        l.start(t),
        l.stop(t + r + 0.05));
    });
  },
  bell(e, t, a, s) {
    const n = AM;
    [
      [1, 1, 3],
      [2.76, 0.14, 1],
      [5.4, 0.05, 0.4],
    ].forEach(([o, i, r]) => {
      const l = n.createOscillator(),
        c = n.createGain();
      ((l.type = "sine"),
        (l.frequency.value = e * o),
        c.gain.setValueAtTime(1e-4, t),
        c.gain.exponentialRampToValueAtTime(a * i, t + 0.004),
        c.gain.exponentialRampToValueAtTime(1e-4, t + r),
        l.connect(c),
        c.connect(s),
        l.start(t),
        l.stop(t + r + 0.05));
    });
  },
  pad(e, t, a, s, n) {
    const o = AM;
    [-6, 6].forEach((i) => {
      const r = o.createOscillator(),
        l = o.createGain();
      ((r.type = "sawtooth"),
        (r.frequency.value = e),
        (r.detune.value = i),
        l.gain.setValueAtTime(1e-4, t),
        l.gain.linearRampToValueAtTime(s, t + 0.4 * a),
        l.gain.linearRampToValueAtTime(1e-4, t + 1.1 * a),
        r.connect(l),
        l.connect(n.pf),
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
      r.gain.linearRampToValueAtTime(s, t + 0.3),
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
          a = ((t >> 3) >> 1) % 8,
          s = t % 16,
          [n, o] = this.CH[a],
          i = this.t,
          r = this.E;
        0 === s &&
          (o.slice(0, 4).forEach((t) => this.pad(this.mf(t), i, 16 * r, 0.012, e)),
          this.bass(this.mf(n), i, 15 * r, 0.13, e.dry));
        const l = [0, 2, 4, 1, 3, 4, 2, 1];
        s % 2 == 0 &&
          this.harp(this.mf(o[l[(s / 2) % 8]]), i + 0.02 * Math.random(), 0 === s ? 0.07 : 0.045, e.bus);
        const c = e.M[t % 128];
        (c && this.harp(this.mf(c[0]), i, 0.09, e.bus, Math.min(4, c[1] * r + 1.6)),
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
      this.L.out.gain.setTargetAtTime(e && this.on ? 1.05 : 0, AM.currentTime, 1);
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
function chMus(e) {
  // Regarde bien : la forêt joue chMu, les autres mondes leur musique CTSND (sons.js)
  window.ctMusOn = !!e;
  const w = "cherche" === cur && window.ctMondeSon ? window.ctMondeSon : "foret";
  "object" == typeof chMu && chMu.set(!!e && "foret" === w);
  "object" == typeof CTSND && CTSND.etat(!!e && "foret" !== w, w);
  /* la nappe de fond de l'app se baisse aussi sous les musiques des autres mondes */
  "undefined" != typeof AM && AM && music && apply();
}
