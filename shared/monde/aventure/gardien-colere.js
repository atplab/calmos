/* Aventure, le gardien du chapitre 4 : la Colère, un volcan sous la banquise. On éteint ses bulles, on perce les trois plus grosses,
   on fait monter l'eau froide, puis on prend du recul : ce n'était qu'une bulle. */
/* o = { k: apaisé, gv: il gronde, froid: 1 quand sa lave est devenue de la neige, eu: à quel point on a pris du recul, ri, seul: sans son mont }
   HT = sa hauteur, BY = la ligne de son pied */
function gardienColere(c, X, BY, HT, o, t, pal) {
  [X, BY, HT, o] = raccord(0, [X, BY, HT, o]);
  const q = HT / 176,
    k = o.k,
    h = 1 - k,
    gv = o.gv || 0,
    froid = o.froid || 0,
    chaud = 1 - froid,
    eu = o.eu || 0,
    CY0 = BY - HT,
    sc = lerp(1, 0.42, eu),
    x = X + Math.sin(t * 31) * 3 * h * (0.4 + gv),
    y0 = BY - HT * 0.5,
    n0 = 39 * q,
    mb = lerp(150, 98, eu) * q,
    bas = lerp(20, 8, eu) * q,
    roc = enDecor(() => teinter(mix(pal.r, pal.t, 0.12))) /* la couleur du mont, telle que le décor la peint */,
    col = mix("#e2452c", "#86bfe4", 0.25 * k + 0.75 * froid),
    deg1 = (a, b, L, vert = 1) => {
      const f = vert ? c.createLinearGradient(0, a, 0, b) : c.createLinearGradient(a, 0, b, 0);
      for (const [u, z] of L) f.addColorStop(u, z);
      return f;
    };
  if (eu > 0.02) halo(c, X, y0, 250 * q, "#c8f0ff", 0.5 * eu);
  c.save();
  c.translate(X, y0);
  c.scale(sc, sc);
  c.translate(-X, -y0);
  halo(c, X, BY - HT * 0.55, 190 * q, "#ff6a3a", 0.6 * chaud);
  halo(c, X, BY - HT * 0.55, 190 * q, "#bfe9ff", 0.6 * froid);
  if (chaud > 0.02) {
    /* sa chaleur sur le sol */
    c.save();
    c.translate(X, BY + 16 * q);
    c.scale(1, 0.24);
    halo(c, 0, 0, 176 * q, "#ff7a3a", 0.75 * chaud * (0.85 + 0.15 * Math.sin(t * 3)));
    c.restore();
    /* la fumée : des volutes molles, sans contour */
    for (let i = 0; i < 9; i++) {
      const u = (t * 0.2 + i / 9) % 1,
        r = (24 + u * 46) * q;
      halo(
        c,
        x + (Math.sin(u * 4.2 + t * 0.35) * 20 * u + (rnd(i) - 0.5) * 26 * u) * q,
        CY0 - 6 - u * 104 * q,
        r,
        u < 0.25 ? "#963a3a" : "#5c3056",
        Math.sin(Math.pow(u, 0.7) * PI) * 0.6 * chaud,
      );
    }
  }
  const flanc = () => {
    c.beginPath();
    c.moveTo(x - mb, BY + bas);
    c.bezierCurveTo(x - mb * 0.72, BY - 2 * q, x - 84 * q, BY - HT * 0.17, x - 69 * q, BY - HT * 0.4);
    c.bezierCurveTo(x - 61 * q, BY - HT * 0.53, x - 60 * q, BY - HT * 0.6, x - 53 * q, BY - HT * 0.72);
    c.bezierCurveTo(x - 47 * q, BY - HT * 0.83, x - 43 * q, BY - HT * 0.92, x - n0, CY0);
    c.lineTo(x + n0, CY0);
    c.bezierCurveTo(x + 42 * q, BY - HT * 0.88, x + 50 * q, BY - HT * 0.8, x + 56 * q, BY - HT * 0.66);
    c.bezierCurveTo(x + 61 * q, BY - HT * 0.55, x + 60 * q, BY - HT * 0.5, x + 72 * q, BY - HT * 0.35);
    c.bezierCurveTo(x + 88 * q, BY - HT * 0.14, x + mb * 0.74, BY - 2 * q, x + mb, BY + bas);
    c.quadraticCurveTo(x, BY + bas + lerp(6, 26, eu) * q, x - mb, BY + bas);
    c.closePath();
  };
  flanc();
  P(c, col, CY0, BY + 10, { nr: 1, o: 4, b: [x - mb, CY0, 2 * mb, HT], p: 13 });
  c.save();
  flanc();
  c.clip();
  sansOmbre(c);
  /* le relief : un flanc éclairé, l'autre dans l'ombre, et des plis de roche */
  c.fillStyle = deg1(
    x - 90 * q,
    x + 104 * q,
    [
      [0, "rgba(255,222,180,.24)"],
      [0.42, "rgba(255,222,180,0)"],
      [0.56, "rgba(38,8,54,0)"],
      [1, "rgba(38,8,54,.42)"],
    ],
    0,
  );
  c.fillRect(x - mb, CY0 - 10, 2 * mb, HT + 60 * q);
  c.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.6) / 7,
      yy = CY0 + HT * u,
      w = lerp(44, 118, u * u) * q,
      d = i % 2 ? 1 : -1;
    c.lineWidth = lerp(5, 10, u) * q;
    c.strokeStyle = `rgba(52,10,48,${0.055 * (1 - eu * 0.5)})`;
    c.beginPath();
    c.moveTo(x + d * w, yy - 9 * q);
    c.quadraticCurveTo(x + d * w * 0.8, yy + 7 * q, x + d * w * 0.46, yy + 5 * q);
    c.stroke();
  }
  /* le grain de la roche : presque rien quand il brûle, bien visible une fois refroidi */
  {
    const ar = lerp(0.2, 0.46, froid),
      cl0 = teinter(mix("#ffb27a", "#e4f4ff", froid)),
      so = teinter(mix("#5a1030", "#28407e", froid));
    c.save();
    c.globalAlpha *= ar;
    c.drawImage(moire(), x - mb * 1.04, CY0 - HT * 0.1, 2.08 * mb, HT * 1.3);
    c.restore();
    c.save();
    c.globalAlpha *= lerp(0.16, 0.72, froid);
    for (let i = 0; i < 34; i++) {
      const u = 0.12 + 0.84 * rnd(i * 3 + 5),
        w = lerp(48, 124, u * u) * q,
        d = (rnd(i * 7 + 2) * 2 - 1) * w,
        yy = CY0 + HT * u,
        l = (3 + rnd(i + 60) * 8) * q;
      if (Math.abs(d) < 46 * q && u > 0.44 && u < 0.86) continue; /* rien sur son visage */
      ell(c, x + d, yy + 1.4 * q, l, l * 0.42, 0.5 * Math.sign(d));
      c.fillStyle = al(so, 0.13);
      c.fill();
      ell(c, x + d - 0.8 * q, yy - 0.6 * q, l * 0.86, l * 0.3, 0.5 * Math.sign(d));
      c.fillStyle = al(cl0, 0.13);
      c.fill();
    }
    /* deux longues arêtes, éclairées d'un côté */
    for (const [a, b, d, e1] of [
      [-24, 0.16, -78, 0.74],
      [22, 0.2, 92, 0.86],
      [-34, 0.3, -112, 0.96],
    ]) {
      const L = (o) => () => {
        c.beginPath();
        c.moveTo(x + (a + o) * q, CY0 + HT * b);
        c.quadraticCurveTo(x + (a * 1.7 + o) * q, CY0 + HT * lerp(b, e1, 0.62), x + (d + o) * q, CY0 + HT * e1);
      };
      ombreD(c, L(4), 13 * q, so, 0.16);
      ombreD(c, L(-3), 9 * q, cl0, 0.15, 4);
    }
    c.restore();
  }
  /* les fissures : fines, elles s'élargissent vers le bas et restent sur la roche */
  const co = mix("#ffc24a", "#e9fbff", froid),
    pul = 0.72 + 0.28 * Math.sin(t * 3.4) * chaud;
  for (const [l, a] of froid > 0.5
    ? [
        [13, 0.05],
        [9, 0.06],
        [5.5, 0.09],
        [1, 0.8],
      ]
    : [
        [11, 0.22],
        [1, 1],
      ]) {
    c.strokeStyle = al(co, a * pul);
    for (const L of FISSURES)
      for (let i = 1; i < L.length; i++) {
        c.lineWidth = (l > 2 ? l : lerp(4.2, 1.4, i / L.length)) * q;
        c.beginPath();
        c.moveTo(x + L[i - 1][0] * q, CY0 + L[i - 1][1] * q);
        c.lineTo(x + L[i][0] * q, CY0 + L[i][1] * q);
        c.stroke();
      }
  }
  /* son pied se fond dans la roche du mont */
  if (!o.seul) {
    c.fillStyle = deg1(BY - HT * 0.24, BY + bas, [
      [0, al(roc, 0)],
      [0.55, al(roc, 0.5 * (1 - eu))],
      [1, al(roc, 1 - eu)],
    ]);
    c.fillRect(x - mb - 4, BY - HT * 0.25, 2 * mb + 8, HT * 0.5);
  }
  c.restore();
  c.save();
  c.beginPath();
  c.rect(x - mb - 9, CY0, 2 * mb + 18, HT * 0.78);
  c.clip();
  flanc();
  c.lineWidth = 1.5;
  c.strokeStyle = deg1(CY0, BY - HT * 0.2, [
    [0, `rgba(255,240,220,${lerp(0.42, 0.12, froid)})`],
    [1, "rgba(255,240,220,0)"],
  ]);
  c.stroke();
  c.restore();
  /* la lave déborde du cratère ; une fois froide, c'est de la neige */
  const nappe = (L, w, mv) => {
    const n = L.length,
      a0 = -n0 * w,
      pa = (2 * n0 * w) / n;
    c.beginPath();
    c.moveTo(x + a0, CY0 - 1);
    L.forEach((l, i) => {
      const xa = x + a0 + i * pa,
        xb = xa + pa,
        y1 = CY0 + (l + (mv ? Math.sin(t * 1.3 + i * 2) * 3 : 0)) * q,
        ev = (i - (n - 1) / 2) * l * 0.075 * q;
      c.bezierCurveTo(xa + ev * 0.6, y1 * 0.6 + CY0 * 0.4, xa + ev, y1 + 5 * q, xa + pa / 2 + ev, y1 + 5 * q);
      c.bezierCurveTo(xb + ev, y1 + 5 * q, xb + ev * 0.6, y1 * 0.6 + CY0 * 0.4, xb, CY0 + 9 * q);
    });
    c.lineTo(x - a0, CY0 - 1);
    c.quadraticCurveTo(x, CY0 + 14 * q, x + a0, CY0 - 1);
    c.closePath();
  };
  if (chaud > 0.02) {
    c.save();
    c.globalAlpha *= cl(chaud * 2.2);
    halo(c, x, CY0 + 14 * q, 82 * q, "#ff9a3a", 0.75);
    nappe([26, 50, 19, 34, 62, 24], 1.03, 1);
    c.fillStyle = deg1(CY0, CY0 + 70 * q, [
      [0, "#fff0a0"],
      [0.35, "#ffc04a"],
      [1, "#ff7f38"],
    ]);
    c.fill();
    c.restore();
  }
  ell(c, x, CY0, n0 * 1.07, 12 * q);
  P(c, mix("#b8402c", "#f4fcff", froid), CY0 - 12, CY0 + 12, { nr: 1 });
  sansOmbre(c);
  ell(c, x, CY0 + 1, n0 * 0.86, 8.4 * q);
  c.fillStyle = mix("#ffd060", "#a9e2ff", froid);
  c.fill();
  ell(c, x, CY0 + 2.4 * q, n0 * 0.62, 5 * q);
  c.fillStyle = mix("#fff6c0", "#c6ecff", froid);
  c.fill();
  if (froid > 0.45) {
    c.save();
    c.globalAlpha *= (froid - 0.45) / 0.55;
    nappe([20, 34, 17, 26, 38, 18], 1.09, 0);
    c.fillStyle = deg1(CY0, CY0 + 42 * q, [
      [0, "#ffffff"],
      [0.5, "#eef8ff"],
      [1, "#b9dbf4"],
    ]);
    c.fill();
    c.save();
    c.clip();
    ombreD(c, () => nappe([20, 34, 17, 26, 38, 18], 1.09, 0), 9 * q, "#7fb0dc", 0.3);
    for (let i = 0; i < 16; i++) {
      rond(c, x + (rnd(i + 11) * 2 - 1) * n0, CY0 + (6 + rnd(i + 31) * 26) * q, (0.5 + rnd(i + 51) * 0.8) * q);
      c.fillStyle = "rgba(255,255,255,.9)";
      c.fill();
    }
    c.restore();
    c.restore();
  }
  c.save();
  c.translate(x, BY - HT * 0.36);
  visage(c, 74 * q, {
    e: 0.34,
    y: -0.1,
    r: 0.2,
    pu: lerp(0.4, 0.56, k),
    s: k < 0.62 ? -1.15 * (1 - k / 0.62) : 0,
    b: lerp(-0.9, 1, k),
    bo: froid < 0.5 ? h * (0.35 + 0.65 * gv) : 0,
    rire: o.ri || 0,
    j: cl(k * 2 - 1),
    my: 0.38,
    o: 1,
  });
  c.restore();
  if (eu > 0.02) {
    const r = HT * 0.94;
    c.save();
    c.globalAlpha *= cl(eu * 3);
    bulle(c, X, y0, r, 1);
    c.lineWidth = 4 / sc;
    c.strokeStyle = "rgba(255,255,255,.55)";
    rond(c, X, y0, r);
    c.stroke();
    c.restore();
  }
  c.restore();
  if (o.seul) return;
  /* la crête du mont passe devant son pied : la même matière que le mont du décor, donc peinte comme lui */
  const D0 = DEC;
  DEC = ST === "laine" ? 0 : 1;
  c.save();
  c.globalAlpha *= 1 - eu;
  c.beginPath();
  c.rect(X - 152 * q, BY - 30 * q, 304 * q, 112 * q);
  c.clip();
  c.beginPath();
  c.moveTo(X - 196 * q, BY + 190 * q);
  for (let i = 0; i <= 56; i++) {
    const x1 = (i / 56 - 0.5) * 392 * q,
      u = Math.abs(x1) / (150 * q);
    c.lineTo(X + x1, BY + (10 + Math.pow(u, 1.8) * 46 + Math.sin(x1 * 0.09 + 1) * 2.2 + Math.sin(x1 * 0.043) * 3) * q);
  }
  c.lineTo(X + 196 * q, BY + 190 * q);
  c.closePath();
  P(c, mix(pal.r, pal.t, 0.12), BY, o.bas || BY + 280 * q, { nr: 1, o: 0, b: [X - 196 * q, BY, 392 * q, 96 * q], p: 12 });
  c.restore();
  for (const [a, b, l, hh, n] of EBOULIS) rocher(c, X + a * q, BY + (b - 1) * q, l * q, hh * q, mix(pal.r, pal.t, 0.2), n);
  DEC = D0;
  if (chaud > 0.02) {
    c.save();
    c.translate(X, BY + 16 * q);
    c.scale(1, 0.2);
    halo(c, 0, 0, 190 * q, "#ff8a4a", 0.6 * chaud * (1 - eu) * (0.85 + 0.15 * Math.sin(t * 3)));
    c.restore();
  }
  /* de grands cercles calmes, quand on a pris du recul */
  if (eu > 0.02) {
    for (let i = 0; i < 4; i++) {
      c.lineWidth = 2;
      c.strokeStyle = `rgba(225,246,255,${eu * (0.4 - i * 0.07)})`;
      rond(c, X, y0, (96 + i * 46) * q * lerp(0.6, 1, eu) + Math.sin(t * 0.9 - i) * 5);
      c.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const a = i * 0.63 + t * 0.06,
        r = (120 + (i % 4) * 30) * q;
      bulle(c, X + Math.cos(a) * r, y0 + Math.sin(a) * r * 0.95, (5 + (i % 3) * 5) * q, eu * 0.8);
    }
  }
}
const enDecor = (fn) => {
  const D0 = DEC;
  DEC = ST === "laine" ? 0 : 1;
  const r = fn();
  DEC = D0;
  return r;
};
/* le mont d'où il sort : il monte du fond, d'un bord à l'autre */
function montColere(c, V, p, BY, q) {
  const { H, L, R } = V;
  for (const [k, dy, e] of [
    [1.25, 18, 0.3],
    [1, 4, 0.12],
  ]) {
    c.beginPath();
    c.moveTo(L - 90, H + V.BL);
    for (let x = L - 90; x <= R + 90; x += 8) {
      const u = Math.abs(x - 200) / (120 * q * k);
      c.lineTo(x, Math.min(H * 0.97, BY + (dy + Math.pow(u, 1.55) * 40 + Math.sin(x * 0.045 + k * 3) * 3.4 + Math.sin(x * 0.11 + k) * 1.8) * q));
    }
    c.lineTo(R + 90, H + V.BL);
    c.closePath();
    P(c, mix(p.r, p.t, e), BY, H * 1.05, { nr: 1, o: 4, b: [L, BY, R - L, H * 0.4], p: 12 });
  }
  /* des bosses douces, à peine éclairées */
  for (const [x, y, a, b, k] of [
    [-74, 128, 92, 26, 0.16],
    [84, 148, 104, 30, 0.14],
    [-6, 200, 130, 30, 0.12],
  ]) {
    c.save();
    c.translate(200 + x * q, BY + y * q);
    c.scale(1, b / a);
    halo(c, 0, 0, a * q, "#9cc4e6", k * 1.4);
    c.restore();
  }
  for (const [x, y, a, b, n] of [
    [-184, 76, 30, 15, 2],
    [188, 82, 34, 17, 8],
  ])
    rocher(c, 200 + x * q, BY + y * q, a * q, b * q, mix(p.r, p.t, 0.2), n);
}
const EBOULIS = [
  [-128, 24, 24, 12, 4],
  [-96, 21, 15, 9, 7],
  [-62, 25, 11, 6, 3],
  [60, 24, 13, 7, 5],
  [98, 22, 20, 11, 2],
  [130, 27, 16, 9, 9],
];
const FISSURES = [
  [
    [-88, 158],
    [-77, 147],
    [-79, 135],
    [-69, 122],
    [-70, 111],
  ],
  [
    [-77, 147],
    [-66, 145],
    [-61, 138],
  ],
  [
    [84, 156],
    [76, 143],
    [80, 131],
    [70, 117],
    [72, 104],
  ],
  [
    [76, 143],
    [66, 140],
    [63, 133],
  ],
];

