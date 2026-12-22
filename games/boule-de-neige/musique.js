// Boule de neige : musiques (nbMu, nbMus). Deux morceaux : « vif » (Bataille de neige, entraînant, grelots)
// et « calme » (lobby et Respiration de neige, boîte à musique). nbMu.chanson("vif" | "calme") choisit le morceau.
var nbMu = {
  on: !1,
  L: null,
  T: 0,
  s: 0,
  t: 0,
  off: 0,
  ch: "calme",
  E: { calme: 0.36, vif: 0.094, classique: 0.128 },
  // Calme : ré majeur doux, I – vi – IV – V
  CC: [
    [50, [62, 66, 69, 74]],
    [47, [62, 66, 71, 74]],
    [43, [62, 67, 71, 74]],
    [45, [61, 64, 69, 73]],
  ],
  MC: [
    [0, 78, 2],
    [2, 76, 1],
    [3, 74, 1],
    [4, 76, 2],
    [6, 81, 2],
    [8, 78, 3],
    [12, 74, 2],
    [14, 76, 2],
    [16, 79, 2],
    [18, 78, 1],
    [19, 76, 1],
    [20, 74, 2],
    [22, 71, 2],
    [24, 74, 4],
    [28, 76, 2],
    [30, 73, 2],
  ],
  // Vif, section A : l'ancien thème à grelots (4 mesures)
  CA: [
    [50, [62, 66, 69]],
    [47, [59, 62, 66]],
    [43, [59, 62, 67]],
    [45, [61, 64, 69]],
  ],
  MA: [
    [0, 74, 2], [2, 76, 1], [3, 78, 1], [4, 81, 2], [6, 78, 2], [8, 79, 2], [10, 78, 1], [11, 76, 1], [12, 74, 4],
    [16, 71, 2], [18, 74, 2], [20, 78, 2], [22, 76, 2], [24, 74, 2], [26, 73, 2], [28, 71, 4],
    [32, 74, 2], [34, 76, 1], [35, 78, 1], [36, 79, 2], [38, 83, 2], [40, 81, 2], [42, 79, 2], [44, 78, 4],
    [48, 76, 2], [50, 78, 2], [52, 79, 2], [54, 81, 2], [56, 85, 2], [58, 83, 1], [59, 81, 1], [60, 76, 4],
  ],
  vies: 3,
  int: 0,
  decor: 0,
  repos: 0,
  // Vif, section B : petite marche de fête « oum-pa » (~160 bpm), glockenspiel, pizzicati, grelots ; 8 mesures de 16 doubles-croches
  CV: [
    [50, [62, 66, 69]],
    [43, [62, 67, 71]],
    [50, [62, 66, 69]],
    [45, [61, 64, 69]],
    [50, [62, 66, 69]],
    [47, [62, 66, 71]],
    [43, [62, 67, 71]],
    [45, [61, 64, 67]],
  ],
  MV: [
    [0, 81, 1], [2, 81, 1], [4, 78, 2], [6, 81, 2], [8, 86, 3], [12, 83, 2], [14, 81, 2],
    [16, 79, 1], [18, 79, 1], [20, 76, 2], [22, 79, 2], [24, 83, 3], [28, 81, 2], [30, 79, 2],
    [32, 78, 1], [34, 78, 1], [36, 74, 2], [38, 78, 2], [40, 81, 2], [42, 79, 2], [44, 78, 2], [46, 76, 2],
    [48, 76, 2], [50, 78, 2], [52, 79, 2], [54, 81, 2], [56, 76, 3], [60, 73, 2], [62, 76, 2],
    [64, 81, 1], [66, 81, 1], [68, 78, 2], [70, 81, 2], [72, 86, 3], [76, 88, 2], [78, 86, 2],
    [80, 83, 1], [82, 83, 1], [84, 79, 2], [86, 83, 2], [88, 86, 3], [92, 85, 2], [94, 83, 2],
    [96, 81, 2], [98, 79, 2], [100, 78, 2], [102, 76, 2], [104, 74, 2], [106, 76, 2], [108, 78, 2], [110, 79, 2],
    [112, 81, 2], [114, 76, 2], [116, 73, 2], [118, 76, 2], [120, 74, 3],
  ],
  mf: (e) => 440 * Math.pow(2, (e - 69) / 12),
  chanson(c) {
    c !== this.ch && ((this.ch = c), (this.s = 0), (this.t = 0), this.vol(prefs().music));
  },
  build() {
    const e = void 0 !== AC ? AC : null;
    if (!e || void 0 === mg || !mg || this.L) return;
    const out = e.createGain();
    out.gain.value = 0;
    const lp = e.createBiquadFilter();
    ((lp.type = "lowpass"), (lp.frequency.value = 6500), lp.connect(out), out.connect(mg));
    const dl = e.createDelay(1),
      fb = e.createGain(),
      wet = e.createGain();
    ((dl.delayTime.value = 0.36), (fb.gain.value = 0.3), (wet.gain.value = 0.3));
    (dl.connect(fb), fb.connect(dl), dl.connect(wet), wet.connect(lp));
    const bus = e.createGain();
    (bus.connect(lp), bus.connect(dl));
    const dry = e.createGain();
    dry.connect(lp);
    const nb = e.createBuffer(1, e.sampleRate * 0.4, e.sampleRate),
      d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.L = { out, bus, dry, nb };
    this.vol(prefs().music);
  },
  bell(f, t, g, d, to) {
    const a = AC;
    [
      [1, 1],
      [2.76, 0.3],
      [5.4, 0.08],
    ].forEach(([m, k]) => {
      const o = a.createOscillator(),
        v = a.createGain();
      o.frequency.value = f * m;
      (v.gain.setValueAtTime(0, t), v.gain.linearRampToValueAtTime(g * k, t + 0.006), v.gain.exponentialRampToValueAtTime(1e-4, t + d / m));
      (o.connect(v), v.connect(to || this.L.bus), o.start(t), o.stop(t + d + 0.1));
    });
  },
  osc(type, f, t, g, d, to, att = 0.008, lp = 0) {
    const a = AC,
      o = a.createOscillator(),
      v = a.createGain();
    ((o.type = type), (o.frequency.value = f));
    (v.gain.setValueAtTime(0, t), v.gain.linearRampToValueAtTime(g, t + att), v.gain.exponentialRampToValueAtTime(1e-4, t + d));
    o.connect(v);
    if (lp) {
      const fi = a.createBiquadFilter();
      ((fi.type = "lowpass"), (fi.frequency.value = lp), v.connect(fi), fi.connect(to));
    } else v.connect(to);
    (o.start(t), o.stop(t + d + 0.05));
    return o;
  },
  pad(f, t, g, d) {
    const a = AC,
      o = a.createOscillator(),
      v = a.createGain();
    ((o.type = "triangle"), (o.frequency.value = f));
    (v.gain.setValueAtTime(0, t), v.gain.linearRampToValueAtTime(g, t + 0.6), v.gain.linearRampToValueAtTime(0, t + d));
    (o.connect(v), v.connect(this.L.out), o.start(t), o.stop(t + d + 0.1));
  },
  nz(t, f, q, g, d, type = "bandpass") {
    const a = AC,
      s = a.createBufferSource(),
      fi = a.createBiquadFilter(),
      v = a.createGain();
    ((s.buffer = this.L.nb), (fi.type = type), (fi.frequency.value = f), (fi.Q.value = q));
    (v.gain.setValueAtTime(g, t), v.gain.exponentialRampToValueAtTime(1e-4, t + d));
    (s.connect(fi), fi.connect(v), v.connect(this.L.dry), s.start(t), s.stop(t + d + 0.02));
  },
  kick(t, g) {
    const o = this.osc("sine", 130, t, g, 0.22, this.L.dry, 0.003);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
  },
  stepCalme(s, i, r) {
    const bar = (s >> 3) % 4,
      [b, ch] = this.CC[bar];
    if (s % 8 === 0) (this.pad(this.mf(b), i, 0.05, 8 * r), this.pad(this.mf(b + 7), i, 0.025, 8 * r));
    if (s % 2 === 1) this.bell(this.mf(ch[(s >> 1) % 4]), i, 0.018, 1.6);
    const m = this.MC.find((x) => x[0] === s % 32);
    m && this.bell(this.mf(m[1]), i, 0.045, 2.4);
    return 64;
  },
  // Thème vif = la fanfare (128 doubles-croches).
  // Il s'adapte au jeu : vies basses → mineur, bourdon grave et timbales ; attaques nombreuses → plus rapide, charleston ;
  // entre deux vagues → sans batterie.
  stepVif(s, i, r) {
    const A = false,
      k = s % 16,
      bar = (s >> 4) % 8,
      [b0, ch0] = A ? this.CA[bar] : this.CV[bar],
      L = this.L,
      dram = this.vies <= 1,
      tendu = this.vies === 2,
      calme = this.repos || this.ch === "classique",
      fort = this.int,
      end = !A && bar === 7 && k >= 12,
      mi = (n) => (dram && [6, 11].includes(((n % 12) + 12) % 12) ? n - 1 : n),
      b = b0,
      ch = ch0.map(mi);
    // oum : basse de tuba sur les temps
    if (k % 4 === 0 && !end) {
      const n = b + (k % 8 === 4 ? 7 : 0);
      this.osc("sawtooth", this.mf(n - 12), i, calme ? 0.06 : 0.11, r * 2.6, L.dry, 0.008, dram ? 380 : 520);
      this.osc("triangle", this.mf(n), i, 0.07, r * 2.2, L.dry);
    }
    // pa : accords pizzicato en contretemps
    k % 4 === 2 && !end && ch.forEach((n, j) => this.osc("triangle", this.mf(n), i + j * 0.004, 0.032, r * 1.4, L.bus, 0.003));
    // bourdon grave quand il reste peu de vies
    if ((dram || tendu) && k === 0) {
      this.osc("sawtooth", this.mf(b - 24), i, dram ? 0.06 : 0.03, r * 16, L.dry, 0.3, 300);
      dram && this.osc("sawtooth", this.mf(b - 17), i, 0.03, r * 16, L.dry, 0.3, 300);
    }
    if (!calme) {
      // batterie : grosse caisse, caisse claire, roulement de fin de phrase
      (k === 0 || k === 8) && !end && this.kick(i, 0.26);
      dram && (k === 4 || k === 12) && this.kick(i, 0.18);
      (k === 4 || k === 12 || (fort > 0.6 && (k === 6 || k === 14))) && !end && this.nz(i, 2200, 0.8, 0.12, 0.11);
      end && (this.nz(i, 2400, 0.8, 0.05 + (k - 12) * 0.025, 0.07), k % 2 === 1 && this.nz(i + r / 2, 2400, 0.8, 0.06 + (k - 12) * 0.02, 0.06));
      // charleston serré quand ça chauffe
      fort > 0.35 && this.nz(i, 9500, 2, 0.015 + fort * 0.03, 0.025, "highpass");
    }
    // lac gelé : scintillements cristallins en plus
    this.decor && k % 4 === 3 && this.bell(this.mf(ch[(s >> 2) % 3] + 24), i, 0.012, 0.9);
    // grelots de traîneau sur les croches
    k % 2 === 0 && this.nz(i, 7800, 1.4, k % 4 === 2 ? 0.06 : 0.032, 0.07, "highpass");
    // cuivres : petits coups à la fin des phrases (plus graves quand c'est dramatique)
    if (this.ch !== "classique" && ((A && bar === 3) || (!A && (bar === 3 || bar === 7))) && (k === 12 || k === 14))
      ch.concat(b + 12).forEach((n) => this.osc("sawtooth", this.mf(n - (dram ? 12 : 0)), i, 0.03, r * 1.6, L.bus, 0.01, 1800));
    // mélodie : cloches (section A) / glockenspiel doublé au xylophone (section B)
    const m = this.MV.find((x) => x[0] === s);
    if (m) {
      const n = mi(m[1]);
      this.bell(this.mf(n), i, dram ? 0.045 : 0.055, 0.35 + m[2] * r * 2);
      !A && bar >= 4 && this.osc("sine", this.mf(n - 12), i, 0.04, 0.16, L.bus, 0.002);
    }
    !A && bar % 2 === 1 && !end && (k === 9 || k === 11 || k === 13 || k === 15) && this.osc("sine", this.mf(ch[(k >> 1) % 3] + 12), i, 0.03, 0.12, L.bus, 0.002);
    return 128;
  },
  tick() {
    const a = void 0 !== AC ? AC : null;
    if (!this.L || !a) return;
    for (this.t < a.currentTime && (this.t = a.currentTime + 0.12); this.t < a.currentTime + 0.4; ) {
      // tempo vif : de 150 à ~180 bpm selon la pression des attaques
      const r = this.ch === "vif" ? this.E.vif * (1 - 0.17 * Math.min(1, this.int)) : this.E[this.ch];
      const n = this.ch !== "calme" ? this.stepVif(this.s, this.t, r) : this.stepCalme(this.s, this.t, r);
      ((this.t += r), (this.s = (this.s + 1) % n));
    }
  },
  loop() {
    (clearTimeout(this.T),
      this.on &&
        (!this.L && void 0 !== AC && AC && (this.build(), apply()),
        this.L && (!document.hidden || bgOn()) && prefs().music && this.tick(),
        (this.T = setTimeout(() => this.loop(), 100))));
  },
  vol(e) {
    this.L && void 0 !== AC && AC && this.L.out.gain.setTargetAtTime(e && this.on ? { calme: 1.2, vif: 1, classique: 1.21 }[this.ch] || 1 : 0, AC.currentTime, 0.6);
  },
  set(e) {
    (e = !!e) !== this.on &&
      ((this.on = e),
      e
        ? (Date.now() - (this.off || 0) > 45e3 && ((this.s = 0), (this.t = 0)), this.build(), this.loop())
        : (clearTimeout(this.T), (this.off = Date.now())),
      void 0 !== AC && AC && void 0 !== music && music && apply());
  },
};
function nbMus(e) {
  "object" == typeof nbMu && nbMu.set(e);
}
