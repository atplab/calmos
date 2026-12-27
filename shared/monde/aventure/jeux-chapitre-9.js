/* Aventure, les jeux du chapitre 9 : deux retours qui changent assez pour avoir leur propre dessin (les petites tortues à frotter, la
   vieille tortue qui porte Zeni endormi). Les autres sont déjà venus, avec une nouvelle idée : leurs options sont dans niveaux.js (opt).
   Tout le chapitre parle de fatigue : ce qui est lourd, ce qui redescend, ce qui remonte quand même vers la lumière. */
/* ---------- une tortue, vue de côté, la tête à droite ----------
   (0, 0) = le milieu de sa carapace. o.v = son réveil (0 elle dort, 1 bien éveillée), o.n = elle nage (0 posée, 1 en pleine eau),
   o.l = ses plaques allumées (0 à 1), o.dos = la couleur de sa carapace, o.i = son décalage, o.vieux = des coraux sur le dos */
const PLAQUES_PROFIL = [
  [-29, -3, 11, 9, 0.25],
  [-13, -19, 11, 9.5, 0.4],
  [9, -22, 12, 9.5, 0],
  [28, -11, 10, 10, -0.5],
  [-7, 0, 12, 8.5, 0],
  [16, 0, 11.5, 8.5, 0],
];
const dosProfil = (c) => {
  c.beginPath();
  c.moveTo(-47, 10);
  c.bezierCurveTo(-48, -20, -20, -38, 6, -38);
  c.bezierCurveTo(32, -38, 50, -16, 49, 9);
  c.bezierCurveTo(30, 21, -30, 22, -47, 10);
  c.closePath();
};
function carapaceProfil(c, dos) {
  dosProfil(c);
  chair(c, mix(dos, "#26306e", 0.22), [-49, -39, 99, 60], {
    ly: 0.24,
    g: 0.55,
    f(c) {
      /* le bord : une bande plus claire, découpée en petites écailles */
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-50, 6);
      c.bezierCurveTo(-30, 17, 30, 17, 52, 5);
      c.lineWidth = 11;
      c.strokeStyle = al(clair(dos, 0.34), 0.72);
      c.stroke();
      c.lineWidth = 1.6;
      c.strokeStyle = "rgba(24,30,92,.3)";
      c.beginPath();
      for (let i = -4; i <= 4; i++) {
        c.moveTo(i * 11, 9 - Math.abs(i) * 0.7);
        c.lineTo(i * 11.6, 20 - Math.abs(i) * 1.6);
      }
      c.stroke();
    },
  });
  for (const [x, y, a, b, r] of PLAQUES_PROFIL) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.beginPath();
    c.roundRect(-a, -b, 2 * a, 2 * b, Math.min(a, b) * 0.72);
    chair(c, dos, [-a, -b, 2 * a, 2 * b], { ly: 0.3, l: 0.4 });
    c.lineWidth = 1.3;
    c.strokeStyle = "rgba(220,240,255,.24)";
    c.beginPath();
    c.roundRect(-a * 0.62, -b * 0.6, a * 1.24, b * 1.2, 4);
    c.stroke();
    c.restore();
  }
}
function teteProfil(c) {
  c.beginPath();
  c.moveTo(-20, 7);
  c.bezierCurveTo(-18, -4, -14, -17, 4, -18);
  c.bezierCurveTo(20, -18, 27, -7, 27, 1);
  c.bezierCurveTo(27, 6, 24, 10, 18, 12);
  c.bezierCurveTo(8, 16, -10, 17, -20, 13);
  c.closePath();
  chair(c, PEAU_TORTUE, [-21, -19, 49, 36], {
    ly: 0.34,
    l: 0.46,
    f(c) {
      halo(c, 16, 6, 18, "#eafff2", 0.6);
      c.lineWidth = 1.1;
      c.strokeStyle = "rgba(28,70,110,.26)";
      c.fillStyle = "rgba(70,130,150,.2)";
      for (const [x, y, a, b] of [
        [1, -13, 5.6, 3.6],
        [-9, -9, 4.4, 3.8],
        [11, -13, 3.6, 2.8],
        [-13, 1, 3.6, 4.4],
        [-6, 9, 5, 3],
      ]) {
        ell(c, x, y, a, b);
        c.fill();
        c.stroke();
      }
    },
  });
}
function tortueProfil(c, o, t) {
  const { v, n = 0, i = 0 } = o,
    dos = o.dos || "#5d7fc0",
    w = Math.sin(t * lerp(1.1, 4.6, n) + i * 1.7),
    w2 = Math.sin(t * lerp(1.1, 4.6, n) + i * 1.7 - 0.9),
    so = 1 + Math.sin(t * 1.6 + i) * 0.012,
    /* posées, ses nageoires sont à plat ; en pleine eau, elles rament */
    rame = (x, y, e, r0, r1) => {
      c.save();
      c.translate(x, y);
      c.rotate(lerp(r0, r1, n));
      c.scale(e, e);
      peau(c, "pagaie", PEAU_TORTUE, [-32, -8, 58, 164], pagaie);
      c.restore();
    };
  rame(20, 6, 0.36, -1.12, 0.35 - w2 * 0.75);
  rame(-32, 8, 0.24, 1.15, 1.15 - w * 0.35);
  /* le cou et la tête : couchée sur le sable, puis levée */
  c.save();
  const hx = lerp(57, 63, v),
    hy = lerp(8, -11, v) + Math.sin(t * 1.3 + i) * (1 + v);
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(34, 4);
  c.quadraticCurveTo(lerp(44, 50, v), lerp(8, 4, v), hx - 6, hy + 3);
  c.lineWidth = 22;
  c.strokeStyle = mix(teinter(PEAU_TORTUE), VIOLINE, 0.16);
  c.stroke();
  c.translate(hx, hy);
  c.rotate(lerp(0.12, -0.12, v) + (o.nod || 0));
  peau(c, "teteprofil", PEAU_TORTUE, [-22, -20, 52, 38], teteProfil);
  if (!SOLIDE) {
    const lid = cl(1 - v * 1.25),
      clig = !CALME && v > 0.8 && (t * 0.27 + i * 0.31) % 1 < 0.035;
    if (o.rit || clig || lid > 0.82) {
      c.beginPath();
      if (o.rit) c.arc(8, -1, 6, PI * 1.12, PI * 1.88);
      else c.arc(8, -6.5, 6, 0.3, PI - 0.3);
      c.lineWidth = 2.5;
      c.strokeStyle = "#1c1c4d";
      c.stroke();
    } else {
      oeilF(c, 8, -4, 6.6);
      if (lid > 0.03) {
        const yl = -12 + lid * 15;
        c.save();
        c.beginPath();
        c.rect(-4, -20, 24, yl + 20);
        c.clip();
        rond(c, 8, -4, 9);
        c.fillStyle = mix(teinter(PEAU_TORTUE), "#4f9aa8", 0.2);
        c.fill();
        c.restore();
      }
    }
    halo(c, 5, 7, 9, "#ff8fb0", 0.3 + 0.4 * v);
    c.beginPath();
    c.moveTo(16, 6.5);
    c.quadraticCurveTo(21, lerp(6, 9.5, v), 26, lerp(6, 3, v));
    c.lineWidth = 1.9;
    c.strokeStyle = "rgba(28,40,92,.75)";
    c.stroke();
  }
  c.restore();
  /* la carapace */
  c.save();
  c.scale(1 / so, so);
  if (o.vieux) {
    corail(c, -26, -27, 24, "#ff9fb0", 3);
    corail(c, 30, -25, 19, "#ffc47a", 6);
  }
  peau(c, "profil" + dos, dos, [-51, -41, 103, 64], (c) => carapaceProfil(c, dos));
  if (!SOLIDE)
    PLAQUES_PROFIL.forEach(([x, y, a, b, r], j) => {
      const l = cl((o.l || 0) * PLAQUES_PROFIL.length - j);
      if (l < 0.02) return;
      halo(c, x, y, 24, "#ffe3a0", 0.55 * l);
      c.save();
      c.translate(x, y);
      c.rotate(r);
      c.beginPath();
      c.roundRect(-a, -b, 2 * a, 2 * b, Math.min(a, b) * 0.72);
      c.fillStyle = `rgba(255,232,160,${0.78 * l})`;
      c.fill();
      c.beginPath();
      c.roundRect(-a * 0.55, -b * 0.5, a * 1.1, b, 4);
      c.fillStyle = `rgba(255,252,226,${0.8 * l})`;
      c.fill();
      c.restore();
    });
  c.restore();
  rame(27, 10, 0.4, 1.28, 0.7 + w * 0.8);
}

