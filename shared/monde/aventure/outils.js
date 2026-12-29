/* Aventure (nouvelle histoire), outils de dessin : couleurs, formes, étoile, bulles, plantes, main qui montre le geste.
   Tout est dessiné par code, dans un repère de 400 de large ; K = pixels par unité au moment du dessin.
   Chaque forme passe par la matière du moment (MAT, voir lueurs.js). Zeni n'y passe jamais : son dessin reste le sien. */
const PI = Math.PI,
  TAU = PI * 2;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const doux = (t) => ((t = cl(t)), t * t * (3 - 2 * t));
const vers = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const ang = (a) => {
  a = (a + PI) % TAU;
  if (a < 0) a += TAU;
  return a - PI;
};
const rnd = (s) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let SOLIDE = 0; /* 1 : on peint pour savoir ce qui est plein (chemin.js), sans lueurs ni poussières */
let CALME = false; /* mode calme de l'app ou réglage du téléphone : relu à chaque ouverture */

/* les matières : lueurs (la mer), plus tard la laine des farces de Filou */
const MATIERES = {};
let MAT = null,
  ST = "",
  EV = 1,
  DEC = 0; /* DEC = 1 : on dessine le décor, 0 : le jeu */
const matiere = (nom) => {
  MAT = MATIERES[nom];
  ST = nom;
};
let K = 1; /* pixels par unité, pour les ombres (elles ignorent l'échelle du contexte) */
const NUIT = "#071734";
const _rgb = new Map();
const rgb = (h) => {
  let v = _rgb.get(h);
  if (!v) {
    if (h[0] === "#") {
      const n = parseInt(h.slice(1), 16);
      v = [n >> 16, (n >> 8) & 255, n & 255];
    } else
      v = h
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map(Number);
    if (_rgb.size > 4000) _rgb.clear();
    _rgb.set(h, v);
  }
  return v;
};
const mix = (a, b, t) => {
  const x = rgb(a),
    y = rgb(b);
  t = cl(t);
  return `rgb(${Math.round(lerp(x[0], y[0], t))},${Math.round(lerp(x[1], y[1], t))},${Math.round(lerp(x[2], y[2], t))})`;
};
const al = (h, a) => {
  const x = rgb(h);
  return `rgba(${x[0]},${x[1]},${x[2]},${a})`;
};
const clair = (h, t) => mix(h, "#ffffff", t),
  fonce = (h, t) => mix(h, NUIT, t);
const ENCRES = ["#10223f", "#1b4468", "#1c7a86", "#5db7b1", "#cfe9d8", "#f8ead0", "#ee6a4d", "#f4b53b", "#6b3f74", "#a58ac9"];
const _enc = new Map();
const encre = (h) => {
  let v = _enc.get(h);
  if (!v) {
    const a = rgb(h);
    let m = 1e9;
    for (const e of ENCRES) {
      const b = rgb(e),
        d = 0.8 * (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + 0.9 * (a[2] - b[2]) ** 2;
      if (d < m) {
        m = d;
        v = e;
      }
    }
    if (_enc.size > 4000) _enc.clear();
    _enc.set(h, v);
  }
  return v;
};
const chaud = (h) => {
  const v = rgb(h);
  return v[0] > v[2] + 14;
};
/* couleur d'un trait vif (ondes, courant) */
const vif = (h) => teinter(h);
const _tn = new Map();
const TN = (h) => {
  const k = ST + EV + DEC + h;
  let v = _tn.get(k);
  if (!v) {
    v = MAT.T(h);
    if (_tn.size > 6000) _tn.clear();
    _tn.set(k, v);
  }
  return v;
};
const teinter = (h) => TN(h);
const TOILES = { n: 0 }; /* combien de toiles créées en tout : la carte s'en sert pour ne pas en créer dix dans la même image */
const toile = (w, h) => {
  const c = document.createElement("canvas");
  TOILES.n++;
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};
const rond = (c, x, y, r) => {
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, TAU);
};
/* les images peintes d'avance passent une fois à l'écran, un point presque transparent, une par image : quand vient leur moment, la carte graphique les a déjà */
const TOT = [];
const tot = (...l) => TOT.push(...l);
/* ne garder que ce qui tombe dans un rond : dit ainsi, le téléphone le reconnaît, et c'est bien moins cher qu'une découpe quelconque */
const dansRond = (c, x, y, r) => {
  const d = Math.max(0, r);
  c.beginPath();
  c.roundRect(x - d, y - d, 2 * d, 2 * d, d);
  c.clip();
};
const ell = (c, x, y, a, b, r = 0) => {
  c.beginPath();
  c.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU);
};
const deg = (c, y0, y1, a, b) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
};
const ombre = (c, b = 5, y = 3, a = 0.38) => {
  c.shadowColor = `rgba(4,18,42,${a})`;
  c.shadowBlur = b * K;
  c.shadowOffsetY = y * K;
};
const sansOmbre = (c) => {
  c.shadowColor = "transparent";
};

