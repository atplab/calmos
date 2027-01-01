/* Les nouveautés d'après le niveau 60, une par vague de dix : 10 le tourbillon, 11 la bulle géante, 12 la marée, 13 l'ermite qui déménage.
   Même forme que AUTRES (scene.js). X = ce que prête la scène : c, E(), yL(), dis, unefois, lueur, unZeni, ombre, gagne, repos, humeur, fV,
   route(k) = le gain d'une fusion */
const TOUR = { x: 180, y: 0, r: 31, R: 152 };
const COQUE = { k: -1, x: 0 }; /* ce que l'ermite porte sur le dos (-1 : sa vraie coquille) */
const SOUFFLE = { x: 44, y: 0, L: [] };
const MER = { h: 0, dy: 0 }; /* la hauteur de la marée, -1 à 1 */
const FANAUX = [];
const PORTEE = 20;
function poseTourbillon(H) {
  const y = MONDE.yV;
  TOUR.y = y + 142;
  Z0.r = TOUR.r;
  Z0.y = TOUR.y;
  poseP([[13, H + 200], [13, -200]]);
  const g = PAROIS;
  poseP([[347, H + 200], [347, -200]]);
  PAROIS = g.concat(PAROIS);
  MONDE.M = [
    [[13, H + 200], [13, y + 60], [10, y - 60], [12, -200]],
    [[347, H + 200], [347, y + 60], [350, y - 60], [348, -200]],
  ];
}
function poseBulle(H) {
  const y = MONDE.yV;
  Z0.r = 0.01;
  Z0.y = -900;
  const P = [
    [13, H + 200], [13, y + 76], [21, y + 46], [40, y + 26], [70, y + 16], [110, y + 13], [180, y + 10],
    [250, y + 13], [290, y + 16], [320, y + 26], [339, y + 46], [347, y + 76], [347, H + 200],
  ];
  poseP(P);
  MONDE.M = [P];
  SOUFFLE.y0 = y - 28;
  SOUFFLE.L = [100, 140, 180, 220, 260].map((x, i) => [x, y - 28 + Math.abs(i - 2) * 1.5]);
}
function poseMaree(H) {
  const y = MONDE.yV;
  Z0.r = 0.01;
  Z0.y = -900;
  MER.dy = 0;
  poseP([[13, H + 200], [13, y + 28], [40, y + 20], [92, y + 26], [136, y + 20], [180, y + 26], [224, y + 20], [268, y + 26], [320, y + 20], [347, y + 28], [347, H + 200]]);
  MONDE.M = [
    [[13, H + 200], [13, y + 60], [10, y - 60], [12, -200]],
    [[347, H + 200], [347, y + 60], [350, y - 60], [348, -200]],
  ];
  FANAUX.length = 0;
  for (const [x, d] of [[31, 164], [329, 176], [29, 220], [331, 232], [31, 276], [329, 288]]) FANAUX.push([x, y + Math.min(d, (H - 300 - y) * (d / 288) + 40)]);
}
function poseErmite(H) {
  poseHuitres(H);
}
GROTTES[10] = {
  pal: { t: "#6fd6d0", b: "#155468", r: "#2f8a98", a: "#ffd08a", a2: "#fff0b8", v: "#58c79a", o: ["#f0fffa", "#84d8d4", "#155468"] },
  fond: 3, roc: ["#5a9ec0", "#2a5a80"], pierre: ["#86bcd8", "#72aac8", "#9ccae2", "#6098ba"], sol: "#629cba",
  omb: ["#f2fffd", "#b8dfe4", "#7eb0c0"],
  bas: [["coupes", 122, 52, 48, "#ffcf8a", 4], ["rose", 239, 50, 42, "#ff9fb4", 6]],
  haut: [],
};
GROTTES[11] = {
  pal: { t: "#9fb4f6", b: "#2c3c8e", r: "#5872c4", a: "#ffb8d8", a2: "#fff0c0", v: "#74cfc0", o: ["#fbf2ff", "#a8c0fa", "#2c3c8e"] },
  fond: 5, roc: ["#8f90e0", "#4a4a9c"], pierre: ["#b4b2f6", "#a09eea", "#c4c2fc", "#8c8adc"], sol: "#8f92e0",
  omb: ["#fdfaff", "#c6caf2", "#9096d6"],
  bas: [["lustre", 122, 52, 60, "#ffb0c8", 4], ["coupes", 239, 52, 50, "#8fe6dc", 8]],
  haut: [["rose", 36, 26, 26, "#ffd08a", 5], ["lustre", 322, 26, 30, "#9fe0ff", 7]],
};
GROTTES[12] = {
  pal: { t: "#6fc8f0", b: "#1a4a92", r: "#3a80c0", a: "#ffc08a", a2: "#fff0b0", v: "#58c8a0", o: ["#fff8ea", "#8accf2", "#1a4a92"] },
  fond: 8, roc: ["#7c9ad8", "#40589c"], pierre: ["#a4bcf0", "#90aae4", "#b6cbf6", "#7c98d8"], sol: "#7f9ede",
  omb: ["#ffffff", "#cfe0f6", "#94b0e0"],
  bas: [["rose", 122, 50, 42, "#ffb48a", 6], ["ombrelles", 239, 52, 60, "#ffd98a", 4]],
  haut: [],
};
GROTTES[13] = {
  pal: { t: "#7fd0c4", b: "#1c5470", r: "#3f8f9c", a: "#ffb08a", a2: "#ffe8b0", v: "#64c890", o: ["#fffbe8", "#92d8cc", "#1c5470"] },
  fond: 7, roc: ["#b48ad8", "#6a4a9c"], pierre: ["#d6b0ee", "#c49ce0", "#e4c4f6", "#b48ad4"], sol: "#b48fd8",
  omb: ["#fffaff", "#ddd0f0", "#a898d0"],
  bas: [["coupes", 122, 52, 48, "#ff9f8a", 4], ["lustre", 239, 52, 58, "#ffd07a", 9]],
  haut: [["ombrelles", 60, 26, 32, "#ff9fb0", 5], ["rose", 300, 26, 28, "#ffe08a", 7]],
};
NICHES[13] = [["#5f8fa8", "#3a6484", "#24446a", "#8a7a78", "#c4b0a0", "rgba(236,248,255,.4)"], ["#ffe6b4", "#7fc0c4", "#2f7088", "#c9a070", "#f6dca4", "rgba(255,248,226,.55)"]];

