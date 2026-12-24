/* Aquarium des étoiles, paliers 51 à 60 : les 20 décors (maquette du 23 déc. 2026, changée le 24 à sa demande : cactus retiré, barque ajoutée ; outils : decors-2.js).
   Même construction que decors-2-abysses.js : F = cadrage, N = dessin ; dpr-* repos, dpt-* toucher, d2nuit = lumière du soir. */
(() => {
  if (!window.AQD2) return;
  const { ton, ombre, blob } = AQPEINT,
    { TAU, f1, mix, NUIT, rng, path, cut, ell, inter, voile, grain, sol, bulles, etincs, etinc, poussiere, G, rrect, branche } = AQPEINT.O,
    { F, N, H } = AQD2,
    { enfouir, bourrelet, pts, halo, li, bille, lueur, herbe, seg, poisson, crevette, VERT, BOIS, LAITON, CREME } = H;
  const ETO = ["reverbere", "telescope", "tournelunes", "soucoupe", "cratere", "rover", "planetaire", "banc", "serre", "etoiletombee", "puits", "satellite", "balancoire", "cadran", "planetepot", "observatoire", "cerfvolant", "arbretoiles", "barque", "grandeourse"];
  const LUNE = (k = 0) => ton(["#a79fce", "#8f88bd", "#bdb4d8"][k], -0.04);
  const POUS = () => ton("#8c7fc4", -0.06);
  const JAUNE = () => ({ ...ton("#ffd977", -0.22), m: "#dcae68", d: "#b28a64" });
  /* étoile aux pointes arrondies (chaque sommet adouci par une petite courbe) */
  const et = (cx, cy, R, r = R * 0.5, rot = 0, n = 5) => {
    const V = [], P = [];
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU - Math.PI / 2 + rot, q = i % 2 ? r * 1.12 : R * 1.08; V.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
    V.forEach((p, i) => { const a = V[(i + V.length - 1) % V.length], b = V[(i + 1) % V.length], k = i % 2 ? 0.3 : 0.34, A = [p[0] + (a[0] - p[0]) * k, p[1] + (a[1] - p[1]) * k], B = [p[0] + (b[0] - p[0]) * k, p[1] + (b[1] - p[1]) * k]; for (let j = 0; j <= 6; j++) { const t = j / 6, u = 1 - t; P.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); } });
    return P;
  };
  const clip = (id, P, s) => `<defs><clipPath id="${id}"><path d="M${P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z"/></clipPath></defs><g clip-path="url(#${id})">${s}</g>`;
  /* petites pousses d'étoiles au pied : tiges à tête ronde, jamais d'herbe verte */
  const pousse = (x, y, h, c = "#b7a2ee", n = 3) => {
    let o = "";
    for (let i = 0; i < n; i++) { const d = i - (n - 1) / 2, hx = x + d * h * 0.42, hy = y - h * (0.72 + 0.28 * ((i * 5) % 3) / 2); o += li(`M${f1(x + d * 1.4)} ${y + 0.8}Q${f1(x + d * 2)} ${f1((y + hy) / 2)} ${f1(hx)} ${f1(hy)}`, ton("#6f9aa6").b, 1.1) + `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="${f1(1.5 + h * 0.05)}" fill="${ton(c, -0.16).b}"/><circle cx="${f1(hx - 0.5)}" cy="${f1(hy - 0.5)}" r=".7" fill="#fff" fill-opacity=".75"/>`; }
    return `<g class="d2tas">${G("dpr-sw2", x, y, o, `animation-duration:${f1(3.2 + (x % 5) * 0.2)}s`)}</g>`;
  };
  const caillou = (x, y, r, k = 1) => ombre(blob(x, y, r, r * 0.68, x, 0.8, 18), LUNE(k), { ho: 0.5 });
  const nuit = (s) => `<g class="d2nuit"><g class="dpr-lum">${s}${s}</g></g>`;

  /* ===== palier 51 ===== */
  F.reverbere = { vb: "0 0 92 160", w: 17, ar: 0.575 };
  N.reverbere = () => {
    const tf = ton("#4d4a78", -0.02), tl = LAITON(), tv = JAUNE();
    const cage = pts("M47 45H77L72 78Q62 83 52 78Z", 20);
    return (
      sol(33, 24, 156) + pousse(9, 155, 9) +
      ombre(pts("M17 156Q17 149 23 148Q26 141 28 132H37Q39 141 42 148Q48 149 48 156Z", 40), tf, { ho: 0.5 }) + ombre(rrect(26, 128, 13, 5, 2), tl, { ho: 0.6 }) +
      ombre(pts("M29.6 129L31 34H35L36 129Z", 14), tf, { ho: 0.5 }) + ombre(rrect(28.6, 88, 8.6, 4, 1.6), tl, { ho: 0.6 }) +
      li("M33 38Q32 14 50 12Q63 11.6 62.4 24", tf.b, 4.4) + li("M32 37Q31 13.4 49.6 11Q61 10.4 61.4 20", tf.h, 1.2, 0.7) + li("M33 52Q44 50 47 41Q48 35 43 35Q39 36 41 40", tf.b, 2.4) + bille(33, 34, 4, tl) +
      G("dpt-d2car", 62.4, 24, G("dpr-lan", 62.4, 24,
        nuit(halo(62, 63, 40, 40, "#ffe39a", 0.05)) + li("M62.4 23V33", tl.m, 1.6) + ombre(pts("M44 46Q47 38 57 36Q62 29 67 36Q77 38 80 46Z", 36), tf, { ho: 0.6 }) +
        path(cage, "#fff3c8", 0.5) + `<g class="dpr-lum">${lueur(62, 62, 17, "#ffe9a8", 0.22)}</g>` + ombre(et(62, 62, 12.4, 6.6), tv, { ho: 0.85 }) + `<circle cx="58" cy="57.6" r="1.6" fill="#fff" fill-opacity=".85"/>` +
        li("M47 46L52 78M77 46L72 78M57.4 46L58.6 80M66.6 46L65.4 80", tf.b, 1.5) + path([[49.4, 47.6], [54, 47.6], [56, 78], [53.4, 77]], "#fff", 0.28) + ombre(pts("M50 77.6H74Q73 84 66 84.6Q62 90 58 84.6Q51 84 50 77.6Z", 30), tf, { ho: 0.6 }))) +
      ombre(et(33, 109, 5, 2.4), tl, { ho: 0.7 }) + caillou(52, 154, 5) + pousse(58, 156, 11, "#8fd0e6") + etincs([[62, 44, 4, 0.2], [80, 62, 3, 0.4], [44, 70, 3, 0.55]])
    );
  };

  F.telescope = { vb: "0 0 128 132", w: 25, ar: 0.97 };
  N.telescope = () => {
    const tl = LAITON(), tw = ton("#8a5f4a"), tb = ton("#5a6aa8", -0.06), a = -0.62, ox = 58, oy = 52, W = (u, v) => [ox + u * Math.cos(a) - v * Math.sin(a), oy + u * Math.sin(a) + v * Math.cos(a)];
    const tube = (u0, u1, r0, r1, t, o) => ombre([W(u0, -r0), W(u1, -r1), W(u1, r1), W(u0, r0)], t, o || { ho: 0.5 }), bag = (u, r, w = 3) => ombre([W(u, -r), W(u + w, -r), W(u + w, r), W(u, r)], tl, { ho: 0.7 }), [lx, ly] = W(64, 0), bout = [];
    for (let i = 0; i < 30; i++) { const q = (i / 30) * TAU, [x, y] = W(64 + Math.cos(q) * 4.4, Math.sin(q) * 13.6); bout.push([x, y]); }
    const verre = bout.map(([x, y]) => [lx + (x - lx) * 0.78, ly + (y - ly) * 0.78]);
    return (
      sol(60, 42, 126) + ombre(pts(seg2(58, 60, 62, 124.6, 3, 2.2), 8), tw, { ho: 0.3 }) + [[54, 60, 25, 125], [63, 60, 96, 125]].map(([x0, y0, x1, y1]) => ombre(seg(x0, y0, x1, y1, 3.4, 2.4), tw, { ho: 0.5 }) + ombre(ell(x1, y1 - 0.4, 4, 2.4), tl, { ho: 0.6 })).join("") + li("M40 93H81", tl.m, 2) + bille(60, 93, 3, tl) +
      G("dpt-d2pan2", ox, oy + 4, G("dpr-d2pan2", ox, oy + 4,
        tube(-36, -24, 5, 5.4, ton("#3f4468"), { ho: 0.5 }) + bag(-39, 6.4, 4) + tube(-26, 4, 7.4, 8, tl) + bag(-27, 9, 3.4) + tube(4, 60, 10, 12.4, tb) + bag(3, 11.6, 4) + bag(32, 12.6, 3) + bag(57, 14.4, 6) + ombre(bout, tl, { ho: 0.5 }) + path(verre, "#27325c") + path(verre.map(([x, y]) => [lx + (x - lx) * 0.8 - 0.6, ly + (y - ly) * 0.8 - 1]), "#9fc4f0", 0.5) + `<g class="dpr-lum">${etinc(f1(lx - 0.6), f1(ly - 1), 4, "#fff6d6")}</g>` +
        [[16, -4], [24, 3], [42, -5], [50, 2], [44, 5]].map(([u, v], i) => { const [x, y] = W(u, v); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${i % 2 ? 0.9 : 1.3}" fill="#ffe9b0"/>`; }).join("") + li("M" + [[16, -4], [24, 3], [42, -5], [50, 2]].map(([u, v]) => W(u, v).map(f1).join(" ")).join("L"), "#ffe9b0", 0.6, 0.7))) +
      ombre(ell(58.6, 60, 7.4, 6.4), tl, { ho: 0.6 }) + bille(58.6, 59.4, 3.2, tw) + caillou(104, 125, 6, 0) + pousse(14, 126, 10) + pousse(114, 127, 9, "#8fd0e6") + etincs([[lx + 9, ly - 8, 5, 0.2], [lx + 1, ly - 16, 3.4, 0.4], [lx + 14, ly + 3, 3, 0.55]])
    );
  };
  function seg2(x0, y0, x1, y1, a, b) { return "M" + seg(x0, y0, x1, y1, a, b).map((p) => p.map(f1).join(" ")).join("L") + "Z"; }

  /* ===== palier 52 ===== */
  F.tournelunes = { vb: "0 0 130 146", w: 25, ar: 0.89 };
  N.tournelunes = () => {
    const V = ton("#4d8f8a", -0.04), V2 = ton("#6cab96", -0.04), tm = ton("#f1e7cf", -0.14);
    const fl = (x, y, r, ph, c, d) => {
      const tp = ton(c, -0.18), tq = ton(mix(c, "#4a3a8c", 0.25), -0.12); let p1 = "", p2 = "";
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, mk = (l, w, o) => pts(`M0 -${w}Q${l * 0.6} -${w * 1.5} ${l} 0Q${l * 0.6} ${w * 1.5} 0 ${w}Z`, 16).map(([u, v]) => [x + Math.cos(a + o) * (r * 0.8 + u) - Math.sin(a + o) * v, y + Math.sin(a + o) * (r * 0.8 + u) + Math.cos(a + o) * v]); p1 += path(mk(r * 0.86, r * 0.15, 0.22), tq.b); p2 += path(mk(r * 0.7, r * 0.16, 0), i > 1 && i < 8 ? tp.m : tp.b) ; }
      const D = ell(x, y, r, r, 0, 40), om = ell(x + ph * r, y - Math.abs(ph) * r * 0.15, r * 1.02, r * 1.02, 0, 40);
      return `<g class="dpr-lum" style="animation-delay:-${d}s">${halo(x, y, r * 2.4, r * 2.4, "#fff0c4", 0.018)}</g>` + p1 + p2 + ombre(D, tm, { ho: 0.5 }) + [[-0.35, -0.2, 0.2], [0.2, 0.36, 0.15], [-0.1, 0.5, 0.1], [0.05, -0.55, 0.12]].map(([a, b, q]) => path(ell(x + a * r, y + b * r, q * r, q * r * 0.85), tm.m, 0.5)).join("") + (ph ? path(inter(D, om), "#4b4488", 0.62) : "");
    };
    const f = (d, t) => ombre(pts(d, 36), t, { ho: 0.5 });
    return (
      sol(64, 38, 141) +
      G("dpr-sw2", 34, 140, li("M36 141Q24 108 30 82", V.d, 4) + li("M35.4 141Q23.4 108 29.4 82", V2.b, 2.2) + G("dpt-d2car", 30, 96, fl(29, 68, 12, 0.62, "#9fb4f0", 1)), "animation-duration:4.4s") +
      G("dpr-sw2", 92, 140, li("M88 141Q104 112 98 94", V.d, 4) + li("M87.4 141Q103.4 112 97.4 94", V2.b, 2.2) + G("dpt-d2car", 98, 106, fl(98, 80, 13, -0.98, "#e6a8d4", 2)), "animation-duration:4s;animation-delay:-1.4s") +
      G("dpr-sw2", 62, 140, li("M62 141Q56 92 64 52", V.d, 4.8) + li("M61.2 141Q55.2 92 63.2 52", V2.b, 2.6) + G("dpt-d2car", 64, 62, fl(65, 33, 17.4, 0, "#f3c67e", 0)), "animation-duration:4.8s;animation-delay:-.6s") +
      f("M60 112Q44 98 38 104Q36 118 60 124Z", V) + f("M61 96Q78 82 86 90Q84 104 61 108Z", V2) + f("M34 122Q18 112 10 120Q16 132 36 134Z", V2) + f("M91 128Q108 118 118 126Q110 138 90 137Z", V) + ombre(blob(64, 141, 26, 5, 1, 0.7, 34), POUS(), { ho: 0.5 }) + caillou(28, 141, 5, 0) + caillou(100, 142, 4) + etincs([[65, 8, 5, 0.1], [29, 50, 3.4, 0.35], [100, 60, 3.6, 0.5]])
    );
  };

  F.soucoupe = { vb: "0 0 166 118", w: 40, ar: 1.41 };
  N.soucoupe = () => {
    const tm = ton("#9fb0c4", -0.06), tm2 = ton("#7d8db4", -0.02), tc = ton("#e58a78", -0.12), tn = ton("#4e4f7d"), id = "etoSou";
    const D = pts("M52 50Q52 16 83 16Q114 16 114 50Z", 40), lamp = [22, 44, 66, 100, 122, 144];
    return (
      sol(83, 62, 112) + nuit(halo(83, 92, 66, 24, "#bfe9ff", 0.045)) +
      [[44, 74, 32, 108], [122, 74, 134, 108]].map((p) => branche(...p, 5, tn).join("") + ombre(ell(p[2], 109, 9, 3.2), tn, { ho: 0.6 })).join("") +
      ombre(pts("M70 80H96L104 110H62Z", 16), tm2, { ho: 0.3 }) + [86, 92, 98, 104].map((y, i) => li(`M${f1(68.6 - i * 1.6)} ${y}H${f1(97.4 + i * 1.6)}`, tm2.h, 1.5, 0.8)).join("") +
      G("dpt-d2mon", 83, 78, G("dpr-d2mon", 83, 78,
        path(D, "#2f4f7a") + clip(id, D, `<g class="dpr-lum">${halo(83, 44, 32, 28, "#bfe9ff", 0.05)}</g>` + pilote(83, 50) + path(pts("M52 50Q56 24 74 19Q62 32 62 50Z", 20), "#fff", 0.3)) + li("M52.6 50Q52 16.4 83 16.4Q114 16.4 113.4 50", "#e8f7ff", 1.5, 0.75) +
        ombre(pts("M8 64Q12 48 83 47Q154 48 158 64Q150 84 83 85Q16 84 8 64Z", 80), tm, { ho: 0.55 }) + path(pts("M8 64Q24 74 83 74Q142 74 158 64Q150 84 83 85Q16 84 8 64Z", 60), tm2.b) + path(pts("M83 74Q142 74 158 64Q150 84 92 85Q104 80 83 74Z", 44), tm2.m) + ombre(pts("M44 53Q50 45 83 45Q116 45 122 53Q112 59 83 59Q54 59 44 53Z", 40), tc, { ho: 0.6 }) +
        lamp.map((x, i) => { const y = 71 - Math.abs(x - 83) * 0.075 + 1.6; return `<g class="dpr-lum" style="animation-delay:-${f1(i * 0.5)}s">${lueur(x, f1(y), 7, "#fff0b0", 0.16)}</g>` + bille(x, f1(y), 3.3, ton(i % 2 ? "#ffe08a" : "#8fe0d0", -0.24)); }).join("") +
        li("M83 16V6", tn.b, 1.8) + bille(83, 5, 3.2, JAUNE()))) +
      li("M151 112V84", ton("#8a7a9c").b, 2.2) + G("dpr-sw", 151, 86, ombre(pts("M151 84Q158 80 165 85V98Q158 93 151 97Z", 26), tc, { ho: 0.6 }) + path(pts("M160 90.6Q157 87.6 154.6 90Q157 93 160 90.6L163 88.8V92.8Z", 16), "#fff4de", 0.95), "animation-duration:3.4s") + caillou(17, 111, 6, 0) + pousse(8, 113, 9) + pousse(144, 114, 8, "#8fd0e6") + bulles("dpt-b", [[60, 90, 2.4, -6, -24, 0.1], [108, 90, 2, 6, -26, 0.3]]) + etincs([[22, 52, 4, 0.15], [144, 50, 4, 0.35], [83, -2, 4, 0.5]])
    );
  };
  /* petit pilote : une pieuvre lilas, deux bras sur le tableau de bord */
  const pilote = (x, y) => { const t = ton("#c79be8", -0.18); return li(`M${x - 8} ${y - 6}Q${x - 18} ${y - 4} ${x - 20} ${y - 10}M${x + 8} ${y - 6}Q${x + 18} ${y - 4} ${x + 20} ${y - 9}`, t.m, 4) + ombre(pts(`M${x - 11} ${y + 2}Q${x - 15} ${y - 26} ${x} ${y - 27}Q${x + 15} ${y - 26} ${x + 11} ${y + 2}Z`, 44), t, { ho: 0.6 }) + [-5, 5].map((d) => `<circle cx="${x + d}" cy="${y - 13}" r="3" fill="#fff"/><circle cx="${x + d + 0.5}" cy="${y - 12.6}" r="2" fill="#1b2633"/><circle cx="${x + d - 0.2}" cy="${y - 13.6}" r=".7" fill="#fff"/>`).join("") + li(`M${x - 2.4} ${y - 7}Q${x} ${y - 5} ${x + 2.4} ${y - 7}`, "#5a3a7c", 1); };

  /* ===== palier 53 ===== */
  F.cratere = { vb: "0 0 130 112", w: 26, ar: 1.16 };
  N.cratere = () => {
    const tr = ton("#7f76b6", -0.02), tr2 = ton("#665c9c"), C = pts("M8 106Q24 96 34 72Q40 56 48 50H84Q92 57 97 73Q106 97 122 106Q66 112 8 106Z", 60);
    const jet = [[-10, -22, 4.2, "#ffe08a"], [8, -34, 5, "#fff2c0"], [-2, -12, 3.4, "#ffc7e2"], [16, -16, 3.6, "#bfe4ff"], [-18, -8, 2.8, "#fff2c0"], [-6, -40, 3.2, "#bfe4ff"], [22, -30, 2.6, "#ffe08a"]];
    return (
      sol(65, 56, 107) + `<g class="dpr-lum">${halo(66, 34, 34, 40, "#ffe6a0", 0.03)}</g>` + ombre(ell(66, 49.4, 20.6, 6.8), tr2, { ho: 0.5 }) + path(ell(66, 50.6, 17.4, 5), "#ffe9b4") + path(ell(66, 51.4, 12, 3.2), "#fffbe6") + ombre(cutC(C), tr, { ho: 0.45 }) + path(pts("M47 50Q56 58 66 57.6Q78 58 85 50Q88 53 89 56Q78 64 66 64Q52 64 44 56Z", 40), tr.h, 0.85) +
      li("M40 72Q36 88 26 99M56 70Q54 88 50 103M84 72Q90 90 102 101M72 74Q74 90 76 104", tr2.d, 1.2, 0.35) + [[52, 82, 6, 3.4], [82, 90, 7.4, 4], [36, 95, 4.6, 2.4], [66, 98, 3.6, 2], [98, 100, 4, 2.2]].map(([x, y, a, b]) => path(ell(x, y, a, b), tr.d, 0.75) + path(ell(x + 0.6, y + b * 0.35, a * 0.82, b * 0.62), tr.m) + li(`M${f1(x - a * 0.9)} ${f1(y + b * 0.4)}Q${x} ${f1(y + b * 1.35)} ${f1(x + a * 0.9)} ${f1(y + b * 0.4)}`, tr.h, 1, 0.75)).join("") + grain(C, tr, 26, 7, 0.9) +
      G("dpr-d2mon", 66, 40, jet.map(([dx, dy, s, c], i) => `<g class="dpr-lum" style="animation-delay:-${f1(i * 0.45)}s">${etinc(66 + dx, 46 + dy, s * 1.5, c)}</g>`).join("")) + [[58, 30, 1.2], [76, 24, 1], [70, 38, 1.4], [50, 40, 1], [84, 34, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d6"/>`).join("") +
      caillou(16, 105, 7, 0) + caillou(26, 108, 4, 1) + caillou(112, 107, 5.4, 0) + pousse(6, 107, 8, "#8fd0e6") + pousse(122, 108, 9) + etincs([[60, 14, 6, 0.1], [78, 6, 5, 0.25], [46, 22, 4, 0.4], [90, 20, 4, 0.5]])
    );
  };
  const cutC = (P) => P.concat([]);

  F.rover = { vb: "0 0 140 120", w: 28, ar: 1.17 };
  N.rover = () => {
    const tc = ton("#ece4d6", -0.1), tn = ton("#56597f"), to = ton("#e8995c", -0.14), tb = ton("#4f6fb0", -0.06), tl = LAITON();
    const roue = (x, y, r) => G("dpr-d2tou", x, y, ombre(ell(x, y, r, r, 0, 30), tn, { ho: 0.4 }) + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k / 8) * TAU; return li(`M${f1(x + Math.cos(a) * r * 0.82)} ${f1(y + Math.sin(a) * r * 0.82)}L${f1(x + Math.cos(a) * r * 1.05)} ${f1(y + Math.sin(a) * r * 1.05)}`, tn.h, 1.7, 0.8); }).join("") + ombre(ell(x, y, r * 0.52, r * 0.52, 0, 20), tc, { ho: 0.7 }) + bille(x, y, r * 0.2, to));
    return (
      sol(68, 52, 115) + branche(34, 82, 26, 102, 4, tn).join("") + branche(66, 84, 66, 102, 4, tn).join("") + branche(96, 82, 106, 102, 4, tn).join("") + li("M32 88H102", tn.b, 3.4) +
      G("dpt-d2cli", 88, 60, li("M90 66V30", tn.b, 4.6) + li("M89 65V31", tn.h, 1.3, 0.7) + G("dpr-lan", 90, 32, ombre(rrect(74, 14, 34, 18, 7), tc, { ho: 0.6 }) + [83, 99].map((x) => `<circle cx="${x}" cy="23" r="6.4" fill="${tn.b}"/><circle cx="${x}" cy="23" r="5" fill="#223a5e"/><circle cx="${x + 0.6}" cy="23.4" r="3" fill="#0f1c30"/><circle cx="${x - 1.4}" cy="21.4" r="1.5" fill="#fff"/><circle cx="${x + 1.6}" cy="25" r=".8" fill="#9fd4ff"/>`).join("") + path(rrect(80, 11, 22, 4, 1.8), to.b) + li("M104 14L110 4", tn.b, 1.4) + bille(110, 4, 2.2, ton("#ff9a8a", -0.2)))) +
      ombre(rrect(22, 62, 88, 24, 6), tc, { ho: 0.5 }) + path(rrect(22, 76, 88, 5, 0.6), to.b) + ombre(pts("M8 50L64 44L70 60L16 66Z", 14), tb, { ho: 0.45 }) + li("M22 48.6L29 64.4M36 47.2L43 62.8M50 45.6L57 61.4M12 58L67 52", "#bcd4f4", 0.9, 0.75) + li("M8 50L64 44L70 60L16 66Z", tc.b, 1.8) + bille(98, 70, 3, ton("#8fe0d0", -0.22)) + bille(88, 70, 2.2, ton("#ffe08a", -0.24)) + ombre(et(38, 72, 4.6, 2.3), to, { ho: 0.6 }) +
      li("M107 74L117 82L117 92H128", tn.b, 3) + bille(117, 82, 2.6, tl) + li("M121 92.4H135M121 92.4V88M135 92.4V88", tn.h, 2) + ombre(pts("M122.4 80H133.6L132 91.6H124Z", 14), ton("#cf7f62", -0.04), { ho: 0.6 }) + G("dpr-sw2", 128, 78, li("M128 80Q127 72 129 63", ton("#5f9a80").b, 1.8) + path(pts("M128 73Q121 70 121 65Q128 66 128.4 72Z", 14), ton("#7cb58c", -0.06).b) + ombre(et(129.4, 60, 6, 3.2, 0.2), JAUNE(), { ho: 0.8 }) + bille(129.4, 60, 1.9, ton("#e8995c", -0.1))) +
      [[26, 103], [66, 103], [106, 103]].map(([x, y]) => roue(x, y, 11.4)).join("") + caillou(8, 113, 5, 0) + pousse(130, 115, 8, "#b7a2ee") + etincs([[91, 6, 4, 0.2], [72, 20, 3, 0.4], [128, 48, 3.6, 0.55]])
    );
  };

  /* ===== palier 54 ===== */
  F.planetaire = { vb: "0 0 150 134", w: 30, ar: 1.12 };
  N.planetaire = () => {
    const tl = LAITON(), tw = ton("#6b4a68"), cx = 75, cy = 58;
    const pla = { a: (x, y) => ombre(ell(x, y, 5.4, 5.4, 0, 26), ton("#e0876c", -0.14), { ho: 0.6 }), b: (x, y) => { const P = ell(x, y, 8.4, 8.4, 0, 34), t = ton("#6fb7c9", -0.12); return ombre(P, t, { ho: 0.5 }) + path(inter(P, pts(`M${x - 9} ${y - 2}Q${x} ${y - 6} ${x + 9} ${y - 1}V${y + 2.4}Q${x} ${y - 1} ${x - 9} ${y + 2}Z`, 20)), ton("#8fd6a8", -0.16).b, 0.9); }, c: (x, y) => { const P = ell(x, y, 10, 10, 0, 38), t = ton("#e6bd86", -0.14); return li(`M${x - 17} ${y + 4}Q${x} ${y - 7} ${x + 17} ${y - 4}`, ton("#c9a0e0", -0.1).m, 2.6) + ombre(P, t, { ho: 0.55 }) + [-4, 1.4, 6].map((d) => path(inter(P, pts(`M${x - 11} ${y + d}Q${x} ${y + d + 2.4} ${x + 11} ${y + d - 1}V${y + d + 1.4}Q${x} ${y + d + 4.8} ${x - 11} ${y + d + 2.4}Z`, 20)), t.d, 0.35)).join("") + li(`M${x - 17} ${y + 4}Q${x - 14} ${y + 9} ${x} ${y + 5}Q${x + 16} ${y} ${x + 17} ${y - 4}`, ton("#d9b6ec", -0.14).b, 2.8); }, d: (x, y) => ombre(ell(x, y, 6.6, 6.6, 0, 28), ton("#8a86d8", -0.14), { ho: 0.6 }) + path(ell(x - 1.4, y + 2, 2.2, 1.2), "#fff", 0.3) };
    const bras = (x, y, yb) => li(`M75 ${yb}Q${f1((x + 75) / 2)} ${yb + 9} ${x} ${yb - 2}V${y}`, tl.m, 2.6) + li(`M75 ${yb - 0.7}Q${f1((x + 75) / 2)} ${yb + 8} ${x - 0.6} ${yb - 3}V${y}`, tl.h, 0.8, 0.8);
    return (
      sol(75, 40, 129) + ombre(pts("M42 129Q42 120 52 118H98Q108 120 108 129Z", 34), tw, { ho: 0.5 }) + ombre(rrect(50, 112, 50, 7, 3), tl, { ho: 0.6 }) + ombre(pts("M70 113Q72 96 67 90H83Q78 96 80 113Z", 34), tl, { ho: 0.6 }) + ombre(ell(75, 90, 14, 4), tl, { ho: 0.5 }) + ombre(rrect(73, 64, 4, 28, 1), tl, { ho: 0.6 }) +
      `<ellipse cx="75" cy="76" rx="64" ry="13" fill="none" stroke="${tl.b}" stroke-width=".9" stroke-opacity=".5"/><ellipse cx="75" cy="80" rx="42" ry="8.6" fill="none" stroke="${tl.b}" stroke-width=".9" stroke-opacity=".5"/>` +
      G("dpt-d2mon", 75, 80, bras(14, 58, 82) + G("dpr-d2mon", 14, 50, pla.c(18, 46), "animation-delay:-1s") + bras(116, 78, 86) + pla.a(116, 72) + nuit(halo(cx, cy, 44, 44, "#ffd98a", 0.045)) + `<g class="dpr-lum">${lueur(cx, cy, 24, "#ffe39a", 0.14)}</g>` + G("dpr-d2tou", cx, cy, [...Array(12)].map((_, i) => { const a = (i / 12) * TAU, r = i % 2 ? 21 : 25; return path([[cx + Math.cos(a - 0.17) * 15, cy + Math.sin(a - 0.17) * 15], [cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a + 0.17) * 15, cy + Math.sin(a + 0.17) * 15]], tl.b); }).join("")) + ombre(ell(cx, cy, 15.4, 15.4, 0, 44), ton("#ffc766", -0.2), { ho: 0.75 }) + bras(136, 38, 78) + pla.b(136, 32) + bras(46, 92, 88) + pla.d(46, 88)) +
      ombre(et(75, 124, 4, 2), tl, { ho: 0.7 }) + caillou(30, 128, 5, 0) + pousse(118, 130, 9) + etincs([[75, 26, 5, 0.1], [18, 28, 3.6, 0.35], [136, 16, 3.6, 0.5]])
    );
  };
  /* ===== palier 55 ===== */
  F.banc = { vb: "0 0 160 112", w: 33, ar: 1.43 };
  N.banc = () => {
    const tw = ton("#a87a5a", -0.06), tw2 = ton("#8a6048", -0.02), tf = ton("#4d4a78"), tp = ton("#e0877c", -0.14), tq = ton("#f2e2c4", -0.14), tl = LAITON(), id = "etoBan";
    const pied = (x) => ombre(pts(`M${x - 4} 106Q${x - 3} 92 ${x - 2} 82V34Q${x - 3} 26 ${x + 3} 26Q${x + 7} 27 ${x + 5} 34V82Q${x + 6} 94 ${x + 9} 106H${x + 3}Q${x + 1} 94 ${x + 1} 88Q${x} 96 ${x + 1} 106Z`, 60), tf, { ho: 0.5 });
    const PL = pts("M88 30H124V60Q126 66 126 74L128 90Q118 94 108 91Q98 94 88 90L90 72Z", 50);
    let car = ""; for (let i = 0; i < 6; i++) car += li(`M${91 + i * 7} 28Q${90 + i * 7} 60 ${89.6 + i * 7.6} 94`, tq.b, 2, 0.75) + li(`M86 ${36 + i * 10}Q106 ${39 + i * 10} 130 ${36 + i * 10}`, tq.b, 2, 0.75);
    return (
      sol(80, 62, 107) + pied(22) + pied(134) +
      ombre(rrect(14, 32, 132, 12, 3), tw, { ho: 0.45 }) + ombre(rrect(14, 48, 132, 12, 3), tw, { ho: 0.45 }) + [[36, 38], [58, 54], [74, 38]].map(([x, y], i) => path(et(x, y, 4.4, 2.2, i * 0.3), tw2.d, 0.85) + path(et(x - 0.5, y - 0.6, 3.6, 1.8, i * 0.3), "#ffe9b4", 0.9)).join("") + li("M18 35H142M18 51H142", tw.h, 1, 0.5) +
      ombre(pts("M10 72H150L154 79H6Z", 14), tw, { ho: 0.5 }) + ombre(rrect(6, 78, 148, 6, 1.6), tw2, { ho: 0.5 }) + li("M12 75.4H148", tw.d, 1, 0.45) +
      ombre(PL, tp, { ho: 0.4 }) + clip(id, PL, car + path(pts("M108 30H130V96H112Z", 12), NUIT, 0.14)) + li("M89 91L88 95M95 92.6L94 97M102 92.4L102 97M109 91.6V96M116 92.6L117 97M123 92L124 96M127.4 90.4L129 94.6", tq.b, 1.6) +
      G("dpt-d2car", 40, 72, ombre(pts("M26 72L30 66L56 65L62 71.6L58 73H28Z", 20), ton("#46508c", -0.06), { ho: 0.35 }) + li("M34 70L40 67.4L46 70L54 67.6", "#ffe9b0", 0.8, 0.9) + [[34, 70], [40, 67.4], [46, 70], [54, 67.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#fff6d6"/>`).join("")) +
      ombre(rrect(70, 54, 9, 18, 2.6), ton("#7fb0a8", -0.1), { ho: 0.6 }) + ombre(rrect(71, 48.6, 7, 6.4, 2), tq, { ho: 0.6 }) + li("M70.6 61H78.6", tq.b, 1.6) + ombre(pts("M81 65H89V71Q88 73 85 73Q82 73 81 71Z", 18), tq, { ho: 0.6 }) + li("M89 66.6Q92.6 67 91 69.6Q90 71 88.6 70.6", tq.m, 1.2) + G("dpr-b", 85, 62, "") + li("M84 62Q82.6 59.6 84.4 57.4Q86 55.6 84.8 53", "#f6fbff", 1.1, 0.5) +
      nuit(halo(80, 40, 70, 40, "#ffe39a", 0.014)) + caillou(12, 107, 6, 0) + pousse(150, 109, 9) + pousse(74, 108, 6, "#8fd0e6") + etincs([[36, 26, 4, 0.1], [74, 26, 4, 0.25], [58, 46, 3.4, 0.4], [46, 58, 3.4, 0.55]])
    );
  };

  F.serre = { vb: "0 0 156 130", w: 34, ar: 1.2 };
  N.serre = () => {
    const tb = ton("#dfe3ee", -0.08), tn = ton("#8a93b8", -0.04), cx = 78, cy = 100, R = 60, DM = pts("M18 100Q18 38 78 38Q138 38 138 100Z", 60), id = "etoSer", V = ton("#5a9a78", -0.08), V2 = ton("#86bf86", -0.1), V3 = ton("#4a8a8a", -0.06);
    const an = [[18, 100], [32, 66], [58, 44], [98, 44], [124, 66], [138, 100]], mi = [[50, 72], [78, 62], [106, 72]], ba = [[44, 100], [78, 100], [112, 100]];
    const L = [[an[1], mi[0]], [an[2], mi[0]], [an[2], mi[1]], [an[3], mi[1]], [an[3], mi[2]], [an[4], mi[2]], [mi[0], mi[1]], [mi[1], mi[2]], [mi[0], ba[0]], [mi[0], [18, 100]], [mi[2], ba[2]], [mi[2], [138, 100]], [mi[0], [60, 100]], [mi[1], [60, 100]], [mi[1], [96, 100]], [mi[2], [96, 100]]];
    const fe = (d, t) => ombre(pts(d, 30), t, { ho: 0.5 });
    const tomate = (x, y, r) => bille(x, y, r, ton("#e8785c", -0.2));
    return (
      sol(78, 64, 125) + nuit(halo(78, 84, 78, 60, "#ffe9b0", 0.03)) + path(DM, "#cfe6f2", 0.34) +
      clip(id, DM, `<g class="dpr-lum">${halo(78, 92, 58, 46, "#fff2c8", 0.045)}</g>` + G("dpr-sw2", 36, 104, li("M36 104Q34 86 38 74", V.m, 2.2) + fe("M36 90Q24 88 22 78Q34 78 37 88Z", V2) + fe("M37 82Q48 80 50 70Q39 70 37 80Z", V) + fe("M38 76Q32 68 38 60Q44 68 38 76Z", V2)) + G("dpr-sw2", 120, 104, li("M120 104Q122 88 116 76", V.m, 2.2) + fe("M120 92Q132 90 134 80Q122 80 119 90Z", V) + fe("M118 84Q106 82 104 72Q116 72 118 82Z", V2) + tomate(127, 95, 3.4) + tomate(112, 90, 3)) + fe("M94 104Q88 78 96 62Q104 80 100 104Z", V3) + fe("M98 104Q108 84 104 74Q92 88 94 104Z", V) + li("M60 104Q60 84 58 76", V.m, 2) + ombre(et(58, 70, 8.4, 4.8, 0.2, 6), ton("#f2a8c4", -0.2), { ho: 0.7 }) + bille(58, 70, 2.5, JAUNE()) + fe("M58 104Q46 98 48 90Q58 92 60 102Z", V2)) +
      path(pts("M27 90Q30 58 60 47Q42 62 38 90Z", 24), "#fff", 0.3) + L.map(([a, b]) => li(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, tb.b, 1.8, 0.95)).join("") + li("M18 100Q18 38 78 38Q138 38 138 100", tb.b, 3.4) + li("M19 96Q21 39 78 37.4", tb.h, 1.2, 0.8) + [...an.slice(1, 5), ...mi].map(([x, y]) => bille(x, y, 2.4, tn)).join("") +
      ombre(rrect(12, 98, 132, 11, 3), tb, { ho: 0.5 }) + ombre(pts("M8 108H148L152 124H4Z", 14), ton("#9d8fc4", -0.06), { ho: 0.45 }) + li("M30 109V123M54 109V123M102 109V123M126 109V123", ton("#9d8fc4").d, 1, 0.4) +
      ombre(pts("M62 124V84Q62 72 78 72Q94 72 94 84V124Z", 40), tb, { ho: 0.45 }) + path(pts("M66 122V85Q66 76 78 76Q90 76 90 85V122Z", 36), "#5d7fa8", 0.9) + path(pts("M66 122V85Q66 76 78 76Q72 84 72 122Z", 26), "#cfe9f6", 0.4) + li("M78 76V122", tb.b, 1.8) + bille(82, 101, 1.9, LAITON()) + ombre(rrect(56, 121, 44, 5, 1.8), tn, { ho: 0.6 }) + li("M78 38V28", tn.b, 2) + ombre(et(78, 25, 5.6, 2.9), LAITON(), { ho: 0.8 }) + caillou(16, 125, 6, 0) + pousse(148, 127, 9) + pousse(34, 127, 7, "#8fd0e6") + etincs([[58, 54, 4, 0.15], [100, 54, 4, 0.3], [78, 14, 4, 0.5]])
    );
  };

  /* ===== palier 56 ===== */
  F.etoiletombee = { vb: "0 0 130 112", w: 27, ar: 1.16 };
  N.etoiletombee = () => {
    const tj = JAUNE(), E = et(65, 61, 47, 27, 0.1), tr = LUNE(1), oy = [[52, 58], [74, 62]];
    return (
      sol(65, 48, 104) + `<g class="dpr-lum">${halo(64, 56, 62, 56, "#ffe9a8", 0.03)}</g>` + ombre(blob(108, 97, 13, 9, 1, 0.8, 26), LUNE(0), { ho: 0.5 }) + ombre(blob(20, 99, 11, 7, 2, 0.8, 24), LUNE(1), { ho: 0.5 }) +
      enfouir("etoTom", 0, 130, 99, G("dpr-d2mon", 64, 100, ombre(E, tj, { ho: 0.6 }) + li("M44 58Q51 63.4 58 60M70 61.4Q77 66 84 62.4", "#6b5238", 2.4) + li("M60 72.4Q64 76 69 73.4", "#6b5238", 2) + path(ell(45, 69, 5.4, 3.2, 0.1), "#f29a8c", 0.55) + path(ell(82, 73, 5.4, 3.2, 0.1), "#f29a8c", 0.55) + [[66, 28, 2], [36, 52, 1.4], [98, 54, 1.6], [84, 88, 1.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8dc" fill-opacity=".75"/>`).join("")), 1) + bourrelet(65, 100, 46, 3) +
      G("dpr-lan", 98, 26, li("M96 32h5l-5 6h5M105 20h6l-6 7.4h6", "#fff4d2", 1.8, 0.9), "animation-duration:5s") + ombre(blob(36, 104, 7, 4.4, 3, 0.8, 20), LUNE(2), { ho: 0.5 }) + ombre(blob(88, 106, 5, 3.4, 4, 0.8, 18), tr, { ho: 0.5 }) + pousse(122, 107, 9) + pousse(6, 107, 8, "#8fd0e6") + poussiere(65, 102, 60) + etincs([[76, 6, 6, 0.1], [16, 40, 4.6, 0.25], [116, 62, 4.6, 0.4], [40, 20, 3.6, 0.55]])
    );
  };

  F.puits = { vb: "0 0 118 140", w: 23, ar: 0.84 };
  N.puits = () => {
    const tp = ton("#a9a3c6", -0.04), tp2 = ton("#8b84b0"), tw = ton("#8a6048", -0.02), tt = ton("#5a62a8", -0.06), tl = LAITON();
    const M = pts("M20 88Q22 97 59 97.4Q96 97 98 88L95 128Q92 136 59 136Q26 136 23 128Z", 60); let bri = "";
    [[96.4, 0], [106, 1], [115.6, 0], [125.2, 1]].forEach(([y, k], r) => { for (let i = 0; i < 6; i++) { const u0 = (i + (k ? 0.5 : 0)) / 5.6, u1 = u0 + 1 / 5.6; if (u1 > 1.02) break; const X = (u) => 59 - Math.cos(u * Math.PI) * (37.6 - r * 0.7), cy = (x) => y + 6 * Math.sqrt(Math.max(0, 1 - ((x - 59) / 39) ** 2)) - 3, a = X(u0), b = X(u1); bri += path([[a + 0.8, cy(a)], [(a + b) / 2, cy((a + b) / 2)], [b - 0.8, cy(b)], [b - 0.8, cy(b) + 8], [(a + b) / 2, cy((a + b) / 2) + 8], [a + 0.8, cy(a) + 8]], (i + r) % 3 ? tp.h : tp2.h, (i * 7 + r * 3) % 4 ? 0.26 : 0.55); } });
    return (
      sol(59, 44, 135) + ombre(ell(59, 87, 41.4, 9.6), tp, { ho: 0.6 }) + path(ell(59, 88, 36.6, 7.6), "#1c2a58") + `<g class="dpr-lum">${path(ell(59, 90, 32, 5), "#8fc4ff", 0.6)}${path(ell(56, 89.6, 20, 2.8), "#eaf6ff", 0.75)}</g>` + nuit(halo(59, 78, 40, 30, "#bfe2ff", 0.05)) +
      ombre(rrect(22, 38, 6, 52, 1.6), tw, { ho: 0.5 }) + ombre(rrect(90, 38, 6, 52, 1.6), tw, { ho: 0.5 }) + G("dpr-d2tou2", 59, 52, ombre(rrect(18, 48.6, 86, 6.6, 3), tw, { ho: 0.6 }) + [48, 51.4, 54.8, 58.2, 61.6, 65].map((x) => li(`M${x} 48.2Q${x + 2} 52 ${x + 0.6} 55.6`, "#e6d6b4", 1.9)).join("") + li("M104 52H110V62", tl.b, 2.6) + bille(110, 64, 3, tl)) +
      `<g transform="translate(0 -4)">` + G("dpt-d2mon", 57, 56, li("M57 55V66", "#e6d6b4", 1.6) + li("M48 74Q48 65 57 65Q66 65 66 74", tl.b, 1.8) + `<g class="dpr-lum">${halo(57, 72, 18, 16, "#ffe9a8", 0.05)}</g>` + ombre(et(57, 71, 8.4, 4.6, 0.2), JAUNE(), { ho: 0.8 }) + ombre(pts("M47 74H67L64.6 86Q57 89 49.4 86Z", 24), ton("#9c6c48", -0.04), { ho: 0.5 }) + li("M47.6 77.4H66.4", tl.b, 1.7)) + "</g>" +
      ombre(M, tp, { ho: 0.25 }) + bri + voile(M, 0.12) + ombre(pts("M17.6 87Q18 101 59 101.4Q100 101 100.4 87Q96 94.6 59 95Q22 94.6 17.6 87Z", 50), tp, { ho: 0.8 }) +
      ombre(pts("M59 8L108 40Q104 45 98 43L59 20L20 43Q14 45 10 40Z", 40), ton("#434a88"), { ho: 0.5 }) + ombre(pts("M59 6L104 36L98 42L59 19L20 42L14 36Z", 30), tt, { ho: 0.6 }) + li("M59 7L16 36M59 7L102 36", tt.h, 1.4, 0.7) + li("M35 25L42 31M47 16L53 23M83 25L76 31M71 16L65 23", tt.d, 1.2, 0.6) + ombre(et(59, 7, 6.4, 3.3), tl, { ho: 0.8 }) +
      ombre(blob(16, 134, 8, 5, 1, 0.8, 22), LUNE(0), { ho: 0.5 }) + ombre(pts("M92 128Q88 118 96 112Q104 118 100 130Z", 22), ton("#6f9aa6", -0.02), { ho: 0.5 }) + pousse(106, 136, 10) + pousse(26, 137, 7, "#8fd0e6") + etincs([[46, 82, 4, 0.1], [72, 84, 4.4, 0.25], [59, 70, 5, 0.4]])
    );
  };

  /* ===== palier 57 ===== */
  F.satellite = { vb: "0 0 176 118", w: 38, ar: 1.49 };
  N.satellite = () => {
    const to = ton("#e2b05c", -0.12), tn = ton("#565a84"), tb = ton("#4b69b4", -0.06), tc = ton("#e6e6ee", -0.08), co = ton("#e88a92", -0.16), cv = ton("#b58ae0", -0.16), V = ton("#5a9a86", -0.06);
    const pan = (P, id) => { const [a, b, c, d] = P, I = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; let g = ""; for (let i = 1; i < 4; i++) { const p = I(a, b, i / 4), q = I(d, c, i / 4); g += li(`M${p.map(f1).join(" ")}L${q.map(f1).join(" ")}`, "#bcd4f4", 1, 0.8); } const p = I(a, d, 0.5), q = I(b, c, 0.5); g += li(`M${p.map(f1).join(" ")}L${q.map(f1).join(" ")}`, "#bcd4f4", 1, 0.8); return ombre(P, tb, { ho: 0.5 }) + g + li("M" + P.map((p) => p.map(f1).join(" ")).join("L") + "Z", tc.b, 2.2); };
    const cor = (x, y, s, t) => [[-0.5, 0.9], [0, 1.15], [0.5, 0.85]].map(([d, k], i) => li(`M${x} ${y}Q${f1(x + d * 6 * s)} ${f1(y - 6 * s)} ${f1(x + d * 11 * s)} ${f1(y - 13 * s * k)}M${f1(x + d * 7 * s)} ${f1(y - 7.6 * s)}L${f1(x + d * 7 * s + (i - 1 || 1) * 3 * s)} ${f1(y - 12 * s)}`, i % 2 ? t.h : t.b, 2.3 * s)).join("");
    const CO = pts("M66 50L104 38L118 82L80 94Z", 14);
    return (
      sol(90, 74, 111) + pan([[4, 74], [52, 58], [62, 88], [14, 104]]) + li("M56 76L76 82", tn.b, 4) +
      enfouir("etoSat", 0, 176, 104, `<g transform="translate(0 15)">` + li("M108 62L126 58", tn.b, 4) + pan([[122, 42], [168, 32], [174, 62], [130, 74]]) + path([[150, 35.8], [168, 32], [171, 47], [160, 43], [157, 51]], "#2c3a6c", 0.55) +
        ombre(CO, to, { ho: 0.55 }) + li("M70 62L108 50M74 75L112 62M78 86L116 73", to.d, 1, 0.45) + li("M78 47L90 90M92 42L105 86", to.d, 1, 0.45) + [[71, 55], [84, 66], [98, 74], [90, 52]].map(([x, y]) => path([[x, y], [x + 7, y + 2.6], [x + 4, y + 7]], to.h, 0.55)).join("") + `<circle cx="96" cy="58" r="8" fill="${tn.b}"/><circle cx="96" cy="58" r="6" fill="#23365e"/><circle cx="94" cy="56" r="2" fill="#cfe9ff"/>` +
        li("M83 44L76 22", tn.b, 3.4) + G("dpt-d2pan2", 76, 24, G("dpr-d2pan2", 76, 24, ombre(pts("M52 20Q58 2 76 -1Q94 -2 100 10Q82 32 60 30Q53 27 52 20Z", 50), tc, { ho: 0.6 }) + path(pts("M55 19Q62 5 77 2.4Q91 1 97 10Q80 25 63 25.6Q56 24 55 19Z", 44), tc.m, 0.6) + li("M77 14L70 -2", tn.b, 1.6) + bille(69.4, -4, 3, ton("#ff9a8a", -0.2)))) + "</g>") + bourrelet(98, 106, 40, 5) +
      G("dpr-sw", 112, 104, ombre(pts("M108 108Q98 92 104 78Q113 90 113 107Z", 26), V, { ho: 0.5 }) + ombre(pts("M112 108Q120 94 130 90Q129 102 116 109Z", 26), ton("#7fbd9a", -0.08), { ho: 0.5 })) + cor(34, 71, 1.05, co) + cor(148, 54, 0.9, cv) + ombre(et(47, 64, 5.4, 2.9, 0.3), ton("#ffe39a", -0.24), { ho: 0.8 }) + bille(47, 64, 1.5, co) + ombre(et(94, 56, 5.6, 3, 0.1), ton("#ffd2e4", -0.24), { ho: 0.8 }) + bille(94, 56, 1.6, JAUNE()) + ombre(blob(30, 107, 12, 6, 1, 0.8, 26), LUNE(0), { ho: 0.5 }) + caillou(150, 108, 7, 1) + pousse(12, 111, 9) + pousse(166, 111, 9, "#8fd0e6") + `<g class="dpr-lum">${lueur(69.4, 11, 7, "#ff9a8a", 0.2)}</g>` + etincs([[69, -8, 5, 0.1], [47, 52, 4, 0.3], [90, 28, 4, 0.5]])
    );
  };

  F.balancoire = { vb: "0 0 140 150", w: 30, ar: 0.93 };
  N.balancoire = () => {
    const tm = { ...ton("#f4e3b8", -0.18), m: "#cbbda8", d: "#a59c98" }, tw = ton("#9c6c58", -0.02), tl = LAITON(), tp = ton("#c79be0", -0.18);
    /* croissant : deux arcs qui se rejoignent en pointes arrondies */
    const C = pts("M104 12Q110 9 108 16Q82 26 74 56Q68 92 96 114Q112 126 128 122Q136 121 130 128Q104 150 68 142Q18 128 16 80Q18 26 70 10Q88 6 104 12Z", 120);
    return (
      sol(74, 50, 145) + `<g class="dpr-lum">${halo(52, 82, 58, 70, "#fff0c4", 0.022)}</g>` + ombre(C, tm, { ho: 0.45 }) + [[36, 66, 7, 6], [50, 100, 9, 7], [60, 40, 5, 4.4], [32, 92, 4, 3.4], [72, 124, 6, 4.4], [52, 74, 3, 2.6]].map(([x, y, a, b]) => path(ell(x, y, a, b), tm.m, 0.55) + path(ell(x + a * 0.14, y + b * 0.2, a * 0.78, b * 0.74), tm.b, 0.8)).join("") + grain(C, tm, 24, 5, 0.9) +
      G("dpt-d2car", 104, 14, G("dpr-lan", 104, 14, li("M96 16L90 92M108 14L122 90", "#e6d6b4", 1.7) + [[94.6, 34], [93, 54], [91.4, 74], [111.4, 34], [115, 54], [118.6, 74]].map(([x, y], i) => ombre(pts(`M${x - 3.4} ${y}Q${x} ${y - 5} ${x + 3.4} ${y}Q${x} ${y + 4} ${x - 3.4} ${y}Z`, 12), ton("#6fa08c", -0.04), { ho: 0.6 }) + (i % 2 ? bille(x + 2, y - 2, 1.5, ton("#ffd2e4", -0.24)) : "")).join("") + ombre(pts("M92 86Q106 79 120 84Q124 90 119 92H94Q89 91 92 86Z", 30), tp, { ho: 0.7 }) + ombre(rrect(84, 91, 44, 6, 2.4), tw, { ho: 0.6 }) + li("M90 91V97M122 90V97", tl.b, 2)), "animation-duration:5s") +
      li("M95 15.6Q102 9 110 14", tl.b, 2.6) + bille(96, 16, 2.4, tl) + bille(108, 14.4, 2.4, tl) + ombre(blob(24, 143, 10, 6, 1, 0.8, 24), LUNE(0), { ho: 0.5 }) + caillou(128, 144, 6) + pousse(8, 145, 9) + pousse(116, 146, 9, "#8fd0e6") + nuit(halo(106, 80, 30, 26, "#fff0c4", 0.03)) + etincs([[70, 0, 5, 0.1], [14, 50, 4, 0.3], [132, 70, 4, 0.5]])
    );
  };
  /* ===== palier 58 ===== */
  F.cadran = { vb: "0 0 132 122", w: 26, ar: 1.08 };
  N.cadran = () => {
    const tp = ton("#b3abce", -0.04), tp2 = ton("#8f87b6"), tl = LAITON(), DK = ell(66, 44, 52, 22, -0.1, 60), DH = ell(66, 38, 52, 22, -0.1, 60), DI = ell(66, 38, 43, 17.4, -0.1, 50);
    const ph = [-0.98, -0.6, 0, 0.6, 0.98, 1.6, -1.6].map((k, i) => { const a = -Math.PI * 0.98 + (i / 7) * TAU + 0.4, x = 66 + Math.cos(a) * 34 * Math.cos(-0.1) - Math.sin(a) * 13.4 * Math.sin(-0.1), y = 38 + Math.cos(a) * 34 * Math.sin(-0.1) + Math.sin(a) * 13.4, E = ell(x, y, 6.2, 3.7, -0.1, 24); return path(E, "#fff2cc", 0.95) + path(inter(E, ell(x + k * 6.4, y, 6.4, 4.2, -0.1, 24)), "#4c4684", Math.abs(k) > 1.2 ? 0 : 0.85); }).join("");
    return (
      sol(66, 38, 117) + ombre(pts("M36 117Q36 108 46 106H86Q96 108 96 117Z", 30), tp2, { ho: 0.5 }) + ombre(pts("M50 107Q56 92 53 72H79Q76 92 82 107Z", 40), tp, { ho: 0.45 }) + li("M59 74Q61 92 57 105M66 74V105M73 74Q71 92 75 105", tp.d, 1.1, 0.4) + ombre(rrect(47, 66, 38, 7, 3), tp2, { ho: 0.6 }) +
      path(DK, tp2.b) + path(cut(DK, 0.6, 0.8, 0.6 * 66 + 0.8 * 44), tp2.m) + ombre(DH, tp, { ho: 0.4 }) + path(DI, "#565092") + path(inter(DI, ell(90, 52, 44, 20)), NUIT, 0.2) + nuit(halo(66, 36, 56, 34, "#cfe0ff", 0.035)) + ph + [[52, 34], [80, 40], [66, 46], [60, 40], [76, 31]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 0.7 : 1}" fill="#fff6d6"/>`).join("") +
      G("dpt-d2cli", 66, 38, path([[66, 38], [97, 41], [94, 44]], "#2b2660", 0.4) + ombre(pts("M63 40Q50 22 66 6Q72 1 74 4Q62 18 72 38Q68 43 63 40Z", 44), tl, { ho: 0.7 }) + bille(67.4, 40, 3, tl)) +
      ombre(blob(98, 112, 13, 7, 2, 0.8, 28), LUNE(0), { ho: 0.5 }) + G("dpr-sw2", 34, 114, ombre(pts("M36 116Q22 108 22 94Q36 98 38 114Z", 24), ton("#5f9a98", -0.04), { ho: 0.5 }) + ombre(pts("M32 116Q18 116 12 106Q26 104 34 114Z", 24), ton("#7fb8a2", -0.06), { ho: 0.5 })) + pousse(114, 118, 9) + caillou(14, 117, 4, 1) + etincs([[72, -2, 5, 0.1], [32, 34, 3.6, 0.3], [100, 32, 3.6, 0.5]])
    );
  };

  F.planetepot = { vb: "0 0 112 134", w: 20, ar: 0.84 };
  N.planetepot = () => {
    const tt = ton("#cf7f5c", -0.08), V = ton("#4f9a86", -0.06), V2 = ton("#86c49a", -0.1), pl = ton("#e58aa4", -0.18), an = ton("#ffd98a", -0.22), P = ell(56, 36, 20, 20, 0, 50), tl = LAITON();
    const f = (d, t) => ombre(pts(d, 34), t, { ho: 0.5 });
    return (
      sol(52, 34, 129) + G("dpr-sw2", 52, 96, li("M52 98Q48 78 56 56", V.d, 4) + li("M51.4 98Q47.4 78 55.4 56", V2.b, 2.2) + f("M50 88Q34 84 28 68Q46 66 52 82Z", V) + f("M52 80Q66 78 74 64Q58 62 52 74Z", V2) +
        G("dpt-d2pan2", 56, 38, `<g class="dpr-lum">${halo(56, 36, 38, 34, "#ffd9e4", 0.025)}</g>` + li("M22.6 45Q20 40 38 33M89 26Q92 32 74 40", an.m, 4.6) + `<path d="M22.6 45Q18 36 56 29Q94 20 89.4 27" stroke="${an.m}" stroke-width="4.6" fill="none" stroke-linecap="round"/>` + ombre(P, pl, { ho: 0.55 }) + [[-9, 3.4, "#fff"], [-1, 4.4, pl.d], [8, 3, "#fff"]].map(([d, w, c]) => path(inter(P, pts(`M34 ${36 + d}Q56 ${40 + d} 78 ${31 + d}V${31 + d + w}Q56 ${40 + d + w} 34 ${36 + d + w}Z`, 24)), c, 0.28)).join("") + voile(P, 0.1) + `<path d="M22.6 45Q28 54 58 45Q88 36 89.4 27" stroke="${an.b}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M24 45.6Q32 51 58 43.4Q84 36 88 28.6" stroke="${an.h}" stroke-width="1.4" stroke-opacity=".8" fill="none" stroke-linecap="round"/>`) + f("M49 62Q56 52 64 60Q58 66 49 62Z", V)) +
      G("dpr-sw2", 70, 98, li("M66 98Q72 86 80 82", V.b, 2) + ombre(ell(83, 80, 5.6, 5.6, 0, 22), ton("#8fb4e6", -0.18), { ho: 0.7 }) + path(ell(81.6, 81.6, 1.5, 1.1), "#fff", 0.3), "animation-delay:-1.3s") +
      ombre(ell(52, 98, 24, 5), ton("#5b4a5c"), { ho: 0.3 }) + ombre(pts("M29 100H75L69 127Q52 132 35 127Z", 30), tt, { ho: 0.5 }) + ombre(pts("M25 95Q52 104 79 95V104Q52 113 25 104Z", 34), tt, { ho: 0.6 }) + ombre(et(52, 118, 5.4, 2.8), ton("#ffe6b4", -0.2), { ho: 0.6 }) +
      ombre(pts("M86 112H102V126Q94 130 86 126Z", 24), ton("#6fa6b8", -0.1), { ho: 0.6 }) + li("M102 115Q109 116 108 121Q107 125 102 124", ton("#6fa6b8").b, 2) + li("M86 121L78 112", ton("#6fa6b8").b, 2.8) + ombre(pts("M74 113L80 108L82 113L77 116Z", 14), ton("#6fa6b8", -0.1), { ho: 0.6 }) + li("M88 112Q94 104 100 112", ton("#6fa6b8").m, 2) + caillou(14, 128, 5, 0) + pousse(24, 131, 7) + etincs([[56, 6, 5, 0.1], [22, 30, 3.6, 0.3], [94, 44, 3.6, 0.5]])
    );
  };

  /* ===== palier 59 ===== */
  F.observatoire = { vb: "0 0 150 142", w: 33, ar: 1.06 };
  N.observatoire = () => {
    const tc = ton("#ece6da", -0.1), tb = ton("#5a78b8", -0.08), tr = LUNE(1), tl = LAITON(), tn = ton("#565a84"), DO = pts("M34 58Q36 16 75 16Q114 16 116 58Z", 60), id = "etoObs", FE = pts("M66 58Q64 34 74 15.6Q90 17 97 26Q90 40 90 58Z", 40);
    return (
      sol(75, 60, 137) + ombre(pts("M8 137Q14 120 30 116Q36 104 52 104H100Q116 104 122 116Q138 120 143 137Q75 142 8 137Z", 60), tr, { ho: 0.45 }) + [[22, 128, 6], [124, 126, 7], [108, 132, 4]].map(([x, y, r]) => path(ell(x, y, r, r * 0.5), tr.d, 0.6) + path(ell(x + 0.5, y + r * 0.15, r * 0.8, r * 0.32), tr.m)).join("") +
      ombre(pts("M38 60H112V108Q112 114 75 114Q38 114 38 108Z", 40), tc, { ho: 0.4 }) + li("M39 98Q75 104 111 98", tc.d, 1.2, 0.5) + ombre(rrect(33, 54, 84, 8, 3), tl, { ho: 0.6 }) + ombre(DO, tb, { ho: 0.55 }) + clip(id, DO, path(FE, "#1e2a58") + nuit(halo(82, 40, 22, 26, "#ffe6a4", 0.06)) + li("M48 56Q48 30 62 20M106 56Q106 34 98 26", tb.d, 1.1, 0.5)) +
      li("M66 57Q64 34 74 16", tc.b, 2.4) + li("M97 26Q90 40 90 57", tc.b, 2.4) + G("dpt-d2pan2", 78, 50, ombre(seg(76, 52, 98, 14, 5.4, 6.4), tn, { ho: 0.6 }) + ombre(seg(97.4, 15, 101, 8.8, 7.8, 8.2), tl, { ho: 0.7 }) + path(ell(101, 8.8, 8, 2.6, 0.52), "#27325c") + path(ell(100, 8, 4.4, 1.4, 0.52), "#a9d2f6", 0.8)) + path(pts("M62 58Q75 52 94 58Z", 16), tb.m) + li("M34 58H116", tl.h, 1.4, 0.6) +
      [[50, 80], [100, 80]].map(([x, y]) => ombre(pts(`M${x - 7} ${y + 10}V${y - 3}Q${x - 7} ${y - 10} ${x} ${y - 10}Q${x + 7} ${y - 10} ${x + 7} ${y - 3}V${y + 10}Z`, 26), tl, { ho: 0.5 }) + path(pts(`M${x - 5} ${y + 8}V${y - 3}Q${x - 5} ${y - 8} ${x} ${y - 8}Q${x + 5} ${y - 8} ${x + 5} ${y - 3}V${y + 8}Z`, 24), "#ffe7ae") + li(`M${x} ${y - 8}V${y + 8}M${x - 5} ${y - 0.6}H${x + 5}`, tl.d, 1) + nuit(halo(x, y, 16, 16, "#ffe39a", 0.05))).join("") +
      ombre(pts("M66 113V88Q66 78 75 78Q84 78 84 88V113Z", 30), ton("#8a5f4a"), { ho: 0.5 }) + li("M75 79V112", ton("#8a5f4a").d, 1) + bille(79, 97, 1.7, tl) + ombre(et(75, 70, 4.4, 2.3), tl, { ho: 0.8 }) + [[60, 112, 30, 5], [56, 117, 38, 5], [52, 122, 46, 5.4]].map(([x, y, w, h]) => ombre(rrect(x, y, w, h, 1.4), LUNE(2), { ho: 0.6 })).join("") +
      caillou(16, 137, 7, 0) + caillou(136, 138, 5, 2) + pousse(32, 138, 9) + pousse(118, 139, 9, "#8fd0e6") + etincs([[108, 0, 6, 0.1], [122, 14, 4, 0.3], [90, -4, 4, 0.45]])
    );
  };

  F.cerfvolant = { vb: "0 0 142 164", w: 29, ar: 0.87 };
  N.cerfvolant = () => {
    const tj = JAUNE(), tr = ton("#e87f86", -0.18), tv = ton("#a98be6", -0.18), tb = ton("#7fb4e6", -0.18), tw = BOIS(), E = et(92, 40, 34, 18.6, 0.3);
    const rub = (d1, d2, t) => ombre(pts(d1 + d2, 60), t, { ho: 0.4 });
    const noeud = (x, y, a, t) => `<g transform="rotate(${a} ${x} ${y})">${ombre(pts(`M${x} ${y}L${x - 7} ${y - 5}Q${x - 5} ${y} ${x - 7} ${y + 5}Z`, 12), t, { ho: 0.6 })}${ombre(pts(`M${x} ${y}L${x + 7} ${y - 5}Q${x + 5} ${y} ${x + 7} ${y + 5}Z`, 12), t, { ho: 0.6 })}${bille(x, y, 1.6, t)}</g>`;
    return (
      sol(34, 26, 159) + li("M36 142Q58 118 88 50", "#f1ead6", 1.2, 0.95) +
      G("dpt-d2mon", 90, 44, G("dpr-lan", 90, 44, `<g class="dpr-lum">${halo(92, 40, 48, 46, "#fff0c0", 0.02)}</g>` +
        rub("M100 56Q122 80 112 104Q100 122 118 142", "Q128 148 126 156Q108 146 106 132Q98 120 104 102Q108 84 88 58Z", tr) + rub("M88 52Q108 88 96 110Q86 128 100 148", "Q104 154 100 160Q84 146 86 130Q86 116 90 104Q95 86 76 56Z", tv) + noeud(110, 96, 30, tj) + noeud(92, 122, -20, tb) + noeud(108, 130, 60, tb) +
        ombre(E, tj, { ho: 0.55 }) + clip("etoCv", E, li("M100.4 8.6L83 71M66 62L122 24.6M58.6 30L118 62", tj.d, 1.4, 0.6)) + ombre(ell(92, 42, 8, 8, 0, 26), tr, { ho: 0.7 }) + ombre(et(92, 42, 5, 2.6, 0.3), ton("#fff2d2", -0.2), { ho: 0.6 })), "animation-duration:4.6s") +
      ombre(blob(40, 154, 18, 9, 1, 0.8, 34), LUNE(0), { ho: 0.5 }) + ombre(blob(18, 157, 9, 5, 2, 0.8, 24), LUNE(1), { ho: 0.5 }) + ombre(rrect(33, 128, 5.4, 24, 1.8), tw, { ho: 0.6 }) + ombre(rrect(26, 138, 20, 9, 3), tr, { ho: 0.6 }) + [29.4, 33, 36.6, 40.2, 43].map((x) => li(`M${x} 138.6Q${x + 1.4} 142.6 ${x} 146.6`, "#f1ead6", 1.5)).join("") + bille(35.6, 127, 3.2, LAITON()) + pousse(60, 159, 9) + pousse(6, 160, 7, "#8fd0e6") + etincs([[92, -2, 5, 0.1], [132, 40, 4, 0.25], [60, 74, 4, 0.4], [126, 118, 3.6, 0.55]])
    );
  };

  /* ===== palier 59 (arbre à étoiles) et palier 60 ===== */
  F.arbretoiles = { vb: "0 0 164 158", w: 36, ar: 1.04 };
  N.arbretoiles = () => {
    const tt = ton("#6b5a8c", -0.02), f0 = ton("#4c5fae", -0.06), f1b = ton("#6a74c8", -0.1), f2 = ton("#8a86dc", -0.14), tj = JAUNE();
    const houpe = (x, y, rx, ry, t, k) => { const P = []; for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, q = 1 + 0.085 * Math.abs(Math.sin(a * 4.5 + k)); P.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); } return ombre(P, t, { ho: 0.5 }) + [[-0.4, -0.1], [0.1, 0.3], [0.4, -0.3], [-0.1, -0.5]].map(([a, b], i) => li(`M${f1(x + a * rx - 4)} ${f1(y + b * ry)}q4 -4.4 8 0`, i % 2 ? t.h : t.d, 1.3, 0.45)).join(""); };
    const fruit = (x, y0, y, s, d) => G("dpt-d2car", x, y0, G("dpr-lan", x, y0, li(`M${x} ${y0}V${y - s}`, "#d9cfee", 0.9, 0.8) + `<g class="dpr-lum" style="animation-delay:-${d}s">${halo(x, y, s * 2.4, s * 2.4, "#ffe9a8", 0.035)}</g>` + ombre(et(x, y, s, s * 0.53, 0.1 * (d % 3)), tj, { ho: 0.85 }), `animation-delay:-${d}s`));
    return (
      sol(82, 58, 152) + nuit(halo(82, 72, 78, 64, "#ffe9a8", 0.018)) + houpe(82, 38, 40, 28, f0, 0.4) + houpe(36, 60, 30, 21, f0, 1.4) + houpe(130, 62, 29, 20, f0, 2.2) +
      ombre(pts("M56 152Q66 140 68 122Q70 104 58 90Q46 80 38 72L43 67Q56 76 66 80Q72 70 74 50H82Q84 70 86 82Q102 82 120 66L125 72Q108 88 98 98Q90 108 92 124Q94 142 108 152Q98 154 92 149Q82 156 74 149Q66 156 56 152Z", 110), tt, { ho: 0.4 }) + li("M74 148Q80 128 77 108M86 146Q82 126 86 104M66 88Q74 94 77 102", tt.d, 1.4, 0.45) + ombre(ell(80, 116, 4.4, 6.4, 0.1), ton("#4a3c68"), { ho: 0 }) + path(ell(80.4, 117, 2.6, 4.4, 0.1), "#ffe7ae", 0.9) +
      houpe(41, 70, 14, 10, f1b, 2.1) + houpe(121, 68, 15, 10.4, f1b, 0.3) + houpe(58, 34, 25, 18, f1b, 0.9) + houpe(106, 36, 27, 19, f1b, 1.7) + houpe(82, 20, 24, 16, f2, 2.6) + houpe(24, 54, 17, 12, f2, 0.2) + houpe(142, 56, 17, 12, f2, 1.1) + houpe(84, 50, 20, 12, f2, 0.7) +
      fruit(20, 64, 88, 7.4, 0.4) + fruit(40, 76, 106, 8.4, 1.5) + fruit(56, 52, 72, 6.4, 2.6) + fruit(108, 54, 78, 7.4, 0.9) + fruit(128, 78, 108, 8.6, 2) + fruit(146, 66, 88, 6.6, 3.1) + [[70, 28], [98, 22], [44, 46], [118, 46], [82, 46], [30, 58], [138, 54]].map(([x, y], i) => `<g class="dpr-lum" style="animation-delay:-${f1(i * 0.4)}s">${etinc(x, y, i % 2 ? 2.6 : 3.4, "#fff2c4")}</g>`).join("") +
      ombre(blob(48, 152, 13, 6, 1, 0.8, 28), LUNE(0), { ho: 0.5 }) + ombre(et(120, 149, 7.4, 4, 0.5), tj, { ho: 0.8 }) + ombre(et(34, 151, 5.4, 2.9, -0.3), tj, { ho: 0.8 }) + pousse(136, 154, 10) + pousse(16, 154, 9, "#8fd0e6") + etincs([[82, -2, 6, 0.1], [20, 88, 4, 0.25], [128, 108, 4, 0.4], [146, 88, 4, 0.55]])
    );
  };

  /* Barque des étoiles : bagages prêts, amarrée à un jeune palétuvier ; elle annonce la mangrove (palier 60) */
  const courbe = (P, n = 8) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n; o.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } o.push(P[P.length - 1]); return o; };
  const LL = (A) => A.map((q) => f1(q[0]) + " " + f1(q[1])).join("L");
  /* racine : [x, y, demi-largeur]…, lumière en haut à gauche qui suit la courbe */
  const racine = (P, t) => {
    const Q = courbe(P, 7), M = Q.length - 1, V = Q.map((_, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(M, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    const E = (i, k) => [Q[i][0] + V[i][0] * Q[i][2] * k, Q[i][1] + V[i][1] * Q[i][2] * k], S = V.map(([x, y]) => -x * 0.62 - y * 0.78), I = Q.map((_, i) => i);
    const bd = (a, b) => "M" + LL(I.map((i) => E(i, a(i)))) + "L" + LL(I.map((i) => E(i, b(i))).reverse()) + "Z";
    return `<path d="${bd(() => 1, () => -1)}" fill="${t.m}"/><path d="${bd((i) => Math.min(1, S[i] * 0.3 + 0.7), (i) => Math.max(-1, S[i] * 0.3 - 0.7))}" fill="${t.b}"/><path d="${bd((i) => S[i] * 0.55 + 0.17 * Math.sin((Math.PI * i) / M), (i) => S[i] * 0.55 - 0.17 * Math.sin((Math.PI * i) / M))}" fill="${t.h}" fill-opacity=".55"/>`;
  };
  /* feuille vernie de palétuvier */
  const feuille = (x, y, l, w, a, t) => { const c = Math.cos(a), n = Math.sin(a), k = c >= 0 ? 1 : -1, q = (u, v) => f1(x + u * c - v * n) + " " + f1(y + u * n + v * c), m = (h) => `C${q(l * 0.22, h * 1.25)} ${q(l * 0.72, h * 1.15)} ${q(l, 0)}`; return `<path d="M${q(0, 0)}${m(-w)}C${q(l * 0.72, w * 1.15)} ${q(l * 0.22, w * 1.25)} ${q(0, 0)}Z" fill="${t.b}"/><path d="M${q(0, 0)}${m(w * k)}Z" fill="${t.m}"/>` + li(`M${q(0, 0)}L${q(l * 0.86, 0)}`, t.h, Math.max(0.6, w * 0.16), 0.8); };
  F.barque = { vb: "0 0 192 146", w: 41, ar: 1.315 };
  N.barque = () => {
    const tb = ton("#4a5aa0", -0.06), tw = ton("#a9764f", -0.04), tc = ton("#c79a68", -0.04), tl = LAITON(), te = ton("#a96f5d", -0.04), te2 = ton("#8d5750", -0.04), v = [ton("#5f9a55", -0.04), ton("#3f7d58", -0.04), ton("#93b65a", -0.04)], tj = JAUNE(), tv = ton("#b8604c", -0.06), tk = ton("#e9d9b4", -0.06);
    /* coque : bord proche, bord lointain, quille */
    const B1 = courbe([[20, 76], [34, 88], [58, 95], [86, 95], [112, 86], [130, 70], [140, 52]], 7), B2 = courbe([[20, 76], [36, 75], [60, 79], [86, 79], [110, 73], [128, 64], [140, 52]], 7), Q = courbe([[20, 76], [25, 100], [38, 119], [62, 129], [90, 128], [114, 114], [131, 86], [140, 52]], 7);
    const Qn = B1.map((_, i) => { const u = (i / (B1.length - 1)) * (Q.length - 1), a = Math.floor(u), b = Math.min(Q.length - 1, a + 1); return [0, 1].map((j) => Q[a][j] + (Q[b][j] - Q[a][j]) * (u - a)); }), E = (k) => B1.map((p, i) => [p[0] + (Qn[i][0] - p[0]) * k, p[1] + (Qn[i][1] - p[1]) * k]), bande = (a, b) => E(a).concat(E(b).reverse());
    const ligne = (k, c, w, o) => li("M" + LL(E(k)), c, w, o), sur = (i, k) => E(k)[i];
    const CO = [[6, 0.42], [10, 0.6], [15, 0.38], [20, 0.52], [25, 0.34], [30, 0.5], [34, 0.4]].map(([i, k]) => sur(i, k));
    const lucio = (x, y, d) => `<g class="dpr-lum" style="animation-delay:-${d}s">${lueur(x, y, 7, "#eaff9a", 0.16)}</g><ellipse cx="${x}" cy="${y}" rx="1.5" ry="1.1" fill="#f8ffc4"/>`;
    return (
      sol(94, 80, 139) +
      /* jeune palétuvier : racines en arceaux, tige, feuilles */
      `<g transform="translate(9 0)">` +
      enfouir("d2bar", 128, 192, 139.4, racine([[161, 84, 2.6], [150, 92, 2.8], [143, 110, 2.6], [138.6, 145, 2.2]], te2) + racine([[162, 80, 2.6], [174, 90, 2.8], [179, 112, 2.4], [180.4, 145, 2]], te2) + racine([[162, 96, 2.4], [170, 104, 2.4], [171, 122, 2.2], [170, 146, 2]], te) + racine([[161, 98, 2.4], [154, 108, 2.4], [152, 124, 2.2], [153, 146, 2]], te) + racine([[162, 147, 2.6], [161.6, 112, 3.4], [162, 84, 4], [160, 58, 3.2], [163, 34, 2.2], [161, 20, 1.4]], te), 1) +
      G("dpr-sw2", 161, 60, li("M161 44Q170 40 175 33M161 47Q153 43 149 35", te.b, 2) + [[149, 35, 13, 4.2, 2.75, 1], [149, 35, 13, 4.4, -2.3, 0], [149, 35, 13, 4, -1.2, 2], [175, 33, 13, 4, 0.5, 1], [175, 33, 12, 4, -0.5, 0], [175, 33, 13, 4, -1.7, 2], [161, 21, 17, 5, 2.7, 1], [161, 21, 17, 5, 0.35, 1], [161, 21, 18, 5, -2.5, 0], [161, 21, 17, 5, -0.6, 0], [161, 20, 17, 4.8, -1.65, 2]].map(([x, y, l, w, a, k]) => feuille(x, y, l, w, a, v[k])).join("") + ombre(pts("M168 41Q170.4 42 170.6 52Q170.4 62 169 65Q167.6 62 167 52Q166.8 43 168 41Z", 24), v[2], { ho: 0.5 }) + lucio(145, 27, 0.3) + lucio(176, 24, 1.6), "animation-duration:4.6s") +
      lucio(144, 104, 2.4) + `</g>` +
      /* cailloux de lune et pousses d'étoiles, côté étoiles */
      caillou(17, 135, 8) + pousse(5, 139, 12) +
      `<g transform="translate(0 8.5)">` + G("dpt-d2ber", 80, 130,
        /* intérieur, banc, mât de la lanterne */
        path(B2.concat([...B1].reverse()), ton("#6b4a3a").d) + path(E(0.02).map((p, i) => [p[0], (p[1] + B2[Math.min(B2.length - 1, i)][1]) / 2]).concat([...B1].reverse()), ton("#6b4a3a").m, 0.7) + li("M" + LL(B2), tc.m, 3.4) + li("M" + LL(B2), tc.h, 1.2, 0.7) +
        ombre(pts("M29 82L27.4 30Q27 14 40 13Q50 12.6 50.6 21L47.6 21.4Q46.8 16 40 16.6Q31 17.4 31.4 31L34 84Z", 60), tw, { ho: 0.5 }) + ombre(ell(30.4, 58, 3.4, 1.6), tl, { ho: 0.6 }) +
        /* couverture, valise, carte roulée */
        ombre(pts("M96 84Q94 72 104 69Q116 66 122 72Q124 78 118 84Z", 40), tv, { ho: 0.5 }) + li("M101 71Q99 78 101 84M110 68.4Q107.6 76 109 84M118 69.6Q116 76 116.4 82", tk.b, 1.5, 0.8) +
        `<g transform="rotate(-5 68 74)">` + li("M62 56V52Q62 49 65 49H73Q76 49 76 52V56", tw.d, 2.6) + ombre(rrect(50, 55, 38, 34, 4), tw, { ho: 0.45 }) + path(rrect(50, 62, 38, 3, 0.5), tw.d, 0.4) + [55.6, 79].map((x) => ombre(rrect(x, 55, 4.4, 34, 0.6), tc, { ho: 0.4 }) + ombre(rrect(x - 0.4, 63.4, 5.2, 4.6, 1), tl, { ho: 0.7 })).join("") + ombre(et(69.4, 75, 4.8, 2.5), tj, { ho: 0.8 }) + `</g>` +
        `<g transform="rotate(24 92 70)">` + ombre(rrect(88, 46, 8.6, 40, 3), tk, { ho: 0.55 }) + ombre(ell(92.3, 46.6, 4.3, 1.7), tk, { ho: 0 }) + li("M90 46.6q2.2 -1.4 4.4 0", tk.d, 0.8, 0.7) + path(rrect(87.8, 62, 9, 3, 0.8), tv.b) + `</g>` +
        /* coque : lisse dorée, bordé bleu nuit, bas en bois */
        path(bande(0, 1), tb.b) + path(bande(0.52, 1), tb.m, 0.55) + path(bande(0.74, 1), tw.m) + path(bande(0.76, 0.9), tw.b) + [0.27, 0.5].map((k) => ligne(k, tb.d, 0.9, 0.55) + ligne(k + 0.025, tb.h, 0.7, 0.4)).join("") + ligne(0.75, tl.b, 1.6) + ligne(0.88, tw.d, 0.8, 0.5) +
        path(E(0).slice(0, 18).concat(E(0.5).slice(0, 18).reverse()), "#fff", 0.07) + path(E(0).slice(-11).concat(E(1).slice(-11).reverse()), "#1c2350", 0.16) +
        /* une constellation peinte sur le flanc */
        `<g class="dpr-lum">` + li("M" + LL(CO), "#dfe8ff", 0.8, 0.7) + CO.map(([x, y], i) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${i % 2 ? 3 : 4}" fill="#fff2c8" fill-opacity=".16"/>` + etinc(f1(x), f1(y), i % 2 ? 2.8 : 3.9, "#fff4d0")).join("") + `</g>` +
        ligne(0, tc.m, 5) + ligne(0, tc.b, 3.8) + ligne(-0.03, tc.h, 1.2, 0.8) +
        /* étrave et étoile de proue */
        li("M" + LL(Q), tc.m, 4.4) + li("M" + LL(Q), tc.b, 3) + ombre(et(141, 48, 9.4, 5, 0.12), tj, { ho: 0.85 }) +
        /* lanterne : une étoile dedans */
        G("dpr-lan", 49, 21, nuit(halo(49, 42, 34, 34, "#ffe39a", 0.05)) + li("M49 21V27", tl.m, 1.6) + ombre(pts("M39 34Q41 28 46 27Q49 23 52 27Q57 28 59 34Z", 30), tl, { ho: 0.6 }) + path(rrect(40.6, 34, 16.8, 19, 3), "#fff3c8", 0.45) + `<g class="dpr-lum">${lueur(49, 43, 11, "#ffe9a8", 0.24)}</g>` + ombre(et(49, 43.4, 6.8, 3.6), tj, { ho: 0.85 }) + li("M41 35V53M57 35V53", tl.m, 1.4) + path(rrect(42.6, 35.6, 2.6, 15, 1), "#fff", 0.3) + ombre(pts("M39 53H59Q58 57.6 53 58Q49 61 45 58Q40 57.6 39 53Z", 26), tl, { ho: 0.6 }))) + `</g>` +
      /* amarre nouée au palétuvier */
      li("M137.4 76Q149 98 166 78", "#8a6a48", 2.6) + li("M137.4 76Q149 97 166 77.4", "#e6cda0", 1.5) + li("M166.2 75.6Q171 78.6 175 75.4M166.2 78.6Q171 81.6 175 78.4", "#8a6a48", 2.4) + li("M166.2 75.2Q171 78.2 175 75M166.2 78.2Q171 81.2 175 78", "#e6cda0", 1.4) + bille(137, 76, 2.2, tl) +
      bourrelet(76, 139, 40) + bourrelet(170, 141, 24) + caillou(44, 138, 6, 0) + caillou(112, 139, 6.4, 0) + caillou(103, 140.6, 4, 2) + pousse(128, 141, 10, "#8fd0e6") + ombre(et(57, 139, 5.6, 3, 0.4), tj, { ho: 0.85 }) + feuille(138, 140, 10, 2.8, -0.12, v[2]) + etincs([[49, 38, 4, 0.2], [141, 44, 5, 0.35], [70, 112, 4, 0.5], [104, 108, 3.4, 0.6]])
    );
  };

  F.grandeourse = { vb: "0 0 184 118", w: 42, ar: 1.56 };
  N.grandeourse = () => {
    const tf = ton("#4a5a9c", -0.1), tf2 = ton("#6577b8", -0.12), tm = ton("#cdb8dc", -0.12), tn = ton("#2f3a68", -0.1);
    const CO = pts("M22 108Q8 92 16 66Q30 30 76 24Q112 20 132 40Q146 54 146 76L142 108Z", 90);
    const S = [[36, 80], [46, 58], [64, 44], [86, 47], [98, 64], [122, 58], [116, 40]], L = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]];
    const patte = (d, t) => ombre(pts(d, 50), t, { ho: 0.5 });
    return (
      sol(92, 78, 112) + G("dpr-d2mon2", 80, 108, ombre(CO, tf, { ho: 0.45 }) + ombre(ell(18, 82, 7, 7.6), tf2, { ho: 0.5 }) + `<g class="dpr-lum">` + L.map(([a, b]) => li(`M${S[a].join(" ")}L${S[b].join(" ")}`, "#dfe8ff", 0.9, 0.7)).join("") + S.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 4 : 5}" fill="#fff2c8" fill-opacity=".16"/>` + etinc(x, y, i % 2 ? 3.6 : 4.8, "#fff4d0")).join("") + `</g>` + [[56, 70, 1], [76, 62, 0.8], [70, 84, 1], [30, 64, 0.8], [106, 82, 0.9], [92, 34, 0.9], [52, 92, 0.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6ecff" fill-opacity=".85"/>`).join("") +
        patte("M26 112Q20 98 34 92Q54 88 62 100Q64 110 58 113Z", tf2) + li("M54 104V110M49 103V110", tf2.d, 1.3, 0.55)) +
      /* tête posée sur la patte */
      patte("M110 113Q104 102 116 98H160Q174 100 172 110Q170 114 162 113.6Z", tf2) + ombre(ell(122, 58, 9.6, 9.6), tf, { ho: 0.5 }) + ombre(ell(122.6, 59, 5, 5), tm, { ho: 0 }) + ombre(ell(160, 60, 9.2, 9.2), tf, { ho: 0.5 }) + ombre(ell(159.6, 61, 4.8, 4.8), tm, { ho: 0 }) + ombre(pts("M112 82Q112 58 141 57Q171 58 170 83Q168 105 141 106Q114 105 112 82Z", 70), tf2, { ho: 0.5 }) + ombre(ell(143, 91, 14.4, 11), tm, { ho: 0.6 }) + ombre(pts("M136.6 84Q143 81 149.4 84Q149 90 143 91Q137 90 136.6 84Z", 24), tn, { ho: 0.5 }) + li("M143 91V95Q139 99 135 96.4M143 95Q147 99 151 96.4", tn.b, 1.5) + li("M121 79Q126 83.4 131 79.6M155 79.6Q160 83.4 165 79", tn.b, 2.2) + path(ell(120, 89, 4.4, 2.8), "#e89ab4", 0.45) + path(ell(166, 89, 3.6, 2.8), "#e89ab4", 0.45) + `<g class="dpr-lum">${etinc(141, 68, 4, "#fff4d0")}</g>` + li("M160 104V110M165 104.6V110", tf2.d, 1.3, 0.55) +
      /* ourson roulé en boule contre elle */
      G("dpr-d2mon2", 88, 112, ombre(pts("M66 113Q58 104 64 94Q74 82 90 84Q108 88 108 104Q108 112 100 113.6Z", 50), ton("#8a92d0", -0.14), { ho: 0.55 }) + ombre(ell(68, 92, 4.4, 4.4), ton("#8a92d0", -0.1), { ho: 0.5 }) + ombre(ell(84, 86.4, 4.4, 4.4), ton("#8a92d0", -0.1), { ho: 0.5 }) + ombre(ell(74.6, 101, 11.6, 10.4), ton("#9aa2dc", -0.16), { ho: 0.6 }) + ombre(ell(72.6, 105, 5.6, 4.2), tm, { ho: 0.6 }) + `<ellipse cx="72" cy="103.2" rx="2" ry="1.4" fill="${tn.b}"/>` + li("M65.6 99.6Q67.6 101.4 69.6 99.8M78 99.8Q80 101.6 82 99.8", tn.b, 1.4) + [[92, 94], [99, 101], [92, 106]].map(([x, y]) => etinc(x, y, 2.3, "#fff4d0")).join(""), "animation-delay:-1.2s") +
      G("dpr-lan", 176, 48, li("M170 50h5l-5 6h5M178 36h6l-6 7.6h6", "#fff4d2", 1.8, 0.9), "animation-duration:5s") + pousse(6, 113, 9, "#8fd0e6") + pousse(178, 114, 8) + etincs(S.slice(1, 6).map(([x, y], i) => [x, y, 6, f2n(i * 0.14)]))
    );
  };
  const f2n = (x) => Math.round(x * 100) / 100;

  /* ---------- toucher ---------- */
  const { TOUCHER } = AQD2,
    { note, glisse } = AQD2.son,
    suite = (L, pas, v = 0.06, t0 = 0) => L.forEach((f, i) => note(f, t0 + i * pas, v)),
    sx = (a, b, d, t = 0, v = 0.04) => glisse(a, b, d, t, v, "sine");
  const JOUE = {
    reverbere: () => (note(880, 0, 0.09), note(1318.5, 0.13, 0.06)),
    telescope: () => (sx(170, 250, 0.55), note(1174.7, 0.62, 0.06)),
    tournelunes: () => suite([523.25, 659.25, 783.99], 0.12),
    soucoupe: () => (sx(300, 620, 0.5), sx(620, 340, 0.7, 0.5)),
    cratere: () => suite([1046.5, 1318.5, 1568, 2093], 0.08, 0.04),
    rover: () => (sx(700, 900, 0.09), sx(900, 700, 0.09, 0.14), sx(700, 1100, 0.12, 0.3)),
    planetaire: () => suite([392, 493.88, 587.33, 739.99, 880], 0.11, 0.05),
    banc: () => suite([349.23, 440, 523.25], 0.24),
    serre: () => suite([587.33, 739.99, 880, 1174.7], 0.1, 0.05),
    etoiletombee: () => suite([1568, 1318.5, 1046.5, 783.99], 0.12, 0.05),
    puits: () => (sx(900, 300, 0.55), note(261.63, 0.6, 0.11)),
    satellite: () => [0, 0.17, 0.34].forEach((t) => note(1318.5, t, 0.045)),
    balancoire: () => (sx(330, 392, 0.65), sx(392, 330, 0.7, 0.72)),
    cadran: () => (note(440, 0, 0.09), note(440, 0.5, 0.05), note(659.25, 1, 0.06)),
    planetepot: () => suite([659.25, 783.99, 987.77], 0.11),
    observatoire: () => (glisse(120, 180, 0.7, 0, 0.05), note(1046.5, 0.8, 0.05)),
    cerfvolant: () => (sx(400, 800, 0.55, 0, 0.03), sx(800, 600, 0.6, 0.55, 0.03)),
    arbretoiles: () => suite([783.99, 987.77, 1174.7, 1568, 1174.7], 0.1, 0.05),
    barque: () => (sx(220, 160, 0.6, 0, 0.05), suite([587.33, 783.99, 987.77, 1174.7], 0.16, 0.05, 0.35)),
    grandeourse: () => (sx(150, 110, 0.9, 0, 0.06), note(392, 0.95, 0.04)),
  };
  Object.keys(JOUE).forEach((k) => (TOUCHER[k] = () => (JOUE[k](), !0)));
  AQD2.appliquer();
})();
