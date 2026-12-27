/* Aventure, les jeux du chapitre 8 : trois nouveaux (la caresse, l'ombre juste, la porte à deux). Les six autres sont déjà venus, avec
   une nouvelle idée : leurs options sont dans niveaux.js (opt). Tout le chapitre parle d'être seul, ou à deux. */
/* ---------- la grande tortue ----------
   Son dos est découpé en plaques, comme une vraie carapace : chaque plaque est la part de dos la plus proche de son centre. */
const DOS_TORTUE = Array.from({ length: 41 }, (_, i) => {
  const a = PI + (i / 40) * PI;
  return [Math.cos(a) * 134, 50 + Math.sin(a) * 146 * (1 - 0.05 * Math.cos(a * 2))];
}).concat(Array.from({ length: 19 }, (_, i) => [134 - ((i + 1) / 20) * 268, 50 + Math.sin(((i + 1) / 20) * PI) * 26]));
const PLAQUES_TORTUE = (() => {
  const C = [
      [0, -88],
      [-56, -66],
      [56, -66],
      [0, -36],
      [-98, -14],
      [98, -14],
      [-49, -10],
      [49, -10],
      [-108, 38],
      [108, 38],
    ],
    coupe = (L, [x, y], [X, Y]) => {
      /* garde ce qui est plus près de (x, y) que de (X, Y) */
      const d = ([a, b]) => (a - (x + X) / 2) * (X - x) + (b - (y + Y) / 2) * (Y - y),
        R = [];
      L.forEach((p, i) => {
        const n = L[(i + 1) % L.length],
          u = d(p),
          v = d(n);
        if (u <= 0) R.push(p);
        if (u < 0 !== v < 0) R.push([lerp(p[0], n[0], u / (u - v)), lerp(p[1], n[1], u / (u - v))]);
      });
      return R;
    },
    dos = DOS_TORTUE.map(([x, y]) => [x * 0.94, (y + 10) * 0.94 - 10]);
  return C.map((p, i) => {
    let L = [...dos];
    C.forEach((r, j) => j !== i && (L = coupe(L, p, r)));
    L = coupe(L, p, [0, 72]); /* la place de sa tête */
    const x = L.reduce((s, q) => s + q[0], 0) / L.length,
      y = L.reduce((s, q) => s + q[1], 0) / L.length;
    /* un petit vide entre deux plaques, et des coins ronds */
    return { x, y, L: L.map(([a, b]) => [x + (a - x) * 0.93, y + (b - y) * 0.93]) };
  });
})();
const traceTortue = (c, L) => {
  c.beginPath();
  L.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y));
  c.closePath();
};
const PEAU_TORTUE = "#8fd8c0",
  DOS_COL = "#4c6fb0";
/* sa carapace, peinte une fois : le bord épais, puis les plaques, chacune avec ses anneaux de croissance */
function carapace(c) {
  traceTortue(c, DOS_TORTUE);
  chair(c, mix(DOS_COL, "#26306e", 0.3), [-136, -112, 272, 190], { ly: 0.3, g: 0.5 });
  c.save();
  traceTortue(c, DOS_TORTUE);
  c.clip();
  c.lineWidth = 2;
  c.strokeStyle = "rgba(190,230,255,.22)";
  c.beginPath();
  for (let i = 0; i < 17; i++) {
    const a = PI + (i / 16) * PI;
    c.moveTo(Math.cos(a) * 118, 44 + Math.sin(a) * 138);
    c.lineTo(Math.cos(a) * 140, 50 + Math.sin(a) * 164);
  }
  c.stroke();
  c.restore();
  PLAQUES_TORTUE.forEach((p, i) => {
    const xs = p.L.map((q) => q[0]),
      ys = p.L.map((q) => q[1]),
      b = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    c.lineJoin = "round";
    traceTortue(c, p.L);
    chair(c, mix(DOS_COL, i % 2 ? "#5fa0c8" : "#6c7fd0", 0.4), b, {
      ly: 0.34,
      f(c) {
        c.lineWidth = 1.7;
        for (const k of [0.78, 0.56, 0.34]) {
          traceTortue(
            c,
            p.L.map(([x, y]) => [p.x + (x - p.x) * k, p.y + 5 * (1 - k) + (y - p.y) * k]),
          );
          c.strokeStyle = k > 0.5 ? "rgba(22,24,92,.26)" : "rgba(226,246,255,.24)";
          c.stroke();
        }
      },
    });
  });
}
/* le bord de sa carapace, d'un côté : les nageoires de devant passent dessous */
function bordTortue(c) {
  c.beginPath();
  c.moveTo(134, 40);
  c.bezierCurveTo(140, 52, 136, 60, 124, 63);
  c.quadraticCurveTo(92, 75, 56, 78);
  c.quadraticCurveTo(47, 74, 54, 66);
  c.quadraticCurveTo(100, 62, 134, 40);
  c.closePath();
  chair(c, mix(DOS_COL, "#7f8fe0", 0.3), [46, 38, 92, 44], { ly: 0.3, g: 0.5, ep: 20 });
}
/* une nageoire, l'attache en (0, 0), le bout vers le bas : une longue pagaie, avec ses écailles */
function pagaie(c) {
  c.beginPath();
  c.moveTo(-20, -8);
  c.bezierCurveTo(-34, 40, -30, 96, 2, 148);
  c.bezierCurveTo(12, 158, 22, 150, 21, 138);
  c.bezierCurveTo(18, 92, 26, 44, 20, -8);
  c.closePath();
  chair(c, PEAU_TORTUE, [-32, -8, 58, 164], {
    lx: 0.6,
    ly: 0.3,
    f(c) {
      c.lineWidth = 1.3;
      c.strokeStyle = "rgba(28,70,110,.24)";
      c.fillStyle = "rgba(70,130,150,.2)";
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 3; i++) {
          const y = 14 + j * 15,
            w = lerp(1, 0.42, j / 9),
            x = lerp(-18, 2, (j / 9) ** 1.4) + i * 15 * w;
          ell(c, x, y, 7.4 * w, 6.4 * w, 0.2);
          c.fill();
          c.stroke();
        }
    },
  });
}
/* sa tête, sans les yeux : large et ronde, les écailles du front, un bec doux */
function teteTortue(c) {
  c.beginPath();
  c.moveTo(0, -37);
  c.bezierCurveTo(36, -38, 52, -14, 48, 8);
  c.bezierCurveTo(45, 30, 24, 41, 0, 42);
  c.bezierCurveTo(-24, 41, -45, 30, -48, 8);
  c.bezierCurveTo(-52, -14, -36, -38, 0, -37);
  c.closePath();
  chair(c, PEAU_TORTUE, [-51, -38, 102, 80], {
    ly: 0.36,
    l: 0.46,
    f(c) {
      halo(c, 0, 26, 40, "#eafff2", 0.7);
      c.lineWidth = 1.5;
      c.strokeStyle = "rgba(28,70,110,.28)";
      c.fillStyle = "rgba(70,130,150,.2)";
      for (const [x, y, a, b] of [
        [0, -26, 11, 7.4],
        [-20, -24, 8, 6.4],
        [20, -24, 8, 6.4],
        [0, -12, 7.4, 5.6],
        [-39, -4, 5, 7],
        [39, -4, 5, 7],
        [-42, 11, 4, 6],
        [42, 11, 4, 6],
      ]) {
        ell(c, x, y, a, b);
        c.fill();
        c.stroke();
      }
    },
  });
}
/* La caresse : la grande tortue ne dort pas. On passe le doigt sur son dos, plaque après plaque ; chacune s'allume, ses yeux se
   ferment peu à peu, et ses nageoires lâchent l'étoile. Trop vite, elle sursaute, et rien ne s'allume */
