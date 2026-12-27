/* Aventure, le gardien du chapitre 9 : le Découragement. Un lamantin si fatigué qu'il ne regarde plus la lumière, et qui traîne une
   ancre. On rassemble de l'aide autour de lui, on décoince l'ancre en la balançant, on repousse la grande ombre, puis on ouvre la
   chaîne avec lui : il se redresse, et l'ancre remonte toute seule. */
function corpsLamantin(c, col) {
  c.beginPath();
  c.moveTo(0, -72);
  c.bezierCurveTo(32, -72, 52, -50, 58, -18);
  c.bezierCurveTo(64, 14, 76, 34, 68, 54);
  c.bezierCurveTo(60, 74, 28, 76, 0, 76);
  c.bezierCurveTo(-28, 76, -60, 74, -68, 54);
  c.bezierCurveTo(-76, 34, -64, 14, -58, -18);
  c.bezierCurveTo(-52, -50, -32, -72, 0, -72);
  c.closePath();
  chair(c, col, [-73, -72, 146, 148], {
    ly: 0.3,
    l: 0.42,
    f(c) {
      /* un ventre plus clair, de vieux plis, et des taches de lumière sur le front */
      halo(c, 0, 58, 52, "#f2f6ff", 0.42);
      c.lineCap = "round";
      c.lineWidth = 2.2;
      c.strokeStyle = "rgba(40,48,110,.2)";
      c.beginPath();
      for (const s of [-1, 1]) {
        c.moveTo(s * 62, 6);
        c.quadraticCurveTo(s * 52, 13, s * 45, 9);
        c.moveTo(s * 66, 22);
        c.quadraticCurveTo(s * 54, 31, s * 44, 26);
      }
      c.moveTo(-26, 66);
      c.quadraticCurveTo(0, 72, 26, 66);
      c.stroke();
      for (let i = 0; i < 15; i++) {
        const a = -PI * (0.12 + rnd(i + 2) * 0.76),
          r = 40 + rnd(i + 20) * 26;
        ell(c, Math.cos(a) * r * 0.82, Math.sin(a) * r, 1.6 + rnd(i + 5) * 3, 1.3 + rnd(i + 6) * 2.2);
        c.fillStyle = `rgba(240,250,255,${0.14 + rnd(i) * 0.18})`;
        c.fill();
      }
    },
  });
}
/* son gros museau tout doux : deux lobes, des narines, des moustaches */
function museauLamantin(c, col) {
  c.beginPath();
  c.moveTo(0, -12);
  c.bezierCurveTo(14, -20, 40, -14, 42, 6);
  c.bezierCurveTo(43, 24, 22, 30, 9, 24);
  c.quadraticCurveTo(0, 20, -9, 24);
  c.bezierCurveTo(-22, 30, -43, 24, -42, 6);
  c.bezierCurveTo(-40, -14, -14, -20, 0, -12);
  c.closePath();
  chair(c, clair(col, 0.2), [-43, -20, 86, 50], {
    ly: 0.28,
    l: 0.5,
    f(c) {
      c.lineCap = "round";
      c.lineWidth = 3.4;
      c.strokeStyle = "rgba(38,40,96,.6)";
      c.beginPath();
      for (const s of [-1, 1]) {
        c.moveTo(s * 5, -7);
        c.quadraticCurveTo(s * 9, -11, s * 13, -7);
      }
      c.stroke();
      c.lineWidth = 1.8;
      c.strokeStyle = "rgba(38,40,96,.28)";
      c.beginPath();
      c.moveTo(0, -8);
      c.quadraticCurveTo(1.5, 6, 0, 20);
      c.stroke();
      c.fillStyle = "rgba(38,40,96,.42)";
      for (const s of [-1, 1])
        for (const [x, y] of [
          [17, 5],
          [26, 1],
          [21, 14],
          [31, 11],
        ]) {
          rond(c, s * x, y, 1.35);
          c.fill();
        }
    },
  });
  c.lineCap = "round";
  c.lineWidth = 1.5;
  c.strokeStyle = "rgba(255,255,255,.62)";
  c.beginPath();
  for (const s of [-1, 1])
    for (const [x, y, a, b] of [
      [31, 2, 49, -2],
      [32, 11, 51, 12],
      [27, 17, 44, 25],
    ]) {
      c.moveTo(s * x, y);
      c.quadraticCurveTo(s * lerp(x, a, 0.5), lerp(y, b, 0.5) + 3, s * a, b);
    }
  c.stroke();
}
/* une nageoire : une pagaie ronde, trois petits ongles au bout. De (0, 0) à (0, 60) */
function nageoireLamantin(c, col) {
  c.beginPath();
  c.moveTo(-12, -8);
  c.bezierCurveTo(-17, 14, -19, 36, -14, 50);
  c.bezierCurveTo(-9, 64, 9, 64, 14, 50);
  c.bezierCurveTo(19, 36, 17, 14, 12, -8);
  c.closePath();
  chair(c, mix(col, "#33407e", 0.12), [-19, -8, 38, 72], {
    ly: 0.62,
    f(c) {
      c.fillStyle = "rgba(255,248,236,.7)";
      for (const [x, y, r] of [
        [-8, 52, -0.4],
        [0, 56, 0],
        [8, 52, 0.4],
      ]) {
        ell(c, x, y, 2.5, 3.6, r);
        c.fill();
      }
    },
  });
}
/* sa queue, ronde comme une cuillère. De (0, 0) à (0, 78) */
function queueLamantin(c, col) {
  c.beginPath();
  c.moveTo(-24, -14);
  c.bezierCurveTo(-20, 8, -14, 18, -22, 30);
  c.bezierCurveTo(-52, 46, -38, 80, 0, 80);
  c.bezierCurveTo(38, 80, 52, 46, 22, 30);
  c.bezierCurveTo(14, 18, 20, 8, 24, -14);
  c.closePath();
  chair(c, mix(col, "#33407e", 0.16), [-46, -14, 92, 94], {
    ly: 0.66,
    f(c) {
      c.lineCap = "round";
      c.lineWidth = 1.8;
      c.strokeStyle = "rgba(255,255,255,.2)";
      c.beginPath();
      for (let i = -2; i <= 2; i++) {
        c.moveTo(i * 5, 34);
        c.quadraticCurveTo(i * 10, 52, i * 14, 70 - Math.abs(i) * 4);
      }
      c.stroke();
    },
  });
}
/* o.k = ses forces (0 affaissé, 1 debout), o.l = il nage, libre (0 à 1), o.main = où est sa nageoire de droite, o.ri il rit,
   o.px o.py son regard, o.p0 = ses paupières */
