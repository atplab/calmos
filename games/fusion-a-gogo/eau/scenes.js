/* Trois autres grottes de Sous l'eau : la pieuvre endormie, le vieux coffre, le banc perdu.
   Ici, seulement leur forme et leurs dessins ; ce qui s'y passe est dans jeu.js. */
const COFFRE = { x: 180, y: 0, z: 0.9 },
  FOYER = { x: 300, y: 0, r: 31 };
let ROUTE = 0; /* laquelle des deux routes */
let CHEMIN = []; /* la route des petits poissons, tous les 6 points */

const poseP = (P) => {
  PAROIS = [];
  for (let i = 1; i < P.length; i++) PAROIS.push([...P[i - 1], ...P[i]]);
};
function posePieuvre(H) {
  const y = MONDE.yV;
  Z0.r = 40;
  Z0.y = y + 27;
  const G = [[13, H + 200], [13, y + 96], [21, y + 66], [42, y + 44], [76, y + 29], [108, y + 20], [130, y + 6], [137, y - 14], [138, -200]],
    D = [[347, H + 200], [347, y + 92], [338, y + 60], [314, y + 40], [282, y + 28], [252, y + 21], [230, y + 6], [223, y - 14], [222, -200]];
  poseP(G);
  const g = PAROIS;
  poseP(D);
  PAROIS = g.concat(PAROIS);
  MONDE.M = [G, D];
}
function poseCoffre(H) {
  const y = MONDE.yV;
  Z0.r = 0.01;
  Z0.y = -900;
  COFFRE.y = y + 17;
  const P = [
    [13, H + 200], [13, y + 72], [24, y + 38], [50, y + 14], [68, y + 8], [82, y + 24], [89, y + 58], [108, y + 89], [180, y + 100],
    [252, y + 89], [271, y + 58], [278, y + 24], [292, y + 8], [310, y + 14], [336, y + 38], [347, y + 72], [347, H + 200],
  ];
  poseP(P);
  MONDE.M = [P];
}
function poseBanc(H) {
  const y = MONDE.yV;
  Z0.r = 0.01;
  Z0.y = -900;
  FOYER.y = y - 4;
  const P = [
    [13, H + 200], [13, y + 82], [22, y + 46], [48, y + 18], [92, y + 2], [148, y - 3], [202, y + 4], [234, y + 22], [254, y + 44],
    [284, y + 53], [316, y + 57], [338, y + 76], [347, y + 110], [347, H + 200],
  ];
  poseP(P);
  MONDE.M = [P];
  /* la route : d'en bas à gauche jusqu'à la maison, en serpentant */
  const e = Math.min(1.12, (H - 134 - 46 - y) / 390),
    Q = [
      [[56, 306], [104, 330], [196, 318], [292, 296], [316, 236], [258, 196], [160, 206], [66, 196], [42, 138], [96, 86], [176, 78], [246, 96], [290, 76], [300, 14]],
      [[304, 306], [230, 326], [130, 316], [62, 280], [58, 220], [130, 190], [230, 206], [308, 190], [312, 138], [240, 106], [170, 120], [122, 100], [186, 72], [258, 80], [294, 62], [300, 14]],
    ][ROUTE].map(([a, b]) => [a, y + b * (b > 60 ? e : 1)]),
    L = [];
  for (let i = 0; i < Q.length - 1; i++)
    for (let j = 0; j < 20; j++) {
      const t = j / 20,
        P4 = [i - 1, i, i + 1, i + 2].map((k) => Q[cl(k, 0, Q.length - 1)]);
      L.push(
        [0, 1].map((d) => {
          const [a, b, g, h] = P4.map((p) => p[d]);
          return 0.5 * (2 * b + (g - a) * t + (2 * a - 5 * b + 4 * g - h) * t * t + (3 * b - a - 3 * g + h) * t * t * t);
        }),
      );
    }
  L.push(Q[Q.length - 1]);
  /* des points à distance égale, pour avancer toujours à la même allure */
  CHEMIN = [L[0]];
  let r = 0;
  for (let i = 1; i < L.length; i++) {
    const [a, b] = L[i - 1],
      [x, z] = L[i],
      d = Math.hypot(x - a, z - b);
    for (let s = 6 - r; s <= d; s += 6) CHEMIN.push([a + ((x - a) * s) / d, b + ((z - b) * s) / d]);
    r = (r + d) % 6;
  }
}
/* le mode infini : une seule grande coupole, sans rien au milieu ; Zeni regarde depuis un creux de la roche, en haut à gauche */
const LOGE = { x: 47, y: 0, r: 21 };
function poseInfini(H) {
  const y = MONDE.yV;
  Z0.r = 0.01;
  Z0.y = -900;
  LOGE.y = y - 35;
  const P = [
    [13, H + 200], [13, y + 76], [20, y + 44], [40, y + 16], [74, y - 5], [122, y - 18], [180, y - 22],
    [238, y - 18], [286, y - 5], [320, y + 16], [340, y + 44], [347, y + 76], [347, H + 200],
  ];
  poseP(P);
  MONDE.M = [P];
}
/* une algue du courant, enracinée en (x, y) : elle penche du côté où l'eau va, et ondule. v = de -1 à 1 */
function algueC(c, x, y, h, v, t, s, col = ["#2a8f86", "#8fe6b0", "#5cc99a", "#3fae8c"]) {
  const L = [[x, y]],
    n = 12;
  let a = -PI / 2;
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    a = -PI / 2 + v * (0.24 + 0.82 * u) + Math.sin(t * 1.5 - i * 0.62 + s) * 0.13 * u;
    const [p, q] = L[i - 1];
    L.push([p + (Math.cos(a) * h) / n, q + (Math.sin(a) * h) / n]);
  }
  const z = Math.min(1, h / 150);
  for (let i = 2; i < n; i++)
    for (const e of [-1, 1]) {
      const [p, q] = L[i],
        b = Math.atan2(L[i + 1][1] - q, L[i + 1][0] - p) + e * (0.62 + 0.1 * Math.sin(t * 1.3 + i + s));
      c.save();
      c.translate(p, q);
      c.rotate(b);
      c.scale(z * (1.1 - (0.5 * i) / n), z * (1.1 - (0.5 * i) / n));
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(7, -6, 18, -5.5, 26, 0);
      c.bezierCurveTo(18, 4.4, 7, 4.4, 0, 0);
      const g = c.createLinearGradient(0, 0, 26, 0);
      g.addColorStop(0, col[0]);
      g.addColorStop(1, e > 0 ? col[1] : col[2]);
      c.fillStyle = g;
      c.fill();
      c.restore();
    }
  membre(c, L, 7 * z, 2.6 * z, col[3], { om: 0.3, l: 0.3 });
}
/* une anémone de la galerie : fermée en petit bouton (o = 0), puis ouverte, ses tentacules dans le courant */
function anemoneC(c, x, y, o, v, t, col, sec) {
  const n = 9,
    h = lerp(5, 17, o),
    z = 1 + 0.16 * Math.sin(sec * PI);
  c.save();
  c.translate(x, y);
  c.scale(z, z);
  halo(c, 0, -10, 14 + 14 * o + sec * 10, col, 0.2 + 0.55 * o + 0.3 * sec);
  for (const p of [0, 1])
    for (let i = p; i < n; i += 2) {
      const u = i / (n - 1) - 0.5,
        a = -PI / 2 + u * lerp(0.7, 2.3, o) + v * 0.42 * o + Math.sin(t * 1.7 + i * 1.1 + x) * 0.1 * o,
        x0 = u * 11,
        x1 = x0 + Math.cos(a) * h * 0.5,
        y1 = -8 + Math.sin(a) * h * 0.6,
        x2 = x0 + Math.cos(a + v * 0.3 * o) * h,
        y2 = -8 + Math.sin(a + v * 0.3 * o) * h;
      membre(c, courbe(x0, -7, lerp(x0, x1, 0.5), lerp(-7, y1, 0.5), x1, y1, x2, y2, 6), 3.6, 2.8, mix(col, p ? "#ffffff" : "#6a4ab0", p ? 0.16 : 0.12), { om: 0.1, l: 0.2, p: 2 });
      if (o > 0.3) {
        halo(c, x2, y2, 5 * o, "#fff6d0", 0.8 * o);
        rond(c, x2, y2, 1.7 * o);
        c.fillStyle = "#fffbe4";
        c.fill();
      }
    }
  c.beginPath();
  c.moveTo(-7.5, 1);
  c.bezierCurveTo(-5.4, -2, -7.6, -6, -7, -8.6);
  c.quadraticCurveTo(0, -11.4, 7, -8.6);
  c.bezierCurveTo(7.6, -6, 5.4, -2, 7.5, 1);
  c.quadraticCurveTo(0, 3, -7.5, 1);
  c.closePath();
  chair(c, mix(col, "#7a4ab0", 0.24), [-8, -11, 16, 13], { ...DOUX, om: 0.3 });
  c.restore();
}
const surChemin = (u) => {
  const q = cl(u) * (CHEMIN.length - 1),
    i = Math.min(CHEMIN.length - 2, Math.floor(q)),
    [a, b] = CHEMIN[i],
    [x, y] = CHEMIN[i + 1];
  return [lerp(a, x, q - i), lerp(b, y, q - i), Math.atan2(y - b, x - a)];
};