JEUX.caresse = (V) => {
  const H = V.H,
    q = cl(H / 780, 0.72, 1.04),
    fx = FX(),
    FR = Frotte(),
    C0 = { x: 200, y: H * 0.335 },
    E = PLAQUES_TORTUE.map((p, i) => ({ ...p, i, l: 0, v: 0 })),
    TX = (e) => C0.x + e.x * q,
    TY = (e) => C0.y + e.y * q,
    g = {
      z: { x: 66, y: H * 0.86, s: 1.42 * q, f: "n", r: 0 },
      star: { x: 200, y: C0.y + 226 * q, r: 15, vie: 0.35 },
      gagne: false,
    },
    B2 = BOND(g);
  let but = null,
    vit = 0,
    der = 0,
    bu = 0.4 /* ce qui peut s'allumer tout de suite : chaque plaque prend son temps, même avec un doigt très rapide */,
    dort = 0,
    fin = 0,
    fr = 0,
    rx = 0,
    ry = 0;
  const moy = () => E.reduce((s, e) => s + e.l, 0) / E.length,
    ici = (d) => {
      let m = 46,
        r = null;
      for (const e of E) {
        const l = Math.hypot((d.x - C0.x) / q - e.x, (d.y - C0.y) / q - e.y);
        if (e.l < 1 && l < m) ((m = l), (r = e));
      }
      return r;
    },
    passe = (d, l) => {
      const e = ici(d);
      if (!e || l <= 0) return;
      const m = Math.min(l, bu, 1 - e.l);
      bu -= m;
      e.l += m;
      if (e.l > 0.995) {
        e.l = 1;
        const n = E.filter((f) => f.l >= 1).length;
        Son.note([2, 4, 5, 7, 5, 4, 5, 4, 2, 0][n - 1], 0.085, 1.5);
        fx.pop(TX(e), TY(e), 5, 50, 3);
      }
    };
  g.av = () => Math.floor(moy() * 20);
  g.bas = (d) => {
    /* poser le doigt ne suffit pas : c'est la caresse qui réchauffe */
    but = d;
    vit = 0;
  };
  g.bouge = (d) => {
    if (!but) return g.bas(d);
    const l = Math.hypot(d.x - but.x, d.y - but.y),
      v = l / Math.max(0.006, d.dt || 0.016),
      n = Math.max(1, Math.ceil(l / 16));
    vit = lerp(vit, v, 0.35);
    if (vit > 2100 && fin <= 0) {
      if (fr < 0.2) Son.note(1, 0.05, 0.3);
      fr = 1;
    } else for (let i = 1; i <= n; i++) passe({ x: lerp(but.x, d.x, i / n), y: lerp(but.y, d.y, i / n) }, l / n / 74);
    but = d;
  };
  g.haut = () => {
    but = null;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    fr = Math.max(0, fr - dt * 1.6);
    bu = Math.min(0.4, bu + dt / 0.44);
    FR.maj(dt, B2.on || moy() >= 1 ? null : but);
    const m = moy();
    dort = vers(dort, m >= 1 ? 1 : m * 0.8, m >= 1 ? 2 : 4, dt);
    for (const e of E) e.v = vers(e.v, e.l, 8, dt);
    /* elle suit la main des yeux, puis elle regarde devant elle */
    rx = vers(rx, but ? cl((but.x - C0.x) / 150, -1, 1) : 0, 5, dt);
    ry = vers(ry, but ? cl((but.y - C0.y - 70 * q) / 160, -1, 0.4) : 0.1, 5, dt);
    if (B2.on) return;
    g.star.vie = 0.35 + dort * 0.65;
    g.star.y = C0.y + 226 * q + Math.sin(t * 1.4) * 3;
    g.z.y = H * 0.86 + Math.sin(t * 1.7) * 3;
    g.z.f = fr > 0.4 ? "oups" : m > 0.6 ? "ok" : "n";
    if (m >= 1) {
      const a = fin;
      fin += dt;
      [0.35, 0.8, 1.3].forEach((x, i) => a < x && fin >= x && Son.note([4, 2, 0][i], 0.08, 1.8));
      if (fin > 1.9) B2.go(V);
    }
  };
  g.dessin = (c, t) => {
    const T0 = CALME ? 0 : t,
      so = 1 + Math.sin(T0 * (1.9 - dort)) * (0.008 + dort * 0.012),
      sh = CALME ? 0 : Math.sin(t * 36) * 2.4 * fr,
      yT = Math.sin(T0 * 0.8) * 4,
      ou = doux((dort - 0.72) / 0.28);
    if (!SOLIDE) halo(c, C0.x, C0.y, 250 * q, "#8fc8ff", 0.26 + dort * 0.3);
    c.save();
    c.translate(C0.x + sh, C0.y + yT);
    c.scale(q, q);
    /* les nageoires de derrière dépassent de chaque côté */
    for (const s of [-1, 1]) {
      c.save();
      c.translate(s * 112, 52);
      c.scale(s, 1);
      c.rotate(-1.05 + Math.sin(T0 * 1.1 + s) * 0.07 - ou * 0.1);
      c.scale(0.62, 0.62);
      peau(c, "pagaie", PEAU_TORTUE, [-32, -8, 58, 164], pagaie);
      c.restore();
    }
    /* sur son dos poussent des coraux : de loin, on dirait une île */
    if (!SOLIDE || 1) {
      corail(c, -34, -98, 44, "#ff9fb0", 3);
      corail(c, 20, -103, 34, "#ffc47a", 6);
      anemone(c, 62, -88, 10, "#c9a6ff", T0, 2);
    }
    c.save();
    c.scale(1 / so, so);
    peau(c, "carapace", DOS_COL, [-136, -112, 272, 190], carapace);
    if (!SOLIDE)
      for (const e of E) {
        if (e.v < 0.02) {
          /* endormies, elles respirent l'une après l'autre : on voit que c'est là qu'on passe la main */
          const a = CALME ? 0.4 : Math.max(0, Math.sin(t * 1.7 - e.i * 0.7)) ** 3;
          traceTortue(c, e.L);
          c.lineWidth = 2.4;
          c.strokeStyle = `rgba(255,240,196,${0.12 + 0.42 * a})`;
          c.stroke();
          continue;
        }
        const f = c.createRadialGradient(e.x, e.y, 0, e.x, e.y, 52);
        f.addColorStop(0, `rgba(255,248,214,${0.95 * e.v})`);
        f.addColorStop(0.45, `rgba(255,220,140,${0.62 * e.v})`);
        f.addColorStop(1, `rgba(255,190,120,${0.2 * e.v})`);
        halo(c, e.x, e.y, 66, "#ffe3a0", 0.5 * e.v);
        traceTortue(c, e.L);
        c.fillStyle = f;
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = `rgba(255,250,226,${0.6 * e.v})`;
        c.stroke();
      }
    c.restore();
    /* sa tête sort de sous la carapace, et se pose quand elle s'endort */
    c.save();
    c.translate(0, 80 + dort * 8);
    c.rotate(Math.sin(T0 * 0.7) * 0.025 * (1 - dort) + ou * 0.05);
    peau(c, "tetetortue", PEAU_TORTUE, [-51, -38, 102, 80], teteTortue);
    if (!SOLIDE) {
      const lid = fr > 0.3 ? 0 : 0.06 + dort * 0.62,
        clig = !CALME && dort < 0.5 && (t * 0.23) % 1 < 0.035 ? 1 : 0;
      for (const s of [-1, 1]) {
        const x = s * 25,
          y = 3,
          r = 11.5 + 1.6 * fr;
        if (dort > 0.86 || clig) {
          c.beginPath();
          c.arc(x, y - 3, 10.5, 0.3, PI - 0.3);
          c.lineWidth = 3.4;
          c.lineCap = "round";
          c.strokeStyle = "#1c1c4d";
          c.stroke();
        } else {
          oeilF(c, x + rx * 1.8, y + ry * 1.6, r);
          /* sa paupière, de la couleur de sa peau, tombe peu à peu */
          const yl = y - r * 1.2 + lid * r * 2.2;
          c.save();
          c.beginPath();
          c.rect(x - 22, y - 30, 44, yl - y + 30);
          c.clip();
          rond(c, x, y, r * 1.36);
          c.fillStyle = mix(teinter(PEAU_TORTUE), "#4f9aa8", 0.2);
          c.fill();
          c.restore();
          const w = r * 1.36 * Math.sqrt(Math.max(0.05, 1 - ((yl - y) / (r * 1.36)) ** 2));
          c.beginPath();
          c.moveTo(x - w, yl);
          c.quadraticCurveTo(x, yl + 2.4, x + w, yl);
          c.lineWidth = 2.6;
          c.lineCap = "round";
          c.strokeStyle = "rgba(24,40,92,.8)";
          c.stroke();
        }
        halo(c, s * 36, 20, 13, "#ff8fb0", 0.35 + 0.3 * dort);
      }
      /* le bec : un petit trait las, puis un sourire */
      c.beginPath();
      c.moveTo(-13, 25 + dort * 0.5);
      c.quadraticCurveTo(0, 24 + dort * 9, 13, 25 + dort * 0.5);
      c.lineWidth = 2.8;
      c.lineCap = "round";
      c.strokeStyle = "rgba(28,40,92,.8)";
      c.stroke();
    }
    c.restore();
    c.restore();
    /* elle dort : quelques bulles tranquilles */
    if (ou > 0.4 && !SOLIDE)
      for (let i = 0; i < 3; i++) {
        const k = (T0 * 0.26 + i / 3) % 1;
        bulle(c, C0.x + 46 * q + k * 34 + Math.sin(k * 8) * 6, C0.y + 86 * q - k * 100, 4 + k * 8, Math.min(1, (1 - k) * 3) * ou);
      }
    if (but && !B2.on) halo(c, but.x, but.y, 46, "#ffffff", 0.35);
    FR.dessin(c, t);
    fx.dessin(c);
  };
  /* ses deux grandes nageoires gardent l'étoile ; elles s'ouvrent quand elle dort */
  g.avant = (c, t) => {
    const T0 = CALME ? 0 : t,
      ou = doux((dort - 0.72) / 0.28),
      yT = Math.sin(T0 * 0.8) * 4;
    c.save();
    c.translate(C0.x, C0.y + yT);
    c.scale(q, q);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(s * 88, 74);
      c.scale(s, 1);
      c.rotate(lerp(0.44, -0.5, ou) + Math.sin(T0 * 1.2 + s * 0.6) * 0.03 + 0.05 * fr);
      peau(c, "pagaie", PEAU_TORTUE, [-32, -8, 58, 164], pagaie);
      c.restore();
      /* elles sortent de sous le bord de la carapace */
      c.save();
      c.scale(s, 1);
      peau(c, "bordtortue", DOS_COL, [46, 38, 92, 44], bordTortue);
      c.restore();
    }
    c.restore();
  };
  g.glisse = g.avant;
  g.presse = () => moy() < 0.06 && !B2.on;
  g.indice = (k) =>
    FR.main(
      k,
      [0, 1, 4, 8, 6, 3, 7, 9, 5, 2]
        .map((i) => E[i])
        .filter((e) => e.l < 1)
        .map((e) => ({ x: TX(e), y: TY(e) })),
      42 * q,
    );
  return g;
};

