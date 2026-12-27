/* Matchalot, monde 4, « L'épave » : les trois musiques qui jouent dans ses 10 niveaux. Moteur : aqm.js, gestes.js.
   Couleur du monde : l'harmonica du marin, le basson, le petit luth et des tambours ronds comme des tonneaux ; un peu de mystère, jamais de peur.
   L'épave est dedans : la carte effacée trouvée dans la cabine, dont le trait revient peu à peu, le vieux capitaine et sa jambe de bois, les
   lanternes de la cale qui se balancent avec la houle. Mélodies, accords et arrangements écrits pour Matchalot. */
(function (R, f) { typeof module === "object" && module.exports ? (require("./gestes.js"), f(require("./aqm.js"))) : f(R.AQM); })(typeof self !== "undefined" ? self : this, function (A_) {
  "use strict";
  const { lire, acc, ARC, partition, gestes, grille } = A_,
    partie = (D, m) => { let s = 0; while (s + 1 < D.length && m >= D[s + 1]) s++; return [s, m - D[s]]; };

  /* =====================================================================================================================
     1. « La carte effacée » : ré mineur qui s'ouvre en fa majeur, 118 à la noire, un pas d'aventure. Au début, on ne lit que les grands traits
     de l'air : les petites notes sont effacées. Puis l'encre revient, la mélodie est entière et la mer s'ouvre. ============================ */
  partition("carte", (() => {
    const K = acc({ Dm: "D2 / F3 A3 D4 F4", Bb: "Bb2 / F3 Bb3 D4 F4", C: "C3 / E3 G3 C4 E4", F: "F2 / F3 A3 C4 F4", Gm: "G2 / G3 Bb3 D4 G4", A7: "A2 / E3 G3 C#4 E4" }),
      A = "Dm Dm Bb C Dm Gm Bb A7", A2 = "Dm Dm Bb C F Gm A7 Dm", B = "F C Dm Bb F C Bb C",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60],
      G = grille(`Dm Dm Bb A7 ${A} ${A2} ${B} ${A} Gm C F Bb Gm A7 Dm A7 ${B} ${A2} Dm Bb+A7 Dm Dm`, K),
      T = lire("D5/2 r A4 D5 E5 F5/2 | E5 D5 A4/3 r/3 | D5/2 r Bb4 D5 E5 F5/2 | G5 E5 C5/3 r/3 | A5/3 G5 F5/2 D5/2 | Bb4/2 D5 F5 G5/2 D5/2 | F5 E5 D5 Bb4 D5/2 F5/2 | C#5/3 E5/3 r/2"),
      T2 = lire("D5/2 r A4 D5 E5 F5/2 | E5 D5 A4/3 r/3 | D5/2 r Bb4 D5 E5 F5/2 | G5 E5 C5/3 r/3 | A5/3 G5 F5/2 C5/2 | Bb4/2 D5 F5 G5/2 D5/2 | C#5/2 E5 G5 E5/2 C#5/2 | D5/5 r/3"),
      /* au bout des phrases, le compas répond */
      ECHO = lire("| r/5 F4 A4 D5 | | r/5 E4 G4 C5 | | | | r/5 A4 C#5 E5"),
      N = lire("C5/2 F5 G5 A5/4 | G5/2 E5 F5 G5/4 | F5/2 D5 E5 F5/2 A5/2 | D5/6 r/2 | C5/2 F5 G5 A5/4 | G5/2 F5 E5 C5/4 | D5/2 F5 E5 D5/2 Bb4/2 | C5/5 r/3"),
      Nb = lire("A4/4 C5/4 | C5/4 G4/4 | A4/4 D5/4 | F4/4 Bb4/4 | A4/4 C5/4 | E4/4 G4/4 | Bb4/4 F4/4 | G4/4 E4/4"),
      CABINE = lire("D5/3 Bb4/3 G4/2 | G4/2 C5/2 E5/4 | C5/3 A4/3 F4/2 | F4/2 Bb4/2 D5/4 | Bb4/3 D5/3 G5/2 | E5/4 C#5/2 A4/2 | D5/3 F5/3 E5/2 | A4/2 C#5/2 G5/2 E5/2"),
      FIN = lire("D5/2 r A4 D5 E5 F5/2 | F5 D5 Bb4/2 C#5/2 E5/2 | D5/6 r/2 | r/8");
    return {
      nom: "La carte effacée", bpm: 118, clair: 1.3, t: 8, lilt: 0.04, mesures: 64, sections: S.slice(1), penta: [2, 5, 7, 9, 0], niveau: 1.86,
      accords: G,
      fond: (m) => { const [s, k] = partie(S, m); return s === 5 ? (k < 6 ? [0.6, 0.7] : [0.8, 0.8]) : [[0.6, 0.5], [0.6, 0.5], [0.75, 0.6], [1.15, 0.95], [0.75, 0.6], 0, [1.2, 1], [0.95, 0.75], [0.75, 0.6]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 8 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m), g2 = G[m][1] ? gestes(note, G[m][1][1], r, m) : g,
          /* la basse d'aventure : un, deux-et, trois, quatre */
          basse = (f) => { g.basse([[0, "b", 0.9, 2.4], [3, "q", 0.55, 0.9]], f); g2.basse([[4, "b", 0.74, 1.8], [6, "q", 0.6, 1.6]], f); },
          houle = (f) => g.court("harpe", 50, 79, m & 1 ? [6, 4, 5, 3, 4, 2, 3, 1] : [0, 2, 1, 3, 2, 4, 3, 5], f, { large: 0.8, d: 3.2, acc: [3, 6] }),
          luth = (f) => { g.gratte("strum", 58, 75, 3, [[1.5, 0.45], [3, 0.85]], 1.4 * f, { c: 0.32 }); g2.gratte("strum", 58, 75, 3, [[4, 0.45], [6, 0.9]], 1.4 * f, { c: 0.32 }); },
          pas = (f) => { g.gratte("pizz", 58, 74, 2, [[2, 0.8]], f, { c: -0.32, e: 0.03, sens: 1 }); g2.gratte("pizz", 58, 74, 2, [[5, 0.5], [6, 0.8]], f, { c: -0.32, e: 0.03, sens: 1 }); },
          /* le trait : les grandes notes seules, puis l'encre des petites notes */
          trait = (L) => L && L.filter((e) => e[2] > 1), encre = (L) => L && L.filter((e) => e[2] < 2),
          /* bongos et tom, un pas qui avance dans le sable du pont */
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 12: "X..o..x.", 16: k & 1 ? ".ox.xoo." : ".ox.xo.o", 5: "....x..." } : plein ? { 12: "X..o..o.", 16: ".ox.xo.o" } : { 16: "..x.xo.." }, f);
        if (s === 0) { houle(0.5); k > 1 && basse(0.8); k > 1 && rythme(0.42, 0); k & 1 && g.chant(ECHO[k], "vibra", 0.6, { c: 0.3, g: "reponse" }); }
        else if (s === 1) { houle(0.42); basse(0.92); pas(0.7); rythme(0.5, k > 3 ? 1 : 0); g.chant(trait(T[k]), impair ? "piano" : "clarinette", 0.98, { c: -0.05, tenue: 1.5 }); g.chant(ECHO[k], "pizz", 0.6, { c: 0.4, g: "reponse" }); }
        else if (s === 2) { pas(0.8); luth(0.3); basse(1); rythme(0.58); g.chant(T2[k], impair ? "flute" : "clarinette", 0.95, { c: 0.05 }); g.chant(encre(T2[k]), "harpe", 0.95, { c: 0.35, g: "reponse", tenue: 1.5 }); g.chant(ECHO[k], "vibra", 0.5, { c: -0.4, g: "perles" }); }
        else if (s === 3) { k & 1 ? luth(0.32) : houle(0.46); basse(1.04); rythme(0.62, 2); g.chant(N[k], "violons", 0.88, { c: -0.08, gl: -1 }); g.chant(N[k], impair ? "clarinette" : "flute", 0.5, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.52, { c: -0.32, g: "reponse", o: -12 }); }
        else if (s === 4) { pas(0.85); luth(0.33); basse(1.02); rythme(0.6); g.chant(T[k], impair ? "clarinette" : "basson", impair ? 0.95 : 0.95, { c: -0.1, o: impair ? 0 : -12 }); g.chant(T[k], "marimba", 0.55, { c: 0.35, g: "reponse" }); g.chant(ECHO[k], "flute", 0.5, { c: 0.4, g: "reponse" }); }
        else if (s === 5) {
          /* la cabine : une lanterne, la table, la carte dessous */
          houle(0.44); g.chant(CABINE[k], impair ? "violoncelles" : "clarinette", 0.82, { c: -0.05, o: impair ? -12 : 0 }); g.chant(CABINE[k], "piano", 0.42, { c: 0.25, g: "reponse" }); k > 3 && basse(0.6 + 0.08 * (k - 4)); k > 4 && rythme(0.4 + 0.05 * (k - 5), 0); k === 7 && g.perc({ 12: "........o...x.x.", 18: "..........o.x.xX" }, 0.55);
        } else if (s === 6) { k & 1 ? luth(0.35) : houle(0.5); basse(1.1); rythme(0.68, 2); g.chant(N[k], "violons", 0.92, { c: -0.1, gl: -1 }); g.chant(N[k], impair ? "flute" : "clarinette", 0.64, { c: 0.18 }); g.chant(N[k], "marimba", 0.4, { c: 0.42, g: "reponse" }); g.chant(Nb[k], "violoncelles", 0.56, { c: -0.35, g: "reponse", o: -12 }); }
        else if (s === 7) { pas(0.9); luth(0.38); basse(1.08); rythme(0.72, 2); g.chant(T2[k], "flute", 0.98, { c: 0.12 }); g.chant(T2[k], "clarinette", 0.7, { c: -0.2, g: "reponse", o: -12 }); g.chant(T2[k], "violons", 0.4, { c: -0.35, g: "reponse" }); g.chant(encre(T2[k]), "harpe", 0.7, { c: 0.4, g: "perles", tenue: 1.5 }); }
        else { houle(0.46 - 0.04 * k); k < 3 && basse(0.9); k < 2 && rythme(0.5, 1); g.chant(k < 2 ? FIN[k] : trait(FIN[k]), "clarinette", 0.88, { c: 0 }); k === 2 && g.chant(ECHO[1], "vibra", 0.5, { c: 0.3, g: "perles" }); }
      },
    };
  })());

  /* =====================================================================================================================
     2. « La danse du capitaine » : do majeur, 120 à la noire, croches qui boitent. L'harmonica mène la danse, la jambe de bois répond « toc,
     toc » sur le pont, les tonneaux roulent. Au milieu il s'endort dans son hamac, le tuba ronfle, puis tout l'équipage repart. ============ */
  partition("capitaine", (() => {
    const K = acc({ C: "C3 / E3 G3 C4 E4", F: "F2 / F3 A3 C4 F4", G7: "G2 / F3 G3 B3 D4", Am: "A2 / E3 A3 C4 E4", Dm: "D2 / F3 A3 D4 F4", D7: "D2 / F#3 A3 C4 D4", E7: "E2 / E3 G#3 B3 D4", CG: "G2 / E3 G3 C4 E4" }),
      A = "C C F C Am D7 G7 G7", A2 = "C C F C Dm G7 C C", B = "F C Dm G7 F E7 Am G7",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60],
      G = grille(`C C F G7 ${A} ${A2} ${B} ${A2} C F C F Dm G7 C G7 ${B} ${A2} Dm G7 C C`, K),
      T = lire("G4 C5 C5 D5 E5 D5 C5 G4 | E5/2 C5/2 G4/2 r/2 | A4 C5 F5 E5 D5 C5 A4/2 | G4/2 E5/2 C5/2 r/2 | A4 C5 E5 D5 C5 B4 A4 C5 | D5 F#5 A5 F#5 D5/2 C5/2 | B4 D5 G5 F5 D5/2 B4/2 | D5/2 G4/2 G4/2 r/2"),
      T2 = lire("G4 C5 C5 D5 E5 D5 C5 G4 | E5/2 C5/2 G4/2 r/2 | A4 C5 F5 E5 D5 C5 A4/2 | G4/2 E5/2 C5/2 r/2 | D5 F5 A5 F5 D5/2 A4/2 | B4 D5 F5 D5 B4/2 G4/2 | C5 E5 G5 E5 D5 B4 G4 B4 | C5/2 G4/2 C5/2 r/2"),
      /* l'équipage tape du pied avec lui */
      ECHO = lire("| r/6 G4 C5 | | r/6 G4 C5 | | | | r/6 D5 F5"),
      N = lire("A4/3 C5 F5/4 | E5/2 G5 E5 C5/4 | D5/3 F5 A5/4 | G5/2 F5 D5 B4/4 | A4/3 C5 F5/4 | E5/2 D5 B4 G#4/4 | A4/2 C5 E5 A5/4 | G5/2 F5/2 D5/2 B4/2"),
      Nb = lire("C5/4 A4/4 | G4/4 E4/4 | F4/4 A4/4 | D5/4 G4/4 | C5/4 A4/4 | B4/4 E4/4 | C5/4 E4/4 | D5/4 G4/4"),
      DODO = lire("G5/4 E5/4 | F5/4 C5/4 | E5/4 C5/4 | A4/8 | D5/4 F5/4 | D5/4 B4/4 | C5/8 | G4 B4 D5 B4 D5 F5 D5 F5"),
      FIN = lire("D5 F5 A5 F5 D5/2 A4/2 | B4 D5 F5 D5 B4/2 G4/2 | C5 E5 G5/2 E5/2 C5/2 | C5/3 r/5");
    return {
      nom: "La danse du capitaine", bpm: 120, clair: 1.3, t: 8, lilt: 0.24, mesures: 64, sections: S.slice(1), penta: [0, 2, 4, 7, 9], niveau: 2.19,
      accords: G,
      fond: (m) => { const [s] = partie(S, m); return [[0.5, 0.45], [0.5, 0.45], [0.65, 0.55], [1.05, 0.9], [0.7, 0.55], [0.95, 0.8], [1.15, 0.95], [0.85, 0.7], [0.65, 0.5]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 8 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m),
          /* la phrase s'arrête, la jambe de bois finit : deux coups ronds sur le pont */
          toc = [1, 3, 7].includes(k), jambe = (f) => toc && g.perc({ 10: "......Xx" }, 0.5 * f),
          basse = (f) => g.basse([[0, "b", 0.9, 1.5], [2, "h", 0.3, 0.8], [4, "q", 0.72, 1.5], ...(k & 1 ? [[6, "b", 0.4, 0.9]] : [[6, "h", 0.3, 0.8]])], f),
          tuba = (f) => g.basse([[0, "b", 0.95, 1], [4, "q", 0.8, 1]], f, "tuba"),
          luth = (f) => g.gratte("strum", 59, 76, 3, [[2, 0.9], [3, 0.4], [6, 0.9], [7, 0.38]], 1.35 * f, { c: 0.34 }),
          pince = (f) => g.gratte("pizz", 60, 74, 2, [[2, 0.8], [6, 0.8]], f, { c: -0.35, e: 0.03, sens: 1 }),
          bras = (f) => g.court("harpe", 53, 81, [0, 2, 3, 4, 5, 4, 3, 2], f, { large: 0.8, d: 3 }),
          /* les tonneaux qui roulent : petit tambour et tom */
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 14: "X..ox...", 12: "....o..o", 11: toc ? ".,.,.,.." : ".,.,.,.o" } : plein ? { 14: "X...x...", 11: toc ? "..,..o.." : "..,..o.," } : { 14: "o...o..." }, f);
        if (s === 0) { tuba(0.8); luth(0.36); k > 1 && rythme(0.5, 0); k & 1 && g.perc({ 10: "......Xx" }, 0.33); k > 1 && pince(0.7); }
        else if (s === 1) { tuba(0.85); pince(0.8); luth(0.34); k > 3 && basse(0.7); rythme(0.52, k > 3 ? 1 : 0); jambe(0.62); g.chant(T[k], impair ? "basson" : "harmonica", impair ? 0.95 : 0.92, { c: -0.05, court: 1, o: impair ? -12 : 0 }); }
        else if (s === 2) { basse(0.95); tuba(0.55); pince(0.75); luth(0.4); rythme(0.58); jambe(0.62); g.chant(T2[k], impair ? "flute" : "basson", impair ? 0.86 : 0.95, { c: 0.08, court: 1, o: impair ? 0 : -12 }); g.chant(T2[k], "marimba", 0.6, { c: 0.35, g: "reponse" }); g.chant(ECHO[k], "clarinette", 0.5, { c: 0.4, g: "reponse", court: 1 }); }
        else if (s === 3) { basse(1.05); k & 1 ? luth(0.4) : bras(0.44); rythme(0.62, 2); g.chant(N[k], "violons", 0.86, { c: -0.08, gl: -1 }); g.chant(N[k], impair ? "clarinette" : "harmonica", 0.46, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.52, { c: -0.32, g: "reponse", o: -12 }); }
        else if (s === 4) { basse(1); tuba(0.6); pince(0.8); luth(0.42); rythme(0.62); jambe(0.64); g.chant(T2[k], impair ? "harmonica" : "clarinette", impair ? 0.92 : 0.94, { c: -0.05, court: 1 }); g.chant(T2[k], "basson", 0.6, { c: -0.35, g: "reponse", o: -12, court: 1 }); g.chant(ECHO[k], "flute", 0.5, { c: 0.4, g: "reponse", court: 1 }); }
        else if (s === 5) {
          /* le hamac : la harpe se balance, le tuba ronfle (la note glisse vers le bas), et hop, debout */
          bras(0.44); k < 7 && g.chant(DODO[k], impair ? "clarinette" : "flute", 0.72, { c: 0.05, gl: -1 }); k < 6 && (k & 1 ? note(4, "tuba", g.Z(38, 50)[0], 0.4 * r, 1.4, -0.3, "basse", -3) : note(4, "tuba", g.Z(38, 50)[1], 0.34 * r, 1.2, -0.3, "basse", 4)); k > 1 && basse(0.5 + 0.06 * (k - 2)); k > 5 && rythme(0.45, 0);
          k === 7 && (g.chant(DODO[7], "harmonica", 0.85, { c: 0, court: 1 }), g.chant(DODO[7], "marimba", 0.6, { c: 0.3, g: "reponse" }), g.perc({ 12: "o...o...x.x.x.X.", 18: "..o...o..x.x.x.X" }, 0.5));
        } else if (s === 6) { basse(1.1); k & 1 ? luth(0.42) : bras(0.48); rythme(0.68, 2); g.chant(N[k], "violons", 0.9, { c: -0.1, gl: -1 }); g.chant(N[k], impair ? "flute" : "clarinette", 0.62, { c: 0.18 }); g.chant(Nb[k], "violoncelles", 0.55, { c: -0.35, g: "reponse", o: -12 }); }
        else if (s === 7) { basse(1.08); tuba(0.65); pince(0.8); luth(0.46); rythme(0.72, 2); jambe(0.66); g.chant(T2[k], "harmonica", 0.94, { c: -0.08, court: 1 }); g.chant(T2[k], "flute", 0.62, { c: 0.2, court: 1 }); g.chant(T2[k], "basson", 0.66, { c: -0.35, g: "reponse", o: -12, court: 1 }); g.chant(T2[k], "marimba", 0.45, { c: 0.42, g: "reponse" }); }
        else { tuba(0.8 - 0.05 * k); luth(0.38); k < 3 && basse(0.85); k < 3 && rythme(0.52, k < 2 ? 1 : 0); g.chant(FIN[k], "harmonica", 0.88, { c: -0.05, court: 1 }); k === 3 && g.perc({ 10: "....X.xX" }, 0.33); }
      },
    };
  })());

  /* =====================================================================================================================
     3. « Les lanternes de la cale » : la bémol majeur, une barcarolle à deux temps qui bercent, 100 à la noire. Toute la cale penche avec la
     houle : la harpe va et vient de gauche à droite, une lanterne s'allume au carillon à chaque bout. Calme, mais jamais arrêtée. ========== */
  partition("cale", (() => {
    const K = acc({ Ab: "Ab2 / Eb3 Ab3 C4 Eb4", Fm: "F2 / F3 Ab3 C4 F4", Db: "Db2 / F3 Ab3 Db4 F4", Eb: "Eb2 / Eb3 G3 Bb3 Eb4", Bm: "Bb2 / F3 Bb3 Db4 F4", Cm: "C3 / Eb3 G3 C4 Eb4", Es: "Eb2 / Eb3 Ab3 Bb3 Eb4", AC: "C3 / Eb3 Ab3 C4 Eb4", Dm: "Db2 / E3 Ab3 Db4 E4" }),
      A = "Ab Ab Db Db Bm Eb Ab Es", A2 = "Ab Ab Db Db Bm Eb Ab Ab", B = "Fm Cm Db Ab Bm AC Db Eb Fm Cm Db Ab Db Dm Ab Eb",
      S = [0, 4, 12, 20, 36, 44, 52, 68, 76],
      G = grille(`Ab Db Ab Es ${A} ${A2} ${B} ${A2} Db Ab Bm Fm Db Ab Es Eb ${B} ${A2} Db Dm Ab Ab`, K, 6),
      T = lire("C5/3 Db5 Eb5 C5 | Ab4/3 Eb4/3 | F5/3 Db5 Ab4 Db5 | Eb5/3 F5/3 | Db5/3 Eb5 F5 Db5 | Bb4/3 G4/3 | Ab4/3 Bb4 C5 Eb5 | Eb5/3 Bb4/3"),
      T2 = lire("C5/3 Db5 Eb5 C5 | Ab4/3 Eb4/3 | F5/3 Db5 Ab4 Db5 | Eb5/3 F5/3 | Db5/3 Eb5 F5 Ab5 | G5/3 Eb5 Db5 Bb4 | C5/3 Bb4 Ab4 Eb4 | Ab4/5 r"),
      N = lire("C5/3 F5/3 | Eb5/3 G5/3 | F5/2 Eb5 Db5/3 | C5/6 | Bb4/3 F5/3 | Eb5/3 C5/3 | F5/2 Db5 Ab4/3 | Bb4/3 Eb5/3 | C5/3 Ab5/3 | G5/3 Eb5/3 | F5/2 G5 Ab5/3 | Eb5/6 | F5/3 Db5/3 | E5/3 Db5/3 | C5/2 Db5 Eb5/3 | Bb4/6"),
      Nb = lire("Ab4/6 | G4/6 | Ab4/3 F4/3 | Eb4/3 Ab4/3 | F4/3 Bb4/3 | Ab4/6 | Ab4/6 | G4/6 | Ab4/3 C5/3 | C5/6 | Db5/3 F4/3 | Ab4/3 C5/3 | Ab4/6 | Ab4/6 | Ab4/3 C5/3 | G4/6"),
      HOULE = lire("F5/6 | Eb5/6 | Db5/3 F5/3 | C5/6 | Db5/3 F5/3 | Eb5/6 | Db5/3 Bb4/3 | Bb4/3 G4 Bb4 Db5");
    return {
      nom: "Les lanternes de la cale", bpm: 100, clair: 1.3, t: 6, lilt: 0, mesures: 80, sections: S.slice(1), penta: [8, 10, 0, 3, 5], niveau: 1.77,
      accords: G,
      fond: (m) => { const [s] = partie(S, m); return [[0.8, 0.6], [0.8, 0.6], [0.95, 0.75], [1.15, 0.95], [0.95, 0.75], [0.95, 0.9], [1.3, 1.05], [1.15, 0.95], [0.85, 0.65]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 8 ? ARC[k & 7] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m, 6), cote = m & 1 ? 0.5 : -0.5,
          /* la cale penche : une mesure à gauche, une mesure à droite */
          bercer = (f) => g.court("harpe", 51, 80, m & 1 ? [5, 4, 3, 4, 3, 2] : [0, 2, 3, 4, 3, 4], f, { c: cote * 0.6, large: 0.4, d: 3.2, acc: [3] }),
          guit = (f) => g.court("guitare", 50, 75, m & 1 ? [4, 2, 3, 1, 3, 2] : [0, 2, 4, 1, 3, 4], 0.85 * f, { c: -cote * 0.7, d: 2.8, acc: [3] }),
          /* une lanterne : une seule note ronde, au bout du balancement */
          lanterne = (f, i = 3) => { const Z = g.Z(65, 77); note(i, "carillon", Z[(m * 3 + tour) % Z.length], f * r, 5, cote, "perles"); },
          basse = (f, vif = 1) => g.basse(vif ? [[0, "b", 0.88, 2.7], [3, "q", 0.56, 1.8], ...(k & 1 ? [[5, "b", 0.36, 0.9]] : [])] : [[0, "b", 0.85, 5]], f),
          /* la houle contre la coque : un grand coup très doux, un petit retour */
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 12: "X..,..", 5: "...x.o", 16: k & 1 ? ".,o.,o" : ".,o.,." } : plein ? { 12: "X.....", 5: "...o.,", 16: "..o..," } : { 12: "x.....", 5: "...o.." }, f);
        if (s === 0) { bercer(0.56); k & 1 && lanterne(0.5); k > 1 && basse(0.75, 0); k > 1 && rythme(0.44, 0); }
        else if (s === 1) { bercer(0.5); basse(0.9, k > 3); rythme(0.5, k > 3 ? 1 : 0); g.chant(T[k], impair ? "guitare" : "harmonica", impair ? 1.05 : 0.72, { c: -0.05, gl: impair ? 0 : -1, des: 3 }); k & 1 && lanterne(0.4, 4); }
        else if (s === 2) { bercer(0.46); guit(0.42); basse(0.98); rythme(0.56); g.chant(T2[k], impair ? "clarinette" : "flute", 0.86, { c: 0.08 }); g.chant(T2[k], "vibra", 0.4, { c: 0.35, g: "reponse" }); k & 1 && lanterne(0.36, 4); }
        else if (s === 3) { k & 2 ? guit(0.5) : bercer(0.5); basse(1.02); rythme(0.6, k > 7 ? 2 : 1); g.chant(N[k], "violons", 0.86, { c: -0.08, gl: -1, des: 3 }); k > 7 && g.chant(N[k], impair ? "flute" : "clarinette", 0.5, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.54, { c: -0.3, g: "reponse", o: -12 }); (k & 3) === 3 && lanterne(0.42, 4); }
        else if (s === 4) { bercer(0.46); guit(0.44); basse(1); rythme(0.58); g.chant(T2[k], impair ? "harmonica" : "guitare", impair ? 0.74 : 1.08, { c: 0.05 }); g.chant(T2[k], "clarinette", 0.46, { c: -0.3, g: "reponse", o: -12 }); k & 1 && lanterne(0.38, 4); }
        else if (s === 5) {
          /* le fond de la cale : les violoncelles, les lanternes, la houle */
          bercer(0.48); lanterne(0.44, m & 1 ? 3 : 1); g.chant(HOULE[k], "violoncelles", 0.76, { c: 0.05, o: -12, gl: -2 }); tour && g.chant(HOULE[k], "clarinette", 0.34, { c: -0.25, g: "reponse" }); k > 2 && basse(0.7, k > 4); k > 3 && rythme(0.4 + 0.05 * (k - 4), k > 5 ? 1 : 0); k === 7 && g.perc({ 12: "......o.x.X.", 18: ".......o.x.x" }, 0.5);
        } else if (s === 6) { k & 2 ? guit(0.52) : bercer(0.52); basse(1.08); rythme(0.66, 2); g.chant(N[k], impair ? "flute" : "violons", 0.92, { c: 0.05, gl: impair ? 0 : -1, des: 3 }); g.chant(N[k], impair ? "violons" : "harmonica", impair ? 0.62 : 0.4, { c: -0.2 }); g.chant(Nb[k], "clarinette", 0.48, { c: 0.35, g: "reponse" }); g.chant(Nb[k], "violoncelles", 0.48, { c: -0.35, g: "reponse", o: -12 }); (k & 3) === 3 && lanterne(0.42, 4); }
        else if (s === 7) { bercer(0.5); guit(0.48); basse(1.08); rythme(0.68, 2); g.chant(T2[k], "violons", 0.84, { c: -0.1 }); g.chant(T2[k], "flute", 0.66, { c: 0.15 }); g.chant(T2[k], "guitare", 0.62, { c: 0.4, g: "reponse" }); k & 1 && lanterne(0.4, 4); }
        else { bercer(0.5 - 0.04 * k); basse(0.85, 0); k < 3 && rythme(0.46, 0); g.chant(k < 2 ? N[12 + k] : k === 2 ? T2[7] : null, "clarinette", 0.72, { c: 0 }); lanterne(0.42 - 0.04 * k, 3); }
      },
    };
  })());
});
