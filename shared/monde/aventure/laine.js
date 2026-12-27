/* Aventure, la laine : la matière des farces de Filou (une mer matelassée, des tissus cousus, du gros fil torsadé), Filou
   lui-même, sa boule, et le jeu qui la découd. Zeni et son étoile, eux, ne changent jamais de matière. */
const _mat = {},
  _fil = new Map();
const tissu = (c, n) => {
  if (_mat[n]) return _mat[n];
  const u = 3,
    S = { toile: 12, tricot: 14, feutre: 90, matelas: 58 }[n],
    q = toile(S * u, S * u),
    k = q.getContext("2d");
  k.scale(u, u);
  k.lineCap = "round";
  if (n === "toile")
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const x = i * 3,
          y = j * 3,
          h = (i + j) % 2;
        k.fillStyle = h ? "rgba(255,255,255,.2)" : "rgba(10,30,70,.13)";
        k.beginPath();
        k.roundRect(x + 0.3, y + 0.3, 2.4, 2.4, 0.9);
        k.fill();
      }
  else if (n === "tricot") {
    k.lineWidth = 2.6;
    for (const [x, y] of [
      [0, 0],
      [7, 0],
      [0, 7],
      [7, 7],
    ])
      for (const d of [0, 14]) {
        k.strokeStyle = "rgba(10,30,70,.13)";
        k.beginPath();
        k.moveTo(x + 0.8, y + 1.6 + d - 7);
        k.lineTo(x + 3.5, y + 6.4 + d - 7);
        k.lineTo(x + 6.2, y + 1.6 + d - 7);
        k.stroke();
        k.strokeStyle = "rgba(255,255,255,.24)";
        k.lineWidth = 1.5;
        k.beginPath();
        k.moveTo(x + 0.8, y + 0.8 + d - 7);
        k.lineTo(x + 3.5, y + 5.4 + d - 7);
        k.lineTo(x + 6.2, y + 0.8 + d - 7);
        k.stroke();
        k.lineWidth = 2.6;
      }
  } else if (n === "feutre")
    for (let i = 0; i < 520; i++) {
      k.strokeStyle = i % 2 ? "rgba(255,255,255,.13)" : "rgba(10,20,60,.09)";
      k.lineWidth = 0.6;
      const x = rnd(i) * S,
        y = rnd(i + 0.5) * S,
        a = rnd(i * 3) * TAU,
        l = 3 + rnd(i * 5) * 5;
      for (const dx of [0, -S, S]) {
        k.beginPath();
        k.moveTo(x + dx, y);
        k.quadraticCurveTo(x + dx + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + 1.4, x + dx + Math.cos(a + 0.8) * l, y + Math.sin(a + 0.8) * l);
        k.stroke();
      }
    }
  else {
    for (const [x, y] of [
      [S / 2, S / 2],
      [0, 0],
      [S, 0],
      [0, S],
      [S, S],
    ]) {
      const g = k.createRadialGradient(x - 4, y - 5, 2, x, y, S * 0.5);
      g.addColorStop(0, "rgba(255,255,255,.22)");
      g.addColorStop(0.7, "rgba(255,255,255,.03)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      k.save();
      k.beginPath();
      k.moveTo(x, y - S / 2);
      k.lineTo(x + S / 2, y);
      k.lineTo(x, y + S / 2);
      k.lineTo(x - S / 2, y);
      k.closePath();
      k.clip();
      k.fillStyle = g;
      k.fillRect(0, 0, S, S);
      k.restore();
    }
    for (const [a, b, d, e] of [
      [0, S / 2, S / 2, 0],
      [S / 2, 0, S, S / 2],
      [S, S / 2, S / 2, S],
      [S / 2, S, 0, S / 2],
    ]) {
      k.lineWidth = 3.4;
      k.strokeStyle = "rgba(10,50,100,.10)";
      k.setLineDash([]);
      k.beginPath();
      k.moveTo(a, b);
      k.lineTo(d, e);
      k.stroke();
      k.lineWidth = 1.5;
      k.strokeStyle = "rgba(255,255,255,.62)";
      k.setLineDash([4.2, 4]);
      k.beginPath();
      k.moveTo(a, b);
      k.lineTo(d, e);
      k.stroke();
    }
  }
  const p = c.createPattern(q, "repeat");
  p.setTransform(new DOMMatrix().scale(1 / u));
  return (_mat[n] = p);
};
const lumi = (h) => {
  const v = rgb(h);
  return (0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]) / 255;
};
const couture = (c, col, l, a = 0.9, e = 1.7, d = 5.4) => {
  c.save();
  c.lineCap = "butt";
  c.setLineDash([e, d]);
  c.lineWidth = l;
  c.strokeStyle = al(col, a);
  c.stroke();
  c.restore();
};
/* une ombre sans flou, autour du tracé en cours : deux traits fondus. Le vrai flou (ombre) est gardé pour les décors, peints une seule fois */
const ombreFil = (c, w) => {
  for (const [k, a] of [
    [2.1, 0.07],
    [1.45, 0.13],
  ]) {
    c.lineWidth = w * k;
    c.strokeStyle = `rgba(4,18,42,${a})`;
    c.stroke();
  }
};
/* un brin torsadé le long du chemin en cours : ombre, corps rayé en biais, reflet, petits poils (o.ras = sans) */
function fil(c, col, w, o = {}) {
  const v = rgb(col),
    q = `${v[0] >> 3},${v[1] >> 3},${v[2] >> 3},${Math.round(w)}`;
  let p = _fil.get(q);
  if (!p) {
    const s = 32,
      t = toile(s, s),
      k = t.getContext("2d");
    k.fillStyle = col;
    k.fillRect(0, 0, s, s);
    k.lineCap = "butt";
    for (let i = -1; i < 3; i++) {
      k.lineWidth = 9;
      k.strokeStyle = mix(col, "#2a1c5a", 0.3);
      k.beginPath();
      k.moveTo(i * s - 6, s + 6);
      k.lineTo((i + 1) * s + 6, -6);
      k.stroke();
      k.lineWidth = 7;
      k.strokeStyle = mix(col, "#ffffff", 0.36);
      k.beginPath();
      k.moveTo(i * s + 8, s + 6);
      k.lineTo((i + 1) * s + 20, -6);
      k.stroke();
    }
    p = c.createPattern(t, "repeat");
    const e = Math.max(2.4, w * 0.95) / s;
    p.setTransform(new DOMMatrix().scale(e));
    if (_fil.size > 260) _fil.clear();
    _fil.set(q, p);
  }
  c.lineCap = o.bout || "round";
  c.lineJoin = "round";
  if (!o.plat) {
    if (DEC) ombre(c, w * 0.7, w * 0.5, 0.36);
    else ombreFil(c, w);
  }
  c.lineWidth = w;
  c.strokeStyle = mix(col, "#2a1c5a", 0.24);
  c.stroke();
  sansOmbre(c);
  c.lineWidth = Math.max(0.8, w - 0.9);
  c.strokeStyle = p;
  c.stroke();
  if (w > 3.2 && !o.ras) {
    c.save();
    c.setLineDash([0.7, 2.7]);
    c.lineCap = "butt";
    c.lineWidth = w + 2.2;
    c.strokeStyle = al(clair(col, 0.45), 0.42);
    c.stroke();
    c.restore();
  }
}
const LN = (h) => {
  const e = sat(h, 1.18),
    l = lumi(e);
  return mix(e, "#ffffff", l < 0.3 ? 0.2 : 0.08);
};
const TISSUS = ["feutre", "toile", "tricot"];
/* un bord en festons, comme découpé aux ciseaux à cranter ronds */
const festons = (c, x0, x1, f, s) => {
  let x = x0;
  while (x < x1) {
    const n = x + s,
      y = f(x),
      z = f(n);
    c.bezierCurveTo(x + s * 0.02, y - s * 0.62, n - s * 0.02, z - s * 0.62, n, z);
    x = n;
  }
};
MATIERES.laine = {
  pal(p) {
    const t = LN(mix(p.t, "#ffffff", 0.16)),
      b = LN(mix(p.b, p.t, 0.42));
    return { t, b, r: LN(mix(p.r, p.v, 0.42)), a: p.a, a2: p.a2, v: p.v };
  },
  ciel: ["#7fa4ee", "#ffc9b0"],
  T: (h) => LN(h),
  eteint: (h) => mix(LN(h), "#f1e8d8", 0.58) /* endormi = laine écrue, pas encore teinte */,
  P(c, col, y0, y1, o) {
    const e = teinter(col),
      h = Math.abs(y1 - y0),
      v = rgb(col),
      n = o.b || h > 40 ? TISSUS[(v[0] + v[1] + v[2]) % 3] : "feutre";
    if (o.plat);
    else if (DEC) ombre(c, 5 + (o.o || 0), 3.4 + (o.o || 0) * 0.4, 0.34);
    else if (h > 12) ombreFil(c, 5);
    c.fillStyle = e;
    c.fill();
    sansOmbre(c);
    c.fillStyle = tissu(c, n);
    c.fill();
    if (o.nr) return;
    const w = h ? cl(h * 0.085, 2, DEC ? 5 : 5.6) : 3;
    fil(c, mix(e, "#ffffff", 0.24), o.nc ? 2.4 : w, { plat: 1, ras: !DEC && h < 60 });
  },
  roc(c, x, y, a, b, col, seed) {
    const e = teinter(col);
    for (const [dx, dy, r] of [
      [-0.3, -0.25, 0.26],
      [0.34, 0.1, 0.19],
      [-0.05, 0.42, 0.14],
    ]) {
      ell(c, x + dx * a, y + dy * b, a * r, b * r);
      c.fillStyle = mix(e, "#ffffff", 0.2);
      c.fill();
      c.fillStyle = tissu(c, "tricot");
      c.fill();
      couture(c, "#ffffff", 1.6, 0.8, 3.6, 3.4);
    }
  },
  paroi(c, col, i, B) {
    const { bord, d, y0, y1, w, seed } = B,
      s = [58, 50, 42][i],
      f = profil(w, seed);
    c.beginPath();
    c.moveTo(bord - d * 90, y0);
    c.lineTo(bord + d * f(y0), y0);
    for (let y = y0; y < y1 + s; y += s) {
      const x = bord + d * f(y),
        z = bord + d * f(y + s);
      c.bezierCurveTo(x + d * s * 0.6, y, z + d * s * 0.6, y + s, z, y + s);
    }
    c.lineTo(bord - d * 90, y1 + s);
    c.closePath();
    ombre(c, 12, 4, 0.38);
    c.fillStyle = col;
    c.fill();
    sansOmbre(c);
    c.fillStyle = tissu(c, ["tricot", "toile", "feutre"][i]);
    c.fill();
    if (i === 2) {
      c.beginPath();
      for (let y = y0; y <= y1; y += 12) c.lineTo(bord + d * (f(y) - 1), y);
      c.save();
      c.setLineDash([7, 6]);
      c.lineCap = "round";
      c.lineWidth = 2.6;
      c.strokeStyle = mix(col, "#ffffff", 0.78);
      c.stroke();
      c.restore();
    } else {
      c.lineWidth = 2;
      c.strokeStyle = al(clair(col, 0.5), 0.5);
      c.stroke();
    }
  },
  mur: (pal, i) => LN(mix(mix(pal.t, pal.v, 0.45), pal.r, [0.1, 0.5, 1][i])),
  /* l'eau en laine : un matelas, puis trois rangs de festons, chacun sur sa toile, peints une seule fois (MerLaine). W = la largeur
     de la toile, x0 = son bord gauche, H1 = la hauteur de l'écran */
  /* le rang i des festons ; haut = où sa toile commence, pour la couper au plus juste */
  haut: (H1, i, z) => H1 * (0.5 + i * 0.19) - 62 * z,
  bas: (H1, i, z) => (i < 2 ? H1 * (0.69 + i * 0.19) + 60 * z : H1 + 30),
  *festons(c, p, x0, W, H1, i, z) {
    const R = x0 + W,
      y0 = H1 * (0.5 + i * 0.19),
      s = (66 - i * 8) * z,
      xx = x0 - s * (0.6 + 0.3 * i),
      f = (x) => y0 + Math.sin((x * 0.0125) / z + i * 2) * 20 * z,
      col = mix(p.t, p.b, 0.4 + i * 0.3),
      bas = MAT.bas(H1, i, z) + 9,
      tr = (d, y = bas) => {
        c.beginPath();
        c.moveTo(xx, f(xx) + d);
        festons(c, xx, R + s, (x) => f(x) + d, s);
        c.lineTo(R + s, y);
        c.lineTo(xx, y);
        c.closePath();
      };
    for (const [d, a] of [
      [-7, 0.05],
      [-4.4, 0.07],
      [-2, 0.09],
    ]) {
      tr(d * z, y0 + 26 * z);
      c.fillStyle = `rgba(14,40,96,${a})`;
      c.fill();
    }
    tr(0);
    c.fillStyle = col;
    c.fill();
    c.fillStyle = tissu(c, TISSUS[(i + 1) % 3]);
    c.fill();
    yield;
    c.lineWidth = 2.2 * z;
    c.strokeStyle = al(clair(col, 0.6), 0.65);
    c.stroke();
    tr(11 * z);
    couture(c, "#ffffff", 2 * z, 0.75, 7 * z, 6 * z);
  },
  brins(c, S, B, col) {
    c.lineCap = "round";
    const e = teinter(col);
    if (DEC) ombre(c, 4, 3, 0.32);
    c.strokeStyle = mix(e, "#2a1c5a", 0.22);
    for (const s of S) {
      c.lineWidth = Math.max(1.6, s[4] * 1.1);
      c.beginPath();
      c.moveTo(s[0], s[1]);
      c.lineTo(s[2], s[3]);
      c.stroke();
    }
    sansOmbre(c);
    for (const s of S) {
      c.beginPath();
      c.moveTo(s[0], s[1]);
      c.lineTo(s[2], s[3]);
      fil(c, e, Math.max(1.4, s[4]), { plat: 1, ras: !DEC });
    }
    /* des pompons au bout des branches */
    for (const s of B) {
      const r = Math.max(2.6, s[2] * 0.95),
        g = clair(e, 0.42);
      c.lineWidth = Math.max(0.8, r * 0.26);
      for (let i = 0; i < 12; i++) {
        const a = i * 0.5236 + s[0];
        c.strokeStyle = i % 2 ? g : mix(g, "#ffffff", 0.4);
        c.beginPath();
        c.moveTo(s[0], s[1]);
        c.lineTo(s[0] + Math.cos(a) * r, s[1] + Math.sin(a) * r);
        c.stroke();
      }
    }
  },
  bulle(k) {
    rond(k, 128, 128, 106);
    k.fillStyle = "rgba(255,255,255,.07)";
    k.fill();
    /* rien de tissé dedans : Zeni doit rester net */ rond(k, 128, 128, 110);
    fil(k, "#ffffff", 17, { plat: 1 });
    k.lineWidth = 11;
    k.lineCap = "round";
    k.strokeStyle = "rgba(255,255,255,.95)";
    k.beginPath();
    k.arc(128, 128, 80, PI * 1.08, PI * 1.4);
    k.stroke();
  },
};

