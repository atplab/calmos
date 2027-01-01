/* Fusion à gogo, le verger : les dix fruits, chacun avec sa vraie forme. Même forme que ../eau/objets.js.
   FRUITS prend la place de OBJ le temps d'une partie au verger (univers) ; le 10 est la fleur, qui va avec tout. Mêmes rayons qu'en mer,
   donc mêmes durées de partie.
   La tige et les feuilles sont derrière : elles ne comptent pas dans ce qui se touche. */
const TIGE = "#7a5a34";
/* une feuille, du point (x, y) vers rot : l de long, w de large */
const feuilleF = (c, x, y, l, w, rot, col = "#5fb95a") => {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(l * 0.28, -w * 1.15, l * 0.74, -w, l, 0);
  c.bezierCurveTo(l * 0.7, w * 0.72, l * 0.26, w * 0.8, 0, 0);
  const g = c.createLinearGradient(0, -w, 0, w);
  g.addColorStop(0, clair(col, 0.36));
  g.addColorStop(0.5, col);
  g.addColorStop(1, mix(col, "#1c5a4c", 0.45));
  c.fillStyle = g;
  c.fill();
  trait(c, [l * 0.06, 0, l * 0.5, -w * 0.12, l * 0.88, 0], Math.max(0.8, w * 0.11), "rgba(236,255,214,.6)");
  c.restore();
};
const tigeF = (c, L, w, col = TIGE) => {
  trait(c, L, w, mix(col, "#3a2440", 0.25));
  trait(c, L.map((v, i) => (i % 2 ? v : v - w * 0.16)), w * 0.45, clair(col, 0.32));
};
/* le reflet d'une peau lisse */
const lustre = (c, x, y, r, a = 0.8, rot = -0.7) => {
  halo(c, x, y, r * 1.5, "#ffffff", a * 0.55);
  c.fillStyle = `rgba(255,255,255,${a})`;
  ell(c, x, y, r * 0.62, r * 0.34, rot);
  c.fill();
};
const visageF = (c, o, y, e, r, j = 1) => {
  joues(c, [[-e * 1.72, y + r * 1.15], [e * 1.72, y + r * 1.15]], r * 1.35 * j);
  yeux(c, o, [[-e, y], [e, y]], r);
  bouche(c, o, 0, y + r * 1.28, r * 0.86);
};
const FRUITS = [
  {
    nom: "Cerise",
    r: 13,
    lueur: "#ffb3bd",
    droit: 5,
    boules: [[0, 0, 48]],
    derriere(c) {
      piece(c, "f0t", 13, "", [-14, -92, 66, 66], (c) => {
        tigeF(c, [0, -36, 2, -66, 22, -84], 6);
        feuilleF(c, 19, -80, 32, 12, 0.42);
      });
    },
    corps(c, o) {
      piece(c, "f0", 13, "", [-50, -50, 100, 100], (c) => {
        c.beginPath();
        c.moveTo(0, -38);
        c.bezierCurveTo(18, -52, 49, -44, 49, -4);
        c.bezierCurveTo(49, 30, 24, 49, 0, 49);
        c.bezierCurveTo(-24, 49, -49, 30, -49, -4);
        c.bezierCurveTo(-49, -44, -18, -52, 0, -38);
        c.closePath();
        tendre(c, "#e8354f", [-49, -48, 98, 97], { l: 0.4, lx: 0.36, ly: 0.28, om: 0.4, f: (c) => halo(c, 0, -40, 20, "#8c1238", 0.6) });
        lustre(c, -24, -22, 14, 0.9);
      });
      visageF(c, o, 4, 15, 9.5);
    },
  },
  {
    nom: "Fraise",
    r: 18,
    lueur: "#ffb0a4",
    droit: 5,
    boules: [[-13, -10, 31], [13, -10, 31], [0, 20, 25]],
    corps(c, o) {
      piece(c, "f1", 18, "", [-50, -62, 100, 112], (c) => {
        c.beginPath();
        c.moveTo(0, -36);
        c.bezierCurveTo(20, -46, 47, -34, 45, -8);
        c.bezierCurveTo(43, 20, 18, 47, 0, 47);
        c.bezierCurveTo(-18, 47, -43, 20, -45, -8);
        c.bezierCurveTo(-47, -34, -20, -46, 0, -36);
        c.closePath();
        tendre(c, "#f4484c", [-46, -42, 92, 90], { l: 0.36, lx: 0.36, ly: 0.26, om: 0.34 });
        for (const [x, y] of [[-32, -14], [-34, 5], [-20, 22], [-7, 34], [9, 34], [21, 21], [34, 4], [32, -15], [-16, -21], [16, -21], [0, -24]]) {
          c.fillStyle = "rgba(150,22,46,.4)";
          ell(c, x + 0.5, y + 0.9, 2.5, 3.5, -x * 0.012);
          c.fill();
          c.fillStyle = "#ffe08a";
          ell(c, x, y, 1.8, 2.8, -x * 0.012);
          c.fill();
        }
        lustre(c, -25, -23, 9, 0.6);
        /* le collet : des feuilles couchées sur la fraise, et sa petite tige */
        tigeF(c, [0, -36, 1, -48, 7, -57], 5, "#7fae4a");
        for (const [a, l] of [[2.75, 30], [0.39, 30], [2.2, 24], [0.94, 24], [1.57, 18]]) feuilleF(c, 0, -37, l, 7.5, a, "#58b152");
      });
      visageF(c, o, 0, 12.5, 7.4);
    },
  },
  {
    nom: "Raisin",
    r: 23,
    lueur: "#d6b4ff",
    droit: 5,
    boules: [[-19, -14, 28], [19, -14, 28], [0, 20, 27]],
    derriere(c) {
      piece(c, "f2t", 23, "", [-34, -68, 70, 44], (c) => {
        tigeF(c, [0, -36, 0, -52, 7, -62], 5);
        feuilleF(c, 1, -44, 31, 11, -0.35);
        feuilleF(c, 0, -42, 28, 10, -2.7);
      });
    },
    corps(c, o) {
      piece(c, "f2", 23, "", [-52, -48, 104, 100], (c) => {
        /* la grappe : de l'arrière vers l'avant, le grain du milieu porte le visage */
        for (const [x, y, r] of [[-16, -28, 16], [16, -28, 16], [0, -30, 15], [-33, -13, 16], [33, -13, 16], [-25, 11, 16], [25, 11, 16], [-13, 27, 15.5], [14, 27, 15.5], [0, 37, 12.5], [0, 0, 26]]) {
          rond(c, x, y, r);
          tendre(c, "#8a5fdc", [x - r, y - r, r * 2, r * 2], { l: 0.46, lx: 0.36, ly: 0.28, om: 0.44, g: 0 });
          lustre(c, x - r * 0.36, y - r * 0.44, r * 0.32, 0.62);
        }
      });
      visageF(c, o, 0, 9.5, 6.2, 0.86);
    },
  },
  {
    nom: "Clémentine",
    r: 29,
    lueur: "#ffd59a",
    droit: 5,
    boules: [[-6, 1, 42], [6, 1, 42]],
    derriere(c) {
      piece(c, "f3t", 29, "", [-10, -68, 52, 36], (c) => feuilleF(c, 0, -38, 36, 11, -0.62));
    },
    corps(c, o) {
      piece(c, "f3", 29, "", [-51, -46, 102, 92], (c) => {
        c.beginPath();
        c.moveTo(0, -39);
        c.bezierCurveTo(26, -46, 49, -26, 49, 1);
        c.bezierCurveTo(49, 29, 27, 44, 0, 44);
        c.bezierCurveTo(-27, 44, -49, 29, -49, 1);
        c.bezierCurveTo(-49, -26, -26, -46, 0, -39);
        c.closePath();
        tendre(c, "#ff9f2e", [-49, -43, 98, 87], { l: 0.42, lx: 0.38, ly: 0.26, om: 0.3 });
        c.save();
        c.clip();
        for (let i = 0; i < 46; i++) {
          const a = i * 2.4,
            r = 8 + Math.sqrt(i / 46) * 38;
          c.fillStyle = i % 2 ? "rgba(190,84,10,.2)" : "rgba(255,240,190,.34)";
          rond(c, Math.cos(a) * r, 1 + Math.sin(a) * r * 0.88, 1.1);
          c.fill();
        }
        for (const s of [-1, -0.45, 0.45, 1]) trait(c, [s * 3, -37, s * 11, -34, s * 17, -27], 1.4, "rgba(180,80,10,.26)");
        c.restore();
        c.fillStyle = "#6f9a48";
        ell(c, 0, -38, 5, 3);
        c.fill();
        lustre(c, -25, -20, 11, 0.7);
      });
      visageF(c, o, 0, 12.5, 6.4);
    },
  },
  {
    nom: "Kaki",
    r: 35,
    lueur: "#ffbe94",
    droit: 5,
    boules: [[-12, 3, 38], [12, 3, 38]],
    corps(c, o) {
      piece(c, "f4", 35, "", [-53, -52, 106, 96], (c) => {
        c.beginPath();
        c.moveTo(0, -33);
        c.bezierCurveTo(26, -43, 51, -26, 51, 3);
        c.bezierCurveTo(51, 28, 29, 41, 0, 41);
        c.bezierCurveTo(-29, 41, -51, 28, -51, 3);
        c.bezierCurveTo(-51, -26, -26, -43, 0, -33);
        c.closePath();
        tendre(c, "#f57433", [-51, -38, 102, 79], { l: 0.4, lx: 0.36, ly: 0.24, om: 0.34 });
        c.save();
        c.clip();
        for (const s of [-1, 1]) trait(c, [s * 8, -34, s * 34, -20, s * 38, 14], 5, "rgba(255,214,150,.18)");
        c.restore();
        lustre(c, -30, -15, 11, 0.7);
        /* le calice : quatre feuilles gris-vert, posées à plat */
        for (const [x, y, a, l] of [[0, -30, -2.86, 25], [0, -30, -0.28, 25], [0, -31, 2.62, 21], [0, -31, 0.52, 21]]) feuilleF(c, x, y, l, 9.5, a, "#7fa663");
        tigeF(c, [0, -32, 0, -40, 1, -47], 6.4);
      });
      visageF(c, o, 6, 12, 5.9);
    },
  },
  {
    nom: "Pomme",
    r: 42,
    lueur: "#ffb0a8",
    droit: 5,
    boules: [[-11, 1, 38], [11, 1, 38]],
    derriere(c) {
      piece(c, "f5t", 42, "", [-8, -64, 42, 40], (c) => {
        tigeF(c, [0, -30, 0, -44, 6, -56], 4.4);
        feuilleF(c, 2, -42, 28, 9, -0.5);
      });
    },
    corps(c, o) {
      piece(c, "f5", 42, "", [-50, -46, 100, 92], (c) => {
        c.beginPath();
        c.moveTo(0, -31);
        c.bezierCurveTo(12, -46, 49, -44, 49, -6);
        c.bezierCurveTo(49, 24, 30, 45, 12, 41);
        c.bezierCurveTo(5, 39.4, -5, 39.4, -12, 41);
        c.bezierCurveTo(-30, 45, -49, 24, -49, -6);
        c.bezierCurveTo(-49, -44, -12, -46, 0, -31);
        c.closePath();
        tendre(c, "#e8404a", [-49, -42, 98, 84], {
          l: 0.4, lx: 0.36, ly: 0.26, om: 0.38,
          f(c) {
            halo(c, 26, 26, 40, "#ffd36a", 0.55);
            halo(c, 0, -31, 17, "#7e1a30", 0.6);
            for (let i = 0; i < 13; i++) trait(c, [-40 + i * 6.6, -34 + Math.abs(i - 6) * 2, -44 + i * 7.3, -10, -41 + i * 6.8, 16], 1.1, "rgba(255,226,160,.2)");
          },
        });
        lustre(c, -28, -20, 11, 0.75);
        taches(c, "#fff0c8", 0.55, [[18, -20, 1.2], [30, -6, 1.1], [24, 14, 1.2], [-30, 16, 1.1], [-18, 28, 1.1], [10, 30, 1.2], [34, 8, 1]]);
      });
      visageF(c, o, 0, 11.5, 5.6);
    },
  },
  {
    nom: "Pêche",
    r: 50,
    lueur: "#ffd0b8",
    droit: 5,
    boules: [[-7, 0, 41], [7, 2, 41]],
    derriere(c) {
      piece(c, "f6t", 50, "", [-34, -62, 70, 34], (c) => {
        feuilleF(c, 1, -36, 31, 8, -0.42);
        feuilleF(c, -1, -36, 26, 7.5, -2.62, "#6cc060");
      });
    },
    corps(c, o) {
      piece(c, "f6", 50, "", [-50, -46, 100, 94], (c) => {
        c.beginPath();
        c.moveTo(2, -35);
        c.bezierCurveTo(22, -46, 48, -32, 48, 0);
        c.bezierCurveTo(48, 28, 24, 43, 3, 45);
        c.bezierCurveTo(-24, 43, -48, 28, -48, 0);
        c.bezierCurveTo(-48, -32, -20, -46, 2, -35);
        c.closePath();
        tendre(c, "#ffb48c", [-48, -42, 96, 87], {
          l: 0.5, lx: 0.4, ly: 0.3, om: 0.2,
          f(c) {
            halo(c, 34, 10, 46, "#f4587a", 0.55);
            halo(c, -40, 26, 36, "#ff8a6a", 0.4);
            halo(c, -12, -22, 34, "#fff2d0", 0.6);
            halo(c, 1, -36, 13, "#b0504c", 0.6);
          },
        });
        /* le pli, du creux de la tige jusque sur le côté */
        trait(c, [2, -35, 26, -26, 27, 2], 2.6, "rgba(190,64,86,.36)");
        trait(c, [5, -35, 29.5, -26, 30, 2], 1.4, "rgba(255,240,226,.5)");
        halo(c, -26, -20, 17, "#ffffff", 0.5);
      });
      visageF(c, o, 2, 11, 5.2);
    },
  },
  {
    nom: "Ananas",
    r: 58,
    lueur: "#ffe39a",
    droit: 7,
    boules: [[0, 4, 33], [0, 18, 32], [0, -34, 14]],
    derriere(c) {
      piece(c, "f7t", 58, "", [-34, -62, 68, 44], (c) => {
        for (const [a, l, w] of [[-2.75, 27, 5], [-0.39, 27, 5], [-2.35, 31, 5.4], [-0.79, 31, 5.4], [-1.98, 33, 5.6], [-1.16, 33, 5.6], [-1.57, 36, 6]]) feuilleF(c, 0, -24, l, w, a, "#4faa66");
      });
    },
    corps(c, o) {
      piece(c, "f7", 58, "", [-38, -32, 76, 86], (c) => {
        c.beginPath();
        c.moveTo(0, -29);
        c.bezierCurveTo(24, -29, 35, -12, 35, 13);
        c.bezierCurveTo(35, 37, 20, 50, 0, 50);
        c.bezierCurveTo(-20, 50, -35, 37, -35, 13);
        c.bezierCurveTo(-35, -12, -24, -29, 0, -29);
        c.closePath();
        tendre(c, "#f7b93a", [-35, -29, 70, 79], {
          l: 0.44, lx: 0.38, ly: 0.28, om: 0.34,
          f(c) {
            /* les écailles : deux familles de traits courbes, un petit point au milieu de chaque losange */
            for (let i = -7; i < 9; i++) {
              trait(c, [-44, i * 11 - 6, 0, i * 11 + 14, 44, i * 11 + 42], 1.7, "rgba(170,92,16,.38)");
              trait(c, [44, i * 11 - 6, 0, i * 11 + 14, -44, i * 11 + 42], 1.7, "rgba(170,92,16,.38)");
            }
          },
        });
        halo(c, 0, 10, 25, "#ffdf86", 0.85);
        halo(c, -18, -12, 14, "#ffffff", 0.5);
        /* les feuilles basses retombent sur son front */
        for (const [a, l] of [[2.85, 17], [0.29, 17], [2.3, 13], [0.84, 13], [1.57, 9]]) feuilleF(c, 0, -28, l, 4.4, a, "#63b870");
      });
      visageF(c, o, 7, 9.4, 4.6);
    },
  },
  {
    nom: "Melon",
    r: 67,
    lueur: "#dcf5b4",
    droit: 6,
    boules: [[-3, 0, 45], [3, 0, 45]],
    derriere(c) {
      piece(c, "f8t", 67, "", [-14, -62, 32, 22], (c) => {
        tigeF(c, [0, -42, 0, -50, 2, -55], 4.6, "#8fae5a");
        tigeF(c, [-8, -57, 2, -54, 12, -58], 3.6, "#8fae5a");
      });
    },
    corps(c, o) {
      piece(c, "f8", 67, "", [-50, -48, 100, 96], (c) => {
        ell(c, 0, 0, 48.5, 46);
        tendre(c, "#b4d873", [-48.5, -46, 97, 92], {
          l: 0.46, lx: 0.38, ly: 0.26, om: 0.36,
          f(c) {
            halo(c, 0, -44, 12, "#5a7d3a", 0.5);
            /* les côtes, puis la broderie de la peau */
            for (const s of [-1, 1]) for (const x of [13, 31]) trait(c, [0, -47, s * x * 1.9, 0, 0, 47], 3, "rgba(82,130,58,.26)");
            c.strokeStyle = "rgba(246,250,214,.62)";
            c.lineWidth = 1;
            for (let i = 0; i < 70; i++) {
              const a = i * 2.39996,
                r = Math.sqrt(i / 70) * 46,
                x = Math.cos(a) * r,
                y = Math.sin(a) * r * 0.95,
                q = rnd(i) * 3;
              c.beginPath();
              c.moveTo(x, y);
              c.quadraticCurveTo(x + Math.cos(q) * 5, y + Math.sin(q) * 5, x + Math.cos(q + 0.7) * 9, y + Math.sin(q + 0.7) * 9);
              c.stroke();
            }
          },
        });
        halo(c, 0, 6, 27, "#cdea92", 0.95);
        lustre(c, -26, -24, 9, 0.6);
      });
      visageF(c, o, 4, 10, 4.6);
    },
  },
  {
    nom: "Pastèque",
    r: 78,
    lueur: "#b6f0a8",
    droit: 6,
    boules: [[-9, 0, 41], [9, 0, 41]],
    derriere(c) {
      piece(c, "f9t", 78, "", [-6, -56, 30, 24], (c) => tigeF(c, [0, -38, 1, -48, 10, -50], 3.6, "#7fa650"));
    },
    corps(c, o) {
      piece(c, "f9", 78, "", [-52, -44, 104, 88], (c) => {
        ell(c, 0, 0, 50, 42);
        tendre(c, "#57b45c", [-50, -42, 100, 84], {
          l: 0.4, lx: 0.38, ly: 0.24, om: 0.4,
          f(c) {
            /* les bandes, à bords ondulés, qui se rejoignent à la tige et à la fleur */
            c.fillStyle = "rgba(24,92,60,.62)";
            for (const x of [-86, -52, -18, 18, 52, 86]) {
              c.beginPath();
              c.moveTo(0, -43);
              for (const s of [-1, 1])
                for (let j = 0; j <= 14; j++) {
                  const u = s < 0 ? j / 14 : 1 - j / 14,
                    a = u * PI,
                    w = (2.2 + 3.6 * Math.sin(a)) * (1 + 0.36 * Math.sin(u * 26 + x + s));
                  c.lineTo((x * Math.sin(a)) / 1.72 + s * w, -43 * Math.cos(a));
                }
              c.closePath();
              c.fill();
            }
          },
        });
        halo(c, 0, 5, 24, "#7ccb74", 0.8);
        lustre(c, -27, -21, 9, 0.6);
      });
      visageF(c, o, 3, 9.6, 4.3);
    },
  },
  {
    nom: "Fleur",
    r: 20,
    lueur: "#ffe9f2",
    droit: 5,
    boules: [[0, 0, 44]],
    corps(c, o) {
      const p = 1 + Math.sin(o.t * 3) * 0.03;
      halo(c, 0, 0, 92, "#ffd6ea", 0.75);
      c.save();
      c.scale(p, p);
      piece(c, "f10", 20, "", [-56, -56, 112, 112], (c) => fleurP(c, 0, 0, 52, 1));
      joues(c, [[-15, 8], [15, 8]], 8);
      yeux(c, o, [[-8.5, 0], [8.5, 0]], 5.6);
      bouche(c, o, 0, 7, 4.8);
      c.restore();
    },
  },
];
/* une fleur de pommier : cinq pétales blancs et roses, vue de face ; o = ouverte, de 0 à 1 ; coeur = 1 : un gros cœur pour un visage */
function fleurP(c, x, y, r, coeur = 0, rot = 0, o = 1, col = "#ff9cc4") {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  for (let i = 0; i < 5; i++) {
    c.save();
    c.rotate((i * TAU) / 5 - PI / 2);
    c.beginPath();
    const w = r * 0.5 * (0.4 + 0.6 * o);
    c.moveTo(r * 0.08, 0);
    c.bezierCurveTo(r * 0.26, -w * 1.25, r * 0.82, -w * 1.35, r * 0.98, -w * 0.36);
    c.quadraticCurveTo(r * 0.99, -w * 0.1, r * 0.93, 0);
    c.quadraticCurveTo(r * 0.99, w * 0.1, r * 0.98, w * 0.36);
    c.bezierCurveTo(r * 0.82, w * 1.35, r * 0.26, w * 1.25, r * 0.08, 0);
    const g = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    g.addColorStop(0, col);
    g.addColorStop(0.55, clair(col, 0.62));
    g.addColorStop(1, "#ffffff");
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = al(mix(col, "#a04a90", 0.4), 0.28);
    c.lineWidth = r * 0.025;
    c.stroke();
    c.restore();
  }
  if (coeur) {
    rond(c, 0, 1, r * 0.42);
    const g = c.createRadialGradient(-r * 0.1, -r * 0.1, 1, 0, 0, r * 0.44);
    g.addColorStop(0, "#fff3b8");
    g.addColorStop(1, "#ffc654");
    c.fillStyle = g;
    c.fill();
  } else {
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      trait(c, [0, 0, Math.cos(a) * r * 0.1, Math.sin(a) * r * 0.12, Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24], r * 0.03, "rgba(214,96,130,.6)");
      c.fillStyle = "#ffcf5a";
      rond(c, Math.cos(a) * r * 0.27, Math.sin(a) * r * 0.27, r * 0.055);
      c.fill();
    }
    rond(c, 0, 0, r * 0.09);
    c.fillStyle = "#f7e08a";
    c.fill();
  }
  c.restore();
}
/* la mer (0) ou le verger (1) : quels objets, et dans quel sens ils tombent */
const MARINS = OBJ;
/* 11 : un glaçon. Un fruit dort dedans (GLACE_K) ; deux fusions le font fondre. o.fond = combien l'ont déjà réchauffé, o.ouv = il fond */
FRUITS.push({
  nom: "Glaçon",
  r: 27,
  lueur: "#dff4ff",
  droit: 0,
  boules: [[-17, -17, 25], [17, -17, 25], [-17, 17, 25], [17, 17, 25]],
  corps(c, o) {
    const u = o.ouv || 0;
    c.save();
    c.globalAlpha *= 1 - u;
    halo(c, 0, 0, 74, "#dff4ff", 0.5);
    c.restore();
    c.save();
    c.scale(0.62 + 0.3 * u, 0.62 + 0.3 * u);
    dessineObjetIci(c, 3, { ...o, k: u ? 1 : 0, joie: u });
    c.restore();
    c.save();
    c.globalAlpha *= 1 - u * u;
    piece(c, "f11g", 27, "", [-48, -48, 96, 96], (c) => {
      c.beginPath();
      c.roundRect(-42, -42, 84, 84, 20);
      const g = c.createLinearGradient(-42, -42, 42, 42);
      g.addColorStop(0, "rgba(255,255,255,.82)");
      g.addColorStop(0.35, "rgba(214,240,255,.5)");
      g.addColorStop(1, "rgba(132,190,240,.72)");
      c.fillStyle = g;
      c.fill();
      c.lineWidth = 3.4;
      c.strokeStyle = "rgba(255,255,255,.95)";
      c.stroke();
      c.beginPath();
      c.roundRect(-35, -35, 70, 70, 15);
      c.lineWidth = 2;
      c.strokeStyle = "rgba(160,210,248,.8)";
      c.stroke();
      trait(c, [-30, 6, -32, -26, -4, -31], 7, "rgba(255,255,255,.75)");
      trait(c, [30, 14, 30, 28, 18, 30], 5, "rgba(255,255,255,.45)");
    });
    if (o.fond) {
      trait(c, [-6, -41, -2, -26, -12, -14, -4, -6, -10, 4], 2.6, "rgba(255,255,255,.95)");
      trait(c, [-12, -14, -22, -12, -28, -4], 2.2, "rgba(255,255,255,.9)");
      trait(c, [41, 8, 26, 10, 20, 20, 14, 26, 16, 36], 2.4, "rgba(255,255,255,.9)");
    }
    c.restore();
  },
});
/* un fruit peint sur place, à la taille des autres (rayon 50), dans un autre */
function dessineObjetIci(c, k, o) {
  FRUITS[k].derriere && FRUITS[k].derriere(c, o);
  FRUITS[k].corps(c, o);
}
function univers(v) {
  MONDE.sens = v ? 1 : -1;
  const O = v ? FRUITS : MARINS;
  if (OBJ === O) return;
  OBJ = O;
  SIL.clear();
  FORMES.clear();
  FILE = [];
}
