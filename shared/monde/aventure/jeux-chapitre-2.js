/* Aventure, les jeux du chapitre 2 : trois nouveaux (le corail, le jour et la nuit, le tourbillon), et la balançoire à deux.
   Les cinq autres sont ceux du chapitre 1, un peu plus corsés : leurs options sont dans niveaux.js (opt). */
/* un corail qui pousse a des centaines de petites branches : celles de même épaisseur se tracent d'un seul coup */
function ramure(c, S, B, col) {
  const G = new Map(),
    e = teinter(col);
  for (const s of S) {
    const w = Math.round(s[4] * 2) / 2;
    if (!G.has(w)) G.set(w, []);
    G.get(w).push(s);
  }
  const L = [...G].sort((a, b) => b[0] - a[0]);
  c.lineCap = "round";
  for (const m of [0, 1])
    for (const [w, q] of L) {
      const o = m ? -w * 0.16 : 0;
      if (m && w < 3) continue;
      c.beginPath();
      for (const s of q) {
        c.moveTo(s[0] + o, s[1] + o);
        c.lineTo(s[2] + o, s[3] + o);
      }
      c.lineWidth = m ? Math.max(0.7, w * 0.18) : w;
      c.strokeStyle = m ? al(clair(col, 0.35), 0.5) : fonce(e, 0.22);
      c.stroke();
    }
  for (const s of B) halo(c, s[0], s[1], Math.max(7, s[2] * 4), col, 0.85);
  c.beginPath();
  for (const s of B) {
    c.moveTo(s[0] + s[2] * 0.44, s[1]);
    c.arc(s[0], s[1], s[2] * 0.44, 0, TAU);
  }
  c.fillStyle = clair(col, 0.72);
  c.fill();
}
/* Le corail qui pousse : garder le doigt posé, il grandit vers lui et porte Zeni. Une pierre ou un muret ne se traverse jamais : si le
   doigt est derrière, le corail cherche l'ouverture tout seul */
