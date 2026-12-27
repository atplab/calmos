/* Aventure, le Gardien du Regret (chapitre 3) : un escargot de mer qui traîne une coquille gonflée de « si seulement ».
   La décoincer, la vider dans le courant, puis regarder les morceaux autrement. Son dessin, son combat et sa scène d'avant. */
/* ---------- la coquille ---------- l'ouverture est à gauche, en bas : son corps en sort */
const OUV = { x: -0.6, y: 0.27, a: 0.36, b: 0.56, r: 0.16 };
const ouverture = (c, k = 1) => c.ellipse(OUV.x, OUV.y, OUV.a * k, OUV.b * k, OUV.r, 0, TAU);
const tourConque = (c) => {
  c.beginPath();
  c.moveTo(-0.62, 0.86);
  c.bezierCurveTo(-0.1, 1.02, 0.62, 0.92, 0.9, 0.46);
  c.bezierCurveTo(1.16, 0.02, 1.02, -0.52, 0.7, -0.78);
  c.bezierCurveTo(0.34, -1.06, -0.3, -1, -0.62, -0.62);
  c.bezierCurveTo(-0.92, -0.42, -1.02, -0.1, -0.96, 0.3);
  c.bezierCurveTo(-0.94, 0.6, -0.84, 0.8, -0.62, 0.86);
  c.closePath();
};
/* la conque sans contour clair, dans un rayon de 1 : ses tours sont en creux, son bord est nacré */
function conqueF(c, col) {
  const nuit = teinter(fonce(col, 0.5)),
    pli = (w, q) => {
      c.lineWidth = w;
      c.strokeStyle = q;
      c.stroke();
    };
  c.lineCap = c.lineJoin = "round";
  tourConque(c);
  peintF(c, col, [-0.98, -1, 2.06, 1.98], {
    l: 0.26,
    bas: fonce(col, 0.55),
    om: 0.42,
    bo: 0.05,
    f(c) {
      const spire = (d) => {
        c.beginPath();
        for (let i = 0; i <= 46; i += 0.25) {
          const a = -2.55 + i * 0.235,
            q = Math.max(0, 0.86 * Math.pow(1 - i / 50, 1.15) + d);
          c.lineTo(0.2 + Math.cos(a) * q * 0.94, -0.1 + Math.sin(a) * q * 0.9);
        }
      };
      spire(-0.04);
      pli(0.22, al(nuit, 0.09));
      pli(0.15, al(nuit, 0.1));
      spire(0);
      pli(0.075, al(nuit, 0.46));
      spire(0.05);
      pli(0.03, "rgba(255,255,255,.34)");
      c.beginPath();
      for (const [a, q0, q1] of [
        [-1.9, 0.62, 0.86],
        [-1.2, 0.56, 0.84],
        [-0.5, 0.52, 0.82],
        [0.2, 0.47, 0.78],
        [0.85, 0.44, 0.74],
        [1.45, 0.42, 0.74],
      ]) {
        const m = (q0 + q1) * 0.5;
        c.moveTo(0.2 + Math.cos(a) * q0, -0.1 + Math.sin(a) * q0);
        c.quadraticCurveTo(0.2 + Math.cos(a + 0.12) * m, -0.1 + Math.sin(a + 0.12) * m, 0.2 + Math.cos(a + 0.06) * q1, -0.1 + Math.sin(a + 0.06) * q1);
      }
      pli(0.07, al(nuit, 0.08));
      pli(0.03, al(nuit, 0.2));
      c.save();
      c.translate(0.02, -0.74);
      c.rotate(-0.14);
      c.scale(1, 0.32);
      halo(c, 0, 0, 0.44, "#ffffff", 0.55);
      c.restore();
    },
  });
  /* l'ouverture : le même bord épais, qui s'arrondit vers le dedans */
  c.beginPath();
  ouverture(c, 1.2);
  let g = c.createLinearGradient(-0.96, -0.2, -0.24, 0.6);
  g.addColorStop(0, teinter(clair(col, 0.66)));
  g.addColorStop(1, teinter(clair(col, 0.3)));
  pli(0.09, al(nuit, 0.14));
  c.fillStyle = g;
  c.fill();
  c.beginPath();
  ouverture(c);
  pli(0.05, al(nuit, 0.3));
  g = c.createLinearGradient(-0.96, 0, -0.24, 0);
  g.addColorStop(0, nuit);
  g.addColorStop(1, "#1c1030");
  c.fillStyle = g;
  c.fill();
}
/* r = rayon de la coquille, (x, y) = son centre. doux1 = sans contour clair (doucF, laine.js) */
function conque(c, x, y, r, col, rot = 0, doux1 = 0) {
  const l = 1 / r;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(r, r);
  c.lineCap = c.lineJoin = "round";
  /* celle de Filou et de ses cousins : la même, en matière douce */
  if (doux1 && doucF()) {
    peau(c, "conqueF", col, [-1.1, -1.12, 2.28, 2.16], (c) => conqueF(c, col), 0.05);
    return c.restore();
  }
  /* le gros tour, puis la pointe qui s'enroule vers l'arrière */
  tourConque(c);
  c.save();
  c.scale(l, l);
  P(c, col, -r, r);
  c.restore();
  const tr = al(teinter(fonce(col, 0.5)), 0.62);
  c.strokeStyle = tr;
  c.lineWidth = Math.max(1.7 * l, 0.075);
  c.beginPath();
  for (let i = 0; i <= 46; i++) {
    const a = -2.55 + i * 0.235,
      q = 0.86 * Math.pow(1 - i / 50, 1.15);
    c.lineTo(0.2 + Math.cos(a) * q * 0.94, -0.1 + Math.sin(a) * q * 0.9);
  }
  c.stroke();
  c.lineWidth = Math.max(1.1 * l, 0.034);
  c.strokeStyle = al(teinter(fonce(col, 0.4)), 0.4);
  c.beginPath();
  for (const [a, q0, q1] of [
    [-1.9, 0.62, 0.86],
    [-1.2, 0.56, 0.84],
    [-0.5, 0.52, 0.82],
    [0.2, 0.47, 0.78],
    [0.85, 0.44, 0.74],
    [1.45, 0.42, 0.74],
  ]) {
    const m = (q0 + q1) * 0.5;
    c.moveTo(0.2 + Math.cos(a) * q0, -0.1 + Math.sin(a) * q0);
    c.quadraticCurveTo(0.2 + Math.cos(a + 0.12) * m, -0.1 + Math.sin(a + 0.12) * m, 0.2 + Math.cos(a + 0.06) * q1, -0.1 + Math.sin(a + 0.06) * q1);
  }
  c.stroke();
  c.fillStyle = "rgba(255,255,255,.34)";
  ell(c, 0.02, -0.72, 0.3, 0.09, -0.14);
  c.fill();
  /* l'ouverture : un bord épais et clair, et le noir dedans */
  c.beginPath();
  ouverture(c, 1.2);
  c.fillStyle = teinter(clair(col, 0.5));
  c.fill();
  c.lineWidth = Math.max(1.2 * l, 0.03);
  c.strokeStyle = tr;
  c.stroke();
  c.beginPath();
  ouverture(c);
  const g = c.createLinearGradient(-0.96, 0, -0.24, 0);
  g.addColorStop(0, teinter(fonce(col, 0.5)));
  g.addColorStop(1, "#1c1030");
  c.fillStyle = g;
  c.fill();
  c.restore();
}
/* le Regret. (x, y) = le milieu de sa coquille, R = sa taille. o : k son calme de 0 à 1, vi combien elle s'est vidée,
   ro son angle, sur un sursaut, ri il rit.
   Un seul animal : la coquille est posée sur son dos et tient à lui par le cou, qui remplit l'ouverture. Elle bascule autour de ce
   point, jamais de son centre. La tête mène, la coquille suit un peu après ; et quand la coquille part, elle entraîne la tête. */
