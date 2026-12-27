/* Matchalot, monde 5, « La grotte bleue » : les trois musiques qui jouent dans ses 10 niveaux. Moteur : aqm.js, gestes.js.
   Couleur du monde : l'ocarina et le kalimba, ronds comme des gouttes, avec beaucoup de résonance ; les notes les plus hautes restent douces.
   La grotte est dedans : la trace de lumière laissée par la perle, le petit manchot frileux qui grelotte puis glisse sur le ventre, l'écho qui
   répond de l'autre côté des cristaux. Mélodies, accords et arrangements écrits pour Matchalot. */
(function (R, f) { typeof module === "object" && module.exports ? (require("./gestes.js"), f(require("./aqm.js"))) : f(R.AQM); })(typeof self !== "undefined" ? self : this, function (A_) {
  "use strict";
  const { lire, acc, ARC, partition, gestes, grille } = A_,
    partie = (D, m) => { let s = 0; while (s + 1 < D.length && m >= D[s + 1]) s++; return [s, m - D[s]]; };

  /* =====================================================================================================================
     1. « La trace de lumière » : mi bémol majeur, 128 à la noire. La lumière file d'un instrument à l'autre, de gauche à droite : on la suit, on
     la perd, on la retrouve. Des croches qui courent au kalimba, une mélodie qui s'élance. ================================================= */
  partition("trace", (() => {
    const K = acc({ Eb: "Eb2 / Eb3 G3 Bb3 Eb4", Gm: "G2 / D3 G3 Bb3 D4", Ab: "Ab2 / Eb3 Ab3 C4 Eb4", Bb: "Bb2 / F3 Bb3 D4 F4", Cm: "C3 / Eb3 G3 C4 Eb4", Fm: "F2 / F3 Ab3 C4 F4" }),
      A = "Eb Gm Ab Bb Cm Gm Ab Bb", A2 = "Eb Gm Ab Bb Cm Fm Bb Eb", B = "Ab Bb Gm Cm Ab Bb Eb Eb",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60, 68],
      G = grille(`Eb Ab Eb Bb ${A} ${A2} ${B} ${A} Cm Ab Eb Bb Cm Ab Fm Bb ${B} ${A2} ${B} Ab Bb Eb Eb`, K),
      T = lire("G4 Bb4 Eb5/2 F5 G5/3 | F5/2 D5 Bb4/3 r/2 | Ab4 C5 Eb5/2 G5 Ab5/3 | F5/2 G5 D5/3 r/2 | G4 C5 Eb5/3 D5 C5/2 | Bb4 D5 G5/3 F5 D5/2 | Eb5/2 C5 Ab4 C5/2 Eb5/2 | D5/3 F5/3 r/2"),
      T2 = lire("G4 Bb4 Eb5/2 F5 G5/3 | F5/2 D5 Bb4/3 r/2 | Ab4 C5 Eb5/2 G5 Ab5/3 | F5/2 G5 D5/3 r/2 | G4 C5 Eb5/3 D5 C5/2 | Ab4 C5 F5/3 Eb5 C5/2 | D5 F5 Ab5/2 G5 F5 D5/2 | Eb5/5 r/3"),
      N = lire("C5/2 Eb5/2 F5 Eb5 C5/2 | D5/5 F5/3 | G5/3 F5 D5/2 Bb4/2 | C5/5 Eb5/3 | Ab5/3 G5 Eb5/2 C5/2 | F5/5 D5/3 | G4/2 Bb4/2 Eb5 F5 G5/2 | Eb5/6 r/2"),
      Nb = lire("Ab4/8 | Bb4/4 F4/4 | G4/8 | G4/4 Eb4/4 | Ab4/4 C5/4 | Bb4/8 | G4/4 Eb4/4 | G4/6 r/2"),
      SEULE = lire("Eb5/6 G5/2 | C5/4 Eb5/4 | Bb4/4 G5/4 | F5/8 | G5/6 Eb5/2 | C5/4 Ab5/4 | F5/6 C5/2 | D5/4 Bb4/2 F5/2"),
      FIN = lire("C5 Eb5 Ab5/3 G5 Eb5/2 | F5/2 D5/2 Bb4/4 | Eb5/6 r/2 | r/8"),
      FILE = [[0, 2, 4, 1, 3, 5, 2, 4], [0, 3, 1, 4, 2, 5, 3, 4], [0, 2, 3, 5, 2, 4, 3, 1]];
    return {
      nom: "La trace de lumière", bpm: 128, clair: 1.3, t: 8, lilt: 0, mesures: 72, sections: S.slice(1), penta: [3, 5, 7, 10, 0], niveau: 1.67,
      accords: G,
      fond: (m) => { const [s, k] = partie(S, m); return s === 5 ? (k < 6 ? [0.9, 0.8] : [1, 0.85]) : [[0.8, 0.55], [0.75, 0.55], [0.9, 0.7], [1.15, 0.95], [0.85, 0.65], 0, [1.15, 0.95], [1.05, 0.8], [1.3, 1.05], [0.95, 0.7]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 9 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m),
          file = (f) => g.court("kalimba", 56, 78, FILE[(m + tour) % 3], 1.05 * f, { c: -0.2, large: 0.7, d: 2.2, acc: [3, 6] }),
          ondes = (f) => g.court("harpe", 55, 80, [0, null, 2, null, 4, null, 3, null], f, { large: 0.9, d: 4, acc: [4] }),
          /* la trace : huit petites notes qui traversent l'écran, trois instruments se la passent */
          trace = (i0, f, sens = m & 2 ? -1 : 1) => { const Z = g.Z(65, 79), I = ["kalimba", "vibra", "harpe"]; for (let q = 0; q < 8; q++) note(i0 + q * 0.5, I[Math.min(2, (q / 3) | 0)], Z[Math.min(q < 5 ? q : 8 - q, Z.length - 1)], f * (0.5 + 0.5 * Math.sin(((q + 1) / 9) * Math.PI)), 1.6, sens * (0.6 - 0.17 * q), "perles"); },
          basse = (f, vif = 1) => g.basse(vif > 1 ? [[0, "b", 0.88, 2.6], [3, "b", 0.6, 2.5], [6, "q", 0.68, 1.7]] : vif ? [[0, "b", 0.88, 3.6], [4, "q", 0.56, 1.7], [6, "b", 0.5, 1.6]] : [[0, "b", 0.85, 7]], f),
          /* deux toms à la mailloche, ronds comme la roche : trois, trois, deux */
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 12: "X..x..o.", 18: k & 1 ? "..o..ox." : "..o..o.x", 3: ".,..,..," } : plein ? { 12: "X..o..o.", 18: "..o..o.." } : { 12: "x..,....", 18: "......o." }, f);
        if (s === 0) { file(0.55); trace(k & 1 ? 4 : 2, 0.62, k & 1 ? -1 : 1); k > 1 && basse(0.8, 0); k > 1 && rythme(0.44, 0); }
        else if (s === 1) { file(0.46); basse(0.92); rythme(0.5, k > 3 ? 1 : 0); g.chant(T[k], impair ? "flute" : "ocarina", impair ? 0.84 : 0.86, { c: 0.05 }); [1, 3, 7].includes(k) && trace(4, 0.55); }
        else if (s === 2) { file(0.44); ondes(0.38); basse(1); rythme(0.56); g.chant(T2[k], impair ? "ocarina" : "flute", 0.88, { c: 0.05 }); g.chant(T2[k], "marimba", 0.55, { c: 0.35, g: "reponse" }); [1, 3, 7].includes(k) && trace(4, 0.55); }
        else if (s === 3) { file(0.42); ondes(0.4); basse(1.05, 2); rythme(0.6, 2); g.chant(N[k], "violons", 0.88, { c: -0.08, gl: -1 }); g.chant(N[k], impair ? "clarinette" : "ocarina", 0.48, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.54, { c: -0.32, g: "reponse", o: -12 }); k & 1 && trace(4, 0.46); }
        else if (s === 4) { file(0.46); basse(1); rythme(0.58); g.chant(T[k], impair ? "clarinette" : "marimba", impair ? 0.9 : 1.02, { c: 0.1 }); g.chant(T[k], "vibra", 0.4, { c: -0.35, g: "reponse" }); [1, 3, 7].includes(k) && trace(4, 0.55); }
        else if (s === 5) {
          /* on la perd : la grotte s'assombrit, il ne reste qu'un fil de lumière, puis elle repart */
          ondes(0.5); trace(k & 1 ? 4 : 0, 0.5); g.chant(SEULE[k], impair ? "violoncelles" : "ocarina", 0.78, { c: 0, o: impair ? -12 : 0, gl: -1 }); k > 3 && file(0.24 + 0.06 * (k - 4)); k > 3 && basse(0.7, k > 5 ? 1 : 0); k > 4 && rythme(0.36 + 0.06 * (k - 5), 0); k === 7 && g.perc({ 12: "....o...x...x.X.", 18: "......o...x.x.xX" }, 0.52);
        } else if (s === 6) { file(0.44); ondes(0.42); basse(1.06, 2); rythme(0.64, 2); g.chant(N[k], impair ? "flute" : "violons", 0.92, { c: 0.05 }); g.chant(N[k], impair ? "violons" : "flute", 0.6, { c: -0.18 }); g.chant(Nb[k], "clarinette", 0.5, { c: 0.35, g: "reponse" }); g.chant(Nb[k], "violoncelles", 0.48, { c: -0.35, g: "reponse", o: -12 }); k & 1 && trace(4, 0.46); }
        else if (s === 7) { file(0.46); ondes(0.4); basse(1.04); rythme(0.62); g.chant(T2[k], "flute", 0.9, { c: 0.1 }); g.chant(T2[k], "clarinette", 0.6, { c: -0.2, g: "reponse", o: -12 }); g.chant(T2[k], "marimba", 0.5, { c: 0.4, g: "reponse" }); [1, 3, 7].includes(k) && trace(4, 0.55); }
        else if (s === 8) { file(0.48); ondes(0.44); basse(1.12, 2); rythme(0.72, 2); g.chant(N[k], "violons", 0.94, { c: -0.08, gl: -1 }); g.chant(N[k], "ocarina", 0.6, { c: 0.18 }); g.chant(N[k], "marimba", 0.45, { c: 0.42, g: "reponse" }); g.chant(Nb[k], "violoncelles", 0.58, { c: -0.35, g: "reponse", o: -12 }); k & 1 && trace(4, 0.5); }
        else { file(0.46 - 0.05 * k); basse(0.88, k < 2 ? 1 : 0); k < 3 && rythme(0.46, k < 2 ? 1 : 0); g.chant(FIN[k], "ocarina", 0.82, { c: 0 }); k > 1 && trace(k === 2 ? 4 : 1, 0.5); }
      },
    };
  })());

  /* =====================================================================================================================
     2. « Le petit manchot frileux » : sol majeur, 116 à la noire, un peu balancé. Il grelotte (trois notes pareilles, serrées), puis zou, il
     glisse sur le ventre jusqu'en bas (la harpe descend, l'ocarina file). Au milieu, il se réchauffe contre les violoncelles. =============== */
  partition("manchot", (() => {
    const K = acc({ G: "G2 / G3 B3 D4 G4", Em: "E2 / G3 B3 E4 G4", Am: "A2 / E3 A3 C4 E4", D7: "D2 / F#3 A3 C4 F#4", C: "C3 / E3 G3 C4 E4", B7: "B2 / F#3 A3 D#4 F#4", A7: "A2 / G3 A3 C#4 E4" }),
      A = "G Em Am D7 G B7 Am D7", A2 = "G Em Am D7 C D7 G G", B = "C G Am Em C G A7 D7",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60],
      G = grille(`G Em Am D7 ${A} ${A2} ${B} ${A2} Em C G D7 Em C Am D7 ${B} ${A2} C D7 G G`, K),
      T = lire("D5 D5 D5 r E5 D5 B4 r | B4 B4 B4 r E5/2 G5/2 | E5 E5 E5 r D5 C5 A4 r | C5/2 A4/2 F#5/2 r/2 | D5 D5 D5 r G5 D5 B4 r | F#5 F#5 F#5 r D#5/2 B4/2 | E5 C5 A4 C5 E5/2 C5/2 | A4/2 F#4/2 D5/2 r/2"),
      T2 = lire("D5 D5 D5 r E5 D5 B4 r | B4 B4 B4 r E5/2 G5/2 | E5 E5 E5 r D5 C5 A4 r | C5/2 A4/2 F#5/2 r/2 | E5/2 G5/2 E5 D5 C5/2 | A4 C5 F#5 D5 C5 A4 F#4 A4 | G4/2 B4/2 D5/2 G5/2 | G4/3 r/5"),
      N = lire("G5/3 E5 D5 C5/3 | B4/3 D5 B4 G4/3 | C5/3 E5 C5 A4/3 | B4/3 E5 F#5 G5/3 | E5/3 G5 E5 C5/3 | D5/3 G5 D5 B4/3 | G5/3 E5 C#5 E5/3 | D5/3 F#5/3 A5/2"),
      Nb = lire("E4/4 G4/4 | G4/4 D4/4 | A4/4 E4/4 | G4/4 B4/4 | E4/4 G4/4 | B4/4 D4/4 | C#5/4 A4/4 | A4/4 F#4/4"),
      CHAUD = lire("B4/4 E5/4 | E5/4 G5/4 | D5/4 B4/4 | A4/6 F#4/2 | B4/4 G5/4 | E5/6 D5/2 | C5/4 E5/4 | D5/4 F#5/2 A5/2"),
      FIN = lire("E5/2 G5/2 E5 D5 C5/2 | A4 C5 F#5 D5 C5 A4 F#4 A4 | G4/2 B4/2 D5/2 G5/2 | r/8");
    return {
      nom: "Le petit manchot frileux", bpm: 116, clair: 1.3, t: 8, lilt: 0.1, mesures: 64, sections: S.slice(1), penta: [7, 9, 11, 2, 4], niveau: 1.95,
      accords: G,
      fond: (m) => { const [s] = partie(S, m); return [[0.6, 0.45], [0.6, 0.5], [0.75, 0.6], [1.1, 0.9], [0.75, 0.6], [1.05, 1], [1.2, 1], [0.95, 0.75], [0.75, 0.55]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 8 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m),
          pas = (f) => g.gratte("pizz", 59, 74, 3, [[2, 0.8], [6, 0.8], [7, 0.4]], 0.8 * f, { c: -0.32, e: 0.03, sens: 1 }),
          kal = (f) => g.court("kalimba", 55, 74, [0, null, 3, 2, null, 4, 3, null], 1.1 * f, { c: 0.32, d: 1.8, acc: [3, 5] }),
          bras = (f) => g.court("harpe", 53, 80, [0, 1, 2, 3, 4, 3, 2, 1], f, { large: 0.8, d: 3 }),
          basse = (f) => g.basse([[0, "b", 0.9, 1.8], [3, "q", 0.45, 0.8], [4, "q", 0.72, 1.6], ...(k & 1 ? [[7, "b", 0.4, 0.8]] : [])], f),
          /* zou : la harpe dévale, l'ocarina file, une goutte tombe à l'arrivée */
          zou = (i0, f) => { const Z = g.Z(57, 81); for (let q = 0; q < 7; q++) { const x = Z[Z.length - 1 - q]; x && note(i0 + q * 0.34, "harpe", x, f * (0.9 - 0.06 * q), 2.2, 0.5 - 0.15 * q, "perles"); } note(i0 + 0.1, "ocarina", g.Z(67, 76)[0], 0.55 * f, 1.6, 0.25, "reponse", 11); goutte(i0 + 2.6, 0.62 * f, -0.4); },
          goutte = (i, f, c = 0.3) => note(i, "perc", 13, f, 1, c, "rythme", -7),
          /* il grelotte : la petite caisse claire, tout bas, au bout des trois notes ; un tambour rond marche dessous */
          rythme = (f, plein = 1) => { g.perc(plein > 1 ? { 14: "X...x.o.", 15: k & 1 ? "......o.....x.ox" : "......oo....x..." } : plein ? { 14: "X...o...", 15: "......oo....o..." } : { 14: "o...o..." }, f); plein && k & 1 && goutte(3, 0.7 * f, 0.4); },
          brrr = (f) => [0, 0.5, 1, 1.5, 2, 2.5].forEach((i, q) => note(i, "pizz", g.Z(64, 78)[1], f * (0.5 + 0.08 * q), 0.4, -0.4, "accomp"));
        if (s === 0) { pas(0.85); k & 1 || brrr(0.55); k > 1 && basse(0.8); k > 1 && rythme(0.46, 0); k & 1 && zou(4, 0.55); }
        else if (s === 1) { pas(0.85); basse(0.95); rythme(0.52, k > 3 ? 1 : 0); g.chant(T[k], impair ? "ocarina" : "clarinette", impair ? 0.86 : 0.98, { c: -0.05, court: 1 }); k > 3 && kal(0.4); k === 3 && zou(5, 0.5); }
        else if (s === 2) { pas(0.8); kal(0.46); basse(1); rythme(0.58); g.chant(T2[k], impair ? "marimba" : "ocarina", impair ? 1.02 : 0.9, { c: 0.05, court: 1 }); g.chant(T2[k], "clarinette", 0.5, { c: -0.3, g: "reponse", o: -12, court: 1 }); k === 3 && zou(5, 0.5); k === 7 && zou(3, 0.64); }
        else if (s === 3) { bras(0.44); kal(0.4); basse(1.04); rythme(0.62, 2); g.chant(N[k], "violons", 0.86, { c: -0.08, gl: 2, des: 3 }); g.chant(N[k], impair ? "flute" : "ocarina", 0.5, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.52, { c: -0.32, g: "reponse", o: -12 }); (k === 3 || k === 7) && zou(5, 0.46); }
        else if (s === 4) { pas(0.85); kal(0.46); basse(1.02); rythme(0.62); g.chant(T2[k], impair ? "clarinette" : "basson", impair ? 0.98 : 0.98, { c: -0.1, court: 1, o: impair ? 0 : -12 }); g.chant(T2[k], "marimba", 0.6, { c: 0.35, g: "reponse" }); k === 3 && zou(5, 0.5); k === 7 && zou(3, 0.64); }
        else if (s === 5) {
          /* il se réchauffe : tout devient doux, plus de frissons */
          bras(0.46); g.chant(CHAUD[k], "violoncelles", 0.76, { c: 0.05, o: -12, gl: -1 }); g.chant(CHAUD[k], impair ? "ocarina" : "clarinette", 0.4, { c: -0.2, g: "reponse" }); k > 2 && basse(0.6 + 0.06 * (k - 3)); k > 3 && kal(0.3 + 0.04 * (k - 4)); k > 4 && rythme(0.42 + 0.05 * (k - 5), 0); k === 7 && (brrr(0.6), g.perc({ 14: "........o...x.x.", 18: "..........o...xX" }, 0.52));
        } else if (s === 6) { bras(0.48); kal(0.42); basse(1.08); rythme(0.68, 2); g.chant(N[k], "violons", 0.9, { c: -0.1, gl: 2, des: 3 }); g.chant(N[k], impair ? "ocarina" : "flute", 0.62, { c: 0.18 }); g.chant(Nb[k], "violoncelles", 0.56, { c: -0.35, g: "reponse", o: -12 }); (k === 3 || k === 7) && zou(5, 0.5); }
        else if (s === 7) { pas(0.9); kal(0.5); basse(1.08); rythme(0.74, 2); g.chant(T2[k], "ocarina", 0.96, { c: 0.1, court: 1 }); g.chant(T2[k], "clarinette", 0.76, { c: -0.2, court: 1, o: -12, g: "reponse" }); g.chant(T2[k], "marimba", 0.52, { c: 0.4, g: "reponse" }); g.chant(T2[k], "violons", 0.3, { c: -0.35, g: "reponse", court: 1 }); k === 3 && zou(5, 0.5); k === 7 && zou(3, 0.66); }
        else { pas(0.82 - 0.05 * k); k < 3 && basse(0.9); k < 3 && rythme(0.5, k < 2 ? 1 : 0); g.chant(FIN[k], "clarinette", 0.9, { c: -0.05, court: 1 }); k === 3 && zou(1, 0.62); }
      },
    };
  })());

  /* =====================================================================================================================
     3. « L'écho des cristaux » : sol bémol majeur, 104 à la noire. Une phrase à gauche, les cristaux la rendent à droite, plus loin, puis encore
     plus loin. Dessous, l'eau coule sans s'arrêter (harpe et kalimba) et des gouttes rondes tombent. La plus large des trois. =============== */
  partition("echos", (() => {
    const K = acc({ Gb: "Gb2 / Db3 Gb3 Bb3 Db4", Em: "Eb2 / Eb3 Gb3 Bb3 Eb4", Cb: "B2 / Eb3 Gb3 B3 Eb4", Db: "Db2 / F3 Ab3 Db4 F4", Bm: "Bb2 / F3 Bb3 Db4 F4", Am: "Ab2 / Eb3 Ab3 B3 Eb4", Ds: "Db2 / Gb3 Ab3 Db4 Eb4" }),
      A = "Gb Gb Em Em Cb Cb Db Db Gb Gb Bm Bm Am Am Db Db", B = "Cb Db Bm Em Cb Db Gb Gb Cb Db Bm Em Am Ds Gb Gb",
      S = [0, 4, 20, 36, 44, 60],
      G = grille(`Gb Gb Cb Db ${A} ${B} Em Em Cb Cb Gb Gb Db Db ${B} Cb Db Gb Gb`, K),
      /* les appels ; l'écho est la même phrase, une mesure plus tard */
      APPEL = lire("Db5/2 Bb4/2 Gb5/4 | Bb4/2 Gb4/2 Eb5/4 | B4/2 Gb4/2 Eb5/3 Db5 | F5/2 Db5/2 Ab4/4 | Db5/2 Bb4/2 Gb5/4 | F5/2 Db5/2 Bb4/4 | B4/2 Eb5/2 Ab5/3 Gb5 | F5/3 Eb5/3 Db5/2"),
      N = lire("Eb5/2 Gb5/2 Ab5 Gb5 Eb5/2 | F5/3 Eb5 Db5/4 | Db5/2 F5/2 Gb5 F5 Db5/2 | Eb5/3 Db5 Bb4/4 | Eb5/2 Gb5/2 Ab5 Gb5 Eb5/2 | Ab4/2 Db5/2 F5/4 | Gb5/3 F5 Db5/4 | Bb4/6 r/2 | Eb5/2 Gb5/2 Ab5 Gb5 Eb5/2 | F5/3 Eb5 Db5/4 | Db5/2 F5/2 Gb5 F5 Db5/2 | Eb5/3 Db5 Bb4/4 | Eb5/2 B4/2 Ab4/2 B4/2 | Db5/3 Eb5 Ab4/4 | Gb4/2 Bb4/2 Db5/4 | Gb5/6 r/2"),
      Nb = lire("Gb4/4 B4/4 | Ab4/4 F4/4 | F4/8 | Gb4/4 Bb4/4 | Eb4/4 Gb4/4 | F4/4 Ab4/4 | Bb4/4 Gb4/4 | Db4/6 r/2 | Gb4/4 B4/4 | Ab4/4 F4/4 | F4/8 | Gb4/4 Bb4/4 | Ab4/4 Eb4/4 | Gb4/4 Ab4/4 | Bb4/4 Gb4/4 | Db4/6 r/2"),
      SEULE = lire("Gb5/6 Eb5/2 | Bb4/8 | Eb5/6 Gb5/2 | B4/8 | Db5/6 Gb5/2 | Bb4/8 | Ab4/4 Db5/4 | F5/6 r/2"),
      EAU = [[0, 2, 4, 3, 5, 4, 2, 3], [0, 3, 2, 4, 3, 5, 4, 2]];
    return {
      nom: "L’écho des cristaux", bpm: 104, clair: 1.25, t: 8, lilt: 0, mesures: 64, sections: S.slice(1), penta: [6, 8, 10, 1, 3], niveau: 1.88,
      accords: G,
      fond: (m) => { const [s] = partie(S, m); return [[0.9, 0.7], [0.95, 0.75], [1.15, 0.95], [1.05, 1], [1.35, 1.1], [1, 0.8]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 5 ? ARC[k & 7] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m), cote = k & 2 ? -1 : 1,
          eau = (f) => g.court("harpe", 54, 82, EAU[(m + tour) & 1], f, { large: 0.8, d: 3.6, acc: [4] }),
          perles = (f) => g.court("kalimba", 58, 75, [null, null, 2, null, null, 3, null, 1], 1.1 * f, { c: -0.35, d: 2.4 }),
          basse = (f, vif = 1) => g.basse(vif ? [[0, "b", 0.88, 3.7], [4, "q", 0.54, 1.8], [6, "b", 0.44, 1.7]] : [[0, "b", 0.85, 7]], f),
          /* une goutte ronde, son écho, l'écho de l'écho */
          goutte = (i, f, c) => [[0, 1, 0], [1.5, 0.55, -1], [3, 0.3, 1]].forEach(([d, v, p]) => i + d < 8 && note(i + d, "perc", 13, f * v, 1, p ? p * 0.5 : c, "rythme", -8)),
          rythme = (f, plein = 1) => { goutte(k & 1 ? 2 : 1, 0.95 * f, 0.1); plein && g.perc(plein > 1 ? { 12: "X.....o.", 5: "....x..," } : { 12: "x.......", 5: "....o..." }, f); };
        if (s === 0) { eau(0.56); k & 1 && perles(0.5); k > 1 && basse(0.75, 0); rythme(0.5, 0); k === 1 && g.chant(APPEL[0], "vibra", 0.42, { c: -0.5, g: "perles" }); }
        else if (s === 1) {
          const L = APPEL[k >> 1], deux = k > 7; eau(0.48); perles(0.42); basse(0.88, k > 7); rythme(0.5, k > 7 ? 1 : 0);
          k & 1 ? (g.chant(L, impair ? "vibra" : "clarinette", 0.52, { c: -cote * 0.55, g: "reponse" }), g.chant(L, "kalimba", 0.42, { c: -cote * 0.3, g: "perles" })) : (g.chant(L, impair ? "flute" : "ocarina", 0.88, { c: cote * 0.3, gl: -1 }), deux && g.chant(L, "violons", 0.42, { c: cote * 0.1, g: "reponse" }));
        } else if (s === 2) { eau(0.48); perles(0.44); basse(1); rythme(0.58, k > 7 ? 2 : 1); g.chant(N[k], "violons", 0.86, { c: -0.06, gl: -1 }); g.chant(N[k], impair ? "clarinette" : "ocarina", k > 7 ? 0.6 : 0.42, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.54, { c: -0.32, g: "reponse", o: -12 }); }
        else if (s === 3) {
          /* le cœur de la grotte : un seul souffle, les gouttes, et la réponse des cristaux au carillon grave */
          eau(0.44); g.chant(SEULE[k], impair ? "violoncelles" : "ocarina", 0.8, { c: 0, o: impair ? -12 : 0, gl: -2 }); k & 1 && [0, 1, 2].forEach((q) => note(3 + q * 1.5, "carillon", g.Z(61, 72)[q % g.Z(61, 72).length], 0.4 - 0.08 * q, 4, 0.5 - 0.5 * q, "perles")); rythme(0.52, k > 4 ? 1 : 0); k > 3 && basse(0.7, k > 5); k > 4 && perles(0.4); k === 7 && g.perc({ 12: "........o...x.x.", 18: "..........o...xx" }, 0.46);
        } else if (s === 4) { eau(0.52); perles(0.5); basse(1.08); rythme(0.66, 2); g.chant(N[k], impair ? "violons" : "flute", 0.92, { c: 0.08 }); g.chant(N[k], impair ? "ocarina" : "violons", 0.62, { c: -0.15 }); k > 7 && g.chant(N[k], "vibra", 0.36, { c: 0.42, g: "reponse" }); g.chant(Nb[k], "clarinette", 0.46, { c: 0.35, g: "reponse" }); g.chant(Nb[k], "violoncelles", 0.52, { c: -0.35, g: "reponse", o: -12 }); }
        else { eau(0.48 - 0.05 * k); basse(0.82, k < 2); k < 3 && rythme(0.48, 0); const L = APPEL[0]; k === 0 && g.chant(APPEL[2], "ocarina", 0.8, { c: 0.2 }); k === 1 && g.chant(APPEL[3], "ocarina", 0.72, { c: 0.1 }); k === 2 && g.chant(L, "ocarina", 0.78, { c: 0.2 }); k === 3 && g.chant(L, "vibra", 0.4, { c: -0.5, g: "perles" }); }
      },
    };
  })());
});
