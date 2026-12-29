/* Aventure, les lieux : la palette de chacun (PAL), son décor fixe (LIEUX, peint une fois), et ses plantes et bêtes qui bougent
   (VIVANT). t = haut de l'eau, b = fond, r = roche, a et a2 = coraux, v = plantes, o = trois couleurs de lumière. */
const PAL = {
  corail: {
    t: "#5fc6cd",
    b: "#1f7fa8",
    r: "#2c6f8f",
    a: "#ff8b7a",
    a2: "#ffc27a",
    v: "#3fb08a",
  },
  courant: {
    t: "#3fb0b8",
    b: "#175f8c",
    r: "#22607f",
    a: "#ffb36b",
    a2: "#8fe6cf",
    v: "#4fc09a",
  },
  ruines: {
    t: "#3b93b4",
    b: "#174a7a",
    r: "#2a5578",
    a: "#9fd0dc",
    a2: "#ffd48a",
    v: "#3f9f94",
  },
  ombre: {
    t: "#1d5272",
    b: "#0b2a4c",
    r: "#143a5c",
    a: "#ff9aa8",
    a2: "#ffd48a",
    v: "#2f8a86",
  },
  algues: {
    t: "#3fa899",
    b: "#125a6c",
    r: "#1c5c62",
    a: "#ffd36b",
    a2: "#ff9d8a",
    v: "#4fb274",
  },
  meduses: {
    t: "#6d7fd0",
    b: "#33388c",
    r: "#3b3f86",
    a: "#ff9fd0",
    a2: "#c7a6ff",
    v: "#6f8fe0",
  },
  large: {
    t: "#3678bf",
    b: "#142f74",
    r: "#1f3f80",
    a: "#8fd8ff",
    a2: "#ffe0a0",
    v: "#4a8fd0",
  },
  recif: {
    t: "#2a93ae",
    b: "#0f4478",
    r: "#1d4f7c",
    a: "#ff8fb0",
    a2: "#ffc06b",
    v: "#38a898",
  },
  glace: {
    t: "#8fd0e6",
    b: "#1c5a94",
    r: "#3a79aa",
    a: "#ff9a7a",
    a2: "#ffd9a8",
    v: "#5fb8c0",
  },
  sable: {
    t: "#7fcbd6",
    b: "#2a78a6",
    r: "#4f86a8",
    a: "#ffb59a",
    a2: "#fff0d0",
    v: "#6fc2ae",
  },
  lagune: {
    t: "#4fc8bc",
    b: "#0f4f78",
    r: "#1f6a80",
    a: "#ffa28f",
    a2: "#ffd98a",
    v: "#4fb892",
  },
  encre: {
    t: "#3a4f9c",
    b: "#0c1038",
    r: "#1f2760",
    a: "#8fe6ff",
    a2: "#ffd98a",
    v: "#4a6ad0",
  },
  nuit: {
    t: "#4558b0",
    b: "#1a2266",
    r: "#28307a",
    a: "#80dad2",
    a2: "#d0a8ff",
    v: "#4f9fc0",
  },
  plaine: {
    t: "#9fbf62",
    b: "#1f5a56",
    r: "#3d6a48",
    a: "#ffd36b",
    a2: "#ff9d8a",
    v: "#8ac85e",
  },
  /* la fosse : une eau claire comme du verre, et la lune jusqu'au fond. Le gouffre : la même, bien plus bas */
  fosse: {
    t: "#7fa4e6",
    b: "#1c2a72",
    r: "#3b4c96",
    a: "#ffd9b0",
    a2: "#c9b8ff",
    v: "#6fb4dc",
  },
  gouffre: {
    t: "#5a62c0",
    b: "#150f48",
    r: "#2e2c74",
    a: "#ff9fb0",
    a2: "#ffd6a0",
    v: "#6a86d8",
  },
  hate: {
    t: "#c2606a",
    b: "#4a2558",
    r: "#6a2f58",
    a: "#ffb06b",
    a2: "#ffd98a",
    v: "#a0567a",
  },
  calme: {
    t: "#4aa8b8",
    b: "#1c5288",
    r: "#28608a",
    a: "#ffb9a0",
    a2: "#ffe0a0",
    v: "#4fb0a0",
  },
};
/* théâtre d'ombres : lumière, milieu, bord, par lieu */
const CIEL = {
  corail: ["#ffdda6", "#f28a78", "#1f5b98"],
  courant: ["#e9f9d6", "#5cc8b6", "#1a4c8c"],
  ruines: ["#ffe4b8", "#8f9ce6", "#1e2c78"],
  ombre: ["#f3c8b0", "#8a5f9a", "#151a4a"],
  algues: ["#fff3b8", "#74cc9e", "#13536e"],
  meduses: ["#ffd9ec", "#b588f0", "#2a2d88"],
  large: ["#dcf2ff", "#5c9cf0", "#15246c"],
  recif: ["#ffd3c2", "#e26f9c", "#2a2a7c"],
  glace: ["#eaf8ff", "#8cc8ea", "#1d4f92"],
  sable: ["#fff6dc", "#9fd8dc", "#1f5f94"],
  lagune: ["#eafbe8", "#7fd8c8", "#155a86"],
  encre: ["#cfe0ff", "#5468d8", "#10123f"],
  nuit: ["#ded6ff", "#6d78ea", "#151550"],
  plaine: ["#fff8bc", "#a9d06a", "#1b5558"],
  fosse: ["#f4f6ff", "#8fb0f6", "#1a2670"],
  gouffre: ["#f6d8ea", "#7a6ee0", "#160f4a"],
  hate: ["#ffe2a4", "#f0604a", "#3a1448"],
  calme: ["#ecfff2", "#6fd0c0", "#1c4f88"],
};
for (const k in CIEL) PAL[k].o = CIEL[k];
/* le récif et le large reviennent dans presque tous les chapitres : ils y prennent leur couleur (1 = le deuxième), sans toucher aux coraux.
   Les niveaux en laine gardent la leur. La plaine ne sert qu'au neuvième, elle a le même vert que lui */
