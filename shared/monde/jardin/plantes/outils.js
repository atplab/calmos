/* Jardin, les 24 plantes (v2095, 4 de la clé de Zeni en v2096) : outils de dessin communs. Chaque plante est ajoutée par JPL.ajouter(id, { HT, pal, f }) dans
   algues.js, herbes.js ou coraux.js ; f(pal, étape, o) rend son SVG, pied en (0, 0) : étape 0 graine, 1 pousse, 2 jeune, 3 adulte,
   4 fleurie. o.seed (allure), o.tips (bouts, pour poser les perles de récolte), o.nu (fleurs cueillies), o.seul (un brin coupé, pour
   le bouquet). Les parties qui bougent quand on touche la plante portent la classe pa et leur rang --i (gestes : mouvements.css).
   Lumière en haut à gauche, comme les décors peints. */
(() => {
  const F = (n) => (Math.abs(n) < 0.05 ? "0" : (+n).toFixed(1).replace(/\.0$/, "")), TAU = Math.PI * 2;
  let U = 0;
  const rng = (s) => ((s = s >>> 0 || 1), () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296));
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.length < 7 ? c[(i + 1) / 2] + c[(i + 1) / 2] : c.slice(i, i + 2), 16));
  const mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
  const st = (o, c, a) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`;
  /* contour fermé et doux qui passe entre les points */
  const doux = (P) => {
    const m = (a, b) => F((a[0] + b[0]) / 2) + " " + F((a[1] + b[1]) / 2), n = P.length;
    let d = "M" + m(P[n - 1], P[0]);
    for (let i = 0; i < n; i++) d += "Q" + F(P[i][0]) + " " + F(P[i][1]) + " " + m(P[i], P[(i + 1) % n]);
    return d + "Z";
  };
  /* bande le long d'une courbe : [gauche, droite, milieu] */
  const bande = (A, B, C, D, w, n = 9) => {
    const L = [], R = [], M = [], b = (t, k) => { const u = 1 - t; return u * u * u * A[k] + 3 * u * u * t * B[k] + 3 * u * t * t * C[k] + t * t * t * D[k]; };
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = Math.max(0, t - 0.02), c = Math.min(1, t + 0.02), dx = b(c, 0) - b(a, 0), dy = b(c, 1) - b(a, 1), l = Math.hypot(dx, dy) || 1, x = b(t, 0), y = b(t, 1), W = w(t);
      M.push([x, y]);
      L.push([x + (dy / l) * W, y - (dx / l) * W]);
      R.push([x - (dy / l) * W, y + (dx / l) * W]);
    }
    return [L, R, M];
  };
  const ligne = (P) => { let d = "M" + F(P[0][0]) + " " + F(P[0][1]); for (let i = 1; i < P.length - 1; i++) d += "Q" + F(P[i][0]) + " " + F(P[i][1]) + " " + F((P[i][0] + P[i + 1][0]) / 2) + " " + F((P[i][1] + P[i + 1][1]) / 2); const z = P[P.length - 1]; return d + "L" + F(z[0]) + " " + F(z[1]); };
  /* pied : ombre sur le sable et petits galets, pour que la plante soit posée */
  const pied = (w, r, gal = 3) => {
    let s = `<ellipse cy="1.5" rx="${F(w)}" ry="${F(3 + w * 0.07)}" fill="#142a3a" opacity=".2"/><ellipse cy="1" rx="${F(w * 0.55)}" ry="${F(2 + w * 0.05)}" fill="#142a3a" opacity=".22"/>`;
    return s;
  };
  const galets = (w, r, n) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1 || 1) - 0.5) * w * 1.5 + (r() - 0.5) * 8, z = 3.4 + r() * 2.6, y = 1.5 + r() * 2.5;
      s += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(z)}" ry="${F(z * 0.62)}" fill="#8fa2a8"/><path d="M${F(x - z * 0.6)} ${F(y - z * 0.18)}q${F(z * 0.5)} ${F(-z * 0.4)} ${F(z * 1.05)} -.2" stroke="#d8e2e0" stroke-width="1" stroke-linecap="round" fill="none" opacity=".8"/>`;
    }
    return s;
  };
  const K = [0, 0.4, 0.7, 1, 1.04];
  const semis = (pal, d) => `<ellipse cy="1" rx="15" ry="4" fill="#142a3a" opacity=".2"/><path d="M-14 1C-9 -8 9 -8 14 1 8 4 -8 4 -14 1Z" fill="#c9a774"/><path d="M-9 -2C-5 -6.500 3 -7 8 -3.500" stroke="#f0d9a8" stroke-width="1.600" fill="none" stroke-linecap="round" opacity=".8"/>${d}`;
  const groupe = (cls, h, v = "") => `<g class="${cls}" style="${v}">${h}</g>`;

  /* brin en trait : du point A au point D par B et C */
  const tige = (A, B, C, D, w, c, op) => `<path d="M${F(A[0])} ${F(A[1])}C${F(B[0])} ${F(B[1])} ${F(C[0])} ${F(C[1])} ${F(D[0])} ${F(D[1])}" stroke="${c}" stroke-width="${F(w)}" fill="none" stroke-linecap="round"${op ? ` opacity="${op}"` : ""}/>`;
  const pt = (A, B, C, D, t) => [0, 1].map((k) => { const u = 1 - t; return u * u * u * A[k] + 3 * u * u * t * B[k] + 3 * u * t * t * C[k] + t * t * t * D[k]; });
  const lin = (id, S, x1 = 0, y1 = 0, x2 = 0, y2 = 1, u) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${u ? ' gradientUnits="userSpaceOnUse"' : ""}>${S.map((q) => st(...q)).join("")}</linearGradient>`;
  const rad = (id, S, cx = 0.5, cy = 0.5, r = 0.5, u) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${u ? ' gradientUnits="userSpaceOnUse"' : ""}>${S.map((q) => st(...q)).join("")}</radialGradient>`;
  const hal = (id, c) => rad(id, [[0, c, 0.75], [1, c, 0]]);
  const id = (p) => "p" + p + ++U;
  /* fleur à n pétales ronds vue de face : pétale p(R) dessiné vers le haut */
  const corolle = (n, R, d, fill, bord, dec = 0) => { let h = ""; for (let i = 0; i < n; i++) h += `<path d="${d}" transform="rotate(${F((i * 360) / n + dec)})"/>`; return `<g fill="${fill}" stroke="${bord}" stroke-width=".5" stroke-linejoin="round">${h}</g>`; };
  const petale = (R, l) => `M0 0C${F(-R * l)} ${F(-R * 0.25)} ${F(-R * l * 0.95)} ${F(-R)} 0 ${F(-R)}S${F(R * l)} ${F(-R * 0.25)} 0 0Z`;
  const ici = (x, y, h, z = 1, a = 0, cls = "j-pfl") => `<g class="${cls}" transform="translate(${F(x)} ${F(y)})${a ? ` rotate(${F(a)})` : ""}${z !== 1 ? ` scale(${z.toFixed(2)})` : ""}">${h}</g>`;
  /* petits outils partagés par les autres fichiers du jardin */
  window.JDD = { F, rng };
  const E = {};
  window.JPL = {
    E,
    U: { F, TAU, rng, mix, st, doux, bande, ligne, pied, galets, K, semis, groupe, tige, pt, lin, rad, hal, id, corolle, petale, ici },
    ajouter: (e, p) => (E[e] = p),
    /* halos et lueurs éteints d'office : la nuit et les gestes les rallument par la feuille de style */
    dessin: (e, et, o = {}) => E[e].f(o.pal || E[e].pal, et, o).replace(/class="(j-hal|j-lum[^"]*)"/g, 'class="$1" opacity="0"'),
  };
})();
