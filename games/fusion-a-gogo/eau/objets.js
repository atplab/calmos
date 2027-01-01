/* Fusion à gogo, les dix objets de Sous l'eau, chacun avec sa vraie forme.
   Une unité de dessin = un cinquantième du rayon de l'objet. boules = ce qui se touche vraiment (x, y, rayon).
   derriere(c, o) = ce qui flotte derrière tout le monde (filaments, bras) ; corps(c, o) = le reste.
   o = { t, vx, vy, k (œil ouvert de 0 à 1), rx, ry (où il regarde), joie, choc, gonfle } */
const ENCRE = "rgba(40,24,92,.85)";
/* une pièce peinte une fois, à la finesse de l'écran, puis reposée à chaque image */
let PIECES = new Map(); /* pont.js en prend une autre le temps de peindre pour le bocal */
let FIN = 3; /* pixels par unité du monde */
function piece(c, cle, r, col, b, f, mg = 4) {
  const k = cle + "|" + col + "|" + r;
  let I = PIECES.get(k);
  const w = b[2] + 2 * mg,
    h = b[3] + 2 * mg;
  if (!I) {
    const px = Math.min(5, Math.max(0.4, (r / 50) * FIN * 1.12)),
      K0 = K;
    I = toile(Math.ceil(w * px), Math.ceil(h * px));
    const q = I.getContext("2d");
    K = px;
    q.scale(I.width / w, I.height / h);
    q.translate(mg - b[0], mg - b[1]);
    f(q);
    K = K0;
    PIECES.set(k, I);
  }
  c.drawImage(I, b[0] - mg, b[1] - mg, w, h);
}
const yeux = (c, o, L, r) => {
  for (const [x, y] of L) oeilF(c, x + o.rx * r * 0.22, y + o.ry * r * 0.22, r * (1 + 0.14 * o.choc), o.k);
};
/* o.joie : sourire ; o.choc : petite bouche ronde */
const bouche = (c, o, x, y, w) => {
  c.lineCap = "round";
  if (o.choc > 0.45) {
    c.fillStyle = "#6a3478";
    ell(c, x, y + w * 0.1, w * 0.34, w * 0.42);
    return c.fill();
  }
  c.beginPath();
  c.arc(x, y - w * (0.62 + 0.1 * o.joie), w, 0.55 - 0.2 * o.joie, PI - 0.55 + 0.2 * o.joie);
  c.strokeStyle = ENCRE;
  c.lineWidth = Math.max(1.6, w * 0.3);
  c.stroke();
};
const joues = (c, L, r) => {
  for (const [x, y] of L) halo(c, x, y, r, "#ff8fb0", 0.55);
};
/* taches douces à places fixes */
const taches = (c, col, a, L) => {
  c.fillStyle = al(col, a);
  for (const [x, y, r, q] of L) {
    ell(c, x, y, r, r * (q || 0.8), 0.3);
    c.fill();
  }
};
/* la matière des objets : lisse et claire, presque sans marbrures (elles faisaient peau mouillée) */
const tendre = (c, col, b, o = {}) => chair(c, col, b, { ...o, g: (o.g ?? 0.6) * 0.16, om: (o.om ?? 0.42) * 0.72, r: 0.6 });
const arcs2 = (c, L) => {
  c.lineCap = "round";
  for (const [x, y, r, a, b, w, k] of L) {
    c.beginPath();
    c.arc(x, y, r, PI * a, PI * b);
    c.lineWidth = w;
    c.strokeStyle = k;
    c.stroke();
  }
};
/* le bord de irise : rose, blanc, bleu, lilas, en tournant */
const irise = (c, x, y, a = 1) => {
  const g = c.createConicGradient(-0.6, x, y);
  [[0, "#ffc3e4"], [0.16, "#ffffff"], [0.34, "#9fe6ff"], [0.5, "#c3b4ff"], [0.68, "#ffffff"], [0.84, "#a8f3ee"], [1, "#ffc3e4"]].forEach(([t, k]) => g.addColorStop(t, al(k, a)));
  return g;
};
const savon2 = (c, x, y, r, w, coeur) => {
  rond(c, x, y, r + w * 0.5 + 2);
  c.fillStyle = "rgba(28,50,150,.5)";
  c.fill();
  rond(c, x, y, r);
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = "#000";
  c.fill();
  c.restore();
  const g = c.createRadialGradient(x - r * 0.15, y - r * 0.2, r * 0.2, x, y, r);
  coeur.forEach(([t, k]) => g.addColorStop(t, k));
  c.fillStyle = g;
  c.fill();
  /* le bord fond vers le dedans, sans marche */
  const T = toile(256, 256),
    q = T.getContext("2d"),
    m = q.createRadialGradient(128, 128, 60, 128, 128, 128);
  q.fillStyle = irise(q, 128, 128);
  q.fillRect(0, 0, 256, 256);
  m.addColorStop(0, "rgba(0,0,0,0)");
  m.addColorStop(0.45, "rgba(0,0,0,.16)");
  m.addColorStop(0.78, "rgba(0,0,0,.52)");
  m.addColorStop(1, "rgba(0,0,0,.95)");
  q.globalCompositeOperation = "destination-in";
  q.fillStyle = m;
  q.beginPath();
  q.arc(128, 128, 128, 0, 7);
  q.fill();
  c.drawImage(T, x - r, y - r, 2 * r, 2 * r);
  rond(c, x, y, r);
  c.strokeStyle = irise(c, x, y);
  c.lineWidth = w;
  c.stroke();
};
let OBJ = [
  {
    nom: "Bulle",
    r: 13,
    droit: 5,
    lueur: "#bfeaff",
    boules: [[0, 0, 50]],
    corps(c, o) {
      const p = Math.sin(o.t * 2.3) * 0.03;
      c.save();
      c.scale(1 + p, 1 - p);
      halo(c, 0, 0, 78, "#a9e9ff", 0.42);
      piece(c, "bulle", 13, "", [-58, -58, 116, 116], (c) => {
        savon2(c, 0, 0, 50, 5.5, [[0, "rgba(214,247,255,.62)"], [0.6, "rgba(170,232,255,.66)"], [1, "rgba(150,214,255,.86)"]]);
        arcs2(c, [[0, 0, 38, 1.12, 1.33, 8, "#ffffff"]]);
        rond(c, -3, -38, 4);
        c.fillStyle = "#fff";
        c.fill();
      });
      joues(c, [[-27, 13], [27, 13]], 13);
      yeux(c, o, [[-15, 2], [15, 2]], 9.5);
      bouche(c, o, 0, 20, 8);
      c.restore();
    },
  },
  {
    nom: "Perle",
    r: 18,
    lueur: "#fff0e6",
    droit: 5,
    boules: [[0, 0, 47]],
    corps(c, o) {
      halo(c, 0, 0, 78, "#ffffff", 0.3);
      piece(c, "perle", 18, "", [-47, -47, 94, 94], (c) => {
        rond(c, 0, 0, 47);
        let g = c.createRadialGradient(-13, -16, 3, 0, 0, 49);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.42, "#fdeee8");
        g.addColorStop(0.78, "#e6cfe6");
        g.addColorStop(1, "#a99ad4");
        c.fillStyle = g;
        c.fill();
        c.save();
        c.clip();
        /* l'orient de la irise : du rose d'un côté, du vert d'eau de l'autre */
        for (const [x, y, r, q, a] of [
          [24, -20, 34, "#ffb8dc", 0.6],
          [-26, 24, 36, "#a8f0ea", 0.62],
          [20, 30, 26, "#ffe2a8", 0.5],
        ])
          halo(c, x, y, r, q, a);
        c.strokeStyle = "rgba(255,255,255,.5)";
        c.lineWidth = 4;
        c.beginPath();
        c.arc(0, 0, 40, 0.5, 1.9);
        c.stroke();
        c.restore();
        halo(c, -16, -18, 22, "#ffffff", 1);
        c.fillStyle = "#fff";
        ell(c, -17, -24, 9, 6, -0.7);
        c.fill();
      });
      /* elle dort, et n'ouvre les yeux que lorsqu'on la bouscule */
      joues(c, [[-24, 14], [24, 14]], 12);
      if (o.choc > 0.45) yeux(c, o, [[-14, 4], [14, 4]], 8.5);
      else arcs2(c, [[-14, 1, 8, 0.12, 0.88, 3.4, ENCRE], [14, 1, 8, 0.12, 0.88, 3.4, ENCRE]]);
      bouche(c, o, 0, 19, 5.4);
    },
  },
  {
    nom: "Oursin",
    r: 23,
    lueur: "#cdb4ff",
    droit: 5,
    boules: [[0, 0, 42]],
    derriere(c, o) {
      /* une couronne de piquants dodus, au bout tout rond, qui respire */
      const s = 1 + 0.035 * Math.sin(o.t * 1.9) + 0.09 * o.choc;
      c.save();
      c.scale(s, s);
      piece(c, "piquants", 23, "", [-60, -60, 120, 120], (c) => {
        for (const [n, l, w, p, e, a, b] of [
          [12, 49, 9, 3.6, PI / 12, "#7158d2", "#b79cff"],
          [12, 52, 9.5, 4, 0, "#9576f0", "#f4ccff"],
        ]) {
          const g = c.createRadialGradient(0, 0, 30, 0, 0, 56);
          g.addColorStop(0, a);
          g.addColorStop(1, b);
          c.fillStyle = g;
          for (let i = 0; i < n; i++) {
            c.save();
            c.rotate((i / n) * TAU + e);
            c.beginPath();
            c.moveTo(28, -w);
            c.quadraticCurveTo(38, -p * 1.25, l, -p);
            c.arc(l, 0, p, -PI / 2, PI / 2);
            c.quadraticCurveTo(38, p * 1.25, 28, w);
            c.fill();
            c.restore();
          }
        }
      });
      c.restore();
    },
    corps(c, o) {
      piece(c, "oursin", 23, "", [-38, -38, 76, 76], (c) => {
        rond(c, 0, 0, 36);
        tendre(c, "#a585f6", [-36, -36, 72, 72], { g: 0, l: 0.55, lx: 0.4, ly: 0.28, om: 0.3 });
        halo(c, -13, -20, 14, "#ffffff", 0.75);
      });
      joues(c, [[-21, 9], [21, 9]], 10);
      yeux(c, o, [[-12, 0], [12, 0]], 7);
      bouche(c, o, 0, 9, 5.8);
    },
  },
  {
    nom: "Méduse",
    r: 29,
    lueur: "#ffb4ea",
    droit: 5,
    boules: [
      [0, -8, 38],
      [-23, 8, 24],
      [23, 8, 24],
    ],
    derriere(c, o) {
      /* ses filaments traînent derrière elle et ondulent */
      const g = c.createLinearGradient(0, 10, 0, 78);
      g.addColorStop(0, "rgba(255,214,246,.85)");
      g.addColorStop(0.6, "rgba(240,160,235,.4)");
      g.addColorStop(1, "rgba(240,160,235,0)");
      c.strokeStyle = g;
      c.lineCap = "round";
      const fil = (x0, l, d) => {
        c.moveTo(x0, 12);
        let X = x0,
          Y = 12 + l / 10;
        for (let j = 1; j <= 5; j++) {
          const X1 = x0 * (1 - j * 0.03) + Math.sin(o.t * 2 - j * 0.9 + d) * 2.1 * j - o.vx * 0.05 * j * j * 0.4,
            Y1 = 12 + (l / 5) * j;
          c.quadraticCurveTo(X, Y, (X + X1) / 2, (Y + Y1) / 2);
          X = X1;
          Y = Y1;
        }
      };
      c.lineWidth = 2.6;
      c.beginPath();
      for (let i = 0; i < 6; i++) fil((i - 2.5) * 13, 66 - Math.abs(i - 2.5) * 7, i);
      c.stroke();
      c.lineWidth = 9;
      c.globalAlpha *= 0.6;
      c.beginPath();
      for (const x of [-15, 1, 17]) fil(x, 44, x);
      c.stroke();
      c.globalAlpha /= 0.6;
    },
    corps(c, o) {
      const p = Math.sin(o.t * 2) * 0.045;
      c.save();
      c.scale(1 + p, 1 - p);
      halo(c, 0, -6, 84, "#ff9fe6", 0.42);
      piece(c, "meduse", 29, "", [-49, -48, 98, 72], (c) => {
        c.beginPath();
        c.moveTo(-47, 14);
        c.bezierCurveTo(-50, -66, 50, -66, 47, 14);
        for (let i = 5; i >= 0; i--) c.quadraticCurveTo(-47 + ((i + 0.5) / 6) * 94, 25, -47 + (i / 6) * 94, 14);
        c.closePath();
        const g = c.createRadialGradient(-6, -12, 3, 0, -8, 54);
        g.addColorStop(0, "rgba(255,250,255,.98)");
        g.addColorStop(0.4, "rgba(252,190,240,.94)");
        g.addColorStop(0.8, "rgba(214,112,220,.92)");
        g.addColorStop(1, "rgba(250,196,246,.95)");
        c.fillStyle = g;
        c.fill();
        c.save();
        c.clip();
        c.lineWidth = 2.2;
        c.strokeStyle = "rgba(255,255,255,.36)";
        c.beginPath();
        for (const k of [-0.62, -0.24, 0.24, 0.62]) {
          c.moveTo(k * 14, -46);
          c.quadraticCurveTo(k * 52, -28, k * 50, 14);
        }
        c.stroke();
        c.restore();
        halo(c, -17, -28, 17, "#ffffff", 0.85);
      });
      joues(c, [[-24, 2], [24, 2]], 9);
      yeux(c, o, [[-13, -5], [13, -5]], 6.4);
      bouche(c, o, 0, 3, 5.6);
      c.restore();
    },
  },
  {
    nom: "Coquillage",
    r: 35,
    lueur: "#ffc2ae",
    droit: 5,
    boules: [
      [0, -8, 39],
      [-25, 0, 23],
      [25, 0, 23],
      [0, 27, 17],
    ],
    corps(c, o) {
      halo(c, 0, -4, 74, "#ffb49a", 0.28);
      piece(c, "coquillage", 35, "", [-53, -52, 106, 100], (c) => {
        /* les deux oreilles de la charnière */
        c.beginPath();
        c.moveTo(-19, 28);
        c.quadraticCurveTo(-21, 42, -12, 44);
        c.lineTo(12, 44);
        c.quadraticCurveTo(21, 42, 19, 28);
        c.closePath();
        tendre(c, "#ef8d86", [-20, 26, 40, 19], { g: 0.3 });
        c.beginPath();
        const R = 46;
        c.moveTo(0, R * 0.86);
        for (let i = 0; i <= 7; i++) {
          const a = -PI + 0.02 + (i / 7) * (PI - 0.04),
            b = a - 0.2;
          c.quadraticCurveTo(Math.cos(b) * R * 1.17, Math.sin(b) * R * 1.12, Math.cos(a) * R, Math.sin(a) * R * 0.98);
        }
        c.closePath();
        const g = c.createRadialGradient(0, 34, 4, 0, 14, 72);
        g.addColorStop(0, "#c8607e");
        g.addColorStop(0.42, "#ff9d8c");
        g.addColorStop(0.8, "#ffcdb2");
        g.addColorStop(1, "#fff0de");
        c.fillStyle = g;
        c.fill();
        c.save();
        c.clip();
        c.lineCap = "round";
        for (const [d, col, w] of [
          [0.5, "rgba(255,255,255,.4)", 7],
          [0, "rgba(150,50,110,.26)", 3.4],
        ]) {
          c.strokeStyle = col;
          c.lineWidth = w;
          c.beginPath();
          for (let i = d; i <= 7; i++) {
            const k = -PI + 0.02 + (i / 7) * (PI - 0.04);
            c.moveTo(0, 38);
            c.quadraticCurveTo(Math.cos(k) * 22, 10 + Math.sin(k) * 18, Math.cos(k) * R, Math.sin(k) * R);
          }
          c.stroke();
        }
        c.strokeStyle = "rgba(255,255,255,.34)";
        c.lineWidth = 2.6;
        c.beginPath();
        for (const r of [34, 54, 70]) {
          c.moveTo(-r, 38);
          c.arc(0, 38, r, PI, TAU);
        }
        c.stroke();
        const n = c.createLinearGradient(-46, -46, 46, 40);
        n.addColorStop(0, "rgba(190,246,255,.42)");
        n.addColorStop(0.45, "rgba(255,255,255,0)");
        n.addColorStop(1, "rgba(190,70,150,.34)");
        c.fillStyle = n;
        c.fillRect(-56, -56, 112, 112);
        c.restore();
      });
      /* un grand rire : il plisse les yeux de joie, et les ouvre tout ronds quand on le bouscule */
      joues(c, [[-23, 3], [23, 3]], 11);
      if (o.choc > 0.45) {
        yeux(c, o, [[-13, -7], [13, -7]], 7);
        bouche(c, o, 0, 5, 6);
      } else {
        arcs2(c, [[-13, -3, 5.6, 1.1, 1.9, 2.8, ENCRE], [13, -3, 5.6, 1.1, 1.9, 2.8, ENCRE]]);
        c.beginPath();
        c.moveTo(-6.4, 1.6);
        c.quadraticCurveTo(0, 3.4, 6.4, 1.6);
        c.quadraticCurveTo(5.6, 10.4, 0, 10.4);
        c.quadraticCurveTo(-5.6, 10.4, -6.4, 1.6);
        c.closePath();
        c.lineJoin = "round";
        c.fillStyle = "#6a3478";
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = "#6a3478";
        c.stroke();
        c.save();
        c.clip();
        ell(c, 0, 10.4, 4.4, 3.4);
        c.fillStyle = "#ff9fb4";
        c.fill();
        c.restore();
      }
    },
  },
  {
    nom: "Poisson-globe",
    r: 42,
    lueur: "#ffe28a",
    droit: 6,
    cote: 1,
    boules: [
      [3, 1, 43],
      [-34, 0, 18],
    ],
    derriere(c, o) {
      /* petits piquants souples, plus longs quand il se gonfle */
      const l = 1 + 0.12 * o.gonfle;
      c.save();
      c.translate(3, 1);
      c.scale(l, l);
      piece(c, "epines", 42, "", [-53, -53, 106, 106], (c) => {
        const g = c.createRadialGradient(0, 0, 38, 0, 0, 52);
        g.addColorStop(0, "#d58f1e");
        g.addColorStop(1, "#fff2b8");
        c.fillStyle = g;
        /* des bosses rondes plutôt que des pointes */
        c.beginPath();
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU + 0.1,
            x = Math.cos(a) * 43.5,
            y = Math.sin(a) * 41.5;
          c.moveTo(x + 4.6, y);
          c.arc(x, y, 4.6, 0, TAU);
        }
        c.fill();
      });
      c.restore();
      const q = Math.sin(o.t * 5) * 0.16;
      c.save();
      c.translate(-38, 2);
      c.scale(1, 1 + q);
      piece(c, "queueglobe", 42, "", [-20, -19, 26, 38], (c) =>
        nageoire(c, [2, -6], [2, 6], PI + 0.75, PI - 0.75, (u) => 17 + 3 * Math.abs(u - 0.5), "#ffb52e", "#fff0b0", 0.6, { n: 6, w: 0.1, lw: 1.4 }),
      );
      c.restore();
    },
    corps(c, o) {
      const g1 = 1 + 0.05 * o.gonfle;
      c.save();
      c.translate(3, 1);
      c.scale(g1, g1);
      piece(c, "globe", 42, "", [-45, -44, 90, 88], (c) => {
        ell(c, 0, 0, 44, 42);
        tendre(c, "#ffc63e", [-44, -42, 88, 84], {
          lx: 0.44,
          ly: 0.3,
          l: 0.45,
          om: 0.3,
          g: 0.25,
          f(c) {
            /* le ventre pâle, sans bord net */
            const g = c.createRadialGradient(4, 40, 6, 4, 34, 48);
            g.addColorStop(0, "rgba(255,255,248,1)");
            g.addColorStop(0.55, "rgba(255,252,230,.85)");
            g.addColorStop(1, "rgba(255,244,200,0)");
            c.fillStyle = g;
            c.fillRect(-50, -20, 100, 70);
            taches(c, "#b8661a", 0.42, [
              [-22, -27, 7],
              [-6, -34, 5],
              [-35, -12, 5.5],
              [13, -33, 6],
              [-15, -14, 4],
              [30, -26, 3.6],
            ]);
          },
        });
      });
      c.restore();
      joues(c, [[-6, 12], [38, 12]], 10);
      yeux(c, o, [[4, -4], [33, -4]], 8.6);
      bouche(c, o, 19, 10, 6);
      /* la nageoire de côté bat vite et doucement */
      c.save();
      c.translate(-17, 10);
      c.rotate(-0.15 + Math.sin(o.t * 6) * 0.22);
      piece(c, "natglobe", 42, "", [-21, -13, 26, 26], (c) =>
        nageoire(c, [2, -6], [2, 6], PI + 0.55, PI - 0.55, () => 18, "#ff9d1e", "#fff4c0", 0.4, { n: 5, w: 0.08, lw: 1.3 }),
      );
      c.restore();
    },
  },
  {
    nom: "Tortue",
    r: 50,
    lueur: "#a9f0b0",
    droit: 6,
    cote: 1,
    boules: [
      [-8, -4, 38],
      [-26, 8, 24],
      [12, 8, 26],
      [41, 1, 16],
    ],
    derriere(c, o) {
      const q = Math.sin(o.t * 1.7);
      for (const [x, y, a, s] of [
        [22, 18, 0.75 + q * 0.2, 0.86],
        [-32, 18, 2.2 - q * 0.14, 0.62],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.scale(s, s);
        patte(c, "#3fa088");
        c.restore();
      }
      c.save();
      c.translate(-46, 10);
      piece(c, "queuetortue", 50, "", [-12, -6, 16, 12], (c) => {
        c.beginPath();
        c.moveTo(3, -5);
        c.quadraticCurveTo(-7, -3, -12, 3);
        c.quadraticCurveTo(-5, 5, 3, 5);
        tendre(c, "#5cc29a", [-12, -5, 16, 10], { g: 0 });
      });
      c.restore();
    },
    corps(c, o) {
      const q = Math.sin(o.t * 1.7);
      /* le cou et la tête */
      c.save();
      c.translate(q * 0.8, Math.sin(o.t * 1.7 + 1) * 1.2);
      piece(c, "tetetortue", 50, "", [18, -20, 42, 38], (c) => {
        c.beginPath();
        c.moveTo(18, -4);
        c.bezierCurveTo(26, -12, 29, -19, 41, -19);
        c.bezierCurveTo(54, -19, 59, -9, 58, 1);
        c.bezierCurveTo(57, 12, 47, 17, 38, 15);
        c.bezierCurveTo(30, 14, 24, 17, 18, 18);
        c.closePath();
        tendre(c, "#74d6a4", [18, -20, 42, 38], {
          l: 0.45,
          om: 0.32,
          f(c) {
            taches(c, "#2c8a74", 0.36, [
              [40, -14, 4],
              [32, -10, 3],
              [48, -15, 2.6],
              [28, -1, 3],
            ]);
          },
        });
      });
      joues(c, [[40, 7]], 7);
      yeux(c, o, [[46, -4]], 6.2);
      bouche(c, o, 52, 7, 4.6);
      c.restore();
      piece(c, "carapace", 50, "", [-52, -44, 88, 72], (c) => {
        /* le bord, puis le dôme et ses écailles */
        c.beginPath();
        c.moveTo(-51, 14);
        c.bezierCurveTo(-46, 28, 24, 30, 34, 14);
        c.bezierCurveTo(30, 6, -46, 6, -51, 14);
        c.closePath();
        tendre(c, "#e2c27a", [-51, 6, 86, 24], { g: 0.3 });
        c.beginPath();
        c.moveTo(-49, 14);
        c.bezierCurveTo(-48, -62, 32, -62, 32, 13);
        c.bezierCurveTo(12, 23, -30, 23, -49, 14);
        c.closePath();
        tendre(c, "#3f9f7c", [-49, -44, 82, 66], {
          lx: 0.4,
          ly: 0.26,
          l: 0.42,
          f(c) {
            const E = (P, a) => {
              c.beginPath();
              P.forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p));
              c.closePath();
              c.lineJoin = "round";
              c.fillStyle = `rgba(196,255,196,${a})`;
              c.fill();
              c.lineWidth = 3;
              c.strokeStyle = `rgba(216,255,206,${a * 0.9})`;
              c.stroke();
            };
            E([[-20, -30], [2, -30], [10, -13], [0, 1], [-19, 1], [-28, -13]], 0.36);
            E([[-32, -28], [-26, -31], [-33, -13], [-24, 4], [-28, 12], [-46, 6], [-46, -8]], 0.22);
            E([[8, -31], [15, -28], [30, -8], [30, 6], [10, 13], [5, 4], [16, -13]], 0.22);
            E([[-20, 7], [1, 7], [5, 16], [-10, 18], [-24, 16]], 0.18);
            E([[-20, -44], [4, -44], [3, -36], [-21, -36]], 0.2);
          },
        });
        halo(c, -20, -28, 16, "#ffffff", 0.5);
      });
      c.save();
      c.translate(15, 17);
      c.rotate(1.28 + q * 0.3);
      patte(c, "#5fcaa0");
      c.restore();
      c.save();
      c.translate(-31, 17);
      c.rotate(2.0 - q * 0.2);
      c.scale(0.66, 0.66);
      patte(c, "#5fcaa0");
      c.restore();
    },
  },
  {
    nom: "Pieuvre",
    r: 58,
    lueur: "#ffab9c",
    droit: 4,
    boules: [
      [0, -17, 32],
      [-24, 16, 21],
      [24, 16, 21],
      [0, 18, 24],
    ],
    derriere(c, o) {
      for (const i of [0, 2, 5, 7]) bras(c, o, i, 0);
    },
    corps(c, o) {
      for (const i of [1, 6, 3, 4]) bras(c, o, i, 1);
      const p = Math.sin(o.t * 1.6) * 0.02;
      c.save();
      c.scale(1 + p, 1 - p);
      piece(c, "pieuvre", 58, "", [-36, -52, 72, 68], (c) => {
        c.beginPath();
        c.moveTo(-24, 12);
        c.bezierCurveTo(-25, 2, -37, -6, -33, -24);
        c.bezierCurveTo(-28, -60, 28, -60, 33, -24);
        c.bezierCurveTo(37, -6, 25, 2, 24, 12);
        c.quadraticCurveTo(0, 21, -24, 12);
        c.closePath();
        tendre(c, "#ff7f6b", [-36, -52, 72, 68], {
          ly: 0.34,
          l: 0.44,
          om: 0.34,
          f(c) {
            taches(c, "#ffffff", 0.26, [
              [-18, -34, 5],
              [-8, -42, 3],
              [20, -32, 4],
              [26, -22, 2.6],
              [10, -44, 2.2],
            ]);
          },
        });
        halo(c, -13, -36, 13, "#ffffff", 0.45);
      });
      joues(c, [[-22, 1], [22, 1]], 9);
      yeux(c, o, [[-12, -9], [12, -9]], 7);
      bouche(c, o, 0, 2, 5.4);
      c.restore();
    },
  },
  {
    nom: "Poisson-lune",
    r: 67,
    lueur: "#d4e4ff",
    droit: 6,
    cote: 1,
    boules: [
      [4, 0, 37],
      [-16, 0, 32],
      [-14, -38, 11],
      [-14, 38, 11],
    ],
    derriere(c, o) {
      const q = Math.sin(o.t * 1.3) * 0.09;
      for (const s of [-1, 1]) {
        c.save();
        c.translate(-10, s * 26);
        c.rotate(q * s);
        c.scale(1, s);
        piece(c, "voilelune", 67, "", [-22, -6, 34, 38], (c) => {
          c.beginPath();
          c.moveTo(11, -5);
          c.bezierCurveTo(8, 10, -2, 26, -12, 29);
          c.bezierCurveTo(-19, 29, -17, 14, -17, -5);
          c.closePath();
          tendre(c, "#7f96c8", [-20, -5, 32, 35], { g: 0.4, l: 0.3 });
          c.strokeStyle = "rgba(255,255,255,.2)";
          c.lineWidth = 1;
          c.beginPath();
          for (let i = 0; i < 5; i++) {
            c.moveTo(6 - i * 4.6, 0);
            c.quadraticCurveTo(2 - i * 4, 14, -9 - i * 1.4, 25);
          }
          c.stroke();
        });
        c.restore();
      }
    },
    corps(c, o) {
      const q = Math.sin(o.t * 1.3 - 0.8) * 0.05;
      piece(c, "lune", 67, "", [-49, -36, 92, 72], (c) => {
        c.beginPath();
        c.moveTo(42, 4);
        c.bezierCurveTo(40, -20, 14, -36, -10, -34);
        c.bezierCurveTo(-26, -33, -34, -28, -40, -24);
        /* la queue courte et festonnée, son signe à lui */
        for (let i = 0; i < 3; i++) c.quadraticCurveTo(-55, -16 + i * 16, -41, -8 + i * 16);
        c.bezierCurveTo(-30, 33, -22, 35, -6, 34);
        c.bezierCurveTo(18, 33, 38, 22, 42, 4);
        c.closePath();
        tendre(c, "#a9bfe4", [-49, -36, 92, 72], {
          lx: 0.56,
          ly: 0.42,
          l: 0.62,
          om: 0.4,
          f(c) {
            const g = c.createLinearGradient(0, 4, 0, 36);
            g.addColorStop(0, "rgba(255,255,255,0)");
            g.addColorStop(1, "rgba(255,255,255,.6)");
            c.fillStyle = g;
            c.fillRect(-60, 0, 110, 40);
            taches(c, "#ffffff", 0.34, [
              [-16, -22, 4],
              [-4, -26, 2.8],
              [-26, -14, 3],
              [-10, -13, 2],
              [6, -25, 2],
              [-30, 2, 2.2],
              [-21, -4, 1.7],
            ]);
            c.strokeStyle = "rgba(255,255,255,.3)";
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(-36, -24);
            c.quadraticCurveTo(-30, 2, -37, 28);
            c.stroke();
          },
        });
      });
      joues(c, [[26, 9]], 8);
      yeux(c, o, [[24, -5]], 6.6);
      bouche(c, o, 37, 7, 4.4);
      c.save();
      c.translate(4, 6);
      c.rotate(0.12 + q * 5);
      piece(c, "natlune", 67, "", [-19, -10, 24, 21], (c) =>
        nageoire(c, [3, -5], [3, 5], PI + 0.6, PI - 0.5, () => 16, "#6f86c0", "#e8f2ff", 0.3, { n: 5, w: 0.08, lw: 1 }),
      );
      c.restore();
    },
  },
  {
    nom: "Baleine",
    r: 78,
    lueur: "#a8dcff",
    droit: 7,
    cote: 1,
    boules: [
      [20, 2, 35],
      [-6, 2, 33],
      [-33, -3, 21],
      [42, 5, 24],
    ],
    derriere(c, o) {
      const q = Math.sin(o.t * 1.2);
      c.save();
      c.translate(-46, -8);
      c.rotate(0.1 + q * 0.12);
      piece(c, "queuebaleine", 78, "", [-28, -32, 42, 48], (c) => {
        c.beginPath();
        c.moveTo(12, -4);
        c.bezierCurveTo(2, -6, -3, -12, -4, -30);
        c.bezierCurveTo(-13, -28, -16, -20, -14, -12);
        c.bezierCurveTo(-21, -15, -27, -11, -28, -3);
        c.bezierCurveTo(-18, 2, -4, 6, 12, 14);
        c.closePath();
        tendre(c, "#4f86d6", [-28, -30, 40, 44], { lx: 0.7, ly: 0.7, g: 0.4 });
      });
      c.restore();
    },
    corps(c, o) {
      const q = Math.sin(o.t * 1.2 - 0.9);
      piece(c, "baleine", 78, "", [-54, -36, 122, 76], (c) => {
        c.beginPath();
        c.moveTo(66, 8);
        c.bezierCurveTo(68, -22, 40, -36, 12, -35);
        c.bezierCurveTo(-18, -34, -34, -24, -52, -16);
        c.bezierCurveTo(-55, -10, -54, -4, -50, 1);
        c.bezierCurveTo(-36, 20, -10, 38, 18, 38);
        c.bezierCurveTo(44, 38, 65, 30, 66, 8);
        c.closePath();
        tendre(c, "#4f8ede", [-54, -36, 122, 76], {
          lx: 0.56,
          ly: 0.3,
          l: 0.42,
          om: 0.36,
          g: 0.4,
          f(c) {
            c.beginPath();
            c.moveTo(70, 10);
            c.bezierCurveTo(52, 16, 26, 17, 6, 20);
            c.bezierCurveTo(-8, 22, -22, 22, -30, 22);
            c.lineTo(0, 46);
            c.lineTo(70, 44);
            c.closePath();
            const v = c.createLinearGradient(0, 10, 0, 38);
            v.addColorStop(0, "rgba(236,246,255,.55)");
            v.addColorStop(1, "rgba(236,246,255,.95)");
            c.fillStyle = v;
            c.fill();
            c.strokeStyle = "rgba(60,70,170,.28)";
            c.lineWidth = 1.5;
            c.beginPath();
            for (let i = 0; i < 5; i++) {
              c.moveTo(66 - i * 3, 17 + i * 4.6);
              c.bezierCurveTo(44, 23 + i * 4.2, 22, 24 + i * 3.4, 2 + i * 3, 24 + i * 2.8);
            }
            c.stroke();
            taches(c, "#ffffff", 0.3, [
              [-20, -18, 2.6],
              [-10, -24, 1.8],
              [-28, -12, 1.6],
              [2, -26, 2.2],
              [-14, -11, 1.4],
            ]);
          },
        });
        halo(c, 26, -22, 17, "#ffffff", 0.36);
      });
      joues(c, [[38, 9]], 8);
      yeux(c, o, [[43, -2]], 6);
      c.beginPath();
      c.moveTo(65, 7);
      c.quadraticCurveTo(57, 14 + o.joie * 2, 46, 9 - o.joie);
      c.strokeStyle = ENCRE;
      c.lineWidth = 1.7;
      c.lineCap = "round";
      c.stroke();
      c.save();
      c.translate(12, 20);
      c.rotate(0.25 + q * 0.22);
      piece(c, "aileron", 78, "", [-24, -7, 34, 34], (c) => {
        c.beginPath();
        c.moveTo(8, -4);
        c.bezierCurveTo(8, 10, -4, 22, -20, 25);
        c.bezierCurveTo(-24, 14, -16, 2, -7, -5);
        c.quadraticCurveTo(2, -8, 8, -4);
        c.closePath();
        tendre(c, "#3f74c8", [-24, -7, 34, 34], { ly: 0.2, g: 0.4 });
      });
      c.restore();
    },
  },
  {
    /* l'étoile : elle va avec tout. Elle n'est jamais dans la suite, elle arrive en surprise */
    nom: "Étoile",
    r: 20,
    lueur: "#ffe9a6",
    droit: 5,
    boules: [[0, 0, 44]],
    corps(c, o) {
      const p = 1 + Math.sin(o.t * 3) * 0.03;
      halo(c, 0, 0, 92, "#ffe08a", 0.75);
      c.save();
      c.scale(p, p);
      piece(c, "etoileP", 20, "", [-62, -64, 124, 124], (c) => {
        /* une vraie étoile de mer : cinq bras dodus qui s'affinent, chacun un peu courbé */
        const N = 5,
          pt = (a, r) => [Math.cos(a) * r, 2 + Math.sin(a) * r];
        c.beginPath();
        for (let i = 0; i < N; i++) {
          const a = -PI / 2 + (i * TAU) / N + [0, 0.05, -0.04, 0.04, -0.05][i],
            v = -PI / 2 + ((i + 0.5) * TAU) / N,
            u = -PI / 2 + ((i - 0.5) * TAU) / N,
            R = [54, 53, 55, 55, 53][i];
          if (!i) c.moveTo(...pt(u, 27));
          c.bezierCurveTo(...pt(a - 0.42, 34), ...pt(a - 0.2, R - 4), ...pt(a - 0.09, R - 1));
          c.quadraticCurveTo(...pt(a, R + 3.4), ...pt(a + 0.09, R - 1));
          c.bezierCurveTo(...pt(a + 0.2, R - 4), ...pt(a + 0.42, 34), ...pt(v, 27));
        }
        c.closePath();
        chair(c, "#ffc659", [-54, -54, 108, 108], { ...DOUX, l: 0.56, om: 0.14, ep: 30, r: 0.3 });
        c.save();
        c.clip();
        halo(c, -8, -12, 34, "#fff8d6", 0.6);
        /* une ligne de petits grains au milieu de chaque bras */
        for (let i = 0; i < N; i++) {
          const a = -PI / 2 + (i * TAU) / N + [0, 0.05, -0.04, 0.04, -0.05][i];
          grainsV(c, [[29, 2.7], [37, 2.2], [44, 1.7]].map(([r, g]) => [...pt(a, r), g, 1]), "#e58a3a", 0.34);
        }
        c.restore();
      });
      joues(c, [[-15, 10], [15, 10]], 6);
      for (const s of [-1, 1]) petitOeil(c, s * 9.4, 0, 4.9, o.k > 0.5 ? 1 : 0, o.rx, o.ry);
      bouche(c, o, 0, 11.6, 5);
      c.restore();
    },
  },
  {
    /* l'huître : elle dort dans la pile et ne fusionne avec rien. Une fusion à côté l'ouvre. o.ouv = de fermée (0) à ouverte (1) ;
       o.offre = ce qu'elle garde : 0 une perle, 1 une étoile, 2 déjà donné */
    nom: "Huître",
    r: 27,
    lueur: "#e6dcff",
    droit: 6,
    boules: [
      [-19, 4, 27],
      [19, 4, 27],
      [0, -8, 32],
      [0, 14, 24],
    ],
    corps(c, o) {
      const v = doux(o.ouv || 0),
        P = "#a49ad8",
        s = Math.sin(o.t * 1.2) * 0.5;
      halo(c, 0, 0, 66 + 20 * v, "#e6dcff", 0.2 + 0.5 * v);
      /* la valve du bas, un creux rugueux */
      piece(c, "huBas", 27, "", [-52, -6, 104, 50], (c) => {
        c.beginPath();
        c.moveTo(-47, 2);
        c.bezierCurveTo(-51, 14, -38, 27, -24, 32);
        c.bezierCurveTo(-12, 40, 12, 41, 25, 33);
        c.bezierCurveTo(39, 27, 51, 13, 47, 2);
        c.bezierCurveTo(30, -4, -30, -4, -47, 2);
        c.closePath();
        tendre(c, fonce(P, 0.08), [-48, -4, 96, 44], { ly: 0.1, l: 0.4, om: 0.5, g: 0.3 });
        c.save();
        c.clip();
        for (const [y, k] of [[13, 0.5], [23, 0.4], [32, 0.3]]) trait(c, [-52, y - 9, -26, y + 6, -8, y + 1, 12, y + 7, 50, y - 8], 2.4, `rgba(236,234,255,${k})`);
        c.restore();
      });
      if (v > 0.02) {
        /* le dedans, tout nacré */
        piece(c, "huNacre", 27, "", [-46, -14, 92, 32], (c) => {
          ell(c, 0, 1, 43, 13);
          const g = c.createLinearGradient(-40, -10, 40, 14);
          g.addColorStop(0, "#fff0fb");
          g.addColorStop(0.5, "#ffc9e6");
          g.addColorStop(1, "#c9b4ff");
          c.fillStyle = g;
          c.fill();
          ell(c, 0, 4, 30, 8);
          c.fillStyle = "rgba(255,255,255,.5)";
          c.fill();
        });
        if (o.offre !== 2) {
          halo(c, 0, -6, 34, "#fff6e4", 0.9 * v);
          c.save();
          c.translate(0, -5);
          o.offre === 1
            ? (c.scale(0.4, 0.4), OBJ[10].corps(c, { ...REPOS, t: o.t }))
            : piece(c, "huPerle", 27, "", [-15, -15, 30, 30], (c) => {
                rond(c, 0, 0, 12.5);
                const g = c.createRadialGradient(-4, -5, 1, 0, 0, 13);
                g.addColorStop(0, "#ffffff");
                g.addColorStop(0.6, "#ffeef6");
                g.addColorStop(1, "#d9c2ee");
                c.fillStyle = g;
                c.fill();
              });
          c.restore();
        }
      }
      /* la valve du haut, qui se lève : son visage est dessus */
      c.save();
      c.translate(0, 4 + s * (1 - v) - 17 * v);
      c.scale(1 + 0.02 * v, 1 - 0.36 * v);
      piece(c, "huHaut", 27, "", [-52, -48, 104, 54], (c) => {
        c.beginPath();
        c.moveTo(-48, -1);
        c.bezierCurveTo(-52, -13, -42, -26, -31, -32);
        c.bezierCurveTo(-24, -42, -10, -45, 1, -43);
        c.bezierCurveTo(14, -46, 28, -39, 34, -30);
        c.bezierCurveTo(46, -23, 52, -11, 48, -1);
        c.bezierCurveTo(40, 5, 32, 0, 24, 4);
        c.bezierCurveTo(15, 7, 8, 1, 0, 4);
        c.bezierCurveTo(-9, 7, -16, 1, -25, 4);
        c.bezierCurveTo(-33, 5, -40, 3, -48, -1);
        c.closePath();
        tendre(c, P, [-50, -44, 100, 50], { lx: 0.36, ly: 0.2, l: 0.55, om: 0.36, g: 0.3 });
        c.save();
        c.clip();
        /* ses lamelles : de longues vagues qui suivent le bord */
        for (const [y, k, w] of [[-2, 0.72, 3.4], [-25, 0.34, 2.6], [-34, 0.3, 2.2]]) {
          const e = 1 - Math.abs(y + 2) / 70;
          trait(c, [-50 * e, y - 4, -34 * e, y + 6, -24 * e, y + 2, -12 * e, y - 3, 0, y + 2, 12 * e, y + 6, 24 * e, y + 1, 36 * e, y - 3, 50 * e, y - 4], w, `rgba(240,238,255,${k})`);
        }
        c.restore();
        halo(c, -16, -30, 16, "#ffffff", 0.3);
      });
      joues(c, [[-22, -10], [22, -10]], 7);
      const e = o.choc > 0.5 || (v > 0.1 && v < 0.7);
      for (const x of [-12, 12]) petitOeil(c, x, -15.5, 4.6, v > 0.7 ? "ok" : e ? 1 : 0, o.rx, o.ry);
      trait(c, [-3.6, -8.6, 0, -5.6, 3.6, -8.6], 1.6);
      c.restore();
    },
  },
];
function patte(c, col) {
  piece(c, "patte", 50, col, [-6, -12, 48, 22], (c) => {
    c.beginPath();
    c.moveTo(-4, -8);
    c.bezierCurveTo(10, -13, 32, -8, 41, 5);
    c.bezierCurveTo(30, 9, 8, 9, -4, 7);
    c.quadraticCurveTo(-8, 0, -4, -8);
    c.closePath();
    tendre(c, col, [-6, -11, 48, 20], {
      g: 0.3,
      l: 0.4,
      f(c) {
        taches(c, "#1f7a68", 0.3, [
          [8, -3, 3.4],
          [18, -1, 2.8],
          [27, 1, 2.3],
          [13, 4, 2],
        ]);
      },
    });
  });
}
function bras(c, o, i, dev) {
  const s = (i - 3.5) / 3.5,
    w = Math.sin(o.t * 1.6 + i * 1.3) * 3.4 - o.vx * 0.03,
    x = s * 43 + w,
    y = 34 + (i % 2) * 6 - Math.abs(s) * 7,
    e = s < 0 ? -1 : 1,
    L = courbe(s * 17, 8, s * 24 - w * 0.3, 24, x - e * 1.5, y + 8, x + e * 6, y - 3, 9);
  membre(c, L, 13, 3.4, dev ? "#ff8a74" : "#dd6470", { p: 0.8 });
  if (!dev) return;
  c.fillStyle = "rgba(255,240,232,.6)";
  for (const j of [3, 5, 7]) {
    rond(c, L[j][0], L[j][1] + 0.8, 2.3 - j * 0.16);
    c.fill();
  }
}
const REPOS = { t: 0, vx: 0, vy: 0, k: 1, rx: 0, ry: 0, joie: 0.4, choc: 0, gonfle: 0 };
/* un objet entier, seul (suivant, réserve, planche d'essai) */
function dessineObjet(c, k, x, y, s = 1, o = REPOS, a = 0) {
  const O = OBJ[k],
    z = (O.r / 50) * s;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(z, z);
  if (O.derriere) O.derriere(c, o);
  O.corps(c, o);
  c.restore();
}

