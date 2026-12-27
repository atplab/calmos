/* Aventure, les animaux de la mer : une peau que la lumière traverse, comme celle des méduses. Pas de contour, pas de formes collées.
   Les poissons sont peints une fois par taille et par couleur, en quelques images de nage, puis posés : rien à redessiner à chaque image */
const VIOLINE = "#4a35a0"; /* l'ombre d'un animal tire vers le violet de l'eau profonde, jamais vers le gris */
/* une forme souple qui passe entre ses points */
function souple(c, L) {
  const n = L.length,
    m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.beginPath();
  c.moveTo(...m(L[n - 1], L[0]));
  for (let i = 0; i < n; i++) c.quadraticCurveTo(...L[i], ...m(L[i], L[(i + 1) % n]));
  c.closePath();
}
/* un voile : une nageoire fine comme de la soie. A, B = son attache (ou A(u), qui suit le corps) ; a0, a1 = la direction de ses rayons ; l(u) = leur longueur ;
   on = le retard de l'onde qui la parcourt */
function nageoire(c, A, B, a0, a1, l, col, bout, on, o = {}) {
  const n = o.n || 7,
    S = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      a = lerp(a0, a1, u),
      [x, y] = B ? [lerp(A[0], B[0], u), lerp(A[1], B[1], u)] : A(u),
      L = l(u),
      w = Math.sin(on - u * 1.8) * L * (o.w ?? 0.16),
      px = -Math.sin(a),
      py = Math.cos(a);
    S.push([
      x,
      y,
      x + Math.cos(a) * L * 0.55 + px * w * 0.35,
      y + Math.sin(a) * L * 0.55 + py * w * 0.35,
      x + Math.cos(a) * L + px * w,
      y + Math.sin(a) * L + py * w,
    ]);
  }
  const M = S[n >> 1];
  for (const [f, k] of o.p
    ? [[0.98, 1]]
    : [
        [1.12, 0.4],
        [0.94, 1],
      ]) {
    const g = c.createLinearGradient(M[0], M[1], lerp(M[0], M[4], f), lerp(M[1], M[5], f));
    g.addColorStop(0, al(col, 0.72 * k));
    g.addColorStop(0.45, al(mix(col, bout, 0.5), 0.46 * k));
    g.addColorStop(1, al(bout, 0.1 * k));
    c.beginPath();
    if (!B) {
      c.moveTo(S[n][0], S[n][1]);
      for (let i = n - 1; i > 0; i--) c.lineTo(S[i][0], S[i][1]);
      c.lineTo(S[0][0], S[0][1]);
    } else c.moveTo(S[0][0], S[0][1]);
    c.quadraticCurveTo(S[0][2], S[0][3], lerp(S[0][0], S[0][4], f), lerp(S[0][1], S[0][5], f));
    /* le bord ondule, un feston par rayon */
    for (let i = 1; i <= n; i++) {
      const p = S[i - 1],
        q = S[i],
        x = lerp(q[0], q[4], f),
        y = lerp(q[1], q[5], f),
        mx = (lerp(p[0], p[4], f * 1.1) + lerp(q[0], q[4], f * 1.1)) / 2,
        my = (lerp(p[1], p[5], f * 1.1) + lerp(q[1], q[5], f * 1.1)) / 2;
      c.quadraticCurveTo(mx, my, x, y);
    }
    c.quadraticCurveTo(S[n][2], S[n][3], S[n][0], S[n][1]);
    c.closePath();
    c.fillStyle = g;
    c.fill();
  }
  c.lineCap = "round";
  c.lineWidth = o.lw || 0.42;
  if (o.p) {
    /* toute petite : ses rayons d'un seul trait */
    c.strokeStyle = al(clair(col, 0.55), 0.26);
    c.beginPath();
    for (const q of S) {
      c.moveTo(q[0], q[1]);
      c.quadraticCurveTo(q[2], q[3], lerp(q[2], q[4], 0.6), lerp(q[3], q[5], 0.6));
    }
    c.stroke();
    return;
  }
  for (const q of S) {
    const g = c.createLinearGradient(q[0], q[1], q[4], q[5]);
    g.addColorStop(0, al(clair(col, 0.55), 0.5));
    g.addColorStop(1, al(bout, 0.05));
    c.strokeStyle = g;
    c.beginPath();
    c.moveTo(q[0], q[1]);
    c.quadraticCurveTo(q[2], q[3], q[4], q[5]);
    c.stroke();
  }
}
/* les espèces. dos = [x, au-dessus, en dessous], du museau à la queue ; oe = son œil */
const ESPECES = {
  /* un combattant : petit corps, longs voiles */
  voile: {
    dos: [
      [12.4, 0.3, 0.5],
      [10.8, 2.7, 2.3],
      [7, 5.1, 4.7],
      [2, 6.1, 5.9],
      [-3, 4.7, 4.7],
      [-7, 2.7, 2.7],
      [-9.6, 1.7, 1.7],
    ],
    oe: [7.6, -1.5, 1.95],
  },
  /* un scalaire : haut et rond, de longs filaments */
  lune: {
    dos: [
      [12.2, 0.5, 0.7],
      [10.6, 2.8, 2.8],
      [6.5, 6.9, 6.7],
      [1, 9.3, 9],
      [-4.5, 7, 6.9],
      [-8, 3, 3],
      [-9.8, 1.7, 1.7],
    ],
    oe: [7.4, -1.4, 1.9],
    bandes: [3.6, -3.4],
  },
  /* un poisson-lanterne : fin, avec un collier de points de lumière */
  luciole: {
    dos: [
      [13, 0.4, 0.8],
      [11.2, 2.7, 2.6],
      [6.5, 4.2, 4],
      [0, 4.1, 4],
      [-6, 2.6, 2.6],
      [-10.4, 1.3, 1.3],
    ],
    oe: [8.6, -0.9, 2.25],
    points: 6,
  },
  /* un papillon : un losange au long museau, un voile qui fait le tour */
  papillon: {
    dos: [
      [14, 0.5, 0.5],
      [11.8, 1.2, 1.5],
      [8, 4.5, 4.1],
      [2.4, 7.8, 7.3],
      [-3.4, 7.3, 7],
      [-7.4, 3, 3],
      [-9.4, 1.7, 1.7],
    ],
    oe: [8.1, -1.1, 1.75],
    bandes: [7.6],
  },
  /* un ruban : long et souple, une seule nageoire du cou à la queue */
  ruban: {
    dos: [
      [13, 0.3, 0.5],
      [11.4, 2.1, 2],
      [7, 3, 2.9],
      [1, 2.9, 2.8],
      [-6, 2.2, 2.2],
      [-12, 1.4, 1.4],
      [-16, 0.7, 0.7],
    ],
    oe: [9.2, -0.7, 1.7],
    onde: 1.5,
  },
};
const NOMS_E = Object.keys(ESPECES);
const voile1 = nageoire;
/* un poisson, nez à droite, dans un repère où il mesure une trentaine d'unités ; ph = où il en est de sa nage, de 0 à 2 PI */
function peintPoisson(c, sp, col, ph, px) {
  const nageoire = (c, A, B, a0, a1, l, col, bout, on, o) => voile1(c, A, B, a0, a1, l, col, bout, on, { ...o, p: px < 1.8 });
  const E = ESPECES[sp],
    A = 3.4 * (E.onde || 1),
    od = (x) => Math.sin(ph - (12 - x) * 0.17) * A * cl((12 - x) / 32) ** 1.35,
    bout = mix(clair(col, 0.45), "#cfe6ff", 0.42),
    omb = mix(col, VIOLINE, 0.42),
    D = E.dos,
    der = D[D.length - 1],
    haut = (x) => {
      for (let i = 1; i < D.length; i++) if (x >= D[i][0]) return lerp(D[i][1], D[i - 1][1], (x - D[i][0]) / (D[i - 1][0] - D[i][0]));
      return der[1];
    },
    bas = (x) => {
      for (let i = 1; i < D.length; i++) if (x >= D[i][0]) return lerp(D[i][2], D[i - 1][2], (x - D[i][0]) / (D[i - 1][0] - D[i][0]));
      return der[2];
    },
    H1 = (x, k = 0.86) => [x, od(x) - haut(x) * k],
    B1 = (x, k = 0.86) => [x, od(x) + bas(x) * k],
    /* une attache qui suit le dos ou le ventre, de x0 à x1 */
    dosL = (x0, x1) => (u) => H1(lerp(x0, x1, u)),
    venL = (x0, x1) => (u) => B1(lerp(x0, x1, u)),
    /* une nageoire commence basse, monte, puis s'étire */
    nait = (u, k = 4) => cl(0.16 + u * k) ** 0.7,
    L = [...D.map(([x, h]) => [x, od(x) - h]), ...[...D].reverse().map(([x, , b]) => [x, od(x) + b])],
    q = der[0] + 1.6,
    tour = Math.atan2(od(q) - od(q - 5), 5); /* la queue suit la courbe du corps */
  /* les voiles, derrière */
  const Q = (a, l, n) =>
    nageoire(c, [q, od(q) - der[1] * 0.9], [q, od(q) + der[2] * 0.9], PI - a - tour, PI + a - tour, l, col, bout, ph - 2.6, { n, w: 0.2 });
  if (sp === "voile") {
    Q(-0.95, (u) => 11 + 4 * Math.sin(u * PI) + u * 2.5, 9);
    nageoire(c, dosL(5, -7), null, -PI * 0.6, -PI * 0.84, (u) => (4.4 + 5.6 * u) * nait(u), col, bout, ph - 1.2, { n: 8 });
    nageoire(c, venL(2, -8), null, PI * 0.6, PI * 0.82, (u) => (5 + 6.6 * u) * nait(u), col, bout, ph - 1.6, { n: 8 });
  } else if (sp === "lune") {
    Q(-0.5, (u) => 7.5 + Math.abs(u - 0.5) * 4, 6);
    nageoire(
      c,
      dosL(4, -7),
      null,
      -PI * 0.6,
      -PI * 0.95,
      (u) => (4.6 + 9.4 * Math.exp(-(((u - 0.3) / 0.22) ** 2)) + 3 * u) * nait(u, 3),
      col,
      bout,
      ph - 1.4,
      { n: 9, w: 0.1 },
    );
    nageoire(
      c,
      venL(4, -7),
      null,
      PI * 0.6,
      PI * 0.95,
      (u) => (4.6 + 9.8 * Math.exp(-(((u - 0.3) / 0.22) ** 2)) + 3 * u) * nait(u, 3),
      col,
      bout,
      ph - 1.6,
      { n: 9, w: 0.1 },
    );
  } else if (sp === "luciole") {
    Q(-0.62, (u) => 5.5 + Math.abs(u - 0.5) * 9, 6);
    nageoire(c, dosL(3, -4), null, -PI * 0.6, -PI * 0.82, (u) => (5.6 - 2.6 * u) * nait(u), col, bout, ph - 1, { n: 5 });
    nageoire(c, venL(-1, -8), null, PI * 0.62, PI * 0.85, (u) => (4.6 - 1.8 * u) * nait(u), col, bout, ph - 1.6, { n: 5 });
  } else if (sp === "papillon") {
    Q(-0.55, (u) => 6.5 + Math.sin(u * PI) * 1.2, 6);
    nageoire(c, dosL(7.4, -7.8), null, -PI * 0.52, -PI * 0.93, (u) => (3 + 4.4 * u) * nait(u, 3), col, bout, ph - 1.2, { n: 11, w: 0.12 });
    nageoire(c, venL(4.6, -7.8), null, PI * 0.52, PI * 0.93, (u) => (2.8 + 4.4 * u) * nait(u, 3), col, bout, ph - 1.4, { n: 9, w: 0.12 });
  } else {
    Q(-0.42, (u) => 5.6 + Math.sin(u * PI) * 3, 5);
    nageoire(c, dosL(8.4, -15.4), null, -PI * 0.58, -PI * 0.74, (u) => (3.4 + 1.6 * Math.sin(u * PI)) * nait(u, 5), col, bout, ph, { n: 16, w: 0.26 });
    nageoire(c, venL(-1, -15), null, PI * 0.6, PI * 0.74, (u) => 3.4 * nait(u, 4), col, bout, ph - 2.4, { n: 10, w: 0.26 });
  }
  /* le corps : la lumière passe à travers, plus forte au ventre */
  souple(c, L);
  let g = c.createRadialGradient(3, 1.8, 0.5, 1, 0, 13.5);
  g.addColorStop(0, al(clair(col, 0.66), 0.98));
  g.addColorStop(0.42, al(clair(col, 0.12), 0.96));
  g.addColorStop(1, al(omb, 0.9));
  c.shadowColor = al(col, 0.7);
  c.shadowBlur = 2.6 * px;
  c.fillStyle = g;
  c.fill();
  c.shadowColor = "transparent";
  c.save();
  c.clip();
  g = c.createLinearGradient(0, -9, 0, 3);
  g.addColorStop(0, al(omb, 0.75));
  g.addColorStop(1, al(omb, 0));
  c.fillStyle = g;
  c.fillRect(-26, -14, 46, 28);
  for (const b of E.bandes || []) {
    g = c.createLinearGradient(b - 2.4, 0, b + 2.4, 0);
    g.addColorStop(0, al(omb, 0));
    g.addColorStop(0.5, al(mix(omb, "#1b1450", 0.35), 0.62));
    g.addColorStop(1, al(omb, 0));
    c.fillStyle = g;
    c.fillRect(b - 2.4, -14, 4.8, 28);
  }
  /* des écailles : de petits reflets, plus vifs au milieu du corps, avec un peu de nacre */
  c.lineWidth = 0.34;
  const EC = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  for (let j = -5; j <= 5; j++)
    for (let i = 0; i < 12; i++) {
      const x = 5.4 - i * 1.7 - (j & 1) * 0.85,
        y = od(x) + j * 1.45,
        f = cl(1 - Math.abs(x + 1) / 9) * cl(1.15 - Math.abs(j) / 5.5);
      if (f < 0.08 || y < od(x) - haut(x) + 0.6 || y > od(x) + bas(x) - 0.6) continue;
      const n = rnd(i * 7.3 + j * 3.1),
        p = EC[n > 0.8 ? 0 : n < 0.14 ? 1 : f > 0.5 ? 2 : 3];
      p.moveTo(x + 1.05 * Math.cos(PI * 0.62), y + 1.05 * Math.sin(PI * 0.62));
      p.arc(x, y, 1.05, PI * 0.62, PI * 1.38);
    }
  if (px > 1.5)
    ["rgba(190,246,255,.5)", "rgba(255,214,240,.45)", "rgba(255,255,255,.18)", "rgba(255,255,255,.08)"].forEach((e, i) => {
      c.strokeStyle = e;
      c.stroke(EC[i]);
    });
  /* l'ouïe */
  c.strokeStyle = al(omb, 0.5);
  c.lineWidth = 0.6;
  c.beginPath();
  c.arc(3.2, od(5) + 0.4, 3, -0.75, 0.95);
  c.stroke();
  /* la lumière d'en haut glisse sur le dos, et l'eau renvoie un peu de bleu sous le ventre */
  souple(c, L);
  g = c.createLinearGradient(0, -8, 0, 8);
  g.addColorStop(0, "rgba(255,255,255,.26)");
  g.addColorStop(0.36, "rgba(255,255,255,0)");
  g.addColorStop(0.72, "rgba(150,225,255,0)");
  g.addColorStop(1, "rgba(150,225,255,.24)");
  c.strokeStyle = g;
  for (const w of [2.6, 1.5, 0.8]) {
    c.lineWidth = w;
    c.stroke();
  }
  c.restore();
  /* la nageoire du côté, devant */
  nageoire(c, [3.4, od(3) + 1.2], [1.8, od(2) + 3], PI * 0.8, PI * 0.62, (u) => 5 - 1.4 * u, clair(col, 0.25), bout, ph * 1 + 1, { n: 4, w: 0.34 });
  /* les points de lumière */
  for (let i = 0; i < (E.points || 0); i++) {
    const x = 7.4 - i * 2.9,
      y = od(x) + bas(x) * 0.62;
    g = c.createRadialGradient(x, y, 0, x, y, 1.9);
    g.addColorStop(0, "rgba(255,255,240,1)");
    g.addColorStop(0.35, "rgba(200,255,244,.8)");
    g.addColorStop(1, "rgba(170,240,255,0)");
    c.fillStyle = g;
    rond(c, x, y, 1.9);
    c.fill();
  }
  /* l'œil : profond, avec un anneau clair et deux reflets */
  const [ex, e1, er] = E.oe,
    ey = e1 + od(ex);
  g = c.createRadialGradient(ex, ey, er * 0.7, ex, ey, er * 1.5);
  g.addColorStop(0, al(clair(col, 0.75), 0.85));
  g.addColorStop(1, al(clair(col, 0.5), 0));
  c.fillStyle = g;
  rond(c, ex, ey, er * 1.5);
  c.fill();
  g = c.createRadialGradient(ex + er * 0.2, ey + er * 0.35, er * 0.1, ex, ey, er);
  g.addColorStop(0, "#5a4fa8");
  g.addColorStop(0.55, "#1c1c4d");
  g.addColorStop(1, "#0f1136");
  c.fillStyle = g;
  rond(c, ex, ey, er);
  c.fill();
  c.fillStyle = "#ffffff";
  rond(c, ex + er * 0.28, ey - er * 0.36, er * 0.34);
  c.fill();
  c.fillStyle = "rgba(255,255,255,.6)";
  rond(c, ex - er * 0.36, ey + er * 0.36, er * 0.16);
  c.fill();
  c.strokeStyle = al(mix(omb, "#1b1450", 0.4), 0.6);
  c.lineWidth = 0.5;
  c.beginPath();
  c.moveTo(D[0][0] - 0.2, od(12) + 0.9);
  c.quadraticCurveTo(D[0][0] - 1.4, od(11) + 1.7, D[0][0] - 2.6, od(10) + 1.5);
  c.stroke();
}
/* les images de nage déjà peintes. Une nouvelle au plus par image affichée : en attendant, la plus proche */
const NAGE = new Map(),
  NN = 14;
