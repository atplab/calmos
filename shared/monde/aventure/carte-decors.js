/* Aventure, ce qui remplit la carte. Chaque chapitre se reconnaît d'un coup d'œil : sa couleur (PALC), sa silhouette (DECORS, peinte
   une fois sur sa toile, carte.js), ce qui y bouge (VIES), et les amis rencontrés (AMIS), qui s'installent près de leur fleur une
   fois le niveau réussi. Trois règles : le fil et les fleurs passent devant tout, sur une eau calme ; rien ne s'en approche (libre) ;
   et tout ce qui pousse ou se pose demande sa place à la roche, comme dans les niveaux (surface, lieux.js). */
const PALC = [
  /* le jardin de corail : une eau claire, des roches prune, une lumière rose */
  { t: "#56b8b4", b: "#33508c", r: "#93486c", m: "#ff9f92", n: "#ffdcc0", a: "#ff8b7a", a2: "#ffc27a", v: "#3fb08a" },
  /* la mer de courant : une lumière verte, de longues algues couchées */
  { t: "#2f9f7a", b: "#05323c", r: "#125248", m: "#7be89c", n: "#dcffc0", a: "#ffd27a", a2: "#b8f2a8", v: "#4fc97a" },
  /* la forêt de méduses : le violet */
  { t: "#6b52cc", b: "#1c1160", r: "#38217c", m: "#d98cff", n: "#ead6ff", a: "#ff9fe0", a2: "#c7a6ff", v: "#7f8ff0" },
  /* les grottes de glace : un bleu très pâle */
  { t: "#97cfea", b: "#3b7ab8", r: "#6aa6d2", m: "#f4fdff", n: "#ffffff", a: "#ff9a7a", a2: "#ffd9a8", v: "#5fb8c0" },
  /* les dunes de sable blanc : la crème et une lumière dorée */
  { t: "#e2c190", b: "#745a70", r: "#d2a882", m: "#ffe0a0", n: "#fff0c8", a: "#ffb59a", a2: "#fff0d0", v: "#8fc2a0" },
  /* la lagune des reflets */
  { t: "#35bdb2", b: "#0b4a6e", r: "#176a78", m: "#9ff5dc", n: "#fff0b8", a: "#ffa28f", a2: "#ffd98a", v: "#46c08c" },
  /* le golfe d'encre : un bleu de nuit, et des plumes qui luisent */
  { t: "#2c3c8c", b: "#080b2a", r: "#1b2256", m: "#8fb4ff", n: "#dfe8ff", a: "#8fe6ff", a2: "#ffd98a", v: "#4a6ad0" },
  /* l'archipel de corail : une eau de couchant, et des ponts de corail allumés */
  { t: "#c0607c", b: "#3a1a5c", r: "#642c64", m: "#ffb59a", n: "#ffe2c8", a: "#ff8a70", a2: "#ffd37a", v: "#5fc2a8" },
  /* la plaine des algues dansantes : une prairie dorée sous une lumière qui vacille */
  { t: "#a6b84e", b: "#27483e", r: "#2c7460", m: "#f0f08a", n: "#fffbd0", a: "#ffcf5c", a2: "#ff9d8a", v: "#8ccf5e" },
  /* les eaux de lune : claires comme du verre, traversées de rayons d'argent */
  { t: "#6d8fdc", b: "#161b56", r: "#33417f", m: "#dfe8ff", n: "#ffffff", a: "#ffe0a0", a2: "#c9b8ff", v: "#6fa8d8" },
];
/* et sa nuit : la couleur vers laquelle ses roches et ses plantes s'assombrissent (lueurs.js) */
const PROFS = [
  { T: ["#5a2060", 0.2], P: ["#4a2064", 0.46], M: ["#7a3a6c", 0.55], W: ["#4c2258", 0.35] },
  { T: ["#083c42", 0.3], P: ["#05303a", 0.55], M: ["#04343a", 0.4], W: ["#032a30", 0.35] },
  { T: ["#25127a", 0.32], P: ["#1b0f5c", 0.6], M: ["#1a0e58", 0.35], W: ["#150b4a", 0.35] },
  { T: ["#3f86c4", 0.18], P: ["#2f72b4", 0.5], M: ["#3a80bc", 0.3], W: ["#2c6aa8", 0.35] },
  { T: ["#8a6a78", 0.1], P: ["#4f5c8e", 0.42], M: ["#2f6c94", 0.4], W: ["#22527c", 0.35] },
  { T: ["#0a4a66", 0.25], P: ["#0b4468", 0.5], M: ["#0c5064", 0.4], W: ["#083a50", 0.35] },
  { T: ["#0c0f3c", 0.4], P: ["#080a2e", 0.7], M: ["#070926", 0.5], W: ["#05071f", 0.45] },
  { T: ["#5a1f5c", 0.25], P: ["#4a1a5c", 0.5], M: ["#52205c", 0.45], W: ["#3c1650", 0.35] },
  { T: ["#1f5a56", 0.22], P: ["#12465a", 0.5], M: ["#14505a", 0.42], W: ["#0f4050", 0.35] },
  { T: ["#1a2068", 0.25], P: ["#151a58", 0.5], M: ["#1a2060", 0.4], W: ["#10144a", 0.35] },
];
/* l'ombre sous une fleur, là où l'eau est claire */
const OMBRE = [, , , "#1f5c9c", "#2b5c86"];
const graine = (ch) => 7.1 + ch * 2.3; /* la forme de ses parois */

/* ---------- la place ---------- */
/* jusqu'où on peut venir depuis un bord, entre y0 et y1, sans gêner une fleur, le fil ou le gardien. d = 1 à gauche, -1 à droite */
function libre(ch, d, y0, y1) {
  let x = d > 0 ? 260 : 140;
  const m = (v) => (x = d > 0 ? Math.min(x, v) : Math.max(x, v));
  for (let i = ch * 10; i < ch * 10 + 10; i++) {
    const p = PTS[i],
      y = p.fy - ch * HC;
    if (p.g) {
      if (y1 > y - 76 && y0 < y + 64) m(200 - d * 96);
    } else if (y1 > y - 26 && y0 < y + 28) m(p.fx - d * (28 + (p.s === -d && NIVEAUX[i] && NIVEAUX[i].boule ? 22 : 0)));
  }
  for (let j = Math.max(0, (ch * 10 - 1) * PAS); j < Math.min(FILP.length, (ch * 10 + 11) * PAS); j++) {
    const q = FILP[j],
      y = q.y - ch * HC;
    if (y > y0 - 8 && y < y1 + 8) m(q.x - d * 18);
  }
  return x;
}
/* les corniches d'un chapitre : d'abord celles des amis, en face de leur fleur, puis d'autres pour remplir. V.H = HC */
const _places = new Map();
function placesDe(ch, V) {
  const cle = ch + "|" + V.L.toFixed(0) + "|" + V.R.toFixed(0);
  let Q = _places.get(cle);
  if (Q) return Q;
  if (_places.size > 14) _places.clear();
  Q = { cor: [], ami: [], vide: [] };
  const s = graine(ch),
    /* une corniche, de la paroi vers l'eau. haut = la place qu'il faut au-dessus */
    faire = (d, y, max, haut) => {
      const x0 = mur(V, d, y, s),
        l = Math.min(max, d * (libre(ch, d, y - haut, y + 20) - x0));
      return { d, y, x0, l };
    },
    large = V.R - V.L > 520;
  for (let k = ch * 10; k < ch * 10 + 10; k++) {
    const A = AMIS[k],
      p = PTS[k];
    if (!A) continue;
    const y = p.y - ch * HC;
    if (A.loin) {
      /* il nage là où rien ne passe : ni fleur, ni fil */
      let b = null;
      for (const d of [p.s, -p.s])
        for (const e of [0, 18, -18, 36, -36, 54]) {
          const x0 = mur(V, d, y + e, s) + d * 4,
            l = d * (libre(ch, d, y + e - A.h / 2, y + e + A.h / 2) - x0),
            n =
              Math.min(l, A.l * 1.1) -
              Math.abs(e) * 0.4 -
              (d === p.s ? 0 : 12) -
              (Q.cor.some((c) => c.d === d && Math.abs(c.y - y - e) < c.h + A.h) ? 120 : 0);
          if (!b || n > b.n) b = { d, x0, l, n, y: y + e };
        }
      const ec = cl(b.l / A.l, 0.5, 1),
        r = Math.min(b.l / 2, A.l * 0.5 + 30);
      Q.ami.push({ k, x: b.x0 + b.d * (b.l - r), y: b.y, s: ec, vers: b.d });
      Q.vide.push({ d: b.d, y0: b.y - A.h / 2 - 14, y1: b.y + A.h / 2 + 50 });
      continue;
    }
    /* en face de sa fleur, ou de son côté quand il y a plus de place */
    let b = null;
    for (const d of [p.s, -p.s])
      for (const e of [34, 20, 50, 4, 66, 84]) {
        const q = faire(d, y + e, A.l + (large ? 60 : 26), A.h);
        if (Q.vide.some((v) => v.d === d && q.y > v.y0 && q.y - A.h < v.y1 - 50)) q.l -= 120;
        q.n =
          Math.min(q.l, A.l + 20) -
          Math.abs(e - 34) * 0.35 -
          (d === p.s ? 0 : 14) -
          (Q.cor.some((c) => c.d === d && Math.abs(c.y - q.y) < Math.max(c.h, A.h) + 26) ? 90 : 0);
        if (!b || q.n > b.n) b = q;
      }
    const ec = cl((b.l - 4) / A.l, 0.5, 1);
    b.ami = A;
    b.h = A.h;
    Q.cor.push(b);
    Q.ami.push({ k, x: b.x0 + b.d * (b.l - (A.l * ec) / 2 - 2), y: b.y, s: ec, d: b.d, b });
  }
  for (const d of [1, -1])
    for (let y = d > 0 ? 176 : 232; y < 800; y += 34) {
      if (Q.cor.some((c) => c.d === d && y > c.y - c.h - 30 && y < c.y + 104) || Q.vide.some((v) => v.d === d && y > v.y0 && y < v.y1)) continue;
      const q = faire(d, y, large ? 150 : 104, 58);
      if (q.l < 30) continue;
      q.h = 62;
      Q.cor.push(q);
    }
  Q.cor.sort((a, b) => a.y - b.y);
  for (const q of Q.cor) {
    const a = q.l / 2 + 17;
    q.r = [q.x0 + q.d * (q.l / 2 - 13), q.y + 15, a, 17, 3 + (Math.round(q.y) % 7)];
    const x0 = q.r[0] - a * 1.3;
    q.S = surface(releve([q.r], new Float32Array(Math.ceil((a * 2.6) / 3) + 1).fill(1e6), x0, 3), x0, 3, HC * 2);
  }
  /* les pieds des amis suivent la vraie surface */
  for (const m of Q.ami) if (m.b) m.y = m.b.S.pose(m.x, 12).y + 2;
  _places.set(cle, Q);
  return Q;
}