/* ---------- les grottes ---------- */
const GROTTES = {
  2: {
    pal: { t: "#a58be8", b: "#33207c", r: "#5a46a8", a: "#ff9fd0", a2: "#ffd59a", v: "#66c7c0", o: ["#ffe0f4", "#b48cf0", "#33207c"] },
    fond: 4, roc: ["#8468d6", "#5a3fae"], pierre: ["#a98cf2", "#9577e4", "#b79df8", "#8266d2"], sol: "#8a72dc",
    omb: ["#f4e6ff", "#b6a4ea", "#8478cc"],
    bas: [["coupes", 126, 52, 50, "#66dfd0", 4], ["ombrelles", 242, 52, 62, "#ff9fc8", 6]],
    haut: [["rose", 74, 30, 32, "#ffb07e", 5], ["lustre", 104, 28, 28, "#7fe0d2", 2], ["ombrelles", 300, 30, 36, "#ff9fc8", 9]],
  },
  3: {
    pal: { t: "#4fc0c8", b: "#0f4a78", r: "#2a6f98", a: "#ffc27a", a2: "#ffe49a", v: "#58c79a", o: ["#e8fff4", "#6fc4d8", "#0f4a78"] },
    fond: 8, roc: ["#3f9ab8", "#1f6690"], pierre: ["#63b8cc", "#4ea4be", "#78c8d6", "#4394b2"], sol: "#4a9fbe",
    omb: ["#eafcff", "#a4c8e4", "#6f98c8"],
    bas: [["rose", 122, 50, 42, "#ff9f8a", 6], ["lustre", 239, 52, 62, "#ffc25e", 4]],
    haut: [["lustre", 318, 32, 34, "#ff93a8", 7]],
  },
  4: {
    pal: { t: "#3b6fc8", b: "#0c1650", r: "#22378a", a: "#7fe8d8", a2: "#c8f7a8", v: "#3fb0a8", o: ["#c8fff0", "#5f86e8", "#0c1650"] },
    fond: 13, roc: ["#3a55b4", "#202f80"], pierre: ["#5674d6", "#4a66c6", "#6886e4", "#4059b8"], sol: "#4b68c8",
    omb: ["#aab6f0", "#8a98dc", "#6a78c4"],
    bas: [["ombrelles", 122, 52, 62, "#5fe0cf", 8], ["coupes", 236, 50, 50, "#8fe89a", 9]],
    haut: [["coupes", 72, 34, 30, "#7fe8c0", 5], ["ombrelles", 104, 34, 34, "#7fb8ff", 11], ["rose", 180, 36, 32, "#c89bff", 4]],
  },
};
/* le grand courant : une galerie traverse la roche, l'eau y passe d'un bout à l'autre */
const GALERIE = { y: 0, X: [82, 110, 138, 222, 250, 278] };
function poseCourant(H) {
  const y = MONDE.yV;
  Z0.r = 0.01;
  Z0.y = -900;
  GALERIE.y = y + 34;
  const P = [
    [13, H + 200], [13, y + 110], [22, y + 82], [48, y + 63], [100, y + 53], [180, y + 50],
    [260, y + 53], [312, y + 63], [338, y + 82], [347, y + 110], [347, H + 200],
  ];
  poseP(P);
  MONDE.M = [P];
}
/* les huîtres : une niche ronde au milieu, où pend une guirlande à garnir de perles ; une coupole de chaque côté */
const FETE = { x: 180, y: 0, l: 66, n: 6 };
function poseHuitres(H) {
  const y = MONDE.yV;
  Z0.r = 0.01;
  Z0.y = -900;
  FETE.y = y + 36;
  const P = [
    [13, H + 200], [13, y + 72], [22, y + 40], [42, y + 20], [66, y + 15], [86, y + 24], [100, y + 42], [122, y + 52], [180, y + 55],
    [238, y + 52], [260, y + 42], [274, y + 24], [294, y + 15], [318, y + 20], [338, y + 40], [347, y + 72], [347, H + 200],
  ];
  poseP(P);
  MONDE.M = [P];
}
/* la guirlande : une corde accrochée à deux crochets de roche, d'un bout à l'autre de la niche ; où pend la perle i */
const surCorde = (u) => [FETE.x + (u - 0.5) * 2 * FETE.l, FETE.y - 42 + 9 * 4 * u * (1 - u)];
const perleG = (i) => {
  /* autant de chaque côté : aucune devant celui qui attend au milieu */
  const m = FETE.n / 2,
    j = i < m ? m - i : i - m + 1;
  return surCorde(0.5 + ((i < m ? -1 : 1) * (18 + ((j - 1) * 38) / Math.max(1, m - 1))) / (2 * FETE.l));
};
function guirlandeG(c, P, t) {
  c.lineCap = "round";
  for (const [w, k] of [[2.8, "#7a4f34"], [1.4, "#e2b078"]]) {
    c.beginPath();
    for (let i = 0; i <= 20; i++) c[i ? "lineTo" : "moveTo"](...surCorde(i / 20));
    c.lineWidth = w;
    c.strokeStyle = k;
    c.stroke();
  }
  for (const u of [0, 1]) {
    const [x, y] = surCorde(u);
    rond(c, x, y, 3.6);
    chair(c, "#c98f3c", [x - 4, y - 4, 8, 8], { g: 0, om: 0.36 });
  }
  P.forEach((o, i) => {
    const [x, y] = perleG(i),
      a = Math.sin(t * 1.3 + i) * 0.08;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, 4);
    c.lineWidth = 1.2;
    c.strokeStyle = "#e2b078";
    c.stroke();
    if (o > 0) {
      halo(c, 0, 9, 15, "#fff0d8", 0.75 * o + 0.15 * Math.sin(t * 2 + i));
      const r = (FETE.n > 8 ? 4.7 : 5.6) * (o < 1 ? 1 + 0.4 * Math.sin(o * PI) : 1) * Math.min(1, o * 2),
        g = c.createRadialGradient(-1.8, 7, 0.4, 0, 9, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.6, "#fff0f6");
      g.addColorStop(1, "#e0c4ee");
      rond(c, 0, 9, r);
      c.fillStyle = g;
      c.fill();
    } else {
      /* la place d'une perle : un petit anneau vide */
      rond(c, 0, 8.6, 4);
      c.lineWidth = 1.3;
      c.strokeStyle = "rgba(255,240,220,.62)";
      c.stroke();
    }
    c.restore();
  });
}
/* le récif pâle : huit coraux sans couleur, sur la roche du haut et sur deux corniches. Tout est peint en couleurs, puis pâli ;
   la lumière des fusions rend ses couleurs à ce qu'elle touche (scene.js) */