/* remplit le chemin en cours. o.b = [x, y, w, h] pour les traits gravés, o.o = force de l'ombre */
function P(c, col, y0, y1, o = {}) {
  if (SOLIDE) {
    c.fillStyle = "#456";
    return c.fill();
  }
  return MAT.P(c, col, y0, y1, o);
}
/* où est Zeni dans l'image : le voile final ne passe jamais sur lui */
const ZL = [];
/* une réaction brève, plus forte que l'humeur du moment */
const reagit = (g, f, d = 0.8) => {
  if (!g.gagne) {
    g.em = f;
    g.emT = d;
  }
};
/* ---------- lueur, étoile, bulle ---------- */
const _halo = new Map();
function halo(c, x, y, r, col = "#fff3c0", a = 1) {
  if (a <= 0.01 || r <= 0 || SOLIDE) return;
  const o = c.globalAlpha;
  /* une couleur mélangée change à chaque image : arrondie, elle ne fabrique pas une nouvelle lueur à chaque fois */
  if (col[0] !== "#") col = "rgb(" + rgb(col).map((v) => Math.min(255, Math.round(v / 15) * 15)) + ")";
  let h = _halo.get(col);
  if (!h) {
    h = toile(128, 128);
    const k = h.getContext("2d"),
      g = k.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, al(col, 0.95));
    g.addColorStop(0.3, al(col, 0.45));
    g.addColorStop(0.65, al(col, 0.12));
    g.addColorStop(1, al(col, 0));
    k.fillStyle = g;
    k.fillRect(0, 0, 128, 128);
    _halo.set(col, h);
  }
  c.globalAlpha = o * cl(a);
  c.drawImage(h, x - r, y - r, r * 2, r * 2);
  c.globalAlpha = o;
}
function branches(c, x, y, r, k = 0.5, rot = 0, n = 5) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot - PI / 2 + (i * PI) / n,
      q = i % 2 ? r * k : r;
    c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
}
/* h = ce que l'étoile vit en ce moment (etoile.js) ; sans h, elle ne bouge pas */
function etoile(c, x, y, r = 15, t = 0, vie = 1, a = 1, h = null) {
  if (a < 0.02) return;
  const p = 1 + Math.sin(t * 2.2) * 0.05;
  halo(c, x, y, r * 4.2 * p, "#ffe9a6", 0.8 * vie);
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(Math.sin(t * 1.1) * 0.16 + (h ? h.rot : 0));
  c.lineJoin = "round";
  c.lineWidth = r * 0.42;
  /* ses bras ondulent à peine, chacun pour soi */
  if (h && h.b) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const creux = i % 2,
        w = creux ? 0 : h.b * Math.sin(h.w + i * 1.7),
        l = r * 0.86 * (creux ? 0.52 : 1 + w),
        b = -PI / 2 + (i * PI) / 5 + w * 1.6;
      c[i ? "lineTo" : "moveTo"](Math.cos(b) * l, Math.sin(b) * l);
    }
    c.closePath();
  } else branches(c, 0, 0, r * 0.86, 0.52);
  c.strokeStyle = mix("#7f93a8", "#ffbe2e", vie);
  c.stroke();
  sansOmbre(c);
  c.fillStyle = mix("#a9b9c8", "#ffdf78", vie);
  c.fill();
  sansOmbre(c);
  c.fillStyle = "rgba(255,255,255,.6)";
  ell(c, -r * 0.2, -r * 0.26, r * 0.2, r * 0.12, -0.6);
  c.fill();
  /* un indice, pour qui regarde de près : trois petits points sur chaque bras */
  if (h && r > 9) {
    c.beginPath();
    for (let i = 0; i < 5; i++)
      for (let j = 1; j < 4; j++) {
        const b = -PI / 2 + (i * TAU) / 5,
          x1 = Math.cos(b) * r * 0.25 * j,
          y1 = Math.sin(b) * r * 0.25 * j,
          r1 = r * (0.075 - 0.012 * j);
        c.moveTo(x1 + r1, y1);
        c.arc(x1, y1, r1, 0, TAU);
      }
    c.fillStyle = `rgba(206,112,24,${0.55 * h.pt})`;
    c.fill();
  }
  c.restore();
}
const _bul = {};
function bulle(c, x, y, r, a = 1) {
  if (r <= 0 || a <= 0) return;
  let b = _bul[ST];
  if (!b) {
    b = _bul[ST] = toile(256, 256);
    const k = b.getContext("2d");
    k.lineCap = "round";
    if (MAT.bulle) MAT.bulle(k);
    else {
      const g = k.createRadialGradient(128, 128, 50, 128, 128, 124);
      g.addColorStop(0, "rgba(190,240,255,.03)");
      g.addColorStop(0.75, "rgba(170,232,255,.13)");
      g.addColorStop(0.94, "rgba(205,244,255,.5)");
      g.addColorStop(1, "rgba(255,255,255,.9)");
      rond(k, 128, 128, 124);
      k.fillStyle = g;
      k.fill();
      k.lineWidth = 10;
      k.strokeStyle = "rgba(255,255,255,.9)";
      k.beginPath();
      k.arc(128, 128, 99, PI * 1.08, PI * 1.34);
      k.stroke();
      rond(k, 76, 61, 7);
      k.fillStyle = "#fff";
      k.fill();
      k.lineWidth = 6;
      k.strokeStyle = "rgba(255,206,238,.5)";
      k.beginPath();
      k.arc(128, 128, 105, PI * 0.12, PI * 0.42);
      k.stroke();
    }
  }
  const o = c.globalAlpha;
  c.globalAlpha = o * cl(a);
  c.drawImage(b, x - r, y - r, r * 2, r * 2);
  c.globalAlpha = o;
}