/* ---------- L'ombre juste ----------
   Un tas de coquillages posé devant une lanterne. On le tourne en glissant de côté, et son ombre, sur le mur, dessine un poisson, puis
   Filou, puis l'étoile. Chaque morceau : x, y, demi-largeur, demi-hauteur, angle, profondeur. De face, tout se rejoint */
const OMBRES_JUSTES = [
  [
    [-2, 0, 54, 36, 0, 40],
    [-38, 2, 34, 26, 0, -70],
    [34, 0, 36, 27, 0, 82],
    [66, 0, 20, 14, 0, -40],
    [96, -20, 27, 13, -0.75, 66],
    [96, 20, 27, 13, 0.75, -84],
    [0, -38, 22, 12, 0.35, -60],
    [8, 36, 18, 10, -0.4, 74],
  ],
  [
    [34, -10, 48, 46, 0.2, -54],
    [-18, 28, 42, 24, 0, 62],
    [-40, -14, 5.5, 24, -0.08, -80],
    [-14, -16, 5.5, 24, 0.1, 76],
    [-42, -40, 13, 13, 0, 44],
    [-11, -42, 13, 13, 0, -62],
    [-78, 4, 20, 25, -0.35, 86],
    [2, 47, 52, 8, 0, -36],
  ],
  [0, 1, 2, 3, 4]
    .map((i) => {
      const a = (i / 5) * TAU - PI / 2;
      return [Math.cos(a) * 52, Math.sin(a) * 52, 40, 21, a, [70, -88, 60, -60, 92][i]];
    })
    .concat([
      [0, 0, 40, 38, 0, 20],
      [0, 0, 26, 26, 0, -74],
      [0, 0, 26, 26, 0, 80],
    ]),
];
/* o.grand : une tortue, une baleine, puis Zeni lui-même, bien plus grand que lui ; et le tas ne tient pas tout à fait en place */
const OMBRES_GRANDES = [
  [
    [4, -6, 56, 34, 0, 40],
    [2, 12, 48, 20, 0, -70],
    [-70, -10, 22, 17, 0.12, 82],
    [-48, 0, 18, 10, 0.3, -40],
    [-24, 38, 12, 32, 0.75, 66],
    [40, 30, 9, 20, -0.75, -84],
    [64, 10, 14, 6, 0.35, -60],
    [8, -26, 36, 18, 0, 74],
  ],
  [
    [-14, 4, 62, 40, 0, 40],
    [-46, 10, 38, 33, 0, -70],
    [44, -2, 38, 21, -0.3, 82],
    [78, -20, 22, 9, -0.7, -40],
    [92, -46, 8, 21, -0.55, 66],
    [106, -32, 21, 8, -0.15, -84],
    [-8, 42, 11, 20, 0.5, -60],
    [-34, -52, 6, 15, 0.1, 74],
  ],
  [
    [0, 18, 38, 44, 0, -54],
    [0, 34, 40, 32, 0, 62],
    [0, -10, 31, 28, 0, -80],
    [-46, 26, 13, 13, 0, 76],
    [46, 26, 13, 13, 0, 44],
    [5, -50, 3.6, 20, 0.22, -62],
    [12, -74, 11, 11, 0, 86],
    [0, 56, 31, 12, 0, -36],
  ],
];
/* o.monstre : trois ombres qui font peur, tant qu'on les voit de travers. Bien tournées : un poisson-lanterne, un crabe, puis quelqu'un
   de tout petit qui se bouche les oreilles. Le grondement fait tourner le tas ; une main posée le retient */