let RECIF = [];
const LOGE8 = { x: 180, y: 0, r: 22 };
function poseRecif(H) {
  const y = MONDE.yV;
  Z0.r = 0.01;
  Z0.y = -900;
  LOGE8.y = y + 9;
  RECIF = [
    ["lustre", 42, y + 27, 34, "#ff8fa4", 4], ["coupes", 84, y + 20, 30, "#ffb85e", 7], ["ombrelles", 126, y + 18, 34, "#b98cff", 3],
    ["rose", 234, y + 18, 32, "#ff8a6e", 5], ["lustre", 276, y + 20, 34, "#ffd05e", 8], ["ombrelles", 318, y + 27, 34, "#ff86c0", 6],
    ["rose", 40, y + 158, 40, "#5fe0c0", 9], ["coupes", 320, y + 186, 38, "#ff7f9c", 2],
  ];
  const P = [
    [13, H + 200], [13, y + 98], [22, y + 70], [46, y + 52], [92, y + 44], [180, y + 42],
    [268, y + 44], [314, y + 52], [338, y + 70], [347, y + 98], [347, H + 200],
  ];
  poseP(P);
  MONDE.M = [P];
}
/* la baleine : la pile repose contre son ventre ; de chaque côté, la paroi. L'eau est ouverte au-dessus d'elle */
function poseBaleine(H) {
  const y = MONDE.yV;
  Z0.r = 0.01;
  Z0.y = -900;
  poseP([
    [13, H + 200], [13, y + 2], [38, y - 4], [64, y + 6], [86, y + 21], [122, y + 43], [190, y + 54],
    [268, y + 49], [316, y + 40], [338, y + 20], [347, y], [347, H + 200],
  ]);
  MONDE.M = [
    [[13, H + 200], [13, y + 60], [10, y - 60], [12, -200]],
    [[347, H + 200], [347, y + 60], [350, y - 60], [348, -200]],
  ];
}
const BLEUG = "#5b93e2";
/* o = { t, f (humeur), chante } */
function baleineG(c, o) {
  const { t, f } = o,
    y = MONDE.yV,
    q = Math.sin(t * 0.98);
  /* la queue bat lentement, derrière */
  c.save();
  c.translate(56, y - 16);
  c.rotate(0.06 + q * 0.09);
  peau(c, "bgQueue", BLEUG, [-46, -44, 66, 62], (c) => {
    c.beginPath();
    c.moveTo(18, -9);
    c.bezierCurveTo(4, -10, -6, -16, -10, -40);
    c.bezierCurveTo(-22, -38, -27, -27, -24, -16);
    c.bezierCurveTo(-34, -19, -42, -14, -44, -4);
    c.bezierCurveTo(-30, 4, -8, 10, 18, 14);
    c.closePath();
    chair(c, fonce(BLEUG, 0.04), [-44, -40, 62, 54], { ...DOUX, om: 0.2 });
  });
  c.restore();
  c.save();
  c.translate(0, y);
  peau(c, "bgCorps", BLEUG, [36, -66, 314, 126], (c) => {
    c.beginPath();
    c.moveTo(44, -27);
    c.bezierCurveTo(80, -32, 112, -56, 176, -60);
    c.bezierCurveTo(236, -64, 316, -62, 338, -22);
    c.bezierCurveTo(347, -4, 344, 20, 322, 36);
    c.bezierCurveTo(296, 50, 226, 54, 186, 53);
    c.bezierCurveTo(140, 50, 110, 38, 86, 20);
    c.bezierCurveTo(70, 8, 56, 0, 44, -5);
    c.bezierCurveTo(38, -12, 38, -21, 44, -27);
    c.closePath();
    chair(c, BLEUG, [40, -62, 306, 118], { ...DOUX, lx: 0.5, ly: 0.12, l: 0.4, om: 0.16 });
    c.save();
    c.clip();
    /* le ventre pâle et ses longs plis */
    c.beginPath();
    c.moveTo(360, 8);
    c.bezierCurveTo(300, 22, 236, 22, 176, 26);
    c.bezierCurveTo(140, 28, 110, 20, 70, 6);
    c.lineTo(80, 70);
    c.lineTo(360, 70);
    c.closePath();
    const g = c.createLinearGradient(0, 6, 0, 52);
    g.addColorStop(0, "rgba(232,245,255,.35)");
    g.addColorStop(0.5, "rgba(236,247,255,.86)");
    g.addColorStop(1, "rgba(224,240,255,.94)");
    c.fillStyle = g;
    c.fill();
    for (let i = 0; i < 5; i++) trait(c, [346 - i * 5, 20 + i * 6, 270, 32 + i * 4.4, 176 - i * 4, 34 + i * 4], 0.9, "rgba(80,110,190,.26)");
    halo(c, 236, -46, 60, "#ffffff", 0.28);
    grainsV(c, [[120, -34, 3], [136, -44, 2.2], [108, -22, 2], [152, -36, 2.6], [170, -48, 1.8], [128, -16, 1.8], [188, -38, 2.2], [98, -30, 1.6], [214, -52, 2]], "#ffffff", 0.34);
    c.restore();
    halo(c, 308, 14, 13, "#ff9fb8", 0.34);
  });
  /* sa nageoire, posée sur son flanc */
  c.save();
  c.translate(236, 14);
  c.rotate(q * 0.07);
  peau(c, "bgAile", BLEUG, [-58, -12, 74, 40], (c) => {
    c.beginPath();
    c.moveTo(12, -7);
    c.bezierCurveTo(14, 6, -4, 20, -34, 24);
    c.bezierCurveTo(-46, 26, -56, 23, -55, 19);
    c.bezierCurveTo(-46, 4, -26, -9, 0, -10);
    c.quadraticCurveTo(8, -10, 12, -7);
    c.closePath();
    chair(c, fonce(BLEUG, 0.1), [-56, -10, 70, 36], { ...DOUX, om: 0.16 });
  });
  c.restore();
  petitOeil(c, 300, -1, 5.4 * agrandi(f), f === "ok" ? "ok" : t % 5.1 < 0.16 ? 0 : 1, o.rx || 0, o.ry || 0);
  if (f === "inquiet") trait(c, [292, -10.6, 298, -14, 305, -12], 1.5, "rgba(44,38,84,.5)");
  /* sa bouche : un long sourire, ou grande ouverte sur une note */
  if (o.chante > 0.05) {
    c.fillStyle = "#7c3560";
    ell(c, 330, 13, 5 * o.chante + 1.4, 4 * o.chante + 1);
    c.fill();
  } else trait(c, f === "inquiet" ? [335, 15, 326, 13.4, 313, 18] : [337, 11, 328, 19.5, 311, 16], 1.9);
  c.restore();
}
/* ses décors : l'eau change de couleur à mesure que le score monte, puis tout recommence */
const INFINI = [
  {
    pal: { t: "#4fb4e2", b: "#1b469f", r: "#3a66b4", a: "#ff9f9a", a2: "#ffcf8a", v: "#46bd96", o: ["#d4f6ff", "#86b8f0", "#22408e"] },
    fond: 6, roc: ["#6486dc", "#3450a8"], pierre: ["#8fa4ee", "#7c8fe0", "#a3b2f6", "#6f82d6"], sol: "#6f8ee0",
    bas: [["ombrelles", 122, 52, 62, "#c08bff", 3], ["lustre", 239, 52, 62, "#ff8f9e", 5]],
    haut: [["lustre", 306, 34, 32, "#ffc06a", 8]],
  },
  {
    pal: { t: "#ffb08e", b: "#7a3f94", r: "#a8588e", a: "#ffe08a", a2: "#ffd0b0", v: "#59c0b0", o: ["#fff0d8", "#f0a4b4", "#6a3a8c"] },
    fond: 9, roc: ["#d48aa8", "#93529a"], pierre: ["#f0a8b4", "#e096ac", "#f8bcbc", "#cc84a4"], sol: "#d08cb0",
    bas: [["rose", 122, 50, 44, "#fff0b0", 6], ["coupes", 239, 52, 50, "#7fe0d2", 4]],
    haut: [["coupes", 306, 36, 28, "#fff0c0", 5]],
  },
  {
    pal: { t: "#4fc79c", b: "#0f5a70", r: "#2a8a86", a: "#ffd07a", a2: "#fff0a0", v: "#8fdc8a", o: ["#f0ffe0", "#7fd8b8", "#0f5a70"] },
    fond: 8, roc: ["#46a898", "#207078"], pierre: ["#6cc8ac", "#58b6a0", "#84d8b8", "#4aa496"], sol: "#54b09c",
    bas: [["coupes", 122, 52, 50, "#ffe08a", 4], ["ombrelles", 239, 52, 62, "#ff9fb8", 6]],
    haut: [["rose", 306, 36, 30, "#fff0b0", 3]],
  },
  {
    pal: { t: "#a992f0", b: "#33247e", r: "#5f4bb0", a: "#ff9fd0", a2: "#ffd59a", v: "#66c7c0", o: ["#ffe8fa", "#b894f4", "#33247e"] },
    fond: 4, roc: ["#8c70dc", "#5a40b0"], pierre: ["#ac90f4", "#9a7ee8", "#bca0fa", "#886cd8"], sol: "#8a72dc",
    bas: [["lustre", 122, 52, 60, "#ffc06a", 2], ["rose", 239, 50, 44, "#ff9fc8", 5]],
    haut: [["ombrelles", 306, 34, 34, "#ffd08a", 12]],
  },
  {
    pal: { t: "#3f6fd0", b: "#0e1858", r: "#263c94", a: "#7fe8d8", a2: "#c8f7a8", v: "#3fb0a8", o: ["#d8ffe8", "#5f8cf0", "#0e1858"] },
    fond: 13, roc: ["#4460c0", "#24348c"], pierre: ["#6080e0", "#5270d0", "#7292ec", "#4662c4"], sol: "#4b68c8",
    bas: [["ombrelles", 122, 52, 62, "#5fe0cf", 8], ["coupes", 239, 50, 50, "#8fe89a", 9]],
    haut: [["coupes", 306, 36, 28, "#7fb8ff", 11]],
  },
];
GROTTES[6] = {
  pal: { t: "#5ccbd6", b: "#14507e", r: "#2e7ba4", a: "#ffb79a", a2: "#ffe0a0", v: "#5fcf9c", o: ["#e8fffa", "#78cfe0", "#14507e"] },
  fond: 7, roc: ["#7a86d8", "#3f4c9e"], pierre: ["#a2a8f0", "#8e96e4", "#b4b8f8", "#7a84d4"], sol: "#7c8cdc",
  omb: ["#f0faff", "#b2cdee", "#7e98d0"],
  bas: [["coupes", 122, 52, 46, "#ffb08e", 6], ["rose", 239, 50, 40, "#ffd98a", 4]],
  haut: [],
};
GROTTES[7] = {
  pal: { t: "#8fa8ee", b: "#28347e", r: "#5264b4", a: "#ffc0d8", a2: "#fff0c8", v: "#7fd0c8", o: ["#fdf0ff", "#a4b4f4", "#28347e"] },
  fond: 10, roc: ["#a884c8", "#64489a"], pierre: ["#caa4dc", "#b890d0", "#dab8e8", "#a680c4"], sol: "#a68ad0",
  omb: ["#fff0fa", "#c4b8ec", "#8e84d0"],
  bas: [["ombrelles", 122, 52, 58, "#ffb8d0", 4], ["lustre", 239, 52, 60, "#8fe0d8", 8]],
  haut: [["rose", 60, 26, 28, "#ffd08a", 5], ["ombrelles", 300, 26, 34, "#ff9fc8", 7]],
};
GROTTES[8] = {
  pal: { t: "#58c4e6", b: "#1a4f9c", r: "#3a78b8", a: "#ff9f8a", a2: "#ffd88a", v: "#4fcf9f", o: ["#e4fbff", "#78c0f0", "#1a4f9c"] },
  fond: 5, roc: ["#7a8ee6", "#40519e"], pierre: ["#a6b2f8", "#90a0ee", "#b8c2fc", "#7c8ee0"], sol: "#7f96e4",
  omb: ["#ffffff", "#dfe8f8", "#b4c4e4"],
  bas: [["lustre", 122, 52, 60, "#ff8f9e", 5], ["ombrelles", 239, 52, 62, "#c08bff", 3]],
  haut: [],
};
GROTTES[9] = {
  pal: { t: "#6fd0f0", b: "#123a86", r: "#2f69b0", a: "#ffc27a", a2: "#fff0b0", v: "#4fc0a8", o: ["#f0fcff", "#80c4f4", "#123a86"] },
  fond: 3, roc: ["#5f86d0", "#2c4a94"], pierre: ["#88a8ec", "#7496e0", "#9cb8f4", "#6284d0"], sol: "#6488d4",
  omb: ["#eef6ff", "#b0c8f0", "#7a94d4"],
  bas: [["rose", 122, 50, 42, "#ffd08a", 6], ["lustre", 239, 52, 60, "#ff9fb0", 4]],
  haut: [],
};
/* la petite grotte du coffre : une voûte, un vrai sol de sable, et le rebord de la roche devant */
function nicheG(c, cx, sol, a, h, C) {
  /* dessinée pour 84 de large et 86 de haut, puis mise à la taille */
  const y = sol - 26,
    pt = (m) => (...q) => c[m](...q.map((v, i) => (i % 2 ? sol + ((v - sol) * h) / 86 : cx + ((v - 180) * a) / 84))),
    M = pt("moveTo"),
    B = pt("bezierCurveTo"),
    Q = pt("quadraticCurveTo"),
    T = pt("lineTo"),
    z = a / 84;
  const voute = () => {
    c.beginPath();
    M(112, y + 26);
    B(92, y + 22, 94, y - 22, 116, y - 42);
    B(146, y - 66, 214, y - 66, 244, y - 42);
    B(266, y - 22, 268, y + 22, 248, y + 26);
    Q(180, y + 33, 112, y + 26);
    c.closePath();
  };
  c.save();
  voute();
  const g = c.createRadialGradient(cx, sol - h * 0.35, 6 * z, cx, sol - h * 0.47, a * 1.1);
  g.addColorStop(0, C[0]);
  g.addColorStop(0.5, C[1]);
  g.addColorStop(1, C[2]);
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  /* l'ombre de la voûte sur le fond */
  c.beginPath();
  M(104, y + 30);
  T(104, y + 4);
  B(94, y - 10, 100, y - 28, 116, y - 42);
  B(146, y - 66, 214, y - 66, 244, y - 42);
  B(260, y - 28, 266, y - 10, 256, y + 4);
  T(256, y + 30);
  c.shadowColor = "rgba(6,20,60,.75)";
  c.shadowBlur = 14 * z * K;
  c.lineWidth = 6;
  c.strokeStyle = "rgba(10,40,80,.35)";
  c.stroke();
  sansOmbre(c);
  /* le sol */
  c.beginPath();
  M(80, y + 8);
  B(130, y + 1, 230, y + 1, 280, y + 8);
  T(280, y + 50);
  T(80, y + 50);
  c.closePath();
  const s = c.createLinearGradient(0, y + 2, 0, y + 30);
  s.addColorStop(0, C[3]);
  s.addColorStop(1, C[4]);
  c.fillStyle = s;
  c.fill();
  c.restore();
  voute();
  c.lineWidth = 2.6;
  c.strokeStyle = C[5];
  c.stroke();
  c.restore();
}
const NICHES = {
  7: [["#6a5ab0", "#4a3a92", "#2c2468", "#8a78b8", "#b8a4d8", "rgba(255,236,250,.4)"], ["#ffe6c0", "#c890c0", "#6a4aa4", "#d8b098", "#ffe8c4", "rgba(255,246,230,.55)"]],
  6: [["#3f86b4", "#24598e", "#143a6c", "#5b7fae", "#8fb4d0", "rgba(224,248,255,.4)"], ["#b8f4ee", "#4aa6b8", "#1d5f8e", "#c9a878", "#f2dca8", "rgba(236,252,255,.5)"]],
  3: [["#2f7f9e", "#1d5f86", "#0e3f68", "#3f86a0", "#7fbccb", "rgba(214,248,255,.36)"], ["#ffd98a", "#4a9aa0", "#1f6f8c", "#c9a878", "#f2dca8", "rgba(214,248,255,.36)"]],
  4: [["#e8bf80", "#5f5f98", "#26357e", "#a08a80", "#e2c494", "rgba(255,232,180,.4)"], ["#ffe2a0", "#a48aa0", "#3f5fb8", "#c9a878", "#f8dfa8", "rgba(255,232,180,.5)"]],
};
/* peint par étapes : le décor suivant du mode infini se prépare pendant la partie, un morceau par image, sans rien ralentir */
function* peintAutre(c, L, R, eveil, n, G = GROTTES[n]) {
  SOUS.length = 0;
  const { H, yV: y, M } = MONDE,
    V = { L, R, H };
  DEC = 1;
  NUE = 1;
  c.save();
  MAT.fond(c, V, MAT.pal(G.pal), G.fond, 0, { x: 180, y: 0 }, {}, n === 4 ? (eveil ? 0.8 : 0.3) : 1);
  yield;
  if (n !== 4 || eveil) {
    /* la lumière qui descend : par le passage de la pieuvre, ou d'en haut, de biais */
    const g = c.createLinearGradient(0, -20, 0, H * 0.86),
      b = n === 3 ? 90 : 0;
    g.addColorStop(0, "rgba(236,250,255,.7)");
    g.addColorStop(0.4, "rgba(190,226,255,.25)");
    g.addColorStop(1, "rgba(150,200,255,0)");
    c.globalCompositeOperation = "screen";
    c.filter = `blur(${14 * K}px)`;
    c.fillStyle = g;
    for (const [a, e, k] of [[40, 140, 0.4], [26, 90, 0.5]]) {
      c.globalAlpha = k * (n === 4 ? 0.5 : 1);
      c.beginPath();
      c.moveTo(180 - a - b, -20);
      c.lineTo(180 + a - b, -20);
      c.lineTo(180 + e + b * 0.6, H * 0.86);
      c.lineTo(180 - e + b * 0.6, H * 0.86);
      c.fill();
    }
    c.globalAlpha = 1;
    c.filter = "none";
    c.globalCompositeOperation = "source-over";
  }
  yield;
  if (n === 4) {
    c.globalAlpha = eveil ? 0.7 : 0.45;
    for (const [x, h, k, s] of [[34, 190, "#2f8f9a", 4], [60, 130, "#3f9f8c", 7], [306, 150, "#3f78c0", 3], [332, 210, "#2f8f9a", 8]]) kelp(c, x, H - 40, h, k, 1.4, s);
    c.globalAlpha = 1;
  }
  for (const [x, a, b, s] of [[-6, 98, 56, 4 + n], [106, 94, 35, 9 + n], [248, 102, 37, 6 + n], [370, 100, 60, 2 + n]]) {
    rocher(c, x, H - 17, a, b, G.sol, s);
    yield;
  }
  if (n === 5) for (const [x, a, b, s] of [[60, 120, 60, 31], [200, 130, 62, 35], [330, 110, 60, 38]]) rocher(c, x, H + 42, a, b, G.sol, s);
  recif(c, eveil, G.bas.map(([g, x, d, h, k, s]) => [g, x, H - d, h, k, s]), eveil ? 0.04 : 0.1);
  yield;
  /* la roche */
  c.save();
  c.beginPath();
  M.forEach((P, m) => {
    P.forEach((a, i) => {
      if (!i) return c.moveTo(...a);
      const s = P[i + 1];
      s ? c.quadraticCurveTo(a[0], a[1], (a[0] + s[0]) / 2, (a[1] + s[1]) / 2) : c.lineTo(...a);
    });
    if (M.length > 1) {
      const b = m ? R + 40 : L - 40;
      c.lineTo(b, -200);
      c.lineTo(b, H + 200);
    } else {
      c.lineTo(R + 40, H + 200);
      c.lineTo(R + 40, -200);
      c.lineTo(L - 40, -200);
      c.lineTo(L - 40, H + 200);
    }
    c.closePath();
  });
  c.shadowColor = "rgba(8,10,56,.55)";
  c.shadowBlur = 16 * K;
  const q = c.createLinearGradient(0, y - 60, 0, y + 160);
  q.addColorStop(0, G.roc[0]);
  q.addColorStop(1, G.roc[1]);
  c.fillStyle = eveil ? q : fonce(G.roc[0], 0.2);
  c.fill();
  sansOmbre(c);
  c.clip();
  const [p0, p1, p2, p3] = G.pierre;
  const PIERRES = {
    2: [
      [36, y - 80, 74, 40, 3, p1], [106, y - 90, 50, 36, 7, p0], [330, y - 80, 74, 40, 23, p1], [262, y - 90, 50, 36, 27, p0],
      [-6, y + 8, 58, 46, 5, p3], [368, y + 4, 60, 46, 25, p3], [72, y + 6, 56, 38, 11, p1], [290, y + 5, 56, 38, 31, p1], [116, y - 26, 32, 44, 6, p2], [246, y - 26, 32, 44, 26, p2],
    ],
    3: [
      [28, y - 80, 78, 42, 3, p1], [124, y - 92, 64, 36, 7, p0], [236, y - 92, 64, 36, 17, p0], [334, y - 80, 78, 42, 13, p1],
      [0, y - 12, 48, 50, 5, p3], [360, y - 12, 48, 50, 15, p3], [66, y - 38, 48, 38, 11, p1], [296, y - 38, 48, 38, 21, p1],
      [180, y + 28, 124, 80, 9, p1], [180, y - 8, 108, 62, 6, p2], [320, y + 2, 40, 36, 14, p2],
    ],
    4: [
      [30, y - 78, 76, 42, 3, p1], [126, y - 88, 66, 38, 7, p0], [232, y - 90, 66, 40, 17, p0], [336, y - 78, 74, 46, 13, p1],
      [0, y - 4, 50, 52, 5, p3], [74, y - 34, 60, 37, 11, p1], [174, y - 40, 62, 40, 21, p1], [240, y - 14, 34, 40, 8, p2],
      [350, y + 16, 32, 52, 15, p3], [86, y - 6, 52, 30, 12, p2], [178, y - 8, 50, 30, 22, p2], [300, y - 2, 54, 58, 6, p1], [300, y + 46, 56, 20, 9, p2],
    ],
    6: [
      [30, y - 84, 80, 46, 3, p1], [130, y - 92, 66, 38, 7, p0], [234, y - 92, 66, 38, 17, p0], [334, y - 84, 80, 46, 13, p1],
      [0, y - 6, 50, 56, 5, p3], [360, y - 6, 50, 56, 15, p3], [90, y - 40, 60, 34, 11, p1], [180, y - 44, 60, 30, 9, p0], [270, y - 40, 60, 34, 21, p1],
      [30, y + 48, 44, 32, 6, p2], [330, y + 48, 44, 32, 14, p2], [92, y + 34, 48, 22, 12, p2], [180, y + 34, 60, 19, 10, p2], [268, y + 34, 48, 22, 22, p2],
    ],
    8: [
      [30, y - 84, 80, 46, 3, p1], [130, y - 92, 66, 38, 7, p0], [234, y - 92, 66, 38, 17, p0], [334, y - 84, 80, 46, 13, p1],
      [0, y - 16, 50, 56, 5, p3], [360, y - 16, 50, 56, 15, p3], [104, y - 38, 62, 34, 11, p1], [180, y - 42, 60, 30, 9, p0], [256, y - 38, 62, 34, 21, p1],
      [30, y + 36, 46, 30, 6, p2], [330, y + 36, 46, 30, 14, p2], [96, y + 26, 50, 20, 12, p2], [180, y + 36, 40, 14, 10, p2], [264, y + 26, 50, 20, 22, p2],
    ],
    9: [[-10, y - 100, 30, 70, 5, p3], [370, y - 100, 30, 70, 15, p3], [-10, y + 14, 28, 70, 9, p1], [370, y + 14, 28, 70, 19, p1]],
    7: [
      [30, y - 84, 80, 46, 3, p1], [130, y - 92, 66, 38, 7, p0], [234, y - 92, 66, 38, 17, p0], [334, y - 84, 80, 46, 13, p1],
      [0, y - 16, 50, 52, 5, p3], [360, y - 16, 50, 52, 15, p3], [76, y - 32, 64, 36, 11, p1], [284, y - 32, 64, 36, 21, p1], [180, y - 44, 60, 30, 9, p0],
      [64, y, 48, 20, 12, p2], [296, y, 48, 20, 22, p2], [108, y + 24, 30, 28, 6, p2], [252, y + 24, 30, 28, 26, p2], [180, y + 38, 70, 18, 10, p2],
    ],
    5: [
      [30, y - 104, 80, 44, 3, p1], [130, y - 112, 66, 38, 7, p0], [234, y - 112, 66, 38, 17, p0], [334, y - 104, 80, 44, 13, p1],
      [0, y - 30, 50, 56, 5, p3], [360, y - 30, 50, 56, 15, p3], [92, y - 48, 62, 38, 11, p1], [180, y - 54, 62, 36, 9, p0], [268, y - 48, 62, 38, 21, p1],
      [24, y + 16, 34, 38, 6, p2], [336, y + 16, 34, 38, 14, p2], [140, y - 34, 44, 19, 12, p2], [220, y - 34, 44, 19, 22, p2], [312, y - 12, 38, 30, 16, p2],
    ],
  };
  for (const [x, yy, a, b, s, col] of PIERRES[PIERRES[n] ? n : n === 13 ? 7 : n === 11 ? 6 : 9]) {
    rocher(c, x, yy, a, b, col, s + n * 3);
    yield;
  }
  for (const d of [0, 1]) for (const [yy, s] of [[y + 118, 8], [y + 236, 2], [y + 364, 10], [y + 494, 4], [y + 624, 13]]) {
    rocher(c, d ? 372 : -12, yy, 30, 74, p3, s + d * 30);
    yield;
  }
  for (const d of [-1, 1])
    for (let i = 0; i < 40; i++) {
      const x = -90 - (i % 5) * 96,
        yy = Math.floor(i / 5) * 118 + (i % 2) * 40 - 20,
        X = d < 0 ? x : 360 - x;
      if (d < 0 ? x + 90 < L : X - 90 > R) continue;
      rocher(c, X, yy, 78, 70, i % 3 ? p3 : p1, i + 30 + (d > 0 ? 50 : 0));
      yield;
    }
  /* le creux où l'on attend */
  if (n === 3) nicheG(c, 180, y + 26, 84, 86, NICHES[3][eveil]);
  if (n === 4) nicheG(c, FOYER.x, y + 30, 35, 68, NICHES[4][eveil]);
  if (n === 8) {
    const N = LOGE8,
      g = c.createRadialGradient(N.x, N.y + 9, 3, N.x, N.y, N.r * 1.25);
    blob(c, N.x, N.y, N.r * 1.16, N.r * 1.1, 5, 9, 0.05);
    g.addColorStop(0, "#7fc4ee");
    g.addColorStop(1, "#28529c");
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 2.6;
    c.strokeStyle = "rgba(236,250,255,.5)";
    c.stroke();
  }
  if (n === 13) nicheG(c, FETE.x, FETE.y, 80, 58, NICHES[13][eveil]);
  if (n === 7) nicheG(c, FETE.x, FETE.y, 80, 58, NICHES[7][eveil]);
  if (n === 6) nicheG(c, 180, GALERIE.y, 122, 58, NICHES[6][eveil]);
  if (n === 5) {
    const N = LOGE,
      g = c.createRadialGradient(N.x, N.y + 9, 3, N.x, N.y, N.r * 1.25);
    blob(c, N.x, N.y, N.r * 1.16, N.r * 1.12, 5, 9, 0.05);
    g.addColorStop(0, clair(G.pal.b, 0.34));
    g.addColorStop(1, G.pal.b);
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 2.6;
    c.strokeStyle = "rgba(236,250,255,.45)";
    c.stroke();
  }
  c.restore();
  yield;
  if (n === 8) {
    /* deux corniches dans l'eau, puis les coraux à réveiller */
    for (const [i, a] of [[6, -1], [7, 1]]) {
      const [, x, yy] = RECIF[i];
      rocher(c, x + a * 14, yy + 17, 40, 19, p1, 40 + i);
    }
    recif(c, eveil, RECIF);
  }
  if (n === 12)
    for (const [i, [x, yy]] of FANAUX.entries()) {
      rocher(c, x + (x < 180 ? -12 : 12), yy + 13, 34, 16, p1, 50 + i);
      yield;
    }
  recif(c, eveil, G.haut.map(([g, x, d, h, k, s]) => [g, x, y - d, h, k, s]));
  if (n === 4) {
    DEC = 0;
    halo(c, FOYER.x, FOYER.y, eveil ? 150 : 90, "#ffd98a", eveil ? 0.5 : 0.4);
  }
  c.restore();
  DEC = 0;
}

