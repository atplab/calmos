/* Fusion à gogo, Sous l'eau : le son des scènes. Des notes prises dans l'accord que la musique du jeu (musique.js) joue au même
   moment ; une fusion en chaîne monte d'une note. Passe par le contexte de l'app (AC, mg) et ses réglages. */
const Bruit = {
  s: null,
  ac: null,
  branche() {
    if (!AC || !mg || this.ac === AC) return;
    this.ac = AC;
    this.s = AC.createGain();
    this.s.connect(mg);
    /* un écho très doux pour les notes seulement */
    const d = AC.createDelay(1),
      f = AC.createBiquadFilter(),
      r = AC.createGain();
    d.delayTime.value = 0.34;
    f.type = "lowpass";
    f.frequency.value = 1500;
    r.gain.value = 0.26;
    this.e = AC.createGain();
    this.e.gain.value = 0.3;
    this.e.connect(d);
    d.connect(f);
    f.connect(r);
    r.connect(d);
    f.connect(this.s);
  },
  pret() {
    if (!AC || !mg || !prefs().sfx || AC.state !== "running") return false;
    this.branche();
    return true;
  },
  son(f, t, v, d, type = "sine", f1 = 0, e = 1) {
    const o = AC.createOscillator(),
      g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + Math.min(d, 0.12));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0002, t + d);
    o.connect(g);
    g.connect(this.s);
    if (e) g.connect(this.e);
    o.start(t);
    o.stop(t + d + 0.05);
  },
  /* i = degré dans l'accord du moment, puis une octave plus haut */
  hz(i) {
    i = Math.max(0, Math.min(10, i)); /* jamais plus aigu : une longue chaîne reste douce */
    const A = fgMu.CH[(Math.max(0, fgMu.s - 1) >> 4) % 8][1],
      o = Math.floor(i / A.length);
    return fgMu.mf(A[((i % A.length) + A.length) % A.length] + 12 * o + fgMu.V.e.tr);
  },
  note(i, v = 0.13, q = 0) {
    if (!this.pret()) return;
    const f = this.hz(i),
      t = AC.currentTime + q;
    this.son(f, t, v, 1.25);
    this.son(f * 2, t, v * 0.22, 0.5);
    this.son(f * 4.02, t, v * 0.05, 0.14);
  },
  /* plus l'objet est gros, plus sa note est grave ; n = combien de fusions à la suite */
  fusion(k, n) {
    const i = Math.max(0, 5 - Math.floor(k / 2)) + (n - 1);
    this.note(i, 0.13);
    if (n > 1) this.note(i + 2, 0.06, 0.09);
    if (this.pret()) this.son(150 - k * 8, AC.currentTime, 0.12, 0.22, "sine", 260 - k * 12, 0);
  },
  lache() {
    if (this.pret()) this.son(280, AC.currentTime, 0.07, 0.15, "sine", 470, 0);
  },
  pose(v, k) {
    if (this.pret()) this.son(190 - k * 9, AC.currentTime, 0.055 * v, 0.12, "sine", 120 - k * 5, 0);
  },
  fleur(i) {
    this.note(5 + i, 0.09, 0.12);
    this.note(8 + i, 0.06, 0.26);
  },
  vague() {
    for (let i = 0; i < 7; i++) this.note(2 + (i < 4 ? i : 7 - i), 0.055, i * 0.16);
  },
  libre() {
    for (let i = 0; i < 9; i++) this.note([0, 2, 4, 5, 7, 9, 10, 8, 10][i], 0.1 - i * 0.004, 0.2 + i * 0.17);
  },
};
