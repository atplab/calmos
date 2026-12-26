/* Grand récif, niveaux 41 à 50 : le deuxième décor de chaque niveau (outils et réactions : decors-2.js).
   bouee = la cloche ; panneau = les flèches tournent ; lavage = un vrai poisson du bassin passe entre les brosses
   (decors-2-lavage.js ; AQD2.avant = ce qui passe devant lui) ; train = fait le tour de son rocher (d2avt devant, d2arr derrière) ;
   repaire = la pieuvre change de couleur (POULPE) ; hydravion = l'hélice (flotteur dans le vrai sable) ; ronde = cœur, étoile,
   spirale, grand poisson (FIGURES) ; manege = valse, les hippocampes tournent ; immeuble = les voisins changent de fenêtre (HAB) ;
   baleine = ouvre un œil et souffle. Lumières du soir : d2nuit, GLW. */
(() => {
  if (!window.AQD2) return;
  const { ton, ombre, blob } = AQPEINT,
    { TAU, f1, mix, NUIT, rng, path, cut, ell, inter, voile, grain, sol, bulles, etincs, poussiere, G, rrect, branche } = AQPEINT.O,
    { F, N, TOUCHER, H, son } = AQD2,
    { enfouir, bourrelet, pts, halo, li, bille, lueur, herbe, poisson, crevette, VERT, BOIS, LAITON, CREME } = H;
  const ROC = (k = 0) => ton(["#b58a86", "#a98f9e", "#c49a80"][k], 0.02);
  const oeil = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.2}" cy="${y + r * 0.15}" r="${r * 0.62}" fill="#1b2633"/><circle cx="${x - r * 0.05}" cy="${y - r * 0.12}" r="${r * 0.22}" fill="#fff"/>`;
  const hippo = (x, y, s, c, sel) => {
    const t = ton(c, -0.16), t2 = ton(sel, -0.12), m = (d, n) => pts(d, n).map(([a, b]) => [x + a * s, y + b * s]);
    return (
      path(m("M-7 -3Q-15 -5 -13 3Q-10 7 -6 4Z", 20), t.h) + ombre(m("M3 -19C-4 -22 -9 -17 -7.6 -11C-6.6 -7 -9 -3 -8.4 2C-8 8 -3 11 -3 15C-3 19 -8 19 -7.4 15.6C-7 14 -5.4 14.4 -5.6 15.6C-6.6 13 -10.4 14 -9.6 18C-8.6 22.6 0.6 22 1.4 15.6C2 10 5.6 7 5.4 0C5.2 -5 0 -7 1 -10.4C1.6 -11.6 4 -11.4 6 -11L13.4 -9.6Q15.2 -11 13.8 -12.8L7 -15Q6.4 -18 3 -19Z", 100), t, { ho: 0.5 }) +
      [0, 1, 2, 3].map((k) => { const P = m(`M${-7.4 + k * 0.3} ${-2 + k * 3.4}Q-2 ${0 + k * 3.4} ${5 - k * 0.7} ${-2 + k * 3.4}`, 10); return li("M" + P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L"), t.d, 0.6 * s, 0.3); }).join("") + path(m("M-7 -16L-10.4 -19L-6 -19.4L-6 -23L-2.4 -20.6L0.6 -23.4L1.6 -19.2Z", 30), t2.b) +
      ombre(m("M-8.6 -5Q-2 -2 5 -5.6Q7 0 4.4 3.6Q-2 7 -8.4 3Z", 30), t2, { ho: 0.5 }) + `<circle cx="${f1(x + 3.4 * s)}" cy="${f1(y - 14.4 * s)}" r="${f1(1.35 * s)}" fill="#1b2633"/><circle cx="${f1(x + 3 * s)}" cy="${f1(y - 14.9 * s)}" r="${f1(0.5 * s)}" fill="#fff"/>`
    );
  };

  F.bouee = { vb: "0 0 100 140", w: 18, ar: 0.71 };
  N.bouee = () => {
    const tr = ton("#e0685a", -0.14), c = CREME(), tg = ton("#5b6f86"), tl = LAITON(), B = pts("M12 70Q12 62 24 62H76Q88 62 88 70Q88 92 66 98H34Q12 92 12 70Z", 60);
    let ch = ""; for (let i = 0; i < 7; i++) ch += `<ellipse cx="50" cy="${103 + i * 6}" rx="${i % 2 ? 1.4 : 3}" ry="3.6" fill="none" stroke="${tg.m}" stroke-width="1.5"/>`;
    return G("dpr-d2bou", 50, 80, ch + li("M22 64L38 18M78 64L62 18M50 64V52M30 42H70M26 54H74", tg.m, 3.6) + li("M21.4 63.4L37.4 17.4M77.4 63.4L61.4 17.4", tg.h, 1.1, 0.8) + G("dpt-d2car", 50, 22, G("dpr-lan", 50, 22, ombre(pts("M50 24Q58 26 59 38Q60 46 66 50H34Q40 46 41 38Q42 26 50 24Z", 40), tl, { ho: 0.7 }) + bille(50, 53, 3.4, tl) + li("M37 47.6H63", tl.d, 1, 0.6))) + ombre(rrect(35, 13, 30, 6, 2.4), tg, { ho: 0.7 }) + `<g class="d2nuit"><g class="dpr-lum">${halo(50, 6, 34, 28, "#ffe39a", 0.05)}</g></g>` + ombre(pts("M43 13V6Q44 -1 50 -1Q56 -1 57 6V13Z", 24), ton("#ffd977", -0.24), { ho: 0.8 }) + ombre(B, tr, { ho: 0.45 }) + path(inter(B, rrect(8, 74, 84, 9, 0.2)), c.b) + path(inter(inter(B, rrect(8, 74, 84, 9, 0.2)), ell(66, 90, 34, 26)), c.m, 0.6) + ombre(ell(50, 62.6, 31, 4.6), tr, { ho: 0.7 }) + [[24, 90], [34, 94], [70, 92]].map(([x, y]) => bille(x, y, 2.6, ton("#e9dccb", -0.08))).join("") + G("dpr-sw2", 60, 97, path(pts("M57 97Q54 108 60 118Q66 108 63 96Z", 20), VERT().b)) + G("dpr-sw2", 40, 97, path(pts("M37 97Q32 106 36 114Q42 106 42 97Z", 20), VERT().m)) + bille(50, 100, 3, tg)) + `<g class="dpt-d2por">${li("M22 26Q18 34 22 42M14 22Q8 34 14 46M78 26Q82 34 78 42M86 22Q92 34 86 46", "#fff4d6", 1.8, 0.85)}</g>` + bulles("dpt-b", [[30, 60, 2, -4, -24, 0.2], [72, 60, 1.6, 4, -26, 0.4]]);
  };

  F.panneau = { vb: "0 0 150 142", w: 30, ar: 1.06 };
  N.panneau = () => {
    const tw = ton("#a98a6c", -0.02), td = ton("#7f6450"), ro = ROC(1), tl = LAITON(), co = ton("#d9c49a", -0.02);
    const PO = pts("M67 128Q70 90 67 60Q66 36 70 12Q74 7 80 11Q82 40 80 62Q78 94 83 128Z", 50);
    const ico = {
      sable: (x, y) => ombre(pts(`M${x - 5} ${y + 2}Q${x - 5} ${y - 5} ${x} ${y - 5}Q${x + 5} ${y - 5} ${x + 5} ${y + 2}L${x + 1.6} ${y + 5}H${x - 1.6}Z`, 24), ton("#f7d9c4", -0.2), { ho: 0.7 }) + li(`M${x} ${y + 4}V${y - 4}M${x - 1} ${y + 4}L${x - 3.4} ${y - 2.6}M${x + 1} ${y + 4}L${x + 3.4} ${y - 2.6}`, "#b88a76", 0.7, 0.8),
      temple: (x, y) => path([[x - 6, y - 2], [x, y - 6], [x + 6, y - 2]], "#f4efe2") + [-4, 0, 4].map((d) => path(rrect(x + d - 0.9, y - 1.4, 1.8, 5, 0.3), "#f4efe2")).join("") + path(rrect(x - 6, y + 3.8, 12, 1.8, 0.4), "#f4efe2"),
      zen: (x, y) => path(ell(x, y + 3.6, 6, 2), "#e8efe0") + path(ell(x - 0.4, y - 0.2, 4.2, 1.7), "#e8efe0") + path(ell(x + 0.3, y - 3.6, 2.6, 1.4), "#e8efe0"),
      lune: (x, y) => path([[x - 5, y + 5], [x - 3.4, y - 2], [x - 1.6, y + 5]], "#c9f4ff") + path([[x - 2, y + 5], [x, y - 6], [x + 2.2, y + 5]], "#e8fcff") + path([[x + 1.8, y + 5], [x + 3.8, y - 1], [x + 5.4, y + 5]], "#c9f4ff"),
      etoile: (x, y) => AQPEINT.O.etinc(x, y, 6.4, "#fff3c0"),
    };
    /* flèche : planche taillée en pointe, sens = 1 droite, -1 gauche ; tourne autour du poteau */
    const fl = (y, sens, len, a, c, ic, i) => { const t = ton(c, -0.08), x0 = 75 - sens * 17, X = (u) => x0 + sens * u, P = [[X(0), y - 9], [X(len - 11), y - 9.6], [X(len), y], [X(len - 11), y + 9.6], [X(0), y + 9], [X(4), y + 1]]; const ix = X(len * 0.62);
      return G("dpt-d2pan2", 75, y, G("dpr-d2pan2", 75, y, `<g transform="rotate(${a} 75 ${y})">${ombre(P, t, { ho: 0.45 })}${li(`M${f1(X(6))} ${y - 4.4}H${f1(X(len - 14))}M${f1(X(8))} ${y + 4.8}H${f1(X(len - 18))}`, t.d, 0.8, 0.4)}${li(`M${f1(X(len - 11))} ${y - 9.4}L${f1(X(len))} ${y}`, t.h, 1.2, 0.7)}${ico[ic](ix, y)}${bille(75 - 4, y, 1.5, tl)}${bille(75 + 5, y, 1.5, tl)}</g>`, `animation-delay:-${f1(i * 0.9)}s`), `animation-delay:${f1(i * 0.12)}s`); };
    const B = ["M66 116Q76 121 84 115", "M66 112Q76 117 84 111", "M66.6 108Q76 113 83 107"].map((d) => li(d, co.m, 3.8) + li(d, co.b, 2.4)).join("");
    return sol(75, 42, 136) + ombre(blob(75, 131, 34, 9, 1, 0.7, 44), ro, { ho: 0.5 }) + ombre(blob(46, 131, 13, 9, 2, 0.8, 28), ROC(0), { ho: 0.5 }) + ombre(PO, tw, { ho: 0.4 }) + li("M72 20Q70 60 73 110M77 34Q75 70 78 104", td.b, 1, 0.45) + path(ell(74.6, 44, 1.6, 2.6), td.m, 0.7) + path(ell(75, 9.6, 5, 2, 0.1), ton("#d9c0a0", -0.04).b) + path(ell(75, 9.6, 2.6, 1, 0.1), td.b, 0.5) +
      fl(24, 1, 66, -5, "#f0c987", "sable", 0) + fl(42, -1, 70, 4, "#6fa6b8", "temple", 1) + fl(60, 1, 62, 5, "#86b07a", "zen", 2) + fl(78, -1, 60, -5, "#4d63a8", "lune", 3) + fl(96, 1, 52, -3, "#8a6cc0", "etoile", 4) +
      B + li("M83 113Q92 118 90 128Q88 134 97 133", co.m, 3) + li("M83 112.6Q92 117.6 90 127.6Q88 133.6 97 132.6", co.b, 1.7) + li("M70 14Q54 9 49 18", td.b, 1.6) + `<g transform="translate(-9 0)">` + G("dpr-lan", 58, 18, `<g class="d2nuit"><g class="dpr-lum">${halo(58, 27, 20, 18, "#ffd98f", 0.05)}</g></g>` + ombre(rrect(54.6, 18, 6.8, 2.2, 0.8), tl, { ho: 0.7 }) + path(rrect(54.4, 20, 7.2, 10, 1.6), "#ffe7ae", 0.95) + `<ellipse cx="58" cy="25.6" rx="1.7" ry="3" fill="#fffbe6"/>` + li("M54.6 20V30M61.4 20V30", tl.b, 1) + ombre(rrect(53.8, 29.4, 8.4, 2.2, 0.8), tl, { ho: 0.7 })) + "</g>" +
      ombre(pts("M100 134Q96 126 104 122Q113 121 114 129L110 135Z", 26), ton("#f2c3a8", -0.12), { ho: 0.7 }) + li("M106 134L101 125M107 134L106.6 122.6M108 134L112 125", ton("#f2c3a8").d, 0.8, 0.5) + herbe(32, 136, 11, VERT(), 5) + herbe(122, 136, 9, ton("#7cb173"), 4) + bulles("dpt-b", [[70, 16, 2, -4, -20, 0.2], [80, 16, 1.6, 4, -22, 0.4]]) + etincs([[138, 20, 4, 0.5], [8, 46, 3.6, 0.65], [132, 66, 3.4, 0.8]]);
  };

  F.lavage = { vb: "0 0 170 116", w: 42, ar: 1.47 };
  const EAU = () => `<g class="d2eau">${[64, 71, 78, 85, 92, 99, 106].map((x, i) => `<g style="animation-delay:-${f1(i * 0.17)}s"><path d="M${x} 44l-1.2 8" stroke="#dff5ff" stroke-width="1.7" stroke-linecap="round" stroke-opacity=".85"/></g>`).join("")}${[[68, 96, 3], [76, 99, 2.2], [88, 97, 3.4], [97, 99, 2.4], [103, 95, 2.8]].map(([x, y, r], i) => `<g class="d2bm" style="animation-delay:-${f1(i * 0.31)}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#f4fcff" fill-opacity=".85"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.3}" fill="#fff"/></g>`).join("")}</g>`;
  /* partie de la station qui passe DEVANT le poisson : piliers, brosses, toit, mousse, et l'eau du lavage (d2eau) */
  const avant = () => {
    const tb = ton("#4f9ab0", -0.1), c = CREME(), tr = ton("#e2786f", -0.12), tl = LAITON(), ro = ROC(0);
    const brosse = (x, y, h, c1, c2, d) => { let s = ""; for (let k = -1; k < 11; k++) s += ombre(pts(`M${x - 11} ${y + (k * h) / 9 + 2}Q${x} ${y + (k * h) / 9 - 3} ${x + 11} ${y + (k * h) / 9 + 2}Q${x + 13} ${y + (k * h) / 9 + h / 14} ${x + 10} ${y + ((k + 1) * h) / 9 + 1}Q${x} ${y + ((k + 1) * h) / 9 - 3} ${x - 10} ${y + ((k + 1) * h) / 9 + 1}Q${x - 13} ${y + (k * h) / 9 + h / 14} ${x - 11} ${y + (k * h) / 9 + 2}Z`, 36), ton(k % 2 ? c1 : c2, -0.12), { ho: 0.5 }); return `<defs><clipPath id="d2cb${d}"><rect x="${x - 15}" y="${y - 3}" width="30" height="${h + 6}"/></clipPath></defs><g clip-path="url(#d2cb${d})">${G("dpr-d2bro", x, y + h / 2, s)}</g>`; };
    const mousse = (L) => L.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4fcff" fill-opacity=".9"/><circle cx="${x + r * 0.2}" cy="${y + r * 0.25}" r="${r * 0.72}" fill="#cfeaf5" fill-opacity=".6"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff"/>`).join("");
    return ombre(rrect(28, 28, 10, 82, 2), tb, { ho: 0.6 }) + ombre(rrect(132, 28, 10, 82, 2), tb, { ho: 0.6 }) + li("M52 38V32M118 38V32", "#8fa4b4", 3) + brosse(53, 40, 62, "#ef8f86", "#f7c9b8", 0) + brosse(117, 40, 62, "#7fb8e0", "#c4dff0", 1) + EAU() + ombre(rrect(62, 36, 46, 5, 2), ton("#8fa4b4"), { ho: 0.7 }) + ombre(pts("M18 30Q24 10 85 8Q146 10 152 30Q152 35 146 35H24Q18 35 18 30Z", 60), tb, { ho: 0.5 }) + ombre(rrect(40, 13, 90, 15, 4), c, { ho: 0.5 }) + [50, 85, 120].map((x) => path(pts(`M${x} 14.6Q${x + 6} 20 ${x + 4.4} 23.4Q${x} 28 ${x - 4.4} 23.4Q${x - 6} 20 ${x} 14.6Z`, 24), tb.b) + li(`M${x - 2} 22.4q.4 2 2 2.2`, "#fff", 1, 0.8)).join("") + [68.5, 101.5].map((x) => mousse([[x - 2, 21.6, 2.6], [x + 2, 19, 2]])).join("") + [24, 34, 136, 146].map((x, i) => `<g class="dpr-lum" style="animation-delay:-${i * 0.7}s"><circle cx="${x}" cy="29" r="3.4" fill="#ffe7a8" fill-opacity=".3"/><circle cx="${x}" cy="29" r="1.7" fill="#fff0c0"/></g>`).join("") + ombre(rrect(30, 104, 110, 7, 2), ton("#7f8d9c"), { ho: 0.6 }) + mousse([[42, 103, 4], [48, 105, 5], [56, 104, 3.6], [112, 104, 4.4], [120, 105.6, 5], [128, 104, 3.4], [84, 105.4, 3.4], [78, 106, 2.6]]);
  };
  N.lavage = () => {
    const ro = ROC(0);
    return sol(85, 74, 111) + ombre(blob(30, 104, 22, 12, 1, 0.7, 34), ro, { ho: 0.5 }) + ombre(blob(140, 104, 22, 12, 2, 0.7, 34), ro, { ho: 0.5 }) + path(rrect(36, 34, 98, 74, 1), "#1f4a60", 0.72) + li("M40 40H130", "#cfeaf5", 1.4, 0.5) + path(pts("M66 104Q70 84 85 84Q100 84 104 104Z", 24), "#8fd0dc", 0.16) + li("M66 98H104M69 92H101", "#cfeaf5", 1.1, 0.35) + [66, 76, 86, 96, 104].map((x, i) => `<g class="dpr-d2plu"><g style="animation-delay:-${i * 0.23}s"><path d="M${x} 44l-1 5" stroke="#d5f1ff" stroke-width="1.6" stroke-linecap="round"/></g></g>`).join("") + `<g class="d2av">${avant()}</g>` + herbe(10, 111, 9, VERT(), 4) + bulles("dpr-b", [[60, 34, 1.8, -4, -28, 0, 4.6], [100, 34, 1.4, 4, -26, 2, 5]]) + bulles("dpt-b", [[70, 50, 2.6, -6, -30, 0.1], [98, 50, 2.4, 6, -32, 0.25], [84, 46, 2, 0, -36, 0.4], [112, 56, 1.8, 10, -26, 0.5]]) + etincs([[100, 64, 4, 0.7], [72, 84, 3, 0.9]]);
  };

  F.train = { vb: "0 0 190 118", w: 46, ar: 1.61 };
  N.train = () => {
    const ro = ROC(0), ro2 = ROC(1), tw = BOIS(), tl = LAITON(), tr = ton("#d9675a", -0.12), tb = ton("#4f8fae", -0.1), tv = ton("#7fae72", -0.08), tn = ton("#46586e");
    const M = pts("M34 96Q38 62 58 50Q66 26 92 24Q118 22 128 48Q150 60 156 96Z", 60), roue = (x, y, r) => ombre(ell(x, y, r, r, 0, 20), tn, { ho: 0.6 }) + `<circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="${tl.b}"/>`;
    const wag = (x, y, t, inn) => ombre(rrect(x, y, 23, 10.4, 2), t, { ho: 0.6 }) + inn + roue(x + 5.4, y + 12, 3.6) + roue(x + 17.6, y + 12, 3.6);
    let tra = ""; for (let i = 0; i < 24; i++) tra += path(rrect(6 + i * 7.6, 106.6, 3.4, 4, 0.6), tw.m);
    return sol(95, 86, 114) + `<g class="d2arr">${[[6, "#7fae72"], [20, "#4f8fae"], [34, "#d9675a"]].map(([x, c]) => ombre(rrect(180 - x, 84, 12, 6.4, 1.4), ton(c, -0.12), { ho: 0.6 }) + `<circle cx="${183 - x}" cy="91" r="1.9" fill="${tn.b}"/><circle cx="${189 - x}" cy="91" r="1.9" fill="${tn.b}"/>`).join("") + path(rrect(147, 80, 3, 5, 0.6), tn.b)}</g>` + ombre(M, ro, { ho: 0.45 }) + ombre(blob(56, 78, 18, 20, 1, 0.9, 34), ro2, { ho: 0.5 }) + ombre(blob(134, 84, 18, 16, 2, 0.9, 34), ro2, { ho: 0.5 }) + grain(M, ro, 40, 8, 1.3) + path(pts("M76 98V82Q78 64 95 64Q112 64 114 82V98Z", 40), "#22313f") + li("M76 98V82Q78 64 95 64Q112 64 114 82V98", ton("#d8c7b4", -0.06).b, 4.4) + li("M75 88h5M76.6 76l4.6 2M84 67.4l2.6 4M95 62.6V67M106 67.4l-2.6 4M113.4 76l-4.6 2M115 88h-5", ro.d, 0.9, 0.7) + ombre(rrect(84, 30, 16, 13, 1), CREME(), { ho: 0.5 }) + ombre([[81, 31], [92, 21], [103, 31]], tr, { ho: 0.5 }) + `<rect class="dpr-fen" x="87" y="34" width="4" height="4.4" fill="#ffd77a"/><rect x="93.4" y="34" width="4" height="9" fill="${tw.d}"/>` + [[64, 46, "#ef8f86"], [124, 44, "#b793d6"], [146, 70, "#f2b56a"], [42, 66, "#f2b56a"]].map(([x, y, c]) => { const k = ton(c, -0.1); return G("dpr-sw2", x, y, [[0, 0, -4, -9], [0, 0, 0.6, -12], [0, 0, 5, -8.6]].map(([a, b, d, e]) => branche(x + a, y + b + 3, x + d, y + e, 2.6, k).join("")).join("")); }).join("") + ombre(blob(95, 109, 90, 4.6, 1, 0.8, 50), ton("#8d8791", -0.02), { ho: 0.4 }) + tra + li("M4 107.4H188", ton("#8fa0b0").b, 1.8) + li("M4 104.6H188", ton("#8fa0b0").h, 1.2) +
      `<g class="d2avt"><g class="dpt-d2cli">` + wag(38, 88, tv, [44, 50, 56].map((x, i) => bille(x, 87, 3.6, ton(["#f4c06c", "#ef8f86", "#7fc3e8"][i], -0.14))).join("")) + wag(66, 88, tb, `<g transform="translate(77 86) scale(.7)">${poisson(0, 0, 1, "#f2cf52", "#f7e09a")}</g>`) + path(rrect(66, 88, 23, 10.4, 2), tb.b) + li("M61 98H66M89 98H95", tn.b, 2) + ombre(rrect(95, 78, 14, 20, 1.6), tr, { ho: 0.6 }) + path(rrect(97.6, 81, 8.8, 7.4, 1), "#ffe7ae") + `<circle cx="102" cy="85.4" r="2.6" fill="${ton("#e9a08a", -0.1).b}"/><circle cx="103" cy="84.8" r=".7" fill="#1b2633"/>` + ombre(rrect(92.4, 74.6, 19, 4.6, 2), tn, { ho: 0.7 }) + ombre(rrect(108, 84, 25, 14, 5), tr, { ho: 0.6 }) + ombre(rrect(113, 83.4, 3, 15, 0.6), tl, { ho: 0.7 }) + ombre(pts("M121 84L119.6 75H129L127.4 84Z", 14), tn, { ho: 0.6 }) + bille(114.6, 81.4, 3, tl) + `<g class="dpr-lum">${lueur(135, 90, 8, "#ffe7a8", 0.2)}</g>` + bille(133.4, 90, 2.8, ton("#ffe9b0", -0.2)) + ombre(pts("M128 98H136L141 105H128Z", 14), tn, { ho: 0.5 }) + roue(101, 100, 5.4) + roue(114, 101, 4.4) + roue(124, 101, 4.4) + li("M101 100.6H124", tl.b, 1.6) + bulles("dpr-b", [[124, 72, 2.6, -8, -26, 0, 3.4], [124, 72, 2, -4, -30, 1.1, 3.8], [124, 72, 1.6, -11, -24, 2.2, 3.6]]) + bulles("dpt-b", [[124, 72, 3.4, -4, -26, 0.05], [124, 72, 2.8, -10, -30, 0.25], [124, 72, 2.4, 2, -34, 0.45]]) + "</g></g>" + herbe(8, 112, 9, VERT(), 4) + herbe(182, 112, 9, ton("#7cb173"), 4);
  };

  F.repaire = { vb: "0 0 160 112", w: 40, ar: 1.43 };
  const POULPE = (k) => {
    const tp = ton(["#e0785e", "#8f7fd6", "#4fa3a8", "#e6a94a"][k], -0.16), vt = ["#f9cdb8", "#dcd4f7", "#c9efe9", "#fbe6bd"][k];
    const bras = (d, w = 7) => { const P = pts(d, 40); let v = ""; P.filter((_, i) => i % 3 === 1 && i > 3).forEach(([x, y], i) => (v += `<circle cx="${f1(x)}" cy="${f1(y + w * 0.2)}" r="${f1(w * 0.17)}" fill="${vt}" fill-opacity=".85"/>`)); return li(d, tp.m, w) + li(d, tp.b, w * 0.72) + v; };
    return G("dpt-d2sca", 82, 100, G("dpr-d2mas", 82, 100, ombre(pts("M62 92Q56 76 64 68Q56 38 84 36Q112 38 104 68Q110 78 104 92Z", 60), tp, { ho: 0.5 }) + [[74, 48, 3], [84, 44, 2.2], [95, 50, 2.6], [88, 53, 1.6]].map(([x, y, r]) => path(ell(x, y, r, r * 0.8), tp.h, 0.6)).join("") + oeil(74, 68, 6) + oeil(94, 68, 6) + li("M80 78Q84 81.4 88 78", tp.d, 1.6) + path(ell(66.4, 76, 3.4, 1.9), "#f9b9a4", 0.7) + path(ell(101.6, 76, 3.4, 1.9), "#f9b9a4", 0.7))) + bras("M66 90Q50 88 40 96Q28 104 22 96Q19 89 27 88") + bras("M100 90Q118 86 126 96Q136 106 142 97Q144 90 137 89") + bras("M74 92Q64 98 58 104Q50 108 46 103", 6.4) + bras("M92 92Q102 98 108 104Q116 108 119 102", 6.4) + bras("M104 78Q120 72 122 58Q122 48 114 48", 5.6);
  };
  N.repaire = () => {
    const ro = ROC(1), ro2 = ROC(0), M = pts("M12 104Q8 70 32 56Q38 24 78 20Q120 18 130 52Q152 66 150 104Z", 70);
    return sol(80, 70, 107) + ombre(M, ro, { ho: 0.45 }) + ombre(blob(30, 84, 20, 22, 1, 0.9, 34), ro2, { ho: 0.5 }) + ombre(blob(134, 86, 17, 19, 2, 0.9, 34), ro2, { ho: 0.5 }) + grain(M, ro, 40, 5, 1.4) + path(pts("M42 104Q38 54 82 52Q124 54 120 104Z", 50), "#1c2c3e") + path(pts("M48 104Q46 60 82 58Q116 60 114 104Z", 50), "#2c4258", 0.8) + `<g class="d2pie"><g>${POULPE(0)}</g></g>` +
      ombre(blob(112, 44, 6.6, 5.4, 1, 1, 22), ton("#f4e6d0", -0.16), { ho: 0.7 }) + li("M107 46Q112 38 117 46M110 48Q112 40 114 48", ton("#e0b9a0").d, 0.8, 0.6) + bille(29, 84, 4.6, ton("#f7f0e6", -0.24)) + ombre(rrect(70, 97, 9, 10, 2), LAITON(), { ho: 0.7 }) + path(ell(74.5, 97, 4.6, 1.4), LAITON().d) + ombre(pts("M84 106L81 99L85.4 102L88 96L90.6 102L95 99L92 106Z", 20), ton("#f3cf6a", -0.14), { ho: 0.7 }) + bille(88, 95.6, 1.3, ton("#e2786f", -0.16)) + ombre(ell(139, 84, 5.4, 5.4, 0, 22), ton("#7fc3d8", -0.14), { ho: 0.8 }) + ombre(blob(60, 107, 5, 3.4, 2, 0.8, 18), ton("#f0a6b4", -0.12), { ho: 0.7 }) + ombre(blob(103, 107.6, 4.4, 3, 1, 0.8, 18), ton("#b9d6a8", -0.1), { ho: 0.7 }) + [[40, 34, "#f2b56a"], [118, 28, "#ef8f86"]].map(([x, y, c]) => { const k = ton(c, -0.1); return G("dpr-sw2", x, y, [[0, 0, -5, -10], [0, 0, 0.6, -14], [0, 0, 6, -10]].map(([a, b, d, e]) => branche(x + a, y + b + 8, x + d, y + e, 3.2, k).join("")).join("")); }).join("") + herbe(8, 107, 9, VERT(), 4) + herbe(154, 107, 9, ton("#7cb173"), 4) + bulles("dpr-b", [[84, 34, 1.6, 2, -26, 0, 5.4]]) + etincs([[29, 80, 4, 0.2], [88, 94, 3.4, 0.4], [139, 80, 3, 0.6]]) + bulles("dpt-b", [[70, 40, 2, -6, -24, 0.2], [98, 40, 1.6, 6, -28, 0.4]]);
  };

  F.hydravion = { vb: "0 0 210 116", w: 54, ar: 1.81 };
  N.hydravion = () => {
    const t = ton("#e9dcc0", -0.06), tr = ton("#d9675a", -0.08), tn = ton("#5b6f86"), tl = LAITON(), F0 = pts("M34 52Q36 36 56 34H112Q150 36 186 22L196 24Q190 44 172 52Q128 72 66 72Q38 70 34 52Z", 80);
    const cor = (x, y, s, c) => { const k = ton(c, -0.1); return G("dpr-sw2", x, y, [[0, 0, -4, -9], [0, 0, 0.6, -12], [0, 0, 5, -8.6], [0.4, -6, 4, -12]].map(([a, b, d, e]) => branche(x + a * s, y + b * s, x + d * s, y + e * s, 2.3 * s, k).join("")).join("")); };
    return sol(104, 84, 110) + enfouir("d2mhy", -6, 216, 106.6, `<g transform="rotate(7 100 70)">` + ombre(pts("M174 26L190 -2H204L198 26Z", 20), tr, { ho: 0.6 }) + ombre(pts("M164 34L206 28Q210 32 206 36L170 42Z", 24), t, { ho: 0.6 }) + [[70, 70, 66, 92], [92, 72, 96, 92], [118, 70, 126, 90]].map((a) => branche(...a, 3.4, tn).join("")).join("") + ombre(pts("M30 90Q36 84 52 86H140Q156 86 160 90Q148 102 120 102H60Q36 102 30 90Z", 50), t, { ho: 0.5 }) + li("M40 93H150", tr.b, 2.6) + ombre(F0, t, { ho: 0.4 }) + path(inter(F0, pts("M30 54Q80 62 130 54T200 30V40Q160 58 120 63T30 62Z", 60)), tr.b, 0.92) + grain(F0, t, 26, 7, 1.1) + li("M64 36V71M96 35V71M132 37L134 64", t.d, 0.9, 0.45) + ombre(pts("M70 36Q74 22 90 22H104Q114 24 118 36Z", 34), ton("#9fd0de", -0.12), { ho: 0.7 }) + li("M86 23V36M102 23V36", t.b, 2.2) + poisson(94, 31, 0.62, "#f58a3c", "#ffb45e") + ombre(pts("M56 44H132Q138 48 132 52L62 58Q52 52 56 44Z", 34), t, { ho: 0.7 }) + li("M66 49H126", t.d, 0.9, 0.4) + [[62, 46], [124, 44]].map(([x, y]) => branche(x + 4, y + 2, x, y - 34, 2.4, tn).join("")).join("") + ombre(pts("M44 8H140Q148 12 140 17L50 20Q38 14 44 8Z", 34), t, { ho: 0.7 }) + path(ell(94, 13.4, 9, 3.4), tr.b) + path(ell(94, 13.4, 5, 1.9), t.h) + [[146, 48], [156, 45]].map(([x, y]) => ombre(ell(x, y, 3.4, 3.4, 0, 18), tn, {}) + `<circle cx="${x}" cy="${y}" r="2.2" fill="#22384a"/>`).join("") + ombre(ell(36, 52, 8, 13, 0, 30), tn, { ho: 0.6 }) + G("dpt-d2tou", 27, 52, ombre(pts("M25 52Q19 34 25 22Q32 34 29 52Z", 24), BOIS(), { ho: 0.7 }) + ombre(pts("M29 52Q35 70 29 82Q22 70 25 52Z", 24), BOIS(), { ho: 0.5 })) + bille(27, 52, 4.4, tl) + cor(76, 9, 0.9, "#ef8f86") + cor(120, 9, 1, "#b793d6") + cor(150, 32, 1, "#f2b56a") + cor(196, 0, 0.6, "#ef8f86") + G("dpr-sw", 108, 58, path(pts("M106 57Q100 76 106 88Q112 76 110 57Z", 24), VERT().b)) + ombre(blob(168, 30, 5, 3, 1, 0.9, 20), ton("#e8a0ae", -0.1), { ho: 0.6 }) + "</g>") + bourrelet(96, 107, 66, 3) + ombre(blob(24, 107, 12, 6, 2, 0.8, 24), ROC(1), { ho: 0.5 }) + cor(24, 101, 1, "#f2b56a") + herbe(176, 110, 11, VERT(), 5) + herbe(46, 109, 8, ton("#7cb173"), 4) + bulles("dpr-b", [[90, 14, 1.8, 3, -24, 0, 5], [140, 34, 1.4, -2, -28, 2.4, 5.4]]) + bulles("dpt-b", [[28, 40, 2.6, -8, -26, 0.1], [22, 56, 2.2, -12, -22, 0.25], [32, 30, 1.8, -2, -28, 0.4]]);
  };

  F.ronde = { vb: "0 0 150 130", w: 34, ar: 1.15 };
  /* quatre figures : même nombre de poissons, placés à distance égale le long du tracé ; toucher = ils nagent vers la suivante */
  const NR = 26;
  const etaler = (P) => {
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const R = rng(12), out = []; let j = 1;
    for (let i = 0; i < NR; i++) { const s = (L[L.length - 1] * (i + 0.5)) / NR; while (L[j] < s) j++; const u = (s - L[j - 1]) / (L[j] - L[j - 1] || 1), a = P[j - 1], c = P[j]; out.push([a[0] + (c[0] - a[0]) * u + (R() - 0.5) * 2.4, a[1] + (c[1] - a[1]) * u + (R() - 0.5) * 2.4, (Math.atan2(c[1] - a[1], c[0] - a[0]) * 180) / Math.PI + (R() - 0.5) * 12]); }
    return out;
  };
  const trace = (n, f) => [...Array(n + 1)].map((_, i) => f(i / n));
  let FIG = null;
  const FIGURES = () => FIG || (FIG = [
    trace(240, (u) => { const a = u * TAU; return [75 + 3.5 * 16 * Math.sin(a) ** 3, 56 - 3.5 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }),
    trace(200, (u) => { const k = u * 10, i = Math.floor(k) % 10, v = k - Math.floor(k), S = (q) => { const r = q % 2 ? 25 : 56, a = (q * TAU) / 10; return [75 + Math.sin(a) * r, 60 - Math.cos(a) * r]; }, A = S(i), C = S(i + 1); return [A[0] + (C[0] - A[0]) * v, A[1] + (C[1] - A[1]) * v]; }),
    trace(260, (u) => { const a = u * TAU * 2.7, r = 9 + 47 * u; return [75 + Math.cos(a) * r * 1.08, 58 + Math.sin(a) * r * 0.94]; }),
    pts("M44 58Q64 22 96 24Q128 30 134 58Q128 88 96 92Q64 94 44 58L16 36Q26 58 16 80L44 58", 200),
  ].map(etaler));
  const pose = ([x, y, r]) => `translate(${f1(x)}px, ${f1(y)}px) rotate(${f1(r)}deg)`;
  N.ronde = () => {
    const C = ["#7fb8e0", "#a9d6ee", "#6fa0d0", "#f4c06c"], T = C.map((c) => ton(c, -0.14));
    const petit = (t, s) => `<g transform="scale(${s})"><path d="M-5 0L-9.6 -3.4L-8.4 0L-9.6 3.4Z" fill="${t.m}"/><path d="M7.4 0Q3 -4 -2 -3.6Q-5 -2 -6 0Q-5 2 -2 3.6Q3 4 7.4 0Z" fill="${t.b}"/><path d="M7 .4Q3 4 -2 3.6Q-5 2 -6 .3Q0 2 7 .4Z" fill="${t.m}"/><circle cx="4.2" cy="-.7" r="1" fill="#1b2633"/></g>`;
    const s = FIGURES()[0].map((p, i) => `<g class="d2ro" style="transform:${pose(p)}">${petit(T[i % 9 === 4 ? 3 : i % 3], f1(0.94 + (i % 4) * 0.07))}</g>`).join("");
    return G("dpr-d2mon", 75, 60, s) + sol(75, 30, 126) + ombre(blob(75, 122, 22, 7, 1, 0.8, 34), ROC(0), { ho: 0.5 }) + ombre(blob(88, 124, 9, 4, 2, 0.8, 22), ROC(1), { ho: 0.5 }) + herbe(62, 119, 8, VERT(), 4) + bulles("dpt-b", [[60, 90, 1.8, -4, -26, 0.2], [90, 90, 1.6, 4, -28, 0.35], [75, 98, 2, 0, -30, 0.5]]);
  };

  F.manege = { w: 40, ar: 1, vb: "0 0 150 150" };
  N.manege = () => {
    const r = ton("#e2786f", -0.12), c = CREME(), tl = LAITON(), tb = ton("#6f8fb0", -0.05), tb2 = ton("#567493"), n = 10;
    let toit = "", lamb = ""; const X = (k) => 75 - Math.cos((k / n) * Math.PI) * 66;
    for (let k = 0; k < n; k++) { const t = k % 2 ? c : r, a = X(k), b = X(k + 1), y = (x) => 48 + Math.sin(Math.acos(Math.max(-1, Math.min(1, (x - 75) / 66)))) * 8; toit += path(pts(`M75 12Q${75 + (a - 75) * 0.42} 34 ${a} ${y(a)}L${b} ${y(b)}Q${75 + (b - 75) * 0.42} 34 75 12Z`, 50), t.b); const w = b - a; lamb += path([[a, y(a) - 0.6], [b, y(b) - 0.6], [b, y(b) + 7], ...pts(`M${b} ${y(b) + 7}Q${(a + b) / 2} ${(y(a) + y(b)) / 2 + 16} ${a} ${y(a) + 7}`, 12)], (k % 2 ? r : c).b); }
    const TP = pts("M75 12Q48 34 9 48Q40 56 75 56T141 48Q102 34 75 12Z", 80), cheval = [[28, 98, 0.98, "#f2b56a", "#5f97c0", 0], [58, 91, 1.12, "#8ecbc0", "#e2786f", 1.1], [93, 98, 1.12, "#e9a0b4", "#e8c25c", 2.1], [122, 90, 0.98, "#a99bd8", "#6fae84", 3]];
    return (
      sol(75, 66, 143) + ombre(pts("M8 132V138Q75 152 142 138V132Z", 60), tb2, { ho: 0.3 }) + ombre(ell(75, 131, 67, 10.6, 0, 60), tb, { ho: 0.45 }) + path(ell(75, 129.6, 58, 7.8), ton("#a9c4d6", -0.08).b, 0.65) + [18, 38, 60, 84, 108, 130].map((x, i) => { const y = 139 + Math.sin(((x - 8) / 134) * Math.PI) * 6; return `<g class="dpr-lum" style="animation-delay:-${i * 0.6}s"><circle cx="${x}" cy="${f1(y)}" r="3.4" fill="#ffe7a8" fill-opacity=".25"/><circle cx="${x}" cy="${f1(y)}" r="1.8" fill="#ffedb8"/></g>`; }).join("") +
      path([[14, 50], [136, 50], [130, 66], [20, 66]], NUIT, 0.22) + ombre(rrect(66, 50, 18, 80, 2), c, { ho: 0.35 }) + [58, 74, 90, 106, 120].map((y, i) => path([[66, y], [84, y - 7], [84, y - 1], [66, y + 6]], (i % 2 ? tl : r).b, 0.8)).join("") + voile(rrect(66, 50, 18, 80, 2), 0.2) +
      cheval.map(([x, y, s, a, b, d]) => { const u = Math.acos((75 - x) / 58) / Math.PI; return `<g class="d2che" style="transform:translateX(${x - 75}px);animation-delay:-${f1(u * 14)}s">${ombre(rrect(73.8, 52, 2.4, 78, 1), tl, { ho: 0.7 })}<g class="dpr-d2man" style="animation-delay:-${d}s"><g class="dpt-d2cli" style="animation-delay:${f1(d * 0.07)}s">${hippo(75, y, s, a, b)}${bille(75, y - 24.5 * s, 1.7, tl)}</g></g></g>`; }).join("") +
      lamb + `<g>${toit}</g>` + voile(TP, 0.24) + `<g class="d2nuit"><g class="dpr-lum">${halo(75, 60, 78, 44, "#ffdf9a", 0.022)}</g></g>` + li("M9 48Q40 56 75 56T141 48", tl.b, 2.2) + li("M9 47.4Q40 55.4 75 55.4", tl.h, 0.8, 0.8) + [16, 40, 75, 110, 134].map((x, i) => `<g class="dpr-lum" style="animation-delay:-${i * 0.9}s"><circle cx="${x}" cy="${f1(48 + Math.sin(Math.acos((x - 75) / 66)) * 8)}" r="3.6" fill="#ffe7a8" fill-opacity=".3"/><circle cx="${x}" cy="${f1(48 + Math.sin(Math.acos((x - 75) / 66)) * 8)}" r="1.7" fill="#fff0c0"/></g>`).join("") +
      ombre(ell(75, 11.4, 5, 4.4), tl, { ho: 0.8 }) + ombre(pts("M75 -2L77 4L83 4L78 7.6L80 13L75 9.6L70 13L72 7.6L67 4L73 4Z", 40), ton("#f3cf6a", -0.16), { ho: 0.7 }) + herbe(6, 142, 9, VERT(), 4) + herbe(145, 142, 7, ton("#7cb173"), 3) +
      etincs([[30, 40, 3.4, 0.1], [112, 36, 3, 0.25], [75, 26, 3.4, 0.4], [50, 76, 2.6, 0.5]]) + bulles("dpt-b", [[40, 66, 2.2, -4, -30, 0.2], [106, 66, 2, 4, -32, 0.4]])
    );
  };

  F.immeuble = { vb: "0 0 130 146", w: 30, ar: 0.89 };
  const FEN = [[42, 38], [78, 36], [36, 68], [66, 66], [94, 66], [34, 100], [66, 98], [96, 98]];
  const HAB = [
      (x, y) => li(`M${x} ${y + 12}Q${x - 2} ${y + 2} ${x} ${y}`, ton("#8fb56f", -0.08).b, 6) + ombre(ell(x, y, 5, 4.4, 0, 20), ton("#8fb56f", -0.08), { ho: 0.6 }) + `<circle cx="${x + 1.6}" cy="${y - 1}" r="1.2" fill="#1b2633"/>` + li(`M${x + 1} ${y + 2}h3.4`, "#4b6b40", 0.9),
      (x, y) => `<g transform="translate(${x} ${y + 1})">${poisson(0, 0, 0.72, "#f58a3c", "#ffb45e")}</g>`,
      (x, y) => ombre(blob(x, y + 5, 6.4, 5, 1, 1, 20), ton("#d9675a", -0.14), { ho: 0.6 }) + `<circle cx="${x - 2.4}" cy="${y - 1}" r="1.8" fill="#fff"/><circle cx="${x + 2.4}" cy="${y - 1}" r="1.8" fill="#fff"/><circle cx="${x - 2.2}" cy="${y - 0.8}" r="1" fill="#1b2633"/><circle cx="${x + 2.6}" cy="${y - 0.8}" r="1" fill="#1b2633"/>`,
      (x, y) => hippo(x + 1, y + 7, 0.62, "#f2b56a", "#8ecbc0"),
      (x, y) => ombre(pts(`M${x - 6} ${y + 9}Q${x - 7} ${y - 5} ${x} ${y - 5.4}Q${x + 7} ${y - 5} ${x + 6} ${y + 9}Z`, 24), ton("#b28ad0", -0.14), { ho: 0.6 }) + `<circle cx="${x - 2.2}" cy="${y}" r="1.7" fill="#fff"/><circle cx="${x + 2.4}" cy="${y}" r="1.7" fill="#fff"/><circle cx="${x - 2}" cy="${y + 0.2}" r="1" fill="#1b2633"/><circle cx="${x + 2.6}" cy="${y + 0.2}" r="1" fill="#1b2633"/>`,
      (x, y) => crevette(x - 1, y + 5, 0.56, 1),
      (x, y) => `<g transform="translate(${x} ${y + 1})">${poisson(0, 0, 0.72, "#6fb3d8", "#f2cf52")}</g>`,
      (x, y) => ombre(ell(x, y + 5, 7, 6, 0, 22), ton("#7f9f5c", -0.06), { ho: 0.6 }) + ombre(ell(x + 1, y - 1, 3.8, 3.4, 0, 18), ton("#a9c47c", -0.08), { ho: 0.6 }) + `<circle cx="${x + 2.4}" cy="${y - 1.6}" r=".9" fill="#1b2633"/>`,
  ];
  N.immeuble = () => {
    const ro = ROC(2), ro2 = ROC(0), tl = LAITON(), M = pts("M16 138Q10 110 20 92Q14 64 30 50Q30 22 58 16Q84 6 100 30Q118 44 112 70Q124 92 118 138Z", 90), R = FEN;
    let f = ""; R.forEach(([x, y], i) => { const w = 10.6, id = "d2cim" + i, on = i !== 2; const c = ell(x, y, w, w, 0, 30); f += ombre(ell(x, y, w + 2.6, w + 2.6, 0, 30), ton(["#d9b9a0", "#c9a9b4"][i % 2], -0.02), { ho: 0.7 }) + path(c, "#2b3f54") + (on ? `<g class="dpr-fen" style="animation-delay:-${i * 1.3}s">${path(c, "#ffd98f", 0.75)}</g>` : "") + `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${w}"/></clipPath><g clip-path="url(#${id})"><g class="dpt-d2voi" data-i="${i}" style="animation-delay:${f1((i * 0.13) % 0.5)}s">${HAB[i](x, y)}</g></g>`; });
    const jard = [[34, 82, 0], [96, 81, 1], [66, 113, 0]].map(([x, y, k]) => ombre(rrect(x - 9, y, 18, 4.4, 1.6), BOIS(), { ho: 0.6 }) + herbe(x, y, 5, VERT(), 6) + [[-4, "#ffd9cf"], [2, "#fff0b8"], [6, "#f0a6cc"]].map(([d, c]) => `<circle cx="${x + d}" cy="${y - 2.6}" r="1.4" fill="${c}"/>`).join("")).join("");
    return sol(66, 54, 140) + ombre(M, ro, { ho: 0.4 }) + ombre(blob(30, 122, 18, 19, 1, 0.9, 34), ro2, { ho: 0.45 }) + ombre(blob(106, 124, 16, 16, 2, 0.9, 34), ro2, { ho: 0.45 }) + grain(M, ro, 60, 6, 1.4) + f + jard + path(pts("M56 138V126Q58 118 66 118Q74 118 76 126V138Z", 28), "#3a2c30") + ombre(pts("M58 138V127Q59 120 66 120Q73 120 74 127V138Z", 28), ton("#5fa7a4", -0.1), { ho: 0.6 }) + bille(71, 130, 1.4, tl) + ombre(rrect(79, 122, 9, 13, 1), CREME(), { ho: 0.5 }) + [125, 128, 131].map((y) => li(`M81 ${y}h5`, "#8a7a66", 1)).join("") + [[44, 18, "#ef8f86"], [92, 14, "#b793d6"], [70, 8, "#f2b56a"]].map(([x, y, c]) => { const k = ton(c, -0.1); return G("dpr-sw2", x, y, [[0, 0, -5, -8], [0, 0, 0.6, -11], [0, 0, 6, -8]].map(([a, b, d, e]) => branche(x + a, y + b + 6, x + d, y + e, 3, k).join("")).join("")); }).join("") + li("M86 22L108 30", "#cbbfae", 0.9) + [[91, 23.6, "#ef8f86"], [98, 26.2, "#a9d6ee"], [104, 28.4, "#f7e79a"]].map(([x, y, c]) => path([[x - 2.6, y], [x + 2.6, y + 1], [x + 2, y + 7], [x - 2.6, y + 6]], ton(c, -0.16).b)).join("") + herbe(8, 140, 10, VERT(), 5) + herbe(124, 140, 9, ton("#7cb173"), 4) + bulles("dpr-b", [[60, 8, 1.6, 2, -20, 0, 5.4]]) + bulles("dpt-b", [[42, 30, 1.8, -3, -22, 0.2], [94, 58, 1.6, 6, -26, 0.4]]);
  };

  F.baleine = { w: 58, ar: 1.62, vb: "0 0 200 123" };
  N.baleine = () => {
    const t = ton("#7f9bb8", -0.04), tv = ton("#d9d6c8", -0.06), tm = ton("#7fae72", -0.06), tm2 = ton("#5f9668");
    const C = pts("M14 88C10 62 34 42 74 42C110 42 128 60 146 70C158 76 166 70 169 58C171 50 168 44 160 40C168 34 177 38 180 45C184 38 193 35 199 41C190 45 186 52 185 62C183 82 170 100 146 107C116 116 60 118 34 112C20 108 15 100 14 88Z", 130), V = inter(C, pts("M8 92Q40 98 70 100T140 118H20Z", 40)), ventre = pts("M14 91Q34 99 66 99Q98 100 128 111Q80 118 34 112C22 109 15 100 14 91Z", 70);
    const mousse = pts("M28 57Q40 44 74 41Q112 41 136 64Q128 66 122 62Q117 70 108 63Q101 73 92 63Q84 72 75 61Q66 71 57 60Q50 66 44 59Q36 64 28 57Z", 90);
    let sil = ""; for (let k = 0; k < 5; k++) sil += li(`M${22 + k * 5} ${96 + k * 2.7}Q${54 + k * 7} ${102 + k * 1.8} ${100 + k * 4} ${106 + k * 1}`, tv.d, 0.9, 0.38);
    const arbre = branche(84, 44, 82, 26, 3.4, ton("#8a6a52")).join("") + branche(82, 32, 90, 22, 2, ton("#8a6a52")).join("") + G("dpr-sw", 83, 40, [[76, 21, 8.4], [87, 15, 9.4], [94, 22, 7]].map(([x, y, r], i) => ombre(blob(x, y, r, r * 0.84, i + 1, 0.9, 32), ton(["#6fa873", "#82b97a", "#78b083"][i], -0.05), { ho: 0.55 })).join("") + [[74, 19], [84, 11], [90, 17], [96, 22], [80, 23]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#ffd9cf"/>`).join(""));
    const maison = ombre(rrect(54, 33, 12, 12, 0.6), CREME(), { ho: 0.5 }) + ombre([[51.6, 34], [60, 25.4], [68.4, 34]], ton("#d9776a", -0.1), { ho: 0.5 }) + `<rect x="57" y="38" width="3.4" height="7" rx="1.4" fill="${BOIS().d}"/><rect class="dpr-fen" x="62" y="37" width="2.8" height="2.8" rx=".5" fill="#ffd77a"/>` + ombre(rrect(63, 25.6, 2.4, 5, 0.4), ton("#b98a72"), {});
    const cor = (x, y, s, c) => { const k = ton(c, -0.1); return G("dpr-sw2", x, y, [[0, 0, -4, -9], [0, 0, 0.6, -12], [0, 0, 5, -8.6], [0.4, -6, 4, -12], [-2, -5, -6.4, -9]].map(([a, b, d, e]) => branche(x + a * s, y + b * s, x + d * s, y + e * s, 2.1 * s, k).join("")).join("")); };
    return (
      sol(92, 84, 117) + G("dpr-d2bal", 90, 116,
        cor(112, 51, 1.1, "#ee8f86") + cor(40, 49, 0.9, "#f2b56a") + maison + arbre + cor(126, 58, 0.8, "#b793d6") + [[70, 42, 8], [98, 44, 9], [48, 47, 7], [104, 47, 7]].map(([x, y, h]) => herbe(x, y, h, tm, 5)).join("") +
        ombre(C, t, { ho: 0.4 }) + path(V, tv.b) + path(ventre, tv.b) + path(inter(ventre, ell(90, 118, 70, 12)), tv.m, 0.6) + sil + grain(C, t, 40, 9, 1.3) + ombre(mousse, tm, { ho: 0.4 }) + grain(mousse, tm, 24, 3, 1.1) + [[36, 54], [66, 52], [90, 52], [116, 57], [80, 58]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.5" fill="${["#ffd9cf", "#fff0b8", "#ffffff"][i % 3]}"/><circle cx="${x + 3.4}" cy="${y + 1.6}" r="1.1" fill="#fff"/>`).join("") +
        G("dpt-d2nag", 72, 98, ombre(pts("M66 94Q88 92 100 106Q104 116 92 115Q74 112 64 101Z", 50), t, { ho: 0.6 })) + li("M160 40Q168 44 172 52M199 41Q190 45 184 53", t.h, 1.1, 0.5) +
        li("M15 90Q30 95 47 88", t.d, 1.6, 0.8) + li("M47 88Q50 86.4 50 83.6", t.d, 1.4, 0.7) + `<g class="dpt-d2fer">${li("M37.6 79Q42 83.4 46.8 79", "#1b2c3e", 1.9)}${li("M38.4 82.4l-1.6 1.7M42.2 83.6v2.2M46 82.4l1.6 1.7", "#1b2c3e", 0.9)}</g><g class="dpt-d2ouv"><circle cx="42.4" cy="79" r="4.4" fill="#fff"/><circle cx="41.4" cy="79" r="3.1" fill="#1b2c3e"/><circle cx="40.4" cy="77.8" r="1.1" fill="#fff"/></g>` + path(ell(32, 85.6, 4.4, 2), "#f0a3a0", 0.35) + path(ell(28, 66, 4.4, 2.2, -0.6), tv.b, 0.6) + `<circle cx="22" cy="73" r="1.6" fill="${tv.b}" fill-opacity=".6"/>`) +
      herbe(12, 116, 10, VERT(), 5) + herbe(150, 114, 11, ton("#7cb173"), 5) + bulles("dpr-b", [[54, 42, 1.8, 2, -34, 0, 5.6], [51, 42, 1.2, -3, -30, 1.8, 6], [56, 41, 1, 4, -30, 3.5, 5.2]]) + bulles("dpt-b", [[52, 40, 3.2, -6, -34, 0.1], [54, 38, 2.6, 2, -40, 0.22], [56, 40, 2.2, 8, -34, 0.34], [53, 40, 1.8, -2, -44, 0.5]]) + poussiere(90, 115, 100)
    );
  };


  AQD2.avant = avant;

  /* place de départ (x en % du bassin) */
  Object.assign(F.bouee, { x: 60, b: 58, k: "float" });
  Object.assign(F.ronde, { x: 30, b: 34 });
  Object.entries({ panneau: 8, lavage: 28, train: 26, repaire: 30, hydravion: 20, manege: 30, immeuble: 62, baleine: 18 }).forEach(([k, x]) => (F[k].x = x));

  /* lueur du soir par-dessus le bassin (GLW de panneau.js) */
  if (typeof GLW === "object")
    Object.assign(GLW, {
      bouee: () => [[50, 5, 80, "#ffe39a"]],
      panneau: () => [[49, 26, 70, "#ffd98f"]],
      lavage: () => [[29, 29, 60, "#ffe7a8"], [141, 29, 60, "#ffe7a8"]],
      train: () => [[90, 37, 60, "#ffd77a"]],
      manege: () => [[75, 66, 150, "#ffd98f"], ...[[16, 51], [40, 55], [75, 56], [110, 55], [134, 51], [18, 141], [38, 143], [60, 145], [84, 145], [108, 143], [130, 141]].map(([x, y]) => [x, y, 34, "#ffe7a8"])],
      immeuble: () => FEN.filter((_, i) => i !== 2).map(([x, y]) => [x, y, 46, "#ffcf87"]),
      baleine: () => [[62, 38, 60, "#ffd77a"]],
    });

  /* la nuit assombrit tout le décor (filtre du bassin) : chaque lampe reçoit aussi un cœur vif dans le calque des lueurs */
  if (typeof GLW === "object")
    DECO.forEach((d) => {
      const f = d.n2 && GLW[d.id];
      f && (GLW[d.id] = () => f().flatMap((p) => [p, [p[0], p[1], p[2] * 0.3, p[3]]]));
    });

  /* ---------- toucher ---------- */
  const { note, glisse } = son,
    suite = (L, pas, v = 0.07, t0 = 0) => L.forEach((f, i) => note(f, t0 + i * pas, v)),
    fondu = (g, html) => {
      const n = document.createElementNS("http://www.w3.org/2000/svg", "g");
      n.innerHTML = AQD2.ici(g, html);
      while (g.children.length > 1) g.firstElementChild.remove();
      const v = g.firstElementChild;
      g.appendChild(n);
      n.animate && n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1100, easing: "ease-in-out" });
      setTimeout(() => v && v.remove(), 1150);
    };
  /* cloche de bronze : fondamentale, tierce mineure, quinte, octave */
  const cloche = (t, v) => [[329.63, 1], [392, 0.45], [493.88, 0.35], [659.25, 0.5], [987.77, 0.2]].forEach(([f, k]) => glisse(f, f * 0.999, 1.6, t, v * k, "sine"));
  TOUCHER.bouee = () => (cloche(0.12, 0.1), cloche(0.82, 0.06), !0);
  TOUCHER.panneau = () => ([0, 0.12, 0.24, 0.36, 0.48].forEach((t, i) => (glisse(300 + i * 40, 190 + i * 30, 0.05, t, 0.1), glisse(300 + i * 40, 200 + i * 30, 0.05, t + 0.85, 0.06))), !0);
  /* les brosses ; un poisson libre vient se faire laver si le décor est dans le bassin (decors-2-lavage.js) */
  TOUCHER.lavage = (el) => {
    for (let i = 0; i < 7; i++) glisse(700 + (i % 2) * 260, 900 - (i % 2) * 260, 0.13, i * 0.14, 0.025, "sine");
    AQD2.laver && AQD2.laver(el);
    return !0;
  };
  /* sifflet à deux tons, puis tchou-tchou */
  TOUCHER.train = () => ([[0, 0.28], [0.36, 0.62]].forEach(([t, d]) => [587.33, 739.99, 880].forEach((f) => glisse(f, f * 1.01, d, t, 0.035, "triangle"))), [1.1, 1.32, 1.52, 1.7].forEach((t) => glisse(210, 90, 0.08, t, 0.07)), !0);
  TOUCHER.repaire = (el) => {
    const g = el.querySelector(".d2pie"), m = ((+el.dataset.po || 0) + 1) % 4;
    el.dataset.po = m;
    g && fondu(g, POULPE(m));
    glisse(260, 390, 0.4, 0, 0.06, "sine");
    glisse(390, 310, 0.5, 0.4, 0.05, "sine");
    return suite([1046.5, 1318.5], 0.12, 0.04, 0.9), !0;
  };
  /* l'hélice démarre, ronronne, s'arrête */
  TOUCHER.hydravion = () => ([0, 0.14, 0.26].forEach((t) => glisse(110, 90, 0.07, t, 0.07)), glisse(82, 128, 0.8, 0.38, 0.07), glisse(128, 74, 0.9, 1.1, 0.06), !0);
  TOUCHER.ronde = (el) => {
    const L = FIGURES(), m = ((+el.dataset.ro || 0) + 1) % L.length;
    el.dataset.ro = m;
    el.querySelectorAll(".d2ro").forEach((g, i) => {
      g.style.transitionDelay = `${(i % 8) * 0.04}s`;
      g.style.transform = pose(L[m][i]);
    });
    glisse(400, 760, 0.6, 0, 0.03, "sine");
    return suite([[523.25, 659.25, 783.99], [587.33, 880, 1174.7], [659.25, 783.99, 987.77], [440, 587.33, 698.46]][m], 0.14, 0.06, 0.45), !0;
  };
  /* petite valse originale */
  TOUCHER.manege = () => {
    [[0, 392], [0.6, 440], [1.2, 349.23], [1.8, 392]].forEach(([t, f]) => (note(f / 2, t, 0.09), note(f, t + 0.2, 0.035), note(f * 1.25, t + 0.4, 0.035)));
    return [[783.99, 0], [987.77, 0.2], [1174.7, 0.4], [1046.5, 0.6], [880, 1], [1046.5, 1.2], [880, 1.4], [698.46, 1.6], [783.99, 1.8]].forEach(([f, t]) => note(f, t, 0.065)), !0;
  };
  /* on sonne ; chacun descend, un autre voisin apparaît à la fenêtre */
  TOUCHER.immeuble = (el) => {
    const d = ((+el.dataset.im || 0) + 1 + Math.floor(Math.random() * 6)) % 8;
    const k = d === (+el.dataset.im || 0) ? (d + 1) % 8 : d;
    el.dataset.im = k;
    el.querySelectorAll(".dpt-d2voi").forEach((g) => {
      const i = +g.dataset.i;
      setTimeout(() => (g.innerHTML = AQD2.ici(g, HAB[(i + k) % 8](...FEN[i]))), 560 + ((i * 0.13) % 0.5) * 1000);
    });
    return note(659.25, 0, 0.13), note(523.25, 0.34, 0.13), !0;
  };
  /* chant grave, puis le souffle */
  TOUCHER.baleine = () => (glisse(130, 196, 0.8, 0, 0.09), glisse(196, 147, 0.9, 0.7, 0.07), [0.2, 0.32, 0.45, 0.6].forEach((t, i) => glisse(700 + i * 120, 1100 + i * 120, 0.1, t, 0.02, "sine")), !0);

  AQD2.appliquer();
})();
