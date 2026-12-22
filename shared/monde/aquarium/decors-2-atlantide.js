/* Atlantide, niveaux 11 à 20 : le deuxième décor de chaque niveau (outils et réactions : decors-2.js).
   olivier = ses olives flottent ; cafe = un café est servi, guirlande allumée le soir ; sousmarin = plonge et remonte, sonar ;
   velo = les roues tournent, la sonnette tinte ; sablier = se retourne ; gramophone = joue un petit air (3 airs, l'un après
   l'autre) ; colonne = ses fleurs s'ouvrent l'une après l'autre ; poste = la pieuvre tamponne ; papyrus = se balance ;
   bibliotheque = des poissons de papier s'échappent. */
(() => {
  if (!window.AQD2) return;
  const { ton, ombre, blob } = AQPEINT,
    { TAU, f1, mix, NUIT, rng, path, cut, ell, inter, voile, grain, sol, bulles, etincs, poussiere, G, rrect, branche } = AQPEINT.O,
    { F, N, TOUCHER, H, son } = AQD2,
    { enfouir, bourrelet, surSable, pts, halo, li, bille, lueur, herbe, poisson, crevette, VERT, BOIS, LAITON, CREME } = H;

  F.olivier = { vb: "0 0 120 128", w: 27, ar: 0.94 };
  N.olivier = () => {
    const tw = ton("#8f7a68"), tp = ton("#c47a52"), V = ["#7f9f78", "#94b088", "#a9c09a"].map((c) => ton(c, -0.04)), R = rng(12); let f = "";
    const tr = [pts("M54 92Q46 78 54 66Q60 56 50 44L55 41Q66 54 66 44L71 46Q70 58 66 66Q62 78 68 92Z", 50)];
    [[34, 40, 17], [56, 24, 20], [82, 32, 18], [94, 48, 12], [22, 54, 11], [70, 44, 13]].forEach(([x, y, r], i) => { let g = ombre(blob(x, y, r, r * 0.76, i, 0.95, 36), V[i % 3], { ho: 0.4 }); for (let k = 0; k < 15; k++) { const a = R() * TAU, q = Math.sqrt(R()) * r * 0.92, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * 0.76; g += path(ell(px, py, 3.4, 1.2, -0.7 + R() * 1.5, 10), V[(i + k) % 3][k % 2 ? "h" : "m"], 0.9); } for (let k = 0; k < 3; k++) g += bille(x + (R() - 0.5) * r * 1.3, y + (R() - 0.2) * r * 0.8, 2.1, ton("#5a5078")); f += G("dpr-sw", 60, 92, g, `animation-duration:${f1(5 + i * 0.4)}s`); });
    return sol(60, 32, 123) + ombre(tr[0], tw, { ho: 0.5 }) + branche(54, 48, 36, 42, 4, tw).join("") + branche(66, 48, 84, 38, 4, tw).join("") + li("M57 88Q52 78 58 68M63 88Q60 78 63 70", tw.d, 1.1, 0.5) + f + ombre(pts("M34 90H86L80 118Q60 126 40 118Z", 50), tp, { ho: 0.5 }) + ombre(rrect(31, 87, 58, 7, 2.6), tp, { ho: 0.7 }) + li("M38 102L43 106L48 102L53 106L58 102L63 106L68 102L73 106L78 102L82 105", ton("#f0d9b8", -0.1).b, 1.6, 0.9) + herbe(26, 122, 8, VERT(), 4) + `<g class="dpt-b">${[[40, 50, 0.1], [76, 46, 0.3], [60, 38, 0.5]].map(([x, y, d]) => `<g style="--dx:4px;--dy:-26px;animation-delay:${d}s">${bille(x, y, 2.2, ton("#5a5078"))}</g>`).join("")}</g>`;
  };

  F.cafe = { w: 42, ar: 1.42, vb: "0 0 160 113" };
  N.cafe = () => {
    const tb = ton("#a77750"), tb2 = ton("#7f5a42"), r = ton("#d9776a", -0.1), c = CREME(), tl = LAITON(), tv = ton("#5f97a0", -0.02);
    let store = "", bas = ""; const n = 8, x0 = 14, x1 = 104, W = (x1 - x0) / n;
    for (let k = 0; k < n; k++) { const t = k % 2 ? c : r, a = x0 + k * W, b = a + W, h = (x) => 59 + (x - 59) * 0.86; store += path([[h(a), 24], [h(b), 24], [b, 41], [a, 41]], t.b) + path([[h(a), 24], [h(b), 24], [h(b) + (b - h(b)) * 0.35, 30], [h(a) + (a - h(a)) * 0.35, 30]], t.h, 0.5) + path(cut(ell((a + b) / 2, 41, W / 2, 6, 0, 24), 0, 1, 41), t.b) + path(cut(cut(ell((a + b) / 2, 41, W / 2, 6, 0, 24), 0, 1, 41), 1, 0, (a + b) / 2 + 1), t.m, 0.55); }
    const planche = rrect(17, 72, 84, 31, 1.5); let pl = ""; for (let k = 1; k < 7; k++) pl += li(`M${17 + k * 12} 74V102`, tb.d, 0.8, 0.4);
    const tasse = (x, y, s, col = "#f3ead8") => { const t = ton(col, -0.16); return ombre(pts(`M${x - 4 * s} ${y - 6 * s}H${x + 4 * s}Q${x + 4 * s} ${y} ${x} ${y}Q${x - 4 * s} ${y} ${x - 4 * s} ${y - 6 * s}Z`, 24), t, { ho: 0.6 }) + li(`M${x + 4 * s} ${y - 5 * s}Q${x + 7 * s} ${y - 4 * s} ${x + 3.4 * s} ${y - 2 * s}`, t.m, 1 * s) + path(ell(x, y - 6 * s, 4 * s, 0.9 * s), "#7a4f3a"); };
    let lam = "", fil = "M100 27Q122 42 146 26"; for (const [x, y, q] of [[109, 32.2, 0], [118, 35, 1], [127.5, 34.6, 2], [137, 31, 3]]) lam += `<circle cx="${x}" cy="${y + 2.4}" r="1.9" fill="#d9cfae"/><g class="d2nuit"><g class="dpr-lum" style="animation-delay:-${q * 0.8}s">${halo(x, y + 2.6, 9, 9, "#ffe2a0", 0.08)}<circle cx="${x}" cy="${y + 2.4}" r="1.9" fill="#fff0c0"/></g></g>`;
    return (
      sol(62, 54, 107) + sol(130, 24, 108) +
      path(rrect(21, 38, 76, 40, 1), tb2.d) + path(rrect(24, 40, 70, 34, 1), ton("#5d4638", 0).m) + li("M28 52H90", tb.b, 2.4) + [34, 42, 78, 85].map((x, i) => (i % 2 ? tasse(x, 51, 0.72, "#a9cfd0") : ombre(pts(`M${x - 2.6} 51V45.6Q${x} 42 ${x + 2.6} 45.6V51Z`, 20), ton(["#cf8c62", "", "#7fa889"][i] || "#cf8c62"), { ho: 0.6 }))).join("") +
      G("dpt-d2cre", 57, 76, crevette(56, 70, 1.12, 1) + path(pts("M50.5 55.4Q53 49.6 59 51.6L60.6 55Q55 53.4 50.8 57Z", 20), c.b) + `<ellipse cx="66.4" cy="62" rx="7" ry="1.2" fill="${tl.b}"/>` + tasse(66.4, 61.6, 0.72)) +
      [19, 99].map((x) => ombre(rrect(x - 2.4, 38, 4.8, 66, 1), tb2, { ho: 0.4 })).join("") + ombre(planche, tb, { ho: 0.35 }) + pl + grain(planche, tb, 20, 6, 0.8) + ombre(rrect(12, 69.4, 94, 5, 2), ton("#c49668"), { ho: 0.6 }) +
      ombre(ell(59, 88, 10, 9), tv, { ho: 0.4 }) + path(ell(59, 88, 8.2, 7.3), tv.h, 0.35) + tasse(58, 92, 1.1) + li("M56 82.6Q54.6 80.6 56.4 79M60 82.6Q58.6 80.6 60.4 79", c.h, 0.9, 0.9) +
      tasse(86, 69.6, 0.85, "#e9b9a4") + store + ombre(rrect(24, 21.4, 70, 4, 1.6), tb, { ho: 0.6 }) + li(fil, "#56483e", 0.8, 0.9) + ombre(rrect(145, 24, 2.8, 82, 1), tb2, { ho: 0.4 }) + lam +
      ombre(rrect(121.6, 86, 3, 20, 1), tb2) + ombre(ell(123, 106, 8, 1.8), tb2) + G("dpt-d2cli", 137, 104, crevette(138, 96, 1.02, -1, "#e8837c")) + ombre(ell(123, 85.6, 13, 2.8), ton("#c49668"), { ho: 0.7 }) + tasse(121, 85, 0.95, "#a9cfd0") + ombre(pts("M131 100H144V103H131Z", 20), tb) + li("M133 103V107M142 103V107", tb2.b, 1.6) +
      herbe(8, 106, 9, VERT(), 4) + herbe(152, 107, 7, ton("#7cb173"), 3) + bulles("dpr-b", [[121, 78, 1.1, 1, -24, 0, 4.6], [86, 62, 1, -1, -18, 2.2, 5]]) + bulles("dpt-b", [[66, 54, 1.8, 2, -22, 0.2], [121, 76, 1.6, -2, -24, 0.35], [70, 54, 1.2, 4, -26, 0.5]])
    );
  };

  F.sousmarin = { vb: "0 0 140 104", w: 32, ar: 1.35 };
  N.sousmarin = () => {
    const t = ton("#f0b83c", -0.18), tr = ton("#d9675a", -0.12), tl = LAITON(), tg = ton("#6d7f92"), C = pts("M14 62Q14 38 48 36H92Q124 38 124 62Q124 86 92 88H48Q14 86 14 62Z", 110);
    t.m = mix(t.b, "#8f5230", 0.32); t.d = mix(t.b, "#6e4236", 0.5);
    const hub = (x, y, r, k) => ombre(ell(x, y, r, r, 0, 30), tl, { ho: 0.7 }) + `<circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="#1f4a60"/>` + (k ? poisson(x, y + 1, 0.55, "#ef8f86") : "") + path(ell(x - r * 0.2, y - r * 0.3, r * 0.34, r * 0.18, -0.6), "#fff", 0.6);
    return surSable(sol(70, 46, 100)) + G("dpt-d2plo", 70, 62, G("dpr-d2mon", 70, 90, G("dpr-d2hel", 131, 62, ombre(ell(131, 50, 3.4, 11), tg, { ho: 0.6 }) + ombre(ell(131, 74, 3.4, 11), tg, { ho: 0.6 })) + ombre(rrect(121, 58, 11, 8, 2), tg, {}) + ombre(pts("M100 42L122 28L120 50Z", 24), tr, { ho: 0.5 }) + ombre(pts("M100 82L122 96L120 74Z", 24), tr, {}) + li("M66 24V6H78", tg.m, 4) + li("M65.4 24V5.4H77", tg.b, 2.4) + G("dpt-d2per", 66, 10, ombre(rrect(75, 1.6, 6.4, 8.4, 2), tg, { ho: 0.6 }) + `<circle cx="81" cy="5.8" r="2.6" fill="#bfeaf5"/>`) + ombre(pts("M48 38Q50 22 60 21H78Q88 22 90 38Z", 40), t, { ho: 0.6 }) + ombre(rrect(56, 17.6, 26, 5, 2.4), tr, { ho: 0.6 }) + ombre(C, t, { ho: 0.45 }) + path(inter(C, rrect(8, 68, 122, 6, 0.2)), tr.b, 0.9) + li("M104 39Q111 62 104 86M34 39Q27 62 34 85", t.d, 1.1, 0.45) + [[44, 41], [60, 40], [76, 40], [92, 41], [44, 83], [60, 84], [76, 84], [92, 83]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${t.d}" fill-opacity=".7"/>`).join("") + hub(44, 57, 11, 1) + hub(70, 57, 8) + hub(90, 57, 8) + `<g class="d2nuit"><g class="dpr-lum">${halo(12, 62, 26, 18, "#fff0bd", 0.05)}</g></g>` + bille(16, 62, 5, ton("#ffe9b0", -0.2)))) + surSable(herbe(20, 100, 9, VERT(), 4) + herbe(122, 100, 7, ton("#7cb173"), 3)) + bulles("dpr-b", [[136, 60, 1.8, 6, -28, 0, 4], [135, 66, 1.3, 9, -32, 1.6, 4.6]]) + bulles("dpt-b", [[134, 56, 2.8, 8, -26, 0.1], [136, 64, 2.2, 12, -30, 0.3]]);
  };

  F.velo = { vb: "0 0 140 100", w: 30, ar: 1.4 };
  N.velo = () => {
    const tc = ton("#4fa79c", -0.12), tg = ton("#5b6675"), tw = BOIS(), tl = LAITON();
    const roue = (x) => G("dpt-d2tou", x, 70, G("dpr-d2tou", x, 70, `<circle cx="${x}" cy="70" r="24" fill="none" stroke="${tg.m}" stroke-width="4"/><circle cx="${x - 0.5}" cy="69.4" r="24" fill="none" stroke="${tg.h}" stroke-width="1" stroke-opacity=".6"/>` + [...Array(10)].map((_, k) => { const a = (k / 10) * TAU; return li(`M${x} 70L${f1(x + Math.cos(a) * 22)} ${f1(70 + Math.sin(a) * 22)}`, "#dfe7ec", 0.7, 0.75); }).join("") + [["#ef9f86", 0.4], ["#f4d49a", 2.3], ["#c9a9de", 4.4]].map(([c, a]) => ombre(blob(x + Math.cos(a) * 16, 70 + Math.sin(a) * 16, 3.6, 3, 1, 1, 18), ton(c, -0.12), { ho: 0.7 })).join("") + bille(x, 70, 3, tg)));
    const B = (a, b, c, d, w = 3.6) => branche(a, b, c, d, w, tc).join("");
    const esc = G("dpt-d2cli", 60, 34, ombre(pts("M44 37Q46 33 54 33H72Q80 30 80 24Q83 20 86 24Q87 36 76 39H48Z", 44), ton("#e8bf9a", -0.12), { ho: 0.5 }) + li("M82 23L80 16M85 23L87 16", ton("#e8bf9a").b, 1.2) + bille(80, 15.4, 1.2, ton("#e8bf9a")) + bille(87.2, 15.4, 1.2, ton("#e8bf9a")) + ombre(ell(60, 24, 12.6, 12, 0, 40), ton("#d98a78", -0.1), { ho: 0.6 }) + li("M60 24Q64 20 66 25Q65 32 57 31Q50 27 53 19Q60 12 68 18", ton("#d98a78").d, 1.5, 0.7) + `<circle cx="83.4" cy="26.6" r="1" fill="#1b2633"/>`);
    return sol(70, 56, 96) + roue(30) + roue(110) + B(30, 70, 62, 72) + B(62, 72, 54, 42) + B(30, 70, 55, 46, 3) + B(56, 46, 96, 42) + B(62, 72, 97, 44) + B(110, 70, 94, 30) + branche(94, 30, 104, 25, 3, tg).join("") + branche(104, 25, 108, 29, 3.6, tw).join("") + bille(92, 27, 3.4, tl) + branche(54, 42, 53, 38, 2.6, tg).join("") + `<circle cx="62" cy="72" r="6" fill="none" stroke="${tl.b}" stroke-width="2"/>` + li("M62 72L68 82M64 82H72", tg.b, 2) + ombre(pts("M100 36H124L121 52H103Z", 30), tw, { ho: 0.5 }) + li("M101 41H123M102 46H122M106 36L107 52M112 36V52M118 36L117 52", tw.d, 0.8, 0.5) + [[104, 33, "#f29c86"], [111, 31, "#f6d77a"], [118, 33, "#d3a3dc"]].map(([x, y, c]) => ombre(blob(x, y, 4.4, 4, x, 1, 20), ton(c, -0.14), { ho: 0.7 })).join("") + esc + herbe(12, 96, 9, VERT(), 4) + herbe(130, 96, 11, ton("#7cb173"), 5) + bulles("dpt-b", [[92, 22, 2, -3, -22, 0.1], [94, 20, 1.6, 4, -26, 0.3]]) + etincs([[92, 22, 3, 0.1]]);
  };

  F.sablier = { vb: "0 0 84 116", w: 17, ar: 0.72 };
  N.sablier = () => {
    const tw = ton("#9a5f42"), tl = LAITON(), ts = "#f2cf86", V = pts("M20 14H64Q66 38 46 55Q45 58 46 61Q66 78 64 102H20Q18 78 38 61Q39 58 38 55Q18 38 20 14Z", 100), id = "d2csb";
    return sol(42, 30, 112) + G("dpt-d2sab", 42, 58, [16, 68].map((x) => ombre(rrect(x - 2.4, 10, 4.8, 96, 1.6), tl, { ho: 0.7 }) + bille(x, 34, 3.6, tl) + bille(x, 82, 3.6, tl)).join("") + path(V, "#d6eef8", 0.4) + `<defs><clipPath id="${id}"><path d="M${V.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z"/></clipPath></defs><g clip-path="url(#${id})">${path(pts("M16 10H68V34Q54 40 42 34Q30 28 16 33Z", 40), ts, 0.95)}${path(pts("M42 10H68V34Q56 40 46 36Z", 30), "#cf9f5c", 0.6)}${path(pts("M14 104V96Q28 90 42 94Q56 98 70 92V104Z", 40), ts, 0.95)}${path(pts("M42 104V94Q56 98 70 92V104Z", 24), "#cf9f5c", 0.55)}<rect x="41" y="34" width="2" height="62" fill="${ts}"/><g class="dpr-d2mnt">${[0, 1, 2, 3, 4, 5].map((k) => `<g style="animation-delay:-${k * 0.5}s"><circle cx="${40 + (k % 3) * 2}" cy="92" r="1.2" fill="#fff0c4"/></g>`).join("")}</g></g>` + path(pts("M23 18Q23 36 36 49Q27 34 27 18Z", 26), "#fff", 0.5) + path(pts("M24 98Q24 82 35 70Q29 84 28 98Z", 26), "#fff", 0.35) + path(V, "none", 0) + li("M20 14Q18 38 38 55Q39 58 38 61Q18 78 20 102M64 14Q66 38 46 55Q45 58 46 61Q66 78 64 102", "#e9f9ff", 1, 0.7) + ombre(rrect(8, 5, 68, 9, 3), tw, { ho: 0.6 }) + ombre(rrect(8, 102, 68, 9, 3), tw, { ho: 0.6 }) + li("M12 11.6H72M12 104.6H72", tl.b, 1.1, 0.9)) + herbe(6, 111, 8, VERT(), 3) + etincs([[42, 58, 4, 0.7], [28, 26, 2.6, 0.9], [56, 90, 2.6, 1]]) + poussiere(42, 111, 40);
  };

  F.gramophone = { w: 27, ar: 1.05, vb: "0 0 116 110" };
  N.gramophone = () => {
    const tb = ton("#9a5f42"), tb2 = ton("#7d4a38"), tl = LAITON(), th = ton("#e08a7a", -0.12), cx = 74, cy = 34, PT = 9;
    const bord = (r, a0 = 0) => { const P = []; for (let i = 0; i < 126; i++) { const a = (i / 126) * TAU, k = 1 + 0.07 * Math.abs(Math.sin((a * PT) / 2 + a0)); P.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * 0.92 * k]); } return P; };
    let pet = ""; for (let i = 0; i < PT; i++) { const a = (i / PT) * TAU, a2 = ((i + 0.5) / PT) * TAU; pet += li(`M${f1(cx - 4 + Math.cos(a) * 7)} ${f1(cy + 5 + Math.sin(a) * 6)}Q${f1(cx + Math.cos(a) * 18)} ${f1(cy + Math.sin(a) * 16)} ${f1(cx + Math.cos(a) * 28)} ${f1(cy + Math.sin(a) * 25.6)}`, th.d, 0.9, 0.5); pet += path([[cx - 4 + Math.cos(a2) * 8, cy + 5 + Math.sin(a2) * 7], [cx + Math.cos(a2 - 0.16) * 25, cy + Math.sin(a2 - 0.16) * 23], [cx + Math.cos(a2 + 0.16) * 25, cy + Math.sin(a2 + 0.16) * 23]], th.h, 0.35); }
    const cou = pts("M66 40C52 50 44 54 41 66L48 68C50 60 60 54 74 46Z", 50);
    const caisse = [[14, 80], [78, 80], [82, 103], [10, 103]];
    const notes = bulles("dpr-b", [[82, 26, 2.6, 6, -30, 0, 5], [68, 22, 1.8, -3, -26, 1.7, 5.6], [90, 34, 2, 10, -26, 3.2, 5.2]]);
    return (
      sol(47, 44, 106) + ombre(rrect(8, 101, 78, 4.6, 1.8), tb2, { ho: 0.5 }) + ombre(caisse, tb, { ho: 0.45 }) + path([[19, 85], [73, 85], [75.6, 98], [16.6, 98]], tb.d, 0.35) + path([[21, 86.4], [71, 86.4], [73.4, 96.8], [18.8, 96.8]], tb.b, 0.7) + path(ell(46, 91.6, 8, 3.8), tl.b) + path(ell(45, 90.8, 5, 1.8), tl.h, 0.8) + grain(caisse, tb, 16, 4, 0.7) +
      ombre(rrect(11, 77, 70, 4.4, 1.8), tb2, { ho: 0.7 }) + path(ell(40, 76, 25, 4.6), "#22313f") + path(ell(40, 75.2, 25, 4.4), "#33485a") + `<g class="dpr-d2dis" style="transform-origin:40px 75px">${path(ell(40, 75.2, 18, 3), "#22313f", 0.8)}${path(ell(40, 75.2, 8.5, 1.6), ton("#e8b65a", -0.1).b)}</g>` + path(ell(31, 73.9, 9, 0.9, -0.08), "#fff", 0.28) +
      branche(84, 90, 93, 90, 2, tl).join("") + branche(93, 90, 93, 82, 2, tl).join("") + bille(93, 80.6, 2.6, ton("#c05a4c")) +
      branche(64, 78, 64, 66, 3, tl).join("") + branche(64, 66, 47, 67, 2.6, tl).join("") + branche(45, 67, 41, 74, 2.4, tl).join("") + ombre(ell(44.6, 67.6, 5.2, 4.6), tl, { ho: 0.8 }) +
      G("dpt-d2gra", 46, 66, G("dpr-d2gra", 46, 66, ombre(cou, tl, { ho: 0.6 }) + ombre(bord(31, 0), ton("#c9705f", -0.1), { ho: 0.2 }) + ombre(bord(28.6, 0), th, { ho: 0.4 }) + pet + path(ell(cx - 4, cy + 5, 11, 9.6), th.d, 0.75) + path(ell(cx - 4.6, cy + 5.6, 7, 6), "#3a2430", 0.9) + li(`M${cx - 26} ${cy - 11}Q${cx - 18} ${cy - 25} ${cx - 3} ${cy - 28}`, "#fff", 1.6, 0.5))) +
      herbe(9, 104, 8, VERT(), 4) + notes + bulles("dpt-b", [[78, 30, 3.2, 8, -26, 0.1], [70, 26, 2.4, -4, -28, 0.3], [84, 38, 2.6, 14, -20, 0.5], [74, 34, 2, 3, -32, 0.7]])
    );
  };

  F.colonne = { vb: "0 0 100 132", w: 21, ar: 0.76 };
  N.colonne = () => {
    const t = ton("#c9cfd0", -0.04), V = VERT(), V2 = ton("#7cb173"); const lian = "M30 118Q14 104 34 92T66 72T32 50T62 30Q70 20 58 12";
    const P = []; let c = ""; const K = [[30, 112], [27, 102], [38, 91], [54, 86], [66, 76], [62, 66], [46, 60], [33, 52], [38, 42], [54, 36], [64, 28], [62, 16]];
    K.forEach(([x, y], i) => { const s = i % 2 ? 1 : -1; c += G("dpr-sw2", x, y, ombre(pts(`M${x} ${y}Q${x + 5 * s} ${y - 7} ${x + 11 * s} ${y - 3}Q${x + 9 * s} ${y + 5} ${x} ${y}Z`, 20), i % 3 ? V : V2, { ho: 0.6 }) + ombre(pts(`M${x} ${y}Q${x - 3 * s} ${y - 6} ${x - 8 * s} ${y - 4}Q${x - 7 * s} ${y + 3} ${x} ${y}Z`, 20), V2, { ho: 0.6 }), `animation-delay:-${f1(i * 0.4)}s`); });
    const fl = (x, y, r, col, d) => G("dpt-d2flr", x, y, [0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * TAU - 1.57; return path(ell(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.55, r * 0.42, a, 14), ton(col, -0.2)[k % 2 ? "b" : "h"]); }).join("") + bille(x, y, r * 0.3, ton("#f7d977", -0.16)), `animation-delay:${d}s`);
    return sol(50, 32, 127) + ombre(rrect(20, 116, 60, 10, 2), t, { ho: 0.6 }) + ombre(rrect(26, 108, 48, 9, 2.4), t, { ho: 0.6 }) + ombre(pts("M31 109L34 24L42 18L50 26L58 15L66 22L69 109Z", 30), t, { ho: 0.4 }) + [38, 45, 52, 59, 65].map((x) => li(`M${x} 30V107`, t.d, 1.4, 0.3)).join("") + li(lian, V.d, 3) + li(lian, V.b, 1.7) + c + fl(24, 96, 7, "#f4a7b6", 0.1) + fl(70, 68, 7.6, "#f7e6f0", 0.3) + fl(28, 44, 7, "#f4a7b6", 0.5) + fl(68, 20, 7, "#f7e6f0", 0.7) + fl(50, 82, 5.4, "#f2b98f", 0.2) + fl(48, 38, 5.4, "#f2b98f", 0.6) + ombre(blob(84, 123, 9, 5, 1, 0.8, 20), t, { ho: 0.5 }) + herbe(14, 126, 9, V, 5) + etincs([[70, 68, 3, 0.5], [24, 96, 3, 0.3], [68, 20, 3, 0.9]]);
  };

  F.poste = { vb: "0 0 150 118", w: 38, ar: 1.27 };
  N.poste = () => {
    const tw = ton("#a77750"), td = ton("#7f5a42"), tb = ton("#4f86a8", -0.08), tp = ton("#e08a7a", -0.14), c = CREME(), tl = LAITON();
    const enve = (x, y, r, s = 1, col = "#fff3dc") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${ombre(rrect(-7, -4.6, 14, 9.2, 0.8), ton(col, -0.2), { ho: 0.3 })}<path d="M-6.6 -4L0 1.2L6.6 -4" stroke="#9c8568" stroke-width=".8" fill="none"/><circle cx="0" cy=".8" r="1.4" fill="#d9675a"/></g>`;
    const bras = (d) => li(d, tp.m, 5.4) + li(d, tp.b, 4);
    let cas = ""; for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = 24 + i * 17.6, y = 36 + j * 13; cas += path(rrect(x, y, 14.6, 10.4, 0.6), td.d, 0.8) + ((i * 3 + j) % 4 ? path(rrect(x + 2, y + 3.6, 9.6, 6.8, 0.4), ["#efe0c2", "#e8b9a4", "#b9d6d8"][(i + j) % 3], 0.9) : ""); }
    return sol(75, 60, 113) + path(rrect(18, 30, 114, 60, 1), td.b) + cas + ombre(rrect(12, 26, 6.4, 86, 1), tw, { ho: 0.5 }) + ombre(rrect(131.6, 26, 6.4, 86, 1), tw, { ho: 0.5 }) + bras("M60 72Q40 74 38 60Q37 52 44 52") + bras("M90 72Q112 74 112 58Q111 50 104 52") + bras("M64 76Q46 86 34 78") +
      G("dpr-d2mas", 75, 82, ombre(pts("M56 80Q52 68 58 58Q50 30 75 28Q100 30 92 58Q98 68 94 80Z", 70), tp, { ho: 0.5 }) + `<circle cx="66" cy="54" r="5" fill="#fff"/><circle cx="84" cy="54" r="5" fill="#fff"/><circle cx="67" cy="55" r="3" fill="#1b2633"/><circle cx="83" cy="55" r="3" fill="#1b2633"/><circle cx="66" cy="53.8" r="1" fill="#fff"/><circle cx="82" cy="53.8" r="1" fill="#fff"/>` + li("M71 63Q75 66.4 79 63", tp.d, 1.4) + path(ell(60, 61, 3.4, 1.8), "#f7b0a0", 0.6) + path(ell(90, 61, 3.4, 1.8), "#f7b0a0", 0.6) + ombre(pts("M57 38Q60 24 75 23Q90 24 93 38Q75 32 57 38Z", 40), tb, { ho: 0.6 }) + ombre(pts("M55 38Q75 30 95 38Q75 44 55 38Z", 36), ton("#3b6886"), { ho: 0.4 }) + bille(75, 30, 2.4, tl)) +
      enve(44, 49, -14) + G("dpt-d2mai2", 100, 52, enve(103, 49, 12, 1, "#cfe6ea")) + enve(32, 77, -6, 0.9, "#f3cdbb") + ombre(rrect(8, 80, 134, 6, 2), ton("#c49668"), { ho: 0.6 }) + ombre(rrect(14, 86, 122, 26, 1), tb, { ho: 0.3 }) + [34, 55, 76, 97, 118].map((x) => li(`M${x} 88V110`, tb.d, 0.9, 0.4)).join("") + ombre(rrect(57, 91, 36, 15, 2), c, { ho: 0.4 }) + enve(75, 98.6, 0, 1.15) + bras("M84 80Q92 90 99 80") + G("dpt-d2tam", 104, 76, ombre(rrect(100, 76, 8, 4.4, 1), td, {}) + ombre(rrect(102.6, 67, 3, 10, 1), tw, { ho: 0.6 }) + bille(104, 66, 2.8, tw)) + bras("M66 80Q58 90 52 80") + enve(52, 78.6, 4, 0.9) + bille(122, 77.4, 3.8, tl) + enve(20, 78, 0, 0.8) + ombre(rrect(12, 18, 126, 10, 2), tb, { ho: 0.6 }) + [30, 48, 102, 120].map((x) => `<circle cx="${x}" cy="23" r="1.6" fill="${tl.h}"/>`).join("") + enve(75, 22, 0, 0.9) + herbe(6, 113, 10, VERT(), 4) + herbe(145, 113, 8, ton("#7cb173"), 4) + bulles("dpt-b", [[62, 36, 2, -8, -24, 0.2], [90, 36, 1.6, 6, -26, 0.4]]);
  };

  F.papyrus = { vb: "0 0 116 130", w: 25, ar: 0.89 };
  N.papyrus = () => {
    const V = [ton("#5f9a6c", 0.02), ton("#7bb274"), ton("#9ac47e", -0.04)]; let s = "";
    [[42, -20, 74, 0], [54, -6, 98, 1], [64, 10, 86, 2], [74, 28, 66, 1], [50, -34, 52, 2], [68, 36, 40, 0]].forEach(([x, p, h, k], i) => { const tx = x + p, ty = 122 - h, t = V[k]; let o = li(`M${x} 122Q${x + p * 0.2} ${122 - h * 0.6} ${tx} ${ty}`, t.m, 3.2) + li(`M${x - 0.5} 122Q${x + p * 0.2 - 0.5} ${122 - h * 0.6} ${tx - 0.5} ${ty}`, t.h, 1, 0.7), u = ""; const n = 17, r = 13 + h * 0.09; for (let j = 0; j < n; j++) { const a = -Math.PI * 1.12 + (j / (n - 1)) * Math.PI * 1.24, ex = tx + Math.cos(a) * r, ey = ty + Math.sin(a) * r * 0.86 + 3; u += li(`M${tx} ${ty}Q${f1(tx + Math.cos(a) * r * 0.5)} ${f1(ty + Math.sin(a) * r * 0.7)} ${f1(ex)} ${f1(ey)}`, j % 2 ? t.b : V[(k + 1) % 3].h, 1.3) + `<circle cx="${f1(ex)}" cy="${f1(ey)}" r="1.5" fill="${j % 3 ? "#f1d79a" : "#fff0c8"}"/>`; } o += G("dpt-d2xyl", tx, ty, u + ombre(ell(tx, ty, 3, 2.4, 0, 14), t, { ho: 0.6 }), `animation-delay:${f1(i * 0.12)}s`); s += G("dpr-sw", x, 122, o, `animation-duration:${f1(3.4 + i * 0.35)}s;animation-delay:-${i * 0.6}s`); });
    return bourrelet(58, 120, 40, 5) + enfouir("d2epa", -40, 160, 119, s, 1.4) + surSable(ombre(blob(36, 122, 8, 4.4, 2, 0.6, 22), ton("#8f9aa6"), { ho: 0.5 }) + ombre(blob(84, 122.6, 6, 3.4, 1, 0.6, 20), ton("#8f9aa6"), { ho: 0.5 })) + bulles("dpt-b", [[44, 40, 1.8, -4, -22, 0.3], [70, 44, 1.6, 4, -24, 0.45]]);
  };

  F.bibliotheque = { vb: "0 0 130 124", w: 32, ar: 1.05 };
  N.bibliotheque = () => {
    const tw = ton("#8a5a44"), td = ton("#5f4038"), tl = LAITON(), R = rng(31), C = ["#c4685c", "#4f86a8", "#dcb45e", "#6aa07a", "#8f78b8", "#d99a7a", "#3f7f86"];
    let liv = ""; [[42, 20], [68, 22], [96, 24]].forEach(([y, h], e) => { let x = 21; while (x < 107) { const w = 4 + R() * 4.6, hh = h * (0.66 + R() * 0.26); if (e === 1 && x > 52 && x < 76) { x = 78; continue; } if (R() < 0.08) { x += 5; continue; } const t = ton(C[Math.floor(R() * 7)], -0.04); liv += ombre(rrect(x, y - hh, w, hh, 0.6), t, { ho: 0.4 }) + path([[x, y - hh * 0.8], [x + w, y - hh * 0.8], [x + w, y - hh * 0.72], [x, y - hh * 0.72]], tl.h, 0.7); x += w + 0.4; } });
    const raie = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${path([[-8, 0], [0, -5], [9, 0], [0, 5]], "#fffaf0", 0.95)}${path([[-8, 0], [0, 5], [9, 0]], "#d8cdb8", 0.7)}${path([[-8, 0], [-14, -4], [-12, 0], [-14, 4]], "#f3e8d2", 0.95)}<circle cx="5" cy="-.8" r=".9" fill="#40506a"/></g>`;
    return sol(65, 52, 118) + ombre(rrect(13, 14, 104, 102, 2), tw, { ho: 0.2 }) + path(rrect(19, 20, 92, 90, 0.6), td.m) + liv + [42, 68, 96].map((y) => ombre(rrect(18, y, 94, 3.6, 0.6), tw, { ho: 0.6 })).join("") + path(rrect(20, 99.6, 90, 10.4, 0.6), td.d, 0.6) + [22, 45, 68, 91].map((x) => ombre(rrect(x, 101, 18, 9, 1), tw, { ho: 0.5 }) + bille(x + 9, 105.4, 1.4, tl)).join("") + G("dpr-lum", 64, 56, lueur(64, 60, 15, "#ffe39a", 0.2)) + ombre(pts("M50 67Q57 60 64 64.6Q71 60 78 67L76 69.6Q70 65 64 69Q58 65 52 69.6Z", 50), ton("#fff3dc", -0.2), { ho: 0.6 }) + li("M64 65V69", "#a58f6e", 0.8) + ombre(pts("M8 16Q10 8 24 9H106Q120 8 122 16Z", 44), tw, { ho: 0.6 }) + ombre(pts("M50 9Q52 0 65 -1Q78 0 80 9Z", 34), tw, { ho: 0.6 }) + ombre(blob(65, 5, 6, 4, 1, 1, 20), tl, { ho: 0.7 }) + ombre(rrect(9, 112, 112, 6, 1.4), tw, { ho: 0.5 }) +
      `<g class="dpr-d2pap">${raie(74, 52, 0.62, -30)}${raie(92, 34, 0.8, -18)}${raie(113, 24, 0.95, -28)}</g>` + G("dpt-d2pap", 64, 60, raie(58, 48, 0.55, -120) + raie(46, 32, 0.7, -150)) + branche(118, 116, 126, 22, 2.6, tl).join("") + branche(110, 116, 120, 22, 2.6, tl).join("") + [38, 54, 70, 86, 102].map((y) => li(`M${f1(120 - (y - 22) * 0.106)} ${y}h7`, tl.b, 1.8)).join("") + [[4, 114, "#c4685c"], [6, 110, "#4f86a8"]].map(([x, y, c]) => ombre(rrect(x - 4, y, 17, 4, 0.8), ton(c, -0.04), { ho: 0.5 })).join("") + G("dpr-sw2", 16, 14, path(pts("M14 16Q8 30 12 44Q17 30 18 16Z", 24), VERT().b)) + herbe(128, 118, 8, ton("#7cb173"), 3) + etincs([[64, 56, 3.4, 0.2]]);
  };


  /* place de départ (x, b en % du bassin) ; float = flotte entre deux eaux */
  Object.assign(F.olivier, { x: 8 });
  Object.assign(F.cafe, { x: 48 });
  Object.assign(F.sousmarin, { x: 30, b: 50, k: "float" });
  Object.assign(F.velo, { x: 36 });
  Object.assign(F.sablier, { x: 74 });
  Object.assign(F.gramophone, { x: 14 });
  Object.assign(F.colonne, { x: 80 });
  Object.assign(F.poste, { x: 4 });
  Object.assign(F.papyrus, { x: 62 });
  Object.assign(F.bibliotheque, { x: 32 });

  /* lueur du soir par-dessus le bassin (GLW de panneau.js) */
  if (typeof GLW === "object") Object.assign(GLW, { cafe: () => [[123, 34, 90, "#ffcf7a"]] });

  /* ---------- toucher ---------- */
  const { note, glisse } = son;
  /* deux tasses qui tintent */
  TOUCHER.cafe = () => (note(1568, 0, 0.07), note(2093, 0.13, 0.06), note(1760, 0.62, 0.05), !0);
  /* sonar : une note et son écho */
  TOUCHER.sousmarin = () => (note(784, 0, 0.13), note(784, 0.42, 0.06), note(784, 0.84, 0.03), glisse(180, 320, 0.6, 0.1, 0.05, "sine"), !0);
  /* sonnette de vélo : dring dring */
  TOUCHER.velo = () => {
    [0, 0.07, 0.14, 0.42, 0.49, 0.56].forEach((t) => (note(2217, t, 0.05), note(2794, t + 0.03, 0.035)));
    return !0;
  };
  TOUCHER.sablier = () => ([523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => note(f, 0.15 + i * 0.13, 0.08)), !0);
  /* petits airs originaux (Mi, Sol, La… en do pentatonique) : [note MIDI, durée en temps] */
  const AIRS = [
    [[76, 1], [79, 1], [81, 1], [79, 1], [76, 1], [72, 1], [74, 2]],
    [[67, 1], [72, 1], [76, 1.5], [74, 0.5], [72, 1], [69, 1], [67, 2]],
    [[72, 0.5], [74, 0.5], [76, 1], [84, 1], [81, 1], [79, 1.5], [76, 0.5], [72, 2]],
  ];
  let air = 0;
  TOUCHER.gramophone = () => {
    let t = 0;
    AIRS[air++ % AIRS.length].forEach(([m, d]) => {
      const f = 440 * Math.pow(2, (m - 69) / 12);
      note(f, t, 0.1);
      note(f / 2, t, 0.05);
      t += d * 0.24;
    });
    return !0;
  };
  TOUCHER.colonne = () => ([659.25, 783.99, 880, 1046.5, 1174.7].forEach((f, i) => note(f, 0.1 + i * 0.15, 0.06)), !0);
  /* le tampon : quatre petits coups de bois */
  TOUCHER.poste = () => ([0, 0.5, 1, 1.5].forEach((t) => (glisse(210, 90, 0.07, 0.12 + t, 0.14, "sine"), note(420, 0.12 + t, 0.03))), !0);
  /* pages qui s'envolent : petits frôlements */
  TOUCHER.bibliotheque = () => ([0, 0.12, 0.26, 0.44].forEach((t, i) => glisse(700 + i * 160, 1300 + i * 220, 0.12, t, 0.03, "sine")), note(1318.5, 0.5, 0.05), note(1760, 0.66, 0.04), !0);

  AQD2.appliquer();
})();
