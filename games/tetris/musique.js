var ttMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  rep: 0,
  CH: [
    [45, [57, 60, 64, 69, 72, 76]],
    [45, [57, 60, 64, 69, 72, 76]],
    [40, [56, 59, 64, 68, 71, 76]],
    [40, [56, 59, 64, 68, 71, 76]],
    [45, [57, 60, 64, 69, 72, 76]],
    [38, [57, 62, 65, 69, 74, 77]],
    [40, [56, 59, 64, 68, 71, 76]],
    [45, [57, 60, 64, 69, 72, 76]],
    [41, [57, 60, 65, 69, 72, 77]],
    [48, [55, 60, 64, 67, 72, 76]],
    [38, [57, 62, 65, 69, 74, 77]],
    [40, [56, 59, 64, 68, 71, 76]],
    [45, [57, 60, 64, 69, 72, 76]],
    [38, [57, 62, 65, 69, 74, 77]],
    [40, [56, 59, 64, 68, 71, 76]],
    [45, [57, 60, 64, 69, 72, 76]],
  ],
  MEL: [
    [
      [76, 3],
      [72, 1],
      [74, 2],
      [71, 2],
    ],
    [
      [72, 2],
      [69, 2],
      [69, 2],
      [72, 2],
    ],
    [
      [71, 3],
      [68, 1],
      [71, 2],
      [74, 2],
    ],
    [
      [76, 2],
      [74, 2],
      [71, 4],
    ],
    [
      [74, 2],
      [76, 2],
      [77, 1],
      [76, 1],
      [74, 2],
    ],
    [
      [72, 4],
      [74, 2],
      [71, 2],
    ],
    [
      [74, 2],
      [71, 2],
      [68, 2],
      [71, 2],
    ],
    [
      [69, 6],
      [0, 2],
    ],
    [
      [77, 3],
      [81, 1],
      [79, 2],
      [77, 2],
    ],
    [
      [76, 3],
      [72, 1],
      [76, 2],
      [74, 2],
    ],
    [
      [74, 2],
      [77, 2],
      [81, 3],
      [79, 1],
    ],
    [
      [80, 4],
      [76, 4],
    ],
    [
      [81, 2],
      [76, 2],
      [72, 2],
      [76, 2],
    ],
    [
      [77, 3],
      [74, 1],
      [77, 2],
      [81, 2],
    ],
    [
      [80, 2],
      [76, 2],
      [74, 2],
      [71, 2],
    ],
    [
      [69, 4],
      [0, 4],
    ],
  ],
  PAT: [0, 2, 1, 3, 2, 4, 3, 2],
  E: 0.25,
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain();
    ((t.gain.value = 0), t.connect(mgm));
    const a = e.createDelay(1.2),
      s = e.createGain(),
      n = e.createBiquadFilter(),
      o = e.createGain();
    ((a.delayTime.value = 3 * this.E),
      (s.gain.value = 0.3),
      (n.type = "lowpass"),
      (n.frequency.value = 2200),
      (o.gain.value = 0.4),
      a.connect(n),
      n.connect(s),
      s.connect(a),
      n.connect(o),
      o.connect(t));
    const i = e.createGain();
    (i.connect(t), i.connect(a));
    const r = e.createGain();
    r.connect(t);
    const l = 0.3 * e.sampleRate,
      c = e.createBuffer(1, l, e.sampleRate),
      d = c.getChannelData(0);
    for (let e = 0; e < l; e++) d[e] = 2 * Math.random() - 1;
    const f = {};
    let u = 0;
    (this.MEL.forEach((e) =>
      e.forEach(([e, t]) => {
        (e && (f[u] = [e, t]), (u += t));
      }),
    ),
      (this.L = { out: t, bus: i, dry: r, nb: c, M: f }));
  },
  lead(e, t, a, s, n) {
    const o = AM,
      i = o.createOscillator(),
      r = o.createOscillator(),
      l = o.createGain(),
      c = o.createGain(),
      d = o.createBiquadFilter();
    ((i.type = "triangle"),
      (r.type = "sine"),
      (i.frequency.value = e),
      (r.frequency.value = 2 * e),
      (r.detune.value = 4),
      (c.gain.value = 0.05),
      (d.type = "lowpass"),
      d.frequency.setValueAtTime(1500, t),
      d.frequency.exponentialRampToValueAtTime(650, t + a),
      (d.Q.value = 0.7),
      l.gain.setValueAtTime(1e-4, t),
      l.gain.exponentialRampToValueAtTime(s, t + 0.03),
      l.gain.setTargetAtTime(0.6 * s, t + 0.08, 0.16),
      l.gain.setTargetAtTime(1e-4, t + 0.9 * a, 0.08),
      i.connect(d),
      r.connect(c),
      c.connect(d),
      d.connect(l),
      l.connect(n),
      i.start(t),
      r.start(t),
      i.stop(t + a + 0.5),
      r.stop(t + a + 0.5));
  },
  bass(e, t, a, s) {
    const n = AM,
      o = n.createOscillator(),
      i = n.createGain(),
      r = n.createBiquadFilter();
    ((o.type = "triangle"),
      (o.frequency.value = e),
      (r.type = "lowpass"),
      (r.frequency.value = 600),
      i.gain.setValueAtTime(1e-4, t),
      i.gain.exponentialRampToValueAtTime(a, t + 0.008),
      i.gain.exponentialRampToValueAtTime(1e-4, t + 0.32),
      o.connect(r),
      r.connect(i),
      i.connect(s),
      o.start(t),
      o.stop(t + 0.36));
  },
  bell(e, t, a, s) {
    const n = AM;
    [
      [1, 1, 0.7],
      [2.76, 0.12, 0.25],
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
    const o = AM,
      i = o.createOscillator(),
      r = o.createGain();
    ((i.type = "sine"),
      (i.frequency.value = e),
      r.gain.setValueAtTime(1e-4, t),
      r.gain.linearRampToValueAtTime(s, t + 0.3 * a),
      r.gain.linearRampToValueAtTime(1e-4, t + 1.2 * a),
      i.connect(r),
      r.connect(n),
      i.start(t),
      i.stop(t + 1.25 * a));
  },
  thump(e, t, a) {
    const s = AM,
      n = s.createOscillator(),
      o = s.createGain();
    ((n.type = "sine"),
      n.frequency.setValueAtTime(95, e),
      n.frequency.exponentialRampToValueAtTime(48, e + 0.14),
      o.gain.setValueAtTime(1e-4, e),
      o.gain.exponentialRampToValueAtTime(t, e + 0.006),
      o.gain.exponentialRampToValueAtTime(1e-4, e + 0.2),
      n.connect(o),
      o.connect(a),
      n.start(e),
      n.stop(e + 0.22));
  },
  brush(e, t, a, s) {
    const n = AM,
      o = n.createBufferSource(),
      i = n.createBiquadFilter(),
      r = n.createGain();
    ((o.buffer = s),
      (i.type = "highpass"),
      (i.frequency.value = 5200),
      r.gain.setValueAtTime(1e-4, e),
      r.gain.exponentialRampToValueAtTime(t, e + 0.01),
      r.gain.exponentialRampToValueAtTime(1e-4, e + 0.09),
      o.connect(i),
      i.connect(r),
      r.connect(a),
      o.start(e),
      o.stop(e + 0.12));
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
          i = this.t,
          r = this.E,
          l = this.rep % 2 == 1;
        (0 === s && [o[0], o[1], o[2]].forEach((t) => this.pad(this.mf(t), i, 8 * r, 0.026, e.dry)),
          (0 !== s && 4 !== s) || this.bass(this.mf(n), i, 0 === s ? 0.17 : 0.11, e.dry),
          6 === s && this.bass(this.mf(n + 12), i, 0.06, e.dry),
          0 === s && this.thump(i, 0.05, e.dry),
          (3 !== s && 7 !== s) || this.brush(i, 0.014, e.dry, e.nb),
          this.bell(this.mf(o[this.PAT[s]] + 12), i, l ? 0.032 : 0.022, e.bus));
        const c = e.M[t];
        (c &&
          this.lead(this.mf(c[0] + (l && a >= 8 ? 12 : 0)), i, c[1] * r, l && a >= 8 ? 0.06 : 0.085, e.bus),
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
      this.L.out.gain.setTargetAtTime(e && this.on ? 0.64 : 0, AM.currentTime, 0.6);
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
function ttMus(e) {
  "object" == typeof ttMu && ttMu.set(e);
}
