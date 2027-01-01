/* Le verger : sa forme et son décor, peint une seule fois dans deux images (le matin, puis le verger réveillé), comme les grottes.
   Ici tout tombe : le sol est à MONDE.sol, la branche d'où pendent les fruits à BRANCHE.y. Scènes : 20 le hérisson, 21 les fleurs, 22 le hamac. */
const BRANCHE = { y: 0 };
const HAMAC = { a: 0, w: 0, y: 0, l: 146, h: 92 }; /* son angle, sa vitesse, la hauteur de ses attaches, sa demi-largeur, son creux */
const solV = (x) => MONDE.sol + 3 - 20 * ((x - 180) / 167) ** 2 - 16 * Math.max(0, Math.abs(x - 180) / 167 - 0.8) * 5 * Math.max(0, Math.abs(x - 180) / 167 - 0.8);
/* le creux du hamac, dans son repère à lui (tourné autour de ses attaches) */
const toileH = (u) => [u * HAMAC.l, HAMAC.h * (1 - u * u)];
const pointH = (u) => {
  const [x, y] = toileH(u),
    s = Math.sin(HAMAC.a),
    k = Math.cos(HAMAC.a);
  return [180 + x * k - y * s, HAMAC.y + x * s + y * k];
};
function tendH() {
  /* les parois suivent la toile ; au-dessus des anneaux, les cordes rejoignent les troncs */
  const P = [[13, -200], [13, HAMAC.y - 40]];
  for (let i = 0; i <= 16; i++) P.push(pointH(-1 + i / 8));
  P.push([347, HAMAC.y - 40], [347, -200]);
  poseP(P);
}
function poseVerger(H, scene) {
  Z0.r = 0.01;
  Z0.y = -900;
  BRANCHE.y = MONDE.yV + 2;
  if (scene === 22) {
    MONDE.sol = H - 178;
    HAMAC.y = MONDE.sol - HAMAC.h;
    HAMAC.a = HAMAC.w = 0;
    return tendH();
  }
  MONDE.sol = H - 146;
  const P = [[13, -200], [13, solV(13)]];
  for (let x = 24; x <= 336; x += 24) P.push([x, solV(x)]);
  P.push([347, solV(347)], [347, -200]);
  poseP(P);
}

