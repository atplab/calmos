/* Aventure, la matière des décors : la pierre, le sable, la glace, le bois, la nacre. Tout est peint par le code.
   Les grains et le relief se calculent une seule fois, dans une petite image qui se répète sans couture ; ensuite, peindre une roche
   ne demande que quelques coups de pinceau. Rien ici ne se recalcule pendant qu'on joue. */
/* ---------- le grain : des nuages doux et des poussières, pour le sable, la neige, le bois ---------- */
let _grain = null;
const grain = () => {
  if (_grain) return _grain;
  const N = 256;
  _grain = toile(N, N);
  const c = _grain.getContext("2d");
  for (let i = 0; i < 150; i++) {
    const r = 6 + rnd(i + 40) ** 2 * 46,
      q = i % 2 ? "255,255,255" : "40,28,120";
    for (const dx of [-N, 0, N])
      for (const dy of [-N, 0, N]) {
        const x = rnd(i) * N + dx,
          y = rnd(i + 90) * N + dy;
        if (x < -r || y < -r || x > N + r || y > N + r) continue;
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${q},.2)`);
        g.addColorStop(0.6, `rgba(${q},.09)`);
        g.addColorStop(1, `rgba(${q},0)`);
        c.fillStyle = g;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
  }
  for (let i = 0; i < 1500; i++) {
    c.fillStyle = i % 2 ? "rgba(255,255,255,.2)" : "rgba(30,20,90,.16)";
    c.fillRect(rnd(i + 300) * N, rnd(i + 2500) * N, 0.8 + rnd(i + 4700) * 1.4, 0.8 + rnd(i + 4700) * 1.4);
  }
  return _grain;
};
/* étaler une image qui se répète, dans la forme découpée ; z = sa taille, a = sa force */
const etale = (c, im, x, y, w, h, z, a = 1, dx = 0, dy = 0) => {
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.scale(z, z);
  c.translate(-dx, -dy);
  c.fillStyle = c.createPattern(im, "repeat");
  c.fillRect(dx, dy, w / z, h / z);
  c.restore();
};
const grains = (c, x, y, w, h, z, a) => etale(c, grain(), x, y, w, h, z, a);
/* remplir le tracé en cours avec une image qui se répète, sans le découper : bien plus rapide. dx, dy = son décalage */
const tapisse = (c, im, z, a, dx = 0, dy = 0) => {
  const t = c.createPattern(im, "repeat"),
    o = c.globalAlpha;
  t.setTransform(new DOMMatrix([z, 0, 0, z, dx, dy]));
  c.globalAlpha = o * a;
  c.fillStyle = t;
  c.fill();
  c.globalAlpha = o;
};
/* une surface plane (mur, neige, sable) dans le tracé en cours : lumière du dedans, ombre au bord, grain. f = ce qu'on y peint */
const plan = (c, col, b, o = {}) => {
  const [x, y, w, h] = b,
    e = o.brut ? col : teinter(col),
    X = x + w * (o.lx ?? 0.4),
    Y = y + h * (o.ly ?? 0.2),
    g = c.createRadialGradient(X, Y, 0, X, Y, Math.max(w, h) * (o.R ?? 0.85));
  g.addColorStop(0, clair(e, o.l ?? 0.3));
  g.addColorStop(0.5, e);
  g.addColorStop(1, mix(e, o.omb || "#4a3a9a", o.om ?? 0.34));
  c.save();
  c.fillStyle = g;
  c.fill();
  c.clip();
  if (o.f) o.f(c);
  if (o.a) grains(c, x, y, w, h, o.z ?? 0.5, o.a);
  if (o.f2) o.f2(c);
  c.restore();
};

/* ---------- la roche ----------
   Un galet rond et doux, d'un seul tenant, avec une lumière dedans, jamais de noir. Sur le dessus, souvent, un tapis de mousse et ce
   qui y pousse. Ni bosses empilées, ni creux sombres, ni grappes de points : il trouvait l'ancienne roche « réalisme épeurant ». */
const COUSSINS = ["#7fe3cb", "#ff9fc6", "#ffd08a", "#c0a8ff"];
/* un coussin de corail : six perles rondes, une lueur, deux points lumineux. z = la taille d'une perle, R(k) = son hasard */
const coussin = (c, X, Y, z, h, omb, R) => {
  halo(c, X, Y, z * 5.4, h, 0.4);
  for (let k = 0; k < 6; k++) {
    const x = X + (k - 2.5) * z * 0.95 + (R(k) - 0.5) * z * 0.5,
      y = Y + z * 0.5 * Math.abs(k - 2.5) * 0.5 + (k % 2) * z * 0.85,
      t = z * (0.55 + 0.32 * R(k + 80));
    rond(c, x, y, t);
    c.fillStyle = deg(c, y - t, y + t, clair(h, 0.34), mix(h, omb, 0.4));
    c.fill();
  }
  halo(c, X - 1.3 * z, Y - 0.5 * z, z * 0.9, clair(h, 0.7), 0.95);
  halo(c, X + 0.6 * z, Y - 0.8 * z, z * 0.9, clair(h, 0.7), 0.95);
};
/* une pierre de mur, peinte comme les roches : coins ronds inégaux, un grand pan qui prend la lumière, le pied dans l'ombre.
   e = sa couleur, omb = celle de l'ombre, o.p = la force des taches pâles, o.o = celle de l'ombre du pied */
const moellon = (c, x, y, w, h, e, omb, s, o = {}) => {
  const R = (i) => rnd(s * 5.31 + i * 2.9 + 3),
    m = Math.min(w, h),
    lum = clair(e, o.l ?? 0.46),
    k = (o.o ?? 0.62) * 0.55,
    q = (i) => m * (0.32 + 0.14 * R(i));
  c.beginPath();
  c.roundRect(x, y, w, h, [q(1), q(2), q(3), q(4)]);
  const g = c.createLinearGradient(x + w * 0.4, y, x + w * 0.56, y + h);
  g.addColorStop(0, mix(e, lum, 0.62));
  g.addColorStop(0.4, mix(e, lum, 0.22));
  g.addColorStop(0.86, mix(e, omb, k));
  g.addColorStop(1, mix(e, omb, k * 0.7));
  c.fillStyle = g;
  c.fill();
  /* une seule lumière, posée en haut à gauche */
  ell(c, x + w * 0.36, y + h * 0.27, w * 0.24, h * 0.11, -0.04);
  c.fillStyle = al(clair(lum, 0.4), o.p ?? 0.26);
  c.fill();
};
/* le bord d'une roche : un galet, à peine irrégulier. Le même contour sert à la dessiner et à savoir ce qui est plein */
const galet = (c, x, y, a, b, seed) => blob(c, x, y, a, b, seed, 9, 0.085);
/* quel habit pour quelle couleur d'endroit */
const genre = (r, v, u) => (r > 190 && r + v + u > 500 && r < u + 24 ? "neige" : r > u + 8 && r > v ? (r > v * 1.45 ? "corail" : "sable") : r > v * 1.12 ? "corail" : v > u * 0.76 ? "algues" : "nuit");
let COTE = 0; /* sur une corniche : le côté de la paroi, là où rien d'autre ne pousse */
let NUE = 0; /* 1 : la roche porte déjà un personnage, elle reste sans détail */
/* une pierre qu'on prend, qu'on roule ou qui flotte : rien n'y pousse */
const nue = (...a) => {
  const n = NUE;
  NUE = 1;
  rocher(...a);
  NUE = n;
};
const Pierre = {
  peins(c, a, b, col, seed) {
    retiens(c, a, b, seed, col);
    this.lueur(c, a, b, col, seed);
    /* un détail du lieu sur un peu plus d'une roche sur deux */
    if (!NUE && Math.min(a, b) > 9 && b < a * 1.25 && rnd(seed * 1.7 + a * 0.43) < 0.68) this.pousse(c, a, b, col, seed);
  },
  /* un détail du lieu, enraciné sur l'épaule de la roche */
  pousse(c, a, b, col, seed) {
    const R = (i) => rnd(seed * 5.7 + i * 2.9),
      m = Math.min(a, b),
      z = cl(Math.max(m * 0.42, Math.min(a * 0.17, m * 0.95)) * 1.3, 6, 30),
      d = COTE || (R(1) < 0.5 ? -1 : 1),
      /* toujours sur le tapis */
      T = profilT({ a, b, seed }),
      lim = (d < 0 ? -T.L : T.D) - Math.min(a * 0.3, T.e + z * 0.2),
      X = d * Math.min(a * (a > b * 2.1 ? 0.7 : 0.5), lim),
      gens = genre(...rgb(teinter(col))),
      sur = (x, w, k, f, o) => planter(c, x, dessus({ a, b, seed }, x) ?? 0, w, k, f, o);
    if (gens === "algues")
      sur(X, z * 0.2, "#7fdc9a", (c) => {
        for (let i = 0; i < 3; i++) {
          const l = z * (i === 1 ? 1.35 : 1);
          c.save();
          c.rotate((i - 1) * 0.5);
          c.beginPath();
          c.moveTo(-z * 0.09, z * 0.1);
          c.bezierCurveTo(-z * 0.32, -l * 0.5, -z * 0.2, -l, 0, -l);
          c.bezierCurveTo(z * 0.2, -l, z * 0.32, -l * 0.5, z * 0.09, z * 0.1);
          c.closePath();
          c.fillStyle = deg(c, -l, z * 0.1, DEC ? "#a8e6a0" : "#c2f5ac", DEC ? "#2f8f7c" : "#4fb48c");
          c.fill();
          c.restore();
        }
      });
    else if (gens === "sable") {
      /* une étoile de mer couchée sur la pente, un peu vers nous */
      const x = X * 0.8,
        y = dessus({ a, b, seed }, x) + z * 0.42;
      c.save();
      c.translate(x, y);
      c.scale(1, 0.72);
      c.rotate(d * 0.35);
      halo(c, z * 0.08, z * 0.2, z * 0.95, mix(teinter(col), DEC ? PROF.P[0] : VIOLINE, 0.6), 0.6);
      branches(c, 0, 0, z * 0.42, 0.56);
      c.lineJoin = "round";
      c.lineWidth = z * 0.26;
      c.strokeStyle = c.fillStyle = deg(c, -z * 0.5, z * 0.5, "#ffb79c", "#ee8a7c");
      c.stroke();
      c.fill();
      c.restore();
    } else {
      /* de petits champignons lumineux, ou de petits coraux à houppe */
      const rose = gens === "corail";
      for (const [dx, h, k] of [
        /* le petit pousse vers l'extérieur ; s'il n'y a pas la place, il ne pousse pas : le milieu est pris */
        [Math.abs(X) + z * 0.72 > lim ? null : d * z * 0.72, 0.72, rose ? "#ffcfa0" : "#c9b4ff"],
        [0, 1.1, rose ? "#ffa9c6" : "#8ff0e4"],
      ])
        dx === null || sur(X + dx, z * 0.17, k, (c) => {
          const t = z * h * 0.78,
            l = z * 0.4 * (0.62 + 0.38 * h),
            e = DEC ? mix(k, teinter(col), 0.12) : k;
          c.beginPath();
          c.moveTo(-l * 0.44, z * 0.12);
          c.quadraticCurveTo(-l * 0.2, -t * 0.35, -l * 0.24, -t);
          c.lineTo(l * 0.24, -t);
          c.quadraticCurveTo(l * 0.2, -t * 0.35, l * 0.44, z * 0.12);
          c.closePath();
          c.fillStyle = deg(c, -t, z * 0.1, clair(e, 0.45), mix(e, teinter(col), 0.55));
          c.fill();
          halo(c, 0, -t, l * 2.4, k, 0.3);
          c.beginPath();
          if (rose)
            for (let i = 0; i <= 6; i++) {
              const q = (i / 6) * TAU,
                u = q - TAU / 12;
              i ? c.quadraticCurveTo(Math.cos(u) * l * 1.22, -t - l * 0.4 + Math.sin(u) * l * 1.05, Math.cos(q) * l, -t - l * 0.4 + Math.sin(q) * l * 0.86) : c.moveTo(l, -t - l * 0.4);
            }
          else {
            c.ellipse(0, -t, l, l * 0.95, 0, PI, TAU);
            c.ellipse(0, -t, l, l * 0.28, 0, 0, PI);
          }
          c.closePath();
          c.fillStyle = deg(c, -t - l, -t + l * 0.3, clair(e, 0.6), e);
          c.fill();
        });
    }
  },
  /* une lumière dedans, comme les méduses : le coeur est clair, le bord plus coloré */
  lueur(c, a, b, col, seed) {
    const F = 0.62, /* sa force : assez pour adoucir, pas assez pour attirer l'oeil */
      m = Math.min(a, b),
      R = (i) => rnd(seed * 7.13 + i * 3.7),
      e = sat(clair(teinter(col), DEC ? 0.14 : 0.12), DEC ? 1.85 : 1.3),
      coeur = mix(clair(sat(e, 1.5), 0.52), "#ffe2b8", 0.16),
      d = R(1) < 0.5 ? -1 : 1;
    halo(c, 0, 0, Math.max(a, b) * 1.45, clair(e, 0.3), (DEC ? 0.34 : 0.4) * F * F);
    galet(c, 0, 0, a, b, seed);
    c.save();
    c.fillStyle = mix(e, DEC ? PROF.P[0] : VIOLINE, 0.12);
    c.fill();
    c.clip();
    for (const [x, y, p, q, f] of [
      [d * a * 0.1, b * 0.1, a * 1.12, b * 1.1, 0.6],
      [d * a * 0.22, b * 0.2, a * 0.7, b * 0.72, 0.62],
    ]) {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, al(coeur, f * F));
      g.addColorStop(0.45, al(coeur, f * F * 0.5));
      g.addColorStop(1, al(coeur, 0));
      c.save();
      c.translate(x, y);
      c.scale(p, q);
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    /* quelques poussières de lumière qui dorment dedans, jamais rangées */
    const N = Math.floor(R(50) * 3);
    for (let i = 0; i < N; i++) {
      const q = R(i + 9) * TAU,
        k = 0.25 + 0.5 * R(i + 19);
      halo(c, d * a * 0.22 + Math.cos(q) * k * a * 0.7, b * 0.16 + Math.sin(q) * k * b * 0.7, m * (0.06 + 0.12 * R(i + 29) ** 2), "#fff6da", 0.8);
    }
    /* l'épaule du dessus reste claire et fondue, sans liseré */
    galet(c, 0, 0, a, b, seed);
    c.strokeStyle = deg(c, -b, b * 0.2, al(clair(e, 0.7), 0.062), al(e, 0));
    for (let k = 0.04; k < 0.5; k += 0.045) {
      c.lineWidth = m * k;
      c.stroke();
    }
    c.restore();
  },
};

/* ---------- ce qui pousse sur une roche ----------
   Les dernières roches peintes sont retenues : une plante cherche celle qui est sous son pied, et sort de son tapis de mousse. */
const SOUS = [];
const repere = (c) => (c.repere ? c.repere() : c.getTransform());
const retiens = (c, a, b, seed, col) => {
  SOUS.push({ c: c.canvas, m: repere(c), a, b, seed, col, d: DEC, L: null });
  if (SOUS.length > 240) SOUS.splice(0, 80);
};
const sommet = (L, x) => {
  let y = null;
  for (let i = 0; i < L.length; i++) {
    const p = L[i],
      q = L[(i + 1) % L.length];
    if ((p[0] - x) * (q[0] - x) > 0 || p[0] === q[0]) continue;
    const v = p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]);
    if (y === null || v < y) y = v;
  }
  return y;
};
/* le dessus de la roche à cette abscisse, dans son repère */
const dessus = (r, x) => {
  if (!r.L) {
    const Q = contour(0, 0, r.a, r.b, r.seed, 9, 0.085);
    r.L = [];
    for (let i = 0; i < 9; i++) {
      const p = Q[(i + 8) % 9],
        q = Q[i],
        n = Q[(i + 1) % 9];
      for (let j = 0; j < 14; j++) {
        const t = j / 14,
          u = 1 - t;
        r.L.push([
          (u * u * (p[0] + q[0])) / 2 + 2 * u * t * q[0] + (t * t * (q[0] + n[0])) / 2,
          (u * u * (p[1] + q[1])) / 2 + 2 * u * t * q[1] + (t * t * (q[1] + n[1])) / 2,
        ]);
      }
    }
  }
  /* le haut de la roche, relevé une fois tous les centièmes : le tapis le demande des centaines de fois */
  if (!r.H) r.H = Array.from({ length: 101 }, (_, i) => sommet(r.L, (i / 50 - 1) * r.a));
  const k = (x / r.a + 1) * 50,
    i = Math.floor(k),
    p = r.H[i],
    q = r.H[i + 1];
  return i < 4 || i > 95 || p == null || q == null ? sommet(r.L, x) : p + (q - p) * (k - i);
};
const rocheSous = (c, x, y) => {
  const T = repere(c),
    P = T.transformPoint(new DOMPoint(x, y));
  for (let i = SOUS.length - 1; i >= 0; i--) {
    const r = SOUS[i];
    if (r.c !== c.canvas) continue;
    const q = r.m.inverse().transformPoint(P);
    if (Math.abs(q.x) > r.a * 0.98) continue;
    const Y = dessus(r, cl(q.x, -r.a * 0.8, r.a * 0.8));
    if (Y === null || q.y - Y > r.b * 0.75 || Y - q.y > 6 + r.b * 0.3) continue;
    return { r, X: q.x, T };
  }
  return null;
};
/* ---------- le tapis de mousse ----------
   Un seul par roche, d'un bout à l'autre du dessus : il suit son bord, plus épais ici, plus mince là, avec quelques brins. Tout ce qui
   pousse sur la roche sort de ce tapis-là. Il ne dépend que de la roche : repeint par-dessus un pied, il tombe pile au même endroit,
   et le pied disparaît dedans sans la moindre couture. */
const MOUSSES = {
  algues: ["#8fe08f", "#b9e77f"],
  corail: ["#ffb0c8", "#ffc3a6"],
  sable: ["#ffe3a8", "#e9e79a"],
  neige: ["#ffffff", "#e6fbff"],
  nuit: ["#7fe3b8", "#86dfd6"],
};
const profilT = (r) => {
  if (r.T) return r.T;
  const { a, b, seed } = r,
    R = (i) => rnd(seed * 4.7 + a * 0.13 + i * 3.3),
    e = cl(Math.min(a, b) * 0.4, 4.5, b > a * 0.45 ? 8.5 : 11),
    /* sur une roche haute et ronde, il reste sur le dessus ; sur une corniche, il va presque aux deux bouts */
    g = b > a * 0.45 || a > 88 ? 0.64 : 0.8,
    L = -a * (g + 0.14 * R(1)),
    D = a * (g + 0.14 * R(2)),
    env = (x) => Math.max(0, Math.sin(cl((x - L) / (D - L), 0, 1) * PI)) ** 0.34,
    onde = (x, k) => 0.5 + 0.27 * Math.sin((x / a) * (3.1 + 1.4 * R(k)) + R(k + 1) * TAU) + 0.23 * Math.sin(x / (e * (0.95 + 0.5 * R(k + 2))) + R(k + 3) * TAU);
  return (r.T = {
    L,
    D,
    e,
    R,
    /* le bord du dessus, un rien au-dessus de la pierre, et celui du dessous */
    h: (x) => (dessus(r, x) ?? 0) - e * 0.2 * env(x) * (0.5 + onde(x, 20)),
    b: (x) => (dessus(r, x) ?? 0) + e * env(x) * (0.42 + 0.75 * onde(x, 10)),
  });
};
/* une courbe toute lisse, par des points réguliers, de x0 à x1 */
const filT = (c, f, x0, x1, pas, suite) => {
  const n = Math.max(3, Math.round(Math.abs(x1 - x0) / pas)),
    X = (i) => x0 + ((x1 - x0) * i) / n;
  c[suite ? "lineTo" : "moveTo"](x0, f(x0));
  for (let i = 1; i < n; i++) c.quadraticCurveTo(X(i), f(X(i)), (X(i) + X(i + 1)) / 2, (f(X(i)) + f(X(i + 1))) / 2);
  c.lineTo(x1, f(x1));
};
/* un brin court, au bout rond. s = 1 : il monte, -1 : il retombe ; p = où va sa pointe. Tourné dans le même sens que le tapis, pour
   s'y fondre */
const brinT = (c, x, y, l, w, p, s) => {
  c.moveTo(x - s * w, y + s * w);
  c.quadraticCurveTo(x - s * w + p * 0.3, y - s * l * 0.62, x + p - s * w * 0.3, y - s * l);
  c.quadraticCurveTo(x + p + s * w * 0.5, y - s * l * 1.06, x + p + s * w * 0.5, y - s * l * 0.86);
  c.quadraticCurveTo(x + s * w + p * 0.4, y - s * l * 0.4, x + s * w, y + s * w);
};
/* de x0 à x1 : le tapis entier, ou le bout qu'on repasse devant un pied ; les brins y restent aux mêmes places */
const formeT = (c, r, dy, x0, x1) => {
  const T = profilT(r),
    { L, D, e, R } = T,
    pas = (D - L) / Math.round((D - L) / cl(e * 0.55, 2.4, 6)),
    g = (x) => L + Math.round((x - L) / pas) * pas,
    A = g(Math.max(L, x0)),
    B = g(Math.min(D, x1)),
    z = e * 0.3;
  c.beginPath();
  filT(c, (x) => T.h(x) + dy, A, B, pas);
  filT(c, (x) => T.b(x) + dy, B, A, pas, 1);
  c.closePath();
  /* l'herbe : serrée et douce, plus haute par endroits, couchée comme la pente */
  for (let i = Math.ceil((A - L) / z) + 1; L + i * z < B - z; i++) {
    const x = L + i * z + z * 0.5 * (R(i) - 0.5),
      k = Math.min(1, (x - L) / (e * 2.4), (D - x) / (e * 2.4)),
      q = 0.5 + 0.5 * Math.sin((x / e) * 0.62 + R(7) * 9),
      l = e * k * (0.06 + 0.3 * q * q + 0.14 * R(i + 300)),
      m = (T.h(x + 2) - T.h(x - 2)) / 4;
    brinT(c, x, T.h(x) + dy + e * 0.08, l, e * 0.19, l * (m * 0.8 + 0.6 * (R(i + 600) - 0.5)), 1);
    if (R(i + 900) < 0.18) brinT(c, x, T.b(x) + dy - e * 0.1, e * k * (0.12 + 0.24 * R(i + 1200)), e * 0.18, e * 0.14 * (R(i + 1500) - 0.5), -1);
  }
};
const teintT = (r) => {
  const g = MOUSSES[genre(...rgb(teinter(r.col)))],
    e = sat(clair(teinter(r.col), DEC ? 0.14 : 0.12), DEC ? 1.85 : 1.3),
    t = mix(g[0], g[1], rnd(r.seed * 2.3 + r.a) * 0.7),
    m = mix(DEC ? mix(teinter(t), t, 0.68) : t, e, 0.17);
  /* l'ombre reste dans la couleur de la roche : jamais de bleu sous du vert */
  return { m, haut: clair(m, 0.34), bas: mix(m, fonce(e, 0.12), 0.5), omb: fonce(sat(e, 1.15), 0.42) };
};
/* le tapis lui-même, dans le repère de la roche */
const tapisT = (c, r, x0 = -1e4, x1 = 1e4) => {
  const T = profilT(r),
    { L, D, e, R } = T,
    k = teintT(r);
  c.save();
  formeT(c, r, 0, x0, x1);
  c.fillStyle = k.m;
  c.fill();
  c.clip();
  c.lineJoin = c.lineCap = "round";
  /* le dessous se fond vers la roche, le dessus prend la lumière */
  for (const [f, col, W] of [
    [(x) => T.b(x) + e * 0.12, k.bas, [1.5, 1.05, 0.62]],
    [(x) => T.h(x) - e * 0.25, k.haut, [1.5, 1, 0.6]],
  ]) {
    c.beginPath();
    filT(c, f, L, D, 5);
    c.strokeStyle = al(col, 0.36);
    for (const w of W) {
      c.lineWidth = e * w;
      c.stroke();
    }
  }
  /* de petits brins clairs dans l'épaisseur */
  c.beginPath();
  for (let i = 1, z = e * 0.62; L + i * z < D - e * 0.6; i++) {
    const x = L + (i + 0.6 * R(i + 50)) * z,
      y = lerp(T.h(x), T.b(x), 0.25 + 0.5 * R(i + 250)),
      p = e * 0.3 * (R(i + 90) - 0.5);
    if (x < x0 - e || x > x1 + e) continue;
    c.moveTo(x, y);
    c.quadraticCurveTo(x, y - e * 0.12, x + p, y - e * (0.16 + 0.14 * R(i + 30)));
  }
  c.lineWidth = e * 0.12;
  c.strokeStyle = al(k.haut, 0.32);
  c.stroke();
  c.restore();
};
/* un tracé de roche, sans commencer ni finir le chemin en cours */
const bordT = (c, r) => {
  const Q = contour(0, 0, r.a, r.b, r.seed, 9, 0.085);
  c.moveTo((Q[8][0] + Q[0][0]) / 2, (Q[8][1] + Q[0][1]) / 2);
  Q.forEach((p, i) => c.quadraticCurveTo(p[0], p[1], (p[0] + Q[(i + 1) % 9][0]) / 2, (p[1] + Q[(i + 1) % 9][1]) / 2));
  c.closePath();
};
const passe = (c, M) => c.transform(M.a, M.b, M.c, M.d, M.e, M.f);
/* se mettre dans le repère de la roche, derrière les roches peintes après elle */
const chezR = (c, r) => {
  const I = repere(c).inverse();
  if (r.m) {
    for (let i = SOUS.indexOf(r) + 1; i > 0 && i < SOUS.length; i++) {
      const q = SOUS[i];
      if (q.c !== r.c || Math.abs(q.m.e - r.m.e) > (q.a + r.a) * Math.hypot(r.m.a, r.m.b) || Math.abs(q.m.f - r.m.f) > (q.b + r.b) * Math.hypot(r.m.a, r.m.b) * 1.3) continue;
      const M = I.multiply(q.m);
      c.save();
      passe(c, M);
      c.beginPath();
      c.rect(-4e3, -4e3, 8e3, 8e3);
      bordT(c, q);
      c.restore();
      c.clip("evenodd");
    }
    passe(c, I.multiply(r.m));
  } else c.translate(r.x, r.y);
};
const cleT = (r) => `${r.a.toFixed(1)}|${r.b.toFixed(1)}|${r.seed}|`;
/* un petit groupe, large de 2 l : où mettre son milieu pour qu'il tienne en entier sur le tapis */
const centreT = (c, x, y, l) => {
  const q = SOLIDE || ST !== "lueurs" ? null : rocheSous(c, x, y);
  if (!q) return x;
  const T = profilT(q.r),
    A = T.L + l + T.e,
    B = T.D - l - T.e;
  return x + ((A > B ? (A + B) / 2 : cl(q.X, A, B)) - q.X);
};
/* poser le tapis d'une roche, une seule fois, avec son ombre sur la pierre */
const moussu = (c, r) => {
  if (r.fait) return;
  r.fait = 1;
  c.save();
  chezR(c, r);
  const f = (c) => {
    const { e, L, D, b } = profilT(r);
    c.save();
    galet(c, 0, 0, r.a, r.b, r.seed);
    c.clip();
    c.beginPath();
    filT(c, (x) => b(x) + e * 0.1, L + e * 0.6, D - e * 0.6, 5);
    c.lineCap = "round";
    c.strokeStyle = al(teintT(r).omb, 0.13);
    for (const w of [1.5, 1.05, 0.7, 0.4]) {
      c.lineWidth = e * w;
      c.stroke();
    }
    c.restore();
    tapisT(c, r);
  };
  DEC ? f(c) : peau(c, "tapis" + cleT(r), r.col, [-r.a * 1.1, -r.b * 1.3, r.a * 2.2, r.b * 2], f);
  c.restore();
};
const mousser = (c) => ST === "lueurs" && !SOLIDE && SOUS.length && moussu(c, SOUS[SOUS.length - 1]);
/* le même tapis, repassé devant un pied : son bord fait des brins inégaux */
const devantT = (r, X, Y, x0, x1) => (c) => {
  const T = profilT(r),
    { e } = T,
    t = (x) => lerp(T.h(x), T.b(x), 0.34);
  c.save();
  c.beginPath();
  c.moveTo(x0, Y + r.b * 2);
  filT(c, t, x0, x1, 3, 1);
  c.lineTo(x1, Y + r.b * 2);
  c.closePath();
  for (let x = x0 + e * 0.1, i = Math.round(X); x < x1; i++, x += e * (0.2 + 0.24 * rnd(i * 1.7 + 5)))
    brinT(c, x, t(x) + e * 0.05, e * (0.3 + 0.5 * rnd(i * 2.9 + 8)), e * 0.13, e * 0.34 * (rnd(i * 3.7) - 0.5), 1);
  c.clip();
  tapisT(c, r, x0 - e, x1 + e);
  c.restore();
};
/* une plante qui bouge devant une roche déjà peinte : sa place, son trou et sa touffe ne se calculent qu'une fois */
const VIFS = new Map();
const planterVif = (c, x, w, f, g, o) => {
  const cle = g.slice(2).join("|") + "|" + (x - g[0]).toFixed(1) + "|" + w + "|" + (o.n ?? 0.6) + "|" + (o.large || 1);
  let p = VIFS.get(cle);
  if (!p) {
    const r = { x: 0, y: 0, a: g[2], b: g[3], col: g[4], seed: g[5], fait: 1 };
    DEC = 1;
    const T = profilT(r),
      { e } = T,
      m = Math.min(r.a * 0.3, e + w),
      X = cl(x - g[0], T.L + m, T.D - m),
      Y = dessus(r, X) ?? 0,
      k = Math.min(r.a * 0.12, 7),
      s = Math.max(w * (o.large || 1), 3) * 1.9 + e * 0.5,
      x0 = Math.max(T.L, X - s),
      x1 = Math.min(T.D, X + s),
      S = s * 1.7,
      trou = new Path2D();
    trou.rect(-4e3, -4e3, 8e3, 8e3);
    filT(trou, (x) => lerp(dessus(r, cl(x, -r.a * 0.97, r.a * 0.97)) ?? Y, T.b(x), 0.7), X - S, X + S, 5);
    trou.lineTo(X + S, Y + r.b * 2);
    trou.lineTo(X - S, Y + r.b * 2);
    trou.closePath();
    const h = Math.min(T.h(x0), T.h(X), T.h(x1)) - e;
    p = {
      col: r.col,
      trou,
      X,
      Y: Y + Math.min(e * 0.5, (T.b(X) - Y) * 0.7),
      a: cl(Math.atan2((dessus(r, X + k) ?? Y) - (dessus(r, X - k) ?? Y), 2 * k), -0.9, 0.9) * (o.n ?? 0.6),
      cle: "touffe" + cleT(r) + Math.round(X) + "|" + Math.round(s) + "|",
      b: [x0 - 2, h, x1 - x0 + 4, Math.max(T.b(x0), T.b(X), T.b(x1)) + e * 1.4 - h],
      devant: devantT(r, X, Y, x0, x1),
    };
    DEC = 0;
    VIFS.size > 300 && VIFS.clear();
    VIFS.set(cle, p);
  }
  c.save();
  c.translate(g[0], g[1]);
  c.save();
  c.clip(p.trou, "evenodd");
  c.translate(p.X, p.Y);
  c.rotate(p.a);
  PIEDS = 0;
  f(c);
  PIEDS = 1;
  c.restore();
  DEC = 1;
  peau(c, p.cle, p.col, p.b, p.devant);
  DEC = 0;
  c.restore();
};
let PIEDS = 1; /* 0 : la plante est enracinée, pas besoin de socle */
/* w = la demi-largeur du pied ; f(c) dessine la plante, son pied en 0,0. o.n = la part de la pente qu'elle suit.
   o.roche = [x, y, a, b, col, seed], quand la plante bouge toute seule devant une roche déjà peinte dans le décor */
const planter = (c, x, y, w, col, f, o = {}) => {
  const g = o.roche,
    lu = !SOLIDE && ST === "lueurs";
  if (g && lu && !DEC) return planterVif(c, x, w, f, g, o);
  const q = !lu ? null : g ? { r: { x: g[0], y: g[1], a: g[2], b: g[3], col: g[4], seed: g[5], fait: 1 }, X: x - g[0], T: repere(c) } : rocheSous(c, x, y);
  if (!q) {
    c.save();
    c.translate(x, y);
    f(c);
    return c.restore();
  }
  const { r } = q,
    d0 = DEC;
  if (g) DEC = 1;
  const T = profilT(r),
    { e } = T,
    X = cl(q.X, T.L + Math.min(r.a * 0.3, e + w), T.D - Math.min(r.a * 0.3, e + w)),
    Y = dessus(r, X) ?? 0,
    k = Math.min(r.a * 0.12, 7),
    M = r.m ? q.T.inverse().multiply(r.m) : new DOMMatrix([1, 0, 0, 1, r.x, r.y]),
    P = M.transformPoint(new DOMPoint(X, Y + Math.min(e * 0.5, (T.b(X) - Y) * 0.7))),
    a = cl(Math.atan2((dessus(r, X + k) ?? Y) - (dessus(r, X - k) ?? Y), 2 * k) + Math.atan2(M.b, M.a), -0.9, 0.9),
    s = Math.max(w * (o.large || 1), 3) * 1.9 + e * 0.5,
    x0 = Math.max(T.L, X - s),
    x1 = Math.min(T.D, X + s);
  moussu(c, r);
  c.save();
  /* rien ne ressort sous le tapis */
  c.save();
  chezR(c, r);
  c.beginPath();
  c.rect(-4e3, -4e3, 8e3, 8e3);
  const S = s * 1.7;
  filT(c, (x) => lerp(dessus(r, cl(x, -r.a * 0.97, r.a * 0.97)) ?? Y, T.b(x), 0.7), X - S, X + S, 5);
  c.lineTo(X + S, Y + r.b * 2);
  c.lineTo(X - S, Y + r.b * 2);
  c.closePath();
  c.restore();
  c.clip("evenodd");
  c.translate(P.x, P.y);
  c.rotate(a * (o.n ?? 0.6));
  DEC = d0;
  PIEDS = 0;
  f(c);
  PIEDS = 1;
  if (g) DEC = 1;
  c.restore();
  const devant = devantT(r, X, Y, x0, x1);
  c.save();
  chezR(c, r);
  if (d0) devant(c);
  else {
    const h = Math.min(T.h(x0), T.h(X), T.h(x1)) - e;
    peau(c, "touffe" + cleT(r) + Math.round(X) + "|" + Math.round(s) + "|", r.col, [x0 - 2, h, x1 - x0 + 4, Math.max(T.b(x0), T.b(X), T.b(x1)) + e * 1.4 - h], devant);
  }
  c.restore();
  DEC = d0;
};

/* ---------- la feutrine de la laine : des fibres, un dessus plus clair ----------
   dans le tracé en cours ; de près, les fibres gardent la même taille à l'écran */
let _fibres = null;
const fibres = () => {
  if (_fibres) return _fibres;
  const N = 200;
  _fibres = toile(N, N);
  const c = _fibres.getContext("2d");
  c.lineCap = "round";
  for (let i = 0; i < 2600; i++) {
    const x = rnd(i) * N,
      y = rnd(i + 3100) * N,
      a = rnd(i + 6200) * TAU,
      l = 3 + 8 * rnd(i + 9300);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 1.5, y + Math.sin(a) * l * 0.5 - 1.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    c.lineWidth = 0.5 + 0.6 * rnd(i + 5);
    c.strokeStyle = i % 2 ? "rgba(255,255,255,.2)" : "rgba(30,14,80,.15)";
    c.stroke();
  }
  return _fibres;
};
const feutrine = (c) => {
  const m = c.getTransform(),
    g = c.createLinearGradient(-90, -200, 60, 200);
  g.addColorStop(0, "rgba(255,255,255,.26)");
  g.addColorStop(0.45, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(50,20,110,.34)");
  c.fillStyle = g;
  c.fill();
  tapisse(c, fibres(), 0.42 / 2 ** Math.max(0, Math.round(Math.log2(Math.hypot(m.a, m.b) / K / 1.1))), 1);
};

/* ---------- un cristal de glace : trois faces, des veines, et un reflet au pied ---------- */
const cristalPeint = (c, X, Y, h, w) => {
  const F = (L, a, b) => {
      facettes(c, L);
      const g = c.createLinearGradient(0, Y - h, 0, Y);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      c.fillStyle = g;
      c.fill();
    },
    A = [X - w, Y],
    B = [X - w * 0.7, Y - h * 0.72],
    C = [X - w * 0.1, Y - h],
    D = [X + w * 0.75, Y - h * 0.62],
    E = [X + w, Y],
    M = [X + w * 0.1, Y - h * 0.56],
    N = [X + w * 0.1, Y];
  F([A, B, C, D, E], "#aee6fb", "#2f7fc4");
  F([A, B, C, [X - w * 0.34, Y - h * 0.6], [X - w * 0.4, Y]], "#e6fbff", "#58b0e2");
  F([C, M, N, E, D], "#5fb4ea", "#1f5fae");
  F([C, D, [X + w * 0.4, Y - h * 0.5], M], "#d0f2ff", "#6fc0ec");
  facettes(c, [A, B, C, D, E]);
  c.save();
  c.clip();
  grains(c, X - w, Y - h, w * 2, h, 0.3, 0.75);
  c.lineWidth = 1;
  c.strokeStyle = "rgba(240,252,255,.65)";
  c.beginPath();
  for (const [a, b] of [
    [C, M],
    [M, N],
    [C, [X - w * 0.34, Y - h * 0.6]],
    [
      [X - w * 0.34, Y - h * 0.6],
      [X - w * 0.4, Y],
    ],
  ]) {
    c.moveTo(...a);
    c.lineTo(...b);
  }
  c.stroke();
  const g = c.createLinearGradient(0, Y - h * 0.3, 0, Y);
  g.addColorStop(0, "rgba(30,70,170,0)");
  g.addColorStop(1, "rgba(30,70,170,.45)");
  c.fillStyle = g;
  c.fillRect(X - w, Y - h * 0.3, w * 2, h * 0.3);
  c.restore();
};

/* ---------- une planche de bois flotté, dans le tracé en cours ---------- */
const plancheBois = (c, col, x0, x1, y) => {
  chair(c, col, [x0, y - 8, x1 - x0, 18], {
    lx: 0.4,
    ly: 0.1,
    l: 0.45,
    om: 0.55,
    g: 0,
    ep: 16,
    f(c) {
      c.lineCap = "round";
      for (let i = 0; i < 5; i++) {
        const yy = y - 5.4 + i * 2.7;
        c.beginPath();
        c.moveTo(x0 + 3, yy);
        for (let x = x0 + 3; x < x1; x += 12) c.quadraticCurveTo(x + 6, yy + (rnd(x + i) - 0.5) * 2.6, x + 12, yy + (rnd(x * 2 + i) - 0.5) * 1.2);
        c.lineWidth = i % 2 ? 0.7 : 1.1;
        c.strokeStyle = i % 2 ? "rgba(255,250,230,.45)" : "rgba(110,60,60,.28)";
        c.stroke();
      }
      for (let x = x0 + 26; x < x1 - 12; x += 47) {
        ell(c, x, y + 1, 4, 2.2);
        c.lineWidth = 1;
        c.strokeStyle = "rgba(110,60,60,.45)";
        c.stroke();
      }
      grains(c, x0, y - 8, x1 - x0, 18, 0.2, 0.25);
    },
  });
};

/* ---------- la nacre d'un cadre, dans le tracé en cours : des reflets roses, verts et bleus qui se suivent ---------- */
const nacre = (c, col, b) =>
  chair(c, col, b, {
    lx: 0.3,
    ly: 0.05,
    l: 0.55,
    om: 0.42,
    g: 0.25,
    ep: 60,
    n: [0.3, 0.16],
    f(c) {
      const g = c.createLinearGradient(b[0], b[1], b[0] + b[2], b[1] + b[3]);
      ["255,214,232", "190,236,232", "206,196,255", "255,226,206", "176,214,255", "255,200,230", "190,236,232", "206,196,255"].forEach((q, i, L) =>
        g.addColorStop(i / (L.length - 1), `rgba(${q},.42)`),
      );
      c.fillStyle = g;
      c.fillRect(b[0] - 24, b[1] - 24, b[2] + 48, b[3] + 48);
      grains(c, b[0] - 24, b[1] - 24, b[2] + 48, b[3] + 48, 0.4, 0.14);
    },
  });
