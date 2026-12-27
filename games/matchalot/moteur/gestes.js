/* Les gestes communs aux musiques de Matchalot : chanter une ligne, faire courir un accord, le gratter, poser la basse et les percussions.
   AQM.gestes(note, accord, force, mesure) ; chaque partition choisit ses instruments, ses dessins et sa place dans l'espace. */
(function (R, f) { typeof module === "object" && module.exports ? f(require("./aqm.js")) : f(R.AQM); })(typeof self !== "undefined" ? self : this, function (A_) {
  "use strict";
  const { etale, quinte } = A_, SOUFFLE = { flute: 1, violons: 1, violoncelles: 1, clarinette: 1, basson: 1, harmonica: 1, ocarina: 1 }, FORCE = { X: 1.25, x: 0.9, o: 0.58, ",": 0.32 };
  A_.grave = (A) => (A.b > 47 ? A.b - 12 : A.b);
  /* « F C7+F » : un accord par mesure, « a+b » en met deux */
  A_.grille = (s, K, t = 8) => s.trim().split(/\s+/).map((k) => { const [a, b] = k.split("+"); if (!K[a] || (b && !K[b])) throw Error("accord " + k); return b ? [[0, K[a]], [t / 2, K[b]]] : [[0, K[a]]]; });
  A_.gestes = (note, A, r, m, t = 8) => {
    const Z = (a, b) => etale(A, a, b), g = {
      /* une ligne écrite. o : { c place, g couche, o transposition, gl glissé des notes longues, tenue } */
      chant(L, ins, f, o = {}) { L && L.forEach(([i, x, d], n) => note(i, ins, x + (o.o || 0), f * r * (d > 2 ? 1 : i % 2 ? 0.87 : 0.95), SOUFFLE[ins] ? (o.court && d <= 2 ? d * 0.72 : d) : d + (o.tenue == null ? 1 : o.tenue), o.c || 0, o.g || "air", o.gl && (d >= (o.des || 4) || (o.tete && !n)) ? o.gl : 0)); },
      /* l'accord qui court : D = degrés, un par pas (null : silence) */
      court(ins, a, b, D, f, o = {}) { const M = Z(a, b), p = t / D.length; D.forEach((j, i) => { if (j == null) return; const u = i * p, x = M[Math.min(j, M.length - 1)]; note(u, ins, x, f * r * (i === 0 ? 0.95 : (o.acc || []).includes(i) ? 0.84 : 0.63), o.d || 2.4, (o.c || 0) + (o.large ? ((x - (a + b) / 2) / (b - a)) * o.large : 0), o.g || "accomp"); }); },
      /* l'accord gratté ou posé : P = [[quand, force], …] */
      gratte(ins, a, b, N, P, f, o = {}) { const M = Z(a, b).slice(-N); P.forEach(([i, v], q) => M.forEach((x, j) => note(i + (q & 1 && !o.sens ? N - 1 - j : j) * (o.e == null ? 0.045 : o.e), ins, x, f * v * r * (0.8 + 0.06 * j), o.d || 0.75, (o.c || 0) + (o.l || 0) * (j - N / 2), "accomp"))); },
      /* la basse : b fondamentale, q quinte (ou la note qui en tient lieu), h octave */
      basse(P, f, ins = "contrebasse") { const b = A_.grave(A), q = quinte(A); P.forEach(([i, n, v, d]) => note(i, ins, n === "b" ? b : n === "q" ? q : b + 12, v * f * r, d, ins === "tuba" ? -0.12 : 0, "basse")); },
      /* percussions : { numéro: "X.o.x.o." }, une lettre par pas */
      perc(D, f) { for (const n in D) { const s = D[n].replace(/\s/g, ""), p = t / s.length; [...s].forEach((c, i) => FORCE[c] && note(i * p, "perc", +n, FORCE[c] * f, 1, { 0: 0.35, 1: 0.35, 2: -0.28, 3: 0.22, 4: -0.06, 5: 0.05, 6: -0.35, 7: 0.1, 8: -0.3, 9: 0.3, 10: -0.35, 11: 0.3, 12: -0.15, 13: 0.05, 14: -0.1, 15: 0.2, 16: 0.3, 17: -0.35, 18: 0.3 }[n], "rythme")); } },
      Z,
    };
    return g;
  };
});
