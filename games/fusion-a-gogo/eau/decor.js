/* Le décor : la grotte où Zeni est coincé. Peint une seule fois dans deux images (l'ombre, puis la grotte réveillée) ;
   pendant la partie, seule la transparence de la seconde change. Repère : 360 de large, y vers le bas. */
const MONDE = { W: 360, H: 700, yV: 128, sens: -1, sol: 600 }; /* sens = -1 : tout monte (l'eau) ; 1 : tout tombe (le verger), jusqu'à sol */
const Z0 = { x: 180, y: 0, r: 35 };
/* le contour de la grotte : là où les objets se posent */
let PAROIS = [];
function poseGrotte(H, scene = 0) {
  MONDE.H = H;
  if (scene === 1) return poseLanterne(H);
  Z0.r = 35;
  const y = MONDE.yV;
  Z0.y = y + 15;
  const G = [
      [13, H + 200],
      [13, y + 92],
      [22, y + 66],
      [44, y + 44],
      [82, y + 27],
      [122, y + 17],
      [141, y + 4],
      [143, -200],
    ],
    D = [
      [347, H + 200],
      [347, y + 88],
      [337, y + 62],
      [312, y + 42],
      [276, y + 28],
      [238, y + 17],
      [219, y + 4],
      [217, -200],
    ];
  PAROIS = [];
  for (const L of [G, D]) for (let i = 1; i < L.length; i++) PAROIS.push([...L[i - 1], ...L[i]]);
  MONDE.G = G;
  MONDE.D = D;
}
const PALG = { t: "#3fa6d8", b: "#1b3f9a", r: "#3a5fae", a: "#ff8f8a", a2: "#ffc27a", v: "#3fb58f", o: ["#c8f4ff", "#7fb0ee", "#22348e"] };
/* c est déjà dans le repère du monde ; L et R = ce qu'on voit à gauche et à droite */
const recif = (c, eveil, Q, loin = 0) => {
  const d = DEC;
  DEC = eveil ? 0 : 1;
  for (const [g, x, y, h, k, s] of Q) corailG(c, g, x, y, h, k, s, loin);
  DEC = d;
};
function peintGrotte(c, L, R, eveil) {
  SOUS.length = 0;
  const { H, yV: y } = MONDE;
  DEC = 1;
  NUE = 1;
  const V = { L, R, H },
    p = MAT.pal(PALG);
  c.save();
  MAT.fond(c, V, p, 6, 0, { x: 180, y: 0 }, {}, 1);
  /* le puits de lumière au-dessus de Zeni */
  c.globalCompositeOperation = "screen";
  c.filter = `blur(${14 * K}px)`;
  const g = c.createLinearGradient(0, -20, 0, H * 0.86);
  g.addColorStop(0, "rgba(214,250,255,.85)");
  g.addColorStop(0.35, "rgba(150,226,255,.34)");
  g.addColorStop(1, "rgba(120,200,255,0)");
  for (const [a, b, k] of [
    [44, 150, 0.45],
    [32, 104, 0.6],
    [20, 60, 0.7],
  ]) {
    c.globalAlpha = k;
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(180 - a, -20);
    c.lineTo(180 + a, -20);
    c.lineTo(180 + b, H * 0.86);
    c.lineTo(180 - b, H * 0.86);
    c.fill();
  }
  c.globalAlpha = 1;
  c.filter = "none";
  c.globalCompositeOperation = "source-over";
  for (const [x, a, b, s] of [
    [-8, 96, 58, 4],
    [100, 92, 34, 9],
    [250, 100, 36, 6],
    [372, 100, 62, 2],
  ])
    rocher(c, x, H - 18, a, b, "#6f8ee0", s);
  /* le récif du bas, derrière le coquillage et la vague : un peu fondu dans l'eau, pour qu'ils restent bien lisibles */
  recif(c, eveil, [
    ["ombrelles", 122, H - 52, 62, "#c08bff", 3],
    ["lustre", 239, H - 52, 62, "#ff8f9e", 5],
  ], eveil ? 0.04 : 0.1);
  /* la roche de la voûte : une masse, puis des pierres posées le long du bord */
  for (const [P, d] of [
    [MONDE.G, -1],
    [MONDE.D, 1],
  ]) {
    const bord = d < 0 ? L - 40 : R + 40,
      q = c.createLinearGradient(d < 0 ? 143 : 217, 0, d < 0 ? -30 : 390, y + 120);
    q.addColorStop(0, eveil ? "#5f7fd8" : "#4c69bd");
    q.addColorStop(1, "#1f2f86");
    c.beginPath();
    P.forEach((a, i) => {
      if (!i) return c.moveTo(a[0], a[1]);
      const n = P[i + 1];
      n ? c.quadraticCurveTo(a[0], a[1], (a[0] + n[0]) / 2, (a[1] + n[1]) / 2) : c.lineTo(a[0], a[1]);
    });
    c.lineTo(bord, -200);
    c.lineTo(bord, H + 200);
    c.closePath();
    c.shadowColor = "rgba(8,16,70,.5)";
    c.shadowBlur = 16 * K;
    c.fillStyle = q;
    c.fill();
    sansOmbre(c);
    c.save();
    c.clip();
    const X = (x) => (d < 0 ? x : 360 - x);
    for (const [x, yy, a, b, s, col] of [
      [40, y - 74, 74, 40, 3, "#7c8fe0"],
      [112, y - 88, 52, 34, 7, "#8fa4ee"],
      [-6, y + 4, 60, 46, 5, "#7486d8"],
      [72, y + 6, 56, 38, 11, "#8d9cec"],
      [122, y - 26, 34, 42, 6, "#a3b2f6"],
      [-10, y + 116, 28, 58, 8, "#7486d8"],
      [-12, y + 230, 30, 70, 2, "#6e80d4"],
      [-12, y + 360, 30, 76, 10, "#6e80d4"],
      [-12, y + 490, 30, 76, 4, "#6e80d4"],
      [-12, y + 620, 30, 76, 13, "#6e80d4"],
    ])
      rocher(c, X(x), yy, a, b, col, s + (d > 0 ? 20 : 0));
    /* au large (tablette, ordinateur), la roche continue */
    for (let i = 0; i < 40; i++) {
      const x = -90 - (i % 5) * 96,
        yy = Math.floor(i / 5) * 118 + (i % 2) * 40 - 20;
      if (d < 0 ? x + 90 < L : X(x) - 90 > R) continue;
      rocher(c, X(x), yy, 78, 70, i % 3 ? "#6478cc" : "#7486d8", i + 30 + (d > 0 ? 50 : 0));
    }
    c.restore();
  }
  /* des coraux sur la voûte, là où aucun objet ne se pose : d'un côté et de l'autre, pas les mêmes */
  recif(c, eveil, [
    ["ombrelles", 80, y - 30, 36, "#ff8fb8", 4],
    ["coupes", 281, y - 32, 28, "#b795ff", 6],
    ["lustre", 312, y - 30, 32, "#66dfd0", 3],
  ]);
  if (eveil) {
    DEC = 0;
    for (const [x, yy, r, k] of [
      [60, y - 6, 60, "#ffb0d8"],
      [300, y - 6, 60, "#a8f0ff"],
      [180, y - 90, 90, "#ffffff"],
    ])
      halo(c, x, yy, r, k, 0.3);
  }
  c.restore();
  DEC = 0;
}

