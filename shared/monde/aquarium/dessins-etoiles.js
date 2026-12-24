/* Aquarium des étoiles, paliers 51 à 60 : dessins 2D des nouvelles espèces (outils ZDES de dessins-especes.js, cadre 0 -8 84 64,
   tête à droite), d'après de vraies photos regardées comme modèles et redessinées ; validés par l'utilisateur le 24 déc. 2026.
   P("pièce", svg) garde chaque morceau (corps, queue, nageoires…) dans ZET : les modèles 3D (especes-etoiles-3d.js) les
   reprennent en textures, pour que le poisson en 3D soit exactement celui du dessin. */
(() => {
  if (!window.ZDES) return;
  const { f1, deg, ecl, iris, oeil, rayons, bouche, reflet, queue, ondule, pec, points, semis } = ZDES;
  const ZET = (window.ZET = {});
  const D = {};
  const cl = (id, d) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
  const corps = (s) => `<g class="zvW tWiggle">${s}</g>`;
  const hasard = (g) => { let s = g * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280), s / 233280); };
  const L = (A) => A.map((p) => p.map(f1).join(" ")).join("L");
  /* courbe lisse qui passe par les points (Catmull-Rom), n pas entre deux points */
  const lisse = (P, n = 8) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n; o.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } o.push(P[P.length - 1]); return o; };
  /* ruban d'épaisseur variable : points [x, y, demi-épaisseur] */
  const ruban = (P, n) => { const Q = lisse(P, n), N = Q.map((_, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), cote = (k) => Q.map((p, i) => [p[0] + N[i][0] * p[2] * k, p[1] + N[i][1] * p[2] * k]); return { Q, N, cote, d: "M" + L(cote(1)) + "L" + L(cote(-1).reverse()) + "Z" }; };
  const qr = (r, t) => q2(r[0], r[1], r[2], t);
  const q2 = (a, c, b, t) => [0, 1].map((j) => (1 - t) ** 2 * a[j] + 2 * (1 - t) * t * c[j] + t * t * b[j]);

  /* ---------- 51. Rasbora galaxie : dos doré, flancs bleu nuit à points crème, ventre orangé, nageoires rouges à deux bandes noires ---------- */
  {
    const Z = (ZET.galaxie = { p: {} }), P = (k, s) => (Z.fini || (Z.p[k] = (Z.p[k] || "") + s), s);
    const K = "M80.4 28.6C79.4 26 75.4 23.2 70.6 21C63 17.6 55 15.4 46.4 15.4C36.6 15.4 27 20 17.6 23.4L17.2 30.2C24 31 32 34.6 40 36.8C47 38.8 56 39.2 63.4 37.4C70 35.8 76.6 33.4 79.6 31.2C80.6 30.4 80.8 29.6 80.4 28.6Z";
    const haut = (x) => 15.4 + Math.pow(Math.abs(x - 47) / 30, 1.7) * 8.2, bas = (x) => (x > 40 ? 38.4 - Math.pow(Math.abs(x - 54) / 26, 2) * 5 : 30.4 + (x - 17) * 0.27);
    const R = hasard(7), pt = [];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 20; c++) {
      const x = 19 + c * 2.42 + (r % 2 ? 1.21 : 0) + (R() - 0.5) * 0.7, v = 0.2 + r * 0.115;
      if (x > 63.6 - Math.abs(r - 2) * 0.9 || (x < 24 && (r === 0 || r > 4)) || (x < 31 && r === 6) || (x < 27 && r % 2 === 0)) continue;
      const y = haut(x) + (bas(x) - haut(x)) * v + (R() - 0.5) * 0.5, long = 0.55 + R() * 0.35;
      pt.push(`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(long * (r > 3 ? 1.25 : 0.95))}" ry="${f1(0.5 + R() * 0.2)}" transform="rotate(${f1((R() - 0.5) * 60)} ${f1(x)} ${f1(y)})"/>`);
    }
    const noir = (d, w = 1.5) => `<path d="${d}" stroke="#1b1418" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    const nd = "M44 16C42 11 38.6 7 33.6 5C31 7.4 28.8 11.6 28.4 21C34 21 40 20 45 17Z", na = "M43 34C42.6 41 40.4 45.6 36.4 48C31.4 45.6 27 41 25 30C31 30.6 37 32 43 34Z", nv = "M55.4 36.2C54.6 42 51.6 45.4 47 46.2C45.4 43.6 45.6 40.4 47.4 36Z";
    const lobe = "M18 24.6C14.4 19.6 9.6 15.4 3.4 13.6C2.6 17 4.2 20 7.6 22.2C10.8 24 14.4 25.4 18 26Z", lobe2 = "M18 29C14.4 34 9.6 38.2 3.4 40C2.6 36.6 4.2 33.6 7.6 31.4C10.8 29.6 14.4 28.2 18 27.6Z";
    const defs = (Z.defs = "<defs>" + deg("Zg2B", [[0, "#b08a3e"], [0.13, "#97803f"], [0.24, "#41597e"], [0.42, "#2a4684"], [0.7, "#26396e"], [0.84, "#5c5470"], [1, "#d9803c"]]) +
      deg("Zg2T", [[0, "#c08436", 0], [0.2, "#b27c3c", 0.25], [0.42, "#c48638", 0.95], [0.8, "#cf8336"], [1, "#e0562c"]], 1, 0) + deg("Zg2F", [[0, "#f6c04a", 0.75], [0.3, "#ee3424"], [1, "#d61f1a"]], 0.2, 1) + deg("Zg2A", [[0, "#d61f1a"], [0.75, "#f03a26"], [1, "#f6a04a", 0.7]], 0, 1) + deg("Zg2Q", [[0, "#f6b04a", 0.75], [0.35, "#ee3424"], [1, "#d61f1a"]], 1, 0) +
      cl("Zg2K", K) + cl("Zg2D", nd) + cl("Zg2N", na) + cl("Zg2V", nv) + cl("Zg2L", lobe) + cl("Zg2M", lobe2) + iris("Zg2I", "#f4eccb", "#e2d9ae", "#8d8a5e") + "</defs>");
    Z.K = K;
    const un = (dt) => (dt ? (x) => x.replace(/animation-duration:([\d.]+)s/g, (_, n) => `animation-duration:${f1(+n + dt)}s`) : (x) => x)(
      corps(
        P("queue", queue("M18 25.4Q10 24.4 7.4 21.8Q9 27 7.4 32Q10 29.4 18 28.4Z", 0.7, "#d9d6a0", "") .replace('fill="#d9d6a0"', 'fill="#d9d6a0" opacity=".45"') +
        `<g class="zvTail" style="animation-duration:.7s;transform-origin:100% 50%"><path d="${lobe}" fill="url(#Zg2Q)"/><path d="${lobe2}" fill="url(#Zg2Q)"/><g clip-path="url(#Zg2L)">${noir("M18 25.8Q11 24.6 6.6 21", 1.7)}${noir("M12.6 18.4Q9 15.6 5.6 14.8", 1.5)}</g><g clip-path="url(#Zg2M)">${noir("M18 27.8Q11 29 6.6 32.6", 1.7)}${noir("M12.6 35.2Q9 38 5.6 38.8", 1.5)}</g>${rayons(17, 25, [[4.4, 14.6], [4.6, 17.4], [6.4, 20.4]], "#7a1410", 0.35, 0.35)}${rayons(17, 28.6, [[4.4, 39], [4.6, 36.2], [6.4, 33.2]], "#7a1410", 0.35, 0.35)}</g>`) +
        P("dors", ondule(nd, "url(#Zg2F)", 1.7, 0, "60% 100%", `<g clip-path="url(#Zg2D)">` + noir("M45 14.4Q36 11.8 27 15.2", 2) + `<path d="M41 9.6Q34.4 6 28.6 12.6" stroke="#1b1418" stroke-width="1.5" stroke-dasharray="1.9 .6" fill="none"/></g>` + rayons(40, 16, [[33.8, 5.6], [31.4, 7.8], [29.8, 11], [37.6, 6.8]], "#7a1410", 0.4, 0.35))) +
        P("anal", ondule(na, "url(#Zg2A)", 1.7, 0.4, "60% 0", `<g clip-path="url(#Zg2N)">` + noir("M44 38.4Q33 40 25 35.4", 1.9) + noir("M43 43Q35 45.4 27 41", 1.5) + "</g>" + rayons(38, 35.6, [[36.6, 47.2], [32.6, 45], [29, 41]], "#7a1410", 0.4, 0.35))) +
        P("corps", `<path d="${K}" fill="url(#Zg2B)"/><g clip-path="url(#Zg2K)"><rect x="50" y="13" width="34" height="30" fill="url(#Zg2T)"/><path d="M38 40Q52 33.6 66 32.6L82 27V44H38Z" fill="#ee6a2c" opacity=".72"/><path d="M16 23Q32 15 47 15Q62 16 72 21.6L70 24Q60 19 47 18.6Q32 19 17 25.4Z" fill="#d6b05a" opacity=".45"/><g stroke="#7fa2e0" stroke-width=".3" fill="none" opacity=".28">${Array.from({ length: 17 }, (_, i) => `<path d="M${21 + i * 2.5} 15Q${23.4 + i * 2.5} 26 ${20.6 + i * 2.5} 38"/>`).join("")}</g><g fill="#fbeec2">${pt.join("")}</g>` +
        `<g fill="#33202a" opacity=".75">${[[60, 33.4, 0.5], [62, 35, 0.45], [57.4, 35, 0.4], [55, 36.4, 0.45], [63.6, 32.2, 0.4], [59, 36.8, 0.35]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g><path d="M62.4 22.6C66 24.4 66.4 30 63.4 34.4C60.8 32.4 60 26 62.4 22.6Z" fill="#8c2a44" opacity=".85"/><path d="M63.8 24.4Q65.4 28 63.6 32.4" stroke="#e98aa0" stroke-width=".6" fill="none" opacity=".7"/><path d="M80.8 28C79 27.4 77.6 28 77 29.4C77.8 31 79 31.6 80.8 30.8Z" fill="#e2432a"/></g>` +
        `<path class="zvGill" d="M65.8 22.4Q62.4 28 65.2 35" stroke="#4a2a26" stroke-width=".7" fill="none" opacity=".7"/>`) +
        P("pelv", ondule(nv, "url(#Zg2A)", 1.4, 0.2, "80% 0", `<g clip-path="url(#Zg2V)">` + noir("M56 40.6Q49.6 42.4 44 40.4", 1.4) + noir("M54 43.6Q49 45 44 43.4", 1.1) + "</g>")) +
        P("pec", pec("M64 34.6C60.6 35 57.4 37 55.6 40.4C59.2 40.8 63 38.8 65.2 36.2Z", "#f2c890", 0.45) .replace("/>", ' opacity=".8"/>')) +
        oeil(71.4, 26.6, 3.7, "Zg2I", "#3d4636") + P("corps", `<path class="zvM" d="M80.2 29.4Q78.4 30.4 76.8 30" stroke="#7a1a10" stroke-width=".7" fill="none" stroke-linecap="round"/>`) + reflet(50, 18.4, 10, 1, -2, 0.3)));
    /* un seul, en grand (modèle 3D) ; un petit banc de trois (fiche, boutique, chemin) */
    D.zo_galaxie1 = defs + un(0);
    Z.fini = 1;
    D.zo_galaxie = defs + `<g transform="translate(29.4 -9.6) scale(.63)">${un(0.11)}</g><g transform="translate(-1.6 9.4) scale(.63)">${un(0)}</g><g transform="translate(32 24.4) scale(.63)">${un(0.19)}</g>`;
  }

  /* ---------- 52. Poisson-ananas : plaques jaunes bien ajustées, chacune avec sa petite pointe, épines courtes, lampe dans la mâchoire ---------- */
  {
    const Z = (ZET.ananas = { p: {} }), P = (k, s) => ((Z.p[k] = (Z.p[k] || "") + s), s);
    const K = "M77 28.4C76.6 24 74 17.6 68.4 12.6C62.6 7.4 55 5 47.4 5.2C36 5.6 27 13.4 20.8 23L20.6 32C26.6 40.6 35.4 48.4 47 49.4C56 50.2 64.6 46.4 70.4 40.4C74.4 36.2 77.2 32.4 77 28.4Z";
    const h = (x) => 23.6 * Math.sqrt(Math.max(0.02, 1 - ((x - 48.4) / 30.4) ** 2)), yc = 27.4;
    const M = (u, v) => { const x = 20 + u * 41 + 1.4 * Math.sin(v * 1.4) * (1 - u); return [x, yc + v * h(x)]; };
    const R = hasard(3); let pl = "", cr = "";
    const nr = 9, nc = 7;
    for (let r = -1; r <= nr; r++) for (let c = -1; c <= nc; c++) {
      const cu = (c + 0.5 + (r % 2 ? 0.5 : 0)) / nc, cv = ((r + 0.5) / nr) * 2 - 1; if (cu > 1.04 || cu < -0.04 || Math.abs(cv) > 1.05) continue;
      const du = 0.5 / nc, dv = 1 / nr, e = 0.88, P = [[0, -1.33], [1, -0.66], [1, 0.66], [0, 1.33], [-1, 0.66], [-1, -0.66]].map(([a, b]) => M(cu + a * du * e, cv + b * dv * e));
      const t = Math.round(R() * 2), [x, y] = M(cu, cv);
      const mi = P.map((p, i) => { const n = P[(i + 1) % 6]; return [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; });
      pl += `<path d="M${mi[5].map(f1).join(" ")}${P.map((p, i) => `Q${p.map(f1).join(" ")} ${mi[i].map(f1).join(" ")}`).join("")}Z" fill="${["#f6bd34", "#fbc945", "#efb02c"][t]}"/>`;
      /* petite arête claire qui finit en pointe vers la queue */
      cr += `<path d="M${f1(x + 1.7)} ${f1(y - 0.5)}Q${f1(x - 0.4)} ${f1(y - 1.3)} ${f1(x - 2.1)} ${f1(y + 0.1)}Q${f1(x - 0.2)} ${f1(y + 0.5)} ${f1(x + 1.7)} ${f1(y - 0.5)}Z"/>`;
    }
    const ep = (x, y, a, l, w) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-w} 1.6C${f1(-w * 0.7)} ${f1(-l * 0.4)} ${f1(-w * 0.2)} ${f1(-l * 0.8)} .5 ${-l}C${f1(w * 0.5)} ${f1(-l * 0.7)} ${f1(w * 0.9)} ${f1(-l * 0.3)} ${w} 1.6Z" fill="url(#Zn2E)"/><path d="M${f1(-w * 0.35)} .6Q${f1(-w * 0.1)} ${f1(-l * 0.5)} .4 ${f1(-l * 0.86)}" stroke="#fff3c4" stroke-width=".5" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
    Z.K = K;
    D.zo_ananas = (Z.defs = "<defs>" + deg("Zn2B", [[0, "#5a3a10"], [1, "#6a4312"]]) + deg("Zn2T", [[0, "#efb22e"], [0.6, "#f8cc50"], [1, "#fbe08a"]]) + deg("Zn2E", [[0, "#ffe9a6"], [0.55, "#f0b83a"], [1, "#a8701c"]]) + deg("Zn2F", [[0, "#ffeec0", 0.75], [1, "#f0bc4c"]], 1, 0) + deg("Zn2O", [[0, "#fff", 0.22], [0.45, "#fff", 0], [0.6, "#7a3c08", 0], [1, "#7a3c08", 0.42]]) + cl("Zn2K", K) + iris("Zn2I", "#dfe9ee", "#8fa6b4", "#2c3338") +
      `<radialGradient id="Zn2L"><stop offset="0" stop-color="#d9fff0" stop-opacity=".85"/><stop offset=".45" stop-color="#86efcb" stop-opacity=".45"/><stop offset="1" stop-color="#86efcb" stop-opacity="0"/></radialGradient></defs>`) +
      corps(
        P("queue", queue("M22.4 23.6C18 18.6 12.4 15.4 6.6 14.6C8.6 18.6 9.6 23 9.6 27.4C9.6 32 8.6 36.4 6.6 40.4C12.4 39.6 18 36.4 22.4 31.4Z", 0.9, "url(#Zn2F)", rayons(22, 27.4, [[7.4, 15.6], [8.8, 19.6], [9.6, 23.6], [9.8, 27.4], [9.6, 31.4], [8.8, 35.4], [7.4, 39.4]], "#8a5a18", 0.55, 0.5))) +
        P("dors", ondule("M34 13C31 8 26.6 5.4 21.6 5.6C20.8 9.6 21.4 14.6 23.4 19.6C26.4 16.8 30 14.6 34 13Z", "url(#Zn2F)", 1.5, 0, "90% 100%", rayons(29, 17, [[22, 6.4], [21.6, 10.4], [22.2, 14.4], [26, 6]], "#8a5a18", 0.5, 0.45))) +
        P("anal", ondule("M35 43.6C31.4 47.6 27.4 49.4 22.8 49.2C22 45.4 22.4 40.6 24 36.2C27 39.4 30.6 42 35 43.6Z", "url(#Zn2F)", 1.5, 0.4, "90% 0", rayons(29.6, 39, [[23.4, 48.4], [22.8, 44.4], [23.2, 40.4], [27.4, 48.4]], "#8a5a18", 0.5, 0.45))) +
        P("epines", ep(57.4, 7.6, -30, 7.4, 1.9)) +
        P("ventre", ep(51.6, 5.8, 8, 8.6, 2) + ep(45.6, 5.8, -26, 9, 2) + ep(39.8, 8, -4, 7.8, 1.9) + ep(35, 11.4, -44, 6.6, 1.7) + ep(51, 48.4, 212, 8.6, 2.2)) +
        P("corps", `<path d="${K}" fill="url(#Zn2B)"/><g clip-path="url(#Zn2K)">${pl}<g fill="#fff0b4" opacity=".85">${cr}</g></g>` +
        /* tête : plaques osseuses à grands motifs bruns */ `<g clip-path="url(#Zn2K)"><path d="M59 3C57 11 60.6 17 59.4 26C58.6 34 55.6 40 58 52H80V3Z" fill="url(#Zn2T)"/><path d="M59 3C57 11 60.6 17 59.4 26C58.6 34 55.6 40 58 52" stroke="#5a3a10" stroke-width="1.1" fill="none"/><g stroke="#5a3a10" stroke-width=".95" fill="none" stroke-linecap="round" opacity=".85"><path d="M60 14.4Q64 12.6 65.4 9.4"/><path d="M59.8 24Q62.4 24.6 63.4 23"/><path d="M59 31.4Q63.4 33.6 65.6 39.6Q66.4 42 66.2 44.6"/><path d="M63.6 34.6Q68 32.4 71.4 32.4"/><path d="M58 39.6Q61.6 40.4 63 44.6"/><path d="M71 13.6Q70.6 15.6 72 17"/></g><path d="${K}" fill="url(#Zn2O)"/></g>` +
        `<path d="${K}" fill="none" stroke="#5a3a10" stroke-width=".7" opacity=".75"/>` +
        /* lampe logée dans la mâchoire du bas */ `<g clip-path="url(#Zn2K)"><circle class="zvGlow" cx="69.6" cy="36.6" r="5.4" fill="url(#Zn2L)"/></g><path d="M67.4 38.4Q68 35.6 71.4 34.6Q73 35 72.2 36.8Q70.6 39.2 68.2 39.4Q67.2 39.2 67.4 38.4Z" fill="#c9f7e2" stroke="#5a3a10" stroke-width=".55"/>`) +
        P("pec", pec("M55.4 30.6C50.4 30.4 46 33 44 37.6C48.8 38.6 54 36.8 57 33.4Z", "#ffedb8", 0.6) + rayons(56, 32, [[45, 37.2], [48, 37.6], [51.4, 37]], "#8a5a18", 0.5, 0.4)) +
        oeil(67.6, 22.8, 4.3, "Zn2I", "#3a2408") +
        P("corps", `<path class="zvM" d="M76.6 30Q73.6 33 69.6 32.6" stroke="#4a2c0a" stroke-width="1" fill="none" stroke-linecap="round"/>`) +
        reflet(45, 10.4, 9, 1.4, -8, 0.35));
  }

  /* ---------- 53. Uranoscope : grosse tête carrée, petits yeux tout en haut, bouche presque verticale qui regarde le ciel ---------- */
  {
    const Z = (ZET.urano = { p: {} }), P = (k, s) => ((Z.p[k] = (Z.p[k] || "") + s), s);
    const K = "M19.6 28.6C28 26.2 36 21.6 44.6 17.8C50 15.4 55 13.8 59.4 12.8C60 10 62.6 8.4 65 9C66.4 9.2 67.2 10 67.8 11C68.8 9.4 71.4 8.8 73.2 10C74.4 10.8 74.8 12 74.8 13.4C77.6 14.4 79.2 16.4 79.6 19.6C80.2 24.6 79.4 32 76.6 37C73.4 42.6 66 45.4 57 45.6C44 45.8 31 40.6 19.6 35.6Z";
    Z.K = K;
    D.zo_urano = (Z.defs = "<defs>" + deg("Zu2B", [[0, "#7a5a3e"], [0.4, "#9a744e"], [0.75, "#c49c70"], [1, "#ecd6b2"]]) + cl("Zu2K", K) + deg("Zu2F", [[0, "#e2c196"], [1, "#8f6a46"]], 1, 0) + deg("Zu2J", [[0, "#a8825a"], [1, "#e2c79e"]]) + iris("Zu2I", "#ffeab0", "#d8a24a", "#4a2c0c") + "</defs>") +
      corps(
        P("queue", queue("M20.8 28.4C16 25.4 10.6 23.6 5 23.6C6.2 26.4 6.8 29.4 6.8 32C6.8 35 6.2 38 5 40.8C10.6 40.6 16 38.8 20.8 35.8Z", 1.3, "url(#Zu2F)", rayons(20, 32, [[5.8, 24.6], [6.8, 28.2], [7, 32], [6.8, 36], [5.8, 39.8]], "#5a3c22", 0.5, 0.5) + `<path d="M9.4 24.4Q11.4 32 9.4 40" stroke="#5a3c22" stroke-width="1.5" fill="none" opacity=".35"/>`)) +
        P("dors", ondule("M40.6 20.2C36.6 14.8 31.6 12.6 26 13.2C25.4 17 25 21.4 25.4 27C30.4 25 35.6 22.6 40.6 20.2Z", "url(#Zu2F)", 2.2, 0, "60% 100%", rayons(33, 24, [[26.8, 14], [26, 18], [25.8, 22.4], [31, 13.6], [35.6, 15.8]], "#5a3c22", 0.45, 0.45))) +
        P("dors1", ondule("M48.6 16.4C47 11.8 44.4 9.4 41 8.8C40.6 12.4 40.8 16 41.8 19.4Z", "#3b2a1c", 1.9, 0.3, "80% 100%", rayons(46, 17, [[41.6, 9.8], [41.4, 13.4], [44.6, 10.8]], "#a88860", 0.5, 0.45))) +
        P("anal", ondule("M26 37.6C28 43 33 46.8 40.6 47.4C42.8 46.4 43.8 45 44 43.4C38 42.4 32 40.2 26 37.6Z", "url(#Zu2F)", 2.2, 0.5, "60% 0", rayons(36, 41, [[29.6, 43], [33.4, 45.6], [38.6, 46.8]], "#5a3c22", 0.45, 0.45))) +
        P("corps", `<path d="${K}" fill="url(#Zu2B)"/><g clip-path="url(#Zu2K)"><g fill="#5a3c22" opacity=".16"><ellipse cx="30" cy="28" rx="5" ry="3.4"/><ellipse cx="42" cy="24" rx="5.6" ry="4"/><ellipse cx="54" cy="20" rx="4.6" ry="3.4"/></g>${points([[24, 30, 0.7], [27, 28.6, 0.9], [29.6, 31.4, 0.8], [32, 27.4, 0.9], [34, 30.8, 0.75], [36, 25.4, 1], [37.6, 29, 0.9], [38.6, 33, 0.7], [41, 23.4, 0.95], [42, 27.4, 1.05], [43, 31.6, 0.85], [46, 21.2, 0.9], [47, 25, 1.05], [48, 29.2, 0.9], [51, 19.4, 0.85], [52, 23.4, 1], [53, 27.4, 0.95], [56, 17.6, 0.8], [57, 21.6, 0.9], [30.6, 35, 0.6], [35.4, 35.4, 0.6], [40.6, 36.6, 0.6], [60.6, 18, 0.7], [58, 25.6, 0.8]], "#fff4da", 0.92)}` +
        /* joue osseuse et ventre clair */ `<path d="M20 38Q44 44 60 42Q74 41 80 30V50H20Z" fill="#fff6e0" opacity=".34"/><path d="M59.4 17.6Q55.6 27 58.6 36.4Q60.4 41 64 43.6" stroke="#5a3c22" stroke-width="1" fill="none" opacity=".6" stroke-linecap="round"/><path d="M62 20.6Q60 26.6 62 33" stroke="#5a3c22" stroke-width=".6" fill="none" opacity=".4" stroke-linecap="round"/>` +
        /* mâchoire du bas : le devant de la tête, bouche ouverte vers le haut */ `<path d="M75.4 13.2C75.6 20.4 72.6 26.6 66.4 30.4C67.4 34.6 70.6 37.6 75.4 38.2L82 34V12Z" fill="url(#Zu2J)"/><path class="zvM" d="M75.2 13.6C75.4 20.6 72.4 26.6 66.4 30.2" stroke="#4a2616" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M76.2 14C76.4 21 73.4 27.4 67 31.2" stroke="#f0d9b4" stroke-width="1" fill="none" stroke-linecap="round"/><g stroke="#f0d9b4" stroke-width=".35" opacity=".8" stroke-linecap="round" fill="none">${Array.from({ length: 9 }, (_, i) => { const p = q2([76, 15], [75.8, 24], [68, 30.2], i / 8), a = 2.9 - i * 0.045; return `<path d="M${f1(p[0])} ${f1(p[1])}l${f1(Math.cos(a) * 1.1)} ${f1(-Math.sin(a) * 1.1 - 0.4)}"/>`; }).join("")}</g>${points([[77.4, 22, 0.6], [77.6, 26.4, 0.7], [75.6, 29.4, 0.7], [77, 32.6, 0.6], [73.4, 33, 0.7]], "#fff4da", 0.85)}</g>`) +
        `<path d="M60.6 13.6Q61.6 9.6 65 10Q67.6 10.4 67.6 13.4Q64 15.4 60.6 13.6Z" fill="#8a6644"/><path d="M68.8 13.4Q69.4 10.4 72 10.8Q74 11.4 73.8 14Q71 15.4 68.8 13.4Z" fill="#8a6644"/>` + oeil(64.5, 11.7, 2.05, "Zu2I", "#35220f") + oeil(71.6, 12.3, 1.75, "Zu2I", "#35220f") + `<path d="M61.4 14.2Q64.4 15.6 67.4 14.2M69.2 14.6Q71.6 15.6 73.8 14.4" stroke="#5a3c22" stroke-width=".6" fill="none" opacity=".6" stroke-linecap="round"/>` +
        P("pec", `<path d="M57.4 29.6C46 27.6 36.6 33 33.4 44.4C36 47 40.4 48.4 45.4 48C52.6 47 58.4 41.6 60 34.4C60.2 32 59.4 30.2 57.4 29.6Z" class="zvPec" style="animation-duration:1.4s;transform-origin:95% 10%" fill="url(#Zu2F)"/>` + rayons(58.6, 31.6, [[34.4, 43.6], [36.8, 46], [40.4, 47.4], [44.8, 47.4], [49, 46]], "#5a3c22", 0.5, 0.5) + `<path d="M39 38.4Q43 44.6 51 44.6" stroke="#5a3c22" stroke-width="1.4" fill="none" opacity=".25"/>`) +
        reflet(47, 19.8, 7, 1, -22, 0.35));
  }

  /* ---------- 54. Poisson-trompette : long, mince, museau en tube, petites épines sur le dos, nageoires tout au bout ---------- */
  {
    const Z = (ZET.trompette = { p: {} }), P = (k, s) => ((Z.p[k] = (Z.p[k] || "") + s), s);
    const K = "M83 25.4C82.2 24.2 80.6 24 79 24.6C76 25.6 72.8 25 70 23.4C67 21.8 62.6 21 57.6 20.8C47 20.4 38 20.8 30.6 22C24 23.2 17.6 25 11.6 25.8L11.4 29.2C18 29.8 24 31.4 30.6 32.8C39 34.4 50 34.6 58.4 33.4C64 32.6 68.4 31 72 29.8C75.4 28.8 78.4 29 81 29.8C82.6 30 83.6 28.8 83.6 27.4C83.6 26.6 83.4 26 83 25.4Z";
    let ep = ""; for (let i = 0; i < 9; i++) { const x = 57 - i * 2.9, y = 21 + (i > 6 ? (i - 6) * 0.2 : 0); ep += `<path d="M${f1(x)} ${f1(y + 0.5)}L${f1(x - 1.9)} ${f1(y - 3)}L${f1(x - 2.5)} ${f1(y + 0.5)}Z" fill="#ffe57a"/><path d="M${f1(x)} ${f1(y + 0.4)}L${f1(x - 1.9)} ${f1(y - 3)}" stroke="#b8860e" stroke-width=".55" stroke-linecap="round"/>`; }
    const nag = (s) => `M29.6 ${27.4 - s * 5.2}C26.6 ${27.4 - s * 11.4} 22.4 ${27.4 - s * 14.4} 17.6 ${27.4 - s * 14}C16.4 ${27.4 - s * 10} 16.6 ${27.4 - s * 5.4} 17.6 ${27.4 - s * 2.4}C21.6 ${27.4 - s * 3} 25.6 ${27.4 - s * 4} 29.6 ${27.4 - s * 5.2}Z`;
    const bord = (s) => rayons(24, 27.4 - s * 4, [[18.4, 27.4 - s * 13.4], [17.2, 27.4 - s * 10], [17, 27.4 - s * 6], [22, 27.4 - s * 13.2], [26, 27.4 - s * 10.6]], "#9a6c08", 0.45, 0.4) + `<g clip-path="url(#ZtrN${s > 0 ? 1 : 2})"><path d="M31 ${27.4 - s * 7.6}Q22 ${27.4 - s * 5.8} 15 ${27.4 - s * 5.2}" stroke="#3a2a10" stroke-width="1.9" fill="none" opacity=".85"/></g>`;
    Z.K = K;
    D.zo_trompette = (Z.defs = "<defs>" + deg("ZtrB", [[0, "#dc9c08"], [0.35, "#f6c81e"], [0.68, "#ffdf4e"], [1, "#fff2a8"]]) + deg("ZtrF", [[0, "#fff3b0", 0.85], [1, "#f4c526"]], 1, 0) + cl("ZtrK", K) + cl("ZtrN1", nag(1)) + cl("ZtrN2", nag(-1)) + iris("ZtrI", "#fff6c8", "#e6b42a", "#5a3a08") + "</defs>") +
      corps(`<g transform="rotate(-13 42 27.4)">` +
        P("queue", queue("M15 25.4C10.4 21.8 6 20 1.2 20C.2 22.4 -.2 25 -.2 27.4C-.2 30 .2 32.6 1.2 35C6 35 10.4 33.2 15 29.8Z", 0.9, "url(#ZtrF)", rayons(12, 27.4, [[1.8, 20.8], [0.4, 24], [0, 27.4], [0.4, 31], [1.8, 34.2]], "#9a6c08", 0.45, 0.4) + `<circle cx="4.4" cy="23.6" r="1.25" fill="#2a1e10"/><circle cx="4.4" cy="31.4" r="1.25" fill="#2a1e10"/>`)) +
        P("dors", ondule(nag(1), "url(#ZtrF)", 1.1, 0, "60% 100%", bord(1))) +
        P("anal", ondule(nag(-1), "url(#ZtrF)", 1.1, 0.3, "60% 0", bord(-1))) +
        P("ep", ep) +
        P("corps", `<path d="${K}" fill="url(#ZtrB)"/><g clip-path="url(#ZtrK)"><g fill="none" stroke-linecap="round"><path d="M13 27.2Q34 25 62 25.2" stroke="#fff6c4" stroke-width=".8" opacity=".85"/><path d="M14 28.2Q36 29.2 60 28.6" stroke="#fff6c4" stroke-width=".7" opacity=".7"/><path d="M20 25.2Q38 22.6 60 22.8" stroke="#a8740a" stroke-width=".6" opacity=".45"/><path d="M20 29.6Q38 31.6 60 31" stroke="#a8740a" stroke-width=".5" opacity=".3"/><g stroke="#a8740a" stroke-width=".9" opacity=".16"><path d="M34 21V34M39 20V35M44 20V35M49 20V35M54 20V35"/></g></g>` +
        /* trait sombre de la mâchoire, joue */ `<path d="M83 25.6Q78 27 72.6 26" stroke="#4a3208" stroke-width=".9" fill="none" opacity=".8" stroke-linecap="round"/><path d="M83.8 27.2Q81.6 27.6 80.2 27" stroke="#4a3208" stroke-width=".8" fill="none" stroke-linecap="round" class="zvM"/></g><path class="zvGill" d="M62.4 22.6Q59.4 27 62 32.2" stroke="#8a5c06" stroke-width=".8" fill="none" opacity=".7" stroke-linecap="round"/><path d="M66 28.6Q64 30.4 65.4 31.4" stroke="#8a5c06" stroke-width=".5" fill="none" opacity=".5" stroke-linecap="round"/><path d="M82.2 29.8Q82.6 31.6 81.4 32.8" stroke="#e8b61a" stroke-width=".8" fill="none" stroke-linecap="round"/>`) +
        P("pelv", ondule("M43 33.8C41.4 37 38.6 39 35.4 39.4C35.4 37 36.2 35 37.8 33.6Z", "url(#ZtrF)", 1.2, 0.2, "90% 0", rayons(41, 34, [[36, 38.8], [37.4, 36]], "#9a6c08", 0.45, 0.4))) +
        P("pec", pec("M59.8 27.2C56 25.6 52.2 26.4 50 29C52.6 31.6 56.6 32 59.8 30Z", "#fff0a0", 0.4, "100% 50%") + rayons(59.4, 28.4, [[51, 28.2], [52, 30], [54.6, 31]], "#9a6c08", 0.5, 0.35)) +
        oeil(68.6, 26, 2.25, "ZtrI", "#3a2408") + reflet(46, 22.4, 9, 0.6, 0, 0.5) + "</g>");
  }

  /* ---------- 55. Pieuvre : dessin 2D d'après son modèle 3D déjà fait (aucun dessin à elle pour l'instant dans l'app) ---------- */
  {
    const T = "#e2573a", S = "#b83c26", V = "#ffc4ae";
    const bras = (d, w, v) => `<g class="zvRip" style="animation-duration:${v}s;transform-origin:50% 0"><path d="${d}" stroke="${T}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${V}" stroke-width="${f1(w * 0.3)}" stroke-dasharray=".1 ${f1(w * 0.62)}" fill="none" stroke-linecap="round" transform="translate(.5 ${f1(w * 0.24)})" opacity=".85"/></g>`;
    const arr = (d, w) => `<path d="${d}" stroke="${S}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    const K = "M44 -5.4C58 -5.4 66.4 4 65.6 15C65 22.4 61 26 60 32H29C28 26 23 22.4 22.4 15C21.6 4 30 -5.4 44 -5.4Z";
    D.zo_pieuvre = "<defs>" + deg("ZpvB", [[0, "#ff8a5e"], [0.5, "#ec6644"], [1, "#d84e34"]]) + cl("ZpvK", K) + iris("ZpvI", "#fff2b0", "#f0b43a", "#6a3206") + "</defs>" +
      corps(arr("M34 31C30 40 20 38 14 43C9 47 12 52 16 50", 4.6) + arr("M54 31C58 40 66 38 72 43C77 47 74 52 70 50", 4.6) + arr("M40 33C40 44 34 48 28 51", 4.4) + arr("M49 33C49 44 55 48 61 51", 4.4) +
        `<path d="${K}" fill="url(#ZpvB)"/><g clip-path="url(#ZpvK)">${points([[34, 2, 1.9], [41, -1.4, 1.3], [50, 0.6, 1.7], [57, 6.4, 1.4], [30, 9, 1.4], [45, 5, 1.1], [38, 7, 1]], "#ffd0b4", 0.7)}<path d="M58 -2Q70 14 58 34H68V-4Z" fill="#a8321e" opacity=".22"/></g>` +
        bras("M31 30C24 36 13 30 6.4 33.4C1.6 36 3 42 7.4 41.4", 5.4, 2.6) + bras("M57 30C64 36 74 29 79.4 32C84 35 82.6 41 78.4 40.4", 5.4, 2.8) + bras("M37 32C33 42 24 43 21 48.4C19.4 52 23 55 26.4 52.6", 5.6, 2.3) + bras("M52 32C56 42 64 42 67.4 47.4C69.4 51 66 54.6 62.6 52.4", 5.6, 2.5) + bras("M44.6 33C44 42 47 47 43 51.6C40 54.6 35.4 52.4 37 48.8", 5.4, 2.1) +
        `<path d="M29 30Q44 38 60 30L58 26H31Z" fill="#e45c3c"/>` + oeil(36, 18.6, 4.3, "ZpvI", "#5a1c0e") + oeil(52.4, 18.6, 4.3, "ZpvI", "#5a1c0e") + `<path class="zvM" d="M40.6 25.6Q44.2 28.6 47.8 25.6" stroke="#6a1e10" stroke-width="1.2" fill="none" stroke-linecap="round"/><ellipse cx="30.6" cy="24" rx="2.6" ry="1.5" fill="#ff9c9c" opacity=".6"/><ellipse cx="57.8" cy="24" rx="2.6" ry="1.5" fill="#ff9c9c" opacity=".6"/>` + reflet(38, 0.6, 8, 2, -20, 0.4));
  }

  /* ---------- 56. Fleurdelisé (idée, nom et description de l'utilisateur) : la queue est une fleur de lys, le corps bleu porte une croix de nacre ---------- */
  {
    const Z = (ZET.fleurdelise = { p: {} }), P = (k, s) => ((Z.p[k] = (Z.p[k] || "") + s), s);
    const K = "M78.4 27.6C77.6 23.6 74 18.4 67.4 14.4C61.6 11 54.6 10 48.4 12C40.4 14.8 34 20.6 29 24.2Q26.6 27.4 29 30.6C34 34 40.4 40 48.4 42.6C54.6 44.6 61.6 43.6 67.4 40.4C74 36.6 77.8 31.8 78.4 27.6Z";
    const mir = (s) => `<g transform="translate(0 54.8) scale(1 -1)">${s}</g>`;
    const cote = `<path d="M30.6 26C24.4 24.4 18.6 19 16.4 12.4C14.8 7 17.2 2.8 21.6 2.4C26 2.2 28.8 6 27.6 9.8C26.8 12.2 24.2 12.8 23 11.2C23.4 14.8 26.4 19 32 22.4Z" fill="url(#Zq1P)"/><path d="M28.6 24C23.4 21 19.6 16 18.8 11C18.4 7.6 19.6 5.2 21.8 5M28 21.6C24.4 18.6 22 15 21.2 11.6" stroke="#6d93cf" stroke-width=".55" fill="none" opacity=".7" stroke-linecap="round"/>`;
    const nag = "M63 13C60.4 5.6 53 -2.4 41.6 -6.4C39.8 -3 40.6 .6 43 3.2C38.4 4.4 35 8 34.4 12.6C36.8 13.4 40 15.4 43 17.6C49 13.6 56 12 63 13Z";
    const nagR = rayons(54, 14, [[43, -4.8], [42.4, -1], [44.4, 3.6], [40, 5.6], [36.4, 9.4], [49.4, -1.6]], "#e8f1ff", 0.55, 0.5);
    let ec = ""; for (let r = 0; r < 9; r++) for (let c = 0; c < 13; c++) { const x = 32 + c * 2.7 + (r % 2 ? 1.35 : 0), y = 13.6 + r * 3.1; x < 62.5 && (ec += `<path d="M${f1(x + 1.1)} ${f1(y - 1.2)}Q${f1(x - 1)} ${f1(y)} ${f1(x + 1.1)} ${f1(y + 1.2)}"/>`); }
    /* tout le flanc est fait d'écailles ; celles de la croix sont en nacre, et leurs voisines pâlissent */
    let croix = ""; const R1 = hasard(4), ES = [];
    const bleu = (y, m) => { const st = [[11, [23, 58, 134]], [22, [36, 86, 180]], [34, [59, 115, 207]], [44, [169, 200, 240]]]; let k = 0; while (k < 2 && y > st[k + 1][0]) k++; const t = Math.max(0, Math.min(1, (y - st[k][0]) / (st[k + 1][0] - st[k][0]))); return "#" + [0, 1, 2].map((i) => Math.round((st[k][1][i] * (1 - t) + st[k + 1][1][i] * t) * (1 - m) + [214, 228, 252][i] * m).toString(16).padStart(2, "0")).join(""); };
    for (let r = 0; r < 14; r++) for (let c = 0; c < 20; c++) {
      const x = 28.4 + c * 2.05 + (r % 2 ? 1.02 : 0), y = 11.4 + r * 2.46, cx = 51.4 - 1.5 * Math.cos((y - 27.4) / 11), k = Math.min(Math.abs(x - cx) / (2.5 + Math.abs(y - 27.4) * 0.07), Math.abs(y - 27.4) / (1.4 + (x - 28) * 0.07));
      if (x > 67.4) continue; ES.push([x, y, k < 1 ? (R1() < 0.22 ? "#eef4ff" : "#ffffff") : bleu(y + (R1() - 0.5) * 3, k < 1.55 ? 0.42 : k < 2.2 ? 0.14 : 0)]);
    }
    croix = ES.sort((a, b) => a[0] - b[0]).map(([x, y, c]) => `<use href="#Zq1E" x="${f1(x)}" y="${f1(y)}" fill="${c}"/>`).join("");
    Z.K = K;
    Z.cote = cote;
    D.zo_fleurdelise = (Z.defs = "<defs>" + deg("Zq1B", [[0, "#173a86"], [0.35, "#2456b4"], [0.7, "#3b73cf"], [1, "#a9c8f0"]]) + `<linearGradient id="Zq1P" gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="31" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f1f6ff"/><stop offset="1" stop-color="#a9c6ef"/></linearGradient>` + `<linearGradient id="Zq1N" gradientUnits="userSpaceOnUse" x1="40" y1="-6" x2="52" y2="17"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#b9d2f6"/><stop offset="1" stop-color="#2456b4"/></linearGradient><linearGradient id="Zq1C" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="44"><stop offset="0" stop-color="#dfe9fb"/><stop offset=".4" stop-color="#ffffff"/><stop offset="1" stop-color="#f3f7ff"/></linearGradient>` + `<g id="Zq1E"><path d="M2.6 -1.75C.4 -1.85 -1.5 -1 -1.5 0C-1.5 1 .4 1.85 2.6 1.75Z"/><path d="M1.2 -1.7C-.3 -1.6 -1.5 -.9 -1.5 0C-1.5 .9 -.3 1.6 1.2 1.7" stroke="#a9c6f2" stroke-width=".3" stroke-opacity=".6" fill="none"/></g>` + `<linearGradient id="Zq1T" gradientUnits="userSpaceOnUse" x1="0" y1="11" x2="0" y2="44"><stop offset="0" stop-color="#173a86"/><stop offset=".45" stop-color="#2354ae"/><stop offset=".8" stop-color="#4a80d6"/><stop offset="1" stop-color="#b4cff3"/></linearGradient>` + cl("Zq1K", K) + iris("Zq1I", "#fff6d8", "#e9bf4c", "#5a3c0a") + "</defs>") +
      corps(
        `<g class="zvTail" style="animation-duration:1.3s;transform-origin:100% 50%"><g>${cote}</g>${mir(cote)}${P("petale", `<path d="M31 25C26.4 22.6 21 21.4 15.4 22.6C10.4 23.6 5.6 25.2 1.4 27.4C5.6 29.6 10.4 31.2 15.4 32.2C21 33.4 26.4 32.2 31 29.8Z" fill="url(#Zq1P)"/><g stroke="#6d93cf" stroke-width=".55" fill="none" opacity=".7" stroke-linecap="round"><path d="M29 27.4H4.4M28 25.8Q18 22.6 8.6 25.4M28 29Q18 32.2 8.6 29.4"/></g>`)}</g>` +
        P("dors", `<g transform="translate(0 3.2) scale(1 .78)">${ondule(nag, "url(#Zq1N)", 2.2, 0, "70% 100%", nagR)}</g>`) + P("anal", `<g transform="translate(0 51.6) scale(1 -.78)">${ondule(nag, "url(#Zq1N)", 2.2, 0.4, "70% 100%", nagR)}</g>`) +
        P("corps", `<path d="${K}" fill="url(#Zq1B)"/><g clip-path="url(#Zq1K)">` +
        /* croix de nacre : une bande et la ligne du flanc, au bord doux */ `${croix}<path d="M67 10C62.6 20 62.6 35 67 45H82V10Z" fill="url(#Zq1T)"/><path d="M40 40Q60 48 78 31V48H40Z" fill="#dce9ff" opacity=".35"/></g>` +
        `<path class="zvGill" d="M66.3 14.4Q61.6 27 66.3 40" stroke="#0f2a62" stroke-width=".9" fill="none" opacity=".65" stroke-linecap="round"/>`) +
        P("pec", pec("M64.4 30C59 29.4 53.6 32 50.8 37.4C56.6 39 62.4 37 65.8 32.8Z", "#f3f8ff", 0.6) + rayons(65, 31.4, [[52, 37], [55.4, 38], [59.4, 37.4]], "#6d93cf", 0.7, 0.45)) +
        oeil(70.6, 23.6, 3.4, "Zq1I", "#0c1f4a") +
        P("corps", `<path class="zvM" d="M78 28.6Q75.8 30.8 73 30.2" stroke="#0c1f4a" stroke-width=".9" fill="none" stroke-linecap="round"/><ellipse cx="69.4" cy="30.6" rx="2" ry="1.1" fill="#ff9fb0" opacity=".45"/>`) +
        reflet(70, 15.8, 3.4, 0.8, 32, 0.4));
  }

  /* ---------- 57. Dragon de mer feuillu : voiles légers portés par des tiges fines qui se divisent, corps d'un seul tenant ---------- */
  {
    const Z = (ZET.dragonf = { p: {} }), P = (k, s) => ((Z.p[k] = (Z.p[k] || "") + s), s);
    /* de la nuque au bout de la queue : [x, y, demi-épaisseur] */
    const S = [[64, 9.6, 3.2], [59.4, 7.4, 3], [54.6, 9.4, 3], [52, 14.6, 3.6], [50.4, 20.4, 5.2], [46, 26, 6.6], [39, 29.4, 6.2], [32, 30.2, 4.2], [25, 30.4, 2.7], [18, 32.4, 2], [12, 36.4, 1.5], [9, 41.6, 1.05], [10.6, 46, 0.6], [13.6, 46.4, 0.3]];
    const B = ruban(S, 8), au = (i, k, e = 1) => [B.Q[i][0] + B.N[i][0] * B.Q[i][2] * k * e, B.Q[i][1] + B.N[i][1] * B.Q[i][2] * k * e];
    /* un voile : lobe mince, bord ondulé, presque transparent au bout */
    const lobe = (x, y, a, l, w, c) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a}) scale(${f1(l * 1.28)} ${f1(w * 0.86)})"><path d="M0 0C1.8 -.4 3.2 -1.3 4.8 -1.7C6.2 -2 7 -1.4 8.2 -1.8C9.6 -2.2 11 -1.6 11 -.3C11 .8 9.8 1.5 8.6 1.2C7.4 .9 6.6 1.7 5.2 1.4C3.6 1.1 2 .4 0 0Z" fill="url(#Zd2V${c})"/><path d="M5 -1.5C6.2 -1.8 7 -1.2 8.2 -1.6C9.5 -2 10.8 -1.5 10.8 -.3C10.8 .6 9.8 1.2 8.7 1" stroke="#f6f0c0" stroke-width=".35" fill="none" opacity=".75" stroke-linecap="round"/><path d="M0 0Q4 -.3 8 -.2" stroke="${c ? "#a8701e" : "#77801f"}" stroke-width=".4" fill="none" opacity=".5" stroke-linecap="round"/></g>`;
    let k = 0;
    /* une branche : tige courbe qui se divise en deux ou trois voiles */
    const br = (p, a, s, m = 0) => { const c = k++ % 3 === 1 ? 1 : 0, d = 1.9 + (k % 4) * 0.35; return `<g class="zvRip" style="animation-duration:${f1(d)}s;animation-delay:-${f1(k * 0.37 % 2)}s;transform-origin:${f1(p[0])}px ${f1(p[1])}px;transform-box:view-box"><g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${a}) scale(${s} ${m ? -s : s})">` + lobe(7.2, -3.6, -48, 0.78, 0.85, 1 - c) + `<path d="M-1.2 0C2 .3 4.6 -.8 7 -1.6C8.4 -2.1 9.6 -2.2 11 -1.8M5.8 -1.2C6.4 -2 6.8 -2.8 7.4 -4M7.6 -1.7C8.4 -.8 8.8 .2 9.4 1.4" stroke="#b98a24" stroke-width=".7" fill="none" stroke-linecap="round"/>` + lobe(10.6, -1.9, -4, 0.95, 1, c) + lobe(9.2, 1, 44, 0.72, 0.85, c) + "</g></g>"; };
    const n = B.Q.length, dos = -1, ven = 1; /* côté du dos et du ventre */
    const cote = B.N[30][1] > 0 ? 1 : -1; const h = (i, e) => au(i, -cote, e || 0.7), b = (i, e) => au(i, cote, e || 0.7);
    const TETE = "M60.6 7C63 5.6 67.4 6.2 69.8 8.8C71.2 10.4 71.8 12 72.2 13.4C75 15.2 78.4 17.8 81 19.4C82.4 20 83.4 21 83 22.4C82.8 23.8 81.6 24.4 80.4 24C79.6 23.6 79.4 22.8 78.4 22C75.6 20 72.4 18 69.4 16.8C66.4 17.4 62.6 16.4 60.8 13.6C59.6 11.4 59.2 8.4 60.6 7Z";
    let anneaux = ""; for (let i = 20; i < 74; i += 4) { const p = au(i, cote, 0.86), q = au(i, -cote, 0.86), m = [(p[0] + q[0]) / 2 + 0.9, (p[1] + q[1]) / 2]; anneaux += `M${p.map(f1).join(" ")}Q${m.map(f1).join(" ")} ${q.map(f1).join(" ")}`; }
    let nac = ""; for (let i = 26; i < 56; i += 6) { const p = au(i, -cote, 0.62), q = au(i, cote, 0.05); nac += `M${p.map(f1).join(" ")}Q${f1((p[0] + q[0]) / 2 + 0.7)} ${f1((p[1] + q[1]) / 2)} ${q.map(f1).join(" ")}`; }
    const ec = [27, 33, 39, 45, 51].map((i) => { const p = b(i, 0.8), q = b(i, 1.42); return `<path d="M${f1(p[0] - 1)} ${f1(p[1])}L${f1(q[0] - 0.4)} ${f1(q[1])}L${f1(p[0] + 1)} ${f1(p[1])}Z"/>`; }).join("");
    Z.K = TETE;
    Z.S = S;
    Z.at = (i, cote2) => (cote2 > 0 ? b(i, 0.5) : h(i, 0.5)).concat(B.N[i].map((v) => v * (cote2 > 0 ? cote : -cote)));
    Z.branche = (c) => { const k0 = k; k = c ? 0 : 1; const s = br([0, 0], 0, 1); k = k0; return s; };
    D.zo_dragonf = (Z.defs = "<defs>" + `<linearGradient id="Zd2B" gradientUnits="userSpaceOnUse" x1="70" y1="4" x2="30" y2="44"><stop offset="0" stop-color="#f0b83a"/><stop offset=".45" stop-color="#eaa52c"/><stop offset=".75" stop-color="#d98c28"/><stop offset="1" stop-color="#b9742a"/></linearGradient>` + deg("Zd2V0", [[0, "#a08a2c"], [0.35, "#93a040", 0.92], [0.75, "#b9c468", 0.75], [1, "#eef0b8", 0.7]], 1, 0) + deg("Zd2V1", [[0, "#b9842a"], [0.35, "#d6a03c", 0.92], [0.75, "#ecc566", 0.75], [1, "#fdf0c0", 0.7]], 1, 0) + cl("Zd2K", B.d) + cl("Zd2T", TETE) + iris("Zd2I", "#ffd86a", "#ef9a1e", "#5a2a06") + "</defs>") +
      `<g transform="translate(42 28) scale(.885) translate(-42.4 -27)">` + corps(
        /* branches derrière */ br(h(14), -118, 0.86) + br(h(27, 0.5), -142, 0.92, 1) + br(h(44, 0.5), -108, 1.02) + br(h(58, 0.4), -100, 0.94, 1) + br(h(72, 0.4), -124, 0.82) + br(b(36, 0.5), 74, 0.86, 1) + br(b(52, 0.5), 96, 0.95) + br(b(68, 0.4), 104, 0.86, 1) + br(b(82, 0.4), 158, 0.66) + br([63, 7.6], -82, 0.92) + br([67.6, 8.4], -44, 0.66, 1) +
        P("corps", `<g fill="#d98c28">${ec}</g><path d="${B.d}" fill="url(#Zd2B)"/><path d="${TETE}" fill="url(#Zd2B)"/>` +
        `<g clip-path="url(#Zd2K)"><path d="M${L(B.cote(-cote * 0.55).slice(16, 80))}" stroke="#ffd872" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round"/><path d="M${L(B.cote(cote * 0.8).slice(16, 86))}" stroke="#9a5a18" stroke-width="2.4" fill="none" opacity=".28" stroke-linecap="round"/><path d="${anneaux}" stroke="#a8641e" stroke-width=".55" fill="none" opacity=".6"/><path d="${nac}" stroke="#7a3f12" stroke-width="1.25" fill="none" stroke-linecap="round" opacity=".55"/><path d="${nac}" stroke="#f6ecff" stroke-width=".7" fill="none" stroke-linecap="round"/></g>` +
        `<g clip-path="url(#Zd2T)"><path d="M60 13.6Q66 18.6 72 17.4L80 23" stroke="#9a5a18" stroke-width="2" fill="none" opacity=".25"/><path d="M61.4 8.6Q62.8 11.4 61.8 14.4M71.4 14.6L78.4 19.6" stroke="#7a3f12" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".5"/><path d="M61.4 8.6Q62.8 11.4 61.8 14.4M71.4 14.6L78.4 19.6" stroke="#f6ecff" stroke-width=".85" fill="none" stroke-linecap="round"/></g>`) +
        P("pec", pec("M54 12.8C52.6 11.2 50.4 10.8 48.4 11.8C49.4 13.8 51.6 14.8 53.8 14.4Z", "#f8d98a", 0.3, "100% 60%").replace("/>", ' opacity=".75"/>') + rayons(53.8, 13.6, [[49, 12], [50.2, 13.4]], "#a8641e", 0.5, 0.3)) + oeil(67.2, 11.2, 2.5, "Zd2I", "#5a2a06") + P("corps", `<path class="zvM" d="M82.8 21.6Q81.4 22 80.6 21.6" stroke="#6a3208" stroke-width=".7" fill="none" stroke-linecap="round"/>`) +
        /* une branche devant, une petite sur le museau */ br(b(44, 0.2), 82, 0.8, 1) + br([74.6, 15.6], -62, 0.36)) + "</g>";
  }

  /* ---------- nageoire en couronne (betta) : des rayons longs, la peau s'arrête à mi-chemin et se creuse entre deux ---------- */
  const couronne = (id, rs, fr, web, fin, cr) => {
    const bord = rs.map((r) => q2(r[0], r[1], r[2], fr)), bas = (r, n = 6) => Array.from({ length: n + 1 }, (_, i) => q2(r[0], r[1], r[2], (fr * i) / n));
    let d = "M" + L(bas(rs[0]));
    for (let i = 1; i < rs.length; i++) { const a = qr(rs[i - 1], fr * cr), b = qr(rs[i], fr * cr); d += `Q${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2)} ${bord[i].map(f1).join(" ")}`; }
    d += "L" + L(bas(rs[rs.length - 1]).reverse()) + "Z";
    return `<path d="${d}" fill="${web}"/>` + rs.map((r) => { const a = qr(r, 0.66), e = r[3] || 1; const dx = r[2][0] - r[1][0], dy = r[2][1] - r[1][1], l = Math.hypot(dx, dy) || 1; const t2 = [r[2][0] - (dy / l) * e - (dx / l) * 2.2, r[2][1] + (dx / l) * e - (dy / l) * 2.2]; return `<path d="M${r[0].map(f1).join(" ")}Q${r[1].map(f1).join(" ")} ${r[2].map(f1).join(" ")}${0 === r[3] ? "" : "M" + `${a.map(f1).join(" ")}Q${f1((a[0] + r[2][0]) / 2 - (dy / l) * e * 0.8)} ${f1((a[1] + r[2][1]) / 2 + (dx / l) * e * 0.8)} ${t2.map(f1).join(" ")}`}"/>`; }).join("").replace(/^/, `<g stroke="${fin}" stroke-width=".62" fill="none" stroke-linecap="round">`) + "</g>";
  };

  /* ---------- 58. Betta galaxie : corps bleu nuit semé de paillettes turquoise, tête cuivrée, nageoires en couronne ---------- */
  {
    const Z = (ZET.bettagal = { p: {} }), P = (k, s) => ((Z.p[k] = (Z.p[k] || "") + s), s);
    const K = "M78.6 25.4C77.4 22 73.6 19 68.4 17.8C60 16 50 17 42 19.8C38 21.2 35 22.6 33 23.4L33 30.6C36 31.8 40 33.6 45 34.6C54 36.4 64 35.6 70.6 32.6C75 30.6 78.4 28.4 78.6 25.4Z";
    const Q = []; const n = 14; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = (108 + t * 144) * Math.PI / 180, l = 32 - 3 * Math.abs(t - 0.5) + (i % 2 ? -2.4 : 0), b = [34, 23.6 + t * 6.8], tip = [34 + Math.cos(a) * l, 27 - Math.sin(a) * l * 0.98], c = [34 + Math.cos(a + (t < 0.5 ? 0.14 : -0.14)) * l * 0.56, 27 - Math.sin(a + (t < 0.5 ? 0.14 : -0.14)) * l * 0.56]; Q.push([b, c, tip, 1.5]); }
    const Do = []; for (let i = 0; i < 9; i++) { const t = i / 8, b = [57 - t * 14, 17.2 + t * 1.8], tip = [45 - t * 19 + (i % 2 ? 1 : 0), -4.6 + t * t * 6.4 - (i % 2 ? 1.6 : 0)], c = [56 - t * 17, 4 + t * 4.4]; Do.push([b, c, tip, 0]); }
    const An = []; for (let i = 0; i < 13; i++) { const t = i / 12, b = [63 - t * 26, 35.2 - t * 3], tip = [57 - t * 33 + (i % 2 ? 1 : 0), 50 + Math.sin(t * 2.4) * 5 - (i % 2 ? 1.8 : 0)], c = [62.4 - t * 27.6, 43 + t * 1.6]; An.push([b, c, tip, 0]); }
    const R = hasard(11); let pa = ""; for (let r = 0; r < 9; r++) for (let c = 0; c < 16; c++) { const x = 34.6 + c * 2.3 + (r % 2 ? 1.15 : 0), y = 18.2 + r * 2.15; if (x > 67 - Math.abs(r - 3) * 0.6 || R() < 0.1) continue; pa += `<path d="M${f1(x + 0.9)} ${f1(y - 0.95)}Q${f1(x - 1.3)} ${f1(y)} ${f1(x + 0.9)} ${f1(y + 0.95)}Q${f1(x + 0.3)} ${f1(y)} ${f1(x + 0.9)} ${f1(y - 0.95)}Z" fill="${["#4fd8d0", "#8ff0e2", "#3aa8d8", "#d8fff6"][Math.floor(R() * 4)]}" opacity="${f1(0.55 + R() * 0.45)}"/>`; }
    const bul = [[24, 20], [19, 25], [21, 31], [27, 14.4], [26, 36], [15, 19.6], [15.6, 33], [49, 8.6], [43, 10], [38, 9.4], [55, 41], [48, 42], [41, 40.6], [35, 40]];
    Z.K = K;
    D.zo_bettagal = (Z.defs = "<defs>" + deg("Zb2B", [[0, "#1a2452"], [0.5, "#26387a"], [1, "#1d2c62"]]) + deg("Zb2H", [[0, "#8a3a4a", 0], [0.3, "#a84a42", 0.5], [0.55, "#d8683e"], [1, "#f09a68"]], 1, 0) + cl("Zb2K", K) + iris("Zb2I", "#ffe9b0", "#e0a83a", "#4a2408") +
      deg("Zb2V", [[0, "#23459a"], [0.45, "#4cc4c6"], [0.75, "#ff9a6a"], [1, "#f0502e"]]) + `<radialGradient id="Zb2W" gradientUnits="userSpaceOnUse" cx="38" cy="27" r="27"><stop offset="0" stop-color="#1a2458"/><stop offset=".4" stop-color="#23459a"/><stop offset=".75" stop-color="#2a8cb4"/><stop offset="1" stop-color="#4cc4c6"/></radialGradient><radialGradient id="Zb2R" gradientUnits="userSpaceOnUse" cx="42" cy="26" r="42"><stop offset="0" stop-color="#3a4a9a"/><stop offset=".42" stop-color="#7ad8e0"/><stop offset=".62" stop-color="#ff9a6a"/><stop offset="1" stop-color="#f0502e"/></radialGradient></defs>`) +
      corps(
        P("queue", `<g class="zvTail" style="animation-duration:1.5s;transform-origin:100% 50%">${couronne("q", Q, 0.62, "url(#Zb2W)", "url(#Zb2R)", 0.72)}</g>`) +
        P("dors", `<g class="zvRip" style="animation-duration:2.2s;transform-origin:60% 100%">${couronne("d", Do, 0.6, "url(#Zb2W)", "url(#Zb2R)", 0.7)}</g>`) + P("anal", `<g class="zvRip" style="animation-duration:2.4s;animation-delay:.4s;transform-origin:60% 0">${couronne("a", An, 0.58, "url(#Zb2W)", "url(#Zb2R)", 0.74)}</g>`) +
        `<g fill="#d8fff6" opacity=".8">${bul.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.4 : 0.6}"/>`).join("")}</g>` +
        P("corps", `<path d="${K}" fill="url(#Zb2B)"/><g clip-path="url(#Zb2K)">${pa}<rect x="54" y="14" width="26" height="26" fill="url(#Zb2H)"/><path d="M32 30Q54 36.6 74 31V40H32Z" fill="#0e1638" opacity=".28"/><path d="M71 20.6Q75 21.6 77.6 24.4" stroke="#7a2a12" stroke-width=".6" fill="none" opacity=".5"/></g>` +
        `<path class="zvGill" d="M66 19.4Q62.4 26 65.4 33.4" stroke="#5a1c10" stroke-width=".9" fill="none" opacity=".7" stroke-linecap="round"/><path d="M67.4 30.6Q70 32 72.6 30.8" stroke="#8a2f16" stroke-width=".6" fill="none" opacity=".6" stroke-linecap="round"/>`) +
        P("ruban", `<g class="zvRip" style="animation-duration:2s;transform-origin:80% 0" ><path d="${ruban([[66, 33.4, 1], [64.4, 39.4, 1.1], [60.6, 45.6, 0.8], [54.6, 51.6, 0.2]], 8).d}" fill="url(#Zb2V)"/><path d="${ruban([[68.4, 33, 0.9], [68, 39, 0.95], [66, 45, 0.7], [62, 50.6, 0.2]], 8).d}" fill="url(#Zb2V)"/></g>`) +
        P("pec", pec("M63.6 26.4C59.4 24.8 55 25.8 52.6 29.2C55.6 32.6 60.4 32.8 63.8 30Z", "#7ad8e0", 0.4, "100% 50%").replace("/>", ' opacity=".62"/>') + rayons(63, 28.2, [[53.8, 28.4], [55, 30.6], [58, 31.8], [56.4, 26.4]], "#e6fffa", 0.7, 0.35)) +
        oeil(72, 23.6, 2.7, "Zb2I", "#2a0e06") +
        P("corps", `<path class="zvM" d="M78.4 25.4Q76.6 26.8 74.8 26.2" stroke="#5a1c10" stroke-width=".8" fill="none" stroke-linecap="round"/>`) +
        reflet(54, 19.4, 8, 0.9, -5, 0.35));
  }

  /* ---------- 59. Régalec : long ruban d'argent, crinière rouge d'un bout à l'autre, couronne de plumets ---------- */
  {
    const B = [[70, 13], [58, 5], [46, 12], [40, 22], [33, 33], [20, 27], [14, 38], [11, 43.4], [7, 47], [2, 47.6]];
    const P = []; for (let k = 0; k < 3; k++) { const [a, b, c, d] = B.slice(k * 3, k * 3 + 4); for (let i = k ? 1 : 0; i <= 16; i++) { const t = i / 16, u = 1 - t; P.push([0, 1].map((j) => u ** 3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t ** 3 * d[j])); } }
    const N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    const w = (i) => 5.2 * Math.pow(1 - i / (P.length - 1), 0.55) + 0.5, off = (k) => P.map((p, i) => [p[0] + N[i][0] * w(i) * k, p[1] + N[i][1] * w(i) * k]), L = (A) => A.map((p) => p.map(f1).join(" ")).join("L");
    /* côté dos = celui qui est en haut au départ */
    const s = N[4][1] < 0 ? 1 : -1, dos = off(s), ven = off(-s), K = "M" + L(dos) + "L" + L(ven.slice().reverse()) + "Z";
    const cr = P.map((p, i) => { const k = w(i) + 2.6 + (i % 2 ? 1.5 : 0) - i * 0.045; return [p[0] + N[i][0] * s * k, p[1] + N[i][1] * s * k]; });
    let ray = ""; for (let i = 2; i < P.length - 3; i += 1) ray += `M${dos[i].map(f1).join(" ")}L${cr[i].map(f1).join(" ")}`;
    const tac = P.filter((_, i) => i % 4 === 2 && i < 42).map((p, i) => { const a = P[Math.min(P.length - 1, P.indexOf(p) + 1)], an = (Math.atan2(a[1] - p[1], a[0] - p[0]) * 180) / Math.PI + 74; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="2.6" ry=".85" transform="rotate(${f1(an)} ${f1(p[0])} ${f1(p[1])})"/>`; }).join("");
    D.zo_regalec = "<defs>" + `<linearGradient id="ZreB" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="46" y2="46"><stop offset="0" stop-color="#eef6fb"/><stop offset=".5" stop-color="#b9ccdc"/><stop offset="1" stop-color="#8ea6c0"/></linearGradient>` + cl("ZreK", K) + iris("ZreI", "#fff", "#a8c4d8", "#2a3a50") + "</defs>" +
      corps(`<g class="zvRip" style="animation-duration:1.6s;transform-origin:50% 100%"><path d="M${L(dos.slice(1))}L${L(cr.slice(1).reverse())}Z" fill="#f0503c"/><path d="${ray}" stroke="#a8241a" stroke-width=".55" opacity=".55"/></g>` +
        `<g class="zvRip" style="animation-duration:2.4s;transform-origin:20% 100%"><g fill="none" stroke="#f0503c" stroke-linecap="round"><path d="M68 6.6Q64 -2 56 -6.6" stroke-width="1.5"/><path d="M70 6.4Q68 -3 61.4 -7" stroke-width="1.5"/><path d="M71.6 6.6Q72 -2 67.6 -7" stroke-width="1.5"/></g><g fill="#ff8a6a"><ellipse cx="55.6" cy="-6.4" rx="2.4" ry="1.5" transform="rotate(26 55.6 -6.4)"/><ellipse cx="61" cy="-6.6" rx="2.2" ry="1.4" transform="rotate(40 61 -6.6)"/><ellipse cx="67.4" cy="-6.4" rx="2" ry="1.3" transform="rotate(62 67.4 -6.4)"/></g></g>` +
        `<path d="${K}" fill="url(#ZreB)"/><g clip-path="url(#ZreK)"><g fill="#4a6a94" opacity=".55">${tac}</g><path d="M${L(off(s * 0.1))}" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6"/></g>` +
        /* tête */ `<path d="M64 6.6C70 4.4 77 7.4 80.6 12.4C81.6 14 81 16 79 16.8C75 19.4 69 20.6 64.6 18.4C62 15 62 9.6 64 6.6Z" fill="url(#ZreB)"/><path d="M64.6 8Q71 5.6 77.4 10.6" stroke="#7a94b4" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/><path class="zvGill" d="M65.4 9.4Q63.4 13.6 65.8 17.4" stroke="#5a7494" stroke-width=".9" fill="none"/><path class="zvM" d="M80.6 14.4Q77.6 15.6 75.4 14.6" stroke="#3a4a60" stroke-width=".9" fill="none" stroke-linecap="round"/>` +
        `<g class="zvRip" style="animation-duration:2.8s;transform-origin:100% 0"><path d="M66 18.4Q66 31 58 42.6" stroke="#f0503c" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M67.6 18.6Q70 32 65.6 45.4" stroke="#f0503c" stroke-width="1.1" fill="none" stroke-linecap="round"/><ellipse cx="57.4" cy="43.6" rx="1.4" ry="2.6" transform="rotate(32 57.4 43.6)" fill="#ff8a6a"/><ellipse cx="65.2" cy="46.6" rx="1.4" ry="2.6" transform="rotate(16 65.2 46.6)" fill="#ff8a6a"/></g>` + pec("M66.6 15C64 14.6 61.8 15.8 61 17.8C63.6 18.4 66 17.6 67.4 16.2Z", "#ff8a6a", 0.4, "100% 40%") + oeil(73.2, 11.6, 2.8, "ZreI", "#223048"));
  }

  /* ---------- 60. Bébé cachalot : même corps, queue refaite : le pédoncule se relève et la nageoire s'étale à plat, de gauche à droite ---------- */
  {
    const Z = (ZET.cachalot = { p: {} }), P = (k, s) => ((Z.p[k] = (Z.p[k] || "") + s), s);
    const K = "M80 14.6C80.6 9.4 74 6.8 63 7C47 7.4 33 11.4 23.4 17.4C19 20 16 19.4 13.6 16.4L8.4 19.6C10.6 26 15.4 31.4 21.4 34.8C25.4 37.2 29.6 39.4 34 40.4C46 42.6 60 42 69 38.4C72 37 74.6 36 76.6 34.6C80 32.4 80.4 24 80 14.6Z";
    /* deux lobes de part et d'autre du pédoncule, échancrure au milieu du bord arrière */
    const F = "M14.2 17.8C17.4 14.8 21 11.8 22.4 6.2C22.8 3.6 22.2 1.4 21 -.4C18.4 2.8 14.6 5.6 11.2 8.4C10 9.4 9 10.4 8.4 11.6C7.2 11.2 5.8 11.2 4.4 11.6C.8 12.4 -.8 14.6 -.4 19.6C-.2 22 .4 23.6 1.2 24.8C3.4 21.8 6.4 20.6 9.4 20.8Z";
    Z.K = K;
    D.zo_cachalot = (Z.defs = "<defs>" + deg("Zc2B", [[0, "#56667f"], [0.45, "#74869d"], [0.8, "#9aabbc"], [1, "#c4d0da"]]) + cl("Zc2K", K) + `<linearGradient id="Zc2T" gradientUnits="userSpaceOnUse" x1="3" y1="6" x2="14" y2="20"><stop offset="0" stop-color="#46566e"/><stop offset="1" stop-color="#66788f"/></linearGradient>` + iris("Zc2I", "#6a6a78", "#23232e", "#07070c") + "</defs>") +
      corps(P("machoire", `<path d="M42 38.4C46 43.6 56 45.4 66.6 41.4C70 40 71.4 37.4 70 36L46 35Z" fill="#dfe6ea"/><path d="M45 40.6Q56 44.4 67 39.8" stroke="#a8b6c2" stroke-width=".8" fill="none"/>`) +
        `<g class="zvRip" style="animation-duration:2.6s;transform-origin:12px 19px;transform-box:view-box"><path d="${F}" fill="url(#Zc2T)"/><path d="M13 16.4Q18.6 11 21 2.4M9.4 19Q4.8 18.4 1 22" stroke="#8a9bb0" stroke-width=".9" fill="none" opacity=".55" stroke-linecap="round"/><path d="M8.6 11.8Q9.6 14.6 11.4 17.4" stroke="#33425a" stroke-width=".6" fill="none" opacity=".5" stroke-linecap="round"/></g>` +
        P("corps", `<path d="M35 11.6C33 9.6 31 8.8 28.6 9C29.2 11 29 13 28.2 14.8Z" fill="#56667f"/><path d="${K}" fill="url(#Zc2B)"/><g clip-path="url(#Zc2K)"><path d="M10 17.6Q15 27 27 31Q40 36 52 36" stroke="#46566e" stroke-width="5" fill="none" opacity=".16"/><path d="M14 18.4Q19 21.6 25 18.4" stroke="#a9b9c8" stroke-width="1.1" fill="none" opacity=".45" stroke-linecap="round"/><g stroke="#46566e" stroke-width=".9" fill="none" opacity=".34" stroke-linecap="round"><path d="M24 23Q33 21.6 42 23"/><path d="M22.4 26.8Q33 25.8 45 27.6"/><path d="M25.6 30.8Q35 30.2 46 32"/><path d="M31 34.6Q38 34.6 45 36"/><path d="M29.6 19.2Q36 17.6 43 18.6"/><path d="M36 15.4Q42 14 47 14.8"/></g><path d="M58 34.4Q70 35 80.4 28V44H52Z" fill="#e8eef0" opacity=".5"/>${points([[70, 12, 1.1], [74, 16, 0.7], [66, 18, 0.8], [58, 11.6, 0.9], [76.6, 21, 0.9], [49, 12.4, 0.7]], "#eef4f8", 0.6)}</g>` +
        `<path class="zvM" d="M79 30.4Q68 36.4 53.4 32.4" stroke="#33425a" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M53.4 32.4Q51.4 31.6 50.8 29.8" stroke="#33425a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`) +
        P("pec", pec("M46 34.6C43 38.6 39 43.8 38.6 49C44 48.4 49.6 44 51.6 37.6Z", "#56667f", 1.6, "85% 5%") + `<path d="M46.6 36.6Q42.4 42 40.4 47.4M48.8 37.4Q46 42.4 43.6 46.4" stroke="#38465c" stroke-width=".6" fill="none" opacity=".5"/>`) +
        oeil(56.4, 26.4, 2.9, "Zc2I", "#2a3548") +
        P("corps", `<ellipse cx="52.6" cy="30.4" rx="2.6" ry="1.5" fill="#f0a0a8" opacity=".45"/><path d="M53 22.6Q56.4 20.8 60 22.8" stroke="#46566e" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".6"/>`) +
        reflet(62, 11, 11, 1.6, -3, 0.5) + `<path d="M72.6 8.8Q74.4 7.8 76 9.2" stroke="#33425a" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>`);
  }

  /* cadrage des cartes : le dessin tient en entier au-dessus du nom, comme les autres espèces [x, y, échelle] */
  const CAD = { zo_galaxie: [7.39, 2.42, 0.835], zo_ananas: [6.24, -0.3, 0.849], zo_urano: [1.2, -5.75, 0.961], zo_trompette: [7.93, -0.53, 0.839], zo_pieuvre: [6.49, 1.58, 0.847], zo_fleurdelise: [6.6, -1.42, 0.873], zo_dragonf: [11.56, 4.95, 0.794], zo_bettagal: [8.64, 2.08, 0.835], zo_regalec: [6.9, 4.93, 0.87], zo_cachalot: [6.45, 0.27, 0.915] };
  Object.assign(FSH, Object.fromEntries(Object.entries(D).map(([k, s]) => [k, () => (CAD[k] ? `<g transform="translate(${CAD[k][0]} ${CAD[k][1]}) scale(${CAD[k][2]})">${s}</g>` : s)])));
})();