JEUX.pousse = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    fx = FX(),
    N = [],
    /* murs : deux murets de pierres rondes, avec une ouverture à droite, puis une à gauche */
    MUR = o.murs
      ? [
          [-1, 232, 0.675],
          [1, 168, 0.445],
        ].flatMap(([s, x0, y], m) => {
          const L = [];
          for (let i = 0, x = x0; s < 0 ? x > V.L - 60 : x < V.R + 60; i++, x += s * 58)
            L.push([x + s * 34, y + 0.012 * Math.sin(i * 2.1 + m), 35 + 7 * rnd(i + m * 5)]);
          return L;
        })
      : null,
    ROC = (
      MUR
        ? [...MUR, [V.R + 4, 0.69, 34], [V.L - 2, 0.43, 34], [196, 0.29, 30]]
        : [
            [262, 0.62, 50],
            [116, 0.45, 48],
            [292, 0.31, 42],
          ]
    ).map(([x, y, r]) => ({ x, y: y * H, r })),
    /* les pierres d'un même muret se touchent : on ne passe pas entre elles */
    CH = Contour(V, ROC, MUR ? ROC.slice(1, MUR.length).flatMap((q, i) => (Math.abs(q.y - ROC[i].y) < 30 ? [[ROC[i], q]] : [])) : [], 9),
    PER = (
      MUR
        ? [
            [284, 0.565],
            [72, 0.56],
            [104, 0.335],
            [322, 0.29],
          ]
        : [
            [84, 0.63],
            [214, 0.47],
            [150, 0.29],
          ]
    ).map(([x, y]) => ({ x, y: y * H, l: 0, ok: 0 })),
    /* par où la main passe, pour montrer le chemin */
    PAS = MUR ? [[298, 0.74], [300, 0.62], 0, [200, 0.55], 1, [86, 0.47], 2, [196, 0.375], 3] : [0, 1, 2];
  const add = (x, y, pa, deco = 0) => {
    const n = { x, y, pa, k: 1, deco, t: 0, f: 0 };
    N.push(n);
    for (let q = pa; q; q = q.pa) q.k++;
    if (pa) pa.f++;
    return n;
  };
  let r = add(200, H * 0.97, null);
  for (let i = 1; i < 8; i++) r = add(200 + Math.sin(i) * 4, H * 0.97 - i * 11, r);
  let tete = r,
    but = null,
    att = 0,
    son = 0;
  const g = { z: { x: 200, y: r.y - 34, s: 1.45, f: "n", r: 0 }, star: { x: 226, y: H * 0.155, r: 17, vie: 0.7 }, gagne: false };
  g.fixe = (c) => {
    for (const q of ROC) rocher(c, q.x, q.y, q.r, q.r * 0.86, mix(p.r, p.t, 0.28), q.x);
    rocher(c, 200, H * 0.97 + 20, 74, 25, mix(p.r, p.t, 0.16), 5); /* le corail pousse sur une roche */
  };
  g.lampes = () => PER.map((q) => ({ x: q.x, y: q.y, l: q.l }));
  g.test = () => ({ N, loin: CH.loin });
  const GL = Glisse(r, CH.loin);
  const vers1 = () => {
    const n = bourgeon(N, CH, but.x, but.y, add, 420);
    if (!n) return;
    tete = n;
    GL.vers(n);
    son++;
    if (son % 6 === 0) Son.note((son / 6) % 7, 0.05, 0.7);
  };
  /* la prochaine chose vers où pousser */
  let pas1 = 0;
  const vise = () => {
    if (!MUR) return PER.find((q) => !q.ok && q.y < tete.y + 40) || g.star;
    const e = PAS[pas1];
    return e === undefined ? g.star : typeof e === "number" ? PER[e] : { x: e[0], y: e[1] * H };
  };
  const TN = Tenue(T("Appelle le corail : il pousse vers toi."));
  g.demo = () => TN.actif;
  g.tenue = TN;
  g.av = () => PER.filter((q) => q.ok).length + ":" + Math.floor(tete.y / 50);
  g.bas = (d) => {
    but = d;
    att = 0;
    TN.bas(d);
    if (!g.gagne) vers1();
  };
  g.bouge = (d) => {
    but = d;
  };
  g.haut = () => {
    but = null;
    TN.haut(TN.duree < 0.28);
    if (TN.mot()) g.mot = TN.mot();
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    TN.maj(dt);
    for (const n of N) n.t += dt;
    for (const q of PER) {
      q.l = vers(q.l, q.ok, 5, dt);
      if (!q.ok && Math.hypot(tete.x - q.x, tete.y - q.y) < 36) {
        q.ok = 1;
        Son.note(3 + PER.filter((q) => q.ok).length, 0.13);
        fx.pop(q.x, q.y, 7, 70, 4);
      }
    }
    if (MUR)
      while (pas1 < PAS.length && (typeof PAS[pas1] === "number" ? PER[PAS[pas1]].ok : Math.hypot(tete.x - vise().x, tete.y - vise().y) < 26)) pas1++;
    if (but && !g.gagne) {
      att -= dt;
      while (att < 0) {
        att += 0.095;
        if (N.length < 700) vers1();
      }
      if (Math.hypot(tete.x - g.star.x, tete.y - g.star.y) < 44) {
        g.gagne = true;
        g.long = 1.5;
      }
    }
    /* il glisse le long du corail, jamais à travers l'eau ni les pierres */
    const x0 = g.z.x,
      e = GL.maj(dt);
    g.z.x = e.x;
    g.z.y = e.y;
    g.z.r = vers(g.z.r, cl(((e.x - x0) / Math.max(dt, 0.001)) * 0.0014, -0.3, 0.3), 6, dt);
    g.z.f = g.gagne || PER.some((q) => q.ok && q.l < 0.95) ? "ok" : "n";
    g.star.vie = 0.7 + PER.filter((q) => q.ok).length * 0.1;
  };
  g.dessin = (c, t) => {
    const S = [],
      B = [];
    for (const n of N) {
      if (n.pa) S.push([n.pa.x, n.pa.y, n.x, n.y, Math.min(19, (n.deco ? 1.8 : 3.4) + Math.sqrt(n.k) * 1.15)]);
      if (!n.f && n.t > 0.06) B.push([n.x, n.y, n.deco ? 5 : 8]);
    }
    ramure(c, S, B.length > 90 ? B.slice(-90) : B, p.a);
    for (const q of PER) {
      halo(c, q.x, q.y, 58, "#ffe9a6", q.l);
      perle(c, q.x, q.y + Math.sin(t * 1.4 + q.x) * 2, 11, mix("#8fa6c4", "#fff4dc", q.l), q.l * 0.4);
    }
    if (but && !g.gagne) halo(c, but.x, but.y, 46, "#ffffff", 0.5);
    /* démonstration : une pousse claire avance vers la main qui reste posée */
    if (TN.actif && !but && !g.gagne) {
      const e = TN.etat(),
        B = vise(),
        l = Math.hypot(B.x - tete.x, B.y - tete.y) || 1,
        m = Math.min(l, 120),
        x1 = tete.x + ((B.x - tete.x) / l) * m,
        y1 = tete.y + ((B.y - tete.y) / l) * m;
      c.save();
      c.globalAlpha *= 0.85 * e.a;
      c.lineCap = "round";
      c.lineWidth = 9;
      c.strokeStyle = "#fff6e6";
      c.beginPath();
      c.moveTo(tete.x, tete.y);
      c.lineTo(lerp(tete.x, x1, e.q), lerp(tete.y, y1, e.q));
      c.stroke();
      c.restore();
    }
    fx.dessin(c);
  };
  g.avant = (c) => {
    if (but || g.gagne || !TN.actif) return;
    const B = vise(),
      l = Math.hypot(B.x - tete.x, B.y - tete.y) || 1,
      m = Math.min(l, 120);
    TN.main(c, tete.x + ((B.x - tete.x) / l) * m, tete.y + ((B.y - tete.y) / l) * m);
  };
  g.indice = (k) => {
    const b = vise(),
      u = doux((k - 0.2) / 0.5);
    return { x: lerp(tete.x, b.x, u), y: lerp(tete.y, b.y, u), p: k > 0.12 && k < 0.84 ? 1 : 0 };
  };
  return g;
};