/* ---------- roches ---------- */
const contour = (x, y, a, b, seed, n = 9, j = 0.17) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * TAU,
      k = 1 - j + rnd(seed * 9.7 + i) * j * 2;
    return [x + Math.cos(t) * a * k, y + Math.sin(t) * b * k];
  });
function blob(c, x, y, a, b, seed, n = 9, j = 0.17) {
  const Q = contour(x, y, a, b, seed, n, j);
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const p = Q[i],
      q = Q[(i + 1) % n],
      mx = (p[0] + q[0]) / 2,
      my = (p[1] + q[1]) / 2;
    if (!i) {
      const o = Q[n - 1];
      c.moveTo((o[0] + p[0]) / 2, (o[1] + p[1]) / 2);
    }
    c.quadraticCurveTo(p[0], p[1], mx, my);
  }
  c.closePath();
}
/* dans le décor, une roche se peint à sa place (texture.js). Dans le jeu, elle est peinte une fois, puis reposée à chaque image */
function rocher(c, x, y, a, b, col, seed = 1) {
  if (!SOLIDE && !MAT.roc) {
    c.save();
    c.translate(x, y);
    if (DEC) Pierre.peins(c, a, b, col, seed);
    else {
      const A = arrondi(a),
        B = arrondi(b),
        q = rgb(col).map((v) => Math.min(255, Math.round(v / 6) * 6)),
        e = `rgb(${q[0]},${q[1]},${q[2]})`;
      c.scale(a / A, b / B);
      retiens(c, A, B, seed, e);
      peau(c, `roche${A}|${B}|${seed}|${NUE}`, e, [-A * 1.2, -B * 1.2, A * 2.4, B * 2.4], (k) => Pierre.peins(k, A, B, e, seed));
    }
    return c.restore();
  }
  galet(c, x, y, a, b, seed);
  P(c, col, y - b, y + b, {
    b: [x - a, y - b, a * 2, b * 2],
    o: 3,
  });
  if (!SOLIDE && MAT.roc) MAT.roc(c, x, y, a, b, col, seed);
}
/* une taille à 5 % près : deux roches presque pareilles, ou une roche qui grandit, partagent la même image */
const arrondi = (v) => +(1.05 ** Math.round(Math.log(Math.max(1, v)) / Math.log(1.05))).toFixed(1);
/* bord irrégulier d'une feuille ou d'une paroi */
const profil = (w, seed) => (y) =>
  w + Math.sin(y * 0.011 + seed) * w * 0.34 + Math.sin(y * 0.029 + seed * 2.3) * w * 0.19 + (rnd(Math.round(y / 38) + seed) - 0.5) * w * 0.2;