const LAINES = ["#ff8f8a", "#ffd166", "#b9a2ff"],
  CORPS = "#ff8f5e";
/* un fil toujours en laine, même quand le décor autour est redevenu normal */
const brin = (c, col, w, o) => {
  fil(c, col, w, { plat: w < 5, ras: w < 8, ...o });
};
/* La matière douce de Filou, de ses cousins et de leurs maisons (son choix du 2026-12-25 : « La 1 ») : les mêmes tracés qu'avant, sans
   contour clair, une lumière qui vient d'en haut, un bord qui tourne. En laine, et pour chercher un chemin, tout reste comme avant */
const doucF = () => ST !== "laine" && !SOLIDE;
/* remplit le tracé en cours, un peu élargi (o.bo) pour garder la silhouette que donnait le contour. b = [x, y, w, h] sa place */
function peintF(c, col, b, o = {}) {
  const [x, y, w, h] = b,
    e = teinter(col),
    g = c.createRadialGradient(x + w * (o.lx ?? 0.4), y + h * (o.ly ?? 0.3), 0, x + w * 0.5, y + h * 0.46, Math.max(w, h) * 0.72),
    m = Math.min(w, h);
  g.addColorStop(0, clair(e, o.l ?? 0.22));
  g.addColorStop(0.5, e);
  g.addColorStop(1, mix(e, teinter(o.bas || "#c4455c"), o.om ?? 0.34));
  c.fillStyle = c.strokeStyle = g;
  c.lineJoin = "round";
  c.lineWidth = o.bo ?? 2;
  c.stroke();
  c.fill();
  c.save();
  c.clip();
  const r = c.createLinearGradient(0, y, 0, y + h),
    n = o.n || 8;
  r.addColorStop(0, `rgba(255,246,226,${0.6 / n})`);
  r.addColorStop(0.45, "rgba(255,246,226,0)");
  r.addColorStop(0.6, "rgba(120,30,90,0)");
  r.addColorStop(1, `rgba(120,30,90,${0.4 / n})`);
  c.strokeStyle = r;
  for (let i = 1; i <= n; i++) {
    c.lineWidth = (m * 0.4 * i) / n;
    c.stroke();
  }
  if (o.f) o.f(c);
  c.restore();
}
/* un membre : la ligne tr(d) (d = un peu plus haut, pour son filet de lumière), sombre où elle sort du corps, claire au bout. q = plus loin de nous */
function membreF(c, tr, w, x0, y0, x1, y1, q = 0) {
  const o1 = teinter("#ec7a46"),
    o2 = teinter("#b9414e"),
    g = c.createLinearGradient(x0, y0, x1 + 0.01, y1);
  g.addColorStop(0, mix(o1, o2, 0.42 + q));
  g.addColorStop(0.45, mix(o1, o2, 0.06 + q));
  g.addColorStop(1, mix(clair(o1, 0.14), o2, q));
  c.beginPath();
  tr(0);
  c.lineWidth = w;
  c.strokeStyle = g;
  c.stroke();
  c.beginPath();
  tr(-w * 0.2);
  c.lineWidth = w * 0.24;
  c.strokeStyle = `rgba(255,236,206,${0.26 * (1 - q)})`;
  c.stroke();
}
/* une pince. om : son ombre sur ce qui est derrière elle */
function pinceF(c, px, py, r, a, om) {
  const tr = (c) => {
    c.beginPath();
    c.moveTo(0, r * 0.8);
    c.bezierCurveTo(-r * 1.25, r * 0.6, -r * 1.2, -r * 1.1, -r * 0.12, -r * 1.25);
    c.quadraticCurveTo(-r * 0.42, -r * 0.5, 0, -r * 0.16);
    c.quadraticCurveTo(r * 0.42, -r * 0.6, r * 0.3, -r * 1.2);
    c.bezierCurveTo(r * 1.2, -r * 0.9, r * 1.1, r * 0.5, 0, r * 0.8);
    c.closePath();
  };
  c.save();
  c.translate(px, py);
  c.rotate(a);
  if (om) {
    c.save();
    c.translate(0.2, 0.7);
    tr(c);
    c.fillStyle = "rgba(40,20,80,.3)";
    c.strokeStyle = "rgba(40,20,80,.15)";
    c.lineWidth = r * 0.34;
    c.fill();
    c.stroke();
    c.restore();
  }
  const col = om ? "#ff8a5a" : "#ff8152";
  peau(c, "pinceF" + r, col, [-r * 1.2, -r * 1.4, r * 2.4, r * 2.4], (c) => {
    tr(c);
    peintF(c, col, [-r, -r * 1.2, r * 2, r * 2], {
      om: 0.36,
      bo: r * 0.075,
      f(c) {
        c.save();
        c.translate(-r * 0.56, -r * 0.42);
        c.rotate(-1.15);
        c.scale(1, 0.5);
        halo(c, 0, 0, r * 0.62, "#fff2dc", 0.45);
        c.restore();
      },
    });
  });
  c.restore();
}
/* le blanc d'un œil, avec une ombre à peine posée sur son bord */
const blancF = (c, x, y, r) => {
  c.save();
  c.translate(x, y);
  peau(c, "blancF" + r, "#fffdf6", [-r, -r, r * 2, r * 2], (c) => {
    const g = c.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.2, 0, 0, r * 1.02);
    g.addColorStop(0, "#fffefa");
    g.addColorStop(0.7, "#fffbf3");
    g.addColorStop(1, "#f0e8ee");
    rond(c, 0, 0, r);
    c.fillStyle = g;
    c.fill();
  });
  c.restore();
};
/* un dessin qui ne bouge pas, gardé en image à la finesse où on le voit. La laine a ses ombres et ses motifs : la repeindre à chaque image coûte cher */
const GARDES = new Map();
function garde(c, cle, b, f) {
  if (SOLIDE || DEC) return f(c);
  const m = c.getTransform(),
    e = Math.max(0.3, Math.hypot(m.a, m.b)),
    n = Math.ceil(Math.log(e) / Math.log(1.18) - 0.02),
    k = cle + "|" + ST + "|" + n + "|" + K.toFixed(2);
  let I = GARDES.get(k);
  if (!I) {
    const px = 1.18 ** n,
      k0 = K;
    I = toile(Math.ceil(b[2] * px), Math.ceil(b[3] * px));
    const o = I.getContext("2d");
    o.scale(I.width / b[2], I.height / b[3]);
    o.translate(-b[0], -b[1]);
    o.lineCap = o.lineJoin = "round";
    K = (k0 * px) / e;
    f(o);
    K = k0;
    if (GARDES.size > 11) {
      const [v, q] = GARDES.entries().next().value;
      q.width = q.height = 1;
      GARDES.delete(v);
    }
    GARDES.set(k, I);
  }
  c.drawImage(I, b[0], b[1], b[2], b[3]);
}
function bobine(c, reste, col, tour = 0) {
  if (!tour && (reste === 1 || !reste)) return garde(c, "bobine" + reste + col, [-46, -42, 92, 92], (c) => bobineD(c, reste, col, 0));
  bobineD(c, reste, col, tour);
}
function bobineD(c, reste, col, tour) {
  const w = 17 + 15 * reste,
    D = doucF(),
    bois = (y, x, l, h, r, q) => {
      c.beginPath();
      c.roundRect(x, y, l, h, r);
      if (!D) return P(c, q, y, y + h, { o: h > 20 ? 1 : 2 });
      peintF(c, q, [x, y, l, h], { bas: "#8a4a3a", om: 0.4, ly: 0.1, bo: 1, n: 4 });
    },
    disque = (y) => bois(y, -31, 62, 10, 5, "#f0c48e");
  bois(-26, -13, 26, 52, 4, "#d9a56c");
  let gf = col;
  if (D) {
    /* le fil est enroulé autour d'un cylindre : clair devant, plus sombre sur les côtés */
    gf = c.createLinearGradient(-w, 0, w, 0);
    gf.addColorStop(0, fonce(col, 0.18));
    gf.addColorStop(0.36, clair(col, 0.16));
    gf.addColorStop(0.62, col);
    gf.addColorStop(1, fonce(col, 0.24));
  }
  if (reste > 0.02)
    for (let i = 0; i < 6; i++) {
      const y = -22 + i * 8.8,
        d = Math.sin(tour + i) * 1.2;
      c.beginPath();
      c.moveTo(-w, y + 2 + d);
      c.quadraticCurveTo(0, y + 5 + d, w, y - 1 + d);
      c.lineCap = "round";
      c.lineWidth = 10;
      c.strokeStyle = fonce(col, 0.2);
      c.stroke();
      c.lineWidth = 7.4;
      c.strokeStyle = gf;
      c.stroke();
      c.save();
      c.lineCap = "butt";
      c.setLineDash([2.2, 4.6]);
      c.lineDashOffset = i * 2.4 - tour;
      c.lineWidth = 6;
      c.strokeStyle = al(clair(col, 0.6), D ? 0.38 : 0.6);
      c.stroke();
      c.restore();
    }
  disque(-36);
  disque(26);
}
/* la lanterne, l'encrier et la coquille verte, en matière douce : les mêmes tracés que dans maison() */
function maisonF(c, coq) {
  if (coq === "lanterne") {
    halo(c, 0, 0, 74, "#ffd98a", 0.75);
    return peau(c, "lanterneF", "#ffc46b", [-34, -36, 68, 72], (c) => {
      ell(c, 0, 0, 32, 30);
      peintF(c, "#ffbf66", [-32, -30, 64, 60], {
        bas: "#d9583c",
        om: 0.42,
        f(c) {
          halo(c, 0, 4, 30, "#fff3bc", 0.9);
          for (const k of [0.36, 0.72])
            for (const [d, w, q] of [
              [0, 4, "rgba(150,70,30,.08)"],
              [0, 1.6, "rgba(150,70,30,.3)"],
              [-1.5, 0.9, "rgba(255,248,214,.45)"],
            ]) {
              ell(c, 0, 0, 32 * k + d, 30);
              c.lineWidth = w;
              c.strokeStyle = q;
              c.stroke();
            }
        },
      });
      for (const y of [-34, 26]) {
        c.beginPath();
        c.roundRect(-14, y, 28, 8, 3);
        peintF(c, "#c4604a", [-14, y, 28, 8], { bas: "#6a2440", ly: 0.1, bo: 1.2, n: 4 });
      }
    });
  }
  if (coq === "encrier")
    return peau(c, "encrierF", "#4a62a8", [-35, -41, 70, 72], (c) => {
      c.beginPath();
      c.moveTo(-12, -30);
      c.lineTo(12, -30);
      c.lineTo(12, -18);
      c.quadraticCurveTo(33, -12, 33, 10);
      c.quadraticCurveTo(33, 28, 18, 28);
      c.lineTo(-18, 28);
      c.quadraticCurveTo(-33, 28, -33, 10);
      c.quadraticCurveTo(-33, -12, -12, -18);
      c.closePath();
      peintF(c, "#5a78c4", [-33, -30, 66, 58], {
        bas: "#2c2a78",
        om: 0.5,
        f(c) {
          c.beginPath();
          c.moveTo(-25, 8);
          c.quadraticCurveTo(-8, 1, 6, 8);
          c.quadraticCurveTo(18, 13, 25, 7);
          c.quadraticCurveTo(26, 21, 15, 21);
          c.lineTo(-15, 21);
          c.quadraticCurveTo(-26, 21, -25, 8);
          c.closePath();
          const g = c.createLinearGradient(0, 3, 0, 21);
          g.addColorStop(0, "rgba(44,42,120,.85)");
          g.addColorStop(1, "rgba(12,16,58,.85)");
          c.fillStyle = g;
          c.fill();
          /* le verre prend la lumière d'un côté */
          c.lineCap = "round";
          c.lineWidth = 3;
          c.strokeStyle = "rgba(255,255,255,.34)";
          c.beginPath();
          c.moveTo(-27, 2);
          c.quadraticCurveTo(-26, -8, -16, -12.6);
          c.stroke();
        },
      });
      c.beginPath();
      c.roundRect(-15, -39, 30, 11, 4);
      peintF(c, "#e8b45a", [-15, -39, 30, 11], { bas: "#8a4a2a", ly: 0.1, bo: 1.2, n: 4 });
    });
  peau(c, "verteF", "#8fd6c6", [-38, -38, 86, 70], (c) => {
    c.beginPath();
    c.moveTo(-30, 22);
    c.bezierCurveTo(-40, -12, -14, -38, 12, -30);
    c.bezierCurveTo(26, -34, 40, -26, 44, -34);
    c.bezierCurveTo(44, -10, 36, 22, 6, 28);
    c.closePath();
    peintF(c, "#8fd6c6", [-36, -36, 80, 64], {
      l: 0.3,
      lx: 0.42,
      ly: 0.22,
      bas: "#2f6f9a",
      om: 0.36,
      f(c) {
        /* la spirale est en creux, et chaque tour est un peu bombé. dr = plus loin du centre */
        const spire = (dr, i0 = 0, i1 = 40) => {
            c.beginPath();
            for (let i = i0; i <= i1; i += 0.25) {
              const a = i * 0.27 + 2.6,
                r = Math.max(0, 1.5 + i * 0.52 + dr);
              c.lineTo(-1 + Math.cos(a) * r * 1.08, 1 + Math.sin(a) * r);
            }
          },
          pli = (w, q) => {
            c.lineWidth = w;
            c.strokeStyle = q;
            c.stroke();
          };
        c.lineCap = "round";
        spire(6, 8, 38);
        pli(9, "rgba(255,255,240,.06)");
        pli(5, "rgba(255,255,240,.08)");
        pli(2, "rgba(255,255,240,.06)");
        spire(-1.4);
        pli(7.5, "rgba(20,70,90,.07)");
        pli(5.6, "rgba(20,70,90,.09)");
        spire(0);
        pli(3.4, "rgba(20,70,90,.3)");
        pli(1.8, "rgba(20,60,86,.2)");
        spire(1.9, 3);
        pli(1.1, "rgba(240,255,246,.38)");
        c.beginPath();
        c.moveTo(-20, -15);
        c.bezierCurveTo(-13, -24, -4, -27.6, 6, -27);
        pli(4.4, "rgba(255,255,255,.07)");
        pli(2.4, "rgba(255,255,255,.23)");
      },
    });
  });
}
function maison(c, coq, o) {
  if (coq === "bobine") return bobine(c, o.reste ?? 1, o.laine || LAINES[0], o.tour || 0);
  if (coq === "conque") return conque(c, 2, -4, 33, o.col || "#c3a8ff", 0, 1);
  if (doucF()) return maisonF(c, coq);
  if (coq === "lanterne") {
    halo(c, 0, 0, 74, "#ffd98a", 0.75);
    ell(c, 0, 0, 32, 30);
    P(c, "#ffc46b", -30, 30, { b: [-32, -30, 64, 60], p: 7 });
    c.lineWidth = 1.6;
    c.strokeStyle = "rgba(150,70,30,.35)";
    for (const k of [0.36, 0.72]) {
      ell(c, 0, 0, 32 * k, 30);
      c.stroke();
    }
    for (const y of [-34, 26]) {
      c.beginPath();
      c.roundRect(-14, y, 28, 8, 3);
      P(c, "#c4604a", y, y + 8, { o: 1 });
    }
    return;
  }
  if (coq === "encrier") {
    c.beginPath();
    c.moveTo(-12, -30);
    c.lineTo(12, -30);
    c.lineTo(12, -18);
    c.quadraticCurveTo(33, -12, 33, 10);
    c.quadraticCurveTo(33, 28, 18, 28);
    c.lineTo(-18, 28);
    c.quadraticCurveTo(-33, 28, -33, 10);
    c.quadraticCurveTo(-33, -12, -12, -18);
    c.closePath();
    P(c, "#4a62a8", -30, 28, { b: [-33, -30, 66, 58], p: 6 });
    c.beginPath();
    c.moveTo(-25, 8);
    c.quadraticCurveTo(-8, 1, 6, 8);
    c.quadraticCurveTo(18, 13, 25, 7);
    c.quadraticCurveTo(26, 21, 15, 21);
    c.lineTo(-15, 21);
    c.quadraticCurveTo(-26, 21, -25, 8);
    c.closePath();
    c.fillStyle = "rgba(12,16,58,.75)";
    c.fill();
    c.beginPath();
    c.roundRect(-15, -39, 30, 11, 4);
    P(c, "#e8b45a", -39, -28, { o: 1 });
    return;
  }
  /* sa coquille de tous les jours : une spirale */
  c.beginPath();
  c.moveTo(-30, 22);
  c.bezierCurveTo(-40, -12, -14, -38, 12, -30);
  c.bezierCurveTo(26, -34, 40, -26, 44, -34);
  c.bezierCurveTo(44, -10, 36, 22, 6, 28);
  c.closePath();
  P(c, "#8fd6c6", -36, 28, { b: [-36, -36, 80, 64], p: 8 });
  c.lineCap = "round";
  c.lineWidth = 3.4;
  c.strokeStyle = "rgba(20,70,90,.42)";
  c.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = i * 0.27 + 2.6,
      r = 1.5 + i * 0.52;
    c.lineTo(-1 + Math.cos(a) * r * 1.08, 1 + Math.sin(a) * r);
  }
  c.stroke();
}
/* x, y : ses pieds. o.f = "n", "malin" (fier de son coup, le sourire en coin), "rit" de bon cœur, "oh". o.bras 0..1 lève sa grosse pince. o.nu = 1 : il porte sa coquille au-dessus de lui */
function filou(c, x, y, s, o = {}) {
  const t = CALME ? 0 : o.t || 0,
    f = o.f || "n",
    rit = f === "rit" ? Math.sin(t * 17) * 1.6 : f === "malin" ? Math.sin(t * 8) * 0.5 : 0,
    d = o.dir || 1,
    so = o.saut || 0;
  c.save();
  c.translate(x, y + rit - so);
  c.rotate(o.rot || 0);
  c.scale(s * d, s);
  c.lineCap = c.lineJoin = "round";
  const po = o.porte || 0;
  /* sans sa maison, on voit sa queue, ronde et roulée */
  if (po > 0 || (o.mai !== undefined && o.mai < 1)) {
    c.save();
    c.translate(-7, -3 + rit * 0.3);
    c.scale(1.22, 1.22);
    queueMolle(c, ENROULEE);
    c.restore();
  }
  /* la maison derrière lui */
  c.save();
  c.translate(lerp(17, -2, po), lerp(-34, -104, po) - rit);
  c.rotate(lerp(0.2, 0, po) + (o.roule || 0));
  if (o.mai !== undefined) c.scale(o.mai, o.mai);
  maison(c, o.coq || "coquille", o);
  c.restore();
  const D = doucF();
  const pate = (x0, y0, x1, y1, x2, y2, w) => {
    if (D)
      return membreF(
        c,
        (d) => (c.moveTo(x0, y0 + d), c.quadraticCurveTo(x1, y1 + d, x2 - (Math.abs(x2 - x0) < 6 ? d : 0), y2 + (Math.abs(x2 - x0) < 6 ? 0 : d))),
        w,
        x0,
        y0,
        x2,
        y2,
      );
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(x1, y1, x2, y2);
    if (ST === "laine") return brin(c, CORPS, w);
    c.lineWidth = w;
    c.strokeStyle = teinter("#e8713f");
    c.stroke();
  };
  if (D)
    /* les pieds et la hauteur d'avant, mais ses pattes sortent toutes de sous son corps */
    for (let i = 2; i >= 0; i--) {
      const m = Math.sin(t * 7 + i * 2) * (o.marche || 0) * 5,
        px = 4 + i * 17 + m,
        py = 1 - Math.max(0, m) * 0.6;
      membreF(
        c,
        (d) => (c.moveTo(-2, -13 + d), c.bezierCurveTo(2 + i * 6.5, -19 - i * 1.6 + d, px - 3 - i * 0.6, -21 + i * 0.6 + d, px + d * 0.5, py)),
        6,
        -1,
        -14,
        px,
        py,
        i * 0.1,
      );
    }
  else
    for (let i = 0; i < 3; i++) {
      const m = Math.sin(t * 7 + i * 2) * (o.marche || 0) * 5;
      pate(-4 + i * 13, -12, 0 + i * 16, -20 + i, 4 + i * 17 + m, 1 - Math.max(0, m) * 0.6, 6);
    }
  /* corps */
  const corps = (c) => {
    c.beginPath();
    c.moveTo(-34, -20);
    c.bezierCurveTo(-37, -46, 6, -48, 8, -22);
    c.bezierCurveTo(9, -4, -31, -2, -34, -20);
    c.closePath();
  };
  if (D)
    peau(c, "corpsF", CORPS, [-38, -46, 53, 46], (c) => {
      /* son ombre sur sa coquille et sur ses pattes */
      c.save();
      c.translate(2.2, 1.6);
      corps(c);
      c.fillStyle = "rgba(40,20,80,.13)";
      c.strokeStyle = "rgba(40,20,80,.065)";
      c.lineWidth = 3;
      c.fill();
      c.stroke();
      c.restore();
      corps(c);
      peintF(c, CORPS, [-36, -44, 46, 40], { f: (c) => halo(c, -14, -13, 20, "#ffd9b4", 0.34) });
      /* ses joues */
      for (const jx of [-30, 1]) {
        c.save();
        c.translate(jx, -21);
        c.scale(1, 0.72);
        halo(c, 0, 0, 8.6, "#ff5f7c", 0.75);
        c.restore();
      }
    });
  else {
    corps(c);
    P(c, CORPS, -42, -5, { b: [-36, -44, 46, 40], p: 6, o: 2 });
  }
  /* yeux sur leurs tiges */
  for (const [ex, k] of [
    [-24, -1],
    [-5, 1],
  ]) {
    const bx = ex + k * 2 + (o.rx || 0),
      by = -58 + Math.sin(t * 2.2 + k) * 1.2 - (f === "oh" ? 5 : 0);
    pate(ex + 2, -36, ex, -46, bx, by + 6, 5);
    if (D) blancF(c, bx, by, 10);
    else {
      rond(c, bx, by, 10);
      c.fillStyle = "#fffdf6";
      c.fill();
    }
    sansOmbre(c);
    if (f === "rit") {
      c.lineWidth = 3;
      c.strokeStyle = "#1b2a49";
      c.beginPath();
      c.arc(bx, by + 3, 5.4, PI * 1.12, PI * 1.88);
      c.stroke();
    } else {
      const g = o.regard || [-0.5, 0.35];
      rond(c, bx + g[0] * 4.4, by + g[1] * 4.4, f === "oh" ? 3.6 : 4.9);
      c.fillStyle = "#1b2a49";
      c.fill();
      rond(c, bx + g[0] * 4.4 + 1.6, by + g[1] * 4.4 - 1.7, 1.6);
      c.fillStyle = "#fff";
      c.fill();
      const bas = f === "malin" ? (k < 0 ? 4.6 : -4) : 0,
        pli =
          f === "triste"
            ? [by - (k > 0 ? 8.5 : 0.5), by - (k > 0 ? 0.5 : 8.5)]
            : f === "n" || f === "malin"
              ? [by - 4 - k * 2.4 + bas, by - 4 + k * 2.4 + bas]
              : null;
      if (D && pli) {
        /* les mêmes paupières, avec leur ombre douce sur l'œil */
        const lid = (d) => {
          c.beginPath();
          c.moveTo(bx - 14, by - 14);
          c.lineTo(bx + 14, by - 14);
          c.lineTo(bx + 14, pli[1] + d);
          c.lineTo(bx - 14, pli[0] + d);
          c.closePath();
        };
        const e = teinter(CORPS),
          g = c.createLinearGradient(0, by - 10, 0, by + 3);
        g.addColorStop(0, clair(e, 0.2));
        g.addColorStop(1, mix(e, teinter("#b9414e"), 0.12));
        c.save();
        rond(c, bx, by, 10.4);
        c.clip();
        lid(1.5);
        c.fillStyle = "rgba(90,50,110,.16)";
        c.fill();
        lid(0);
        c.fillStyle = g;
        c.fill();
        c.restore();
        continue;
      }
      if (f === "triste") {
        /* les paupières tombent vers l'extérieur */
        c.save();
        rond(c, bx, by, 10.6);
        c.clip();
        c.beginPath();
        c.moveTo(bx - 14, by - 14);
        c.lineTo(bx + 14, by - 14);
        c.lineTo(bx + 14, by - (k > 0 ? 0.5 : 8.5));
        c.lineTo(bx - 14, by - (k > 0 ? 8.5 : 0.5));
        c.closePath();
        c.fillStyle = teinter(CORPS);
        c.fill();
        c.restore();
      }
      if (f === "n" || f === "malin") {
        /* malin : un œil à demi fermé, l'autre grand ouvert */
        c.save();
        rond(c, bx, by, 10.6);
        c.clip();
        c.beginPath();
        c.moveTo(bx - 14, by - 14);
        c.lineTo(bx + 14, by - 14);
        c.lineTo(bx + 14, by - 4 + k * 2.4 + bas);
        c.lineTo(bx - 14, by - 4 - k * 2.4 + bas);
        c.closePath();
        c.fillStyle = teinter(CORPS);
        c.fill();
        c.restore();
      }
    }
  }
  /* bouche et joues */
  if (!D) {
    c.fillStyle = "rgba(255,120,130,.55)";
    ell(c, -30, -21, 4.4, 3);
    c.fill();
    ell(c, 1, -21, 4.4, 3);
    c.fill();
  }
  c.lineWidth = 2.8;
  c.strokeStyle = "#5c2438";
  if (f === "oh") {
    ell(c, -14, -19, 4.2, 5.4);
    c.fillStyle = "#5c2438";
    c.fill();
  } else if (f === "rit") {
    c.beginPath();
    c.moveTo(-24, -25);
    c.quadraticCurveTo(-14, -6, -4, -25);
    c.closePath();
    c.fillStyle = "#5c2438";
    c.fill();
    c.beginPath();
    c.ellipse(-14, -17.5, 4.4, 2.6, 0, 0, TAU);
    c.fillStyle = "#ff9aa0";
    c.fill();
  } else if (f === "malin") {
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(-25, -19);
    c.bezierCurveTo(-17, -13, -4, -12, 0, -27.5);
    c.stroke();
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-3.6, -29);
    c.quadraticCurveTo(0.4, -30, 3.2, -26.6);
    c.stroke();
  } else if (f === "triste") {
    c.beginPath();
    c.moveTo(-21, -15.5);
    c.quadraticCurveTo(-14, -21.5, -7, -15.5);
    c.stroke();
  } else {
    c.beginPath();
    c.moveTo(-24, -21);
    c.quadraticCurveTo(-12, -13, -3, -26);
    c.stroke();
  }
  /* pinces : la grosse salue, la petite reste devant la bouche */
  const pince = (px, py, r, a) => {
    if (D) return pinceF(c, px, py, r, a, r < 10 && !o.porte);
    c.save();
    c.translate(px, py);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, r * 0.8);
    c.bezierCurveTo(-r * 1.25, r * 0.6, -r * 1.2, -r * 1.1, -r * 0.12, -r * 1.25);
    c.quadraticCurveTo(-r * 0.42, -r * 0.5, 0, -r * 0.16);
    c.quadraticCurveTo(r * 0.42, -r * 0.6, r * 0.3, -r * 1.2);
    c.bezierCurveTo(r * 1.2, -r * 0.9, r * 1.1, r * 0.5, 0, r * 0.8);
    c.closePath();
    P(c, "#ff7a4a", -r * 1.2, r * 0.8, { b: [-r, -r * 1.2, r * 2, r * 2], p: 5, nc: 1, o: 2 });
    c.restore();
  };
  const b = o.bras || 0,
    sa = o.salue ? Math.sin(t * 9) * 0.35 * o.salue : 0,
    hx = lerp(-47, D ? -49 : -44, b) /* levée, elle ne cache pas son œil */,
    hy = lerp(-15, -66, b);
  pate(-28, -16, -46, lerp(-6, -20, b), hx + 1, hy + 9, 6.5);
  if (o.boule) {
    const l = Math.abs(d);
    c.save();
    c.translate(hx - 2, hy - 13 - o.boule);
    if (l < 1) c.scale(1 / l, 1);
    boule(c, 0, 0, o.boule, 0, (o.t || 0) * (CALME ? 0 : 2.4));
    c.restore();
  }
  pince(hx, hy, 14, lerp(-0.5, -0.1, b) + sa);
  const b2 = o.porte || 0;
  pate(-2, -12, lerp(4, 22, b2), lerp(-2, -30, b2), lerp(0, 16, b2), lerp(-9, -66, b2), 5);
  pince(lerp(0, 16, b2), lerp(-11, -72, b2), 8.5, 0.35);
  c.restore();
}