/* ---------- la grande pieuvre ----------
   autour de (0, 0), un cercle de 40. o = { t, rv : de endormie (0) à bien réveillée (1), lib : elle a lâché la roche, choc, baille,
   tend : [x, y] où va son bras, sur : la main est refermée } */
const MENTHE = "#5fd3c4";
const brasG = (c, L, w, cote = 1) => {
  membre(c, L, w, 1.6, MENTHE, { om: 0.2, l: 0.3, p: 0.8 });
  /* ses ventouses, en dessous, plus petites vers le bout */
  c.fillStyle = "rgba(240,255,250,.5)";
  const n = L.length - 1,
    pas = n > 15 ? 2 : 1;
  for (let i = Math.round(n * 0.2); i < n - n * 0.14; i += pas) {
    const [a, b] = L[i],
      [x, y] = L[i + 1],
      l = Math.hypot(x - a, y - b) || 1,
      r = lerp(w, 1.6, (i / n) ** 0.8);
    rond(c, a - ((y - b) / l) * r * 0.27 * cote, b + ((x - a) / l) * r * 0.27 * cote, r * 0.16);
    c.fill();
  }
};
/* un bras qui part à l'angle a et s'enroule de plus en plus vers son bout */
const enroule = (x, y, a, len, tour, onde, n = 22) => {
  const L = [[x, y]];
  for (let i = 1; i <= n; i++) {
    const u = i / n,
      h = a + tour * u * u * u + onde * Math.sin(u * 5);
    x += ((Math.cos(h) * len) / n) * (1.25 - 0.7 * u);
    y += ((Math.sin(h) * len) / n) * (1.25 - 0.7 * u);
    L.push([x, y]);
  }
  return L;
};
/* ses huit bras : [x, y, angle, longueur, enroulement, largeur], d'abord posés, puis pendants quand elle est libre */
const BRAS8 = [
  [[-15, 15, 2.9, 74, 3.9, 11], [-15, 15, 2.35, 72, 2.4, 11]],
  [[15, 15, 0.24, 74, -3.9, 11], [15, 15, 0.79, 72, -2.4, 11]],
  [[-13, 18, 2.55, 78, 3.2, 11.5], [-13, 18, 2.02, 80, 2.2, 11.5]],
  [[13, 18, 0.59, 78, -3.2, 11.5], [13, 18, 1.12, 80, -2.2, 11.5]],
  [[-9, 21, 2.2, 62, 4.6, 11], [-9, 21, 1.8, 72, 2.4, 11]],
  [[9, 21, 0.94, 62, -4.6, 11], [9, 21, 1.34, 72, -2.4, 11]],
  [[-4, 21, 1.72, 40, 3.7, 9.6], [-4, 21, 1.62, 56, 2.2, 9.6]],
  [[4, 21, 1.44, 36, 3.5, 9.6], [4, 21, 1.5, 52, -2, 9.6]],
];
function pieuvreG(c, o) {
  const { t, rv, lib } = o,
    r = Math.sin(t * (1.1 + rv)) * (0.02 - 0.006 * rv);
  BRAS8.forEach(([P, Q], i) => {
    if (o.tend && i === o.bras) return;
    const [x, y, a, l, to, w] = P.map((v, k) => lerp(v, Q[k], lib));
    brasG(c, enroule(x, y, a + Math.sin(t * 1.1 + i * 1.3) * (0.03 + 0.05 * lib), l, to, Math.sin(t * 1.3 + i * 1.1) * (0.06 + 0.12 * lib) + 0.06), w, to > 0 ? 1 : -1);
  });
  c.save();
  c.scale(1 + r + 0.05 * (o.choc || 0), 1 - r - 0.05 * (o.choc || 0));
  peau(c, "pieuvreG", MENTHE, [-36, -52, 72, 82], (c) => {
    c.beginPath();
    c.moveTo(0, 26);
    c.bezierCurveTo(-15, 26, -23, 22, -23, 13);
    c.bezierCurveTo(-23, 6, -20, 4, -24, -3);
    c.bezierCurveTo(-37, -20, -28, -48, 0, -48);
    c.bezierCurveTo(28, -48, 37, -20, 24, -3);
    c.bezierCurveTo(20, 4, 23, 6, 23, 13);
    c.bezierCurveTo(23, 22, 15, 26, 0, 26);
    c.closePath();
    chair(c, MENTHE, [-32, -50, 64, 76], { ...DOUX, om: 0.2, r: 0.35 });
    c.save();
    c.clip();
    halo(c, -8, -36, 24, "#e6fff6", 0.4);
    grainsV(c, [[-15, -30, 4.4, 0.8, 0.4], [-5, -39, 3, 0.8], [9, -36, 3.8, 0.8, -0.3], [18, -25, 3, 0.9], [-20, -17, 2.6, 1], [3, -26, 2.4, 0.8], [-8, -21, 1.9], [13, -14, 2]], "#35a89a", 0.3);
    c.restore();
    halo(c, -17, 14, 7, "#ff9fb4", 0.3);
    halo(c, 17, 14, 7, "#ff9fb4", 0.3);
    for (const s of [-1, 1]) halo(c, s * 13, 3.6, 10, clair(MENTHE, 0.5), 0.5);
  });
  /* les yeux : fermés, puis à demi, puis ouverts */
  const oeil = (x, q) => {
    const R = 4.7,
      y = 4.6;
    if (q < 0.12) return petitOeil(c, x, y, R, 0);
    petitOeil(c, x, y, R, 1, o.rx || 0, o.ry || 0);
    if (q < 0.95) {
      /* la paupière descend sur l'œil et retombe vers le dehors : elle a sommeil, jamais fâchée */
      const h = y + lerp(R * 0.8, -R * 1.25, q),
        d = x < 0 ? 1 : -1,
        bord = () => {
          c.moveTo(x + R * 1.5, h - d * 1.1);
          c.quadraticCurveTo(x, h + R * 0.5, x - R * 1.5, h + d * 1.1);
        };
      c.save();
      rond(c, x, y, R * 1.12);
      c.clip();
      c.beginPath();
      bord();
      c.lineTo(x - R * 1.5, y - R * 2);
      c.lineTo(x + R * 1.5, y - R * 2);
      c.closePath();
      c.fillStyle = "#7fdccf";
      c.fill();
      c.strokeStyle = "rgba(30,60,92,.8)";
      c.lineWidth = 1.2;
      c.beginPath();
      bord();
      c.stroke();
      c.restore();
    }
  };
  const cli = rv > 0.4 && t % 4.7 < 0.14 ? 0 : 1;
  oeil(-13, cli * doux((rv - 0.16) / 0.68) * 1.06);
  oeil(13, cli * doux((rv - 0.16) / 0.68) * 1.06);
  /* la bouche : un souffle quand elle dort, un bâillement, puis un sourire */
  const ba = o.baille || 0;
  if (ba > 0.05 || rv < 0.3) {
    c.fillStyle = "#5a3a78";
    const s = 0.5 + 0.5 * Math.sin(t * 1.1);
    ell(c, 0, 14.6 + ba, lerp(1.7 + s * 0.7, 5, ba), lerp(1.5 + s * 0.7, 6.2, ba));
    c.fill();
  } else levre(c, rv > 0.9 && lib > 0.5 ? "ok" : "n", 0, 14, 4.4);
  c.restore();
  /* le bonnet de nuit, qui s'envole quand elle se réveille */
  const v = o.bonnet || 0;
  if (v < 1) {
    c.save();
    c.globalAlpha *= 1 - doux((v - 0.5) * 2);
    c.translate(9 + v * 46, -37 - Math.sin(v * PI) * 46 + v * 10 + Math.sin(t * 1.1) * 0.6);
    c.rotate(0.42 + v * 2.4);
    c.scale(0.86, 0.86);
    peau(c, "bonnetG", "#6a86f0", [-24, -30, 62, 42], (c) => {
      c.beginPath();
      c.moveTo(-19, 2);
      c.bezierCurveTo(-14, -20, 6, -30, 20, -20);
      c.bezierCurveTo(28, -14, 31, -6, 31, 2);
      c.bezierCurveTo(26, -6, 22, -8, 18, 3);
      c.closePath();
      chair(c, "#6a86f0", [-19, -28, 50, 32], {
        g: 0.1,
        f(c) {
          c.strokeStyle = "rgba(255,255,255,.55)";
          c.lineWidth = 3.4;
          for (const [a, b, x, y] of [[-8, -30, -2, 6], [6, -32, 9, 6], [20, -26, 20, 4]]) {
            c.beginPath();
            c.moveTo(a, b);
            c.quadraticCurveTo(a + 6, -8, x, y);
            c.stroke();
          }
        },
      });
      c.beginPath();
      c.roundRect(-22, -2, 43, 9, 4.5);
      chair(c, "#f4f8ff", [-22, -2, 43, 9], { g: 0, om: 0.2 });
      rond(c, 31, 4, 5.4);
      chair(c, "#ffe08a", [25, -2, 12, 12], { g: 0, om: 0.2 });
    });
    c.restore();
  }
  /* elle dort : une bulle au bout du nez, et des z qui montent */
  const so = 1 - doux((rv - 0.25) / 0.35);
  if (so > 0.02) {
    const b = 0.5 + 0.5 * Math.sin(t * 1.1);
    bulle(c, 3 + b * 8, 17 + b * 3, (3 + 7 * b) * so, 1);
    c.textAlign = "center";
    c.fillStyle = "#fff";
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.28 + i / 3) % 1;
      c.globalAlpha = Math.sin(u * PI) * 0.95 * so;
      c.font = `800 ${(9 + u * 9).toFixed(1)}px Inter, system-ui, sans-serif`;
      c.fillText("z", 40 + u * 20 + Math.sin(u * 7) * 3, -18 - u * 34);
    }
    c.globalAlpha = 1;
  }
}