/* Le jour et la nuit : pousser le soleil et la lune pour faire apparaître les marches */
JEUX.heures = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    fx = FX(),
    /* aube : une marche sur deux ne s'ouvre qu'entre le jour et la nuit, et se referme bientôt sous Zeni */
    M = (
      o.aube
        ? [
            [312, 0.735, 0.12],
            [128, 0.66, 0.5, 1],
            [290, 0.585, 0.92],
            [112, 0.51, 0.5, 1],
            [276, 0.435, 0.08],
            [132, 0.365, 0.5, 1],
          ]
        : o.porte
          ? [
              /* la quatrième valeur vaut pour l'aube ; la cinquième : de combien la méduse monte, tant qu'il fait nuit */
              [100, 0.73, 0.16],
              [262, 0.715, 0.84, 0, 0.15],
              [96, 0.535, 0.14],
              [270, 0.52, 0.86, 0, 0.17],
            ]
          : [
              [304, 0.72, 0.86],
              [118, 0.625, 0.14],
              [284, 0.52, 0.96],
              [112, 0.435, 0.5],
              [226, 0.355, 0.24],
            ]
    ).map(([x, y, h, aube, mo], i) => ({
      x,
      y: y * H,
      y0: y * H,
      h,
      a: 0,
      i,
      aube,
      f: 0,
      n: 0,
      mo: (mo || 0) * H,
      e: 0,
      d: i > 0 ? 1 : 0,
      ap: 0,
    })) /* d : elle dort ; ap : elle appelle Zeni */,
    JOUR = 4.2 /* le temps qu'une fleur d'aube reste ouverte sous Zeni ; plus long au deuxième essai, et ensuite elle ne se referme plus */,
    AX = 200,
    AY = H * 0.235,
    AR = 158;
  let h = 0.34,
    hv = 0.34,
    ga = 0,
    nn = 0,
    but = null,
    i = -1,
    saut = 0,
    de = { x: 236, y: H * 0.835 },
    tient = 0,
    chute = 0,
    perdu = 0,
    iv = -1;
  const g = { z: { x: 236, y: H * 0.835, s: 1.4, f: "n", r: 0 }, star: { x: 306, y: H * 0.27, r: 16, vie: 1 }, gagne: false, nu: 1, presence: 1 };
  const arc = (h) => {
      const a = PI - h * PI;
      return { x: AX + Math.cos(a) * AR, y: AY - Math.sin(a) * AR * 0.42 };
    },
    lune = () => arc(h);
  /* un astre : soleil le jour, lune la nuit */
  const astre = (c, x, y, r, n, t) => {
    if (n < 0.5) {
      c.strokeStyle = "#ffe08a";
      c.lineCap = "round";
      c.lineWidth = r * 0.15;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU + t * 0.2;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * r * 1.24, y + Math.sin(a) * r * 1.24);
        c.lineTo(x + Math.cos(a) * r * (1.5 + (k % 2) * 0.2), y + Math.sin(a) * r * (1.5 + (k % 2) * 0.2));
        c.stroke();
      }
    }
    rond(c, x, y, r);
    c.fillStyle = mix("#ffd046", "#eef4ff", n);
    c.fill();
    if (n > 0.4) {
      c.save();
      c.clip();
      c.globalAlpha *= (n - 0.4) / 0.6;
      c.fillStyle = "#9db4dc";
      for (const [a, b, q] of [
        [-0.3, -0.22, 0.22],
        [0.35, 0.17, 0.28],
        [-0.13, 0.48, 0.17],
      ]) {
        rond(c, x + a * r, y + b * r, q * r);
        c.fill();
      }
      c.restore();
    }
  };
  g.av = () => i;
  g.bas = (d) => {
    but = { x: d.x, h: hv };
  };
  g.bouge = (d) => {
    if (!but) return g.bas(d);
    hv = cl(but.h + (d.x - but.x) / 285);
    const n = M[i + 1];
    if (n && Math.abs(hv - n.h) < 0.055) hv = lerp(hv, n.h, 0.6);
  };
  g.haut = () => {
    but = null;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    h += cl(vers(h, hv, 17, dt) - h, -2.6 * dt, 2.6 * dt);
    nn = vers(nn, doux((h - 0.42) / 0.3), 6, dt);
    perdu = i === iv ? perdu + dt : 0;
    iv = i;
    ga = saut > 0 || i >= 1 ? 0 : vers(ga, 1, 5, dt);
    for (const m of M) {
      const v = Math.exp(-(((h - m.h) / (m.aube ? 0.075 : 0.1)) ** 2));
      m.a = vers(m.a, m.aube && m.i <= i ? (m.i === i ? 1 : 0.15) : m.i <= i ? Math.max(0.55, v) : m.i > i + 1 ? 0 : v, 7, dt);
      /* une seule place prête à la fois : les suivantes dorment, toutes petites, et la prochaine se réveille quand Zeni arrive sur celle d'avant */
      m.d = vers(m.d, m.i > i + 1 ? 1 : 0, 3.4, dt);
      m.ap = vers(m.ap, m.i === i + 1 && i > 0 && saut <= 0 && !g.gagne && (!M[i].mo || M[i].e > 0.7) ? 1 - m.a : 0, 3, dt);
      if (m.aube && m.i === i && m.n < 2 && saut <= 0 && !g.gagne) m.f = Math.min(1, m.f + dt / (JOUR + m.n * 1.8));
    }
    /* la méduse où il est posé monte la nuit, et redescend très doucement en plein jour : on a tout le temps de changer l'heure */
    for (const m of M)
      if (m.mo) {
        if (m.i === i && saut <= 0) m.e = cl(m.e + (h > 0.7 ? dt / 1.7 : h < 0.3 ? -dt / 14 : 0));
        m.y = m.y0 - m.mo * doux(m.e);
      }
    g.nuit = h;
    const n = M[i + 1],
      haut = i < 0 || i >= M.length || !M[i].mo || M[i].e > (i === M.length - 1 ? 0.94 : 0.7);
    if (saut > 0) {
      saut -= dt / 0.75;
      const c = i < M.length ? M[i] : g.star,
        u = doux(1 - Math.max(0, saut)),
        y1 = i < M.length ? c.y - 36 : c.y + 26;
      g.z.x = lerp(de.x, c.x, u);
      g.z.y = lerp(de.y, y1, u) - Math.sin(PI * u) * (chute ? 20 : 46);
      g.z.f = chute ? "oups" : "ok";
      if (saut <= 0) {
        g.z.f = "n";
        chute = 0;
        if (i >= M.length) g.gagne = true;
        else if (i === M.length - 1 && !M[i].mo) {
          i++;
          de = { x: g.z.x, y: g.z.y };
          saut = 1;
        }
      }
    } else if (n && !g.gagne && i > 0 && M[i].f >= 1) {
      /* l'aube est passée : la fleur se referme, et il redescend doucement d'une marche */
      M[i].f = 0;
      M[i].n++;
      de = { x: g.z.x, y: g.z.y };
      i--;
      saut = chute = 1;
      tient = -0.5;
      Son.ploc();
    } else if (i === M.length - 1 && !g.gagne) {
      /* la dernière méduse l'a porté jusqu'à l'étoile */
      g.z.y = M[i].y - 36 + Math.sin(t * 1.8) * 3;
      if (haut) {
        i++;
        de = { x: g.z.x, y: g.z.y };
        saut = 1;
        Son.note(8, 0.13);
      }
    } else if (n && !g.gagne) {
      tient = n.a > 0.74 && haut ? tient + dt : Math.min(0, tient + dt);
      if (o.porte) g.z.f = n.a > 0.74 && !haut ? "oh" : "n";
      if (tient > 0.18) {
        tient = 0;
        i++;
        de = { x: g.z.x, y: g.z.y };
        saut = 1;
        n.f = 0;
        Son.note(1 + i, 0.13);
        fx.pop(n.x, n.y - 10, 6, 60, 4);
      }
      g.z.y = (i >= 0 ? M[i].y - 36 : H * 0.835) + Math.sin(t * 1.8) * 3;
    }
  };
  g.fixe = (c) => {
    rocher(c, 236, H * 0.835 + 52, 78, 26, mix(p.r, p.t, 0.3), 5);
  };
  g.dessin = (c, t) => {
    const l = lune(),
      n = nn;
    const pr = cl(g.presence);
    c.fillStyle = `rgba(6,8,44,${0.58 * n * pr})`;
    c.fillRect(V.L - V.ox - 2, -V.oy - 2, V.R - V.L + 4, H + 4);
    c.fillStyle = `rgba(255,214,130,${0.17 * (1 - n) * (o.aube ? cl(Math.abs(h - 0.5) / 0.16) : 1) * pr})`;
    c.fillRect(V.L - V.ox - 2, -V.oy - 2, V.R - V.L + 4, H + 4);
    if (o.aube) {
      /* l'aube : la mer vire au violet, et une lueur rose entoure le soleil */
      const a = Math.exp(-(((h - 0.5) / 0.13) ** 2)) * pr;
      c.fillStyle = `rgba(104,44,140,${0.36 * a})`;
      c.fillRect(V.L - V.ox - 2, -V.oy - 2, V.R - V.L + 4, H + 4);
      halo(c, l.x, l.y + 30, 330, "#ff9fb4", 0.75 * a);
    }
    if (n > 0.1)
      for (let k = 0; k < 22; k++) {
        rond(c, V.L + rnd(k) * (V.R - V.L), H * (0.08 + rnd(k + 5) * 0.8), 0.8 + rnd(k + 2) * 1.1);
        c.fillStyle = `rgba(220,235,255,${n * (0.35 + 0.4 * Math.sin(t * 1.3 + k))})`;
        c.fill();
      }
    c.lineCap = "round";
    c.lineWidth = 9;
    c.strokeStyle = "rgba(255,255,255,.2)";
    c.beginPath();
    c.ellipse(AX, AY, AR, AR * 0.42, 0, PI, TAU);
    c.stroke();
    c.lineWidth = 2.4;
    c.strokeStyle = "rgba(255,255,255,.6)";
    c.stroke();
    /* la place à atteindre : le dessin en pointillés de l'astre qu'il faut, relié à la marche qu'il fait apparaître */
    const S1 = saut > 0 || i >= 1 ? null : M[i + 1];
    /* on guide les deux premiers coups, puis plus rien */ if (S1 && !g.gagne) {
      const v = arc(S1.h),
        e = Math.abs(h - S1.h),
        nm = doux((S1.h - 0.42) / 0.3),
        pu = 0.5 + 0.5 * Math.sin(t * 3.2),
        co = nm > 0.5 ? "#dbe7ff" : "#ffe08a";
      c.save();
      c.globalAlpha = 0.5 * cl(e * 6) * ga;
      c.setLineDash([2, 10]);
      c.lineWidth = 3;
      c.strokeStyle = co;
      c.beginPath();
      c.moveTo(v.x, v.y + 34);
      c.quadraticCurveTo(lerp(v.x, S1.x, 0.2), (v.y + S1.y) / 2, S1.x, S1.y - 50);
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = cl(e * 9) * ga;
      c.save();
      c.globalAlpha *= 0.55;
      astre(c, v.x, v.y, 27, nm, t);
      c.restore();
      c.setLineDash([6, 7]);
      c.lineDashOffset = -t * 7;
      c.lineWidth = 3.2;
      c.strokeStyle = al("#ffffff", 0.65 + pu * 0.35);
      rond(c, v.x, v.y, 31 + pu * 4);
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }
    halo(c, l.x, l.y, 92, "#ffe08a", 0.95 * (1 - n));
    halo(c, l.x, l.y, 92, "#cfe0ff", 0.95 * n);
    astre(c, l.x, l.y, 29, n, t);
    if (S1 && !g.gagne) {
      const s = Math.sign(S1.h - h);
      if (Math.abs(S1.h - h) > 0.06) {
        const b = (t * 1.1) % 1;
        for (let k = 0; k < 2; k++) {
          const x = l.x + s * (50 + k * 13 + b * 9),
            y = lerp(l.y, arc(cl(h + s * 0.1)).y, 0.6);
          c.lineWidth = 5;
          c.lineCap = c.lineJoin = "round";
          c.strokeStyle = `rgba(255,255,255,${(1 - b) * (0.95 - k * 0.3) * ga})`;
          c.beginPath();
          c.moveTo(x - s * 5, y - 8);
          c.lineTo(x + s * 4, y);
          c.lineTo(x - s * 5, y + 8);
          c.stroke();
        }
      }
    }
    for (const m of M) {
      const a = m.a,
        pro = m.i === i + 1 && i < 1;
      /* où la méduse le portera : une ligne de points, et sa place tout en haut */
      if (m.mo && m.i === i && m.e < 0.94) {
        const k = 1 - m.e;
        c.save();
        c.globalAlpha *= cl(k * 5);
        c.setLineDash([1, 12]);
        c.lineDashOffset = CALME ? 0 : t * 26 * (h > 0.7 ? 1 : 0);
        c.lineCap = "round";
        c.lineWidth = 5;
        c.strokeStyle = "rgba(219,231,255,.9)";
        c.beginPath();
        c.moveTo(m.x, m.y - 78);
        c.lineTo(m.x, Math.min(m.y - 78, m.y0 - m.mo - 34));
        c.stroke();
        c.setLineDash([6, 7]);
        c.lineWidth = 3;
        rond(c, m.x, m.y0 - m.mo - 36, 25);
        c.stroke();
        c.restore();
      }
      c.save();
      const ds = Math.round(doux(m.d) * 24) / 24,
        bat = m.ap * (CALME ? 0.7 : 0.6 + 0.4 * Math.sin(t * 2.6));
      c.translate(m.x, m.y + ds * 30);
      if (bat > 0.02) halo(c, 0, -4, 58, m.h > 0.6 ? "#cfe0ff" : "#ffd98a", 0.75 * bat);
      c.globalAlpha = Math.min(1, 0.24 + 0.76 * a + 0.16 * ds + 0.3 * bat);
      if (m.h > 0.6) {
        meduse(c, 0, 8, (27 + a * 6) * (1 - 0.5 * ds), ds ? mix("#a9c4ff", "#46528a", ds) : "#a9c4ff", ds > 0.5 ? t * 0.35 + m.i : t + m.i);
      } else {
        const o = (0.35 + a * 0.65) * (1 - 0.72 * doux(m.f)) * (1 - 0.62 * ds),
          co1 = m.aube ? mix("#ff9fb4", "#8d86c8", doux(m.f) * 0.7) : m.h > 0.4 ? "#ff9d8a" : "#ffc96b",
          col = ds ? mix(co1, "#5a5788", ds * 0.8) : co1;
        c.strokeStyle = teinter(p.v);
        c.lineWidth = 5;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(0, 8);
        c.quadraticCurveTo(m.x < 200 ? -26 : 26, 34, m.x < 200 ? -70 : 70, 40);
        c.stroke();
        halo(c, 0, 0, 66, col, a * 0.7);
        for (let k = -3; k <= 3; k++) {
          c.save();
          c.scale(1 - 0.3 * ds, 1 - 0.3 * ds);
          c.rotate(k * 0.42 * o);
          c.beginPath();
          c.moveTo(0, 12);
          c.quadraticCurveTo(-13, -8, 0, -30);
          c.quadraticCurveTo(13, -8, 0, 12);
          c.closePath();
          P(c, k % 2 ? col : clair(col, 0.28), -30, 12);
          c.restore();
        }
      }
      c.restore();
      /* le temps qu'il lui reste, autour de la fleur où il est posé */
      if (m.aube && m.i === i && saut <= 0 && !g.gagne) {
        c.lineCap = "round";
        c.lineWidth = 5;
        c.strokeStyle = al(m.f > 0.6 ? "#ff9d86" : "#ffe08a", 0.95);
        c.beginPath();
        c.arc(m.x, m.y - 4, 52, -PI / 2, -PI / 2 + TAU * Math.max(0.001, 1 - m.f));
        c.stroke();
      }
      if (pro) {
        c.setLineDash([5, 7]);
        c.lineDashOffset = -t * 6;
        c.lineWidth = 2.4;
        c.strokeStyle = al(m.h > 0.6 ? "#cfe0ff" : "#ffe08a", 0.9 * ga);
        rond(c, m.x, m.y - 4, 44);
        c.stroke();
        c.setLineDash([]);
      }
    }
    fx.dessin(c);
  };
  const montre = (k) => {
    const m = M[i] && M[i].mo && M[i].e < (h > 0.7 ? 0.94 : 0.7) ? M[i] : M[Math.min(i + 1, M.length - 1)],
      l = lune(),
      u = doux((k - 0.2) / 0.5),
      e = but ? cl((m.h - hv) * 285, -5, 5) : 0;
    return but
      ? { x: but.x + (hv - but.h) * 285 + e, y: l.y + 8, p: k > 0.14 && k < 0.84 ? 1 : 0 }
      : { x: l.x + (m.h - h) * 285 * u, y: l.y + 6, p: k > 0.14 && k < 0.84 ? 1 : 0 };
  };
  /* on guide les deux premiers coups, puis plus rien ; la main ne revient que si on est vraiment perdu */
  g.indice = (k) => (i >= 1 && perdu < 13 ? null : montre(k));
  g.secret = montre;
  return g;
};

