/* Aventure, les gardiens après la Hâte. Chacun s'apaise comme dans sa page du conte, en plusieurs moments, avec des gestes appris
   plus tôt dans l'aventure. On ne perd jamais : un geste raté ne fait que ralentir. La base (Garde) sert à tous ; chaque gardien
   y met son dessin, sa façon de monter et ses moments. */
/* ---------- le visage, commun à tous ----------
   m.o paupières (0 fermées, 1 ouvertes), m.px m.py regard, m.div yeux qui partent chacun de leur côté, m.s sourcils (+ triste, - fâché),
   m.b bouche (-1 triste, 1 sourire), m.bo bouche ouverte, m.rire yeux en croissant, m.j joues */
function visage(c, R, m) {
  if (RACC && RACC.note && visage.m) RACC.vm = { ...visage.m };
  if (RACC && !RACC.note) m = RACC.vm ? mele({ o: 1, ...m, ...RACC.vm }, { o: 1, ...m }, RACC.u) : m;
  else if (visage.m) m = { ...m, ...visage.m }; /* pendant une scène sans mots, c'est elle qui décide de son expression */
  const e = R * (m.e || 0.36),
    y = R * (m.y ?? -0.1),
    r = R * (m.r || 0.2),
    N = "#1c1748",
    w = R * (m.w || 0.2),
    my = R * (m.my ?? 0.34);
  c.lineCap = c.lineJoin = "round";
  for (const s of [-1, 1]) {
    if (m.rire > 0.5) {
      c.beginPath();
      c.arc(s * e, y + r * 0.42, r * 0.82, PI * 1.14, PI * 1.86);
      c.lineWidth = R * 0.072;
      c.strokeStyle = N;
      c.stroke();
    } else {
      const o = cl((m.o ?? 1) * (1 - 1.9 * (m.rire || 0)), 0.04, 1),
        hl = r * ((1 - o) * 2.3 - 1.2),
        an = s * 0.24 * (m.s || 0),
        lid = o < 0.97;
      c.save();
      if (lid) {
        c.translate(s * e, y);
        c.rotate(an);
        c.beginPath();
        c.rect(-r * 2, hl, r * 4, r * 5);
        c.rotate(-an);
        c.translate(-s * e, -y);
        c.clip();
      }
      ell(c, s * e, y, r, r * 1.14);
      c.fillStyle = "#fffdf6";
      c.fill();
      c.clip();
      const px = s * e + ((m.px || 0) + s * (m.div || 0)) * r * 0.46,
        py = y + (m.py || 0) * r * 0.5,
        u = r * (m.pu || 0.54);
      rond(c, px, py, u);
      c.fillStyle = N;
      c.fill();
      rond(c, px + u * 0.32, py - u * 0.36, u * 0.32);
      c.fillStyle = "#fff";
      c.fill();
      c.restore();
      if (lid) {
        const w2 = r * Math.sqrt(Math.max(0.05, 1 - (hl / (r * 1.14)) ** 2)) * 1.04;
        c.save();
        c.translate(s * e, y);
        c.rotate(an);
        c.lineWidth = R * 0.055;
        c.strokeStyle = N;
        c.beginPath();
        c.moveTo(-w2, hl);
        c.quadraticCurveTo(0, hl - r * 0.07, w2, hl);
        c.stroke();
        c.restore();
      }
    }
    const a = cl(Math.abs(m.s || 0) * 3) * (m.rire > 0.5 ? 0.4 : 1);
    if (a > 0.03) {
      c.save();
      c.globalAlpha *= a;
      c.beginPath();
      c.moveTo(s * (e + r * 1.05), y - r * 1.62 + (m.s || 0) * r * 0.42);
      c.lineTo(s * (e - r * 0.82), y - r * 1.62 - (m.s || 0) * r * 0.42);
      c.lineWidth = R * 0.075;
      c.strokeStyle = N;
      c.stroke();
      c.restore();
    }
    if (m.j > 0.02) {
      ell(c, s * (e + r * 1.25), y + r * 1.35, r * 0.62, r * 0.4);
      c.fillStyle = `rgba(255,125,150,${0.55 * cl(m.j)})`;
      c.fill();
    }
  }
  if (m.bo > 0.06) {
    const h = R * 0.24 * m.bo;
    ell(c, 0, my, w * (0.75 + 0.25 * m.bo), h);
    c.fillStyle = "#3a0f3e";
    c.fill();
    c.save();
    ell(c, 0, my, w * (0.75 + 0.25 * m.bo), h);
    c.clip();
    ell(c, 0, my + h * 0.85, w * 0.7, h * 0.6);
    c.fillStyle = "#ff7f95";
    c.fill();
    c.restore();
  } else {
    const b = m.b || 0;
    c.beginPath();
    c.moveTo(-w, my - b * w * 0.3);
    if (m.vague > 0.3) {
      c.quadraticCurveTo(-w * 0.5, my - w * 0.55, 0, my);
      c.quadraticCurveTo(w * 0.5, my + w * 0.55, w, my);
    } else c.quadraticCurveTo(0, my + b * w * 1.15, w, my - b * w * 0.3);
    c.lineWidth = R * 0.066;
    c.strokeStyle = N;
    c.stroke();
  }
}

/* une petite lumière : le cœur blanc, la couleur, et un bord qui se perd dans l'eau */
function lueur(c, x, y, r, col, a = 1) {
  if (a > 0.02) halo(c, x, y, r * 3.7, col, 0.8 * a);
  const f = c.createRadialGradient(x - r * 0.22, y - r * 0.26, r * 0.08, x, y, r);
  f.addColorStop(0, mix(col, "#fffef2", 0.3 + 0.65 * a));
  f.addColorStop(0.5, mix(col, "#ffffff", 0.12 + 0.3 * a));
  f.addColorStop(0.86, al(col, 1));
  f.addColorStop(1, al(col, 0));
  rond(c, x, y, r);
  c.fillStyle = f;
  c.fill();
}
/* ---------- la base : quatre moments ou plus, un souffle entre chacun, puis la leçon ----------
   La montée : chaque moment est plus fort que celui d'avant (D.forts), il grandit à mesure qu'on avance, puis retombe d'un coup à
   chaque réussite. Le gardien se défend (A.sur) au début du suivant. Au dernier moment, tout se vide. D.monte dessine sa façon à lui
   de monter, D.cam fait bouger la caméra comme son émotion. */