/* ---------- le vieux coffre ----------
   son pied en (0, 0) ; ouv = de fermé (0) à ouvert (1) */
function coffreG(c, t, ouv) {
  const W = 39,
    H1 = 27,
    or = "#eab64c",
    couv = (c, dedans) => {
      c.beginPath();
      c.moveTo(-W - 1, 0);
      c.lineTo(-W - 1, -9);
      c.bezierCurveTo(-W + 2, -29, W - 2, -29, W + 1, -9);
      c.lineTo(W + 1, 0);
      c.closePath();
      if (dedans) {
        c.fillStyle = "#7a3450";
        c.fill();
        c.lineWidth = 4;
        c.strokeStyle = "#a8683c";
        c.stroke();
        return;
      }
      chair(c, "#b87444", [-W, -28, 2 * W, 28], {
        lx: 0.35, ly: 0.2, g: 0.1, om: 0.4,
        f(c) {
          c.strokeStyle = "rgba(80,34,50,.35)";
          c.lineWidth = 1.4;
          for (const h of [0.35, 0.68]) {
            c.beginPath();
            c.moveTo(-W, -9 * h);
            c.bezierCurveTo(-W + 3, -29 * h, W - 3, -29 * h, W, -9 * h);
            c.stroke();
          }
        },
      });
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(s * 21, 0);
        c.quadraticCurveTo(s * 21, -16, s * 18, -23.6);
        c.lineTo(s * 25, -22);
        c.quadraticCurveTo(s * 29, -14, s * 29, 0);
        c.closePath();
        chair(c, or, [s * 24 - 6, -24, 12, 24], { g: 0, om: 0.3 });
      }
    };
  /* ouvert, on voit le dedans du couvercle, relevé derrière */
  if (ouv > 0.02) {
    c.save();
    c.translate(0, -H1 - 2 * ouv);
    c.scale(1, lerp(0.3, 1.1, ouv));
    couv(c, 1);
    c.restore();
    halo(c, 0, -H1 - 8, 34 + 30 * ouv, "#ffe9a6", ouv);
    ell(c, 0, -H1 + 1, W - 2, 8 * ouv);
    c.fillStyle = "#fff3c4";
    c.fill();
  }
  peau(c, "coffreG", "#a8683c", [-W - 4, -H1 - 3, 2 * W + 8, H1 + 6], (c) => {
    c.beginPath();
    c.roundRect(-W, -H1, 2 * W, H1, [2, 2, 7, 7]);
    chair(c, "#a8683c", [-W, -H1, 2 * W, H1], {
      lx: 0.35, ly: 0.1, g: 0.1, om: 0.46,
      f(c) {
        c.strokeStyle = "rgba(70,28,48,.4)";
        c.lineWidth = 1.5;
        for (const y of [-18, -9]) {
          c.beginPath();
          c.moveTo(-W, y);
          c.lineTo(W, y);
          c.stroke();
        }
      },
    });
    for (const s of [-1, 1]) {
      c.beginPath();
      c.roundRect(s * 25 - 4, -H1, 8, H1, 2);
      chair(c, or, [s * 25 - 4, -H1, 8, H1], { g: 0, om: 0.3 });
      for (const y of [-21, -6]) {
        rond(c, s * 25, y, 1.5);
        c.fillStyle = "#fff0bc";
        c.fill();
      }
    }
    c.beginPath();
    c.roundRect(-W - 1, -H1 - 2, 2 * W + 2, 5, 2.5);
    chair(c, or, [-W - 1, -H1 - 2, 2 * W + 2, 5], { g: 0, om: 0.3 });
  });
  if (ouv < 0.98) {
    c.save();
    c.translate(0, -H1 - 11 * ouv);
    c.scale(1, 1 - ouv);
    if (ouv > 0) c.globalAlpha = 1 - doux((ouv - 0.5) * 2);
    ouv > 0 ? couv(c) : peau(c, "couvG", "#b87444", [-W - 3, -29, 2 * W + 6, 32], couv);
    /* le moraillon descend du couvercle ; son anneau tient les deux brins de la chaîne */
    c.beginPath();
    c.roundRect(-6, -7, 12, 20, 4);
    chair(c, or, [-6, -7, 12, 20], { g: 0, om: 0.3 });
    c.translate(0, 18);
    anneauG(c);
    c.restore();
  }
}
/* l'or des chaînes : un trait foncé, puis un trait clair au milieu */
const OR = ["#94601f", "#e2ab4a", "#ffe9ad"];
const metal = (c, trace, w, clair = 0) => {
  c.lineCap = "butt";
  [w, w * 0.68, w * 0.24].forEach((l, i) => {
    c.beginPath();
    trace(i);
    c.lineWidth = l;
    c.strokeStyle = i === 1 && clair ? "#f3c667" : OR[i];
    c.stroke();
  });
};
/* un cadenas pendu à l'anneau (0, 0). q = 0 fermé, 1 parti.
   L'anse passe dans l'anneau : devant lui à gauche, derrière lui à droite. Quand il s'ouvre, elle pivote, sort de l'anneau, et il tombe */