/* Le tourbillon : tourner avec le doigt pour faire remonter l'étoile du sable */
JEUX.tourbillon = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    X = 200,
    Y = H * 0.47,
    fx = FX(),
    O = Array.from({ length: 22 }, (_, i) => ({ r: 56 + rnd(i) * 118, a: rnd(i + 3) * TAU, k: i % 4, s: 0.7 + rnd(i + 6) * 0.5, rot: rnd(i) * 6 }));
  let w = 0.12,
    ang0 = null,
    dw = 0,
    rot = 0,
    pro = 0,
    cran = 0;
  /* visse : l'étoile est vissée dans le sable. Un tiers dans un sens, un tiers dans l'autre, puis encore dans le premier */
  const NV = o.visse ? 3 : 0,
    tour = () => Math.min(NV - 1, Math.floor(pro * NV + 1e-6)),
    sens = () => (NV && tour() % 2 ? -1 : 1);
  let clac = 0;
  /* encre : des nuages d'encre tournent au-dessus de l'étoile. Plus on tourne, plus ils s'écartent, jusqu'à sortir du tourbillon */
  const EN = o.encre ? Array.from({ length: 8 }, (_, i) => ({ i, a: i * 2.4, r0: 8 + i * 9, r: 8 + i * 9, l: 1, parti: 0, k: 0.62 + 0.075 * i })) : [];
  const g = { z: { x: 200, y: H * 0.8, s: 1.45, f: "n", r: 0 }, star: { x: X, y: Y, r: 5, vie: 0.25 }, gagne: false };
  let za = PI / 2;
  g.av = () => cran;
  g.bas = (d) => {
    ang0 = Math.atan2(d.y - Y, d.x - X);
    w += Math.sign(w || 1) * 0.12;
  };
  g.haut = () => {
    ang0 = null;
  };
  g.bouge = (d) => {
    const a = Math.atan2(d.y - Y, d.x - X);
    if (ang0 === null) {
      ang0 = a;
      return;
    }
    const e = ang(a - ang0);
    ang0 = a;
    const v = cl(e / Math.max(0.006, d.dt || 0.016), -9, 9);
    w = lerp(w, v, 0.09);
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    if (g.gagne) w = vers(w, 0.5 * Math.sign(w), 1.2, dt);
    else w *= Math.exp(-dt * 0.32);
    rot += w * dt;
    if (!g.gagne) {
      const t0 = tour(),
        bon = !NV || w * sens() > 0;
      if (EN.length) {
        for (const e of EN) {
          if (e.parti) continue;
          const f = cl(Math.abs(w) - 1, -0.7, 3.6);
          e.r = Math.max(e.r0, e.r + f * (f < 0 ? 9 : 10.5) * e.k * dt);
          if (e.r < 186) continue;
          e.parti = 1;
          Son.ploc();
          Son.note(EN.filter((x) => x.parti).length % 9, 0.1, 1.1);
          fx.pop(X + Math.cos(e.a) * 178, Y + Math.sin(e.a) * 178, 7, 90, 4);
          if (EN.filter((x) => x.parti).length === 4) reagit(g, "ok", 0.9);
        }
        const fait = EN.reduce((s, e) => s + (e.parti ? 1 : 0.8 * cl((e.r - e.r0) / (186 - e.r0))), 0) / EN.length;
        pro = fait >= 1 ? cl(pro + dt / 0.8) : Math.min(0.97, vers(pro, fait, 6, dt));
      } else if (bon) pro = cl(pro + (Math.max(0, Math.abs(w) - 0.6) * dt) / (NV ? 44 : 62));
      const k = Math.floor(pro * (NV || 7) + 1e-6);
      if (k > cran) {
        cran = k;
        Son.note(NV ? k * 2 : k, 0.12);
        fx.pop(X, Y, NV ? 12 : 6, NV ? 130 : 80, 4);
        if (NV && tour() !== t0) {
          /* un cran a cédé : l'eau ralentit, et repart dans l'autre sens */
          pro = k / NV;
          w *= 0.2;
          clac = 1;
          reagit(g, "oh", 0.9);
        }
      }
      clac = Math.max(0, clac - dt * 1.4);
      if (NV) w = vers(w, cl(w, -7, 7), 6, dt);
    }
    for (const e of EN) {
      e.a += (w * 78 * dt) / (e.r + 34);
      if (e.parti) {
        e.r += 90 * dt;
        e.l = Math.max(0, e.l - dt * 1.1);
      }
    }
    for (const q of O) {
      q.a += (w * 84 * dt) / (q.r + 26);
      q.rot += w * dt * 0.8;
      q.r2 = q.r * (1 - 0.3 * cl(Math.abs(w) / 6));
    }
    za += (w * 84 * dt) / 190;
    const zr = lerp(H * 0.8 - Y, 150, cl(Math.abs(w) / 2.4));
    g.z.x = vers(g.z.x, X + Math.cos(za) * Math.min(zr, 158), 5, dt);
    g.z.y = vers(g.z.y, Y + Math.sin(za) * zr, 5, dt);
    g.z.r = cl(w * 0.1, -0.5, 0.5);
    g.z.f = Math.abs(w) > 3 || g.gagne ? "ok" : "n";
    g.star.r = 5 + doux(pro) * 13;
    g.star.vie = 0.25 + pro * 0.75;
    g.star.x = X + Math.cos(rot * 1.3) * (1 - pro) * 9;
    g.star.y = Y + Math.sin(rot * 1.3) * (1 - pro) * 9;
    if (pro >= 1 && !g.gagne) {
      g.gagne = true;
      g.long = 1.5;
    }
  };
  g.dessin = (c, t) => {
    const f = cl(Math.abs(w) / 5),
      s = Math.sign(w) || 1;
    for (let i = 6; i > 0; i--) {
      rond(c, X, Y, 26 * i + 14);
      c.fillStyle = al(mix(p.b, "#050a24", 0.4), 0.09 + f * 0.05);
      c.fill();
    }
    c.lineCap = "round";
    for (let b = 0; b < 5; b++) {
      c.beginPath();
      for (let i = 0; i <= 34; i++) {
        const q = i / 34,
          r = 20 + q * 150,
          a = rot * 1.4 + (b / 5) * TAU - s * q * (1.6 + f * 1.9);
        c[i ? "lineTo" : "moveTo"](X + Math.cos(a) * r, Y + Math.sin(a) * r);
      }
      c.lineWidth = 3 + f * 4;
      c.strokeStyle = al(vif(b % 2 ? "#d8f3ff" : p.a), 0.2 + f * 0.5);
      c.stroke();
    }
    halo(c, X, Y, 96, "#ffe9a6", 0.3 + pro * 0.6);
    for (const q of O) {
      const r = q.r2 ?? q.r,
        x = X + Math.cos(q.a) * r,
        y = Y + Math.sin(q.a) * r;
      if (q.k === 0) coquille(c, x, y, 9 * q.s, "#f7c6a8", q.rot);
      else if (q.k === 1) etoileMer(c, x, y, 8 * q.s, p.a, q.rot);
      else if (q.k === 2) perle(c, x, y, 4.4 * q.s);
      else {
        ell(c, x, y, 6 * q.s, 4 * q.s, q.rot);
        P(c, mix(p.r, p.a2, 0.45), y - 4, y + 4);
      }
    }
    for (const e of EN)
      if (e.l > 0.01) {
        const x = X + Math.cos(e.a) * e.r,
          y = Y + Math.sin(e.a) * e.r;
        tache(c, x, y, 74 + 5 * (e.i % 3), 0.86 * e.l);
        tache(c, x - Math.cos(e.a + s * 0.9) * 40 * f, y - Math.sin(e.a + s * 0.9) * 40 * f, 50, 0.6 * e.l);
      }
    c.lineWidth = 5;
    c.strokeStyle = "rgba(255,255,255,.16)";
    if (NV) {
      /* trois arcs, un par sens ; et des flèches douces qui tournent du bon côté */
      const s1 = sens(),
        bon = w * s1 > 1.2;
      c.lineCap = "round";
      for (let k = 0; k < NV; k++) {
        const a0 = -PI / 2 + (k * TAU) / NV + 0.07,
          a1 = a0 + TAU / NV - 0.14,
          u = cl(pro * NV - k),
          inv = k % 2;
        c.strokeStyle = "rgba(255,255,255,.18)";
        c.beginPath();
        c.arc(X, Y, 184, a0, a1);
        c.stroke();
        if (u < 0.02) continue;
        c.strokeStyle = vif("#ffe08a");
        c.beginPath();
        if (inv) c.arc(X, Y, 184, lerp(a1, a0, u), a1);
        else c.arc(X, Y, 184, a0, lerp(a0, a1, u));
        c.stroke();
      }
      if (!g.gagne)
        for (let i = 0; i < 3; i++) {
          const a = s1 * (t * (CALME ? 0.5 : 1.5) + (i * TAU) / 3),
            r = 132;
          c.save();
          c.globalAlpha *= (bon ? 0.35 : 0.95) * (1 - clac * 0.8);
          c.lineWidth = 6;
          c.strokeStyle = "#fff4d8";
          c.beginPath();
          if (s1 > 0) c.arc(X, Y, r, a - 0.7, a);
          else c.arc(X, Y, r, a, a + 0.7);
          c.stroke();
          c.translate(X + Math.cos(a) * r, Y + Math.sin(a) * r);
          c.rotate(a + (s1 > 0 ? PI / 2 : -PI / 2));
          c.beginPath();
          c.moveTo(-9, -9);
          c.lineTo(3, 0);
          c.lineTo(-9, 9);
          c.stroke();
          c.restore();
        }
    } else {
      rond(c, X, Y, 184);
      c.stroke();
      c.strokeStyle = vif("#ffe08a");
      c.beginPath();
      c.arc(X, Y, 184, -PI / 2, -PI / 2 + TAU * pro);
      if (pro > 0.01) c.stroke();
    }
    fx.dessin(c);
  };
  g.bul = 32;
  const nb = NAIT();
  g.avant = (c, t) => {
    const k = nb(t);
    bulle(c, g.z.x, g.z.y, 32 * (0.6 + 0.4 * k), k);
  };
  let ha = 0;
  g.indice = (k) => {
    ha = -PI / 2 + sens() * k * TAU * 1.5;
    return { x: X + Math.cos(ha) * 104, y: Y + Math.sin(ha) * 104, p: k > 0.06 && k < 0.94 ? 1 : 0 };
  };
  return g;
};