let nageT = 0,
  nageN = 0;
/* la couleur d'un banc choisit son espèce : ceux de même couleur se ressemblent toujours */
const espece = (col) => {
  const v = rgb(col);
  return NOMS_E[Math.floor(rnd(Math.round(v[0] / 24) * 3 + Math.round(v[1] / 24) * 7 + Math.round(v[2] / 24) * 13) * NOMS_E.length)];
};
function poissonLaine(c, col, t) {
  const q = Math.sin(t * 9) * 2.4;
  c.beginPath();
  c.moveTo(-7, 0);
  c.quadraticCurveTo(-13, -2 + q * 0.4, -18, -7.5 + q);
  c.quadraticCurveTo(-14.6, q * 0.6, -18, 7.5 + q);
  c.quadraticCurveTo(-13, 2 + q * 0.4, -7, 0);
  c.closePath();
  P(c, fonce(col, 0.18), -7, 7, { nc: 1 });
  c.beginPath();
  c.moveTo(12, 0);
  c.bezierCurveTo(9, -9.6, -4, -9.6, -10, 0);
  c.bezierCurveTo(-4, 9.6, 9, 9.6, 12, 0);
  c.closePath();
  P(c, col, -8, 8, { nc: 1 });
  rond(c, 6.6, -1.7, 2);
  c.fillStyle = "#1b2a49";
  c.fill();
  rond(c, 7.2, -2.4, 0.7);
  c.fillStyle = "#fff";
  c.fill();
}
/* un poisson. a = où il regarde ; sp = son espèce, sinon sa couleur la choisit */
function poisson(c, x, y, s, col, a = 0, t = 0, sp = null) {
  c.save();
  c.translate(x, y);
  if (Math.cos(a) < 0) {
    c.scale(-1, 1);
    a = PI - a;
  }
  c.rotate(ang(a));
  c.scale(s, s);
  if (ST === "laine" || SOLIDE) {
    poissonLaine(c, col, t);
    c.restore();
    return;
  }
  sp = sp || espece(col);
  halo(c, 1, 0, 21, col, 0.42);
  const v = rgb(col),
    k0 =
      "#" +
      v
        .map((e) =>
          Math.min(255, Math.round(e / 12) * 12)
            .toString(16)
            .padStart(2, "0"),
        )
        .join(""),
    px = 1.32 ** Math.ceil(Math.log(Math.max(0.6, K * s)) / Math.log(1.32) - 0.05),
    ph = ((((t * 7.4) / TAU) % 1) + 1) % 1,
    i0 = Math.floor(ph * NN),
    base = sp + k0 + px.toFixed(2) + "|",
    now = performance.now();
  let im = NAGE.get(base + i0);
  if (!im) {
    if (now - nageT > 9) {
      nageT = now;
      nageN = 0;
    }
    if (nageN > 0 || APART) for (let i = 1; i < NN && !im; i++) im = NAGE.get(base + ((i0 + NN - i) % NN));
    if (!im && APART && APART.n-- <= 0) {
      APART.manque = 1;
      return void c.restore();
    }
    if (!im) {
      nageN++;
      im = toile(60 * px, 52 * px);
      const k = im.getContext("2d");
      k.scale(px, px);
      k.translate(39, 26);
      peintPoisson(k, sp, k0, (i0 / NN) * TAU, px);
      if (NAGE.size > 420) for (const e of [...NAGE.keys()].slice(0, 140)) NAGE.delete(e);
      NAGE.set(base + i0, im);
    }
  }
  c.drawImage(im, -39, -26, 60, 52);
  c.restore();
}

