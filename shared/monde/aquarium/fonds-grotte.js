/* Décor de la Grotte abyssale : « La voûte » (choisie sur maquettes le 25 déc. 2026). Une vraie caverne : parois, voûte à
   stalactites sur quatre profondeurs, une seule lumière au loin, sol de roche. Remplace les dunes et le soleil d'avant.
   Contrairement aux autres thèmes (toiles posées en unités du monde), les parois sont calées sur les bords de l'écran :
   peindre(asp, sol) dessine chaque plan en unités d'écran au repos (hauteur 783, largeur 783 × asp ; sol(z) = ligne du sol, 0 à 1),
   et scene-3d.js (placeGrotte) pose chaque toile à sa profondeur. Une seule peinture : la nuit, chaque plan est teinté
   (teinte), rien n'est repeint. Les petites vies lumineuses sont des points 3D (lueurs), plus vives la nuit.
   AQGROTTE.vignette(g, W, H) : le même décor en 2D (boutique, adoption, profil, chemin des paliers).
   Le fond reste du paysage : aucune cheminée, aucun cristal ni champignon (décorations achetables). */
const AQGROTTE = (() => {
  const TAU = Math.PI * 2, HT = 783;
  const RNG = (a) => () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hx = (h) => (Array.isArray(h) ? h : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const mx = (a, b, k) => ((a = hx(a)), (b = hx(b)), a.map((v, i) => v + (b[i] - v) * k));
  const css = (c, al = 1) => `rgba(${hx(c).map((v) => Math.round(Math.max(0, Math.min(255, v)))).join()},${al})`;
  const cl = (x) => Math.max(0, Math.min(1, x));
  /* couleurs du jour ; F : clair → sombre, du plan le plus loin au plus proche */
  const C = {
    lum: "#c4fbf4", eau: "#4cc3d2", bord: "#b4fbf6", creux: "#03142a", clair: "#9beef0",
    F: [["#3a9cbb", "#1d6a91", "#124a70"], ["#22749a", "#124a70", "#0b3353"], ["#155377", "#0b3557", "#07243f"], ["#0c3757", "#072440", "#05182e"]],
  };
  /* les mêmes, la nuit : seulement pour calculer la teinte de chaque plan */
  const NUIT = [["#6f8cf0", "#26408f"], ["#2b4a9c", "#1a2f6e"], ["#22397f", "#14235a"], ["#1a2d6c", "#0e1a48"], ["#0f1a45", "#080f2c"]];
  const VIF = ["#7ffbea", "#9fe8ff", "#d5c0ff"];

  /* ---------- outils ---------- */
  const bruit = (s, n) => {
    const r = RNG(s), v = Array.from({ length: n }, () => r() * 2 - 1);
    return (t) => {
      t = (((t % 1) + 1) % 1) * n;
      const i = Math.floor(t), f = t - i, k = f * f * (3 - 2 * f);
      return v[i % n] * (1 - k) + v[(i + 1) % n] * k;
    };
  };
  const halo = (g, x, y, R, c, a, sy = 1) => {
    g.save();
    g.translate(x, y);
    g.scale(1, sy);
    const d = g.createRadialGradient(0, 0, 0, 0, 0, R);
    [[0, 1], [0.15, 0.76], [0.3, 0.5], [0.5, 0.22], [0.75, 0.06], [1, 0]].forEach(([p, k]) => d.addColorStop(p, css(c, a * k)));
    g.fillStyle = d;
    g.fillRect(-R, -R, 2 * R, 2 * R);
    g.restore();
  };
  /* contour fermé adouci */
  const lisse = (pts, p = new Path2D()) => {
    const L = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    p.moveTo(...m(pts[L - 1], pts[0]));
    for (let i = 0; i < L; i++) p.quadraticCurveTo(...pts[i], ...m(pts[i], pts[(i + 1) % L]));
    p.closePath();
    return p;
  };
  const galet = (r, x, y, rx, ry, rot = 0, irr = 0.16, n = 9) => {
    const a0 = r() * TAU, P = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * TAU) / n, k = 1 + (r() - 0.5) * 2 * irr, X = Math.cos(a) * rx * k, Y = Math.sin(a) * ry * k;
      P.push([x + X * c - Y * s, y + X * s + Y * c]);
    }
    return lisse(P);
  };
  /* bord d'une salle : ellipse carrée, voûte à stalactites (st), sol à stalagmites (sg) : [x 0–1, longueur, demi-largeur, pointe] */
  function ouverture(LG, o) {
    const n = bruit(o.s, o.n || 13), n2 = bruit(o.s + 1, 37), P = [], N = LG > 700 ? 960 : 480,
      pic = (t, p) => Math.pow(Math.max(0, 1 - Math.abs(t)), p), st = o.st.slice();
    /* écran large : des stalactites de plus entre les autres */
    if (LG > 460) {
      const r = RNG(o.s * 7), w = o.rx * 2 * LG;
      for (let i = 0, k = Math.round((w - 340) / 62); i < k; i++) st.push([o.cx - o.rx + o.rx * 2 * ((i + 0.2 + 0.6 * r()) / k), 24 + r() * r() * 96, 17 + r() * 13]);
    }
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU, c = Math.cos(a), s = Math.sin(a), k = 1 + o.b * n(i / N) + 0.018 * n2(i / N),
        x = o.cx * LG + o.rx * LG * Math.sign(c) * Math.pow(Math.abs(c), o.e) * k, f = cl(Math.abs(s) * 1.7 - 0.25);
      let y = o.cy * HT + (s < 0 ? o.rh : o.rb) * HT * Math.sign(s) * Math.pow(Math.abs(s), o.e) * k;
      if (s < 0) for (const [X, L, w] of st) y += L * pic((x - X * LG) / w, 2.3) * f;
      else for (const [X, L, w] of o.sg || []) y -= L * pic((x - X * LG) / w, 2) * f;
      P.push([x, y]);
    }
    return P;
  }

  /* ---------- peinture ---------- */
  /* asp = largeur / hauteur ; sol(z) = hauteur du sol à l'écran (0 en haut, 1 en bas) à la profondeur z ; net = pixels par unité ;
     dos(x) = où le sable s'arrête à l'écran, bosses comprises (la crête du fond le cache).
     Rend { plans : [{ c, x0, x1, y0, y1 (en écrans), z, teinte }], lueurs : [[x, y, z, taille, couleur, nuit]] } */
  function peindre(asp, sol, net = 1.25, marge = 1, dos = () => 1) {
    const LG = HT * asp, L = [0.55 * LG, 0.375 * HT], plans = [], lueurs = [];
    const plan = (i, z, dessin) => {
      /* marges : ce que la vue découvre en se déplaçant (AQVUE), moins loin en profondeur */
      const k = 18.5 / (10 - z), x0 = -(0.17 * k + 0.05) * marge, x1 = 1 - x0, y0 = -(0.34 * k + 0.06) * marge, y1 = Math.min(1.02, i ? sol(z) + 0.02 : Math.max(sol(z) + 0.06, sol(-20) + 0.02)),
        q = net * (i ? 1 : 0.7), c = document.createElement("canvas");
      c.width = Math.round((x1 - x0) * LG * q);
      c.height = Math.round((y1 - y0) * HT * q);
      const g = c.getContext("2d"), cadreG = [x0 * LG, y0 * HT, (x1 - x0) * LG, (y1 - y0) * HT], pose = (h, e) => (h.setTransform(e, 0, 0, e, -cadreG[0] * e, -cadreG[1] * e), (h.lineCap = h.lineJoin = "round"));
      pose(g, q);
      /* flou sans filtre (Safari n'en a pas) : dessiné en tout petit, agrandi */
      const flou = (f, h) => {
        const p = document.createElement("canvas"), e = Math.min(q, 1.7 / f);
        p.width = Math.ceil(cadreG[2] * e);
        p.height = Math.ceil(cadreG[3] * e);
        const m = p.getContext("2d");
        pose(m, e);
        h(m);
        g.imageSmoothingEnabled = !0;
        g.imageSmoothingQuality = "high";
        g.drawImage(p, cadreG[0], cadreG[1], p.width / e, p.height / e);
      };
      const trou = dessin(g, flou, cadreG, z), nx = 12, ny = 20, e = 4, m = document.createElement("canvas");
      /* cases de la toile qui ont de la peinture (ny lignes de nx) : la scène ne dessine pas les vides */
      m.width = nx * e;
      m.height = ny * e;
      const h2 = m.getContext("2d", { willReadFrequently: !0 });
      h2.setTransform(m.width / cadreG[2], 0, 0, m.height / cadreG[3], (-cadreG[0] * m.width) / cadreG[2], (-cadreG[1] * m.height) / cadreG[3]);
      h2.fillRect(...cadreG);
      if (trou) {
        h2.globalCompositeOperation = "destination-out";
        h2.fill(trou);
        h2.globalCompositeOperation = "source-over";
        h2.fillRect(cadreG[0], sol(z) * HT - (1 === i ? 100 : 30), cadreG[2], HT);
      }
      const A = h2.getImageData(0, 0, m.width, m.height).data, plein = (cx, cy) => {
        for (let y = Math.max(0, cy * e - 1); y < Math.min(m.height, (cy + 1) * e + 1); y++)
          for (let x = Math.max(0, cx * e - 1); x < Math.min(m.width, (cx + 1) * e + 1); x++) if (A[(y * m.width + x) * 4 + 3]) return !0;
      };
      /* pied de la roche fondu dans le sol : la scène ne teste pas la profondeur (le raccord ferait un escalier de pixels) */
      if (i) {
        const y = sol(z) * HT, h = 3 + i, d = g.createLinearGradient(0, y + h * 0.4, 0, y + h * 2);
        d.addColorStop(0, "rgba(0,0,0,0)");
        d.addColorStop(1, "#000");
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = d;
        g.fillRect(cadreG[0], y, cadreG[2], HT);
      }
      plans.push({ c, x0, x1, y0, y1, z, nx, ny, plein, teinte: teinte(i) });
    };
    /* roche autour d'une salle : éclairée par L, qui s'assombrit en s'éloignant */
    const cadre = (g, flou, K, P, o) => {
      const trou = lisse(P), [lx, ly] = L, q = g.createRadialGradient(lx, ly, o.R0 * HT, lx, ly, o.R * HT);
      o.c.forEach((c, i) => q.addColorStop(i / 2, css(c)));
      g.fillStyle = q;
      g.fillRect(...K);
      /* strates : grandes facettes douces, un bord clair côté lumière, un bord sombre de l'autre, sans contour */
      const r = RNG(o.s + 9), nf = Math.round(o.nf * Math.max(1, Math.min(2.4, LG / 420)));
      for (let i = 0; i < nf; i++) {
        const p = P[Math.floor(r() * P.length)], d = 8 + Math.pow(r(), 1.2) * 300, a = Math.atan2(p[1] - ly, p[0] - lx) + (r() - 0.5) * 0.5,
          x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d, w = (20 + r() * 40) * o.kf, h = w * (0.32 + r() * 0.3), v = cl(1 - d / 230),
          rot = Math.abs(Math.cos(a)) > 0.75 ? Math.PI / 2 + (r() - 0.5) * 0.35 : (r() - 0.5) * 0.4,
          f = galet(r, x, y, w, h, rot, 0.14, 8), D = Math.hypot(lx - x, ly - y) || 1, ex = ((lx - x) / D) * h, ey = ((ly - y) / D) * h, k = g.createLinearGradient(x + ex, y + ey, x - ex, y - ey);
        k.addColorStop(0, css(C.clair, 0.06 + 0.2 * v));
        k.addColorStop(0.42, css(C.clair, 0));
        k.addColorStop(0.55, css(C.creux, 0));
        k.addColorStop(1, css(C.creux, 0.3));
        g.fillStyle = k;
        g.fill(f);
      }
      /* lumière qui glisse sur le bord, floue puis nette, et s'éteint avec la distance */
      [[30, 0.32, 15], [9, 0.38, 5], [2, 0.5, 0]].forEach(([w, al, f]) => {
        const trait = (h) => {
          const s = h.createRadialGradient(lx, ly, 0, lx, ly, o.rR * HT), m = al * (o.kr || 1);
          s.addColorStop(0, css(C.bord, m));
          s.addColorStop(0.4, css(C.bord, m * 0.7));
          s.addColorStop(1, css(C.bord, 0));
          h.strokeStyle = s;
          h.lineWidth = w;
          h.stroke(trou);
        };
        f ? flou(f, trait) : trait(g);
      });
      /* on perce à la fin : bien plus rapide que de tout découper au fur et à mesure */
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "#000";
      g.fill(trou);
      g.globalCompositeOperation = "source-over";
      return trou;
    };
    /* pierres au pied d'une paroi, à moitié prises dans le sol */
    const eboulis = (g, z, s, x0, x1, n, k, c0, c1) => {
      const r = RNG(s), y0 = sol(z) * HT, T = [];
      for (let i = 0; i < n; i++) T.push([(x0 + (x1 - x0) * r()) * LG, (5 + Math.pow(r(), 2) * 17) * k]);
      T.sort((a, b) => b[1] - a[1]).forEach(([x, R]) => {
        const y = y0 - R * 0.12, f = galet(r, x, y, R * 1.2, R * 0.78, (r() - 0.5) * 0.3, 0.13, 8), d = L[0] < x ? -1 : 1, q = g.createLinearGradient(x + d * R * 0.7, y - R * 0.8, x - d * R * 0.7, y + R * 0.7);
        q.addColorStop(0, css(mx(c0, C.bord, 0.3)));
        q.addColorStop(0.4, css(c0));
        q.addColorStop(1, css(c1));
        g.fillStyle = q;
        g.fill(f);
      });
    };
    /* crête de roche au bout du sol : l'horizon n'est jamais une ligne droite */
    const crete = (g, K, y0) => {
      const n = bruit(17, 9), n2 = bruit(18, 31), h = (x) => Math.min(y0 - 15 - 9 * n((x - L[0]) / 420 + 0.3), dos(x / LG) * HT - 5) - 2.6 * n2((x - L[0]) / 420 + 0.3), p = new Path2D(), q = g.createLinearGradient(0, y0 - 18, 0, y0 + 10);
      p.moveTo(K[0], HT);
      for (let x = K[0]; x <= K[0] + K[2] + 3; x += 3) p.lineTo(x, h(x));
      p.lineTo(K[0] + K[2], HT);
      q.addColorStop(0, css(mx(C.F[1][0], C.F[1][1], 0.35)));
      q.addColorStop(1, css(C.F[2][1]));
      g.fillStyle = q;
      g.fill(p);
      g.save();
      g.clip(p);
      halo(g, L[0], y0 - 14, 150, C.eau, 0.42, 0.13);
      g.restore();
    };
    /* petites vies accrochées à la roche, en grappes : des points 3D, pas de la peinture */
    const vies = (P, z, s, n, k, choix) => {
      const r = RNG(s), B = P.filter(choix);
      for (let i = 0; i < n && B.length; i++) {
        const p = B[Math.floor(r() * B.length)], c = VIF[Math.floor(r() * r() * 3)], d = p[0] < LG / 2 ? -1 : 1;
        for (let j = 0; j < 3 + r() * 3; j++) lueurs.push([(p[0] + d * (5 + r() * 26)) / LG, (p[1] + (r() - 0.5) * 30) / HT, z, (0.8 + r() * 1.1) * k, c, 0]);
      }
    };
    const cotes = ([x, y]) => (x < 0.2 * LG || x > 0.8 * LG) && y > 0.16 * HT && y < 0.68 * HT;

    /* 0 · dehors : l'eau claire derrière l'ouverture, deux reliefs fondus et un banc minuscule */
    plan(0, -24, (g, flou, K) => {
      const q = g.createRadialGradient(...L, 0, ...L, 0.3 * HT);
      q.addColorStop(0, css(C.lum));
      q.addColorStop(0.35, css(mx(C.lum, C.eau, 0.45)));
      q.addColorStop(1, css(C.eau));
      g.fillStyle = q;
      g.fillRect(...K);
      [[0.05, 0.16, 7, 3], [0.1, 0.34, 11, 8]].forEach(([dy, k, n0, s]) => {
        const n = bruit(s, n0), y0 = L[1] + dy * HT, q2 = g.createLinearGradient(0, y0 - 20, 0, y0 + 90);
        q2.addColorStop(0, css(mx(C.lum, C.eau, 0.45 + k), 0.75));
        q2.addColorStop(1, css(C.eau, 0.9));
        g.fillStyle = q2;
        g.beginPath();
        g.moveTo(K[0], HT);
        for (let x = K[0]; x <= K[0] + K[2] + 3; x += 3) g.lineTo(x, y0 + n((x - L[0]) / 384 + 0.68) * 26);
        g.lineTo(K[0] + K[2], HT);
        g.fill();
      });
      const r = RNG(5);
      g.fillStyle = css(C.eau, 0.75);
      for (let i = 0; i < 13; i++) {
        const x = L[0] + (r() - 0.62) * 74, y = L[1] - 26 + (r() - 0.5) * 34, s = 2.6 + r() * 1.3;
        g.beginPath();
        g.ellipse(x, y, s, s * 0.45, 0, 0, TAU);
        g.moveTo(x - s * 0.7, y);
        g.lineTo(x - s * 1.7, y - s * 0.5);
        g.lineTo(x - s * 1.7, y + s * 0.5);
        g.fill();
      }
      halo(g, ...L, 0.36 * HT, C.lum, 0.14);
    });
    /* 1 · paroi du fond, percée */
    const P1 = ouverture(LG, { s: 4, cx: 0.55, cy: 0.383, rx: 0.2, rh: 0.15, rb: Math.max(0.3, sol(-20) - 0.323), e: 0.86, b: 0.1, st: [[0.44, 26, 22], [0.52, 44, 20], [0.6, 20, 18], [0.67, 34, 20]] });
    plan(1, -20, (g, flou, K) => {
      const t = cadre(g, flou, K, P1, { s: 4, R0: 0.08, R: 0.62, c: C.F[0], rR: 0.42, nf: 46, kf: 0.7 });
      g.globalCompositeOperation = "source-atop";
      halo(g, ...L, 0.36 * HT, C.lum, 0.3);
      g.globalCompositeOperation = "source-over";
      crete(g, K, Math.min(sol(-20) * HT, sol(-21.3) * HT + 4));
      return t;
    });
    /* 2 · deuxième salle ; son seuil de roche cache le bout du sol */
    const seuil = sol(-15.5) + 0.002, P2 = ouverture(LG, { s: 11, cx: 0.51, cy: 0.41, rx: 0.36, rh: 0.235, rb: seuil - 0.41, e: 0.8, b: 0.1, st: [[0.2, 58, 30], [0.29, 92, 26], [0.36, 38, 20], [0.47, 30, 24], [0.7, 46, 24], [0.79, 86, 28], [0.86, 40, 22]], sg: [[0.16, 70, 40], [0.23, 30, 24]] });
    plan(2, -15.5, (g, flou, K, z) => {
      const t = cadre(g, flou, K, P2, { s: 11, R0: 0.16, R: 0.66, c: C.F[1], rR: 0.5, nf: 70, kf: 0.95 });
      g.save();
      g.globalCompositeOperation = "source-atop";
      halo(g, ...L, 0.42 * HT, C.eau, 0.2);
      g.restore();
      eboulis(g, z, 12, 0.13, 0.34, 9, 0.75, C.F[1][1], C.F[1][2]);
      eboulis(g, z, 13, 0.7, 0.9, 9, 0.75, C.F[1][1], C.F[1][2]);
      return t;
    });
    /* 3 · piliers et parois proches */
    const P3 = ouverture(LG, { s: 23, cx: 0.5, cy: 0.44, rx: 0.475, rh: 0.28, rb: 0.42, e: 0.72, b: 0.075, st: [[0.07, 120, 40], [0.17, 66, 24], [0.335, 40, 26], [0.6, 34, 22], [0.665, 72, 24], [0.9, 150, 38], [0.98, 70, 26]], sg: [[0.93, 74, 40], [0.84, 34, 20], [0.02, 60, 40]] });
    plan(3, -12, (g, flou, K, z) => {
      const t = cadre(g, flou, K, P3, { s: 23, R0: 0.2, R: 0.72, c: C.F[2], rR: 0.58, nf: 90, kf: 1.15 });
      eboulis(g, z, 3, -0.05, 0.27, 15, 1, C.F[2][0], C.F[2][2]);
      eboulis(g, z, 4, 0.76, 1.05, 14, 1, C.F[2][0], C.F[2][2]);
      return t;
    });
    vies(P3, -11.9, 31, 9, 1, cotes);
    /* 4 · la voûte juste au-dessus de nous */
    const P4 = ouverture(LG, { s: 37, cx: 0.5, cy: 0.46, rx: 0.565, rh: 0.335, rb: 0.45, e: 0.62, b: 0.05, st: [[0.02, 150, 46], [0.125, 88, 26], [0.25, 40, 28], [0.44, 52, 26], [0.52, 26, 18], [0.8, 96, 32], [0.975, 196, 48]], sg: [[1.02, 110, 60], [-0.04, 130, 62]] });
    plan(4, -9.7, (g, flou, K, z) => {
      const t = cadre(g, flou, K, P4, { s: 37, R0: 0.28, R: 0.8, c: C.F[3], rR: 0.62, kr: 0.8, nf: 110, kf: 1.4 });
      plafond(g, K);
      eboulis(g, z, 7, -0.12, 0.12, 9, 1.25, C.F[3][0], C.F[3][2]);
      eboulis(g, z, 8, 0.88, 1.12, 9, 1.25, C.F[3][0], C.F[3][2]);
      return t;
    });
    vies(P4, -9.6, 41, 10, 1.25, cotes);
    /* le plafond, qu'on découvre en remontant : deux ourlets de roche dans l'ombre, l'un derrière l'autre */
    function plafond(g, K) {
      [[-0.12, 0.8], [0.035, 1]].forEach(([Y, k], rang) => {
        const r = RNG(53 + rang), n1 = bruit(61 + rang, 9), w0 = 420, S = [], p = new Path2D(), bas = [];
        for (let x = K[0] - 20; x < K[0] + K[2] + 20; x += 20 + r() * 34) S.push([x, (12 + r() * r() * 62) * k, 9 + r() * 12]);
        for (let x = K[0]; x <= K[0] + K[2] + 2; x += 2) {
          let y = Y * HT + 20 * n1(x / w0 + 0.4);
          for (const [X, l, w] of S) y += l * Math.pow(Math.max(0, 1 - Math.abs(x - X) / w), 2.2);
          bas.push([x, y]);
        }
        const y0 = Y * HT - 70, y1 = Y * HT + 50, q = g.createLinearGradient(0, y0, 0, y1);
        q.addColorStop(0, css(C.F[3][1], 0));
        q.addColorStop(0.55, css(mx(C.F[3][0], C.F[2][0], 0.35), 0.75));
        q.addColorStop(1, css(mx(C.F[3][0], C.F[2][0], 0.8)));
        p.moveTo(K[0], y0);
        bas.forEach(([x, y]) => p.lineTo(x, y));
        p.lineTo(K[0] + K[2], y0);
        /* l'ombre portée de l'ourlet sur la roche derrière lui */
        const o = g.createLinearGradient(0, y0, 0, y1);
        o.addColorStop(0, css(C.creux, 0));
        o.addColorStop(0.6, css(C.creux, 0.3));
        g.fillStyle = o;
        g.save();
        g.translate(0, 9);
        g.fill(p);
        g.restore();
        g.fillStyle = q;
        g.fill(p);
        g.strokeStyle = css(C.bord, 0.2);
        g.lineWidth = 1.6;
        g.beginPath();
        bas.forEach(([x, y]) => g.lineTo(x, y - 0.6));
        g.stroke();
      });
    }
    {
      const r = RNG(59), n = Math.round(6 * Math.max(1, asp / 0.5));
      for (let i = 0; i < n; i++) {
        const x = -0.05 + (1.1 * (i + r())) / n, y = -0.27 + r() * 0.36, c = VIF[Math.floor(r() * r() * 3)];
        for (let j = 0; j < 4 + r() * 4; j++) lueurs.push([x + ((r() - 0.5) * 46) / LG, y + ((r() - 0.5) * 30) / HT, -9.6, (0.8 + r()) * 1.2, c, 0]);
      }
      /* plancton de la nuit, à mi-eau */
      const m = Math.round(26 * Math.max(1, Math.min(2.4, asp / 0.5)));
      for (let i = 0; i < m; i++) lueurs.push([r() * 1.2 - 0.1, 0.24 + r() * 0.44, -10 - r() * 5, 0.7 + r() * 0.8, VIF[Math.floor(r() * r() * 3)], 1]);
    }
    return { plans, lueurs, lumiere: [L[0] / LG, L[1] / HT] };
  }
  /* teinte de nuit d'un plan (valeurs linéaires, à multiplier à la peinture du jour) */
  const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  function teinte(i) {
    const J = i ? C.F[i - 1] : [C.lum, C.eau], N = NUIT[i];
    /* le rouge est réduit : sur les bords clairs, il virerait au mauve */
    return [i ? 0.42 : 0.85, i ? 1.1 : 0.95, 1].map((q, k) => (q * (lin(hx(N[0])[k]) + lin(hx(N[1])[k]))) / (lin(hx(J[0])[k]) + lin(hx(J[1])[k])));
  }

  /* ---------- sol : roche usée, raccordable (grandes plaques fondues, peu de contraste) ---------- */
  function tuile() {
    const n = 512, c = document.createElement("canvas"), r = RNG(7), d1 = mx(C.F[2][1], "#5a6b7c", 0.22), d2 = mx(C.F[3][0], "#48586a", 0.18);
    c.width = c.height = n;
    const g = c.getContext("2d");
    g.fillStyle = css(C.F[3][1]);
    g.fillRect(0, 0, n, n);
    const tous = (x, y, R, f) => {
      for (const dx of [-n, 0, n])
        for (const dy of [-n, 0, n])
          if (!(x + dx + R < 0 || x + dx - R > n || y + dy + R < 0 || y + dy - R > n)) {
            g.save();
            g.translate(x + dx, y + dy);
            f();
            g.restore();
          }
    };
    for (let i = 0; i < 26; i++) {
      const x = r() * n, y = r() * n, R = 50 + r() * 80, q = r() < 0.5 ? d1 : C.creux;
      tous(x, y, R, () => halo(g, 0, 0, R, q, 0.4, 0.6));
    }
    for (let i = 0; i < 74; i++) {
      const x = r() * n, y = r() * n, R = i < 24 ? 34 + r() * 40 : 9 + r() * 20, f = galet(r, 0, 0, R * 1.25, R * 0.62, (r() - 0.5) * 0.3, 0.2, 8), k = r();
      tous(x, y, R * 1.6, () => {
        const q = g.createLinearGradient(0, -R * 0.62, 0, R * 0.62);
        q.addColorStop(0, css(mx(d1, C.clair, 0.2 + 0.1 * k), 0.75));
        q.addColorStop(0.35, css(mx(d1, d2, k), 0.6));
        q.addColorStop(1, css(C.creux, 0.45));
        g.fillStyle = css(C.creux, 0.3);
        g.save();
        g.translate(1, R * 0.12 + 2);
        g.fill(f);
        g.restore();
        g.fillStyle = q;
        g.fill(f);
      });
    }
    for (let i = 0; i < 500; i++) {
      g.fillStyle = css(r() < 0.5 ? C.creux : C.clair, 0.25);
      g.beginPath();
      g.arc(r() * n, r() * n, 0.6 + r() * 1.2, 0, TAU);
      g.fill();
    }
    return c;
  }

  /* ---------- le même décor en 2D, sans la scène ---------- */
  function vignette(g, W, H) {
    const asp = W / H, th = Math.atan2(2.6, 10), sn = Math.sin(th), cs = Math.cos(th), tf = Math.tan(((45 / Math.min(1.7, Math.sqrt(Math.max(1, asp)))) / 2) * (Math.PI / 180)),
      n = -0.4, sy = 2.2 + (-18.5 * (sn - n * cs)) / (cs + n * sn),
      sol = (z) => {
        const dy = sy - 2.2, dz = z - 10;
        return (1 - (dy * cs - dz * sn) / ((-dy * sn - dz * cs) * tf)) / 2;
      },
      D = peindre(asp, sol, Math.max(0.5, H / HT), 0.2), r = RNG(3), ys = sol(-20) * H + 1;
    const pose = (P) => g.drawImage(P.c, P.x0 * W, P.y0 * H, (P.x1 - P.x0) * W, (P.y1 - P.y0) * H);
    pose(D.plans[0]);
    const q = g.createLinearGradient(0, ys, 0, H);
    q.addColorStop(0, css(C.F[1][1]));
    q.addColorStop(0.3, css(C.F[2][1]));
    q.addColorStop(1, css(C.F[3][1]));
    g.fillStyle = q;
    g.fillRect(0, ys, W, H - ys);
    for (let i = 0; i < 46; i++) {
      const t = Math.pow((i + r()) / 46, 1.3), y = ys + (H - ys) * (0.06 + 0.94 * t), w = H * (0.03 + 0.12 * t) * (0.6 + r()), f = galet(r, r() * W, y, w, w * (0.1 + 0.14 * t), 0, 0.2, 8), k = g.createLinearGradient(0, y - w * 0.2, 0, y + w * 0.2);
      k.addColorStop(0, css(C.clair, 0.16));
      k.addColorStop(0.5, css(C.F[2][0], 0.2));
      k.addColorStop(1, css(C.creux, 0.4));
      g.fillStyle = k;
      g.fill(f);
    }
    halo(g, D.lumiere[0] * W, sol(-10) * H, H * 0.3, C.eau, 0.3, 0.3);
    D.plans.slice(1).forEach(pose);
    D.lueurs.forEach(([x, y, , s, c, nuit]) => {
      if (nuit) return;
      const R = (s * H) / HT;
      halo(g, x * W, y * H, R * 6, c, 0.3);
      g.fillStyle = css(mx(c, "#ffffff", 0.6), 0.9);
      g.beginPath();
      g.arc(x * W, y * H, Math.max(0.5, R), 0, TAU);
      g.fill();
    });
  }
  return { peindre, tuile, vignette, eau: C.eau, brume: C.F[1][1], brumeNuit: NUIT[2][1] };
})();
/* le thème, au format des autres (fonds-themes.js) : pas de toile en unités du monde, la caverne est peinte par placeGrotte */
window.AQFOND && (AQFOND.abysses = () => ({ plans: [], grotte: AQGROTTE, tuile: AQGROTTE.tuile(), brouillard: [15, 34] }));