/* La balançoire à deux : Zeni à gauche, le crabe à droite, un pouce pour chacun. Quand ils montent tous les deux, l'étoile est entre eux */
JEUX.balancoires = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    Y = H * 0.2,
    L = Math.min(170, H * 0.29),
    w2 = 6,
    FIN = 0.47,
    fx = FX();
  /* a = son angle vers l'intérieur, v = sa vitesse ; s = de quel côté est l'intérieur */
  const S = [
      [92, 1],
      [308, -1],
    ].map(([x, s], i) => ({ x, s, i, a: 0, v: i ? -0.3 : 0.35, att: 0 })),
    ici = (e, a, r = L) => ({ x: e.x + e.s * Math.sin(a) * r, y: Y + Math.cos(a) * r });
  const B = [
      [0, 0.2],
      [0, -0.28],
      [0, 0.36],
      [1, 0.2],
      [1, -0.28],
      [1, 0.36],
    ].map(([i, a]) => ({ i, a, l: 0, ok: 0 })),
    reste = (i) => B.filter((b) => b.i === i && !b.ok).length;
  const g = { z: { ...ici(S[0], 0), s: 1.4, f: "n", r: 0 }, star: { x: 200, y: Y + Math.cos(FIN) * L - 16, r: 17, vie: 0.35 }, gagne: false };
  let choc = 0;
  g.fixe = (k) => {
    k.lineCap = "round";
    for (const m of [0, 1]) {
      k.strokeStyle = m ? filet(p.a2) : mix(teinter(p.a2), NUIT, 0.5);
      k.lineWidth = m ? 3 : 22;
      k.beginPath();
      k.moveTo(V.L - 10, Y + 22 - m * 5);
      k.quadraticCurveTo(200, Y - 34 - m * 5, V.R + 10, Y + 18 - m * 5);
      k.stroke();
    }
  };
  g.av = () => B.filter((b) => b.ok).length;
  g.bas = (d) => {
    if (g.gagne) return;
    const e = S[d.x < 200 ? 0 : 1],
      q = passe(e),
      f = e.att > 0 ? 0.3 : 1;
    e.v += (e.v >= 0 ? 1 : -1) * (0.13 + 0.3 * q) * f;
    e.att = 0.28;
    const z = ici(e, e.a);
    fx.pop(z.x - e.s * Math.sign(e.v) * 24, z.y + 8, 5, 50, 4);
    Son.note((q > 0.6 ? 2 : 0) + e.i * 2, 0.05 + q * 0.04, 0.5);
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    choc = Math.max(0, choc - dt);
    for (const b of B) b.l = vers(b.l, b.ok, 5, dt);
    for (const e of S) {
      e.att -= dt;
      if (g.gagne) {
        e.a = vers(e.a, 0, 0.7, dt);
        continue;
      }
      const n = Math.max(1, Math.ceil(dt / 0.008));
      for (let i = 0; i < n; i++) {
        e.v += (-w2 * Math.sin(e.a) * dt) / n;
        e.v *= 1 - (0.05 * dt) / n;
        e.a += (e.v * dt) / n;
      }
      if (Math.abs(e.a) > 0.62) {
        e.a = Math.sign(e.a) * 0.62;
        e.v *= 0.5;
      }
      if (Math.abs(e.a) < 0.05 && Math.abs(e.v) < 0.26) e.v = 0.26 * (Math.sign(e.v) || 1);
      for (const b of B)
        if (b.i === e.i && !b.ok && (b.a > 0 ? e.a > b.a - 0.03 : e.a < b.a + 0.03)) {
          b.ok = 1;
          Son.note(1 + g.av(), 0.12);
          if (!e.i) reagit(g, "ok", 0.6);
        }
    }
    /* s'ils se rencontrent au milieu, ils rebondissent l'un sur l'autre */
    if (!g.gagne && S[0].a + S[1].a > 1.02) {
      for (const e of S) {
        if (e.v > 0) e.v *= -0.7;
        e.a = Math.min(e.a, 0.51);
      }
      if (choc <= 0) {
        choc = 0.6;
        Son.ploc();
        fx.pop(200, ici(S[0], 0.5).y, 8, 80, 5);
        reagit(g, "oh", 0.5);
      }
    }
    const n = g.av();
    g.star.vie = vers(g.star.vie, 0.35 + (n / 6) * 0.65, 2, dt);
    if (!g.gagne) {
      Object.assign(g.z, ici(S[0], S[0].a));
      g.z.r = -S[0].a;
      g.z.f = Math.abs(S[0].v) > 1.1 ? "ok" : "n";
      if (n === 6 && S[0].a > FIN - 0.07) {
        g.gagne = true;
        g.z.f = "ok";
        Son.note(7, 0.12);
      }
    }
  };
  g.dessin = (c, t) => {
    for (const b of B) {
      const e = S[b.i],
        q = ici(e, b.a, L + 46),
        h = q.y - Y + 6;
      c.strokeStyle = teinter(p.v);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(q.x, Y - 6 + Math.abs(q.x - 200) * 0.05);
      c.quadraticCurveTo(q.x + 4, Y + h * 0.4, q.x, q.y - 14);
      c.stroke();
      halo(c, q.x, q.y, 48, p.a, b.l);
      c.beginPath();
      c.moveTo(q.x - 13, q.y + 8);
      c.bezierCurveTo(q.x - 13, q.y - 18, q.x + 13, q.y - 18, q.x + 13, q.y + 8);
      for (let i = 3; i > 0; i--) c.quadraticCurveTo(q.x - 13 + i * 8.7 - 4.3, q.y + 13, q.x - 13 + (i - 1) * 8.7, q.y + 8);
      c.closePath();
      P(c, mix(mix(p.a, p.b, 0.5), p.a, b.l), q.y - 12, q.y + 10);
      rond(c, q.x, q.y + 12, 3.2);
      c.fillStyle = mix("#8fa6b0", "#fff2b0", b.l);
      c.fill();
    }
    for (const e of S) {
      const s = ici(e, e.a),
        r = -e.s * e.a,
        ux = Math.cos(r),
        uy = Math.sin(r);
      c.strokeStyle = teinter(clair(p.v, 0.25));
      c.lineWidth = 3.6;
      c.lineCap = "round";
      for (const k of [-1, 1]) {
        c.beginPath();
        c.moveTo(e.x + k * 13, Y - 6);
        c.lineTo(s.x + ux * k * 28 - uy * 21, s.y + uy * k * 28 + ux * 21);
        c.stroke();
      }
      c.save();
      c.translate(s.x, s.y);
      c.rotate(r);
      c.beginPath();
      c.moveTo(-32, 20);
      c.quadraticCurveTo(0, 39, 32, 20);
      c.quadraticCurveTo(0, 27, -32, 20);
      P(c, "#f7c6a8", 19, 36);
      if (e.i) {
        c.translate(0, 8);
        c.scale(1.12, 1.12);
        BETES.crabe(c, 1, t);
      }
      c.restore();
    }
    fx.dessin(c);
  };
  /* où il en est de son va-et-vient : 1 quand il passe en bas, 0 au bout de sa course, même quand il bouge à peine */
  const passe = (e) => Math.cos(Math.atan2(e.a * Math.sqrt(w2), e.v)) ** 2;
  /* celui qui a encore des clochettes éteintes ; la main touche quand il passe en bas */
  g.indice = () => {
    const e = S[reste(0) >= reste(1) ? 0 : 1],
      s = ici(e, e.a);
    return { x: cl(s.x - e.s * Math.sign(e.v || 1) * 28, e.i ? 214 : 20, e.i ? 380 : 186), y: s.y + 20, p: passe(e) > 0.8 ? 1 : 0 };
  };
  return g;
};
