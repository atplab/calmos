/* Pêche, monde Lac (1), « au clair de lune » (refait en déc. 2026 d'après la maquette validée) : Zeni pêche dans sa barque, la nuit.
   1. Toucher l'eau lance la ligne : on ne sait pas qui viendra. De temps en temps le lac s'éclaire et montre les poissons un bref instant.
   2. Zeni dit quoi faire dans sa bulle, loin du doigt, en un seul mot : « Appuie » (il remonte) ou « Relâche » (il tire). Rien d'autre
      pendant la remontée : les petits mots (lucioles) ont leur bulle à part, près de la ligne (souffle).
   3. Relâcher trop tard fait s'envoler une luciole du fil ; sans luciole, il s'échappe. Légendaire et coffre ne se perdent jamais.
   L'écran, la prise, le panier, l'almanach et les coffres sont ceux de jeu.js : PEPR.prise(poisson). Ici : le décor et la remontée, dans un
   seul canevas posé dans #pesc. Dessins : poissons-lac.js (PELACD). Musique, nuit et bruitages : son-lac.js (lcMu). Tutoriel : à la fin.
   En mode Noël, le Lac garde l'écran de glace d'avant (jeu.js). */
(() => {
  if (typeof PEF === "undefined" || !window.PELACD) return;
  let cv = null,
    cx = null,
    sc = null,
    B, PAD, O, TA, M, SF; // bulle de Zeni, témoin, consigne, tour du témoin, phrase, petit mot
  const PI2 = Math.PI * 2,
    borne = (x, a, b) => (x < a ? a : x > b ? b : x),
    mix = (a, b, t) => a + (b - a) * t,
    doux = (t) => ((t = borne(t, 0, 1)), t * t * (3 - 2 * t)),
    vers = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)),
    alea = (a, b) => a + Math.random() * (b - a),
    un = (l) => l[Math.floor(Math.random() * l.length)];
  const graine = (n) => () => ((n = (n * 16807) % 2147483647), n / 2147483647);
  const E = { W: 384, H: 780, u: 1, d: 1, t: 0, calme: matchMedia("(prefers-reduced-motion: reduce)").matches };

  const DOIGT = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"64\" height=\"78\" viewBox=\"0 0 64 78\"><path d=\"M24 12C24 5 34 5 34 12V34C35 29 43 30 43 36C45 32 52 33 52 39C54 36 60 38 60 43V56C60 68 52 75 40 75C28 75 23 70 18 61L8 45C5 39 12 34 17 39L24 46Z\" fill=\"#fff\" stroke=\"#3a2f6a\" stroke-width=\"3.4\" stroke-linejoin=\"round\"/><path d=\"M34 34V44M43 37V45M52 41V47\" stroke=\"#3a2f6a\" stroke-width=\"2.4\" stroke-linecap=\"round\" opacity=\".55\"/></svg>";

  /* ---------- outils de dessin ---------- */
  const toile = (l, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(l)); c.height = Math.max(1, Math.round(h)); return c; };
  /* une toile à la taille de l'écran : on dessine dedans en pixels de page */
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
  const teinte = (o, couleur, k = 0.6) => {
    const c = toile(o.c.width * k, o.c.height * k), x = c.getContext("2d");
    x.drawImage(o.c, 0, 0, c.width, c.height);
    x.globalCompositeOperation = "source-in"; x.fillStyle = couleur; x.fillRect(0, 0, c.width, c.height);
    return { l: o.l, h: o.h, c };
  };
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
  /* la nage : coupé en tranches, une onde grandit vers la queue */
  function nage(x, o, px, py, { s = 1, sens = 1, rot = 0, ph = 0, amp = 1, a = 1, sy = 1 } = {}) {
    if (!o || !o.c || a <= 0) return;
    const N = 14, L = o.l * s, H = o.h * s * sy, raide = 0.3;
    x.save(); x.globalAlpha *= a; x.translate(px, py); rot && x.rotate(rot);
    x.scale(Math.abs(sens) < 0.14 ? 0.14 * (sens < 0 ? -1 : 1) : sens, 1);
    const pli = (t) => { const q = Math.max(0, 1 - t - raide) / (1 - raide); return Math.sin(ph + t * 4.2) * q * q * amp * L * 0.085; };
    for (let i = 0, a0 = pli(0); i < N; i++) {
      const a1 = pli((i + 1) / N), x0 = -L / 2 + (L * i) / N, k = ((a1 - a0) * N) / L, c = a0 - k * x0;
      x.transform(1, k, 0, 1, 0, c);
      x.drawImage(o.c, (o.c.width * i) / N, 0, o.c.width / N, o.c.height, x0, -H / 2, L / N + 0.7, H);
      x.transform(1, -k, 0, 1, 0, -c);
      a0 = a1;
    }
    x.restore();
  }
  /* une ombre à demi transparente : 14 poses entières, sinon les raccords se verraient */
  function film(o) {
    const A = [], N = 14, n = 26, m = o.c.height * 0.12;
    for (let k = 0; k < N; k++) {
      const c = toile(o.c.width, o.c.height + 2 * m), x = c.getContext("2d");
      for (let i = 0; i < n; i++) {
        const a = Math.round((o.c.width * i) / n), b = Math.round((o.c.width * (i + 1)) / n), t = i / n, q = Math.max(0, 0.75 - t) / 0.75;
        x.drawImage(o.c, a, 0, b - a, o.c.height, a, m + Math.sin((k / N) * PI2 + t * 4.2) * q * q * o.c.width * 0.08, b - a, o.c.height);
      }
      A.push(c);
    }
    return { l: o.l, h: (o.h * (o.c.height + 2 * m)) / o.c.height, A };
  }
  const joue = (x, f, px, py, s, sens, ph, a) => {
    if (!f) return;
    const n = f.A.length, c = f.A[((Math.floor((ph / PI2) * n) % n) + n) % n];
    x.save(); x.globalAlpha *= a; x.translate(px, py); x.scale((Math.abs(sens) < 0.14 ? 0.14 * (sens < 0 ? -1 : 1) : sens) * s, s * 0.82);
    x.drawImage(c, -f.l / 2, -f.h / 2, f.l, f.h); x.restore();
  };

  /* ---------- sons : son-lac.js ; x = place à l'écran ---------- */
  const fx = (nom, x, n) => lcMu.fx(nom, x == null ? 0 : (x / E.W) * 1.4 - 0.7, n),
    vibre = (p) => vib(p);

  /* ---------- le décor, peint une fois ---------- */
  let D = {}, yw = 0;
  const grad = (x, y0, y1, l) => { const g = x.createLinearGradient(0, y0, 0, y1); l.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const flou = (o, k) => { /* adoucit en réduisant puis en agrandissant */
    const p = toile(o.c.width / k, o.c.height / k), q = p.getContext("2d");
    q.imageSmoothingQuality = "high"; q.drawImage(o.c, 0, 0, p.width, p.height);
    const c = toile(o.c.width, o.c.height), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(p, 0, 0, c.width, c.height);
    return { l: o.l, h: o.h, c };
  };
  /* un sapin : des étages de branches un peu irréguliers, clairs du côté de la lune */
  function sapin(x, px, base, h, sombre, clair, R) {
    const l = h * alea2(R, 0.2, 0.27), n = Math.max(5, Math.round(h / (9 * E.u)));
    x.fillStyle = sombre; x.fillRect(px - h * 0.018, base - h * 0.12, h * 0.036, h * 0.14);
    for (const [c, deb] of [[sombre, -1], [clair, 0.12]]) {
      x.fillStyle = c; x.beginPath(); x.moveTo(px, base - h);
      for (let i = 1; i <= n; i++) {
        const y = base - h + (h * 0.93 * i) / n, w = l * (i / n) ** 0.85 * (0.85 + 0.3 * R());
        x.quadraticCurveTo(px + w * 0.35, y - h / n * 0.5, px + w, y); x.lineTo(px + w * 0.42, y - h / n * 0.22);
      }
      if (deb < 0) for (let i = n; i >= 1; i--) {
        const y = base - h + (h * 0.93 * i) / n, w = l * (i / n) ** 0.85 * (0.85 + 0.3 * R());
        x.lineTo(px - w, y); x.quadraticCurveTo(px - w * 0.35, y - h / n * 0.5, px - w * 0.3, y - h / n * 0.75);
      } else for (let i = n; i >= 1; i--) {
        const y = base - h + (h * 0.93 * i) / n;
        x.lineTo(px + l * (i / n) * 0.3, y - h / n * 0.3); x.lineTo(px + l * (i / n) * 0.16, y - h / n * 0.8);
      }
      x.closePath(); x.fill();
    }
  }
  const alea2 = (R, a, b) => a + R() * (b - a);
  function crete(x, W, base, haut, R, pas) {
    x.beginPath(); x.moveTo(-10, base);
    let y = base - haut * 0.5; x.lineTo(-10, y);
    for (let px = -10; px < W + pas; px += pas) {
      const ny = base - haut * alea2(R, 0.35, 1);
      x.bezierCurveTo(px + pas * 0.35, y, px + pas * 0.62, ny, px + pas, ny); y = ny;
    }
    x.lineTo(W + pas, base); x.closePath();
  }
  function peindreCiel() {
    const { W, u } = E, H = yw, o = calque(W, H), x = o.x, R = graine(77);
    x.fillStyle = grad(x, 0, H, [[0, "#12224f"], [0.45, "#27468a"], [0.8, "#5a7fb4"], [1, "#93acc9"]]); x.fillRect(0, 0, W, H);
    /* voile de la Voie lactée */
    x.save(); x.translate(W * 0.28, H * 0.3); x.rotate(-0.5);
    for (let i = 0; i < 46; i++) { const h = halo(alea2(R, 14, 44) * u, [[0, "rgba(190,200,255,.075)"], [1, "rgba(190,200,255,0)"]]); x.drawImage(h.c, alea2(R, -210, 210) * u - h.l / 2, alea2(R, -26, 26) * u - h.l / 2); }
    x.restore();
    for (let i = 0; i < Math.round(W / 4); i++) { const y = R() * H * 0.72; x.globalAlpha = alea2(R, 0.25, 0.95) * (1 - y / H); x.fillStyle = R() < 0.2 ? "#ffe9bd" : "#fff"; x.beginPath(); x.arc(R() * W, y, alea2(R, 0.5, 1.5) * u, 0, PI2); x.fill(); }
    x.globalAlpha = 1;
    /* la lune */
    const mx = W * 0.77, my = H * 0.4, r = 27 * u;
    pose(x, halo(130 * u, [[0, "rgba(255,240,200,.5)"], [0.3, "rgba(230,230,240,.2)"], [1, "rgba(210,225,255,0)"]]), mx, my);
    const g = x.createRadialGradient(mx - r * 0.35, my - r * 0.35, r * 0.1, mx, my, r); g.addColorStop(0, "#fffdf0"); g.addColorStop(0.7, "#fbeec4"); g.addColorStop(1, "#e9d49a");
    x.fillStyle = g; x.beginPath(); x.arc(mx, my, r, 0, PI2); x.fill();
    x.fillStyle = "rgba(205,180,125,.42)"; [[-0.3, 0.1, 0.24], [0.28, -0.32, 0.16], [0.3, 0.36, 0.2], [-0.12, -0.5, 0.1], [-0.45, 0.52, 0.1]].forEach(([a, b, c]) => { x.beginPath(); x.ellipse(mx + a * r, my + b * r, c * r, c * r * 0.86, 0.3, 0, PI2); x.fill(); });
    /* nuages minces */
    x.fillStyle = "rgba(205,218,245,.2)"; [[0.1, 0.52, 120], [0.62, 0.62, 150], [0.95, 0.24, 90]].forEach(([a, b, l]) => { for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(W * a + (k - 1.5) * l * 0.27 * u, H * b + (k % 2) * 4 * u, l * 0.34 * u, (5 + (k % 3) * 2) * u, 0, 0, PI2); x.fill(); } });
    /* montagnes : chaque rangée plus proche est plus sombre, brume au pied */
    [[0.5, 150, "#6a8cba", "#89a5c9", 5], [0.34, 105, "#45689c", "#7396bf", 21]].forEach(([h, pas, haut, bas, s]) => { x.fillStyle = grad(x, H - H * h, H, [[0, haut], [1, bas]]); crete(x, W, H, H * h, graine(s), pas * u); x.fill(); });
    /* rive et forêt */
    const F = graine(9);
    for (let p = -8 * u; p < W + 10 * u; p += alea2(F, 7, 13) * u) sapin(x, p, H - 3 * u, alea2(F, 26, 46) * u, "#2f4f7d", "#4a6f9d", F);
    x.fillStyle = grad(x, H - 16 * u, H, [[0, "rgba(170,195,220,0)"], [1, "rgba(170,195,220,.55)"]]); x.fillRect(0, H - 16 * u, W, 16 * u);
    const bois = (p) => (p < W * 0.3 ? 1 - p / (W * 0.3) : p > W * 0.8 ? (p - W * 0.8) / (W * 0.2) : 0);
    for (let p = -14 * u; p < W + 16 * u; p += alea2(F, 11, 19) * u) { const k = bois(p); if (k > 0.06) sapin(x, p, H + 1, (34 + 62 * k * alea2(F, 0.7, 1.1)) * u, "#16294f", "#2c4a7a", F); }
    x.fillStyle = "#16294f"; x.beginPath(); x.moveTo(-4, H); x.quadraticCurveTo(W * 0.16, H - 11 * u, W * 0.36, H); x.fill(); x.beginPath(); x.moveTo(W * 0.72, H); x.quadraticCurveTo(W * 0.9, H - 10 * u, W + 4, H); x.fill();
    /* la cabane, fenêtres allumées */
    const kx = W * 0.6, ky = H - 1 * u, k = u * 0.95;
    x.save(); x.translate(kx, ky); x.scale(k, k);
    x.fillStyle = "#16294f"; x.beginPath(); x.ellipse(0, 1, 44, 5, 0, 0, PI2); x.fill();
    x.fillStyle = "#4a3040"; x.fillRect(-19, -20, 38, 21); x.fillStyle = "#5e3f4b"; for (let i = 0; i < 4; i++) x.fillRect(-19, -19 + i * 5, 38, 3);
    x.fillStyle = "#2b2443"; x.beginPath(); x.moveTo(-26, -18); x.lineTo(-13, -36); x.lineTo(15, -36); x.lineTo(26, -18); x.closePath(); x.fill();
    x.fillStyle = "#56608f"; x.beginPath(); x.moveTo(-13, -36); x.lineTo(15, -36); x.lineTo(17, -33); x.lineTo(-15, -33); x.fill();
    x.fillStyle = "#3a2c48"; x.fillRect(7, -45, 6, 12);
    x.fillStyle = "#ffd277"; x.beginPath(); x.roundRect(-13, -15, 9, 8, 1.5); x.roundRect(4, -15, 9, 8, 1.5); x.fill();
    x.strokeStyle = "#4a3040"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-8.5, -15); x.lineTo(-8.5, -7); x.moveTo(8.5, -15); x.lineTo(8.5, -7); x.stroke();
    x.restore();
    pose(x, halo(38 * u, [[0, "rgba(255,205,110,.42)"], [1, "rgba(255,205,110,0)"]]), kx, ky - 11 * k);
    D.cab = [kx, ky, k]; D.lune = [mx, my];
    return o;
  }
  /* le fond du lac, que seule la lanterne montre */
  function peindreFond() {
    const { W, H, u } = E, h = H - yw, o = calque(W, h, Math.min(E.d, 1.6)), x = o.x, R = graine(31);
    x.fillStyle = grad(x, 0, h, [[0, "#3f8f9b"], [0.35, "#2f8a8e"], [1, "#2a7c74"]]); x.fillRect(0, 0, W, h);
    const e = (y) => mix(0.5, 1.25, y / h);
    for (let i = 0; i < 70; i++) { const y = R() * h, s = e(y); x.fillStyle = R() < 0.5 ? "rgba(214,214,150,.11)" : "rgba(14,74,86,.12)"; x.beginPath(); x.ellipse(R() * W, y, alea2(R, 30, 90) * s * u, alea2(R, 6, 15) * s * u, 0, 0, PI2); x.fill(); }
    const caillou = (px, y, r, c) => {
      const s = e(y); r *= s * u;
      x.fillStyle = "rgba(10,56,70,.35)"; x.beginPath(); x.ellipse(px + r * 0.1, y + r * 0.42, r * 1.12, r * 0.42, 0, 0, PI2); x.fill();
      x.fillStyle = c[0]; x.beginPath(); x.ellipse(px, y, r, r * 0.68, 0, 0, PI2); x.fill();
      x.save(); x.clip(); x.fillStyle = c[1]; x.beginPath(); x.ellipse(px - r * 0.2, y - r * 0.3, r * 0.92, r * 0.56, 0, 0, PI2); x.fill(); x.fillStyle = c[2]; x.beginPath(); x.ellipse(px - r * 0.34, y - r * 0.38, r * 0.44, r * 0.2, -0.2, 0, PI2); x.fill(); x.restore();
    };
    const TONS = [["#3f6f78", "#578d92", "#7fb0ae"], ["#5b6c6a", "#7d8d80", "#a9b596"], ["#4a5f7c", "#66809b", "#92abbd"], ["#7a6650", "#9c8564", "#c8b088"]];
    const P = [];
    for (let i = 0; i < Math.round((W * h) / (3200 * u * u)); i++) { const gx = R() * W, gy = alea2(R, 0.04, 0.99) * h, n = 1 + Math.floor(R() * 5); for (let k = 0; k < n; k++) P.push([gx + alea2(R, -34, 34) * u, gy + alea2(R, -10, 10) * u, alea2(R, 3, 13) * (R() < 0.12 ? 1.8 : 1), un2(R, TONS)]); }
    /* une souche et une vieille botte, à trouver */
    P.sort((a, b) => a[1] - b[1]).forEach((p) => caillou(...p));
    x.save(); x.translate(W * 0.2, h * 0.66); x.rotate(-0.14); x.scale(u, u);
    x.fillStyle = "rgba(10,56,70,.35)"; x.beginPath(); x.ellipse(4, 15, 74, 9, 0, 0, PI2); x.fill();
    x.fillStyle = "#6a5140"; x.beginPath(); x.roundRect(-66, -13, 130, 27, 12); x.fill(); x.fillStyle = "#87694f"; x.beginPath(); x.roundRect(-62, -12, 120, 11, 6); x.fill();
    x.strokeStyle = "#553f33"; x.lineWidth = 2; x.lineCap = "round"; [[-44, 4, 26], [-6, 7, 34], [-30, -4, 18]].forEach(([a, b, l]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(a + l, b - 1); x.stroke(); });
    x.fillStyle = "#b99a72"; x.beginPath(); x.ellipse(64, 0, 9, 13.5, 0, 0, PI2); x.fill(); x.strokeStyle = "#8d7050"; [4, 7.5].forEach((r) => { x.beginPath(); x.ellipse(64, 0, r, r * 1.5, 0, 0, PI2); x.stroke(); });
    x.fillStyle = "#5fae7a"; [[-50, -13], [-38, -14], [14, -13], [22, -14]].forEach(([a, b]) => { x.beginPath(); x.ellipse(a, b, 8, 4, 0, 0, PI2); x.fill(); });
    x.restore();
    x.save(); x.translate(W * 0.82, h * 0.8); x.rotate(0.12); x.scale(u, u);
    x.fillStyle = "rgba(10,56,70,.35)"; x.beginPath(); x.ellipse(5, 24, 32, 6, 0, 0, PI2); x.fill();
    x.fillStyle = "#a8483f"; x.beginPath(); x.moveTo(-13, -22); x.lineTo(9, -22); x.lineTo(9, 2); x.quadraticCurveTo(30, 6, 31, 18); x.lineTo(31, 23); x.lineTo(-13, 23); x.closePath(); x.fill();
    x.fillStyle = "#c9665a"; x.beginPath(); x.roundRect(-9, -17, 6, 32, 3); x.fill(); x.fillStyle = "#e8cfae"; x.beginPath(); x.roundRect(-15, -27, 26, 8, 3); x.fill(); x.fillStyle = "#5e2f38"; x.fillRect(-13, 20, 44, 4.5); x.restore();
    return o;
  }
  const un2 = (R, l) => l[Math.floor(R() * l.length)];
  function peindreEau() {
    const { W, H, u } = E, h = H - yw, o = calque(W, h, 1), x = o.x;
    x.fillStyle = grad(x, 0, h, [[0, "#7d9cc0"], [0.05, "#4f74a5"], [0.22, "#294d84"], [0.6, "#173566"], [1, "#0f2550"]]); x.fillRect(0, 0, W, h);
    return o;
  }
  const herbe = (h, c1, c2) => { /* une algue du fond */
    const o = calque(26 * E.u, h * E.u), x = o.x; x.scale(E.u, E.u); x.lineCap = "round";
    [[-6, 0.75, c1], [6, 0.85, c1], [0, 1, c2]].forEach(([d, k, c]) => { x.strokeStyle = c; x.lineWidth = 4.4; x.beginPath(); x.moveTo(13, h); x.bezierCurveTo(13 + d * 1.6, h * (1 - 0.35 * k), 13 - d * 0.6, h * (1 - 0.7 * k), 13 + d * 0.9, h * (1 - k) + 4); x.stroke(); });
    return o;
  };
  function roseaux(R, n, haut) {
    const u = E.u, l = 120, o = calque(l * u, haut * u), x = o.x; x.scale(u, u); x.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const b = alea2(R, 28, l - 28), h = haut * alea2(R, 0.5, 0.94), p = alea2(R, -20, 20), clair = R() < 0.35, c = clair ? "#2b5a66" : un2(R, ["#122d4d", "#183a57", "#1d4660"]);
      const quen = i % 3 === 0;
      if (quen) {
        x.strokeStyle = c; x.lineWidth = 3; x.beginPath(); x.moveTo(b, haut); x.quadraticCurveTo(b, haut - h * 0.6, b + p * 0.5, haut - h); x.stroke();
        x.save(); x.translate(b + p * 0.5, haut - h); x.rotate(p * 0.012); x.fillStyle = "#4a3040"; x.beginPath(); x.roundRect(-5, -2, 10, 34, 5); x.fill(); x.fillStyle = "#7a5358"; x.beginPath(); x.roundRect(1, 2, 2.6, 25, 1.3); x.fill(); x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -2); x.lineTo(0, -12); x.stroke(); x.restore();
      } else { x.fillStyle = c; x.beginPath(); x.moveTo(b - 4, haut); x.quadraticCurveTo(b - 3, haut - h * 0.6, b + p * 1.3, haut - h); x.quadraticCurveTo(b + 5, haut - h * 0.5, b + 4, haut); x.fill(); }
    }
    return o;
  }
  function nenuphar(l, fleur) {
    const u = E.u, o = calque(l * 1.1 * u, l * 0.62 * u), x = o.x; x.scale(u, u); x.translate(l * 0.55, l * 0.36);
    const f = (dy, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, dy); x.ellipse(0, dy, l * 0.5, l * 0.2, 0, 0.35, PI2 - 0.1); x.closePath(); x.fill(); };
    f(3.5, "#0c2546"); f(0, "#2a6a68"); x.save(); x.clip(); x.fillStyle = "#3c8a7c"; x.beginPath(); x.ellipse(l * 0.08, -l * 0.07, l * 0.44, l * 0.15, 0, 0, PI2); x.fill(); x.restore();
    x.strokeStyle = "#5fa892"; x.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const a = 0.7 + i * 0.75; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * l * 0.4, Math.sin(a) * l * 0.155); x.stroke(); }
    if (fleur) { x.translate(-l * 0.1, -4); for (const [n, r, c] of [[7, 13, "#e58fb4"], [6, 10, "#f7b6cf"], [5, 7, "#ffe0ea"]]) for (let i = 0; i < n; i++) { const a = -Math.PI * (0.08 + (0.84 * i) / (n - 1)); x.save(); x.rotate(a); x.fillStyle = c; x.beginPath(); x.ellipse(r * 0.62, 0, r * 0.68, r * 0.27, 0, 0, PI2); x.fill(); x.restore(); } x.fillStyle = "#ffd76b"; x.beginPath(); x.arc(0, -2, 3, 0, PI2); x.fill(); }
    return o;
  }
  /* le Zeni du joueur (sa couleur, son chapeau…) dans la barque */
  const zeni = () => (typeof qzGuy0 === "function" ? (window.ZJ ? ZJ.h(qzGuy0(""), { sans: "ami effet main" }) : qzGuy0("")) : "").replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const BARQUE = () => `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="150" viewBox="0 0 220 150">
    <defs><linearGradient id="b1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4764a"/><stop offset=".55" stop-color="#8f5838"/><stop offset="1" stop-color="#5d3630"/></linearGradient>
    <linearGradient id="b2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b2c2c"/><stop offset="1" stop-color="#6b4236"/></linearGradient>
    <clipPath id="bc"><path d="M8 88Q24 134 54 138H160Q194 134 212 80Q164 98 108 99Q50 99 8 88Z"/></clipPath></defs>
    <path d="M8 88Q50 78 108 78Q168 78 212 80Q170 104 108 105Q46 105 8 88Z" fill="url(#b2)"/>
    <path d="M150 82l28 -2 6 14 -32 6Z" fill="#7d4f3b"/>
    <g transform="translate(163 68)"><path d="M-15 0h30l-4 22h-22Z" fill="#c99a5b"/><path d="M-14 6h28M-13 12h26M-12 18h24" stroke="#9a6f3c" stroke-width="2.4"/><ellipse cy="0" rx="15" ry="4.4" fill="#7d5830"/><path d="M-11 0C-12 -20 12 -20 11 0" fill="none" stroke="#9a6f3c" stroke-width="3"/></g>
    <g transform="translate(88 99) scale(1.12)">${zeni()}</g>
    <path d="M8 88Q24 134 54 138H160Q194 134 212 80Q164 98 108 99Q50 99 8 88Z" fill="url(#b1)"/>
    <g clip-path="url(#bc)"><path d="M10 101Q50 113 108 113Q170 112 210 92M16 114Q56 126 108 126Q166 126 202 108" fill="none" stroke="#5d3630" stroke-width="2.4" opacity=".75"/><path d="M10 103.500Q50 115.500 108 115.500Q170 114.500 210 94.500" fill="none" stroke="#cf925f" stroke-width="1.500" opacity=".6"/><path d="M0 130H220V150H0Z" fill="#35223a" opacity=".45"/></g>
    <path d="M6 86Q50 98 108 98Q166 97 214 78" fill="none" stroke="#d99f68" stroke-width="6" stroke-linecap="round"/><path d="M8 84.500Q50 96 108 96Q166 95 213 76.500" fill="none" stroke="#f3c78d" stroke-width="1.800" stroke-linecap="round"/>
    <g fill="#5d3630"><circle cx="40" cy="103" r="1.700"/><circle cx="78" cy="107" r="1.700"/><circle cx="140" cy="106.500" r="1.700"/><circle cx="178" cy="100" r="1.700"/></g>
    <g transform="translate(30 106)"><circle r="10" fill="none" stroke="#f3e3c3" stroke-width="5"/><path d="M-7 -7l3 3M7 -7l-3 3M-7 7l3 -3M7 7l-3 -3" stroke="#e0694f" stroke-width="5"/></g></svg>`;

  /* ---------- les poissons ---------- */
  const ESP = {};
  function espece(id) {
    if (ESP[id]) return ESP[id];
    if (id === "coffre") return (ESP[id] = { id, r: "k", l: 66, asp: 100 / 120, svg: typeof PECSVG === "string" ? PECSVG : "<svg viewBox='0 0 120 100'></svg>" });
    const f = PEF.find((x) => x.id === id && !x.wd && !x.x);
    if (!f) return null;
    const neuf = PELACD.a(id);
    return (ESP[id] = { id, r: f.r, f, l: neuf ? PELACD.l(id) : 150, asp: neuf ? 100 / 154 : 64 / 84, svg: neuf ? PELACD.svg(id) : fishSVG(f) });
  }
  let S = {},
    ordre = [];
  /* les dessins se préparent au besoin ; on ne garde que les derniers vus */
  function prep(e) {
    if (S[e.id]) return S[e.id];
    ordre.push(e.id);
    if (ordre.length > 14) {
      const v = ordre.findIndex((id) => id !== e.id && !F.some((f) => f.e.id === id) && !(C && C.e.id === id) && !(sortie && sortie.e.id === id));
      v >= 0 && delete S[ordre.splice(v, 1)[0]];
    }
    const o = (S[e.id] = {}), l = e.l * E.u;
    o.f = image(e.svg.replace(/ xmlns="[^"]*"/, "").replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(e.l * 3)}" height="${Math.round(e.l * e.asp * 3)}" `), l, l * e.asp);
    return o;
  }
  /* la même ombre pour tous : on ne sait pas ce qui se cache */
  const OMBRE = `<svg xmlns="http://www.w3.org/2000/svg" width="168" height="112" viewBox="0 0 84 56"><path d="M26 28C18 24 13 15 6 13C10 22 10 34 6 43C13 41 18 32 26 28Z" fill="#06142e"/><path d="M20 28C30 12 58 9 74 24Q78 28 74 32C58 47 30 44 20 28Z" fill="#06142e"/><path d="M38 16Q47 5 58 15ZM44 40Q48 49 56 40Z" fill="#06142e"/></svg>`;
  let F = [];
  const ech = (y) => mix(0.7, 1.16, (y - yw) / (E.H - yw));
  const haut0 = () => yw + 118 * E.u, bas0 = () => E.H - 96 * E.u;
  /* un nouveau poisson : mêmes chances que les autres mondes (peRoll, 2 % de coffre), sans doublon dans le lac */
  function tirer(r) {
    if (!r && Math.random() < 0.02 && !F.some((f) => f.e.r === "k")) return espece("coffre");
    const p = r ? { r } : peRoll(),
      L = PEF.filter((f) => !f.wd && !f.x && !f.nw && f.r === p.r),
      M = L.filter((f) => !F.some((x) => x.e.id === f.id));
    return espece(un(M.length ? M : L).id);
  }
  /* ceux du lac restent les mêmes d'une visite à l'autre : sortir et revenir ne les rejoue pas */
  const garder = () => st.set("pe:la", F.concat(C ? [C.f] : []).map((f) => f.e.id));
  const NB = 8;
  const creer = (e, x, y) => (prep(e), { e, x: x ?? alea(0, E.W), y: y ?? alea(haut0(), bas0()), y1: 0, d: Math.random() < 0.5 ? -1 : 1, s: 1, v: alea(13, 24), ph: alea(0, 6), peur: 0, vu: 0, ec: 0, saut: null, ty: 0, tt: 0 });

  /* ---------- petits effets ---------- */
  let ronds = [], P = [], lucioles = [], etoile = null, prochain = 3;
  const rond = (x, y, r = 26, a = 0.7, d = 1.3) => ronds.length < 40 && ronds.push({ x, y, r: r * E.u, a, d, t: 0 });
  const jet = (n, x, y, o = {}) => { for (let i = 0; i < n && P.length < 180; i++) { const an = o.an == null ? alea(0, PI2) : o.an + alea(-1, 1) * (o.ou || 0.6), v = alea(0.4, 1) * (o.v || 60) * E.u; P.push({ x: x + alea(-1, 1) * (o.dx || 3) * E.u, y: y + alea(-1, 1) * 3, vx: Math.cos(an) * v, vy: Math.sin(an) * v, g: (o.g || 0) * E.u, r: alea(0.5, 1) * (o.r || 4) * E.u, c: Array.isArray(o.c) ? un(o.c) : o.c || "#dff1ff", t: 0, d: alea(0.7, 1) * (o.d || 0.8), f: o.f }); } };
  const eclabousse = (x, y, s = 1) => { rond(x, y, 34 * s, 0.8); rond(x, y, 20 * s, 0.6, 0.9); jet(Math.round(9 * s), x, y, { an: -Math.PI / 2, ou: 0.75, v: 150 * s, g: 330, r: 4, d: 0.75, c: ["#e8f5ff", "#b9dcf2"], dx: 9 }); };
  function etoile4(x, px, py, r, rot) { x.save(); x.translate(px, py); x.rotate(rot); x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.36 : r, b = (i * Math.PI) / 4; x.lineTo(Math.cos(b) * q, Math.sin(b) * q); } x.fill(); x.restore(); }

  /* ---------- l'état du jeu ---------- */
  const DEFI = { /* t : secondes de doigt tenu · pause : entre deux tirages · alerte : le flotteur frémit · tire : « Relâche » · grace : retard permis · elan : reprise après un bon relâché · luc : lucioles · deux : chances d'un second coup */
    c: { t: 7, pause: [1.7, 2.5], alerte: 0.95, tire: [1.1, 1.5], grace: 0.85, elan: 0.1, luc: 5, deux: 0 },
    u: { t: 8.5, pause: [1.5, 2.2], alerte: 0.85, tire: [1.1, 1.7], grace: 0.75, elan: 0.085, luc: 4, deux: 0.1 },
    r: { t: 11, pause: [1.2, 1.9], alerte: 0.68, tire: [1.1, 1.9], grace: 0.6, elan: 0.07, luc: 3, deux: 0.28 },
    e: { t: 14, pause: [0.9, 1.7], alerte: 0.52, tire: [1, 2], grace: 0.5, elan: 0.055, luc: 3, deux: 0.42 },
    l: { t: 24, pause: [0.9, 1.7], alerte: 0.52, tire: [1, 2], grace: 0.5, elan: 0.04, luc: 0, deux: 0.42 },
    k: { t: 17, pause: [0.8, 1.5], alerte: 0.52, tire: [1, 1.7], grace: 0.5, elan: 0.05, luc: 0, deux: 0.32 },
  };
  let etat = "chasse", L = null, C = null, sortie = null, pen = 0, penv = 0, envol = [], tenu = false, tenuT = -9, pret = 0;
  /* gestes déjà appris (pe:lah, suit le compte) : les phrases ne se répètent pas */
  const RIEN = { lance: 0, tenir: 0, lache: 0, luc: 0, clair: 0, perdu: 0 },
    appris = { ...RIEN },
    retenir = () => st.set("pe:lah", Object.fromEntries(Object.entries(appris).map(([k, v]) => [k, Math.min(9, v)])));
  /* l'éclaircie : le lac devient transparent un bref instant */
  let clair = 0, clairT = 6, clairA = -1;
  const DUREE = 3.6, eclaircie = () => { clairA = 0; lcMu.clair(DUREE); fx("clair"); };
  let motT = 0,
    motN = "",
    ecrit = "";
  /* pendant le tutoriel, c'est le guide qui parle */
  const guide = () => {
    const e = window.GUIDE && GUIDE.occupe() && GUIDE.etat();
    return !!e && e.id === "peche-lac" && !e.fin;
  };
  const ouverte = () => {
    const e = document.getElementById("peov");
    return !e || !e.hidden;
  };
  const dis = (t, d = 0, n = "") => {
    motN = n;
    if (t) M.textContent = ecrit = T(t);
    M.classList.toggle("vide", !t);
    motT = d ? E.t + d : 0;
  };
  /* un petit mot à part, près des lucioles, qui monte et s'efface : jamais dans la bulle de la consigne */
  let sfT = 0;
  const souffle = (t) => {
    if (guide()) return;
    const u = E.u, x = C ? C.lx || C.x : E.W / 2, y = C ? C.ly || C.y : E.H / 2;
    SF.textContent = T(t);
    SF.hidden = false;
    const l = SF.offsetWidth / 2 + 10;
    SF.style.left = `${borne(x, l, E.W - l)}px`;
    SF.style.top = `${borne(y - 58 * u, yw + 74 * u, E.H - 230 * u)}px`;
    SF.classList.remove("va");
    void SF.offsetWidth;
    SF.classList.add("va");
    clearTimeout(sfT);
    sfT = setTimeout(() => (SF.hidden = true), 2100);
  };
  const bar = () => ({ x: E.W * 0.36, y: yw + 40 * E.u + Math.sin(E.t * 1.1) * 2 * E.u });

  function mesure() {
    E.W = Math.max(280, sc.clientWidth);
    E.H = Math.max(320, sc.clientHeight);
    E.u = Math.min(E.W / 384, E.H / 690, 1.5);
    E.d = Math.min(plaf, window.devicePixelRatio || 1);
    E.calme = document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    cv.width = Math.round(E.W * E.d);
    cv.height = Math.round(E.H * E.d);
    yw = Math.round(E.H * 0.33);
  }
  /* peint le décor ; garde = l'écran a changé de taille : tout le monde garde sa place */
  async function charge(garde) {
    const moi = ++pret, w0 = E.W, h0 = E.H, y0 = yw; mesure();
    const u = E.u; S = {}; ordre = [];
    D = {}; D.ciel = peindreCiel(); D.fond = peindreFond(); D.eau = peindreEau();
    { const o = calque(E.W, E.H - yw, 1); o.x.drawImage(D.fond.c, 0, 0, o.l, o.h); o.x.globalCompositeOperation = "destination-in"; o.x.fillStyle = grad(o.x, 0, o.h, [[0, "rgba(0,0,0,0)"], [0.3, "rgba(0,0,0,.95)"], [1, "#000"]]); o.x.fillRect(0, 0, o.l, o.h); D.fondClair = o; }
    const om = image(OMBRE, 84 * u, 56 * u); om.p.then(() => (D.ombre = film(flou(om, 3.2))));
    D.reflet = flou({ l: E.W, h: yw, c: D.ciel.c }, 5);
    D.barque = image(BARQUE(), 220 * u, 150 * u); D.doigt = image(DOIGT, 44 * u, 54 * u);
    D.chaud = halo(200, [[0, "rgba(255,226,140,.85)"], [0.25, "rgba(255,206,110,.34)"], [0.6, "rgba(255,190,90,.1)"], [1, "rgba(255,190,90,0)"]]);
    D.luc = halo(32, [[0, "rgba(255,255,220,1)"], [0.16, "rgba(240,255,140,.95)"], [0.4, "rgba(200,240,90,.32)"], [1, "rgba(190,240,90,0)"]]);
    const b = calque(E.W * 0.9, 60 * u, 0.5); for (let i = 0; i < 9; i++) { const h = halo(60 * u, [[0, "rgba(205,222,240,.5)"], [1, "rgba(205,222,240,0)"]]); b.x.drawImage(h.c, (0.04 + i * 0.1) * b.l - 10 * u, 12 * u, 150 * u, (26 + (i % 3) * 8) * u); } D.brume = b;
    const RG = graine(12); D.herbes = Array.from({ length: 15 }, () => ({ o: herbe(alea2(RG, 42, 82), un2(RG, ["#1f6f62", "#23756d"]), un2(RG, ["#3f9f78", "#57ad74", "#3a947f"])), x: RG() * E.W, y: mix(yw + 90 * u, E.H + 6 * u, RG()), p: RG() * 6 })).sort((a, b) => a.y - b.y);
    D.ros = []; for (let i = 0; i < 2; i++) D.ros.push({ o: roseaux(graine(40 + i), 11, 180 - i * 20), x: i ? E.W - 12 * u : 8 * u, y: E.H + 34 * u, p: i * 2 });
    D.nen = [[0.24, 30, 78, 1], [0.06, 74, 54, 0], [0.86, 26, 70, 0], [0.98, 92, 58, 1]].map(([x, y, l, f], i) => ({ o: nenuphar(l, f), x: E.W * x, y: E.H - y * u, p: i }));
    if (garde) {
      const kx = E.W / w0, my = (y) => mix(haut0(), bas0(), borne((y - y0) / (h0 - y0), 0, 1));
      F.forEach((f) => { f.x *= kx; f.y = my(f.y); f.saut = null; prep(f.e); });
      if (C) { C.x *= kx; C.x0 *= kx; C.y0 = my(C.y0); C.y = my(C.y); prep(C.e); }
      if (etat === "vol" || etat === "attend") { etat = "chasse"; L && (L.f.elu = 0); L = null; }
      if (sortie) { sortie.x *= kx; prep(sortie.e); }
    } else {
      C = L = sortie = null; etat = "chasse"; tenu = false; ronds = []; P = []; envol = []; clairA = -1; clair = 0; clairT = 6; F = [];
      const g = st.get("pe:la", null), l = (Array.isArray(g) ? g : []).slice(0, NB).map(espece).filter(Boolean);
      /* tout premier lancer : des poissons faciles d'abord, aucun épique */
      if (!l.length) ["c", "u", "c", "c", "r", "c", "u", "c"].forEach((r) => F.push(creer(tirer(r))));
      else for (let i = 0; i < NB; i++) F.push(creer(l[i] || tirer()));
      F.forEach((f, i) => { f.x = E.W * (0.1 + ((i * 0.37) % 0.82)); f.y = mix(haut0(), bas0(), (i * 0.29) % 1); });
      garder();
    }
    lucioles = Array.from({ length: 15 }, (_, i) => ({ x: alea(0, E.W), y: i < 9 ? alea(E.H * 0.72, E.H * 0.95) : alea(yw - 20 * u, yw + 60 * u), p: alea(0, 9), v: alea(0.5, 1.1), s: i < 9 ? 1 : 0.6 }));
    await Promise.all([D.barque.p, D.doigt.p, om.p, 0]);
    if (moi !== pret || !cv) return false;
    if (etat === "chasse" && !garde) dis("Touche l’eau pour lancer ta ligne.", appris.lance ? 3 : 0);
    return true;
  }

  /* ---------- le doigt ---------- */
  const lieu = (e) => {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) * E.W) / r.width, ((e.clientY - r.top) * E.H) / r.height];
  };

  function touche(x, y) {
    if (y < yw + 62 * E.u) return void (rond(x, Math.max(y, yw + 40 * E.u), 12, 0.4, 0.8), dis("Touche l’eau, plus bas.", 1.8));
    lance(x, y);
  }
  const bout = () => { /* le bout de la canne, qui plie avec l'effort */
    const b = bar(), u = E.u, k = (C ? C.plie : 0), c = Math.cos(pen), s = Math.sin(pen), X = (104 - 6 * k) * u, Y = (-96 + 40 * k) * u;
    return [b.x + X * c - Y * s, b.y + X * s + Y * c];
  };
  let force = null;
  function lance(x, y) {
    const u = E.u; x = borne(x, 30 * u, E.W - 30 * u); y = borne(y, haut0(), bas0());
    /* pendant l'éclaircie, on peut viser ; sinon, vient celui qui passait par là */
    let f = F.filter((f) => !f.saut).map((f) => [f, Math.hypot(f.x - x, f.y - y)]).sort((a, b) => a[1] - b[1])[0];
    f = f ? f[0] : F[0]; f.saut = null;
    if (force) { F.splice(F.indexOf(f), 1); f = creer(tirer(force)); F.push(f); force = null; }
    if (clair < 0.15) { f.x = x + (Math.random() < 0.5 ? -1 : 1) * alea(110, 170) * u; f.y = y; f.s = f.d = Math.sign(x - f.x) || 1; }
    f.elu = 1; const [x0, y0] = bout();
    L = { f, x0, y0, x, y, t: 0, a: 0, att: alea(0.9, 1.9) };
    etat = "vol"; appris.lance = 1; fx("lance", x); dis("");
    penv += 0.5;
  }
  function mord() {
    const f = L.f, d = DEFI[f.e.r], u = E.u; F.splice(F.indexOf(f), 1);
    C = { f, e: f.e, d, x: f.x, y: f.y, x0: f.x, y0: f.y, p: 0, pv: 0, ox: 0, oy: 0, vx: 0, vy: 0, mode: "cede", mt: alea(...d.pause) + 0.3, bonus: 0, luc: d.luc, peine: 0, or: 0, sens: f.s, ph: f.ph, rot: 0, plie: 0.3, serie: 0, t: 0, saut: null, gx: f.x, gy: f.y, rate: 0 };
    L = null; etat = "lutte"; tenu = false; f.elu = 0;
    eclabousse(f.x, f.y, 0.8); vibre(30); fx("mord", f.x); dis(""); garder(); if (!d.luc) souffle("Quelle force !");
  }
  function appuie(b, x, y) {
    if (!C) return;
    if (b) {
      tenu = true; tenuT = E.t; C.gx = x; C.gy = y; rond(x, y, 18, 0.5, 0.6);
      if (C.bonus && C.mode === "cede") { /* il s'est fatigué : il remonte d'un bon coup */
        C.bonus = 0; C.p = Math.min(1, C.p + C.d.elan); C.or = 1; C.serie++;
        fx("remonte", C.x, C.serie); vibre(14);
        jet(10, C.x, C.y, { f: "e", c: ["#fff0b0", "#ffd86b"], r: 7, v: 120, d: 0.7 });
        if (C.serie % 5 === 0 && C.luc && C.luc < C.d.luc) { C.luc++; fx("revient", C.x); souffle("Une luciole revient"); }
      }
    } else tenu = false;
  }
  function perdu() {
    const f = C.f; f.x = borne(C.x, 40 * E.u, E.W - 40 * E.u); f.y = borne(C.y, haut0(), bas0()); f.peur = 1.3; f.s = C.sens; f.d = f.x < E.W / 2 ? 1 : -1; F.push(f);
    SF.hidden = true; fx("perdu", C.x); vibre(40); eclabousse(C.x, C.y, 0.8);
    C = null; etat = "chasse"; tenu = false; garder(); retenir(); dis(appris.perdu++ ? "Il a replongé. Relance ta ligne !" : "Sans luciole, il s’échappe !", 3.2);
  }

  /* ---------- ce qui bouge ---------- */
  function lutte(dt) {
    const c = C, d = c.d, u = E.u, b = bar(), tire = c.mode === "tire", tient = tenu; c.t += dt;
    if (c.mode === "cede") { /* vert : rien ne presse, le poisson ne tire que si on le remonte */
      if (tient) { c.p = Math.min(1, c.p + (dt / d.t) * (c.or > 0.1 ? 1.5 : 1)); c.mt -= dt; if (c.p > 0.14) appris.tenir = 1; }
      if (c.mt <= 0 && c.p < 0.93 && appris.tenir) { c.mode = "alerte"; c.mt = c.long = d.alerte * (appris.lache < 2 ? 1.35 : 1); fx("fremit", c.x); }
    } else if (c.mode === "alerte") { /* le flotteur frémit : il va tirer */
      c.mt -= dt; if (tient) c.p = Math.min(0.97, c.p + (dt / d.t) * 0.6);
      if (c.mt <= 0) {
        c.mode = "tire"; c.mt = alea(...d.tire); c.peine = 0; c.cote = c.x > E.W * 0.55 ? -1 : c.x < E.W * 0.4 ? 1 : un([-1, 1]); fx("tire", c.x); vibre(18);
        if (!E.calme && c.e.r !== "k" && Math.random() < (c.e.r === "l" ? 0.55 : 0.4)) { c.saut = { t: 0, d: 0.95, h: (62 + 26 * Math.random()) * u }; c.mt = Math.max(c.mt, 0.95); eclabousse(c.x, c.y, 1); fx("saute", c.x); }
      }
    } else if (tire) { /* rouge : on lâche */
      if (tient) {
        c.lib = 0; c.peine += dt;
        if (!appris.lache) c.peine = Math.min(c.peine, 0.2); /* la toute première fois, il attend qu'on lâche */
        else c.p = Math.max(0, c.p - dt * 0.06);
        if (c.peine > d.grace) {
          c.peine = -0.45; c.p = Math.max(0, c.p - 0.085); c.serie = 0; vibre(20);
          if (c.luc) { c.luc--; envol.push({ x: c.lx || c.x, y: c.ly || c.y, vx: alea(-50, 50) * u, t: 0 }); if (!c.luc) return perdu(); fx("part", c.x); if (c.luc === 1) souffle("Plus qu’une luciole"); else if (!appris.luc++) souffle("Une luciole s’envole"); }
        }
      } else { c.lib = (c.lib || 0) + dt; c.mt -= dt * 1.25; if (c.lib > 0.2) appris.lache = Math.max(1, appris.lache); }
      if (tient && appris.lache) c.mt -= dt * 0.6;
      if (c.mt <= 0 && !c.saut) {
        if (!c.bis && Math.random() < d.deux) { c.bis = 1; c.mt = alea(...d.tire) * 0.7; c.cote *= -1; fx("tire", c.x); if (!E.calme && c.e.r !== "k") { c.saut = { t: 0, d: 0.95, h: 58 * u }; c.mt = Math.max(c.mt, 0.95); eclabousse(c.x, c.y, 0.9); } } /* il repart de l'autre côté */
        else { c.bis = 0; c.mode = "cede"; c.mt = alea(...d.pause); if (!tient) { appris.lache++; c.bonus = 1; fx("calme", c.x); } }
      }
    }
    if (!C) return;
    c.or = vers(c.or, 0, 2.2, dt); c.pv = vers(c.pv, c.p, 5, dt); c.ph += dt * (tire ? 17 : 7 + 9 * c.or + (tient ? 3 : 0));
    /* sa route : vers la barque en zigzag, au large quand il tire */
    const bx = b.x + 92 * u, by = b.y + 44 * u, q = doux(c.pv) * 0.45 + c.pv * 0.55;
    const ox = tire ? c.cote * 74 * u : Math.sin(c.t * 1.05) * 40 * u * (1 - q * 0.8), oy = tire ? 34 * u : c.mode === "alerte" ? 8 * u : 0, bas = mix(E.H - 84 * u, E.H - 196 * u, doux(c.t / 1.1));
    c.ox = vers(c.ox, ox, tire ? 3.2 : 2, dt); c.oy = vers(c.oy, oy, 2.6, dt);
    const nx = borne(mix(c.x0, bx, q) + c.ox, 40 * u, E.W - 40 * u), ny = borne(mix(c.y0, by, q) + c.oy, by - 4 * u, bas);
    c.vx = (nx - c.x) / dt; c.x = nx; c.y = ny;
    const vise = tire ? c.cote : Math.abs(c.vx) > 14 * u ? Math.sign(c.vx) : Math.sign(c.sens) || 1; c.sens = vers(c.sens, vise, 8, dt);
    c.rot = vers(c.rot, tire ? 0.24 * c.cote : c.mode === "cede" && tient ? -0.22 * Math.sign(c.sens) : 0, 6, dt);
    c.plie = vers(c.plie, tient ? (tire ? 0.95 : 0.66) : tire ? 0.42 : 0.18, 4, dt);
    if (c.saut) { c.saut.t += dt / c.saut.d; if (c.saut.t >= 1) { eclabousse(c.x, c.y, 1.1); fx("retombe", c.x); c.saut = null; } }
    else if (tire && Math.random() < dt * 9) rond(c.x - c.sens * 20 * u, c.y - 6 * u, 20, 0.5, 0.9);
    else if (Math.random() < dt * 2.4) rond(c.x, c.y, 16, 0.35, 1.1);
    if (c.p >= 1 && c.pv > 0.96 && c.mode !== "tire" && !c.saut) {
      sortie = { e: c.e, x: c.x, y: c.y, t: 0, ph: c.ph, s: Math.sign(b.x - c.x) || -1 }; C = null; etat = "sort"; tenu = false; appris.lache = Math.max(1, appris.lache); dis(""); eclabousse(sortie.x, sortie.y, 1.5); fx("pris", sortie.x, c.e.r === "l"); vibre([20, 30, 20]);
    }
  }
  function maj(dt) {
    const { W, H, u } = E;
    if (motT && E.t > motT) dis(motN);
    /* une phrase du jeu (panier, monde fermé…) passe par la même bulle, un moment */
    else if (M.textContent !== ecrit) { ecrit = M.textContent; M.classList.toggle("vide", !ecrit); motN = ""; motT = E.t + 3; }
    /* la barque roule doucement ; elle penche avec l'effort */
    const cible = Math.sin(E.t * 0.8) * 0.018 + (C ? C.plie * 0.05 : 0); penv += ((cible - pen) * 22 - penv * 3.4) * dt; pen += penv * dt;
    for (const f of F) {
      const s = ech(f.y);
      f.peur = Math.max(0, f.peur - dt); f.ph += dt * (4.4 + f.v * 0.08 + (f.peur ? 9 : 0)); f.s = vers(f.s, f.d, 3.6, dt);
      if (f.saut) { const j = f.saut; j.t += dt / j.d; f.x += j.vx * dt; if (j.t >= 1) { eclabousse(f.x, f.y, 0.7 * s); fx("retombe", f.x, 0.3); f.saut = null; } continue; }
      let vit = f.v * s * u * (f.peur ? 6 : clair > 0.2 ? 0.45 : 1), dy = 0;
      if (L && L.f === f) {
        if (etat === "vol") vit *= 0.15;
        else {
          const dx = L.x - f.x, prix = (f.e.l * 0.3 + 4) * u; f.d = Math.sign(dx) || 1; dy = (L.y - f.y) * 2.4;
          vit = Math.abs(dx) > prix ? Math.max(70 * u, Math.abs(dx) * 1.1) : 0; /* il s'approche, regarde, puis mord */
          if (Math.random() < dt * 5) rond(f.x, f.y, 13, 0.55, 1);
          if (!vit && L.a > L.att) { mord(); break; }
        }
      }
      f.tt -= dt; if (f.tt < 0) { f.tt = alea(3, 8); f.ty = alea(-7, 7) * u; if (Math.random() < 0.3 && clair < 0.1) f.d *= -1; }
      f.x += f.d * vit * dt; f.y = borne(f.y + (f.ty + dy) * dt, haut0(), bas0());
      if (f.x < -46 * u) { f.d = 1; f.x = -46 * u; } if (f.x > W + 46 * u) { f.d = -1; f.x = W + 46 * u; }
      if (clair > 0.4 && (f.e.r === "e" || f.e.r === "l") && Math.random() < dt * 9) P.length < 150 && jet(1, f.x, f.y, { f: "e", c: f.e.r === "l" ? ["#8ff0e4", "#c9b0ff", "#ffe08a"] : ["#d9a6ff", "#b98af0"], r: 5.5, v: 14, d: 1.3, dx: 18 });
      if (Math.random() < dt * 0.05) rond(f.x, f.y, 12, 0.4, 1.4); /* un rond à la surface : il y a quelqu'un */
      if (clair > 0.4 && f.e.r === "k" && Math.random() < dt * 7) jet(1, f.x, f.y, { f: "e", c: "#ffd86b", r: 5, v: 10, d: 1.1, dx: 16 });
    }
    /* l'éclaircie : assez rare pour qu'on l'attende, assez courte pour qu'il faille regarder */
    if (clairA >= 0) { clairA += dt; if (clairA > DUREE) { clairA = -1; clairT = alea(8, 13); } }
    else if (etat === "chasse" && appris.lance && !ouverte() && !guide() && (clairT -= dt) < 0) { eclaircie(); if (appris.clair++ < 2) dis("Le lac s’éclaire ! Choisis ton poisson.", 3); }
    clair = vers(clair, clairA >= 0 && clairA < DUREE - 0.8 && etat !== "lutte" ? 1 : 0, 2.8, dt);
    /* la vie du lac : un poisson saute, une étoile file */
    prochain -= dt;
    if (prochain < 0) {
      prochain = alea(7, 13); const f = un(F.filter((f) => !f.saut && clair < 0.1 && !f.elu && f.e.r !== "l" && f.e.r !== "k" && f.x > 60 * u && f.x < W - 60 * u && f.y < H - 150 * u));
      if (f && !E.calme) { f.saut = { t: 0, d: alea(0.8, 1), h: alea(46, 74) * u, vx: f.d * alea(70, 100) * u }; f.s = f.d; eclabousse(f.x, f.y, 0.6 * ech(f.y)); fx("saute", f.x, 0.35); }
      if (!etoile && Math.random() < 0.3) etoile = { x: alea(0.1, 0.55) * W, y: alea(0.12, 0.3) * yw, t: 0 };
    }
    if (etoile && (etoile.t += dt) > 0.9) etoile = null;
    if (etat === "vol") { L.t += dt / 0.6; if (L.t >= 1) { etat = "attend"; L.a = 0; eclabousse(L.x, L.y, 0.45); fx("flotteur", L.x); } }
    else if (etat === "attend") { L.a += dt; if (Math.random() < dt * 2) rond(L.x, L.y, 14, 0.5, 0.9); }
    else if (etat === "lutte") lutte(dt);
    else if (etat === "sort") { sortie.t += dt / 0.95; sortie.ph += dt * 14; if (sortie.t >= 1) { const e = sortie.e; sortie = null; etat = "chasse"; prise(e); } }
    for (const l of [ronds, envol]) for (let i = l.length; i--;) { l[i].t += dt; if (l[i].t > (l[i].d || 2.2)) l.splice(i, 1); }
    for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.t > p.d) { P.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  }

  /* ---------- l'image ---------- */
  function eau() {
    const { W, H, u, t } = E, h = H - yw;
    cx.drawImage(D.eau.c, 0, yw, W, h);
    /* le ciel et la rive se reflètent, par bandes qui ondulent */
    const n = 64, hr = yw * 0.82; cx.save();
    for (let i = 0; i < n; i++) {
      const a = i / n, sy = D.reflet.c.height * (1 - (i + 1) / n), dx = (Math.sin(t * 1.5 + i * 0.42) * (0.6 + a * 5) + Math.sin(t * 2.3 + i * 1.3) * a * 3) * u;
      cx.globalAlpha = 0.62 * (1 - a) ** 1.3; cx.drawImage(D.reflet.c, 0, sy, D.reflet.c.width, D.reflet.c.height / n, dx - 6 * u, yw + hr * a, W + 12 * u, hr / n + 0.6);
    }
    cx.restore();
    /* chemin de lune */
    cx.fillStyle = "#fff3cd"; const [mx] = D.lune;
    for (let i = 0; i < 26; i++) { const a = i / 26, y = yw + 5 * u + a * a * h * 0.72, l = (9 + 30 * a) * u * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1)); if (l < 3) continue; cx.globalAlpha = 0.6 * (1 - a) * (0.55 + 0.45 * Math.sin(t * 2 + i * 1.7)); cx.beginPath(); cx.ellipse(mx + Math.sin(i * 2.7 + t * 0.4) * (4 + 20 * a) * u, y, l, (1 + 1.5 * a) * u, 0, 0, PI2); cx.fill(); }
    const [kx] = D.cab; cx.fillStyle = "#ffd277"; for (let i = 0; i < 7; i++) { cx.globalAlpha = 0.5 * (1 - i / 7); cx.beginPath(); cx.ellipse(kx + Math.sin(t * 1.8 + i) * 3 * u, yw + (6 + i * 7) * u, (9 - i * 0.7) * u, 1.3 * u, 0, 0, PI2); cx.fill(); }
    /* petites rides */
    cx.strokeStyle = "#a9c8ea"; cx.lineCap = "round"; const R = graine(3);
    for (let i = 0; i < 34; i++) { const a = R(), y = yw + 20 * u + a * h * 0.94, x = ((R() * (W + 80) + t * (3 + 5 * a) * u) % (W + 80)) - 40, l = (10 + 24 * R()) * mix(0.5, 1.3, a) * u; cx.globalAlpha = 0.16 * (0.5 + 0.5 * Math.sin(t * 0.9 + i * 2)); cx.lineWidth = (1 + a) * u; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + l / 2, y - 3 * u * mix(0.5, 1, a), x + l, y); cx.stroke(); }
    cx.globalAlpha = 1;
  }
  /* pendant l'éclaircie : les vrais poissons, partout */
  const vrais = (x) => { for (const f of F) if (!f.saut) { const s = ech(f.y) * 1.06, k = f.e.r === "k"; nage(x, prep(f.e).f, f.x, f.y, { s, sens: k ? 1 : f.s, ph: f.ph, amp: k ? 0 : 1, a: clair }); } };
  function lacClair() {
    const { W, H, u, t } = E; if (clair < 0.02) return;
    const [mx, my] = D.lune; cx.save(); cx.globalCompositeOperation = "lighter"; pose(cx, D.chaud, mx, my, (0.55 + 0.25 * clair) * u, 0.5 * clair); cx.restore();
    cx.globalAlpha = 0.86 * clair; cx.drawImage(D.fondClair.c, 0, yw, W, H - yw); cx.globalAlpha = 1;
    for (const q of D.herbes) { const s = ech(q.y); cx.save(); cx.globalAlpha = clair; cx.translate(q.x, q.y); cx.transform(1, 0, Math.sin(t * 0.9 + q.p) * 0.13, 1, 0, 0); cx.scale(s, s); cx.drawImage(q.o.c, -q.o.l / 2, -q.o.h, q.o.l, q.o.h); cx.restore(); }
    vrais(cx);
    /* reflets de lumière qui dansent */
    cx.strokeStyle = "#f4ffe0"; cx.lineCap = "round"; const R = graine(19);
    for (let i = 0; i < 26; i++) { const y = mix(yw + 60 * u, H, R()), x = R() * W, s = ech(y), l = (16 + 26 * R()) * s * u; cx.globalAlpha = 0.3 * clair * Math.max(0, Math.sin(t * 2.6 + i * 1.9)); cx.lineWidth = 2 * s * u; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + l * 0.5, y - 7 * s * u, x + l, y + 2 * u); cx.stroke(); }
    cx.globalAlpha = 1;
  }
  function poissonVif(e, x, y, o, eauY) { /* eauY : le poisson est coupé à la surface */
    const i = prep(e).f; cx.save();
    if (eauY != null) { cx.beginPath(); cx.rect(0, 0, E.W, eauY + 3 * E.u); cx.clip(); }
    nage(cx, i, x, y, o); cx.restore();
  }
  function ligne(x, y) {
    const u = E.u, [tx, ty] = bout(), tendu = C ? borne(C.plie, 0, 1) : 0, sag = mix(34, 1, tendu) * u, danger = C && tenu && C.mode === "tire";
    const qx = (tx + x) / 2, qy = Math.max(ty, mix(ty, y, 0.55)) + sag;
    cx.lineCap = "round"; cx.strokeStyle = danger ? "#f5b08a" : C && C.mode === "tire" ? "#f5b08a" : C && C.or > 0.3 ? "#ffe08a" : "#f4f8ff"; cx.lineWidth = (danger || (C && C.or > 0.3) ? 2.4 : 1.5) * u; cx.globalAlpha = 0.92; cx.beginPath(); cx.moveTo(tx, ty); cx.quadraticCurveTo(qx, qy, x, y); cx.stroke(); cx.globalAlpha = 1;
    if (C && C.luc) {
      const Lg = Math.hypot(x - tx, y - ty), pas = Math.min(20 * u, (Lg * 0.6) / C.luc), d0 = Math.min(Lg * 0.32, 44 * u);
      cx.save(); cx.globalCompositeOperation = "lighter";
      for (let i = 0; i < C.luc; i++) { const q = borne(1 - (d0 + i * pas) / Math.max(1, Lg), 0.05, 0.97), a = (1 - q) ** 2, b = 2 * q * (1 - q), c = q * q, px = a * tx + b * qx + c * x, py = a * ty + b * qy + c * y, tr = danger ? Math.sin(E.t * 12 + i) * 1.4 * u : 0; pose(cx, D.luc, px + tr, py - 2 * u, 0.46 * u * (1 + 0.12 * Math.sin(E.t * 4 + i * 2)), 1); if (i === C.luc - 1) { C.lx = px; C.ly = py; } }
      cx.restore();
    }
  }
  function barque() {
    const b = bar(), u = E.u, [tx, ty] = bout();
    /* reflet, puis la canne derrière Zeni, puis la barque */
    cx.save(); cx.translate(b.x, b.y + 8 * u); cx.scale(1, -0.62); cx.rotate(-pen); pose(cx, D.barque, 0, -13 * u, 1, 0.24); cx.restore();
    cx.save(); cx.translate(b.x, b.y); cx.rotate(pen); pose(cx, D.barque, 0, -58 * u); cx.restore();
    const c = Math.cos(pen), s = Math.sin(pen), hx = b.x + (-4 * c + 48 * s) * u, hy = b.y + (-4 * s - 48 * c) * u, k = C ? C.plie : 0;
    cx.lineCap = "round"; const qx = mix(hx, tx, 0.62) - 10 * u * k, qy = mix(hy, ty, 0.62) - (8 + 26 * k) * u;
    for (const [w, col] of [[4.6, "#5d3630"], [2.6, "#d99f68"]]) { cx.strokeStyle = col; cx.lineWidth = w * u; cx.beginPath(); cx.moveTo(hx - 14 * u, hy + 9 * u); cx.lineTo(hx, hy); cx.quadraticCurveTo(qx, qy, tx, ty); cx.stroke(); }
    cx.fillStyle = "#fff"; cx.strokeStyle = "#cfd3e2"; cx.lineWidth = 1.2 * u; cx.beginPath(); cx.arc(hx, hy + 1 * u, 6.4 * u, 0, PI2); cx.fill(); cx.stroke();
    /* l'eau le long de la coque */
    cx.strokeStyle = "#cfe4f7"; for (let i = 0; i < 3; i++) { cx.globalAlpha = 0.42 - i * 0.12; cx.lineWidth = 1.6 * u; cx.beginPath(); cx.ellipse(b.x, b.y + (20 + i * 2) * u, (74 + i * 15 + Math.sin(E.t * 1.4 + i) * 3) * u, (5 + i * 3.4) * u, 0, 0.12, Math.PI - 0.12); cx.stroke(); } cx.globalAlpha = 1;
  }
  function signes() { /* ce que fait le poisson, dit par des formes */
    const c = C, u = E.u, t = E.t; if (!c) return; const y = c.y - (c.saut ? 4 * c.saut.h * c.saut.t * (1 - c.saut.t) : 0), R = (c.e.l * 0.5 + 16) * u * ech(c.y);
    if (c.mode === "tire") { cx.lineCap = "round"; const f = tenu ? "#f5b08a" : "#d6ecff"; for (let i = 0; i < 3; i++) { const q = (t * 1.3 + i / 3) % 1; cx.strokeStyle = f; cx.globalAlpha = (1 - q) * 0.6; cx.lineWidth = 3 * u; const px = c.x + c.cote * (R * 0.7 + q * 34 * u), z = (8 + 7 * q) * u; cx.beginPath(); cx.moveTo(px - c.cote * z * 0.7, y - z); cx.quadraticCurveTo(px + c.cote * z * 0.5, y, px - c.cote * z * 0.7, y + z); cx.stroke(); } cx.globalAlpha = 1; }
  }
  const main = (x, y, a, ap) => { if (ap > 0) { cx.globalAlpha = a * 0.6 * (1 - ap); cx.strokeStyle = "#fff"; cx.lineWidth = 3 * E.u; cx.beginPath(); cx.arc(x, y, (10 + 26 * ap) * E.u, 0, PI2); cx.stroke(); cx.globalAlpha = 1; } pose(cx, D.doigt, x + 2 * E.u, y + 24 * E.u, 1, a); };
  function dessine() {
    const { W, H, u, t } = E;
    cx.setTransform(E.d, 0, 0, E.d, 0, 0); cx.globalAlpha = 1;
    cx.drawImage(D.ciel.c, 0, 0, W, yw);
    const R = graine(8); cx.fillStyle = "#fff"; for (let i = 0; i < 12; i++) { const a = Math.max(0, Math.sin(t * alea2(R, 0.7, 1.6) + i * 2.4)); cx.globalAlpha = a * 0.9; etoile4(cx, R() * W * 0.95, R() * yw * 0.42, (2 + 2.4 * R()) * u, 0); } cx.globalAlpha = 1;
    if (etoile) { const q = etoile.t / 0.9, x = etoile.x + q * 130 * u, y = etoile.y + q * 44 * u, g = cx.createLinearGradient(x - 60 * u, y - 20 * u, x, y); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${Math.sin(q * Math.PI)})`); cx.strokeStyle = g; cx.lineWidth = 2 * u; cx.beginPath(); cx.moveTo(x - 60 * u, y - 20 * u); cx.lineTo(x, y); cx.stroke(); }
    /* fumée de la cabane */
    const [kx, ky, kk] = D.cab; cx.fillStyle = "#c7d4ea"; for (let i = 0; i < 5; i++) { const q = (t * 0.13 + i / 5) % 1; cx.globalAlpha = 0.34 * Math.sin(q * Math.PI); cx.beginPath(); cx.arc(kx + (10 + Math.sin(q * 5 + i) * 4 + q * 12) * kk, ky - (46 + q * 44) * kk, (2.4 + q * 6) * kk, 0, PI2); cx.fill(); } cx.globalAlpha = 1;
    eau();
    [0, 1].forEach((i) => { const l = D.brume.l, x = ((t * (4 + i * 3) * u + i * W * 0.8) % (W + l * 2)) - l; pose(cx, D.brume, x + l / 2, yw + (2 + i * 13) * u, 1, 0.5 - i * 0.14); });
    lacClair();
    for (const r of ronds) { const q = r.t / r.d, e = ech(r.y); cx.globalAlpha = r.a * (1 - q) ** 1.5; cx.strokeStyle = "#dff0ff"; cx.lineWidth = 1.8 * u * (1 - q * 0.5); cx.beginPath(); cx.ellipse(r.x, r.y, r.r * e * (0.25 + 1.1 * q), r.r * e * (0.25 + 1.1 * q) * 0.36, 0, 0, PI2); cx.stroke(); } cx.globalAlpha = 1;
    /* le poisson au bout du fil : une ombre, jusqu'à ce qu'il sorte de l'eau */
    if (C && !C.saut) joue(cx, D.ombre, C.x, C.y + 6 * u, ech(C.y) * 1.15, C.sens, C.ph, 0.62 * doux(C.t));
    barque();
    for (const f of F) if (f.saut) { const j = f.saut, q = j.t, s = ech(f.y) * 1.05; poissonVif(f.e, f.x, f.y - 4 * j.h * q * (1 - q) + 12 * u * s, { s, sens: f.d, rot: f.d * mix(-0.85, 0.85, q), ph: f.ph + q * 16, amp: 1.1 }, f.y); }
    if (C && C.saut) { const q = C.saut.t, s = ech(C.y) * 1.16, y = C.y - 4 * C.saut.h * q * (1 - q); poissonVif(C.e, C.x, y + 12 * u, { s, sens: C.cote, rot: C.cote * mix(-0.8, 0.8, q), ph: C.ph, amp: 1.5 }, C.y); }
    if (etat === "vol") { const q = doux(L.t), x = mix(L.x0, L.x, q), y = mix(L.y0, L.y, q) - Math.sin(Math.PI * q) * 60 * u; ligne(x, y); flotteur(x, y, L.t * 5); }
    else if (etat === "attend") { const y = L.y + Math.sin(t * 3) * 1.6 * u; ligne(L.x, y - 9 * u); flotteur(L.x, y - 3 * u, Math.sin(t * 2) * 0.12); }
    else if (C) { const j = C.saut ? 4 * C.saut.h * C.saut.t * (1 - C.saut.t) : 0; ligne(C.x + C.sens * (C.saut ? C.e.l * 0.36 : 22) * u * ech(C.y), C.y - j - (C.saut ? 0 : 12 * u)); C.saut || flotteur(C.x + C.sens * 22 * u * ech(C.y), C.y - 6 * u, Math.sin(t * 5) * (C.mode === "tire" ? 0.5 : 0.15)); }
    signes();
    if (sortie) { const o = sortie, q = o.t, b = bar(), x = mix(o.x, b.x + 6 * u, q), y = mix(o.y, b.y - 62 * u, q) - Math.sin(Math.PI * q) * 120 * u; ligne(x, y); poissonVif(o.e, x, y, { s: 1.15 * (1 - 0.35 * doux((q - 0.7) / 0.3)), sens: o.s, rot: o.e.r === "k" ? 0 : o.s * mix(-0.9, 0.7, q), ph: o.ph, amp: o.e.r === "k" ? 0 : 1.2 }); Math.random() < 0.5 && jet(1, x, y, { f: "e", c: ["#fff0b0", "#dff1ff"], r: 5, v: 30, d: 0.7, g: 60 }); }
    for (const p of P) { const q = p.t / p.d; cx.globalAlpha = 1 - q * q; cx.fillStyle = p.c; if (p.f === "e") etoile4(cx, p.x, p.y, p.r, p.t * 2); else { cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - q * 0.5), 0, PI2); cx.fill(); } } cx.globalAlpha = 1;
    /* premier plan */
    for (const n of D.nen) pose(cx, n.o, n.x + Math.sin(t * 0.4 + n.p) * 3 * u, n.y + Math.sin(t * 0.9 + n.p) * 1.4 * u);
    for (const r of D.ros) { cx.save(); cx.translate(r.x, r.y); cx.transform(1, 0, Math.sin(t * 0.7 + r.p) * 0.045, 1, 0, 0); cx.drawImage(r.o.c, -r.o.l / 2, -r.o.h, r.o.l, r.o.h); cx.restore(); }
    cx.save(); cx.globalCompositeOperation = "lighter";
    for (const l of lucioles) { const a = Math.max(0, Math.sin(t * l.v * 1.4 + l.p * 3)) ** 0.7; pose(cx, D.luc, l.x + Math.sin(t * 0.5 * l.v + l.p) * 26 * u, l.y + Math.sin(t * 0.8 * l.v + l.p * 2) * 15 * u, 0.4 * l.s * u, a); }
    for (const e of envol) pose(cx, D.luc, e.x + e.vx * e.t + Math.sin(e.t * 6) * 9 * u, e.y - 60 * u * e.t, 0.5 * u, Math.min(1, (2.2 - e.t) * 1.4));
    cx.restore();
    /* la main montre le geste, tant qu'il n'est pas fait */
    if (etat === "chasse" && !appris.lance && !guide() && !ouverte() && t > 1) main(W * 0.6, mix(yw, H, 0.42), 1, (t * 0.7) % 1);
  }
  function flotteur(x, y, r) { const u = E.u; cx.save(); cx.translate(x, y); cx.rotate(r); cx.scale(u, u); cx.fillStyle = "#fff6e2"; cx.beginPath(); cx.arc(0, 0, 7, 0, PI2); cx.fill(); cx.fillStyle = "#f0604d"; cx.beginPath(); cx.arc(0, 0, 7, Math.PI, 0); cx.fill(); cx.fillStyle = "#ff9d86"; cx.beginPath(); cx.arc(-2.6, -3, 1.7, 0, PI2); cx.fill(); cx.strokeStyle = "#5d3630"; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, -7); cx.lineTo(0, -12); cx.stroke(); cx.restore(); }

  /* ---------- le témoin : un seul mot, ce qu'il faut faire maintenant ---------- */
  let tEtat = "?",
    place = "";
  function temoin() {
    const c = C, e = !c ? "" : c.mode === "tire" ? "lache" : "tiens";
    if (e !== tEtat) {
      tEtat = e; PAD.hidden = O.hidden = !e; PAD.className = "lapad " + e; B.className = "labulle " + e; sc.classList.toggle("laprise", !!e);
      if (e) O.textContent = T(e === "tiens" ? "Appuie" : "Relâche");
    }
    PAD.classList.toggle("tenu", tenu);
    if (c) TA.style.strokeDashoffset = 100 - 100 * c.pv;
    B.classList.toggle("vide", guide() || (!e && (M.classList.contains("vide") || !M.textContent)));
    /* au-dessus de Zeni, jamais sous le doigt ; écran trop bas : à côté de lui */
    const b = bar(), u = E.u, bas = yw - 72 * u, cote = bas < 128;
    const l = Math.min(236, E.W - 24), x = cote ? b.x + 118 * u : b.x - 22 * u, g = cote ? Math.min(x, E.W - l - 12) : borne(x - l / 2, 12, E.W - l - 12), k = [g, l, E.H - (cote ? yw - 6 * u : bas), x - g, +cote].map(Math.round).join();
    if (k !== place) { place = k; const [a, w, z, q, c2] = k.split(","); B.style.cssText = `left:${a}px;width:${w}px;bottom:${z}px;--q:${q}px`; B.toggleAttribute("data-cote", +c2 === 1); }
  }

  /* ---------- la prise : la carte, le panier et l'almanach sont ceux de jeu.js ---------- */
  function prise(e) {
    F.push(Object.assign(creer(tirer()), { x: Math.random() < 0.5 ? -40 * E.u : E.W + 40 * E.u }));
    garder(); retenir();
    PEPR.prise(e.r === "k" ? { id: "*chest", r: "r", n: "Coffre", chest: 1 } : e.f);
  }

  /* ---------- l'écran : un canevas dans #pesc, le doigt, la boucle ---------- */
  let dernier = 0, moy = 12, lent = 0, plaf = 2.5, bon = 0, tour = 0, arrets = [];
  function boucle(ts) {
    if (!cv) return;
    if (!cv.isConnected) return fermer();
    requestAnimationFrame(boucle);
    const brut = (ts - dernier) / 1000; dernier = ts;
    if (!bon || document.hidden) return;
    const dt = borne(brut, 0.001, 0.04); E.t += dt;
    /* téléphone qui peine : on allège l'image plutôt que de saccader */
    if (brut < 0.2) {
      moy = moy * 0.97 + brut * 30; lent = moy > 24 ? lent + dt : 0;
      if (lent > 2 && plaf > 1.3) { plaf = Math.max(1.3, Math.min(plaf, E.d) - 0.6); lent = -3; charge(1); }
    }
    maj(dt); dessine(); temoin();
  }
  /* écran quitté : plus rien n'écoute, et la mémoire des dessins est rendue */
  function fermer() {
    arrets.splice(0).forEach((f) => f());
    clearTimeout(sfT);
    tour++; pret++; bon = 0;
    cv = cx = sc = null; S = {}; ordre = []; D = {}; F = []; P = []; ronds = []; envol = []; C = L = sortie = null; tEtat = "?"; place = "";
    for (const k in ESP) delete ESP[k];
    lcMu.fermer();
  }
  function monter(ou) {
    cv && fermer();
    sc = ou;
    const moi = ++tour, page = document.getElementById("peg");
    sc.classList.add("pewd1");
    page && page.classList.add("pewd1");
    [".pepi", ".pelmp", ".pesh", ".pebg"].forEach((q) => { const e = sc.querySelector(q); e && e.remove(); });
    cv = document.createElement("canvas");
    cv.className = "lac";
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", T("Le lac, la nuit : touche l’eau pour pêcher"));
    sc.prepend(cv);
    cx = cv.getContext("2d");
    cv.insertAdjacentHTML("afterend", `<div class="labulle vide"><b class="laordre" hidden></b></div><div class="lapad" aria-hidden="true" hidden><svg viewBox="0 0 138 138"><circle cx="69" cy="69" r="61"/><circle class="latour" cx="69" cy="69" r="61" pathLength="100"/></svg><span class="lamain">${DOIGT}</span></div><div class="lasouffle" role="status" hidden></div>`);
    const q = (x) => sc.querySelector(x);
    B = q(".labulle"); PAD = q(".lapad"); O = q(".laordre"); TA = q(".latour"); SF = q(".lasouffle");
    /* les phrases du jeu (#m) sortent de la bulle de Zeni */
    M = document.getElementById("m"); M.setAttribute("role", "status"); M.textContent = ecrit = ""; B.append(M);
    Object.assign(appris, RIEN, st.get("pe:lah", null) || {});
    plaf = 2.5; lent = 0; moy = 12; dernier = performance.now(); tEtat = "?"; place = ""; E.t = 0;
    PEPR.dort();
    lcMu.ouvrir();
    let pid = null;
    arrets = [
      Input.sur("toucher", (a, i) => {
        const e = i.evt;
        if ((e.target.closest && e.target.closest("button")) || (pid !== null && pid !== e.pointerId)) return;
        e.preventDefault();
        if (!bon || ouverte()) return;
        pid = e.pointerId;
        try { sc.setPointerCapture(pid); } catch (x) {}
        const [x, y] = lieu(e);
        etat === "lutte" ? appuie(true, x, y) : etat === "chasse" && touche(x, y);
      }, { cible: sc }),
      Input.sur("lacher", (a, i) => {
        if (i.evt.pointerId !== pid) return;
        pid = null;
        bon && etat === "lutte" && appuie(false);
      }, { cible: sc, annulation: true }),
      /* Espace ou Entrée, gardé enfoncé, remonte le poisson (lancer : act.peAct, jeu.js) */
      Input.sur(["sauter", "valider"], (a, { evt, phase, repeat }) => {
        if (!bon || etat !== "lutte" || (evt.target.closest && evt.target.closest("button,a,input"))) return;
        evt.preventDefault();
        if (phase === "relache") return appuie(false);
        repeat || appuie(true, C.x, C.y);
      }, { sources: ["clavier"], relache: true, actif: () => !!cv && cv.isConnected }),
    ];
    const lache = () => { pid = null; etat === "lutte" && appuie(false); };
    addEventListener("blur", lache);
    document.addEventListener("visibilitychange", lache);
    arrets.push(() => { removeEventListener("blur", lache); document.removeEventListener("visibilitychange", lache); });
    if (window.ResizeObserver) {
      let rt;
      const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => cv && bon && sc.clientWidth > 1 && (Math.abs(sc.clientWidth - E.W) > 1 || Math.abs(sc.clientHeight - E.H) > 1) && charge(1), 160); });
      ro.observe(sc);
      arrets.push(() => { clearTimeout(rt); ro.disconnect(); });
    }
    act.peAct = () => { bon && etat === "chasse" && !ouverte() && lance(E.W * alea(0.3, 0.8), mix(haut0(), bas0(), alea(0.2, 0.7))); };
    charge().then((ok) => { if (!ok || moi !== tour) return; bon = 1; sc.classList.add("lapret"); });
    requestAnimationFrame(boucle);
  }

  window.PELA = {
    outils: { nage, film, joue, etoile4 }, // prêtés aux Cerisiers (monde-cerisiers.js)
    bg: () => '<svg class="pebg" aria-hidden="true"></svg>',
    monter,
    /* carte de prise fermée : on ne répète plus la consigne à qui la connaît */
    encore: () => appris.lache < 3 && msg("Touche le lac pour relancer."),
    /* pour le tutoriel et les essais */
    etat: () => (cv && bon ? { etat, C, F, L, appris, E, clair, tenu } : null),
    essai: { DEFI, tirer, espece, eclaircie, vient: (r) => { force = r; } },
  };

  /* ---------- Zeni te montre : lancer, appuyer, relâcher ---------- */
  if (window.TJ) {
    const q = (s) => document.querySelector(s),
      ici = () => cur === "peche" && !!q("#pesc.pewd1"),
      e = () => PELA.etat() || {},
      mode = () => (e().C || {}).mode,
      fini = () => !["vol", "attend", "lutte"].includes(e().etat);
    const point = (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + (x * r.width) / E.W, r.top + (y * r.height) / E.H]; };
    let pris = 0;
    TJ.ajouter("peche-lac", {
      ecran: () => ici() && e().etat === "chasse" && !ouverte(),
      garde: ici,
      evite: [".lapad", ".petr"],
      etapes: [
        { t: "Touche l’eau pour <b>lancer</b> ta ligne.", pc: "Clique sur l’eau pour <b>lancer</b> ta ligne, ou appuie sur Espace.", cible: () => point(E.W * 0.62, mix(yw, E.H, 0.45)), jusqua: () => !!e().etat && e().etat !== "chasse" },
        { t: "Il mord ! <b>Garde le doigt appuyé</b> pour le remonter.", pc: "Il mord ! <b>Garde le bouton enfoncé</b> pour le remonter.", tenir: 1, apres: 150, quand: () => !!mode() || fini(), saute: () => fini(), cible: () => (mode() ? GUIDE.milieu(".lapad") : null), jusqua: () => fini() || mode() === "tire" },
        { t: "Il tire : <b>relâche</b> !", apres: 0, quand: () => mode() === "tire" || fini(), saute: () => fini(), jusqua: () => fini() || appris.lache > 0 },
      ],
      fin: () => "Appuie, relâche… Suis ce que je dis dans ma <b>bulle</b>.",
    });
  }
})();
