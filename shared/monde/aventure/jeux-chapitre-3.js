/* Aventure, les jeux du chapitre 3 : trois nouveaux (les éclats, toujours plus petit, de méduse en méduse), et deux jeux connus
   qu'on joue autrement (les trois timides, les deux coraux). Les quatre autres retours sont dans leur jeu, avec une option (opt) :
   le banc (tunnels), la raie (nuit), le jour et la nuit (aube), le tourbillon (visse). */
/* un polygone, déjà placé */
const facettes = (c, p) => {
  c.beginPath();
  p.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y));
  c.closePath();
};
const FIGURES = [
  {
    col: ["#ff9d6b", "#ffc96b", "#ff7f8f"],
    f: [
      [72, 0],
      [40, -34],
      [0, -42],
      [-36, -24],
      [-78, -44],
      [-68, 0],
      [-78, 44],
      [-36, 24],
      [0, 42],
      [40, 34],
    ],
  },
  {
    col: ["#ff8fb0", "#ffb0c4", "#d88cf0"],
    f: [
      [0, 66],
      [-52, 22],
      [-70, -16],
      [-48, -52],
      [-14, -48],
      [0, -26],
      [14, -48],
      [48, -52],
      [70, -16],
      [52, 22],
    ],
  },
  {
    col: ["#ffd35c", "#ffe79a", "#ffb84a"],
    f: Array.from({ length: 10 }, (_, i) => {
      const a = -PI / 2 + (i * PI) / 5,
        r = i % 2 ? 36 : 78;
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
  },
];
/* Les éclats : changer de point de vue jusqu'à ce que les morceaux se rejoignent. Un poisson, un cœur, puis l'étoile */
JEUX.eclats = (V) => {
  const H = V.H,
    X = 200,
    Y = H * 0.43,
    fx = FX(),
    BUT = [
      [0.62, -0.42],
      [-0.68, 0.36],
      [0.44, 0.6],
    ],
    /* chaque côté de la figure donne deux triangles, un au bord et un au centre, posés à des profondeurs différentes */
    CO = FIGURES.map((F, f) => {
      const n = F.f.length,
        L = [],
        m = (i) => 0.5 + rnd((i % n) + f) * 0.16;
      for (let i = 0; i < n; i++) {
        const a = F.f[i],
          b = F.f[(i + 1) % n],
          A = [a[0] * m(i), a[1] * m(i)],
          B = [b[0] * m(i + 1), b[1] * m(i + 1)];
        L.push([a, b, B, A], [A, B, [0, 0]]);
      }
      return L.map((p, i) => {
        const cx = p.reduce((s, v) => s + v[0], 0) / p.length,
          cy = p.reduce((s, v) => s + v[1], 0) / p.length;
        let z = (rnd(i * 3 + f * 7) - 0.5) * 2;
        if (Math.abs(z) < 0.25) z = 0.4 * Math.sign(z || 1);
        return { p: p.map(([x, y]) => [x - cx, y - cy]), cx, cy, z, c: i % 3 };
      });
    }),
    g = { z: { x: 200, y: H * 0.8, s: 1.5, f: "n", r: 0 }, star: { x: X, y: Y, r: 17, vie: 0, voile: 1 }, gagne: false };
  let f = 0,
    v = { x: -0.1, y: 0.1 },
    q = null,
    fin = 0,
    tient = 0,
    ap = 1,
    hl = 0;
  const ec = () => Math.hypot(v.x - BUT[f][0], v.y - BUT[f][1]);
  g.av = () => f;
  g.bas = (d) => {
    q = d;
  };
  g.bouge = (d) => {
    if (q && fin <= 0) {
      v.x = cl(v.x + (d.x - q.x) / 150, -1.1, 1.1);
      v.y = cl(v.y + (d.y - q.y) / 170, -1.1, 1.1);
    }
    q = d;
  };
  g.haut = () => {
    q = null;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    hl = vers(hl, fin > 0.35 || (fin > 0 && f === 2) ? 1 : 0, 6, dt);
    ap = Math.min(1, ap + dt / 0.6);
    g.z.y = H * 0.8 + Math.sin(t * 1.5) * 4;
    if (fin > 0) {
      fin -= dt;
      g.z.f = "ok";
      if (f === 2) {
        g.star.vie = vers(g.star.vie, 1, 4, dt);
        if (fin <= 0) {
          fin = 0.01;
          g.gagne = true;
        }
      } else if (fin <= 0) {
        f++;
        ap = 0;
      }
      return;
    }
    /* tout près du bon endroit, la vue s'y pose d'elle-même */
    const e = ec();
    if (e < 0.2) {
      v.x = vers(v.x, BUT[f][0], 5, dt);
      v.y = vers(v.y, BUT[f][1], 5, dt);
    }
    tient = e < 0.05 ? tient + dt : 0;
    if (tient > 0.12) {
      tient = 0;
      fin = f === 2 ? 0.9 : 1.5;
      Son.note(3 + f * 2, 0.14, 2);
      fx.pop(X, Y, 12, 130, 5);
    }
    g.z.f = "n";
    g.z.x = vers(g.z.x, 200 + v.x * 60, 4, dt);
  };
  g.dessin = (c, t) => {
    const F = FIGURES[f],
      dx = v.x - BUT[f][0],
      dy = v.y - BUT[f][1],
      l = Math.hypot(dx, dy),
      k = fin > 0 ? 0 : 1,
      pr = 1 - cl(l / 0.9),
      t1 = 1.5 - fin,
      saut = fin > 0 && !CALME ? 1 + Math.sin(t1 * 6) * 0.05 * Math.exp(-t1 * 2) : 1,
      en = fin > 0 && f < 2 ? doux(fin / 0.4) : 1;
    /* des poussières claires, plus ou moins près : elles disent que c'est la vue qui bouge */
    for (let i = 0; i < 26; i++) {
      const z = 0.3 + rnd(i) * 1.1;
      halo(c, X + (rnd(i + 4) - 0.5) * 420 + v.x * z * 60, Y + (rnd(i + 8) - 0.5) * 520 + v.y * z * 50, 5 * z + 3, "#ffffff", 0.4);
    }
    halo(c, X, Y, 170, F.col[1], 0.12 + pr * 0.3 * doux(ap) + 0.4 * hl);
    c.save();
    c.globalAlpha *= en;
    c.translate(X, Y);
    c.scale(1.25 * saut * (0.7 + 0.3 * en), 1.25 * saut * (0.7 + 0.3 * en));
    if (fin > 0 && f < 2 && !CALME) c.translate(Math.sin(t * 3) * 6 * hl, Math.cos(t * 2.4) * 4 * hl);
    for (const s of CO[f]) {
      const m = 150 * s.z * k,
        vu = doux(ap * 1.8 - (Math.abs(s.z) - 0.25)),
        e = (1 + s.z * l * 0.26 * k) * (0.4 + 0.6 * vu);
      if (vu < 0.02) continue;
      c.save();
      c.globalAlpha *= vu;
      c.translate(s.cx + dx * m, s.cy + dy * m);
      c.rotate(dx * s.z * 1.5 * k);
      c.scale(e, e);
      facettes(c, s.p);
      P(c, F.col[s.c], -30, 30);
      c.restore();
    }
    if (fin > 0 && f === 0) {
      rond(c, 40, -8, 7);
      c.fillStyle = "#1b2a49";
      c.fill();
      rond(c, 42, -10, 2.4);
      c.fillStyle = "#fff";
      c.fill();
    }
    c.restore();
    for (let i = 0; i < 3; i++) perle(c, X - 24 + i * 24, Y + 154, 6, i < f || (i === f && fin > 0) ? "#ffe39a" : "#7f98bc");
    fx.dessin(c);
  };
  g.indice = (k) => {
    if (fin > 0) return null;
    const u = doux((k - 0.2) / 0.5),
      dx = (BUT[f][0] - v.x) * 150,
      dy = (BUT[f][1] - v.y) * 170,
      p = k > 0.14 && k < 0.84 ? 1 : 0;
    return q ? { x: q.x + cl(dx, -5, 5), y: q.y + cl(dy, -5, 5), p } : { x: X - dx * 0.4 + dx * u, y: Y + 60 - dy * 0.4 + dy * u, p };
  };
  return g;
};

/* Toujours plus petit : garder le doigt posé pour plonger dans l'œil d'une baleine, puis dans ce qu'il y a dedans, encore et encore.
   o.dehors : on part du plus petit et on ressort. o.laine : le cœur de la pelote de Filou. Les mondes sont dans mondes.js et jeux-chapitre-8.js */
JEUX.infini = (V, o = {}) => {
  const H = V.H,
    X = 200,
    Y = H * 0.45,
    KS = 0.12,
    W = o.dehors ? DEHORS : o.laine ? MONDES_LAINE : MONDES,
    S1 = o.dehors ? -1 : 1,
    n = W.length - 1,
    EM = o.laine ? null : new Emboites(V, W, KS, S1) /* leurs vues, peintes d'avance (mondes.js) */,
    fx = FX(),
    TN = Tenue(o.dehors ? T("Remonte, et ne lâche pas.") : T("Plonge, et ne lâche pas.")),
    g = { z: { x: 200, y: H * 0.83, s: 1.45, f: "n", r: 0 }, star: { x: X, y: Y, r: 17, vie: 0, voile: 1 }, gagne: false, presence: 1 };
  /* na : le premier monde grandit depuis l'étoile (0 = rien encore, 1 = on est dedans). A la fin de « Toujours plus petit », tout se
     replie sur elle, et la mer revient. Jamais un monde plein écran posé d'un coup par-dessus la mer */
  let na = o.dehors ? 0 : 1,
    fe = 0;
  let Z = o.dehors ? n - 0.05 : 0,
    vz = 0,
    tient = false,
    pal = 0,
    sort = 0;
  /* jusqu'où on est allé : 0 au départ, n à l'arrivée */
  const ou = () => (o.dehors ? n - Z : Z),
    ici = () => (o.dehors ? [0, 40] : W[Math.min(n - 1, Math.floor(Z))].e);
  if (EM) g.prep = () => EM.avance(1);
  g.av = () => Math.floor(ou() * 3);
  g.demo = () => TN.actif;
  Object.defineProperty(g, "tenue", { get: () => (na < 1 ? null : TN) });
  g.bas = (d) => {
    tient = true;
    TN.bas(d);
    vz = Math.max(vz, 0.18);
    if (!g.gagne) Son.note(pal, 0.06);
  };
  g.bouge = () => {};
  g.haut = () => {
    tient = false;
    TN.haut(TN.duree < 0.28);
    if (TN.mot()) g.mot = TN.mot();
    Son.tenu("i", 0, 0);
  };
  g.avant = (c) => {
    if (tient || g.gagne || !TN.actif || na < 1) return;
    TN.main(c, X + ici()[0], Y + ici()[1]);
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    TN.maj(dt);
    if (o.dehors) {
      if (na < 1 && (na > 0 || g.ici || (g.presence > 0.88 && g.presence < 1))) na = Math.min(1, na + dt / (CALME ? 0.9 : 1.6));
    } else if (g.gagne) {
      fe += dt;
      na = 1 - cl((fe - 0.45) / 1.25);
    }
    if (na < 1) vz = 0;
    vz = vers(vz, tient && !g.gagne && na >= 1 ? 0.56 : 0, tient ? 4 : 5, dt);
    Z = cl(Z + S1 * vz * dt, 0, n);
    if (tient && !g.gagne && na >= 1) Son.tenu("i", 130 + (Z % 1) * 90, 0.03);
    const k = Math.floor(ou() + 0.05);
    if (k > pal) {
      pal = k;
      Son.note(1 + k, 0.13);
    }
    if (ou() >= n - 0.002 && !g.gagne) {
      g.gagne = true;
      g.long = o.dehors ? 1.5 : 1.95;
      Son.tenu("i", 0, 0);
    }
    g.star.vie = cl((ou() - n + 0.4) / 0.35);
    /* ressortie de la boule de neige, elle vient au milieu */
    if (o.dehors) {
      sort = vers(sort, g.gagne ? 1 : 0, 3.2, dt);
      const e = W[0].e,
        u = (1 - sort) * cl((ou() - n + 0.7) * 3);
      Object.assign(g.star, {
        voile: 1,
        x: X + e[0] * u,
        y: Y + e[1] * u - Math.sin(PI * sort) * 50,
        r: lerp(13, 18, sort) * cl((ou() - n + 0.7) * 5 + sort),
      });
      /* elle est arrivée au milieu : c'est d'elle que tout grandit */
      if (na < 1) Object.assign(g.star, { x: X, y: Y, r: 17, vie: 1 - cl((na - 0.2) / 0.2) });
    }
    g.z.f = tient || g.gagne ? "ok" : "n";
    g.z.y = H * 0.83 - vz * 26 + Math.sin(t * 1.7) * 3;
    g.z.s = 1.45 - vz * 0.3;
  };
  const bord = (c) => {
      rond(c, 0, 0, 200);
      c.lineWidth = 8;
      c.strokeStyle = "rgba(255,255,255,.8)";
      c.stroke();
    },
    couche = (c, t, j, prof) => {
      if (j > n || prof > 2) return;
      c.save();
      if (EM) EM.dessine(c, j, t);
      else {
        if (j > 0) {
          rond(c, 0, 0, 200);
          c.clip();
        }
        W[j].d(c, t);
      }
      if (j < n) {
        c.translate(W[j].e[0], W[j].e[1]);
        c.scale(KS, KS);
        couche(c, t, j + 1, prof + 1);
      }
      c.restore();
      if (j > 0 && !EM) bord(c);
    };
  /* il grandit : d'abord la boule où brille l'étoile, puis le monde autour, qui finit par nous entourer */
  const naitre = (c, t, k) => {
    if (k <= 0) return;
    const i = n - 1,
      q = Math.pow(KS, Z - i),
      e = W[i].e,
      m = Math.exp(Math.log(0.03) * (1 - doux(k / 0.88))) / q,
      l = lerp(1, 8.4, doux((k - 0.3) / 0.7));
    c.save();
    c.translate(X, Y);
    c.scale(m, m);
    c.translate(-e[0], -e[1]);
    c.save();
    rond(c, e[0], e[1], 200 * KS * l);
    c.clip();
    couche(c, t, i, 0);
    c.restore();
    rond(c, e[0], e[1], 200 * KS * l);
    c.lineWidth = Math.min(8 * KS * l, 7 / m);
    c.strokeStyle = "rgba(255,255,255,.8)";
    c.stroke();
    c.restore();
    halo(c, X, Y, 60 + 150 * k, "#ffe49a", 0.8 * Math.sin(cl(k * 1.6) * PI));
  };
  g.dessin = (c, t) => {
    if (SOLIDE && (o.dehors ? na < 1 : g.gagne)) return;
    if (EM && !SOLIDE) EM.suit(Z);
    if (na < 1) {
      naitre(c, t, na);
      return fx.dessin(c);
    }
    const i = Math.min(n - 1, Math.floor(Z)),
      q = Math.pow(KS, Z - i),
      s = 1 / q,
      e = W[i].e,
      px = (e[0] * (1 - q)) / (1 - KS),
      py = (e[1] * (1 - q)) / (1 - KS);
    c.save();
    c.translate(X, Y);
    c.scale(s, s);
    c.translate(-px, -py);
    /* le monde d'où l'on vient dépasse encore autour */
    if (i > 0) {
      c.save();
      c.scale(1 / KS, 1 / KS);
      c.translate(-W[i - 1].e[0], -W[i - 1].e[1]);
      if (i > 1 && !EM) {
        rond(c, 0, 0, 200);
        c.clip();
      }
      if (EM) EM.dessine(c, i - 1, t);
      else W[i - 1].d(c, t);
      c.restore();
    }
    couche(c, t, i, 0);
    c.restore();
    /* une lueur bat là où il faut plonger */
    if (Z < n - 0.03 && !o.dehors) {
      const ex = X + (e[0] - px) * s,
        ey = Y + (e[1] - py) * s,
        r = 200 * KS * s;
      if (r < 130) {
        const u = CALME ? 0.3 : (t * 0.7) % 1,
          a = 1 - r / 130;
        halo(c, ex, ey, Math.min(120, r * 2.4), "#ffe9a6", 0.6 * a);
        rond(c, ex, ey, r * (1.05 + u * 0.7) + 3);
        c.lineWidth = 2.6 * (1 - u);
        c.strokeStyle = `rgba(255,240,190,${(1 - u) * a})`;
        c.stroke();
      }
    }
    fx.dessin(c);
  };
  g.indice = (k) => (na < 1 ? null : { x: X + ici()[0] + 4, y: Y + ici()[1] + 6, p: k > 0.12 && k < 0.9 ? 1 : 0 });
  return g;
};

/* De méduse en méduse : toucher quand la suivante passe au-dessus. Rater ne fait que retomber doucement sur la même */
/* o.fils : elles pendent à un fil, se balancent plus loin, et il y en a une de plus.
   o.bonds : elles avancent par petits bonds, d'une place à l'autre, puis se reposent. Quand la suivante se pose juste au-dessus, on saute,
   et elle attend Zeni : il n'y a toujours qu'une place possible */
const BONDS_MEDUSES = [
  [0, 1, 1, 0, -1, -1],
  [1, 1, 0, -1, -1, 0],
  [-1, -1, 0, 1, 1, 0],
  [0, -1, -1, 0, 1, 1],
  [1, 0, -1, -1, 0, 1],
];
JEUX.meduses = (V, o = {}) => {
  const H = V.H,
    q = cl(H / 820, 0.7, 1),
    fx = FX(),
    COUL = ["#c7a6ff", "#ff9fd0", "#8fd0ff", "#ffc48a", "#9ff0d0", ...(o.fils ? ["#ffb0a0"] : [])],
    N = COUL.length,
    /* toutes au même rythme, chacune un peu en retard sur celle d'en dessous : on peut le lire, et sauter au bon moment.
       Plus haut, elles vont plus loin, et il faut viser mieux */
    W = o.fils ? 1.36 : 1.22,
    J = COUL.map((col, i) => ({
      y: H * (0.8 - i * (o.fils ? 0.112 : 0.135)),
      A: i ? (o.fils ? 88 + i * 5 : 80 + i * 7) : 44,
      f: i * 2.2,
      col,
      e: 0,
      s: 0,
      l: i ? 0 : 1,
    })),
    TOL = (i) => (o.bonds ? 26 : i + 1 >= N ? 48 : 72 - i * 3),
    D = 0.56,
    PA = 1.24 /* un bond, puis un repos */,
    BO = 0.36 /* la part du bond */,
    /* de quelle place à quelle place, et où elle en est */
    pas = (i, t) => {
      const S = BONDS_MEDUSES[i],
        n = Math.floor(t / PA);
      return [S[(((n - 1) % 6) + 6) % 6], S[((n % 6) + 6) % 6], cl((t / PA - n) / BO)];
    },
    X = (i, t) => {
      if (i >= N) return 200;
      if (!o.bonds) return 200 + Math.sin(t * W + J[i].f) * J[i].A;
      const [a, b, u] = pas(i, t);
      return 200 + lerp(a, b, doux(u)) * 104;
    },
    haut = 40 * q,
    g = { z: { x: 200, y: 0, s: 1.36 * q, f: "n", r: 0 }, star: { x: 200, y: H * 0.13, r: 17, vie: 1 }, gagne: false };
  /* tm : le temps des méduses, le même que le nôtre. Seul le premier saut est aidé (un peu plus lent, et le trait s'allume),
     celui qu'on a raté trois fois de suite, et celui devant lequel on attend depuis longtemps */
  let i = 0,
    S = null,
    file = 0,
    tm = 0,
    tv = 1,
    gu = 0,
    gv = 0,
    sol = 0,
    der = 9,
    si = 0,
    rates = 0,
    gloire = 0;
  const face = (t) => Math.abs(X(i + 1, t + (o.bonds ? 0 : D)) - X(i, t)) < TOL(i),
    aide = () => !i || rates >= 3 || sol > 13,
    /* un peu trop tôt ou un peu trop tard passe encore : c'est l'œil qui compte, pas l'image */
    bon = () => face(tm) || face(tm + 0.12) || der < 0.18,
    part1 = () => {
      const ok = bon();
      S = { k: 0, ok, d: ok ? D : 0.44, x0: g.z.x, y0: g.z.y };
      si = 0;
      J[i].e = 1;
      Son.gelee();
    };
  g.z.x = X(0, 0);
  g.z.y = J[0].y - haut;
  g.av = () => i;
  /* pour les essais : est-ce le moment ? */
  g.bon = () => !S && !g.gagne && sol > 0.1 && face(tm);
  g.bas = () => {
    if (g.gagne) return;
    if (S) file = 1;
    else part1();
  };
  g.maj = (dt, t) => {
    const fa = !S && !g.gagne && face(tm);
    tv = vers(tv, fa && aide() ? 0.6 : 1, 9, dt);
    tm += dt * (o.bonds && S ? 0 : tv); /* pendant qu'il vole, celles qui sautent l'attendent */
    der = fa ? 0 : der + dt;
    sol = S ? 0 : sol + dt;
    /* la main dit « maintenant » au premier saut du premier niveau ; ensuite, seulement si on n'y arrive pas */
    si = fa && (o.fils || o.bonds ? rates >= 3 || sol > 6 : aide()) && sol > 0.3 ? 1 : 0;
    gloire = Math.max(0, gloire - dt);
    fx.maj(dt);
    J.forEach((j, n) => {
      j.e = vers(j.e, 0, 5, dt);
      j.s = vers(j.s, j.e, 20, dt);
      j.l = vers(j.l, n <= i ? 1 : n === i + 1 ? 0.45 + si * 0.45 : 0.35, 6, dt);
    });
    gu = vers(gu, si, si ? 9 : 14, dt);
    gv = vers(gv, S || g.gagne ? 0 : 1, 13, dt);
    if (S) {
      const n = S.ok ? i + 1 : i,
        dernier = n >= N;
      /* le dernier saut : le temps retient son souffle juste avant qu'il touche l'étoile */
      S.k += (dt / S.d) * (dernier && S.k > 0.55 && !CALME ? 0.34 : 1);
      const k = Math.min(1, S.k),
        y1 = dernier ? g.star.y + 28 : J[n].y - haut;
      g.z.x = lerp(S.x0, X(n, tm), doux(k));
      g.z.y = lerp(S.y0, y1, k) - Math.sin(PI * k) * (S.ok ? 34 : 52) * q;
      g.z.r = vers(g.z.r, S.ok ? cl((X(n, tm) - S.x0) * 0.004, -0.3, 0.3) : 0, 8, dt);
      g.z.f = S.ok ? "ok" : S.k < 0.5 ? "oh" : "oups";
      if (S.k >= 1) {
        const ok = S.ok;
        S = null;
        i = n;
        der = 9;
        rates = ok ? 0 : rates + 1;
        if (i >= N) {
          g.gagne = true;
          g.long = 1.5;
          [5, 7, 9].forEach((m, k) => setTimeout(() => Son.note(m, 0.12, 1.6), k * 110));
          fx.pop(g.star.x, g.star.y, 20, 190, 6);
          return;
        }
        J[i].e = 1;
        if (ok) {
          /* de saut en saut, la note monte et Zeni est plus fier */
          Son.note(1 + i, 0.1 + i * 0.012, 0.8 + i * 0.15);
          fx.pop(g.z.x, J[i].y, 5 + i * 2, 60 + i * 14, 4);
          reagit(g, "ok", 0.5 + i * 0.16);
          gloire = 0.4 + i * 0.12;
        }
        if (file) {
          file = 0;
          if (bon()) part1();
        }
      }
    } else if (!g.gagne) {
      g.z.x = X(i, tm);
      g.z.y = J[i].y - haut + Math.sin(t * 1.9) * 3 + J[i].s * 8 - (CALME ? 0 : Math.abs(Math.sin(gloire * 9)) * gloire * 12 * q);
      g.z.r = vers(g.z.r, 0, 6, dt);
      g.z.f = "n";
    }
  };
  g.dessin = (c, t) => {
    /* leurs fils, accrochés tout en haut, hors de l'écran */
    if (o.fils)
      J.forEach((j, n) => {
        const x = X(n, tm),
          x0 = X(n, tm - 0.12); /* chacun tombe droit : ils ne se croisent jamais, et le bas traîne un peu */
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x0, -20);
        c.quadraticCurveTo(lerp(x0, x, 0.35), j.y * 0.6, x, j.y - 24 * q + j.s * 8);
        c.lineWidth = 3.4;
        c.strokeStyle = al(clair(teinter(j.col), 0.35), 0.3 + 0.45 * j.l);
        c.stroke();
      });
    if (!g.gagne && gv > 0.03) {
      const y1 = i + 1 >= N ? g.star.y : J[i + 1].y;
      c.save();
      /* le trait droit au-dessus de sa tête : c'est lui qui aide à viser, il ne dit pas quand */
      c.globalAlpha *= gv * lerp(0.42, 1, gu);
      c.setLineDash([2, 12]);
      c.lineDashOffset = CALME ? 0 : t * 22;
      c.lineCap = "round";
      c.lineWidth = lerp(3.6, 5.4, gu);
      c.strokeStyle = "#ffe9b0";
      c.beginPath();
      c.moveTo(g.z.x, g.z.y - 74 * q);
      c.lineTo(lerp(g.z.x, X(i + 1, tm), 0.86 * gu), y1 + 16);
      c.stroke();
      c.restore();
      if (gu > 0.03 && i + 1 < N) halo(c, X(i + 1, tm), J[i + 1].y - 8, 96 * q, "#fff0b8", 0.7 * gu * gv);
    }
    J.forEach((j, n) => {
      const x = X(n, tm);
      halo(c, x, j.y, 84 * q, j.col, 0.25 + j.l * 0.5);
      c.save();
      c.translate(x, j.y + j.s * 8);
      if (o.bonds) {
        /* elle se serre, puis se détend, penchée vers sa nouvelle place */
        const [a, b, u] = pas(n, tm),
          e = a === b ? 0 : Math.sin(u * PI);
        c.translate(0, -11 * e * q);
        c.rotate((b - a) * 0.34 * e);
        c.scale(1 - 0.12 * e, 1 + 0.13 * e);
      }
      c.scale(1 + j.s * 0.14, 1 - j.s * 0.16);
      meduse(c, 0, 0, 41 * q, j.col, t + n, 0.6 + 0.4 * j.l);
      c.restore();
    });
    fx.dessin(c);
  };
  g.indice = () => (si ? { x: g.z.x + 6, y: g.z.y + 34, p: 1 } : null);
  return g;
};

/* Les timides : chacune dans son trou. Un seul geste, le même aux trois niveaux : on pose la lumière dans le rond, devant elle, et on ne
   bouge plus. Le rond se remplit, elle sort. Doigt posé ou levé, c'est pareil. Si on bouge, il se vide doucement.
   o.un : un seul trou, celui qui l'apprend. o.trous : un trou de plus, vide. Si la lumière arrive trop vite, elle file s'y cacher */
JEUX.timides = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    fx = FX(),
    UN = !!o.un,
    U = UN ? 1.06 : 0.8,
    HB = UN ? 5 : 4,
    DUR = UN ? 3 : 2,
    neuve = (h, i) => ({ ...h, i, q: 0, af: 0, ok: 0, k: 0, peur: 0, va: 0, de: null, ro: 1, b: Array(HB).fill(0), n: Array(HB).fill(0) }),
    /* les trous ; s = de quel côté elle sort ; px, py = sa place près de Zeni, à la fin */
    TR = (
      UN
        ? [[268, 0.42, -1, 90, -2]]
        : [
            [98, o.trous ? 0.53 : 0.555, 1, o.trous ? -78 : -92, 0],
            [304, o.trous ? 0.385 : 0.41, -1, 92, 0],
            [98, o.trous ? 0.25 : 0.26, 1, o.trous ? 178 : 0, o.trous ? -8 : -112],
          ]
    ).map(([x, y, s, px, py], i) => neuve({ x, y: y * H, s, px, py }, i)),
    VI = o.trous ? { x: 304, y: 0.63 * H, s: -1, i: 3 } : null /* le trou vide, où l'une d'elles peut filer */,
    TROUS = [...TR, ...(VI ? [VI] : [])].map(({ x, y, s, i }) => ({ x, y, s, i })),
    ZY = H * (UN ? 0.7 : o.trous ? 0.79 : 0.75),
    g = {
      z: { x: UN ? 104 : o.trous ? 128 : 214, y: ZY, s: UN ? 1.6 : 1.45, f: "n", r: 0 },
      star: { x: TR[0].x, y: TR[0].y, r: 15, vie: 0, voile: 1 },
      gagne: false,
      lent: 1.7,
      motH: UN ? "" : "max(76px, 11%)",
    },
    L = Veilleuse(UN ? 236 : 214, H * (UN ? 0.66 : o.trous ? 0.7 : 0.6));
  let peurs = 0 /* combien de fois l'une d'elles a filé, depuis la dernière sortie */,
    seul = 0 /* depuis combien de temps aucune n'est sortie */,
    dit = 0,
    rate = 0,
    tp = 0,
    dv = null;
  const reste = () => TR.filter((h) => !h.ok),
    attend = () => TR.filter((h) => h.q < 1),
    /* le rond devant son trou : c'est là qu'on pose la lumière */
    rd = (h) => ({ x: h.x + h.s * (UN ? 122 : 106), y: h.y + 34 }),
    /* devant elle : dans le rond, ou tout près de son trou */
    pres = (h) => {
      const r = rd(h);
      return !h.va && (Math.hypot(L.x - r.x, L.y - r.y) < 58 || Math.hypot(L.x - h.x, L.y - h.y - 8) < (UN ? 122 : 96));
    },
    devant = () => attend().find(pres),
    /* où elle est pendant qu'elle sort : dans son trou, puis tout près de la lumière */
    ou = (h) => {
      const u = doux((h.af - 0.6) / 0.4),
        w = doux(h.k),
        x = lerp(h.x, h.x + h.s * 74, u),
        y = lerp(h.y + 6, h.y - 4, u) - Math.sin(PI * u) * 26;
      return { x: lerp(x, g.z.x + h.px, w), y: lerp(y, ZY + h.py, w) - Math.sin(PI * w) * 30 };
    },
    /* pendant qu'elle file d'un trou à l'autre */
    trajet = (h, u) => ({
      x: lerp(h.de.x, h.x, u) + Math.sin(PI * u) * 34 * (h.x > 200 ? -1 : 1) * (Math.abs(h.de.x - h.x) < 40 ? 3 : 0),
      y: lerp(h.de.y, h.y, u) - Math.sin(PI * u) * 34,
    }),
    file = (h, fr) => {
      if (!VI || h.q >= 1 || TR.some((e) => e.va)) return;
      h.de = { x: h.x, y: h.y };
      for (const e of ["x", "y", "s"]) [h[e], VI[e]] = [VI[e], h[e]];
      h.va = 0.001;
      h.fr = fr ? 1 : 0;
      h.q = 0;
      h.ro = 0;
      fx.pop(h.de.x, h.de.y, 6, 80, 4);
      Son.ploc();
    };
  g.av = () => (3 - reste().length) * 10 + Math.max(0, ...attend().map((h) => Math.round(h.q * 20) / 20));
  g.fixe = (c) => {
    for (const h of TROUS) {
      rocher(c, h.x - h.s * 10, h.y + 8, 92 * (U / 0.8), 78 * (U / 0.8), mix(p.r, p.t, 0.12), 7 + h.i);
      if (UN || h.i === 1) corail(c, h.x + (UN ? 92 : 74), h.y - (UN ? 34 : 26), 40, p.a, 3);
      else anemone(c, h.x - 62, h.y - 44, 12, "#ffb0c4", 0, 1 + h.i);
    }
    rocher(c, g.z.x, ZY + 62, 92, 30, mix(p.r, p.t, 0.2), 4);
    if (UN) anemone(c, 46, ZY + 38, 13, "#ffb0c4", 0, 1);
  };
  g.bas = g.bouge = (d) => {
    if (!g.gagne) L.vise(d);
  };
  g.haut = () => {};
  g.maj = (dt, t) => {
    fx.maj(dt);
    L.maj(dt, g.gagne ? 0 : 1, !!dv, dv ? dv.q : 0);
    if (g.ici) {
      tp += dt;
      if (L.vu) seul += dt;
    }
    /* le niveau du trou vide se présente : l'une d'elles change de cachette, sous les yeux du joueur */
    if (VI && tp > 1.3 && !VI.vu) {
      VI.vu = 1;
      file(TR[1]);
    }
    dv = g.ici && !g.gagne ? devant() : null;
    if (dv && dit < 1 && L.calme) {
      dit = 1;
      g.mot = T("Chut… ne bouge plus.");
    }
    if (dit < 2 && (seul > 14 || rate > 3)) {
      dit = 2;
      g.mot = VI ? T("Approche doucement, puis ne bouge plus.") : T("Pose la lumière dans le rond, puis ne bouge plus.");
    }
    for (const h of TR) {
      h.peur = Math.max(0, h.peur - dt * 0.9);
      if (h.va) {
        h.va += dt / 1.15;
        if (h.va >= 1) {
          h.va = 0;
          Son.note(6, 0.05, 0.3);
          fx.pop(h.x, h.y, 5, 60, 3);
        }
      }
      h.ro = vers(h.ro, h.q >= 1 || h.va || g.gagne ? 0 : h === dv ? 0.25 : 1, 6, dt);
      if (h.ok) h.k = Math.min(1, h.k + dt / 0.9);
      else if (h.q >= 1) {
        /* rassurée : elle sort, et plus rien ne l'arrête */
        h.af = Math.min(1, h.af + dt / 1.5);
        if (h.af >= 1) {
          h.ok = 1;
          Son.note(3 + (3 - reste().length) * 2, 0.13, 1.6);
          fx.pop(ou(h).x, ou(h).y, 9, 90, 4);
          reagit(g, "ok", 1.1);
        }
      } else if (g.ici && !h.va) {
        const q0 = h.q;
        if (h === dv && L.calme) h.q = Math.min(1, h.q + dt / DUR);
        else {
          h.q = Math.max(0, h.q - dt * (h === dv ? 0.4 : 0.25));
          if (h === dv && q0 > 0.3 && L.v > 90 && h.peur <= 0) {
            h.peur = 1;
            rate++;
          }
        }
        /* trop vite, juste devant elle : elle file. À force, elle s'habitue */
        if (VI && h === dv && peurs < 3 && L.v > 430 + peurs * 120 && !TR.some((e) => e.va)) {
          peurs++;
          rate++;
          h.peur = 1;
          reagit(g, "oups", 0.9);
          file(h, 1);
        }
        if (h.q >= 1) {
          L.bravo();
          seul = peurs = rate = 0;
          Son.note(HB + h.i, 0.1, 1.6);
          /* le bruit de sa joie en fait changer une autre de trou */
          const e = VI && attend().find((e) => !e.va && e !== h);
          if (e) file(e);
        }
      }
      for (let i = 0; i < HB; i++) {
        const on = h.q > (i + 0.8) / (HB + 0.1) ? 1 : 0;
        if (on && !h.n[i]) Son.note(i + h.i, 0.05, 1.4);
        h.n[i] = on;
        h.b[i] = vers(h.b[i], on, on ? 5 : 7, dt);
      }
    }
    /* la dernière apporte l'étoile */
    const R = attend(),
      der = TR.find((h) => h.der) || (R.length === 1 ? R[0] : TR[0]);
    if (R.length === 1) R[0].der = 1;
    const e = ou(der);
    g.star.x = e.x;
    g.star.y = e.y - 32 * (U / 0.8);
    g.star.vie = der.der ? cl((der.af - 0.4) / 0.3) : 0;
    if (!reste().length && !g.gagne) {
      g.gagne = true;
      g.long = 1.6;
    }
    /* Zeni retient son souffle avec elle, sourit quand elle sort, et s'inquiète quand elle a peur */
    g.z.f = TR.some((h) => (h.va && h.fr) || h.peur > 0.45) ? "oups" : TR.some((h) => h.q >= 1 && h.k < 1) || g.gagne ? "ok" : dv && L.calme ? "c" : "n";
    g.z.y = ZY + Math.sin(t * 1.5) * 3;
  };
  const oeil = (c, x, y, s, px, py) => {
      ell(c, x, y, 5.4 * s, 6.6 * s);
      c.fillStyle = "#fff3c8";
      c.fill();
      rond(c, x + px * 2 * s, y + py * 2.4 * s, 2.5 * s);
      c.fillStyle = "#1b1440";
      c.fill();
    },
    yeux = (c, x, y, s, px, py, k) => {
      for (const e of [-1, 1]) {
        c.save();
        c.translate(x + e * 9.5 * s, y);
        c.scale(1, k);
        oeil(c, 0, 0, s, px, py);
        c.restore();
      }
    };
  g.dessin = (c, t) => {
    for (const h of VI ? [VI, ...TR] : TR) {
      const x = h.x,
        y = h.y + 5;
      ell(c, x, y, 58 * U, 50 * U);
      c.fillStyle = "#0b0f38";
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = al(clair(p.a, 0.4), 0.45);
      c.stroke();
      /* le chapelet autour du trou s'allume en même temps que le rond */
      for (let i = 0; i < HB; i++) {
        const a = PI * (1.12 + (i / (HB - 1)) * 0.76),
          l = h === VI ? 0 : h.ok ? 1 - h.k * 0.6 : h.b[i],
          bx = x + Math.cos(a) * 72 * (U / 0.8),
          by = y + Math.sin(a) * 66 * (U / 0.8);
        halo(c, bx, by, 32, "#ffe39a", l);
        perle(c, bx, by, 6.6, mix("#7f93b8", "#ffe7a8", l), l * 0.5);
      }
      if (h === VI || h.ok || h.va || h.af >= 0.5) continue;
      const cligne = h.peur > 0.4 || Math.sin(t * 0.9 + h.i * 2) > 0.96 ? 0.14 : 1,
        l = Math.hypot(L.x - x, L.y - y) || 1,
        px = (L.x - x) / l,
        py = (L.y - y) / l,
        cu = doux(h.q); /* rassurée, elle s'approche du bord */
      c.save();
      c.globalAlpha *= 1 - cl((h.af - 0.3) / 0.14);
      yeux(c, x + px * 16 * cu, y + h.peur * 14 + py * 12 * cu, (0.98 + 0.3 * cu) * (U / 0.8) ** 0.5, px, py, cligne);
      c.restore();
    }
    /* celles qui sortent, puis celles qui attendent près de Zeni */
    for (const h of TR) {
      if (h.af < 0.26) continue;
      const e = ou(h),
        u = doux(h.af / 0.55),
        dans = h.af < 0.6;
      c.save();
      if (dans) {
        ell(c, h.x, h.y + 5, 58 * U, 50 * U);
        c.clip();
      }
      c.translate(e.x, e.y + (dans ? (1 - u) * 44 : CALME ? 0 : Math.sin(t * 2 + h.i * 2) * 3 * h.k));
      c.scale(U, U);
      c.globalAlpha *= cl((h.af - 0.26) / 0.12);
      BETES.poulpe(c, 1, t + h.i);
      c.restore();
    }
    /* celle qui change de trou : une petite ombre et ses deux yeux traversent l'eau, avec des bulles derrière */
    for (const h of TR) {
      if (!h.va) continue;
      const u = doux(h.va),
        e = trajet(h, u);
      for (let i = 1; i < 9; i++) {
        const b = u - i * 0.055;
        if (b <= 0) break;
        const q = trajet(h, b);
        rond(c, q.x + Math.sin(i * 2.4) * 7, q.y - i * 1.6, 7 - i * 0.6);
        c.lineWidth = 2;
        c.strokeStyle = `rgba(255,255,255,${0.75 - i * 0.08})`;
        c.stroke();
      }
      ell(c, e.x, e.y, 27, 23);
      c.fillStyle = "rgba(11,15,56,.86)";
      c.fill();
      const l = Math.hypot(h.x - h.de.x, h.y - h.de.y) || 1;
      yeux(c, e.x, e.y - 2, 1.2, (h.x - h.de.x) / l, (h.y - h.de.y) / l, 1);
    }
    for (const h of TR)
      if (!h.ok) {
        const r = rd(h);
        L.place(c, r.x, r.y, t, h.ro * cl(tp * 2));
      }
    fx.dessin(c);
  };
  g.avant = (c, t) => L.dessin(c, t);
  g.glisse = g.avant;
  /* la main mène la lumière dans le rond, puis reste là : il se remplit */
  g.indice = (k) => {
    const h = attend().find((h) => !h.va);
    if (!h || dv || (VI && tp < 2.6)) return null;
    const r = rd(h);
    return L.montre(k, r.x, r.y);
  };
  return g;
};

