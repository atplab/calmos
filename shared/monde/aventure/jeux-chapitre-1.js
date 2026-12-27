/* Aventure, les jeux du chapitre 1 : un geste chacun, on rejoint l'étoile, et on ne perd jamais.
   JEUX.nom(V, o) rend un jeu = { z, star, maj(dt, t), dessin(c, t), avant(c, t), fixe(c), bas(p), bouge(p), haut(), indice(k), av(), gagne }.
   z = Zeni et star = l'étoile : c'est la vue (vues.js) qui les dessine, pour qu'ils voyagent d'un niveau à l'autre.
   indice(k) = où est la main qui montre le geste, à l'instant k de 0 à 1 ; av() = l'avancée, pour savoir si le geste sert.
   Règles tirées des essais : les repères sont sur la chose à toucher, rien d'important sous le doigt quand on tient,
   aucun blocage avec des gestes rapides, jamais de chronomètre ni de partie perdue. */
const JEUX = {};

/* 1. La bulle juste : tenir pour gonfler, lâcher quand elle a la taille du nid */
JEUX.bulle = (V, o = {}) => {
  const H = V.H,
    fx = FX(),
    p = o.pal,
    N = (
      o.flot
        ? [
            [112, 0.49, 23],
            [292, 0.365, 54],
            [196, 0.235, 38],
          ]
        : o.mob
          ? [
              [100, 0.43, 27],
              [300, 0.37, 42],
              [196, 0.28, 34],
            ]
          : [
              [112, 0.43, 31],
              [292, 0.37, 47],
              [196, 0.28, 21],
            ]
    ).map(([x, y, R]) => ({
      x,
      y: y * H,
      R,
      l: 0,
      ok: 0,
    }));
  const g = {
    z: {
      x: N[0].x,
      y: H * 0.8,
      s: 1.55,
      f: "n",
      r: 0,
    },
    star: {
      x: 198,
      y: H * 0.13,
      r: 17,
      vie: 0.12,
    },
    gagne: false,
  };
  let b = null,
    joie = 0,
    T0 = 0;
  const vise = () => N.find((n) => !n.ok);
  /* o.flot : des anneaux de glace qui dérivent, dans le désordre. La bulle lâchée va d'elle-même vers celui qui a sa taille */
  if (o.flot)
    N.forEach((n, i) =>
      Object.assign(n, { R: n.R * cl(H / 760, 0.72, 1), x0: [170, 214, 200][i], A: [100, 78, 104][i], w: [0.42, -0.34, 0.5][i], p: i * 2.2 }),
    );
  const ajuste = (r) => {
    let m = null;
    for (const n of N) if (!n.ok && !n.b && taille(r - n.R, n.R) && (!m || Math.abs(r - n.R) < Math.abs(r - m.R))) m = n;
    return m;
  };
  g.fixe = (k) => {
    if (o.flot) return;
    const bx = 200,
      by = H * 0.99;
    k.lineCap = "round";
    for (const [m, w] of [
      [0, 1],
      [1, 0.4],
    ]) {
      k.strokeStyle = m ? filet(p.a) : mix(teinter(p.a), NUIT, 0.42);
      const q = (x0, y0, cx, cy, x1, y1, l) => {
        k.lineWidth = m ? l * 0.2 : l;
        k.beginPath();
        k.moveTo(x0, y0);
        k.quadraticCurveTo(cx, cy, x1, y1);
        k.stroke();
      };
      const u = m ? -4 : 0;
      /* le tronc descend dans le noir du lieu d'après : jamais de bout qui flotte */
      q(bx + u, H + V.BL, bx + u, by + 60, bx + u, by + 40, 30);
      q(bx + u, by + 60, bx + 14 + u, H * 0.8, bx + u, H * 0.62, 30);
      q(bx + u, H * 0.63, bx - 12 + u, H * 0.52, N[2].x + u, N[2].y + N[2].R + 5, 20);
      for (const n of N.slice(0, 2))
        q(bx + u, H * (n.x < 200 ? 0.72 : 0.66), lerp(bx, n.x, 0.85) + u, H * (n.x < 200 ? 0.7 : 0.62), n.x + u, n.y + n.R + 5, 19);
      q(N[2].x + u, N[2].y - N[2].R - 5, N[2].x + u, H * 0.22, 198 + u, H * 0.165, 11);
    }
  };
  /* chaque toucher répond tout de suite : les bulles déjà lâchées montent à part (liste M) */
  let M = [],
    bo = 0;
  const pour = (m) => N.find((n) => !n.ok && Math.abs(n.x - m.x) < Math.max(16, n.R * 0.62)),
    taille = (e, R) => e > -Math.max(6.5, R * 0.2) && e < Math.max(8.5, R * 0.22);
  const TN = Tenue(T("Gonfle la bulle, puis laisse-la partir."));
  /* pour les essais : la taille à viser */
  if (o.flot) g.vise = () => (b ? [b.r, (N.find((n) => !n.ok && !n.b) || N[0]).R] : null);
  g.demo = () => TN.actif;
  g.tenue = TN;
  g.lampes = () =>
    N.map((n) => ({
      x: n.x,
      y: n.y,
      l: n.l,
    }));
  g.av = () => N.filter((n) => n.ok).length;
  g.bas = (d) => {
    if (g.gagne) return;
    b = {
      x: g.z.x,
      y: g.z.y - 53,
      r: 7,
      p: 0,
      vy: 0,
    };
    TN.bas(d);
    Son.ploc();
  };
  g.haut = () => {
    if (b) {
      b.p = 1;
      if (o.flot) {
        b.va = ajuste(b.r);
        if (b.va) b.va.b = { x: b.x, y: b.y, r: b.r, k: 0, x0: b.x, y0: b.y };
        else M.push(b);
      } else M.push(b);
      b = null;
    }
    TN.haut(TN.duree < 0.28);
    if (TN.mot()) g.mot = TN.mot();
    Son.tenu("b", 0, 0);
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    TN.maj(dt);
    joie = Math.max(0, joie - dt);
    g.z.f = joie > 0 || g.gagne ? "ok" : b ? "souffle" : "n";
    for (const n of N) {
      n.l = vers(n.l, n.ok, 3, dt);
      if (o.flot) {
        n.x = n.x0 + Math.sin(t * n.w + n.p) * n.A;
        n.y = n.yy ??= n.y;
        n.y = n.yy + Math.sin(t * 0.8 + n.p) * 7;
      }
      if (n.b && n.b.k < 1) {
        /* elle monte en courbe jusqu'à son anneau */
        n.b.k += dt / 1.05;
        const u = doux(n.b.k);
        n.b.x = lerp(n.b.x0, n.x, u * u);
        n.b.y = lerp(n.b.y0, n.y, u);
        if (n.b.k >= 1) {
          n.ok = 1;
          joie = 1.2;
          Son.note(1 + N.filter((n) => n.ok).length * 2, 0.13);
          fx.pop(n.x, n.y, 7, 70, 5);
          if (!vise()) {
            g.gagne = true;
            b = null;
            Son.tenu("b", 0, 0);
          }
        }
      } else if (n.b) {
        n.b.x = vers(n.b.x, n.x, 9, dt);
        n.b.y = vers(n.b.y, n.y, 9, dt);
        n.b.r = vers(n.b.r, n.R, 9, dt);
      }
    }
    const v = vise();
    g.star.vie = vers(g.star.vie, 0.12 + (N.filter((n) => n.ok).length / 3) * 0.88, 2, dt);
    if (!g.gagne) g.z.y = H * 0.8 + Math.sin(t * 1.4) * 4;
    if (!b && (g.ici || !o.mob)) T0 += dt;
    if (o.mob) g.z.x = 200 - Math.cos(T0 * 0.62) * 122; /* il va et vient, en partant du côté d'où il arrive */
    else if (o.flot) g.z.x = vers(g.z.x, 200, 3, dt);
    else if (v) g.z.x = vers(g.z.x, v.x, 3.4, dt);
    if (b) {
      b.r += 27 * dt;
      b.x = g.z.x;
      b.y = g.z.y - 46 - b.r;
      Son.tenu("b", 150 + b.r * 5, 0.05);
      if (b.r > 74) {
        fx.pop(b.x, b.y, 14, 110, 8);
        Son.ploc();
        b.r = 7;
        reagit(g, "oh", 0.5);
      }
    }
    {
      const n = b && (o.flot ? ajuste(b.r) : o.mob ? pour(b) : v);
      bo = vers(bo, n && taille(b.r - n.R, n.R) && b.r - n.R < 3 ? 1 : 0, 16, dt);
    }
    for (const m of M) {
      m.vy = Math.min(230, m.vy + 260 * dt);
      m.y -= m.vy * dt;
      const n = !o.flot && N.find((n) => !n.ok && Math.abs(n.x - m.x) < Math.max(16, n.R * 0.62) && m.y <= n.y && m.y + m.vy * dt * 2 >= n.y - 4);
      if (n) {
        const e = m.r - n.R;
        if (taille(e, n.R)) {
          n.ok = 1;
          n.b = {
            x: m.x,
            y: m.y,
            r: m.r,
          };
          m.fin = 1;
          joie = 1.2;
          Son.note(1 + N.filter((n) => n.ok).length * 2, 0.13);
          fx.pop(n.x, n.y, 7, 70, 5);
          if (!vise()) {
            g.gagne = true;
            b = null;
            Son.tenu("b", 0, 0);
          }
        } else if (e > 0) {
          fx.pop(m.x, m.y, 12, 100, 7);
          Son.ploc();
          m.fin = 1;
          reagit(g, "oups", 0.9);
        }
      }
      if (m.y < -90) {
        m.fin = 1;
        if (!b && joie <= 0) reagit(g, "oups", 0.7);
      }
    }
    M = M.filter((m) => !m.fin);
  };
  g.dessin = (c, t) => {
    const v = vise();
    for (const n of N) {
      halo(c, n.x, n.y, n.R * 2.3, p.a2, n.l * 0.95);
      if (n.l > 0.02) {
        rond(c, n.x, n.y, n.R);
        c.fillStyle = al("#ffdf94", 0.6 * n.l);
        c.fill();
      }
      if (n.b) bulle(c, n.b.x, n.b.y, n.b.r);
      if (b && !n.ok && !n.b && (o.flot || n === (o.mob ? pour(b) : v))) {
        rond(c, n.x, n.y, Math.min(b.r, n.R + 14));
        c.fillStyle = bo > 0.5 ? "rgba(255,226,140,.55)" : "rgba(255,255,255,.3)";
        c.fill();
      }
      c.lineWidth = 10;
      rond(c, n.x, n.y, n.R + 6);
      c.strokeStyle = mix(eteint(p.a), teinter(p.a2), n.l);
      c.stroke();
      sansOmbre(c);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + n.x;
        rond(c, n.x + Math.cos(a) * (n.R + 9), n.y + Math.sin(a) * (n.R + 9), 3.6);
        c.fillStyle = clair(p.a, 0.3 + n.l * 0.4);
        c.fill();
      }
      if (!n.ok) {
        const q = n === v && !o.mob && !o.flot ? 0.65 + Math.sin(t * 3) * 0.3 : 0.5;
        c.setLineDash([6, 7]);
        c.lineDashOffset = -t * 6;
        c.lineWidth = 2.4;
        c.strokeStyle = `rgba(255,255,255,${q})`;
        rond(c, n.x, n.y, n.R - 3);
        c.stroke();
        c.setLineDash([]);
      }
    }
    if (b && v && !N[0].ok && !o.mob && !o.flot) {
      c.setLineDash([5, 6]);
      c.lineWidth = 2.2;
      c.strokeStyle = "rgba(255,255,255,.75)";
      rond(c, b.x, b.y, v.R);
      c.stroke();
      c.setLineDash([]);
    }
    if (b && bo > 0.02) {
      halo(c, b.x, b.y, b.r * 2.3, "#ffe08a", 0.95 * bo);
      rond(c, b.x, b.y, b.r + 3);
      c.lineWidth = 4.5;
      c.strokeStyle = `rgba(255,224,130,${bo})`;
      c.stroke();
      const n = o.flot ? ajuste(b.r) : o.mob ? pour(b) : v;
      if (n) halo(c, n.x, n.y, n.R * 2.1, "#ffe08a", 0.6 * bo);
    }
    for (const m of b ? M.concat(b) : M) {
      const w = m.p ? 1 + Math.sin(t * 9) * 0.03 : 1;
      c.save();
      c.translate(m.x, m.y);
      c.scale(w, 2 - w);
      bulle(c, 0, 0, m.r);
      c.restore();
    }
    if (TN.actif && !b && !g.gagne) {
      const e = TN.etat(),
        R = (o.mob ? 27 : v ? v.R : 24) * e.q;
      if (e.p) bulle(c, g.z.x, g.z.y - 46 - R, R, 0.75 * e.a);
    }
    fx.dessin(c);
  };
  g.avant = (c) => {
    if (!b) TN.main(c, g.z.x + 62, g.z.y + 14);
  };
  g.indice = (k) => ({
    x: g.z.x + 34,
    y: g.z.y + 6,
    p: k > 0.22 && k < 0.8 ? 1 : 0,
  });
  return g;
};

