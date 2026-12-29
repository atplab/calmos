// Musique de la Mer de nuages (Pêche, monde 5), approuvée par l'utilisateur : ne pas la changer. Composée pour Calmos (peche-monde-5/complet.py),
// 2 min 29, fa majeur, 76 à la noire : musiques/aquarium/nuages.ogg (Opus 48 kHz, 1,8 Mo). Le fichier vit avec les musiques d'aquarium pour
// prendre le même chemin : hors de l'app et de ses mises à jour, téléchargé une seule fois, à la première visite, puis gardé (aqMT.octets).
// 0,25 s d'élan de chaque côté de la boucle, pour un raccord sans saut. Fichier illisible ou pas de réseau : la musique du monde 1 joue.
var mnMu = {
  on: !1,
  B: null,
  src: null,
  out: null,
  ko: 0,
  T: 0,
  /* 1 = le fichier est en route */
  L: 0,
  P: null,
  A: 0.25,
  D: 148.69565,
  /* vrai si la Pêche ouverte est la Mer de nuages (et si la musique se lit) */
  veut() {
    try {
      return this.ko < 2 && "peche" === cur && 5 === peWd();
    } catch (e) {
      return !1;
    }
  },
  set(e) {
    if ((e = !!e) === this.on) return;
    this.on = e;
    clearTimeout(this.T);
    e ? this.jouer() : (this.arreter(), (this.T = setTimeout(() => this.on || (this.B = null), 18e4)));
    typeof AM !== "undefined" && AM && typeof music !== "undefined" && music && apply();
  },
  async jouer() {
    if (typeof AM === "undefined" || !AM || typeof mgm === "undefined" || !mgm) return void (this.T = setTimeout(() => this.on && this.jouer(), 600));
    if (!prefs().music || this.L) return;
    this.L = 1;
    try {
      if (!this.B) {
        const ab = await aqMT.octets("nuages");
        if (!ab) throw 0;
        const b = await new Promise((ok, non) => AM.decodeAudioData(ab.slice(0), ok, non));
        delete aqMT.Z.nuages;
        this.B = b;
      }
      this.L = 0;
    } catch (e) {
      this.L = 0;
      this.ko++;
      /* sans réseau : nouvel essai plus tard */
      setTimeout(() => (this.ko = 0), 6e4);
      if (!this.on) return;
      if (this.ko < 2) return void (this.T = setTimeout(() => this.on && this.jouer(), 1500));
      this.set(!1);
      return void ("peche" === cur && kzMus(!0));
    }
    if (!this.on || this.src) return;
    if (!this.out) {
      this.out = AM.createGain();
      this.out.gain.value = 0;
      this.out.connect(mgm);
    }
    const s = AM.createBufferSource(),
      g = AM.createGain(),
      t = AM.currentTime,
      /* revenue dans les 3 minutes : elle reprend où elle était */
      p = this.P && Date.now() - this.P.t < 18e4 ? this.P.p : 0;
    s.buffer = this.B;
    s.loop = !0;
    s.loopStart = this.A;
    s.loopEnd = this.A + this.D;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + 1.4);
    s.connect(g);
    g.connect(this.out);
    s.start(t + 0.02, this.A + p);
    this.src = { s, g, t0: t + 0.02 - p };
    this.vol(prefs().music);
  },
  arreter() {
    const x = this.src;
    if (!x) return;
    this.src = null;
    try {
      const t = AM.currentTime;
      this.P = { p: Math.max(0, t - x.t0) % this.D, t: Date.now() };
      x.g.gain.cancelScheduledValues(t);
      x.g.gain.setValueAtTime(x.g.gain.value, t);
      x.g.gain.linearRampToValueAtTime(0, t + 0.6);
      x.s.stop(t + 0.65);
    } catch (e) {}
  },
  /* même force que les musiques d'aquarium (mesurée : 1,2 dB plus forte qu'elles) */
  vol(e) {
    if (e && this.on && !this.src && !this.L) this.jouer();
    this.out && this.out.gain.setTargetAtTime(e && this.on && !document.hidden ? 0.47 : 0, AM.currentTime, 0.4);
  },
};
function mnMus(e) {
  mnMu.set(e);
}
document.addEventListener("visibilitychange", () => mnMu.src && mnMu.vol(prefs().music));
