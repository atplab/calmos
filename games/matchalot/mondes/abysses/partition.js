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
