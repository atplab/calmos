/* Matchalot, lagon (généré, sources dans games/matchalot/mondes/lagon/) */
MCL.mondes.lagon = function (self) {
/* Place de chaque dessin dans img/pieces.webp : [x, y, largeur, hauteur]. Une case = 180 px. Fait par outils/monter.js. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaAtlas = v; })(typeof self !== 'undefined' ? self : this, { case: 180, d: {"rame":[0,0,832,832],"conque":[834,0,416,416],"nautile":[1252,0,416,416],"peigne":[0,834,416,416],"dauh":[418,834,208,208],"dauv":[628,834,208,208],"tor":[838,834,208,208],"glo":[1048,834,208,208],"per":[1258,834,208,208],"sfanion":[1468,834,208,208],"soeuf":[0,1252,208,208],"seclos":[210,1252,208,208],"caneton":[420,1252,208,208],"s":[630,1252,208,208],"c":[840,1252,208,208],"t":[1050,1252,208,208],"p":[1260,1252,208,208],"a":[1470,1252,208,208],"bouteille":[0,1462,208,208],"algue":[210,1462,208,208],"icnacre":[420,1462,208,208],"nacre1":[630,1462,208,208],"nacre2":[840,1462,208,208],"huitre2":[1050,1462,208,208],"huitre1":[1260,1462,208,208],"tortue":[1470,1462,208,208],"sable":[0,1672,208,208],"ancre":[210,1672,208,208],"cor00":[420,1672,208,208],"cor01":[630,1672,208,208],"cor02":[840,1672,208,208],"cor10":[1050,1672,208,208],"cor11":[1260,1672,208,208],"cor12":[1470,1672,208,208],"cor20":[0,1882,208,208],"cor21":[210,1882,208,208],"cor22":[420,1882,208,208],"cor03":[630,1882,208,208],"cor13":[840,1882,208,208],"cor23":[1050,1882,208,208],"nacre3":[1260,1882,208,208],"poulpe":[1470,1882,208,208],"crabe":[0,2092,208,208],"dauseul":[210,2092,260,170]} });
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
/* LE LAGON, monde 1 de la première plongée : niveaux 1 à 17. Les 10 premiers défis gardés par Naka le 26 déc. 2026 (a : leur ancien numéro), et 7 nouveaux, gardés le 27 déc. (« Oui les 42 »).
   Aucun geste nouveau : chaque retour change une chose. Le 17 est la finale, en trois temps, et le soir tombe (« nuit »).
   Signes et champs : GESTES.md. Coups et parties de départ : reglages.js (écrit par les outils). lieu : le rang du décor dans lieux.js. lecons : les leçons du lagon, où l'on apprend les pièces spéciales (les autres viennent de « rappel »). */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaMonde = v; })(typeof self !== 'undefined' ? self : this, {
  cle: 'lagon', titre: 'le lagon', de: 'du lagon', premier: 1, avant: 'matchalot-lagon-v2', flotte: 'caneton', fond: 0, partition: 'monde-1-lagon.js',
  fin: { titre: 'Le lagon est fini !', mot: ['Dans la bouteille, un message :', '« Cherche la perle géante. »'] },
  musiques: {
    bulles: ['violons', 'violoncelles', 'cor', 'guitare', 'marimba', 'vibra', 'harpe', 'contrebasse', 'perc', 'flute'],
    tresors: ['guitare', 'marimba', 'harpe', 'carillon', 'contrebasse', 'perc', 'flute', 'violons', 'violoncelles', 'cor'],
    canetons: ['basson', 'pizz', 'contrebasse', 'perc', 'marimba', 'vibra', 'harpe', 'flute', 'violons', 'violoncelles', 'cor'],
  },
  niveaux: [
    { nom: 'Les bouteilles', geste: 'aligner', a: 1, lieu: 0, musique: 'bulles', buts: [{ t: 'bebe', k: 'bouteille' }],
      v: ['_6___6_', '_______', '_______', '_______', '_______', '_______', '_______', '_______'],
      h: ['__6____6__', '__________', '__________', '__________', '__________', '__________', '__________'],
      difficile: { mot: 'Cette fois, les bouteilles <b>flottent</b> : si l’une ne descend pas, elle remonte d’une case.', remonte: 1, sortes: 'sctp', suite: { v: 6, h: 6 } } },
    { nom: 'Les premières herbes', geste: 'dauphin', a: 2, lieu: 1, musique: 'tresors', nb: { v: 36, h: 36 }, buts: [{ t: 'piece', k: 'a', n: 24 }],
      v: ['._____.', '_______', '_______', '_______', '_______', '_______', '_______', '._____.'],
      h: ['.________.', '__________', '__________', '__________', '__________', '.________.'],
      difficile: { mot: 'Cette fois, des algues <b>retiennent des pièces</b> : aligne-les pour les libérer.', nb: { v: 54, h: 57 },
        wv: ['', '', ' ww ww ', ' w   w ', ' w   w ', ' ww ww ', '', ''], wh: ['', ' ww    ww ', ' w  ww  w ', ' w  ww  w ', ' ww    ww ', ''] } },
    { nom: 'Les poissons-clowns', geste: 'nacre', a: 3, lieu: 2, musique: 'bulles', buts: [{ t: 'nacre' }],
      v: ['..._...', '..___..', '._____.', '_______', '_______', '_______', '._____.', '..___..', '..._...'],
      nv: ['.......', '..111..', '.11111.', '1111111', '1111111', '1111111', '.11111.', '..111..', '.......'],
      h: ['..._____...', '._________.', '___________', '___________', '___________', '._________.', '..._____...'],
      nh: ['...........', '..1111111..', '.111111111.', '.111111111.', '.111111111.', '..1111111..', '...........'],
      difficile: { mot: 'Cette fois, la nacre s’allume <b>un anneau après l’autre</b>, du bord vers le milieu.', nv: null, nh: null, souple: 3,
        mv: ['       ', '  111  ', ' 12221 ', '1233321', '1233321', '1233321', ' 12221 ', '  111  ', '       '],
        mh: ['           ', '  1111111  ', ' 122222221 ', ' 123333321 ', ' 122222221 ', '  1111111  ', '           '] } },
    { nom: 'Les étoiles de mer', geste: 'tortue', a: 4, lieu: 3, musique: 'tresors', nb: { v: 30, h: 32 }, buts: [{ t: 'piece', k: 't', n: 24 }],
      v: ['_.._.._', '__._.__', '_______', '_______', '_______', '_______', '_______', '_______'],
      h: ['_.._.._.._', '__.____.__', '__________', '__________', '__________', '__________', '__________'],
      difficile: { mot: 'Cette fois, le plateau commence <b>tout petit</b>. Ramasse des étoiles, et il s’agrandit !', nb: { v: 45, h: 48 },
        v: ['.......', '.......', '._____.', '._____.', '._____.', '._____.', '._____.', '.......', '.......'],
        h: ['...........', '..._____...', '..._____...', '..._____...', '..._____...', '..._____...', '...........'],
        temps: [{ n: { v: 12, h: 12 } },
          { n: { v: 15, h: 15 }, mot: 'Le plateau s’agrandit !', dons: 'dau', v: ['.......', '..._...', '_______', '_______', '_______', '_______', '_______', '..___..', '.......'], h: ['.....___...', '.._______..', '.._______..', '.._______..', '.._______..', '.._______..', '.....___...'] },
          { n: { v: 18, h: 21 }, mot: 'Encore plus grand !', dons: 'tor glo', v: ['_.._.._', '__._.__', '_______', '_______', '_______', '_______', '_______', '_______', '_.___._'], h: ['_.._.___.._', '___________', '___________', '___________', '___________', '___________', '_.._.___.._'] }] } },
    { nom: 'Les éventails', geste: 'huitre', a: 5, lieu: 4, musique: 'bulles', sortes: 'sctpa', suite: { v: 5, h: 4 }, buts: [{ t: 'huitre' }],
      v: ['..._...', '..___..', '..___..', '.O___O.', '._____.', '_O_O_O_', '_______', '_O___O_', '_______'],
      h: ['....___....', '..._____...', '..___O___..', '._________.', '__O__O__O__', '___________', '_O___O___O_'],
      difficile: { mot: 'Cette fois, la marée <b>berce les huîtres</b> un coup sur deux. Une flèche te prévient !', bercent: 2, suite: { v: 14, h: 14 },
        v: ['..._...', '..___..', '..___..', '.O__O_.', '._____.', '_O__O__', '_______', 'O__O___', '_______'],
        h: ['....___....', '..._____...', '..O___O__..', '._________.', '__O__O__O__', '___________', '_O___O___O_'] } },
    { nom: 'La tortue', geste: 'bebe', a: 6, lieu: 5, musique: 'canetons', sortes: 'sctp', suite: { v: 2, h: 4 }, buts: [{ t: 'bebe' }],
      v: ['___5___', '__5____', '._____.', '._____.', '..___..', '..___..', '..___..', '..___..'],
      h: ['____5_5____', '___________', '._________.', '.._______..', '..._____...', '....___....', '....___....'],
      difficile: { mot: 'Cette fois, du sable <b>bouche le passage</b> : aligne des pièces à côté pour l’enlever.', suite: { v: 7, h: 7 },
        v: ['___5___', '__5____', '._____.', '._____.', '._SSS_.', '._____.', '..SSS..', '..___..'],
        h: ['____5_5____', '___________', '._________.', '..SS___SS..', '..._SSS_...', '....___....', '....SSS....'] } },
    { nom: 'Les petites vagues', geste: 'nacre', lieu: 10, fete: ['reflets'], rappel: 'Trois vagues de nacre : aligne des pièces <b>sur elles</b> !', musique: 'canetons', buts: [{ t: 'nacre' }],
      v: ['___....', '____...', '____...', '_____..', '_____..', '______.', '______.', '_______', '_______'],
      nv: ['       ', ' 11    ', '1111   ', '       ', '11 11  ', '11111  ', '       ', '111 111', '1111111'],
      h: ['_____......', '______.....', '_______....', '________...', '_________..', '__________.', '___________'],
      nh: [' 11        ', '111111     ', '           ', ' 11  11    ', '111111111  ', '           ', ' 11  11  11'],
      difficile: { mot: 'Cette fois, <b>deux vagues poussent les pièces</b> d’une case à chaque coup.', kv: [[3, 1], [6, -1]], kh: [[2, 1], [5, -1]],
        nv: ['22     ', '2222   ', '2222   ', '       ', '22222  ', '222222 ', '       ', '2222222', '2222222'],
        nh: ['22222      ', '222222     ', '           ', '22222222   ', '222222222  ', '           ', '22222222222'] } },
    { nom: 'Les coquillages', geste: 'globe', a: 7, lieu: 6, musique: 'tresors', nb: { v: 24, h: 30 }, buts: [{ t: 'piece', k: 's', n: 24 }],
      v: ['_______', '_______', '_______', '__...__', '__...__', '__...__', '_______', '_______', '_______'],
      h: ['___________', '___________', '____...____', '____...____', '____...____', '___________', '___________'],
      difficile: { mot: 'Cette fois, les pièces <b>tournent autour du trou</b>, d’une case à chaque coup.', autour: { v: [1, 2], h: [3, 1] }, nb: { v: 54, h: 60 } } },
    { nom: 'La vieille ancre', geste: 'objet', a: 8, lieu: 7, musique: 'bulles', buts: [{ t: 'objet', k: 'ancre' }],
      v: ['_______', '_______', '_______', 'S_____S', 'SSSSSSS', 'SSSSSSS', 'SSSSSSS', '.SSSSS.'],
      cv: ['.......', '.......', '.......', '.......', '..111..', '..111..', '.11111.', '.11111.'], ov: [3.46, 7.95, 4.4],
      h: ['___________', '___________', 'S_________S', 'SS_SSSSS_SS', 'SSSSSSSSSSS', 'SSSSSSSSSSS', '.SSSSSSSSS.'],
      ch: ['...........', '...........', '...........', '....111....', '....111....', '..1111111..', '...11111...'], oh: [5.46, 6.95, 4.4],
      difficile: { mot: 'L’ancre est sauvée. Cette fois, <b>trois coquilles</b> dorment sous le sable !', geste: 'tresor', mots: ['coquille cachée', 'coquilles cachées'], texte: '3 coquilles cachées', fini: 'toutes trouvées', buts: [{ t: 'tresor' }], ov: null, oh: null,
        v: ['_______', '_______', '_______', 'SSSSSSS', 'SSSSSSS', 'SSSSSSS', 'SSSSSSS', '.SSSSS.'], cv: ['', '', '', '', '11     ', '11   22', '  33 22', '  33   '],
        h: ['___________', '___________', 'SS_______SS', 'SSSSSSSSSSS', 'SSSSSSSSSSS', 'SSSSSSSSSSS', '.SSSSSSSSS.'], ch: ['', '', '11         ', '11       22', '         22', '    33     ', '    33     '],
        objets: { v: [['conque', 1, 6, 1.9], ['nautile', 6, 7, 1.9], ['peigne', 3, 8, 1.9]], h: [['conque', 1, 4, 1.9], ['nautile', 10, 5, 1.9], ['peigne', 5, 7, 1.9]] } } },
    { nom: 'Les bouteilles en escalier', geste: 'bebe', lieu: 11, rappel: 'Elles partent de trois marches : aligne des pièces <b>sous chacune</b> !', musique: 'bulles', sortes: 'sctp', suite: { v: 2, h: 2 }, buts: [{ t: 'bebe', k: 'bouteille' }],
      v: ['6_.....', '__.....', '__6_...', '____...', '____6_6', '_______', '_______', '_______', '_______'],
      h: ['_6_6.......', '____.......', '____6__....', '_______....', '_______6__6', '___________', '___________'],
      difficile: { mot: 'Cette fois, <b>le courant pousse les bouteilles</b> de côté. Suis leurs flèches !', derive: 1, suite: { v: 10, h: 9 },
        v: ['6_6_...', '____...', '_____..', '_____..', '______.', '______.', '_______', '_______', '_______'],
        h: ['_6_6_......', '______.....', '_______....', '________...', '_________..', '__________.', '___________'] } },
    { nom: 'Le jardin de corail', geste: 'corail', a: 9, lieu: 8, musique: 'tresors', sortes: 'sctp', buts: [{ t: 'corail' }],
      v: ['_______', '_C___C_', '___C___', '_______', '_CDG_C_', '___C___', '_______', '_C___C_', 'C_____C'],
      h: ['___________', '___C___C___', '_C___C___C_', '_.___.___._', '_C__DG___C_', '___C_C_C___', 'C__.___.__C'],
      difficile: { mot: 'Cette fois, les coraux poussent <b>en trois fois</b>.', fois: 3,
        v: ['_______', '_C___C_', '___C___', '_______', '_C___C_', '_______', '_C_C_C_', '_______', 'C__C__C'],
        h: ['___________', '___C___C___', '_C_______C_', '_.___.___._', '_C_______C_', '___C_C_C___', 'C__.___.__C'] } },
    { nom: 'Les huîtres voisines', geste: 'huitre', lieu: 12, rappel: 'Elles vivent par deux : un alignement bien placé en touche <b>deux à la fois</b> !', musique: 'canetons', sortes: 'sctp', suite: { v: 12, h: 11 }, cercle: 1, buts: [{ t: 'huitre' }],
      v: ['_______', '_OO____', '_______', '._____.', '._OO__.', '._____.', '_______', '____OO_', '_______'],
      h: ['___________', '_OO_____OO_', '.._______..', '..__OO___..', '.._______..', '_OO_____OO_', '___________'],
      difficile: { mot: 'Cette fois, une huître entrouverte <b>se referme</b> si tu l’oublies trop longtemps.', referme: 4, suite: { v: 20, h: 18 } } },
    { nom: 'La course des tortues', geste: 'bebe', lieu: 13, rappel: 'Deux couloirs, deux tortues : aligne des pièces <b>sous elles</b> !', musique: 'bulles', sortes: 'sctp', suite: { v: 3, h: 4 }, buts: [{ t: 'bebe' }],
      v: ['_5_._5_', '___.___', '___.___', '___.___', '___.___', '_______', '_______', '._____.', '..___..'],
      h: ['__5_..._5__', '____...____', '____...____', '____...____', '___________', '___________', '.._______..'],
      difficile: { mot: 'Cette fois, les sorties sont <b>dans les coins</b>. En bas, les tortues vont du côté où tu joues.', choix: 1, sorties: { v: [0, 1, 5, 6], h: [0, 1, 2, 8, 9, 10] }, suite: { v: 6, h: 7 },
        v: ['_5_._5_', '___.___', '___.___', '___.___', '_______', '_______', '_______', '_______'],
        h: ['__5_..._5__', '____...____', '____...____', '____...____', '___________', '___________', '___________'] } },
    { nom: 'La rame oubliée', geste: 'objet', lieu: 14, texte: '1 rame à dégager', rappel: 'Une rame dort <b>sur le côté</b> : aligne des pièces tout près du sable !', musique: 'tresors', buts: [{ t: 'objet', k: 'rame' }],
      v: ['.______', 'SS_____', 'SSS____', 'SSS____', 'SSS____', 'SSS____', 'SSS____', 'SSS____', 'SSS___.'],
      cv: ['.......', '11.....', '11.....', '11.....', '11.....', '111....', '111....', '111....', '111....'], ov: [1.36, 8.95, 7.9],
      h: ['.__________', 'SS_________', 'SSS________', 'SSS________', 'SSSS_______', 'SSSS_______', 'SSS_______.'],
      ch: ['...........', '11.........', '11.........', '11.........', '111........', '111........', '111........'], oh: [1.3, 6.95, 5.9],
      difficile: { mot: 'Cette fois, <b>le sable revient</b> si tu l’oublies deux coups de suite.', coule: 2,
        v: ['.______', 'SSS____', 'SSSS___', 'SSSS___', 'SSSS___', 'SSSS___', 'SSSS___', 'SSSS___', 'SSSS__.'],
        h: ['.__________', 'SSS________', 'SSSS_______', 'SSSS_______', 'SSSSS______', 'SSSSS______', 'SSSS______.'] } },
    { nom: 'Le corail en couronne', geste: 'corail', lieu: 15, rappel: 'Une couronne de coraux : fais <b>le tour</b>, chacun pousse en deux fois !', musique: 'canetons', sortes: 'sctp', buts: [{ t: 'corail' }],
      v: ['._____.', '_C___C_', '___C___', '_C_._C_', '___.___', '_C_._C_', '___C___', '_C___C_', '._____.'],
      h: ['._________.', '_C__C_C__C_', '___________', '_C__...__C_', '___C___C___', '_C__C_C__C_', '._________.'],
      difficile: { mot: 'Cette fois, dès qu’une couronne a fleuri, <b>une autre pousse</b>.',
        v: ['._____.', '_______', '___C___', '_C___C_', '_______', '_C___C_', '___C___', '_______', '._____.'],
        h: ['._________.', '____C_C____', '__C_____C__', '____...____', '__C_____C__', '____C_C____', '._________.'],
        temps: [{ n: { v: 6, h: 8 } }, { n: { v: 6, h: 8 }, mot: 'Une deuxième couronne !', dons: 'dau', pv: ['', 'C     C', '', '', 'C     C', '', '', 'C     C', ''], ph: ['  C     C  ', 'C         C', '', '', '', 'C         C', '  C     C  '] }, { n: { v: 4, h: 2 }, mot: 'Les derniers coraux !', dons: 'tor', pv: ['   C   ', '', '', '', '  C C  ', '', '', '', '   C   '], ph: ['', '', '', '   C   C   ', '', '', ''] }] } },
    { nom: 'La nacre du soir', geste: 'nacre', lieu: 16, fete: ['reflets'], rappel: 'Au milieu, la nacre est <b>plus épaisse</b> : passe deux fois !', musique: 'tresors', buts: [{ t: 'nacre' }],
      v: ['_______', '_______', '_______', '_______', '._____.', '._____.', '..___..', '..___..', '._____.'],
      nv: ['       ', ' 11111 ', ' 12221 ', ' 12221 ', ' 12221 ', ' 12221 ', '  222  ', '       ', '       '],
      h: ['___________', '___________', '._________.', '._________.', '..._____...', '....___....', '..._____...'],
      nh: ['           ', ' 111111111 ', '  1222221  ', '  1222221  ', '   12221   ', '    111    ', '           '],
      difficile: { mot: 'Cette fois, la nacre du milieu a <b>trois couches</b>.',
        nv: ['       ', ' 11111 ', ' 23332 ', ' 23332 ', ' 23332 ', ' 23332 ', '  232  ', '  222  ', '       '],
        nh: ['           ', ' 111111111 ', '  1223221  ', '  1233321  ', '   23332   ', '    222    ', '           '] } },
    { nom: 'Le soir', geste: 'bebe', a: 10, lieu: 9, nuit: 1, musique: 'canetons', texte: '8 canetons à ramener', buts: [{ t: 'bebe' }],
      v: ['.......', '..1_1..', '._____.', '._____.', '._____.', '._____.', '._____.', '..___..', '.......'],
      h: ['..._____...', '..._1_1_...', '..._____...', '..._____...', '..._____...', '....___....', '...........'],
      temps: [{ n: 2 },
        { n: 3, mot: 'Le plateau s’agrandit !', dons: 'dau tor', v: ['.......', '._____.', '_______', '_______', '_______', '_______', '_______', '._____.', '..___..'], pv: ['       ', ' 1 1 1 '],
          h: ['.._______..', '.._______..', '.._______..', '.._______..', '.._______..', '..._____...', '....___....'], ph: ['   1 1 1   '] },
        { n: 3, mot: 'La lune se lève !', dons: 'glo dau', v: ['..___..', '._____.', '_______', '_______', '_______', '_______', '_______', '_______', '._____.'], pv: ['  1 1  ', ' 1     '],
          h: ['._________.', '___________', '___________', '___________', '___________', '._________.', '.._______..'], ph: [' 1   1   1 '] }],
      difficile: { mot: 'Cette fois, les canetons amènent leurs amis : <b>des poulpes et des crabes</b> !', mots: ['petit à ramener', 'petits à ramener'], texte: '12 petits à ramener', fini: 'tous ramenés',
        temps: [{ n: 2 },
          { n: 3, mot: 'Les poulpes arrivent !', dons: 'dau tor', v: ['.......', '._____.', '_______', '_______', '_______', '_______', '_______', '._____.', '..___..'], pv: ['       ', ' 2 2 2 '],
            h: ['.._______..', '.._______..', '.._______..', '.._______..', '.._______..', '..._____...', '....___....'], ph: ['   2 2 2   '] },
          { n: 3, mot: 'Voilà les petits crabes !', dons: 'glo dau', v: ['..___..', '._____.', '_______', '_______', '_______', '_______', '_______', '_______', '._____.'], pv: ['  3 3  ', '   3   '],
            h: ['._________.', '___________', '___________', '___________', '___________', '._________.', '.._______..'], ph: ['   3 3 3   '] },
          { n: 4, mot: 'Le jour se lève !', dons: 'tor glo', pv: ['  1 2  ', ' 3   1 '], ph: ['  1 2 3 1  '] }] } },
  ],
  lecons({ J, st, SPE, lecon, trouver, va, fait, parti, joues, debut, descendu, ou, des, cases, cadran, calme, coup, pt, AIDES, note, bouge, num }) {
      // une pièce spéciale : la fabriquer, puis s'en servir. Si elle est faite plus tard, une petite aide montre comment la lancer.
      const speciale = (n, quoi, faire, lancer, joue, geste) => { let dit = 0; const s = SPE[quoi], su = () => { if (J.vu[joue] && !st.get('su:' + s, 0)) st.set('su:' + s, 1); return !!st.get('su:' + s, 0); }, prete = () => calme() && trouver(J.partie, s) >= 0, cible = geste || (() => { const i = trouver(J.partie, s); return i < 0 || J.bloque ? null : pt(i); }), but = geste ? { trajet: cible } : { cible };
        lecon(n, { etapes: [{ t: faire, avant: debut, trajet: va(quoi), jusqua: ou(fait('nait_' + s), parti(quoi)) }, Object.assign({ t: lancer, avant() { debut(); dit = 1; }, saute: () => trouver(J.partie, s) < 0, jusqua: ou(des(() => (su(), J.vu[joue])), des(() => trouver(J.partie, s) < 0), joues(3)) }, but)],
          aides: [Object.assign({ id: s, si: () => !su() && !dit && prete() && !J.fin && !J.pause, t: lancer }, but)] }); };

      lecon(num('Les bouteilles'), { etapes: [
        { t: 'Glisse cette pièce : <b>3 pareilles</b> à la file, et elles partent !', avant: debut, trajet: va('aligner'), jusqua: joues(1) },
        { t: 'Ton but : les <b>bouteilles</b>. Aligne des pièces <b>sous elles</b>, elles descendent !', avant() { debut(); note(); }, trajet: va('bebe'), halo: () => cases(o => o && o.t === 'b'), jusqua: ou(descendu, joues(3)) },
        { t: 'Ce cadran compte les <b>coups qui restent</b>. Prends ton temps !', halo: () => [cadran()] }], fin: 'Amène les deux bouteilles <b>jusqu’au sable</b> !' });
      speciale(num('Les premières herbes'), 'dauphin', '<b>4 à la file</b>, et un dauphin arrive !', () => { const o = J.partie.p[trouver(J.partie, 'dau')]; return `Touche-le <b>deux fois</b> : il file et vide toute la ${o && o.d === 'v' ? 'colonne' : 'rangée'}.`; }, 'dauphin');
      lecon(num('Les poissons-clowns'), { etapes: [{ t: 'Aligne des pièces <b>sur la nacre</b> : elle s’en va !', avant: debut, trajet: va('nacre'), jusqua: ou(fait('nacre'), parti('nacre')) }], fin: 'Nettoie <b>toutes</b> les cases nacrées !' });
      speciale(num('Les étoiles de mer'), 'tortue', '<b>4 en carré</b>, et une tortue arrive !', 'Touche-la <b>deux fois</b> : elle nage vers une pièce utile à ton but.', 'tortue');
      lecon(num('Les éventails'), { etapes: [
        { t: 'Aligne des pièces <b>à côté</b> d’une huître : elle s’entrouvre !', avant: debut, trajet: va('huitre'), jusqua: ou(fait('obstacle'), parti('huitre')) },
        { t: 'Encore une fois à côté, et elle donne sa <b>perle</b> !', avant: debut, trajet: va('ouvrir'), halo: () => cases(o => o && o.t === 'o' && o.n === 1), saute: () => J.vu.obstacle >= 2, jusqua: ou(fait('obstacle', 2), joues(3)) }] });
      lecon(num('La tortue'), { etapes: [{ t: 'Aligne des pièces <b>sous</b> le bébé tortue : il descend !', avant() { debut(); note(); }, trajet: va('bebe'), halo: () => cases(o => o && o.t === 'b'), jusqua: ou(descendu, joues(3)) }], fin: 'Amène-les tous les deux <b>jusqu’en bas</b> !' });
      speciale(num('Les coquillages'), 'globe', '<b>5 en L ou en T</b>, et un poisson-globe arrive !', 'Touche-le <b>deux fois</b> : il gonfle et vide tout autour de lui.', 'globe');
      lecon(num('La vieille ancre'), { etapes: [{ t: 'L’<b>ancre</b> est sous le sable ! Aligne des pièces <b>à côté</b> pour la dégager.', avant: debut, trajet: va('objet'), halo: () => cases((o, i) => o && o.t === 'o' && J.partie.cache[i]), jusqua: ou(des(() => J.partie.buts[0].reste < J.partie.buts[0].n), joues(3)) }], fin: 'Dégage <b>toute l’ancre</b> : le reste du sable peut rester !', aides: AIDES() });
      lecon(num('Le jardin de corail'), { etapes: [
        { t: 'Aligne des pièces <b>à côté</b> d’un petit corail : il pousse !', avant: debut, trajet: va('corail'), halo: () => cases(o => o && o.t === 'o'), jusqua: ou(fait('obstacle'), parti('corail')) },
        { t: 'Encore une fois à côté, et il <b>fleurit</b> !', avant: debut, trajet: va('ouvrir'), halo: () => cases(o => o && o.t === 'o' && o.n === 1), saute: () => J.vu.obstacle >= 2, jusqua: ou(fait('obstacle', 2), joues(3)) }], fin: 'Fais fleurir <b>tout le jardin</b> !', aides: AIDES() });
      lecon(num('Le soir'), { etapes: [
        { t: 'S’il ne descend pas, le <b>caneton</b> mange la pièce à sa droite.', avant() { note(); }, halo: () => cases(o => o && o.t === 'b') },
        { t: 'Aligne des pièces <b>sous lui</b> pour le faire descendre !', saute: () => bouge(), avant() { debut(); note(); }, trajet: va('bebe'), jusqua: ou(descendu, joues(3)) }], fin: 'Amène-les tous <b>jusqu’en bas</b> !', aides: AIDES() });
  },
});
/* Coups (normal), dur (difficile) et parties de départ des leçons. Écrit par outils/coups.js et outils/graines.js : ne pas changer à la main. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaReglages = v; })(typeof self !== 'undefined' ? self : this, {
  l1: {"coups":{"v":23,"h":21},"dur":{"v":16,"h":15},"graines":{"v":2,"h":1}},
  l3: {"coups":{"v":28,"h":25},"dur":{"v":21,"h":19},"graines":{"v":1,"h":1}},
  l5: {"coups":{"v":17,"h":20},"dur":{"v":13,"h":15},"graines":{"v":1,"h":1}},
  l7: {"coups":{"v":22,"h":25},"dur":{"v":18,"h":20},"graines":{"v":1,"h":1}},
  l9: {"coups":{"v":21,"h":22},"dur":{"v":16,"h":18},"graines":{"v":3,"h":1}},
  l11: {"coups":{"v":16,"h":24},"dur":{"v":12,"h":17},"graines":{"v":2,"h":1}},
  l13: {"coups":{"v":26,"h":30},"dur":{"v":22,"h":25},"graines":{"v":1,"h":1}},
  l15: {"coups":{"v":18,"h":22},"dur":{"v":13,"h":16},"graines":{"v":1,"h":1}},
  l17: {"coups":{"v":36,"h":36},"dur":{"v":30,"h":30},"graines":{"v":1,"h":3}},
  l2: {"coups":{"v":25,"h":29},"dur":{"v":20,"h":23},"graines":{"v":1,"h":6}},
  l4: {"coups":{"v":25,"h":26},"dur":{"v":20,"h":20},"graines":{"v":3,"h":1}},
  l6: {"coups":{"v":21,"h":26},"dur":{"v":16,"h":21},"graines":{"v":1,"h":1}},
  l8: {"coups":{"v":23,"h":25},"dur":{"v":18,"h":20},"graines":{"v":12,"h":141}},
  l10: {"coups":{"v":22,"h":21},"dur":{"v":17,"h":16},"graines":{"v":1,"h":1}},
  l12: {"coups":{"v":18,"h":23},"dur":{"v":14,"h":19},"graines":{"v":1,"h":1}},
  l14: {"coups":{"v":20,"h":22},"dur":{"v":16,"h":18},"graines":{"v":3,"h":19}},
  l16: {"coups":{"v":21,"h":22},"dur":{"v":17,"h":18},"graines":{"v":1,"h":2}},
  l1d: {"dur":{"v":37,"h":34}},
  l2d: {"dur":{"v":40,"h":44}},
  l3d: {"dur":{"v":33,"h":31}},
  l4d: {"dur":{"v":38,"h":39}},
  l5d: {"dur":{"v":26,"h":30}},
  l6d: {"dur":{"v":36,"h":38}},
  l7d: {"dur":{"v":30,"h":32}},
  l8d: {"dur":{"v":35,"h":37}},
  l9d: {"dur":{"v":28,"h":29}},
  l10d: {"dur":{"v":36,"h":34}},
  l11d: {"dur":{"v":27,"h":33}},
  l12d: {"dur":{"v":28,"h":34}},
  l13d: {"dur":{"v":38,"h":39}},
  l14d: {"dur":{"v":29,"h":30}},
  l15d: {"dur":{"v":29,"h":40}},
  l16d: {"dur":{"v":35,"h":32}},
  l17d: {"dur":{"v":59,"h":53}}
});
/* Les dix-sept lieux du lagon : le même lagon, un peu plus loin à chaque niveau, et le jour qui avance doucement. Les dix premiers datent du 25 déc. ; les sept derniers (27 déc.) vont aux niveaux 7, 10, 12, 13, 14, 15 et 16.
   sorties = les places de ceux qu'on sauve [x, y, largeur].
   v = téléphone (412 × 890), h = écran large (1152 × 610). d = ce qui est posé : [outil, x, y, …] ; p = poissons [espèce, x, y, largeur, nage, vers la gauche]. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./peintre.js')); else racine.Lieux = f(racine.Peintre); })(typeof self !== 'undefined' ? self : this, function (P) {
  const { mix, lerp } = P, ROSE = { c: '#f58a9a' }, ORANGE = { c: '#f7a25c', bout: '#fff0cf' }, MAUVE = { c: '#a48cf0', bout: '#efe6ff' }, BLANC = { c: '#f2dccb', bout: '#ffffff' }, PRUNE = { c: '#b77ad6' }, CREME = { c: '#f2b8a0', bout: '#fff6e6' }, MENTHE = { c: '#7fd6bd', bout: '#f6cdf2' }, VERT = { c: '#a9d98c' }, MIEL = { c: '#f2c36a', type: 'etoile' }, ROUGE = { c: '#e0566a' }, SAFRAN = { c: '#ffe0a8', raie: '#d98a4a' }, m = (...o) => Object.assign({}, ...o);
  const L = [
    { id: 'bouteille', nom: 'La bouteille', sol: [.72, 0],
      v: { r: [[[[-14, 640, 78, 64], [58, 664, 44, 36]], 690, 1]], d: [['herbe', 118, 690, { h: 62, n: 9 }], ['corail', 372, 684, 64, ROSE], ['boule', 326, 690, 20, 17, MIEL], ['bouteille', 176, 818, 170], ['etoile', 316, 800, 23, { s: 2 }], ['coque', 366, 838, 19, { rot: .25 }], ['galets', 52, 800, 3, 26, { r0: 5, r1: 9 }], ['coque', 40, 868, 15, m(SAFRAN, { rot: -.3 })], ['galets', 286, 874, 3, 30, { s: 4, r0: 4, r1: 8 }]], b: [[250, 84, 9, 30, 15]], p: [['zn_papillon', 300, 640, 44, 'va'], ['zn_chirurgien', 120, 560, 46, 'va', 1]] },
      h: { r: [[[[-10, 400, 128, 104], [118, 440, 72, 52]], 474, 1]], d: [['herbe', 214, 474, { h: 88, n: 11, larg: 38 }], ['corail', 1088, 466, 104, ROSE], ['boule', 1010, 474, 34, 29, MIEL], ['bouteille', 800, 520, 210], ['etoile', 990, 556, 32, { s: 2 }], ['coque', 1080, 560, 28, { rot: .25 }], ['galets', 70, 530, 5, 50], ['coque', 148, 578, 22, m(SAFRAN, { rot: -.3 })], ['galets', 690, 592, 4, 50, { s: 4 }]], b: [[720, 120, 12, 70, 22]], p: [['zn_papillon', 1000, 330, 66, 'va'], ['zn_chirurgien', 90, 230, 70, 'va', 1]] } },
    { id: 'herbes', nom: 'Les premières herbes', sol: [.34, 0],
      v: { r: [[[[420, 650, 70, 50], [356, 672, 40, 28]], 694, 2]], d: [['herbe', 60, 684, { h: 78, n: 13, larg: 50, s: 2 }], ['herbe', 176, 676, { h: 56, n: 9, larg: 34, s: 3 }], ['herbe', 268, 692, { h: 70, n: 11, larg: 40, s: 4 }], ['herbe', 92, 838, { h: 100, n: 17, l: 6.5, larg: 60, s: 5 }], ['herbe', 338, 846, { h: 94, n: 15, l: 6.5, larg: 56, s: 6 }], ['coque', 210, 858, 18, { rot: -.2 }], ['herbe', 20, 888, { h: 88, n: 12, l: 7, larg: 44, s: 7 }], ['galets', 268, 874, 3, 22, { r0: 5, r1: 9 }], ['dollar', 160, 872, 13], ['herbe', 402, 930, { h: 150, n: 15, l: 10, larg: 66, s: 12, vent: -.25 }]], b: [[130, 82, 8, 28, 15]], p: [['zv_hippo', 250, 794, 82, 'flotte'], ['zv_hippo', 130, 610, 54, 'flotte', 1], ['zn_papillon', 260, 520, 42, 'va', 1]] },
      h: { r: [[[[1140, 416, 100, 80], [1040, 446, 60, 42]], 478, 2]], d: [['herbe', 50, 470, { h: 130, n: 17, larg: 76, l: 7, s: 2 }], ['herbe', 156, 486, { h: 104, n: 13, larg: 56, l: 6.5, s: 3 }], ['herbe', 690, 470, { h: 74, n: 10, larg: 42, s: 4 }], ['herbe', 920, 476, { h: 110, n: 14, larg: 60, l: 6.5, s: 8 }], ['herbe', 780, 540, { h: 110, n: 15, l: 8, larg: 64, s: 5 }], ['herbe', 1060, 566, { h: 124, n: 16, l: 8, larg: 70, s: 6 }], ['coque', 900, 572, 27, { rot: -.2 }], ['herbe', 26, 598, { h: 140, n: 15, l: 9, larg: 70, s: 7 }], ['galets', 660, 580, 4, 44], ['dollar', 150, 572, 21], ['herbe', 1130, 650, { h: 210, n: 17, l: 13, larg: 100, s: 12, vent: -.25 }]], b: [[300, 110, 12, 70, 22]], p: [['zv_hippo', 960, 400, 130, 'flotte', 1], ['zv_hippo', 110, 350, 100, 'flotte'], ['zn_papillon', 1030, 220, 62, 'va', 1]] } },
    { id: 'clowns', nom: 'Les poissons-clowns', sol: [.55, 0],
      v: { r: [[[[430, 600, 80, 100], [352, 662, 50, 40]], 698, 3], [[[44, 836, 74, 40], [126, 850, 48, 26]], 872, 13], [[[424, 30, 92, 74], [346, -6, 60, 44]], 0, 33, 1]], d: [['corail', 344, 26, 50, m(MAUVE, { sol: false, pen: 3.3 })], ['eventail', 384, 80, 50, m(CREME, { pen: 3.6 })], ['anemone', 376, 634, 58, { sol: false }], ['herbe', 40, 684, { h: 56, n: 9 }], ['corail', 118, 690, 58, MAUVE], ['anemone', 58, 806, 70, { sol: false, s: 2 }], ['anemone', 134, 834, 46, m(MENTHE, { sol: false, s: 3 })], ['corail', 356, 852, 78, ORANGE], ['boule', 290, 862, 24, 21, VERT], ['etoile', 214, 868, 17, ROUGE]], b: [[300, 90, 8, 28, 14]], p: [['zv_clown', 186, 788, 54, 'flotte'], ['zv_clown', 112, 764, 38, 'flotte', 1], ['zn_papillon', 240, 640, 42, 'va'], ['zv_ange', 280, 500, 50, 'va', 1]] },
      h: { r: [[[[1130, 372, 110, 124], [1020, 440, 70, 48]], 482, 3], [[[846, 522, 100, 46], [946, 540, 60, 27]], 562, 13], [[[0, 440, 92, 60]], 486, 23], [[[1150, 20, 150, 96], [1010, -14, 92, 60]], 0, 33, 1]], d: [['corail', 1000, 34, 76, m(MAUVE, { sol: false, pen: 3.3 })], ['eventail', 1080, 92, 82, m(CREME, { pen: 3.6 })], ['anemone', 1060, 418, 84, { sol: false }], ['corail', 962, 474, 78, MAUVE], ['anemone', 822, 488, 88, { sol: false, s: 2 }], ['anemone', 936, 522, 58, m(MENTHE, { sol: false, s: 3 })], ['corail', 1086, 572, 104, ORANGE], ['boule', 724, 560, 40, 34, VERT], ['etoile', 806, 588, 24, ROUGE], ['anemone', 40, 396, 80, { sol: false, s: 5 }], ['herbe', 150, 482, { h: 86, n: 11, larg: 40 }], ['boule', 170, 572, 40, 34, MIEL], ['corail', 60, 580, 84, ROSE]], b: [[620, 130, 12, 70, 22]], p: [['zv_clown', 910, 462, 74, 'flotte'], ['zv_clown', 742, 494, 54, 'flotte', 1], ['zv_clown', 120, 390, 56, 'flotte'], ['zn_papillon', 1000, 300, 60, 'va'], ['zv_ange', 130, 230, 66, 'va', 1]] } },
    { id: 'etoiles', nom: 'Les étoiles de mer', sol: [.3, 0],
      v: { r: [[[[-20, 660, 66, 40]], 692, 4]], d: [['herbe', 330, 684, { h: 54, n: 8 }], ['boule', 386, 692, 26, 22, m(VERT, { type: 'etoile' })], ['galets', 120, 694, 4, 30, { r0: 4, r1: 7 }], ['etoile', 74, 802, 34, { s: 2 }], ['etoile', 206, 830, 27, m(ROUGE, { rot: .9 })], ['etoile', 338, 806, 31, { c: '#8f7be0', rot: .1 }], ['etoile', 128, 866, 20, { c: '#f7c65a', rot: 1.2 }], ['etoile', 288, 868, 22, { c: '#f08a9a', rot: .5 }], ['etoile', 382, 862, 16, { rot: .8 }], ['coque', 26, 866, 14, SAFRAN]], b: [[90, 88, 9, 30, 14]], p: [['zn_braie', 210, 640, 92, 'va'], ['zv_ange', 300, 510, 46, 'va', 1]] },
      h: { r: [[[[-10, 430, 108, 66]], 480, 4]], d: [['herbe', 1090, 472, { h: 90, n: 11, larg: 42 }], ['boule', 1010, 482, 42, 35, m(VERT, { type: 'etoile' })], ['galets', 700, 478, 5, 50], ['etoile', 740, 530, 46, { s: 2 }], ['etoile', 880, 562, 38, m(ROUGE, { rot: .9 })], ['etoile', 1030, 540, 44, { c: '#8f7be0', rot: .1 }], ['etoile', 660, 582, 26, { c: '#f7c65a', rot: 1.2 }], ['etoile', 96, 534, 40, { c: '#f08a9a', rot: .5 }], ['etoile', 176, 580, 28, { rot: .8 }], ['etoile', 1110, 588, 26, { c: '#f7c65a', rot: .4 }], ['coque', 30, 584, 22, SAFRAN]], b: [[240, 130, 12, 70, 22]], p: [['zn_braie', 960, 290, 150, 'va'], ['zv_ange', 110, 280, 70, 'va', 1]] } },
    { id: 'eventails', nom: 'Les grands éventails', sol: [.7, 0],
      v: { r: [[[[-40, 40, 86, 150], [-34, 230, 74, 170], [-40, 400, 88, 160], [-10, 570, 74, 118], [44, 660, 50, 46]], 694, 5], [[[218, 684, 46, 44], [234, 752, 52, 66], [258, 838, 60, 78]], 0, 25, 852], [[[404, 850, 58, 120], [352, 900, 40, 60]], 0, 15, 850]], d: [['eventail', 30, 34, 62, m(BLANC, { pen: 1.15 })], ['eventail', 22, 250, 60, m(PRUNE, { pen: 1.1 })], ['eventail', 46, 566, 66, m(CREME, { pen: .8 })], ['corail', 400, 742, 66, m(ORANGE, { sol: false, pen: -.15 })], ['eventail', 364, 854, 54, m(BLANC, { pen: -.7 })], ['eventail', 60, 850, 88, m(PRUNE, { sol: true, s: 4 })], ['eventail', 130, 872, 58, m(ROSE, { bout: '#ffe3d6', sol: true, s: 5 })], ['corail', 226, 648, 46, m(ROSE, { sol: false, pen: .15, s: 6 })]], b: [[140, 88, 12, 40, 14], [340, 700, 7, 22, 12]], p: [['zv_ange', 250, 640, 54, 'va', 1], ['zn_gramma', 300, 800, 36, 'va'], ['zn_papillon', 200, 480, 42, 'va']] },
      h: { r: [[[[-24, 40, 114, 140], [-26, 180, 108, 150], [-10, 330, 122, 156], [96, 430, 74, 60]], 484, 5], [[[868, 448, 64, 46], [908, 510, 76, 66], [962, 580, 84, 70]], 0, 25, 545], [[[1130, 460, 104, 190], [1040, 560, 66, 90]], 0, 15, 540]], d: [['eventail', 66, 60, 92, m(BLANC, { pen: 1.1 })], ['eventail', 78, 330, 92, m(CREME, { pen: .8 })], ['corail', 1126, 294, 112, m(ORANGE, { sol: false, pen: -.15 })], ['eventail', 1056, 484, 80, m(BLANC, { pen: -.5 })], ['eventail', 710, 556, 124, m(PRUNE, { sol: true, s: 4 })], ['eventail', 796, 584, 84, m(ROSE, { bout: '#ffe3d6', sol: true, s: 5 })], ['tubes', 640, 584, 60, { s: 2 }], ['corail', 880, 412, 74, m(ROSE, { sol: false, pen: .15, s: 6 })], ['eventail', 60, 570, 96, m(PRUNE, { sol: true, s: 6 })], ['tubes', 160, 580, 64, { c: '#c48ae0', s: 3 }]], b: [[700, 110, 18, 110, 22], [990, 480, 8, 44, 18]], p: [['zv_ange', 960, 320, 84, 'va', 1], ['zn_gramma', 1000, 420, 52, 'va'], ['zn_papillon', 170, 240, 62, 'va']] } },
    { id: 'tortue', nom: 'Le passage de la tortue', sol: [.66, 0],
      v: { r: [[[[420, 662, 60, 38]], 692, 6], [[[-10, 854, 62, 34]], 880, 16]], d: [['herbe', 46, 688, { h: 66, n: 10, s: 3 }], ['herbe', 330, 690, { h: 52, n: 8, s: 4 }], ['corail', 150, 692, 48, CREME], ['herbe', 372, 858, { h: 84, n: 14, l: 6, larg: 52, s: 8 }], ['boule', 78, 872, 21, 18, ROSE], ['coque', 300, 872, 15, SAFRAN], ['galets', 176, 878, 3, 26, { r0: 4, r1: 8 }]], b: [[320, 88, 9, 32, 14]], sorties: [[120, 800, 50], [300, 806, 50], [210, 830, 50], [360, 836, 44]], p: [['zv_tortue', 206, 806, 116, 'flotte'], ['zv_tortue', 270, 610, 56, 'va', 1], ['zn_chirurgien', 130, 500, 42, 'va']], o: [[196, 860, 46]] },
      h: { r: [[[[1150, 430, 100, 64]], 480, 6], [[[-10, 552, 96, 52]], 594, 16]], d: [['herbe', 60, 476, { h: 108, n: 14, larg: 54, s: 3 }], ['herbe', 1010, 478, { h: 84, n: 11, larg: 40, s: 4 }], ['corail', 160, 480, 76, CREME], ['herbe', 1070, 570, { h: 120, n: 16, l: 8, larg: 66, s: 8 }], ['boule', 134, 582, 34, 29, ROSE], ['coque', 960, 584, 23, SAFRAN], ['galets', 690, 584, 4, 40]], b: [[850, 130, 12, 70, 22]], sorties: [[930, 520, 74], [1050, 500, 74], [990, 560, 70], [1110, 556, 66]], p: [['zv_tortue', 800, 482, 176, 'flotte'], ['zv_tortue', 1010, 270, 90, 'va', 1], ['zn_chirurgien', 120, 260, 62, 'va']], o: [[786, 566, 74]] } },
    { id: 'coquillages', nom: 'Les coquillages', sol: [.42, 0],
      v: { r: [[[[-14, 640, 60, 56], [50, 668, 38, 28]], 692, 7]], d: [['corail', 384, 690, 60, MAUVE], ['galets', 250, 692, 4, 36, { r0: 4, r1: 7 }], ['herbe', 330, 688, { h: 46, n: 7 }], ['spirale', 76, 812, 78, { s: 2 }], ['coque', 190, 800, 27, { rot: -.15 }], ['coque', 366, 806, 24, m(SAFRAN, { rot: .3 })], ['coque', 136, 858, 17, { c: '#e2d4f2', raie: '#9a80c0', rot: .3 }], ['dollar', 62, 868, 17], ['spirale', 350, 866, 50, { c: '#fbd9d0', raie: '#d07a72', rot: .22, s: 3 }], ['galets', 216, 876, 3, 24, { r0: 4, r1: 8 }]], b: [[290, 86, 8, 30, 14]], p: [['zv_bernard', 278, 836, 62, 'pose'], ['zn_coffre', 214, 640, 42, 'va'], ['zn_gramma', 130, 500, 38, 'va', 1]], o: [[272, 851, 22]] },
      h: { r: [[[[-10, 410, 100, 88], [92, 448, 62, 42]], 482, 7]], d: [['corail', 1096, 474, 98, MAUVE], ['galets', 720, 478, 5, 56], ['herbe', 1010, 476, { h: 76, n: 10, larg: 36 }], ['spirale', 724, 540, 110, { s: 2 }], ['coque', 860, 520, 38, { rot: -.15 }], ['coque', 1080, 532, 34, m(SAFRAN, { rot: .3 })], ['coque', 816, 582, 25, { c: '#e2d4f2', raie: '#9a80c0', rot: .3 }], ['dollar', 660, 590, 24], ['spirale', 1070, 588, 70, { c: '#fbd9d0', raie: '#d07a72', rot: .22, s: 3 }], ['coque', 70, 540, 34, { rot: .2 }], ['spirale', 160, 580, 70, { rot: .2, s: 5 }]], b: [[640, 130, 12, 70, 22]], p: [['zv_bernard', 960, 552, 88, 'pose'], ['zn_coffre', 985, 320, 64, 'va'], ['zn_gramma', 110, 280, 56, 'va', 1]], o: [[952, 574, 32]] } },
    { id: 'ancre', nom: 'La vieille ancre', sol: [.6, 0],
      v: { r: [[[[428, 630, 76, 70], [360, 666, 40, 30]], 694, 8]], d: [['herbe', 52, 690, { h: 60, n: 10, s: 5 }], ['tubes', 128, 692, 40, { s: 4 }], ['ancre', 116, 862, 118, { rot: .42, c: '#9fb0b8' }], ['chaine', [[159, 758], [196, 690], [206, 560], [236, 300], [262, 90], [270, -14]], 4.6], ['herbe', 42, 866, { h: 58, n: 9, s: 6 }], ['corail', 356, 850, 66, ROSE], ['etoile', 236, 836, 20, { c: '#f7c65a', rot: .6 }], ['boule', 292, 868, 23, 20, MIEL], ['coque', 206, 874, 14, { rot: .2 }]], b: [[110, 88, 9, 30, 14]], sorties: [[232, 842, 56], [298, 834, 56], [360, 848, 50]], p: [['zn_coffre', 226, 790, 44, 'va', 1], ['zn_papillon', 250, 640, 42, 'va'], ['zn_chirurgien', 130, 500, 42, 'va', 1]] },
      h: { r: [[[[1150, 390, 118, 104], [1040, 444, 66, 46]], 482, 8]], d: [['herbe', 50, 478, { h: 100, n: 13, larg: 50, s: 5 }], ['tubes', 160, 482, 66, { s: 4 }], ['ancre', 846, 566, 160, { rot: .42, c: '#9fb0b8' }], ['chaine', [[905, 424], [952, 340], [962, 220], [990, 90], [1000, -14]], 6.6], ['herbe', 716, 566, { h: 80, n: 10, larg: 36, s: 6 }], ['corail', 1080, 568, 104, ROSE], ['etoile', 650, 580, 28, { c: '#f7c65a', rot: .6 }], ['boule', 976, 584, 36, 31, MIEL], ['coque', 780, 592, 20, { rot: .2 }], ['corail', 60, 580, 80, CREME], ['etoile', 160, 580, 26, ROUGE]], b: [[270, 130, 12, 70, 22]], sorties: [[1000, 556, 80], [1072, 532, 80], [1118, 570, 72]], p: [['zn_coffre', 960, 470, 66, 'va', 1], ['zn_papillon', 1000, 290, 62, 'va'], ['zn_chirurgien', 110, 260, 62, 'va', 1]] } },
    { id: 'corail', nom: 'Le jardin de corail', sol: [.38, 0],
      v: { r: [[[[-12, 600, 70, 96], [48, 660, 44, 38]], 694, 9], [[[404, 844, 66, 40]], 876, 19], [[[-20, 24, 96, 82], [66, -10, 60, 44]], 0, 39, 1], [[[430, -4, 66, 56]], 0, 49, 1]], d: [['corail', 74, 22, 52, m(ORANGE, { sol: false, pen: 2.9 })], ['corail', 28, 88, 56, m(ROSE, { sol: false, pen: 2.8, s: 4 })], ['eventail', 392, 34, 44, m(PRUNE, { pen: 3.7 })], ['corail', 6, 522, 74, m(ORANGE, { sol: false, pen: .12 })], ['table', 350, 692, 44, 84, { c: '#f7a8c4' }], ['corail', 262, 690, 54, BLANC], ['corail', 66, 846, 96, ROSE], ['boule', 146, 860, 32, 27, VERT], ['table', 252, 864, 48, 88, { c: '#8fd0c0', s: 3 }], ['anemone', 380, 814, 54, m(MENTHE, { sol: false })], ['corail', 322, 868, 44, MAUVE], ['boule', 196, 874, 15, 13, MIEL]], b: [[300, 88, 8, 28, 14]], p: [['zn_perroquet', 210, 640, 58, 'va', 1], ['zn_gramma', 190, 796, 36, 'va'], ['zv_ange', 280, 490, 46, 'va']] },
      h: { r: [[[[-10, 360, 112, 128], [98, 440, 66, 50]], 484, 9], [[[1140, 540, 96, 56]], 590, 19], [[[-20, 20, 150, 96], [130, -14, 90, 56]], 0, 39, 1], [[[1160, 0, 130, 84]], 0, 49, 1]], d: [['corail', 150, 26, 84, m(ORANGE, { sol: false, pen: 2.95 })], ['eventail', 1082, 48, 78, m(PRUNE, { pen: 3.7 })], ['corail', 1130, 74, 76, m(ROSE, { sol: false, pen: 3.4, s: 4 })], ['corail', 26, 256, 112, m(ORANGE, { sol: false, pen: .12 })], ['table', 1050, 476, 72, 134, { c: '#f7a8c4' }], ['corail', 920, 478, 84, BLANC], ['corail', 690, 556, 132, ROSE], ['boule', 800, 566, 48, 40, VERT], ['table', 930, 576, 64, 124, { c: '#8fd0c0', s: 3 }], ['anemone', 1096, 500, 78, m(MENTHE, { sol: false })], ['corail', 1022, 588, 66, MAUVE], ['boule', 860, 592, 22, 19, MIEL], ['corail', 60, 578, 90, MAUVE], ['boule', 150, 588, 36, 30, ROSE]], b: [[620, 130, 12, 70, 22]], p: [['zn_perroquet', 1010, 280, 88, 'va', 1], ['zn_gramma', 830, 440, 52, 'va'], ['zv_ange', 150, 230, 66, 'va']] } },
    { id: 'soir', nom: 'La fin du jour', sol: [.76, 0],
      v: { r: [[[[-18, 610, 72, 88], [40, 664, 46, 34]], 694, 10], [[[430, 626, 72, 74]], 696, 20], [[[34, 846, 78, 42]], 880, 30]], d: [['herbe', 330, 690, { h: 58, n: 9, s: 9 }], ['eventail', 60, 640, 48, m(CREME, { pen: .7 })], ['corail', 40, 812, 74, m(ROSE, { sol: false })], ['corail', 352, 856, 80, ORANGE], ['boule', 284, 868, 24, 20, ROSE], ['etoile', 168, 866, 20, { s: 2 }], ['herbe', 396, 880, { h: 62, n: 9, s: 11 }], ['coque', 222, 874, 13, SAFRAN]], b: [[210, 92, 16, 58, 15], [120, 60, 9, 34, 11]], sorties: [[60, 818, 44], [108, 838, 42], [152, 818, 42], [196, 840, 42], [240, 820, 42], [284, 840, 42], [328, 820, 42], [370, 838, 42], [130, 862, 40], [260, 862, 40]], p: [['zn_napoleon', 226, 798, 96, 'va', 1], ['zn_papillon', 270, 630, 40, 'va'], ['zn_papillon', 220, 612, 32, 'va'], ['zv_tortue', 140, 480, 62, 'va']] },
      h: { r: [[[[-10, 360, 120, 126], [104, 444, 70, 46]], 484, 10], [[[1156, 400, 110, 92]], 484, 20], [[[740, 540, 112, 54]], 588, 30]], d: [['herbe', 1020, 478, { h: 90, n: 12, larg: 42, s: 9 }], ['eventail', 110, 416, 76, m(CREME, { pen: .7 })], ['corail', 740, 494, 106, m(ROSE, { sol: false })], ['corail', 1070, 566, 118, ORANGE], ['boule', 970, 580, 38, 32, ROSE], ['etoile', 900, 560, 28, { s: 2 }], ['etoile', 90, 550, 32, { c: '#8f7be0' }], ['coque', 170, 584, 24, SAFRAN]], b: [[560, 130, 20, 120, 24], [300, 90, 11, 70, 17]], sorties: [[880, 500, 58], [940, 520, 56], [1000, 498, 56], [1060, 520, 56], [1116, 500, 56], [900, 560, 54], [960, 574, 54], [1020, 558, 54], [1080, 574, 54], [1130, 560, 50]], p: [['zn_napoleon', 980, 330, 150, 'va', 1], ['zn_papillon', 900, 440, 56, 'va'], ['zn_papillon', 830, 420, 46, 'va'], ['zv_tortue', 130, 240, 96, 'va']] } },
    { id: 'vagues', nom: 'Les rides du sable', sol: [.5, 0],
      v: { r: [[[[424, 654, 70, 48], [366, 676, 38, 26]], 694, 11]], d: [['herbe', 40, 690, { h: 60, n: 9, s: 21 }], ['corail', 104, 692, 50, CREME], ['etoile', 92, 806, 24, { c: '#f7c65a', rot: .5 }], ['coque', 330, 800, 22, { rot: .2 }], ['spirale', 226, 852, 54, { s: 6 }], ['galets', 60, 872, 3, 24, { r0: 4, r1: 8 }], ['boule', 376, 868, 24, 20, MENTHE]], b: [[140, 88, 9, 30, 14]], p: [['zn_braie', 250, 640, 84, 'va', 1], ['zn_papillon', 120, 510, 42, 'va']] },
      h: { r: [[[[1146, 416, 104, 80], [1040, 450, 60, 40]], 482, 11]], d: [['herbe', 60, 478, { h: 104, n: 13, larg: 50, s: 21 }], ['corail', 170, 482, 80, CREME], ['etoile', 760, 540, 34, { c: '#f7c65a', rot: .5 }], ['coque', 1060, 530, 32, { rot: .2 }], ['spirale', 900, 574, 80, { s: 6 }], ['galets', 690, 588, 4, 40], ['boule', 1096, 582, 38, 32, MENTHE], ['etoile', 90, 560, 28, ROUGE]], b: [[320, 120, 12, 70, 22]], p: [['zn_braie', 980, 300, 136, 'va', 1], ['zn_papillon', 110, 280, 62, 'va']] } },
    { id: 'marches', nom: 'Les marches de sable', sol: [.68, 0],
      v: { r: [[[[-14, 630, 74, 70], [52, 668, 42, 30]], 696, 12]], d: [['eventail', 46, 622, 46, m(CREME, { pen: .5 })], ['herbe', 372, 700, { h: 64, n: 10, s: 22 }], ['tubes', 150, 694, 38, { s: 5 }], ['boule', 28, 864, 24, 21, ROSE], ['corail', 384, 862, 62, MAUVE], ['galets', 216, 880, 4, 40, { r0: 4, r1: 8 }]], b: [[300, 86, 8, 28, 14]], p: [['zn_coffre', 280, 640, 44, 'va', 1], ['zn_chirurgien', 110, 520, 42, 'va']], sorties: [[82, 822, 92], [174, 846, 92], [256, 820, 92], [334, 846, 88]] },
      h: { r: [[[[-10, 380, 116, 112], [110, 442, 66, 48]], 484, 12]], d: [['eventail', 60, 372, 80, m(CREME, { pen: .5 })], ['herbe', 1096, 486, { h: 104, n: 13, larg: 48, s: 22 }], ['tubes', 196, 482, 62, { s: 5 }], ['boule', 720, 580, 36, 30, ROSE], ['corail', 1120, 580, 92, MAUVE], ['galets', 860, 594, 4, 60]], b: [[700, 120, 12, 70, 22]], p: [['zn_coffre', 1000, 300, 66, 'va', 1], ['zn_chirurgien', 110, 250, 62, 'va']], sorties: [[880, 520, 120], [1000, 540, 120], [900, 570, 112], [1060, 500, 112], [1100, 560, 108]] } },
    { id: 'banc', nom: 'Le banc d’éventails', sol: [.36, 0],
      v: { r: [[[[-30, 560, 80, 140], [46, 650, 54, 50]], 698, 13], [[[430, 590, 78, 110], [360, 664, 44, 36]], 698, 23]], d: [['eventail', 34, 548, 78, m(PRUNE, { pen: .5 })], ['eventail', 74, 628, 54, m(BLANC, { pen: .35 })], ['eventail', 382, 590, 72, m(ROSE, { bout: '#ffe3d6', pen: -.5 })], ['eventail', 346, 868, 96, m(PRUNE, { sol: true, s: 11 })], ['eventail', 272, 878, 64, m(CREME, { sol: true, s: 12 })], ['coque', 70, 822, 26, { rot: -.2 }], ['coque', 126, 850, 21, m(SAFRAN, { rot: .3 })], ['etoile', 196, 826, 18, { c: '#8f7be0' }]], b: [[220, 86, 8, 28, 14]], p: [['zv_ange', 210, 640, 50, 'va'], ['zn_gramma', 160, 760, 36, 'va', 1]] },
      h: { r: [[[[-24, 330, 128, 170], [110, 440, 78, 54]], 486, 13], [[[1160, 370, 116, 130], [1056, 446, 64, 46]], 486, 23]], d: [['eventail', 50, 330, 116, m(PRUNE, { pen: .45 })], ['eventail', 128, 414, 80, m(BLANC, { pen: .3 })], ['eventail', 1090, 380, 108, m(ROSE, { bout: '#ffe3d6', pen: -.45 })], ['eventail', 1070, 578, 128, m(PRUNE, { sol: true, s: 11 })], ['eventail', 960, 588, 88, m(CREME, { sol: true, s: 12 })], ['coque', 760, 548, 36, { rot: -.2 }], ['coque', 840, 580, 28, m(SAFRAN, { rot: .3 })], ['etoile', 680, 580, 26, { c: '#8f7be0' }]], b: [[560, 120, 12, 70, 22]], p: [['zv_ange', 980, 260, 76, 'va'], ['zn_gramma', 880, 460, 52, 'va', 1]] } },
    { id: 'matin', nom: 'Le passage, le matin', sol: [.24, 0],
      v: { r: [[[[-12, 646, 64, 50]], 692, 14], [[[424, 646, 64, 50]], 692, 24]], d: [['herbe', 78, 694, { h: 62, n: 10, s: 23 }], ['herbe', 336, 694, { h: 70, n: 11, s: 24 }], ['corail', 26, 612, 44, m(ROSE, { sol: false, pen: .2 })], ['boule', 390, 870, 22, 19, VERT], ['herbe', 24, 880, { h: 76, n: 11, l: 6, larg: 44, s: 25 }], ['coque', 214, 878, 14, SAFRAN]], b: [[260, 84, 9, 32, 14]], p: [['zv_tortue', 120, 600, 54, 'va'], ['zn_papillon', 290, 520, 40, 'va', 1]], sorties: [[92, 812, 54], [210, 806, 54], [322, 814, 54], [150, 848, 50], [270, 850, 50]] },
      h: { r: [[[[-10, 420, 104, 76]], 482, 14], [[[1156, 420, 100, 76]], 482, 24]], d: [['herbe', 130, 482, { h: 96, n: 12, larg: 46, s: 23 }], ['herbe', 1030, 484, { h: 104, n: 13, larg: 48, s: 24 }], ['corail', 40, 372, 74, m(ROSE, { sol: false, pen: .2 })], ['boule', 700, 584, 34, 28, VERT], ['herbe', 1120, 596, { h: 116, n: 14, l: 8, larg: 60, s: 25 }], ['coque', 900, 592, 22, SAFRAN]], b: [[820, 120, 12, 70, 22]], p: [['zv_tortue', 1000, 250, 88, 'va'], ['zn_papillon', 120, 280, 58, 'va', 1]], sorties: [[860, 510, 76], [970, 500, 76], [1070, 516, 76], [910, 560, 72], [1020, 566, 72], [1110, 566, 66]] } },
    { id: 'barque', nom: 'Sous la petite barque', sol: [.3, 0],
      v: { r: [[[[430, 640, 76, 60], [370, 670, 40, 28]], 694, 15]], d: [['herbe', 50, 690, { h: 70, n: 11, s: 26 }], ['corail', 352, 640, 40, m(MAUVE, { sol: false, pen: -.1 })], ['tubes', 300, 696, 36, { s: 7 }], ['etoile', 60, 864, 20, ROUGE], ['corail', 386, 866, 60, CREME], ['coque', 312, 872, 16, { rot: -.2 }]], b: [[110, 150, 8, 28, 13]], p: [['zn_papillon', 230, 640, 42, 'va'], ['zn_gramma', 140, 520, 36, 'va', 1]], sorties: [[208, 838, 118]] },
      h: { r: [[[[1150, 400, 110, 96], [1044, 446, 62, 44]], 484, 15]], d: [['herbe', 60, 478, { h: 116, n: 14, larg: 54, s: 26 }], ['corail', 1030, 412, 62, m(MAUVE, { sol: false, pen: -.1 })], ['tubes', 940, 484, 58, { s: 7 }], ['etoile', 150, 560, 30, ROUGE], ['corail', 1110, 580, 88, CREME], ['coque', 720, 584, 24, { rot: -.2 }]], b: [[380, 190, 12, 70, 20]], p: [['zn_papillon', 1000, 290, 62, 'va'], ['zn_gramma', 110, 280, 52, 'va', 1]], sorties: [[930, 540, 170]] } },
    { id: 'couronne', nom: 'La couronne de corail', sol: [.6, 0],
      v: { r: [[[[-16, 620, 76, 78], [54, 664, 44, 34]], 694, 16], [[[206, 868, 130, 30]], 900, 26]], d: [['corail', 30, 590, 58, m(ORANGE, { sol: false, pen: .15 })], ['corail', 340, 692, 58, ROSE], ['table', 390, 694, 40, 70, { c: '#8fd0c0', s: 6 }], ['corail', 60, 838, 74, MAUVE], ['corail', 352, 840, 74, ORANGE], ['corail', 126, 862, 56, m(ROSE, { sol: false, s: 5 })], ['corail', 290, 862, 56, m(BLANC, { sol: false, s: 6 })], ['boule', 208, 852, 26, 22, m(MIEL, { sol: false })]], b: [[270, 88, 8, 28, 14]], p: [['zn_perroquet', 220, 636, 56, 'va'], ['zv_ange', 120, 500, 44, 'va', 1]] },
      h: { r: [[[[-14, 380, 118, 116], [112, 442, 68, 48]], 484, 16], [[[930, 574, 190, 38]], 610, 26]], d: [['corail', 56, 330, 92, m(ORANGE, { sol: false, pen: .15 })], ['corail', 1010, 480, 90, ROSE], ['table', 1108, 482, 66, 112, { c: '#8fd0c0', s: 6 }], ['corail', 730, 556, 108, MAUVE], ['corail', 1120, 566, 104, ORANGE], ['corail', 836, 560, 80, m(ROSE, { sol: false, s: 5 })], ['corail', 1016, 562, 80, m(BLANC, { sol: false, s: 6 })], ['boule', 926, 548, 40, 33, m(MIEL, { sol: false })], ['corail', 80, 576, 88, MAUVE]], b: [[620, 120, 12, 70, 22]], p: [['zn_perroquet', 1000, 280, 86, 'va'], ['zv_ange', 130, 230, 66, 'va', 1]] } },
    { id: 'dore', nom: 'Le lagon doré', sol: [.7, 0],
      v: { r: [[[[424, 630, 74, 70], [358, 668, 42, 30]], 694, 17]], d: [['eventail', 380, 616, 50, m(ROSE, { bout: '#ffe3d6', pen: -.4 })], ['herbe', 60, 690, { h: 64, n: 10, s: 27 }], ['boule', 130, 694, 22, 18, ROSE], ['coque', 96, 826, 26, { rot: -.15 }], ['coque', 300, 822, 24, m(SAFRAN, { rot: .25 })], ['spirale', 196, 856, 58, { s: 8 }], ['corail', 380, 866, 66, MAUVE], ['etoile', 34, 872, 18, { c: '#f08a9a' }]], b: [[120, 90, 10, 34, 14]], p: [['zn_napoleon', 220, 636, 86, 'va'], ['zn_papillon', 110, 510, 38, 'va', 1]] },
      h: { r: [[[[1148, 390, 116, 106], [1036, 446, 66, 46]], 484, 17]], d: [['eventail', 1090, 384, 86, m(ROSE, { bout: '#ffe3d6', pen: -.4 })], ['herbe', 60, 478, { h: 104, n: 13, larg: 50, s: 27 }], ['boule', 170, 482, 38, 32, ROSE], ['coque', 740, 540, 38, { rot: -.15 }], ['coque', 990, 536, 34, m(SAFRAN, { rot: .25 })], ['spirale', 860, 580, 86, { s: 8 }], ['corail', 1100, 580, 98, MAUVE], ['etoile', 110, 570, 28, { c: '#f08a9a' }]], b: [[420, 120, 13, 80, 22]], p: [['zn_napoleon', 980, 290, 140, 'va'], ['zn_papillon', 120, 270, 54, 'va', 1]] } }
  ];
  /* une petite barque vue de dessous, posée sur la surface : la coque, ses planches, la rame qui reste */
  P.prototype.barque = function (x, y, L) { const g = this.g, h = L * .23, F = () => { g.beginPath(); g.moveTo(x - L * .5, y - h * .5); g.quadraticCurveTo(x - L * .42, y + h * .62, x - L * .12, y + h * .74); g.quadraticCurveTo(x + L * .3, y + h * .8, x + L * .52, y - h * .5); g.closePath(); }; this.rond(x, y + h * .4, L * .62, '#1c7f95', .3, h * 1.5); F(); g.fillStyle = this.deg(y - h * .5, y + h * .8, ['#d79a63', '#b87444', '#8a5030']); g.fill(); g.save(); F(); g.clip(); g.lineCap = 'round'; for (const [q, c] of [[.08, 'rgba(90,48,26,.5)'], [.4, 'rgba(90,48,26,.42)']]) { g.beginPath(); g.moveTo(x - L * .55, y - h * (.5 - q)); g.quadraticCurveTo(x, y + h * (q + .42), x + L * .55, y - h * (.5 - q)); g.lineWidth = Math.max(1.4, L * .012); g.strokeStyle = c; g.stroke(); } g.beginPath(); g.moveTo(x - L * .3, y + h * .6); g.quadraticCurveTo(x, y + h * .74, x + L * .24, y + h * .56); g.lineWidth = L * .02; g.strokeStyle = 'rgba(255,226,180,.4)'; g.stroke(); g.restore(); F(); g.lineWidth = Math.max(1.6, L * .014); g.strokeStyle = '#6b3d22'; g.stroke(); };
  /* ce qui change d'un niveau à l'autre : l'eau, le sable, le relief et le haut de l'écran */
  const g2 = (u, c, l) => Math.exp(-Math.pow((u - c) / l, 2)), pas = (a, b, u) => { u = Math.min(1, Math.max(0, (u - a) / (b - a))); return u * u * (3 - 2 * u); }, LARGE = t => !t.v;
  const TERRE = [
    { eau: ['#c9ece0', '#8adfdc', '#44c0cf', '#2396ae'], halo: '#ffe2cc', force: .5, terre: u => lerp(-78, 26, Math.pow(u, .7)), haut: t => t.ciel(LARGE(t) ? 58 : 60, ['#7fb9e2', '#c3d6ea', '#ffdcc2'], { ile: LARGE(t) ? [.86, 62] : [.8, 34], soleil: [.62, 4, '#ffd2a8', [[104, 22], [968, 30]]], s: 2 }) },
    { eau: ['#a5dfae', '#6fd0ac', '#36b39f', '#1f8a86'], halo: '#fbffc4', force: .5, sable: ['#f3eec2', '#c4bd80'], terre: (u, v) => -26 * Math.sin(u * (v ? 7 : 13) + .6), haut: t => t.sargasses(LARGE(t) ? [[90, 190, 54, 1], [360, 120, 34, 2], [720, 170, 50, 3], [1010, 230, 60, 4]] : [[70, 120, 44, 1], [212, 80, 26, 2], [356, 130, 48, 3]]) },
    { eau: ['#9be6ec', '#4bccd9', '#27adc8', '#1684a6'], halo: '#fff3b8', force: .45, terre: u => 44 * Math.sin(Math.PI * u) - 18 },
    { garde: 0, eau: ['#7fdbe0', '#a2ecea', '#7fdfe2', '#58cbd6'], halo: '#ffffff', force: .4, sable: ['#fffaf0', '#ecd6b4'], rayons: 4, terre: u => -92 + 8 * Math.sin(u * 5), haut: t => t.mailles(LARGE(t) ? 118 : 112, .75, 4), dunes: v => v ? [x => 700 + 16 * Math.sin(x / 74 + 1), x => 778 + 14 * Math.sin(x / 92 + 4)] : [x => 446 + 14 * Math.sin(x / 150 + 1), x => 512 + 14 * Math.sin(x / 190 + 4)] },
    { eau: ['#7fd0ec', '#38a9da', '#1f7fc0', '#155c9c'], halo: '#dff6ff', force: .5, garde: .12, sable: ['#f4ecd6', '#c2b592'], roc: ['#cfa27a', '#8a6650'], terre: (u, v) => v ? -24 + 330 * pas(.44, .82, u) : -14 + 330 * pas(.7, .94, u), haut: t => t.loin('raie', t.W * (LARGE(t) ? .84 : .72), LARGE(t) ? 130 : 66, LARGE(t) ? 130 : 74, '#155c9c', .5) },
    { eau: ['#8edcf0', '#4fc3e4', '#2ca3d2', '#1a7fb4'], halo: '#fffbd8', force: .6, sable: ['#fdeec6', '#dcb87c'], terre: u => 34 - 118 * pas(.3, .95, u), haut: t => { const L = LARGE(t); t.loin('tortue', t.W * .3, L ? 120 : 74, L ? 96 : 60, '#1a7fb4', .5); t.loin('tortue', t.W * .52, L ? 80 : 50, L ? 62 : 38, '#1a7fb4', .38); } },
    { eau: ['#a4e4d0', '#6fd6c6', '#3fbdb9', '#269a9f'], halo: '#fff6cf', force: .4, sable: ['#ffeed6', '#e0b490'], rayons: 9, terre: u => 40 - 10 * Math.sin(u * 4), haut: t => t.disque(t.W * (LARGE(t) ? .7 : .64), LARGE(t) ? 62 : 58, LARGE(t) ? 44 : 30), dunes: v => v ? [x => 768 - 26 * g2(x / 412, .25, .3)] : [x => 500 - 26 * g2(x / 1152, .66, .16)] },
    { eau: ['#8fcfcb', '#4fb0b6', '#2b8fa0', '#1b6c84'], halo: '#ffeaa6', force: .45, sable: ['#f0dcae', '#b99762'], roc: ['#c9a468', '#8a6a40'], terre: u => lerp(38, -72, u) },
    { eau: ['#e8d79a', '#9fd8bd', '#4cbab8', '#2a8f9c'], halo: '#ffdf8e', force: .5, sable: ['#ffecc2', '#dfb478'], terre: (u, v) => 24 - 84 * g2(u, v ? .5 : .74, v ? .3 : .16) },
    { garde: 0, eau: ['#f7bd90', '#eba6a0', '#a096c6', '#5b80bc'], halo: '#ffc98a', force: .6, sable: ['#ffdcb4', '#cf9a80'], roc: ['#d8a070', '#8f6250'], terre: u => 40 - 104 * Math.pow(Math.abs(2 * u - 1), 1.7), haut: t => t.ciel(LARGE(t) ? 62 : 64, ['#8f7fb8', '#ee9a86', '#ffcf8c'], { soleil: [LARGE(t) ? .8 : .72, 7, '#fff0b0'], ile: LARGE(t) ? [.12, 66] : [.2, 32], s: 7 }) },
    // les sept lieux du 27 déc.
    { eau: ['#b4eede', '#6fdcd6', '#3cc0cc', '#218fae'], halo: '#fffbe0', force: .5, sable: ['#fff6e0', '#e6c998'], rayons: 6, terre: (u, v) => -30 + 9 * Math.sin(u * (v ? 9 : 16)), haut: t => t.mailles(LARGE(t) ? 104 : 96, .6, 11), dunes: v => v ? [x => 716 + 11 * Math.sin(x / 38 + 1), x => 770 + 12 * Math.sin(x / 46 + 3), x => 826 + 13 * Math.sin(x / 56 + 5)] : [x => 452 + 10 * Math.sin(x / 74 + 1), x => 500 + 11 * Math.sin(x / 92 + 3), x => 552 + 12 * Math.sin(x / 110 + 5)] },
    { eau: ['#a0e8e6', '#54cbd8', '#2ba9c8', '#1a82aa'], halo: '#fff6c4', force: .5, sable: ['#fdeecb', '#dbb980'], terre: u => -84 + 46 * pas(.2, .34, u) + 46 * pas(.56, .7, u), dunes: v => v ? [x => 712 + 34 * pas(120, 200, x), x => 782 + 30 * pas(230, 320, x)] : [x => 448 + 26 * pas(500, 660, x), x => 512 + 26 * pas(820, 960, x)] },
    { eau: ['#8fdcee', '#46b8dc', '#2590c6', '#175f9e'], halo: '#e6faff', force: .5, sable: ['#f6ecd2', '#c8b48c'], roc: ['#cfa27a', '#8a6650'], terre: u => 26 - 60 * Math.sin(Math.PI * u) },
    { eau: ['#ffe2c8', '#b8e6d8', '#5ccbd2', '#2f9cb8'], halo: '#fff0c4', force: .7, sable: ['#fff0d2', '#e2bd8a'], terre: u => -20 - 46 * Math.sin(Math.PI * u), haut: t => { const L = LARGE(t); t.loin('tortue', t.W * .66, L ? 110 : 70, L ? 90 : 54, '#2f9cb8', .45); t.loin('tortue', t.W * .82, L ? 76 : 48, L ? 58 : 34, '#2f9cb8', .34); } },
    { eau: ['#a8eae0', '#58d0d6', '#2cadc4', '#1b86a4'], halo: '#fffbd0', force: .55, sable: ['#fcedc8', '#d8b67e'], terre: u => 30 - 66 * u, haut: t => { t.surface(LARGE(t) ? 74 : 62, '#ffffff', .62, 15); t.barque(t.W * (LARGE(t) ? .3 : .7), LARGE(t) ? 26 : 20, LARGE(t) ? 250 : 150); } },
    { eau: ['#ffe6a8', '#a8dcc0', '#4fbcbc', '#2b8ea2'], halo: '#ffe49a', force: .5, sable: ['#ffedc6', '#dfb67c'], terre: u => 20 - 70 * g2(u, .5, .3) },
    { garde: .1, eau: ['#fdd9a0', '#eec59c', '#8fbcb8', '#4a93ae'], halo: '#ffd890', force: .65, sable: ['#ffe8c0', '#dcaa7c'], roc: ['#d8a876', '#906850'], terre: u => -70 + 60 * u, haut: t => t.disque(t.W * (LARGE(t) ? .74 : .66), LARGE(t) ? 60 : 54, LARGE(t) ? 42 : 28, '#ffe9a8') }
  ];
  /* peint le lieu n° i sur une toile de W × H pixels, une seule fois */
  function peindre(g, W, H, i, sans) { // sans : des objets à ne pas peindre (la bouteille, tant qu'elle n'est pas arrivée)
    const large = W > H * 1.05, t = new P(g, W, H, large), l = L[i], f = large ? l.h : l.v, T = TERRE[i], E = T.eau.map((c, j) => mix(c, ['#a2e6ea', '#52cbd5', '#2bafc5', '#1987a4'][j], T.garde === undefined ? .24 : T.garde)), y0 = large ? 398 : 642, s = i + 1, q = large ? .8 : 1, dec = x => T.terre(Math.min(1, Math.max(0, x / t.w0)), t.v) * q, arriere = large ? 500 : 728; g.save(); g.scale(t.k, t.k);
    t.brume = E[2]; if (T.roc) t.roc = T.roc; t.eau(E, { soleil: l.sol, halo: T.halo, force: T.force, s, pente: (.5 - l.sol[0]) * .7, rayons: T.rayons || 7 }); if (!/ciel/.test(T.haut)) t.surface(large ? 74 : 62, '#ffffff', .62, s);
    if (T.haut) T.haut(t); for (const [x, y, n, e, L2] of f.b) t.banc(x, y, n, e, L2, mix(E[2], '#1b6f8c', .5), .42, s);
    const bas = Math.min(dec(0), dec(t.w0 / 2), dec(t.w0)) * .75; t.lointain(y0 + bas - (large ? 26 : 22), (large ? 44 : 34) * (1 + (i % 3) * .5), mix(E[1], E[2], .55), .7, s, (large ? 80 : 56) * (1 + (i % 4) * .3)); t.lointain(y0 + bas - 4, large ? 28 : 22, mix(E[2], E[3], .3), .6, s + 20, large ? 54 : 40); t.banc(t.W * (.3 + .4 * (i % 3) / 2), y0 + bas - (large ? 90 : 70), 7, large ? 46 : 30, large ? 15 : 10, E[3], .3, s + 40);
    t.sable(x => y0 + dec(x) + (large ? 7 : 5) * Math.sin(x / (large ? 120 : 70) + s * 1.9), { s, clair: T.sable ? T.sable[0] : '#fdf0cd', fonce: T.sable ? T.sable[1] : '#dcbf8a' });
    for (const d of T.dunes ? T.dunes(t.v) : []) t.dune(d);
    /* du fond vers nous ; le relief déplace ce qui est au fond ; ce qui pousse sur une roche vient juste après elle */
    const F = [], roches = f.r.map(([lob, sol, z, rang]) => { const d = sol && sol < arriere ? dec(lob.reduce((a, b) => a + b[0], 0) / lob.length) : 0, r = { lob, d, rang: rang || sol }; F.push([r.rang, () => t.roche(lob.map(([x, y, a, b]) => [x, y + d, a, b]), { sol: sol && sol + d, s: z, e: large ? 1.35 : 1 })]); return r; });
    for (const [o, x, y, ...a] of f.d) { if (sans && sans.includes(o)) continue; if (o === 'chaine') { F.push([899, () => t.chaine(x, y)]); continue; } const z = a[a.length - 1]; if (o === 'eventail' ? !z.sol : z && z.sol === false) { const r = roches.filter(r => r.lob.some(b => Math.abs(x - b[0]) < b[2] * 1.1 && Math.abs(y - b[1]) < b[3] * 1.2)).sort((a, b) => a.rang - b.rang)[0]; F.push([r ? r.rang + .5 : y, () => t[o](x, y + (r ? r.d : 0), ...a)]); } else { const d = y < arriere ? dec(x) : 0; F.push([y, () => t[o](x, y + d, ...a)]); } }
    for (const [x, y, r] of f.o || []) F.push([2, () => t.ombre(x, t.Y(y), r)]);
    F.sort((a, b) => a[0] - b[0]).forEach(e => e[1]()); g.restore(); return t;
  }
  return { LIEUX: L, peindre };
});
};