const ANNEAU = 5.6;
const anneauG = (c, a0 = 0, a1 = TAU) => metal(c, () => c.arc(0, 0, ANNEAU, a0, a1), 3.2);
function cadenasG(c, k, q, t, i, tenu = 1) {
  const e = doux(q / 0.4),
    f = doux((q - 0.42) / 0.58),
    b = Math.sin(t * 1.2 + i * 1.7) * 0.045 * (1 - e);
  c.save();
  if (tenu) anneauG(c);
  if (f < 1) {
    c.save();
    c.globalAlpha *= 1 - f * f;
    c.translate(0, 5 * e + f * f * 40);
    c.rotate(b + f * (i % 2 ? 0.5 : -0.5));
    if (q > 0) halo(c, 0, 26, 42 * Math.sin(cl(q * 1.4) * PI) + 10, "#ffe9a6", 0.9);
    /* l'anse, qui tourne autour de sa jambe droite */
    c.save();
    c.translate(6.4, 15);
    c.rotate(e * 1.02);
    c.translate(-6.4, -15 - 3 * e);
    metal(c, () => {
      c.moveTo(-6.4, 17 - 5 * e);
      c.lineTo(-6.4, 8);
      c.arc(0, 8, 6.4, PI, TAU);
      c.lineTo(6.4, 19);
    }, 4.2, 1);
    c.restore();
    peau(c, "cadenasG", "#eab64c", [-17, 11, 34, 32], (c) => {
      c.beginPath();
      c.roundRect(-15, 13, 30, 27, 10);
      chair(c, "#eab64c", [-15, 13, 30, 27], { g: 0.1, om: 0.32, l: 0.5 });
      rond(c, 0, 26.6, 10.8);
      const g = c.createRadialGradient(0, 23, 1, 0, 26, 11);
      g.addColorStop(0, "#3f63b8");
      g.addColorStop(1, "#16235f");
      c.fillStyle = g;
      c.fill();
      c.lineWidth = 1.2;
      c.strokeStyle = "rgba(255,244,200,.8)";
      c.stroke();
    });
    dessineObjet(c, k, 0, k === 3 ? 25 : 26.8, (k === 3 ? 7.4 : 8) / OBJ[k].r, { ...REPOS, t });
    c.restore();
    /* le côté droit de l'anneau repasse devant l'anse */
    if (e < 0.35) anneauG(c, -0.1, 1.42);
  }
  c.restore();
}
/* la chaîne : deux brins, chacun d'un piton dans la roche jusqu'au moraillon du coffre. Un maillon sur deux est vu de face, l'autre
   de profil ; les cadenas pendent à des maillons de face. ch = 1 tendue, 0 tombée le long de la roche */