const OMBRES_MONSTRES = [
  [
    [-10, 12, 54, 40, 0, 66],
    [-26, 4, 40, 34, 0, -88],
    [54, 10, 24, 13, -0.55, 92],
    [56, 22, 24, 13, 0.55, -78],
    [-34, -46, 4, 22, -0.45, -96],
    [-50, -62, 13, 13, 0, 84],
    [-4, -28, 24, 13, 0.25, -60],
    [-6, 50, 18, 10, 0.2, 90],
  ],
  [
    [0, 18, 58, 32, 0, 60],
    [0, 26, 48, 26, 0, -86],
    [-66, -24, 20, 16, -0.5, 96],
    [66, -24, 20, 16, 0.5, -90],
    [-56, 0, 8, 22, -0.5, -70],
    [56, 0, 8, 22, 0.5, 84],
    [-18, -24, 4.4, 18, -0.1, 74],
    [18, -24, 4.4, 18, 0.1, -96],
  ],
  [
    [0, 26, 40, 36, 0, 58],
    [0, 2, 36, 33, 0, -84],
    [-42, 0, 13, 15, 0.2, 94],
    [42, 0, 13, 15, -0.2, -92],
    [-44, 24, 8, 20, 0.35, -76],
    [44, 24, 8, 20, -0.35, 82],
    [-15, 60, 14, 8, 0, 70],
    [15, 60, 14, 8, 0, -68],
  ],
];
JEUX.forme = (V, o = {}) => {
  const MO = !!o.monstre,
    OJ = MO ? OMBRES_MONSTRES : o.grand ? OMBRES_GRANDES : OMBRES_JUSTES,
    GR = !!o.grand || MO,
    BR = MO ? Gronde(V, { per: 3.4, pret: 0.8, fort: 0.85 }) : null,
    /* le geste est déjà connu : la main ne vient que si on n'y arrive pas, ou si on ne touche rien, et repart dès que l'ombre est bonne */
    AI = Rare({ vain: 4, calme: 5, long: 12 }),
    H = V.H,
    p = o.pal,
    q = cl(H / 790, 0.7, 1),
    fx = FX(),
    X = 200,
    OY = H * 0.35,
    TY = H * 0.735,
    N = OJ.length,
    /* de combien le tas est tourné quand il arrive : jamais tout près de la bonne place */
    DEP = [1.75, -1.95, 2.2],
    COL = ["#f7c6a8", "#c9b0ee", "#ffb0a0", "#8fd6c6", "#ffd08a", "#ff9fc0", "#9fc6ff", "#e2b6ee"],
    g = {
      z: { x: 66, y: H * 0.87, s: 1.36, f: "n", r: 0 },
      star: MO ? { x: X + 34 * q, y: OY + 34 * q, r: 9, vie: 0, voile: 1, a: 0 } : { x: X, y: OY, r: 40 * q, vie: 0, voile: 1, a: 0 },
      /* le tas qu'on fait tourner : la phrase du conte n'y va pas */
      garde: [[X - 130, TY - 46 * q, X + 130, TY + 84 * q]],
      gagne: false,
      long: 1.8,
    };
  let i = 0,
    a = DEP[0],
    a0 = 0 /* où il en était quand on a posé le doigt */,
    va = 0,
    tz = 0,
    but = null,
    tient = 0,
    vie = 0 /* depuis quand l'ombre est vivante */,
    ec = 1,
    kb = 0 /* ce que le grondement fait encore tourner */,
    fin = 0;
  const err = () => Math.abs(Math.sin(a)),
    juste = () => Math.round(a / PI) * PI;
  g.av = () => i * 10 + (err() < 0.4 ? 1 : 0);
  g.bas = (d) => {
    but = d;
    a0 = a;
  };
  g.bouge = (d) => {
    if (!but) return g.bas(d);
    const v = (d.x - but.x) * 0.0092;
    but = d;
    if (vie || fin) return;
    a += v;
    va = v * 30;
  };
  g.haut = () => {
    /* un vrai geste, et l'ombre n'est toujours pas la bonne : un essai manqué */
    if (but && !vie && !fin && Math.abs(a - a0) > 0.15) AI.rate();
    but = null;
  };
  g.maj = (dt, t) => {
    if (MO && (vie || fin)) BR.maj(dt, 1);
    (vie || fin ? AI.bien : AI.maj)(dt, but, ec >= 1);
    fx.maj(dt);
    g.z.y = H * 0.87 + Math.sin(t * 1.7) * 3;
    ec = i < N - 1 && vie > 2 ? Math.max(0, ec - dt / 0.45) : Math.min(1, ec + dt / 0.55);
    if (fin) {
      fin += dt;
      const u = doux((fin - 0.5) / 0.6);
      g.star.vie = g.star.a = cl(fin * 2);
      if (MO) {
        /* l'étoile était blottie derrière lui */
        g.star.r = lerp(9, 19, u);
        g.star.x = lerp(X + 34 * q, X, u);
        g.star.y = lerp(OY + 34 * q, OY - 96 * q, u) - Math.sin(u * PI) * 20;
      } else if (GR) {
        /* l'étoile sort de l'antenne de sa grande ombre */
        g.star.r = lerp(13 * q, 19, u);
        g.star.x = lerp(X + 13.4 * q * (Math.sign(Math.cos(a)) || 1), X, u);
        g.star.y = lerp(OY - 83 * q, OY - 20 * q, u);
      } else {
        g.star.r = lerp(40 * q, 19, u);
        g.star.y = lerp(OY, OY + 30, u);
      }
      g.z.f = "ok";
      if (fin > 1.2) g.gagne = true;
      return;
    }
    if (vie) {
      vie += dt;
      a = vers(a, juste(), 10, dt);
      if (GR && i === N - 1) g.z.f = "ok";
      if (i < N - 1 && vie > 2.45 && ec <= 0) {
        i++;
        vie = 0;
        a = DEP[i];
        va = 0;
        g.z.f = "n";
      } else if (i === N - 1 && vie > (GR ? 1.5 : 0.5)) fin = 0.001;
      return;
    }
    if (!but) {
      a += va * dt;
      va *= 1 - Math.min(1, dt * 4);
    }
    if (MO) {
      BR.maj(dt);
      if (BR.passe(X, TY)) {
        kb = (Math.sin(a) * Math.cos(a) >= 0 ? 1 : -1) * (but ? 0.12 : 0.62);
        if (!but || err() > 0.4) reagit(g, "oh", 0.6);
      }
      const m = kb * Math.min(1, dt * 7);
      a += m;
      kb -= m;
      if (Math.abs(kb) > 0.05) tient = 0;
    } else if (GR) {
      /* le tas se balance un peu : il faut le suivre */
      tz += dt;
      if (!tient && !CALME) a += Math.sin(tz * 1.5) * 0.42 * dt;
    }
    const e = err();
    if (e < 0.13 && ec >= 1 && Math.abs(kb) < 0.05) {
      a = vers(a, juste(), but ? 5 : 8, dt);
      tient += dt;
      if (tient > 0.3 && e < 0.07) {
        vie = 0.001;
        tient = 0;
        reagit(g, "ok", 1.6);
        Son.note([3, 5, 7][i], 0.13, 1.6);
        fx.pop(X, OY, 9, 110, 5);
      }
    } else tient = 0;
    if (MO) g.z.f = e > 0.5 ? "inquiet" : "n";
    else if (GR && i === N - 1) g.z.f = e < 0.4 ? "oh" : "n";
  };
  g.fixe = (c) => {
    /* le mur où tombent les ombres, et le rocher où sont posés les coquillages */
    rocher(c, X, OY + 12 * q, 206 * q, 196 * q, mix(p.r, p.t, 0.16), 9);
    rocher(c, X, TY + 58 * q, 118 * q, 34 * q, mix(p.r, p.t, 0.26), 6);
  };
  /* ce que fait l'ombre quand elle est juste : le poisson s'en va en nageant, Filou regarde à gauche, à droite, puis se baisse */
  const bougeOmbre = () => {
    if (!vie || fin) return [0, 0];
    if (MO) {
      if (i === 0) return [Math.max(0, vie - 1) * -200 * Math.sign(Math.cos(a)), Math.sin(vie * 6) * 5];
      if (i === 1) return [Math.sin(vie * 9) * 7 + Math.max(0, vie - 1.2) ** 2 * 210, -Math.abs(Math.sin(vie * 9)) * 6];
      return [CALME ? 0 : Math.sin(vie * 38) * 1.6 * cl(1.6 - vie), 0];
    }
    if (GR) {
      if (i === 0) return [Math.max(0, vie - 0.9) * -190 * Math.sign(Math.cos(a)), Math.sin(vie * 5) * 5 - Math.max(0, vie - 0.9) * 70];
      if (i === 1) return [0, Math.sin(vie * 4) * 6 - Math.max(0, vie - 1.2) ** 2 * 190];
      return [0, 0];
    }
    if (i === 0) return [Math.max(0, vie - 0.9) * -230 * Math.sign(Math.cos(a)), Math.sin(vie * 7) * 5];
    if (i === 1) return [0, doux((vie - 1.75) / 0.4) * 250 - Math.abs(Math.sin(vie * 7)) * 5 * (vie < 1.2 ? 1 : 0)];
    return [0, 0];
  };
  if (MO) g.avant = g.glisse = BR.dessin.bind(BR);
  g.dessin = (c, t) => {
    const T0 = CALME ? 0 : t,
      ca = Math.cos(a),
      sa = Math.sin(a),
      L = OJ[i],
      cote = Math.sign(ca) || 1,
      pr = 1 - cl(err() * 1.6);
    if (!SOLIDE) {
      /* la lumière sur le mur : pleine au milieu, perdue au bord */
      halo(c, X, OY, 262 * q, "#ffdf9c", 0.6 + 0.15 * pr);
      const f = c.createRadialGradient(X, OY - 10 * q, 10, X, OY, 156 * q);
      f.addColorStop(0, "rgba(255,250,226,.98)");
      f.addColorStop(0.66, "rgba(255,228,166,.94)");
      f.addColorStop(0.88, "rgba(255,196,130,.5)");
      f.addColorStop(1, "rgba(255,180,120,0)");
      rond(c, X, OY, 156 * q);
      c.fillStyle = f;
      c.fill();
      /* le faisceau, de la lanterne au mur */
      const h = c.createLinearGradient(0, TY + 20, 0, OY);
      h.addColorStop(0, "rgba(255,236,180,.42)");
      h.addColorStop(0.7, "rgba(255,236,180,.07)");
      h.addColorStop(1, "rgba(255,236,180,0)");
      c.beginPath();
      c.moveTo(X - 26, TY + 26 * q);
      c.lineTo(X - 142 * q, OY + 20 * q);
      c.lineTo(X + 142 * q, OY + 20 * q);
      c.lineTo(X + 26, TY + 26 * q);
      c.closePath();
      c.fillStyle = h;
      c.fill();
      /* l'ombre */
      const [mx, my] = bougeOmbre(),
        gr = i || vie ? doux(ec) : 1,
        dore = i === N - 1 && vie && !GR ? cl(vie * 2) : 0;
      c.save();
      rond(c, X, OY, 150 * q);
      c.clip();
      c.translate(X + mx * q, OY + my * q);
      c.scale(q * gr * 1.12, q * gr * 1.12);
      for (const [d, m] of [
        [4.5, 0.2],
        [0, 1],
      ]) {
        c.fillStyle =
          fin && !MO
            ? GR
              ? `rgba(43,34,102,${m * 0.94})`
              : al(mix("#ff9a4a", "#ffcf4a", cl(fin * 4)), m * (1 - cl(fin * 1.6)))
            : dore
              ? al(mix("#2b2566", "#ff9a4a", dore), m)
              : `rgba(43,34,102,${m * 0.94})`;
        L.forEach(([x, y, w, h, r, z], n) => {
          const queue = MO
              ? vie && !i && (n === 2 || n === 3)
                ? Math.sin(vie * 11) * 0.3
                : 0
              : vie && !(GR && i > 1) && (GR || !i) && n > 3 && n < 6
                ? Math.sin(vie * (GR ? 8 : 16)) * 0.3
                : 0,
            salut = MO
              ? vie && i === 1 && (n === 2 || n === 3)
                ? Math.max(0, Math.sin(vie * 10 + n * 2)) * 12
                : 0
              : GR
                ? vie && i === 2 && n === 4
                  ? 34 * doux(vie * 3) + Math.max(0, Math.sin(vie * 10)) * 10
                  : 0
                : vie && i === 1 && n === 6
                  ? Math.max(0, Math.sin(vie * 9)) * 16 * (vie < 1.7 ? 1 : 0)
                  : 0;
          if (GR && !MO && i === 2 && n === 6 && vie) {
            /* la pointe de son antenne s'allume */
            c.save();
            c.fillStyle = mix("#2b2566", "#ffb03a", cl(vie * 3));
            if (!fin) (ell(c, (x * ca + z * sa) * 1.02, y, w + d, h + d), c.fill());
            c.restore();
            return;
          }
          ell(c, (x * ca + z * sa) * 1.02, y - salut, (w + d) * (0.55 + 0.45 * Math.abs(ca)), h + d, (r + queue) * cote);
          c.fill();
        });
      }
      if (MO) {
        /* de travers, deux yeux mauvais et des dents ; ils s'effacent à mesure qu'on la voit bien */
        const m = cl((err() - 0.24) * 2.6) * doux(ec);
        if (m > 0.02 && !vie) {
          c.save();
          c.globalAlpha *= m;
          for (const s of [-1, 1]) {
            c.beginPath();
            c.moveTo(s * 9, -6);
            c.quadraticCurveTo(s * 22, -26, s * 38, -22);
            c.quadraticCurveTo(s * 30, -4, s * 9, -6);
            c.closePath();
            c.fillStyle = "#ffd84a";
            c.fill();
            ell(c, s * 21, -13, 3, 5);
            c.fillStyle = "#3a1440";
            c.fill();
          }
          c.beginPath();
          c.moveTo(-34, 16);
          for (let k = 1; k <= 8; k++) c.lineTo(-34 + k * 8.5, k % 2 ? 27 : 14);
          c.lineTo(34, 16);
          c.quadraticCurveTo(0, 46, -34, 16);
          c.closePath();
          c.fillStyle = "#ffe9b4";
          c.fill();
          c.restore();
        }
        if (vie && i === 0) {
          /* sa petite lanterne s'allume */
          halo(c, -51 * cote, -62, 34, "#ffb03a", cl(vie * 3));
          rond(c, -51 * cote, -62, 7);
          c.fillStyle = al("#ffcf5a", cl(vie * 3));
          c.fill();
        }
        if (vie && i === 2) {
          /* il a les yeux fermés très fort ; quand le bruit s'arrête, il en ouvre un */
          const u = cl(vie * 4),
            ou2 = fin || vie > 1.1 ? 1 : 0;
          c.lineCap = "round";
          c.lineWidth = 3.4;
          c.strokeStyle = al("#fff0c4", u);
          for (const s of [-1, 1]) {
            if (s * cote > 0 && ou2) {
              ell(c, s * 13, 0, 5.4, 5.4);
              c.fillStyle = "#fff0c4";
              c.fill();
              ell(c, s * 13 + 1, 0.6, 2.7, 2.7);
              c.fillStyle = "#1b1440";
              c.fill();
              continue;
            }
            c.beginPath();
            c.moveTo(s * 19, -5);
            c.lineTo(s * 9, 0);
            c.lineTo(s * 19, 5);
            c.stroke();
          }
          c.beginPath();
          c.arc(0, 15, 5, ou2 ? 0.3 : PI + 0.4, ou2 ? PI - 0.3 : TAU - 0.4);
          c.stroke();
        }
      }
      /* un œil qui s'ouvre : elle est vivante */
      if (vie && (i < 2 || GR) && !(MO && i === 2)) {
        const u = doux(vie * 4),
          cl0 = i && vie > 0.9 && vie < 1.05 ? 0.1 : 1,
          rg = i ? Math.sin(vie * 3.4) * 3.4 : -1;
        for (const [x, y, r] of MO
          ? i
            ? [
                [-19, -43, 7],
                [19, -43, 7],
              ]
            : [[-38, 0, 6.4]]
          : GR
            ? [
                [[-76, -14, 4.6]],
                [[-60, 0, 5]],
                [
                  [-12, 0, 6.4],
                  [12, 0, 6.4],
                ],
              ][i]
            : i
              ? [
                  [-42, -40, 8],
                  [-11, -42, 8],
                ]
              : [[-46, -7, 6.4]]) {
          ell(c, x * cote, y, r * u, r * u * cl0);
          c.fillStyle = "#fff0c4";
          c.fill();
          ell(c, (x + rg) * cote, y, r * 0.5 * u, r * 0.5 * u * cl0);
          c.fillStyle = "#1b1440";
          c.fill();
        }
      }
      c.restore();
      halo(c, X, TY + 26 * q, 96 * q, "#ffe9b0", 0.75);
    }
    /* le tas, qui tourne : les morceaux de derrière d'abord */
    const O = L.map((e, n) => ({ e, n, p: -e[0] * sa + e[5] * ca })).sort((m, n) => n.p - m.p);
    for (const { e, n, p: z } of O) {
      const x = X + (e[0] * ca + e[5] * sa) * 0.62 * q,
        y = TY + e[1] * 0.52 * q - z * 0.1 * q,
        r = (Math.max(e[2], e[3]) * 0.3 + 8) * q * doux(ec) * (1 - z * 0.0016);
      if (r < 0.5) continue;
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(a + n * 1.7) * 0.5);
      if (n % 3 === 1) etoileMer(c, 0, 0, r, COL[n], 0.2 + n * 0.3);
      else if (n % 3 === 2) conque(c, 0, 0, r * 0.86, COL[n], 0, 1);
      else coquille(c, 0, r * 0.3, r * 1.12, COL[n], n);
      c.restore();
    }
    /* deux flèches rondes : ça tourne */
    if (!vie && !fin && !SOLIDE) {
      const m = but ? 0 : Math.sin(T0 * 2.2) * 5;
      c.lineCap = c.lineJoin = "round";
      c.lineWidth = 3.6;
      c.strokeStyle = `rgba(255,244,214,${but ? 0.28 : 0.7})`;
      for (const s of [-1, 1]) {
        const w = 122 * q + m;
        c.beginPath();
        c.ellipse(X, TY + 30 * q, w, 30 * q, 0, s > 0 ? 0.2 : PI - 0.2, s > 0 ? 0.9 : PI - 0.9, s < 0);
        c.stroke();
        const x = X + s * w * Math.cos(0.2),
          y = TY + 30 * q + 30 * q * Math.sin(0.2);
        c.beginPath();
        c.moveTo(x - s * 11, y + 1);
        c.lineTo(x, y - 6);
        c.lineTo(x + s * 5, y + 7);
        c.stroke();
      }
    }
    for (let n = 0; n < N; n++) perle(c, X - 24 + n * 24, OY - 172 * q, 5.6, n < i || (n === i && vie) ? "#ffe39a" : "#7f98bc");
    fx.dessin(c);
  };
  g.indice = (k) => {
    if (vie || fin || ec < 1) return null;
    const d = juste() - a,
      u = doux((k - 0.18) / 0.56),
      dx = cl(d / 0.0092, -190, 190);
    return { x: but ? but.x + cl(dx, -5, 5) : X - dx / 2 + dx * u, y: TY + 34 * q, p: k > 0.1 && k < 0.84 ? 1 : 0 };
  };
  /* la toute première fois, la main guide la première ombre */
  g.demo = () => (GR || i > 0) && AI.cache();
  return g;
};

