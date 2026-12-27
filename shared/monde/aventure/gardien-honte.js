/* Aventure, le gardien du chapitre 7 : la Honte. Une pieuvre qui se cache dans son encre. On éclaircit l'encre à coups d'ondes, on
   découvre qui le regardait, on pose une lumière tranquille pour qu'il ose se montrer, puis on l'aide à ouvrir ses bras. */
/* une paire d'yeux dans le noir, qui regardent (X, Y). o = ouverts de 0 à 1 */
function regard(c, x, y, q, o, X, Y) {
  if (o < 0.02) return;
  const a = Math.atan2(Y - y, X - x);
  for (const s of [-1, 1]) {
    const ex = x + s * 13 * q;
    halo(c, ex, y, 24 * q, "#ffd0ea", 0.5 * o);
    ell(c, ex, y, 8.6 * q, Math.max(0.6, 9.5 * q * o));
    c.fillStyle = "#fff8fb";
    c.fill();
    c.save();
    c.clip();
    rond(c, ex + Math.cos(a) * 3.6 * q, y + Math.sin(a) * 4 * q, 4.4 * q);
    c.fillStyle = "#2a0f38";
    c.fill();
    c.restore();
  }
}
function teteHonte(c, R, col) {
  c.beginPath();
  c.moveTo(-R * 0.74, R * 0.62);
  c.bezierCurveTo(-R * 1.3, -R * 0.2, -R, -R * 1.24, 0, -R * 1.24);
  c.bezierCurveTo(R, -R * 1.24, R * 1.3, -R * 0.2, R * 0.74, R * 0.62);
  c.bezierCurveTo(R * 0.54, R * 0.9, -R * 0.54, R * 0.9, -R * 0.74, R * 0.62);
  c.closePath();
  chair(c, col, [-R * 1.14, -R * 1.24, 2.28 * R, 2.06 * R], { ly: 0.36, l: 0.34, p: { o: 4, b: [-R, -R * 1.2, 2 * R, 2.1 * R], p: 6 } });
}
/* un de ses huit bras, du dehors vers le dedans (0 à 3 à gauche, 7 à 4 à droite). Trois poses : il pend, il s'ouvre (v), ou il cache son
   visage (u). dev = seulement la moitié qui passe devant sa tête ; l'autre reste derrière elle. Quand il se cache, les bras s'empilent comme des bras croisés : aucun n'en traverse un autre */