/* un long brin avec son ombre douce : trois traits fondus, posés un peu plus bas. Le vrai flou coûtait autant que la moitié de l'image */
function long(c, trace, col, w) {
  c.lineCap = c.lineJoin = "round";
  for (const [k, a] of [
    [1.7, 0.06],
    [1.2, 0.13],
    [0.7, 0.14],
  ]) {
    c.beginPath();
    trace(w * 0.5);
    c.lineWidth = w * k;
    c.strokeStyle = `rgba(4,18,42,${a})`;
    c.stroke();
  }
  c.beginPath();
  trace(0);
  fil(c, col, w, { plat: 1 });
}

/* ---------- la boule de laine ----------
   dessinée une seule fois par couleur, puis tournée et réduite ; la lumière, elle, ne tourne pas */
const _bou = [];
function bouleIm(n) {
  if (!_bou[n]) for (const _ of bouleFait(n));
  return _bou[n];
}
/* les trois boules, quelques brins à la fois, quand rien ne presse : chacune pèse autant que dix images. Vrai quand elles sont prêtes */
let _bouF = null;
function boulesPretes() {
  const n = [0, 1, 2].find((i) => !_bou[i]);
  if (n === undefined) return !(_bouF = null);
  if (!_bouF || _bouF.n !== n) _bouF = { n, f: bouleFait(n) };
  _bouF.f.next();
  return false;
}
function* bouleFait(n) {
  const S = 760,
    R = 110,
    q = toile(S, S),
    k = q.getContext("2d"),
    a = LAINES[n],
    b = LAINES[(n + 1) % 3];
  k.setTransform(S / 240, 0, 0, S / 240, S / 2, S / 2);
  rond(k, 0, 0, R);
  k.fillStyle = fonce(a, 0.28);
  k.fill();
  /* trois paquets de tours, croisés comme sur une vraie pelote */
  const tours = function* (rot, col, L, w, bosse, zone) {
    const z = toile(S, S),
      m = z.getContext("2d");
    m.setTransform(S / 240, 0, 0, S / 240, S / 2, S / 2);
    m.rotate(rot);
    for (const y of L) {
      m.beginPath();
      m.moveTo(-R * 1.1, y);
      m.quadraticCurveTo(0, y + bosse, R * 1.1, y);
      fil(m, col, w, { plat: 1 });
      yield;
    }
    m.globalCompositeOperation = "destination-in";
    m.beginPath();
    zone(m);
    m.fill();
    k.save();
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.shadowColor = "rgba(60,20,60,.45)";
    k.shadowBlur = 14;
    k.drawImage(z, 0, 0);
    k.restore();
    yield;
  };
  const plein = (m) => m.arc(0, 0, R, 0, TAU);
  yield* tours(0.45, a, [-138, -118, -98, -78, -58, -38, -18, 2, 22, 42, 62, 82], 19, 46, plein);
  yield* tours(-0.95, a, [-46, -27, -8, 11, 30], 18, 40, (m) => m.ellipse(0, 14, R * 1.02, 50, 0, 0, TAU));
  yield* tours(1.65, b, [-34, -17], 15, 34, (m) => m.ellipse(0, -10, R * 1.02, 27, 0, 0, TAU));
  const z = k;
  z.globalCompositeOperation = "destination-in";
  rond(z, 0, 0, R);
  z.fill();
  z.globalCompositeOperation = "source-over";
  _bou[n] = q;
  tot(q); /* les trois arrivent ensemble à l'écran, au moment où la laine de Filou étouffe le bruit : prêtes avant */
}
/* l'ombre d'un disque, sans flou à calculer : le même fondu, en dégradé */
function ombreRonde(c, r, b, dy, a) {
  const s = b / 2,
    R1 = r + 2 * s,
    r0 = Math.max(0, r - 2 * s),
    g = c.createRadialGradient(0, dy, 0, 0, dy, R1);
  for (let i = 0; i <= 8; i++) {
    const d = lerp(r0, R1, i / 8),
      u = (d - r) / s;
    g.addColorStop(d / R1, `rgba(4,18,42,${a / (1 + Math.exp(1.7 * u))})`);
  }
  g.addColorStop(1, "rgba(4,18,42,0)");
  rond(c, 0, dy, R1);
  c.fillStyle = g;
  c.fill();
}
function boule(c, x, y, r, n, rot, suite = 0) {
  if (r < 1) return;
  c.save();
  c.translate(x, y);
  ombreRonde(c, r * 0.97, 4 + r * 0.12, 3 + r * 0.07, 0.4);
  rond(c, 0, 0, r * 0.97);
  c.fillStyle = fonce(LAINES[n], 0.25);
  c.fill();
  const d = (r / 110) * 120;
  c.save();
  c.rotate(rot);
  if (suite > 0 && n < 2) {
    c.drawImage(bouleIm(n + 1), -d, -d, d * 2, d * 2);
    c.globalAlpha *= 1 - suite;
  }
  c.drawImage(bouleIm(n), -d, -d, d * 2, d * 2);
  c.restore();
  const g = c.createRadialGradient(-r * 0.38, -r * 0.42, r * 0.1, 0, 0, r);
  g.addColorStop(0, "rgba(255,255,255,.34)");
  g.addColorStop(0.5, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(50,20,80,.34)");
  rond(c, 0, 0, r);
  c.fillStyle = g;
  c.fill();
  c.restore();
}

/* ---------- le jeu : tirer le brin de la boule de laine ----------
   Filou arrive avec sa boule et l'échappe : elle roule jusqu'au milieu. En tirant le brin, on découd la farce, et la vraie mer
   revient autour (cercle : jusqu'où va encore la laine). */
const FILOU_LA = (V) => ({ x: V.R - 84, y: V.H * 0.27 }),
  FILOU_R = (V) => [V.R - 46, V.H * 0.27 + 25, 106, 30, 4]; /* sa corniche : elle le cache tout entier quand il plonge derrière */
/* o.grosse : à la deuxième farce, elle est plus grosse, et il y a plus de laine à tirer.
   o.seul : la dernière fois, elle arrive sans personne derrière. Quand elle est décousue, Filou est au milieu, tout seul, avec l'étoile
   contre lui. Il ne rit pas : il la rend, il regarde Zeni, et il s'en va */
JEUX.decoudre = (V, o1 = {}) => {
  const { H } = V,
    SEUL = !!o1.seul,
    RM = SEUL ? 46 : 26 /* ce qu'il en reste avant le dernier bout */,
    BOULE = o1.grosse ? 122 : 98,
    X = 188,
    Y = H * 0.47,
    PART = [98, 70, 43],
    SOM = 211,
    BES = [330, 250, 180].map((v) => v * (o1.grosse ? 1.3 : 1)),
    ZY = H * 0.815,
    g = {
      z: { x: 92, y: ZY, s: 1.5, f: "n", r: 0 },
      star: { x: X, y: Y, r: 16, vie: 0.2, voile: 1 },
      gagne: false,
      long: SEUL ? 5 : 3.7,
      motY: "max(76px, 11%)",
      motD: SEUL ? 0 : 160 /* la phrase reste à gauche de lui */,
    };
  /* u = ce qu'on voit, v = ce qu'on a tiré, pour chacune des trois couches */
  const L = PART.map(() => ({ u: 0, v: 0 })),
    tip = { x: 0, y: 0 };
  let k = 0,
    pris = null,
    der = null,
    notes = 0,
    frem = 0,
    oh = 0,
    fini = 0,
    nais = 0,
    ici = 0,
    chu = 0;
  /* où il est : au cœur de la boule, puis posé doucement sur la roche, puis derrière elle */
  const placeSeul = () => ({ x: X + 8, y: lerp(Y + 34, RO[1] - 24, doux((fini - 0.55) / 0.7)) + doux((fini - 3.5) / 0.9) * 112 });
  const total = () => L.reduce((s, o, i) => s + o.v * PART[i], 0) / SOM,
    reel = () => L.reduce((s, o, i) => s + o.u * PART[i], 0) / SOM,
    ray = () => RM + (BOULE - RM) * Math.pow(1 - reel(), 0.8),
    /* la roche où elle s'est arrêtée */
    RO = [X, Y + BOULE + 20, 128, 30, 4],
    rot = () => reel() * 11;
  const att = () => {
      const a = 0.75 + reel() * 9.4,
        r = ray() - 5;
      return { x: X + Math.cos(a) * r, y: Y + Math.sin(a) * r, a };
    },
    repos = () => {
      const p = att(),
        d = 62 * doux(nais);
      return { x: p.x + Math.cos(p.a) * d, y: p.y + Math.sin(p.a) * d + 16 * nais };
    };
  {
    const q = att();
    tip.x = q.x;
    tip.y = q.y;
  }
  const coin = Math.max(Math.hypot(X - V.L, Y), Math.hypot(V.R - X, Y), Math.hypot(X - V.L, H - Y), Math.hypot(V.R - X, H - Y)) + 40;
  g.cercle = () => {
    const q = 1 - reel();
    return q > 0.995 ? 1 : q < 0.004 ? 0 : { x: X, y: Y, r: coin * Math.pow(q, 0.92) };
  };
  g.av = () => total();
  const tire = (d) => {
    const o = L[k];
    if (!o) return;
    o.v += d / BES[k];
    if (o.v > 0.9) o.v = 1;
    /* un petit bout qui reste vient tout seul */ const n = Math.floor(total() * 24);
    if (n > notes) {
      notes = n;
      Son.fil(n);
    }
  };
  g.fixe = (c) => {
    rocher(c, ...(SEUL ? RO : FILOU_R(V)).slice(0, 4), mix(PAL.ruines.r, "#ffffff", 0.06), 4);
  };
  g.maj = (dt, t) => {
    if (g.ici) ici += dt;
    if (ici > 0.45 && chu < 1) {
      if (!chu && SEUL) {
        [0, 1, 0, 1].forEach((n, i) => setTimeout(() => Son.note(n, 0.05, 0.4), i * 230));
        reagit(g, "oh", 1.1);
      } else if (!chu) {
        g.mot = T("Oups ! Filou a échappé la boule.");
        reagit(g, "oh", 1.1);
      }
      chu = Math.min(1, chu + dt / 1.15);
      if (chu >= 1) {
        Son.boule();
        reagit(g, "fort", 1);
      }
    }
    if (chu >= 1) nais = Math.min(1, nais + dt * 1.6);
    frem = Math.max(0, frem - dt * 1.5);
    oh = Math.max(0, oh - dt);
    const o = L[k];
    if (o) {
      o.u = vers(o.u, o.v, 7, dt);
      if (o.v >= 1 && o.u > 0.985) {
        o.u = 1;
        k++;
        oh = 1.3;
        g.z.f = "ok";
        Son.fil(0, 1);
      }
    }
    const n = L[k];
    if (n) {
      const b = pris || repos(),
        w = pris ? 0 : (Math.sin(t * 2.6) * 5 + Math.sin(t * 34) * 6 * frem) * nais,
        v = pris ? 26 : nais < 1 ? 20 : 4.5;
      tip.x = vers(tip.x, b.x + (CALME ? 0 : w * 0.8), v, dt);
      tip.y = vers(tip.y, b.y + (CALME ? 0 : w), v, dt);
    }
    g.star.vie = n ? 0.2 + reel() * 0.55 : 1;
    if (SEUL) g.star.a = chu < 1 ? 0 : 1;
    g.z.y = ZY + Math.sin(t * 1.7) * 3;
    if (g.z.f === "ok" && n && oh <= 0) g.z.f = "n";
    if (!n) {
      if (!g.gagne) {
        g.gagne = true;
        /* sous l'étoile : en haut, elle cacherait son rire */
        g.motY = SEUL ? "max(76px, 11%)" : "54%";
        g.motD = 0;
        g.mot = SEUL ? T("Au cœur de la laine, il y avait Filou, tout seul.") : T("Tout était décousu ! Filou a ri de bon cœur.");
      }
      const f0 = fini;
      fini += dt;
      if (SEUL) {
        /* il la serre contre lui, puis il la laisse aller vers Zeni */
        const w = doux((fini - 2) / 0.9);
        g.star.x = lerp(X - 58, g.z.x + 42, w);
        g.star.y = lerp(placeSeul().y - 30, ZY - 74, w) - Math.sin(w * PI) * 34;
        g.z.f = fini < 1.3 ? "oh" : fini < 3.4 ? "inquiet" : "n";
        if (f0 < 1.25 && fini >= 1.25) Son.ploc();
        if (f0 < 2 && fini >= 2) Son.note(5, 0.08, 1.4);
        if (f0 < 3.5 && fini >= 3.5) Son.note(2, 0.06, 1.6);
        return;
      }
      g.star.y = Y - Math.sin(Math.min(1, fini) * PI) * 14;
    }
  };
  const pres = (p) => {
    if (!L[k]) return 0;
    const q = att();
    return (
      Math.min(Math.hypot(p.x - tip.x, p.y - tip.y), Math.hypot(p.x - (tip.x + q.x) / 2, p.y - (tip.y + q.y) / 2)) < 74 ||
      Math.hypot(p.x - X, p.y - Y) < ray() + 34
    );
  };
  g.bas = (p) => {
    der = p;
    if (chu < 1) return;
    if (pres(p)) {
      pris = p;
      tire(32);
    } else frem = 1;
  };
  g.bouge = (p) => {
    const d = der ? Math.min(70, Math.hypot(p.x - der.x, p.y - der.y)) : 0;
    der = p;
    if (chu < 1) return;
    if (!pris && pres(p)) pris = p;
    if (pris) {
      pris = p;
      tire(d);
    }
  };
  g.haut = () => {
    pris = null;
  };
  g.indice = (q) => {
    if (!L[k] || nais < 1) return null;
    const a = repos(),
      e = doux((q - 0.2) / 0.65),
      sx = a.x > 200 ? -1 : 1;
    return { x: a.x + sx * e * 120, y: Math.min(H * 0.9, a.y + e * 130), p: q > 0.16 && q < 0.88 ? 1 : 0 };
  };
  const teinte = () => (L[k] && k < 2 ? mix(LAINES[k], LAINES[k + 1], Math.round(cl((L[k].u - 0.72) / 0.27) * 5) / 5) : LAINES[2]);
  g.dessin = (c, t) => {
    const P0 = FILOU_LA(V),
      u = reel(),
      o = L[k],
      col = teinte(),
      rg = o ? 0 : cl(fini / 0.45);
    g.presence = g.presence ?? 1;
    /* elle lui échappe : de sa pince, elle grandit et roule jusqu'au milieu */
    if (chu < 1) {
      const q = doux(chu);
      if (SEUL) {
        /* elle entre en roulant, sans personne */
        boule(c, lerp(V.L - BOULE - 20, X, q), Y, BOULE, 0, ((X - V.L + BOULE + 20) * (q - 1)) / BOULE);
        return;
      }
      const bx = P0.x - 45,
        by = P0.y - 103;
      if (chu > 0) boule(c, lerp(bx, X, q), lerp(by, Y, q) - Math.sin(q * PI) * 50, lerp(25, BOULE, q), 0, -TAU * q);
      return fl(c, t, u);
    }
    /* du dos de Filou à la boule : c'est la même laine */
    if (o && !SEUL) {
      c.save();
      c.globalAlpha *= nais;
      const r = ray();
      long(
        c,
        (o) => {
          c.moveTo(P0.x + 4, P0.y - 22 + o);
          c.bezierCurveTo(P0.x - 6, P0.y + 78 + Math.sin(t * 1.1) * 5 + o, X + r * 0.9, Y - r * 1.5 + o, X + r * 0.62, Y - r * 0.7 + o);
        },
        col,
        6,
      );
      c.restore();
    }
    /* la pelote que Zeni enroule, et le brin qui y va */
    if (u > 0.004) {
      const pr = 6 + u * 27,
        px = g.z.x + 62 + pr * 0.4,
        py = H * 0.838 - pr * 0.55;
      if (o) {
        const m = 60 + 26 * Math.sin(t * 1.3);
        long(
          c,
          (o) => {
            c.moveTo(tip.x, tip.y + o);
            c.bezierCurveTo(tip.x - 10, tip.y + m + o, px + 70, py + 34 + o, px + pr * 0.5, py + pr * 0.4 + o);
          },
          col,
          6.5,
        );
      }
      boule(c, px, py, pr, u < 0.46 ? 0 : u < 0.79 ? 1 : 2, -u * 12);
    }
    if (!o) {
      /* le dernier bout de laine file dans la pelote, et l'étoile se dégage */
      if (rg < 1) {
        const e = doux(rg),
          px = g.z.x + 98,
          py = H * 0.838 - 16;
        if (SEUL) fl(c, t, u);
        else {
          c.save();
          c.globalAlpha *= 1 - e;
          c.beginPath();
          c.moveTo(P0.x + 4, P0.y - 22);
          c.quadraticCurveTo(P0.x - 6, P0.y + 78, lerp(X + 20, P0.x, e), lerp(Y - 20, P0.y, e));
          brin(c, col, 6 * (1 - e) + 0.5);
          c.restore();
        }
        const x = lerp(tip.x, px, e),
          y = lerp(tip.y, py, e);
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x - 10, lerp(y + 40, py, e), px, py);
        brin(c, col, 6.5 * (1 - e) + 0.5);
        if (e < 0.9) boule(c, X, Y, RM * (1 - e), 2, rot() + e * 3, 0);
        if (SEUL) return;
      }
      return fl(c, t, u);
    }
    if (SEUL && u > 0.8) fl(c, t, u);
    boule(c, X, Y, ray(), k, rot(), cl((o.u - 0.55) / 0.42));
    halo(c, X, Y, ray() * (0.95 + 0.05 * Math.sin(t * 2)), "#ffe49a", 0.35 + u * 0.5);
    const p = att(),
      dx = tip.x - p.x,
      dy = tip.y - p.y,
      d = Math.hypot(dx, dy) || 1,
      mou = cl(1.2 - d / 190) * 34 * nais,
      nx = -dy / d,
      ny = dx / d;
    halo(c, tip.x, tip.y, (40 + 7 * Math.sin(t * 3)) * nais + 1, "#fff3cf", pris ? 0.9 : 0.75);
    long(
      c,
      (o) => {
        c.moveTo(p.x, p.y + o);
        c.bezierCurveTo(
          p.x + dx * 0.3 + nx * mou,
          p.y + dy * 0.3 + ny * mou + o,
          p.x + dx * 0.7 - nx * mou,
          p.y + dy * 0.7 - ny * mou + o,
          tip.x,
          tip.y + o,
        );
      },
      col,
      9,
    );
    if (nais > 0.3) {
      c.beginPath();
      c.arc(tip.x, tip.y, 8.5, 0, TAU * 0.86);
      brin(c, col, 6);
    }
    fl(c, t, u);
  };
  /* Filou : il tient sa boule, l'échappe, regarde la laine s'en aller, reprend sa coquille, salue, puis plonge derrière sa corniche.
     Quand la mer se met à bouger, il n'est plus là */
  const fl = (c, t, u) => {
    if (SEUL) {
      if (u < 0.8) return;
      const p = placeSeul(),
        va = fini > 3.5,
        /* roulé en boule, puis il se déplie */
        de = doux((fini - 0.5) / 0.8);
      if (fini > 4.45) return;
      const peins = (c) =>
        filou(c, p.x, p.y, lerp(0.76, 0.98, de), {
          t: CALME ? 0 : t * 0.6,
          f: "triste",
          coq: "coquille",
          /* il regarde l'étoile, puis Zeni */
          regard: fini < 1.4 ? [-0.5, 0.7] : vise(p.x, p.y - 56, 1, fini < 2.9 ? g.star : g.z),
          bras: 0.28 * de * (1 - doux((fini - 2) / 0.5)),
          rot: (1 - de) * -0.14,
        });
      if (va) derriere(c, RO, V, peins);
      else peins(c);
      return;
    }
    const p = FILOU_LA(V),
      sw = doux((fini - 0.55) / 0.7),
      pa = cl((fini - 2.7) / 0.62),
      rit = fini > 0.9;
    if (pa >= 1) return;
    const lui = (c) =>
      filou(c, p.x, p.y - Math.sin(cl(pa * 1.6) * PI) * 28 + pa * pa * 138, 0.98, {
        t,
        f: rit ? "rit" : ici <= 0 ? "malin" : oh > 0 || (chu > 0 && nais < 1) ? "oh" : "n",
        /* en l'air, la bobine vide se défait, et sa coquille revient */
        coq: fini > 0.92 ? "coquille" : "bobine",
        mai: fini > 0.7 && fini < 1.2 ? (fini < 0.92 ? 1 - doux((fini - 0.7) / 0.2) * 0.98 : 0.02 + 0.98 * doux((fini - 0.92) / 0.26)) : undefined,
        laine: teinte(),
        reste: L[k] ? 1 - u * 0.92 : 0.08 * (1 - cl(fini / 0.4)),
        tour: u * 60,
        boule: chu ? 0 : 26,
        saut: fini > 0.25 ? Math.abs(Math.sin(sw * PI)) * 30 : 0,
        bras: chu < 1 ? 1 - doux(chu * 2.4) : cl((fini - 1.2) * 5),
        salue: cl((fini - 1.3) * 4),
        regard: chu < 1 ? undefined : [cl((tip.x - p.x) / 160, -1, 1), cl((tip.y - p.y) / 200, -1, 1)],
      });
    if (pa > 0.3) derriere(c, FILOU_R(V), V, lui);
    else lui(c);
  };
  g.glisse = null;
  return g;
};
/* il se retourne : de 1 (vers la gauche) à -1, en un quart de seconde */
const volte = (t) => {
  const d = Math.cos(doux(t / 0.28) * PI);
  return Math.abs(d) < 0.14 ? (d < 0 ? -0.14 : 0.14) : d;
};