function Garde(V, o, fab) {
  const H = V.H,
    q = cl(H / 780, 0.74, 1),
    fx = FX(),
    M = Montee(200, H * 0.48, 0.09),
    g = {
      z: { x: 200, y: H * 0.82, s: 1.45 * q, f: "n", r: 0 },
      star: { x: 200, y: H * 0.12, r: 16 * q, vie: 0.35 },
      gagne: false,
      calme: 0,
      motY: "max(68px, 8%)" /* sous le bouton pause, même sur un petit téléphone */,
      long: 3.6,
      presence: 1,
      monte: 0,
    };
  const A = { V, H, q, fx, g, o, M, t: 0, ph: 0, tp: 0, rep: 0, ri: 0, sur: 0, v: [], pr: 0, dg: null, fin: 0, T: 0, zx: 200, zy: H * 0.82, zf: "n" },
    D = (A.D = fab(A)),
    P = D.P,
    N = P.length,
    FO = D.forts;
  let s1 = null,
    dit = 0;
  for (let n = 0; n < N; n++) A.v.push(0);
  g.A = A;
  A.N = N;
  /* un sursaut : le gardien se défend, en plein moment ou au début du suivant */
  A.sursaute = (d = 1.1) => {
    A.sur = d;
    Son.note(0, 0.1, 0.9);
    reagit(g, "oups", d);
  };
  if (D.ton) g.ton = D.ton;
  if (D.fixe) g.fixe = D.fixe;
  if (D.scene) g.scene = (c, t, p) => D.scene(c, CALME ? 0.6 : t, p);
  g.av = () => A.ph + ":" + Math.floor(A.pr * 8) + (A.rep ? "r" : "");
  g.presse = () => !A.rep && !g.gagne && P[A.ph].presse && P[A.ph].presse();
  g.demo = () => !A.rep && !g.gagne && P[A.ph].demo && P[A.ph].demo();
  Object.defineProperty(g, "tenue", { get: () => (!A.rep && !g.gagne && P[A.ph].tenue) || null });
  const ok = () => !A.rep && !g.gagne;
  g.bas = (d) => {
    A.dg = d;
    if (ok() && P[A.ph].bas) P[A.ph].bas(d);
  };
  g.bouge = (d) => {
    const a = A.dg;
    A.dg = d;
    if (!a) return g.bas(d);
    if (ok() && P[A.ph].bouge) P[A.ph].bouge(d, a, Math.max(0.006, d.dt || 0.016));
  };
  g.haut = () => {
    const a = A.dg;
    A.dg = null;
    if (a && ok() && P[A.ph].haut) P[A.ph].haut(a);
  };
  if (P.some((p) => p.doigts)) {
    g.multi = 1;
    g.doigts = (L) => {
      A.L = L;
    };
  }
  g.maj = (dt, t) => {
    A.t = t;
    A.T += dt;
    fx.maj(dt);
    A.sur = Math.max(0, A.sur - dt);
    A.ri = vers(A.ri, g.gagne ? 1 : 0, 7, dt);
    if (g.ici) A.ti = (A.ti || 0) + dt;
    if (!dit && A.ti > 2.3 && D.dit) {
      dit = 1;
      g.mot = D.dit;
    }
    if (A.rep > 0) {
      A.rep -= dt;
      if (A.rep <= 0) {
        A.rep = 0;
        A.pr = 0;
        A.tp = 0;
        if (A.ph >= N - 1) {
          g.gagne = true;
          A.fin = 0.001;
          if (D.lecon) {
            g.mot = D.lecon;
            g.lu = 1; /* on ne part pas avant qu'elle soit lue (vues.js) */
          }
        } else {
          A.ph++;
          if (FO[A.ph] > FO[A.ph - 1]) A.sursaute(1.2);
          if (P[A.ph].debut) P[A.ph].debut();
          if (A.dg && P[A.ph].bas) P[A.ph].bas(A.dg);
        }
      }
    } else if (!g.gagne) {
      A.tp += dt;
      A.pr = cl(P[A.ph].maj(dt, t) || 0);
      if (A.pr >= 1) {
        A.rep = P[A.ph].pause || 1.5;
        Son.note(3 + A.ph * 2, 0.13, 1.7);
        reagit(g, "ok", 1.3);
        if (P[A.ph].fini) P[A.ph].fini();
      }
    } else A.fin += dt;
    for (let n = 0; n < N; n++) A.v[n] = vers(A.v[n], n === A.ph && ok() ? 1 : 0, 5.5, dt);
    /* en entrant dans le niveau, il attend ; la montée ne commence qu'une fois arrivé */
    const f =
      !g.ici || g.gagne
        ? 0
        : A.sur > 0
          ? Math.max(0.5, FO[A.ph] * 0.95)
          : A.rep
            ? 0.1
            : A.ph === N - 1
              ? FO[N - 1] * (1 - A.pr)
              : FO[A.ph] * (0.6 + 0.4 * A.pr);
    M.maj(dt, f, g, t);
    if (g.cam && D.cam) D.cam(g.cam, t, M.v);
    g.phase = A.ph + ":" + (A.rep ? 9 : Math.floor(A.pr * 3));
    g.lent = P[A.ph].lent || 1;
    g.calme = vers(g.calme, g.gagne ? 1 : cl((A.ph + (A.rep ? 1 : A.pr)) / N - (A.ph < N - 1 ? 0.24 * M.v : 0)), 1.9, dt);
    g.star.vie = 0.3 + 0.7 * g.calme;
    const z = g.z;
    A.bx = vers(A.bx ?? A.zx, A.zx, 13, dt); /* deux douceurs l'une dans l'autre : il part sans à-coup, même appelé de loin */
    A.by = vers(A.by ?? A.zy, A.zy, 13, dt);
    z.x = vers(z.x, A.bx, 4.2, dt);
    z.y = vers(z.y, A.by + Math.sin(t * 1.6) * 3, 6.5, dt);
    z.f = g.gagne ? "ok" : A.zf;
    if (!A.zr) z.r = vers(z.r, CALME || A.dg ? 0 : Math.sin(t * 26) * 0.05 * M.v * M.v, 14, dt);
    if (D.maj) D.maj(dt, t);
    /* à la fin, l'étoile revient près de lui */
    if (g.gagne && !D.etoile) {
      s1 = s1 || { x: g.star.x, y: g.star.y };
      const u = doux(A.fin / 1.6),
        bx = z.x + (D.fe ? D.fe[0] : 4) * q,
        by = z.y - (D.fe ? D.fe[1] : 92) * q;
      g.star.x = lerp(s1.x, bx, u);
      g.star.y = lerp(s1.y, by, u) - Math.sin(PI * u) * 26;
    }
  };
  g.dessin = (c, t) => {
    if (D.monte && M.v > 0.03) {
      c.save();
      c.globalAlpha *= cl(g.presence);
      D.monte(c, CALME ? 0 : t, M.v);
      c.restore();
    }
    if (D.fond) D.fond(c, t);
    D.corps(c, CALME ? 0.6 : t);
    P.forEach((p, n) => {
      if (p.dessin && (A.v[n] > 0.02 || p.reste)) {
        c.save();
        if (!p.reste) c.globalAlpha *= A.v[n];
        p.dessin(c, t, A.v[n]);
        c.restore();
      }
    });
    if (D.dessus) D.dessus(c, t);
    fx.dessin(c);
  };
  g.avant = (c, t) => {
    P.forEach((p, n) => {
      if (p.avant && (A.v[n] > 0.02 || p.reste)) {
        c.save();
        if (!p.reste) c.globalAlpha *= A.v[n];
        p.avant(c, t, A.v[n]);
        c.restore();
      }
    });
    if (D.avant) D.avant(c, t);
  };
  g.glisse = g.avant;
  g.indice = (k) => (ok() && P[A.ph].indice ? P[A.ph].indice(k) : null);
  /* deux mains, seulement pour les moments qui se jouent à deux doigts */
  if (P.some((p) => p.indices)) g.indices = (k) => (ok() && P[A.ph].indices ? P[A.ph].indices(k) : null);
  return g;
}
/* aller et revenir du doigt, pour montrer un geste qui glisse */
const GLI = (k, a, b, c, d) => {
  const u = doux((k - 0.18) / 0.5);
  return { x: lerp(a, c, u), y: lerp(b, d, u), p: k > 0.12 && k < 0.8 ? 1 : 0 };
};

