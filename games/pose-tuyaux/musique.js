// Pose les tuyaux : « Ça coule de source ». Ré majeur, 92 à la noire. La harpe coule sans s'arrêter, la flûte chante, la clarinette
// lui répond, quelques gouttes de marimba ; au milieu, tout le monde se tait sauf l'eau (harpe en triolets, cordes devant).
// Musique jouée par le code avec quelques vraies notes enregistrées. Moteur, fond et sons : shared/salons/aide-les-poissons/musique.js.
// tuyMu (on, set, vol) : choisie par APLM.theme (theme() et le lobby), dosée par apply() ; tuyMus(on) pour le lecteur de musique.
var tuyMu = APLM.jeu("tuyaux", (({ lire, acc, etale, quinte, ARC }) => {
  const K = acc({
      D: "D3 A3 D4 F#4",
      G: "G2 D3 B3 D4 G4",
      Df: "F#2 D3 A3 D4 F#4",
      A: "A2 E3 A3 C#4 E4",
      As: "A2 E3 A3 D4 E4",
      Em: "E3 B3 D4 G4",
      Bm: "B2 F#3 A3 D4 F#4",
      C: "C3 G3 D4 E4",
      Gb: "B2 G3 D4 G4",
      Gd: "D3 G3 B3 D4 G4",
    }),
    G = "D G D As D G Df A G Df Em A D G Df A G A D D G A Df Bm G A D D G C Gb D Em C Gd As D G Df A G A D D D G Df As".split(" "),
    A1 = lire("F#5/3 E5 D5/2 A4/2 | B4/3 D5 G5/4 | F#5/3 E5 D5/2 F#5/2 | E5/6 r/2 | D5/3 E5 G5/4 | A5/3 F#5 D5/4 | E5/3 F#5 G5/2 E5/2 | E5/3 D5 C#5/3 r"),
    A2 = lire("F#5/3 E5 D5/2 A4/2 | B4/3 D5 G5/4 | F#5/3 E5 D5/2 F#5/2 | E5/6 r/2 | D5/3 E5 G5/4 | A5/3 G5 E5/2 C#5/2 | D5/6 r/2 |"),
    /* la clarinette : longue sous la flûte, puis elle prend la parole quand la flûte respire */
    C1 = lire("| | | r/3 A4 C#5 E5 C#5/2 | | | |"),
    C2 = lire("A4/4 F#4/4 | G4/4 B4/4 | A4/4 F#4/4 | r/3 A4 C#5 E5 C#5/2 | B4/4 D5/4 | C#5/4 A4/4 | F#4/3 G4 A4/2 F#4/2 | D4/4 r/4"),
    BQ = lire("B4 A4 B4 D5/5 | | D5 C#5 D5 F#5/5 | | G5/3 F#5 D5/4 | E5/3 D5 C#5/4 | D5/6 r/2 |"),
    BR = lire("| C#5 B4 C#5 E5/5 | | F#5/2 E5/2 D5/4 | B4/3 A4 B4/4 | C#5/3 B4 A4/4 | A4/3 G4 F#4/4 | r/2 A4 B4 D5/4"),
    CH = lire("B4/6 D5/2 | E5/8 | D5/6 B4/2 | A4/8 | B4/4 E5/4 | G5/4 E5/4 | D5/8 | E5/6 r/2"),
    CI = lire("G4/8 | G4/4 C5/4 | B4/8 | F#4/4 A4/4 | G4/8 | C5/8 | B4/4 G4/4 | A4/4 B4/2 A4/2"),
    A3 = lire("A4/4 F#4/4 | G4/4 B4/4 | A4/3 G4 F#4/2 A4/2 | C#5/6 r/2 | B4/3 C#5 D5/2 B4/2 | C#5/3 B4 A4/4 | A4/3 G4 F#4/4 | r/2 A4 B4 D5/4"),
    /* quatre façons de faire couler le même accord */
    EAU = [
      [0, 2, 3, 4, 5, 4, 3, 2],
      [0, 1, 3, 4, 6, 4, 3, 4],
      [0, 2, 4, 5, 6, 5, 4, 2],
      [0, 1, 2, 3, 4, 5, 6, 4],
    ],
    ACC = [1, 0.62, 0.76, 0.66, 0.86, 0.62, 0.74, 0.58];
  return {
    bpm: 92,
    t: 8,
    mesures: 48,
    sections: [4, 12, 20, 28, 36, 44],
    accords: G.map((k) => [[0, K[k]]]),
    /* dosage du fond, mesure par mesure : cordes, souffle (bois et cor) */
    fond: (m) => (m < 4 ? [0.8, 0.8] : m < 12 ? [0.75, 0.7] : m < 20 ? [0.95, 0.85] : m < 28 ? [0.75, 1.05] : m < 36 ? [1.35, 1] : m < 44 ? [1.1, 1] : [0.85, 0.85]),
    mes(m, tour, p) {
      const A = K[G[m]],
        s = m < 4 ? 0 : m < 44 ? 1 + ((m - 4) >> 3) : 6,
        k = m < 4 ? m : m < 44 ? (m - 4) & 7 : m - 44,
        r = s && s < 6 ? ARC[k] : 0.9,
        H = etale(A, A[0] + (A[0] < 45 ? 12 : 0), 76),
        haut = (j) => H[Math.min(j, H.length - 1)],
        cote = (x) => Math.max(-0.45, Math.min(0.35, (x - 64) / 26)),
        eau = (f, jusque = 8) => EAU[(m + tour) & 3].forEach((j, i) => i < jusque && p.note(i, "harpe", haut(j), f * ACC[i] * r, 5, cote(haut(j)))),
        air = (P, ins, f, c) => P[k] && P[k].forEach(([i, x, d]) => p.note(i, ins, x, f * r * (d > 2 ? 1 : 0.9), d, c)),
        bas = (f, deux = 1) => {
          p.note(0, "basse", A[0], 0.8 * f * r, deux ? 3.4 : 6.5, 0);
          deux && p.note(4, "basse", quinte(A), 0.55 * f * r, 3, 0);
        },
        /* gouttes de bois, jamais sur le temps */
        gouttes = (f, P) => P.forEach(([i, j], q) => p.note(i, "marimba", haut(j), f * r * (q & 1 ? 0.8 : 1), 2.5, 0.42 - 0.12 * (q % 3)));
      if (s === 0 || s === 6) {
        eau(s ? 0.62 - 0.05 * k : 0.6 + 0.04 * k, s && k === 3 ? 6 : 8);
        (s ? k < 3 : k > 0) && bas(0.8, k & 1);
        s === 0 && k > 1 && gouttes(0.5, [[2.5, 5], [5.5, 6]]);
        s === 6 && k === 0 && lire("r/2 F#5/2 E5 D5/3")[0].forEach(([i, x, d]) => p.note(i, "flute", x, 0.5, d, 0.12));
        s === 6 && k === 2 && lire("r/2 A4/2 B4 D5/3")[0].forEach(([i, x, d]) => p.note(i, "clarinette", x, 0.5, d, -0.2));
      } else if (s === 1) {
        eau(0.62);
        bas(0.85, k & 1);
        air(A1, "flute", 0.72, 0.12);
        air(C1, "clarinette", 0.52, -0.25);
        k > 3 && gouttes(0.42, [[2.5, 5], [5.5, 6]]);
      } else if (s === 2) {
        eau(0.62, k === 7 ? 4 : 8);
        bas(0.95);
        air(A2, "flute", 0.76, 0.12);
        air(C2, "clarinette", 0.5, -0.25);
        gouttes(0.5, [[1.5, 4], [3, 6], [5.5, 5], [7, 6]]);
        k === 7 && [62, 64, 66, 69, 71, 74, 76, 78].forEach((x, i) => p.note(4 + i * 0.5, "harpe", x, 0.5 + 0.03 * i, 4, -0.3 + 0.09 * i));
      } else if (s === 3) {
        eau(0.52);
        bas(0.9);
        air(BQ, "clarinette", 0.66, -0.22);
        air(BR, "flute", 0.68, 0.18);
        gouttes(0.5, k & 1 ? [[1.5, 5], [3, 6]] : [[4.5, 5], [6, 6], [7, 4]]);
      } else if (s === 4) {
        /* l'eau seule : triolets de harpe, presque rien d'autre que les cordes */
        const T = [0, 2, 3, 5, 6, 5, 4, 6, 5, 3, 4, 2];
        T.forEach((j, i) => p.note((i * 2) / 3, "harpe", haut(j), (i % 3 ? 0.4 : 0.56) * r, 5, cote(haut(j))));
        bas(0.8, 0);
        air(CH, "flute", 0.66, 0.12);
        air(CI, "clarinette", 0.44, -0.25);
      } else {
        eau(0.66, k === 7 ? 4 : 8);
        bas(1);
        air(k < 7 ? A2 : A1.map(() => []), "flute", 0.8, 0.12);
        air(A3, "clarinette", 0.6, -0.25);
        gouttes(0.54, k & 1 ? [[1.5, 4], [3, 6], [5.5, 5], [7, 6]] : [[2.5, 5], [4.5, 6], [7, 5]]);
        k === 7 && [81, 78, 76, 74, 71, 69, 66, 64].forEach((x, i) => p.note(4 + i * 0.5, "harpe", x, 0.52 - 0.02 * i, 4, 0.3 - 0.08 * i));
      }
    },
  };
})(APLM.ecrire));
function tuyMus(e) {
  "object" == typeof tuyMu && tuyMu.set(e);
}