const TEINTES = {
  recif: {
    1: { t: "#25917c", b: "#0a424c", r: "#135450", v: "#4fc97a", o: ["#e4fbcc", "#54c492", "#0d4456"] },
    2: { t: "#5f63cc", b: "#211a70", r: "#392b84", v: "#6f8ff0", o: ["#f2dcff", "#b183f2", "#24207a"] },
    3: { t: "#5aa8d2", b: "#1a5694", r: "#3672aa", v: "#5fb8c0", o: ["#e6f6ff", "#82c0ea", "#1b4d90"] },
    4: { t: "#50aeb4", b: "#1c5c8a", r: "#4c728c", v: "#6cbca0", o: ["#fff0c8", "#70c6c2", "#195084"] },
    5: { t: "#239a9a", b: "#0a4068", r: "#155e72", v: "#46c08c", o: ["#eaf8dc", "#62c6b6", "#0e4a78"] },
    6: { t: "#3d54ac", b: "#0d1246", r: "#222c70", v: "#4a6ad0", o: ["#d6e4ff", "#5f78e0", "#11154c"] },
    7: { t: "#b8668c", b: "#3a1f66", r: "#642f6a", v: "#5fc2a8", o: ["#ffe0c4", "#f08a92", "#3c1c64"] },
  },
  large: {
    1: { t: "#2a8c86", b: "#0b3a50", r: "#154f54", v: "#49b985", o: ["#e6ffdc", "#5cc8a4", "#0d3f5a"] },
    2: { t: "#5258c2", b: "#1c1766", r: "#34287c", v: "#7f8ff0", o: ["#ecdcff", "#9f7cf0", "#1e1a6e"] },
    3: { t: "#4a9bd0", b: "#174b8c", r: "#3069a4", v: "#6cc0d4", o: ["#e2f4ff", "#74b6ea", "#184688"] },
    4: { t: "#48aeb8", b: "#1a5a8e", r: "#48708e", v: "#6cbcaa", o: ["#fff0c8", "#62c2c4", "#184f88"] },
    5: { t: "#218e9e", b: "#0b386a", r: "#165270", v: "#46c08c", o: ["#e8f8e0", "#5abcc0", "#0e427a"] },
    6: { t: "#33479c", b: "#0b103e", r: "#1e2764", v: "#4a6ad0", o: ["#d6e4ff", "#5468d8", "#10123f"] },
    7: { t: "#b4669a", b: "#38206e", r: "#5f3274", v: "#6fb8b8", o: ["#ffe2d0", "#ec92a8", "#3a1e6c"] },
    8: { t: "#58c884", b: "#0e5a62", r: "#22705e", v: "#8ade7c", o: ["#fff2a2", "#5cd68c", "#0b5664"] },
  },
  plaine: {
    8: { t: "#66cc80", b: "#105e62", r: "#287660", v: "#92de78", o: ["#fff2a0", "#6cd88a", "#0d5a64"] },
  },
};
const palDe = (n) => {
  const L = !n.laine && TEINTES[n.lieu],
    e = L && L[Math.floor(n.k / 10)];
  return e ? e.p || (e.p = { ...PAL[n.lieu], t: e.t, b: e.b, r: e.r, v: e.v, o: e.o }) : PAL[n.lieu];
};
/* teinte d'une chose pas encore allumée */
const eteint = (h) => (MAT.eteint || ((h) => mix(teinter(h), "#1b2358", 0.34)))(h);
const filet = (h) => al(clair(h, 0.55), 0.75);
/* ---------- le sol ----------
   Les rochers de chaque lieu : [x, y, demi-largeur, demi-hauteur, graine]. Tout ce qui pousse demande au sol où il est : sa
   position vient de la courbe de la roche, jamais d'un nombre écrit à la main. Un nouveau lieu n'a qu'à donner ses rochers. */
const ROCHERS = {
  corail: ({ H, L, R }) => [
    [L + 26, H * 0.95, 92, 56, 3],
    [R - 22, H * 0.97, 96, 60, 6],
  ],
  courant: ({ H, L, R }) => [
    [L + 30, H * 0.98, 110, 52, 8],
    [R - 26, H * 0.94, 88, 58, 5],
  ],
  ruines: ({ H, L, R }) => [
    [L + 24, H * 0.99, 100, 46, 4],
    [R - 30, H * 1.0, 104, 46, 9],
  ],
  ombre: ({ H, L, R }) => [
    [L + 40, H * 0.98, 120, 56, 2],
    [R - 40, H * 0.99, 120, 52, 7],
  ],
  algues: ({ H, L, R }) => [
    [L + 24, H * 0.98, 96, 50, 1],
    [R - 24, H * 0.97, 100, 54, 3],
  ],
  meduses: ({ H, L, R }) => [
    [L + 24, H * 0.96, 90, 54, 5],
    [R - 24, H * 0.98, 98, 54, 2],
  ],
  recif: ({ H, L, R }) => [
    [L + 22, H * 0.96, 86, 54, 1],
    [R - 26, H * 0.98, 98, 48, 6],
  ],
  hate: ({ H, L, R }) => [
    [L + 30, H * 0.98, 100, 50, 4],
    [R - 30, H * 0.97, 100, 56, 8],
  ],
  glace: ({ H, L, R }) => [
    [L + 26, H * 0.98, 104, 52, 5],
    [R - 24, H * 0.97, 104, 56, 9],
  ],
  lagune: ({ H, L, R }) => [
    [L + 24, H * 0.98, 98, 50, 3],
    [R - 24, H * 0.97, 104, 52, 6],
  ],
};
ROCHERS.encre = ({ H, L, R }) => [
  [L + 26, H * 0.98, 100, 50, 7],
  [R - 26, H * 0.97, 102, 54, 4],
];
ROCHERS.nuit = ROCHERS.ruines;
ROCHERS.fosse = ({ H, L, R }) => [
  [L + 26, H * 0.98, 102, 50, 5],
  [R - 26, H * 0.97, 104, 54, 3],
];
ROCHERS.gouffre = ({ H, L, R }) => [
  [L + 30, H * 0.98, 110, 52, 7],
  [R - 28, H * 0.98, 108, 50, 4],
];
ROCHERS.plaine = ({ H, L, R }) => [
  [L + 28, H * 0.98, 104, 46, 2],
  [R - 28, H * 0.98, 106, 48, 8],
];
/* chaque rocher en porte un plus petit, du côté du mur */
const PETIT = ([x, y, a, b, s]) => [x + a * 0.5 * (x < 200 ? -1 : 1), y - b * 0.35, a * 0.6, b * 0.6, s + 2];
/* la dune la plus proche, au large */
/* passé le bord de l'écran, un sol descend en pente douce : quand on arrive ou qu'on repart par le côté, il ne finit pas comme un mur */
const penteB = (V, x, l = 84) => {
  const d = Math.max(V.L - x, x - V.R),
    e = cl(d / l);
  return V.H * 0.46 * (1 - Math.sqrt(1 - e * e)) + 20 * Math.max(0, d - l); /* au bout, à pic : pas de marche */
};
const dunes = (V, k, s) => (x) => V.H * (0.86 + k * 0.05) + Math.sin(x * 0.012 + k * 2 + s) * 26 + Math.sin(x * 0.03 + k) * 9 + penteB(V, x, 76 + k * 8);
/* les trois rangs de la prairie, du plus loin au plus proche */
const RANGS = [
    [0.82, 0.34, 0.66],
    [0.9, 0.26, 0.44],
    [0.99, 0.2, 0.24],
  ],
  rang = (V, y, s) => (x) => V.H * y + Math.sin(x * 0.012 + y * 9 + s) * 14 + penteB(V, x, 76 + (y - 0.82) * 60);