function paroi(c, bord, d, y0, y1, w, col, seed, o = {}) {
  const f = profil(w, seed);
  c.beginPath();
  c.moveTo(bord - d * 80, y0);
  let px = bord + d * f(y0),
    py = y0;
  c.lineTo(px, py);
  for (let y = y0 + 38; y <= y1 + 38; y += 38) {
    const x = bord + d * f(y);
    c.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
    px = x;
    py = y;
  }
  c.lineTo(px, py);
  c.lineTo(bord - d * 80, y1 + 40);
  c.closePath();
  MAT.paroi(c, col, o.i ?? 2, {
    bord,
    d,
    y0,
    y1,
    w,
    seed,
  });
  return f;
}
/* trois épaisseurs, de la plus lointaine à la plus proche */
function falaise(c, bord, d, y0, y1, w, pal, seed) {
  let f;
  for (const [i, k] of [1.75, 1.3, 0.85].entries()) f = paroi(c, bord, d, y0, y1, w * k, MAT.mur(pal, i), seed + i * 3.7, { i });
  return f;
}

/* ---------- plantes et coraux ---------- */
function brins(c, S, B, col) {
  MAT.brins(c, S, B, col);
}
/* ce qui pousse s'accroche : un petit socle, dans la même matière que la tige. w = l'épaisseur de la tige */
const pied = (S, x, y, w, pench) => {
  /* enracinée (planter, texture.js), la tige s'évase en entrant dans la roche */
  if (!PIEDS) {
    for (let i = 0; i < 6; i++) S.push([x, y - w * (2.1 - i * 0.32), x, y - w * 0.3, w * (1.04 + 0.42 * (i / 5) ** 1.6)]);
    return;
  }
  const a = Math.cos(pench),
    b = Math.sin(pench);
  S.push([x + b * w * 0.5, y - a * w * 0.5, x, y, w * 1.2]);
  S.push([x - a * w * 0.62, y - b * w * 0.62, x + a * w * 0.62, y + b * w * 0.62, w * 0.72]);
};
function corail(c, x, y, h, col, seed = 1, w = h * 0.13, pench = 0) {
  planter(c, x, y, w * 0.75, col, (c) => corail0(c, 0, 0, h, col, seed, w, pench));
}
function corail0(c, x, y, h, col, seed = 1, w = h * 0.13, pench = 0) {
  const S = [],
    B = [];
  let k = 0;
  (function r(x, y, a, l, w, d) {
    const x2 = x + Math.cos(a) * l,
      y2 = y + Math.sin(a) * l;
    S.push([x, y, x2, y2, w]);
    if (!d) return B.push([x2, y2, w]);
    const n = 2 + (rnd(seed * 3.1 + k++) > 0.55);
    for (let i = 0; i < n; i++)
      r(x2, y2, a + (i - (n - 1) / 2) * 0.68 + (rnd(seed * 7.3 + k++) - 0.5) * 0.3, l * (0.68 + rnd(seed + k) * 0.14), w * 0.74, d - 1);
  })(x, y, -PI / 2 + pench, h * 0.34, w, 3);
  pied(S, x, y, w, pench);
  brins(c, S, B, col);
}
function gorgone(c, x, y, h, col, seed = 1) {
  planter(c, x, y, h * 0.085, col, (c) => gorgone0(c, 0, 0, h, col, seed));
}
function gorgone0(c, x, y, h, col, seed = 1) {
  const S = [],
    B = [];
  for (let i = 0; i < 13; i++) {
    const a = -PI / 2 + (i - 6) * 0.17,
      l = h * (0.78 + rnd(seed + i) * 0.22),
      x2 = x + Math.cos(a) * l * 0.82,
      y2 = y + Math.sin(a) * l,
      qx = x + (x2 - x) * 0.25,
      qy = y - h * 0.4;
    let u = x,
      v = y;
    for (let j = 1; j <= 6; j++) {
      const t = j / 6,
        p = (1 - t) * (1 - t) * x + 2 * t * (1 - t) * qx + t * t * x2,
        q = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * qy + t * t * y2;
      S.push([u, v, p, q, h * 0.042 * (1.2 - t * 0.6)]);
      if (j > 2 && j < 6) S.push([p, q, p + (j % 2 ? 1 : -1) * h * 0.075, q - h * 0.065, h * 0.02]);
      u = p;
      v = q;
    }
    B.push([x2, y2, h * 0.032]);
  }
  pied(S, x, y, h * 0.1, 0);
  brins(c, S, B, col);
}
/* sol(x) = la hauteur du sol à cet endroit : chaque tube part du sien */
function eponges(c, x, y0, h, col, seed = 1, sol = null) {
  /* chaque tube a son pied : ceux du milieu d'abord, les petits devant */
  x = centreT(c, x, y0, h * 0.46);
  for (const i of [1, 2, 0, 3]) {
    const k = [0.62, 1, 0.78, 0.45][i],
      px = x + (i - 1.5) * h * 0.27,
      w = h * 0.24,
      y1 = sol ? sol(px) : y0,
      H = h * k + (y1 - y0) * 0.5;
    planter(c, px, y1, w * 0.42, col, (c) => tube(c, 0, 0, w, H, col, i), { n: 0.35, mousse: i % 3 ? 0 : 1 });
  }
}
function tube(c, px, y, w, H, col, i) {
  {
    c.beginPath();
    c.moveTo(px - w * 0.36, y);
    c.quadraticCurveTo(px - w * 0.62, y - H * 0.6, px - w * 0.5, y - H);
    c.lineTo(px + w * 0.5, y - H);
    c.quadraticCurveTo(px + w * 0.62, y - H * 0.6, px + w * 0.36, y);
    c.quadraticCurveTo(px, y + w * 0.34, px - w * 0.36, y);
    c.closePath();
    P(c, mix(col, "#ffffff", i % 2 ? 0.1 : 0), y - H, y, {
      b: [px - w / 2, y - H, w, H],
      p: 7,
    });
    ell(c, px, y - H, w * 0.52, w * 0.19);
    c.fillStyle = teinter(clair(col, 0.4));
    c.fill();
    halo(c, px, y - H - 3, w * 1.1, col, 0.6);
    ell(c, px, y - H, w * 0.34, w * 0.11);
    c.fillStyle = teinter(fonce(col, 0.65));
    c.fill();
  }
}
function algue(c, x, y, h, col, t = 0, seed = 1, w = 9, pli = 1) {
  const n = 9,
    G = [],
    D = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n,
      o = Math.sin(t * 0.8 + seed * 2 + k * 3.4) * h * 0.075 * k * pli + Math.sin(k * 5 + seed) * h * 0.03,
      q = w * 0.5 * Math.pow(1 - k, 0.55) * (1 + Math.sin(k * 16 + seed) * 0.22);
    G.push([x + o - q, y - h * k]);
    D.push([x + o + q, y - h * k]);
  }
  c.beginPath();
  c.moveTo(G[0][0], G[0][1]);
  for (let i = 1; i <= n; i++) c.quadraticCurveTo(G[i - 1][0], G[i - 1][1], (G[i - 1][0] + G[i][0]) / 2, (G[i - 1][1] + G[i][1]) / 2);
  c.lineTo(G[n][0], G[n][1] - w * 0.4);
  for (let i = n; i > 0; i--) c.quadraticCurveTo(D[i][0], D[i][1], (D[i][0] + D[i - 1][0]) / 2, (D[i][1] + D[i - 1][1]) / 2);
  c.lineTo(D[0][0], D[0][1]);
  c.quadraticCurveTo(x, y + w * 0.7, G[0][0], G[0][1]);
  c.closePath();
  P(c, col, y - h, y, {
    nc: 1,
  });
  c.strokeStyle = al(clair(col, 0.55), 0.42);
  c.lineWidth = w * 0.13;
  c.beginPath();
  for (let i = 0; i < n; i++) c[i ? "lineTo" : "moveTo"]((G[i][0] + D[i][0]) / 2, G[i][1]);
  c.stroke();
}
function kelp(c, x, y, h, col, t = 0, seed = 1) {
  const f = (k) => x + Math.sin(t * 0.6 + seed * 1.7 + k * 3) * h * 0.035 * k + Math.sin(k * 4 + seed) * h * 0.02,
    e = teinter(col);
  c.strokeStyle = fonce(e, 0.3);
  c.lineWidth = 4;
  c.lineCap = "round";
  c.beginPath();
  for (let i = 0; i <= 14; i++) c[i ? "lineTo" : "moveTo"](f(i / 14), y - (h * i) / 14);
  c.stroke();
  /* toutes les feuilles d'une même teinte en un seul tracé : en laine, une ombre par teinte au lieu d'une par feuille */
  const n = Math.round(h / 30),
    pose = (i) => {
      const k = i / n,
        s = i % 2 ? 1 : -1;
      c.translate(f(k), y - h * k);
      c.scale(s, 1);
      c.rotate(-0.5 + Math.sin(t * 0.9 + i + seed) * 0.16);
      return 30 * (1.15 - k * 0.5);
    };
  for (const g of [1, 0]) {
    c.beginPath();
    for (let i = 1; i <= n; i++) {
      if (!!(i % 3) !== !!g) continue;
      c.save();
      const l = pose(i);
      c.moveTo(0, 0);
      c.quadraticCurveTo(l * 0.45, -9, l, -1);
      c.quadraticCurveTo(l * 0.5, 8, 0, 0);
      c.restore();
    }
    c.fillStyle = fonce(e, g ? 0.18 : 0);
    c.fill();
    sansOmbre(c);
  }
  if (EV)
    for (let i = 3; i <= n; i += 3) {
      c.save();
      pose(i);
      halo(c, 2, -1, 9, "#bff5b0", 0.6);
      c.restore();
    }
  c.beginPath();
  for (let i = 1; i <= n; i++) {
    c.save();
    pose(i);
    c.moveTo(4.6, -1);
    c.arc(2, -1, 2.6, 0, TAU);
    c.restore();
  }
  c.fillStyle = clair(e, EV ? 0.45 : 0.12);
  c.fill();
}
function anemone(c, x, y, r, col, t = 0, seed = 1) {
  planter(c, x, y, r * 0.42, col, (c) => anemone0(c, 0, 0, r, col, t, seed), { n: 0.9 });
}
function anemone0(c, x, y, r, col, t = 0, seed = 1) {
  c.lineCap = "round";
  const e = teinter(col);
  /* une rangée = un seul tracé : en laine, deux ombres au lieu de trente-six */
  for (let p = 0; p < 2; p++) {
    const B = [];
    c.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = -PI / 2 + (i - 4) * 0.32 + (p ? 0.14 : 0),
        o = Math.sin(t * 1.3 + i * 0.8 + seed) * r * 0.13,
        l = r * (p ? 0.85 : 1.08),
        x2 = x + Math.cos(a) * l + o,
        y2 = y + Math.sin(a) * l;
      c.moveTo(x + Math.cos(a) * r * 0.2, y);
      c.quadraticCurveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, x2, y2);
      B.push([x2, y2]);
    }
    c.strokeStyle = p ? e : fonce(e, 0.35);
    c.lineWidth = r * 0.18;
    c.stroke();
    sansOmbre(c);
    if (p) for (const [u, v] of B) halo(c, u, v, r * 0.36, col, 0.8);
    c.beginPath();
    for (const [u, v] of B) {
      c.moveTo(u + r * 0.115, v);
      c.arc(u, v, r * 0.115, 0, TAU);
    }
    c.fillStyle = clair(e, 0.6);
    c.fill();
  }
  if (!PIEDS) return; /* son pied est dans la mousse */
  sansOmbre(c);
  ell(c, x, y + r * 0.1, r * 0.55, r * 0.28);
  c.fillStyle = fonce(e, 0.35);
  c.fill();
}
function coquille(c, x, y, r, col = "#f3b7a4", rot = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  const bord = (c, r) => {
    c.beginPath();
    c.moveTo(0, r * 0.7);
    for (let i = 0; i <= 6; i++) {
      const a = -PI + 0.24 + (i / 6) * (PI - 0.48),
        b = a - 0.22;
      c.quadraticCurveTo(Math.cos(b) * r * 1.16, Math.sin(b) * r * 1.05, Math.cos(a) * r, Math.sin(a) * r * 0.92);
    }
    c.closePath();
  };
  if (ST !== "laine" && !SOLIDE) {
    c.scale(r / 20, r / 20);
    peau(c, "coquille", col, [-22.4, -21, 44.8, 36], (c) => (bord(c, 20), coquilleF(c, 20, col)), 1.5);
    c.restore();
    return;
  }
  bord(c, r);
  P(c, col, -r, r * 0.9);
  c.strokeStyle = al(fonce(col, 0.5), 0.5);
  c.lineWidth = r * 0.075;
  for (let i = 1; i < 6; i++) {
    const a = -PI + 0.24 + (i / 6) * (PI - 0.48);
    c.beginPath();
    c.moveTo(0, r * 0.62);
    c.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.8);
    c.stroke();
  }
  c.restore();
}
function etoileMer(c, x, y, r, col = "#ff9a6b", rot = 0) {
  if (ST !== "laine" && !SOLIDE) return etoileMerF(c, x, y, r, col, rot);
  c.save();
  c.lineJoin = "round";
  c.lineWidth = r * 0.5;
  branches(c, x, y, r * 0.8, 0.42, rot);
  c.strokeStyle = c.fillStyle = teinter(col);
  c.stroke();
  sansOmbre(c);
  c.fill();
  c.fillStyle = clair(col, 0.5);
  for (let i = 0; i < 5; i++)
    for (let j = 1; j < 4; j++) {
      const a = rot - PI / 2 + (i * TAU) / 5;
      rond(c, x + Math.cos(a) * r * 0.24 * j, y + Math.sin(a) * r * 0.24 * j, r * 0.06);
      c.fill();
    }
  c.restore();
}

