var unMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  rep: 0,
  off: 0,
  Q: 0.68,
  CH: [
    [41, 4, [57, 60, 64, 67]],
    [38, 4, [54, 59, 60, 64]],
    [43, 3, [58, 62, 65, 69]],
    [48, 4, [52, 57, 58, 62]],
    [45, 3, [55, 59, 60, 64]],
    [38, 4, [54, 59, 60, 64]],
    [43, 3, [58, 62, 65, 69]],
    [48, 4, [52, 57, 58, 62]],
    [41, 4, [57, 60, 64, 67]],
    [41, 4, [57, 62, 63, 67]],
    [46, 4, [57, 60, 62, 65]],
    [39, 4, [55, 60, 61, 65]],
    [45, 3, [55, 59, 60, 64]],
    [38, 4, [54, 59, 60, 64]],
    [43, 3, [58, 62, 65, 69]],
    [48, 4, [52, 57, 58, 62]],
  ],
  MEL: [
    [
      [72, 3],
      [69, 1],
      [76, 4],
    ],
    [
      [74, 2],
      [72, 2],
      [66, 4],
    ],
    [
      [67, 3],
      [70, 1],
      [74, 2],
      [72, 2],
    ],
    [
      [70, 4],
      [0, 2],
      [67, 2],
    ],
    [
      [72, 3],
      [71, 1],
      [69, 2],
      [67, 2],
    ],
    [
      [66, 2],
      [69, 2],
      [72, 4],
    ],
    [
      [74, 3],
      [72, 1],
      [70, 2],
      [69, 2],
    ],
    [
      [67, 6],
      [0, 2],
    ],
    [
      [69, 2],
      [72, 2],
      [76, 2],
      [79, 2],
    ],
    [
      [77, 4],
      [75, 2],
      [74, 2],
    ],
    [
      [74, 3],
      [72, 1],
      [69, 4],
    ],
    [
      [67, 2],
      [70, 2],
      [73, 4],
    ],
    [
      [72, 4],
      [0, 2],
      [71, 2],
    ],
    [
      [69, 3],
      [66, 1],
      [69, 2],
      [72, 2],
    ],
    [
      [70, 2],
      [69, 2],
      [67, 2],
      [65, 2],
    ],
    [
      [64, 2],
      [67, 2],
      [70, 2],
      [0, 2],
    ],
  ],
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain();
    t.gain.value = 0;
    const a = e.createBiquadFilter();
    ((a.type = "lowpass"), (a.frequency.value = 5200), a.connect(t), t.connect(mgm));
    const s = e.createDelay(1),
      n = e.createGain(),
      o = e.createBiquadFilter(),
      i = e.createGain();
    ((s.delayTime.value = 0.19),
      (n.gain.value = 0.22),
      (o.type = "lowpass"),
      (o.frequency.value = 2400),
      (i.gain.value = 0.3),
      s.connect(o),
      o.connect(n),
      n.connect(s),
      o.connect(i),
      i.connect(a));
    const r = e.createGain();
    (r.connect(a), r.connect(s));
    const l = e.createGain();
    l.connect(a);
    const c = e.createGain(),
      d = e.createOscillator(),
      f = e.createGain();
    ((d.frequency.value = 5.2),
      (f.gain.value = 0.22),
      d.connect(f),
      f.connect(c.gain),
      d.start(),
      c.connect(r));
    const u = 0.6 * e.sampleRate,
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
      (this.L = { out: t, bus: r, dry: l, vb: c, nb: h, M: m }));
  },
  vib(e, t, a, s, n) {
    const o = AM;
    [
      [1, 1, a],
      [4, 0.06, 0.25],
      [10, 0.015, 0.08],
    ].forEach(([a, i, r]) => {
      const l = o.createOscillator(),
        c = o.createGain();
      ((l.type = "sine"),
        (l.frequency.value = e * a),
        c.gain.setValueAtTime(1e-4, t),
        c.gain.exponentialRampToValueAtTime(s * i, t + 0.004),
        c.gain.exponentialRampToValueAtTime(1e-4, t + r),
        l.connect(c),
        c.connect(n),
        l.start(t),
        l.stop(t + r + 0.05));
    });
  },
  ep(e, t, a, s, n) {
    const o = AM;
    [
      [1, 1, s],
      [2, 0.2, 0.6 * s],
      [7.1, 0.03, 0.12],
    ].forEach(([s, i, r]) => {
      const l = o.createOscillator(),
        c = o.createGain();
      ((l.type = "sine"),
        (l.frequency.value = e * s),
        c.gain.setValueAtTime(1e-4, t),
        c.gain.exponentialRampToValueAtTime(a * i, t + (s > 5 ? 0.002 : 0.01)),
        c.gain.exponentialRampToValueAtTime(1e-4, t + r),
        l.connect(c),
        c.connect(n),
        l.start(t),
        l.stop(t + r + 0.05));
    });
  },
  bass(e, t, a, s) {
    const n = AM,
      o = n.createOscillator(),
      i = n.createOscillator(),
      r = n.createGain(),
      l = n.createBiquadFilter();
    ((o.type = "triangle"),
      (i.type = "sine"),
      (o.frequency.value = e),
      (i.frequency.value = e),
      (l.type = "lowpass"),
      l.frequency.setValueAtTime(900, t),
      l.frequency.exponentialRampToValueAtTime(300, t + 0.4),
      r.gain.setValueAtTime(1e-4, t),
      r.gain.exponentialRampToValueAtTime(a, t + 0.012),
      r.gain.exponentialRampToValueAtTime(0.35 * a, t + 0.18),
      r.gain.exponentialRampToValueAtTime(1e-4, t + 0.62),
      o.connect(l),
      i.connect(l),
      l.connect(r),
      r.connect(s),
      o.start(t),
      i.start(t),
      o.stop(t + 0.66),
      i.stop(t + 0.66));
  },
  nz(e, t, a, s, n, o, i, r) {
    const l = AM,
      c = l.createBufferSource(),
      d = l.createBiquadFilter(),
      f = l.createGain();
    ((c.buffer = this.L.nb),
      (c.playbackRate.value = 0.9 + 0.2 * Math.random()),
      (d.type = r || "bandpass"),
      (d.frequency.value = a),
      (d.Q.value = s),
      f.gain.setValueAtTime(1e-4, e),
      f.gain.exponentialRampToValueAtTime(t, e + n),
      f.gain.exponentialRampToValueAtTime(1e-4, e + n + o),
      c.connect(d),
      d.connect(f),
      f.connect(i),
      c.start(e, 0.2 * Math.random()),
      c.stop(e + n + o + 0.05));
  },
  ride(e, t, a) {
    this.nz(e, t, 8200, 1.2, 0.003, 0.32, a);
    const s = AM,
      n = s.createOscillator(),
      o = s.createGain();
    ((n.type = "sine"),
      (n.frequency.value = 3150),
      o.gain.setValueAtTime(1e-4, e),
      o.gain.exponentialRampToValueAtTime(0.18 * t, e + 0.003),
      o.gain.exponentialRampToValueAtTime(1e-4, e + 0.5),
      n.connect(o),
      o.connect(a),
      n.start(e),
      n.stop(e + 0.55));
  },
  sd(e) {
    return e % 2 == 0 ? (2 * this.Q) / 3 : this.Q / 3;
  },
  tick() {
    const e = this.L,
      t = void 0 !== AM ? AM : null;
    if (e && t)
      for (this.t < t.currentTime && (this.t = t.currentTime + 0.2); this.t < t.currentTime + 0.9;) {
        const t = this.s,
          a = (t >> 3) % 16,
          s = t % 8,
          [n, o, i] = this.CH[a],
          r = this.CH[(a + 1) % 16][0],
          l = this.t,
          c = this.Q,
          d = () => 0.012 * Math.random();
        if (s % 2 == 0) {
          const t = s / 2;
          let i = 0 === t ? n : 1 === t ? n + o : 2 === t ? n + 7 : r + (a % 2 ? 1 : -1);
          for (; i > 52;) i -= 12;
          for (; i < 34;) i += 12;
          this.bass(this.mf(i), l + d(), 0 === t ? 0.2 : 0.16, e.dry);
        }
        ((0 === s || 3 === s || (7 === s && a % 4 == 3) || (5 === s && a % 2 == 1 && Math.random() < 0.5)) &&
          i.forEach((t, a) =>
            this.ep(this.mf(t), l + 0.01 * a + d(), 0 === s ? 0.035 : 0.028, 0 === s ? 1 : 0.55, e.bus),
          ),
          (0 !== s && 2 !== s && 3 !== s && 4 !== s && 6 !== s && 7 !== s) ||
            this.ride(l + d(), 3 === s || 7 === s ? 0.018 : 0.03, e.dry),
          (2 !== s && 6 !== s) ||
            (this.nz(l, 0.028, 2400, 0.5, 0.05, 0.22, e.dry),
            this.nz(l, 0.02, 7e3, 0.7, 0.002, 0.05, e.dry, "highpass")),
          0 === s && a % 8 == 7 && this.rep > 0 && this.nz(l + c, 0.02, 1800, 0.4, 0.12, 0.4, e.dry));
        const f = e.M[t];
        if (f && !(this.rep % 2 == 1 && a < 8 && Math.random() < 0.4)) {
          let t = 0;
          for (let e = 0; e < f[1]; e++) t += this.sd(s + e);
          this.vib(this.mf(f[0]), l + d(), Math.min(2.4, t + 0.9), this.rep % 2 ? 0.06 : 0.075, e.vb);
        }
        ((this.t += this.sd(s)), (this.s = (this.s + 1) % 128), 0 === this.s && this.rep++);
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
      this.L.out.gain.setTargetAtTime(e && this.on ? 0.76 : 0, AM.currentTime, 0.8);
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
function unMus(e) {
  "object" == typeof unMu && unMu.set(e);
}
