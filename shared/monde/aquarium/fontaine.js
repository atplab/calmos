/* Fontaine de l'Atlantide (déc. 2026, choisie par l'utilisateur à la place de la grande arche : « comme on peut placer une arche
   déjà ») : marbre, or et mousse du fond (fonds-atlantide.js). AQFONTAINE(g, w, h, nuit) la peint dans un canvas : cadre de
   100 × 100, sol à y = 95, haut du bouton d'or à y = 36. La nuit, les bassins brillent. Les bulles sont de vraies bulles (scene-3d.js). */
window.AQFONTAINE = (() => {
  let C; const TAU = Math.PI * 2, CJ = { p: "#dfe3cd", p2: "#5f9995", om: "#1e5a64", cl: "#fffdf0", or: "#eecb74", or2: "#a97d40", mo: "#7db47c", mo2: "#3f8272" };
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mx = (a, b, k) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); }, al = (h, o) => `rgba(${hx(h)},${o})`;
  const rng = (a) => () => ((a = (a * 16807) % 2147483647) / 2147483647);
  return (g, W, H, N) => {
    g.scale(W / 100, H / 100); g.lineJoin = g.lineCap = "round"; const r = rng(41), nt = (c, k) => (N ? mx(c, "#0f4a60", k) : c); C = Object.fromEntries(Object.entries(CJ).map(([k, c]) => [k, nt(c, /^or/.test(k) ? 0.22 : 0.4)]));
    const lin = (x0, y0, x1, y1, S) => { const q = g.createLinearGradient(x0, y0, x1, y1); S.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
    const MARB = (x0, x1) => lin(x0, 0, x1, 0, [[0, mx(C.p, C.p2, 0.3)], [0.22, mx(C.p, C.cl, 0.4)], [0.5, C.p], [1, mx(C.p, C.p2, 0.9)]]), OR = (x0, x1, y0 = 0, y1 = 0) => lin(x0, y0, x1, y1, [[0, mx(C.or, C.or2, 0.25)], [0.25, mx(C.or, C.cl, 0.5)], [0.52, C.or], [1, C.or2]]);
    const F = (f, c) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); }, S = (f, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); }, dans = (f, d) => { g.save(); g.beginPath(); f(); g.clip(); d(); g.restore(); };
    const poly = (P) => P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
    const fiss = (x, y, L, a, w = 0.45) => { const P = [[x, y]], n = Math.max(3, Math.round(L / 2.6)); for (let i = 0; i < n; i++) { const b = a + (r() - 0.5) * 1.5, p = P[P.length - 1]; P.push([p[0] + (Math.cos(b) * L) / n, p[1] + (Math.sin(b) * L) / n]); if (L > 8 && r() < 0.28) fiss(...P[P.length - 1], L * 0.4, a + (r() < 0.5 ? -0.9 : 0.9), w * 0.6); } S(() => poly(P.map((p) => [p[0] + 0.45, p[1]])), al(C.cl, 0.5), w); S(() => poly(P), al(C.om, 0.62), w); };
    const taches = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + Math.pow(r(), 1.3) * (y1 - y0), a = 0.6 + r() * 1.8; F(() => g.ellipse(x, y, a, a * 0.5, (r() - 0.5) * 0.6, 0, TAU), al(r() < 0.6 ? C.mo : C.p2, 0.16 + r() * 0.16)); } };
    /* mousse le long d'une courbe pt(u) (0 à 1), épaisseur e vers le bas */
    const mousse = (pt, e) => { const A = [], B = []; for (let i = 0; i <= 24; i++) { const u = i / 24, [x, y] = pt(u), k = Math.pow(Math.sin(Math.PI * u), 0.5); A.push([x, y - 0.5 * k]); B.unshift([x, y + e * k * (0.55 + 0.45 * Math.abs(Math.sin(u * 9 + e)))]); } const P = A.concat(B), ys = P.map((p) => p[1]); F(() => poly(P), lin(0, Math.min(...ys), 0, Math.max(...ys), [[0, mx(C.mo, "#ffffff", 0.18)], [1, C.mo2]])); };
    const algue = (x, y, L, w) => { for (let i = 0; i < 4; i++) { const X = x + (i - 1.5) * w * 0.35, l = L * (0.45 + r() * 0.6); S(() => { g.moveTo(X, y); g.quadraticCurveTo(X + (r() - 0.5) * l * 0.3, y + l * 0.5, X + (r() - 0.5) * l * 0.3, y + l); }, i % 2 ? C.mo : C.mo2, 0.7 + r() * 0.5); } };
    /* tambour rond vu d'un peu haut */
    const tamb = (x, y, R, k, h, f, o = {}) => { const q = () => { g.moveTo(x - R, y); g.lineTo(x - R, y + h); g.ellipse(x, y + h, R, R * k, 0, Math.PI, 0, true); g.lineTo(x + R, y); g.ellipse(x, y, R, R * k, 0, 0, Math.PI); }; F(q, f || MARB(x - R, x + R)); dans(q, () => { g.fillStyle = lin(0, y, 0, y + h + R * k, [[0, al(C.om, 0)], [1, al(C.om, 0.3)]]); g.fillRect(x - R, y, 2 * R, h + R * k); o.sur && o.sur(); }); F(() => g.ellipse(x, y, R, R * k, 0, 0, TAU), o.des || lin(x - R, y, x + R, y, [[0, mx(C.p, C.cl, 0.5)], [0.6, mx(C.p, C.cl, 0.15)], [1, mx(C.p, C.p2, 0.35)]])); S(() => g.ellipse(x, y, R - 0.25, R * k - 0.15, 0, 0, Math.PI), al(C.cl, 0.75), 0.5); };
    const joints = (x, y, R, k, h, n, d = 0) => { for (let i = 0; i < n; i++) { const a = ((i + 0.5 + d) / n) * Math.PI, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R * k; S(() => { g.moveTo(X, Y); g.lineTo(X, Y + h); }, al(C.om, 0.32), 0.4); } };
    const canne = (x, y, R, k, h, n) => { for (let i = 0; i < n; i++) { const a = Math.PI - ((i + 0.5) / n) * Math.PI, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R * k, w = Math.max(0.3, Math.sin(a) * R * 0.09); g.fillStyle = al(C.p2, 0.5); g.fillRect(X - w / 2, Y, w, h); g.fillStyle = al(C.cl, 0.4); g.fillRect(X + w / 2, Y, w * 0.45, h); } };
    const sable = (x, y, w, h) => { const q = lin(0, y - h, 0, y + 3, N ? [[0, "#6f969b"], [0.55, "#4f7f8a"], [1, "rgba(70,120,132,0)"]] : [[0, "#e3e4cb"], [0.55, "#cbd1b4"], [1, "rgba(190,199,168,0)"]]); F(() => { g.moveTo(x - w, y + 3); g.bezierCurveTo(x - w * 0.75, y + 1, x - w * 0.5, y - h, x - w * 0.1, y - h * 0.9); g.bezierCurveTo(x + w * 0.35, y - h * 0.8, x + w * 0.7, y + 0.6, x + w, y + 3); }, q); };
    const bulles = (L) => L.forEach(([x, y, R]) => { F(() => g.arc(x, y, R, 0, TAU), "rgba(240,255,252,.28)"); S(() => g.arc(x, y, R, 0, TAU), "rgba(250,255,253,.75)", 0.25); F(() => g.arc(x - R * 0.35, y - R * 0.35, R * 0.22, 0, TAU), "rgba(255,255,255,.95)"); });
    const lueur = (x, y, R, c, o) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, al(c, o)); q.addColorStop(0.45, al(c, o * 0.35)); q.addColorStop(1, al(c, 0)); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); };
    const bloc = (x, y, w, h, a) => { g.save(); g.translate(x, y); g.rotate(a); F(() => g.roundRect(-w / 2, -h, w, h, 0.8), lin(-w / 2, -h, w / 2, 0, [[0, mx(C.p, C.cl, 0.3)], [0.5, C.p], [1, mx(C.p, C.p2, 0.9)]])); g.restore(); };

    {
      const x = 50, k = 0.17;
      F(() => g.ellipse(x, 94, 47, 5, 0, 0, TAU), al(C.om, 0.14));
      tamb(x, 85, 44, k, 4.5, null, { sur: () => { joints(x, 85, 44, k, 5, 13); taches(8, 88, 92, 98, 16); } });
      tamb(x, 80, 38.5, k, 4.4, null, { sur: () => { joints(x, 80, 38.5, k, 5, 11, 0.4); taches(12, 82, 88, 92, 14); fiss(72, 82, 8, 1.8); } });
      const eau = lin(0, 64, 0, 76, N ? [[0, "#c9fff0"], [0.5, "#6fe6d2"], [1, "#3aa8a8"]] : [[0, "#d9fff2"], [0.45, "#8fdccc"], [1, "#4fa9a4"]]);
      /* grand bassin cannelé, bandeau d'or, un éclat manque au bord */
      tamb(x, 69, 33, k, 9.5, null, { des: mx(C.p, C.cl, 0.25), sur: () => { canne(x, 71.4, 33, k, 9, 17); g.fillStyle = OR(17, 83); S(() => g.ellipse(x, 70.9, 33, 33 * k, 0, 0, Math.PI), OR(17, 83), 1.2); taches(18, 74, 82, 86, 12); fiss(33, 75, 9, 1.4); } });
      F(() => g.ellipse(x, 69, 30, 30 * k, 0, 0, TAU), eau);
      S(() => g.ellipse(x, 69, 30, 30 * k, 0, Math.PI, TAU), al(C.om, 0.4), 0.9);
      [22, 15].forEach((R, i) => S(() => g.ellipse(x, 69.3, R, R * k, 0, 0.2 + i, Math.PI - 0.3 + i), "rgba(255,255,255,.6)", 0.4));
      /* fût et vasque haute */
      tamb(x, 52, 5.2, 0.2, 17, null, { sur: () => { canne(x, 52, 5.2, 0.2, 18, 7); } }); tamb(x, 67.4, 7.6, 0.18, 1.8);
      const V = () => { g.moveTo(x - 18, 45); g.bezierCurveTo(x - 16, 51.5, x - 8, 54, x - 4.6, 55); g.lineTo(x + 4.6, 55); g.bezierCurveTo(x + 8, 54, x + 16, 51.5, x + 18, 45); };
      F(V, MARB(x - 18, x + 18)); dans(V, () => { for (let i = -4; i <= 4; i++) S(() => { g.moveTo(x + i * 4, 44); g.quadraticCurveTo(x + i * 3.6, 51, x + i * 1, 56); }, al(C.p2, 0.45), 0.7); S(() => g.ellipse(x, 46.6, 18, 3, 0, 0, Math.PI), OR(32, 68), 1); taches(33, 46, 67, 55, 6); });
      F(() => g.ellipse(x, 45, 18, 3, 0, 0, TAU), mx(C.p, C.cl, 0.35)); F(() => g.ellipse(x, 45.1, 15.8, 2.4, 0, 0, TAU), eau);
      /* bouton d'or d'où montent les bulles ; filets d'eau claire */
      F(() => { g.moveTo(47.6, 45.4); g.quadraticCurveTo(46.6, 40, 50, 36.4); g.quadraticCurveTo(53.4, 40, 52.4, 45.4); }, OR(46.6, 53.6));
      [[34, 46.8, 33, 68.6], [66, 46.8, 67.6, 68.8], [43, 48, 42, 70.6]].forEach(([a, b, c, d]) => S(() => { g.moveTo(a, b); g.quadraticCurveTo(a + (c - a) * 1.4, b + 6, c, d); }, "rgba(226,255,247,.55)", 0.9));
      mousse((u) => [22 + u * 13, 72.4 + Math.sin(u * 1.6) * 1.2 + u * 0.9], 2.6); mousse((u) => [60 + u * 10, 91.3 - u * 0.9], 2); algue(69, 73.6, 7, 4); mousse((u) => [64 + u * 11, 74.4 - u * 1.2], 2);
      sable(9, 95, 17, 5); sable(90, 95.4, 18, 6); bloc(87, 93.6, 9, 5, -0.2);
      bulles([[38, 62, 0.8], [61, 63, 0.9], [57, 58, 0.6]]);
      if (N) { lueur(x, 66, 34, "#7dffe0", 0.55); lueur(x, 43, 19, "#7dffe0", 0.6); }
    }
    /* bord : la couleur déborde de 2 points, presque invisible, sinon un liseré sombre borde la pierre une fois réduite */
    const c = document.createElement("canvas");
    c.width = W; c.height = H; c.getContext("2d").drawImage(g.canvas, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-over"; g.globalAlpha = 0.07;
    for (let i = 0; i < 8; i++) g.drawImage(c, Math.round(2 * Math.cos(i * 0.785)), Math.round(2 * Math.sin(i * 0.785)));
  };
})();
