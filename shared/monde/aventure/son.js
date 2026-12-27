/* Aventure, le son : une nappe d'accords très douce, et des notes prises dans l'accord du moment pour que tout reste juste.
   Passe par le son de l'app (audio(), mg : volume des réglages). « Musique » coupe la nappe, « Sons » coupe les notes, et une
   musique choisie dans le lecteur prend la place de la nappe. La nappe descend avec le joueur : les mêmes accords, plus graves et
   plus larges vers le fond ; devant un gardien, un battement sourd monte et se détend à chaque phase gagnée ; quand tout
   s'apaise, le combat s'éteint pendant que naît un seul accord très doux. */
const Son = {
  actif: false,
  vol: 1 /* 0 à 1 : les scènes de silence */,
  k: 0,
  prof: 0 /* 0 en haut, 1 au fond */,
  arret: false,
  prochain: 0,
  nb: 0 /* combien de sons bien audibles : un toucher qui n'en fait aucun reçoit touche() */,
  tt: 0,
  T: {},
  acc: [
    [130.8, 196, 246.9, 329.6],
    [110, 164.8, 261.6, 329.6],
    [87.3, 174.6, 261.6, 329.6],
    [98, 196, 293.7, 329.6],
  ],
  NIV: 1.15 /* au volume de départ de l'app (60 %), le même niveau que la maquette */,
  /* o = une autre sortie (mesures) ; sinon celle de l'app */
  init(o) {
    if (!o) audio();
    const A = o ? o.ctx : AC;
    if (!A || (this.ctx === A && !o)) return;
    this.ctx = A;
    this.mesure = !!o;
    this.T = {};
    this.f = A.createBiquadFilter();
    this.f.type = "lowpass";
    this.f.frequency.value = 2600;
    this.f.connect(o ? o.sortie : mg);
    this.m = this.porte(this.actif ? this.NIV : 0, this.f);
    this.nm = this.porte(this.musique() ? 1 : 0, this.m); /* la nappe */
    this.sm = this.porte(this.sons() ? 1 : 0, this.m); /* les notes */
    this.prochain = 0;
  },
  porte(v, vers) {
    const n = this.ctx.createGain();
    n.gain.value = v;
    n.connect(vers);
    return n;
  },
  /* la nappe d'avant s'éteint (en d secondes à peu près) et la suivante a sa porte à elle : ce qui reste d'un vieil accord ne
     peut jamais revenir d'un coup */
  neuve(d) {
    const n = this.nm;
    n.gain.setTargetAtTime(0, this.ctx.currentTime, d / 3);
    this.nm = this.porte(this.musique() ? 1 : 0, this.m);
    return n;
  },
  musique: () => !!prefs().music && !(PLK && !PLPA),
  sons: () => !!prefs().sfx,
  pret() {
    return this.ctx && this.actif && !this.arret && (this.mesure || this.ctx.state !== "suspended");
  },
  /* appelé à chaque image : suit les réglages, et pose l'accord suivant toutes les 7 secondes */
  maj() {
    if (!this.pret()) return;
    const t = this.ctx.currentTime,
      mu = this.musique() ? 1 : 0,
      so = this.sons() ? 1 : 0;
    if (mu !== this.mu) {
      this.neuve(1.2);
      if (!this.sil) this.prochain = Math.min(this.prochain, t + 0.2);
      this.mu = mu;
    }
    if (so !== this.so) this.sm.gain.setTargetAtTime((this.so = so), t, 0.1);
    const f = 2600 - 900 * this.prof;
    if (f !== this.fr) this.f.frequency.setTargetAtTime((this.fr = f), t, 2);
    if (t >= this.prochain) {
      this.nappe(t + 0.03);
      this.prochain = t + 7;
    }
    this.battement(t);
  },
  /* on entre dans l'aventure, on en sort */
  ouvre() {
    this.actif = true;
    this.sil = false;
    this.vol = 1;
    this.arret = false;
    this.mu = this.so = this.fr = -1;
    this.tens = this.but = 0;
    if (this.ctx) {
      this.m.gain.setTargetAtTime(this.NIV, this.ctx.currentTime, 0.4);
      this.prochain = this.ctx.currentTime + 0.2;
      /* le souffle des bruits de matière est prêt avant qu'on en ait besoin */
      setTimeout(() => this.ctx && this.grainS && this.grainS(), 700);
    }
  },
  ferme() {
    this.silence();
    this.actif = false;
    this.tens = this.but = 0;
    if (this.ctx) this.m.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
  },
  /* la musique s'en va et les notes restent : le silence de la fin. 0 : elle revient, tout doucement */
  seule(on) {
    if (!this.ctx || !!on === !!this.sil) return;
    this.sil = !!on;
    this.neuve(on ? 2.6 : 1);
    this.prochain = on ? 1e9 : this.ctx.currentTime + 0.2;
  },
  /* en pause, tout se tait ; à la reprise, seul un accord neuf se lève, sans rien de celui d'avant */
  pause(on) {
    if (!this.actif || !this.ctx) return void (this.arret = on);
    const t = this.ctx.currentTime;
    if (on) this.silence();
    this.arret = on;
    this.m.gain.setTargetAtTime(on ? 0 : this.NIV * this.vol, t, on ? 0.12 : 0.4);
    if (on) this.neuve(0.4);
    else if (!this.sil) this.prochain = t + 0.2;
  },
  voix(f, t0, a, d, v, sortie = this.nm, type = "sine") {
    const o = this.ctx.createOscillator(),
      g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + a);
    g.gain.setTargetAtTime(0.0001, t0 + a, d / 3);
    o.connect(g);
    g.connect(sortie);
    o.start(t0);
    o.stop(t0 + a + d * 2.2);
  },
  nappe(t) {
    if (this.meme) this.meme = false;
    else this.k = (this.k + 1) % 4;
    const a = this.acc[this.k];
    /* la basse descend d'une octave ; ses harmoniques la gardent audible sur le petit haut-parleur d'un téléphone */
    const p = this.prof,
      h = 1 - p;
    this.voix(a[0], t, 2.8 + p, 6, 0.05 - 0.018 * p);
    if (p > 0.05) {
      this.voix(a[0] / 2, t, 3.2 + p, 6.5, 0.056 * p);
      this.voix(a[0] * 1.5, t + 0.2, 3.4 + p, 6, 0.012 * p);
      this.voix(a[0] * 2, t + 0.3, 3.4 + p, 6, 0.017 * p);
    }
    this.voix(a[1], t + 0.12, 2.8 + p, 6, 0.03);
    /* le milieu de l'accord s'écarte vers le haut, tout doucement */
    this.voix(a[2], t + 0.24, 2.8 + p, 6, 0.03 * h + 0.018 * p);
    if (p > 0.05) this.voix(a[2] * 2, t + 0.5, 3.6, 6, 0.014 * p);
    this.voix(a[3], t + 0.36, 2.8 + p, 6, 0.03 - 0.004 * p);
    for (const d of [2.4, 4.6]) this.voix(a[1 + ((this.k + (d > 3)) % 3)] * 2, t + d, 0.05 + 0.1 * p, 1.8 + 1.4 * p, 0.02 - 0.006 * p);
  },
  /* i = degré dans l'accord : 0, 1, 2, 3, puis une octave plus haut… */
  note(i, v = 0.11, d = 1.1) {
    if (!this.pret() || !this.sons()) return;
    if (v >= 0.08) this.nb++;
    i = Math.max(0, i | 0);
    const t = this.ctx.currentTime,
      f = this.acc[this.k][i % 4] * Math.pow(2, 1 + Math.floor(i / 4));
    this.voix(f, t, 0.012, d, v, this.sm);
    this.voix(f * 2, t, 0.01, d * 0.5, v * 0.18, this.sm);
  },
  /* un niveau réussi : cinq notes qui montent ; un gardien apaisé : la musique respire */
  gagne(n) {
    if (n && n.gardien) return this.apaise();
    if (!this.pret() || !this.sons()) return;
    const a = this.acc[this.k],
      t = this.ctx.currentTime;
    [1, 2, 3, 5, 6].forEach((i, j) => {
      const f = a[i % 4] * Math.pow(2, 1 + Math.floor(i / 4));
      this.voix(f, t + j * 0.11, 0.012, 1.6, 0.09, this.sm);
      this.voix(f * 2, t + j * 0.11, 0.01, 0.8, 0.016, this.sm);
    });
  },
  /* le combat (sa nappe et son battement) s'éteint lentement ; l'accord du calme se lève dessous, sans trou entre les deux, et la
     nappe suivante reprend ce même accord */
  apaise() {
    this.but = 0;
    if (!this.pret()) return;
    const t = this.ctx.currentTime;
    this.cm = this.neuve(3.6);
    this.k = 0;
    this.meme = true;
    this.prochain = t + 7.6;
    [65.4, 130.8, 196, 246.9, 329.6, 493.9].forEach((f, i) =>
      this.voix(f, t + 0.05 + i * 0.28, 3.8 - i * 0.1, 8.5, [0.034, 0.034, 0.024, 0.017, 0.017, 0.006][i]),
    );
  },
  /* devant un gardien : but = jusqu'où monte le battement (0 = aucun). Un cœur sourd, deux coups, sans rien de sec */
  tension(but) {
    if (but) this.cm = null;
    this.but = but;
  },
  detend(k = 0.35) {
    this.tens = (this.tens || 0) * k;
  },
  battement(t) {
    const dt = Math.min(0.1, t - (this.bt || t));
    this.bt = t;
    this.tens = (this.tens || 0) + ((this.but || 0) - (this.tens || 0)) * (1 - Math.exp(-dt / ((this.but || 0) > (this.tens || 0) ? 5 : 0.8)));
    if (this.tens < 0.04 || !this.mu) return void (this.coup = 0);
    if (!this.coup || this.coup < t - 1) this.coup = t + 0.1;
    if (t < this.coup - 0.12) return;
    const x = this.tens,
      u = (t0, v) => {
        for (const [f, g] of [
          [62, 0.13],
          [124, 0.085],
          [186, 0.05],
        ]) {
          const o = this.ctx.createOscillator(),
            e = this.ctx.createGain();
          o.frequency.setValueAtTime(f * 1.35, t0);
          o.frequency.exponentialRampToValueAtTime(f, t0 + 0.12);
          e.gain.setValueAtTime(0.0001, t0);
          e.gain.linearRampToValueAtTime(g * v, t0 + 0.028);
          e.gain.setTargetAtTime(0.0001, t0 + 0.03, 0.085);
          o.connect(e);
          e.connect(this.cm || this.nm);
          o.start(t0);
          o.stop(t0 + 0.7);
        }
      };
    u(this.coup, x);
    /* au plus fort, des notes de l'accord courent entre les coups, très douces */
    if (x > 0.45)
      this.voix(
        this.acc[this.k][[1, 2, 3, 2][(this.pied = ((this.pied || 0) + 1) % 4)]],
        this.coup + (1.24 - 0.3 * x) * 0.5,
        0.05,
        1.1,
        0.026 * ((x - 0.45) / 0.55),
        this.cm || this.nm,
      );
    u(this.coup + 0.3 - 0.05 * x, x * 0.6);
    this.coup += 1.24 - 0.3 * x;
  },
  /* la réponse d'un toucher : une petite goutte ronde, dans l'accord du moment. Elle ne suit pas les scènes de silence (vol),
     pour qu'aucun toucher ne reste muet, et elle s'allège quand on touche très vite */
  touche(v = 1) {
    this.nb++;
    if (!this.pret() || !this.sons()) return;
    const t = this.ctx.currentTime,
      e = t - this.tt;
    if (e >= 0 && e < 0.045) return;
    this.tt = t;
    const o = this.ctx.createOscillator(),
      g = this.ctx.createGain(),
      f = this.acc[this.k][1 + (this.nb % 3)] * 2,
      n = 0.062 * this.NIV * v * (e >= 0 && e < 0.2 ? 0.72 : 1);
    o.frequency.setValueAtTime(f * 0.76, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(n, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0004, t + 0.17);
    o.connect(g);
    g.connect(this.f);
    o.start(t);
    o.stop(t + 0.18);
  },
  ploc() {
    if (!this.pret() || !this.sons()) return;
    this.nb++;
    const t = this.ctx.currentTime,
      o = this.ctx.createOscillator(),
      g = this.ctx.createGain();
    o.frequency.setValueAtTime(330, t);
    o.frequency.exponentialRampToValueAtTime(620, t + 0.07);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.15);
    o.connect(g);
    g.connect(this.sm);
    o.start(t);
    o.stop(t + 0.16);
  },
  /* son tenu (gonfler, chanter) */
  tenu(n, f, v) {
    if (!this.ctx) return;
    if (!this.actif) v = 0;
    let h = this.T[n];
    if (!h) {
      if (v <= 0) return;
      const o = this.ctx.createOscillator(),
        g = this.ctx.createGain();
      g.gain.value = 0;
      if (f) o.frequency.value = f;
      o.connect(g);
      g.connect(this.sm);
      o.start();
      h = this.T[n] = { o, g };
    }
    const t = this.ctx.currentTime;
    if (f) h.o.frequency.setTargetAtTime(f, t, 0.05);
    h.g.gain.setTargetAtTime(v, t, 0.07);
  },
  silence() {
    for (const n in this.T) this.tenu(n, 0, 0);
    this.baisse(1);
  },
  /* tout le son baisse vite, presque jusqu'au silence, et remonte toujours lentement */
  baisse(v) {
    if (!this.actif || v === this.vol) return;
    const monte = v > this.vol;
    this.vol = v;
    if (this.ctx) this.m.gain.setTargetAtTime(this.NIV * v, this.ctx.currentTime, monte ? 0.9 : 0.25);
  },
};
