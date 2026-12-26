/* L'Atlantide, « La grande allée » (choisie sur maquette le 25 déc. 2026, puis « un peu plus en ruine ») : une allée dallée, deux
   rangées de colonnes brisées, le temple au dôme d'or percé ; la nuit, une lueur turquoise vient de l'intérieur, aucune fenêtre
   allumée. Peint par fonds-ecran.js. K = ce que les siècles ont fait : calque (peindre à part, casser, vieillir), trou, patine… */
{
  const cite = (O, N) =>
    N
      ? {
          eau: ["#0c3550", "#0f4a63", "#1a6a7c", "#2f8b93"],
          loin: "#2b7f8c",
          p: "#4d8791",
          p2: "#17455c",
          om: "#062338",
          cl: "#a9e6e0",
          or: "#c99a4c",
          or2: "#6f5a3c",
          lu: "#ffd98a",
          mo: "#2c7a6c",
          mo2: "#124a50",
          brume: "#175a70",
          solC: "#2a4e65",
          mote: "#bff5e6",
          banc: "#9fdfe0",
        }
      : {
          eau: ["#86d3c6", "#419fa0", "#5fb5ab", "#bfe0c6"],
          loin: "#8ccabb",
          p: "#dfe3cd",
          p2: "#5f9995",
          om: "#1e5a64",
          cl: "#fffdf0",
          or: "#eecb74",
          or2: "#b98d4a",
          lu: "#fff0bd",
          mo: "#7db47c",
          mo2: "#3f8272",
          brume: "#6fbcae",
          solC: "#a9ac98",
          mote: "#ffffff",
          banc: "#2f7f86",
        };
  const bati = (O, Z, C, N) => {
    const { u, css, mx, TAU, RNG, halo } = O,
      V = (c, d) => mx(c, C.loin, d);
    const S = {};
    /* colonne cannelée : x milieu, y pied, h hauteur, w largeur, d = part d'eau devant */
    S.col = (g, r, x, y, h, w, d = 0, o = {}) => {
      const c = V(C.p, d),
        cs = V(C.p2, d),
        cc = V(C.cl, d),
        om = V(C.om, d),
        hs = h - w * 0.62,
        y0 = y - w * 0.34,
        yt = y - hs,
        a = w * 0.5,
        b = w * 0.42,
        p = new Path2D();
      p.moveTo(x - a, y0);
      p.lineTo(x - b, yt);
      if (o.casse) for (let k = 0; k <= 5; k++) p.lineTo(x - b + (2 * b * k) / 5, yt + (k % 2 ? 1 : -1) * w * 0.16 * r() + (k / 5) * w * o.casse);
      else p.lineTo(x + b, yt);
      p.lineTo(x + a, y0);
      p.closePath();
      g.fillStyle = Z.lin(g, x - a, 0, x + a, 0, [
        [0, mx(c, cs, 0.35)],
        [0.24, mx(c, cc, 0.35)],
        [0.5, c],
        [1, cs],
      ]);
      g.fill(p);
      g.save();
      g.clip(p);
      for (let k = -2; k <= 2; k++) {
        const X = x + k * w * 0.19;
        g.fillStyle = css(cs, 0.5);
        g.beginPath();
        g.moveTo(X, y0);
        g.lineTo(X + k * -0.03 * w, yt - w);
        g.lineTo(X + w * 0.055 - k * 0.03 * w, yt - w);
        g.lineTo(X + w * 0.055, y0);
        g.fill();
        g.fillStyle = css(cc, 0.32);
        g.fillRect(X + w * 0.055, yt - w, w * 0.028, hs + w);
      }
      const nb = Math.round(h / (w * 2.1));
      for (let k = 1; k < nb; k++) {
        g.fillStyle = css(om, 0.2);
        g.fillRect(x - a, y0 - (k / nb) * hs + (r() - 0.5) * w * 0.3, w, Math.max(0.6, w * 0.03));
      }
      g.fillStyle = Z.lin(g, 0, y0, 0, y0 - h * 0.4, [
        [0, om, 0.28],
        [1, om, 0],
      ]);
      g.fillRect(x - a, yt, w, hs);
      g.restore();
      const bloc = (X, Y, L, E, k = 1) => {
        g.fillStyle = Z.lin(g, X - L / 2, 0, X + L / 2, 0, [
          [0, mx(c, cc, 0.25 * k)],
          [0.45, c],
          [1, cs],
        ]);
        g.beginPath();
        g.roundRect(X - L / 2, Y - E, L, E, E * 0.32);
        g.fill();
        g.fillStyle = css(cc, 0.4);
        g.fillRect(X - L * 0.46, Y - E, L * 0.8, Math.max(0.5, E * 0.16));
      };
      bloc(x, y, w * 1.36, w * 0.2);
      bloc(x, y - w * 0.18, w * 1.16, w * 0.18);
      if (!o.casse) {
        bloc(x, yt + w * 0.02, w * 0.98, w * 0.12);
        g.fillStyle = Z.lin(g, x - w * 0.6, 0, x + w * 0.6, 0, [
          [0, mx(c, cc, 0.3)],
          [0.5, c],
          [1, cs],
        ]);
        g.beginPath();
        g.moveTo(x - w * 0.42, yt - w * 0.08);
        g.quadraticCurveTo(x - w * 0.46, yt - w * 0.34, x - w * 0.64, yt - w * 0.4);
        g.lineTo(x + w * 0.64, yt - w * 0.4);
        g.quadraticCurveTo(x + w * 0.46, yt - w * 0.34, x + w * 0.42, yt - w * 0.08);
        g.fill();
        bloc(x, yt - w * 0.38, w * 1.36, w * 0.2);
      }
    };
    /* algues et mousse accrochées */
    S.algue = (g, r, x, y, L, w, d = 0) => {
      for (let i = 0; i < 5; i++) {
        const X = x + (i - 2) * w * 0.24 + (r() - 0.5) * w * 0.1,
          l = L * (0.45 + r() * 0.6);
        g.strokeStyle = css(V(i % 2 ? C.mo : C.mo2, d));
        g.lineWidth = Math.max(0.8, w * (0.07 + r() * 0.05));
        g.beginPath();
        g.moveTo(X, y);
        g.quadraticCurveTo(X + (r() - 0.5) * l * 0.3, y + l * 0.5, X + (r() - 0.5) * l * 0.35, y + l);
        g.stroke();
      }
    };
    S.mousse = (g, r, x, y, w, h, d = 0) => {
      const f = O.galet(r, x, y, w, h, 0, 0.24, 11);
      g.fillStyle = Z.lin(g, 0, y - h, 0, y + h, [
        [0, mx(V(C.mo, d), "#ffffff", 0.14)],
        [1, V(C.mo2, d)],
      ]);
      g.fill(f);
    };
    S.pave = (g, x0, y0, x1, y1, c, c2) => {
      g.fillStyle = Z.lin(g, x0, y0, x1, y1, [
        [0, c],
        [1, c2],
      ]);
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
    };
    /* fenêtre en plein cintre */
    S.fen = (g, x, y, w, h, d, on) => {
      g.fillStyle = css(on ? V(C.lu, d * 0.35) : V(C.om, d + 0.1), on ? 0.95 : 0.72);
      g.beginPath();
      g.moveTo(x - w / 2, y);
      g.lineTo(x - w / 2, y - h + w / 2);
      g.arc(x, y - h + w / 2, w / 2, Math.PI, 0);
      g.lineTo(x + w / 2, y);
      g.fill();
      on && halo(g, x, y - h * 0.5, h * 1.5, C.lu, 0.36);
    };
    S.dome = (g, x, y, R, d, o = {}) => {
      const c = V(o.or === 0 ? C.p : C.or, d),
        c2 = V(o.or === 0 ? C.p2 : C.or2, d);
      g.fillStyle = Z.lin(g, x - R, y - R, x + R, y, [
        [0, mx(c, C.cl, 0.4)],
        [0.4, c],
        [1, c2],
      ]);
      g.beginPath();
      g.moveTo(x - R, y);
      g.bezierCurveTo(x - R * 1.02, y - R * 1.0, x - R * 0.36, y - R * 1.16, x, y - R * 1.22);
      g.bezierCurveTo(x + R * 0.36, y - R * 1.16, x + R * 1.02, y - R, x + R, y);
      g.fill();
      g.strokeStyle = css(c2, 0.45);
      g.lineWidth = Math.max(0.5, R * 0.035);
      [-0.62, -0.24, 0.24, 0.62].forEach((k) => {
        g.beginPath();
        g.moveTo(x + k * R, y);
        g.quadraticCurveTo(x + k * R * 1.02, y - R * 0.86, x, y - R * 1.2);
        g.stroke();
      });
      g.fillStyle = css(c);
      g.fillRect(x - R * 0.05, y - R * 1.52, R * 0.1, R * 0.34);
      g.beginPath();
      g.arc(x, y - R * 1.52, R * 0.09, 0, TAU);
      g.fill();
    };
    /* bloc de maison : corniche, fenêtres */
    S.maison = (g, r, x, y, w, h, d, o = {}) => {
      const c = V(C.p, d),
        c2 = V(C.p2, d);
      g.fillStyle = Z.lin(g, x - w / 2, 0, x + w / 2, 0, [
        [0, mx(c, C.cl, 0.25)],
        [0.55, c],
        [0.56, mx(c, c2, 0.35)],
        [1, mx(c, c2, 0.72)],
      ]);
      g.fillRect(x - w / 2, y - h, w, h);
      g.fillStyle = css(mx(c, C.cl, 0.4));
      g.fillRect(x - w * 0.55, y - h - h * 0.05, w * 1.1, Math.max(1, h * 0.07));
      g.fillStyle = css(c2, 0.45);
      g.fillRect(x - w * 0.5, y - h + h * 0.03, w, Math.max(0.6, h * 0.035));
      const nf = Math.max(1, Math.round(w / (8.5 * u))),
        ne = Math.max(1, Math.round(h / (17 * u))),
        fw = (w / nf) * 0.36;
      for (let j = 0; j < ne; j++)
        for (let i = 0; i < nf; i++) S.fen(g, x - w / 2 + ((i + 0.5) * w) / nf, y - (j * h) / ne - (h / ne) * 0.2, fw, (h / ne) * 0.54, d, N && r() < (C.vide || 0.62));
      o.dome && S.dome(g, x, y - h - h * 0.04, w * 0.42 * o.dome, d);
      if (o.toit) {
        g.fillStyle = Z.lin(g, x - w * 0.6, 0, x + w * 0.6, 0, [
          [0, V(mx(C.or, C.cl, 0.2), d)],
          [0.5, V(C.or, d)],
          [1, V(C.or2, d)],
        ]);
        g.beginPath();
        g.moveTo(x - w * 0.6, y - h - h * 0.03);
        g.lineTo(x, y - h - w * 0.3);
        g.lineTo(x + w * 0.6, y - h - h * 0.03);
        g.fill();
      }
    };
    /* temple : marches, colonnes, fronton doré ; o.dome = coupole derrière */
    S.temple = (g, r, x, y, w, h, d, o = {}) => {
      const c = V(C.p, d),
        c2 = V(C.p2, d),
        cc = V(C.cl, d),
        nm = o.m || 4,
        hm = h * 0.05;
      if (o.dome) {
        const R = w * 0.27;
        S.pave(g, x - R * 1.08, y - h * 1.12, x + R * 1.08, y - h * 0.8, mx(c, cc, 0.1), c2);
        for (let i = 0; i < 7; i++) S.fen(g, x - R + ((i + 0.5) * (2 * R)) / 7, y - h * 0.94, R * 0.13, h * 0.12, d, N);
        S.dome(g, x, y - h * 1.1, R, d);
      }
      for (let k = 0; k < nm; k++) {
        const L = w * (1.2 - k * 0.05),
          Y = y - k * hm;
        S.pave(g, x - L / 2, Y - hm, x + L / 2, Y, mx(c, cc, 0.18), mx(c, c2, 0.45));
        g.fillStyle = css(cc, 0.6);
        g.fillRect(x - L / 2, Y - hm, L, Math.max(0.5, hm * 0.2));
      }
      const yb = y - nm * hm,
        hc = h * 0.44,
        n = o.n || 6;
      g.fillStyle = css(V(C.om, d + 0.08), N ? 0.9 : 0.62);
      g.fillRect(x - w * 0.47, yb - hc, w * 0.94, hc);
      if (N || o.lu) {
        g.save();
        g.beginPath();
        g.rect(x - w * 0.47, yb - hc, w * 0.94, hc);
        g.clip();
        halo(g, x, yb - hc * 0.3, w * 0.5, C.lu, N ? 0.95 : 0.6);
        g.restore();
      }
      for (let i = 0; i < n; i++) S.col(g, r, x - w * 0.43 + (i * w * 0.86) / (n - 1), yb, hc + 1, w * (0.5 / n), d);
      S.pave(g, x - w * 0.5, yb - hc - h * 0.1, x + w * 0.5, yb - hc, mx(c, cc, 0.3), mx(c, c2, 0.4));
      g.fillStyle = css(c2, 0.4);
      for (let i = 0; i < n * 2; i++) g.fillRect(x - w * 0.48 + (i * w * 0.96) / (n * 2), yb - hc - h * 0.075, w * 0.02, h * 0.05);
      const yf = yb - hc - h * 0.1;
      g.fillStyle = Z.lin(g, x - w * 0.5, yf, x + w * 0.5, yf - h * 0.2, [
        [0, V(mx(C.or, C.cl, 0.35), d)],
        [0.5, V(C.or, d)],
        [1, V(C.or2, d)],
      ]);
      g.beginPath();
      g.moveTo(x - w * 0.55, yf);
      g.lineTo(x, yf - h * 0.24);
      g.lineTo(x + w * 0.55, yf);
      g.fill();
      g.fillStyle = css(mx(c, c2, 0.3));
      g.beginPath();
      g.moveTo(x - w * 0.42, yf - h * 0.025);
      g.lineTo(x, yf - h * 0.185);
      g.lineTo(x + w * 0.42, yf - h * 0.025);
      g.fill();
      g.fillStyle = css(V(C.or, d));
      g.beginPath();
      g.arc(x, yf - h * 0.075, h * 0.038, 0, TAU);
      g.fill();
    };
    /* mur percé d'arcades */
    S.arcades = (g, r, x0, x1, y, h, pas, d, o = {}) => {
      const c = V(C.p, d),
        c2 = V(C.p2, d),
        Y = o.y || (() => y);
      const p = new Path2D();
      p.moveTo(x0, y + (o.pied || 0));
      for (let x = x0; x <= x1; x += 4) p.lineTo(x, Y(x) - h);
      p.lineTo(x1, Y(x1) - h);
      p.lineTo(x1, y + (o.pied || 0));
      p.closePath();
      for (let x = x0 + pas / 2; x < x1; x += pas) {
        const w = pas * 0.6,
          yy = Y(x),
          ha = h * 0.74;
        p.moveTo(x - w / 2, y + 9 * u);
        p.lineTo(x - w / 2, yy - ha + w / 2);
        p.arc(x, yy - ha + w / 2, w / 2, Math.PI, 0);
        p.lineTo(x + w / 2, y + 9 * u);
        p.closePath();
      }
      g.fillStyle = Z.lin(g, 0, y - h, 0, y, [
        [0, mx(c, C.cl, 0.2)],
        [1, mx(c, c2, 0.6)],
      ]);
      if (o.plein) {
        g.save();
        g.fillStyle = css(V(C.om, d + 0.12), 0.8);
        g.fillRect(x0, y - h, x1 - x0, h);
        g.restore();
        g.fillStyle = Z.lin(g, 0, y - h, 0, y, [
          [0, mx(c, C.cl, 0.2)],
          [1, mx(c, c2, 0.6)],
        ]);
      }
      g.fill(p, "evenodd");
      g.strokeStyle = css(mx(c, C.cl, 0.55));
      g.lineWidth = Math.max(1, h * 0.05);
      g.beginPath();
      for (let x = x0; x <= x1; x += 4) g.lineTo(x, Y(x) - h);
      g.stroke();
      g.strokeStyle = css(c2, 0.5);
      g.lineWidth = Math.max(0.7, h * 0.03);
      for (let x = x0 + pas / 2; x < x1; x += pas) {
        const w = pas * 0.6;
        g.beginPath();
        g.arc(x, Y(x) - h * 0.74 + w / 2, w / 2, Math.PI, 0);
        g.stroke();
        if (N && o.plein && r() < 0.7) halo(g, x, Y(x) - h * 0.25, h * 0.6, C.lu, 0.6);
      }
    };
    /* pierres taillées tombées */
    S.blocs = (g, r, x, y, n, k, d = 0) => {
      for (let i = 0; i < n; i++) {
        const w = (12 + r() * 16) * k * u,
          h = w * (0.42 + r() * 0.25),
          X = x + (i - n / 2) * 17 * k * u + (r() - 0.5) * 8 * u;
        g.save();
        g.translate(X, y);
        g.rotate((r() - 0.5) * 0.35);
        g.fillStyle = Z.lin(g, -w / 2, -h, w / 2, 0, [
          [0, V(mx(C.p, C.cl, 0.2), d)],
          [0.5, V(C.p, d)],
          [1, V(C.p2, d)],
        ]);
        g.beginPath();
        g.roundRect(-w / 2, -h * 0.8, w, h, 1.6 * u);
        g.fill();
        g.restore();
        if (r() < 0.6) S.mousse(g, r, X - w * 0.1, y - h * 0.78, w * 0.4, h * 0.2, d);
      }
    };
    return S;
  };
  const ruines = (O, Z, C, N, S) => {
    const { u, css, mx, TAU, halo, W, H } = O,
      V = (c, d) => mx(c, C.loin, d),
      K = {};
    /* calque à part : on y casse et on y vieillit sans toucher au reste */
    K.calque = (g, f, vieux, Zn) => {
      const [a, b, a2, b2] = Zn || [O.X0, O.Y0, O.X1, O.Y1],
        x0 = Math.max(O.X0, a),
        y0 = Math.max(O.Y0, b),
        x1 = Math.min(O.X1, a2),
        y1 = Math.min(O.Y1, b2);
      if (x1 - x0 < 1 || y1 - y0 < 1) return;
      const k = 2,
        c = document.createElement("canvas");
      c.width = Math.round((x1 - x0) * k);
      c.height = Math.round((y1 - y0) * k);
      const h = c.getContext("2d");
      h.scale(k, k);
      h.translate(-x0, -y0);
      h.lineCap = h.lineJoin = "round";
      f(h);
      if (vieux) {
        h.save();
        h.globalCompositeOperation = "source-atop";
        vieux(h);
        h.restore();
      }
      g.drawImage(c, x0, y0, x1 - x0, y1 - y0);
    };
    K.trou = (h, P) => {
      h.save();
      h.globalCompositeOperation = "destination-out";
      h.fillStyle = "#000";
      h.beginPath();
      P.forEach((p, i) => (i ? h.lineTo(...p) : h.moveTo(...p)));
      h.closePath();
      h.fill();
      h.restore();
    };
    /* coulures sombres, taches d'algue, pierre usée */
    K.patine = (h, r, x0, y0, x1, y1, d, q = 1) => {
      const w = x1 - x0,
        t = y1 - y0;
      for (let i = 0; i < (w / (5 * u)) * q; i++) {
        const x = x0 + r() * w,
          y = y0 + r() * t * 0.55,
          L = (14 + r() * 60) * u,
          l = (1.5 + r() * 5) * u;
        h.fillStyle = Z.lin(h, 0, y, 0, y + L, [
          [0, V(r() < 0.6 ? C.mo2 : C.om, d), 0.3],
          [1, V(C.mo2, d), 0],
        ]);
        h.fillRect(x, y, l, L);
      }
      for (let i = 0; i < ((w * t) / (520 * u * u)) * q; i++) {
        const x = x0 + r() * w,
          e = Math.pow(r(), 1.3),
          y = y0 + e * t,
          R = (1.4 + r() * 4.2) * u;
        h.fillStyle = css(V(r() < 0.75 - e ? C.mo : r() < 0.4 ? C.mo2 : C.p2, d), 0.12 + r() * 0.2);
        h.fill(O.galet(r, x, y, R * 1.5, R * 0.6, 0, 0.35, 9));
      }
    };
    /* fissure qui se divise */
    K.fissure = (g, r, x, y, L, a, w, d) => {
      const P = [[x, y]];
      let b = a;
      const n = Math.max(3, Math.round(L / (5 * u)));
      for (let i = 0; i < n; i++) {
        b = a + (r() - 0.5) * 1.5;
        const p = P[P.length - 1];
        P.push([p[0] + (Math.cos(b) * L) / n, p[1] + (Math.sin(b) * L) / n]);
        if (L > 18 * u && r() < 0.22) K.fissure(g, r, ...P[P.length - 1], L * 0.4, a + (r() < 0.5 ? -0.9 : 0.9), w * 0.6, d);
      }
      [
        [0.9 * u, C.cl, 0.35],
        [0, C.om, 0.6],
      ].forEach(([dx, c, al]) => {
        g.strokeStyle = css(V(c, d), al);
        g.lineWidth = w;
        g.beginPath();
        P.forEach((p, i) => (i ? g.lineTo(p[0] + dx, p[1]) : g.moveTo(p[0] + dx, p[1])));
        g.stroke();
      });
    };
    /* tronçon de colonne couché, à moitié ensablé */
    K.troncon = (g, r, x, y, L, w, rot, d) => {
      const c = V(C.p, d),
        cs = V(C.p2, d),
        cc = V(C.cl, d);
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      const e = w * 0.24;
      g.fillStyle = Z.lin(g, 0, -w, 0, 0, [
        [0, mx(c, cc, 0.4)],
        [0.35, c],
        [1, cs],
      ]);
      g.beginPath();
      g.moveTo(0, -w);
      g.lineTo(L, -w);
      g.ellipse(L, -w / 2, e, w / 2, 0, -Math.PI / 2, Math.PI / 2);
      g.lineTo(0, 0);
      g.fill();
      for (let k = 1; k < 5; k++) {
        const Y = -w + (k / 5) * w;
        g.fillStyle = css(cs, 0.42);
        g.fillRect(0, Y, L, w * 0.05);
        g.fillStyle = css(cc, 0.3);
        g.fillRect(0, Y + w * 0.05, L, w * 0.03);
      }
      g.fillStyle = Z.lin(g, -e, -w, e, 0, [
        [0, mx(c, cc, 0.3)],
        [1, mx(c, cs, 0.55)],
      ]);
      g.beginPath();
      g.ellipse(0, -w / 2, e, w / 2, 0, 0, TAU);
      g.fill();
      g.strokeStyle = css(cs, 0.6);
      g.lineWidth = Math.max(0.6, w * 0.03);
      g.stroke();
      g.beginPath();
      g.ellipse(0, -w / 2, e * 0.32, w * 0.16, 0, 0, TAU);
      g.stroke();
      g.restore();
    };
    /* sable amoncelé contre la pierre */
    K.dune = (g, x, y, w, h, c, c2) => {
      g.fillStyle = Z.lin(g, 0, y - h, 0, y + h * 0.25, [
        [0, c],
        [1, c2],
      ]);
      g.beginPath();
      g.moveTo(x - w, y + 2 * u);
      g.bezierCurveTo(x - w * 0.5, y, x - w * 0.36, y - h, x + w * 0.05, y - h);
      g.bezierCurveTo(x + w * 0.4, y - h, x + w * 0.6, y, x + w, y + 2 * u);
      g.fill();
    };
    /* temple d'or abîmé : coupole percée, une colonne tombée, fronton ébréché */
    K.temple = (g, r, x, y, w, h, d) => {
      const c = V(C.p, d),
        c2 = V(C.p2, d),
        cc = V(C.cl, d),
        or = V(C.or, d),
        or2 = V(C.or2, d),
        om = V(C.om, d + 0.06),
        hm = h * 0.05,
        R = w * 0.27,
        yd = y - h * 1.1,
        ZT = [x - w * 0.75, y - h * 2.1, x + w * 0.75, y + 4];
      /* intérieur sombre de la coupole, avec ses côtes */
      K.calque(
        g,
        (q) => {
          q.fillStyle = css(mx(om, C.loin, 0.1), 0.92);
          q.beginPath();
          q.moveTo(x - R * 0.93, yd);
          q.bezierCurveTo(x - R, yd - R * 0.96, x - R * 0.34, yd - R * 1.1, x, yd - R * 1.15);
          q.bezierCurveTo(x + R * 0.34, yd - R * 1.1, x + R, yd - R * 0.96, x + R * 0.93, yd);
          q.fill();
          q.strokeStyle = css(mx(or2, om, 0.35));
          q.lineWidth = 2.2 * u;
          [0.2, 0.52, 0.8].forEach((k) => {
            q.beginPath();
            q.moveTo(x + k * R, yd);
            q.quadraticCurveTo(x + k * R * 1.04, yd - R * 0.8, x + R * 0.04, yd - R * 1.1);
            q.stroke();
          });
          halo(q, x + R * 0.3, yd - R * 0.35, R * 0.8, C.lu2, N ? 0.55 : 0.18);
          K.trou(q, [
            [x + R * 0.5, yd - R * 1.4],
            [x + R * 0.36, yd - R * 1.0],
            [x + R * 0.62, yd - R * 0.92],
            [x + R * 0.72, yd - R * 0.66],
            [x + R * 1.2, yd - R * 0.6],
            [x + R * 1.2, yd - R * 1.4],
          ]);
        },
        null,
        ZT,
      );
      K.calque(
        g,
        (q) => {
          S.dome(q, x, yd, R, d);
          K.trou(q, [
            [x + R * 0.06, yd - R * 1.6],
            [x + R * 0.1, yd - R * 1.12],
            [x + R * 0.2, yd - R * 0.98],
            [x + R * 0.12, yd - R * 0.8],
            [x + R * 0.34, yd - R * 0.72],
            [x + R * 0.3, yd - R * 0.5],
            [x + R * 0.52, yd - R * 0.36],
            [x + R * 0.66, yd - R * 0.42],
            [x + R * 0.78, yd - R * 0.2],
            [x + R * 1.0, yd - R * 0.26],
            [x + R * 1.3, yd - R * 0.2],
            [x + R * 1.3, yd - R * 1.7],
          ]);
          K.trou(q, [
            [x - R * 0.7, yd - R * 0.62],
            [x - R * 0.56, yd - R * 0.68],
            [x - R * 0.47, yd - R * 0.55],
            [x - R * 0.58, yd - R * 0.42],
            [x - R * 0.7, yd - R * 0.48],
          ]);
        },
        (q) => {
          K.patine(q, r, x - R, yd - R * 1.2, x + R, yd, d, 1.2);
          K.fissure(q, r, x - R * 0.1, yd - R * 0.95, R * 0.9, 1.9, 1.1 * u, d);
        },
        ZT,
      );
      K.calque(
        g,
        (q) => {
          S.pave(q, x - R * 1.08, y - h * 1.12, x + R * 1.08, y - h * 0.8, mx(c, cc, 0.1), c2);
          for (let i = 0; i < 7; i++) {
            S.fen(q, x - R + ((i + 0.5) * (2 * R)) / 7, y - h * 0.94, R * 0.13, h * 0.12, d, 0);
            N && halo(q, x - R + ((i + 0.5) * (2 * R)) / 7, y - h * 0.98, h * 0.08, C.lu2, 0.4);
          }
          K.trou(q, [
            [x + R * 0.72, y - h * 1.16],
            [x + R * 0.78, y - h * 1.06],
            [x + R * 0.9, y - h * 1.04],
            [x + R * 0.98, y - h * 0.95],
            [x + R * 1.2, y - h * 0.95],
            [x + R * 1.2, y - h * 1.16],
          ]);
          for (let k = 0; k < 4; k++) {
            const L = w * (1.2 - k * 0.05),
              Y = y - k * hm;
            S.pave(q, x - L / 2, Y - hm, x + L / 2, Y, mx(c, cc, 0.18), mx(c, c2, 0.45));
            q.fillStyle = css(cc, 0.6);
            q.fillRect(x - L / 2, Y - hm, L, Math.max(0.5, hm * 0.2));
          }
          [
            [-0.42, 1, 0.05],
            [0.3, 0, 0.07],
            [0.12, 2, 0.04],
            [0.47, 2, 0.06],
          ].forEach(([k, m, l]) => {
            q.fillStyle = css(mx(c2, om, 0.3), 0.75);
            q.beginPath();
            const X = x + k * w,
              Y = y - m * hm - hm;
            q.moveTo(X, Y);
            q.lineTo(X + l * w * 0.3, Y + hm * 0.7);
            q.lineTo(X + l * w * 0.7, Y + hm * 0.45);
            q.lineTo(X + l * w, Y);
            q.fill();
          });
          const yb = y - 4 * hm,
            hc = h * 0.44,
            n = 6;
          q.fillStyle = css(V(C.om, d + 0.08), N ? 0.9 : 0.66);
          q.fillRect(x - w * 0.47, yb - hc, w * 0.94, hc);
          q.save();
          q.beginPath();
          q.rect(x - w * 0.47, yb - hc, w * 0.94, hc);
          q.clip();
          halo(q, x - w * 0.02, yb - hc * 0.25, w * 0.42, C.lu2, N ? 0.95 : 0.42);
          q.restore();
          for (let i = 0; i < n; i++)
            S.col(q, r, x - w * 0.43 + (i * w * 0.86) / (n - 1), yb, i === 4 ? hc * 0.42 : hc + 1, w * (0.5 / n), d, { casse: i === 4 ? 0.5 : 0 });
          S.pave(q, x - w * 0.5, yb - hc - h * 0.1, x + w * 0.5, yb - hc, mx(c, cc, 0.3), mx(c, c2, 0.4));
          q.fillStyle = css(c2, 0.4);
          for (let i = 0; i < n * 2; i++) q.fillRect(x - w * 0.48 + (i * w * 0.96) / (n * 2), yb - hc - h * 0.075, w * 0.02, h * 0.05);
          const yf = yb - hc - h * 0.1;
          q.fillStyle = Z.lin(q, x - w * 0.5, yf, x + w * 0.5, yf - h * 0.2, [
            [0, mx(or, cc, 0.3)],
            [0.5, or],
            [1, or2],
          ]);
          q.beginPath();
          q.moveTo(x - w * 0.55, yf);
          q.lineTo(x, yf - h * 0.24);
          q.lineTo(x + w * 0.55, yf);
          q.fill();
          q.fillStyle = css(mx(c, c2, 0.3));
          q.beginPath();
          q.moveTo(x - w * 0.42, yf - h * 0.025);
          q.lineTo(x, yf - h * 0.185);
          q.lineTo(x + w * 0.42, yf - h * 0.025);
          q.fill();
          q.fillStyle = css(or);
          q.beginPath();
          q.arc(x, yf - h * 0.075, h * 0.038, 0, TAU);
          q.fill();
          /* le coin droit est tombé */
          K.trou(q, [
            [x + w * 0.2, yf - h * 0.32],
            [x + w * 0.23, yf - h * 0.13],
            [x + w * 0.29, yf - h * 0.12],
            [x + w * 0.3, yf - h * 0.04],
            [x + w * 0.38, yf - h * 0.03],
            [x + w * 0.39, yf + h * 0.06],
            [x + w * 0.46, yf + h * 0.05],
            [x + w * 0.48, yf + h * 0.105],
            [x + w * 0.62, yf + h * 0.1],
            [x + w * 0.62, yf - h * 0.32],
          ]);
        },
        (q) => {
          K.patine(q, r, x - w * 0.6, y - h * 1.1, x + w * 0.6, y, d, 1.15);
          [
            [-0.3, 0.52, 0.2, 1.4],
            [0.1, 0.62, 0.16, 1.9],
            [-0.12, 0.08, 0.1, 1.2],
          ].forEach(([a, b, l, an]) => K.fissure(q, r, x + a * w, y - b * h, l * w, an, 1.1 * u, d));
        },
        ZT,
      );
      S.algue(g, r, x - w * 0.36, y - h * 0.7, 26 * u, 22 * u, d);
      S.algue(g, r, x + w * 0.24, y - h * 0.68, 20 * u, 16 * u, d);
      S.algue(g, r, x - R * 0.8, y - h * 1.1, 18 * u, 12 * u, d);
      S.mousse(g, r, x - w * 0.34, y - h * 0.755, 16 * u, 3 * u, d);
    };
    return K;
  };

  AQECRAN.decor("atlantide", {
    sol: ["#a9ac98", "#2a4e65"],
    brume: "#6fbcae",
    brumeNuit: "#175a70",
    sable: {
      graine: 9,
      b: "#e6e0ca",
      clair: "rgba(255,252,240,.5)",
      fonce: "rgba(170,165,140,.25)",
      creux: "rgba(160,152,120,.2)",
      crete: "rgba(255,255,248,.34)",
      grain1: "rgba(150,150,130,.4)",
      grain2: "rgba(255,255,255,.6)",
      eclats: ["#f4f2ea", "#d9ded8", "#c7d3cf", "#e8e1cf"],
    },
    /* sable sur un vieux dallage */
    sur(g, n) {
      const { RNG, galet } = AQECRAN,
        r = RNG(5);
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 4; i++) {
          if (r() < 0.32) {
            r();
            continue;
          }
          const w = n / 4,
            h = n / 5,
            x = i * w + (j % 2) * w * 0.5,
            y = j * h,
            a = 0.3 + r() * 0.5;
          for (const d of [0, -n]) {
            const f = galet(RNG(i * 7 + j * 31), x + d + w / 2, y + h / 2, w * 0.53, h * 0.55, 0, 0.05, 14);
            g.fillStyle = `rgba(108,128,116,${0.42 * a})`;
            g.save();
            g.translate(2, 5);
            g.fill(f);
            g.restore();
            g.fillStyle = `rgba(${206 + r() * 16},${212 + r() * 10},${194 + r() * 12},${a})`;
            g.fill(f);
          }
        }
    },
    peindre(O, N) {
      const { W, H, u, plan, halo, css, mx, solY } = O,
        Z = AQECRAN.outils(O),
        C = { ...cite(O, N), vide: 0.0001, lu2: N ? "#62f0d2" : "#d8fff0" },
        S = bati(O, Z, C, N),
        vx = 0.5 * W,
        vy = 0.448 * H,
        K = ruines(O, Z, C, N, S),
        sb = N ? "#58858a" : "#e4e0c2",
        sb2 = N ? "#285563" : "#a3b79c",
        g0 = -O.ex,
        g1 = W + O.ex; /* bords de l'écran */
      plan(-24, (g) => {
        Z.eau(g, [
          [-0.05, C.eau[0]],
          [0.2, C.eau[1]],
          [0.4, C.eau[2]],
          [0.5, C.eau[3]],
        ]);
        halo(g, vx, 0.36 * H, 0.36 * H, N ? "#5fc7c0" : "#f4f0c4", N ? 0.42 : 0.7);
        /* la ville au loin : murs éventrés, plus de toits */
        const r = O.RNG(4),
          loin = [];
        for (let x = 0.2; x * W < O.ex + 0.2 * W; x += 0.13 + 0.07 * r()) loin.push([-x, 26 + r() * 18, 50 + r() * 60], [1 + x, 26 + r() * 18, 50 + r() * 60]);
        K.calque(
          g,
          (q) => {
            [[0.1, 40, 96], [0.215, 26, 64], [0.8, 30, 70], [0.925, 42, 104], [-0.04, 30, 70], [1.05, 34, 80], ...loin].forEach(([x, w, h], i) => {
              S.maison(q, r, x * W, 0.475 * H, w * u, h * u, 0.62, { dome: i === 3 ? 0.9 : 0 });
              const X = x * W,
                t = 0.475 * H - h * u,
                a = w * u;
              i === 3
                ? K.trou(q, [
                    [X, t - a],
                    [X + a * 0.06, t - a * 0.28],
                    [X + a * 0.2, t - a * 0.2],
                    [X + a * 0.24, t + a * 0.1],
                    [X + a * 0.46, t + a * 0.3],
                    [X + a * 0.8, t + a * 0.36],
                    [X + a * 0.8, t - a],
                  ])
                : K.trou(q, [
                    [X - a, t - a],
                    [X - a, t + a * 0.1],
                    [X - a * 0.36, t + a * (0.06 + 0.4 * r())],
                    [X - a * 0.12, t + a * 0.16],
                    [X + a * 0.1, t + a * (0.3 + 0.5 * r())],
                    [X + a * 0.34, t + a * 0.4],
                    [X + a * 0.8, t + a * (0.4 + 0.7 * r())],
                    [X + a, t - a],
                  ]);
            });
          },
          (q) => K.patine(q, r, O.X0, 0.33 * H, O.X1, 0.48 * H, 0.6, 0.8),
          [O.X0, 0.24 * H, O.X1, 0.5 * H],
        );
        K.temple(g, r, vx, 0.485 * H, 0.42 * W, 0.2 * H, 0.27);
        Z.banc(g, 5, 0.6 * W, 0.215 * H, 13, 34 * u, C.banc, 0.5, -1, 1);
      });
      plan(-20, (g) => {
        /* allée : dalles déplacées, mangées par le sable */
        const y0 = 0.482 * H,
          y1 = solY(-20) + 30 * u,
          X = (s, y) => vx + s * (y - vy) * 1.25,
          r = O.RNG(12);
        K.calque(
          g,
          (q) => {
            q.fillStyle = Z.lin(q, 0, y0, 0, y1, [
              [0, mx(C.p, C.loin, 0.35)],
              [1, mx(C.p, C.p2, 0.35)],
            ]);
            q.beginPath();
            q.moveTo(X(-1, y0), y0);
            q.lineTo(X(1, y0), y0);
            q.lineTo(X(1, y1), y1);
            q.lineTo(X(-1, y1), y1);
            q.fill();
            q.strokeStyle = css(C.p2, 0.5);
            q.lineWidth = u;
            for (let k = 0; k < 9; k++) {
              const y = y0 + (y1 - y0) * Math.pow(k / 9, 1.5);
              q.beginPath();
              q.moveTo(X(-1, y), y);
              q.lineTo(X(1, y), y);
              q.stroke();
              for (let j = -2; j < 3; j++) {
                const e = X((j + (k % 2) * 0.5) / 2.6, y),
                  y2 = y0 + (y1 - y0) * Math.pow((k + 1) / 9, 1.5);
                q.beginPath();
                q.moveTo(e, y);
                q.lineTo(X((j + (k % 2) * 0.5) / 2.6, y2), y2);
                q.stroke();
              }
            }
          },
          (q) => {
            K.patine(q, r, 0.2 * W, y0, 0.8 * W, y1, 0.1, 0.8);
            for (let i = 0; i < 9; i++) {
              const t = r(),
                y = y0 + 4 * u + t * (y1 - y0);
              q.fillStyle = css(mx(sb, C.loin, 0.3 * (1 - t)), 0.72);
              q.fill(O.galet(r, vx + (r() - 0.5) * W * (0.25 + t * 0.5), y, (18 + 34 * r()) * u * (0.5 + t), (3 + 4 * r()) * u, 0, 0.2, 10));
            }
          },
        );
        const P = (s, c) => [vx + c * 0.62 * W * s, vy + 0.165 * H * s, 0.47 * H * s, 47 * u * s];
        const cas = { "-1": [0, 0, 0.62, 0, 0], 1: [0.74, 0, 0.36, 0.6, 0.2] };
        [-1, 1].forEach((c) => {
          const L = [0.27, 0.34, 0.435, 0.56, 0.73],
            d = (i) => 0.29 - i * 0.065;
          if (c < 0)
            K.calque(
              g,
              (q) => {
                const A = P(0.25, c),
                  B = P(0.77, c),
                  ax = A[0],
                  ay = A[1] - A[2],
                  bx = B[0],
                  by = B[1] - B[2],
                  ea = 0.62 * A[3],
                  eb = 0.62 * B[3];
                q.fillStyle = Z.lin(q, ax, 0, bx, 0, [
                  [0, mx(C.p, C.loin, 0.36)],
                  [1, mx(C.p, C.p2, 0.1)],
                ]);
                q.beginPath();
                q.moveTo(ax, ay);
                q.lineTo(ax, ay - ea);
                q.lineTo(bx, by - eb);
                q.lineTo(bx, by);
                q.fill();
                q.fillStyle = css(mx(C.or, C.loin, 0.15));
                q.beginPath();
                q.moveTo(ax, ay - ea * 0.92);
                q.lineTo(ax, ay - ea * 1.18);
                q.lineTo(bx - 4 * u, by - eb * 1.18);
                q.lineTo(bx - 4 * u, by - eb * 0.92);
                q.fill();
                q.strokeStyle = css(C.p2, 0.4);
                q.lineWidth = u;
                q.beginPath();
                q.moveTo(ax, ay - ea * 0.4);
                q.lineTo(bx, by - eb * 0.4);
                q.stroke();
                const at = (s) => [P(s, c)[0], P(s, c)[1] - P(s, c)[2], P(s, c)[3] * 0.7];
                const p = at(0.4),
                  m = at(0.52);
                K.trou(q, [
                  [p[0], p[1] + 9 * u],
                  [p[0] - 2 * u, p[1] - p[2] * 0.4],
                  [p[0] + 5 * u, p[1] - p[2] * 1.4],
                  [(p[0] + m[0]) / 2, (p[1] + m[1]) / 2 - 40 * u],
                  [m[0] - 3 * u, m[1] - m[2] * 1.6],
                  [m[0] + 4 * u, m[1] - m[2] * 0.8],
                  [m[0] - 2 * u, m[1] + 9 * u],
                ]);
              },
              (q) => K.patine(q, r, -0.02 * W, 0.12 * H, 0.36 * W, 0.4 * H, 0.15, 1),
            );
          L.forEach((s, i) => {
            const [x, y, h, w] = P(s, c),
              k = cas[c][i];
            K.calque(
              g,
              (q) => {
                S.col(q, r, x, y, k ? h * k : h, w, d(i), { casse: k ? 0.5 : 0 });
              },
              (q) => {
                K.patine(q, r, x - w * 0.7, y - (k ? h * k : h), x + w * 0.7, y, d(i), 1.4);
                i > 1 && K.fissure(q, r, x + (r() - 0.5) * w * 0.4, y - h * (k || 1) * (0.5 + r() * 0.3), h * 0.22, 1.3 + r() * 0.5, Math.max(0.8, w * 0.03), d(i));
              },
              [x - w * 1.2, y - h - w, x + w * 1.2, y + w * 0.4],
            );
            K.dune(g, x + 2 * u, y + 1 * u, w * 1.15, w * (0.2 + r() * 0.16), mx(sb, C.loin, d(i)), mx(sb2, C.loin, d(i)));
          });
          if (c < 0)
            [
              [0.34, 0.8],
              [0.56, 1],
            ].forEach(([s, k]) => {
              const [x, y, h, w] = P(s, c);
              S.algue(g, r, x, y - h, w * 2 * k, w * 1.2, 0.1);
            });
          else S.algue(g, r, P(0.34, c)[0], P(0.34, c)[1] - P(0.34, c)[2], 24 * u, 15 * u, 0.2);
        });
        /* tablette couchée : la colonnade continue sur les côtés, de plus en plus ruinée */
        for (let k = 0; O.ex > 90 && k * 84 < O.ex - 40; k++)
          [-1, 1].forEach((c) => {
            const x = vx + c * (0.56 * W + k * 84 + r() * 20),
              y = (0.548 + 0.006 * r()) * H,
              h = (r() < 0.3 ? 0.42 : 0.1 + 0.2 * r()) * H,
              w = 32 + r() * 8;
            K.calque(
              g,
              (q) => S.col(q, r, x, y, h, w, 0.12, { casse: h < 0.4 * H ? 0.5 : 0 }),
              (q) => K.patine(q, r, x - w, y - h, x + w, y, 0.12, 1.4),
              [x - w * 1.2, y - h - w, x + w * 1.2, y + w * 0.4],
            );
            S.algue(g, r, x, y - h + (h < 0.4 * H ? w * 0.87 : 4), 26, w, 0.12); /* colonne cassée : son haut est plus bas */
            K.dune(g, x, y + 1, w * 1.2, w * 0.3, mx(sb, C.loin, 0.12), mx(sb2, C.loin, 0.12));
          });
        /* une colonne entière couchée en travers, à droite */
        K.calque(
          g,
          (q) => {
            K.troncon(q, r, 0.655 * W, 0.553 * H, 46 * u, 21 * u, 0.05, 0.1);
            K.troncon(q, r, 0.8 * W, 0.561 * H, 30 * u, 21 * u, -0.08, 0.1);
          },
          (q) => K.patine(q, r, 0.62 * W, 0.52 * H, 0.92 * W, 0.565 * H, 0.1, 1.3),
          [0.6 * W, 0.5 * H, 0.95 * W, 0.59 * H],
        );
        K.dune(g, 0.76 * W, 0.562 * H, 74 * u, 7 * u, mx(sb, C.loin, 0.14), mx(sb2, C.loin, 0.14));
        S.mousse(g, r, 0.7 * W, 0.528 * H, 13 * u, 3 * u, 0.1);
        S.blocs(g, r, 0.3 * W, 0.546 * H, 2, 0.6, 0.12);
        K.dune(g, 0.3 * W, 0.549 * H, 30 * u, 4 * u, mx(sb, C.loin, 0.16), mx(sb2, C.loin, 0.16));
      });
      plan(-11, (g) => {
        const r = O.RNG(31),
          b = solY(-11) + 5 * u;
        K.calque(
          g,
          (q) => {
            S.col(q, r, g0 - 0.045 * W, b, 0.86 * H, 78 * u, 0, {});
            S.col(q, r, g1 + 0.05 * W, b, 0.3 * H, 78 * u, 0, { casse: 0.45 });
          },
          (q) => {
            K.patine(q, r, g0 - 0.2 * W, 0.12 * H, g0 + 0.09 * W, b, 0, 1.6);
            K.patine(q, r, g1 - 0.07 * W, 0.3 * H, g1 + 0.2 * W, b, 0, 1.6);
            K.fissure(q, r, g0 + 0.01 * W, 0.3 * H, 0.16 * H, 1.75, 1.6 * u, 0);
            K.fissure(q, r, g0, 0.52 * H, 0.07 * H, 1.1, 1.4 * u, 0);
            K.fissure(q, r, g1 - 0.015 * W, 0.42 * H, 0.12 * H, 1.5, 1.6 * u, 0);
          },
        );
        [
          [-0.045, 0.2, 52],
          [-0.045, 0.43, 30],
        ].forEach(([x, y, L]) => {
          S.mousse(g, r, g0 + x * W, y * H, 34 * u, 7 * u);
          S.algue(g, r, g0 + x * W, y * H + 3 * u, L * u, 58 * u);
        });
        /* sur le haut cassé de la colonne de droite (avant : à une hauteur fixe, les algues flottaient dans le vide) */
        const hd = b - 0.3 * H + 78 * u * 0.84;
        S.mousse(g, r, g1 + 0.05 * W, hd, 34 * u, 7 * u);
        S.algue(g, r, g1 + 0.05 * W, hd + 2 * u, 46 * u, 52 * u);
        S.mousse(g, r, g0 + 0.01 * W, b - 12 * u, 40 * u, 12 * u);
        S.mousse(g, r, g1 + (0.99 - 1) * W, b - 11 * u, 42 * u, 11 * u);
        S.blocs(g, r, g0 + 0.17 * W, b, 2, 0.95);
        S.blocs(g, r, g1 + (0.87 - 1) * W, b, 2, 0.9);
        K.dune(g, g0 + 0.05 * W, b + 1 * u, 90 * u, 11 * u, sb, sb2);
        K.dune(g, g1 + (0.97 - 1) * W, b + 1 * u, 84 * u, 11 * u, sb, sb2);
        Z.touffe(g, r, g0 + 0.235 * W, b + 2 * u, 26 * u, 7, C.mo, C.mo2, 1);
        Z.touffe(g, r, g1 + (0.8 - 1) * W, b + 2 * u, 20 * u, 6, C.mo, C.mo2, 1);
        if (N)
          for (let i = 0; i < 22; i++)
            O.point(g, r() < 0.5 ? g0 + r() * 0.12 * W : g1 - (0.1 - r() * 0.12) * W, (0.2 + r() * 0.42) * H, (0.6 + r() * 0.6) * u, "#6df2d6", 0.7);
      });
    },
  });
}