function gardienRegret(c, x, y, R, o, t) {
  [x, y, R, o] = raccord(0, [x, y, R, o]);
  const q = R / 84,
    k = o.k,
    h = 1 - k,
    vi = o.vi,
    r = R * lerp(1.14, 0.95, vi) * (1 + 0.07 * Math.sin(cl(o.sur || 0) * PI)),
    G = y + R * 1.04 + 1,
    hr = 41 * q,
    /* un même balancement pour tout le corps : la coquille a un temps de retard */
    bal = (d) => Math.sin(t * 0.8 - d) * (0.35 + 0.65 * k),
    rot = o.ro + 0.022 * bal(0.7),
    /* le point d'attache, au bas du cou */
    ax = x + 6 * q - 0.42 * r + 2.4 * q * bal(0.7),
    ay = G - 0.1 * r - Math.max(0, o.ro) * 0.42 * r,
    cs = Math.cos(rot),
    sn = Math.sin(rot),
    autour = (dx, dy) => [ax + dx * cs - dy * sn, ay + dx * sn + dy * cs],
    [px, py] = autour(0.42 * r, -0.85 * r),
    /* un point de l'ouverture : a son angle, z = 1 sur le bord */
    ouv = (a, z) => {
      const u = Math.cos(a) * OUV.a * z,
        v = Math.sin(a) * OUV.b * z,
        cr = Math.cos(OUV.r),
        sr = Math.sin(OUV.r);
      return autour((0.42 + OUV.x + u * cr - v * sr) * r, (-0.85 + OUV.y + u * sr + v * cr) * r);
    },
    tire = cl(o.ro, -0.4, 0.4) /* la coquille part : le cou s'étire, la tête vient avec elle */,
    hx = x + 6 * q - r * 1.3 - 16 * q * k + 5 * q * bal(0) + tire * r * 0.42,
    hy = lerp(G - 0.93 * hr, G - 2 * hr, doux(k * 1.15)) + Math.sin(t * 1.3) * lerp(1, 3, k) * q - Math.abs(tire) * r * 0.16,
    col = mix("#a98fd0", "#f4bfe4", k),
    g0 = Math.min(hy - hr, G - 1.1 * r),
    g1 = G + 0.3 * hr;
  halo(c, px, py, r * 1.9, "#8f7fb8", 0.45 * h);
  halo(c, px, py, r * 1.9, "#ffd9ee", 0.7 * k);
  ell(c, px - 0.1 * r, G + 5 * q, r * 1.5, 8 * q);
  c.fillStyle = "rgba(8,8,44,.34)";
  c.fill();
  /* la coquille : bleu de nacre quand elle est pleine, crème et pêche une fois vidée. Rien à voir avec la couleur du corps */
  conque(c, px, py, r, vi < 0.5 ? mix("#86abc6", "#cfe3e6", vi * 2) : mix("#cfe3e6", "#ffe2c4", vi * 2 - 1), rot, 1);
  /* le corps, d'un seul trait : la tête, le cou qui sort de l'ouverture, le pied qui porte la coquille, la queue */
  const w = Math.sin(t * 0.8 - 1.3) * 3 * q,
    D = G - (hy + 0.95 * hr),
    e = cl(D / hr),
    /* son menton : posé sur le pied quand il baisse la tête */
    ch = lerp(G + 5 * q, hy + 0.97 * hr, cl(e * 5)),
    [tx, ty] = ouv(-1.95, 0.9),
    [mx, my] = ouv(-2.55, 1.06);
  c.beginPath();
  c.moveTo(hx + 0.72 * hr, hy - 0.7 * hr);
  c.bezierCurveTo(hx + 0.28 * hr, hy - 1.13 * hr, hx - 0.92 * hr, hy - 1.14 * hr, hx - 1.02 * hr, hy - 0.04 * hr);
  c.bezierCurveTo(hx - 1.08 * hr, hy + 0.66 * hr, hx - 0.62 * hr, ch + 0.02 * hr, hx - 0.06 * hr, ch);
  c.bezierCurveTo(
    hx + lerp(0.1, 0.5, e) * hr,
    ch + Math.max(0, D) * 0.06,
    hx + lerp(0.14, 0.62, e) * hr,
    lerp(G + 5 * q, G - D * 0.4, cl(e * 5)),
    hx + lerp(0.2, 0.12, e) * hr,
    G + lerp(5 * q, -D * 0.02, cl(e * 5)),
  );
  c.quadraticCurveTo(hx + lerp(0.3, -0.1, e) * hr, G + 5 * q, hx + 0.6 * hr, G + 5 * q);
  c.quadraticCurveTo(px - 0.2 * r, G + 7 * q, px + 0.4 * r, G + 5 * q);
  c.quadraticCurveTo(px + 0.9 * r, G + 8 * q, px + 1.32 * r, G + 1 - Math.max(0, w));
  /* le dessus de la queue, puis le pied qui passe devant le bas de la coquille */
  c.quadraticCurveTo(px + 1.02 * r, G - 0.05 * r, px + 0.8 * r, G - 0.13 * r);
  c.bezierCurveTo(px + 0.5 * r, G - 0.21 * r, px + 0.12 * r, G - 0.11 * r, ...ouv(1.05, 0.93));
  /* dans l'ouverture, il va presque jusqu'au bord */
  for (let a = 0.8; a > -1.4; a -= 0.24) c.lineTo(...ouv(a, 0.93));
  c.quadraticCurveTo(...ouv(-1.7, 0.95), tx, ty);
  c.bezierCurveTo(mx, my, lerp(hx + 1.5 * hr, mx, 0.25), lerp(hy - 1.35 * hr, hy - 0.2 * hr, e), hx + 0.72 * hr, hy - 0.7 * hr);
  c.closePath();
  const bx = hx - 1.08 * hr,
    bl = px + 1.32 * r - bx,
    vl = teinter(mix("#4b357e", "#a2559c", k));
  chair(c, col, [bx, g0, bl, g1 - g0], {
    lx: (0.8 * hr) / bl,
    ly: 0.32,
    l: lerp(0.22, 0.4, k),
    om: 0.4,
    ep: 1.5 * hr,
    g: 0.34,
    f(c) {
      /* l'ombre de la coquille sur la queue, et le dessous du pied */
      ombreD(
        c,
        () => {
          c.beginPath();
          c.moveTo(px - 0.25 * r, G - 0.19 * r);
          c.bezierCurveTo(px + 0.12 * r, G - 0.13 * r, px + 0.5 * r, G - 0.23 * r, px + 0.86 * r, G - 0.14 * r);
        },
        0.24 * r,
        vl,
        0.36,
      );
      const g = c.createLinearGradient(0, G - 0.12 * r, 0, G + 8 * q);
      g.addColorStop(0, al(vl, 0));
      g.addColorStop(1, al(vl, 0.42));
      c.fillStyle = g;
      c.fillRect(bx, G - 0.12 * r, bl, 0.3 * r);
      /* le petit pli sous le menton */
      ombreD(
        c,
        () => {
          c.beginPath();
          c.moveTo(hx - 0.3 * hr, hy + 1.02 * hr);
          c.quadraticCurveTo(hx + 0.4 * hr, hy + 1.12 * hr, hx + 0.9 * hr, hy + 0.5 * hr);
        },
        0.5 * hr,
        vl,
        0.16 * e,
      );
    },
  });
  /* l'ombre du bord de la coquille sur le cou : mince, seulement là où il y entre */
  c.save();
  c.translate(px, py);
  c.rotate(rot);
  c.scale(r, r);
  c.beginPath();
  ouverture(c, 1.01);
  c.clip();
  c.translate(OUV.x, OUV.y);
  c.rotate(OUV.r);
  c.scale(OUV.a, OUV.b);
  const f = c.createRadialGradient(-0.5, 0.22, 0.7, -0.5, 0.22, 1.62);
  f.addColorStop(0, "rgba(34,16,66,0)");
  f.addColorStop(0.4, "rgba(34,16,66,.12)");
  f.addColorStop(0.75, "rgba(34,16,66,.42)");
  f.addColorStop(1, "rgba(34,16,66,.78)");
  c.fillStyle = f;
  c.fillRect(-2, -2, 4, 4);
  c.restore();
  for (const s of [-1, 1]) {
    const x0 = hx + s * hr * 0.42 - 3 * q,
      y0 = hy - hr * 0.9,
      x1 = x0 + s * hr * lerp(0.5, 0.22, k) + tire * 26 * q,
      y1 = y0 - hr * lerp(0.12, 0.75, k) - Math.abs(tire) * 20 * q;
    const ga = c.createLinearGradient(x0, y0, x1, y1),
      ca = teinter(col);
    ga.addColorStop(0, clair(ca, 0.06));
    ga.addColorStop(1, mix(ca, vl, 0.24));
    c.strokeStyle = ga;
    c.lineWidth = 5.6 * q;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(x0 + s * 3 * q, y0 - hr * 0.6, x1, y1);
    c.stroke();
    rond(c, x1, y1, 5.6 * q);
    peintF(c, mix("#8f7fa8", "#ffe39a", k), [x1 - 6 * q, y1 - 6 * q, 12 * q, 12 * q], { l: 0.45, bas: mix("#4b357e", "#d98a4a", k), bo: 0.8 * q, n: 4 });
  }
  /* quand elle le tire, il ouvre grand les yeux */
  const oh = cl(Math.abs(o.ro) * 5 - 0.25);
  c.save();
  c.translate(hx - hr * 0.12, hy);
  c.rotate(tire * 0.3);
  visage(c, hr * 1.25, {
    e: 0.36,
    y: -0.08,
    r: 0.21,
    py: lerp(0.7 * h - 0.2 * k, -0.1, oh),
    px: lerp(-0.3 * h, 0.9 * Math.sign(o.ro || 1), oh),
    o: lerp(lerp(0.5, 1, k), 1, oh),
    s: h,
    b: lerp(-0.85, 1, k),
    bo: 0.55 * oh * h,
    rire: o.ri || 0,
    j: k,
  });
  c.restore();
}
/* un cœur : son contour en douze points, et les douze morceaux qu'il fait en tombant */
const COEUR = (a) => {
    const s = Math.sin(a);
    return [(16 * s * s * s) / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17];
  },
  MORCEAUX = Array.from({ length: 12 }, (_, i) => {
    const a = COEUR((i / 12) * TAU),
      b = COEUR(((i + 1) / 12) * TAU),
      L = [a, b, [0, 0.12]],
      cx = (a[0] + b[0]) / 3,
      cy = (a[1] + b[1] + 0.12) / 3;
    let z = (rnd(i * 5 + 2) - 0.5) * 2;
    if (Math.abs(z) < 0.3) z = z < 0 ? -0.42 : 0.42;
    return { p: L.map(([x, y]) => [x - cx, y - cy]), cx, cy, z, i };
  });