/* la raie qui passe, vue un peu d'en haut : de vraies ailes en pointe qui battent lentement, une longue queue fine. Environ 150 de large */
function raieD(c, t, o = REPOS) {
  const b = Math.sin(t * 2.2),
    y = -b * 12,
    B = "#79a8ea",
    corps = () => {
      c.beginPath();
      c.moveTo(0, -25);
      c.bezierCurveTo(9, -26, 15, -23, 21, -18);
      c.bezierCurveTo(36, -15 + y * 0.2, 58, -12 + y * 0.7, 75, y + 5);
      c.bezierCurveTo(77, y + 7, 75.4, y + 9, 73, y + 8);
      c.bezierCurveTo(56, y * 0.6 + 3, 38, 8 + y * 0.2, 25, 18);
      c.bezierCurveTo(17, 24, 8, 27, 0, 27);
      c.bezierCurveTo(-8, 27, -17, 24, -25, 18);
      c.bezierCurveTo(-38, 8 + y * 0.2, -56, y * 0.6 + 3, -73, y + 8);
      c.bezierCurveTo(-75.4, y + 9, -77, y + 7, -75, y + 5);
      c.bezierCurveTo(-58, -12 + y * 0.7, -36, -15 + y * 0.2, -21, -18);
      c.bezierCurveTo(-15, -23, -9, -26, 0, -25);
      c.closePath();
    };
  membre(c, courbe(0, 20, 3 + b * 3, 40, -6 - b * 6, 56, 5 + b * 9, 82, 14), 6.4, 1.1, "#6594dc", { om: 0.2, l: 0.3, p: 0.7 });
  corps();
  chair(c, B, [-60, -30, 120, 60], { ...DOUX, om: 0.3 });
  c.save();
  c.clip();
  /* le dos plus clair, et les taches pâles des raies léopards */
  halo(c, 0, -6, 34, "#dff0ff", 0.34);
  grainsV(c, [[-29, -6, 2.6], [29, -6, 2.6], [-38, 0 + y * 0.3, 2], [38, 0 + y * 0.3, 2], [-24, 3, 2], [24, 3, 2], [-47, -1 + y * 0.5, 1.6], [47, -1 + y * 0.5, 1.6], [-15, 13, 2.2], [15, 13, 2.2], [0, 18, 2.4]], "#f2f9ff", 0.5);
  c.restore();
  const cl1 = t % 4.3 < 0.13 ? 0 : 1;
  petitOeil(c, -14, -9, 3.9, cl1, o.rx);
  petitOeil(c, 14, -9, 3.9, cl1, o.rx);
  levre(c, "n", 0, 1, 5);
}