/* ---------- les gestes du peintre ---------- */
/* un relief lointain : une courbe qui se perd dans l'eau, plus bas. Rend la courbe, pour y poser des choses */
const relief = (c, V, y, amp, g, col, a, bas = 260) => {
  const f = (x) => y + Math.sin(x * 0.012 + g) * amp + Math.sin(x * 0.029 + g * 2.1) * amp * 0.42,
    q = c.createLinearGradient(0, y - amp, 0, y + bas),
    e = teinter(col);
  q.addColorStop(0, al(e, a));
  q.addColorStop(0.45, al(e, a * 0.62));
  q.addColorStop(1, al(e, 0));
  c.fillStyle = q;
  c.beginPath();
  c.moveTo(V.L - 112, y + bas);
  for (let x = V.L - 112; x <= V.R + 112; x += 12) c.lineTo(x, f(x));
  c.lineTo(V.R + 112, y + bas);
  c.closePath();
  c.fill();
  return f;
};
const voileA = (c, a, fn) => {
  c.save();
  c.globalAlpha *= a;
  PIEDS = 0; /* au loin, ni socle ni mousse */
  NUE = 1;
  fn(c);
  PIEDS = 1;
  NUE = 0;
  c.restore();
};
/* une longue algue couchée dans le courant : elle se dresse, puis plie et file avec lui. l = longueur, s = vers où il va */
function lame(c, x, y, l, w, col, t, g, s = 1, pli = 1) {
  planter(c, x, y, w * 0.5, col, (c) => lame0(c, 0, 0, l, w, col, t, g, s, pli), { n: 0.3 });
}
function lame0(c, x, y, l, w, col, t, g, s = 1, pli = 1) {
  const n = 11,
    P1 = [],
    P2 = [],
    M = [];
  let px = x,
    py = y;
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      a = -PI / 2 + Math.min(1, u * 2.6) * (1.36 + 0.1 * Math.sin(g)) * pli + Math.sin(u * 6.4 - t * 1.7 + g) * 0.3 * u,
      e = (w / 2) * Math.pow(Math.sin(PI * Math.min(1, 0.16 + u * 0.86)), 0.7),
      dx = Math.cos(a) * s,
      dy = Math.sin(a);
    P1.push([px - dy * e, py + dx * e]);
    P2.push([px + dy * e, py - dx * e]);
    M.push([px, py]);
    px += (dx * l) / n;
    py += (dy * l) / n;
  }
  /* une seule courbe, sans angle : les points tirent le trait, il passe entre eux */
  const file = (Q, suite) => {
    c[suite ? "lineTo" : "moveTo"](Q[0][0], Q[0][1]);
    for (let i = 1; i < Q.length - 1; i++) c.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2);
    c.lineTo(Q[Q.length - 1][0], Q[Q.length - 1][1]);
  };
  c.beginPath();
  file(P1);
  file(P2.reverse(), 1);
  c.closePath();
  c.fillStyle = teinter(col);
  c.fill();
  c.beginPath();
  file(M.slice(0, -1));
  c.lineWidth = 1.2;
  c.strokeStyle = al(clair(teinter(col), 0.55), 0.6);
  c.stroke();
}
/* un cristal de glace, planté par le pied */
function cristal(c, x, y, h, w, col = "#a8ecff") {
  facettes(c, [
    [x - w, y + 6],
    [x - w * 0.72, y - h * 0.7],
    [x - w * 0.1, y - h],
    [x + w * 0.75, y - h * 0.6],
    [x + w, y + 6],
  ]);
  P(c, col, y - h, y + 6);
  facettes(c, [
    [x - w * 0.1, y - h],
    [x + w * 0.12, y - h * 0.54],
    [x + w * 0.1, y + 6],
    [x + w, y + 6],
    [x + w * 0.75, y - h * 0.6],
  ]);
  c.fillStyle = "rgba(20,70,150,.2)";
  c.fill();
}
/* un glaçon qui pend */
function glacon(c, x, y, h, w, col) {
  c.beginPath();
  c.moveTo(x - w, y);
  c.quadraticCurveTo(x - w * 0.5, y + h * 0.45, x, y + h);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.45, x + w, y);
  c.closePath();
  P(c, col, y - 8, y + h);
}
/* une colonne cannelée. casse = son haut est brisé */
function ruine(c, x, y, h, w, col, casse) {
  planter(c, x, y, w * 0.5, col, (c) => ruine0(c, 0, 0, h, w, col, casse), { n: 0 });
}
function ruine0(c, x, y, h, w, col, casse) {
  c.beginPath();
  c.moveTo(x - w / 2, y + 8);
  c.lineTo(x - w / 2, y - h + (casse ? 9 : 0));
  if (casse) {
    c.lineTo(x - w * 0.18, y - h - 5);
    c.lineTo(x + w * 0.08, y - h + 7);
    c.lineTo(x + w * 0.3, y - h - 1);
  }
  c.lineTo(x + w / 2, y - h + (casse ? 13 : 0));
  c.lineTo(x + w / 2, y + 8);
  c.closePath();
  P(c, col, y - h, y + 8, { o: 2 });
  c.strokeStyle = al(fonce(teinter(col), 0.45), 0.32);
  c.lineWidth = 1.8;
  for (let i = 1; i < 4; i++) {
    c.beginPath();
    c.moveTo(x - w / 2 + (i * w) / 4, y - h + 15);
    c.lineTo(x - w / 2 + (i * w) / 4, y + 5);
    c.stroke();
  }
  if (casse) return;
  c.beginPath();
  c.roundRect(x - w * 0.66, y - h - 11, w * 1.32, 12, 4);
  P(c, clair(col, 0.14), y - h - 11, y - h + 1, { o: 2 });
}

/* ---------- ce qui pousse sur une corniche ----------
   S = sa surface, X(u) = un point de la corniche, 0 contre la paroi et 1 au bout, l = sa longueur, i = la combientième */
const GARNIT = [
  /* corail */
  (c, S, X, l, i, p, h) => {
    const n = i % 4;
    if (n === 0) {
      pousse1(c, S, corail, X(0.24), Math.min(h, 78), p.a, i + 2);
      if (l > 58) tubes(c, S, X(0.66), 30, p.a2, i);
      if (l > 92) fleur2(c, S, X(0.9), 13, "#ffb0c4", 0, i);
    } else if (n === 1) {
      pousse1(c, S, gorgone, X(0.28), Math.min(h, 72), "#e0709a", i);
      if (l > 58) pousse1(c, S, corail, X(0.7), 40, p.a2, i + 5);
      if (l > 92) pose2(c, S, coquille, X(0.92), 9, "#ffe2c8", 0.2);
    } else if (n === 2) {
      tubes(c, S, X(0.26), Math.min(h, 46), "#ff9f6b", i);
      if (l > 54) fleur2(c, S, X(0.68), 17, "#ff9fb8", 0, i);
      if (l > 92) pousse1(c, S, corail, X(0.92), 30, "#ff7f8f", i + 1);
    } else {
      pousse1(c, S, corail, X(0.26), Math.min(h, 70), "#ff7f9a", i + 7);
      if (l > 58) pousse1(c, S, gorgone, X(0.7), 42, p.a2, i + 3);
      if (l > 92) pose2(c, S, etoileMer, X(0.94), 9, "#ffb36b", 0.4);
    }
  },
  /* courant : des touffes d'algues couchées */
  (c, S, X, l, i, p, h, d) => {
    const m = 2 + Math.floor(l / 30);
    for (let j = 0; j < m; j++) {
      const u = d > 0 ? 0.08 + (j / m) * 0.55 : 0.98 - (j / m) * 0.6,
        q = S.pose(X(u), 5);
      lame(
        c,
        q.x,
        q.y + 4,
        Math.min(l * 0.92, 118) * (0.62 + rnd(i * 5 + j) * 0.4),
        9 - j * 0.5,
        mix(p.v, j % 2 ? "#d2f58a" : "#1f8f6a", 0.3 + rnd(i + j) * 0.3),
        i * 1.7,
        i + j * 1.9,
      );
    }
    if (i % 3 === 0) fleur2(c, S, X(0.5), 11, p.a, 0, i);
    else if (i % 3 === 1) tubes(c, S, X(0.4), 24, p.a, i);
  },
  /* méduses : des gorgones et des tubes qui luisent */
  (c, S, X, l, i, p, h) => {
    const n = i % 3;
    /* de petites lumières, à demi cachées dans la mousse qui viendra devant */
    for (const [j, u] of [0.16, 0.45, 0.58, 0.86].entries()) {
      const q = S.pose(X(u), 3);
      if (l > 56 || j % 3) lueur(c, q.x, q.y - 4, 2.2, j % 2 ? "#ffc8f4" : "#a8e4ff", 0.9);
    }
    if (n === 0) {
      pousse1(c, S, gorgone, X(0.28), Math.min(h, 72), p.a, i);
      if (l > 56) tubes(c, S, X(0.7), 32, "#8fb0ff", i);
    } else if (n === 1) {
      pousse1(c, S, corail, X(0.26), Math.min(h, 66), p.a2, i + 3);
      if (l > 56) fleur2(c, S, X(0.7), 15, "#8fe8ff", 0, i);
    } else {
      tubes(c, S, X(0.28), 42, "#d79fff", i);
      if (l > 56) pousse1(c, S, gorgone, X(0.7), 44, "#8fb0ff", i + 2);
    }
  },
  /* glace : des cristaux dessus, des glaçons dessous */
  (c, S, X, l, i, p, h) => {
    const m = 1 + Math.floor(l / 32);
    for (let j = 0; j < m; j++) {
      const w = 13 - j * 1.6 + rnd(i + j) * 3,
        q = S.pose(X(0.2 + (j / m) * 0.72), w * 0.7);
      cristal(c, q.x, q.y + 2, Math.min(h, (j ? 34 : 62) + rnd(i * 3 + j) * 22 - j * 5), w, j % 2 ? "#c8f4ff" : "#8fdcfb");
    }
  },
  /* sable : une colonne, une grande coquille, un corail blanchi */
  (c, S, X, l, i, p, h) => {
    const n = i % 3;
    if (n === 0) {
      const q = S.pose(X(0.3), 9);
      ruine(c, q.x, q.y + 2, Math.min(h, 62), 21, "#e6d0ae", 1);
      if (l > 56) pose2(c, S, coquille, X(0.72), 12, "#ffd9c0", -0.2);
    } else if (n === 1) {
      pousse1(c, S, corail, X(0.28), Math.min(h, 58), "#ffe0cc", i + 1);
      if (l > 56) pose2(c, S, etoileMer, X(0.72), 10, "#ffa27a", 0.5);
    } else {
      pousse1(c, S, gorgone, X(0.28), Math.min(h, 56), "#ffc09a", i);
      if (l > 56) {
        const q = S.pose(X(0.72), 8);
        ruine(c, q.x, q.y + 2, 24, 18, "#dcc39c", 1);
      }
    }
  },
];
/* un grand nénuphar vu d'en dessous : une longue tige et sa feuille ouverte comme un parasol */
function lotus(c, x, y, h, col, s = 1) {
  planter(c, x, y, 3 + h * 0.012, col, (c) => lotus0(c, 0, 0, h, col, s), { n: 0 });
}
function lotus0(c, x, y, h, col, s = 1) {
  const p = (rnd(s) - 0.5) * 26,
    X = x + p,
    Y = y - h,
    w = 20 + h * 0.24,
    r = (rnd(s + 3) - 0.5) * 0.3;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x, y + 6);
  c.bezierCurveTo(x - p * 0.8, y - h * 0.35, X + p * 0.5, y - h * 0.65, X, Y + 2);
  c.lineWidth = 3 + h * 0.012;
  c.strokeStyle = teinter(fonce(col, 0.3));
  c.stroke();
  c.save();
  c.translate(X, Y);
  c.rotate(r);
  ell(c, 0, 0, w, w * 0.36);
  P(c, col, -w * 0.4, w * 0.4, { o: 2 });
  c.lineWidth = 1.5;
  c.strokeStyle = al(clair(teinter(col), 0.5), 0.5);
  c.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.2;
    c.moveTo(Math.cos(a) * w * 0.12, Math.sin(a) * w * 0.04);
    c.lineTo(Math.cos(a) * w * 0.86, Math.sin(a) * w * 0.31);
  }
  c.stroke();
  c.restore();
}
/* une fleur de nénuphar */
function nymphea(c, x, y, r, col) {
  planter(c, x, y, r * 0.5, col, (c) => nymphea0(c, 0, 0, r, col), { n: 0.9 });
}
function nymphea0(c, x, y, r, col) {
  for (const [n, k, e] of [
    [7, 1, 0.12],
    [5, 0.68, 0],
  ])
    for (let i = 0; i < n; i++) {
      const a = lerp(-1.25, 1.25, i / (n - 1));
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-r * 0.42 * k, -r * 0.6 * k, 0, -r * 1.15 * k);
      c.quadraticCurveTo(r * 0.42 * k, -r * 0.6 * k, 0, 0);
      P(c, e ? fonce(col, e) : mix(col, "#ffffff", 0.35), -r, 0, { o: 1 });
      c.restore();
    }
  lueur(c, x, y - r * 0.24, r * 0.2, "#ffe39a", 1);
}
GARNIT.push(
  /* la lagune : des nénuphars, et leurs fleurs */
  (c, S, X, l, i, p, h) => {
    const n = i % 3;
    if (n === 0) {
      pousse1(c, S, lotus, X(0.34), Math.min(h, 70), mix(p.v, "#b8f0a0", 0.2), i);
      if (l > 66) {
        const q = S.pose(X(0.82), 9);
        nymphea(c, q.x, q.y + 3, 15, "#ffb0c8");
      }
    } else if (n === 1) {
      pousse1(c, S, corail, X(0.28), Math.min(h, 60), p.a, i + 2);
      if (l > 60) pousse1(c, S, lotus, X(0.72), 42, p.v, i + 4);
    } else {
      const q = S.pose(X(0.32), 11);
      nymphea(c, q.x, q.y + 3, 21, "#ffd0a0");
      if (l > 60) pousse1(c, S, gorgone, X(0.76), 42, p.a, i);
    }
  },
  /* le golfe d'encre : des plumes de mer */
  (c, S, X, l, i, p, h) => {
    const C = ["#7f9bff", "#8fe0ff", "#b9a2ff"];
    pousse1(c, S, plumeMer, X(0.26), Math.min(h, 74), C[i % 3], i);
    if (l > 58) pousse1(c, S, plumeMer, X(0.6), 44, C[(i + 1) % 3], i + 5);
    if (l > 88 && i % 2) {
      const q = S.pose(X(0.88), 10);
      a1(c, q.x, q.y - 11, 0.44, (c) => maison(c, "encrier", {}));
    } else if (l > 88) fleur2(c, S, X(0.88), 11, "#8fe6ff", 0, i);
  },
  /* l'archipel : aucun récif ne ressemble à son voisin */
  (c, S, X, l, i, p, h) => {
    const n = i % 4;
    if (n === 0) {
      pousse1(c, S, corail, X(0.32), Math.min(h, 72), "#ffb27a", i + 2);
      if (l > 60) pousse1(c, S, gorgone, X(0.76), 46, "#ff8fb4", i);
    } else if (n === 1) {
      pousse1(c, S, gorgone, X(0.34), Math.min(h, 66), "#ffd37a", i);
      if (l > 60) fleur2(c, S, X(0.78), 13, "#8fe8d0", 0, i);
    } else if (n === 2) {
      pousse1(c, S, corail, X(0.3), Math.min(h, 56), "#8fe0d0", i);
      if (l > 60) pousse1(c, S, corail, X(0.74), 40, "#ff8a90", i + 5);
    } else {
      fleur2(c, S, X(0.3), 17, "#ffc4a0", 0, i);
      if (l > 60) pousse1(c, S, corail, X(0.72), 52, "#d8a0ff", i + 1);
    }
  },
  /* la plaine : des touffes hautes et droites, et des lanternes rondes au bout */
  (c, S, X, l, i, p, h) => {
    const tige = (u, H1, col, k) => {
      const q = S.pose(X(u), 8);
      planter(c, q.x, q.y + 3, 4, col, (c) => algue(c, 0, 0, H1, col, i + k, i * 3 + k, 8), { n: 0 });
      lueur(c, q.x + Math.sin(i + k) * 3, q.y - H1 - 2, 3.4, "#ffe98a", 0.9);
    };
    tige(0.24, Math.min(h, 74), p.v, 1);
    if (l > 46) tige(0.48, Math.min(h, 54), "#c8e070", 2);
    if (l > 72) tige(0.76, Math.min(h, 40), p.v, 4);
    if (l > 92 && i % 2) fleur2(c, S, X(0.94), 12, "#ffd98a", 0, i);
  },
  /* les eaux de lune : des gorgones pâles, et des fleurs couleur de lune */
  (c, S, X, l, i, p, h) => {
    if (i % 2) pousse1(c, S, gorgone, X(0.32), Math.min(h, 60), "#c9d4ff", i);
    else fleur2(c, S, X(0.32), 16, "#eef2ff", 0, i);
    if (l > 60) fleur2(c, S, X(0.74), 12, i % 2 ? "#ffe9b8" : "#c9b8ff", 0, i + 3);
  },
);

