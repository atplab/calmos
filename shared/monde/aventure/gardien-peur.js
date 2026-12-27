/* Aventure, le gardien du chapitre 5 : la Peur. Dans le noir, tout ressemble à un monstre. On éclaire les formes, on vide ses poches
   pleines de monstres, on affronte son ombre géante, puis on la fait rire. Ce n'étaient que des algues, accrochées à un rocher. */
/* un ruban d'épaisseur variable le long d'une courbe : p = ses quatre points, e(u) = sa demi-largeur */
function ruban(c, p, e, N = 16) {
  const A = [],
    B = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      v = 1 - u,
      x = v * v * v * p[0] + 3 * v * v * u * p[2] + 3 * v * u * u * p[4] + u * u * u * p[6],
      y = v * v * v * p[1] + 3 * v * v * u * p[3] + 3 * v * u * u * p[5] + u * u * u * p[7];
    let dx = 3 * v * v * (p[2] - p[0]) + 6 * v * u * (p[4] - p[2]) + 3 * u * u * (p[6] - p[4]),
      dy = 3 * v * v * (p[3] - p[1]) + 6 * v * u * (p[5] - p[3]) + 3 * u * u * (p[7] - p[5]);
    const l = Math.hypot(dx, dy) || 1,
      w = e(u);
    dx /= l;
    dy /= l;
    A.push([x - dy * w, y + dx * w]);
    B.push([x + dy * w, y - dx * w]);
    if (i === N) A.push([x + dx * w * 1.5, y + dy * w * 1.5]);
  }
  const L = [...A, ...B.reverse()];
  c.beginPath();
  L.forEach((q, i) => {
    const n = L[(i + 1) % L.length];
    if (!i) c.moveTo((q[0] + n[0]) / 2, (q[1] + n[1]) / 2);
    else c.quadraticCurveTo(q[0], q[1], (n[0] + q[0]) / 2, (n[1] + q[1]) / 2);
  });
  c.closePath();
}
/* une touffe d'algues sur son caillou. nuit : la même forme, toute noire, avec des griffes au bout */
const TOUFFES = [
  [
    [-34, 74, -0.55],
    [-12, 96, -0.12],
    [14, 88, 0.2],
    [36, 70, 0.6],
  ],
  [
    [-40, 60, -0.9],
    [-16, 92, -0.3],
    [10, 104, 0.1],
    [34, 82, 0.5],
  ],
  [
    [-30, 92, -0.35],
    [-6, 70, 0.1],
    [20, 98, 0.35],
    [40, 60, 0.9],
  ],
  [
    [-38, 80, -0.7],
    [-14, 74, 0],
    [12, 100, 0],
    [38, 76, 0.7],
  ],
];
const NOIR_PEUR = "#0d0930";
function touffe(c, x0, y0, s, i, t, nuit, roc = 1) {
  c.save();
  c.translate(x0, y0);
  c.scale(s, s);
  c.lineCap = "round";
  for (const [x, h, a] of TOUFFES[i % 4]) {
    const b = Math.sin(t * 1.3 + x) * 0.07,
      tx = x + Math.sin(a + b) * h,
      ty = -26 - Math.cos(a) * h,
      p = [x * 0.8, 0, x + Math.sin(a) * h * 0.02, -30 - h * 0.2, x + Math.sin(a) * h * 0.2 + Math.sin(t * 1.7 + x) * 4, -26 - h * 0.62, tx, ty];
    ruban(c, p, (u) => 9.4 * Math.pow(Math.sin(PI * (0.2 + u * 0.78)), 0.75) * (1 + 0.1 * Math.sin(u * 19 + x)));
    if (nuit) {
      c.fillStyle = NOIR_PEUR;
      c.fill();
      c.beginPath();
      c.moveTo(tx - 9, ty + 10);
      c.lineTo(tx + Math.sin(a) * 20, ty - 18);
      c.lineTo(tx + 9, ty + 10);
      c.fill();
      continue;
    }
    const m = c.createLinearGradient(0, 0, 0, -h);
    m.addColorStop(0, teinter("#1f6e58"));
    m.addColorStop(0.5, teinter("#4fb87a"));
    m.addColorStop(1, teinter("#b6f0a4"));
    c.fillStyle = m;
    c.fill();
    c.lineWidth = 1.8;
    c.strokeStyle = "rgba(226,255,206,.5)";
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.bezierCurveTo(p[2], p[3], p[4], p[5], lerp(p[4], tx, 0.8), lerp(p[5], ty, 0.8));
    c.stroke();
  }
  if (roc) {
    blob(c, 0, 6, 58, 30, i + 2);
    if (nuit) {
      c.fillStyle = NOIR_PEUR;
      c.fill();
    } else {
      P(c, "#7d76b4", -22, 34, { nr: 1 });
      blob(c, -12, -4, 34, 11, i + 5);
      c.fillStyle = "rgba(255,255,255,.1)";
      c.fill();
    }
  }
  c.restore();
}
/* un œil jaune en amande, penché vers le nez */
const oeilJaune = (c, x, y, w, s, a = 1) => {
  halo(c, x, y, 15 * w, "#ffd84a", 0.7 * a);
  c.beginPath();
  c.moveTo(x - s * 11 * w, y + 5 * w);
  c.quadraticCurveTo(x, y - 11 * w, x + s * 11 * w, y - 7 * w);
  c.quadraticCurveTo(x + s * 3 * w, y + 9 * w, x - s * 11 * w, y + 5 * w);
  c.fillStyle = "#ffdf5a";
  c.fill();
};
/* sa silhouette : une grande cape d'encre, en unités de R = 38 */
const formePeur = (c, f) => {
  c.beginPath();
  c.moveTo(0, -38);
  c.bezierCurveTo(27, -36, 31, -8, 34, 8);
  c.quadraticCurveTo(36, 24, 41 + f, 35);
  c.quadraticCurveTo(30, 29, 22, 37 - f);
  c.quadraticCurveTo(11, 28, 0, 37 + f);
  c.quadraticCurveTo(-11, 28, -22, 37 - f);
  c.quadraticCurveTo(-30, 29, -41 - f, 35);
  c.quadraticCurveTo(-36, 24, -34, 8);
  c.bezierCurveTo(-31, -8, -27, -36, 0, -38);
  c.closePath();
};
/* o = { k: apaisée, tr: elle sursaute, exc: on la chatouille, mg, md: ses mains sur ses yeux, ri, px: où elle regarde, py, tire: quelle main
   tremble (-1, 1), bouge: ce qui dépasse de ses poches } */