/* 2. Le courant du doigt : brasser l'eau pour porter Zeni jusqu'à l'étoile */
JEUX.courant = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    M = 22,
    nx = Math.ceil(400 / M) + 2,
    ny = Math.ceil(H / M) + 2,
    U = new Float32Array(nx * ny),
    W = new Float32Array(nx * ny);
  /* o.contre : un vrai courant descend, plus fort au milieu ; derrière les rochers, l'eau est calme */
  const E = (
      o.contre
        ? [
            [82, 0.66],
            [316, 0.45],
            [112, 0.24],
          ]
        : [
            [318, 0.68],
            [84, 0.45],
            [300, 0.25],
          ]
    ).map(([x, y]) => ({
      x,
      y: y * H,
    })),
    rocs = (
      o.contre
        ? [
            [190, 0.57, 44],
            [222, 0.33, 38],
          ]
        : [
            [214, 0.6, 46],
            [176, 0.35, 40],
          ]
    ).map(([x, y, r]) => ({
      x,
      y: y * H,
      r,
    }));
  const g = {
    z: {
      x: o.contre ? 306 : 92,
      y: H * 0.78,
      s: 1.45,
      f: "c",
      r: 0,
    },
    star: {
      ...E[0],
      r: 16,
      vie: 1,
    },
    gagne: false,
  };
  let e = 0,
    vx = 0,
    vy = 0,
    q = null,
    saut = 0,
    fx = FX();
  const pts = Array.from(
    {
      length: 170,
    },
    (_, i) => ({
      x: rnd(i) * 400,
      y: rnd(i + 0.3) * H,
      a: rnd(i + 0.6),
    }),
  );
  const lire = (x, y) => {
    const i = cl(Math.floor(x / M), 0, nx - 2),
      j = cl(Math.floor(y / M), 0, ny - 2),
      u = cl(x / M - i),
      v = cl(y / M - j),
      k = j * nx + i,
      f = (A) => lerp(lerp(A[k], A[k + 1], u), lerp(A[k + nx], A[k + nx + 1], u), v);
    return [f(U), f(W) + (o.contre ? pente(x, y) : 0)];
  };
  /* il faiblit peu à peu quand on n'avance plus depuis un moment : personne ne reste bloqué */
  let lutte = 0;
  const pente = (x, y) => {
    let s = 15 + 36 * Math.exp(-(((x - 205) / 85) ** 2));
    for (const r of rocs) {
      const a = (x - r.x) / (r.r * 1.1),
        b = (y - r.y - r.r * 1.5) / (r.r * 1.6);
      s *= 1 - 0.85 * Math.exp(-(a * a + b * b));
    }
    return s * (1 - 0.9 * cl((lutte - 9) / 14));
  };
  /* o.glacons : des blocs de glace barrent la route. Le courant du doigt les pousse, Zeni aussi, et ils fondent peu à peu */
  const GL = o.glacons
    ? [
        [66, 0.585, 34],
        [338, 0.56, 38],
        [300, 0.36, 33],
        [246, 0.46, 30],
        [66, 0.34, 32],
        [108, 0.235, 30],
      ].map(([x, y, r], i) => ({ x, y: y * H, r, r0: r, vx: 0, vy: 0, a: i * 1.3, w: 0, i }))
    : [];
  const flotte = (dt) => {
    for (const b of GL) {
      const [u, v] = lire(cl(b.x, 0, 400), b.y),
        k = Math.min(1, dt * 2);
      b.vx += (u * 0.8 - b.vx) * k;
      b.vy += (v * 0.8 - b.vy) * k;
      b.x += b.vx * dt;
      b.y += b.vy * dt + Math.sin(tg * 1.1 + b.i) * 2 * dt;
      b.w = vers(b.w, cl(b.vx * 0.012, -0.8, 0.8), 3, dt);
      b.a += b.w * dt;
      if (g.ici && !g.gagne) b.r = Math.max(b.r0 * 0.42, b.r - dt * 0.42);
      if (b.x < b.r + 6 || b.x > 394 - b.r) {
        b.x = cl(b.x, b.r + 6, 394 - b.r);
        b.vx *= -0.4;
      }
      if (b.y < H * 0.12 || b.y > H * 0.9) {
        b.y = cl(b.y, H * 0.12, H * 0.9);
        b.vy *= -0.4;
      }
      for (const r of rocs) {
        const dx = b.x - r.x,
          dy = b.y - r.y,
          l = Math.hypot(dx, dy) || 1,
          m = r.r + b.r + 2;
        if (l < m) {
          b.x = r.x + (dx / l) * m;
          b.y = r.y + (dy / l) * m;
        }
      }
      for (const e of GL) {
        if (e.i <= b.i) continue;
        const dx = b.x - e.x,
          dy = b.y - e.y,
          l = Math.hypot(dx, dy) || 1,
          m = (b.r + e.r + 2 - l) / 2;
        if (m > 0) {
          b.x += (dx / l) * m;
          b.y += (dy / l) * m;
          e.x -= (dx / l) * m;
          e.y -= (dy / l) * m;
        }
      }
      /* Zeni, dans sa bulle, les pousse et ralentit un peu */
      const dx = b.x - g.z.x,
        dy = b.y - g.z.y,
        l = Math.hypot(dx, dy) || 1,
        m = b.r + 30 - l;
      if (m > 0) {
        b.x += (dx / l) * m * 0.7;
        b.y += (dy / l) * m * 0.7;
        g.z.x -= (dx / l) * m * 0.3;
        g.z.y -= (dy / l) * m * 0.3;
        const n = (vx * dx + vy * dy) / l;
        if (n > 0) {
          b.vx += (dx / l) * n * 0.5;
          b.vy += (dy / l) * n * 0.5;
          vx -= (dx / l) * n * 0.25;
          vy -= (dy / l) * n * 0.25;
          if (n > 40 && tg - (b.t || 0) > 0.5) {
            b.t = tg;
            Son.note(b.i % 5, 0.05, 0.3);
          }
        }
      }
    }
  };
  const glacon = (c, b) => {
    c.save();
    c.translate(b.x, b.y);
    c.rotate(b.a);
    const L = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU,
        r = b.r * (0.98 + 0.14 * rnd(b.i * 9 + i));
      L.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    halo(c, 0, 0, b.r * 1.7, "#cfefff", 0.35);
    facettes(c, L);
    P(c, "#a6dcf7", -b.r, b.r);
    facettes(c, [L[4], L[5], L[6], [b.r * 0.2, -b.r * 0.1], [-b.r * 0.35, b.r * 0.1]]);
    c.fillStyle = "rgba(255,255,255,.5)";
    c.fill();
    c.lineWidth = 2.4;
    c.lineJoin = "round";
    c.strokeStyle = "rgba(255,255,255,.8)";
    facettes(c, L);
    c.stroke();
    c.restore();
  };
  let tg = 0;
  g.fixe = (c) => {
    for (const r of rocs) {
      rocher(c, r.x, r.y, r.r * 1.05, r.r, mix(p.r, p.t, 0.3), r.x);
    }
    corail(c, rocs[0].x - 6, rocs[0].y - 34, 44, p.a, 3);
    eponges(c, rocs[1].x + 4, rocs[1].y - 28, 30, "#ff9f8a", 1);
  };
  g.av = () => e;
  g.bas = (d) => {
    q = {
      ...d,
    };
  };
  g.haut = () => {
    q = null;
  };
  g.bouge = (d) => {
    if (!q) return;
    const dx = d.x - q.x,
      dy = d.y - q.y,
      dt = Math.max(0.008, d.dt || 0.016),
      l = Math.hypot(dx, dy);
    if (l < 0.5) return;
    const n = Math.ceil(l / 14),
      sx = cl((dx / dt) * 0.42, -300, 300),
      sy = cl((dy / dt) * 0.42, -300, 300);
    for (let s = 1; s <= n; s++) {
      const x = q.x + (dx * s) / n,
        y = q.y + (dy * s) / n;
      for (let j = -3; j <= 3; j++)
        for (let i = -3; i <= 3; i++) {
          const a = Math.round(x / M) + i,
            b = Math.round(y / M) + j;
          if (a < 0 || b < 0 || a >= nx || b >= ny) continue;
          const f = Math.exp(-(i * i + j * j) / 4.5) * 0.5;
          U[b * nx + a] = lerp(U[b * nx + a], sx, f);
          W[b * nx + a] = lerp(W[b * nx + a], sy, f);
        }
    }
    q = {
      ...d,
    };
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    const d = Math.exp(-dt * 0.85);
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const k = j * nx + i,
          b = Math.min(1, dt * 2.4);
        U[k] = lerp(U[k], (U[k - 1] + U[k + 1] + U[k - nx] + U[k + nx]) / 4, b) * d;
        W[k] = lerp(W[k], (W[k - 1] + W[k + 1] + W[k - nx] + W[k + nx]) / 4, b) * d;
      }
    for (const a of pts) {
      const [u, v] = lire(a.x, a.y);
      a.u = u;
      a.v = v;
      a.x += (u + 5) * dt;
      a.y += (v + Math.sin(a.x * 0.02 + t) * 3) * dt;
      a.a += dt * 0.25;
      if (a.a > 1 || a.x < -10 || a.x > 410 || a.y < -10 || a.y > H + 10) {
        a.x = Math.random() * 400;
        a.y = Math.random() * H;
        a.a = 0;
      }
    }
    tg = t;
    flotte(dt);
    if (g.gagne) return;
    if (g.ici) lutte += dt;
    const z = g.z,
      [u, v] = lire(z.x, z.y),
      k = Math.min(1, dt * 3.2);
    vx += (u * 1.05 - vx) * k;
    vy += (v * 1.05 - vy) * k;
    z.x += vx * dt;
    z.y += vy * dt;
    z.r = vers(z.r, cl(vx * 0.004, -0.5, 0.5), 4, dt);
    for (const r of rocs) {
      const a = z.x - r.x,
        b = z.y - r.y,
        l = Math.hypot(a, b) || 1,
        m = r.r + 29;
      if (l < m) {
        z.x = r.x + (a / l) * m;
        z.y = r.y + (b / l) * m;
        const n = (vx * a + vy * b) / l;
        if (n < 0) {
          vx -= (n * 1.4 * a) / l;
          vy -= (n * 1.4 * b) / l;
        }
      }
    }
    if (z.x < 52) {
      z.x = 52;
      vx = Math.abs(vx) * 0.5;
    }
    if (z.x > 348) {
      z.x = 348;
      vx = -Math.abs(vx) * 0.5;
    }
    if (z.y < H * 0.14) {
      z.y = H * 0.14;
      vy = Math.abs(vy) * 0.5;
    }
    if (z.y > H * 0.88) {
      z.y = H * 0.88;
      vy = o.contre && vy < 110 ? 0 : -Math.abs(vy) * 0.5;
    }
    saut = Math.max(0, saut - dt);
    if (dist(z, g.star) < 50 && saut <= 0) {
      e++;
      lutte = 0;
      Son.note(1 + e * 2, 0.13);
      fx.pop(z.x, z.y, 6, 60, 4);
      z.f = "ok";
      if (e >= E.length) g.gagne = true;
      else saut = 0.9;
    }
    if (!g.gagne) {
      const T1 = E[e];
      g.star.x = vers(g.star.x, T1.x, 3.2, dt);
      g.star.y = vers(g.star.y, T1.y, 3.2, dt);
    }
    if (saut <= 0 && !g.gagne) z.f = Math.hypot(vx, vy) > 40 ? "n" : "c";
  };
  g.dessin = (c) => {
    c.lineCap = "round";
    for (const a of pts) {
      const s = Math.hypot(a.u || 0, a.v || 0),
        k = Math.sin(PI * cl(a.a));
      c.strokeStyle = `rgba(226,251,255,${k * cl(0.16 + s / 130, 0, 0.9)})`;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(a.x - cl((a.u || 0) * 0.13, -34, 34) - 1, a.y - cl((a.v || 0) * 0.13, -34, 34));
      c.stroke();
    }
    for (const b of GL) glacon(c, b);
  };
  g.bul = 33;
  if (o.contre) g.lent = 0.62; /* la main montre un geste plus vif */
  const nb = NAIT();
  g.avant = (c, t) => {
    const k = nb(t);
    bulle(c, g.z.x, g.z.y, 33 * (0.6 + 0.4 * k), k);
    fx.dessin(c);
  };
  /* contre le courant, la main fait le tour des rochers, par le haut */
  const detour = (a, b) => {
    for (const r of rocs) {
      const l = dist(a, b) || 1,
        ux = (b.x - a.x) / l,
        uy = (b.y - a.y) / l,
        s = (r.x - a.x) * ux + (r.y - a.y) * uy,
        m = r.r + 34;
      if (s < 0 || s > l || Math.abs((r.x - a.x) * uy - (r.y - a.y) * ux) > m) continue;
      const n = ux > 0 ? 1 : -1;
      return { x: r.x + uy * n * (m + 16), y: r.y - ux * n * (m + 16) };
    }
    return b;
  };
  g.indice = (k) => {
    const a = g.z,
      b = o.contre ? detour(g.z, g.star) : g.star,
      u = doux((k - 0.2) / 0.5),
      l = Math.max(1, dist(a, b)),
      x0 = a.x - ((b.x - a.x) / l) * 40,
      y0 = a.y - ((b.y - a.y) / l) * 40;
    return {
      x: lerp(x0, lerp(a.x, b.x, 0.62), u),
      y: lerp(y0, lerp(a.y, b.y, 0.62), u),
      p: k > 0.16 && k < 0.74 ? 1 : 0,
    };
  };
  return g;
};

/* 3. Les anneaux : tourner pour aligner les ouvertures et libérer l'étoile */
JEUX.anneaux = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    x = 200,
    y = H * 0.45,
    w = o.tournent ? 25 : 23,
    fx = FX(),
    A = (
      o.tournent
        ? [
            [54, -1.9],
            [92, 0.35],
            [131, 3.5],
          ]
        : o.lies
          ? [
              [48, 0.4],
              [83, 3.7],
              [118, 5.4],
              [153, 2.4],
            ]
          : [
              [48, -1.9],
              [83, 0.35],
              [118, 3.5],
              [153, 1.6],
            ]
    ).map(([r, a]) => ({
      r,
      a,
      v: 0,
      l: 0,
    })),
    NA = A.length - 1; /* le plus grand */
  const g = {
    z: {
      x: 200,
      y: H * (NA > 2 ? 0.85 : 0.82),
      s: 1.5,
      f: "n",
      r: 0,
    },
    star: {
      x,
      y,
      r: 17,
      vie: 1,
    },
    gagne: false,
  };
  /* o.tournent : les deux grands tournent tout seuls. Le doigt les arrête ; arrêté au bon endroit, un anneau y reste */
  if (o.tournent) {
    A[0].a = 2.3;
    A[1].t = 0.95;
    A[2].t = -0.75;
  }
  let s = -1,
    q = 0,
    der = 0,
    sort = 0,
    dir = PI / 2,
    fl = A[1].r - 12;
  const gap = (r) => Math.asin(24 / r);
  g.bas = (d) => {
    if (g.gagne) return;
    const l = Math.hypot(d.x - x, d.y - y);
    s = 0;
    while (s < NA && l > (A[s].r + A[s + 1].r) / 2) s++;
    q = Math.atan2(d.y - y, d.x - x);
    cale();
  };
  /* arrêté devant l'ouverture du petit : il se met en place aussitôt */
  const cale = () => {
    const a = A[s];
    if (!o.tournent || s < 1 || a.ok || Math.abs(ang(a.a - A[0].a)) > gap(a.r) * 1.35) return;
    a.ok = 1;
    Son.note(2 + A.filter((e) => e.ok).length * 2, 0.12);
    fx.pop(x + Math.cos(A[0].a) * a.r, y + Math.sin(A[0].a) * a.r, 7, 70, 4);
    reagit(g, "ok", 0.8);
  };
  g.bouge = (d) => {
    if (s < 0 || g.gagne) return;
    const a = Math.atan2(d.y - y, d.x - x),
      e = ang(a - q);
    q = a;
    /* un anneau en place entraîne tous ceux qui le sont, et le petit */
    if (o.tournent && (!s || A[s].ok)) for (const [i, b] of A.entries()) b.a += !i || b.ok || i === s ? e : 0;
    else A[s].a += e;
    A[s].v = e / Math.max(0.008, d.dt || 0.016);
    if (o.tournent) A[s].v = 0;
    cale();
    if (o.lies) for (let i = s - 1; i >= 0; i--) A[i].a += e;
    const k = Math.floor(A[s].a / 0.32);
    if (k !== der) {
      der = k;
      Son.note(s, 0.028, 0.25);
    }
  };
  g.haut = () => {
    s = -1;
  };
  const alignes = () => {
    if (o.tournent) return A[1].ok ? (A[2].ok ? 2 : 1) : 0;
    let k = 0;
    for (let i = 1; i <= NA; i++) if (Math.abs(ang(A[i].a - A[0].a)) < gap(A[i].r) * 1.02) k = k === i - 1 ? i : k;
    return k;
  };
  g.av = () => alignes();
  g.maj = (dt) => {
    fx.maj(dt);
    const k = alignes();
    fl = vers(fl, k === NA ? 330 : A[k + 1] ? A[k + 1].r - 12 : 160, 10, dt);
    A.forEach((a, i) => {
      a.l = vers(a.l, (i <= k && (k > 0 || g.gagne)) || a.ok ? 1 : 0, 6, dt);
      if (a.ok) a.a += ang(A[0].a - a.a) * Math.min(1, dt * 9);
      else if (a.t && s !== i) a.a += a.t * dt;
      if (s !== i && !o.lies) {
        a.a += a.v * dt;
        a.v *= Math.exp(-dt * 5);
      }
      if (i && i <= k && s < 0) a.a += ang(A[0].a - a.a) * Math.min(1, dt * 7);
    });
    if (!g.gagne && k === NA && (s < 0 || o.tournent)) {
      g.gagne = true;
      g.long = 1.5;
      dir = A[0].a;
      Son.note(6, 0.12);
    }
    if (g.gagne) {
      sort = Math.min(1, sort + dt / 1.1);
      const l = doux(sort) * (A[NA].r + 47);
      g.star.x = x + Math.cos(dir) * l;
      g.star.y = y + Math.sin(dir) * l;
      g.z.f = "ok";
    }
  };
  g.dessin = (c, t) => {
    halo(c, x, y, 150, "#ffe9a6", 0.5);
    if (sort < 1) {
      c.save();
      c.globalAlpha *= cl((1 - sort) * 3);
      faisceau(c, x, y, A[0].a, fl);
      c.restore();
    }
    if (o.lies)
      for (let i = 0; i < NA; i++)
        for (const m of [2.1, 3.3, 4.4]) {
          const a = A[i + 1].a + m,
            r = (A[i].r + A[i + 1].r) / 2;
          perle(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 5.4, "#ffe0a0");
        }
    /* en laine, chacun a la couleur d'une couche de la boule de Filou */
    A.forEach((a, i) => anneau(c, x, y, a.r, w, a.a, gap(a.r), ST === "laine" ? LAINES[i] || "#7fd6b8" : mix(p.a, p.r, 0.3 + i * 0.08), a.l));
    if (s >= 0) {
      rond(c, x, y, A[s].r + w / 2 + 3);
      c.lineWidth = 2;
      c.strokeStyle = "rgba(255,255,255,.35)";
      c.stroke();
    }
    fx.dessin(c);
  };
  g.indice = (k) => {
    if (o.tournent) {
      /* la main attend au passage de l'ouverture, et arrête l'anneau quand il arrive */
      const i = A[1].ok ? 2 : 1,
        a = A[i],
        reste = Math.abs(ang(a.a - A[0].a)),
        r = a.r,
        b = A[0].a + 0.5;
      return { x: x + Math.cos(b) * r, y: y + Math.sin(b) * r, p: reste < gap(a.r) * 0.9 || s === i ? 1 : 0 };
    }
    const al = Math.min(alignes(), NA - 1),
      i = o.lies ? al : al + 1,
      vis = o.lies ? A[i + 1].a : A[0].a;
    if (s >= 0) {
      const f = q + cl(ang((o.lies ? A[Math.min(s + 1, NA)].a : A[0].a) - A[s].a), -0.05, 0.05);
      return {
        x: x + Math.cos(f) * A[s].r,
        y: y + Math.sin(f) * A[s].r,
        p: k > 0.16 && k < 0.74 ? 1 : 0,
      };
    }
    const a0 = A[i].a,
      e = ang(vis - a0),
      u = doux((k - 0.2) / 0.5),
      a = a0 + PI * 0.16 * Math.sign(e || 1) + Math.sign(e || 1) * Math.min(Math.abs(e), 1.3) * u;
    return {
      x: x + Math.cos(a) * A[i].r,
      y: y + Math.sin(a) * A[i].r,
      p: k > 0.16 && k < 0.74 ? 1 : 0,
    };
  };
  return g;
};

