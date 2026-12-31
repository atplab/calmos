/* Pêche, monde Cerisiers (2), « Rivière aux pétales » : le décor, peint une fois par taille d'écran (déc. 2026, maquette validée).
   Le jeu est dans monde-cerisiers.js. */
window.PECED = (() => {
  const PI2 = Math.PI * 2,
    borne = (x, a, b) => (x < a ? a : x > b ? b : x),
    mix = (a, b, t) => a + (b - a) * t,
    doux = (t) => ((t = borne(t, 0, 1)), t * t * (3 - 2 * t)),
    graine = (n) => () => ((n = (n * 16807) % 2147483647), n / 2147483647),
    al = (R, a, b) => a + R() * (b - a),
    un = (R, l) => l[Math.floor(R() * l.length)];
  const E = { W: 384, H: 780, u: 1, d: 1, t: 0, yw: 260, calme: matchMedia("(prefers-reduced-motion: reduce)").matches };
  const C = { fl: ["#fff6f8", "#ffd6e1", "#f9adc6", "#dd7fa1"], tr: "#8a6462", tr2: "#573c48", ro: "#df5748", ro2: "#a23440", mo: "#a3c57e", mo2: "#5f9470", pi: "#d3cbc6", pi2: "#8b8594" };

  const toile = (l, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(l)); c.height = Math.max(1, Math.round(h)); return c; };
  const calque = (l, h, k = E.d) => { const c = toile(l * k, h * k), x = c.getContext("2d"); x.scale(k, k); return { l, h, c, x }; };
  function image(src, l, h) {
    const o = { l, h, c: null };
    o.p = new Promise((ok) => {
      const im = new Image();
      im.onload = () => { const k = Math.min(3, E.d * 1.1); o.c = toile(l * k, h * k); o.c.getContext("2d").drawImage(im, 0, 0, o.c.width, o.c.height); ok(o); };
      im.onerror = () => ok(o);
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src);
    });
    return o;
  }
  function halo(r, stops) {
    const c = toile(r * 2, r * 2), x = c.getContext("2d"), g = x.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(([o, s]) => g.addColorStop(o, s));
    x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2);
    return { l: r * 2, h: r * 2, c };
  }
  const pose = (x, o, px, py, s = 1, a = 1, r = 0, sy = s) => {
    if (!o || !o.c || a <= 0) return;
    x.save(); x.globalAlpha *= a; x.translate(px, py); r && x.rotate(r); x.scale(s, sy);
    x.drawImage(o.c, -o.l / 2, -o.h / 2, o.l, o.h); x.restore();
  };
  const grad = (x, y0, y1, l) => { const g = x.createLinearGradient(0, y0, 0, y1); l.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const flou = (o, k) => {
    const p = toile(o.c.width / k, o.c.height / k), q = p.getContext("2d");
    q.imageSmoothingQuality = "high"; q.drawImage(o.c, 0, 0, p.width, p.height);
    const c = toile(o.c.width, o.c.height), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(p, 0, 0, c.width, c.height);
    return { l: o.l, h: o.h, c };
  };

  /* ---------- le jardin ---------- */
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    mel = (a, b, t) => { const p = hex(a), q = hex(b); return "#" + p.map((v, i) => Math.round(mix(v, q[i], t)).toString(16).padStart(2, "0")).join(""); };
  function fleur(x, px, py, s, a, c = C.fl[1], q = 1) {
    x.save(); x.translate(px, py); x.scale(1, q); x.rotate(a);
    for (let i = 0; i < 5; i++) {
      x.rotate(PI2 / 5); x.fillStyle = i % 2 ? c : mel(c, "#ffffff", 0.4);
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(s * 0.5, -s * 0.55, s * 0.95, -s * 0.42, s * 0.88, -s * 0.06); x.lineTo(s * 0.78, 0); x.lineTo(s * 0.88, s * 0.06); x.bezierCurveTo(s * 0.95, s * 0.42, s * 0.5, s * 0.55, 0, 0); x.fill();
    }
    x.fillStyle = "#d8527f"; x.beginPath(); x.arc(0, 0, s * 0.2, 0, PI2); x.fill();
    x.fillStyle = "#ffe08a"; for (let i = 0; i < 5; i++) { const b = (i * PI2) / 5 + 0.3; x.beginPath(); x.arc(Math.cos(b) * s * 0.3, Math.sin(b) * s * 0.3, s * 0.07, 0, PI2); x.fill(); }
    x.restore();
  }
  /* une houppe de fleurs : claire dessus, rose soutenu dessous ; v = voile du lointain */
  function houppe(x, R, px, py, w, h, det, v = 0) {
    const voile = "#f6dfe0", c = (k) => mel(k, voile, v), n = Math.max(5, Math.round(w / (h * 0.32)));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5, r = h * (0.5 + 0.5 * Math.cos(t * 2.8)) * al(R, 0.8, 1.15), X = px + t * 1.8 * w, Y = py + al(R, -0.2, 0.2) * h;
      x.fillStyle = grad(x, Y - r, Y + r, [[0, c(mel(C.fl[1], C.fl[0], 0.3))], [0.5, c(mel(C.fl[1], C.fl[2], 0.6))], [1, c(C.fl[3])]]);
      x.beginPath(); x.ellipse(X, Y, r * 1.2, r * 0.86, 0, 0, PI2); x.fill();
    }
    const m = Math.round((w * h) / (det * det * 0.42));
    for (let i = 0; i < m; i++) {
      const a = R() * PI2, q = R() ** 0.55, X = px + Math.cos(a) * q * w * 1.05, Y = py + Math.sin(a) * q * h * (0.72 + 0.34 * Math.cos(Math.cos(a) * q * 1.6)), t = borne((Y - py + h) / (2 * h) + (R() - 0.5) * 0.5, 0, 1), s = det * al(R, 0.6, 1.3);
      if (det > 3.2 && R() < 0.3) { fleur(x, X, Y, s * 1.5, R() * 6, c(mel(C.fl[0], C.fl[1], R())), al(R, 0.65, 1)); continue; }
      x.fillStyle = c(t < 0.5 ? mel(C.fl[0], C.fl[1], t * 2) : mel(C.fl[1], C.fl[2], t * 2 - 1));
      x.beginPath(); x.ellipse(X, Y, s, s * 0.78, R() * 3, 0, PI2); x.fill();
    }
  }
  function branche(x, P, w0, w1, v = 0) {
    const L = [], A = [], B = [];
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 9; k++) {
      const t = k / 9, p = P[Math.max(0, i - 1)], q = P[i], s = P[i + 1], z = P[Math.min(P.length - 1, i + 2)];
      L.push([0, 1].map((j) => 0.5 * (2 * q[j] + (s[j] - p[j]) * t + (2 * p[j] - 5 * q[j] + 4 * s[j] - z[j]) * t * t + (3 * q[j] - p[j] - 3 * s[j] + z[j]) * t * t * t)));
    }
    L.push(P[P.length - 1]);
    L.forEach(([a, b], i) => { const [x2, y2] = L[Math.min(L.length - 1, i + 1)], [x1, y1] = L[Math.max(0, i - 1)], d = Math.hypot(x2 - x1, y2 - y1) || 1, w = (mix(w0, w1, (i / L.length) ** 0.7) / 2) * (1 + 0.08 * Math.sin(i * 1.9)); A.push([a - ((y2 - y1) / d) * w, b + ((x2 - x1) / d) * w]); B.push([a + ((y2 - y1) / d) * w, b - ((x2 - x1) / d) * w]); });
    const X = L.map((q) => q[0]), g = x.createLinearGradient(Math.min(...X) - w0 / 2, 0, Math.max(...X) + w0 / 2, 0);
    g.addColorStop(0, mel(C.tr2, "#f6dfe0", v)); g.addColorStop(1, mel(C.tr, "#f6dfe0", v)); x.fillStyle = g;
    x.beginPath(); [...A, ...B.reverse()].forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill();
  }
  /* un cerisier entier, h = hauteur, sens = côté où il penche */
  function cerisier(x, R, px, base, h, sens, det, v) {
    const p = (a, b) => [px + a * h * sens, base - b * h];
    branche(x, [p(0, -0.02), p(-0.03, 0.2), p(0.04, 0.42), p(0.02, 0.66)], h * 0.105, h * 0.04, v);
    branche(x, [p(0.02, 0.32), p(0.18, 0.46), p(0.36, 0.56)], h * 0.055, h * 0.02, v);
    branche(x, [p(0, 0.38), p(-0.16, 0.5), p(-0.3, 0.6)], h * 0.05, h * 0.02, v);
    [[0.34, 0.58, 0.25, 0.13], [-0.3, 0.62, 0.23, 0.13], [0.04, 0.64, 0.26, 0.14], [0.22, 0.8, 0.23, 0.13], [-0.14, 0.82, 0.24, 0.14], [0.04, 0.95, 0.18, 0.1]].forEach(([a, b, w, k]) => houppe(x, R, ...p(a, b), w * h, k * h, det, v));
  }
  function roc(x, px, y, r, k = 1) {
    x.fillStyle = "rgba(40,90,96,.28)"; x.beginPath(); x.ellipse(px, y + r * 0.34, r * 1.2, r * 0.24, 0, 0, PI2); x.fill();
    x.fillStyle = C.pi2; x.beginPath(); x.moveTo(px - r, y + r * 0.34); x.bezierCurveTo(px - r * 1.1, y - r * 0.3, px - r * 0.5, y - r * 0.72 * k, px + r * 0.05, y - r * 0.68 * k); x.bezierCurveTo(px + r * 0.7, y - r * 0.62 * k, px + r * 1.12, y - r * 0.1, px + r, y + r * 0.34); x.closePath(); x.fill();
    x.save(); x.clip(); x.fillStyle = C.pi; x.beginPath(); x.ellipse(px + r * 0.22, y - r * 0.38 * k, r * 0.86, r * 0.46, 0.12, 0, PI2); x.fill(); x.fillStyle = C.mo; x.beginPath(); x.ellipse(px - r * 0.1, y - r * 0.7 * k, r * 0.72, r * 0.26, -0.1, 0, PI2); x.fill(); x.fillStyle = "#c3dc9a"; x.beginPath(); x.ellipse(px, y - r * 0.78 * k, r * 0.4, r * 0.12, 0, 0, PI2); x.fill(); x.restore();
  }
  function lanterne(x, px, y, s) { /* lanterne de pierre */
    x.save(); x.translate(px, y); x.scale(s, s);
    x.fillStyle = "#a39ca6"; x.beginPath(); x.roundRect(-13, -7, 26, 8, 2); x.roundRect(-5, -34, 10, 28, 2); x.roundRect(-13, -39, 26, 6, 2); x.fill();
    x.fillStyle = "#bdb6ba"; x.fillRect(-9, -55, 18, 16); x.fillStyle = "#ffe6a8"; x.beginPath(); x.roundRect(-5, -52, 10, 10, 2); x.fill();
    x.fillStyle = "#8b8594"; x.beginPath(); x.moveTo(-20, -53); x.quadraticCurveTo(-8, -58, -5, -66); x.lineTo(5, -66); x.quadraticCurveTo(8, -58, 20, -53); x.closePath(); x.fill(); x.beginPath(); x.arc(0, -68, 4, 0, PI2); x.fill();
    x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(1, -33, 3, 26); x.fillStyle = C.mo; x.beginPath(); x.ellipse(-7, -57, 8, 2.4, -0.35, 0, PI2); x.fill();
    x.restore();
  }
  function pont(x, cx, y, l, h) { /* le pont rouge, en arc */
    const Y = (t, k = 0) => y - h * (1 - (2 * t - 1) ** 2) - k, X = (t) => cx + (t - 0.5) * l, arc = (k, n = 40) => { for (let i = 0; i <= n; i++) x.lineTo(X(i / n), Y(i / n, k)); };
    x.fillStyle = "#7d2c39"; [0.24, 0.42, 0.58, 0.76].forEach((t) => x.fillRect(X(t) - l * 0.009, Y(t), l * 0.018, y - Y(t) + 2));
    x.fillStyle = grad(x, y - h, y, [[0, C.ro], [1, C.ro2]]); x.beginPath(); arc(0); for (let i = 40; i >= 0; i--) x.lineTo(X(i / 40), Y(i / 40, -h * 0.17)); x.fill();
    x.lineCap = "round"; x.lineJoin = "round";
    const r = h * 0.44;
    for (let i = 0; i <= 10; i++) { const t = i / 10, gros = i % 2 === 0; x.strokeStyle = gros ? C.ro : C.ro2; x.lineWidth = l * (gros ? 0.016 : 0.007); x.beginPath(); x.moveTo(X(t), Y(t)); x.lineTo(X(t), Y(t, r * (gros ? 1.16 : 1))); x.stroke(); if (gros) { x.fillStyle = "#e9b75c"; x.beginPath(); x.arc(X(t), Y(t, r * 1.28), l * 0.012, 0, PI2); x.fill(); } }
    [[r * 0.55, 0.008, C.ro2], [r, 0.014, C.ro]].forEach(([k, w, c]) => { x.strokeStyle = c; x.lineWidth = l * w; x.beginPath(); arc(k); x.stroke(); });
    x.strokeStyle = "#ff9a82"; x.lineWidth = l * 0.004; x.beginPath(); arc(r + l * 0.004); x.stroke();
  }
  function colline(x, W, y, h, s, c1, c2) {
    const R = graine(s); x.fillStyle = grad(x, y - h, y, [[0, c1], [1, c2]]); x.beginPath(); x.moveTo(-10, y);
    let b = y - h * al(R, 0.4, 0.9); x.lineTo(-10, b); const pas = W / 4;
    for (let a = -10; a < W + pas; a += pas) { const n = y - h * al(R, 0.35, 1); x.bezierCurveTo(a + pas * 0.4, b, a + pas * 0.6, n, a + pas, n); b = n; } x.lineTo(W + pas, y); x.fill();
  }
  function ciel() {
    const { W, u, yw } = E, o = calque(W, yw), x = o.x;
    x.fillStyle = grad(x, 0, yw, [[0, "#a9d6e6"], [0.4, "#cfe3e4"], [0.72, "#ffe1d6"], [1, "#ffd0cf"]]); x.fillRect(0, 0, W, yw);
    const sx = W * 0.83, sy = yw * 0.5; pose(x, halo(110 * u, [[0, "rgba(255,226,196,.95)"], [0.35, "rgba(255,214,196,.4)"], [1, "rgba(255,214,196,0)"]]), sx, sy);
    x.fillStyle = "#f4907c"; x.beginPath(); x.arc(sx, sy, 25 * u, 0, PI2); x.fill();
    /* nuages en longues bandes, comme sur les estampes */
    x.fillStyle = "rgba(255,252,247,.72)"; [[0.12, 0.36, 130], [0.86, 0.6, 120], [0.5, 0.27, 150]].forEach(([a, b, l], j) => { [[0, 0, 1], [0.2, 6, 0.74], [-0.24, 12, 0.6]].forEach(([p, q, k]) => { const w = l * k * u; x.beginPath(); x.roundRect(W * a + p * l * u - w / 2, yw * b + (q + j) * u, w, 6.6 * u, 3.3 * u); x.fill(); }); });
    /* le mont enneigé */
    const mx = W * 0.33, mh = yw * 0.56, my = yw - 14 * u, ml = Math.min(W * 0.62, 300 * u);
    const flanc = () => { x.beginPath(); x.moveTo(mx - ml, my); x.bezierCurveTo(mx - ml * 0.46, my - mh * 0.24, mx - ml * 0.24, my - mh * 0.72, mx - ml * 0.09, my - mh); x.quadraticCurveTo(mx, my - mh * 0.95, mx + ml * 0.09, my - mh); x.bezierCurveTo(mx + ml * 0.24, my - mh * 0.72, mx + ml * 0.46, my - mh * 0.24, mx + ml, my); x.closePath(); };
    x.fillStyle = grad(x, my - mh, my, [[0, "#93a8cc"], [0.6, "#b9b9d4"], [1, "#efcdd3"]]); flanc(); x.fill();
    x.save(); x.clip(); x.fillStyle = "#fffdfb"; x.beginPath(); x.moveTo(mx - ml, my - mh * 1.1); x.lineTo(mx + ml, my - mh * 1.1); x.lineTo(mx + ml * 0.4, my - mh * 0.62);
    [[0.27, 0.52], [0.21, 0.68], [0.12, 0.47], [0.05, 0.66], [-0.03, 0.44], [-0.1, 0.66], [-0.18, 0.5], [-0.24, 0.66], [-0.4, 0.55]].forEach(([a, b]) => x.lineTo(mx + ml * a, my - mh * b)); x.fill();
    x.fillStyle = "rgba(147,168,204,.25)"; x.beginPath(); x.moveTo(mx + ml * 0.02, my - mh); x.lineTo(mx + ml * 0.1, my - mh); x.lineTo(mx + ml * 0.5, my - mh * 0.2); x.lineTo(mx + ml * 0.12, my - mh * 0.55); x.fill(); x.restore();
    colline(x, W, yw, 66 * u, 5, "#c9c4d8", "#f3d6da"); colline(x, W, yw, 42 * u, 23, "#b4c9b4", "#dfe0cf");
    /* les cerisiers du fond, puis le pont, puis la brume */
    const R = graine(12); for (let p = -6 * u; p < W + 20 * u; p += al(R, 17, 27) * u) { const k = Math.abs(p / W - 0.5) * 2; houppe(x, R, p, yw - (9 + 13 * k) * u, 17 * u, (8 + 6 * k) * u, 1.7 * u, 0.42 - 0.2 * k); }
    const lp = Math.min(W * 0.56, 330 * u); pont(x, W * 0.56, yw - 1 * u, lp, 31 * u);
    x.fillStyle = grad(x, yw - 18 * u, yw, [[0, "rgba(255,240,236,0)"], [1, "rgba(255,240,236,.6)"]]); x.fillRect(0, yw - 18 * u, W, 18 * u);
    return o;
  }
  /* les deux rives, posées par-dessus l'eau, qui s'effacent vers nous */
  function rives() {
    const { W, u, yw } = E, h = 70 * u, haut = yw + h, o = calque(W, haut), x = o.x, R = graine(41);
    for (const s of [0, 1]) {
      const X = (a) => (s ? W - a : a), l = (s ? 62 : 74) * u, b = 44 * u;
      x.fillStyle = "rgba(50,110,110,.28)"; x.beginPath(); x.moveTo(X(-4), yw - 6 * u); x.lineTo(X(l * 1.25), yw); x.bezierCurveTo(X(l), yw + b * 0.6, X(l * 0.5), yw + b * 0.95, X(-4), yw + b * 1.2); x.fill();
      x.fillStyle = grad(x, yw - 10 * u, yw + b, [[0, "#cfdca0"], [0.5, C.mo], [1, C.mo2]]); x.beginPath(); x.moveTo(X(-4), yw - 10 * u); x.quadraticCurveTo(X(l * 0.8), yw - 8 * u, X(l * 1.2), yw); x.bezierCurveTo(X(l * 0.95), yw + b * 0.5, X(l * 0.45), yw + b * 0.85, X(-4), yw + b); x.fill();
      x.save(); x.clip(); for (let i = 0; i < 60; i++) { x.fillStyle = R() < 0.35 ? "#f9c4d4" : R() < 0.5 ? "#c9dd9e" : "#7fae78"; x.globalAlpha = 0.75; x.beginPath(); x.ellipse(X(R() * l), yw + al(R, -8, 40) * u, al(R, 1, 3) * u, al(R, 0.6, 1.4) * u, 0, 0, PI2); x.fill(); } x.restore();
      s ? cerisier(x, R, X(5 * u), yw + 14 * u, 172 * u, -1, 2.5 * u, 0.08) : cerisier(x, R, X(2 * u), yw + 18 * u, 196 * u, 1, 2.7 * u, 0);
      [[1.05, 4, 8], [0.76, 19, 11], [0.38, 32, 13], [0.02, 40, 15]].forEach(([a, y, r]) => roc(x, X(l * a), yw + y * u, r * u, 0.8));
      if (s) lanterne(x, X(l * 0.62), yw + 8 * u, 0.62 * u);
    }
    return o;
  }
  function eau() {
    const { W, H, yw } = E, h = H - yw, o = calque(W, h, 1), x = o.x;
    x.fillStyle = grad(x, 0, h, [[0, "#f9d9d6"], [0.07, "#cfe2d8"], [0.25, "#93cfc6"], [0.62, "#5fb3ae"], [1, "#3f979a"]]); x.fillRect(0, 0, W, h); return o;
  }
  /* le fond, que seul le coup de vent montre : sable clair et galets ronds */
  function fond() {
    const { W, H, u, yw } = E, h = H - yw, o = calque(W, h, Math.min(E.d, 1.6)), x = o.x, R = graine(31), e = (y) => mix(0.5, 1.25, y / h);
    x.fillStyle = grad(x, 0, h, [[0, "#cfe6d2"], [0.4, "#a8dac6"], [1, "#7fc7b8"]]); x.fillRect(0, 0, W, h);
    /* rides du sable, en travers du courant */
    x.lineCap = "round"; for (let i = 0; i < 80; i++) { const y = R() * h, s = e(y), a = R() * W, l = al(R, 24, 66) * s * u; x.strokeStyle = R() < 0.55 ? "rgba(255,248,222,.3)" : "rgba(48,136,132,.13)"; x.lineWidth = al(R, 3, 6) * s * u; x.beginPath(); x.moveTo(a - l, y); x.bezierCurveTo(a - l * 0.4, y + 7 * s * u, a + l * 0.4, y - 7 * s * u, a + l, y); x.stroke(); }
    const T = [["#7fa3a0", "#a3c2b8", "#d2e4d6"], ["#a39a94", "#c4bbae", "#ece3d2"], ["#8c93ab", "#aeb6c6", "#dbe2ea"], ["#b98f8f", "#d8b0aa", "#f5d9d0"]], P = [];
    for (let i = 0; i < Math.round((W * h) / (4200 * u * u)); i++) { const gx = R() * W, gy = al(R, 0.04, 0.99) * h, n = 1 + Math.floor(R() * 5); for (let k = 0; k < n; k++) P.push([gx + al(R, -30, 30) * u, gy + al(R, -10, 10) * u, al(R, 3, 12) * (R() < 0.14 ? 1.8 : 1), un(R, T)]); }
    P.sort((a, b) => a[1] - b[1]).forEach(([px, y, r, c]) => {
      r *= e(y) * u; x.fillStyle = "rgba(30,96,100,.28)"; x.beginPath(); x.ellipse(px + r * 0.1, y + r * 0.42, r * 1.12, r * 0.42, 0, 0, PI2); x.fill();
      x.fillStyle = c[0]; x.beginPath(); x.ellipse(px, y, r, r * 0.68, 0, 0, PI2); x.fill();
      x.save(); x.clip(); x.fillStyle = c[1]; x.beginPath(); x.ellipse(px - r * 0.2, y - r * 0.3, r * 0.92, r * 0.56, 0, 0, PI2); x.fill(); x.fillStyle = c[2]; x.beginPath(); x.ellipse(px - r * 0.34, y - r * 0.38, r * 0.44, r * 0.2, -0.2, 0, PI2); x.fill(); x.restore();
    });
    const f = calque(W, h, 1); f.x.drawImage(o.c, 0, 0, W, h); f.x.globalCompositeOperation = "destination-in"; f.x.fillStyle = grad(f.x, 0, h, [[0, "rgba(0,0,0,0)"], [0.28, "rgba(0,0,0,.95)"], [1, "#000"]]); f.x.fillRect(0, 0, W, h); return f;
  }
  /* branches fleuries dans les coins du haut (elles bougent à peine) */
  function rameau(s, l) {
    const u = E.u, o = calque(l * u, l * 0.62 * u), x = o.x, R = graine(s); x.scale(u, u);
    branche(x, [[-8, 14], [l * 0.24, 24], [l * 0.5, 20], [l * 0.8, 40]], 9, 2.4); branche(x, [[l * 0.26, 24], [l * 0.4, 44], [l * 0.52, 62]], 4.6, 1.6); branche(x, [[l * 0.08, 18], [l * 0.12, 40], [l * 0.2, 66]], 5, 1.6);
    [[0.08, 0.1, 30, 15], [0.3, 0.12, 30, 14], [0.54, 0.13, 26, 13], [0.76, 0.24, 24, 13], [0.5, 0.36, 21, 12], [0.19, 0.36, 24, 14], [0.05, 0.27, 20, 13]].forEach(([a, b, w, h]) => houppe(x, R, a * l, b * l, w * (l / 170), h * (l / 170), 3.6));
    return o;
  }
  /* un coin de rive au premier plan : rochers, mousse, iris */
  function coin(s, g) {
    const u = E.u, l = 128, h = 128, o = calque(l * u, h * u), x = o.x, R = graine(s); x.scale(u, u); if (g) { x.translate(l, 0); x.scale(-1, 1); }
    for (let i = 0; i < 15; i++) { const b = al(R, 4, 72), k = al(R, 40, 92) * (1 - b / 160), p = al(R, -14, 26); x.fillStyle = un(R, ["#5a9670", "#78b07a", "#4a8468", "#9cc585"]); x.beginPath(); x.moveTo(b - 4, h); x.quadraticCurveTo(b - 3, h - k * 0.6, b + p, h - k); x.quadraticCurveTo(b + 5, h - k * 0.5, b + 5, h); x.fill(); }
    [[22, 84], [50, 66]].forEach(([a, k]) => { const y = h - k; x.strokeStyle = "#5a9670"; x.lineWidth = 2.6; x.beginPath(); x.moveTo(a, h); x.quadraticCurveTo(a + 2, y + 20, a + 4, y + 4); x.stroke(); x.save(); x.translate(a + 4, y); for (const [r, c, e] of [[-2.2, "#8a78c8", 13], [-0.9, "#8a78c8", 13], [2.5, "#a493dc", 12], [0.6, "#a493dc", 12], [-1.57, "#b9abea", 14]]) { x.save(); x.rotate(r); x.fillStyle = c; x.beginPath(); x.ellipse(e * 0.55, 0, e * 0.62, e * 0.32, 0, 0, PI2); x.fill(); x.restore(); } x.fillStyle = "#ffe08a"; x.beginPath(); x.ellipse(0, 3, 2.6, 4, 0, 0, PI2); x.fill(); x.restore(); });
    roc(x, 14, 112, 30); roc(x, 58, 119, 21, 0.9); roc(x, 86, 125, 11, 0.8);
    for (let i = 0; i < 9; i++) { x.fillStyle = un(R, C.fl); x.beginPath(); x.ellipse(al(R, 2, 72), al(R, 90, 112), 3.4, 2, R() * 3, 0, PI2); x.fill(); }
    return o;
  }
  /* pétales : trois teintes, pointe échancrée */
  const petale = (c) => { const u = E.u, o = calque(18 * u, 14 * u, E.d * 1.3), x = o.x; x.scale(u, u); x.translate(1, 7); x.fillStyle = c; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(4, -7, 13, -7, 16, -1.6); x.lineTo(13.4, 0); x.lineTo(16, 1.6); x.bezierCurveTo(13, 7, 4, 7, 0, 0); x.fill(); x.fillStyle = "rgba(214,92,136,.35)"; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(4, -2.4, 9, 0); x.quadraticCurveTo(4, 2.4, 0, 0); x.fill(); return o; };
  const boutonFleur = (c) => { const u = E.u, o = calque(34 * u, 34 * u, E.d * 1.2); o.x.scale(u, u); o.x.translate(17, 17); fleur(o.x, 0, 0, 16, 0.3, c); return o; };

  /* ---------- le radeau de bambou ---------- */
  /* le Zeni du joueur (sa couleur, son chapeau…) sur le radeau */
  const zeni = () => (typeof qzGuy0 === "function" ? (window.ZJ ? ZJ.h(qzGuy0(""), { sans: "ami effet main" }) : qzGuy0("")) : "").replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const perche = (y, l, x, e, k) => { const n = []; for (let i = 1; i < 5; i++) n.push(x + (l * i) / 5 + ((i * 7 + k * 5) % 9) - 4); return `<rect x="${x}" y="${y}" width="${l}" height="${e}" rx="${e / 2}" fill="url(#ba${k % 2})"/><path d="M${x + 6} ${y + e * 0.27}H${x + l - 8}" stroke="#f4f7bd" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>${n.map((a) => `<path d="M${a} ${y + 0.6}q2 ${e / 2 - 0.6} 0 ${e - 1.2}" stroke="#5f8a45" stroke-width="2" fill="none"/><path d="M${a + 2.2} ${y + 1}q2 ${e / 2 - 1} 0 ${e - 2}" stroke="#eef5b4" stroke-width="1.1" fill="none" opacity=".8"/>`).join("")}<ellipse cx="${x + l - 3}" cy="${y + e / 2}" rx="3.2" ry="${e / 2 - 0.4}" fill="#e6e8a4" stroke="#6f9a4c" stroke-width="1.3"/><ellipse cx="${x + l - 2.8}" cy="${y + e / 2}" rx="1.3" ry="${e / 4}" fill="#7d9a56"/>`; };
  const corde = (x) => `<path d="M${x} 109q-3 14 1 41" stroke="#8f5f3a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${x} 109q-3 14 1 41" stroke="#d9a566" stroke-width="4.4" fill="none" stroke-dasharray="2.600 2"/>`;
  const RADEAU = () => {
    const bx = 46, by = 62, B = []; /* l'ombrelle : huit pans */
    for (let i = 0; i < 8; i++) { const X = (t) => bx - 44 + 88 * t, t0 = i / 8, t1 = (i + 1) / 8, p = (t) => bx + (X(t) - bx) * 1; B.push(`<path d="M${bx} ${by - 38}Q${mix(bx, p(t0), 0.62)} ${by - 32} ${p(t0)} ${by - 2}Q${(p(t0) + p(t1)) / 2} ${by - 6} ${p(t1)} ${by - 2}Q${mix(bx, p(t1), 0.62)} ${by - 32} ${bx} ${by - 38}Z" fill="${i % 2 ? "#fff3e6" : "#e4574f"}"/>`); }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="170" viewBox="0 0 220 170">
    <defs><linearGradient id="ba0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3dd86"/><stop offset=".5" stop-color="#a9c065"/><stop offset="1" stop-color="#6f8f49"/></linearGradient><linearGradient id="ba1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2dc8e"/><stop offset=".5" stop-color="#bdbb66"/><stop offset="1" stop-color="#828c48"/></linearGradient></defs>
    ${perche(106, 176, 24, 10, 0)}${perche(114, 184, 18, 11, 1)}
    <path d="M${bx} ${by - 40}V116" stroke="#8f5f3a" stroke-width="4" stroke-linecap="round"/>${B.join("")}<path d="M${bx - 44} ${by - 2}Q${bx} ${by - 13} ${bx + 44} ${by - 2}" fill="none" stroke="#a23440" stroke-width="1.6" opacity=".45"/><circle cx="${bx}" cy="${by - 39}" r="3.600" fill="#e9b75c"/>
    <g transform="translate(168 100)"><path d="M-17 0h34l-4 22h-26Z" fill="#d9a566"/><path d="M-16 6h32M-15 12h30M-14 18h28" stroke="#a8743f" stroke-width="2.4"/><ellipse rx="17" ry="4.800" fill="#875a34"/><path d="M-13 0C-14 -22 14 -22 13 0" fill="none" stroke="#a8743f" stroke-width="3"/></g>
    ${perche(123, 192, 12, 12, 2)}
    <g transform="translate(108 128) scale(1.2)">${zeni()}</g>
    ${perche(132, 198, 9, 13, 3)}${perche(142, 204, 6, 14, 4)}${corde(38)}${corde(184)}</svg>`;
  };
  const OMBRE = `<svg xmlns="http://www.w3.org/2000/svg" width="168" height="112" viewBox="0 0 84 56"><g fill="#0f4a55"><path d="M26 28C18 24 13 15 6 13C10 22 10 34 6 43C13 41 18 32 26 28Z"/><path d="M20 28C30 12 58 9 74 24Q78 28 74 32C58 47 30 44 20 28Z"/><path d="M38 16Q47 5 58 15ZM44 40Q48 49 56 40Z"/></g></svg>`;
  const DOIGT = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="78" viewBox="0 0 64 78"><path d="M24 12C24 5 34 5 34 12V34C35 29 43 30 43 36C45 32 52 33 52 39C54 36 60 38 60 43V56C60 68 52 75 40 75C28 75 23 70 18 61L8 45C5 39 12 34 17 39L24 46Z" fill="#fff" stroke="#6a2f4c" stroke-width="3.4" stroke-linejoin="round"/><path d="M34 34V44M43 37V45M52 41V47" stroke="#6a2f4c" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></svg>`;

  function peindre() {
    const { W, H, u, yw } = E, D = {};
    D.ciel = ciel(); D.rives = rives(); D.eau = eau(); D.fond = fond();
    /* le reflet reprend le ciel et les rives */
    const m = calque(W, yw); m.x.drawImage(D.ciel.c, 0, 0, W, yw); m.x.drawImage(D.rives.c, 0, 0, D.rives.c.width, yw * E.d, 0, 0, W, yw); D.reflet = flou(m, 4);
    D.rameaux = [rameau(6, 172), rameau(17, 142)]; D.coins = [coin(8, 0), coin(15, 1)];
    D.petales = ["#fff1f5", "#ffd2df", "#f8a9c3"].map(petale); D.fleurs = [boutonFleur("#ffbfd3"), boutonFleur("#ffd873")];
    D.lueur = halo(100, [[0, "rgba(255,250,214,.95)"], [0.55, "rgba(255,244,196,.5)"], [1, "rgba(255,240,190,0)"]]);
    D.radeau = image(RADEAU(), 220 * u, 170 * u); D.doigt = image(DOIGT, 44 * u, 54 * u); D.ombre0 = image(OMBRE, 84 * u, 56 * u);
    return D;
  }
  return { E, PI2, borne, mix, doux, graine, al, toile, calque, image, halo, pose, grad, flou, peindre, DOIGT };
})();