/* Trois petites tortues : le geste de « La caresse ». Elles n'ont plus la force de remonter. On en frotte une : elle se réchauffe, monte
   jusqu'à la corniche, et s'y repose. On la frotte encore, et elle va danser autour de l'étoile. Dans n'importe quel ordre */
JEUX.petites = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 780, 0.72, 1.06),
    fx = FX(),
    FR = Frotte(),
    S = { x: 200, y: H * 0.215 },
    E = [
      [86, 0.8, 78, 0.545, "#7f9be0"],
      [204, 0.85, 206, 0.485, "#e08fb0"],
      [318, 0.795, 326, 0.55, "#5fb0b8"],
    ].map(([x, y, x1, y1, dos], i) => ({
      i,
      x,
      y: y * H,
      A: [
        { x, y: y * H },
        { x: x1, y: y1 * H },
      ],
      st: 0 /* 0 en bas, 1 elle monte, 2 sur la corniche, 3 elle repart, 4 elle danse */,
      u: 0,
      l: 0,
      v: 0,
      n: 0,
      d: i === 2 ? -1 : 1,
      a: 0,
      an: 0,
      dos,
    })),
    g = { z: { x: 62, y: H * 0.345, s: 1.34 * q, f: "n", r: 0 }, star: { x: S.x, y: S.y, r: 16 * q, vie: 0.3 }, gagne: false },
    B2 = BOND(g, 1);
  let but = null,
    qui = null,
    bu = 0.3,
    fin = 0,
    ron = 0;
  const dort = (e) => e.st === 0 || e.st === 2,
    ici = (d) => {
      let m = 1,
        r = null;
      for (const e of E) {
        const l = Math.hypot((d.x - e.x) / 82, (d.y - e.y) / (64 * q));
        if (dort(e) && l < m) ((m = l), (r = e));
      }
      return r;
    };
  g.av = () => E.reduce((s, e) => s + e.st * 5 + Math.floor(e.l * 5), 0);
  g.bas = (d) => {
    but = d;
    qui = ici(d);
  };
  g.haut = () => {
    but = qui = null;
  };
  g.bouge = (d) => {
    if (!but) return g.bas(d);
    const l = Math.hypot(d.x - but.x, d.y - but.y);
    but = d;
    qui = ici(d);
    if (!qui || B2.on) return;
    const m = Math.min(l / 330, bu, 1 - qui.l),
      a = Math.floor(qui.l * 3);
    bu -= m;
    qui.l += m;
    if (Math.floor(qui.l * 3) > a && qui.l < 0.99) Son.note(1 + Math.floor(qui.l * 3) + qui.st, 0.07, 0.8);
    if (qui.l > 0.995) {
      const e = qui;
      e.st++;
      e.u = 0;
      e.x0 = e.x;
      e.y0 = e.y;
      qui = null;
      Son.note(e.st > 1 ? 6 : 4, 0.11, 1.3);
      fx.pop(e.x, e.y, 9, 90, 4);
      reagit(g, "ok", 0.8);
    }
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    bu = Math.min(0.3, bu + dt / 1.05);
    FR.maj(dt, qui ? but : null);
    ron += dt * 1.05;
    let nb = 0;
    for (const e of E) {
      if (e.st === 4) nb++;
      if (e.st === 1) {
        e.u = Math.min(1, e.u + dt / 1.35);
        const u = doux(e.u);
        e.x = lerp(e.x0, e.A[1].x, u) + Math.sin(u * PI * 2) * 16;
        e.y = lerp(e.y0, e.A[1].y, u) - Math.sin(u * PI) * 12;
        if (e.u >= 1) {
          /* arrivée à la corniche, elle n'en peut plus */
          e.st = 2;
          e.l = 0.12;
          Son.ploc();
        }
      } else if (e.st > 2) {
        /* elle rejoint la ronde, puis elle y reste */
        const a = ron + (e.i * TAU) / 3,
          rx = 96,
          ry = 56 * q,
          x = S.x + Math.cos(a) * rx,
          y = S.y + Math.sin(a) * ry,
          x1 = e.x;
        if (e.st === 3) {
          e.u = Math.min(1, e.u + dt / 1.7);
          const u = doux(e.u);
          e.x = lerp(e.x0, x, u);
          e.y = lerp(e.y0, y, u);
          if (e.u >= 1) {
            e.st = 4;
            Son.note(5 + nb, 0.1, 1.4);
          }
        } else ((e.x = x), (e.y = y));
        const vx = (e.x - x1) / Math.max(dt, 0.004);
        if (Math.abs(vx) > 14) e.d = Math.sign(vx);
      }
      const nage = e.st === 1 || e.st > 2 ? 1 : 0;
      e.n = vers(e.n, nage, 6, dt);
      e.v = vers(e.v, nage ? 1 : e.l * 0.85, nage ? 8 : 5, dt);
      e.dv = vers(e.dv ?? e.d, e.d, 9, dt);
      e.an = vers(e.an, e.st === 1 ? -0.5 : e.st === 3 ? -0.45 * (1 - e.u) : 0, 5, dt);
    }
    if (B2.on) return;
    g.star.vie = 0.3 + 0.7 * Math.min(1, nb / 3 + fin * 0.5);
    g.star.y = S.y + Math.sin(t * 1.3) * 3;
    g.z.y = H * 0.345 + Math.sin(t * 1.7) * 3;
    g.z.f = nb > 1 ? "ok" : E.some((e) => e.st === 2 && e.u > 0.9 && !e.vu && ((e.vu = 1), 1)) ? "oh" : "n";
    if (nb === 3) {
      if (!fin) Son.note(8, 0.12, 1.6);
      fin += dt;
      if (fin > 1.5) B2.go(V);
    }
  };
  g.fixe = (c) => {
    const col = mix(p.r, p.t, 0.22);
    E.forEach((e, i) => {
      rocher(c, e.A[0].x, e.A[0].y + 44 * q, 84, 26 * q, col, 3 + i);
      rocher(c, e.A[1].x, e.A[1].y + 40 * q, 66, 19 * q, mix(col, p.t, 0.16), 9 + i);
      corail(c, e.A[1].x + (i === 2 ? 44 : -44), e.A[1].y + 26 * q, 22 * q, i % 2 ? p.a2 : p.a, i + 3);
    });
    /* la pierre où Zeni attend */
    rocher(c, 58, H * 0.345 + 48 * q, 50, 15 * q, mix(col, p.t, 0.2), 6);
  };
  g.dessin = (c, t) => {
    const T0 = CALME ? 0.4 : t;
    halo(c, S.x, S.y, 170 * q, "#fff0b4", 0.3 + 0.5 * g.star.vie);
    for (const e of [...E].sort((m, n) => m.y - n.y)) {
      const la = e === qui;
      if (dort(e) && !SOLIDE) {
        /* autour d'elle, ce qu'il reste à frotter : le doigt ne le cache pas */
        const r = 66 * q,
          a = CALME ? 0.4 : 0.5 + 0.5 * Math.sin(t * 2.2 - e.i * 1.2);
        c.lineCap = "round";
        c.lineWidth = 5;
        c.strokeStyle = `rgba(255,244,206,${la ? 0.34 : 0.12 + 0.2 * a})`;
        c.beginPath();
        c.arc(e.x, e.y - 2, r, 0, TAU);
        c.stroke();
        if (e.l > 0.01) {
          c.lineWidth = 6.5;
          c.strokeStyle = "#ffe08a";
          c.beginPath();
          c.arc(e.x, e.y - 2, r, -PI / 2, -PI / 2 + TAU * e.l);
          c.stroke();
        }
      }
      halo(c, e.x, e.y, 74 * q, "#ffe3a0", 0.5 * Math.max(e.l * (dort(e) ? 1 : 0.7), e.n * 0.7));
      c.save();
      c.translate(e.x, e.y + (dort(e) ? 14 * q : 0) + (la && !CALME ? Math.sin(t * 30) * 0.8 : 0));
      const s = 0.98 * q;
      c.scale(s * (Math.abs(e.dv) < 0.12 ? 0.12 : e.dv), s);
      c.rotate(e.an);
      tortueProfil(c, { v: e.v, n: e.n, l: dort(e) ? e.l : 1, dos: e.dos, i: e.i, rit: e.st === 4 }, T0);
      c.restore();
    }
    if (but && qui) halo(c, but.x, but.y, 44, "#ffffff", 0.35);
    FR.dessin(c, t);
    fx.dessin(c);
  };
  g.presse = () => g.av() < 2;
  g.indice = (k) => {
    if (B2.on) return null;
    const e = qui || E.filter(dort).sort((m, n) => n.l - m.l || m.st - n.st || m.i - n.i)[0];
    return e ? FR.main(k, [{ x: e.x, y: e.y }], 44 * q) : null;
  };
  return g;
};