/* ---------- le décor de chaque chapitre ---------- */
/* les corniches et ce qui y pousse. col = leur roche ; dessous = ce qui pend */
function* corniches(c, V, ch, p, col, dessous) {
  let i = ch;
  for (const q of placesDe(ch, V).cor) {
    i++;
    if (dessous) dessous(q, i);
    NUE = q.ami || ch === 3 ? 1 : 0; /* sur la glace, rien que des cristaux */
    COTE = -q.d;
    q.col = col;
    rocher(c, ...q.r.slice(0, 4), col, q.r[4]);
    if (q.ami && q.ami.racine) mousser(c);
    NUE = COTE = 0;
    yield;
    const X = (u) => q.x0 + q.d * q.l * u,
      A = q.ami;
    if (A && A.trou) A.trou(c, X(1) - q.d * (Math.min(A.l, q.l) / 2 + 2), q.S.pose(X(0.6), 10).y, col, cl((q.l - 4) / A.l, 0.5, 1));
    else if (!A) GARNIT[ch](c, q.S, X, q.l, i, p, q.h, q.d);
    else if (q.l > A.l + 30) GARNIT[ch](c, q.S, (u) => q.x0 + q.d * (q.l - A.l) * u * 0.8, (q.l - A.l) * 0.8, i, p, q.h, q.d);
    yield;
  }
}
/* les deux roches du bas, où dort le gardien */
const BASSES = ({ L, R, H }) => [
  [L + 24, H * 0.955, 96 + (R - L - 400) * 0.18, 58, 3],
  [R - 22, H * 0.965, 98 + (R - L - 400) * 0.18, 60, 6],
];
function* basses(c, V, p, col) {
  const Q = BASSES(V).flatMap((r) => [r, PETIT(r)]);
  for (const [i, r] of Q.entries()) {
    NUE = 1; /* elles portent déjà les plantes du lieu */
    rocher(c, ...r.slice(0, 4), i % 2 ? mix(col, p.t, 0.18) : col, r[4]);
    NUE = 0;
    yield;
  }
  const x0 = V.L - 60;
  return surface(releve(Q, new Float32Array(Math.ceil((V.R - V.L + 120) / 3)).fill(1e6), x0, 3), x0, 3, HC * 2);
}
const DECORS = [
  function* (c, V, p, s, ch) {
    const { L, R, H } = V,
      W = R - L;
    /* au loin, un récif sur trois plans : de grands coraux en ombre rose */
    for (const [y, a, col, hs] of [
      [300, 0.26, mix(p.t, "#ff9f9a", 0.5), 150],
      [560, 0.32, mix(p.b, "#f08aa0", 0.5), 176],
      [800, 0.4, mix(p.b, "#e0708f", 0.5), 190],
    ]) {
      const f = relief(c, V, y, 26, y, col, a);
      yield;
      for (let i = 0; i < Math.round(W / 105) + 1; i++) {
        const x = L + 34 + i * 105 + rnd(i + y) * 46;
        voileA(c, a * 0.95, (c) => (i % 2 ? corail : gorgone)(c, x, f(x) + 6, hs * (0.62 + rnd(i * 3 + y) * 0.5), col, i + y));
        yield;
      }
    }
    yield* LIEUX.bords(c, V, p, s);
    const S = yield* basses(c, V, p, p.r);
    pousse1(c, S, corail, L + 34, 112, p.a, 2);
    yield;
    pousse1(c, S, gorgone, R - 34, 104, "#e0709a", 3);
    yield;
    tubes(c, S, L + 84, 42, p.a2, 1);
    pousse1(c, S, corail, R - 92, 60, "#ff7f8f", 7);
    yield;
    yield* corniches(c, V, ch, p, mix(p.r, p.t, 0.1));
  },
  function* (c, V, p, s, ch) {
    const { L, R } = V,
      W = R - L;
    /* au loin, des prairies entières couchées du même côté */
    for (const [y, a, l] of [
      [290, 0.3, 190],
      [540, 0.36, 230],
      [790, 0.44, 250],
    ]) {
      const f = relief(c, V, y, 20, y, mix(p.v, p.b, 0.5), a * 0.8);
      yield;
      for (let i = 0; i < Math.round(W / 26); i++) {
        const x = L - 60 + i * 26 + rnd(i + y) * 18;
        voileA(c, a, (c) => lame(c, x, f(x) + 8, l * (0.6 + rnd(i * 7 + y) * 0.5), 12, mix(p.v, p.b, 0.25 + rnd(i) * 0.4), y, i * 1.3));
        if (i % 4 === 3) yield;
      }
    }
    yield* LIEUX.bords(c, V, p, s);
    const S = yield* basses(c, V, p, p.r);
    tubes(c, S, R - 40, 46, p.a, 2);
    pousse1(c, S, gorgone, L + 34, 66, p.a2, 2);
    yield;
    yield* corniches(c, V, ch, p, mix(p.r, p.t, 0.12));
  },
  function* (c, V, p, s, ch) {
    const { L, R } = V,
      W = R - L;
    /* des méduses géantes, de plus en plus loin */
    for (const [u, y, r, col, a] of [
      [0.2, 250, 44, "#8fa8ff", 0.2],
      [0.72, 330, 92, p.a2, 0.2],
      [0.3, 520, 70, p.a, 0.17],
      [0.86, 610, 48, "#8fd8ff", 0.2],
      [0.6, 740, 104, "#b07fff", 0.2],
      [0.12, 760, 52, p.a, 0.18],
    ]) {
      meduse(c, L + W * u, y, r, col, u * 9, a);
      yield;
    }
    for (const [y, a] of [
      [470, 0.3],
      [800, 0.42],
    ]) {
      const f = relief(c, V, y, 30, y, mix(p.r, "#a070e8", 0.3), a);
      yield;
      for (let i = 0; i < Math.round(W / 92) + 1; i++) {
        const x = L + 20 + i * 92 + rnd(i + y) * 40;
        voileA(c, a, (c) => gorgone(c, x, f(x) + 6, 74 + rnd(i + y) * 60, "#a98af0", i + y));
        yield;
      }
    }
    yield* LIEUX.bords(c, V, p, s);
    const S = yield* basses(c, V, p, p.r);
    pousse1(c, S, gorgone, L + 40, 96, p.a, 1);
    yield;
    pousse1(c, S, corail, R - 44, 88, p.a2, 6);
    yield;
    tubes(c, S, R - 90, 36, "#8fb0ff", 1);
    yield* corniches(c, V, ch, p, mix(p.r, p.t, 0.14));
  },
  function* (c, V, p, s, ch) {
    const { L, R } = V,
      W = R - L;
    /* au loin, des pics et des colonnes de glace, du sol au plafond */
    for (const [y, a, h] of [
      [330, 0.4, 230],
      [600, 0.46, 260],
      [830, 0.5, 250],
    ]) {
      const f = relief(c, V, y, 16, y, "#d8f4ff", a * 0.8, 200);
      yield;
      for (let i = 0; i < Math.round(W / 88) + 1; i++) {
        const x = L + 8 + i * 88 + rnd(i + y) * 40,
          w = 13 + rnd(i * 3 + y) * 10,
          y1 = f(x) + 8,
          y0 = y1 - h * (0.8 + rnd(i + y) * 0.3);
        voileA(c, a * 0.8, (c) => {
          if (i % 2) return cristal(c, x, y1, h * (0.34 + rnd(i + y) * 0.26), w * 1.2, "#e6fbff");
          c.beginPath();
          c.moveTo(x - w * 1.5, y0);
          c.quadraticCurveTo(x - w * 0.42, lerp(y0, y1, 0.3), x - w * 0.5, lerp(y0, y1, 0.55));
          c.quadraticCurveTo(x - w * 0.6, lerp(y0, y1, 0.82), x - w * 1.7, y1);
          c.lineTo(x + w * 1.7, y1);
          c.quadraticCurveTo(x + w * 0.6, lerp(y0, y1, 0.82), x + w * 0.5, lerp(y0, y1, 0.55));
          c.quadraticCurveTo(x + w * 0.42, lerp(y0, y1, 0.3), x + w * 1.5, y0);
          c.closePath();
          const q = c.createLinearGradient(0, y0, 0, y1);
          q.addColorStop(0, "rgba(226,248,255,0)");
          q.addColorStop(0.35, "rgba(226,248,255,.9)");
          q.addColorStop(1, "rgba(160,220,248,.9)");
          c.fillStyle = q;
          c.fill();
        });
        yield;
      }
    }
    yield* LIEUX.bords(c, V, p, s);
    /* en haut, deux corniches et leurs glaçons */
    for (const d of [1, -1]) {
      const X = (d > 0 ? L : R) - d * 4;
      for (let i = 0; i < 6; i++)
        glacon(c, X + d * (8 + i * 17), 58, 104 - i * 14 + rnd(i + 2 + d) * 26, 10 + rnd(i + 5) * 5, i % 2 ? "#d4f5ff" : "#9fe2fb");
      yield;
      rocher(c, X, 50, 100, 28, p.r, d > 0 ? 11 : 12);
      yield;
    }
    const S = yield* basses(c, V, p, p.r);
    for (const [x, h, w] of [
      [L + 32, 118, 24],
      [L + 80, 66, 17],
      [R - 34, 104, 22],
      [R - 84, 54, 16],
    ]) {
      const q = S.pose(x, w * 0.8);
      cristal(c, q.x, q.y + 4, h, w, "#8fdcfb");
      yield;
    }
    yield* corniches(c, V, ch, p, p.r, (q, i) => {
      for (let j = 0; 8 + j * 20 < q.l - 12; j++)
        /* aucun ne pend dans le vide, passé le bout de la corniche */
        glacon(c, q.x0 + q.d * (8 + j * 20), q.y + 14, 30 + rnd(i * 3 + j) * 34 - j * 3, 6 + rnd(i + j) * 4, j % 2 ? "#d4f5ff" : "#a8e6fc");
    });
  },
  function* (c, V, p, s, ch) {
    const { L, R, H } = V,
      W = R - L;
    /* des dunes, de plus en plus proches, et une cité à demi couverte de sable */
    const D = [
      [250, 0.3, "#f4f4e4"],
      [390, 0.34, "#dcf0ea"],
      [530, 0.38, "#c0e4ea"],
      [670, 0.42, "#a4d2e4"],
      [800, 0.48, "#8cc0dc"],
    ];
    for (const [k, [y, a, col]] of D.entries()) {
      /* ce qui dépasse d'une dune est planté derrière elle */
      const g = y,
        f = (x) => y + Math.sin(x * 0.012 + g) * 24 + Math.sin(x * 0.029 + g * 2.1) * 10;
      for (let i = 0; i < Math.round(W / 130) + 1; i++) {
        const x = L + 26 + i * 130 + rnd(i + y) * 60,
          h = 60 + k * 10 + rnd(i * 5 + y) * 50;
        voileA(c, a + 0.12, (c) => {
          if ((i + k) % 3 === 2) return coquille(c, x, f(x) - 6, 20 + k * 3, mix(col, "#ffc8b0", 0.5), rnd(i) - 0.5);
          ruine(c, x, f(x) + 14, h, 20 + k * 2, mix(col, p.b, 0.22), (i + k) % 2);
          if ((i + k) % 3 === 0) {
            /* une arche */
            ruine(c, x + 58, f(x + 58) + 14, h, 20 + k * 2, mix(col, p.b, 0.22), 0);
            c.beginPath();
            c.roundRect(x - 18, f(x) + 14 - h - 24, 94, 15, 4);
            P(c, mix(col, p.b, 0.1), y - h - 24, y - h, { o: 2 });
          }
        });
        yield;
      }
      relief(c, V, y, 24, g, col, a, 230);
      yield;
    }
    yield* LIEUX.bords(c, V, p, s);
    /* la dune du bas, où dort le gardien */
    const f = (x) => H * 0.945 + Math.sin(x * 0.012 + 2) * 22 + Math.sin(x * 0.03 + 1) * 8;
    c.beginPath();
    c.moveTo(L - 112, H + V.BL);
    for (let x = L - 112; x <= R + 112; x += 14) c.lineTo(x, f(x));
    c.lineTo(R + 112, H + V.BL);
    c.closePath();
    P(c, "#f0d3a0", H * 0.9, H + V.BL, { nr: 1, o: 5 });
    yield;
    const n = Math.ceil((W + 120) / 3),
      S = surface(
        Float32Array.from({ length: n }, (_, i) => f(L - 60 + i * 3)),
        L - 60,
        3,
        HC * 2,
      );
    ruine(c, L + 30, S.y(L + 30) + 6, 128, 30, "#e6d0ae", 0);
    ruine(c, L + 78, S.y(L + 78) + 6, 58, 26, "#dcc39c", 1);
    yield;
    ruine(c, R - 34, S.y(R - 34) + 6, 88, 30, "#e2caa4", 1);
    pousse1(c, S, corail, R - 84, 56, "#ffe0cc", 4);
    yield;
    pose2(c, S, coquille, L + W * 0.3, 14, "#ffd9c0", -0.2);
    pose2(c, S, etoileMer, L + W * 0.72, 11, "#ffa27a", 0.5);
    yield* corniches(c, V, ch, p, mix(p.r, "#ffe0b0", 0.22));
  },
  function* (c, V, p, s, ch) {
    const { L, R } = V,
      W = R - L;
    /* la lune, dans l'eau : elle se casse en longs reflets */
    for (const [u, y, r, a] of [
      [0.62, 250, 96, 0.42],
      [0.24, 620, 62, 0.28],
    ]) {
      halo(c, L + W * u, y, r * 2.1, "#fff0b8", a);
      c.fillStyle = `rgba(255,246,206,${a})`;
      c.beginPath();
      for (let i = 0; i < 11; i++) {
        const v = (i + 0.5) / 11,
          w = r * Math.sqrt(1 - (2 * v - 1) ** 2) * (0.8 + rnd(i + y) * 0.42) + 6,
          x = L + W * u + (rnd(i * 3 + y) - 0.5) * 30 * v,
          e = y - r + v * r * 2,
          h = (r / 11) * (1.05 - v * 0.62);
        /* un reflet : une lame de lumière, fine aux deux bouts */
        c.moveTo(x - w, e);
        c.quadraticCurveTo(x, e - h * 1.7, x + w, e);
        c.quadraticCurveTo(x, e + h * 1.7, x - w, e);
      }
      c.fill();
      yield;
    }
    /* une forêt de nénuphars, sur trois plans */
    for (const [y, a, h] of [
      [400, 0.3, 190],
      [640, 0.38, 220],
      [850, 0.48, 230],
    ]) {
      const f = relief(c, V, y, 18, y, mix(p.r, p.t, 0.3), a);
      yield;
      for (let i = 0; i < Math.round(W / 74) + 1; i++) {
        const x = L + 10 + i * 74 + rnd(i + y) * 40;
        voileA(c, a, (c) => lotus(c, x, f(x) + 8, h * (0.5 + rnd(i * 3 + y) * 0.6), mix(p.v, p.b, 0.3 + rnd(i) * 0.3), i + y));
        yield;
      }
      /* des reflets qui dorment sur l'eau */
      c.strokeStyle = "rgba(220,255,240,.26)";
      c.lineWidth = 2.4;
      c.lineCap = "round";
      c.beginPath();
      for (let i = 0; i < 7; i++) {
        const x = L + W * rnd(i + y),
          e = y - 120 + rnd(i * 5 + y) * 130,
          l = 16 + rnd(i * 2 + y) * 34;
        c.moveTo(x - l, e);
        c.quadraticCurveTo(x, e + 4, x + l, e);
      }
      c.stroke();
      yield;
    }
    yield* LIEUX.bords(c, V, p, s);
    const S = yield* basses(c, V, p, p.r);
    pousse1(c, S, lotus, L + 34, 128, mix(p.v, "#b8f0a0", 0.2), 2);
    yield;
    pousse1(c, S, lotus, R - 34, 112, p.v, 6);
    pousse1(c, S, lotus, R - 80, 62, mix(p.v, "#b8f0a0", 0.3), 3);
    yield;
    const q = S.pose(L + 86, 12);
    nymphea(c, q.x, q.y + 3, 24, "#ffb0c8");
    yield;
    /* des lanternes pendent sous les corniches */
    yield* corniches(c, V, ch, p, mix(p.r, p.t, 0.12), (q, i) => {
      for (const [u, h, k] of [
        [0.34, 34, 0.62],
        [0.78, 56, 0.76],
      ]) {
        if (q.l * u < 14 || (u > 0.5 && q.l < 56)) continue;
        const x = q.x0 + q.d * q.l * u,
          y = q.y + 18;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y + h);
        c.lineWidth = 2;
        c.strokeStyle = teinter("#a8643c");
        c.stroke();
        halo(c, x, y + h + 24 * k, 46 * k, "#ffd98a", 0.9);
        a1(c, x, y + h + 22 * k, k, (c) => lampion(c, 1));
      }
    });
  },
  function* (c, V, p, s, ch) {
    const { L, R } = V,
      W = R - L;
    /* de grands nuages d'encre, et de longs traits de pinceau */
    for (const [y, a, e] of [
      [210, 0.42, 1],
      [470, 0.5, -1],
      [730, 0.56, 1],
    ]) {
      for (let i = 0; i < 7; i++) {
        const x = L + W * ((i + 0.5) / 7) + (rnd(i + y) - 0.5) * 60,
          r = 70 + rnd(i * 3 + y) * 70;
        halo(c, x, y + (rnd(i * 5 + y) - 0.5) * 120, r * 1.5, i % 3 ? "#0a0c34" : "#3a3fa8", i % 3 ? 0.85 : 0.4);
      }
      yield;
      for (let j = 0; j < 3; j++) {
        const y0 = y + 60 + j * 34,
          x0 = e > 0 ? L - 40 : R + 40,
          l = W * (0.72 + rnd(j + y) * 0.4);
        c.beginPath();
        for (const m of [1, -1])
          for (let i = 0; i <= 20; i++) {
            const u = m > 0 ? i / 20 : 1 - i / 20;
            c.lineTo(x0 + e * l * u, y0 + Math.sin(u * 5 + j + y) * 26 - u * 40 + m * 9 * Math.sin(PI * Math.min(1, u * 1.05 + 0.02)) * (1 - 0.5 * u));
          }
        c.closePath();
        c.fillStyle = `rgba(120,146,255,${0.13 - j * 0.03})`;
        c.fill();
      }
      yield;
    }
    for (const [y, a, h] of [
      [430, 0.28, 150],
      [680, 0.36, 170],
      [860, 0.46, 180],
    ]) {
      const f = relief(c, V, y, 22, y, mix(p.r, p.v, 0.3), a);
      yield;
      for (let i = 0; i < Math.round(W / 84) + 1; i++) {
        const x = L + 16 + i * 84 + rnd(i + y) * 44;
        voileA(c, a, (c) => plumeMer(c, x, f(x) + 6, h * (0.5 + rnd(i * 3 + y) * 0.6), i % 2 ? "#8fb0ff" : "#a898ff", i + y));
        yield;
      }
    }
    yield* LIEUX.bords(c, V, p, s);
    const S = yield* basses(c, V, p, p.r);
    pousse1(c, S, plumeMer, L + 38, 124, "#7f9bff", 3);
    yield;
    pousse1(c, S, plumeMer, R - 40, 136, "#8fe0ff", 8);
    pousse1(c, S, plumeMer, L + 84, 66, "#b9a2ff", 5);
    yield;
    const q = S.pose(R - 88, 14);
    a1(c, q.x, q.y - 15, 0.66, (c) => maison(c, "encrier", {}));
    yield;
    yield* corniches(c, V, ch, p, mix(p.r, p.t, 0.16));
  },
  function* (c, V, p, s, ch) {
    const { L, R } = V,
      W = R - L;
    /* des îlots au loin, tous différents, et de l'un à l'autre un pont de corail allumé */
    for (const [y, a, k] of [
      [250, 0.4, 0],
      [500, 0.5, 1],
      [760, 0.6, 2],
    ]) {
      const I = [0.06, 0.5, 0.95].map((u, i) => ({ x: L + W * u, y: y + (i === 1 ? 56 : 0) + 20 * rnd(i + k * 3), r: 42 + 20 * rnd(i * 3 + k) }));
      for (let i = 0; i < 2; i++) {
        const q = I[i],
          b = I[i + 1],
          n = 12,
          pt = (u) => ({ x: lerp(q.x, b.x, u), y: lerp(q.y, b.y, u) - 40 - Math.sin(u * PI) * 50 }),
          col = ["#ffb27a", "#ff8fb4", "#8fe0d0"][(i + k) % 3];
        voileA(c, a, (c) => {
          c.lineCap = "round";
          for (const [w, e] of [
            [15, fonce(teinter(col), 0.4)],
            [8, teinter(col)],
          ]) {
            c.beginPath();
            c.moveTo(q.x, q.y);
            for (let j = 0; j <= n; j++) c.lineTo(pt(j / n).x, pt(j / n).y);
            c.lineTo(b.x, b.y);
            c.lineJoin = "round";
            c.lineWidth = w;
            c.strokeStyle = e;
            c.stroke();
          }
          for (let j = 1; j < n; j++) {
            const e = pt(j / n);
            if (j % 2) corail(c, e.x, e.y + 4, 24 + 12 * rnd(j + k), col, j + k);
            else lueur(c, e.x, e.y - 12, 4, "#ffe39a", 1);
          }
        });
        yield;
      }
      for (const [i, q] of I.entries()) {
        voileA(c, a + 0.1, (c) => rocher(c, q.x, q.y + 12, q.r, q.r * 0.62, mix(p.r, p.t, 0.34), i + k * 3 + 2));
        yield;
      }
    }
    yield* LIEUX.bords(c, V, p, s);
    const S = yield* basses(c, V, p, p.r);
    pousse1(c, S, corail, L + 40, 112, "#ffb27a", 3);
    yield;
    pousse1(c, S, gorgone, R - 42, 118, "#ff8fb4", 8);
    pousse1(c, S, corail, L + 88, 58, "#8fe0d0", 5);
    yield;
    yield* corniches(c, V, ch, p, mix(p.r, p.t, 0.16));
  },
  /* la plaine des algues : trois rangs de prairie, debout, serrés, de plus en plus près */
  function* (c, V, p, s, ch) {
    const { L, R } = V,
      W = R - L;
    for (const [y, a, l] of [
      [330, 0.3, 170],
      [580, 0.36, 210],
      [830, 0.44, 240],
    ]) {
      const f = relief(c, V, y, 16, y, mix(p.v, p.b, 0.45), a * 0.8);
      yield;
      for (let i = 0; i < Math.round(W / 22); i++) {
        const x = L - 10 + i * 22 + rnd(i + y) * 14;
        voileA(c, a, (c) => algue(c, x, f(x) + 8, l * (0.5 + rnd(i * 7 + y) * 0.55), mix(p.v, p.b, 0.2 + rnd(i) * 0.4), y, i, 9));
        if (i % 4 === 3) yield;
      }
    }
    yield* LIEUX.bords(c, V, p, s);
    const S = yield* basses(c, V, p, p.r);
    pousse1(c, S, gorgone, L + 38, 70, p.a, 4);
    yield;
    yield* corniches(c, V, ch, p, mix(p.r, p.t, 0.14));
  },
  /* les eaux de lune : de longs rayons d'argent, et des dômes de pierre au loin */
  function* (c, V, p, s, ch) {
    const { L, R } = V,
      W = R - L;
    for (let i = 0; i < 6; i++) {
      const x = L + W * (0.02 + i * 0.19),
        w = 30 + 34 * rnd(i + 3),
        f = c.createLinearGradient(0, -40, 0, 900);
      f.addColorStop(0, "rgba(232,240,255,.34)");
      f.addColorStop(1, "rgba(232,240,255,0)");
      c.beginPath();
      c.moveTo(x, -60);
      c.lineTo(x + w, -60);
      c.lineTo(x + w * 2.1 + 130, 940);
      c.lineTo(x + 130 - w * 0.6, 940);
      c.closePath();
      c.fillStyle = f;
      c.fill();
      yield;
    }
    for (const [y, a] of [
      [360, 0.3],
      [640, 0.4],
      [860, 0.5],
    ]) {
      for (let i = 0; i < 4; i++) {
        const x = L + W * (0.1 + i * 0.28 + 0.06 * rnd(i + y));
        voileA(c, a, (c) => rocher(c, x, y + 26 * rnd(i + y), 54 + 26 * rnd(i * 3 + y), 34 + 16 * rnd(i + 1), mix(p.r, p.t, 0.4), i + 2));
        yield;
      }
    }
    yield* LIEUX.bords(c, V, p, s);
    const S = yield* basses(c, V, p, p.r);
    pousse1(c, S, gorgone, R - 42, 84, "#c9d4ff", 6);
    yield;
    yield* corniches(c, V, ch, p, mix(p.r, p.t, 0.18));
  },
];

