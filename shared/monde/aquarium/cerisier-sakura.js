/* Cerisier de l'aquarium Sakura, peint comme ceux du fond (fonds-sakura.js : S.houppe, S.fleur, S.branche), en SVG (26 déc. 2026,
   « Fais tout ça ») : même cadre et mêmes parties animées que le dessin d'origine (le toucher secoue l'arbre, les pétales tombent).
   Les centaines de touches de fleurs tiennent dans une dizaine de tracés par houppe : peu d'éléments, rien d'animé en plus. */
(() => {
  if (typeof DECO === "undefined" || !window.AQACCORD || !window.AQPEINT) return;
  const { f1, mix, sol, rng, G } = AQPEINT.O, blob = AQPEINT.blob, D = AQPEINT.O.D, TAU = Math.PI * 2;
  const JOUR = { fl: ["#fff4f6", "#ffd0dd", "#f8a5c0", "#dc7a9d"], tr: "#8a6462", tr2: "#4d3642", cl: "#fffaf3" };
  const NUIT = { fl: ["#fbe2f2", "#e6b0d6", "#b67cc0", "#74539c"], tr: "#6b5580", tr2: "#2b2350", cl: "#ffe3f3" };
  const orig = DECO.find((d) => d.id === "cerisier");
  if (!orig) return;
  const peindre = (C) => {
    const r = rng(23); let defs = "", n = 0;
    const lin = (x0, y0, x1, y1, S) => { const i = "ceS" + n++; defs += `<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}">${S.map(([k, c]) => `<stop offset="${k}" stop-color="${c}"/>`).join("")}</linearGradient>`; return `url(#${i})`; };
    const el = (x, y, a, b) => `M${f1(x - a)} ${f1(y)}a${f1(a)} ${f1(b)} 0 1 0 ${f1(2 * a)} 0a${f1(a)} ${f1(b)} 0 1 0 ${f1(-2 * a)} 0`;
    const T = [mix(C.fl[1], C.fl[2], 0.9), mix(C.fl[1], C.fl[2], 0.45), C.fl[1], mix(C.fl[0], C.fl[1], 0.55), C.fl[0]];
    /* touches rondes : un tracé par couleur et par grosseur, en points épais (beaucoup plus court que des ellipses) */
    const pt = (x, y) => `M${f1(x)} ${f1(y)}L${f1(x + 0.1)} ${f1(y)}`, pts = (d, c, e, o) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(e)}" stroke-linecap="round"${o ? ` stroke-opacity="${o}"` : ""}/>` : "");
    const houppe = (x, y, w, h, k = 1) => {
      let base = ""; const Q = T.map(() => ["", ""]), m = Math.round(w * h * 0.95 * k), nb = 11;
      for (let i = 0; i < nb; i++) { const t = (i + 0.5) / nb - 0.5, R = h * (0.42 + 0.42 * Math.cos(t * 2.9)) * (0.85 + r() * 0.3); base += D(blob(x + t * 1.8 * w, y + (r() - 0.5) * h * 0.55, R * 1.05, R, i + k, 1, 16)); }
      for (let i = 0; i < m; i++) {
        const a = r() * TAU, q = Math.pow(r(), 0.5), X = x + Math.cos(a) * q * w * 1.04, Y = y + Math.sin(a) * q * h * 1.02 * (0.72 + 0.32 * Math.cos(Math.cos(a) * q * 1.6)), t = Math.max(0, Math.min(0.999, 1.02 - ((Y - y + h) / (2 * h) + (r() - 0.5) * 0.55)));
        Q[Math.floor(t * 5)][i % 2] += pt(X, Y);
      }
      return `<path d="${base}" fill="${lin(0, y - h, 0, y + h * 1.05, [[0, mix(C.fl[1], C.fl[0], 0.3)], [0.5, mix(C.fl[1], C.fl[2], 0.6)], [1, C.fl[3]]])}"/>` + Q.map((d, i) => pts(d[0], T[i], 2.5, 0.92) + pts(d[1], T[i], 1.7, 0.92)).join("");
    };
    /* fleurs entières, de face, posées dessus */
    const fleurs = (L) => { let a = "", b = "", c = ""; L.forEach(([x, y, e]) => { const o = r() * TAU, q = 0.75 + r() * 0.25; for (let i = 0; i < 5; i++) { const g = o + (i * TAU) / 5, d = pt(x + Math.cos(g) * e * 0.52, y + Math.sin(g) * e * 0.52 * q); i % 2 ? (a += d) : (b += d); } c += pt(x, y); }); return pts(a, mix(C.fl[0], C.fl[1], 0.35), 2.3) + pts(b, C.fl[0], 2.3) + pts(c, C.fl[3], 1.1); };
    /* branche effilée passant par des points, claire à droite */
    const branche = (P, w0, w1) => {
      const L = [], A = [], B = [];
      for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 8; k++) { const t = k / 8, p = P[Math.max(0, i - 1)], q = P[i], s = P[i + 1], v = P[Math.min(P.length - 1, i + 2)], cr = (j) => 0.5 * (2 * q[j] + (s[j] - p[j]) * t + (2 * p[j] - 5 * q[j] + 4 * s[j] - v[j]) * t * t + (3 * q[j] - p[j] - 3 * s[j] + v[j]) * t * t * t); L.push([cr(0), cr(1)]); }
      L.push(P[P.length - 1]);
      let ec = "";
      L.forEach(([x, y], i) => { const [x2, y2] = L[Math.min(L.length - 1, i + 1)], [x1, y1] = L[Math.max(0, i - 1)], d = Math.hypot(x2 - x1, y2 - y1) || 1, w = ((w0 + (w1 - w0) * Math.pow(i / L.length, 0.7)) / 2) * (1 + 0.07 * Math.sin(i * 1.9)); A.push([x - ((y2 - y1) / d) * w, y + ((x2 - x1) / d) * w]); B.push([x + ((y2 - y1) / d) * w, y - ((x2 - x1) / d) * w]); if (w0 > 5 && i % 2) ec += `M${f1(x - w * 0.6)} ${f1(y)}l${f1(w * (0.5 + 0.4 * Math.sin(i * 2)))} .5`; });
      const xs = L.map((q) => q[0]);
      return `<path d="${D([...A, ...B.reverse()])}" fill="${lin(Math.min(...xs) - w0 / 2, 0, Math.max(...xs) + w0 / 2, 0, [[0, C.tr2], [0.6, C.tr], [1, mix(C.tr, C.cl, 0.14)]])}"/>` + (ec ? `<path d="${ec}" fill="none" stroke="${C.tr2}" stroke-width=".6" stroke-opacity=".5" stroke-linecap="round"/>` : "");
    };
    /* pied évasé, tronc un peu penché, cinq houppes serrées */
    const bois = `<path d="M46.4 96Q51 93.6 51.4 86L59.6 86Q60.4 93.4 66 96z" fill="${lin(47, 0, 65, 0, [[0, C.tr2], [0.55, C.tr], [1, mix(C.tr, C.cl, 0.14)]])}"/>` + branche([[55.6, 95], [55, 82], [57.6, 68], [53, 50]], 8.6, 4.4) + branche([[56.4, 72], [68, 61], [80, 50]], 4.8, 2.4) + branche([[56, 66], [43, 58], [29, 50]], 4.6, 2.2);
    const s = bois + houppe(54, 49, 19, 11, 0.8) + houppe(82, 47, 20, 13.5) + houppe(27, 47, 21, 14) + houppe(70, 29, 21, 14.5) + houppe(40, 27, 21, 15) + houppe(56, 17, 17, 11.5) +
      fleurs([[17, 47, 2.6], [26, 55, 2.9], [36, 48, 2.6], [30, 24, 2.8], [44, 32, 3.1], [52, 14, 2.8], [66, 20, 2.6], [62, 33, 3], [78, 29, 2.8], [88, 48, 2.8], [76, 55, 3], [55, 47, 2.6], [95, 54, 2.3], [39, 38, 2.4]]);
    /* mousse au pied, pétales tombés */
    const sol2 = [[36, 95.4], [43, 97], [70, 96.6], [76, 95.2], [61, 97.4], [30, 96.8], [83, 96.6]].map(([x, y], i) => el(x, y, 1.3, 0.6 + (i % 3) * 0.12)).join("");
    return `<defs>${defs}</defs>` + G("dpt-xcer", 56, 96, s) + `<g transform="translate(0 0)"><path d="${sol2}" fill="${C.fl[2]}"/></g>`;
  };
  (AQACCORD.NEUF.zen = AQACCORD.NEUF.zen || {}).cerisier = () => {
    const o = orig.svg, i = o.indexOf('<g class="dpt-xcer"');
    /* fin du groupe de l'arbre : ombre au sol avant, touffe d'herbe et pétales après, gardés du dessin d'origine */
    let j = i, d = 0; const re = /<(\/?)g\b[^>]*?(\/?)>/g; re.lastIndex = i;
    for (let m; (m = re.exec(o)); ) { m[1] ? d-- : m[2] || d++; if (!d) { j = re.lastIndex; break; } }
    const reste = AQACCORD.couleurs(o.slice(j), "zen").replace(/#f[0-9a-f]c[0-9a-f]{3}/gi, "#ffc2d4");
    return AQACCORD.fondre(o.slice(0, i) + peindre(JOUR) + reste, o.slice(0, i) + peindre(NUIT) + reste);
  };
})();
