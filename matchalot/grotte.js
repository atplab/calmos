/* Matchalot, grotte (généré, sources dans games/matchalot/mondes/grotte/) */
MCL.mondes.grotte = function (self) {
/* Place de chaque dessin dans img/pieces.webp : [x, y, largeur, hauteur]. Une case = 180 px. Fait par outils/monter.js. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaAtlas = v; })(typeof self !== 'undefined' ? self : this, { case: 180, d: {"epongeb0":[0,0,416,416],"epongeb1":[418,0,416,416],"eponge0":[836,0,416,416],"eponge1":[1254,0,416,416],"narval":[0,418,416,416],"cloche":[418,418,416,416],"amphore":[836,418,416,416],"dauh":[1254,418,208,208],"dauv":[1464,418,208,208],"tor":[0,836,208,208],"glo":[210,836,208,208],"per":[420,836,208,208],"sfanion":[630,836,208,208],"soeuf":[840,836,208,208],"seclos":[1050,836,208,208],"petitm":[1260,836,208,208],"s":[1470,836,208,208],"c":[0,1046,208,208],"t":[210,1046,208,208],"p":[420,1046,208,208],"tortue":[630,1046,208,208],"lune2":[840,1046,208,208],"lune1":[1050,1046,208,208],"a":[1260,1046,208,208],"iclum":[1470,1046,208,208],"nacre1":[0,1256,208,208],"givre":[210,1256,208,208],"sable":[420,1256,208,208],"cristal0":[630,1256,208,208],"cristal1":[840,1256,208,208],"cristal2":[1050,1256,208,208],"cristal3":[1260,1256,208,208],"cristal4":[1470,1256,208,208],"glacon":[0,1466,208,208],"glaconav":[210,1466,208,208],"phoque":[420,1466,208,208],"pied":[630,1466,208,208],"lame":[840,1466,208,208],"tete0":[1050,1466,208,208],"tete1":[1260,1466,208,208],"ancre":[1470,1466,208,208],"vers0":[0,1676,208,208],"vers1":[210,1676,208,208],"vert0":[420,1676,208,208],"vert1":[630,1676,208,208],"verc0":[840,1676,208,208],"verc1":[1050,1676,208,208],"verp0":[1260,1676,208,208],"verp1":[1470,1676,208,208],"fleur00":[0,1886,208,208],"fleur01":[210,1886,208,208],"fleur02":[420,1886,208,208],"fleur10":[630,1886,208,208],"fleur11":[840,1886,208,208],"fleur12":[1050,1886,208,208],"fleur20":[1260,1886,208,208],"fleur21":[1470,1886,208,208],"fleur22":[0,2096,208,208],"fleur03":[210,2096,208,208],"fleur13":[420,2096,208,208],"fleur23":[630,2096,208,208],"mamanm":[840,2096,208,208],"duom":[1050,2096,416,208],"bulle":[1468,2096,208,208],"chemin":[0,2306,208,208],"bonhomme":[210,2306,208,208],"neige":[420,2306,208,208],"icaurore":[630,2306,208,208],"nacre2":[840,2306,208,208],"lampe00":[1050,2306,208,208],"lampe01":[1260,2306,208,208],"lampe02":[1470,2306,208,208],"lampe03":[0,2516,208,208],"lampe04":[210,2516,208,208],"maille0":[420,2516,208,208],"maille1":[630,2516,208,208],"maille2":[840,2516,208,208],"maille3":[1050,2516,208,208],"maille4":[1260,2516,208,208],"lampe1":[1470,2516,208,208],"dore0":[0,2726,208,208],"dore1":[210,2726,208,208],"dauseul":[420,2726,260,170]} });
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
/* LA GROTTE BLEUE, monde 5 de la première plongée : niveaux 78 à 97. Les 12 défis gardés par Naka le 27 déc. 2026 (a : leur ancien numéro), et 8 nouveaux gardés le même jour (« Oui les 42 »), un peu plus longs (« pour rajouter de la variété »).
   Trois gestes du monde : 78 le courant, 84 le petit narval, 97 la guirlande de cristaux. Les autres reviennent avec une autre forme et un petit changement. Le 97 est la finale : trois temps, et une guirlande géante à la fin.
   Signes et champs : GESTES.md. Coups et parties de départ : reglages.js (écrit par les outils). lieu : le rang du décor dans lieux.js.
   varie : { dessin : [plusieurs dessins] }, pour que deux voisins ne soient jamais pareils. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaMonde = v; })(typeof self !== 'undefined' ? self : this, {
  cle: 'grotte', titre: 'la grotte bleue', de: 'de la grotte bleue', premier: 78, flotte: 'petitm', fond: 0, partition: 'monde-5-grotte.js',
  fin: { titre: 'La grotte bleue est explorée !', mot: ['Au fond, une ouverture brille :', 'elle descend vers les abysses.'] },
  signes: { L: 'bouton gousse1' },
  musiques: {
    trace: ['kalimba', 'harpe', 'contrebasse', 'perc', 'vibra', 'ocarina', 'flute', 'marimba', 'violons', 'violoncelles', 'clarinette', 'cor'],
    manchot: ['pizz', 'harpe', 'perc', 'contrebasse', 'ocarina', 'kalimba', 'clarinette', 'violons', 'violoncelles', 'basson', 'marimba', 'flute', 'cor'],
    echos: ['harpe', 'perc', 'kalimba', 'contrebasse', 'ocarina', 'vibra', 'clarinette', 'violons', 'violoncelles', 'carillon', 'flute', 'cor'],
  },
  niveaux: [
    { nom: 'Le courant', geste: 'bebe', a: 44, lieu: 0, lecon: ['Aligne des pièces <b>sous</b> les bébés tortues : ils descendent !', 'Le courant <b>pousse les rangées claires</b> d’une case à chaque coup !'], musique: 'trace', sortes: 'sctp', suite: { v: 6, h: 8 }, texte: '8 tortues à ramener', buts: [{ t: 'bebe' }],
      v: ['..5_5..', '._____.', '_______', '_______', '_______', '_______', '._____.', '..___..', '._____.'],
      kv: [[3, 1], [5, -1]],
      h: ['_...5_5_...', '__._______.', '___________', '___________', '___________', '__._______.', '_...____...'],
      kh: [[2, 1], [4, -1]],
      difficile: { mot: 'Cette fois, le courant <b>change de sens</b> : un coup d’un côté, un coup de l’autre.', bascule: 1, suite: { v: 11, h: 14 }, texte: 'tortues à ramener' } },
    { nom: 'Les huîtres de lune', geste: 'huitre', a: 45, lieu: 1, rappel: 'Aligne des pièces <b>à côté</b> des huîtres : elles s’ouvrent en deux fois !', musique: 'echos', sortes: 'sctp', suite: { v: 10, h: 11 }, cercle: 1, dessins: { huitre1: 'lune1', huitre2: 'lune2' }, buts: [{ t: 'huitre' }],
      v: ['..___..', '.__O__.', '_O___O_', '_______', 'O_____O', '_______', '_O___O_', '.__O__.', '..___..'],
      h: ['..._____...', '.___O_O___.', '__O_____O__', '__O_____O__', '___________', '.___O_O___.', '..._____...'],
      difficile: { mot: 'Cette fois, <b>la marée berce les huîtres</b> : un coup sur deux, elles glissent d’une case.', bercent: 2, suite: { v: 15, h: 16 },
        v: ['..___..', '.__O__.', '_O___O_', '_______', 'O____O_', '_______', '_O___O_', '.__O__.', '..___..'] } },
    { nom: 'Le sillage de lumière', geste: 'nacre', a: 46, lieu: 2, rappel: 'Aligne des pièces <b>sur le chemin de lumière</b> : il s’efface sous elles !', musique: 'trace', sillage: 1, dessins: { icnacre: 'iclum' }, mots: ['case de lumière', 'cases de lumière'], buts: [{ t: 'nacre' }],
      v: ['.______', '_______', '_______', '____...', '_______', '_______', '...____', '_______', '______.'],
      nv: ['    111', '  111  ', '111    ', '11     ', ' 1111  ', '    111', '     11', '  1111 ', '111    '],
      h: ['.____...___', '______.____', '___________', '___________', '___________', '____.______', '___...____.'],
      nh: ['           ', '  111     1', ' 11 11   11', ' 1   11  1 ', '11    1 11 ', '1     111  ', '           '],
      difficile: { mot: 'Cette fois, <b>le givre retient des pièces</b> sur le chemin : aligne-les pour passer !', dessins: { icnacre: 'iclum', algue: 'givre' },
        nv: ['    111', '  11111', '1111   ', '111    ', '11111  ', '   1111', '    111', '  11111', '1111   '],
        nh: ['           ', ' 1111    11', '11 111  11 ', '1   11 111 ', '11   1111  ', '11     111 ', '           '],
        wv: ['', '   w w ', ' w w   ', ' w     ', '  w w  ', '     w ', '    w  ', '   w w ', ''],
        wh: ['', '  w     w ', ' w  w   w  ', '    w  w  ', '      w    ', '        w  ', ''] } },
    { nom: 'Les étoiles du plafond', geste: 'but', a: 47, lieu: 3, fete: ['nage', 'petitm', 'petitm'], rappel: 'Aligne des <b>étoiles</b> : le plafond en est plein !', musique: 'manchot', nb: { v: 32, h: 32 }, buts: [{ t: 'piece', k: 't', n: 32 }],
      v: ['..___..', '..___..', '_______', '_______', '._____.', '._____.', '_______', '__...__'],
      h: ['....___....', '....___....', '___________', '.._______..', '.._______..', '._________.', '.____.____.'],
      difficile: { mot: 'Cette fois, les pièces <b>tournent autour du trou</b>, d’une case à chaque coup.', autour: { v: [1, 3], h: [1, 1] }, nb: { v: 48, h: 50 },
        v: ['..___..', '_______', '_______', '_______', '__...__', '__...__', '__...__', '_______', '._____.'],
        h: ['.____.____.', '___________', '__...______', '__...______', '__...______', '___________', '.____.____.'] } },
    { nom: 'Les pièces givrées', geste: 'emmele', lieu: 12, rappel: 'Ces pièces sont prises dans le <b>givre</b> : aligne-les pour les libérer !', musique: 'echos', sortes: 'sctp', dessins: { algue: 'givre' }, mots: ['pièce à libérer', 'pièces à libérer'], buts: [{ t: 'verrou', k: 'w' }],
      v: ['__...__', '_______', '_______', '._____.', '._____.', '._____.', '_______', '_______', '__...__'],
      wv: ['       ', ' w w w ', '  www  ', ' w w w ', ' wwwww ', ' w w w ', '  www  ', ' w w w ', '       '],
      h: ['.____.____.', '___________', '___________', '___________', '___________', '___________', '.____.____.'],
      wh: [' w w   w w ', '  w w w w  ', ' ww www ww ', 'www w w www', ' ww www ww ', '  w w w w  ', ' w w   w w '],
      difficile: { mot: 'Cette fois, <b>le givre reprend une pièce</b> si tu l’oublies deux coups de suite.', rattrape: 2,
        wv: ['       ', ' wwwww ', ' ww ww ', '  www  ', ' ww ww ', '  www  ', 'www www', ' w w w ', '       '],
        wh: [' w w   w w ', ' w ww ww w ', 'www www www', 'ww wwwww ww', 'www www www', ' w ww ww w ', ' w w   w w '] } },
    { nom: 'Les deux éponges', geste: 'eponge', a: 48, lieu: 4, rappel: 'Aligne des pièces <b>à côté</b> des éponges : elles se gonflent, puis soufflent !', musique: 'echos', sortes: 'sctp', amie: 1, mailles: 17, buts: [{ t: 'eponge' }],
      v: ['._____.', '_______', '___Jj__', '___jj__', '.._____', '.._____', '_______', '__Jj___', '__jj___'],
      h: ['._________.', '___________', '__Jj___Jj__', '__jj___jj__', '___________', '____...____', '.___...___.'],
      difficile: { mot: 'Cette fois, du sable <b>entoure les éponges</b> : creuse pour les atteindre !',
        v: ['._____.', '__SSSS_', '__SJjS_', '__SjjS_', '.._SSS_', '..SSS__', '_SSSS__', '_SJjS__', '_SjjS__'],
        h: ['._________.', '_SSSS_SSSS_', '_SJjS_SJjS_', '_SjjS_SjjS_', '_SSSS_SSSS_', '____...____', '.___...___.'] } },
    { nom: 'Le petit narval', geste: 'perroquet', a: 49, lieu: 5, lecon: ['Aligne des pièces <b>à côté du petit narval</b> : sa corne casse un cristal !', 'Il va toujours au cristal <b>le plus proche</b> !'], musique: 'manchot', sortes: 'sctpa', varie: { roche0: ['cristal0', 'cristal1', 'cristal2', 'cristal3', 'cristal4'], roche1: ['cristal0', 'cristal1', 'cristal2', 'cristal3', 'cristal4'] }, dessins: { roche0: 'cristal0', roche1: 'cristal1' }, mots: ['cristal à casser', 'cristaux à casser'], fini: 'passage ouvert', buts: [{ t: 'roche' }],
      v: ['___.___', '_______', '_______', '__nx___', '__xx___', 'M_____M', 'MMM__MM', 'MMM_MMM', '.MMMMM.'],
      h: ['..__...__..', '.____.____.', '____nx_____', '____xx_____', 'M_________M', 'MMM_____MMM', '.MMM...MMM.'],
      difficile: { mot: 'Cette fois, il y a des <b>cristaux dorés</b>, plus solides : il leur faut deux coups de corne !', aussi: ['dore0', 'dore1'],
        v: ['___.___', '_______', '_______', '__nx___', '__xx___', 'M_____M', 'mMm_MmM', 'MMmMmMM', '.MmMmM.'],
        h: ['..__...__..', '.____.____.', '____nx_____', '____xx_____', 'Mm_______mM', 'MmMM___MMmM', '.MmM...MmM.'] } },
    { nom: 'Le phoque farceur', geste: 'clown', lieu: 13, fini: 'phoque trouvé', rappel: 'Il se cache toujours <b>tout en haut</b>, derrière la glace : joue par le dessous !', musique: 'manchot', sortes: 'sctp', dessins: { anem: 'glacon', anemav: 'glaconav', clown: 'phoque' }, nb: { v: 21, h: 17 }, buts: [{ t: 'clown', n: 16 }],
      v: ['..___..', '._____.', '_N_F_N_', '_______', '__N_N__', '_______', '_______', '_______', '_______'],
      h: ['..._____...', '.._______..', '._N__F__N_.', '___________', '___N___N___', '___________', '___________'],
      difficile: { mot: 'Cette fois, la glace est épaisse : <b>frappe deux fois</b> pour le trouver !', toque: 2, nb: { v: 13, h: 11 } } },
    { nom: 'Le puits de lumière', geste: 'tige', a: 50, lieu: 6, rappel: 'Aligne des pièces <b>à côté</b> des grandes algues : elles poussent vers la lumière !', musique: 'trace', sortes: 'sctp', lent: 1, puits: 1, buts: [{ t: 'tige' }],
      v: ['_.._.._', '__.____', '_______', '_______', '_______', '_______', '_______', '7_____7', '.__7__.'],
      h: ['.__.___.__.', '___________', '___________', '___________', '___________', '_7_______7_', '..__7_7__..'],
      difficile: { mot: 'Cette fois, une algue que tu oublies <b>se replie</b> d’une case. La pastille compte les coups.', oublie: 2 } },
    { nom: 'Le double courant', geste: 'bebe', lieu: 14, rappel: 'Deux rangées partent <b>du même côté</b> : elles emportent les bébés phoques !', musique: 'trace', sortes: 'sctp', suite: { v: 7, h: 8 }, buts: [{ t: 'bebe' }],
      v: ['..b_b..', '._____.', '._____.', '_______', '_______', '_______', '._____.', '._____.', '..___..'],
      kv: [[3, 1], [4, 1]],
      h: ['...b___b...', '._________.', '___________', '___________', '___________', '._________.', '..._____...'],
      kh: [[2, -1], [3, -1]],
      difficile: { mot: 'Cette fois, un bébé phoque qui ne descend pas <b>remonte respirer</b> d’une case.', remonte: 1, suite: { v: 8, h: 9 } } },
    { nom: 'La cloche de plongée', geste: 'objet', a: 51, lieu: 7, rappel: 'Aligne des pièces <b>à côté</b> du sable qui cache la vieille cloche !', musique: 'echos', sortes: 'sctpa', buts: [{ t: 'objet', k: 'cloche' }],
      v: ['_______', '_______', '_______', '._____.', '__SSS__', '_SSSSS_', '_SSSSS_', 'SSSSSSS', '.SSSSS.'],
      cv: ['.......', '.......', '.......', '.......', '..111..', '.11111.', '.11111.', '1111111', '.11111.'], ov: [3.5, 8.95, 4.9],
      h: ['____...____', '___________', '____SSS____', '___SSSSS___', '___SSSSS___', '__SSSSSSS__', '...SSSSS...'],
      ch: ['...........', '...........', '....111....', '...11111...', '...11111...', '..1111111..', '...11111...'], oh: [5.5, 6.95, 4.9],
      difficile: { mot: 'Cette fois, <b>trois trésors</b> dorment sous le sable : la cloche, une ancre et une amphore !', geste: 'tresor', mots: ['trésor caché', 'trésors cachés'], texte: '3 trésors cachés', fini: 'tout est retrouvé', buts: [{ t: 'tresor' }], ov: null, oh: null,
        v: ['_______', '_______', '_______', '_SSSSS_', 'SSSSSSS', 'SSSSSSS', 'SSSSSSS', 'SSSSSSS', '.SSSSS.'], cv: ['', '', '', '   111 ', '22 111 ', '22 111 ', '22     ', '   33  ', '   33  '],
        h: ['____...____', '___________', '__SSSSSSS__', 'SSSSSSSSSSS', 'SSSSSSSSSSS', 'SSSSSSSSSSS', '..SSSSSSS..'], ch: ['', '', '    111    ', '22  111    ', '22  111  33', '22       33', '           '],
        objets: { v: [['cloche', 4.5, 6, 2.7], ['ancre', 1, 7, 2.7], ['amphore', 4, 9, 1.9]], h: [['cloche', 5.5, 5, 2.7], ['ancre', 1, 6, 2.7], ['amphore', 10, 6, 1.9]] } } },
    { nom: 'Les vers à deux', geste: 'ver', lieu: 15, rappel: 'Ils vivent <b>par deux</b> : un seul alignement peut servir aux deux voisins !', musique: 'manchot', sortes: 'sctp', vers: 2, buts: [{ t: 'ver' }],
      v: ['..___..', '._____.', '_QQ_TT_', '_______', '._RR__.', '_______', '_PP_QQ_', '._____.', '..___..'],
      h: ['..__...__..', '.____.____.', '_QQ_____TT_', '___________', '_PP_____QQ_', '.____.____.', '..__...__..'],
      difficile: { mot: 'Cette fois, ils <b>changent d’envie</b> à chaque bouchée. Leur bulle te dit la suivante !', change: 1, devine: 1, vers: 3,
        v: ['..___..', '._____.', '_QQ_TT_', '_______', '._____.', '_______', '_PP_QQ_', '._____.', '..___..'] } },
    { nom: 'Les fleurs de cristal', geste: 'corail', a: 52, lieu: 8, rappel: 'Aligne des pièces <b>à côté</b> des boutons : ils fleurissent en deux fois !', musique: 'manchot', sortes: 'sctpa', dessins: Object.fromEntries([0, 1, 2].flatMap(a => [0, 1, 2].map(b => ['cor' + a + b, 'fleur' + a + b]))), mots: ['fleur à ouvrir', 'fleurs à ouvrir'], buts: [{ t: 'corail' }],
      v: ['.__.__.', 'C_____C', '___C___', 'C_____C', '._____.', 'C_____C', '___C___', 'C_____C', '.__.__.'],
      h: ['.____.____.', '_C___C___C_', '___________', '.C_______C.', '___________', '_C___C___C_', '.____.____.'],
      difficile: { mot: 'Cette fois, les fleurs s’ouvrent <b>en trois fois</b>.', fois: 3, dessins: Object.fromEntries([0, 1, 2].flatMap(a => [0, 1, 2, 3].map(b => ['cor' + a + b, 'fleur' + a + b]))), sortes: 'sctp',
        v: ['.__.__.', 'C__C__C', '_______', 'C__C__C', '.C___C.', 'C__C__C', '_______', 'C__C__C', '.__.__.'],
        h: ['.____.____.', '_C__C_C__C_', '_____C_____', '.C__C_C__C.', '_____C_____', '_C__C_C__C_', '.____.____.'] } },
    { nom: 'Le petit manchot perdu', geste: 'loutre', a: 53, lieu: 9, rappel: 'Aligne des pièces <b>à côté</b> du petit manchot : il avance vers sa maman !', musique: 'manchot', sortes: 'sctp', dessins: { loutre: 'petitm', amie: 'mamanm', duo: 'duom' }, mots: ['case qui brille', 'cases qui brillent'], texte: '1 maman à retrouver', fini: 'blottis l’un contre l’autre', buts: [{ t: 'loutre' }],
      v: ['9__.__0', '___.___', '___.___', '___.___', '___.___', '___.___', '_______', '_______', '._____.'],
      h: ['9___...___0', '____...____', '____...____', '____...____', '____...____', '___________', '.._______..'],
      difficile: { mot: 'Cette fois, quand il l’a trouvée, <b>sa maman repart</b> chercher son petit frère. Suis-la !', temps: [{ n: { v: 17, h: 19 } }, { n: { v: 12, h: 12 }, mot: 'Suivons maman !', va: { v: [1, 8], h: [2, 6] } }] } },
    { nom: 'Les deux narvals', geste: 'perroquet', lieu: 16, rappel: 'Deux narvals, deux côtés : choisis <b>lequel aider</b> !', musique: 'echos', sortes: 'sctpa', varie: { roche0: ['cristal0', 'cristal1', 'cristal2', 'cristal3', 'cristal4'], roche1: ['cristal0', 'cristal1', 'cristal2', 'cristal3', 'cristal4'] }, dessins: { roche0: 'cristal0', roche1: 'cristal1' }, mots: ['cristal à casser', 'cristaux à casser'], fini: 'passage ouvert', buts: [{ t: 'roche' }],
      v: ['___.___', '___.___', '_nx_nx_', '_xx_xx_', '_______', 'M_MMM_M', 'MMMMMMM', 'MMMMMMM', '.MM.MM.'],
      h: ['____...____', '___________', '_nx_____nx_', '_xx_____xx_', 'M___MMM___M', 'MMM_MMM_MMM', '.MMMMMMMMM.'],
      difficile: { mot: 'Cette fois, derrière le mur, il y a <b>un deuxième mur</b> de cristaux !',
        temps: [{ n: 23 }, { n: { v: 12, h: 15 }, mot: 'Un deuxième mur !', dons: 'dau', pv: ['       ', '       ', '       ', '       ', '       ', ' MM MM ', 'M     M', 'MM   MM', ' M   M '], ph: ['           ', '           ', '           ', '           ', ' MM     MM ', 'MMM  M  MMM', '  MM   MM  '] }] } },
    { nom: 'Le toboggan de cristal', geste: 'bebe', a: 54, lieu: 10, rappel: 'Aligne des pièces <b>sous</b> les bébés phoques : ils glissent jusqu’en bas !', musique: 'trace', sortes: 'sctp', toboggan: 1, suite: { v: 3, h: 2 }, buts: [{ t: 'bebe' }], pentes: { v: [[3, 5]], h: [[3, 8]] },
      v: ['_b__b_.', '______.', '______.', '______.', '.......', '.______', '.______', '.______', '.______'],
      h: ['.b___b___..', '_________..', '_________..', '_________..', '...........', '.._________', '.._________', '.._________', '.._________'],
      difficile: { mot: 'Cette fois, <b>le courant pousse</b> les bébés phoques de côté. Suis leurs flèches !', derive: 1, suite: { v: 8, h: 8 } } },
    { nom: 'Les bulles du plafond', geste: 'pousse', lieu: 17, descend: 1, fete: ['bulles'], rappel: 'Les bulles <b>descendent</b> du plafond : échange-en une pour l’éclater !', musique: 'echos', sortes: 'sctp', suite: { v: 28, h: 26 }, buts: [{ t: 'bulle' }],
      v: ['..___..', '..U_U..', '._____.', '_U___U_', '_______', '___U___', '_______', '._____.', '..___..'],
      h: ['..._____...', '..U_____U..', '._________.', '_U___U___U_', '___________', '._________.', '..._____...'],
      difficile: { mot: 'Cette fois, elles ne sortent que de <b>deux cheminées</b> au plafond. Surveille-les !', cheminees: { v: [2, 4], h: [3, 7] }, suite: { v: 30, h: 30 } } },
    { nom: 'Le bonhomme de neige', geste: 'pelote', lieu: 18, bonhomme: 1, dessins: { pelote: 'neige' }, mots: ['boule à réunir', 'boules à réunir'], fini: 'bonjour, bonhomme !', rappel: 'Aligne des pièces <b>à côté</b> d’une boule de neige : elle roule vers les autres !', musique: 'manchot', sortes: 'sctpa', buts: [{ t: 'pelote' }],
      v: ['..o_o..', '._____.', 'o__o__o', '_______', '_o___o_', '_______', 'o__o__o', '_______', '_o___o_'],
      h: ['...o___o...', '._________.', '_o___o___o_', '___________', 'o___o_o___o', '___________', '__o_____o__'],
      difficile: { mot: 'Cette fois, <b>il neige encore</b> : d’autres boules tombent pour finir le bonhomme !',
        temps: [{ n: { v: 11, h: 10 } }, { n: { v: 7, h: 5 }, mot: 'Il neige encore !', dons: 'dau', pv: ['       ', ' o   o ', '   o   ', 'o     o', '       ', '       ', '       ', ' o   o ', '       '], ph: ['   o   o   ', '           ', '           ', '           ', '    o      ', '           ', ' o       o '] }] } },
    { nom: 'Le reflet de l’aurore', geste: 'nacre', lieu: 19, sillage: 1, dessins: { icnacre: 'icaurore' }, mots: ['reflet à effacer', 'reflets à effacer'], rappel: 'Trois <b>rubans d’aurore</b> : aligne des pièces dessus pour les effacer !', musique: 'trace', buts: [{ t: 'nacre' }],
      v: ['._____.', '_______', '_______', '_______', '_______', '_______', '_______', '_______', '._____.'],
      nv: [' 11111 ', '1111111', '1111111', '1111111', '111 111', '111 111', '       ', '       ', '       '],
      h: ['.._______..', '._________.', '___________', '___________', '___________', '___________', '___________'],
      nh: ['  1111111  ', ' 111111111 ', '11111111111', '1 1 1 1 1 1', '           ', '           ', '           '],
      rubans: { v: ['.11111.', '1122211', '1223221', '1233321', '123.321', '123.321', '.......', '.......', '.......'], h: ['..1111111..', '.112222211.', '11223332211', '1.2.3.3.2.1', '...........', '...........', '...........'] },
      difficile: { mot: 'Cette fois, les rubans brillent <b>l’un après l’autre</b> : le premier, puis le deuxième…', nv: null, nh: null, souple: 2,
        mv: [' 11111 ', '1122211', '1223221', '1233321', '123 321', '123 321', '       ', '       ', '       '],
        mh: ['  1111111  ', ' 112222211 ', '11223332211', '1 2 3 3 2 1', '           ', '           ', '           '] } },
    { nom: 'La grande lumière', geste: 'guirlande', a: 55, lieu: 11, lecon: ['Chaque guirlande a <b>deux bouts</b> : aligne des pièces <b>à côté</b> d’un bout !', 'Bien ! Allume aussi <b>l’autre bout</b> : elle éclate de lumière !'], musique: 'echos', sortes: 'sctp', suite: { v: 3, h: 2 }, lumiere: 1, dessins: { gousse1: 'lampe1', bouton: 'lampe00', gousse0: 'maille0' }, varie: { bouton: ['lampe00', 'lampe01', 'lampe02', 'lampe03', 'lampe04'], gousse0: ['maille0', 'maille1', 'maille2', 'maille3', 'maille4'] },
      fils: [['#24568f', '#a9e4ff'], ['#7d3f79', '#ffc4e0'], ['#22646f', '#a4f0de'], ['#4b3a88', '#d2bfff'], ['#39649c', '#eaf6ff']], mots: ['cristal à allumer', 'cristaux à allumer'], fini: 'tout brille', buts: [{ t: 'guirlande' }],
      v: ['._____.', '_______', 'L_____L', 'L_____L', 'LL___LL', '.......', '.......', '.......', '.......'],
      lv: ['       ', '       ', '1     2', '1     2', '11   22', '       ', '       ', '       ', '       '],
      h: ['...........', '..._____...', '..L_____L..', '..L_____L..', '..LL___LL..', '..._____...', '...........'],
      lh: ['           ', '           ', '  1     2  ', '  1     2  ', '  11   22  ', '           ', '           '],
      temps: [{ n: { v: 10, h: 8 } },
        { n: { v: 14, h: 9 }, suite: { v: 4, h: 2 }, mot: 'Une autre salle !', dons: 'dau', v: ['._____.', '_______', '_______', '_______', '_______', '_______', '_______', '_______', '..___..'], pv: ['       ', '  LLL  ', '       ', '       ', '       ', ' L   L ', ' LL LL ', '       ', '       '], lv: ['       ', '  333  ', '       ', '       ', '       ', ' 4   5 ', ' 44 55 ', '       ', '       '],
          h: ['...........', '.._______..', '___________', '___________', '___________', '.._______..', '...........'], ph: ['           ', '    LLL    ', ' L       L ', ' LL     LL ', '           ', '           ', '           '], lh: ['           ', '    333    ', ' 4       5 ', ' 44     55 ', '           ', '           ', '           '] },
        { n: { v: 12, h: 10 }, suite: { v: 3, h: 2 }, mot: 'La guirlande géante !', dons: 'tor', v: ['._____.', '_______', '_______', '_______', '_______', '_______', '_______', '_______', '._____.'], pv: ['       ', '   L   ', '  LL   ', '  L    ', 'L LLL L', 'L   L L', '   LL  ', '   L   ', '       '], lv: ['       ', '   3   ', '  33   ', '  3    ', '1 333 2', '1   3 2', '   33  ', '   3   ', '       '],
          h: ['..._____...', '.._________', '___________', '___________', '___________', '_________..', '..._____...'], ph: ['           ', '         L ', '  LLL    L ', ' LL LL LL  ', '     LLL   ', ' LL        ', '           '], lh: ['           ', '         2 ', '  333    2 ', ' 33 33 33  ', '     333   ', ' 11        ', '           '] }],
      difficile: { mot: 'Cette fois, il y a <b>une salle de plus</b> tout au bout : encore des guirlandes à allumer !',
        plus: [{ n: { v: 12, h: 8 }, suite: { v: 3, h: 1 }, mot: 'Une dernière salle !', dons: 'dau tor', pv: ['       ', ' LLLLL ', '       ', '       ', ' L   L ', ' L   L ', ' L   L ', '       ', '       '], lv: ['       ', ' 11111 ', '       ', '       ', ' 2   3 ', ' 2   3 ', ' 2   3 ', '       ', '       '],
          ph: ['           ', '  LLLLLLL  ', '           ', ' LL     LL ', '  L     L  ', '           ', '           '], lh: ['           ', '  1111111  ', '           ', ' 22     33 ', '  2     3  ', '           ', '           '] }] } },
  ],
});
/* Coups (normal), dur (difficile) et parties de départ des leçons. Écrit par outils/coups.js et outils/graines.js : ne pas changer à la main. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaReglages = v; })(typeof self !== 'undefined' ? self : this, {
  l44: {"coups":{"v":27,"h":27},"dur":{"v":21,"h":21},"graines":{"v":3,"h":4}},
  l46: {"coups":{"v":30,"h":28},"dur":{"v":24,"h":21},"graines":{"v":1,"h":1}},
  l48: {"coups":{"v":30,"h":25},"dur":{"v":22,"h":20},"graines":{"v":1,"h":2}},
  l50: {"coups":{"v":26,"h":22},"dur":{"v":21,"h":18},"graines":{"v":18,"h":8}},
  l52: {"coups":{"v":29,"h":23},"dur":{"v":22,"h":18},"graines":{"v":1,"h":2}},
  l54: {"coups":{"v":31,"h":33},"dur":{"v":22,"h":25},"graines":{"v":1,"h":1}},
  l45: {"coups":{"v":20,"h":20},"dur":{"v":16,"h":16},"graines":{"v":1,"h":3}},
  l47: {"coups":{"v":30,"h":29},"dur":{"v":25,"h":24},"graines":{"v":2,"h":11}},
  l49: {"coups":{"v":20,"h":22},"dur":{"v":16,"h":17},"graines":{"v":1,"h":3}},
  l51: {"coups":{"v":32,"h":30},"dur":{"v":23,"h":21},"graines":{"v":5,"h":1}},
  l53: {"coups":{"v":22,"h":27},"dur":{"v":17,"h":20},"graines":{"v":2,"h":3}},
  l55: {"coups":{"v":28,"h":34},"dur":{"v":21,"h":27},"graines":{"v":7,"h":4}},
  l78: {"coups":{"v":23,"h":21},"dur":{"v":18,"h":17},"graines":{"v":3,"h":4}},
  l79: {"coups":{"v":18,"h":18},"dur":{"v":14,"h":14},"graines":{"v":1,"h":3}},
  l80: {"coups":{"v":22,"h":23},"dur":{"v":18,"h":18},"graines":{"v":1,"h":1}},
  l81: {"coups":{"v":26,"h":27},"dur":{"v":22,"h":22},"graines":{"v":2,"h":11}},
  l82: {"coups":{"v":20,"h":23},"dur":{"v":15,"h":18},"graines":{"v":93,"h":465}},
  l83: {"coups":{"v":23,"h":21},"dur":{"v":19,"h":17},"graines":{"v":1,"h":2}},
  l84: {"coups":{"v":17,"h":18},"dur":{"v":13,"h":14},"graines":{"v":1,"h":3}},
  l85: {"coups":{"v":21,"h":22},"dur":{"v":17,"h":18},"graines":{"v":3,"h":1}},
  l86: {"coups":{"v":22,"h":19},"dur":{"v":18,"h":15},"graines":{"v":18,"h":8}},
  l87: {"coups":{"v":27,"h":28},"dur":{"v":23,"h":24},"graines":{"v":1,"h":7}},
  l88: {"coups":{"v":24,"h":23},"dur":{"v":20,"h":18},"graines":{"v":5,"h":1}},
  l89: {"coups":{"v":31,"h":29},"dur":{"v":26,"h":25},"graines":{"v":1,"h":4}},
  l90: {"coups":{"v":22,"h":18},"dur":{"v":18,"h":14},"graines":{"v":1,"h":2}},
  l91: {"coups":{"v":18,"h":22},"dur":{"v":14,"h":17},"graines":{"v":2,"h":3}},
  l92: {"coups":{"v":18,"h":21},"dur":{"v":14,"h":17},"graines":{"v":92,"h":3}},
  l93: {"coups":{"v":24,"h":24},"dur":{"v":18,"h":20},"graines":{"v":1,"h":1}},
  l94: {"coups":{"v":21,"h":22},"dur":{"v":17,"h":18},"graines":{"v":16,"h":10}},
  l95: {"coups":{"v":24,"h":30},"dur":{"v":18,"h":24},"graines":{"v":22,"h":38}},
  l96: {"coups":{"v":21,"h":27},"dur":{"v":17,"h":22},"graines":{"v":5,"h":2}},
  l97: {"coups":{"v":39,"h":44},"dur":{"v":34,"h":39},"graines":{"v":7,"h":4}},
  l78d: {"dur":{"v":39,"h":42}},
  l79d: {"dur":{"v":22,"h":24}},
  l80d: {"dur":{"v":42,"h":39}},
  l81d: {"dur":{"v":40,"h":37}},
  l82d: {"dur":{"v":30,"h":29}},
  l83d: {"dur":{"v":33,"h":30}},
  l84d: {"dur":{"v":31,"h":38}},
  l85d: {"dur":{"v":40,"h":39}},
  l86d: {"dur":{"v":29,"h":26}},
  l87d: {"dur":{"v":33,"h":37}},
  l88d: {"dur":{"v":31,"h":40}},
  l89d: {"dur":{"v":38,"h":49}},
  l90d: {"dur":{"v":37,"h":27}},
  l91d: {"dur":{"v":31,"h":42}},
  l92d: {"dur":{"v":31,"h":38}},
  l93d: {"dur":{"v":40,"h":46}},
  l94d: {"dur":{"v":29,"h":28}},
  l95d: {"dur":{"v":41,"h":49}},
  l96d: {"dur":{"v":37,"h":40}},
  l97d: {"dur":{"v":48,"h":58}}
});
/* Les vingt lieux de la grotte bleue (monde 5) : une seule grande grotte, lumineuse et douce, visitée salle après salle. Roche bleu lavande, sable clair, eau turquoise par les ouvertures, cristaux qui poussent toujours dans la roche ou le sable (jamais dans le vide).
   v = téléphone (412 × 890), h = écran large (1152 × 610). d = ce qui est posé, du fond vers nous : [outil, x, y, …] ; p = poissons [espèce, x, y, largeur, nage, vers la gauche] ; sorties = les places de ceux qu'on sauve [x, y, largeur]. FOND : ce qui est derrière. Outils : peintre.js, et ceux de la grotte ci-dessous. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./peintre.js')); else racine.Lieux = f(racine.Peintre); })(typeof self !== 'undefined' ? self : this, function (P) {
  const { mix, lerp, rgb, clair, noir, hasard } = P, m = (...o) => Object.assign({}, ...o), ROC = '#7f9be0', TRAIT = '#3a4a86', EAU = ['#e6fffb', '#a4ecec', '#5cc3d6', '#3a93c0'];
  // [reflet, clair, moyen, foncé]
  const TEINTES = { bleu: ['#f2fcff', '#a9e4ff', '#63b6ee', '#3f86cb'], lilas: ['#fbf6ff', '#dccbff', '#a78fe8', '#7a62c0'], menthe: ['#f3fffb', '#b4f3e4', '#6accc4', '#3f9ba5'], rose: ['#fff6fb', '#ffd0e6', '#ea9ccb', '#bd6fac'], glace: ['#ffffff', '#d9f1ff', '#9accf0', '#6698d2'] };
  const MAUVE = { c: '#a48cf0', bout: '#f3ebff' }, ROSE = { c: '#ef9cc6', bout: '#fff0f6' }, CIEL = { c: '#6fbdf0', bout: '#effbff' }, MENTHE = { c: '#74d3c4', bout: '#f2fff6' }, HERBE = { bas: '#3a78a8', haut: '#a8e6e0' };
  /* ---- la roche ---- */
  /* le mur du fond : de grandes taches douces, inégales, et quelques fissures ; aucune n'est alignée sur une autre */
  P.prototype.mur = function (y, { tons = ['#a5c1f2', '#8aa5e6', '#7488cf'], s = 1, jour = null } = {}) { const { g, W, v } = this, b = this.Y(y) + 30, r = hasard(s * 19 + 5), u = v ? 1 : 1.5; g.fillStyle = this.deg(0, b, tons); g.fillRect(-9, -9, W + 18, b + 20); g.save(); g.beginPath(); g.rect(-9, -9, W + 18, b + 20); g.clip();
    for (let i = 0; i < (v ? 26 : 44); i++) { const x = r(-20, W + 20), z = r(-10, b), a = r(30, 92) * u, h = a * r(.4, .85), k = r(0, 6), n = 9, T = [...Array(n)].map((_, q) => { const t = q / n * 6.283; return [x + Math.cos(t) * a * (1 + .22 * Math.sin(2 * t + k)), z + Math.sin(t) * h * (1 + .2 * Math.cos(3 * t + k))]; }); this.tour(T); g.fillStyle = rgb(r() < .55 ? clair(tons[1], .32) : noir(tons[2], .16), r(.08, .2)); g.fill(); }
    g.lineCap = 'round'; for (let i = 0; i < (v ? 9 : 16); i++) { let x = r(0, W), z = r(20, b - 20); const L = [[x, z]]; for (let q = 0; q < 3; q++) { x += r(-16, 22) * u; z += r(8, 24) * u; L.push([x, z]); } const C = this.courbe(L, 12); this.trait(C, 2, rgb(noir(tons[2], .3), .3)); this.trait(C.map(p => [p[0] + 1.6, p[1] + 1]), 1.2, rgb('#ffffff', .28)); }
    if (jour) this.rond(jour[0] * W, jour[1] * b, W * (v ? .75 : .42), '#d8fbff', .55, b * .6); g.restore(); };
  /* une ouverture sur la mer : bord de roche irrégulier, lumière, collines et petits poissons au loin. noire : vers les abysses, bleu profond */
  P.prototype.ouverture = function (x, y, a, b, { s = 1, eau = EAU, halo = '#dcfdff', force = .7, banc = 1, fond = 1, irr = .1 } = {}) { y = this.Y(y); (this.trous = this.trous || []).push([x, y, a, b]); const g = this.g, r = hasard(s * 23 + 7), n = 17, k = [...Array(n)].map(() => r(1 - irr, 1 + irr)), T = q => k.map((e, i) => { const t = i / n * 6.283; return [x + Math.cos(t) * a * e * q, y + Math.sin(t) * b * e * q * (1 + .06 * Math.sin(3 * t + s))]; }); this.rond(x, y, Math.max(a, b) * 2.1, halo, force, b * 2.1); this.tour(T(1.13)); g.fillStyle = this.deg(y - b, y + b, ['#6f86cc', '#92aaea', '#c0d4fb']); g.fill(); this.tour(T(1.04)); g.fillStyle = rgb('#4d62a6', .55); g.fill(); this.tour(T(1)); g.save(); g.fillStyle = this.deg(y - b, y + b, eau); g.fill(); g.clip();
    for (let i = 0; i < 6; i++) { const X = x + r(-.95, .7) * a, l = a * r(.04, .13); g.fillStyle = rgb('#ffffff', r(.1, .24)); g.beginPath(); g.moveTo(X, y - b * 1.2); g.lineTo(X + l, y - b * 1.2); g.lineTo(X + l * 2.6 + a * .3, y + b * 1.2); g.lineTo(X + a * .3, y + b * 1.2); g.fill(); }
    if (fond) for (const [h, c, o, q] of [[.5, '#3f97bd', .4, 1], [.72, '#2f7fae', .45, 2]]) { g.beginPath(); g.moveTo(x - a * 1.3, y + b * 1.3); for (let i = 0; i <= 16; i++) g.lineTo(x - a * 1.2 + i * a * .15, y + b * (h - .17 * Math.sin(i * .8 * q + s) - .07 * Math.sin(i * 1.9 + s))); g.lineTo(x + a * 1.3, y + b * 1.3); g.fillStyle = rgb(c, o); g.fill(); }
    if (banc) { const z = this.Y; this.Y = q => q; this.banc(x + a * r(-.2, .3), y - b * r(0, .25), 6, a * .42, Math.max(9, a * .13), '#2f7fae', .6, s + 2); this.Y = z; } g.restore(); this.tour(T(1.06)); g.lineWidth = 2; g.strokeStyle = rgb('#ffffff', .5); g.stroke(); };
  /* la voûte : une masse de roche en haut, avec ses gouttes de pierre rondes et larges, toutes de tailles différentes */
  P.prototype.voute = function (h, amp, { c = ROC, s = 1, a = 1, n = null } = {}) { const { g, W, v } = this, r = hasard(s * 41 + 3); n = n || (v ? 6 : 13); const D = [...Array(n)].map((_, i) => [(i + r(.1, .9)) * W / n, amp * (r() < .35 ? r(.8, 1.1) : r(.2, .6)), W / n * r(.2, .36)]), k = r(0, 6), Z = x => h * (.72 + .16 * Math.sin(x / (v ? 47 : 83) + k) + .08 * Math.sin(x / 19 + k * 2)) + D.reduce((q, [X, z, w]) => q + z * (.8 * Math.exp(-Math.pow(Math.abs(x - X) / w, 2.3)) + .2 * Math.exp(-Math.pow((x - X) / w / 2.1, 2))), 0), T = d => { g.beginPath(); g.moveTo(-9, -30); for (let x = -9; x <= W + 9; x += 3) g.lineTo(x, Z(x) + d); g.lineTo(W + 9, -30); g.closePath(); }; this.Zv = Z; g.save(); g.globalAlpha = a; T(3); g.fillStyle = rgb('#4d62a6', .22); g.fill(); T(0); g.fillStyle = this.deg(-10, h + amp, [noir(c, .2), c, clair(c, .3)]); g.fill(); g.clip(); for (const [X, z, w] of D) if (z > amp * .3) { this.ov(X - w * .3, h * .66 + z * .42, w * .2, z * .34 + h * .12, rgb('#ffffff', .2), .08); this.ov(X + w * .42, h * .6 + z * .36, w * .24, z * .36 + h * .14, rgb(noir(c, .4), .13), -.08); } for (let i = 0; i < n; i++) this.rond(r(0, W), r(0, h), W / n * r(.5, 1), r() < .5 ? '#ffffff' : '#4d62a6', .16, h * .5); g.restore(); g.beginPath(); for (let x = -9; x <= W + 9; x += 3) g.lineTo(x, Z(x) - .8); g.lineWidth = 1.8; g.strokeStyle = rgb(clair(c, .65), .7 * a); g.stroke(); };
  /* un pan de roche sur un côté, tout près de nous */
  P.prototype.flanc = function (sens, l, { c = ROC, s = 1, y0 = -20, y1 = 900 } = {}) { const { g, W } = this, r = hasard(s * 13 + 9), a = this.Y(y0), b = Math.min(this.H + 20, this.Y(y1)), X = x => sens > 0 ? W - x : x, n = 9, L = [...Array(n + 1)].map((_, i) => [X(l * r(.55, 1.05) * (1 + .3 * Math.abs(i / n - .45))), lerp(a, b, i / n)]), C = this.courbe(L, 40); g.beginPath(); g.moveTo(X(-20), a); for (const p of C) g.lineTo(...p); g.lineTo(X(-20), b); g.closePath(); g.save(); g.fillStyle = this.deg(0, 0, [noir(c, .3), c, clair(c, .24)], X(0), X(l * 1.2)); g.fill(); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const z = lerp(a, b, r()), x = l * r(.1, .6); this.trait(this.courbe([[X(x), z], [X(x + l * r(.08, .25)), z + r(8, 22)], [X(x + l * r(.1, .4)), z + r(24, 50)]], 7), r(1.4, 2.6), rgb(i % 2 ? '#ffffff' : noir(c, .45), .26)); } g.restore(); this.trait(C, 2.4, rgb(clair(c, .62), .7)); };
  /* ---- les cristaux ---- */
  P.prototype.prisme = function (x, y, h, w, a, c, r) { const g = this.g, [L, C, M, F] = TEINTES[c], e = r(-.16, .2), s1 = r(.68, .84), s2 = r(.62, .82), s3 = r(.6, .74), tx = r(-.2, .2) * w, t = w * r(.07, .13), G = [e * w, 0], q = [e * w, -h * s3], A = [-w * .44, 3], B = [-w / 2, -h * s1], D = [w * .44, 3], K = [w / 2, -h * s2], U = [tx - t, -h], V = [tx + t, -h * .985], T = (Q, k) => { g.beginPath(); Q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = rgb(k); g.fill(); }; g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = g.lineCap = 'round'; T([A, B, U, V, K, D], M); g.lineWidth = Math.max(1.4, w * .09); g.strokeStyle = rgb(noir(F, .22)); g.stroke(); T([A, B, q, G], C); T([G, q, K, D], F); T([B, U, V, q], L); T([q, V, K], M); g.fillStyle = this.deg(-h, 0, [rgb('#ffffff', .25), rgb('#ffffff', 0), rgb(F, .28)]); g.beginPath(); for (const p of [A, B, U, V, K, D]) g.lineTo(...p); g.fill(); this.trait([[A[0] + w * .15, -h * r(.12, .25)], [B[0] + w * .16, -h * s1 * r(.72, .88)]], Math.max(1.2, w * .09), rgb('#ffffff', .8)); if (h > 40) this.trait([[w * .2, -h * .2], [w * .3, -h * .28], [w * .27, -h * .36]], 1.3, rgb(C, .7)); g.restore(); };
  /* un bouquet de cristaux, le pied dans un petit rocher, lui-même dans le sable */
  P.prototype.cristaux = function (x, y, h, { c = 'bleu', n = 4, s = 1, pen = 0, lum = .5, larg = 1 } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 71 + 13), K = { bleu: ['glace', 'lilas'], lilas: ['rose', 'bleu'], menthe: ['bleu', 'glace'], rose: ['lilas', 'glace'], glace: ['bleu', 'menthe'] }[c], L = [...Array(n)].map((_, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 + r(-.18, .18) : 0; return [u, h * (1 - Math.abs(u) * r(.34, .6)) * r(.82, 1.04), h * r(.2, .3), u * r(.34, .52) + pen + r(-.07, .07), r() < .72 ? c : r.de(K), r()]; }).sort((a, b) => b[1] - a[1]), l = h * (.2 + n * .055) * larg; if (lum && !this.seul) this.rond(x, y - h * .45, h * 1.15, TEINTES[c][1], lum); this.ombre(x, y + 1, l * 1.2); for (const [u, H, w, a, k] of L) this.prisme(x + u * l * .8, y - h * .04, H, w, a, k, r); this.socle(x, y + 2, l * 1.25, h * .14, s); };
  P.prototype.socle = function (x, y, l, h, s = 1, c = ROC) { if (this.seul) return; /* la nuit, les cristaux luisent, pas leur rocher */ const g = this.g, r = hasard(s * 5 + 21), T = [[x - l * 1.05, y + 4]]; for (let i = 0; i <= 7; i++) { const u = i / 7; T.push([x + (u * 2 - 1) * l, y - h * Math.pow(Math.sin(Math.PI * (.08 + .84 * u)), .7) * r(.7, 1.2)]); } T.push([x + l * 1.05, y + 4], [x, y + 8]); this.tour(T); g.fillStyle = this.deg(y - h, y + 6, [clair(c, .3), c, noir(c, .22)]); g.fill(); g.lineWidth = 1.4; g.strokeStyle = rgb(TRAIT, .5); g.stroke(); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const X = x + r(-.7, .5) * l, Z = y - h * r(.2, .55); this.trait([[X, Z], [X + l * r(.1, .22), Z + r(-2, 2)]], 1.6, rgb('#ffffff', .45)); } this.butte(x, y + 4, l * 1.02, 4, s); };
  /* des cristaux qui pendent de la voûte : leur pied est pris dans une bosse de la roche */