function gardienDecouragement(c, X, Y, R, o, t) {
  [X, Y, R, o] = raccord(0, [X, Y, R, o]);
  const q = R / 70,
    { k, l } = o,
    n = 1 - k,
    kk = Math.round(k * 16) / 16,
    col = mix("#7783a6", "#9fd0f2", kk),
    la = lerp(1.2, 1, k),
    ht = lerp(0.76, 1.03, k) + Math.sin(t * lerp(0.9, 1.6, k)) * 0.018,
    bas = 76 * q /* il s'affaisse sur le sable : c'est le haut qui descend */,
    piece = (nom, b, f) => peau(c, nom + kk, col, b, (c) => f(c, col));
  halo(c, X, Y, R * 2.1, mix("#7088b8", "#fff0c4", kk), 0.3 + 0.42 * k);
  c.save();
  c.translate(X, Y + bas);
  c.rotate((o.r || 0) + Math.sin(t * 0.9) * 0.02 * l);
  /* la queue : à plat derrière lui, puis dessous quand il nage */
  c.save();
  c.translate(lerp(-34, 0, l) * q, lerp(-12, -14, l) * q);
  c.rotate(lerp(1.18, 0, l) + Math.sin(t * 2.1) * 0.13 * l);
  c.scale(q * lerp(0.62, 0.86, l), q * lerp(0.7, 0.86 + 0.07 * Math.sin(t * 2.1), l));
  piece("lamqueue", [-48, -16, 96, 98], queueLamantin);
  c.restore();
  /* de vieilles algues sur sa tête et son dos */
  if (!SOLIDE)
    for (const [x, y, h, s] of [
      [-30, 116, 30, 2],
      [-14, 136, 40, 5],
      [3, 139, 27, 1],
      [24, 126, 34, 4],
    ])
      algue(c, x * la * q, -y * ht * q, h * q * lerp(0.86, 1.1, k), s % 2 ? "#86b46a" : "#a6c87c", t * lerp(0.5, 1.2, k), s, 8 * q, 1);
  const bras = (s, tx, ty) => {
    const bx = s * 54 * la * q,
      by = -62 * ht * q,
      dx = tx - bx,
      dy = ty - by,
      d = Math.hypot(dx, dy);
    c.save();
    c.translate(bx, by);
    c.rotate(Math.atan2(-dx, dy));
    c.scale(q, d / 58);
    piece("lamnage", [-21, -10, 42, 76], nageoireLamantin);
    c.restore();
  };
  /* les nageoires : elles traînent sur le sable, puis elles s'ouvrent */
  const m = o.main || { x: X + 92 * q, y: Y + 60 * q },
    w = Math.sin(t * 2.1) * l;
  bras(1, m.x - X, m.y - Y - bas);
  bras(-1, -lerp(96, 110, k) * q, lerp(-6, -88 - 12 * w, Math.max(l, k * k * 0.5)) * q);
  c.save();
  c.scale(q * la, q * ht);
  c.translate(0, -76);
  piece("lamcorps", [-76, -75, 152, 154], corpsLamantin);
  c.restore();
  /* sa tête ne s'écrase pas : elle s'incline */
  c.save();
  c.translate(0, lerp(-60, -84, k) * q);
  c.rotate(lerp(-0.07, 0, k) + (o.non || 0));
  visage(c, R, {
    e: 0.47,
    y: lerp(-0.26, -0.3, k),
    r: 0.165,
    py: o.py ?? lerp(0.85, -0.2, k),
    px: o.px ?? 0.3,
    o: o.p0 ?? lerp(0.34, 1, k),
    s: 0.95 * n,
    b: 0,
    w: 0.001,
    my: 0.2,
    rire: o.ri || 0,
    j: 0.3 + 0.7 * k,
  });
  c.save();
  c.translate(0, 6 * q);
  c.scale(q, q * (1 + 0.02 * Math.sin(t * 1.6)));
  piece("lammuseau", [-54, -24, 108, 58], museauLamantin);
  c.restore();
  /* la bouche est juste sous le museau */
  if (!SOLIDE) {
    const b = visage.m && visage.m.b !== undefined ? visage.m.b : lerp(-0.8, 1, k),
      ri = o.ri || 0;
    c.lineCap = "round";
    c.beginPath();
    if (ri > 0.4) {
      ell(c, 0, 34 * q, 12 * q, 12 * q * ri);
      c.fillStyle = "#3a1c4e";
      c.fill();
      c.save();
      c.clip();
      ell(c, 0, 42 * q, 8 * q, 7 * q);
      c.fillStyle = "#ff8fa4";
      c.fill();
      c.restore();
    } else {
      c.moveTo(-14 * q, (35 - b * 3) * q);
      c.quadraticCurveTo(0, (35 + b * 10) * q, 14 * q, (35 - b * 3) * q);
      c.lineWidth = 4.4 * q;
      c.strokeStyle = "#241c50";
      c.stroke();
    }
  }
  c.restore();
  c.restore();
}
/* un maillon : ferré et gris, puis doré et ouvert en haut (or, ouv de 0 à 1) */
function maillonF(c, x, y, rx, ry, r, or, ouv, q) {
  c.lineCap = "round";
  for (const [w, col] of [
    [6.8 * q, mix("#3d4664", "#b9782f", or)],
    [3.9 * q, mix("#8d99b6", "#ffe39a", or)],
  ]) {
    c.lineWidth = w;
    c.strokeStyle = teinter(col);
    c.beginPath();
    c.ellipse(x, y, rx, ry, r, -PI / 2 + 0.62 * ouv, PI * 1.5 - 0.62 * ouv);
    c.stroke();
  }
}

