/* Matchalot, monde 1, « Le lagon » : les trois musiques qui jouent dans ses 10 niveaux. Moteur : aqm.js.
   Esprit : vif et souriant, un balancement 3 + 3 + 2, une basse qui se promène, de petites percussions rondes, un passage qui s'allège puis tout
   revient. Mélodies, accords et arrangements écrits pour Matchalot.
   Le lagon est dedans : les bulles et les rayons de midi, les cinq pièces du plateau (chacune son geste et son instrument), les canetons à sauver. */
(function (R, f) { typeof module === "object" && module.exports ? f(require("./aqm.js")) : f(R.AQM); })(typeof self !== "undefined" ? self : this, function (A_) {
  "use strict";
  const { lire, acc, ARC, etale, quinte, partition } = A_, borne = (a, x, b) => Math.max(a, Math.min(b, x)), grave = (A) => (A.b > 47 ? A.b - 12 : A.b),
    accords = (G, K) => G.map((k) => { const [a, b] = k.split("+"); return b ? [[0, K[a]], [4, K[b]]] : [[0, K[a]]]; }),
    /* percussions : { numéro: [place, "X.o.x.o.", glissé] }, une lettre par pas, huit croches par mesure */
    COUP = { X: 1.25, x: 0.9, o: 0.58, ",": 0.32 }, bat = (note, D, f) => { for (const n in D) { const [c, S, gl] = D[n]; [...S].forEach((x, i) => COUP[x] && note((i * 8) / S.length, "perc", parseInt(n, 10), COUP[x] * f, 1, c, "rythme", gl || 0)); } };

  /* =====================================================================================================================
     1. « Cinq trésors dans le sable » : ré majeur, 116 à la noire. Les cinq pièces du lagon ont chacune leur geste :
     étoile de mer = marimba, cinq notes comme cinq branches ; coquillage = harpe qui s'ouvre en éventail ; perle = une seule note ronde de
     carillon ; corail = guitare qui se ramifie ; algue = flûte qui se balance. Maracas, petites congas et mains, tout doux. ==================== */
  partition("tresors", (() => {
    const K = acc({
        D: "D2 / F#3 A3 D4 E4", Gd: "D2 / G3 B3 D4 F#4", As: "A2 / G3 B3 D4 E4", A7: "A2 / G3 A3 C#4 E4", Bm: "B2 / F#3 A3 D4 F#4", Fm: "F#2 / E3 A3 C#4 E4", G: "G2 / D3 B3 D4 F#4", Em: "E2 / G3 B3 D4 G4", C: "C3 / E3 G3 B3 E4", Gb: "B2 / D3 G3 B3 D4",
      }),
      A = "D Gd D As Bm Fm G As", A2 = "D Gd D As Bm Fm G A7", B = "G A7 Fm Bm Em As D D",
      G = `D D Gd As ${A} ${A2} ${B} ${A2} C Gb D D C Gb As As ${B} ${A2} G A7 D D`.split(" "),
      T1 = lire("A4/2 B4 D5/2 E5 D5/2 | B4/3 A4/5 | A4/2 B4 D5/2 F#5 E5/2 | E5/5 r D5 E5 | F#5/2 E5 D5/2 B4/3 | A4/3 C#5/5 | B4/2 C#5 D5/2 E5 F#5/2 | E5/5 r/3"),
      T2 = lire("A4/2 B4 D5/2 E5 D5/2 | B4/3 A4/5 | A4/2 B4 D5/2 F#5 E5/2 | A5/3 F#5 E5/4 | F#5/2 E5 D5/2 B4/3 | A4/3 C#5/3 E5/2 | D5/2 C#5 B4/2 C#5 D5/2 | C#5/3 E5/5"),
      T2b = lire("F#4/2 G4 B4/2 C#5 B4/2 | D4/3 F#4/5 | F#4/2 G4 B4/2 D5 C#5/2 | E5/3 D5 B4/4 | D5/2 C#5 B4/2 F#4/3 | E4/3 A4/3 C#5/2 | B4/2 A4 G4/2 A4 B4/2 | A4/3 C#5/5"),
      T3 = lire("D5/3 B4/3 D5/2 | E5/3 C#5/3 E5/2 | F#5/3 E5/3 C#5/2 | D5/5 r B4 D5 | G5/3 F#5/3 E5/2 | D5/2 E5 F#5/2 E5/3 | D5/3 A4 B4/2 D5/2 | A4/6 r/2"),
      T3b = lire("B4/8 | A4/6 C#5/2 | A4/6 E4/2 | F#4/6 A4/2 | B4/6 D5/2 | B4/6 A4/2 | F#4/8 | F#4/6 r/2"),
      PONT = lire("E5/3 G5/3 E5/2 | D5/3 B4/3 G4/2 | A4/3 D5/3 F#5/2 | E5/6 r/2 | G5/3 E5/3 D5/2 | D5/3 E5/3 D5/2 | D5/2 E5/2 A4/4 | E5/2 D5/2 B4/4"),
      /* l'algue : la flûte se balance entre deux notes voisines */
      ALGUE = lire("G5/4 E5/4 | D5/4 G5/4 | F#5/4 E5/4 | F#5/6 r/2 | B5/4 G5/4 | G5/4 D5/4 | E5/4 D5/4 | E5/6 r/2"),
      FIN = lire("B4/2 C#5 D5/2 E5 F#5/2 | E5/3 C#5/3 A4/2 | D5/6 r/2 | r/8"),
      CORAIL = [[[0, 0], [1.5, 2], [3, 3], [3, 4], [4.5, 2], [6, 3], [6, 5]], [[0, 0], [1.5, 3], [3, 2], [3, 5], [4.5, 4], [6, 3], [7, 4]], [[0, 0], [1, 2], [3, 3], [3, 4], [4.5, 5], [6, 2], [6, 4]]];
    return {
      nom: "Cinq trésors dans le sable", bpm: 116, clair: 1.3, t: 8, lilt: 0.04, mesures: 64, sections: [4, 12, 20, 28, 36, 44, 52, 60], penta: [2, 4, 6, 9, 11], niveau: 1.79,
      accords: accords(G, K),
      fond: (m) => (m < 4 ? [0.75, 0.5] : m < 12 ? [0.65, 0.5] : m < 20 ? [0.8, 0.6] : m < 28 ? [1.05, 0.9] : m < 36 ? [0.85, 0.65] : m < 40 ? [0.95, 0.5] : m < 44 ? [0.9, 0.7] : m < 52 ? [1.1, 0.9] : m < 60 ? [0.95, 0.75] : [0.85, 0.6]),
      mes(m, tour, note) {
        const s = m < 4 ? 0 : 1 + ((m - 4) >> 3), k = m < 4 ? m : (m - 4) & 7, A = K[G[m]], r = s && s < 8 ? ARC[k] : 0.92, impair = tour & 1, P = etale(A, 69, 86), M = etale(A, 50, 71),
          chant = (L, ins, f, c, g = "air", o = 0) => L[k] && L[k].forEach(([i, x, d]) => note(i, ins, x + o, f * r * (d > 2 ? 1 : i & 1 ? 0.88 : 0.95), ins === "flute" || ins === "violons" ? d : d + 0.9, c, g)),
          corail = (f, haut = 5) => CORAIL[(m + tour) % 3].forEach(([i, j], q) => note(i, "guitare", M[Math.min(j, haut, M.length - 1)], f * r * (i % 3 ? 0.62 : j ? 0.8 : 0.95), 3, -0.32, "accomp")),
          /* petits accords grattés, haut perchés */
          gratte = (f) => { const Z = etale(A, 61, 76).slice(-4); [[2, 0.95], [3, 0.55], [6, 0.9], [k & 1 ? 7 : 5, 0.5]].forEach(([i, v]) => Z.forEach((x, j) => note(i + (v > 0.8 ? j : 3 - j) * 0.045, "guitare", x, f * v * r * (0.8 + 0.06 * j), 0.75, 0.3, "accomp"))); },
          basse = (f, vif = 1) => { const b = grave(A), q = quinte(A); note(0, "contrebasse", b, 0.88 * f * r, vif ? 2.5 : 6.5, 0, "basse"); if (vif) { note(3, "contrebasse", k & 1 ? q : b, 0.62 * f * r, 2.4, 0, "basse"); note(6, "contrebasse", k & 1 ? b : q, 0.7 * f * r, 1.6, 0, "basse"); } },
          etoile = (i0, f, j0 = 0) => [0, 1, 2, 3, 4].forEach((j) => note(i0 + j * 0.5, "marimba", P[Math.min(j0 + j, P.length - 1)] - (P[Math.min(j0 + j, P.length - 1)] > 81 ? 12 : 0), 0.74 * f * r * (0.7 + 0.08 * j), j === 4 ? 3 : 1.2, 0.42, "perles")),
          coquillage = (i0, f) => { const H = etale(A, 62, 88); [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4].forEach((j, q) => note(i0 + q * 0.26, "harpe", H[Math.min(j + 1, H.length - 1)], 0.78 * f * (0.6 + 0.4 * Math.sin((q / 10) * Math.PI)), 4, -0.4 + 0.08 * j, "perles")); },
          perle = (i, f, j = 2) => note(i, "carillon", P[Math.min(j, P.length - 1)] - (P[Math.min(j, P.length - 1)] > 81 ? 12 : 0), f * r, 6, -0.15, "perles"),
          /* les maracas, comme le sable qu'on remue : 0 seules, 1 avec les congas, 2 en plus serré */
          rythme = (f, plein = 1) => {
            for (let i = 0; i < 8; i++) note(i, "perc", i & 1, f * (i === 2 || i === 6 ? 0.95 : i & 1 ? 0.45 : 0.62), 1, 0.35, "rythme");
            if (plein > 1) [1.5, 3.5, 5.5, 7.5].forEach((i) => note(i, "perc", 1, 0.24 * f, 1, 0.35, "rythme"));
            if (plein) { note(0, "perc", 4, 1.35 * f, 2, -0.1, "rythme"); note(3, "perc", 2, 1.05 * f, 1, -0.3, "rythme"); note(6, "perc", 3, 0.95 * f, 1, 0.2, "rythme"); (k & 3) === 3 && [6.5, 7, 7.5].forEach((i, q) => note(i, "perc", q === 1 ? 2 : 3, (0.55 + 0.12 * q) * f, 1, 0.1 * q - 0.1, "rythme")); }
          },
          /* avant le grand retour : les congas montent */
          monte = (f) => [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5].forEach((i, q) => note(i, "perc", q & 1 ? 3 : 2, f * (0.4 + 0.09 * q), 1, q & 1 ? 0.25 : -0.25, "rythme"));
        if (s === 0) { corail(0.56 + 0.03 * k); k > 1 && basse(0.75, 0); k & 1 ? etoile(k === 3 ? 4 : 2, 0.62) : perle(4, 0.5); k > 1 && rythme(0.45, 0); }
        else if (s === 1) { corail(0.56, 4); basse(0.9, k > 1); chant(T1, impair ? "marimba" : "guitare", impair ? 0.82 : 0.9, 0.2); rythme(0.5, k > 3 ? 1 : 0); k === 1 && etoile(4.5, 0.6, 1); k === 3 && perle(4, 0.55, 1); k === 5 && etoile(4.5, 0.6); k === 7 && coquillage(4, 0.55); }
        else if (s === 2) { gratte(0.5); basse(1); rythme(0.62); chant(T2, "flute", 0.92, 0.12); k === 1 && etoile(4.5, 0.66, 1); k === 3 && perle(5, 0.5, 1); k === 5 && etoile(4.5, 0.62); k === 7 && coquillage(4.5, 0.55); }
        else if (s === 3) { corail(0.54, 4); gratte(0.36); basse(1.05); rythme(0.64, 2); chant(T3, "violons", 0.72, -0.15); chant(T3, impair ? "guitare" : "flute", impair ? 0.72 : 0.6, 0.2); chant(T3b, "violoncelles", 0.42, -0.3, "reponse", -12); (k === 3 || k === 7) && etoile(k === 7 ? 5 : 4, 0.64); k & 1 || perle(6, 0.42, 1); }
        else if (s === 4) { gratte(0.48); basse(1); rythme(0.62); chant(impair ? T1 : T2, impair ? "flute" : "marimba", impair ? 0.8 : 0.95, 0.15); chant(T2b, "guitare", 0.56, -0.3, "reponse"); k === 1 && perle(5, 0.5, 2); k === 5 && etoile(4.5, 0.6); k === 7 && coquillage(4.5, 0.55); }
        else if (s === 5) { /* le pont : sous les algues, la flûte se balance ; ni basse ni percussions, puis tout remonte */
          corail(0.62); k > 3 && basse(0.7 + 0.06 * (k - 4), k > 5); k > 3 && rythme(0.3 + 0.07 * (k - 4), 0); k === 7 && monte(0.6); chant(PONT, "guitare", 0.86, 0.22); chant(ALGUE, "flute", 0.5, -0.15, "reponse"); perle(k & 1 ? 6 : 4, 0.46, k & 1 ? 2 : 1); k === 7 && coquillage(4, 0.6); }
        else if (s === 6) { corail(0.52, 4); gratte(0.42); basse(1.08); rythme(0.68, 2); chant(T3, "flute", 0.86, 0.1); chant(T3, "violons", 0.66, -0.2); chant(T3b, "guitare", 0.5, 0.35, "reponse"); (k === 3 || k === 7) && etoile(k === 7 ? 5 : 4, 0.66, 1); }
        else if (s === 7) { gratte(0.54); basse(1.08); rythme(0.7, 2); chant(T2, impair ? "marimba" : "flute", impair ? 0.92 : 0.98, 0.12); chant(T2b, "guitare", 0.62, -0.28, "reponse"); k === 1 && etoile(4.5, 0.66, 1); k === 3 && perle(5, 0.5, 1); k === 5 && etoile(4.5, 0.66); k === 7 && coquillage(4.5, 0.6); }
        else { corail(0.54 - 0.03 * k); basse(0.85, k < 2); k < 3 && rythme(0.46 - 0.1 * k, 0); chant(FIN, "guitare", 0.82, 0.2); k === 2 && etoile(4, 0.6); k === 3 && (perle(1, 0.5, 1), perle(4, 0.42, 3)); }
      },
    };
  })());

  /* =====================================================================================================================
     2. « La parade des canetons » : si bémol majeur, 112 à la noire, un peu dansé. Le basson est la maman, elle marche devant ; la flûte et le
     marimba sont les canetons, ils répètent ses fins de phrase, puis tous se suivent en canon. Ils glissent dans l'eau au milieu.
     Les cordes pincées et un petit bois font le pas des pattes sur le sable. ================================================================== */
  partition("canetons", (() => {
    const K = acc({ Bb: "Bb2 / F3 Bb3 D4 F4", Eb: "Eb2 / G3 Bb3 Eb4 G4", F7: "F2 / A3 C4 Eb4 F4", Gm: "G2 / G3 Bb3 D4 F4", Cm: "C3 / G3 Bb3 C4 Eb4", Bd: "D3 / F3 Bb3 D4 F4" }),
      A = "Bb Bb Eb F7 Bb Gm Cm+F7 Bb", B = "Eb Bd Cm Bb Eb Bd Cm F7", R = "Bb+F7",
      G = `Bb Bb Eb F7 ${A} ${A} ${B} ${A} ${Array(12).fill(R).join(" ")} ${B} ${A} Eb F7 Bb Bb`.split(" "),
      T = lire("F4 F4 Bb4/2 A4 Bb4 C5/2 | D5/2 Bb4/2 F4/3 r | G4 G4 C5/2 Bb4 C5 D5/2 | Eb5/2 C5/2 A4/3 r | F5/2 D5 Bb4/2 C5 D5/2 | Bb4/2 G4 Bb4/2 D5/3 | C5 D5 Eb5/2 D5 C5 A4/2 | Bb4/3 F4 Bb4/3 r"),
      /* les canetons répètent la fin de ce que dit maman */
      ECHO = lire("| r/5 D5 Bb4 F4 | | r/4 Eb5 C5 A4/2 | | r/5 G5 F5 D5 | | r/4 F5 D5 Bb4/2"),
      PAS = lire("Bb4/2 F4/2 D4/2 F4/2 | Bb4/2 D4/2 F4/2 D4/2 | Eb4/2 G4/2 Bb4/2 G4/2 | F4/2 A4/2 C5/2 A4/2 | Bb4/2 F4/2 D4/2 F4/2 | G4/2 D4/2 Bb4/2 D4/2 | C4/2 Eb4/2 F4/2 A4/2 | Bb4/2 F4/2 Bb4/3 r"),
      NAGE = lire("G5/3 F5 Eb5/2 D5/2 | F5/4 Bb4/4 | Eb5/3 D5 C5/2 Bb4/2 | D5/6 r/2 | G5/3 F5 Eb5/2 G5/2 | F5/3 D5 Bb4/4 | C5/2 D5 Eb5/2 G5/3 | F5/2 Eb5/2 C5/2 A4/2"),
      NAGEb = lire("Bb4/4 G4/4 | D4/4 F4/4 | G4/4 Eb4/4 | F4/6 D4/2 | Bb4/4 G4/4 | D4/4 F4/4 | Eb4/4 G4/4 | A4/4 F4/4"),
      /* le canon : quatre mesures qui vont toutes ensemble */
      RONDE = lire("D5/3 F5 Eb5/2 C5/2 | F5/2 Bb4/2 C5 D5 Eb5/2 | Bb4 D5 F4/2 A4 C5 F4/2 | Bb4/2 F4/2 F4/3 r"),
      FIN = lire("G5/2 Eb5/2 C5/2 Bb4/2 | A4/2 C5/2 Eb5/2 C5/2 | Bb4/2 F4 Bb4/2 D5/3 | r/2 Bb4 Bb4 Bb4/3 r");
    return {
      nom: "La parade des canetons", bpm: 112, clair: 1.3, t: 8, lilt: 0.14, mesures: 68, sections: [4, 12, 20, 28, 36, 48, 56, 64], penta: [10, 0, 2, 5, 7], niveau: 1.97,
      accords: accords(G, K),
      fond: (m) => (m < 4 ? [0.55, 0.5] : m < 12 ? [0.6, 0.55] : m < 20 ? [0.75, 0.7] : m < 28 ? [1.15, 1] : m < 36 ? [0.7, 0.65] : m < 48 ? [0.75, 0.75] : m < 56 ? [1.2, 1.05] : m < 64 ? [0.95, 0.85] : [0.7, 0.6]),
      mes(m, tour, note) {
        const s = [4, 12, 20, 28, 36, 48, 56, 64, 68].findIndex((x) => m < x), k = m - [0, 4, 12, 20, 28, 36, 48, 56, 64][s], [a, b] = G[m].split("+"), A = K[a], A2 = K[b || a], r = s === 5 ? 0.96 : s && s < 8 ? ARC[k & 7] : 0.92, impair = tour & 1,
          chant = (L, ins, f, c, g = "air", o = 0, q = k) => L[q] && L[q].forEach(([i, x, d], n) => note(i, ins, x + o, f * r * (d > 2 ? 1 : i & 1 ? 0.86 : 0.96), ins === "basson" ? (d > 1 ? d * 0.82 : 0.62) : ins === "flute" ? (d > 1 ? d * 0.92 : 0.8) : ins === "violons" || ins === "violoncelles" ? d : d + 0.6, c, g, /* « coin » : la première note glisse */ L === ECHO && !n ? -3 : ins === "basson" && !n && d > 1 ? -1 : 0)),
          /* le pas : basse, puis deux cordes pincées, comme des pattes sur le sable */
          pas = (f, dense = 1) => {
            note(0, "contrebasse", grave(A), 0.86 * f * r, 1.7, 0, "basse"); note(4, "contrebasse", b ? grave(A2) : quinte(A), 0.68 * f * r, 1.7, 0, "basse"); (k & 3) === 3 && note(6, "contrebasse", grave(A2), 0.5 * f * r, 1.2, 0, "basse");
            [2, 6].forEach((i) => { const Z = etale(i > 3 ? A2 : A, 58, 71).slice(-3); Z.forEach((x, j) => note(i + j * 0.04, "pizz", x, (0.62 - 0.04 * j) * f * r, 1, -0.32 + 0.14 * j, "accomp")); });
            dense && [3, 7].forEach((i, q) => { const Z = etale(i > 3 ? A2 : A, 62, 74); note(i, "pizz", Z[(m + q) % Z.length], 0.36 * f * r, 0.8, 0.2, "accomp"); });
          },
          coule = (f) => { const H = etale(A, 50, 74); [0, 2, 4, 5, 6, 5, 4, 2].forEach((j, i) => note(i, "harpe", H[Math.min(j, H.length - 1)], f * r * (i & 1 ? 0.62 : i ? 0.76 : 0.95), 4, borne(-0.4, (H[Math.min(j, H.length - 1)] - 62) / 26, 0.4), "accomp")); },
          plouf = (i0, f) => etale(A, 65, 84).slice(0, 6).forEach((x, j) => note(i0 + j * 0.2, "harpe", x, f * (0.7 + 0.06 * j), 3.5, -0.2 + 0.1 * j, "perles")),
          gouttes = (f, P) => { const Z = etale(A2, 70, 84); P.forEach(([i, j], q) => note(i, q ? "marimba" : "vibra", Z[Math.min(j, Z.length - 1)] - (Z[Math.min(j, Z.length - 1)] > 81 ? 12 : 0), f * r * (q & 1 ? 0.8 : 1), 1.6, 0.42, "perles", q ? 0 : -5)); },
          /* le défilé : un tambour pour le pas, une petite caisse claire pour les relances, un roulement toutes les quatre mesures */
          frole = (f, plein = 1) => bat(note, { 14: [-0.1, plein > 1 ? "X...x..." : "X...o..."], 15: [0.2, (k & 3) === 3 ? (plein > 1 ? "..o.x.ooo.x.xxXX" : "....x.o...o.o,xx") : plein > 1 ? "..o.x.oo..o.x.o," : k & 1 ? "....x.o.....x.o," : "....x.o.....x..."] }, f),
          pattes = (f) => bat(note, { 15: [0.2, k & 1 ? "..xo..xo" : "..x...xo"] }, f);
        if (s === 0) { pas(0.85, k > 1); pattes(0.5); k === 1 && lire("r/4 F4 F4 Bb4/2")[0].forEach(([i, x, d]) => note(i, "basson", x - 12, 0.6, d > 1 ? 1.6 : 0.6, -0.15, "air")); k === 2 && gouttes(0.5, [[4, 1], [5, 1], [6, 2]]); k === 3 && gouttes(0.5, [[2, 2], [4, 1], [5, 2], [6, 3]]); }
        else if (s === 1) { pas(0.9, k > 3); k > 3 ? frole(0.5) : pattes(0.55); chant(T, "basson", 0.92, -0.12, "air", -12); chant(ECHO, impair ? "marimba" : "flute", impair ? 0.72 : 0.56, 0.3, "reponse"); }
        else if (s === 2) { pas(0.95); frole(0.6); chant(T, "flute", 0.9, 0.14); chant(PAS, "basson", 0.56, -0.25, "reponse", -12); k & 1 && gouttes(0.5, k === 7 ? [[4, 2], [5, 1], [6, 3]] : [[6, 2], [7, 1]]); k === 7 && plouf(5.5, 0.5); }
        else if (s === 3) { coule(0.6); note(0, "contrebasse", grave(A), 0.8 * r, 5, 0, "basse"); note(5, "contrebasse", quinte(A), 0.45 * r, 2.4, 0, "basse"); chant(NAGE, impair ? "violons" : "flute", impair ? 0.76 : 0.8, 0.08); chant(NAGEb, "violoncelles", 0.5, -0.25, "reponse", -12); k & 1 && gouttes(0.4, [[5, 1], [6, 3], [7, 2]]); }
        else if (s === 4) { pas(0.95); frole(0.6); chant(T, "basson", 0.92, -0.12, "air", -12); chant(ECHO, "flute", 0.6, 0.12, "reponse"); chant(ECHO, "marimba", 0.5, 0.42, "perles"); }
        else if (s === 5) {
          /* le canon : maman, puis un caneton de plus toutes les deux mesures */
          k > 1 ? pas(0.85, k > 5) : pas(0.6, 0); k > 3 ? frole(0.5 + 0.02 * k) : pattes(0.5); const v = (d) => (k < d ? -1 : (k - d) & 3);
          chant(RONDE, "basson", 0.86, -0.3, "air", -12, k & 3); k > 0 && chant(RONDE, "flute", 0.66, 0.15, k & 1 ? "air" : "reponse", 0, v(1)); k > 3 && chant(RONDE, "marimba", 0.66, 0.42, "reponse", 0, v(2)); k > 6 && chant(RONDE, "pizz", 0.72, -0.05, "reponse", 0, v(3)); k === 11 && plouf(5, 0.55);
        } else if (s === 6) { coule(0.62); note(0, "contrebasse", grave(A), 0.85 * r, 2.8, 0, "basse"); note(3, "contrebasse", quinte(A), 0.5 * r, 2.4, 0, "basse"); note(6, "contrebasse", grave(A), 0.55 * r, 1.6, 0, "basse"); chant(NAGE, impair ? "flute" : "violons", 0.8, -0.08); chant(NAGEb, "violoncelles", 0.52, -0.3, "reponse", -12); k > 3 && chant(NAGE, impair ? "violons" : "flute", 0.46, 0.2, "air"); frole(0.6, 2); }
        else if (s === 7) { pas(1.05); frole(0.7, 2); chant(T, "flute", 0.96, 0.16); chant(T, "basson", 0.7, -0.16, "reponse", -12); chant(T, "violons", 0.32, -0.3, "reponse"); chant(ECHO, "marimba", 0.44, 0.42, "perles"); }
        else { pas(0.92 - 0.06 * k, k < 2); k < 2 ? frole(0.5) : k < 3 && pattes(0.45); chant(FIN, k === 3 ? "flute" : "basson", k === 3 ? 0.6 : 0.86, k === 3 ? 0.2 : -0.12, "air", k === 3 ? 0 : -12); k === 2 && gouttes(0.5, [[5, 1], [6, 2], [7, 3]]); }
      },
    };
  })());

  /* =====================================================================================================================
     3. « Bulles et rayons » : la majeur, 118 à la noire. Le décor du lagon à midi : les bulles montent (vibraphone et marimba dont la note
     glisse vers le haut), les rayons dorés descendent (harpe), la tortue passe au milieu (violoncelles, sans basse ni percussions), puis tout
     repart. Beaucoup d'air et de largeur, un courant de croches qui ne s'arrête pas. ========================================================== */
  partition("bulles", (() => {
    const K = acc({
        AM: "A2 / E3 G#3 C#4 E4", Cm: "C#3 / G#3 B3 E4 G#4", DM: "D2 / F#3 A3 C#4 E4", Bm: "B2 / F#3 A3 D4 F#4", Es: "E2 / F#3 A3 B3 D4", E: "E2 / G#3 B3 D4 F#4", ED: "D2 / G#3 B3 E4 G#4", Fm: "F#2 / E3 A3 C#4 E4", G: "G2 / D3 B3 D4 F#4", Df: "F#2 / D3 A3 D4 F#4", A: "A2 / E3 A3 C#4 E4",
      }),
      A = "AM AM Cm Cm DM DM Bm Es", A2 = "AM AM Cm Cm DM DM Bm E", B = "DM ED Cm Fm Bm Es A A",
      G = `AM AM DM Es ${A} ${A2} ${B} G G Df Df Bm Bm Es Es ${A} ${A2} ${B} ${B} DM Es A A`.split(" "),
      /* le chant : une note qui s'élance et tient, puis des croches qui retombent */
      T1 = lire("C#5/3 E5/5 | r/2 F#5/2 E5 C#5 B4/2 | C#5/3 B4/5 | r/2 G#4/2 B4 C#5 E5/2 | F#5/3 E5/5 | r/2 C#5/2 D5 E5 F#5/2 | E5/2 D5/2 B4/4 | A4/2 B4/2 F#5/2 E5/2"),
      T2 = lire("C#5/3 E5/5 | r/2 F#5/2 E5 C#5 B4/2 | C#5/3 B4/5 | r/2 G#4/2 B4 C#5 E5/2 | F#5/3 E5/5 | r/2 C#5/2 D5 E5 F#5/2 | D5/2 F#5/2 A5/4 | G#5/3 F#5/3 E5/2"),
      /* les bulles répondent sur les notes tenues : trois notes qui montent */
      BULLE = lire("r/5 C#5 E5 A5 | | r/5 B4 E5 G#5 | | r/5 A4 C#5 F#5 | | r/5 D5 F#5 A5 | r/8"),
      T3 = lire("F#5/3 A5/5 | r/2 G#5/2 F#5 E5 B4/2 | E5/3 G#5/5 | r/2 A5/2 G#5 E5 C#5/2 | D5/3 F#5/5 | r/2 E5/2 F#5 E5 B4/2 | C#5/2 B4 C#5 E5/4 | F#5/2 E5/2 A4/4"),
      T3b = lire("F#4/4 A4/4 | G#4/8 | E4/4 G#4/4 | A4/8 | D4/4 F#4/4 | E4/4 F#4/4 | E4/8 | C#4/6 r/2"),
      TORTUE = lire("D5/6 B4/2 | A4/8 | A4/6 F#4/2 | A4/8 | B4/3 D5/5 | F#5/6 E5/2 | E5/8 | r/4 B4 C#5 E5 F#5"),
      FIN = lire("F#5/3 A5/5 | r/2 F#5/2 E5 D5 B4/2 | C#5/8 | r/8"),
      FLOT = [[0, 2, 4, 1, 3, 5, 2, 4], [0, 3, 5, 2, 4, 6, 3, 5]];
    return {
      nom: "Bulles et rayons", bpm: 118, clair: 1.3, t: 8, lilt: 0.02, mesures: 72, sections: [4, 12, 20, 28, 36, 44, 52, 60, 68], penta: [9, 11, 1, 4, 6], niveau: 1.89,
      accords: accords(G, K),
      fond: (m) => (m < 4 ? [0.9, 0.6] : m < 12 ? [0.85, 0.65] : m < 20 ? [1, 0.75] : m < 28 ? [1.2, 0.95] : m < 32 ? [0.95, 0.5] : m < 36 ? [0.85, 0.65] : m < 44 ? [0.9, 0.7] : m < 52 ? [1.05, 0.8] : m < 60 ? [1.2, 1] : m < 68 ? [1.3, 1.05] : [0.95, 0.65]),
      mes(m, tour, note) {
        const s = m < 4 ? 0 : 1 + ((m - 4) >> 3), k = m < 4 ? m : (m - 4) & 7, A = K[G[m]], r = s && s < 9 ? ARC[k] : 0.92, impair = tour & 1, M = etale(A, 52, 78), H = etale(A, 57, 86), Z = etale(A, 69, 81),
          tenu = (ins) => ins === "flute" || ins === "violons" || ins === "violoncelles",
          chant = (L, ins, f, c, g = "air", o = 0) => L[k] && L[k].forEach(([i, x, d]) => note(i, ins, x + o, f * r * (d > 2 ? 1 : i & 1 ? 0.88 : 0.95), tenu(ins) ? d : d + 1.2, c, g, tenu(ins) && d > 4 ? -2 : 0)),
          /* le courant : des croches qui montent sans arrêt, guitare d'un côté, marimba de l'autre */
          flot = (f, mar = 1) => FLOT[(m + tour) & 1].forEach((j, i) => { note(i, "guitare", M[Math.min(j, M.length - 1)], 0.72 * f * r * (i % 3 ? 0.62 : i ? 0.82 : 0.95), 2.6, -0.5, "accomp"); mar && (i & 1 || i === 6) && note(i, "marimba", M[Math.min(j + 2, M.length - 1)], 0.5 * f * r, 1.5, 0.6, "accomp"); }),
          /* des bulles : courtes, elles glissent vers le haut */
          bulles = (i0, f, N = 3, c = 0.3) => { for (let q = 0; q < N; q++) note(i0 + q * 0.5 + (q === N - 1 ? 0.5 : 0), "vibra", Z[(q + (m & 1)) % Z.length], f * (0.75 + 0.12 * q), 0.6, c - 0.3 * q, "perles", -5); },
          reponse = (f, ins = "marimba") => BULLE[k] && BULLE[k].forEach(([i, x], q) => note(i, ins, x, f * r * (0.8 + 0.12 * q), 1.8, 0.45 - 0.2 * q, "reponse", -3)),
          rayon = (i0, f, n = 8) => { for (let q = 0; q < n; q++) { const x = H[H.length - 1 - q]; x && note(i0 + q * 0.5, "harpe", x, f * (0.62 + 0.38 * Math.sin(((q + 1) / (n + 1)) * Math.PI)), 4, (k & 2 ? -1 : 1) * (0.5 - 0.12 * q), "perles"); } },
          basse = (f, vif = 1) => { const b = grave(A), q = quinte(A); note(0, "contrebasse", b, 0.86 * f * r, vif ? 2.7 : 6, 0, "basse"); if (vif) { note(3, "contrebasse", b, 0.6 * f * r, 2.6, 0, "basse"); note(6, "contrebasse", q, 0.66 * f * r, 1.7, 0, "basse"); vif > 1 && k & 1 && note(7, "contrebasse", b, 0.46 * f * r, 0.9, 0, "basse"); } },
          /* les bulles qui éclatent : trois petits tambours de bois creux, du grave vers l'aigu, encore et encore (3 + 3 + 2) ; une bulle ronde, qui glisse vers le haut, une mesure sur deux */
          rythme = (f, plein = 1) => bat(note, plein > 1 ? { 10: [-0.35, "X.....x.....x..."], 11: [0.3, k & 1 ? "..o.....x.....x." : "..o..,..x.....o."], 13: [0.05, k & 1 ? "....x.....x.o.,x" : "....x.....x....o"], "13 ronde": [0.5, k & 1 ? "...x...." : ".......o", -9] } : plein ? { 10: [-0.35, "X..x..o."], 11: [0.3, ".o..o..x"], 13: [0.05, k & 1 ? "..o..x.." : "..x..o.."], "13 ronde": [0.5, k & 1 ? "...o...." : "........", -9] } : { 10: [-0.35, "x..o..,."], 13: [0.05, "..o..o.,"] }, 0.82 * f),
          monte = (f) => bat(note, { 10: [-0.35, "o.....o.....x..."], 11: [0.3, "..o.....x....x.."], 13: [0.05, "....o.....x...XX"] }, f);
        if (s === 0) { flot(0.6, k > 1); bulles(k & 1 ? 5 : 3, 0.56, 3, k & 1 ? 0.5 : -0.1); k > 1 && basse(0.8, 0); k > 1 && rythme(0.42, 0); k === 3 && rayon(4, 0.5); }
        else if (s === 1) { flot(0.56); basse(0.92); rythme(0.46, k > 3 ? 1 : 0); chant(T1, impair ? "guitare" : "flute", impair ? 0.95 : 0.84, 0.08); reponse(0.62); k === 7 && bulles(5, 0.5, 3, 0.4); }
        else if (s === 2) { flot(0.56); basse(1); rythme(0.54); chant(T2, impair ? "flute" : "violons", 0.8, -0.05); chant(T2, "marimba", 0.4, 0.3, "reponse"); reponse(0.6, "vibra"); k === 7 && rayon(4, 0.56); }
        else if (s === 3) { flot(0.52); basse(1.06, 2); rythme(0.6, 2); chant(T3, impair ? "violons" : "flute", 0.84, 0.1); chant(T3, impair ? "flute" : "violons", 0.46, -0.2); chant(T3b, "violoncelles", 0.56, -0.25, "reponse"); k & 1 && bulles(5, 0.46, 3, 0.5); k === 6 && rayon(4, 0.5); }
        else if (s === 4) {
          /* la tortue : l'eau se calme, plus de basse ni de percussions ; la lumière descend, puis tout remonte */
          k & 1 || rayon(0, 0.44); k & 1 && rayon(2, 0.34, 6); chant(TORTUE, "violoncelles", 0.6, 0.1, "air", -12); k > 3 && flot(0.3 + 0.06 * (k - 3), k > 5); k > 3 && basse(0.7, k > 5); k === 6 && rythme(0.4, 0); k === 7 && monte(0.55); k < 6 && bulles(k & 1 ? 6 : 4, 0.4, k & 1 ? 2 : 3, k & 2 ? 0.5 : -0.2); tour && k < 7 && chant(TORTUE, "flute", 0.4, -0.2, "reponse");
        } else if (s === 5) { flot(0.58); basse(1); rythme(0.58); chant(T1, impair ? "flute" : "guitare", impair ? 0.84 : 0.98, 0.08); reponse(0.6, "vibra"); k & 1 && chant(T1, "violons", 0.36, -0.3, "reponse"); k === 7 && bulles(5, 0.5, 3, 0.4); }
        else if (s === 6) { flot(0.56); basse(1.04); rythme(0.62, 2); chant(T2, impair ? "violons" : "flute", 0.84, 0.05); chant(T2, "violoncelles", 0.42, -0.3, "reponse", -12); reponse(0.62); k === 7 && rayon(4, 0.58); }
        else if (s === 7) { flot(0.52); basse(1.08, 2); rythme(0.64, 2); chant(T3, "violons", 0.84, -0.08); chant(T3, "marimba", 0.46, 0.3, "reponse"); chant(T3b, "violoncelles", 0.56, -0.3, "reponse"); k & 1 && bulles(5, 0.48, 3, 0.5); }
        else if (s === 8) { flot(0.56); basse(1.12, 2); rythme(0.7, 2); chant(T3, "flute", 0.86, 0.12); chant(T3, "violons", 0.66, -0.15); chant(T3b, "guitare", 0.6, 0.4, "reponse"); k & 1 ? bulles(5, 0.52, 3, 0.5) : rayon(4, 0.44, 7); }
        else { flot(0.56 - 0.05 * k, k < 3); basse(0.95, k < 2); k < 3 && rythme(0.55 - 0.08 * k, k < 2); chant(FIN, "flute", 0.8, 0.1); k > 1 && bulles(k === 2 ? 3 : 1, 0.5, 3, 0.2); k === 3 && bulles(5, 0.42, 3, -0.2); }
      },
    };
  })());
});