/* ---------- les outils du peintre ---------- */
const VERTS = ["#7cc96a", "#5db45c", "#43985a", "#2f7a55"];
/* une masse de feuilles : le fond d'abord, puis des touches de plus en plus claires vers la lumière (en haut à gauche) */
function feuillage(c, x, y, a, b, s, o = {}) {
  const V = o.v || VERTS,
    n = o.n || Math.round((a * b) / 26),
    t = o.t || 7;
  blob(c, x, y, a, b, s, 11, 0.13);
  c.fillStyle = deg(c, y - b, y + b, V[2], V[3]);
  c.fill();
  for (let i = 0; i < n; i++) {
    const q = i / n,
      g = i * 2.39996 + s,
      r = Math.sqrt(rnd(s * 7 + i * 1.3)) * (1.02 - q * 0.3),
      X = x + Math.cos(g) * a * r - a * 0.12 * q,
      Y = y + Math.sin(g) * b * r - b * 0.2 * q,
      h = (Y - y) / b + ((X - x) / a) * 0.35,
      k = cl(0.62 - h * 0.5 + (rnd(i + s) - 0.5) * 0.4),
      T = t * (0.75 + rnd(i * 3 + s) * 0.5);
    c.save();
    c.translate(X, Y);
    c.rotate(g * 1.7);
    c.beginPath();
    c.moveTo(-T * 0.5, 0);
    c.quadraticCurveTo(0, -T * 0.5, T * 0.55, 0);
    c.quadraticCurveTo(0, T * 0.46, -T * 0.5, 0);
    c.fillStyle = k > 0.5 ? mix(V[1], V[0], (k - 0.5) * 2) : mix(V[3], V[1], k * 2);
    c.globalAlpha = 0.55 + 0.45 * q;
    c.fill();
    c.restore();
  }
  c.globalAlpha = 1;
  /* des fleurs ou des fruits posés dans les feuilles */
  for (let i = 0; i < (o.fl || 0); i++) {
    const g = i * 2.39996 + s * 3,
      r = Math.sqrt((i + 0.6) / o.fl) * 0.86;
    (o.orne || fleurA)(c, x + Math.cos(g) * a * r, y + Math.sin(g) * b * r, (o.f || 6.5) * (0.8 + rnd(i + s) * 0.4), i);
  }
}
/* un brin d'herbe */
const brin = (c, x, y, h, p, col, w = 2.2) => {
  c.beginPath();
  c.moveTo(x - w / 2, y);
  c.quadraticCurveTo(x - w * 0.2 + p * 0.3, y - h * 0.6, x + p, y - h);
  c.quadraticCurveTo(x + w * 0.5 + p * 0.3, y - h * 0.5, x + w / 2, y);
  c.closePath();
  c.fillStyle = col;
  c.fill();
};
/* une petite fleur des champs */
const paquerette = (c, x, y, r, col = "#ffffff", h = 0) => {
  if (h) trait(c, [x + 1, y + h, x + 2, y + h * 0.4, x, y], r * 0.26, "#4c9a55");
  c.fillStyle = col;
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    ell(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.56, r * 0.42, r * 0.22, a);
    c.fill();
  }
  rond(c, x, y, r * 0.32);
  c.fillStyle = "#ffc94f";
  c.fill();
};
/* un tronc, de y0 (haut) à y1 (pied) : l'écorce suit sa forme ; d = 1 à droite */
function tronc(c, d, y0, y1, bord, w, nuit) {
  c.save();
  if (d) c.translate(360, 0), c.scale(-1, 1);
  const x = (y) => bord + Math.sin(y / 74 + d * 2) * 2.2 - 1.6 + Math.max(0, (y - y1 + 60) / 60) ** 2 * 9;
  c.beginPath();
  c.moveTo(bord - w, y0);
  c.lineTo(x(y0), y0);
  for (let y = y0; y <= y1; y += 12) c.lineTo(x(y), y);
  c.quadraticCurveTo(x(y1) + 4, y1 + 9, x(y1) + 12, y1 + 12);
  c.lineTo(bord - w - 12, y1 + 12);
  c.closePath();
  const g = c.createLinearGradient(bord - w, 0, bord + 6, 0);
  (nuit ? ["#3e3048", "#5a4458", "#76596a", "#4e3c50"] : ["#6b4a3a", "#9a7152", "#b98d66", "#8a6248"]).forEach((k, i) => g.addColorStop([0, 0.55, 0.86, 1][i], k));
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < 40; i++) {
    const X = bord - w + rnd(i + d * 9) * (w + 4),
      Y = y0 + rnd(i * 3 + d) * (y1 - y0),
      h = 14 + rnd(i * 7) * 30;
    trait(c, [X, Y, X + 3 * (rnd(i) - 0.5), Y + h / 2, X + 1, Y + h], 1.1 + rnd(i + 2), i % 3 ? "rgba(70,42,34,.34)" : "rgba(255,226,180,.22)");
  }
  c.restore();
  c.restore();
}
const nuageV = (c, x, y, s, a) => {
  c.save();
  c.globalAlpha = a;
  for (const [u, v, r] of [[-26, 5, 15], [-9, -3, 21], [12, -1, 18], [29, 6, 13], [2, 8, 22]]) {
    const g = c.createRadialGradient(x + u * s, y + (v - 6) * s, 0, x + u * s, y + v * s, r * s);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.7, "rgba(255,255,255,.86)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    rond(c, x + u * s, y + v * s, r * s);
    c.fill();
  }
  c.restore();
};
/* un petit pommier rond, vu de loin */
const pommierLoin = (c, x, y, s, fl, V, P) => {
  c.fillStyle = "rgba(40,90,80,.22)";
  ell(c, x + 4 * s, y + 1, 15 * s, 3 * s);
  c.fill();
  trait(c, [x, y, x + 0.6 * s, y - 6 * s, x, y - 13 * s], 3.4 * s, "#8a654c");
  feuillage(c, x, y - 21 * s, 14 * s, 11.5 * s, Math.round(x * 3 + y), { n: Math.round(34 * s + 14), t: 5.4 * s, v: V });
  for (let i = 0; i < fl; i++) {
    const a = i * 2.39996 + x,
      r = Math.sqrt((i + 0.5) / fl) * 0.88;
    c.fillStyle = P[i % P.length];
    rond(c, x + Math.cos(a) * 13 * s * r, y - 21 * s + Math.sin(a) * 10.5 * s * r, 1.7 * s);
    c.fill();
  }
};