/* ---------- ce qui bouge ---------- voit(y, h) = est-ce à l'écran ? */
const VIES = [
  (c, V, p, t, voit, ch) => {
    const { L, R } = V,
      W = R - L;
    for (const [y, n, col, v, g] of [
      [250, 4, "#ffb35c", 12, 0],
      [470, 5, "#ff8fa8", -10, 90],
      [690, 4, "#ffd36b", 14, 200],
    ])
      if (voit(y, 40))
        for (let i = 0; i < n; i++) {
          const x = (((t * v + i * 24 + g) % (W + 90)) + W + 90) % (W + 90);
          poisson(c, L - 45 + x, y + Math.sin(t * 0.7 + i) * 8 + (i % 2) * 15, 0.5, col, v < 0 ? PI : 0, t + i);
        }
    herbes(c, V, ch, p, t, voit);
  },
  (c, V, p, t, voit, ch) => {
    const { L, R } = V,
      W = R - L;
    /* le courant : des filets de lumière qui filent, et ce qu'il emporte */
    c.lineCap = "round";
    for (let i = 0; i < 15; i++) {
      const y = 120 + i * 56 + rnd(i) * 26;
      if (!voit(y, 30)) continue;
      const k = (t * (0.07 + rnd(i + 4) * 0.05) + rnd(i + 9)) % 1,
        l = 90 + rnd(i + 2) * 90,
        x = L - l + (W + l) * k;
      c.beginPath();
      for (let j = 0; j <= 6; j++) c[j ? "lineTo" : "moveTo"](x + (l * j) / 6, y + Math.sin((x + (l * j) / 6) * 0.018 + i) * 9);
      c.lineWidth = 2.2;
      c.strokeStyle = `rgba(226,255,214,${0.3 * Math.sin(k * PI)})`;
      c.stroke();
      if (i % 3 === 0) {
        c.save();
        c.translate(x + l + 8, y + Math.sin((x + l) * 0.018 + i) * 9);
        c.rotate(t * 1.4 + i);
        ell(c, 0, 0, 5, 2.2);
        c.fillStyle = `rgba(190,240,140,${0.8 * Math.sin(k * PI)})`;
        c.fill();
        c.restore();
      }
    }
    /* quelques algues ondulent pour de vrai, contre les parois */
    for (const q of placesDe(ch, V).cor)
      if (!q.ami && voit(q.y, 80)) {
        const u = q.S.pose(q.x0 + q.d * q.l * (q.d > 0 ? 0.3 : 0.9), 5);
        planter(c, u.x, u.y + 2, 5, p.v, (c) => lame0(c, 0, 0, Math.min(q.l, 124), 10, mix(p.v, "#e2ff9a", 0.34), t, q.y), { roche: [...q.r.slice(0, 4), q.col || p.r, q.r[4]], n: 0 });
      }
  },
  (c, V, p, t, voit, ch) => {
    const { L, R } = V,
      W = R - L;
    /* de toutes petites qui montent, au loin */
    for (let i = 0; i < 9; i++) {
      const k = (t * 0.012 + rnd(i + 3)) % 1,
        y = 900 - k * 860,
        r = 5 + rnd(i) * 6;
      if (voit(y, 30)) meduse(c, L + W * rnd(i * 7 + 1) + Math.sin(t * 0.4 + i) * 10, y, r, i % 3 ? "#c7a6ff" : "#8fd8ff", t + i, 0.42 * Math.sin(k * PI));
    }
    /* et de belles, là où il reste de la place */
    for (const [i, y] of [130, 300, 440, 590, 720].entries())
      for (const d of [1, -1]) {
        if (!voit(y, 90) || d > 0 === !!(i % 2) || placesDe(ch, V).ami.some((m) => Math.abs(m.y - y) < 96 && m.x < 200 === d > 0)) continue;
        const a = mur(V, d, y, graine(ch)),
          b = libre(ch, d, y - 30, y + 50),
          r = Math.min(30, (Math.abs(b - a) - 8) / 2.3);
        if (r > 12) meduse(c, (a + b) / 2, y + Math.sin(t * 0.5 + i * 2) * 11, r, [p.a, p.a2, "#8fb0ff"][i % 3], t + i);
      }
  },
  (c, V, p, t, voit) => {
    const { L, R } = V,
      W = R - L;
    for (let i = 0; i < 16; i++) {
      const y = 90 + i * 52 + rnd(i) * 30;
      if (!voit(y, 20)) continue;
      const a = Math.max(0, Math.sin(t * (0.7 + rnd(i) * 0.6) + i * 2.4));
      if (a > 0.1) lueur(c, L + W * rnd(i * 5 + 2), y, 2.2 + rnd(i + 1) * 1.6, "#ffffff", a * 0.9);
    }
    for (let i = 0; i < 8; i++) {
      const k = (t * 0.045 + i / 8) % 1,
        y = 900 - k * 820;
      if (voit(y, 10)) bulle(c, (i % 2 ? L + 58 : R - 62) + Math.sin(k * 14 + i) * 9, y, 2.4 + rnd(i) * 3.4, Math.sin(k * PI) * 0.7);
    }
  },
  (c, V, p, t, voit) => {
    const { L, R } = V,
      W = R - L;
    /* une poussière d'or dans la lumière */
    for (let i = 0; i < 22; i++) {
      const y = ((((rnd(i + 2) * 900 - t * (3 + rnd(i) * 4)) % 900) + 900) % 900) + 30;
      if (!voit(y, 8)) continue;
      rond(c, L + W * rnd(i * 3 + 1) + Math.sin(t * 0.3 + i) * 14, y, 1.1 + rnd(i + 5) * 1.5);
      c.fillStyle = `rgba(255,240,190,${0.35 + 0.35 * Math.sin(t * 0.9 + i * 2)})`;
      c.fill();
    }
    if (voit(610, 50))
      for (let i = 0; i < 4; i++) poisson(c, R + 30 - ((t * 10 + i * 30) % (W + 80)), 600 + Math.sin(t * 0.6 + i) * 8 + i * 12, 0.5, "#fff0d0", PI, t + i);
  },
  (c, V, p, t, voit, ch) => {
    const { L, R } = V,
      W = R - L;
    /* des éclats de lumière dansent sur les reflets, et de petits poissons passent deux par deux, l'un au-dessus de l'autre */
    c.lineCap = "round";
    for (let i = 0; i < 14; i++) {
      const y = 110 + i * 58 + rnd(i) * 26;
      if (!voit(y, 10)) continue;
      const a = Math.max(0, Math.sin(t * (0.6 + rnd(i) * 0.5) + i * 2.1)),
        x = L + W * rnd(i * 5 + 3),
        l = 7 + rnd(i + 4) * 12;
      if (a < 0.08) continue;
      c.beginPath();
      c.moveTo(x - l * a, y);
      c.lineTo(x + l * a, y);
      c.lineWidth = 2.6;
      c.strokeStyle = `rgba(255,246,206,${0.75 * a})`;
      c.stroke();
    }
    for (const [y, v, g] of [
      [330, 11, 0],
      [560, -9, 150],
      [770, 10, 260],
    ])
      if (voit(y, 40))
        for (let i = 0; i < 2; i++) {
          const x = L - 40 + ((((t * v + i * 34 + g) % (W + 80)) + W + 80) % (W + 80)),
            e = Math.sin(t * 0.8 + i) * 4;
          poisson(c, x, y + e, 0.5, "#ffc98a", v < 0 ? PI : 0, t + i);
          c.save();
          c.globalAlpha *= 0.4;
          c.translate(x, y + 24 - e);
          c.scale(1, -1);
          poisson(c, 0, 0, 0.5, "#ffe0c0", v < 0 ? PI : 0, t + i);
          c.restore();
        }
    herbes(c, V, ch, p, t, voit);
  },
  (c, V, p, t, voit, ch) => {
    const { L, R } = V,
      W = R - L;
    /* de petites lueurs dans le noir, et de l'encre qui monte des encriers */
    for (let i = 0; i < 16; i++) {
      const y = ((((rnd(i + 2) * 900 - t * (2 + rnd(i) * 3)) % 900) + 900) % 900) + 30;
      if (!voit(y, 16)) continue;
      lueur(
        c,
        L + W * rnd(i * 3 + 1) + Math.sin(t * 0.3 + i) * 16,
        y,
        1.8 + rnd(i + 5) * 1.6,
        i % 3 ? "#a8c8ff" : "#8fe6ff",
        0.4 + 0.5 * Math.max(0, Math.sin(t * 0.8 + i * 2)),
      );
    }
    if (voit(800, 140))
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.045 + i / 4) % 1;
        halo(c, R - 90 + Math.sin(k * 7 + i) * 14, 880 - k * 190, 16 + k * 44, "#05061f", 0.9 * Math.sin(k * PI));
      }
    herbes(c, V, ch, p, t, voit);
  },
  (c, V, p, t, voit, ch) => {
    const { L, R } = V,
      W = R - L;
    /* de petites lumières qui montent des ponts, et des poissons qui vont d'île en île */
    for (let i = 0; i < 14; i++) {
      const y = ((((rnd(i + 2) * 900 - t * (3 + rnd(i) * 3)) % 900) + 900) % 900) + 30;
      if (voit(y, 12))
        lueur(c, L + W * rnd(i * 3 + 1) + Math.sin(t * 0.3 + i) * 12, y, 1.7 + rnd(i + 5) * 1.4, "#ffe0a0", 0.4 + 0.5 * Math.max(0, Math.sin(t + i * 2)));
    }
    for (const [y, v, g] of [
      [180, 11, 0],
      [430, -12, 140],
      [690, 10, 280],
    ])
      if (voit(y, 40))
        for (let i = 0; i < 4; i++) {
          const x = L - 40 + ((((t * v + i * 26 + g) % (W + 80)) + W + 80) % (W + 80));
          poisson(c, x, y + Math.sin(t * 0.7 + i) * 8 + (i % 2) * 14, 0.5, ["#ffd37a", "#ff9fb4", "#8fe8d0", "#d8a0ff"][i], v < 0 ? PI : 0, t + i);
        }
    herbes(c, V, ch, p, t, voit);
  },
  (c, V, p, t, voit, ch) => {
    const { L, R } = V,
      W = R - L;
    /* la lumière vacille : des lucioles s'allument et s'éteignent */
    for (let i = 0; i < 18; i++) {
      const y = 70 + i * 48 + rnd(i) * 30;
      if (!voit(y, 14)) continue;
      const a = Math.max(0, Math.sin(t * (0.5 + rnd(i) * 0.5) + i * 2.3)) ** 2;
      if (a > 0.05) lueur(c, L + W * rnd(i * 5 + 2) + Math.sin(t * 0.4 + i) * 12, y, 2 + rnd(i + 1) * 1.6, "#fff0a0", a);
    }
    herbes(c, V, ch, p, t, voit);
  },
  (c, V, p, t, voit, ch) => {
    const { L, R } = V,
      W = R - L;
    /* une poussière d'argent qui descend dans les rayons */
    for (let i = 0; i < 16; i++) {
      const y = ((rnd(i + 2) * 900 + t * (3 + rnd(i) * 3)) % 900) + 30;
      if (voit(y, 12))
        lueur(
          c,
          L + W * rnd(i * 3 + 1) + Math.sin(t * 0.3 + i) * 14,
          y,
          1.6 + rnd(i + 5) * 1.3,
          "#eef3ff",
          0.35 + 0.5 * Math.max(0, Math.sin(t * 0.9 + i * 2)),
        );
    }
    herbes(c, V, ch, p, t, voit);
  },
];
/* deux algues sur chaque roche du bas */
function herbes(c, V, ch, p, t, voit) {
  if (!voit(880, 130)) return;
  const { L, R } = V,
    y = BASSES(V).map((r) => r[1] - r[3] * 0.72);
  algue(c, L + 8, y[0] + 12, 112, p.v, t, 1, 13);
  algue(c, L + 60, y[0] + 12, 58, clair(p.v, 0.12), t, 3, 9);
  algue(c, R - 8, y[1] + 12, 96, p.v, t, 5, 12);
}

