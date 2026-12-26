/* Grotte abyssale, niveaux 31 à 40 : le deuxième décor de chaque niveau (outils et réactions : decors-2.js).
   scaphandre = la lampe s'allume (bottes dans le vrai sable) ; lanternefleur = trois clochettes ; fougerelune = se replie puis
   se déroule ; camping = le feu s'étouffe et repart ; bathysphere = monte, sonar ; orgue = chaque tuyau joue sa note et souffle
   sa bulle, ailleurs tous ; cinema = le film change (FILMS) ; kaleidoscope = motif tiré au hasard (MOTIF) ;
   fossile = son fantôme nage ; porte = se ferme et rouvre sur un autre ciel (CIEUX). Lumières du soir : d2nuit, GLW. */
(() => {
  if (!window.AQD2) return;
  const { ton, ombre, blob } = AQPEINT,
    { TAU, f1, mix, NUIT, rng, path, cut, ell, inter, voile, grain, sol, bulles, etincs, poussiere, G, rrect, branche } = AQPEINT.O,
    { F, N, TOUCHER, H, son } = AQD2,
    { enfouir, bourrelet, pts, halo, li, bille, lueur, herbe, poisson, crevette, VERT, BOIS, LAITON, CREME } = H;
  const LI = (d, c, w, o = 1) => li(d, c, w, o);

  /* cinéma : l'image fait 108 × 58, en haut à gauche (16, 12) */
  const fond = (c) => `<rect x="16" y="12" width="108" height="58" fill="${c}"/>`,
    points = (n, k, x0, y0, w, h, c, r0, r1) => { const R = rng(k); let o = ""; for (let i = 0; i < n; i++) o += `<circle cx="${f1(x0 + R() * w)}" cy="${f1(y0 + R() * h)}" r="${f1(r0 + R() * r1)}" fill="${c}" fill-opacity="${f1(0.5 + R() * 0.5)}"/>`; return o; };
  const FILMS = () => [
    `<rect x="16" y="12" width="108" height="58" fill="#f6d9a6"/>${path(ell(70, 60, 62, 34), "#f3b98a", 0.8)}${path(ell(70, 66, 46, 20), "#ee9a8a", 0.7)}<circle cx="70" cy="48" r="12" fill="#fff3cf"/>${path(pts("M10 72V58Q30 50 46 58Q60 64 76 57Q96 48 130 60V72Z", 40), "#4d7fa0")}${path(pts("M10 72V66Q40 60 66 66T130 66V72Z", 30), "#376485")}<g class="dpr-d2the">${path(pts("M58 56L82 54L78 60H63Z", 10), "#7a4a3e")}${li("M70 55V37", "#7a4a3e", 1.4)}${path(pts("M71 38Q82 46 80 53H71Z", 16), "#fff7e6")}${path(pts("M69 40L61 53H69Z", 10), "#f0d6c0")}</g>${li("M34 26q3 -3 5 0q2 -3 5 0M96 22q3 -3 5 0q2 -3 5 0", "#8a5a58", 1.2)}`,
    /* une baleine sous la lune */
    `${fond("#26376b")}${path(ell(70, 66, 62, 36), "#3d5590", 0.7)}${points(22, 5, 20, 14, 100, 28, "#fff", 0.3, 0.5)}${halo(98, 27, 18, 18, "#fff4d0", 0.05)}<circle cx="98" cy="27" r="7.4" fill="#fff4d0"/><g class="dpr-d2the">${path(pts("M44 58Q46 42 66 42Q84 42 90 52Q94 48 93 42Q98 46 101 43Q101 52 92 58Q80 66 60 64Q48 64 44 58Z", 60), "#7fa6cf")}${path(pts("M45 59Q58 58 72 61Q64 66 58 64.4Q48 64 45 59Z", 30), "#dbe9f5")}<circle cx="53" cy="54.6" r="1.4" fill="#1b2633"/>${LI("M60 41Q58 34 53 34M60 41Q62 33 67 34", "#dff2ff", 1.4)}</g>${path(pts("M10 74V62Q24 56 38 62T66 62T94 62T130 60V74Z", 50), "#1f4f7c")}${path(pts("M10 74V67Q30 63 50 67T90 67T130 66V74Z", 40), "#173d63")}`,
    /* une petite fusée au-dessus de la planète */
    `${fond("#33285a")}${points(30, 9, 18, 13, 104, 48, "#fff", 0.3, 0.6)}${path(ell(70, 86, 66, 30), "#8a6fc4")}${path(ell(64, 88, 58, 26), "#a68ad8", 0.7)}${path(ell(40, 66, 7, 2.6), "#6f56a8", 0.8)}${path(ell(92, 65, 9, 3), "#6f56a8", 0.8)}${path(ell(102, 26, 8, 8), "#f0b06c")}<ellipse cx="102" cy="26" rx="14" ry="3.4" transform="rotate(-18 102 26)" fill="none" stroke="#ffe3b0" stroke-width="1.6"/><g class="dpr-d2the"><g transform="rotate(28 60 40)">${path(pts("M55 52Q60 66 65 52Z", 14), "#ffb45e")}${path(pts("M57 52Q60 60 63 52Z", 12), "#fff0b8")}${path(pts("M52 44L46 54L54 52ZM68 44L74 54L66 52Z", 12).slice(0, 3), "#e0705e")}${path([[68, 44], [74, 54], [66, 52]], "#c95c50")}${path(pts("M60 20Q70 32 67 53H53Q50 32 60 20Z", 40), "#f6efe2")}${path(pts("M60 20Q65.4 26 66.6 33H53.4Q54.6 26 60 20Z", 24), "#e0705e")}<circle cx="60" cy="40" r="4" fill="#5f97b8"/><circle cx="59" cy="39" r="1.3" fill="#fff" fill-opacity=".8"/></g></g>`,
  ];

  /* kaléidoscope : quatre couches de pétales, formes et couleurs tirées de k (centre 42, 50, rayon 33) */
  const PAL = ["#ef8f86", "#f4c06c", "#f7e79a", "#8fd3a8", "#7fc3e8", "#b79be8", "#f0a6cc"];
  const MOTIF = (k) => {
    const R = rng(k * 7 + 1), n = [6, 8, 10][Math.floor(R() * 3)], x = 42, y = 50, c0 = Math.floor(R() * 7); let o = "";
    [33, 25, 17, 9.5].forEach((r, j) => {
      const w = (r * Math.PI) / n * (0.6 + R() * 0.4), f = Math.floor(R() * 3), b0 = r * (0.45 + R() * 0.25), a0 = j % 2 ? 180 / n : 0;
      for (let i = 0; i < n; i++) {
        const c = PAL[(c0 + j * 2 + (i % 2 ? 1 : 0)) % 7];
        o += `<g transform="rotate(${f1(a0 + (i * 360) / n)} ${x} ${y})">${f === 0 ? path([[x, y - r * 0.12], [x - w, y - b0], [x, y - r], [x + w, y - b0]], c) : f === 1 ? path(ell(x, y - r * 0.6, w * 0.85, r * 0.4, 0, 18), c) : path([[x - w * 0.5, y - r * 0.2], [x - w, y - r * 0.82], [x, y - r], [x + w, y - r * 0.82], [x + w * 0.5, y - r * 0.2]], c)}</g>`;
      }
    });
    return o;
  };

  /* porte : ce qu'on voit derrière (ouverture de 40 × 90, en haut à gauche (42, 16)) */
  const CIEUX = () => {
    const R = rng(8); let et = ""; for (let i = 0; i < 26; i++) { const x = 43 + R() * 38, y = 19 + R() * 50, r = 0.35 + R() * 0.6; et += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff" fill-opacity="${f1(0.5 + R() * 0.5)}"/>`; }
    return [
      `<rect x="40" y="14" width="44" height="92" fill="#1d2450"/>${path(ell(62, 86, 46, 44), "#4a3f86", 0.7)}${path(ell(62, 92, 40, 32), "#a2629c", 0.65)}${path(ell(62, 92, 34, 20), "#f0a08a", 0.75)}${path(ell(62, 90, 24, 9), "#ffd9a0", 0.9)}${et}<circle cx="70" cy="33" r="11" fill="#fff4d6" fill-opacity=".14"/><circle cx="70" cy="33" r="6.6" fill="#fff4d6"/><circle cx="72" cy="35" r="1.5" fill="#e6d3ae"/><circle cx="68" cy="31" r="1" fill="#e6d3ae"/><circle cx="71.6" cy="30" r=".8" fill="#e6d3ae"/>${path([[40, 88], [84, 88], [84, 106], [40, 106]], "#3f5f9a")}${[[90, 14], [93, 20], [97, 13], [101, 24]].map(([y, w], i) => `<ellipse cx="${62 + (i % 2 ? 2 : -2)}" cy="${y}" rx="${w}" ry=".7" fill="#ffe3b4" fill-opacity=".7"/>`).join("")}`,
      /* neige */
      `<rect x="40" y="14" width="44" height="92" fill="#9cc3de"/>${path(ell(62, 92, 46, 48), "#c6dff0", 0.8)}${path(pts("M38 82L52 52L62 70L72 46L88 82Z", 20), "#7fa3c4")}${path([[52, 52], [47, 63], [52, 61], [57, 62]], "#fff")}${path([[72, 46], [66, 59], [72, 57], [78, 59]], "#fff")}${path(pts("M38 108V84Q50 76 62 83T86 80V108Z", 40), "#f4fafe")}${path(pts("M38 108V95Q54 88 70 95T86 94V108Z", 40), "#dfeef8")}${[[50, 90, 1], [75, 88, 0.8]].map(([x, y, s]) => [0, 1, 2].map((i) => path([[x - (7 - i * 1.6) * s, y - i * 6 * s], [x, y - (11 + i * 6) * s], [x + (7 - i * 1.6) * s, y - i * 6 * s]], i % 2 ? "#5f9a8c" : "#4f8a7f")).join("") + path([[x - 2.6 * s, y - 19 * s], [x, y - 23 * s], [x + 2.6 * s, y - 19 * s]], "#fff")).join("")}<g class="dpr-d2nei">${[[45, 0], [52, 1.3], [58, 2.4], [65, 0.6], [71, 1.9], [78, 2.9]].map(([x, d]) => `<g style="animation-delay:-${d}s"><circle cx="${x}" cy="${f1(26 + (x % 7) * 6)}" r="1.3" fill="#fff"/></g>`).join("")}</g>`,
      /* été */
      `<rect x="40" y="14" width="44" height="92" fill="#8fd6ec"/>${path(ell(62, 78, 46, 30), "#c9f0f2", 0.8)}${halo(73, 32, 18, 18, "#fff0a8", 0.06)}<circle cx="73" cy="32" r="7" fill="#ffe17a"/>${path(blob(52, 40, 9, 3.6, 2, 0.7, 24), "#fff", 0.95)}${path(ell(55, 37, 5, 4), "#fff", 0.95)}<rect x="40" y="72" width="44" height="18" fill="#3fa9c4"/>${[[76, 14], [81, 9]].map(([y, w], i) => `<ellipse cx="${60 + i * 8}" cy="${y}" rx="${w}" ry=".7" fill="#e6fbff" fill-opacity=".8"/>`).join("")}${path(pts("M38 108V90Q52 84 66 89T86 88V108Z", 40), "#f6dda6")}${LI("M72 96L68 74", "#c98a5a", 1.6)}${path(pts("M57 79Q61 66 68 68Q77 68 79 76Q74 73 70 76Q66 74 63 78Q60 76 57 79Z", 40), "#ee7a5c")}${path(pts("M63 78Q64 70 68 68Q71 71 70 76Q66 74 63 78Z", 24), "#fff3df")}${path(ell(52, 98, 4.6, 4.6), "#f4c23c")}${path(ell(50.6, 97, 2, 4), "#fff", 0.7)}`,
    ];
  };

  F.scaphandre = { w: 25, ar: 0.95, vb: "0 0 110 116" };
  N.scaphandre = () => {
    const tl = LAITON(), tc = ton("#c58a5a", -0.04), tt = ton("#b9a98a"), tt2 = ton("#a08f74"), td = ton("#6d6257"), H = ell(54, 37, 25, 24.6, 0, 60), id = "d2csc";
    const corps = pts("M31 62Q20 72 23 96Q26 108 54 108T86 96Q89 72 78 62Z", 70), bras = (s) => pts(`M${54 + 27 * s} 66Q${54 + 42 * s} 74 ${54 + 43 * s} 94Q${54 + 42 * s} 103 ${54 + 34 * s} 102Q${54 + 27 * s} 100 ${54 + 29 * s} 90Q${54 + 27 * s} 80 ${54 + 22 * s} 74Z`, 50), jambe = (s) => pts(`M${54 + 4 * s} 96Q${54 + 24 * s} 92 ${54 + 33 * s} 102Q${54 + 35 * s} 111 ${54 + 24 * s} 112H${54 + 4 * s}Z`, 50);
    const boul = (n, r, ry, cy, a0 = 0) => { let o = ""; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU; o += `<circle cx="${f1(54 + Math.cos(a) * r)}" cy="${f1(cy + Math.sin(a) * ry)}" r="1.15" fill="${tc.d}"/><circle cx="${f1(53.7 + Math.cos(a) * r)}" cy="${f1(cy - 0.4 + Math.sin(a) * ry)}" r=".55" fill="${tl.h}"/>`; } return o; };
    const gant = (s) => ombre(blob(54 + 38 * s, 103, 7, 5.6, 1, 0.9, 26), ton("#8a6a52"), { ho: 0.5 });
    return (
      sol(54, 48, 112) + enfouir("d2msc", -4, 114, 108.6, li("M66 20Q86 6 92 24T100 60", td.b, 3.2) + li("M66 19.4Q86 5.4 92 23.4T100 59", td.h, 0.9, 0.5) +
      path([[40, 98], [68, 98], [68, 112], [40, 112]], tt2.d) + ombre(corps, tt, { ho: 0.35 }) + li("M54 72V104M36 78Q40 90 36 100M72 78Q68 90 72 100", tt.d, 0.9, 0.35) + [bras(-1), bras(1)].map((P) => ombre(P, tt2, { ho: 0.45 })).join("") + li("M14 88Q19 91 25 88M83 88Q89 91 95 88", tt2.d, 1, 0.5) + [-1, 1].map((s) => ombre(jambe(s), tt2, { ho: 0.4 }) + ombre(pts(`M${54 + 25 * s} 98Q${54 + 41 * s} 98 ${54 + 43 * s} 112H${54 + 23 * s}Z`, 34), td, { ho: 0.5 })).join("") + gant(-1) + gant(1) +
      ombre(rrect(33, 86, 42, 5.4, 1.4), ton("#7a5642"), { ho: 0.4 }) + ombre(rrect(48.6, 84.6, 10.8, 8, 1.4), tl, { ho: 0.7 }) + path(rrect(51.4, 87, 5.2, 3.2, 0.6), tl.d) +
      ombre(pts("M27 62Q30 54 54 54T81 62Q84 74 72 78H36Q24 74 27 62Z", 60), tc, { ho: 0.45 }) + boul(12, 23.4, 8.4, 66.6, 0.2) + ombre(ell(54, 58.6, 20, 5), tl, { ho: 0.6 }) +
      G("dpt-d2sca", 54, 60, ombre(H, tl, { ho: 0.35 }) + [[29.4, 38, 0], [78.6, 38, 0]].map(([x, y]) => ombre(ell(x, y, 4.4, 8), tc, { ho: 0.6 }) + path(ell(x, y, 2.4, 5.2), "#28465a")).join("") +
        ombre(ell(54, 39, 17.4, 17, 0, 48), tc, { ho: 0.5 }) + boul(10, 15.2, 14.9, 39, 0.3) + `<defs><clipPath id="${id}"><circle cx="54" cy="39" r="12.6"/></clipPath></defs><circle cx="54" cy="39" r="12.8" fill="#1d3a4e"/><g clip-path="url(#${id})">${path(ell(54, 50, 15, 10), "#3f7a8c", 0.6)}<g class="dpr-d2sca">${poisson(53, 40, 0.92, "#f2b13e", "#f7d06a")}</g>${path(ell(48, 33, 9, 4, -0.6), "#dff4ff", 0.3)}</g>` + li("M45.4 32.6Q47.4 29.6 51 28.6", "#fff", 1.4, 0.7) +
        ombre(rrect(48, 10.4, 12, 4.4, 1.6), tc, { ho: 0.6 }) + `<g class="dpr-lum">${lueur(54, 6.4, 11, "#ffe39a", 0.15)}</g>` + ombre(ell(54, 6.8, 4.6, 4.4), ton("#ffe6a4", -0.25), { ho: 0.8 }) + `<g class="dpt-d2lam">${halo(54, 8, 46, 34, "#fff0bd")}${lueur(54, 6.4, 20, "#fff0bd", 0.18)}</g><g class="d2nuit"><g class="dpr-lum">${halo(54, 7, 28, 22, "#ffe39a", 0.05)}</g></g>`)) + bourrelet(54, 109, 45, 2) +
      G("dpr-sw", 20, 104, path(pts("M18 112Q10 98 15 84Q21 98 21 112Z", 26), VERT().b) + path(pts("M21 112Q26 102 23 92Q18 102 18 112Z", 22), VERT().m)) + ombre(blob(82, 67, 4.4, 3.4, 2, 0.8, 22), ton("#e08d86", -0.05), { ho: 0.6 }) + G("dpr-sw2", 82, 66, [[-3, -0.5], [0, 0], [3, 0.5]].map(([d]) => li(`M${82 + d} 65l${d * 0.5} -6`, ton("#f2a89c", -0.1).b, 1.8)).join("")) + herbe(96, 111, 7, ton("#7cb173"), 3) +
      bulles("dpr-b", [[70, 18, 1.5, 3, -26, 0, 5.4], [68, 20, 1, -1, -24, 2.6, 5]]) + bulles("dpt-b", [[69, 18, 2.4, 3, -28, 0.1], [66, 16, 1.8, -3, -30, 0.25], [70, 20, 1.4, 6, -26, 0.4]])
    );
  };

  F.lanternefleur = { vb: "0 0 110 128", w: 22, ar: 0.86 };
  N.lanternefleur = () => {
    const V = ton("#4a8f86", -0.06), V2 = ton("#66a894", -0.06), tp = ton("#a98fe0", -0.16), tq = ton("#d79ad8", -0.16);
    const clo = (x, y, s, t, d) => G("dpt-d2car", x, y - 14 * s, G("dpr-lan", x, y - 14 * s, `<g class="dpr-lum" style="animation-delay:-${d}s">${halo(x, y + 6 * s, 24 * s, 22 * s, "#ffe6a0", 0.045)}</g>` + ombre(pts(`M${x} ${y - 13 * s}Q${x + 12 * s} ${y - 12 * s} ${x + 11 * s} ${y + 4 * s}Q${x + 12 * s} ${y + 9 * s} ${x + 15 * s} ${y + 11 * s}Q${x + 9 * s} ${y + 13 * s} ${x + 5.6 * s} ${y + 9 * s}Q${x} ${y + 15 * s} ${x - 5.6 * s} ${y + 9 * s}Q${x - 9 * s} ${y + 13 * s} ${x - 15 * s} ${y + 11 * s}Q${x - 12 * s} ${y + 9 * s} ${x - 11 * s} ${y + 4 * s}Q${x - 12 * s} ${y - 12 * s} ${x} ${y - 13 * s}Z`, 90), t, { ho: 0.6 }) + li(`M${x - 5 * s} ${y - 10 * s}Q${x - 8 * s} ${y} ${x - 5.6 * s} ${y + 8 * s}M${x + 5 * s} ${y - 10 * s}Q${x + 8 * s} ${y} ${x + 5.6 * s} ${y + 8 * s}`, t.d, 0.9 * s, 0.45) + path(ell(x, y + 2 * s, 5.4 * s, 7.4 * s, 0, 20), "#ffe9ae", 0.6) + li(`M${x} ${y + 8 * s}V${y + 16 * s}`, "#ffe6a0", 1.5 * s) + `<circle cx="${x}" cy="${y + 17 * s}" r="${2.6 * s}" fill="#fff6d0"/>` + ombre(pts(`M${x - 6 * s} ${y - 10 * s}Q${x} ${y - 18 * s} ${x + 6 * s} ${y - 10 * s}Q${x} ${y - 13 * s} ${x - 6 * s} ${y - 10 * s}Z`, 20), V, { ho: 0.6 }), `animation-delay:-${d}s`), `animation-delay:${d * 0.15}s`);
    const feu = (d, t) => ombre(pts(d, 40), t, { ho: 0.5 });
    return sol(55, 32, 123) + li("M54 120Q48 70 58 40Q66 14 84 22Q88 25 87 32", V.d, 3.6) + li("M53.4 120Q47.4 70 57.4 40Q65.4 14 83.4 22Q87.4 25 86.6 32", V2.b, 2) + li("M51 88Q40 58 26 56Q20 57 20 64", V.b, 2.8) + li("M53 74Q66 62 76 70Q80 74 79 80", V.b, 2.4) + clo(87, 46, 1.15, tp, 0) + clo(20, 78, 0.92, tq, 1.6) + clo(79, 92, 0.72, tp, 2.8) + G("dpr-sw", 54, 120, feu("M54 121Q26 112 18 92Q42 94 56 120Z", V) + feu("M54 121Q40 98 46 80Q58 98 56 121Z", V2) + feu("M55 121Q80 118 94 104Q72 98 54 119Z", V)) + ombre(blob(55, 121, 20, 5, 1, 0.7, 30), ton("#5f6f8c"), { ho: 0.5 }) + `<g class="dpr-d2pla">${[[70, 60, 1.2], [104, 58, 1.4], [98, 74, 1], [34, 92, 1.2], [8, 98, 1], [40, 40, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#aef0ff" fill-opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="#e8fcff"/>`).join("")}</g>` + etincs([[87, 64, 4, 0.2], [20, 94, 3, 0.4]]);
  };

  F.fougerelune = { vb: "0 0 130 116", w: 27, ar: 1.12 };
  N.fougerelune = () => {
    const V = [ton("#3f8f98", -0.08), ton("#4fa8a4", -0.1), ton("#5f7fc0", -0.08)]; let s = "";
    const fr = (x, len, dir, h, k, d) => { const t = V[k], B = (u) => { const a = 1 - u; return [a * a * x + 2 * a * u * (x + dir * len * 0.15) + u * u * (x + dir * len), a * a * 110 + 2 * a * u * (110 - h * 1.5) + u * u * (110 - h * 0.62)]; }; let o = "", g = ""; for (let i = 2; i <= 15; i++) { const u = i / 15.4, [px, py] = B(u), [qx, qy] = B(Math.min(1, u + 0.02)), an = Math.atan2(qy - py, qx - px), l = 15 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.16)); for (const sd of [-1, 1]) { const a = an + sd * 1.15; o += path(ell(px + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.5, l * 0.52, 2.1, a, 12), sd < 0 ? t.h : t.m, 0.95); if (i % 2) g += `<circle cx="${f1(px + Math.cos(a) * l * 0.86)}" cy="${f1(py + Math.sin(a) * l * 0.86)}" r="2.6" fill="#8ff0ff" fill-opacity=".25"/><circle cx="${f1(px + Math.cos(a) * l * 0.86)}" cy="${f1(py + Math.sin(a) * l * 0.86)}" r="1" fill="#e2fdff"/>`; } } const L = [...Array(18)].map((_, i) => B(i / 17)); return G("dpt-d2der", x, 110, G("dpr-sw", x, 110, o + li("M" + L.map((p) => f1(p[0]) + " " + f1(p[1])).join("L"), t.b, 1.8) + `<g class="dpr-lum" style="animation-delay:-${d}s">${g}</g>`, `animation-duration:${4 + d * 0.3}s`), `animation-delay:${f1(d * 0.1)}s`); };
    const crosse = (x, y, r, k) => li(`M${x} 110Q${x - 3} ${y + 18} ${x} ${y + 4}A${r} ${r} 0 1 1 ${x + r} ${y + r}A${r * 0.6} ${r * 0.6} 0 1 1 ${x + r * 0.9} ${y - r * 0.1}`, V[k].b, 3) + `<circle cx="${x + r * 0.9}" cy="${y + r * 0.3}" r="1.8" fill="#c9f8ff"/>`;
    return sol(65, 40, 112) + `<g class="dpr-lum">${halo(65, 66, 62, 48, "#7fe8ff", 0.018)}</g>` + fr(60, 46, -1, 66, 2, 1) + fr(70, 46, 1, 70, 2, 2) + fr(64, 20, -1, 100, 0, 3) + fr(66, 26, 1, 96, 1, 4) + fr(62, 52, -1, 40, 1, 5) + fr(70, 54, 1, 42, 0, 0) + G("dpt-d2car", 56, 110, crosse(52, 72, 6, 1)) + G("dpt-d2car", 78, 110, crosse(80, 82, 5, 0)) + ombre(blob(65, 110, 24, 6, 1, 0.7, 34), ton("#5f6f8c"), { ho: 0.5 });
  };

  F.camping = { vb: "0 0 150 104", w: 36, ar: 1.44 };
  N.camping = () => {
    const t = ton("#e39a5c", -0.16), td = ton("#8a5a6a"), tw = BOIS(), T = pts("M16 94Q34 58 62 24Q92 58 108 94Q62 100 16 94Z", 50), id = "d2cca";
    const lant = (x, y, s) => { const k = ton("#5c6f9a", -0.05), m = (P) => P.map(([a, b]) => [x + a * s, y + b * s]); return li("M" + m([[4, -7]])[0].join(" ") + "Q" + m([[8, -18]])[0].join(" ") + " " + m([[15, -15]])[0].join(" "), k.h, 1 * s) + `<g class="dpr-lum">${lueur(x + 15 * s, y - 14.6 * s, 7 * s, "#9ff3ff", 0.22)}</g><circle cx="${x + 15 * s}" cy="${y - 14.6 * s}" r="${2 * s}" fill="#e6fdff"/>` + path(m([[-9, 0], [-16, -6], [-14, 0], [-16, 6]]), k.m) + ombre(m(pts("M11 0Q8 -9 -2 -8.6Q-10 -6 -10 0Q-9 8 0 8.4Q9 8 11 0Z", 40)), k, { ho: 0.6 }) + `<circle cx="${x + 5 * s}" cy="${y - 2.6 * s}" r="${2.3 * s}" fill="#fff"/><circle cx="${x + 5.6 * s}" cy="${y - 2.4 * s}" r="${1.4 * s}" fill="#1b2633"/>` + li("M" + m([[9.6, 3]])[0].join(" ") + "Q" + m([[7, 5.4]])[0].join(" ") + " " + m([[4, 4.6]])[0].join(" "), k.d, 1 * s); };
    return sol(62, 52, 97) + `<g class="dpr-lum">${halo(62, 74, 66, 40, "#ffcf87", 0.022)}</g>` + li("M62 24L8 96M62 24L118 95", "#c9b48e", 1) + path(T, t.b) + `<defs><clipPath id="${id}"><path d="M${T.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z"/></clipPath></defs><g clip-path="url(#${id})"><g class="dpr-lum">${halo(62, 80, 50, 46, "#fff0b8", 0.06)}</g>${path(pts("M92 60L110 96H78Q86 80 76 44Z", 24), NUIT, 0.16)}</g>` + path(pts("M62 26Q48 64 42 96Q62 99 82 96Q76 64 62 26Z", 40), "#ffe7ae", 0.95) + `<g class="dpr-d2the" fill="#8a4f3a" fill-opacity=".62"><path d="M60 76Q66 70 71 76Q66 82 60 76L54 72L55 80Z"/><path d="M54 88Q58 84 62 88Q58 92 54 88L50 85.6V90.6Z"/></g>` + ombre(pts("M62 26Q50 60 42 96L34 95.6Q46 62 62 26Z", 34), td, { ho: 0.5 }) + ombre(pts("M62 26Q74 60 82 96L90 95.6Q78 62 62 26Z", 34), td, { ho: 0.5 }) + li("M62 24Q34 58 16 94M62 24Q92 58 108 94", t.h, 1.4, 0.7) + bille(62, 23, 3, LAITON()) + ombre(pts("M62 22V10L76 14L63 19Z", 12), ton("#6fb3b8", -0.1), { ho: 0.5 }) +
      [[116, 92, 128, 96], [128, 92, 114, 96.6]].map((a) => branche(...a, 3.6, tw).join("")).join("") + `<g class="dpr-lum">${halo(121, 82, 20, 20, "#7fe8ff", 0.06)}</g>` + G("dpt-d2flr", 121, 93, G("dpr-d2flm", 121, 93, path(pts("M112 93Q108 82 116 76Q116 70 121 62Q128 70 127 77Q134 83 130 93Z", 40), "#56c7e8", 0.85) + path(pts("M116 93Q114 85 119 80Q121 76 122 72Q127 80 126 93Z", 30), "#a9f2ff", 0.95) + path(pts("M118.6 93Q118 88 121 84Q125 88 123.6 93Z", 20), "#ffffff", 0.95))) + [[109, 96, 4], [116, 98, 3.4], [126, 98, 3.6], [133, 96, 4]].map(([x, y, r]) => ombre(blob(x, y, r, r * 0.7, x, 0.8, 16), ton("#7787a0"), {})).join("") + G("dpt-d2cli", 138, 72, `<g transform="translate(284 0) scale(-1 1)">${lant(142, 72, 0.7)}</g>`) + G("dpr-d2mon", 24, 66, lant(20, 62, 0.86)) + herbe(6, 97, 9, VERT(), 4) + herbe(144, 98, 9, ton("#7cb173"), 4) + bulles("dpt-b", [[120, 62, 1.8, -3, -26, 0.1], [124, 60, 1.4, 4, -30, 0.3]]) + etincs([[121, 66, 4, 0.15]]);
  };

  F.bathysphere = { vb: "0 0 110 140", w: 24, ar: 0.79 };
  N.bathysphere = () => {
    const t = ton("#5f8a9c", -0.06), tl = LAITON(), tc = ton("#c58a5a", -0.04), S = ell(55, 82, 36, 35, 0, 60), tg = ton("#5b6675");
    let riv = ""; for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; riv += `<circle cx="${f1(55 + Math.cos(a) * 32.4)}" cy="${f1(82 + Math.sin(a) * 31.4)}" r="1.1" fill="${t.d}"/><circle cx="${f1(54.6 + Math.cos(a) * 32.4)}" cy="${f1(81.6 + Math.sin(a) * 31.4)}" r=".5" fill="${t.h}"/>`; }
    return sol(55, 34, 136) + G("dpt-d2mon", 55, 82, G("dpr-d2mon", 55, 82, li("M55 -8V38", tg.d, 3.4) + li("M54.4 -8V38", tg.h, 1) + li("M60 -8Q68 14 60 26Q54 36 62 44", ton("#c4685c").b, 1.8) + ombre(rrect(45, 34, 20, 7, 2.4), tl, { ho: 0.7 }) + li("M48 48Q48 38 55 38Q62 38 62 48", tl.b, 3.4) + `<g class="dpr-lum">${halo(10, 106, 26, 20, "#fff0bd", 0.045)}</g>` + [[24, 116, 34, 108], [86, 116, 76, 108], [44, 122, 46, 112], [66, 122, 64, 112]].map((a) => branche(...a, 4, tg).join("")).join("") + ombre(rrect(14, 116, 82, 5, 2.4), tg, { ho: 0.7 }) + ombre(S, t, { ho: 0.4 }) + riv + ombre(ell(55, 82, 20, 19.6, 0, 44), tl, { ho: 0.6 }) + `<circle cx="55" cy="82" r="14.6" fill="#1f4a60"/><g class="dpr-lum">${halo(55, 84, 14, 14, "#ffe0a0", 0.07)}</g>` + G("dpt-d2cli", 55, 90, crevette(54, 90, 0.82, 1) + ombre(pts("M49 78.6Q50 74 55 74Q60 75 60 79Z", 20), tc, { ho: 0.6 })) + path(ell(48, 74, 7, 3, -0.6), "#fff", 0.42) + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k / 8) * TAU + 0.2; return `<circle cx="${f1(55 + Math.cos(a) * 17.4)}" cy="${f1(82 + Math.sin(a) * 17)}" r="1.4" fill="${tl.d}"/>`; }).join("") + [[24, 70], [86, 70]].map(([x, y]) => ombre(ell(x, y, 5, 7), tl, { ho: 0.6 }) + `<ellipse cx="${x}" cy="${y}" rx="3" ry="4.8" fill="#ffe7ae" class="dpr-lum"/>`).join("") + branche(30, 104, 20, 106, 3.4, tg).join("") + ombre(pts("M12 98L24 101V111L12 114Z", 14), tl, { ho: 0.7 }) + `<ellipse cx="11.6" cy="106" rx="3" ry="8" fill="#fff6d0"/>`)) + ombre(blob(26, 133, 14, 6, 1, 0.7, 26), ton("#7787a0"), { ho: 0.5 }) + ombre(blob(88, 134, 11, 5, 2, 0.7, 24), ton("#7787a0"), { ho: 0.5 }) + bulles("dpr-b", [[74, 48, 1.8, 4, -34, 0, 4.6], [36, 46, 1.4, -3, -30, 2, 5]]) + bulles("dpt-b", [[80, 54, 2.6, 6, -30, 0.1], [30, 54, 2.2, -5, -34, 0.3], [70, 46, 1.6, 2, -36, 0.5]]) + poussiere(55, 134, 50);
  };

  F.orgue = { vb: "0 0 140 124", w: 33, ar: 1.13 };
  N.orgue = () => {
    const tw = ton("#6b4a5c"), td = ton("#4a3648"), tl = LAITON(), H0 = [52, 60, 70, 82, 92, 82, 70, 60, 52], tb = ton("#7ea9b8", -0.1); let s = "";
    H0.forEach((h, i) => { const x = 26 + i * 11, t = i % 2 ? tl : tb, y = 98 - h; s += G("dpt-d2xyl", x, 90, `<g class="d2tou" data-k="${i}" style="transform-origin:${x}px 90px">` + ombre(pts(`M${x - 4.4} 88V${y}H${x + 4.4}V88L${x + 1.6} 96H${x - 1.6}Z`, 24), t, { ho: 0.6 }) + path(rrect(x - 3, y + 4, 1.6, h - 22, 0.7), "#fff", 0.35) + path(ell(x, y, 4.4, 1.6), t.d) + path(pts(`M${x - 2.6} 82Q${x} 73 ${x + 2.6} 82Z`, 14), "#22313f") + li(`M${x - 3} 82.6H${x + 3}`, t.h, 1) + `</g><g class="d2bul" data-k="${i}" opacity="0"><circle cx="${x}" cy="${y - 4}" r="3.6" fill="#d9f6ff" fill-opacity=".3" stroke="#eafbff" stroke-width=".9"/><circle cx="${x - 1.2}" cy="${y - 5.4}" r=".9" fill="#fff"/></g>`, `animation-delay:${f1(Math.abs(i - 4) * 0.13)}s`); });
    let tch = ""; for (let i = 0; i < 18; i++) tch += path(rrect(30 + i * 4.5, 100.4, 4, 5.4, 0.5), "#f3ead8") + (i % 7 !== 2 && i % 7 !== 6 ? path(rrect(32.8 + i * 4.5, 100, 2.4, 3.2, 0.3), "#2a2432") : "");
    return sol(70, 58, 119) + `<g class="dpr-lum">${halo(70, 60, 64, 54, "#8fd6ff", 0.02)}</g>` + ombre(pts("M12 118V60Q14 50 20 60V118Z", 20), tw, { ho: 0.6 }) + ombre(pts("M120 118V60Q126 50 128 60V118Z", 20), tw, { ho: 0.6 }) + bille(16, 52, 4, tl) + bille(124, 52, 4, tl) + s + li("M18 72Q70 58 122 72", tl.b, 2.4) + ombre(rrect(10, 92, 120, 9, 2), tw, { ho: 0.6 }) + path(rrect(28, 99.6, 84, 7, 0.6), td.d) + tch + ombre(rrect(22, 106, 96, 5, 1.6), tw, { ho: 0.7 }) + ombre(rrect(12, 110, 116, 10, 1.6), td, { ho: 0.5 }) + [[22], [118]].map(([x]) => ombre(blob(x, 115, 4, 3, 1, 1, 16), tl, { ho: 0.7 })).join("") + [[40, 92], [99, 92]].map(([x, y]) => li(`M${x} ${y}V${y - 6}`, tl.b, 1.8) + `<g class="dpr-lum">${lueur(x, y - 10, 8, "#aef0ff", 0.2)}</g>` + path(pts(`M${x - 2} ${y - 6}Q${x - 2.6} ${y - 11} ${x} ${y - 15}Q${x + 2.6} ${y - 11} ${x + 2} ${y - 6}Z`, 18), "#dffaff", 0.95)).join("") + ombre(rrect(52, 114, 36, 8, 2), ton("#8a5a6a"), { ho: 0.6 }) + herbe(4, 119, 9, VERT(), 4) + bulles("dpr-b", [[70, 4, 2.4, 3, -22, 0, 5], [48, 24, 1.8, -3, -24, 1.8, 5.4], [92, 24, 1.8, 3, -24, 3.4, 5.2]]) + bulles("dpt-b", [[70, 4, 3, 0, -20, 0.05], [59, 14, 2.4, -3, -22, 0.2], [81, 14, 2.4, 3, -22, 0.2], [48, 26, 2, -4, -24, 0.4], [92, 26, 2, 4, -24, 0.4], [26, 44, 1.8, -5, -26, 0.6], [114, 44, 1.8, 5, -26, 0.6]]);
  };

  F.cinema = { vb: "0 0 170 116", w: 42, ar: 1.47 };
  N.cinema = () => {
    const tb = ton("#a34e5a", -0.04), tw = BOIS(), tl = LAITON(), tn = ton("#46586e"), id = "d2cci";
    const dos = (x, y, s, c, c2) => { const t = ton(c, -0.08), m = (d) => pts(d, 30).map(([a, b]) => [x + a * s, y + b * s]); return path(m("M-3 -9L-1 -19L4 -9Z"), ton(c2, -0.08).b) + ombre(m("M-9 0Q-10 -11 0 -11.6Q10 -11 9 0Q8 8 0 8Q-8 8 -9 0Z"), t, { ho: 0.6 }) + path(m("M-9 1L-14 -3L-13 5Z"), ton(c2).b) + path(m("M9 1L14 -3L13 5Z"), ton(c2).b); };
    return sol(74, 62, 111) + `<g class="dpr-lum">${halo(70, 40, 74, 46, "#e9f3ff", 0.022)}</g>` + ombre(rrect(20, 72, 5, 38, 1), tw, { ho: 0.5 }) + ombre(rrect(115, 72, 5, 38, 1), tw, { ho: 0.5 }) + ombre(rrect(10, 6, 120, 70, 3), tn, { ho: 0.3 }) + `<defs><clipPath id="${id}"><rect x="16" y="12" width="108" height="58"/></clipPath></defs><g clip-path="url(#${id})"><g class="d2film">${FILMS()[0]}</g><g class="dpt-d2por"><rect x="16" y="12" width="108" height="58" fill="#fff" fill-opacity=".7"/></g></g>` + ombre(pts("M8 4H24Q24 44 12 78H8Z", 30), tb, { ho: 0.4 }) + ombre(pts("M132 4H116Q116 44 128 78H132Z", 30), tb, { ho: 0.4 }) + li("M14 8V60M19 8Q19 36 13 64M126 8V60M121 8Q121 36 127 64", tb.d, 1, 0.5) + ombre(pts("M4 2H136V10Q127 18 118 10Q109 18 100 10Q91 18 82 10Q74 18 66 10Q57 18 48 10Q39 18 30 10Q21 18 12 10Q8 14 4 10Z", 90), tb, { ho: 0.6 }) + li("M4 10Q8 14 12 10Q21 18 30 10Q39 18 48 10Q57 18 66 10Q74 18 82 10Q91 18 100 10Q109 18 118 10Q127 18 136 10", tl.b, 1.4) +
      `<g class="dpr-lum">${halo(141, 66, 12, 10, "#fff6d8", 0.06)}</g>` + li("M154 74L146 110M154 74L163 110M154 74V106", tn.b, 2.4) + ombre(rrect(145, 60, 20, 14, 2), tn, { ho: 0.6 }) + ombre(rrect(140, 63, 7, 7, 1), tl, { ho: 0.7 }) + [[149, 53], [162, 51]].map(([x, y]) => G("dpr-d2tou", x, y, `<circle cx="${x}" cy="${y}" r="7" fill="${tn.m}"/><circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${tl.b}" stroke-width="1.2"/>` + [0, 1, 2].map((k) => `<circle cx="${f1(x + Math.cos(k * 2.1) * 3.6)}" cy="${f1(y + Math.sin(k * 2.1) * 3.6)}" r="1.6" fill="#cfe0ea"/>`).join(""))).join("") + ombre(rrect(22, 102, 98, 6, 2.4), tw, { ho: 0.6 }) + [[30, 108], [112, 108]].map(([x, y]) => ombre(rrect(x, y - 2, 4, 6, 0.6), tw, {})).join("") + dos(40, 95, 0.92, "#f58a3c", "#ffb45e") + dos(68, 95, 0.8, "#6fb3d8", "#9fd6ea") + dos(94, 95, 1, "#f2cf52", "#f7e09a") + `<g>${ombre(pts("M106 93H116L114.6 103H107.4Z", 14), ton("#fff3e2", -0.18), { ho: 0.4 })}${li("M109 94L109.6 102M113 94L112.4 102", "#d9675a", 1.3)}${[[108, 92], [111, 90.6], [114, 92], [111, 93]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#fff6d6"/>`).join("")}</g>` + herbe(6, 111, 9, VERT(), 4) + bulles("dpt-b", [[112, 88, 1.6, 2, -20, 0.3]]);
  };

  F.kaleidoscope = { vb: "0 0 130 118", w: 27, ar: 1.1 };
  N.kaleidoscope = () => {
    const tw = ton("#7a5a86"), tl = LAITON(), tn = ton("#4a4468"), cx = 42, cy = 50, id = "d2cka";
    return sol(66, 44, 113) + li("M70 72L48 112M74 72L94 112M72 72V108", tl.m, 4) + li("M69.4 72L47.4 111M73.4 72L93.4 111", tl.h, 1.2, 0.8) + ombre(pts("M34 14L112 34Q124 42 118 58L62 84Q20 86 34 14Z", 50), tw, { ho: 0.4 }) + [[62, 21, 82, 74], [88, 28, 102, 65]].map(([a, b, c, d]) => li(`M${a} ${b}Q${a + 24} ${(b + d) / 2 - 4} ${c} ${d}`, tl.b, 3)).join("") + ombre(ell(115, 46, 7, 11.6, -0.2), tl, { ho: 0.7 }) + path(ell(117, 46, 4, 7.6, -0.2), "#22313f") + ombre(ell(cx, cy, 38, 38, 0, 60), tl, { ho: 0.5 }) + `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="32.4"/></clipPath></defs><circle cx="${cx}" cy="${cy}" r="32.8" fill="${tn.b}"/><g clip-path="url(#${id})">${G("dpt-d2kal", cx, cy, G("dpr-d2tou", cx, cy, `<g class="d2mot"><g>${MOTIF(3)}</g></g>`, "animation-duration:40s"))}${path(ell(cx + 12, cy + 16, 30, 24), NUIT, 0.12)}</g><circle cx="${cx}" cy="${cy}" r="3" fill="#fffbe6"/>` + path(ell(30, 32, 11, 5, -0.7), "#fff", 0.34) + `<g class="dpr-lum">${halo(cx, cy, 58, 56, "#cdb8ff", 0.018)}</g>` + bille(72, 73, 4.6, tl) + ombre(blob(48, 112, 6, 3.4, 1, 0.8, 18), ton("#7787a0"), {}) + ombre(blob(95, 112, 6, 3.4, 2, 0.8, 18), ton("#7787a0"), {}) + herbe(112, 113, 9, VERT(), 4) + `<g class="dpt-s">${[[8, 14, "#f7e79a"], [82, 12, "#8fd3f0"], [4, 84, "#f0a6cc"], [86, 92, "#b9e8b0"]].map(([x, y, c], i) => `<g style="transform-origin:${x}px ${y}px;animation-delay:${i * 0.12 + 0.2}s">${AQPEINT.O.etinc(x, y, 5, c)}</g>`).join("")}</g>`;
  };

  F.fossile = { vb: "0 0 190 116", w: 50, ar: 1.64 };
  N.fossile = () => {
    const t = ton("#e2d6bd", -0.06), tr = ton("#5f6f8c"), tr2 = ton("#51607e"); const os = (d, w) => li(d, t.d, w + 1.2) + li(d, t.b, w) + li(d, t.h, w * 0.35, 0.8);
    let cotes = "", vert = ""; const S = (u) => { const a = 1 - u; return [a ** 3 * 62 + 3 * a * a * u * 88 + 3 * a * u * u * 126 + u ** 3 * 170, a ** 3 * 62 + 3 * a * a * u * 44 + 3 * a * u * u * 60 + u ** 3 * 34]; };
    for (let i = 1; i < 20; i++) { const [x, y] = S(i / 19), r = 3.4 - Math.abs(i / 19 - 0.35) * 2.6; vert += ombre(blob(x, y, r * 1.1, r, i, 1, 14), t, { ho: 0.7 }); if (i > 1 && i < 12) { const h = 27 - Math.abs(i - 5) * 2.6; cotes += os(`M${f1(x)} ${f1(y)}Q${f1(x + 9)} ${f1(y + h * 0.5)} ${f1(x + 1)} ${f1(y + h)}`, 2); } }
    const fant = pts("M12 62Q22 46 46 42Q84 26 122 42Q148 50 164 28Q178 14 184 16Q176 32 172 40Q182 52 186 66Q170 58 160 50Q130 74 96 88Q70 94 52 80Q30 78 12 66Z", 100);
    return sol(94, 80, 112) + ombre(blob(94, 104, 84, 17, 1.6, 0.5, 60), tr, { ho: 0.4 }) + ombre(blob(34, 98, 26, 14, 2, 0.9, 34), tr2, { ho: 0.5 }) + grain(blob(94, 104, 78, 12, 1.6, 0.5, 60), tr, 40, 6, 1.2) + `<g class="dpt-d2fan"><g class="dpr-d2mon">${path(fant, "#8fe6ff", 0.34)}${li("M" + fant.map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z", "#dffaff", 1.4, 0.75)}<circle cx="38" cy="57" r="3" fill="#fff"/></g></g>` + `<g class="dpr-lum">${halo(80, 62, 86, 40, "#8fe6ff", 0.016)}</g>` + cotes + os("M76 84Q84 96 74 104M74 100L66 108M75 102L74 110M77 101L83 108", 2.6) + os("M112 74Q122 84 118 94M118 92L112 100M119 92L120 101M120 91L127 98", 2.2) + vert + os("M168 34Q176 22 184 18M169 35Q180 38 186 50", 2.2) + G("dpt-d2cre", 60, 64, ombre(pts("M66 54Q58 42 42 46Q26 52 8 60Q6 66 14 66Q34 66 46 70Q62 74 68 64Z", 60), t, { ho: 0.5 }) + ombre(pts("M12 70Q32 70 46 74Q58 80 66 72Q62 84 48 82Q28 80 12 75Z", 50), t, { ho: 0.5 }) + path(ell(45, 56, 6, 5.4), "#26344c") + `<circle class="dpr-lum" cx="45" cy="56.4" r="2" fill="#9ff3ff"/>` + path(ell(24, 60.4, 2.6, 1.4, -0.3), "#26344c", 0.8) + [14, 19, 24, 29, 34, 39].map((x, i) => path([[x, 66 + i * 0.4], [x + 3, 66.4 + i * 0.4], [x + 1.4, 70 + i * 0.4]], "#f6eedd")).join("")) + ombre(blob(150, 106, 14, 6, 3, 0.8, 26), tr2, { ho: 0.5 }) + herbe(10, 112, 9, VERT(), 4) + `<g class="dpr-d2pla">${[[30, 36, 1.2], [110, 24, 1.4], [150, 66, 1.1], [90, 20, 1], [176, 74, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#aef0ff" fill-opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="#e8fcff"/>`).join("")}</g>`;
  };

  F.porte = { w: 24, ar: 0.86, vb: "0 0 104 121" };
  N.porte = () => {
    const tp = ton("#8f9aa6"), tb = ton("#7d5c48", -0.05), tv = ton("#4f8a8b", -0.08), tl = LAITON(), O = pts("M42 104V34Q42 16 62 16T82 34V104Z", 80), id = "d2cpo";
    const cadre = [...pts("M34 106V34Q34 7 62 7T90 34V106", 90), ...pts("M83 106V34Q83 15 62 15T41 34V106", 90)];
    const vant = pts("M41 104V33Q40 21 33 17Q16 20 13 33V111Z", 70);
    const marche = (x, y, w, h) => ombre(rrect(x, y, w, h, 2.4), tp, { ho: 0.5 }) + grain(rrect(x, y, w, h, 2), tp, 12, w | 0, 0.8);
    return (
      sol(56, 46, 118) + marche(16, 109.6, 84, 8, 3) + marche(26, 103, 70, 7.6, 3) +
      `<defs><clipPath id="${id}"><path d="M${O.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z"/></clipPath></defs><g clip-path="url(#${id})"><g class="d2ciel">${CIEUX()[0]}</g></g>` +
      `<g class="dpr-lum">${path([[42, 103.4], [82, 103.4], [92, 117.6], [34, 117.6]], "#ffd9a0", 0.24)}</g>` +
      path(cadre, tb.b) + path(cut(cadre, 1, 0, 62), tb.m, 0.6) + li("M37.6 105V34Q37.6 11 62 11T86.4 34V105", tb.h, 1, 0.5) + ombre(pts("M56 4H68L66 15H58Z", 24), tl, { ho: 0.7 }) + `<path d="M62 6.4l1.1 2.3 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z" fill="${tl.d}" fill-opacity=".7"/>` +
      G("dpt-d2vtl", 41, 60, G("dpr-d2van", 41, 60, ombre(vant, tv, { ho: 0.35 }) + li("M22.6 20.4V109M32 18V106.6", tv.d, 0.9, 0.5) + path(pts("M17 40L36 37V62L17 66Z", 30), tv.d, 0.3) + path(pts("M17 72L36 67V96L17 102Z", 30), tv.d, 0.3) + li("M17.6 65.6V40.4L36 37.4M17.6 101.6V72.4L36 67.4", tv.h, 0.8, 0.5) + li("M41 104V33Q40 21 33 17", tv.h, 1, 0.6) + ombre(ell(17.4, 69, 2.3, 2.6), tl, { ho: 0.9 }))) +
      herbe(97, 110, 9, VERT(), 4) + herbe(27, 105, 6, ton("#7cb173"), 3) + G("dpr-sw", 88, 40, li("M88 30Q96 40 90 54T93 74", VERT().b, 1.6) + [[92, 40, 0.4], [89.6, 50, 2.6], [92.6, 60, 0.5], [93, 72, 1.6]].map(([x, y, a]) => path(ell(x + Math.cos(a) * 2.4, y + Math.sin(a) * 1, 2.8, 1.5, a, 14), VERT().h)).join("")) +
      etincs([[52, 44, 3, 0.2], [74, 60, 2.6, 0.35], [60, 76, 2.4, 0.5]]) + bulles("dpt-b", [[60, 70, 2, -4, -30, 0.3], [68, 60, 1.6, 4, -32, 0.45]])
    );
  };


  /* place de départ (x en % du bassin) */
  Object.entries({ scaphandre: 62, lanternefleur: 10, fougerelune: 66, camping: 32, bathysphere: 70, orgue: 30, cinema: 28, kaleidoscope: 58, fossile: 22, porte: 68 }).forEach(([k, x]) => (F[k].x = x));

  /* lueur du soir par-dessus le bassin (GLW de panneau.js) */
  if (typeof GLW === "object")
    Object.assign(GLW, {
      scaphandre: () => [[54, 7, 80, "#ffe39a"]],
      lanternefleur: () => [[87, 52, 80, "#ffe6a0"], [20, 82, 64, "#ffd0e8"], [79, 95, 50, "#ffe6a0"]],
      fougerelune: () => [[65, 60, 130, "#7fe8ff"]],
      camping: () => [[62, 72, 130, "#ffc070"], [121, 82, 70, "#7fe8ff"]],
      bathysphere: () => [[10, 106, 70, "#fff0bd"], [55, 84, 60, "#ffd890"]],
      cinema: () => [[70, 41, 150, "#ffe9cf"]],
    });

  /* ---------- toucher ---------- */
  const { note, glisse } = son,
    suite = (L, pas, v = 0.07, t0 = 0) => L.forEach((f, i) => note(f, t0 + i * pas, v));
  /* toc sur le cuivre, puis la lampe */
  TOUCHER.scaphandre = () => (note(233.08, 0, 0.14), note(233.08, 0.16, 0.1), suite([783.99, 1046.5], 0.14, 0.05, 0.42), !0);
  TOUCHER.lanternefleur = () => ([1318.5, 1046.5, 1568].forEach((f, i) => (note(f, i * 0.24, 0.08), note(f * 2, i * 0.24, 0.025))), !0);
  TOUCHER.fougerelune = () => (glisse(520, 260, 0.45, 0, 0.04, "sine"), suite([523.25, 659.25, 783.99, 987.77, 1174.7], 0.13, 0.045, 0.6), !0);
  /* crépitement, puis le feu repart */
  TOUCHER.camping = () => ([0, 0.07, 0.2, 0.26, 0.41, 0.5, 0.68].forEach((t, i) => glisse(1500 - (i * 263) % 700, 420, 0.03, t, 0.05, "triangle")), glisse(180, 340, 0.5, 0.15, 0.05, "sine"), !0);
  /* sonar : un écho de plus en plus faible */
  TOUCHER.bathysphere = () => ([0, 0.55, 1.1].forEach((t, i) => glisse(1244, 1200, 0.5, t, 0.08 / (1 + i * 1.6), "sine")), !0);

  /* orgue : le plus long tuyau est le plus grave ; les autres montent, une fois à gauche, une fois à droite */
  const TUYAUX = [440, 349.23, 261.63, 196, 130.81, 164.81, 220, 293.66, 392],
    souffle = (f, t = 0, v = 0.09, d = 1.3) => (glisse(f, f * 1.002, d, t, v, "triangle"), glisse(f * 2, f * 2.004, d * 0.9, t, v * 0.45, "sine"), glisse(f * 3, f * 3.006, d * 0.7, t, v * 0.18, "sine")),
    bulle = (el, k, t = 0) => {
      const g = el.querySelector(`.d2bul[data-k="${k}"]`);
      g && g.animate && g.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(-3px)", offset: 0.2 }, { opacity: 0, transform: "translate(3px, -26px)" }], { duration: 1500, delay: t * 1000, easing: "ease-out" });
    };
  TOUCHER.orgue = (el, p) => {
    const k = p && p.y < 92 ? Math.round((p.x - 26) / 11) : -1;
    if (k < 0 || k > 8) return [4, 5, 2, 0].forEach((i, j) => souffle(TUYAUX[i], j * 0.16, 0.055, 1.7)), !0;
    el.classList.remove("dtap");
    const c = el.querySelector(`.d2tou[data-k="${k}"]`);
    c && c.animate && c.animate([{ transform: "none" }, { transform: "scale(1.08, 0.95)" }, { transform: "scale(0.97, 1.03)" }, { transform: "none" }], { duration: 600, easing: "ease-out" });
    bulle(el, k);
    return souffle(TUYAUX[k]), !0;
  };

  /* le film change pendant l'éclair blanc (d2Por, 0,27 s) */
  TOUCHER.cinema = (el) => {
    const L = FILMS(), m = ((+el.dataset.fm || 0) + 1) % L.length, g = el.querySelector(".d2film");
    el.dataset.fm = m;
    g && setTimeout(() => (g.innerHTML = AQD2.ici(g, L[m])), 270);
    for (let i = 0; i < 6; i++) glisse(620, 420, 0.025, i * 0.055, 0.03);
    suite([[523.25, 659.25, 783.99], [440, 523.25, 659.25], [587.33, 739.99, 880]][m], 0.16, 0.06, 0.42);
    return !0;
  };
  /* le nouveau motif apparaît en fondu pendant que la roue tourne */
  TOUCHER.kaleidoscope = (el) => {
    const g = el.querySelector(".d2mot");
    if (g) {
      const n = document.createElementNS("http://www.w3.org/2000/svg", "g");
      n.innerHTML = AQD2.ici(g, MOTIF(1 + Math.floor(Math.random() * 9999)));
      while (g.children.length > 1) g.firstElementChild.remove();
      const v = g.firstElementChild;
      g.appendChild(n);
      n.animate && n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: "ease-in-out" });
      setTimeout(() => v && v.remove(), 950);
    }
    return suite([783.99, 987.77, 1174.7, 1480, 1174.7, 1568], 0.12, 0.04), !0;
  };
  /* chant très doux du fantôme */
  TOUCHER.fossile = () => (glisse(220, 330, 0.9, 0, 0.07, "sine"), glisse(330, 247, 1, 0.8, 0.06, "sine"), glisse(440, 494, 0.8, 0.5, 0.025, "sine"), !0);
  /* la porte se referme (d2Vtl), le ciel change derrière, elle rouvre */
  TOUCHER.porte = (el) => {
    const L = CIEUX(), m = ((+el.dataset.ci || 0) + 1) % L.length, g = el.querySelector(".d2ciel");
    el.dataset.ci = m;
    g && setTimeout(() => (g.innerHTML = AQD2.ici(g, L[m])), 950);
    glisse(150, 200, 0.5, 0.05, 0.05);
    note(110, 0.72, 0.16);
    glisse(200, 160, 0.45, 1.25, 0.04);
    suite([[587.33, 880], [1318.5, 1568], [659.25, 783.99]][m], 0.18, 0.06, 1.35);
    return !0;
  };

  AQD2.appliquer();
})();