JEUX.decouragement = (V, o = {}) =>
  Garde(V, o, (A) => {
    const { H, q, g, fx } = A,
      SOL = H * 0.6 + 6 * q,
      R = 66 * q,
      X0 = 112,
      AX = 298,
      AL = 98 * q /* la hauteur de l'ancre, jusqu'à son anneau */,
      SEUIL = 72 * q,
      NM = 10,
      MA = [2, 8, 4, 6] /* les maillons qui s'ouvrent, dans l'ordre */,
      /* cinq petits poissons gris, perdus chacun de leur côté */
      PE = [
        [58, 0.27],
        [214, 0.31],
        [344, 0.24],
        [336, 0.72],
        [66, 0.74],
      ].map(([x, y], i) => ({ x, y: y * H, i, hx: x, hy: y * H, on: 0, l: 0, vx: 0, fuit: 0, d: i % 2 ? PI : 0 })),
      GU = [0, 1, 2].map((i) => ({ i, x: 280 + i * 16, y: H * (0.375 + 0.01 * (i % 2)), vx: 0, d: 0 })) /* les trois dorés, qui suivent la lumière */,
      ouv = [0, 0, 0, 0],
      tr = { x: 0, y: 0, vx: 0, vy: 0 };
    let but = null,
      te = { x: 296, y: H * 0.385 },
      soupir = 0,
      an = 0.34 /* l'ancre penchée */,
      va = 0,
      amp = 0,
      frap = 0,
      rec = 0,
      vif = 0,
      ca = 0 /* combien de maillons sont ouverts */,
      d0 = null,
      tl = 0 /* depuis quand il est libre */,
      lb = 0,
      kv = 0 /* ses forces */,
      saut = 0,
      mont = 0,
      seul = 0,
      plf = -H * 0.2 /* le bas de la grande ombre */,
      ob = 0,
      np = 0,
      tom = 0,
      ec = 0,
      bx = 200,
      bp = 0,
      chu = 0;
    A.zy = H * 0.84;
    Object.assign(g.star, { x: 200, y: Math.max(H * 0.215, 150 * q) }); /* sous les phrases */
    const tete = () => ({ x: AX + Math.sin(an) * AL, y: SOL - Math.cos(an) * AL }),
      milieu = () => {
        const s = tete();
        return { x: lerp(AX, s.x, 0.46), y: lerp(SOL, s.y, 0.46) };
      },
      /* où il est, et où est sa nageoire : posé et tassé, puis debout, puis libre au milieu de l'eau */
      corps = (t) => {
        const k = kv,
          l = doux(lb),
          x = lerp(X0, 196, l) + Math.sin(t * 0.9) * 5 * l + tr.x * 0.05,
          y = lerp(SOL - 76 * (R / 70) + 8 * q, H * 0.42, l) + Math.sin(t * 1.5) * 5 * l - Math.sin(PI * cl(saut)) * 13 * q;
        return {
          k,
          l,
          x,
          y,
          hx: x + lerp(lerp(92, 88, k), 104, l) * (R / 70),
          hy: y + lerp(lerp(66, 8, k), -26 - 12 * Math.sin(t * 2.1), l) * (R / 70),
        };
      },
      /* la chaîne pend entre sa nageoire et l'ancre ; on la tire par le milieu */
      chemin = (t) => {
        const p = corps(t),
          s = tete(),
          x1 = s.x,
          y1 = s.y - mont,
          x0 = p.hx,
          y0 = p.hy,
          cx = (x0 + x1) / 2 + 2 * tr.x,
          cy = Math.max(y0, y1) + 36 * q + 2 * tr.y;
        return {
          mx: 0.25 * (x0 + x1) + 0.5 * cx,
          my: 0.25 * (y0 + y1) + 0.5 * cy,
          pt(e) {
            const a = 1 - e;
            return {
              x: a * a * x0 + 2 * a * e * cx + e * e * x1,
              y: a * a * y0 + 2 * a * e * cy + e * e * y1,
              r: Math.atan2(2 * a * (cy - y0) + 2 * e * (y1 - cy), 2 * a * (cx - x0) + 2 * e * (x1 - cx)),
            };
          },
        };
      },
      /* le banc attend autour de l'ancre, puis danse autour de lui */
      ronde = (a, t) => {
        const p = corps(t);
        return {
          x: lerp(AX, p.x, p.l) + Math.cos(a) * lerp(70 * q, Math.min(R * 2, 150), p.l),
          y: lerp(SOL - AL - 58 * q, p.y - 6 * q, p.l) + Math.sin(a) * lerp(18, 112, p.l) * q,
        };
      },
      ouvre = () => {
        const p = chemin(A.t).pt(MA[ca] / NM);
        ca++;
        saut = 1;
        tr.vy -= 420 * q;
        Son.note(ca * 2 - 1, 0.13, 1);
        Son.ploc();
        fx.pop(p.x, p.y, 12, 130, 5);
        reagit(g, "ok", 0.7);
        if (A.dg) d0 = { x: A.dg.x, y: A.dg.y };
        if (ca === 4) tl = 0.001;
      },
      /* chaque maillon ouvert devient un anneau doré ; au quatrième, tous se détachent et montent comme des bulles */
      chaine = (c, t) => {
        const h = chemin(t);
        for (let i = 0; i <= NM; i++) {
          const p = h.pt(i / NM),
            j = MA.indexOf(i),
            u = j < 0 ? 0 : ouv[j],
            f = tl ? cl((tl - 0.12 - rnd(i + 3) * 0.7) / 1.5) : 0,
            or = Math.max(u, cl(tl * 3));
          if (f >= 1) continue;
          const x = p.x + Math.sin(i * 2.3 + f * 6) * 16 * f,
            y = p.y - f * f * 190 * q - 10 * f;
          c.save();
          c.globalAlpha *= 1 - f;
          if (or > 0.02) halo(c, x, y, 24 * q, "#ffe09a", 0.75 * or);
          maillonF(c, x, y, (11 + 3.5 * u) * q, lerp(i % 2 ? 3.8 : 7, 10.5, Math.max(u, f)) * q, p.r + f * 2, or, u, q);
          c.restore();
        }
      },
      /* la grande ombre : son bord descend jusqu'à BAS, et remonte quand on pousse. Il se creuse au-dessus du doigt et de Zeni */
      BAS = H * 0.43,
      lou = () => cl(plf / BAS, -1, 1),
      bord = (x, t) =>
        plf +
        Math.sin(x * 0.024 + t * 0.5) * 11 * q +
        Math.sin(x * 0.061 - t * 0.8) * 5 * q -
        38 * q * bp * Math.exp(-(((x - bx) / 66) ** 2)) -
        18 * q * Math.exp(-(((x - g.z.x) / 44) ** 2));
    return {
      forts: [0.45, 0.66, 1, 0.3],
      ton: ["#5a6a9c", "#1b2150"],
      dit: T("Il était trop fatigué pour avancer."),
      lecon: T("« Même le poids le plus lourd veut remonter vers la lumière. »"),
      fe: [-30, 78],
      ou: corps,
      SOL,
      /* pour sa courte scène d'avant : p dit où il en est, le reste est son dessin habituel */
      scene(c, t, p) {
        const a = [kv, lb, an, saut, te];
        this.prend(p);
        visage.m = p.m;
        try {
          this.corps(c, t);
        } finally {
          visage.m = null;
          [kv, lb, an, saut, te] = a;
        }
      },
      prend(p) {
        kv = p.k;
        lb = p.l;
        an = p.an;
        saut = 0;
        chu = p.non || 0;
      },
      fixe(c) {
        /* une colline de la prairie, avec ses herbes ; Zeni est devant elle */
        const p = o.pal,
          L = V.L - 40,
          R1 = V.R + 40,
          y0 = (x) => SOL + 15 * q + Math.sin(x * 0.011 + 0.6) * 5 + ((x - 200) / 260) ** 2 * 16;
        c.beginPath();
        c.moveTo(L, H + V.BL + 20);
        for (let x = L; x <= R1; x += 14) c.lineTo(x, y0(x));
        c.lineTo(R1, H + V.BL + 20);
        c.closePath();
        const f = c.createLinearGradient(0, SOL, 0, H);
        f.addColorStop(0, teinter(mix(p.v, p.b, 0.42)));
        f.addColorStop(0.2, teinter(mix(p.v, p.b, 0.68)));
        f.addColorStop(1, teinter(mix(p.b, "#16264a", 0.55)));
        c.fillStyle = f;
        c.fill();
        c.lineCap = "round";
        c.lineWidth = 3;
        c.strokeStyle = al(clair(teinter(p.v), 0.45), 0.5);
        c.beginPath();
        for (let x = L; x <= R1; x += 14) c[x > L ? "lineTo" : "moveTo"](x, y0(x));
        c.stroke();
        /* l'herbe, par touffes : courte en haut, plus grande en descendant ; rien là où est Zeni */
        for (let i = 0; i < 46; i++) {
          const u = Math.pow(i / 46, 0.85),
            x = L + (R1 - L) * ((i * 0.618) % 1),
            y = lerp(y0(x) + 8, H * 1.03, u),
            h = (13 + 34 * u + rnd(i) * 12) * q;
          if (Math.abs(x - 200) < 70 && y > H * 0.72) continue;
          for (const [e, k] of [
            [-1, 0.72],
            [1, 0.8],
            [0, 1],
          ]) {
            const w = (2.2 + 2.4 * u) * q,
              tx = x + e * h * 0.42 + 4 * Math.sin(i),
              ty = y - h * k;
            c.beginPath();
            c.moveTo(x + e * w - w, y);
            c.quadraticCurveTo(x + e * w * 2 - w, lerp(y, ty, 0.6), tx, ty);
            c.quadraticCurveTo(x + e * w * 2 + w, lerp(y, ty, 0.5), x + e * w + w, y);
            c.closePath();
            c.fillStyle = al(teinter(mix(p.v, p.b, 0.2 + 0.4 * u + (e ? 0.1 : 0))), 0.75);
            c.fill();
          }
        }
        gorgone(c, R1 - 78, H * 0.97, 58 * q, p.a, 4);
        corail(c, L + 74, H * 0.965, 46 * q, p.a2, 3);
      },
      P: [
        /* rassembler les gris : la lumière reste au-dessus du doigt, et les dorés la suivent. À quatre, un gros soupir en éparpille deux */
        {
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
            /* il s'inquiète pour lui, puis il reprend courage à mesure que l'aide arrive */
            A.zf = PE.filter((e) => e.on).length > 2 ? "n" : "inquiet";
            if (but) {
              te.x = vers(te.x, but.x, 5.5, dt);
              te.y = vers(te.y, but.y - 46 * q, 5.5, dt);
            }
            for (const p of PE)
              if (!p.on && !(p.fuit > 0) && Math.hypot(p.x - te.x, p.y - te.y) < 58) {
                p.on = 1;
                Son.note(PE.filter((e) => e.on).length, 0.1);
                fx.pop(p.x, p.y, 7, 70, 4);
                reagit(g, "ok", 0.7);
              }
            const n = PE.filter((p) => p.on).length;
            if (!soupir && n >= 4) {
              soupir = 1;
              A.sursaute(1.2);
              for (const p of PE.filter((e) => e.on).slice(-2)) {
                p.on = 0;
                p.fuit = 1.2;
              }
            }
            return soupir ? (PE.filter((p) => p.on).length + 2) / 7 : n / 7;
          },
          fini() {
            but = null;
          },
          pause: 1.7,
          presse: () => PE.every((p) => !p.on) && !soupir,
          indice(k) {
            const p = PE.filter((e) => !e.on).sort((m, n) => Math.hypot(m.x - te.x, m.y - te.y) - Math.hypot(n.x - te.x, n.y - te.y))[0];
            return p ? GLI(k, te.x, te.y + 46 * q, p.x, p.y + 46 * q) : null;
          },
        },
        /* décoincer l'ancre : on la touche, elle se balance, de plus en plus. À mi-chemin elle retombe presque */
        {
          bas() {
            const bon = Math.abs(an) < 0.42 + amp * 0.3 ? 1 : 0.5;
            va += (va < 0 || (va === 0 && an > 0) ? -1 : 1) * 0.95 * bon;
            amp = Math.min(1, amp + 0.105 * bon);
            frap = 1;
            Son.note(Math.round(amp * 5), 0.09, 0.6);
            for (let i = 0; i < 3; i++) fx.pop(AX + (i - 1) * 24, SOL, 3, 60, 4);
          },
          maj(dt) {
            A.zf = A.sur > 0 ? "oups" : amp > 0.6 ? "ok" : "fort";
            if (!rec && amp > 0.66) {
              rec = 1;
              A.sursaute(1);
            }
            if (rec && A.sur > 0) {
              amp = Math.max(0.3, amp - dt * 0.42);
              va *= 1 - 1.6 * dt;
            }
            return amp;
          },
          pause: 1.3,
          dessin(c, t) {
            /* le cercle entoure l'ancre et se balance avec elle ; il s'allume quand c'est le bon moment */
            const m = milieu(),
              k = CALME ? 0.5 : 0.5 + 0.5 * Math.sin(t * 6),
              b = Math.abs(an) < 0.36 || amp < 0.1 ? 1 : 0;
            vif = vers(vif, b, 14, 1 / 60);
            rond(c, m.x, m.y, (72 + k * 4 * b + frap * 9) * q);
            c.lineWidth = 2.6 + 1.8 * vif;
            c.strokeStyle = `rgba(255,236,170,${0.32 + (0.6 - 0.25 * k) * vif})`;
            c.stroke();
          },
          indice() {
            const m = milieu();
            return { x: m.x, y: m.y + 8 * q, p: Math.abs(an) < 0.2 ? 1 : 0 };
          },
        },
        /* le plus fort : tout devient lourd. Une grande ombre descend sur eux ; on la repousse vers le haut, trois fois */
        {
          lent: 1,
          debut() {
            g.mot = T("Tout devenait lourd.");
            ob = 1;
            np = 0;
            tom = 1;
          },
          bas(d) {
            bx = d.x;
          },
          bouge(d, a) {
            const dy = a.y - d.y;
            bx = d.x;
            if (dy > 0 && tom <= 0) ob -= dy / (H * 0.62);
          },
          maj(dt) {
            tom = Math.max(0, tom - dt);
            ob = cl(ob + (A.dg ? 0 : dt * 0.09), 0, 1);
            const p0 = lou();
            plf += cl((ob - p0) * 9, -0.62, tom > 0 ? 1.1 : 0.5) * dt * BAS;
            const p = lou();
            bp = vers(bp, A.dg && p < p0 - 0.0005 ? 1 : 0, 9, dt);
            if (bp > 0.3) Son.tenu("i", 150 + (1 - p) * 120, 0.03);
            else Son.tenu("i", 0, 0);
            if (p < 0.045 && tom <= 0) {
              np++;
              Son.note(np * 2, 0.13, 1.6);
              reagit(g, "ok", 0.7);
              fx.pop(200, plf + 8, 12, 150, 5);
              if (np < 3) {
                ob = 1;
                tom = 0.9;
                A.sursaute(1);
              }
            }
            A.zf = A.sur > 0 ? "oups" : "fort";
            return np >= 3 ? 1 : (np + 0.95 * (1 - cl(p))) / 3;
          },
          fini() {
            ec = 0.001;
            Son.tenu("i", 0, 0);
          },
          pause: 2,
          indice: (k) => (tom > 0 ? null : GLI(k, 200, H * 0.62, 200, H * 0.3)),
        },
        /* tirer sur la chaîne avec lui : un maillon s'ouvre à chaque fois, et il se redresse d'autant */
        {
          bas(d) {
            if (!tl) {
              d0 = { x: d.x, y: d.y };
              Son.note(0, 0.06, 0.5);
            }
          },
          haut() {
            d0 = null;
          },
          maj() {
            const l = Math.hypot(tr.x, tr.y) / SEUIL;
            if (!tl && A.dg && d0 && Math.hypot(A.dg.x - d0.x, A.dg.y - d0.y) >= SEUIL && l > 0.8) ouvre();
            A.zf = tl ? "ok" : "fort";
            return ca === 4 ? 1 : (ca + 0.5 * cl(l)) / 4;
          },
          pause: 2.4,
          indice(k) {
            const m = chemin(A.t);
            return tl ? null : GLI(k, m.mx + 4, m.my - tr.y + 34 * q, m.mx + 4, m.my - tr.y + 150 * q);
          },
        },
      ],
      maj(dt, t) {
        /* tassé tant que la chaîne le tient ; il se redresse un peu à chaque réussite, et d'un coup à la fin */
        chu = vers(chu, 0, 3, dt);
        kv = vers(
          kv,
          tl || g.gagne
            ? 1
            : A.ph === 3
              ? 0.36 + ca * 0.1
              : A.ph === 2 && !A.rep
                ? 0.1 * (1 - cl(lou()))
                : A.rep && A.ph === 2
                  ? 0.42
                  : g.calme * 0.5 * (A.sur > 0 ? 0.3 : 1),
          tl ? 2.2 : 4,
          dt,
        );
        if (ec) ec += dt;
        if (A.ph !== 2 && !ec) plf = -H * 0.2;
        else if (ec) plf -= dt * 260 * q;
        /* sous l'ombre, l'étoile s'éteint presque */
        if (plf > 0) g.star.vie *= 1 - 0.92 * cl(plf / (H * 0.2));
        frap = Math.max(0, frap - dt * 2);
        if (A.ph === 0) {
          an = 0.34;
          va = 0;
        } else if (A.ph === 1 && !A.rep) {
          va += -9 * an * dt - 0.12 * va * dt;
          an += va * dt;
          const m = 0.3 + amp * 0.62;
          if (an > m) ((an = m), (va = Math.min(va, 0)));
          if (an < -m) ((an = -m), (va = Math.max(va, 0)));
        } else {
          an = vers(an, Math.sin(t * 1.1) * 0.06, 2.4, dt);
          va = 0;
        }
        if (A.ph === 3 || g.gagne) {
          /* le ressort de la chaîne ; si personne ne tire, Zeni montre par où */
          seul += dt;
          const tient = A.dg && d0 && !tl,
            L = tient ? { x: A.dg.x - d0.x, y: A.dg.y - d0.y } : { x: 0, y: !tl && !CALME ? 17 * q * Math.max(0, Math.sin(seul * 3.4)) : 0 },
            l = Math.hypot(L.x, L.y) || 1,
            m = Math.min(1, (118 * q) / l),
            kr = tient ? 420 : 190,
            fr = tient ? 34 : 11;
          tr.vx += ((L.x * m - tr.x) * kr - tr.vx * fr) * dt;
          tr.vy += ((L.y * m - tr.y) * kr - tr.vy * fr) * dt;
          tr.x += tr.vx * dt;
          tr.y += tr.vy * dt;
        }
        saut = Math.max(0, saut - dt * 2.2);
        for (let i = 0; i < 4; i++) ouv[i] = vers(ouv[i], ca > i ? 1 : 0, 10, dt);
        if (tl) {
          tl += dt;
          if (tl > 0.5) lb = Math.min(1, lb + dt / 2);
          mont = tl < 0.35 ? 0 : Math.min(H * 1.2, 58 * q * (tl - 0.35) ** 2 + 14 * q * (tl - 0.35));
        }
        if (A.ph === 3 && !tl) {
          /* Zeni est pendu à la chaîne, il tire avec le joueur */
          const m = chemin(t);
          A.zx = m.mx;
          A.zy = m.my + 35 * q;
          g.z.x = vers(g.z.x, A.zx, 9, dt);
          g.z.y = vers(g.z.y, A.zy, 14, dt);
        } else if (tl) {
          A.zx = 200;
          A.zy = H * 0.76;
        } else if (A.ph === 2 && !A.rep) {
          /* il pousse, lui aussi */
          A.zx = 200;
          A.zy = Math.max(H * 0.26, plf + 66 * q);
          g.z.y = vers(g.z.y, A.zy, 8, dt);
        } else {
          A.zx = 200;
          A.zy = H * 0.84;
        }
        const s = tete(),
          suit = (p, w, v) => {
            const x = p.x;
            p.x = vers(p.x, w.x, v, dt);
            p.y = vers(p.y, w.y, v, dt);
            p.vx = vers(p.vx, (p.x - x) / Math.max(dt, 0.004), 8, dt);
            if (Math.abs(p.vx) > 9) p.d = p.vx < 0 ? PI : 0;
          };
        for (const p of PE) {
          p.l = vers(p.l, p.on ? 1 : 0, p.on ? 5 : 3, dt);
          if (!p.on) {
            if (p.fuit > 0) {
              p.fuit -= dt;
              suit(p, { x: p.hx, y: p.hy }, 3.2);
            } else if (!CALME) p.x += Math.sin(t * 0.9 + p.i * 2) * 5 * dt;
            continue;
          }
          const a = t * 1.5 + p.i * (TAU / 5);
          suit(
            p,
            A.ph === 0 && !A.rep
              ? { x: te.x - 18 + Math.cos(a) * 32, y: te.y + Math.sin(a) * 24 }
              : A.ph < 3 && !g.gagne
                ? { x: s.x + Math.cos(a) * 62 * q, y: s.y + 24 * q + Math.sin(a) * 40 * q }
                : ronde(a, t),
            4,
          );
        }
        for (const p of GU) {
          const a = t * 1.5 + p.i * 2.1 + 1;
          suit(
            p,
            A.ph === 0
              ? { x: te.x + Math.cos(a) * 19, y: te.y + Math.sin(a) * 14 }
              : A.ph === 3 || g.gagne
                ? ronde(a, t)
                : { x: s.x + Math.cos(a) * 78 * q, y: s.y + 24 * q + Math.sin(a) * 50 * q },
            A.ph === 0 && !A.rep ? 11 : 5,
          );
        }
      },
      /* sa façon de monter : tout ralentit et coule ; des traits lourds tombent, et l'image s'enfonce avec eux */
      monte(c, t, v) {
        c.lineCap = "round";
        const W = V.R - V.L;
        for (let i = 0; i < 26 * v; i++) {
          const y = ((t * (46 + rnd(i) * 70) + rnd(i + 2) * 900) % (H * 1.1)) - 30,
            x = V.L + W * rnd(i + 5),
            l = 16 + rnd(i + 7) * 26;
          c.lineWidth = 2 + rnd(i + 9) * 2.4;
          c.strokeStyle = `rgba(190,202,240,${0.3 * cl(26 * v - i)})`;
          c.beginPath();
          c.moveTo(x, y - l);
          c.lineTo(x, y);
          c.stroke();
        }
      },
      cam(m, t, v) {
        m.y = H * 0.5;
        m.dy = (m.dy || 0) + (9 + 5 * Math.sin(t * 0.9)) * v;
      },
      dessus(c, t) {
        if (plf < -H * 0.12) return;
        const a = ec ? cl(1 - ec * 0.9) : 1,
          L = V.L - 60,
          R1 = V.R + 60,
          trace = (dy) => {
            c.moveTo(L, bord(L, t) + dy);
            for (let x = L; x <= R1; x += 11) c.lineTo(x, bord(x, t) + dy);
          };
        if (a <= 0) return;
        c.save();
        c.globalAlpha *= a;
        let f = c.createLinearGradient(0, plf - 10, 0, plf + 90 * q);
        f.addColorStop(0, "rgba(16,18,56,.6)");
        f.addColorStop(1, "rgba(16,18,56,0)");
        c.beginPath();
        trace(0);
        c.lineTo(R1, plf + 96 * q);
        c.lineTo(L, plf + 96 * q);
        c.closePath();
        c.fillStyle = f;
        c.fill();
        c.beginPath();
        trace(0);
        c.lineTo(R1, -V.BL - 80);
        c.lineTo(L, -V.BL - 80);
        c.closePath();
        f = c.createLinearGradient(0, plf - 260 * q, 0, plf + 10);
        f.addColorStop(0, "rgba(18,20,58,.97)");
        f.addColorStop(1, "rgba(46,52,106,.97)");
        c.fillStyle = f;
        c.fill();
        c.lineJoin = "round";
        for (const [dy, w, a1] of [
          [-30, 5, 0.1],
          [-15, 4, 0.16],
          [0, 3.4, 0.55],
        ]) {
          c.beginPath();
          trace(dy * q);
          c.lineWidth = w;
          c.strokeStyle = `rgba(172,184,240,${a1})`;
          c.stroke();
        }
        if (bp > 0.02) halo(c, bx, bord(bx, t), 78 * q, "#ffe9b0", 0.6 * bp);
        c.restore();
      },
      corps(c, t) {
        const p = corps(t),
          s = tete(),
          gon = cl(tl / 0.8);
        if (SOL - mont > -H * 0.3) {
          if (A.ph === 3 && !tl && !A.dg) {
            const m = chemin(t);
            halo(c, m.mx, m.my, 62 * q, "#ffe9b0", 0.4 + 0.25 * Math.sin(t * 4));
          }
          chaine(c, t);
          c.save();
          c.translate(AX, SOL - mont);
          c.rotate(an);
          c.scale(q, q);
          ancreF(c, gon);
          c.restore();
        }
        /* le sable qui la tenait : il s'aplatit à mesure qu'elle bouge */
        const hs = (13 + 13 * lerp(1, 0.45, A.ph ? amp : 0)) * q,
          sa = teinter(mix(o.pal.r, "#efe2c4", 0.5)),
          f = c.createLinearGradient(0, SOL + 12 * q - hs, 0, SOL + 27 * q);
        f.addColorStop(0, clair(sa, 0.16));
        f.addColorStop(0.5, al(sa, 0.95));
        f.addColorStop(1, al(sa, 0));
        c.beginPath();
        c.moveTo(AX - 112 * q, SOL + 24 * q);
        c.bezierCurveTo(AX - 74 * q, SOL + 19 * q, AX - 56 * q, SOL + 13 * q - hs, AX - 12 * q, SOL + 12 * q - hs);
        c.bezierCurveTo(AX + 30 * q, SOL + 9 * q - hs, AX + 58 * q, SOL + 16 * q, AX + 108 * q, SOL + 24 * q);
        c.quadraticCurveTo(AX, SOL + 34 * q, AX - 112 * q, SOL + 24 * q);
        c.closePath();
        c.fillStyle = f;
        c.fill();
        c.fillStyle = "rgba(255,246,222,.5)";
        for (let i = 0; i < 16; i++) {
          const a = (rnd(i) - 0.5) * 1.5;
          rond(c, AX + a * 88 * q, SOL + 14 * q - hs * (1 - Math.abs(a) * 1.05) + rnd(i + 7) * 9 * q, (0.9 + rnd(i + 3) * 1.1) * q);
          c.fill();
        }
        /* il regarde le sol ; à la fin, enfin, la lumière */
        gardienDecouragement(c, p.x, p.y, R, { k: p.k, l: p.l, main: { x: p.hx, y: p.hy }, ri: A.ri, non: chu }, t);
        for (const p of GU) poisson(c, p.x, p.y, 1.15 * q, "#ffcf6b", p.d, t + p.i);
        for (const p of PE) {
          if (p.l < 0.5) halo(c, p.x, p.y, 36, "#ffffff", 0.4);
          poisson(c, p.x, p.y, 1.55 * q, mix("#a4b0c6", "#ffcf6b", Math.round(p.l * 8) / 8), p.d, t + p.i);
        }
        if (A.ph === 0 && !g.gagne) halo(c, te.x, te.y, 60 * q, "#fff0b4", 0.55 * (A.rep ? 0.5 : 1));
      },
    };
  });