function brinG(s, ch) {
  const y = MONDE.yV,
    x0 = 180 + s * 87,
    A = [x0, y + 31],
    B = [lerp(x0 + s * 1, 180 + s * 1.5, ch), lerp(y + 126, y + 9, ch)],
    C = [lerp(x0 + s * 3, 180 + s * 31, ch), lerp(y + 78, y + 50, ch)],
    P = Array.from({ length: 81 }, (_, i) => {
      const t = i / 80,
        u = 1 - t;
      return [0, 1].map((d) => u * u * A[d] + 2 * u * t * C[d] + t * t * B[d]);
    });
  let l = 0;
  const S = P.map((p, i) => (i ? (l += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])) : 0));
  /* trois tronçons, pour qu'un maillon de face tombe pile là où pend chaque cadenas */
  const R = [0],
    ou = (x) => S[P.findIndex((p) => (s < 0 ? p[0] >= x : p[0] <= x))],
    F = ch > 0.999 ? [ou(180 + s * 62), ou(180 + s * 21), l] : [l * 0.28, l * 0.7, l];
  F.forEach((f, k) => {
    const d = k ? F[k - 1] : 0,
      n = [4, 6, 4][k];
    for (let i = 1; i <= n; i++) R.push(d + ((f - d) * i) / n);
  });
  return R.map((v) => {
    let j = 1;
    while (j < 80 && S[j] < v) j++;
    const q = (v - S[j - 1]) / (S[j] - S[j - 1] || 1),
      [a, b] = P[j - 1],
      [x, z] = P[j];
    return [lerp(a, x, q), lerp(b, z, q), Math.atan2(z - b, x - a)];
  });
}
/* où pendent les cadenas : un ou deux par brin, et un au moraillon quand leur nombre est impair */
let MAILLES = [];
function accroche(n) {
  const D = [brinG(-1, 1), brinG(1, 1)],
    m = n >> 1;
  MAILLES = [];
  for (let i = 0; i < n; i++) {
    if (n % 2 && i === m) MAILLES.push([180, MONDE.yV + 9]);
    else MAILLES.push((i < m ? D[0] : D[1])[m === 1 ? 4 : (i < m ? i : n - 1 - i) ? 10 : 4].slice(0, 2));
  }
}
const chaineG = (c, ch) => {
  for (const s of [-1, 1]) {
    const B = brinG(s, ch);
    /* le piton, planté dans la roche */
    const [x0, y0] = B[0];
    rond(c, x0, y0 - 1, 7.2);
    chair(c, "#c98f3c", [x0 - 7, y0 - 8, 14, 14], { g: 0, om: 0.36 });
    for (const par of [0, 1])
      B.forEach(([x, y, a], i) => {
        if (i % 2 !== par || (i === B.length - 1 && !par)) return;
        c.save();
        c.translate(x, y);
        c.rotate(a);
        par
          ? metal(c, () => (c.moveTo(-4.6, 0), c.lineTo(4.6, 0)), 3.4, 1)
          : metal(c, () => c.ellipse(0, 0, 4.9, 3.3, 0, 0, TAU), 2.4);
        c.restore();
      });
  }
};