/* ---------- la peau des autres animaux ----------
   chair remplit la forme en cours : la lumière vient du dedans, l'ombre est violette, le bord n'a pas de trait.
   b = [x, y, largeur, hauteur] ; o.lx, o.ly = d'où vient la lumière ; o.g = combien de taches douces ; o.f = ce qu'on peint sur la peau,
   sans jamais dépasser ; o.a = transparence du bord */
let _moire = null;
const moire = () => {
  if (_moire) return _moire;
  _moire = toile(160, 160);
  const c = _moire.getContext("2d");
  for (let i = 0; i < 64; i++) {
    const x = rnd(i) * 160,
      y = rnd(i + 90) * 160,
      r = 5 + rnd(i + 40) ** 2 * 24,
      g = c.createRadialGradient(x, y, 0, x, y, r),
      q = i % 2 ? "255,255,255" : "58,34,140";
    g.addColorStop(0, `rgba(${q},.3)`);
    g.addColorStop(0.6, `rgba(${q},.14)`);
    g.addColorStop(1, `rgba(${q},0)`);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.fillStyle = "rgba(255,255,255,.4)";
  for (let i = 0; i < 90; i++) {
    rond(c, rnd(i + 300) * 160, rnd(i + 500) * 160, 0.5 + rnd(i + 700) * 0.9);
    c.fill();
  }
  return _moire;
};
/* un trait doux de plus en plus fin : une ombre sans contour */
const ombreD = (c, tr, w, col, a, n = 4) => {
  c.lineCap = c.lineJoin = "round";
  for (let i = 1; i <= n; i++) {
    tr();
    c.lineWidth = (w * i) / n;
    c.strokeStyle = al(col, a / n);
    c.stroke();
  }
};
function chair(c, col, b, o = {}) {
  const [x, y, w, h] = b;
  if (ST === "laine" || SOLIDE) {
    P(c, col, y, y + h, o.p || { b });
    if (o.f && !SOLIDE) {
      c.save();
      c.clip();
      o.f(c);
      c.restore();
    }
    return;
  }
  const e = teinter(col),
    omb = mix(e, DEC ? "#141a5c" : VIOLINE, o.om ?? 0.42),
    X = x + w * (o.lx ?? 0.42),
    Y = y + h * (o.ly ?? 0.42),
    R = Math.max(w, h) * 0.74,
    g = c.createRadialGradient(X, Y, 0, X, Y, R),
    m = o.ep || Math.min(w, h);
  g.addColorStop(0, clair(e, o.l ?? 0.38));
  g.addColorStop(0.42, clair(e, 0.06));
  g.addColorStop(1, omb);
  c.lineJoin = "round";
  c.lineWidth = Math.min(m * 0.05 + 0.6, 1.9);
  c.strokeStyle = al(clair(e, 0.25), 0.22);
  c.stroke();
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  /* la lumière de la surface glisse sur le dessus, le bleu de l'eau revient par-dessous */
  const r = c.createLinearGradient(0, y, 0, y + h);
  r.addColorStop(0, `rgba(255,255,255,${0.2 * (o.r ?? 1)})`);
  r.addColorStop(0.4, "rgba(255,255,255,0)");
  r.addColorStop(0.62, "rgba(60,40,170,0)");
  r.addColorStop(1, `rgba(60,40,170,${0.2 * (o.r ?? 1)})`);
  c.strokeStyle = r;
  for (const k of o.n || [0.3, 0.17, 0.07]) {
    c.lineWidth = m * k;
    c.stroke();
  }
  if (o.g !== 0) {
    const a = c.globalAlpha;
    c.globalAlpha = a * (o.g ?? 0.6);
    c.drawImage(moire(), x, y, w, h);
    c.globalAlpha = a;
  }
  if (o.f) o.f(c);
  c.restore();
}
/* un morceau de peau qui ne se déforme pas : peint une fois, à la finesse de l'écran, puis reposé à chaque image.
   cle = ce qui change son dessin (sa couleur est ajoutée ici) ; b = sa place ; f(c) = comment on le peint */
const PEAUX = new Map();
/* { n, manque } : on peint à l'écart, seulement pour préparer. Pas plus de n peaux neuves cette fois ; les autres attendent la fois d'après, et manque le dit */
let APART = null;
let pxPeaux = 0,
  peauT = 0 /* quand on a peint la dernière */,
  peauQ = 0; /* combien de points, dans cette image */
function peau(c, cle, col, b, f, mg = 3) {
  if (ST === "laine" || SOLIDE) return f(c);
  const m = c.getTransform(),
    e = Math.max(0.5, Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) /* il se retourne : sa finesse ne baisse pas */,
    n0 = Math.ceil(Math.log(e) / Math.log(1.18) - 0.02),
    k = cle + teinter(col) + (DEC ? "d" : "") + "|",
    w = b[2] + 2 * mg,
    h = b[3] + 2 * mg;
  let I = null;
  for (let n = n0; n < n0 + 4 && !I; n++) I = PEAUX.get(k + n);
  if (!I) {
    const now = performance.now();
    if (now - peauT > 9) peauQ = 0;
    /* la caméra s'approche : toutes voudraient se repeindre à la fois. Une par image ; les autres attendent, un rien moins fines */
    if (peauQ > 6e4) for (let n = n0 - 1; n > n0 - 4 && !I; n--) I = PEAUX.get(k + n);
    if (!I) peauT = now;
  }
  const ec = APART;
  if (!I && ec && ec.n-- <= 0) return void (ec.manque = 1);
  if (!I) {
    APART = null; /* une peau commencée se finit, avec celles qu'elle porte */
    const px = Math.min(1.18 ** n0, 1500 / Math.max(w, h));
    I = toile(Math.ceil(w * px), Math.ceil(h * px));
    const q = I.getContext("2d");
    q.scale(I.width / w, I.height / h);
    q.translate(mg - b[0], mg - b[1]);
    f(q);
    APART = ec;
    I.cle = k + n0;
    pxPeaux += I.width * I.height;
    peauQ += I.width * I.height;
    PEAUX.set(I.cle, I);
    /* on garde les plus récentes, sous 24 millions de points */
    for (const [a, v] of PEAUX) {
      if (pxPeaux < 24e6 || v === I) break;
      PEAUX.delete(a);
      pxPeaux -= v.width * v.height;
      v.width = 0;
    }
  } else if (Math.random() < 0.02) {
    PEAUX.delete(I.cle);
    PEAUX.set(I.cle, I);
  }
  c.drawImage(I, b[0] - mg, b[1] - mg, w, h);
}
/* un membre qui s'affine : L = ses points, w0 et w1 = sa largeur à l'attache et au bout ; il s'éclaircit vers le bout */
function membre(c, L, w0, w1, col, o = {}) {
  const e = teinter(col),
    n = L.length - 1,
    G = [],
    D = [];
  for (let i = 0; i <= n; i++) {
    const a = L[Math.max(0, i - 1)],
      b = L[Math.min(n, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      u = i / n,
      w = (lerp(w0, w1, u ** (o.p || 1)) * (o.bo ? 1 + o.bo * Math.sin(u * PI) : 1)) / 2,
      nx = (-(b[1] - a[1]) / l) * w,
      ny = ((b[0] - a[0]) / l) * w;
    G.push([L[i][0] + nx, L[i][1] + ny]);
    D.unshift([L[i][0] - nx, L[i][1] - ny]);
  }
  const f = L[n],
    g = c.createLinearGradient(L[0][0], L[0][1], f[0] + 0.01, f[1]);
  g.addColorStop(0, mix(e, VIOLINE, o.om ?? 0.26));
  g.addColorStop(0.5, e);
  g.addColorStop(1, clair(e, o.l ?? 0.34));
  c.beginPath();
  c.moveTo(...G[0]);
  for (let i = 1; i < n; i++) c.quadraticCurveTo(...G[i], (G[i][0] + G[i + 1][0]) / 2, (G[i][1] + G[i + 1][1]) / 2);
  c.lineTo(...G[n]);
  c.arc(f[0], f[1], w1 / 2, Math.atan2(G[n][1] - f[1], G[n][0] - f[0]), Math.atan2(D[0][1] - f[1], D[0][0] - f[0]), true);
  for (let i = 1; i < n; i++) c.quadraticCurveTo(...D[i], (D[i][0] + D[i + 1][0]) / 2, (D[i][1] + D[i + 1][1]) / 2);
  c.lineTo(...D[n]);
  c.closePath();
  c.fillStyle = g;
  c.fill();
}
/* des points le long d'une courbe à deux poignées */
const courbe = (x0, y0, x1, y1, x2, y2, x3, y3, n = 8) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n,
      v = 1 - u;
    return [
      v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3,
      v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3,
    ];
  });
/* un œil profond, peint une fois : du violet au fond, deux reflets, un anneau clair autour */
let _oeil = null;
function oeilF(c, x, y, r, k = 1) {
  if (!_oeil) {
    _oeil = toile(96, 96);
    const q = _oeil.getContext("2d");
    let g = q.createRadialGradient(48, 48, 26, 48, 48, 46);
    g.addColorStop(0, "rgba(255,255,255,.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    q.fillStyle = g;
    q.fillRect(0, 0, 96, 96);
    g = q.createRadialGradient(54, 60, 3, 48, 48, 32);
    g.addColorStop(0, "#6a5cc0");
    g.addColorStop(0.5, "#23225c");
    g.addColorStop(1, "#11133b");
    q.fillStyle = g;
    rond(q, 48, 48, 32);
    q.fill();
    q.fillStyle = "#fff";
    rond(q, 58, 36, 10.5);
    q.fill();
    q.fillStyle = "rgba(255,255,255,.6)";
    rond(q, 37, 60, 5);
    q.fill();
  }
  if (k > 0.5) return c.drawImage(_oeil, x - r * 1.5, y - r * 1.5, r * 3, r * 3);
  c.beginPath();
  c.arc(x, y - r * 0.4, r, 0.25, PI - 0.25);
  c.strokeStyle = "#1c1c4d";
  c.lineWidth = r * 0.46;
  c.lineCap = "round";
  c.stroke();
}
const mineF = (c, x, y, e, r, k, w, dy = 7) => {
  for (const s of [-1, 1]) oeilF(c, x + s * e, y, r, k);
  /* les joues, juste une chaleur */
  for (const s of [-1, 1]) halo(c, x + s * (e + r * 1.1), y + r * 1.5, r * 1.7, "#ff8fb0", 0.5);
  c.beginPath();
  c.arc(x, y + dy - w * 0.5, w, 0.5, PI - 0.5);
  c.strokeStyle = "rgba(40,24,92,.85)";
  c.lineWidth = w * 0.3;
  c.lineCap = "round";
  c.stroke();
};
/* ---------- les amis des ombres, dans leur nouvelle peau ---------- */
const FAUNE = {
  /* la pieuvre qui change de couleur : v = ce qu'on en voit. Posée sur sa couleur, elle n'a presque plus d'ombre ni de lumière */
  cameleon(c, col, v, t) {
    halo(c, 0, 2, 36, "#ffffff", 0.5 * v);
    const o = { om: 0.06 + 0.24 * v, l: 0.04 + 0.26 * v };
    for (const n of [0, 5, 1, 4, 2, 3]) {
      const u = (n - 2.5) / 2.5,
        e = u < 0 ? -1 : 1,
        w = Math.sin(t * 1.4 + n) * 1.8,
        L = courbe(u * 10, 5, u * 19, 15, u * 27 - e * 2 + w, 27 + (n % 2) * 5, u * 27 + e * 4 + w, 20 + (n % 2) * 5, 9);
      membre(c, L, 9, 2.6, col, { ...o, p: 0.9 });
      c.fillStyle = `rgba(255,255,255,${0.1 + 0.3 * v})`;
      for (const j of [4, 6, 8]) {
        rond(c, L[j][0], L[j][1], 1.5 - j * 0.1);
        c.fill();
      }
    }
    c.beginPath();
    c.moveTo(-14, 11);
    c.bezierCurveTo(-26, -27, 26, -27, 14, 11);
    c.bezierCurveTo(8, 15.4, -8, 15.4, -14, 11);
    c.closePath();
    chair(c, col, [-21, -19, 42, 33], {
      ...o,
      r: 0.1 + 0.9 * v,
      g: 0.25 + 0.4 * v,
      f(c) {
        c.fillStyle = `rgba(255,255,255,${0.1 + 0.1 * v})`;
        for (let n = 0; n < 7; n++) {
          rond(c, -9 + ((n * 7) % 19), -13 + ((n * 11) % 20), 1.5 + (n % 2) * 1.1);
          c.fill();
        }
      },
    });
  },
  crabe(c, k, t) {
    const col = "#ff8a6b";
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const w = Math.sin(t * 2.2 + i * 1.4 + s) * 1.2 * k,
          x = s * (11 + i * 1.2),
          y = 5 + i * 1.6;
        membre(
          c,
          courbe(x, y, s * (22 + i * 2.2), y - 5 + i * 1.6, s * (27 + i * 0.6), y + i * 1.2, s * (27 - i * 2.2) + w, 14 + i * 2.1),
          4.4,
          1.3,
          col,
          { om: 0.34, l: 0.2 },
        );
      }
    for (const s of [-1, 1]) {
      const a = Math.sin(t * 2 + s) * 2 * k,
        px = s * 25,
        py = -20 + a;
      membre(c, courbe(s * 13, -1, s * 24, 0, s * 29, -7, px, py + 5), 5.6, 4.4, col, { l: 0.1 });
      /* la pince : une paume ronde, un grand doigt et un petit, qui s'ouvrent */
      c.save();
      c.translate(px, py);
      c.scale(s, 1);
      c.rotate(-0.25);
      const o = 0.16 + 0.1 * Math.sin(t * 2.6 + s) * k;
      c.save();
      c.rotate(-o);
      peau(c, "pinceA", col, [-11, -17, 14, 20], (c) => {
        c.beginPath();
        c.moveTo(-5.5, 3);
        c.bezierCurveTo(-11, -4, -8.5, -14, 0.5, -16.5);
        c.bezierCurveTo(-3, -10.5, -1.5, -6, 2.4, -2);
        c.closePath();
        chair(c, col, [-11, -17, 14, 20], { g: 0.4, l: 0.45 });
      });
      c.restore();
      c.save();
      c.rotate(o);
      peau(c, "pinceB", col, [-2, -14, 12, 18], (c) => {
        c.beginPath();
        c.moveTo(1, 3);
        c.bezierCurveTo(8.5, 1.5, 9.6, -7, 5, -13.5);
        c.bezierCurveTo(4.6, -8, 2.6, -5, -1.4, -2.4);
        c.closePath();
        chair(c, col, [-2, -14, 12, 18], { g: 0.4, l: 0.45 });
      });
      c.restore();
      peau(c, "paume", col, [-7, -4, 13, 11], (c) => {
        ell(c, -0.6, 1.4, 6.2, 5.2);
        chair(c, col, [-7, -4, 13, 11], { g: 0.4 });
      });
      c.restore();
    }
    peau(c, "crabe", col, [-21, -14, 42, 30], (c) => {
      c.beginPath();
      c.moveTo(-20.5, -1);
      c.bezierCurveTo(-19, -12, -9, -14.5, 0, -13);
      c.bezierCurveTo(9, -14.5, 19, -12, 20.5, -1);
      c.bezierCurveTo(20, 9, 11, 15.5, 0, 15.5);
      c.bezierCurveTo(-11, 15.5, -20, 9, -20.5, -1);
      c.closePath();
      chair(c, col, [-21, -14, 42, 30], {
        g: 0.75,
        f(c) {
          c.fillStyle = "rgba(255,232,206,.5)";
          for (let i = 0; i < 13; i++) {
            rond(c, -16 + rnd(i) * 32, -11 + rnd(i + 20) * 6.5, 0.5 + rnd(i + 40) * 0.9);
            c.fill();
          }
        },
      });
    });
    mineF(c, 0, -2, 7, 3.2, k, 4, 8.6);
  },
  huitre(c, k, t) {
    const R = 25,
      th = 0.05 + 0.25 * k + Math.sin(t * 1.4) * 0.02 * k;
    c.save();
    c.translate(0, -1);
    bivalve(c, {
      R,
      th,
      m: 7,
      t,
      col: "#c9b0ee",
      bas: "#b79be0",
      int: "#f3c6e4",
      dedans(c) {
        halo(c, 0, R * 0.34, 20, "#ffffff", k);
        perle(c, 0, R * 0.32, 6.4, "#fff4e4", 0.4);
      },
    });
    const y = ptValve(0.5, 0.7, th)[1] * R;
    c.restore();
    mineF(c, 0, y + 5.4, 7.6, 3.1, k, 3.4, 7.4);
  },
  meduse(c, k, t) {
    meduse(c, 0, 4, 21, "#8fd0ff", t);
    mineF(c, 0, -3, 7, 3, k, 3.2, 6.4);
  },
  oursin(c, k, t) {
    const col = "#8a6be0";
    for (const [n, r0, l0, w, e, cl0] of [
      [19, 8, 30, 3.6, 0.09, mix(col, VIOLINE, 0.45)],
      [16, 8, 27, 3.8, 0, col],
    ]) {
      const g = c.createRadialGradient(0, 0, 12, 0, 0, 34);
      g.addColorStop(0, cl0);
      g.addColorStop(0.55, clair(cl0, 0.16));
      g.addColorStop(1, al("#f0dcff", 0.75));
      c.fillStyle = g;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + e + Math.sin(t * 1.3 + i * 1.7) * 0.05,
          l = l0 + (i % 3) * 3 + Math.sin(t * 2 + i) * 1.2,
          px = -Math.sin(a) * w * 0.5,
          py = Math.cos(a) * w * 0.5;
        c.moveTo(Math.cos(a) * r0 + px, Math.sin(a) * r0 + py);
        c.quadraticCurveTo(Math.cos(a + 0.02) * l * 0.7 + px * 0.5, Math.sin(a + 0.02) * l * 0.7 + py * 0.5, Math.cos(a) * l, Math.sin(a) * l);
        c.quadraticCurveTo(Math.cos(a - 0.02) * l * 0.7 - px * 0.5, Math.sin(a - 0.02) * l * 0.7 - py * 0.5, Math.cos(a) * r0 - px, Math.sin(a) * r0 - py);
      }
      c.fill();
    }
    peau(c, "oursin", "#9a7cf0", [-17, -17, 34, 34], (c) => {
      rond(c, 0, 0, 17);
      chair(c, "#9a7cf0", [-17, -17, 34, 34], {
        f(c) {
          /* des rangées de petits points, comme sur un vrai test d'oursin */
          c.fillStyle = "rgba(240,224,255,.42)";
          for (let i = 0; i < 10; i++)
            for (let j = 0; j < 3; j++) {
              const a = (i / 10) * TAU + 0.3;
              rond(c, Math.cos(a) * (9.5 + j * 2.8), Math.sin(a) * (9.5 + j * 2.8), 0.55 + j * 0.12);
              c.fill();
            }
        },
      });
    });
    mineF(c, 0, -2, 6.4, 3.1, k, 3.6, 7);
  },
  poulpe(c, k, t, col = "#ff9fc0") {
    const bras = (i, dev) => {
      const s = (i - 3.5) / 3.5,
        w = Math.sin(t * 1.6 + i * 1.3) * 3 * k,
        x = s * 27 + w,
        y = 24 + (i % 2) * 4 - Math.abs(s) * 3,
        e = s < 0 ? -1 : 1,
        L = courbe(s * 11, 4, s * 15 - w * 0.3, 16, x - e * 1, y + 5, x + e * 4.5, y - 1, 9);
      membre(c, L, dev ? 7.6 : 6.8, 2, dev ? col : mix(col, VIOLINE, 0.2), { p: 0.8 });
      if (!dev) return;
      c.fillStyle = "rgba(255,255,255,.42)";
      for (const j of [3, 5, 7]) {
        rond(c, L[j][0], L[j][1] + 0.4, 1.25 - j * 0.1);
        c.fill();
      }
    };
    for (const i of [0, 2, 5, 7]) bras(i, 0);
    for (const i of [1, 3, 4, 6]) bras(i, 1);
    peau(c, "poulpe", col, [-20, -22, 40, 34], (c) => {
      c.beginPath();
      c.moveTo(-14, 9);
      c.bezierCurveTo(-15, 3, -21, -2, -18.5, -11);
      c.bezierCurveTo(-15, -25, 15, -25, 18.5, -11);
      c.bezierCurveTo(21, -2, 15, 3, 14, 9);
      c.quadraticCurveTo(0, 14, -14, 9);
      c.closePath();
      chair(c, col, [-20, -22, 40, 34], {
        ly: 0.36,
        f(c) {
          c.fillStyle = "rgba(255,255,255,.2)";
          for (const [x, y, r] of [
            [-10, -14, 2.4],
            [-5, -17.4, 1.5],
            [11, -12, 1.8],
            [13.4, -7, 1.1],
          ]) {
            rond(c, x, y, r);
            c.fill();
          }
        },
      });
    });
    mineF(c, 0, -3, 6.8, 3.3, k, 3.6, 7.2);
  },
};

