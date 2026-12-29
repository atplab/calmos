var aqMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  off: 0,
  PA: [
    [48, [60, 64, 67, 71]],
    [45, [57, 60, 64, 67]],
    [41, [53, 57, 60, 64]],
    [43, [55, 59, 62, 64]],
    [40, [52, 55, 59, 62]],
    [45, [57, 60, 64, 67]],
    [41, [53, 57, 60, 64]],
    [43, [55, 59, 62, 67]],
  ],
  PB: [
    [41, [53, 57, 60, 64]],
    [40, [52, 55, 59, 62]],
    [38, [50, 53, 57, 60]],
    [43, [55, 59, 62, 67]],
    [41, [53, 57, 60, 64]],
    [40, [52, 55, 59, 62]],
    [45, [57, 60, 64, 67]],
    [43, [55, 60, 62, 67]],
  ],
  MA: [
    [
      [0, 79, 3],
      [3, 76, 1],
      [4, 79, 2],
      [6, 84, 2],
    ],
    [
      [0, 81, 3],
      [3, 79, 1],
      [4, 76, 4],
    ],
    [
      [0, 77, 3],
      [3, 81, 1],
      [4, 84, 2],
      [6, 81, 2],
    ],
    [
      [0, 79, 4],
      [4, 74, 2],
      [6, 71, 2],
    ],
    [
      [0, 76, 3],
      [3, 79, 1],
      [4, 83, 2],
      [6, 79, 2],
    ],
    [
      [0, 81, 2],
      [2, 84, 2],
      [4, 81, 2],
      [6, 76, 2],
    ],
    [
      [0, 81, 3],
      [3, 79, 1],
      [4, 77, 2],
      [6, 76, 2],
    ],
    [
      [0, 74, 4],
      [4, 79, 3],
    ],
  ],
  MB: [
    [
      [0, 84, 2],
      [2, 81, 2],
      [4, 84, 2],
      [6, 89, 2],
    ],
    [
      [0, 88, 3],
      [3, 83, 1],
      [4, 79, 4],
    ],
    [
      [0, 86, 2],
      [2, 81, 2],
      [4, 77, 2],
      [6, 81, 2],
    ],
    [
      [0, 83, 4],
      [4, 79, 2],
      [6, 74, 2],
    ],
    [
      [0, 84, 3],
      [3, 86, 1],
      [4, 88, 2],
      [6, 84, 2],
    ],
    [
      [0, 83, 2],
      [2, 79, 2],
      [4, 83, 2],
      [6, 88, 2],
    ],
    [
      [0, 84, 3],
      [3, 81, 1],
      [4, 79, 2],
      [6, 76, 2],
    ],
    [
      [0, 79, 6],
      [6, 74, 2],
    ],
  ],
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  gl(e, t, a, s, n) {
    const o = AM;
    [
      [1, 1, a + 0.6],
      [2.76, 0.12, 0.3],
      [5.4, 0.04, 0.12],
    ].forEach(([a, i, r]) => {
      const l = o.createOscillator(),
        c = o.createGain();
      ((l.type = "sine"),
        (l.frequency.value = e * a),
        c.gain.setValueAtTime(1e-4, t),
        c.gain.exponentialRampToValueAtTime(s * i, t + 0.006),
        c.gain.exponentialRampToValueAtTime(1e-4, t + r),
        l.connect(c),
        c.connect(n),
        l.start(t),
        l.stop(t + r + 0.05));
    });
  },
  pad(i, pd, bs, len, P) {
    const e = this.L,
      t = AM,
      f = t.createBiquadFilter();
    ((f.type = "lowpass"), (f.frequency.value = 1100), (f.Q.value = 0.4));
    const g = t.createGain();
    (g.gain.setValueAtTime(1e-4, i),
      g.gain.linearRampToValueAtTime(0.055 * P, i + 0.4 * len),
      g.gain.setValueAtTime(0.055 * P, i + 0.8 * len),
      g.gain.linearRampToValueAtTime(1e-4, i + len + 1),
      f.connect(g),
      g.connect(e.bus),
      pd.forEach((n) =>
        [-6, 6].forEach((d) => {
          const o = t.createOscillator();
          ((o.type = "triangle"),
            (o.frequency.value = this.mf(n)),
            (o.detune.value = d),
            o.connect(f),
            o.start(i),
            o.stop(i + len + 1.1));
        }),
      ));
    const o = t.createOscillator(),
      b = t.createGain();
    ((o.type = "sine"),
      (o.frequency.value = this.mf(bs)),
      b.gain.setValueAtTime(1e-4, i),
      b.gain.linearRampToValueAtTime(0.09 * P, i + 0.15),
      b.gain.setValueAtTime(0.09 * P, i + len - 0.15),
      b.gain.linearRampToValueAtTime(1e-4, i + len + 0.3),
      o.connect(b),
      b.connect(e.out),
      o.start(i),
      o.stop(i + len + 0.4));
  },
  pulse(i) {
    const t = AM,
      o = t.createOscillator(),
      g = t.createGain();
    ((o.type = "sine"),
      o.frequency.setValueAtTime(95, i),
      o.frequency.exponentialRampToValueAtTime(52, i + 0.15),
      g.gain.setValueAtTime(1e-4, i),
      g.gain.exponentialRampToValueAtTime(0.07, i + 0.01),
      g.gain.exponentialRampToValueAtTime(1e-4, i + 0.35),
      o.connect(g),
      g.connect(this.L.out),
      o.start(i),
      o.stop(i + 0.4));
  },
  tick() {
    const e = this.L,
      t = void 0 !== AM ? AM : null;
    if (e && t)
      for (this.t < t.currentTime && (this.t = t.currentTime + 0.2); this.t < t.currentTime + 0.9;) {
        const s = this.s,
          b = s >> 3,
          k = 7 & s,
          sec = b >> 3,
          bi = 7 & b,
          i = this.t,
          E = 0.43,
          [bs, pd] = (2 === sec ? this.PB : this.PA)[bi];
        0 === k && this.pad(i, pd, bs, 8 * E, [0.6, 0.9, 1.1, 0.95][sec]);
        if (sec >= 1 && !(1 & k) && !(3 === sec && 7 === bi)) {
          const ai = (1 & bi ? [0, 2, 1, 3] : [0, 1, 2, 3])[k >> 1];
          this.gl(this.mf(pd[ai] + 12), i, 0.5, 2 === sec ? 0.026 : 0.02, e.bus);
        }
        2 === sec && (0 === k || 4 === k) && this.pulse(i);
        if (0 !== sec || bi >= 4) {
          const g = 0 === sec ? 0.05 : 0.078;
          (2 === sec ? this.MB : this.MA)[bi].forEach(([st, n, d]) => {
            st === k &&
              (this.gl(this.mf(n), i, d * E, g, e.bus),
              3 === sec && d >= 2 && this.gl(this.mf(n + 12), i + 0.01, d * E, 0.03, e.bus));
          });
        }
        7 === k &&
          sec > 0 &&
          Math.random() < 0.4 &&
          this.gl(this.mf(pd[(4 * Math.random()) | 0] + 24), i, 0.4, 0.028, e.bus);
        this.t += E;
        let n = s + 1;
        (n >= 256 && (n = 64), (this.s = n));
      }
  },
  build() {
    const e = void 0 !== AM ? AM : null;
    if (!e || void 0 === mgm || !mgm || this.L) return;
    const t = e.createGain();
    ((t.gain.value = 0), t.connect(mgm));
    const a = e.createDelay(1.5);
    a.delayTime.value = 0.45;
    const s = e.createGain();
    s.gain.value = 0.2;
    const n = e.createBiquadFilter();
    ((n.type = "lowpass"), (n.frequency.value = 1700), a.connect(n), n.connect(s), s.connect(a));
    const o = e.createGain();
    ((o.gain.value = 0.28), n.connect(o), o.connect(t));
    const i = e.createGain();
    (i.connect(t), i.connect(a));
    const r = e.createGain();
    r.gain.value = 0.55;
    const l = e.createBiquadFilter();
    ((l.type = "lowpass"), (l.frequency.value = 650), (l.Q.value = 0.8), l.connect(r), r.connect(t));
    const c = e.createOscillator(),
      d = e.createGain();
    ((c.frequency.value = 0.07),
      (d.gain.value = 360),
      c.connect(d),
      d.connect(l.frequency),
      c.start(),
      [130.8, 196, 261.6].forEach((t, a) =>
        [-7, 7].forEach((s) => {
          const n = e.createOscillator(),
            o = e.createGain(),
            i = e.createOscillator(),
            r = e.createGain();
          ((n.type = "triangle"),
            (n.frequency.value = t),
            (n.detune.value = s),
            (o.gain.value = 0.022),
            (i.frequency.value = 0.05 + 0.023 * a),
            (r.gain.value = 0.02),
            i.connect(r),
            r.connect(o.gain),
            n.connect(o),
            o.connect(l),
            n.start(),
            i.start());
        }),
      ));
    const f = 3 * e.sampleRate,
      u = e.createBuffer(1, f, e.sampleRate),
      h = u.getChannelData(0);
    let p = 0;
    for (let e = 0; e < f; e++) ((p = 0.97 * p + 0.03 * (2 * Math.random() - 1)), (h[e] = 7 * p));
    const m = e.createBufferSource();
    ((m.buffer = u), (m.loop = !0));
    const b = e.createBiquadFilter();
    ((b.type = "bandpass"), (b.frequency.value = 420), (b.Q.value = 0.6));
    const g = e.createGain();
    g.gain.value = 0.04;
    const E = e.createOscillator(),
      y = e.createGain();
    ((E.frequency.value = 0.11),
      (y.gain.value = 0.08),
      E.connect(y),
      y.connect(g.gain),
      m.connect(b),
      b.connect(g),
      g.connect(t),
      m.start(),
      E.start(),
      (this.L = { out: t, bus: i }));
  },
  pip() {
    const e = this.L,
      t = void 0 !== AM ? AM : null;
    if (!e || !t) return;
    const a = t.currentTime,
      s = t.createOscillator(),
      n = t.createGain();
    if (((s.type = "sine"), Math.random() < 0.55)) {
      const t = 380 + 520 * Math.random();
      (s.frequency.setValueAtTime(t, a),
        s.frequency.exponentialRampToValueAtTime(1.7 * t, a + 0.14),
        n.gain.setValueAtTime(1e-4, a),
        n.gain.exponentialRampToValueAtTime(0.1, a + 0.02),
        n.gain.exponentialRampToValueAtTime(1e-4, a + 0.2),
        s.connect(n),
        n.connect(e.bus),
        s.start(a),
        s.stop(a + 0.25));
    } else {
      const o = [523.3, 587.3, 659.3, 784, 880, 1046.5],
        i = o[(Math.random() * o.length) | 0],
        r = t.createOscillator(),
        l = t.createGain();
      ((s.frequency.value = i),
        (r.frequency.value = 2 * i),
        (r.type = "sine"),
        (l.gain.value = 0.25),
        n.gain.setValueAtTime(1e-4, a),
        n.gain.exponentialRampToValueAtTime(0.08, a + 0.012),
        n.gain.exponentialRampToValueAtTime(1e-4, a + 1.5),
        s.connect(n),
        r.connect(l),
        l.connect(n),
        n.connect(e.bus),
        s.start(a),
        r.start(a),
        s.stop(a + 1.6),
        r.stop(a + 1.6));
    }
  },
  fx(e, t) {
    const a = AC;
    if (!a || !mg) return;
    const s = a.currentTime;
    if (!this.F) {
      const e = a.createGain(),
        t = a.createDelay(1),
        s = a.createGain(),
        n = a.createBiquadFilter(),
        o = a.createGain();
      ((t.delayTime.value = 0.27),
        (s.gain.value = 0.33),
        (n.type = "lowpass"),
        (n.frequency.value = 1600),
        (o.gain.value = 0.45),
        e.connect(mg),
        e.connect(t),
        t.connect(n),
        n.connect(s),
        s.connect(t),
        n.connect(o),
        o.connect(mg));
      const i = 0.6 * a.sampleRate,
        r = a.createBuffer(1, i, a.sampleRate),
        l = r.getChannelData(0);
      for (let e = 0; e < i; e++) l[e] = 2 * Math.random() - 1;
      this.F = { bus: e, nb: r };
    }
    const n = this.F,
      o = (e, t, o, i) => {
        const r = a.createBufferSource(),
          l = a.createBiquadFilter(),
          c = a.createGain();
        ((r.buffer = n.nb),
          (l.type = "bandpass"),
          (l.Q.value = 0.9),
          l.frequency.setValueAtTime(o, s),
          l.frequency.exponentialRampToValueAtTime(i, s + t),
          c.gain.setValueAtTime(1e-4, s),
          c.gain.exponentialRampToValueAtTime(e, s + 0.25 * t),
          c.gain.exponentialRampToValueAtTime(1e-4, s + t),
          r.connect(l),
          l.connect(c),
          c.connect(n.bus),
          r.start(s),
          r.stop(s + t + 0.05));
      },
      i = (e, t, s) => {
        const o = a.createOscillator(),
          i = a.createGain();
        ((o.type = "sine"),
          o.frequency.setValueAtTime(t, e),
          o.frequency.exponentialRampToValueAtTime(1.8 * t, e + 0.12),
          i.gain.setValueAtTime(1e-4, e),
          i.gain.exponentialRampToValueAtTime(s, e + 0.015),
          i.gain.exponentialRampToValueAtTime(1e-4, e + 0.17),
          o.connect(i),
          i.connect(n.bus),
          o.start(e),
          o.stop(e + 0.2));
      };
    if (t < 0.22) {
      const t = 0.9 * e;
      (i(s, t, 0.16), i(s + 0.045, 1.25 * t, 0.12), i(s + 0.1, 1.58 * t, 0.09), o(0.07, 0.2, 1800, 500));
    } else if (t >= 0.28 && e >= 800) {
      o(0.11, 0.55, 300, 1800);
      const t = a.createOscillator(),
        i = a.createGain();
      ((t.type = "sine"),
        (t.frequency.value = 1.5 * e),
        i.gain.setValueAtTime(1e-4, s + 0.12),
        i.gain.exponentialRampToValueAtTime(0.1, s + 0.14),
        i.gain.exponentialRampToValueAtTime(1e-4, s + 1.4),
        t.connect(i),
        i.connect(n.bus),
        t.start(s + 0.12),
        t.stop(s + 1.5));
    } else {
      const i = a.createOscillator(),
        r = a.createOscillator(),
        l = a.createGain(),
        c = a.createGain();
      ((i.type = "sine"),
        (r.type = "sine"),
        (i.frequency.value = e),
        (r.frequency.value = 2 * e),
        (c.gain.value = 0.22),
        l.gain.setValueAtTime(1e-4, s),
        l.gain.exponentialRampToValueAtTime(0.16, s + 0.012),
        l.gain.exponentialRampToValueAtTime(1e-4, s + Math.max(0.5, 2.2 * t)),
        i.connect(l),
        r.connect(c),
        c.connect(l),
        l.connect(n.bus),
        i.start(s),
        r.start(s),
        i.stop(s + Math.max(0.5, 2.2 * t) + 0.1),
        r.stop(s + Math.max(0.5, 2.2 * t) + 0.1),
        o(0.05, 0.3, 900, 350));
    }
  },
  loop() {
    (clearTimeout(this.T),
      this.on &&
        (!this.L && void 0 !== AM && AM && (this.build(), apply()),
        this.L && (!document.hidden || bgOn()) && prefs().music && this.tick(),
        (this.T = setTimeout(() => this.loop(), 160))));
  },
  vol(e) {
    this.L &&
      void 0 !== AM &&
      AM &&
      this.L.out.gain.setTargetAtTime(e && this.on ? 0.52 : 0, AM.currentTime, 1.4);
  },
  set(e) {
    (e = !!e) !== this.on &&
      ((this.on = e),
      e
        ? (Date.now() - (this.off || 0) > 45e3 && ((this.s = 0), (this.t = 0)), this.build(), this.loop())
        : (clearTimeout(this.T), (this.off = Date.now())),
      void 0 !== AM && AM && void 0 !== music && music && apply());
  },
};
/* retour dans l'app : repartir proprement (pas de notes en retard jouées d'un coup, volume remis net) */
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !aqMu.L || !AM) return;
  try {
    aqMu.t = 0;
    const g = aqMu.L.out.gain;
    g.cancelScheduledValues(AM.currentTime);
    g.setValueAtTime(0, AM.currentTime);
    g.setTargetAtTime(prefs().music && aqMu.on ? 0.9 : 0, AM.currentTime + 0.05, 0.6);
  } catch (e) {}
});
