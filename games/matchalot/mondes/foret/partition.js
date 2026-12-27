/* Matchalot, monde 3, « La forêt d'algues » : les trois musiques qui jouent dans ses 10 niveaux. Moteur : aqm.js, gestes.js.
   Couleur du monde : la clarinette, la harpe et le piano, plus ronds et plus boisés que le récif, avec des accords qui se balancent.
   La forêt est dedans : les grandes algues qui penchent toutes ensemble, le vieux crabe qui garde un indice, la lumière verte, les petits
   poissons d'argent et la baleine au loin. Jamais inquiétant. Mélodies, accords et arrangements écrits pour Matchalot. */
(function (R, f) { typeof module === "object" && module.exports ? (require("./gestes.js"), f(require("./aqm.js"))) : f(R.AQM); })(typeof self !== "undefined" ? self : this, function (A_) {
  "use strict";
  const { lire, acc, ARC, partition, gestes, grille } = A_,
    partie = (D, m) => { let s = 0; while (s + 1 < D.length && m >= D[s + 1]) s++; return [s, m - D[s]]; };

  /* =====================================================================================================================
     1. « La valse des algues » : mi bémol majeur, à trois temps, 138 à la noire. Toute la forêt penche d'un côté pendant deux mesures, puis de
     l'autre : les instruments se balancent ensemble de gauche à droite. ===================================================================== */
  partition("valse", (() => {
    const K = acc({
        Eb: "Eb2 / G3 Bb3 Eb4 G4", Cm: "C3 / G3 Bb3 Eb4 G4", Ab: "Ab2 / G3 C4 Eb4 G4", Bb: "Bb2 / F3 Ab3 D4 F4", G7: "G2 / F3 B3 D4 G4", Fm: "F2 / Ab3 C4 Eb4 F4", EG: "G2 / G3 Bb3 Eb4 G4", Db: "Db3 / F3 Ab3 Db4 F4",
      }),
      A = "Eb Eb Cm Cm Ab Ab Bb Bb Eb Eb G7 Cm Fm Bb Eb Eb", B = "Ab Ab EG EG Fm Bb Eb Eb Ab Ab Db Db Bb Bb Bb Bb", C = "Db Db Ab Ab Eb Eb Bb Bb Db Db Ab Ab EG EG Bb Bb",
      S = [0, 8, 24, 40, 56, 72, 88],
      G = grille(`Eb Eb Ab Ab Eb Eb Bb Bb ${A} ${A} ${B} ${C} ${A} ${B}`, K, 6),
      T = lire("G4/4 Bb4/2 | Eb5/6 | D5/2 C5/2 Bb4/2 | G4/6 | C5/4 Eb5/2 | G5/6 | F5/2 Eb5/2 D5/2 | Bb4/6 | G4/4 Bb4/2 | Eb5/4 F5/2 | G5/4 F5/2 | Eb5/4 C5/2 | Ab4/2 C5/2 Eb5/2 | D5/4 F5/2 | Eb5/6 | r/6"),
      /* les pousses plus petites répondent dans les creux */
      TE = lire("| r/2 G5 F5 Eb5 D5 | | r/2 Eb5 D5 C5 Bb4 | | r/2 Eb5 D5 C5 Bb4 | | r/2 D5 F5 Ab5 F5 | | | | | | | r/2 G5 F5 Eb5 Bb4 | r/2 Bb4 C5 D5 F5"),
      N = lire("Eb5/2 F5/2 G5/2 | Eb5/6 | Bb4/2 Eb5/2 G5/2 | Bb4/6 | C5/4 Ab4/2 | D5/4 F5/2 | Eb5/4 D5/2 | Bb4/6 | C5/2 Eb5/2 F5/2 | G5/4 Eb5/2 | F5/6 | Db5/4 Ab4/2 | Bb4/2 D5/2 F5/2 | Ab5/6 | G5/2 F5/2 D5/2 | Bb4/6"),
      Nb = lire("C5/6 | G4/6 | G4/6 | Eb4/6 | Ab4/6 | F4/6 | G4/6 | G4/4 F4/2 | Eb4/6 | C5/6 | Ab4/6 | F4/6 | D4/6 | F4/6 | Bb4/6 | D4/4 F4/2"),
      CL = lire("F5/6 | Ab5/4 F5/2 | Eb5/6 | C5/6 | G5/6 | Bb4/4 Eb5/2 | D5/6 | F5/6 | F5/4 Eb5/2 | Db5/4 Ab4/2 | C5/6 | Eb5/6 | G5/4 Eb5/2 | Bb4/6 | D5/4 F5/2 | Ab5/4 F5/2");
    return {
      nom: "La valse des algues", bpm: 138, clair: 1.25, t: 6, lilt: 0, mesures: 104, sections: S.slice(1), penta: [3, 5, 7, 10, 0], niveau: 1.9,
      accords: G,
      /* la nappe se gonfle et se retire avec la forêt, toutes les quatre mesures */
      fond: (m) => { const [s] = partie(S, m), b = [0.7, 0.75, 0.95, 1.15, 0.9, 1, 1.3][s], v = [0.86, 1.06, 1.14, 0.96][m & 3]; return [b * v, b * 0.8 * v]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s ? ARC[(k >> 1) & 7] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m, 6),
          /* le côté où penche la forêt */
          p = [-0.45, -0.25, 0.45, 0.25][m & 3],
          balance = (f) => { g.gratte("harpe", 58, 75, 3, [[2, 0.85], [4, 0.7]], f, { c: p, e: 0.05, sens: 1, d: 2 }); },
          pince = (f) => g.gratte("pizz", 60, 76, 2, [[2, 0.8], [4, 0.62]], f, { c: -p, e: 0.03, sens: 1 }),
          houle = (f) => g.court("harpe", 51, 84, m & 1 ? [6, 5, 4, 3, 2, 1] : [0, 1, 2, 3, 4, 5], f, { large: 0.7, d: 3 }),
          basse = (f) => g.basse(m & 1 ? [[0, "q", 0.78, 1.8], [4, "q", 0.4, 1.2]] : [[0, "b", 0.95, 2.4]], f),
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 5: m & 1 ? "x...o." : "X.....", 0: "..x.o.", 1: ".,.,.," } : plein ? { 5: "x.....", 0: "..x.o.", 1: m & 1 ? ".....," : "......" } : { 0: "..x.o." }, 1.2 * f); /* les maracas, comme les algues qui se frôlent : elles ne font que les deux temps légers */
        if (s === 0) { k < 4 ? houle(0.5) : balance(0.62); k > 1 && basse(0.8); k > 3 && rythme(0.45, 0); k > 3 && pince(0.4); k === 7 && g.chant(TE[7], "clarinette", 0.5, { g: "reponse", o: -12 }); }
        else if (s === 1) { balance(0.7); basse(0.95); rythme(0.7, k > 7 ? 1 : 0); g.chant(T[k], impair ? "violoncelles" : "clarinette", impair ? 0.8 : 0.88, { c: p * 0.4, o: impair ? -12 : 0 }); g.chant(TE[k], impair ? "clarinette" : "flute", 0.48, { c: -p, g: "reponse" }); }
        else if (s === 2) { balance(0.56); pince(0.5); basse(1); rythme(0.62); g.chant(T[k], impair ? "flute" : "violons", 0.86, { c: p * 0.4 }); g.chant(T[k], "clarinette", 0.5, { c: -p * 0.6, g: "reponse", o: -12 }); g.chant(TE[k], "marimba", 0.72, { c: -p, g: "reponse" }); }
        else if (s === 3) { m & 1 ? balance(0.52) : houle(0.44); pince(0.52); basse(1.05); rythme(0.66, 2); g.chant(N[k], impair ? "violons" : "flute", 0.88, { c: p * 0.4 }); g.chant(N[k], impair ? "clarinette" : "violons", 0.52, { c: -p * 0.5 }); g.chant(Nb[k], "violoncelles", 0.55, { c: -0.2, g: "reponse", o: -12 }); }
        else if (s === 4) {
          /* la clairière : le courant s'arrête presque, la lumière descend entre les tiges */
          k < 12 ? houle(0.46) : balance(0.5); g.chant(CL[k], impair ? "clarinette" : "flute", 0.76, { c: p * 0.3, gl: -1 }); k > 7 && basse(0.6 + 0.04 * (k - 8)); k > 9 && rythme(0.3 + 0.04 * (k - 10), 0); k > 13 && g.perc({ 5: k & 1 ? "..o.xX" : "..o.o." }, 0.55); m & 1 && k < 8 && note(3, "carillon", g.Z(73, 81)[k % 3 % g.Z(73, 81).length], 0.36, 4, -p, "perles");
        } else if (s === 5) { balance(0.58); pince(0.5); basse(1.05); rythme(0.66, k > 7 ? 2 : 1); g.chant(T[k], impair ? "violons" : "flute", 0.9, { c: p * 0.4 }); g.chant(T[k], "violoncelles", 0.5, { c: -p * 0.6, g: "reponse", o: -12 }); g.chant(TE[k], "vibra", 0.5, { c: -p, g: "reponse" }); }
        else { m & 1 ? balance(0.56) : houle(0.5); pince(0.58); basse(1.12); rythme(0.76, 2); g.chant(N[k], "violons", 0.92, { c: p * 0.35 }); g.chant(N[k], impair ? "clarinette" : "flute", 0.66, { c: -p * 0.4 }); g.chant(N[k], "marimba", 0.45, { c: -p, g: "reponse" }); g.chant(Nb[k], "clarinette", 0.5, { c: 0.3, g: "reponse", o: impair ? -12 : 0 }); }
      },
    };
  })());

  /* =====================================================================================================================
     2. « Le vieux crabe » : la mineur qui sourit en do majeur, 108 à la noire, un pas de promenade. La clarinette avance de deux pas, recule
     d'un, comme lui ; le tuba porte sa carapace, le petit bois fait ses pinces. Au milieu il donne son indice : la perle, au carillon. ======== */
  partition("crabe", (() => {
    const K = acc({ Am: "A2 / E3 G3 C4 E4", Dm: "D2 / F3 A3 C4 F4", E7: "E2 / G#3 B3 D4 G#4", C: "C3 / E3 G3 C4 E4", G7: "G2 / F3 B3 D4 F4", F: "F2 / F3 A3 C4 E4", A7: "A2 / G3 C#4 E4 G4", CG: "G2 / E3 G3 C4 E4" }),
      A = "Am Am Dm Am F C Dm+E7 Am", B = "C G7 C A7 Dm G7 C E7",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60],
      G = grille(`Am Am Dm E7 ${A} ${A} ${B} ${A} F F C C Dm Dm E7 E7 ${B} ${A} F G7 C+E7 Am`, K),
      T = lire("A4 B4 C5 B4 A4/2 E4/2 | A4 B4 C5 D5 C5/2 r/2 | D5 E5 F5 E5 D5/2 A4/2 | C5/2 B4 A4/3 r/2 | C5 B4 C5 D5 C5/2 A4/2 | G4 A4 B4 C5 E5/2 r/2 | F5 E5 D5 C5 B4 G#4 E4/2 | A4/3 r/5"),
      /* un autre crabe, plus petit, fait pareil juste après */
      PETIT = lire("| r/6 E5 G5 | | r/5 E5 D5 C5 | | r/6 G5 E5 | | r/4 E5 C5 A4/2"),
      N = lire("G4 C5 E5/2 D5 C5 E5/2 | D5 B4 D5/2 F5/3 r | G4 C5 E5/2 D5 E5 G5/2 | E5/2 C#5/2 E5/3 r | A4 D5 F5/2 E5 D5 A4/2 | B4 D5 F5 G5/3 r/2 | G5/2 E5 C5 D5/2 E5/2 | D5 B4 G#4/2 E4/3 r"),
      Nb = lire("G4/4 E4/4 | F4/4 D4/4 | G4/8 | E4/4 G4/4 | A4/8 | G4/4 F4/4 | G4/4 E4/4 | D4/4 E4/4"),
      INDICE = lire("A4/4 C5/2 E5/2 | D5/6 C5/2 | G4/4 C5/2 D5/2 | E5/8 | F5/4 E5/2 D5/2 | A4/8 | G#4/4 B4/2 D5/2 | E5/6 r/2"),
      FIN = lire("C5 B4 C5 D5 C5/2 A4/2 | B4 C5 D5 E5 F5/2 D5/2 | E5 D5 C5 r B4 A4 G#4 r | A4/3 r/5");
    return {
      nom: "Le vieux crabe", bpm: 108, clair: 1.3, t: 8, lilt: 0.2, mesures: 64, sections: S.slice(1), penta: [9, 0, 2, 4, 7], niveau: 2.12,
      accords: G,
      fond: (m) => { const [s] = partie(S, m); return [[0.5, 0.45], [0.5, 0.5], [0.65, 0.6], [1.05, 0.95], [0.7, 0.6], [0.9, 0.7], [1.15, 1], [0.85, 0.75], [0.7, 0.55]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 8 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m), g2 = G[m][1] ? gestes(note, G[m][1][1], r, m) : g,
          tuba = (f) => { g.basse([[0, "b", 0.95, 1]], f, "tuba"); g2.basse([[4, G[m][1] ? "b" : "q", 0.8, 1]], f, "tuba"); },
          basse = (f) => { g.basse([[0, "b", 0.62, 1.8], [2, "q", 0.4, 1]], f); g2.basse([[4, G[m][1] ? "b" : "q", 0.55, 1.8], [6, "b", 0.44, 1.6], ...(k & 1 ? [[7, "q", 0.3, 0.8]] : [])], f); },
          luth = (f) => { f *= 1.25; g.gratte("strum", 57, 74, 3, [[2, 0.85], [3, 0.4]], f, { c: 0.3 }); g2.gratte("strum", 57, 74, 3, [[6, 0.85], [7, 0.36]], f, { c: 0.3 }); },
          pas = (f) => { g.gratte("pizz", 60, 74, 2, [[2, 0.8]], f, { c: -0.35, e: 0.03, sens: 1 }); g2.gratte("pizz", 60, 74, 2, [[6, 0.8]], f, { c: -0.35, e: 0.03, sens: 1 }); },
          /* clac, clac : les pinces, au bout des phrases */
          pinces = (f) => g.perc({ 17: k === 7 ? "....x.XX" : k & 1 ? "......xx" : k === 6 ? "o...o..." : "........" }, f),
          /* les mêmes pinces, tout bas, font marcher la musique ; elles se taisent quand le grand « clac, clac » arrive */
          tic = (D) => (s === 3 || s === 6 ? D : (s === 0 && k === 3) || (s === 5 && k === 7) ? "" : k === 7 ? D.slice(0, 4) + "...." : k & 1 ? D.slice(0, 6) + ".." : D),
          rythme = (f, plein = 1) => g.perc(plein > 1 ? { 6: tic(k & 1 ? ".oxo.oxo" : ".oxo.ox,"), 4: "x..,o..." } : plein ? { 6: tic(".,o,.,o,"), 4: "x...o..." } : { 6: tic("..o...o.") }, f);
        if (s === 0) { tuba(0.85); k > 0 && pas(0.8); k > 1 && luth(0.36); k > 1 && rythme(0.45, 0); k === 3 ? g.perc({ 17: "..x.x.XX" }, 0.75) : pinces(0.8); }
        else if (s === 1) { tuba(0.9); k > 3 && basse(0.8); pas(0.85); luth(0.34); rythme(0.48, k > 3 ? 1 : 0); pinces(0.75); g.chant(T[k], "clarinette", 0.98, { c: -0.05, court: 1 }); }
        else if (s === 2) { tuba(0.7); basse(0.95); pas(0.8); luth(0.42); rythme(0.58); pinces(0.7); g.chant(T[k], impair ? "marimba" : "strum", 0.98, { c: 0.05 }); g.chant(T[k], "clarinette", 0.5, { c: -0.35, g: "reponse", o: -12, court: 1 }); g.chant(PETIT[k], "flute", 0.6, { c: 0.4, g: "reponse", court: 1, gl: -2, tete: 1, des: 9 }); }
        else if (s === 3) { basse(1.1); luth(0.46); pas(0.7); rythme(0.62, 2); g.chant(N[k], impair ? "flute" : "violons", 0.88, { c: 0.05 }); g.chant(N[k], "piano", 0.42, { c: 0.35, g: "reponse" }); g.chant(Nb[k], "clarinette", 0.52, { c: -0.3, g: "reponse" }); }
        else if (s === 4) { tuba(0.8); basse(0.9); pas(0.85); luth(0.42); rythme(0.6); pinces(0.75); g.chant(T[k], "clarinette", 1, { c: -0.05, court: 1 }); g.chant(PETIT[k], impair ? "marimba" : "flute", impair ? 0.9 : 0.62, { c: 0.4, g: "reponse", court: 1 }); }
        else if (s === 5) {
          /* son indice : il parle tout bas, la perle brille */
          g.court("harpe", 53, 80, [0, 2, 3, 4, 5, 4, 3, 2], 0.46, { large: 0.8, d: 3.5 }); g.chant(INDICE[k], "clarinette", 0.86, { c: -0.05 }); k & 1 && [[1, 0], [3, 1], [5, 2]].forEach(([i, j]) => { const Z = g.Z(69, 81); note(i, "carillon", Z[Math.min(j + 1, Z.length - 1)], 0.44 * r, 5, 0.35 - 0.3 * j, "perles"); }); k > 3 && basse(0.6 + 0.08 * (k - 4)); k > 4 && rythme(0.4 + 0.05 * (k - 5), 0); k === 7 && g.perc({ 17: "..x.x.XX", 4: "....o.xX" }, 0.65);
        } else if (s === 6) { tuba(0.6); basse(1.1); luth(0.48); pas(0.75); rythme(0.7, 2); g.chant(N[k], "violons", 0.86, { c: -0.08 }); g.chant(N[k], impair ? "clarinette" : "flute", 0.66, { c: 0.18 }); g.chant(Nb[k], "violoncelles", 0.56, { c: -0.35, g: "reponse", o: -12 }); g.chant(N[k], "piano", 0.36, { c: 0.4, g: "reponse" }); }
        else if (s === 7) { tuba(0.9); basse(1); pas(0.9); luth(0.5); rythme(0.74, 2); pinces(0.75); g.chant(T[k], "clarinette", 0.98, { c: -0.05, court: 1 }); g.chant(T[k], impair ? "flute" : "marimba", impair ? 0.6 : 0.72, { c: 0.25, court: 1 }); g.chant(T[k], "violoncelles", 0.36, { c: -0.4, g: "reponse", o: -12 }); g.chant(PETIT[k], "vibra", 0.42, { c: 0.5, g: "perles" }); }
        else { tuba(0.85 - 0.04 * k); pas(0.8); k < 3 && luth(0.38); k < 3 && rythme(0.5, k < 2 ? 1 : 0); g.chant(FIN[k], "clarinette", 0.9, { c: -0.05, court: 1 }); k === 3 && g.perc({ 17: "....x.XX" }, 0.75); }
      },
    };
  })());

  /* =====================================================================================================================
     3. « Lumière verte » : ré bémol majeur, 120 à la noire. Le piano tourne sans fin, comme la lumière entre les tiges ; les petits poissons
     d'argent filent et virent tous ensemble (vibraphone, harpe) ; au milieu la baleine chante au loin (violoncelles qui glissent, cor). ======= */
  partition("lumiere", (() => {
    const K = acc({
        Db: "Db2 / F3 Ab3 C4 F4", Bm: "Bb2 / F3 Ab3 Db4 F4", Gb: "Gb2 / F3 Bb3 Db4 F4", As: "Ab2 / Gb3 Bb3 Db4 Eb4", Ab: "Ab2 / Gb3 C4 Eb4 Ab4", Em: "Eb2 / Gb3 Bb3 Db4 Gb4", D6: "Db2 / F3 Ab3 Bb3 F4", Fm: "F2 / Ab3 C4 Eb4 Ab4",
      }),
      A = "Db Db Gb Gb Bm Bm Ab Ab", B = "Gb Ab Fm Bm Em Ab Db D6", C = "Gb Gb Em Em Db Db As Ab",
      S = [0, 4, 12, 20, 28, 36, 44, 52, 60, 68],
      G = grille(`Db Db Gb As ${A} ${A} ${B} ${C} ${A} ${A} ${B} ${B} Gb As Db Db`, K),
      T = lire("r/2 Ab4/2 F5/4 | Eb5/2 Db5/2 Ab4/4 | r/2 Bb4/2 F5/4 | Eb5/2 Db5/2 Bb4/4 | r/2 Db5/2 Ab5/4 | F5/2 Eb5/2 Db5/4 | r/2 Eb5/2 C5/4 | Bb4/2 C5/2 Eb5/4"),
      N = lire("Bb4/3 Db5/3 F5/2 | Eb5/5 C5 Eb5 F5 | Ab5/4 Eb5/4 | F5/2 Eb5/2 Db5/4 | Gb5/3 F5/3 Eb5/2 | C5/3 Eb5/5 | F5/6 Eb5/2 | Db5/8"),
      Nb = lire("Db4/4 Bb4/4 | C5/4 Ab4/4 | C5/8 | Ab4/4 F4/4 | Bb4/8 | Ab4/4 Gb4/4 | Ab4/8 | F4/4 Ab4/4"),
      BALEINE = lire("Bb4/8 | F5/6 Db5/2 | Gb5/8 | Eb5/4 Bb4/4 | Ab4/8 | F5/8 | Eb5/6 Db5/2 | C5/4 Eb5/4"),
      /* le piano : un dessin de trois notes qui tourne dans une mesure de huit */
      TOURNE = [[0, 3, 5, 2, 4, 6, 3, 5], [0, 2, 4, 6, 3, 5, 2, 4], [0, 3, 6, 4, 2, 5, 3, 6], [0, 4, 2, 5, 3, 6, 4, 2]];
    return {
      nom: "Lumière verte", bpm: 120, clair: 1.3, t: 8, lilt: 0, mesures: 72, sections: S.slice(1), penta: [1, 3, 5, 8, 10], niveau: 1.77,
      accords: G,
      fond: (m) => { const [s, k] = partie(S, m); return s === 4 ? (k < 6 ? [0.95, 0.9] : [1.05, 0.9]) : [[0.9, 0.6], [0.9, 0.65], [1.05, 0.8], [1.2, 1], 0, [0.95, 0.75], [1.1, 0.85], [1.2, 1], [1.35, 1.1], [1, 0.7]][s]; },
      mes(m, tour, note) {
        const [s, k] = partie(S, m), r = s && s < 9 ? ARC[k] : 0.92, impair = tour & 1, g = gestes(note, G[m][0][1], r, m),
          tourne = (f, o = {}) => g.court("piano", 53, 78, TOURNE[(m + tour) & 3], f, { c: 0.25, large: 0.5, d: 1.8, acc: [3, 6], ...o }),
          goutte = (f) => g.court("pizz", 58, 77, [null, 4, null, null, 3, null, null, 5], f, { c: -0.5, d: 0.8, acc: [4] }),
          /* le petit banc d'argent : il file, puis vire d'un coup */
          argent = (i0, f, sens = m & 2 ? 1 : -1) => { const Z = g.Z(68, 86), L = [0, 1, 2, 3, 4, 3, 5, 4]; L.forEach((j, q) => { const x = Z[Math.min(j, Z.length - 1)]; note(i0 + q * 0.25, q & 1 ? "harpe" : "vibra", x > 81 ? x - 12 : x, 0.74 * f * (0.55 + 0.4 * Math.sin(((q + 1) / 9) * Math.PI)), 1.6, sens * (0.55 - 0.16 * q), "perles"); }); },
          basse = (f, vif = 1) => g.basse(vif > 1 ? [[0, "b", 0.88, 2.6], [3, "b", 0.56, 1.7], [5, "q", 0.5, 0.9], [6, "q", 0.62, 1.7]] : vif ? [[0, "b", 0.88, 3.8], [4, "q", 0.58, 1.8], [6, "b", 0.5, 1.7]] : [[0, "b", 0.85, 7]], f),
          /* le cœur de la forêt : « boum-boum » au tambour à main et à la conga, un par demi-mesure ; une lueur ronde au vibraphone, entre les deux */
          coeur = (f, plein = 1) => {
            g.perc(plein > 1 ? { 5: "X...x...", 4: k & 1 ? ".x...x.o" : ".x...x.." } : plein ? { 5: "X...o...", 4: ".o...o.." } : { 5: "x.......", 4: ".o......" }, f);
            const Z = g.Z(65, 78); plein && (plein > 1 || !(k & 1)) && note(k & 1 ? 3 : 6, "vibra", Z[(m * 2 + 1) % Z.length], 0.5 * f, 2, 0.45, "perles");
          };
        if (s === 0) { tourne(0.6); k > 1 && basse(0.8, 0); k & 1 && argent(4, 0.5); k > 1 && coeur(0.4, 0); }
        else if (s === 1) { tourne(0.54); basse(0.92); coeur(0.46, k > 3 ? 1 : 0); g.chant(T[k], impair ? "flute" : "clarinette", impair ? 0.84 : 0.86, { c: -0.08, gl: -1 }); k & 1 && argent(5.5, 0.42); }
        else if (s === 2) { tourne(0.5); goutte(0.5); basse(1); coeur(0.56); g.chant(T[k], impair ? "clarinette" : "flute", 0.88, { c: 0.08, gl: -1 }); g.chant(T[k], "violoncelles", 0.42, { c: -0.3, g: "reponse", o: -12 }); k & 1 || argent(0, 0.44); }
        else if (s === 3) { tourne(0.48); goutte(0.5); basse(1.05, 2); coeur(0.62, 2); g.chant(N[k], "violons", 0.86, { c: -0.05 }); g.chant(N[k], impair ? "flute" : "clarinette", 0.52, { c: 0.2 }); g.chant(Nb[k], "violoncelles", 0.52, { c: -0.3, g: "reponse", o: -12 }); k & 1 && argent(5.5, 0.44); }
        else if (s === 4) {
          /* la baleine : tout s'écarte pour la laisser chanter */
          g.court("harpe", 53, 84, [0, null, 3, null, 5, null, 4, null], 0.46, { large: 0.9, d: 4 }); g.chant(BALEINE[k], "violoncelles", 0.76, { c: 0.2, o: -12, gl: -4 }); k & 1 && k < 6 && g.chant(BALEINE[k - 1], "clarinette", 0.32, { c: -0.5, g: "reponse", gl: -3 }); k > 3 && tourne(0.24 + 0.06 * (k - 4)); k > 3 && basse(0.7, k > 5 ? 1 : 0); k > 4 && coeur(0.3 + 0.06 * (k - 4), 0); k < 4 && k & 1 && argent(4, 0.36); k === 7 && g.perc({ 5: "........x...X.X.", 4: "..........o..o.X" }, 0.55);
        } else if (s === 5) { tourne(0.54); basse(1); coeur(0.58); goutte(0.5); g.chant(T[k], impair ? "violons" : "guitare", impair ? 0.84 : 1, { c: 0.05, tenue: 0.3 }); g.chant(T[k], "vibra", 0.36, { c: 0.4, g: "reponse" }); k & 1 && argent(5.5, 0.42); }
        else if (s === 6) { tourne(0.52); goutte(0.52); basse(1.05); coeur(0.64, 2); g.chant(T[k], "flute", 0.9, { c: 0.1, gl: -1 }); g.chant(T[k], "clarinette", 0.6, { c: -0.2, g: "reponse", o: -12 }); k & 1 || argent(0, 0.46); }
        else if (s === 7) { tourne(0.5); goutte(0.5); basse(1.08, 2); coeur(0.66, 2); g.chant(N[k], impair ? "clarinette" : "flute", 0.92, { c: 0.1 }); g.chant(N[k], "violons", 0.55, { c: -0.2 }); g.chant(Nb[k], "violoncelles", 0.55, { c: -0.35, g: "reponse", o: -12 }); k & 1 && argent(5.5, 0.46); }
        else if (s === 8) { tourne(0.54); goutte(0.56); basse(1.14, 2); coeur(0.74, 2); g.chant(N[k], "violons", 0.9, { c: -0.08 }); g.chant(N[k], "flute", 0.68, { c: 0.15 }); g.chant(N[k], "marimba", 0.46, { c: 0.45, g: "reponse" }); g.chant(Nb[k], "clarinette", 0.55, { c: 0.3, g: "reponse" }); argent(k & 1 ? 5.5 : 0, 0.44); }
        else { tourne(0.52 - 0.04 * k); basse(0.88, k < 2 ? 1 : 0); k < 3 && coeur(0.46, k < 2 ? 1 : 0); g.chant(k < 2 ? T[k + 2] : k === 2 ? lire("Ab4/8")[0] : null, "clarinette", 0.76, { c: 0 }); k & 1 && argent(4, 0.42); }
      },
    };
  })());
});
