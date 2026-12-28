// Scènes miniatures des jeux, pour les tuiles « Tes derniers jeux » (page Jeux) : un petit dessin SVG par jeu,
// aux couleurs et avec les motifs de l’écran de jeu (grille, plateau, décor). Rien n'est chargé : tout est dessiné ici.
// gScene(id, p) rend le <svg> (96 × 112, recadré) ; p = préfixe unique pour les dégradés. Jeu inconnu : "".
const GSC = (() => {
  const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
    mix = (a, b, t) =>
      "#" +
      hx(a)
        .map((v, i) => Math.round(v * t + hx(b)[i] * (1 - t)).toString(16).padStart(2, "0"))
        .join(""),
    lg = (id, cs, x2 = 0, y2 = 1) =>
      `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${cs.map((c, i) => `<stop offset="${(i / (cs.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("")}</linearGradient>`,
    bg = (p, cs) => `<defs>${lg(p + "b", cs)}</defs><rect width="96" height="112" fill="url(#${p}b)"/>`,
    /* fond d’un jeu en partie : dégradé sombre teinté des couleurs du jeu */
    dk = (p, a, b) => bg(p, [mix(a, "#07102a", 0.34), mix(b, "#050a1c", 0.7), mix(b, "#040816", 0.45)]),
    rf = (p) => dk(p, "#3d95b4", "#243a78"),
    wl = (p) => bg(p, ["#4b3f8f", "#3a3a7e", "#2d4568"]),
    T = (x, y, t, s, f, w = 800, x2 = "") =>
      `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" font-family="Nunito Sans,sans-serif" fill="${f}"${/text-anchor/.test(x2) ? "" : ' text-anchor="middle"'}${x2}>${t}</text>`,
    R = (x, y, w, h, f, r = 0, x2 = "") =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${x2}/>`,
    C = (x, y, r, f, x2 = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${x2}/>`,
    W = "rgba(255,255,255,",
    rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647),
    stars = (n, s, h = 112, o = 0.8) => {
      const r = rnd(s);
      let t = "";
      for (let i = 0; i < n; i++) t += C((r() * 96).toFixed(1), (r() * h).toFixed(1), (0.4 + r() * 0.8).toFixed(2), "#fff", ` opacity="${(o * (0.4 + r() * 0.6)).toFixed(2)}"`);
      return t;
    },
    /* grille de cases translucides (jeux de mots et de réflexion) */
    cells = (x0, y0, n, m, z, g, f, skip) => {
      let t = "";
      for (let r = 0; r < m; r++)
        for (let k = 0; k < n; k++) {
          if (skip && skip(k, r)) continue;
          const c = f(k, r);
          c && (t += R(x0 + k * (z + g), y0 + r * (z + g), z, z, c, z * 0.18));
        }
      return t;
    };
  const S = {};

  /* ===== Jeux de mots (fond violet du salon des mots) ===== */
  S.mots = (p) => {
    const L = ["NEIGE", "GIVRE", "VENT"];
    let t = wl(p);
    L.forEach((w, r) => {
      const x0 = 48 - (w.length * 12) / 2;
      [...w].forEach((c, k) => {
        const on = r < 2 || k < 2;
        t += R(x0 + k * 12, 8 + r * 13, 11, 11, on ? "#a99cf0" : W + ".12)", 2.5);
        on && (t += T(x0 + k * 12 + 5.5, 8 + r * 13 + 8.6, c, 8, "#fff", 900));
      });
    });
    t += C(48, 80, 25, W + ".1)", ` stroke="${W}.2)" stroke-width=".8"`);
    const P = [...Array(5)].map((e, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return [48 + 16 * Math.cos(a), 80 + 16 * Math.sin(a)];
    });
    t += `<polyline points="${[P[0], P[1], P[3]].map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="#a99cf0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    "NGIEV".split("").forEach((c, i) => {
      const s = i === 0 || i === 1 || i === 3;
      t += C(P[i][0].toFixed(1), P[i][1].toFixed(1), 6.4, s ? "#a99cf0" : "#e6e2f8") + T(P[i][0].toFixed(1), (P[i][1] + 3).toFixed(1), c, 8, s ? "#fff" : "#5458AB", 900);
    });
    return t;
  };
  S.croises = (p) => {
    const g = ["SAPIN#M", "O#L#EAU", "LUNE#R#", "E#E#FEU", "IVRE#N#", "L#OS#ET", "#ROSEE#", "GEL#LAC"];
    let t = wl(p);
    g.forEach((row, r) =>
      [...row].forEach((c, k) => {
        if ("#" === c) return;
        const x = 3 + k * 13,
          y = 4 + r * 13.2,
          cur = r === 3 && k < 4,
          fil = (r * 7 + k * 3) % 5 < 3 || cur;
        t += R(x, y, 12, 12, cur ? (k === 1 ? "#7fb6e6" : W + ".22)") : fil ? mix("#7fb6e6", "#ffffff", 0.75) : W + ".1)", 2.6, cur && k !== 1 ? ` stroke="#7fb6e6" stroke-width="1.2"` : "");
        fil && (t += T(x + 6, y + 9, c, 7.6, cur && k === 1 ? "#3f6fa3" : fil && !cur ? "#3f6fa3" : "#fff", 900));
      }),
    );
    return t;
  };
  S.phrase = (p) => {
    const L = ["LA NEIGE", "TOMBE SUR", "LE LAC"];
    let t = wl(p);
    L.forEach((w, r) => {
      const x0 = 48 - (w.length * 10.4) / 2;
      [...w].forEach((c, k) => {
        if (" " === c) return;
        const x = x0 + k * 10.4,
          y = 14 + r * 15,
          hid = (r + k) % 3 === 0;
        t += R(x, y, 9.6, 12, hid ? W + ".22)" : W + ".55)", 2, hid ? ` stroke="#e0a3cc" stroke-width="1"` : "");
        hid || (t += T(x + 4.8, y + 9, c, 7.4, "#2b3a86", 900));
      });
    });
    t += R(10, 66, 76, 18, W + ".1)", 9) + T(48, 78, "❝ … ❞", 8, W + ".75)", 700);
    "AEINRSTU".split("").forEach((c, i) => {
      const x = 7 + (i % 4) * 21,
        y = 90 + Math.floor(i / 4) * 0;
      i < 4 && (t += R(x, y, 18, 16, W + ".17)", 5) + T(x + 9, y + 11.5, c, 8.6, "#fff", 800));
    });
    return t;
  };
  S.caches = (p) => {
    const G = ["NEIGESAP", "OLUNEROS", "ETOILEVA", "LAPINCMO", "SAPINIEL", "RHIVERNT", "FROIDOUX", "BLANCPAS"];
    let t = wl(p);
    t += R(4, 4, 88, 104, W + ".08)", 10);
    const hl = [
      [0, 0, 5, 0, "#8fd0b8"],
      [1, 4, 6, 4, "#ffd36a"],
      [0, 2, 5, 2, "#e0a3cc"],
      [7, 0, 7, 4, "#7fb6e6"],
    ];
    hl.forEach(([a, b, c, d, f]) => {
      const x1 = 10 + a * 10.6,
        y1 = 11 + b * 12.4,
        x2 = 10 + c * 10.6,
        y2 = 11 + d * 12.4;
      t += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${f}" stroke-width="9" stroke-linecap="round" opacity=".55"/>`;
    });
    G.forEach((row, r) => [...row].forEach((c, k) => (t += T(10 + k * 10.6, 14.2 + r * 12.4, c, 8, "#f3f1fb", 800))));
    return t;
  };
  S.quiz = (p) => {
    let t = wl(p);
    t += R(8, 10, 80, 30, W + ".14)", 10) + R(16, 19, 64, 4, W + ".7)", 2) + R(24, 27, 48, 4, W + ".5)", 2);
    ["#2f9e6a", W + ".16)", W + ".16)", W + ".16)"].forEach((f, i) => {
      const y = 48 + i * 15;
      t += R(10, y, 76, 12, f, 6) + R(18, y + 4.5, [40, 30, 46, 34][i], 3, W + (i ? ".6)" : ".95)"), 1.5);
    });
    return t;
  };
  S.wordle = (p) => {
    let t = bg(p, ["#2a3060", "#232a52", "#1b2244"]);
    const rows = ["GIVRE", "NEIGE", "BRUME", ".....", ".....", "....."],
      st = ["xyxxg", "xgxyg", "ggggg"];
    rows.forEach((w, r) =>
      [...w].forEach((c, k) => {
        const x = 5 + k * 17.6,
          y = 6 + r * 17,
          s = st[r] ? st[r][k] : "";
        t += R(x, y, 15.6, 15.6, s === "g" ? "#3f8a5e" : s === "y" ? "#d9b44a" : s === "x" ? "#323861" : W + ".06)", 3, s ? "" : ` stroke="${W}.22)" stroke-width="1"`);
        s && (t += T(x + 7.8, y + 11.4, c, 9.4, "#fff", 900));
      }),
    );
    return t;
  };
  S.scrabble = (p) => {
    let t = bg(p, ["#5a3a14", "#3a2408", "#2b1804"]);
    const z = 8.6;
    for (let r = 0; r < 12; r++)
      for (let k = 0; k < 11; k++) {
        const d = (r * 5 + k * 3) % 13,
          f = d === 0 ? "#e8336e" : d === 6 ? "#8a64e6" : d === 9 ? "#4fa3d8" : "#efe2c2";
        t += R(1 + k * z, 1 + r * z, z - 0.8, z - 0.8, f, 1.2);
      }
    const tile = (x, y, c, n) => R(x, y, z - 0.8, z - 0.8, "#ffe08a", 1.4, ` stroke="#c4831a" stroke-width=".6"`) + T(x + 3.6, y + 6, c, 5.6, "#2b1804", 900) + T(x + 6.4, y + 7.4, n, 2.4, "#2b1804", 800);
    "SOLEIL".split("").forEach((c, i) => (t += tile(1 + (2 + i) * z, 1 + 5 * z, c, [1, 1, 1, 1, 1, 1][i])));
    "MER".split("").forEach((c, i) => (t += tile(1 + 4 * z, 1 + (2 + i) * z, c, [2, 1, 1][i])));
    t += R(4, 100, 88, 12, "#8a5a24", 3);
    "AUTRIE".split("").forEach((c, i) => (t += R(8 + i * 13.6, 101.5, 11, 10, "#ffe08a", 2) + T(13.5 + i * 13.6, 109.5, c, 7, "#2b1804", 900)));
    return t;
  };

  /* ===== Réflexion (fond bleu du salon de réflexion) ===== */
  S.sudoku = (p) => {
    let t = rf(p);
    const g = "53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79",
      pl = "..4.....2.7.....8.1.2.......9....1....6...........5..........4.3...6...1...6....";
    for (let i = 0; i < 81; i++) {
      const r = Math.floor(i / 9),
        k = i % 9,
        x = 3 + k * 10 + Math.floor(k / 3) * 1.4,
        y = 8 + r * 10 + Math.floor(r / 3) * 1.4,
        rel = r === 4 || k === 3,
        sel = r === 4 && k === 3;
      t += R(x.toFixed(1), y.toFixed(1), 9.2, 9.2, sel ? "#2c4f86" : rel ? "#1c2a52" : "#0d1530", 2);
      const c = g[i] !== "." ? g[i] : pl[i] !== "." ? pl[i] : "";
      c && (t += T((x + 4.6).toFixed(1), (y + 7.2).toFixed(1), c, 7, g[i] !== "." ? "#fff" : "#addfff", g[i] !== "." ? 800 : 700));
    }
    return t;
  };
  S.tournade = (p) => {
    let t = rf(p);
    const z = 18,
      x0 = 3,
      y0 = 12,
      P = {
        1: '<path d="M50 0V35"/><circle cx="50" cy="50" r="15"/>',
        5: '<path d="M50 0V100"/>',
        3: '<path d="M50 0A50 50 0 0 0 100 50"/>',
        7: '<path d="M50 0V100M50 50H100"/>',
      },
      M = [
        [3, 1, 7, 3, 1],
        [5, 3, 7, 5, 3],
        [7, 5, 1, 3, 7],
        [3, 7, 3, 5, 1],
        [1, 3, 5, 7, 3],
      ],
      Rt = [
        [1, 1, 0, 2, 3],
        [0, 3, 2, 0, 2],
        [1, 1, 2, 0, 3],
        [0, 2, 3, 1, 0],
        [1, 0, 1, 1, 2],
      ];
    M.forEach((row, r) =>
      row.forEach((v, k) => {
        const ok = r < 2 || (r === 2 && k < 3);
        t += `<g transform="translate(${x0 + k * z} ${y0 + r * z}) scale(.18) rotate(${90 * Rt[r][k]} 50 50)" fill="none" stroke="${ok ? "#ffe2a0" : W + ".8)"}" stroke-width="9" stroke-linecap="round">${P[v]}</g>`;
      }),
    );
    return t;
  };
  S.flow = (p) => {
    let t = rf(p);
    const z = 15,
      x0 = 3,
      y0 = 12;
    t += R(x0 - 1, y0 - 1, 6 * z + 2, 6 * z + 2, W + ".08)", 6);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) t += R(x0 + k * z + 0.6, y0 + r * z + 0.6, z - 1.2, z - 1.2, W + ".06)", 2.5);
    const c = (k, r) => [x0 + k * z + z / 2, y0 + r * z + z / 2],
      line = (pts, f) => `<polyline points="${pts.map(([k, r]) => c(k, r).join(",")).join(" ")}" fill="none" stroke="${f}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>` + [pts[0], pts[pts.length - 1]].map(([k, r]) => C(...c(k, r), 5.2, f)).join("");
    t += line([[0, 0], [3, 0], [3, 1]], "#ff5a5f");
    t += line([[0, 1], [0, 4], [1, 4]], "#4f8cff");
    t += line([[1, 1], [2, 1], [2, 3], [4, 3], [4, 1]], "#3ccf6e");
    t += line([[5, 0], [5, 5], [2, 5]], "#ffd84a");
    t += C(...c(1, 2), 5.2, "#e65cd7") + C(...c(4, 4), 5.2, "#e65cd7");
    t += C(...c(0, 5), 5.2, "#5fe0e6") + C(...c(3, 4), 5.2, "#5fe0e6");
    return t;
  };
  S.nono = (p) => {
    let t = rf(p);
    const H = [".a.a.", "aaaaa", "aaaaa", ".aaa.", "..a.."],
      z = 12,
      x0 = 30,
      y0 = 40;
    ["1 1", "5", "5", "3", "1"].forEach((s, r) => (t += T(x0 - 7, y0 + r * z + 8.6, s, 6.4, W + ".85)", 800, ' text-anchor="end"')));
    ["2", "4", "4", "4", "2"].forEach((s, k) => (t += T(x0 + k * z + 5.5, y0 - 6, s, 6.4, W + ".85)", 800)));
    ["1", "", "", "", ""].forEach((s, k) => s && (t += T(x0 + k * z + 5.5, y0 - 14, "", 6, "#fff")));
    H.forEach((row, r) =>
      [...row].forEach((c, k) => {
        const done = "a" === c && (r < 3 || k < 2);
        t += R(x0 + k * z, y0 + r * z, z - 1.2, z - 1.2, done ? "#f2727f" : W + ".1)", 2);
        "." === c && r < 2 && (t += T(x0 + k * z + 5.4, y0 + r * z + 8, "×", 7, W + ".4)", 700));
      }),
    );
    t += R(x0, y0 + 5 * z + 8, 5 * z - 1, 10, W + ".1)", 5) + C(x0 + 8, y0 + 5 * z + 13, 3.2, "#f2727f") + C(x0 + 20, y0 + 5 * z + 13, 3.2, "#7ec8f2") + C(x0 + 32, y0 + 5 * z + 13, 3.2, "#ffd166");
    return t;
  };

  /* ===== Autres jeux de grille et de cartes ===== */
  S.memo = (p) => {
    let t = dk(p, "#e8c47e", "#8f5a36");
    const lan = (x, y, on) =>
      `<g transform="translate(${x} ${y})">${on ? C(0, 1, 9, "#ffd166", ' opacity=".25"') : ""}<path d="M-3 -9h6M0 -9v2" stroke="${on ? "#ffd166" : "#a8c4ff"}" stroke-width="1.2" stroke-linecap="round"/><path d="M-5 -7h10l1.6 3v9l-1.6 3h-10l-1.6-3v-9z" fill="${on ? "#ffd166" : "none"}" stroke="${on ? "#8a5a3a" : "#a8c4ff"}" stroke-width="1.1"/>${on ? C(0, 1, 2.6, "#fff6d0") : ""}</g>`;
    for (let i = 0; i < 12; i++) {
      const r = Math.floor(i / 3),
        k = i % 3,
        x = 6 + k * 29,
        y = 6 + r * 26,
        up = [1, 4, 8].includes(i);
      t += R(x, y, 26, 23, up ? "#f2dcbc" : "#3a3f66", 5, ` stroke="${up ? "#e8c47e" : "#2e3358"}" stroke-width="1"`);
      t += up ? lan(x + 13, y + 11.5, 1) : lan(x + 13, y + 11.5, 0);
    }
    return t;
  };
  S.g2048 = (p) => {
    let t = dk(p, "#9fd3ff", "#3a5aa8");
    const C0 = {
        2: ["#eef4fb", "#3b4a6b"],
        4: ["#d9e7f7", "#3b4a6b"],
        8: ["#aed3f6", "#24406b"],
        16: ["#82b8f0", "#fff"],
        32: ["#6895ea", "#fff"],
        64: ["#7a6ee6", "#fff"],
        128: ["#9a62d8", "#fff"],
        256: ["#c45cc4", "#fff"],
        512: ["#e0609a", "#fff"],
        1024: ["#f0846a", "#fff"],
        2048: ["#f5b942", "#fff"],
      },
      V = [
        [2, 0, 4, 2],
        [8, 16, 0, 4],
        [32, 64, 128, 8],
        [2048, 1024, 512, 256],
      ];
    t += R(4, 12, 88, 88, W + ".1)", 9);
    V.forEach((row, r) =>
      row.forEach((v, k) => {
        const x = 7 + k * 21,
          y = 15 + r * 21;
        t += R(x, y, 19, 19, v ? C0[v][0] : W + ".1)", 4);
        v && (t += T(x + 9.5, y + 12.6, v, v < 100 ? 9 : v < 1000 ? 7 : 5.6, C0[v][1], 900));
      }),
    );
    return t;
  };
  S.blocs = (p) => {
    let t = dk(p, "#ffd36b", "#8a5a1a");
    const B = ["#a066e0", "#f2b632", "#3ab8e8", "#f2752a", "#3a6ae0", "#e8403a", "#3ab84a", "#d058e0"],
      M = ["........", "........", ".....11.", "2....11.", "2.3333..", "22.44.55", "6644.555", "66.7777."];
    t += R(4, 6, 88, 88, "rgba(0,0,0,.22)", 8);
    M.forEach((row, r) =>
      [...row].forEach((c, k) => {
        const x = 6 + k * 10.6,
          y = 8 + r * 10.6;
        t += "." === c ? R(x, y, 9.8, 9.8, W + ".06)", 2) : R(x, y, 9.8, 9.8, B[c], 2) + R(x + 1.2, y + 1.2, 7.4, 2.4, W + ".35)", 1);
      }),
    );
    [
      [12, [[0, 0], [1, 0], [1, 1]], 0],
      [40, [[0, 0], [1, 0], [2, 0]], 2],
      [72, [[0, 0], [0, 1]], 5],
    ].forEach(([x, q, c]) => q.forEach(([k, r]) => (t += R(x + k * 7, 98 + r * 7, 6.4, 6.4, B[c], 1.5))));
    return t;
  };
  S.tetris = (p) => {
    let t = dk(p, "#e6cf8a", "#6a5a9a");
    const TC = { I: "#e8b48f", O: "#a99bd6", T: "#e59fb4", S: "#8cc5cf", Z: "#e6cf8a", J: "#97c9a6", L: "#8fa9e0" },
      M = ["..........", "....TTT...", ".....T....", "..........", "..........", "..........", "..........", ".........I", "O.......LI", "OO..SS.LLI", "JJ.SSZZ.OI", "JZZTTTZZOO", "JJZZTLLLOO"],
      z = 8.4;
    t += R(6, 0, 84, 112, "rgba(0,0,0,.18)", 0);
    M.forEach((row, r) =>
      [...row].forEach((c, k) => {
        if ("." === c) return;
        const x = 6 + k * z,
          y = 2 + r * z;
        t += R(x + 0.4, y + 0.4, z - 0.8, z - 0.8, TC[c], 1.6) + R(x + 1.4, y + 1.4, z - 2.8, 1.8, W + ".4)", 0.8);
      }),
    );
    return t;
  };
  S.brick = (p) => {
    let t = bg(p, ["#2a2560", "#1c1a4a", "#14123a"]) + stars(14, 7, 112, 0.5);
    const BK = ["#ff9fb2", "#ffb991", "#ffdc8f", "#b3e8a6", "#93d8f5", "#a3b6ff", "#c8adff"];
    for (let r = 0; r < 6; r++)
      for (let k = 0; k < 6; k++) {
        if ([7, 16, 20, 27, 33].includes(r * 6 + k)) continue;
        t += R(3 + k * 15.2, 8 + r * 7.4, 14, 6, BK[r], 2) + R(4.5 + k * 15.2, 9, 0, 0, "#fff");
      }
    t += C(57, 66, 3, "#fff") + C(61, 72, 2, W + ".3)") + C(64, 77, 1.4, W + ".18)");
    t += R(34, 92, 28, 5, "#c8adff", 2.5);
    return t;
  };
  S.match3 = (p) => {
    let t = bg(p, ["#2fb0d2", "#1c84b8", "#13539b", "#0a2b69"]);
    t += `<ellipse cx="24" cy="0" rx="40" ry="20" fill="${W}.18)"/>`;
    const gem = (x, y, k) => {
      switch (k) {
        case 0:
          return `<polygon transform="translate(${x - 9} ${y - 9}) scale(.45)" points="20,5.5 23.9,15.2 34.3,15.9 26.3,22.5 28.8,32.6 20,27.1 11.2,32.6 13.7,22.5 5.7,15.9 16.1,15.2" fill="#f2c14e" stroke="#b8742f" stroke-width="2" stroke-linejoin="round"/>`;
        case 1:
          return `<path transform="translate(${x - 9} ${y - 9}) scale(.45)" d="M20 35 7 22Q3 12 9.5 7.5Q15 4 20 6Q25 4 30.5 7.5Q37 12 33 22z" fill="#f4b8c4" stroke="#c46a7a" stroke-width="2"/>`;
        case 2:
          return C(x, y, 6.8, "#f4ead2", ' stroke="#c9b48a" stroke-width=".8"') + C(x - 2.2, y - 2.4, 2, "#fff");
        case 3:
          return `<path transform="translate(${x - 9} ${y - 9}) scale(.45)" d="M20 36V21M20 27 11 18V9M20 22 29 14V6M11 18 5 14M29 14l6-4M20 22V11" fill="none" stroke="#e3534f" stroke-width="5" stroke-linecap="round"/>`;
        case 4:
          return `<path transform="translate(${x - 9} ${y - 9}) scale(.45)" d="M12.5 24Q9 29 12.5 33T11.5 38M20 25Q16.5 30 20 34T19 38.5M27.5 24Q31 29 27.5 33T28.5 38" fill="none" stroke="#3fae6a" stroke-width="5" stroke-linecap="round"/>` + `<ellipse cx="${x}" cy="${y - 3}" rx="6" ry="4" fill="#3fae6a"/>`;
        default:
          return R(x - 6.5, y - 6.5, 13, 13, "#d9a066", 4, ' stroke="#b8742f" stroke-width="1"');
      }
    };
    t += R(4, 14, 88, 88, "rgba(4,36,78,.28)", 10);
    const r0 = rnd(11);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) t += gem(11.5 + k * 14.6, 21.5 + r * 14.6, Math.floor(r0() * 6));
    return t;
  };
  S.maze = (p) => {
    let t = dk(p, "#b4cf8e", "#4f7a46");
    const z = 11,
      x0 = 4,
      y0 = 12;
    t += R(x0 - 2, y0 - 2, 8 * z + 4, 8 * z + 4, "rgba(10,14,36,.2)", 6);
    const Wl = "M0 0H88V88H0Z M11 0V22H33 M44 0V11 M55 11H77V33 M0 33H22V55 M33 22V44H55 M66 33V55H88 M11 66H33V88 M44 55V77H66 M77 66V88 M22 44H33 M55 44H66";
    t += `<path transform="translate(${x0} ${y0})" d="${Wl}" fill="none" stroke="${W}.84)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    t += `<path transform="translate(${x0} ${y0})" d="M5.5 5.5V27.5H27.5V38.5H38.5V49.5H60.5" fill="none" stroke="#ffe2a0" stroke-opacity=".6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    t += `<g transform="translate(${x0 + 60.5} ${y0 + 49.5})"><path d="M-5 2 0 -4 5 2 3 5H-3z" fill="#e8873f"/><path d="M-5 2-6-5-2-2M5 2 6-5 2-2" fill="#e8873f"/><circle cx="-1.8" cy="0" r=".8" fill="#2a1d2e"/><circle cx="1.8" cy="0" r=".8" fill="#2a1d2e"/></g>`;
    t += C(x0 + 82.5, y0 + 82.5, 4, "#ffe2a0", ' opacity=".85"');
    return t;
  };
  S.demenage = (p) => {
    let t = bg(p, ["#c9ced6", "#b3b9c4"]);
    t += R(4, 4, 88, 104, "#e9dcc4", 3, ' stroke="#3e4352" stroke-width="3"');
    for (let i = 0; i < 9; i++) t += `<path d="M5 ${16 + i * 11}H91" stroke="#d8c8a8" stroke-width=".8"/>`;
    t += R(10, 10, 34, 22, "#e8667a", 4) + R(12, 12, 30, 7, "#f2a0ac", 3);
    t += R(58, 10, 28, 16, "#8a5a36", 2) + R(60, 12, 24, 12, "#a87048", 1);
    t += C(70, 52, 10, "#e2b84a") + C(62, 46, 3.4, "#8a8f9a") + C(78, 46, 3.4, "#8a8f9a") + C(62, 59, 3.4, "#8a8f9a") + C(78, 59, 3.4, "#8a8f9a");
    const box = (x, y, w, h) => R(x, y, w, h, "#c9935a", 2, ' stroke="#8a5a30" stroke-width=".8"') + `<path d="M${x} ${y + h / 2}H${x + w}M${x + w / 2} ${y}V${y + h}" stroke="#e8c48a" stroke-width="2"/>`;
    t += box(10, 74, 22, 18) + box(36, 80, 18, 14) + box(16, 60, 16, 13) + box(64, 84, 22, 18);
    t += R(10, 40, 16, 14, "#3e4352", 2) + R(12, 42, 12, 4, "#8a8f9a", 1);
    return t;
  };
  S.cherche = (p) => {
    let t = bg(p, ["#bfe6ff", "#e8f6ff"]);
    t += `<path d="M0 60Q24 48 48 56T96 52V112H0Z" fill="#7ad65a"/><path d="M0 76Q30 66 60 74T96 70V112H0Z" fill="#5cb84a"/>`;
    const house = (x, y, f, rf) => R(x, y, 20, 16, f, 1) + `<path d="M${x - 2} ${y}L${x + 10} ${y - 10}L${x + 22} ${y}Z" fill="${rf}"/>` + R(x + 8, y + 6, 5, 10, "#6a4424") + R(x + 2, y + 3, 4, 4, "#fff6c8");
    t += house(8, 44, "#fff0d0", "#d94a4a") + house(56, 40, "#ffe08a", "#c58aff");
    t += C(40, 50, 8, "#3a9a4a") + R(39, 56, 2.4, 8, "#6a4424") + C(88, 48, 6, "#3a9a4a") + R(87, 53, 2, 7, "#6a4424");
    t += C(78, 14, 7, "#ffd34a") + `<ellipse cx="26" cy="16" rx="11" ry="4.6" fill="#fff"/><ellipse cx="32" cy="13" rx="7" ry="4" fill="#fff"/>`;
    t += C(20, 88, 3, "#ff8ad0") + C(70, 92, 2.6, "#ffd34a") + R(46, 84, 6, 6, "#c58aff", 1) + C(32, 98, 2.4, "#d94a4a");
    t += `<g transform="translate(60 74)"><circle r="11" fill="${W}.25)" stroke="#6a4424" stroke-width="3"/><path d="M8 8 16 16" stroke="#6a4424" stroke-width="4" stroke-linecap="round"/></g>`;
    return t;
  };
  S.cuisine = (p) => {
    let t = bg(p, ["#4a4290", "#3a3478"]);
    for (let i = 0; i < 6; i++) t += R(i * 16 + 1, 0, 14, 40, W + ".05)", 0);
    t += R(0, 58, 96, 54, "#c9a070") + R(0, 58, 96, 4, "#d9b88a") + `<path d="M0 74H96M0 92H96" stroke="#b08452" stroke-width=".8"/>`;
    t += `<ellipse cx="34" cy="58" rx="20" ry="5" fill="#2b2a3d"/>` + R(14, 40, 40, 18, "#e8402e", 3) + R(10, 44, 6, 3, "#e8402e", 1.5) + R(52, 44, 6, 3, "#e8402e", 1.5) + `<ellipse cx="34" cy="40" rx="20" ry="4" fill="#c8302a"/>`;
    t += `<path d="M28 34q-3-6 0-10M36 34q-3-6 0-10M44 34q-3-6 0-10" stroke="${W}.5)" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    t += C(72, 54, 6, "#e8402e") + `<path d="M72 48v-3" stroke="#3a9a4a" stroke-width="1.6"/>` + `<ellipse cx="84" cy="56" rx="7" ry="3.4" fill="#ffd34a"/>` + C(62, 56, 3.6, "#ffcf7a");
    t += R(18, 80, 50, 6, "#8a5a30", 3) + R(62, 76, 18, 3, "#c8d2e8", 1.5);
    return t;
  };
  S.planetes = (p) => {
    let t = bg(p, ["#2b1a3a", "#1c1030"]) + stars(16, 3, 50, 0.7);
    t += `<path d="M10 22V104Q10 108 14 108H82Q86 108 86 104V22" fill="${W}.07)" stroke="${W}.45)" stroke-width="2"/>`;
    t += `<path d="M10 34H86" stroke="#ff6b8a" stroke-width="1" stroke-dasharray="3 3" opacity=".7"/>`;
    const pl = (x, y, r, a, b, ring) => `<defs><radialGradient id="${p}${x}${y}" cx=".35" cy=".3"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>${ring ? `<ellipse cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r * 0.4}" fill="none" stroke="#ffd34a" stroke-width="1.6"/>` : ""}${C(x, y, r, `url(#${p}${x}${y})`)}`;
    t += pl(30, 88, 18, "#8fd08a", "#2f7a4a") + pl(66, 86, 20, "#ffb0c0", "#d9323e") + pl(48, 64, 11, "#fff6c0", "#e0a83a", 1) + pl(24, 58, 8, "#d8eeff", "#5a8ad8") + pl(72, 58, 7, "#ffd34a", "#c86a1a") + pl(50, 44, 5, "#ffffff", "#bab4d8");
    t += pl(48, 14, 6, "#fff6c0", "#ffb020");
    return t;
  };

  /* ===== Jeux à salon ===== */
  S.peche = (p) => {
    let t = `<defs>${lg(p + "s", ["#0b0f33", "#2b2a6e", "#5a4a8e"])}${lg(p + "w", ["#2a3a7a", "#0c1638"])}${lg(p + "a", ["#7affd0", "#c9a3ff"], 1, 0)}</defs>`;
    t += R(0, 0, 96, 112, `url(#${p}s)`) + stars(18, 5, 46);
    t += `<path d="M-4 22Q20 6 48 18T100 14V30Q72 38 48 32T-4 38Z" fill="url(#${p}a)" opacity=".28"/>`;
    t += C(72, 18, 12, "#fff6d0", ' opacity=".18"') + C(72, 18, 5, "#fff6d0");
    t += `<path d="M0 58L10 46L17 50L29 38L41 50L50 44L62 54L72 42L84 50L96 44V60H0Z" fill="#3a3a7a"/><path d="M29 38L26 42L28.6 41L30.4 43L32 41ZM72 42L69 46L72 45L74 46.4Z" fill="#e8ecff"/>`;
    for (let i = 0; i < 13; i++) t += `<path d="M${i * 8 - 2} 60L${i * 8 + 2} ${60 - (6 + ((37 * i) % 6))}L${i * 8 + 6} 60Z" fill="#1c2250"/>`;
    t += R(0, 60, 96, 52, `url(#${p}w)`);
    for (let i = 0; i < 5; i++) t += `<path d="M${64 + (i % 2) * 3} ${64 + 5 * i}h${10 - i}" stroke="#fff6d0" stroke-opacity="${0.45 - 0.06 * i}" stroke-width="1.4" stroke-linecap="round"/>`;
    t += `<path d="M10 90q4-2 8 0M40 98q4-2 8 0M70 104q4-2 8 0" stroke="#9ab8ff" stroke-opacity=".35" stroke-width="1" fill="none"/>`;
    t += `<path d="M0 82H34L37 85V112H0Z" fill="#6a4a30"/><path d="M0 82H34" stroke="#e8ecff" stroke-width="2.4" stroke-linecap="round"/>` + [6, 18, 30].map((x) => R(x - 2, 84, 4, 28, "#4a3220")).join("");
    t += `<path d="M30 82V62" stroke="#4a3220" stroke-width="1.6"/>` + C(30, 60, 7, "#ffcf7a", ' opacity=".22"') + C(30, 60, 2.6, "#ffcf7a");
    t += `<path d="M26 70Q50 60 58 80" stroke="${W}.6)" stroke-width=".7" fill="none"/><path d="M58 80V84" stroke="${W}.6)" stroke-width=".7"/>` + R(56.6, 83, 3, 4, "#d8283a", 1.4) + R(56.6, 85.4, 3, 1.6, "#fff", 0.6);
    return t;
  };
  S.chess = (p) => {
    let t = dk(p, "#7fb88a", "#2b5f45");
    const z = 11.5,
      x0 = 2,
      y0 = 10;
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) t += R(x0 + k * z, y0 + r * z, z, z, (r + k) % 2 ? "#78a06f" : "#e1e9cd");
    t += R(x0 + 4 * z, y0 + 4 * z, z, z, "#ffd86b", 0, ' opacity=".45"') + R(x0 + 4 * z, y0 + 6 * z, z, z, "#ffd86b", 0, ' opacity=".3"');
    const sv = typeof CHSV != "undefined" ? CHSV : null,
      N = { "♟": 1, "♞": 2, "♝": 3, "♜": 4, "♛": 5, "♚": 6 },
      pc = (k, r, s, w) => {
        const n = N[s],
          x = x0 + k * z,
          y = y0 + r * z;
        return sv && sv[n]
          ? `<g transform="translate(${x} ${y}) scale(${z / 45})" fill="${w ? "#f8f1de" : "#2e4a39"}" stroke="${w ? "#5a4a2b" : "#0b1910"}" stroke-width="2">${sv[n].replace(/<(path|circle|rect)[^>]*class="[^"]*"[^>]*\/>/g, "")}</g>`
          : C(x + z / 2, y + z / 2, z * 0.3, w ? "#f8f1de" : "#2e4a39", ` stroke="${w ? "#5a4a2b" : "#0b1910"}" stroke-width=".8"`);
      };
    [
      [0, 0, "♜"],
      [4, 0, "♚"],
      [7, 0, "♜"],
      [1, 1, "♟"],
      [2, 1, "♟"],
      [5, 1, "♟"],
      [6, 1, "♟"],
      [2, 2, "♞"],
      [3, 3, "♟"],
      [5, 2, "♝"],
      [3, 0, "♛"],
    ].forEach(([k, r, s]) => (t += pc(k, r, s)));
    [
      [4, 4, "♟"],
      [2, 4, "♝"],
      [5, 5, "♞"],
      [0, 6, "♟"],
      [1, 6, "♟"],
      [6, 6, "♟"],
      [7, 6, "♟"],
      [0, 7, "♜"],
      [3, 7, "♛"],
      [4, 7, "♚"],
      [7, 7, "♜"],
    ].forEach(([k, r, s]) => (t += pc(k, r, s, 1)));
    return t;
  };
  S.draughts = (p) => {
    let t = dk(p, "#f4c542", "#7a5410");
    const z = 11.5,
      x0 = 2,
      y0 = 10;
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) t += R(x0 + k * z, y0 + r * z, z, z, (r + k) % 2 ? "#78a06f" : "#e1e9cd");
    const pn = (k, r, w, q) =>
      C(x0 + k * z + z / 2, y0 + r * z + z / 2 + 0.8, 4.6, "rgba(0,0,0,.3)") +
      C(x0 + k * z + z / 2, y0 + r * z + z / 2, 4.6, w ? "#fbf6ea" : "#3a2a14", ` stroke="${w ? "#c9b48a" : "#1a1208"}" stroke-width=".8"`) +
      C(x0 + k * z + z / 2, y0 + r * z + z / 2, 2.8, "none", ` stroke="${w ? "#d8c89a" : "#5a4424"}" stroke-width=".7"`) +
      (q ? C(x0 + k * z + z / 2, y0 + r * z + z / 2, 1.6, "#f4c542") : "");
    [[1, 0], [3, 0], [7, 0], [0, 1], [2, 1], [6, 1], [1, 2], [5, 2], [4, 3]].forEach(([k, r]) => (t += pn(k, r, 0)));
    [[3, 4, 1], [0, 5], [4, 5], [6, 5], [1, 6], [3, 6], [5, 6], [7, 6], [2, 7], [6, 7]].forEach(([k, r, q]) => (t += pn(k, r, 1, q)));
    return t;
  };
  S.hoho = (p) => {
    let t = `<defs><radialGradient id="${p}f" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#2fa063"/><stop offset="1" stop-color="#145a36"/></radialGradient></defs>` + R(0, 0, 96, 112, `url(#${p}f)`);
    const H = { r: "#e8605a", y: "#f0bd3e", g: "#45ad72", b: "#4a8be0", k: "#2b2a3d" },
      card = (x, y, c, n, a = 0, back) =>
        `<g transform="translate(${x} ${y}) rotate(${a})">${R(-9, -13, 18, 26, "#fff", 3, ' stroke="rgba(0,0,0,.15)" stroke-width=".5"')}${back ? R(-7, -11, 14, 22, "#2b2a3d", 2) + T(0, 3.4, "Ho", 6.4, "#ffd86b", 900) : R(-7, -11, 14, 22, H[c], 2) + `<ellipse cx="0" cy="0" rx="5.6" ry="8.4" fill="#fff" transform="rotate(20)"/>` + T(0, 3.6, n, 9, H[c], 900)}</g>`;
    t += card(30, 22, "", "", -8, 1) + card(36, 21, "", "", 4, 1) + card(64, 20, "", "", 10, 1) + card(70, 22, "", "", 20, 1);
    t += card(40, 54, "b", "7", -6) + card(54, 54, "r", "7", 8);
    t += [["y", "2"], ["g", "5"], ["r", "+2"], ["b", "9"], ["k", "★"]].map(([c, n], i) => card(16 + i * 16, 96 - Math.abs(i - 2) * 2, c, n, (i - 2) * 8)).join("");
    return t;
  };
  S.solitaire = (p) => {
    let t = dk(p, "#a99bd6", "#2a2550");
    const card = (x, y, v, s, red) => R(x, y, 12, 17, "#fdf9f2", 2, ' stroke="rgba(5,8,30,.35)" stroke-width=".5"') + T(x + 3.6, y + 6, v, 4.6, red ? "#d8282e" : "#2a2550", 900) + T(x + 6, y + 13.4, s, 7, red ? "#d8282e" : "#2a2550", 700);
    const back = (x, y) => R(x, y, 12, 17, "#2a2370", 2, ' stroke="#f7f3ff" stroke-width="1"') + C(x + 6, y + 8.5, 2.4, "#fff4cf", ' opacity=".25"');
    t += back(3, 6) + R(17, 6, 12, 17, W + ".1)", 2);
    ["♠", "♥", "♦", "♣"].forEach((s, i) => (t += i < 2 ? card(42 + i * 13.4, 6, "A", s, i === 1) : R(42 + i * 13.4, 6, 12, 17, W + ".1)", 2) + T(48 + i * 13.4, 17.6, s, 7, W + ".35)", 700)));
    for (let c = 0; c < 7; c++) {
      const x = 3 + c * 13.4;
      for (let i = 0; i < c; i++) t += back(x, 30 + i * 4);
      t += card(x, 30 + c * 4, ["K", "7", "Q", "5", "9", "J", "3"][c], ["♠", "♥", "♣", "♦", "♠", "♦", "♥"][c], [0, 1, 0, 1, 0, 1, 1][c]);
      c === 2 && (t += card(x, 30 + c * 4 + 9, "J", "♥", 1) + card(x, 30 + c * 4 + 18, "10", "♠"));
    }
    return t;
  };
  S.colorie = (p) => {
    let t = dk(p, "#e88ab0", "#7a3f8a");
    t += R(6, 6, 84, 84, "#ffffff", 6);
    const M = ["..aa..aa..", ".abbaabba.", "abbbbbbbba", "abbbbbbbba", "abbbbbbbba", ".abbbbbba.", "..abbbba..", "...abba...", "....aa....", ".........."],
      z = 8,
      done = (k, r) => r < 5 || (r === 5 && k < 5);
    M.forEach((row, r) =>
      [...row].forEach((c, k) => {
        const x = 8 + k * z,
          y = 8 + r * z;
        if ("." === c) {
          t += R(x, y, z, z, "none", 0, ' stroke="#e8e4f0" stroke-width=".4"');
          return;
        }
        t += R(x, y, z, z, done(k, r) ? ("a" === c ? "#e0453f" : "#ff8fb1") : "#fff", 0, ' stroke="#d0c8dc" stroke-width=".4"');
        done(k, r) || (t += T(x + 4, y + 6, "a" === c ? "1" : "2", 4.6, "#9a8fb0", 700));
      }),
    );
    ["#e0453f", "#ff8fb1", "#ffd54a", "#7ec7c0", "#3b2f8a"].forEach((f, i) => (t += C(16 + i * 16, 101, 5.6, f, i === 1 ? ` stroke="#fff" stroke-width="1.6"` : "")));
    return t;
  };
  S.medit = (p) => {
    // le lac d'Escale : montagnes dans la brume, sapins et reflet
    let t = `<defs>${lg(p + "b", ["#dfe6e6", "#a9bcc2", "#7f98a2"])}${lg(p + "e", ["#9fb4bb", "#4f6d7a", "#2f4a57"])}</defs>`;
    t += R(0, 0, 96, 112, `url(#${p}b)`) + `<path d="M0 52 16 40 30 48 48 30 64 44 78 34 96 46V64H0Z" fill="#8ea6b0"/><path d="M0 58 20 48 40 57 60 46 80 56 96 50V66H0Z" fill="#6b8791"/>`;
    t += R(0, 63, 96, 49, `url(#${p}e)`) + `<path d="M0 63 20 72 40 65 60 73 80 66 96 70V63Z" fill="#5d7883" opacity=".55"/>`;
    [[5, 21], [13, 15], [20, 11], [90, 24], [82, 17], [75, 12]].forEach(([x, h]) => (t += `<path d="M${x} ${64 - h}l${h * 0.24} ${h * 0.5}h-${h * 0.09}l${h * 0.16} ${h * 0.5}h-${h * 0.62}l${h * 0.16}-${h * 0.5}h-${h * 0.09}Z" fill="#2f4a4c"/><path d="M${x} ${64 + h * 0.8}l${h * 0.3}-${h * 0.8}h-${h * 0.6}Z" fill="#2c464f" opacity=".5"/>`));
    [[30, 80, 26], [46, 90, 34], [22, 101, 40]].forEach(([x, y, w]) => (t += `<path d="M${x} ${y}h${w}" stroke="#dbe8ea" stroke-width="1" stroke-linecap="round" opacity=".45"/>`));
    return t;
  };
  S.billard = (p) => {
    let t = bg(p, ["#1a1410", "#3a2a1a", "#1a1410"]);
    t += `<defs><radialGradient id="${p}f" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#2fa063"/><stop offset="1" stop-color="#1d7448"/></radialGradient></defs>`;
    t += R(6, 2, 84, 108, "#5a3a20", 8) + R(12, 8, 72, 96, `url(#${p}f)`, 3);
    [[12, 8], [84, 8], [12, 56], [84, 56], [12, 104], [84, 104]].forEach(([x, y]) => (t += C(x, y, 4, "#0c0a08")));
    const ball = (x, y, f, st) => C(x, y + 0.6, 3.6, "rgba(0,0,0,.3)") + C(x, y, 3.6, st ? "#f4f1e6" : f) + (st ? `<path d="M${x - 3.6} ${y}h7.2" stroke="${f}" stroke-width="2.6"/>` : "") + C(x - 1.1, y - 1.2, 1, W + ".7)");
    const B = ["#f2c21a", "#1f4fb8", "#d8282e", "#5a2a8a", "#ee7a1a", "#1f8a4a", "#7a1a22", "#15151a"];
    let i = 0;
    for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) t += ball(48 + (k - r / 2) * 7.4, 36 - r * 6.4, B[i % 8], i++ % 3 === 2);
    t += ball(48, 82, "#f4f1e6");
    t += `<path d="M49 85 62 110" stroke="#e8c060" stroke-width="2.2" stroke-linecap="round"/><path d="M48 80V44" stroke="${W}.35)" stroke-width=".6" stroke-dasharray="2 2"/>`;
    return t;
  };
  S.airhockey = (p) => {
    let t = bg(p, ["#16213d", "#0e1730"]);
    t += R(6, 3, 84, 106, "#dff3ff", 14, ' stroke="#9fb8d8" stroke-width="2.4"');
    t += `<path d="M6 56H90" stroke="#e8323e" stroke-width="1.4"/>` + C(48, 56, 13, "none", ' stroke="#4a8be0" stroke-width="1.2"') + C(48, 56, 2, "#4a8be0");
    t += R(34, 3, 28, 3, "#16213d", 1.5) + R(34, 106, 28, 3, "#16213d", 1.5);
    t += `<path d="M30 3A18 18 0 0 0 66 3M30 109A18 18 0 0 1 66 109" fill="none" stroke="#e8323e" stroke-width="1"/>`;
    const mal = (x, y, f, d) => C(x, y + 1, 8, "rgba(0,0,0,.2)") + C(x, y, 8, f) + C(x, y, 4.4, d) + C(x - 1, y - 1.4, 2.6, W + ".45)");
    t += mal(56, 92, "#ff4d4d", "#c8283a") + mal(40, 22, "#4a8be0", "#2a5aa8");
    t += C(52, 66, 5, "#16213d") + C(51, 65, 1.6, W + ".4)");
    return t;
  };
  /* Galacfish : la mer du monde 1 (« Surface ensoleillée », GFBM), rayons de lumière, bulles, dauphin et tortue */
  S.galac = (p) => {
    let t = `<defs>${lg(p + "b", ["#6fe6ff", "#46c8f2", "#1b8ad0"])}${lg(p + "r", ["#ffffff", "#ffffff00"])}</defs>` + R(0, 0, 96, 112, `url(#${p}b)`);
    [[8, 14], [30, 10], [58, 18], [80, 12]].forEach(([x, w]) => (t += `<path d="M${x} 0h${w}L${x + w * 2 - 6} 112H${x + w - 10}Z" fill="url(#${p}r)" opacity=".16"/>`));
    const r = rnd(31);
    for (let i = 0; i < 16; i++) t += C((r() * 96).toFixed(1), (r() * 112).toFixed(1), (0.5 + r() * 1.2).toFixed(2), "#ffffff", ` opacity="${(0.35 + r() * 0.5).toFixed(2)}"`);
    [[14, 30, 3.2], [84, 58, 2.6], [10, 70, 2], [78, 22, 2.2]].forEach(([x, y, k]) => (t += C(x, y, k, "#dff8ff", ' opacity=".35"') + C(x - k * 0.3, y - k * 0.3, k * 0.35, "#fff", ' opacity=".8"')));
    t += `<g transform="translate(74 92) scale(.9)" opacity=".75"><path d="M-14 0C-8-8 8-9 16-2C10 4-6 6-14 0Z" fill="#7fb8d8"/><path d="M-14 0l-6-6 1 7-1 7z" fill="#7fb8d8"/><path d="M0-6l4-6 2 6z" fill="#7fb8d8"/>${C(10, -2, 1, "#1b3a5a")}</g>`;
    t += `<g transform="translate(18 100)" opacity=".7"><ellipse rx="10" ry="6.5" fill="#6aa86a"/><path d="M-6-3h12M-8 1h16M-3-6v12M3-6v12" stroke="#3f7a46" stroke-width=".8" fill="none"/>${C(11, -2, 3, "#8acb8a")}</g>`;
    return t;
  };
  S.neige = (p) => {
    let t = bg(p, ["#22235a", "#3a3a8a", "#8a8fd0"]) + stars(12, 17, 50, 0.7);
    t += `<path d="M0 74Q30 66 52 72T96 68V112H0Z" fill="#cfd9f0"/><path d="M0 88Q36 80 64 88T96 86V112H0Z" fill="#e8eefa"/>`;
    const man = (x, y, s, sc) => `<g transform="translate(${x} ${y}) scale(${s})">${C(0, 10, 9, "#ffffff")}${C(0, -3, 6.6, "#ffffff")}${R(-5, -6.6, 10, 2.4, sc, 1.2)}<path d="M3-6.6 6 1" stroke="${sc}" stroke-width="2.4" stroke-linecap="round"/>${C(-2.2, -4, 0.9, "#2b2840")}${C(2.2, -4, 0.9, "#2b2840")}<path d="M0-2.6 3.4-1.8 0-1.2z" fill="#ff8a3a"/>${R(-5.6, -16, 11.2, 7, "#2b2840", 1.4)}${R(-7.6, -10, 15.2, 2, "#2b2840", 1)}</g>`;
    t += man(26, 70, 1.1, "#e85a5a") + man(72, 64, 0.85, "#7fd3c8");
    t += C(50, 50, 3.4, "#ffffff") + C(56, 46, 1.6, W + ".6)") + C(60, 43, 1, W + ".4)");
    t += C(40, 98, 4, "#fff") + C(48, 100, 3.4, "#fff") + C(44, 95, 3.2, "#fff");
    for (let i = 0; i < 10; i++) t += C((i * 37 + 5) % 96, (i * 23 + 7) % 64, 0.9, "#fff", ' opacity=".8"');
    return t;
  };
  S.carcache = (p) => {
    let t = bg(p, ["#b8601b", "#7a3a14", "#3a1f12"]);
    for (let i = 0; i < 8; i++) t += `<path d="M0 ${i * 14 + 6}H96" stroke="#2b160c" stroke-opacity=".35" stroke-width=".8"/>`;
    const card = (x, y, e) => R(x, y, 18, 24, e ? "#fffaf0" : "#5ee0d4", 3, ` stroke="${e ? "#e9a63d" : "#2b8a84"}" stroke-width="1"`) + (e ? T(x + 9, y + 16, e, 11, "#000", 400) : C(x + 9, y + 12, 4.4, "#7fffd4", ' opacity=".6"') + C(x + 9, y + 12, 2, "#fffaf0"));
    const E = ["🐠", "", "", "🐙", "", "🦀", "", "", "", "", "🐢", "", "", "🐠", "", ""];
    E.forEach((e, i) => (t += card(6 + (i % 4) * 22, 6 + Math.floor(i / 4) * 26, e)));
    return t;
  };
  S.canal = (p) => {
    let t = `<defs>${lg(p + "e", ["#5fb0cd", "#2f7d9e"])}</defs>` + R(0, 0, 96, 112, "#8fb891");
    t += R(0, 0, 96, 10, "#e4e6dc") + R(0, 102, 96, 10, "#e4e6dc");
    t += R(4, 10, 88, 92, `url(#${p}e)`, 4);
    for (let i = 0; i < 7; i++) t += `<path d="M${8 + ((i * 29) % 80)} ${18 + i * 12}q4-2 8 0" stroke="#eaf6fb" stroke-opacity=".55" stroke-width="1" fill="none"/>`;
    t += R(88, 38, 8, 16, "#7d5f3e", 1) + `<path d="M88 40H96M88 52H96" stroke="#3d2a04" stroke-width="1"/>`;
    const boat = (x, y, w, h, f) => R(x, y, w, h, f, Math.min(w, h) / 2, ' stroke="#3d2a04" stroke-width="1"') + R(x + 2.5, y + 2.5, w - 5, h - 5, "none", Math.min(w, h) / 2 - 2, ` stroke="${W}.45)" stroke-width=".8"`);
    t += boat(8, 40, 34, 13, "#d9776a");
    t += boat(48, 14, 13, 34, "#fdf6e4") + boat(66, 56, 13, 34, "#e8b84a") + boat(14, 62, 34, 13, "#fdf6e4") + boat(22, 82, 13, 18, "#7fa0c8") + boat(66, 14, 22, 13, "#a8c48a");
    return t;
  };
  S.ricochets = (p) => {
    let t = `<defs>${lg(p + "c", ["#f2cf6c", "#f8e6a8", "#bcd9ee"])}${lg(p + "e", ["#5f9fc0", "#0b2f45"])}</defs>`;
    t += R(0, 0, 96, 56, `url(#${p}c)`) + C(68, 30, 8, "#fdf6e4", ' opacity=".9"');
    t += `<path d="M0 54L14 40L24 46L40 32L54 46L66 38L80 48L96 40V56H0Z" fill="#7a8a9a"/><path d="M0 56L12 48L26 52L38 46L56 54L72 48L96 54V58H0Z" fill="#2f5a2a"/>`;
    t += R(0, 56, 96, 40, `url(#${p}e)`);
    t += `<path d="M62 58h12" stroke="#fdf6e4" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>`;
    [[30, 82, 9], [46, 74, 7], [58, 68, 5], [67, 64, 3.6], [73, 61.5, 2.4]].forEach(([x, y, r]) => (t += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.32}" fill="none" stroke="#fdf6e4" stroke-opacity=".75" stroke-width="1"/>`));
    t += `<ellipse cx="78" cy="59.5" rx="2" ry="1" fill="#3b2c1c"/>`;
    t += `<path d="M0 96Q30 90 60 94T96 92V112H0Z" fill="#f2dca6"/>` + `<ellipse cx="20" cy="104" rx="4" ry="2" fill="#a09080"/><ellipse cx="30" cy="106" rx="3" ry="1.6" fill="#7a6a5a"/>`;
    return t;
  };
  S.wd = S.wordle;
  S.quote = S.phrase;
  S.ana = S.mots;
  return S;
})();
/* Héros de chaque tuile : l’illustration du jeu (GIL, la même que dans les salons), sinon un dessin d’ici */
const GHERO = {
  neige:
    '<ellipse cx="32" cy="58" rx="16" ry="3" fill="#000" opacity=".18"/><circle cx="32" cy="44" r="14" fill="#fff"/><circle cx="32" cy="24" r="10" fill="#fff"/><path d="M22 30q10 6 20 0l1 4q-11 6-22 0z" fill="#e85a5a"/><rect x="24" y="8" width="16" height="9" rx="2" fill="#2a2f4a"/><rect x="21" y="16" width="22" height="3" rx="1.5" fill="#2a2f4a"/><circle cx="28" cy="22" r="1.5" fill="#2a2f4a"/><circle cx="36" cy="22" r="1.5" fill="#2a2f4a"/><path d="M32 25l7 2-7 1z" fill="#ff9a3a"/><circle cx="32" cy="40" r="1.6" fill="#2a2f4a"/><circle cx="32" cy="47" r="1.6" fill="#2a2f4a"/><circle cx="52" cy="14" r="5" fill="#fff"/><circle cx="50.5" cy="12.5" r="1.6" fill="#dfe8ff"/>',
  ricochets:
    '<ellipse cx="30" cy="50" rx="22" ry="5" fill="none" stroke="#fdf6e4" stroke-width="2" opacity=".55"/><ellipse cx="30" cy="50" rx="13" ry="3" fill="none" stroke="#fdf6e4" stroke-width="2" opacity=".8"/><path d="M14 46q-2-6 1-10M46 46q2-6-1-10M30 44v-8" stroke="#dff2ff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".75"/><g transform="rotate(-14 44 24)"><ellipse cx="44" cy="27" rx="15" ry="6" fill="#3b2c1c" opacity=".3"/><ellipse cx="44" cy="24" rx="15" ry="6.5" fill="#9a8a78"/><ellipse cx="42" cy="22" rx="10" ry="3.4" fill="#c8b8a4"/><ellipse cx="39" cy="21" rx="4" ry="1.4" fill="#fff" opacity=".6"/></g><path d="M60 14q-6 2-8 6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6" fill="none"/>',
  canal:
    '<ellipse cx="32" cy="54" rx="24" ry="4" fill="#0a3a4a" opacity=".25"/><rect x="8" y="24" width="48" height="24" rx="12" fill="#d9776a" stroke="#3d2a04" stroke-width="2"/><rect x="12" y="28" width="40" height="16" rx="8" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/><rect x="24" y="16" width="16" height="12" rx="3" fill="#fdf6e4" stroke="#3d2a04" stroke-width="2"/><circle cx="32" cy="22" r="2.4" fill="#7fd0c4"/><path d="M6 56q6-3 12 0t12 0 12 0 12 0" stroke="#eaf6fb" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>',
};
function gHero(id) {
  const h = ("ricochets" !== id && window.GIL && GIL[{ ana: "mots", quote: "phrase", wd: "wordle" }[id] || id]) || GHERO[id];
  return h
    ? `<circle cx="48" cy="44" r="34" fill="#fff" opacity=".2"/><circle cx="48" cy="44" r="24" fill="#fff" opacity=".22"/><svg x="18" y="14" width="60" height="60" viewBox="0 0 64 64" overflow="visible">${h}</svg>`
    : "";
}
/* jeux d'arcade dont l'illustration a déjà son décor : elle remplit la vignette, sur la couleur de son fond */
const GPLEIN = { recif: "#083a5a", garde: "#0f4a4a", crabes: "#2a0f3a", bulles: "#0a3a6a" };
function gScene(id, p) {
  if (GPLEIN[id] && window.GIL && GIL[id])
    return `<svg class="rj-sc" viewBox="0 0 96 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="96" height="112" fill="${GPLEIN[id]}"/><svg x="-13" y="-3" width="121.6" height="121.6" viewBox="0 0 64 64" overflow="visible">${GIL[id]}</svg></svg>`;
  const f = GSC[id];
  if (!f) return "";
  try {
    return `<svg class="rj-sc" viewBox="0 0 96 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${f(p || "gs" + id)}<rect width="96" height="112" fill="#081028" opacity=".22"/>${gHero(id)}</svg>`;
  } catch (e) {
    return "";
  }
}
