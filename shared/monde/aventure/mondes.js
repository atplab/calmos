/* Aventure, les mondes emboîtés (Toujours plus petit, Toujours plus grand) : leurs peintures, et comment ils grandissent sans ralentir.
   Un monde riche ne peut pas se repeindre à chaque image. Chacun est peint une seule fois en entier, puis, quand on s'en approche, une
   seconde fois de plus près, seulement ce qui se voit. La vue suivante se peint d'avance, un coup de pinceau par image, pendant que la
   vue actuelle grandit : rien n'attend jamais. Il ne reste en mémoire que les mondes entiers, et deux vues de près. */
const VUES9 = 4; /* vues de près, d'un monde au suivant */
class Emboites {
  constructor(V, W, KS, sens) {
    Object.assign(this, { V, W, KS, sens, n: W.length - 1, X: 200, Y: V.H * 0.45, I: new Map(), S: KS ** (-1 / VUES9), R: Math.min(V.k, 2) });
    /* les mondes entiers d'abord, en commençant par celui qu'on verra le premier */
    const L = W.map((_, j) => j).filter((j) => Array.isArray(W[j].d));
    for (const j of sens > 0 ? L : L.reverse()) this.demande(j, 0);
  }
  /* où est le milieu de l'écran dans le monde j, et de combien il est grossi, quand on est à la profondeur z */
  vue(j, z) {
    const { W, KS } = this;
    let i = cl(Math.floor(z), 0, this.n - 1),
      q = KS ** (z - i),
      x = (W[i].e[0] * (1 - q)) / (1 - KS),
      y = (W[i].e[1] * (1 - q)) / (1 - KS),
      s = 1 / q;
    for (; i > j; i--) ((x = W[i - 1].e[0] + KS * x), (y = W[i - 1].e[1] + KS * y), (s /= KS));
    for (; i < j; i++) ((x = (x - W[i].e[0]) / KS), (y = (y - W[i].e[1]) / KS), (s *= KS));
    return { x, y, s };
  }
  /* la vue v du monde j (0 : en entier) */
  demande(j, v) {
    const k = j * 9 + v;
    let e = this.I.get(k);
    if (e) return e;
    const { V, S, R } = this,
      M = 206 + (this.W[j].tourne ? 14 : 0),
      r = v ? R * S ** v : R;
    let a = -M,
      b = -M,
      a1 = M,
      b1 = M;
    if (v) {
      const u = this.vue(j, j + (v - 1) / VUES9),
        w = this.vue(j, Math.min(this.n, j + v / VUES9)),
        m = this.W[j].tourne ? 22 : 3;
      a = cl(Math.min(u.x + (V.L - this.X - m) / u.s, w.x + (V.L - this.X - m) / w.s), -M, M);
      a1 = cl(Math.max(u.x + (V.R - this.X + m) / u.s, w.x + (V.R - this.X + m) / w.s), -M, M);
      b = cl(Math.min(u.y - (this.Y + m) / u.s, w.y - (this.Y + m) / w.s), -M, M);
      b1 = cl(Math.max(u.y + (V.H - this.Y + m) / u.s, w.y + (V.H - this.Y + m) / w.s), -M, M);
    }
    e = { j, v, x: a, y: b, w: a1 - a, h: b1 - b, r, i: 0 };
    this.I.set(k, e);
    return e;
  }
  /* un coup de pinceau de plus sur la vue e */
  peins(e) {
    const L = this.W[e.j].d;
    if (!e.im) e.im = toile(Math.ceil(e.w * e.r), Math.ceil(e.h * e.r));
    const c = e.im.getContext("2d"),
      K0 = K,
      D0 = DEC;
    c.save();
    c.setTransform(e.im.width / e.w, 0, 0, e.im.height / e.h, 0, 0);
    c.translate(-e.x, -e.y);
    K = e.r;
    DEC = 0;
    if (e.i < L.length) L[e.i](c);
    else {
      /* son rond, et sa bague de nacre */
      c.globalCompositeOperation = "destination-in";
      rond(c, 0, 0, 200);
      c.fill();
      c.globalCompositeOperation = "source-over";
      bordNacre(c);
    }
    K = K0;
    DEC = D0;
    c.restore();
    if (++e.i <= L.length) return;
    e.ok = 1;
    if (e.v) return;
    /* de loin, des images de plus en plus petites : une grande image très réduite scintille */
    e.P = [e.im];
    for (let k = 0; k < 4; k++) {
      const p = e.P[k],
        o = toile(p.width / 2, p.height / 2);
      o.getContext("2d").drawImage(p, 0, 0, o.width, o.height);
      e.P.push(o);
    }
  }
  /* n coups de pinceau de plus ; vrai quand tout ce qui est demandé est peint */
  avance(n = 1) {
    for (const e of this.I.values())
      if (!e.ok) {
        while (n-- > 0 && !e.ok) this.peins(e);
        return false;
      }
    return true;
  }
  /* on est à la profondeur z : ce qu'il faut maintenant, et juste après */
  suit(z) {
    const i = cl(Math.floor(z), 0, this.n - 1),
      v = cl(Math.ceil((z - i) * VUES9 - 1e-6), 1, VUES9),
      G = new Set(),
      veut = (j, v) => {
        if (v > VUES9) ((v = 1), j++);
        if (v < 1) ((v = VUES9), j--);
        if (j > this.n || (j === this.n && v) || j < 0 || !Array.isArray(this.W[j].d)) return;
        G.add(j * 9 + v);
        this.demande(j, v);
      };
    veut(i, v);
    veut(i, v + this.sens);
    /* le monde d'où l'on vient dépasse encore autour */
    if (z - i < 0.4) veut(i - 1, VUES9);
    for (const [k, e] of this.I)
      if (e.v && !G.has(k)) {
        if (e.im) e.im.width = 0;
        this.I.delete(k);
      }
    this.avance(1);
  }
  /* le monde j, là où le pinceau est déjà placé */
  dessine(c, j, t) {
    const w = this.W[j];
    if (!Array.isArray(w.d)) return w.d(c, t);
    if (SOLIDE) return void c.fillRect(-210, -210, 420, 420);
    const m = c.getTransform(),
      s = Math.hypot(m.a, m.b) / K,
      B = this.I.get(j * 9),
      pose = (e, im = e.im) => c.drawImage(im, e.x, e.y, e.w, e.h);
    c.save();
    if (w.tourne) c.rotate(w.tourne(t));
    let e = null;
    if (s > 1.02) {
      const v = cl(Math.ceil(Math.log(s) / Math.log(this.S) - 0.02), 1, VUES9);
      for (const k of [v, v - 1, v + 1]) if (k && !e && this.I.get(j * 9 + k)?.ok) e = this.I.get(j * 9 + k);
      /* la vue de près ne va peut-être pas jusqu'aux bords : le monde entier est dessous */
      if (e) {
        const x0 = -m.e / m.a,
          y0 = -m.f / m.d,
          x1 = (c.canvas.width - m.e) / m.a,
          y1 = (c.canvas.height - m.f) / m.d;
        if (Math.max(x0, -204) < e.x - 0.5 || Math.max(y0, -204) < e.y - 0.5 || Math.min(x1, 204) > e.x + e.w + 0.5 || Math.min(y1, 204) > e.y + e.h + 0.5)
          if (B.ok) pose(B);
      }
    }
    if (e) pose(e);
    else if (B.ok) pose(B, B.P[cl(Math.floor(-Math.log2(Math.max(0.01, (s * K) / this.R)) + 0.3), 0, 4)]);
    else {
      /* pas encore peint : on le peint directement, une seule fois */
      c.save();
      rond(c, 0, 0, 200);
      c.clip();
      for (const f of w.d) f(c);
      c.restore();
      bordNacre(c);
    }
    c.restore();
    if (!w.v || s < 0.1) return;
    c.save();
    rond(c, 0, 0, 196);
    c.clip();
    w.v(c, t);
    c.restore();
  }
}