/* ---------- animaux : la méduse ici, les autres dans faune.js ---------- */
function meduse(c, x, y, r, col, t = 0, a = 1) {
  c.save();
  c.globalAlpha *= a;
  if (ST !== "laine" && !SOLIDE) {
    meduseF(c, x, y, r, col, t);
    c.restore();
    return;
  }
  const p = Math.sin(t * 1.4),
    w = r * (1 + p * 0.07),
    h = r * (0.86 - p * 0.07),
    e = teinter(col);
  halo(c, x, y - h * 0.2, r * 2.2, col, 0.55);
  c.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const k = (i - 2.5) / 2.5;
    c.strokeStyle = al(clair(col, 0.35), 0.55);
    c.lineWidth = r * (i % 2 ? 0.05 : 0.1);
    c.beginPath();
    c.moveTo(x + k * w * 0.7, y);
    for (let j = 1; j <= 5; j++) c.lineTo(x + k * w * 0.7 + Math.sin(t * 1.4 - j * 0.9 + i) * r * 0.12, y + j * r * 0.3 * (1 - Math.abs(k) * 0.25));
    c.stroke();
  }
  c.beginPath();
  c.moveTo(x - w, y);
  c.bezierCurveTo(x - w, y - h * 1.35, x + w, y - h * 1.35, x + w, y);
  for (let i = 5; i >= 0; i--) {
    const x1 = x - w + ((i + 0.5) / 6) * 2 * w,
      x2 = x - w + (i / 6) * 2 * w;
    c.quadraticCurveTo(x1, y + r * 0.17, x2, y);
  }
  c.closePath();
  c.fillStyle = deg(c, y - h, y + 4, al(clair(col, 0.6), 0.92), al(col, 0.55));
  c.fill();
  c.fillStyle = "rgba(255,255,255,.45)";
  ell(c, x - w * 0.36, y - h * 0.6, w * 0.2, h * 0.12, -0.6);
  c.fill();
  c.restore();
}