P.prototype.pendants = function (L, c = '#7f99e2') { for (const [x, h, k, s] of L) { const r = hasard(s * 17 + 4), n = 2 + (s % 3), y = this.Zv(x) - h * .1; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, H = h * (1 - Math.abs(u) * .36) * r(.8, 1.05); this.g.save(); this.g.translate(x + u * h * .26, y); this.g.rotate(Math.PI - u * r(.15, .3)); this.prisme(0, 0, H, h * r(.22, .3), 0, i === 1 ? k : r.de([k, 'glace']), r); this.g.restore(); } if (this.seul) continue; this.tour([[x - h * .62, y - h * .2], [x - h * .44, y + h * .1], [x - h * .16, y + h * .17], [x + h * .12, y + h * .11], [x + h * .42, y + h * .15], [x + h * .64, y - h * .2], [x, y - h * .42]]); this.g.fillStyle = this.deg(y - h * .4, y + h * .16, [c, clair(c, .26)]); this.g.fill(); } };
  /* les étoiles du plafond : de petits points de lumière accrochés à la pierre, plus ou moins près de nous */
  P.prototype.luisants = function (n, h, { s = 1, c = '#fff4c2', y0 = 4 } = {}) { const { W, v } = this, r = hasard(s * 59 + 1), g = this.g; for (let i = 0; i < n; i++) { const x = r(0, W), y = y0 + Math.pow(r(), 1.3) * h, R = (r() < .22 ? r(2.4, 3.8) : r(1, 2)) * (v ? 1 : 1.35); this.rond(x, y, R * 5.5, r() < .7 ? c : '#cdf5ff', .8); if (R > 2.4) { g.save(); g.translate(x, y); g.rotate(r(0, 6)); const T = []; for (let q = 0; q < 10; q++) { const a = q / 10 * 6.283, z = q % 2 ? R * .62 : R * 1.7; T.push([Math.cos(a) * z, Math.sin(a) * z]); } this.tour(T); g.fillStyle = '#fffdf0'; g.fill(); g.restore(); } else this.ov(x, y, R, R, '#fffdf0'); } };
  /* un rai de lumière qui tombe d'une ouverture */
  P.prototype.rai = function (x, y, l, h, d, a = .34, c = '#e6feff') { const g = this.g; y = this.Y(y); for (const [e, k] of [[1, .6], [.55, .55], [.22, .5]]) { g.fillStyle = this.deg(y, y + h, [rgb(c, 0), rgb(c, a * k), rgb(c, a * k * .8), rgb(c, a * k * .55), rgb(c, a * k * .25), rgb(c, 0)]); g.beginPath(); g.moveTo(x - l * e / 2, y); g.lineTo(x + l * e / 2, y); g.lineTo(x + d + l * e, y + h); g.lineTo(x + d - l * e, y + h); g.fill(); } };
  /* le sillage de la perle : un chemin de lumière peint sur le sable, plus fin au loin, semé d'éclats */
  P.prototype.sillage = function (x, y, L, e = 15, s = 1) { const g = this.g, C = this.courbe([[x, y], ...L].map(p => [p[0], this.Y(p[1])]), 70), n = C.length, r = hasard(s * 3 + 6); for (const [k, c, a] of [[2.2, '#f3ecff', .22], [1.25, '#ffffff', .4], [.6, '#fffbe8', .8]]) { this.ruban(C, e * k, e * k * .16); g.fillStyle = rgb(c, a); g.fill(); } for (let i = 0; i < 46; i++) { const j = r() * n | 0, z = e * (1 - .8 * j / n), [X, Y] = C[Math.min(n - 1, j)], R = z * r(.07, .2); this.ov(X + r(-1.7, 1.7) * z, Y + r(-.7, .7) * z, R, R, r() < .5 ? '#ffffff' : rgb('#ffe9b0')); } };
  /* le courant qui traverse la salle : quelques rubans d'eau claire, l'un au-dessus de l'autre, qui s'effacent aux deux bouts */
  P.prototype.filet = function (x, y, l, h, s = 1) { const g = this.g, r = hasard(s * 9 + 2); y = this.Y(y); for (let i = 0; i < 5; i++) { const Y = y + (i / 2 - 1) * h + r(-.1, .1) * h, a = x + r(0, .3) * l, b = a + l * r(.45, .75), k = r(0, 6), C = [...Array(31)].map((_, q) => [lerp(a, b, q / 30), Y + Math.sin(q * .24 + k) * h * .16]), e = r(1.6, 4) * (this.v ? 1 : 1.5), z = g.createLinearGradient(a, 0, b, 0); z.addColorStop(0, rgb('#ffffff', 0)); z.addColorStop(.5, rgb('#ffffff', r(.4, .62))); z.addColorStop(1, rgb('#ffffff', 0)); g.lineCap = 'round'; this.trait(C, e, z); } };
  /* une grande lame de cristal couchée, qui descend comme un toboggan, un bout dans chaque rocher */
  P.prototype.glissoire = function (x0, y0, x1, y1, e, { c = 'glace', s = 1 } = {}) { const g = this.g, [L, C, M, F] = TEINTES[c], r = hasard(s + 8); y0 = this.Y(y0); y1 = this.Y(y1); const mx = lerp(x0, x1, .55), my = lerp(y0, y1, .82), T = k => { g.beginPath(); g.moveTo(x0, y0 + k); g.quadraticCurveTo(mx, my + k, x1, y1 + k); }; g.lineCap = 'round'; for (const [k, w, q] of [[e * .5, e * 1.25, rgb(F)], [e * .2, e, rgb(M)], [0, e * .72, rgb(C)], [-e * .16, e * .26, rgb(L, .9)]]) { T(k); g.lineWidth = w; g.strokeStyle = q; g.stroke(); } for (let i = 0; i < 9; i++) { const u = r(.06, .92), b = 1 - u, X = b * b * x0 + 2 * u * b * mx + u * u * x1, Y = b * b * y0 + 2 * u * b * my + u * u * y1; this.trait([[X, Y - e * .1], [X + r(-9, 9), Y + e * r(.3, .8)]], r(1.2, 2.4), rgb('#ffffff', .5)); } };
  /* une fleur de cristal du décor */
  P.prototype.fleurc = function (x, y, h, { c = 'rose', s = 1 } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 7 + 3), n = 6 + s % 2, [L, , M, F] = TEINTES[c], X = x + h * r(-.06, .06), Y = y - h * .66; this.rond(X, Y, h * .7, L, .55); this.ombre(x, y + 1, h * .22); g.lineCap = 'round'; this.trait(this.courbe([[x, y + 2], [x - h * .04, y - h * .3], [X, Y]], 8), h * .075, rgb(F)); this.trait(this.courbe([[x - 1, y], [x - h * .05, y - h * .3], [X - 1, Y]], 8), h * .026, rgb(L, .7)); for (const [k, q] of [[1, 0], [.66, .5]]) for (let i = 0; i < n; i++) this.prisme(X, Y, h * .4 * k * r(.88, 1.1), h * .17, (i + q) / n * 6.283 + r(-.1, .1), c, r); this.ov(X, Y, h * .085, h * .085, rgb('#e9b95a')); this.ov(X - h * .012, Y - h * .014, h * .064, h * .064, '#fff3c0'); void M; this.socle(x, y + 2, h * .2, h * .07, s); };
  /* une huître de lune posée sur le sable */
  // l'huître de lune du décor : la même que sur le plateau, ronde, cinq côtes entières ; sa perle, et la valve du devant
  P.prototype.huitrel = function (x, y, w, s = 1) {
    y = this.Y(y); const g = this.g, B = [0, .175, .37, .63, .825, 1], q = Math.max(1, w * .028), k = w / 176, y0 = y - 184 * k, dans = u => { let i = 0; while (i < 4 && u > B[i + 1]) i++; return (u - B[i]) / (B[i + 1] - B[i]); }; this.ombre(x, y + 1, w * .5);
    const valve = (S, C, creux) => { const pt = (u, t) => { const p = S(u, t); return [x + (p[0] - 104) * k, y0 + p[1] * k]; }, tour = (a, b) => { g.beginPath(); for (let i = 0; i <= 10; i++) g[i ? 'lineTo' : 'moveTo'](...pt(a, i / 10)); const n = Math.ceil((b - a) * 50); for (let i = 1; i <= n; i++) g.lineTo(...pt(a + (b - a) * i / n, 1)); for (let i = 9; i >= 0; i--) g.lineTo(...pt(b, i / 10)); for (let i = 1; i < 6; i++) g.lineTo(...pt(b + (a - b) * i / 6, 0)); g.closePath(); };
      g.lineJoin = 'round'; g.lineCap = 'butt'; g.strokeStyle = rgb('#46549a'); g.lineWidth = q * 2.2; tour(0, 1); g.stroke(); for (let i = 0; i < 5; i++) { tour(B[i], B[i + 1]); g.fillStyle = rgb(C[Math.min(3, Math.floor(Math.abs((B[i] + B[i + 1]) / 2 - .34) * 5.2))]); g.fill(); } g.strokeStyle = rgb(creux); for (let i = 1; i < 5; i++) { g.lineWidth = q * (.8 + (i * 3 % 4) * .1); g.beginPath(); for (let n = 0; n <= 10; n++) g[n ? 'lineTo' : 'moveTo'](...pt(B[i], n / 10)); g.stroke(); } g.lineCap = 'round'; tour(0, 1); g.lineWidth = q; g.strokeStyle = rgb('#46549a'); g.stroke(); };
    valve((u, t) => { const a = Math.PI * (1.025 - 1.05 * u), r = 24 + 56 * t + (u < .175 || u > .825 ? 7 : 10) * Math.pow(Math.max(0, Math.sin(Math.PI * dans(u))), .9) * Math.pow(t, 4); return [104 + Math.cos(a) * r * 1.03, 116 - Math.sin(a) * r * 1.05]; }, ['#f6f1ff', '#e8e2fd', '#d8d3f7', '#c9c5f0'], '#a29fda');
    // le creux, vu un peu de dessus : le bord arrière, le coussin dodu, la perle enfoncée au milieu, le pli devant elle, puis le bord avant
    const Y = v => y0 + v * k, C = v => Y(v + 5), tas = (e, c) => { this.ov(x - 40 * k, C(125), (43 + e) * k, (21 + e) * k, c); this.ov(x + 40 * k, C(125), (43 + e) * k, (21 + e) * k, c); this.ov(x, C(140), (76 + e) * k, (22 + e) * k, c); }; this.ov(x, Y(114), 25 * k, 23 * k, '#b5afe3'); this.ov(x, Y(127), 90 * k, 27 * k, '#46549a'); this.ov(x, Y(127), 84 * k, 21 * k, '#8583c6'); tas(3, '#8f89cc'); tas(0, '#f3edff'); this.ov(x, C(119), 38 * k, 18 * k, '#bdb5e4'); this.rond(x, C(108), w * .28, '#fff2c0', .5); this.ov(x, C(101.8), 33.15 * k, 33.15 * k, rgb('#d9b45c')); this.ov(x, C(101.8), 30.15 * k, 30.15 * k, '#fff1c4'); this.ov(x - 10.4 * k, C(91.4), 7.5 * k, 6 * k, '#ffffff'); this.ov(x, C(143), 68 * k, 15 * k, '#bdb5e4'); this.ov(x, C(146), 70 * k, 15.5 * k, '#faf7ff');
    valve((u, t) => { const s = u * 2 - 1, a = t * Math.PI / 2; return [104 + 88 * s * (.3 + .7 * Math.sin(a)), 130 + 59 * Math.cos(a) + 18 * (1 - s * s) * t * t + 6 * (1 - Math.cos(2 * Math.PI * dans(u))) / 2 * Math.pow(t, 5)]; }, ['#b9c8f7', '#a5b6ee', '#92a4e2', '#8092d4'], '#5a6bb8'); this.butte(x, y + 3, w * .42, 4, s);
  };
  /* un nid de galets ronds, tout doux */
  P.prototype.nid = function (x, y, w, s = 1) { y = this.Y(y); const r = hasard(s * 11 + 4); this.ombre(x, y + 2, w * .55); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, R = w * r(.07, .11), X = x + Math.cos(a) * w * .42, Y = y - w * .05 + Math.sin(a) * w * .13, c = r.de(['#c9d6f7', '#aebfee', '#e6ecff', '#d7cdf6']); this.ov(X, Y + R * .3, R * 1.1, R * .8, rgb(noir(c, .3))); this.ov(X, Y, R, R * .74, rgb(c)); this.ov(X - R * .3, Y - R * .25, R * .35, R * .18, rgb('#ffffff', .7)); } };

  const X = (x, y, h, o) => ['cristaux', x, y, h, o];
  const L = [
    { id: 'entree', nom: 'L’entrée de la grotte',
      v: { d: [['filet', -40, 700, 520, 44, 2], X(48, 874, 82, { c: 'bleu', n: 4, s: 3 }), ['herbe', 356, 876, m(HERBE, { h: 60, n: 9, larg: 34, s: 4 })], X(394, 884, 46, { c: 'lilas', n: 3, s: 6 }), ['etoile', 118, 884, 12, { c: '#f7b0cc' }], ['coque', 306, 884, 13, { rot: .2 }]], p: [['zv_ange', 300, 552, 38, 'va', 1], ['zn_gramma', 190, 806, 32, 'va']], sorties: [[160, 832, 40], [212, 850, 40], [262, 830, 40], [188, 868, 36], [240, 872, 36]] },
      h: { d: [['filet', 40, 380, 1200, 60, 2], X(80, 586, 150, { c: 'bleu', n: 5, s: 3 }), ['herbe', 1060, 584, m(HERBE, { h: 110, n: 13, larg: 56, s: 4 })], X(1120, 592, 84, { c: 'lilas', n: 3, s: 6 }), ['etoile', 730, 594, 19, { c: '#f7b0cc' }], ['coque', 990, 594, 21, { rot: .2 }]], p: [['zv_ange', 860, 330, 60, 'va', 1], ['zn_gramma', 960, 450, 50, 'va']], sorties: [[780, 520, 64], [850, 546, 64], [920, 518, 64], [810, 572, 56], [890, 578, 56]] } },
    { id: 'lune', nom: 'La salle de la lune',
      v: { d: [['huitrel', 70, 872, 46, 2], ['huitrel', 330, 880, 40, 5], X(384, 872, 64, { c: 'lilas', n: 4, s: 8 }), ['huitrel', 138, 886, 28, 3], ['galets', 240, 886, 4, 22, { r0: 4, r1: 8 }], X(16, 880, 48, { c: 'glace', n: 3, s: 2 })], p: [['zv_lune', 206, 806, 60, 'va'], ['zv_platy', 100, 552, 32, 'va', 1]] },
      h: { d: [['huitrel', 760, 580, 84, 2], ['huitrel', 1010, 588, 70, 5], X(1110, 584, 120, { c: 'lilas', n: 5, s: 8 }), ['huitrel', 880, 594, 48, 3], X(50, 588, 110, { c: 'glace', n: 4, s: 2 })], p: [['zv_lune', 880, 440, 110, 'va'], ['zv_platy', 960, 340, 48, 'va', 1]] } },
    { id: 'sillage', nom: 'Le sillage de la perle',
      v: { d: [['sillage', 130, 892, [[210, 860], [330, 846], [300, 806], [150, 780], [190, 730], [260, 700]], 13, 4], X(44, 868, 76, { c: 'lilas', n: 4, s: 11 }), X(378, 880, 58, { c: 'rose', n: 3, s: 5 }), ['coque', 262, 886, 13, { rot: -.2 }]], p: [['zn_papillon', 120, 552, 36, 'va'], ['zn_gramma', 280, 812, 30, 'va', 1]] },
      h: { d: [['sillage', 700, 606, [[860, 580], [1010, 556], [940, 520], [760, 506], [830, 470], [960, 452]], 22, 4], X(70, 584, 130, { c: 'lilas', n: 5, s: 11 }), X(1090, 586, 104, { c: 'rose', n: 4, s: 5 }), ['coque', 930, 594, 21, { rot: -.2 }]], p: [['zn_papillon', 170, 260, 56, 'va'], ['zn_gramma', 900, 400, 48, 'va', 1]] } },
    { id: 'etoiles', nom: 'Les étoiles du plafond',
      v: { d: [X(368, 872, 78, { c: 'menthe', n: 4, s: 7 }), ['etoile', 70, 870, 19, { c: '#ffb765', s: 3 }], ['etoile', 122, 886, 13, { c: '#f7b0cc', rot: 1, s: 6 }], ['etoile', 292, 884, 14, { c: '#ffd27a', rot: .7, s: 2 }], ['galets', 206, 888, 4, 24, { r0: 4, r1: 7 }], X(20, 884, 44, { c: 'bleu', n: 3, s: 9 })], p: [['zv_hippo', 206, 808, 40, 'flotte'], ['zv_ange', 280, 552, 36, 'va', 1]] },
      h: { d: [X(1080, 584, 136, { c: 'menthe', n: 5, s: 7 }), ['etoile', 760, 580, 30, { c: '#ffb765', s: 3 }], ['etoile', 850, 594, 20, { c: '#f7b0cc', rot: 1, s: 6 }], ['etoile', 970, 592, 23, { c: '#ffd27a', rot: .7, s: 2 }], X(50, 588, 90, { c: 'bleu', n: 4, s: 9 })], p: [['zv_hippo', 900, 480, 64, 'flotte'], ['zv_ange', 980, 330, 56, 'va', 1]] } },
    { id: 'eponges', nom: 'Le coin des éponges',
      v: { d: [['tubes', 52, 872, 66, { c: '#b79af2', n: 5, s: 3 }], ['tubes', 366, 876, 54, { c: '#7fd6cf', n: 4, s: 5 }], ['boule', 130, 884, 20, 13, { c: '#f0a9cc', s: 4 }], X(306, 886, 40, { c: 'bleu', n: 3, s: 12 }), ['etoile', 214, 886, 12, { c: '#ffd27a' }]], p: [['zv_platy', 240, 812, 34, 'va', 1], ['zn_papillon', 120, 552, 34, 'va']] },
      h: { d: [['tubes', 770, 584, 116, { c: '#b79af2', n: 6, s: 3 }], ['tubes', 1080, 586, 100, { c: '#7fd6cf', n: 5, s: 5 }], ['boule', 900, 592, 36, 24, { c: '#f0a9cc', s: 4 }], X(60, 588, 100, { c: 'bleu', n: 4, s: 12 }), ['etoile', 986, 594, 19, { c: '#ffd27a' }]], p: [['zv_platy', 920, 450, 50, 'va', 1], ['zn_papillon', 980, 330, 54, 'va']] } },
    { id: 'narval', nom: 'Le jardin de cristaux',
      v: { d: [X(46, 874, 96, { c: 'lilas', n: 5, s: 14 }), X(368, 868, 106, { c: 'bleu', n: 5, s: 4 }), X(134, 888, 44, { c: 'menthe', n: 3, s: 10 }), X(292, 888, 36, { c: 'rose', n: 3, s: 2 }), ['coque', 214, 886, 12, { rot: .3 }]], p: [['zn_gramma', 206, 806, 34, 'va'], ['zv_ange', 130, 552, 36, 'va']] },
      h: { d: [X(70, 584, 170, { c: 'lilas', n: 6, s: 14 }), X(1070, 582, 180, { c: 'bleu', n: 6, s: 4 }), X(760, 590, 80, { c: 'menthe', n: 4, s: 10 }), X(930, 594, 60, { c: 'rose', n: 3, s: 2 })], p: [['zn_gramma', 860, 460, 52, 'va'], ['zv_ange', 940, 320, 58, 'va']] } },
    { id: 'puits', nom: 'Le puits de lumière',
      v: { d: [['herbe', 60, 874, m(HERBE, { h: 86, n: 11, larg: 40, s: 6, haut: '#b9efc9', bas: '#3f8fa0' })], ['herbe', 350, 880, m(HERBE, { h: 70, n: 10, larg: 38, s: 9, haut: '#b9efc9', bas: '#3f8fa0' })], X(396, 886, 50, { c: 'glace', n: 3, s: 13 }), ['galets', 206, 886, 5, 26, { r0: 4, r1: 8 }], ['etoile', 140, 886, 12, { c: '#f7b0cc' }]], p: [['zv_hippo', 250, 812, 38, 'flotte', 1], ['zv_platy', 110, 552, 32, 'va']] },
      h: { d: [['herbe', 760, 582, m(HERBE, { h: 150, n: 14, larg: 64, s: 6, haut: '#b9efc9', bas: '#3f8fa0' })], ['herbe', 1090, 586, m(HERBE, { h: 130, n: 13, larg: 60, s: 9, haut: '#b9efc9', bas: '#3f8fa0' })], X(50, 588, 110, { c: 'glace', n: 4, s: 13 }), ['etoile', 890, 594, 20, { c: '#f7b0cc' }]], p: [['zv_hippo', 960, 480, 62, 'flotte', 1], ['zv_platy', 920, 330, 48, 'va']] } },
    { id: 'cloche', nom: 'La salle de la cloche',
      v: { d: [['ancre', 352, 874, 78, { c: '#7f94b8', s: 3 }], X(40, 872, 70, { c: 'menthe', n: 4, s: 15 }), ['galets', 280, 888, 4, 20, { r0: 4, r1: 7 }], ['etoile', 112, 886, 12, { c: '#ffd27a' }]], p: [['zv_crabe', 128, 858, 30, 'pose'], ['zv_ange', 280, 552, 36, 'va', 1]], sorties: [[206, 838, 50]] },
      h: { d: [['ancre', 1060, 582, 130, { c: '#7f94b8', s: 3 }], X(60, 584, 130, { c: 'menthe', n: 5, s: 15 }), ['etoile', 756, 594, 20, { c: '#ffd27a' }]], p: [['zv_crabe', 760, 570, 50, 'pose'], ['zv_ange', 960, 330, 58, 'va', 1]], sorties: [[890, 520, 84]] } },
    { id: 'fleurs', nom: 'Les fleurs de cristal',
      v: { d: [['fleurc', 48, 872, 74, { c: 'rose', s: 2 }], ['fleurc', 104, 886, 46, { c: 'lilas', s: 5 }], ['fleurc', 364, 870, 80, { c: 'bleu', s: 3 }], ['fleurc', 306, 886, 44, { c: 'menthe', s: 8 }], ['coque', 206, 888, 12, { rot: .1 }]], p: [['zn_papillon', 206, 810, 34, 'va', 1], ['zn_gramma', 120, 552, 32, 'va']] },
      h: { d: [['fleurc', 740, 582, 124, { c: 'rose', s: 2 }], ['fleurc', 846, 594, 78, { c: 'lilas', s: 5 }], ['fleurc', 1080, 580, 134, { c: 'bleu', s: 3 }], ['fleurc', 976, 594, 72, { c: 'menthe', s: 8 }], ['fleurc', 60, 586, 116, { c: 'lilas', s: 6 }]], p: [['zn_papillon', 900, 420, 54, 'va', 1], ['zn_gramma', 960, 320, 50, 'va']] } },
    { id: 'manchot', nom: 'Le nid du manchot',
      v: { d: [['nid', 206, 880, 84, 3], X(42, 870, 74, { c: 'glace', n: 4, s: 16 }), X(380, 876, 62, { c: 'bleu', n: 4, s: 17 }), ['corail', 100, 884, 34, m(ROSE, { s: 4 })], ['etoile', 312, 886, 12, { c: '#ffd27a' }]], p: [['zv_platy', 280, 552, 32, 'va', 1], ['zv_hippo', 320, 806, 34, 'flotte']], sorties: [[206, 842, 52]] },
      h: { d: [['nid', 890, 580, 150, 3], X(60, 586, 130, { c: 'glace', n: 5, s: 16 }), X(1090, 586, 116, { c: 'bleu', n: 5, s: 17 }), ['corail', 740, 588, 62, m(ROSE, { s: 4 })], ['etoile', 1000, 594, 20, { c: '#ffd27a' }]], p: [['zv_platy', 960, 330, 50, 'va', 1], ['zv_hippo', 1030, 440, 56, 'flotte']], sorties: [[890, 522, 88]] } },
    { id: 'toboggan', nom: 'Le toboggan de cristal',
      v: { d: [X(44, 876, 66, { c: 'bleu', n: 4, s: 18 }), X(374, 880, 54, { c: 'menthe', n: 3, s: 19 }), ['corail', 316, 886, 32, m(MAUVE, { s: 6 })], ['coque', 112, 886, 12, { rot: .2 }]], p: [['zn_gramma', 130, 552, 32, 'va'], ['zv_ange', 300, 806, 32, 'va', 1]], sorties: [[160, 834, 40], [212, 854, 40], [264, 834, 40], [186, 870, 36], [240, 874, 36]] },
      h: { d: [X(60, 586, 120, { c: 'bleu', n: 5, s: 18 }), X(1100, 588, 104, { c: 'menthe', n: 4, s: 19 }), ['corail', 1010, 592, 60, m(MAUVE, { s: 6 })]], p: [['zn_gramma', 960, 330, 50, 'va'], ['zv_ange', 1010, 440, 52, 'va', 1]], sorties: [[770, 520, 64], [840, 546, 64], [910, 518, 64], [800, 574, 56], [880, 580, 56]] } },
    { id: 'coeur', nom: 'Le cœur de la grotte',
      v: { d: [X(40, 872, 112, { c: 'bleu', n: 5, s: 20 }), X(376, 872, 106, { c: 'lilas', n: 5, s: 21 }), X(110, 888, 38, { c: 'rose', n: 3, s: 22 }), X(310, 888, 40, { c: 'menthe', n: 3, s: 23 })], p: [['zv_ange', 120, 552, 34, 'va'], ['zn_papillon', 206, 806, 32, 'va', 1]], sorties: [[158, 838, 38], [206, 856, 38], [254, 838, 38], [180, 874, 32], [232, 876, 32]] },
      h: { d: [X(64, 584, 180, { c: 'bleu', n: 6, s: 20 }), X(1084, 584, 176, { c: 'lilas', n: 6, s: 21 }), X(740, 592, 70, { c: 'rose', n: 3, s: 22 }), X(984, 594, 72, { c: 'menthe', n: 3, s: 23 })], p: [['zv_ange', 960, 330, 56, 'va'], ['zn_papillon', 900, 430, 50, 'va', 1]], sorties: [[800, 522, 62], [866, 548, 62], [930, 522, 62], [826, 576, 54], [900, 580, 54]] } },
    { id: 'givre', nom: 'La salle de givre',
      v: { d: [['bloc', 52, 876, 74, 52, 1], ['bloc', 112, 886, 44, 30, 2], ['neigee', 214, 890, 130, 20, 1], X(376, 874, 84, { c: 'glace', n: 5, s: 24 }), X(312, 888, 40, { c: 'bleu', n: 3, s: 25 })], p: [['zv_ange', 280, 552, 36, 'va', 1], ['zv_platy', 210, 808, 32, 'va']] },
      h: { d: [['bloc', 64, 586, 110, 78, 1], ['bloc', 750, 588, 96, 66, 2], ['neigee', 900, 604, 260, 36, 1], X(1080, 584, 150, { c: 'glace', n: 6, s: 24 }), X(970, 592, 70, { c: 'bleu', n: 3, s: 25 })], p: [['zv_ange', 940, 330, 56, 'va', 1], ['zv_platy', 880, 450, 50, 'va']] } },
    { id: 'plage', nom: 'La plage de glace bleue',
      v: { d: [['neigee', 210, 894, 330, 30, 3], ['bloc', 60, 872, 86, 60, 3], ['bloc', 356, 878, 72, 48, 4], ['bloc', 296, 888, 40, 26, 5], ['etoile', 140, 884, 13, { c: '#ffd27a' }]], p: [['zn_gramma', 120, 552, 32, 'va'], ['zv_hippo', 236, 806, 36, 'flotte', 1]], sorties: [[212, 840, 56]] },
      h: { d: [['neigee', 900, 608, 460, 46, 3], ['bloc', 60, 586, 120, 84, 3], ['bloc', 1070, 586, 130, 90, 4], ['bloc', 960, 594, 70, 46, 5], ['etoile', 760, 592, 21, { c: '#ffd27a' }]], p: [['zn_gramma', 940, 320, 50, 'va'], ['zv_hippo', 980, 450, 58, 'flotte', 1]], sorties: [[862, 526, 92]] } },
    { id: 'riviere', nom: 'La rivière sous la glace',
      v: { d: [['filet', -40, 716, 520, 40, 5], ['filet', -60, 752, 540, 34, 6], ['bloc', 372, 876, 72, 48, 6], X(40, 878, 60, { c: 'menthe', n: 4, s: 26 }), ['coque', 318, 886, 13, { rot: .2 }]], p: [['zn_papillon', 130, 552, 34, 'va'], ['zv_platy', 300, 800, 32, 'va']], sorties: [[122, 834, 40], [174, 852, 40], [226, 834, 40], [278, 852, 40]] },
      h: { d: [['filet', 60, 392, 1180, 54, 5], ['filet', 20, 440, 1240, 46, 6], ['bloc', 1086, 586, 110, 74, 6], X(56, 588, 110, { c: 'menthe', n: 5, s: 26 })], p: [['zn_papillon', 940, 320, 54, 'va'], ['zv_platy', 1000, 430, 50, 'va']], sorties: [[776, 522, 62], [846, 548, 62], [916, 522, 62], [984, 550, 60]] } },
    { id: 'paroi', nom: 'La paroi de cristal rose',
      v: { d: [X(44, 874, 96, { c: 'rose', n: 5, s: 27 }), X(372, 876, 86, { c: 'rose', n: 5, s: 28 }), ['fleurc', 116, 884, 44, { c: 'lilas', s: 4 }], ['fleurc', 300, 886, 40, { c: 'rose', s: 7 }], ['galets', 208, 888, 5, 24, { r0: 4, r1: 7 }]], p: [['zn_gramma', 206, 808, 32, 'va', 1], ['zv_ange', 130, 552, 36, 'va']] },
      h: { d: [X(64, 584, 160, { c: 'rose', n: 6, s: 27 }), X(1080, 586, 150, { c: 'rose', n: 6, s: 28 }), ['fleurc', 760, 588, 90, { c: 'lilas', s: 4 }], ['fleurc', 960, 594, 70, { c: 'rose', s: 7 }]], p: [['zn_gramma', 870, 450, 50, 'va', 1], ['zv_ange', 940, 320, 56, 'va']] } },
    { id: 'loin', nom: 'Le fond du jardin de cristaux',
      v: { d: [X(28, 876, 72, { c: 'menthe', n: 4, s: 29 }), X(92, 886, 50, { c: 'bleu', n: 3, s: 30 }), X(328, 884, 56, { c: 'lilas', n: 4, s: 31 }), X(388, 874, 92, { c: 'menthe', n: 5, s: 32 }), ['etoile', 206, 886, 14, { c: '#ffb765' }], ['coque', 256, 888, 12, { rot: -.2 }]], p: [['zv_platy', 206, 806, 34, 'va'], ['zn_papillon', 290, 552, 34, 'va', 1]] },
      h: { d: [X(50, 588, 130, { c: 'menthe', n: 5, s: 29 }), X(750, 588, 100, { c: 'bleu', n: 4, s: 30 }), X(980, 592, 90, { c: 'lilas', n: 4, s: 31 }), X(1096, 584, 150, { c: 'menthe', n: 6, s: 32 }), ['etoile', 868, 592, 22, { c: '#ffb765' }]], p: [['zv_platy', 870, 460, 52, 'va'], ['zn_papillon', 960, 330, 54, 'va', 1]] } },
    { id: 'fonte', nom: 'Le plafond qui fond',
      v: { d: [['neigee', 90, 892, 200, 24, 5], X(384, 876, 64, { c: 'bleu', n: 4, s: 33 }), ['bloc', 56, 876, 56, 38, 7], ['mousseg', [[150, 846, 9], [176, 822, 6], [258, 850, 8], [300, 814, 6], [226, 800, 5]]], ['etoile', 306, 886, 12, { c: '#f7b0cc' }]], p: [['zv_hippo', 210, 838, 36, 'flotte'], ['zn_gramma', 290, 552, 32, 'va', 1]] },
      h: { d: [['neigee', 800, 606, 300, 38, 5], X(1090, 586, 120, { c: 'bleu', n: 5, s: 33 }), ['bloc', 60, 586, 100, 68, 7], ['mousseg', [[760, 520, 13], [820, 470, 9], [980, 500, 12], [1020, 440, 9], [930, 400, 7]]]], p: [['zv_hippo', 890, 500, 60, 'flotte'], ['zn_gramma', 950, 330, 50, 'va', 1]] } },
    { id: 'neige', nom: 'Le jardin de neige des manchots',
      v: { d: [['neigee', 206, 896, 420, 44, 7], ['igloo', 82, 876, 124, 1], ['boules', 336, 880, 26, 1], ['etoile', 282, 888, 11, { c: '#ffd27a' }]], p: [['zv_ange', 120, 552, 34, 'va'], ['zv_platy', 250, 800, 32, 'va', 1]], sorties: [[212, 836, 66]] },
      h: { d: [['neigee', 880, 610, 560, 64, 7], ['igloo', 1050, 588, 200, 1], ['boules', 780, 590, 40, 1], ['boules', 64, 588, 40, 2]], p: [['zv_ange', 940, 330, 54, 'va'], ['zv_platy', 800, 440, 50, 'va', 1]], sorties: [[890, 520, 100]] } },
    { id: 'aurore', nom: 'La fenêtre de l’aurore',
      v: { d: [X(42, 874, 78, { c: 'menthe', n: 4, s: 34 }), X(374, 872, 88, { c: 'lilas', n: 5, s: 35 }), X(118, 888, 38, { c: 'rose', n: 3, s: 36 }), ['neigee', 236, 892, 130, 16, 8]], p: [['zn_papillon', 206, 808, 34, 'va', 1], ['zv_ange', 290, 552, 34, 'va']] },
      h: { d: [X(60, 586, 130, { c: 'menthe', n: 5, s: 34 }), X(1086, 584, 150, { c: 'lilas', n: 6, s: 35 }), X(760, 592, 70, { c: 'rose', n: 3, s: 36 }), ['neigee', 920, 604, 240, 26, 8]], p: [['zn_papillon', 870, 450, 54, 'va', 1], ['zv_ange', 160, 330, 54, 'va']] } },
  ];
  /* ---- les choses des nouveaux lieux (27 déc.) ---- */
  /* un bloc de glace coiffé de neige */
  P.prototype.bloc = function (x, y, w, h, s = 1) { y = this.Y(y); const g = this.g, r = hasard(s * 7 + 3), a = r(-.05, .05) * w, q = w * .16; this.ombre(x, y + 2, w * .56); const T = () => { g.beginPath(); g.moveTo(x - w / 2 + q * .6, y); g.quadraticCurveTo(x - w / 2, y, x - w / 2, y - q * .7); g.lineTo(x - w / 2 + a, y - h + q); g.quadraticCurveTo(x - w / 2 + a, y - h, x - w / 2 + a + q, y - h); g.lineTo(x + w / 2 + a - q, y - h); g.quadraticCurveTo(x + w / 2 + a, y - h, x + w / 2 + a, y - h + q); g.lineTo(x + w / 2, y - q * .7); g.quadraticCurveTo(x + w / 2, y, x + w / 2 - q * .6, y); g.closePath(); }; T(); g.fillStyle = this.deg(y - h, y, ['#e6f8ff', '#aadcf6', '#78b4e4']); g.fill(); g.lineWidth = Math.max(1.6, w * .024); g.strokeStyle = rgb('#4a86bd', .85); g.stroke(); this.trait([[x - w * .34, y - h * .5], [x - w * .34, y - h * .22]], w * .06, rgb('#ffffff', .85)); this.trait([[x + w * .02, y - h * .14], [x + w * .24, y - h * .5]], w * .035, rgb('#ffffff', .5));
    const Y = y - h, k = w * .13; g.beginPath(); g.moveTo(x - w * .54 + a, Y + k * .9); g.quadraticCurveTo(x - w * .56 + a, Y - k * .7, x - w * .3 + a, Y - k * .7); g.quadraticCurveTo(x + a, Y - k * 1.3, x + w * .3 + a, Y - k * .7); g.quadraticCurveTo(x + w * .56 + a, Y - k * .7, x + w * .54 + a, Y + k * .9); g.quadraticCurveTo(x + w * .48 + a, Y + k * 1.7, x + w * .38 + a, Y + k * .7); g.quadraticCurveTo(x + w * .22 + a, Y + k * 2.2, x + w * .1 + a, Y + k * .7); g.quadraticCurveTo(x - w * .06 + a, Y + k * 1.7, x - w * .18 + a, Y + k * .7); g.quadraticCurveTo(x - w * .32 + a, Y + k * 2, x - w * .4 + a, Y + k * .8); g.quadraticCurveTo(x - w * .5 + a, Y + k * 1.6, x - w * .54 + a, Y + k * .9); g.closePath(); g.fillStyle = this.deg(Y - k, Y + k * 2, ['#ffffff', '#e8f3ff']); g.fill(); g.lineWidth = Math.max(1.3, w * .018); g.strokeStyle = rgb('#8dbbe2', .9); g.stroke(); };
  /* une butte de neige, douce */
  P.prototype.neigee = function (x, y, l, h, s = 1) { y = this.Y(y); const g = this.g, r = hasard(s * 11 + 2), T = [[x - l * .56, y + 8]]; for (let i = 0; i <= 10; i++) { const u = i / 10; T.push([x + (u - .5) * l, y - h * Math.pow(Math.sin(Math.PI * (.04 + .92 * u)), .9) * r(.82, 1.08)]); } T.push([x + l * .56, y + 8], [x, y + 14]); this.tour(T); g.fillStyle = this.deg(y - h, y + 10, ['#ffffff', '#f1f7ff', '#cbdcf5']); g.fill(); for (let i = 0; i < l / 26; i++) this.ov(x + r(-.4, .4) * l, y - h * r(.1, .5), r(1, 2), r(.8, 1.5), rgb('#b9d2f2', .8)); };
  /* des étoiles de givre sur la paroi : six branches entières */
  P.prototype.givres = function (L) { const g = this.g; for (const [x, y0, R] of L) { const y = this.Zv && this.v ? y0 : y0; g.save(); g.translate(x, y); g.rotate(x * .013); g.lineCap = 'round'; for (const [w, c] of [[.13, rgb('#8fb8e6', .55)], [.065, rgb('#ffffff', .95)]]) { g.lineWidth = R * w; g.strokeStyle = c; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, X = Math.cos(a), Y = Math.sin(a); g.moveTo(0, 0); g.lineTo(X * R, Y * R); for (const [u, l] of [[.45, .3], [.72, .22]]) for (const e of [-1, 1]) { g.moveTo(X * R * u, Y * R * u); g.lineTo(X * R * u + Math.cos(a + e * .9) * R * l, Y * R * u + Math.sin(a + e * .9) * R * l); } } g.stroke(); } g.restore(); } };
  /* de grandes gouttes de glace au plafond, rondes au bout, avec leur goutte d'eau */
  P.prototype.stalactites = function (L) { const g = this.g, y0 = -6; for (const [x, h, s] of L) { const w = h * .3; g.beginPath(); g.moveTo(x - w, y0); g.quadraticCurveTo(x - w * .35, y0 + h * .4, x - w * .14, y0 + h * .92); g.quadraticCurveTo(x, y0 + h * 1.05, x + w * .14, y0 + h * .92); g.quadraticCurveTo(x + w * .35, y0 + h * .4, x + w, y0); g.closePath(); g.fillStyle = this.deg(0, h, ['#ffffff', '#c4ebff', '#8ccaf2']); g.fill(); g.lineWidth = 1.8; g.strokeStyle = rgb('#5b9bd0', .8); g.stroke(); this.trait(this.courbe([[x - w * .45, y0 + h * .1], [x - w * .2, y0 + h * .4], [x - w * .06, y0 + h * .74]], 8), Math.max(1.5, w * .12), rgb('#ffffff', .95)); if (s % 2) { const Y = y0 + h * (1.16 + s % 3 * .06), r = w * .13; g.beginPath(); g.moveTo(x, Y - r * 1.9); g.quadraticCurveTo(x + r * 1.2, Y - r * .2, x + r, Y + r * .3); g.arc(x, Y + r * .3, r, 0, Math.PI); g.quadraticCurveTo(x - r * 1.2, Y - r * .2, x, Y - r * 1.9); g.closePath(); g.fillStyle = rgb('#d6f4ff'); g.fill(); g.lineWidth = 1.2; g.strokeStyle = rgb('#5b9bd0', .8); g.stroke(); } } };
  /* quelques bulles claires */
  P.prototype.mousseg = function (L) { const g = this.g; for (const [x, y0, r] of L) { const y = this.Y(y0); this.ov(x, y, r, r, this.deg(y - r, y + r, ['rgba(255,255,255,.75)', 'rgba(220,244,255,.35)', 'rgba(160,210,240,.55)'])); g.lineWidth = Math.max(1, r * .12); g.strokeStyle = rgb('#ffffff', .9); g.stroke(); this.ov(x - r * .35, y - r * .38, r * .26, r * .18, '#ffffff'); } };
  /* l'igloo des manchots */
  P.prototype.igloo = function (x, y, w, s = 1) { y = this.Y(y); const g = this.g, R = w * .42, h = w * .5; this.ombre(x, y + 2, w * .56); const D0 = () => { g.beginPath(); g.moveTo(x - R, y); g.bezierCurveTo(x - R * 1.06, y - h * 1.28, x + R * 1.06, y - h * 1.28, x + R, y); g.closePath(); }; D0(); g.fillStyle = this.deg(y - h, y, ['#ffffff', '#e6f1ff', '#b3cdf0']); g.fill(); g.save(); D0(); g.clip(); g.lineCap = 'round'; g.lineWidth = Math.max(1.4, w * .013); g.strokeStyle = rgb('#8fb0dd', .85); for (const [i, k] of [[1, .24], [2, .48], [3, .72]]) { const Y = y - h * k; g.beginPath(); g.moveTo(x - R * 1.1, Y + h * .05); g.quadraticCurveTo(x, Y - h * .09, x + R * 1.1, Y + h * .05); g.stroke(); const n = 6 - i; for (let q = 0; q <= n; q++) { const X = x + ((q + (i % 2 ? .5 : 0)) / n * 2 - 1) * R; g.beginPath(); g.moveTo(X, Y - h * .02); g.lineTo(X + (X - x) * .06, Y + h * .22); g.stroke(); } } g.restore(); D0(); g.lineWidth = Math.max(1.8, w * .018); g.strokeStyle = rgb('#6a8fc6', .9); g.stroke();
    const X = x + w * .2, a = w * .19, b = w * .27; for (const [k, f, c] of [[1, this.deg(y - b, y, ['#ffffff', '#c6daf5']), '#6a8fc6'], [.68, this.deg(y - b * .7, y, ['#3a5f9c', '#5b86c0']), '#46699f']]) { g.beginPath(); g.moveTo(X - a * k, y); g.bezierCurveTo(X - a * k * 1.05, y - b * k * 1.3, X + a * k * 1.05, y - b * k * 1.3, X + a * k, y); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = rgb(c, .9); g.stroke(); } this.trait(this.courbe([[x - R * .72, y - h * .42], [x - R * .5, y - h * .72], [x - R * .15, y - h * .88]], 8), w * .03, rgb('#ffffff', .95)); };
  /* trois boules de neige posées en tas */
  P.prototype.boules = function (x, y, r, s = 1) { y = this.Y(y); const g = this.g; this.ombre(x, y + 1, r * 2.1); for (const [a, b, k] of [[-1, 0, 1], [1, 0, .92], [0, 1.45, .84]]) { const R = r * k, X = x + a * r * .98, Y = y - R - b * r; this.ov(X, Y, R, R, this.deg(Y - R, Y + R, ['#ffffff', '#eef5ff', '#b7cdee'])); g.lineWidth = Math.max(1.5, r * .07); g.strokeStyle = rgb('#7f9fd0', .9); g.stroke(); this.ov(X - R * .34, Y - R * .4, R * .28, R * .18, '#ffffff'); } };
  /* l'aurore, dans l'ouverture : trois rideaux de lumière qui ondulent d'un bord à l'autre, et quelques étoiles */
  P.prototype.aurore = function (x, y, a, h) { y = this.Y(y); this.aurores = 1; const g = this.g, r = hasard(17); g.save(); g.beginPath(); g.ellipse(x, y, a, h, 0, 0, 7); g.clip(); for (let i = 0; i < 26; i++) this.ov(x + r(-1, 1) * a, y + r(-1, .5) * h, r(.7, 1.7), r(.7, 1.7), rgb('#ffffff', r(.5, .95))); for (const [k, c, d, p] of [[-.42, '#ff9ccb', .62, 0], [-.12, '#a79bff', .7, 1.7], [.2, '#7ff0d0', .8, 3.1]]) { const Q = u => y + h * (k + .2 * Math.sin(u * 5.2 + p) + .08 * Math.sin(u * 11 + p)), n = 44; for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1.2) / n, X0 = x + (u0 * 2 - 1) * a * 1.05, X1 = x + (u1 * 2 - 1) * a * 1.05, Y0 = Q(u0), Y1 = Q(u1), H = h * d * (.8 + .2 * Math.sin(i * 1.3 + p)); g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1, Y1); g.lineTo(X1, Y1 - H); g.lineTo(X0, Y0 - H); g.closePath(); g.fillStyle = this.deg(Y0 - H, Y0, [rgb(c, 0), rgb(c, .32), rgb(c, .72)]); g.fill(); } g.lineCap = 'round'; const C = [...Array(n + 1)].map((_, i) => [x + (i / n * 2 - 1) * a * 1.05, Q(i / n)]); this.trait(C, Math.max(2, h * .035), rgb('#ffffff', .75)); } g.restore(); };

  /* ---- les fonds : la même grotte partout. Mur du fond, ouvertures, voûte, sable ; ce qui change : d'où vient la lumière, et la salle ---- */
  const salle = (t, { tons, s = 1, jour, trous = [], voute = null, pend = [], pans = [0, 0], sable = ['#f4f6ff', '#b9c6ec'], avant }) => { const b = !t.v, y0 = b ? 452 : 688; t.brume = '#8fb0e6'; t.roc = ['#a9bff0', '#6f88cc']; t.mur(y0, { tons, s, jour }); for (const [x, y, a, h, o] of trous) t.ouverture(x, y, a, h, o); const [h, a] = voute || (b ? [40, 70] : [30, 46]); t.lointain(y0 + 4, b ? 74 : 50, mix(tons[1], tons[2], .7), .85, s, b ? 120 : 74); t.lointain(y0 + 6, b ? 40 : 28, noir(tons[2], .1), .5, s + 9, 60); if (avant) avant(b, y0); t.voute(h * 1.5, a * 1.2, { c: '#9db5ee', s: s + 30 }); t.voute(h, a, { s, c: '#7f99e2' }); t.pendants(pend.map(([x, , ...q]) => q[0] < 45 && !b ? null : [x, ...q]).filter(Boolean));
    t.sable(x => y0 + (b ? 9 : 7) * Math.sin(x / (b ? 130 : 74) + s * 1.7) + (b ? 4 : 3) * Math.sin(x / 31 + s), { s, clair: sable[0], fonce: sable[1], brume: '#a9c0ee', reflets: .55 }); if (pans[0]) t.flanc(-1, pans[0], { s: s + 3, c: '#7c95dc' }); if (pans[1]) t.flanc(1, pans[1], { s: s + 8, c: '#7c95dc' }); };
  const OUEST = ['#b3cdf7', '#93afea', '#7b92d6'], NUIT = ['#8fa6e6', '#7f96dc', '#7387cd'], ROSEE = ['#c3c6f6', '#a5aaea', '#868fd6'], VERTE = ['#aedcf0', '#8cb9e6', '#738fd2'];
  const FOND = [
    t => { const b = !t.v; salle(t, { s: 1, tons: OUEST, jour: [.7, .3], trous: [b ? [860, 190, 230, 150, { s: 2 }] : [262, 96, 150, 92, { s: 2 }]], pend: b ? [[330, 44, 70, 'bleu', 4]] : [[60, 34, 44, 'bleu', 4]], pans: b ? [46, 0] : [20, 0] }); t.rai(b ? 860 : 262, b ? 220 : 120, b ? 260 : 160, b ? 330 : 560, b ? -160 : -90, .3); },
    t => { const b = !t.v, x = b ? 900 : 206, y = b ? 170 : 88, R = b ? 118 : 76; salle(t, { s: 2, tons: NUIT, jour: [x / t.W, .25], trous: [[x, y, R, R, { s: 6, eau: ['#fffef4', '#e9fbff', '#b9ecf6', '#8fd0ea'], fond: 0, banc: 1, force: .95, halo: '#fffbe0', irr: .025 }]], voute: b ? [26, 36] : [16, 22], pans: b ? [40, 40] : [16, 16] }); t.rai(x, y + R * .4, R * 1.5, b ? 360 : 640, 0, .32, '#fffbe6'); },
    t => { const b = !t.v; salle(t, { s: 3, tons: ROSEE, jour: [.6, .8], trous: [b ? [960, 372, 96, 84, { s: 4, banc: 0 }] : [260, 640, 62, 58, { s: 4, banc: 0 }], b ? [170, 130, 70, 52, { s: 9 }] : [84, 96, 46, 40, { s: 9 }]], pend: b ? [[620, 50, 90, 'lilas', 7], [1060, 44, 66, 'rose', 5]] : [[300, 36, 62, 'lilas', 7], [372, 30, 40, 'rose', 5]] }); },
    t => { const b = !t.v; salle(t, { s: 4, tons: ['#8ea2e4', '#8098de', '#7a8fd6'], jour: [.3, .9], trous: [b ? [150, 340, 80, 70, { s: 3, banc: 0 }] : [40, 610, 44, 50, { s: 3, banc: 0 }]], voute: b ? [70, 60] : [58, 44] }); t.luisants(b ? 74 : 46, b ? 170 : 150, { s: 3 }); },
    t => { const b = !t.v; salle(t, { s: 5, tons: VERTE, jour: [.2, .2], trous: [b ? [190, 170, 120, 100, { s: 8 }] : [96, 92, 74, 62, { s: 8 }], b ? [1010, 300, 56, 46, { s: 5, banc: 0 }] : [344, 108, 34, 30, { s: 5, banc: 0 }]], pans: b ? [0, 54] : [0, 20] }); t.rai(b ? 190 : 96, b ? 190 : 110, b ? 150 : 90, b ? 350 : 560, b ? 150 : 90, .3); },
    t => { const b = !t.v; salle(t, { s: 6, tons: OUEST, jour: [.4, .3], trous: [b ? [820, 250, 250, 130, { s: 11 }] : [206, 104, 156, 70, { s: 11 }]], pend: b ? [[120, 44, 96, 'lilas', 5], [470, 40, 60, 'glace', 4], [1090, 46, 100, 'bleu', 8]] : [[34, 32, 58, 'lilas', 5], [380, 32, 62, 'bleu', 8]] }); },
    t => { const b = !t.v, x = b ? 900 : 206; salle(t, { s: 7, tons: VERTE, jour: [x / t.W, .1], trous: [[x, b ? 40 : 26, b ? 170 : 100, b ? 56 : 40, { s: 12, eau: ['#fffff2', '#e4fff6', '#b2f0e8', '#86d8de'], fond: 0, banc: 0, force: 1 }]], voute: b ? [20, 30] : [10, 16], pans: b ? [50, 50] : [22, 22] }); t.rai(x, b ? 30 : 20, b ? 250 : 150, b ? 560 : 850, 0, .55, '#fbfff0'); },
    t => { const b = !t.v; salle(t, { s: 8, tons: ROSEE, jour: [.75, .3], trous: [b ? [980, 200, 130, 100, { s: 13 }] : [322, 96, 74, 58, { s: 13 }]], pend: b ? [[220, 44, 80, 'menthe', 6]] : [[56, 32, 50, 'menthe', 6]], sable: ['#fbf4ea', '#d3c6d8'] }); t.chaine(b ? [[840, -10], [850, 160], [836, 330], [850, 470]] : [[214, -10], [220, 60], [206, 130], [224, 400], [214, 700]], b ? 8 : 5.5, '#8093b8'); t.butte(b ? 850 : 214, t.Y(b ? 468 : 698), b ? 26 : 18, 6, 3); },
    t => { const b = !t.v; salle(t, { s: 9, tons: ['#cfc8f6', '#b0a9ea', '#8d92d8'], jour: [.5, .3], trous: [b ? [880, 190, 150, 90, { s: 14 }] : [130, 98, 84, 54, { s: 14 }]], pend: b ? [[420, 42, 74, 'rose', 7], [1080, 44, 84, 'lilas', 5]] : [[300, 34, 54, 'rose', 7], [372, 30, 40, 'lilas', 4]] }); t.rai(b ? 880 : 130, b ? 210 : 116, b ? 170 : 100, b ? 340 : 560, b ? -60 : 60, .28, '#fff4ff'); },
    t => { const b = !t.v; salle(t, { s: 10, tons: ['#c2daf8', '#a2c0f0', '#8aa3e0'], jour: [.5, .6], trous: [b ? [160, 180, 96, 80, { s: 15 }] : [64, 100, 50, 46, { s: 15 }], b ? [1000, 350, 90, 72, { s: 16, banc: 0 }] : [340, 96, 56, 48, { s: 16, banc: 0 }]], pend: b ? [[640, 44, 60, 'glace', 4]] : [[206, 32, 48, 'glace', 4]], sable: ['#f6faff', '#bccdf0'] }); },
    t => { const b = !t.v; salle(t, { s: 11, tons: OUEST, jour: [.2, .2], trous: [b ? [200, 150, 110, 84, { s: 17 }] : [92, 94, 66, 52, { s: 17 }]], pend: b ? [[720, 44, 70, 'bleu', 5]] : [[330, 32, 46, 'bleu', 5]], pans: b ? [0, 60] : [0, 26], avant: (b, y0) => { if (b) t.glissoire(1170, 250, 720, y0 + 22, 40, { s: 4 }); else t.glissoire(430, 560, 60, y0 + 18, 26, { s: 4 }); } }); },
    t => { const b = !t.v; salle(t, { s: 12, tons: ['#9db4ee', '#8aa0e4', '#7b8dd6'], jour: [.5, .4], trous: [b ? [900, 262, 180, 150, { s: 18, eau: ['#8fdcec', '#4fa4cc', '#3468a8', '#2b4688'], halo: '#bfe9ff', banc: 0 }] : [206, 104, 118, 84, { s: 18, eau: ['#8fdcec', '#4fa4cc', '#3468a8', '#2b4688'], halo: '#bfe9ff', banc: 0 }]], pend: b ? [[200, 48, 110, 'bleu', 5], [430, 42, 70, 'lilas', 7], [1100, 48, 120, 'lilas', 8]] : [[40, 34, 70, 'bleu', 5], [376, 34, 72, 'lilas', 8]] }); t.luisants(b ? 26 : 16, b ? 90 : 70, { s: 8 }); },
    t => { const b = !t.v; salle(t, { s: 13, tons: ['#dcecfc', '#bcd6f4', '#9dbce8'], jour: [.6, .3], trous: [b ? [880, 190, 170, 110, { s: 21 }] : [286, 98, 92, 62, { s: 21 }]], pend: b ? [[140, 46, 96, 'glace', 4], [440, 42, 70, 'glace', 7], [1100, 46, 90, 'glace', 5]] : [[36, 34, 60, 'glace', 4], [150, 30, 44, 'glace', 7]], sable: ['#ffffff', '#c6d9f2'] }); t.givres(b ? [[260, 300, 60], [610, 170, 44], [1080, 330, 50], [530, 110, 28], [90, 410, 38]] : [[58, 150, 26], [152, 136, 19], [106, 100, 13], [392, 196, 18]]); },
    t => { const b = !t.v; salle(t, { s: 14, tons: ['#a8d4f6', '#83b8ec', '#6a9add'], jour: [.3, .2], trous: [b ? [170, 150, 160, 100, { s: 22 }] : [116, 92, 118, 66, { s: 22 }], b ? [1020, 330, 74, 56, { s: 23, banc: 0 }] : [348, 112, 38, 32, { s: 23, banc: 0 }]], sable: ['#f0faff', '#a9cbee'], pans: b ? [0, 44] : [0, 18] }); t.rai(b ? 170 : 116, b ? 170 : 110, b ? 200 : 120, b ? 360 : 560, b ? 120 : 80, .32); },
    t => { const b = !t.v; salle(t, { s: 15, tons: ['#b9e4ee', '#8fc4e4', '#759ed8'], jour: [.5, .1], trous: [b ? [640, 60, 420, 50, { s: 24, irr: .05 }] : [206, 74, 176, 52, { s: 24, irr: .06 }]], pend: b ? [[90, 44, 80, 'menthe', 5], [1090, 44, 84, 'glace', 6]] : [[22, 32, 46, 'menthe', 5], [394, 32, 46, 'glace', 6]], voute: b ? [16, 26] : [12, 18] }); t.rai(b ? 640 : 206, b ? 80 : 90, b ? 420 : 240, b ? 420 : 640, b ? 60 : 30, .3); },
    t => { const b = !t.v; salle(t, { s: 16, tons: ['#ffd9ea', '#eeb2d8', '#c493d2'], jour: [.4, .3], trous: [b ? [900, 180, 120, 86, { s: 25 }] : [74, 100, 62, 50, { s: 25 }]], pend: b ? [[180, 46, 110, 'rose', 5], [420, 42, 80, 'rose', 8], [1090, 46, 100, 'rose', 7]] : [[196, 34, 56, 'rose', 5], [286, 32, 62, 'rose', 8], [380, 32, 50, 'rose', 7]], sable: ['#fff4fa', '#e3bfdc'] }); },
    t => { const b = !t.v; salle(t, { s: 17, tons: ['#a6e0e4', '#7fbce0', '#6b93d4'], jour: [.8, .3], trous: [b ? [170, 330, 96, 80, { s: 26, banc: 0 }] : [330, 104, 78, 60, { s: 26 }]], pend: b ? [[330, 46, 90, 'menthe', 8], [700, 44, 76, 'bleu', 4], [1010, 46, 100, 'menthe', 5]] : [[40, 34, 56, 'menthe', 8], [132, 32, 48, 'bleu', 4], [220, 30, 40, 'menthe', 5]] }); t.luisants(b ? 22 : 14, b ? 120 : 110, { s: 14 }); },
    t => { const b = !t.v; salle(t, { s: 18, tons: ['#c4ecf8', '#9acdf0', '#7ea8e2'], jour: [.5, 0], trous: [b ? [930, 250, 110, 80, { s: 27, banc: 0 }] : [66, 120, 48, 40, { s: 27, banc: 0 }]], voute: b ? [34, 44] : [26, 32] }); t.stalactites(b ? [[90, 96, 1], [170, 70, 2], [260, 120, 3], [640, 84, 4], [720, 110, 5], [830, 74, 6], [1040, 120, 7], [1110, 80, 8]] : [[24, 74, 1], [134, 62, 2], [178, 92, 3], [226, 66, 4], [286, 96, 5], [338, 72, 6], [388, 90, 7]]); },
    t => { const b = !t.v; salle(t, { s: 19, tons: ['#d4e2fb', '#b0c8f2', '#93aee6'], jour: [.35, .3], trous: [b ? [170, 170, 120, 100, { s: 28 }] : [110, 98, 80, 62, { s: 28 }]], pend: b ? [[960, 44, 70, 'glace', 4], [1090, 44, 90, 'bleu', 6]] : [[322, 32, 46, 'glace', 4], [384, 32, 54, 'bleu', 6]], sable: ['#ffffff', '#c9d8f4'] }); t.givres(b ? [[420, 90, 30], [700, 200, 36], [1000, 280, 40]] : [[228, 72, 16], [264, 132, 20], [356, 142, 16]]); },
    t => { const b = !t.v, x = b ? 900 : 206, y = b ? 210 : 88, a = b ? 210 : 172, h = b ? 170 : 78; salle(t, { s: 20, tons: ['#9aa6e8', '#8591de', '#7480cf'], jour: [x / t.W, .2], trous: [[x, y, a, h, { s: 29, eau: ['#24386f', '#31508e', '#3c6ea8', '#4a8fbc'], fond: 0, banc: 0, halo: '#c9fff0', irr: .012 }]], voute: b ? [22, 30] : [12, 16], pans: b ? [36, 36] : [14, 14] }); t.aurore(x, y, a * .985, h * .975); t.rai(x, y + h * .4, a * 1.1, b ? 330 : 620, 0, .3, '#d6fff0'); },
  ];
  /* peint le lieu n° i sur une toile de W × H pixels, une seule fois */
  function peindre(g, W, H, i, sans) {
    const large = W > H * 1.05, t = new P(g, W, H, large), f = large ? L[i].h : L[i].v; g.save(); g.scale(t.k, t.k); FOND[i](t);
    for (const [o, x, y, ...a] of f.d) if (!(sans && sans.includes(o))) t[o](x, y, ...a);
    /* l'eau remplit tout : un voile très léger, plus clair en haut */
    g.fillStyle = t.deg(0, t.H, [rgb('#e6ffff', .12), rgb('#8fd4f0', .05), rgb('#6f9be0', .08)]); g.fillRect(0, 0, t.W, t.H); g.restore(); return t;
  }
  /* la nuit du difficile : la lune se montre dans la grande ouverture, et seulement là ; les cristaux et les étoiles du plafond luisent */
  P.luisant(1, 'cristaux', 'pendants', 'luisants', 'fleurc', 'aurore'); P.luisant(0, 'sillage', 'huitrel');
  L.nuit = { teinte: '#7f92e0', voile: .4, lune: 0, apres: t => { const T = t.trous.find(q => q[1] < t.H * .6); if (!T) return; const [x, y, a, b] = T, g = t.g, R = Math.min(b * .3, t.v ? 17 : 27), X = x + a * .2, Y = y + b * .16; g.save(); g.globalCompositeOperation = 'screen'; t.rond(X, Y, Math.max(a, b) * 1.9, '#a9bcff', .5, b * 2.6); g.restore(); if (t.aurores) return; t.rond(X, Y, R * 3, '#fff4d0', .55); t.ov(X, Y, R, R, rgb('#fff6da')); t.ov(X + R * .26, Y - R * .26, R * .21, R * .19, rgb('#e6d9b0', .7)); t.ov(X - R * .32, Y + R * .14, R * .15, R * .13, rgb('#e6d9b0', .6)); } };
  return { LIEUX: L, peindre };
});
};