/* ==================== Chapitre 2 : le Doute ====================
   Un nuage qui se dédouble et regarde partout à la fois. Brasser sa brume, éclairer les fausses étoiles, puis laisser monter la lumière :
   la vraie était juste en dessous de Zeni depuis le début. */
const LOBES = [
  [-0.66, 0.2, 0.46],
  [0.64, 0.22, 0.45],
  [-0.36, -0.3, 0.52],
  [0.32, -0.34, 0.56],
  [0, 0.16, 0.74],
  [-0.2, 0.46, 0.42],
  [0.28, 0.48, 0.4],
];
const nuage = (c, x, y, r, col, a, k = 0) => {
  if (!doucF()) {
    c.save();
    c.globalAlpha *= a;
    c.translate(x, y);
    c.scale(r, r);
    c.beginPath();
    for (const [m, n, z] of LOBES) {
      c.moveTo(m + z, n);
      c.arc(m, n, z, 0, TAU);
    }
    c.scale(1 / r, 1 / r);
    P(c, col, -r * 0.9, r, { nr: 1, o: 3 });
    return c.restore();
  }
  k = Math.round(k * 8) / 8;
  const e = teinter(col),
    vi = teinter(mix("#3d3f7e", "#7f86c8", k)),
    T7 = (c, d) => {
      c.beginPath();
      for (const [m, n, z] of LOBES) {
        c.moveTo(m + z + d, n);
        c.arc(m, n, z + d, 0, TAU);
      }
    };
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.scale(r, r);
  peau(
    c,
    "nuage" + k,
    col,
    [-1.24, -1, 2.48, 2.02],
    (c) => {
      for (let i = 9; i > 0; i--) {
        T7(c, i * 0.009);
        c.fillStyle = al(e, 0.05);
        c.fill();
      }
      T7(c, 0);
      let g = c.createLinearGradient(0, -0.9, 0, 0.9);
      g.addColorStop(0, clair(e, 0.1));
      g.addColorStop(0.45, e);
      g.addColorStop(1, mix(e, vi, 0.5));
      c.fillStyle = g;
      c.fill();
      c.save();
      c.clip();
      /* les creux entre les bosses, puis la lumière sur chacune : rien n'a de bord */
      for (const [m, n, z, f] of [
        [-0.02, -0.74, 0.2, 0.2],
        [-0.76, -0.2, 0.2, 0.22],
        [0.8, -0.2, 0.2, 0.22],
        [-0.5, 0.6, 0.26, 0.4],
        [0.56, 0.62, 0.26, 0.4],
        [0.04, 0.86, 0.5, 0.36],
        [-0.95, 0.5, 0.3, 0.26],
        [0.95, 0.52, 0.3, 0.26],
      ])
        halo(c, m, n, z * 1.5, vi, f);
      for (const [m, n, z, f] of [
        [-0.42, -0.5, 0.42, 0.62],
        [0.32, -0.6, 0.48, 0.7],
        [-0.78, 0.06, 0.36, 0.5],
        [0.74, 0.06, 0.36, 0.5],
        [-0.24, 0.5, 0.36, 0.26],
        [0.32, 0.52, 0.34, 0.26],
      ])
        halo(c, m, n, z, clair(e, 0.75), f * lerp(0.62, 1, k));
      /* le milieu, où est son visage : une lumière douce à l'intérieur */
      halo(c, 0, 0.06, 0.9, clair(e, 0.3), 0.36);
      halo(c, 0, 0.34, 0.8, "#fff0c4", 0.42 * k);
      /* des traînées de brume */
      for (const [m, n, w, h, z] of [
        [-0.5, 0.44, 0.75, 0.2, 0.3],
        [0.5, 0.52, 0.72, 0.19, 0.28],
        [0.1, 0.74, 0.7, 0.15, 0.26],
      ]) {
        c.save();
        c.translate(m, n);
        c.scale(1, h / w);
        halo(c, 0, 0, w, clair(e, 0.8), z);
        c.restore();
      }
      c.globalAlpha *= 0.12;
      c.drawImage(moire(), -1.3, -1.1, 2.6, 2.2);
      c.restore();
    },
    0.04,
  );
  c.restore();
};
const point = (c, x, y, r, a, w) => {
  c.save();
  c.globalAlpha *= a;
  c.lineCap = "round";
  c.lineWidth = w;
  c.strokeStyle = "#f3f1ff";
  c.beginPath();
  c.arc(x, y, r, PI * 1.02, PI * 2.32);
  c.quadraticCurveTo(x + r * 0.1, y + r * 1.05, x, y + r * 1.75);
  c.stroke();
  rond(c, x, y + r * 2.75, w * 0.62);
  c.fillStyle = "#f3f1ff";
  c.fill();
  c.restore();
};
/* le Doute : lui, ou une copie (f = 1, on ne voit jamais ses yeux se fixer). o : R, k son calme de 0 à 1, al sa transparence,
   px py son regard, sur un sursaut, ri il rit */