/* ---------- La porte à deux ----------
   Deux coquillages, deux pouces. Il faut tenir les deux en même temps ; relâché, l'un reste allumé un moment, et une seule main suffit.
   Trois serrures : à chacune, la porte s'ouvre d'un cran, et les coquillages changent de place */
JEUX.pouces = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 780, 0.72, 1),
    fx = FX(),
    P0 = { x: 200, y: H * 0.33 },
    R = 98 * q,
    NS = 3,
    DUR = o.lourde ? 2.1 : 1.55,
    COL = ["#ffe0a0", "#ff9f86"],
    /* o.lourde : une grande dalle qu'on lève par ses chaînes. Elle garde chaque cran : on peut se reposer, elle ne retombe pas */
    LO = !!o.lourde,
    /* où ils sont, à chaque serrure */
    LIEUX2 = (
      LO
        ? [
            [
              [78, 0.75],
              [322, 0.75],
            ],
            [
              [70, 0.58],
              [328, 0.76],
            ],
            [
              [74, 0.77],
              [332, 0.57],
            ],
          ]
        : [
            [
              [82, 0.71],
              [318, 0.71],
            ],
            [
              [64, 0.55],
              [336, 0.55],
            ],
            [
              [66, 0.52],
              [300, 0.74],
            ],
          ]
    ).map((L) => L.map(([x, y]) => [x, y * H])),
    C = [0, 1].map((i) => ({ i, x: LIEUX2[0][i][0], y: LIEUX2[0][i][1], l: 0, t: 0, m: 0 })),
    g = { z: { x: 200, y: H * 0.86, s: 1.42, f: "n", r: 0 }, star: { x: P0.x, y: P0.y, r: 17, vie: 0, voile: 1 }, gagne: false, multi: 1, long: 1.7 },
    B2 = BOND(g, 0.9);
  let n = 0 /* la serrure */,
    k = 0 /* où elle en est */,
    ou = 0 /* de combien la porte est ouverte, de 0 à 1 */,
    va = 1 /* les coquillages arrivent à leur place */,
    L0 = [],
    seul = 0,
    fin = 0,
    choc = 0,
    note = 0;
  const pl = (e) => LIEUX2[Math.min(n, NS - 1)][e.i],
    deux = () => C[0].l > 0.5 && C[1].l > 0.5;
  g.av = () => n + Math.floor(k * 4) / 4 + (C[0].t + C[1].t) * 0.01;
  g.bas = () => {};
  g.doigts = (L) => {
    L0 = L;
  };
  g.fixe = (c) => {
    /* l'arche où la porte est prise */
    rocher(c, P0.x, P0.y + 8 * q, R * 1.62, R * 1.46, mix(p.r, p.t, 0.2), 8);
    corail(c, P0.x - R * 1.24, P0.y - R * 0.86, 42 * q, p.a, 3);
    corail(c, P0.x + R * 1.16, P0.y - R * 0.96, 34 * q, p.a2, 5);
    rond(c, P0.x, P0.y, R * 1.08);
    c.fillStyle = fonce(teinter(mix(p.r, "#1a1650", 0.55)), 0.2);
    c.fill();
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    choc = Math.max(0, choc - dt * 2.4);
    if (va < 1) va = Math.min(1, va + dt / 0.75);
    const un = (e) => L0.some((d) => Math.hypot(d.x - e.x, d.y - e.y) < 82),
      miroir = SEULE && L0.length === 1 && C.some(un); /* à la souris, tenir l'une tient l'autre */
    for (const e of C) {
      const [x, y] = pl(e),
        s = Math.min(1, va + 0);
      e.x = lerp(e.x0 ?? x, x, doux(s));
      e.y = lerp(e.y0 ?? y, y, doux(s)) - Math.sin(PI * s) * 34 * (n ? 1 : 0) * (va < 1 ? 1 : 0);
      const on = !fin && va > 0.6 && (miroir || un(e));
      if (on && !e.t) {
        Son.note(e.i ? 4 : 2, 0.1, 0.9);
        fx.pop(e.x, e.y, 5, 60, 4);
      }
      e.t = on ? 1 : 0;
      e.l = on ? vers(e.l, 1, 14, dt) : Math.max(0, e.l - dt * (va < 1 ? 2.2 : 0.42));
      e.m = vers(e.m, e.l, 12, dt);
    }
    seul = !fin && va >= 1 && C[0].l > 0.5 !== C[1].l > 0.5 ? seul + dt : 0;
    if (!fin && va >= 1) {
      if (deux()) {
        k = Math.min(1, k + dt / DUR);
        const m = Math.floor(k * 4);
        if (m > note) {
          Son.note(2 + n + m, 0.07, 0.7);
          if (LO) {
            choc = 0.5;
            Son.ploc();
          }
        }
        note = m;
      } else if (LO) k = Math.max(note / 4, k - dt * 0.5); /* elle redescend jusqu'au dernier cran, pas plus bas */
      else k = Math.max(0, k - dt * 0.12);
      if (k >= 1) {
        n++;
        k = 0;
        note = 0;
        choc = 1;
        Son.ploc();
        Son.note(3 + n * 2, 0.14, 1.8);
        fx.pop(P0.x, P0.y, 14, 150, 5);
        reagit(g, "ok", 1.1);
        if (n < NS) {
          va = 0;
          for (const e of C) ((e.x0 = e.x), (e.y0 = e.y));
        } else fin = 0.001;
      }
    }
    /* un cran par serrure ; pendant qu'on tient, elle force, et elle recule un peu si on lâche */
    ou = vers(ou, fin ? 1 : LO ? ((n + k) / NS) * 0.66 : (n + 0.6 * doux(k)) * 0.22, fin ? 3 : 7, dt);
    if (B2.on) return;
    g.star.vie = cl(ou * 1.15 + 0.1);
    g.star.y = P0.y + Math.sin(t * 1.5) * 3;
    g.z.y = H * 0.86 + Math.sin(t * 1.7) * 3;
    g.z.f = fin ? "ok" : deux() ? "fort" : seul > 1.2 ? "inquiet" : "n";
    g.z.r = vers(g.z.r, deux() && !CALME ? Math.sin(t * 22) * 0.03 : 0, 12, dt);
    if (fin && (fin += dt) > 1.1) B2.go(V);
  };
  /* un battant : la moitié d'un grand coquillage rond, dont les côtes partent du milieu */
  const battant = (c) => {
    c.beginPath();
    c.moveTo(0, -98);
    c.arc(0, 0, 98, -PI / 2, PI / 2, true);
    c.closePath();
    chair(c, p.a, [-98, -98, 98, 196], {
      lx: 0.9,
      ly: 0.4,
      g: 0.5,
      f(c) {
        c.lineCap = "round";
        for (const [d, w, col] of [
          [0, 7, "rgba(255,255,255,.26)"],
          [0.5, 4, "rgba(80,30,110,.2)"],
        ]) {
          c.lineWidth = w;
          c.strokeStyle = col;
          c.beginPath();
          for (let i = d; i < 9; i++) {
            const a = PI / 2 + ((i + 0.5) / 9) * PI;
            c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
            c.lineTo(Math.cos(a) * 92, Math.sin(a) * 92);
          }
          c.stroke();
        }
        c.lineWidth = 2.4;
        c.strokeStyle = "rgba(255,255,255,.3)";
        for (const r of [50, 72]) {
          c.beginPath();
          c.arc(0, 0, r, PI / 2, PI * 1.5);
          c.stroke();
        }
        /* la moitié d'une étoile, creusée au milieu : il manque l'autre */
        c.beginPath();
        for (let i = 0; i <= 5; i++) {
          const a = -PI / 2 - (i * PI) / 5,
            r = i % 2 ? 15 : 31;
          c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
        }
        c.closePath();
        c.lineJoin = "round";
        c.lineWidth = 5;
        c.strokeStyle = c.fillStyle = "rgba(90,34,120,.5)";
        c.stroke();
        c.fill();
      },
    });
  };
  /* la dalle : une vieille pierre ronde, une étoile gravée, et des algues dans ses fentes */
  const dalle = (c) => {
    rond(c, 0, 0, 106);
    chair(c, "#b9a88c", [-106, -106, 212, 212], {
      ly: 0.3,
      g: 0.6,
      f(c) {
        c.lineJoin = c.lineCap = "round";
        for (const [r, w, col] of [
          [88, 7, "rgba(70,48,60,.3)"],
          [86, 2, "rgba(255,246,220,.4)"],
          [52, 5, "rgba(70,48,60,.24)"],
          [50.5, 1.6, "rgba(255,246,220,.36)"],
        ]) {
          rond(c, 0, 0, r);
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke();
        }
        c.lineWidth = 3;
        c.strokeStyle = "rgba(70,48,60,.26)";
        c.beginPath();
        for (let i = 0; i < 16; i++) {
          const w = (i / 16) * TAU;
          c.moveTo(Math.cos(w) * 57, Math.sin(w) * 57);
          c.lineTo(Math.cos(w) * 81, Math.sin(w) * 81);
        }
        /* deux fentes, avec le temps */
        c.moveTo(-104, 30);
        c.lineTo(-78, 38);
        c.lineTo(-66, 60);
        c.moveTo(96, -48);
        c.lineTo(74, -40);
        c.lineTo(70, -22);
        c.stroke();
        c.beginPath();
        for (let i = 0; i <= 10; i++) {
          const w = -PI / 2 + (i * PI) / 5,
            r = i % 2 ? 15 : 33;
          c[i ? "lineTo" : "moveTo"](Math.cos(w) * r, Math.sin(w) * r);
        }
        c.closePath();
        c.lineWidth = 6;
        c.strokeStyle = c.fillStyle = "rgba(78,48,70,.5)";
        c.stroke();
        c.fill();
        for (let i = 0; i < 30; i++) {
          const w = rnd(i) * TAU,
            r = 60 + rnd(i + 40) * 44;
          rond(c, Math.cos(w) * r, Math.abs(Math.sin(w)) * r, 1.6 + rnd(i + 9) * 3.4);
          c.fillStyle = i % 3 ? "rgba(120,168,92,.42)" : "rgba(190,214,140,.4)";
          c.fill();
        }
      },
    });
  };
  g.dessin = (c, t) => {
    const T0 = CALME ? 0 : t,
      fo = !fin && deux() && !CALME ? Math.sin(t * 40) * 1.2 : 0;
    /* ce qu'il y a derrière : de la lumière, de plus en plus */
    if (!SOLIDE) halo(c, P0.x, P0.y, R * (0.9 + ou * 1.3), "#ffe6a0", 0.35 + ou * 0.6);
    c.save();
    rond(c, P0.x, P0.y, R * 1.08);
    c.clip();
    if (!SOLIDE) {
      const f = c.createRadialGradient(P0.x, P0.y, 4, P0.x, P0.y, R * 1.1);
      f.addColorStop(0, "#fff6d4");
      f.addColorStop(0.5, "#ffc98a");
      f.addColorStop(1, "#a55aa0");
      c.fillStyle = f;
      c.globalAlpha *= 0.35 + 0.65 * cl(ou * 2.4);
      c.fillRect(P0.x - R * 1.1, P0.y - R * 1.1, R * 2.2, R * 2.2);
    }
    c.restore();
    if (LO) {
      /* deux poulies au-dessus, la chaîne qui passe, et la dalle qui monte derrière l'arche */
      const y = P0.y - ou * R * 2.16 + fo - choc * 3 * Math.sin(choc * 14);
      c.save();
      rond(c, P0.x, P0.y, R * 1.08);
      c.clip();
      c.save();
      c.translate(P0.x, y);
      c.scale(R / 98, R / 98);
      peau(c, "dalle", "#b9a88c", [-108, -108, 216, 216], dalle);
      if (!SOLIDE) halo(c, 0, 0, 80, "#ffe3a0", 0.2 + 0.5 * Math.min(C[0].m, C[1].m));
      c.restore();
      c.restore();
      if (!SOLIDE)
        for (const s of [-1, 1]) {
          const x = P0.x + s * R * 0.62,
            yp = P0.y - R * 1.02;
          c.lineCap = "round";
          for (let j = 0; j < 12; j++) {
            const yy = yp + (j * 11 + ((ou * R * 2.16) % 22) - 11) * 1;
            if (yy > y - R * 0.66 || yy < yp) continue;
            ell(c, x, yy, j % 2 ? 2.2 : 4.6, 6.4);
            c.lineWidth = 2.8;
            c.strokeStyle = teinter("#c9b088");
            c.stroke();
          }
          rond(c, x, yp, 11 * q);
          c.fillStyle = teinter("#8a6f58");
          c.fill();
          c.save();
          c.translate(x, yp);
          c.rotate(s * ou * 9);
          c.lineWidth = 2.6;
          c.strokeStyle = teinter("#e9cf9a");
          rond(c, 0, 0, 8 * q);
          c.stroke();
          c.beginPath();
          for (const w of [0, PI / 2]) (c.moveTo(-Math.cos(w) * 7 * q, -Math.sin(w) * 7 * q), c.lineTo(Math.cos(w) * 7 * q, Math.sin(w) * 7 * q));
          c.stroke();
          c.restore();
        }
    }
    c.save();
    rond(c, P0.x, P0.y, R * 1.08);
    c.clip();
    if (!LO && !(SOLIDE && ou > 0.5))
      for (const s of [-1, 1]) {
        /* chacun bouge un peu quand son coquillage est allumé : on sent qu'il en manque un */
        const e = C[s < 0 ? 0 : 1],
          x = P0.x + s * (ou * R * 1.08 + (fin ? 0 : e.m * 2.6 * q) - choc * 3 * Math.sin(choc * 14)) + fo * s;
        c.save();
        c.translate(x, P0.y);
        c.scale((-s * R) / 98, R / 98);
        peau(c, "battant", p.a, [-98, -98, 98, 196], battant);
        if (e.m > 0.02 && !SOLIDE) {
          c.globalAlpha *= 0.5 * e.m * (1 - ou);
          halo(c, -40, 0, 74, COL[e.i], 1);
        }
        c.restore();
      }
    c.restore();
    /* les trois serrures, au-dessus */
    for (let i = 0; i < NS; i++) {
      const a = -PI / 2 + (i - 1) * 0.36;
      perle(c, P0.x + Math.cos(a) * R * 1.27, P0.y + Math.sin(a) * R * 1.27, 6.6, i < n ? "#ffe39a" : "#7f98bc");
    }
    const vis = fin ? cl(1 - fin * 1.6) : 1;
    if (vis > 0.02)
      for (const e of C) {
        const s = e.i ? 1 : -1,
          ap = !e.t && va >= 1 ? 0.5 + 0.5 * Math.sin(t * 3.4) : 0,
          f = C[1 - e.i].l > 0.5 && !e.t ? 1 : 0;
        c.save();
        c.globalAlpha *= vis;
        /* le fil de lumière monte jusqu'à son battant */
        const bx = P0.x + s * R * (LO ? 0.62 : 0.92),
          by = P0.y + (LO ? -R * 1.02 : R * 0.5),
          cx = LO ? P0.x + s * R * 1.72 : lerp(e.x, bx, 0.3) + s * 30,
          cy = LO ? P0.y - R * 0.7 : lerp(e.y, by, 0.55);
        c.lineCap = "round";
        c.setLineDash([1, 12]);
        c.lineDashOffset = CALME ? 0 : -T0 * 40 * (e.l > 0.5 ? 1 : 0.2);
        c.lineWidth = 4.4;
        c.strokeStyle = al(COL[e.i], 0.35 + 0.6 * e.m);
        c.beginPath();
        c.moveTo(e.x, e.y - 40);
        c.quadraticCurveTo(cx, cy, bx, by);
        c.stroke();
        c.setLineDash([]);
        halo(c, e.x, e.y, 88, COL[e.i], 0.3 + e.m * 0.6 + ap * 0.2);
        c.save();
        c.translate(e.x, e.y + e.m * 5);
        c.scale(1 + e.m * 0.05, 1 - e.m * 0.08);
        coquille(c, 0, 8, 37, mix(mix(COL[e.i], "#7f86c0", 0.42), COL[e.i], Math.round(e.m * 8) / 8), 0);
        c.restore();
        if (va >= 1) {
          /* autour du doigt : l'anneau dit s'il est encore allumé */
          if (e.l > 0.04) rondPlein(c, e.x, e.y + 2, 54, e.l, cl(e.l * 2), COL[e.i]);
          if (ap) {
            rond(c, e.x, e.y + 2, 48 + ap * (8 + 5 * f));
            c.lineWidth = 3 + f;
            c.strokeStyle = `rgba(255,255,255,${(0.8 - ap * 0.45) * (e.l > 0.5 ? 0.4 : 1)})`;
            c.stroke();
          }
        }
        c.restore();
      }
    fx.dessin(c);
  };
  /* un seul des deux est tenu depuis un moment : une main se pose sur l'autre */
  g.avant = (c, t) => {
    if (seul > 0.8 && !SOLIDE) {
      const e = C[C[0].l > 0.5 ? 1 : 0];
      doigt(c, e.x, e.y + 4, CALME ? 1 : cl(0.5 + Math.sin(t * 4)), cl((seul - 0.8) * 3));
    }
  };
  g.indices = (k) => {
    if (fin || va < 1) return [];
    const m = k > 0.2 && k < 0.92 ? 1 : 0,
      e = cl(1 - doux(k / 0.2)) * 50;
    return C.map((d) => ({ x: d.x + (d.i ? e : -e), y: d.y + 4 + e, s: d.i ? 1 : -1, p: m }));
  };
  return g;
};