/* la main qui montre le geste, peinte une fois avec son ombre : une ombre floue à chaque image coûte cher */
const _main = {};
function main() {
  const r = Math.min(3.2, Math.max(1, K)) * 1.08;
  if (_main.im && Math.abs(_main.r - r) < 0.05) return _main.im;
  const t = toile(100 * r, 116 * r),
    c = t.getContext("2d"),
    K0 = K;
  _main.im = t;
  _main.r = r;
  K = r;
  c.scale(r, r);
  c.translate(26, 24);
  c.rotate(-0.38);
  ombre(c, 7, 4, 0.42);
  c.beginPath();
  c.moveTo(-8, 0);
  c.bezierCurveTo(-8, -11, 8, -11, 8, 0);
  c.lineTo(8, 23);
  c.bezierCurveTo(12, 19, 19, 20, 20, 26);
  c.bezierCurveTo(24, 22, 31, 24, 31, 30);
  c.bezierCurveTo(35, 28, 40, 31, 40, 36);
  c.lineTo(38, 52);
  c.bezierCurveTo(36, 64, 28, 70, 16, 70);
  c.bezierCurveTo(4, 70, -2, 65, -7, 57);
  c.lineTo(-19, 40);
  c.bezierCurveTo(-24, 32, -15, 26, -9, 33);
  c.closePath();
  c.fillStyle = "#fffaf3";
  c.fill();
  sansOmbre(c);
  c.strokeStyle = "rgba(74,34,16,.28)";
  c.lineWidth = 1.5;
  c.lineCap = "round";
  for (const [u, v] of [
    [8, 25],
    [20, 28],
    [31, 32],
  ]) {
    c.beginPath();
    c.moveTo(u, v);
    c.lineTo(u - 0.5, v + 12);
    c.stroke();
  }
  K = K0;
  return t;
}
/* à l'ordinateur. SOURIS : c'est une flèche qui montre le geste, pas une main. SEULE : souris ou stylet, un seul point à la fois ; dans les jeux
   à deux pouces, la lumière qu'on tient entraîne l'autre, en miroir. Le premier geste fait décide (ecran.js) : un portable à écran tactile
   passe de l'un à l'autre tout seul */
