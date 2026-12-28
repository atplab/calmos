/* PORT-CALMOS, LA MUSIQUE (« La valse des cartons »), choisie par l'utilisateur le 27 déc. 2026.
   De vrais instruments enregistrés (demenage/valse.ogg, 0,9 Mo ; dans l'app Android, téléchargés une seule fois à l'adresse de leur contenu), joués par une partition écrite ici, qui suit les étapes du jeu.
   Un seul nom sort de ce fichier : MusiqueDuJeu. Branchée dans pont.js (CAL.musique) et commun.js (chante). Sons du domaine public (CC0) : docs/licences-musique-demenagement.md. */
const MusiqueDuJeu = (() => {
  /* ==================== LES SONS : [hauteur (note MIDI), début, durée] de chaque note dans instruments.ogg */
  const SONS = {"guitare": [[40.0, 0.05, 2.6], [43.09, 2.71, 2.6], [47.09, 5.37, 2.6], [50.05, 8.03, 2.6], [53.045, 10.69, 2.6], [56.09, 13.35, 2.4], [59.09, 15.81, 2.2], [62.075, 18.07, 2.4], [65.025, 20.53, 2.3]], "contrebasse": [[30.935, 22.89, 2.4], [33.86, 25.35, 2.0], [37.945, 27.41, 2.4], [40.975, 29.87, 1.7], [44.97, 31.63, 2.2]], "piano": [[47.99, 33.89, 2.8], [50.97, 36.75, 2.8], [53.94, 39.61, 2.8], [56.965, 42.47, 2.8], [59.995, 45.33, 2.8], [62.95, 48.19, 2.6], [65.975, 50.85, 2.6], [69.005, 53.51, 2.4], [71.985, 55.97, 2.4], [75.05, 58.43, 2.0], [78.01, 60.49, 1.7]], "clarinette": [[53.01, 62.25, 3.6], [58.005, 65.91, 3.6], [62.045, 69.57, 3.6], [65.005, 73.23, 3.6], [70.035, 76.89, 3.6], [70.02, 80.55, 3.6], [74.03, 84.21, 3.6], [74.025, 87.87, 3.6], [77.03, 91.53, 3.6]], "flute": [[59.955, 95.19, 3.6], [63.97, 98.85, 3.6], [68.985, 102.51, 3.6], [72.01, 106.17, 3.6], [72.02, 109.83, 3.6], [75.98, 113.49, 3.6], [75.98, 117.15, 3.6], [81.0, 120.81, 3.6]], "cor": [[49.99, 124.47, 4.4], [52.98, 128.93, 4.4], [56.93, 133.39, 4.4], [60.025, 137.85, 4.4]], "violoncelle": [[42.985, 142.31, 4.6], [47.0, 146.97, 4.6], [50.035, 151.6299, 4.6], [53.01, 156.2899, 4.6], [56.995, 160.9499, 4.6], [60.0, 165.6099, 4.6], [63.925, 170.2699, 4.6], [67.01, 174.9298, 4.6]], "altos": [[54.99, 179.5898, 4.6], [58.995, 184.2498, 4.6], [61.96, 188.9098, 4.6], [64.97, 193.5697, 4.6], [69.01, 198.2297, 4.6]]};

  /* ==================== LA PARTITION */
  /* La valse des cartons, 2e version. « nom:durée » en temps, r = silence, | = mesure.
     Un motif de quatre notes (sol si ré mi) qu'on retrouve partout, une basse qui descend pas à pas, un contrechant et une voix intérieure écrits.
     A = le thème, B = la réponse en mineur, R = respiration (seul un écho du motif), I = entrée.
     mel = la mélodie, contre = le contrechant, inter = la voix intérieure (altos), nu = la force de chaque mesure (la phrase monte, puis se pose). */
  const PARTITIONS = {
    valse: {
      titre: "La valse des cartons", bpm: 81, temps: 3,
      A: {
        ch: "G | G | Am7 | D7sus:2 D7:1 | Bm7 | Em | Am7 | D7 | G | G7/F | C/E | Cm6/Eb | G/D | Am7 D7:1 | G | G",
        mel: "G4:1 B4:1 D5:1 | E5:2 D5:1 | C5:2 B4:1 | A4:2 r:1 | B4:1 D5:1 F#5:1 | G5:2 F#5:1 | E5:2 C5:1 | D5:2 r:1 | G4:1 B4:1 D5:1 | E5:2 D5:1 | C5:1.5 D5:.5 E5:1 | G5:2 Eb5:1 | D5:2 B4:1 | C5:1 A4:1 F#4:1 | G4:3 | r:3",
        contre: "B3:3 | B3:3 | C4:2 E4:1 | C4:1 B3:1 A3:1 | D4:2 B3:1 | G3:2 B3:1 | C4:3 | C4:1 A3:1 F#3:1 | G3:2 B3:1 | B3:3 | C4:2 G3:1 | C4:2 A3:1 | B3:3 | E4:2 C4:1 | B3:3 | G3:3",
        inter: "D4:3 | E4:2 D4:1 | G4:3 | G4:2 F#4:1 | F#4:3 | E4:2 D4:1 | E4:3 | E4:2 D4:1 | D4:3 | D4:3 | E4:2 D4:1 | Eb4:3 | D4:3 | G4:2 F#4:1 | E4:1 D4:2 | D4:1 C4:1 B3:1",
        nu: [0.8, 0.86, 0.84, 0.79, 0.86, 0.95, 0.9, 0.8, 0.82, 0.88, 0.93, 1, 0.93, 0.87, 0.8, 0.76],
      },
      B: {
        ch: "Em | Em7/D | C | C | G/B | G/B | Am7 | D7 | Em | B7/D# | Em7/D | A7/C# | C | G/D | D7sus D7:1 | G",
        mel: "B4:2 E5:1 | D5:2 B4:1 | C5:2 G4:1 | E4:1 G4:1 C5:1 | B4:2 D5:1 | G4:3 | A4:1 B4:1 C5:1 | E5:1.5 D5:.5 A4:1 | B4:2 E5:1 | F#5:2 D#5:1 | E5:2 B4:1 | C#5:1 E5:1 G5:1 | G5:2 E5:1 | D5:2 B4:1 | C5:1 B4:1 A4:1 | G4:3",
        contre: "G3:3 | B3:3 | E4:3 | C4:3 | D4:3 | D4:1 E4:1 D4:1 | E4:2 D4:1 | F#4:3 | G4:3 | A4:2 F#4:1 | G4:3 | E4:3 | E4:3 | D4:3 | C4:3 | B3:3",
        inter: "E4:3 | G4:3 | G4:3 | G3:2 A3:1 | G4:3 | B3:3 | C4:3 | C4:3 | E4:2 D4:1 | B3:3 | E4:3 | G4:3 | C4:3 | B3:3 | G4:2 F#4:1 | E4:1 D4:2",
        nu: [0.8, 0.84, 0.82, 0.78, 0.84, 0.78, 0.84, 0.88, 0.84, 0.92, 0.92, 0.98, 1, 0.92, 0.84, 0.78],
      },
      R: {
        ch: "Cmaj7 | Cmaj7 | G/B | G/B | Am7 | Am7 | D7sus | D7",
        mel: "r:3 | r:3 | G4:1 B4:1 D5:1 | E5:3 | r:3 | r:3 | A4:1 C5:1 E5:1 | D5:3",
        contre: "E4:3 | G4:3 | D4:3 | B3:3 | C4:3 | E4:3 | D4:3 | C4:3",
        inter: "B3:3 | B3:2 C4:1 | G3:3 | D4:3 | G4:3 | G4:3 | G4:3 | F#4:3",
        nu: [0.72, 0.76, 0.76, 0.72, 0.74, 0.78, 0.78, 0.74],
      },
      I: { ch: "G | C/G", nu: [0.8, 0.84] },
      gamme: [7, 9, 11, 0, 2, 4, 6], tons: [-2, -2, -5, -2, 0],
    },
  };

  /* ==================== LE MOTEUR */
  /* Musique évolutive du déménagement : de courtes notes de vrais instruments (instruments.ogg), jouées par une partition écrite ici.
     Aucun son fabriqué : tout ce qu'on entend est une note enregistrée, un peu montée ou descendue (trois demi-tons au plus) et l'écho de la pièce.
     Elle avance mesure par mesure. Changer d'étape ne coupe rien : à la mesure suivante, les instruments entrent ou se taisent,
     et la mélodie change de main à la fin de son petit bout de phrase (4 mesures).

       Ce moteur ne connaît rien du jeu : c'est le branchement, à la fin du fichier, qui s'en occupe. */
  const NOMS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, ALT = { "#": 1, b: -1 };
  const QUAL = { "": [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], "7sus": [0, 5, 7, 10] };
  const lisNote = (s) => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); return NOMS[m[1]] + (ALT[m[2]] || 0) + 12 * (+m[3] + 1); };
  const lisAccord = (s) => {
    const [h, b] = s.split("/"), m = /^([A-G][#b]?)(.*)$/.exec(h), pc = (x) => (NOMS[x[0]] + (ALT[x[1]] || 0) + 12) % 12;
    return { r: pc(m[1]), iv: QUAL[m[2]], b: b ? pc(b) : pc(m[1]) };
  };
  const hasard = (g) => () => ((g = (g * 1664525 + 1013904223) >>> 0) / 4294967296);

  /* une section lue une fois pour toutes : accords, mélodie, contrechant et force, mesure par mesure */
  const lisVoix = (v, n) => (v ? v.split("|").map((x) => { let t = 0; return x.trim().split(/\s+/).map((y) => { const [k, d] = y.split(":"), o = { t, d: +d, m: k === "r" ? null : lisNote(k) }; t += +d; return o; }).filter((o) => o.m !== null); }) : Array.from({ length: n }, () => []));
  const lisSection = (S, temps) => {
    const ch = S.ch.split("|").map((x) => { const L = x.trim().split(/\s+/), ex = L.map((y) => +(y.split(":")[1] || 0)), reste = (temps - ex.reduce((a, b) => a + b, 0)) / Math.max(1, ex.filter((y) => !y).length);
      let t = 0; return L.map((y, i) => { const d = ex[i] || reste, a = { ...lisAccord(y.split(":")[0]), t, d }; t += d; return a; }); });
    return { ch, mel: lisVoix(S.mel, ch.length), contre: lisVoix(S.contre, ch.length), inter: lisVoix(S.inter, ch.length), nu: S.nu, n: ch.length };
  };

  /* qui joue quoi, à chaque étape. chant : qui tient la mélodie, un nom par phrase de 4 mesures (la flûte garde les phrases graves, la clarinette les sommets) ; inst : dans l'ordre d'entrée (un de plus par mesure) */
  const ETAPES_MUSIQUE = {
    bateau: { vit: 1, chant: { A: ["clarinette", "violoncelle"], B: ["clarinette"] }, inst: ["clarinette", "guitare", "violoncelle"] },
    bulles: { vit: 1.03, chant: { A: ["clarinette flute clarinette flute", "flute clarinette clarinette flute"], B: ["clarinette flute clarinette clarinette"] }, inst: ["clarinette", "piano", "contrebasse", "altos", "flute", "guitare"] },
    decoration: { vit: 0.93, chant: { A: ["violoncelle", "clarinette"], B: ["violoncelle"] }, inst: ["violoncelle", "altos", "clarinette", "cor", "piano", "contrebasse"] },
    village: { vit: 1.04, chant: { A: ["clarinette flute clarinette flute", "flute clarinette clarinette clarinette"], B: ["clarinette flute clarinette clarinette", "flute clarinette clarinette clarinette"] }, inst: ["clarinette", "flute", "contrebasse", "piano", "violoncelle", "cor", "altos", "guitare"] },
  };
  /* réglages du mélange : niveau (dB), place à gauche ou à droite, part d'écho, filtre des notes douces et fortes (Hz), entrée et sortie de la note (s) ; haut = dB retirés par demi-ton au-dessus du si bémol 4, là où l'oreille et les petits haut-parleurs grossissent tout */
  const MIXAGE = {
    guitare: { db: -3, pan: -0.34, large: 0.4, echo: 0.5, f: [1000, 2600], att: 0.016, rel: 0.4 },
    contrebasse: { db: 3, pan: 0.04, large: 0, echo: 0.12, f: [700, 1500], att: 0.012, rel: 0.14 },
    piano: { db: 3.8, pan: 0.3, large: 0.7, echo: 0.5, f: [1200, 3600], att: 0.007, rel: 0.4 },
    clarinette: { db: -0.8, haut: 0.3, vib: 5, pan: 0.14, large: 0.2, echo: 0.5, f: [2000, 5200], att: 0.08, rel: 0.16 },
    flute: { db: -4.4, haut: 0.4, pan: -0.14, large: 0.2, echo: 0.7, f: [1300, 2500], att: 0.17, rel: 0.24 },
    cor: { db: -2, pan: 0.36, large: 0.4, echo: 0.75, f: [700, 1700], att: 0.22, rel: 0.5 },
    violoncelle: { db: -0.8, pan: 0.06, large: 0.3, echo: 0.55, f: [1500, 4200], att: 0.16, rel: 0.3 },
    altos: { db: 0.2, pan: -0.3, large: 1.2, echo: 0.75, f: [1200, 2800], att: 0.4, rel: 0.7 },
  };
  const VOIX_MAX = 32;

  function Musique({ ctx, sortie, sons, tampon, partition = PARTITIONS.valse, graine = 7 }) {
    const P = partition, T = P.temps, SEC = Object.fromEntries(["I", "A", "B", "R"].map((k) => [k, lisSection(P[k], T)]));
    const lin = (d) => 10 ** (d / 20), borne = (x, a, b) => Math.min(b, Math.max(a, x));
    /* ---- la table de mélange */
    const maitre = ctx.createGain(), force = ctx.createGain(), bas = ctx.createGain(), garde = ctx.createDynamicsCompressor(), echo = ctx.createConvolver(), retour = ctx.createGain(), B = {};
    garde.threshold.value = -9; garde.ratio.value = 4; garde.knee.value = 6; garde.attack.value = 0.004; garde.release.value = 0.2;
    { /* l'écho d'une pièce en bois, calculé une fois (1,3 s) */
      const n = Math.round(ctx.sampleRate * 1.3), ir = ctx.createBuffer(2, n, ctx.sampleRate), r = hasard(4242);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate, k = 0.5 * Math.exp(-t * 1.2) + 0.06; y += k * ((r() * 2 - 1) - y); d[i] = t < 0.012 ? 0 : y * Math.exp(-t * 4.6) * Math.min(1, (t - 0.012) / 0.02); } }
      echo.buffer = ir; retour.gain.value = 1;
    }
    for (const [k, m] of Object.entries(MIXAGE)) {
      const g = ctx.createGain(), e = ctx.createGain(); g.gain.value = lin(m.db); e.gain.value = m.echo;
      g.connect(maitre); g.connect(e); e.connect(echo); B[k] = g;
    }
    echo.connect(retour); retour.connect(maitre); maitre.connect(force); force.connect(garde); force.gain.value = lin(6.9); garde.connect(bas); bas.connect(sortie); maitre.gain.value = 0;

    /* ---- une note : une des notes enregistrées les plus proches, à peine transposée. o.lie = liée à la précédente (pas de nouvelle attaque) */
    let voix = [], compte = 0, pic = 0,  dernier = {}, entendu = {};
    const note = (inst, t, m, d, v, o = {}) => {
      const Z = sons[inst], X = MIXAGE[inst], L = Z.map((q) => [Math.abs(q[0] - m), q]).sort((a, b) => a[0] - b[0]);
      /* deux fois la même note : on prend sa voisine si elle est assez proche, comme une autre corde */
      let z = L[0][1]; if (L[1] && L[1][0] <= 2.6 && dernier[inst] === z) z = L[1][1]; dernier[inst] = z; entendu[inst] = t;
      const tenu = X.att > 0.03, cadence = 2 ** ((m - z[0]) / 12), saute = o.lie ? Math.min(0.32, z[2] * 0.1) : 0, att = o.lie ? 0.075 : o.att || X.att, rel = o.rel || X.rel, reste = (z[2] - saute) / cadence - 0.02, long = Math.min(d + rel, reste), fin = Math.max(att + 0.01, Math.min(d, long - rel * 0.6));
      voix = voix.filter((q) => q.fin > t); if (voix.length >= VOIX_MAX) { const q = voix.reduce((a, b) => (a.v < b.v ? a : b)); if (q.v >= v) return; q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, 0.03); try { q.s.stop(t + 0.15); } catch {} voix.splice(voix.indexOf(q), 1); }
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = tampon; s.playbackRate.value = cadence;
      if (o.vie !== undefined && s.detune) { /* en centièmes de demi-ton : arrive d'un peu plus bas après un souffle, puis vibre à peine sur les notes longues */
        const n = Math.max(2, Math.ceil(Math.min(d, long) * 24)), c = new Float32Array(n), du = Math.min(d, long), bas_ = o.lie ? 0 : 9, amp = X.vib && d > 1.1 ? X.vib : 0, w = 2 * Math.PI * (4.6 + o.vie * 0.5);
        for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * du; c[i] = (o.vie - 0.5) * 5 - bas_ * Math.exp(-x / 0.05) + amp * borne((x - 0.55) / 0.7, 0, 1) * Math.sin(w * (x - 0.55)); }
        s.detune.setValueCurveAtTime(c, t, Math.max(0.02, du)); }
      f.type = "lowpass"; f.Q.value = 0.3; f.frequency.value = X.f[0] * (X.f[1] / X.f[0]) ** borne(v, 0, 1) * 2 ** ((m - 60) / 40);
      p.pan.value = borne(X.pan + (X.large * (m - 62)) / 24, -0.75, 0.75);   /* les graves à gauche, les aigus à droite, comme devant l'instrument */
      const a = v * v * lin(-(X.haut || 0) * Math.max(0, m - 70)); g.gain.setValueAtTime(0, t);
      if (tenu) { /* la note tenue s'ouvre, puis se pose : c'est ce qui la fait chanter */
        const c = d > 1 ? 0.78 : 0.92, haut = 0.38 + (o.vie || 0) * 0.16; g.gain.linearRampToValueAtTime(a * c, t + att); if (d > 1) { g.gain.linearRampToValueAtTime(a * 1.06, t + Math.max(att + 0.05, d * haut)); g.gain.linearRampToValueAtTime(a * 0.78, t + Math.max(att + 0.1, fin)); } else g.gain.linearRampToValueAtTime(a * 0.96, t + Math.max(att + 0.05, fin));
        g.gain.setTargetAtTime(0, t + Math.max(att + 0.1, fin), rel / 3);
      } else { g.gain.linearRampToValueAtTime(a, t + att); g.gain.setValueAtTime(a, t + fin); g.gain.setTargetAtTime(0, t + fin, rel / 3); }
      s.connect(f); f.connect(g); g.connect(p); p.connect(B[inst]); s.start(t, z[1] + saute, z[2] - saute); s.stop(t + long + rel * 0.7);
      s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); p.disconnect(); };
      voix.push({ fin: t + long, v, g, s }); pic = Math.max(pic, voix.length); compte++;
      if (joue.trace) joue.trace.push([inst, t, m, d, v]);
    };

    /* ---- la partition, mesure par mesure */
    const joue = { trace: null }; let R = hasard(graine);
    let etape = "bateau", chantEtape = "bateau", demande = "bateau", depuis = {}, vit = 1, tour = 0, plan = [], iPlan = 0, mes = 0, prochaine = 0, marche = false, minuteur = 0, chanteur = "clarinette", passage = false, journal = [];
    let posG = [55, 59, 62], posP = [57, 60, 64], posA = [67, 70], posC = [55], tenues = {}, finChant = {}, flotte = 0.012;
    /* un tour = environ deux minutes et demie ; la suite change : le ton, qui chante, un thème parfois laissé aux seuls accompagnateurs */
    const tourSuivant = () => {
      const ton = P.tons[tour % P.tons.length], suit = P.tons[(tour + 1) % P.tons.length], L = [];
      if (tour === 0) L.push({ s: "I", ton });
      L.push({ s: "A", ton, v: 0 }, { s: "A", ton, v: 1 }, { s: "B", ton, v: 0 }, { s: "R", ton });
      tour % 2 ? L.push({ s: "B", ton, v: 1 }, { s: "R", ton, suit }) : L.push({ s: "A", ton, v: 2 }, { s: "R", ton, suit });
      L.forEach((x) => (x.g = Math.floor(R() * 1e9), x.demi = x.s === "A" && x.v === 1 && tour % 3 === 2, x.orne = tour > 0 || x.v > 0)); tour++; return L;
    };
    /* n notes de l'accord, au plus près des précédentes, jamais collées */
    const pose = (a, avant, n, lo, hi) => {
      const iv = a.iv.length > 3 ? a.iv.filter((x) => x !== (a.b !== a.r ? (a.b - a.r + 12) % 12 : 7)) : a.iv, pcs = iv.map((x) => (a.r + x) % 12), O = [];
      for (const v of avant.slice(0, n)) { let best = null, c = 1e9; for (let q = lo; q <= hi; q++) { if (!pcs.includes(q % 12) || O.some((o) => Math.abs(o - q) < 3)) continue; const e = Math.abs(q - v) + Math.abs(q - (lo + hi) / 2) * 0.15 + (O.some((o) => (o - q) % 12 === 0) ? 5 : 0); if (e < c) c = e, best = q; } if (best !== null) O.push(best); }
      while (O.length < n && O.length) O.push(O[O.length - 1]);
      return O.sort((x, y) => x - y);
    };
    const grave = (pc, lo) => lo + ((pc - lo) % 12 + 12) % 12;

    const mesure = (t0) => {
      if (iPlan >= plan.length) { plan = tourSuivant(); iPlan = 0; mes = 0; }
      const X = plan[iPlan], S = SEC[X.s], fini = X.suit !== undefined && mes >= S.n - 2, r = hasard(X.g + mes * 7919); r();
      passage = demande !== etape;
      if (passage) { const av = ETAPES_MUSIQUE[etape].inst; etape = demande; let k = 0; for (const i of ETAPES_MUSIQUE[etape].inst) if (!av.includes(i)) depuis[i] = -Math.min(3, k++); }
      const E = ETAPES_MUSIQUE[etape], repos = X.s === "R" || X.s === "I", a4 = mes % 4 === 0;
      /* la mélodie change de main à la fin d'un petit bout de phrase, ou tout de suite si son instrument s'en va */
      if (a4 || !S.mel[mes].length || !E.inst.includes(chanteur)) chantEtape = etape;
      if (a4 || chantEtape !== mesure.ce) { const C = ETAPES_MUSIQUE[chantEtape].chant[X.s === "B" ? "B" : "A"]; const F = C[((X.v || 0) + (X.s === "R" ? 1 : 0) + (tour > 2 && tour % 2 ? 1 : 0)) % C.length].split(" "); chanteur = F[(mes >> 2) % F.length]; } mesure.ce = chantEtape;
      vit += borne(E.vit - vit, -0.018, 0.018);
      /* l'allure respire : un rien pressée au milieu de la phrase, retenue à la fin */
      const q8 = mes % 8, nu0 = S.nu, fort = nu0.indexOf(Math.max(...nu0)) === mes, noire = (60 / (P.bpm * vit * (X.s === "B" ? 0.975 : 1))) * (mes === S.n - 1 ? 1.11 : mes === S.n - 2 ? 1.035 : fort ? 1.05 : [1.02, 0.985, 0.975, 1.03, 0.99, 0.975, 1.01, 1.065][q8]) * (0.992 + 0.016 * r()), ton = X.ton, T_ = [0, 1.01 + 0.012 * r(), 2 + 0.012 * r()];
      const instant = (x) => { const k = Math.min(T - 1, Math.floor(x + 1e-6)); return t0 + (T_[k] + (x - k) * ((T_[k + 1] || T) - T_[k])) * noire; };
      let ch = S.ch[mes].map((a) => ({ ...a, r: (a.r + ton + 24) % 12, b: (a.b + ton + 24) % 12 }));
      if (fini && X.suit !== ton) { const d = (P.gamme[0] + X.suit + 7 + 24) % 12; ch = [{ t: 0, d: T, r: d, b: d, iv: mes === S.n - 1 ? QUAL[7] : QUAL["7sus"] }]; }
      ch = ch.map((a) => (a.iv.includes(11) ? { ...a, iv: a.iv.filter((x) => x !== 11) } : a));
      const nu = S.nu[mes] * (X.f || (X.f = 0.95 + 0.07 * hasard(X.g + 5)())), la = (i) => E.inst.includes(i) && !(depuis[i] < 0), entree = (i) => (depuis[i] === undefined ? 1 : [0.6, 0.72, 0.83, 0.92][depuis[i]] || 1);
      /* personne ne tombe pile ensemble : la contrebasse un rien devant, les sons tenus préparés avant le temps */
      const AVANT = { contrebasse: -0.012, altos: -0.05, cor: -0.03, guitare: 0.008, piano: 0.004 };
      flotte = borne(flotte + (r() - 0.5) * 0.022, -0.008, 0.034);
      const mets = (inst, x, m, d, v, jeu = 0.006, o) => la(inst) && note(inst, Math.max(ctx.currentTime, instant(x) + ((o && o.dec) || AVANT[inst] || 0) + (r() + r() - 1) * jeu), m, d * noire, borne(v * nu * entree(inst) * (mel.length ? 1 : 1.38) * (0.97 + 0.06 * r()), 0.05, 1), o);

      /* la mélodie, avec une petite note de passage de temps en temps quand elle revient */
      let mel = (X.demi && mes < 8) || (fini && X.suit !== ton) ? [] : S.mel[mes].map((n) => ({ ...n, m: n.m + ton }));
      const G = P.gamme.map((x) => (x + ton + 24) % 12), ici = (x) => mel.find((n) => n.t <= x + 1e-6 && n.t + n.d > x + 1e-6);
      if (X.orne && !repos && mel.length && mes % 4 !== 3 && r() < 0.35) { const i = mel.findIndex((n) => n.d >= 2), n = mel[i], s = i >= 0 && (mel[i + 1] || (S.mel[mes + 1] || []).map((q) => ({ ...q, m: q.m + ton }))[0]);
        if (s && Math.abs(s.m - n.m) > 2) { const sens = Math.sign(s.m - n.m); let q = s.m - sens; while (!G.includes(((q % 12) + 12) % 12)) q -= sens; if (q !== n.m) { n.d -= 0.5; mel.splice(i + 1, 0, { t: n.t + n.d, d: 0.5, m: q, doux: 1 }); } } }
      if (X.orne && !repos && mel.length === 3 && mel.every((n) => n.d === 1) && r() < 0.3) { mel[0].d = 1.5; mel[1].t = 1.5; mel[1].d = 0.5; mel[1].doux = 1; }
      /* une ligne chantée : les notes d'une même phrase se lient, le souffle revient au début de la suivante */
      const chante = (inst, L, dec, v, second) => { const moy = L.length ? L.reduce((a, n) => a + n.m, 0) / L.length : 0, ret = second ? 0.4 * flotte + (r() - 0.5) * 0.024 : flotte;
        L.forEach((n, i) => {
          const t = instant(n.t), lie = finChant[inst] && Math.abs(finChant[inst] - t) < 0.12 && mesure[inst] !== n.m, dernierS = !L[i + 1] && n.t + n.d < T - 0.4, souffle = dernierS || (!L[i + 1] && (S.mel[mes + 1] || [{}]).length === 0);
          /* le sommet se fait attendre, la fin de phrase s'efface, une note plus haute est un peu plus forte */
          const w = (1 + borne((n.m - moy) * 0.014, -0.07, 0.08)) * (souffle ? 0.9 : 1) * (!lie && !second ? 0.95 : 1) * (n.doux ? 0.88 : 1) * (0.965 + 0.07 * r());
          mets(inst, n.t, n.m + dec, n.d + (souffle ? -0.14 : inst === "violoncelle" ? -0.03 : 0.03), v * w, 0.005, { vie: r(), dec: ret + (fort && n.t === 0 && !second ? 0.028 : 0) + (!lie && !second ? 0.012 : 0), ...(lie ? { lie: 1, rel: 0.12 } : { rel: souffle ? 0.24 : 0.16 }) });
          finChant[inst] = n.t + n.d >= T - 1e-6 ? t0 + T * noire : instant(n.t + n.d); mesure[inst] = n.m; }); };
      const VC = { clarinette: [0, 0.68], flute: [0, 0.64], violoncelle: [-12, 0.7] }, chef = la(chanteur) ? chanteur : E.inst.find((i) => VC[i] && la(i)) || chanteur;
      const seul = etape === "bateau"; chante(chef, mel, VC[chef][0], VC[chef][1] * (repos ? 0.84 : seul ? 1.04 : 1));

      /* au village, une deuxième voix suit la mélodie juste dessous */
      if (etape === "village" && !repos && mel.length) { const deux = chef === "flute" ? "clarinette" : "flute", L = mel.filter((n) => !n.doux).map((n) => { const a = ch.reduce((p, q) => (q.t <= n.t + 1e-6 ? q : p)), C = []; for (let q = Math.max(deux === "flute" ? 59 : 51, n.m - 9); q <= n.m - 3; q++) if (a.iv.some((x) => (a.r + x) % 12 === ((q % 12) + 12) % 12)) C.push(q); return { ...n, m: C.length ? C.reduce((p, q) => (Math.abs(q - n.m + 5) < Math.abs(p - n.m + 5) ? q : p)) : null }; }).filter((n) => n.m); if (mes >= 8 || X.s === "B") chante(deux, L, 0, deux === "flute" ? 0.4 : 0.44); }
      /* le contrechant : le violoncelle répond sous la mélodie (altos quand c'est lui qui chante) */
      const ecrit = !(fini && X.suit !== ton), voixE = (V, lo) => (V[mes] || []).map((n) => ({ ...n, m: n.m + ton < lo ? n.m + ton + 12 : n.m + ton }));
      const repond = !ecrit || X.demi ? null : etape === "village" || (seul && !repos && (X.v > 0 || X.s === "B")) ? (chef !== "violoncelle" ? "violoncelle" : null) : etape === "decoration" || (etape === "bulles" && X.s === "B") ? (chef !== "clarinette" ? "clarinette" : chef !== "violoncelle" && etape === "decoration" ? "violoncelle" : null) : null;
      if (repond && la(repond)) chante(repond, voixE(S.contre, repond === "clarinette" ? 51 : 0), 0, { violoncelle: seul ? 0.42 : 0.52, clarinette: 0.42 }[repond], 1);
      /* aux bulles, clarinette et flûte se doublent à mi-voix : l'une chante, l'autre ne fait que la teinter */
      if (etape === "bulles" && !repos && mel.length && !(repond && la(repond)) && (chef === "flute" || mes >= 8)) chante(chef === "flute" ? "clarinette" : "flute", mel, 0, chef === "flute" ? 0.44 : 0.4, 1);
      /* la voix intérieure des altos bouge quand le reste se tient */
      if (la("altos") && ecrit && X.s !== "I") chante("altos", voixE(S.inter, 53), 0, etape === "bulles" ? 0.42 : etape === "decoration" ? 0.5 : 0.47, 1);

      const dec = VC[chef][0], suiv = (S.mel[mes + 1] || []).map((n) => ({ ...n, m: n.m + ton, t: n.t + T }));
      const ecritsIci = [...(repond && la(repond) ? voixE(S.contre, repond === "clarinette" ? 51 : 0) : []), ...(la("altos") && ecrit && X.s !== "I" ? voixE(S.inter, 53) : [])];
      const frotte = (m, x, d) => [...mel, ...suiv].some((n) => Math.min(n.t + n.d, x + d) - Math.max(n.t, x) > 0.2 && Math.abs(n.m + dec - m) === 1) || ecritsIci.some((n) => Math.min(n.t + n.d, x + d) - Math.max(n.t, x) > 0.2 && [1, 13].includes(Math.abs(n.m - m)));
      /* la guitare : loin derrière. Une basse et une ou deux notes, et souvent rien */
      if (la("guitare")) ch.forEach((a, i) => {
        posG = pose(a, posG, 3, 52, 64); const k = seul ? (X.s === "I" ? 1.5 : 1) : 0.74, un = (x, m, d, v) => { const n = ici(Math.min(T - 0.01, a.t + x)); if (x < a.d && !(n && Math.abs(n.m - m) < 3) && !frotte(m, a.t + x, 1)) mets("guitare", a.t + x, m, Math.min(d, a.d - x + 0.1), v * k, 0.01); };
        if (seul) { un(0, grave(a.b, 40), T, 0.5); if (i === 0 && a.d === T) { un(1, posG[0], 2, 0.36); if (mes % 4 !== 3) un(1.03, posG[2], 2, 0.33); if (repos || mes % 2) un(2, posG[1], 1, 0.3); } }
        else if (i === 0 && a.d === T && (repos ? mes % 2 === 0 : mes % 4 === 1)) { un(1, posG[0], 2, 0.4); un(1.04, posG[1], 2, 0.36); }
      });
      /* la contrebasse : une note ronde sur le premier temps */
      if (la("contrebasse") && !(etape === "decoration" && mes % 2) && X.s !== "I") ch.forEach((a) => { if (etape === "decoration" && a.t) return; mets("contrebasse", a.t, grave(a.b, 29), a.d * 0.95, etape === "decoration" ? 0.5 : 0.6, 0.004); });
      /* le piano : le balancement de la valse, étouffé ; quelques notes qui montent quand la mélodie respire */
      if (la("piano")) {
        ch.forEach((a, i) => { const col = a.iv.length === 3 && a.iv[1] === 4 && a.b === a.r && X.v > 0 ? { ...a, iv: [2, 4, 7] } : a; posP = pose(col, posP, 3, 53, 66); const fa = X.s === "B" ? 3 : Math.floor(hasard(X.g + (mes >> 2) * 31)() * 3), v = etape === "village" ? 0.4 : etape === "bulles" ? 0.42 : 0.38, un = (x, k, d) => { const m = posP[k], n = ici(a.t + x); if (x < a.d && !(n && Math.abs(n.m + dec - m) < 3) && !frotte(m, a.t + x, d)) mets("piano", a.t + x + k * 0.012, m, d, v * (k ? 0.93 : 1) * (x > 1.5 ? 0.88 : 1), 0.006); };
          if (a.d < T) { un(0, 0, a.d); un(0, 1, a.d); } else if (etape === "decoration") { un(0, 0, T); un(1, 2, 2); } else if (fa === 3) { un(1, 0, 2); un(1, 2, 2); } else { un(1, 0, 2); if (fa !== 1) un(1, 1, 2); if (mes % 4 !== 3) { if (fa !== 2) un(2, 1, 1); un(2, 2, 1); } } void i; });
        const vide = !mel.length ? (mes % 2 ? null : 1) : mel[mel.length - 1].t + mel[mel.length - 1].d < T - 0.5 ? mel[mel.length - 1].t + mel[mel.length - 1].d : null;
        if (vide !== null && etape !== "decoration" && X.s !== "I") { const a = ch[ch.length - 1], H = []; for (let q = 66; q <= 77; q++) if (a.iv.some((x) => (a.r + x) % 12 === q % 12) && !frotte(q, vide, 1.6)) H.push(q); for (let k = 0; k < Math.min(2, H.length); k++) mets("piano", vide + k * 0.5, H[Math.min(H.length - 1, k + (mes % 3 === 0 ? 1 : 0))], 1.6, 0.4 - 0.04 * k, 0.01); }
      }
      /* les sons tenus : altos et cor, deux ou trois voix qui bougent le moins possible */
      const tient = (inst, L, v) => ch.forEach((a) => L(a).forEach((m) => { const abs = instant(a.t), n = ici(a.t); if ((tenues[inst + m] || 0) > abs + 0.3 || (n && Math.abs(n.m + dec - m) < 2 && n.m + dec !== m) || frotte(m, a.t, a.d)) return;
        const sv = S.ch[mes + 1], deux = a.d === T && sv && sv.length === 1 && !fini && sv[0].iv.some((x) => x !== 11 && (sv[0].r + x + ton + 24) % 12 === m % 12) && !frotte(m, 0, 2 * T), d = deux ? 2 * T - 0.1 : a.d; mets(inst, a.t, m, d - 0.03, v, 0.01); tenues[inst + m] = abs + d * noire; }));
      if (la("altos") && (!ecrit || X.s === "I")) tient("altos", (a) => (posA = pose(a, posA, 2, 57, 67)), 0.38);
      if (la("cor") && (etape === "decoration" || !repos)) tient("cor", (a) => (posC = pose(a, posC, 1, 50, 60)), etape === "decoration" ? 0.42 : 0.4);

      for (const k in depuis) if (++depuis[k] > 4) delete depuis[k];
      journal.push({ t: t0, etape, sec: X.s, mes, chanteur: mel.length ? chef : "", inst: E.inst.filter((i) => la(i) && entendu[i] > t0 - 4 * T * noire) }); if (journal.length > 40) journal.shift();
      if (++mes >= S.n) { mes = 0; iPlan++; }
      return t0 + T * noire;
    };

    /* ---- l'horloge : la mesure suivante est écrite une demi-seconde avant son tour ; un jeu qui rame un instant ne la dérange pas */
    const AVANCE = 0.55;
    const tic = () => { if (!marche || ctx.state !== "running") return; const t = ctx.currentTime; if (prochaine < t + 0.02) prochaine = t + 0.06; let n = 0; while (prochaine < t + AVANCE && n++ < 4) prochaine = mesure(prochaine); };
    const glisse = (p, x, d) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(x, t, Math.max(0.01, d / 3)); };
    let niveau = 1;
    Object.assign(joue, {
      jouer(e) { if (e) demande = e; if (marche) return; marche = true; etape = chantEtape = demande; chanteur = ETAPES_MUSIQUE[etape].chant.A[0].split(" ")[0]; vit = ETAPES_MUSIQUE[etape].vit; prochaine = ctx.currentTime + 0.12; glisse(maitre.gain, 1, 0.1); clearInterval(minuteur); minuteur = setInterval(tic, 110); tic(); },
      /* change d'étape sans couper : entendu à la prochaine mesure */
      etape(e) { if (ETAPES_MUSIQUE[e]) demande = e; },
      /* s'éteint en douceur ; la partition garde sa place pour la prochaine fois */
      arreter(d = 1.2) { if (!marche) return; marche = false; clearInterval(minuteur); glisse(maitre.gain, 0, d); const L = voix; voix = []; setTimeout(() => L.forEach((q) => { try { q.s.stop(); } catch {} }), d * 1000 + 200); },
      /* pause nette (écran verrouillé, appli quittée) : le contexte s'arrête, donc rien ne se joue ni ne se calcule */
      pause() { clearInterval(minuteur); return ctx.suspend(); },
      async reprendre() { await ctx.resume(); if (marche) { clearInterval(minuteur); minuteur = setInterval(tic, 110); tic(); } },
      volume(v, d = 0.15) { niveau = v; glisse(bas.gain, v, d); },
      /* baissée pendant qu'un objet joue sa propre musique (gramophone, orgue) */
      baisser(oui) { glisse(bas.gain, niveau * (oui ? 0.12 : 1), oui ? 0.5 : 1.8); },
      etat() { const t = ctx.currentTime; let j = null; for (const x of journal) if (x.t <= t) j = x; return { marche, demande, ...(j || { etape: demande, inst: [] }), voix: voix.filter((q) => q.fin > t).length, pic, compte }; },
      /* rendu d'avance, pour les mesures : écrit toutes les mesures jusqu'à la seconde s ; L = [[seconde, étape], …] */
      ecrire(s, L) { marche = true; maitre.gain.value = 1; joue.trace = []; const D = [...L]; demande = etape = chantEtape = D[0][1]; chanteur = ETAPES_MUSIQUE[etape].chant.A[0].split(" ")[0]; vit = ETAPES_MUSIQUE[etape].vit; let t = 0.1; while (t < s) { while (D.length > 1 && D[1][0] <= t) { D.shift(); demande = D[0][1]; } t = mesure(t); } marche = false; return { trace: joue.trace, pic, compte, journal }; },
    });
    return joue;
  }

  /* ==================== LE BRANCHEMENT : ce que le jeu appelle */
  const EMPREINTE = "968a9e3b8598b9ad8753856ce93479a9c56a0e72d0ec8f036b4946544da18f3e"; // SHA-256 d'instruments.ogg

  /* écran du jeu (identifiant donné à ouvre()) → étape de la musique */
  const ECRANS = {
    regard: "bateau", bateau: "bateau",
    bulles: "bulles", canape: "bulles", cartons: "bulles", boutique: "bulles", file: "bulles",
    maison: "decoration", surprise: "decoration", zeni: "decoration",
    cite: "village", amis: "village", place: "village", personnaliser: "village",
  };

  /* télécharge une seule fois : dans le cache, sinon par le réseau, vérifié avant d'être gardé. Une ancienne version s'en va quand la nouvelle est là */
  const octets = async (adresse) => {
    let c = null, r = null;
    try { c = window.caches ? await caches.open("dg-musique-1") : null; r = c && (await c.match(adresse)); } catch (e) { c = null; }
    if (r) return r.arrayBuffer();
    const f = await fetch(adresse, { cache: "no-store", signal: window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(9e4) : undefined });
    if (!f.ok) throw Error("musique " + f.status);
    const ab = await f.arrayBuffer();
    if (window.crypto && crypto.subtle) { const d = new Uint8Array(await crypto.subtle.digest("SHA-256", ab)); if (Array.from(d, (x) => x.toString(16).padStart(2, "0")).join("") !== EMPREINTE) throw Error("musique abîmée"); }
    if (c) try { await c.put(adresse, new Response(ab.slice(0), { headers: { "Content-Type": "audio/ogg" } })); const u = new URL(adresse, location.href).href; for (const k of await c.keys()) if (k.url !== u) await c.delete(k); } catch (e) {}
    return ab;
  };

  /* o.adresse : où est instruments.ogg (ou une fonction qui la donne)
     o.audio() : [contexte, sortie] de Calmos, ou null s'il n'est pas prêt
     o.permis() : la musique est-elle allumée dans les réglages ?
     o.niveau() : de 0 à 1 (0,9 comme les musiques d'aquarium)
     o.taire(oui) : fait taire, ou rend, la musique habituelle de Calmos ; appelé seulement quand la valse joue vraiment
     o.octets(adresse) : facultatif, pour remplacer le téléchargement
     Rien ici ne lève d'erreur vers le jeu : sans fichier, sans réseau ou sans son, il se joue comme avant. */
  return (o) => {
    const LIBERE = 18e4; // les sons décodés (26 Mo) sont rendus 3 min après la sortie
    let ecran = null, etape = "village", M = null, C = null, tampon = null, charge = null, essai = 0, joue = false, objet = false, tu = false, finArret = 0, veille = 0, libere = 0;
    const essaie = (f, d) => { try { const x = f(); return x === undefined ? d : x; } catch (e) { return d; } };
    const taire = (oui) => { if (tu !== oui) { tu = oui; essaie(() => o.taire && o.taire(oui)); } };
    const niveau = () => Math.max(0, Math.min(1, essaie(() => (o.niveau ? o.niveau() : 0.9), 0.9)));
    const prepare = () => {
      if (tampon || charge || Date.now() < essai) return;
      charge = (async () => {
        const ab = await (o.octets || octets)(typeof o.adresse === "function" ? o.adresse() : o.adresse), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, d = new O(1, 1, 32000);
        tampon = await new Promise((ok, ko) => { const p = d.decodeAudioData(ab, ok, ko); p && p.then && p.then(ok, ko); });
      })().then(() => { charge = null; ecran === null ? range() : maj(); }, () => { charge = null; essai = Date.now() + 3e4; /* pas de réseau : nouvel essai dans 30 s, sans rien dire */ });
    };
    const range = () => { clearTimeout(libere); libere = setTimeout(() => { if (ecran === null) M = C = tampon = null; }, LIBERE); };
    /* un seul endroit décide si la valse joue : dans le jeu, page visible, musique allumée, sons prêts */
    const maj = () => {
      const veut = ecran !== null && !document.hidden && !!essaie(o.permis, true) && niveau() > 0;
      if (veut && !tampon) return void prepare();
      if (!veut) { if (joue) { joue = false; const d = document.hidden ? 0.25 : 0.8; M.arreter(d); finArret = Date.now() + d * 1000 + 250; } return taire(false); }
      if (joue) { if (C.state !== "running") essaie(() => { C.resume(); }); return M.etape(etape); }
      if (Date.now() < finArret) return void setTimeout(maj, finArret - Date.now() + 10);
      const A = essaie(o.audio, null); if (!A || !A[0]) return;
      if (!M || C !== A[0]) { C = A[0]; M = Musique({ ctx: C, sortie: A[1] || C.destination, sons: SONS, tampon }); }
      if (C.state !== "running") essaie(() => { const p = C.resume(); p && p.catch && p.catch(() => {}); });
      joue = true; taire(true); M.volume(0, 0.01); M.jouer(etape);
      setTimeout(() => { if (joue) M.volume(niveau(), 2.4), objet && M.baisser(true); }, 60); // elle entre en douceur
    };
    document.addEventListener("visibilitychange", () => ecran !== null && maj());
    addEventListener("pagehide", () => { if (joue) { joue = false; M.arreter(0.05); finArret = Date.now() + 300; } });
    let niv = -1;
    const api = {
      /* à chaque écran ouvert. La musique change d'elle-même à la mesure suivante (2 à 3 s), sans coupure */
      ecran(id) {
        clearTimeout(libere); ecran = id; etape = ECRANS[id] || etape;
        if (!veille) veille = setInterval(() => { const n = niveau(); if (joue && n !== niv && niv >= 0) { M.volume(n); objet && M.baisser(true); } niv = n; maj(); }, 700); // suit les réglages et un fichier arrivé plus tard
        maj();
      },
      /* le jeu se ferme */
      sortir() { ecran = null; objet = false; clearInterval(veille); veille = 0; maj(); range(); },
      /* un objet de la maison joue sa musique (gramophone, orgue, carillon, xylophone) : la valse s'efface, puis revient */
      objet(oui) { objet = !!oui; if (joue) M.baisser(objet); },
      /* pour les essais */
      etat: () => ({ ecran, etape, joue, pret: !!tampon, objet, tu, m: M && M.etat() }),
    };
    api.moteur = Musique; api.sons = SONS; api.ecrans = ECRANS; api.empreinte = EMPREINTE;
    return api;
  };
})();