/* ---------- un niveau en laine ----------
   n.farce : Filou change la mer en laine, dans une scène sans mots qu'on revoit en entier à chaque arrivée (filou-arrive.js). La
   première fois, rien ne la passe. Les fois d'après, un toucher la passe : le jeu commence, et la laine part quand même de lui,
   jamais d'un coup. Ensuite il passe la tête de temps en temps, du côté où on ne joue pas. */
function enLaine(n, g, V) {
  const { H } = V,
    { X, Y, R } = filouOu(V) /* sur sa corniche, plus haut que le jeu */,
    av = g.avant,
    { maj } = g;
  let la = null /* la laine qui finit de couvrir la mer, quand on a passé la scène */,
    tl = n.farce ? -5 : -3,
    e = 0,
    tour = 0;
  g.cercle = () => (la ? { x: la.x, y: la.y, r: lerp(la.r, la.R, doux(la.k)) } : 1);
  g.maj = (dt, T0) => {
    maj(dt, T0);
    if (!g.ici) return;
    if (la && (la.k += dt / 1.3) >= 1) la = null;
    tl += dt;
    const u = tl % 11;
    tour = Math.max(0, Math.floor(tl / 11));
    const vu = tl > 0 && !g.gagne && !(CALME && tour) && u < 2.6 && !(n.k > 73) ? 1 : 0; /* jamais deux Filou à la fois : au sonar, c'est lui qui répond */
    e = vers(e, vu, vu ? 5 : 9, dt);
  };
  g.avant = (c, T0) => {
    if (av) av(c, T0);
    if (e < 0.02) return;
    const d = tour % 2 ? -1 : 1,
      u = tl % 11;
    const x = d > 0 ? V.R + 78 - 84 * e : V.L - 78 + 84 * e,
      y = H * 0.95,
      las = n.k >= 70; /* au chapitre de la Solitude, il ne rit plus : il regarde Zeni jouer */
    filou(c, x, y, 0.95, {
      t: T0,
      dir: d,
      f: las ? "triste" : u > 1 && u < 2.3 ? "malin" : "n",
      coq: "bobine",
      ...(las ? { regard: vise(x, y - 54, d, g.z) } : { bras: 1, boule: 26 }),
    });
  };
  if (!n.farce) return g;
  const fixe = g.fixe;
  g.fixe = (c) => {
    if (fixe) fixe(c);
    roche(R, c, palDe(n));
    anemone(c, V.L + 14, R[1] - 25, 11, "#ffb0c4", 0, 2);
  };
  /* ou = où en est la laine quand la scène s'arrête : 0 = pas encore partie, 1 = partout, sinon son rond */
  const finie = (passee, ou) => {
    filouVu(n.farce);
    if (!passee || ou === 1) return reagit(g, "fort", 1.2);
    const o = ou || { x: X, y: Y - 34, r: 0 };
    la = { ...o, k: 0, R: Math.max(Math.hypot(V.R - o.x, H - o.y), Math.hypot(o.x - V.L, H - o.y), Math.hypot(V.R - o.x, o.y)) + 60 };
    if (!ou) Son.laine();
    reagit(g, "oh", 0.9);
  };
  return avecScene({ jeu: n.farce > 1 ? "filou" + n.farce : "filou", passe: !FILOU_NEUF(n.farce), finie }, g, V);
}