let SOURIS = typeof Appareil !== "undefined" && Appareil.souris(),
  SEULE = SOURIS;
const pointeur = (type) => {
  SOURIS = type === "mouse";
  SEULE = type !== "touch";
};
const _fleche = {};
function fleche() {
  const r = Math.min(3.2, Math.max(1, K)) * 1.08;
  if (_fleche.im && Math.abs(_fleche.r - r) < 0.05) return _fleche.im;
  const t = toile(56 * r, 68 * r),
    c = t.getContext("2d"),
    K0 = K;
  _fleche.im = t;
  _fleche.r = r;
  K = r;
  c.scale(r, r);
  c.translate(9, 7);
  c.lineJoin = c.lineCap = "round";
  ombre(c, 6, 4, 0.4);
  c.beginPath();
  c.moveTo(1.5, 1.5);
  c.lineTo(1.5, 38);
  c.quadraticCurveTo(1.6, 41, 4, 39);
  c.lineTo(11.5, 32);
  c.lineTo(17.5, 45.5);
  c.quadraticCurveTo(18.6, 47.6, 20.8, 46.8);
  c.lineTo(23.6, 45.5);
  c.quadraticCurveTo(25.8, 44.4, 24.8, 42.2);
  c.lineTo(19, 29.2);
  c.lineTo(29, 28.6);
  c.quadraticCurveTo(32, 28.2, 30, 26);
  c.closePath();
  c.fillStyle = "#fffaf3";
  c.fill();
  sansOmbre(c);
  c.strokeStyle = "#fffaf3";
  c.lineWidth = 3;
  c.stroke();
  c.strokeStyle = "rgba(74,34,16,.3)";
  c.lineWidth = 1.5;
  c.stroke();
  K = K0;
  return t;
}
/* le doigt qui montre le geste, seulement quand on ne touche à rien */
function doigt(c, x, y, p, a = 1) {
  c.save();
  c.globalAlpha = a;
  c.translate(x, y);
  if (p > 0.05) {
    rond(c, 0, 0, 14 + p * 11);
    c.strokeStyle = `rgba(255,255,255,${0.85 * p})`;
    c.lineWidth = 2.6;
    c.stroke();
  }
  const s = 1.06 - p * 0.12,
    e = (1 - p) * 5;
  c.scale(s, s);
  if (SOURIS) c.drawImage(fleche(), e * 0.8 - 9, e * 0.9 - 7, 56, 68);
  else c.drawImage(main(), e * 0.371 - 26, e * 0.929 - 24, 100, 116);
  c.restore();
}

