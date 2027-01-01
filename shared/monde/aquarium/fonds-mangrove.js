/* Fond peint de la Mangrove (palier 60), au format de fonds-themes.js : AQFOND.mangrove(P). Le jour, un soleil couchant derrière les
   racines ; la nuit, une grande lune (plan.nuit : fondu dans scene-3d.js) et des lucioles (calque du bassin). */
(() => {
  if (!window.AQFOND || !window.AQPEINT) return;
  const { TAU, RNG, hx, mx, css, BLANC, toile, blob, ombrer, voile, herbe, rocher, brume, tuileSable, macroSol } = AQPEINT;
  const lueur = (g, x, y, rr, col, al) => { const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, css(col, al)); q.addColorStop(0.4, css(col, al * 0.35)); q.addColorStop(1, css(col, 0)); g.fillStyle = q; g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr); };
  const profil = (g, x0, x1, f, pas = 0.1) => { g.beginPath(); g.moveTo(x0, 0); for (let x = x0; x <= x1 + 1e-6; x += pas) g.lineTo(x, f(x)); g.lineTo(x1, 0); g.closePath(); };
  const masse = (g, c, P, f, x0, x1, k = 0.45) => { g.fillStyle = css(c); g.fill(); g.save(); g.clip(); g.fillStyle = css(mx(c, P.bas, 0.32)); profil(g, x0, x1, (x) => f(x) * k, 0.2); g.fill(); g.fillStyle = css(mx(c, BLANC, 0.28), 0.8); for (let x = x0; x <= x1; x += 0.16) { g.beginPath(); g.ellipse(x, f(x) - 0.05, 0.16, 0.06, 0, 0, TAU); g.fill(); } g.restore(); };
  /* tige peinte qui s'affine : courbe de Bézier, largeurs w0 → w1, moitié droite dans l'ombre, reflet à gauche */
  const tige = (g, c, P, a, b, d, e, w0, w1, n = 26) => {
    const B = (t, i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * d[i] + t ** 3 * e[i], L = [], R = [], C = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = B(t, 0), y = B(t, 1), q = Math.min(1, t + 0.01), p = Math.max(0, t - 0.01), dx = B(q, 0) - B(p, 0), dy = B(q, 1) - B(p, 1), l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2; const sg = e[1] < a[1] ? -1 : 1, nx = (sg * dy) / l, ny = (-sg * dx) / l; C.push([x, y]); L.push([x - nx * w, y - ny * w]); R.push([x + nx * w, y + ny * w]); }
    const poly = (A, Z, col) => { g.fillStyle = css(col); g.beginPath(); A.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); Z.slice().reverse().forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); };
    poly(L, R, c); poly(C, R, mx(c, P.bas, 0.3));
    poly(L.map((p, i) => [p[0] * 0.8 + C[i][0] * 0.2, p[1] * 0.8 + C[i][1] * 0.2]), L.map((p, i) => [p[0] * 0.45 + C[i][0] * 0.55, p[1] * 0.45 + C[i][1] * 0.55]), mx(c, BLANC, 0.26));
    return B;
  };

  /* =================== MANGROVE AU COUCHANT =================== */
  function mangrove(P) {
    const SOL = 0.2, OR = hx("#ffe2a0");
    /* palétuvier vu sous l'eau : le tronc descend de la surface puis s'appuie sur des racines en arceaux */
    const paletuvier = (g, r, c, x, s, H, k, n = 4, w = 1) => {
      const yk = s + k;
      tige(g, c, P, [x - 0.06, s - 0.1], [x - 0.02, s + k * 0.7], [x + 0.2, s + H * 0.6], [x + 0.1, s + H], 0.3 * w, 0.78 * w);
      for (let i = n; i >= 1; i--) for (const sd of [-1, 1]) {
        const u = i / n, dx = sd * (0.7 + u * k * 0.62 + r() * 0.35), y0 = yk + (1 - u) * k * 0.5 + r() * 0.3, cc = i % 2 ? c : mx(c, P.bas, 0.14);
        const f = 0.34 + r() * 0.14, pt = [x, y0, x + dx * 0.55, y0 + k * 0.12 * u, x + dx, y0 - k * 0.2, x + dx * (1.02 + r() * 0.08), s - 0.1], Z = (t, i) => (1 - t) ** 3 * pt[i] + 3 * (1 - t) ** 2 * t * pt[2 + i] + 3 * (1 - t) * t * t * pt[4 + i] + t ** 3 * pt[6 + i];
        if (r() < 0.7) { const xx = Z(f, 0), yy = Z(f, 1) + 0.04; tige(g, mx(c, P.bas, 0.1), P, [xx, yy], [xx + sd * 0.2, yy - k * 0.2], [xx + sd * 0.42, s + k * 0.2], [xx + sd * 0.44, s - 0.1], 0.17 * w, 0.1 * w); }
        tige(g, cc, P, pt.slice(0, 2), pt.slice(2, 4), pt.slice(4, 6), pt.slice(6), 0.3 * w, 0.17 * w);
      }
    };
    const feuillage = (g, r, V, y0, n, x0, x1) => { for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * 1.6, a = -Math.PI / 2 + (r() - 0.5) * 1.4, l = 0.5 + r() * 0.5, c = V(["#7f9a5a", "#98a866", "#6a8a5c"][i % 3]); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = css(c, 0.95); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, l * 0.3, l, 0); g.quadraticCurveTo(l * 0.5, -l * 0.3, 0, 0); g.fill(); g.fillStyle = css(mx(c, P.bas, 0.28), 0.9); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -l * 0.3, l, 0); g.fill(); g.restore(); } };
    /* ciel : le soleil couchant vu à travers l'eau, ses bandes de lumière */
    const ciel = toile(2048, 1024, 34, 18, -17, (g) => {
      const r = RNG(81), sx = 0.5, sy = 4.7; 
      lueur(g, sx, sy, 7, hx("#ffc48a"), 0.5); lueur(g, sx, sy, 3.2, hx("#ffdca4"), 0.42);
      [[1.62, 0.22], [1.36, 0.34], [1.12, 1]].forEach(([rr, a]) => { g.fillStyle = css(hx("#ffe9bc"), a * 0.95); g.beginPath(); g.arc(sx, sy, rr, 0, TAU); g.fill(); });
      /* reflets couchés, plus longs vers le bas */
      for (let i = 0; i < 26; i++) { const y = sy - 1.25 - i * 0.14, w = 0.75 + i * 0.03 + r() * 0.8; g.fillStyle = css(hx(i % 3 ? "#ffe8bc" : "#ffc9a0"), 0.42 - i * 0.012); g.beginPath(); g.ellipse(sx + (r() - 0.5) * 0.9, y, w, 0.034 + r() * 0.02, 0, 0, TAU); g.fill(); }
      /* nuages roses */
      [[-9, 9.4, 4.6], [-2.4, 7.3, 2.2], [2.9, 8.3, 2.4], [0.2, 9.6, 2], [8.4, 9.6, 4.4], [12, 7.8, 3]].forEach(([x, y, w], k) => { for (let i = 0; i < 6; i++) { g.fillStyle = css(mx(hx(k % 2 ? "#ffb7a0" : "#ffcfae"), P.eau, 0.12), 0.34); g.beginPath(); g.ellipse(x + (i - 2.5) * w * 0.28, y + (r() - 0.5) * 0.3, w * 0.36, 0.3 + r() * 0.24, 0, 0, TAU); g.fill(); } });
    });
    /* la nuit, le soleil devient une grande lune */
    const lune = toile(1024, 512, 34, 18, -17, (g) => {
      const r = RNG(81), sx = 0.5, sy = 4.7;
      /* la nuit, le soleil devient une grande lune */ lueur(g, sx, sy, 6, [255, 255, 255], 0.55); lueur(g, sx, sy, 3, [255, 255, 255], 0.5); g.fillStyle = "#fff"; g.beginPath(); g.arc(sx, sy, 1.12, 0, TAU); g.fill(); [[-0.3, 0.3, 0.24], [0.36, -0.1, 0.17], [-0.05, -0.5, 0.2], [0.3, 0.55, 0.1]].forEach(([a, b, q]) => { g.fillStyle = "rgba(214,204,232,.8)"; g.beginPath(); g.ellipse(sx + a, sy + b, q, q * 0.86, 0, 0, TAU); g.fill(); }); for (let i = 0; i < 20; i++) { const y = sy - 1.25 - i * 0.16, w = 0.6 + i * 0.03 + r() * 0.6; g.fillStyle = `rgba(255,255,255,${0.5 - i * 0.02})`; g.beginPath(); g.ellipse(sx + (r() - 0.5) * 0.8, y, w, 0.034 + r() * 0.02, 0, 0, TAU); g.fill(); }
    });
    const loin = toile(2048, 900, 32, 14, -16, (g) => {
      const r = RNG(83), V = voile(P, 0.34), sol = (x) => SOL + 0.9 + 0.45 * Math.sin(x * 0.34 + 1) + 0.2 * Math.sin(x * 1.1);
      [[-14.5, 3.4], [-11.4, 4.2], [-8.1, 3.6], [-5, 3], [-2.5, 2.3], [2.9, 2.5], [5.6, 3.2], [8.6, 4.1], [11.8, 3.6], [14.8, 4.2]].forEach(([x, k]) => paletuvier(g, r, V(["#a9786a", "#b88672", "#98706c"][Math.floor(r() * 3)]), x, sol(x) - 0.3, 13.6, k, 3, 0.9));
      feuillage(g, r, V, 10.1, 150, -16, 16); /* descendu avec le haut du bassin (1,6 → 1,3) */
      profil(g, -16, 16, sol, 0.1); masse(g, V("#a98a72"), P, sol, -16, 16, 0.5);
      for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 30; herbe(g, r, P, V, x, sol(x) - 0.1, 0.5 + r() * 0.5, "#8a9a62", 5); }
      brume(g, P, -16, 16, 2, 0.45);
    });
    const moyen = toile(2048, 860, 28, 12, -14, (g) => {
      const r = RNG(85), V = voile(P, 0.1), sol = (x) => SOL + 0.3 + 0.22 * Math.sin(x * 0.7 + 0.5) + 0.12 * Math.sin(x * 2);
      [[-10.6, 4.6, 1.5], [-6.6, 3.2, 1.15], [-3.3, 3, 1.05], [3.5, 3.3, 1.12], [7.2, 3.5, 1.2], [10.9, 4.9, 1.55]].forEach(([x, k, w]) => paletuvier(g, r, V(["#80625a", "#8a6c62"][Math.floor(r() * 2)]), x, sol(x) - 0.15, 12, k, 4, w));
      feuillage(g, r, voile(P, 0.12), 8.4, 90, -14, 14);
      profil(g, -14, 14, sol, 0.1); masse(g, V("#8a6a5c"), P, sol, -14, 14, 0.55);
      for (let i = 0; i < 34; i++) { const x = (r() - 0.5) * 27, k = 0.25 + r() * 0.5; r() < 0.5 ? rocher(g, r, P, V, x, sol(x) - 0.08, k * 1.6, k * 0.8, ["#a88474", "#94746c", "#b89a80"][i % 3]) : herbe(g, r, P, V, x, sol(x) - 0.05, 0.5 + r() * 0.5, "#8a9068", 6); }
      /* jeunes palétuviers : une pousse, deux feuilles */
      [[-1.6, 1.3], [1.2, 0.9], [2.4, 1.5], [-2.9, 0.9], [8.4, 1.1]].forEach(([x, h]) => { const s = sol(x) - 0.05, c = V("#7f8f52"); tige(g, c, P, [x, s], [x + 0.05, s + h * 0.4], [x - 0.05, s + h * 0.7], [x, s + h], 0.09, 0.06); for (const [a, l] of [[0.55, 0.62], [2.6, 0.62], [1.5, 0.5]]) { g.save(); g.translate(x, s + h); g.rotate(a); g.fillStyle = css(mx(c, hx("#a8b070"), 0.4)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, l * 0.34, l, 0); g.quadraticCurveTo(l * 0.5, -l * 0.34, 0, 0); g.fill(); g.restore(); } });
      brume(g, P, -14, 14, 0.8, 0.28);
    });
    return {
      plans: [{ c: ciel, nuit: lune, w: 34, h: 18, k: 2.4, z: -24, ordre: -5 }, { c: loin, w: 32, h: 14, k: 1.9, z: -20, ordre: -4 }, { c: moyen, w: 28, h: 12, k: 2.1, z: -15, ordre: -3 }],
      sol: SOL,
      tuile: tuileSable({ graine: 91, b: "#b08a70", clair: "rgba(255,224,184,.4)", fonce: "rgba(90,56,60,.32)", creux: "rgba(96,58,62,.2)", crete: "rgba(255,226,190,.3)", grain1: "rgba(90,58,56,.5)", grain2: "rgba(255,236,206,.7)", eclats: ["#ffe6c0", "#8a5f58", "#d9a884", "#7f8f5c"] }),
      macro: macroSol(P, { graine: 93, humide: "#7a5a58", algue: "#8a9a5a", debris: ["#d9a884", "#8a5f58", "#f0cfa8", "#a87a68", "#6f7f50"], coquilles: ["#ffe6cc", "#f2c6ac", "#fff0dc"] }),
      brouillard: [10, 48],
    };
  }
  Object.assign(AQFOND, { mangrove });
})();