function gardienPeur(c, X, Y, R, o, t) {
  [X, Y, R, o] = raccord(0, [X, Y, R, o]);
  const q = R / 72,
    k = o.k,
    h = 1 - k,
    exc = o.exc || 0,
    x = X + Math.sin(t * 27) * 2.2 * q * h * (1 + 1.4 * (o.tr || 0)) + Math.sin(t * 34) * 4 * q * exc,
    y = Y + Math.sin(t * 1.4) * 4 * q - Math.abs(Math.sin(t * 11)) * 7 * q * exc,
    col = mix("#4b3f8c", "#b9a4ec", k),
    s0 = R / 38;
  halo(c, x, y, R * 2.2, "#6a5ad0", 0.45 * h);
  halo(c, x, y, R * 2.2, "#ffe3f4", 0.75 * k);
  c.save();
  c.translate(x, y);
  c.scale(s0, s0);
  const f0 = Math.sin(t * 2) * 1.6,
    nu = teinter(mix("#1c1450", "#6a4fb4", k));
  formePeur(c, f0);
  chair(c, col, [-40, -38, 80, 76], {
    ly: 0.3,
    l: lerp(0.2, 0.36, k),
    om: 0.36,
    g: 0.42,
    r: 0.24,
    n: [0.26, 0.235, 0.21, 0.185, 0.16, 0.135, 0.11, 0.085, 0.06, 0.035],
    f(c) {
      /* les plis du voile, qui tombent vers ses pointes */
      for (const [a, b, d] of [
        [-9, -22, -3],
        [9, 22, 3],
        [-1.5, 0, 0],
        [-19, -36, -5],
        [19, 36, 5],
      ]) {
        const x1 = b + (Math.abs(b) === 22 ? 0 : Math.sign(b) * f0);
        ombreD(
          c,
          () => {
            c.beginPath();
            c.moveTo(a + d, 12 + Math.abs(a) * 0.2);
            c.quadraticCurveTo(a + d, 26, x1, 38);
          },
          5.5,
          nu,
          0.3,
        );
      }
      for (const x1 of [-11, 11, -30, 30]) halo(c, x1, 27, 9, clair(teinter(col), 0.6), 0.42);
      /* le bas du voile laisse passer un peu de lumière */
      const g = c.createLinearGradient(0, 20, 0, 38);
      g.addColorStop(0, al(clair(teinter(col), 0.5), 0));
      g.addColorStop(1, al(clair(teinter(col), 0.5), 0.3));
      c.fillStyle = g;
      c.fillRect(-44, 20, 88, 20);
    },
  });
  /* ses deux poches, et ce qui en dépasse */
  if (o.poches) {
    c.save();
    c.scale(1 / s0, 1 / s0);
    c.translate(-x, -y);
    o.poches(c, x - X, y - Y);
    c.restore();
  }
  for (const s of [-1, 1]) {
    const px = s * 20,
      py = 17;
    c.beginPath();
    c.moveTo(px - 9, py - 1);
    c.lineTo(px + 9, py - 1);
    c.quadraticCurveTo(px + 9, py + 11, px, py + 11);
    c.quadraticCurveTo(px - 9, py + 11, px - 9, py - 1);
    c.closePath();
    const cp = teinter(mix("#352b70", "#9f86dc", k)),
      gp = c.createLinearGradient(0, py - 1, 0, py + 11);
    gp.addColorStop(0, mix(cp, nu, 0.62));
    gp.addColorStop(0.42, mix(cp, nu, 0.12));
    gp.addColorStop(1, clair(cp, 0.1));
    c.fillStyle = gp;
    c.fill();
    c.save();
    c.clip();
    ombreD(
      c,
      () => {
        c.beginPath();
        c.moveTo(px - 9, py - 1);
        c.quadraticCurveTo(px - 9, py + 11, px, py + 11);
        c.quadraticCurveTo(px + 9, py + 11, px + 9, py - 1);
      },
      3.4,
      clair(cp, 0.7),
      0.34,
    );
    c.restore();
    /* l'ourlet : un bord de tissu, plus un trait */
    c.lineCap = "round";
    ombreD(
      c,
      () => {
        c.beginPath();
        c.moveTo(px - 8.6, py - 0.2);
        c.quadraticCurveTo(px, py + 0.9, px + 8.6, py - 0.2);
      },
      3.2,
      nu,
      0.3,
      3,
    );
    c.beginPath();
    c.moveTo(px - 8.8, py - 1.2);
    c.quadraticCurveTo(px, py - 0.2, px + 8.8, py - 1.2);
    c.lineWidth = 1.7;
    c.strokeStyle = al(clair(teinter(col), 0.26), 0.85);
    c.stroke();
  }
  c.restore();
  c.save();
  c.translate(x, y - R * 0.18);
  visage(c, R, {
    e: 0.31,
    y: -0.06,
    r: lerp(0.23, 0.2, k),
    pu: lerp(0.26, 0.56, k),
    s: h,
    b: lerp(-0.4, 1, k),
    vague: k < 0.45 ? 1 : 0,
    bo: exc > 0.25 ? cl(exc * 1.2) : 0,
    rire: Math.max(o.ri || 0, cl(exc * 2)),
    j: Math.max(k, exc),
    my: 0.3,
    w: 0.17,
    py: o.py || 0,
    px: o.px || 0,
  });
  c.restore();
  /* ses mains cachent ses yeux ; elles descendent à mesure que ses poches se vident */
  const cm = mix(col, "#ffffff", lerp(0.27, 0.14, k));
  c.lineCap = c.lineJoin = "round";
  for (const s of [-1, 1]) {
    const m = (s < 0 ? o.mg : o.md) || 0,
      hx = x + s * lerp(R * 0.98, R * 0.31, m) + (o.tire === s ? Math.sin(t * 30) * 2.6 : 0),
      hy = y + lerp(R * 0.42, -R * 0.1, m);
    const bras = (d = 0) => {
        c.beginPath();
        c.moveTo(x + s * R * 0.74, y + R * 0.24 + d);
        c.quadraticCurveTo(x + s * R * 1.1, y + R * lerp(0.46, 0.24, m) + d, hx, hy + 10 * q + d);
      },
      cb = teinter(cm);
    ombreD(c, () => bras(1.5 * q), 21 * q, nu, 0.2);
    const gb = c.createLinearGradient(x + s * R * 0.7, y, hx, hy + 10 * q);
    gb.addColorStop(0, mix(cb, nu, 0.22));
    gb.addColorStop(1, cb);
    bras();
    c.lineWidth = 16 * q;
    c.strokeStyle = gb;
    c.stroke();
    bras(-3.4 * q);
    c.lineWidth = 4 * q;
    c.strokeStyle = al(clair(cb, 0.6), 0.22 * (1 - m));
    c.stroke();
    c.save();
    c.translate(hx, hy);
    c.rotate(s * lerp(2.2, -0.06, m));
    c.scale(1.3 * q, 1.3 * q);
    const main = () => {
      c.beginPath();
      c.moveTo(-13, 5);
      for (let i = 0; i < 4; i++) {
        const xi = -13 + i * 6.5,
          tp = [-14, -19.5, -20, -15][i];
        c.lineTo(xi, tp);
        c.arc(xi + 3.25, tp, 3.25, PI, 0);
      }
      c.lineTo(13, 5);
      c.quadraticCurveTo(12, 16, 0, 16);
      c.quadraticCurveTo(-12, 16, -13, 5);
      c.closePath();
    };
    /* son ombre, puis la main : de la lumière au milieu, l'encre entre les doigts */
    ombreD(c, main, 5, nu, 0.2);
    main();
    const gm = c.createRadialGradient(-2, -2, 1, 0, 0, 23);
    gm.addColorStop(0, clair(cb, 0.24));
    gm.addColorStop(0.55, cb);
    gm.addColorStop(1, mix(cb, nu, 0.26));
    c.lineWidth = 1.6;
    c.strokeStyle = c.fillStyle = gm;
    c.stroke();
    c.fill();
    c.save();
    c.clip();
    for (let i = 1; i < 4; i++) {
      const xi = -13 + i * 6.5;
      ombreD(
        c,
        () => {
          c.beginPath();
          c.moveTo(xi, -17);
          c.quadraticCurveTo(xi, -9, xi, -3.5);
        },
        2.2,
        nu,
        0.6,
        3,
      );
    }
    c.globalAlpha *= 0.14;
    c.drawImage(moire(), -15, -24, 30, 42);
    c.restore();
    c.restore();
  }
}
JEUX.peur = (V, o = {}) =>
  Garde(V, o, (A) => {
    const { H, q, g, fx } = A,
      X = 200,
      Y = Math.max(H * 0.3, 207) /* sous la phrase, même sur un petit écran */,
      R = 72 * q,
      KR = R / 38,
      Z0 = H * 0.8,
      Z1 = Y + R * 1.05 + 62 * q,
      /* les formes dans le noir : deux sur les parois, deux sur les dunes, et une de plus sur l'aiguille du milieu */
      S = [
        [76, 0.5],
        [326, 0.47],
        [322, 0.72],
        [82, 0.75],
        [206, 0.57],
      ].map(([x, y], i) => ({ x, y: y * H, l: 0, ok: 0, i, n: i > 3 ? 0 : 1 })),
      /* deux monstres par poche */
      POC = [-1, 1, -1, 1].map((s, i) => ({
        s,
        i,
        hx: X + s * 20 * KR,
        hy: Y + 13 * KR,
        x: X + s * 20 * KR,
        y: Y + 13 * KR,
        so: 0,
        ok: 0,
        l: 0,
        d: 0,
        p: 0,
      })),
      /* les quatre griffes de son ombre géante */
      OB = [
        [-1, -0.02, 128],
        [1, 0.02, 124],
        [-1, 0.27, 112],
        [1, 0.29, 118],
      ].map(([s, y, x], i) => ({ s, i, x: X + s * x, y: Y + y * H + 34 * q, l: 0, ok: 0, a: 0 })),
      finis = (L) => L.filter((e) => e.ok).length;
    let but = null,
      r = 0,
      dem = 1,
      mg = 0,
      md = 0,
      poc = 0,
      mp = null,
      d0 = null,
      tr0 = 0,
      exc = 0,
      son = 0,
      sombre = 1,
      lamp = 1,
      om = 0;
    A.zy = Z0;
    Object.assign(g.star, { x: 200, y: H * 0.93, r: 13 * q });
    const bete = (c, e, t, nuit, ec = 1, roc = 1) => touffe(c, e.x, e.y + 34 * q, 0.95 * q * ec, e.i, t, nuit, roc),
      /* un monstre de poche : il dépasse, on le tire dehors, et à la lumière c'est une algue et deux petits poissons */
      monstre = (c, e, t, ox, oy) => {
        if (e.d > 4.2 || e.so < 0.02) return;
        const l = doux(e.l),
          x = e.x + ox,
          y = e.y + oy + (1 - e.so) * 26 * q,
          L = Math.hypot(e.x - e.hx, e.y - e.hy),
          b = { x, y: y - 26 * q, i: e.i },
          gr = 0.27 + (0.13 + 0.025 * Math.sin(t * 6 + e.i * 2)) * poc + 0.13 * cl(L / 60);
        c.save();
        c.globalAlpha *= cl(4.2 - e.d) * e.so;
        if (e.p && L > 6) {
          ruban(
            c,
            [e.hx, e.hy + 6 * q, lerp(e.hx, x, 0.3), lerp(e.hy, y, 0.5) + 16 * q, lerp(e.hx, x, 0.75), y + 18 * q, x, y + 8 * q],
            (u) => (2.5 + 7 * Math.sin(u * PI * 0.62)) * q,
          );
          c.fillStyle = NOIR_PEUR;
          c.fill();
        }
        if (l > 0.01) {
          c.save();
          c.globalAlpha *= l;
          halo(c, x, y - 10 * q, 60 * q, "#ffe9b8", 0.6);
          bete(c, b, t, 0, gr, 0);
          c.restore();
        }
        if (l < 0.99) {
          c.save();
          c.globalAlpha *= 1 - l;
          bete(c, b, t, 1, gr, 0);
          c.restore();
        }
        if (l < 0.6) for (const s of [-1, 1]) oeilJaune(c, x + s * 8 * q * (gr / 0.46), y - 9 * q * (gr / 0.46), 0.56 * q * (gr / 0.46), s);
        else poisson(c, x + e.s * e.d * 34, y - 12 * q - e.d * 10, 0.9 * q, "#ffdf5a", e.s > 0 ? 0 : PI, t + e.i);
        c.restore();
      },
      dispo = (e) => !e.ok && (e.i < 2 || POC[e.i - 2].ok),
      chat = (d, l) => {
        if (Math.hypot((d.x - X) / 1.25, d.y - Y - 10) > R * 1.5) return;
        const r0 = r;
        r = Math.min(1, r + l / 1500);
        if (r0 < 0.5 && r >= 0.5) {
          fx.pop(X, Y, 14, 150, 5);
          Son.note(6, 0.12, 0.9);
          reagit(g, "ok", 1);
        }
        exc = Math.min(1, exc + l / 110);
        son += l;
        if (son > 64) {
          son = 0;
          Son.note(3 + Math.floor(Math.random() * 4), 0.07, 0.35);
          fx.pop(d.x, d.y, 3, 70, 3);
        }
      };
    return {
      forts: [0.52, 0.68, 1, 0.15],
      ton: ["#2c2468", "#0a0730"],
      dit: T("Dans le noir, tout ressemble à un monstre."),
      lecon: T("Ce n’étaient que des algues, accrochées à un rocher."),
      fe: [62, 12],
      ou: { X, Y, R },
      /* ce qui porte les algues : deux corniches contre les parois, deux rochers et une aiguille plantés dans le sable */
      fixe(c) {
        const col = mix("#7d76b4", o.pal.r, 0.4);
        for (const [e, s] of [
          [S[0], -1],
          [S[1], 1],
        ]) {
          const m = s < 0 ? V.L : V.R;
          rocher(c, lerp(e.x, m, 0.5), e.y + 50 * q, Math.abs(e.x - m) * 0.5 + 66 * q, 28 * q, col, e.i + 3);
          rocher(c, lerp(e.x, m, 0.8), e.y + 72 * q, Math.abs(e.x - m) * 0.2 + 48 * q, 30 * q, mix(col, NUIT, 0.12), e.i + 6);
        }
        for (const [i, a, b] of [
          [4, 24, 15],
          [2, 74, 52],
          [3, 78, 54],
        ]) {
          const e = S[i],
            y0 = e.y + 40 * q,
            bas = H + V.BL;
          c.beginPath();
          c.moveTo(e.x - b * q, y0);
          c.bezierCurveTo(e.x - a * 0.8 * q, lerp(y0, H, 0.35), e.x - a * q, lerp(y0, H, 0.7), e.x - a * 1.7 * q, bas);
          c.lineTo(e.x + a * 1.7 * q, bas);
          c.bezierCurveTo(e.x + a * q, lerp(y0, H, 0.75), e.x + a * 0.7 * q, lerp(y0, H, 0.4), e.x + b * q, y0);
          c.closePath();
          const cr = mix(col, o.pal.t, i > 3 ? 0.2 : 0.06);
          P(c, cr, y0, H * 1.02, { nr: 1 });
          rocher(c, e.x, y0 + 5 * q, b * 1.3 * q, (i > 3 ? 13 : 19) * q, mix(cr, col, 0.5), i + 2);
        }
      },
      /* pour sa courte scène d'avant : p dit où il en est, le reste est son dessin habituel */
      scene(c, t, p) {
        const a = [g.calme, sombre, lamp, mg, md, tr0],
          n0 = S.map((e) => e.n);
        [g.calme, sombre, lamp, mg, md, tr0] = [p.k, p.so, p.la, p.mg, p.md, p.tr];
        S.forEach((e, i) => (e.n = p.n[i] || 0));
        try {
          this.fond(c, t);
          visage.m = p.m;
          this.corps(c, t);
        } finally {
          visage.m = null;
          [g.calme, sombre, lamp, mg, md, tr0] = a;
          S.forEach((e, i) => (e.n = n0[i]));
        }
      },
      prend(p) {
        [sombre, lamp, mg, md, tr0] = [p.so, p.la, p.mg, p.md, p.tr];
      },
      P: [
        /* promener la lumière de Zeni sur les formes. Il en montre une lui-même, pour commencer */
        {
          bas(d) {
            but = d;
            dem = 0;
          },
          bouge(d) {
            but = d;
          },
          haut() {
            but = null;
          },
          maj(dt) {
            const e0 = S[3];
            if (dem && e0.ok) {
              dem = 0;
              A.zx = 200;
            }
            if (dem && A.ti > 0.7) {
              A.zx = e0.x + 52 * q;
              A.zy = e0.y + 14 * q;
            } else if (but) {
              A.zx = cl(but.x, 34, 366);
              A.zy = cl(but.y - 64 * q, H * 0.44, H * 0.85);
            } else if (S.every((e) => !e.ok) || Math.abs(A.zx - 200) > 1) {
              A.zx = g.z.x;
              A.zy = g.z.y;
            }
            let n = 0,
              pres = 0;
            /* sa lumière vacille, et une forme de plus surgit */
            if (!S[4].n && finis(S) >= 2) {
              S[4].n = 0.001;
              A.sursaute(1.3);
            }
            if (S[4].n) S[4].n = Math.min(1, S[4].n + dt * 0.8);
            for (const e of S) {
              if (e.n < 0.4) continue;
              const l = Math.hypot(g.z.x - e.x, g.z.y - 6 - e.y);
              if (!e.ok) {
                if (l < (A.sur > 0 ? 66 : 100) * q) {
                  e.l = Math.min(1, e.l + dt / 0.8);
                  if (e.l >= 1) {
                    e.ok = 1;
                    Son.note(1 + finis(S), 0.11);
                    fx.pop(e.x, e.y, 8, 70, 4);
                    reagit(g, "ok", 1.1);
                  }
                  pres = 1;
                } else {
                  e.l = Math.max(0, e.l - dt * 0.5);
                  if (l < 150 * q) pres = Math.max(pres, 0.5);
                }
              }
              n += e.ok ? 1 : e.l * 0.6;
            }
            A.zf = pres === 1 ? "oh" : pres ? "peur" : "oups";
            return n / 5;
          },
          fini() {
            but = null;
            A.zx = 200;
            A.zy = Z0;
          },
          indice: (k) => {
            if (dem) return null;
            const e = S.find((f) => !f.ok && f.n > 0.6) || S[0];
            return GLI(k, g.z.x, g.z.y + 10 * q, e.x, e.y + 20 * q);
          },
        },
        /* ses poches sont pleines de monstres : on les tire dehors, et à la lumière ce sont des algues */
        {
          debut() {
            g.mot = T("Il a des monstres plein les poches.");
          },
          bas(d) {
            let m = 150 * q,
              b = null;
            for (const e of POC)
              if (dispo(e)) {
                const l = Math.hypot(e.hx - d.x, e.hy - d.y);
                if (l < m) {
                  m = l;
                  b = e;
                }
              }
            if (!b) return;
            mp = b;
            b.p = 1;
            d0 = { x: d.x, y: d.y };
            Son.note(b.i, 0.07, 0.6);
          },
          bouge(d) {
            if (!mp) this.bas(d);
          },
          haut() {
            if (!mp) return;
            mp.p = 0;
            mp = null;
            Son.note(0, 0.05, 0.4);
          },
          maj(dt) {
            if (mp && A.dg) {
              const dx = A.dg.x - d0.x,
                dy = A.dg.y - d0.y,
                l = Math.hypot(dx, dy);
              mp.x = vers(mp.x, mp.hx + dx, 18, dt);
              mp.y = vers(mp.y, mp.hy + dy - 46 * q * cl(l / 40), 18, dt);
              if (l > 84 * q) {
                const e = mp;
                e.ok = 1;
                e.p = 0;
                mp = null;
                Son.note(1 + finis(POC), 0.12);
                fx.pop(e.x, e.y - 8, 12, 110, 5);
                reagit(g, "ok", 1);
                tr0 = 1;
              }
            }
            const n = finis(POC);
            A.zy = lerp(Z0, Z1, doux(n / 4));
            A.zf = mp ? "fort" : "oh";
            return n / 4;
          },
          fini() {
            mp = null;
          },
          pause: 1.5,
          indice: (k) => {
            const e = mp || POC.find(dispo);
            return e && GLI(k, e.hx, e.hy + 8 * q, e.hx + e.s * 92 * q, e.hy + 84 * q);
          },
        },
        /* le plus fort : derrière elle, son ombre devient géante. À la lumière, chaque griffe n'est qu'une algue */
        {
          debut() {
            but = null;
            A.zy = H * 0.66;
            g.mot = T("Son ombre est bien plus grande que lui.");
          },
          bas(d) {
            but = d;
          },
          bouge(d) {
            but = d;
          },
          haut() {
            but = null;
          },
          maj(dt) {
            if (but) {
              A.zx = cl(but.x, 34, 366);
              A.zy = cl(but.y - 64 * q, H * 0.24, H * 0.85);
            } else if (A.tp > 1.2) {
              A.zx = g.z.x;
              A.zy = g.z.y;
            }
            let n = 0,
              pres = 0;
            for (const e of OB) {
              if (!e.ok) {
                const l = Math.min(Math.hypot(g.z.x - e.x, g.z.y - 6 - e.y), but ? Math.hypot(g.z.x - e.x, g.z.y + 40 * q - e.y) : 1e3);
                if (A.tp > 0.9 && l < 92 * q) {
                  pres = 1;
                  e.l = Math.min(1, e.l + dt / 1.15);
                  if (e.l >= 1) {
                    e.ok = 1;
                    Son.note(1 + finis(OB) * 2, 0.12, 1.2);
                    fx.pop(e.x, e.y, 13, 120, 5);
                    reagit(g, "ok", 0.9);
                    if (finis(OB) === 2) A.sursaute(1);
                  }
                } else e.l = Math.max(0, e.l - dt * 0.4);
              }
              n += e.ok ? 1 : e.l * 0.6;
            }
            A.zf = pres ? "fort" : "oups";
            return n / 4;
          },
          fini() {
            but = null;
            A.zx = 200;
            A.zy = Z1;
          },
          pause: 1.9,
          dessin(c, t) {
            c.lineCap = "round";
            for (const e of OB) {
              if (e.ok) continue;
              c.setLineDash([6, 8]);
              c.lineWidth = 2.6;
              c.strokeStyle = `rgba(255,255,255,${0.4 + 0.3 * Math.sin(t * 3 + e.i)})`;
              rond(c, e.x, e.y, 50 * q);
              c.stroke();
              c.setLineDash([]);
              if (e.l < 0.02) continue;
              c.lineWidth = 5;
              c.strokeStyle = "#ffe08a";
              c.beginPath();
              c.arc(e.x, e.y, 50 * q, -PI / 2, -PI / 2 + TAU * e.l);
              c.stroke();
            }
          },
          indice: (k) => {
            const e = OB.find((f) => !f.ok) || OB[0];
            return GLI(k, g.z.x, g.z.y + 10 * q, e.x, e.y + 34 * q);
          },
        },
        /* il ne reste qu'à la faire rire */
        {
          debut() {
            g.mot = T("Il ne lui manque qu’un fou rire.");
          },
          bas(d) {
            chat(d, 26);
          },
          bouge(d, a) {
            chat(d, Math.min(60, Math.hypot(d.x - a.x, d.y - a.y)));
          },
          maj() {
            A.zf = "ok";
            return r;
          },
          dessin(c, t) {
            if (exc > 0.2 || A.dg) return;
            c.setLineDash([7, 8]);
            c.lineWidth = 3;
            c.strokeStyle = `rgba(255,255,255,${0.5 + 0.4 * Math.sin(t * 4)})`;
            ell(c, X, Y + 44 * q, 50 * q, 30 * q);
            c.stroke();
            c.setLineDash([]);
          },
          indice: (k) => ({ x: X + Math.sin(k * 34) * 32, y: Y + 54 * q + Math.cos(k * 17) * 8, p: k > 0.1 && k < 0.92 ? 1 : 0 }),
        },
      ],
      dessus(c, t) {
        /* quand c'est leur tour, ils sortent la tête devant ses bras, le bas caché dans la poche */
        if (A.ph === 1) {
          c.save();
          c.beginPath();
          c.rect(X - 180, Y - 200, 360, 200 + 16.5 * KR);
          c.clip();
          for (const e of POC) if (!e.ok && !e.p) monstre(c, e, t, 0, 0);
          c.restore();
        }
        for (const e of POC) if (e.ok || e.p) monstre(c, e, t, 0, 0);
      },
      maj(dt) {
        exc = vers(exc, 0, 2.4, dt);
        const vid = finis(POC),
          kc = A.ph === 1,
          fo = finis(OB);
        mg = vers(mg, kc && vid < 4 ? 1 : 0, 5, dt);
        md = vers(md, kc && vid < 2 ? 1 : 0, 5, dt);
        poc = vers(poc, A.ph ? 1 : 0, 4, dt);
        tr0 = Math.max(0, tr0 - dt * 1.4);
        for (const e of POC) {
          /* au début, ils sortent la tête l'un après l'autre */
          e.so = vers(e.so, (dispo(e) || e.ok) && (A.ti || 0) > 0.7 + POC.indexOf(e) * 0.3 ? 1 : 0, A.ph ? 5 : 3.2, dt);
          if (e.ok) {
            e.d += dt;
            e.l = Math.min(1, e.l + dt * 3);
            e.x += e.s * 26 * dt;
            e.y += 16 * dt;
          } else if (!e.p) {
            e.x = vers(e.x, e.hx, 9, dt);
            e.y = vers(e.y, e.hy, 9, dt);
          }
        }
        om = vers(om, A.ph === 2 && !A.rep ? 1 - 0.17 * fo : 0, 2.2, dt);
        for (const e of OB) e.a = vers(e.a, A.ph === 2 && !e.ok ? 1 : 0, e.ok ? 1.6 : 2.4, dt);
        sombre = vers(sombre, A.rep && A.ph !== 1 ? 0 : A.ph === 0 ? 1 - finis(S) * 0.13 : A.ph === 1 ? 0.28 : A.ph === 2 ? 0.9 - 0.14 * fo : 0, 2, dt);
        lamp = vers(lamp, A.sur > 0 && A.ph === 0 ? 0.45 : A.ph === 0 || A.ph === 2 ? 1 : 0.4, 3, dt);
        g.star.vie = 0.4 + 0.6 * g.calme;
      },
      /* sa façon de monter : le noir se referme autour de la petite lumière, et la caméra se serre contre Zeni */
      cam(m, t, v) {
        m.x = lerp(200, g.z.x, 0.5);
        m.y = lerp(H * 0.5, g.z.y, 0.5);
        m.z += 0.05 * v;
      },
      fond(c, t) {
        const pr = cl(g.presence),
          plein = () => c.fillRect(V.L - V.ox - 20, -V.oy - 20, V.R - V.L + 40, H + 40);
        if (A.M.v > 0.03) {
          const v = A.M.v * pr,
            l = lerp(420, 205, v),
            m = c.createRadialGradient(g.z.x, g.z.y - 10, l * 0.45, g.z.x, g.z.y - 10, l * 1.25);
          m.addColorStop(0, "rgba(6,4,32,0)");
          m.addColorStop(1, `rgba(6,4,32,${0.62 * v})`);
          c.fillStyle = m;
          plein();
        }
        if (om > 0.02) {
          /* sa propre forme, immense, qui se penche */
          const k = KR * lerp(1, 2.75, om) * (1 + 0.02 * Math.sin(t * 1.7));
          c.save();
          c.globalAlpha *= cl(om * 1.6) * 0.93;
          c.translate(X, Y + 46 * om * q);
          c.scale(k, k);
          formePeur(c, Math.sin(t * 1.4) * 1.4);
          c.fillStyle = "#0a0628";
          c.fill();
          c.lineWidth = 0.9;
          c.strokeStyle = "rgba(150,128,255,.55)";
          c.stroke();
          for (const s of [-1, 1]) oeilJaune(c, s * 12, -26, 0.58, s, om);
          c.restore();
        }
        for (const e of OB) {
          if (e.a < 0.02) continue;
          const l = doux(e.l),
            x0 = X + e.s * 58 * q,
            y0 = e.y - 34 * q,
            xe = lerp(x0, e.x, e.a),
            ye = lerp(y0, e.y, e.a) + Math.sin(t * 2 + e.i * 2) * 5;
          halo(c, xe, ye, 58 * q, "#8f7bff", 0.4 * e.a);
          ruban(c, [x0, y0, lerp(x0, xe, 0.35), y0 - 30 * q, lerp(x0, xe, 0.8), ye - 34 * q, xe, ye], (u) => lerp(17, 8, u) * q);
          c.fillStyle = mix("#0a0628", "#5fbf86", l);
          c.fill();
          c.lineWidth = 2;
          c.strokeStyle = al(mix("#9680ff", "#c8ffd8", l), 0.75);
          c.stroke();
          for (let i = -1; i <= 1; i++) {
            const a = PI / 2 + i * 0.62 - e.s * 0.35,
              b = 26 * q;
            c.beginPath();
            c.moveTo(xe - Math.sin(a) * 6 * q, ye + Math.cos(a) * 6 * q);
            c.quadraticCurveTo(xe + Math.cos(a) * b * 0.7, ye + Math.sin(a) * b * 0.7, xe + Math.cos(a - e.s * 0.3) * b, ye + Math.sin(a - e.s * 0.3) * b);
            c.lineTo(xe + Math.sin(a) * 6 * q, ye - Math.cos(a) * 6 * q);
            c.closePath();
            c.fill();
          }
        }
        if (sombre > 0.01) {
          c.fillStyle = `rgba(8,6,40,${0.62 * sombre * pr})`;
          plein();
        }
        halo(c, g.z.x, g.z.y - 10, 165 * q, "#ffe6b0", 0.72 * lamp * pr);
        for (const e of S) {
          if (e.n < 0.02) continue;
          const l = doux(e.l),
            /* celle du milieu monte de derrière son rocher */
            f = e.i > 3 ? { x: e.x, y: e.y + (1 - doux(e.n)) * 60 * q, i: e.i } : e,
            dl = Math.hypot(g.z.x - e.x, g.z.y - 10 - e.y);
          c.save();
          c.globalAlpha *= e.n * (1 - 0.72 * cl(om * 1.4));
          if (l > 0.01) {
            c.save();
            c.globalAlpha *= l;
            halo(c, f.x, f.y, 96 * q, "#ffe9b8", 0.5);
            bete(c, f, t, 0);
            c.restore();
          }
          if (l < 0.99) {
            c.save();
            c.globalAlpha *= 1 - l;
            bete(c, f, t, 1);
            c.restore();
          }
          /* ce que sa lumière touche se voit déjà en vraies couleurs */
          if (A.ph === 0 && l < 0.97 && dl < 190 * q)
            for (const [rr, aa] of [
              [116, 0.42],
              [92, 0.8],
            ]) {
              c.save();
              c.globalAlpha *= aa;
              rond(c, g.z.x, g.z.y - 10, rr * q);
              c.clip();
              bete(c, f, t, 0);
              c.restore();
            }
          /* les deux yeux jaunes : deux petits poissons endormis */
          for (const s of [-1, 1]) {
            const x = f.x + s * 17 * q,
              y = f.y + 30 * q;
            if (l < 0.6) {
              c.save();
              c.globalAlpha *= 1 - l / 0.6;
              oeilJaune(c, x, y, q, s);
              rond(c, x, y - 1, 2.6 * q);
              c.fillStyle = "#120c36";
              c.fill();
              c.restore();
            }
            if (l > 0.4) {
              c.save();
              c.globalAlpha *= (l - 0.4) / 0.6;
              poisson(c, x, y, 0.8 * q, "#ffdf5a", s > 0 ? 0 : PI, t + e.i);
              c.restore();
            }
          }
          c.restore();
        }
      },
      corps(c, t) {
        gardienPeur(
          c,
          X,
          Y,
          R,
          {
            k: g.calme,
            tr: tr0,
            exc,
            mg,
            md,
            ri: A.ri,
            px: A.ph === 0 ? cl((g.z.x - X) / 120, -0.9, 0.9) : 0,
            py: A.ph === 0 ? 0.3 : 0.6,
            tire: mp ? mp.s : 0,
            poches: (c, dx, dy) => {
              for (const e of POC) if (!e.ok && !e.p && A.ph !== 1) monstre(c, e, t, dx, dy);
            },
          },
          t,
        );
      },
    };
  });