/* ---------- les amis ----------
   La clé est le niveau (0 = le premier). l, h = la place qu'il lui faut ; f(c, t) le dessine, ses pieds en 0, 0.
   loin = il nage derrière le fil, au large ; trou = la roche où il vit, peinte avec le décor, vide avant qu'on le rencontre */
const maisonA = (r) => (c, x, y, col, s) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  rocher(c, 0, -26, r + 14, r * 0.86 + 12, mix(col, "#1b2358", 0.12), 5);
  ell(c, 0, -26, r, r * 0.8);
  c.fillStyle = "#0b0f38";
  c.fill();
  c.lineWidth = 2.4;
  c.strokeStyle = "rgba(255,214,226,.42)";
  c.stroke();
  c.restore();
};
const a1 = (c, x, y, s, fn) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  fn(c);
  c.restore();
};
const cousin = (c, x, s, col, t, d = 1) => filou(c, x, 0, s, { coq: "conque", col, t, dir: d });
const poulpeC = (c, t) => {
  /* il change de couleur, tout doucement */
  const C = ["#ffb0c4", "#ffd07a", "#8fe8b0", "#8fc8ff", "#c8a8ff"],
    u = (CALME ? 0 : t * 0.22) % 5,
    i = Math.floor(u),
    col = mix(C[i], C[(i + 1) % 5], Math.round(doux(cl((u - i - 0.6) / 0.4)) * 12) / 12);
  a1(c, 0, -25, 1.02, (c) => BETES.poulpe(c, 1, t, col));
};
/* la corniche d'un ami, vue de lui : ce qui y pousse sort de son tapis de mousse */
const rocheAmi = (m, p) => m && m.b && [m.b.r[0] - m.x, m.b.r[1] - m.y, m.b.r[2], m.b.r[3], m.b.col || p.r, m.b.r[4]];
const AMIS = {
  /* le jardin de corail */
  3: { l: 92, h: 46, f: (c, t) => (a1(c, -20, -12, 0.78, (c) => BETES.crabe(c, 1, t)), a1(c, 25, -20, 0.62, (c) => BETES.oursin(c, 1, t))) },
  5: { loin: 1, l: 128, h: 60, f: (c, t) => baleine(c, -10 + Math.sin(t * 0.12) * 3, 0, 0.36, t, 0, "#6fa8d8") },
  6: {
    loin: 1,
    l: 96,
    h: 50,
    f: (c, t) => {
      for (let i = 0; i < 6; i++)
        poisson(
          c,
          Math.cos(t * 0.5 + i * 1.05) * 30,
          Math.sin(t * 0.5 + i * 1.05) * 14,
          0.46,
          i % 2 ? "#ffd36b" : "#ffa05c",
          t * 0.5 + i * 1.05 + PI / 2,
          t + i,
        );
    },
  },
  7: { loin: 1, l: 96, h: 50, f: (c, t) => raie(c, Math.sin(t * 0.2) * 8, Math.sin(t * 0.5) * 5, 0.42, Math.cos(t * 0.2) * 0.08, t * 0.7, "#8f9fe8") },
  8: { l: 84, h: 62, trou: maisonA(30), f: (c, t) => a1(c, 0, -22, 0.8, (c) => BETES.poulpe(c, 1, t)) },
  /* la mer de courant */
  10: { l: 66, h: 80, racine: 1, f: (c, t, m) => planter(c, 0, 3, 7, "#ff9f7a", (c) => corail0(c, 0, 0, 74, "#ff9f7a", 11), { roche: rocheAmi(m, PALC[1]) }) },
  15: { l: 88, h: 44, f: (c, t) => (a1(c, -20, -17, 0.7, (c) => BETES.huitre(c, 1, t)), a1(c, 24, -20, 0.66, (c) => BETES.poulpe(c, 1, t + 2))) },
  16: { l: 60, h: 46, f: (c) => conque(c, 0, -17, 25, "#ffd0a8", 0.1, 1) },
  17: { l: 64, h: 34, f: (c, t) => a1(c, 0, -14, 0.95, (c) => BETES.crabe(c, 1, t)) },
  18: { loin: 1, l: 128, h: 60, f: (c, t) => baleine(c, -10 + Math.sin(t * 0.12 + 1) * 3, 0, 0.36, t, 0, "#5fb0b8") },
  /* la forêt de méduses */
  21: {
    loin: 1,
    l: 92,
    h: 48,
    f: (c, t) => {
      for (let i = 0; i < 5; i++)
        poisson(
          c,
          Math.cos(-t * 0.5 + i * 1.26) * 28,
          Math.sin(-t * 0.5 + i * 1.26) * 13,
          0.42,
          i % 2 ? "#ffd8f0" : "#9fd8ff",
          -t * 0.5 + i * 1.26 - PI / 2,
          t + i,
        );
    },
  },
  22: {
    loin: 1,
    l: 96,
    h: 50,
    f: (c, t) => raie(c, Math.sin(t * 0.2 + 2) * 8, Math.sin(t * 0.5) * 5, 0.42, Math.cos(t * 0.2 + 2) * 0.08, t * 0.7, "#b8a0ff"),
  },
  24: {
    l: 104,
    h: 40,
    f: (c, t) => [-34, 0, 34].forEach((x, i) => a1(c, x, i === 1 ? -21 : -16, i === 1 ? 0.76 : 0.6, (c) => BETES.poulpe(c, 1, t + i * 2))),
  },
  26: { l: 52, h: 60, f: (c, t) => a1(c, 0, -34 + Math.sin(t * 0.9) * 3, 0.95, (c) => BETES.meduse(c, 1, t)) },
  /* les grottes de glace */
  33: { l: 108, h: 40, f: (c, t) => (cousin(c, -34, 0.34, "#ffb3c1", t), cousin(c, 6, 0.44, "#8fe0c8", t + 1), cousin(c, 42, 0.26, "#c3a8ff", t + 2)) },
  36: { l: 64, h: 52, f: poulpeC },
  37: { l: 72, h: 50, f: (c, t) => phoque(c, 0, -22, 0.25, t) },
  /* les dunes de sable blanc */
  40: { l: 96, h: 64, trou: maisonA(36), f: (c, t) => petiteMurene(c, t) },
  44: { loin: 1, l: 92, h: 44, f: (c, t) => baleine(c, -10 + Math.sin(t * 0.16) * 3, 0, 0.25, t * 1.4, 1, "#9fb4e6") },
  45: {
    l: 118,
    h: 42,
    f: (c, t) => (
      cousin(c, -42, 0.36, "#ffb3c1", t),
      cousin(c, -4, 0.46, "#c3a8ff", t + 1),
      cousin(c, 32, 0.28, "#ffe07a", t + 2),
      cousin(c, 54, 0.2, "#8fe0c8", t + 3)
    ),
  },
  46: { loin: 1, l: 128, h: 60, f: (c, t) => baleine(c, -10 + Math.sin(t * 0.12 + 2) * 3, Math.abs(Math.sin(t * 1.6)) * -2, 0.36, t, 1, "#6f94cc") },
  48: { l: 64, h: 52, f: poulpeC },
  /* la lagune des reflets */
  50: {
    loin: 1,
    l: 74,
    h: 56,
    f: (c, t) => {
      /* un poisson et son reflet */
      const x = Math.sin(t * 0.3) * 7,
        y = Math.sin(t * 0.9) * 3;
      poisson(c, x, -14 + y, 0.95, "#ffb35c", 0, t);
      c.lineCap = "round";
      c.lineWidth = 2;
      c.strokeStyle = "rgba(255,255,255,.6)";
      c.beginPath();
      c.moveTo(-26, 0);
      c.quadraticCurveTo(0, 3, 26, 0);
      c.stroke();
      c.save();
      c.globalAlpha *= 0.5;
      c.scale(1, -1);
      poisson(c, x, -14 + y, 0.95, "#ffd8a8", 0, t);
      c.restore();
    },
  },
  51: {
    loin: 1,
    l: 92,
    h: 58,
    f: (c, t) => {
      for (let i = 0; i < 7; i++) {
        const a = lerp(-2, 2, i / 6) + PI + Math.sin(t * 0.4) * 0.1;
        poisson(c, 8 + Math.cos(a) * 26, Math.sin(a) * 24, 0.4, ["#ffd86b", "#8fe3c8", "#ffa6cf"][i % 3], a + PI / 2, t + i);
      }
    },
  },
  54: {
    loin: 1,
    l: 100,
    h: 50,
    f: (c, t) => {
      const x = Math.sin(t * 0.2 + 1) * 8,
        y = Math.sin(t * 0.5) * 5;
      c.beginPath();
      c.moveTo(x - 20, y);
      c.bezierCurveTo(x - 34, y + 12, x - 40, y - 12, x - 56, y + 3);
      c.lineCap = "round";
      c.lineWidth = 3;
      c.strokeStyle = "#ff8f8a";
      c.stroke();
      raie(c, x, y, 0.42, Math.cos(t * 0.2 + 1) * 0.08, t * 0.7, "#7fc0d8");
    },
  },
  55: {
    l: 104,
    h: 40,
    f: (c, t) => [-34, 0, 34].forEach((x, i) => a1(c, x, i === 1 ? -21 : -16, i === 1 ? 0.76 : 0.6, (c) => BETES.poulpe(c, 1, t + i * 2, "#ffb98f"))),
  },
  57: { l: 96, h: 64, trou: maisonA(36), f: (c, t) => petiteMurene(c, t) },
  /* le golfe d'encre */
  60: {
    loin: 1,
    l: 84,
    h: 60,
    f: (c, t) => {
      /* il appelle, et l'eau répond */
      const x = Math.sin(t * 0.3) * 5;
      c.lineCap = "round";
      for (let i = 0; i < 2; i++) {
        const k = CALME ? 0.4 + i * 0.3 : (t * 0.35 + i * 0.5) % 1;
        c.beginPath();
        c.arc(x + 12, 0, 6 + k * 24, -0.8, 0.8);
        c.lineWidth = 2.2;
        c.strokeStyle = `rgba(160,242,255,${0.85 * (1 - k)})`;
        c.stroke();
      }
      poisson(c, x - 6, 0, 0.95, "#8fe6ff", 0, t);
    },
  },
  61: {
    l: 66,
    h: 80,
    racine: 1,
    f: (c, t, m) => (
      planter(c, 0, 3, 7, "#ff9fb0", (c) => corail0(c, 0, 0, 74, "#ff9fb0", 7), { roche: rocheAmi(m, PALC[6]) }),
      [-16, 2, 17].forEach((x, i) => lueur(c, x, -40 - 18 * (i % 2), 3.4, "#ffe9a6", 0.7 + 0.3 * Math.sin(t * 1.2 + i)))
    ),
  },
  62: {
    loin: 1,
    l: 84,
    h: 62,
    f: (c, t) => {
      meduse(c, -15, 4 + Math.sin(t * 0.6) * 6, 14, "#a9c4ff", t);
      meduse(c, 17, -4 - Math.sin(t * 0.6) * 6, 10, "#ffd98a", t + 2);
    },
  },
  63: { l: 74, h: 50, f: (c, t) => a1(c, 0, -20, 0.95, (c) => BETES.huitre(c, 1, t)) },
  64: {
    loin: 1,
    l: 90,
    h: 48,
    f: (c, t) => {
      for (let i = 0; i < 6; i++) {
        const a = t * 0.8 + i * 1.05;
        poisson(c, Math.cos(a) * 28, Math.sin(a) * 12, 0.42, i % 2 ? "#7f9bff" : "#dfe8ff", a + PI / 2, t + i);
      }
    },
  },
  66: { l: 72, h: 58, f: (c, t) => (nymphea0(c, 0, 3 + Math.sin(t * 0.8), 40, "#ffa8d2"), lueur(c, 0, -10, 5, "#ffe39a", 0.8 + 0.2 * Math.sin(t * 2))) },
  67: {
    loin: 1,
    l: 90,
    h: 62,
    f: (c, t) => {
      for (const [x, y, k, u] of [
        [-20, -2, 0.62, 0],
        [18, 8, 0.5, 2],
      ]) {
        const Y = y + Math.sin(t * 0.7 + u) * 5;
        halo(c, x, Y, 30 * k * 1.6, "#ffd98a", 0.8);
        a1(c, x + Math.sin(t * 0.4 + u) * 3, Y, k, (c) => lampion(c, 1));
      }
    },
  },
  68: {
    l: 96,
    h: 44,
    f: (c, t) => (a1(c, -23, -19, 0.7, (c) => BETES.poulpe(c, 1, t, "#a996ff")), a1(c, 24, -16, 0.58, (c) => BETES.poulpe(c, 1, t + 2, "#8fc8ff"))),
  },
  58: { loin: 1, l: 128, h: 60, f: (c, t) => baleine(c, -10 + Math.sin(t * 0.12 + 3) * 3, Math.abs(Math.sin(t * 1.6)) * -2, 0.36, t, 1, "#5f9cc8") },
  /* l'archipel de corail */
  70: { loin: 1, l: 118, h: 84, f: (c, t) => petiteTortue(c, t) },
  71: {
    loin: 1,
    l: 92,
    h: 66,
    f: (c, t) => {
      /* par petits bonds */
      for (const [x, y, r, col, u] of [
        [-22, 6, 14, "#c7a6ff", 0],
        [20, -6, 11, "#9ff0d0", 1.4],
      ]) {
        const k = CALME ? 0 : (t * 0.5 + u) % 2,
          s = k < 1 ? doux(k * 2.4) : 1 - doux((k - 1) * 2.4);
        meduse(c, x + s * 9, y - Math.sin(cl((k % 1) * 2.4) * PI) * 6, r, col, t + u);
      }
    },
  },
  72: {
    l: 84,
    h: 50,
    f: (c, t) => {
      halo(c, 0, -14, 46, "#ffdf9c", 0.6 + 0.08 * Math.sin(t * 2));
      coquille(c, -19, -9, 13, "#c9b0ee", -0.2);
      conque(c, 18, -11, 13, "#f7c6a8", 0.1, 1);
      etoileMer(c, 0, -20, 12, "#ffd08a", 0.2);
    },
  },
  73: {
    loin: 1,
    l: 90,
    h: 50,
    f: (c, t) => {
      /* un poisson et ses petits, comme sur l'image */
      const x = Math.sin(t * 0.3) * 6;
      poisson(c, x + 6, 0, 1.05, "#ffa05c", 0, t);
      for (let i = 0; i < 3; i++)
        poisson(c, x - 24 - i * 9, [-12, 12, 0][i] + Math.sin(t * 0.9 + i) * 3, 0.42, ["#ffd36b", "#ffb0d0", "#8cf0c0"][i], 0, t + i);
    },
  },
  76: {
    l: 92,
    h: 46,
    f: (c, t) => {
      for (const s of [-1, 1]) {
        const a = 0.55 + 0.45 * Math.sin(t * 1.3);
        halo(c, s * 22, -14, 34, s < 0 ? "#ffe0a0" : "#ff9f86", 0.7 * a);
        coquille(c, s * 22, -9, 16, s < 0 ? "#ffe0a0" : "#ff9f86", s * 0.1);
      }
      for (let i = 0; i < 5; i++) lueur(c, lerp(-14, 14, i / 4), -26 - Math.sin((i / 4) * PI) * 9, 1.7, "#fff0c0", 0.5 + 0.5 * Math.sin(t * 3 - i));
    },
  },
  77: { l: 96, h: 50, f: (c, t) => (a1(c, -21, -19, 0.84, (c) => BETES.huitre(c, 1, t)), a1(c, 25, -15, 0.62, (c) => BETES.huitre(c, 1, t + 2))) },
  78: {
    l: 96,
    h: 56,
    f: (c, t) => {
      nymphea0(c, -22, 3 + Math.sin(t * 0.8), 27, "#a9acf6");
      nymphea0(c, 23, 3 + Math.sin(t * 0.8 + 1), 23, "#ffa8d2");
      for (let i = 0; i < 4; i++) lueur(c, lerp(-20, 22, i / 3), -14 - Math.sin((i / 3) * PI) * 12 + Math.sin(t + i) * 2, 2, "#ffe39a", 0.8);
    },
  },
  /* la plaine des algues dansantes */
  80: {
    l: 78,
    h: 82,
    f: (c, t) => {
      /* des cannes liées, et l'eau qui a enfin monté */
      for (const [x, h, k] of [
        [-20, 62, 0],
        [2, 78, 1],
        [23, 50, 2],
      ]) {
        c.beginPath();
        c.roundRect(x - 7, -h, 14, h + 4, 5);
        P(c, k % 2 ? "#a9d06a" : "#93bd58", -h, 0, { b: [x - 7, -h, 14, h] });
        c.beginPath();
        c.roundRect(x - 10, -h - 3, 20, 8, 4);
        P(c, "#ffe39a", -h - 3, -h + 5);
        lueur(c, x, -h - 13 + Math.sin(t * 1.2 + k * 2) * 2.5, 2.6, "#ffe9a0", 0.9);
      }
    },
  },
  81: {
    loin: 1,
    l: 120,
    h: 78,
    f: (c, t) => (
      baleine(c, 6, 8, 0.36, t, 1),
      [0, 1, 2].forEach((i) => bulle(c, -6 + Math.sin(t + i * 2) * 5, -24 - ((t * 9 + i * 9) % 27), 3 + i, 0.8))
    ),
  },
  82: {
    l: 92,
    h: 58,
    f: (c, t) => {
      const e = Math.sin(t * 1.1) * 1.5;
      c.lineCap = "round";
      c.lineWidth = 5;
      c.strokeStyle = teinter("#4f8f50");
      c.beginPath();
      c.moveTo(12, 6);
      c.quadraticCurveTo(16, -4, 3, -12 + e);
      c.stroke();
      ell(c, 0, -13 + e, 43, 7.5, 0.03);
      P(c, "#86c95e", -20, -4, { b: [-43, -20, 86, 16] });
      a1(c, -4, -16 + e, 1, (c) => cousin(c, 0, 0.5, "#8fe0c8", t));
    },
  },
  83: {
    loin: 1,
    l: 78,
    h: 92,
    f: (c, t) => {
      const a = 0.72 + 0.28 * Math.max(0, Math.sin(t * 0.7));
      halo(c, 0, -12, 74, "#ffe9a0", 0.6 * a);
      meduse(c, 0, -10 + Math.sin(t * 0.8) * 3, 23, "#ffd98a", t * 0.6);
      halo(c, 0, -18, 26, "#fffbe0", 0.8 * a);
      mineF(c, 0, -15 + Math.sin(t * 0.8) * 3, 6.6, 2.9, 0, 2.9, 6.6);
    },
  },
  84: {
    loin: 1,
    l: 86,
    h: 96,
    f: (c, t) => {
      /* trois bulles emportent l'ancre */
      const y = Math.sin(t * 0.7) * 5;
      c.lineWidth = 1.8;
      c.strokeStyle = "rgba(255,246,214,.75)";
      c.beginPath();
      for (const s of [-1, 0, 1]) {
        c.moveTo(s * 21, -24 + y + (s ? 0 : -8));
        c.quadraticCurveTo(s * 13, -6 + y, 0, 6 + y);
      }
      c.stroke();
      a1(c, 0, 43 + y, 0.38, (c) => ancreF(c, 0));
      for (const [x, y1, r] of [
        [-21, -30, 12],
        [0, -38, 14],
        [21, -30, 11],
      ]) {
        halo(c, x, y1 + y, r * 1.5, "#fff2b8", 0.6);
        bulle(c, x, y1 + y, r, 1);
      }
    },
  },
  85: {
    loin: 1,
    l: 104,
    h: 76,
    f: (c, t) =>
      ["#7f9be0", "#e08fb0", "#5fb0b8"].forEach((dos, i) => {
        const a = t * 0.5 + (i * TAU) / 3;
        c.save();
        c.translate(Math.cos(a) * 32, Math.sin(a) * 20);
        c.scale(0.34 * (Math.sin(a) > 0 ? -1 : 1), 0.34);
        tortueProfil(c, { v: 1, n: 1, l: 0.6, dos, i }, t);
        c.restore();
      }),
  },
  86: {
    l: 88,
    h: 56,
    f: (c, t) => {
      halo(c, 0, -18, 50, "#ffdf9c", 0.6 + 0.08 * Math.sin(t * 2));
      conque(c, -20, -10, 14, "#ffb0a0", -0.1, 1);
      coquille(c, 19, -9, 13, "#8fd6c6", 0.2);
      etoileMer(c, -1, -14, 13, "#ffd08a", 0.4);
      lueur(c, 0, -38 + Math.sin(t * 1.4) * 2, 4, "#ffe39a", 1);
    },
  },
  88: {
    loin: 1,
    l: 122,
    h: 92,
    f: (c, t) => {
      halo(c, 0, 0, 66, "#ffe9b0", 0.45);
      c.translate(0, 12 + Math.sin(t * 0.6) * 4);
      c.scale(-0.72, 0.72);
      c.rotate(-0.06);
      tortueProfil(c, { v: 1, n: 1, l: 0, dos: "#4c6fb0", vieux: 1 }, t * 0.55);
    },
  },
};
/* le chapitre 10 : ceux que le bruit effrayait, et qui sont sortis de leurs cachettes */
Object.assign(AMIS, {
  90: {
    l: 74,
    h: 84,
    f: (c, t) => {
      /* les aiguilles de verre, où l'on se voyait passer */
      halo(c, 0, -34, 52, "#dfe9ff", 0.5);
      cristal(c, -17, 2, 50, 9, "#a9bdf6");
      cristal(c, 20, 2, 42, 8, "#b9c9fa");
      cristal(c, 2, 4, 76, 12, "#cddaff");
      const u = (CALME ? 0.3 : t * 0.16) % 1;
      if (u < 0.5) lueur(c, -3, -70 + u * 130, 2.6, "#ffffff", Math.sin(u * TAU));
    },
  },
  91: {
    l: 76,
    h: 50,
    f: (c, t) => (halo(c, 0, -20, 44, "#ffe9f4", 0.55), a1(c, 0, -20, 1, (c) => BETES.huitre(c, 1, t))),
  },
  92: { l: 64, h: 52, f: poulpeC },
  93: {
    loin: 1,
    l: 90,
    h: 66,
    f: (c, t) => {
      for (const [x, y, k, u] of [
        [-24, 6, 0.5, 0],
        [22, 10, 0.46, 2],
        [0, -12, 0.62, 4],
      ]) {
        const Y = y + Math.sin(t * 0.7 + u) * 4;
        halo(c, x, Y, 48 * k, "#ffd98a", 0.8);
        a1(c, x, Y, k, (c) => lampion(c, 1));
      }
    },
  },
  94: {
    l: 76,
    h: 50,
    f: (c, t) => {
      halo(c, 0, -14, 58, "#e6ecff", 0.7 + 0.1 * Math.sin(t * 1.1));
      nymphea0(c, 0, 3, 40, "#e9edff");
      lueur(c, 0, -13, 6, "#fff8dc", 0.85 + 0.15 * Math.sin(t * 1.7));
    },
  },
  95: {
    loin: 1,
    l: 128,
    h: 64,
    f: (c, t) => {
      /* maintenant que tout est calme, on l'entend chanter */
      const x = -8 + Math.sin(t * 0.12 + 2) * 3;
      for (let i = 0; i < 2; i++) {
        const u = (CALME ? 0.4 : t * 0.22 + i / 2) % 1;
        c.beginPath();
        c.arc(x + 34, -4, 14 + u * 34, -0.6, 0.6);
        c.lineWidth = 2.4;
        c.strokeStyle = `rgba(226,236,255,${0.55 * Math.sin(u * PI)})`;
        c.stroke();
      }
      baleine(c, x, 0, 0.32, t, 1, "#8a96e0");
    },
  },
  96: {
    l: 108,
    h: 48,
    f: (c, t) => (
      a1(c, -34, -16, 0.7, (c) => BETES.poulpe(c, 1, t, "#a996ff")),
      cousin(c, 4, 0.42, "#ffc48a", t),
      a1(c, 38, -12, 0.62, (c) => BETES.crabe(c, 1, t + 1))
    ),
  },
  97: {
    l: 78,
    h: 80,
    f: (c, t) => {
      /* la porte de lune, ouverte pour de bon */
      const r = 0.52 * Math.sin(t * 0.12);
      halo(c, 0, -34, 66, "#eef2ff", 0.6);
      c.save();
      c.translate(0, -33);
      c.rotate(CALME ? 0 : r);
      c.scale(0.33, 0.33);
      peau(c, "lunePt", "#c9cdea", [-108, -108, 216, 216], luneF);
      c.restore();
      for (const s of [-1, 1]) lueur(c, s * 38, -33 + Math.sin(t * 1.1 + s) * 3, 4, s < 0 ? "#ffd98a" : "#bfe0ff", 0.95);
    },
  },
  98: {
    l: 72,
    h: 46,
    f: (c, t) => {
      /* le creux où elle a cessé de trembler */
      halo(c, 0, -14, 50, "#ffe6a8", 0.65 + 0.1 * Math.sin(t * 1.3));
      conque(c, -14, -12, 17, "#e8d4ff", -0.1, 1);
      coquille(c, 18, -9, 12, "#ffe0a0", 0.2);
      lueur(c, 3, -30 + Math.sin(t * 1.2) * 2, 3.6, "#fff0b8", 0.95);
    },
  },
});
/* la grande tortue, au loin, endormie : son dos est toujours allumé */
function petiteTortue(c, t) {
  const T0 = CALME ? 0 : t;
  c.save();
  c.translate(Math.sin(T0 * 0.16) * 5, 4 + Math.sin(T0 * 0.5) * 3);
  c.scale(0.32, 0.32);
  halo(c, 0, -20, 190, "#ffe3a0", 0.5);
  for (const s of [-1, 1])
    for (const [x, y, a, k] of [
      [112, 52, -1.05, 0.62],
      [88, 74, -0.5 + Math.sin(T0 * 0.9) * 0.08, 0.84],
    ]) {
      c.save();
      c.translate(s * x, y);
      c.scale(s, 1);
      c.rotate(a);
      c.scale(k, k);
      peau(c, "pagaie", PEAU_TORTUE, [-32, -8, 58, 164], pagaie);
      c.restore();
    }
  corail(c, -34, -88, 44, "#ff9fb0", 3);
  corail(c, 20, -92, 34, "#ffc47a", 6);
  peau(c, "carapace", DOS_COL, [-136, -112, 272, 190], carapace);
  c.fillStyle = `rgba(255,226,150,${0.5 + 0.12 * Math.sin(T0 * 0.9)})`;
  for (const p of PLAQUES_TORTUE) {
    traceTortue(c, p.L);
    c.fill();
  }
  c.translate(0, 86);
  peau(c, "tetetortue", PEAU_TORTUE, [-51, -38, 102, 80], teteTortue);
  c.lineCap = "round";
  c.lineWidth = 4;
  c.strokeStyle = "#1c1c4d";
  c.beginPath();
  for (const s of [-1, 1]) {
    c.moveTo(s * 25 + 10, 3);
    c.arc(s * 25, 0, 10.5, 0.3, PI - 0.3);
  }
  c.moveTo(-12, 25);
  c.quadraticCurveTo(0, 33, 12, 25);
  c.stroke();
  c.restore();
}
/* la murène, chez elle : elle dort, la tête dehors */
function petiteMurene(c, t) {
  const b = Math.sin(t * 1.2);
  c.save();
  c.translate(0, -26);
  c.save();
  c.beginPath();
  c.ellipse(0, 0, 35, 28, 0, 0, TAU);
  c.rect(-60, -40, 56, 80);
  c.clip();
  c.scale(0.44, 0.44);
  c.translate(12, b * 2);
  peau(c, "petitemurene", "#a6cf6a", [-70, -62, 180, 114], (c) => {
    c.beginPath();
    c.moveTo(110, -46);
    c.bezierCurveTo(70, -56, 0, -61, -56, -22);
    c.bezierCurveTo(-78, -4, -66, 16, -40, 20);
    c.bezierCurveTo(10, 40, 70, 50, 110, 46);
    c.closePath();
    murenePeau(c, "#a6cf6a", [-66, -62, 176, 114]);
  });
  const g = c.createLinearGradient(20, 0, 84, 0);
  g.addColorStop(0, "rgba(11,15,56,0)");
  g.addColorStop(1, "rgba(11,15,56,.95)");
  c.fillStyle = g;
  c.fillRect(20, -90, 120, 190);
  c.lineCap = "round";
  c.lineWidth = 5;
  c.strokeStyle = "#23405a";
  c.beginPath();
  c.moveTo(-62, 6);
  c.quadraticCurveTo(-32, 15, 8, 8);
  c.stroke();
  c.beginPath();
  c.arc(-14, -25, 13, 0.35, PI - 0.35);
  c.stroke();
  c.restore();
  c.restore();
}
