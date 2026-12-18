// Pêche, monde Cuisine (wd 4) : les 100 poissons gourmands (noms de Naka, doc « Monde de pêche Cuisine »).
// 80 originaux dessinés à la main (repère 120×80, tête à droite, ramené dans le viewBox 0 -8 84 64 de fishSVG),
// 20 poissons réels faits avec FSH.mx / FSH.pf. Textures en boucles (graines, trous, miettes…), pas de filtre.
// Épiques et légendaire : un reflet qui glisse (.pcbr). Le légendaire (Roi des fromages) va aussi à l'aquarium (aq).
(function () {
  try {
    if (typeof PEF === "undefined" || typeof FSH === "undefined" || !FSH.pf || PEF.some((x) => x.id === "ck01")) return;
    /* ---------- outils ---------- */
    const P = (d, f, x = "") => `<path d="${d}" fill="${f}"${x}/>`,
      L = (d, c, w, x = "") => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}/>`,
      C = (x, y, r, f, o) => `<circle cx="${+x.toFixed(1)}" cy="${+y.toFixed(1)}" r="${+r.toFixed(2)}" fill="${f}"${o != null ? ` opacity="${o}"` : ""}/>`,
      El = (x, y, rx, ry, f, o, rot) =>
        `<ellipse cx="${+x.toFixed(1)}" cy="${+y.toFixed(1)}" rx="${+rx.toFixed(2)}" ry="${+ry.toFixed(2)}" fill="${f}"${o != null ? ` opacity="${o}"` : ""}${rot ? ` transform="rotate(${rot} ${+x.toFixed(1)} ${+y.toFixed(1)})"` : ""}/>`,
      R = (x, y, w, h, rx, f, xx = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"${xx}/>`,
      st = (S) => S.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ""}/>`).join(""),
      lg = (id, S, v = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${st(S)}</linearGradient>`,
      rg = (id, S, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st(S)}</radialGradient>`,
      cp = (id, inner) => `<clipPath id="${id}">${inner}</clipPath>`,
      eye = (x, y, r = 3.6, c = "#2a1a10") => C(x, y, r, "#fff") + C(x + 0.8, y, r * 0.56, c) + C(x + 1.4, y - 0.9, r * 0.2, "#fff"),
      tail = (x, y, c, w = 16, h = 13, x2 = "") => P(`M${x} ${y}l-${w} -${h}q${w * 0.35} ${h} 0 ${2 * h}z`, c, x2),
      fin = (x, y, w, h, c, x2 = "") => P(`M${x} ${y}q${w * 0.35} -${h} ${w} -${h * 0.4}q-${w * 0.2} ${h * 0.3} 0 ${h * 0.4}z`, c, x2),
      leaf = (x, y, s, a, c, v) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${P("M0 0q8 -7 18 0q-10 7 -18 0z", c)}${v ? L("M1 0h15", v, 0.8) : ""}</g>`,
      rnd = (seed) => {
        let s = seed * 9301 + 49297;
        return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      },
      // n points répartis dans une ellipse (déterministe)
      scat = (n, cx, cy, rx, ry, seed, fn) => {
        const r = rnd(seed);
        let o = "";
        for (let i = 0; i < n; i++) {
          const a = r() * 6.283,
            d = Math.sqrt(r());
          o += fn(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, i, r);
        }
        return o;
      },
      spr = (n, cx, cy, rx, ry, seed, cols, w = 4.5) =>
        scat(n, cx, cy, rx, ry, seed, (x, y, i, r) => R(+(x - w / 2).toFixed(1), +(y - 0.9).toFixed(1), w, 1.8, 0.9, cols[i % cols.length], ` transform="rotate(${Math.round(r() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})"`)),
      note = (x, y, d) => `<g class="pcno" style="animation-delay:${d}s">${El(x, y, 2.4, 1.8, "#7a5ad8", null, -20)}${L(`M${x + 2.1} ${y - 0.6}v-9l5 2`, "#7a5ad8", 1.1)}</g>`,
      // reflet qui glisse (épiques, légendaire) : clip = forme du corps
      SB = lg("ckSb", [[0, "#fff", 0], [0.5, "#fff", 0.75], [1, "#fff", 0]], 0),
      shine = (id, shape) => `<defs>${SB}${cp(id, shape)}</defs><g clip-path="url(#${id})"><rect class="pcbr" x="10" y="0" width="26" height="80" fill="url(#ckSb)" transform="skewX(-20)"/></g>`,
      spark = (n, cx, cy, rx, ry, seed, c = "#fff") =>
        scat(n, cx, cy, rx, ry, seed, (x, y, i) => `<g class="pcsc" style="animation-delay:${(-i * 0.45).toFixed(2)}s">${P(`M${x.toFixed(1)} ${(y - 2.4).toFixed(1)}l.7 1.7 1.7 .7 -1.7 .7 -.7 1.7 -.7 -1.7 -1.7 -.7 1.7 -.7z`, c)}</g>`);

    /* ---------- dessins des 80 originaux ---------- */
    const D = {};
    // 1 Baguette
    D.ck01 = () =>
      `<defs>${lg("ck01g", [[0, "#f0b450"], [1, "#b06a1e"]])}</defs>` +
      tail(16, 40, "#c98a2e", 12, 8) +
      fin(52, 30, 18, 8, "#d89a3a") +
      El(58, 40, 44, 11, "url(#ck01g)") +
      [26, 40, 54, 68, 82].map((x) => L(`M${x} 46q5 -6 10 -12`, "#ffe2a0", 2.6) + L(`M${x + 1} 47q5 -6 10 -12`, "#8a4a14", 0.8, ' opacity=".6"')).join("") +
      scat(26, 58, 37, 40, 7, 1, (x, y) => C(x, y, 0.8, "#fff8ec", 0.7)) +
      L("M20 36q40 -8 76 0", "#ffe9b8", 1.4, ' opacity=".6"') +
      eye(94, 37, 3);
    // 2 Pain laiteux
    D.ck02 = () =>
      `<defs>${lg("ck02g", [[0, "#f8c860"], [0.55, "#d88a2a"], [1, "#b06a1e"]])}</defs>` +
      tail(28, 40, "#d89a3a") +
      fin(48, 18, 22, 10, "#e8a848") +
      El(60, 40, 34, 26, "url(#ck02g)") +
      P("M28 46q32 28 64 0q-4 18 -32 20q-28 -2 -32 -20z", "#fff6e2") +
      El(52, 26, 16, 5, "#fff", 0.45, -8) +
      El(70, 22, 5, 2, "#fff", 0.6) +
      scat(8, 58, 52, 20, 6, 2, (x, y) => C(x, y, 0.9, "#f0dcb8")) +
      eye(84, 36);
    // 3 Croissant
    D.ck03 = () =>
      `<defs>${lg("ck03g", [[0, "#f2b24a"], [1, "#b8701e"]])}</defs>` +
      P("M22 40l-16 -16q4 16 0 32z", "#c98a2e") +
      P("M24 40q36 -42 76 0q-40 38 -76 0z", "url(#ck03g)") +
      ["M40 26q6 14 0 28", "M54 21q7 19 0 38", "M68 21q7 19 0 38", "M82 26q6 14 0 28"].map((d) => L(d, "#8a4a14", 2) + L(d.replace(/^M(\d+)/, (m, a) => "M" + (+a + 3)), "#ffd890", 1, ' opacity=".7"')).join("") +
      L("M36 30q30 -16 56 0", "#ffe2a0", 2, ' opacity=".8"') +
      P("M60 22l-6 -10l14 6z", "#d89a3a") +
      P("M60 58l-6 10l14 -6z", "#d89a3a") +
      scat(10, 62, 40, 30, 12, 3, (x, y) => C(x, y, 0.7, "#ffe9b8", 0.8)) +
      eye(90, 37);
    // 4 Pain de mie
    D.ck04 = () =>
      tail(28, 40, "#b8742a") +
      fin(46, 18, 20, 8, "#c4843a") +
      R(28, 16, 66, 48, 13, "#b06a24") +
      R(32, 22, 58, 38, 9, "#fbefd6") +
      scat(34, 61, 41, 26, 16, 4, (x, y, i, r) => El(x, y, 0.8 + r() * 1.6, 0.6 + r() * 1.1, "#e2cfa8")) +
      L("M32 24q29 -10 58 0", "#d8944a", 2) +
      eye(84, 34);
    // 5 Cookie
    D.ck05 = () =>
      tail(34, 40, "#c8863a") +
      C(62, 40, 28, "#c8863a") +
      C(62, 40, 25, "#e0a858") +
      L("M44 30l6 4 4 -3M66 50l5 3 4 -2M70 26l3 5", "#b8742a", 1.1) +
      scat(16, 60, 41, 20, 20, 5, (x, y, i, r) => El(x, y, 2 + r() * 1.6, 1.6 + r() * 1.2, "#4a2614", null, r() * 90) + C(x - 0.6, y - 0.6, 0.6, "#8a5a3a")) +
      eye(80, 33);
    // 6 Raisintine
    D.ck06 = () =>
      tail(32, 40, "#d89a3a") +
      C(60, 40, 27, "#e8b058") +
      L("M60 40m0 -3a3 3 0 1 1 -3 3a7 7 0 0 1 7 -7a11 11 0 0 1 11 11a15 15 0 0 1 -15 15a19 19 0 0 1 -19 -19a23 23 0 0 1 23 -23", "#b86e22", 2.6) +
      L("M61 38a8 8 0 0 1 8 8", "#fff0c8", 1, ' opacity=".6"') +
      scat(14, 60, 40, 22, 22, 6, (x, y, i, r) => El(x, y, 1.8, 1.3, "#5a2a3a", null, r() * 180) + C(x - 0.5, y - 0.4, 0.5, "#a86a7a")) +
      eye(80, 32);
    // 7 Pain aux céréales
    D.ck07 = () =>
      `<defs>${cp("ck07c", El(60, 40, 36, 22, "#000"))}</defs>` +
      tail(26, 40, "#7a4a22") +
      fin(48, 20, 22, 9, "#8a5a2a") +
      El(60, 40, 36, 22, "#8a5426") +
      `<g clip-path="url(#ck07c)">` +
      [0, 1, 2, 3, 4, 5].map((i) => L(`M${16 + i * 16} 14l20 52`, "#6a3a18", 1.2) + L(`M${36 + i * 16} 14l-20 52`, "#6a3a18", 1.2)).join("") +
      scat(40, 60, 40, 34, 20, 7, (x, y, i, r) => (i % 3 ? El(x, y, 1.6, 0.8, "#f4e4c0", null, r() * 180) : C(x, y, 0.8, "#1a1414"))) +
      `</g>` +
      eye(86, 36);
    // 8 Chocolatine
    D.ck08 = () =>
      `<defs>${lg("ck08g", [[0, "#f4b84a"], [1, "#b8701e"]])}</defs>` +
      tail(28, 40, "#c98a2e") +
      R(44, 10, 6, 18, 3, "#4a2614") +
      R(62, 9, 6, 19, 3, "#4a2614") +
      L("M45.5 12v12M63.5 11v13", "#8a5a3a", 1) +
      R(28, 20, 64, 40, 18, "url(#ck08g)") +
      [28, 34, 40, 46, 52].map((y) => L(`M34 ${y}q26 -3 52 0`, "#a8641c", 1, ' opacity=".7"')).join("") +
      El(54, 26, 16, 3, "#fff", 0.4) +
      eye(84, 36);
    // 9 Madeleine
    D.ck09 = () =>
      tail(28, 42, "#d8a050") +
      P("M28 42q4 -24 32 -26q30 0 34 24q-4 4 -8 2q-4 4 -8 0q-4 4 -9 0q-4 4 -9 0q-5 4 -9 0q-4 4 -8 0q-4 4 -8 2q-3 2 -5 -2z", "#e8b45a") +
      C(58, 20, 7, "#e8b45a") +
      [36, 46, 56, 66, 76, 86].map((x) => L(`M60 22L${x} 42`, "#c4843a", 1.3)).join("") +
      P("M28 42q4 -24 32 -26q30 0 34 24", "none", ' stroke="#b06a24" stroke-width="2"') +
      eye(82, 32, 3.2);
    // 10 Gaufre à l'érable
    D.ck10 = () => {
      let g = "";
      for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) g += R(25 + i * 10, 24 + j * 9, 7, 6, 1.5, "#c88a3a");
      return (
        `<defs>${cp("ck10c", El(60, 40, 38, 20, "#000"))}</defs>` +
        tail(24, 40, "#d8a050") +
        El(60, 40, 38, 20, "#e8b860") +
        `<g clip-path="url(#ck10c)">${g}` +
        [[38, 33], [58, 42], [68, 25], [48, 51], [78, 42]].map(([x, y]) => R(x - 3, y - 3, 7, 6, 1.5, "#c86a10", ' opacity=".85"') + C(x - 1, y - 1.5, 0.8, "#ffd890")).join("") +
        `</g>` +
        P("M58 51q2 6 0 10q-2 -4 0 -10z", "#c86a10") +
        eye(88, 36)
      );
    };
    // 11 Bon Beignet
    D.ck11 = () =>
      tail(30, 40, "#d8944a") +
      P("M60 14a26 26 0 1 0 .01 0zM60 32a8 8 0 1 1 -.01 0z", "#d8944a", ' fill-rule="evenodd"') +
      P("M36 34q6 -20 24 -20q22 0 26 20q-6 -4 -8 2q-4 -6 -8 0q-4 -5 -8 -1q-4 -5 -8 0q-4 -4 -9 1q-3 -5 -9 -2z", "#f49ac0") +
      El(52, 22, 8, 2, "#fff", 0.5, -12) +
      spr(12, 61, 25, 20, 8, 11, ["#5ac8e8", "#f8e05a", "#7ad87a", "#fff", "#c87ae8"]) +
      eye(78, 44);
    // 12 Brioche des marais
    D.ck12 = () => {
      let b = "";
      for (let i = 0; i < 6; i++) {
        const x = 34 + i * 10;
        b += El(x, 32, 7.5, 6, i % 2 ? "#d8902a" : "#e8a840", null, -25) + El(x + 5, 46, 7.5, 6, i % 2 ? "#e8a840" : "#d8902a", null, 25);
        b += El(x - 1, 30, 3, 1.2, "#fff", 0.55, -25);
      }
      return tail(28, 40, "#c98a2e") + fin(44, 24, 22, 10, "#d8902a") + b + C(92, 40, 9, "#e8a840") + scat(14, 60, 40, 30, 12, 12, (x, y) => El(x, y, 1, 0.5, "#fff6d8", 0.8)) + eye(94, 37, 3);
    };
    // 13 Éclair chocolaté
    D.ck13 = () =>
      tail(20, 40, "#e8c88a", 12, 9) +
      El(60, 42, 40, 13, "#f2dca8") +
      P("M20 40q2 -12 40 -14q38 2 40 14q-6 4 -10 0q-4 4 -9 0q-5 4 -10 0q-5 4 -10 0q-5 4 -10 0q-5 4 -10 0q-4 3 -11 0z", "#5a2e16") +
      L("M30 32q30 -8 60 0", "#a86a4a", 1.6) +
      L("M34 34l6 -4 6 4 6 -4 6 4 6 -4 6 4 6 -4", "#fff8ec", 1, ' opacity=".8"') +
      eye(92, 40, 3);
    // 14 Tartaufruits
    D.ck14 = () =>
      leaf(30, 40, 1.1, 180, "#4fae5a", "#2f7a3a") +
      C(62, 40, 28, "#c8863a") +
      C(62, 40, 24, "#fff4dc") +
      C(62, 40, 19, "#e84a5a") +
      scat(16, 62, 40, 16, 16, 14, (x, y, i) => (i % 3 ? C(x, y, 3.2, "#d8283a") + C(x - 1, y - 1, 0.9, "#ff9aa8") : C(x, y, 2.6, "#3a4aa8") + C(x - 0.8, y - 0.8, 0.7, "#9aa8ff"))) +
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => C(62 + 26 * Math.cos(i * 0.785), 40 + 26 * Math.sin(i * 0.785), 2, "#a8641c")).join("") +
      eye(84, 30);
    // 15 Macron
    D.ck15 = () =>
      P("M22 40l-14 -12v24z", "#c8b0f0") +
      P("M24 38q36 -36 72 0z", "#d8c4f8") +
      P("M24 42q36 36 72 0z", "#d8c4f8") +
      R(24, 37, 72, 6, 3, "#7a4a9a") +
      L("M26 36q4 2 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t6 0", "#b89ae0", 2) +
      L("M26 44q4 -2 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t6 0", "#b89ae0", 2) +
      El(50, 26, 12, 3, "#fff", 0.6) +
      eye(86, 32);
    // 16 Mille-et-une-feuille
    D.ck16 = () => {
      let s = "";
      [[22, "#e8b05a"], [30, "#fff4dc"], [38, "#e8b05a"], [46, "#fff4dc"], [54, "#e8b05a"]].forEach(([y, c], i) => {
        s += R(28, y, 64, 8, 2, c);
        if (i % 2 === 0) s += scat(6, 60, y + 4, 30, 2.5, 16 + i, (x, yy) => R(+x.toFixed(1), +yy.toFixed(1), 3, 1, 0.5, "#c47a2a"));
      });
      return (
        tail(28, 40, "#d8a050") +
        s +
        R(28, 14, 64, 9, 3, "#fffaf2") +
        L("M30 16q4 5 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0", "#7a4a2a", 1.1) +
        L("M30 20q4 -3 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0", "#7a4a2a", 0.8, ' opacity=".7"') +
        eye(86, 30, 3)
      );
    };
    // 17 Mr. Puffs (croquembouche)
    D.ck17 = () => {
      const pts = [[40, 54], [52, 56], [64, 56], [76, 52], [86, 44], [46, 44], [58, 46], [70, 44], [80, 36], [52, 34], [64, 34], [74, 28], [58, 24], [66, 18]];
      return (
        tail(32, 46, "#e0a040", 14, 11) +
        pts.map(([x, y], i) => C(x, y, 7, i % 2 ? "#e8a840" : "#d8902a") + El(x - 2, y - 3, 3, 1.4, "#fff2c8", 0.7)).join("") +
        L("M34 50q20 -30 54 -6M40 58q20 -34 46 -22M46 30q20 10 40 2M50 54q10 -30 30 -36", "#c86a10", 0.9, ' opacity=".85"') +
        eye(86, 42, 3)
      );
    };
    // 18 Parisien (Paris-Brest)
    D.ck18 = () => {
      const ring = P("M60 12a28 28 0 1 0 .01 0zM60 30a10 10 0 1 1 -.01 0z", "#000", ' fill-rule="evenodd"');
      return (
        tail(30, 40, "#c8863a") +
        P("M60 12a28 28 0 1 0 .01 0zM60 30a10 10 0 1 1 -.01 0z", "#d8944a", ' fill-rule="evenodd"') +
        P("M33 40q4 -4 8 0t8 0t8 0t8 0t8 0t8 0t6 0q-3 5 -6 2q-4 5 -8 1q-4 5 -8 0q-4 5 -8 0q-4 5 -8 0q-4 4 -8 0q-4 3 -8 -3z", "#c89a6a") +
        P("M33 40q4 -4 8 0t8 0t8 0t8 0t8 0t8 0t6 0", "none", ' stroke="#a8784a" stroke-width="1"') +
        scat(18, 60, 26, 24, 10, 18, (x, y, i, r) => El(x, y, 2.4, 1, "#f8ead0", null, r() * 180)) +
        scat(10, 60, 54, 24, 8, 19, (x, y, i, r) => El(x, y, 2.4, 1, "#f8ead0", null, r() * 180)) +
        C(48, 50, 1, "#fff") +
        shine("ck18c", ring) +
        eye(80, 30)
      );
    };
    // 19 Galette des rois
    D.ck19 = () => {
      let r = "";
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        r += L(`M60 40q${(14 * Math.cos(a + 0.6)).toFixed(1)} ${(14 * Math.sin(a + 0.6)).toFixed(1)} ${(26 * Math.cos(a)).toFixed(1)} ${(26 * Math.sin(a)).toFixed(1)}`, "#b8701e", 1.2);
      }
      return (
        `<defs>${lg("ck19g", [[0, "#f6c860"], [1, "#c87a1e"]])}</defs>` +
        P("M34 40l-16 -14q6 14 0 28z", "#d8944a") +
        `<g transform="translate(18 18) scale(.8)">${C(12, 0, 7, "#fff4d0")}${C(12, 0, 4.5, "#ffd36b")}${C(10.5, -1.5, 1.2, "#fff")}</g>` +
        C(60, 40, 27, "url(#ck19g)") +
        r +
        C(60, 40, 27, "none", null).replace("/>", ' stroke="#a8641c" stroke-width="2"/>') +
        shine("ck19c", C(60, 40, 27, "#000")) +
        eye(80, 34)
      );
    };
    // 20 Gâteau glouton
    D.ck20 = () => {
      const body = P("M30 64h62q4 0 4 -4v-8q0 -4 -4 -4h-4v-8q0 -4 -4 -4h-4v-8q0 -4 -4 -4h-34q-4 0 -4 4v8h-4q-4 0 -4 4v8h-4q-4 0 -4 4v8q0 4 4 4z", "#000");
      return (
        `<defs>${lg("ck20a", [[0, "#ffd8e8"], [1, "#f4a8c8"]])}${lg("ck20b", [[0, "#fff8ec"], [1, "#f0dcc0"]])}${rg("ck20l", [[0, "#ffe9a0", 0.9], [1, "#ffd23a", 0]])}</defs>` +
        tail(28, 52, "#f4a8c8", 18, 12) +
        R(26, 48, 70, 16, 4, "url(#ck20a)") +
        R(34, 36, 54, 14, 4, "url(#ck20b)") +
        R(42, 24, 38, 14, 4, "url(#ck20a)") +
        [48, 36, 24].map((y, k) => L(`M${28 + k * 8} ${y + 1}q4 4 8 0` + "t8 0".repeat(7 - 2 * k), "#fff", 2, ' opacity=".9"')).join("") +
        scat(14, 60, 44, 30, 14, 20, (x, y, i) => `<g class="pcsc" style="animation-delay:${(-i * 0.3).toFixed(1)}s">${C(x, y, 1.4, "#fff")}${C(x - 0.4, y - 0.4, 0.5, "#ffe0f0")}</g>`) +
        R(59, 12, 3, 12, 1, "#7ab8ff") +
        C(60.5, 8, 7, "url(#ck20l)") +
        `<g class="pcfl">${P("M60.5 4q3 4 0 7q-3 -3 0 -7z", "#ffb030")}${P("M60.5 7q1.4 2 0 3.4q-1.4 -1.4 0 -3.4z", "#fff4b0")}</g>` +
        shine("ck20c", body) +
        eye(84, 56, 3)
      );
    };
    // 21 Fromage à trous
    D.ck21 = () =>
      P("M22 40l-16 -14v28z", "#e8c84a") +
      P("M50 17l10 -8l6 10z", "#e8c84a") +
      El(60, 40, 40, 24, "#f6dc6a") +
      P("M24 46q36 20 72 0q-4 14 -36 18q-32 -2 -36 -18z", "#fff0b0") +
      [[44, 32, 5], [62, 48, 6.5], [72, 28, 3.5], [40, 50, 3], [82, 48, 2.6], [56, 24, 2.2], [30, 38, 2.4]].map(([x, y, r]) => C(x, y, r, "#e0b83a") + P(`M${x - r * 0.7} ${y + r * 0.4}a${r} ${r} 0 0 0 ${r * 1.4} 0`, "#c8a028")).join("") +
      eye(88, 36);
    // 22 Camemberto
    D.ck22 = () =>
      tail(26, 40, "#e8e2d6") +
      El(60, 40, 36, 24, "#fbf6ea") +
      P("M24 38q4 -22 36 -22q32 0 36 22q-18 -6 -36 -6q-18 0 -36 6z", "#e2ded4") +
      scat(40, 60, 26, 32, 8, 22, (x, y) => C(x, y, 0.7, "#c8c2b4")) +
      P("M30 46q30 10 60 0", "none", ' stroke="#f0e2b8" stroke-width="3"') +
      El(54, 50, 14, 4, "#fff6d0", 0.8) +
      eye(84, 38);
    // 23 Yogourt du fleuve
    D.ck23 = () =>
      `<defs>${lg("ck23g", [[0, "#ffffff"], [1, "#e8ecf2"]])}${lg("ck23s", [[0, "#f4f6fa"], [0.5, "#aab4c4"], [1, "#e2e6ee"]], 0)}</defs>` +
      tail(34, 42, "#e8ecf2", 14, 10) +
      P("M34 42q8 -22 30 -22q24 4 26 22q-2 18 -26 20q-22 -2 -30 -20z", "url(#ck23g)") +
      El(64, 18, 16, 4, "url(#ck23s)") +
      L("M52 17h24M54 19h20", "#8a94a8", 0.6) +
      El(56, 32, 12, 3, "#fff", 0.9) +
      scat(6, 62, 46, 16, 8, 23, (x, y) => C(x, y, 1.2, "#f2e8f8")) +
      eye(80, 38, 3);
    // 24 Beurré
    D.ck24 = () =>
      `<defs>${lg("ck24g", [[0, "#fff4b0"], [1, "#f0d870"]])}</defs>` +
      tail(28, 40, "#f0dc80") +
      R(28, 18, 62, 42, 7, "url(#ck24g)") +
      P("M34 60q2 6 4 0M56 60q2 8 4 0M76 60q2 5 3 0", "#f0d870") +
      R(32, 22, 26, 4, 2, "#fff", ' opacity=".7"') +
      R(36, 28, 12, 2, 1, "#fff", ' opacity=".5"') +
      L("M28 46h62", "#e8cc60", 1, ' opacity=".6"') +
      eye(82, 32);
    // 25 Cheddarino
    D.ck25 = () =>
      tail(28, 40, "#e8862a") +
      P("M28 24l8 -6h50l8 8v8l-4 4 4 4v12l-8 8h-48l-6 -6l2 -6l-6 -4z", "#f49a3a") +
      [26, 34, 42, 50].map((y) => L(`M34 ${y}h50`, "#d8781a", 1, ' opacity=".7"')).join("") +
      R(36, 21, 20, 3, 1.5, "#ffc888", ' opacity=".8"') +
      eye(82, 32);
    // 26 Mozzarino
    D.ck26 = () =>
      tail(34, 40, "#eef0ea", 14, 11) +
      C(62, 40, 25, "#fbfbf6") +
      El(54, 30, 12, 5, "#fff", null, -20) +
      leaf(48, 46, 0.6, -20, "#3a9a3a", "#2a6a2a") +
      leaf(64, 26, 0.5, 30, "#4aae4a", "#2a6a2a") +
      leaf(70, 50, 0.45, 160, "#3a9a3a") +
      El(62, 62, 18, 3, "#e8ece0", 0.7) +
      eye(80, 36);
    // 27 Crème chantonneuse (qui chante)
    D.ck27 = () =>
      tail(28, 42, "#fff", 14, 11, ' stroke="#ece4dc" stroke-width="1"') +
      [[36, 46, 10], [46, 36, 12], [60, 32, 13], [74, 36, 12], [84, 44, 10], [50, 50, 11], [68, 50, 11]].map(([x, y, r]) => C(x, y, r, "#fffdf8") + P(`M${x - r * 0.6} ${y + r * 0.3}a${r * 0.7} ${r * 0.7} 0 0 1 ${r * 1.2} -${r * 0.4}`, "none", ' stroke="#efe6dc" stroke-width="1.2"')).join("") +
      P("M52 22q4 -16 8 -12q-2 4 2 6q4 -6 6 0q-4 4 -2 6z", "#fffdf8", ' stroke="#efe6dc" stroke-width="1"') +
      P("M56 60q2 12 8 10q-2 -4 0 -10z", "#fffdf8", ' stroke="#efe6dc" stroke-width="1"') +
      P("M86 48q4 3 7 0", "none", ' stroke="#c86a7a" stroke-width="1.4"') +
      note(96, 26, 0) +
      note(104, 18, -1.2) +
      eye(84, 38, 3);
    // 28 Horrible fromage (roquefort)
    D.ck28 = () =>
      `<defs>${cp("ck28c", El(60, 40, 36, 23, "#000"))}</defs>` +
      tail(26, 40, "#e8e8e0") +
      El(60, 40, 36, 23, "#f4f2ea") +
      `<g clip-path="url(#ck28c)">` +
      ["M26 30q10 6 18 -2t20 4t18 -6t16 4", "M30 46q8 -4 16 4t16 -4t16 6t14 -4", "M44 58q6 -6 14 0t14 -2", "M40 20q8 6 16 0t14 4"].map((d) => L(d, "#4a7a8a", 2.2, ' opacity=".8"') + L(d, "#7ab0b8", 0.8)).join("") +
      scat(30, 60, 40, 32, 20, 28, (x, y) => C(x, y, 0.8, "#3a6a7a", 0.8)) +
      `</g>` +
      eye(84, 36);
    // 29 Munster des marées
    D.ck29 = () =>
      `<defs>${lg("ck29g", [[0, "#ffb060"], [1, "#d8702a"]])}</defs>` +
      tail(28, 40, "#d8782a") +
      El(60, 40, 34, 22, "url(#ck29g)") +
      [-12, -6, 0, 6, 12].map((d) => L(`M${32} ${40 + d}q28 ${d > 0 ? 3 : -3} 56 0`, "#b8581a", 1.1, ' opacity=".7"')).join("") +
      El(50, 26, 14, 3, "#ffe0b0", 0.55) +
      El(70, 50, 10, 2, "#c8742a", 0.6) +
      eye(84, 36);
    // 30 Raclette à gogo
    D.ck30 = () =>
      tail(32, 40, "#e0b860") +
      C(62, 40, 26, "#f0d070") +
      C(62, 40, 26, "none").replace("/>", ' stroke="#c8962a" stroke-width="3"/>') +
      P("M36 40q2 -14 18 -18q-2 6 2 10q4 -4 6 2q2 10 -4 14q-2 10 -6 18q-2 -8 -4 -6q-4 6 -6 10q-2 -6 -2 -14q-4 -6 -4 -16z", "#ffc83a") +
      P("M44 54q2 10 0 16q-2 -6 0 -16zM52 60q1.6 8 0 12q-1.6 -4 0 -12z", "#ffb020") +
      El(48, 32, 6, 2, "#fff6c0", 0.8, -30) +
      eye(80, 34);
    // 31 Lait au palais
    D.ck31 = () =>
      `<defs>${lg("ck31g", [[0, "#ffffff"], [1, "#e6ecf4"]], 0)}</defs>` +
      tail(26, 40, "#e6ecf4") +
      P("M26 40q0 -16 16 -18h30q8 0 12 8h6v20h-6q-4 8 -12 8h-30q-16 -2 -16 -18z", "url(#ck31g)") +
      R(90, 28, 9, 24, 3, "#3a7ae8") +
      L("M92 31h5M92 35h5M92 39h5M92 43h5M92 47h5", "#2a5ac8", 0.8) +
      R(36, 32, 34, 14, 4, "#bcd8ff", ' opacity=".6"') +
      L("M40 36h22", "#3a7ae8", 1.4) +
      C(30, 62, 1.6, "#fff") +
      C(44, 66, 1.2, "#fff") +
      eye(80, 34, 3);
    // 32 Fromage lignée (morbier)
    D.ck32 = () =>
      tail(26, 40, "#e8d8a8") +
      El(60, 40, 36, 22, "#f8ebc4") +
      L("M24 40q10 -3 18 0t18 0t18 0t18 0", "#2a2420", 2.4) +
      scat(10, 60, 30, 26, 6, 32, (x, y) => C(x, y, 1.6, "#ecd8a0")) +
      scat(8, 60, 50, 24, 6, 33, (x, y) => C(x, y, 1.4, "#ecd8a0")) +
      P("M24 40q2 -22 36 -22q34 0 36 22", "none", ' stroke="#d8b878" stroke-width="2"') +
      eye(84, 34);
    // 33 Squick Squick (fromage en grains)
    D.ck33 = () =>
      tail(28, 40, "#efe8d4") +
      scat(26, 60, 40, 30, 18, 33, (x, y, i, r) => El(x, y, 4 + r() * 3, 3 + r() * 2.4, i % 4 ? "#fbf8ee" : "#f2ead4", null, r() * 180)) +
      scat(10, 60, 40, 26, 14, 34, (x, y) => El(x, y, 1.6, 0.8, "#fff", 0.9, -20)) +
      eye(86, 36);
    // 34 Parmesan
    D.ck34 = () =>
      tail(26, 42, "#d8a848") +
      P("M26 26l70 12l-70 26z", "#f6e6b8") +
      P("M26 26l70 12l-2 4l-68 -10z", "#c8902a") +
      scat(40, 50, 44, 18, 9, 34, (x, y) => C(x, y, 0.7, "#e2c888")) +
      spark(4, 48, 46, 16, 8, 35, "#fff") +
      eye(80, 40, 3);
    // 35 Pomme fromagée (édam)
    D.ck35 = () =>
      tail(32, 40, "#c81e2a") +
      C(62, 40, 26, "#d8202e") +
      P("M62 40l18 -18a26 26 0 0 1 8 18z", "#f6d460") +
      scat(5, 76, 34, 5, 4, 35, (x, y) => C(x, y, 0.8, "#e8c040")) +
      El(52, 28, 10, 4, "#ff8a90", 0.6, -30) +
      El(48, 25, 4, 1.6, "#fff", 0.8, -30) +
      eye(76, 46);
    // 36 Bèèèèh (bûche de chèvre)
    D.ck36 = () =>
      leaf(48, 22, 1, -60, "#8a6a2a", "#5a4218") +
      tail(24, 40, "#e8e8e0") +
      R(24, 26, 72, 28, 14, "#f6f6f0") +
      scat(40, 60, 40, 34, 12, 36, (x, y, i) => (i % 3 ? C(x, y, 0.8, "#4a8a3a") : C(x, y, 1, "#6a6a6a", 0.6))) +
      El(96, 40, 6, 14, "#fffff8") +
      El(96, 40, 3, 8, "#f0ede0") +
      eye(84, 34, 3);
    // 37 Fondue dans l'eau
    D.ck37 = () =>
      `<defs>${cp("ck37c", El(60, 40, 32, 22, "#000"))}</defs>` +
      L("M30 30l-18 -12M30 50l-18 12", "#9aa4b0", 1.6) +
      R(6, 14, 8, 7, 2, "#d8a050") +
      R(6, 59, 8, 7, 2, "#d8a050") +
      El(60, 40, 32, 22, "#fff", 0.25) +
      `<g clip-path="url(#ck37c)">${R(20, 32, 80, 40, 0, "#ffc83a")}${L("M28 32q8 -4 16 0t16 0t16 0t16 0", "#ffe08a", 2)}` +
      scat(8, 60, 50, 24, 10, 37, (x, y, i) => `<circle class="pcbu" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="#fff4c0" style="animation-delay:${-i * 0.5}s"/>`) +
      `</g>` +
      El(60, 40, 32, 22, "none").replace("/>", ' stroke="#bcd8ff" stroke-width="2"/>') +
      El(48, 26, 10, 3, "#fff", 0.6) +
      eye(84, 34);
    // 38 Fakail (burrata)
    D.ck38 = () => {
      const s = C(62, 40, 26, "#000");
      return (
        tail(34, 40, "#eef0e8") +
        C(62, 40, 26, "#fbfbf6") +
        P("M48 50q8 -10 16 -4q6 4 12 -2q-2 14 -14 16q-10 0 -14 -10z", "#fff2c8") +
        L("M48 50q8 -10 16 -4q6 4 12 -2", "#e8dcc0", 1.4) +
        scat(6, 62, 54, 8, 3, 38, (x, y) => C(x, y, 1, "#ffe8a8")) +
        P("M56 14q-6 -6 -8 0q2 4 8 2zM60 14q6 -6 8 0q-2 4 -8 2z", "#d8c8a0") +
        C(58, 15, 2.4, "#c8b890") +
        El(52, 28, 9, 3, "#fff", null, -20) +
        shine("ck38c", s) +
        eye(80, 34)
      );
    };
    // 39 Orangée (Mont-d'Or)
    D.ck39 = () => {
      const s = El(60, 40, 34, 22, "#000");
      return (
        `<defs>${lg("ck39g", [[0, "#ffb048"], [1, "#e0701a"]])}</defs>` +
        tail(26, 40, "#d8702a") +
        El(60, 40, 34, 22, "url(#ck39g)") +
        L("M30 34q30 -8 60 0M30 44q30 6 60 0", "#c8601a", 1, ' opacity=".6"') +
        R(50, 17, 12, 46, 3, "#e8d4a8") +
        L("M52 20v40M55 19v42M58 19v42M60.5 20v40", "#c8a878", 0.7) +
        El(44, 28, 8, 2.4, "#ffe4b8", 0.7) +
        shine("ck39c", s) +
        eye(84, 36)
      );
    };
    // 40 Roi des fromages (légendaire, refait v1945, style aquarium v1946) : une meule entière vue de face, avec son
    // épaisseur de croûte, entamée devant (la part qui manque = la bouche), pâte à trous en relief, œil à iris et reflets,
    // queue et nageoires à rayons comme les poissons de l'aquarium, couronne d'or posée de biais sur la croûte, cape de
    // velours bleu à hermine attachée sous la couronne et drapée sur le dos.
    // Animations propres (rdf*, monde-cuisine.css) : il mâchouille, la couronne se balance, les pierres scintillent,
    // la cape ondule, la queue bat, la nageoire rame, le fromage coule sous le ventre, des bulles sortent des trous.
    D.ck40 = () => {
      const f = (n) => +n.toFixed(2),
        rays = (x, y, pts, c, o = 0.45, w = 0.6) =>
          `<g stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round">${pts.map(([a, b]) => `<path d="M${x} ${y}Q${f((x + a) / 2)} ${f((y + b) / 2 + (b - y) * 0.08)} ${a} ${b}"/>`).join("")}</g>`,
        MO = "M78 44L90.76 36.52A25 25 0 1 0 87.65 52.5Z",
        LV = "M90.76 36.52L78 44L87.65 52.5",
        H = [[53, 30, 4.4], [60, 53, 4.8], [47, 44, 2.9], [65, 22, 2.2], [67, 40, 2.6], [73, 57, 2], [45, 33, 1.7], [51, 59, 1.9]],
        hole = ([x, y, r]) =>
          C(x, y, r, "url(#ck40o)") + P(`M${f(x - r * 0.86)} ${f(y + r * 0.2)}a${f(r * 0.88)} ${f(r * 0.88)} 0 0 0 ${f(r * 1.72)} 0a${f(r)} ${f(r * 0.7)} 0 0 1 ${f(-r * 1.72)} 0z`, "#fff6cc", ' opacity=".85"'),
        gem = (x, y, r, c) => C(x, y, r + 0.35, "#8a5a10") + C(x, y, r, c) + C(x - r * 0.35, y - r * 0.35, r * 0.38, "#fff", 0.9);
      return (
        `<defs>${rg("ck40h", [[0, "#ffe9a0", 0.6], [1, "#ffd36b", 0]])}` +
        rg("ck40p", [[0, "#fffae0"], [0.55, "#ffe684"], [1, "#f4bf4c"]], 0.38, 0.3, 0.75) +
        rg("ck40o", [[0, "#c98418"], [0.75, "#e3a53a"], [1, "#f6c860"]], 0.42, 0.3, 0.6) +
        lg("ck40t", [[0, "#fff4c4"], [0.55, "#ffd970"], [1, "#e8a43a"]], 0) +
        lg("ck40v", [[0, "#6ab4ff"], [0.5, "#2f6fe0"], [1, "#1a3c9a"]]) +
        lg("ck40g", [[0, "#fff3a8"], [0.45, "#f6c63c"], [1, "#b8761a"]]) +
        lg("ck40e", [[0, "#ffffff"], [1, "#e6e2da"]]) +
        `<radialGradient id="ck40i" cx="0.45" cy="0.4" r="0.6"><stop offset="0" stop-color="#ffeab0"/><stop offset="0.7" stop-color="#c8841a"/><stop offset="1" stop-color="#3a1a04"/></radialGradient>` +
        rg("ck40m", [[0, "#8a5a1c"], [0.6, "#b07a2a"], [1, "#d8a040"]], 0.3, 0.5, 0.75) +
        cp("ck40k", C(66, 40, 23.4, "#000")) +
        `</defs>` +
        El(64, 40, 56, 38, "url(#ck40h)") +
        // queue à rayons, couleur pâte, deux petits trous
        `<g class="rdfqu"><path d="M44 34C37 26 26 20 17 19C21 27 22.6 34 22.6 40C22.6 46 21 53 17 61C26 60 37 54 44 46Z" fill="url(#ck40t)" stroke="#d8962a" stroke-width=".6" stroke-linejoin="round"/>` +
        rays(43.5, 40, [[18, 20.4], [20.6, 28], [22.4, 34], [22.6, 40], [22.4, 46], [20.6, 52], [18, 59.6]], "#c8861e", 0.5) +
        C(30, 33, 1.7, "url(#ck40o)") + C(29, 48, 1.3, "url(#ck40o)") + `</g>` +
        // nageoire du ventre, à rayons
        `<g class="rdfna"><path d="M56 62C55 68 51 72 47 74C53 75 59 72 63 66Z" fill="url(#ck40t)" stroke="#d8962a" stroke-width=".5"/>` +
        rays(58, 63, [[48, 73.6], [52, 73.4], [56, 71.6], [60, 69]], "#c8861e", 0.5, 0.5) + `</g>` +
        // l'intérieur de la bouche, vu dans l'entaille : de la pâte dans l'ombre (pas de rouge)
        El(84.4, 44.4, 5.2, 5, "url(#ck40m)") +
        // épaisseur de la meule (croûte du dessous), puis la face : pâte + croûte, entamée
        `<g transform="translate(-2.4 2.6)"><path class="rdfmo" d="${MO}" fill="#b06a18"/></g>` +
        `<path class="rdfmo" d="${MO}" fill="url(#ck40p)" stroke="#d8902a" stroke-width="3" stroke-linejoin="round"/>` +
        `<path class="rdflv" d="${LV}" stroke="#fff0b4" stroke-width="2.2" fill="none" stroke-linejoin="round"/>` +
        `<g clip-path="url(#ck40k)">${H.map(hole).join("")}` +
        scat(16, 62, 42, 18, 16, 46, (x, y) => C(x, y, 0.45, "#fff", 0.5)) +
        `</g>` +
        L("M43.4 33a23.6 23.6 0 0 1 12 -14.6", "#ffe9b0", 1.2, ' opacity=".8"') +
        // bulles qui sortent des trous
        H.slice(0, 5).map(([x, y, r], i) => `<circle class="rdfbu" cx="${x}" cy="${f(y - r * 0.3)}" r="${f(0.9 + r * 0.16)}" fill="#fffbe6" style="animation-delay:${(-i * 1.3).toFixed(1)}s"/>`).join("") +
        // fromage qui coule sous le ventre
        `<g class="rdfdg">${P("M64 63q0 6 2.2 8.4q2.2 -1.4 2.6 -6.4", "#ffe27a")}${L("M65 64.6q.2 3 1.2 4.6", "#fffbe6", 0.6, ' opacity=".8"')}</g>` +
        `<circle class="rdfgt" cx="66.3" cy="72.2" r="1.7" fill="#ffe27a"/>` +
        // nageoire de côté qui rame
        `<g class="rdfpe"><path d="M73 47C69 46 64 47.4 61.4 50.6C62.6 52.2 64.4 53.4 66.4 53.8C69 52.4 71.4 50 73 48Z" fill="url(#ck40t)" stroke="#d8962a" stroke-width=".5" opacity=".95"/>` +
        rays(72.6, 47.4, [[62, 50.6], [63.4, 52.2], [65, 53.2], [66.6, 53.6]], "#c8861e", 0.55, 0.45) + `</g>` +
        // cape de velours attachée sous la couronne, drapée sur le dos, plis en éventail, ourlet d'hermine ondulé
        `<g class="rdfcp"><path d="M71 15.4C60 11.8 48 13.2 39 18.6C31 23.4 24 27.4 14 29.4C11.4 30 9.6 31.6 10.4 33.6Q14 36 17 36.4Q20 40.4 25 40Q29 42 33 39.4Q37 39.6 40 36Q44 35.4 46 31.6Q50 30.6 52 27.6Q56 26.4 58 23.6Q62 22.6 64.6 21.2Z" fill="url(#ck40v)"/>` +
        [[[56, 23.4], "#0f2a70", 0.5], [[46, 31], "#0f2a70", 0.5], [[33, 38.6], "#0f2a70", 0.45], [[17, 35.6], "#0f2a70", 0.4], [[51, 27.4], "#9ad0ff", 0.5], [[40, 35.4], "#9ad0ff", 0.45], [[25, 39.4], "#9ad0ff", 0.4]]
          .map(([[x, y], c, o]) => L(`M66 17.6Q${f((66 + x) / 2 - 2)} ${f((17.6 + y) / 2 - 3)} ${x} ${y}`, c, 0.8, ` opacity="${o}"`)).join("") +
        L("M66 14.6C56 13.4 46 16 38 21", "#bfe2ff", 0.9, ' opacity=".5"') +
        L("M64.6 21.2Q62 22.6 58 23.6Q56 26.4 52 27.6Q50 30.6 46 31.6Q44 35.4 40 36Q37 39.6 33 39.4Q29 42 25 40Q20 40.4 17 36.4Q14 36 10.4 33.6", "url(#ck40e)", 2.8) +
        [[58, 23.6], [52, 27.6], [46, 31.6], [40, 36], [33, 39.4], [25, 40], [17, 36.4]].map(([x, y]) => El(x, y + 0.2, 0.5, 0.8, "#1e1a24")).join("") +
        C(61.6, 19.6, 1.6, "url(#ck40g)") + C(61.1, 19.1, 0.5, "#fff6c0") +
        `</g>` +
        // œil des poissons de l'aquarium (contour, iris, pupille qui regarde, 2 reflets), joue
        El(76.6, 38.6, 2.8, 1.5, "#ff9a7a", 0.45) +
        C(80, 30.6, 4.4, "#2a1606") + C(80, 30.6, 3.5, "url(#ck40i)") +
        `<g class="rdflk">${C(80.5, 30.8, 1.85, "#07070c")}</g>` +
        El(81.4, 28.9, 1.3, 0.88, "#fff", 0.9, -30) + C(78.5, 32.4, 0.48, "#fff", 0.7) +
        // couronne d'or posée de biais sur la croûte
        `<g transform="translate(69.4 16.4) rotate(11)"><g class="rdfcr">` +
        P("M-10.4 -4.2Q0 -7 10.4 -4.2L10 -2.6Q0 -5 -10 -2.6Z", "#9a5e12") +
        P("M-10.6 -4L-9.2 -11.4L-5.2 -6.2L0 -13.6L5.2 -6.2L9.2 -11.4L10.6 -4Q0 -2 -10.6 -4Z", "url(#ck40g)", ' stroke="#a8681a" stroke-width=".4" stroke-linejoin="round"') +
        P("M-9.2 -11.4L-7.8 -5.4L-6.6 -5.9ZM0 -13.6L.9 -5.3L1.8 -5.5Z", "#fff6c0", ' opacity=".7"') +
        C(-9.2, -12, 1.2, "#ffe27a") + C(0, -14.4, 1.4, "#ffe27a") + C(9.2, -12, 1.2, "#ffe27a") +
        P("M-10.6 -4Q0 -2 10.6 -4L10.6 0Q0 2.4 -10.6 0Z", "url(#ck40g)", ' stroke="#a8681a" stroke-width=".4"') +
        L("M-10 -3.2Q0 -1.2 10 -3.2", "#fff6c0", 0.6, ' opacity=".8"') +
        `<g class="rdfgm">${gem(-6.2, -1.2, 1.25, "#2f7aff")}${gem(0, -0.8, 1.45, "#ff3a52")}${gem(6.2, -1.2, 1.25, "#2f7aff")}</g>` +
        `</g></g>` +
        `<ellipse class="rdfsh" cx="55" cy="22.6" rx="9" ry="2.2" fill="#fff" opacity=".5" transform="rotate(-32 55 22.6)"/>` +
        shine("ck40c", C(66, 40, 25, "#000")) +
        spark(5, 64, 40, 44, 30, 40)
      );
    };
    // 41 Fraisinette (avec nœud rose)
    D.ck41 = () =>
      `<defs>${lg("ck41g", [[0, "#ff4a5a"], [1, "#c81a2e"]])}</defs>` +
      leaf(34, 40, 0.9, 150, "#3aa84a") +
      leaf(34, 40, 0.9, 210, "#4ab85a") +
      leaf(36, 40, 0.8, 180, "#2a9a3a") +
      P("M34 40q4 -20 30 -22q24 0 30 22q-8 18 -30 22q-24 -2 -30 -22z", "url(#ck41g)") +
      scat(22, 62, 40, 24, 16, 41, (x, y) => El(x, y, 0.9, 1.4, "#ffd84a")) +
      El(56, 28, 10, 3, "#fff", 0.45, -12) +
      P("M70 16q-10 -8 -12 0q2 6 12 2zM74 16q10 -8 12 0q-2 6 -12 2z", "#ff8ac0") +
      C(72, 17, 2.6, "#f05aa0") +
      eye(84, 36, 3);
    // 42 Carotte
    D.ck42 = () =>
      [-14, -6, 2, 10].map((a, i) => leaf(24, 40, 0.9, 180 + a * 2, i % 2 ? "#4aae4a" : "#3a9a3a")).join("") +
      P("M24 40q2 -14 20 -14q30 0 56 14q-26 14 -56 14q-18 0 -20 -14z", "#f4862a") +
      [36, 46, 56, 66, 76, 86].map((x, i) => L(`M${x} ${32 + i * 0.6}q2 3 6 2`, "#c8601a", 1.2)).join("") +
      L("M30 36q30 -6 60 2", "#ffb878", 1.2, ' opacity=".7"') +
      eye(84, 38, 3);
    // 43 Melon d'eau
    D.ck43 = () =>
      `<defs>${cp("ck43c", El(58, 40, 34, 22, "#000"))}</defs>` +
      tail(26, 40, "#3a8a3a") +
      El(58, 40, 34, 22, "#5ab84a") +
      `<g clip-path="url(#ck43c)">${[30, 42, 54, 66, 78].map((x) => L(`M${x} 14q-4 26 0 52`, "#2a6a2a", 4)).join("")}</g>` +
      P("M80 40l14 -8a22 22 0 0 1 0 16z", "#ff5a6a") +
      P("M80 40l14 -8", "none", ' stroke="#f8ffe8" stroke-width="1.6"') +
      C(88, 38, 0.9, "#1a1a1a") +
      C(90, 42, 0.9, "#1a1a1a") +
      eye(80, 30, 3);
    // 44 Bleueto
    D.ck44 = () =>
      `<defs>${rg("ck44g", [[0, "#8a8ae8"], [0.8, "#4a3a9a"], [1, "#3a2a7a"]], 0.4, 0.35)}</defs>` +
      tail(40, 42, "#5a4aa8", 12, 9) +
      C(62, 42, 20, "url(#ck44g)") +
      scat(16, 62, 42, 16, 16, 44, (x, y) => C(x, y, 0.8, "#c8d0ff", 0.6)) +
      P("M80 40l3 -5 2 4 3 -4 1 5z", "#2a1a5a") +
      El(56, 32, 6, 2.4, "#fff", 0.35, -25) +
      eye(72, 38, 2.8);
    // 45 Popomme
    D.ck45 = () =>
      `<defs>${rg("ck45g", [[0, "#c8f070"], [1, "#6ab83a"]], 0.4, 0.35)}</defs>` +
      tail(34, 42, "#6ab83a") +
      P("M62 18q-26 -4 -28 22q2 24 28 22q26 2 28 -22q-2 -26 -28 -22z", "url(#ck45g)") +
      R(60, 10, 3, 10, 1.5, "#7a4a22") +
      leaf(62, 14, 0.8, -30, "#4aae4a", "#2a7a2a") +
      El(72, 46, 8, 6, "#ff5a4a", 0.5) +
      El(50, 30, 6, 3, "#fff", 0.5, -30) +
      eye(78, 34, 3);
    // 46 Bosses poissonnée (petits pois)
    D.ck46 = () =>
      tail(26, 40, "#4a9a3a") +
      P("M24 40q10 -18 36 -18q30 0 38 18q-8 18 -38 18q-26 0 -36 -18z", "#5aae4a") +
      [42, 58, 74].map((x) => C(x, 36, 7.5, "#8ad860") + C(x - 2, 33, 2.4, "#c8f8a0")).join("") +
      L("M26 42q34 12 70 0", "#3a8a2a", 1.6) +
      P("M96 40q6 -4 8 2q-4 -2 -8 -2z", "#3a8a2a") +
      eye(88, 44, 2.8);
    // 49 Abribri
    D.ck49 = () =>
      `<defs>${rg("ck49g", [[0, "#ffd08a"], [1, "#f08a2a"]], 0.4, 0.4)}</defs>` +
      tail(32, 40, "#f0902a") +
      C(62, 40, 26, "url(#ck49g)") +
      El(72, 48, 9, 7, "#ff7a6a", 0.45) +
      L("M62 14q-8 26 0 52", "#d8701a", 1.6, ' opacity=".7"') +
      scat(30, 62, 40, 22, 22, 49, (x, y) => C(x, y, 0.5, "#fff2d8", 0.7)) +
      eye(80, 34);
    // 50 Kiki (kiwi)
    D.ck50 = () => {
      let s = "";
      for (let i = 0; i < 14; i++) {
        const a = (i * Math.PI) / 7;
        s += El(60 + 11 * Math.cos(a) * 1.4, 40 + 11 * Math.sin(a), 1.1, 0.6, "#1a1a10", null, (a * 180) / Math.PI);
      }
      return (
        tail(28, 40, "#8a6a3a") +
        El(60, 40, 34, 22, "#8a6a3a") +
        scat(24, 60, 40, 32, 20, 50, (x, y) => C(x, y, 0.6, "#b8986a")) +
        El(60, 40, 29, 17, "#6ac83a") +
        El(60, 40, 22, 12, "#8ad84a") +
        s +
        El(60, 40, 9, 4, "#f0f8d8") +
        eye(84, 32, 3)
      );
    };
    // 51 Auberger
    D.ck51 = () =>
      `<defs>${lg("ck51g", [[0, "#8a3ac8"], [1, "#4a1a6a"]])}</defs>` +
      tail(22, 42, "#5a2a7a") +
      P("M22 42q4 -20 34 -18q28 2 32 18q-6 16 -32 18q-30 0 -34 -18z", "url(#ck51g)") +
      El(48, 32, 16, 3.4, "#d8a8ff", 0.5, -6) +
      P("M76 26l6 -6 2 6 6 -4 -2 7 8 2 -8 4 4 6 -8 -2 -2 6 -4 -6z", "#3a8a2a") +
      eye(84, 40, 3);
    // 52 Meilleur fruit (framboise)
    D.ck52 = () => {
      let s = "";
      for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - (j === 0 || j === 3 ? 1 : 0); i++) {
        const x = 40 + i * 8 + (j % 2) * 4,
          y = 28 + j * 8;
        s += C(x, y, 5, j % 2 ? "#e83a6a" : "#f04a7a") + C(x - 1.4, y - 1.6, 1.3, "#ffb0c8");
      }
      return tail(34, 40, "#d8305a") + s + leaf(80, 22, 0.7, -40, "#3aa84a") + leaf(80, 22, 0.6, 20, "#4ab85a") + eye(84, 36, 3);
    };
    // 53 Avocados
    D.ck53 = () =>
      tail(26, 40, "#2a5a2a") +
      P("M24 40q2 -22 34 -22q36 0 40 22q-4 22 -40 22q-32 0 -34 -22z", "#2f5a24") +
      scat(30, 60, 40, 34, 20, 53, (x, y) => C(x, y, 0.9, "#24481c")) +
      P("M30 40q2 -16 28 -16q30 0 34 16q-4 16 -34 16q-26 0 -28 -16z", "#c8e88a") +
      P("M30 40q2 -16 28 -16q30 0 34 16", "none", ' stroke="#9ad060" stroke-width="2"') +
      C(56, 42, 10, "#8a5a2a") +
      El(53, 38, 4, 2, "#c8946a", 0.8) +
      eye(84, 36, 3);
    // 55 Baboum (grenade)
    D.ck55 = () =>
      tail(32, 40, "#a8182a") +
      C(62, 40, 26, "#b81e30") +
      P("M84 30l4 -8 2 6 4 -6 0 8 4 -2z", "#8a1222") +
      P("M48 40q4 -14 16 -14q14 2 14 14q-2 14 -14 16q-14 -2 -16 -16z", "#fff0e0") +
      scat(16, 63, 41, 12, 12, 55, (x, y) => P(`M${x.toFixed(1)} ${(y - 2).toFixed(1)}l1.8 1.2v2l-1.8 1.2l-1.8 -1.2v-2z`, "#e8204a") + C(x - 0.5, y - 0.6, 0.5, "#ffb0c0")) +
      El(50, 24, 8, 2.4, "#ff8a9a", 0.5, -20) +
      eye(82, 36, 3);
    // 56 Carambolage
    D.ck56 = () =>
      `<defs>${lg("ck56g", [[0, "#fff28a"], [1, "#e8c020"]])}</defs>` +
      tail(26, 40, "#f0d040", 14, 11, ' opacity=".9"') +
      P("M26 40l14 -18h34l20 18l-20 18h-34z", "url(#ck56g)", ' opacity=".9"') +
      L("M40 22l8 18l-8 18M74 22l-6 18l6 18M30 40h64", "#c8a010", 1.2) +
      P("M58 30l2.4 5 5.4 .6 -4 3.6 1.2 5.4 -5 -2.8 -5 2.8 1.2 -5.4 -4 -3.6 5.4 -.6z", "#fffbd0") +
      eye(84, 36, 3);
    // 57 Poisson du dragon
    D.ck57 = () =>
      tail(26, 40, "#e83a8a") +
      [[34, 22], [48, 16], [62, 14], [76, 16], [40, 60], [56, 64], [72, 62]].map(([x, y]) => P(`M${x} ${y + (y < 40 ? 6 : -6)}q2 ${y < 40 ? -8 : 8} 8 ${y < 40 ? -6 : 6}q-2 ${y < 40 ? 4 : -4} 0 ${y < 40 ? 8 : -8}z`, "#7ac83a")).join("") +
      El(60, 40, 34, 22, "#f0408a") +
      El(60, 42, 20, 12, "#fffaf2") +
      scat(16, 60, 42, 17, 10, 57, (x, y) => El(x, y, 0.9, 0.6, "#1a1a1a")) +
      eye(84, 34, 3);
    // 59 Citrouillette
    D.ck59 = () => {
      const s = El(62, 40, 32, 24, "#000");
      return (
        `<defs>${rg("ck59e", [[0, "#ffe890"], [1, "#ffb020", 0]])}</defs>` +
        tail(30, 40, "#d8701a") +
        [[48, 14], [56, 18], [68, 18], [76, 14]].map(([x, rx]) => El(x, 40, rx, 24, "#f08a2a")).join("") +
        El(62, 40, 10, 24, "#f8a040") +
        L("M48 18q-4 22 0 44M76 18q4 22 0 44M56 17q-2 23 0 46M68 17q2 23 0 46", "#c8601a", 1) +
        P("M60 16q-2 -8 4 -12q2 2 -1 4q-1 4 1 8z", "#5a7a2a") +
        C(84, 36, 8, "url(#ck59e)") +
        shine("ck59c", s) +
        eye(84, 36, 3.4, "#7a3a0a")
      );
    };
    // 60 La corne d'avondance
    D.ck60 = () => {
      const s = P("M20 40q10 -30 50 -28q30 4 32 28q-2 24 -32 28q-40 2 -50 -28z", "#000");
      return (
        `<defs>${rg("ck60h", [[0, "#c8ff9a", 0.6], [1, "#7ae85a", 0]])}${lg("ck60g", [[0, "#7ad85a"], [1, "#2f8a3a"]])}</defs>` +
        El(60, 40, 56, 38, "url(#ck60h)") +
        P("M22 40l-16 -16q6 16 0 32z", "#4aa84a") +
        P("M20 40q10 -30 50 -28q30 4 32 28q-2 24 -32 28q-40 2 -50 -28z", "url(#ck60g)") +
        scat(12, 58, 40, 34, 22, 60, (x, y, i, r) => leaf(x, y, 0.5, r() * 360, "#3a9a3a")) +
        `<g class="pcch">${C(44, 36, 6, "#ff5a4a")}${C(60, 28, 5, "#ffb030")}${C(70, 50, 6, "#9a5ad8")}${C(52, 52, 4.5, "#ffd84a")}${C(78, 36, 4, "#ff7a9a")}</g>` +
        [[66, 46], [69, 50], [72, 46]].map(([x, y]) => C(x, y, 2, "#7a3ab8")).join("") +
        El(42, 33, 2, 1, "#fff", 0.7) +
        shine("ck60c", s) +
        spark(4, 60, 40, 34, 20, 61) +
        eye(90, 36, 3.4)
      );
    };
    // 66 Spaghettito
    D.ck66 = () =>
      `<defs>${cp("ck66c", El(60, 40, 34, 22, "#000"))}</defs>` +
      tail(26, 40, "#f0d070") +
      El(60, 40, 34, 22, "#f6dc80") +
      `<g clip-path="url(#ck66c)">${[16, 22, 28, 34, 40, 46, 52, 58, 64].map((y, i) => L(`M20 ${y}q8 ${i % 2 ? 6 : -6} 16 0t16 0t16 0t16 0t16 0`, i % 2 ? "#e8c050" : "#fff0a8", 2)).join("")}` +
      scat(10, 60, 40, 28, 18, 66, (x, y, i, r) => El(x, y, 4 + r() * 2, 2.6, "#d8301a", 0.9, r() * 180)) +
      `</g>` +
      C(70, 16, 8, "#7a3a1a") +
      scat(10, 70, 16, 6, 6, 67, (x, y) => C(x, y, 0.9, "#a8582a")) +
      leaf(72, 9, 0.4, -20, "#3aa84a") +
      eye(84, 38);
    // 72 Pizza Yolo
    D.ck72 = () =>
      P("M28 30q-6 6 -10 4q2 10 -2 16q8 -2 12 6z", "#ffd84a") +
      P("M24 22q4 -2 6 4l2 30q-2 6 -8 4q-4 -18 0 -38z", "#d8943a") +
      P("M28 22l72 18l-72 20z", "#ffcc3a") +
      P("M28 22l72 18l-72 20z", "none", ' stroke="#e8a828" stroke-width="1.4"') +
      [[42, 32], [58, 42], [44, 50], [70, 38], [36, 40]].map(([x, y]) => C(x, y, 4, "#c8281a") + C(x - 1, y - 1, 0.9, "#ff8a6a")).join("") +
      P("M50 58q2 8 0 12q-2 -4 0 -12zM66 52q1.6 6 0 10q-1.6 -4 0 -10z", "#ffcc3a") +
      eye(84, 40, 3);
    // 76 Makiki
    D.ck76 = () =>
      P("M26 40l-18 -14v28z", "#2a3a2a") +
      El(62, 40, 36, 26, "#1e2a1e") +
      El(62, 40, 30, 21, "#fbfaf4") +
      scat(18, 62, 40, 27, 18, 76, (x, y, i, r) => El(x, y, 1.6, 0.9, "#ece8d8", null, r() * 180)) +
      El(62, 40, 13, 9, "#f48a6a") +
      L("M54 37q8 -4 16 0M54 43q8 4 16 0", "#ffc0a8", 1.5) +
      El(66, 44, 4, 3, "#7ad08a") +
      eye(88, 32);
    // 77 Ramène-poisson (ramen)
    D.ck77 = () =>
      L("M30 34q-6 -6 -14 -2t-10 -4M30 40q-8 0 -14 4t-10 0M30 46q-6 6 -14 4t-10 4", "#f4dc7a", 2.4) +
      P("M26 36h70q-2 26 -35 26q-33 0 -35 -26z", "#e84a3a") +
      L("M30 44h62M33 50h56", "#fff4e8", 1.4) +
      L("M38 47l4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3 4 3 4 -3", "#fff4e8", 0.8) +
      El(61, 36, 35, 6, "#f0b84a") +
      L("M36 36q4 -3 8 0t8 0t8 0", "#fff0a8", 1.4) +
      leaf(46, 33, 0.5, -10, "#3aa84a") +
      C(82, 32, 6.5, "#fffaf0") +
      C(82, 32, 3.4, "#ffa020") +
      C(83, 32, 1.4, "#2a1a10") +
      `<g class="pcst">${L("M52 26q-4 -6 0 -12M64 24q-4 -6 0 -12", "#fff", 1.6, ' opacity=".6"')}</g>`;
    // 79 Poutine
    D.ck79 = () => {
      const s = El(60, 42, 34, 22, "#000");
      let f = "";
      const r = rnd(79);
      for (let i = 0; i < 16; i++) f += R(28 + r() * 58, 24 + r() * 32, 18, 5, 2, i % 2 ? "#f6c84a" : "#e8b030", ` transform="rotate(${Math.round(r() * 80 - 40)} ${40 + i * 3} ${38})"`);
      return (
        `<defs>${cp("ck79k", El(60, 42, 34, 22, "#000"))}</defs>` +
        tail(28, 42, "#e8b030") +
        El(60, 42, 34, 22, "#e8b030") +
        `<g clip-path="url(#ck79k)">${f}</g>` +
        scat(8, 60, 44, 24, 12, 80, (x, y, i, r) => El(x, y, 3.4, 2.6, "#fffaf0", null, r() * 90)) +
        P("M30 32q10 -14 30 -12q24 -2 30 12q-4 6 -6 2q-4 8 -8 2q-4 6 -8 0q-4 6 -8 0q-4 6 -8 2q-4 6 -8 0q-4 4 -8 2z", "#7a3a1a") +
        L("M38 26q20 -6 42 0", "#b8683a", 1.4) +
        shine("ck79c", s) +
        eye(86, 38)
      );
    };
    // 80 Paella
    D.ck80 = () => {
      const s = C(60, 40, 28, "#000");
      return (
        tail(32, 40, "#3a3a3a", 18, 6) +
        C(60, 40, 29, "#2a2a2a") +
        C(60, 40, 26, "#f2b42a") +
        scat(50, 60, 40, 23, 23, 81, (x, y, i, r) => El(x, y, 1.3, 0.7, i % 4 ? "#ffd860" : "#e89a20", null, r() * 180)) +
        [[46, 30], [70, 50], [50, 52]].map(([x, y], i) => El(x, y, 6, 3.2, "#1a2a4a", null, i * 40) + El(x, y, 4, 1.8, "#ff9a5a", null, i * 40)).join("") +
        [[70, 30], [42, 44], [62, 58]].map(([x, y]) => L(`M${x - 4} ${y}a4.5 4.5 0 1 1 6 4`, "#ff7a5a", 3) + L(`M${x - 4} ${y}a4.5 4.5 0 1 1 6 4`, "#ffd0c0", 0.8)).join("") +
        leaf(58, 40, 0.4, 20, "#3aa84a") +
        P("M84 52l12 10q-8 4 -14 -4z", "#ffe85a") +
        P("M84 52l12 10", "none", ' stroke="#fff8c0" stroke-width="1.2"') +
        shine("ck80c", s) +
        eye(80, 32)
      );
    };
    // 82 Guimauve
    D.ck82 = () =>
      tail(34, 40, "#f8c8d8", 14, 10) +
      R(34, 20, 52, 40, 16, "#ffd8e6") +
      R(38, 22, 30, 8, 4, "#fff", ' opacity=".55"') +
      scat(30, 60, 40, 24, 18, 82, (x, y) => C(x, y, 0.6, "#fff")) +
      eye(78, 36, 3);
    // 83 Jujube
    D.ck83 = () =>
      tail(32, 42, "#3ac86a", 14, 11, ' opacity=".8"') +
      P("M32 42q4 -22 28 -22q26 0 30 22q-4 20 -30 20q-24 0 -28 -20z", "#e8304a", ' opacity=".82"') +
      P("M40 44q4 -14 20 -14q14 0 20 10", "none", ' stroke="#ff8a9a" stroke-width="3" opacity=".7"') +
      El(50, 30, 8, 3, "#fff", 0.75, -20) +
      scat(24, 60, 42, 26, 18, 83, (x, y) => R(+x.toFixed(1), +y.toFixed(1), 1.4, 1.4, 0.2, "#fff", ' opacity=".8"')) +
      eye(80, 38, 3);
    // 84 Réglisser
    D.ck84 = () =>
      tail(18, 40, "#1a1414", 12, 8) +
      R(18, 32, 82, 16, 8, "#1e1818") +
      [24, 32, 40, 48, 56, 64, 72, 80, 88].map((x) => L(`M${x} 46l6 -12`, "#5a4a4a", 1.4)).join("") +
      L("M24 35h70", "#8a7a7a", 1, ' opacity=".7"') +
      eye(92, 38, 2.8);
    // 85 Popcorn
    D.ck85 = () =>
      tail(30, 40, "#fff4d0") +
      scat(16, 60, 40, 28, 16, 85, (x, y, i, r) => C(x, y, 5 + r() * 3, "#fffaf0") + C(x + 2, y + 2, 2.4, i % 3 ? "#ffe8a0" : "#f8d060") + C(x - 2, y - 2, 1.4, "#fff")) +
      eye(86, 36, 3);
    // 86 Citron d'eau (limonade)
    D.ck86 = () =>
      `<defs>${cp("ck86c", El(60, 40, 32, 21, "#000"))}</defs>` +
      `<g transform="translate(24 40) rotate(-20)">${C(0, 0, 10, "#fff6c8")}${C(0, 0, 8.4, "#f6dc4a")}${L("M0 0L8 0M0 0L4 7M0 0L-4 7M0 0L-8 0M0 0L-4 -7M0 0L4 -7", "#fff6c8", 1)}</g>` +
      El(60, 40, 32, 21, "#fff6a0", 0.75) +
      `<g clip-path="url(#ck86c)">${scat(12, 60, 46, 26, 14, 86, (x, y, i) => `<circle class="pcbu" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${1 + (i % 3) * 0.6}" fill="#fff" style="animation-delay:${(-i * 0.4).toFixed(1)}s"/>`)}</g>` +
      El(60, 40, 32, 21, "none").replace("/>", ' stroke="#f0d84a" stroke-width="1.6"/>') +
      El(50, 28, 10, 3, "#fff", 0.7) +
      eye(82, 36, 3);
    // 87 Café un sucre un lait
    D.ck87 = () =>
      `<defs>${rg("ck87g", [[0, "#d8a878"], [1, "#8a5a32"]])}</defs>` +
      tail(28, 40, "#7a4a2a") +
      El(60, 40, 34, 22, "url(#ck87g)") +
      El(58, 38, 18, 12, "#f2dcc0") +
      P("M58 44q-10 -8 -6 -12q4 -3 6 1q2 -4 6 -1q4 4 -6 12z", "#a8703a") +
      L("M44 30q14 8 28 0", "#fff4e8", 1, ' opacity=".7"') +
      eye(84, 36);
    // 88-: voir réels ; 89 Crème glacée délicieuse
    D.ck89 = () => {
      let g = "";
      for (let i = 0; i < 4; i++) g += L(`M${12 + i * 4} ${30 + i * 2}l${6} ${20 - i * 4}`, "#b8782a", 0.8) + L(`M${8 + i * 2} ${36 + i * 4}l${20} ${-2}`, "#b8782a", 0.8);
      return (
        P("M38 30l-30 10l30 10z", "#e8b060") +
        g +
        C(46, 40, 12, "#fff4dc") +
        C(64, 40, 12, "#ffb0c8") +
        C(82, 40, 11, "#b8e8a0") +
        L("M36 48q4 4 8 0t8 0M54 48q4 4 8 0t8 0M72 47q4 4 8 0t6 0", "#fff", 1.6, ' opacity=".7"') +
        scat(5, 64, 38, 8, 8, 89, (x, y) => C(x, y, 0.8, "#d8285a")) +
        scat(5, 82, 38, 7, 7, 90, (x, y) => C(x, y, 0.8, "#4a8a2a")) +
        eye(86, 36, 3)
      );
    };
    // 90 Caramalo
    D.ck90 = () =>
      `<defs>${lg("ck90g", [[0, "#ffe08a"], [1, "#f0b440"]])}</defs>` +
      tail(30, 42, "#f0b440") +
      P("M36 26h48q6 0 8 6l4 22q0 6 -6 6h-60q-6 0 -6 -6l4 -22q2 -6 8 -6z", "url(#ck90g)") +
      P("M36 26h48q6 0 8 6v4q-4 4 -6 0q-2 10 -6 2q-4 6 -6 0q-4 8 -8 0q-4 6 -6 0q-4 10 -8 0q-4 6 -6 0q-2 6 -6 2q-2 -4 -6 -2v-6q2 -6 8 -6z", "#a8501a") +
      El(52, 28, 12, 1.6, "#ffb070", 0.8) +
      eye(84, 44, 3);
    // 91 Barbe à mon père
    D.ck91 = () =>
      tail(30, 40, "#bfe0ff", 14, 11, ' opacity=".8"') +
      scat(22, 60, 40, 28, 18, 91, (x, y, i, r) => C(x, y, 6 + r() * 4, i % 2 ? "#ffc8e0" : "#c8e4ff", 0.85)) +
      L("M30 24q-4 -4 -2 -8M90 30q6 -2 8 -6M88 56q6 2 8 6M36 58q-4 4 -2 8", "#ffd8ea", 1, ' opacity=".8"') +
      eye(84, 36, 3);
    // 92 Tire d'érable
    D.ck92 = () =>
      `<defs>${lg("ck92g", [[0, "#f6b450"], [1, "#b8601a"]])}</defs>` +
      tail(28, 42, "#c8701e", 14, 10, ' opacity=".9"') +
      P("M60 14l6 10 8 -4 -2 10 10 -2 -4 8 12 6 -12 6 4 8 -10 -2 2 10 -8 -4 -6 10 -6 -10 -8 4 2 -10 -10 2 4 -8 -12 -6 12 -6 -4 -8 10 2 -2 -10 8 4z", "url(#ck92g)", ' opacity=".9"') +
      L("M60 66V40M60 44l-12 -8M60 44l12 -8", "#8a4010", 1) +
      El(52, 30, 6, 2.4, "#fff", 0.6, -30) +
      eye(78, 38, 3);
    // 93 Matcha
    D.ck93 = () =>
      `<defs>${cp("ck93c", El(60, 42, 34, 20, "#000"))}</defs>` +
      tail(26, 42, "#5a9a3a") +
      El(60, 42, 34, 20, "#7ab84a") +
      scat(30, 60, 46, 30, 14, 93, (x, y) => C(x, y, 0.6, "#a8d878", 0.8)) +
      `<g clip-path="url(#ck93c)">${P("M24 34q8 -10 18 -6t18 -4t18 4t18 0v-8h-72z", "#d8f0a8")}${[36, 44, 52, 60, 68, 76, 84].map((x) => L(`M60 60L${x} 46`, "#5a8a2a", 0.8, ' opacity=".6"')).join("")}</g>` +
      eye(84, 38, 3);
    // 94 Coupe glacée
    D.ck94 = () =>
      P("M32 40l-20 -10v20z", "#d8eaf8", ' opacity=".8"') +
      P("M34 26h56l-10 30h-36z", "#e8f4ff", ' opacity=".6"') +
      C(48, 28, 9, "#fff4dc") +
      C(62, 26, 9, "#ffb0c8") +
      C(76, 28, 9, "#7a4a2a") +
      P("M40 34q2 8 4 2t6 6t6 -4t6 8t6 -6t6 4t6 -4v-6h-40z", "#5a2a14") +
      R(36, 38, 50, 8, 2, "#ffe8a8", ' opacity=".8"') +
      R(40, 46, 42, 8, 2, "#ff8ab0", ' opacity=".8"') +
      P("M34 26h56l-10 30h-36z", "none", ' stroke="#bcd8f0" stroke-width="1.6"') +
      C(64, 14, 4.5, "#d8102a") +
      L("M64 10q2 -6 6 -8", "#3a7a2a", 1.2) +
      C(62.6, 12.6, 1.2, "#ff8a9a") +
      eye(84, 32, 3);
    // 95 Crêpe d'Atlantique
    D.ck95 = () =>
      `<defs>${lg("ck95g", [[0, "#f8d488"], [1, "#e0a448"]])}</defs>` +
      tail(26, 40, "#e8b458") +
      P("M26 40l68 -20q6 20 0 40z", "url(#ck95g)") +
      L("M26 40l68 -10M26 40l68 0M26 40l68 10", "#c8883a", 1) +
      scat(20, 70, 40, 18, 12, 95, (x, y) => C(x, y, 1, "#c8843a", 0.7)) +
      L("M40 32q6 6 12 0t12 2t12 -2t12 4", "#4a2614", 1.6) +
      eye(86, 36, 3);
    // 96 Brûlage (crème brûlée)
    D.ck96 = () =>
      `<defs>${lg("ck96g", [[0, "#e8902a"], [1, "#a8501a"]])}</defs>` +
      tail(28, 40, "#d8801e") +
      El(60, 40, 34, 22, "#fff0c8") +
      P("M26 38q2 -20 34 -20q32 0 34 20q-34 -6 -68 0z", "url(#ck96g)") +
      L("M36 28l8 4 6 -6 4 6 10 -4 6 6 10 -4", "#6a2a0a", 0.9) +
      El(52, 24, 10, 2, "#ffd8a0", 0.8) +
      scat(16, 60, 48, 26, 8, 96, (x, y) => C(x, y, 0.7, "#2a1a10", 0.8)) +
      eye(84, 40, 3);
    // 97 Perlettes (thé aux perles)
    D.ck97 = () =>
      R(56, 4, 6, 26, 2, "#ff6a8a", ' transform="rotate(14 59 17)"') +
      L("M57 10l5 -2M57 16l5 -2M57 22l5 -2", "#fff", 1.6, ' transform="rotate(14 59 17)"') +
      tail(28, 42, "#b88ad8", 14, 10, ' opacity=".85"') +
      P("M30 42q4 -18 30 -18q26 0 30 18q-4 18 -30 20q-26 -2 -30 -20z", "#c8a0e8", ' opacity=".82"') +
      P("M32 44q28 6 56 0q-6 16 -28 18q-22 -2 -28 -18z", "#8a5ab8", ' opacity=".6"') +
      [[42, 52], [50, 56], [58, 54], [66, 57], [74, 52], [54, 48], [64, 49]].map(([x, y]) => C(x, y, 3, "#1a1018") + C(x - 0.9, y - 0.9, 0.8, "#6a5a6a")).join("") +
      El(48, 32, 8, 2.4, "#fff", 0.6) +
      eye(82, 38, 3);
    // 98 Bonbon des chocolats
    D.ck98 = () => {
      const s = P("M28 40q4 -20 32 -20q28 0 32 20q-4 20 -32 20q-28 0 -32 -20z", "#000");
      return (
        `<defs>${lg("ck98g", [[0, "#6a3a20"], [1, "#2a140a"]])}</defs>` +
        tail(28, 40, "#3a1e10") +
        P("M28 40q4 -20 32 -20q28 0 32 20q-4 20 -32 20q-28 0 -32 -20z", "url(#ck98g)") +
        L("M36 30q24 -8 48 0M34 40h52M36 50q24 8 48 0", "#8a5a3a", 1.2) +
        P("M50 40q4 -8 10 -6q6 -2 10 6q-4 10 -10 12q-6 -2 -10 -12z", "#c88a4a") +
        L("M54 38q6 -4 12 0", "#e8b878", 1) +
        P("M70 26l4 -2 3 2 -1 3 -4 1z", "#ffd84a") +
        P("M42 48l3 -1 2 2 -2 2 -3 -1z", "#ffd84a") +
        El(46, 28, 8, 2, "#fff", 0.35, -10) +
        shine("ck98c", s) +
        eye(84, 36, 3.4)
      );
    };
    // 99 Fontaine appétissante
    D.ck99 = () => {
      const s = El(60, 40, 34, 22, "#000");
      return (
        `<defs>${lg("ck99g", [[0, "#8a4a26"], [1, "#4a2412"]])}${cp("ck99k", El(60, 40, 34, 22, "#000"))}</defs>` +
        tail(26, 40, "#5a2e16") +
        El(60, 40, 34, 22, "url(#ck99g)") +
        `<g clip-path="url(#ck99k)">${[34, 44, 54, 64, 74, 84].map((x, i) => `<path class="pcfo" d="M${x} 16q-3 12 0 24t0 26" stroke="#a8683a" stroke-width="3" fill="none" stroke-dasharray="6 8" style="animation-delay:${-i * 0.3}s"/>`).join("")}</g>` +
        P("M30 30q8 -12 30 -12q22 0 30 12q-4 4 -6 0q-2 6 -6 2q-4 6 -6 0q-4 6 -8 0q-4 6 -6 0q-4 4 -6 0q-4 6 -6 0q-4 4 -6 0q-2 4 -6 -2z", "#6a3418") +
        `<g transform="translate(46 62)">${P("M0 0q-4 6 0 10q4 -4 0 -10z", "#e8304a")}${C(0, 6, 0.6, "#ffd84a")}${C(-1, 8, 0.6, "#ffd84a")}</g>` +
        `<g transform="translate(70 64)">${El(0, 2, 4, 3, "#fff2b0")}${C(0, 2, 1.2, "#e8d080")}</g>` +
        L("M46 58v4M70 58v4", "#c8c8d0", 1) +
        shine("ck99c", s) +
        eye(84, 36, 3.4)
      );
    };
    // 100 La sculpture du chef
    D.ck100 = () => {
      const s = El(60, 40, 36, 20, "#000");
      return (
        `<defs>${lg("ck100g", [[0, "#ffd0a0", 0.9], [0.5, "#ff9ac8", 0.8], [1, "#9a8aff", 0.85]], 0).replace('x2="1" y2="0"', 'x2="1" y2="1"')}</defs>` +
        P("M26 40q-14 -24 -20 -20q8 20 0 40q6 4 20 -20z", "#ffb0d8", ' opacity=".8"') +
        P("M50 22q4 -18 18 -16q-4 10 -6 18z", "#ffc8a0", ' opacity=".85"') +
        P("M58 58q2 14 14 14q-4 -8 -4 -16z", "#b8a8ff", ' opacity=".85"') +
        El(60, 40, 36, 20, "url(#ck100g)") +
        L("M38 40q22 -12 46 0", "#fff", 1.4, ' opacity=".7"') +
        L("M34 46q14 6 30 4", "#fff", 0.8, ' opacity=".5"') +
        shine("ck100c", s) +
        spark(5, 60, 38, 34, 22, 100) +
        eye(84, 36, 3.6, "#3a2a4a")
      );
    };

    /* ---------- enregistrement ---------- */
    const K = {};
    Object.keys(D).forEach((id) => {
      FSH["ck_" + id] = function () {
        return K[id] || (K[id] = `<g transform="translate(0 -3) scale(.7)">${D[id]()}</g>`);
      };
    });
    const Z = (id, r, n, b, f, sz, x) => {
      const o = { id: id, r: r, n: n, b: b, f: f, sz: sz, sh: D[id] ? "ck_" + id : "mx", wd: 4 };
      for (const k in x || {}) o[k] = x[k];
      return o;
    };
    // poissons réels (FSH.mx = corps procédural + barres/taches)
    const W = (id, r, n, b, f, sz, x) => Z(id, r, n, b, f, sz, Object.assign({ pat: ["sh"] }, x));
    const N = [
      // Boulangerie et pâtisserie
      Z("ck01", "c", "Oui oui baguette", "#e8a848", "#c98a2e", 1.05),
      Z("ck02", "c", "Pain laiteux", "#e8a040", "#fff6e2", 0.95),
      Z("ck03", "c", "Croissant français", "#e8a840", "#c98a2e", 1),
      Z("ck04", "c", "Mie pan zu zu zu", "#fbefd6", "#b06a24", 0.95),
      Z("ck05", "c", "Cookie farcie", "#e0a858", "#4a2614", 0.95),
      Z("ck06", "c", "Raisintine", "#e8b058", "#5a2a3a", 0.95),
      Z("ck07", "c", "Pain aux céréales", "#8a5426", "#f4e4c0", 1),
      Z("ck08", "u", "Chocolatine", "#e8a840", "#4a2614", 1.1),
      Z("ck09", "u", "Madeleine", "#e8b45a", "#c4843a", 1.05),
      Z("ck10", "u", "Gaufre au sirop d’érable", "#e8b860", "#c86a10", 1.1),
      Z("ck11", "u", "Bon Beignet", "#d8944a", "#f49ac0", 1.05),
      Z("ck12", "u", "Brioche des marais", "#e8a840", "#d8902a", 1.1),
      Z("ck13", "u", "Éclair chocolaté", "#f2dca8", "#5a2e16", 1.1),
      Z("ck14", "r", "Tartaufruits", "#e84a5a", "#c8863a", 1.2),
      Z("ck15", "r", "Macron", "#d8c4f8", "#7a4a9a", 1.15),
      Z("ck16", "r", "Mille-et-une-feuille", "#fff4dc", "#e8b05a", 1.2),
      Z("ck17", "r", "Mr. Puffs", "#e8a840", "#c86a10", 1.25),
      Z("ck18", "e", "Parisien", "#d8944a", "#c89a6a", 1.35),
      Z("ck19", "e", "Galette des rois", "#f2b84a", "#ffd36b", 1.35),
      Z("ck20", "e", "Gâteau glouton", "#ffd8e8", "#f4a8c8", 1.45),
      // Crèmerie et fromages
      Z("ck21", "c", "Fromage à trous", "#f6dc6a", "#e0b83a", 1),
      Z("ck22", "c", "Camemberto", "#fbf6ea", "#e2ded4", 1),
      Z("ck23", "c", "Yogourt du fleuve", "#ffffff", "#aab4c4", 0.9),
      Z("ck24", "c", "Beurré", "#fff0a0", "#f0d870", 0.95),
      Z("ck25", "c", "Cheddarino", "#f49a3a", "#d8781a", 0.95),
      Z("ck26", "c", "Mozzarino", "#fbfbf6", "#3a9a3a", 0.9),
      Z("ck27", "c", "Crème chantonneuse", "#fffdf8", "#7a5ad8", 1),
      Z("ck28", "u", "Horrible fromage", "#f4f2ea", "#4a7a8a", 1.1),
      Z("ck29", "u", "Munster des marées", "#f8984a", "#b8581a", 1.1),
      Z("ck30", "u", "Raclette à gogo", "#f0d070", "#ffb020", 1.1),
      Z("ck31", "u", "Lait au palais", "#ffffff", "#3a7ae8", 1.05),
      Z("ck32", "u", "Fromage lignée", "#f8ebc4", "#2a2420", 1.1),
      Z("ck33", "u", "Squick Squick", "#fbf8ee", "#f2ead4", 1.05),
      Z("ck34", "r", "Parmesan", "#f6e6b8", "#c8902a", 1.2),
      Z("ck35", "r", "Pomme fromagée", "#d8202e", "#f6d460", 1.2),
      Z("ck36", "r", "Bèèèèh", "#f6f6f0", "#8a6a2a", 1.2),
      Z("ck37", "r", "Fondue dans l’eau", "#ffc83a", "#9aa4b0", 1.25),
      Z("ck38", "e", "Fakail", "#fbfbf6", "#fff2c8", 1.35),
      Z("ck39", "e", "Orangée", "#f89a3a", "#e8d4a8", 1.35),
      Z("ck40", "l", "Roi des fromages", "#f2c040", "#3a8aff", 1.55, { aq: 1 }),
      // Fruits et légumes
      Z("ck41", "c", "Fraisinette", "#e8303e", "#3aa84a", 0.95),
      Z("ck42", "c", "Carotte", "#f4862a", "#3a9a3a", 1),
      Z("ck43", "c", "Melon d’eau", "#5ab84a", "#ff5a6a", 1),
      Z("ck44", "c", "Bleueto", "#5a4aa8", "#2a1a5a", 0.8),
      Z("ck45", "c", "Popomme", "#8ad04a", "#ff5a4a", 0.95),
      Z("ck46", "c", "Bosses poissonnée", "#5aae4a", "#8ad860", 0.95),
      W("ck47", "u", "Poisson-clown tomate", "#e2432a", "#e8582e", 1, { bl: 20, o: 13, tl: "round", dr: "low", bars: [[0.32, 5, "#fff"]], c2: "#ff8a5a" }),
      W("ck48", "u", "Banane de mer", "#d8e2ea", "#b8c6d2", 1.1, { bl: 28, o: 9, tl: "fork", dr: "low", sn: 3, c1: "#9aa8b6", pat: ["LS", "sh"] }),
      Z("ck49", "u", "Abribri", "#f8a040", "#ff7a6a", 1.05),
      Z("ck50", "u", "Kiki", "#6ac83a", "#8a6a3a", 1.05),
      Z("ck51", "u", "Auberger", "#6a2a9a", "#3a8a2a", 1.1),
      Z("ck52", "u", "Meilleur fruit", "#f04a7a", "#3aa84a", 1.05),
      Z("ck53", "u", "Avocados", "#2f5a24", "#c8e88a", 1.1),
      W("ck54", "r", "Poisson-ananas", "#f6c83a", "#f0b830", 1.15, { bl: 20, o: 13, tl: "round", dr: "spine", c1: "#2a2420", pat: ["sc", "sh"] }),
      Z("ck55", "r", "Baboum", "#b81e30", "#e8204a", 1.2),
      Z("ck56", "r", "Carambolage", "#f6dc4a", "#c8a010", 1.2),
      Z("ck57", "r", "Poisson du dragon", "#f0408a", "#7ac83a", 1.2),
      W("ck58", "e", "Requin-citron", "#d8c88a", "#c8b878", 1.4, { bl: 32, o: 10, tl: "lun", dr: "back", sn: 4, c2: "#f2ecd8" }),
      Z("ck59", "e", "Citrouillette", "#f08a2a", "#5a7a2a", 1.35),
      Z("ck60", "e", "La corne d’avondance", "#4aa84a", "#ff5a4a", 1.45),
      // Poissonnerie et plats salés
      W("ck61", "c", "Sardine", "#9ab4cc", "#8aa4bc", 0.85, { bl: 24, o: 8, tl: "fork", c2: "#e8eef4", c1: "#3a5a7a", pat: ["dk", "sp", "sh"] }),
      W("ck62", "c", "Anchois", "#8aa4b8", "#7a94a8", 0.8, { bl: 22, o: 6, tl: "fork", c1: "#d4dee6", pat: ["LS", "sh"] }),
      W("ck63", "c", "Maquereau", "#3a7a8a", "#4a8a9a", 0.95, { bl: 26, o: 9, tl: "fork", dr: "two", c1: "#1a3a4a", c2: "#dde6ea", pat: ["tg", "sh"] }),
      W("ck64", "c", "Hareng", "#7a9ab8", "#6a8aa8", 0.9, { bl: 24, o: 8, tl: "fork", c1: "#2a4a6a", c2: "#e4eaf0", pat: ["dk", "sh"] }),
      W("ck65", "c", "Lieu jaune", "#8a8a5a", "#9a9a6a", 1, { bl: 26, o: 9, tl: "fork", dr: "two", c1: "#c8c090", c2: "#e8e0b8", pat: ["LS", "sh"] }),
      Z("ck66", "c", "Spaghettito", "#f6dc80", "#d8301a", 1),
      W("ck67", "u", "Merlu", "#9aa4b0", "#8a949e", 1.05, { bl: 28, o: 8, tl: "round", dr: "long", c2: "#e8ecf0" }),
      W("ck68", "u", "Églefin", "#6a6a74", "#5a5a64", 1.05, { bl: 25, o: 9, tl: "fork", dr: "two", c1: "#1a1a1a", c2: "#d8dade", pat: ["h", "sh"], dots: [[0.28, -0.25, 2.4, "#1a1a1a"]] }),
      W("ck69", "u", "Rouget barbet", "#e8706a", "#f08a7a", 1, { bl: 22, o: 9, tl: "fork", dr: "two", wh: 2, wl: 8, c2: "#ffd0c0" }),
      W("ck70", "u", "Dorade royale", "#c8ccd4", "#b8bcc6", 1.05, { bl: 24, o: 15, tl: "fork", dr: "spine", c1: "#e8b830", c2: "#f0f2f4", bars: [[0.56, 3, "#e8b830"]] }),
      W("ck71", "u", "Sole", "#8a7458", "#a08a6a", 1.05, { bl: 26, o: 14, tl: "round", dr: "long", c2: "#b8a488", pat: ["sp"] }),
      Z("ck72", "u", "Pizza Yolo", "#ffcc3a", "#c8281a", 1.1),
      W("ck73", "r", "Saint-Pierre", "#a8a090", "#98907e", 1.2, { bl: 22, o: 17, tl: "round", dr: "spine", dots: [[0, 0, 4.5, "#1a1a1a"], [0, 0, 1.8, "#d8d0b8"]] }),
      W("ck74", "r", "Turbot", "#8a7a5a", "#7a6a4a", 1.2, { bl: 24, o: 18, tl: "round", dr: "long", sp: "#c8b890", pat: ["sp", "sh"] }),
      W("ck75", "r", "Thon rouge", "#2a3a6a", "#3a4a7a", 1.3, { bl: 30, o: 12, tl: "lun", dr: "two", c1: "#1a2448", c2: "#d8dde8", pat: ["dk", "sh"] }),
      Z("ck76", "r", "Makiki", "#1e2a1e", "#f48a6a", 1.2),
      Z("ck77", "r", "Ramène-poisson", "#e84a3a", "#f0b84a", 1.25),
      W("ck78", "e", "Espadon", "#3a4a6a", "#2a3a5a", 1.45, { bl: 32, o: 10, tl: "lun", dr: "sail", sn: 16, c2: "#c8d0dc", gl: "#9ac0ff" }),
      Z("ck79", "e", "Poutine", "#e8b030", "#7a3a1a", 1.35),
      Z("ck80", "e", "Paella", "#f2b42a", "#ff7a5a", 1.45),
      // Desserts, confiseries et boissons
      W("ck81", "c", "Gourami miel", "#f2b23a", "#f6c860", 0.9, { bl: 18, o: 11, tl: "round", dr: "low", an: "long", c2: "#ffe0a0" }),
      Z("ck82", "c", "Guimauve", "#ffd8e6", "#ffffff", 0.9),
      Z("ck83", "c", "Jujube", "#e8304a", "#3ac86a", 0.9),
      Z("ck84", "c", "Réglisser", "#1e1818", "#5a4a4a", 1),
      Z("ck85", "c", "Popcorn", "#fffaf0", "#f8d060", 0.95),
      Z("ck86", "c", "Citron d’eau", "#fff6a0", "#f6dc4a", 0.95),
      Z("ck87", "c", "Café un sucre un lait", "#b8885a", "#f2dcc0", 1),
      W("ck88", "u", "Gourami chocolat", "#6a3a20", "#7a4a2a", 1, { bl: 17, o: 11, tl: "round", dr: "low", an: "long", c1: "#e8c060", pat: ["v", "sh"] }),
      Z("ck89", "u", "Crème glacée délicieuse", "#ffb0c8", "#e8b060", 1.1),
      Z("ck90", "u", "Caramalo", "#ffd070", "#a8501a", 1.05),
      Z("ck91", "u", "Barbe à mon père", "#ffc8e0", "#c8e4ff", 1.1),
      Z("ck92", "u", "Tire d’érable", "#e8943a", "#b8601a", 1.05),
      Z("ck93", "u", "Matcha", "#7ab84a", "#d8f0a8", 1.05),
      Z("ck94", "r", "Coupe glacée", "#ffb0c8", "#d8102a", 1.2),
      Z("ck95", "r", "Crêpe d’Atlantique", "#f0c070", "#4a2614", 1.2),
      Z("ck96", "r", "Brûlage", "#fff0c8", "#a8501a", 1.2),
      Z("ck97", "r", "Perlettes", "#c8a0e8", "#1a1018", 1.2),
      Z("ck98", "e", "Bonbon des chocolats", "#4a2614", "#ffd84a", 1.35),
      Z("ck99", "e", "Fontaine appétissante", "#6a3418", "#e8304a", 1.4),
      Z("ck100", "e", "La sculpture du chef", "#ff9ac8", "#9a8aff", 1.45),
    ];
    N.forEach((x) => PEF.push(x));
    // le légendaire rejoint les poissons de l'aquarium (décors.js a déjà copié les aq de PEF avant ce fichier)
    if (typeof FISH !== "undefined" && (typeof peCuS !== "function" || peCuS()))
      N.filter((x) => x.aq && !FISH.some((f) => f.id === x.id)).forEach((x) => FISH.push(Object.assign({}, x, { p: 2e3, pe: 1 })));
  } catch (err) {
    try {
      console.error("ck", err);
    } catch (e) {}
  }
})();