/* ---------- leurs pinceaux ---------- */
const bordNacre = (c) => {
  const cercle = (r) => () => rond(c, 0, 0, r);
  ombreD(c, cercle(193), 26, "#120a44", 0.34, 5);
  const g = c.createLinearGradient(-120, -200, 120, 200);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.3, "#ffe9f4");
  g.addColorStop(0.55, "#cfd8ff");
  g.addColorStop(0.8, "#b9a8ec");
  g.addColorStop(1, "#ffe2ea");
  rond(c, 0, 0, 200);
  c.lineWidth = 9;
  c.strokeStyle = g;
  c.stroke();
  rond(c, 0, 0, 198.4);
  c.lineWidth = 2;
  c.strokeStyle = "rgba(255,255,255,.75)";
  c.stroke();
};
/* un reflet de verre : doux sur ses deux bords */
const refletM = (c, x, w, a) => {
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.4, `rgba(255,255,255,${a})`);
  g.addColorStop(1, "rgba(255,255,255,0)");
  return g;
};
const rayonsM = (c, n, a, col = "255,250,226") => {
  for (let i = 0; i < n; i++) {
    const x = -230 + (460 * (i + rnd(i + 3))) / n,
      w = 14 + 30 * rnd(i + 8),
      g = c.createLinearGradient(0, -210, 0, 150);
    g.addColorStop(0, `rgba(${col},${a * (0.5 + 0.5 * rnd(i))})`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.beginPath();
    c.moveTo(x, -212);
    c.lineTo(x + w, -212);
    c.lineTo(x + w * 2.1 + 70, 190);
    c.lineTo(x + 60 - w * 0.4, 190);
    c.closePath();
    c.fillStyle = g;
    c.fill();
  }
};
const cielM = (c, a, b, m) => {
  const g = c.createLinearGradient(0, -200, 0, 200);
  g.addColorStop(0, a);
  if (m) g.addColorStop(0.5, m);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.fillRect(-210, -210, 420, 420);
};
/* du sable ou de la neige : des rides de lumière, et des grains */
const ridesM = (c, y0, n, col, omb) => {
  for (let i = 0; i < n; i++) {
    const y = y0 + i * (7 + i * 1.5),
      f = (d) => {
        c.beginPath();
        for (let x = -210; x <= 210; x += 10) c.lineTo(x, y + d + Math.sin(x * 0.05 + i * 1.9) * (2 + i * 0.5) + Math.sin(x * 0.017 + i) * 4);
      };
    f(0);
    c.lineWidth = 1.4 + i * 0.4;
    c.strokeStyle = omb;
    c.stroke();
    f(-1.6 - i * 0.3);
    c.lineWidth = 1 + i * 0.25;
    c.strokeStyle = col;
    c.stroke();
  }
};
const vagueM = (c, y0, amp, f, ph) => {
  c.beginPath();
  c.moveTo(-210, 210);
  for (let x = -210; x <= 210; x += 7) c.lineTo(x, y0 + Math.sin(x * f + ph) * amp);
  c.lineTo(210, 210);
  c.closePath();
};
/* ---------- Toujours plus petit ----------
   Du plus grand au plus petit, chacun dans un rond de rayon 200 ; e = où se trouve le suivant, KS fois plus petit.
   Une baleine, son œil, une coquille ouverte et sa perle, dans la perle une maison au fond de l'eau, par sa fenêtre la nuit, et dans le
   ciel, l'étoile */
const MONDES = [
  { e: [-70, -22], d: (c) => baleine(c, 26, 0, 1.28, 0, 1, "#5b86c9") },
  { e: [34, 30] },
  { e: [0, 8] },
  { e: [44, 62] },
  { e: [-26, -30] },
  { e: [0, 0] },
];
/* Chaque monde : d = ses coups de pinceau, l'un après l'autre, peints une seule fois ; v = ce qui y bouge, par-dessus */
/* l'œil : des fibres en profondeur, un anneau sombre au bord, l'eau qui s'y reflète */
MONDES[1].d = [
  (c) => {
    const g = c.createRadialGradient(-20, -30, 60, 0, 0, 215);
    g.addColorStop(0, "#58d6d2");
    g.addColorStop(0.42, "#2a93b4");
    g.addColorStop(0.8, "#1b4f8e");
    g.addColorStop(1, "#0d1f55");
    c.fillStyle = g;
    c.fillRect(-210, -210, 420, 420);
    c.lineCap = "round";
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 132; i++) {
        const a = ((i + rnd(i + k * 40)) / 132) * TAU,
          r0 = 88 + 26 * rnd(i + k * 9),
          r1 = 134 + 62 * rnd(i * 3 + k),
          b = (rnd(i + 7 + k) - 0.5) * 0.12;
        c.beginPath();
        c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        c.quadraticCurveTo(Math.cos(a + b) * (r0 + r1) * 0.5, Math.sin(a + b) * (r0 + r1) * 0.5, Math.cos(a) * r1, Math.sin(a) * r1);
        c.lineWidth = 1 + 2 * rnd(i + k);
        c.strokeStyle = ["rgba(10,40,100,.3)", "rgba(150,240,232,.34)", "rgba(255,255,255,.22)"][k];
        c.stroke();
      }
  },
  (c) => {
    for (const m of [0, 1]) {
      for (let i = 0; i < 44; i++) {
        if ((i % 3 ? 1 : 0) !== m) continue;
        const a = (i / 44) * TAU,
          r = 182 + (i % 3) * 9,
          q = c.createRadialGradient(0, 0, 92, 0, 0, r);
        q.addColorStop(0, m ? "rgba(168,246,238,.95)" : "rgba(255,232,176,1)");
        q.addColorStop(0.6, m ? "rgba(96,204,214,.8)" : "rgba(255,196,110,.9)");
        q.addColorStop(1, m ? "rgba(70,150,200,0)" : "rgba(255,150,90,0)");
        c.beginPath();
        c.moveTo(Math.cos(a) * 92, Math.sin(a) * 92);
        c.quadraticCurveTo(Math.cos(a + 0.05) * 140, Math.sin(a + 0.05) * 140, Math.cos(a) * r, Math.sin(a) * r);
        c.lineWidth = m ? 7 : 5;
        c.strokeStyle = q;
        c.stroke();
      }
    }
  },
  (c) => {
    ombreD(c, () => rond(c, 0, 0, 200), 60, "#070f3c", 0.7, 6);
    ombreD(c, () => rond(c, 0, 0, 97), 26, "#04081f", 0.7, 13);
    rond(c, 0, 0, 96);
    const p = c.createRadialGradient(20, 26, 4, 0, 0, 98);
    p.addColorStop(0, "#1a2466");
    p.addColorStop(0.6, "#0a1036");
    p.addColorStop(1, "#040718");
    c.fillStyle = p;
    c.fill();
    c.save();
    c.clip();
    /* la surface de la mer, dans son regard */
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(-6 + i * 3, 58 - i * 12, 92 - i * 9, PI * 1.12, PI * 1.72);
      c.lineWidth = 5 - i;
      c.strokeStyle = `rgba(130,190,255,${0.16 - i * 0.03})`;
      c.stroke();
    }
    c.restore();
    for (const [x, y, a, b, r, o] of [
      [-40, -44, 24, 15, -0.7, 0.92],
      [48, 52, 9, 5, -0.7, 0.4],
    ]) {
      halo(c, x, y, a * 1.9, "#dff4ff", 0.5 * o);
      ell(c, x, y, a, b, r);
      c.fillStyle = `rgba(255,255,255,${o})`;
      c.fill();
    }
  },
];
/* autour du coquillage : l'eau, ses rayons, un peu de sable */
MONDES[2].d = [
  (c) => {
    cielM(c, "#3f8fc0", "#0c2450", "#225a93");
    rayonsM(c, 7, 0.3, "200,240,255");
  },
  (c) => {
    vagueM(c, 128, 8, 0.02, 1);
    plan(c, "#3a5a9c", [-210, 118, 420, 92], { a: 0.6, f: (c) => ridesM(c, 138, 4, "rgba(170,205,255,.35)", "rgba(10,20,80,.3)") });
    for (let i = 0; i < 9; i++) bulle(c, (rnd(i) - 0.5) * 360, (rnd(i + 4) - 0.6) * 340, 3 + 6 * rnd(i + 2), 0.7);
  },
];
MONDES[2].v = (c, t) => {
  c.save();
  c.translate(0, -6);
  bivalve(c, { R: 118, th: 1.3, t, col: "#e2b6ee", bas: "#c79ad8", int: "#ffd0e2" });
  c.restore();
  algue(c, -150, 210, 170, "#3fae8a", t, 1, 15);
  algue(c, 152, 210, 140, "#3fae8a", t, 4, 14);
};
/* la maison : même mur, même toit, même sable, mais en matière */
MONDES[3].d = [
  (c) => {
    cielM(c, "#ffe2cf", "#a884d2", "#e0a8cc");
    rayonsM(c, 6, 0.5);
    for (const [y, a, k] of [
      [66, 0.22, 2],
      [80, 0.32, 5],
    ]) {
      vagueM(c, y, 13, 0.016, k);
      const g = c.createLinearGradient(0, y - 14, 0, y + 50);
      g.addColorStop(0, `rgba(146,100,190,${a})`);
      g.addColorStop(1, "rgba(146,100,190,0)");
      c.fillStyle = g;
      c.fill();
    }
  },
  (c) => {
    vagueM(c, 92, 6, 0.021, 3);
    plan(c, "#f3dcae", [-210, 84, 420, 126], {
      lx: 0.5,
      ly: 0,
      om: 0.4,
      omb: "#a06a9a",
      a: 0.3,
      z: 0.34,
      f(c) {
        ridesM(c, 101, 7, "rgba(255,250,226,.7)", "rgba(150,96,120,.2)");
        /* l'ombre de la maison */
        c.save();
        c.translate(30, 106);
        c.scale(1, 0.16);
        halo(c, 0, 0, 86, "#6a4488", 0.75);
        c.restore();
      },
      f2(c) {
        for (let i = 0; i < 16; i++) {
          const x = -190 + 380 * rnd(i + 60),
            y = 112 + 84 * rnd(i + 80);
          ell(c, x, y, 1.5 + 2.4 * rnd(i), 1 + 1.5 * rnd(i), 0.3);
          c.fillStyle = ["rgba(255,255,255,.75)", "rgba(230,140,150,.6)", "rgba(150,110,170,.45)"][i % 3];
          c.fill();
        }
      },
    });
  },
  (c) => {
    corail(c, -86, 104, 110, "#ff8b7a", 4);
    gorgone(c, 134, 112, 74, "#b77fe0", 2);
  },
  (c) => {
    /* le mur, en petites pierres rondes */
    const mur = () => {
      c.beginPath();
      c.moveTo(4, 104);
      c.lineTo(8, 34);
      c.lineTo(44, 8);
      c.lineTo(80, 34);
      c.lineTo(84, 104);
      c.closePath();
    };
    mur();
    plan(c, "#86cbd8", [2, 8, 84, 98], {
      lx: 0.25,
      ly: 0.3,
      l: 0.1,
      om: 0.6,
      f(c) {
        for (let j = 0; j < 11; j++)
          for (let i = 0; i < 9; i++) {
            const w = 10.2,
              x = 0 + i * w + (j % 2) * 5 + (rnd(i + j * 9) - 0.5) * 1.6,
              y = 13 + j * 9 + (rnd(i * 3 + j) - 0.5) * 1.2,
              e = teinter(mix(mix("#86cbd8", "#b7e6e2", rnd(i * 5 + j)), "#7a9fd0", 0.5 * rnd(i + j * 4)));
            moellon(c, x - 4.6, y - 4, 9.2 + rnd(i + j), 8.1, e, teinter("#33408f"), i + j * 9);
          }
        /* quelques coussins de corail ont poussé entre les pierres */
        for (const [x, y, k] of [
          [15, 77, 0],
          [73, 86, 1],
          [22, 97, 3],
          [76, 53, 2],
        ])
          coussin(c, x, y, 1.05, teinter(COUSSINS[k]), "#33408f", (i) => rnd(i + x));
        /* l'ombre du toit, et le pied dans le sable */
        const o = c.createLinearGradient(0, 26, 0, 58);
        o.addColorStop(0, "rgba(40,30,110,.55)");
        o.addColorStop(1, "rgba(40,30,110,0)");
        c.fillStyle = o;
        c.fillRect(0, 26, 90, 34);
        const p = c.createLinearGradient(0, 88, 0, 105);
        p.addColorStop(0, "rgba(255,226,180,0)");
        p.addColorStop(1, "rgba(255,226,180,.6)");
        c.fillStyle = p;
        c.fillRect(0, 86, 90, 20);
      },
    });
  },
  (c) => {
    /* le toit : des tuiles en coquillages, rang par rang */
    const toit = () => {
      c.beginPath();
      c.moveTo(-6, 38);
      c.lineTo(44, -2);
      c.lineTo(94, 38);
      c.closePath();
    };
    c.save();
    c.translate(0, 2.4);
    ombreD(c, toit, 7, "#2a1660", 0.34, 9);
    c.restore();
    toit();
    plan(c, "#f58a78", [-6, -2, 100, 40], {
      lx: 0.4,
      ly: 0,
      l: 0.4,
      om: 0.5,
      omb: "#7a2a6a",
      z: 0.13,
      a: 0.7,
      f(c) {
        for (let j = 5; j >= 0; j--)
          for (let i = -1; i < 13; i++) {
            const w = 8.4,
              x = -6 + i * w + (j % 2) * w * 0.5,
              y = 0 + j * 7,
              e = teinter(mix("#ff9a84", ["#f2766e", "#ffb79a", "#e8708a"][(i * 5 + j * 3 + 9) % 3], 0.55 * rnd(i * 3 + j * 7 + 1)));
            c.beginPath();
            c.moveTo(x - w * 0.52, y - 2);
            c.lineTo(x + w * 0.52, y - 2);
            c.quadraticCurveTo(x + w * 0.56, y + 7.6, x, y + 8.8);
            c.quadraticCurveTo(x - w * 0.56, y + 7.6, x - w * 0.52, y - 2);
            c.closePath();
            const g = c.createLinearGradient(0, y - 1, 0, y + 9);
            g.addColorStop(0, mix(e, "#6a1f5c", 0.5));
            g.addColorStop(0.45, e);
            g.addColorStop(1, clair(e, 0.42));
            c.fillStyle = g;
            c.fill();
            c.lineWidth = 0.35;
            c.strokeStyle = "rgba(110,30,90,.35)";
            c.beginPath();
            for (const s of [-0.5, 0, 0.5]) {
              c.moveTo(x + s * w * 0.3, y);
              c.lineTo(x + s * w * 0.62, y + 7.4);
            }
            c.stroke();
          }
      },
    });
  },
];
MONDES[3].v = (c, t) => {
  for (let i = 0; i < 3; i++) poisson(c, -60 + i * 26, -90 + (i % 2) * 22, 1.1, "#ffb35c", 0, t + i);
};
/* la nuit : une brume d'étoiles, une vraie lune, des dunes éclairées par elle */
MONDES[4].d = [
  (c) => {
    cielM(c, "#3a4bb4", "#141a56", "#26338a");
    c.save();
    c.rotate(-0.5);
    for (let i = 0; i < 26; i++) halo(c, -230 + i * 19, -40 + (rnd(i) - 0.5) * 70, 40 + 40 * rnd(i + 2), i % 3 ? "#8fa0ff" : "#e0a8ff", 0.13);
    c.restore();
    grains(c, -210, -210, 420, 420, 1.1, 0.35);
    for (let i = 0; i < 90; i++) {
      const x = (rnd(i) - 0.5) * 390,
        y = (rnd(i + 5) - 0.5) * 390,
        r = i < 46 ? 1 + rnd(i + 2) * 2.4 : 0.8;
      if (r > 2.4) halo(c, x, y, r * 6, "#fff2c8", 0.5);
      rond(c, x, y, r);
      c.fillStyle = `rgba(255,250,225,${0.35 + 0.45 * rnd(i + 9)})`;
      c.fill();
    }
  },
  (c) => {
    halo(c, 92, 74, 120, "#cfe0ff", 0.75);
    peau(c, "lune9", "#e6ecff", [48, 30, 88, 88], (c) => {
      rond(c, 92, 74, 42);
      chair(c, "#e6ecff", [50, 32, 84, 84], {
        lx: 0.34,
        ly: 0.3,
        g: 0.5,
        f(c) {
          for (const [x, y, r] of [
            [78, 64, 8],
            [104, 88, 11],
            [108, 56, 5],
            [82, 94, 5],
            [118, 72, 4],
            [94, 46, 4],
          ]) {
            rond(c, x, y, r);
            c.fillStyle = "rgba(120,134,196,.4)";
            c.fill();
            c.beginPath();
            c.arc(x, y, r - 0.6, 0.2, 1.9);
            c.lineWidth = r * 0.2;
            c.strokeStyle = "rgba(255,255,255,.75)";
            c.stroke();
          }
        },
      });
    });
  },
  (c) => {
    for (let k = 0; k < 3; k++) {
      vagueM(c, 128 + k * 24, 9, 0.03, k * 2);
      plan(c, mix("#7a8ce0", "#1a1f66", k / 3), [-210, 118 + k * 24, 420, 92 - k * 24], {
        brut: 1,
        lx: 0.72,
        ly: 0,
        l: 0.34,
        R: 0.6,
        om: 0.5,
        omb: "#10134e",
        a: 0.6,
        f: (c) => ridesM(c, 138 + k * 24, 3, "rgba(200,214,255,.22)", "rgba(10,14,70,.25)"),
      });
    }
  },
];
/* quelques étoiles battent encore, loin des dunes et de la lune */
MONDES[4].v = (c, t) => {
  for (let i = 0; i < 16; i++) {
    const a = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
    halo(c, -180 + 360 * rnd(i + 21), -170 + 190 * rnd(i + 61), 7 + 6 * rnd(i), "#fff2c8", 0.75 * a);
  }
};
/* ---------- Toujours plus grand ----------
   L'inverse : on sort de l'étoile, puis de tout ce qui la contient, jusqu'au grand large. Un phoque, une boule de neige sur le nez ;
   dedans, un igloo sous la neige ; dans l'igloo, une lanterne posée sur un tapis ; dans sa lumière, un flocon qui ne fond pas ; au cœur
   du flocon, un palais de glace ; et dedans, l'étoile, énorme */