/* un morceau : lequel, où, sa taille, son angle, gris (0) ou rose (1) */
function morceau(c, i, x, y, s, an, u) {
  c.save();
  c.translate(x, y);
  c.rotate(an);
  facettes(
    c,
    MORCEAUX[i].p.map(([a, b]) => [a * s, b * s]),
  );
  P(c, mix(i % 2 ? "#9a93b8" : "#b7aed2", i % 2 ? "#ff8fae" : "#ffb0c4", u), -20, 20);
  c.restore();
}
function coeurEntier(c, x, y, s, an) {
  c.save();
  c.translate(x, y);
  c.rotate(an);
  facettes(
    c,
    Array.from({ length: 48 }, (_, i) => COEUR((i / 48) * TAU).map((v) => v * s)),
  );
  P(c, "#ff9ab6", -s, s);
  ell(c, -s * 0.42, -s * 0.36, s * 0.2, s * 0.11, -0.6);
  c.fillStyle = "rgba(255,255,255,.75)";
  c.fill();
  c.restore();
}
JEUX.regret = (V, o = {}) =>
  Garde(V, o, (A) => {
    const { H, q, g, fx } = A,
      SX = 236,
      SY = H * 0.37,
      SR = 84 * q,
      SOL = SY + SR * 1.04,
      NT = 12 /* les touchers du premier moment */,
      CX = 200,
      CY = H * 0.645,
      CR = 78 * q,
      BUT = [0.5, -0.34];
    let n = 0,
      ro = 0,
      vr = 0,
      w = 0.25,
      a0 = null,
      pro = 0,
      tour = 0,
      hold = 0,
      uni = 0,
      cran = 0,
      sens = 0,
      contre = 0,
      p2 = 0,
      vo = 1;
    const v = { x: -0.62, y: 0.42 };
    A.zx = g.z.x = 74;
    A.zy = g.z.y = H * 0.8;
    Object.assign(g.star, { x: 74, y: H * 0.15 });
    /* ce qui tombe de la coquille, et ce qui tourne autour */
    const PR = [],
      OR = Array.from({ length: 24 }, (_, i) => ({ a: rnd(i) * TAU, r: (96 + rnd(i + 4) * 66) * q, s: 4 + rnd(i + 8) * 5, l: 0 })),
      /* les pierres des « si seulement » : elles tournent autour de tout le monde, en trois volées */
      PI2 = Array.from({ length: 12 }, (_, i) => ({
        i,
        a: (i * TAU) / 4 + Math.floor(i / 4) * 0.7,
        rx: 118 + rnd(i) * 34,
        ry: (150 + rnd(i + 5) * 60) * q,
        r: (15 + rnd(i + 2) * 5) * q,
        v: (i % 2 ? -1 : 1) * (0.6 + 0.22 * Math.floor(i / 4) + 0.08 * (i % 3)),
        n: 0,
        ok: 0,
        f: 0,
      }));
    const ec = () => Math.hypot(v.x - BUT[0], v.y - BUT[1]),
      perd = (k) => {
        for (let i = 0; i < k; i++)
          PR.push({
            x: SX - 0.6 * SR + (Math.random() - 0.5) * 20,
            y: SY + 0.5 * SR,
            vx: -30 - Math.random() * 70,
            vy: -20 + Math.random() * 30,
            t: 0,
            s: 5 + Math.random() * 4,
          });
      },
      ouP = (e) => {
        const u = doux(e.n);
        return { x: lerp(SX - 0.5 * SR, 200 + Math.cos(e.a) * e.rx, u), y: lerp(SY + 0.4 * SR, H * 0.5 + Math.sin(e.a) * e.ry, u) };
      },
      cassent = (d) => {
        let m = 48,
          b = null;
        for (const e of PI2) {
          if (e.ok || e.n < 0.4) continue;
          const p = ouP(e),
            l = Math.hypot(p.x - d.x, p.y - d.y) - e.r;
          if (l < m) {
            m = l;
            b = e;
          }
        }
        if (!b) return;
        b.ok = 1;
        Object.assign(b, ouP(b));
        Son.note(PI2.filter((f) => f.ok).length % 7, 0.11, 0.9);
        fx.pop(b.x, b.y, 9, 90, 4);
        reagit(g, "ok", 0.4);
      },
      tient = (d) => {
        a0 = Math.atan2(d.y - SY, d.x - SX);
      },
      lache = () => {
        a0 = null;
      },
      volte2 = (d, p, dt) => {
        const a = Math.atan2(d.y - SY, d.x - SX);
        if (a0 === null) {
          a0 = a;
          return;
        }
        const e = ang(a - a0);
        a0 = a;
        if (contre) p2 = Math.min(1, p2 + (Math.abs(e) * (e * sens < 0 ? 1 : 0.35)) / (TAU * 2.6));
        else {
          pro = Math.min(1, pro + Math.abs(e) / (TAU * 3.2));
          sens = sens * 0.995 + e;
        }
        w = lerp(w, cl(e / dt, -9, 9), 0.12);
      },
      gamme = (p) => {
        const k = Math.floor(p * 8);
        if (k > cran) Son.note(k % 7, 0.09);
        cran = k;
      };
    return {
      forts: [0.42, 0.6, 0.8, 1, 0.3],
      ton: ["#6d4f9c", "#221048"],
      dit: T("« Si seulement… Si seulement… »"),
      lecon: T("La coquille s’est vidée toute seule, dans le courant."),
      ou: { SX, SY, SR, SOL },
      /* pour sa courte scène d'avant : p dit où il en est */
      scene(c, t, p) {
        visage.m = p.m;
        try {
          gardienRegret(c, SX, SY, SR, p, t);
        } finally {
          visage.m = null;
        }
      },
      fixe(c) {
        rocher(c, SX - 22, SOL + 27 * q, 172 * q, 36 * q, mix(o.pal.r, o.pal.t, 0.26), 4);
      },
      P: [
        /* coincée : on la tape, d'un côté puis de l'autre. À la moitié, elle se recoince, plus lourde encore */
        {
          bas() {
            n++;
            vr += (n % 2 ? 1 : -1) * 3.4;
            perd(2);
            Son.note(n % 5, 0.09, 0.8);
            fx.pop(SX - 40 * q, SOL, 6, 60, 4);
            if (n === 6) {
              A.sursaute(1);
              vr += 6;
              perd(5);
              fx.pop(SX, SOL, 12, 130, 6);
            }
          },
          maj() {
            A.zf = "oups";
            return n / NT;
          },
          indice: (k) => ({ x: SX + 22 * q, y: SY + 8, p: (k > 0.16 && k < 0.34) || (k > 0.52 && k < 0.7) ? 1 : 0 }),
        },
        /* on fait tourner l'eau : elle commence à se vider */
        {
          bas: tient,
          haut: lache,
          bouge: volte2,
          maj() {
            A.zf = pro < 0.4 ? "oups" : "n";
            gamme(pro);
            return pro;
          },
          dessin(c) {
            c.lineCap = "round";
            for (let i = 0; i < 5; i++) {
              const r = (112 + i * 17) * q,
                a = tour * (1.1 - i * 0.12) + i * 1.3;
              c.lineWidth = 3.4 - i * 0.4;
              c.strokeStyle = `rgba(255,255,255,${0.42 - i * 0.05})`;
              c.beginPath();
              c.arc(SX, SY, r, a, a + 1.5);
              c.moveTo(SX + Math.cos(a + PI) * r, SY + Math.sin(a + PI) * r);
              c.arc(SX, SY, r, a + PI, a + PI + 1.2);
              c.stroke();
            }
          },
          indice: (k) => {
            const a = -PI / 2 + k * TAU * 1.4;
            return { x: SX + Math.cos(a) * 116 * q, y: SY + Math.sin(a) * 116 * q, p: k > 0.06 && k < 0.94 ? 1 : 0 };
          },
          pause: 1.3,
        },
        /* le courant s'inverse : tout veut revenir en arrière. On tourne dans l'autre sens */
        {
          debut() {
            contre = 1;
            cran = 0;
            sens = sens < 0 ? -1 : 1;
            w = 7 * sens;
            a0 = null;
            g.mot = T("Tout revient en arrière…");
          },
          bas: tient,
          haut: lache,
          bouge: volte2,
          maj(dt) {
            pro = vers(pro, 0.4 + 0.6 * p2, p2 > 0.02 ? 6 : 1.6, dt);
            if (!A.dg) w = vers(w, 5 * sens * (1 - p2), 0.8, dt);
            A.zf = p2 < 0.6 ? "oups" : "n";
            gamme(p2);
            return p2;
          },
          fini() {
            pro = 1;
          },
          dessin(c, t) {
            /* des flèches douces dans le bon sens */
            const s = -sens,
              r = 116 * q;
            c.lineCap = "round";
            for (let i = 0; i < 3; i++) {
              const a = s * (t * 1.5 + (i * TAU) / 3);
              c.save();
              c.globalAlpha *= A.dg ? 0.35 : 0.9;
              c.lineWidth = 6;
              c.strokeStyle = "#fff4d8";
              c.beginPath();
              if (s > 0) c.arc(SX, SY, r, a - 0.75, a);
              else c.arc(SX, SY, r, a, a + 0.75);
              c.stroke();
              c.translate(SX + Math.cos(a) * r, SY + Math.sin(a) * r);
              c.rotate(a + (s > 0 ? PI / 2 : -PI / 2));
              c.beginPath();
              c.moveTo(-9, -9);
              c.lineTo(3, 0);
              c.lineTo(-9, 9);
              c.stroke();
              c.restore();
            }
          },
          indice: (k) => {
            const a = -PI / 2 - sens * k * TAU * 1.4;
            return { x: SX + Math.cos(a) * 116 * q, y: SY + Math.sin(a) * 116 * q, p: k > 0.06 && k < 0.94 ? 1 : 0 };
          },
        },
        /* le plus fort : la tempête de pierres. Un toucher, et chacune devient une bulle */
        {
          debut() {
            A.zx = 200;
            A.zy = H * 0.84;
          },
          bas: cassent,
          bouge: cassent,
          maj(dt) {
            A.zf = "oups";
            if (vo < 3 && PI2.slice(0, vo * 4).every((e) => e.ok)) {
              vo++;
              A.sursaute(0.9);
            }
            for (const e of PI2)
              if (e.i < vo * 4) {
                e.n = Math.min(1, e.n + dt * 1.1);
                if (!e.ok) e.a += e.v * dt * (0.7 + 0.5 * A.M.v);
              }
            return PI2.filter((e) => e.ok).length / 12;
          },
          pause: 1.7,
          indice: (k) => {
            const e = PI2.find((f) => !f.ok && f.n > 0.9);
            if (!e) return null;
            const p = ouP(e);
            return { x: p.x, y: p.y + 4, p: k % 0.34 > 0.14 && k % 0.34 < 0.24 ? 1 : 0 };
          },
        },
        /* il reste des morceaux. En changeant de point de vue, c'est un cœur */
        {
          debut() {
            A.zx = 70;
            A.zy = H * 0.83;
          },
          bouge(d, p) {
            const m = ec() < 0.4 ? 0.28 : 1;
            v.x = cl(v.x + ((d.x - p.x) / 170) * m, -1.1, 1.1);
            v.y = cl(v.y + ((d.y - p.y) / 190) * m, -1.1, 1.1);
          },
          maj(dt) {
            const e = ec();
            if (e < 0.4) {
              v.x = vers(v.x, BUT[0], 7, dt);
              v.y = vers(v.y, BUT[1], 7, dt);
            }
            hold = e < 0.07 ? hold + dt : 0;
            A.zf = e < 0.3 ? "oh" : "n";
            return hold > 0.16 ? 1 : 0.7 * (1 - cl(e / 1.4));
          },
          fini() {
            uni = 0.001;
            fx.pop(CX, CY, 12, 120, 5);
          },
          pause: 2.1,
          reste: 1,
          /* réuni, le cœur retourne en lui */
          dessin(c, t, a) {
            const vu = Math.max(a, A.rep && A.ph === 4 ? 1 : 0);
            if (vu < 0.02 || g.gagne) return;
            const u = doux(uni / 0.5),
              f = doux((uni - 0.7) / 1.1),
              k = 1 - u,
              dx = v.x - BUT[0],
              dy = v.y - BUT[1],
              pr = 1 - cl(ec() / 1.1),
              x = lerp(CX, SX - SR * 1.02, f),
              y = lerp(CY, SY + SR * 0.9, f) - Math.sin(PI * f) * 40,
              s = CR * lerp(1, 0.26, f) * (1 - 0.98 * doux((uni - 1.65) / 0.42));
            halo(c, x, y, s * 2.1, "#ffd0dc", 0.16 + 0.4 * pr + 0.4 * u);
            c.save();
            c.globalAlpha *= vu;
            for (const e of MORCEAUX)
              morceau(c, e.i, x + (e.cx + dx * e.z * 0.95 * k) * s, y + (e.cy + dy * e.z * 0.95 * k) * s, s, dx * e.z * 1.3 * k, Math.max(u, pr * 0.5));
            c.restore();
          },
          indice: (k) => {
            const dx = (BUT[0] - v.x) * 170,
              dy = (BUT[1] - v.y) * 190;
            if (A.dg) return { x: A.dg.x + cl(dx, -5, 5), y: A.dg.y + cl(dy, -5, 5), p: k < 0.9 ? 1 : 0 };
            return GLI(k, cl(CX - dx * 0.36, 40, 350), CY + 4 - dy * 0.36, cl(CX + dx * 0.44, 40, 350), CY + 4 + dy * 0.44);
          },
        },
      ],
      maj(dt, t) {
        vr += (-34 * ro - 3.2 * vr) * dt;
        ro += vr * dt * 0.5;
        if (A.ph < 2) w *= Math.exp(-dt * (A.ph === 1 ? 0.5 : 2));
        else if (A.ph > 2) w = vers(w, 0.5, 1, dt);
        for (const e of PI2)
          if (e.ok) {
            e.f += dt;
            e.y -= (26 + e.f * 30) * dt;
          }
        tour += w * dt;
        if (uni) uni += dt;
        const parti = A.ph > 2 || (A.rep && A.ph === 2),
          tn = (A.ph === 1 || A.ph === 2) && !parti;
        OR.forEach((e, i) => {
          const on = A.ph >= 1 && i / 24 < pro + 0.04;
          e.l = vers(e.l, on && tn ? 1 : 0, on ? 3 : 1.4, dt);
          e.a += ((w * 78 * dt) / e.r) * q;
          if (parti) e.r += dt * 60;
        });
        /* les cailloux tombent, puis remontent en petites bulles */
        for (const e of PR) {
          e.t += dt;
          if (e.t < 1.1) {
            e.vy += 260 * dt;
            if (e.y > SOL - 4 && e.vy > 0) {
              e.vy *= -0.4;
              e.vx *= 0.8;
            }
          } else {
            e.vy = vers(e.vy, -64, 2, dt);
            e.vx = vers(e.vx, Math.sin(t * 2 + e.s) * 14, 2, dt);
          }
          e.x += e.vx * dt;
          e.y += e.vy * dt;
        }
        while (PR.length && PR[0].t > 6) PR.shift();
      },
      /* sa façon de monter : le temps tourne à l'envers, et tout devient lourd */
      monte(c, t, v) {
        tourbillon(c, SX, SY, 108 * q, v, -t * 5, "#c7b4f0");
      },
      cam(m, t, v) {
        m.dy += (Math.sin(t * 1.5) * 5 + 4) * v;
      },
      dessus(c, t) {
        for (const e of PI2) {
          if (e.n < 0.03 || e.f > 1.6) continue;
          if (e.ok) {
            bulle(c, e.x, e.y, e.r * (1.1 + e.f * 0.3), cl(1.6 - e.f));
            continue;
          }
          const p = ouP(e);
          halo(c, p.x, p.y, e.r * 2.6, "#b9a6e6", 0.5);
          rond(c, p.x, p.y, e.r);
          P(c, "#8a86a8", p.y - e.r, p.y + e.r);
          c.lineWidth = e.r * 0.16;
          c.lineCap = "round";
          c.strokeStyle = "rgba(48,34,84,.6)";
          c.beginPath();
          for (let i = 0; i < 16; i++) {
            const u = i / 16,
              a = u * TAU * 1.5 - (CALME ? 0 : t * 2),
              l = e.r * 0.66 * u;
            c[i ? "lineTo" : "moveTo"](p.x + Math.cos(a) * l, p.y + Math.sin(a) * l);
          }
          c.stroke();
        }
      },
      corps(c, t) {
        gardienRegret(c, SX, SY, SR, { k: g.calme, vi: (n / NT) * 0.2 + pro * 0.8, ro, sur: A.sur, ri: A.ri }, t);
        for (const e of PR) {
          const u = cl((e.t - 0.9) / 1.2),
            a = cl(6 - e.t);
          if (u < 0.98) {
            c.save();
            c.globalAlpha *= a * (1 - u);
            rond(c, e.x, e.y, e.s * q);
            P(c, "#8a88a4", e.y - 8, e.y + 8);
            c.restore();
          }
          if (u > 0.02) {
            halo(c, e.x, e.y, 16 * q, "#ffe9b8", 0.7 * u * a);
            bulle(c, e.x, e.y, e.s * q * 1.15, u * a);
          }
        }
        for (const e of OR)
          if (e.l > 0.02) {
            const x = SX + Math.cos(e.a) * e.r,
              y = SY + Math.sin(e.a) * e.r * 0.94;
            c.save();
            c.globalAlpha *= e.l * 0.95;
            rond(c, x, y, e.s * q);
            P(c, mix("#8a88a4", "#ffe6b0", cl(pro * 1.1 - 0.1)), y - 8, y + 8);
            c.restore();
          }
      },
    };
  });

