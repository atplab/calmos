// Réunis les familles : « D'un bocal à l'autre ». Valse en sol, 104 à la noire. La clarinette chante seule, la flûte la rejoint, les petits
// (kalimba, cordes pincées) sautent d'un bocal à l'autre, et toute la famille finit réunie sur le même air.
// Musique jouée par le code avec quelques vraies notes enregistrées. Moteur, fond et sons : shared/salons/aide-les-poissons/musique.js.
// fmyMu (on, set, vol) : choisie par APLM.theme (theme() et le lobby), dosée par apply() ; fmyMus(on) pour le lecteur de musique.
var fmyMu = APLM.jeu("familles", (({ lire, acc, etale, quinte, ARC }) => {
  const K = acc({
      G: "G2 D3 B3 D4 G4",
      Gb: "B2 G3 D4 G4",
      C: "C3 G3 C4 E4",
      Em: "E3 B3 D4 G4",
      Am: "A2 G3 C4 E4",
      D: "D3 A3 D4 F#4",
      Ds: "D3 A3 D4 G4",
      Gd: "D3 B3 D4 G4",
      F: "F2 C3 A3 C4 F4",
      Ce: "E3 G3 C4 E4",
      Dm: "D3 A3 C4 F4",
      Gs: "G2 D3 C4 D4 G4",
    }),
    THEME = "G Gb C G Em Am Ds D G Gb C C Gd D G G",
    G = `G C G D ${THEME} C D Gb Em C D G G C D Gb Em Am Ds G G C F C G Am F Gs G C F Ce F Dm Gs C D ${THEME} C Gb D G`.split(" "),
    AIR = lire(
      "B4/3 C5 D5/2 | G5/4 D5/2 | E5/3 D5 C5/2 | B4/4 r/2 | G4/3 A4 B4/2 | C5/4 A4/2 | D5/3 B4 A4/2 | A4/4 r/2 | B4/3 C5 D5/2 | G5/4 D5/2 | E5/3 F#5 G5/2 | G5/3 E5 C5/2 | D5/3 B4 G4/2 | A4/3 G4 F#4/2 | G4/5 r |",
    ),
    /* la deuxième voix : à la tierce ou à la sixte, puis elle bouge quand l'air se pose */
    DEUX = lire(
      "G4/3 A4 B4/2 | D5/4 B4/2 | C5/3 B4 G4/2 | G4 A4 B4 D5/3 | E4/3 F#4 G4/2 | A4/4 E4/2 | A4/3 G4 F#4/2 | F#4 G4 A4 D5/3 | G4/3 A4 B4/2 | D5/4 B4/2 | C5/3 D5 E5/2 | E5/3 C5 G4/2 | B4/3 G4 D4/2 | F#4/3 E4 D4/2 | D4 G4 B4 D5/3 |",
    ),
    /* quatre sauts à gauche (cordes pincées), quatre à droite (kalimba) */
    SG = lire("E4 G4 C5/4 | | G4 B4 D5/4 | | G4 C5 E5/4 | | D4 G4 B4/4 | | E4 G4 C5/4 | | G4 B4 D5/4 | | C5 A4 E4/4 | | G4 B4 D5/4 |"),
    SD = lire("| F#5 A5 D5/4 | | G5 E5 B4/4 | | A5 F#5 D5/4 | | B4 D5 G5/4 | | F#5 A5 D5/4 | | G5 E5 B4/4 | | D5 A5 G5/4 | | B4 D5 G5/4"),
    LONG = lire("G4/6 | A4/4 F#4/2 | B4/6 | G4/4 E4/2 | E4/6 | F#4/4 A4/2 | B4/6 | r/6 | C5/6 | A4/4 F#4/2 | D5/6 | B4/4 G4/2 | E5/3 D5 C5/2 | D5/4 A4/2 | B4/6 | r/6"),
    DOUX = lire("G4/4 C5/2 | A4/6 | G4/4 E5/2 | D5/6 | C5/4 E5/2 | F5/3 E5 C5/2 | C5/3 D5 C5/2 | B4/4 r/2 | G4/4 C5/2 | A4/4 C5/2 | E5/3 D5 C5/2 | A4/6 | F5/3 E5 D5/2 | C5/4 D5/2 | C5/6 | D5/5 r"),
    CELL = lire("E4/6 | F4/6 | E4/4 G4/2 | G4/3 F4 D4/2 | E4/6 | A4/6 | G4/6 | G4/4 F4/2 | E4/6 | F4/6 | G4/6 | F4/4 C4/2 | A4/6 | G4/6 | E4/4 G4/2 | F#4/6"),
    FIN = lire("E5/3 D5 C5/2 | D5/3 B4 G4/2 | A4/3 B4 A4/2 | G4/5 r");
  return {
    bpm: 104,
    t: 6,
    lilt: 0.12,
    mesures: 72,
    sections: [4, 12, 20, 28, 36, 44, 52, 60, 68],
    accords: G.map((k) => [[0, K[k]]]),
    fond: (m) => (m < 4 ? [0.75, 0.6] : m < 12 ? [0.7, 0.65] : m < 20 ? [0.9, 0.85] : m < 36 ? [0.85, 0.8] : m < 52 ? [1.3, 0.95] : m < 60 ? [1, 0.95] : m < 68 ? [1.15, 1.05] : [0.85, 0.8]),
    mes(m, tour, p) {
      const A = K[G[m]],
        z = m < 4 ? 0 : m < 20 ? 1 : m < 36 ? 2 : m < 52 ? 3 : m < 68 ? 4 : 5,
        k = m - [0, 4, 20, 36, 52, 68][z],
        r = z && z < 5 ? ARC[k & 7] : 0.95,
        H = etale(A, 55, 79),
        air = (P, ins, f, c, o = 0) => P[k] && P[k].forEach(([i, x, d]) => p.note(i, ins, x + o, f * r * (d > 2 ? 1 : i & 1 ? 0.82 : 0.92), d, c)),
        /* la valse : basse, puis deux petits accords pincés, jamais tout à fait les mêmes */
        valse = (f) => {
          p.note(0, "basse", A[0], 0.8 * f * r, m & 1 ? 2.6 : 4.5, -0.05);
          m & 1 && p.note(4, "basse", quinte(A), 0.42 * f * r, 1.7, -0.05);
          const x = (m + tour) % 4;
          H.slice(0, 3).forEach((y, i) => p.note(2 + i * 0.05, "pizz", y, (0.6 - 0.05 * i) * f * r, 1.6, -0.35));
          x !== 3 && H.slice(1, 3).forEach((y, i) => p.note(4 + i * 0.05, "pizz", y, (0.48 - 0.05 * i) * f * r, 1.5, -0.35));
        },
        perles = (f, P) => P.forEach(([i, j]) => p.note(i, "kalimba", H[Math.min(H.length - 1, j)], f * r, 3, 0.36));
      if (!z) {
        valse(0.9);
        k > 1 && perles(0.46, k === 3 ? [[3, 3], [4, 5], [5, 6]] : [[1, 4], [3, 5], [5, 4]]);
      } else if (z === 1) {
        valse(k < 8 ? 0.85 : 0.95);
        /* un tour sur deux, c'est la flûte qui commence et la clarinette qui la rejoint */
        const X = tour & 1 ? ["flute", "clarinette"] : ["clarinette", "flute"],
          c = tour & 1 ? [0.14, -0.2] : [-0.14, 0.2];
        air(AIR, X[0], 0.76, c[0]);
        k > 7 && air(DEUX, X[1], 0.5, c[1]);
        k < 8 && (k & 3) === 3 && perles(0.5, [[2, 4], [3, 5], [4, 6]]);
        k === 15 && perles(0.52, [[0, 3], [1, 4], [2, 5], [3, 6]]);
      } else if (z === 2) {
        valse(0.8);
        air(SG, "pizz", 0.92, -0.3);
        air(SD, "kalimba", 0.66, 0.34);
        air(LONG, "clarinette", 0.52, -0.05);
        k > 7 && k & 1 && perles(0.34, [[3, 2]]);
      } else if (z === 3) {
        /* couplet en do : la flûte tout près, les cordes devant, la kalimba en arpège */
        p.note(0, "basse", A[0], 0.7 * r, 5, -0.05);
        (k & 1 ? [0, 2, 3, 4, 3, 2] : [1, 2, 4, 3, 4, 2]).forEach((j, i) => i && p.note(i, "kalimba", H[Math.min(H.length - 1, j + 1)], (i & 1 ? 0.36 : 0.44) * r, 3, 0.36 - 0.05 * j));
        air(DOUX, "flute", 0.74, 0.1);
        k > 7 && air(CELL, "clarinette", 0.42, -0.22);
      } else if (z === 4) {
        valse(1);
        air(AIR, "flute", 0.76, 0.14);
        air(DEUX, "clarinette", 0.62, -0.16);
        /* les petits doublent un bout de l'air et font des pirouettes quand il se repose */
        k < 15 && AIR[k].forEach(([i, x, d]) => d > 2 && p.note(i, "kalimba", x, 0.42 * r, 3, 0.36));
        (k & 3) === 3 && k < 15 && perles(0.5, [[3, 5], [4, 6], [5, 5]]);
        k === 15 && perles(0.52, [[0, 3], [1, 4], [2, 5], [3, 6]]);
      } else {
        valse(0.9 - 0.06 * k);
        air(FIN, "clarinette", 0.62 - 0.04 * k, -0.1);
        k === 3 && perles(0.42, [[2, 4], [3, 5], [4, 6]]);
      }
    },
  };
})(APLM.ecrire));
function fmyMus(e) {
  "object" == typeof fmyMu && fmyMu.set(e);
}