/* 4. Les ombres : promener la lumière de Zeni sur des monstres qui n'en sont pas */
const BETES = {
  crabe(c, k, t) {
    if (ST !== "laine") return FAUNE.crabe(c, k, t);
    const col = "#ff8a6b",
      e = teinter(col);
    c.strokeStyle = e;
    c.lineWidth = 3.4;
    c.lineCap = "round";
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(s * 12, 4 + i * 2);
        c.quadraticCurveTo(s * (24 + i * 2), 2 + i * 4, s * (25 + i * 3), 13 + i * 2);
        c.stroke();
      }
      const a = Math.sin(t * 2 + s) * 2 * k;
      c.beginPath();
      c.moveTo(s * 14, -2);
      c.quadraticCurveTo(s * 28, -6, s * 26, -18 + a);
      c.stroke();
      c.beginPath();
      c.arc(s * 26, -24 + a, 8, 0.4 - (s > 0 ? 0.2 : 0), PI * 1.75);
      c.closePath();
      P(c, col, -32, -14);
    }
    ell(c, 0, 2, 19, 13);
    P(c, col, -12, 15);
    yeux(c, 0, -2, 7, 3, k);
    sourire(c, 0, 7, 4);
  },
  huitre(c, k, t) {
    if (ST !== "laine") return FAUNE.huitre(c, k, t);
    const th = 0.05 + 0.25 * k;
    bivalve(c, {
      R: 25,
      th,
      m: 7,
      t,
      col: "#c9b0ee",
      bas: "#b79be0",
      int: "#f3c6e4",
      perle(c) {
        rond(c, 0, 8, 6.4);
        c.fillStyle = "#fff4e4";
        c.fill();
      },
    });
    halo(c, 0, 6, 20, "#ffffff", k * 0.6);
    yeux(c, 0, ptValve(0.5, 0.7, th)[1] * 25 + 4, 8, 3, k);
  },
  meduse(c, k, t) {
    if (ST !== "laine") return FAUNE.meduse(c, k, t);
    meduse(c, 0, 4, 21, "#8fd0ff", t);
    yeux(c, 0, -3, 7, 2.8, k);
    sourire(c, 0, 4, 3.4);
  },
  oursin(c, k, t) {
    if (ST !== "laine") return FAUNE.oursin(c, k, t);
    c.lineCap = "round";
    c.strokeStyle = teinter("#8a6be0");
    c.lineWidth = 3.4;
    for (let i = 0; i < 17; i++) {
      const a = (i / 17) * TAU,
        l = 26 + (i % 2) * 6 + Math.sin(t * 2 + i) * 1.4;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(a) * l, Math.sin(a) * l);
      c.stroke();
    }
    rond(c, 0, 0, 17);
    P(c, "#9a7cf0", -17, 17);
    yeux(c, 0, -2, 6.4, 3, k);
    sourire(c, 0, 5, 3.6);
  },
  poulpe(c, k, t, col = "#ff9fc0") {
    if (ST !== "laine") return FAUNE.poulpe(c, k, t, col);
    c.strokeStyle = teinter(col);
    c.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const s = (i - 2.5) / 2.5;
      c.lineWidth = 6.4;
      c.beginPath();
      c.moveTo(s * 11, 6);
      c.quadraticCurveTo(s * 20, 16, s * 25 + Math.sin(t * 1.6 + i) * 3 * k, 22 + (i % 2) * 5);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-15, 10);
    c.bezierCurveTo(-24, -28, 24, -28, 15, 10);
    c.quadraticCurveTo(0, 16, -15, 10);
    P(c, col, -20, 14);
    yeux(c, 0, -3, 6.6, 3.1, k);
    sourire(c, 0, 4, 3.6);
  },
};
JEUX.ombres = (V, o = {}) => {
  const H = V.H,
    fx = FX(),
    /* o.caches : deux monstres se cachent derrière deux autres. d = derrière qui ; il sort quand on a vu qui était devant */
    B = (
      o.caches
        ? [
            ["huitre", 84, 0.68],
            ["oursin", 316, 0.64],
            ["poulpe", 158, 0.53, 0],
            ["crabe", 262, 0.47, 1],
            ["meduse", 92, 0.37],
          ]
        : o.geant
          ? [
              ["crabe", 136, 0.7],
              ["oursin", 264, 0.7],
              ["poulpe", 200, 0.605],
              ["huitre", 202, 0.505],
              ["meduse", 200, 0.385],
            ]
          : [
              ["crabe", 80, 0.655],
              ["poulpe", 318, 0.68],
              ["oursin", 200, 0.52],
              ["huitre", 92, 0.39],
              ["meduse", 312, 0.365],
            ]
    ).map(([n, x, y, d], i) => ({
      n,
      x,
      y: y * H - 10,
      l: 0,
      ok: 0,
      k: i,
      d,
      x1: x,
      y1: y * H - 10,
      s: d === undefined ? 1 : 0 /* 1 = il est sorti */,
    }));
  const range1 = () => {
    for (const b of B)
      if (b.d !== undefined) {
        const a = B[b.d],
          u = doux(b.s),
          m = Math.sin(u * PI) * 26;
        b.x = lerp(a.x1 + (a.x1 < 200 ? 17 : -17), b.x1, u);
        b.y = lerp(a.y1 - 26, b.y1, u) - m;
      }
  };
  range1();
  const g = {
    z: {
      x: o.geant ? 62 : 200,
      y: H * 0.83,
      s: 1.4,
      f: "n",
      r: 0,
    },
    star: {
      x: 200,
      y: H * 0.2,
      r: 17,
      vie: 0,
      voile: 1,
    },
    gagne: false,
    presence: 1,
  };
  /* chacun sur sa roche, là où il est vraiment. Dans la pile, le crabe et l'oursin partagent la grande du bas, la pieuvre et la méduse nagent */
  g.fixe = (c) => {
    const col = mix(o.pal.r, o.pal.t, 0.4);
    if (o.geant) {
      rocher(c, 200, B[0].y1 + 38, 132, 25, col, 7);
      rocher(c, B[3].x1, B[3].y1 + 32, 42, 13, col, 3);
    } else for (const b of B) rocher(c, b.x1, b.y1 + 33, o.caches ? 50 : 60, o.caches ? 17 : 19, col, Math.round(b.x1));
  };
  let but = null,
    noir,
    sil = {},
    silST = "";
  g.av = () => B.filter((b) => b.ok).length;
  g.bas = (d) => {
    but = {
      x: d.x,
      y: d.y - 62,
    };
  };
  g.bouge = g.bas;
  g.haut = () => {
    but = null;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    const z = g.z;
    if (but && !g.gagne) {
      const k = 5;
      z.x = vers(z.x, cl(but.x, 30, 370), k, dt);
      z.y = vers(z.y, cl(but.y, H * 0.14, H * 0.88), k, dt);
    } else if (!g.gagne) z.y += Math.sin(t * 1.5) * 4 * dt;
    if (g.gagne) g.jour = Math.min(1, (g.jour || 0) + dt / 0.8); /* des yeux dans le noir : il n'est pas rassuré, jusqu'à ce qu'il voie qui c'est */
    else if (o.geant && !(g.j > 0) && !B[4].ok) reagit(g, B.filter((b) => b.ok).length > 1 ? "oups" : "peur", 0.12);
    else if (!(g.j > 0) && B.some((b) => !b.ok && b.l < 0.8 && Math.hypot(z.x - b.x, z.y - 20 - b.y) < 112)) reagit(g, "peur", 0.12);
    let n = 0;
    if (o.caches) {
      for (const b of B) {
        if (b.s >= 1 || !B[b.d].ok || t - B[b.d].n0 < 0.5) continue;
        if (!b.s) Son.note(4, 0.07, 0.6);
        b.s = Math.min(1, b.s + dt / 0.9);
      }
      range1();
    }
    for (const b of B) {
      if (!b.ok) {
        const d = Math.min(Math.hypot(z.x - b.x, z.y - 20 - b.y), but ? Math.hypot(z.x - b.x, z.y + 50 - b.y) : 1e3);
        b.l = cl(b.l + (d < 74 && b.s >= 1 ? dt / 0.75 : -dt / 1.6));
        if (b.l >= 1) {
          b.ok = 1;
          b.n0 = t;
          Son.note(1 + B.filter((b) => b.ok).length, 0.13);
          fx.pop(b.x, b.y, 8, 60, 5);
          z.f = "ok";
          g.j = 0.9;
        }
      }
      n += b.ok;
    }
    if (g.j > 0) {
      g.j -= dt;
      if (g.j <= 0 && !g.gagne) z.f = "n";
    }
    g.star.vie = vers(g.star.vie, n === 5 ? 1 : 0, 2, dt);
    if (n === 5 && g.star.vie > 0.9 && !g.gagne) {
      g.gagne = true;
      g.long = 1.7;
      z.f = "ok";
    }
  };
  const silhouette = (n) => {
    if (silST !== ST) {
      sil = {};
      silST = ST;
    }
    if (!sil[n]) {
      const s = 90,
        u = 3,
        t = toile(s * u, s * u),
        k = t.getContext("2d");
      k.scale(u, u);
      k.translate(s / 2, s / 2);
      const K0 = K;
      K = 0;
      BETES[n](k, 0, 0);
      K = K0;
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.globalCompositeOperation = "source-in";
      k.fillStyle = "#33348a";
      k.fillRect(0, 0, s * u, s * u);
      sil[n] = t;
    }
    return sil[n];
  };
  /* o.geant : un seul grand monstre. Sous la lumière, c'est une pile d'amis. Son ombre est trouée là où l'on éclaire */
  let gea,
    yeuxG = 1;
  const geant = (c, t, pr) => {
    const seul = B.every((b) => b.ok) ? 0 : 1;
    yeuxG = vers(yeuxG, B[4].ok ? 0 : 1, 6, 1 / 60);
    if (pr < 0.02 || (!seul && B.every((b) => b.l >= 1) && g.star.vie > 0.95)) return;
    /* son contour doit rester net : la moitié de la taille de l'écran, et la taille entière sur un petit écran */
    const di = V.pw > 900 ? 2 : 1,
      w = Math.ceil(V.pw / di),
      h = Math.ceil(V.ph / di);
    if (!gea || gea.width !== w || gea.height !== h) gea = toile(w, h);
    const k = gea.getContext("2d"),
      s = V.k / di,
      vt = CALME ? 0 : t,
      f = Math.sin(vt * 1.1) * 3,
      x0 = 200;
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = "source-over";
    k.clearRect(0, 0, w, h);
    k.setTransform(s, 0, 0, s, (V.ox - V.L) * s, V.oy * s);
    k.fillStyle = k.strokeStyle = "#33348a";
    k.lineCap = k.lineJoin = "round";
    for (const e of [-1, 1]) {
      /* ses bras, et trois griffes au bout */
      const X = (x) => x0 + e * x,
        yb = H * 0.47 + Math.sin(vt * 0.9 + e) * 5;
      k.lineWidth = 34;
      k.beginPath();
      k.moveTo(X(84), H * 0.585);
      k.quadraticCurveTo(X(150), H * 0.6, X(152), yb + 20);
      k.stroke();
      k.lineWidth = 13;
      for (const d of [-1, 0, 1]) {
        k.beginPath();
        k.moveTo(X(152 + d * 9), yb + 14);
        k.quadraticCurveTo(X(152 + d * 20), yb - 4, X(148 + d * 23), yb - 24 - (d ? 0 : 8));
        k.stroke();
      }
    }
    k.beginPath();
    k.moveTo(8, H + 30);
    k.bezierCurveTo(30, H * 0.86, 52, H * 0.8, 54, H * 0.73);
    k.bezierCurveTo(50, H * 0.66, 56, H * 0.55, 98 + f, H * 0.53);
    k.bezierCurveTo(132 + f, H * 0.51, 138 + f, H * 0.47, 137 + f, H * 0.425);
    k.bezierCurveTo(136 + f, H * 0.37, 142 + f, H * 0.34, 152 + f, H * 0.322);
    k.lineTo(136 + f, H * 0.262);
    k.quadraticCurveTo(162 + f, H * 0.278, 176 + f, H * 0.304);
    k.quadraticCurveTo(200 + f, H * 0.294, 224 + f, H * 0.304);
    k.quadraticCurveTo(238 + f, H * 0.278, 264 + f, H * 0.262);
    k.lineTo(248 + f, H * 0.322);
    k.bezierCurveTo(258 + f, H * 0.34, 264 + f, H * 0.37, 263 + f, H * 0.425);
    k.bezierCurveTo(262 + f, H * 0.47, 268 + f, H * 0.51, 302 + f, H * 0.53);
    k.bezierCurveTo(344, H * 0.55, 350, H * 0.66, 346, H * 0.73);
    k.bezierCurveTo(348, H * 0.8, 370, H * 0.86, 392, H + 30);
    k.closePath();
    k.fill();
    k.globalCompositeOperation = "destination-out";
    const trou = (x, y, r, a) => {
      const q = k.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(0,0,0,${a})`);
      q.addColorStop(0.62, `rgba(0,0,0,${a * 0.94})`);
      q.addColorStop(1, "rgba(0,0,0,0)");
      k.fillStyle = q;
      rond(k, x, y, r);
      k.fill();
    };
    trou(g.z.x + 4, g.z.y - 40, 104, 0.66);
    for (const b of B) if (b.l > 0.02) trou(b.x, b.y, 30 + 66 * doux(b.l), doux(b.l));
    c.save();
    c.globalAlpha = 0.97 * pr * (1 - 0.13 * B.filter((b) => b.ok).length);
    c.drawImage(gea, V.L - V.ox, -V.oy, V.R - V.L, H);
    /* ses deux yeux suivent Zeni */
    c.globalAlpha = pr * yeuxG * (1 - B[4].l);
    if (c.globalAlpha > 0.02) {
      const cli = !CALME && Math.sin(t * 0.7) > 0.975 ? 0.1 : 1,
        rx = cl((g.z.x - 200) / 150, -1, 1),
        ry = cl((g.z.y - H * 0.38) / 260, -1, 1);
      for (const e of [-1, 1]) {
        c.save();
        c.translate(200 + f + e * 27, H * 0.375);
        halo(c, 0, 0, 34, "#ffd766", 0.5);
        c.rotate(e * 0.34);
        c.scale(1, cli);
        c.beginPath();
        c.moveTo(-20, -2);
        c.quadraticCurveTo(0, -18, 20, -2);
        c.quadraticCurveTo(0, 14, -20, -2);
        c.fillStyle = "#ffd766";
        c.fill();
        ell(c, rx * 7, -2 + ry * 3, 3.4, 8);
        c.fillStyle = "#20140a";
        c.fill();
        c.restore();
      }
    }
    c.restore();
  };
  /* ceux qui se cachent encore se dessinent les premiers : on ne voit que ce qui dépasse */
  const ordre = () => (o.caches ? [...B].sort((a, b) => (a.s < 1 ? 0 : 1) - (b.s < 1 ? 0 : 1)) : B);
  g.dessin = (c, t) => {
    for (const b of ordre()) {
      c.save();
      c.translate(b.x, b.y + (b.ok ? -Math.abs(Math.sin((t - b.n0) * 3)) * 5 * Math.exp(-(t - b.n0) * 0.6) : 0));
      BETES[b.n](c, b.ok, t);
      c.restore();
    }
    if (SOLIDE) return;
    const pr = cl(g.presence) * (1 - g.star.vie * 0.45) * (1 - doux(g.jour || 0)),
      w = V.pw >> 2,
      h = V.ph >> 2; /* floue de nature : un quart de la taille suffit */
    if (!noir || noir.width !== w || noir.height !== h) noir = toile(w, h);
    const k = noir.getContext("2d"),
      s = V.k / 4;
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = "source-over";
    k.clearRect(0, 0, w, h);
    k.fillStyle = "#161552";
    k.fillRect(0, 0, w, h);
    k.globalCompositeOperation = "destination-out";
    k.setTransform(s, 0, 0, s, (V.ox - V.L) * s, V.oy * s);
    const trou = (x, y, r) => {
      {
        const q = k.createRadialGradient(x, y, 0, x, y, r);
        q.addColorStop(0, "rgba(0,0,0,1)");
        q.addColorStop(0.55, "rgba(0,0,0,.85)");
        q.addColorStop(1, "rgba(0,0,0,0)");
        k.fillStyle = q;
        rond(k, x, y, r);
        k.fill();
      }
    };
    trou(g.z.x + 4, g.z.y - 40, 112 + Math.sin(t * 2) * 3);
    for (const b of B) if (b.l > 0.02) trou(b.x, b.y, 74 * doux(b.l));
    if (g.star.vie > 0.02) trou(g.star.x, g.star.y, 150 * g.star.vie);
    c.save();
    c.globalAlpha = 0.95 * pr;
    c.drawImage(noir, V.L - V.ox, -V.oy, V.R - V.L, H);
    c.restore();
    if (o.geant) return void geant(c, t, pr);
    for (const b of ordre()) {
      const a = (1 - b.l) * pr * (b.s < 1 && B[b.d].ok ? Math.max(0.35, b.s) : 1);
      if (a < 0.02) continue;
      const o2 = Math.sin(t * 0.9 + b.k * 2) * 3;
      c.save();
      c.globalAlpha = a;
      c.translate(b.x, b.y - 18 + o2);
      c.scale(1 + b.l * 0.2, 1 + b.l * 0.2);
      c.drawImage(silhouette(b.n), -82, -88, 164, 164);
      const cl2 = Math.sin(t * 0.7 + b.k * 1.7) > 0.97 ? 0.1 : 1;
      for (const s of [-1, 1]) {
        c.save();
        c.translate(s * 15, -10);
        c.rotate(s * 0.34);
        c.scale(1, cl2);
        c.beginPath();
        c.moveTo(-10, -1);
        c.quadraticCurveTo(0, -9, 10, -1);
        c.quadraticCurveTo(0, 7, -10, -1);
        c.fillStyle = "#ffd766";
        c.fill();
        ell(c, 0, -1, 1.8, 4.4);
        c.fillStyle = "#20140a";
        c.fill();
        c.restore();
      }
      c.restore();
    }
  };
  g.avant = (c, t) => {
    halo(c, g.z.x + 6, g.z.y - 46, 40 + Math.sin(t * 3) * 3, "#ffe9a6", 0.5 * cl(g.presence));
    fx.dessin(c);
  };
  g.indice = (k) => {
    const b = B.find((b) => !b.ok && b.s >= 1) || B.find((b) => !b.ok) || B[0],
      u = doux((k - 0.2) / 0.5);
    return {
      x: lerp(g.z.x, b.x, u),
      y: lerp(g.z.y + 8, b.y + 20, u),
      p: k > 0.14 && k < 0.78 ? 1 : 0,
    };
  };
  return g;
};

/* 5. La balançoire : pousser au bon moment, de plus en plus haut */
JEUX.balancoire = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    X = 200,
    Y = H * 0.2,
    L = Math.min(212, H * 0.34),
    w2 = 5.4,
    fx = FX(),
    B = [
      [0.24, 1],
      [-0.42, -1],
      [0.6, 1],
      [-0.74, -1],
    ].map(([a]) => ({
      a,
      l: 0,
      ok: 0,
    })),
    fin = 0.9;
  const pos = (a, r = L) => ({
      x: X + Math.sin(a) * r,
      y: Y + Math.cos(a) * r,
    }),
    g = {
      z: {
        ...pos(0),
        s: 1.5,
        f: "n",
        r: 0,
      },
      star: {
        ...pos(fin, L + 6),
        r: 17,
        vie: 1,
      },
      gagne: false,
    };
  let a = 0,
    v = 0.35,
    att = 0,
    max = 0;
  g.fixe = (k) => {
    k.lineCap = "round";
    for (const m of [0, 1]) {
      k.strokeStyle = m ? filet(p.a2) : mix(teinter(p.a2), NUIT, 0.5);
      k.lineWidth = m ? 3 : 22;
      k.beginPath();
      k.moveTo(V.L - 10, Y + 22 - m * 5);
      k.quadraticCurveTo(X, Y - 34 - m * 5, V.R + 10, Y + 18 - m * 5);
      k.stroke();
    }
  };
  g.lampes = () =>
    B.map((b) => ({
      ...pos(b.a, L + 48),
      l: b.l,
    }));
  g.av = () => B.filter((b) => b.ok).length;
  g.bas = (d) => {
    if (g.gagne) return;
    const e = Math.cos(Math.atan2(a * Math.sqrt(w2), v)) ** 2,
      f = att > 0 ? 0.3 : 1;
    v += (v >= 0 ? 1 : -1) * (0.13 + 0.33 * e) * f;
    att = 0.28;
    fx.pop(g.z.x - Math.sign(v) * 26, g.z.y + 8, 5, 50, 4);
    Son.note(e > 0.6 ? 2 : 0, 0.05 + e * 0.04, 0.5);
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    att -= dt;
    for (const b of B) b.l = vers(b.l, b.ok, 5, dt);
    if (g.gagne) {
      a = vers(a, 0, 0.7, dt);
    } else {
      const n = Math.max(1, Math.ceil(dt / 0.008));
      for (let i = 0; i < n; i++) {
        v += -w2 * Math.sin(a) * (dt / n);
        v *= 1 - 0.05 * (dt / n);
        a += v * (dt / n);
      }
      if (Math.abs(a) > 1.02) {
        a = Math.sign(a) * 1.02;
        v *= 0.5;
      }
      if (Math.abs(a) < 0.05 && Math.abs(v) < 0.3) v = 0.3 * (Math.sign(v) || 1);
    }
    for (const b of B)
      if (!b.ok && (b.a > 0 ? a > b.a - 0.04 : a < b.a + 0.04)) {
        b.ok = 1;
        Son.note(1 + B.filter((b) => b.ok).length, 0.12);
      }
    if (!g.gagne) {
      Object.assign(g.z, pos(a));
      g.z.r = -a;
      g.z.f = Math.abs(v) > 1.5 ? "ok" : "n";
      if (a > fin - 0.09) {
        g.gagne = true;
        g.z.f = "ok";
        Son.note(7, 0.12);
      }
    }
  };
  g.dessin = (c, t) => {
    for (const b of B) {
      const q = pos(b.a, L + 48),
        h = q.y - Y + 6;
      c.strokeStyle = teinter(p.v);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(q.x, Y - 6 + Math.abs(q.x - 200) * 0.05);
      c.quadraticCurveTo(q.x + 4, Y + h * 0.4, q.x, q.y - 14);
      c.stroke();
      halo(c, q.x, q.y, 52, p.a, b.l);
      c.beginPath();
      c.moveTo(q.x - 15, q.y + 9);
      c.bezierCurveTo(q.x - 15, q.y - 20, q.x + 15, q.y - 20, q.x + 15, q.y + 9);
      for (let i = 3; i > 0; i--) c.quadraticCurveTo(q.x - 15 + i * 10 - 5, q.y + 15, q.x - 15 + (i - 1) * 10, q.y + 9);
      c.closePath();
      P(c, mix(mix(p.a, p.b, 0.5), p.a, b.l), q.y - 14, q.y + 12);
      rond(c, q.x, q.y + 14, 3.6);
      c.fillStyle = mix("#8fa6b0", "#fff2b0", b.l);
      c.fill();
    }
    const s = g.gagne ? pos(a) : g.z,
      r = -a,
      ux = Math.cos(r),
      uy = Math.sin(r);
    c.strokeStyle = teinter(clair(p.v, 0.25));
    c.lineWidth = 3.6;
    c.lineCap = "round";
    for (const e of [-1, 1]) {
      c.beginPath();
      c.moveTo(X + e * 13, Y - 6);
      c.lineTo(s.x + ux * e * 30 - uy * 22, s.y + uy * e * 30 + ux * 22);
      c.stroke();
    }
    c.save();
    c.translate(s.x, s.y);
    c.rotate(r);
    c.beginPath();
    c.moveTo(-34, 21);
    c.quadraticCurveTo(0, 41, 34, 21);
    c.quadraticCurveTo(0, 28, -34, 21);
    P(c, "#f7c6a8", 20, 38);
    c.restore();
    fx.dessin(c);
  };
  g.indice = () => ({
    x: g.z.x - Math.sign(v || 1) * 32,
    y: g.z.y + 20,
    p: Math.abs(a) < 0.16 ? 1 : 0,
  });
  return g;
};

/* 6. À l'unisson : étirer sa vague pour chanter comme la baleine */
/* chant = de 0 à 1 : ses points s'allument un à un pendant qu'on tient sa note */
function baleine(c, x, y, s, t, eveil, col = "#5b86c9", chant = 0) {
  c.save();
  c.translate(x, y + Math.sin(t * 0.7) * 4);
  c.scale(s, s);
  if (ST !== "laine" && !SOLIDE) {
    baleineF(c, t, eveil, col, chant);
    c.restore();
    return;
  }
  const q = Math.sin(t * 0.9) * 7;
  c.beginPath();
  c.moveTo(118, -8);
  c.quadraticCurveTo(142, -14 + q, 150, -46 + q);
  c.quadraticCurveTo(166, -38 + q, 164, -20 + q);
  c.quadraticCurveTo(186, -30 + q, 200, -18 + q);
  c.quadraticCurveTo(178, 6 + q, 122, 14);
  c.closePath();
  P(c, fonce(col, 0.12), -40, 20, {
    o: 2,
  });
  const corps = () => {
    c.beginPath();
    c.moveTo(-124, 6);
    c.bezierCurveTo(-128, -52, -60, -66, 0, -58);
    c.bezierCurveTo(56, -52, 96, -26, 136, -6);
    c.bezierCurveTo(108, 34, 30, 56, -44, 52);
    c.bezierCurveTo(-94, 48, -122, 36, -124, 6);
    c.closePath();
  };
  corps();
  P(c, col, -62, 54, {
    o: 5,
    b: [-20, -60, 160, 110],
    p: 9,
  });
  c.save();
  corps();
  c.clip();
  c.beginPath();
  c.moveTo(-134, 16);
  c.quadraticCurveTo(-60, 30, 30, 22);
  c.quadraticCurveTo(80, 18, 130, 0);
  c.lineTo(130, 80);
  c.lineTo(-134, 80);
  c.closePath();
  c.fillStyle = al(clair(col, 0.72), 0.45);
  c.fill();
  c.strokeStyle = al(fonce(col, 0.3), 0.4);
  c.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    c.beginPath();
    c.moveTo(-120 + i * 13, 24 + i);
    c.quadraticCurveTo(-90 + i * 14, 48, -40 + i * 16, 60);
    c.stroke();
  }
  c.restore();
  for (let i = 0; i < 9; i++) {
    const x1 = -40 + i * 17,
      y1 = -36 + Math.sin(i * 1.7) * 10 + i * 2.4,
      l = cl(chant * 9 - i);
    halo(c, x1, y1, 6 + eveil * 3, "#9fe8ff", 0.55 + eveil * 0.4);
    if (l > 0) lueur(c, x1, y1, 4.6 * l, "#ffe39a", l);
  }
  c.beginPath();
  c.moveTo(-34, 26);
  c.quadraticCurveTo(-26, 62 + q * 0.5, 8, 76 + q);
  c.quadraticCurveTo(12, 48, 2, 26);
  c.closePath();
  P(c, fonce(col, 0.12), 20, 76, {
    o: 2,
  });
  c.strokeStyle = "#1b2a49";
  c.lineWidth = 3;
  c.lineCap = "round";
  if (eveil > 0.5) {
    rond(c, -84, -6, 6.4);
    c.fillStyle = "#1b2a49";
    c.fill();
    rond(c, -82, -8.4, 2.1);
    c.fillStyle = "#fff";
    c.fill();
  } else {
    c.beginPath();
    c.arc(-84, -9, 7, 0.3, PI - 0.3);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(-122, 14);
  c.quadraticCurveTo(-100, 24 + eveil * 5, -74, 16 - eveil * 4);
  c.stroke();
  c.restore();
}
/* buts : [longueur, hauteur, combien de temps la tenir, combien elle se balance] ; fuites : où le son s'échappe après chaque réussite */
function Accord(V, y0, x0, x1, buts, dep, fuites = []) {
  let i = 0,
    A = dep[1],
    l = dep[0],
    q = null,
    tient = 0,
    eclat = 0,
    na = 0,
    cf = 0,
    file = 0,
    av = dep,
    tb = 0,
    tv = 0 /* ce qu'on voit du temps tenu */,
    doigt1 = null;
  /* la main montre le geste dans l'eau vide, bien en dessous : le doigt n'a pas besoin d'être sur la perle, et il cacherait la vague */
  const BAS = 150;
  const px = () => x0 + l * 1.25,
    /* la cible : immobile, ou qui se balance tout doucement */
    but = () => {
      const b = buts[Math.min(i, buts.length - 1)],
        m = b[3] || 0;
      return m ? [b[0] + Math.sin(tb * 0.9) * m, b[1] + Math.sin(tb * 0.63 + 1) * m * 0.5] : b;
    };
  return {
    x0,
    get fini() {
      return i >= buts.length;
    },
    get i() {
      return i;
    },
    get l() {
      return l;
    },
    get A() {
      return A;
    },
    get tenu() {
      return !!q;
    },
    /* de 0 (loin) à 1 (la vague est juste) */
    pres() {
      const b = but();
      return cl(1 - (Math.abs(l - b[0]) / 46 + Math.abs(A - b[1]) / 30) / 1.6);
    },
    tient: () => tient,
    /* jusqu'où la lumière a rempli la vague, de 0 à 1 */
    plein() {
      return eclat > 0 || this.fini ? 1 : tv;
    },
    eclat: () => eclat,
    but,
    fuit: () => file > 0,
    bas(d) {
      doigt1 = d;
      q = {
        x: d.x - px(),
        y: d.y - (y0 - A),
      };
    },
    bouge(d) {
      if (eclat > 0 || file > 0) return void (q = null);
      if (!q) return this.bas(d);
      doigt1 = d;
      l = cl((d.x - q.x - x0) / 1.25, 50, 212);
      A = cl(y0 - (d.y - q.y), 7, 84);
    },
    haut() {
      q = null;
      Son.tenu("u1", 0, 0);
      Son.tenu("u2", 0, 0);
    },
    maj(dt) {
      tv = vers(tv, tient, 12, dt);
      na = eclat > 0 ? Math.max(0, na - dt / 0.4) : Math.min(1, na + dt / 0.6);
      cf = vers(cf, eclat > 0 || this.fini ? 1 : 0, eclat > 0 ? 9 : 4, dt);
      if (eclat > 0) {
        eclat -= dt;
        if (eclat <= 0) {
          i++;
          q = null;
          na = 0;
          av = [l, A];
          file = fuites[i - 1] ? 0.8 : 0;
        }
        return;
      }
      if (this.fini) return;
      if (file > 0) {
        const f = fuites[i - 1];
        file = Math.max(0, file - dt);
        const u = doux(1 - file / 0.8);
        l = lerp(av[0], f[0], u);
        A = lerp(av[1], f[1], u) * (1 + 0.18 * Math.sin(u * PI * 4) * (1 - u));
        na = 0;
        return;
      }
      if (!buts[i][3] || q) tb += dt;
      const b = but(),
        d = Math.abs(l - b[0]) / 8 + Math.abs(A - b[1]) / 7;
      if (q) {
        Son.tenu("u1", 28000 / (l + 40), 0.018 + A * 0.0004);
        Son.tenu("u2", 28000 / (b[0] + 40), 0.018 + b[1] * 0.0004);
        if (d < 2.4) {
          l = vers(l, b[0], 2.2, dt);
          A = vers(A, b[1], 2.2, dt);
        }
      }
      /* si on s'écarte, la lumière recule doucement : elle ne tombe jamais d'un coup */
      tient = cl(tient + (d < 1.5 ? dt / (buts[i][2] || 0.85) : -dt * 0.7));
      if (tient >= 1) {
        tient = tv = 0;
        eclat = 0.9;
        l = b[0];
        A = b[1];
        Son.tenu("u1", 0, 0);
        Son.tenu("u2", 0, 0);
        Son.note(2 + i * 2, 0.13);
        return true;
      }
    },
    /* vu : de 0 à 1, combien on voit la vague à imiter ; ch : la nôtre se réchauffe quand on s'en approche */
    dessin(c, t, c1, c2, bris = 0, vu = 1, ch = 0) {
      const b = but(),
        f = this.fini || eclat > 0,
        x = px();
      if (!this.fini) {
        c.save();
        c.globalAlpha *= doux(na) * vu;
        if (vu > 0.02) onde(c, x0, x1, y0, b[1], b[0], al(c1, 0.85), 9);
        c.restore();
        const bx = x0 + b[0] * 1.25;
        c.setLineDash([5, 6]);
        c.lineWidth = 2.6;
        c.strokeStyle = `rgba(255,255,255,${0.85 * na * vu})`;
        rond(c, bx, y0 - b[1], 17 + Math.sin(t * 3) * 2);
        c.stroke();
        c.setLineDash([]);
      }
      onde(c, x0, x1, y0, A, l, mix(c2, "#ffe39a", Math.max(cf, ch)), 5 + 2 * Math.max(cf, ch), f ? 0 : bris, t);
      if (tv > 0.015 && !f) {
        /* les deux voix s'accordent : une lumière part de Zeni et remplit la vague jusqu'au bout. C'est le temps qu'il reste à tenir */
        const x2 = lerp(x0 + 4, x1, tv),
          y2 = y0 - Math.sin(((x2 - x0) * TAU) / l) * A * cl((x2 - x0) / 26);
        onde(c, x0, x2, y0, A, l, "#ffe08a", 8);
        halo(c, x2, y2, 30, "#fff0b8", 0.95);
        lueur(c, x2, y2, 5.5, "#fff6d2", 1);
      }
      if (cf > 0.05) {
        for (let k = 0; k < 7; k++) {
          const u = ((k / 7 + t * 0.22) % 1) * (x1 - x0) + x0;
          halo(c, u, y0 - Math.sin(((u - x0) * TAU) / l) * A, 16, "#ffe9a6", 0.8 * cf);
        }
      }
      if (q && doigt1 && !f) {
        /* de loin, un fil de lumière dit que la perle suit le doigt */
        const dx = doigt1.x - x,
          dy = doigt1.y - (y0 - A),
          m = cl((Math.hypot(dx, dy) - 44) / 50);
        if (m > 0) {
          c.beginPath();
          c.moveTo(x, y0 - A + 14);
          c.quadraticCurveTo(x + dx * 0.15 + Math.sin(t * 1.6) * 7, y0 - A + dy * 0.55, doigt1.x, doigt1.y);
          c.lineCap = "round";
          c.lineWidth = 7;
          c.strokeStyle = `rgba(255,236,190,${0.13 * m})`;
          c.stroke();
          c.lineWidth = 2;
          c.strokeStyle = `rgba(255,244,214,${0.6 * m})`;
          c.stroke();
        }
      }
      if (!this.fini) perle(c, x, y0 - A, 13, "#fff4e4", q ? 1 : 0.2 + Math.sin(t * 3) * 0.2);
    },
    indice(k) {
      const b = but(),
        u = doux((k - 0.22) / 0.48),
        x = px(),
        y = y0 - A;
      return {
        x: lerp(x, x0 + b[0] * 1.25, u),
        y: lerp(y, y0 - b[1], u) + BAS,
        p: k > 0.15 && k < 0.78 ? 1 : 0,
      };
    },
  };
}
JEUX.unisson = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    y0 = H * 0.66,
    fx = FX(),
    A = Accord(
      V,
      y0,
      78,
      V.R + 8,
      o.petit
        ? [
            [132, 34, 0.9, 12],
            [70, 24, 0.9, 9],
            [174, 46, 1.1, 16],
          ]
        : o.oreille
          ? [
              [150, 48],
              [74, 30],
              [192, 60],
            ]
          : [
              [128, 30],
              [84, 56],
              [178, 40],
            ],
      o.oreille ? [84, 22] : [92, 62],
    );
  /* o.petit : la mère chante, puis son baleineau, puis les deux ensemble. Leur voix bouge doucement : il faut la suivre un instant */
  /* o.oreille : dès qu'on tient sa vague, Zeni ferme les yeux et celle de la baleine s'efface. On se guide au son, et la nôtre se
     réchauffe quand on s'approche : on y arrive aussi sans le son. En lâchant, on peut regarder encore */
  let vu = 1,
    ch = 0;
  const g = {
    z: {
      x: 44,
      y: y0 + 2,
      s: 1.5,
      f: "n",
      r: 0,
    },
    star: {
      x: 152,
      y: H * 0.225,
      r: 17,
      vie: 0.3,
    },
    gagne: false,
  };
  let ev = 0,
    ev2 = 0;
  g.av = () => A.i;
  g.bas = (d) => A.bas(d);
  g.bouge = (d) => A.bouge(d);
  g.haut = () => A.haut();
  g.maj = (dt, t) => {
    fx.maj(dt);
    if (A.maj(dt)) fx.pop(200, y0, 9, 90, 5);
    const yeuxc = o.oreille && A.tenu && !(A.eclat() > 0) && !A.fini;
    vu = vers(vu, yeuxc ? 0 : 1, yeuxc ? 2.4 : 5, dt);
    ch = vers(ch, yeuxc ? A.pres() ** 1.6 : 0, 9, dt);
    g.z.f = A.eclat() > 0 || A.fini ? "ok" : yeuxc ? "c" : "n";
    const k = Math.min(A.i, 3) / 3;
    ev = vers(ev, o.petit ? (A.i ? 1 : 0.2) : k, 2, dt);
    ev2 = vers(ev2, A.i > 1 ? 1 : 0, 2, dt);
    g.star.vie = 0.3 + (o.petit ? k : ev) * 0.7;
    if (!g.gagne) {
      g.z.y = y0 + 2 + Math.sin(t * 1.5) * 4;
      g.star.y = H * 0.3 - 76 + Math.sin(t * 0.7) * 4;
      if (A.fini) g.gagne = true;
    }
  };
  g.dessin = (c, t) => {
    if (ch > 0.02) halo(c, 192, H * 0.3, 190, "#ffe39a", 0.55 * ch);
    if (o.petit) {
      /* celle qui chante brille */
      const qui = A.fini ? 2 : A.i,
        lu = 0.45 + (CALME ? 0 : 0.1 * Math.sin(t * 2.4));
      if (qui !== 1) halo(c, 176, H * 0.28, 170, "#bfe6ff", lu);
      baleine(c, 180, H * 0.28, 0.92, t, ev, undefined, qui !== 1 ? A.plein() : 0);
      const y1 = H * 0.45 + Math.sin(t * 1.1) * 4;
      if (qui > 0) halo(c, 302, y1, 92, "#ffd9e8", lu + 0.15);
      baleine(c, 306, y1, 0.44, t * 1.5 + 2, ev2, "#8fa8e6", qui > 0 ? A.plein() : 0);
    } else baleine(c, 192, H * 0.3, 1.02, t, ev, undefined, A.plein());
    A.dessin(c, t, o.petit && A.i === 1 ? "#ffc9dc" : mix(p.a, "#ffffff", 0.35), "#ff9d8a", 0, vu, ch);
    fx.dessin(c);
  };
  g.indice = (k) => A.indice(k);
  return g;
};

/* 7. Le banc : rassembler les petits poissons perdus */
JEUX.banc = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    fx = FX(),
    /* tunnels : deux murs de roche, une ouverture étroite dans chacun (x, y, la moitié de sa largeur) */
    MU = o.tunnels
      ? [
          { x: 100, y: H * 0.645, w: 50 },
          { x: 302, y: H * 0.385, w: 50 },
        ]
      : [],
    EP = 21 /* la moitié de leur épaisseur */,
    G = o.tunnels
      ? [
          [318, 0.755],
          [92, 0.55],
          [214, 0.475],
          [336, 0.515],
          [316, 0.25],
          [84, 0.265],
        ]
      : o.nage
        ? /* les petits tournent en rond, inquiets : [x, y, tour en x, tour en y, vitesse] */
          [
            [96, 0.66, 34, 0.03, 0.9],
            [306, 0.6, 30, 0.05, -0.8],
            [112, 0.46, 44, 0.03, -1],
            [300, 0.39, 40, 0.035, 0.85],
            [176, 0.27, 74, 0.02, 0.7],
          ]
        : [
            [82, 0.62],
            [322, 0.7],
            [310, 0.42],
            [92, 0.36],
            [214, 0.22],
          ],
    F = [],
    CO = ["#ffb35c", "#ff8f8a", "#ffd86b", "#8fe3c8", "#ffa6cf", "#9fd0ff", "#c9b0ff"];
  for (let i = 0; i < 6; i++)
    F.push({
      x: 190 + rnd(i) * 40,
      y: H * (o.tunnels ? 0.83 : 0.8) + rnd(i + 2) * 30,
      vx: 0,
      vy: -10,
      g: -1,
      c: CO[0],
      s: 1.02,
    });
  G.forEach(([x, y], k) => {
    for (let i = 0; i < 4; i++)
      F.push({
        ox: [-19, 15, -8, 26][i],
        oy: [-12, -17, 14, 9][i],
        x: x + [-19, 15, -8, 26][i],
        y: y * H + [-12, -17, 14, 9][i],
        vx: 0,
        vy: 0,
        a: x > 200 ? PI : 0,
        g: k,
        c: CO[k + 1],
        s: 1.02,
        l: 0,
      });
  });
  const J = o.tunnels
      ? [{ x: 200, y: H * 0.52, r: 21 }]
      : o.nage
        ? [
            { x: 200, y: H * 0.55, r: 24 },
            { x: 226, y: H * 0.34, r: 18 },
            { x: 48, y: H * 0.36, r: 16 },
          ]
        : [
            {
              x: 200,
              y: H * 0.5,
              r: 27,
            },
            {
              x: 60,
              y: H * 0.5,
              r: 18,
            },
          ],
    g = {
      z: {
        x: 200,
        y: H * (o.tunnels ? 0.86 : 0.82),
        s: o.tunnels ? 1.14 : 1.4,
        f: "n",
        r: 0,
      },
      star: {
        x: 200,
        y: H * (o.tunnels ? 0.178 : 0.13),
        r: 17,
        vie: 0.12,
      },
      gagne: false,
    };
  /* avec les tunnels, ils dessinent une étoile autour de la vraie, tout en haut, au-dessus des roches : sa grandeur dépend de la place */
  const EY = g.star.y,
    EG = MU.length ? cl(Math.min(EY - 24, MU[1].y - EP - 18 - EY), 52, 96) : 0,
    /* un point de son contour : k va de 0 à 1 */
    branche = (k, a0) => {
      const u = (((k % 1) + 1) % 1) * 10,
        i = Math.floor(u),
        s = (j) => {
          const a = -PI / 2 + (j * PI) / 5 + a0,
            r = j % 2 ? EG * 0.47 : EG;
          return [200 + Math.cos(a) * r, EY + Math.sin(a) * r];
        },
        a = s(i),
        b = s(i + 1);
      return { x: lerp(a[0], b[0], u - i), y: lerp(a[1], b[1], u - i) };
    };
  /* o.nage : à la fin, ils dessinent un croissant de lune. k va de 0 à 1, le long de son contour */
  const lune = (k, t) => {
    const u = ((k % 1) + 1) % 1,
      R = 82,
      a = u < 0.6 ? lerp(-2.25, 2.25, u / 0.6) : lerp(1.72, -1.72, (u - 0.6) / 0.4),
      e = CALME ? 0 : Math.sin(t * 0.9) * 0.08,
      x = u < 0.6 ? Math.cos(a + PI) * R : 46 + Math.cos(a + PI) * R * 0.83,
      y = Math.sin(a + PI) * R * (u < 0.6 ? 1 : 0.77);
    return { x: 200 + x * Math.cos(e - 0.3) - y * Math.sin(e - 0.3), y: H * 0.42 + x * Math.sin(e - 0.3) + y * Math.cos(e - 0.3) };
  };
  let but = null,
    attente = 0 /* ils remontent encore prendre leur place */,
    ronde = 0,
    joie = 0,
    bute = 0; /* depuis combien de temps le banc pousse contre un mur */
  /* le chemin d'un tunnel : d'abord devant l'ouverture, puis tout droit */
  const passage = (x, y, X, Y) => {
      const d = Math.sign(Y - y),
        L = d < 0 ? MU : [...MU].reverse();
      for (const m of L) {
        if ((m.y - y) * d < -EP || (Y - m.y) * d < 0) continue;
        const dedans = Math.abs(x - m.x) < m.w - 18;
        if (Math.abs(m.y - y) < EP + 16 || dedans) return dedans ? { x: m.x, y: m.y + d * (EP + 26) } : { x: m.x, y: m.y - d * (EP + 26) };
        return { x: m.x, y: m.y - d * (EP + 18) };
      }
      return { x: X, y: Y };
    },
    /* un mur entre a et b, et le doigt n'est pas devant l'ouverture */
    barre = (y, X, Y) => MU.some((m) => (m.y - y) * (m.y - Y) < 0 && Math.abs(X - m.x) > m.w + 20),
    /* on ne traverse pas la roche : le point le plus proche du mur repousse */
    roche = (f, r) => {
      for (const m of MU) {
        if (Math.abs(f.y - m.y) > EP + r) continue;
        const g1 = m.x - m.w - EP,
          d1 = m.x + m.w + EP,
          px = f.x < m.x ? Math.min(f.x, g1) : Math.max(f.x, d1),
          dx = f.x - px,
          dy = f.y - m.y,
          l = Math.hypot(dx, dy) || 0.01;
        if (l >= EP + r) continue;
        const k = (EP + r) / l,
          nx = dx / l,
          ny = dy / l,
          v = (f.vx || 0) * nx + (f.vy || 0) * ny;
        f.x = px + dx * k;
        f.y = m.y + dy * k;
        if (v < 0) {
          f.vx -= v * nx;
          f.vy -= v * ny;
        }
      }
    };
  if (o.tunnels)
    g.fixe = (c) => {
      MU.forEach((m, k) => {
        const col = mix(p.r, p.t, 0.26);
        for (let x = m.x - m.w - 30; x > V.L - 60; x -= 44) rocher(c, x, m.y + Math.sin(x) * 4, 34, EP + 5, col, x);
        for (let x = m.x + m.w + 30; x < V.R + 60; x += 44) rocher(c, x, m.y + Math.sin(x) * 4, 34, EP + 5, col, x);
        etoileMer(c, m.x + (k ? -1 : 1) * (m.w + 70), m.y - 4, 10, p.a, 0.5);
        anemone(c, m.x + (k ? -1 : 1) * (m.w + 128), m.y - EP - 3, 12, p.a2, 0, 2);
      });
    };
  g.av = () => F.filter((f) => f.g >= 0).length;
  g.bas = (d) => {
    but = {
      x: d.x,
      y: d.y - 50,
      d,
    };
  };
  g.bouge = g.bas;
  /* lâché, le banc finit d'aller où on l'envoyait : des gestes vifs comptent autant qu'un doigt qui reste */
  g.haut = () => {
    if (but) but.reste = 0.6;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    joie -= dt;
    if (but && but.reste !== undefined && (but.reste -= dt) < 0) but = null;
    J[0].x = o.tunnels ? 246 + Math.sin(t * 0.5) * 70 : 200 + Math.sin(t * 0.4) * 46;
    if (o.nage) J[1].x = 226 + Math.sin(t * 0.55 + 1) * 60;
    const S = F.filter((f) => f.g < 0);
    let cx = 0,
      cy = 0;
    for (const f of S) {
      cx += f.x;
      cy += f.y;
    }
    cx /= S.length;
    cy /= S.length;
    const tous = S.length === F.length,
      RY = H * 0.42,
      balance = CALME ? 0 : Math.sin(t * 0.8) * 0.1;
    /* le doigt derrière un mur : le banc bute dessus, puis trouve l'ouverture de lui-même */
    if (MU.length) bute = !tous && but && barre(cy, but.x, but.y) ? bute + dt : Math.max(0, bute - dt * 0.7);
    if (tous) {
      attente += dt;
      const en = !MU.length || attente > 8 || S.filter((f, n) => dist(f, branche(n / S.length, balance)) < 24).length > S.length * 0.86;
      if (en) ronde = Math.min(1, ronde + dt / (MU.length ? 1.9 : 2.2));
    }
    for (const f of F) {
      let ax = 0,
        ay = 0;
      if (f.g < 0) {
        const n = S.indexOf(f),
          B = tous
            ? (() => {
                if (MU.length) {
                  const b = branche(n / S.length, balance);
                  return passage(f.x, f.y, b.x, b.y);
                }
                if (o.nage) return lune(n / S.length + (CALME ? 0 : t * 0.03), t);
                const a = (n / S.length) * TAU + t * 0.7,
                  k = 66 + Math.cos(a * 5 - t * 3.5) * 16;
                return { x: 200 + Math.cos(a) * k, y: RY + Math.sin(a) * k };
              })()
            : but
              ? MU.length && (bute > 1.1 || !barre(f.y, but.x, but.y))
                ? passage(f.x, f.y, but.x, but.y)
                : but
              : {
                  x: cx + Math.cos(t * 0.8) * 34,
                  y: cy + Math.sin(t * 0.8) * 26,
                };
        const dx = B.x - f.x,
          dy = B.y - f.y,
          l = Math.hypot(dx, dy) || 1,
          k = tous ? 460 : but ? 300 : 90;
        ax += (dx / l) * Math.min(k, l * (tous ? 9 : 5));
        ay += (dy / l) * Math.min(k, l * (tous ? 9 : 5));
        for (const h of S)
          if (h !== f) {
            const x = f.x - h.x,
              y = f.y - h.y,
              d = x * x + y * y;
            if (d < 900 && d > 0.01) {
              const q = (tous ? (MU.length ? 90 : 260) : 2300) / (d + 40);
              ax += x * q;
              ay += y * q;
            } else if (d < 3600) {
              ax += (h.vx - f.vx) * 0.09;
              ay += (h.vy - f.vy) * 0.09;
            }
          }
        if (!tous)
          for (const j of J) {
            const x = f.x - j.x,
              y = f.y - j.y,
              d = Math.hypot(x, y) || 1;
            if (d < j.r + 34) {
              ax += (x / d) * 520;
              ay += (y / d) * 520;
            }
          }
        f.l = vers(f.l ?? 1, 1, 3, dt);
      } else {
        let [x, y, rx, ry, w] = G[f.g];
        if (rx) {
          x += Math.cos(t * w + f.g * 2) * rx;
          y += Math.sin(t * w + f.g * 2) * ry;
        }
        ax = (x + f.ox - f.x) * 5 + Math.sin(t * 1.3 + f.ox) * 7;
        ay = (y * H + f.oy - f.y) * 5 + Math.cos(t * 1.1 + f.oy) * 7;
        if (S.some((s) => Math.hypot(s.x - f.x, s.y - f.y) < 44)) {
          const k = f.g;
          for (const h of F)
            if (h.g === k) {
              h.g = -1;
            }
          joie = 1;
          Son.note(1 + G.length - new Set(F.filter((h) => h.g >= 0).map((h) => h.g)).size, 0.13);
          fx.pop(f.x, f.y, 6, 60, 4);
        }
      }
      f.vx = (f.vx + ax * dt) * (1 - 1.7 * dt);
      f.vy = (f.vy + ay * dt) * (1 - 1.7 * dt);
      const m = f.g < 0 ? (tous ? 250 : 210) : o.nage ? 70 : 26,
        l = Math.hypot(f.vx, f.vy);
      if (l > m) {
        f.vx *= m / l;
        f.vy *= m / l;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (MU.length && f.g < 0) roche(f, 9);
      /* à sa place, chaque poisson suit le trait de l'étoile */
      if (tous && MU.length && l < 26) {
        const n = S.indexOf(f) / S.length,
          a = branche(n - 0.004, balance),
          b = branche(n + 0.004, balance);
        f.a = (f.a ?? 0) + ang(Math.atan2(b.y - a.y, b.x - a.x) - (f.a ?? 0)) * Math.min(1, dt * 5);
      } else if (l > (f.g < 0 ? 6 : 20)) f.a = (f.a ?? 0) + ang(Math.atan2(f.vy, f.vx) - (f.a ?? 0)) * Math.min(1, dt * 7);
    }
    const k = new Set(F.filter((f) => f.g >= 0).map((f) => f.g)).size;
    g.star.vie = vers(g.star.vie, 0.12 + (1 - k / G.length) * 0.88, 2, dt);
    if (!g.gagne) {
      /* il les rejoint : au milieu d'eux, ou juste à côté de leur étoile, au-dessus de l'ouverture */
      const haut = tous && MU.length,
        zx = haut ? Math.min(354, 200 + EG + 52) : tous ? 200 : cx,
        zy = haut ? EY + EG * 0.42 : tous ? RY : Math.min(H - 42, cy + 50),
        w = MU.length ? passage(g.z.x, g.z.y, zx, MU.some((m) => Math.abs(zy - m.y) < EP + 46) ? cy + 6 : zy) : { x: zx, y: zy };
      g.z.x = vers(g.z.x, w.x, 2.6, dt);
      g.z.y = vers(g.z.y, w.y, 2.6, dt);
      if (MU.length) roche(g.z, 30);
      /* penché vers eux, il les regarde */
      g.z.r = vers(g.z.r, haut && g.z.y < MU[1].y - EP ? -0.2 : 0, 4, dt);
      g.z.f = joie > 0 || tous ? "ok" : "n";
      if (ronde >= 1) g.gagne = true;
    }
  };
  g.dessin = (c, t) => {
    for (const j of J) meduse(c, j.x, j.y, j.r, p.a2 === "#ffc06b" ? "#b79bf0" : p.a2, t * 0.7, 0.8);
    if (but && but.reste === undefined && !g.gagne) {
      rond(c, but.d.x, but.d.y, 24 + Math.sin(t * 4) * 3);
      c.lineWidth = 2;
      c.strokeStyle = "rgba(255,255,255,.4)";
      c.stroke();
    }
    F.forEach((f, i) => {
      const l = f.l ?? 1;
      poisson(c, f.x, f.y, f.s, mix("#6f93ab", f.c, Math.round(l * 6) / 6), f.a ?? 0, t + i * 0.3, espece(f.c));
    });
    fx.dessin(c);
  };
  g.indice = (k) => {
    const f = F.find((f) => f.g >= 0) || F[0],
      u = doux((k - 0.2) / 0.5),
      w = MU.length ? passage(g.z.x, g.z.y, f.x, f.y) : f;
    return {
      x: lerp(g.z.x, w.x, u),
      y: lerp(g.z.y, w.y + (MU.length ? 46 : 16), u),
      p: k > 0.14 && k < 0.78 ? 1 : 0,
    };
  };
  return g;
};

/* 10. Le Gardien de la Hâte : trois gestes appris en chemin (arrêter, accorder, respirer) */
function gardienHate(c, x, y, r, t, tr, calme) {
  /* son ressort tourne sans fin : on prend le tour le plus proche, sinon il se dévisserait d'un coup */
  if (RACC && RACC.de && RACC.de.has(0)) {
    const d = RACC.de.get(0);
    d[3] += Math.round((tr - d[3]) / TAU) * TAU;
  }
  [x, y, r, tr, calme] = raccord(0, [x, y, r, tr, calme]);
  const k = Math.round(calme * 40) / 40 /* quarante teintes : ses images en cache resservent */,
    col = k < 0.5 ? mix("#f0604a", "#b67ad6", k * 2) : mix("#b67ad6", "#5cb8b0", k * 2 - 1),
    h = 1 - calme;
  c.save();
  c.translate(x + Math.sin(t * 23) * 2.4 * h, y + Math.cos(t * 19) * 2 * h);
  c.lineCap = "round";
  halo(c, 0, 0, r * 2.1, col, 0.6);
  const doux1 = ST !== "laine",
    gp = [col, clair(col, 0.22)].map((e, i) => {
      const g = c.createRadialGradient(0, 0, r * 0.86, 0, 0, r * 1.3);
      g.addColorStop(0, mix(teinter(e), VIOLINE, i ? 0.1 : 0.26));
      g.addColorStop(1, clair(teinter(e), 0.34));
      return g;
    });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + tr * 0.6,
      l = r * (1.2 + 0.1 * Math.sin(t * (4 + 14 * h) + i));
    c.beginPath();
    c.moveTo(Math.cos(a - 0.17) * r * 0.9, Math.sin(a - 0.17) * r * 0.9);
    c.quadraticCurveTo(Math.cos(a + 0.1) * r * 1.1, Math.sin(a + 0.1) * r * 1.1, Math.cos(a + 0.26 * (0.3 + h)) * l, Math.sin(a + 0.26 * (0.3 + h)) * l);
    c.lineTo(Math.cos(a + 0.2) * r * 0.9, Math.sin(a + 0.2) * r * 0.9);
    c.closePath();
    if (doux1) {
      c.fillStyle = gp[i % 2];
      c.fill();
    } else P(c, i % 2 ? clair(col, 0.22) : fonce(col, 0.16), -r, r);
  }
  if (doux1) {
    c.save();
    c.scale(r / 40, r / 40);
    peau(c, "hate", col, [-40, -40, 80, 80], (c) => (rond(c, 0, 0, 40), chair(c, col, [-40, -40, 80, 80])));
    c.restore();
  } else {
    rond(c, 0, 0, r);
    P(c, col, -r, r, { o: 4, b: [-r, -r, r * 2, r * 2], p: r / 6 });
  }
  c.strokeStyle = al(clair(col, 0.5), 0.6);
  c.lineWidth = r * 0.075;
  c.beginPath();
  for (let i = 0; i < 60; i++) {
    const q = i / 60,
      a = q * TAU * 2.2 + tr,
      l = r * (0.94 - q * 0.62);
    c[i ? "lineTo" : "moveTo"](Math.cos(a) * l, Math.sin(a) * l);
  }
  c.globalAlpha = 0.35 + h * 0.4;
  c.stroke();
  c.globalAlpha = 1;
  /* il s'apaise morceau par morceau : un œil, l'autre, les sourcils et la bouche, puis il ferme les yeux et sourit */
  const e = r * 0.33,
    z = r * 0.25,
    part = (de) => doux(cl((calme - de) / 0.1)),
    front = part(0.48),
    ferme = part(0.86),
    encre = mix("#3a1730", "#1b3a49", front);
  for (const s of [-1, 1]) {
    const k = part(s < 0 ? 0.22 : 0.35);
    c.strokeStyle = encre;
    if (ferme < 0.85) {
      c.save();
      c.translate(s * e, -r * 0.1);
      c.scale(1, 1 - ferme);
      rond(c, 0, 0, z);
      c.fillStyle = "#fff8ec";
      c.fill();
      if (k < 1) {
        c.globalAlpha = 1 - k;
        c.lineWidth = r * 0.045;
        c.beginPath();
        for (let i = 0; i < 26; i++) {
          const q = i / 26,
            a = q * TAU * 1.8 * (1 - k * 0.6) + tr * 1.5 * s,
            l = z * 0.82 * q;
          c[i ? "lineTo" : "moveTo"](Math.cos(a) * l, Math.sin(a) * l);
        }
        c.stroke();
      }
      if (k > 0) {
        c.globalAlpha = 1;
        rond(c, 0, z * 0.12, z * 0.5 * k);
        c.fillStyle = encre;
        c.fill();
        rond(c, z * 0.16, -z * 0.08, z * 0.15 * k);
        c.fillStyle = "#fff";
        c.fill();
      }
      c.restore();
      c.globalAlpha = 1 - ferme;
      c.beginPath();
      c.moveTo(s * (e + z), -r * (0.42 + h * 0.02 - front * 0.02));
      c.lineTo(s * (e - z * 0.7), -r * lerp(0.42 - h * 0.1, 0.49, front));
      c.lineWidth = r * 0.07;
      c.stroke();
    }
    if (ferme > 0.02) {
      c.globalAlpha = ferme;
      c.lineWidth = r * 0.075;
      c.beginPath();
      c.arc(s * e, -r * 0.14, z * 0.8, 0.3, PI - 0.3);
      c.stroke();
      ell(c, s * r * 0.55, r * 0.16, r * 0.12, r * 0.07);
      c.fillStyle = "rgba(255,150,160,.6)";
      c.fill();
    }
    c.globalAlpha = 1;
  }
  const sourit = part(0.72),
    lb = lerp(0.26, 0.16, sourit) * r;
  c.beginPath();
  for (let i = 0; i <= 8; i++) {
    const q = i / 4 - 1;
    c[i ? "lineTo" : "moveTo"](q * lb, r * lerp(0.36 + (i % 2 ? -1 : 1) * 0.05 * h * (1 - front), 0.25 + 0.105 * (1 - q * q), sourit));
  }
  c.strokeStyle = encre;
  c.lineWidth = r * 0.065;
  c.lineJoin = "round";
  c.stroke();
  c.restore();
}
/* Quatre temps, chacun plus fort que celui d'avant : arrêter ses anneaux (puis les retenir ensemble), replacer trois fois sa
   vibration, qui s'échappe entre deux, puis il s'emballe pour de bon et on arrête ses anneaux en gonflant une seule grande bulle.
   Après, tout retombe : trois respirations avec lui, de plus en plus larges. À chaque réussite, un morceau de lui se calme. */
JEUX.gardien = (V, o = {}) => {
  const H = V.H,
    X = 200,
    Y = H * 0.37,
    fx = FX(),
    ZY = H * 0.8,
    y0 = H * 0.68,
    BAS = PI / 2,
    A = [
      [92, 0.4, 3.1],
      [128, 3.6, -2.5],
    ].map(([r, a, v]) => ({ r, a, v, ok: 0, l: 0 })),
    W = Accord(
      V,
      y0,
      78,
      V.R + 8,
      [
        [168, 30, 1],
        [96, 54, 1.4],
        [150, 44, 2.2, 13],
      ],
      [70, 64],
      [
        [200, 76],
        [78, 18],
      ],
    ),
    /* les souffles : le cercle à remplir, et la vitesse. Le premier est l'emballement, il passe par les deux anneaux */
    R0G = Math.min(140, Y - H * 0.13 - 24),
    SF = [
      [R0G, R0G / 5.2],
      [82, 36],
      [99, 36],
      [116, 36],
    ],
    FIN = SF.length,
    PR = [0, 0] /* les deux anneaux pris par la grande bulle */,
    rp = (i) => R0G * (i ? 0.92 : 0.64),
    M = Montee(X, H * 0.46),
    TN = Tenue(T("Inspire jusqu’au cercle, puis souffle."), 2.1),
    TR = Tenue(T("Retiens les anneaux en bas, jusqu’à ce qu’ils se calment."), 1.5);
  const g = {
    z: { x: 200, y: ZY, s: 1.5, f: "n", r: 0 },
    star: { x: X, y: H * 0.13, r: 17, vie: 0.35 },
    gagne: false,
    calme: 0,
  };
  let ph = 0,
    s = -1 /* l'anneau tenu : 0, 1, ou 2 pour les deux ensemble */,
    duo = 0 /* 1 : ils repartent ensemble */,
    sur = 0 /* le sursaut du gardien */,
    las = 0 /* les anneaux tenus en bas se fatiguent */,
    q = 0,
    tr = 0,
    R = 0,
    RB = SF[0][0],
    tient = false,
    pret = true,
    n = 0,
    rg = 60,
    wa = 0,
    ra = 0,
    exp = 0,
    tpl = 0,
    fin = 0,
    emb = 0 /* pendant l'emballement, il perd un peu du calme gagné */,
    onde1 = 0; /* la vague de calme qui le traverse */
  const poses = () => A.filter((a) => a.ok).length,
    pas = () => (ph === 0 ? (duo ? 2 : poses()) : ph === 1 ? W.i : n);
  g.demo = () => (ph === 2 && TN.actif) || (duo && TR.actif);
  Object.defineProperty(g, "tenue", { get: () => (ph === 2 && n < FIN ? TN : null) });
  g.av = () => ph + ":" + pas() + ":" + poses();
  /* une étape gagnée : la lumière le traverse, et Zeni le voit */
  const calme1 = (note, d = 1) => {
    onde1 = 1;
    Son.note(note, 0.12, 1.6);
    fx.pop(X, Y, 10, 110, 5);
    reagit(g, "ok", d);
  };
  const lache = () => {
    s = -1;
  };
  /* on peut tenir un anneau : pas pendant un sursaut, ni quand ils sont tous en place */
  const libre = () => sur <= 0 && poses() < 2;
  const prend = (d) => {
    const l = Math.hypot(d.x - X, d.y - Y);
    s = duo ? 2 : A[0].ok ? 1 : A[1].ok ? 0 : l < 110 ? 0 : 1;
    q = Math.atan2(d.y - Y, d.x - X);
    if (duo) TR.bas(d);
    Son.note(0, 0.07, 0.5);
  };
  g.bas = (d) => {
    if (ph === 0) return libre() ? prend(d) : void lache();
    if (ph === 1) return W.bas(d);
    tient = true;
    TN.bas(d);
  };
  g.bouge = (d) => {
    if (ph === 0) {
      if (!libre()) return;
      if (s < 0) return prend(d);
      const a = Math.atan2(d.y - Y, d.x - X);
      if (s === 2) for (const e of A) e.a += ang(a - q);
      else A[s].a += ang(a - q);
      q = a;
      TR.bouge(d);
    } else if (ph === 1) W.bouge(d);
    else TN.bouge(d);
  };
  g.haut = () => {
    if (ph === 0 && s === 2) {
      const pres = Math.abs(ang(A[0].a - BAS)) < 0.6;
      TR.haut(pres && las < 1);
      if (TR.mot()) g.mot = TR.mot();
      reagit(g, "oups", 0.6);
      lache();
    } else if (ph === 0 && s >= 0) {
      const a = A[s];
      if (Math.abs(ang(a.a - BAS)) < 0.42) {
        a.ok = 1;
        calme1(3 + poses());
        fx.pop(X, Y + a.r, 7, 70, 5);
      } else {
        a.v *= 0.55;
        reagit(g, "oups", 0.7);
      }
      lache();
    } else if (ph === 1) W.haut();
    else if (tient) {
      tient = false;
      TN.haut(R <= RB * 0.8 && !exp);
      if (TN.mot()) g.mot = TN.mot();
      if (R > RB * 0.8) part();
    }
  };
  const part = () => {
    if (!pret || g.gagne || n >= FIN) return;
    n++;
    pret = false;
    exp = 1;
    calme1(2 + n * 1.5, 1.2);
    fx.pop(X, Y, 12, 120, 5);
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    const but = ph === 0 ? (duo ? 0.1 + las * 0.08 : poses() * 0.05) : ph === 1 ? 0.2 + W.i * 0.13 : n ? 0.62 + n * 0.095 : 0.56;
    wa = vers(wa, ph === 1 ? 1 : 0, 5, dt);
    ra = vers(ra, ph === 2 && n < FIN ? 1 : 0, 5, dt);
    onde1 = Math.max(0, onde1 - dt / 1.1);
    emb = vers(emb, ph === 2 && !n ? 0.26 - 0.13 * (PR[0] + PR[1]) : 0, 2.5, dt);
    g.lent = ph < 2 ? 1 : n ? 1.35 : 2.7;
    g.phase = [
      ph,
      pas(),
      s,
      Math.round(100 * (ph === 0 ? las : ph === 1 ? W.tient() : exp ? 0 : R / RB)),
      (ph === 0 && !libre()) || sur > 0 || exp || W.fuit() ? 1 : 0,
    ].join(":");
    g.calme = vers(g.calme, but, 1.5, dt);
    /* chaque temps monte plus haut que celui d'avant, puis retombe ; au dernier, tout se vide */
    const fort =
      ph === 0
        ? sur > 0
          ? 0.8
          : duo
            ? poses() === 2
              ? 0.1
              : 0.62 - 0.4 * las
            : 0.2 + poses() * 0.14
        : ph === 1
          ? W.eclat() > 0
            ? 0.12
            : 0.5 + W.i * 0.16
          : n
            ? [0, 0.26, 0.12, 0.04, 0][n]
            : 1;
    M.maj(dt, fort, g, t);
    tr += dt * (4.5 * (1 - g.calme) ** 1.5 + 0.12 + 6 * M.v);
    if (ph === 0) {
      if (sur > 0) {
        sur -= dt;
        for (const a of A) a.l = vers(a.l, 0, 5, dt);
        if (sur <= 0) reagit(g, "oups", 0.7);
      }
      for (const [i, a] of A.entries()) {
        if (a.ok) a.a += ang(BAS - a.a) * Math.min(1, dt * 6);
        else if (sur > 0) a.a += (a.v * (1.1 - sur) + Math.sin(t * 40 + i) * 0.5) * dt;
        else if (s !== i && s !== 2) a.a += a.v * (duo ? 1 - 0.75 * las : 1) * dt;
        if (sur <= 0) a.l = vers(a.l, a.ok || (duo ? las * 0.8 : 0), 4, dt);
      }
      TR.maj(dt);
      if (!duo && poses() === 2 && A.every((a) => a.l > 0.96)) {
        /* il sursaute : les deux anneaux repartent, attachés l'un à l'autre */
        duo = 1;
        sur = 1.1;
        lache();
        for (const a of A) {
          a.ok = 0;
          a.v = 2.7;
        }
        fx.pop(X, Y, 14, 150, 5);
        Son.note(0, 0.1, 0.8);
        reagit(g, "oups", 1.4);
      } else if (duo && sur <= 0 && !A[0].ok) {
        const la = s === 2 && Math.abs(ang(A[0].a - BAS)) < 0.5;
        las = cl(las + (la ? dt / 1.8 : -dt * 0.12));
        if (la) for (const a of A) a.a += ang(BAS - a.a) * Math.min(1, dt * 3);
        if (las >= 1) {
          for (const a of A) a.ok = 1;
          TR.haut(false);
          lache();
          calme1(6, 1.2);
        }
      }
      if (duo && poses() === 2 && A[1].l > 0.97) ph = 1;
      g.z.f = s >= 0 ? "fort" : poses() === 2 ? "ok" : "oups";
    } else if (ph === 1) {
      const w0 = W.i,
        e0 = W.eclat();
      W.maj(dt);
      g.z.f = W.i ? "n" : "oups";
      if (W.eclat() > 0 && e0 <= 0) calme1(3 + W.i * 2, 1.3);
      if (W.i > w0 && !W.fini) {
        sur = 0.8;
        reagit(g, "oups", 0.9);
      }
      sur = Math.max(0, sur - dt);
      g.z.x = vers(g.z.x, 44, 3, dt);
      g.z.y = vers(g.z.y, y0, 3, dt);
      for (const a of A) a.l = vers(a.l, 2.2, 1.4, dt);
      if (W.fini && wa > 0.5) {
        /* il s'emballe pour de bon : c'est le plus fort du combat */
        ph = 2;
        sur = 1.3;
        A.forEach((a, i) => Object.assign(a, { v: i ? -4.4 : 5.2, ok: 0, l: 0 }));
        Son.note(0, 0.1, 0.8);
        reagit(g, "oups", 1.3);
        TN.montre();
      }
    } else {
      TN.maj(dt);
      sur = Math.max(0, sur - dt);
      g.z.x = vers(g.z.x, 200, 3, dt);
      g.z.y = vers(g.z.y, ZY, 3, dt);
      const R0 = R;
      /* la grande bulle passe un anneau : il tremble, puis se calme. Elle, elle avance toujours, sans s'arrêter */
      if (!n && tient && !exp)
        PR.forEach((q, i) => {
          if (q >= 1) return;
          PR[i] = Math.max(q, cl((R - rp(i) + 20) / 26));
          if (PR[i] >= 1) calme1(3 + i * 2, 0.8);
        });
      R = tient && !exp && n < FIN ? Math.min(RB, R + dt * SF[n][1]) : Math.max(0, R - dt * (exp ? 62 : 46));
      for (const [i, a] of A.entries()) {
        a.l = vers(a.l, PR[i], 6, dt);
        a.a += PR[i] < 1 ? a.v * (1 - PR[i]) * dt : ang(BAS - a.a) * Math.min(1, dt * 5);
      }
      if (exp && R < RB * 0.1) {
        exp = 0;
        pret = true;
      }
      if (!exp && n < FIN) RB = vers(RB, SF[n][0], 5, dt);
      if (R >= RB - 0.5 && R0 < RB - 0.5) Son.note(5, 0.09, 0.7);
      tpl = R >= RB - 0.5 ? tpl + dt : 0;
      if (tpl > 1.5) part();
      Son.tenu("r", 110 + R, tient && !exp ? 0.045 : R > 2 ? 0.02 : 0);
      rg = vers(rg, 60 - n * 6, 2, dt);
      g.z.f = tient && !exp ? "c" : n ? "ok" : "oups";
      /* son dernier souffle, il le fait tout seul */
      if (n >= FIN && R < 4) fin += dt;
      if (fin > 2.2 && !g.gagne) {
        g.gagne = true;
        g.long = 1.7;
        Son.tenu("r", 0, 0);
      }
    }
    g.star.vie = 0.35 + g.calme * 0.65;
    if (g.gagne) g.z.f = "ok";
    /* Zeni tremble un peu quand ça s'emballe */
    g.z.r = CALME || s >= 0 || tient ? 0 : Math.sin(t * 26) * 0.035 * M.v * M.v;
  };
  g.dessin = (c, t) => {
    const ag = cl(sur),
      cp = M.coup;
    tourbillon(c, X, Y, 84, M.v, tr, mix("#ff9a6a", "#8fe0d8", g.calme));
    if (ph < 2)
      A.forEach((a, i) => {
        const k = cl(a.l),
          f = a.l > 1 ? cl(2.2 - a.l) : 1;
        if (f <= 0.02) return;
        const tire = s === 2 ? Math.sin(t * 34 + i * 2) * 0.05 * (1 - las) : 0;
        c.save();
        c.globalAlpha = f;
        anneau(c, X, Y, a.r + (a.l > 1 ? (a.l - 1) * 40 : 0) + ag * 5 * Math.sin(t * 30 + i), 21, a.a + tire, 0.34, mix("#e07a5a", "#7fc9c0", k), k);
        c.restore();
        if (ph === 0 && !a.ok && s < 0) {
          c.strokeStyle = "rgba(255,240,220,.3)";
          c.lineWidth = 2;
          for (let j = 0; j < 3; j++) {
            c.beginPath();
            c.arc(X, Y, a.r + 14, a.a + j * 2, a.a + j * 2 + 0.7);
            c.stroke();
          }
        }
      });
    if (ph === 0) {
      c.setLineDash([5, 7]);
      c.lineWidth = 2.4;
      c.strokeStyle = "rgba(255,255,255,.55)";
      c.beginPath();
      c.moveTo(X, Y + 66);
      c.lineTo(X, ZY - 66);
      c.stroke();
      c.setLineDash([]);
    }
    /* il respire avec la bulle, puis tout seul */
    const souffle = ph === 2 ? (n ? 0.1 * (R / RB) : 0) + (fin ? 0.13 * Math.sin(cl(fin / 2.2) * PI) : 0) : 0;
    gardienHate(c, X, Y, rg * (1 + souffle + 0.05 * cp + 0.05 * ag), t, tr, cl(g.calme - ag * 0.16 - emb));
    if (onde1 > 0) {
      const u = 1 - onde1;
      c.save();
      c.globalAlpha *= onde1 * 0.8;
      c.strokeStyle = "#ffe9a6";
      c.lineWidth = 5 * onde1 + 1;
      rond(c, X, Y, rg * (0.4 + doux(u) * 1.9));
      c.stroke();
      c.restore();
      halo(c, X, Y, rg * 1.5, "#ffe9a6", onde1 * 0.55);
    }
    if (ph && wa > 0.02) {
      c.save();
      c.globalAlpha *= wa;
      W.dessin(c, t, "#8fe0d8", "#ff8a6b", (3 - W.i * 0.6) * (1 - cl(W.tient())) + ag * 4);
      c.restore();
      /* ce qu'il reste à replacer */
      if (ph === 1) for (let i = 0; i < 3; i++) perle(c, X - 26 + i * 26, y0 + 104, 7, i < W.i + (W.eclat() > 0 ? 1 : 0) ? "#ffe39a" : "#7f98ac");
    }
    /* l'emballement : les anneaux reviennent, et repartent en fumée au premier vrai souffle */
    if (ph === 2 && (n === 0 || (n === 1 && exp)))
      for (const [i, a] of A.entries()) {
        const f = (n ? cl(R / RB) : 1) * doux(1.3 - sur);
        if (f < 0.02) continue;
        c.save();
        c.globalAlpha *= f;
        anneau(
          c,
          X,
          Y,
          rp(i) + (PR[i] > 0 && PR[i] < 1 && tient && !CALME ? Math.sin(t * 38) * 1.6 : 0),
          19,
          a.a,
          0.34,
          mix("#ff6a4a", "#7fc9c0", cl(a.l)),
          cl(a.l),
        );
        c.restore();
      }
    if (ph === 2 && ra > 0.02) {
      c.save();
      c.globalAlpha *= ra;
      c.setLineDash([7, 8]);
      c.lineDashOffset = -t * 5;
      c.lineWidth = 2.6;
      c.strokeStyle = `rgba(255,255,255,${tient ? 0.9 : 0.6})`;
      rond(c, X, Y, RB);
      c.stroke();
      c.setLineDash([]);
      if (n) for (let i = 0; i < 3; i++) perle(c, X - 26 + i * 26, Y + SF[3][0] + 24, 7, i < n - 1 ? "#ffe39a" : "#7f98ac");
      c.restore();
    }
    /* au premier souffle, il pousse encore un peu contre la bulle */
    if (R > 2) bulle(c, X, Y, R * (1 + Math.sin(t * 26) * 0.012 * (n ? 0 : 1)));
    /* la respiration montrée en entier : la bulle fantôme grandit jusqu'au cercle, puis se vide */
    if (ph === 2 && !g.gagne && TN.actif && !tient) {
      const e = TN.etat(),
        r = RB * (e.lache ? cl(e.a * 1.2 - 0.2) : doux(e.q));
      if (r > 3) {
        c.save();
        c.globalAlpha *= 0.4 * e.a;
        rond(c, X, Y, r);
        c.fillStyle = "#ffffff";
        c.fill();
        c.restore();
        bulle(c, X, Y, r, 0.9 * e.a);
      }
    }
    fx.dessin(c);
  };
  g.avant = (c) => {
    if (duo && ph === 0) {
      if (s === 2) TR.cercle(c, las);
      else if (sur <= 0) TR.main(c, X, Y + A[1].r);
    }
    if (ph !== 2 || n >= FIN) return;
    if (tient) TN.cercle(c, exp ? 0 : Math.min(1, R / (RB - 0.5)));
    else TN.main(c, g.z.x, g.z.y - 4);
  };
  g.indice = (k) => {
    if (ph === 1) return W.fuit() ? null : W.indice(k);
    if (ph === 2) return n < FIN ? { x: g.z.x + 4, y: g.z.y, p: k > 0.1 && k < 0.96 ? 1 : 0 } : null;
    if (sur > 0) return null;
    const long = duo ? 0.97 : 0.82;
    if (s >= 0) {
      const a = A[s === 2 ? 1 : s],
        f = q + cl(ang(BAS - a.a), -0.05, 0.05);
      return { x: X + Math.cos(f) * a.r, y: Y + Math.sin(f) * a.r, p: k > 0.14 && k < long ? 1 : 0 };
    }
    const i = duo || !A[1].ok ? 1 : 0,
      u = doux((k - 0.3) / 0.45),
      a = lerp(0.5, BAS, u);
    return { x: X + Math.cos(a) * A[i].r, y: Y + Math.sin(a) * A[i].r, p: k > 0.14 && k < long ? 1 : 0 };
  };
  return g;
};

/* 11. La raie : la guider vers les anneaux de lumière */
function raie(c, x, y, s, a, t, col) {
  const q = Math.sin(t * 2.6),
    h = Math.sin(t * 2.6 - 0.9);
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  if (ST !== "laine" && !SOLIDE) {
    raieF(c, t, col);
    c.restore();
    return;
  }
  c.strokeStyle = teinter(col);
  c.lineWidth = 3.4;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-44, 2);
  c.bezierCurveTo(-74, 4 + h * 6, -96, -4 - q * 8, -122, 5 + q * 10);
  c.stroke();
  c.beginPath();
  c.moveTo(48, -2);
  c.quadraticCurveTo(20, -14, 2, -16);
  c.quadraticCurveTo(-10, -34 - q * 26, -38, -50 - q * 34);
  c.quadraticCurveTo(-34, -18 - q * 8, -48, 0);
  c.quadraticCurveTo(-20, 12, 48, -2);
  c.closePath();
  P(c, fonce(col, 0.22), -60, 10);
  c.beginPath();
  c.moveTo(58, 2);
  c.bezierCurveTo(40, -12, 6, -15, -14, -10);
  c.quadraticCurveTo(-34, -6, -50, 1);
  c.quadraticCurveTo(-28, 8, -14, 12);
  c.quadraticCurveTo(-12, 34 + h * 24, -46, 56 + h * 32);
  c.quadraticCurveTo(10, 40 + h * 14, 30, 13);
  c.quadraticCurveTo(48, 10, 58, 2);
  c.closePath();
  P(c, col, -16, 60, {
    b: [-50, -16, 108, 60],
    p: 7,
  });
  c.strokeStyle = al(clair(col, 0.7), 0.75);
  c.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.arc(8 - i * 8, 5, 4, -1, 1);
    c.stroke();
  }
  rond(c, 42, -2, 2.7);
  c.fillStyle = "#101a3c";
  c.fill();
  rond(c, 42.8, -2.9, 0.9);
  c.fillStyle = "#fff";
  c.fill();
  c.restore();
}
JEUX.raie = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    fx = FX(),
    X = 128,
    R = [],
    TR = [],
    q = cl(H / 800, 0.78, 1),
    RX = 25 * q,
    RY = 80 * q,
    C0 = 20 * q,
    S0 = 0.86 * q,
    N = o.nuit || o.couture ? 9 : 8,
    /* ce qui dort sur les dunes : on ne le voit que dans la lumière d'un anneau */
    dort = (n) => ({ x: n * 92 + rnd(n) * 50, k: Math.floor(rnd(n + 3) * 4), s: 0.8 + rnd(n + 7) * 0.5 });
  let y = H * 0.5,
    but = null,
    vy = 0,
    n = 0,
    d = 0,
    vit = 1,
    elan = 0,
    prochain = 210; /* C0 : le milieu de la raie et de Zeni, là où passe le centre de l'anneau */
  const g = {
    z: {
      x: X - 4,
      y: y - 30 * q,
      s: 1.24 * q,
      f: "n",
      r: 0,
    },
    star: {
      x: 352,
      y: H * 0.4,
      r: 17,
      vie: 1,
    },
    gagne: false,
    presence: 1,
  };
  g.av = () => n;
  g.bas = (q) => {
    but = q.y;
  };
  g.bouge = g.bas;
  g.haut = () => {};
  g.maj = (dt, t) => {
    fx.maj(dt);
    elan = Math.max(0, elan - dt * 1.5);
    vit = vers(vit, g.gagne ? 0.12 : 1 + elan * 0.45, g.gagne ? 1.5 : 5, dt);
    const v = 132 * vit;
    d += v * dt;
    let b = cl(but ?? H * 0.5 + Math.sin(t * 0.8) * 10, H * 0.17, H * 0.8);
    /* tout près d'un anneau, l'eau l'aspire doucement vers le milieu ; et s'il passe à côté, l'anneau s'écarte */
    for (const r of R) {
      const l = r.x - X,
        e = r.y - (y - C0);
      if (!r.vu && l > -30 && l < 150) {
        const f = cl((150 - l) / 90);
        if (Math.abs(r.yb + C0 - b) < RY * (o.nuit ? 1.15 : 0.95)) b = lerp(b, r.yb + C0, f * 0.8);
        else if (Math.abs(e) < RY + 74 * q && l < 110) r.ec = vers(r.ec, Math.sign(e || 1) * (RY + 78 * q - Math.abs(r.yb - (y - C0))), 6, dt);
      }
      if (r.ok) r.ec = vers(r.ec, 0, 5, dt);
      if (o.nuit && !r.vu && l > 60) r.yb = r.y0 + Math.sin(t * 0.9 + r.x0) * H * 0.045; /* de nuit, ils flottent */
      r.y = r.yb + r.ec;
    }
    const y0 = y;
    y = vers(y, b, 4.2, dt);
    vy = vers(vy, (y - y0) / Math.max(dt, 0.001), 8, dt);
    if (!g.ici) prochain = d + 60; /* les anneaux attendent que Zeni soit là */
    if (d > prochain && !g.gagne) {
      prochain = d + (o.nuit ? 206 : 190);
      /* en laine, un cerceau en haut, un cerceau en bas : son fil fait une couture */
      const yb = o.couture
        ? H * (0.455 + (Math.round(d / 190) % 2 ? 0.17 : -0.15) + 0.05 * Math.sin(prochain * 0.013))
        : H * (0.455 + (o.nuit ? 0.2 : 0.22) * Math.sin(prochain * 0.0068 + 1.2));
      R.push({
        x: V.R + 60,
        y: yb,
        yb,
        y0: yb,
        x0: prochain,
        ec: 0,
        l: 0,
        ok: 0,
        vu: 0,
        k: 9,
      });
    }
    for (const r of R) {
      r.x -= v * dt;
      r.k += dt;
      r.l = vers(r.l, r.ok ? 1 : 0, 7, dt);
      if (!r.vu && r.x < X + 26) {
        r.vu = 1;
        if (Math.abs(r.y - (y - C0)) < RY * 0.72) {
          r.ok = 1;
          r.k = 0;
          n++;
          elan = 1;
          Son.note(n, 0.13);
          reagit(g, "ok", 0.8);
          fx.pop(r.x, r.y - RY * 0.8, 5, 80, 4);
          fx.pop(r.x, r.y + RY * 0.8, 5, 80, 4);
          fx.pop(r.x, r.y, 4, 110, 4);
          if (n >= N) g.gagne = true;
        } else reagit(g, "oups", 0.6);
      }
    }
    while (R.length && R[0].x < V.L - 60) R.shift();
    if (!CALME) {
      TR.push({
        x: X - 46 * S0,
        y: y - 46 * S0,
        y2: y + 50 * S0,
        m: y - C0 + 6,
        l: elan,
      });
      if (TR.length > (o.couture ? 90 : 60)) TR.shift();
      for (const q of TR) q.x -= v * dt;
    }
    g.z.x = X - 6;
    g.z.y = y - 28 * q + Math.sin(t * 2.6) * 2;
    g.z.r = cl(vy * 0.0013, -0.3, 0.3) + elan * 0.12;
    g.z.f = n >= N ? "ok" : "n";
    const k = n / N;
    g.star.x = vers(g.star.x, lerp(352, 200, k * k), 2, dt);
    g.star.y = vers(g.star.y, lerp(H * 0.36 + Math.sin(t * 0.9) * 26, y - 44, k * k), 2, dt);
  };
  const crete = (x, k, y0, amp) => y0 + Math.sin((x + d * k) * 0.011) * amp + Math.sin((x + d * k) * 0.027 + 2) * amp * 0.36;
  g.sol = (x) => crete(x, 0.7, H * 0.91, 20);
  /* lum = la lumière que les anneaux posent sur le sable, la nuit */
  const dune = (c, k, y0, amp, col, lum) => {
    if (SOLIDE) return; /* le sable, on le contourne par son bord (vues.js, tombe) */
    const f = (x) => crete(x, k, y0, amp);
    c.beginPath();
    c.moveTo(V.L - 90, H + 50);
    for (let x = V.L - 90; x <= V.R + 90; x += x < V.L || x > V.R - 14 ? 7 : 14) c.lineTo(x, Math.min(H + 50, f(x) + penteB(V, x)));
    c.lineTo(V.R + 90, H + 50);
    c.closePath();
    const D0 = DEC;
    DEC = 1;
    P(c, col, y0 - amp, H + 40, {
      b: [V.L, y0 - amp, V.R - V.L, H - y0 + amp],
      p: 9,
    });
    DEC = D0;
    if (!lum) return;
    c.save();
    c.clip();
    for (const r of R) {
      const a = cl((V.R + 60 - r.x) / 90) * (r.vu && !r.ok ? 0.35 : 0.75 + r.l * 0.25);
      /* elle s'éteint avant le bas du sable : sinon son bord droit se voit quand on descend */
      halo(c, r.x, f(r.x) + 6, Math.min(128, H + 42 - f(r.x)), "#ffdf9a", lum * a);
    }
    c.restore();
  };
  /* un anneau en deux moitiés : celle du fond passe derrière la raie et Zeni, celle de devant passe par-dessus eux */
  const anneau = (c, r, dv) => {
    const s = r.k < 0.7 && !CALME ? 1 + Math.sin((r.k / 0.7) * PI) * 0.16 : 1,
      a0 = dv ? -PI / 2 : PI / 2,
      a1 = a0 + PI,
      col = mix(p.a, "#ffd66b", 0.25 + r.l * 0.75),
      a = RX * s,
      b = RY * s,
      w = 5.4 * q;
    c.beginPath();
    c.ellipse(r.x, r.y, a + w, b + w, 0, a0, a1);
    c.ellipse(r.x - 2.4 * q, r.y, a - w, b - w, 0, a1, a0, true);
    c.closePath();
    c.fillStyle = vif(dv ? col : fonce(col, 0.2));
    c.fill();
    c.lineCap = "butt";
    c.beginPath();
    c.ellipse(r.x + 0.6 * q, r.y, a + 0.4 * w, b + 0.3 * w, 0, a0, a1);
    c.lineWidth = 3 * q;
    c.strokeStyle = `rgba(255,255,255,${dv ? 0.8 : 0.45})`;
    c.stroke();
    c.lineCap = "round";
  };
  /* la nuit : tout s'éteint, et chaque anneau est une petite lune au-dessus des dunes */
  const nuit = (c) => {
    c.fillStyle = `rgba(4,6,34,${0.6 * cl(g.presence)})`;
    c.fillRect(V.L - V.ox - 2, -V.oy - 2, V.R - V.L + 4, H + 4);
  };
  const lumieres = (c, t) => {
    const D = d * 0.7,
      n0 = Math.floor((V.L - 60 + D) / 92);
    for (let n = n0; n < n0 + (V.R - V.L + 170) / 92; n++) {
      const e = dort(n),
        x = e.x - D,
        l = R.reduce((m, r) => Math.max(m, 1 - Math.abs(r.x - x) / 128), 0);
      if (l < 0.03) continue;
      const y = crete(x, 0.7, H * 0.91, 20) - 4;
      c.save();
      c.globalAlpha *= doux(l * 1.6);
      if (e.k === 0) coquille(c, x, y, 13 * e.s, "#f7cdb8", 0.2);
      else if (e.k === 1) etoileMer(c, x, y + 2, 12 * e.s, p.a, n);
      else if (e.k === 2) poisson(c, x, y - 8, 1.1 * e.s, "#ffb35c", n % 2 ? 0 : PI, 0);
      else {
        c.translate(x, y - 7);
        c.scale(0.62 * e.s, 0.62 * e.s);
        BETES.crabe(c, 0.2, t * 0.3 + n);
      }
      c.restore();
    }
  };
  g.dessin = (c, t) => {
    if (o.nuit) nuit(c);
    const om = o.nuit ? 0.62 : 0;
    dune(c, 0.35, H * 0.84, 24, mix(mix(p.r, p.t, 0.4), "#060a2c", om), o.nuit ? 0.55 : 0);
    dune(c, 0.7, H * 0.91, 20, mix(p.r, "#060a2c", om), o.nuit ? 0.7 : 0);
    if (o.nuit) {
      lumieres(c, t);
      halo(c, X, y - 14, 150 * q, "#8fb0ff", 0.4);
    }
    for (const r of R) {
      halo(c, r.x, r.y, (o.nuit ? 136 : 112) * q, "#ffe9a6", (o.nuit ? 0.55 : 0.2) + r.l * (o.nuit ? 0.45 : 0.75));
      if (r.vu && !r.ok) anneau(c, r, 1);
      anneau(c, r, 0);
    }
    c.lineCap = "round";
    if (o.couture && TR.length > 2 && !SOLIDE) {
      /* le fil qu'elle tire à travers les cerceaux */
      c.beginPath();
      TR.forEach((q, i) => c[i ? "lineTo" : "moveTo"](q.x, q.m));
      for (const [w, col, L] of [
        [9, "rgba(40,16,60,.35)", null],
        [6.4, "#ff8f8a", null],
        [6.4, "rgba(255,220,205,.75)", [2.4, 6]],
      ]) {
        if (L) c.setLineDash(L);
        c.lineCap = L ? "butt" : "round";
        c.lineWidth = w * q;
        c.strokeStyle = col;
        c.stroke();
      }
      c.setLineDash([]);
      c.lineCap = "round";
    }
    for (const e of o.couture ? [] : ["y", "y2"]) {
      c.beginPath();
      TR.forEach((q, i) => c[i ? "lineTo" : "moveTo"](q.x, q[e]));
      c.lineWidth = 2.4 + elan * 2.4;
      c.strokeStyle = al(vif("#ffe9a6"), 0.45 + elan * 0.35);
      c.stroke();
    }
    raie(c, X, y, S0, cl(vy * 0.0016, -0.4, 0.4), t, mix(p.a, "#6f86d8", 0.55));
  };
  g.avant = (c) => {
    for (const r of R)
      if (!(r.vu && !r.ok)) {
        anneau(c, r, 1);
        if (r.k < 0.6) halo(c, r.x + RX, r.y, 90 * q, "#fff0b8", 0.5 * (1 - r.k / 0.6));
      }
    fx.dessin(c);
  };
  g.glisse = g.avant;
  g.indice = (k) => {
    const r = R.find((r) => !r.ok && r.x > X + 24),
      u = doux((k - 0.2) / 0.5);
    return {
      x: 296,
      y: lerp(y, r ? r.yb + C0 : H * 0.4, u),
      p: k > 0.14 && k < 0.78 ? 1 : 0,
    };
  };
  return g;
};

/* 12. Chut : on pose la lumière devant le trou, on ne bouge plus, et la petite timide ose sortir (jeux-chapitre-3.js) */
JEUX.timide = (V, o = {}) => JEUX.timides(V, { ...o, un: 1 });
