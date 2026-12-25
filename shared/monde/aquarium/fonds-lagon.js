/* Le Lagon, « À fleur d'eau » (choisi sur maquette le 25 déc. 2026) : l'île et ses palmiers au-dessus de la surface, l'eau turquoise
   dessous, la grande pente de sable en vrai relief (rides, creux, grain) au lieu de lignes. Peint par fonds-ecran.js.
   haut : les poissons restent sous la ligne d'eau. */
{
  const palme = (O, Z) => {
    const { u, RNG, css, mx, TAU } = O;
    /* une palme : nervure courbe, folioles qui retombent */
    const feuille = (g, r, x, y, a, L, c, c2) => {
      const n = 15,
        gx = Math.cos(a) * L,
        gy = Math.sin(a) * L * 0.75,
        P = (t) => [x + gx * t, y + gy * t + L * 0.62 * t * t];
      for (let i = 1; i <= n; i++) {
        const t = i / n,
          [px, py] = P(t),
          l = L * 0.42 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.16)),
          s = Math.sign(gx) || 1;
        [1, -1].forEach((k) => {
          g.fillStyle = css(k > 0 ? c2 : c);
          g.beginPath();
          const ex = px + s * l * 0.52,
            ey = py + l * (k > 0 ? 0.95 : 0.22);
          g.moveTo(px - L * 0.03, py);
          g.quadraticCurveTo(px + s * l * 0.42, py + l * (k > 0 ? 0.28 : -0.16), ex, ey);
          g.quadraticCurveTo(px + s * l * 0.12, py + l * (k > 0 ? 0.5 : 0.1), px + L * 0.035, py + 0.5 * u);
          g.fill();
        });
      }
      g.strokeStyle = css(mx(c, "#fff4c4", 0.25));
      g.lineWidth = L * 0.03;
      g.beginPath();
      for (let t = 0; t <= 1; t += 0.1) g.lineTo(...P(t));
      g.stroke();
    };
    return (g, s, x, y, h, pench, C) => {
      const r = RNG(s),
        n = 16,
        A = [],
        B = [],
        T = (t) => [x + pench * h * (0.25 * t + 0.75 * t * t), y - h * t];
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          [X, Y] = T(t),
          w = h * (0.05 - 0.026 * t) + (t < 0.12 ? h * 0.03 * (1 - t / 0.12) : 0);
        A.push([X - w, Y]);
        B.push([X + w, Y]);
      }
      g.fillStyle = Z.lin(g, x - h * 0.06, 0, x + h * 0.3 * Math.sign(pench || 1), 0, [
        [0, C.tr],
        [1, C.tr2],
      ]);
      g.fill(O.lisse([...A, ...B.reverse()]));
      for (let i = 1; i < 13; i++) {
        const [X, Y] = T(i / 13),
          w = h * 0.032;
        g.strokeStyle = css(C.tr2, 0.65);
        g.lineWidth = h * 0.009;
        g.beginPath();
        g.moveTo(X - w, Y);
        g.quadraticCurveTo(X, Y + h * 0.014, X + w, Y);
        g.stroke();
      }
      const [X, Y] = T(1),
        L = h * (C.L || 0.52),
        an = [-2.95, -0.2, -2.55, -0.62, -2.1, -1.08, -1.6, 0.18, 2.96].map((a) => a + (r() - 0.5) * 0.16);
      an.forEach((a, i) => feuille(g, r, X, Y, a, L * (0.86 + r() * 0.24), mx(C.f, C.f2, i % 3 ? 0.15 : 0.5), C.f2));
      [
        [-0.03, 0.03],
        [0.035, 0.035],
        [0.0, 0.055],
      ].forEach(([a, b]) => {
        g.fillStyle = css(C.tr2);
        g.beginPath();
        g.arc(X + a * h, Y + b * h, h * 0.032, 0, TAU);
        g.fill();
      });
    };
  };
  const commun = (O, N) =>
    N
      ? {
          haut: "#2a63b0",
          clair: "#79b6ec",
          eau: ["#1d4f9c", "#1b57a4", "#17478e", "#123a7a"],
          loin: "#2c6ab4",
          sa: "#5f8ecb",
          sa2: "#2b5597",
          sr: "#b9dcff",
          co: ["#5a6fb6", "#4f86b4", "#6d6cb8", "#3f7aa8"],
          om: "#0c2a60",
          he: "#2f7f9c",
          he2: "#154a7c",
          f: "#2f6f8a",
          f2: "#174a72",
          tr: "#5b6fa4",
          tr2: "#2c4580",
          ve: "#2b6d86",
          brume: "#1f57a2",
          solC: "#2d4789",
          mote: "#bfe4ff",
        }
      : {
          haut: "#d8fbf2",
          clair: "#ffffff",
          eau: ["#8cebe2", "#43d3d2", "#2cc0c8", "#5fd8d4"],
          loin: "#a4eee4",
          sa: "#fdf3d8",
          sa2: "#9fe0d2",
          sr: "#fffdf0",
          co: ["#f0b79a", "#e9a9b4", "#e8cf92", "#a8c79a"],
          om: "#2b8f9c",
          he: "#5cc48e",
          he2: "#2f9f92",
          f: "#63bf6c",
          f2: "#2f9468",
          tr: "#c79a70",
          tr2: "#8d6a52",
          ve: "#6cc583",
          brume: "#7fe3dc",
          solC: "#c9bd9f",
          mote: "#ffffff",
        };
  /* têtes de corail arrondies, basses, posées sur le sable */
  const tetes = (O, Z, g, s, z, L, C, k = 1) => {
    const r = O.RNG(s),
      y0 = O.solY(z);
    L.forEach(([x, w, h, c]) => {
      const col = O.mx(C.co[c % 4], C.eau[2], C.kE || 0.3),
        x0 = x * O.W;
      halo2(O, g, x0, y0, w * O.u * k, C);
      for (let i = 0; i < 5; i++) {
        const q = [0, -0.52, 0.5, -0.2, 0.26][i],
          a = [1, 0.62, 0.56, 0.8, 0.72][i],
          R = w * 0.56 * a * k * O.u,
          hh = h * a * k * O.u,
          cc = O.mx(col, C.co[(c + i) % 4], 0.25);
        g.save();
        g.beginPath();
        g.rect(O.X0, 0, O.X1 - O.X0, y0 + 1.5 * O.u);
        g.clip();
        Z.pierre(g, r, x0 + q * w * k * O.u * 0.72, y0 - hh * 0.1, R, hh, cc, { om: C.om, cl: C.clair, irr: 0.07, rot: 0.05 });
        g.restore();
      }
    });
  };
  const halo2 = (O, g, x, y, w, C) => {
    g.save();
    g.translate(x, y);
    g.scale(1, 0.13);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, w * 1.25);
    q.addColorStop(0, O.css(C.om, 0.4));
    q.addColorStop(1, O.css(C.om, 0));
    g.fillStyle = q;
    g.fillRect(-w * 1.3, -w * 1.3, w * 2.6, w * 2.6);
    g.restore();
  };
  const nuage = (O, Z, g, s, x, y, w, c, c2) => {
    const { u, css } = O,
      r = O.RNG(s),
      h = document.createElement("canvas"),
      k = 2,
      L = w * u * 1.5,
      E = w * u * 0.8;
    h.width = L * 2 * k;
    h.height = E * 2 * k;
    const q = h.getContext("2d");
    q.scale(k, k);
    q.translate(L, E * 1.4);
    q.fillStyle = Z.lin(q, 0, -w * u * 0.55, 0, w * u * 0.12, [
      [0, c],
      [1, c2],
    ]);
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9 - 0.5,
        R = w * u * (0.13 + 0.2 * Math.pow(Math.cos(t * 3), 2)) * (0.8 + r() * 0.45);
      q.beginPath();
      q.arc(t * w * u * 1.5, -R * 0.55, R, 0, O.TAU);
      q.fill();
    }
    q.globalCompositeOperation = "destination-out";
    q.fillStyle = Z.lin(q, 0, -w * u * 0.04, 0, w * u * 0.07, [
      [0, "#000000", 0],
      [1, "#000000", 1],
    ]);
    q.fillRect(-L, -w * u * 0.04, 2 * L, E);
    g.drawImage(h, x - L, y - E * 1.4, 2 * L, 2 * E);
  };
  AQECRAN.decor("lagon", {
    haut: 0.335,
    cadre: 0.13,
    sol: ["#c9bd9f", "#2d4789"],
    brume: "#8ee4da",
    brumeNuit: "#265ea6",
    sable: {
      b: "#f6ebd0",
      clair: "rgba(255,253,242,.6)",
      fonce: "rgba(214,196,156,.3)",
      creux: "rgba(190,166,122,.34)",
      crete: "rgba(255,255,250,.6)",
      grain1: "rgba(205,180,140,.4)",
      grain2: "rgba(255,255,255,.8)",
      eclats: ["#f4b2a6", "#ffffff", "#f3d29b", "#e7c1d6"],
    },
    peindre(O, N) {
      const { W, H, u, plan, halo, css, mx, bruit, solY } = O,
        Z = AQECRAN.outils(O),
        C = commun(O, N),
        PA = palme(O, Z),
        yS = 0.243,
        YS = yS * H;
      const ci = N
        ? { h: "#10265f", m: "#2b4f9c", b: "#7f9fdc", n: "#5f7fc4", n2: "#3a5aa6" }
        : { h: "#5cc3ee", m: "#a4e2f5", b: "#fdf1d3", n: "#ffffff", n2: "#d6eff5" };
      const eau = N ? ["#2f6fbe", "#1d55a4", "#174a94"] : ["#8ef0e2", "#3bd0cf", "#27b9c6"];
      plan(-24, (g) => {
        Z.eau(g, [
          [-0.02, ci.h],
          [0.15, ci.m],
          [yS, ci.b],
          [yS + 0.001, eau[0]],
          [0.33, eau[1]],
          [0.5, N ? eau[1] : C.loin],
        ]);
        if (N) {
          const r = O.RNG(8);
          for (let i = 0; i < 70; i++) {
            g.fillStyle = css("#ffffff", 0.35 + r() * 0.6);
            g.beginPath();
            g.arc(O.X0 + r() * (O.X1 - O.X0), (r() * 0.2 - 0.02) * H, (0.5 + r() * 0.8) * u, 0, O.TAU);
            g.fill();
          }
          Z.astre(g, 0.34 * W, 0.182 * H, 15 * u, "#dfeaff");
        }
        nuage(O, Z, g, 3, 0.14 * W, 0.215 * H, 74, ci.n, ci.n2);
        nuage(O, Z, g, 9, 0.52 * W, 0.232 * H, 50, ci.n, ci.n2);
        nuage(O, Z, g, 5, 0.94 * W, 0.2 * H, 70, ci.n, ci.n2);
        /* île lointaine */
        const f = (x) => YS - 13 * u * Math.pow(Math.max(0, 1 - Math.pow((x - 0.24 * W) / (0.17 * W), 2)), 0.7) * (1 + 0.15 * Math.sin(x / (9 * u)));
        Z.masse(g, f, mx(C.ve, ci.b, 0.42), mx(C.ve, ci.b, 0.6), { x0: 0.07 * W, x1: 0.41 * W, yb: YS });
        const po = { f: mx(C.f, ci.b, 0.3), f2: mx(C.f2, ci.b, 0.3), tr: mx(C.tr, ci.b, 0.3), tr2: mx(C.tr2, ci.b, 0.3) };
        PA(g, 5, 0.2 * W, YS - 9 * u, 40 * u, -0.22, po);
        PA(g, 8, 0.27 * W, YS - 9 * u, 47 * u, 0.25, po);
      });
      plan(-23, (g) => {
        /* la petite île : le même sable au-dessus et au-dessous de l'eau */
        const n = bruit(7, 13),
          S = (t) => t * t * (3 - 2 * t),
          y0 = solY(-23) + 6 * u,
          haut = (x) => YS - 20 * u * S(O.cl((x / W - 0.6) / 0.42));
        const f = (x) => {
          const t = O.cl((x / W - 0.12) / 0.52);
          return t < 1 ? y0 - (y0 - YS) * S(t) + n(x / W + 0.3) * 4 * u * (1 - t) : haut(x);
        };
        const pal = { f: C.f, f2: C.f2, tr: C.tr, tr2: C.tr2 };
        PA(g, 21, 0.9 * W, haut(0.9 * W) + 4 * u, 118 * u, -0.36, pal);
        PA(g, 14, 0.77 * W, haut(0.77 * W) + 3 * u, 80 * u, -0.3, pal);
        PA(g, 33, 1.0 * W, haut(W) + 4 * u, 92 * u, 0.22, pal);
        const b = (x) => haut(x) + 4 * u - 13 * u * S(O.cl((x / W - 0.7) / 0.16)) * (1 + 0.2 * Math.sin(x / (6 * u)) + 0.12 * Math.sin(x / (2.7 * u)));
        Z.masse(g, b, mx(C.ve, C.f2, 0.2), mx(C.ve, C.f2, 0.75), { x0: 0.68 * W, yb: YS, h: 0.03 });
        /* plage au sec, puis sable mouillé */
        Z.masse(g, (x) => Math.min(f(x), YS + 3 * u), mx(C.sa, "#ffffff", N ? 0.06 : 0.2), mx(C.sa, C.sa2, 0.25), { x0: 0.6 * W, yb: YS + 4 * u, r: C.sr, kr: 0.5 });
        g.fillStyle = Z.lin(g, 0, YS - 7 * u, 0, YS + 2 * u, [
          [0, N ? "#2d4f92" : "#b98f5e", 0],
          [1, N ? "#2d4f92" : "#b98f5e", N ? 0.5 : 0.42],
        ]);
        g.save();
        g.globalCompositeOperation = "source-atop";
        g.fillRect(0.6 * W, YS - 7 * u, O.X1, 10 * u);
        g.restore();
        /* dune de gauche, au loin, puis la grande pente */
        const T = N ? { c1: "#a9cbf2", c2: "#6488c6", c3: "#2d4f96" } : { c1: "#fffaea", c2: "#f6deaa", c3: "#cfa873" };
        const f2 = (x) => y0 + 1 * u - 17 * u * Math.exp(-Math.pow((x / W + 0.08) / 0.17, 2)) + n(x / W) * 3 * u;
        Z.relief(g, {
          s: 91,
          f: f2,
          ref: (x) => y0 - 26 * u,
          x0: O.X0,
          x1: 0.5 * W,
          y0: y0 - 26 * u,
          y1: y0 + 60 * u,
          ys: y0 - 30 * u,
          yb: y0 + 40 * u,
          ...T,
          e0: eau[1],
          e1: C.loin,
          m0: 0.6,
          m1: 0.56,
          f0: 2,
          f1: 5,
        });
        const fr = (x) => Math.max(YS + 1.5 * u, f(x) + (O.bruit(17, 23)(x / W) * 3 + O.bruit(19, 61)(x / W) * 1.1) * u);
        Z.relief(g, {
          s: 37,
          f: fr,
          ref: (x) => YS - 18 * u + (1 - O.cl((x / W - 0.1) / 1.1)) * 62 * u,
          x0: 0.02 * W,
          x1: O.X1,
          y0: YS,
          y1: 0.56 * H,
          ys: YS,
          yb: 0.5 * H,
          ...T,
          e0: eau[0],
          e1: eau[1],
          m0: N ? 0.34 : 0.2,
          m1: N ? 0.62 : 0.52,
          f0: 1.6,
          f1: 11,
          caus: N ? 0.3 : 0.75,
          rides: 0.5,
          pb: 0.34,
          wa: 0.6,
          pli: 8,
          gr: 0.1,
          bo: 0.2,
          bl: 26,
          l0: 2.2,
          a: 0.042,
        });
        /* herbes et cailloux pris dans le sable */
        {
          const r = O.RNG(23);
          [
            [0.73, 0.37, 7, 0.9],
            [0.77, 0.376, 4.5, 0.8],
            [0.44, 0.443, 6, 1],
            [0.93, 0.44, 8.5, 1.1],
            [0.97, 0.446, 5, 1],
          ].forEach(([x, y, R]) => {
            const X = x * W,
              Y = y * H,
              t = O.cl((Y - YS) / (0.26 * H)),
              c = mx(N ? "#5a78b8" : "#b9a58a", eau[1], 0.25 + 0.3 * t);
            halo(g, X + R * 0.5 * u, Y + R * 0.35 * u, R * 1.9 * u, C.om, 0.3, 0.4);
            g.save();
            g.beginPath();
            g.rect(0, Y - 30 * u, W * 1.3, 30 * u + R * 0.28 * u);
            g.clip();
            Z.pierre(g, r, X, Y, R * u, R * 0.62 * u, c, { om: C.om, cl: C.clair });
            g.restore();
          });
          [
            [0.7, 0.374, 10],
            [0.86, 0.41, 14],
            [0.9, 0.413, 10],
            [0.52, 0.452, 12],
          ].forEach(([x, y, h]) => {
            halo(g, x * W + 4 * u, y * H, h * 0.9 * u, C.om, 0.24, 0.3);
            Z.touffe(g, r, x * W, y * H, h * u, 7, mx(C.he, eau[1], 0.3), mx(C.he2, eau[1], 0.3), 1.1);
          });
        }
        Z.banc(g, 11, 0.3 * W, 0.4 * H, 15, 34 * u, N ? "#a9d2f5" : "#1f93a6", N ? 0.45 : 0.4, 1, 1);
      });
      plan(-20, (g) => {
        /* dessous de la surface, puis la ligne d'eau contre la vitre */
        const l = (x) => YS + Math.sin(x / (38 * u) + 0.6) * 2.4 * u + Math.sin(x / (17 * u)) * 1.1 * u;
        g.save();
        g.beginPath();
        g.moveTo(O.X0, H);
        for (let x = O.X0; x <= O.X1; x += 3) g.lineTo(x, l(x));
        g.lineTo(O.X1, H);
        g.clip();
        g.fillStyle = Z.lin(g, 0, YS, 0, YS + 0.075 * H, [
          [0, C.clair, N ? 0.36 : 0.62],
          [0.35, C.clair, N ? 0.14 : 0.25],
          [1, C.clair, 0],
        ]);
        g.fillRect(O.X0, YS - 9, O.X1 - O.X0, 0.1 * H);
        const r = O.RNG(6);
        for (let k = 0; k < 6; k++) {
          const y = YS + (7 + k * k * 1.5 + k * 3) * u;
          for (let x = O.X0; x < O.X1; x += (24 + r() * 50) * u) {
            const w = (16 + r() * 34) * u * (1 - k * 0.07);
            g.strokeStyle = css(C.clair, (N ? 0.32 : 0.6) * (1 - k / 7));
            g.lineWidth = (2 - k * 0.2) * u;
            g.beginPath();
            g.moveTo(x, y);
            g.quadraticCurveTo(x + w / 2, y + 3.4 * u, x + w, y);
            g.stroke();
          }
        }
        g.restore();
        [
          [5, N ? "#8fc4f5" : "#ffffff", 0.45, 1.6],
          [2.2, "#ffffff", N ? 0.75 : 1, 0],
          [1.2, N ? "#0f3f88" : "#1fa3b4", 0.5, 2.2],
        ].forEach(([w, c, a, d]) => {
          g.strokeStyle = css(c, a);
          g.lineWidth = w * u;
          g.beginPath();
          for (let x = O.X0; x <= O.X1; x += 3) g.lineTo(x, l(x) + d * u);
          g.stroke();
        });
      });
      plan(-17.5, (g) => {
        tetes(
          O,
          Z,
          g,
          6,
          -17.5,
          [
            [0.1, 62, 30, 0],
            [0.34, 34, 15, 2],
            [0.9, 54, 24, 1],
          ],
          { ...C, kE: N ? 0.3 : 0.22 },
        );
        const r = O.RNG(9);
        [
          [0.2, 17],
          [0.24, 13],
          [0.74, 15],
          [1, 20],
          [0.0, 19],
          [0.46, 10],
        ].forEach(([x, h]) => Z.touffe(g, r, x * W, solY(-17.5) + 2 * u, h * u, 8, mx(C.he, C.eau[1], 0.15), mx(C.he2, C.eau[1], 0.15), 1.2));
      });
    },
  });
}