/* Sans le réveiller : c'est le tour de la vieille tortue. Zeni s'est endormi sur son dos, et elle suit le doigt jusqu'à la lumière,
   entre les corniches. Trop brusque, il glisse et ouvre un œil : elle l'attend, il se rendort, et on repart d'où on était */
JEUX.porter = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 780, 0.72, 1.04),
    fx = FX(),
    ES = 1.28 * q,
    RT = 50 * q,
    /* deux corniches, une de chaque côté : on ne passe pas au travers */
    CO = [
      { x: V.L - 30, y: H * 0.605, a: 236 - V.L, b: 27 * q },
      { x: V.R + 30, y: H * 0.385, a: 236 - (400 - V.R), b: 27 * q },
    ],
    BUT = { x: 232, y: H * 0.25 },
    CH = [
      { x: 306, y: H * 0.735 },
      { x: 308, y: H * 0.52 },
      { x: 92, y: H * 0.49 },
      { x: 90, y: H * 0.27 },
      { x: BUT.x, y: BUT.y },
    ],
    T1 = { x: 96, y: H * 0.76 },
    g = {
      z: { x: T1.x, y: T1.y, s: 1.0 * q, f: "c", r: 0.2 },
      star: { x: 346, y: H * 0.235, r: 16 * q, vie: 0.8 },
      gagne: false,
    },
    B2 = BOND(g, 1);
  let P0 = { ...T1 },
    vx = 0,
    vy = 0,
    but = null,
    gl = 0 /* de combien il a glissé, de -1 à 1 */,
    vg = 0,
    rev = 0 /* il s'est réveillé */,
    nr = 0,
    d = 1,
    dv = 1,
    an = 0,
    et = 0,
    fin = 0,
    no = 0,
    heurt = 0,
    zz = 0;
  g.av = () => et * 10 + ":" + Math.round(P0.x / 40) + ":" + Math.round(P0.y / 40);
  g.dbg = () => ({ gl, rev, nr, P0, et });
  g.bas = (e) => {
    but = e;
  };
  g.bouge = g.bas;
  g.haut = () => {
    but = null;
  };
  const place = () => {
    /* sur le dessus de sa carapace, un peu en arrière, et il glisse le long du dos */
    const x = (-4 + gl * 30) * ES,
      y = (-36 + 14 * gl * gl) * ES - 25 * q,
      ca = Math.cos(an * dv),
      sa = Math.sin(an * dv);
    g.z.x = P0.x + x * ca - y * sa;
    g.z.y = P0.y + x * sa + y * ca;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    heurt = Math.max(0, heurt - dt * 2.4);
    if (B2.on) return;
    rev = Math.max(0, rev - dt);
    let wx = 0,
      wy = 0;
    const cible = fin ? BUT : but && !rev ? { x: but.x, y: but.y - 78 * q } : null;
    if (cible) {
      const dx = cible.x - P0.x,
        dy = cible.y - P0.y,
        l = Math.hypot(dx, dy) || 1,
        v = Math.min(fin ? 120 : 330, Math.max(0, l - 3) * 2.6);
      wx = (dx / l) * v;
      wy = (dy / l) * v;
    }
    const ax = vx,
      ay = vy;
    vx = vers(vx, wx, rev ? 9 : 5, dt);
    vy = vers(vy, wy, rev ? 9 : 5, dt);
    P0.x = cl(P0.x + vx * dt, 78, 322);
    P0.y = cl(P0.y + vy * dt, H * 0.2, H * 0.775);
    for (const e of CO) {
      /* on glisse le long de la corniche ; Zeni compte aussi, au-dessus d'elle */
      for (const k of [0, -52 * q]) {
        const u = (P0.x - e.x) / (e.a + RT * 0.8),
          w = (P0.y + k - e.y) / (e.b + RT * (k ? 0.55 : 0.75)),
          l = Math.hypot(u, w);
        if (l < 1 && l > 0) {
          const nx = u / (e.a + RT * 0.8),
            ny = w / (e.b + RT * (k ? 0.55 : 0.75)),
            nl = Math.hypot(nx, ny),
            pas = Math.min(((1 - l) / nl) * 0.9, 14),
            v = (vx * nx + vy * ny) / nl;
          P0.x += (nx / nl) * pas;
          P0.y += (ny / nl) * pas;
          if (v < 0) {
            if (v < -120 && heurt < 0.1) {
              vg += Math.sign(vx || 1) * 3.4;
              heurt = 1;
              Son.ploc();
            }
            vx -= (nx / nl) * v;
            vy -= (ny / nl) * v;
          }
        }
      }
    }
    if (Math.abs(vx) > 16) d = Math.sign(vx);
    dv = vers(dv, d, 7, dt);
    an = vers(an, cl(vy * 0.0016, -0.3, 0.24), 5, dt);
    /* un départ, un arrêt ou un virage brusque, et il glisse ; tout doux, il ne bouge presque pas */
    if (!rev) {
      const a = (vx - ax) / Math.max(dt, 0.004),
        b = (vy - ay) / Math.max(dt, 0.004);
      vg += (-34 * gl - 5 * vg - 0.034 * a + 0.012 * Math.abs(b) * (Math.sign(gl) || 1)) * dt;
      gl += vg * dt;
      if (Math.abs(gl) > 1 && !fin) {
        gl = Math.sign(gl);
        vg = 0;
        rev = 1.35;
        nr++;
        Son.note(1, 0.09, 0.8);
        fx.pop(g.z.x, g.z.y - 10, 5, 60, 3);
        if (nr === 1) g.mot = T("Doucement, il dort.");
      }
    } else {
      gl = vers(gl, 0, rev < 1 ? 3.4 : 0, dt);
      vg = 0;
    }
    /* où elle en est du chemin */
    while (et < CH.length - 1 && Math.hypot(P0.x - CH[et].x, P0.y - CH[et].y) < 62 * q) {
      et++;
      Son.note(1 + et, 0.08, 1);
    }
    /* plus loin déjà : on peut passer les étapes */
    for (let i = CH.length - 2; i > et; i--) if (Math.hypot(P0.x - CH[i].x, P0.y - CH[i].y) < 56 * q) et = i;
    if (!fin && Math.hypot(P0.x - BUT.x, P0.y - BUT.y) < 34 * q + 16) {
      fin = 0.001;
      Son.note(7, 0.12, 1.5);
      fx.pop(BUT.x, BUT.y - 20, 12, 110, 5);
    }
    place();
    const T0 = CALME ? 0 : t;
    g.z.r = 0.2 * dv + an * dv + gl * 0.45 + Math.sin(T0 * 1.6) * 0.03 + (rev > 1 ? Math.sin(t * 26) * 0.08 : 0);
    g.z.f = fin > 0.7 ? "ok" : fin > 0.35 ? "n" : rev > 0.55 ? "oh" : rev > 0.2 ? "n" : "c";
    g.star.y = H * 0.235 + Math.sin(t * 1.5) * 4;
    if (fin) {
      fin += dt;
      if (fin > 1.5) B2.go(V);
    }
    zz += dt;
    no += Math.hypot(vx, vy) * dt * 0.02;
  };
  g.fixe = (c) => {
    CO.forEach((e, i) => {
      const s = i ? -1 : 1,
        col = mix(p.r, p.t, 0.22),
        bout = e.x + s * e.a;
      rocher(c, e.x, e.y, e.a, e.b * 1.02, col, 5 + i * 4);
      /* on repart de ce côté : passé le bord de l'écran, elle finit en rond */
      if (i && V.ouv && V.ouv.d) {
        c.save();
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = "#000";
        c.beginPath();
        c.moveTo(V.R + 14, e.y - e.b * 2);
        c.lineTo(V.R + 160, e.y - e.b * 2);
        c.lineTo(V.R + 160, e.y + e.b * 2);
        c.lineTo(V.R + 14, e.y + e.b * 2);
        c.ellipse(V.R + 14, e.y, 70, e.b * 1.08, 0, PI / 2, -PI / 2, true);
        c.fill();
        c.restore();
      }
      /* ce qui pousse dessus, et ce qui pend dessous */
      for (const [f, h] of [
        [0.18, 26],
        [0.36, 20],
      ])
        gorgone(c, bout - s * e.a * f, e.y - e.b * (0.5 + f * 0.7), h * q * 1.2, f > 0.3 ? p.a2 : p.a, i + 3);
    });
    /* le nid de lumière, sur la corniche du haut */
    anemone(c, 352, H * 0.385 - 20 * q, 15 * q, p.a, 0, 3);
  };
  g.dessin = (c, t) => {
    const T0 = CALME ? 0.4 : t;
    halo(c, BUT.x + 40, BUT.y - 6, 150 * q, "#fff0b0", 0.5);
    /* le chemin, en petites lueurs : il s'éteint derrière elle */
    if (!SOLIDE) {
      let A = T1;
      CH.forEach((e, i) => {
        if (i >= et && i < CH.length) {
          const n = Math.max(2, Math.round(Math.hypot(e.x - A.x, e.y - A.y) / 40));
          for (let j = i === et ? Math.ceil(n * 0.35) : 1; j <= n; j++) {
            const u = j / n;
            lueur(c, lerp(A.x, e.x, u), lerp(A.y, e.y, u) - 10 * q, 2.6 * q, "#ffe9a8", 0.45 + (CALME ? 0 : 0.25 * Math.sin(t * 2.4 - (i * 5 + j) * 0.7)));
          }
        }
        A = e;
      });
    }
    c.save();
    c.translate(P0.x, P0.y);
    c.scale(ES * (Math.abs(dv) < 0.14 ? 0.14 : dv), ES);
    c.rotate(an);
    tortueProfil(
      c,
      {
        v: 1,
        n: 0.4 + 0.6 * cl(Math.hypot(vx, vy) / 90),
        l: fin ? cl(fin) : 0,
        dos: "#4c6fb0",
        vieux: 1,
        nod: rev > 0 ? -0.22 * Math.sin(PI * cl(rev)) : 0,
        rit: fin > 0.4,
      },
      T0 * 0.5 + no * 0.5,
    );
    c.restore();
    /* les bulles de son sommeil ; s'il se réveille, elles s'arrêtent */
    if (!rev && !fin && !B2.on)
      for (let i = 0; i < 3; i++) {
        const u = ((CALME ? 0.5 : zz * 0.42) + i / 3) % 1;
        bulle(c, g.z.x + 15 * q + u * 20 + Math.sin(u * 7 + i) * 4, g.z.y - 14 * q - u * 42 * q, (2.4 + u * 5) * q, 0.9 * Math.sin(u * PI));
      }
    if (but && !B2.on && !fin && !SOLIDE) {
      /* un fil de lumière va du doigt à elle */
      c.lineCap = "round";
      c.lineWidth = 2.4;
      c.setLineDash([1, 9]);
      c.strokeStyle = "rgba(255,244,206,.75)";
      c.beginPath();
      c.moveTo(but.x, but.y - 26);
      c.lineTo(P0.x, P0.y + 26 * q);
      c.stroke();
      c.setLineDash([]);
      halo(c, but.x, but.y, 40, "#ffffff", 0.35);
    }
    fx.dessin(c);
  };
  g.presse = () => et === 0 && !but;
  g.indice = (k) => {
    if (fin || B2.on || rev) return null;
    const e = CH[et],
      u = doux((k - 0.14) / 0.66),
      l = Math.min(1, 150 / (Math.hypot(e.x - P0.x, e.y - P0.y) || 1));
    /* la main part de sous elle, et l'emmène vers la prochaine étape */
    return {
      x: lerp(P0.x, e.x, Math.max(u * l, u > 0.98 ? 1 : 0)),
      y: lerp(P0.y, e.y, Math.max(u * l, u > 0.98 ? 1 : 0)) + 78 * q,
      p: k > 0.08 && k < 0.94 ? 1 : 0,
    };
  };
  place();
  return g;
};