/* ---------- eau : le fond de l'écran, dans le style ---------- */
const palS = (p) => MAT.pal(p);
const eau = (c, V, p, t, camY, S) => MAT.eau(c, V, p, t, camY, S);
/* le voile final, s'il y en a un : un grain posé partout sauf sur Zeni */
const _voile = {};
function horsZeni(c, w, h) {
  for (const [m, x, y, a, b, r] of ZL.splice(0)) {
    c.beginPath();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.rect(0, 0, w, h);
    c.setTransform(m);
    c.translate(x, y);
    c.rotate(r);
    c.scale(a, b);
    c.moveTo(16.8, -1);
    c.ellipse(0, -1, 16.8, 20, 0, 0, TAU);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clip("evenodd");
  }
}
function voile(c, w, h) {
  if (!MAT.tex) return void (ZL.length = 0);
  const q = (_voile[ST] = _voile[ST] || c.createPattern(MAT.tex(), "repeat"));
  c.save();
  horsZeni(c, w, h);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = q;
  c.fillRect(0, 0, w, h);
  c.restore();
}
/* le temps de lire une phrase, en secondes, selon sa longueur dans la langue du joueur ; la leçon d'un gardien a droit à plus */
const lire = (t) => Math.max(2.8, 1 + t.length * 0.065),
  lireLecon = (t) => Math.max(6.3, 1.5 + t.length * 0.08);
/* ---------- un seul gardien, de sa courte scène à son combat (vues.js, enchaine) ----------
   Les deux le dessinent avec la même fonction. Le temps du passage, elle reçoit un mélange des deux : il part de l'endroit et de la pose
   où la scène l'a laissé, et glisse vers ceux du combat. Au même moment, la scène et le combat le montrent donc au même endroit.
   note = on retient la pose de la scène ; de et u = le mélange ; M = ce mélange, que l'autre image reprend tel quel */
let RACC = null;
const mele = (x, y, u) => {
    if (x === y || x === null || y === null) return y;
    if (typeof x === "number" && typeof y === "number") return lerp(x, y, u);
    if (typeof x !== "object" || typeof y !== "object") return y;
    const r = { ...y };
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
      const a = x[k],
        b = y[k];
      if (typeof (a ?? b) === "number") r[k] = lerp(a ?? 0, b ?? 0, u);
      else if (a && b) r[k] = mele(a, b, u);
    }
    return r;
  },
  /* qui = lequel (le Doute se dédouble) ; a = ce qu'on lui demande de dessiner */
  raccord = (qui, a) => {
    if (!RACC) return a;
    if (RACC.note) return (RACC.note.set(qui, a), a);
    if (RACC.force) return RACC.force.get(qui) || a;
    const d = RACC.de.get(qui);
    if (!d) return a;
    const m = a.map((v, i) => mele(d[i], v, RACC.u));
    RACC.M.set(qui, m);
    return m;
  };