function gardienDoute(c, x, y, o, t, f = 0, i = 0) {
  [x, y, o] = raccord(i, [x, y, { ...o }]);
  const r = o.R,
    q = r / 76,
    /* pendant qu'on le cherche, ses copies ont exactement sa couleur : seul le regard le trahit */
    k = f ? lerp(0.1, o.k, o.vers ? cl(o.v) : 0) : o.k,
    h = 1 - k,
    col = mix("#7d83ab", "#e9f2ff", Math.round(k * 20) / 20),
    d = h * r * (0.24 + 0.12 * Math.sin(t * 1.7 + i)),
    rg = Math.sin(t * 0.8 + i * 2) * 0.5 * h,
    /* o.vers = où est Zeni : lui seul le regarde, ses copies regardent ailleurs. v = à quel point ça compte */
    v = o.vers ? cl(o.v) : 0,
    zx = v ? o.vers.x - x : 0,
    zy = v ? o.vers.y - y : 1,
    zl = Math.hypot(zx, zy) || 1,
    sens = f ? -1 : 1;
  c.save();
  c.globalAlpha *= o.al ?? 1;
  halo(c, x, y, r * 2.3, "#9aa2d8", 0.5 * h);
  halo(c, x, y, r * 2.3, "#fff2c8", 0.8 * k);
  if (h > 0.03) {
    nuage(c, x - d, y + 3, r * 0.98, mix(col, "#5b6090", 0.3), 0.42 * h + 0.06, k);
    nuage(c, x + d, y - 3, r * 0.98, mix(col, "#aab0d8", 0.3), 0.42 * h + 0.06, k);
  }
  nuage(c, x, y, r, col, 1, k);
  c.save();
  c.translate(x, y);
  visage(c, r, {
    e: 0.34,
    y: -0.08,
    r: 0.2,
    div: lerp(0.95 * h, f ? 0.4 : 0, v),
    px: lerp(rg, (sens * zx) / zl + (f ? 0.3 * Math.sin(t * 1.3 + i * 2) : 0), v),
    py: lerp(0.2 * h * Math.sin(t * 1.1 + i) + (o.bas ? 0.6 * k : 0), (sens * zy) / zl, v),
    o: lerp(0.86 + 0.14 * k, 1, f ? 0 : v),
    s: 0.9 * h,
    b: lerp(-0.35, 1, k),
    vague: h > 0.5 ? 1 : 0,
    bo: 0.7 * cl(o.sur || 0),
    rire: f ? 0 : o.ri || 0,
    j: k,
  });
  c.restore();
  if (h > 0.03) {
    point(c, x + 6 * q + Math.sin(t * 1.4 + i) * 5, y - r * 1.36, 15 * q, h, 7.5 * q);
    if (!f && v < 1)
      for (let n = 0; n < 4; n++) {
        const a = t * 0.35 + n * 1.7,
          l = r * (1.75 + 0.15 * Math.sin(t + n));
        point(c, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.62 - 14, (6 + n) * q, h * 0.5 * (1 - v), 3.4 * q);
      }
  }
  c.restore();
}
JEUX.doute = (V, o = {}) =>
  Garde(V, o, (A) => {
    const { H, q, g, fx } = A,
      X = 200,
      Y = H * 0.33,
      R = 76 * q,
      ZY = H * 0.62,
      SY = 74 * q,
      SE = [0.34, 0.67];
    let but = null,
      u = 0,
      eu = 0,
      vague = 0,
      rot = 0,
      sep = 0,
      dx0 = 0,
      pa = 0;
    const B = [
      [64, 0.45],
      [196, 0.43],
      [336, 0.46],
      [122, 0.55],
      [272, 0.56],
      [60, 0.66],
      [200, 0.655],
      [342, 0.67],
      [128, 0.77],
      [276, 0.775],
    ].map(([x, y], i) => ({ x, y: y * H, x0: x, y0: y * H, l: 1, vx: 0, vy: 0, i, re: 0 }));
    /* les fausses étoiles : trois immobiles, puis trois qui se promènent */
    const FA = [
        [78, 0.5],
        [326, 0.545],
        [92, 0.79],
        [312, 0.76],
        [66, 0.6],
        [330, 0.5],
      ].map(([x, y], i) => ({ x, y: y * H, x0: x, y0: y * H, l: 0, ok: 0, k: i % 3, i, d: 0, n: 0 })),
      TN = Tenue(T("Tiens bon : la lumière monte."), 1.9);
    /* il se dédouble : lui (0), et ses copies qui tournent avec lui, en rond autour de Zeni. p = la place de chacun, tirée au hasard.
       La première fois ils sont quatre ; la deuxième, neuf, plus petits, sur tout l'écran */
    const TOURS = [
        { n: 4, x: 120 * q, y: 124 * q, cy: Math.max(H * 0.41, 298 * q), r: 0.78, d: 92 * q },
        { n: 9, x: 137, y: Math.min(H * 0.275, 236), cy: H * 0.525, r: 0.6, d: 66 * q },
      ],
      DB = Array.from({ length: 9 }, (_, i) => ({ i, l: 0, h: 0, ok: 0, a: i ? 0 : 1, p: i }));
    /* le long de l'ovale, à égale distance les uns des autres */
    for (const tour of TOURS) {
      const L = [0];
      for (let i = 1; i <= 120; i++) {
        const a = (i / 120) * TAU,
          b = ((i - 1) / 120) * TAU;
        L.push(L[i - 1] + Math.hypot((Math.cos(a) - Math.cos(b)) * tour.x, (Math.sin(a) - Math.sin(b)) * tour.y));
      }
      tour.a = (u) => {
        const l = (((u % 1) + 1) % 1) * L[120];
        let i = 0,
          j = 120;
        while (j - i > 1) {
          const m = (i + j) >> 1;
          if (L[m] <= l) i = m;
          else j = m;
        }
        return ((i + (l - L[i]) / (L[j] - L[i])) / 120) * TAU;
      };
    }
    let tr = TOURS[0],
      cible = -1 /* le seul nuage que la lumière touche */,
      vt = 0; /* la vitesse de leur ronde */
    const mele = (tour) => {
        tr = tour;
        cible = -1;
        const L = DB.slice(0, tour.n)
          .map((e) => e.i)
          .sort(() => Math.random() - 0.5);
        for (const e of DB) Object.assign(e, { l: 0, h: 0, ok: e.i < tour.n ? 0 : 1, p: L[e.i] ?? 0 });
      },
      ou = (i) => {
        const a = tr.a(rot / TAU + DB[i].p / tr.n);
        return { x: X + Math.cos(a) * tr.x * sep, y: lerp(Y, tr.cy, sep) + Math.sin(a) * tr.y * sep };
      },
      rayon = () => R * lerp(1, tr.r, sep),
      /* à quel point le doigt est sur ce nuage : dessus, ou juste en dessous, avec Zeni devant */
      pres = (e) => {
        const p = ou(e.i);
        return Math.min(Math.hypot(but.x - p.x, but.y - p.y), Math.hypot(but.x - p.x, but.y - 62 * q - p.y) + 26 * q);
      },
      /* la lumière se pose sur un seul nuage, le plus proche, et y reste tant qu'on ne va pas clairement vers un autre */
      viser = () => {
        if (!but || sep < 0.8) return (cible = -1);
        let m = -1,
          d = tr.d;
        for (const e of DB)
          if (!e.ok) {
            const l = pres(e) - (e.i === cible ? 24 * q : 0);
            if (l < d) {
              d = l;
              m = e.i;
            }
          }
        if (m !== cible) {
          cible = m;
          if (m >= 0) Son.note(2, 0.045, 0.4);
        }
      };
    /* les deux nappes de brume du dernier moment. l = éclairée, f = déchirée */
    const BR = SE.map(() => ({ l: 0, f: 0 }));
    let fois = 0 /* combien de fois on l'a retrouvé */,
      cherche = 0;
    A.zx = 200;
    A.zy = ZY;
    g.z.y = ZY;
    Object.assign(g.star, { x: 200, y: ZY + SY, a: 0.5, r: 12 * q });
    const pousse = (p, dx, dy, dt) => {
      const m = Math.hypot(dx, dy),
        u = Math.min(1, 34 / (m || 1));
      dx *= u;
      dy *= u;
      for (const b of B) {
        const l = Math.hypot(b.x - p.x, b.y - p.y),
          f = cl(1.25 - l / (108 * q));
        if (f <= 0) continue;
        b.vx += (dx / dt) * 0.055 * f;
        b.vy += (dy / dt) * 0.055 * f;
        b.l = Math.max(0, b.l - (Math.hypot(dx, dy) / 470) * f);
      }
    };
    /* la brume se défait en voyageant : hors de l'écran, il n'en reste jamais, même poussée très vite */
    const lacher = (b, dt) => {
      if (b.re) {
        b.re = Math.min(1, b.re + dt / 1.1);
        const e = doux(b.re);
        b.x = lerp(X, b.x0, e);
        b.y = lerp(Y + 20, b.y0, e);
        b.l = cl(b.re * 1.6);
        b.vx = b.vy = 0;
        if (b.re >= 1) b.re = 0;
        return;
      }
      if (vague && !b.vx) b.x += Math.sin(A.t * 0.7 + b.i * 2) * 9 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.l = Math.max(0, b.l - (Math.hypot(b.vx, b.vy) * dt) / 250 - (b.x < -30 || b.x > 430 || b.y > H + 30 || b.y < H * 0.12 ? dt * 2 : 0));
      b.vx *= 1 - 2.2 * dt;
      b.vy *= 1 - 2.2 * dt;
      if (b.l < 0.3) b.l = Math.max(0, b.l - dt * 0.8);
    };
    /* Zeni porte sa lumière sous le doigt, sans se cacher dessous */
    const suit = (y0) => {
        if (but) {
          A.zx = cl(but.x, 34, 366);
          A.zy = cl(but.y - 62 * q, y0, H * 0.8);
        } else A.zy = g.z.y;
      },
      touche = (x, y, r) => Math.min(Math.hypot(g.z.x - x, g.z.y - 8 - y), but ? Math.hypot(g.z.x - x, g.z.y + 54 * q - y) : 1e3) < r;
    const tete = () => lerp(g.star.y - 20, Y - R * 0.9, cl(eu * 1.15));
    return {
      forts: [0.5, 0.74, 1, 0.35],
      ton: ["#4b4a8c", "#161244"],
      dit: T("« Et si tu t’étais trompé de courant ? »"),
      lecon: T("Son étoile brillait toujours, exactement en dessous de lui."),
      etoile: 1,
      voir: (c) => (c ? u : DB),
      /* pour les essais : où éclairer, le vrai (0) ou une copie encore là */
      essai(c) {
        const e = c ? DB.find((e) => e.i && !e.ok) || DB[0] : DB[0],
          p = ou(e.i);
        return DB[0].ok ? null : { x: p.x, y: p.y };
      },
      /* pour sa courte scène d'avant : p dit où il en est, le reste est son dessin habituel */
      scene(c, t, p) {
        const a = [g.calme, sep, rot],
          l = DB.map((e) => e.a);
        g.calme = p.k;
        sep = p.sep;
        rot = 0;
        DB.forEach((e, i) => (e.a = i ? (i === 2 ? p.a : 0) : 1));
        visage.m = p.m;
        dx0 = p.x;
        try {
          this.corps(c, t);
        } finally {
          dx0 = 0;
          visage.m = null;
          [g.calme, sep, rot] = a;
          DB.forEach((e, i) => (e.a = l[i]));
        }
      },
      P: [
        {
          bas(d) {
            pousse(d, 26, 0, 0.1);
            Son.note(1, 0.05, 0.6);
          },
          bouge(d, a, dt) {
            pousse(d, d.x - a.x, d.y - a.y, dt);
          },
          maj() {
            A.zf = "oups";
            const r = B.reduce((s, b) => s + (b.re ? 1 : b.l < 0.12 ? 0 : b.l), 0) / B.length,
              e = cl((1 - r) / 0.88);
            /* il souffle sa brume une deuxième fois */ if (!vague && e >= 1) {
              vague = 1;
              A.sursaute(1.2);
              for (const b of B) b.re = 0.001 + (b.i % 3) * 0.05;
              return 0.5;
            }
            return (vague + e) / 2;
          },
          fini() {
            for (const b of B) b.l = Math.min(b.l, 0.28);
          },
          reste: 1,
          avant(c, t) {
            for (const b of B)
              if (b.l > 0.01) {
                const a = cl(b.l * 1.15),
                  s = Math.sin(t * 0.7 + b.i * 2);
                for (const [m, n, k] of [
                  [-0.34, 0.06, 0.94],
                  [0.36, -0.08, 0.88],
                  [0, 0.12, 1.16],
                ]) {
                  halo(c, b.x + m * 88 * q + s * 6, b.y + n * 80 * q, 92 * q * k * (1.25 - 0.25 * b.l), "#c3c8e2", 0.82 * a);
                }
              }
          },
          indice: (k) => {
            const b = B.reduce((m, e) => (e.l > m.l ? e : m)),
              w = 86;
            return {
              x: cl(b.x, 104, 296) + Math.sin(k * 15) * w * 0.8 * (k > 0.1 ? 1 : 0),
              y: b.y + Math.cos(k * 7.5) * 14,
              p: k > 0.1 && k < 0.88 ? 1 : 0,
            };
          },
        },
        {
          debut() {
            but = null;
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
          maj(dt, t) {
            suit(H * 0.44);
            A.zf = "n";
            let n = 0;
            const deux = FA.slice(0, 3).every((e) => e.ok);
            if (deux && !this.deux) {
              this.deux = 1;
              A.sursaute(1);
            }
            for (const e of FA) {
              if (e.i > 2) {
                if (!deux) continue;
                e.x = e.x0 + Math.sin(t * 0.8 + e.i * 2) * 34 * (e.x0 < 200 ? 1 : -1);
                e.y = e.y0 + Math.cos(t * 0.65 + e.i) * 20;
              }
              e.n = Math.min(1, e.n + dt * 1.6);
              if (!e.ok && e.n > 0.5 && touche(e.x, e.y, 78 * q)) {
                e.l = Math.min(1, e.l + dt / 0.9);
                if (e.l >= 1) {
                  e.ok = 1;
                  fx.pop(e.x, e.y, 8, 70, 4);
                  Son.note(1 + FA.filter((f) => f.ok).length, 0.1);
                  reagit(g, "oh", 0.8);
                }
              } else if (!e.ok) e.l = Math.max(0, e.l - dt * 0.6);
              n += e.ok ? 1 : e.l * 0.6;
            }
            return n / 6;
          },
          fini() {
            but = null;
            A.zx = 200;
            A.zy = ZY;
          },
          reste: 1,
          dessin(c, t, a) {
            for (const e of FA) {
              const s = e.ok ? 0 : a * e.n;
              if (s > 0.02) {
                c.save();
                c.globalAlpha *= s;
                etoile(c, e.x, e.y, 16 * q, t + e.k, 0.9 - e.l * 0.5);
                if (e.l < 0.1) point(c, e.x, e.y - 48 * q, 7 * q, 0.55 + 0.35 * Math.sin(t * 2 + e.k), 3.4 * q);
                if (e.l > 0.02) {
                  c.lineWidth = 4;
                  c.lineCap = "round";
                  c.strokeStyle = "#ffe08a";
                  c.beginPath();
                  c.arc(e.x, e.y, 50 * q, -PI / 2, -PI / 2 + TAU * e.l);
                  c.stroke();
                }
                c.restore();
              }
              if (e.ok && e.d < 4) {
                const k = e.d,
                  a2 = cl(k * 5) * cl(4 - k),
                  x = e.x + (e.x0 > 200 ? 1 : -1) * k * k * 14,
                  y = e.y - k * 9;
                c.save();
                c.globalAlpha *= a2;
                if (e.k === 0) poisson(c, x, y, 1.5 * q, "#ffc76b", PI, t);
                else if (e.k === 1) coquille(c, x, y + 4, 18 * q, "#ffd98a", Math.sin(t * 3) * 0.2);
                else meduse(c, x, y, 17 * q, "#ffe39a", t);
                c.restore();
              }
            }
          },
          indice: (k) => {
            const e = FA.find((f) => !f.ok && f.n > 0.5) || FA[0];
            return GLI(k, g.z.x, g.z.y + 10 * q, e.x, e.y + 20 * q);
          },
        },
        /* le plus fort : il se dédouble pour de bon, deux fois. Éclairer le vrai suffit ; éclairer une copie la défait, et aide à chercher */
        {
          debut() {
            but = null;
            mele(TOURS[0]);
            g.mot = T("Lequel est le vrai ?");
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
            viser();
            if (cible >= 0) {
              /* Zeni se met à côté du nuage, vers le milieu : il éclaire sans rien cacher */
              const p = ou(cible),
                dx = X - p.x,
                dy = tr.cy - p.y,
                l = Math.hypot(dx, dy) || 1,
                m = rayon() + 40 * q;
              A.zx = p.x + (dx / l) * m;
              A.zy = p.y + (dy / l) * m;
            } else if (but) suit(H * 0.2);
            else {
              A.zx = X;
              A.zy = sep > 0.3 ? tr.cy : g.z.y;
            }
            A.zf = "oups";
            cherche += dt;
            const lui = DB[0];
            /* retrouvé : il se rassemble un instant, puis il recommence, plus vite */ if (lui.ok) {
              lui.ok += dt;
              if (lui.ok > 1.9) {
                A.sursaute(1);
                sep = 0.05;
                cherche = 0;
                mele(TOURS[1]);
              }
              return 0.5;
            }
            for (const e of DB) {
              if (e.ok) continue;
              if (e.i === cible) {
                const p = ou(e.i);
                e.l = Math.min(1, e.l + dt / 0.95);
                if (e.l >= 1) {
                  e.ok = 1;
                  cible = -1;
                  fx.pop(p.x, p.y, e.i ? 8 : 16, e.i ? 80 : 140, 6);
                  if (e.i) {
                    Son.note(1, 0.07, 0.5);
                    reagit(g, "oh", 0.7);
                  } else {
                    fois++;
                    Son.note(2 + fois * 2, 0.13, 1.6);
                    reagit(g, "ok", 1.4);
                  }
                }
              } else e.l = Math.max(0, e.l - dt * 1.6);
            }
            return lui.ok ? fois / 2 : fois / 2 + lui.l * 0.4;
          },
          fini() {
            but = null;
            A.zx = 200;
            A.zy = ZY;
          },
          pause: 1.9,
          dessin(c, t) {
            for (const e of DB)
              if (!e.ok && e.l > 0.02) {
                const p = ou(e.i);
                c.lineWidth = 5;
                c.lineCap = "round";
                c.strokeStyle = "#ffe08a";
                c.beginPath();
                c.arc(p.x, p.y, rayon() * 1.26, -PI / 2, -PI / 2 + TAU * e.l);
                c.stroke();
              }
          },
          /* la main promène Zeni entre les nuages, sans dire lequel. Après un long moment, elle va vers le vrai */
          indice: (k) => {
            if (DB[0].ok) return null;
            const L = DB.filter((e) => !e.ok).sort((a, b) => a.p - b.p);
            if (cherche > 16 || L.length < 2) {
              const p = ou(0);
              return { x: p.x, y: p.y + 8, p: k > 0.12 && k < 0.88 ? 1 : 0 };
            }
            /* elle se pose sur un nuage, y reste, puis en essaie un autre */
            const a = ou(L[0].i),
              b = ou(L[1].i),
              u = doux((k - 0.48) / 0.1);
            return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) + 8, p: (k > 0.08 && k < 0.46) || (k > 0.6 && k < 0.94) ? 1 : 0 };
          },
        },
        {
          lent: 1.8,
          debut() {
            TN.montre();
            A.zx = 200;
            A.zy = ZY;
          },
          demo: () => TN.actif,
          tenue: TN,
          bas(d) {
            TN.bas(d);
            u = Math.min(1, u + 0.02);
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
            const t = A.dg && TN.duree > 0;
            /* la lumière monte sans jamais s'arrêter : c'est la brume qui tremble, s'éclaire et se déchire à son passage */
            if (t) {
              u = Math.min(1, u + dt / 4.6);
              Son.tenu("i", 150 + u * 120, 0.035);
            }
            if (pa < 2 && u >= SE[pa]) {
              pa++;
              Son.note(3 + pa * 2, 0.11, 1.4);
              fx.pop(200, tete(), 9, 110, 5);
              reagit(g, "ok", 0.6);
            }
            BR.forEach((b, i) => {
              b.l = vers(b.l, i < pa ? 1 : cl((u - SE[i] + 0.17) / 0.17), 9, dt);
              if (i < pa) b.f = Math.min(1, b.f + dt / 0.9);
            });
            A.zf = t ? "ok" : u > 0.05 ? "n" : "oh";
            if (u >= 1) Son.tenu("i", 0, 0);
            return u;
          },
          fini() {
            TN.haut();
          },
          avant(c) {
            if (A.dg) TN.cercle(c, u);
            else TN.main(c, 200, ZY + SY);
          },
          indice: (k) => ({ x: 200, y: ZY + SY, p: k > 0.14 && k < 0.9 ? 1 : 0 }),
        },
      ],
      maj(dt, t) {
        for (const b of B) lacher(b, dt);
        for (const e of FA) if (e.ok || A.ph > 1) e.d += dt * (A.ph > 1 ? 1.2 : 1);
        const perdu = A.ph === 2 && !A.rep && !DB[0].ok;
        sep = vers(sep, perdu ? 1 : 0, perdu ? 2.6 : 2, dt);
        /* la ronde ralentit presque jusqu'à l'arrêt quand on éclaire un nuage : il ne file pas sous le doigt */
        vt = vers(vt, perdu && cible >= 0 ? 0.03 : 0.22 + 0.16 * A.M.v, 5, dt);
        rot += dt * vt;
        for (const e of DB) e.h = vers(e.h, perdu && e.i === cible ? 1 : 0, 9, dt);
        for (const e of DB) e.a = vers(e.a, !e.i ? 1 : !perdu || e.ok || sep < 0.05 ? 0 : 1 - e.l * 0.55, 6, dt);
        eu = vers(eu, A.ph === 3 ? 0.25 + 0.75 * u : 0, 5, dt);
        g.star.x = g.z.x;
        g.star.y = g.z.y + SY;
        g.star.a = lerp(0.5, 1, cl(eu * 2));
        g.star.vie = lerp(0.2 + (A.ph ? 0.12 : 0), 1, eu);
        g.star.r = lerp(12, 20, eu) * q;
      },
      /* sa façon de monter : les questions se multiplient, et tout tangue comme un vertige */
      monte(c, t, v) {
        for (let i = 0; i < 10 * v; i++) {
          const a = t * (0.24 + rnd(i) * 0.2) * (i % 2 ? 1 : -1) + i * 1.9,
            l = (128 + rnd(i + 4) * 96) * q;
          point(c, X + Math.cos(a) * l, Y + 40 * q + Math.sin(a) * l * 0.9, (6 + rnd(i + 8) * 7) * q, 0.65 * cl(10 * v - i), 3.6 * q);
        }
      },
      cam(m, t, v) {
        m.dx += Math.sin(t * 1.1) * 9 * v;
        m.dy += Math.cos(t * 0.8) * 5 * v;
      },
      fond(c) {
        if (A.v[1] > 0.02) halo(c, g.z.x, g.z.y - 8, 128 * q, "#ffe6b0", 0.55 * A.v[1]);
        if (A.v[2] > 0.02) {
          halo(c, g.z.x, g.z.y - 8, 74 * q, "#ffe6b0", 0.5 * A.v[2]);
          /* sa lumière va sur un seul nuage */
          for (const e of DB)
            if (e.h > 0.02 && !e.ok) {
              const p = ou(e.i),
                r = rayon();
              halo(c, lerp(p.x, g.z.x, 0.45), lerp(p.y, g.z.y, 0.45), r * 1.5, "#ffe6b0", 0.5 * e.h * A.v[2]);
              halo(c, p.x, p.y, r * 2.5, "#ffe6b0", 0.95 * e.h * A.v[2]);
            }
        }
        if (eu > 0.02) {
          const y0 = g.star.y,
            y1 = lerp(y0 - 20, Y - R * 0.9, cl(eu * 1.15));
          const m = c.createLinearGradient(0, y0, 0, y1);
          m.addColorStop(0, `rgba(255,232,160,${0.075 * eu})`);
          m.addColorStop(0.6, `rgba(255,238,185,${0.04 * eu})`);
          m.addColorStop(1, "rgba(255,244,210,0)");
          c.fillStyle = m;
          for (let i = 0; i < 18; i++) {
            const f = 1 - i * 0.052,
              w0 = 15 * q * f,
              w1 = lerp(24, 132, eu) * q * f;
            c.beginPath();
            c.moveTo(g.star.x - w0, y0);
            c.lineTo(X - w1, y1);
            c.lineTo(X + w1, y1);
            c.lineTo(g.star.x + w0, y0);
            c.closePath();
            c.fill();
          }
          if (A.v[3] > 0.02)
            BR.forEach((b, i) => {
              if (b.f >= 1) return;
              const y = lerp(y0 - 20, Y - R * 0.9, cl((0.25 + 0.75 * SE[i]) * 1.15)),
                f = doux(b.f),
                a = (1 - f) * A.v[3],
                tb = CALME ? 0 : b.l * (1 - f) * 4;
              for (const [m, n] of [
                [-0.6, 6],
                [0.6, -4],
                [0, 0],
                [-1.1, -6],
                [1.1, 8],
              ]) {
                const x = 200 + (m + Math.sign(m || (i ? 1 : -1)) * f * 1.5) * 66 * q + Math.sin(A.t * 0.8 + m) * 7 + Math.sin(A.t * 31 + n) * tb,
                  y1 = y + n - f * 12 + Math.cos(A.t * 27 + n) * tb;
                halo(c, x, y1, 70 * q, "#b9bfe0", 0.62 * a);
                if (b.l > 0.02) halo(c, x, y1 + 8 * q, 62 * q, "#ffe6b0", 0.5 * a * b.l);
              }
            });
        }
      },
      corps(c, t) {
        const O = { R: rayon(), sur: A.sur, ri: A.ri, bas: A.ph === 3, vers: A.ph === 2 ? { x: g.z.x, y: g.z.y - 20 } : null, v: sep * 1.4 },
          L = DB.filter((e) => e.a > 0.02)
            .map((e) => ({ e, p: ou(e.i) }))
            .sort((a, b) => a.p.y - b.p.y);
        for (const { e, p } of L)
          ((O.al = e.a),
            (O.k = e.i ? g.calme : cl(g.calme + (A.ph === 2 ? 0.45 * (e.ok ? 1 : e.l) : 0))),
            gardienDoute(
              c,
              p.x + dx0 + Math.sin(t * 0.9 + e.i) * 10 * (1 - g.calme) * (1 - sep) + (CALME ? 0 : Math.sin(t * 30 + e.i) * 1.6 * e.h),
              p.y + Math.sin(t * 1.2 + e.i * 2) * 5,
              O,
              t,
              e.i ? 1 : 0,
              e.i,
            ));
      },
    };
  });
