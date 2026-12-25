/* Sakura, « Le pont rouge » (choisi sur maquette le 25 déc. 2026, à la place de l'étang du Jardin zen ; ce nom et ses autres idées
   sont gardés pour un aquarium à venir) : le mont enneigé, un pont rouge sur l'étang, des cerisiers et un peu de bambou au fond.
   Peint par fonds-ecran.js. Les branches et le bambou bougent à peine ; les pétales se détachent sur les notes de la musique
   (NOTES), puis se posent sur l'eau ou sur le sable. L'identifiant reste zen (sauvegardes, musiques, décorations). */
{
  const palette = (N) =>
    N
      ? {
          eau: ["#131b4a", "#26356f", "#46518d", "#8c74a8"],
          clair: "#ffe3f3",
          loin: "#5b5a93",
          om: "#0b0f30",
          fl: ["#fbdcf0", "#dfa3cf", "#a56bb0", "#5f4187"],
          tr: "#54406a",
          tr2: "#211a3f",
          ro: "#c4475a",
          ro2: "#6b2450",
          pi: "#7d83b4",
          pi2: "#2f3568",
          mo: "#3f7a78",
          mo2: "#1d4358",
          br: "#7a6ea6",
          ba: ["#6fa79c", "#2f6172"],
          ba2: ["#4b8488", "#264f66"],
          or: "#e2b06a",
        }
      : {
          eau: ["#ffd3d2", "#ffe4d6", "#d8ebdc", "#a9d8cd"],
          clair: "#fffaf3",
          loin: "#dcd9dc",
          om: "#54405e",
          fl: ["#fff4f6", "#ffd0dd", "#f8a5c0", "#dc7a9d"],
          tr: "#8a6462",
          tr2: "#4d3642",
          ro: "#df5748",
          ro2: "#a23440",
          pi: "#d3cbc6",
          pi2: "#8b8594",
          mo: "#9cc07a",
          mo2: "#5a8f6c",
          br: "#fbeee4",
          ba: ["#a9cf80", "#5f9f68"],
          ba2: ["#86b978", "#4b8f68"],
          or: "#e9b75c",
        };
  const jardin = (O, Z, C) => {
    const { css, mx, TAU, cl } = O,
      S = {},
      V = (c, d) => mx(c, C.loin, d);
    /* ---------- le jardin ---------- */
    /* butte de mousse */
    S.butte = (g, r, x, y, w, h, d = 0) => {
      const c = V(C.mo, d),
        c2 = V(C.mo2, d);
      g.save();
      g.beginPath();
      g.rect(O.X0, O.Y0, O.X1 - O.X0, y - O.Y0);
      g.clip();
      const f = O.galet(r, x, y, w, h, 0, 0.05, 10);
      g.fillStyle = Z.lin(g, 0, y - h, 0, y, [
        [0, mx(c, C.clair, 0.3)],
        [0.35, c],
        [1, c2],
      ]);
      g.fill(f);
      g.clip(f);
      for (let i = 0; i < (w * h) / 34; i++) {
        const a = x + (r() - 0.5) * 2 * w,
          b = y - r() * h;
        g.fillStyle = css(r() < 0.55 ? mx(c, C.clair, 0.35) : c2, 0.35);
        g.beginPath();
        g.ellipse(a, b, 1.4 + r() * 1.8, 0.8 + r(), 0, 0, TAU);
        g.fill();
      }
      g.restore();
    };
    S.roc = (g, r, x, y, w, h, d = 0) => {
      g.save();
      g.beginPath();
      g.rect(O.X0, O.Y0, O.X1 - O.X0, y - O.Y0);
      g.clip();
      Z.pierre(g, r, x, y - h * 0.3, w, h * 0.75, V(C.pi, d), { om: V(C.pi2, d), cl: V(C.clair, d), mousse: V(C.mo, d), irr: 0.13 });
      g.restore();
    };
    S.brume = (g, y, h, a, x0 = O.X0, x1 = O.X1) => {
      g.fillStyle = Z.lin(g, 0, y - h, 0, y + h, [
        [0, C.br, 0],
        [0.5, C.br, a],
        [1, C.br, 0],
      ]);
      g.fillRect(x0, y - h, x1 - x0, 2 * h);
    };
    /* petit pin au loin */
    S.pin = (g, r, x, y, h, c) => {
      g.strokeStyle = g.fillStyle = css(c);
      g.lineWidth = Math.max(0.8, h * 0.05);
      const p = (r() - 0.5) * h * 0.3;
      g.beginPath();
      g.moveTo(x, y + 2);
      g.quadraticCurveTo(x + p, y - h * 0.5, x + p * 0.4, y - h);
      g.stroke();
      [
        [1, 0.32],
        [0.78, 0.46],
        [0.56, 0.5],
      ].forEach(([t, w], i) => {
        g.beginPath();
        g.ellipse(x + p * (0.4 + (1 - t)) + (i % 2 ? -1 : 1) * h * 0.1, y - h * t, h * w * 0.62, h * 0.1, 0, 0, TAU);
        g.fill();
      });
    };
    /* bambou lointain : tige fine qui s'incline en haut, nœuds clairs, bouquets de feuilles qui retombent */
    S.bambou = (g, r, x, y, h, w, pen, d) => {
      const c0 = V(C.ba[0], d),
        c1 = V(C.ba[1], d),
        c2 = V(C.ba2[0], d),
        c3 = V(C.ba2[1], d),
        e = h / 170,
        n = 11 + Math.floor(r() * 3),
        F = [],
        P = (t) => [x + pen * h * Math.pow(t, 2.4), y - h * t * (1 - 0.4 * Math.abs(pen) * t * t)];
      for (let i = 0; i < n; i++) {
        const t = Math.pow(i / n, 0.9),
          t2 = Math.pow((i + 1) / n, 0.9),
          [a, b] = P(t),
          [a2, b2] = P(t2),
          k = w * (1 - 0.72 * t),
          k2 = w * (1 - 0.72 * t2);
        g.fillStyle = Z.lin(g, a - k / 2, 0, a + k / 2, 0, [
          [0, mx(c0, C.clair, 0.35)],
          [0.45, c0],
          [1, c1],
        ]);
        g.beginPath();
        g.moveTo(a - k / 2, b);
        g.lineTo(a2 - k2 / 2, b2);
        g.lineTo(a2 + k2 / 2, b2);
        g.lineTo(a + k / 2, b);
        g.fill();
        g.fillStyle = css(mx(c0, C.clair, 0.6), 0.9);
        g.fillRect(a2 - k2 * 0.62, b2 - 0.4, k2 * 1.24, 0.9);
        g.fillStyle = css(mx(c1, C.om, 0.22), 0.7);
        g.fillRect(a2 - k2 * 0.62, b2 + 0.5, k2 * 1.24, 0.6);
        t2 > 0.34 && F.push([a2, b2, t2]);
      }
      F.forEach(([a, b, t]) => {
        for (let j = 0; j < (t > 0.8 ? 3 : 2); j++) {
          const s = (j + (r() < 0.5 ? 0 : 1)) % 2 ? 1 : -1,
            L = (10 + 13 * r()) * (1.1 - 0.35 * t) * e,
            ex = a + s * L,
            ey = b - L * (0.42 - 0.7 * t * r()),
            q = 7 + Math.floor(r() * 5);
          g.strokeStyle = css(c1, 0.8);
          g.lineWidth = 0.7;
          g.beginPath();
          g.moveTo(a, b);
          g.quadraticCurveTo((a + ex) / 2, b - L * 0.4, ex, ey);
          g.stroke();
          for (let i = 0; i < q; i++) {
            const v = 0.35 + (0.75 * i) / q,
              px = a + (ex - a) * v,
              py = b + (ey - b) * v - L * 0.56 * v * (1 - v),
              an = Math.PI / 2 - s * (0.25 + r() * 0.95),
              l = (6.5 + r() * 5.5) * e,
              dx = Math.cos(an) * l,
              dy = Math.sin(an) * l,
              nx = -dy * 0.15,
              ny = dx * 0.15;
            g.fillStyle = css(mx(r() < 0.55 ? c0 : c2, r() < 0.3 ? C.clair : c3, r() * 0.35), 0.96);
            g.beginPath();
            g.moveTo(px, py);
            g.quadraticCurveTo(px + dx * 0.4 + nx, py + dy * 0.4 + ny, px + dx, py + dy);
            g.quadraticCurveTo(px + dx * 0.4 - nx, py + dy * 0.4 - ny, px, py);
            g.fill();
          }
        }
      });
    };
    /* ---------- les cerisiers ---------- */
    /* une fleur : cinq pétales, cœur rose vif */
    S.fleur = (g, r, x, y, s, d) => {
      const a = r() * TAU,
        q = 0.62 + r() * 0.38,
        c = V(mx(C.fl[0], C.fl[1], r()), d);
      for (let i = 0; i < 5; i++) {
        const b = a + (i * TAU) / 5;
        g.fillStyle = css(mx(c, C.fl[2], i % 2 ? 0.14 : 0));
        g.beginPath();
        g.ellipse(x + Math.cos(b) * s * 0.52, y + Math.sin(b) * s * 0.52 * q, s * 0.52, s * 0.4, Math.atan2(Math.sin(b) * q, Math.cos(b)), 0, TAU);
        g.fill();
      }
      g.fillStyle = css(V(C.fl[3], d), 0.85);
      g.beginPath();
      g.ellipse(x, y, s * 0.2, s * 0.2 * q, 0, 0, TAU);
      g.fill();
    };
    /* houppe : une masse de fleurs, claire dessus, rose soutenu dessous ; det = taille des fleurs, k = densité */
    S.houppe = (g, r, x, y, w, h, d = 0, det = 2.6, k = 1) => {
      const n = Math.max(5, Math.round(w / 9)),
        m = Math.round(((w * h) / (det * det * 0.42)) * k);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n - 0.5,
          R = h * (0.55 + 0.5 * Math.cos(t * 2.9)) * (0.8 + r() * 0.4),
          X = x + t * 1.75 * w,
          Y = y + (r() - 0.5) * h * 0.4;
        g.fillStyle = Z.lin(g, 0, Y - R, 0, Y + R, [
          [0, V(mx(C.fl[1], C.fl[0], 0.3), d)],
          [0.5, V(mx(C.fl[1], C.fl[2], 0.6), d)],
          [1, V(C.fl[3], d)],
        ]);
        g.fill(O.galet(r, X, Y, R * 1.25, R * 0.85, 0, 0.2, 9));
      }
      for (let i = 0; i < m; i++) {
        const a = r() * TAU,
          q = Math.pow(r(), 0.55),
          X = x + Math.cos(a) * q * w * 1.08,
          Y = y + Math.sin(a) * q * h * 1.12 * (0.75 + 0.35 * Math.cos(Math.cos(a) * q * 1.6)),
          t = cl((Y - y + h) / (2 * h) + (r() - 0.5) * 0.5),
          s = det * (0.6 + r() * 0.7);
        if (det > 3.4 && r() < 0.42) S.fleur(g, r, X, Y, s * 1.35, d);
        else {
          g.fillStyle = css(V(t < 0.5 ? mx(C.fl[0], C.fl[1], t * 2) : mx(C.fl[1], C.fl[2], t * 2 - 1), d), 0.92);
          g.beginPath();
          g.ellipse(X, Y, s, s * 0.78, r() * 3, 0, TAU);
          g.fill();
        }
      }
    };
    /* branche effilée, un peu noueuse, qui passe par les points P */
    S.branche = (g, P, w0, w1, d = 0) => {
      const L = [],
        A = [],
        B = [];
      for (let i = 0; i < P.length - 1; i++)
        for (let k = 0; k < 9; k++) {
          const t = k / 9,
            p = P[Math.max(0, i - 1)],
            q = P[i],
            s = P[i + 1],
            v = P[Math.min(P.length - 1, i + 2)],
            cr = (j) => 0.5 * (2 * q[j] + (s[j] - p[j]) * t + (2 * p[j] - 5 * q[j] + 4 * s[j] - v[j]) * t * t + (3 * q[j] - p[j] - 3 * s[j] + v[j]) * t * t * t);
          L.push([cr(0), cr(1)]);
        }
      L.push(P[P.length - 1]);
      L.forEach(([x, y], i) => {
        const [x2, y2] = L[Math.min(L.length - 1, i + 1)],
          [x1, y1] = L[Math.max(0, i - 1)],
          D = Math.hypot(x2 - x1, y2 - y1) || 1,
          w = ((w0 + (w1 - w0) * Math.pow(i / L.length, 0.8)) / 2) * (1 + 0.1 * Math.sin(i * 1.9));
        A.push([x - ((y2 - y1) / D) * w, y + ((x2 - x1) / D) * w]);
        B.push([x + ((y2 - y1) / D) * w, y - ((x2 - x1) / D) * w]);
      });
      const f = O.lisse([...A, ...B.reverse()]),
        a = V(C.tr, d),
        b = V(C.tr2, d),
        cla = mx(a, C.clair, 0.12),
        xs = L.map((q) => q[0]),
        ys = L.map((q) => q[1]),
        [xa, xb, ya, yb] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      g.fillStyle =
        xb - xa > yb - ya
          ? Z.lin(g, 0, ya - w0 / 2, 0, yb + w0 / 2, [
              [0, cla],
              [0.6, a],
              [1, b],
            ])
          : Z.lin(g, xa - w0 / 2, 0, xb + w0 / 2, 0, [
              [0, b],
              [0.6, a],
              [1, cla],
            ]);
      g.fill(f);
      if (w0 <= 7) return;
      /* écorce */
      g.save();
      g.clip(f);
      g.strokeStyle = css(b, 0.55);
      g.lineWidth = Math.max(0.8, w0 * 0.05);
      L.forEach(([x, y], i) => {
        if (i % 2) return;
        g.beginPath();
        g.moveTo(x - w0 * (0.3 - 0.2 * Math.sin(i)), y);
        g.lineTo(x + w0 * (0.05 + 0.2 * Math.sin(i * 2)), y + 0.6);
        g.stroke();
      });
      g.restore();
    };
    /* arbre entier : tronc et trois houppes */
    S.cerisier = (g, r, x, y, h, d, det) => {
      S.branche(
        g,
        [
          [x, y],
          [x + h * 0.03, y - h * 0.3],
          [x - h * 0.05, y - h * 0.62],
        ],
        h * 0.11,
        h * 0.05,
        d,
      );
      S.branche(
        g,
        [
          [x + h * 0.02, y - h * 0.28],
          [x + h * 0.18, y - h * 0.5],
        ],
        h * 0.06,
        h * 0.03,
        d,
      );
      S.houppe(g, r, x + h * 0.2, y - h * 0.58, h * 0.3, h * 0.18, d, det);
      S.houppe(g, r, x - h * 0.22, y - h * 0.62, h * 0.32, h * 0.19, d, det);
      S.houppe(g, r, x, y - h * 0.82, h * 0.34, h * 0.2, d, det);
    };
    /* pétales posés */
    S.petales = (g, s, n, x0, y0, x1, y1, t0, t1) => {
      const r = O.RNG(s);
      for (let i = 0; i < n; i++) {
        const k = t0 + r() * (t1 - t0);
        g.save();
        g.translate(x0 + r() * (x1 - x0), (y0 + r() * (y1 - y0)) * O.H);
        g.rotate(r() * TAU);
        g.fillStyle = css(mx(C.fl[0], C.fl[2], r()), 0.9);
        g.beginPath();
        g.moveTo(-k, 0);
        g.quadraticCurveTo(-k * 0.3, -k * 0.85, k * 0.9, -k * 0.38);
        g.lineTo(k * 0.62, 0);
        g.lineTo(k * 0.9, k * 0.38);
        g.quadraticCurveTo(-k * 0.3, k * 0.85, -k, 0);
        g.fill();
        g.restore();
      }
    };
    return S;
  };

  /* place des choses, en unités : l'astre, et le bord de l'étang */
  const ASTRE = [0.7, 0.232],
    RIVE = 0.462,
    /* en paysage, le sable monte plus haut à l'écran : tout le fond remonte, sauf l'astre, sinon il cacherait l'étang */
    monte = (H, sol) => Math.min(0, sol - 0.512 * H);

  function peindre(O, N) {
    const { W, H, halo, css, mx, solY, TAU, cl, ex } = O,
      C = palette(N),
      Z = AQECRAN.outils(O),
      S = jardin(O, Z, C),
      y0 = RIVE * H,
      dh = monte(H, solY(-20.5));
    O.plan(-24, (g) => {
      Z.eau(g, [
        [-0.02, C.eau[0]],
        [0.225, C.eau[1]],
        [0.4, C.eau[2]],
        [0.5, C.eau[3]],
      ]);
      const ax = ASTRE[0] * W,
        ay = ASTRE[1] * H,
        R = 0.105 * W;
      halo(g, ax, ay, R * 3.6, N ? "#ffe6f6" : "#fff1d8", N ? 0.5 : 0.85);
      g.fillStyle = Z.lin(
        g,
        0,
        ay - R,
        0,
        ay + R,
        N
          ? [
              [0, "#fffaf2"],
              [1, "#f3d6ea"],
            ]
          : [
              [0, "#ff9f8c"],
              [1, "#ffc9a8"],
            ],
      );
      g.beginPath();
      g.arc(ax, ay, R, 0, TAU);
      g.fill();
      g.translate(0, dh);
      /* le mont : pentes creuses, neige découpée */
      const n = O.bruit(3, 23),
        m = O.bruit(12, 61),
        px = 0.36 * W,
        py = 0.192 * H,
        base = 0.45 * H,
        L = O.X1 - O.X0,
        f = (x) => base - (base - py) * Math.min(0.965, Math.pow(Math.max(0, 1 - Math.abs(x - px) / (0.74 * W)), 2.3) * 1.06) + n(x / W) * 1.6,
        neige = (x) => py + (0.058 + 0.018 * m(x / W) + 0.016 * m((x / W) * 2.7 + 0.3)) * H + Math.abs(x - px) * 0.28,
        p = Z.masse(g, f, N ? "#6a6fae" : "#a9b9cf", N ? "#4b5596" : "#c2cbd8", { h: 0.2 });
      g.save();
      g.clip(p);
      g.fillStyle = Z.lin(g, px - 0.2 * W, 0, px + 0.25 * W, 0, [
        [0, "#ffffff", N ? 0.08 : 0.25],
        [0.5, "#ffffff", 0],
        [1, C.om, N ? 0.22 : 0.12],
      ]);
      g.fillRect(O.X0, 0, L, H);
      g.fillStyle = Z.lin(
        g,
        px - 0.14 * W,
        0,
        px + 0.18 * W,
        0,
        N
          ? [
              [0, "#eef0ff"],
              [0.55, "#d3d6f6"],
              [1, "#a7addf"],
            ]
          : [
              [0, "#ffffff"],
              [0.55, "#fdf3f4"],
              [1, "#dfdfee"],
            ],
      );
      g.beginPath();
      g.moveTo(px - 0.4 * W, 0);
      for (let x = px - 0.4 * W; x <= px + 0.4 * W; x += 2) g.lineTo(x, neige(x) + (Math.floor(x / 7) % 2) * 5 + 3 * Math.sin(x / 3.1));
      g.lineTo(px + 0.4 * W, 0);
      g.fill();
      g.fillStyle = Z.lin(g, 0, 0.33 * H, 0, base, [
        [0, C.br, 0],
        [1, C.br, 0.95],
      ]);
      g.fillRect(O.X0, 0, L, H);
      g.restore();
      /* collines de cerisiers, dans la brume */
      const r = O.RNG(8);
      [
        [0.418, 0.62, 13, 7, 0.024],
        [0.438, 0.42, 17, 9, 0.02],
      ].forEach(([y, d, w, h, a], k) => {
        const b = O.bruit(31 + k, 9),
          Y = (x) => (y - a * b((x / W) * 0.8 + 0.2 * k)) * H;
        Z.masse(g, (x) => Y(x) + 5, mx(C.mo, C.loin, d), mx(C.mo2, C.loin, d), { h: 0.05 });
        for (let x = O.X0; x < O.X1; x += w * 1.5) {
          const X = x + (r() - 0.5) * w;
          r() < 0.2 ? S.pin(g, r, X, Y(X) + 7, 17, mx(C.mo2, C.loin, d * 0.8)) : S.houppe(g, r, X, Y(X) - 1, w * (0.9 + r() * 0.5), h * (0.9 + r() * 0.4), d, 1.5, 0.6);
        }
        S.brume(g, (y + 0.018) * H, 15, 0.75);
      });
    });
    /* un peu de bambou au fond, à droite (demandé), dans la brume : un aller-retour en huit temps */
    O.plan(
      -22,
      (g) => {
        g.translate(0, dh);
        const r = O.RNG(33);
        [
          [0.985, 176, 5.4, -0.1, 0.34],
          [0.845, 134, 4.8, -0.12, 0.36],
          [1.07, 192, 5.8, 0.08, 0.32],
          [0.905, 162, 5.4, -0.15, 0.24],
          [1.03, 152, 5.2, 0.13, 0.2],
          [0.955, 188, 6.2, -0.08, 0.12],
          [0.87, 108, 4.8, -0.2, 0.16],
          [1.1, 164, 6, 0.1, 0.12],
          [1.005, 136, 5.6, 0.14, 0.1],
        ].forEach(([x, h, w, p, d]) => S.bambou(g, r, x * W, y0 + 14, h, w, p, d));
        g.globalCompositeOperation = "source-atop"; /* la brume, sur les tiges seulement */
        S.brume(g, y0 - 14, 40, 0.5);
        g.globalCompositeOperation = "source-over";
      },
      {
        zone: [0.6 * W, 1.32 * W, 0.18 * H + dh, y0 + 20 + dh],
        bouge: (x, y) => {
          const k = cl((y0 + dh - y) / 180);
          return [2.4 * k * k, x / 90, 0, 0, 0.5];
        },
      },
    );
    O.plan(-20.5, (g) => {
      const r = O.RNG(4),
        y1 = solY(-20.5) - dh + 40;
      g.translate(0, dh);
      g.fillStyle = Z.lin(
        g,
        0,
        y0,
        0,
        y1,
        N
          ? [
              [0, "#b892c4"],
              [0.25, "#6f6cab"],
              [1, "#3f4a86"],
            ]
          : [
              [0, "#fff0e8"],
              [0.25, "#dcebe0"],
              [1, "#a6d6cb"],
            ],
      );
      g.fillRect(O.X0, y0, O.X1 - O.X0, y1 - y0);
      Z.rides(g, 5, y0 - 1, -0.06 * H, C.clair, N ? 0.35 : 0.8, { n: 7 });
      /* berges et cerisiers ; sur une tablette, la berge continue jusqu'aux bords */
      const q = O.RNG(6);
      for (let e = ex + 150; e > 190; e -= 118)
        [-1, 1].forEach((c) => {
          const x = W / 2 + c * (W / 2 + e);
          S.butte(g, q, x, y0 + 12, 110, 17 + q() * 6, 0.22);
          S.cerisier(g, q, x + (q() - 0.5) * 30, y0 - 1, 84 + q() * 30, 0.19, 2.3);
        });
      [
        [-0.06, 0.34, 20],
        [1.05, 0.32, 18],
      ].forEach(([x, w, h]) => S.butte(g, r, x * W, y0 + 12, w * W, h, 0.22));
      [
        [0.055, 2, 100, 0.16, 2.3],
        [0.93, 1, 86, 0.2, 2.2],
        [1.13, 0, 104, 0.16, 2.3],
        [-0.14, 0, 96, 0.18, 2.3],
      ].forEach(([x, y, h, d, t]) => S.cerisier(g, r, x * W, y0 - y, h, d, t));
      /* le pont rouge et son reflet */
      const a = 0.2 * W,
        b = 0.83 * W,
        m0 = (a + b) / 2,
        yb = y0 + 10,
        Y = (x, d = 0) => yb - 38 * (1 - Math.pow((x - m0) / ((b - a) / 2), 2)) - d,
        arc = (d, w, c) => {
          g.strokeStyle = css(c);
          g.lineWidth = w;
          g.beginPath();
          for (let x = a; x <= b; x += 2) g.lineTo(x, Y(x, d));
          g.stroke();
        };
      g.save();
      g.globalAlpha = N ? 0.26 : 0.3;
      g.translate(0, 2 * yb + 8);
      g.scale(1, -0.72);
      arc(0, 6, C.ro);
      arc(17, 2.6, C.ro);
      g.restore();
      [0.3, 0.41, 0.62, 0.73].forEach((x) => {
        const X = x * W;
        g.fillStyle = Z.lin(g, X - 3, 0, X + 3, 0, [
          [0, mx(C.ro, C.clair, 0.15)],
          [0.5, C.ro],
          [1, C.ro2],
        ]);
        g.fillRect(X - 2.7, Y(X), 5.4, yb + 9 - Y(X));
        g.fillStyle = css(C.ro2);
        g.fillRect(X - 6, Y(X) + 8, 12, 2.6);
      });
      [
        [-3.4, 5.5, C.ro2],
        [0.5, 5.6, C.ro],
        [3.4, 1.4, mx(C.ro, C.clair, 0.5)],
        [18.5, 3, C.ro],
        [19.7, 0.9, mx(C.ro, C.clair, 0.45)],
        [11, 1.7, C.ro],
      ].forEach((t) => arc(...t));
      for (let i = 0; i <= 12; i++) {
        const x = a + ((b - a) * i) / 12,
          gros = i % 4 === 0,
          h = gros ? 25 : 18,
          w = gros ? 4.2 : 2.4;
        g.fillStyle = Z.lin(g, x - 2, 0, x + 2, 0, [
          [0, mx(C.ro, C.clair, 0.2)],
          [1, C.ro2],
        ]);
        g.fillRect(x - w / 2, Y(x, h), w, h);
        if (!gros) continue;
        g.fillStyle = css(C.or);
        g.beginPath();
        g.ellipse(x, Y(x, 27), 2.7, 3.6, 0, 0, TAU);
        g.fill();
      }
      [
        [0.17, 17, 9],
        [0.245, 11, 6],
        [0.8, 12, 7],
        [0.875, 19, 11],
      ].forEach(([x, w, h]) => S.roc(g, r, x * W, y0 + 15, w, h * 1.4, 0.12));
      S.petales(g, 71, Math.round((38 * (W + 2 * ex)) / W), -ex - 0.1 * W, 0.474, W * 1.1 + ex, 0.545, 1.4, 2.4);
    });
    O.plan(-15.5, (g) => {
      const r = O.RNG(28),
        b = solY(-15.5) + 4,
        q = O.RNG(7);
      for (let e = ex + 60; e > 120; e -= 105) [-1, 1].forEach((c) => S.butte(g, q, W / 2 + c * (W / 2 + e), b, 88, 18 + q() * 8));
      S.butte(g, r, -0.03 * W, b, 80, 22);
      S.butte(g, r, 1.03 * W, b, 78, 24);
      S.roc(g, r, 0.17 * W, b, 22, 15);
      S.roc(g, r, 0.85 * W, b, 20, 16);
    });
    /* deux branches en fleurs, tout devant : quatre temps par aller-retour */
    O.plan(
      -15.4,
      (g) => {
        const r = O.RNG(27),
          G = (x) => x * W - ex,
          D = (x) => x * W + ex,
          y = (v) => v * H;
        S.branche(
          g,
          [
            ...(O.X0 < G(-0.32) ? [[O.X0 - 40, y(0.09)]] : []) /* tablette : la branche vient du bord */,
            [G(-0.32), y(0.12)],
            [G(-0.06), y(0.186)],
            [G(0.1), y(0.206)],
            [G(0.24), y(0.2)],
            [G(0.35), y(0.224)],
          ],
          17,
          2.6,
        );
        S.branche(
          g,
          [
            [G(0.03), y(0.2)],
            [G(0.1), y(0.238)],
            [G(0.18), y(0.262)],
          ],
          7,
          2,
        );
        S.branche(g, [...(O.X1 > D(1.34) ? [[O.X1 + 40, y(0.09)]] : []), [D(1.34), y(0.14)], [D(1.08), y(0.2)], [D(0.95), y(0.214)], [D(0.86), y(0.246)]], 13, 2.4);
        [
          [-0.26, 0.14, 60, 26],
          [-0.14, 0.19, 52, 24],
          [-0.03, 0.17, 44, 20],
          [0.07, 0.222, 34, 15],
          [0.13, 0.186, 30, 13],
          [0.17, 0.262, 25, 11],
          [0.24, 0.206, 27, 11],
          [0.345, 0.226, 17, 8],
          [1.2, 0.17, 60, 26],
          [1.05, 0.208, 40, 18],
          [0.96, 0.2, 28, 13],
          [0.87, 0.246, 20, 10],
        ].forEach(([x, v, w, h]) => S.houppe(g, r, x < 0.5 ? G(x) : D(x), y(v), w, h, 0, 4.1, 0.75));
        for (let x = G(-0.42); x > O.X0 - 40; x -= 62) S.houppe(g, r, x, y(0.11 + 0.05 * r()), 58, 26, 0, 4.1, 0.75);
        for (let x = D(1.38); x < O.X1 + 40; x += 62) S.houppe(g, r, x, y(0.11 + 0.05 * r()), 58, 26, 0, 4.1, 0.75);
      },
      {
        zone: [-1e4, 1e4, 0.02 * H, 0.33 * H],
        bouge: (x, y) => {
          const c = x < W / 2 ? 1 : -1,
            k = c > 0 ? cl((x + ex + 0.1 * W) / (0.45 * W)) : cl((1.1 * W + ex - x) / (0.3 * W));
          return [c * 1.2 * k, 1, 2.6 * k * k, c > 0 ? 0 : 1.3, 1];
        },
      },
    );
  }

  /* ---------- les pétales ---------- */
  /* débuts des notes de zen.ogg et de zen-nuit.ogg, relevés dans les fichiers : écart avec la précédente, en dixièmes de seconde ;
     négatif = note appuyée, deux pétales. À refaire si une de ces musiques est remplacée */
  const NOTES = {
    zen: "-20 -5 -4 10 -11 10 19 -20 -5 -5 -10 -11 8 -21 -9 5 5 -5 16 -9 -10 10 -10 5 -5 -5 5 5 -15 -10 -10 -20 -10 5 5 5 -15 5 5 5 -5 -20 10 4 6 5 5 -9 10 -10 10 -10 -10 10 15 5 14 25 10 5 5 8 12 40 10 -10 15 -5 10 -10 -20 10 20 10 25 -15 9 -5 10 -15 15 5 5 -4 -10 6 -5 5 10 -14 10 11 4 5 -11 10 5 10 -15 10 10 9 6 -4 11 5 5 4 6 -9 10 10 10 -10 10 5 10 15 9 -10 10 -10 -10 -5 10 -15 -10 -10 -10 -10 5 -5 -5 5 -5 -15 5 -5 5 -5 -10 -10 5 5 -5 5 5 5 -10 10 -10 -11",
    "zen-nuit":
      "5 -16 -6 -5 6 -27 11 11 -21 -6 -5 5 -16 -11 -22 -11 3 6 24 16 -10 3 2 6 -17 18 3 11 17 -10 5 6 6 11 11 13 3 -33 -5 5 6 11 7 15 18 -8 5 6 43 5 70 17 -21 6 6 23 70 5 65 5 -5 -22 44 16 10 5 23 22 18 8 11 6 22 12 10 11 27 5 19 15 20 16 6 5 -28 9 9 14 16 5 -5 3 -3 5 17 18 4 11 16 -10 6 5 -29 11",
  };
  const temps = {};
  const notes = (id) => {
    let t = 0;
    return (temps[id] = temps[id] || NOTES[id].split(" ").map((v) => [(t += Math.abs(v)) / 10, v < 0 ? 2 : 1]));
  };
  /* feuille d'images : trois pétales, un rond dans l'eau, un reflet (cases de 64 px) */
  function images(g) {
    const { css, mx } = AQECRAN,
      TAU = Math.PI * 2;
    /* fond blanc invisible : sans lui, le bord des pétales tirerait sur le noir */
    g.fillStyle = "rgba(255,255,255,0.004)";
    g.fillRect(0, 0, 512, 64);
    ["#fff1f4", "#ffc6d5", "#f7a0bc"].forEach((c, i) => {
      g.save();
      g.translate(32 + 64 * i, 32);
      const q = g.createLinearGradient(-26, 0, 26, 0);
      q.addColorStop(0, css(mx(c, "#e0648c", 0.35)));
      q.addColorStop(0.5, css(c));
      q.addColorStop(1, css(mx(c, "#ffffff", 0.35)));
      g.fillStyle = q;
      g.beginPath();
      g.moveTo(-27, 0);
      g.bezierCurveTo(-14, -22, 14, -24, 26, -9);
      g.lineTo(18, 0);
      g.lineTo(26, 9);
      g.bezierCurveTo(14, 24, -14, 22, -27, 0);
      g.fill();
      g.restore();
    });
    [
      [28, 2, 0.9],
      [21, 1.2, 0.45],
    ].forEach(([R, w, a]) => {
      g.strokeStyle = `rgba(255,255,255,${a})`;
      g.lineWidth = w;
      g.beginPath();
      g.arc(224, 32, R, 0, TAU);
      g.stroke();
    });
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 30);
    q.addColorStop(0, "#fff");
    q.addColorStop(1, "rgba(255,255,255,0)");
    g.translate(288, 32);
    g.scale(1, 0.5);
    g.fillStyle = q;
    g.fillRect(-30, -30, 60, 60);
  }
  /* E : l'écran, en unités { W, ex, H, sol(z) = ligne du sable }. Rend pas(dt, nuit, pose) : avance de dt secondes, puis
     pose(i, case, x, y, z, largeur, hauteur, rx, ry, rz, opacité) pour chaque image */
  function petales(E) {
    const { W, H, ex } = E,
      TAU = Math.PI * 2,
      r = AQECRAN.RNG(5),
      NP = 24,
      dh = monte(H, E.sol(-20.5)),
      P = Array.from({ length: NP }, () => ({ v: 0 }));
    let nuit = 0,
      ici = null,
      attente = 1;
    const naitre = (avance) => {
      const p = P.find((q) => !q.v);
      if (!p) return;
      const g = r() < 0.6,
        pres = r() < 0.4,
        z = pres ? -14 + 7 * Math.pow(r(), 1.5) : -18.4;
      Object.assign(p, {
        v: (pres ? 25 : 19) * (0.85 + r() * 0.35),
        a: -avance,
        x: g ? (-0.05 + r() * 0.42) * W - ex : (0.84 + r() * 0.2) * W + ex,
        y: (0.215 + r() * (g ? 0.05 : 0.04)) * H,
        z,
        fin: pres ? E.sol(z) + 1 : (0.476 + r() * 0.029) * H + dh,
        eau: !pres,
        d: -(5 + r() * 9),
        am: 8 + r() * 12,
        w: 0.85 + r() * 0.4,
        p: r() * TAU,
        t: (pres ? 6.6 : 4.4) * (0.8 + r() * 0.5),
        im: Math.floor(r() * 3),
        pose: 0,
      });
    };
    for (let i = 0; i < 13; i++) naitre(-r() * 11);
    const reflets = Array.from({ length: 9 }, (_, i) => [ASTRE[0] * W + (r() - 0.5) * 14, (0.473 + i * 0.0052) * H + dh, 34 + r() * 34, r() * TAU]);
    let t = 0;
    return (dt, n, pose) => {
      t += dt;
      nuit = n;
      /* un pétale par note, si la musique s'entend ; sinon au même rythme, au hasard */
      const m = dt && typeof aqMT === "object" ? aqMT.ou() : null;
      if (m && NOTES[m[0]]) {
        if (ici && ici[0] === m[0] && m[1] > ici[1] && m[1] - ici[1] < 1) notes(m[0]).forEach(([s, k]) => s > ici[1] && s <= m[1] && (naitre(0), k > 1 && naitre(0.12)));
        ici = m;
      } else if (((ici = null), (attente -= dt) < 0)) (naitre(0), (attente = (nuit > 0.5 ? 0.7 : 0.5) * (1 + 2 * r())));
      const T4 = 3.92 + 0.44 * nuit;
      P.forEach((p, i) => {
        const R = NP + i;
        if (p.v) p.a += dt;
        if (!p.v || p.a < 0) return void (pose(i, 0, 0, 0, -20, 0, 0, 0, 0, 0, 0), pose(R, 3, 0, 0, -20, 0, 0, 0, 0, 0, 0));
        /* tant qu'il tombe : a = son âge ; posé : pose = depuis quand */
        const a = p.pose ? p.chute : p.a,
          w = (TAU * a) / (p.w * T4) + p.p;
        let x = p.x + p.d * a + p.am * (Math.sin(w) - Math.sin(p.p)),
          y = p.y + p.v * a * Math.min(1, 0.55 + a * 0.12);
        if (!p.pose && y >= p.fin) ((p.pose = 1e-4), (p.chute = a));
        else if (p.pose) p.pose += dt;
        if (p.pose) ((y = p.fin), p.eau && (x -= 3 * p.pose));
        const al = Math.min(1, p.a / 0.5) * (p.pose ? Math.max(0, 1 - Math.max(0, p.pose - 2.6) / 1.6) : 1),
          s = p.t * 2,
          k = p.eau ? p.pose / 2.6 : 0;
        if (p.pose) pose(i, p.im, x, y, p.z, s, s, -1.12, 0.12 * Math.sin(t * 1.3 + p.p), p.p, al);
        else pose(i, p.im, x, y, p.z, s, s, 1.05 * Math.sin(w * 1.5), 0.9 * Math.cos(w), 0.9 * Math.sin(w * 0.8) + p.p, al);
        const L = 6 + 34 * (1 - (1 - k) * (1 - k));
        pose(R, 3, x, p.fin + 1, p.z, L, L * 0.26, 0, 0, 0, k > 0 && k < 1 ? (0.8 - 0.3 * nuit) * (1 - k) : 0);
        if (al <= 0) p.v = 0;
      });
      reflets.forEach(([x, y, l, p], i) =>
        pose(2 * NP + i, 4, x, y, -20.45, l, 6.8, 0, 0, 0, Math.max(0, (0.5 - 0.14 * nuit) * (0.45 + 0.55 * Math.sin((TAU * t) / 3.3 + p)) * (1 - i / 11))),
      );
    };
  }

  AQECRAN.decor("zen", {
    brume: "#efd9d2",
    brumeNuit: "#4a4a80",
    cadre: 0.13,
    sol: ["#c4b0a4", "#5b527f"],
    sable: {
      graine: 23,
      b: "#f0ddcd",
      clair: "rgba(255,248,242,.55)",
      fonce: "rgba(190,140,130,.18)",
      creux: "rgba(160,112,108,.26)",
      crete: "rgba(255,252,248,.55)",
      grain1: "rgba(140,100,96,.35)",
      grain2: "rgba(255,252,248,.75)",
      eclats: ["#ffc4d3", "#fff0f3", "#f3a9bf", "#e2cbbd"],
    },
    peindre,
    /* balancement : durée d'un aller-retour des branches, le jour et la nuit (quatre temps de la musique) */
    balance: [3.92, 4.36],
    vie: { n: 57, images, teinte: ["#ffffff", "#ecc9ee"], creer: petales },
  });
}