/* ---------- coquilles et étoiles de mer ---------- */
/* un coquillage à deux valves, vu un peu d'en haut. Sa charnière est au fond, en (0, 0) : la valve du haut pivote autour d'elle, son bord se
   lève en arc, et l'intérieur se découvre peu à peu. Une unité = R, la moitié de sa largeur. */
const VU = 0.34 /* de combien on le voit d'en haut */,
  VUS = Math.sin(VU),
  VUC = Math.cos(VU),
  VZ = 0.84;
/* un point du bombé d'une valve, au-dessus de la place (x, z). th = l'angle de la valve du haut ; sans th, c'est celle du bas */
function surValve(x, z, th) {
  const b = Math.sqrt(Math.max(0, 1 - x * x - ((z - VZ) / VZ) ** 2));
  let y = -0.66 * b,
    p = z;
  if (th !== undefined) {
    const h = 0.86 * b,
      s = Math.sin(th),
      k = Math.cos(th);
    y = z * s + h * k;
    p = z * k - h * s;
  }
  const w = 1 + 0.09 * (p - VZ);
  return [x * w, (p * VUS - y * VUC) * w];
}
/* de fermée (0) à grande ouverte (1) : elle se décolle lentement, puis elle va en s'adoucissant */
const angleValve = (k) => Math.pow(cl(k), 1.25);
/* u va d'un bout du bord à l'autre (0,5 = tout devant), r de la charnière au bord */
function ptValve(u, r, th) {
  const a = 0.52 + u * (TAU - 1.04);
  return surValve(-Math.sin(a) * r, lerp(0.05, VZ * (1 - Math.cos(a)), r), th);
}
/* o : R, th, col (dessus), bas (dessous), int (l'intérieur), m (côtes), t ; dedans(c) = ce qui vit dedans, coupé au bord ; perle(c) = posé devant ;
   sur(c) = sur le dos de la valve du haut, tant qu'on le voit ; soie, vk = la couleur de son manteau, et de combien on le voit */
