/* Le verger, la suite : une scène nouvelle tous les dix niveaux. Même forme que ses sœurs de scenes.js.
   23 le jus, 24 les abeilles, 25 la pluie, 26 le vent d'automne, 27 la neige, 28 la greffe, 29 les lucioles, 30 la montgolfière, 31 le pique-nique.
   Une seule règle partout : une fusion, où qu'elle soit, avance le but ; ou bien on fabrique un fruit qu'on voit dessiné. Rien à toucher.
   Et trois coups de main, qui viennent aussi en visite dans d'autres scènes : les abeilles et le nuage font grandir un fruit, une fusion fait
   fondre le glaçon le plus proche. Ils n'agissent jamais pendant qu'on vise. */
const JUS = ["#ff4f62", "#ff6f86", "#a06be6", "#ffa234", "#ff8238", "#ff6a58", "#ffa988", "#ffd23e", "#b4dc6c", "#ff6673", "#ff9cc4"];
const GLACE_K = 3; /* ce que garde un glaçon */
/* un hexagone, pointe en haut */
const hexa = (c, x, y, r) => {
  c.beginPath();
  for (let i = 0; i < 6; i++) c.lineTo(x + Math.sin((i * TAU) / 6) * r, y - Math.cos((i * TAU) / 6) * r);
  c.closePath();
};
/* les fruits surprises de la greffe : ils n'existent pas ailleurs. Autour de (0, 0), rayon 10 */
const SURPRISES = [
  ["#ffd84a", "#ff9a3c", (c) => { for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 - PI / 2, r = i % 2 ? 6.6 : 11.4; c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } }],
  ["#ff6a86", "#d83a72", (c) => (c.moveTo(0, 10.5), c.bezierCurveTo(-16, 0, -11, -12, 0, -6), c.bezierCurveTo(11, -12, 16, 0, 0, 10.5))],
  ["#6cc6ff", "#4a78e0", (c) => (c.moveTo(0, -11), c.bezierCurveTo(6, -10, 4, -3, 9, 2), c.bezierCurveTo(13, 9, 5, 12, 0, 11), c.bezierCurveTo(-5, 12, -13, 9, -9, 2), c.bezierCurveTo(-4, -3, -6, -10, 0, -11))],
  ["#b48aff", "#7a4cd0", (c) => c.arc(0, 0, 10, 0, TAU)],
  ["#7fe0a0", "#2f9c74", (c) => { for (let i = 0; i <= 48; i++) { const a = (i * TAU) / 48, r = 9.4 + 1.5 * Math.cos(a * 6); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }],
  ["#ffa06a", "#ff6a9a", (c) => c.ellipse(0, 0, 11.4, 8.2, -0.5, 0, TAU)],
];
const surpriseF = (c, i, x, y, s = 1) => {
  const [a, b, f] = SURPRISES[i % SURPRISES.length];
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  trait(c, [0, -8, 0.6, -11, 2, -13.4], 1.5, "#7a5240");
  c.beginPath();
  f(c);
  c.closePath();
  const g = c.createRadialGradient(-3.4, -4, 1, 0, 0, 13);
  g.addColorStop(0, clair(a, 0.5));
  g.addColorStop(0.45, a);
  g.addColorStop(1, b);
  c.fillStyle = g;
  c.lineJoin = "round";
  c.lineWidth = 2;
  c.strokeStyle = g;
  c.stroke();
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = "rgba(255,255,255,.4)";
  if (i % 3 === 0) for (const [u, v] of [[-5, 5], [5, 6], [0, -6], [7, -1], [-7, -1]]) rond(c, u, v, 1.3), c.fill();
  else if (i % 3 === 1) for (const u of [-7, -1.5, 4, 9.5]) trait(c, [u - 3, -12, u + 1.5, 0, u - 3, 12], 1.5, "rgba(255,255,255,.36)");
  c.restore();
  feuilleF(c, 1, -10.6, 7, 2.6, -0.2, "#6cc060");
  for (const d of [-1, 1]) petitOeil(c, d * 3, 0.4, 1.3, 1);
  levre(c, "n", 0, 3, 1.6);
  c.restore();
};

