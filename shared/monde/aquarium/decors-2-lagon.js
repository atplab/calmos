/* Lagon, niveaux 1 à 10 : le deuxième décor de chaque niveau (outils et réactions : decors-2.js).
   canard = couine et fait une culbute ; masque = un petit poisson y habite ; moulin = les ailes s'emballent ;
   xylophone = chaque coquillage joue sa note, la baguette joue la gamme ; bocal = le petit poisson vient au doigt ;
   paillote et phare = s'allument le soir (et au toucher) ; glaces = un cornet d'un autre parfum à chaque toucher ;
   photo = sort la photo d'un poisson de l'aquarium ouvert ; montgolfiere = s'envole. */
(() => {
  if (!window.AQD2) return;
  const { ton, ombre, blob } = AQPEINT,
    { TAU, f1, mix, NUIT, rng, path, cut, ell, inter, voile, grain, sol, bulles, etincs, poussiere, G, rrect, branche } = AQPEINT.O,
    { F, N, TOUCHER, H, son } = AQD2,
    { enfouir, bourrelet, surSable, pts, halo, li, bille, lueur, herbe, poisson, crevette, VERT, BOIS, LAITON, CREME } = H;
  /* cornet : C = parfums (boules empilées) */
  const CORNET = (x, y, s, C) => ombre([[x - 5 * s, y], [x + 5 * s, y], [x, y + 13 * s]], ton("#d9a25e", -0.08), { ho: 0.5 }) + li(`M${x - 3 * s} ${y + 2 * s}L${x + 1.4 * s} ${y + 8 * s}M${x + 3 * s} ${y + 2 * s}L${x - 1.4 * s} ${y + 8 * s}`, "#8a5c34", 0.7 * s, 0.6) + C.map((c, i) => bille(x + (i % 2 ? 0.8 : -0.4) * s, y - 2 * s - i * 6.4 * s, (5.6 - i * 0.5) * s, ton(c, -0.18))).join("");

  F.canard = { w: 17, ar: 1.05, vb: "0 0 100 95" };
  N.canard = () => {
    const t = ton("#ffcf3d", -0.2), to = ton("#f2843c", -0.12);
    t.m = mix(t.b, "#a85f2c", 0.32); t.d = mix(t.b, "#8a4a30", 0.5);
    return G("dpr-d2mon", 50, 80, G("dpt-d2cul", 50, 60,
      ombre(pts("M12 58Q4 46 8 38Q18 46 30 46Q44 46 50 50Q74 46 86 58Q90 84 54 86Q18 86 12 58Z", 90), t, { ho: 0.45 }) + ombre(ell(64, 32, 21, 20.4, 0, 48), t, { ho: 0.6 }) + ombre(pts("M58 24Q52 10 62 8Q60 14 68 13Q64 18 70 20Z", 24), t, { ho: 0 }) +
      ombre(pts("M80 30Q92 25 98 31Q96 36 84 37Q78 36 80 30Z", 30), to, { ho: 0.7 }) + path(pts("M81 36Q90 37 95 35Q90 42 82 40Z", 20), to.m) + ombre(pts("M24 58Q40 50 56 60Q52 74 36 74Q24 72 24 58Z", 44), ton("#f7bd2e", -0.12), { ho: 0.5 }) + li("M33 66Q42 70 51 64M30 61Q36 63 40 62", t.d, 1.2, 0.35) +
      `<ellipse cx="70" cy="28" rx="3.6" ry="4.6" fill="#1b2633"/><circle cx="71.4" cy="26" r="1.5" fill="#fff"/>` + path(ell(75, 39, 4, 2.2), "#f59a6a", 0.5) + li("M50 48Q62 54 76 48", t.d, 1.2, 0.35))) + bulles("dpr-b", [[84, 86, 1.6, 4, -34, 0, 5]]) + bulles("dpt-b", [[90, 34, 3, 6, -22, 0.1], [92, 32, 2, 9, -26, 0.3], [88, 30, 2.2, 1, -28, 0.45]]);
  };

  F.masque = { w: 22, ar: 1.54, vb: "0 0 120 78" };
  N.masque = () => {
    const tb = ton("#3f8fb0", -0.12), tn = ton("#37506a"), tr = ton("#ef7d5e", -0.14), M = pts("M14 44Q14 28 34 28H78Q98 28 98 44Q98 68 78 70Q68 70 64 60Q56 50 48 60Q44 70 34 70Q14 68 14 44Z", 110), g = (s) => pts(`M${56 + 5 * s} 48Q${56 + 7 * s} 35 ${56 + 22 * s} 35Q${56 + 36 * s} 35 ${56 + 36 * s} 46Q${56 + 35 * s} 62 ${56 + 22 * s} 63Q${56 + 11 * s} 62 ${56 + 5 * s} 48Z`, 60);
    const tuba = li("M66 77Q108 80 109 56V16", tr.m, 8.4) + li("M66 76Q107.4 78.4 107.8 56V16", tr.b, 6) + li("M106 54V17", tr.h, 1.6, 0.6) + ombre(rrect(103.6, 8, 11, 11, 2), ton("#f6d15a", -0.12), { ho: 0.6 });
    const verre = (s) => path(g(s), "#17384c") + path(inter(g(s), ell(56 + 21 * s, 60, 17, 14)), "#4f97a6", 0.55);
    const reflet = (s) => path(inter(g(s), ell(56 + 18 * s - 6, 41, 9, 4.4, -0.5)), "#fff", 0.36);
    const corps = li("M16 42Q4 50 14 66Q24 80 44 81", tn.b, 5) + ombre(M, tb, { ho: 0.4 }) + li("M16 42Q17 30 34 30.6H76", tb.h, 1.4, 0.7) + verre(-1) + verre(1) + `<g class="dpr-d2sca">${poisson(78, 47, 0.95, "#f7c948", "#fbe08a")}</g>` + reflet(-1) + reflet(1) + ombre(pts("M50 56Q56 50 62 56L64 69Q56 75 48 69Z", 30), ton("#4aa3c4", -0.12), { ho: 0.5 });
    return bourrelet(60, 66, 54, 1) + enfouir("d2ems", -20, 140, 65, tuba + G("dpt-d2sca", 56, 72, `<g transform="rotate(-6 56 62)">${corps}</g>`), 0.6) +
      surSable(ombre(ell(20, 70, 4.4, 3), ton("#f2c3b4", -0.1), { ho: 0.6 }) + herbe(5, 70, 8, VERT(), 3) + herbe(97, 70, 6, ton("#7cb173"), 3)) + bulles("dpr-b", [[109, 6, 1.8, 2, -20, 0, 4.4], [108, 6, 1.2, -2, -18, 2, 4.8]]) + bulles("dpt-b", [[109, 4, 3, 2, -20, 0.1], [107, 4, 2.2, -4, -22, 0.3], [111, 4, 1.8, 6, -24, 0.45]]) + surSable(poussiere(56, 68, 60));
  };

  F.moulin = { w: 26, ar: 0.86, vb: "0 0 110 128" };
  N.moulin = () => {
    const tm = CREME(), tb = ton("#d9776a", -0.1), tw = BOIS(), corps = [[34, 122], [76, 122], [69, 54], [41, 54]], vo = ["#f3c0a8", "#f6e2b8", "#a9d6cf", "#c9b6e6"];
    const coq = (c) => { const t = ton(c, -0.12), P = pts("M55 40Q44 26 41 14Q42 3 55 2Q68 3 69 14Q66 26 55 40Z", 50); let s = ombre(P, t, { ho: 0.5 }); [45, 50, 55, 60, 65].forEach((x) => (s += li(`M55 38Q${55 + (x - 55) * 0.9} 20 ${x} 6`, t.d, 0.8, 0.35))); return s; };
    return sol(55, 36, 124) + ombre(blob(55, 123, 34, 6, 1, 0.5, 36), ton("#8f9aa6"), { ho: 0.5 }) + ombre(corps, tm, { ho: 0.45 }) + grain(corps, tm, 26, 4, 1.1) + [[44, 74], [58, 84], [66, 70], [42, 96], [62, 106], [70, 98]].map(([x, y]) => path(rrect(x - 3, y, 6, 3, 1), tm.d, 0.3)).join("") + path(pts("M48 122V106Q55 98 62 106V122Z", 30), tw.m) + li("M55 104V121", tw.d, 0.9, 0.7) + `<circle cx="59" cy="113" r="1" fill="#f2cf7a"/>` + ombre(ell(55, 84, 5.4, 5.4), tw, {}) + `<circle cx="55" cy="84" r="3.8" fill="#46606c"/><circle class="d2nuit" cx="55" cy="84" r="3.8" fill="#ffd77a"/>` +
      ombre(pts("M36 56Q38 34 55 28Q72 34 74 56Q55 60 36 56Z", 50), tb, { ho: 0.5 }) + li("M42 52Q46 38 54 31M66 52Q63 38 56 31", tb.d, 0.9, 0.4) +
      G("dpt-d2tou", 55, 42, G("dpr-d2tou", 55, 42, [0, 1, 2, 3].map((k) => `<g transform="rotate(${k * 90 + 24} 55 42)">${branche(55, 42, 55, 12, 2, tw).join("")}${coq(vo[k])}</g>`).join("") + bille(55, 42, 4.6, LAITON()))) + herbe(28, 122, 9, VERT(), 4) + herbe(82, 123, 7, ton("#7cb173"), 3) + bulles("dpt-b", [[84, 30, 2.4, 14, -16, 0.2], [30, 24, 2, -12, -18, 0.35], [80, 58, 1.8, 16, -10, 0.5]]);
  };

  F.xylophone = { w: 32, ar: 1.7, vb: "0 0 150 88" };
  N.xylophone = () => {
    const tw = ton("#a77750"), C = ["#ef8f86", "#f4ae6c", "#f4d670", "#93cd97", "#7fc3d8", "#9aa2e0", "#d39ad6"]; let s = "";
    const X = (k) => 25 + k * 16.6;
    s += branche(14, 74, 134, 58, 5, tw).join("") + C.map((c, k) => { const t = ton(c, -0.16), x = X(k), h = 23 - k * 1.7, w = 9.2 - k * 0.5, y = 60 - k * 1.7, P = pts(`M${x - 2.6} ${y + h * 0.62}L${x - w * 0.95} ${y - h * 0.35}Q${x - w * 1.02} ${y - h * 0.85} ${x - w * 0.5} ${y - h * 0.8}Q${x - w * 0.3} ${y - h * 1.02} ${x} ${y - h * 0.94}Q${x + w * 0.3} ${y - h * 1.02} ${x + w * 0.5} ${y - h * 0.8}Q${x + w * 1.02} ${y - h * 0.85} ${x + w * 0.95} ${y - h * 0.35}L${x + 2.6} ${y + h * 0.62}Z`, 60); let o = ombre(P, t, { ho: 0.55 }); [-0.62, -0.22, 0.22, 0.62].forEach((u) => (o += li(`M${x + u * 3} ${y + h * 0.5}Q${x + u * w * 1.1} ${y} ${x + u * w} ${y - h * 0.68}`, t.d, 0.8, 0.35))); return G("dpt-d2xyl", x, y, `<g class="d2tou" data-k="${k}" style="transform-origin:${f1(x)}px ${f1(y)}px">${o}</g>`, `animation-delay:${(k * 0.16).toFixed(2)}s`); }).join("") + branche(12, 84, 138, 66, 5, tw).join("") + C.map((c, k) => `<circle cx="${X(k)}" cy="${f1(81.6 - (X(k) - 12) * 0.143)}" r="1.4" fill="${LAITON().h}"/>`).join("");
    const mail = li("M112 22L134 44", tw.b, 2.4) + bille(110, 20, 5, ton("#e5746a", -0.12));
    return sol(75, 66, 85) + ombre(blob(18, 82, 10, 6, 1, 0.6, 24), ton("#8f9aa6"), { ho: 0.5 }) + ombre(blob(134, 74, 11, 12, 2, 0.8, 26), ton("#8f9aa6"), { ho: 0.5 }) + s + G("dpt-d2mai", 134, 44, mail) + herbe(144, 85, 8, VERT(), 4) + `<g class="dpt-b">${[[30, 26, 0.1], [62, 24, 0.4], [96, 22, 0.8]].map(([x, y, d], i) => `<g style="--dx:${i * 3 - 3}px;--dy:-22px;animation-delay:${d}s"><ellipse cx="${x}" cy="${y}" rx="3" ry="2.3" transform="rotate(-20 ${x} ${y})" fill="#fff4d6"/><path d="M${x + 2.7} ${y - 0.6}v-9q3 1.4 3.4 4.4" stroke="#fff4d6" stroke-width="1.2" fill="none"/></g>`).join("")}</g>`;
  };

  F.bocal = { w: 25, ar: 1.12, vb: "0 0 100 89" };
  N.bocal = () => {
    const V = cut(ell(50, 52, 35, 33, 0, 72), 0, 1, 27), eau = cut(ell(50, 52, 32.6, 30.8, 0, 72), 0, 1, 35), ts = ton("#e5c98f", -0.12), tt = ton("#4aa6b8", -0.1), tc = ton("#d8b9a0", -0.1), tb = ton("#c86a5a", -0.1);
    const gravier = inter(blob(50, 82, 34, 12, 1.4, 0.9, 40), eau.length ? ell(50, 52, 32.4, 30.6, 0, 48) : []);
    const R = rng(12); let gr = "";
    for (let i = 0; i < 26; i++) { const x = 28 + R() * 44, y = 74 + R() * 6; gr += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.3" ry="1" fill="${["#f0b7a0", "#f6e2b0", "#9fd0cc", "#fff3df"][i % 4]}" fill-opacity=".85"/>`; }
    const chateau = ombre(rrect(57, 60, 13, 15, 0.6), tc, { ho: 0.5 }) + ombre(rrect(54.5, 55, 6, 20, 0.6), tc, { ho: 0.5 }) + ombre(rrect(67, 57, 5.4, 18, 0.6), tc, { ho: 0.5 }) + ombre([[53.4, 55.4], [57.5, 48], [61.6, 55.4]], tb, { ho: 0.5 }) + ombre([[66, 57.4], [69.7, 51], [73.4, 57.4]], tb, { ho: 0.5 }) + path(pts("M61.5 75V69Q64 65.5 66.5 69V75Z", 16), tc.d) + `<circle cx="57.6" cy="61" r="1.2" fill="${tc.d}"/>`;
    return (
      sol(50, 33, 86) + path(V, "#d9f1fa", 0.3) + path(eau, tt.b, 0.62) + path(inter(eau, ell(66, 72, 34, 28, -0.2)), tt.m, 0.42) + path(ell(50, 35.4, 28, 2.6), "#dff6fb", 0.55) +
      ombre(gravier, ts, { ho: 0.4 }) + gr + G("dpr-sw2", 36, 76, path(pts("M35 77Q30 64 34 53Q38 64 37 77Z", 24), VERT().b) + path(pts("M37 77Q42 67 40 59Q36 68 36 77Z", 20), VERT().h) + path(pts("M34 77Q27 70 27 62Q33 68 36 77Z", 20), VERT().m)) + chateau +
      `<g class="dpr-d2boc"><g class="d2suit"><g style="transform-origin:46px 52px">${poisson(46, 52, 0.82, "#f58a3c", "#ffb45e")}</g></g></g>` +
      bulles("dpr-b", [[56, 48, 1.1, 1, -11, 0, 4], [54, 50, 0.8, -1, -12, 1.6, 4.4]]) +
      path(pts("M22 40Q17 54 25 68Q22 54 26 40Q28 34 33 30Q26 32 22 40Z", 36), "#fff", 0.42) + path(pts("M74 74Q82 66 82.4 54Q78 66 71 73Z", 20), "#fff", 0.28) + `<circle cx="29" cy="71.5" r="1.4" fill="#fff" fill-opacity=".5"/>` +
      ombre(ell(50, 27.4, 26.4, 3.7), ton("#cfeaf2", -0.1), { ho: 0.7 }) + path(ell(50, 27.6, 23, 2.3), tt.d, 0.6) + path(ell(50, 27, 23, 2.2), "#e9f9ff", 0.18) +
      bulles("dpt-b", [[44, 24, 1.8, -2, -20, 0.1], [54, 24, 1.4, 3, -24, 0.25], [50, 22, 1.1, 0, -26, 0.4]]) + poussiere(50, 85, 40)
    );
  };

  F.paillote = { w: 32, ar: 1.08, vb: "0 0 130 120" };
  N.paillote = () => {
    const tw = ton("#a77750"), td = ton("#7f5a42"), tp = ton("#dcb45e", -0.06), R = rng(6); let fr = "";
    for (let i = 0; i < 46; i++) { const x = 14 + (i / 45) * 102, d = R() * 5; fr += li(`M${f1(65 + (x - 65) * 0.86)} 38L${f1(x)} ${f1(47 + d)}`, [tp.b, tp.m, tp.h][i % 3], 2.6); }
    let ch = ""; for (let i = 0; i < 22; i++) { const x = 20 + i * 4.3; ch += li(`M${f1(65 + (x - 65) * 0.12)} 9Q${f1(65 + (x - 65) * 0.55)} 28 ${f1(x)} 43`, i % 2 ? tp.d : tp.h, 0.9, 0.35); }
    const T = pts("M65 4Q46 26 14 46Q65 54 116 46Q84 26 65 4Z", 70);
    return sol(65, 48, 116) + [[32, 78, 28], [54, 78, 53], [76, 78, 77], [98, 78, 102]].map(([a, y, b]) => branche(a, y, b, 114, 4.4, td).join("")).join("") + li("M30 96L76 88M54 98L100 90", td.m, 1.8, 0.8) + ombre(rrect(32, 44, 66, 34, 1), tw, { ho: 0.3 }) + [40, 48, 56, 82, 90].map((x) => li(`M${x} 46V77`, tw.d, 0.9, 0.4)).join("") + path(rrect(61, 52, 14, 26, 1), "#3a2c2a", 0.85) + G("dpr-sw", 68, 52, path(pts("M60.6 52H75.4Q74 60 69 64Q66 60 60.6 64Z", 24), ton("#5fb0ac", -0.12).b)) + ombre(rrect(38.6, 53, 14, 12, 1), td, {}) + `<rect x="40.4" y="54.8" width="10.4" height="8.4" fill="#46606c"/><rect class="d2nuit" x="40.4" y="54.8" width="10.4" height="8.4" fill="#ffd77a"/>` + li("M45.6 54.8V63", td.b, 1.2) +
      ombre(rrect(20, 77, 92, 5, 1.4), tw, { ho: 0.6 }) + li("M104 80L117 114M110 80L123 113", td.b, 2) + [87, 94, 101, 108].map((y, i) => li(`M${107 + i * 2.6} ${y}h6.4`, tw.h, 1.6)).join("") + li("M22 78V67H34M96 67H108V78M22 72H34M96 72H108", tw.b, 1.8) + ombre(T, tp, { ho: 0.4 }) + ch + fr + ombre(rrect(60, 1.6, 10, 6, 2), ton("#b98e4a"), { ho: 0.6 }) + G("dpr-lan", 88, 48, li("M88 48V54", td.d, 0.9) + `<g class="d2nuit"><g class="dpr-lum">${halo(88, 58, 20, 18, "#ffd68c", 0.05)}</g></g>` + ombre(ell(88, 58, 3.4, 4), ton("#f0a25c", -0.16), { ho: 0.7 }) + `<ellipse class="d2nuit" cx="88" cy="58" rx="2.4" ry="3" fill="#ffe7a6"/>`) + ombre(ell(29, 74.4, 3.4, 2.6), ton("#ef8f86", -0.1), { ho: 0.7 }) + herbe(20, 115, 9, VERT(), 4) + herbe(65, 116, 7, ton("#7cb173"), 4) + bulles("dpt-b", [[68, 66, 2.4, -4, -40, 0.2], [66, 62, 1.8, 6, -44, 0.35]]);
  };

  F.glaces = { w: 27, ar: 0.96, vb: "0 0 120 125" };
  N.glaces = () => {
    const tc = ton("#8fd0c8", -0.12), tw = CREME(), tr = ton("#f0a3ad", -0.14), td = ton("#6d6257"), tl = LAITON();
    const roue = (x) => ombre(ell(x, 106, 13, 13, 0, 36), td, { ho: 0.4 }) + path(ell(x, 106, 10, 10, 0, 30), tw.b) + [0, 1, 2, 3].map((k) => { const a = (k * Math.PI) / 4 + 0.2; return li(`M${f1(x - Math.cos(a) * 10)} ${f1(106 - Math.sin(a) * 10)}L${f1(x + Math.cos(a) * 10)} ${f1(106 + Math.sin(a) * 10)}`, td.b, 1.4); }).join("") + bille(x, 106, 2.6, tl);
    let par = ""; const n = 6; for (let k = 0; k < n; k++) { const a = 12 + (k * 88) / n, b = 12 + ((k + 1) * 88) / n; par += path(pts(`M56 4Q${56 + (a - 56) * 0.9} 10 ${a} 32Q${(a + b) / 2} 27 ${b} 32Q${56 + (b - 56) * 0.9} 10 56 4Z`, 40), (k % 2 ? tw : tr).b); }
    return sol(58, 46, 119) + branche(56, 6, 56, 76, 3, tl).join("") + G("dpt-d2cre", 42, 66, crevette(38, 62, 1.15, 1) + ombre(pts("M30 45Q30 38 38 37Q46 38 45 44Q38 47 30 45Z", 24), tw, { ho: 0.7 })) + ombre(rrect(14, 62, 84, 40, 4), tc, { ho: 0.4 }) + path(rrect(14, 82, 84, 6, 0.4), tw.b, 0.9) + ombre(rrect(10, 58, 92, 6, 2.4), tw, { ho: 0.7 }) + [0, 1, 2, 3].map((k) => { const x = 58 + k * 10.5; return path(ell(x, 58, 4.6, 1.6), td.d) + bille(x, 56.4, 3.8, ton(["#f2a7b4", "#f7e3a8", "#a9dcb4", "#b99a86"][k], -0.18)); }).join("") + CORNET(32, 71, 0.95, ["#f7e3a8"]) + G("dpt-d2ser", 72, 56, `<g class="d2gla">${CORNET(72, 42, 0.95, ["#f2a7b4"])}</g>`) + ombre(rrect(62, 67, 26, 12, 2), tw, { ho: 0.5 }) + [68, 75, 82].map((x, i) => bille(x, 73, 2.6, ton(["#f2a7b4", "#a9dcb4", "#f3c46e"][i], -0.16))).join("") + roue(32) + roue(82) + li("M98 68L114 62", td.b, 3) + bille(114, 62, 2.6, tr) + par + voile(pts("M56 4Q20 10 12 32H100Q92 10 56 4Z", 50), 0.2) + li("M12 32Q19 27 26.7 32T41.3 32T56 32T70.7 32T85.3 32T100 32", tw.h, 1.6, 0.9) + bille(56, 4, 2.8, tl) + herbe(8, 118, 8, VERT(), 4) + bulles("dpt-b", [[46, 44, 2, -2, -26, 0.2], [76, 50, 1.8, 3, -26, 0.4]]) + etincs([[70, 46, 3, 0.2]]);
  };

  F.photo = { w: 17, ar: 1.15, vb: "0 0 110 96" };
  N.photo = () => {
    const tn = ton("#4a5a6c", -0.04), tl = ton("#c9cdd2", -0.04), tb = ton("#8a5c44"), O = [58, 53];
    const PH = G("dpt-d2pho", 88, 60, ombre([[80, 77], [112, 70], [116, 88], [84, 95]], ton("#f6f1e4", -0.24), { ho: 0.4 }) + path([[83, 78.8], [110, 73], [112.6, 83], [85.6, 89]], "#7cc3d6") + `<g class="d2img" transform="rotate(-12 100 81)">${poisson(101, 81, 0.62, "#f58a3c", "#ffb45e")}</g>`);
    return bourrelet(56, 82, 50, 3) + enfouir("d2eph", -24, 134, 81, li("M18 40Q0 52 10 72Q18 88 34 88", tb.b, 3.4) + li("M17.6 39Q0 51 9 71", tb.h, 0.9, 0.6) + `<g transform="rotate(-4 56 84)">` +
      ombre(rrect(16, 28, 80, 56, 7), tl, { ho: 0.5 }) + ombre(rrect(16, 40, 80, 32, 0.6), tn, { ho: 0.25 }) + grain(rrect(16, 40, 80, 32, 0.6), tn, 40, 4, 0.8) + ombre(pts("M42 28L46 16H70L74 28Z", 30), tl, { ho: 0.6 }) + path(rrect(50, 19, 16, 6.6, 1.4), "#22384a") + path(rrect(51.4, 20, 6, 2, 1), "#fff", 0.5) + ombre(rrect(22, 22.6, 12, 6, 2), tn, { ho: 0.6 }) + ombre(rrect(80, 21.6, 9, 7, 2), ton("#e5746a", -0.1), { ho: 0.7 }) + ombre(rrect(77, 32, 14, 6, 1.4), CREME(), { ho: 0.6 }) + `<g class="dpt-d2por">${halo(84, 35, 34, 30, "#ffffff", 0.09)}</g>` +
      ombre(ell(...O, 22, 22, 0, 48), tl, { ho: 0.5 }) + ombre(ell(...O, 18.4, 18.4, 0, 44), tn, { ho: 0.4 }) + `<circle cx="${O[0]}" cy="${O[1]}" r="13" fill="#132b3d"/>` + path(ell(O[0], O[1] + 4, 10, 7), "#3e7f97", 0.7) + `<circle cx="${O[0]}" cy="${O[1]}" r="5.4" fill="#0b1b28"/>` + path(ell(52, 46, 5, 2.8, -0.7), "#fff", 0.6) + `<circle cx="64" cy="59" r="1.6" fill="#fff" fill-opacity=".45"/></g>`, 2) + PH + surSable(herbe(8, 86, 9, VERT(), 4) + herbe(74, 86, 6, ton("#7cb173"), 3)) + bulles("dpr-b", [[40, 24, 1.3, -2, -24, 0, 6]]) + etincs([[84, 33, 6, 0.1], [40, 40, 2.6, 0.3]]);
  };

  F.phare = { w: 24, ar: 0.72, vb: "0 0 100 139" };
  N.phare = () => {
    const tb = CREME(), tr = ton("#d9776a", -0.1), tp = ton("#8a97a3"), tl = LAITON(), W = (y) => 11 + (y - 44) * 0.115, B = (a, b) => [[50 - W(a), a], [50 + W(a), a], [50 + W(b), b], [50 - W(b), b]], tour = B(44, 120);
    return sol(50, 38, 134) + `<g class="d2nuit"><g class="dpr-lum">${halo(50, 30, 78, 40, "#fff0bd")}</g></g>` + ombre(blob(50, 124, 36, 12, 1, 0.7, 40), tp, { ho: 0.5 }) + ombre(blob(26, 128, 13, 7, 2, 0.7, 26), ton("#7f8d9c"), { ho: 0.5 }) + path(tour, tb.b) + [[56, 70], [84, 98], [112, 120]].map(([a, b]) => path(B(a, b), tr.b)).join("") + voile(tour, 0.26) + grain(tour, tb, 20, 5, 0.9) + [[50, 62], [47, 90]].map(([x, y]) => ombre(rrect(x - 3, y, 6, 8, 2.8), ton("#7f5a42"), {}) + `<rect x="${x - 1.8}" y="${y + 1.4}" width="3.6" height="5" rx="1.6" fill="#46606c"/><rect class="d2nuit" x="${x - 1.8}" y="${y + 1.4}" width="3.6" height="5" rx="1.6" fill="#ffd77a"/>`).join("") + path(pts("M44 121V110Q50 103 56 110V121Z", 26), ton("#6b4638").b) +
      ombre(rrect(34, 41, 32, 4.4, 1.6), ton("#5f7488"), { ho: 0.6 }) + li("M35 41V34M42 41V34M58 41V34M65 41V34M35 34H65", ton("#5f7488").b, 1.1) + path(rrect(41, 21, 18, 20, 1), "#cfeaf2", 0.4) + `<circle cx="50" cy="30" r="5.4" fill="#e6dfc0"/><g class="d2nuit"><g class="dpr-lum">${halo(50, 30, 20, 20, "#ffe39a", 0.07)}</g><circle cx="50" cy="30" r="5.4" fill="#fff3c8"/></g>` + li("M41.4 21V41M50 21V25M58.6 21V41", ton("#5f7488").m, 1.3) + ombre(pts("M37 22Q40 10 50 8Q60 10 63 22Z", 36), tr, { ho: 0.6 }) + bille(50, 7, 2.4, tl) + G("dpr-sw", 78, 126, path(pts("M76 128Q72 114 78 104Q82 116 80 128Z", 24), VERT().b)) + herbe(16, 131, 8, VERT(), 4) + ombre(ell(66, 116, 4, 2.8), ton("#ef9f86", -0.1), { ho: 0.6 }) + bulles("dpr-b", [[72, 112, 1.4, 2, -40, 0, 6]]);
  };

  F.montgolfiere = { w: 27, ar: 0.72, vb: "0 0 100 139" };
  N.montgolfiere = () => {
    const c = ["#f0a3ad", "#f8e6d2"], cx = 50, B = pts("M12 52C10 22 28 6 50 6C72 6 90 22 88 52Q84 60 78 55Q72 64 66 57Q58 67 50 58Q42 67 34 57Q28 64 22 55Q16 60 12 52Z", 110);
    /* fuseaux : bandes de couleur bombées */
    let fz = ""; const xb = [-38, -27, -14, 0, 14, 27, 38], hw = (u) => 39 * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, u * 1.35)) ** 2)), X = (k, u) => cx + (xb[k] / 38) * hw(u);
    for (let k = 0; k < 6; k++) { const L = [], Rr = []; for (let i = 0; i <= 16; i++) { const u = i / 16, y = 6 + 60 * u; L.push([X(k, u), y]); Rr.push([X(k + 1, u), y]); } const P = [...L, ...Rr.reverse()]; fz += path(P, ton(c[k % 2], -0.14).b); }
    const id = "d2cmg";
    const tents = [[24, 58, 34], [34, 62, 26], [50, 64, 24], [66, 62, 26], [76, 58, 34]].map(([x, y, h], i) => G("dpr-sw2", x, y, li(`M${x} ${y}Q${x - 4} ${y + h * 0.3} ${x + 1} ${y + h * 0.55}T${x - 1} ${y + h}`, ton("#f6b9c2", -0.14).h, 1.5, 0.75), `animation-duration:${3 + i * 0.35}s`)).join("");
    const to = ton("#c99a62", -0.06), nac = pts("M38 104H62L59.5 121Q50 124.5 40.5 121Z", 40);
    let osier = ""; for (let k = 0; k < 5; k++) osier += li(`M${39 + k * 0.4} ${107.5 + k * 3.2}Q50 ${110 + k * 3.2} ${61 - k * 0.4} ${107.5 + k * 3.2}`, to.d, 0.6, 0.5); for (let k = 0; k < 6; k++) osier += li(`M${41 + k * 3.6} 105L${42.4 + k * 3.1} 122`, to.h, 0.5, 0.45);
    return (
      `<defs><clipPath id="${id}"><path d="M${B.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z"/></clipPath></defs>` +
      G("dpr-d2mon", 50, 60,
        G("dpt-d2mon", 50, 100, tents +
        [[24, 57, 39], [76, 57, 61], [40, 61, 45], [60, 61, 55]].map(([a, b, d]) => li(`M${a} ${b}L${d} 105`, "#7d6a58", 0.8, 0.8)).join("") +
        crevette(50, 104, 0.95, 1, "#f0a184") + ombre(nac, to, { ho: 0.45 }) + osier + ombre(rrect(36.6, 102.6, 26.8, 3.6, 1.7), ton("#a9764a", -0.04), { ho: 0.6 }) + [40, 60].map((x) => ombre(blob(x, 112, 2.7, 4.2, 1, 0.9, 18), ton("#e5d3ae"), { ho: 0.5 })).join("") +
        `<g clip-path="url(#${id})">${fz}${path(ell(72, 52, 38, 34, -0.2), NUIT, 0.15)}${path(ell(80, 62, 28, 24, -0.2), NUIT, 0.13)}<g class="dpr-lum">${lueur(50, 62, 34, "#fff1c9", 0.16)}</g>${path(ell(33, 24, 13, 7, -0.62), "#fff", 0.4)}</g>` +
        li("M12 52Q16 60 22 55Q28 64 34 57Q42 67 50 58Q58 67 66 57Q72 64 78 55Q84 60 88 52", ton("#fff0e4", -0.2).h, 1.7, 0.95) + `<circle cx="50" cy="6.5" r="2.2" fill="${ton("#f0a3ad").m}"/>`)) +
      bulles("dpt-b", [[44, 64, 2, -4, -22, 0.2], [56, 64, 1.6, 4, -24, 0.35], [50, 66, 1.3, 0, -20, 0.5]])
    );
  };


  /* place de départ (x, b en % du bassin) ; float = flotte entre deux eaux */
  Object.assign(F.canard, { x: 60, b: 62, k: "float" });
  Object.assign(F.masque, { x: 10 });
  Object.assign(F.moulin, { x: 66 });
  Object.assign(F.xylophone, { x: 34 });
  Object.assign(F.bocal, { x: 44 });
  Object.assign(F.paillote, { x: 6 });
  Object.assign(F.glaces, { x: 52 });
  Object.assign(F.photo, { x: 26 });
  Object.assign(F.phare, { x: 74 });
  Object.assign(F.montgolfiere, { x: 30, b: 48, k: "float" });

  /* lueur du soir par-dessus le bassin (GLW de panneau.js) : éclaire aussi les poissons qui passent */
  if (typeof GLW === "object") Object.assign(GLW, { phare: () => [[50, 30, 190, "#ffe39a"]], paillote: () => [[88, 58, 110, "#ffcf7a"]] });

  /* ---------- toucher ---------- */
  TOUCHER.canard = () => (son.glisse(620, 1180, 0.09), son.glisse(1150, 700, 0.16, 0.09), son.glisse(760, 1240, 0.08, 0.42), son.glisse(1200, 760, 0.14, 0.5), !0);

  /* gamme de do ; un coquillage touché joue seul (on peut jouer une mélodie), ailleurs la baguette joue la gamme */
  const GAMME = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77];
  TOUCHER.xylophone = (el, p) => {
    const k = p && p.y > 18 && p.y < 80 ? Math.round((p.x - 25) / 16.6) : -1;
    if (k < 0 || k > 6) return GAMME.forEach((f, i) => son.note(f, 0.1 + i * 0.16)), !0;
    el.classList.remove("dtap");
    const c = el.querySelector(`.d2tou[data-k="${k}"]`);
    c && c.animate && c.animate([{ transform: "none" }, { transform: "translateY(4px) scale(1.07, .9)" }, { transform: "none" }], { duration: 380, easing: "ease-out" });
    return son.note(GAMME[k], 0, 0.2), !0;
  };

  /* le petit poisson nage jusqu'au doigt (dans l'eau du bocal), attend, puis retourne à sa promenade */
  TOUCHER.bocal = (el, p) => {
    const s = el.querySelector(".d2suit");
    if (!s) return !1;
    let dx = 14, dy = -6;
    if (p) {
      dx = p.x - 46;
      dy = p.y - 52;
      const r = Math.hypot(dx / 20, dy / 13);
      r > 1 && ((dx /= r), (dy /= r));
    }
    s.style.transform = `translate(${f1(dx)}px, ${f1(dy)}px)`;
    s.firstElementChild.style.transform = dx < -3 ? "scaleX(-1)" : "";
    clearTimeout(s._t);
    s._t = setTimeout(() => ((s.style.transform = ""), (s.firstElementChild.style.transform = "")), 2300);
    return !1;
  };

  const PARFUMS = ["#f7e3a8", "#a9dcb4", "#b99a86", "#c9b6e6", "#f3a86c", "#8fd0e0", "#f2a7b4"];
  let parfum = 0;
  TOUCHER.glaces = (el) => {
    const g = el.querySelector(".d2gla");
    g && (g.innerHTML = AQD2.ici(g, CORNET(72, 42, 0.95, [PARFUMS[parfum++ % PARFUMS.length]])));
    return !1;
  };

  /* un de tes poissons au hasard ; sans poisson, la photo garde celui du dessin */
  TOUCHER.photo = (el) => {
    const g = el.querySelector(".d2img"),
      L = aqOn(aqRead()),
      f = L.length && L[Math.floor(Math.random() * L.length)];
    if (g && f) g.innerHTML = fishSVG(f).replace("<svg ", '<svg x="89" y="74" width="24" height="14.5" preserveAspectRatio="xMidYMid meet" ');
    son.glisse(2100, 900, 0.05, 0, 0.05, "square");
    son.glisse(1500, 700, 0.06, 0.09, 0.04, "square");
    return !0;
  };

  TOUCHER.montgolfiere = () => (son.glisse(330, 660, 0.7, 0, 0.06, "sine"), son.glisse(495, 990, 0.7, 0.08, 0.035, "sine"), !0);

  AQD2.appliquer();
})();