/* ---------- Toujours plus petit, dans la laine ----------
   Mêmes règles que MONDES (mondes.js). La boule de Filou, ce qu'il y a dedans, sa maison, sa seule chaise, et l'image qu'il a
   brodée. Tout est tracé, sans tissu collé : c'est net aussi grand qu'on veuille. */
const MONDES_LAINE = (() => {
  const S = (c, col, w, a = 1) => {
      c.lineWidth = w;
      c.strokeStyle = al(col, a);
      c.stroke();
    },
    /* combien de points d'écran pour une unité : un monde encore minuscule se dessine sans ses détails */
    fin = (c) => {
      const m = c.getTransform();
      return Math.hypot(m.a, m.b) / K;
    },
    /* un morceau de feutre : son bord épais, puis la couture tout autour */
    feutre = (c, col, w = 5) => {
      const e = fin(c);
      c.lineJoin = "round";
      if (e > 0.3) S(c, "#1c1450", w * 2.2, 0.16);
      c.fillStyle = col;
      c.fill();
      if (e < 0.08) return;
      if (!SOLIDE) feutrine(c);
      S(c, mix(col, "#ffffff", 0.22), w * 0.7);
    },
    couds = (c, col, w, d = 7) => {
      c.save();
      c.lineCap = "round";
      c.setLineDash([d, d * 0.9]);
      S(c, col, w, 0.85);
      c.restore();
    },
    /* des mailles, en grand : un rang de V après l'autre */
    mailles = (c, u, v, p) => {
      const g = c.createLinearGradient(0, -200, 0, 200);
      g.addColorStop(0, u);
      g.addColorStop(1, v);
      c.fillStyle = g;
      c.fillRect(-210, -210, 420, 420);
      const e = fin(c);
      if (e < 0.12) return;
      /* seulement les rangs qu'on voit : de près, il n'y en a que quelques-uns */
      const m = c.getTransform().inverse(),
        W = c.canvas.width,
        A = m.transformPoint({ x: 0, y: 0 }),
        B = m.transformPoint({ x: W, y: c.canvas.height }),
        h = p * 0.82,
        x0 = Math.max(-210, -210 + Math.floor((A.x + 210) / p) * p),
        x1 = Math.min(214, B.x),
        y0 = Math.max(-210, -210 + (Math.floor((A.y + 210) / h) - 1) * h),
        y1 = Math.min(214, B.y);
      c.beginPath();
      for (let y = y0; y < y1; y += h) {
        c.moveTo(x0, y);
        for (let x = x0; x < x1; x += p) {
          c.lineTo(x + p * 0.5, y + p * 0.62);
          c.lineTo(x + p, y);
        }
      }
      c.lineCap = "butt";
      c.lineJoin = "round";
      c.lineWidth = p * 0.3;
      c.strokeStyle = "rgba(24,14,70,.16)";
      c.stroke();
    },
    bouton = (c, x, y, r, col) => {
      rond(c, x, y, r);
      c.fillStyle = col;
      c.fill();
      S(c, mix(col, "#ffffff", 0.4), r * 0.22);
      c.fillStyle = "rgba(30,16,70,.6)";
      for (const [dx, dy] of [
        [-1, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
      ]) {
        rond(c, x + dx * r * 0.28, y + dy * r * 0.28, r * 0.13);
        c.fill();
      }
    };
  return [
    /* sa boule, grosse comme une lune */ {
      e: [6, 10],
      d(c, t) {
        halo(c, 0, 0, 235, "#ffb7c4", 0.5);
        rond(c, 0, 0, 158);
        c.fillStyle = "#b9476c";
        c.fill();
        c.save();
        c.clip();
        c.lineCap = "round";
        const tours = (a, n, k, b, col) => {
          c.save();
          c.rotate(a);
          for (let i = 0; i < n; i++) {
            const y = lerp(-k, k, (i + 0.5) / n);
            for (const [w, q, d] of fin(c) < 0.3
              ? [[19, col, 0]]
              : [
                  [21, mix(col, "#3a1450", 0.42), 2.5],
                  [17, col, 0],
                  [4.4, mix(col, "#ffffff", 0.42), -4],
                ]) {
              c.beginPath();
              c.moveTo(-165, y * 0.62 + d);
              c.quadraticCurveTo(0, y * 1.5 + b + d, 165, y * 0.62 + d);
              c.lineWidth = w;
              c.strokeStyle = q;
              c.stroke();
            }
          }
          c.restore();
        };
        tours(0.5, 13, 172, 8, "#ff86a0");
        tours(-0.9, 7, 74, 10, "#ff9cae");
        tours(1.75, 4, 34, -6, "#ffb4be");
        const g = c.createRadialGradient(-60, -66, 20, 0, 0, 160);
        g.addColorStop(0, "rgba(255,255,255,.28)");
        g.addColorStop(0.5, "rgba(255,255,255,0)");
        g.addColorStop(1, "rgba(60,16,90,.4)");
        c.fillStyle = g;
        c.fillRect(-160, -160, 320, 320);
        c.restore();
        /* un petit creux entre deux brins : on peut y entrer */
        ell(c, 6, 10, 34, 32);
        c.fillStyle = "rgba(70,18,80,.62)";
        c.fill();
      },
    },
    /* au milieu de la boule, une colline et sa maison */ {
      e: [32, 4],
      d(c, t) {
        mailles(c, "#4a4aa8", "#8a5cae", 34);
        for (const [x, y, r, col] of [
          [-128, -96, 9, "#ffe08a"],
          [-62, -146, 7, "#ffd0e0"],
          [112, -132, 10, "#ffe08a"],
          [154, -58, 7, "#bfe6ff"],
          [-160, -14, 6, "#bfe6ff"],
          [6, -124, 5.4, "#ffe08a"],
        ])
          bouton(c, x, y, r, col);
        c.beginPath();
        c.moveTo(-214, 214);
        c.lineTo(-214, 96);
        c.quadraticCurveTo(-120, 40, -20, 82);
        c.quadraticCurveTo(120, 128, 214, 74);
        c.lineTo(214, 214);
        c.closePath();
        feutre(c, "#5f8f9a", 7);
        c.beginPath();
        c.moveTo(-214, 116);
        c.quadraticCurveTo(-120, 60, -20, 102);
        c.quadraticCurveTo(120, 148, 214, 94);
        couds(c, "#dff4ee", 3, 9);
        c.beginPath();
        c.moveTo(-214, 214);
        c.lineTo(-214, 156);
        c.quadraticCurveTo(-60, 96, 90, 134);
        c.quadraticCurveTo(170, 152, 214, 140);
        c.lineTo(214, 214);
        c.closePath();
        feutre(c, "#7fb89a", 7);
        /* la maison : une coquille, sa porte, sa fenêtre allumée. Rien autour */
        c.beginPath();
        c.moveTo(-62, 122);
        c.bezierCurveTo(-92, 22, -34, -72, 34, -62);
        c.bezierCurveTo(72, -70, 96, -52, 112, -78);
        c.bezierCurveTo(120, -8, 104, 88, 84, 126);
        c.quadraticCurveTo(8, 142, -62, 122);
        c.closePath();
        feutre(c, "#8fd6c6", 8);
        c.beginPath();
        for (let i = 0; i <= 26; i++) {
          const a = i * 0.24 + 4.2,
            r = 30 + i * 2.1;
          c[i ? "lineTo" : "moveTo"](24 + Math.cos(a) * r, 8 + Math.sin(a) * r);
        }
        couds(c, "#3f8f96", 4, 10);
        c.beginPath();
        c.moveTo(-46, 125);
        c.lineTo(-46, 78);
        c.quadraticCurveTo(-28, 52, -8, 78);
        c.lineTo(-8, 130);
        c.closePath();
        feutre(c, "#c4604a", 5);
        bouton(c, -16, 98, 4, "#ffe08a");
        halo(c, 32, 4, 74, "#ffd98a", 0.8);
        rond(c, 32, 4, 31);
        feutre(c, "#ffd27a", 5);
      },
    },
    /* une seule chaise, un seul bol, un seul oreiller */ {
      e: [-8, -58],
      d(c, t) {
        mailles(c, "#e8a878", "#b06a86", 40);
        c.beginPath();
        c.rect(-214, 104, 428, 120);
        feutre(c, "#8f5f8c", 6);
        c.beginPath();
        c.moveTo(-210, 118);
        c.lineTo(210, 118);
        couds(c, "#ffd9c0", 3, 9);
        ell(c, 34, 160, 128, 24);
        feutre(c, "#f2a56a", 6);
        ell(c, 34, 160, 100, 16);
        couds(c, "#fff0d0", 3, 9);
        /* le lit, d'un côté */
        c.beginPath();
        c.roundRect(-214, 62, 104, 58, 16);
        feutre(c, "#6f8fd0", 6);
        c.beginPath();
        c.roundRect(-206, 44, 52, 30, 14);
        feutre(c, "#fff3e0", 5);
        /* la table, et son bol */
        c.lineCap = "round";
        for (const x of [66, 142]) {
          c.beginPath();
          c.moveTo(x, 84);
          c.lineTo(x + (x > 100 ? 6 : -6), 150);
          S(c, "#7a4660", 11);
        }
        ell(c, 104, 80, 60, 13);
        feutre(c, "#c98a6a", 5);
        c.beginPath();
        c.moveTo(88, 56);
        c.quadraticCurveTo(92, 78, 106, 78);
        c.quadraticCurveTo(120, 78, 124, 56);
        c.closePath();
        feutre(c, "#8fd6c6", 4);
        /* la chaise, toute seule */
        for (const [x, y, z] of [
          [2, 116, 156],
          [38, 116, 160],
        ]) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, z);
          S(c, "#7a4660", 9);
        }
        c.beginPath();
        c.roundRect(-8, 52, 14, 66, 7);
        feutre(c, "#d9785a", 4);
        c.beginPath();
        c.roundRect(-8, 104, 56, 15, 7);
        feutre(c, "#e88a66", 4);
        /* au mur, son tambour à broder */
        halo(c, -8, -58, 96, "#ffe6b0", 0.6);
        rond(c, -8, -58, 32);
        S(c, "#7a4a3a", 13);
        S(c, "#e0a878", 9);
        rond(c, -8, -58, 28);
        c.fillStyle = "#3b478f";
        c.fill();
        bouton(c, -8, -94, 5, "#ffe08a");
      },
    },
    /* ce qu'il a brodé : lui, sur sa roche, et une étoile tout là-haut */ {
      e: [54, -76],
      d(c, t) {
        mailles(c, "#2c3a8a", "#4a5cb4", 26);
        for (let i = 0; i < 16; i++) {
          const x = (rnd(i) - 0.5) * 340,
            y = -190 + rnd(i + 6) * 230;
          if (Math.hypot(x - 54, y + 76) < 96) continue;
          c.beginPath();
          c.moveTo(x - 5, y);
          c.lineTo(x + 5, y);
          c.moveTo(x, y - 5);
          c.lineTo(x, y + 5);
          c.lineCap = "round";
          S(c, "#dfe8ff", 2.6, 0.75);
        }
        c.beginPath();
        c.moveTo(-214, 214);
        c.lineTo(-214, 92);
        c.quadraticCurveTo(-130, 62, -40, 96);
        c.quadraticCurveTo(20, 122, 60, 214);
        c.closePath();
        feutre(c, "#6a5a9c", 7);
        filou(c, -84, 92, 1.25, { t, dir: -1, f: "triste", regard: [0.72, -0.7] });
        halo(c, 54, -76, 92, "#ffe49a", 0.85);
        /* les fils de lumière qui en partent, un point après l'autre */
        c.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = ((i + 0.5) / 12) * TAU;
          c.moveTo(54 + Math.cos(a) * 66, -76 + Math.sin(a) * 66);
          c.lineTo(54 + Math.cos(a) * (i % 2 ? 78 : 88), -76 + Math.sin(a) * (i % 2 ? 78 : 88));
        }
        couds(c, "#ffe9a8", 3, 5);
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -PI / 2 + (i * PI) / 5,
            r = i % 2 ? 33 : 56;
          c[i ? "lineTo" : "moveTo"](54 + Math.cos(a) * r, -76 + Math.sin(a) * r);
        }
        c.closePath();
        feutre(c, "#ffcf6a", 5);
      },
    },
    /* et dans son étoile, la vraie */ {
      e: [0, 0],
      d(c) {
        mailles(c, "#ffc890", "#d9708e", 44);
        c.lineCap = "round";
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          for (let i = 0; i < 20; i++) {
            const a = ((i + (k % 2) / 2) / 20) * TAU,
              r = 62 + k * 46;
            c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            c.lineTo(Math.cos(a) * (r + 24), Math.sin(a) * (r + 24));
          }
          S(c, "#fff2c8", 6 + k * 2, 0.6);
        }
      },
    },
  ];
})();