/* Le Découragement : il veut remonter vers la lumière avec son ancre. Trois fois il essaie, un peu moins haut chaque fois, puis il ne
   regarde plus en l'air */
SCENES.decouragement = (V, g) => {
  const { D, q } = g.A,
    { SOL } = D,
    B = regardent(g),
    { z, star } = B,
    fx = FX(),
    mv = CALME ? 0 : 1,
    /* début, sommet, hauteur */
    ES = [
      [0.75, 1.55, 0.66],
      [2.55, 3.15, 0.38],
      [3.95, 4.4, 0.12],
    ];
  let l = 0,
    k = 0.55,
    an = 0.34,
    py = -0.7,
    o = 1,
    li = 1,
    non = 0;
  const etat = () => ({ k, l, an, non, m: { px: 0.2, py, s: lerp(0.35, 0.95, 1 - li), o, b: lerp(-0.8, 0.5, li), j: 0.3 + 0.7 * li } });
  return {
    d: 6.7,
    z,
    star,
    maj(dt, t, passe) {
      fx.maj(dt);
      let eff = 0;
      l = 0;
      ES.forEach(([a, m, u], i) => {
        if (passe(a)) Son.note(5 - i * 2, 0.08, 0.9);
        if (passe(m)) Son.note(i > 1 ? 0 : 1, 0.09, 0.8);
        if (passe(m + 0.5)) {
          Son.ploc();
          fx.pop(112, SOL, 9 - i * 2, 90 - i * 25, 5);
        }
        if (t > a && t < m) {
          l = u * Math.sin(part(t, a, m) * PI * 0.5);
          eff = 1;
        } else if (t >= m && t < m + 0.5) {
          const e = part(t, m, m + 0.5);
          l = u * (1 - e * e);
          eff = 0.5;
        }
      });
      k = vers(k, eff === 1 ? 0.75 : t < 0.7 ? 0.55 : t < 2.5 ? 0.35 : t < 3.9 ? 0.2 : t < 4.4 ? 0.12 : 0, 5, dt);
      an = 0.34 - 0.2 * l + (eff === 0.5 ? Math.sin(t * 40) * 0.03 * mv : 0);
      py = vers(py, t < 4.4 ? (eff === 0.5 ? 0.4 : -0.8) : 0.85, 6, dt);
      o = vers(o, t < 4.5 ? 1 : 0.34, 4, dt);
      li = vers(li, t < 1.7 ? 1 : t < 3.4 ? 0.65 : t < 4.6 ? 0.35 : 0, 2, dt);
      non = vers(non, t > 4.9 ? 0.1 : 0, 2.4, dt);
      z.f = t < 1.5 ? "ok" : t < 2.5 ? "oh" : t < 3.1 ? "n" : "oups";
      B.va(t, 5, 6.4, 40);
    },
    prend: () => D.prend(etat()),
    dessin(c, t, T1) {
      /* la lumière qu'il voudrait atteindre, tout en haut */
      halo(c, 200, 40 * q, 210 * q, "#fff4c4", 0.55 * (0.35 + 0.65 * li));
      D.scene(c, CALME ? 0.6 : T1, etat());
      fx.dessin(c);
    },
  };
};
