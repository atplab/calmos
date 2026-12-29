var xmMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  CH: [
    [43, [55, 59, 62, 67, 71, 74]],
    [40, [52, 55, 59, 64, 67, 71]],
    [48, [60, 64, 67, 72, 76, 79]],
    [50, [57, 62, 66, 69, 74, 78]],
    [43, [55, 59, 62, 67, 71, 74]],
    [40, [52, 55, 59, 64, 67, 71]],
    [48, [60, 64, 67, 72, 76, 79]],
    [50, [57, 62, 66, 69, 74, 78]],
    [40, [52, 55, 59, 64, 67, 71]],
    [48, [60, 64, 67, 72, 76, 79]],
    [43, [55, 59, 62, 67, 71, 74]],
    [50, [57, 62, 66, 69, 74, 78]],
    [48, [60, 64, 67, 72, 76, 79]],
    [43, [55, 59, 62, 67, 71, 74]],
    [45, [57, 60, 64, 69, 72, 76]],
    [50, [57, 62, 66, 69, 74, 78]],
  ],
  MEL: [
    [
      [71, 2],
      [74, 2],
      [79, 3],
      [76, 1],
    ],
    [
      [74, 2],
      [71, 2],
      [76, 4],
    ],
    [
      [76, 2],
      [79, 2],
      [76, 2],
      [72, 2],
    ],
    [
      [74, 4],
      [69, 2],
      [71, 2],
    ],
    [
      [71, 2],
      [74, 2],
      [79, 3],
      [81, 1],
    ],
    [
      [83, 3],
      [79, 1],
      [76, 4],
    ],
    [
      [79, 2],
      [76, 2],
      [74, 2],
      [72, 2],
    ],
    [
      [74, 6],
      [0, 2],
    ],
    [
      [76, 2],
      [79, 2],
      [83, 4],
    ],
    [
      [81, 2],
      [79, 2],
      [76, 4],
    ],
    [
      [74, 2],
      [79, 2],
      [83, 3],
      [81, 1],
    ],
    [
      [78, 4],
      [81, 2],
      [78, 2],
    ],
    [
      [79, 2],
      [76, 2],
      [79, 4],
    ],
    [
      [83, 2],
      [79, 2],
      [74, 4],
    ],
    [
      [76, 2],
      [72, 2],
      [71, 2],
      [69, 2],
    ],
    [
      [74, 4],
      [69, 2],
      [74, 2],
    ],
  ],
  PAT: [0, 1, 2, 3, 2, 1, 3, 2],
  E: 0.34,
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain(),
      uw = e.createBiquadFilter();
    /* filtre « sous l’eau » : ouvert d’habitude, fermé dans le Bassin (variante aquatique) */
    ((uw.type = "lowpass"), (uw.frequency.value = 2e4), (uw.Q.value = 2.2), (t.gain.value = 0), t.connect(uw), uw.connect(mgm));
    const a = e.createDelay(1.2),
      s = e.createGain(),
      n = e.createBiquadFilter(),
      o = e.createGain();
    ((a.delayTime.value = 0.34),
      (s.gain.value = 0.34),
      (n.type = "lowpass"),
      (n.frequency.value = 3200),
      (o.gain.value = 0.42),
      a.connect(n),
      n.connect(s),
      s.connect(a),
      n.connect(o),
      o.connect(t));
    const i = e.createGain();
    (i.connect(t), i.connect(a));
    const r = 0.4 * e.sampleRate,
      l = e.createBuffer(1, r, e.sampleRate),
      c = l.getChannelData(0);
    for (let e = 0; e < r; e++) c[e] = 2 * Math.random() - 1;
    const d = {};
    let f = 0;
    (this.MEL.forEach((e) =>
      e.forEach(([e, t]) => {
        (e && (d[f] = [e, t]), (f += t));
      }),
    ),
      (this.L = { out: t, vers: uw, bus: i, nb: l, M: d, uw }),
      this.aq(this.AQ));
  },
  cel(e, t, a, s, n) {
    const o = n.context;
    [
      [1, 1],
      [2, 0.3],
      [4.01, 0.09],
    ].forEach(([i, r]) => {
      const l = o.createOscillator(),
        c = o.createGain();
      ((l.type = "sine"),
        (l.frequency.value = e * i),
        c.gain.setValueAtTime(1e-4, t),
        c.gain.exponentialRampToValueAtTime(s * r, t + 0.008),
        c.gain.exponentialRampToValueAtTime(1e-4, t + a / i ** 0.35),
        l.connect(c),
        c.connect(n),
        l.start(t),
        l.stop(t + a + 0.1));
    });
  },
  kal(e, t, a, s, n = 0.5) {
    const o = s.context;
    [
      [1, 1, n],
      [5.4, 0.07, 0.07],
    ].forEach(([n, i, r]) => {
      const l = o.createOscillator(),
        c = o.createGain();
      ((l.type = "sine"),
        (l.frequency.value = e * n),
        c.gain.setValueAtTime(1e-4, t),
        c.gain.exponentialRampToValueAtTime(a * i, t + 0.002),
        c.gain.exponentialRampToValueAtTime(1e-4, t + r),
        l.connect(c),
        c.connect(s),
        l.start(t),
        l.stop(t + r + 0.05));
    });
  },
  harp(e, t, a, s) {
    const n = AM,
      o = n.createOscillator(),
      i = n.createGain(),
      r = n.createBiquadFilter();
    ((o.type = "triangle"),
      (o.frequency.value = e),
      (r.type = "lowpass"),
      (r.frequency.value = 2200),
      i.gain.setValueAtTime(1e-4, t),
      i.gain.exponentialRampToValueAtTime(a, t + 0.01),
      i.gain.exponentialRampToValueAtTime(1e-4, t + 1.1),
      o.connect(r),
      r.connect(i),
      i.connect(s),
      o.start(t),
      o.stop(t + 1.2));
  },
  pad(e, t, a, s, n) {
    const o = AM,
      i = o.createOscillator(),
      r = o.createGain();
    ((i.type = "sine"),
      (i.frequency.value = e),
      r.gain.setValueAtTime(1e-4, t),
      r.gain.linearRampToValueAtTime(s, t + 0.35 * a),
      r.gain.linearRampToValueAtTime(1e-4, t + 1.25 * a),
      i.connect(r),
      r.connect(n),
      i.start(t),
      i.stop(t + 1.3 * a));
  },
  jing(e, t, a, s) {
    const n = a.context,
      o = n.createBufferSource(),
      i = n.createBiquadFilter(),
      r = n.createGain();
    ((o.buffer = s),
      (o.playbackRate.value = 1 + 0.2 * Math.random()),
      (i.type = "bandpass"),
      (i.frequency.value = 6800 + 1500 * Math.random()),
      (i.Q.value = 2.2),
      r.gain.setValueAtTime(1e-4, e),
      r.gain.exponentialRampToValueAtTime(t, e + 0.008),
      r.gain.exponentialRampToValueAtTime(1e-4, e + 0.14),
      o.connect(i),
      i.connect(r),
      r.connect(a),
      o.start(e),
      o.stop(e + 0.2));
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
          r = this.E;
        (0 === s &&
          ([o[0], o[2], o[3]].forEach((t, a) => this.pad(this.mf(t - 12), i, 8 * r, 0.03, e.bus)),
          this.harp(this.mf(n), i, 0.1, e.bus)),
          4 === s && this.harp(this.mf(n + 7), i, 0.06, e.bus),
          this.harp(this.mf(o[this.PAT[s]]), i, 0 === s ? 0.05 : 0.035, e.bus));
        const l = e.M[t];
        (l && this.cel(this.mf(l[0]), i, Math.min(2.2, l[1] * r + 1), 0.13, e.bus),
          (2 !== s && 6 !== s) || this.jing(i, 0.035, e.bus, e.nb),
          this.AQ && Math.random() < 0.09 && this.bub(i + Math.random() * r, e.bus),
          5 === s &&
            Math.random() < 0.35 &&
            this.cel(this.mf(o[4 + Math.floor(2 * Math.random())] + 12), i, 1.4, 0.04, e.bus),
          (this.t += r),
          (this.s = (this.s + 1) % 128));
      }
  },
  /* variante aquatique (Bassin en mode Noël) : son étouffé qui ondule, et petites bulles */
  aq(on) {
    this.AQ = !!on;
    const L = this.L,
      A = void 0 !== AM ? AM : null;
    if (!L || !A) return;
    const f = L.uw.frequency;
    (f.cancelScheduledValues(A.currentTime), f.setTargetAtTime(on ? 1100 : 2e4, A.currentTime, 0.6));
    if (on && !L.lfo) {
      const o = A.createOscillator(),
        g = A.createGain();
      ((o.frequency.value = 0.18), (g.gain.value = 260), o.connect(g), g.connect(f), o.start(), (L.lfo = [o, g]));
    }
    L.lfo && L.lfo[1].gain.setTargetAtTime(on ? 260 : 0, A.currentTime, 0.5);
    this.vol(prefs().music);
  },
  bub(t, e) {
    const A = AM,
      o = A.createOscillator(),
      g = A.createGain(),
      f = 280 + 260 * Math.random();
    ((o.type = "sine"),
      o.frequency.setValueAtTime(f, t),
      o.frequency.exponentialRampToValueAtTime(f * 2.6, t + 0.09),
      g.gain.setValueAtTime(1e-4, t),
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.01),
      g.gain.exponentialRampToValueAtTime(1e-4, t + 0.12),
      o.connect(g),
      g.connect(e),
      o.start(t),
      o.stop(t + 0.14));
  },
  sn(e) {
    const t = Math.round(69 + 12 * Math.log2(e / 440)),
      a = [7, 9, 11, 2, 4];
    let s = t,
      n = 99;
    for (let e = -3; e <= 3; e++)
      a.includes((((t + e) % 12) + 12) % 12) && Math.abs(e) < n && ((n = Math.abs(e)), (s = t + e));
    for (; s < 67;) s += 12;
    for (; s > 88;) s -= 12;
    return s;
  },
  fx(e, t) {
    const a = AC;
    if (!a || !mg) return;
    if (!this.F) {
      const e = a.createGain(),
        t = a.createDelay(1),
        s = a.createGain(),
        n = a.createBiquadFilter(),
        o = a.createGain();
      ((t.delayTime.value = 0.22),
        (s.gain.value = 0.28),
        (n.type = "lowpass"),
        (n.frequency.value = 3200),
        (o.gain.value = 0.38),
        e.connect(mg),
        e.connect(t),
        t.connect(n),
        n.connect(s),
        s.connect(t),
        n.connect(o),
        o.connect(mg));
      const i = 0.4 * a.sampleRate,
        r = a.createBuffer(1, i, a.sampleRate),
        l = r.getChannelData(0);
      for (let e = 0; e < i; e++) l[e] = 2 * Math.random() - 1;
      this.F = { bus: e, nb: r };
    }
    const s = this.F,
      n = a.currentTime,
      o = this.sn(e);
    t < 0.22
      ? this.kal(this.mf(o), n, 0.16, s.bus, 0.2)
      : t >= 0.6
        ? ([0, 4, 7, 12].forEach((e, t) =>
            this.cel(this.mf(this.sn(this.mf(o + e))), n + 0.09 * t, 1.4, 0.08, s.bus),
          ),
          this.jing(n + 0.3, 0.03, s.bus, s.nb))
        : this.kal(this.mf(o), n, 0.17, s.bus, 0.24);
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
      this.L.out.gain.setTargetAtTime(e && this.on ? (this.AQ ? 0.5 : 0.59) : 0, AM.currentTime, 0.8);
  },
  set(e) {
    (e = !!e) !== this.on &&
      ((this.on = e),
      e ? ((this.s = 0), this.build(), this.loop()) : clearTimeout(this.T),
      void 0 !== AM && AM && void 0 !== music && music && apply());
  },
};