function suiteDuVerger(X, L, { gain, ICI, montre, filante, trouve }) {
  const { c, etincelles, fV } = X,
    BUT = () => [123, MONDE.H - 36], /* où est posé ce qu'on remplit, ce qu'on bâtit : son pied */
    AMI = () => [181, MONDE.H - 57], /* la vedette, à côté */
    sur = (x, y) => x > 88 && x < 210 && y > MONDE.H - 104 && y < MONDE.H - 22,
    saute = () => Math.abs(Math.sin((X.E().saut || 0) * 7.85)) * 7,
    toit = (x) => {
      /* le dessus de la pile à cet endroit */
      let h = solIci(x);
      for (const b of CORPS) for (const q of b.B) if (Math.abs(q.x - x) < q.r) h = Math.min(h, q.y - Math.sqrt(q.r * q.r - (q.x - x) ** 2));
      return h;
    };
  /* la vedette, debout à côté de son affaire */
  const ami = (F, s = 1.08) => {
    const [x, y] = AMI(),
      d = F ? Math.abs(Math.sin(F * 4)) * 9 * cl(4.4 - F) : saute();
    X.ombre(x, MONDE.H - 38, 20);
    SAI.neige && halo(c, x, y - d, 40, "#7fa8e0", 0.6);
    X.unZeni(x, y - d, L.star === "abeille" ? s * 0.88 : s, F ? Math.sin(F * 4) * 0.1 * cl(4 - F) : 0, F ? 0.4 : 0);
  };
  /* un but qui se remplit : chaque fusion envoie sa part. o : mot = la première phrase ; vol = la durée du trajet ; ou = [x, y] où elle arrive ;
     recoit(l) à l'arrivée ; lent = la scène gagne elle-même (il reste quelque chose à montrer) */
  const jauge = (o) => ({
    neuve() {
      const E = X.E();
      E.jg = { n: 0, u: 0, V: [], coup: 0 };
      E.saut = 0;
      o.neuve && o.neuve.call(this, E);
    },
    ou: () => cl(X.E().jg.n / L.eveil),
    garde: () => X.E().jg.n,
    rends(v) {
      const E = X.E();
      E.jg.n = +v || 0;
      E.jg.u = this.ou();
      o.rends && o.rends.call(this, E);
      return E.jg.u;
    },
    fusion(k, x, y, n) {
      const E = X.E();
      if (!E.fini && E.jg.n < L.eveil) E.jg.V.push({ x, y, k, t: 0, n: gain(k, n), z: cl(0.8 + k * 0.09, 0.8, 1.5), i: E.nf });
    },
    avance(dt) {
      const E = X.E(),
        g = E.jg;
      E.saut = Math.max(0, E.saut - dt);
      g.coup = Math.max(0, g.coup - dt * 1.6);
      if (!E.fini && E.nf) X.unefois("lum", o.mot, 4.6);
      for (const l of g.V)
        if ((l.t += dt / (o.vol || 0.65)) >= 1 && !E.fini) {
          g.n = Math.min(L.eveil, g.n + l.n);
          g.coup = 1;
          fV.style.opacity = this.ou();
          Bruit.note(3 + Math.round(this.ou() * 8), 0.04);
          o.recoit && o.recoit.call(this, l, E);
          if (g.n >= L.eveil && !o.lent) X.gagne();
        }
      g.V = g.V.filter((l) => l.t < 1);
      g.u = vers(g.u, this.ou(), 4, dt);
      o.avance && o.avance.call(this, dt, E);
    },
    cherche: (x, y) =>
      sur(x, y) && (() => {
        X.E().saut = 0.8;
        montre(...(o.cible ? o.cible(X.E()) : [BUT()[0], BUT()[1] - 30]), o.mot);
      }),
    zeni(F) {
      const [x, y] = AMI();
      return [x, y, 0, 0];
    },
    fond() {},
  });

  /* ---------- les coups de main ---------- */
  /* un petit fruit à faire grandir : le plus petit d'abord, jamais ce qui vient de tomber */
  const petit = (f = () => 1) => CORPS.filter((b) => b.k < 5 && !b.mort && b.fz === undefined && b.age > 1.2 && f(b)).sort((a, b) => a.k - b.k || a.y - b.y)[0];
  const abeilles = {
    neuve: (E) => (E.ab = { n: 0, veut: 0, v: null }),
    maison: () => (X.scene === 24 ? [BUT()[0], BUT()[1] - 26] : [30, BRANCHE.y + 26]),
    fusion(E) {
      if (X.scene !== 24 && ++E.ab.n % 8 === 0) E.ab.veut = 1; /* chez elles, elles ne s'occupent que du miel */
    },
    avance(dt, E) {
      const a = E.ab;
      if (a.veut && !a.v && !X.vise() && !E.fini && E.houle <= 0) {
        const b = petit();
        if (b) (a.veut = 0), (a.v = { b, t: 0, x: b.x, y: b.y }), X.unefois("abeilles", "Les abeilles font grandir un fruit !", 3.6), Bruit.note(6, 0.05);
      }
      const v = a.v;
      if (!v) return;
      const t0 = v.t;
      v.t += dt;
      if (!v.fait && !v.b.mort) (v.x = v.b.x), (v.y = v.b.y);
      if (t0 < 1.7 && v.t >= 1.7) {
        if (X.vise() && !v.b.mort) v.t = 1.69; /* elles attendent que le doigt se lève */
        else (v.fait = 1), X.grandit(v.b, 3);
      }
      if (v.t > 3) a.v = null;
    },
    /* une abeille au travail : m = sa maison, (x, y) = le fruit ; p de 0 à 1 à l'aller, de 1 à 0 au retour */
    peint(E) {
      const a = E.ab,
        [mx, my] = this.maison(),
        v = a.v;
      for (let i = 0; i < 3; i++) {
        const w = E.t * (1.1 + i * 0.17) + i * 2.1,
          hx = mx + Math.cos(w) * (22 + i * 5),
          hy = my - 6 + Math.sin(w * 1.3) * 12;
        let x = hx,
          y = hy,
          d = Math.cos(w * 1 + PI / 2) > 0 ? 1 : -1;
        if (v) {
          const p = v.t < 1.8 ? doux(cl((v.t - i * 0.12) / 1)) : 1 - doux(cl((v.t - 1.8 - i * 0.1) / 1)),
            q = E.t * 5 + i * 2.1,
            r = (v.b.R || 20) + 11;
          /* autour du fruit, jamais devant son visage */
          x = lerp(hx, v.x + Math.cos(q) * r, p);
          y = lerp(hy, v.y + Math.sin(q) * r, p) - Math.sin(p * PI) * 16;
          d = p > 0.95 ? (Math.sin(q) < 0 ? 1 : -1) : v.t < 1.8 ? (v.x > hx ? 1 : -1) : v.x > hx ? -1 : 1;
        }
        petiteAbeille(x, y, d, E.t + i);
      }
    },
  };
  const petiteAbeille = (x, y, d, t, s = 0.42) => {
    c.save();
    c.translate(x, y);
    c.scale(d, 1);
    vedette(c, "abeille", 0, 0, s, "n", 0, t);
    c.restore();
  };
  const nuage = {
    neuve: (E) => (E.nu = { x: 90, d: 1, n: 0, p: 0, veut: 0, t: 0, q: 0, G: [] }),
    fusion(E) {
      if (X.scene !== 25 && ++E.nu.n % 8 === 0) E.nu.veut = 1;
    },
    avance(dt, E) {
      const u = E.nu;
      u.p = vers(u.p, u.t ? 1 - u.t / 3 : X.scene === 25 ? (this.part ? this.part() : 0) : (u.n % 8) / 8, 2.4, dt);
      if (!u.t) {
        /* il se promène, tout doucement */
        u.x += u.d * 9 * dt;
        if (u.x > 292) u.d = -1;
        if (u.x < 68) u.d = 1;
        if (u.veut && !X.vise() && !E.fini) {
          u.veut--;
          u.t = 0.001;
          u.B = null;
          X.unefois("pluie", "Il pleut ! Les fruits mouillés grandissent.", 4);
          Bruit.note(2, 0.05);
        }
        return;
      }
      const t0 = u.t;
      u.t += dt;
      if (t0 < 1.7 && u.t >= 1.7) {
        if (X.vise()) u.t = 1.69;
        else {
          const B = CORPS.filter((b) => b.k < 5 && !b.mort && b.fz === undefined && b.age > 1.2 && Math.abs(b.x - u.x) < 56).sort((a, b) => a.y - b.y).slice(0, 2);
          (B.length ? B : [petit()]).forEach((b, i) => b && X.grandit(b, 2 + i));
        }
      }
      if (u.t > 3) (u.t = 0), X.finPluie && X.finPluie();
    },
    peint(E) {
      const u = E.nu,
        y = BRANCHE.y + 30 + Math.sin(E.t * 0.9) * 1.6,
        g = u.p;
      if (u.t) {
        /* la pluie : de fines gouttes, jusque sur les fruits */
        const a = cl(u.t * 3) * cl((3 - u.t) * 2);
        c.lineCap = "round";
        for (let i = 0; i < 26; i++) {
          const x = u.x - 40 + (i * 80) / 25,
            h = toit(cl(x, 15, 345)),
            q = (E.t * 1.5 + rnd(i * 3)) % 1,
            Y = lerp(y + 10, h, q);
          c.globalAlpha = 0.85 * a * cl((h - Y) / 10);
          c.strokeStyle = i % 2 ? "#d4f0ff" : "#9fd4f8";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(x, Y - 8);
          c.lineTo(x, Y);
          c.stroke();
          if (q > 0.9) {
            c.globalAlpha = a * (1 - q) * 6;
            c.lineWidth = 1.2;
            c.beginPath();
            c.ellipse(x, h, (q - 0.9) * 60, (q - 0.9) * 22, 0, 0, TAU);
            c.stroke();
          }
        }
        c.globalAlpha = 1;
      }
      c.save();
      c.translate(u.x, y);
      c.scale(1 + 0.05 * g, 1 + 0.07 * g + (u.t ? 0.03 * Math.sin(u.t * 9) : 0));
      const k0 = mix("#ffffff", "#c4d4ea", g),
        k1 = mix("#dfeaf6", "#7f95bc", g);
      for (const o of [1, 0]) {
        c.beginPath();
        for (const [a, b, r] of [[-30, 5, 12], [-15, -4, 16], [5, -9, 18], [24, -1, 14], [35, 6, 10], [2, 7, 15]]) c.moveTo(a + r + o, b), c.arc(a, b, r + o * 1.6, 0, TAU);
        c.fillStyle = o ? al("#5a719c", 0.24) : deg(c, -24, 20, k0, k1);
        c.fill();
      }
      c.fillStyle = al("#ffffff", 0.5 - 0.3 * g);
      ell(c, 0, -17, 11, 5, -0.2);
      c.fill();
      ell(c, -18, -11, 8, 3.6, -0.4);
      c.fill();
      c.restore();
    },
  };
  /* une fusion réchauffe le glaçon le plus proche ; deux, et il fond */
  const glacons = {
    fusion(E, x, y) {
      const b = CORPS.filter((b) => b.k === 11 && !b.ouv && (b.fond || 0) + (b.vers || 0) < 2).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      if (b) (b.vers = (b.vers || 0) + 1), E.ch.push({ x, y, b, t: 0 });
    },
    avance(dt, E) {
      for (const l of E.ch)
        if ((l.t += dt / 0.55) >= 1 && !l.b.mort) {
          l.b.vers--;
          l.b.fond = (l.b.fond || 0) + 1;
          l.b.joie = 1;
          etincelles(l.b.x, l.b.y, 6, "#e8f8ff", 50);
          if (l.b.fond > 1) X.fond(l.b);
          else X.unefois("glacon", "Le glaçon craque… encore une fusion !", 3.4);
        }
      E.ch = E.ch.filter((l) => l.t < 1);
    },
    peint(E) {
      for (const l of E.ch) l.b.mort || filante(l.x, l.y, l.b.x, l.b.y, doux(l.t), 1, 0.8);
    },
  };
  const A = [(X.scene === 24 || L.abeilles) && abeilles, (X.scene === 25 || L.nuage) && nuage].filter(Boolean);

  /* ---------- 23 : le jus. Chaque fusion en presse un peu dans la carafe ; pleine, elle sert un verre ---------- */
  const VER = () => Array.from({ length: L.verres }, (_, i) => {
    const x = 180 + (i - (L.verres - 1) / 2) * 56;
    return [x, solV(x) + 38];
  });
  const carafe = (u, col, w) => {
    c.save();
    c.rotate(w);
    const corps = (c) => {
      c.beginPath();
      c.moveTo(-10, -58);
      c.bezierCurveTo(-9, -46, -23, -40, -23, -20);
      c.bezierCurveTo(-23, -4, -16, 0, 0, 0);
      c.bezierCurveTo(16, 0, 23, -4, 23, -20);
      c.bezierCurveTo(23, -40, 9, -46, 10, -58);
      c.closePath();
    };
    /* l'anse */
    trait(c, [-16, -46, -34, -46, -31, -26, -29, -14, -21, -14], 4.6, "rgba(196,226,240,.95)");
    trait(c, [-16, -47, -33, -47, -30, -27], 1.4, "#ffffff");
    corps(c);
    c.fillStyle = "rgba(236,250,255,.62)";
    c.fill();
    c.save();
    corps(c);
    c.clip();
    if (u > 0.005) {
      const h = -2 - 45 * u;
      c.rotate(-w);
      c.beginPath();
      c.moveTo(-50, 10);
      for (let i = -50; i <= 50; i += 4) c.lineTo(i, h + Math.sin(i / 8 + X.E().t * 2.2) * 1.1 * (1 + 3 * X.E().jg.coup));
      c.lineTo(50, 10);
      c.closePath();
      c.fillStyle = deg(c, h, 4, clair(col, 0.24), fonce(col, 0.12));
      c.fill();
      c.fillStyle = clair(col, 0.5);
      ell(c, 0, h + 1, 24, 2.2);
      c.fill();
      for (let i = 0; i < 5; i++) {
        const q = (X.E().t * 0.4 + i / 5) % 1;
        rond(c, -14 + i * 7, lerp(-3, h + 3, q), 1.5);
        c.fillStyle = "rgba(255,255,255,.5)";
        c.fill();
      }
      c.rotate(w);
    }
    c.restore();
    corps(c);
    c.strokeStyle = "rgba(150,196,218,.95)";
    c.lineWidth = 1.8;
    c.stroke();
    trait(c, [-16, -30, -19, -20, -16, -10], 3, "rgba(255,255,255,.8)");
    /* le bec */
    trait(c, [-11, -58, 0, -56, 14, -61], 3.4, "#cfe8f2");
    c.restore();
  };
  const verre = (x, y, f, col, plein, t) => {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(30,80,50,.2)";
    ell(c, 0, 0.5, 11, 2.6);
    c.fill();
    const F = () => {
      c.beginPath();
      c.moveTo(-10.5, -27);
      c.lineTo(-7.6, -2);
      c.quadraticCurveTo(0, 1.4, 7.6, -2);
      c.lineTo(10.5, -27);
      c.closePath();
    };
    if (plein) {
      const z = doux(plein) * (1 + 0.2 * Math.sin(plein * PI));
      /* la paille, puis la tranche posée sur le bord */
      trait(c, [1, -6, 4, -24, 7, -27 - 9 * z, 9, -29 - 9 * z, 13, -29 - 9 * z], 2.6, "#ffffff");
      trait(c, [2.6, -16, 4.4, -24, 7, -27 - 9 * z], 1, "#ff7a8c");
    }
    F();
    c.fillStyle = "rgba(240,252,255,.6)";
    c.fill();
    if (f > 0.01) {
      const h = -2 - 21 * f;
      c.save();
      F();
      c.clip();
      c.fillStyle = deg(c, h, 0, clair(col, 0.2), fonce(col, 0.1));
      c.fillRect(-12, h, 24, 30);
      c.fillStyle = clair(col, 0.5);
      ell(c, 0, h, 10, 1.8);
      c.fill();
      c.restore();
    }
    F();
    c.strokeStyle = "rgba(170,206,224,.95)";
    c.lineWidth = 1.5;
    c.stroke();
    trait(c, [-6.6, -22, -6, -14, -5, -7], 1.8, "rgba(255,255,255,.85)");
    if (plein) {
      const z = doux(plein) * (1 + 0.3 * Math.sin(plein * PI));
      c.save();
      c.translate(-9, -27);
      c.scale(z, z);
      rond(c, 0, 0, 6.4);
      c.fillStyle = "#ffa234";
      c.fill();
      rond(c, 0, 0, 5);
      c.fillStyle = "#ffe0a0";
      c.fill();
      for (let i = 0; i < 6; i++) {
        c.rotate(TAU / 6);
        c.beginPath();
        c.moveTo(0, -0.8);
        c.lineTo(1.7, -4.2);
        c.quadraticCurveTo(0, -5, -1.7, -4.2);
        c.closePath();
        c.fillStyle = "#ffb44a";
        c.fill();
      }
      c.restore();
    }
    c.restore();
  };
  const jus = {
    ...jauge({
      mot: "Chaque fusion presse un peu de jus.",
      lent: 1,
      cible: () => [BUT()[0], BUT()[1] - 60],
      neuve: (E) => (E.ju = { n: 0, col: JUS[1], V: VER().map(() => ({ f: 0, p: 0, col: JUS[3] })), sert: null }),
      rends(E) {
        const s = L.eveil / L.verres;
        E.ju.n = Math.floor(E.jg.n / s + 1e-6);
        E.ju.V.forEach((v, i) => i < E.ju.n && ((v.f = v.p = 1), (v.col = JUS[(i * 3 + 2) % 9])));
      },
      recoit(l, E) {
        E.ju.col = mix(E.ju.col, JUS[l.k], this.reste() < 0.24 ? 0.85 : 0.42);
        etincelles(BUT()[0], BUT()[1] - 54, 5, JUS[l.k], 40);
      },
      avance(dt, E) {
        const j = E.ju,
          s = L.eveil / L.verres;
        for (const v of j.V) if (v.f >= 1) v.p = Math.min(1, v.p + dt / 0.5);
        if (!j.sert && Math.floor(E.jg.n / s + 1e-6) > j.n) {
          j.V[j.n].col = j.col;
          j.sert = { i: j.n, t: 0 };
        }
        const q = j.sert;
        if (!q) return;
        q.t += dt / 1.5;
        j.V[q.i].f = cl((q.t - 0.3) / 0.5);
        if (q.t < 1) return;
        j.sert = null;
        j.n++;
        const [x, y] = VER()[q.i];
        etincelles(x, y - 26, 12, j.col, 60);
        Bruit.fleur(j.n);
        X.humeur("ok", 1.6);
        const r = L.verres - j.n;
        if (r === 1) X.dis("Encore un verre !", 2.6);
        if (!r) X.gagne();
      },
    }),
    /* ce qu'il y a dans la carafe */
    reste() {
      const E = X.E(),
        s = L.eveil / L.verres,
        q = E.ju.sert;
      return cl(E.jg.n / s - E.ju.n - (q ? cl((q.t - 0.3) / 0.5) : 0));
    },
    devant() {
      const E = X.E(),
        j = E.ju,
        q = j.sert,
        V = VER(),
        F = E.fini,
        [bx, by] = BUT();
      V.forEach(([x, y], i) => verre(x, y, j.V[i].f, j.V[i].col, j.V[i].p, E.t));
      ami(F);
      const p = q ? doux(cl(q.t / 0.24)) * (1 - doux(cl((q.t - 0.82) / 0.18))) : 0,
        d = q && V[q.i][0] < bx ? -1 : 1,
        ly = by - 8 * p;
      X.ombre(bx, by, 22);
      c.save();
      c.translate(bx, ly);
      c.scale(d, 1);
      this.niv = vers(this.niv ?? this.reste(), this.reste(), 9, 1 / 60);
      carafe(this.niv, j.col, 0.42 * p);
      c.restore();
      if (q && q.t > 0.26 && q.t < 0.84) {
        /* le filet de jus : du bec au verre, en suivant son arc */
        const w = 0.42,
          [gx, gy] = V[q.i],
          X0 = bx + d * (14 * Math.cos(w) + 61 * Math.sin(w)),
          Y0 = ly + 14 * Math.sin(w) - 61 * Math.cos(w),
          a = cl((q.t - 0.26) / 0.1),
          z = cl((q.t - 0.74) / 0.1),
          Y1 = gy - 4 - 20 * j.V[q.i].f,
          h = Math.min(Y0, Y1) - 16,
          P = (u) => [(1 - u) ** 2 * X0 + 2 * u * (1 - u) * lerp(X0, gx, 0.55) + u * u * gx, (1 - u) ** 2 * Y0 + 2 * u * (1 - u) * h + u * u * Y1];
        c.lineCap = "round";
        for (const [l, k] of [[5, j.col], [1.8, clair(j.col, 0.5)]]) {
          c.beginPath();
          for (let i = 0; i <= 16; i++) c.lineTo(...P(lerp(z, a, i / 16)));
          c.lineWidth = l;
          c.strokeStyle = k;
          c.stroke();
        }
      }
      for (const l of E.jg.V) goutte(l, bx, by - 60);
    },
  };
  /* une giclée de jus, du fruit à la carafe */
  const goutte = (l, x1, y1) => {
    const P = (u) => [lerp(l.x, x1, u), lerp(l.y, y1, u) - Math.sin(u * PI) * 26];
    for (let i = 5; i >= 0; i--) {
      const [x, y] = P(doux(Math.max(0, l.t - i * 0.05)));
      rond(c, x, y, (5.4 - i * 0.7) * l.z);
      c.fillStyle = al(JUS[l.k], 1 - i * 0.13);
      c.fill();
    }
    const [x, y] = P(doux(l.t));
    rond(c, x - 1.4, y - 1.6, 1.5);
    c.fillStyle = "rgba(255,255,255,.8)";
    c.fill();
  };

  /* ---------- 24 : les abeilles. À chaque fusion, une abeille sort de la ruche et pose son miel tout de suite ---------- */
  const CASES = () => Array.from({ length: L.cases }, (_, i) => {
    const m = L.cases / 2,
      r = Math.floor(i / m);
    return [180 + ((i % m) - (m - 1) / 2 + (r ? 0.25 : -0.25)) * 18.4, MONDE.H - 125 + r * 15.6];
  });
  const ruche = {
    ...jauge({
      mot: "À chaque fusion, une abeille pose du miel.",
      vol: 0.8,
      cible: () => [BUT()[0], BUT()[1] - 30],
      recoit(l, E) {
        const a = Math.floor(this.ou() * L.cases + 1e-6);
        E.rentre.push({ x: l.cx, y: l.cy, t: 0, i: l.i });
        etincelles(l.cx, l.cy, 4, "#ffd45a", 30);
        if (a <= (E.cas || 0)) return;
        E.cas = a;
        const [x, y] = CASES()[a - 1];
        etincelles(x, y, 8, "#ffd45a", 46);
        Bruit.fleur(a % 6);
        X.humeur("ok", 1.2);
        if (L.cases - a === 2) X.unefois("deux", "Encore deux cases !", 2.6);
      },
      neuve: (E) => ((E.cas = 0), (E.rentre = [])),
      avance(dt, E) {
        for (const q of E.rentre) q.t += dt / 0.8;
        E.rentre = E.rentre.filter((q) => q.t < 1);
      },
      rends: (E) => (E.cas = Math.floor((E.jg.n / L.eveil) * L.cases + 1e-6)),
    }),
    devant() {
      const E = X.E(),
        C = CASES(),
        F = E.fini,
        u = E.jg.u * L.cases,
        [bx, by] = BUT(),
        w = L.cases * 4.6 + 22,
        y0 = MONDE.H - 139;
      /* le cadre de bois, posé dans l'herbe */
      c.fillStyle = "rgba(30,80,50,.24)";
      ell(c, 180, y0 + 40, w + 4, 4);
      c.fill();
      c.beginPath();
      c.roundRect(180 - w, y0 - 4, 2 * w, 44, 7);
      c.fillStyle = deg(c, y0 - 4, y0 + 40, "#dcae74", "#a8744e");
      c.fill();
      c.beginPath();
      c.roundRect(180 - w + 5, y0, 2 * w - 10, 35.6, 5);
      c.fillStyle = "#8a5a34";
      c.fill();
      C.forEach(([x, y], i) => {
        const f = cl(u - i);
        hexa(c, x, y, 10);
        c.fillStyle = "#f0c878";
        c.fill();
        hexa(c, x, y, 8);
        c.fillStyle = "#b9824a";
        c.fill();
        if (f > 0.01) {
          c.save();
          hexa(c, x, y, 8);
          c.clip();
          c.fillStyle = deg(c, y - 8, y + 8, "#ffdc6a", "#ff9f1e");
          c.fillRect(x - 9, y + 8 - 16 * f, 18, 17);
          c.restore();
          if (f >= 1) {
            c.fillStyle = "rgba(255,250,220,.85)";
            ell(c, x - 2.6, y - 3.4, 2.6, 1.3, -0.6);
            c.fill();
          }
        } else if (i === Math.floor(u + 1e-6) && !F) halo(c, x, y, 13, "#fff3b0", 0.5 + 0.2 * Math.sin(E.t * 3));
      });
      ami(F);
      /* la ruche de paille */
      X.ombre(bx, by, 27);
      c.save();
      c.translate(bx, by);
      const b = 1 + 0.05 * E.jg.coup;
      c.scale(2 - b, b);
      piece(c, "ruche", 50, "", [-30, -52, 60, 54], (c) => {
        for (const [y, r] of [[-5, 25], [-14, 26], [-23, 24.4], [-32, 21], [-40, 15.6], [-46, 8.6]]) {
          c.beginPath();
          c.roundRect(-r, y - 5.4, 2 * r, 10.8, 5.4);
          c.fillStyle = deg(c, y - 5, y + 6, "#ffd98a", "#d99a4a");
          c.fill();
          for (let i = -r + 5; i < r - 3; i += 5.4) trait(c, [i, y - 4, i + 2.4, y, i + 1, y + 4.4], 0.9, "rgba(150,92,40,.45)");
          trait(c, [-r * 0.7, y - 3, 0, y - 3.8, r * 0.6, y - 3], 1, "rgba(255,246,214,.7)");
        }
        ell(c, 0, -8, 8, 7.4);
        c.fillStyle = "#5e3a2a";
        c.fill();
        ell(c, 0, -5.4, 6.6, 4);
        c.fillStyle = "#4a2c22";
        c.fill();
      });
      c.restore();
      /* celles qui travaillent : de la ruche à la case, une goutte de miel entre les pattes, puis elles rentrent */
      let n = E.jg.n;
      for (const l of E.jg.V) {
        if (l.cx === undefined) [l.cx, l.cy] = C[Math.min(L.cases - 1, Math.floor((n / L.eveil) * L.cases + 1e-6))];
        n += l.n;
        const a = doux(cl(l.t)),
          x = lerp(bx, l.cx, a),
          y = lerp(by - 10, l.cy - 7, a) - Math.sin(a * PI) * 13;
        halo(c, x, y, 13, "#ffe28a", 0.7);
        rond(c, x, y + 7, 3.2);
        c.fillStyle = "#ffb52e";
        c.fill();
        petiteAbeille(x, y, l.cx > bx ? 1 : -1, E.t + l.i, 0.5);
      }
      for (const q of E.rentre) {
        const a = doux(q.t);
        c.globalAlpha = cl((1 - q.t) * 5);
        petiteAbeille(lerp(q.x, bx, a), lerp(q.y - 7, by - 12, a) - Math.sin(a * PI) * 12, q.x > bx ? -1 : 1, E.t + q.i, 0.5);
        c.globalAlpha = 1;
      }
    },
  };

  /* ---------- 25 : la pluie. Chaque fusion gonfle le nuage ; plein, il pleut, et l'arc-en-ciel gagne une couleur ---------- */
  const ARC = ["#ff6b78", "#ffa24a", "#ffe05c", "#7fdc7a", "#5cc0f4", "#b48af4"];
  const pluie = {
    ...jauge({
      mot: "Chaque fusion gonfle le nuage.",
      lent: 1,
      cible: (E) => [E.nu.x, BRANCHE.y + 30],
      neuve: (E) => (E.arc = { n: 0, q: ARC.map(() => 0), pr: 0 }),
      rends(E) {
        E.arc.n = E.arc.pr = Math.floor((E.jg.n / L.eveil) * 6 + 1e-6);
        E.arc.q = ARC.map((_, i) => (i < E.arc.n ? 1 : 0));
      },
      recoit(l, E) {
        const a = Math.floor(this.ou() * 6 + 1e-6);
        while (E.arc.pr < a) E.arc.pr++, E.nu.veut++;
      },
      avance(dt, E) {
        E.arc.q = E.arc.q.map((q, i) => (i < E.arc.n ? Math.min(1, q + dt / 1.2) : q));
        nuage.part = () => cl((E.jg.n / L.eveil) * 6 - E.arc.pr + (E.nu.veut ? 1 : 0));
      },
    }),
    fond() {
      const E = X.E(),
        cy = lerp(BRANCHE.y, MONDE.sol, 0.78),
        F = E.fini,
        /* ses pieds se perdent dans les collines */
        fondu = (k, a) => {
          const g = c.createLinearGradient(0, cy - 90, 0, cy - 4);
          g.addColorStop(0, al(k, a));
          g.addColorStop(1, al(k, 0));
          return g;
        };
      c.lineCap = "butt";
      ARC.forEach((k, i) => {
        const r = 152 - i * 9;
        c.lineWidth = 9.4;
        c.beginPath();
        c.arc(180, cy, r, PI, TAU);
        c.strokeStyle = fondu("#ffffff", 0.17);
        c.stroke();
        const q = doux(E.arc.q[i]);
        if (!q) return;
        c.beginPath();
        c.arc(180, cy, r, PI, PI + PI * q);
        c.strokeStyle = fondu(k, 0.78 + (F ? 0.16 * Math.sin(F * 4 - i) : 0));
        c.stroke();
      });
    },
    zeni() {
      const [x, y] = ICI();
      return [x, y + 2, 0, 0];
    },
    devant() {
      const E = X.E(),
        F = E.fini,
        [x, y] = this.zeni(),
        d = F ? Math.abs(Math.sin(F * 4)) * 9 * cl(4.4 - F) : saute(),
        o = F ? 1 - doux(cl((F - 0.4) / 0.8)) : 1;
      X.ombre(x, MONDE.H - 38, 26);
      /* une flaque, qui tremble quand il pleut */
      c.fillStyle = "rgba(170,220,250,.75)";
      ell(c, x + 40, MONDE.H - 36, 18, 4);
      c.fill();
      c.strokeStyle = "rgba(255,255,255,.8)";
      c.lineWidth = 1.2;
      for (let i = 0; i < 2; i++) {
        const q = (E.t * 0.7 + i * 0.5) % 1;
        c.globalAlpha = (E.nu.t ? 1 : 0.35) * (1 - q);
        ell(c, x + 36 + i * 9, MONDE.H - 36, 9 * q, 2.4 * q);
        c.stroke();
      }
      c.globalAlpha = 1;
      X.unZeni(x, y - d, 1.2, 0, F ? 0.4 : 0);
      if (o > 0) {
        /* son parapluie : une grande feuille */
        c.save();
        c.globalAlpha = o;
        c.translate(x + 19, y - d - (L.star ? 12 : 5));
        c.rotate(-0.1 + Math.sin(E.t * 1.4) * 0.03);
        trait(c, [0, 20, 3, 0, -2, -26], 3, "#4c9a55");
        c.beginPath();
        c.moveTo(-46, -24);
        c.bezierCurveTo(-38, -46, 22, -52, 36, -26);
        c.bezierCurveTo(24, -31, 12, -30, 4, -25);
        c.bezierCurveTo(-8, -31, -26, -31, -46, -24);
        c.closePath();
        c.fillStyle = deg(c, -46, -22, "#9be07a", "#4fae5c");
        c.fill();
        for (const [a, b] of [[-26, -36], [-10, -41], [8, -42], [22, -37]]) trait(c, [-2, -26, (a - 2) / 2, (b - 28) / 2, a, b], 1.1, "rgba(236,255,214,.7)");
        c.restore();
      }
      for (const l of E.jg.V) filante(l.x, l.y, E.nu.x, BRANCHE.y + 30, doux(l.t), 1, l.z);
    },
  };

  /* ---------- 26 : le vent d'automne. Il pousse les fruits (suis les points) ; chaque fusion apporte des feuilles sur le tas ---------- */
  const FA = ["#f5933e", "#ffc24e", "#d9643c", "#e8a83c", "#c4503c"];
  const tas = {
    ...jauge({
      mot: "Chaque fusion fait voler des feuilles sur le tas.",
      vol: 0.95,
      cible: () => [BUT()[0], BUT()[1] - 20],
    }),
    haut: (u) => 8 + 46 * u,
    zeni(F) {
      const [x, y] = AMI(),
        [bx, by] = BUT();
      if (!F) return [x, y, 0, 0];
      /* un petit élan, et hop, dans les feuilles ! puis sa tête ressort */
      const q = cl((F - 0.5) / 0.8);
      if (q < 1) return [lerp(x, bx, q), lerp(y, by - 26, q) - Math.sin(q * PI) * 54, -q * 0.5, 0];
      const s = cl((F - 1.3) / 1);
      return [bx + Math.sin(F * 3) * 2, by - 26 - 28 * doux(s) - Math.abs(Math.sin(F * 3.2)) * 3 * s, Math.sin(F * 3) * 0.08, 0];
    },
    devant() {
      const E = X.E(),
        F = E.fini,
        u = E.jg.u,
        [bx, by] = BUT(),
        [x, y, r] = this.zeni(F);
      if (F && E.plouf !== 1 && F > 1.25) (E.plouf = 1), this.plouf(bx, by);
      if (!F || F < 0.5) X.ombre(AMI()[0], MONDE.H - 38, 20);
      X.unZeni(x, y - (F ? 0 : saute()), 1.08, r, 0);
      this.tasF(bx, by, F > 1.25 ? 0.82 : u, E.jg.coup);
      for (const l of E.jg.V)
        for (let i = 0; i < 3; i++) {
          const q = cl(l.t * 1.25 - i * 0.12),
            e = doux(q),
            a = Math.sin(q * PI),
            w = MONDE.eau >= 0 ? 1 : -1;
          if (q <= 0 || q >= 1) continue;
          feuilleF(c, lerp(l.x, bx + (i - 1) * 12, e) + a * w * (34 + i * 12) + Math.sin(q * 9 + i) * 7, lerp(l.y, by - this.haut(u), e) - a * (20 + i * 10), 14, 5.4, q * 9 + i * 2, FA[(l.i + i) % 5]);
        }
    },
    plouf(bx, by) {
      for (let i = 0; i < 26; i++) {
        const a = -PI / 2 + (Math.random() - 0.5) * 2.2,
          v = 60 + Math.random() * 130;
        X.E().pts.push({ x: bx, y: by - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: -Math.random() * 0.15, d: 1.2 + Math.random(), r: 3 + Math.random() * 3, b: 1, col: FA[i % 5] });
      }
      Bruit.vague();
    },
    tasF(x, y, u, k) {
      const i = Math.round(u * 14),
        h = this.haut(i / 14),
        w = 21 + 15 * (i / 14);
      X.ombre(x, y, w + 6);
      c.save();
      c.translate(x, y);
      c.scale(1 + 0.04 * k, 1 - 0.05 * k);
      piece(c, "tas" + i, 50, "", [-w - 14, -h - 14, 2 * w + 28, h + 24], (c) => {
        c.beginPath();
        c.moveTo(-w, 1);
        c.bezierCurveTo(-w * 0.8, -h * 0.9, -w * 0.3, -h, 0, -h);
        c.bezierCurveTo(w * 0.3, -h, w * 0.8, -h * 0.9, w, 1);
        c.closePath();
        c.fillStyle = "#b4522f";
        c.fill();
        /* rien ne descend sous l'herbe */
        c.beginPath();
        c.rect(-w - 14, -h - 14, 2 * w + 28, h + 18);
        c.clip();
        const n = 16 + i * 6;
        for (let j = 0; j < n; j++) {
          const q = 1 - j / n, /* du haut vers le bas : celles du bas sont devant */
            Y = -h * q * 0.94,
            L = w * Math.sqrt(Math.max(0.02, 1 - q * q * 0.96)),
            X0 = (rnd(j * 3 + 1) * 2 - 1) * L * 0.92;
          feuilleF(c, X0, Y + 1, 13 + rnd(j) * 4, 5.4, rnd(j * 7) * TAU, FA[(j * 3 + (rnd(j) > 0.5 ? 1 : 0)) % 5]);
        }
      });
      c.restore();
    },
  };

  /* ---------- 27 : la neige. Chaque fusion apporte une boule de neige au bonhomme ; et elle réchauffe le glaçon le plus proche ---------- */
  const bonhomme = (u, t, k) => {
    const q = (a, b) => doux(cl((u - a) / (b - a))),
      boule = (x, y, r, i) => {
        if (r < 1) return;
        const g = c.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r * 1.05);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.6, "#eef5fd");
        g.addColorStop(1, "#a9c4e4");
        c.fillStyle = g;
        blob(c, x, y, r, r * 0.96, i, 14, 0.03);
        c.fill();
      },
      a = q(0, 0.32),
      b = q(0.32, 0.58),
      d = q(0.58, 0.76),
      y1 = -20 * a,
      y2 = y1 - 17 * a - 10 * b,
      y3 = y2 - 12 * b - 7.5 * d,
      z = Math.sin(t * 1.3) * 0.015;
    c.save();
    c.rotate(z);
    c.scale(1 + 0.03 * k, 1 - 0.03 * k);
    /* ses bras, plantés dans la boule du milieu */
    if (u > 0.76) for (const s of [-1, 1]) {
      const e = q(0.76, 0.82);
      trait(c, [s * 11, y2 - 1, s * (11 + 9 * e), y2 - 5 * e, s * (11 + 15 * e), y2 - 12 * e], 2.4, "#8a6248");
      e > 0.9 && trait(c, [s * 21, y2 - 8, s * 25, y2 - 8, s * 28, y2 - 10], 1.8, "#8a6248");
    }
    boule(0, y1, 6 + 16 * a, 3);
    boule(0, y2, 16 * b, 5);
    boule(0, y3, 12.4 * d, 7);
    if (u > 0.82) {
      /* ses yeux, son sourire, ses boutons */
      const e = q(0.82, 0.86);
      for (const s of [-1, 1]) petitOeil(c, s * 4, y3 - 2, 1.9 * e, t % 4.1 < 0.13 ? 0 : 1);
      levre(c, u >= 1 ? "ok" : "n", 0, y3 + 4.6, 2.8 * e);
      c.fillStyle = "#4a4468";
      for (const Y of [-4, 3]) rond(c, 0, y2 + Y, 1.5 * e), c.fill();
    }
    if (u > 0.86) {
      const e = q(0.86, 0.9);
      c.beginPath();
      c.moveTo(-0.6, y3 - 0.6);
      c.quadraticCurveTo(6 * e, y3, 11 * e, y3 + 2.6);
      c.quadraticCurveTo(5 * e, y3 + 3.4, -0.6, y3 + 2.8);
      c.closePath();
      c.fillStyle = "#ff9a3c";
      c.fill();
    }
    if (u > 0.9) {
      const e = q(0.9, 0.95),
        Y = y3 + 10.4;
      trait(c, [-10.5 * e, Y - 1, 0, Y + 5, 10.5 * e, Y - 1], 5.4, "#f0606e");
      trait(c, [6 * e, Y + 2, 9 * e, Y + 9, 7 * e, Y + 16 * e], 5, "#f0606e");
      trait(c, [-9 * e, Y - 1.6, 0, Y + 3.6, 9 * e, Y - 1.6], 1.2, "#ffc0c4");
    }
    if (u > 0.95) {
      const e = q(0.95, 1);
      c.save();
      c.translate(0, y3 - 10);
      c.scale(e, e);
      c.rotate(-0.08);
      ell(c, 0, 0, 13, 3.2);
      c.fillStyle = "#4c5a94";
      c.fill();
      c.beginPath();
      c.moveTo(-8, -0.6);
      c.lineTo(-7.4, -13);
      c.quadraticCurveTo(0, -15.4, 7.4, -13);
      c.lineTo(8, -0.6);
      c.quadraticCurveTo(0, 2.4, -8, -0.6);
      c.fillStyle = deg(c, -15, 0, "#6f80c0", "#4c5a94");
      c.fill();
      trait(c, [-7.8, -3.4, 0, -1, 7.8, -3.4], 2.8, "#ffd45c");
      c.restore();
    }
    c.restore();
  };
  const neige = {
    ...jauge({ mot: "Chaque fusion fait grandir le bonhomme de neige.", cible: () => [BUT()[0], BUT()[1] - 30] }),
    devant() {
      const E = X.E(),
        F = E.fini,
        [bx, by] = BUT();
      ami(F);
      X.ombre(bx, by + 1, 24);
      c.save();
      c.translate(bx, by);
      bonhomme(F ? 1 : E.jg.u * 0.999, E.t, E.jg.coup);
      c.restore();
      for (const l of E.jg.V) {
        const Y = by - 12 - 62 * E.jg.u;
        for (let i = 4; i >= 0; i--) {
          const q = doux(Math.max(0, l.t - i * 0.05));
          rond(c, lerp(l.x, bx, q), lerp(l.y, Y, q) - Math.sin(q * PI) * 22, (6.4 - i) * l.z);
          c.fillStyle = `rgba(255,255,255,${1 - i * 0.2})`;
          c.fill();
        }
      }
    },
  };

  /* ---------- 28 : la greffe. Deux fruits différents, dans l'ordre qu'on veut, donnent un fruit surprise sur l'arbre ---------- */
  const greffe = {
    neuve() {
      const E = X.E();
      E.saut = 0;
      E.gr = { P: (L.greffes || [[2, 3], [1, 4], [3, 2], [4, 3]]).map((p) => [...p]), i: 0, a: [0, 0], V: [], F: [], t: 0 };
    },
    ou() {
      const g = X.E().gr;
      return (g.i + (g.a[0] + g.a[1]) / 2) / g.P.length;
    },
    veut() {
      const g = X.E().gr,
        p = g.P[g.i];
      if (!p) return null;
      const K = p.filter((_, j) => !g.a[j]);
      return K.length ? { k: Math.min(...K) } : null;
    },
    garde: () => [X.E().gr.i, ...X.E().gr.a],
    rends(v) {
      const g = X.E().gr;
      g.i = v[0];
      g.a = [v[1] ? 1 : 0, v[2] ? 1 : 0];
      if (g.a[0] && g.a[1]) g.t = 0.01;
      for (let i = 0; i < g.i; i++) g.F.push(1);
      return this.ou();
    },
    fusion(k, x, y) {
      const E = X.E(),
        g = E.gr,
        p = g.P[g.i];
      if (E.nf === 1) X.unefois("lum", "Fabrique ces deux fruits, dans l’ordre que tu veux.", 5);
      if (E.fini || !p || g.t) return;
      let j = p.findIndex((q, i) => !g.a[i] && q === k);
      if (j < 0 && E.tard > 0) j = p.findIndex((q, i) => !g.a[i] && k > q - (E.tard > 0.8 ? 2 : 0));
      if (j < 0) return;
      g.a[j] = 1;
      p[j] = k;
      const v = { x, y, t: -0.35, j };
      g.V.push(v);
      return v;
    },
    bulle: (j) => {
      const [x] = AMI();
      return [x + 14 + (j ? 21 : -21), MONDE.H - 121];
    },
    avance(dt) {
      const E = X.E(),
        g = E.gr;
      E.saut = Math.max(0, E.saut - dt);
      for (const v of g.V)
        if ((v.t += dt / 0.85) >= 1) {
          etincelles(...this.bulle(v.j), 10, "#ffe39a", 60);
          Bruit.note(6, 0.06);
          if (g.a[0] && g.a[1] && !g.V.some((w) => w !== v && w.t < 1)) g.t = 0.01;
          else X.dis("Et de un ! Il manque l’autre.", 2.6);
        }
      g.V = g.V.filter((v) => v.t < 1);
      g.F = g.F.map((q) => Math.min(1, q + dt / 0.7));
      if (!g.t) return;
      /* les deux partent sur l'arbre, et la surprise pousse */
      const t0 = g.t;
      g.t += dt / 1.5;
      if (t0 < 0.6 && g.t >= 0.6) {
        g.F.push(0.01);
        const [x, y] = this.places()[g.F.length - 1];
        etincelles(x, y, 18, "#ffe39a", 90);
        Bruit.fleur(g.i + 1);
        X.humeur("ok", 2);
        /* on prend son temps : une greffe de moins, parmi celles pas encore montrées */
        if (E.lent > 0.2 && E.tard > 0.7 && g.P.length - g.i > 2) g.P.pop();
        fV.style.opacity = (g.i + 1) / g.P.length;
        X.dis(g.i + 1 === g.P.length ? "" : ["Un fruit tout neuf !", "Celui-là, personne ne l’avait vu !", "Encore une surprise !"][g.i % 3], 3);
      }
      if (g.t >= 1) {
        g.t = 0;
        g.i++;
        g.a = [0, 0];
        if (g.i >= g.P.length) X.gagne();
      }
    },
    cherche: (x, y) =>
      sur(x, y) && (() => {
        const v = greffe.veut();
        X.E().saut = 0.8;
        v && montre(...AMI(), "Fabrique ces deux fruits, dans l’ordre que tu veux.", v.k - 1);
      }),
    zeni() {
      const [x, y] = AMI();
      return [x, y, 0, 0];
    },
    places: () => [[-17, -48], [15, -45], [-1, -58], [19, -64], [-21, -67], [0, -76], [30, -54], [-31, -55], [2, -43], [17, -78]].map(([a, b]) => [BUT()[0] - 4 + a, BUT()[1] + b]),
    fond() {},
    devant() {
      const E = X.E(),
        g = E.gr,
        F = E.fini,
        [bx0, by] = BUT(),
        bx = bx0 - 4;
      ami(F, 1);
      X.ombre(bx, by + 1, 19);
      c.save();
      c.translate(bx, by);
      piece(c, "arbreG", 50, "", [-38, -92, 76, 96], (c) => {
        /* le pot, le tronc à deux branches, la couronne */
        trait(c, [0, -16, 1, -28, -1, -40], 7, "#8a6248");
        trait(c, [0, -30, -8, -40, -14, -50], 4.6, "#8a6248");
        trait(c, [0, -30, 9, -38, 14, -48], 4.6, "#8a6248");
        trait(c, [-1.6, -17, 0, -28, -2, -40], 1.6, "#c79a6e");
        feuillage(c, 0, -60, 33, 26, 5, { v: ["#8fd66a", "#64bd58", "#3f9f56", "#2c7d52"], t: 9, n: 120 });
        c.beginPath();
        c.moveTo(-14, -18);
        c.lineTo(-10, 0);
        c.quadraticCurveTo(0, 3, 10, 0);
        c.lineTo(14, -18);
        c.closePath();
        c.fillStyle = deg(c, -18, 2, "#e8895c", "#b85c40");
        c.fill();
        c.beginPath();
        c.roundRect(-16, -22, 32, 7, 3);
        c.fillStyle = deg(c, -22, -15, "#f4a274", "#cc6c4a");
        c.fill();
        trait(c, [-9, -12, -8, -7, -7, -3], 1.8, "rgba(255,226,200,.6)");
      });
      c.restore();
      const P = this.places();
      g.F.forEach((q, i) => {
        const z = doux(q) * (1 + 0.35 * Math.sin(q * PI));
        surpriseF(c, (L.graine || 0) + i, P[i][0], P[i][1] + Math.sin(E.t * 1.4 + i) * 0.6, 0.86 * z);
      });
      /* sa bulle : les deux fruits, avec un + entre eux */
      const a = F ? 1 - cl(F * 3) : 1,
        p = g.P[Math.min(g.i, g.P.length - 1)];
      if (a <= 0 || g.i >= g.P.length) return;
      const [x0, yb] = this.bulle(0),
        [x1] = this.bulle(1),
        xm = (x0 + x1) / 2,
        o = Math.sin(E.t * 1.6) * 0.8;
      c.globalAlpha = a;
      c.fillStyle = "#fffdf4";
      c.beginPath();
      c.roundRect(xm - 41, yb - 17 + o, 82, 35, 17.5);
      c.fill();
      trait(c, [xm - 3.4, yb + o, xm, yb + o, xm + 3.4, yb + o], 2.4, "#b9a88a");
      trait(c, [xm, yb - 3.4 + o, xm, yb + o, xm, yb + 3.4 + o], 2.4, "#b9a88a");
      const w = g.t ? doux(cl(g.t / 0.55)) : 0,
        [tx, ty] = P[Math.min(g.F.length - (g.t > 0.6 ? 1 : 0), P.length - 1)];
      p.forEach((k, j) => {
        const [x, y] = this.bulle(j),
          vol = g.V.some((v) => v.j === j),
          ok = g.a[j] && !vol;
        if (g.t > 0.6) return;
        if (ok && !g.t) halo(c, x, y + o, 19, "#ffe28a", 0.9);
        c.globalAlpha = a * (ok ? 1 : 0.62);
        dessineObjet(c, k, lerp(x, tx, w), lerp(y + o, ty, w) - Math.sin(w * PI) * 20, (13 / OBJ[k].r) * (ok && !g.t ? 1.08 : 1) * (1 - 0.35 * w), { ...REPOS, t: E.t, joie: ok ? 1 : 0.4 });
        if (ok && !g.t) {
          rond(c, x + 9, y + 9 + o, 5);
          c.fillStyle = "#4fb86a";
          c.fill();
          trait(c, [x + 6.8, y + 9 + o, x + 7.6, y + 10 + o, x + 8.4, y + 11 + o, x + 9.6, y + 9 + o, x + 11.2, y + 7 + o], 1.5, "#fff");
        }
      });
      c.globalAlpha = 1;
      for (const v of g.V) v.t > 0 && X.lueur(v, ...this.bulle(v.j));
    },
  };

  /* ---------- 29 : les lucioles. Chaque fusion en réveille une, qui va allumer un lampion ---------- */
  const LAM = ["#ff8a7a", "#ffc25a", "#ffe77a", "#9be08a", "#7fd4f4", "#c09cff", "#ff9cc8", "#ffb06a"];
  const PEND = () => LAM.map((_, i) => [38 + i * 40.6, BRANCHE.y + 27 + (i % 2 ? 11 : 0) + Math.sin(X.E().t * 0.9 + i) * 0.8]);
  const lampion = (k, on, f) => {
    ell(c, 0, 0, 10.5, 9.6);
    const g = c.createRadialGradient(0, 1, 1, 0, 0, 11);
    g.addColorStop(0, on ? "#fffbe0" : clair(k, 0.2 + 0.5 * f));
    g.addColorStop(1, k);
    c.fillStyle = g;
    c.fill();
    for (const u of [-0.55, 0, 0.55]) {
      c.beginPath();
      c.ellipse(0, 0, Math.max(0.4, Math.abs(u) * 10.5), 9.6, 0, u < 0 ? PI / 2 : -PI / 2, u < 0 ? PI * 1.5 : PI / 2);
      c.strokeStyle = al(fonce(k, 0.3), 0.4);
      c.lineWidth = 0.9;
      c.stroke();
    }
    c.fillStyle = "#8d6a66";
    c.beginPath();
    c.roundRect(-4.6, -11.6, 9.2, 3.4, 1.4);
    c.roundRect(-4, 8.4, 8, 2.8, 1.3);
    c.fill();
  };
  const lampions = {
    ...jauge({
      mot: "Chaque fusion réveille une luciole.",
      vol: 1,
      cible: (E) => PEND()[Math.min(7, Math.floor(E.jg.u * 8))],
      neuve: (E) => (E.lam = 0),
      rends: (E) => (E.lam = Math.floor((E.jg.n / L.eveil) * 8 + 1e-6)),
      recoit(l, E) {
        const a = Math.floor(this.ou() * 8 + 1e-6);
        if (a <= E.lam) return;
        E.lam = a;
        etincelles(...PEND()[a - 1], 14, LAM[a - 1], 70);
        Bruit.fleur(a);
        X.humeur("ok", 1.6);
        if (a === 4) X.unefois("moitie", "On y voit déjà mieux !", 2.8);
        if (a === 7) X.dis("Encore un lampion !", 2.6);
      },
    }),
    fond() {
      const E = X.E(),
        F = E.fini;
      PEND().forEach(([x, y], i) => {
        const f = F ? 1 : cl(E.jg.u * 8 - i),
          on = f >= 0.999,
          w = Math.sin(E.t * 1.1 + i * 1.3) * 0.05,
          k = on ? LAM[i] : mix("#6a6f9c", LAM[i], 0.16 + 0.5 * f);
        if (f > 0) halo(c, x, y, 30 + 46 * (on ? 1 : f * 0.5) + (on ? 3 * Math.sin(E.t * 2 + i) : 0), LAM[i], on ? 0.5 : 0.35 * f);
        else if (i === Math.floor(E.jg.u * 8 + 1e-6)) halo(c, x, y, 20, "#fff3c0", 0.3 + 0.14 * Math.sin(E.t * 3));
        trait(c, [x, BRANCHE.y - 2, x, (BRANCHE.y + y) / 2, x, y - 10], 1.2, "#c9b6a0");
        c.save();
        c.translate(x, y);
        c.rotate(w);
        lampion(k, on, f);
        c.restore();
      });
    },
    zeni() {
      const [x, y] = ICI();
      return [x + 6, y + 2, 0, 0];
    },
    devant() {
      const E = X.E(),
        F = E.fini,
        [x, y] = this.zeni(),
        d = F ? Math.abs(Math.sin(F * 4)) * 9 * cl(4.4 - F) : saute();
      halo(c, x, y - 4, 60, "#ffe9b0", 0.28 + 0.3 * E.jg.u);
      X.ombre(x, MONDE.H - 38, 26);
      X.unZeni(x, y - d, 1.24, F ? Math.sin(F * 4) * 0.1 * cl(4 - F) : 0, 0);
      for (const l of E.jg.V) {
        const [x1, y1] = PEND()[Math.min(7, Math.floor((E.jg.n / L.eveil) * 8 + 1e-6))],
          P = (t) => {
            const q = doux(cl(t));
            return [lerp(l.x, x1, q) + Math.sin(q * 11 + l.i) * 12 * Math.sin(q * PI), lerp(l.y, y1, q) + Math.cos(q * 9 + l.i) * 7 * Math.sin(q * PI)];
          };
        for (let i = 8; i > 0; i--) halo(c, ...P(l.t - i * 0.025), 11 - i, "#e8ff9a", 0.5 * (1 - i / 9));
        const [a, b] = P(l.t);
        halo(c, a, b, 20, "#eaff9e", 1);
        for (const s of [-1, 1]) {
          c.fillStyle = "rgba(240,250,255,.7)";
          ell(c, a + s * 3, b - 3, 3.4, 1.7, s * (0.5 + 0.4 * Math.sin(E.t * 40)));
          c.fill();
        }
        ell(c, a, b, 2.6, 3.4);
        c.fillStyle = "#4a3c50";
        c.fill();
        rond(c, a, b + 2.4, 2.6);
        c.fillStyle = "#fbffd0";
        c.fill();
      }
    },
  };

  /* ---------- 30 : la montgolfière. Chaque fusion souffle de l'air chaud ; toute ronde, elle s'envole ---------- */
  const BAN = ["#ff7a86", "#ffd45c", "#6cc9ec", "#fff4e0", "#ff7a86", "#ffd45c", "#6cc9ec"];
  const ballon = (u, k, t, feu) => {
    /* la toile, de (0, 0) = son bec, vers le haut : molle et penchée, puis ronde et droite */
    const w = lerp(15, 36, doux(u)) * (1 + 0.03 * k),
      h = lerp(24, 74, doux(u)) * (1 - 0.02 * k),
      p = (1 - u) * 0.62 + Math.sin(t * 1.2) * 0.02,
      ride = (1 - u) * 3.6;
    c.save();
    c.rotate(p);
    const bord = (s, q) => {
      /* sa demi-largeur à la hauteur q (0 = le bec, 1 = le sommet) */
      const r = q < 0.36 ? lerp(0.18, 0.86, Math.sin((q / 0.36) * PI * 0.5) ** 1.3) : Math.sqrt(Math.max(0, 1 - ((q - 0.54) / 0.46) ** 2));
      return s * w * r + Math.sin(q * 15 + s) * ride * Math.sin(q * PI);
    };
    const forme = (a, b) => {
      c.beginPath();
      for (let i = 0; i <= 26; i++) c.lineTo(bord(1, i / 26) * a, -h * (i / 26));
      for (let i = 26; i >= 0; i--) c.lineTo(bord(1, i / 26) * b, -h * (i / 26));
      c.closePath();
    };
    forme(1, -1);
    c.fillStyle = "#e8606e";
    c.fill();
    BAN.forEach((col, i) => {
      const a = Math.sin(lerp(-PI / 2, PI / 2, i / 7)),
        b = Math.sin(lerp(-PI / 2, PI / 2, (i + 1) / 7));
      forme(b, a);
      c.fillStyle = col;
      c.fill();
    });
    /* la lumière, puis l'ombre du bas, et la chaleur du feu */
    forme(1, -1);
    const g = c.createRadialGradient(-w * 0.36, -h * 0.76, 2, 0, -h * 0.5, Math.max(w, h * 0.62));
    g.addColorStop(0, "rgba(255,255,255,.62)");
    g.addColorStop(0.4, "rgba(255,255,255,.06)");
    g.addColorStop(1, "rgba(120,40,110,.3)");
    c.fillStyle = g;
    c.fill();
    if (feu > 0) {
      c.save();
      c.clip();
      halo(c, 0, -h * 0.2, h * 0.6, "#fff0a8", 0.7 * feu);
      c.restore();
    }
    /* la frise */
    c.beginPath();
    for (let i = 0; i <= 20; i++) {
      const a = Math.sin(lerp(-PI / 2, PI / 2, i / 20));
      c.lineTo(bord(1, 0.36) * a, -h * 0.36 + 3 * Math.cos((a * PI) / 2) + (i % 2 ? 2.4 : 0));
    }
    c.lineWidth = 2;
    c.strokeStyle = "rgba(255,255,255,.9)";
    c.stroke();
    c.restore();
  };
  const montgolf = {
    ...jauge({ mot: "Chaque fusion gonfle le ballon.", cible: () => [ICI()[0], MONDE.H - 90] }),
    monte: (F) => (F > 1 ? 40 * (F - 1) ** 2 + 10 * (F - 1) : 0),
    zeni(F) {
      return [ICI()[0] + (F > 1 ? Math.sin((F - 1) * 1.4) * 22 : 0), MONDE.H - 58 - this.monte(F), 0, 0];
    },
    devant() {
      const E = X.E(),
        F = E.fini,
        u = F ? 1 : E.jg.u,
        [x, y] = this.zeni(F),
        by = y + 21, /* le pied du panier */
        k = E.jg.coup,
        w = F > 1 ? Math.sin((F - 1) * 1.4 + 0.6) * 0.05 : 0;
      X.ombre(ICI()[0], MONDE.H - 37, 24 * (F > 1 ? cl(1 - (F - 1) / 2) : 1));
      if (F > 1) halo(c, x, y - 40, 90, "#fff2c0", 0.4);
      c.save();
      c.translate(x, by);
      c.rotate(w);
      const bec = -46 - 2 * doux(u);
      /* le ballon d'abord, puis les cordes, la vedette dans le panier, et l'osier devant elle */
      c.save();
      c.translate(0, bec);
      ballon(u, k, E.t, Math.max(k, F ? 0.6 : 0));
      c.restore();
      for (const s of [-1, 1]) trait(c, [s * 15, -17, s * 13, -32, s * lerp(3, 6, u), bec], 1.5, "#b98d5e");
      /* le feu */
      const f = Math.max(k, F ? 0.7 : 0.12) * (0.85 + 0.15 * Math.sin(E.t * 23));
      halo(c, 0, bec + 4, 16 * f + 5, "#ffd06a", 0.8 * f);
      c.beginPath();
      c.moveTo(-3, bec + 7);
      c.quadraticCurveTo(-4.5, bec, 0, bec - 13 * f);
      c.quadraticCurveTo(4.5, bec, 3, bec + 7);
      c.closePath();
      c.fillStyle = deg(c, bec - 12, bec + 7, "#ff9a3c", "#fff0a0");
      c.fill();
      piece(c, "nacF", 50, "", [-20, -24, 40, 12], (c) => {
        ell(c, 0, -17, 18, 4.4);
        c.fillStyle = "#6f4a34";
        c.fill();
      });
      X.unZeni(0, -21 - (F ? 0 : saute() * 0.5), 0.74, 0, 0);
      piece(c, "nacD", 50, "", [-21, -22, 42, 25], (c) => {
        c.beginPath();
        c.moveTo(-18, -17);
        c.quadraticCurveTo(0, -10, 18, -17);
        c.lineTo(14.6, 0);
        c.quadraticCurveTo(0, 3.4, -14.6, 0);
        c.closePath();
        c.fillStyle = deg(c, -17, 2, "#dcae74", "#9c6b45");
        c.fill();
        c.save();
        c.clip();
        for (let r = 0; r < 4; r++) for (let i = -4; i < 5; i++) trait(c, [i * 7 + (r % 2) * 3.5 - 3.4, -10 + r * 4, i * 7 + (r % 2) * 3.5, -12.4 + r * 4, i * 7 + (r % 2) * 3.5 + 3.4, -10 + r * 4], 2.6, r % 2 ? "#e9c08a" : "#c08c58");
        c.restore();
        trait(c, [-18, -17, 0, -10, 18, -17], 4.4, "#a9764c");
        trait(c, [-17.4, -17.8, 0, -11.2, 17.4, -17.8], 1.8, "#edca96");
      });
      c.restore();
      for (const l of E.jg.V) filante(l.x, l.y, x, by - 52, doux(l.t), 1, l.z);
    },
  };

  /* ---------- 31 : le pique-nique. Chaque assiette attend son fruit, dans l'ordre qu'on veut ---------- */
  /* deux services (jusqu'à quatre quand on joue vite) : une fois la table pleine, tout le monde se régale, et de nouveaux fruits sont demandés */
  const MENU = L.menu || [2, 3, 4, 2, 3, 3, 5, 2, 4, 3],
    NP = MENU.length / (L.services || 2);
  let SERVICES = L.services || 2;
  const NAP = () => Array.from({ length: NP }, (_, i) => {
    const x = 180 + (i - (NP - 1) / 2) * (NP > 5 ? 48 : 54);
    return [x, solV(x) + 33];
  });
  const pique = {
    neuve() {
      const E = X.E();
      E.saut = 0;
      E.tab = { n: 0, t: 0 };
      this.sert(0);
    },
    sert(n) {
      const E = X.E();
      E.tab = { n, t: 0 };
      E.pq = MENU.slice(n * NP, n * NP + NP).map((k) => ({ k, pris: 0, q: 0, v: null, a: 0 }));
    },
    ou: () => (X.E().tab.n * NP + X.E().pq.filter((s) => s.pris).length) / (SERVICES * NP),
    veut: () => X.E().pq.filter((s) => !s.pris).sort((a, b) => a.k - b.k)[0],
    garde: () => [X.E().tab.n, ...X.E().pq.map((s) => s.pris)],
    rends([n, ...v]) {
      n && this.sert(n);
      X.E().pq.forEach((s, i) => v[i] && (s.pris = s.q = 1));
      return this.ou();
    },
    fusion(k, x, y) {
      const E = X.E(),
        R = E.pq.filter((s) => !s.pris),
        s = R.find((s) => s.k === k) || (E.tard > 0 && R.filter((s) => s.k < k + (E.tard > 0.8 ? 2 : 0)).sort((a, b) => b.k - a.k)[0]);
      if (E.nf === 1) X.unefois("lum", "Fabrique les fruits dessinés, dans l’ordre que tu veux.", 5);
      if (E.fini || !s) return;
      s.pris = 1;
      s.k = k;
      return (s.v = { x, y, t: -0.35 });
    },
    avance(dt) {
      const E = X.E();
      E.saut = Math.max(0, E.saut - dt);
      const b = E.tab;
      if (b.t) {
        /* le premier service est mangé : chaque fruit disparaît d'un petit bond */
        b.t += dt;
        if (b.t > 2) {
          this.sert(b.n + 1);
          X.dis(E.tab.n === SERVICES - 1 ? "Et maintenant, le dessert !" : "Ils ont encore faim !", 3.2);
          Bruit.fleur(2);
        }
        return;
      }
      if (!E.fini && b.n < SERVICES - 1 && E.pq.every((s) => s.q >= 1)) return void ((b.t = 0.001), X.humeur("ok", 2.4), X.dis("Miam ! Tout le monde se régale.", 2.6));
      E.pq.forEach((s, i) => {
        s.a = Math.min(1, s.a + dt / 0.5);
        if (s.pris && !s.v) s.q = Math.min(1, s.q + dt / 0.5);
        if (!s.v || (s.v.t += dt / 0.9) < 1) return;
        s.v = null;
        /* on prend son temps : pas de service de plus (jamais annoncé, il n'a pas été montré) */
        if (b.n > 0 && E.lent > 0.2 && E.tard > 0.5) SERVICES = Math.min(SERVICES, b.n + 1);
        const r = E.pq.filter((q) => !q.pris || q.v).length,
          [x, y] = NAP()[i];
        etincelles(x, y - 12, 13, "#ffe39a", 76);
        Bruit.fleur(E.pq.length - r);
        fV.style.opacity = this.ou();
        X.humeur("ok", 1.6);
        if (!r) b.n === SERVICES - 1 && X.gagne();
        else X.dis(r === 1 ? "Encore une assiette !" : ["Ça a l’air bon !", "La table se remplit."][r % 2], 2.6);
      });
    },
    cherche(x, y) {
      const i = NAP().findIndex(([a, b]) => Math.hypot(x - a, y - b + 8) < 21),
        E = X.E();
      if (i >= 0 || sur(x, y))
        return () => {
          const s = i >= 0 && !E.pq[i].pris ? E.pq[i] : pique.veut();
          E.saut = 0.8;
          if (s) montre(NAP()[E.pq.indexOf(s)][0], NAP()[E.pq.indexOf(s)][1] - 12, "Fabrique les fruits dessinés, dans l’ordre que tu veux.", s.k - 1);
        };
      return null;
    },
    zeni() {
      const [x, y] = ICI();
      return [x + 6, y + 2, 0, 0];
    },
    fond() {},
    devant() {
      const E = X.E(),
        F = E.fini,
        P = NAP(),
        n = P.length,
        x0 = P[0][0] - 26,
        x1 = P[n - 1][0] + 26;
      /* la nappe à carreaux : elle suit l'herbe, et ses bords retombent */
      piece(c, "nappe" + n + "|" + Math.round(MONDE.H), 50, "", [x0 - 14, MONDE.H - 150, x1 - x0 + 28, 56], (c) => {
        const h = (x) => solV(x) + 14,
          b = (x) => solV(x) + 46;
        c.beginPath();
        c.moveTo(x0, h(x0));
        for (let x = x0; x <= x1; x += 6) c.lineTo(x, h(x));
        c.lineTo(x1 + 8, b(x1) - 2);
        for (let x = x1 + 4; x >= x0 - 4; x -= 6) c.lineTo(x, b(x) + Math.sin(x / 7) * 1.4);
        c.lineTo(x0 - 8, b(x0) - 2);
        c.closePath();
        c.fillStyle = "#fff8ee";
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = "rgba(240,96,112,.42)";
        for (let x = x0 - 10; x < x1 + 12; x += 17) {
          c.beginPath();
          c.moveTo(x, h(cl(x, 13, 347)) - 6);
          c.lineTo(x + 8.5, h(cl(x, 13, 347)) - 6);
          c.lineTo(x + 8.5 + (x - 180) * 0.03, b(cl(x, 13, 347)) + 4);
          c.lineTo(x + (x - 180) * 0.03, b(cl(x, 13, 347)) + 4);
          c.closePath();
          c.fill();
        }
        for (const d of [4, 17, 30]) {
          c.beginPath();
          for (let x = x0 - 10; x <= x1 + 10; x += 6) c.lineTo(x, h(cl(x, 13, 347)) + d);
          c.lineWidth = 6.4;
          c.strokeStyle = "rgba(240,96,112,.36)";
          c.stroke();
        }
        c.restore();
      });
      const v = this.veut();
      E.pq.forEach((s, i) => {
        const [x, y] = P[i],
          z = 12.6 / OBJ[s.k].r,
          m = cl((E.tab.t - 0.6 - i * 0.16) / 0.4),
          o = (s.q ? doux(s.q) * (1 + 0.3 * Math.sin(s.q * PI)) : 0) * (1 - m);
        c.fillStyle = "rgba(120,50,70,.22)";
        ell(c, x, y + 2.6, 19, 5);
        c.fill();
        ell(c, x, y, 18, 6);
        c.fillStyle = "#ffffff";
        c.fill();
        ell(c, x, y + 0.4, 12.4, 3.8);
        c.fillStyle = "#e6eef6";
        c.fill();
        if (!s.q && !s.v) {
          /* le fruit attendu : pâle, comme un dessin à colorier */
          c.save();
          c.globalAlpha *= 0.44 * s.a;
          dessineObjet(c, s.k, x, y - 11.5, z * (0.96 + 0.03 * Math.sin(E.t * 2 + i)), { ...REPOS, t: E.t, k: 1 });
          c.restore();
        }
        if (o) dessineObjet(c, s.k, x, y - 11.5 - 12 * Math.sin(m * PI), z * o, { ...REPOS, t: E.t + i, joie: F ? 1 : 0.5 });
      });
      const [x, y] = this.zeni(),
        d = F ? Math.abs(Math.sin(F * 4)) * 9 * cl(4.4 - F) : saute();
      X.ombre(x, MONDE.H - 38, 26);
      X.unZeni(x, y - d, L.star === "lapin" ? 0.94 : 1.14, F ? Math.sin(F * 4) * 0.1 * cl(4 - F) : 0, F ? 0.4 : 0);
      E.pq.forEach((s, i) => s.v && s.v.t > 0 && X.lueur(s.v, P[i][0], P[i][1] - 11.5, 12.6));
    },
  };

  return {
    ...obstaclesDuVerger(X, L, { jauge, montre, filante, saute }),
    /* pour les vignettes du salon (../eau/pont.js) */
    dessins: { carafe, verre, bonhomme, ballon, lampion, LAM, ARC, nuage: (E) => nuage.peint(E), tas: (x, y, u) => tas.tasF.call(tas, x, y, u, 0) },
    23: jus, 24: ruche, 25: pluie, 26: tas, 27: neige, 28: greffe, 29: lampions, 30: montgolf, 31: pique,
    /* tout ce qui vient aider, dans toutes les scènes */
    aides(k, x, y) {
      const E = X.E();
      if (E.fini) return;
      for (const a of A) a.fusion(E, x, y);
      glacons.fusion(E, x, y);
    },
    aideNeuve() {
      const E = X.E();
      E.ch = [];
      for (const a of A) a.neuve(E);
      X.finPluie = X.scene === 25 ? () => {
        E.arc.n++;
        Bruit.fleur(E.arc.n);
        X.humeur("ok", 1.8);
        if (E.arc.n === 1) X.unefois("arc", "Une première couleur !", 3);
        if (E.arc.n === 5) X.dis("Encore une couleur !", 2.6);
        if (E.arc.n >= 6) X.gagne();
      } : null;
    },
    aideAvance(dt) {
      const E = X.E();
      for (const a of A) a.avance(dt, E);
      glacons.avance(dt, E);
    },
    aideFond: () => A.includes(nuage) && nuage.peint(X.E()),
    aideDevant() {
      const E = X.E();
      A.includes(abeilles) && abeilles.peint(E);
      glacons.peint(E);
    },
  };
}