/* ---------- le décor : en morceaux (yield), pour qu'un changement de saison se peigne derrière sans rien ralentir ---------- */
function* peintVerger(c, L, R, e, scene, sai = 0) {
  const H = MONDE.H,
    F = MONDE.sol,
    haut = -260,
    soir = scene === 22 && e,
    A = SAISONS[sai],
    P = { V: VERTS, col: COLLINES, G: ["#9ad86c", "#79c55f", "#5fb158"], sol: ["#93d46a", "#66b75c", "#3f9360"], ...A, ...(scene === 22 ? { ciel: SOIR.ciel } : 0), ...(soir ? SOIR : 0) },
    nuit = soir || A.nuit,
    C = P.ciel[e],
    V0 = P.V0 || P.V,
    V1 = P.V,
    hz = lerp(BRANCHE.y, F, 0.46); /* l'horizon */
  let g = c.createLinearGradient(0, -40, 0, hz + 40);
  C.forEach((k, i) => g.addColorStop(i / 2, k));
  c.fillStyle = g;
  c.fillRect(L - 5, haut, R - L + 10, H - haut + 300);
  /* le soleil, ou les premières étoiles */
  if (nuit) {
    for (let i = 0; i < (A.nuit ? 90 : 46); i++) {
      const x = L + rnd(i + 5) * (R - L),
        y = -30 + rnd(i * 3 + 1) * (hz - 20);
      c.globalAlpha = (0.35 + 0.6 * rnd(i * 7)) * (1 - doux((y - hz * 0.55) / (hz * 0.5)));
      rond(c, x, y, 0.7 + rnd(i * 2) * 1.2);
      c.fillStyle = "#fff6da";
      c.fill();
    }
    c.globalAlpha = 1;
    halo(c, 268, BRANCHE.y + 72, 58, "#fff0cf", 0.7);
    /* un croissant : il n'a pas d'ombre peinte, le ciel se voit à travers */
    c.beginPath();
    c.arc(268, BRANCHE.y + 72, 15, 0.5, PI * 1.62);
    c.quadraticCurveTo(262, BRANCHE.y + 73, 268 + 15 * Math.cos(0.5), BRANCHE.y + 72 + 15 * Math.sin(0.5));
    c.closePath();
    c.fillStyle = "#fff8e2";
    c.fill();
  } else if (!(P.voile && !e)) {
    const [sx, sy] = [scene === 21 ? 92 : 268, BRANCHE.y + 72];
    halo(c, sx, sy, 150, "#fff3c4", e ? 0.9 : 0.5);
    halo(c, sx, sy, 44, "#fffbe6", 1);
    rond(c, sx, sy, 15);
    c.fillStyle = "#fffdf2";
    c.fill();
  }
  const N = nuit ? (A.nuit ? 0.14 : 0.34) : 0.85;
  for (const [x, y, s] of [[70, 44, 0.9], [214, 26, 0.7], [316, 72, 0.6], [-90, 60, 1.1], [470, 40, 1.2], [640, 80, 0.9], [-260, 30, 0.9]]) if (x > L - 60 && x < R + 60) nuageV(c, scene === 21 ? 360 - x : x, BRANCHE.y + y, s, N);
  yield;
  /* les collines, de plus en plus proches ; sur chacune, des rangées de pommiers */
  const pts = P.orne === pommeA ? ["#ff7a5c", "#ffa06a"] : ["#ffd3e2", "#ffffff"],
    collines = [[hz + 4, 12, 0.6, 0], [hz + 26, 16, 0.42, 0.52], [hz + 62, 13, 0.3, 0.86], [hz + 112, 10, 0.24, 1.36]];
  for (const [i, [y, a, f, s]] of collines.entries()) {
    const Y = (x) => y + Math.sin((x * f) / 26 + i * 2.1) * a + Math.sin((x * f) / 11 + i) * a * 0.22;
    c.beginPath();
    c.moveTo(L - 5, Y(L - 5));
    for (let x = L; x <= R + 8; x += 8) c.lineTo(x, Y(x));
    c.lineTo(R + 5, H + 200);
    c.lineTo(L - 5, H + 200);
    c.closePath();
    c.fillStyle = deg(c, y - a, y + 90, ...P.col[i]);
    c.fill();
    if (s) {
      const p = 46 * s,
        x0 = Math.ceil((L - 40) / p) * p;
      for (let x = x0; x < R + 40; x += p) {
        const X = x + (rnd(x + i * 9) - 0.5) * 6 * s + i * 13;
        pommierLoin(c, X, Y(X) + 6 * s, s, !P.orne || nuit ? 0 : Math.round((e ? 20 * s + 8 : 5 * s) * (P.orne === pommeA ? 0.6 : 1)), V0, pts);
      }
    }
    yield;
  }
  /* la brume du matin se lève */
  if (!e) {
    g = c.createLinearGradient(0, hz - 20, 0, hz + 150);
    const b = P.nuit ? "150,150,220" : P.voile ? "214,224,230" : "255,250,236";
    [0, P.nuit ? 0.22 : 0.5, 0].forEach((a, i) => g.addColorStop([0, 0.4, 1][i], `rgba(${b},${a})`));
    c.fillStyle = g;
    c.fillRect(L - 5, hz - 20, R - L + 10, 170);
  }
  /* de chaque côté sur un écran large : d'autres arbres, plus près */
  for (let i = 0; i < 9; i++)
    for (const s of [-1, 1]) {
      const x = 180 + s * (262 + i * 118);
      if (x < L - 80 || x > R + 80) continue;
      trait(c, [x, F + 20, x - 3, F - 60, x + 2, F - 130], 24, nuit ? "#5a4450" : "#8a6248");
      feuillage(c, x, F - 200, 86, 82, i * 5 + s + 7, { v: V1, t: 13, n: 260, fl: P.orne ? (e && !nuit ? 26 : 5) : 0, f: 7, orne: P.orne });
      yield;
    }
  /* les deux troncs, leur feuillage en haut, et la branche */
  const sol = (x) => (scene === 22 ? H - 96 + 6 * Math.cos(x / 60) : solV(cl(x, 13, 347)) + Math.max(0, Math.abs(x - 180) - 167) * 0.02);
  tronc(c, 0, haut, sol(0) + 2, 13, 46, A.nuit);
  tronc(c, 1, haut, sol(360) + 2, 13, 46, A.nuit);
  const by = BRANCHE.y,
    br = (x) => by - 5 + Math.sin(x / 58) * 3.4 - Math.abs(x - 180) * 0.012,
    fl = e && !nuit && P.orne ? 1 : 0,
    FT = P.tige || (nuit ? ["#5c8f72", "#5c8f72"] : ["#67bb5e", "#7fcb68"]);
  for (const [x, y, a, b, s] of [[-26, by - 78, 72, 50, 3], [386, by - 78, 72, 50, 8], [-6, by - 34, 46, 28, 5], [366, by - 34, 46, 28, 9], [92, by - 104, 64, 30, 12], [268, by - 104, 64, 30, 14], [180, by - 122, 66, 26, 17]]) {
    feuillage(c, x, y, a, b, s, { v: V1, t: 11, n: Math.round((a * b) / 15), fl: P.orne ? (fl ? Math.round(12 * (P.peu || 1)) : 3) : 0, f: 7.5, orne: P.orne });
    yield;
  }
  /* la branche : plus fine au milieu, un peu de lumière dessus */
  c.beginPath();
  c.moveTo(4, br(4) - 8);
  for (let x = 10; x <= 350; x += 10) c.lineTo(x, br(x) - 3 - 4 * Math.abs(x / 180 - 1) ** 2);
  c.lineTo(356, br(356) + 9);
  for (let x = 350; x >= 10; x -= 10) c.lineTo(x, br(x) + 3 + 5 * Math.abs(x / 180 - 1) ** 2);
  c.lineTo(4, br(4) + 9);
  c.closePath();
  c.fillStyle = deg(c, by - 14, by + 8, nuit ? "#8d6a66" : "#b98d66", nuit ? "#4e3848" : "#7a5240");
  c.fill();
  if (P.neige) {
    /* la neige posée sur la branche : elle suit son dos, plus épaisse par endroits */
    c.beginPath();
    c.moveTo(6, br(6) - 6);
    for (let x = 10; x <= 350; x += 5) c.lineTo(x, br(x) - 5 - 4 * Math.abs(x / 180 - 1) ** 2 - (2.4 + 2.2 * Math.sin(x / 17) + 1.4 * Math.sin(x / 7.3)));
    for (let x = 350; x >= 10; x -= 5) c.lineTo(x, br(x) - 1.6 - 3 * Math.abs(x / 180 - 1) ** 2 + 1.2 * Math.sin(x / 9));
    c.closePath();
    c.fillStyle = deg(c, by - 16, by, "#ffffff", "#cfe2f4");
    c.fill();
  }
  for (let i = 0; i < 17; i++) {
    const x = 16 + i * 20.4 + rnd(i) * 8,
      d = i % 2 ? 1 : -1;
    if (P.neige && i % 3) continue;
    feuilleF(c, x, br(x) + d * 2 - 1, 15 + rnd(i + 3) * 6, 5, (d < 0 ? -0.9 : 0.55) + (rnd(i * 5) - 0.5) * 0.8, FT[i % 3 ? 0 : 1]);
    if (fl && i % 3 === 1 && P.orne !== pommeA) P.orne(c, x + 7, br(x) - 5, 7, i);
  }
  yield;
  /* le sol : le bord de la butte, son herbe, puis le pré jusqu'en bas */
  const herbe = (x0, x1, Y, n, h, K) => {
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, (i + rnd(i * 1.7)) / n);
      brin(c, x, Y(x) + 3, h * (0.6 + rnd(i * 2.3) * 0.7), (rnd(i * 3.1) - 0.5) * 7, K[i % K.length], 2.6);
    }
  };
  const G1 = P.G;
  c.beginPath();
  c.moveTo(L - 5, sol(L) + 4);
  for (let x = L; x <= R + 6; x += 6) c.lineTo(x, sol(x) - (P.neige ? 1.5 + 1.5 * Math.sin(x / 15) : 0));
  c.lineTo(R + 5, H + 300);
  c.lineTo(L - 5, H + 300);
  c.closePath();
  g = c.createLinearGradient(0, F, 0, H + 20);
  P.sol.forEach((k, i) => g.addColorStop(i / 2, k));
  c.fillStyle = g;
  c.fill();
  P.neige || herbe(L - 4, R + 4, sol, Math.round((R - L) / 3.2), 11, G1);
  yield;
  /* de la terre à l'herbe : une ombre douce sous le bord, puis des touffes et des fleurs éparpillées */
  const y0 = scene === 22 ? H - 96 : F;
  /* rien sous les mots, ni derrière le panier, la vedette, la souche et le moulin ; ni sur la bande d'herbe où une scène pose ses affaires */
  const bande = scene === 23 || scene === 24 || scene === 31,
    libre = (x, y) => !(scene === 21 && FLEURS_V().some(([, a, b]) => Math.abs(x - a) < 15 && y > b - 26 && y < b + 30)) && !(bande && x > 8 && x < 352 && y < H - 100) && (x < 8 || x > 352 || y < H - 104 || y > H - 8) && y < H + 90;
  for (let i = 0; i < 40; i++) {
    const x = L + ((i + rnd(i)) / 40) * (R - L),
      y = y0 + 20 + rnd(i * 5) * (H - y0 + 60);
    if (!libre(x, y)) continue;
    if (P.neige) {
      /* de petites bosses de neige */
      c.fillStyle = "rgba(150,186,222,.35)";
      ell(c, x, y, 10 + rnd(i) * 9, 2.4);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.9)";
      ell(c, x - 1, y - 1.6, 9 + rnd(i) * 8, 2.6);
      c.fill();
      continue;
    }
    for (let j = -2; j <= 2; j++) brin(c, x + j * 2.6, y, 8 + rnd(i + j) * 5, j * 2, G1[(i + j + 6) % 3], 2.2);
  }
  const fc = P.champs || ["#ffffff", "#ffe27a", "#ffc3da", "#ffffff"];
  if (fc.length)
    for (let i = 0; i < Math.round(((R - L) / 6) * (P.dru || 1)); i++) {
      const x = L + rnd(i * 4 + 2) * (R - L),
        y = y0 + 16 + rnd(i * 6 + 1) * (H - y0 + 60);
      if (!libre(x, y)) continue;
      const k = soir ? "#d9cdea" : fc[i % fc.length];
      /* en automne, des feuilles tombées ; sinon, des fleurs des champs */
      if (P.feuilles) feuilleF(c, x, y, 9 + rnd(i) * 4, 3.4, rnd(i * 3) * TAU, k);
      else paquerette(c, x, y, 3.4 + rnd(i) * 1.6, k, 7);
    }
  /* la tige de chaque bouton, dans l'herbe */
  if (scene === 21)
    for (const [, x, y] of FLEURS_V()) {
      trait(c, [x - 2, y + 23, x + 2, y + 13, x, y + 4], 2.6, "#4c9a55");
      feuilleF(c, x - 1, y + 19, 15, 4.6, -0.5, "#6cc060");
      feuilleF(c, x - 1, y + 20, 13, 4.2, -2.6, "#84d06a");
    }
}