/* ---------- la mer en laine, à l'écran ----------
   Un étage de la page, par-dessus la mer et ses décors, sous la toile du niveau : un fond, un matelas, trois rangs de festons, puis
   les lieux en laine. Tout est peint une fois et ne fait que glisser. L'étage est coupé en rond : le rond grandit ou rétrécit sans
   que rien ne soit repeint (le contenu est agrandi à l'envers, il reste donc en place). */
class MerLaine {
  constructor(lieu) {
    this.e = lieu.querySelector(".avlai");
    this.d = this.e.firstElementChild;
    this.fd = this.d.querySelector(".avlig");
    this.T = [...this.d.querySelectorAll(".avlm")];
    this.cle = "";
    this.on = 0;
  }
  static de(lieu) {
    return (lieu._laine = lieu._laine || new MerLaine(lieu));
  }
  /* elle se peint par étapes, comme les décors ; vrai quand elle est prête. p = la palette du lieu */
  avance(vue, p, n, px) {
    const V = vue.V,
      u = vue.u,
      ks = Math.min(vue.kd, 2.7),
      cle = [Math.round(V.H), Math.round(V.R - V.L), ks.toFixed(2), p.t, p.b].join();
    if (cle !== this.cle) {
      this.cle = cle;
      const M = 70,
        W = V.R - V.L,
        z = Math.max(0.42, Math.min(1, W / 480)),
        q0 = MATIERES.laine.pal(p),
        L = MATIERES.laine;
      this.fd.style.background = `linear-gradient(${q0.t}, ${mix(q0.t, q0.b, 0.5)})`;
      /* le matelas dépasse d'un carreau : il peut avancer sans fin */
      this.B = [
        { x: V.L - 58, y: -58, w: W + 116, h: V.H + 116 },
        ...[0, 1, 2].map((i) => ({ x: V.L - M, y: L.haut(V.H, i, z), w: W + 2 * M, h: L.bas(V.H, i, z) - L.haut(V.H, i, z) })),
      ];
      this.L = this.B.map((b, i) => {
        const e = this.T[i];
        e.width = Math.round(b.w * ks);
        e.height = Math.round(b.h * ks);
        Object.assign(e.style, { width: b.w * u + "px", height: b.h * u + "px" });
        const peins = function* (c) {
          c.scale(ks, ks);
          c.translate(-b.x, -b.y);
          if (i) return yield* MAT.festons(c, q0, b.x, b.w, V.H, i - 1, z);
          c.fillStyle = tissu(c, "matelas");
          c.fillRect(b.x, b.y, b.w, b.h);
        };
        return new Lent(e.getContext("2d"), peins, () => {
          const q = [K, EV, DEC];
          K = ks;
          EV = DEC = 1;
          matiere("laine");
          return () => (([K, EV, DEC] = q), matiere("lueurs"));
        });
      });
    }
    while (this.L.length) {
      if (!(px ? this.L[0].donne(px) : this.L[0].avance(n))) return false;
      this.L.shift();
      if (n < 1e6) return false;
    }
    return true;
  }
  /* q : le rond ({x, y, r, plein}), dans le repère de l'écran */
  pose(vue, q, op) {
    const V = vue.V,
      u = vue.u,
      e = this.e,
      on = q.r > 2 && op > 0 ? 1 : 0;
    if (on !== this.on) {
      this.on = on;
      e.classList.toggle("avla", !!on);
    }
    if (!on) return;
    const R = (this.R = Math.hypot(V.R - V.L, V.H) * u + 60),
      r = q.plein ? R : Math.min(R, q.r * u),
      s = r / R,
      x = q.plein ? ((V.R - V.L) * u) / 2 : (q.x - V.L) * u,
      y = q.plein ? (V.H * u) / 2 : q.y * u;
    if (this.R0 !== R) {
      this.R0 = R;
      Object.assign(e.style, { left: -R + "px", top: -R + "px", width: 2 * R + "px", height: 2 * R + "px" });
      Object.assign(this.d.style, { left: R + "px", top: R + "px", width: (V.R - V.L) * u + "px", height: V.H * u + "px" });
    }
    const pl = q.plein ? 1 : 0;
    if (pl !== this.pl) e.style.borderRadius = (this.pl = pl) ? "0" : "50%";
    const f = (e, t) => e._f !== t && (e.style.transform = e._f = t);
    f(e, `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(5)})`);
    f(this.d, `scale(${(1 / s).toFixed(5)}) translate(${(-x).toFixed(2)}px,${(-y).toFixed(2)}px)`);
    if (e._o !== op) e.style.opacity = e._o = op;
    /* le matelas suit la caméra de loin, les festons se balancent, chacun à son rythme */
    const t = CALME ? 0 : vue.t,
      m = (v) => ((v % 58) + 58) % 58,
      B = this.B;
    f(
      this.T[0],
      `translate(${((B[0].x - V.L + 58 - m(vue.cam.x * 0.12 - t * 2.2)) * u).toFixed(2)}px,${((B[0].y + 58 - m(vue.cam.y * 0.12)) * u).toFixed(2)}px)`,
    );
    for (let i = 0; i < 3; i++) {
      const b = B[i + 1],
        dx = Math.sin(t * (0.3 + i * 0.07) + i * 2.1) * (26 + i * 9),
        dy = Math.sin(t * 0.5 + i * 1.7) * 5;
      f(this.T[i + 1], `translate(${((b.x - V.L + dx) * u).toFixed(2)}px,${((b.y + dy) * u).toFixed(2)}px)`);
    }
  }
  vide() {
    if (!this.cle) return;
    this.cle = "";
    this.L = [];
    this.on = 0;
    this.e.classList.remove("avla");
    for (const e of this.T) e.width = e.height = 1;
  }
}
/* les fils et les images de la farce, dessinés une fois à l'écart avant qu'on les voie (vues.js, chauffe) : une petite chose à la fois */
const CHAUFFE_LAINE = [
  (c) => bouleIm(0),
  (c) => bouleIm(1),
  (c) => bouleIm(2),
  (c) => bordLaine(c, { x: 200, y: 300, r: 200 }, 0),
  (c) => [4, 12, 20, 28, 36, 44, 52].forEach((r) => bordLaine(c, { x: 200, y: 300, r }, 0)),
  (c) => filou(c, 200, 300, 0.98, { coq: "bobine", bras: 1, boule: 26, f: "rit" }),
  (c) => filou(c, 200, 300, 0.98, { coq: "coquille", f: "oh" }),
  (c) =>
    LAINES.forEach(
      (l, i) =>
        i < 2 &&
        [0, 1, 2, 3, 4, 5].forEach(
          (q) => ((c.beginPath(), c.moveTo(0, 0), c.lineTo(50, 50)), [6, 7, 9].forEach((w) => fil(c, mix(l, LAINES[i + 1], q / 5), w, { plat: 1 }))),
        ),
    ),
];
/* le bord du rond : une bordure à festons, un gros fil, et un rang de points */
function bordLaine(c, { x, y, r }, t) {
  const n = Math.max(7, Math.round((r * TAU) / 58)),
    a0 = CALME ? 0 : t * 0.05,
    k = 1 + 24 / Math.max(r, 24),
    e = cl(r / 60);
  c.save();
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * TAU,
      b = a0 + ((i + 1) / n) * TAU,
      P = (q, m) => [x + Math.cos(q) * r * m, y + Math.sin(q) * r * m];
    if (!i) c.moveTo(...P(a, 1));
    c.bezierCurveTo(...P(a, k), ...P(b, k), ...P(b, 1));
  }
  c.closePath();
  c.moveTo(x + Math.max(0, r - 5), y);
  c.arc(x, y, Math.max(0, r - 5), 0, TAU, true);
  c.fillStyle = "#fff1dc";
  c.fill();
  c.lineWidth = 1.6;
  c.strokeStyle = "rgba(120,84,60,.35)";
  c.stroke();
  rond(c, x, y, Math.max(1, r - 3));
  fil(c, LAINES[0], 8 * e + 1, { ras: 1 });
  if (r > 40) {
    rond(c, x, y, r - 15);
    couture(c, "#ffffff", 2.2, 0.8, 8, 7);
  }
  c.restore();
}