/* La Peur : une méduse-lanterne lui tient compagnie. Elle s'en va, il fait noir, et des yeux s'ouvrent un à un. Il se cache derrière
   ses mains, regarde entre ses doigts, et se cache encore */
SCENES.peur = (V, g) => {
  const D = g.A.D,
    { H, q } = g.A,
    { X, Y } = D.ou,
    B = regardent(g, 0.4),
    { z, star } = B,
    YE = [2.7, 3.15, 3.5, 3.8],
    n = [0, 0, 0, 0];
  let k = 0.8,
    so = 0.2,
    la = 0.5,
    mg = 0,
    md = 0,
    tr = 0,
    px = 0,
    py = 0,
    b = 0.7,
    mx = X + 104 * q,
    my = Y - 30 * q,
    ml = 1;
  return {
    d: 6.5,
    z,
    star,
    maj(dt, t, passe) {
      [0.3, 0.9].forEach((a, i) => passe(a) && Son.note(6 - i, 0.06, 1.2));
      if (passe(1.5)) Son.note(4, 0.06, 1.4);
      YE.forEach((a, i) => passe(a) && Son.note(i % 2, 0.08, 0.7));
      if (passe(5.05)) Son.note(1, 0.07, 0.5);
      const u = part(t, 1.25, 2.7),
        cache = t > 3.95 && t < 5.95,
        vx = t < 2.6 ? cl((mx - X) / (120 * q)) : t < 3.15 ? -1 : t < 3.5 ? 1 : t < 3.9 ? 0.8 : 0;
      mx = X + (104 + 74 * u * u) * q + Math.sin(t * 1.4) * 5;
      my = Y - (30 + 150 * u * u) * q;
      ml = 1 - doux(part(t, 1.7, 2.7));
      so = vers(so, t < 1.5 ? 0.2 : 1, 2.6, dt);
      la = vers(la, t < 2 ? 0.5 : 1, 2, dt);
      YE.forEach((a, i) => (n[i] = vers(n[i], t > a ? 1 : 0, 7, dt)));
      k = vers(k, t < 1.5 ? 0.8 : t < 2.6 ? 0.45 : 0, 3, dt);
      tr = vers(tr, t > 2.7 ? 1 : 0, 4, dt);
      mg = vers(mg, cache ? 1 : 0, 6, dt);
      md = vers(md, cache ? (t > 4.75 && t < 5.1 ? 0.42 : 1) : 0, 9, dt);
      px = vers(px, vx, 8, dt);
      py = vers(py, t < 2.6 ? -0.5 - 0.4 * u : 0.5, 6, dt);
      b = vers(b, t < 1.4 ? 0.8 : -0.4, 5, dt);
      z.f = t < 1.6 ? "n" : t < 3 ? "oh" : "oups";
      B.va(t, 2.9, 4.2);
    },
    prend: () => D.prend({ so, la, mg, md, tr }),
    dessin(c, t, T1) {
      const tt = CALME ? 0.6 : T1;
      D.scene(c, tt, {
        k,
        so,
        la,
        mg,
        md,
        tr,
        n,
        m: t < 6 ? { px, py, b, o: 1, vague: t > 2.6 ? 1 : 0, r: t > 2.6 ? 0.24 : 0.22, s: t < 1.4 ? 0 : 1 } : null,
      });
      if (ml > 0.02) {
        halo(c, mx, my, 120 * q, "#ffe3a8", 0.8 * ml);
        c.save();
        c.globalAlpha *= ml;
        meduse(c, mx, my, 20 * q, "#ffe39a", tt);
        c.restore();
      }
    },
  };
};
