/* Matchalot, monde 2, « Le récif de corail » : les trois musiques qui jouent dans ses 10 niveaux. Moteur : aqm.js, gestes.js.
   Couleur du monde : le petit luth à trois cordes, le marimba et les cordes pincées, vifs et serrés comme une foule de poissons.
   Le récif est dedans : les poissons qui ont vu passer la perle et se le racontent, le petit poulpe qui remonte toujours d'une case, le corail
   qui pousse en branches et la raie manta qui passe au loin. Mélodies, accords et arrangements écrits pour Matchalot. */
(function (R, f) { typeof module === "object" && module.exports ? (require("./gestes.js"), f(require("./aqm.js"))) : f(R.AQM); })(typeof self !== "undefined" ? self : this, function (A_) {
  "use strict";
  const { lire, acc, ARC, partition, gestes, grille } = A_,
    /* où on est : numéro de partie et mesure dans la partie */
    partie = (D, m) => { let s = 0; while (s + 1 < D.length && m >= D[s + 1]) s++; return [s, m - D[s]]; };

  /* =====================================================================================================================
     1. « La nouvelle du récif » : sol majeur, 124 à la noire. Un poisson raconte (marimba, à gauche), un autre répond (cordes pincées, à
     droite). La nouvelle passe de l'un à l'autre, de plus en plus vite, jusqu'à ce que tout le récif la chante ensemble. ==================== */
  partition("nouvelle", (() => {
    const K = acc({
        G: "G2 / D3 B3 D4 G4", C: "C3 / E3 G3 B3 E4", D: "D2 / F#3 A3 D4 F#4", Em: "E2 / G3 B3 D4 G4", Am: "A2 / E3 G3 C4 E4", D7: "D2 / F#3 A3 C4 E4", Bm: "B2 / F#3 A3 D4 F#4", F: "F2 / F3 A3 C4 G4", CE: "E2 / E3 G3 C4 G4", Ds: "D2 / G3 A3 C4 E4",
      }),
      A = "G G C D Em C Am D7", A2 = "G G C D Em C Am+D7 G", B = "C D Bm Em C D G G",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60, 68],
      G = grille(`G C G D7 ${A} ${A2} ${B} ${A} F CE G G F CE Ds D7 ${B} ${A2} ${B} C D7 G G`, K),
      /* la question du premier poisson, la réponse du second */
      Q = lire("D5 D5 B4 D5 E5/2 D5/2 | | E5 E5 C5 E5 G5/2 E5/2 | | G5 G5 E5 D5 B4/2 D5/2 | | C5 C5 E5 C5 A4/2 C5/2 |"),
      Q2 = lire("D5 D5 B4 D5 E5/2 D5/2 | | E5 E5 C5 E5 G5/2 E5/2 | | G5 G5 E5 D5 B4/2 D5/2 | | C5 E5 C5 A4 F#4 A4 C5 F#4 | G4/2 B4 D5 G5/2 r/2"),
      RE = lire("| r/2 B4 D5 G5/2 r/2 | | r/2 A4 D5 F#5/2 r/2 | | r/2 G4 C5 E5/2 r/2 | | r/2 A4 C5 E5 F#5 r/2"),
      RE2 = lire("| r/2 B4 D5 G5/2 r/2 | | r/2 A4 D5 F#5/2 r/2 | | r/2 G4 C5 E5/2 r/2 | |"),
      /* tout le récif : une phrase qui part toujours après le temps */
      T = lire("r E5 E5 G5/2 E5 D5/2 | F#5/2 D5 A4/5 | r D5 D5 F#5/2 D5 B4/2 | E5/2 D5 B4/5 | r C5 E5 G5/2 E5 C5/2 | D5/2 F#5 A5/5 | r G5 G5 E5/2 D5 B4/2 | A4/2 B4 D5/5"),
      Tb = lire("G4/4 B4/4 | A4/4 F#4/4 | F#4/4 A4/4 | G4/8 | E4/4 G4/4 | A4/4 D5/4 | B4/8 | G4/6 r/2"),
      FIN = lire("r E5 E5 G5/2 E5 B4/2 | F#5/2 E5 C5/5 | r D5 D5 B4 D5/2 G5/2 | r/8");
    return {
      nom: "La nouvelle du récif", bpm: 124, clair: 1.3, t: 8, lilt: 0.05, mesures: 72, sections: S.slice(1), penta: [7, 9, 11, 2, 4], niveau: 1.88,
      accords: G,
      fond: (m) => { const [s] = partie(S, m); return [[0.6, 0.4], [0.6, 0.5], [0.75, 0.6], [1.05, 0.85], [0.75, 0.6], [0.7, 0.45], [1.1, 0.9], [0.9, 0.7], [1.15, 0.95], [0.8, 0.6]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 9 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m), g2 = G[m][1] ? gestes(note, G[m][1][1], r, m) : g,
          luth = (f) => g.gratte("strum", 59, 78, 3, [[2, 0.9], [3, 0.5], [5, 0.62], [6, 0.9]], 1.6 * f, { c: 0.28 }),
          basse = (f) => { g.basse([[0, "b", 0.9, 1.6], [3, "q", 0.55, 0.9]], f); g2.basse([[4, "b", 0.72, 1.6], [6, k & 1 ? "q" : "b", 0.62, 1.4]], f); },
          fretille = (f) => g.court("pizz", 59, 76, [0, null, 2, 1, null, 3, 2, 1], 1.25 * f, { c: -0.35, d: 0.8, acc: [3, 5] }),
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 0: "o...x...o...x...", 1: "..o,..o,..o,..o,", 5: k & 1 ? "X..o..oo" : "X..o..o." } : plein ? { 0: "o...x...o...x...", 1: "..o,..o,..o,..o,", 5: "X...o..." } : { 0: "o.x.o.x.", 1: ".,.,.,.," }, 1.25 * f), /* les maracas courent avec la nouvelle, le tambour à main marche dessous */
          /* le petit banc qui bavarde : quatre notes, chacun son coin */
          bavarde = (i0, ins, c, j, pas, f) => { const Z = g.Z(66, 82), z = (q) => Z[Math.min(q, Z.length - 1)]; [j + 1, j + 1, j, j + 1].forEach((q, n) => note(i0 + n * pas, ins, z(q), f * r * (n ? 0.75 : 0.95), 0.9, c, ins === "flute" ? "reponse" : "air", 0)); },
          QUI = [["marimba", -0.55, 0.92], ["pizz", 0.55, 0.95], ["strum", -0.2, 0.7], ["flute", 0.25, 0.55]];
        if (s === 0) { luth(0.42); k > 1 && basse(0.8); rythme(0.4, 0); g.chant(k === 0 ? Q[0] : k === 2 ? Q[0] : null, "marimba", 0.8, { c: -0.45 }); g.chant(k === 1 ? RE[5] : k === 3 ? RE[7] : null, "pizz", 0.9, { c: 0.45 }); }
        else if (s === 1) { luth(0.44); basse(0.95); rythme(0.5, k > 3 ? 1 : 0); g.chant(Q[k], impair ? "strum" : "marimba", impair ? 0.9 : 0.95, { c: -0.35 }); g.chant(RE[k], impair ? "marimba" : "pizz", 1, { c: 0.4 }); }
        else if (s === 2) { luth(0.44); basse(1); fretille(0.42); rythme(0.58); g.chant(Q2[k], "flute", 1, { c: -0.2, court: 1 }); g.chant(Q2[k], "marimba", 0.62, { c: -0.45, g: "reponse" }); g.chant(RE2[k], impair ? "clarinette" : "strum", impair ? 0.95 : 1.15, { c: 0.4, court: 1 }); }
        else if (s === 3) { luth(0.42); basse(1.05); rythme(0.62, 2); fretille(0.4); g.chant(T[k], impair ? "flute" : "violons", 0.86, { c: -0.1 }); g.chant(T[k], "marimba", 0.5, { c: 0.3, g: "reponse" }); g.chant(Tb[k], "violoncelles", 0.55, { c: -0.3, g: "reponse", o: -12 }); }
        else if (s === 4) { luth(0.44); basse(1); rythme(0.58); fretille(0.4); g.chant(Q[k], "clarinette", 0.86, { c: -0.3, court: 1 }); g.chant(RE[k], impair ? "flute" : "marimba", impair ? 0.8 : 1, { c: 0.4, court: 1 }); k & 1 && g.chant(RE[k], "pizz", 0.5, { c: 0.1, g: "reponse" }); }
        else if (s === 5) {
          /* la nouvelle court : chacun une demi-mesure, puis un temps ; ni basse ni tambours au début */
          k < 4 ? [0, 1].forEach((q) => { const [i, c, v] = QUI[(k * 2 + q) % 4]; bavarde(q * 4, i, c, (k + q) % 3, 1, v); }) : [0, 1, 2, 3].forEach((q) => { const [i, c, v] = QUI[(k + q) % 4]; bavarde(q * 2, i, c, (q + k) % 3, 0.5, v * (0.7 + 0.06 * (k - 4))); });
          luth(k < 4 ? 0.3 : 0.4); k > 3 && basse(0.75 + 0.06 * (k - 4)); k > 1 && rythme(0.32 + 0.05 * k, k > 5 ? 1 : 0); k === 7 && g.perc({ 5: "....o.o.x.x.x.X." }, 0.6);
        } else if (s === 6) { luth(0.46); basse(1.08); rythme(0.66, 2); fretille(0.44); g.chant(T[k], "flute", 0.86, { c: 0.12 }); g.chant(T[k], "violons", 0.62, { c: -0.2 }); g.chant(Tb[k], "clarinette", 0.5, { c: 0.4, g: "reponse" }); }
        else if (s === 7) { luth(0.46); basse(1.05); rythme(0.66, 1); fretille(0.42); g.chant(Q2[k], "marimba", 1, { c: -0.35 }); g.chant(Q2[k], "violons", 0.42, { c: -0.1, g: "reponse" }); g.chant(RE2[k], "flute", 0.86, { c: 0.35, court: 1 }); g.chant(RE2[k], "strum", 0.62, { c: 0.5, g: "reponse" }); }
        else if (s === 8) { luth(0.5); basse(1.12); rythme(0.74, 2); fretille(0.46); g.chant(T[k], "violons", 0.86, { c: -0.12 }); g.chant(T[k], impair ? "clarinette" : "flute", 0.66, { c: 0.15 }); g.chant(T[k], "marimba", 0.5, { c: 0.4, g: "reponse" }); g.chant(Tb[k], "violoncelles", 0.58, { c: -0.35, g: "reponse", o: -12 }); }
        else { luth(0.42 - 0.03 * k); k < 3 && basse(0.95); k < 3 && rythme(0.5, k < 2 ? 1 : 0); g.chant(FIN[k], "marimba", 0.92, { c: -0.2 }); g.chant(FIN[k], "flute", 0.5, { c: 0.2, g: "reponse", court: 1 }); k === 3 && (bavarde(1, "pizz", 0.5, 0, 0.5, 0.8), bavarde(5, "marimba", -0.5, 1, 0.5, 0.6)); }
      },
    };
  })());

  /* =====================================================================================================================
     2. « Le petit poulpe farceur » : fa majeur, 112 à la noire, un balancement 3 + 1 + 2 + 2. La clarinette descend à pas de loup, puis hop, elle
     remonte d'un coup, comme le bébé poulpe quand on ne l'a pas fait tomber. Au milieu il se cache : plus que des petits pas. ================ */
  partition("poulpe", (() => {
    const K = acc({ F: "F2 / A3 C4 D4 F4", Gm: "G2 / F3 Bb3 D4 F4", C7: "C3 / E3 Bb3 C4 E4", D7: "D2 / F#3 A3 C4 F#4", Bb: "Bb2 / F3 A3 D4 F4", Bbm: "Bb2 / F3 G3 Db4 F4", FA: "A2 / F3 A3 C4 F4", Dm: "D2 / F3 A3 C4 F4", Eb: "Eb2 / G3 Bb3 D4 G4" }),
      A = "F F Gm C7 F D7 Gm+C7 F", B = "Bb Bbm FA D7 Gm C7 F F",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60],
      G = grille(`F F Gm C7 ${A} ${A} ${B} Dm Dm Bb Bb Eb Eb C7 C7 ${A} ${B} ${A} Gm C7 F F`, K),
      T = lire("C5 B4 C5 r A4/2 r/2 | C5 B4 C5 D5 A4/2 r/2 | D5 C#5 D5 r Bb4/2 r/2 | E5 D5 C5 Bb4 G4/2 r/2 | C5 B4 C5 r F5/2 r/2 | F#5/2 D5 C5 A4/2 r/2 | Bb4 D5 G5 D5 E5 C5 Bb4 G4 | F4/2 A4 C5 F5/2 r/2"),
      /* hop : il remonte */
      HOP = lire("r/5 C5 F5 A5 | r/5 D5 F5 A5 | r/5 D5 G5 Bb4 | r/5 G4 C5 E5 | r/6 A5/2 | r/6 F#5 A5 | | r/6 A5/2"),
      N = lire("D5/3 F5/5 | Db5/3 F5/5 | C5/3 F5/3 A5/2 | A5/2 F#5/2 D5/4 | Bb4/3 D5/5 | E5/3 D5 C5/4 | A4/2 C5/2 F5/4 | r/8"),
      Nb = lire("D4/4 F4/4 | Bb4/4 G4/4 | A4/8 | F#4/4 A4/4 | G4/4 Bb4/4 | G4/8 | F4/4 A4/4 | C5/4 A4/4"),
      CACHE = lire("A4 r/2 F4 r/4 | D4 r/2 F4 A4 r/3 | F4 r/2 D4 r/4 | Bb4 r/2 A4 F4 r/3 | G4 r/2 Bb4 r/4 | D5 r/2 Bb4 G4 r/3 | E4 r/2 G4 r Bb4 r/2 | C5 r Bb4 r G4 r E4 r"),
      FIN = lire("D5 C#5 D5 r Bb4/2 G4/2 | E5 D5 C5 Bb4 G4/2 E4/2 | F4/2 A4 C5 F5/3 r | r/8");
    return {
      nom: "Le petit poulpe farceur", bpm: 112, clair: 1.3, t: 8, lilt: 0.08, mesures: 64, sections: S.slice(1), penta: [5, 7, 9, 0, 2], niveau: 1.97,
      accords: G,
      fond: (m) => { const [s] = partie(S, m); return [[0.55, 0.45], [0.55, 0.5], [0.7, 0.6], [1.15, 0.95], [0.75, 0.5], [0.7, 0.6], [1.2, 1], [0.9, 0.75], [0.7, 0.55]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 8 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m), g2 = G[m][1] ? gestes(note, G[m][1][1], r, m) : g,
          basse = (f) => { g.basse([[0, "b", 0.9, 2.2], [3, "q", 0.6, 0.8]], f); g2.basse([[4, "b", 0.74, 1.5], [6, "q", 0.62, 1.4]], f); },
          pas = (f) => { f *= 0.74; g.gratte("pizz", 60, 74, 3, [[2, 0.8], [3, 0.5]], f, { c: -0.3, e: 0.03, sens: 1 }); g2.gratte("pizz", 60, 74, 3, [[6, 0.8], [7, 0.45]], f, { c: -0.3, e: 0.03, sens: 1 }); },
          luth = (f) => g.gratte("strum", 58, 76, 3, [[1.5, 0.4], [3, 0.85], [4, 0.5], [6, 0.8]], 1.35 * f, { c: 0.35 }),
          hop = (f) => { const L = HOP[k]; L && L.forEach(([i, x, d], q) => note(i, q === L.length - 1 ? "vibra" : "marimba", x, f * r * (0.7 + 0.12 * q), d + 0.8, 0.5 - 0.15 * q, "perles", -5)); },
          /* la râpe, comme huit rangées de ventouses : un long frottement, deux petits coups */
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 9: "x...x...", 8: k & 1 ? "..xo.,xx" : "..xo..xo", 4: "X..oo..." } : plein ? { 9: "o...o...", 8: "..xo..xo", 4: "X...o..." } : { 9: "o.......", 8: "..xo..o." }, f),
          bras = (f) => g.court("harpe", 53, 82, [0, 1, 2, 3, 4, 5, 6, 7], f, { large: 0.9, d: 4 });
        if (s === 0) { pas(0.85); rythme(0.45, 0); k > 1 && basse(0.8); k & 1 && hop(0.6); }
        else if (s === 1) { pas(0.9); basse(0.95); rythme(0.5, k > 3 ? 1 : 0); g.chant(T[k], "clarinette", 1.12, { c: -0.1, court: 1, gl: k === 4 ? -5 : 0, des: 2 }); hop(0.62); }
        else if (s === 2) { pas(0.85); luth(0.34); basse(1); rythme(0.58); g.chant(T[k], impair ? "flute" : "marimba", impair ? 0.86 : 1, { c: 0.1, court: 1 }); g.chant(T[k], "clarinette", 0.5, { c: -0.3, g: "reponse", o: -12, court: 1 }); hop(0.6); }
        else if (s === 3) { k & 1 ? luth(0.36) : bras(0.5); basse(1.02); rythme(0.6, 2); g.chant(N[k], impair ? "violons" : "flute", 0.86, { c: 0.08, gl: -2 }); g.chant(Nb[k], "violoncelles", 0.52, { c: -0.3, g: "reponse", o: -12 }); k === 7 && g.chant(HOP[0], "marimba", 0.8, { c: 0.4, g: "reponse" }); }
        else if (s === 4) {
          /* il se cache : petits pas, le fond reste, la basse attend */
          g.chant(CACHE[k], impair ? "marimba" : "pizz", impair ? 0.85 : 1.05, { c: k & 1 ? 0.35 : -0.35 }); g.perc({ 8: k & 1 ? "...o.o.." : ".....o.." }, 0.6); k > 3 && g.basse([[0, "b", 0.8, 2], [6, "q", 0.5, 1.2]], 0.8); k & 1 && k < 6 && note(6, "clarinette", [69, 65, 70][k >> 1], 0.5, 1.6, 0.3, "reponse", -3); k > 5 && g.perc(k === 7 ? { 8: "........o...x.x.", 9: "......x." } : { 9: "......o." }, 0.6);
        } else if (s === 5) { pas(0.9); luth(0.36); basse(1.04); rythme(0.62); g.chant(T[k], "clarinette", 1.12, { c: -0.1, court: 1, gl: k === 4 ? -5 : 0, des: 2 }); g.chant(T[k], "vibra", 0.34, { c: 0.35, g: "reponse" }); hop(0.62); }
        else if (s === 6) { k & 1 ? luth(0.38) : bras(0.54); basse(1.08); rythme(0.66, 2); g.chant(N[k], "violons", 0.84, { c: -0.1, gl: -2 }); g.chant(N[k], impair ? "clarinette" : "flute", 0.6, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.55, { c: -0.35, g: "reponse", o: -12 }); k === 7 && g.chant(HOP[0], "vibra", 0.8, { c: 0.4, g: "reponse" }); }
        else if (s === 7) { pas(0.95); luth(0.42); basse(1.1); rythme(0.74, 2); g.chant(T[k], "flute", 1.12, { c: 0.15, court: 1 }); g.chant(T[k], "clarinette", 0.8, { c: -0.2, court: 1, o: -12, g: "reponse" }); g.chant(T[k], "marimba", 0.55, { c: 0.4, g: "reponse" }); hop(0.6); }
        else { pas(0.85 - 0.05 * k); k < 3 && basse(0.9); k < 3 && rythme(0.5, k < 2 ? 1 : 0); g.chant(FIN[k], "clarinette", 0.9, { c: -0.05, court: 1 }); k > 1 && hop(0.55); }
      },
    };
  })());

  /* =====================================================================================================================
     3. « Le jardin de corail » : mi majeur, six croches par mesure, 112 à la noire. La guitare pousse en branches, et à chaque partie une couleur
     de plus fleurit. Au milieu, la raie manta passe au loin (violoncelles et cor), puis tout le jardin s'ouvre. ============================= */
  partition("jardin", (() => {
    const K = acc({
        E: "E2 / E3 G#3 B3 F#4", BD: "D#3 / F#3 B3 D#4 F#4", Cm: "C#3 / E3 G#3 B3 E4", AM: "A2 / E3 G#3 C#4 E4", EG: "G#2 / E3 B3 E4 G#4", Fm: "F#2 / E3 A3 C#4 E4", Bs: "B2 / F#3 A3 C#4 E4", B: "B2 / F#3 A3 D#4 F#4", C: "C3 / E3 G3 B3 E4", D: "D2 / F#3 A3 D4 F#4",
      }),
      A = "E BD Cm AM EG AM Fm Bs", A2 = "E BD Cm AM EG AM Fm B", BB = "AM AM EG EG Fm B Cm Cm AM B EG Cm Fm Bs E E",
      S = [0, 4, 12, 20, 36, 44, 52, 60, 76, 84],
      G = grille(`E AM E Bs ${A} ${A2} ${BB} ${A2} C C D D E E Bs B ${A2} ${BB} ${A2} AM B E E`, K, 6),
      T = lire("G#4/2 B4 E5/3 | D#5/2 B4 F#5/3 | E5/2 C#5 G#5/3 | F#5/2 E5 C#5/3 | B4/2 E5 G#5/3 | A5/2 G#5 E5/3 | F#5/2 E5 C#5 A4/2 | B4/6"),
      T2 = lire("G#4/2 B4 E5/3 | D#5/2 B4 F#5/3 | E5/2 C#5 G#5/3 | F#5/2 E5 C#5/3 | B4/2 E5 G#5/3 | A5/2 G#5 E5/3 | F#5/2 G#5 A5/3 | F#5/3 D#5/3"),
      N = lire("C#5/6 | E5/3 C#5/2 B4 | B4/6 | E5/3 B4/2 G#4 | A4/3 C#5/3 | D#5/3 F#5/3 | E5/5 D#5 | E5/2 G#5/4 | C#5/3 E5/3 | D#5/3 F#5/3 | G#5/3 B4/3 | E5/6 | A5/3 F#5/3 | E5/3 C#5/3 | B4/3 G#4/3 | E5/6"),
      Nb = lire("E4/3 C#4/3 | G#4/6 | G#4/6 | B4/3 E4/3 | C#4/3 E4/3 | F#4/6 | G#4/6 | C#5/3 B4/3 | C#5/6 | F#4/3 A4/3 | E4/3 G#4/3 | B4/3 G#4/3 | A4/6 | F#4/6 | G#4/3 E4/3 | B4/6"),
      MANTA = lire("E5/6 | G5/3 B4/3 | A4/6 | F#5/3 D5/3 | G#5/6 | B4/3 E5/3 | F#5/6 | r/3 B4 D#5 F#5"),
      ECHO = lire("r/3 G#5 E5 B4 | r/3 F#5 D#5 B4 | r/3 G#5 E5 C#5 | r/3 E5 C#5 A4 | r/3 B4 E5 G#5 | r/3 C#5 E5 A5 | r/3 A4 C#5 F#5 | r/3 A4 B4 F#5"),
      BRANCHE = [[0, 2, 3, 4, 3, 2], [0, 1, 3, 2, 4, 3], [0, 2, 4, 5, 4, 3], [0, 3, 2, 4, 3, 5]];
    return {
      nom: "Le jardin de corail", bpm: 112, clair: 1.25, t: 6, lilt: 0, mesures: 88, sections: S.slice(1), penta: [4, 6, 8, 11, 1], niveau: 1.84,
      accords: G,
      fond: (m) => { const [s, k] = partie(S, m); return s === 5 ? (k < 6 ? [0.8, 0.7] : [1, 0.8]) : [[0.7, 0.5], [0.75, 0.55], [0.9, 0.7], [1.1, 0.9], [0.95, 0.7], 0, [1, 0.8], [1.25, 1.05], [1.15, 0.95], [0.85, 0.6]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 9 ? ARC[k & 7] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m, 6),
          branche = (f, o = {}) => { g.court("guitare", 50, 76, BRANCHE[(m + tour) & 3], 0.8 * f, { c: -0.35, d: 3, acc: [3], ...o }); k & 1 && g.court("guitare", 64, 80, [null, null, null, null, null, null, null, null, null, 2, 3, null], f * 0.8, { c: -0.35, d: 2, acc: [9, 10] }); },
          ondule = (f) => g.court("harpe", 57, 85, [0, 2, 4, 6, 4, 2], f, { large: 0.9, d: 3.5 }),
          /* les vers tubicoles : ils sortent, puis se cachent */
          tubes = (f) => { const Z = g.Z(66, 82), n = (m * 5 + tour * 3) % Z.length; [[1, 0], [2, 1], [4, 2], [5, 1]].forEach(([i, j], q) => (m + q) % 3 && note(i, q & 1 ? "marimba" : "pizz", Z[(n + j) % Z.length], f * r * (q === 2 ? 0.95 : 0.72), 0.7, 0.6 - 0.25 * j, "perles")); },
          basse = (f, vif = 1) => g.basse(vif ? [[0, "b", 0.88, 2.6], [3, "q", 0.6, 1.6], ...(k & 1 ? [[5, "b", 0.42, 0.9]] : [])] : [[0, "b", 0.85, 5]], f),
          /* les congas et les mains : les branches du corail, qui poussent par trois */
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 4: "X..o..", 2: "..o..x", 3: k & 1 ? ".,.xoo" : ".,.xo.", 7: k & 1 ? "...X.x" : "...X.." } : plein ? { 4: "X..o..", 2: ".....x", 3: "..oo..", 7: "...x.." } : { 4: "o.....", 3: "..oo.," }, f);
        if (s === 0) { branche(0.62); k > 1 && basse(0.8, 0); k > 1 && rythme(0.4, 0); k & 1 && tubes(0.55); }
        else if (s === 1) { branche(0.58); basse(0.92, k > 3); rythme(0.45, k > 3 ? 1 : 0); g.chant(T[k], impair ? "clarinette" : "flute", 0.86, { c: 0.1 }); k === 7 && tubes(0.7); }
        else if (s === 2) { branche(0.56); basse(0.98); rythme(0.55); g.chant(T2[k], impair ? "flute" : "strum", impair ? 0.86 : 0.98, { c: 0.15 }); g.chant(ECHO[k], impair ? "marimba" : "flute", 0.5, { c: -0.2, g: "reponse" }); tubes(0.42); }
        else if (s === 3) { k & 1 ? branche(0.5) : ondule(0.46); basse(1.02); rythme(0.6, k > 7 ? 2 : 1); g.chant(N[k], "violons", 0.84, { c: -0.05 }); k > 7 && g.chant(N[k], "flute", 0.5, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.55, { c: -0.3, g: "reponse", o: -12 }); tubes(0.4); }
        else if (s === 4) { branche(0.58); basse(1); rythme(0.58); g.chant(T2[k], "marimba", 1, { c: 0.2 }); g.chant(T2[k], "clarinette", 0.5, { c: -0.2, g: "reponse", o: -12 }); g.chant(ECHO[k], "vibra", 0.42, { c: 0.5, g: "perles" }); }
        else if (s === 5) {
          /* la raie manta : une grande ombre lente, le jardin se tait puis se remet à pousser */
          ondule(k < 4 ? 0.42 : 0.5); g.chant(MANTA[k], "violoncelles", 0.72, { c: 0.05, o: -12, gl: -3 }); tour && g.chant(MANTA[k], "clarinette", 0.34, { c: -0.25, g: "reponse" }); k > 3 && branche(0.28 + 0.06 * (k - 3)); k > 3 && basse(0.72, k > 5); k > 4 && rythme(0.34 + 0.05 * (k - 4), 0); k === 7 && g.perc({ 2: "......o.x.X.", 3: ".......o.x.X" }, 0.55);
        } else if (s === 6) { branche(0.58); basse(1.04); rythme(0.62); g.chant(T2[k], "flute", 0.88, { c: 0.1 }); g.chant(T2[k], "violons", 0.4, { c: -0.2, g: "reponse" }); g.chant(ECHO[k], "marimba", 0.55, { c: 0.45, g: "reponse" }); tubes(0.4); }
        else if (s === 7) { k & 1 ? branche(0.52) : ondule(0.52); basse(1.08); rythme(0.66, 2); g.chant(N[k], impair ? "violons" : "flute", 0.9, { c: 0.08 }); g.chant(N[k], impair ? "flute" : "violons", 0.62, { c: -0.18 }); g.chant(Nb[k], "clarinette", 0.5, { c: 0.35, g: "reponse" }); g.chant(Nb[k], "violoncelles", 0.46, { c: -0.35, g: "reponse", o: -12 }); tubes(0.42); }
        else if (s === 8) { branche(0.6); g.gratte("strum", 63, 80, 3, [[2, 0.7], [3, 0.9], [5, 0.7]], 0.36, { c: 0.35 }); basse(1.12); rythme(0.72, 2); g.chant(T2[k], "violons", 0.86, { c: -0.08 }); g.chant(T2[k], "flute", 0.66, { c: 0.15 }); g.chant(T2[k], "marimba", 0.46, { c: 0.4, g: "reponse" }); g.chant(ECHO[k], "vibra", 0.42, { c: -0.45, g: "perles" }); }
        else { branche(0.56 - 0.04 * k); basse(0.9, k < 2); k < 3 && rythme(0.45, 0); g.chant(k === 0 ? T[3] : k === 1 ? T[1] : k === 2 ? T[7] : null, "flute", 0.76, { c: 0.1 }); k > 1 && tubes(0.5); }
      },
    };
  })());
});