JEUX.colere = (V, o = {}) =>
  Garde(V, o, (A) => {
    const { H, q, g, fx } = A,
      X = 200,
      HT = 176 * q,
      BY = H * 0.64,
      CY0 = BY - HT,
      PL = Math.max(64, H * 0.13) /* sous la glace : rien ne monte plus haut */,
      N = 8,
      T0 = H * 0.93 /* l'eau froide, tout en bas */,
      SEP = [0.42, 0.78] /* où sa chaleur la repousse */,
      TN = Tenue(T("Retiens ton souffle et prends du recul."), 1.9),
      GE = []; /* les trois grosses bulles */
    let B = [],
      ne = 0,
      att = 0.4,
      n = 0,
      W = T0,
      WV = T0,
      cran = 0,
      but = null,
      u = 0,
      eu = 0,
      gr = 0,
      gv = 0,
      po = 0,
      np = 0,
      ng = 0,
      nt = 0,
      wg = 0.2;
    A.zx = 74;
    A.zy = H * 0.84;
    Object.assign(g.star, { x: 330, y: H * 0.86 });
    const haut = CY0 - 16 * q,
      lave = () => cl((W - haut) / (BY - haut)),
      touche = (d) => {
        let m = 34,
          b = null;
        for (const e of B) {
          const l = Math.hypot(e.x - d.x, e.y - d.y) - e.r;
          if (!e.f && l < m) {
            m = l;
            b = e;
          }
        }
        if (!b) return 0;
        b.f = 0.001;
        n++;
        Son.note(n % 7, 0.1, 0.8);
        fx.pop(b.x, b.y, 8, 80, 4);
        return 1;
      },
      /* une énorme bulle de lave : trois, quatre puis cinq touchers. Elle rapetisse à chacun */
      grosse = () => GE.find((e) => !e.f && e.t > 0.35),
      cogne = () => {
        const e = grosse();
        if (!e) return;
        e.c--;
        e.k = 1;
        nt++;
        Son.note(1 + (nt % 6), 0.12, 0.9);
        fx.pop(e.x + (rnd(nt) - 0.5) * e.r, e.y + (rnd(nt + 3) - 0.5) * e.r, 9, 110, 5);
        if (e.c <= 0) {
          e.f = 0.001;
          gr = 1;
          fx.pop(e.x, e.y, 18, 190, 7);
          Son.note(5 + ng, 0.13, 1.6);
          reagit(g, "ok", 0.9);
        }
      },
      ligne = (c, t) => {
        for (let x = V.L - 8; x <= V.R + 8; x += 10)
          c[x === V.L - 8 ? "moveTo" : "lineTo"](x, W + Math.sin(x * 0.03 + t * 1.6) * 4 + Math.sin(x * 0.012 - t) * 4);
      };
    return {
      forts: [0.5, 0.78, 1, 0.3],
      ton: ["#b8483c", "#48143a"],
      dit: T("« Il gronde, il bouillonne. »"),
      lecon: T("La colère n’est qu’une bulle. Le calme se trouve toujours autour."),
      ou: { X, CY: CY0, HT },
      fixe: (c) => montColere(c, V, o.pal, BY, q),
      /* pour sa courte scène d'avant : p dit où il en est */
      scene(c, t, p) {
        visage.m = p.m;
        try {
          gardienColere(c, X, BY, HT, { k: p.k, gv: p.gv, bas: H * 1.05 }, t, o.pal);
        } finally {
          visage.m = null;
        }
      },
      P: [
        /* ses bulles montent : les toucher avant qu'il déborde */
        {
          bas(d) {
            if (!touche(d)) gr = 0.5;
          },
          bouge: touche,
          maj(dt) {
            A.zf = "oups";
            att -= dt;
            if (att < 0 && ne < N && B.filter((e) => !e.f).length < 5) {
              att = 0.75;
              ne++;
              gr = 1;
              B.push({ x: X, y: CY0 - 6, vx: (rnd(ne * 3) - 0.5) * 190, r: (17 + rnd(ne) * 8) * q, f: 0, i: ne, t: 0 });
            }
            return n / N;
          },
          reste: 1,
          dessin(c, t) {
            for (const e of B) {
              const k = e.f,
                y = e.y,
                r = e.r * doux(0.1 + e.t * 3.4);
              if (k > 1) continue;
              if (k < 0.5) {
                const a = 1 - k * 2;
                halo(c, e.x, y, r * 2.5, "#ff8a4a", 0.75 * a);
                c.save();
                c.globalAlpha *= a;
                rond(c, e.x, y, r * (1 + Math.sin(t * 9 + e.i) * 0.05));
                P(c, "#ff7a45", y - r, y + r);
                rond(c, e.x - r * 0.25, y + r * 0.2, r * 0.55);
                c.fillStyle = "rgba(255,214,110,.75)";
                c.fill();
                ell(c, e.x - r * 0.36, y - r * 0.46, r * 0.24, r * 0.13, -0.6);
                c.fillStyle = "rgba(255,255,255,.8)";
                c.fill();
                c.restore();
              }
              if (k > 0)
                for (let i = 0; i < 5; i++) {
                  const a = (i / 5) * TAU + e.i,
                    l = r * (0.4 + k * 1.7);
                  bulle(c, e.x + Math.cos(a) * l, y + Math.sin(a) * l - k * 18, r * 0.3 * (1 - k * 0.6), 1 - k);
                }
            }
          },
          indice: (k) => {
            const b = B.filter((e) => !e.f && e.t > 0.5).sort((a, b) => a.y - b.y)[0];
            return b ? { x: b.x, y: b.y + 4, p: k % 0.34 > 0.1 && k % 0.34 < 0.2 ? 1 : 0 } : null;
          },
        },
        /* trois grosses bulles, de plus en plus dures */
        {
          bas(d) {
            const e = grosse();
            if (e && Math.hypot(d.x - e.x, d.y - e.y) < e.r * 1.5 + 30) cogne();
            else gr = 0.5;
          },
          maj(dt) {
            A.zf = "oups";
            if (ng < 3 && GE.every((e) => e.f)) {
              wg -= dt;
              if (wg <= 0) {
                wg = 0.7;
                ng++;
                A.sursaute(0.9);
                gr = 1;
                const r = (40 + ng * 8) * q;
                GE.push({ x: X, y: CY0 - 4, r0: r, r, c: 2 + ng, c0: 2 + ng, t: 0, k: 0, f: 0, i: ng });
              }
            }
            return GE.reduce((s, e) => s + (e.f ? 1 : 0.8 * (1 - e.c / e.c0)), 0) / 3;
          },
          reste: 1,
          pause: 1.8,
          dessin(c, t) {
            for (const e of GE) {
              if (e.f > 1) continue;
              const a = e.f ? 1 - e.f : 1,
                y = e.y,
                r = e.r * doux(Math.min(1, e.t * 1.7)) * (1 + 0.03 * Math.sin(t * 13) + 0.09 * e.k);
              if (e.f) {
                for (let i = 0; i < 10; i++) {
                  const b = (i / 10) * TAU,
                    l = e.r * (0.5 + e.f * 1.9);
                  bulle(c, e.x + Math.cos(b) * l, y + Math.sin(b) * l - e.f * 40, e.r * (0.26 - 0.1 * e.f) * (0.7 + rnd(i) * 0.6), a);
                }
                continue;
              }
              halo(c, e.x, y, r * 2.2, "#ff7a3a", 0.85);
              rond(c, e.x, y, r);
              P(c, "#ff6a3c", y - r, y + r, { o: 4 });
              for (const [m, n, u, col] of [
                [-0.3, 0.25, 0.42, "rgba(255,214,110,.75)"],
                [0.38, -0.1, 0.24, "rgba(255,214,110,.6)"],
                [0.1, 0.52, 0.2, "rgba(255,232,150,.7)"],
              ]) {
                rond(c, e.x + m * r + Math.sin(t * 2 + n) * 2, y + n * r, r * u);
                c.fillStyle = col;
                c.fill();
              }
              ell(c, e.x - r * 0.4, y - r * 0.5, r * 0.24, r * 0.12, -0.6);
              c.fillStyle = "rgba(255,255,255,.8)";
              c.fill();
              for (let i = 0; i < e.c0; i++) perle(c, e.x + (i - (e.c0 - 1) / 2) * 20, y + r + 20, 5.5, i < e.c0 - e.c ? "#ffe39a" : "#a8707a");
            }
          },
          indice: (k) => {
            const e = grosse();
            return e ? { x: e.x + 6, y: e.y + 6, p: k % 0.25 > 0.09 && k % 0.25 < 0.18 ? 1 : 0 } : null;
          },
        },
        /* le plus fort : l'eau froide monte, et deux fois sa chaleur la repousse */
        {
          bas(d) {
            but = { y: d.y, w: WV };
          },
          bouge(d) {
            if (po > 0 || !but) but = { y: d.y, w: WV };
            else WV = cl(but.w + (d.y - but.y) * 1.8, haut - 26, H * 0.95);
          },
          haut() {
            but = null;
          },
          maj(dt) {
            const p = cl((T0 - W) / (T0 - haut));
            if (np < 2 && p > SEP[np] && po <= 0) {
              np++;
              po = 0.75;
              gr = 1;
              A.sursaute(1);
            }
            if (po > 0) {
              po -= dt;
              WV = Math.min(T0, WV + H * 0.36 * dt);
              cran = Math.min(cran, Math.floor(p * 5));
              if (but && A.dg) but = { y: A.dg.y, w: WV };
            }
            /* ce qui est gagné reste : sans le doigt, l'eau ne redescend que d'un cran */
            if (!but) WV = Math.min(WV + dt * 16, T0 - (cran / 5) * (T0 - haut));
            W += cl(vers(W, WV, 7, dt) - W, -430 * dt, 430 * dt);
            const k = Math.floor(p * 5);
            if (k > cran) {
              cran = k;
              Son.note(1 + k, 0.1, 1.2);
            }
            A.zf = p > 0.6 ? "ok" : "n";
            return p;
          },
          fini() {
            but = null;
          },
          reste: 1,
          dessin(c, t) {
            if (W > T0 - 4 && A.ph < 2) return;
            const a = Math.max(A.v[2], A.ph > 2 || (A.rep && A.ph === 2) ? 1 : 0) * (1 - eu);
            if (a < 0.02) return;
            c.save();
            c.globalAlpha *= a;
            const f = c.createLinearGradient(0, W, 0, W + 260);
            f.addColorStop(0, "rgba(190,236,255,.62)");
            f.addColorStop(1, "rgba(90,170,226,.3)");
            c.beginPath();
            ligne(c, t);
            c.lineTo(V.R + 9, H + V.BL);
            c.lineTo(V.L - 9, H + V.BL);
            c.closePath();
            c.fillStyle = f;
            c.fill();
            c.lineWidth = 3.6;
            c.strokeStyle = "rgba(255,255,255,.85)";
            c.beginPath();
            ligne(c, t);
            c.stroke();
            /* des flocons dans l'eau */
            c.strokeStyle = "rgba(255,255,255,.55)";
            c.lineWidth = 1.7;
            for (let i = 0; i < 9; i++) {
              const x = V.L + ((i * 53 + t * 9) % (V.R - V.L)),
                y = W + 24 + ((i * 37) % 90);
              c.beginPath();
              for (let k = 0; k < 3; k++) {
                const b = i + t * 0.3 + (k * PI) / 3;
                c.moveTo(x - Math.cos(b) * 6, y - Math.sin(b) * 6);
                c.lineTo(x + Math.cos(b) * 6, y + Math.sin(b) * 6);
              }
              c.stroke();
            }
            /* la vapeur, là où le chaud et le froid se touchent */
            const fort = po > 0;
            if ((W < BY || fort) && A.v[2] > 0.1)
              for (let i = 0; i < (fort ? 20 : 6); i++) {
                const k = (t * (fort ? 1.5 : 0.7) + i / 6 + rnd(i)) % 1,
                  x = X + ((i % 6) - 2.5 + rnd(i + 3)) * (fort ? 44 : 26) * q;
                bulle(c, x + Math.sin(k * 7 + i) * 8, W - k * (fort ? 130 : 60), 3 + k * (fort ? 11 : 6), (1 - k) * A.v[2]);
              }
            c.restore();
          },
          avant(c, t) {
            const a = A.v[2] * (A.dg ? 0 : 1);
            if (a < 0.02) return;
            c.lineWidth = 5;
            c.lineCap = c.lineJoin = "round";
            c.strokeStyle = "#ffffff";
            for (let i = 0; i < 3; i++) {
              const k = CALME ? i / 3 : (t * 0.7 + i / 3) % 1,
                y = W - 26 - k * 46;
              c.save();
              c.globalAlpha *= Math.sin(k * PI) * 0.9 * a;
              c.beginPath();
              c.moveTo(346, y + 7);
              c.lineTo(356, y - 4);
              c.lineTo(366, y + 7);
              c.stroke();
              c.restore();
            }
          },
          indice: (k) => {
            const y = Math.min(W + 12, H * 0.94);
            return GLI(k, 300, y, 300, y - H * 0.34);
          },
        },
        /* prendre du recul : il rapetisse dans une bulle, le calme est tout autour */
        {
          lent: 1.5,
          debut() {
            TN.montre();
          },
          demo: () => TN.actif,
          tenue: TN,
          bas(d) {
            TN.bas(d);
            u = Math.min(1, u + 0.03);
          },
          bouge(d) {
            TN.bouge(d);
          },
          haut() {
            TN.haut(TN.duree < 0.3);
            if (TN.mot()) g.mot = TN.mot();
            Son.tenu("i", 0, 0);
          },
          maj(dt) {
            TN.maj(dt);
            if (A.dg && TN.duree > 0) {
              u = Math.min(1, u + dt / 3.8);
              Son.tenu("i", 260 - u * 110, 0.035);
            }
            A.zf = u > 0.4 ? "ok" : "n";
            if (u >= 1) Son.tenu("i", 0, 0);
            return u;
          },
          fini() {
            TN.haut();
          },
          avant(c) {
            if (A.dg) TN.cercle(c, u);
            else TN.main(c, X + 84 * q, BY - 46 * q);
          },
          indice: (k) => ({ x: X + 84 * q, y: BY - 46 * q, p: k > 0.14 && k < 0.9 ? 1 : 0 }),
        },
      ],
      maj(dt, t) {
        eu = vers(eu, doux(u), 6, dt);
        gr = Math.max(0, gr - dt * 1.4);
        gv = vers(gv, gr, 9, dt);
        for (const e of GE) {
          e.t += dt;
          e.k = Math.max(0, e.k - dt * 5);
          if (e.f) {
            e.f += dt / 0.9;
            continue;
          }
          e.r = vers(e.r, e.r0 * lerp(0.5, 1, e.c / e.c0) * (1 + 0.1 * Math.min(1, e.t * 0.3)), 9, dt);
          e.y = Math.max(CY0 - e.r * 1.05 - 16 * q, e.y - 90 * dt);
          e.x = X + Math.sin(e.t * 1.4) * 26 * q;
        }
        for (const e of B) {
          e.t += dt;
          if (e.f) {
            e.f += dt / 0.7;
            continue;
          }
          e.x = cl(e.x + e.vx * dt, 46, 354);
          e.vx *= 1 - 0.9 * dt;
          e.y = Math.max(PL + (26 + (e.i % 3) * 20) * q + Math.sin(t * 2 + e.i) * 3, e.y - 74 * dt);
        }
      },
      /* sa façon de monter : la terre tremble, et des braises montent de partout */
      monte(c, t, v) {
        halo(c, X, H + 46 * q, 250 * q, "#ff5a2a", 0.62 * v);
        for (let i = 0; i < 26 * v; i++) {
          const k = (t * (0.22 + rnd(i) * 0.25) + rnd(i + 7)) % 1,
            x = V.L + (V.R - V.L) * rnd(i + 2) + Math.sin(k * 7 + i) * 16,
            y = H * (1.02 - k * 0.95),
            a = Math.sin(k * PI) * cl(26 * v - i);
          halo(c, x, y, (9 + rnd(i) * 8) * q, "#ff9a4a", 0.8 * a);
          rond(c, x, y, (1.3 + rnd(i + 5) * 1.6) * q);
          c.fillStyle = `rgba(255,236,180,${a})`;
          c.fill();
        }
      },
      cam(m, t, v) {
        const f = v * v * (0.5 + 1.1 * gv);
        m.dx += Math.sin(t * 38) * 2 * f;
        m.dy += Math.cos(t * 33) * 1.8 * f;
      },
      corps(c, t) {
        const froid = A.ph > 2 || (A.ph === 2 && A.rep) ? 1 : A.ph === 2 ? 1 - lave() : 0;
        gardienColere(c, X, BY, HT, { k: g.calme, gv, froid, eu, ri: A.ri, bas: H * 1.05 }, t, o.pal);
      },
    };
  });