/* la butte la plus proche d'un lieu : sa pente jusqu'au bout (l) et sa matière, pour la continuer sous le décor (vues.js, butte) */
const BUTTES = {
  large: (V, p, s) => ({ f: dunes(V, 2, s), l: 92, y: V.H * 0.84, col: mix(p.b, p.r, 0.94) }),
  sable: (V, p, s) => ({ f: dunes(V, 2, s), l: 92, y: V.H * 0.84, col: mix("#7fb0cc", "#f6ecd8", 0.97) }),
  plaine: (V, p, s) => ({
    f: rang(V, RANGS[2][0], s),
    l: 76 + (RANGS[2][0] - 0.82) * 60,
    y: V.H * RANGS[2][0] - 14,
    col: mix(p.v, p.b, RANGS[2][2] + 0.12),
  }),
};
/* le dessus de ces rochers : leur vrai contour, avec ses courbes, relevé tous les PAS */
function releve(rocs, Y, x0, PAS) {
  const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  for (const r of rocs) {
    const Q = contour(...r, 9, 0.085),
      N = Q.length;
    for (let i = 0; i < N; i++) {
      const a = m(Q[(i + N - 1) % N], Q[i]),
        b = Q[i],
        c = m(Q[i], Q[(i + 1) % N]);
      for (let j = 0; j <= 80; j++) {
        const t = j / 80,
          u = 1 - t,
          k = Math.round((u * u * a[0] + 2 * u * t * b[0] + t * t * c[0] - x0) / PAS);
        if (k >= 0 && k < Y.length) Y[k] = Math.min(Y[k], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]);
      }
    }
  }
  return Y;
}
function surface(Y, x0, PAS, fond) {
  const y = (x) => {
      const u = cl((x - x0) / PAS, 0, Y.length - 1.001),
        k = u | 0;
      return lerp(Y[k], Y[k + 1], u - k);
    },
    /* on n'y tient que si c'est de la roche, et pas trop en pente */
    tient = (x, d) => {
      const a = y(x - d),
        b = y(x + d),
        m = y(x);
      return m < 9e5 && a < 9e5 && b < 9e5 && Math.abs(a - b) < Math.max(5, d * 1.3) && Math.abs(a - m) < d + 4 && Math.abs(b - m) < d + 4;
    };
  return {
    y,
    pose(x, d = 6) {
      for (let e = 0; e < 200; e += PAS) for (const q of [x + e, x - e]) if (tient(q, d)) return { x: q, y: y(q), a: Math.atan2(y(q + 5) - y(q - 5), 10) };
      return { x, y: fond, a: 0 };
    },
  };
}
const _sol = new Map();
/* le sol d'un lieu : pose(x, d) = le point de la surface le plus proche de x où une chose large de 2 d tient debout ; y(x) = sa hauteur */
function solDe(lieu, V) {
  const cle = lieu + "|" + V.H.toFixed(1) + "|" + V.L.toFixed(1) + "|" + V.R.toFixed(1);
  let S = _sol.get(cle);
  if (S) return S;
  if (_sol.size > 40) _sol.clear();
  const PAS = 3,
    x0 = V.L - 60,
    n = Math.ceil((V.R - V.L + 120) / PAS),
    Y = new Float32Array(n + 1).fill(1e6);
  if (ROCHERS[lieu]) {
    releve(
      ROCHERS[lieu](V).flatMap((r) => [r, PETIT(r)]),
      Y,
      x0,
      PAS,
    );
  } else if (lieu === "large" || lieu === "sable") {
    const f = dunes(V, 2, lieu.length * 1.3 + 1);
    for (let k = 0; k <= n; k++) Y[k] = f(x0 + k * PAS);
  }
  S = surface(Y, x0, PAS, V.H * 1.2);
  _sol.set(cle, S);
  return S;
}
/* les choses, posées. x = où on la voudrait ; le sol donne le reste, et le pied s'enfonce un peu dans la roche */
const pousse1 = (c, S, f, x, h, ...o) => {
  const p = S.pose(x, h * 0.09 + 3);
  f(c, p.x, p.y + 5, h, ...o);
};
const tubes = (c, S, x, h, col, s) => {
  const p = S.pose(x, h * 0.5);
  eponges(c, p.x, p.y + 4, h, col, s, (q) => S.y(q) + 4);
};
/* un coquillage ou une étoile de mer, couchés sur le dessus de la roche, un peu vers nous */
const pose2 = (c, S, f, x, r, col, rot = 0) => {
  const p = S.pose(x, r);
  f(c, p.x, p.y + (f === coquille ? 2 - r * 0.2 : r * 0.7), r, col, p.a + rot);
};
const fleur2 = (c, S, x, r, col, t, s) => {
  const p = S.pose(x, r * 0.5);
  anemone(c, p.x, p.y + 2, r, col, t, s);
};
/* les mêmes nombres que falaise : où est le bord de la paroi la plus proche. d = 1 à gauche, -1 à droite */
const mur = (V, d, y, s) => (d > 0 ? V.L : V.R) + d * profil(34, s + (d > 0 ? 0 : 9) + 7.4)(y);
/* accroché à la paroi : il part de son bord et pousse vers l'eau */
const accroche = (c, V, d, y, s, fn, e = 4) => {
  if (d > 0 ? V.ouv && V.ouv.g : V.ouv && V.ouv.d) return;
  const x = mur(V, d, y, s) - d * e,
    a = Math.atan2(mur(V, d, y + 12, s) - mur(V, d, y - 12, s), 24);
  c.save();
  c.translate(x, y);
  c.rotate(d * 0.95 - a);
  fn(c);
  c.restore();
};
/* une étoile de mer collée à la paroi */
const colle = (c, V, d, y, s, r, col, rot) => {
  if (d > 0 ? V.ouv && V.ouv.g : V.ouv && V.ouv.d) return;
  etoileMer(c, mur(V, d, y, s) - d * (r + 5), y, r, col, rot);
};
/* une plume de mer : une tige qui se penche, et ses barbes de chaque côté, comme une plume plantée dans un encrier */
function plumeMer(c, x, y, h, col, s = 1) {
  planter(c, x, y, Math.max(3, h * 0.045), col, (c) => plumeMer0(c, 0, 0, h, col, s), { n: 0.4 });
}
function plumeMer0(c, x, y, h, col, s = 1) {
  const p = (rnd(s) - 0.5) * 0.9,
    en = (u) => ({ x: x + p * h * u * u * 0.6, y: y - h * u }),
    n = Math.max(6, Math.round(h / 7));
  c.lineCap = "round";
  for (const m of [-1, 1]) {
    c.beginPath();
    c.moveTo(en(0.26).x, en(0.26).y);
    for (let i = 0; i <= n; i++) {
      const u = 0.28 + (i / n) * 0.72,
        e = en(u),
        l = h * 0.2 * Math.sin(PI * Math.min(1, (u - 0.2) * 1.16)) ** 0.7;
      c.quadraticCurveTo(e.x + m * l * 0.9, e.y + l * 0.3, e.x + m * l, e.y - l * 0.42);
      c.lineTo(e.x + m * l * 0.62, e.y - l * 0.3);
    }
    c.lineTo(en(1.02).x, en(1.02).y);
    for (let i = 8; i >= 0; i--) c.lineTo(en(0.26 + i * 0.09).x, en(0.26 + i * 0.09).y);
    c.closePath();
    P(c, m > 0 ? col : fonce(col, 0.16), y - h, y, { o: 1 });
  }
  c.beginPath();
  c.moveTo(x, y + (PIEDS ? 4 : -2));
  c.quadraticCurveTo(x, y - h * 0.5, en(0.97).x, en(0.97).y);
  c.lineWidth = Math.max(2.4, h * 0.045);
  c.strokeStyle = teinter(clair(col, 0.45));
  c.stroke();
}
/* yield = on peut s'arrêter ici : le décor se prépare élément par élément, jamais d'un coup (Lent, mer.js) */
const LIEUX = {
  *bords(c, V, p, s, g = 1, d = 1) {
    const w = 40,
      u = V.ouv || {};
    if (g && !u.g) falaise(c, V.L, 1, -V.BL, V.H + V.BL, w, p, s);
    yield;
    if (d && !u.d) falaise(c, V.R, -1, -V.BL, V.H + V.BL, w, p, s + 9);
    yield;
  },
  *roches(c, V, p, lieu) {
    for (const r of ROCHERS[lieu](V)) {
      const q = PETIT(r);
      NUE = 1; /* ces roches portent déjà les coraux du lieu */
      rocher(c, r[0], r[1], r[2], r[3], p.r, r[4]);
      rocher(c, q[0], q[1], q[2], q[3], mix(p.r, p.t, 0.18), q[4]);
      NUE = 0;
      yield;
    }
  },
  *corail(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "corail");
    const { H, L, R } = V,
      S = solDe("corail", V);
    pousse1(c, S, corail, L + 34, 96, p.a, 2);
    yield;
    pousse1(c, S, gorgone, R - 32, 88, "#c9689a", 3);
    yield;
    tubes(c, S, L + 84, 38, p.a2, 1);
    yield;
    pousse1(c, S, corail, R - 92, 54, "#ff7f8f", 7);
    yield;
    accroche(c, V, 1, H * 0.52, s, (c) => corail(c, 0, 0, 56, "#ff9f8a", 4, 7));
    yield;
    accroche(c, V, -1, H * 0.6, s, (c) => gorgone(c, 0, 0, 50, p.a2, 5));
    colle(c, V, -1, H * 0.44, s, 11, "#ff9a6b", 0.4);
    pose2(c, S, coquille, L + 58, 10, "#f7cdb8", 0.2);
    yield;
  },
  *courant(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "courant");
    const { H, L, R } = V,
      S = solDe("courant", V);
    tubes(c, S, R - 40, 46, "#ff9f6b", 2);
    yield;
    pousse1(c, S, gorgone, L + 34, 70, p.a2, 2);
    yield;
    pousse1(c, S, corail, L + 96, 50, p.a, 5);
    yield;
    colle(c, V, 1, H * 0.4, s, 10, p.a, 1);
  },
  *ruines(c, V, p, s) {
    const { H, L, R } = V,
      S = solDe("ruines", V);
    yield* this.bords(c, V, p, s);
    const col = (x, y, h, w, k) => {
      const e = mix(p.a, p.r, 0.42 + k * 0.2);
      c.beginPath();
      c.roundRect(x - w * 0.62, y - h - 13, w * 1.24, 13, 4);
      P(c, clair(e, 0.12), y - h - 13, y - h, {
        o: 2,
      });
      c.beginPath();
      c.roundRect(x - w / 2, y - h, w, h, 3);
      P(c, e, y - h, y, {
        b: [x - w / 2, y - h, w, h],
        o: 2,
      });
      c.strokeStyle = al(fonce(e, 0.5), 0.35);
      c.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        c.beginPath();
        c.moveTo(x - w / 2 + (i * w) / 4, y - h + 6);
        c.lineTo(x - w / 2 + (i * w) / 4, y - 5);
        c.stroke();
      }
    };
    col(L + 34, H * 0.94, H * 0.34, 34, 0.4);
    yield;
    col(R - 36, H * 0.95, H * 0.2, 36, 0.2);
    yield;
    col(R - 82, H * 0.97, 46, 30, 0);
    yield;
    yield* this.roches(c, V, p, "ruines");
    pousse1(c, S, gorgone, L + 82, 54, "#d77f9c", 6);
    yield;
    pousse1(c, S, corail, R - 92, 40, p.a2, 3);
    yield;
    pose2(c, S, coquille, L + 56, 10, "#ffe2c0", 0.2);
    yield;
  },
  *ombre(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "ombre");
  },
  *algues(c, V, p, s) {
    const { H, L, R } = V,
      S = solDe("algues", V);
    for (let i = 0; i < 9; i++) {
      kelp(c, L + (R - L) * (i / 8) + (rnd(i) - 0.5) * 20, H + V.BL, H * (0.7 + rnd(i + 3) * 0.5) + V.BL * 0.5, mix(p.v, p.b, 0.62), i, i);
      yield;
    }
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "algues");
    tubes(c, S, L + 62, 34, p.a2, 1);
    yield;
    pousse1(c, S, corail, R - 50, 58, p.a, 9);
    yield;
  },
  *meduses(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "meduses");
    const { H, L, R } = V,
      S = solDe("meduses", V);
    pousse1(c, S, gorgone, L + 40, 84, p.a, 1);
    yield;
    pousse1(c, S, corail, R - 44, 80, p.a2, 6);
    yield;
    tubes(c, S, R - 90, 34, "#8fb0ff", 1);
    yield;
    accroche(c, V, 1, H * 0.5, s, (c) => corail(c, 0, 0, 50, p.a2, 3, 6));
    yield;
  },
  *large(c, V, p, s) {
    const { H, L, R } = V,
      W = R - L,
      S = solDe("large", V);
    for (let k = 0; k < 3; k++) {
      const f = dunes(V, k, s);
      c.beginPath();
      c.moveTo(L - 90, H + V.BL);
      for (let x = L - 100; x <= R + 100; x += x < L || x > R - 6 ? 2 : 20) c.lineTo(x, f(x));
      c.lineTo(R + 90, H + V.BL);
      c.closePath();
      P(c, mix(p.b, p.r, 0.3 + k * 0.32), H * 0.84, H + V.BL * 0.6, {
        nr: 1,
        o: 5,
        b: [L, H * 0.86, W, H * 0.2],
        p: 9,
      });
    }
    pousse1(c, S, corail, L + W * 0.16, 46, p.a, 4);
    yield;
    pousse1(c, S, gorgone, L + W * 0.86, 58, "#6f8fe0", 2);
    yield;
  },
  /* les dunes de sable blanc : trois dunes pâles, des coquillages posés dessus, un corail blanchi */
  /* une prairie d'algues, rang derrière rang, dorée par une lumière qui vacille */
  *plaine(c, V, p, s) {
    const { H, L, R } = V,
      W = R - L,
      S = solDe("plaine", V);
    for (const [y, l, m] of RANGS) {
      const f = rang(V, y, s);
      c.beginPath();
      c.moveTo(L - 90, H + V.BL);
      for (let x = L - 100; x <= R + 100; x += x < L || x > R - 6 ? 2 : 20) c.lineTo(x, f(x));
      c.lineTo(R + 90, H + V.BL);
      c.closePath();
      P(c, mix(p.v, p.b, m + 0.12), H * y - 14, H + V.BL * 0.6, { nr: 1, o: 5, b: [L, H * y, W, H * 0.2], p: 9 });
      yield;
      for (let i = 0; i < Math.round(W / 24) + 2; i++) {
        const x = L - 14 + i * 24 + rnd(i + y * 40) * 14;
        algue(c, x, f(x) + 8, H * l * (0.55 + rnd(i * 7 + y * 30) * 0.55), mix(p.v, p.b, m + rnd(i) * 0.14), y * 20, i, 10);
        if (i % 4 === 3) yield;
      }
    }
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "plaine");
    pousse1(c, S, gorgone, R - 40, 58, p.a, 4);
    yield;
    tubes(c, S, L + 76, 30, p.a2, 2);
    yield;
  },
  *sable(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    const { H, L, R } = V,
      W = R - L,
      S = solDe("sable", V);
    for (let k = 0; k < 3; k++) {
      const f = dunes(V, k, s);
      c.beginPath();
      c.moveTo(L - 90, H + V.BL);
      for (let x = L - 100; x <= R + 100; x += x < L || x > R - 6 ? 2 : 20) c.lineTo(x, f(x));
      c.lineTo(R + 90, H + V.BL);
      c.closePath();
      P(c, mix("#7fb0cc", "#f6ecd8", 0.25 + k * 0.36), H * 0.84, H + V.BL * 0.6, { nr: 1, o: 5, b: [L, H * 0.86, W, H * 0.2], p: 9 });
      yield;
    }
    pousse1(c, S, corail, L + W * 0.15, 62, "#ffd9c8", 4);
    yield;
    pousse1(c, S, gorgone, L + W * 0.87, 54, p.a, 2);
    yield;
    pose2(c, S, coquille, L + W * 0.33, 14, "#ffd9c0", -0.2);
    pose2(c, S, etoileMer, L + W * 0.66, 12, "#ffa27a", 0.5);
    accroche(c, V, 1, H * 0.5, s, (c) => corail(c, 0, 0, 46, p.a, 3, 6));
    yield;
  },
  *recif(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "recif");
    const { H, L, R } = V,
      S = solDe("recif", V);
    pousse1(c, S, corail, L + 36, 88, p.a, 8);
    yield;
    tubes(c, S, R - 44, 46, p.a2, 1);
    yield;
    pousse1(c, S, gorgone, R - 92, 56, "#b77fe0", 4);
    yield;
    accroche(c, V, -1, H * 0.55, s, (c) => corail(c, 0, 0, 52, p.a2, 5, 6));
    yield;
  },
  /* les grottes de glace : des blocs clairs plantés dans la roche, et des glaçons qui pendent */
  *glace(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "glace");
    const { H, L, R } = V,
      S = solDe("glace", V);
    for (const [x, h, w] of [
      [L + 34, 96, 22],
      [L + 78, 58, 17],
      [R - 36, 80, 20],
      [R - 82, 48, 16],
    ]) {
      const { x: X, y: Y } = S.pose(x, w * 0.8),
        g = S.y(X - w) + 9,
        d = S.y(X + w) + 9;
      facettes(c, [
        [X - w, g],
        [X - w * 0.7, Y - h * 0.72],
        [X - w * 0.1, Y - h],
        [X + w * 0.75, Y - h * 0.62],
        [X + w, d],
        [X + w * 0.1, Y + 15],
      ]);
      P(c, "#7fd8f8", Y - h, Y + 12);
      facettes(c, [
        [X - w * 0.1, Y - h],
        [X + w * 0.1, Y - h * 0.56],
        [X + w * 0.1, Y + 15],
        [X + w, d],
        [X + w * 0.75, Y - h * 0.62],
      ]);
      c.fillStyle = "rgba(20,40,110,.22)";
      c.fill();
      yield;
    }
    /* en haut, deux corniches de roche contre les parois, et leurs glaçons */
    for (const d of [1, -1]) {
      const X = (d > 0 ? L : R) - d * 4,
        Y = 58,
        a = 92,
        b = 30;
      for (let i = 0; i < 5; i++) {
        const x = X + d * (10 + i * 17),
          y = Y + b * 0.8 * Math.sqrt(1 - ((x - X) / a) ** 2) - 12,
          h = 88 - i * 13 + rnd(i + 2 + d) * 26,
          w = 10 + rnd(i + 5) * 5;
        c.beginPath();
        c.moveTo(x - w, y);
        c.quadraticCurveTo(x - w * 0.5, y + h * 0.45, x + (rnd(i) - 0.5) * 6, y + h);
        c.quadraticCurveTo(x + w * 0.5, y + h * 0.45, x + w, y);
        c.closePath();
        P(c, i % 2 ? "#86e2ff" : "#5fc4f2", y - 10, y + h);
      }
      yield;
      rocher(c, X, Y, a, b, p.r, d > 0 ? 11 : 12);
      yield;
    }
  },
  /* la lagune des reflets : des nénuphars vus d'en dessous, leurs longues tiges, une gorgone et un corail */
  *lagune(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "lagune");
    const { L, R } = V,
      S = solDe("lagune", V);
    pousse1(c, S, gorgone, L + 50, 56, p.a, 3);
    yield;
    pousse1(c, S, corail, R - 62, 52, p.a2, 4);
    yield;
    /* les nénuphars flottent à la surface : pas sur la carte, où un autre lieu est posé au-dessus */
    if (V.carte) return;
    for (const [x, y, w, l] of [
      [L + 44, 10, 54, 150],
      [R - 34, 16, 62, 190],
      [L + 118, 4, 40, 96],
      [R - 116, 2, 36, 84],
    ]) {
      c.lineCap = "round";
      c.lineWidth = 4;
      c.strokeStyle = teinter(mix(p.v, p.b, 0.4));
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 16, y + l * 0.5, x - 4, y + l);
      c.stroke();
      ell(c, x, y, w, 13);
      P(c, mix(p.v, "#8fe8b0", 0.3), y - 13, y + 13);
      yield;
    }
  },
  *encre(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "encre");
    const { H, L, R } = V,
      S = solDe("encre", V);
    pousse1(c, S, plumeMer, L + 42, 96, "#7f9bff", 3);
    yield;
    pousse1(c, S, plumeMer, R - 40, 112, "#8fe0ff", 8);
    yield;
    pousse1(c, S, plumeMer, L + 88, 56, "#b9a2ff", 5);
    yield;
    /* un vieil encrier, à demi enfoncé */
    const e = S.pose(R - 92, 14);
    c.save();
    c.translate(e.x, e.y - 14);
    c.rotate(0.22);
    c.scale(0.62, 0.62);
    maison(c, "encrier", {});
    c.restore();
    yield;
    accroche(c, V, 1, H * 0.5, s, (c) => gorgone(c, 0, 0, 48, "#6f86e8", 3));
    colle(c, V, -1, H * 0.42, s, 10, "#8fe6ff", 0.5);
    yield;
  },
  *nuit(c, V, p, s) {
    yield* this.ruines(c, V, p, s);
  },
  /* la fosse : des rayons de lune qui descendent jusqu'au fond, et des aiguilles de verre plantées dans la roche */
  *fosse(c, V, p, s, bas) {
    const { H, L, R } = V,
      W = R - L,
      lieu = bas ? "gouffre" : "fosse";
    for (const [x, w, e, a] of bas
      ? [
          [0.36, 20, -26, 0.16],
          [0.66, 28, -44, 0.2],
        ]
      : [
          [0.16, 26, 54, 0.26],
          [0.42, 44, 10, 0.32],
          [0.62, 20, -16, 0.22],
          [0.84, 34, -58, 0.28],
        ]) {
      const X = L + W * x,
        y1 = H * (bas ? 0.72 : 0.98),
        g = c.createLinearGradient(0, -V.BL, 0, y1);
      g.addColorStop(0, al("#eef3ff", a));
      g.addColorStop(0.55, al("#dfe8ff", a * 0.62));
      g.addColorStop(1, al("#dfe8ff", 0));
      /* trois épaisseurs : le bord se perd dans l'eau */
      for (const k of [1.7, 1.2, 0.7]) {
        c.beginPath();
        c.moveTo(X - w * 0.5 * k, -V.BL - 20);
        c.lineTo(X + w * 0.5 * k, -V.BL - 20);
        c.lineTo(X + e + w * 1.5 * k, y1);
        c.lineTo(X + e - w * 1.5 * k, y1);
        c.closePath();
        c.fillStyle = g;
        c.globalAlpha = 0.45;
        c.fill();
        c.globalAlpha = 1;
      }
      yield;
    }
    yield* this.bords(c, V, p, s);
    const S = solDe(lieu, V),
      verre = (x, h, w, col) => {
        const q = S.pose(x, w * 0.8);
        cristal(c, q.x, q.y + 6, h, w, col);
      };
    /* au loin d'abord : de grandes aiguilles, presque de l'eau */
    c.save();
    c.globalAlpha = 0.5;
    for (const [x, h, w] of [
      [L + 58, 0.26, 24],
      [R - 66, 0.31, 28],
      [L + 96, 0.13, 18],
      [R - 104, 0.15, 20],
    ])
      verre(x, H * h, w, mix(p.a2, p.t, 0.55));
    c.restore();
    yield;
    yield* this.roches(c, V, p, lieu);
    for (const [x, h, w, k] of bas
      ? [
          [L + 26, 84, 20, 0],
          [L + 50, 50, 15, 1],
          [R - 20, 96, 22, 1],
          [R - 48, 58, 16, 0],
          [R - 74, 30, 12, 1],
        ]
      : [
          [L + 18, 98, 21, 0],
          [L + 44, 62, 16, 1],
          [L + 70, 34, 12, 0],
          [R - 22, 86, 20, 1],
          [R - 50, 48, 15, 0],
        ]) {
      verre(x, h, w, k ? p.a2 : mix(p.t, "#ffffff", 0.45));
      yield;
    }
    accroche(c, V, 1, H * 0.44, s, (c) => gorgone(c, 0, 0, 52, mix(p.v, "#ffffff", 0.2), 3));
    colle(c, V, -1, H * 0.36, s, 10, p.a, 0.5);
    colle(c, V, 1, H * 0.62, s, 8, p.a2, 0.4);
    yield;
  },
  *gouffre(c, V, p, s) {
    yield* this.fosse(c, V, p, s, 1);
  },
  *hate(c, V, p, s) {
    yield* this.bords(c, V, p, s);
    yield* this.roches(c, V, p, "hate");
    const { H, L, R } = V,
      S = solDe("hate", V);
    /* de petites cheminées qui fument */
    for (const [x, h] of [
      [L + 50, 56],
      [R - 56, 70],
      [L + 92, 32],
    ]) {
      const q = S.pose(x, 14),
        y = q.y;
      c.beginPath();
      c.moveTo(q.x - 20, S.y(q.x - 20) + 5);
      c.quadraticCurveTo(q.x - 12, y - h * 0.6, q.x - 13, y - h);
      c.lineTo(q.x + 13, y - h);
      c.quadraticCurveTo(q.x + 12, y - h * 0.6, q.x + 20, S.y(q.x + 20) + 5);
      c.quadraticCurveTo(q.x, y + 14, q.x - 20, S.y(q.x - 20) + 5);
      c.closePath();
      P(c, mix(p.r, p.a, 0.2), y - h, y + 6, {
        b: [q.x - 20, y - h, 40, h],
      });
      ell(c, q.x, y - h, 13, 4);
      c.fillStyle = teinter(p.a2);
      c.fill();
      halo(c, q.x, y - h, 26, p.a, 0.7);
    }
  },
};
/* ---------- plantes et bêtes qui bougent, par lieu ---------- */
/* une algue plantée dans la roche */
const algue2 = (c, S, x, h, col, t, s, w, pli) => {
  const p = S.pose(x, w * 0.6);
  algue(c, p.x, p.y + 3, h, col, t, s, w, pli);
};
const kelp2 = (c, S, x, h, col, t, s) => {
  const p = S.pose(x, 5);
  kelp(c, p.x, p.y + 3, h, col, t, s);
};
/* des bulles qui montent d'un point du sol */
const fumee = (c, S, V, X, n, vit, haut, a, t) => {
  for (let i = 0; i < n; i++) {
    const k = (t * vit + i / n) % 1,
      p = S.pose(X[i % X.length], 14);
    bulle(c, p.x + Math.sin(k * 9 + i) * 6, p.y - haut[i % haut.length] - k * V.H * 0.42, 2 + rnd(i) * 4, Math.sin(k * PI) * a);
  }
};
const VIVANT = {
  corail(c, V, p, t) {
    const { H, L, R } = V,
      S = solDe("corail", V);
    algue2(c, S, L + 8, 112, p.v, t, 1, 13);
    algue2(c, S, L + 62, 58, clair(p.v, 0.12), t, 3, 9);
    algue2(c, S, R - 8, 96, p.v, t, 5, 12);
    fleur2(c, S, R - 62, 19, "#ffb0c4", t, 2);
    for (let i = 0; i < 3; i++)
      poisson(c, L - 30 + ((t * 13 + i * 26 + 60) % (R - L + 80)), H * 0.55 + Math.sin(t * 0.7 + i) * 9 + i * 13, 0.62, "#ffb35c", 0, t + i);
  },
  courant(c, V, p, t) {
    const { L, R } = V,
      S = solDe("courant", V);
    for (let i = 0; i < 4; i++) algue2(c, S, L + 6 + i * 17, 92 - i * 14, i % 2 ? clair(p.v, 0.14) : p.v, t * 1.5, i + 1, 10, 1.7);
    algue2(c, S, R - 10, 84, p.v, t * 1.5, 7, 12, 1.7);
    fleur2(c, S, R - 84, 17, p.a, t, 1);
  },
  ruines(c, V, p, t) {
    const { L, R } = V,
      S = solDe("ruines", V);
    algue2(c, S, L + 8, 84, p.v, t, 2, 12);
    algue2(c, S, R - 12, 96, p.v, t, 4, 12);
    fleur2(c, S, L + 36, 15, "#ffb0c4", t, 2);
  },
  ombre() {},
  algues(c, V, p, t) {
    const { H, L, R } = V,
      S = solDe("algues", V);
    kelp2(c, S, L + 22, H * 0.52, p.v, t, 1);
    kelp2(c, S, L + 40, H * 0.26, clair(p.v, 0.08), t, 4);
    kelp2(c, S, R - 24, H * 0.46, p.v, t, 3);
    kelp2(c, S, R - 74, H * 0.2, clair(p.v, 0.08), t, 6);
    fleur2(c, S, R - 96, 18, p.a2, t, 1);
    for (let i = 0; i < 2; i++) poisson(c, R + 30 - ((t * 11 + i * 34) % (R - L + 80)), H * 0.76 + i * 15, 0.62, p.a, PI, t + i);
  },
  meduses(c, V, p, t) {
    const { H, L, R } = V,
      W = R - L,
      S = solDe("meduses", V);
    meduse(c, L + W * 0.13, H * 0.63 + Math.sin(t * 0.5) * 14, 20, p.a, t);
    meduse(c, L + W * 0.88, H * 0.57 + Math.sin(t * 0.4 + 2) * 16, 26, p.a2, t + 1);
    meduse(c, L + W * 0.8, H * 0.2 + Math.sin(t * 0.45 + 4) * 10, 14, "#8fb0ff", t + 2, 0.85);
    algue2(c, S, L + 8, 92, p.v, t, 3, 11);
    algue2(c, S, R - 8, 78, p.v, t, 6, 11);
  },
  large(c, V, p, t) {
    const { H, L, R } = V,
      W = R - L,
      S = solDe("large", V);
    for (let i = 0; i < 6; i++) poisson(c, L - 20 + ((t * 9 + i * 19) % (W + 60)), H * 0.49 + Math.sin(i * 2.1) * 12, 0.42, p.a, 0, t + i);
    algue2(c, S, L + W * 0.3, 44, p.v, t, 2, 9);
    algue2(c, S, L + W * 0.7, 54, p.v, t, 5, 9);
  },
  recif(c, V, p, t) {
    const { L, R } = V,
      S = solDe("recif", V);
    algue2(c, S, L + 8, 98, p.v, t, 1, 12);
    algue2(c, S, R - 10, 84, p.v, t, 4, 12);
    fleur2(c, S, L + 82, 17, p.a2, t, 2);
  },
  glace(c, V, p, t) {
    const { L, R } = V,
      S = solDe("glace", V);
    fumee(c, S, V, [L + 56, R - 60, L + 100, R - 98], 8, 0.09, [0], 0.7, t);
    algue2(c, S, L + 8, 66, p.v, t, 3, 10);
    algue2(c, S, R - 8, 76, p.v, t, 6, 10);
  },
  sable(c, V, p, t) {
    const { H, L, R } = V,
      W = R - L,
      S = solDe("sable", V);
    algue2(c, S, L + W * 0.24, 46, p.v, t, 2, 9);
    algue2(c, S, L + W * 0.76, 56, p.v, t, 5, 9);
    for (let i = 0; i < 3; i++)
      poisson(c, R + 30 - ((t * 10 + i * 30) % (W + 80)), H * 0.6 + Math.sin(t * 0.6 + i) * 8 + i * 12, 0.55, "#ffd0a8", PI, t + i);
  },
  lagune(c, V, p, t) {
    const S = solDe("lagune", V);
    algue2(c, S, V.L + 8, 74, p.v, t, 2, 10);
    algue2(c, S, V.R - 8, 82, p.v, t, 5, 10);
  },
  encre(c, V, p, t) {
    const S = solDe("encre", V);
    algue2(c, S, V.L + 8, 84, p.v, t, 3, 10);
    algue2(c, S, V.R - 8, 72, p.v, t, 6, 10);
    /* de petits nuages d'encre montent, et se perdent */
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.05 + i / 4) % 1,
        q = S.pose(V.R - 92, 14);
      halo(c, q.x - 4 + Math.sin(k * 7 + i) * 12, q.y - 40 - k * 170, 16 + k * 40, "#1a1c5c", 0.8 * Math.sin(k * PI));
    }
  },
  nuit(c, V, p, t) {
    this.ruines(c, V, p, t);
  },
  /* de la poussière de lune qui tombe tout doucement, et quelques algues fines */
  fosse(c, V, p, t, bas) {
    const { H, L, R } = V,
      S = solDe(bas ? "gouffre" : "fosse", V);
    algue2(c, S, L + 6, 92, p.v, t, 2, 10);
    algue2(c, S, R - 6, 108, p.v, t, 5, 11);
    for (let i = 0; i < 10; i++) {
      const k = (t * (0.02 + rnd(i) * 0.02) * (bas ? -1.6 : 1) + rnd(i + 3) + 9) % 1,
        a = Math.sin(k * PI) * (0.35 + 0.35 * Math.sin(t * 1.3 + i * 2));
      if (a > 0.05)
        halo(c, L + (R - L) * rnd(i * 3 + 1) + Math.sin(t * 0.4 + i) * 14, H * (0.06 + 0.84 * k), 5 + rnd(i + 5) * 5, bas ? "#ffc4d6" : "#f2f5ff", a);
    }
  },
  gouffre(c, V, p, t) {
    this.fosse(c, V, p, t, 1);
  },
  /* les longues algues dansent ensemble, et des lucioles s'allument puis s'éteignent */
  plaine(c, V, p, t) {
    const { H, L, R } = V,
      S = solDe("plaine", V);
    [
      [6, 0.3, 14],
      [30, 0.2, 12],
      [56, 0.13, 11],
    ].forEach(([x, h, w], i) => {
      algue2(c, S, L + x, H * h, i % 2 ? clair(p.v, 0.14) : p.v, t * 1.25, 2.1 + i * 0.35, w, 1.5);
      algue2(c, S, R - x, H * h * 0.86, i % 2 ? p.v : clair(p.v, 0.1), t * 1.25, 2.6 + i * 0.35, w, 1.5);
    });
    for (let i = 0; i < 7; i++) {
      const a = Math.max(0, Math.sin(t * (0.5 + rnd(i) * 0.4) + i * 2.3)) ** 2;
      if (a > 0.05) lueur(c, L + (R - L) * rnd(i * 5 + 2) + Math.sin(t * 0.4 + i) * 12, H * (0.5 + 0.34 * rnd(i + 9)), 2 + rnd(i + 1) * 1.4, "#fff0a0", a);
    }
  },
  hate(c, V, p, t) {
    fumee(c, solDe("hate", V), V, [V.L + 50, V.R - 56, V.L + 92], 9, 0.2, [56, 70, 32], 0.8, t);
  },
};
