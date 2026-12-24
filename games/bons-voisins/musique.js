// Bons voisins : « Côte à côte ». Fa majeur, 80 à la noire. Le piano, à gauche, pose une question ; le vibraphone, à droite, répond.
// Ils échangent, puis chantent ensemble ; deux petits accords quand ils sont bien : le cœur.
// Musique jouée par le code avec quelques vraies notes enregistrées. Moteur, fond et sons : shared/salons/aide-les-poissons/musique.js.
// vsnMu (on, set, vol) : choisie par APLM.theme (theme() et le lobby), dosée par apply() ; vsnMus(on) pour le lecteur de musique.
var vsnMu = APLM.jeu("voisins", (({ n, lire, acc, etale, quinte, ARC }) => {
  const K = acc({
      F: "F2 C3 A3 C4",
      F9: "F2 C3 A3 C4 G4",
      Fa: "A2 F3 C4 F4",
      Bb: "Bb2 F3 Bb3 D4 F4",
      B2: "Bb2 F3 C4 D4 F4",
      C: "C3 G3 C4 E4",
      Cs: "C3 G3 C4 F4",
      Dm: "D3 A3 C4 F4",
      Gm: "G2 D3 Bb3 D4 F4",
      Am: "A2 E3 G3 C4 E4",
      Eb: "Eb3 Bb3 D4 G4",
    }),
    G = "F Bb F Cs F Bb Fa C Dm Bb Gm C F Bb Fa C Dm Bb Gm+C F Bb C Am Dm Gm C F F B2 Fa Gm Dm B2 Fa Gm Cs F Bb Fa C Dm Bb Gm+C F".split(" "),
    Q1 = lire("r C5 A4 C5 F5/3 E5 | D5/6 r/2 | | | r D5 C5 D5 F5/3 E5 | D5/3 C5 Bb4/4 | Bb4/2 C5/2 D5/2 F5/2 | E5/4 r/4"),
    R1 = lire("| | r C5 A4 C5 G5/3 F5 | E5/6 r/2 | | | G4/4 Bb4/2 D5/2 | G4/4 r/4"),
    Q2 = lire("r C5 A4 C5 F5/3 E5 | D5/6 r/2 | | | r D5 C5 D5 A5/3 G5 | F5/3 D5 Bb4/4 | D5/2 C5/2 Bb4 D5 E5/2 | F5/4 r/4"),
    R2 = lire("| r/4 F4 Bb4 D5/2 | r C5 A4 C5 G5/3 F5 | E5/6 r/2 | | r/4 D5 F5 Bb4/2 | Bb4/3 A4 G4/4 | A4/4 r/4"),
    B1 = lire("Bb4/3 D5 F5/4 | G5/3 E5 C5/4 | C5/3 E5 G5/4 | F5/3 E5 D5/4 | D5/3 F5 A5/2 G5/2 | G5/3 D5 E5/4 | F5/6 r/2 |"),
    B2 = lire("r/4 F4 G4 Bb4/2 | r/4 G4 C5 E5/2 | r/4 E4 G4 C5/2 | r/4 A4 F4 D4/2 | r/4 Bb4 D5 F5/2 | r/4 C5 G4 E4/2 | r/2 A4 C5 F4/4 | r C5 A4 C5 D5/2 C5/2"),
    S1 = lire("D5/4 F5/4 | C5/8 | Bb4/4 D5/4 | A4/8 | D5/4 F5/4 | A5/6 G5/2 | F5/4 D5/4 | C5/6 r/2"),
    LH = [
      [0, 2, 3, 4, 3, 2, 1, 2],
      [0, 1, 3, 2, 4, 3, 2, 3],
      [0, 2, 4, 3, 2, 3, 1, 2],
    ];
  return {
    bpm: 80,
    t: 8,
    lilt: 0.06,
    mesures: 44,
    sections: [4, 12, 20, 28, 36],
    accords: G.map((k) => {
      const [a, b] = k.split("+");
      return b ? [[0, K[a]], [4, K[b]]] : [[0, K[a]]];
    }),
    fond: (m) => (m < 4 ? [0.7, 0.8] : m < 12 ? [0.7, 0.75] : m < 20 ? [0.85, 0.85] : m < 28 ? [1.05, 0.9] : m < 36 ? [1.35, 1.1] : [1, 0.95]),
    mes(m, tour, p) {
      const [a, b] = G[m].split("+"),
        s = m < 4 ? 0 : 1 + ((m - 4) >> 3),
        k = m < 4 ? m : (m - 4) & 7,
        r = s ? ARC[k] : 0.92,
        ins = (P, i_, f) => P[k] && P[k].forEach(([i, x, d]) => p.note(i, i_, x, f * r * (d > 2 ? 1 : i & 1 ? 0.88 : 0.95), d > 3 ? d + 1 : d + 0.4, i_ === "piano" ? -0.2 : 0.3)),
        /* main gauche : elle égrène l'accord, plus ou moins serré */
        main = (f, dense = 1) => {
          const F = LH[(m + (tour & 1)) % 3];
          F.forEach((j, i) => {
            if (!dense && i & 1 && i !== 3) return;
            const A = K[b && i > 3 ? b : a],
              H = etale(A, A[0], 67),
              e = b && i === 4 ? 0 : j;
            p.note(i, "piano", H[Math.min(e, H.length - 1)], f * r * (i ? (i & 1 ? 0.52 : 0.62) : 0.9), i ? 2.6 : 5, -0.4 + 0.05 * j);
          });
        },
        bas = (f) => {
          p.note(0, "basse", K[a][0], 0.72 * f * r, b ? 3.2 : 5, 0);
          b ? p.note(4, "basse", K[b][0], 0.62 * f * r, 3.2, 0) : m & 1 && p.note(5, "basse", quinte(K[a]), 0.44 * f * r, 2.4, 0);
        },
        coeur = (i, x, y, f = 0.42) => {
          [0, 1].forEach((j) => {
            p.note(i + j, "vibra", x, f * (j ? 0.8 : 1), j ? 4 : 0.9, 0.42);
            p.note(i + j, "vibra", y, f * (j ? 0.64 : 0.8), j ? 4 : 0.9, 0.22);
          });
        };
      if (!s) {
        main(0.62 + 0.03 * k, k > 1);
        k > 1 && bas(0.8);
        k === 1 && lire("r/4 F5/2 D5/2")[0].forEach(([i, x, d]) => p.note(i, "vibra", x, 0.42, d + 2, 0.3));
        k === 3 && lire("r/2 G4 A4 C5/4")[0].forEach(([i, x, d]) => p.note(i, "vibra", x, 0.42, d + 1, 0.3));
      } else if (s === 1) {
        /* un tour sur deux, c'est l'autre qui commence */
        const X = tour & 1 ? ["vibra", "piano"] : ["piano", "vibra"],
          f = (x) => (x === "piano" ? 0.82 : 0.64);
        main(0.6, k > 1);
        bas(0.85);
        ins(Q1, X[0], f(X[0]));
        ins(R1, X[1], f(X[1]) * (k > 5 ? 0.8 : 1));
        k === 7 && coeur(4, n("G5"), n("E5"));
      } else if (s === 2) {
        main(0.64);
        bas(0.95);
        ins(Q2, "vibra", 0.68);
        ins(R2, "piano", 0.78);
        k === 7 && coeur(4, n("A5"), n("F5"));
      } else if (s === 3) {
        main(0.62);
        bas(1);
        ins(B1, "vibra", 0.68);
        ins(B2, "piano", 0.68);
      } else if (s === 4) {
        /* ils se taisent un peu, l'un contre l'autre : les cordes chantent */
        const A = K[a],
          H = etale(A, A[0] + (A[0] < 46 ? 12 : 0), 72);
        bas(0.75);
        [0, 2, 4, 6].forEach((i, q) => p.note(i, "piano", H[[0, 2, 4, 3][q]] || H[H.length - 1], (q ? 0.4 : 0.52) * r, 3.4, -0.35 + 0.08 * q));
        ins(S1, "vibra", 0.6);
        k === 3 && coeur(6, n("C5"), n("A4"), 0.34);
      } else {
        main(0.66);
        bas(1);
        /* ensemble : le piano reprend l'air à la sixte en dessous */
        ins(Q2, "vibra", 0.7);
        k > 1 && k < 4 && ins(R2, "vibra", 0.68);
        const Z = ["r A4 F4 A4 D5/3 C5", "Bb4/6 r/2", "r A4 F4 A4 C5/3 A4", "G4/6 r/2", "r F4 D4 F4 C5/3 A4", "D5/3 Bb4 F4/4", "Bb4/3 A4 G4 Bb4 C5/2", "A4/4 r/4"][k];
        lire(Z)[0].forEach(([i, x, d]) => p.note(i, "piano", x, 0.62 * r, d + 0.4, -0.2));
        k === 7 && coeur(4, n("A5"), n("F5"), 0.4);
      }
    },
  };
})(APLM.ecrire));
function vsnMus(e) {
  "object" == typeof vsnMu && vsnMu.set(e);
}
