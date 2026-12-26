/* Sakura, niveaux 21 à 30 : le deuxième décor de chaque niveau (outils et réactions : decors-2.js).
   pelote = roule sur place ; bascule = le bambou bascule et fait « toc » (toute seule de temps en temps, sans bruit) ;
   hamac = vide, un vrai poisson du bassin vient y dormir (decors-2-hamac.js), se berce ; erable = des feuilles tombent ; carillon = chaque tube joue sa note, ailleurs toute la gamme ;
   koinobori = les carpes nagent plus fort ; theatre = l'ombre change (poisson, tortue, méduse, hippocampe) ;
   nuage = pluie, neige, soleil, arc-en-ciel ; glycine = grappes et pétales ; the = le panneau coulisse.
   Lanternes du hamac, du théâtre et de la maison de thé : allumées le soir (d2nuit, GLW). */
(() => {
  if (!window.AQD2) return;
  const { ton, ombre, blob } = AQPEINT,
    { TAU, f1, mix, NUIT, rng, path, cut, ell, inter, voile, grain, sol, bulles, etincs, poussiere, G, rrect, branche } = AQPEINT.O,
    { F, N, TOUCHER, H, son } = AQD2,
    { pts, halo, li, bille, lueur, herbe, poisson, crevette, VERT, BOIS, LAITON, CREME } = H;

  /* petite feuille d'érable : 5 pointes, r = taille, a = angle */
  const feuille = (x, y, r, a, c) => { const P = []; [[0, 1], [0.95, 0.86], [1.95, 0.62], [Math.PI, 0.3], [-1.95, 0.62], [-0.95, 0.86]].forEach(([d, l], i, T) => { const n = T[(i + 1) % 6], dn = n[0] <= d ? n[0] + TAU : n[0], m = (d + dn) / 2; P.push([x + Math.sin(a + d) * r * l, y - Math.cos(a + d) * r * l], [x + Math.sin(a + m) * r * 0.36, y - Math.cos(a + m) * r * 0.36]); }); return path(P, c); };

  /* théâtre : personnages en ombre, centrés en (62, 62) */
  const OMB = "#43302f",
    pois = (x, y, s, sens = 1) => `<path d="M${x + 11 * s * sens} ${y}Q${x} ${y - 8 * s} ${x - 9 * s * sens} ${y}L${x - 16 * s * sens} ${y - 6 * s}Q${x - 13.5 * s * sens} ${y} ${x - 16 * s * sens} ${y + 6 * s}L${x - 9 * s * sens} ${y}Q${x} ${y + 8 * s} ${x + 11 * s * sens} ${y}Z" fill="${OMB}" fill-opacity=".82"/><circle cx="${x + 6 * s * sens}" cy="${y - 1.4 * s}" r="${1.1 * s}" fill="#ffe3a6"/>`;
  const omb = (d, k = 1) => `<path d="${d}" fill="${OMB}" fill-opacity="${0.82 * k}"/>`,
    oeil = (x, y, r = 1.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe3a6"/>`;
  const SCENES = [
    pois(62, 62, 1.12),
    omb("M47 64Q49 51 62 51Q75 51 77 64Q62 69 47 64Z") + omb("M76 62Q78 55 84 56Q89 58 87 63Q83 66 76 65Z") + omb("M52 65Q46 74 38 75Q44 68 48 63ZM70 66Q72 76 80 78Q77 70 75 64ZM47 62L41 64L48 66Z") + oeil(84, 59.4) + `<path d="M55 63L58 54H66L69 63M58 58H66" stroke="#ffe3a6" stroke-width=".9" stroke-opacity=".6" fill="none"/>`,
    omb("M46 62Q46 46 62 46Q78 46 78 62Q74 65 70 62Q66 65 62 62Q58 65 54 62Q50 65 46 62Z") + `<path d="M51 64Q48 71 52 77M57 64Q60 72 56 80M62 64Q59 72 63 81M67 64Q70 72 67 79M73 64Q71 71 75 76" stroke="${OMB}" stroke-width="1.8" stroke-opacity=".7" fill="none" stroke-linecap="round"/>` + oeil(57, 57, 1.3) + oeil(67, 57, 1.3),
    omb("M58 47Q63 41 69 45Q71 48 78 50Q79 53 71 53Q70 57 72 62Q73 72 64 76Q56 79 55 72Q56 68 60 70Q60 74 64 71Q67 67 63 60Q58 54 58 47Z") + omb("M58 58Q51 58 52 65Q56 66 60 63Z", 0.8) + omb("M60 45L59 39L64 42L68 39L68 45Z") + oeil(67, 48),
  ];

  F.pelote = { vb: "0 0 120 84", w: 22, ar: 1.42 };
  N.pelote = () => {
    const t = ton("#e08c9c", -0.14), S = ell(50, 44, 32, 31, 0, 56), id = "d2czp"; let f = "";
    [[-0.5, 26], [0.6, 24], [1.5, 22]].forEach(([a, r], j) => { for (let k = -4; k <= 4; k++) { const u = k * 6.4; f += `<ellipse cx="50" cy="${44 + u}" rx="${f1(Math.sqrt(Math.max(4, 34 * 34 - u * u)))}" ry="${6 + j}" transform="rotate(${f1(a * 57)} 50 44)" fill="none" stroke="${[t.m, t.h, t.d][(k + 8 + j) % 3]}" stroke-width="1.5" stroke-opacity="${j === 2 ? 0.8 : 0.42}"/>`; } });
    return sol(50, 33, 77) + li("M70 72Q88 82 96 72Q102 62 92 62Q84 66 92 74Q104 82 118 76", t.m, 3) + li("M70 71.4Q88 81.4 96 71.4Q102 61.4 92 61.4Q84 65.4 92 73.4Q104 81.4 118 75.4", t.h, 1.1, 0.8) + G("dpt-d2rou", 50, 44, `<defs><clipPath id="${id}"><circle cx="50" cy="44" r="31.6"/></clipPath></defs>` + path(S, t.b) + `<g clip-path="url(#${id})">${f}</g>`) + voile(S, 0.22) + branche(26, 6, 66, 60, 2.6, ton("#c49668")).join("") + branche(76, 4, 38, 62, 2.6, ton("#b98a5c")).join("") + bille(25, 5, 4, ton("#5f97a0")) + bille(77, 3.4, 4, ton("#5f97a0")) + path(cut(S, 0, 1, 40), t.b, 0) + herbe(10, 78, 8, VERT(), 4) + poussiere(50, 78, 50);
  };

  F.bascule = { vb: "0 0 130 104", w: 28, ar: 1.25 };
  N.bascule = () => {
    const tp = ton("#8f9aa6"), tb = ton("#9fb565", -0.08), td = ton("#7d9150");
    const tube = (x, y, l, a, w, n) => { const nd = [...Array(n - 1)].map((_, k) => ombre(rrect(((k + 1) * l) / n - 1.2, -w * 0.58, 2.4, w * 1.16, 1), td, { ho: 0.6 })).join(""); return `<g transform="translate(${x} ${y}) rotate(${a})">${ombre(rrect(0, -w / 2, l, w, 1.2), tb, { ho: 0.5 })}${nd}${path([[l, -w / 2], [l + w * 0.6, -w / 2], [l, w / 2]], td.d, 0.7)}</g>`; };
    const R = rng(4); let gal = ""; for (let i = 0; i < 16; i++) { const x = 16 + i * 6.4, r = 4 + R() * 3; gal += ombre(blob(x, 97 - R() * 2, r, r * 0.6, i, 0.7, 18), i % 3 ? tp : ton("#a9a392"), { ho: 0.5 }); }
    return sol(66, 56, 100) + ombre(blob(46, 86, 25, 14, 1.4, 0.8, 40), tp, { ho: 0.5 }) + path(ell(46, 77, 19, 5), "#2f5a6c") + path(ell(46, 76.6, 17, 4), "#8fd0dc", 0.7) + `<g class="dpr-lum">${path(ell(42, 76, 7, 1.4), "#fff", 0.5)}</g>` + tube(105, 98, 72, -90, 10, 4) + tube(110, 34, 30, 172, 7, 2) + li("M81 39Q79 45 79 52", "#cdeef5", 2.4, 0.8) + ombre(rrect(70, 60, 4.6, 38, 1.4), tb, { ho: 0.5 }) + ombre(rrect(82, 60, 4.6, 38, 1.4), tb, { ho: 0.5 }) + G("dpr-d2bas", 78, 63, G("dpt-d2bas", 78, 63, tube(98, 54, 62, 160, 10, 3))) + bille(78, 63, 2.4, ton("#c49668")) + G("dpt-d2por", 46, 74, li("M36 70L34 62M46 68V60M55 70L58 63", "#e6f8fc", 1.8)) + gal + G("dpr-sw", 116, 96, [[0, -26, 6], [3, -20, 10], [-3, -18, -4]].map(([d, h, p]) => path(pts(`M${115 + d} 98Q${115 + d + p * 0.2} ${98 + h * 0.6} ${115 + d + p} ${98 + h}Q${119 + d + p * 0.3} ${98 + h * 0.5} ${118 + d} 98Z`, 18), VERT().b)).join("")) + herbe(10, 100, 10, VERT(), 5) + bulles("dpt-b", [[40, 72, 2, -3, -22, 0.6], [50, 72, 1.6, 4, -26, 0.75]]);
  };

  F.hamac = { vb: "0 0 150 96", w: 40, ar: 1.56 };
  /* devant de la toile du hamac : dessiné ici, et recopié au-dessus du dormeur pendant sa sieste (decors-2-hamac.js) */
  const TOILE = () => {
    const tc = ton("#e2a08a", -0.12), cr = CREME();
    return ombre(pts("M27 34Q38 47 75 51Q112 47 123 34Q112 76 75 78Q38 76 27 34Z", 70), tc, { ho: 0.35 }) + li("M31 43Q42 58 75 62Q108 58 119 43", cr.b, 3, 0.9) + li("M37 54Q48 67 75 70Q102 67 113 54", ton("#6fa9b0", -0.1).b, 2.6, 0.9) + [44, 54, 64, 75, 86, 96, 106].map((x) => li(`M${x} ${f1(77 - Math.abs(x - 75) ** 1.7 * 0.034)}v5`, cr.b, 1.3)).join("");
  };
  AQD2.toile = TOILE;
  N.hamac = () => {
    const tb = ton("#9fb565", -0.08), tc = ton("#e2a08a", -0.12), cr = CREME(), fr = pts("M27 34Q75 46 123 34Q112 47 75 51Q38 47 27 34Z", 60);
    const pot = (x, s) => ombre([[x - 3.4, 92], [x + 3.4, 92], [x + 2.6 + 3 * s, 12], [x - 2.6 + 3 * s, 12]], tb, { ho: 0.6 }) + [30, 52, 74].map((y) => ombre(rrect(x - 4 + ((92 - y) / 80) * 3 * s, y, 8, 2.4, 1), ton("#7d9150"), { ho: 0.6 })).join("");
    return sol(20, 14, 93) + sol(130, 14, 93) + sol(75, 34, 93) + pot(18, -1) + pot(132, 1) + G("dpt-d2ber", 75, 20, G("dpr-d2mas", 75, 20, li("M16 25L30 38M16 25L28 34M134 25L120 38M134 25L122 34", "#8a6f52", 1.4) + path(fr, tc.d) + ombre(pts("M112 41Q98 35 86 42Q91 51 106 49Z", 24), cr, { ho: 0.7 }) + TOILE() + `<circle class="d2lit" cx="75" cy="44" r="0"/>`)) + `<g class="d2fix"/><g class="d2dod"><g class="dpr-d2zzz"><path d="M94 26h6l-6 7h6M104 14h8l-8 9h8" stroke="#fff" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-opacity=".85"/></g></g>` + G("dpr-lan", 132, 14, li("M134 12V4H142V9", "#8a6f52", 1.4) + `<g class="d2nuit"><g class="dpr-lum">${halo(142, 14, 18, 18, "#ffd68c", 0.05)}</g></g>` + ombre(ell(142, 14, 4, 4.8), ton("#f0b06c", -0.2), { ho: 0.7 }) + `<ellipse class="d2nuit" cx="142" cy="14" rx="2.8" ry="3.6" fill="#ffe7a6"/>`) + herbe(8, 93, 10, VERT(), 5) + herbe(143, 93, 9, ton("#7cb173"), 4) + ombre(blob(118, 92, 6, 3.4, 1, 0.7, 20), ton("#8f9aa6"), {});
  };

  F.erable = { vb: "0 0 140 124", w: 30, ar: 1.13 };
  N.erable = () => {
    const tw = ton("#7d5f52", -0.02), tp = ton("#5f86a8", -0.02), bo = ton("#8a6148"), mo = ton("#7fa565"), C = [ton("#b8473f", 0.02), ton("#d2604a", -0.04), ton("#e58a55", -0.08)], R = rng(21); C[0].h = "#d9594a"; C[1].h = "#ee7a55"; C[2].h = "#f6a765";
    const masse = (x, y, r, k, i) => { let g = ombre(blob(x, y, r, r * 0.5, i, 0.95, 40), C[k], { ho: 0.45 }); const n = Math.round(r * 1.5); for (let j = 0; j < n; j++) { const a = (j / n) * TAU + R() * 0.3, q = r * (0.62 + R() * 0.42), t = C[(k + (R() < 0.35 ? 1 : 0)) % 3]; g += feuille(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.52, 4.2 + R() * 1.6, R() * TAU, Math.sin(a) < 0 ? t.h : t.b); } for (let j = 0; j < r * 0.7; j++) { const a = R() * TAU, q = Math.sqrt(R()) * r * 0.62; g += feuille(x + Math.cos(a) * q, y - r * 0.06 + Math.sin(a) * q * 0.44, 3.8 + R() * 1.4, R() * TAU, C[Math.min(2, k + 1)][j % 2 ? "h" : "m"]); } return G("dpr-sw", 70, 98, g, `animation-duration:${f1(4.8 + i * 0.5)}s`); };
    const tr = pts("M54 98Q60 92 57 82Q52 70 66 62Q80 55 74 44Q71 37 76 30L81 32Q79 38 83 45Q88 60 74 68Q66 74 70 84Q73 92 82 98Z", 70);
    const tomb = [[40, 62, -10, 34, 0.1], [92, 58, 12, 36, 0.3], [70, 40, -4, 50, 0.5], [112, 66, 6, 30, 0.2], [24, 66, 5, 32, 0.45]].map(([x, y, dx, dy, d], i) => `<g style="--dx:${dx}px;--dy:${dy}px;animation-delay:${d}s">${feuille(x, y, 4.6, i, C[i % 3].h)}</g>`).join("");
    return sol(70, 40, 119) +
      branche(62, 66, 34, 56, 5, tw).join("") + branche(80, 54, 108, 50, 4.6, tw).join("") + branche(78, 40, 58, 26, 3.6, tw).join("") + ombre(tr, tw, { ho: 0.5 }) + li("M62 95Q64 86 61 78Q60 70 72 63M78 58Q82 50 78 42M72 94Q67 88 67 80", tw.d, 1.1, 0.5) +
      masse(106, 48, 24, 0, 1) + masse(32, 54, 24, 1, 2) + masse(54, 26, 19, 0, 3) + masse(82, 22, 22, 1, 4) +
      ombre(blob(68, 99, 36, 5, 2, 0.8, 44), mo, { ho: 0.6 }) + ombre(blob(96, 97, 8, 5, 1, 0.8, 22), ton("#93a0aa"), { ho: 0.5 }) +
      ombre(pts("M29 100H111L104 111Q70 116 36 111Z", 50), tp, { ho: 0.55 }) + ombre(rrect(26, 98, 88, 5, 2.2), tp, { ho: 0.7 }) + li("M44 107Q57 110 70 110T96 107", ton("#d8e6ee").b, 1.2, 0.55) +
      ombre(rrect(33, 113, 74, 3.4, 1), bo, { ho: 0.6 }) + ombre(rrect(38, 116, 7, 5, 1), bo, { ho: 0.5 }) + ombre(rrect(95, 116, 7, 5, 1), bo, { ho: 0.5 }) +
      feuille(20, 119, 4.2, 1.2, C[1].m) + feuille(120, 120, 4.6, 2.4, C[2].m) + feuille(113, 117, 3.4, 0.4, C[0].h) + `<g class="dpt-b">${tomb}</g>`;
  };

  F.carillon = { vb: "0 0 104 118", w: 22, ar: 0.88 };
  N.carillon = () => {
    const tw = ton("#9a5f42"), tl = LAITON(), C = ["#f3a7ae", "#f7cd8d", "#b9e0a6", "#9ad8df", "#a9b6f0", "#d6b0ea"], L = [58, 50, 43, 37, 32, 28];
    return sol(52, 34, 113) + [[20, 1], [84, -1]].map(([x, s]) => ombre([[x - 5 * s, 110], [x + 1 * s, 110], [x + 5 * s, 14], [x + 1 * s, 14]], tw, { ho: 0.6 })).join("") + ombre(blob(17, 110, 9, 4, 1, 0.7, 22), ton("#8f9aa6"), {}) + ombre(blob(86, 110, 9, 4, 2, 0.7, 22), ton("#8f9aa6"), {}) + ombre(pts("M8 14Q52 2 96 14Q98 18 94 19Q52 9 10 19Q6 18 8 14Z", 44), tw, { ho: 0.7 }) + ombre(rrect(18, 22, 68, 4, 1.6), tw, { ho: 0.6 }) + C.map((c, i) => { const x = 28 + i * 9.6, h = L[i], t = ton(c, -0.24); return G("dpt-d2car", x, 24, G("dpr-d2car", x, 24, `<g class="d2tou" data-k="${i}" style="transform-origin:${f1(x)}px 24px">` + li(`M${x} 26V33`, "#d8c39a", 0.8) + `<g fill-opacity=".85">${ombre(rrect(x - 3, 33, 6, h, 2.6), t, { ho: 0.7 })}</g>` + path(rrect(x - 2, 36, 1.3, h - 8, 0.6), "#fff", 0.65) + path(ell(x, 33.6, 3, 1), "#fff", 0.6) + "</g>", `animation-delay:-${f1(i * 0.7)}s`), `animation-delay:${f1(i * 0.12)}s`); }).join("") + G("dpr-lan", 52, 24, li("M52 26V96", "#d8c39a", 0.8) + bille(52, 76, 3.6, tw) + path(pts("M52 92Q60 98 58 108Q52 104 46 108Q44 98 52 92Z", 30), ton("#efe3cc", -0.14).b) + li("M52 94V104", "#b7a582", 0.8)) + bille(52, 10, 3.4, tl) + herbe(98, 113, 9, VERT(), 4) + bulles("dpt-b", [[34, 90, 1.8, -4, -26, 0.2], [66, 74, 1.6, 4, -26, 0.5]]) + etincs([[28, 60, 3, 0.1], [47, 56, 3, 0.35], [76, 46, 3, 0.6]]);
  };

  F.koinobori = { vb: "0 0 130 134", w: 28, ar: 0.97 };
  N.koinobori = () => {
    const tb = ton("#9fb565", -0.08), tl = LAITON();
    const carpe = (y, s, c, c2, d) => { const t = ton(c, -0.14), m = (P) => P.map(([a, b]) => [25 + a * s, y + b * s]), corps = m(pts("M0 -9Q30 -13 52 -8Q66 -5 76 -6L90 -14Q86 -2 92 10L76 5Q64 8 50 9Q26 13 0 9Z", 70)), id = "d2ckb" + d; let ec = ""; for (let i = 0; i < 7; i++) for (let j = -1; j <= 1; j++) { const [x, yy] = m([[24 + i * 7.4 + (j ? 0 : 3.6), j * 6]])[0]; ec += `<path d="M${f1(x - 3 * s)} ${f1(yy - 3.4 * s)}A${f1(3.6 * s)} ${f1(3.6 * s)} 0 0 1 ${f1(x - 3 * s)} ${f1(yy + 3.4 * s)}" stroke="${t.h}" stroke-width="${f1(1.1 * s)}" fill="none" stroke-opacity=".75" transform="rotate(180 ${f1(x)} ${f1(yy)})"/>`; }
      return G("dpt-d2koi", 25, y, G("dpr-d2koi", 25, y, `<defs><clipPath id="${id}"><path d="M${corps.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z"/></clipPath></defs>` + ombre(corps, t, { ho: 0.4 }) + `<g clip-path="url(#${id})">${ec}${path(m(pts("M0 -12H14Q18 0 14 12H0Z", 24)), ton("#fff3e2", -0.18).b)}</g>` + path(m(pts("M30 9Q34 20 44 18Q42 12 40 9Z", 20)), ton(c2, -0.1).b) + path(m(pts("M34 -11Q42 -20 54 -14Q50 -10 48 -9Z", 20)), ton(c2, -0.1).b) + `<circle cx="${f1(25 + 8 * s)}" cy="${f1(y - 2 * s)}" r="${f1(3.6 * s)}" fill="#fff"/><circle cx="${f1(25 + 8.4 * s)}" cy="${f1(y - 2 * s)}" r="${f1(2.2 * s)}" fill="#1b2633"/>` + ombre(ell(25, y, 2.6 * s, 9 * s), ton("#fff3e2", -0.14), { ho: 0.6 }) + path(ell(25, y, 1.3 * s, 6.6 * s), t.d), `animation-delay:-${d}s`)); };
    return sol(30, 24, 130) + ombre(rrect(18, 8, 5, 121, 2), tb, { ho: 0.6 }) + [34, 62, 90, 112].map((y) => ombre(rrect(17, y, 7, 2.6, 1), ton("#7d9150"), { ho: 0.6 })).join("") + bille(20.5, 6, 4.6, tl) + li("M20 18L25 24M20 46L25 54M20 76L25 82", "#e9dcc0", 1) + carpe(26, 1.08, "#3f5f8a", "#6f93bf", 0) + carpe(56, 0.96, "#dc6a5c", "#f0a08c", 1) + carpe(83, 0.76, "#e2b04a", "#f5d68e", 2) + ombre(blob(22, 126, 17, 6, 1, 0.7, 34), ton("#8f9aa6"), { ho: 0.5 }) + herbe(44, 130, 9, VERT(), 5) + bulles("dpt-b", [[118, 24, 2, 8, -14, 0.2], [108, 56, 1.8, 10, -16, 0.35]]);
  };

  F.theatre = { w: 32, ar: 1.12, vb: "0 0 130 116" };
  N.theatre = () => {
    const tb = ton("#8a5a44"), tb2 = ton("#6b4638"), tr = ton("#b9564e", -0.06), tl = LAITON(), E = rrect(24, 40, 82, 50, 1.5), id = "d2cth", o = OMB;
    const toit = pts("M4 34Q22 30 34 14Q65 9 96 14Q108 30 126 34Q124 40 116 39H14Q6 40 4 34Z", 90);
    const ride = (x, sens) => { const P = pts(`M${x} 40H${x + 15 * sens}Q${x + 13 * sens} 58 ${x + 5 * sens} 66L${x + 6.5 * sens} 90H${x}Z`, 50); return ombre(P, tr, { ho: 0.4 }) + li(`M${x + 5 * sens} 41Q${x + 5 * sens} 56 ${x + 2.4 * sens} 65M${x + 10 * sens} 41Q${x + 9 * sens} 54 ${x + 4 * sens} 65M${x + 3 * sens} 68V89`, tr.d, 0.9, 0.5) + ombre(rrect(Math.min(x, x + 7 * sens), 64.6, 7, 2.8, 1.2), tl, { ho: 0.7 }); };
    return (
      sol(65, 54, 111) + ombre(rrect(10, 100, 110, 10, 2), tb2, { ho: 0.45 }) + ombre(rrect(17, 92, 96, 9.4, 1.6), tb, { ho: 0.5 }) + [[30], [50], [80], [100]].map(([x]) => path(ell(x, 105, 4.6, 1.5), tl.b, 0.8)).join("") +
      ombre(rrect(18, 36, 94, 58, 2), tb2, { ho: 0.3 }) + `<g class="dpr-lum">${lueur(65, 64, 40, "#ffcf87", 0.06)}</g>` + path(E, "#f3cd8d") + `<clipPath id="${id}"><path d="M24 40H106V90H24Z"/></clipPath><g clip-path="url(#${id})">${path(ell(65, 62, 38, 25), "#fbe2ae", 0.8)}${path(ell(65, 60, 22, 15), "#fff3d0", 0.8)}` +
      `<circle cx="82" cy="53" r="6.4" fill="#fffaf0" fill-opacity=".9"/>` + path(pts("M20 92V84Q34 76 48 83Q62 88 74 81Q92 73 110 84V92Z", 50), o, 0.78) + [[40, 84, 22, 5], [44, 85, 15, 7], [94, 82, 24, -5], [89, 82, 16, -7]].map(([x, y, h, p]) => G("dpr-sw", x, y, path(pts(`M${x - 1.6} ${y}Q${x - 3} ${y - h * 0.5} ${x + p} ${y - h}Q${x + 2.4} ${y - h * 0.45} ${x + 1.6} ${y}Z`, 22), o, 0.8))).join("") +
      `<g class="dpr-d2the"><g class="dpt-d2the" style="transform-origin:62px 62px"><g class="d2sce">${SCENES[0]}</g></g></g><g class="dpr-d2the" style="animation-delay:-3s;animation-duration:9s">${pois(52, 74, 0.55)}${pois(66, 76, 0.45)}</g></g>` + ride(24, 1) + ride(106, -1) +
      ombre(rrect(18, 36, 6, 58, 1.4), tb, { ho: 0.5 }) + ombre(rrect(106, 36, 6, 58, 1.4), tb, { ho: 0.5 }) + ombre(rrect(18, 36, 94, 5, 1.4), tb, { ho: 0.6 }) + ombre(toit, ton("#5b6f86"), { ho: 0.4 }) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => li(`M${39 + k * 6.5} 14.6L${22 + k * 10.75} 36.4`, ton("#5b6f86").d, 0.9, 0.4)).join("") + ombre(rrect(33, 9.6, 64, 5, 2.4), ton("#46586e"), { ho: 0.6 }) + li("M6 34.6Q14 38.4 24 37.6H106Q116 38.4 124 34.6", tl.b, 1.5, 0.9) +
      [[11, 39], [119, 39]].map(([x, y], i) => G("dpr-lan", x, y, li(`M${x} ${y}v5`, "#5c4a3f", 0.8) + `<g class="d2nuit"><g class="dpr-lum">${halo(x, y + 10, 18, 18, "#ffd68c", 0.05)}</g></g>` + ombre(ell(x, y + 10, 4.6, 5.4), ton("#e88f62", -0.16), { ho: 0.7 }) + `<ellipse class="d2nuit" cx="${x}" cy="${y + 10}" rx="3.2" ry="4" fill="#ffdf9a"/>` + path(rrect(x - 2.4, y + 3.8, 4.8, 1.6, 0.6), tb2.d) + path(rrect(x - 2.4, y + 14.6, 4.8, 1.6, 0.6), tb2.d), `animation-delay:-${i * 2}s`)).join("") + herbe(8, 110, 8, VERT(), 4) + herbe(123, 110, 6, ton("#7cb173"), 3)
    );
  };

  F.nuage = { w: 19, ar: 0.72, vb: "0 0 80 111" };
  N.nuage = () => {
    const V = pts("M31 22V30C31 36 10 40 10 58V96Q10 104 18 104H62Q70 104 70 96V58C70 40 49 36 49 30V22Z", 110), I = pts("M33.6 24V31C33.6 38 13 42 13 59V95Q13 101 19 101H61Q67 101 67 95V59C67 42 46.4 38 46.4 31V24Z", 110), id = "d2cnu";
    const tn = ton("#ffffff", -0.2), tv = ton("#7cb173", -0.1), tl = ton("#c39a6c"), tm = ton("#d9776a", -0.1);
    const nua = [[27, 58, 8], [36, 52, 10.5], [47, 54, 9], [54, 60, 6.6], [22, 62, 5.6]], base = path(rrect(17, 58, 43, 9.4, 4.6), tn.b);
    const arcs = ["#e58a86", "#f2c879", "#f4e79c", "#8fce9d", "#83bfe6"].map((c, i) => `<path d="M${19 + i * 2} 96A${22 - i * 2} ${22 - i * 2} 0 0 1 ${63 - i * 2} 96" stroke="${c}" stroke-width="2.1" fill="none" stroke-opacity=".85"/>`).join("");
    const pluie = [[25, 0], [31, 0.5], [37, 0.2], [43, 0.8], [49, 0.35], [55, 0.65]].map(([x, d]) => `<g style="animation-delay:-${d}s"><path d="M${x} 70l-1.2 4.4" stroke="#d5efff" stroke-width="1.3" stroke-linecap="round"/></g>`).join("");
    const neige = [[24, 0], [30, 1.4], [36, 0.6], [42, 2.1], [48, 1], [54, 2.6], [33, 2.9], [51, 0.3]].map(([x, d], i) => `<g style="animation-delay:-${d}s"><circle cx="${x}" cy="70" r="${i % 3 ? 1.3 : 1.7}" fill="#fff"/></g>`).join("");
    const soleil = path(ell(55, 50, 7.4, 7.4, 0, 28), "#ffe08a") + path(ell(53, 48, 4, 3.4), "#fff3c4", 0.8) + halo(55, 50, 18, 18, "#ffe39a", 0.05);
    return (
      sol(40, 31, 105) + path(V, "#d6eef8", 0.34) + `<defs><clipPath id="${id}"><path d="M${I.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z"/></clipPath></defs><g clip-path="url(#${id})">${path(I, "#8fc7e6", 0.75)}${path(ell(40, 104, 44, 30), "#cfeaf2", 0.55)}<g class="d2m0"><g class="dpr-d2arc">${arcs}</g></g><g class="d2m3">${arcs}</g><g class="d2m2">${soleil}</g>${ombre(blob(26, 104, 26, 14, 1, 1, 40), ton("#5f9c69"), { ho: 0.3 })}${ombre(blob(56, 105, 24, 12, 2, 1, 40), tv, { ho: 0.45 })}` +
      ombre(rrect(50, 88.4, 7, 5.6, 0.4), CREME(), { ho: 0.5 }) + ombre([[48.8, 89], [53.5, 84.4], [58.2, 89]], tm, { ho: 0.5 }) + `<rect x="52.4" y="90.4" width="2" height="3.6" fill="${BOIS().d}"/>` + ombre(blob(29, 87.6, 3.4, 4.4, 1, 1, 18), VERT(), { ho: 0.5 }) + `<rect x="28.4" y="90.6" width="1.4" height="3.4" fill="${BOIS().m}"/><g class="d2m0"><g class="dpr-d2plu">${pluie}</g></g><g class="d2m1"><g class="dpr-d2nei">${neige}</g>${path(ell(26, 91.4, 13, 2), "#fff", 0.75) + path(ell(56, 94, 12, 1.8), "#fff", 0.7)}</g></g>` +
      G("dpr-d2nua", 40, 58, G("dpt-d2nua", 40, 58, base + nua.map(([x, y, r]) => path(ell(x, y, r, r * 0.94, 0, 26), tn.b)).join("") + path(inter(rrect(18, 60, 41, 7.4, 3.6), ell(46, 70, 26, 8)), tn.m, 0.4) + nua.slice(0, 4).map(([x, y, r]) => path(ell(x - r * 0.2, y - r * 0.3, r * 0.6, r * 0.45, -0.3), "#fff", 0.75)).join(""))) +
      path(pts("M16 60Q15.4 50 24 44Q19 54 19.6 66V90Q16 88 16 82Z", 36), "#fff", 0.42) + path(pts("M64 92Q65 78 64.4 66Q61.6 80 61.6 92Z", 20), "#fff", 0.25) + ombre(rrect(29, 19.6, 22, 4.4, 2), ton("#d6eef8", -0.1), { ho: 0.7 }) + ombre([[32.6, 20], [47.4, 20], [48.8, 8], [31.2, 8]], tl, { ho: 0.55 }) + grain([[33, 20], [47, 20], [48, 9], [32, 9]], tl, 12, 5, 0.8) + path(ell(40, 8, 8.8, 1.7), tl.h) +
      li("M31 31Q40 34.6 49 31", ton("#b88a5a").b, 1.7) + li("M42 33L46 41", ton("#b88a5a").b, 0.9) + ombre(pts("M43 41L50 39.6L52 48L45 49.6Z", 20), CREME(), { ho: 0.5 }) + herbe(9, 104, 7, VERT(), 3) + poussiere(40, 104, 40) + etincs([[24, 48, 2.6, 0.2], [58, 72, 2.2, 0.4]])
    );
  };

  F.glycine = { vb: "0 0 150 130", w: 32, ar: 1.15 };
  N.glycine = () => {
    const bo = ton("#8f6a50"), tw = ton("#86705f"), V = [VERT(), ton("#86b56a", 0.02)], C = [ton("#8f78c8", -0.08), ton("#ab93dc", -0.12), ton("#c9b4ec", -0.16)]; V[0].h = "#86b878"; V[1].h = "#a5cf80";
    /* grappe : fleurs en coussinets, de plus en plus petites et pâles vers la pointe */
    const gr = (x, y, l, w, i) => { let g = li(`M${x} ${y - 4}V${y + l}`, V[0].b, 1.2); const n = Math.round(l / 4.2); for (let r = n; r >= 0; r--) { const u = r / n, W = w * Math.pow(1 - u, 0.62) + 1, q = Math.max(1, Math.round(W / 3.1)); for (let j = 0; j < q; j++) { const X = x + (q === 1 ? 0 : (j / (q - 1) - 0.5) * W * 1.5) + (r % 2 ? 0.8 : -0.8), Y = y + u * l + Math.abs(j - (q - 1) / 2) * -0.8, t = C[Math.min(2, Math.floor(u * 1.7 + ((j + r + i) % 3) * 0.5))], s = 3.3 - u * 1.3; g += path(ell(X, Y, s, s * 0.86, 0, 14), t.b) + path(ell(X - s * 0.2, Y - s * 0.28, s * 0.62, s * 0.44, -0.4, 10), t.h, 0.9) + (r % 2 && j % 2 ? `<circle cx="${f1(X)}" cy="${f1(Y + s * 0.3)}" r=".7" fill="#fbe7a6"/>` : ""); } } return G("dpt-d2car", x, y - 4, G("dpr-lan", x, y - 4, g, `animation-delay:-${f1(i * 0.6)}s;animation-duration:${f1(4 + (i % 3) * 0.6)}s`), `animation-delay:${f1(i * 0.08)}s`); };
    const fe = (x, y, a, i) => { let o = ""; const c = Math.cos(a), s = Math.sin(a); for (let k = 1; k <= 3; k++) for (const d of [-1, 1]) { const b = a + d * 0.95, X = x + c * k * 4.4, Y = y + s * k * 4.4; o += path(ell(X + Math.cos(b) * 3.4, Y + Math.sin(b) * 3.4, 4, 1.7, b, 12), V[(k + i) % 2][d < 0 ? "h" : "m"]); } return G("dpr-sw2", x, y, o + path(ell(x + c * 17, y + s * 17, 4, 1.7, a, 12), V[i % 2].h), `animation-delay:-${f1(i * 0.5)}s`); };
    const pot = (x) => ombre(blob(x, 124, 9, 4.6, x, 0.8, 24), ton("#8f9aa6"), { ho: 0.5 }) + ombre(rrect(x - 3.4, 32, 6.8, 92, 1), bo, { ho: 0.42 }) + li(`M${x - 0.8} 44V74M${x + 1} 82V112`, bo.d, 0.9, 0.4);
    const F1 = [[12, 26, 2.8], [30, 20, -2.3], [44, 23, -1], [58, 19, -2], [74, 22, -1.2], [90, 18, -2.2], [104, 22, -0.8], [120, 19, -1.7], [136, 25, 0.3], [24, 34, 2.4], [52, 35, 0.8], [83, 35, 2.2], [112, 35, 0.7], [128, 34, 0.4], [38, 34, 1.9], [98, 34, 1.3], [66, 34, 1.6]];
    const pet = [[34, 70, -5, 40, 0.1], [66, 84, 6, 34, 0.3], [96, 76, -4, 38, 0.2], [116, 66, 7, 44, 0.5], [52, 62, 4, 46, 0.45]].map(([x, y, dx, dy, d], i) => `<g style="--dx:${dx}px;--dy:${dy}px;animation-delay:${d}s">${path(ell(x, y, 2.6, 1.6, i, 12), C[i % 3].h)}</g>`).join("");
    return sol(75, 58, 126) + pot(28) + pot(122) +
      li("M118 124Q108 104 122 90T120 60T126 34Q118 24 100 27T62 25T22 28", tw.d, 5) + li("M117.4 124Q107.4 104 121.4 90T119.4 60T125.4 33.4Q118 23.4 100 26.4T62 24.4T22 27.4", tw.b, 3) + li("M124 122Q132 108 118 98T128 72T120 44", tw.m, 2.2) +
      ombre(rrect(8, 28, 134, 5.6, 1.4), bo, { ho: 0.6 }) + [22, 44, 66, 88, 110, 130].map((x) => ombre(rrect(x - 2.4, 23, 4.8, 7, 1), bo, { ho: 0.6 })).join("") +
      F1.slice(0, 9).map(([x, y, a], i) => fe(x, y, a, i)).join("") +
      gr(42, 40, 44, 11, 0) + gr(75, 40, 56, 13, 1) + gr(106, 40, 40, 10, 2) + gr(16, 38, 28, 8, 3) + gr(59, 38, 32, 9, 4) + gr(91, 38, 34, 9, 5) + gr(135, 38, 30, 8, 6) +
      F1.slice(9).map(([x, y, a], i) => fe(x, y, a, i)).join("") +
      herbe(40, 126, 9, V[0], 5) + herbe(110, 126, 8, V[1], 4) + path(ell(60, 125, 2.6, 1.3, 0.2), C[2].b) + path(ell(84, 126.6, 2.4, 1.2, -0.3), C[1].b) + path(ell(72, 124.4, 2, 1, 0.5), C[2].m) + `<g class="dpt-b">${pet}</g>`;
  };

  F.the = { vb: "0 0 160 124", w: 40, ar: 1.29 };
  N.the = () => {
    const tw = ton("#8a5a44"), td = ton("#5f4038"), tt = ton("#4d6478"), tm = CREME(), tl = LAITON(), tv = ton("#8fb56f", -0.08);
    const pan = (x, w) => path(rrect(x, 52, w, 44, 0.6), "#fbe3b4", 0.95) + path(cut(rrect(x, 52, w, 44, 0.6), 0, 1, 74), "#eec389", 0.5) + [1, 2].map((k) => li(`M${x + (w * k) / 3} 52V96`, td.b, 1.1)).join("") + [63, 74, 85].map((y) => li(`M${x} ${y}H${x + w}`, td.b, 1.1)).join("") + li(`M${x} 52H${x + w}V96H${x}Z`, td.b, 2);
    const tort = G("dpt-d2cli", 82, 94, ombre(pts("M66 94Q66 78 82 78Q98 78 98 94Z", 34), ton("#7f9f5c", -0.06), { ho: 0.6 }) + li("M74 92L78 82H87L91 92M78 86H87", ton("#7f9f5c").d, 1, 0.5) + ombre(ell(70, 76, 6.4, 6, 0, 26), tv, { ho: 0.6 }) + li("M71 82Q72 86 75 87", tv.b, 5) + ombre(ell(70, 76, 6.4, 6, 0, 26), tv, { ho: 0.6 }) + li("M66.4 76q1.6 1.4 3.2 0", "#1b2633", 1.1) + ombre(pts("M58 74Q68 60 82 73Q70 76 58 74Z", 26), ton("#dcb45e", -0.06), { ho: 0.6 }) + li("M72 90Q62 90 58 86", tv.b, 3.4));
    return sol(80, 66, 119) + [30, 62, 98, 130].map((x) => ombre(rrect(x - 3, 98, 6, 19, 1), td, {})).join("") + path(rrect(28, 46, 104, 52, 0.6), td.d) + path(rrect(56, 50, 48, 48, 0.4), "#7a5038", 0.9) + `<g class="dpr-lum">${halo(80, 72, 26, 24, "#ffd98f", 0.05)}</g>` + pan(30, 26) + G("dpt-d2pan", 104, 74, pan(104, 26)) + tort + li("M50 86.4h9", td.b, 0) + ombre(rrect(47, 92, 26, 3, 1), td, { ho: 0.6 }) + ombre(pts("M49 92Q46 84 52 82H60Q66 84 63 92Z", 28), ton("#4a5a6c"), { ho: 0.6 }) + li("M52 82Q56 74 60 82", ton("#4a5a6c").b, 1.4) + bille(56, 81, 1.4, tl) + `<g class="dpr-lum">${li("M55 72Q52 68 55 64Q58 60 55 56", "#fff", 1.4, 0.55)}</g>` + ombre(pts("M67 88H73Q73 92 70 92Q67 92 67 88Z", 14), ton("#9ac0a8", -0.1), { ho: 0.7 }) +
      ombre(rrect(18, 95, 124, 5, 1.4), tw, { ho: 0.6 }) + ombre(rrect(60, 101, 40, 5, 1.4), tw, { ho: 0.6 }) + ombre(rrect(56, 109, 48, 5.6, 1.4), ton("#8f9aa6"), { ho: 0.6 }) + [28, 57, 103, 132].map((x) => ombre(rrect(x - 2, 44, 4, 54, 0.8), tw, { ho: 0.5 })).join("") + ombre(pts("M4 47Q26 43 40 25H120Q134 43 156 47Q152 53 142 51H18Q8 53 4 47Z", 60), tt, { ho: 0.4 }) + [...Array(11)].map((_, k) => li(`M${46 + k * 6.8} 27Q${38 + k * 8.4} 41 ${22 + k * 11.6} 49`, tt.d, 1, 0.4)).join("") + ombre(pts("M44 26Q54 22 60 10H100Q106 22 116 26Q80 30 44 26Z", 50), tt, { ho: 0.5 }) + ombre(rrect(56, 5.6, 48, 5, 2.4), ton("#3f5366"), { ho: 0.6 }) + [[56, 7], [104, 7]].map(([x, y]) => bille(x, y, 3, tl)).join("") + li("M8 49Q14 51 24 50H136Q146 51 152 49", tl.b, 1.3, 0.8) + [[22, 52], [138, 52]].map(([x, y], i) => G("dpr-lan", x, y, li(`M${x} ${y}v5`, td.b, 0.9) + `<g class="d2nuit"><g class="dpr-lum">${halo(x, y + 11, 20, 20, "#ffd68c", 0.05)}</g></g>` + ombre(ell(x, y + 11, 5, 6), ton("#e88f62", -0.16), { ho: 0.7 }) + `<ellipse class="d2nuit" cx="${x}" cy="${y + 11}" rx="3.4" ry="4.4" fill="#ffdf9a"/>` + path(rrect(x - 2.6, y + 4.4, 5.2, 1.6, 0.6), td.d) + path(rrect(x - 2.6, y + 16, 5.2, 1.6, 0.6), td.d), `animation-delay:-${i * 1.7}s`)).join("") + ombre(blob(18, 114, 14, 7, 1, 0.8, 30), ton("#8f9aa6"), { ho: 0.5 }) + ombre(blob(145, 116, 11, 5, 2, 0.8, 26), ton("#8f9aa6"), { ho: 0.5 }) + herbe(34, 118, 10, VERT(), 5) + herbe(128, 118, 11, ton("#7cb173"), 5) + bulles("dpt-b", [[56, 74, 2, -4, -26, 0.2], [58, 72, 1.6, 4, -30, 0.4]]);
  };


  /* place de départ (x en % du bassin) */
  Object.assign(F.pelote, { x: 12 });
  Object.assign(F.bascule, { x: 58 });
  Object.assign(F.hamac, { x: 30 });
  Object.assign(F.erable, { x: 6 });
  Object.assign(F.carillon, { x: 70 });
  Object.assign(F.koinobori, { x: 62 });
  Object.assign(F.theatre, { x: 34 });
  Object.assign(F.nuage, { x: 78 });
  Object.assign(F.glycine, { x: 8 });
  Object.assign(F.the, { x: 44 });

  /* lueur du soir par-dessus le bassin (GLW de panneau.js) */
  if (typeof GLW === "object")
    Object.assign(GLW, {
      hamac: () => [[142, 14, 90, "#ffcf7a"]],
      theatre: () => [[11, 49, 80, "#ffb86b"], [119, 49, 80, "#ffb86b"]],
      the: () => [[22, 63, 95, "#ffb86b"], [138, 63, 95, "#ffb86b"]],
    });

  /* ---------- toucher ---------- */
  const { note, glisse } = son,
    suite = (L, pas, v = 0.07, t0 = 0) => L.forEach((f, i) => note(f, t0 + i * pas, v));
  TOUCHER.pelote = () => (glisse(260, 420, 0.5, 0, 0.05, "sine"), glisse(420, 250, 0.7, 0.55, 0.04, "sine"), !0);
  /* le bambou se vide, puis cogne la pierre : toc */
  TOUCHER.bascule = () => {
    [0.35, 0.47, 0.6, 0.74].forEach((t, i) => glisse(900 - i * 120, 1500 - i * 160, 0.07, t, 0.025, "sine"));
    note(392, 1.22, 0.2);
    glisse(320, 150, 0.06, 1.22, 0.16, "sine");
    return !0;
  };
  TOUCHER.hamac = (el) => (suite([659.25, 523.25, 587.33, 392], 0.36, 0.06), AQD2.dormir && AQD2.dormir(el), !0);
  TOUCHER.erable = () => (suite([1046.5, 880, 783.99, 659.25, 523.25], 0.17, 0.05), !0);

  /* carillon : gamme pentatonique, du tube long (grave) au court (aigu) */
  const TUBES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5],
    cristal = (f, t = 0, v = 0.1) => (note(f, t, v), note(f * 2.01, t, v * 0.35));
  TOUCHER.carillon = (el, p) => {
    const k = p && p.y > 30 && p.y < 94 ? Math.round((p.x - 28) / 9.6) : -1;
    if (k < 0 || k > 5) return TUBES.forEach((f, i) => cristal(f, 0.05 + i * 0.12, 0.08)), !0;
    el.classList.remove("dtap");
    const c = el.querySelector(`.d2tou[data-k="${k}"]`);
    c && c.animate && c.animate([{ transform: "none" }, { transform: "rotate(9deg)" }, { transform: "rotate(-6deg)" }, { transform: "rotate(3deg)" }, { transform: "none" }], { duration: 900, easing: "ease-out" });
    return cristal(TUBES[k], 0, 0.14), !0;
  };
  TOUCHER.koinobori = () => ([0, 0.28, 0.56].forEach((t, i) => glisse(300 + i * 60, 520 + i * 90, 0.34, t, 0.04, "sine")), !0);

  /* l'ombre se retourne (d2The) : le personnage change quand elle est de profil, donc invisible */
  let scene = 0;
  TOUCHER.theatre = (el) => {
    const g = el.querySelector(".d2sce");
    scene = (scene + 1) % SCENES.length;
    const s = SCENES[scene];
    g && setTimeout(() => (g.innerHTML = AQD2.ici(g, s)), 600);
    suite([587.33, 698.46, 880], 0.16, 0.06);
    note(1174.7, 0.62, 0.06);
    return !0;
  };
  /* météo : 0 pluie, 1 neige, 2 soleil, 3 arc-en-ciel (gardée tant que le bassin n'est pas redessiné) */
  TOUCHER.nuage = (el) => {
    const m = ((+el.dataset.mt || 0) + 1) % 4;
    el.dataset.mt = m;
    m === 0 ? [0, 0.1, 0.23, 0.31, 0.45, 0.6].forEach((t, i) => note([1568, 1319, 1760, 1175, 1480, 1319][i], t, 0.035)) : m === 1 ? suite([1568, 1319, 1175, 1047], 0.2, 0.045) : m === 2 ? suite([523.25, 659.25, 783.99, 1046.5], 0.11, 0.07) : suite([523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7], 0.09, 0.06);
    return !0;
  };
  TOUCHER.glycine = () => (suite([880, 1046.5, 987.77, 783.99, 659.25], 0.14, 0.05), !0);
  /* le panneau glisse, puis la tasse se pose */
  TOUCHER.the = () => (glisse(170, 240, 0.45, 0, 0.05, "sine"), note(1568, 0.75, 0.05), note(2093, 0.86, 0.035), !0);

  AQD2.appliquer();
})();
