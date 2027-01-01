/* Les habitants du verger, dans le même style que ../eau/vedettes.js : pieds vers y = 17. */
Object.assign(VEDETTES, {
  /* le hérisson, tourné vers la droite : une boule de piquants, un museau clair ; ses fruits se posent dessus (DOS) */
  herisson(c, f, t) {
    const v = Math.sin(t * 1.7) * 0.02,
      P = "#f6dcb8";
    for (const [x, d] of [[-13, 0], [-4, 1.6], [8, 0.8], [16, 2.4]]) {
      c.fillStyle = "#c99a78";
      ell(c, x, 15.6 + Math.max(0, Math.sin(t * 2 + d)) * -0.4, 4.4, 2.6);
      c.fill();
    }
    c.save();
    c.scale(1 + v, 1 - v);
    piece(c, "heDos", 50, "", [-34, -30, 64, 50], (c) => {
      c.beginPath();
      c.rect(-60, -60, 120, 75.5);
      c.clip();
      /* trois rangs de piquants, du fond vers l'avant */
      for (const [n, r0, l, w, a, b] of [[30, 20, 12, 3.4, "#5e4238", "#a58468"], [26, 16, 12.5, 3.6, "#75543f", "#cfae88"], [20, 10, 12.5, 3.6, "#8a6549", "#ecd2a6"]]) {
        for (let i = 0; i < n; i++) {
          const g = lerp(PI * 0.86, PI * 2.02, i / (n - 1)),
            X = -4 + Math.cos(g) * r0 * 1.12,
            Y = 7 + Math.sin(g) * r0 * 0.98,
            q = g + 0.12 * Math.sin(i * 7);
          c.save();
          c.translate(X, Y);
          c.rotate(q);
          c.beginPath();
          c.moveTo(-4, -w);
          c.quadraticCurveTo(l * 0.5, -w * 0.7, l, 0);
          c.quadraticCurveTo(l * 0.5, w * 0.7, -4, w);
          c.closePath();
          const k = c.createLinearGradient(-2, 0, l, 0);
          k.addColorStop(0, a);
          k.addColorStop(1, b);
          c.fillStyle = k;
          c.fill();
          c.restore();
        }
        ell(c, -4, 8, r0 * 1.12, r0 * 0.9);
        c.fillStyle = a;
        c.fill();
      }
      for (let i = 0; i < 30; i++) {
        const q = i * 2.39996,
          r = Math.sqrt(i / 30) * 17,
          X = -7 + Math.cos(q) * r * 1.1,
          Y = 4 + Math.sin(q) * r * 0.72;
        trait(c, [X + 3, Y + 3, X, Y, X - 3.4, Y - 4], 1.5, i % 2 ? "rgba(236,210,166,.75)" : "rgba(94,66,56,.6)");
      }
    }, 6);
    /* son visage et son ventre clairs */
    piece(c, "heTete", 50, "", [-14, -16, 46, 34], (c) => {
      c.beginPath();
      c.moveTo(4, -9);
      c.bezierCurveTo(14, -12, 20, -4, 23, 2);
      c.bezierCurveTo(26, 3.4, 29.6, 4.4, 30, 7);
      c.bezierCurveTo(30, 9.6, 25, 10.8, 21, 12);
      c.bezierCurveTo(16, 16.4, 0, 17, -9, 15.6);
      c.bezierCurveTo(-13, 14.4, -6, 11, -2, 6);
      c.bezierCurveTo(1, 2, -1, -6, 4, -9);
      c.closePath();
      chair(c, P, [-12, -10, 42, 28], { ...DOUX, om: 0.16 });
      halo(c, 14, 8.6, 5, "#ff8fb0", 0.5);
      /* l'oreille */
      ell(c, 3.6, -7, 4.6, 5, -0.4);
      chair(c, "#e2b88e", [-1, -12, 9, 10], { ...DOUX, om: 0.2 });
      ell(c, 4, -6.4, 2.4, 2.8, -0.4);
      c.fillStyle = "rgba(226,120,120,.5)";
      c.fill();
    });
    c.fillStyle = "#3b2c42";
    ell(c, 29.4, 6, 2.7, 2.3, 0.2);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.8)";
    ell(c, 28.8, 5.1, 0.8, 0.5);
    c.fill();
    petitOeil(c, 15.6, 1.4, 2.7 * agrandi(f), regard(f, t));
    if (f === "ok") levre(c, f, 21.6, 9.4, 2.6);
    else if (f === "oh") levre(c, f, 23, 10, 2);
    else trait(c, [19.4, 9.6, 21.8, 11.4, 24.6, 10], 1);
    c.restore();
  },
  /* la mésange : elle bat des ailes sur place */
  oiseau(c, f, t) {
    const a = Math.sin(t * 15);
    c.save();
    c.translate(0, Math.sin(t * 15 + 2) * 1.1);
    const aile = (s, k, z) => {
      c.save();
      c.translate(-2 + s, -3);
      c.rotate(-0.5 - a * 0.72);
      c.beginPath();
      c.moveTo(3, 2);
      c.bezierCurveTo(-4, -9, -18, -14, -25, -11);
      c.bezierCurveTo(-23, -4, -12, 5, 1, 6);
      c.closePath();
      chair(c, k, [-25, -14, 28, 20], { ...DOUX, om: 0.24 });
      for (const [x, y] of [[-20, -9], [-14, -5], [-8, -2]]) trait(c, [x, y, x + 5, y + 2, x + 11, y + 5], 1, "rgba(240,250,255,.5)");
      c.restore();
    };
    aile(3, "#5d8fcf");
    /* la queue */
    c.beginPath();
    c.moveTo(-10, 5);
    c.quadraticCurveTo(-20, 7, -27, 13);
    c.quadraticCurveTo(-18, 15, -8, 11);
    c.closePath();
    chair(c, "#5b8ccc", [-27, 5, 20, 10], { ...DOUX });
    piece(c, "oisCorps", 50, "", [-14, -20, 34, 36], (c) => {
      c.beginPath();
      c.moveTo(2, -18);
      c.bezierCurveTo(12, -19, 17, -11, 15, -3);
      c.bezierCurveTo(14, 8, 5, 14.5, -4, 13);
      c.bezierCurveTo(-13, 11, -13, 3, -8, -4);
      c.bezierCurveTo(-6, -9, -7, -17, 2, -18);
      c.closePath();
      chair(c, "#6fa4e0", [-13, -19, 30, 34], { ...DOUX, om: 0.22, f(c) {
        /* le ventre jaune, la joue blanche */
        c.fillStyle = "#ffd86a";
        c.beginPath();
        c.moveTo(18, -4);
        c.bezierCurveTo(6, -4, 1, 2, -9, 9);
        c.lineTo(-6, 18);
        c.lineTo(18, 16);
        c.closePath();
        c.fill();
        c.fillStyle = "#ffffff";
        ell(c, 7, -7, 6.4, 5, 0.2);
        c.fill();
        c.fillStyle = "rgba(40,60,120,.75)";
        ell(c, 4, -17.4, 9, 4.6, 0.1);
        c.fill();
        halo(c, 5, -4, 4, "#ff8fb0", 0.5);
      } });
    });
    c.beginPath();
    c.moveTo(14.4, -10.6);
    c.quadraticCurveTo(20.6, -9.4, 21.6, -7);
    c.quadraticCurveTo(18, -5.6, 14.6, -5.8);
    c.closePath();
    chair(c, "#f2a33e", [14, -11, 8, 6], { ...DOUX });
    petitOeil(c, 9, -10, 2.4 * agrandi(f), regard(f, t));
    aile(0, "#7fb2ea");
    c.restore();
  },
  /* le papillon, vu de trois quarts */
  papillon(c, f, t) {
    const a = 0.84 + 0.2 * Math.sin(t * 7);
    c.save();
    c.translate(0, Math.sin(t * 7 + 1.4) * 2 - 1);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s * a, 1);
      piece(c, "papAile", 50, "", [0, -26, 32, 46], (c) => {
        for (const [P, k, y] of [[[1, 0, 10, -26, 32, -26, 29, -8, 22, 1, 1, 3], "#ffa24d", -26], [[1, 2, 14, 0, 26, 6, 22, 15, 14, 22, 3, 14], "#ff7f8e", 0]]) {
          c.beginPath();
          c.moveTo(P[0], P[1]);
          c.bezierCurveTo(P[2], P[3], P[4], P[5], P[6], P[7]);
          c.bezierCurveTo(P[8], P[9], P[8], P[9], P[10], P[11]);
          c.closePath();
          chair(c, k, [0, y, 30, 24], { ...DOUX, om: 0.16 });
        }
        c.fillStyle = "rgba(255,250,214,.9)";
        for (const [x, y, r] of [[20, -14, 3.6], [12, -8, 2.2], [15, 10, 2.8]]) rond(c, x, y, r), c.fill();
      });
      c.restore();
    }
    ell(c, 0, 1, 3.4, 11);
    chair(c, "#7a5a8e", [-4, -10, 8, 22], { ...DOUX });
    for (const s of [-1, 1]) {
      trait(c, [s, -13, s * 4, -20, s * 8, -21], 0.9);
      rond(c, s * 8, -21, 1.3);
      c.fillStyle = TRAITV;
      c.fill();
    }
    rond(c, 0, -10, 6.4);
    chair(c, "#a685bb", [-7, -17, 14, 14], { ...DOUX, om: 0.14 });
    halo(c, -3.6, -7.4, 2.4, "#ff8fb0", 0.6);
    halo(c, 3.6, -7.4, 2.4, "#ff8fb0", 0.6);
    petitOeil(c, -2.6, -10.4, 1.8 * agrandi(f), regard(f, t));
    petitOeil(c, 2.6, -10.4, 1.8 * agrandi(f), regard(f, t));
    levre(c, f === "ok" ? "n" : f, 0, -7.2, 1.5);
    c.restore();
  },
  /* le papillon de nuit : le même, en bleu de lune */
  papillonN(c, f, t) {
    const a = 0.84 + 0.2 * Math.sin(t * 7);
    c.save();
    c.translate(0, Math.sin(t * 7 + 1.4) * 2 - 1);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s * a, 1);
      piece(c, "papAileN", 50, "", [0, -26, 32, 46], (c) => {
        for (const [P, k, y] of [[[1, 0, 10, -26, 32, -26, 29, -8, 22, 1, 1, 3], "#a9b8f4", -26], [[1, 2, 14, 0, 26, 6, 22, 15, 14, 22, 3, 14], "#8f86dc", 0]]) {
          c.beginPath();
          c.moveTo(P[0], P[1]);
          c.bezierCurveTo(P[2], P[3], P[4], P[5], P[6], P[7]);
          c.bezierCurveTo(P[8], P[9], P[8], P[9], P[10], P[11]);
          c.closePath();
          chair(c, k, [0, y, 30, 24], { ...DOUX, om: 0.16 });
        }
        c.fillStyle = "rgba(255,250,214,.9)";
        for (const [x, y, r] of [[20, -14, 3.6], [12, -8, 2.2], [15, 10, 2.8]]) rond(c, x, y, r), c.fill();
      });
      c.restore();
    }
    ell(c, 0, 1, 3.4, 11);
    chair(c, "#5a5690", [-4, -10, 8, 22], { ...DOUX });
    for (const s of [-1, 1]) {
      trait(c, [s, -13, s * 4, -20, s * 8, -21], 0.9);
      rond(c, s * 8, -21, 1.3);
      c.fillStyle = TRAITV;
      c.fill();
    }
    rond(c, 0, -10, 6.4);
    chair(c, "#c3bdea", [-7, -17, 14, 14], { ...DOUX, om: 0.14 });
    halo(c, -3.6, -7.4, 2.4, "#ff8fb0", 0.6);
    halo(c, 3.6, -7.4, 2.4, "#ff8fb0", 0.6);
    petitOeil(c, -2.6, -10.4, 1.8 * agrandi(f), regard(f, t));
    petitOeil(c, 2.6, -10.4, 1.8 * agrandi(f), regard(f, t));
    levre(c, f === "ok" ? "n" : f, 0, -7.2, 1.5);
    c.restore();
  },
  /* l'abeille, ronde et duveteuse */
  abeille(c, f, t) {
    const a = Math.sin(t * 26);
    c.save();
    c.translate(0, Math.sin(t * 3) * 1.4);
    for (const [x, r, s] of [[-5, -0.5, 0.86], [1, 0.16, 1]]) {
      c.save();
      c.translate(x, -9);
      c.rotate(r - 0.4 + a * 0.2);
      ell(c, 0, -10, 6.4 * s, 11 * s, 0);
      const g = c.createLinearGradient(0, -20, 0, 0);
      g.addColorStop(0, "rgba(255,255,255,.92)");
      g.addColorStop(1, "rgba(190,226,250,.62)");
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = "rgba(110,150,200,.4)";
      c.lineWidth = 0.8;
      c.stroke();
      c.restore();
    }
    piece(c, "abCorps", 50, "", [-23, -14, 44, 30], (c) => {
      c.beginPath();
      c.moveTo(-23, 1);
      c.quadraticCurveTo(-20, -1, -18, -2);
      c.lineTo(-18, 5);
      c.closePath();
      c.fillStyle = "#5b4258";
      c.fill();
      ell(c, 0, 1, 19.6, 13.4);
      chair(c, "#ffc83f", [-20, -13, 40, 27], { ...DOUX, om: 0.2, f(c) {
        c.lineCap = "butt";
        for (const [x, w] of [[-13, 5], [-4, 5.6]]) {
          c.strokeStyle = "rgba(84,58,70,.88)";
          c.lineWidth = w;
          c.beginPath();
          c.arc(x + 26, 1, 26, PI * 0.8, PI * 1.2);
          c.stroke();
        }
        halo(c, 9, 6, 6, "#ff8fb0", 0.6);
      } });
    });
    for (const [x, d] of [[9, 0], [14, 3]]) {
      trait(c, [x, -10, x + 1 + d * 0.4, -17, x + 5 + d * 0.4, -18], 1);
      rond(c, x + 5 + d * 0.4, -18, 1.5);
      c.fillStyle = TRAITV;
      c.fill();
    }
    petitOeil(c, 7.4, -1.6, 2.2 * agrandi(f), regard(f, t));
    petitOeil(c, 14.6, -1.8, 1.9 * agrandi(f), regard(f, t));
    levre(c, f === "ok" ? "n" : f, 11.4, 3, 2);
    c.restore();
  },
  /* le lapin, tourné vers la droite : une boule de pelage, deux longues oreilles */
  lapin(c, f, t) {
    const F = "#e9d8c6",
      v = Math.sin(t * 1.7) * 0.02,
      o = Math.sin(t * 1.3) * 0.05 + (f === "oh" ? -0.08 : f === "ok" ? 0.06 : 0);
    c.save();
    c.scale(1 + v, 1 - v);
    /* la queue, puis l'oreille du fond */
    rond(c, -17.6, 8.6, 5.6);
    chair(c, "#fffaf4", [-24, 2, 12, 12], { ...DOUX, om: 0.14 });
    const oreille = (x, y, r, k, a) => {
      c.save();
      c.translate(x, y);
      c.rotate(r + o * a);
      piece(c, "laOr" + k, 50, "", [-8, -27, 16, 30], (c) => {
        c.beginPath();
        c.moveTo(-4, 2);
        c.bezierCurveTo(-9, -10, -6, -25, 0, -25.6);
        c.bezierCurveTo(6.4, -25, 8.6, -10, 4.4, 2);
        c.closePath();
        chair(c, k ? F : "#d6c0ac", [-8, -26, 16, 28], { ...DOUX, om: 0.18 });
        if (!k) return;
        c.beginPath();
        c.moveTo(-1.8, -2);
        c.bezierCurveTo(-5, -10, -3.4, -20, 0, -21);
        c.bezierCurveTo(3.8, -20, 5.4, -10, 2.2, -2);
        c.closePath();
        c.fillStyle = "rgba(244,150,160,.62)";
        c.fill();
      });
      c.restore();
    };
    oreille(9.6, -13.4, 0.3, 0, 0.7);
    piece(c, "laCorps", 50, "", [-20, -12, 42, 32], (c) => {
      /* le dos rond, la cuisse, les pattes de devant */
      c.beginPath();
      c.moveTo(6, -6);
      c.bezierCurveTo(-6, -10, -19, -2, -18.6, 8);
      c.bezierCurveTo(-18.4, 15, -14, 17, -6, 17);
      c.lineTo(11, 17);
      c.bezierCurveTo(17, 16, 17, 4, 14, -2);
      c.closePath();
      chair(c, F, [-19, -9, 36, 26], { ...DOUX, om: 0.22, f(c) {
        halo(c, 9, 10, 9, "#fffaf4", 0.95);
      } });
      ell(c, -8.4, 9, 9.2, 7.8, -0.2);
      c.fillStyle = al("#c9ae96", 0.28);
      c.fill();
      ell(c, -9, 8.4, 8.4, 7);
      c.fillStyle = "#efe0d0";
      c.fill();
      for (const [x, w] of [[-6, 7.4], [10, 4.6]]) {
        ell(c, x, 15.6, w, 2.6);
        chair(c, "#fbf0e4", [x - w, 13, 2 * w, 5.2], { ...DOUX, om: 0.16 });
      }
    });
    oreille(3.4, -14, -0.12, 1, 1);
    piece(c, "laTete", 50, "", [-9, -20, 32, 28], (c) => {
      c.beginPath();
      c.moveTo(5, -18);
      c.bezierCurveTo(14, -19, 20, -12, 21, -5.4);
      c.bezierCurveTo(21.6, 0, 17, 4.8, 9, 5);
      c.bezierCurveTo(-1, 5.2, -6.6, 0, -6.4, -7);
      c.bezierCurveTo(-6.2, -13, -1.6, -17.6, 5, -18);
      c.closePath();
      chair(c, F, [-7, -18, 28, 23], { ...DOUX, om: 0.16, f(c) {
        halo(c, 17, -0.6, 8, "#fffaf4", 0.95);
        halo(c, 7.6, -0.4, 4.4, "#ff8fb0", 0.55);
      } });
    });
    c.fillStyle = "#e58a94";
    c.beginPath();
    c.moveTo(17.8, -5.6);
    c.quadraticCurveTo(20.4, -6.8, 21.8, -5);
    c.quadraticCurveTo(20.6, -2.8, 19.4, -3);
    c.closePath();
    c.fill();
    petitOeil(c, 10.2, -7.6, 2.6 * agrandi(f), regard(f, t));
    if (f === "ok") levre(c, f, 16.4, -0.6, 2.5);
    else if (f === "oh") levre(c, f, 17.6, -0.4, 2.2);
    else trait(c, [18.6, -2.8, 17.6, 0, 14.4, -0.4], 0.9);
    c.restore();
  },
  /* l'écureuil, tourné vers la droite : sa grande queue en panache, une noisette dans les mains */
  ecureuil(c, f, t) {
    const F = "#d9783e",
      v = Math.sin(t * 1.9) * 0.018,
      q = Math.sin(t * 1.4) * 0.05;
    c.save();
    c.scale(1 + v, 1 - v);
    c.save();
    c.translate(-9, 14);
    c.rotate(q);
    piece(c, "ecQueue", 50, "", [-22, -42, 34, 46], (c) => {
      c.beginPath();
      c.moveTo(4, 2);
      c.bezierCurveTo(-10, 6, -19, -4, -17, -17);
      c.bezierCurveTo(-15.6, -26, -20, -30, -14, -37);
      c.bezierCurveTo(-8, -42.6, 4, -40, 5, -31);
      c.bezierCurveTo(5.4, -26.6, 1.4, -24.6, -1.4, -26.4);
      c.bezierCurveTo(-1, -18, 7, -14, 6, -4);
      c.closePath();
      chair(c, "#e48a4a", [-19, -40, 26, 44], { ...DOUX, om: 0.24, f(c) {
        halo(c, -7, -31, 9, "#ffd9a8", 0.75);
      } });
      for (const L of [[-2, -1, -13, -6, -12, -18], [-12, -20, -11, -27, -14, -31], [1, -4, -7, -9, -7, -19], [-6, -22, -5, -30, -8, -35]]) trait(c, L, 0.9, "rgba(150,70,30,.32)");
    });
    c.restore();
    piece(c, "ecCorps", 50, "", [-14, -10, 32, 30], (c) => {
      c.beginPath();
      c.moveTo(3, -7);
      c.bezierCurveTo(-7, -6, -12, 3, -11.6, 11);
      c.bezierCurveTo(-11.4, 16, -7, 17, -2, 17);
      c.lineTo(9, 17);
      c.bezierCurveTo(15, 16, 14, 3, 11, -4);
      c.closePath();
      chair(c, F, [-12, -8, 27, 25], { ...DOUX, om: 0.22, f(c) {
        ell(c, 9, 8, 6.4, 10, 0.1);
        c.fillStyle = "#fff0dc";
        c.fill();
      } });
      ell(c, -4, 11, 7, 6.2, -0.2);
      c.fillStyle = "#e08c50";
      c.fill();
      for (const [x, w] of [[-2, 6.4], [9, 4.6]]) {
        ell(c, x, 15.8, w, 2.3);
        chair(c, "#c9683a", [x - w, 13.4, 2 * w, 4.8], { ...DOUX, om: 0.16 });
      }
    });
    piece(c, "ecTete", 50, "", [-9, -28, 32, 34], (c) => {
      /* les oreilles et leur petit pinceau */
      for (const [x, y, r, k] of [[8.6, -15.4, 0.3, "#c2662f"], [-0.6, -15.4, -0.3, F]]) {
        c.save();
        c.translate(x, y);
        c.rotate(r);
        trait(c, [0, -5, 0.4, -9, -0.6, -11], 1.5, "#a8542a");
        c.beginPath();
        c.moveTo(-4, 2);
        c.quadraticCurveTo(-3.6, -5, 0, -8.4);
        c.quadraticCurveTo(3.6, -5, 4, 2);
        c.closePath();
        chair(c, k, [-4, -8, 8, 10], { ...DOUX, om: 0.16 });
        c.restore();
      }
      c.beginPath();
      c.moveTo(4, -17);
      c.bezierCurveTo(13, -18, 18, -11.4, 20.6, -5.6);
      c.bezierCurveTo(21.6, -1.4, 16, 3.4, 8, 3.6);
      c.bezierCurveTo(-1.6, 3.8, -6.6, -1.6, -6.4, -7.6);
      c.bezierCurveTo(-6.2, -13, -2, -16.6, 4, -17);
      c.closePath();
      chair(c, F, [-7, -17, 28, 21], { ...DOUX, om: 0.16, f(c) {
        c.fillStyle = "#fff0dc";
        ell(c, 15, 0, 9, 5.4, 0.2);
        c.fill();
        halo(c, 6.6, -0.8, 4.2, "#ff8f8f", 0.55);
      } });
    });
    c.fillStyle = "#4a2c34";
    ell(c, 20, -5.8, 1.9, 1.5, 0.3);
    c.fill();
    petitOeil(c, 9.6, -7.4, 2.5 * agrandi(f), regard(f, t));
    if (f === "ok") levre(c, f, 15.8, -1.4, 2.4);
    else if (f === "oh") levre(c, f, 17, -1.4, 2);
    else trait(c, [18.8, -3.4, 17.6, -0.6, 14.4, -1], 0.95);
    /* la noisette, tenue à deux mains */
    c.save();
    c.translate(17, 7 + Math.sin(t * 3) * 0.3);
    ell(c, 0, 1, 4.6, 5);
    chair(c, "#c98a4c", [-5, -4, 10, 10], { ...DOUX, om: 0.2 });
    c.beginPath();
    c.moveTo(-5, -0.6);
    c.quadraticCurveTo(0, -7.6, 5, -0.6);
    c.quadraticCurveTo(0, 1.6, -5, -0.6);
    c.fillStyle = "#8a5a34";
    c.fill();
    c.restore();
    trait(c, [6.4, 3, 7.6, 7.6, 13.4, 8.4], 3.6, "#c9683a");
    rond(c, 13.6, 8.4, 2.1);
    c.fillStyle = "#e48a4a";
    c.fill();
    c.restore();
  },
  /* la grenouille, de face : assise, les yeux sur la tête, le ventre clair */
  grenouille(c, f, t) {
    const F = "#7ccc5c",
      v = Math.sin(t * 2) * 0.03;
    c.save();
    c.scale(1 + v * 0.5, 1 - v * 0.5);
    piece(c, "grCorps", 50, "", [-24, -6, 48, 26], (c) => {
      for (const s of [-1, 1]) {
        /* les grandes pattes pliées */
        ell(c, s * 13.4, 9, 8.6, 8, s * 0.4);
        chair(c, "#66b84e", [s * 13.4 - 9, 1, 18, 17], { ...DOUX, om: 0.24 });
        ell(c, s * 14.6, 15.6, 8, 2.4);
        chair(c, "#8ad66a", [s * 14.6 - 8, 13, 16, 5], { ...DOUX, om: 0.14 });
      }
      c.beginPath();
      c.moveTo(-11, -4);
      c.bezierCurveTo(-14, 8, -12, 17, 0, 17);
      c.bezierCurveTo(12, 17, 14, 8, 11, -4);
      c.closePath();
      chair(c, F, [-13, -5, 26, 22], { ...DOUX, om: 0.18, f(c) {
        ell(c, 0, 10, 8.4, 10);
        c.fillStyle = "#f2f8d0";
        c.fill();
      } });
      for (const s of [-1, 1]) {
        trait(c, [s * 10, 4, s * 9.6, 10, s * 6.6, 14.8], 4, "#66b84e");
        ell(c, s * 6.4, 15.8, 4, 1.8);
        chair(c, "#8ad66a", [s * 6.4 - 4, 14, 8, 4], { ...DOUX, om: 0.1 });
      }
    });
    piece(c, "grTete", 50, "", [-19, -24, 38, 28], (c) => {
      for (const s of [-1, 1]) {
        rond(c, s * 8.6, -15.6, 6.4);
        chair(c, F, [s * 8.6 - 7, -22, 14, 14], { ...DOUX, om: 0.14 });
      }
      c.beginPath();
      c.moveTo(0, -16.4);
      c.bezierCurveTo(12, -16.6, 17.4, -9.6, 17, -4);
      c.bezierCurveTo(16.4, 1.4, 9, 3, 0, 3);
      c.bezierCurveTo(-9, 3, -16.4, 1.4, -17, -4);
      c.bezierCurveTo(-17.4, -9.6, -12, -16.6, 0, -16.4);
      c.closePath();
      chair(c, F, [-17, -17, 34, 20], { ...DOUX, om: 0.16, f(c) {
        c.fillStyle = "rgba(242,248,208,.85)";
        ell(c, 0, 2.6, 13, 4.6);
        c.fill();
        halo(c, -11, -4.4, 4.4, "#ff9aa8", 0.65);
        halo(c, 11, -4.4, 4.4, "#ff9aa8", 0.65);
      } });
      c.fillStyle = "rgba(60,110,50,.6)";
      for (const s of [-1, 1]) ell(c, s * 1.8, -9, 0.6, 0.8), c.fill();
    });
    for (const s of [-1, 1]) {
      rond(c, s * 8.6, -15.6, 4.2);
      c.fillStyle = "#fbfff0";
      c.fill();
      petitOeil(c, s * 8.4, -15.4, 2.7 * agrandi(f), regard(f, t));
    }
    if (f === "ok") levre(c, f, 0, -4.4, 4.6);
    else if (f === "oh") levre(c, f, 0, -4.6, 3);
    else trait(c, [-6.4, -4.8, 0, -0.6, 6.4, -4.8], 1.05);
    c.restore();
  },
});
/* où les fruits se posent sur le dos du hérisson */
const DOS = [[-20, -10, -0.5], [-5, -19, -0.12], [-13.5, -26, -0.25], [8, -14, 0.4], [-24, -22, -0.6], [2, -28, 0.15], [-7, -34, -0.1], [-17, -33.5, -0.35], [3.5, -36, 0.2], [-1.5, -10.5, 0.1]];