function bivalve(c, o) {
  /* peindre ailleurs que sur l'écran, le temps d'une image gardée */
  const sur1 = (q, f) => {
    const c0 = c;
    c = q;
    try {
      f();
    } finally {
      c = c0;
    }
  };
  const { R, th, m = 9, t = 0 } = o,
    gros = R > 60,
    NB = m * (gros ? 6 : 4),
    fin = !SOLIDE && ST !== "laine",
    pt = (u, r, h) => {
      const p = ptValve(u, r, h);
      return [p[0] * R, p[1] * R];
    },
    /* le bord, festonné : une petite vague par côte */
    bord = (h, u0, u1, un) => {
      const n = Math.ceil(NB * Math.abs(u1 - u0));
      for (let i = 0; i <= n; i++) {
        const u = lerp(u0, u1, i / n);
        c[un && !i ? "moveTo" : "lineTo"](...pt(u, 1 + 0.075 * Math.pow(Math.abs(Math.sin(u * m * PI)), 0.8), h));
      }
    },
    U0 = 0.2,
    /* ce qui dépasse le plus d'une valve, de gauche à droite */
    crete = (h) => {
      const s = h === undefined ? 1 : -1,
        n = gros ? 28 : 18,
        L = [];
      for (let i = 0; i <= n; i++) {
        const x = -Math.cos((i / n) * PI),
          e = Math.sqrt(Math.max(0, 1 - x * x)) * VZ;
        let b = null;
        for (let j = 0; j <= 12; j++) {
          const p = surValve(x, VZ + e * (j / 6 - 1), h);
          if (!b || p[1] * s > b[1] * s) b = p;
        }
        L.push([b[0] * R, b[1] * R]);
      }
      return L;
    },
    /* le dos d'une valve : son bombé, ses côtes, ses anneaux */
    dos = (h, col) => {
      const L = crete(h),
        s = h === undefined ? 1 : -1;
      let y0 = pt(0.5, 1.07, h)[1],
        y1 = y0;
      for (const p of L) ((y0 = Math.min(y0, p[1])), (y1 = Math.max(y1, p[1])));
      const x0 = -R * 1.08;
      c.beginPath();
      L.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0], p[1]));
      bord(h, 1 - U0, U0);
      c.closePath();
      if (!fin) return P(c, col, y0, y1, { b: [x0, y0, -2 * x0, y1 - y0] });
      chair(c, col, [x0, y0, -2 * x0, Math.max(R * 0.3, y1 - y0)], {
        ly: h === undefined ? 0.1 : 0.36,
        g: 0.5,
        ep: R * 1.3,
        f(c) {
          /* chaque côte ne se voit que de la crête jusqu'au bord */
          const cr = (u) => {
              let b = 0,
                rb = 1;
              for (let j = 2; j <= 10; j++) {
                const y = ptValve(u, j / 10, h)[1] * s;
                if (j === 2 || y > b) ((b = y), (rb = j / 10));
              }
              return rb;
            },
            rai = (d) => {
              c.beginPath();
              for (let i = d; i <= m; i++) {
                const u = i / m;
                if (u < 0.12 || u > 0.88) continue;
                const r0 = Math.max(0.16, cr(u) - 0.08);
                for (let j = 0; j <= 6; j++) c[j ? "lineTo" : "moveTo"](...pt(u, lerp(r0, 1.06, j / 6), h));
              }
              c.stroke();
            };
          c.lineCap = c.lineJoin = "round";
          c.lineWidth = R * 0.09;
          c.strokeStyle = "rgba(255,255,255,.2)";
          rai(0.5);
          c.lineWidth = R * 0.05;
          c.strokeStyle = "rgba(96,34,110,.24)";
          rai(0);
          c.lineWidth = R * 0.028;
          c.strokeStyle = "rgba(255,255,255,.22)";
          c.beginPath();
          for (const r of gros ? [0.66, 0.8, 0.92] : [0.8])
            for (let i = 0; i <= 20; i++) c[i ? "lineTo" : "moveTo"](...pt(lerp(0.18, 0.82, i / 20), r, h));
          c.stroke();
          const n = c.createLinearGradient(x0, y0, -x0, y1);
          n.addColorStop(0, "rgba(190,240,255,.32)");
          n.addColorStop(0.5, "rgba(255,255,255,0)");
          n.addColorStop(1, "rgba(255,226,180,.28)");
          c.fillStyle = n;
          c.fillRect(x0 - 9, y0 - 9, -2 * x0 + 18, y1 - y0 + 18);
        },
      });
    },
    /* le bord de son manteau : un ruban de soie qui ondule juste en dedans */
    soie = (h) => {
      if (!o.soie || !fin || o.vk < 0.02) return;
      const n = 34,
        L = [];
      for (let i = 0; i <= n; i++) {
        const w = 0.15 + 0.045 * Math.sin(i * 1.15 + t * 2.1) + 0.03 * Math.sin(i * 0.5 - t * 1.4);
        L.push(pt(lerp(0.08, 0.92, i / n), 1 - w * Math.min(1, Math.sin((i / n) * PI) * 2), h));
      }
      c.save();
      c.globalAlpha *= o.vk;
      c.beginPath();
      c.moveTo(...L[0]);
      for (let i = 1; i < n; i++) c.quadraticCurveTo(...L[i], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2);
      bord(h, 0.92, 0.08);
      c.closePath();
      c.fillStyle = al(o.soie, 0.62);
      c.fill();
      c.lineWidth = R * 0.018;
      c.strokeStyle = "rgba(255,255,255,.5)";
      c.stroke();
      c.restore();
    },
    /* l'intérieur d'une valve : de la nacre, sombre au fond, claire au bord */
    creux = (h, col, so = 0) => {
      const b = pt(0.5, 1, h);
      c.beginPath();
      bord(h, 0, 1, 1);
      c.closePath();
      if (!fin) {
        c.fillStyle = SOLIDE ? "#456" : teinter(mix(col, "#5a2a70", 0.3));
        return c.fill();
      }
      const e = mix(teinter(col), "#3a1450", so),
        n = c.createRadialGradient(0, 0, 0, 0, 0, Math.max(Math.abs(b[1]) * 1.06, R * 1.02));
      n.addColorStop(0, mix(e, "#3a1450", 0.72));
      n.addColorStop(0.4, mix(e, "#6a2f80", 0.36));
      n.addColorStop(0.82, clair(e, 0.12));
      n.addColorStop(1, clair(e, 0.42));
      c.fillStyle = n;
      c.fill();
      c.save();
      c.clip();
      const rai = (d) => {
        c.beginPath();
        for (let i = d; i <= m; i++) {
          c.moveTo(...pt(i / m, 0.3, h));
          c.quadraticCurveTo(...pt(i / m, 0.66, h), ...pt(i / m, 1.05, h));
        }
        c.stroke();
      };
      c.lineCap = "round";
      c.lineWidth = R * 0.1;
      c.strokeStyle = "rgba(255,255,255,.13)";
      rai(0.5);
      c.lineWidth = R * 0.05;
      c.strokeStyle = "rgba(96,34,110,.15)";
      rai(0);
      c.restore();
      /* l'épaisseur de la coquille : un bord clair */
      c.lineJoin = c.lineCap = "round";
      c.lineWidth = Math.max(1.6, R * 0.045);
      c.strokeStyle = clair(teinter(col), 0.62);
      c.beginPath();
      bord(h, 0, 1, 1);
      c.stroke();
    },
    ouvert = th > VU;
  /* la charnière, tout au fond */
  c.beginPath();
  c.moveTo(...pt(0, 1, th));
  c.lineTo(...pt(1, 1, th));
  c.lineTo(...pt(1, 1));
  c.lineTo(...pt(0, 1));
  c.closePath();
  c.fillStyle = SOLIDE ? "#456" : teinter(mix(o.bas, "#3a1450", 0.55));
  c.fill();
  c.lineJoin = "round";
  c.lineWidth = R * 0.1;
  c.strokeStyle = c.fillStyle;
  c.stroke();
  /* grande ouverte, la valve du haut est derrière ce qui vit dedans ; à peine ouverte, elle passe devant. Ce qui ne bouge pas n'est peint
     qu'une fois : la valve du bas, et celle du haut quand elle est tout au bout de sa course */
  const cle = "|" + m + "|" + Math.round(R * 4) + "|" + teinter(o.int) + "|",
    dansH = (h, f) => {
      c.save();
      c.beginPath();
      bord(h, 0, 1, 1);
      c.closePath();
      c.clip();
      f();
      c.restore();
    };
  if (ouvert) {
    const f = () => {
      if (th < 1.5) dos(th, o.col);
      creux(th, o.int);
    };
    if (th > 1.55) peau(c, "valveh" + cle + th.toFixed(2), o.col, [-R * 1.12, -R * 1.72, R * 2.24, R * 1.8], (q) => sur1(q, f));
    else f();
    if (th > 1.45) soie(th);
    else dansH(th, () => soie(th));
  }
  const so = Math.round(5 * (1 - cl(th / 0.8))) / 5;
  peau(c, "valveb" + cle + so, o.bas, [-R * 1.12, -R * 0.12, R * 2.24, R * 1.2], (q) =>
    sur1(q, () => {
      dos(undefined, o.bas);
      creux(undefined, o.int, 0.55 * so);
    }),
  );
  if (o.vk > 0.02) dansH(undefined, () => soie());
  if (o.dedans && fin) {
    c.save();
    c.beginPath();
    bord(th, 0, 1, 1);
    bord(undefined, 1, 0);
    c.closePath();
    c.clip();
    o.dedans(c);
    c.restore();
  }
  if (o.perle) o.perle(c);
  if (!ouvert) {
    dos(th, o.col);
    /* la tranche du bord, claire */
    if (fin) {
      c.beginPath();
      bord(th, U0, 1 - U0, 1);
      c.lineJoin = c.lineCap = "round";
      c.lineWidth = Math.max(1.4, R * 0.035);
      c.strokeStyle = clair(teinter(o.col), 0.42);
      c.stroke();
    }
    if (o.sur && !SOLIDE) o.sur(c);
  }
}
function coquilleF(c, r, col) {
  const e = teinter(col),
    g = c.createRadialGradient(0, r * 0.6, r * 0.1, 0, r * 0.45, r * 1.6);
  g.addColorStop(0, mix(e, DEC ? "#141a5c" : "#8a4aa8", 0.36));
  g.addColorStop(0.5, e);
  g.addColorStop(1, clair(e, 0.5));
  c.lineJoin = "round";
  c.lineWidth = r * 0.09;
  c.strokeStyle = al(clair(e, 0.4), 0.26);
  c.stroke();
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  /* des côtes en éventail, douces, puis les anneaux de sa croissance */
  c.lineCap = "round";
  for (const [d, a, col2, w] of [
    [0, 0.34, "255,255,255", 0.13],
    [0.5, 0.2, "70,34,130", 0.08],
  ]) {
    c.lineWidth = r * w;
    c.strokeStyle = `rgba(${col2},${a})`;
    c.beginPath();
    for (let i = d; i <= 6; i++) {
      const k = -PI + 0.24 + (i / 6) * (PI - 0.48);
      c.moveTo(0, r * 0.62);
      c.quadraticCurveTo(Math.cos(k) * r * 0.42, r * 0.2 + Math.sin(k) * r * 0.5, Math.cos(k) * r, Math.sin(k) * r * 0.95);
    }
    c.stroke();
  }
  c.lineWidth = r * 0.05;
  c.strokeStyle = "rgba(255,255,255,.2)";
  c.beginPath();
  for (const k of [0.75, 1.05, 1.32]) {
    c.moveTo(Math.cos(-PI + 0.2) * r * k, r * 0.62 + Math.sin(-PI + 0.2) * r * k);
    c.arc(0, r * 0.62, r * k, -PI + 0.2, -0.2);
  }
  c.stroke();
  /* un peu de nacre */
  const n = c.createLinearGradient(-r, -r, r, r * 0.7);
  n.addColorStop(0, "rgba(190,246,255,.34)");
  n.addColorStop(0.45, "rgba(255,255,255,0)");
  n.addColorStop(1, "rgba(255,190,232,.3)");
  c.fillStyle = n;
  c.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.2);
  c.restore();
}
function etoileMerF(c, x, y, r, col, rot) {
  const a0 = Math.round(rot * 40) / 40;
  c.save();
  c.translate(x, y);
  c.scale(r / 14, r / 14);
  peau(c, "etoile" + a0, col, [-15.5, -15.5, 31, 31], (c) => etoileNue(c, 0, 0, 14, col, a0), 1);
  c.restore();
}
function etoileNue(c, x, y, r, col, rot) {
  const L = [];
  for (let i = 0; i < 10; i++) {
    const a = rot - PI / 2 + (i / 10) * TAU,
      k = i % 2 ? r * 0.5 : r * (1.06 + 0.07 * Math.sin(i * 2.3 + x));
    if (i % 2) L.push([x + Math.cos(a) * k, y + Math.sin(a) * k]);
    else
      for (const d of [-0.13, 0.13])
        L.push([x + Math.cos(a + d + (i % 4 ? 0.05 : -0.04)) * k * 1.06, y + Math.sin(a + d + (i % 4 ? 0.05 : -0.04)) * k * 1.06]);
  }
  souple(c, L);
  chair(c, col, [x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2], {
    lx: 0.5,
    ly: 0.48,
    f(c) {
      c.fillStyle = al(clair(teinter(col), 0.7), 0.75);
      c.beginPath();
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5; j++) {
          const a = rot - PI / 2 + (i * TAU) / 5,
            k = r * (0.12 + j * 0.2),
            s = j % 2 ? 0.055 * (j < 4 ? 1 : 0.6) * r : 0,
            q = r * (0.07 - j * 0.009);
          for (const d of s ? [-s * 1.6, s * 1.6] : [0]) {
            const X = x + Math.cos(a) * k - Math.sin(a) * d,
              Y = y + Math.sin(a) * k + Math.cos(a) * d;
            c.moveTo(X + q, Y);
            c.arc(X, Y, q, 0, TAU);
          }
        }
      c.fill();
    },
  });
}
/* ---------- la méduse : une cloche de lumière, des bras de dentelle, des filaments qui se perdent dans l'eau ---------- */
function meduseF(c, x, y, r, col, t) {
  const p = Math.sin(t * 1.4),
    w = r * (1 + p * 0.07),
    h = r * (0.86 - p * 0.07);
  halo(c, x, y - h * 0.2, r * 2.2, col, 0.55);
  c.lineCap = "round";
  let g = c.createLinearGradient(0, y, 0, y + r * 1.75);
  g.addColorStop(0, al(clair(col, 0.45), 0.72));
  g.addColorStop(0.55, al(clair(col, 0.3), 0.4));
  g.addColorStop(1, al(clair(col, 0.2), 0.03));
  c.strokeStyle = g;
  const fil = (k, l, d) => {
    const x0 = x + k * w * 0.72,
      on = (j) => Math.sin(t * 1.4 - j * 0.9 + d) * r * 0.045 * (j + 1),
      dy = (r * l) / 5;
    c.moveTo(x0, y - r * 0.06);
    let X = x0,
      Y = y + dy * 0.4;
    for (let j = 1; j <= 5; j++) {
      const X1 = x0 * 1 + (x - x0) * 0.04 * j + on(j),
        Y1 = y + j * dy;
      c.quadraticCurveTo(X, Y, (X + X1) / 2, (Y + Y1) / 2);
      X = X1;
      Y = Y1;
    }
    c.lineTo(X, Y);
  };
  c.lineWidth = r * 0.045;
  c.beginPath();
  for (let i = 0; i < 7; i++) fil((i - 3) / 3, 1.72 - Math.abs(i - 3) * 0.13, i);
  c.stroke();
  c.lineWidth = r * 0.17;
  c.globalAlpha *= 0.62;
  c.beginPath();
  for (const k of [-0.36, 0.02, 0.4]) fil(k, 1.16, k * 7 + 2);
  c.stroke();
  c.globalAlpha /= 0.62;
  c.beginPath();
  c.moveTo(x - w, y);
  c.bezierCurveTo(x - w * 1.02, y - h * 1.34, x + w * 1.02, y - h * 1.34, x + w, y);
  for (let i = 5; i >= 0; i--) {
    const x1 = x - w + ((i + 0.5) / 6) * 2 * w,
      x2 = x - w + (i / 6) * 2 * w;
    c.quadraticCurveTo(x1, y + r * 0.17, x2, y);
  }
  c.closePath();
  g = c.createRadialGradient(x, y - h * 0.18, r * 0.08, x, y - h * 0.3, r * 1.12);
  g.addColorStop(0, al(clair(col, 0.82), 0.95));
  g.addColorStop(0.42, al(clair(col, 0.26), 0.68));
  g.addColorStop(0.78, al(col, 0.62));
  g.addColorStop(1, al(clair(col, 0.62), 0.86));
  c.fillStyle = g;
  c.fill();
  /* les nervures de la cloche */
  c.lineWidth = r * 0.035;
  c.strokeStyle = "rgba(255,255,255,.24)";
  c.beginPath();
  for (const k of [-0.62, -0.22, 0.22, 0.62]) {
    c.moveTo(x + k * w * 0.3, y - h * 0.9);
    c.quadraticCurveTo(x + k * w * 1.08, y - h * 0.62, x + k * w * 1.05, y - r * 0.02);
  }
  c.stroke();
  halo(c, x - w * 0.34, y - h * 0.62, r * 0.42, "#ffffff", 0.6);
}
/* ---------- la raie, la baleine, le phoque, la murène ---------- */
function raieF(c, t, col) {
  const q = Math.sin(t * 2.6),
    h = Math.sin(t * 2.6 - 0.9);
  membre(c, courbe(-40, 1, -74, 4 + h * 6, -96, -4 - q * 8, -126, 5 + q * 10, 12), 7, 0.9, col, { om: 0.2, l: 0.5, p: 0.6 });
  /* l'aile de l'autre côté */
  c.beginPath();
  c.moveTo(50, -2);
  c.quadraticCurveTo(24, -13, 6, -16);
  c.quadraticCurveTo(-8, -34 - q * 26, -38, -51 - q * 34);
  c.quadraticCurveTo(-31, -20 - q * 8, -46, 0);
  c.quadraticCurveTo(-20, 12, 50, -2);
  c.closePath();
  chair(c, fonce(col, 0.14), [-46, -54 - Math.max(0, q) * 30, 96, 64 + Math.max(0, q) * 30], { lx: 0.7, ly: 0.8, g: 0, n: [0.14] });
  /* les petites cornes du museau */
  membre(c, courbe(50, 0, 58, -1, 63, 1, 67, 5 + q), 5, 1.4, col, { l: 0.3 });
  /* le dos et l'aile de ce côté-ci */
  c.beginPath();
  c.moveTo(59, 2);
  c.bezierCurveTo(42, -12, 8, -16, -14, -11);
  c.quadraticCurveTo(-34, -7, -50, 1);
  c.quadraticCurveTo(-28, 9, -15, 14);
  c.quadraticCurveTo(-12, 35 + h * 24, -46, 57 + h * 32);
  c.quadraticCurveTo(12, 41 + h * 14, 31, 14);
  c.quadraticCurveTo(49, 11, 59, 2);
  c.closePath();
  const B = 70 + Math.max(0, h) * 32;
  chair(c, col, [-50, -15, 110, B], {
    lx: 0.62,
    ly: 0.2,
    g: 0,
    n: [0.2],
    f(c) {
      /* le bout de l'aile laisse passer la lumière */
      const g = c.createLinearGradient(8, 16, -34, 52 + h * 26);
      g.addColorStop(0, "rgba(190,240,255,0)");
      g.addColorStop(1, "rgba(200,240,255,.55)");
      c.fillStyle = g;
      c.fillRect(-60, 8, 120, 100);
      c.lineWidth = 0.9;
      c.strokeStyle = "rgba(255,255,255,.17)";
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        c.moveTo(22 - i * 5, 8);
        c.quadraticCurveTo(8 - i * 5, 26 + h * 10, -14 - i * 5, 44 + h * 24 - i * 1.5);
      }
      c.stroke();
      c.lineWidth = 1.5;
      c.strokeStyle = "rgba(60,40,150,.35)";
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        c.moveTo(20 - i * 5, 2.6);
        c.quadraticCurveTo(17.4 - i * 5, 5.6, 18.6 - i * 5, 9);
      }
      c.stroke();
    },
  });
  /* des points de lumière sur le dos */
  for (let i = 0; i < 6; i++) halo(c, 26 - i * 8.6, -6.4 + Math.sin(i * 1.9) * 1.8 + i * 0.7, 4.4, "#dff6ff", 0.62);
  oeilF(c, 43, -2.4, 3.4);
}
function baleineF(c, t, eveil, col, chant) {
  /* de loin, moins de poses : on ne distingue pas un demi-point */
  const m = c.getTransform(),
    pq = cl(Math.round(1.6 / Math.hypot(m.a, m.b)) / 2, 0.5, 2),
    q = Math.round((Math.sin(t * 0.9) * 7) / pq) * pq;
  peau(c, "queue" + q, col, [104, -58, 98, 84], (c) => {
    c.beginPath();
    c.moveTo(104, -14);
    c.bezierCurveTo(130, -12 + q * 0.6, 144, -22 + q, 149, -47 + q);
    c.bezierCurveTo(163, -42 + q, 167, -30 + q, 164, -20 + q);
    c.bezierCurveTo(176, -28 + q, 190, -27 + q, 201, -17 + q);
    c.bezierCurveTo(182, 3 + q, 150, 12 + q * 0.6, 104, 18);
    c.closePath();
    chair(c, col, [104, -46 + q, 98, 66], { lx: 0.1, ly: 0.6, g: 0.5 });
  });
  peau(c, "baleine", col, [-126, -62, 264, 118], (c) => {
    c.beginPath();
    c.moveTo(-124, 6);
    c.bezierCurveTo(-128, -52, -60, -66, 0, -58);
    c.bezierCurveTo(56, -52, 96, -26, 134, -8);
    c.bezierCurveTo(140, -3, 140, 3, 132, 8);
    c.bezierCurveTo(100, 36, 30, 56, -44, 52);
    c.bezierCurveTo(-94, 48, -122, 36, -124, 6);
    c.closePath();
    chair(c, col, [-126, -62, 262, 116], {
      lx: 0.3,
      ly: 0.3,
      g: 0.5,
      f(c) {
        /* le ventre : une clarté qui monte, sans bord, et des plis fins comme sur un vrai rorqual */
        const v = c.createLinearGradient(-20, 12, -34, 56);
        v.addColorStop(0, "rgba(232,244,255,0)");
        v.addColorStop(0.5, "rgba(232,244,255,.34)");
        v.addColorStop(1, "rgba(232,244,255,.6)");
        c.fillStyle = v;
        c.fillRect(-130, 4, 270, 60);
        for (const [d, s, w] of [
          [0, "rgba(58,40,150,.2)", 1.7],
          [1.6, "rgba(255,255,255,.26)", 1],
        ]) {
          c.strokeStyle = s;
          c.lineWidth = w;
          c.beginPath();
          for (let i = 0; i < 9; i++) {
            c.moveTo(-121 + i * 2.6, 20 + i * 4.2 + d);
            c.bezierCurveTo(-80 + i * 3, 29 + i * 4.4 + d, -30 + i * 2, 31 + i * 3.6 + d, 26 - i * 5, 27 + i * 2.6 + d);
          }
          c.stroke();
        }
      },
    });
  });
  for (let i = 0; i < 9; i++) {
    const x1 = -40 + i * 17,
      y1 = -36 + Math.sin(i * 1.7) * 10 + i * 2.4,
      l = cl(chant * 9 - i);
    halo(c, x1, y1, 7 + eveil * 3, "#9fe8ff", 0.6 + eveil * 0.4);
    if (l > 0) lueur(c, x1, y1, 4.6 * l, "#ffe39a", l);
  }
  peau(c, "aileron" + q, col, [-36, 20, 52, 68], (c) => {
    c.beginPath();
    c.moveTo(-34, 24);
    c.bezierCurveTo(-34, 46, -20, 68 + q * 0.6, 9, 78 + q);
    c.bezierCurveTo(16, 58 + q * 0.4, 10, 38, 2, 26);
    c.quadraticCurveTo(-16, 20, -34, 24);
    c.closePath();
    chair(c, col, [-36, 20, 52, 60], { ly: 0.15, g: 0.6, om: 0.5 });
  });
  c.lineCap = "round";
  if (eveil > 0.5) oeilF(c, -84, -5, 8.4);
  else {
    c.strokeStyle = "rgba(24,22,78,.85)";
    c.lineWidth = 2.8;
    c.beginPath();
    c.arc(-84, -9, 7, 0.3, PI - 0.3);
    c.stroke();
  }
  halo(c, -78, 12, 15, "#ff9fc0", 0.34);
  c.strokeStyle = "rgba(24,22,78,.7)";
  c.lineWidth = 2.6;
  c.beginPath();
  c.moveTo(-122, 14);
  c.quadraticCurveTo(-100, 24 + eveil * 5, -74, 16 - eveil * 4);
  c.stroke();
}
function phoqueF(c) {
  const col = "#86a2d6";
  peau(c, "phoque", col, [-84, -90, 288, 208], (c) => phoqueNu(c, col));
}
function phoqueNu(c, col) {
  c.beginPath();
  c.moveTo(104, 66);
  c.bezierCurveTo(138, 60, 164, 44, 177, 21);
  c.bezierCurveTo(191, 38, 188, 57, 176, 68);
  c.bezierCurveTo(193, 71, 201, 84, 201, 99);
  c.bezierCurveTo(172, 101, 138, 101, 104, 99);
  c.closePath();
  chair(c, col, [104, 21, 98, 80], { lx: 0.1, ly: 0.7, om: 0.5 });
  c.beginPath();
  c.moveTo(-70, -58);
  c.bezierCurveTo(-62, -84, -22, -92, 0, -70);
  c.bezierCurveTo(26, -42, 30, -20, 62, 6);
  c.bezierCurveTo(104, 34, 132, 58, 128, 84);
  c.bezierCurveTo(124, 104, 60, 106, 0, 104);
  c.bezierCurveTo(-40, 104, -58, 84, -52, 52);
  c.bezierCurveTo(-46, 18, -40, -4, -46, -22);
  c.bezierCurveTo(-66, -30, -78, -42, -70, -58);
  c.closePath();
  chair(c, col, [-72, -86, 202, 192], {
    lx: 0.36,
    ly: 0.36,
    g: 0.38,
    f(c) {
      halo(c, -14, 46, 74, "#f4f8ff", 0.62);
      halo(c, -30, 8, 40, "#f4f8ff", 0.4);
      /* des taches de fourrure sur le dos, et des poils très fins */
      c.fillStyle = "rgba(66,58,150,.22)";
      for (let i = 0; i < 26; i++) {
        const u = rnd(i + 3),
          x = lerp(-10, 122, u) + rnd(i + 60) * 10,
          y = lerp(-58, 66, u ** 0.9) + rnd(i + 30) * 26 - 4;
        ell(c, x, y, 1.6 + rnd(i + 9) * 3.4, 1.2 + rnd(i + 14) * 2, 0.7);
        c.fill();
      }
      c.strokeStyle = "rgba(255,255,255,.15)";
      c.lineWidth = 0.9;
      c.beginPath();
      for (let i = 0; i < 46; i++) {
        const x = -58 + rnd(i) * 180,
          y = -76 + rnd(i + 70) * 172;
        c.moveTo(x, y);
        c.quadraticCurveTo(x + 4, y + 3, x + 7, y + 8);
      }
      c.stroke();
    },
  });
  c.beginPath();
  c.moveTo(10, 38);
  c.bezierCurveTo(38, 54, 36, 92, 2, 113);
  c.bezierCurveTo(-18, 117, -22, 102, -10, 88);
  c.bezierCurveTo(4, 72, -2, 54, 10, 38);
  c.closePath();
  chair(c, col, [-20, 38, 56, 78], { ly: 0.2, om: 0.52 });
  ell(c, -61, -51, 19, 13.5, -0.35);
  chair(c, "#b4c8ee", [-81, -66, 40, 30], { l: 0.6, g: 0.3 });
  ell(c, -76, -61, 7, 5.2, -0.4);
  c.fillStyle = "#23225c";
  c.fill();
  halo(c, -78, -63.6, 3.6, "#ffffff", 0.9);
  c.lineCap = "round";
  c.lineWidth = 1.2;
  c.strokeStyle = "rgba(255,255,255,.6)";
  c.beginPath();
  for (const k of [-7, -2, 3, 8]) {
    c.moveTo(-55, -48 + k * 0.6);
    c.quadraticCurveTo(-36, -46 + k, -20 + Math.abs(k), -38 + k * 1.9);
  }
  c.stroke();
  halo(c, -40, -46, 13, "#ff9fc0", 0.45);
  c.lineWidth = 3.4;
  c.strokeStyle = "rgba(24,22,78,.88)";
  c.beginPath();
  c.arc(-34, -62, 8, PI * 1.1, PI * 1.9);
  c.stroke();
}
/* la peau de la murène : des taches de panthère, plus serrées vers le dos ; le chemin de son corps est déjà tracé */
function murenePeau(c, col, b) {
  chair(c, col, b, {
    lx: 0.24,
    ly: 0.34,
    g: 0.7,
    f(c) {
      for (const [a, k] of [
        ["rgba(52,74,60,.28)", 1],
        ["rgba(236,255,196,.3)", 0.55],
      ]) {
        c.fillStyle = a;
        for (let i = 0; i < 44; i++) {
          const u = rnd(i + 5),
            x = lerp(b[0] + b[2] * 0.18, b[0] + b[2], u),
            y = lerp(b[1] + b[3] * 0.08, b[1] + b[3] * 0.92, rnd(i + 33) ** 1.25);
          ell(c, x, y, (2.2 + rnd(i + 8) * 4.6) * k, (1.8 + rnd(i + 17) * 3.2) * k, rnd(i) * 3);
          c.fill();
        }
      }
    },
  });
}

