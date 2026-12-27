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
   Peinte comme les coraux et les coquillages : de grands creux aux bords fondus, une lumière douce qui vient du dessus, l'ombre dans la
   couleur du chapitre (PROF, lueurs.js), et sur le dessus quelques coussins de corail et de petits points lumineux. Ni grain ni fissure :
   une matière de photo jurerait avec tout le reste. */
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
    k = o.o ?? 0.62,
    q = (i) => m * (0.26 + 0.2 * R(i));
  c.beginPath();
  c.roundRect(x, y, w, h, [q(1), q(2), q(3), q(4)]);
  const g = c.createLinearGradient(x + w * 0.4, y, x + w * 0.56, y + h);
  g.addColorStop(0, mix(e, lum, 0.7));
  g.addColorStop(0.36, mix(e, lum, 0.2));
  g.addColorStop(1, mix(e, omb, k));
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < 2; i++) {
    const X = x + w * (i ? 0.78 : 0.3) + (R(i + 6) - 0.5) * w * 0.2,
      Y = y + h * (i ? 0.72 : 0.5),
      a = w * (i ? 0.34 : 0.4),
      b = h * (i ? 0.42 : 0.5),
      l = c.createLinearGradient(X - a * 0.2, Y - b, X + a * 0.2, Y + b * 0.8);
    l.addColorStop(0, al(lum, i ? 0.24 : 0.4));
    l.addColorStop(0.5, al(lum, i ? 0.08 : 0.12));
    l.addColorStop(1, al(lum, 0));
    blob(c, X, Y, a, b, s * 3 + i, 7, 0.2);
    c.fillStyle = l;
    c.fill();
  }
  if (o.p !== 0)
    for (let i = 0; i < 2; i++) {
      const t = m * (0.04 + 0.05 * R(i + 12));
      ell(c, x + w * (0.16 + 0.68 * R(i + 14)), y + h * (0.3 + 0.5 * R(i + 16)), t * 1.3, t, 0.3);
      c.fillStyle = al(lum, o.p ?? 0.26);
      c.fill();
    }
  c.restore();
};
const Pierre = {
  /* son milieu en 0,0 */
  peins(c, a, b, col, seed) {
    const m = Math.min(a, b),
      R = (i) => rnd(seed * 7.13 + i * 3.7),
      e = sat(teinter(col), DEC && PROF !== PROF0 ? 1 : 1.16),
      lum = clair(e, DEC ? 0.46 : 0.54),
      omb = mix(e, DEC ? PROF.P[0] : VIOLINE, DEC ? 0.5 : 0.55),
      f = () => blob(c, 0, 0, a, b, seed);
    f();
    const g = c.createLinearGradient(-a * 0.1, -b, a * 0.08, b);
    g.addColorStop(0, mix(e, lum, 0.62));
    g.addColorStop(0.34, mix(e, lum, 0.2));
    g.addColorStop(0.7, mix(e, omb, 0.5));
    g.addColorStop(1, omb);
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    /* de grands pans, du fond vers l'avant : chacun prend la lumière sur le dessus, et son pied fond dans l'ombre */
    const n = Math.max(2, Math.round((a / b) * 0.8 + 0.4)),
      pans = [];
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < n + (n < 3 ? k : 0); i++) {
        const u = i + k * 9;
        pans.push([
          -a + ((2 * a) / n) * (i + (k ? (n < 3 ? 0 : 0.9) : 0.45) + (R(u) - 0.5) * 0.5),
          b * (k ? 0.5 : -0.12) + (R(u + 20) - 0.5) * b * 0.24,
          (a / n) * (1.08 + 0.4 * R(u + 40)),
          b * (0.62 + 0.2 * R(u + 60)),
          u,
          k,
        ]);
      }
    for (const [x, y, w, h, u, k] of pans) {
      /* le creux derrière lui, large et doux : une seule ombre, en couronne */
      const z = 1 + (m * 0.24) / Math.min(w, h),
        o = c.createRadialGradient(0, 0, 0.72, 0, 0, z);
      o.addColorStop(0, al(omb, 0.1));
      o.addColorStop((0.98 - 0.72) / (z - 0.72), al(omb, 0.42));
      o.addColorStop(1, al(omb, 0));
      c.save();
      c.translate(x, y);
      c.scale(w, h);
      c.fillStyle = o;
      c.fillRect(-z, -z, z * 2, z * 2);
      c.restore();
      blob(c, x, y, w, h, seed * 3 + u, 7, 0.2);
      const q = c.createLinearGradient(x - w * 0.25, y - h, x + w * 0.2, y + h * 0.8);
      q.addColorStop(0, al(lum, k ? 0.36 : 0.56));
      q.addColorStop(0.42, al(mix(e, lum, 0.3), k ? 0.26 : 0.36));
      q.addColorStop(1, al(omb, 0));
      c.fillStyle = q;
      c.fill();
    }
    /* tout le dessous s'en va dans l'ombre du chapitre */
    const d = c.createLinearGradient(0, -b * 0.1, 0, b);
    d.addColorStop(0, al(omb, 0));
    d.addColorStop(1, al(omb, 0.72));
    c.fillStyle = d;
    c.fillRect(-a * 1.2, -b * 0.1, a * 2.4, b * 1.4);
    /* quelques taches pâles, comme sur les coquilles */
    for (let i = 0; i < n + 1; i++) {
      ell(c, (R(i + 80) - 0.5) * a * 1.5, (R(i + 90) - 0.55) * b * 0.9, m * (0.05 + 0.07 * R(i + 100)), m * (0.035 + 0.05 * R(i + 100)), 0.3);
      c.fillStyle = al(lum, 0.22);
      c.fill();
    }
    /* la lumière glisse sur le bord du dessus, sans trait */
    f();
    const l = c.createLinearGradient(0, -b, 0, b * 0.3);
    l.addColorStop(0, al(clair(lum, 0.35), 0.19));
    l.addColorStop(1, al(lum, 0));
    c.strokeStyle = l;
    for (let k = 0.04; k < 0.33; k += 0.06) {
      c.lineWidth = m * k;
      c.stroke();
    }
    c.restore();
    /* un ou deux coussins de corail, posés sur le dessus, avec leur petite lumière */
    const Q = contour(0, 0, a, b, seed);
    for (let i = 5, n1 = 0; i < 9 && n1 < 2; i++) {
      const p = Q[i],
        q = Q[(i + 1) % 9],
        u = 0.3 + 0.4 * R(i + 130),
        X = lerp(p[0], q[0], u) * 0.84,
        Y = lerp(p[1], q[1], u) * 0.8;
      if (R(i + 120) < 0.55 || Y > -b * 0.36) continue;
      n1++;
      const h = mix(teinter(COUSSINS[Math.floor(R(i + 140) * 4)]), e, DEC ? 0.18 : 0.06),
        z = cl(m * 0.095, 1.5, 4.6);
      coussin(c, X, Y, z, h, omb, (k) => R(i * 9 + k + 150));
    }
  },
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
