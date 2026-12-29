// Bouchons au ponton : musique générée par le code (Web Audio). cnlMu, cnlMus, window.cnlSon.
// ~66 BPM. Trois couches : nappe continue (accord tenu + eau), accompagnement et courte mélodie jouée de temps en temps
// (cordes légères, harpe, piano), sons du jeu par-dessus (cnlSon : coup, arret, sortie, depart).
// Chaque décor fixe sa couleur (cnlMu.decor(mu, graine) : tonalité, mode, dosage cordes / harpe / piano / nappe).
// Couper la musique (Réglages ou bouton du jeu) coupe nappe et instruments ; les clapotis (effets) restent.
var cnlMu = {
  on: !1,
  L: null,
  N: null,
  T: 0,
  s: 0,
  t: 0,
  off: 0,
  hold: 0,
  mel: [],
  rs: 1,
  mu: { ton: 0, mode: "maj", cordes: 0.5, harpe: 0.5, piano: 0.5, nappe: 0.6 },
  E: 60 / 66 / 2, // une croche
  PROG: {
    maj: [[0, "M"], [9, "m"], [5, "M"], [7, "M"]],
    min: [[0, "m"], [8, "M"], [3, "M"], [10, "M"]],
  },
  TRI: { M: [0, 4, 7], m: [0, 3, 7] },
  PENT: { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] },
  rnd() {
    let a = (this.rs = (this.rs + 0x6d2b79f5) | 0);
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  },
  mf: (n) => 440 * Math.pow(2, (n - 69) / 12),
  base() {
    return 57 + this.mu.ton;
  },
  deg(i) {
    const p = this.PENT[this.mu.mode];
    return p[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
  },
  chord(bar) {
    const p = this.PROG[this.mu.mode][bar & 3];
    return { r: this.base() + p[0], iv: this.TRI[p[1]] };
  },
  decor(mu, graine) {
    if (!mu) return;
    this.mu = Object.assign({}, this.mu, mu);
    this.rs = (graine | 0) || 1;
    this.mel = [];
    this.N && this.N.os.forEach((o, i) => o.frequency.setValueAtTime(this.mf(this.base() + [-12, -5, 4][i]), AM.currentTime));
  },
  build() {
    const a = void 0 !== AM ? AM : null;
    if (!a || void 0 === mgm || !mgm || this.L) return;
    const out = a.createGain();
    out.gain.value = 0;
    out.connect(mgm);
    const bus = a.createGain(),
      lp = a.createBiquadFilter(),
      dl = a.createDelay(1),
      fb = a.createGain(),
      wet = a.createGain();
    lp.type = "lowpass";
    lp.frequency.value = 5200;
    dl.delayTime.value = 0.42;
    fb.gain.value = 0.38;
    wet.gain.value = 0.34;
    bus.connect(lp);
    bus.connect(dl);
    dl.connect(fb);
    fb.connect(dl);
    dl.connect(wet);
    wet.connect(lp);
    lp.connect(out);
    // effets du jeu : directement vers mgm (ne dépendent pas du réglage « musique »)
    const fx = AC.createGain(),
      d2 = AC.createDelay(1),
      f2 = AC.createGain(),
      w2 = AC.createGain();
    d2.delayTime.value = 0.3;
    f2.gain.value = 0.3;
    w2.gain.value = 0.22;
    fx.gain.value = 1.6;
    fx.connect(mg);
    fx.connect(d2);
    d2.connect(f2);
    f2.connect(d2);
    d2.connect(w2);
    w2.connect(mg);
    const nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate),
      d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.L = { out, bus, fx, nb };
    this.vol(prefs().music);
  },
  // ---------- briques sonores ----------
  env(g, t, atk, pk, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pk, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  },
  osc(type, f, t, dur, vol, to, atk) {
    const a = AM,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.value = f;
    this.env(g, t, atk || 0.01, vol, dur);
    o.connect(g);
    g.connect(to);
    o.start(t);
    o.stop(t + dur + 0.05);
    return o;
  },
  harpe(f, t, v) {
    const L = this.L;
    this.osc("triangle", f, t, 1.9, v, L.bus, 0.004);
    this.osc("sine", f * 2, t, 0.9, v * 0.35, L.bus, 0.003);
    this.osc("sine", f * 3.01, t, 0.35, v * 0.12, L.bus, 0.002);
  },
  piano(f, t, v, d) {
    const L = this.L,
      a = AM,
      lp = a.createBiquadFilter(),
      g = a.createGain();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(Math.min(4200, f * 7), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(500, f * 2), t + 1.2);
    this.env(g, t, 0.006, v, d || 2.4);
    lp.connect(g);
    g.connect(L.bus);
    [["sine", 1, 1], ["triangle", 2, 0.28], ["sine", 3, 0.1]].forEach((p) => {
      const o = a.createOscillator(),
        h = a.createGain();
      o.type = p[0];
      o.frequency.value = f * p[1];
      h.gain.value = p[2];
      o.connect(h);
      h.connect(lp);
      o.start(t);
      o.stop(t + (d || 2.4) + 0.1);
    });
  },
  cordes(f, t, dur, v) {
    const L = this.L,
      a = AM,
      lp = a.createBiquadFilter(),
      g = a.createGain();
    lp.type = "lowpass";
    lp.frequency.value = 1300;
    lp.Q.value = 0.4;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 1.3);
    g.gain.setTargetAtTime(0, t + dur - 0.2, 0.8);
    lp.connect(g);
    g.connect(L.bus);
    [-6, 6].forEach((c) => {
      const o = a.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      o.detune.value = c;
      o.connect(lp);
      o.start(t);
      o.stop(t + dur + 3.5);
    });
  },
  eau(t, dur, f0, f1, q, v, to) {
    const a = (to || this.L.fx).context,
      s = a.createBufferSource(),
      bp = a.createBiquadFilter(),
      g = a.createGain();
    s.buffer = this.L.nb;
    s.loop = !0;
    bp.type = "bandpass";
    bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t);
    bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    this.env(g, t, Math.min(0.05, dur / 4), v, dur);
    s.connect(bp);
    bp.connect(g);
    g.connect(to || this.L.fx);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.05);
  },
  // ---------- nappe continue : accord tenu + eau qui coule ----------
  nappeOn() {
    return; // nappe retirée à la demande de l'utilisateur (v1471)
    const a = AM,
      L = this.L;
    if (!L || this.N) return;
    const g = a.createGain(),
      lp = a.createBiquadFilter(),
      m = this.mu;
    g.gain.value = 0;
    lp.type = "lowpass";
    lp.frequency.value = 650;
    lp.Q.value = 0.3;
    g.connect(lp);
    lp.connect(L.bus);
    const os = ["sine", "triangle", "sine"].map((ty, i) => {
      const o = a.createOscillator();
      o.type = ty;
      o.frequency.value = this.mf(this.base() + [-12, -5, 4][i]); // accord de tonique posé d'emblée : aucun glissando
      o.detune.value = 0;
      o.connect(g);
      o.start();
      return o;
    });
    const lf = a.createOscillator(),
      lg = a.createGain();
    lf.frequency.value = 0.07;
    lg.gain.value = 0;
    lf.connect(lg);
    lg.connect(lp.frequency);
    lf.start();
    const s = a.createBufferSource(),
      bp = a.createBiquadFilter(),
      gw = a.createGain(),
      l2 = a.createOscillator(),
      l2g = a.createGain();
    s.buffer = L.nb;
    s.loop = !0;
    bp.type = "bandpass";
    bp.frequency.value = 480;
    bp.Q.value = 0.7;
    gw.gain.value = 0.025 + 0.03 * m.nappe;
    l2.frequency.value = 0.11;
    l2g.gain.value = 0;
    l2.connect(l2g);
    l2g.connect(gw.gain);
    l2.start();
    s.connect(bp);
    bp.connect(gw);
    gw.connect(L.bus);
    s.start();
    g.gain.setTargetAtTime(0.03 + 0.07 * m.nappe, a.currentTime, 1.5);
    this.N = { g, os, lf, l2, s, gw };
  },
  nappeOff() {
    const N = this.N;
    if (!N || void 0 === AM || !AM) return void (this.N = null);
    const a = AM;
    this.N = null;
    N.g.gain.setTargetAtTime(0, a.currentTime, 0.5);
    N.gw.gain.setTargetAtTime(0, a.currentTime, 0.5);
    const e = a.currentTime + 3;
    N.os.forEach((o) => o.stop(e));
    N.lf.stop(e);
    N.l2.stop(e);
    N.s.stop(e);
  },
  nappeAccord(r, iv, t) {
    const N = this.N;
    if (!N) return;
    const f = [r - 12, r + iv[2] - 12, r + iv[1]];
    N.os.forEach((o, i) => o.frequency.setTargetAtTime(this.mf(f[i]), t, 0.9));
    N.g.gain.setTargetAtTime(0.03 + 0.07 * this.mu.nappe, t, 1.2);
  },
  // ---------- séquenceur : 4 mesures de 8 croches, boucle de 32 pas ----------
  step(s, t) {
    const m = this.mu,
      k = s & 7,
      bar = s >> 3,
      ch = this.chord(bar),
      iv = ch.iv,
      e = this.E;
    if (k === 0) {
      if (m.cordes > 0.15) {
        const v = 0.016 * m.cordes;
        iv.forEach((x, i) => this.cordes(this.mf(ch.r + x + (i ? 12 : 0)), t, e * 8, v));
      }
      this.piano(this.mf(ch.r - 12), t, 0.085 * (0.4 + m.piano), 3.2);
    }
    if (k === 4 && Math.random() < 0.3 + 0.5 * m.piano) {
      this.piano(this.mf(ch.r + iv[1]), t, 0.045 * (0.4 + m.piano), 2.6);
      this.piano(this.mf(ch.r + iv[2]), t + 0.03, 0.04 * (0.4 + m.piano), 2.6);
    }
    // harpe : arpège doux, avec des silences
    if (!(k & 1) && Math.random() < 0.35 + 0.65 * m.harpe) {
      const i = [0, 1, 2, 1][k >> 1];
      this.harpe(this.mf(ch.r + iv[i] + 12), t, 0.045 * (0.35 + m.harpe));
    } else if (k & 1 && m.harpe > 0.55 && Math.random() < m.harpe * 0.4) {
      this.harpe(this.mf(ch.r + iv[2] + 12), t, 0.03 * m.harpe);
    }
    // mélodie courte, de temps en temps (toutes les 4 mesures, une fois sur deux environ)
    if (s === 0 && this.rnd() < 0.55) {
      let pos = 2 + ((this.rnd() * 3) | 0),
        idx = 5 + ((this.rnd() * 3) | 0);
      const n = 4 + ((this.rnd() * 3) | 0);
      this.mel = [];
      for (let i = 0; i < n && pos < 28; i++) {
        this.mel.push([pos, idx, 1 + ((this.rnd() * 3) | 0)]);
        idx = Math.min(8, Math.max(3, idx + [-2, -1, -1, 1, 1, 2][(this.rnd() * 6) | 0]));
        pos += [2, 2, 3, 4][(this.rnd() * 4) | 0];
      }
    }
    for (const x of this.mel) {
      if (x[0] !== s) continue;
      const f = this.mf(this.base() + this.deg(x[1]));
      if (m.piano >= m.harpe) this.piano(f, t, 0.07, 2.6);
      else this.harpe(f, t, 0.07);
    }
    s === 31 && (this.mel = []);
    return 32;
  },
  tick() {
    const a = void 0 !== AM ? AM : null;
    if (!this.L || !a) return;
    for (this.t < a.currentTime && (this.t = a.currentTime + 0.2); this.t < a.currentTime + 0.9; ) {
      if (this.t < this.hold) {
        this.t = this.hold;
        continue;
      }
      const n = this.step(this.s, this.t);
      this.t += this.E;
      this.s = (this.s + 1) % n;
    }
  },
  loop() {
    clearTimeout(this.T);
    if (!this.on) return;
    !this.L && void 0 !== AM && AM && (this.build(), "function" == typeof apply && apply());
    if (this.L && (!document.hidden || bgOn()) && prefs().music) {
      this.nappeOn();
      this.tick();
    } else this.N && this.nappeOff();
    this.T = setTimeout(() => this.loop(), 100);
  },
  vol(e) {
    this.L && void 0 !== AM && AM && this.L.out.gain.setTargetAtTime(e && this.on ? 1.16 : 0, AM.currentTime, 0.6);
  },
  set(e) {
    if ((e = !!e) === this.on) return;
    this.on = e;
    if (e) {
      if (Date.now() - (this.off || 0) > 45e3) {
        this.s = 0;
        this.t = 0;
      }
      this.build();
      this.vol(prefs().music);
      this.loop();
    } else {
      clearTimeout(this.T);
      this.off = Date.now();
      this.nappeOff();
      this.L && AM && this.L.out.gain.setTargetAtTime(0, AM.currentTime, 0.3);
    }
    void 0 !== AM && AM && void 0 !== music && music && "function" == typeof apply && apply();
  },
  // ---------- sons du jeu : clapotis et notes (suivent le réglage « effets », pas « musique ») ----------
  son(k, x) {
    const a = void 0 !== AC ? AC : null;
    if (!this.on || !a || !this.L || (void 0 !== prefs && !prefs().sfx)) return;
    const t = a.currentTime + 0.01,
      L = this.L;
    if (k === "coup") {
      // petite goutte : note de la gamme du décor, selon le bateau + onde légère
      const f = this.mf(this.base() + 12 + this.deg(2 + (((x | 0) * 2 + 1) % 7))),
        o = a.createOscillator(),
        g = a.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f * 1.12, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.09);
      this.env(g, t, 0.006, 0.07, 0.9);
      o.connect(g);
      g.connect(L.fx);
      o.start(t);
      o.stop(t + 1);
      this.eau(t, 0.35, 900, 500, 3, 0.012);
    } else if (k === "arret") {
      // clapotis à l'arrêt
      this.eau(t, 0.32, 750, 280, 4.5, 0.05);
      const o = a.createOscillator(),
        g = a.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(260, t);
      o.frequency.exponentialRampToValueAtTime(150, t + 0.16);
      this.env(g, t, 0.01, 0.05, 0.25);
      o.connect(g);
      g.connect(L.fx);
      o.start(t);
      o.stop(t + 0.3);
    } else if (k === "sortie") {
      // houle + bulles ; la mélodie se résout en accord apaisant (sur la voie « musique »)
      for (let i = 0; i < 7; i++) {
        const d = 0.15 + i * 0.22 + Math.random() * 0.2,
          f = 500 + Math.random() * 700,
          o = a.createOscillator(),
          g = a.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, t + d);
        o.frequency.exponentialRampToValueAtTime(f * 1.6, t + d + 0.1);
        this.env(g, t + d, 0.005, 0.035, 0.2);
        o.connect(g);
        g.connect(L.fx);
        o.start(t + d);
        o.stop(t + d + 0.3);
      }
      this.resoudre(AM.currentTime + 0.26);
    } else if (k === "depart") {
      // Zeni quitte l'écluse : un clapotis long et doux (transition « Niveau suivant »)
      this.eau(t, 0.9, 650, 260, 3, 0.12);
    }
  },
  resoudre(t) {
    const a = AM,
      m = this.mu,
      r = this.base(),
      maj = m.mode === "maj",
      iv = maj ? [0, 4, 7, 11, 14] : [0, 7, 12, 14, 19], // tonique ajoutée de sixte/neuvième : jamais tendue
      e = this.E;
    this.mel = [];
    this.hold = t + 7;
    // les pas déjà programmés s'éteignent d'eux-mêmes ; on repart de la tonique après la résolution
    this.s = 0;
    // dernière phrase descendante, puis accord tenu
    (maj ? [16, 14, 12, 7] : [15, 14, 12, 7]).forEach((d, i) => {
      const f = this.mf(r + d);
      m.piano >= m.harpe ? this.piano(f, t + i * e * 1.5, 0.06, 2.4) : this.harpe(f, t + i * e * 1.5, 0.06);
    });
    const tc = t + e * 6.2;
    iv.forEach((x, i) => {
      this.cordes(this.mf(r + x + (i < 2 ? 0 : 12)), tc, 4.2, 0.02 * (0.5 + m.cordes));
      this.harpe(this.mf(r + x + 12), tc + i * 0.16, 0.05);
    });
    this.piano(this.mf(r - 12), tc, 0.1, 5);
    this.piano(this.mf(r + iv[2]), tc + 0.05, 0.05, 5);
  },
};
function cnlMus(e) {
  "object" == typeof cnlMu && cnlMu.set(e);
}
window.cnlSon = (k, x) => cnlMu.son(k, x);