/* Le Regret, avant : il jouait avec son cœur, il l'a laissé tomber. Il se brise, et il ramasse un à un les morceaux, qui
   deviennent gris et lourds dans sa coquille */
SCENES.regret = (V, g) => {
  const D = g.A.D,
    q = g.A.q,
    { SX, SY, SR, SOL } = D.ou,
    B = regardent(g, 0.35),
    { z, star } = B,
    HX = SX - 0.1 * SR,
    HY = SY - 1.42 * SR,
    s = 25 * q,
    TX = Math.max(V.L + 34, 58),
    TC = 2.75 /* le moment où il touche le fond */,
    EX = SX - 0.66 * SR,
    EY = SY + 0.42 * SR,
    pris = (i) => 3.55 + i * 0.135;
  let k = 1,
    vi = 1,
    ro = 0,
    px = 0.4,
    py = -0.7,
    b = 1;
  return {
    d: 6.6,
    z,
    star,
    maj(dt, t, passe) {
      [0.3, 0.75, 1.2].forEach((a, i) => passe(a) && Son.note(4 + i, 0.07, 0.8));
      if (passe(1.86)) Son.note(2, 0.09, 0.5);
      if (passe(TC)) {
        Son.ploc();
        Son.note(0, 0.1, 1.5);
      }
      for (let i = 0; i < 12; i++)
        if (passe(pris(i) + 0.42)) {
          Son.note(Math.max(0, 5 - (i >> 1)), 0.05, 0.4);
          ro += (i % 2 ? 1 : -1) * 0.05;
        }
      ro = t < 1.55 ? Math.sin(t * 5.2) * (CALME ? 0 : 0.1) : t < 2.1 ? 0.26 * Math.sin(part(t, 1.55, 2.1) * PI) : vers(ro, 0, 6, dt);
      vi = 1 - doux(part(t, 3.9, 5.5));
      k = vers(k, t < 1.9 ? 1 : t < 3.5 ? 0.62 : t < 5 ? 0.3 : 0, t < 3 ? 6 : 2.4, dt);
      px = vers(px, t < 1.9 ? 0.4 : -0.9, 8, dt);
      py = vers(py, t < 2 ? -0.75 : 0.75, 8, dt);
      b = vers(b, t < 1.9 ? 1 : -0.85, 8, dt);
      z.f = t < 1.85 ? "ok" : t < 2.75 ? "oh" : "oups";
      B.va(t, 5, 6.3);
    },
    dessin(c, t, T) {
      const joie = t < 1.9 ? 1 : 0;
      D.scene(c, CALME ? 0.6 : T, {
        k,
        vi,
        ro,
        m: t < 4.6 ? { px, py, b, s: 1 - joie, o: 1, rire: t > 0.9 && t < 1.7 ? 1 : 0, j: joie, bo: t > 1.92 && t < 3.3 ? 0.45 : 0 } : null,
      });
      /* le cœur, entier, qui tombe, puis en morceaux */
      const u = part(t, 1.86, TC),
        hx = lerp(HX, TX, u),
        hy = t < 1.86 ? HY + (CALME ? 0 : Math.sin(t * 2.6) * 5) : HY + (SOL - 12 * q - HY) * (1.55 * u * u - 0.55 * u),
        rot = -2.2 * u * u;
      if (t < TC) {
        halo(c, hx, hy, s * 2.6, "#ffb0c8", 0.7);
        coeurEntier(c, hx, hy, s, rot);
        return;
      }
      const f = t - TC;
      for (const e of MORCEAUX) {
        const i = e.i,
          w = doux(part(t, pris(i), pris(i) + 0.5));
        if (w >= 1) continue;
        const x1 = Math.max(V.L + 12, TX + (e.cx * 1.15 + e.z * 0.35) * s * 1.5),
          y1 = SOL - 3 * q + (i % 3) * 4 * q,
          yj = Math.min(y1, hy + e.cy * s - (60 + rnd(i) * 80) * q * f * 2.2 + 420 * q * f * f),
          xj = lerp(hx + e.cx * s, x1, doux(f / 0.4));
        morceau(
          c,
          i,
          lerp(xj, EX, w),
          lerp(yj, EY, w) - Math.sin(w * PI) * 104 * q,
          s * lerp(1, 0.6, w),
          rot + e.z * 2.4 * Math.min(1, f * 2) + w * 3,
          cl(1.25 - f * 0.55),
        );
      }
    },
  };
};