/* une ancre, l'anneau en haut, la pointe en (0, 0). k = de 0, du vieux fer couvert de mousse, à 1, une bouée légère et chaude */
function ancreF(c, k = 0) {
  const kk = Math.round(k * 8) / 8,
    col = mix("#6b7896", "#ff9f7c", kk),
    w = lerp(15, 26, kk),
    trace = (c) => {
      c.beginPath();
      c.moveTo(0, -80);
      c.lineTo(0, -2);
      c.moveTo(-26, -58);
      c.lineTo(26, -58);
      c.moveTo(-44, -28);
      c.quadraticCurveTo(-40, 4, 0, 4);
      c.quadraticCurveTo(40, 4, 44, -28);
    };
  if (kk > 0.05) halo(c, 0, -36, 130, "#ffd8a8", 0.55 * kk);
  peau(
    c,
    "ancre" + kk,
    col,
    [-70, -118, 140, 142],
    (c) => {
      const e = teinter(col);
      c.lineCap = c.lineJoin = "round";
      rond(c, 0, -92 - 10 * kk, 11 + kk * 2);
      for (const [l, q] of [
        [9 + 3 * kk, fonce(e, 0.35)],
        [6 + 3 * kk, mix(e, teinter("#ffe09a"), 0.35 + 0.65 * kk)],
      ]) {
        c.lineWidth = l;
        c.strokeStyle = q;
        c.stroke();
      }
      /* ses deux pointes */
      if (kk < 1)
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(s * 60, -24);
          c.lineTo(s * 43, -52);
          c.lineTo(s * 29, -24);
          c.closePath();
          c.globalAlpha = 1 - kk;
          c.fillStyle = fonce(e, 0.12);
          c.fill();
          c.lineWidth = 5;
          c.strokeStyle = c.fillStyle;
          c.stroke();
          c.globalAlpha = 1;
        }
      /* le corps : une ombre, sa couleur, puis la lumière du dessus */
      for (const [l, q, dx, dy] of [
        [w + 3, mix(e, VIOLINE, 0.55), 0, 0],
        [w, e, 0, 0],
        [w * 0.56, clair(e, 0.16), -w * 0.1, -w * 0.12],
        [w * 0.2, al("#ffffff", 0.34 + 0.3 * kk), -w * 0.2, -w * 0.24],
      ]) {
        c.save();
        c.translate(dx, dy);
        trace(c);
        c.lineWidth = l;
        c.strokeStyle = q;
        c.stroke();
        c.restore();
      }
      if (kk < 0.6) {
        /* la mousse et les balanes, parce qu'il la traîne depuis longtemps */
        for (let i = 0; i < 22; i++) {
          const a = rnd(i + 3) * PI,
            x = i % 3 ? Math.cos(a) * 41 : (rnd(i) - 0.5) * 9,
            y = i % 3 ? -26 + Math.sin(a) * 29 : -70 + rnd(i + 9) * 58;
          rond(c, x + (rnd(i + 5) - 0.5) * 7, y + (rnd(i + 6) - 0.5) * 7, 1.4 + rnd(i + 7) * 2);
          c.fillStyle = al(i % 4 ? "#8fc27a" : "#e9dfcf", 0.55 * (1 - kk));
          c.fill();
        }
      } else {
        /* des bandes claires, comme sur une bouée */
        c.save();
        c.lineCap = "butt";
        trace(c);
        c.setLineDash([13, 21]);
        c.lineWidth = w * 0.98;
        c.strokeStyle = al("#fff4e6", 0.75 * cl((kk - 0.6) * 3));
        c.stroke();
        c.restore();
      }
    },
    4,
  );
}