function brasHonte(c, X, Y, R, i, v, u, t, col, bout, dev) {
  const q = R / 70,
    e = i < 4 ? -1 : 1,
    j = Math.min(i, 7 - i),
    w = Math.sin(t * 1.5 + i * 1.3),
    rx = [0.6, 0.45, 0.28, 0.1][j],
    ry = [0.46, 0.58, 0.66, 0.7][j],
    yc = (e < 0 ? [-0.05, 0.28, 0.6, 0.86] : [0.12, 0.44, 0.73, 0.98])[j],
    an = [-0.36, 0.16, 0.72, 1.28][j] + w * 0.05,
    L = [1.5, 1.62, 1.55, 1.36][j],
    KP = [[rx, ry]];
  for (let k = 1; k < 6; k++) {
    const pend = [
        [
          [rx + 0.22, ry + 0.24],
          [1.02, 1.0],
          [1.26, 1.24],
          [1.52, 1.26],
          [1.62, 1.02],
        ],
        [
          [rx + 0.13, ry + 0.28],
          [0.7, 1.16],
          [0.88, 1.46],
          [1.12, 1.56],
          [1.28, 1.36],
        ],
        [
          [rx + 0.07, ry + 0.28],
          [0.42, 1.24],
          [0.52, 1.56],
          [0.7, 1.74],
          [0.9, 1.62],
        ],
        [
          [rx + 0.03, ry + 0.28],
          [0.15, 1.26],
          [0.17, 1.58],
          [0.25, 1.82],
          [0.43, 1.82],
        ],
      ][j][k - 1],
      f = L * (k / 5),
      n = [0, 0.09, 0.14, 0.09, -0.06, -0.3][k],
      large = [rx + Math.cos(an) * f - Math.sin(an) * n, ry + Math.sin(an) * f + Math.cos(an) * n],
      cache = [
        [[1.0, 0.92, 0.78, 0.6][j], lerp(ry, yc, 0.34) + 0.1],
        [[1.2, 1.1, 0.98, 0.84][j], lerp(ry, yc, 0.8) + 0.04],
        [[0.74, 0.66, 0.54, 0.36][j], yc - 0.03],
        [0.1, yc + 0.03],
        [[-0.52, -0.46, -0.4, -0.34][j], yc - 0.04],
      ][k - 1],
      /* entre les deux, il lève ses bras par le côté, au lieu de les raccourcir */
      leve = [
        [1.18, 0.5],
        [1.62, 0.42],
        [1.78, 0.02],
        [1.62, -0.36],
        [1.3, -0.5],
      ][k - 1],
      s = w * 0.022 * k * (1 - u * 0.8);
    KP.push(
      [0, 1].map((z) => {
        const m = leve[z] + (z ? j * 0.3 : -j * 0.12);
        return lerp(pend[z], large[z], v) * (1 - u) * (1 - u) + 2 * u * (1 - u) * m + u * u * cache[z] + (z ? 0 : s);
      }),
    );
  }
  /* une courbe qui passe par tous ses points */
  const S = [],
    pt = (k) => KP[cl(k, 0, 5)],
    B = [1e9, 1e9, -1e9, -1e9];
  for (let k = 0; k < 5; k++)
    for (let m = 0; m < 4 + (k === 4); m++) {
      const z = m / 4,
        [a, b, d, f] = [pt(k - 1), pt(k), pt(k + 1), pt(k + 2)],
        x = (r) =>
          0.5 * (2 * b[r] + (d[r] - a[r]) * z + (2 * a[r] - 5 * b[r] + 4 * d[r] - f[r]) * z * z + (3 * b[r] - a[r] - 3 * d[r] + f[r]) * z * z * z),
        p = [X + e * R * x(0), Y + R * x(1)];
      S.push(p);
      B[0] = Math.min(B[0], p[0]);
      B[1] = Math.min(B[1], p[1]);
      B[2] = Math.max(B[2], p[0]);
      B[3] = Math.max(B[3], p[1]);
    }
  const N = S.length - 1,
    ep = (z) => lerp(14 + 4.6 * u, 3 + u, Math.pow(z, 1.5)) * q,
    G = [],
    D = [],
    V = [];
  for (let k = 0; k <= N; k++) {
    const a = S[Math.max(0, k - 1)],
      b = S[Math.min(N, k + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      m = ep(k / N),
      nx = -(b[1] - a[1]) / l,
      ny = (b[0] - a[0]) / l;
    G.push([S[k][0] + nx * m, S[k][1] + ny * m]);
    D.unshift([S[k][0] - nx * m, S[k][1] - ny * m]);
    V.push([S[k][0] + nx * m * 0.46 * e, S[k][1] + ny * m * 0.46 * e, m]);
  }
  const d = dev ? 8 : 0,
    a0 = Math.atan2(S[d + 1][1] - S[d][1], S[d + 1][0] - S[d][0]),
    a1 = Math.atan2(S[N][1] - S[N - 1][1], S[N][0] - S[N - 1][0]),
    bord = () => {
      c.beginPath();
      c.moveTo(...G[d]);
      for (let k = d + 1; k < N; k++) c.quadraticCurveTo(...G[k], (G[k][0] + G[k + 1][0]) / 2, (G[k][1] + G[k + 1][1]) / 2);
      c.lineTo(...G[N]);
      c.arc(S[N][0], S[N][1], ep(1), a1 + PI / 2, a1 - PI / 2, true);
      for (let k = 1; k < N - d; k++) c.quadraticCurveTo(...D[k], (D[k][0] + D[k + 1][0]) / 2, (D[k][1] + D[k + 1][1]) / 2);
      c.lineTo(...D[N - d]);
      c.arc(S[d][0], S[d][1], ep(d / N), a0 - PI / 2, a0 + PI / 2, true);
      c.closePath();
    },
    T0 = S[N],
    peint = (c) => {
      /* le bout de ses bras : là où sa vraie couleur revient */
      const g = c.createRadialGradient(T0[0], T0[1], 0, T0[0], T0[1], R * 0.95);
      g.addColorStop(0, al(bout, 0.92));
      g.addColorStop(0.4, al(bout, 0.6));
      g.addColorStop(1, al(bout, 0));
      c.fillStyle = g;
      c.fillRect(T0[0] - R, T0[1] - R, 2 * R, 2 * R);
      ventouses(c);
    },
    ventouses = (c) => {
      /* ses ventouses, d'un seul côté, de plus en plus petites */
      c.fillStyle = al("#ffe3f5", lerp(0.3, 0.62, Math.max(v, 1 - u) * 0.8));
      c.beginPath();
      for (let k = d || 6; k < N; k += 2) {
        const [x, y, m] = V[k];
        c.moveTo(x + m * 0.27, y);
        c.arc(x, y, m * 0.27, 0, TAU);
      }
      c.fill();
    };
  if (ST === "laine") {
    bord();
    P(c, col, Y - R, Y + R * 1.7, { nr: 1 });
    c.save();
    c.clip();
    peint(c);
    c.restore();
    return;
  }
  /* l'ombre qu'il pose sur ce qu'il recouvre */
  if (dev) {
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    c.moveTo(S[11][0], S[11][1] + 3 * q);
    for (let k = 12; k <= N; k++) c.lineTo(S[k][0], S[k][1] + 3 * q);
    c.lineWidth = 25 * q;
    c.strokeStyle = `rgba(38,16,96,${0.16 * u})`;
    c.stroke();
  }
  /* sa peau : la lumière vient de sa tête, sa vraie couleur du bout ; pas de découpe, pour que chaque image reste légère */
  const vif = teinter(col),
    gb = c.createRadialGradient(X, Y + R * 0.5, R * 0.3, X, Y + R * 0.5, R * 2);
  gb.addColorStop(0, clair(vif, 0.12));
  gb.addColorStop(0.5, mix(vif, VIOLINE, 0.1));
  gb.addColorStop(1, mix(vif, VIOLINE, 0.3));
  bord();
  c.fillStyle = gb;
  c.fill();
  /* derrière une tête bien cachée, on ne voit que ses coudes */
  if (!dev && u > 0.999) return;
  const gt = c.createRadialGradient(T0[0], T0[1], 0, T0[0], T0[1], R * 0.95);
  gt.addColorStop(0, al(bout, 0.92));
  gt.addColorStop(0.4, al(bout, 0.6));
  gt.addColorStop(1, al(bout, 0));
  c.fillStyle = gt;
  c.fill();
  if (dev) {
    c.lineWidth = 1.3 * q;
    c.strokeStyle = al(mix(vif, VIOLINE, 0.75), 0.55);
    c.stroke();
  }
  /* un reflet doux sur le dessus */
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  for (let k = d + 1; k < N - 1; k++) c[k > d + 1 ? "lineTo" : "moveTo"](S[k][0] - (V[k][0] - S[k][0]) * 1.1, S[k][1] - (V[k][1] - S[k][1]) * 1.1);
  c.lineWidth = 6 * q;
  c.strokeStyle = "rgba(255,255,255,.13)";
  c.stroke();
  ventouses(c);
  if (!dev && v > 0.05 && u < 1) halo(c, T0[0], T0[1], 34 * q, "#ffc0e4", 0.5 * v * (1 - u));
}
/* o.k = son calme, o.vo = ses bras ouverts, o.h = chacun de ses huit bras devant son visage (1) ou non (0), o.px o.py son regard,
   o.ri il rit, o.tr il tremble */
function gardienHonte(c, X, Y, R, o, t) {
  [X, Y, R, o] = raccord(0, [X, Y, R, o]);
  const q = R / 70,
    k = o.k,
    n = 1 - k,
    kk = Math.round(k * 24) / 24,
    col = mix("#6f63c6", "#a996ff", kk),
    bout = mix("#7a55a8", "#ff9fd0", Math.round(cl(k * 1.2 - 0.2) * 24) / 24),
    v = doux(o.vo),
    bras = (i, dev) => brasHonte(c, X, Y, R, i, v, doux(o.h[i]), t, col, bout, dev),
    /* de haut en bas : chaque bras passe devant celui du dessus et cache son attache, jamais au travers */
    PILE = [0, 7, 1, 6, 2, 5, 3, 4],
    devant = (i) => doux(cl((o.h[i] - 0.3) * 3.4));
  c.save();
  c.translate(Math.sin(t * 24) * 2.4 * cl(o.tr || 0), 0);
  halo(c, X, Y, R * (2 + 0.7 * o.vo), mix("#5a6ae0", "#ffd0ee", kk), 0.35 + 0.4 * k);
  for (const i of PILE) bras(i, 0);
  /* sa tête, et ses taches : d'abord effacées, puis fières */
  c.save();
  c.translate(X, Y);
  c.save();
  c.scale(q, q);
  peau(c, "honte", col, [-80, -87, 160, 145], (c) => teteHonte(c, 70, col));
  c.restore();
  c.fillStyle = al("#ffc4ea", 0.14 + 0.72 * k);
  for (const [a, b, r] of [
    [-0.5, -0.78, 0.13],
    [0.12, -0.98, 0.1],
    [0.55, -0.7, 0.15],
    [-0.14, -0.66, 0.07],
  ]) {
    rond(c, a * R, b * R, r * R);
    c.fill();
  }
  visage(c, R, {
    e: 0.38,
    y: -0.02,
    r: 0.2,
    px: o.px || 0,
    py: o.py || 0,
    o: lerp(0.55, 1, k),
    s: 0.95 * n,
    b: lerp(-0.6, 1, k),
    rire: o.ri || 0,
    j: 0.4 + 0.6 * Math.max(cl(1 - k * 1.1), k),
    my: 0.42,
    w: 0.17,
  });
  c.restore();
  for (const i of PILE) {
    const a = devant(i);
    if (a <= 0) continue;
    const g0 = c.globalAlpha;
    c.globalAlpha = g0 * a;
    bras(i, 1);
    c.globalAlpha = g0;
  }
  c.restore();
}

JEUX.honte = (V, o = {}) =>
  Garde(V, o, (A) => {
    const { H, q, g, fx } = A,
      X = 200,
      Y = H * 0.37,
      R = 70 * q,
      /* son nuage d'encre : l = ce qu'il en reste, lv = ce qu'on en voit */
      E = [
        [0, 0, 1.3],
        [-84, -30, 1],
        [86, -34, 1],
        [-70, 62, 1.05],
        [74, 58, 1.05],
        [0, -92, 1],
        [0, 96, 1.1],
        [-142, 30, 0.85],
        [142, 24, 0.85],
      ].map(([x, y, k], i) => ({ x: X + x * q, y: Y + y * q, k, i, l: 1, v1: 0, v: 0, lv: 1 })),
      /* tous ces yeux qui le regardent, en deux fois. Une onde tout près, et on voit que ce ne sont que des amis */
      RG = [
        [62, 0.185],
        [340, 0.17],
        [46, 0.52],
        [354, 0.5],
        [200, 0.655],
        [124, 0.125],
        [276, 0.115],
        [48, 0.345],
        [350, 0.325],
        [120, 0.67],
        [284, 0.69],
      ].map(([x, y], i) => ({ x, y: y * H, i, o: 0, ok: 0, a: 0, k: 0 })),
      G1 = 5,
      BR = Array.from({ length: 8 }, () => 1),
      ORDRE = [3, 4, 2, 5, 1, 6, 0, 7];
    const PO = { x: 200, y: H * 0.645 },
      W = Veilleuse(270, H * 0.76);
    let ON = [],
      cal = 0 /* le calme autour de lui */,
      sur = 0,
      nb = 0,
      pr = 0 /* la lumière est devant lui */,
      prec = 0,
      ouv = 0,
      vo = 0,
      touches = 0,
      fois = 0,
      jet = 0,
      px = 0,
      py = 0;
    A.zy = H * 0.84;
    Object.assign(g.star, { x: 200, y: Math.max(H * 0.185, 132 * q) }); /* sous les phrases, juste au-dessus de lui */
    const onde = (d, v) => {
      ON.push({ x: d.x, y: d.y, r: 8, v });
      if (ON.length > 6) ON.shift();
    };
    return {
      forts: [0.55, 1, 0.3, 0.15],
      ton: ["#a04488", "#300e42"],
      dit: T("Il se cachait dans un nuage d’encre."),
      lecon: T("Il n’y avait rien à cacher, rien à pardonner."),
      ou: { X, Y, R },
      /* pour sa courte scène d'avant : p dit où il en est, le reste est son dessin habituel */
      scene(c, t, p) {
        const a = [vo, g.calme, px, py],
          e0 = E.map((e) => e.lv),
          b0 = [...BR];
        this.prend(p);
        g.calme = p.k;
        visage.m = p.m;
        c.save();
        c.translate(X, Y);
        c.rotate(p.r || 0);
        c.translate(-X, -Y - (p.y || 0));
        try {
          this.corps(c, t);
        } finally {
          c.restore();
          visage.m = null;
          [vo, g.calme, px, py] = a;
          E.forEach((e, i) => (e.lv = e0[i]));
          b0.forEach((b, i) => (BR[i] = b));
        }
      },
      prend(p) {
        vo = p.o;
        E.forEach((e, i) => (e.lv = cl(p.e * 1.6 - (i % 5) * 0.15)));
        BR.forEach((b, i) => (BR[i] = cl(p.h * 1.7 - (i % 4) * 0.2)));
      },
      P: [
        /* chaque toucher lance une onde qui éclaircit l'encre. À la moitié, il en souffle une deuxième fois */
        {
          bas(d) {
            onde(d, 1);
            Son.note(touches++ % 5, 0.09, 1.3);
          },
          maj() {
            A.zf = "oups";
            const e = cl((1 - E.reduce((s, e) => s + e.l, 0) / E.length) / 0.9);
            if (!jet && e >= 1) {
              jet = 1;
              A.sursaute(1.1);
              Son.ploc();
              for (const b of E) b.l = 1;
              return 0.5;
            }
            return (jet + e) / 2;
          },
          indice: (k) => ({ x: X + [0, -76, 78][touches % 3], y: Y + 54 * q, p: (k > 0.2 && k < 0.36) || (k > 0.6 && k < 0.76) ? 1 : 0 }),
          pause: 1.6,
        },
        /* le plus fort : il se sent regardé de partout. On touche les yeux, et ce sont des amis */
        {
          debut() {
            g.mot = T("Tout le monde le regardait.");
          },
          bas(d) {
            onde(d, 2);
            Son.note(touches++ % 5, 0.09, 1.1);
          },
          maj(dt) {
            A.zf = "oups";
            const v2 = RG.slice(0, G1).every((e) => e.ok);
            if (v2 && !this.v2) {
              this.v2 = 1;
              A.sursaute(1);
            }
            for (const e of RG) if ((e.i < G1 || v2) && A.tp > 0.3 + (e.i % G1) * 0.12) e.o = Math.min(1, e.o + dt * 1.8);
            for (const w of ON)
              if (w.v === 2)
                for (const e of RG)
                  if (!e.ok && e.o > 0.6 && w.r < 135 && Math.hypot(e.x - w.x, e.y - w.y) < w.r + 14) {
                    e.ok = 1;
                    Son.note(1 + (RG.filter((f) => f.ok).length % 7), 0.11, 1.2);
                    fx.pop(e.x, e.y, 9, 90, 4);
                    reagit(g, "ok", 0.5);
                  }
            return RG.filter((e) => e.ok).length / RG.length;
          },
          pause: 1.8,
          indice(k) {
            const e = RG.find((f) => !f.ok && f.o > 0.8);
            return e ? { x: e.x, y: e.y + 16, p: (k > 0.2 && k < 0.36) || (k > 0.62 && k < 0.78) ? 1 : 0 } : null;
          },
        },
        /* le geste de « Chut » : poser la lumière devant lui, puis ne plus bouger. Ses bras se lèvent un à un */
        {
          lent: 1.7,
          debut() {
            cal = 0;
            g.mot = T("Pose la lumière près de lui, puis ne bouge plus.");
            A.dg = null;
          },
          bas(d) {
            W.vise(d);
          },
          bouge(d) {
            W.vise(d);
          },
          maj(dt) {
            pr = Math.hypot(W.x - PO.x, W.y - PO.y) < 76 || Math.hypot(W.x - X, W.y - Y) < 120 * q ? 1 : 0;
            if (pr && W.calme) cal = Math.min(1, cal + dt / 5.2);
            else {
              cal = Math.max(0, cal - dt * (pr ? 0.16 : 0.08));
              if (pr && W.v > 240 && cal > 0.1 && sur < 0.3) {
                sur = 1;
                Son.ploc();
                if (++fois === 2) g.mot = T("Chut… ne bouge plus.");
              }
            }
            A.zf = sur > 0.35 ? "oups" : pr && W.calme ? "c" : "n";
            const n = Math.floor(cal * 8 + 0.001);
            if (n > nb) Son.note(n % 7, 0.07, 1.2);
            nb = n;
            if (cal >= 1) W.bravo();
            return cal;
          },
          indice: (k) => (pr ? null : W.montre(k, PO.x, PO.y)),
          pause: 1.4,
        },
        /* l'aider à ouvrir ses bras : deux doigts qui s'écartent, ou un seul qui part de lui */
        {
          doigts: 1,
          debut() {
            nb = prec = 0;
          },
          bas() {
            ouv = Math.min(1, ouv + 0.012);
          },
          maj() {
            const L = A.L || [];
            A.zf = ouv > 0.4 ? "ok" : "n";
            if (!L.length) {
              nb = 0;
              return ouv;
            }
            const deux = L.length > 1,
              d = deux ? Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) : Math.hypot(L[0].x - X, L[0].y - Y);
            if (nb === L.length) {
              const a = Math.floor(ouv * 4);
              ouv = Math.min(1, ouv + cl(d - prec, 0, 80) / (deux ? 640 : 460));
              if (Math.floor(ouv * 4) > a) Son.note(3 + Math.floor(ouv * 4), 0.11);
            }
            nb = L.length;
            prec = d;
            return ouv;
          },
          indices: (k) => ecarte(k, X, Y + 40),
        },
      ],
      maj(dt, t) {
        sur = Math.max(0, sur - dt * 1.3);
        W.maj(dt, A.ph === 2 && !g.gagne ? 1 : 0, pr, cal);
        vo = vers(vo, ouv, 8, dt);
        for (const w of ON) {
          const a = w.r;
          w.r += 250 * dt;
          if (w.v === 1)
            for (const e of E) {
              const l = Math.hypot(e.x - w.x, e.y - w.y);
              if (a < l && w.r >= l) {
                e.l = Math.max(0, e.l - 0.42 * cl(1.3 - l / 300, 0.35, 1));
                e.v1 = 1;
              }
            }
        }
        ON = ON.filter((w) => w.r < 330);
        for (const e of RG) {
          e.a = vers(e.a, A.ph === 1 || e.ok ? e.o : 0, 5, dt);
          if (e.ok) e.k += dt;
        }
        for (const e of E) {
          e.v1 = vers(e.v1, 0, 2.6, dt);
          e.v = vers(e.v, e.v1, 8, dt);
          e.lv = vers(e.lv, e.l, 6, dt);
          if (A.ph || A.rep) e.l = Math.max(0, e.l - dt * 0.35);
        }
        /* pendant le calme, ils se lèvent l'un après l'autre ; un toucher, et il se recache */
        for (let i = 0; i < 8; i++) {
          const but = A.ph < 2 ? 1 : A.ph === 2 && !A.rep ? (cal * 8 > 7.6 - ORDRE.indexOf(i) ? 0 : 1) : 0;
          BR[i] = vers(BR[i], but, sur > 0.4 ? 9 : 2.6, dt);
        }
        /* il baisse les yeux, puis il les cherche tous, puis il ose regarder Zeni */
        const r = A.ph === 1 ? [Math.sin(t * 3.1), 0.2] : A.ph === 2 ? [0.2 * Math.sin(t * 0.8), 0.8] : A.ph > 2 ? [0, 0.7 * (1 - g.calme)] : [-0.5, 0.9];
        px = vers(px, r[0], 9, dt);
        py = vers(py, r[1], 9, dt);
      },
      /* sa façon de monter : le rouge lui monte aux joues, par vagues, et la caméra le serre comme un regard */
      monte(c, t, v) {
        halo(c, X, Y, 260 * q, "#ff6fae", 0.5 * v + 0.35 * A.M.coup);
        for (let i = 0; i < 4; i++) {
          const k = (t * 0.42 + i / 4) % 1;
          c.lineWidth = 7 * (1 - k) + 1;
          c.strokeStyle = `rgba(255,140,190,${0.5 * v * (1 - k)})`;
          rond(c, X, Y, (70 + k * 210) * q);
          c.stroke();
        }
      },
      cam(m, t, v) {
        m.y = Y;
        m.z += 0.045 * v;
      },
      /* ses yeux dans le noir, puis les amis que c'était */
      dessus(c, t) {
        if (W.l > 0.02) {
          W.place(c, PO.x, PO.y, t, pr ? 0.25 : 1);
          W.dessin(c, t);
        }
        for (const e of RG) {
          if (e.a < 0.02 || e.k > 3.4) continue;
          const u = cl(e.k * 2.5),
            b = e.ok || CALME ? 1 : (t * 0.6 + rnd(e.i)) % 1 < 0.05 ? 0.1 : 1,
            x = e.x + Math.sin(e.k * 1.5 + e.i) * 10 * u,
            y = e.y - e.k * 14;
          c.save();
          c.globalAlpha *= e.a * cl((3.4 - e.k) * 1.4);
          if (u < 1) regard(c, x, y, q, e.o * b * (1 - u), X, Y);
          if (u > 0.02) {
            c.globalAlpha *= u;
            halo(c, x, y, 44 * q, ["#ffd98a", "#9ff0d8", "#ffb0d0"][e.i % 3], 0.7);
            if (e.i % 3 === 2) meduse(c, x, y, 13 * q, "#ffc4e0", t + e.i);
            else poisson(c, x, y, 1.35 * q, ["#ffc76b", "#8cf0c0"][e.i % 3], x > X ? PI : 0, t + e.i);
          }
          c.restore();
        }
      },
      corps(c, t) {
        gardienHonte(c, X, Y + Math.sin(t * 1.3) * 5, R, { k: g.calme, vo, h: [...BR], ri: A.ri, px, py, tr: cl(sur * 1.4 - 0.3) }, t);
        for (const e of E) {
          const [lv] = raccord("e" + e.i, [e.lv]);
          tache(
            c,
            e.x + Math.sin(t * 0.6 + e.i) * 6,
            e.y + Math.cos(t * 0.5 + e.i * 2) * 5,
            104 * q * e.k * (1.16 - 0.16 * lv),
            0.97 * cl(lv * 1.1) * (1 - 0.45 * e.v),
          );
        }
        if (A.ph === 2 && sur > 0.05) for (let i = 0; i < 3; i++) tache(c, X + (i - 1) * 60 * q, Y + 30 * q, 90 * q, 0.55 * sur);
        /* les ondes : claires quand elles aident, roses quand elles l'effraient */
        for (const w of ON) {
          const a = 1 - w.r / 330;
          c.strokeStyle = w.v ? `rgba(170,240,255,${0.85 * a})` : `rgba(255,170,170,${0.7 * a})`;
          c.lineWidth = 3.4;
          rond(c, w.x, w.y, w.r);
          c.stroke();
          if (w.v && w.r > 22) {
            c.lineWidth = 1.6;
            rond(c, w.x, w.y, w.r - 14);
            c.stroke();
          }
        }
      },
    };
  });

/* La Honte : elle danse, heureuse, toute seule. Des yeux s'ouvrent autour d'elle. Elle se cache le visage, puis tout son corps */
SCENES.honte = (V, g) => {
  const { D, q } = g.A,
    { X, Y } = D.ou,
    H = V.H,
    B = regardent(g, 0.35),
    { z, star } = B,
    /* où, et quand chaque paire d'yeux s'ouvre */
    YE = [
      [62, 0.185, 2],
      [340, 0.17, 2.25],
      [46, 0.52, 2.45],
      [354, 0.5, 2.6],
      [124, 0.655, 2.75],
      [284, 0.65, 2.85],
    ],
    mv = CALME ? 0 : 1;
  let o1 = 0.9,
    h = 0,
    e = 0,
    k = 1,
    fige = 0,
    px = 0,
    r = 0,
    y = 0,
    t1 = 0;
  const etat = () => ({
    o: o1,
    h,
    e,
    k,
    r,
    y,
    m: t1 < 5.9 ? { px, py: lerp(0, 0.2, fige), b: lerp(1, -0.9, fige), rire: t1 < 2.1 ? 1 : 0, o: 1, s: fige, j: 1 } : null,
  });
  return {
    d: 6.6,
    z,
    star,
    maj(dt, t, passe) {
      t1 = t;
      for (const [a, n] of [
        [0.25, 4],
        [0.7, 6],
        [1.15, 5],
        [1.6, 7],
      ])
        if (passe(a)) Son.note(n, 0.07, 0.8);
      if (passe(2)) Son.note(2, 0.06, 0.5);
      if (passe(2.85)) Son.note(0, 0.09, 1);
      if (passe(3.9)) {
        Son.note(1, 0.09, 1.6);
        Son.ploc();
      }
      const da = 1 - part(t, 2, 2.6),
        ry = Math.sin(t * 6.9);
      r = ry * 0.15 * da * mv;
      y = Math.abs(ry) * 13 * q * da * mv;
      fige = vers(fige, t > 2.5 ? 1 : 0, 8, dt);
      px = vers(px, t < 2.3 ? 0 : t < 2.75 ? -1 : t < 3.2 ? 1 : -0.3, 9, dt);
      o1 = vers(o1, t < 2.5 ? 0.85 + 0.15 * ry : 0, 5, dt);
      h = vers(h, t > 3.15 ? 1 : 0, 3.6, dt);
      e = t > 3.9 ? Math.min(1, e + dt / 1.5) : 0;
      k = vers(k, t < 2.5 ? 1 : 0, t > 3 ? 3 : 1.6, dt);
      z.f = t < 2.2 ? "ok" : t < 3 ? "oh" : "oups";
      B.va(t, 4.9, 6.3, 122);
      if (t < 2.2) z.y -= Math.abs(ry) * 5 * mv;
    },
    prend: () => D.prend(etat()),
    dessin(c, t, T1) {
      /* ses petites bulles de fête */
      if (t < 2.6)
        for (let i = 0; i < 5; i++) {
          const u = (t * 0.5 + i / 5) % 1;
          halo(
            c,
            X + (rnd(i) - 0.5) * 210 * q,
            Y + (70 - 190 * u) * q,
            9 * q,
            ["#ffc4ea", "#ffe39a", "#9ff0ff"][i % 3],
            Math.sin(u * PI) * (1 - part(t, 1.9, 2.5)),
          );
        }
      D.scene(c, CALME ? 0.6 : T1, etat());
      for (const [x, yy, a] of YE) {
        const n = cl((t - a) * 5) * cl((5.8 - t) * 3),
          b = !CALME && (t * 0.7 + rnd(x)) % 1 < 0.06 ? 0.12 : 1;
        c.save();
        c.globalAlpha *= cl(n * 1.4);
        regard(c, x, yy * H, q, n * b, X, Y);
        c.restore();
      }
    },
  };
};