const DEHORS = [{ e: [-86, -57], d: (c, t) => phoque(c, 0, 40, 1.12, t) }, { e: [16, 92] }, { e: [2, 30] }, { e: [0, 0] }, { e: [0, 18] }, { e: [0, 0] }];
{
  const bosse = (c, y0, h, x0 = 0) => {
      c.beginPath();
      c.moveTo(-210, 210);
      c.lineTo(-210, y0 + 20);
      c.quadraticCurveTo(x0 - 60, y0 - h, x0 + 30, y0 - h * 0.6);
      c.quadraticCurveTo(140, y0, 210, y0 + 14);
      c.lineTo(210, 210);
      c.closePath();
    },
    neige = (c, t, n) => {
      for (let i = 0; i < n; i++) {
        const x = (rnd(i) - 0.5) * 380 + Math.sin(t * 0.7 + i) * 8,
          y = ((rnd(i + 5) * 400 + (CALME ? 0 : t * (14 + rnd(i + 2) * 16))) % 400) - 200,
          r = 2 + rnd(i + 3) * 3.4;
        halo(c, x, y, r * 2.2, "#ffffff", 0.9);
      }
    },
    scintille = (c, n, y0, y1) => {
      for (let i = 0; i < n; i++) {
        rond(c, (rnd(i + 11) - 0.5) * 410, lerp(y0, y1, rnd(i + 31)), 0.5 + 0.9 * rnd(i + 51));
        c.fillStyle = "rgba(255,255,255,.95)";
        c.fill();
      }
    },
    /* un bloc de glace : sa face claire en haut, bleue en bas */
    bloc = (c, x, y, w, h, i) =>
      moellon(c, x + 1.2, y + 1.2, w - 2.4, h - 2.4, mix("#dcebff", "#b9d2fb", 0.7 * rnd(i * 3.1)), "#7f9fe6", i, { l: 0.6, o: 0.72, p: 0.5 });
  /* l'igloo : de vrais blocs de neige, de la neige qui garde des creux et des éclats */
  DEHORS[1].d = [
    (c) => {
      cielM(c, "#a8ccf8", "#4a6cc4", "#6f9ae2");
      rayonsM(c, 5, 0.3, "255,255,255");
      bosse(c, 60, 34, -40);
      plan(c, "#c9dcf8", [-210, 20, 420, 190], { a: 0.3, om: 0.4 });
      bosse(c, 112, 20, 60);
      plan(c, "#f0f6ff", [-210, 90, 420, 120], {
        l: 0.6,
        om: 0.42,
        omb: "#7f8fe0",
        a: 0.25,
        ly: 0,
        f: (c) => ridesM(c, 126, 5, "rgba(255,255,255,.95)", "rgba(110,130,215,.15)"),
      });
    },
    (c) => {
      c.save();
      c.translate(4, 118);
      c.scale(1, 0.12);
      halo(c, 0, 0, 140, "#4a5cc0", 0.7);
      c.restore();
      c.beginPath();
      c.arc(4, 116, 104, PI, 0);
      c.closePath();
      plan(c, "#cfe0fb", [-100, 12, 208, 104], {
        lx: 0.3,
        ly: 0.05,
        l: 0.5,
        om: 0.55,
        omb: "#5a6ed0",
        f(c) {
          const Y = [116, 90, 62, 36, 10];
          for (let j = 0; j < 4; j++)
            for (let i = -4; i < 5; i++) {
              const w = 38 - j * 4;
              c.save();
              /* les rangs suivent la courbe du toit */
              const x = i * w + (j % 2) * w * 0.5 + 4;
              c.translate(0, Math.max(0, 9 - Math.abs(x - 4) * 0.09));
              bloc(c, x - w / 2, Y[j + 1] - 2, w, Y[j] - Y[j + 1], i + j * 11 + 50);
              c.restore();
            }
          const o = c.createRadialGradient(-30, 40, 20, 4, 116, 116);
          o.addColorStop(0, "rgba(255,255,255,.35)");
          o.addColorStop(0.6, "rgba(255,255,255,0)");
          o.addColorStop(1, "rgba(60,70,190,.5)");
          c.fillStyle = o;
          c.fillRect(-110, 0, 230, 120);
        },
      });
    },
    (c) => {
      /* l'entrée, allumée */
      ombreD(c, () => (c.beginPath(), c.arc(16, 116, 55, PI, 0)), 13, "#3a4ab0", 0.36, 12);
      c.beginPath();
      c.arc(16, 116, 54, PI, 0);
      c.closePath();
      plan(c, "#aac8f6", [-38, 62, 108, 54], {
        lx: 0.5,
        ly: 0.9,
        l: 0.5,
        om: 0.5,
        f(c) {
          for (let i = 0; i < 9; i++) {
            const a0 = -PI + (i * PI) / 9 + 0.018,
              a1 = -PI + ((i + 1) * PI) / 9 - 0.018,
              am = (a0 + a1) / 2,
              e = mix("#dcebff", "#b9d2fb", 0.7 * rnd(i * 3.1 + 4)),
              g = c.createLinearGradient(16 + Math.cos(am) * 54, 116 + Math.sin(am) * 54, 16 + Math.cos(am) * 33, 116 + Math.sin(am) * 33);
            g.addColorStop(0, clair(e, 0.55));
            g.addColorStop(0.4, e);
            g.addColorStop(1, mix(e, "#8fb0ea", 0.8));
            c.beginPath();
            c.arc(16, 116, 52.6, a0, a1);
            c.arc(16, 116, 34, a1, a0, true);
            c.closePath();
            c.lineJoin = "round";
            c.lineWidth = 2.4;
            c.strokeStyle = g;
            c.stroke();
            c.fillStyle = g;
            c.fill();
          }
          halo(c, 16, 104, 58, "#ffe2a0", 0.75);
        },
      });
      /* la neige remonte un peu contre le mur, et se perd dans le sol */
      c.beginPath();
      c.moveTo(-124, 132);
      c.lineTo(-124, 122);
      for (let i = 0; i <= 8; i++) c.quadraticCurveTo(-124 + i * 32 - 16, 108 + 5 * rnd(i + 5), -124 + i * 32, 116 + 3 * rnd(i));
      c.lineTo(132, 132);
      c.closePath();
      {
        const g = c.createLinearGradient(0, 106, 0, 131);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.45, "rgba(240,245,255,.9)");
        g.addColorStop(1, "rgba(232,240,255,0)");
        c.fillStyle = g;
        c.fill();
      }
      scintille(c, 60, 120, 205);
    },
  ];
  DEHORS[1].v = (c, t) => neige(c, t, 30);
  /* dans l'igloo : chaque brique de glace a sa lumière, le tapis est tissé, la lanterne est en cuivre et en verre */
  DEHORS[2].d = [
    (c) => {
      cielM(c, "#5470c8", "#26317c");
      for (let j = 0; j < 7; j++)
        for (let i = -4; i < 5; i++) {
          const y = -206 + j * 48,
            x = i * 88 + (j % 2) * 44 - 180 + 176,
            d = Math.hypot(x + 44 - 2, y + 24 - 30),
            k = cl(1 - d / 250);
          c.save();
          c.translate(0, -26 * (1 - (x / 210) ** 2) * 0.5);
          const e = mix(mix("#4a63bc", "#6f8ade", rnd(i * 7 + j * 3)), "#f7c98f", 0.42 * k * k);
          moellon(c, x + 2, y + 2, 84, 44, e, "#1c2470", i + j * 9 + 40, { l: 0.36, p: 0.2 });
          c.restore();
        }
      /* de petits coraux dans les joints, loin de la lanterne */
      for (const [x, y, k] of [
        [-118, -62, 0],
        [122, -14, 1],
        [-104, 82, 2],
        [96, -112, 3],
        [-56, -158, 1],
      ])
        coussin(c, x, y, 3.4, mix(COUSSINS[k], "#4a63bc", 0.22), "#1c2470", (i) => rnd(i + k * 7));
    },
    (c) => {
      bosse(c, 138, 10);
      plan(c, "#a9c4f2", [-210, 120, 420, 90], { a: 0.6, om: 0.5, f: (c) => ridesM(c, 146, 4, "rgba(255,255,255,.5)", "rgba(50,60,160,.25)") });
      ombreD(c, () => ell(c, 0, 152, 130, 27), 10, "#26206c", 0.4, 3);
      ell(c, 0, 148, 128, 26);
      plan(c, "#ff8f7a", [-128, 122, 256, 52], {
        lx: 0.5,
        ly: 0.2,
        om: 0.5,
        omb: "#7a2470",
        z: 0.2,
        a: 0.7,
        f(c) {
          for (const [r, col, w] of [
            [0.9, "#ffd9a0", 4],
            [0.72, "#c4508a", 5],
            [0.54, "#ffe7b8", 3],
            [0.36, "#e0607c", 4],
          ]) {
            ell(c, 0, 148, 128 * r, 26 * r);
            c.lineWidth = w;
            c.strokeStyle = al(col, 0.75);
            c.stroke();
          }
          c.lineWidth = 0.7;
          c.strokeStyle = "rgba(90,20,80,.22)";
          c.beginPath();
          for (let x = -126; x < 128; x += 4) (c.moveTo(x, 120), c.lineTo(x + 6, 176));
          c.stroke();
        },
      });
    },
    (c) => {
      halo(c, 2, 30, 200, "#ffd98a", 0.8);
      const cuivre = (x, y, w, h) =>
        peau(c, "cuivre" + y, "#9c74a8", [x, y, w, h], (c) => {
          c.beginPath();
          c.roundRect(x, y, w, h, 10);
          chair(c, "#9c74a8", [x, y, w, h], {
            lx: 0.3,
            ly: 0.2,
            l: 0.5,
            om: 0.6,
            g: 0.4,
            f(c) {
              c.beginPath();
              c.roundRect(x + 5, y + h * 0.18, w - 10, h * 0.16, 3);
              c.fillStyle = "rgba(255,240,225,.6)";
              c.fill();
              for (let i = 0; i < 5; i++) {
                rond(c, x + (w * (i + 0.5)) / 5, y + h * 0.68, 2.4);
                c.fillStyle = "rgba(255,214,150,.85)";
                c.fill();
              }
            },
          });
        });
      for (const [w, col] of [
        [10, "#5a3f78"],
        [7, "#9c74a8"],
        [2.4, "rgba(255,226,240,.75)"],
      ]) {
        c.beginPath();
        c.arc(2, -62, 34 + (w < 3 ? 1.6 : 0), PI, 0);
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
      c.beginPath();
      c.roundRect(-44, -42, 92, 148, 18);
      plan(c, "#ffd27a", [-44, -42, 92, 148], {
        lx: 0.5,
        ly: 0.5,
        l: 0.72,
        R: 0.62,
        om: 0.5,
        omb: "#e0762e",
        z: 0.3,
        a: 0.12,
        f(c) {
          /* le verre : deux reflets et un bord plus épais */
          ombreD(c, () => (c.beginPath(), c.roundRect(-44, -42, 92, 148, 18)), 16, "#b0541e", 0.45, 4);
          c.beginPath();
          c.roundRect(-35, -30, 9, 116, 5);
          c.fillStyle = refletM(c, -35, 9, 0.6);
          c.fill();
          c.beginPath();
          c.roundRect(33, 2, 4, 84, 2);
          c.fillStyle = refletM(c, 33, 4, 0.4);
          c.fill();
        },
      });
      cuivre(-52, -66, 108, 26);
      cuivre(-58, 104, 120, 32);
    },
  ];
  /* sa flamme respire */
  DEHORS[2].v = (c, t) => halo(c, 2, 30, 120, "#ffe9b0", CALME ? 0.1 : 0.12 + 0.1 * Math.sin(t * 5));
  /* le flocon : de la glace taillée, pas un trait */
  DEHORS[3].d = [
    (c) => {
      const g = c.createRadialGradient(0, 0, 10, 0, 0, 260);
      g.addColorStop(0, "#fff0c4");
      g.addColorStop(0.45, "#ffd08a");
      g.addColorStop(1, "#f5885e");
      c.fillStyle = g;
      c.fillRect(-210, -210, 420, 420);
      for (let i = 0; i < 9; i++) halo(c, (rnd(i) - 0.5) * 360, (rnd(i + 4) - 0.5) * 360, 34 + rnd(i + 2) * 40, "#fff6d8", 0.6);
      grains(c, -210, -210, 420, 420, 0.8, 0.16);
      c.save();
      const tr = (d = 0) => {
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6 - PI / 2,
            x = Math.cos(a),
            y = Math.sin(a);
          c.moveTo(x * 30 + d, y * 30 + d);
          c.lineTo(x * 156 + d, y * 156 + d);
          for (const r of [82, 120])
            for (const s of [-1, 1]) {
              const b = a + s * 0.9,
                l = r === 82 ? 44 : 28;
              c.moveTo(x * r + d, y * r + d);
              c.lineTo(x * r + Math.cos(b) * l + d, y * r + Math.sin(b) * l + d);
            }
        }
      };
      c.lineCap = "round";
      c.save();
      c.translate(3, 5);
      ombreD(c, tr, 26, "#b03a4c", 0.4, 4);
      c.restore();
      for (const [w, col, d] of [
        [20, "#a8d4f8", 0],
        [17, "#dff2ff", -0.8],
        [10, "#8cc4f4", 0.9],
        [6.5, "#c9e8ff", 0.4],
        [1.8, "rgba(255,255,255,.95)", -2.4],
      ]) {
        tr(d);
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
      for (let i = 0; i < 40; i++) {
        const a = ((i % 6) * TAU) / 6 - PI / 2,
          r = 36 + 116 * rnd(i + 3);
        rond(c, Math.cos(a) * r + (rnd(i) - 0.5) * 12, Math.sin(a) * r + (rnd(i + 9) - 0.5) * 12, 0.8 + rnd(i + 5));
        c.fillStyle = "rgba(255,255,255,.95)";
        c.fill();
      }
      c.restore();
    },
  ];
  /* il tourne un tout petit peu, avec sa lumière */
  DEHORS[3].tourne = (t) => (CALME ? 0 : Math.sin(t * 0.5) * 0.06);
  /* le palais de glace : chaque prisme a sa face claire et sa face sombre, et la lumière de l'étoile passe dedans */
  DEHORS[4].d = [
    (c) => {
      const g0 = c.createRadialGradient(0, 18, 20, 0, 18, 235);
      g0.addColorStop(0, "#fff2cf");
      g0.addColorStop(0.22, "#bfe2ff");
      g0.addColorStop(0.6, "#6fa6ea");
      g0.addColorStop(1, "#3355b4");
      c.fillStyle = g0;
      c.fillRect(-210, -210, 420, 420);
    },
    ...[0, 4, 8].map((n) => (c) => {
      for (let i = n; i < n + 4; i++) {
        const a = (i * TAU) / 12 + 0.1,
          p = (d, r) => [Math.cos(a + d) * r, 18 + Math.sin(a + d) * r],
          /* la lumière du dehors vient d'en haut à gauche */
          lum = 0.5 + 0.5 * Math.cos(a + 2.2),
          base = i % 2 ? "#cfeaff" : "#82bdf2";
        for (const s of [-1, 1]) {
          facettes(c, [p(0, 34), p(s * 0.2, 150), p(0, 232)]);
          const k = s < 0 ? lum : 1 - lum,
            g = c.createRadialGradient(0, 18, 30, 0, 18, 232);
          g.addColorStop(0, mix(base, "#fff0c0", 0.75));
          g.addColorStop(0.35, mix(base, k > 0.5 ? "#ffffff" : "#5c95e0", Math.abs(k - 0.5) * 1.3));
          g.addColorStop(1, mix(base, "#2c4cae", 0.35 + 0.4 * (1 - k)));
          c.fillStyle = g;
          c.fill();
          c.save();
          c.clip();
          /* des reflets coincés dans la glace */
          for (let n = 0; n < 5; n++) {
            const r = 62 + 34 * n + 14 * rnd(i * 5 + n),
              u = 0.03 + 0.06 * rnd(i + n * 3),
              A = p(s * u, r),
              B = p(s * (u + 0.09), r + 13 + 10 * rnd(n + i)),
              D = p(s * u, r + 27);
            facettes(c, [A, B, D]);
            c.fillStyle = `rgba(255,255,255,${0.1 + 0.16 * rnd(i * 2 + n)})`;
            c.fill();
          }
          grains(c, -210, -210, 420, 420, 0.6, 0.28);
          c.restore();
        }
        c.beginPath();
        c.moveTo(...p(0, 34));
        c.lineTo(...p(0, 232));
        c.lineWidth = 1.6;
        c.strokeStyle = "rgba(255,255,255,.7)";
        c.stroke();
        ombreD(c, () => (c.beginPath(), c.moveTo(...p(0.2, 150)), c.lineTo(...p(0, 34))), 7, "#2646a4", 0.22, 3);
      }
    }),
    (c) => {
      halo(c, 0, 18, 110, "#ffe9b0", 0.7);
    },
  ];
  DEHORS[4].v = (c, t) => {
    for (let i = 0; i < 10; i++) halo(c, (rnd(i) - 0.5) * 340, (rnd(i + 3) - 0.5) * 340, 12 + 5 * Math.sin(t * 2 + i), "#ffffff", 0.9);
  };
  /* l'étoile : ses rayons fondent dans l'eau chaude */
  DEHORS[5].d = [
    (c) => {
      const g = c.createRadialGradient(0, 0, 20, 0, 0, 230);
      g.addColorStop(0, "#fff0c0");
      g.addColorStop(0.4, "#ffbd8c");
      g.addColorStop(0.75, "#d07fae");
      g.addColorStop(1, "#6a419c");
      c.fillStyle = g;
      c.fillRect(-210, -210, 420, 420);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU,
          l = 0.03 + 0.05 * rnd(i),
          r = c.createRadialGradient(0, 0, 60, 0, 0, 214);
        r.addColorStop(0, "rgba(255,246,206,.62)");
        r.addColorStop(1, "rgba(255,240,190,0)");
        c.beginPath();
        c.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
        c.lineTo(Math.cos(a - l) * 214, Math.sin(a - l) * 214);
        c.lineTo(Math.cos(a + l) * 214, Math.sin(a + l) * 214);
        c.closePath();
        c.fillStyle = r;
        c.fill();
      }
      grains(c, -210, -210, 420, 420, 0.9, 0.2);
      for (let i = 0; i < 14; i++) halo(c, (rnd(i) - 0.5) * 370, (rnd(i + 3) - 0.5) * 370, 5 + 9 * rnd(i + 6), "#fff6d8", 0.7);
    },
  ];
  DEHORS[5].v = (c, t) => etoile(c, 0, 0, 92, t, 1);
}
/* au bout de « Toujours plus petit », le même ciel, sans elle : elle arrive en vrai */
MONDES[5].d = DEHORS[5].d;
