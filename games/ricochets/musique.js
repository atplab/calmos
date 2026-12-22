// Ricochets : sons et musique générés par le code (Web Audio, aucune librairie, aucun fichier son).
// Trois voies, mélangées dans rcMu.L.out (→ mg, volume général de l'app) :
//   ambiance  la nature du lieu, selon l'heure : clapotis, vent, feuillage, rivière, ressac, grondement du volcan,
//             oiseaux (le jour, chœur de l'aube), grenouilles et grillons (le soir et la nuit), chouette, plongeon,
//             chant de la glace… Suit le réglage « Effets » (comme les clapotis de Bouchons au ponton).
//   effets    les sons du jeu, placés là où est la pierre (gauche/droite, plus doux et plus sourds au loin, écho des
//             parois au fjord, à la crique et à la montagne) ; chaque rebond joue aussi une note douce qui monte dans
//             la gamme du lieu. Suit le réglage « Effets ».
//   musique   musique calme et clairsemée propre à chaque lieu (tonalité, instruments), plus grave et plus lente la
//             nuit. Suit le réglage « Musique » ; rcMus(on) l'allume (theme(), lecteur de musique).
// Points d'accroche appelés par jeu.js et niveaux.js :
//   RCA.evenement(nom, force)        nom = "lancer" | "rebond" | "plouf" | "record" | "mode" | "vague" | "feuille" |
//                                    "souffle" | "sable" | "glace" | "pose" | "eruption" ; mode Niveaux : "cible" |
//                                    "nenuphar" | "etoile" | "pierre" ; mode Empilement : "prendre" | "poser" |
//                                    "vacille" | "tombe" | "rendre" (et "plouf", "record") ; mode Cabane : "cabane"
//                                    (on entre, porte de bois) | "etagere" (prendre une pierre) | "reposer" |
//                                    "poche" | "carnet" | "page" | "fenetre" ; force 0..1
//   Dans la Cabane (mode "cabane"), l'ambiance du dehors passe à travers les murs : plus sourde et plus basse.
//   RCA.ambiance(lieu, mode, meteo)  lieu = "lac" (Zeni) | clé du lieu de RC_LIEUX ; meteo = { moment, nuage, meteo }
//   RCA.stabilite(x)                 pendant le vol : 0 = pierre qui vacille, 1 = pierre bien stable
// L'heure est lue en continu (RICO.ciel().e = hauteur du soleil) : l'ambiance glisse doucement de l'aube à la nuit.
// Hors du jeu (lecteur de musique), le lieu est le dernier vu (Zeni au départ) et l'heure est l'heure réelle.
// Coût : 6 bruits en boucle + quelques nœuds éphémères par seconde ; rien n'est calculé à chaque image.
var rcMu = {
  on: !1, // musique demandée (rcMus)
  L: null, // graphe audio (build)
  T: 0, // minuterie de la boucle
  lieu: "zeni",
  meteo: null,
  vu: 0, // dernier passage de la boucle (performance.now)
  n: {}, // prochains instants (AC.currentTime) de chaque son programmé
  vol_: { amb: -1, fx: -1, mus: -1 },
  vent: 0.3,
  tVol: 0, // pierre en vol : dernier appel de stabilite (ms)
  rs: 1,
  // ---------- lieux : ambiance (niveaux 0..1) et musique ----------
  // eau clapotis, vent, feuil feuillage, riv eau courante ou cascades, ressac, grond grondement, bulles, glace,
  // oiseaux (espèces), gren grenouilles, gril grillons, chou chouette, plon plongeon (huard), rev réverbération,
  // echo [gain, délai s] ; mu = { ton (note MIDI de la tonique), mode, instruments, rythme (× attente) }
  P: {
    zeni: {
      eau: 0.45,
      vent: 0.2,
      feuil: 0.22,
      oiseaux: 1,
      esp: ["merle", "mesange", "tourterelle"],
      gren: 0.45,
      gril: 0.8,
      chou: 0.5,
      rev: 0.25,
      mu: { ton: 62, mode: "maj", ins: ["piano", "harpe"], ry: 1 },
    },
    etang: {
      eau: 0.35,
      vent: 0.15,
      feuil: 0.3,
      oiseaux: 0.9,
      esp: ["rousserolle", "mesange", "merle"],
      gren: 1,
      gril: 0.9,
      chou: 0.3,
      rev: 0.2,
      mu: { ton: 65, mode: "maj", ins: ["kalimba", "flute"], ry: 1.1 },
    },
    montagne: {
      eau: 0.4,
      vent: 0.6,
      feuil: 0.2,
      oiseaux: 0.45,
      esp: ["chocard", "pipit"],
      gril: 0.25,
      chou: 0.3,
      plon: 0.35,
      rev: 0.5,
      echo: [0.4, 0.55],
      mu: { ton: 64, mode: "min", ins: ["flute", "harpe"], ry: 1.2 },
    },
    crique: {
      eau: 0.6,
      vent: 0.4,
      feuil: 0.15,
      ressac: 0.6,
      oiseaux: 0.55,
      esp: ["mouette", "fauvette", "tourterelle"],
      gril: 0.9,
      rev: 0.45,
      echo: [0.3, 0.3],
      mu: { ton: 69, mode: "maj", ins: ["harpe", "piano"], ry: 1 },
    },
    fjord: {
      eau: 0.45,
      vent: 0.5,
      riv: 0.3,
      casc: 1,
      ressac: 0.15,
      oiseaux: 0.3,
      esp: ["sterne", "pipit"],
      plon: 0.8,
      rev: 0.7,
      echo: [0.45, 0.8],
      mu: { ton: 62, mode: "min", ins: ["cloche", "flute"], ry: 1.3 },
    },
    automne: {
      eau: 0.4,
      vent: 0.45,
      feuil: 0.8,
      oiseaux: 0.6,
      esp: ["rougegorge", "mesange"],
      gril: 0.3,
      chou: 0.8,
      rev: 0.3,
      mu: { ton: 57, mode: "min", ins: ["piano", "harpe"], ry: 1.1 },
    },
    riviere: {
      eau: 0.25,
      vent: 0.3,
      feuil: 0.5,
      riv: 0.75,
      oiseaux: 0.9,
      esp: ["merle", "rousserolle", "rougegorge"],
      gren: 0.7,
      gril: 0.7,
      chou: 0.3,
      rev: 0.2,
      mu: { ton: 67, mode: "maj", ins: ["harpe", "kalimba"], ry: 1 },
    },
    volcan: {
      eau: 0.4,
      vent: 0.5,
      grond: 0.5,
      bulles: 1,
      oiseaux: 0.15,
      esp: ["pipit"],
      gril: 0.2,
      rev: 0.4,
      echo: [0.25, 0.45],
      mu: { ton: 60, mode: "min", ins: ["cloche", "piano"], ry: 1.35 },
    },
    lagune: {
      eau: 0.55,
      vent: 0.35,
      feuil: 0.3,
      ressac: 0.45,
      oiseaux: 0.8,
      esp: ["tropical", "tourterelle", "sterne"],
      gren: 0.35,
      gril: 1,
      rev: 0.25,
      mu: { ton: 64, mode: "maj", ins: ["kalimba", "harpe"], ry: 0.95 },
    },
    givre: {
      eau: 0.12,
      vent: 0.7,
      glace: 1,
      chou: 0.3,
      rev: 0.6,
      echo: [0.35, 0.6],
      mu: { ton: 66, mode: "min", ins: ["cloche", "flute"], ry: 1.4 },
    },
  },
  PENT: { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] },
  PROG: {
    maj: [
      [0, 4, 7],
      [9, 12, 16],
      [5, 9, 12],
      [7, 11, 14],
    ],
    min: [
      [0, 3, 7],
      [8, 12, 15],
      [5, 8, 12],
      [10, 14, 17],
    ],
  },
  mf: (n) => 440 * Math.pow(2, (n - 69) / 12),
  prof() {
    return this.P[this.lieu] || this.P.zeni;
  },
  hasard() {
    let a = (this.rs = (this.rs + 0x6d2b79f5) | 0);
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  },
  ouvert: () =>
    typeof document !== "undefined" && !!document.body && document.body.classList.contains("rcOn"),
  pf() {
    const p = typeof prefs === "function" ? prefs() : { music: !0, sfx: !0 };
    return { music: !!p.music, sfx: p.sfx !== !1 };
  },
  // hauteur du soleil (degrés) : celle du jeu s'il est ouvert, sinon l'heure réelle
  soleil() {
    try {
      // e manque tant que le ciel du lac n'est pas encore calculé (chargement) : heure réelle en attendant
      const e = this.ouvert() && window.RICO && RICO.ciel ? RICO.ciel().e : NaN;
      if (isFinite(e)) return e;
    } catch (e) {}
    const d = new Date(),
      h = d.getHours() + d.getMinutes() / 60;
    return 55 * Math.sin((Math.PI * (h - 6.5)) / 12);
  },
  // ---------- graphe ----------
  build() {
    const a = typeof AC !== "undefined" ? AC : null;
    if (!a || typeof mg === "undefined" || !mg || this.L) return;
    const g = (v, to) => {
        const n = a.createGain();
        n.gain.value = v;
        to && n.connect(to);
        return n;
      },
      out = g(1.5, mg),
      amb = g(0, out),
      fx = g(0, out),
      mus = g(0, out),
      voile = a.createBiquadFilter(); // brume, neige : l'ambiance devient plus sourde
    voile.type = "lowpass";
    voile.frequency.value = 9000;
    voile.connect(amb);
    // réverbération : réponse impulsionnelle générée (bruit qui décroît, stéréo)
    const conv = a.createConvolver(),
      sr = a.sampleRate,
      nIR = Math.floor(sr * 2),
      ir = a.createBuffer(2, nIR, sr);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < nIR; i++)
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nIR, 3.2) * (i < sr * 0.012 ? i / (sr * 0.012) : 1);
    }
    conv.buffer = ir;
    const revOut = g(0.5, out);
    conv.connect(revOut);
    const revAmb = g(0.2, conv),
      revFx = g(0.25, conv),
      revMus = g(0.45, conv);
    amb.connect(revAmb);
    fx.connect(revFx);
    mus.connect(revMus);
    // écho des parois (fjord, crique, montagne) : entrée = effets
    const ech = a.createDelay(1.5),
      echFb = g(0.3),
      echIn = g(0),
      echLp = a.createBiquadFilter();
    echLp.type = "lowpass";
    echLp.frequency.value = 2600;
    fx.connect(echIn);
    echIn.connect(ech);
    ech.connect(echLp);
    echLp.connect(echFb);
    echFb.connect(ech);
    echLp.connect(out);
    // bruits courts (souffles en direct : éruption, souffle de la flûte…), 1,5 s
    const bruit = (k) => {
      const n = Math.floor(sr * 1.5),
        b = a.createBuffer(1, n, sr),
        d = b.getChannelData(0);
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        br = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        if (k === 0) d[i] = w;
        else if (k === 1) {
          b0 = 0.99765 * b0 + w * 0.099;
          b1 = 0.963 * b1 + w * 0.2965;
          b2 = 0.57 * b2 + w * 1.0526;
          d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
        } else d[i] = br = Math.max(-1, Math.min(1, br * 0.992 + w * 0.08));
      }
      return b;
    };
    const NB = [bruit(0), bruit(1), bruit(2)];
    // B = sons de fond en boucle (vent, feuillage, eau courante, grondement), lancés quand ils sont prêts
    this.L = { a, out, amb, fx, mus, voile, revAmb, revFx, revMus, echIn, ech, echFb, NB, B: {}, t0v: null };
    this.n = {};
    this.cricris = [];
    this.vol_ = { amb: -1, fx: -1, mus: -1 };
    this.decor();
  },
  // règle le graphe pour le lieu courant (réverbération, écho, voile)
  decor() {
    const L = this.L;
    if (!L) return;
    const p = this.prof(),
      t = L.a.currentTime,
      e = p.echo || [0, 0.4];
    L.revAmb.gain.setTargetAtTime(0.12 + 0.35 * p.rev, t, 0.5);
    L.revFx.gain.setTargetAtTime(0.1 + 0.4 * p.rev, t, 0.5);
    L.echIn.gain.setTargetAtTime(e[0], t, 0.3);
    L.ech.delayTime.setTargetAtTime(e[1], t, 0.3);
    L.echFb.gain.setTargetAtTime(e[0] ? 0.28 : 0, t, 0.3);
    L.voile.frequency.setTargetAtTime(this.voileF(), t, 1.5);
    this.mel = [];
    this.n.pad = 0;
    const bes = this.besoins();
    for (const k in this.S)
      /^(vent|feuil|riv|cascade|grond|ressac)/.test(k) && !bes.includes(k) && this.S[k] && delete this.S[k];
    this.demander(bes);
    // grillons du lieu : quelques individus réguliers (période, hauteur, côté)
    this.cricris = [];
    const nb = Math.round(5 * (p.gril || 0));
    for (let i = 0; i < nb; i++)
      this.cricris.push({
        per: 0.55 + Math.random() * 0.45,
        f: 4100 + Math.random() * 900,
        pan: Math.random() * 1.6 - 0.8,
        v: 0.4 + Math.random() * 0.6,
        n: 0,
      });
  },
  // voile de l'ambiance : brume, neige, ou les murs de la cabane
  voileF() {
    const m = this.meteo;
    return this.dedans ? 700 : m === "neige" ? 1900 : m === "brume" ? 3200 : 9000;
  },
  // niveau de la musique par lieu : musique + ambiance s'entendent pareil d'un lieu à l'autre
  NV: { zeni: 1.41, volcan: 1.41, automne: 1.26, fjord: 1.1, etang: 0.84, montagne: 0.84 },
  // volumes des trois voies selon les réglages et l'état
  gains() {
    const L = this.L,
      pf = this.pf(),
      o = this.ouvert(),
      t = L.a.currentTime,
      vis = typeof document === "undefined" || !document.hidden || (typeof bgOn === "function" && bgOn()),
      amb = pf.sfx && vis && (o || this.on) ? (this.dedans && o ? 0.6 : 1) : 0,
      fx = pf.sfx && vis && o ? 1 : 0,
      mus = pf.music && vis && this.on ? 1 : 0,
      V = this.vol_;
    amb !== V.amb && L.amb.gain.setTargetAtTime(amb, t, V.amb < 0 ? 0.05 : 1.2);
    fx !== V.fx && L.fx.gain.setTargetAtTime(fx, t, 0.08);
    const nv = this.NV[this.lieu] || 1;
    (mus !== V.mus || nv !== this.nvl) && L.mus.gain.setTargetAtTime(mus * 0.9 * nv, t, mus ? 2 : 0.6);
    this.nvl = nv;
    this.vol_ = { amb, fx, mus };
    return this.vol_;
  },
  // ---------- briques ----------
  env(G, t, atk, pk, dur) {
    G.gain.setValueAtTime(0.0001, t);
    G.gain.linearRampToValueAtTime(pk, t + atk);
    G.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  },
  // sortie placée : côté (pan -1..1) et éloignement (0 = tout près, 1 = au loin : plus doux et plus sourd)
  place(to, pan, loin) {
    const a = this.L.a,
      lp = a.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 12000 * Math.pow(0.12, loin || 0);
    let n = lp;
    if (a.createStereoPanner) {
      const p = a.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan || 0));
      lp.connect(p);
      n = p;
    }
    n.connect(to);
    return lp;
  },
  osc(type, f0, f1, t, dur, vol, to, atk) {
    const a = this.L.a,
      o = a.createOscillator(),
      G = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    f1 && f1 !== f0 && o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.9);
    this.env(G, t, atk || 0.005, vol, dur);
    o.connect(G);
    G.connect(to);
    o.start(t);
    o.stop(t + dur + 0.05);
    return o;
  },
  // bruit filtré court (souffle, éclaboussure, crissement)
  souffle(b, type, f0, f1, q, t, dur, vol, to, atk) {
    const a = this.L.a,
      s = a.createBufferSource(),
      fl = a.createBiquadFilter(),
      G = a.createGain();
    s.buffer = this.L.NB[b];
    fl.type = type;
    fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t);
    f1 && f1 !== f0 && fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    this.env(G, t, atk || 0.004, vol, dur);
    s.connect(fl);
    fl.connect(G);
    G.connect(to);
    s.start(t, Math.random() * 1.3);
    s.stop(t + dur + 0.05);
    return fl;
  },
  // ---------- instruments (voie musique, ou effets pour les notes des rebonds) ----------
  piano(f, t, v, d, to) {
    const a = this.L.a,
      lp = a.createBiquadFilter(),
      G = a.createGain();
    d = d || 2.6;
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(Math.min(4000, f * 6), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(450, f * 1.8), t + 1.3);
    this.env(G, t, 0.008, v, d);
    lp.connect(G);
    G.connect(to || this.L.mus);
    [
      ["sine", 1, 1],
      ["triangle", 2, 0.25],
      ["sine", 3, 0.08],
    ].forEach((p) => {
      const o = a.createOscillator(),
        h = a.createGain();
      o.type = p[0];
      o.frequency.value = f * p[1];
      h.gain.value = p[2];
      o.connect(h);
      h.connect(lp);
      o.start(t);
      o.stop(t + d + 0.1);
    });
  },
  harpe(f, t, v, to) {
    to = to || this.L.mus;
    this.osc("triangle", f, 0, t, 2, v, to, 0.004);
    this.osc("sine", f * 2, 0, t, 0.9, v * 0.3, to, 0.003);
  },
  kalimba(f, t, v, to) {
    to = to || this.L.mus;
    this.osc("sine", f, 0, t, 1.4, v, to, 0.002);
    this.osc("sine", f * 5.4, 0, t, 0.12, v * 0.25, to, 0.001);
    this.osc("sine", f * 2, 0, t, 0.5, v * 0.12, to, 0.002);
  },
  cloche(f, t, v, to) {
    to = to || this.L.mus;
    [
      [1, 1, 4],
      [2.0, 0.3, 2.6],
      [2.76, 0.22, 1.8],
      [5.4, 0.08, 0.7],
    ].forEach((p) => this.osc("sine", f * p[0], 0, t, p[2], v * p[1], to, 0.003));
  },
  flute(f, t, v, d) {
    const a = this.L.a,
      o = a.createOscillator(),
      G = a.createGain(),
      lf = a.createOscillator(),
      lg = a.createGain();
    o.type = "sine";
    o.frequency.value = f;
    lf.frequency.value = 4.8;
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(f * 0.007, t + d * 0.5);
    lf.connect(lg);
    lg.connect(o.frequency);
    G.gain.setValueAtTime(0.0001, t);
    G.gain.linearRampToValueAtTime(v, t + 0.14);
    G.gain.setValueAtTime(v, t + d * 0.7);
    G.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(G);
    G.connect(this.L.mus);
    o.start(t);
    lf.start(t);
    o.stop(t + d + 0.05);
    lf.stop(t + d + 0.05);
    this.souffle(0, "bandpass", f * 2, 0, 3, t, 0.25, v * 0.15, this.L.mus, 0.05);
  },
  jouer(ins, f, t, v, d) {
    if (ins === "piano") this.piano(f, t, v, d);
    else if (ins === "harpe") this.harpe(f, t, v);
    else if (ins === "kalimba") this.kalimba(f, t, v * 1.1);
    else if (ins === "cloche") this.cloche(f, t, v * 0.7);
    else this.flute(f, t, v * 0.8, Math.max(0.8, d || 1.2));
  },
  // nappe : accord tenu, très doux
  nappe(acc, t, d, v) {
    const a = this.L.a,
      lp = a.createBiquadFilter(),
      G = a.createGain();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    G.gain.setValueAtTime(0.0001, t);
    G.gain.linearRampToValueAtTime(v, t + d * 0.35);
    G.gain.setValueAtTime(v, t + d * 0.6);
    G.gain.linearRampToValueAtTime(0.0001, t + d);
    lp.connect(G);
    G.connect(this.L.mus);
    acc.forEach((n, i) =>
      [-4, 4].forEach((dt) => {
        const o = a.createOscillator();
        o.type = i ? "sine" : "triangle";
        o.frequency.value = this.mf(n);
        o.detune.value = dt;
        o.connect(lp);
        o.start(t);
        o.stop(t + d + 0.1);
      }),
    );
  },
  // ---------- musique : nappe toutes les ~16 s, courtes phrases de temps en temps ----------
  musique(t, jour, nuit) {
    const p = this.prof(),
      m = p.mu,
      pt = this.PENT[m.mode],
      ry = m.ry * (1 + 0.5 * nuit),
      oct = nuit > 0.5 ? -12 : 0;
    if (!this.n.pad || this.n.pad < t) {
      const k = (this.k = ((this.k || 0) + 1) % 4),
        d = 16 * ry;
      this.nappe(
        this.PROG[m.mode][k].map((x) => m.ton - 12 + x + oct),
        Math.max(t, this.n.pad || t),
        d + 4,
        0.012,
      );
      this.acc = this.PROG[m.mode][k];
      this.n.pad = Math.max(t, this.n.pad || t) + d;
    }
    if (!this.n.phr) this.n.phr = t + 3;
    if (this.n.phr < t) {
      // phrase : 3 à 6 notes qui se suivent dans la gamme, autour d'une note de l'accord
      const nb = 3 + Math.floor(this.hasard() * 4),
        ins = m.ins[this.hasard() < 0.7 ? 0 : 1];
      let i = 2 + Math.floor(this.hasard() * 4),
        tt = Math.max(t, this.n.phr);
      for (let k = 0; k < nb; k++) {
        const deg = pt[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5),
          d = (0.55 + this.hasard() * 0.7) * ry;
        this.jouer(ins, this.mf(m.ton + deg + oct), tt, 0.05 * (k === nb - 1 ? 0.8 : 1), d * 2.2);
        tt += d;
        i += this.hasard() < 0.65 ? (this.hasard() < 0.5 ? 1 : -1) : this.hasard() < 0.5 ? 2 : -2;
      }
      this.n.phr = tt + (6 + this.hasard() * 10) * ry;
    }
  },
  // ---------- créatures et bruits de la nature (voie ambiance) ----------
  siffle(t, f0, f1, d, v, to, type) {
    this.osc(type || "sine", f0, f1, t, d, v, to, Math.min(0.02, d * 0.3));
  },
  oiseau(sp, t, pan, loin) {
    const to = this.place(this.L.voile, pan, loin),
      r = () => this.hasard(),
      v = 0.022 * (1 - 0.6 * loin);
    if (sp === "merle") {
      // phrase flûtée variée
      let tt = t;
      const nb = 3 + Math.floor(r() * 5);
      for (let i = 0; i < nb; i++) {
        const f = 1500 + r() * 1300,
          d = 0.08 + r() * 0.2;
        this.siffle(tt, f, f * (0.85 + r() * 0.35), d, v, to);
        tt += d + 0.03 + r() * 0.08;
      }
      this.siffle(tt, 3200 + r() * 1500, 2400, 0.12, v * 0.5, to);
    } else if (sp === "mesange") {
      // « ti-tu ti-tu ti-tu »
      const n = 3 + Math.floor(r() * 3),
        h = 3900 + r() * 500;
      for (let i = 0; i < n; i++) {
        this.siffle(t + i * 0.32, h, h * 0.98, 0.09, v * 0.8, to);
        this.siffle(t + i * 0.32 + 0.14, h * 0.7, h * 0.68, 0.1, v * 0.8, to);
      }
    } else if (sp === "rousserolle") {
      // bavardage rapide dans les roseaux
      const n = 10 + Math.floor(r() * 12);
      for (let i = 0; i < n; i++) {
        const f = 2400 + r() * 2200;
        this.siffle(t + i * 0.07, f, f * (0.8 + r() * 0.4), 0.045, v * 0.55, to, i % 3 ? "sine" : "triangle");
      }
    } else if (sp === "rougegorge") {
      // notes fines et aiguës qui ruissellent
      let tt = t;
      for (let i = 0; i < 5 + r() * 5; i++) {
        const f = 3000 + r() * 3800,
          d = 0.05 + r() * 0.12;
        this.siffle(tt, f, f * (0.75 + r() * 0.5), d, v * 0.6, to);
        tt += d + 0.02 + r() * 0.05;
      }
    } else if (sp === "chocard" || sp === "sterne") {
      // « tchiou » sifflé (chocard) ou « kirr » plus court (sterne)
      const s = sp === "sterne",
        n = 1 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++)
        this.siffle(
          t + i * (s ? 0.25 : 0.45),
          s ? 3300 : 2600,
          s ? 2900 : 1800,
          s ? 0.11 : 0.24,
          v * 0.7,
          to,
          s ? "triangle" : "sine",
        );
    } else if (sp === "pipit") {
      // série qui accélère
      let tt = t,
        g = 0.2;
      for (let i = 0; i < 9; i++) {
        this.siffle(tt, 4200 - i * 60, 3900 - i * 60, 0.05, v * 0.5, to);
        tt += g;
        g *= 0.82;
      }
    } else if (sp === "fauvette") {
      let tt = t;
      for (let i = 0; i < 12; i++) {
        const f = 2800 + r() * 2600;
        this.siffle(tt, f, f * (0.7 + r() * 0.6), 0.04, v * 0.45, to, "triangle");
        tt += 0.05 + r() * 0.04;
      }
    } else if (sp === "mouette") {
      // cri lointain, doux
      const lp = this.L.a.createBiquadFilter();
      lp.type = "bandpass";
      lp.frequency.value = 1400;
      lp.Q.value = 1.5;
      lp.connect(to);
      for (let i = 0; i < 1 + Math.floor(r() * 3); i++) {
        const tt = t + i * 0.42;
        this.osc("triangle", 1050, 1500, tt, 0.16, v * 0.45, lp, 0.03);
        this.osc("triangle", 1500, 900, tt + 0.15, 0.22, v * 0.4, lp, 0.01);
      }
    } else if (sp === "tourterelle") {
      // roucoulement grave « hou-hou-hou »
      [0, 0.38, 0.7].forEach((dt, i) =>
        this.siffle(t + dt, 520, i === 1 ? 470 : 500, i === 1 ? 0.3 : 0.22, v * 0.9, to),
      );
    } else if (sp === "tropical") {
      // sifflements liquides qui montent et redescendent
      for (let i = 0; i < 2 + Math.floor(r() * 2); i++) {
        const tt = t + i * 0.5;
        this.siffle(tt, 1200 + r() * 300, 2400 + r() * 400, 0.18, v * 0.8, to);
        this.siffle(tt + 0.18, 2400, 1300, 0.22, v * 0.7, to);
      }
    }
  },
  grenouille(t, pan, loin) {
    // coassement : dents de scie pulsées, filtrées
    const a = this.L.a,
      to = this.place(this.L.voile, pan, loin),
      bp = a.createBiquadFilter(),
      am = a.createGain(),
      lfo = a.createOscillator(),
      lg = a.createGain(),
      n = 1 + Math.floor(this.hasard() * 3),
      f = 110 + this.hasard() * 80;
    bp.type = "bandpass";
    bp.frequency.value = 650 + this.hasard() * 500;
    bp.Q.value = 2.5;
    am.gain.value = 0.5;
    lfo.type = "square";
    lfo.frequency.value = 22 + this.hasard() * 10;
    lg.gain.value = 0.5;
    lfo.connect(lg);
    lg.connect(am.gain);
    bp.connect(am);
    am.connect(to);
    for (let i = 0; i < n; i++)
      this.osc("sawtooth", f, f * 0.94, t + i * 0.5, 0.32, 0.05 * (1 - 0.5 * loin), bp, 0.03);
    lfo.start(t);
    lfo.stop(t + n * 0.5 + 0.2);
  },
  grillon(c, t, v) {
    // trois impulsions rapides sur une seule note
    const a = this.L.a,
      o = a.createOscillator(),
      G = a.createGain(),
      to = this.place(this.L.voile, c.pan, 0.35);
    o.type = "sine";
    o.frequency.value = c.f;
    G.gain.setValueAtTime(0, t);
    for (let i = 0; i < 3; i++) {
      const u = t + i * 0.032;
      G.gain.setValueAtTime(0, u);
      G.gain.linearRampToValueAtTime(v, u + 0.006);
      G.gain.linearRampToValueAtTime(0, u + 0.02);
    }
    o.connect(G);
    G.connect(to);
    o.start(t);
    o.stop(t + 0.12);
  },
  chouette(t, pan) {
    const to = this.place(this.L.voile, pan, 0.6);
    this.siffle(t, 410, 380, 0.4, 0.035, to);
    [1.1, 1.35, 1.6].forEach((dt, i) => this.siffle(t + dt, 400 - i * 6, 370, 0.22, 0.03, to));
  },
  plongeon(t, pan) {
    // long cri qui monte et ondule, très loin, avec beaucoup d'écho
    const a = this.L.a,
      to = this.place(this.L.voile, pan, 0.55),
      o = a.createOscillator(),
      G = a.createGain(),
      lf = a.createOscillator(),
      lg = a.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(620, t);
    o.frequency.linearRampToValueAtTime(1020, t + 0.5);
    o.frequency.setValueAtTime(1020, t + 1.4);
    o.frequency.linearRampToValueAtTime(880, t + 2.3);
    lf.frequency.value = 6;
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(14, t + 1.2);
    lf.connect(lg);
    lg.connect(o.frequency);
    G.gain.setValueAtTime(0.0001, t);
    G.gain.linearRampToValueAtTime(0.03, t + 0.35);
    G.gain.setValueAtTime(0.03, t + 1.8);
    G.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    o.connect(G);
    G.connect(to);
    o.start(t);
    lf.start(t);
    o.stop(t + 2.7);
    lf.stop(t + 2.7);
  },
  chantGlace(t, pan) {
    // la glace qui chante : « piou » qui tombe vite, puis parfois un grondement sourd
    const to = this.place(this.L.voile, pan, 0.4),
      f = 2400 + this.hasard() * 1600;
    this.osc("sine", f, 180, t, 0.55, 0.03, to, 0.002);
    this.osc("sine", f * 1.5, 260, t, 0.35, 0.012, to, 0.002);
    this.hasard() < 0.25 && this.osc("sine", 70, 45, t + 0.3, 1.2, 0.05, to, 0.05);
  },
  clapot(t, v) {
    // une vaguelette contre la berge (avec les cailloux qui roulent sur une plage de galets)
    const to = this.place(this.L.voile, this.hasard() * 1.4 - 0.7, 0.1);
    this.jouerSon(
      this.variante("clapot" + (this.galets() ? "G" : ""), 6),
      t,
      to,
      v * 0.22,
      0.85 + 0.15 * this.hasard(),
    );
  },
  ressac(t, v) {
    const to = this.place(this.L.voile, this.hasard() * 0.8 - 0.4, 0.25);
    this.jouerSon(
      this.variante("ressac" + (this.galets() ? "G" : ""), 3),
      t,
      to,
      v,
      0.92 + 0.12 * this.hasard(),
    );
  },
  bulles(t, v, pan, loin) {
    // bulles de boue du lac volcanique, par petits groupes
    const to = this.place(this.L.voile, pan, loin || 0.5);
    for (let i = 0, n = 1 + Math.floor(this.hasard() * 3), u = t; i < n; i++, u += 0.15 + this.hasard() * 0.5)
      this.jouerSon(
        this.variante("blop", 5),
        u,
        to,
        v * (0.6 + 0.4 * this.hasard()),
        0.85 + 0.3 * this.hasard(),
      );
  },
  // ---------- sons naturels calculés (sons.js, dans un worker : rien ne fige la page) ----------
  variante(base, n) {
    return base + Math.floor(this.hasard() * n);
  },
  galets() {
    const L = typeof RC_LIEUX !== "undefined" ? RC_LIEUX.find((l) => l.cle === this.lieu) : null;
    return !!L && (L.plage === "gravier" || L.plage === "rochers");
  },
  // sons dont le lieu a besoin (les petits d'abord : ils servent aux événements)
  besoins() {
    const p = this.prof(),
      g = this.galets() ? "G" : "",
      l = [
        "splash0",
        "splash1",
        "splash2",
        "splash3",
        "splash4",
        "splash5",
        "plouf0",
        "plouf1",
        "plouf2",
        "swish0",
        "swish1",
        // Empilement : pierre sur pierre, galets
        "toc0",
        "toc1",
        "toc2",
        "toc3",
        "grav0",
        "grav1",
        "grav2",
        // Cabane : planche, page du carnet
        "bois0",
        "bois1",
        "bois2",
        "page0",
        "page1",
        "page2",
      ];
    if (p.eau) for (let i = 0; i < 6; i++) l.push("clapot" + g + i);
    if (this.lieu === "lagune") l.push("sable0", "sable1", "sable2", "glisseSable");
    if (this.lieu === "givre") l.push("glisseGlace");
    if (this.lieu === "automne") l.push("froiss0", "froiss1", "froiss2");
    if (p.bulles) l.push("blop0", "blop1", "blop2", "blop3", "blop4", "vapeur");
    if (p.vent) l.push("vent");
    if (p.feuil) l.push("feuil");
    if (p.riv) l.push(p.casc ? "cascade" : "riv");
    if (p.grond) l.push("grond");
    if (p.ressac) for (let i = 0; i < 3; i++) l.push("ressac" + g + i);
    return l;
  },
  pret() {
    return this.besoins().every((n) => this.S[n]);
  },
  S: {}, // nom → AudioBuffer (0 = en cours de calcul)
  WK: null,
  attente: [],
  travailleur() {
    if (this.WK !== null) return this.WK;
    try {
      const src =
        '"use strict";const S=(' +
        RC_SONS.toString() +
        ")();onmessage=(e)=>{const n=e.data;try{const r=S.faire(n);postMessage({n,sr:r.sr,ch:r.ch},r.ch.map((c)=>c.buffer));}catch(x){postMessage({n,err:String((x&&x.message)||x)});}};";
      this.WK = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
      this.WK.onmessage = (e) => this.recu(e.data);
      this.WK.onerror = () => {
        // pas de worker : on calcule ici, un son à la fois
        this.WK = !1;
        for (const k in this.S) this.S[k] === 0 && (delete this.S[k], this.attente.unshift(k));
        this.enCours = 0;
        this.suite();
      };
    } catch (e) {
      this.WK = !1;
    }
    return this.WK;
  },
  recu(m) {
    if (!m.err && this.L && m.n in this.S) {
      const b = this.L.a.createBuffer(m.ch.length, m.ch[0].length, m.sr);
      m.ch.forEach((c, i) => b.getChannelData(i).set(c));
      this.S[m.n] = b;
    } else delete this.S[m.n];
    this.enCours = 0;
    this.suite();
  },
  demander(noms) {
    this.attente = this.attente.filter((n) => noms.includes(n));
    noms.forEach((n) => !(n in this.S) && !this.attente.includes(n) && this.attente.push(n));
    this.suite();
  },
  suite() {
    if (this.enCours || !this.attente.length || typeof RC_SONS !== "function") return;
    const n = this.attente.shift();
    if (n in this.S) return this.suite();
    this.S[n] = 0;
    this.enCours = 1;
    const w = this.synchrone ? null : this.travailleur();
    if (w) return w.postMessage(n);
    const f = () => {
      let r = null;
      try {
        r = (this.SN = this.SN || RC_SONS()).faire(n);
      } catch (e) {}
      this.recu(r ? { n, sr: r.sr, ch: r.ch } : { n, err: 1 });
    };
    this.synchrone ? f() : setTimeout(f, 40);
  },
  // joue un son calculé (rien s'il n'est pas encore prêt)
  jouerSon(nom, t, to, v, rate) {
    const b = this.S[nom];
    if (!b || !this.L) return 0;
    const a = this.L.a,
      s = a.createBufferSource(),
      G = a.createGain();
    s.buffer = b;
    s.playbackRate.value = rate || 1;
    G.gain.value = v;
    s.connect(G);
    G.connect(to);
    s.start(t);
    return 1;
  },
  // son de fond en boucle (clé k : vent, feuil, eau, grond)
  lit(nom, k, t) {
    const L = this.L,
      B = L.B[k];
    if (B && B.nom === nom) return B;
    const b = this.S[nom];
    if (!b) return null;
    const s = L.a.createBufferSource(),
      G = L.a.createGain();
    G.gain.value = 0;
    s.buffer = b;
    s.loop = !0;
    // vent et feuillage : même boucle de 16 s calée sur le même départ → les feuilles bruissent avec les rafales
    let off = Math.random() * b.duration;
    if (k === "vent" || k === "feuil") {
      L.t0v == null && (L.t0v = t - off);
      off = (((t - L.t0v) % b.duration) + b.duration) % b.duration;
    }
    s.connect(G);
    G.connect(L.voile);
    s.start(t, off);
    return (L.B[k] = { nom, s, G });
  },
  // ---------- boucle : programme l'ambiance et la musique ~0,5 s à l'avance ----------
  ambiance(t, V) {
    const L = this.L,
      p = this.prof(),
      e = this.soleil(),
      lis = (x0, x1, x) => {
        const u = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
        return u * u * (3 - 2 * u);
      },
      jour = lis(-3, 8, e),
      nuit = lis(-2, -9, e),
      choeur = Math.exp(-Math.pow((e - 2) / 6, 2)), // chœur de l'aube et du soir
      r = () => this.hasard(),
      dans = (k, moy) => {
        // prochain instant d'un son programmé (intervalle moyen moy s, irrégulier)
        if (!this.n[k] || this.n[k] < t - 2) this.n[k] = t + Math.random() * moy;
        if (this.n[k] > t + 0.5) return 0;
        const u = this.n[k];
        this.n[k] = u + moy * (0.35 + 1.3 * Math.random());
        return Math.max(u, t);
      };
    this.jn = [jour, nuit];
    if (V.amb) {
      // sons de fond : vent (rafales et sifflements), feuillage synchronisé, eau courante, grondement
      let volc = 0;
      try {
        volc = this.ouvert() && window.RICO && RICO.volcan ? RICO.volcan() : 0.12;
      } catch (e2) {}
      const veut = {
          vent: p.vent ? "vent" : null,
          feuil: p.feuil ? "feuil" : null,
          eau: p.riv ? (p.casc ? "cascade" : "riv") : null,
          grond: p.grond ? "grond" : null,
        },
        B = L.B;
      for (const k in veut) {
        if (B[k] && B[k].nom !== veut[k]) {
          B[k].G.gain.setTargetAtTime(0, t, 0.4);
          try {
            B[k].s.stop(t + 2.5);
          } catch (e3) {}
          delete B[k];
        }
        veut[k] && this.lit(veut[k], k, t);
      }
      if (!this.n.vent || this.n.vent < t) {
        // le vent du jour : un peu plus ou un peu moins fort, très lentement
        this.vent = Math.max(0.65, Math.min(1.15, this.vent + (r() - 0.5) * 0.2));
        this.n.vent = t + 4 + r() * 4;
      }
      const w = this.vent * (this.meteo === "neige" ? 1.2 : 1);
      B.vent && B.vent.G.gain.setTargetAtTime(0.2 * p.vent * w, t, 2);
      B.feuil &&
        B.feuil.G.gain.setTargetAtTime(0.09 * p.feuil * w * (this.meteo === "feuilles" ? 1.4 : 1), t, 2);
      B.eau && B.eau.G.gain.setTargetAtTime((p.casc ? 0.22 : 0.18) * p.riv, t, 1);
      B.grond && B.grond.G.gain.setTargetAtTime(p.grond * (0.13 + 0.55 * volc), t, 1.5);
      // sons programmés
      let u;
      p.eau && (u = dans("clapot", 1.6 / p.eau)) && this.clapot(u, p.eau * (0.7 + 0.5 * r()));
      p.ressac && (u = dans("ressac", 7)) && this.ressac(u, 0.6 * p.ressac * (0.7 + 0.3 * r()));
      p.bulles && (u = dans("bulles", 5)) && this.bulles(u, 0.12 * p.bulles * (0.5 + volc), r() * 1.6 - 0.8);
      p.glace && (u = dans("glace", 14 - 6 * nuit)) && this.chantGlace(u, r() * 1.6 - 0.8);
      const ois = (p.oiseaux || 0) * jour * (1 + 1.5 * choeur) * (this.meteo === "brume" ? 0.6 : 1);
      if (ois > 0.02 && (u = dans("ois", 5 / ois)))
        this.oiseau(p.esp[Math.floor(r() * p.esp.length)], u, r() * 1.8 - 0.9, 0.2 + r() * 0.7);
      const soir = Math.max(nuit, choeur * (e < 4 ? 1 : 0) * 0.6);
      p.gren &&
        soir > 0.1 &&
        (u = dans("gren", 4 / (p.gren * soir))) &&
        this.grenouille(u, r() * 1.6 - 0.8, 0.3 + r() * 0.5);
      p.chou && nuit > 0.4 && (u = dans("chou", 45 / p.chou)) && this.chouette(u, r() * 1.4 - 0.7);
      p.plon &&
        (choeur > 0.3 || nuit > 0.4) &&
        (u = dans("plon", 60 / p.plon)) &&
        this.plongeon(u, r() * 1.4 - 0.7);
      // grillons : chacun garde son rythme
      const gv = 0.012 * nuit;
      if (gv > 0.001)
        this.cricris.forEach((c) => {
          if (!c.n || c.n < t - 1) c.n = t + Math.random() * c.per;
          for (; c.n < t + 0.5; c.n += c.per * (0.97 + 0.06 * Math.random()))
            this.grillon(c, Math.max(t, c.n), gv * c.v);
        });
    }
    if (V.mus) this.musique(t, jour, nuit);
  },
  boucle() {
    clearTimeout(this.T);
    this.T = 0;
    const o = this.ouvert();
    if (!this.on && !o) {
      // jeu fermé et musique coupée : tout s'éteint doucement, la boucle s'arrête, puis le graphe est débranché
      // (plus aucun calcul audio pendant les autres jeux)
      if (this.L) {
        this.gains();
        clearTimeout(this.Tc);
        this.Tc = setTimeout(() => {
          if (this.L && !this.T && !this.L.coupe) {
            try {
              this.L.out.disconnect();
            } catch (e) {}
            this.L.coupe = 1;
          }
        }, 3000);
      }
      return;
    }
    !this.L && this.build();
    if (this.L) {
      if (this.L.coupe) {
        this.L.out.connect(mg);
        this.L.coupe = 0;
      }
      const V = this.gains();
      const t = this.L.a.currentTime + 0.05;
      if (this.L.a.state === "running")
        try {
          this.ambiance(t, V);
        } catch (e) {} // un son raté n'arrête pas toute la musique
    }
    this.T = setTimeout(() => this.boucle(), 180);
  },
  set(on) {
    on = !!on;
    if (on === this.on && this.T) return;
    this.on = on;
    this.boucle();
    typeof AC !== "undefined" && AC && typeof apply === "function" && apply();
  },
  vol(m) {
    this.L && this.gains();
  },
  // ---------- effets du jeu ----------
  // place un son sur la pierre (côté et distance vus de la caméra)
  ici(fort) {
    let pan = 0,
      loin = 0;
    try {
      const P = RICO.pierre(),
        c = RICO.cam,
        dx = P.p[0] - c.pos[0],
        dy = P.p[1] - c.pos[1],
        dz = P.p[2] - c.pos[2],
        d = Math.hypot(dx, dy, dz) || 1;
      pan = ((dx * c.m[0] + dy * c.m[1] + dz * c.m[2]) / d) * 0.9;
      loin = Math.min(1, Math.max(0, (d - 3) / 45));
    } catch (e) {}
    return { to: this.place(this.L.fx, pan, loin * 0.8), v: 1 - 0.65 * loin };
  },
  note(i, t, v, to) {
    // note de la gamme du lieu (rebond n°i : la mélodie monte)
    const m = this.prof().mu,
      pt = this.PENT[m.mode],
      j = Math.min(i, 11),
      deg = pt[j % 5] + 12 * Math.floor(j / 5);
    this.kalimba(this.mf(m.ton + 12 + deg), t, v, to);
  },
  evenement(nom, f) {
    !this.T && this.ouvert() && this.boucle();
    const L = this.L;
    if (!L || L.a.state !== "running" || !this.vol_.fx) return;
    f = Math.max(0, Math.min(1, +f || 0));
    const a = L.a,
      t = a.currentTime + 0.01,
      r = () => this.hasard();
    let reb = 0;
    try {
      reb = RICO.rebonds();
    } catch (e) {}
    if (nom === "lancer")
      return this.jouerSon(this.variante("swish", 2), t, L.fx, 0.035 + 0.05 * f, 0.9 + 0.1 * f);
    if (nom === "mode") return this.souffle(1, "bandpass", 700, 300, 0.8, t, 0.4, 0.02, L.fx, 0.1);
    if (nom === "eruption") {
      // le volcan s'éveille : souffle grave qui enfle, loin
      const fl = this.souffle(2, "lowpass", 60, 0, 0.8, t, 7, 0.14, this.place(L.fx, 0, 0.5), 2.5);
      fl.frequency.linearRampToValueAtTime(140, t + 3);
      return;
    }
    if (nom === "record") return [0, 2, 4, 5, 7].forEach((k, i) => this.note(k, t + i * 0.13, 0.05, L.fx));
    if (nom === "cible")
      return this.cloche(this.mf(this.prof().mu.ton + 24 + this.PENT[this.prof().mu.mode][2]), t, 0.04, L.fx);
    if (nom === "etoile")
      return [5, 7, 9].forEach((k, i) =>
        this.cloche(
          this.mf(this.prof().mu.ton + 12 + this.PENT[this.prof().mu.mode][k % 5] + 12 * Math.floor(k / 5)),
          t + i * 0.16,
          0.025,
          L.fx,
        ),
      );
    if (nom === "pierre")
      return [0, 1, 2, 3, 4, 5, 7].forEach((k, i) => this.note(k, t + i * 0.09, 0.04, L.fx));
    if (/^(prendre|poser|vacille|tombe|rendre)$/.test(nom)) return this.empile(nom, f, t);
    if (/^(cabane|etagere|reposer|poche|carnet|page|fenetre)$/.test(nom)) return this.cabane(nom, f, t);
    const { to, v } = this.ici(f);
    const note = (k, dt, g) => this.note(Math.max(0, reb - 1) + (k || 0), t + dt, g * v, to);
    let phase = "";
    try {
      phase = RICO.phase();
    } catch (e) {}
    if (nom === "rebond") {
      // « tsk » sur l'eau + petit choc + bulles et gouttelettes ; plus grave et plus franc quand il est fort
      this.jouerSon(
        this.variante("splash", 6),
        t,
        to,
        (0.12 + 0.22 * f) * v,
        0.85 + 0.4 * (1 - f) + 0.08 * r(),
      );
      this.note(Math.max(0, reb - 1), t + 0.02, 0.022 * (0.5 + 0.5 * v), to);
    } else if (nom === "plouf") {
      // la pierre coule : choc, « bloup » de la cavité qui se referme, bulles qui remontent
      this.jouerSon(this.variante("plouf", 3), t, to, 0.3 * v * (0.6 + 0.4 * f), 0.9 + 0.2 * r());
    } else if (nom === "vague") {
      this.jouerSon(this.variante("clapot" + (this.galets() ? "G" : ""), 6), t, to, 0.3 * v, 0.8);
      this.jouerSon(this.variante("splash", 6), t, to, 0.1 * v, 1.1);
      note(0, 0.05, 0.02);
    } else if (nom === "feuille") {
      this.jouerSon(this.variante("froiss", 3), t, to, 0.2 * v, 0.9 + 0.2 * r()) ||
        this.jouerSon(this.variante("splash", 6), t, to, 0.1 * v, 1.3);
      note(0, 0.03, 0.022);
    } else if (nom === "nenuphar") {
      // « pom » doux : la feuille ronde fait ressort
      this.osc("sine", 190, 290, t, 0.22, 0.07 * v, to, 0.004);
      this.jouerSon(this.variante("splash", 6), t, to, 0.08 * v, 1.25);
      note(2, 0.04, 0.025);
    } else if (nom === "souffle") {
      // jet de vapeur de la fumerolle, et la boue qui bouillonne
      this.jouerSon("vapeur", t, to, 0.2 * v, 0.9 + 0.2 * r());
      this.jouerSon(this.variante("blop", 5), t + 0.05, to, 0.15 * v, 1);
      note(0, 0.05, 0.02);
    } else if (nom === "sable") {
      // grains de sable : un crissement, ou la glissade qui s'éteint
      phase === "glisse"
        ? this.jouerSon("glisseSable", t, to, 0.25 * v, 0.9 + 0.2 * r())
        : this.jouerSon(this.variante("sable", 3), t, to, (0.12 + 0.2 * f) * v, 0.9 + 0.2 * r());
    } else if (nom === "glace") {
      // « tic » clair sur la glace ; en glissade, le frottement et la glace qui chante
      this.osc("sine", 2300, 2100, t, 0.05, 0.05 * v, to, 0.001);
      this.osc("sine", 3700, 3500, t, 0.04, 0.025 * v, to, 0.001);
      if (phase === "glisse") {
        this.jouerSon("glisseGlace", t, to, 0.18 * v, 0.95 + 0.1 * r());
        this.osc("sine", 2600, 300, t + 0.08, 0.45, 0.014 * v, to, 0.002);
      }
    } else if (nom === "pose") {
      this.osc("sine", 340, 220, t, 0.08, 0.04 * v, to, 0.002);
    }
  },
  // Empilement : sons près de la caméra (la pile est à un mètre), un peu à gauche ou à droite
  empile(nom, f, t) {
    const L = this.L,
      r = () => this.hasard(),
      to = this.place(L.fx, (r() - 0.5) * 0.3, 0),
      sol = this.galets() ? 1 : 0.6;
    let n = 0;
    try {
      n = RCEMP.n();
    } catch (e) {}
    if (nom === "prendre") {
      this.jouerSon(this.variante("grav", 3), t, to, 0.16 * sol * (0.5 + 0.5 * f), 0.9 + 0.2 * r());
    } else if (nom === "poser") {
      // « toc » de la pierre, et une note qui monte avec la pile
      this.jouerSon(this.variante("toc", 4), t, to, 0.22 + 0.2 * f, 0.92 + 0.16 * r());
      this.note(Math.max(0, n - 1), t + 0.03, 0.018 + 0.012 * f, to);
    } else if (nom === "vacille") {
      this.jouerSon(this.variante("toc", 4), t, to, 0.06 * f + 0.02, 1.15 + 0.2 * r());
    } else if (nom === "tombe") {
      this.jouerSon(this.variante("toc", 4), t, to, 0.12 + 0.18 * f, 0.7 + 0.15 * r());
      this.jouerSon(this.variante("grav", 3), t + 0.01, to, (0.1 + 0.15 * f) * sol, 0.85 + 0.2 * r());
    } else if (nom === "rendre") {
      this.jouerSon(this.variante("grav", 3), t, to, 0.12 * sol, 0.95 + 0.15 * r());
    }
  },
  // Cabane : sons de la pièce, tout près (pas de voile, un peu de réverbération)
  cabane(nom, f, t) {
    const L = this.L,
      r = () => this.hasard(),
      to = this.place(L.fx, (r() - 0.5) * 0.4, 0);
    if (nom === "cabane") {
      // la porte de bois qui se referme doucement
      this.jouerSon(this.variante("bois", 3), t, to, 0.16, 0.55 + 0.05 * r());
    } else if (nom === "etagere") {
      this.jouerSon(this.variante("bois", 3), t, to, 0.07 + 0.05 * f, 1.05 + 0.1 * r());
    } else if (nom === "reposer") {
      this.jouerSon(this.variante("bois", 3), t, to, 0.13 + 0.08 * f, 0.95 + 0.1 * r());
    } else if (nom === "poche") {
      // deux pierres qui se touchent dans la poche, étouffées par le tissu
      this.jouerSon(this.variante("toc", 4), t, to, 0.07, 0.8 + 0.1 * r());
      this.jouerSon(this.variante("toc", 4), t + 0.11, to, 0.04, 0.9 + 0.1 * r());
      this.osc("sine", 150, 95, t + 0.02, 0.18, 0.03, to, 0.01);
      this.note(4, t + 0.18, 0.016, to);
    } else if (nom === "carnet") {
      this.jouerSon(this.variante("page", 3), t, to, 0.16 * (0.6 + 0.4 * f), 0.8);
      this.osc("sine", 120, 85, t + 0.05, 0.2, 0.035 * (0.5 + 0.5 * f), to, 0.012);
    } else if (nom === "page") {
      this.jouerSon(this.variante("page", 3), t, to, 0.13, 0.95 + 0.1 * r());
    } else if (nom === "fenetre") {
      this.note(2, t, 0.02, to);
      this.note(4, t + 0.14, 0.016, to);
    }
  },
  ambianceLieu(lieu, mode, m) {
    const d = mode === "cabane";
    if (d !== !!this.dedans) {
      this.dedans = d;
      this.L && this.L.voile.frequency.setTargetAtTime(this.voileF(), this.L.a.currentTime, 0.4);
    }
    const k = lieu === "lac" ? "zeni" : this.P[lieu] ? lieu : "zeni",
      met = (m && m.meteo) || null;
    if (k !== this.lieu || met !== this.meteo) {
      this.lieu = k;
      this.meteo = met;
      this.decor();
    }
    !this.T && this.boucle();
  },
  stab: 1,
};
const RCA = {
  evenement(nom, force) {
    try {
      rcMu.evenement(nom, force);
    } catch (e) {}
  },
  ambiance(lieu, mode, meteo) {
    try {
      rcMu.ambianceLieu(lieu, mode, meteo);
    } catch (e) {}
  },
  stabilite(x) {
    rcMu.stab = Math.max(0, Math.min(1, +x || 0));
    rcMu.tVol = typeof performance !== "undefined" ? performance.now() : 0;
  },
};
function rcMus(on) {
  "object" == typeof rcMu && rcMu.set(on);
}