/* Les deux coraux : ils poussent en même temps, en miroir. Un seul doigt pour les deux, et chacun a ses rochers à contourner */
JEUX.coraux = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    fx = FX(),
    CO = [-1, 1].map((s) => ({ s, N: [], tete: null, ok: 0, l: 0, son: 0 })),
    ROC = [
      [
        [70, 0.67, 40],
        [152, 0.47, 38],
      ],
      [
        [322, 0.57, 42],
        [242, 0.4, 30],
      ],
    ].map((R) => R.map(([x, y, r]) => ({ x, y: y * H, r }))),
    PER = [
      [0, 148, 0.64],
      [0, 66, 0.4],
      [1, 262, 0.66],
      [1, 330, 0.36],
    ].map(([k, x, y]) => ({ k, x, y: y * H, l: 0, ok: 0 })),
    g = { z: { x: 0, y: 0, s: 1.36, f: "n", r: 0 }, star: { x: 200, y: H * 0.165, r: 17, vie: 0.6 }, gagne: false },
    TN = Tenue(T("Appelle-les : ils poussent ensemble."));
  let but = null,
    att = 0;
  const add = (C, x, y, pa, deco = 0) => {
    const n = { x, y, pa, k: 1, deco, t: 0, f: 0 };
    C.N.push(n);
    for (let q = pa; q; q = q.pa) q.k++;
    if (pa) pa.f++;
    return n;
  };
  for (const C of CO) {
    const x = 200 + C.s * 84;
    C.tete = add(C, x, H * 0.98, null);
    for (let i = 1; i < 8; i++) C.tete = add(C, x + Math.sin(i + C.s) * 4, H * 0.98 - i * 11, C.tete);
    C.zx = C.tete.x;
    C.zy = C.tete.y - 33;
    C.r = 0;
    C.ch = Contour(V, ROC[C.s < 0 ? 0 : 1], [], 9);
    C.gl = Glisse(C.tete, C.ch.loin);
    C.a = 0;
  }
  g.test = () => ({ N: CO[0].N, loin: CO[0].ch.loin });
  g.z.x = CO[0].zx;
  g.z.y = CO[0].zy;
  g.fixe = (c) => {
    for (const R of ROC) for (const q of R) rocher(c, q.x, q.y, q.r, q.r * 0.86, mix(p.r, p.t, 0.28), q.x);
  };
  /* où chacun va : du côté du doigt, ou à la place en miroir. Ils ne se croisent qu'en haut, à l'étoile */
  const cible = (C) => ({
      x: 200 + C.s * Math.max(but.y < g.star.y + 60 ? 0 : 12, Math.min(178, Math.abs(but.x - 200))),
      y: Math.max(g.star.y - 4, but.y),
    }),
    avance = (C) => {
      const B = cible(C),
        n = bourgeon(C.N, C.ch, B.x, B.y, (x, y, pa, deco) => add(C, x, y, pa, deco), 260);
      if (!n) return;
      C.tete = n;
      C.gl.vers(n);
      if (++C.son % 6 === 0) Son.note(((C.son / 6) % 5) + (C.s > 0 ? 2 : 0), 0.045, 0.7);
    },
    pousse = () => {
      for (const C of CO) {
        if (C.ok) continue;
        if (C.N.length > 520) C.N = C.N.filter((n) => !n.deco); /* trop touffu : les brindilles laissent la place */
        avance(C);
      }
    };
  g.demo = () => TN.actif;
  g.tenue = TN;
  g.av = () => PER.filter((q) => q.ok).length + ":" + CO.map((C) => Math.floor(C.tete.y / 50)).join();
  g.bas = (d) => {
    but = d;
    att = 0;
    TN.bas(d);
    if (!g.gagne) pousse();
  };
  g.bouge = (d) => {
    but = d;
  };
  g.haut = () => {
    but = null;
    TN.haut(TN.duree < 0.28);
    if (TN.mot()) g.mot = TN.mot();
  };
  g.maj = (dt) => {
    fx.maj(dt);
    TN.maj(dt);
    for (const C of CO) for (const n of C.N) n.t += dt;
    for (const q of PER) {
      const e = CO[q.k].tete;
      q.l = vers(q.l, q.ok, 5, dt);
      if (!q.ok && Math.hypot(e.x - q.x, e.y - q.y) < 38) {
        q.ok = 1;
        Son.note(3 + PER.filter((q) => q.ok).length, 0.13);
        fx.pop(q.x, q.y, 7, 70, 4);
        reagit(g, "ok", 0.8);
      }
    }
    if (but && !g.gagne) {
      att -= dt;
      while (att < 0) {
        att += 0.095;
        pousse();
      }
    }
    for (const C of CO) {
      if (!C.ok && Math.hypot(C.tete.x - g.star.x, C.tete.y - g.star.y) < 46) {
        C.ok = 1;
        Son.note(5 + CO.filter((C) => C.ok).length, 0.13, 1.4);
        fx.pop(C.tete.x, C.tete.y, 9, 90, 4);
        reagit(g, "ok", 1);
      }
      C.l = vers(C.l, C.ok, 4, dt);
      /* chacun glisse le long de son corail ; arrivé, il se range à côté de l'étoile */
      const e = C.gl.maj(dt),
        x0 = C.zx;
      C.a = vers(C.a, C.ok ? 1 : 0, 4, dt);
      C.zx = lerp(e.x, C.tete.x + C.s * 34, C.a);
      C.zy = lerp(e.y, C.tete.y + 7, C.a);
      C.r = vers(C.r, cl(((C.zx - x0) / Math.max(dt, 0.001)) * 0.0014, -0.3, 0.3), 6, dt);
    }
    if (CO.every((C) => C.ok) && !g.gagne) {
      g.gagne = true;
      g.long = 1.5;
    }
    Object.assign(g.z, { x: CO[0].zx, y: CO[0].zy, r: CO[0].r, f: g.gagne ? "ok" : "n" });
    g.star.vie = vers(g.star.vie, 0.55 + CO.filter((C) => C.ok).length * 0.2 + PER.filter((q) => q.ok).length * 0.05, 4, dt);
  };
  g.dessin = (c, t) => {
    for (const C of CO) {
      const S = [],
        B = [];
      for (const n of C.N) {
        if (n.pa) S.push([n.pa.x, n.pa.y, n.x, n.y, Math.min(18, (n.deco ? 1.8 : 3.4) + Math.sqrt(n.k) * 1.15)]);
        if (!n.f && n.t > 0.06) B.push([n.x, n.y, n.deco ? 5 : 8]);
      }
      ramure(c, S, B.length > 60 ? B.slice(-60) : B, C.s < 0 ? p.a : "#ff9fd0");
      if (C.l > 0.02) halo(c, C.tete.x, C.tete.y, 60, "#ffe9a6", 0.8 * C.l);
    }
    for (const q of PER) {
      halo(c, q.x, q.y, 58, "#ffe9a6", q.l);
      perle(c, q.x, q.y + Math.sin(t * 1.4 + q.x) * 2, 11, mix("#8fa6c4", "#fff4dc", q.l), q.l * 0.4);
    }
    if (but && !g.gagne) for (const C of CO) if (!C.ok) halo(c, cible(C).x, but.y, 46, "#ffffff", 0.5);
    /* démonstration : deux pousses claires montent ensemble vers la main qui reste posée */
    if (TN.actif && !but && !g.gagne) {
      const e = TN.etat();
      c.save();
      c.globalAlpha *= 0.85 * e.a;
      c.lineCap = "round";
      c.lineWidth = 9;
      c.strokeStyle = "#fff6e6";
      c.beginPath();
      for (const C of CO) {
        const B = loin(C);
        c.moveTo(C.tete.x, C.tete.y);
        c.lineTo(lerp(C.tete.x, B.x, e.q), lerp(C.tete.y, B.y, e.q));
      }
      c.stroke();
      c.restore();
    }
    /* un crabe monte sur l'autre */
    const b = CO[1];
    c.save();
    c.translate(b.zx, b.zy + 12);
    c.rotate(b.r);
    c.scale(1.15, 1.15);
    BETES.crabe(c, 1, t);
    c.restore();
    fx.dessin(c);
  };
  /* le prochain but de celui-là : sa perle la plus basse, puis l'étoile */
  const but1 = (C) => PER.find((q) => CO[q.k] === C && !q.ok && q.y < C.tete.y + 30) || g.star,
    loin = (C) => {
      const B = but1(C),
        l = Math.hypot(B.x - C.tete.x, B.y - C.tete.y) || 1,
        m = Math.min(l, 110);
      return { x: C.tete.x + ((B.x - C.tete.x) / l) * m, y: C.tete.y + ((B.y - C.tete.y) / l) * m };
    },
    guide = () => CO.filter((C) => !C.ok).sort((a, b) => b.tete.y - a.tete.y)[0] || CO[0];
  g.avant = (c) => {
    if (but || g.gagne || !TN.actif) return;
    const B = loin(guide());
    TN.main(c, B.x, B.y);
  };
  g.indice = (k) => {
    const C = guide(),
      b = but1(C),
      u = doux((k - 0.2) / 0.5);
    return { x: lerp(C.tete.x, b.x, u), y: lerp(C.tete.y, b.y, u), p: k > 0.12 && k < 0.84 ? 1 : 0 };
  };
  return g;
};