/* La Colère : deux petits poissons se réchauffent près de lui. Des cailloux lui tombent dessus, il se retient, il se retient encore,
   puis tout sort, et il leur fait peur. Il reste seul, et il le regrette déjà */
SCENES.colere = (V, g) => {
  const D = g.A.D,
    { H, q } = g.A,
    { X, CY } = D.ou,
    R = regardent(g, 0.35),
    { z, star } = R,
    CAIL = [
      [1, -18],
      [1.7, 20],
      [2.3, -4],
    ],
    CRI = 2.75;
  let k = 0.95,
    gv = 0,
    px = 0,
    py = 0,
    o = 1,
    b = 0.8,
    s = 0,
    bo = 0,
    br = 0;
  return {
    d: 6.6,
    z,
    star,
    maj(dt, t, passe) {
      [0.25, 0.55].forEach((a, i) => passe(a) && Son.note(5 + i, 0.06, 0.8));
      for (const [a] of CAIL)
        if (passe(a + 0.42)) {
          Son.note(2, 0.09, 0.3);
          gv = 0.45;
        }
      if (passe(CRI)) {
        Son.note(0, 0.13, 1.6);
        Son.note(1, 0.1, 1.4);
        gv = 1;
      }
      if (passe(5.05)) Son.note(4, 0.05, 1);
      const cr = t > CRI && t < 3.75,
        tient = CAIL.some(([a]) => t > a + 0.5 && t < a + 0.72) || (t > 2.72 && t < CRI);
      gv = cr ? 1 : vers(gv, t > 6 ? 0.3 : 0, 4, dt);
      br = vers(br, cr ? 1 : 0, cr ? 9 : 1.8, dt);
      k = vers(k, t < 1.4 ? 0.95 : t < 2.1 ? 0.7 : t < 3.8 ? 0.45 : t < 5.7 ? 0.5 : 0, t > 5.7 ? 4 : 3, dt);
      o = vers(o, tient ? 0.1 : 1, 14, dt);
      bo = vers(bo, cr ? 1 : 0, 10, dt);
      b = vers(b, t < 1.4 ? 0.9 : t < CRI ? -0.2 : t < 3.8 ? -0.9 : -0.8, 6, dt);
      s = vers(s, t < 1.4 ? 0 : t < 3.75 ? -1 : 1, 7, dt);
      px = vers(px, t < 1.3 ? Math.sin(t * 2) * 0.8 : t < 3.8 ? 0 : t < 4.4 ? -1 : t < 4.9 ? 1 : t < 5.6 ? -1 : 0, 7, dt);
      py = vers(py, t < 1.3 ? -0.6 : t < 3.8 ? 0 : t > 5.4 ? 0.8 : 0.2, 6, dt);
      z.f = t < 1.4 ? "ok" : t < 2.6 ? "n" : t < 3.9 ? "oh" : "oups";
      R.va(t, 5.1, 6.3);
    },
    dessin(c, t, T1) {
      const tt = CALME ? 0.6 : T1;
      if (br > 0.02) D.monte(c, tt, br);
      D.scene(c, tt, { k, gv, m: t < 5.8 ? { px, py, o, b, s, bo, rire: 0, j: t < 1.4 ? 1 : 0 } : null });
      /* de petits cailloux tombent sur lui */
      for (const [a, dx] of CAIL) {
        const u = t - a,
          y0 = CY - 4 * q;
        if (u < 0 || u > 1.3) continue;
        c.save();
        c.globalAlpha *= cl((1.3 - u) * 3);
        const y = u < 0.42 ? lerp(-20, y0, (u / 0.42) ** 2) : y0 - 90 * q * (u - 0.42) + 210 * q * (u - 0.42) ** 2;
        rond(c, X + dx * q + (u > 0.42 ? (dx > 0 ? 1 : -1) * (u - 0.42) * 130 * q : 0), y, 7.5 * q);
        P(c, "#a49cc0", y - 8, y + 8);
        c.restore();
      }
      /* les deux poissons : tout près, puis partis se cacher ; l'un revient voir, et repart */
      for (const e of [-1, 1]) {
        const f = part(t, CRI + 0.05, CRI + 0.5),
          h = e < 0 ? doux(part(t, 4.35, 4.9)) * (1 - doux(part(t, 5.3, 5.6))) : 0,
          x0 = X + e * (78 + 8 * Math.sin(t * 2.4)) * q,
          y0 = CY - (6 + 12 * Math.cos(t * 2.4 + e)) * q,
          x1 = (e < 0 ? V.L - 40 : V.R + 40) - e * h * 62;
        poisson(
          c,
          lerp(x0, x1, f * f),
          lerp(y0, H * (e < 0 ? 0.5 : 0.24), f),
          1.45,
          mix(e < 0 ? "#ffd76b" : "#8cf0c0", "#8f9bb0", Math.round(h * 5) / 10),
          f > 0 && h < 0.02 ? (e < 0 ? PI : 0) : e < 0 ? 0 : PI,
          t * (f > 0 ? 2.6 : 1.4) + e,
        );
      }
    },
  };
};