function plusDeScenes(X, L) {
  const { c, etincelles } = X,
    gain = (k, n) => (0.7 + 0.28 * k + (n > 1 ? 0.35 : 0)) * X.E().ry;
  /* ---------- 10 : tout tourne autour de Zeni ; chaque fusion calme le tourbillon ---------- */
  const tourbillon = {
    neuve() {
      const E = X.E();
      E.tb = { but: 0, u: 0, a: 0, v: 0.26 };
      E.zf = "oh";
      /* l'eau attire vers le milieu tout ce qui en est assez près */
      MONDE.force = (b, h) => {
        const dx = TOUR.x - b.x,
          dy = TOUR.y - b.y,
          d = Math.hypot(dx, dy) || 1,
          p = doux(cl((TOUR.R + 46 - d) / 40));
        if (!p) return;
        b.vy += PORTE * h * p;
        b.vx += (dx / d) * PORTE * 0.9 * h * p;
        b.vy += (dy / d) * PORTE * 0.9 * h * p;
      };
    },
    ou: () => cl(X.E().tb.but / L.eveil),
    /* la pile ne doit pas dépasser le grand rond */
    plein(b) {
      return Math.hypot(b.x - TOUR.x, b.y - TOUR.y) + b.R * 0.7 - TOUR.R;
    },
    fusion(k, x, y, n) {
      const E = X.E(),
        t = E.tb;
      if (E.fini) return;
      t.but = Math.min(L.eveil, t.but + gain(k, n));
      const u = this.ou();
      X.fV.style.opacity = u;
      if (E.nf === 1) X.unefois("lum", "Chaque fusion calme un peu le tourbillon.", 4.4);
      if (u > 0.5) X.unefois("moitie", "Ça tourne déjà moins vite.", 3);
      if (u > 0.84) X.unefois("bientot", "Encore un tout petit peu !", 3);
      if (u >= 1) X.gagne();
    },
    avance(dt) {
      const E = X.E(),
        t = E.tb;
      t.u = vers(t.u, this.ou(), 1.2, dt);
      t.v = vers(t.v, E.fini ? 0 : lerp(0.26, 0.05, t.u), 0.8, dt);
      t.a += t.v * dt;
      /* la ronde : la pile entière tourne d'un bloc, endormie ou non */
      const w = t.v * dt,
        co = Math.cos(w),
        si = Math.sin(w);
      for (const b of CORPS) {
        const dx = b.x - TOUR.x,
          dy = b.y - TOUR.y,
          d = Math.hypot(dx, dy);
        if (!(b.dort || b.colle > 0) || d > TOUR.R + 20) continue;
        b.x = TOUR.x + dx * co - dy * si;
        b.y = TOUR.y + dx * si + dy * co;
        b.a += w;
        if (b.lx !== undefined) (b.lx += b.x - TOUR.x - dx), (b.ly += b.y - TOUR.y - dy), (b.la += w);
        place(b);
      }
    },
    zeni(F) {
      const E = X.E();
      if (F < 1) return [TOUR.x, TOUR.y + 1, E.tb.v * 0.9 * Math.sin(E.t * 2.2), 0];
      const u = doux((F - 1) / 3);
      return [TOUR.x + Math.sin(u * TAU) * 60, lerp(TOUR.y, X.repos(236), u), Math.sin(F * 2.4) * 0.14 * u, 0];
    },
    fond() {
      const E = X.E(),
        t = E.tb,
        f = cl(t.v / 0.26);
      /* l'eau qui tourne : de longs traits doux, de plus en plus rares */
      c.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const r = 52 + (i % 3) * 38 + 10 * Math.sin(i * 1.7),
          a = t.a * (1.7 - (i % 3) * 0.28) * 3 + i * 0.7 + rnd(i) * 6,
          l = 0.5 + rnd(i + 4) * 0.5;
        c.strokeStyle = "#e6fffb";
        /* un seul trait en spirale, plus épais au milieu */
        for (const [d, q, w] of [[0, 0.2, 2], [0.16, 0.26, 3]]) {
          c.globalAlpha = q * f;
          c.lineWidth = w;
          c.beginPath();
          for (let j = 0; j <= 14; j++) {
            const z = lerp(d, 1 - d, j / 14),
              e = a + z * l * 1.5,
              R = r + z * 14;
            c.lineTo(TOUR.x + Math.cos(e) * R, TOUR.y + Math.sin(e) * R);
          }
          c.stroke();
        }
      }
      c.globalAlpha = 1;
      if (!(E.fini >= 1)) {
        const [x, y, r] = this.zeni(E.fini);
        halo(c, x, y, 58, "#e8fff6", 0.4);
        if (!E.fini) E.zf = t.u > 0.7 ? "n" : (E.t % 5 < 0.8 ? "c" : "oh");
        X.unZeni(x, y + 5, 0.9, r);
        bulle(c, x, y, TOUR.r + 1);
      }
    },
    devant() {
      const F = X.E().fini;
      if (F >= 1) {
        const [x, y, r] = this.zeni(F);
        X.unZeni(x, y, 1, r, 0.5);
      }
    },
  };
  /* ---------- 11 : une bulle géante ; ce qu'on y lance reste dedans, puis elle emporte tout là-haut ---------- */
  const RB = 60;
  const bulleG = {
    neuve() {
      const E = X.E();
      /* quatre ou cinq lanternes, jusqu'à huit quand on joue vite */
      const n = L.voyages || 5,
        e = Math.min(40, 184 / (n - 1)),
        y0 = SOUFFLE.y0;
      SOUFFLE.L = Array.from({ length: n }, (_, i) => [(n < 6 ? 100 : 180 - ((n - 1) / 2) * e) + i * e, y0 + Math.abs((i - (n < 6 ? 2 : (n - 1) / 2)) * (e / 40)) * 1.5]);
      E.bg = { n: 0, G: null, att: 0.6, vol: [], L: SOUFFLE.L.map(() => 0) };
      MONDE.force = (b, h) => {
        const G = E.bg.G;
        if (!G || G.u < 1 || G.o) return;
        const dx = b.x - G.x,
          dy = b.y - G.y,
          d = Math.hypot(dx, dy) || 1;
        if (!b.dans) {
          if (d < RB * 0.72 && G.y - b.y < RB * 0.4 && !G.monte && b.age > 0.05) (b.dans = 1), (G.r = 1);
          return;
        }
        /* il reste dans la bulle, et suit ses mouvements */
        const m = RB - b.R * b.ech * 0.86;
        if (d > m) {
          b.x = G.x + (dx / d) * m;
          b.y = G.y + (dy / d) * m;
          const v = (b.vx * dx + b.vy * dy) / d;
          if (v > 0) (b.vx -= (v * dx) / d), (b.vy -= (v * dy) / d);
          b.colle = 0.12;
          reveille(b);
        }
      };
    },
    haut: () => MONDE.yV + Math.min(262, X.yL() - 150 - MONDE.yV),
    ou: () => X.E().bg.n / X.E().bg.L.length,
    fusion(k, x, y) {
      const E = X.E(),
        G = E.bg.G;
      if (E.nf === 2 && !E.bg.n) X.unefois("lum", "Lance dans la bulle : elle emporte tout là-haut.", 5);
      if (G && !G.o && Math.hypot(x - G.x, y - G.y) < RB + 10) (G.c += 1.4), (G.r = 1);
    },
    avance(dt) {
      const E = X.E(),
        g = E.bg;
      let G = g.G;
      if (!G && !E.fini && (g.att -= dt) <= 0) G = g.G = { x: 180, y: this.haut(), u: 0, c: 0, t: 0, r: 0, o: 0, p: rnd(g.n + 2) * TAU, monte: 0 };
      if (G) {
        G.t += dt;
        G.u = Math.min(1, G.u + dt / 1.4);
        G.r = Math.max(0, G.r - dt * 2);
        const D = CORPS.filter((b) => b.dans && !b.mort),
          x0 = G.x,
          y0 = G.y;
        if (G.o) {
          if ((G.o += dt / 0.4) > 1) (g.G = null), (g.att = 1.6);
        } else if (E.fini) {
          G.o = 0.001;
          for (const b of D) (b.dans = 0), (b.joie = 1), reveille(b);
          etincelles(G.x, G.y, 16, "#e6fbff", 110);
        } else if (!G.monte) {
          G.x = 180 + Math.sin(G.t * 0.34 + G.p) * 78 * doux(cl(G.t / 4));
          G.y = this.haut() + Math.sin(G.t * 0.9) * 4;
          /* pleine : quatre objets dedans, ou deux fusions ; elle n'attend jamais trop longtemps */
          if (G.u === 1 && D.length && (D.length + G.c >= (E.lent > 0.2 && E.tard > 0.7 ? 3 : 4) || G.t > 26 - 10 * cl(E.tard))) (G.monte = 0.001), Bruit.note(4, 0.05);
        } else {
          G.monte += dt;
          G.y -= 74 * doux(cl(G.monte / 0.8)) * dt;
          let bas = MONDE.yV + 30;
          for (const b of CORPS) if (!b.dans && b.age > 1 && Math.abs(b.x - G.x) < b.R + RB * 0.7) bas = Math.max(bas, b.y + b.R * 0.8);
          if (G.y - RB < bas - 14 || E.fini) {
            /* elle éclate tout doucement : ce qu'elle portait rejoint la pile, et une lanterne s'allume */
            G.o = 0.001;
            for (const b of D) (b.dans = 0), (b.joie = 1), reveille(b);
            etincelles(G.x, G.y - 20, 22, "#e6fbff", 120);
            Bruit.fleur(g.n);
            if (!E.fini && g.n < g.L.length) {
              g.vol.push({ x: G.x, y: G.y - 20, t: -0.1, i: g.n++ });
              /* on prend son temps : elle en allume deux */
              if (E.lent > 0.2 && E.tard > 0.7 && g.n < g.L.length - 1) g.vol.push({ x: G.x, y: G.y - 20, t: -0.4, i: g.n++ });
            }
          }
        }
        if (!G.o) for (const b of D) (b.x += G.x - x0), (b.y += G.y - y0), (b.px += G.x - x0), (b.py += G.y - y0), b.lx !== undefined && ((b.lx += G.x - x0), (b.ly += G.y - y0)), place(b);
      }
      for (const v of g.vol) {
        v.t += dt / 1.1;
        if (v.t < 1) continue;
        g.L[v.i] = 0.01;
        const r = g.L.filter((p) => !p).length;
        etincelles(...SOUFFLE.L[v.i], 10, "#ffe9a6", 60);
        Bruit.note(6 + v.i, 0.05);
        X.humeur(r > 2 ? "oh" : "ok", 1.8);
        X.fV.style.opacity = 1 - r / g.L.length;
        if (r === g.L.length - 1) X.unefois("une", "Une lanterne s’allume !", 3);
        if (r === 1) X.dis("Encore un voyage !", 2.8);
        if (!r) X.gagne();
      }
      g.vol = g.vol.filter((v) => v.t < 1);
      g.L = g.L.map((p) => (p ? Math.min(1, p + dt / 0.6) : 0));
    },
    zeni(F) {
      const y0 = MONDE.H - 92;
      if (F < 1.2) return [180, MONDE.yV + 262, 0, 0];
      const u = doux((F - 1.2) / 2.6);
      return [180, lerp(X.yL() + 40, X.repos(236), u), Math.sin(F * 2.4) * 0.14 * u, 0];
    },
    fond() {
      const E = X.E(),
        g = E.bg;
      /* les lanternes, accrochées sous la voûte par un fil */
      SOUFFLE.L.slice(0, g.L.length).forEach(([x, y], i) => lanterneP(c, x, y, g.L[i], E.t + i));
      const G = g.G;
      if (!G) return;
      const z = RB * doux(G.u) * (1 + G.o * 0.22 + 0.03 * Math.sin(G.r * PI));
      halo(c, G.x, G.y, z * 1.35, "#dff6ff", 0.34 * (1 - G.o));
    },
    devant() {
      const E = X.E(),
        g = E.bg,
        G = g.G;
      if (G) {
        const z = RB * doux(G.u) * (1 + G.o * 0.22 + 0.03 * Math.sin(G.r * PI));
        c.save();
        c.translate(G.x, G.y);
        c.scale(1 + 0.015 * Math.sin(E.t * 2), 1 - 0.015 * Math.sin(E.t * 2));
        bulle(c, 0, 0, z, 1 - G.o);
        c.restore();
      }
      for (const v of g.vol) if (v.t > 0) X.lueur(v, ...SOUFFLE.L[v.i]);
      if (E.fini >= 1.2) {
        const [x, y, r] = this.zeni(E.fini);
        X.unZeni(x, y, lerp(0.7, 1, doux((E.fini - 1.2) / 1.4)), r, 0.5);
      }
    },
  };
  /* ---------- 12 : la marée monte et descend, la pile avec elle ; la lumière réveille ce qui est à sa hauteur ---------- */
  const maree = {
    neuve() {
      const E = X.E();
      E.ma = { t: 0, F: FANAUX.map(([x, y], i) => ({ x, y, i, n: 0, on: 0, o: 0, sec: 0, col: ["#ff9fc6", "#ffc27a", "#9fd8ff", "#c9a8ff", "#ffe08a", "#8fe6c0"][i] })), bx: 0, p: null, prises: {}, vol: 0, der: -30 };
      MER.h = 0;
      MER.dy = 0;
    },
    ou: () => X.E().ma.F.reduce((a, f) => a + Math.min(X.ETAPES, f.n), 0) / (X.ETAPES * X.E().ma.F.length),
    reste: () => X.E().ma.F.filter((f) => !f.on).length,
    fusion() {
      if (X.E().nf === 1) X.unefois("lum", "La mer monte et descend, et ta lumière avec elle.", 4.8);
    },
    onde(o, r) {
      const E = X.E();
      for (const f of E.ma.F) {
        if (f.on || E.fini || o.vu.has(f) || Math.hypot(f.x - o.x, f.y - 8 - o.y) > r + 10) continue;
        o.vu.add(f);
        f.sec = 1;
        if ((f.n += E.lent > 0.2 && E.tard > 0.8 ? 2 : 1) < X.ETAPES) {
          Bruit.note(6, 0.035);
          continue;
        }
        f.on = 1;
        const q = this.reste();
        Bruit.fleur(E.ma.F.length - 1 - q);
        etincelles(f.x, f.y - 12, 10, f.col, 60);
        X.humeur(q > 3 ? "oh" : "ok", 1.6);
        X.fV.style.opacity = 1 - q / E.ma.F.length;
        if (q === 1) X.dis("Encore une anémone !", 2.8);
        if (!q) X.gagne();
      }
    },
    avance(dt) {
      const E = X.E(),
        m = E.ma;
      m.t += dt;
      const H = Math.max(24, Math.min(66, (X.yL() - 46 - MONDE.yV - 26) * 0.24)),
        but = E.fini ? 0 : H * (0.5 - 0.5 * Math.cos((m.t / 26) * TAU)),
        d = cl(but - MER.dy, -14 * dt, 14 * dt);
      MER.dy += d;
      if (d) {
        for (const p of PAROIS) (p[1] < MONDE.H + 100 && (p[1] += d)), (p[3] < MONDE.H + 100 && (p[3] += d));
        for (const b of CORPS)
          if (b.dort || b.colle > 0) {
            b.y += d;
            b.py += d;
            if (b.ly !== undefined) b.ly += d;
            place(b);
          }
      }
      this.peche(dt, d);
      for (const f of m.F) (f.o = vers(f.o, f.on ? 1 : (f.n / X.ETAPES) * 0.81, 4, dt)), (f.sec = Math.max(0, f.sec - dt * 1.6));
    },
    /* quand la mer descend, on pêche là-haut : la ligne vise un objet de la pile, qui tremble de plus en plus. Fusionné à temps, elle remonte
       vide ; sinon, hop, dans la barque. Jamais le plus gros, jamais deux marées de suite, et jamais quand la partie traîne */
    peche(dt, d) {
      const E = X.E(),
        m = E.ma;
      let p = m.p;
      const but = p && !p.fin ? cl(p.b.x - p.s * 32 - 180, -120, 120) : 0;
      m.bx = vers(m.bx, but, 1.1, dt);
      if (!p) {
        if (E.parti) m.der += dt;
        if (E.oisif > 6 || d >= 0 || MER.dy < 8 || E.fini || E.tard > 0.25 || E.lances < 5 || m.t - m.der < (m.vol ? 34 : 17) || E.vise || E.houle > 0 || E.fus.length) return;
        const max = Math.max(...CORPS.map((b) => b.k).filter((k) => k < 9)),
          C = CORPS.filter((b) => b.k > 0 && b.k < max && b.k < 6 && (b.dort || b.colle > 0) && b.fz === undefined && b.y < MONDE.yV + MER.dy + 120),
          /* d'abord un objet qu'on peut encore sauver : son pareil est dans la pile, dans la main ou à venir */
          G = C.filter((b) => b.k === E.tenu || b.k === E.suivant || b.k === E.reserve || CORPS.some((q) => q !== b && q.k === b.k)),
          b = (G.length ? G : C).sort((a, b) => a.y - a.k * 7 - b.y + b.k * 7)[0];
        if (!b || CORPS.length < 5) return;
        m.der = m.t;
        m.p = { b, t: 0, fin: 0, s: b.x < 180 ? -1 : 1, /* de quel côté il tient sa canne */ x: b.x, y: b.y - b.R * 0.7 };
        X.unefois("peche", "Ça pêche, là-haut ! Fusionne l’objet visé pour le garder.", 5);
        Bruit.note(3, 0.045);
        return;
      }
      /* personne ne joue : la ligne attend, elle ne prend rien */
      if (E.oisif < 6 || p.fin || p.o) p.t += dt;
      const perdu = p.b.mort || p.b.fz !== undefined || !CORPS.includes(p.b);
      if (!p.fin && !p.o && (perdu || E.fini)) {
        /* sauvé ! la ligne remonte vide, et on en rit là-haut */
        p.fin = 0.001;
        if (!E.fini) X.humeur("ok", 2), X.dis("Bien joué ! La ligne remonte vide.", 2.6), Bruit.note(7, 0.05);
        m.vol = 0;
      }
      if (p.fin) {
        if ((p.fin += dt / 1.2) > 1) m.p = null;
        return;
      }
      if (p.o) {
        const o = p.o;
        if ((o.t += dt / 1.5) >= 1) {
          m.prises[p.s] = o.k;
          m.p = null;
          X.humeur("ok", 2);
          Bruit.fleur(1);
        }
        return;
      }
      p.x = p.b.x;
      p.y = p.b.y - p.b.R * 0.62;
      p.b.joie = 1;
      /* il tire : seulement quand le doigt ne vise pas et que rien ne monte */
      if (p.t > 11 && !E.vise && !E.fus.length && (!E.vol || E.vol.age > 1.2)) {
        const b = p.b;
        b.mort = 1;
        X.oter(b);
        reveilleAutour(b.x, b.y, 80);
        p.o = { k: b.k, x: b.x, y: b.y, a: b.a, t: 0 };
        m.vol = 1;
        X.dis("Et hop, dans la barque !", 2.6);
        Bruit.note(2, 0.06);
      }
    },
    surface: (x) => MONDE.yV + 14 + MER.dy + Math.sin(x / 34 + X.E().t * 0.9) * 2.6 + Math.sin(x / 15 - X.E().t * 1.3) * 1,
    zeni(F) {
      const t = X.E().t;
      return [180 + Math.sin(t * 0.32) * 26 * (1 - cl(Math.abs(X.E().ma.bx) / 30)) + X.E().ma.bx, this.surface(180) - 21 + Math.sin(t * 1.1) * 1.2, Math.sin(t * 0.9) * 0.06, 0];
    },
    fond() {
      const E = X.E(),
        t = E.t,
        u = E.fini ? doux(E.fini / 3) : 0;
      /* le ciel, entre les deux falaises */
      c.save();
      c.beginPath();
      c.moveTo(12, -200);
      for (let x = 12; x <= 348; x += 8) c.lineTo(x, this.surface(x));
      c.lineTo(348, -200);
      c.closePath();
      const y1 = MONDE.yV + 14 + MER.dy,
        g = c.createLinearGradient(0, -40, 0, y1);
      g.addColorStop(0, "#7fb4ee");
      g.addColorStop(0.55, "#ffd9c0");
      g.addColorStop(1, "#ffb79c");
      c.fillStyle = g;
      c.fill();
      c.clip();
      halo(c, 268, y1 - 18, 90, "#fff2c4", 0.9);
      rond(c, 268, y1 - 12, 15);
      c.fillStyle = "#fffbe4";
      c.fill();
      c.fillStyle = "rgba(255,255,255,.55)";
      for (const [x, y, s] of [[70, 20, 1], [208, 6, 0.8], [330, 34, 0.7]]) {
        const X0 = ((x + t * 2) % 420) - 30;
        for (const [a, b, r] of [[-16, 3, 9], [0, -2, 13], [16, 3, 10]]) ell(c, X0 + a * s, y + 40 + b * s, r * s * 1.3, r * s * 0.72), c.fill();
      }
      c.restore();
      const [x, y, r] = this.zeni(E.fini);
      barqueG(c, x, y, r, () => {
        /* ce qu'on a pêché est posé dans la barque, à côté */
        for (const i of [-1, 1]) E.ma.prises[i] >= 0 && dessineObjet(c, E.ma.prises[i], i * 25, 0, 9.5 / OBJ[E.ma.prises[i]].r, { ...REPOS, t: t + i, joie: 0.6 });
        /* il pêche tranquille, et rit de sa prise */
        const f = E.zf,
          p = E.ma.p;
        if (p && !E.fini && f !== "c") E.zf = p.o || p.fin ? "ok" : "n";
        X.unZeni(0, -3, 0.72, 0);
        E.zf = f;
      });
      this.ligne(x, y);
      /* la surface : une ligne claire, et l'eau plus lumineuse juste dessous */
      c.save();
      c.beginPath();
      for (let x = 12; x <= 348; x += 6) c[x > 12 ? "lineTo" : "moveTo"](x, this.surface(x));
      c.lineWidth = 3;
      c.lineJoin = "round";
      c.strokeStyle = "rgba(255,255,255,.85)";
      c.stroke();
      c.lineTo(348, y1 + 46);
      c.lineTo(12, y1 + 46);
      c.closePath();
      const e = c.createLinearGradient(0, y1, 0, y1 + 46);
      e.addColorStop(0, "rgba(255,240,214,.42)");
      e.addColorStop(1, "rgba(255,240,214,0)");
      c.fillStyle = e;
      c.fill();
      c.restore();
      for (const f of E.ma.F) {
        if (!f.on && !E.fini) halo(c, f.x, f.y - 8, 18 + 3 * Math.sin(t * 1.8 + f.i), "#ffffff", 0.24);
        anemoneC(c, f.x, f.y, f.o, Math.sin(t * 0.7 + f.i) * 0.4, t, f.col, f.sec);
      }
    },
    /* la canne, la ligne et l'hameçon ; derrière la pile, jamais devant un visage */
    ligne(x, y) {
      const E = X.E(),
        p = E.ma.p;
      if (!p) return;
      const u = p.fin ? 1 - doux(p.fin) : p.o ? 1 : doux(cl((p.t - 0.7) / 1.6)),
        tire = p.o || p.fin ? 0 : cl((p.t - 6) / 5),
        a = cl(p.t * 2) * (p.fin ? cl((1 - p.fin) * 3) : 1),
        s = p.s,
        bx = x + s * 30,
        by = y - 25 + tire * 3 + Math.sin(E.t * 9) * tire * 1.4,
        [ox, oy] = p.o ? this.prise(p.o, x, y) : [p.x, p.y],
        hx = lerp(bx, ox, u),
        hy = lerp(by + 6, p.o ? oy - OBJ[p.o.k].r * 0.5 : oy, u);
      c.save();
      c.globalAlpha *= a;
      trait(c, [x + s * 11, y - 1, x + s * 20, y - 21, bx, by], 2.6, "#8a5a3c");
      trait(c, [x + s * 11, y - 1, x + s * 20, y - 21, bx, by], 1, "#d8a970");
      trait(c, [bx, by, lerp(bx, hx, 0.5) + 3 * (1 - tire), lerp(by, hy, 0.5), hx, hy], 1.3, "rgba(255,255,255,.95)");
      /* le petit flotteur, à la surface */
      if (u > 0.4 && !p.o) {
        const fy = this.surface(lerp(bx, hx, 0.4)) - 1 + tire * 2 * Math.sin(E.t * 9);
        rond(c, lerp(bx, hx, 0.4), fy, 3.4);
        c.fillStyle = "#ff7a6c";
        c.fill();
      }
      if (!p.o) trait(c, [hx, hy - 2, hx + 0.4, hy + 5, hx - 3, hy + 5.4, hx - 5.4, hy + 5, hx - 5, hy + 1.6], 1.7, "#e8eef8");
      c.restore();
      /* l'objet visé luit, de plus en plus */
      if (!p.o && !p.fin && u > 0.6) halo(c, p.b.x, p.b.y, p.b.R * (1.6 + 0.12 * Math.sin(E.t * (3 + 4 * tire))), "#ffe08a", 0.55 + 0.4 * tire);
    },
    prise: (o, x, y) => {
      const u = doux(o.t);
      return [lerp(o.x, x + X.E().ma.p.s * 25, u), lerp(o.y, y - 2, u) - Math.sin(u * PI) * 44];
    },
    devant() {
      const E = X.E(),
        p = E.ma.p;
      if (!p || !p.o) return;
      const o = p.o,
        [x, y] = this.zeni(0),
        [a, b] = this.prise(o, x, y);
      dessineObjet(c, o.k, a, b, lerp(1, 9.5 / OBJ[o.k].r, doux(o.t)), { ...REPOS, t: E.t, joie: 0.4 }, lerp(o.a, 0, doux(o.t)));
    },
  };
  /* ---------- 13 : l'ermite cherche une nouvelle maison ; il essaie tout ce qu'on fabrique, et échange deux objets de place ---------- */
  const ESSAIS = { 2: "Aïe, ça pique ! Autre chose ?", 3: "Un peu mou… Autre chose ?", 5: "Beaucoup trop rond !", 4: "Pas mal ! Il hésite encore." };
  const ermite = {
    neuve() {
      const E = X.E();
      E.he = { K: (L.maisons || [2, 3, 4]).map((k) => ({ k, pris: 0 })), vol: null, porte: 0, ech: null, att: 16, saute: 0 };
      COQUE.k = -1;
    },
    ou: () => X.E().he.K.filter((s) => s.pris).length / X.E().he.K.length,
    veut: () => X.E().he.K.find((s) => !s.pris),
    fusion(k, x, y) {
      const E = X.E(),
        h = E.he,
        s = this.veut();
      if (E.fini || !s) return;
      if ((k === s.k || (k > s.k && E.tard > 0)) && !h.vol && h.porte <= 0) {
        s.pris = 1;
        /* on prend son temps : une maison de moins à essayer, parmi celles qu'il n'a pas encore imaginées */
        if (E.lent > 0.2 && E.tard > 0.7 && h.K.filter((q) => !q.pris).length > 2) h.K.pop();
        h.vol = { x, y, t: -0.35, s };
      } else if (E.nf === 1) X.unefois("lum", "Fabrique la maison qu’il imagine.", 4.6);
    },
    avance(dt) {
      const E = X.E(),
        h = E.he;
      h.porte = Math.max(0, h.porte - dt);
      h.saute = Math.max(0, h.saute - dt);
      if (h.vol && (h.vol.t += dt / 0.9) >= 1) {
        const s = h.vol.s,
          r = h.K.filter((q) => !q.pris).length;
        h.vol = null;
        COQUE.k = s.k;
        h.saute = 0.8;
        etincelles(...this.ici().slice(0, 2), 14, "#ffe39a", 80);
        Bruit.fleur(h.K.length - r);
        X.fV.style.opacity = 1 - r / h.K.length;
        X.humeur(r ? "oh" : "ok", 2.4);
        if (r) (h.porte = 2.8), X.dis(ESSAIS[s.k], 3.4);
        else X.gagne();
      }
      this.echange(dt);
    },
    /* de temps en temps, il descend de sa niche, prend deux objets dans ses pinces et les échange, pour que deux pareils se rejoignent.
       q.t : 0 à 1,5 il descend ; 1,5 à 2,1 il tend les bras ; 2,1 à 3,6 il échange ; 3,6 à 4,4 il est content ; puis il remonte.
       Jamais pendant qu'on vise ou qu'on lance : il attend, et s'il attend trop, il rentre */
    echange(dt) {
      const E = X.E(),
        h = E.he,
        libre = !E.vise && E.houle <= 0 && !E.fus.length && E.t - (E.vol ? E.vol.ne0 || 0 : 0) > 1.1;
      if (E.vol && E.vol.ne0 === undefined) E.vol.ne0 = E.t;
      let q = h.ech;
      if (!q) {
        if (E.fini || h.vol || h.porte > 0 || E.oisif > 6 || (h.att -= dt) > 0 || !libre) return;
        q = h.ech = this.trouve();
        h.att = q ? 27 : 3;
        if (q && this.vus < 3) X.dis("L’ermite échange deux objets de place.", 4);
        if (q) st.set("fge:erm", ++this.vus);
        return;
      }
      const perdu = (b) => b.mort || b.fz !== undefined || !CORPS.includes(b),
        t0 = q.t;
      if (q.t < 2.1 && (perdu(q.A) || perdu(q.B) || E.fini || q.pause > 5)) q.fin = q.fin || 1;
      if (q.fin) {
        /* il rentre, sans rien prendre */
        q.t = Math.max(q.t, 4.4);
      } else if (q.t >= 1.4 && q.t < 2.1 && !libre) return void ((q.pause = (q.pause || 0) + dt), (q.t = Math.max(1.4, q.t - dt * 2)));
      q.t += dt;
      if (q.t > 2.1 && q.t < 4.4 && !q.fait) {
        if (!q.d) {
          /* celui qui arrive se pose juste contre son pareil */
          const { A, B, M } = q,
            d = Math.hypot(B.x - M.x, B.y - M.y) || 1,
            r = (OBJ[M.k].r + OBJ[A.k].r) * 0.88;
          q.d = [A.x, A.y, B.x, B.y, cl(M.x + ((B.x - M.x) / d) * r, 14 + A.R, 346 - A.R), M.y + ((B.y - M.y) / d) * r];
          Bruit.note(5, 0.05);
        }
        const u = doux((q.t - 2.1) / 1.5),
          [ax, ay, bx, by, fx, fy] = q.d,
          l = Math.sin(u * PI) * 30;
        for (const [b, x0, y0, x1, y1, z] of [[q.A, ax, ay, fx, fy, 1], [q.B, bx, by, ax, ay, 0.2]]) {
          b.x = b.px = lerp(x0, x1, u);
          b.y = b.py = lerp(y0, y1, u) + l * z;
          b.vx = b.vy = 0;
          b.dort = false;
          b.repos = 0;
          b.passe = 1;
          place(b);
        }
        if (u >= 1) {
          q.fait = 1;
          for (const b of [q.A, q.B]) (b.passe = 0), (b.joie = 1), reveille(b);
          reveilleAutour(q.A.x, q.A.y, 50);
          reveilleAutour(q.B.x, q.B.y, 50);
          etincelles(q.A.x, q.A.y, 8, "#ffe39a", 60);
        }
      }
      if (q.t >= 5.9) h.ech = null;
    },
    vus: +st.get("fge:erm", 0) || 0,
    /* où il est : dans sa niche, ou en balade ; [x, y, 0 à 1 = sorti] */
    ici() {
      const E = X.E(),
        q = E.he.ech,
        s = this.veut(),
        x = FETE.x + (s && !E.fini ? 12 : 0),
        y = FETE.y - 18;
      if (!q) return [x, y, 0];
      const u = q.t < 4.4 ? doux(q.t / 1.4) : 1 - doux((q.t - 4.4) / 1.4);
      /* il passe devant le bord de sa niche, puis se laisse couler jusqu'aux deux objets */
      return [lerp(x, q.x, doux(u * 1.1)) + Math.sin(u * PI) * (q.x < x ? 14 : -14), lerp(y, q.y, u) + Math.sin(E.t * 2.4) * 2 * u, u];
    },
    trouve() {
      const C = CORPS.filter((b) => b.k < 6 && b.fz === undefined && b.age > 1.5 && b.ech === 1 && (b.dort || b.colle > 0)),
        pres = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < a.R + b.R + 5;
      let M = null;
      for (const A of C)
        for (const Z of C)
          if (A.id < Z.id && A.k === Z.k && !pres(A, Z))
            for (const B of C) {
              /* B touche A : si Z prend la place de B, les deux pareils se rejoignent */
              if (B === A || B === Z || !pres(A, B) || Math.abs(OBJ[B.k].r - OBJ[Z.k].r) > 11 || B.k === Z.k) continue;
              const d = Math.hypot(Z.x - B.x, Z.y - B.y);
              if (d < 230 && (!M || d < M.d2)) M = { A: Z, B, M: A, d2: d };
            }
      if (!M) return null;
      /* sa place : dans l'eau libre, sous les deux objets */
      M.x = cl((M.A.x + M.B.x) / 2, 58, 302);
      M.y = 0;
      for (const b of CORPS) if (Math.abs(b.x - M.x) < b.R + 26) M.y = Math.max(M.y, b.y + b.R);
      M.y = Math.max(M.y, M.A.y, M.B.y) + 44;
      M.t = 0;
      return M.y < X.yL() - 76 ? M : null;
    },
    zeni(F) {
      return [FETE.x, FETE.y - 18, 0, 0];
    },
    fond() {
      const E = X.E(),
        h = E.he,
        F = E.fini,
        s = this.veut(),
        saut = h.saute > 0 ? Math.abs(Math.sin(h.saute * 7)) * 6 : F ? Math.abs(Math.sin(F * 4)) * 4 * cl(3 - F) : 0;
      /* il attend au milieu ; à côté de lui, dans sa bulle, la maison qu'il imagine */
      if (!h.ech) {
        const [x, y] = this.ici();
        X.ombre(x, FETE.y - 1, 17);
        vedette(c, "hermite", x, y - saut, 0.98, F || h.saute > 0 ? "ok" : "n", Math.sin(E.t * 1.4) * 0.03, E.t);
      }
      if (s && !F && h.porte <= 0 && !h.vol && !h.ech) {
        const u = 1,
          bx = FETE.x - 33,
          by = FETE.y - 33 + Math.sin(E.t * 1.6) * 1.2;
        c.fillStyle = "#f4fbff";
        rond(c, bx + 21, by + 11, 2.6);
        c.fill();
        rond(c, bx, by, 17 * u);
        c.fill();
        dessineObjet(c, s.k, bx, by, 11.5 / OBJ[s.k].r, { ...REPOS, t: E.t, joie: 1 });
      }
      /* les deux qu'il va échanger : une lueur douce */
      const q = h.ech;
      if (q && !q.fin && q.t < 4) for (const b of [q.A, q.B]) halo(c, b.x, b.y, b.R + 18, "#fff0b0", 0.8 * doux((q.t - 0.7) / 0.7) * (1 - doux((q.t - 3.4) / 0.6)));
    },
    devant() {
      const E = X.E(),
        h = E.he,
        q = h.ech;
      if (q) {
        /* en balade : devant les objets, dans l'eau libre ; ses deux bras vont jusqu'à ce qu'il tient */
        const [x, y] = this.ici(),
          b = q.fin ? 0 : q.t < 2.1 ? doux((q.t - 1.5) / 0.6) : q.t < 3.6 ? 1 : 1 - doux((q.t - 3.6) / 0.5),
          P = "#f79a80";
        if (b > 0.02)
          for (const [o, s] of [[q.A, 0], [q.B, 1]]) {
            const d = o.x < x ? -1 : 1,
              x0 = x + d * 8,
              y0 = y + 2,
              L = Math.hypot(o.x - x0, o.y - y0) || 1,
              R = o.R * 0.84,
              X1 = lerp(x0, o.x - ((o.x - x0) / L) * R, b),
              Y1 = lerp(y0, o.y - ((o.y - y0) / L) * R, b),
              mx = (x0 + X1) / 2 + d * 10,
              my = (y0 + Y1) / 2 + 12;
            trait(c, [x0, y0, mx, my, X1, Y1], 6, fonce(P, 0.16));
            trait(c, [x0, y0 - 0.8, mx, my - 0.8, X1, Y1], 3.4, clair(P, 0.16));
            c.save();
            c.translate(X1, Y1);
            c.rotate(Math.atan2(o.y - Y1, o.x - X1) + PI / 2);
            pinceV(c, P, 0, 0, 6.4, 0, s ? 1 : -1);
            c.restore();
          }
        vedette(c, "hermite", x, y, 1, q.t > 3.5 && !q.fin ? "ok" : q.t > 1.2 ? "oh" : "n", Math.sin(E.t * 1.8) * 0.05, E.t);
      }
      if (h.vol && h.vol.t > 0) X.lueur(h.vol, this.ici()[0], this.ici()[1]);
    },
  };
  return { 10: tourbillon, 11: bulleG, 12: maree, 13: ermite };
}
/* une petite lanterne ronde en nacre, pendue à son fil ; o = allumée, de 0 à 1 */
function lanterneP(c, x, y, o, t) {
  const b = Math.sin(t * 1.1) * 0.06;
  c.save();
  c.translate(x, y);
  c.rotate(b);
  trait(c, [0, -2, 0.6, 5, 0, 12], 1.3, "rgba(230,240,255,.75)");
  if (o) halo(c, 0, 22, 34, "#ffe2a0", 0.85 * o);
  ell(c, 0, 22, 10.5, 11);
  const g = c.createRadialGradient(-3, 18, 1, 0, 22, 12);
  g.addColorStop(0, mix("#dfe6fb", "#fffdf0", o));
  g.addColorStop(0.6, mix("#a9b4e4", "#ffe4a4", o));
  g.addColorStop(1, mix("#7f8bcb", "#ffb96a", o));
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (const q of [-5, 0, 5]) trait(c, [q * 0.5, 10, q * 1.9, 22, q * 0.5, 34], 0.8, `rgba(90,80,140,${0.24 - 0.08 * o})`);
  c.restore();
  c.fillStyle = "#e9c27c";
  for (const q of [11.4, 32.4]) ell(c, 0, q, 4.6, 1.8), c.fill();
  c.restore();
}
/* la barque : une coque de noix, bien posée dans l'eau */
function barqueG(c, x, y, r, qui, e = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.save();
  qui();
  c.restore();
  c.scale(e, e);
  const g = c.createLinearGradient(0, 6, 0, 28);
  g.addColorStop(0, "#d79a5e");
  g.addColorStop(1, "#8a5434");
  c.beginPath();
  c.moveTo(-29, 7);
  c.quadraticCurveTo(0, 12.5, 29, 7);
  c.bezierCurveTo(27, 22, 15, 28, 0, 28);
  c.bezierCurveTo(-15, 28, -27, 22, -29, 7);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (const [a, b] of [[15, 0.25], [21, 0.2]]) trait(c, [-30, a - 3, 0, a + 3, 30, a - 3], 1.2, `rgba(70,34,20,${b})`);
  c.restore();
  trait(c, [-29, 7, 0, 12.5, 29, 7], 3, "#efbd82");
  c.restore();
}