/* ---------- deuxième scène : la lanterne ----------
   Deux coupoles, et entre elles une avancée de roche. La lanterne y pend ; Zeni attend dans une petite niche juste au-dessus. */
const NICHE = { x: 180, y: 0, r: 27 };
function poseLanterne(H) {
  const y = MONDE.yV;
  Z0.r = 29;
  Z0.y = y + 104;
  NICHE.y = y + 14;
  const P = [
    [13, H + 200], [13, y + 74], [22, y + 40], [48, y + 12], [84, y], [114, y + 7], [136, y + 26], [152, y + 48], [180, y + 55],
    [208, y + 48], [224, y + 26], [246, y + 7], [276, y], [312, y + 12], [338, y + 40], [347, y + 74], [347, H + 200],
  ];
  PAROIS = [];
  for (let i = 1; i < P.length; i++) PAROIS.push([...P[i - 1], ...P[i]]);
  MONDE.P = P;
}
const PALN = { t: "#4a5fc0", b: "#171c66", r: "#34408e", a: "#ffb36b", a2: "#ffd98a", v: "#4f9fc0", o: ["#ffe9b8", "#8f9cf0", "#1a1f6a"] };
function peintLanterne(c, L, R, eveil) {
  SOUS.length = 0;
  const { H, yV: y, P } = MONDE;
  DEC = 1;
  NUE = 1;
  const V = { L, R, H };
  c.save();
  MAT.fond(c, V, MAT.pal(PALN), 11, 0, { x: 180, y: Z0.y }, {}, eveil ? 0.6 : 0.3);
  /* au loin, des laminaires et des éponges : pas les mêmes plantes que dans la première grotte */
  c.globalAlpha = eveil ? 0.75 : 0.5;
  for (const [x, h, k, s] of [
    [38, 210, "#3f8fb0", 3],
    [66, 150, "#4aa39c", 6],
    [300, 190, "#5a7fd0", 2],
    [328, 240, "#3f8fb0", 9],
  ])
    kelp(c, x, H - 40, h, k, 1.4, s);
  c.globalAlpha = 1;
  for (const [x, a, b, s] of [
    [-4, 100, 54, 14],
    [112, 96, 36, 19],
    [246, 104, 38, 16],
    [368, 100, 58, 12],
  ])
    rocher(c, x, H - 16, a, b, "#7078d4", s);
  recif(c, eveil, [
    ["lustre", 122, H - 52, 62, "#ff9a78", 2],
    ["coupes", 246, H - 52, 46, "#c08bff", 7],
  ], eveil ? 0.03 : 0.1);
  /* la lumière chaude de la lanterne sur l'eau */
  if (eveil) {
    c.globalCompositeOperation = "screen";
    for (const [r, a] of [
      [420, 0.55],
      [250, 0.5],
      [120, 0.5],
    ])
      halo(c, 180, Z0.y, r, "#ffb765", a);
    c.globalCompositeOperation = "source-over";
  }
  /* la roche, d'un seul tenant */
  c.save();
  c.beginPath();
  P.forEach((a, i) => {
    if (!i) return c.moveTo(...a);
    const n = P[i + 1];
    n ? c.quadraticCurveTo(a[0], a[1], (a[0] + n[0]) / 2, (a[1] + n[1]) / 2) : c.lineTo(...a);
  });
  c.lineTo(R + 40, H + 200);
  c.lineTo(R + 40, -200);
  c.lineTo(L - 40, -200);
  c.lineTo(L - 40, H + 200);
  c.closePath();
  c.shadowColor = "rgba(8,10,56,.6)";
  c.shadowBlur = 16 * K;
  c.fillStyle = eveil ? "#5a5fc4" : "#3f4aa4";
  c.fill();
  sansOmbre(c);
  c.clip();
  for (const [x, yy, a, b, s, col] of [
    [30, y - 86, 80, 40, 3, "#7a80dc"],
    [128, y - 96, 66, 36, 7, "#8a8ce8"],
    [236, y - 94, 66, 36, 17, "#8a8ce8"],
    [334, y - 86, 80, 40, 13, "#7a80dc"],
    [84, y - 42, 66, 38, 11, "#9492ee"],
    [276, y - 42, 66, 38, 21, "#9492ee"],
    [2, y - 14, 50, 52, 5, "#7478d4"],
    [358, y - 14, 50, 52, 15, "#7478d4"],
    [84, y - 4, 54, 31, 12, "#a09cf6"],
    [276, y - 4, 54, 31, 22, "#a09cf6"],
    [180, y - 40, 62, 44, 8, "#a09cf6"],
    [150, y + 16, 34, 42, 6, "#9a98f2"],
    [210, y + 16, 34, 42, 26, "#9a98f2"],
    [180, y + 40, 38, 20, 9, "#aca6fa"],
  ])
    rocher(c, x, yy, a, b, col, s);
  for (const X of [(x) => x, (x) => 360 - x])
    for (const [yy, s] of [
      [y + 112, 8],
      [y + 232, 2],
      [y + 362, 10],
      [y + 492, 4],
      [y + 622, 13],
    ])
      rocher(c, X(-12), yy, 30, 74, "#6a70cc", s + (X(0) ? 30 : 0));
  for (const d of [-1, 1])
    for (let i = 0; i < 40; i++) {
      const x = -90 - (i % 5) * 96,
        yy = Math.floor(i / 5) * 118 + (i % 2) * 40 - 20,
        X = d < 0 ? x : 360 - x;
      if (d < 0 ? x + 90 < L : X - 90 > R) continue;
      rocher(c, X, yy, 78, 70, i % 3 ? "#6068c4" : "#6a70cc", i + 30 + (d > 0 ? 50 : 0));
    }
  /* la niche de Zeni */
  const N = NICHE;
  blob(c, N.x, N.y, N.r * 1.14, N.r * 1.12, 5, 9, 0.05);
  const g = c.createRadialGradient(N.x, N.y + 12, 3, N.x, N.y, N.r * 1.2);
  g.addColorStop(0, eveil ? "#b06a5e" : "#2a2f80");
  g.addColorStop(1, eveil ? "#3a2a78" : "#12164f");
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = eveil ? "rgba(255,214,150,.5)" : "rgba(150,164,244,.4)";
  c.stroke();
  c.restore();
  /* coraux et anémones au-dessus des coupoles */
  recif(c, eveil, [
    ["rose", 76, y - 34, 32, "#ff93bd", 3],
    ["lustre", 106, y - 32, 28, "#ffc06a", 8],
    ["coupes", 262, y - 32, 30, "#66dfd0", 5],
    ["ombrelles", 294, y - 34, 34, "#b795ff", 12],
  ]);
  c.restore();
  DEC = 0;
}
/* la lanterne, autour de (0, 0) : feu = de 0 à 1 ; n sur N = combien de lumières y sont entrées ; dedans(c) peint ce qu'elle contient */
function lanterne(c, t, feu, n, N, dedans) {
  const R = 29,
    laiton = "#d9a04a";
  halo(c, 0, 0, 60 + feu * 90, "#ffc46a", 0.18 + 0.6 * feu);
  /* le fond du globe */
  dansGlobe(c, R, () => {
    const g = c.createRadialGradient(0, 4, 2, 0, 0, R);
    g.addColorStop(0, mix("#26307e", "#fff0c0", feu));
    g.addColorStop(1, mix("#141a56", "#ff9f4a", feu * 0.8));
    c.fillStyle = g;
    c.fillRect(-R, -R, 2 * R, 2 * R);
    dedans && dedans(c);
  });
  bulle(c, 0, 0, R);
  /* deux montants qui suivent le verre */
  piece(c, "montants", 50, "", [-R - 4, -R - 14, 2 * R + 8, 2 * R + 30], (c) => {
    c.lineCap = "round";
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(s * 9, -R + 1);
      c.bezierCurveTo(s * 40, -R * 0.6, s * 40, R * 0.6, s * 11, R - 1);
      c.lineWidth = 3.6;
      c.strokeStyle = "#8a5a2a";
      c.stroke();
      c.lineWidth = 1.5;
      c.strokeStyle = "#ffdf9a";
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-14, -R + 4);
    c.bezierCurveTo(-13, -R - 7, -6, -R - 9, 0, -R - 10);
    c.bezierCurveTo(6, -R - 9, 13, -R - 7, 14, -R + 4);
    c.quadraticCurveTo(0, -R + 9, -14, -R + 4);
    c.closePath();
    chair(c, laiton, [-14, -R - 10, 28, 18], { g: 0.3, l: 0.5 });
    c.beginPath();
    c.moveTo(-15, R - 5);
    c.quadraticCurveTo(0, R + 1, 15, R - 5);
    c.bezierCurveTo(15, R + 5, 9, R + 9, 0, R + 9);
    c.bezierCurveTo(-9, R + 9, -15, R + 5, -15, R - 5);
    c.closePath();
    chair(c, laiton, [-15, R - 5, 30, 14], { g: 0.3, l: 0.4 });
  });
  /* une perle par lumière, tout autour du verre : on voit combien il en reste */
  for (let i = 0; i < N; i++) {
    const b = PI - ((i + 0.5) / N) * PI,
      x = Math.cos(b) * (R + 1),
      y = Math.abs(Math.sin(b)) * (R + 1),
      on = i < n;
    if (on) halo(c, x, y, 9, "#ffe39a", 0.9);
    rond(c, x, y, 2.9);
    c.fillStyle = on ? "#fff6cf" : "#2a3388";
    c.fill();
    c.lineWidth = 0.9;
    c.strokeStyle = on ? "#ffcf6a" : "rgba(170,184,255,.75)";
    c.stroke();
  }
}
const dansGlobe = (c, R, f) => {
  c.save();
  dansRond(c, 0, 0, R - 1);
  f();
  c.restore();
};
