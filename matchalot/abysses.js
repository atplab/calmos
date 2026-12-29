/* Matchalot, abysses (généré, sources dans games/matchalot/mondes/abysses/) */
MCL.mondes.abysses = function (self) {
/* Place de chaque dessin dans img/pieces.webp : [x, y, largeur, hauteur]. Une case = 180 px. Fait par outils/monter.js. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaAtlas = v; })(typeof self !== 'undefined' ? self : this, { case: 180, d: {"coqb1":[0,0,624,624],"coqb2":[626,0,624,624],"coqc1":[0,626,624,624],"coqc2":[626,626,624,624],"coqb":[0,1252,624,624],"coqc":[626,1252,624,624],"sousmarin":[1252,1252,416,416],"epl00":[0,1878,416,416],"epl01":[418,1878,416,416],"epl10":[836,1878,416,416],"epl11":[1254,1878,416,416],"epl20":[0,2296,416,416],"epl21":[418,2296,416,416],"gourm0":[836,2296,624,416],"gourm1":[0,2714,624,416],"gperle":[626,2714,416,416],"dauh":[1044,2714,208,208],"dauv":[1254,2714,208,208],"tor":[1464,2714,208,208],"glo":[0,3132,208,208],"per":[210,3132,208,208],"sfanion":[420,3132,208,208],"soeuf":[630,3132,208,208],"seclos":[840,3132,208,208],"lampe":[1050,3132,208,208],"s":[1260,3132,208,208],"c":[1470,3132,208,208],"t":[0,3342,208,208],"p":[210,3342,208,208],"a":[420,3342,208,208],"tache":[630,3342,208,208],"dumbo":[840,3342,208,208],"lumi03":[1050,3342,208,208],"lumi13":[1260,3342,208,208],"lumi23":[1470,3342,208,208],"lumi00":[0,3552,208,208],"lumi01":[210,3552,208,208],"lumi02":[420,3552,208,208],"lumi10":[630,3552,208,208],"lumi11":[840,3552,208,208],"lumi12":[1050,3552,208,208],"lumi20":[1260,3552,208,208],"lumi21":[1470,3552,208,208],"lumi22":[0,3762,208,208],"chemin":[210,3762,208,208],"bulle":[420,3762,208,208],"sable":[630,3762,208,208],"geants0":[840,3762,208,208],"geants1":[1050,3762,208,208],"geantt0":[1260,3762,208,208],"geantt1":[1470,3762,208,208],"geantp0":[0,3972,208,208],"geantp1":[210,3972,208,208],"geantc0":[420,3972,208,208],"geantc1":[630,3972,208,208],"meduse0":[840,3972,208,208],"meduse1":[1050,3972,208,208],"dodo2":[1260,3972,208,208],"dodo1":[1470,3972,208,208],"dodo3":[0,4182,208,208],"rocher0":[210,4182,208,208],"rocher1":[420,4182,208,208],"rocher2":[630,4182,208,208],"rocherF":[840,4182,208,208],"lantern":[1050,4182,208,208],"hippob":[1260,4182,208,208],"hippor":[1470,4182,208,208],"hippod":[0,4392,416,208],"bouteille":[418,4392,208,208],"icombre":[628,4392,208,208],"ermab0":[838,4392,208,208],"ermab1":[1048,4392,208,208],"lanterneV":[1258,4392,208,208],"coqab":[1468,4392,208,208],"filet0":[0,4602,208,208],"filet1":[210,4602,208,208],"filet2":[420,4602,208,208],"iclien":[630,4602,208,208],"icrose":[840,4602,208,208],"nacre1":[1050,4602,208,208],"nacre2":[1260,4602,208,208],"timide":[1470,4602,208,208],"icraie":[0,4812,208,208],"boulel":[210,4812,208,208],"tortue":[420,4812,208,208],"clown":[630,4812,208,208],"loutre":[840,4812,208,208],"filou":[1050,4812,208,208],"petitm":[1260,4812,208,208],"lum0":[1470,4812,208,208],"lum1":[0,5022,208,208],"dauseul":[210,5022,260,170],"minil0":[472,5022,108,84],"minil1":[582,5022,108,84]} });
/* Matchalot, monde 6, « Les abysses » : les trois musiques qui jouent dans ses 10 niveaux. Moteur : aqm.js, gestes.js.
   Couleur du monde : le piano dans le grave, le kalimba et le vibraphone comme des lueurs, les violoncelles, des toms très ronds. Sombre et doux,
   jamais inquiétant. Les abysses sont dedans : les poissons-lanternes qui s'allument à contretemps, les méduses qui battent comme des cœurs, et la
   perle géante que Zeni trouve enfin, avec le chant du lagon qui revient. Mélodies, accords et arrangements écrits pour Matchalot. */
(function (R, f) { typeof module === "object" && module.exports ? (require("./gestes.js"), f(require("./aqm.js"))) : f(R.AQM); })(typeof self !== "undefined" ? self : this, function (A_) {
  "use strict";
  const { lire, acc, ARC, partition, gestes, grille } = A_,
    partie = (D, m) => { let s = 0; while (s + 1 < D.length && m >= D[s + 1]) s++; return [s, m - D[s]]; };

  /* =====================================================================================================================
     1. « Les poissons-lanternes » : mi mineur qui s'éclaire en sol majeur, 122 à la noire. Les petites lumières s'allument toujours après le
     temps, jamais là où on les attend. Au milieu, elles s'éteignent une à une, puis reviennent toutes. ===================================== */
  partition("lanternes", (() => {
    const K = acc({ Em: "E2 / G3 B3 E4 G4", G: "G2 / G3 B3 D4 G4", C: "C3 / G3 C4 E4 G4", D: "D2 / F#3 A3 D4 F#4", Am: "A2 / E3 A3 C4 E4", B7: "B2 / F#3 A3 D#4 F#4" }),
      A = "Em Em C D Em G Am B7", A2 = "Em Em C D Am B7 Em Em", B = "G D Em C G D C D",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60, 68],
      G = grille(`Em C Em D ${A} ${A2} ${B} ${A2} C D Em G C D Am B7 ${B} ${A2} ${B} C D Em Em`, K),
      T = lire("r E5 r G5/2 F#5 E5 B4 | D5 E5/3 r/4 | r E5 r G5/2 A5 G5 E5 | F#5 D5/3 r/4 | r B4 r E5/2 F#5 G5 E5 | D5/2 B4/2 G4/2 r/2 | C5 E5 A5/2 G5 E5 C5/2 | D#5/3 F#5/3 r/2"),
      T2 = lire("r E5 r G5/2 F#5 E5 B4 | D5 E5/3 r/4 | r E5 r G5/2 A5 G5 E5 | F#5 D5/3 r/4 | C5 E5 A5/2 G5 E5 C5/2 | B4 D#5 F#5/2 A5 F#5 D#5/2 | E5/2 G5 E5 B4 G4 E5/2 | E5/3 r/5"),
      ECHO = lire("| r/5 G4 r B4 | | r/5 A4 r D5 | | | | r/6 A4 B4"),
      N = lire("B4/2 D5 G5 F#5/2 D5/2 | A4/2 D5 F#5 E5/2 D5/2 | B4/2 E5 G5 F#5/2 E5/2 | G5/2 E5/2 C5/4 | B4/2 D5 G5 A5/2 G5/2 | F#5/3 E5 D5/4 | E5/2 G5 E5 C5/2 E5/2 | D5/6 r/2"),
      Nb = lire("G4/4 B4/4 | F#4/4 A4/4 | G4/4 B4/4 | E4/4 G4/4 | D4/4 G4/4 | A4/4 F#4/4 | G4/4 E4/4 | F#4/4 A4/4"),
      NOIR = lire("E5/4 G5/4 | F#5/8 | G5/4 E5/4 | B4/8 | C5/4 E5/4 | A4/8 | C5/4 A4/4 | B4/4 D#5/2 F#5/2"),
      FIN = lire("E5/2 G5 E5 C5/4 | D5/2 F#5/2 A5/4 | G5/2 E5/2 B4/4 | r/8");
    return {
      nom: "Les poissons-lanternes", bpm: 122, clair: 1.3, t: 8, lilt: 0.04, mesures: 72, sections: S.slice(1), penta: [4, 7, 9, 11, 2], niveau: 1.8,
      accords: G,
      fond: (m) => { const [s, k] = partie(S, m); return s === 5 ? (k < 6 ? [0.8, 1] : [0.9, 0.95]) : [[0.6, 0.6], [0.6, 0.6], [0.75, 0.7], [1.1, 1], [0.75, 0.7], 0, [1.15, 1], [0.9, 0.8], [1.25, 1.1], [0.8, 0.7]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 9 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m),
          /* les lueurs : toujours à contretemps, chacune son coin */
          lueurs = (f, P = m & 1 ? [1, 3, 6, 7] : [1, 4, 5, 7]) => { const Z = g.Z(64, 79), n = m * 3 + tour * 2; P.forEach((i, q) => note(i, q & 1 ? "vibra" : "kalimba", Z[(n + q * 2) % Z.length], f * r * (q === 1 ? 0.95 : 0.75), 1.1, [-0.6, 0.6, -0.25, 0.3][q], "perles")); },
          grave_ = (f) => g.court("piano", 45, 69, [0, null, 2, null, 3, null, 2, 1], f, { c: 0.1, large: 0.5, d: 2, acc: [4] }),
          pince = (f) => g.gratte("pizz", 59, 74, 2, [[1.5, 0.4], [3, 0.85], [6, 0.8]], 0.95 * f, { c: 0.32, e: 0.03, sens: 1 }),
          basse = (f, vif = 1) => g.basse(vif ? [[0, "b", 0.9, 1.4], [2, "b", 0.4, 0.8], [3, "q", 0.62, 1.4], [6, "b", 0.66, 1.4]] : [[0, "b", 0.85, 6]], f),
          /* des congas et un bongo qui se répondent, comme des bulles dans le noir */
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 12: "X...o...", 2: "...x..x.", 16: k & 1 ? ".o..x..o" : ".o..x.o.", 3: "..,..,.o" } : plein ? { 12: "X...o...", 2: "...x..o.", 16: ".o..x..," } : { 12: "x.......", 16: ".o..o..." }, f);
        if (s === 0) { grave_(0.6); lueurs(0.62, k < 2 ? [k ? 3 : 1, 6] : undefined); k > 1 && basse(0.75, 0); k > 1 && rythme(0.44, 0); }
        else if (s === 1) { grave_(0.5); basse(0.92); rythme(0.52, k > 3 ? 1 : 0); g.chant(T[k], impair ? "marimba" : "clarinette", impair ? 1.05 : 0.95, { c: -0.05, court: 1 }); lueurs(0.4); g.chant(ECHO[k], "vibra", 0.5, { c: 0.45, g: "reponse" }); }
        else if (s === 2) { grave_(0.44); pince(0.7); basse(1); rythme(0.58); g.chant(T2[k], impair ? "flute" : "marimba", impair ? 0.86 : 1.05, { c: 0.08, court: 1 }); g.chant(T2[k], "clarinette", 0.48, { c: -0.3, g: "reponse", o: -12, court: 1 }); lueurs(0.38); }
        else if (s === 3) { grave_(0.42); pince(0.66); basse(1.04); rythme(0.62, 2); g.chant(N[k], "violons", 0.88, { c: -0.08 }); g.chant(N[k], impair ? "clarinette" : "flute", 0.5, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.54, { c: -0.32, g: "reponse", o: -12 }); lueurs(0.38); }
        else if (s === 4) { grave_(0.46); pince(0.7); basse(1.02); rythme(0.6); g.chant(T2[k], impair ? "clarinette" : "guitare", impair ? 0.95 : 1.1, { c: -0.05, court: 1 }); g.chant(T2[k], "vibra", 0.4, { c: 0.35, g: "reponse" }); lueurs(0.36); g.chant(ECHO[k], "flute", 0.42, { c: 0.4, g: "reponse" }); }
        else if (s === 5) {
          /* le noir : quatre lumières, trois, deux, une… puis toutes */
          k < 6 ? lueurs(0.52, [1, 4, 6, 7].slice(0, Math.max(1, 4 - k))) : lueurs(0.5, k === 7 ? [1, 3, 5, 7] : [1, 3, 6, 7]); g.chant(NOIR[k], "violoncelles", 0.78, { c: 0.05, o: -12, gl: -1 }); tour && g.chant(NOIR[k], "clarinette", 0.34, { c: -0.25, g: "reponse" });
          grave_(0.34 + 0.02 * k); basse(0.72, k > 4); k > 4 && rythme(0.4 + 0.06 * (k - 5), 0); k === 7 && g.perc({ 2: "........o.x.x.X.", 12: "....o...o...x..X" }, 0.5);
        } else if (s === 6) { grave_(0.44); pince(0.7); basse(1.08); rythme(0.66, 2); g.chant(N[k], impair ? "violons" : "flute", 0.9, { c: 0.08 }); g.chant(N[k], impair ? "flute" : "violons", 0.6, { c: -0.18 }); g.chant(Nb[k], "clarinette", 0.48, { c: 0.35, g: "reponse" }); g.chant(Nb[k], "violoncelles", 0.5, { c: -0.35, g: "reponse", o: -12 }); lueurs(0.38); }
        else if (s === 7) { grave_(0.46); pince(0.74); basse(1.06); rythme(0.66); g.chant(T2[k], "flute", 0.94, { c: 0.12, court: 1 }); g.chant(T2[k], "marimba", 0.7, { c: -0.2, g: "reponse" }); g.chant(T2[k], "clarinette", 0.55, { c: -0.35, g: "reponse", o: -12, court: 1 }); lueurs(0.38); }
        else if (s === 8) { grave_(0.48); pince(0.76); basse(1.12); rythme(0.74, 2); g.chant(N[k], "violons", 0.92, { c: -0.1 }); g.chant(N[k], "flute", 0.64, { c: 0.15 }); g.chant(N[k], "marimba", 0.45, { c: 0.42, g: "reponse" }); g.chant(Nb[k], "violoncelles", 0.58, { c: -0.35, g: "reponse", o: -12 }); lueurs(0.42); }
        else { grave_(0.46 - 0.04 * k); k < 3 && basse(0.88, k < 2); k < 3 && rythme(0.48, k < 2 ? 1 : 0); g.chant(FIN[k], "clarinette", 0.86, { c: 0 }); lueurs(0.42 - 0.03 * k, k === 3 ? [1, 4] : undefined); }
      },
    };
  })());

  /* =====================================================================================================================
     2. « Le ballet des méduses » : ré majeur, 110 à la noire. Les méduses battent deux fois, puis se laissent porter : deux accords doux, un
     arpège qui monte. Au refrain, les cordes pincées dansent sur la pointe. Au milieu, la grande méduse rose passe. ======================== */
  partition("meduses", (() => {
    const K = acc({ D: "D2 / F#3 A3 D4 F#4", Bm: "B2 / F#3 B3 D4 F#4", G: "G2 / G3 B3 D4 G4", A: "A2 / E3 A3 C#4 E4", Em: "E2 / G3 B3 E4 G4", As: "A2 / E3 A3 D4 E4", Fm: "F#2 / F#3 A3 C#4 F#4" }),
      A = "D D Bm Bm G A D As", A2 = "D D Bm Bm G A D D", B = "Em A D Bm Em Fm G A",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60],
      G = grille(`D Bm G A ${A} ${A2} ${B} ${A2} G D Em Bm G D Em A ${B} ${A2} G A D D`, K),
      T = lire("F#5/4 E5 D5/3 | A4/6 r/2 | F#5/4 E5 D5/3 | B4/6 r/2 | B4/2 D5/2 G5/4 | E5/2 C#5/2 A4/4 | F#5/3 E5/2 D5/3 | E5/6 r/2"),
      T2 = lire("F#5/4 E5 D5/3 | A4/6 r/2 | F#5/4 E5 D5/3 | B4/6 r/2 | B4/2 D5/2 G5/4 | A5/3 G5 E5/4 | F#5/2 E5 D5 A4/4 | D5/6 r/2"),
      ECHO = lire("| r/4 D5 F#5 A5/2 | | r/4 D5 F#5 B4/2 | | | | r/4 A4 D5 E5/2"),
      N = lire("G5 F#5 E5 r B4/2 E5/2 | C#5 D5 E5 r A4/2 r/2 | F#5 E5 D5 r A4/2 D5/2 | B4 C#5 D5 r F#5/2 r/2 | G5 F#5 E5 r G5/2 E5/2 | A5/2 F#5 E5 C#5/4 | B4 D5 G5 D5 B4/2 G4/2 | A4 C#5 E5 C#5 A4/2 r/2"),
      Nb = lire("G4/4 E4/4 | E4/4 C#4/4 | F#4/4 A4/4 | F#4/4 D4/4 | G4/4 B4/4 | A4/4 F#4/4 | G4/4 D4/4 | C#4/4 E4/4"),
      ROSE = lire("D5/6 B4/2 | A4/8 | G4/4 B4/4 | F#5/6 D5/2 | B4/4 D5/4 | F#5/4 A4/4 | G5/4 E5/4 | E5/4 C#5 E5 A5/2"),
      FIN = lire("B4/2 D5/2 G5/4 | A5/3 G5 E5/4 | F#5/2 E5 D5 A4/4 | D5/6 r/2");
    return {
      nom: "Le ballet des méduses", bpm: 110, clair: 1.3, t: 8, lilt: 0.03, mesures: 64, sections: S.slice(1), penta: [2, 4, 6, 9, 11], niveau: 1.77,
      accords: G,
      fond: (m) => { const [s] = partie(S, m); return [[0.85, 0.65], [0.85, 0.65], [1, 0.8], [0.9, 0.75], [1, 0.8], [1.15, 1.05], [1.1, 0.95], [1.3, 1.05], [0.95, 0.75]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 8 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m), cote = m & 1 ? 0.4 : -0.4,
          /* deux battements, puis elles se laissent porter : l'arpège monte */
          battre = (f) => { g.gratte("piano", 53, 69, 3, [[0, 0.8], [1.5, 0.55]], 0.78 * f, { c: cote * 0.5, e: 0.02, sens: 1, d: 1.2 }); const Z = g.Z(57, 83); [3, 4, 5, 6, 7].forEach((i, q) => note(i, "harpe", Z[Math.min(q + (m & 1), Z.length - 1)], f * r * (0.55 + 0.08 * q), 3, cote * (0.2 + 0.25 * q), "accomp")); },
          kal = (f) => g.court("kalimba", 57, 76, [null, 1, null, 3, null, 2, 4, null], 1.05 * f, { c: -cote, d: 2, acc: [3, 6] }),
          pointe = (f) => g.gratte("pizz", 62, 76, 3, [[0, 0.55], [2, 0.8], [4, 0.6], [6, 0.8]], 0.85 * f, { c: 0.3, e: 0.025, sens: 1 }),
          basse = (f, vif = 1) => g.basse(vif ? [[0, "b", 0.9, 1.3], [1.5, "b", 0.5, 2.2], [4, "q", 0.66, 1.8], [6, "b", 0.5, 1.6]] : [[0, "b", 0.85, 5]], f),
          /* le même battement au petit tambour, un tom lointain au retour */
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 14: "X..x....X...o...", 18: k & 1 ? "............x.o." : "............x...", 5: "......o......,.," } : plein ? { 14: "X..x....o.......", 18: "............o..." } : { 14: "x..o............" }, f);
        if (s === 0) { battre(0.6); k > 1 && basse(0.78, 0); k > 1 && rythme(0.48, 0); k & 1 && g.chant(ECHO[k], "vibra", 0.46, { c: 0.4, g: "perles" }); }
        else if (s === 1) { battre(0.54); basse(0.9); rythme(0.54, k > 3 ? 1 : 0); g.chant(T[k], impair ? "clarinette" : "violoncelles", impair ? 0.88 : 0.82, { c: -0.05, o: impair ? 0 : -12, gl: -2 }); g.chant(ECHO[k], "kalimba", 0.7, { c: 0.4, g: "reponse" }); }
        else if (s === 2) { battre(0.52); kal(0.42); basse(0.98); rythme(0.6); g.chant(T2[k], impair ? "violons" : "flute", 0.88, { c: 0.08, gl: -2 }); g.chant(T2[k], "violoncelles", 0.42, { c: -0.3, g: "reponse", o: -12 }); g.chant(ECHO[k], "vibra", 0.44, { c: 0.42, g: "perles" }); }
        else if (s === 3) { pointe(0.62); kal(0.44); basse(1.02); rythme(0.62, 2); g.chant(N[k], "marimba", 1.08, { c: -0.1 }); g.chant(N[k], impair ? "clarinette" : "flute", 0.56, { c: 0.2, court: 1 }); g.chant(Nb[k], "violoncelles", 0.5, { c: -0.32, g: "reponse", o: -12 }); }
        else if (s === 4) { battre(0.54); kal(0.42); basse(1); rythme(0.62); g.chant(T2[k], impair ? "flute" : "clarinette", 0.9, { c: -0.05, gl: -2 }); g.chant(T2[k], "vibra", 0.4, { c: 0.35, g: "reponse" }); g.chant(ECHO[k], "harpe", 0.6, { c: 0.42, g: "perles", tenue: 2 }); }
        else if (s === 5) {
          /* la grande méduse rose : tout s'écarte, elle bat très lentement */
          battre(0.42); g.chant(ROSE[k], "violons", 0.8, { c: 0.05, gl: -3 }); g.chant(ROSE[k], "violoncelles", 0.42, { c: -0.25, g: "reponse", o: -12, gl: -2 }); k > 3 && basse(0.72, k > 5); k > 4 && rythme(0.42 + 0.06 * (k - 5), 0); k < 5 && k & 1 && [0, 1, 2].forEach((q) => note(4 + q, "vibra", g.Z(69, 81)[Math.min(q, g.Z(69, 81).length - 1)], 0.32 + 0.05 * q, 3, 0.5 - 0.4 * q, "perles", -3)); k === 7 && g.perc({ 12: "........o...x.x.", 18: "..........o.x.xX" }, 0.52);
        } else if (s === 6) { pointe(0.68); kal(0.46); basse(1.06); rythme(0.68, 2); g.chant(N[k], impair ? "marimba" : "pizz", impair ? 1.1 : 1.15, { c: -0.12 }); g.chant(N[k], "flute", 0.72, { c: 0.15, court: 1 }); g.chant(N[k], "clarinette", 0.46, { c: -0.3, g: "reponse", o: -12, court: 1 }); g.chant(Nb[k], "violoncelles", 0.54, { c: -0.35, g: "reponse", o: -12 }); }
        else if (s === 7) { battre(0.6); kal(0.46); basse(1.08); rythme(0.72, 2); g.chant(T2[k], "violons", 0.94, { c: -0.08, gl: -2 }); g.chant(T2[k], "flute", 0.64, { c: 0.18 }); g.chant(T2[k], "violoncelles", 0.5, { c: -0.35, g: "reponse", o: -12 }); g.chant(ECHO[k], "marimba", 0.66, { c: 0.42, g: "reponse" }); }
        else { battre(0.52 - 0.04 * k); k < 3 && basse(0.86, k < 2); k < 3 && rythme(0.5, k < 2 ? 1 : 0); g.chant(FIN[k], impair ? "flute" : "clarinette", 0.82, { c: 0, gl: -1 }); }
      },
    };
  })());

  /* =====================================================================================================================
     3. « La perle géante » : la majeur, 118 à la noire, comme « Bulles et rayons », la première musique de la Plongée. Tout au fond, le piano
     seul ; puis un chant large se lève, et le chant du lagon revient dedans : Zeni a trouvé la perle. ====================================== */
  partition("perle", (() => {
    const K = acc({
        A: "A2 / E3 A3 C#4 E4", E: "E2 / E3 G#3 B3 E4", Fm: "F#2 / F#3 A3 C#4 F#4", D: "D2 / F#3 A3 D4 F#4", AC: "C#3 / E3 A3 C#4 E4", Bm: "B2 / F#3 B3 D4 F#4", Es: "E2 / E3 A3 B3 E4",
        /* les accords de « Bulles et rayons » */
        AM: "A2 / E3 G#3 C#4 E4", Cm: "C#3 / G#3 B3 E4 G#4", DM: "D2 / F#3 A3 C#4 E4", BB: "B2 / F#3 A3 D4 F#4", EE: "E2 / F#3 A3 B3 D4",
      }),
      P = "A E Fm D AC D Bm E", P2 = "A E Fm D AC D Bm+E A", L = "AM AM Cm Cm DM DM BB EE",
      S = [0, 8, 16, 24, 32, 40, 48, 56, 64],
      G = grille(`Fm D A E Fm D Bm Es ${P} ${P2} ${L} D AC Bm A D AC Bm E ${P} ${L} ${P2} D Es A A`, K),
      T = lire("E5/3 C#5 E5/4 | B4/3 G#4 B4/4 | A4/3 C#5 F#5/4 | F#5/2 E5 D5 A4/4 | C#5/3 E5 A5/4 | F#5/3 E5 D5/4 | D5/2 C#5 B4 F#5/4 | E5/6 r/2"),
      T2 = lire("E5/3 C#5 E5/4 | B4/3 G#4 B4/4 | A4/3 C#5 F#5/4 | F#5/2 E5 D5 A4/4 | C#5/3 E5 A5/4 | F#5/3 E5 D5/4 | B4/2 D5/2 E5/2 G#4/2 | A4/6 r/2"),
      Tb = lire("C#5/4 A4/4 | G#4/8 | F#4/4 A4/4 | A4/4 F#4/4 | A4/4 C#5/4 | A4/4 F#4/4 | F#4/4 D4/4 | G#4/4 B4/4"),
      T2b = lire("C#5/4 A4/4 | G#4/8 | F#4/4 A4/4 | A4/4 F#4/4 | A4/4 C#5/4 | A4/4 F#4/4 | F#4/4 G#4/4 | E4/6 r/2"),
      /* le chant du lagon, repris de « Bulles et rayons » */
      LAGONb = lire("C#5/3 E5/5 | r/2 F#5/2 E5 C#5 B4/2 | C#5/3 B4/5 | r/2 G#4/2 B4 C#5 E5/2 | F#5/3 E5/5 | r/2 C#5/2 D5 E5 F#5/2 | E5/2 D5/2 B4/4 | A4/2 B4/2 F#5/2 E5/2"),
      LAGONRb = lire("r/5 C#5 E5 A5 | | r/5 B4 E5 G#5 | | r/5 A4 C#5 F#5 | | r/5 D5 F#5 A5 | r/8"),
      BRILLE = lire("F#5/6 E5/2 | C#5/8 | D5/4 F#5/4 | E5/8 | F#5/4 A5/4 | E5/6 C#5/2 | D5/4 B4/4 | E5/4 G#5/2 B4/2"),
      FIN = lire("F#5/4 A5/4 | E5/4 B4/4 | C#5/6 r/2 | r/8");
    return {
      nom: "La perle géante", bpm: 118, clair: 1.3, t: 8, lilt: 0.02, mesures: 68, sections: S.slice(1), penta: [9, 11, 1, 4, 6], niveau: 1.71,
      accords: G,
      fond: (m) => { const [s, k] = partie(S, m); return s === 0 ? [0.55 + 0.05 * k, 0.8] : [0, [0.9, 0.9], [1.1, 0.9], [1.05, 0.85], [1.1, 0.95], [1.35, 1.15], [1.2, 1], [1.5, 1.25], [1.1, 0.95]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 8 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m), g2 = G[m][1] ? gestes(note, G[m][1][1], r, m) : g,
          /* le fond : le piano roule doucement dans le grave et le médium */
          fond = (f) => g.court("piano", 45, 76, [[0, 2, 4, 5, 6, 5, 4, 2], [0, 3, 2, 5, 4, 6, 5, 3]][m & 1], f, { c: 0, large: 0.6, d: 2.6, acc: [4] }),
          flot = (f) => g.court("guitare", 52, 76, [[0, 2, 4, 1, 3, 5, 2, 4], [0, 3, 5, 2, 4, 6, 3, 5]][m & 1], 0.8 * f, { c: -0.45, d: 2.6, acc: [3, 6] }),
          vague = (f) => g.court("harpe", 55, 82, [0, 1, 2, 3, 4, 5, 6, 5], f, { large: 0.9, d: 3.6, acc: [4] }),
          /* la perle : une note ronde, ses deux reflets */
          perle = (i, f) => { const Z = g.Z(64, 74); [[0, 1, 0], [1, 0.55, -0.5], [2, 0.4, 0.5]].forEach(([d, v, c], q) => i + d < 8 && note(i + d, q ? "vibra" : "carillon", Z[(q + (m & 1)) % Z.length], f * v, 5, c, "perles")); },
          basse = (f, vif = 1) => { if (!vif) return g.basse([[0, "b", 0.85, 7]], f); g.basse(vif > 1 ? [[0, "b", 0.9, 2.7], [3, "b", 0.58, 1]] : [[0, "b", 0.9, 3.7]], f); g2.basse(G[m][1] ? [[4, "b", 0.74, 1.8], [6, "q", 0.56, 1.7]] : [[4, "q", 0.68, 1.8], [6, "b", 0.56, 1.7]], f); },
          /* de grands toms à la mailloche, larges, puis le tambour à main et les congas quand tout s'ouvre */
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 12: "X..o..x.", 18: k & 1 ? "....x.ox" : "....x..o", 5: "..o...o.", 3: ".,.,.,.," } : plein ? { 12: "X..o....", 18: "....x...", 5: "......o." } : { 12: "x.......", 5: "....o..." }, f);
        if (s === 0) { fond(0.4 + 0.02 * k); basse(0.7, 0); k & 1 && perle(k & 2 ? 4 : 3, 0.46); k > 3 && rythme(0.36 + 0.03 * k, 0); k > 1 && k < 7 && !(k & 1) && g.chant([[0, 73, 6]], "violoncelles", 0.4 + 0.03 * k, { c: 0.1, o: -12, gl: -2 }); }
        else if (s === 1) { fond(0.48); basse(0.88, k > 3 ? 1 : 0); rythme(0.5, k > 3 ? 1 : 0); g.chant(T[k], impair ? "clarinette" : "violoncelles", impair ? 0.88 : 0.86, { c: 0, o: impair ? 0 : -12, gl: -1 }); g.chant(T[k], "piano", 0.44, { c: 0.2, g: "reponse" }); k & 1 && perle(4, 0.4); }
        else if (s === 2) { fond(0.42); vague(0.38); basse(1); rythme(0.58); g.chant(T2[k], impair ? "flute" : "violons", 0.88, { c: -0.05, gl: -1 }); g.chant(T2b[k], "violoncelles", 0.5, { c: -0.32, g: "reponse", o: -12 }); (k & 3) === 3 && perle(5, 0.4); }
        else if (s === 3) { flot(0.6); fond(0.3); basse(1.02, 2); rythme(0.6, k > 3 ? 2 : 1); g.chant(LAGONb[k], impair ? "guitare" : "flute", impair ? 1.05 : 0.88, { c: 0.08 }); g.chant(LAGONRb[k], "marimba", 0.72, { c: 0.4, g: "reponse" }); k & 1 && g.chant(LAGONb[k], "vibra", 0.36, { c: -0.3, g: "reponse" }); }
        else if (s === 4) {
          /* elle s'ouvre : une lumière immense et douce */
          vague(0.5); perle(k & 1 ? 4 : 2, 0.46); g.chant(BRILLE[k], impair ? "violons" : "ocarina", 0.8, { c: 0, gl: -2 }); g.chant(BRILLE[k], "violoncelles", 0.36, { c: -0.25, g: "reponse", o: -12 }); k > 1 && basse(0.7, 0); k > 4 && rythme(0.42 + 0.06 * (k - 5), 0); k === 7 && g.perc({ 12: "o...o...x...x.X.", 18: "..o...o...x.x.xX" }, 0.54);
        } else if (s === 5) { fond(0.4); vague(0.44); basse(1.08, 2); rythme(0.68, 2); g.chant(T[k], "violons", 0.94, { c: -0.1, gl: -1 }); g.chant(T[k], impair ? "clarinette" : "flute", 0.62, { c: 0.15 }); g.chant(Tb[k], "violoncelles", 0.56, { c: -0.35, g: "reponse", o: -12 }); (k & 3) === 3 && perle(5, 0.42); }
        else if (s === 6) { flot(0.62); vague(0.36); basse(1.08, 2); rythme(0.68, 2); g.chant(LAGONb[k], impair ? "flute" : "violons", 0.92, { c: 0.05 }); g.chant(LAGONb[k], "marimba", 0.6, { c: 0.3, g: "reponse" }); g.chant(LAGONRb[k], "vibra", 0.6, { c: -0.4, g: "reponse" }); }
        else if (s === 7) { fond(0.42); flot(0.5); vague(0.42); basse(1.14, 2); rythme(0.76, 2); g.chant(T2[k], "violons", 0.96, { c: -0.1 }); g.chant(T2[k], "flute", 0.68, { c: 0.15 }); g.chant(T2[k], "marimba", 0.45, { c: 0.42, g: "reponse" }); g.chant(T2b[k], "violoncelles", 0.6, { c: -0.35, g: "reponse", o: -12 }); g.chant(T2b[k], "clarinette", 0.42, { c: 0.35, g: "reponse" }); (k & 3) === 3 && perle(5, 0.44); }
        else { fond(0.44 - 0.05 * k); basse(0.86, 0); k < 3 && rythme(0.5, 0); g.chant(FIN[k], impair ? "violoncelles" : "ocarina", 0.78, { c: 0, o: impair ? -12 : 0, gl: -1 }); k > 1 && perle(k === 2 ? 4 : 1, 0.46); }
      },
    };
  })());
});
/* LES ABYSSES, monde 6 et dernier de la première plongée : niveaux 98 à 120 (avant le 27 déc. : 56 à 78). Les 23 défis gardés par Naka le 27 déc. 2026.
   Quatre gestes nouveaux : 98 l'encre, 105 les méduses, 112 la petite lampe, 120 la perle géante. Les autres reviennent avec une autre forme et un petit changement.
   Signes et champs : GESTES.md. Coups et parties de départ : reglages.js (écrit par les outils). lieu : le rang du décor dans lieux.js. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaMonde = v; })(typeof self !== 'undefined' ? self : this, {
  cle: 'abysses', titre: 'les abysses', de: 'des abysses', premier: 98, ancien: 56, flotte: 'lampe', fond: 0, partition: 'monde-6-abysses.js',
  fin: { titre: 'La perle géante est trouvée !', mot: ['Sa lumière montre un passage.', 'La suite arrive bientôt !'] },
  musiques: {
    lanternes: ['piano', 'kalimba', 'vibra', 'perc', 'contrebasse', 'clarinette', 'marimba', 'pizz', 'violons', 'violoncelles', 'guitare', 'flute', 'cor'],
    meduses: ['piano', 'harpe', 'vibra', 'contrebasse', 'perc', 'violoncelles', 'kalimba', 'flute', 'marimba', 'pizz', 'clarinette', 'violons', 'cor'],
    perle: ['contrebasse', 'piano', 'carillon', 'vibra', 'violoncelles', 'perc', 'harpe', 'violons', 'flute', 'guitare', 'marimba', 'ocarina', 'clarinette', 'cor'],
  },
  niveaux: [
    { nom: 'L’encre', geste: 'encre', nuage: 1, dessins: { encre: 'tache', encref: 'tache', encrel: 'tache' }, lecon: ['Aligne des pièces <b>à côté</b> de l’encre : elle s’en va !', 'Si tu l’oublies deux coups de suite, elle <b>s’étend</b> d’une case.'], musique: 'lanternes', fini: 'eau toute claire', buts: [{ t: 'encre' }],
      v: ['.____..', '______.', '_______', 'E_____E', 'EE___EE', 'EEEEEEE', 'EEEEEEE', '.EEEEE.', '..EEEE.'],
      h: ['..____.....', '.______.__.', '___________', '___________', 'EEE_EEE_EEE', 'EEEEEEEEEEE', '..EEEEEEE..'],
      difficile: { mot: 'Cette fois, l’encre est pressée : elle s’étend dès que tu l’oublies <b>un seul coup</b>.', vite: 1 } },
    { nom: 'Les coquillages luisants', geste: 'but', fete: ['nage', 'dumbo', 'lampe'], rappel: 'Aligne des <b>coquillages</b> : ils brillent dans le noir !', musique: 'meduses', sortes: 'sctp', nb: { v: 44, h: 42 }, mots: ['coquillage luisant', 'coquillages luisants'], texte: '44 coquillages luisants', fini: 'tous ramassés', buts: [{ t: 'piece', k: 's', n: 40 }],
      v: ['..___..', '._____.', '_______', '___.___', '___.___', '_______', '._____.', '..___..'],
      h: ['..___.___..', '._________.', '___.___.___', '___.___.___', '___.___.___', '._________.', '..___.___..'],
      difficile: { mot: 'Cette fois, le plateau est tout petit. Ramasse des coquillages, et <b>il s’agrandit</b> deux fois !', nb: { v: 56, h: 56 }, texte: 'coquillages luisants',
        v: ['.......', '.......', '_______', '___.___', '___.___', '_______', '.......', '.......'], h: ['...........', '._________.', '___.___.___', '___.___.___', '___.___.___', '...........', '...........'],
        temps: [{ n: { v: 16, h: 12 } }, { n: 20, mot: 'Le plateau s’agrandit !', dons: 'dau', v: ['.......', '._____.', '_______', '___.___', '___.___', '_______', '._____.', '.......'], h: ['...........', '._________.', '___.___.___', '___.___.___', '___.___.___', '._________.', '...........'] },
          { n: { v: 20, h: 24 }, mot: 'Encore plus grand !', dons: 'tor', v: ['.__.__.', '_______', '_______', '___.___', '___.___', '_______', '_______', '.__.__.'], h: ['.____.____.', '___________', '___.___.___', '___.___.___', '___.___.___', '___________', '.____.____.'] }] } },
    { nom: 'Les pieuvres à grandes oreilles', geste: 'bebe', rappel: 'Aligne des pièces <b>sous</b> les petites pieuvres : elles descendent !', musique: 'lanternes', sortes: 'sctp', suite: { v: 2, h: 3 }, dessins: { tortue: 'dumbo' }, mots: ['petite pieuvre', 'petites pieuvres'], texte: '4 pieuvres à ramener', fini: 'toutes au sable', buts: [{ t: 'bebe' }],
      v: ['_5___5_', '_______', '._____.', '_______', '_______', '__._.__', '__._.__'],
      h: ['..5__5__5..', '.._______..', '.._______..', '___________', '___________', '___.___.___', '__..___..__'],
      difficile: { mot: 'Cette fois, il y a <b>une seule sortie</b>, au milieu. En bas, elles vont du côté où tu joues !', choix: 1, sorties: { v: [3], h: [5] }, suite: { v: 2, h: 4 }, texte: 'pieuvres à ramener',
        v: ['_5___5_', '_______', '._____.', '_______', '_______', '_______', '_______'],
        h: ['..5__5__5..', '.._______..', '.._______..', '___________', '___________', '___________', '.._______..'] } },
    { nom: 'Les coraux qui brillent', geste: 'corail', rappel: 'Aligne des pièces <b>à côté</b> des coraux : ils poussent en <b>trois fois</b> et s’allument !', musique: 'meduses', sortes: 'sctp', fois: 3, dessins: Object.fromEntries([0, 1, 2].flatMap(a => [0, 1, 2, 3].map(b => ['cor' + a + b, 'lumi' + a + b]))), mots: ['corail à allumer', 'coraux à allumer'], fini: 'tout s’illumine', buts: [{ t: 'corail' }],
      v: ['__...__', '_C___C_', '___C___', '.C___C.', '.__C__.', '_C___C_', '___C___', '_C___C_', '___.___'],
      h: ['___.___.___', '_C__C_C__C_', '___________', '.C_C_C_C_C.', '.____.____.', '_C_C_._C_C_', '_____._____'],
      difficile: { mot: 'Cette fois, l’encre s’est glissée <b>entre les coraux</b> : chasse-la, ou elle revient !', nuage: 1, dessins: { ...Object.fromEntries([0, 1, 2].flatMap(a => [0, 1, 2, 3].map(b => ['cor' + a + b, 'lumi' + a + b]))), encre: 'tache', encref: 'tache', encrel: 'tache' },
        v: ['__...__', '_C___C_', '__EEE__', '_C___C_', '___C___', '_C___C_', '__EEE__', '_C_C_C_', '___.___'],
        h: ['___.___.___', '_C__C_C__C_', '__C_EEE_C__', '.C___C___C.', '.____.____.', '_C___.___C_', '_____._____'] } },
    { nom: 'Les cheminées chaudes', geste: 'bulle', rappel: 'Aligne des pièces <b>à côté</b> des bulles : elles éclatent avant de monter !', musique: 'perle', sortes: 'sctp', suite: { v: 19, h: 22 }, cheminees: { v: [1, 3, 5], h: [1, 4, 6, 9] }, fini: 'plus une bulle', buts: [{ t: 'bulle' }],
      v: ['.__.__.', '_______', '_______', '_U___U_', '_______', '___U___', '_______', '_U___U_', '__._.__'],
      h: ['..___.___..', '___________', '_U___U___U_', '___________', '___U___U___', '___________', '__.__.__.__'],
      difficile: { mot: 'Cette fois, les bulles <b>tournent autour du milieu</b>, d’une case à chaque coup.', tourne: 1, suite: { v: 26, h: 28 } } },
    { nom: 'Le petit sous-marin', geste: 'objet', rappel: 'Aligne des pièces <b>à côté</b> du sable qui cache le petit sous-marin !', musique: 'lanternes', texte: '1 sous-marin à dégager', fini: 'sous-marin dégagé', buts: [{ t: 'objet', k: 'sousmarin' }],
      v: ['..___..', '._____.', '_______', '_______', '__SSS__', 'SSSSSSS', 'SSSSSSS', 'SSSSSSS', '.SSSSS.'],
      cv: ['.......', '.......', '.......', '.......', '..111..', '1111111', '1111111', '1111111', '.11111.'], ov: [3.5, 9, 5],
      h: ['_______....', '_________..', 'SSSS_______', 'SSSSS______', 'SSSSSSS____', 'SSSSSSSS___', '.SSSSSS....'],
      ch: ['...........', '...........', '1111.......', '11111......', '1111111....', '11111111...', '.111111....'], oh: [3, 7, 5],
      difficile: { mot: 'Cette fois, <b>le sable revient</b> si tu l’oublies deux coups de suite.', coule: 2 } },
    { nom: 'Les vers géants', geste: 'ver', rappel: 'Aligne des <b>{piece}</b> à côté de ce ver : il sort son grand panache !', musique: 'meduses', sortes: 'sctp', vers: 3, dessins: Object.fromEntries([...'sctpa'].flatMap(k => [0, 1].map(q => ['ver' + k + q, 'geant' + k + q]))), mots: ['ver géant à faire sortir', 'vers géants à faire sortir'], texte: '7 vers géants', fini: 'tous dehors', buts: [{ t: 'ver' }],
      v: ['_.___._', '_______', 'Q_____T', '_______', '__P_R__', '_______', 'R_____Q', '_______', '.__T__.'],
      h: ['_.___.___._', '___________', '_Q___R___T_', '___________', '___P___Q___', '_T_______R_', '.____.____.'],
      difficile: { mot: 'Cette fois, <b>deux courants</b> passent entre les vers et poussent les pièces d’une case.', kv: [[3, 1], [5, -1]], kh: [[1, -1], [3, 1]], vers: 6 } },
    { nom: 'Les méduses', geste: 'dragon', lecon: ['Aligne des pièces <b>à côté</b> d’une méduse : elle se réveille !', 'Encore une fois, et elle s’en va. Sa <b>flèche</b> montre où elle se balance.'], musique: 'meduses', sortes: 'sctp', suite: { v: 13, h: 12 }, dessins: { dragon0: 'meduse0', dragon1: 'meduse1' }, mots: ['méduse à réveiller', 'méduses à réveiller'], fini: 'toutes réveillées', buts: [{ t: 'dragon' }],
      v: ['..___..', '._____.', '_8__8__', '_______', '8__8_8_', '_______', '_8__8__', '_______', '_.___._'],
      h: ['..._____...', '._________.', '__8__8__8__', '___________', '8__8__8__8_', '___________', '_.__._.__._'],
      difficile: { mot: 'Cette fois, une méduse à moitié réveillée <b>se rendort</b> si tu l’oublies. La pastille compte.', oublie: 3, suite: { v: 20, h: 19 } } },
    { nom: 'Les huîtres endormies', geste: 'huitre', rappel: 'Aligne des pièces <b>à côté</b> des huîtres : elles se réveillent en deux fois !', musique: 'perle', sortes: 'sctp', suite: { v: 11, h: 10 }, dessins: { huitre2: 'dodo2', huitre1: 'dodo1' }, mots: ['huître à réveiller', 'huîtres à réveiller'], fini: 'toutes réveillées', texte: '17 huîtres à réveiller', buts: [{ t: 'huitre' }],
      v: ['...____', '.._____', '.O__O..', '_____..', 'O__O_..', '_____..', '.O__O..', '.._____', '...____'],
      h: ['___.....___', '____...____', '_O__...__O_', '_____O_____', '.__O___O__.', '..__O_O__..', '..._____...'],
      difficile: { mot: 'Cette fois, elles ont <b>un bonnet de nuit</b> : il faut trois coups pour les réveiller !', fois: 3, dessins: { huitre3: 'dodo3', huitre2: 'dodo2', huitre1: 'dodo1' }, suite: { v: 10, h: 10 }, texte: 'huîtres à réveiller' } },
    { nom: 'Le poisson-lanterne', geste: 'clown', rappel: 'Le poisson-lanterne se cache : aligne des pièces <b>à côté</b> de son rocher !', musique: 'lanternes', sortes: 'sctp', nb: { v: 17, h: 12 }, dessins: { anem: 'rocherF', anemav: 'rocher0', clown: 'lantern' }, varie: { anemav: ['rocher0', 'rocher1', 'rocher2'] }, buts: [{ t: 'clown', n: 13 }],
      v: ['____...', '_____..', '_N___N_', '_______', '___F___', '_______', '_N___N_', '.._____', '...____'],
      h: ['______.....', '________...', '_N___N___N_', '___________', '_N___F___N_', '...________', '.....______'],
      difficile: { mot: 'Cette fois, il <b>change de rocher</b> si tu tardes : la pastille compte les coups.', file: 4, nb: { v: 22, h: 17 } } },
    { nom: 'Les deux hippocampes', geste: 'loutre', rappel: 'Aligne des pièces <b>à côté</b> de l’hippocampe bleu : il nage vers son amie !', musique: 'perle', sortes: 'sctp', dessins: { loutre: 'hippob', amie: 'hippor', duo: 'hippod' }, mots: ['case qui brille', 'cases qui brillent'], texte: '2 hippocampes à réunir', fini: 'enfin ensemble', buts: [{ t: 'loutre' }],
      v: ['9______', '_______', '_______', '....___', '_______', '_______', '___....', '_______', '______0'],
      h: ['9__._______', '___._______', '___.___.___', '___.___.___', '___.___.___', '_______.___', '_______.__0'],
      difficile: { mot: 'Cette fois, <b>du sable barre le chemin</b> à deux endroits : creuse pour qu’il passe !',
        v: ['9__S___', '___S___', '___S___', '....___', '___S___', '___S___', '___....', '_______', '______0'],
        h: ['9__.___S___', '___.___S___', '___.___.___', '___.SSS.___', '___.___.___', '___S___.___', '___S___.__0'] } },
    { nom: 'Les perles tombées', geste: 'but', fete: ['bulles'], rappel: 'Aligne des <b>perles</b> : le fond en est rempli !', musique: 'meduses', nb: { v: 32, h: 36 }, fini: 'toutes ramassées', buts: [{ t: 'piece', k: 'p', n: 32 }],
      v: ['._____.', '_______', '_______', '..___..', '..___..', '_______', '_______', '._____.'],
      h: ['.___...___.', '_____._____', '___________', '___________', '___________', '_____._____', '.___...___.'],
      difficile: { mot: 'Cette fois, les pièces <b>tournent autour du trou</b>, d’une case à chaque coup.', autour: { v: [1, 2], h: [3, 1] }, nb: { v: 44, h: 46 },
        v: ['.__.__.', '_______', '_______', '__...__', '__...__', '__...__', '_______', '_______', '..___..'],
        h: ['..__...__..', '___________', '____...____', '____...____', '____...____', '___________', '..__...__..'] } },
    { nom: 'Le grand courant', geste: 'bebe', rappel: 'Aligne des pièces <b>sous</b> les bouteilles : trois rangées bougent !', musique: 'lanternes', sortes: 'sctp', suite: { v: 8, h: 11 }, fini: 'toutes arrivées', buts: [{ t: 'bebe', k: 'bouteille' }],
      v: ['_6__6..', '______.', '_______', '_______', '_______', '_______', '_______', '.______', '..____.'], kv: [[2, 1], [4, -1], [6, 1]],
      h: ['_6__6__6...', '__________.', '___________', '___________', '___________', '.__________', '...________'], kh: [[1, 1], [3, -1], [5, 1]],
      difficile: { mot: 'Cette fois, une bouteille qui ne descend pas <b>remonte</b> d’une case.', remonte: 1, suite: { v: 9, h: 10 } } },
    { nom: 'Les éponges-lampes', geste: 'eponge', rappel: 'Aligne des pièces <b>à côté</b> des éponges : elles s’allument et se gonflent !', musique: 'perle', sortes: 'sctp', mailles: { v: 17, h: 14 }, trio: ['epl0', 'epl1', 'epl2'], dessins: { eponge0: 'epl00', eponge1: 'epl01' }, fini: 'tout est allumé', buts: [{ t: 'eponge' }],
      v: ['_____..', '_Jj___.', '_jj____', '_______', '.___Jj_', '.___jj_', '_______', '_Jj____', '_jj___.'],
      h: ['____...____', '_Jj__.__Jj_', '_jj_____jj_', '___________', '.___Jj____.', '.___jj____.', '..________.'],
      difficile: { mot: 'Cette fois, elles sont <b>accrochées aux bords</b> : toutes les 4 touches, elles soufflent de côté !', bouffees: 4, mailles: { v: 16, h: 16 },
        v: ['._____.', 'Jj_____', 'jj_____', '_______', '_____Jj', '_____jj', '_______', 'Jj_____', 'jj_____'],
        h: ['____...____', 'Jj_______Jj', 'jj_______jj', '___________', 'Jj_________', 'jj_________', '.._________'] } },
    { nom: 'La petite lampe', geste: 'lampe', lecon: ['Aligne des pièces <b>à côté</b> du petit poisson-lampe : il avance !', 'Il <b>éclaire</b> tout autour de lui. Sa flèche montre où il va.'], musique: 'lanternes', sortes: 'sctp', mots: ['case sombre à éclairer', 'cases sombres à éclairer'], fini: 'tout est éclairé', texte: '39 cases à éclairer', buts: [{ t: 'ombre' }],
      v: ['._____.', '_______', '_e_____', '_______', '__._.__', '_______', '_______', '_______', '._____.'],
      dv: ['.......', '....111', '....111', '...1111', '..11111', '1111111', '1111111', '1111111', '.11111.'],
      h: ['.____.____.', '___________', '___________', '_____._____', '___________', '__e________', '..___.___..'],
      dh: ['......1111.', '.....111111', '....1111111', '.....111111', '.....111111', '......11111', '.......11..'],
      difficile: { mot: 'Cette fois, sa lampe est <b>toute petite</b> : il éclaire seulement juste à côté de lui.', faible: 1, texte: 'cases à éclairer' } },
    { nom: 'Le bernard-l’ermite des profondeurs', geste: 'ermite', rappel: 'Aligne des pièces <b>à côté</b> du bernard-l’ermite : il avance vers sa lanterne !', musique: 'meduses', dessins: { ermite: 'ermab0', ermite2: 'ermab1', coquille: 'lanterneV', vieille: 'coqab' }, mots: ['lanterne à atteindre', 'lanternes à atteindre'], fini: 'bien au chaud', buts: [{ t: 'pas' }],
      v: ['._____.', 'B_____X', '_______', 'X_____B', '_______', 'B_____X', '_______', 'X_____B', '__...__'],
      h: ['..._____...', 'B_______X__', '___________', '___X______B', '___________', 'B______X___', '____...____'],
      difficile: { mot: 'Cette fois, <b>des filets retiennent des pièces</b> au-dessus d’eux : aligne-les pour les libérer.', dessins: { ermite: 'ermab0', ermite2: 'ermab1', coquille: 'lanterneV', vieille: 'coqab', algue: 'filet0' }, varie: { algue: ['filet0', 'filet1', 'filet2'] },
        wv: ['  w w  ', '       ', ' ww ww ', '       ', ' ww ww ', '       ', ' ww ww ', '       ', '       '],
        wh: ['    w w    ', '           ', ' ww w w ww ', '           ', ' ww w w ww ', '           ', ' w       w '] } },
    { nom: 'Les filets perdus', geste: 'emmele', rappel: 'Ces pièces sont prises dans un filet : <b>aligne-les</b> pour les libérer !', musique: 'lanternes', sortes: 'sctp', dessins: { algue: 'filet0' }, varie: { algue: ['filet0', 'filet1', 'filet2'] }, mots: ['pièce à libérer', 'pièces à libérer'], buts: [{ t: 'verrou', k: 'w' }],
      v: ['..____.', '.______', '_______', '_______', '_______', '_______', '______.', '.____..'],
      wv: ['       ', '  wwww ', 'ww  w w', 'ww   ww', 'w ww ww', 'ww w ww', 'wwwww  ', ' wwww  '],
      h: ['...._______', '..._______.', '.._________', '.._________', '_________..', '._______...', '_______....'],
      wh: ['           ', '    ww www ', '  ww  ww ww', '  www ww ww', 'w www  ww  ', 'www wwww   ', 'ww ww ww   '],
      difficile: { mot: 'Cette fois, une corde attache les pièces <b>par deux</b>. Elle lâche après trois alignements !', corde: 1, wv: null, wh: null, serre: 3, mots: ['paire à libérer', 'paires à libérer'], fini: 'tout est libre',
        av: ['  aabb ', ' c d ee', ' c d f ', 'gg hhf ', 'j kk  l', 'j mm  l', 'nn pp  ', ' qq    '],
        ah: ['     aa  bb', '    c  d   ', '   gc  d ff', '   g hh jj ', 'kkl  mm    ', ' ql  p     ', ' qrr p     '] } },
    { nom: 'La rosace de nacre', geste: 'nacre', rappel: 'Aligne des pièces <b>sur la fleur de nacre</b> : elle s’efface sous elles !', musique: 'perle', rosace: 1, sillage: 1, dessins: { icnacre: 'icrose' }, mots: ['case de nacre', 'cases de nacre'], fini: 'fleur effacée', buts: [{ t: 'nacre' }],
      v: ['.__.__.', '_______', '_______', '_______', '._____.', '_______', '_______', '_______', '.__.__.'],
      nv: [' 11 11 ', '1111111', '11   11', ' 11111 ', '  111  ', ' 11111 ', '11   11', '1111111', ' 11 11 '],
      h: ['.___...___.', '_____._____', '___________', '.._______..', '___________', '_____._____', '.___...___.'],
      nh: ['  1     1  ', ' 111   111 ', '11111 11111', '   11111   ', '11111 11111', ' 111   111 ', '  1     1  '],
      difficile: { mot: 'Cette fois, la fleur s’ouvre <b>un morceau à la fois</b> : le haut, le cœur, puis le reste.', nv: null, nh: null, souple: 2,
        mv: [' 11 11 ', '1111111', '11   11', ' 22222 ', '  222  ', ' 22222 ', '33   33', '3333333', ' 33 33 '],
        mh: ['  1     3  ', ' 111   333 ', '11111 33333', '   22222   ', '11111 33333', ' 111   333 ', '  1     3  '] } },
    { nom: 'Les crabes timides', geste: 'bebe', rappel: 'Aligne des pièces <b>sous</b> les petits crabes : sinon, ils se sauvent de côté !', musique: 'meduses', sortes: 'sctp', suite: { v: 6, h: 9 }, dessins: { crabe: 'timide' }, texte: '8 petits crabes', fini: 'tous au sable', buts: [{ t: 'bebe' }],
      v: ['_3___3_', '_______', '_______', '_____..', '_____..', '_______', '_______', '..____.'],
      h: ['.3__3__3...', '_________..', '_________..', '___________', '.._________', '..____.____', '...__...__.'],
      difficile: { mot: 'Cette fois, après les crabes, <b>les petites pieuvres</b> veulent descendre aussi !', dessins: { crabe: 'timide', tortue: 'dumbo' }, mots: ['petit à ramener', 'petits à ramener'], texte: 'crabes et pieuvres',
        temps: [{ n: { v: 8, h: 12 } }, { n: { v: 6, h: 8 }, mot: 'Voilà les pieuvres !', dons: 'dau tor', suite: { v: 4, h: 5 }, pv: [' 5   5 ', '       ', '       ', '       ', '       ', '       ', '       ', '       '], ph: [' 5  5  5   ', '           ', '           ', '           ', '           ', '           ', '           '] }] } },
    { nom: 'La grande raie', geste: 'objet', rappel: 'Aligne des pièces <b>à côté</b> des petits poissons : la grande raie dort dessous !', musique: 'lanternes', sortes: 'sctp', dessins: { mini0: 'minil0', mini1: 'minil1' }, texte: '1 raie à réveiller', fini: 'raie réveillée', buts: [{ t: 'objet', k: 'raie' }],
      v: ['__.____', '_______', '_______', '_ZZZZZ_', 'ZZZZZZZ', 'ZZZZZZZ', 'ZZZZZZZ', '_ZZZZZ_', '..ZZZ..'],
      cv: ['.......', '.......', '.......', '.11111.', '1111111', '1111111', '1111111', '.11111.', '..111..'], ov: [3.5, 5.5, 6.2],
      h: ['.__.___.__.', '___________', '__ZZZZZZZ__', '_ZZZZZZZZZ_', '_ZZZZZZZZZ_', '__ZZZZZZZ__', '...ZZZZZ...'],
      ch: ['...........', '...........', '..1111111..', '.111111111.', '.111111111.', '..1111111..', '...11111...'], oh: [5.5, 4.3, 6],
      difficile: { mot: 'Cette fois, à peine réveillée, <b>elle repart dormir</b> en haut. Trouve-la encore !', texte: 'raie à réveiller deux fois',
        temps: [{ n: { v: 34, h: 37 } }, { n: { v: 13, h: 17 }, mot: 'Elle est repartie dormir !', dons: 'dau', pv: ['       ', '  ZZZ  ', ' ZZZZZ ', ' ZZZZZ ', '       ', '       ', '       ', '       ', '       '], cv: ['       ', '  111  ', ' 11111 ', ' 11111 ', '       ', '       ', '       ', '       ', '       '], ov: [3.5, 2.6, 4.6],
          ph: ['           ', '   ZZZZZ   ', '  ZZZZZZZ  ', '   ZZZZZ   ', '           ', '           ', '           '], ch: ['           ', '   11111   ', '  1111111  ', '   11111   ', '           ', '           ', '           '], oh: [5.5, 2.6, 4.8] }] } },
    { nom: 'La pieuvre gourmande', geste: 'vieux', rappel: 'Elle veut des <b>{piece}</b> : aligne-les <b>à côté</b> d’elle !', musique: 'meduses', sortes: 'sctp', gourmande: 1, voeux: { v: 15, h: 14 }, dessins: { vieux0: 'gourm0', vieux1: 'gourm1' }, mots: ['repas à servir', 'repas à servir'], fini: 'pieuvre rassasiée', buts: [{ t: 'voeu' }],
      v: ['__...__', '_______', '_______', '__vxx__', '__xxx__', '_______', '_______', '._____.'],
      h: ['____...____', '___________', '____vxx____', '____xxx____', '___________', '___________', '.__.___.__.'],
      difficile: { mot: 'Cette fois, au milieu du repas, <b>elle change de place</b> : suis-la !', voeux: { v: 20, h: 17 }, temps: [{ n: { v: 10, h: 9 } }, { n: { v: 10, h: 8 }, mot: 'Elle change de place !', dons: 'dau', va: { v: [2, 5], h: [0, 4] } }] } },
    { nom: 'Les boules de lumière', geste: 'pelote', rappel: 'Aligne des pièces <b>à côté</b> d’une boule : elle roule vers les autres !', musique: 'lanternes', sortes: 'sctp', dessins: { pelote: 'boulel' }, mots: ['boule à réunir', 'boules à réunir'], fini: 'une seule lumière', buts: [{ t: 'pelote' }],
      v: ['o__.__o', '_______', '_______', 'o__.__o', '_______', '.o___o.', '_______', 'o__.__o', '___o___'],
      h: ['o___...___o', '____.o.____', '___________', 'o___o_o___o', '___________', '_o___o___o_', '___________'],
      difficile: { mot: 'Cette fois, un grand trou les sépare : fais-les passer <b>par le pont du bas</b> !',
        v: ['o__.__o', '___.___', '_o_._o_', '___.___', 'o__.__o', '___.___', '_o_._o_', '_______', 'o_____o'],
        h: ['o___...___o', '____...____', '_o__...__o_', '____...____', 'o___...___o', '___________', '_o___o___o_'] } },
    { nom: 'La perle géante', geste: 'geante', lecon: ['Aligne des pièces <b>tout autour</b> du grand coquillage : il s’entrouvre !', 'Chaque coup joué autour allume <b>une lumière</b>. Allume-les toutes !'], musique: 'perle', sortes: 'sctp', temps: [{ n: 7 },
        { n: 9, dons: 'dau tor', mot: 'Le plateau s’agrandit !', v: ['..___..', '_______', '_______', '__yxx__', '__xxx__', '__xxx__', '_______', '_______', '..___..'], h: ['.._______..', '._________.', '____yxx____', '____xxx____', '____xxx____', '._________.', '.._______..'] },
        { n: 9, dons: 'glo dau', ronde: 1, mot: 'La ronde autour de la perle !' }], amis: ['tortue', 'clown', 'loutre', 'filou', 'petitm', 'dumbo', 'lantern'], mots: ['lumière à allumer', 'lumières à allumer'], fini: 'la perle s’éveille', buts: [{ t: 'geante' }],
      v: ['.......', '._____.', '_______', '__yxx__', '__xxx__', '__xxx__', '_______', '._____.', '.......'],
      h: ['...........', '.._______..', '____yxx____', '____xxx____', '____xxx____', '.._______..', '...........'],
      difficile: { mot: 'Cette fois, il y a <b>neuf lumières de plus</b>, sur un plateau encore plus grand !',
        plus: [{ n: 9, dons: 'dau tor', mot: 'Les dernières lumières !', v: ['._____.', '_______', '_______', '__yxx__', '__xxx__', '__xxx__', '_______', '_______', '._____.'], h: ['._________.', '___________', '____yxx____', '____xxx____', '____xxx____', '___________', '._________.'] }] } },
  ],
});
/* Coups (normal), dur (difficile) et parties de départ des leçons. Écrit par outils/coups.js et outils/graines.js : ne pas changer à la main. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaReglages = v; })(typeof self !== 'undefined' ? self : this, {
  l98: {"coups":{"v":24,"h":26},"dur":{"v":20,"h":20},"graines":{"v":5,"h":6}},
  l100: {"coups":{"v":24,"h":25},"dur":{"v":19,"h":20},"graines":{"v":1,"h":2}},
  l102: {"coups":{"v":20,"h":20},"dur":{"v":16,"h":16},"graines":{"v":4,"h":22}},
  l104: {"coups":{"v":25,"h":27},"dur":{"v":20,"h":21},"graines":{"v":1,"h":1}},
  l106: {"coups":{"v":20,"h":23},"dur":{"v":16,"h":18},"graines":{"v":1,"h":1}},
  l108: {"coups":{"v":24,"h":27},"dur":{"v":19,"h":23},"graines":{"v":1,"h":2}},
  l110: {"coups":{"v":26,"h":24},"dur":{"v":22,"h":20},"graines":{"v":2,"h":41}},
  l112: {"coups":{"v":21,"h":22},"dur":{"v":17,"h":18},"graines":{"v":1,"h":3}},
  l114: {"coups":{"v":21,"h":25},"dur":{"v":17,"h":21},"graines":{"v":144,"h":11}},
  l116: {"coups":{"v":25,"h":25},"dur":{"v":21,"h":21},"graines":{"v":2,"h":3}},
  l118: {"coups":{"v":25,"h":26},"dur":{"v":20,"h":22},"graines":{"v":1,"h":2}},
  l120: {"coups":{"v":33,"h":35},"dur":{"v":29,"h":31},"graines":{"v":1,"h":3}},
  l99: {"coups":{"v":21,"h":23},"dur":{"v":17,"h":19},"graines":{"v":3,"h":3}},
  l101: {"coups":{"v":22,"h":23},"dur":{"v":17,"h":19},"graines":{"v":1,"h":1}},
  l103: {"coups":{"v":24,"h":25},"dur":{"v":20,"h":20},"graines":{"v":4,"h":4}},
  l105: {"coups":{"v":19,"h":19},"dur":{"v":15,"h":15},"graines":{"v":397,"h":2297}},
  l107: {"coups":{"v":21,"h":22},"dur":{"v":17,"h":18},"graines":{"v":3,"h":3}},
  l109: {"coups":{"v":26,"h":25},"dur":{"v":21,"h":21},"graines":{"v":4,"h":2}},
  l111: {"coups":{"v":24,"h":24},"dur":{"v":20,"h":19},"graines":{"v":1,"h":1}},
  l113: {"coups":{"v":24,"h":28},"dur":{"v":19,"h":24},"graines":{"v":1,"h":1}},
  l115: {"coups":{"v":28,"h":29},"dur":{"v":24,"h":24},"graines":{"v":1,"h":2}},
  l117: {"coups":{"v":18,"h":19},"dur":{"v":14,"h":15},"graines":{"v":1,"h":4}},
  l119: {"coups":{"v":22,"h":25},"dur":{"v":18,"h":21},"graines":{"v":5,"h":13}},
  l98d: {"dur":{"v":30,"h":30}},
  l99d: {"dur":{"v":37,"h":40}},
  l100d: {"dur":{"v":39,"h":42}},
  l101d: {"dur":{"v":28,"h":41}},
  l102d: {"dur":{"v":33,"h":29}},
  l103d: {"dur":{"v":28,"h":30}},
  l104d: {"dur":{"v":31,"h":28}},
  l105d: {"dur":{"v":27,"h":28}},
  l106d: {"dur":{"v":27,"h":32}},
  l107d: {"dur":{"v":27,"h":29}},
  l108d: {"dur":{"v":28,"h":31}},
  l109d: {"dur":{"v":39,"h":37}},
  l110d: {"dur":{"v":31,"h":28}},
  l111d: {"dur":{"v":26,"h":27}},
  l112d: {"dur":{"v":25,"h":27}},
  l113d: {"dur":{"v":33,"h":39}},
  l114d: {"dur":{"v":27,"h":33}},
  l115d: {"dur":{"v":46,"h":44}},
  l116d: {"dur":{"v":49,"h":49}},
  l117d: {"dur":{"v":23,"h":26}},
  l118d: {"dur":{"v":42,"h":53}},
  l119d: {"dur":{"v":24,"h":25}},
  l120d: {"dur":{"v":44,"h":48}}
});
/* Les lieux des abysses (monde 6) : douze fonds de mer, repris avec une autre lumière et d'autres habitants pour les 23 niveaux. Bleu nuit doux, jamais noir : mille petites lumières, et l'aube de la perle géante qui grandit à l'horizon de niveau en niveau (« aube », de 0 à 1).
   v = téléphone (412 × 890), h = écran large (1152 × 610). fond = le lieu, ton = sa lumière ; d = ce qui est posé, du fond vers nous : [outil, x, y, …] ; p = poissons [espèce, x, y, largeur, nage, vers la gauche] ; sorties = les places de ceux qu'on sauve. Tout prend pied dans le sable ou la roche. Outils : peintre.js, et ceux des abysses ci-dessous. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./peintre.js')); else racine.Lieux = f(racine.Peintre); })(typeof self !== 'undefined' ? self : this, function (P) {
  const { mix, lerp, rgb, clair, noir, hasard } = P, m = (...o) => Object.assign({}, ...o), TRAIT = '#2f3a80';
  // [haut, milieu, bas de l'eau, brume, sable clair, sable foncé, roche]
  const TONS = {
    nuit: ['#4d74cc', '#3c58b0', '#34479a', '#5f7fd0', '#aebdf2', '#6474c0', '#6579c9'],
    violine: ['#6f72d2', '#5a55b8', '#4a4299', '#8580d6', '#c4b8f0', '#7a6dbf', '#7f76cc'],
    lagune: ['#4292c6', '#3170b0', '#2c5499', '#569fd0', '#a8cdec', '#5a86c0', '#5588c4'],
    indigo: ['#4b62bd', '#3d4ca6', '#353c8c', '#6374c8', '#b6baf0', '#696fbe', '#6a70c4'],
    rosee: ['#7a7ad6', '#7463c0', '#5b4ea8', '#a08cd8', '#dcc2ec', '#8f78bf', '#8d7cca'],
  };
  const LUEUR = ['#aef6ff', '#ffe9a8', '#ffc2ea', '#c9ffd9', '#d9ccff'];
  /* ---- l'eau et ses lumières ---- */
  P.prototype.large_ = function (T, s = 1, aube = 0) { const { g, W, H, v } = this, r = hasard(s * 29 + 3), u = v ? 1 : 1.7, y0 = v ? 700 : 462; g.fillStyle = this.deg(0, this.Y(y0), [T[0], T[1], T[2]]); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) this.rond(r(-.05, 1.05) * W, r(0, .8) * H, r(90, 190) * u, r() < .55 ? clair(T[0], .3) : noir(T[2], .22), r(.16, .34), r(50, 120) * u);
    if (aube) { const x = W * (v ? .6 : .8), y = this.Y(y0); this.rond(x, y, W * (v ? 1 : .62), '#ffe3b8', .3 + .45 * aube, H * (.16 + .34 * aube)); this.rond(x, y, W * (v ? .5 : .3) * (.6 + aube), '#fff6d8', .35 + .45 * aube, H * (.07 + .17 * aube)); } };
  /* la neige des profondeurs et les petites lumières vivantes : jamais deux pareilles, plus nombreuses vers le fond */
  P.prototype.lucioles = function (n, { s = 1, y0 = 0, y1 = 700, c = LUEUR, k = 1 } = {}) { const { W, v } = this, r = hasard(s * 61 + 5), u = v ? 1 : 1.35; for (let i = 0; i < n * 2.2; i++) this.ov(r(0, W), this.Y(r(y0, y1)), r(.5, 1.3) * u, r(.5, 1.3) * u, rgb('#e4edff', r(.18, .5))); for (let i = 0; i < n; i++) { const x = r(0, W), y = this.Y(y0 + (y1 - y0) * Math.pow(r(), .7)), R = (r() < .16 ? r(2.2, 3.6) : r(.9, 1.9)) * u * k, q = r.de(c); this.rond(x, y, R * 6, q, .75); this.ov(x, y, R, R, '#fffff4'); } };
  /* un reste de jour très loin au-dessus : l'ouverture par où l'on est descendu */
  P.prototype.puitsh = function (x, l, h, c = '#cfeaff', a = .4) { const g = this.g; for (const [e, k] of [[1, .5], [.55, .5], [.22, .45]]) { g.fillStyle = this.deg(0, h, [rgb(c, a * k), rgb(c, a * k * .6), rgb(c, a * k * .2), rgb(c, 0)]); g.beginPath(); g.moveTo(x - l * e * .4, -5); g.lineTo(x + l * e * .4, -5); g.lineTo(x + l * e * 1.1 - h * .12, h); g.lineTo(x - l * e * 1.1 - h * .12, h); g.fill(); } this.rond(x, 0, l * 1.3, '#eafcff', .6, l * .5); };
  /* un pan de falaise sur un bord, avec ses rondeurs et quelques lumières accrochées */
  P.prototype.falaise = function (sens, l, { c, s = 1, y0 = -20, y1 = 900, vie = 5 } = {}) { const { g, W } = this, r = hasard(s * 13 + 9), a = this.Y(y0), b = Math.min(this.H + 20, this.Y(y1)), X = x => sens > 0 ? W - x : x, n = 8, L = [...Array(n + 1)].map((_, i) => [X(l * (i % 2 ? r(.95, 1.2) : r(.6, .85)) * (.75 + .5 * Math.abs(i / n - .4))), lerp(a, b, i / n)]), C = this.courbe(L, 44), T = d => { g.beginPath(); g.moveTo(X(-20), a); for (const p of C) g.lineTo(p[0] + d, p[1]); g.lineTo(X(-20), b); g.closePath(); }; T(sens > 0 ? -4 : 4); g.fillStyle = rgb(noir(c, .4), .25); g.fill(); T(0); g.save(); g.fillStyle = this.deg(0, 0, [noir(c, .35), c, clair(c, .16)], X(0), X(l * 1.2)); g.fill(); g.clip();
    for (let i = 0; i < 6; i++) { const z = lerp(a, b, (i + r(.2, .8)) / 6), q = l * r(.4, .8); this.ov(X(l * r(.2, .7)), z, q, q * r(.8, 1.3), rgb(i % 2 ? clair(c, .3) : noir(c, .3), .16)); } g.restore(); this.trait(C, 2.2, rgb(clair(c, .5), .55)); for (let i = 0; i < vie; i++) { const p = C[4 + (r() * 36 | 0)], q = r(1.4, 2.8) * (this.v ? 1 : 1.4), k = r.de(LUEUR); this.rond(p[0], p[1], q * 7, k, .8); this.ov(p[0], p[1], q, q, '#fffff4'); } };
  /* de gros rochers ronds, le pied dans le sable */
  P.prototype.galet = function (x, y, a, b, { c = '#6a78c6', s = 1, vie = 2 } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 19 + 2), n = 13, T = [...Array(n)].map((_, i) => { const t = i / n * 6.283, z = r(.93, 1.07); return [x + Math.cos(t) * a * z, y - b * .72 + Math.sin(t) * b * z]; }); this.ombre(x, y + 1, a * .95, a * .16, .3); g.save(); g.beginPath(); g.rect(-60, -60, this.W + 120, y + 62); g.clip(); this.tour(T); g.fillStyle = this.deg(y - b * 1.7, y, [clair(c, .36), c, noir(c, .3)]); g.fill(); g.save(); g.clip(); this.ov(x - a * .3, y - b * 1.25, a * .5, b * .34, rgb('#ffffff', .2), -.2); this.ov(x + a * .55, y - b * .3, a * .6, b * .7, rgb(noir(c, .5), .16)); for (let i = 0; i < 3; i++) this.ov(x + r(-.6, .5) * a, y - b * r(.3, 1.1), a * r(.05, .11), a * r(.03, .07), rgb(noir(c, .35), .35)); g.restore(); this.tour(T); g.lineWidth = 1.5; g.strokeStyle = rgb(TRAIT, .5); g.stroke(); g.restore(); for (let i = 0; i < vie; i++) { const t = r(-2.6, -.5), X = x + Math.cos(t) * a * .8, Y = y - b * .72 + Math.sin(t) * b * .8, q = r(1.3, 2.4) * (this.v ? 1 : 1.4), k = r.de(LUEUR); this.rond(X, Y, q * 6, k, .8); this.ov(X, Y, q, q, '#fffff4'); } this.butte(x, y + 2, a * .96, 5, s); };
  /* ---- le vivant ---- */
  /* un corail qui brille : ses bouts sont de petites lampes */
  P.prototype.brillant = function (x, y, h, { c = '#54d6cf', bout = '#e6fff8', s = 1, larg = 1 } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 47 + 3), S = [], B = [], br = (X, Y, a, l, e, n) => { const x1 = X + Math.sin(a) * l, y1 = Y - Math.cos(a) * l, k = r(-.2, .2); S.push([X, Y, (X + x1) / 2 + Math.cos(a) * l * k, (Y + y1) / 2 + Math.sin(a) * l * k, x1, y1, e]); if (!n) { B.push([x1, y1, Math.max(1.3, h * r(.026, .046))]); return; } const q = r(.26, .46), z = r() < .5 ? 1 : -1; br(x1, y1, a - q * z, l * r(.66, .84), e * .78, n - 1); br(x1, y1, a + q * z * r(.8, 1.2), l * r(.54, .74), e * .74, n - 1); }; this.rond(x, y - h * .6, h * .9, c, .5); this.ombre(x, y + 1, h * .26 * larg); for (const i of [-1, 0, 1]) br(x + i * h * .1 * larg, y + 2, i * .4 * larg + r(-.1, .1), h * (i ? .3 : .38) * r(.9, 1.1), h * .062, 2);
    g.lineCap = 'round'; const p = (w, k) => { for (const [a, b, u, z, X, Y, e] of S) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(u, z, X, Y); g.lineWidth = e + w; g.strokeStyle = k; g.stroke(); } }; p(Math.max(1.6, h * .03), rgb(noir(c, .5))); p(0, this.deg(y - h, y, [clair(c, .35), c, noir(c, .2)])); for (const [X, Y, q] of B) { this.rond(X, Y, q * 5, bout, .9); this.ov(X, Y, q, q, '#fffff6'); } this.butte(x, y + 3, h * .22 * larg, 4, s); };
  /* un bouquet de vers géants : de longs tubes clairs, chacun son panache */
  P.prototype.versg = function (x, y, h, { c = '#ff8d86', n = 6, s = 1 } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 37 + 8); this.ombre(x, y + 1, h * .36); const L = [...Array(n)].map((_, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; return [u + r(-.14, .14), h * (1 - Math.abs(u) * r(.22, .46)) * r(.84, 1.05), r()]; }).sort((a, b) => a[2] - b[2]); g.lineCap = 'round'; for (const [u, H, q] of L) { const X = x + u * h * .24, d = u * H * .3 + r(-.05, .05) * H, e = h * r(.07, .092), C = this.courbe([[X, y + 3], [X + d * .3, y - H * .4], [X + d, y - H * .78]], 10), [tx, ty] = C[10]; for (let i = -3; i < 4; i++) { const a = i * .24 + u * .3 + r(-.05, .05), l = H * .27 * (1 - Math.abs(i) * .07); this.trait(this.courbe([[tx, ty + 2], [tx + Math.sin(a) * l * .6 + i * .6, ty - Math.cos(a) * l * .55], [tx + Math.sin(a) * l, ty - Math.cos(a) * l]], 6), h * .04, rgb(i % 2 ? c : clair(c, .28))); } this.trait(C, e * 1.35, rgb('#7078b6')); this.trait(C, e, rgb(mix('#dfe2fa', '#aab0e0', q * .7))); this.trait(C.map(p => [p[0] - e * .2, p[1]]), e * .24, rgb('#ffffff', .8)); this.ov(tx, ty, e * .72, e * .3, rgb('#7078b6')); } this.butte(x, y + 3, h * .3, 5, s); };
  /* une cheminée chaude : un tas de roche rond, sa bouche qui rougeoie doucement, et des bulles tièdes qui montent */
  P.prototype.cheminee = function (x, y, h, { c = '#6b6fbd', s = 1, bulles = 7, larg = 1 } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 83 + 4), n = 7, A = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n, w = h * larg * (.27 - .16 * Math.pow(u, .7)) * (i % 2 ? r(1.06, 1.2) : r(.88, 1)); A.push([x - w + r(-.01, .01) * h, y + 3 - h * u]); B.push([x + w * r(.92, 1.08), y + 3 - h * u]); } this.ombre(x, y + 1, h * .27 * larg); this.rond(x, y - h * 1.05, h * .6, '#ffcf9a', .75, h * .7); const T = [...A, ...B.reverse()]; g.save(); this.plante(x, y + 2, 0, () => { this.tour(T); g.fillStyle = this.deg(0, 0, [clair(c, .32), c, noir(c, .34)], x - h * .25, x + h * .25); g.fill(); g.lineWidth = 1.6; g.strokeStyle = rgb(TRAIT, .55); g.stroke(); g.clip(); for (let i = 0; i < 5; i++) { const Y = y - h * r(.1, .85); this.trait(this.courbe([[x - h * .3, Y + r(-4, 4)], [x - h * .05, Y + h * .05], [x + h * .3, Y - r(0, 6)]], 8), h * .016, rgb(i % 2 ? '#ffffff' : noir(c, .5), .22)); } g.fillStyle = this.deg(y - h, y - h * .55, [rgb('#ffd9a0', .75), rgb('#ffb38c', 0)]); g.fillRect(x - h * .4, y - h * 1.1, h * .8, h * .6); }); g.restore(); this.ov(x, y - h * .985, h * .1 * larg, h * .036, '#fff0c4'); for (let i = 0; i < bulles; i++) { const u = (i + r(.2, .9)) / bulles, X = x + Math.sin(u * 7 + s) * h * .12 * u, Y = y - h * (1.05 + u * .95), R = h * r(.018, .045) * (1.2 - u * .4); g.beginPath(); g.arc(X, Y, R, 0, 7); g.fillStyle = rgb('#ffe6c4', .3 * (1 - u * .5)); g.fill(); g.lineWidth = 1.2; g.strokeStyle = rgb('#fff3df', .85 * (1 - u * .6)); g.stroke(); this.ov(X - R * .3, Y - R * .35, R * .26, R * .2, rgb('#ffffff', .9)); } this.butte(x, y + 3, h * .26 * larg, 5, s); };
  /* une méduse du lointain : elle flotte, c'est sa vie */
  P.prototype.medusel = function (x, y, R, c = '#ffb3e4', a = .8, s = 1) { const g = this.g, r = hasard(s * 7 + 6); y = this.Y(y); g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(r(-.22, .22)); this.rond(0, 0, R * 2.4, c, .55); g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const X = (i / 5 - .5) * R * 1.35, L = R * r(1.1, 2.1), k = r(-.25, .25) * R; g.beginPath(); g.moveTo(X, R * .1); g.bezierCurveTo(X + k, L * .4, X - k * 1.4, L * .7, X + k * .7, L); g.lineWidth = Math.max(1, R * r(.05, .1)); g.strokeStyle = rgb(clair(c, .25), .7); g.stroke(); } g.beginPath(); g.moveTo(-R, R * .2); g.bezierCurveTo(-R * 1.05, -R * 1.05, R * 1.05, -R * 1.05, R, R * .2); g.quadraticCurveTo(R * .75, R * .42, R * .5, R * .2); g.quadraticCurveTo(R * .25, R * .44, 0, R * .22); g.quadraticCurveTo(-R * .25, R * .44, -R * .5, R * .2); g.quadraticCurveTo(-R * .75, R * .42, -R, R * .2); g.fillStyle = this.deg(-R, R * .4, [clair(c, .7), c, noir(c, .12)]); g.fill(); this.ov(-R * .38, -R * .38, R * .24, R * .11, rgb('#ffffff', .75), -.6); g.restore(); };
  /* un lys de mer : une tige souple et sa couronne */
  P.prototype.lys = function (x, y, h, { c = '#ffd27e', s = 1, pen = 0 } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 23 + 4), tx = x + h * (pen + r(-.06, .06)), ty = y - h * .62; this.rond(tx, ty - h * .1, h * .5, c, .42); this.ombre(x, y + 1, h * .1); g.lineCap = 'round'; const T = this.courbe([[x, y + 2], [x + h * (pen * .2 - .04), y - h * .3], [tx, ty]], 12); this.trait(T, h * .05, rgb(noir(c, .42))); this.trait(T, h * .028, rgb(c)); for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, a = u * 1.15 + pen, l = h * .4 * (1 - .18 * Math.abs(u)) * r(.9, 1.08), C = this.courbe([[tx, ty], [tx + Math.sin(a) * l * .62, ty - Math.cos(a) * l * .5], [tx + Math.sin(a) * l * 1.02, ty - Math.cos(a) * l], [tx + Math.sin(a) * l * .86 - u * l * .16, ty - Math.cos(a) * l * 1.12]], 12); this.trait(C, h * .042, rgb(noir(c, .3))); this.trait(C, h * .024, rgb(clair(c, .3))); this.ov(...C[12], h * .02, h * .02, '#fffff2'); } this.ov(tx, ty, h * .045, h * .04, rgb(clair(c, .2))); this.butte(x, y + 3, h * .11 + 3, 4, s); };
  /* une éponge de verre, une lumière dedans */
  P.prototype.vase = function (x, y, h, { c = '#a9ecf4', s = 1 } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 53 + 1), w = h * .3; this.rond(x, y - h * .55, h * .85, c, .7); this.ombre(x, y + 1, w * .9); const T = () => { g.beginPath(); g.moveTo(x - w * .5, y + 3); g.bezierCurveTo(x - w * 1.35, y - h * .35, x - w * 1.1, y - h * .7, x - w * .8, y - h); g.lineTo(x + w * .8, y - h); g.bezierCurveTo(x + w * 1.1, y - h * .7, x + w * 1.35, y - h * .35, x + w * .5, y + 3); g.closePath(); }; T(); g.fillStyle = this.deg(0, 0, [clair(c, .5), clair(c, .75), c, noir(c, .22)], x - w * 1.2, x + w * 1.2); g.fill(); g.save(); g.clip(); this.rond(x, y - h * .45, h * .5, '#fffbe0', .9); for (let i = 0; i < 9; i++) this.ov(x + r(-.85, .85) * w, y - h * r(.1, .9), w * r(.1, .2), w * r(.13, .26), rgb(noir(c, .18), .4), r(-.4, .4)); g.restore(); T(); g.lineWidth = 1.6; g.strokeStyle = rgb(noir(c, .5), .7); g.stroke(); this.ov(x, y - h, w * .8, w * .22, rgb(noir(c, .3))); this.ov(x, y - h + w * .04, w * .66, w * .15, '#fffde8'); this.butte(x, y + 3, w * .8, 4, s); };
  /* un coquillage qui luit, posé dans le sable */
  P.prototype.luisant = function (x, y, R, { c = '#8ff2e6', raie = '#2f9fa8', rot = 0, s = 1 } = {}) { const Y = this.Y(y); this.rond(x, Y - R * .3, R * 2.6, c, .7, R * 1.8); this.coque(x, y, R, { c: rgb2(clair(c, .3)), raie, rot, s }); };
  const rgb2 = c => '#' + c.map(k => Math.round(k).toString(16).padStart(2, '0')).join('');
  /* des perles tombées dans le sable */
  P.prototype.perles = function (x, y, n, et, { s = 1, r0 = 3, r1 = 7 } = {}) { const r = hasard(s * 71 + 9); y = this.Y(y); for (let i = 0; i < n; i++) { const X = x + r(-1, 1) * et, Y = y + r(-.16, .16) * et, R = r(r0, r1); this.rond(X, Y, R * 3, '#fff3dc', .6); this.ombre(X, Y + R * .7, R * .9, R * .3); this.ov(X, Y, R, R, rgb('#c9a9d8')); this.ov(X - R * .06, Y - R * .08, R * .9, R * .9, rgb('#fff4ee')); this.ov(X - R * .3, Y - R * .36, R * .3, R * .22, '#ffffff', -.5); } };
  /* une arche de roche ronde : ses deux pieds dans le sable */
  P.prototype.arche = function (x, y, l, h, { c, s = 1 } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 11 + 1), e = l * .2, ex = [...Array(15)].map((_, i) => { const t = Math.PI * (1 - i / 14), z = r(.95, 1.07); return [x + Math.cos(t) * l * .5 * z, y + 6 - Math.pow(Math.sin(t), .72) * h * z]; }), it = [...Array(13)].map((_, i) => { const t = Math.PI * i / 12, z = r(.94, 1.05); return [x + Math.cos(t) * (l * .5 - e) * z, y + 6 - Math.pow(Math.sin(t), .72) * (h - e * 1.05) * z]; }); this.ombre(x - l * .4, y + 1, e * .8); this.ombre(x + l * .4, y + 1, e * .8); this.plante(x, y + 2, 0, () => { g.beginPath(); for (const p of this.courbe(ex, 60)) g.lineTo(...p); for (const p of this.courbe(it, 50)) g.lineTo(...p); g.closePath(); g.fillStyle = this.deg(y - h, y, [clair(c, .3), c, noir(c, .28)]); g.fill(); g.lineWidth = 1.6; g.strokeStyle = rgb(TRAIT, .45); g.stroke(); }); this.trait(this.courbe(ex, 60).slice(12, 40).map(p => [p[0], p[1] + 3]), 2.4, rgb('#ffffff', .3)); for (const i of [3, 6, 9, 11]) { const [X, Y] = ex[i], q = r(1.4, 2.6) * (this.v ? 1 : 1.4); this.rond(X, Y + q, q * 6, r.de(LUEUR), .8); this.ov(X, Y + q, q, q, '#fffff4'); } this.butte(x - l * .4, y + 3, e * .7, 5, s); this.butte(x + l * .4, y + 3, e * .7, 5, s + 1); };

  /* ---- les douze fonds ---- */
  const sol = (t, T, s, y0, creux = 1) => { const b = !t.v; t.brume = T[3]; t.roc = [clair_(T[6], .2), noir_(T[6], .2)]; t.sable(x => y0 + (b ? 10 : 8) * creux * Math.sin(x / (b ? 140 : 78) + s * 1.9) + (b ? 4 : 3) * Math.sin(x / 33 + s), { s, clair: T[4], fonce: T[5], brume: T[3], reflets: .32, rides: .8 }); }, clair_ = (c, q) => rgb2(clair(c, q)), noir_ = (c, q) => rgb2(noir(c, q));
  const base = (t, T, s, { aube = 0, monts = 1, avant, lum = 1, creux = 1 } = {}) => { const b = !t.v, y0 = b ? 462 : 700; t.large_(T, s, aube); if (avant) avant(b, y0); if (monts) { t.lointain(y0 + 4, (b ? 120 : 84) * monts, mix(T[2], T[3], .42), .55, s, b ? 150 : 88); t.lointain(y0 + 6, (b ? 62 : 46) * monts, mix(T[2], T[6], .3), .7, s + 7, b ? 90 : 60); } t.lucioles(Math.round((b ? 70 : 44) * lum), { s, y1: y0 - 10 }); sol(t, T, s, y0, creux); };
  const FOND = {
    descente: (t, T, a) => { base(t, T, 1, { aube: a, avant: b => t.puitsh(b ? 860 : 270, b ? 190 : 120, b ? 380 : 540) }); const b = !t.v; t.falaise(-1, b ? 74 : 26, { c: T[6], s: 3 }); t.falaise(1, b ? 90 : 30, { c: T[6], s: 8 }); },
    pente: (t, T, a) => { const b = !t.v; base(t, T, 2, { aube: a, creux: 2.2, monts: .7 }); t.dune(x => (b ? 540 : 800) - (b ? 40 : 30) * Math.sin(x / (b ? 420 : 170) + .6), b ? 80 : 70); },
    plaine: (t, T, a) => { const b = !t.v; base(t, T, 3, { aube: a, monts: 1.2 }); t.galet(b ? 1060 : 384, b ? 500 : 734, b ? 96 : 50, b ? 64 : 36, { c: T[6], s: 4 }); t.galet(b ? 700 : 30, b ? 488 : 722, b ? 60 : 40, b ? 40 : 28, { c: T[6], s: 9 }); },
    coraux: (t, T, a) => { const b = !t.v; base(t, T, 4, { aube: a, lum: 1.2 }); for (const [x, y, h, c, s] of b ? [[640, 480, 70, '#54d6cf', 2], [980, 478, 90, '#ff9ad0', 5], [1090, 488, 110, '#ffd666', 7], [30, 490, 120, '#54d6cf', 3]] : [[18, 716, 74, '#54d6cf', 3], [330, 712, 50, '#ff9ad0', 5], [396, 722, 78, '#ffd666', 7]]) t.brillant(x, y, h, { c, s }); },
    cheminees: (t, T, a) => { const b = !t.v; base(t, T, 5, { aube: a, monts: .8 }); for (const [x, y, h, s] of b ? [[1070, 486, 230, 2], [960, 478, 130, 5], [40, 492, 200, 7]] : [[382, 724, 150, 2], [300, 712, 70, 5], [22, 726, 120, 7]]) t.cheminee(x, y, h, { c: T[6], s, larg: 1.05 }); },
    canyon: (t, T, a) => { const b = !t.v; base(t, T, 6, { aube: a, monts: 1.6, avant: b => t.rond(b ? 860 : 206, b ? 300 : 420, b ? 300 : 210, clair(T[0], .4), .6, b ? 220 : 340) }); t.falaise(-1, b ? 110 : 34, { c: T[6], s: 12, vie: 8 }); t.falaise(1, b ? 70 : 38, { c: T[6], s: 17, vie: 8 }); },
    vers: (t, T, a) => { const b = !t.v; base(t, T, 7, { aube: a }); for (const [x, y, h, c, n, s] of b ? [[1050, 484, 150, '#ff8d86', 7, 3], [930, 476, 90, '#ffb45c', 5, 5], [50, 488, 160, '#8ddcff', 6, 8]] : [[372, 722, 96, '#ff8d86', 6, 3], [286, 712, 52, '#ffb45c', 4, 5], [30, 724, 92, '#8ddcff', 5, 8]]) t.versg(x, y, h, { c, n, s }); },
    meduses: (t, T, a) => { const b = !t.v; base(t, T, 8, { aube: a, lum: 1.3, monts: .8, avant: b => { for (const [x, y, R, c, q, s] of b ? [[700, 90, 26, '#d2b0ff', .55, 1], [1090, 130, 46, '#ffb3e4', .85, 2], [930, 250, 20, '#a9f0ff', .5, 3], [160, 80, 34, '#ffb3e4', .6, 4], [1010, 360, 28, '#d2b0ff', .75, 5]] : [[44, 150, 18, '#d2b0ff', .6, 1], [376, 128, 26, '#ffb3e4', .85, 2], [330, 580, 16, '#a9f0ff', .6, 3], [34, 560, 22, '#ffb3e4', .75, 4], [206, 640, 12, '#d2b0ff', .55, 5]]) t.medusel(x, y, R, c, q, s); } }); },
    vallee: (t, T, a) => { const b = !t.v; base(t, T, 9, { aube: a, monts: 1.1, creux: 1.6 }); t.arche(b ? 1000 : 330, b ? 484 : 720, b ? 260 : 150, b ? 190 : 120, { c: T[6], s: 3 }); },
    rochers: (t, T, a) => { const b = !t.v; base(t, T, 10, { aube: a }); for (const [x, y, A, B, s] of b ? [[1080, 494, 110, 90, 2], [960, 482, 66, 46, 5], [60, 496, 120, 84, 7], [720, 480, 40, 26, 9]] : [[380, 728, 66, 58, 2], [306, 714, 34, 24, 5], [22, 730, 58, 50, 7]]) t.galet(x, y, A, B, { c: T[6], s, vie: 4 }); },
    lampes: (t, T, a) => { const b = !t.v; base(t, T, 11, { aube: a, lum: 1.2 }); for (const [x, y, h, c, s] of b ? [[1080, 488, 150, '#a9ecf4', 2], [980, 478, 90, '#ffc6e2', 4], [50, 490, 140, '#ffe7a4', 6], [700, 478, 56, '#a9ecf4', 8]] : [[384, 724, 96, '#a9ecf4', 2], [318, 712, 52, '#ffc6e2', 4], [26, 726, 88, '#ffe7a4', 6]]) t.vase(x, y, h, { c, s }); },
    berceau: (t, T, a) => { const b = !t.v; base(t, T, 12, { aube: a, lum: 1.5, monts: .9 }); t.falaise(-1, b ? 60 : 22, { c: T[6], s: 21, vie: 9 }); for (const [x, y, h, c, s] of b ? [[1100, 490, 130, '#ff9ad0', 11], [36, 496, 110, '#ffd666', 13]] : [[396, 726, 88, '#ff9ad0', 11], [26, 728, 70, '#ffd666', 13]]) t.brillant(x, y, h, { c, s }); },
  };

  /* ---- les 23 lieux ---- */
  const BR = (x, y, h, c, s) => ['brillant', x, y, h, { c, s }], CY = '#54d6cf', RO = '#ff9ad0', OR = '#ffd666', VI = '#b79cff', LU = (x, y, R, rot = 0, c = '#8ff2e6', raie = '#2f9fa8') => ['luisant', x, y, R, { rot, c, raie }], VS = (x, y, h, c, n, s) => ['versg', x, y, h, { c, n, s }], VA = (x, y, h, c, s) => ['vase', x, y, h, { c, s }], LY = (x, y, h, c, s, pen = 0) => ['lys', x, y, h, { c, s, pen }], ET = (x, y, R, c, rot = .3) => ['etoile', x, y, R, { c, rot }], RC = (x, y, a, b, c, s) => ['galet', x, y, a, b, { c, s }];
  const CINQ = { v: [[160, 834, 40], [212, 854, 40], [264, 834, 40], [186, 872, 36], [240, 874, 36]], h: [[780, 520, 64], [850, 546, 64], [920, 518, 64], [810, 574, 56], [890, 580, 56]] }, UN = (v, h) => ({ v: [[206, 838, v]], h: [[890, 520, h]] });
  const lieu = (id, nom, fond, ton, aube, v, h, pv, ph, S) => ({ id, nom, fond, ton, aube, v: { d: v, p: pv, ...(S ? { sorties: S.v } : {}) }, h: { d: h, p: ph, ...(S ? { sorties: S.h } : {}) } });
  const L = [
    lieu('descente', 'La descente', 'descente', 'nuit', .05, [BR(56, 872, 70, CY, 3), LY(352, 876, 74, OR, 5, .1), ET(120, 886, 12, '#ffb0d2')], [BR(770, 582, 110, CY, 3), LY(1060, 584, 140, OR, 5, .1), ET(900, 594, 19, '#ffb0d2')], [['zv_lune', 206, 806, 46, 'va'], ['zv_platy', 110, 556, 32, 'va', 1]], [['zv_lune', 900, 430, 84, 'va'], ['zv_platy', 960, 330, 48, 'va', 1]]),
    lieu('coquillages', 'La pente aux coquillages', 'pente', 'lagune', .08, [LU(60, 872, 19, -.2), LU(122, 886, 13, .3, '#ffe0a0', '#d0923a'), LU(300, 884, 15, .1, '#ffc6e6', '#c56aa6'), LU(364, 870, 22, .2), LU(210, 890, 11, -.1, '#d9ccff', '#8a70cc')], [LU(760, 578, 32, -.2), LU(860, 594, 20, .3, '#ffe0a0', '#d0923a'), LU(980, 592, 24, .1, '#ffc6e6', '#c56aa6'), LU(1086, 580, 36, .2), LU(40, 588, 28, .1)], [['zn_gramma', 206, 808, 32, 'va'], ['zv_ange', 300, 556, 36, 'va', 1]], [['zn_gramma', 900, 440, 50, 'va'], ['zv_ange', 960, 330, 56, 'va', 1]]),
    lieu('pieuvres', 'La plaine des pieuvres', 'plaine', 'violine', .1, [LY(50, 874, 80, '#ffb0de', 2, -.08), LY(96, 886, 48, OR, 6, .1), BR(368, 878, 56, CY, 9)], [LY(740, 582, 150, '#ffb0de', 2, -.08), LY(1090, 586, 120, OR, 6, .1), BR(1010, 592, 70, CY, 9)], [['zv_platy', 290, 556, 32, 'va', 1], ['zn_papillon', 90, 808, 32, 'va']], [['zv_platy', 960, 330, 48, 'va', 1], ['zn_papillon', 1000, 430, 50, 'va']], CINQ),
    lieu('coraux', 'La forêt qui s’allume', 'coraux', 'nuit', .12, [BR(60, 874, 92, RO, 12), BR(120, 888, 46, OR, 14), BR(356, 872, 100, CY, 16), BR(292, 888, 42, VI, 18)], [BR(750, 582, 140, RO, 12), BR(850, 594, 72, OR, 14), BR(1070, 580, 150, CY, 16), BR(970, 594, 66, VI, 18), BR(50, 590, 90, VI, 20)], [['zn_gramma', 206, 808, 32, 'va'], ['zv_ange', 120, 556, 34, 'va']], [['zn_gramma', 900, 420, 50, 'va'], ['zv_ange', 960, 330, 56, 'va']]),
    lieu('cheminees', 'Les cheminées chaudes', 'cheminees', 'violine', .14, [VS(60, 876, 58, '#ffb45c', 5, 4), RC(352, 884, 34, 20, '#6b6fbd', 3), ET(130, 888, 12, '#ffd27a')], [VS(770, 584, 96, '#ffb45c', 6, 4), RC(890, 594, 46, 26, '#6b6fbd', 3), ET(990, 594, 19, '#ffd27a')], [['zv_crabe', 206, 866, 32, 'pose'], ['zv_platy', 110, 556, 32, 'va']], [['zv_crabe', 940, 572, 52, 'pose'], ['zv_platy', 900, 330, 48, 'va']]),
    lieu('sousmarin', 'Le canyon', 'canyon', 'lagune', .16, [BR(48, 874, 64, OR, 22), LU(122, 886, 13, .2), VA(364, 876, 62, '#a9ecf4', 5)], [BR(740, 584, 104, OR, 22), LU(1010, 594, 20, .2), VA(1080, 586, 110, '#a9ecf4', 5)], [['zv_lune', 300, 556, 42, 'va', 1]], [['zv_lune', 970, 340, 76, 'va', 1]], UN(50, 84)),
    lieu('vers', 'Le jardin des vers géants', 'vers', 'indigo', .18, [VS(66, 878, 84, '#7fd98a', 6, 11), VS(352, 880, 90, '#d3c4ff', 6, 13), LU(206, 890, 12, .1)], [VS(760, 584, 140, '#7fd98a', 7, 11), VS(1070, 586, 150, '#d3c4ff', 7, 13), LU(920, 594, 20, .1)], [['zn_papillon', 206, 808, 32, 'va', 1], ['zn_gramma', 290, 556, 32, 'va']], [['zn_papillon', 910, 430, 50, 'va', 1], ['zn_gramma', 950, 330, 48, 'va']]),
    lieu('meduses', 'Le ciel des méduses', 'meduses', 'violine', .2, [LY(56, 876, 66, '#a9f0ff', 4, .1), BR(362, 878, 60, RO, 24), ET(210, 888, 12, '#ffd27a')], [LY(760, 584, 120, '#a9f0ff', 4, .1), BR(1080, 586, 100, RO, 24), ET(900, 594, 19, '#ffd27a')], [], [], { v: [[150, 838, 36], [206, 856, 36], [262, 838, 36], [180, 876, 32], [236, 878, 32], [306, 862, 34], [104, 862, 34]], h: [[780, 520, 58], [850, 546, 58], [920, 518, 58], [810, 574, 52], [890, 580, 52], [980, 552, 56], [1040, 524, 56]] }),
    lieu('huitres', 'La vallée des huîtres', 'vallee', 'lagune', .24, [['perles', 120, 884, 5, 40, { s: 3 }], BR(44, 872, 74, VI, 26), LU(330, 886, 14, .1, '#d9ccff', '#8a70cc'), LY(382, 876, 58, OR, 8)], [['perles', 860, 590, 6, 60, { s: 3, r0: 5, r1: 10 }], BR(740, 582, 116, VI, 26), LU(960, 594, 22, .1, '#d9ccff', '#8a70cc'), LY(1090, 586, 110, OR, 8)], [['zv_ange', 206, 808, 34, 'va']], [['zv_ange', 900, 430, 56, 'va']]),
    lieu('cachettes', 'Les rochers du poisson-lanterne', 'rochers', 'indigo', .26, [RC(60, 882, 48, 34, '#6f7bcc', 14), BR(116, 888, 40, CY, 28), RC(362, 884, 44, 28, '#7a74c8', 16)], [RC(760, 588, 80, 54, '#6f7bcc', 14), BR(870, 594, 70, CY, 28), RC(1080, 590, 74, 48, '#7a74c8', 16)], [['zn_gramma', 290, 556, 32, 'va', 1]], [['zn_gramma', 960, 330, 50, 'va', 1]], UN(46, 76)),
    lieu('hippocampes', 'L’arche des hippocampes', 'vallee', 'rosee', .3, [BR(50, 874, 84, RO, 30), LY(112, 886, 46, '#a9f0ff', 11, -.1), LU(300, 888, 13, .2, '#ffc6e6', '#c56aa6')], [BR(740, 584, 130, RO, 30), LY(1090, 586, 110, '#a9f0ff', 11, -.1), LU(990, 594, 22, .2, '#ffc6e6', '#c56aa6')], [['zv_platy', 110, 556, 32, 'va']], [['zv_platy', 950, 330, 48, 'va']], UN(52, 88)),
    lieu('perles', 'Le sable aux perles', 'pente', 'violine', .34, [['perles', 90, 878, 7, 60, { s: 5 }], ['perles', 310, 884, 8, 70, { s: 8, r0: 3, r1: 8 }], LU(206, 890, 12, .1, '#ffc6e6', '#c56aa6')], [['perles', 800, 584, 8, 80, { s: 5, r0: 5, r1: 11 }], ['perles', 1040, 588, 9, 80, { s: 8, r0: 5, r1: 12 }], LU(930, 596, 20, .1, '#ffc6e6', '#c56aa6')], [['zv_lune', 206, 808, 44, 'va', 1]], [['zv_lune', 900, 430, 80, 'va', 1]]),
    lieu('courant', 'Le grand courant', 'canyon', 'nuit', .38, [LY(58, 876, 62, OR, 13, .28), LY(352, 880, 54, '#ffb0de', 15, .28), BR(110, 890, 36, CY, 32)], [LY(750, 584, 110, OR, 13, .28), LY(1080, 588, 100, '#ffb0de', 15, .28), BR(1000, 594, 60, CY, 32)], [['zn_papillon', 300, 556, 34, 'va']], [['zn_papillon', 960, 330, 52, 'va']], CINQ),
    lieu('eponges', 'Le coin des lampes', 'lampes', 'indigo', .42, [VA(56, 878, 74, '#ffc6e2', 11), VA(108, 890, 40, '#a9ecf4', 13), VA(360, 880, 66, '#ffe7a4', 15)], [VA(750, 586, 120, '#ffc6e2', 11), VA(860, 596, 66, '#a9ecf4', 13), VA(1080, 588, 116, '#ffe7a4', 15)], [['zn_gramma', 206, 808, 32, 'va', 1]], [['zn_gramma', 960, 430, 50, 'va', 1]]),
    lieu('ombre', 'Le coin sombre', 'rochers', 'violine', .3, [BR(48, 878, 54, OR, 34), RC(366, 886, 40, 24, '#7f76cc', 21), LU(206, 890, 12, -.1)], [BR(750, 586, 92, OR, 34), RC(1080, 592, 70, 40, '#7f76cc', 21), LU(920, 596, 20, -.1)], [['zv_ange', 120, 556, 32, 'va', 1]], [['zv_ange', 960, 330, 54, 'va', 1]]),
    lieu('lanterne', 'La vieille lanterne', 'plaine', 'nuit', .48, [VS(50, 878, 60, '#ff8d86', 5, 17), BR(364, 880, 58, VI, 36), ET(130, 888, 12, '#ffb0d2')], [VS(750, 586, 104, '#ff8d86', 6, 17), BR(1080, 588, 100, VI, 36), ET(900, 595, 20, '#ffb0d2')], [['zv_platy', 206, 808, 32, 'va']], [['zv_platy', 930, 420, 50, 'va']]),
    lieu('filets', 'Le canyon aux filets', 'canyon', 'indigo', .52, [VA(52, 878, 56, '#a9ecf4', 17), LU(120, 888, 13, .2, '#ffe0a0', '#d0923a'), BR(362, 880, 66, RO, 38)], [VA(750, 586, 100, '#a9ecf4', 17), LU(880, 595, 20, .2, '#ffe0a0', '#d0923a'), BR(1080, 588, 110, RO, 38)], [['zv_ange', 206, 808, 32, 'va', 1]], [['zv_ange', 940, 420, 54, 'va', 1]]),
    lieu('rosace', 'Le jardin de nacre', 'coraux', 'rosee', .58, [LY(60, 876, 78, '#fff0d0', 17, -.06), LY(348, 878, 84, '#ffd0ea', 19, .06), ['perles', 206, 888, 5, 44, { s: 12 }]], [LY(750, 586, 136, '#fff0d0', 17, -.06), LY(1070, 588, 146, '#ffd0ea', 19, .06), ['perles', 910, 594, 6, 60, { s: 12, r0: 4, r1: 9 }]], [['zn_papillon', 206, 808, 32, 'va']], [['zn_papillon', 910, 420, 50, 'va']]),
    lieu('crabes', 'La plaine des crabes', 'plaine', 'lagune', .62, [BR(46, 878, 58, OR, 40), RC(112, 890, 24, 14, '#5588c4', 25), LY(368, 880, 66, '#c9ffd9', 21)], [BR(740, 586, 100, OR, 40), RC(1000, 596, 40, 20, '#5588c4', 25), LY(1090, 588, 120, '#c9ffd9', 21)], [['zn_gramma', 290, 556, 32, 'va', 1]], [['zn_gramma', 960, 330, 50, 'va', 1]], CINQ),
    lieu('raie', 'Le lit de la raie', 'pente', 'indigo', .66, [LU(56, 880, 15, -.2, '#d9ccff', '#8a70cc'), BR(360, 880, 62, CY, 42), ET(140, 888, 13, '#ffd27a')], [LU(760, 590, 28, -.2, '#d9ccff', '#8a70cc'), BR(1080, 588, 108, CY, 42), ET(900, 595, 21, '#ffd27a')], [], []),
    lieu('gourmande', 'La table de la pieuvre', 'lampes', 'violine', .72, [LU(60, 878, 17, -.1, '#ffe0a0', '#d0923a'), LU(116, 889, 12, .3), VA(362, 880, 60, '#a9ecf4', 21)], [LU(760, 588, 30, -.1, '#ffe0a0', '#d0923a'), LU(860, 596, 20, .3), VA(1084, 588, 106, '#a9ecf4', 21)], [['zv_platy', 110, 556, 32, 'va', 1]], [['zv_platy', 950, 330, 48, 'va', 1]], UN(30, 46)),
    lieu('boules', 'Le champ de lumière', 'meduses', 'rosee', .8, [BR(50, 878, 66, CY, 44), BR(360, 880, 70, OR, 46), ['perles', 206, 888, 4, 40, { s: 15 }]], [BR(750, 586, 112, CY, 44), BR(1080, 588, 120, OR, 46), ['perles', 910, 594, 5, 60, { s: 15, r0: 4, r1: 9 }]], [['zv_ange', 206, 808, 32, 'va']], [['zv_ange', 930, 430, 54, 'va']], UN(46, 76)),
    lieu('perle', 'Le berceau de la perle', 'berceau', 'rosee', 1, [LY(66, 878, 72, '#ffe9b0', 23, -.08), BR(350, 878, 78, CY, 48), ['perles', 206, 888, 7, 60, { s: 18, r0: 3, r1: 8 }]], [LY(750, 586, 128, '#ffe9b0', 23, -.08), BR(1070, 588, 130, CY, 48), ['perles', 910, 592, 9, 80, { s: 18, r0: 5, r1: 11 }]], [], []),
  ];
  /* peint le lieu n° i sur une toile de W × H pixels, une seule fois */
  function peindre(g, W, H, i, sans) {
    const large = W > H * 1.05, l = L[i], t = new P(g, W, H, large), f = large ? l.h : l.v; g.save(); g.scale(t.k, t.k); FOND[l.fond](t, TONS[l.ton], l.aube);
    for (const [o, x, y, ...a] of f.d) if (!(sans && sans.includes(o))) t[o](x, y, ...a);
    g.restore(); return t;
  }
  /* la nuit du difficile : déjà tout au fond, donc ni lune ni rayons ; l'eau devient presque noire, et tout ce qui vit s'allume bien plus fort */
  P.luisant(1, 'brillant', 'versg', 'medusel', 'lys', 'vase', 'perles', 'luisant'); P.luisant(0, 'lucioles');
  L.nuit = { teinte: '#5a68b8', eau: '#0f1444', voile: .42, lune: 0, net: 1 };
  return { LIEUX: L, peindre };
});
};
