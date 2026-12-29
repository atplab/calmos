/* Matchalot, recif (généré, sources dans games/matchalot/mondes/recif/) */
MCL.mondes.recif = function (self) {
/* Place de chaque dessin dans img/pieces.webp : [x, y, largeur, hauteur]. Une case = 180 px. Fait par outils/monter.js. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaAtlas = v; })(typeof self !== 'undefined' ? self : this, { case: 180, d: {"conque":[0,0,832,832],"eponge0":[834,0,416,416],"eponge1":[1252,0,416,416],"dauh":[0,834,208,208],"dauv":[210,834,208,208],"tor":[420,834,208,208],"glo":[630,834,208,208],"per":[840,834,208,208],"sfanion":[1050,834,208,208],"soeuf":[1260,834,208,208],"seclos":[1470,834,208,208],"caneton":[0,1044,208,208],"s":[210,1044,208,208],"c":[420,1044,208,208],"t":[630,1044,208,208],"p":[840,1044,208,208],"vers0":[1050,1044,208,208],"vers1":[1260,1044,208,208],"verc0":[1470,1044,208,208],"verc1":[0,1254,208,208],"vert0":[210,1254,208,208],"vert1":[420,1254,208,208],"verp0":[630,1254,208,208],"verp1":[840,1254,208,208],"a":[1050,1254,208,208],"huitre2":[1260,1254,208,208],"huitre1":[1470,1254,208,208],"clown":[0,1464,208,208],"icnacre":[210,1464,208,208],"nacre1":[420,1464,208,208],"nacre2":[630,1464,208,208],"coquille":[840,1464,208,208],"ermite":[1050,1464,208,208],"ermite2":[1260,1464,208,208],"vieille":[1470,1464,208,208],"algue":[0,1674,208,208],"poulpe":[210,1674,208,208],"encre":[420,1674,208,208],"encref":[630,1674,208,208],"encrel":[840,1674,208,208],"cor00":[1050,1674,208,208],"cor01":[1260,1674,208,208],"cor02":[1470,1674,208,208],"cor10":[0,1884,208,208],"cor11":[210,1884,208,208],"cor12":[420,1884,208,208],"cor20":[630,1884,208,208],"cor21":[840,1884,208,208],"cor22":[1050,1884,208,208],"perro":[1260,1884,208,208],"sable":[1470,1884,208,208],"bulle":[0,2094,208,208],"bouteille":[210,2094,208,208],"chemin":[420,2094,208,208],"tortue":[630,2094,208,208],"cor03":[840,2094,208,208],"cor13":[1050,2094,208,208],"cor23":[1260,2094,208,208],"icraie":[1470,2094,208,208],"dauseul":[0,2304,260,170],"mini0":[262,2304,108,84],"mini1":[372,2304,108,84]} });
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
/* LE RÉCIF DE CORAIL, monde 2 de la première plongée : niveaux 18 à 35. Les 10 défis gardés par Naka le 26 déc. 2026 (a : leur ancien numéro), et 8 nouveaux, gardés le 27 déc. (« Oui les 42 »), un peu plus longs (« pour rajouter de la variété »).
   Aucun geste nouveau : chaque retour change une chose. Le 23 a deux temps ; le 35 est la finale : une petite raie, une moyenne, puis la géante.
   Signes et champs : GESTES.md. Coups et parties de départ : reglages.js (écrit par les outils). lieu : le rang du décor dans lieux.js. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaMonde = v; })(typeof self !== 'undefined' ? self : this, {
  cle: 'recif', titre: 'le récif', de: 'du récif', premier: 18, flotte: 'caneton', fond: 0, partition: 'monde-2-recif.js',
  fin: { titre: 'Le récif est fini !', mot: ['La raie a vu passer la perle géante :', 'elle filait vers la forêt d’algues.'] },
  musiques: {
    nouvelle: ['violons', 'violoncelles', 'cor', 'marimba', 'perc', 'strum', 'pizz', 'contrebasse', 'flute', 'clarinette'],
    poulpe: ['violons', 'violoncelles', 'cor', 'perc', 'pizz', 'marimba', 'vibra', 'contrebasse', 'clarinette', 'strum', 'flute', 'harpe'],
    jardin: ['violons', 'violoncelles', 'cor', 'guitare', 'pizz', 'marimba', 'contrebasse', 'perc', 'flute', 'strum', 'harpe', 'clarinette', 'vibra'],
  },
  niveaux: [
    { nom: 'Les vers plumeaux', geste: 'ver', a: 11, lieu: 0, lecon: ['Ce ver veut des <b>{piece}</b> : aligne-les à côté de lui, <b>deux fois</b> !', 'Chaque ver veut <b>la pièce dessinée</b> sur son tube !'], musique: 'nouvelle', sortes: 'sctp', vers: 2, buts: [{ t: 'ver' }],
      v: ['..___..', '._____.', '_______', '_Q_R_T_', '._____.', '_______', '_R___P_', '___T___'],
      h: ['...__.__...', '._________.', '___________', '_Q___T___R_', '.____.____.', '__P__T__Q__', '___________'],
      difficile: { mot: 'Cette fois, les vers <b>changent d’envie</b> à chaque bouchée. Leur bulle te dit la suivante !', change: 1, devine: 1, vers: 4 } },
    { nom: 'Les huîtres du récif', geste: 'huitre', a: 12, lieu: 1, fete: ['nage', 'clown'], rappel: 'Aligne des pièces <b>à côté</b> d’une huître, deux fois : elle s’ouvre !', musique: 'poulpe', suite: { v: 5, h: 0 }, buts: [{ t: 'huitre' }],
      v: ['._____.', '_______', '_O___O_', '_______', '___.___', '___.___', '_______', '_O___O_', '_______'],
      h: ['.._______..', '___________', '_O___O___O_', '___________', '__._____.__', '_O___O___O_', '.._______..'],
      difficile: { mot: 'Cette fois, une huître entrouverte <b>se referme</b> si tu l’oublies trop longtemps.', referme: 4, suite: { v: 14, h: 10 } } },
    { nom: 'La grosse éponge', geste: 'eponge', a: 13, lieu: 2, lecon: ['Aligne des pièces <b>à côté</b> de l’éponge : elle se gonfle !', 'Bien gonflée, elle <b>souffle</b> et vide tout autour !'], musique: 'jardin', mailles: 9, buts: [{ t: 'eponge' }],
      v: ['_______', '_______', '_Jj____', '_jj____', '_..____', '_______', '____Jj_', '____jj_'],
      h: ['___________', '___________', '__Jj_______', '__jj___Jj__', '__..___jj__', '_______..__', '___________'],
      difficile: { mot: 'Cette fois, les éponges sont <b>accrochées aux bords</b> : toutes les 4 touches, elles soufflent de côté !', bouffees: 4, mailles: { v: 16, h: 19 },
        v: ['_______', '_______', 'Jj_____', 'jj_____', '_______', '_____Jj', '_____jj', '_______'],
        h: ['___________', '___________', 'Jj_________', 'jj_______Jj', '_________jj', '___________', '___________'] } },
    { nom: 'Le tour de nacre', geste: 'nacre', lieu: 10, fete: ['reflets'], rappel: 'La nacre fait <b>le tour</b> du plateau : aligne des pièces sur elle !', musique: 'nouvelle', buts: [{ t: 'nacre' }],
      v: ['..___..', '._____.', '_______', '_______', '_______', '_______', '_______', '._____.', '..___..'],
      nv: ['  111  ', ' 11 11 ', '11   11', '1     1', '2     2', '1     1', '11   11', ' 11 11 ', '  111  '],
      h: ['.._______..', '._________.', '___________', '___________', '___________', '._________.', '.._______..'],
      nh: ['  1111111  ', ' 11     11 ', '11       11', '1         1', '11       11', ' 11     11 ', '  1111111  '],
      difficile: { mot: 'Cette fois, la nacre s’allume <b>un quart après l’autre</b>, comme les aiguilles d’une montre.', nv: null, nh: null, souple: 3, couches: 1,
        mv: ['  111  ', ' 44122 ', '44   22', '4     2', '4     2', '4     2', '44   22', ' 43332 ', '  333  '],
        mh: ['  1111111  ', ' 441   122 ', '444     222', '4         2', '444     222', ' 433   332 ', '  3333333  '] } },
    { nom: 'Les bernard-l’ermites', geste: 'ermite', a: 14, lieu: 3, lecon: ['Aligne des pièces <b>à côté</b> d’un bernard-l’ermite : il avance d’un pas !', 'Amène chacun jusqu’à sa <b>nouvelle coquille</b> !'], musique: 'poulpe', sortes: 'sctpa', buts: [{ t: 'pas' }],
      v: ['...____', '...____', '.______', '_______', '_______', '_X____B', '_______', 'B_____X'],
      h: ['...________', '...________', '.__________', '___________', 'X_______B__', '___________', '__B_____X__'],
      difficile: { mot: 'Cette fois, ils sont trois, et <b>deux courants</b> poussent les pièces autour d’eux.', kv: [[3, 1], [5, -1]], kh: [[2, 1], [4, -1]],
        v: ['...____', '.______', 'B____X_', '_______', '_X____B', '_______', 'B_____X', '_______', '_______'],
        h: ['...________', 'B______X___', '___________', 'X_______B__', '___________', '__B_____X__', '___________'],
        temps: [{ n: { v: 16, h: 21 } }, { n: { v: 10, h: 11 }, mot: 'Et deux de plus !', dons: 'dau', pv: ['       ', ' X    B', '       ', '       ', '       ', '       ', '       ', '       ', ' B    X'], ph: ['   B     X ', '           ', '           ', '           ', '           ', '           ', '  X    B   '] }] } },
    { nom: 'Le petit peuple des vers', geste: 'ver', lieu: 11, rappel: 'Ceux-là sont petits : <b>une seule fois</b> à côté, avec la bonne pièce !', musique: 'jardin', sortes: 'sctp', vers: 1, buts: [{ t: 'ver' }],
      v: ['.......', '._____.', '_Q___T_', '_______', '_R___P_', '_______', '_T___Q_', '._____.', '.......'],
      h: ['...........', '.._______..', '..Q__T__R..', '.._______..', '..P__Q__T..', '.._______..', '...........'],
      temps: [{ n: { v: 4, h: 4 } }, { n: { v: 8, h: 11 }, mot: 'En voilà d’autres !', dons: 'tor', v: ['..___..', '_______', '_______', '_______', '_______', '_______', '_______', '_______', '..___..'], pv: ['       ', '   R   ', '       ', ' P   T ', '       ', '   Q   ', '       ', ' R   P ', '       '],
        h: ['.._______..', '___________', '___________', '___________', '___________', '___________', '.._______..'], ph: ['     T     ', ' Q       P ', '           ', ' R   P   T ', '           ', ' T       R ', '     Q     '] }],
      difficile: { mot: 'Cette fois, des algues <b>retiennent des pièces</b> près des vers : aligne-les pour les libérer.', vers: { v: 2, h: 1 },
        wv: ['', '', '', '  w w  ', '', '  w w  ', '', '', ''],
        wh: ['', '', '', '    w w    ', '', '', ''],
        h: ['...........', '._________.', '._Q__T__R_.', '._________.', '._P__Q__T_.', '._________.', '...........'] } },
    { nom: 'Les petits poulpes', geste: 'bebe', a: 15, lieu: 4, lecon: ['Aligne des pièces <b>sous</b> le petit poulpe : il descend !', 'S’il ne tombe pas pendant ton coup, il <b>remonte</b> d’une case !'], musique: 'poulpe', sortes: 'sctp', suite: 4, buts: [{ t: 'bebe' }],
      v: ['._2_2_.', '._____.', '_______', '_______', '_______', '._____.', '..___..'],
      h: ['..__2_2__..', '._________.', '___________', '___________', '._________.', '..._____...'],
      difficile: { mot: 'Cette fois, les poulpes ont <b>lâché de l’encre</b> : aligne des pièces à côté pour la chasser !', nuage: 1, suite: { v: 9, h: 9 },
        v: ['._2_2_.', '._____.', '_______', '_EE_EE_', '_______', '._EEE_.', '._____.', '..___..'],
        h: ['..__2_2__..', '._________.', '__EE___EE__', '___________', '.__EEEEE__.', '.._______..', '..._____...'] } },
    { nom: 'Le jardin sous la roche', geste: 'corail', a: 16, lieu: 5, fete: ['nage', 'perro'], rappel: 'Aligne des pièces <b>à côté</b> d’un petit corail : il pousse !', musique: 'nouvelle', sortes: 'sctp', buts: [{ t: 'corail' }],
      v: ['_____..', '_C_C__.', '_______', '_C___C_', '.__C___', '_C___C_', '__C____', '_C___C_', '___C___'],
      h: ['________...', '_C_C___C__.', '_C___C___C_', '___________', '.__C___C__C', '..._C__C_C_', '...________'],
      difficile: { mot: 'Cette fois, du sable est tombé <b>entre les coraux</b> : enlève-le pour les atteindre.',
        v: ['_____..', '_CSC__.', '_S_____', '_C___C_', '.SC_S__', '_C___C_', '__C_S__', '_CS_SC_', '___C___'],
        h: ['________...', '_CSC__CS__.', '_C__C__S_C_', '_S_________', '.__C_S_C__C', '..._C_SC_C_', '...________'] } },
    { nom: 'Les bulles', geste: 'pousse', a: 17, lieu: 6, lecon: ['<b>Échange</b> cette pièce avec la bulle : tu alignes, et elle éclate !', 'Aligner <b>à côté</b> marche aussi. Les bulles <b>montent</b> à chaque coup !'], musique: 'jardin', suite: 18, buts: [{ t: 'bulle' }],
      v: ['_.._.._', '_______', 'U__U__U', '_U___U_', 'U__U__U', '_U_U_U_', 'U_U_U_U', '_U_U_U_'],
      h: ['_.__._.__._', '___________', '_U___U___U_', 'U___U_U___U', '_U_U___U_U_', 'U__U_U_U__U', '_U_U_U_U_U_'],
      difficile: { mot: 'Cette fois, les bulles <b>tournent autour du trou</b>, d’une case à chaque coup.', tourne: 1, sortes: 'sctp', suite: { v: 33, h: 34 },
        v: ['..___..', '_U_U_U_', '_______', 'U__.__U', '_U_._U_', 'U__.__U', '_______', '_U_U_U_', '..___..'],
        h: ['_.__._.__._', '_U_U___U_U_', '__U_____U__', 'U___U.U___U', '__U_____U__', '_U_U___U_U_', '_.__._.__._'] } },
    { nom: 'La conque géante', geste: 'objet', lieu: 12, rappel: 'Un grand coquillage dort <b>au milieu</b> : dégage-le de tous les côtés !', musique: 'nouvelle', buts: [{ t: 'objet', k: 'conque' }],
      v: ['..___..', '._____.', '__SSS__', '_SSSSS_', '_SSSSS_', '_SSSSS_', '_SSSSS_', '_______', '._____.'],
      cv: ['.......', '.......', '..111..', '.11111.', '.11111.', '.11111.', '..111..', '.......', '.......'], ov: [3.5, 6.95, 4.75],
      h: ['.._______..', '___________', '___SSSSS___', '__SSSSSSS__', '__SSSSSSS__', '___SSSSS___', '.._______..'],
      ch: ['...........', '...........', '...11111...', '...11111...', '...11111...', '...11111...', '...........'], oh: [5.5, 5.97, 3.9],
      difficile: { mot: 'Cette fois, <b>le sable revient</b> si tu l’oublies deux coups de suite.', coule: 2,
        texte: '2 conques à dégager',
        temps: [{ n: { v: 21, h: 20 } }, { n: { v: 21, h: 20 }, mot: 'Une autre dormait dessous !', dons: 'dau tor', pv: ['       ', '       ', '  SSS  ', ' SSSSS ', ' SSSSS ', ' SSSSS ', ' SSSSS ', '       ', '       '], cv: ['       ', '       ', '  111  ', ' 11111 ', ' 11111 ', ' 11111 ', '  111  ', '       ', '       '], ov: [3.5, 6.95, 4.75],
          ph: ['           ', '           ', '   SSSSS   ', '  SSSSSSS  ', '  SSSSSSS  ', '   SSSSS   ', '           '], ch: ['           ', '           ', '   11111   ', '   11111   ', '   11111   ', '   11111   ', '           '], oh: [5.5, 5.97, 3.9] }] } },
    { nom: 'Le bouquet de corail', geste: 'but', a: 18, lieu: 7, fete: ['nage', 'clown', 'perro'], rappel: 'Aligne des <b>coraux</b>, où tu veux sur le plateau !', musique: 'nouvelle', nb: { v: 30, h: 30 }, buts: [{ t: 'piece', k: 'c', n: 26 }],
      v: ['___.___', '_______', '_______', '._____.', '._____.', '_______', '_______', '___.___'],
      h: ['____...____', '_____._____', '___________', '___________', '___________', '_____._____', '____...____'],
      difficile: { mot: 'Cette fois, les pièces <b>tournent autour du trou</b>, d’une case à chaque coup.', autour: { v: [1, 2], h: [3, 1] }, nb: { v: 50, h: 52 },
        v: ['___.___', '_______', '_______', '__...__', '__...__', '__...__', '_______', '_______', '___.___'],
        h: ['_____._____', '___________', '____...____', '____...____', '____...____', '___________', '_____._____'] } },
    { nom: 'Les éponges perchées', geste: 'eponge', lieu: 13, rappel: 'Elles sont <b>perchées</b> : en soufflant, elles vident tout ce qui est dessous !', musique: 'poulpe', mailles: 13, souffle: 1, buts: [{ t: 'eponge' }],
      v: ['_Jj_Jj_', '_jj_jj_', '_______', '_______', '._____.', '._____.', '._____.', '._____.', '._____.'],
      h: ['__Jj___Jj__', '__jj___jj__', '___________', '___________', '.._______..', '.._______..', '.._______..'],
      difficile: { mot: 'Cette fois, une éponge <b>se dégonfle</b> un peu si tu l’oublies : la pastille compte les coups.', oublie: 3, mailles: 17 } },
    { nom: 'Les quatre bouteilles', geste: 'bebe', a: 19, lieu: 8, rappel: 'Aligne des pièces <b>sous</b> les bouteilles : elles descendent !', musique: 'nouvelle', sortes: 'sctpa', buts: [{ t: 'bebe', k: 'bouteille' }],
      v: ['6_6_6_6', '_______', '_______', '_______', '._____.', '_______', '_______', '_______'],
      h: ['.6__6_6__6.', '___________', '___________', '__._____.__', '___________', '___________', '.._______..'],
      difficile: { mot: 'Cette fois, <b>le courant pousse les bouteilles</b> de côté. Suis leurs flèches !', derive: 1, sortes: 'sctp', suite: { v: 10, h: 11 } } },
    { nom: 'Chacun sa coquille', geste: 'ermite', lieu: 14, rappel: 'Tous partent en même temps : chacun va vers <b>sa coquille</b> !', musique: 'jardin', sortes: 'sctp', buts: [{ t: 'pas' }],
      v: ['__...__', '___.___', 'B___X__', '__X___B', '._____.', 'B___X__', '__X___B', '___.___', '__...__'],
      h: ['.._______..', 'B______X___', '_____._____', '___X______B', '_____._____', 'B______X___', '.._______..'],
      difficile: { mot: 'Cette fois, <b>une deuxième troupe</b> arrive dès que les premiers ont leur coquille !',
        h: ['.._______..', 'B____X_____', '_____._____', '_____X____B', '_____._____', 'B____X_____', '.._______..'],
        temps: [{ n: { v: 16, h: 15 } }, { n: { v: 16, h: 15 }, mot: 'En voilà d’autres !', dons: 'dau tor', v: ['..___..', '_______', '_______', '_______', '_______', '_______', '_______', '_______', '..___..'], pv: ['       ', 'X     B', '       ', '       ', ' B   X ', '       ', '       ', 'B     X', '       '],
          h: ['.._______..', '___________', '___________', '___________', '___________', '___________', '.._______..'], ph: ['  X    B   ', '           ', '   B    X  ', '           ', '  X    B   ', '           ', '           '] }] } },
    { nom: 'Le bouquet de bulles', geste: 'pousse', lieu: 15, rappel: 'Trois petites cheminées : <b>échange</b> une pièce avec une bulle, elle éclate !', musique: 'nouvelle', suite: { v: 21, h: 21 }, cheminees: { v: [2, 3, 4], h: [4, 5, 6] }, buts: [{ t: 'bulle' }],
      v: ['_______', '_______', '_U___U_', '_______', '___U___', '._____.', '._U_U_.', '..___..', '..___..'],
      h: ['___________', '___________', '._U_____U_.', '.____U____.', '..._U_U_...', '..._____...', '....___....'],
      difficile: { mot: 'Cette fois, les cheminées sont <b>au plafond</b> : les bulles descendent !', descend: 1, sortes: 'sctp', suite: { v: 27, h: 27 },
        v: ['..___..', '..___..', '._U_U_.', '._____.', '___U___', '_______', '_U___U_', '_______', '_______'],
        h: ['....___....', '..._____...', '..._U_U_...', '.____U____.', '._U_____U_.', '___________', '___________'] } },
    { nom: 'Les tortues du récif', geste: 'bebe', lieu: 16, rappel: 'Le récif se resserre au milieu : aligne des pièces <b>sous</b> les bébés tortues !', musique: 'poulpe', sortes: 'sctp', suite: { v: 4, h: 5 }, buts: [{ t: 'bebe' }],
      v: ['._5_5_.', '_______', '_______', '___.___', '__...__', '___.___', '_______', '_______', '._____.'],
      h: ['__5__5__5__', '___________', '_____._____', '____...____', '_____._____', '___________', '.._______..'],
      difficile: { mot: 'Cette fois, une tortue qui ne descend pas <b>remonte respirer</b> d’une case.', remonte: 1, suite: { v: 7, h: 7 } } },
    { nom: 'Le nid de corail', geste: 'corail', lieu: 17, fete: ['nage', 'clown', 'perro'], rappel: 'Ceux du bord poussent <b>en trois fois</b> : aligne des pièces tout près d’eux !', musique: 'jardin', sortes: 'sctp', buts: [{ t: 'corail' }],
      fois: 3, v: ['__C_C__', 'C_____C', '_______', 'C_____C', '_______', 'C_____C', '._____.', '.C___C.', '.._C_..'],
      h: ['___C___C___', 'C_________C', '___________', 'C_________C', '._________.', '._C_____C_.', '..__C_C__..'],
      difficile: { mot: 'Cette fois, le nid est tout petit. Quand il a fleuri, <b>il s’agrandit</b> !',
        v: ['.......', '.._C_..', '._____.', '.C___C.', '._____.', '.._C_..', '.......', '.......', '.......'],
        h: ['...........', '..._____...', '.._C___C_..', '.._______..', '.._C___C_..', '..._____...', '...........'],
        temps: [{ n: 4 },
          { n: { v: 4, h: 6 }, mot: 'Le nid s’agrandit !', dons: 'dau', v: ['..___..', '._____.', '_______', '_______', '_______', '_______', '_______', '._____.', '.......'], pv: ['       ', '       ', 'C     C', '       ', '       ', '       ', ' C   C ', '       ', '       '],
            h: ['.._______..', '._________.', '___________', '___________', '___________', '._________.', '.._______..'], ph: ['    C C    ', '           ', '           ', 'C         C', '           ', '           ', '    C C    '] },
          { n: 4, mot: 'Encore plus grand !', dons: 'tor', v: ['_______', '_______', '_______', '_______', '_______', '_______', '_______', '_______', '._____.'], pv: ['C     C', '       ', '       ', '       ', '       ', '       ', '       ', '       ', ' C   C '],
            h: ['___________', '___________', '___________', '___________', '___________', '___________', '___________'], ph: ['           ', 'C         C', '           ', '           ', '           ', 'C         C', '           '] }] } },
    { nom: 'La raie manta', geste: 'objet', a: 20, lieu: 9, lecon: ['Une petite <b>raie manta</b> est dessous ! Aligne des pièces <b>à côté</b> des poissons.', 'Dégage <b>toute la raie</b> : les autres poissons peuvent rester !'], texte: '3 raies à dégager', musique: 'jardin', buts: [{ t: 'objet', k: 'raie' }],
      v: ['.......', '._____.', '._____.', '._____.', '._ZZZ_.', '.ZZZZZ.', '._____.', '.......', '.......'],
      cv: ['       ', '       ', '       ', '       ', '  111  ', ' 11111 ', '       ', '       ', '       '], ov: [3.5, 5.1, 3.6],
      h: ['...........', '..._____...', '.._______..', '..__ZZZ__..', '.._ZZZZZ_..', '.._______..', '..._____...'],
      ch: ['           ', '           ', '           ', '    111    ', '   11111   ', '           ', '           '], oh: [5.5, 4.1, 3.6],
      temps: [{ n: 8 },
        { n: 11, mot: 'Une autre, plus grande !', dons: 'dau tor', v: ['.......', '._____.', '_______', '_______', '_______', '_______', '_______', '._____.', '.......'], pv: ['       ', '       ', '       ', '       ', '       ', ' ZZZZZ ', 'ZZZZZZZ', ' ZZZZZ ', '       '],
          cv: ['       ', '       ', '       ', '       ', '       ', '  111  ', ' 11111 ', '  111  ', '       '], ov: [3.5, 6.45, 5.2],
          h: ['.._______..', '._________.', '._________.', '._________.', '._________.', '._________.', '.._______..'], ph: ['           ', '           ', '           ', '           ', '   ZZZZZ   ', '  ZZZZZZZ  ', '   ZZZZZ   '],
          ch: ['           ', '           ', '           ', '           ', '    111    ', '   11111   ', '    111    '], oh: [5.5, 5.45, 5.2] },
        { n: { v: 18, h: 22 }, mot: 'La raie géante !', dons: 'glo dau', v: ['..___..', '_______', '_______', '_______', '_______', '_______', '_______', '_______', '._____.'], pv: ['       ', '       ', '       ', '       ', 'ZZ Z ZZ', 'ZZZZZZZ', 'ZZZZZZZ', 'ZZZZZZZ', ' ZZZZZ '],
          cv: ['       ', '       ', '       ', '       ', '  111  ', '1111111', '1111111', '  111  ', '       '], ov: [3.5, 6.35, 6.9],
          h: ['.._______..', '___________', '___________', '___________', '___________', '___________', '._________.'], ph: ['           ', '           ', '           ', 'ZZ  ZZZ  ZZ', 'ZZZZZZZZZZZ', 'ZZZZZZZZZZZ', ' ZZZZZZZZZ '],
          ch: ['           ', '           ', '           ', '    111    ', '  1111111  ', ' 111111111 ', '    111    '], oh: [5.5, 5.2, 8] }],
      difficile: { mot: 'Cette fois, la raie géante n’est pas la dernière : <b>son petit</b> la suit !', texte: '4 raies à dégager',
        plus: [{ n: 8, mot: 'Son petit la suit !', dons: 'dau tor', pv: ['       ', '       ', '  ZZZ  ', ' ZZZZZ ', '       ', '       ', '       ', '       ', '       '], cv: ['       ', '       ', '  111  ', ' 11111 ', '       ', '       ', '       ', '       ', '       '], ov: [3.5, 3.1, 3.6],
          ph: ['           ', '    ZZZ    ', '   ZZZZZ   ', '           ', '           ', '           ', '           '], ch: ['           ', '    111    ', '   11111   ', '           ', '           ', '           ', '           '], oh: [5.5, 2.1, 3.6] }] } },
  ],
});
/* Coups (normal), dur (difficile) et parties de départ des leçons. Écrit par outils/coups.js et outils/graines.js : ne pas changer à la main. */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaReglages = v; })(typeof self !== 'undefined' ? self : this, {
  l18: {"coups":{"v":20,"h":20},"dur":{"v":14,"h":16},"graines":{"v":4,"h":4}},
  l19: {"coups":{"v":21,"h":20},"dur":{"v":16,"h":15},"graines":{"v":6,"h":1}},
  l20: {"coups":{"v":23,"h":22},"dur":{"v":18,"h":17},"graines":{"v":1,"h":3}},
  l22: {"coups":{"v":20,"h":21},"dur":{"v":16,"h":17},"graines":{"v":5,"h":2}},
  l24: {"coups":{"v":23,"h":24},"dur":{"v":19,"h":19},"graines":{"v":1,"h":5}},
  l25: {"coups":{"v":20,"h":21},"dur":{"v":13,"h":15},"graines":{"v":1,"h":4}},
  l26: {"coups":{"v":18,"h":20},"dur":{"v":14,"h":16},"graines":{"v":2,"h":2}},
  l28: {"coups":{"v":24,"h":22},"dur":{"v":19,"h":17},"graines":{"v":9,"h":1}},
  l30: {"coups":{"v":28,"h":25},"dur":{"v":24,"h":20},"graines":{"v":1,"h":1}},
  l35: {"coups":{"v":36,"h":35},"dur":{"v":30,"h":30},"graines":{"v":7,"h":8}},
  l21: {"coups":{"v":25,"h":30},"dur":{"v":21,"h":26},"graines":{"v":1,"h":1}},
  l23: {"coups":{"v":19,"h":26},"dur":{"v":15,"h":22},"graines":{"v":2,"h":8}},
  l27: {"coups":{"v":17,"h":18},"dur":{"v":13,"h":14},"graines":{"v":1,"h":5}},
  l29: {"coups":{"v":23,"h":28},"dur":{"v":19,"h":23},"graines":{"v":1,"h":1}},
  l31: {"coups":{"v":20,"h":22},"dur":{"v":16,"h":17},"graines":{"v":1,"h":1}},
  l32: {"coups":{"v":22,"h":22},"dur":{"v":18,"h":18},"graines":{"v":11,"h":7}},
  l33: {"coups":{"v":26,"h":28},"dur":{"v":20,"h":24},"graines":{"v":1,"h":2}},
  l34: {"coups":{"v":17,"h":20},"dur":{"v":13,"h":16},"graines":{"v":1,"h":1}},
  l18d: {"dur":{"v":32,"h":34}},
  l19d: {"dur":{"v":39,"h":40}},
  l20d: {"dur":{"v":35,"h":30}},
  l21d: {"dur":{"v":36,"h":45}},
  l22d: {"dur":{"v":25,"h":29}},
  l23d: {"dur":{"v":38,"h":36}},
  l24d: {"dur":{"v":40,"h":38}},
  l25d: {"dur":{"v":24,"h":28}},
  l26d: {"dur":{"v":27,"h":26}},
  l27d: {"dur":{"v":26,"h":31}},
  l28d: {"dur":{"v":37,"h":34}},
  l29d: {"dur":{"v":36,"h":42}},
  l30d: {"dur":{"v":29,"h":28}},
  l31d: {"dur":{"v":39,"h":30}},
  l32d: {"dur":{"v":26,"h":25}},
  l33d: {"dur":{"v":37,"h":37}},
  l34d: {"dur":{"v":42,"h":41}},
  l35d: {"dur":{"v":41,"h":41}}
});
/* Les dix lieux du récif de corail (monde 2) : le même récif, exploré coin par coin, plus bleu et bien plus peuplé que le lagon.
   v = téléphone (412 × 890), h = écran large (1152 × 610). r = roches ; d = ce qui est posé : [outil, x, y, …] ; b = bancs au loin ; p = poissons [espèce, x, y, largeur, nage, vers la gauche]. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./peintre.js')); else racine.Lieux = f(racine.Peintre); })(typeof self !== 'undefined' ? self : this, function (P) {
  const { mix, lerp, rgb, clair, noir, hasard } = P, m = (...o) => Object.assign({}, ...o);
  const ROSE = { c: '#f57f9c', bout: '#ffe6ea' }, ORANGE = { c: '#ff9a4d', bout: '#fff0cf' }, MAUVE = { c: '#9d84f2', bout: '#efe6ff' }, BLEU = { c: '#5b9cf0', bout: '#dff0ff' }, PRUNE = { c: '#b56ad8', bout: '#f6d8ff' }, CREME = { c: '#f6bfa2', bout: '#fff6e6' }, MENTHE = { c: '#6fd6b8', bout: '#fdf3d0' }, OR = { c: '#f5c044', bout: '#fff6d0' }, ROUGE = { c: '#e8505f', bout: '#ffd9d0' }, VERT = { c: '#a3d873' }, ETOILE = { type: 'etoile' }, HORS = { sol: false };
  /* trois habitants du récif, dessinés comme le reste (peintre.js) */
  /* un bouquet de vers plumeaux : des tubes clairs, un panache rond au bout de chacun */
  P.prototype.plumeaux = function (x, y, h, { L = ['#f0475a', '#ffb13d', '#a78bf0'], n = 5, s = 1, sol = true } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 67 + 3), T = [...Array(n)].map((_, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; return [u, h * (1 - Math.abs(u) * .34) * r(.72, 1), L[i % L.length], r()]; }).sort((a, b) => a[3] - b[3]); if (sol) this.ombre(x, y + 1, h * .34); else this.accroche('plumeaux', x, y); g.lineCap = 'round';
    for (const [u, H, c] of T) { const X = x + u * h * .2, tx = X + u * h * .3, ty = y - H * .7, e = h * .05; this.ruban(this.courbe([[X, y + 3], [X + u * h * .06, y - H * .35], [tx, ty]], 8), e, e * 1.25); g.fillStyle = this.deg(0, 0, ['#f6e8d8', '#cdb09a'], X - e, X + e * 2); g.fill();
      for (const [L2, k, w] of [[.36, noir(c, .12), .03], [.3, c, .026], [.2, clair(c, .4), .022]]) for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + u * .35 + (i / 12 * 2 - 1) * 1.5, l = h * L2; this.trait([[tx, ty], [tx + Math.cos(a) * l, ty + Math.sin(a) * l * .92]], h * w, rgb(k)); } for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + u * .35 + (i / 12 * 2 - 1) * 1.5; this.ov(tx + Math.cos(a) * h * .36, ty + Math.sin(a) * h * .33, h * .019, h * .019, rgb(clair(c, .72))); } this.ov(tx, ty, e * 1.1, e * .6, rgb('#fbf0e2')); this.ov(tx, ty, e * .6, e * .3, rgb(noir(c, .4))); } if (sol) this.butte(x, y + 3, h * .26, 4, s); };
  /* une éponge tonneau, côtes et grande bouche */
  P.prototype.tonneau = function (x, y, h, { c = '#a070e0', s = 1, sol = true } = {}) { y = this.Y(y); const g = this.g, w = h * .4, y0 = y - h, r = hasard(s * 41 + 5); if (sol) this.ombre(x, y + 1, w * 1.05); else this.accroche('tonneau', x, y); this.plante(x, y + 2, 0, () => { g.beginPath(); g.moveTo(x - w * .74, y0); g.bezierCurveTo(x - w * 1.15, y - h * .5, x - w * 1.12, y - h * .2, x - w * .68, y + 4); g.lineTo(x + w * .68, y + 4); g.bezierCurveTo(x + w * 1.12, y - h * .2, x + w * 1.15, y - h * .5, x + w * .74, y0); g.closePath(); g.fillStyle = this.deg(0, 0, [clair(c, .3), c, noir(c, .3)], x - w, x + w); g.fill(); g.save(); g.clip(); g.lineCap = 'round'; for (let i = -3; i < 4; i++) { const a = x + i * w * .24, b = x + i * w * .34; for (const [d, k, o, l] of [[0, noir(c, .35), .34, .1], [-w * .07, clair(c, .55), .5, .035]]) { g.beginPath(); g.moveTo(a + d, y0); g.quadraticCurveTo(b + d, y - h * .4, a * .4 + x * .6 + d, y + 6); g.lineWidth = w * l; g.strokeStyle = rgb(k, o); g.stroke(); } } for (let i = 0; i < 12; i++) this.ov(x + r(-.85, .85) * w, y0 + r(.18, .92) * h, w * .035, w * .028, rgb(noir(c, .5), .5)); g.restore(); this.ov(x, y0, w * .8, w * .27, rgb(clair(c, .5))); this.ov(x, y0 + w * .02, w * .58, w * .17, rgb(noir(c, .62))); }); if (sol) this.butte(x, y + 3, w * .8, 4, s); };
  /* un corail mou : un tronc pâle et des houppes ; pen : le courant le couche */
  P.prototype.mou = function (x, y, h, { c = '#f57f9c', bout = '#ffe6ea', pen = 0, s = 1, sol = true } = {}) { y = this.Y(y); const g = this.g, r = hasard(s * 29 + 7), T = [], B = []; if (sol) this.ombre(x, y + 1, h * .3); else this.accroche('mou', x, y); g.lineCap = 'round';
    const axe = u => [x + Math.sin(pen * .55 * (.4 + u)) * h * .86 * u, y + 2 - Math.cos(pen * .55 * (.4 + u)) * h * .86 * u]; T.push([axe(0), axe(.5), axe(.96), h * .13]); for (const [u, e, l] of [[.34, -1, .36], [.42, 1, .38], [.6, -1, .32], [.68, 1, .3], [.84, -1, .2], [.88, 1, .2]]) { const [X, Yy] = axe(u), a = -Math.PI / 2 + pen * .5 + e * r(.72, 1), L = h * l * r(.85, 1.1), q = [X + Math.cos(a) * L, Yy + Math.sin(a) * L]; T.push([[X, Yy], [X + Math.cos(a + e * .3) * L * .5, Yy + Math.sin(a + e * .3) * L * .5], q, h * .07]); B.push([q, .115], [[X + Math.cos(a + e * .2) * L * .62, Yy + Math.sin(a + e * .2) * L * .62], .085]); } B.push([axe(1), .125]);
    for (const [p, q, z, e] of T) this.trait(this.courbe([p, q, z], 8), e, rgb(mix(bout, c, .32))); for (const [p, q, z, e] of T) this.trait(this.courbe([p, q, z], 8).map(v => [v[0] - e * .2, v[1]]), e * .28, rgb('#ffffff', .45));
    B.sort((a, b) => a[0][1] - b[0][1]); for (const [[X, Yy], k] of B) { const R = h * k; this.ov(X + R * .08, Yy + R * .18, R * 1.05, R * .96, rgb(noir(c, .2))); for (let i = 0; i < 7; i++) { const a = i * .9 + r(); this.ov(X + Math.cos(a) * R * .55, Yy + Math.sin(a) * R * .5, R * .5, R * .48, rgb(i % 2 ? c : clair(c, .14))); } for (let i = 0; i < 8; i++) { const a = i * .785 + r(); this.ov(X + Math.cos(a) * R * .72, Yy + Math.sin(a) * R * .64 - 1, R * .15, R * .15, rgb(bout, .95)); } } if (sol) this.butte(x, y + 3, h * .2, 4, s); };
  P.luisant(1, 'plumeaux', 'mou'); P.luisant(0, 'tonneau'); // la nuit du difficile
  const L = [
    { id: 'plumeaux', nom: 'Les vers plumeaux', sol: [.62, 0],
      v: { r: [[[[-16, 640, 74, 74], [54, 668, 44, 36]], 694, 1], [[[420, 856, 78, 50], [346, 878, 44, 26]], 896, 2]], d: [['corail', 16, 582, 66, m(ORANGE, HORS)], ['eventail', 372, 694, 50, m(PRUNE, { sol: true })], ['mou', 316, 690, 54, m(ROSE, { s: 3 })], ['plumeaux', 92, 842, 84, { n: 6, s: 2 }], ['boule', 168, 866, 30, 25, { c: '#f2a65a' }], ['corail', 392, 820, 64, m(MAUVE, HORS)], ['plumeaux', 256, 850, 58, { n: 4, s: 5, L: ['#5b9cf0', '#f57f9c', '#f5c044'] }], ['etoile', 214, 878, 14, { c: '#e8505f' }], ['table', 20, 880, 40, 76, { c: '#6fd6b8', s: 2 }]], b: [[110, 90, 13, 42, 14], [330, 122, 9, 28, 11]], p: [['zn_papillon', 210, 806, 36, 'va'], ['zv_platy', 306, 800, 36, 'va', 1], ['zn_chirurgien', 120, 560, 46, 'va', 1]] },
      h: { r: [[[[-16, 400, 116, 112], [102, 446, 66, 48]], 482, 1], [[[1150, 552, 110, 62], [1036, 578, 62, 34]], 602, 2]], d: [['corail', 36, 312, 96, m(ORANGE, HORS)], ['eventail', 1030, 474, 82, m(PRUNE, { sol: true })], ['mou', 930, 476, 84, m(ROSE, { s: 3 })], ['plumeaux', 734, 556, 122, { n: 7, s: 2 }], ['boule', 852, 574, 46, 38, { c: '#f2a65a' }], ['corail', 1106, 506, 96, m(MAUVE, HORS)], ['plumeaux', 950, 566, 84, { n: 4, s: 5, L: ['#5b9cf0', '#f57f9c', '#f5c044'] }], ['etoile', 902, 588, 21, { c: '#e8505f' }], ['table', 60, 584, 62, 118, { c: '#6fd6b8', s: 2 }], ['plumeaux', 190, 580, 80, { n: 5, s: 8 }]], b: [[300, 120, 16, 90, 22], [880, 90, 11, 60, 17]], p: [['zn_papillon', 850, 470, 54, 'va'], ['zv_platy', 1000, 380, 54, 'va', 1], ['zn_chirurgien', 120, 220, 70, 'va', 1]] } },
    { id: 'anemones', nom: 'Les anémones', sol: [.36, 0],
      v: { r: [[[[-10, 846, 92, 56], [84, 872, 56, 32]], 896, 3], [[[424, 646, 76, 74], [350, 672, 42, 32]], 696, 13], [[[424, 0, 84, 68], [350, -16, 54, 40]], 0, 23, 1]], d: [['anemone', 34, 808, 78, HORS], ['anemone', 112, 846, 58, m({ c: '#8f7be8', bout: '#fff3dc', s: 3 }, HORS)], ['anemone', 230, 866, 62, { c: '#ff9a7a', s: 5 }], ['corail', 398, 592, 64, m(ROSE, HORS)], ['mou', 330, 862, 72, m(OR, { s: 2 })], ['anemone', 386, 874, 58, { c: '#6fd6b8', bout: '#fdf3d0', s: 7 }], ['eventail', 392, 48, 46, m(PRUNE, { pen: 3.6 })], ['corail', 348, 20, 40, m(ORANGE, HORS, { pen: 3 })], ['corail', 60, 694, 56, BLEU]], b: [[120, 100, 10, 34, 14]], sorties: [[230, 786, 50]], p: [['zv_clown', 178, 800, 44, 'flotte'], ['zv_clown', 282, 806, 34, 'flotte', 1], ['zv_ange', 90, 500, 44, 'va']] },
      h: { r: [[[[1130, 540, 124, 74], [1000, 574, 74, 42]], 602, 3], [[[-14, 396, 112, 112], [96, 446, 62, 46]], 484, 13], [[[1160, 0, 140, 96], [1040, -20, 84, 56]], 0, 23, 1]], d: [['anemone', 1080, 484, 116, HORS], ['anemone', 964, 540, 82, m({ c: '#8f7be8', bout: '#fff3dc', s: 3 }, HORS)], ['anemone', 800, 566, 96, { c: '#ff9a7a', s: 5 }], ['corail', 26, 296, 98, m(ROSE, HORS)], ['mou', 700, 560, 104, m(OR, { s: 2 })], ['anemone', 90, 576, 86, { c: '#6fd6b8', bout: '#fdf3d0', s: 7 }], ['eventail', 1100, 68, 76, m(PRUNE, { pen: 3.6 })], ['corail', 1036, 28, 66, m(ORANGE, HORS, { pen: 3 })], ['corail', 900, 478, 84, BLEU], ['anemone', 210, 584, 64, { s: 9 }]], b: [[300, 120, 14, 80, 22]], sorties: [[1106, 346, 68]], p: [['zv_clown', 900, 476, 70, 'flotte'], ['zv_clown', 1000, 440, 54, 'flotte', 1], ['zv_clown', 160, 500, 58, 'flotte'], ['zv_ange', 180, 210, 66, 'va']] } },
    { id: 'eponges', nom: 'Les grandes éponges', sol: [.24, 0],
      v: { r: [[[[426, 630, 78, 92], [352, 672, 40, 32]], 696, 4], [[[-20, 872, 80, 40]], 898, 14]], d: [['tonneau', 74, 854, 96, { c: '#9d68dc' }], ['tonneau', 150, 870, 60, { c: '#e0688f', s: 2 }], ['tubes', 392, 558, 62, m({ c: '#f5c044', n: 5 }, HORS)], ['tubes', 336, 862, 78, { c: '#ff9a4d', n: 6, s: 4 }], ['tonneau', 256, 700, 44, { c: '#e0688f', s: 5 }], ['corail', 396, 878, 66, MENTHE], ['boule', 228, 876, 26, 21, m(VERT, ETOILE)], ['mou', 40, 690, 52, m(MAUVE, { s: 4 })]], b: [[270, 96, 12, 40, 14], [90, 70, 8, 26, 10]], p: [['zn_coffre', 210, 818, 38, 'va', 1], ['zn_gramma', 290, 802, 32, 'va'], ['zn_chirurgien', 300, 520, 44, 'va', 1]] },
      h: { r: [[[[1150, 380, 116, 130], [1036, 444, 62, 48]], 486, 4], [[[-20, 560, 120, 56]], 602, 14]], d: [['tonneau', 742, 566, 134, { c: '#9d68dc' }], ['tonneau', 842, 580, 84, { c: '#e0688f', s: 2 }], ['tubes', 1096, 278, 92, m({ c: '#f5c044', n: 5 }, HORS)], ['tubes', 1010, 566, 116, { c: '#ff9a4d', n: 6, s: 4 }], ['tonneau', 930, 482, 66, { c: '#e0688f', s: 5 }], ['corail', 1100, 584, 92, MENTHE], ['boule', 916, 588, 40, 33, m(VERT, ETOILE)], ['mou', 60, 528, 84, m(MAUVE, HORS, { s: 4 })], ['tonneau', 180, 584, 96, { c: '#5b9cf0', s: 7 }]], b: [[620, 110, 16, 90, 22], [240, 90, 10, 60, 16]], p: [['zn_coffre', 960, 380, 58, 'va', 1], ['zn_gramma', 860, 430, 50, 'va'], ['zn_chirurgien', 150, 230, 70, 'va', 1]] } },
    { id: 'coquilles', nom: 'La clairière aux coquilles', sol: [.5, 0],
      v: { r: [[[[-22, 652, 70, 56]], 694, 5], [[[434, 660, 66, 48]], 694, 15]], d: [['spirale', 98, 818, 82, { s: 2 }], ['coque', 210, 836, 26, { rot: -.2 }], ['spirale', 306, 852, 54, { rot: .25, c: '#ffe0d4', raie: '#e07f8f', s: 4 }], ['corail', 16, 614, 56, m(ROSE, HORS)], ['coque', 366, 818, 20, { c: '#ffe9b8', raie: '#e0a04a', rot: .3 }], ['coque', 150, 874, 16, { c: '#d9ccff', raie: '#8f7be0' }], ['etoile', 254, 874, 17, { c: '#ff9a4d' }], ['galets', 60, 868, 4, 26, { r0: 4, r1: 8 }], ['corail', 392, 872, 50, BLEU], ['dollar', 344, 884, 10], ['eventail', 400, 624, 46, m(PRUNE, { pen: -.4 })], ['boule', 330, 694, 24, 20, { c: '#f2a65a' }]], b: [[300, 104, 10, 34, 13]], p: [['zv_bernard', 176, 796, 46, 'marche'], ['zv_platy', 110, 520, 38, 'va'], ['zv_globe', 296, 560, 40, 'va', 1]] },
      h: { r: [[[[-22, 418, 112, 92]], 482, 5], [[[1168, 428, 104, 76]], 482, 15]], d: [['spirale', 742, 540, 124, { s: 2 }], ['coque', 880, 556, 40, { rot: -.2 }], ['spirale', 996, 578, 84, { rot: .25, c: '#ffe0d4', raie: '#e07f8f', s: 4 }], ['corail', 36, 350, 88, m(ROSE, HORS)], ['coque', 1086, 540, 30, { c: '#ffe9b8', raie: '#e0a04a', rot: .3 }], ['coque', 820, 590, 24, { c: '#d9ccff', raie: '#8f7be0' }], ['etoile', 930, 592, 26, { c: '#ff9a4d' }], ['galets', 690, 588, 5, 44], ['corail', 1110, 594, 80, BLEU], ['spirale', 110, 570, 70, { s: 8, c: '#f6e3c0' }], ['coque', 200, 588, 26, { rot: .2 }], ['eventail', 1110, 372, 78, m(PRUNE, { pen: -.4 })], ['boule', 950, 480, 40, 33, { c: '#f2a65a' }]], b: [[420, 110, 14, 80, 20]], p: [['zv_bernard', 1010, 500, 70, 'marche'], ['zv_platy', 130, 240, 58, 'va'], ['zv_globe', 1000, 330, 60, 'va', 1]] } },
    { id: 'poulpe', nom: 'Le trou du poulpe', sol: [.7, 0],
      v: { r: [[[[-14, 420, 46, 130], [-6, 580, 62, 116], [52, 668, 50, 36]], 696, 6], [[[80, 858, 92, 48], [176, 876, 56, 28], [6, 868, 66, 40]], 898, 16], [[[-18, 6, 104, 84]], 0, 26, 1]], d: [['trou', 96, 852, 30, HORS], ['corail', 24, 474, 52, m(MAUVE, HORS, { pen: .5 })], ['eventail', 44, 560, 46, m(ORANGE, { pen: .8 })], ['corail', 60, 42, 50, m(ROSE, HORS, { pen: 2.9 })], ['corail', 176, 850, 46, m(ORANGE, HORS)], ['mou', 316, 866, 72, m(ROUGE, { s: 2 })], ['boule', 384, 878, 30, 25, { c: '#a88be8' }], ['coque', 248, 880, 15, { rot: .2 }], ['plumeaux', 346, 694, 48, { n: 4, s: 3 }]], b: [[270, 90, 12, 40, 14]], sorties: [[166, 806, 46], [222, 838, 40]], p: [['zn_rascasse', 250, 806, 58, 'va', 1], ['zn_papillon', 310, 540, 40, 'va'], ['zn_papillon', 350, 566, 32, 'va']] },
      h: { r: [[[[1160, 190, 74, 170], [1150, 380, 100, 130], [1040, 440, 74, 52]], 486, 6], [[[800, 548, 128, 64], [930, 572, 76, 40], [694, 570, 70, 42]], 602, 16], [[[-20, 10, 160, 104]], 0, 26, 1]], d: [['trou', 812, 544, 42, HORS], ['corail', 1100, 236, 78, m(MAUVE, HORS, { pen: -.5 })], ['eventail', 1070, 372, 74, m(ORANGE, { pen: -.7 })], ['corail', 90, 60, 80, m(ROSE, HORS, { pen: 2.9 })], ['corail', 930, 536, 72, m(ORANGE, HORS)], ['mou', 1040, 574, 104, m(ROUGE, { s: 2 })], ['boule', 1118, 590, 42, 35, { c: '#a88be8' }], ['plumeaux', 940, 480, 76, { n: 4, s: 3 }], ['mou', 80, 580, 88, m(PRUNE, { s: 6 })], ['coque', 180, 588, 24, { rot: .2 }]], b: [[560, 110, 16, 90, 22]], sorties: [[896, 506, 62], [968, 540, 54]], p: [['zn_rascasse', 960, 440, 90, 'va', 1], ['zn_papillon', 170, 240, 62, 'va'], ['zn_papillon', 110, 280, 48, 'va']] } },
    { id: 'ombre', nom: 'Sous le surplomb', sol: [.86, 0],
      v: { r: [[[[-10, 0, 140, 90], [130, -18, 100, 66], [236, -24, 70, 46]], 0, 7, 1], [[[-22, 640, 72, 84]], 694, 17], [[[418, 868, 84, 42]], 898, 27]], d: [['corail', 150, 42, 48, m(BLEU, HORS, { pen: 3.1 })], ['eventail', 30, 80, 54, m(ROSE, { pen: 2.7 })], ['corail', 236, 16, 34, m(MAUVE, HORS, { pen: 3 })], ['tubes', 90, 858, 74, { c: '#6f8df0', n: 5, s: 3 }], ['mou', 176, 872, 58, m(PRUNE, { s: 5 })], ['corail', 390, 832, 62, m(ROSE, HORS)], ['boule', 262, 880, 26, 21, { c: '#5fb8c8' }], ['anemone', 26, 878, 48, { c: '#7ad0e0', bout: '#f0ffff', s: 4 }], ['corail', 24, 586, 56, m(BLEU, HORS)]], b: [[330, 110, 9, 28, 12]], p: [['zv_lune', 280, 520, 70, 'va', 1], ['zn_gramma', 220, 812, 34, 'va'], ['zn_gramma', 316, 826, 28, 'va', 1]] },
      h: { r: [[[[-20, 0, 250, 110], [250, -20, 170, 84], [430, -28, 110, 58]], 0, 7, 1], [[[-22, 410, 110, 102]], 484, 17], [[[1130, 560, 120, 58]], 602, 27]], d: [['corail', 260, 56, 76, m(BLEU, HORS, { pen: 3.1 })], ['eventail', 110, 88, 88, m(ROSE, { pen: 2.9 })], ['corail', 420, 22, 54, m(MAUVE, HORS, { pen: 3 })], ['tubes', 760, 570, 110, { c: '#6f8df0', n: 5, s: 3 }], ['mou', 880, 582, 92, m(PRUNE, { s: 5 })], ['corail', 1090, 510, 96, m(ROSE, HORS)], ['boule', 990, 590, 40, 33, { c: '#5fb8c8' }], ['anemone', 110, 584, 80, { c: '#7ad0e0', bout: '#f0ffff', s: 4 }], ['corail', 36, 334, 92, m(BLEU, HORS)], ['mou', 960, 478, 76, m(MAUVE, { s: 7 })]], b: [[700, 120, 12, 70, 18]], p: [['zv_lune', 1010, 300, 110, 'va', 1], ['zn_gramma', 880, 460, 52, 'va'], ['zn_gramma', 180, 300, 46, 'va', 1]] } },
    { id: 'bulles', nom: 'La source aux bulles', sol: [.44, 0],
      v: { r: [[[[-16, 656, 66, 52]], 694, 8], [[[430, 640, 74, 70]], 696, 18], [[[206, 884, 60, 26]], 902, 28]], d: [['source', 206, 862, 760], ['mou', 60, 868, 74, m(BLEU, { s: 2 })], ['corail', 356, 868, 78, ROSE], ['boule', 128, 878, 28, 23, m({ c: '#f5c044' }, ETOILE)], ['plumeaux', 290, 868, 52, { n: 4, s: 4, L: ['#6fd6b8', '#ffffff', '#5b9cf0'] }], ['corail', 398, 592, 60, m(ORANGE, HORS)], ['eventail', 24, 634, 44, m(PRUNE, { pen: .4 })], ['coque', 252, 886, 11, {}]], b: [[90, 96, 12, 36, 14]], p: [['zv_globe', 130, 806, 42, 'va'], ['zv_ange', 300, 530, 44, 'va', 1], ['zv_platy', 316, 798, 32, 'va']] },
      h: { r: [[[[-20, 420, 108, 90]], 484, 8], [[[1156, 400, 110, 104]], 484, 18], [[[880, 584, 96, 34]], 606, 28]], d: [['source', 880, 552, 540], ['mou', 730, 574, 106, m(BLEU, { s: 2 })], ['corail', 1054, 574, 116, ROSE], ['boule', 800, 590, 42, 35, m({ c: '#f5c044' }, ETOILE)], ['plumeaux', 980, 574, 80, { n: 4, s: 4, L: ['#6fd6b8', '#ffffff', '#5b9cf0'] }], ['corail', 1108, 316, 92, m(ORANGE, HORS)], ['eventail', 50, 372, 78, m(PRUNE, { pen: .4 })], ['boule', 90, 584, 46, 38, { c: '#f57f9c' }], ['mou', 190, 582, 74, m(MENTHE, { s: 6 })]], b: [[400, 110, 16, 90, 22]], p: [['zv_globe', 1010, 420, 66, 'va', 1], ['zv_ange', 150, 230, 66, 'va', 1], ['zv_platy', 780, 440, 50, 'va']] } },
    { id: 'croque', nom: 'Les coraux croqués', sol: [.3, 0],
      v: { r: [[[[418, 850, 84, 56], [334, 876, 52, 30]], 898, 9], [[[-20, 636, 76, 82], [48, 670, 40, 32]], 696, 19], [[[-20, -4, 90, 66]], 0, 29, 1]], d: [['boule', 74, 868, 54, 44, { c: '#e8b75a' }], ['boule', 158, 880, 30, 25, { c: '#d77fa0', s: 3 }], ['corail', 396, 798, 62, m(OR, HORS)], ['table', 250, 868, 50, 92, { c: '#8f9cf0', s: 2 }], ['corail', 20, 576, 58, m(MENTHE, HORS)], ['eventail', 30, 44, 48, m(ORANGE, { pen: 2.8 })], ['boule', 334, 694, 32, 27, m({ c: '#8fcf8a' }, ETOILE)], ['galets', 206, 884, 5, 26, { c: '#fff3dc', r0: 3, r1: 6 }], ['corail', 262, 692, 46, ROSE]], b: [[300, 90, 11, 36, 14]], p: [['zn_perroquet', 196, 806, 62, 'va'], ['zn_perroquet', 300, 520, 48, 'va', 1], ['zn_papillon', 120, 540, 36, 'va']] },
      h: { r: [[[[1140, 540, 116, 76], [1016, 576, 70, 38]], 602, 9], [[[-20, 390, 112, 118], [88, 446, 56, 44]], 486, 19], [[[-20, -4, 150, 90]], 0, 29, 1]], d: [['boule', 740, 578, 80, 64, { c: '#e8b75a' }], ['boule', 860, 590, 46, 38, { c: '#d77fa0', s: 3 }], ['corail', 1100, 474, 92, m(OR, HORS)], ['table', 960, 574, 70, 132, { c: '#8f9cf0', s: 2 }], ['corail', 36, 300, 90, m(MENTHE, HORS)], ['eventail', 80, 58, 78, m(ORANGE, { pen: 2.8 })], ['boule', 1010, 480, 50, 42, m({ c: '#8fcf8a' }, ETOILE)], ['galets', 670, 592, 6, 44, { c: '#fff3dc', r0: 5, r1: 9 }], ['corail', 900, 480, 78, ROSE], ['boule', 110, 588, 52, 42, { c: '#e0906a', s: 5 }]], b: [[560, 110, 14, 80, 20]], p: [['zn_perroquet', 860, 470, 92, 'va'], ['zn_perroquet', 170, 230, 76, 'va', 1], ['zn_papillon', 1020, 330, 56, 'va']] } },
    { id: 'courant', nom: 'Le grand courant', sol: [.14, 0],
      v: { r: [[[[-10, 852, 82, 54], [70, 880, 48, 26]], 898, 10], [[[428, 610, 70, 104], [372, 670, 36, 32]], 696, 20]], d: [['filets', 0, 0, 1], ['mou', 26, 806, 72, m(ROSE, HORS, { pen: 1, s: 2 })], ['herbe', 118, 866, { h: 76, n: 10, vent: 1.05, haut: '#8fe0a8', bas: '#1f8f7a', s: 3 }], ['mou', 214, 872, 82, m(OR, { pen: 1.05, s: 5 })], ['herbe', 300, 880, { h: 66, n: 9, vent: 1.05, haut: '#8fe0a8', bas: '#1f8f7a', s: 6 }], ['mou', 358, 874, 64, m(PRUNE, { pen: 1, s: 8 })], ['eventail', 392, 540, 58, m(ORANGE, { pen: -.5 })], ['corail', 60, 694, 54, m(MAUVE, { pen: .3 })]], b: [[200, 96, 22, 90, 13]], sorties: [[170, 770, 48], [112, 800, 42]], p: [['zv_tortue', 250, 812, 66, 'va'], ['zv_platy', 120, 520, 38, 'va'], ['zv_platy', 160, 540, 32, 'va'], ['zv_platy', 90, 556, 34, 'va']] },
      h: { r: [[[[-10, 550, 124, 68], [118, 582, 70, 34]], 602, 10], [[[1150, 350, 104, 150], [1070, 440, 54, 48]], 486, 20]], d: [['filets', 0, 0, 1], ['mou', 40, 492, 106, m(ROSE, HORS, { pen: 1, s: 2 })], ['herbe', 190, 582, { h: 110, n: 12, larg: 44, vent: 1.05, haut: '#8fe0a8', bas: '#1f8f7a', s: 3 }], ['mou', 730, 572, 120, m(OR, { pen: 1.05, s: 5 })], ['herbe', 850, 584, { h: 104, n: 12, larg: 42, vent: 1.05, haut: '#8fe0a8', bas: '#1f8f7a', s: 6 }], ['mou', 960, 578, 96, m(PRUNE, { pen: 1, s: 8 })], ['eventail', 1080, 250, 90, m(ORANGE, { pen: -.5 })], ['corail', 940, 480, 78, m(MAUVE, { pen: .3 })], ['mou', 1070, 584, 80, m(ROSE, { pen: 1, s: 4 })]], b: [[500, 110, 30, 240, 20]], sorties: [[940, 500, 62], [1012, 536, 54]], p: [['zv_tortue', 900, 440, 100, 'va'], ['zv_platy', 130, 230, 58, 'va'], ['zv_platy', 190, 256, 48, 'va'], ['zv_platy', 90, 280, 52, 'va']] } },
    { id: 'tombant', nom: 'Le grand bleu', sol: [.56, 0],
      v: { r: [[[[-18, 330, 56, 150], [-10, 520, 78, 140], [38, 672, 66, 74], [20, 830, 100, 110]], 960, 11], [[[424, 868, 76, 60]], 960, 21]], d: [['corail', 28, 344, 54, m(ORANGE, HORS, { pen: .7 })], ['eventail', 56, 470, 60, m(PRUNE, { pen: .9 })], ['mou', 74, 620, 62, m(ROSE, HORS, { pen: .5, s: 3 })], ['corail', 96, 742, 68, m(MAUVE, HORS, { pen: .4 })], ['anemone', 58, 730, 48, HORS], ['plumeaux', 40, 780, 52, m({ n: 4, s: 2 }, HORS)], ['corail', 396, 822, 60, m(OR, HORS)], ['eventail', 110, 836, 58, m(ORANGE, { pen: .7 })]], b: [[230, 110, 16, 50, 13], [320, 150, 9, 30, 10]], p: [['zn_napoleon', 250, 820, 84, 'va'], ['zn_chirurgien', 180, 540, 42, 'va'], ['zn_chirurgien', 220, 566, 34, 'va']] },
      h: { r: [[[[1164, 130, 100, 170], [1150, 320, 130, 150], [1060, 470, 100, 90], [1120, 560, 150, 110]], 700, 11], [[[-16, 556, 120, 84]], 700, 21]], d: [['corail', 1080, 118, 84, m(ORANGE, HORS, { pen: -.7 })], ['eventail', 1050, 300, 92, m(PRUNE, { pen: -.9 })], ['mou', 1010, 416, 94, m(ROSE, HORS, { pen: -.4, s: 3 })], ['corail', 980, 470, 100, m(MAUVE, HORS, { pen: -.4 })], ['anemone', 1080, 450, 76, HORS], ['plumeaux', 1040, 520, 80, m({ n: 5, s: 2 }, HORS)], ['corail', 38, 490, 90, m(OR, HORS)], ['eventail', 94, 538, 74, m(ORANGE, { pen: .4 })]], b: [[420, 150, 20, 110, 20], [760, 230, 12, 70, 16]], p: [['zn_napoleon', 820, 480, 130, 'va', 1], ['zn_chirurgien', 180, 250, 64, 'va'], ['zn_chirurgien', 240, 280, 52, 'va']] } },
    // ---------- les huit lieux du 27 déc.
    { id: 'jardinrond', nom: 'Le jardin rond', sol: [.48, 0],
      v: { r: [[[[-14, 654, 66, 58]], 694, 31], [[[428, 652, 66, 60]], 694, 32]], d: [['table', 70, 868, 62, 112, { c: '#f7a8c4', s: 3 }], ['table', 342, 872, 56, 100, { c: '#8fb4f4', s: 5 }], ['corail', 18, 618, 64, m(MAUVE, HORS)], ['corail', 396, 602, 64, m(OR, HORS)], ['boule', 206, 878, 40, 33, { c: '#8fcf8a' }], ['mou', 150, 854, 46, m(ORANGE, { s: 2 })], ['mou', 262, 854, 48, m(ROSE, { s: 6 })], ['etoile', 250, 884, 13, { c: '#e8505f' }]], b: [[206, 96, 12, 44, 14]], p: [['zn_papillon', 120, 812, 34, 'va'], ['zv_ange', 300, 540, 42, 'va', 1], ['zn_gramma', 292, 806, 30, 'va', 1]] },
      h: { r: [[[[-14, 416, 100, 92]], 482, 31], [[[1160, 412, 104, 96]], 482, 32]], d: [['table', 760, 574, 84, 158, { c: '#f7a8c4', s: 3 }], ['table', 1060, 580, 78, 146, { c: '#8fb4f4', s: 5 }], ['corail', 34, 350, 94, m(MAUVE, HORS)], ['corail', 1118, 342, 98, m(OR, HORS)], ['boule', 916, 588, 58, 48, { c: '#8fcf8a' }], ['mou', 846, 562, 72, m(ORANGE, { s: 2 })], ['mou', 986, 562, 74, m(ROSE, { s: 6 })], ['etoile', 976, 594, 20, { c: '#e8505f' }], ['boule', 90, 586, 46, 38, { c: '#f2a65a' }]], b: [[560, 110, 16, 90, 22]], p: [['zn_papillon', 860, 460, 54, 'va'], ['zv_ange', 1010, 300, 64, 'va', 1], ['zn_gramma', 940, 500, 46, 'va', 1]] } },
    { id: 'village', nom: 'Le village des vers', sol: [.7, 0],
      v: { r: [[[[-10, 852, 78, 54], [66, 878, 44, 28]], 898, 33], [[[420, 636, 72, 78], [356, 672, 38, 30]], 696, 34]], d: [['plumeaux', 32, 816, 78, m({ n: 5, s: 3 }, HORS)], ['plumeaux', 150, 868, 70, { n: 5, s: 6, L: ['#6fd6b8', '#f5c044', '#f57f9c'] }], ['plumeaux', 250, 876, 92, { n: 7, s: 9, L: ['#a78bf0', '#f0475a', '#5b9cf0'] }], ['plumeaux', 350, 866, 64, { n: 5, s: 12, L: ['#ffb13d', '#ffffff', '#f0475a'] }], ['corail', 394, 574, 60, m(ROSE, HORS)], ['plumeaux', 54, 694, 48, { n: 4, s: 15 }], ['coque', 304, 884, 13, { rot: .2 }], ['tubes', 396, 880, 46, { c: '#f5c044', n: 4, s: 2 }]], b: [[110, 92, 11, 36, 13]], p: [['zv_platy', 196, 800, 34, 'va'], ['zn_gramma', 306, 796, 30, 'va', 1], ['zv_bernard', 200, 852, 36, 'marche']] },
      h: { r: [[[[1146, 552, 110, 66], [1036, 580, 60, 34]], 602, 33], [[[-16, 404, 110, 108], [92, 450, 58, 42]], 484, 34]], d: [['plumeaux', 1090, 508, 114, m({ n: 5, s: 3 }, HORS)], ['plumeaux', 730, 570, 104, { n: 5, s: 6, L: ['#6fd6b8', '#f5c044', '#f57f9c'] }], ['plumeaux', 862, 584, 138, { n: 7, s: 9, L: ['#a78bf0', '#f0475a', '#5b9cf0'] }], ['plumeaux', 984, 572, 96, { n: 5, s: 12, L: ['#ffb13d', '#ffffff', '#f0475a'] }], ['corail', 34, 320, 92, m(ROSE, HORS)], ['plumeaux', 930, 478, 72, { n: 4, s: 15 }], ['coque', 930, 594, 20, { rot: .2 }], ['tubes', 90, 584, 74, { c: '#f5c044', n: 4, s: 2 }], ['plumeaux', 200, 584, 70, { n: 4, s: 18 }]], b: [[380, 110, 14, 80, 20]], p: [['zv_platy', 800, 440, 52, 'va'], ['zn_gramma', 1010, 420, 46, 'va', 1], ['zv_bernard', 790, 560, 54, 'marche']] } },
    { id: 'conque', nom: 'La plaine aux coquillages', sol: [.3, 0],
      v: { r: [[[[430, 870, 78, 40]], 900, 35], [[[-20, 662, 62, 46]], 694, 36]], d: [['spirale', 84, 856, 96, { s: 3, c: '#ffe3d2', raie: '#e08f7a' }], ['coque', 180, 874, 24, { c: '#ffd3c2', raie: '#e0806a', rot: -.2 }], ['coque', 250, 850, 17, { c: '#d9ccff', raie: '#8f7be0', rot: .3 }], ['spirale', 316, 878, 52, { s: 6, rot: .3, c: '#f6e3c0' }], ['dollar', 218, 890, 11], ['coque', 128, 694, 15, { rot: .1 }], ['galets', 280, 868, 4, 22, { r0: 3, r1: 7 }], ['corail', 398, 844, 58, m(MENTHE, HORS)], ['eventail', 16, 634, 48, m(ROSE, { pen: .4 })], ['etoile', 360, 694, 13, { c: '#ff9a4d' }]], b: [[280, 100, 14, 46, 13]], sorties: [[222, 848, 84]], p: [['zv_globe', 200, 796, 42, 'va'], ['zv_bernard', 142, 830, 38, 'marche', 1], ['zv_platy', 320, 548, 34, 'va', 1]] },
      h: { r: [[[[1160, 566, 116, 52]], 604, 35], [[[-22, 430, 96, 78]], 482, 36]], d: [['spirale', 768, 562, 142, { s: 3, c: '#ffe3d2', raie: '#e08f7a' }], ['coque', 906, 580, 38, { c: '#ffd3c2', raie: '#e0806a', rot: -.2 }], ['coque', 1000, 548, 26, { c: '#d9ccff', raie: '#8f7be0', rot: .3 }], ['spirale', 1066, 588, 78, { s: 6, rot: .3, c: '#f6e3c0' }], ['dollar', 960, 594, 17], ['coque', 880, 478, 22, { rot: .1 }], ['galets', 850, 596, 5, 36], ['corail', 1118, 532, 90, m(MENTHE, HORS)], ['eventail', 34, 386, 80, m(ROSE, { pen: .4 })], ['etoile', 1010, 484, 20, { c: '#ff9a4d' }], ['coque', 90, 584, 34, { rot: -.3 }], ['spirale', 190, 590, 60, { s: 9 }]], b: [[560, 110, 18, 110, 20]], sorties: [[960, 545, 120]], p: [['zv_globe', 930, 440, 64, 'va'], ['zv_bernard', 850, 536, 58, 'marche', 1], ['zv_platy', 1040, 330, 50, 'va', 1]] } },
    { id: 'perchoir', nom: 'Le balcon des éponges', sol: [.84, 0],
      v: { r: [[[[424, 846, 90, 62], [330, 876, 54, 32]], 900, 37], [[[-18, 610, 72, 104], [44, 670, 40, 34]], 696, 38], [[[430, -6, 84, 62]], 0, 39, 1]], d: [['tubes', 392, 802, 84, m({ c: '#f57f9c', n: 6, s: 3 }, HORS)], ['tonneau', 14, 544, 66, m({ c: '#f5a94d', s: 4 }, HORS)], ['tonneau', 116, 872, 84, { c: '#5fb8c8', s: 6 }], ['tonneau', 190, 882, 50, { c: '#f5c044', s: 8 }], ['tubes', 262, 872, 60, { c: '#a78bf0', n: 5, s: 7 }], ['corail', 404, 40, 44, m(ROSE, HORS, { pen: 3.4 })], ['mou', 34, 870, 58, m(PRUNE, { s: 3 })], ['boule', 320, 692, 28, 23, { c: '#8fcf8a' }]], b: [[160, 94, 12, 40, 14]], p: [['zn_coffre', 190, 806, 38, 'va'], ['zn_chirurgien', 290, 548, 42, 'va', 1], ['zn_gramma', 320, 812, 28, 'va', 1]] },
      h: { r: [[[[1140, 536, 128, 82], [1010, 576, 72, 40]], 604, 37], [[[-18, 370, 112, 142], [90, 444, 58, 48]], 486, 38], [[[1160, -6, 130, 84]], 0, 39, 1]], d: [['tubes', 1096, 474, 124, m({ c: '#f57f9c', n: 6, s: 3 }, HORS)], ['tonneau', 32, 270, 100, m({ c: '#f5a94d', s: 4 }, HORS)], ['tonneau', 750, 574, 122, { c: '#5fb8c8', s: 6 }], ['tonneau', 850, 588, 74, { c: '#f5c044', s: 8 }], ['tubes', 936, 572, 90, { c: '#a78bf0', n: 5, s: 7 }], ['corail', 1112, 60, 72, m(ROSE, HORS, { pen: 3.4 })], ['mou', 100, 584, 88, m(PRUNE, { s: 3 })], ['boule', 930, 482, 44, 36, { c: '#8fcf8a' }], ['tonneau', 200, 590, 66, { c: '#e0688f', s: 11 }]], b: [[420, 110, 16, 90, 22]], p: [['zn_coffre', 860, 440, 58, 'va'], ['zn_chirurgien', 1000, 300, 66, 'va', 1], ['zn_gramma', 980, 490, 44, 'va', 1]] } },
    { id: 'sentier', nom: 'Le sentier de sable', sol: [.4, 0],
      v: { r: [[[[-20, 858, 92, 46]], 898, 41], [[[432, 854, 88, 50]], 898, 42]], d: [['corail', 22, 828, 66, m(ROSE, HORS)], ['corail', 392, 812, 68, m(BLEU, HORS)], ['spirale', 150, 868, 46, { s: 4 }], ['spirale', 262, 846, 40, { s: 7, rot: .3, c: '#ffe0d4', raie: '#e07f8f' }], ['galets', 206, 880, 6, 34, { r0: 3, r1: 7 }], ['herbe', 100, 696, { h: 40, n: 8, s: 3 }], ['herbe', 318, 698, { h: 44, n: 9, s: 5 }], ['coque', 310, 880, 14, { rot: .2 }], ['etoile', 206, 838, 13, { c: '#ffb13d' }]], b: [[320, 104, 10, 36, 13]], p: [['zv_bernard', 196, 812, 42, 'marche'], ['zv_bernard', 300, 826, 32, 'marche', 1], ['zv_platy', 110, 548, 36, 'va']] },
      h: { r: [[[[-20, 556, 124, 60]], 602, 41], [[[1156, 552, 118, 64]], 602, 42]], d: [['corail', 40, 508, 96, m(ROSE, HORS)], ['corail', 1106, 500, 100, m(BLEU, HORS)], ['spirale', 760, 572, 70, { s: 4 }], ['spirale', 930, 546, 62, { s: 7, rot: .3, c: '#ffe0d4', raie: '#e07f8f' }], ['galets', 850, 588, 7, 56], ['herbe', 740, 482, { h: 66, n: 10, larg: 40, s: 3 }], ['herbe', 1040, 484, { h: 72, n: 11, larg: 42, s: 5 }], ['coque', 1010, 588, 22, { rot: .2 }], ['etoile', 860, 540, 19, { c: '#ffb13d' }], ['coque', 180, 590, 24, { c: '#d9ccff', raie: '#8f7be0' }]], b: [[500, 110, 14, 80, 20]], p: [['zv_bernard', 840, 500, 64, 'marche'], ['zv_bernard', 980, 516, 48, 'marche', 1], ['zv_platy', 1020, 330, 56, 'va', 1]] } },
    { id: 'cheminees', nom: 'Les petites sources', sol: [.6, 0],
      v: { r: [[[[-14, 660, 62, 48]], 694, 43], [[[426, 646, 72, 64]], 696, 44]], d: [['source', 96, 868, 420], ['source', 336, 872, 460], ['boule', 60, 880, 30, 25, { c: '#6fb8f0' }], ['corail', 210, 876, 72, m(MENTHE, { s: 3 })], ['mou', 266, 868, 56, m(OR, { s: 5 })], ['mou', 156, 868, 52, m(MAUVE, { s: 7 })], ['corail', 394, 596, 58, m(ROSE, HORS)], ['anemone', 24, 634, 44, m({ c: '#8f7be8', bout: '#fff3dc', s: 3 }, HORS)], ['boule', 384, 882, 26, 21, m({ c: '#f5c044' }, ETOILE)]], b: [[210, 98, 13, 46, 14]], p: [['zv_globe', 230, 802, 38, 'va', 1], ['zv_ange', 120, 548, 42, 'va'], ['zn_papillon', 300, 812, 30, 'va']] },
      h: { r: [[[[-14, 424, 98, 82]], 484, 43], [[[1156, 410, 108, 94]], 484, 44]], d: [['source', 750, 574, 330], ['source', 1050, 576, 360], ['boule', 700, 588, 44, 36, { c: '#6fb8f0' }], ['corail', 890, 584, 110, m(MENTHE, { s: 3 })], ['mou', 980, 572, 84, m(OR, { s: 5 })], ['mou', 816, 572, 78, m(MAUVE, { s: 7 })], ['corail', 1108, 330, 90, m(ROSE, HORS)], ['anemone', 44, 372, 72, m({ c: '#8f7be8', bout: '#fff3dc', s: 3 }, HORS)], ['boule', 1110, 590, 40, 33, m({ c: '#f5c044' }, ETOILE)], ['mou', 110, 584, 76, m(ROSE, { s: 9 })]], b: [[420, 110, 16, 90, 22]], p: [['zv_globe', 920, 440, 58, 'va', 1], ['zv_ange', 1010, 280, 62, 'va', 1], ['zn_papillon', 850, 470, 46, 'va']] } },
    { id: 'passe', nom: 'La passe aux tortues', sol: [.2, 0],
      v: { r: [[[[-16, 560, 58, 150], [34, 664, 50, 42]], 696, 45], [[[430, 584, 60, 128], [382, 672, 40, 32]], 696, 46]], d: [['corail', 12, 456, 60, m(ORANGE, HORS)], ['eventail', 402, 498, 58, m(MAUVE, { pen: -.4 })], ['herbe', 60, 872, { h: 70, n: 11, s: 3, bas: '#1f8f7a', haut: '#8fe0a8' }], ['herbe', 356, 878, { h: 76, n: 12, s: 6, bas: '#1f8f7a', haut: '#8fe0a8' }], ['mou', 130, 872, 50, m(ROSE, { s: 2 })], ['etoile', 262, 884, 13, { c: '#ff9a4d' }], ['coque', 196, 886, 12, {}], ['boule', 306, 880, 24, 20, { c: '#f2a65a' }]], b: [[206, 100, 16, 60, 13]], sorties: [[206, 830, 46], [150, 806, 42], [264, 806, 42]], p: [['zv_tortue', 210, 800, 62, 'va'], ['zv_platy', 300, 538, 34, 'va', 1], ['zv_platy', 268, 552, 28, 'va', 1]] },
      h: { r: [[[[-16, 330, 92, 180], [66, 440, 74, 52]], 486, 45], [[[1160, 330, 94, 180], [1082, 444, 62, 46]], 486, 46]], d: [['corail', 24, 196, 90, m(ORANGE, HORS)], ['eventail', 1116, 190, 88, m(MAUVE, { pen: -.4 })], ['herbe', 730, 576, { h: 104, n: 13, larg: 44, s: 3, bas: '#1f8f7a', haut: '#8fe0a8' }], ['herbe', 1090, 584, { h: 110, n: 14, larg: 46, s: 6, bas: '#1f8f7a', haut: '#8fe0a8' }], ['mou', 824, 582, 76, m(ROSE, { s: 2 })], ['etoile', 990, 592, 20, { c: '#ff9a4d' }], ['coque', 906, 594, 20, {}], ['boule', 1030, 588, 36, 30, { c: '#f2a65a' }], ['mou', 110, 584, 80, m(PRUNE, { s: 8 })]], b: [[520, 110, 20, 120, 20]], sorties: [[900, 540, 62], [828, 506, 54], [980, 506, 54]], p: [['zv_tortue', 920, 440, 94, 'va'], ['zv_platy', 1010, 300, 50, 'va', 1], ['zv_platy', 960, 324, 42, 'va', 1]] } },
    { id: 'nid', nom: 'Le grand bouquet', sol: [.5, 0],
      v: { r: [[[[60, 862, 92, 50], [-10, 850, 60, 60]], 900, 47], [[[352, 866, 88, 46], [424, 846, 60, 62]], 900, 48], [[[206, 886, 70, 28]], 904, 49]], d: [['corail', 14, 806, 80, m(ROSE, HORS)], ['corail', 88, 820, 62, m(OR, HORS)], ['corail', 402, 802, 82, m(MAUVE, HORS)], ['corail', 330, 826, 60, m(MENTHE, HORS)], ['mou', 206, 862, 66, m(ORANGE, HORS, { s: 4 })], ['eventail', 140, 844, 52, m(PRUNE, { pen: .3 })], ['eventail', 278, 846, 50, m(BLEU, { pen: -.3 })], ['corail', 60, 694, 50, BLEU], ['corail', 350, 694, 52, ORANGE]], b: [[206, 92, 14, 60, 14]], p: [['zv_clown', 160, 796, 32, 'flotte'], ['zn_papillon', 262, 790, 34, 'va', 1], ['zn_perroquet', 110, 540, 46, 'va']] },
      h: { r: [[[[-14, 540, 130, 80]], 604, 47], [[[1130, 536, 130, 84], [1010, 574, 70, 44]], 604, 48], [[[760, 588, 92, 34]], 608, 49]], d: [['corail', 40, 474, 104, m(ROSE, HORS)], ['corail', 90, 508, 76, m(OR, HORS)], ['corail', 1096, 466, 112, m(MAUVE, HORS)], ['corail', 1010, 546, 84, m(MENTHE, HORS)], ['mou', 760, 562, 92, m(ORANGE, HORS, { s: 4 })], ['eventail', 816, 576, 68, m(PRUNE, { pen: .4 })], ['corail', 900, 586, 96, m(OR, { s: 6 })], ['corail', 880, 478, 80, BLEU], ['corail', 1010, 480, 84, ORANGE]], b: [[520, 110, 18, 110, 22]], p: [['zv_clown', 850, 500, 50, 'flotte'], ['zn_papillon', 960, 470, 50, 'va', 1], ['zn_perroquet', 1010, 290, 76, 'va', 1]] } }
  ];
  /* des outils propres à un seul lieu */
  P.prototype.trou = function (x, y, R) { y = this.Y(y); this.ov(x, y, R * 1.12, R * .82, rgb('#6b4560')); this.ov(x, y + 2, R, R * .72, this.deg(y - R, y + R, ['#1d1230', '#3b2348'])); this.ov(x - R * .3, y - 1, R * .16, R * .19, '#ffffff'); this.ov(x + R * .2, y - 1, R * .16, R * .19, '#ffffff'); this.ov(x - R * .26, y, R * .08, R * .11, '#1a0d18'); this.ov(x + R * .24, y, R * .08, R * .11, '#1a0d18'); for (const [a, b] of [[-.62, .3], [.66, .34]]) { const X = x + R * a, Y = y + R * .56; this.g.lineCap = 'round'; this.trait(this.courbe([[X - R * a * .5, Y - R * .16], [X, Y], [X + R * a * .5, Y + R * .22], [X + R * a * .56, Y]], 10), R * .15, rgb('#e8735f')); } };
  P.prototype.source = function (x, y, h) { y = this.Y(y); const r = hasard(91), g = this.g, n = this.v ? 46 : 60; for (let i = 0; i < n; i++) { const u = Math.pow(i / n, .85), Yy = y - u * Math.min(h, y - 6), R = (2 + 7 * u) * r(.5, 1.15) * (this.v ? 1 : 1.35), X = x + Math.sin(u * 9 + r(-.6, .6)) * (6 + 26 * u) + r(-1, 1) * (5 + 22 * u); this.ov(X, Yy, R, R, rgb('#eafcff', .22)); g.beginPath(); g.arc(X, Yy, R, 0, 7); g.lineWidth = Math.max(.8, R * .16); g.strokeStyle = rgb('#ffffff', .75); g.stroke(); this.ov(X - R * .35, Yy - R * .38, R * .26, R * .18, rgb('#ffffff', .95)); } };
  P.prototype.filets = function () { const r = hasard(47), g = this.g, n = this.v ? 26 : 40; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = r(-60, this.W), y = r(.06, .86) * this.H, l = r(50, 170) * (this.v ? 1 : 1.5); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y - 7, x + l * .6, y + 7, x + l, y - 2); g.lineWidth = r(1, 2.6); g.strokeStyle = rgb('#ffffff', r(.1, .32)); g.stroke(); } };
  /* ce qui change d'un niveau à l'autre : l'eau, le sable, la roche, le relief et le haut de l'écran */
  const g2 = (u, c, l) => Math.exp(-Math.pow((u - c) / l, 2)), pas = (a, b, u) => { u = Math.min(1, Math.max(0, (u - a) / (b - a))); return u * u * (3 - 2 * u); }, LARGE = t => !t.v, R1 = ['#dba08f', '#94607a'], R2 = ['#c993b0', '#75508a'], R3 = ['#d9ab7c', '#8d6470'];
  const TERRE = [
    { roc: R1, eau: ['#a6ecee', '#52c6e2', '#2a9fd0', '#1a70a8'], halo: '#fff3c8', force: .6, terre: u => 14 * Math.sin(u * 6) - 8 },
    { roc: R2, eau: ['#b6e4f6', '#6ab8ea', '#3f8ed2', '#2a64ac'], halo: '#ffe0ec', force: .5, sable: ['#fdeee6', '#d6aeae'], terre: u => -30 * Math.sin(Math.PI * u) + 16 },
    { roc: R3, eau: ['#a0ead8', '#48c4c8', '#2298b4', '#176a92'], halo: '#fdffcf', force: .5, terre: u => lerp(20, -46, u) },
    { garde: .1, roc: R1, eau: ['#b4f0f4', '#7edcec', '#4fbfe0', '#339cc8'], halo: '#ffffff', force: .5, sable: ['#fffaf0', '#e8cdb2'], rayons: 5, terre: u => -56 + 8 * Math.sin(u * 5), haut: t => t.mailles(LARGE(t) ? 112 : 104, .7, 6), dunes: v => v ? [x => 762 + 14 * Math.sin(x / 82 + 2)] : [x => 500 + 14 * Math.sin(x / 170 + 2)] },
    { roc: R2, eau: ['#8ed8de', '#3fa9bc', '#22809e', '#175a80'], halo: '#fff0c0', force: .45, sable: ['#f2e2cc', '#bd9a86'], terre: u => -10 + 40 * u },
    { garde: 0, roc: ['#a88bc0', '#584a86'], eau: ['#8fb4ea', '#5b7fd2', '#4058b0', '#2e3c86'], halo: '#e2dcff', force: .5, sable: ['#e6ddf0', '#9a8cba'], rayons: 5, terre: (u, v) => 30 - 46 * g2(u, .5, v ? .34 : .2) },
    { garde: .1, roc: R1, eau: ['#c2f4f2', '#74dce8', '#3cb8dc', '#2590c2'], halo: '#ffffff', force: .6, rayons: 9, terre: u => -34 * g2(u, .5, .26) + 18, haut: t => t.disque(t.W * .5, LARGE(t) ? 54 : 52, LARGE(t) ? 40 : 28) },
    { roc: R3, eau: ['#c6e8b8', '#74ccc0', '#35a3b8', '#1f7494'], halo: '#fff2b0', force: .55, sable: ['#fff2d4', '#d8b080'], terre: u => 26 * Math.sin(u * 4 + 1) - 14 },
    { roc: R1, eau: ['#9ce4f2', '#3fb8e4', '#1f8ccc', '#165fa0'], halo: '#eafcff', force: .5, terre: (u, v) => 26 - 62 * pas(v ? .5 : .7, 1, u), haut: t => t.loin('tortue', t.W * .3, LARGE(t) ? 120 : 118, LARGE(t) ? 84 : 44, '#165fa0', .4) },
    { garde: 0, roc: R2, eau: ['#7fd2f4', '#2f97dc', '#1a62b4', '#103c7c'], halo: '#e6fbff', force: .6, rayons: 10, terre: () => 700, haut: t => { const g = LARGE(t); t.loin('raie', t.W * (g ? .34 : .74), g ? 150 : 124, g ? 150 : 66, '#103c7c', .5); t.loin('raie', t.W * (g ? .52 : .5), g ? 90 : 150, g ? 80 : 38, '#103c7c', .34); } },
    // les huit lieux du 27 déc.
    { roc: R1, eau: ['#b0eee6', '#5cd0dc', '#2ea8cc', '#1c78a6'], halo: '#fffbd8', force: .55, terre: u => -40 * g2(u, .5, .3) + 14 },
    { roc: R3, eau: ['#bcecdc', '#66cccc', '#3098b8', '#1c6690'], halo: '#fff0b8', force: .5, sable: ['#fff4dc', '#dcb68e'], terre: u => 12 * Math.sin(u * 9) - 16 },
    { garde: .1, roc: R1, eau: ['#d2f2ea', '#8adfe4', '#4cc0da', '#2f98c4'], halo: '#ffffff', force: .5, sable: ['#fffaf0', '#ecd2b4'], rayons: 5, terre: u => -64 + 10 * Math.sin(u * 4 + 1), haut: t => t.mailles(LARGE(t) ? 112 : 104, .65, 21), dunes: v => v ? [x => 752 + 14 * Math.sin(x / 78 + 3)] : [x => 494 + 14 * Math.sin(x / 160 + 3)] },
    { roc: R2, eau: ['#a4d8f0', '#58a8de', '#3680c4', '#245896'], halo: '#ffe6d0', force: .5, sable: ['#f8e8e2', '#cda6a6'], terre: u => lerp(-34, 26, u) },
    { garde: .1, roc: R3, eau: ['#c8f0de', '#7edccc', '#40bcc0', '#2690a6'], halo: '#fff6cc', force: .55, sable: ['#fff6dc', '#e2c08c'], rayons: 8, terre: u => -18 - 40 * Math.pow(Math.abs(2 * u - 1), 1.6), dunes: v => v ? [x => 774 + 26 * g2(x / 412, .5, .3)] : [x => 502 + 22 * g2(x / 1152, .76, .2)] },
    { roc: R1, eau: ['#a6e8f4', '#4cc4e6', '#2696cc', '#19689e'], halo: '#f0feff', force: .55, rayons: 9, terre: u => 18 * Math.sin(u * 7 + 2) - 6 },
    { garde: .06, roc: R2, eau: ['#a2dcf6', '#4aaae4', '#287cc6', '#1a5494'], halo: '#eafaff', force: .6, rayons: 9, terre: u => 30 - 70 * Math.pow(Math.abs(2 * u - 1), 1.5), haut: t => { const L = LARGE(t); t.loin('tortue', t.W * .62, L ? 116 : 116, L ? 92 : 48, '#1a5494', .42); t.loin('tortue', t.W * .74, L ? 78 : 146, L ? 62 : 32, '#1a5494', .32); } },
    { roc: R3, eau: ['#ffe8d0', '#a4dcd8', '#48b4c8', '#2880a8'], halo: '#fff0d0', force: .6, sable: ['#fff0dc', '#dcb090'], terre: u => 20 - 50 * g2(u, .5, .4) }
  ];
  /* peint le lieu n° i sur une toile de W × H pixels, une seule fois */
  function peindre(g, W, H, i, sans) { // sans : des objets à ne pas peindre (la bouteille, tant qu'elle n'est pas arrivée)
    const large = W > H * 1.05, t = new P(g, W, H, large), l = L[i], f = large ? l.h : l.v, T = TERRE[i], E = T.eau.map((c, j) => mix(c, ['#8fdcf0', '#43b9df', '#2592c9', '#17669f'][j], T.garde === undefined ? .22 : T.garde)), y0 = large ? 398 : 642, s = i + 1, q = large ? .8 : 1, dec = x => T.terre(Math.min(1, Math.max(0, x / t.w0)), t.v) * q, arriere = large ? 500 : 728; g.save(); g.scale(t.k, t.k);
    t.brume = E[2]; if (T.roc) t.roc = T.roc; t.eau(E, { soleil: l.sol, halo: T.halo, force: T.force, s, pente: (.5 - l.sol[0]) * .7, rayons: T.rayons || 7 }); if (!/ciel/.test(T.haut)) t.surface(large ? 74 : 62, '#ffffff', .62, s);
    if (T.haut) T.haut(t); for (const [x, y, n, e, L2] of f.b) t.banc(x, y, n, e, L2, mix(E[2], '#154f80', .5), .42, s);
    const bas = Math.min(dec(0), dec(t.w0 / 2), dec(t.w0)) * .75; t.lointain(y0 + bas - (large ? 26 : 22), (large ? 44 : 34) * (1 + (i % 3) * .5), mix(E[1], E[2], .55), .7, s, (large ? 80 : 56) * (1 + (i % 4) * .3)); t.lointain(y0 + bas - 4, large ? 28 : 22, mix(E[2], E[3], .3), .6, s + 20, large ? 54 : 40); t.banc(t.W * (.3 + .4 * (i % 3) / 2), y0 + bas - (large ? 90 : 70), 7, large ? 46 : 30, large ? 15 : 10, E[3], .3, s + 40);
    t.sable(x => y0 + dec(x) + (large ? 7 : 5) * Math.sin(x / (large ? 120 : 70) + s * 1.9), { s, clair: T.sable ? T.sable[0] : '#fbeedb', fonce: T.sable ? T.sable[1] : '#d3b196' });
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
