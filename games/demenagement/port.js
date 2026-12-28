// Le port et son bateau, peints dans le téléphone : la coque suit la forme de la cale, chaque caisse suit la forme de son meuble. Rien à télécharger, sauf le fond et le quai.
const QUAI = (() => {
  const hx = (c) => (Array.isArray(c) ? c : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))), mel = (a, b, t) => { a = hx(a); b = hx(b); return a.map((v, i) => v + (b[i] - v) * t); }, css = (c, a = 1) => `rgba(${hx(c).map((v) => Math.round(v)).join()},${a})`;
  let K = 2;
  const toile = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w * K); c.height = Math.ceil(h * K); c.style.cssText = `position:absolute;width:${c.width / K}px;height:${c.height / K}px;max-width:none`; const g = c.getContext("2d"); g.scale(K, K); g.lineCap = g.lineJoin = "round"; return g; };
  /* une forme floue d'une seule couleur : l'ombre d'un dessin fait hors de la toile (le filtre blur manque sur certains téléphones) */
  const flou = (g, c, a, r, dx, dy, f) => { g.save(); g.shadowColor = css(c, a); g.shadowBlur = r * K * 2; g.shadowOffsetX = (4000 + dx) * K; g.shadowOffsetY = dy * K; g.translate(-4000, 0); g.fillStyle = g.strokeStyle = "#000"; f(g); g.restore(); };
  const dans = (g, p, f) => { g.save(); g.clip(p); f(); g.restore(); }, rond = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, 7); return p; }, rr = (x, y, w, h, r) => { const p = new Path2D(), R = Math.min(r, w / 2, h / 2); p.moveTo(x + R, y); p.arcTo(x + w, y, x + w, y + h, R); p.arcTo(x + w, y + h, x, y + h, R); p.arcTo(x, y + h, x, y, R); p.arcTo(x, y, x + w, y, R); p.closePath(); return p; };
  const deg = (g, y0, y1, a, b, x0 = 0, x1 = 0) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, css(a)); q.addColorStop(1, css(b)); return q; };
  const trait = (g, d, c, w, a = 1) => { g.strokeStyle = css(c, a); g.lineWidth = w; g.stroke(typeof d === "string" ? new Path2D(d) : d); };
  const sombre = (c) => mel(c, "#86507a", 0.24);
  /* une forme lisse et bombée : lumière en haut à gauche, bord plus sombre */
  const bombe = (g, d, [x, y, rx, ry], c, om = 0.3) => { const p = typeof d === "string" ? new Path2D(d) : d, T = [mel(c, "#fff3e2", 0.4), mel(c, "#fff0dc", 0.16), sombre(c)], m = Math.min(rx, ry); om && flou(g, "#5c3248", om, 1.6, 1, 3, () => g.fill(p));
    dans(g, p, () => { const q = g.createLinearGradient(x - rx * 0.35, y - ry, x + rx * 0.35, y + ry); q.addColorStop(0, css(mel(T[1], T[0], 0.65))); q.addColorStop(0.55, css(T[1])); q.addColorStop(1, css(mel(T[1], T[2], 0.42))); g.fillStyle = q; g.fillRect(x - rx * 2 - 40, y - ry * 2 - 40, rx * 4 + 80, ry * 4 + 80); flou(g, T[2], 0.34, Math.min(9, m * 0.13), 0, 0, () => { g.lineWidth = Math.min(22, m * 0.26); g.stroke(p); }); }); return p; };
  const coeur = (g, x, y, r, c) => { const p = new Path2D(`M${x} ${y + r}C${x - r * 1.6} ${y - r * 0.1} ${x - r * 0.8} ${y - r * 1.2} ${x} ${y - r * 0.4}C${x + r * 0.8} ${y - r * 1.2} ${x + r * 1.6} ${y - r * 0.1} ${x} ${y + r}Z`); flou(g, "#5c3248", 0.3, 0.8, 0, 1, () => g.fill(p)); g.fillStyle = c; g.fill(p); };
  const hublot = (g, x, y, r) => { const c = rond(x, y, r * 1.3); flou(g, "#5c3248", 0.32, 1.3, 1, 1.8, () => g.fill(c)); g.fillStyle = deg(g, y - r, y + r * 1.3, "#fff3dc", "#f3d9b2"); g.fill(c); const v = rond(x, y, r); g.fillStyle = deg(g, y - r, y + r, "#a6dcdc", "#66b2c0"); g.fill(v); g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.ellipse(x - r * 0.4, y - r * 0.46, r * 0.4, r * 0.2, -0.6, 0, 7); g.fill(); trait(g, `M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}`, "#fbe8c8", Math.max(1.7, r * 0.16)); };

  /* le tour d'un paquet de cases, rentré de d, aux coins arrondis de r ; cases [x, y], y vers le bas */
  const contour = (C, M, d, r) => {
    const a = new Set(C.map((c) => c.join())), dedans = (x, y) => a.has(x + "," + y), E = new Map(), add = (x0, y0, x1, y1) => { const k = x0 + "," + y0; E.set(k, [...(E.get(k) || []), [x1, y1]]); };
    for (const [x, y] of C) { dedans(x, y - 1) || add(x, y, x + 1, y); dedans(x + 1, y) || add(x + 1, y, x + 1, y + 1); dedans(x, y + 1) || add(x + 1, y + 1, x, y + 1); dedans(x - 1, y) || add(x, y + 1, x, y); }
    const P = new Path2D();
    while (E.size) {
      const k0 = E.keys().next().value, L = []; let k = k0, av = null;
      do { const S = E.get(k), [x, y] = k.split(",").map(Number); let i = 0; if (S.length > 1 && av) i = Math.max(0, S.findIndex(([u, v]) => av[0] * (v - y) - av[1] * (u - x) > 0)); const [n] = S.splice(i, 1); S.length || E.delete(k); av = [n[0] - x, n[1] - y]; L.push([x, y, av]); k = n.join(); } while (k !== k0);
      const Q = L.filter((p, i) => { const q = L[(i + L.length - 1) % L.length]; return p[2][0] !== q[2][0] || p[2][1] !== q[2][1]; }).map((p, i, T) => { const q = T[(i + T.length - 1) % T.length]; return [p[0] * M + (-q[2][1] - p[2][1]) * d, p[1] * M + (q[2][0] + p[2][0]) * d]; }), n = Q.length;
      Q.forEach((q, i) => { const p = Q[(i + n - 1) % n], s = Q[(i + 1) % n], R = Math.min(r, Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, Math.hypot(q[0] - s[0], q[1] - s[1]) / 2); if (!i) P.moveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); P.arcTo(q[0], q[1], s[0], s[1], R); }); P.closePath();
    }
    return P;
  };
  const COQUES = [{ coque: "#dd8069", bord: "#d9a878" }, { coque: "#6fb9b4", bord: "#e2a87c" }, { coque: "#5f8fc0", bord: "#e0b872" }], CREME = "#fff0d6";
  /* le bateau vu de côté, ouvert sur ses casiers : (0,0) = le coin bas gauche de la cale. Rend la toile, déjà placée par rapport à ce coin */
  const bateau = (sol, H, M, v = 0, fanion = 1, k = Math.min(3, (window.devicePixelRatio || 1) * S.s)) => {
    K = k; const N = sol.length, L = N * M, h = H * M, ox = 74, ht = fanion ? 96 : 44, oy = h + ht, g = toile(L + 150, oy + 58), C = COQUES[v % 3], D = Math.max(16, Math.min(30, (384 - L) / 2 - 16)), B = 38; g.canvas.style.left = -ox + "px"; g.canvas.style.top = -oy + "px"; g.translate(ox, oy);
    if (fanion) { const x = L * 0.16; g.fillStyle = deg(g, 0, 0, "#c48f6a", "#86583f", x - 5, x + 5); g.fillRect(x - 4.500, -h - 74, 9, 76); g.fillStyle = "#ffcf70"; g.fill(rond(x, -h - 76, 6)); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(rond(x - 2, -h - 78, 1.800)); bombe(g, `M${x + 5} ${-h - 70}C${x + 26} ${-h - 80} ${x + 40} ${-h - 62} ${x + 64} ${-h - 70}C${x + 58} ${-h - 58} ${x + 58} ${-h - 50} ${x + 64} ${-h - 38}C${x + 40} ${-h - 32} ${x + 26} ${-h - 48} ${x + 5} ${-h - 38}Z`, [x + 34, -h - 54, 30, 18], "#f58d86", 0.24); coeur(g, x + 31, -h - 54, 8, "#fffaf0"); }
    const p = bombe(g, `M${-D - 9} ${-h - 4}C${-D - 6} ${-h * 0.35} ${-D + 8} ${B - 16} ${M * 0.55} ${B}H${L - M * 0.6}C${L + D - 4} ${B - 16} ${L + D + 4} ${-h * 0.45} ${L + D + 6} ${-h - 20}L${L} ${-h - 4}Z`, [L / 2, -h / 2 + 18, L / 2 + D, h / 2 + 40], C.coque);
    dans(g, p, () => { for (const [y, a] of [[-h * 0.62, 6], [-h * 0.24, 12], [10, 14]]) { flou(g, sombre(C.coque), 0.45, 1.500, 0, 0, () => { g.lineWidth = 4; g.stroke(new Path2D(`M${-D - 30} ${y - a}Q${L / 2} ${y + a} ${L + D + 40} ${y - a - 6}`)); }); trait(g, `M${-D - 30} ${y - a + 3}Q${L / 2} ${y + a + 3} ${L + D + 40} ${y - a - 3}`, mel(C.coque, "#ffffff", 0.45), 1.600, 0.55); }
      trait(g, `M${-D - 40} ${B - 22}Q${L / 2} ${B + 18} ${L + D + 50} ${B - 30}`, CREME, 9); });
    /* le bord, un boudin de bois clair, et la proue relevée ; le cadre de la cale passe devant */
    bombe(g, rr(-D - 16, -h - 15, D + 40, 16, 8), [-D / 2, -h - 7, 28, 9], C.bord); bombe(g, `M${L - 20} ${-h - 15}C${L + 10} ${-h - 16} ${L + 14} ${-h - 26} ${L + D + 2} ${-h - 34}C${L + D + 14} ${-h - 37} ${L + D + 18} ${-h - 24} ${L + D + 9} ${-h - 18}C${L + 20} ${-h - 8} ${L + 14} ${-h + 1} ${L - 20} ${-h + 1}Z`, [L + 12, -h - 16, 30, 18], C.bord);
    const cases = sol.flatMap((s, x) => Array.from({ length: H - s }, (_, y) => [x, -(y + s) - 1])), cadre = contour(cases, M, -1, 13); flou(g, "#5c2834", 0.42, 2.400, 0, 2.500, () => { g.lineWidth = 16; g.stroke(cadre); }); trait(g, cadre, CREME, 13); trait(g, cadre, mel(CREME, "#c98f6c", 0.4), 3);
    dans(g, cadre, () => { g.fillStyle = deg(g, -h, 0, "#7c5a55", "#5c4149"); g.fillRect(-20, -h - 20, L + 40, h + 40); for (const [x, y] of cases) { g.fillStyle = deg(g, y * M, (y + 1) * M, mel("#7c5a55", "#ffffff", 0.09), mel("#7c5a55", "#ffffff", 0.17)); g.fill(rr(x * M + 3, y * M + 3, M - 6, M - 6, M * 0.2)); } flou(g, "#2a1422", 0.55, 6, 0, 0, () => { g.lineWidth = 13; g.stroke(cadre); }); });
    for (let i = 0; i < N; ) { if (!sol[i]) { i++; continue; } let j = i; while (j < N && sol[j] === sol[i]) j++; hublot(g, ((i + j) / 2) * M + (i === 0 ? -6 : j === N ? 6 : 0), -(sol[i] * M) / 2 + 8, Math.min(17, M * 0.24)); i = j; }
    return g.canvas;
  };
  /* un petit carton, attaché au meuble */
  const petit = (g, x, y, w) => { const h = w * 0.74, c = "#cf9d6e"; flou(g, "#5c3248", 0.3, 1.600, 0, 2, () => g.fill(rr(x, y, w, h, w * 0.1))); g.fillStyle = deg(g, y, y + h, mel(c, "#ffffff", 0.2), mel(c, "#7d4f3f", 0.16)); g.fill(rr(x, y, w, h, w * 0.1)); g.fillStyle = css(mel(c, "#7d4f3f", 0.2), 0.8); g.fill(rr(x, y, w, h * 0.24, w * 0.08)); g.fillStyle = "#f3e2bf"; g.fillRect(x + w * 0.4, y, w * 0.2, h * 0.46); coeur(g, x + w / 2, y + h * 0.7, w * 0.1, "#f58d86"); };
  /* la caisse d'un meuble : un coussin de couleur à sa forme ; t : la lampe pend, le fragile a ses bulles, le lourd est gris */
  const caisse = (o, M, c, k = Math.min(3, (window.devicePixelRatio || 1) * S.s)) => {
    K = k; const F = CALE.cellules(o), C = F.C.map(([x, y]) => [x, F.H - 1 - y]), g = toile(F.W * M + 12, F.H * M + 14); g.canvas.style.left = "-6px"; g.canvas.style.top = "-4px"; g.translate(6, 4);
    const p = contour(C, M, 2, M * 0.23), q = contour(C, M, 6, M * 0.17); flou(g, "#4c2c34", 0.42, 2.600, 0, 4, () => g.fill(p)); g.fillStyle = deg(g, 0, F.H * M, "#ffffff", mel(c, "#ffffff", 0.6)); g.fill(p); if (o.a) trait(g, contour(C, M, 3.500, M * 0.2), "#f58d86", 3.500);
    g.fillStyle = deg(g, 0, F.H * M, mel(c, "#ffffff", 0.28), mel(c, "#a8707a", 0.12)); g.fill(q); dans(g, q, () => { flou(g, mel(c, "#7a4560", 0.4), 0.5, 2.600, 0, -2.500, () => { g.lineWidth = 5; g.stroke(q); }); if (o.f) { g.fillStyle = "rgba(255,255,255,.6)"; for (const [x, y] of C) for (let i = 0; i < 9; i++) g.fill(rond((x + 0.18 + (i % 3) * 0.32) * M, (y + 0.18 + Math.floor(i / 3) * 0.32) * M, M * 0.085)); } });
    if (o.c) { const x = o.c[0] + F.dx, y = F.H - 1 - (o.c[1] + F.dy), w = M * 0.56; petit(g, (x + 0.5) * M - w / 2, (y + 0.5) * M - w * 0.36, w); }
    return g.canvas;
  };
  return { bateau, caisse, contour, bombe, flou, dans, rond, rr, deg, trait, mel, coeur, toile: (w, h, k) => { K = k; return toile(w, h); } };
})();
