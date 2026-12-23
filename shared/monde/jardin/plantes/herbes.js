/* Jardin, plantes à feuilles : Anubias, Cabomba, Cabomba rose, Fougère bleue, Posidonie, Herbe lilas. */
(() => {
  const { F, TAU, rng, mix, st, doux, bande, ligne, pied, galets, K, semis, groupe, tige, pt, lin, rad, hal, id, corolle, petale, ici } = JPL.U;

  /* ===== Anubias : larges feuilles vernies sur un gros rhizome, fleurs d'arum ===== */
  function anubias(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("a"), r = rng(o.seed || 77), k = K[e], nuitV = mix(c3, "#0a2a34", 0.45);
    if (!e) return semis(pal, `<path d="M0 -4Q-1 -9 -2 -11" stroke="${c3}" stroke-width="1.800" fill="none"/><path d="M-2 -10C-9 -11 -10 -18 -3 -22 3 -18 3 -12 -2 -10Z" fill="${c2}"/><path d="M-2.300 -11L-3 -20" stroke="${c1}" stroke-width=".9"/>`);
    const defs = [0, 1].map((n) => lin(g + n, [[0, mix(c2, c1, n ? 0.42 : 0.05)], [0.5, mix(c2, c3, n ? 0.05 : 0.4)], [1, mix(c3, nuitV, n ? 0.1 : 0.55)]])).join("") + hal(g + "h", ac) + lin(g + "s", [[0, "#fff"], [0.55, mix(ac, "#fff", 0.55)], [1, mix(ac, c2, 0.45)]]);
    /* feuille : cœur allongé, bord à peine ondulé, nervures courbes, reflet verni */
    const feuille = (l, w, n) => {
      const d = `M0 1C${F(-w * 0.5)} ${F(l * 0.05)} ${F(-w * 1.12)} ${F(-l * 0.1)} ${F(-w)} ${F(-l * 0.36)}C${F(-w * 0.92)} ${F(-l * 0.64)} ${F(-w * 0.34)} ${F(-l * 0.84)} 0 ${F(-l)}C${F(w * 0.34)} ${F(-l * 0.84)} ${F(w * 0.92)} ${F(-l * 0.64)} ${F(w)} ${F(-l * 0.36)}C${F(w * 1.12)} ${F(-l * 0.1)} ${F(w * 0.5)} ${F(l * 0.05)} 0 1Z`;
      let v = "";
      [0.1, 0.27, 0.44, 0.6].forEach((t) => { const q = 0.92 - t * 0.55; v += `M0 ${F(-l * t)}Q${F(-w * q * 0.7)} ${F(-l * (t + 0.05))} ${F(-w * q)} ${F(-l * (t + 0.24))}M0 ${F(-l * t)}Q${F(w * q * 0.7)} ${F(-l * (t + 0.05))} ${F(w * q)} ${F(-l * (t + 0.24))}`; });
      return `<path d="${d}" fill="url(#${g}${n})"/><path d="M0 1L0 ${F(-l)}C${F(w * 0.34)} ${F(-l * 0.84)} ${F(w * 0.92)} ${F(-l * 0.64)} ${F(w)} ${F(-l * 0.36)}C${F(w * 1.12)} ${F(-l * 0.1)} ${F(w * 0.5)} ${F(l * 0.05)} 0 1Z" fill="${nuitV}" opacity=".26"/><path d="${v}" stroke="${mix(c2, c1, 0.6)}" stroke-width=".7" fill="none" opacity="${n ? 0.5 : 0.3}"/><path d="M0 1L0 ${F(-l * 0.95)}" stroke="${mix(c1, "#fff", 0.15)}" stroke-width="1.300" stroke-linecap="round" opacity="${n ? 0.9 : 0.55}"/><path d="M${F(-w * 0.72)} ${F(-l * 0.3)}C${F(-w * 0.7)} ${F(-l * 0.5)} ${F(-w * 0.45)} ${F(-l * 0.66)} ${F(-w * 0.26)} ${F(-l * 0.76)}" stroke="#fff" stroke-width="${F(w * 0.16)}" fill="none" stroke-linecap="round" opacity="${n ? 0.42 : 0.2}"/>`;
    };
    /* pied, attache de la feuille, angle, longueur, demi-largeur, clair, ordre */
    let L = [[-5, -30, -40, -46, 38, 14, 0, 4], [5, 29, -42, 44, 38, 14, 0, 5], [-2, -13, -46, -14, 42, 15, 0, 1], [3, 14, -43, 15, 41, 15, 0, 6], [-10, -36, -17, -74, 33, 13, 1, 7], [10, 36, -18, 72, 33, 13, 1, 8], [-6, -20, -25, -34, 36, 14, 1, 2], [7, 20, -24, 32, 36, 14, 1, 3], [1, 1, -22, 2, 36, 15, 1, 0]].filter((x) => x[7] < [0, 3, 6, 9, 9][e]);
    if (o.seul) L = [[0, -11, -26, -36, 26, 10, 1, 0], [0, 12, -24, 38, 25, 10, 1, 0]];
    let s = o.seul ? "" : pied(38 * k, r) + `<path d="M${F(-24 * k)} -1C${F(-20 * k)} ${F(-9 * k)} ${F(-6 * k)} ${F(-10 * k)} 0 ${F(-8 * k)}S${F(20 * k)} ${F(-8 * k)} ${F(24 * k)} -1Q0 4 ${F(-24 * k)} -1Z" fill="${mix(c3, "#6a5230", 0.45)}"/><path d="M${F(-18 * k)} ${F(-5 * k)}Q0 ${F(-10 * k)} ${F(16 * k)} ${F(-5.5 * k)}" stroke="${mix(c2, "#d8b880", 0.5)}" stroke-width="1.600" stroke-linecap="round" fill="none" opacity=".8"/>`;
    L.forEach(([x0, x, y, a, l, w, n], i) => {
      x0 *= k; x *= k; y *= k; l *= k * (0.94 + r() * 0.12); w *= k;
      a += (r() - 0.5) * 9;
      s += groupe("j-pa", tige([x0, -4], [x0 * 0.9, y * 0.45], [x * 0.75, y * 0.6], [x, y], 2.4 * Math.max(0.7, k), mix(c3, c2, n ? 0.45 : 0.15)) + `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(a)})">${feuille(l, w, n)}</g>`, `--i:${i};transform-origin:${F(x0)}px -4px`);
      n || (o.tips && o.tips.push([x + Math.sin((a * Math.PI) / 180) * l, y - Math.cos((a * Math.PI) / 180) * l]));
      if (e === 4 && !o.nu && !o.seul && i === 3) s += arum(-27, -72, 1, -14) + arum(9, -84, 1.12, 6);
      if (e === 4 && !o.nu && !o.seul && i === 5) s += arum(31, -60, 0.92, 20);
    });
    if (o.seul) s += arum(0, -52, 1.35, 0);
    /* arum : cornet crème autour d'un épi doré */
    function arum(x, y, z, a) {
      return tige([0, -6], [x * 0.2, y * 0.5], [x * 0.9, y * 0.6], [x, y + 8 * z], 1.8, mix(c2, c1, 0.3)) + ici(x, y, `<circle cy="-3" r="15" fill="url(#${g}h)" class="j-hal"/><path d="M0 9C-9 5 -9.500 -6 -2 -15 0 -17.500 1.500 -17.500 2.500 -15 9 -7 8.500 5 0 9Z" fill="url(#${g}s)" stroke="${mix(ac, c2, 0.5)}" stroke-width=".5"/><path d="M.4 5C-1.600 2 -1.700 -4 .2 -8 2 -4 2.200 2 .4 5Z" fill="#f2b63a"/><path d="M-.3 3.500C-.9 0 -.7 -3.500 .1 -6" stroke="#ffe08a" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M0 9C-5 6.500 -7.200 1 -6.200 -4 -4.500 2.500 -1.500 5.500 .4 5.600 3 5.500 5.500 3 6.800 -3 7.600 2.500 5 7 0 9Z" fill="${mix(ac, "#fff", 0.7)}"/><path d="M-5.600 -1C-4.500 3 -2.500 6 0 7.200" stroke="${mix(ac, c2, 0.4)}" stroke-width=".7" fill="none" opacity=".7"/>`, z, a);
    }
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(28 * k, r, e > 1 ? 4 : 2)}`;
  }

  /* ===== Cabomba : étages d'éventails très fins, fleur blanche au sommet ===== */
  function cabomba(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("b"), r = rng(o.seed || 77), k = K[e];
    if (!e) return semis(pal, `<path d="M0 -4L0 -16M0 -10l-6 -4M0 -10l-7 0M0 -10l6 -4M0 -10l7 0M0 -15l-4 -5M0 -15l0 -6M0 -15l4 -5" stroke="${c2}" stroke-width="1.500" stroke-linecap="round" fill="none"/>`);
    const defs = hal(g + "h", ac);
    let L = [[-15, 100, -16, 0, 2], [14, 92, 17, 0, 3], [0, 118, 2, 0, 0], [-7, 74, -22, 1, 4], [8, 70, 23, 1, 1], [1, 58, -4, 1, 5]].filter((x) => x[4] < [0, 2, 4, 6, 6][e]);
    if (o.seul) L = [[0, 58, 0, 1, 0]];
    let s = o.seul ? "" : pied(28 * k, r);
    L.forEach(([x, h, p, n], i) => {
      h *= k * (0.94 + r() * 0.12); x *= k; p *= k;
      const A = [x * 0.5, 0], B = [x * 0.7, -h * 0.35], C = [x + p * 0.4, -h * 0.7], D = [x + p, -h], T = [[], [], []], nv = Math.max(3, Math.round(h / 12.5));
      for (let j = 0; j < nv; j++) {
        const t = 0.12 + (0.86 * j) / (nv - 1), q = pt(A, B, C, D, t), R = (15.5 - 7 * t) * (0.55 + 0.45 * k), haut = j === nv - 1;
        /* deux éventails de côté et un petit devant, chaque rayon se dédouble */
        [[-1, 1.08], [1, 1.08], [0, 0.6]].forEach(([d, z], m) => {
          const nr = d ? 5 : 4;
          for (let a = 0; a < nr; a++) {
            const u = a / (nr - 1) - 0.5, an = d ? d * (1.18 - (haut ? 0.6 : 0)) + u * 1.35 : u * 2.2, l = R * z * (1 - Math.abs(u) * 0.28) * (0.92 + r() * 0.16), X = q[0] + Math.sin(an) * l * 0.62, Y = q[1] - Math.cos(an) * l * 0.5, f = 0.24;
            T[m === 2 ? 2 : a % 2].push(`M${F(q[0])} ${F(q[1])}L${F(X)} ${F(Y)}L${F(X + Math.sin(an - f) * l * 0.42)} ${F(Y - Math.cos(an - f) * l * 0.38)}M${F(X)} ${F(Y)}L${F(X + Math.sin(an + f) * l * 0.42)} ${F(Y - Math.cos(an + f) * l * 0.38)}`);
          }
        });
      }
      const col = n ? [mix(c2, c3, 0.15), mix(c2, c1, 0.35), mix(c1, "#fff", 0.12)] : [mix(c3, c2, 0.3), mix(c2, c3, 0.25), mix(c2, c1, 0.25)];
      let h1 = tige(A, B, C, D, 2 * Math.max(0.7, k), mix(c3, c2, 0.2)) + T.map((q, m) => `<path d="${q.join("")}" stroke="${col[m]}" stroke-width="${m === 2 ? 1 : 1.15}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).join("");
      if (e === 4 && !o.nu && (o.seul || i === 0 || i === 1 || i === 2 || i === 4)) h1 += tige(D, [D[0], D[1] - 3], [D[0] + 1, D[1] - 6], [D[0] + 1, D[1] - 9], 1.2, c2) + ici(D[0] + 1, D[1] - 11, `<circle r="13" fill="url(#${g}h)" class="j-hal"/><g transform="scale(1 .82)">${corolle(3, 7, petale(7.6, 0.72), mix("#ffffff", ac, 0.25), mix(c2, "#fff", 0.35), 60)}${corolle(3, 7, petale(7.4, 0.62), "#fff", mix(c2, "#fff", 0.35))}</g><circle r="2.500" fill="#ffd24a"/><circle cx="-.7" cy="-.7" r=".9" fill="#fff3b0"/>`, o.seul ? 1.35 : 1);
      s += groupe("j-pa", h1, `--i:${i};transform-origin:${F(A[0])}px 0px`);
      n || (o.tips && o.tips.push(D));
    });
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(18 * k, r, 3)}`;
  }

  /* ===== Cabomba rose : plumeaux touffus qui penchent, petites fleurs mauves ===== */
  function plumerose(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("q"), r = rng(o.seed || 77), k = K[e], pied0 = mix(c3, "#4a3a44", 0.35);
    if (!e) return semis(pal, `<path d="M0 -4L0 -12M0 -8l-5 -2M0 -8l5 -2" stroke="${pied0}" stroke-width="1.500" stroke-linecap="round"/><path d="M0 -10C-6 -12 -5 -18 0 -23 5 -18 6 -12 0 -10Z" fill="${c2}"/>`);
    const defs = hal(g + "h", ac) + [0, 1].map((n) => lin(g + n, [[0, mix(c1, "#fff", n ? 0.2 : 0)], [0.45, mix(c2, c1, n ? 0.25 : 0)], [1, pied0]])).join("");
    let L = [[-9, 92, -24, 0, 2], [10, 88, 26, 0, 3], [0, 106, -2, 0, 0], [-6, 62, -34, 1, 4], [7, 60, 35, 1, 5], [-3, 70, -11, 1, 1], [5, 54, 12, 1, 6]].filter((x) => x[4] < [0, 2, 5, 7, 7][e]);
    if (o.seul) L = [[0, 56, 0, 1, 0]];
    let s = o.seul ? "" : pied(30 * k, r);
    L.forEach(([x, h, p, n], i) => {
      h *= k * (0.94 + r() * 0.12); x *= k; p *= k;
      const A = [x * 0.6, 0], B = [x, -h * 0.4], C = [x + p * 0.35, -h * 0.78], D = [x + p, -h], W = 11.5 * (0.55 + 0.45 * k), w = (t) => W * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.13)) ** 0.8 * (t < 0.14 ? t / 0.14 : 1);
      const P = bande(A, B, C, D, w, 13), S = [];
      /* plumeau : silhouette frangée, puis des poils clairs et sombres couchés vers la pointe */
      P[0].forEach((q, j) => { const m = P[2][j]; S.push([q[0] + (q[0] - m[0]) * 0.18, q[1] - 2]); j < 13 && S.push([(q[0] + P[0][j + 1][0]) / 2 * 0.72 + P[2][j][0] * 0.28, (q[1] + P[0][j + 1][1]) / 2]); });
      const R = []; P[1].forEach((q, j) => { const m = P[2][j]; R.push([q[0] + (q[0] - m[0]) * 0.18, q[1] - 2]); j < 13 && R.push([(q[0] + P[1][j + 1][0]) / 2 * 0.72 + P[2][j][0] * 0.28, (q[1] + P[1][j + 1][1]) / 2]); });
      let cl = "", so = "";
      for (let j = 0; j < 22; j++) {
        const t = 0.1 + (j / 22) * 0.88, q = pt(A, B, C, D, t), z = w(t);
        [-1, 1].forEach((d) => { const l = z * (0.72 + r() * 0.42), c = `M${F(q[0])} ${F(q[1])}Q${F(q[0] + d * l * 0.78)} ${F(q[1] - l * 0.3)} ${F(q[0] + d * l * 0.86)} ${F(q[1] - l * 1.25)}`; (d < 0) === (j % 3 > 0) ? (cl += c) : (so += c); });
      }
      let h1 = `<path d="${doux([...S, ...R.reverse()])}" fill="url(#${g}${n})" opacity=".92"/><path d="${so}" stroke="${mix(c3, c2, 0.35)}" stroke-width="1.100" fill="none" stroke-linecap="round" opacity=".55"/><path d="${cl}" stroke="${mix(c1, "#fff", 0.45)}" stroke-width="1.100" fill="none" stroke-linecap="round" opacity="${n ? 0.85 : 0.6}"/>` + tige(A, B, C, pt(A, B, C, D, 0.94), 1.5, mix(c3, c2, 0.3), 0.8);
      h1 += `<path class="j-rou" d="${doux([...S, ...R])}" fill="#ff3d7a" opacity="0"/>`;
      if (e === 4 && !o.nu && (o.seul || i < 3 || i === 4)) h1 += ici(D[0] + p * 0.06, D[1] - 5, `<circle r="13" fill="url(#${g}h)" class="j-hal"/><g transform="scale(1 .86)">${corolle(3, 7, petale(8, 0.7), mix(ac, "#b48aff", 0.42), mix(c2, "#7a4ad0", 0.5), p)}${corolle(3, 5, petale(4.8, 0.46), mix(ac, "#fff", 0.5), mix(c2, "#7a4ad0", 0.4), 60 + p)}</g><circle r="1.900" fill="#ffd86a"/>`, o.seul ? 1.35 : 1);
      s += groupe("j-pa", h1, `--i:${i};transform-origin:${F(A[0])}px 0px`);
      i < 3 && o.tips && o.tips.push(D);
    });
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(20 * k, r, 3)}`;
  }

  /* ===== Fougère bleue : frondes découpées, crosses enroulées, campanules ===== */
  function fougere(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("f"), r = rng(o.seed || 77), k = K[e];
    const crosse = (x, y, z, d, w) => { let p = ""; for (let i = 0; i <= 26; i++) { const a = i * 0.36, q = 7.2 * (1 - i / 30) * z; p += (i ? "L" : "M") + F(x + d * (-Math.cos(a) * q + 7.2 * z)) + " " + F(y - Math.sin(a) * q); } return `<path d="${p}" stroke="${mix(c2, c1, 0.55)}" stroke-width="${F(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" stroke="${mix(c1, "#fff", 0.4)}" stroke-width="${F(w * 0.3)}" fill="none" stroke-linecap="round" opacity=".7" transform="translate(-.4 -.5)"/>`; };
    if (!e) return semis(pal, `<path d="M0 -4Q-2 -9 -4 -13" stroke="${c2}" stroke-width="2.400" fill="none" stroke-linecap="round"/>${crosse(-4, -13, 0.5, 1, 2.2)}`);
    const defs = hal(g + "h", ac) + [0, 1].map((n) => lin(g + n, [[0, mix(c2, c1, n ? 0.62 : 0.2)], [1, mix(c3, c2, n ? 0.35 : 0.05)]], 0, -80, 0, 0, 1)).join("") + lin(g + "c", [[0, mix(ac, "#fff", 0.5)], [0.5, mix(c1, "#c4a8ff", 0.45)], [1, mix(c2, "#8a5ae8", 0.5)]], 0, 0, 1, 0.5);
    /* fronde : nervure courbée, folioles de chaque côté, les gauches claires et les droites dans l'ombre */
    const fronde = (l, cb, n) => {
      const A = [0, 0], B = [cb * 0.05, -l * 0.4], C = [cb * 0.35, -l * 0.8], D = [cb, -l], m = Math.max(5, Math.round(l / 5.6));
      let G = "", H = "";
      for (let j = 0; j < m; j++) {
        const t = 0.16 + (0.8 * j) / (m - 1), q = pt(A, B, C, D, t), q2 = pt(A, B, C, D, Math.min(1, t + 0.03)), a = Math.atan2(q2[0] - q[0], -(q2[1] - q[1])), z = l * 0.29 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.2)) ** 0.9 + 2;
        [-1, 1].forEach((d) => {
          const b = a + d * (1.12 - t * 0.35), ux = Math.sin(b), uy = -Math.cos(b), nx = -uy, ny = ux, w = z * 0.085 + 0.75, P = (u, v) => F(q[0] + ux * z * u + nx * w * v) + " " + F(q[1] + uy * z * u + ny * w * v), c = `M${P(0, -0.7)}C${P(0.35, -1.2)} ${P(0.8, -0.9)} ${P(1, 0)}C${P(0.8, 0.9)} ${P(0.35, 1.2)} ${P(0, 0.7)}Z`;
          d < 0 ? (G += c) : (H += c);
        });
      }
      const p = pt(A, B, C, D, 0.97);
      return `<path d="${H}" fill="${n ? mix(c2, c3, 0.3) : mix(c3, c2, 0.4)}"/><path d="${G}${ligne([[p[0] - 2, p[1] + 3], [p[0] + cb * 0.05, p[1] - 5], [p[0] + 2, p[1] + 3]])}Z" fill="url(#${g}${n})"/>` + tige(A, B, C, D, 1.7, n ? mix(c1, "#fff", 0.25) : mix(c2, c1, 0.4), 0.95);
    };
    let L = [[-24, 80, -10, 0, 2], [26, 77, 12, 0, 3], [2, 88, 6, 0, 0], [-56, 62, -18, 0, 5], [57, 62, 18, 0, 6], [-40, 62, -14, 1, 1], [40, 58, 15, 1, 4], [-12, 58, -8, 1, 7], [15, 52, 9, 1, 8]].filter((x) => x[4] < [0, 3, 6, 9, 9][e]);
    if (o.seul) L = [[-22, 42, -8, 1, 0], [24, 38, 8, 1, 0]];
    let s = o.seul ? "" : pied(34 * k, r);
    const camp = (x, y, d, z) => ici(x, y, `<circle cy="4" r="12" fill="url(#${g}h)" class="j-hal"/><path d="M0 -1C-4.600 -.6 -4 5 -6 9.500 -4.200 8.600 -3.600 10.800 -2 9.200 -1.200 11.400 1.200 11.400 2 9.200 3.600 10.800 4.200 8.600 6 9.500 4 5 4.600 -.6 0 -1Z" fill="url(#${g}c)" stroke="${mix(c2, c3, 0.3)}" stroke-width=".5"/><path d="M-2.400 1.500C-3 3.500 -3 5.500 -3.700 7.500" stroke="#fff" stroke-width="1.100" stroke-linecap="round" fill="none" opacity=".85"/><path d="M0 9.300v2.800" stroke="#fff3c0" stroke-width="1.200" stroke-linecap="round"/>`, z, d * -12);
    /* crosse : tige qui s'enroule, puis porte ses campanules quand elle fleurit */
    const haute = (x, h, d, z, i) => {
      const t = tige([x * 0.3, -2], [x * 0.5, -h * 0.4], [x, -h * 0.6], [x, -h], 2.6 * z, mix(c2, c1, 0.5)) + crosse(x, -h, z, d, 2.6 * z);
      const f = e === 4 && !o.nu ? [[0.62, -d], [0.8, d], [0.97, -d]].map(([u, c], j) => { const q = pt([x * 0.3, -2], [x * 0.5, -h * 0.4], [x, -h * 0.6], [x, -h], u); return tige(q, [q[0] + c * 3, q[1] - 3], [q[0] + c * 6, q[1] - 2], [q[0] + c * 7, q[1] + 1], 1, mix(c2, c1, 0.25)) + camp(q[0] + c * 7, q[1] + 2, c, (1.18 - j * 0.1) * z); }).join("") : "";
      return groupe("j-pa j-cro", t + f, `--i:${i};--a:${d * 9}deg;transform-origin:${F(x * 0.3)}px -2px`);
    };
    L.forEach(([a, l, cb, n], i) => {
      a += (r() - 0.5) * 7;
      s += `<g transform="rotate(${F(a)})">${groupe("j-pa", fronde(l * k * (0.94 + r() * 0.12), cb * k, n), `--i:${i};--a:${F(-a * 0.3)}deg`)}</g>`;
      const q = (a * Math.PI) / 180;
      n || (o.tips && o.tips.push([Math.sin(q) * l * k + cb * k * Math.cos(q), -Math.cos(q) * l * k]));
      if (!o.seul && e > 1 && i === (e === 2 ? 2 : 4)) s += haute(-20 * k, 96 * k, 1, k, 3) + (e > 2 ? haute(25, 84, -1, 0.92, 5) : "");
    });
    if (o.seul) s += haute(0, 56, 1, 1.15, 0);
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(26 * k, r, e > 1 ? 4 : 2)}`;
  }

  /* ===== Posidonie : herbier dense de longues lanières plates, épis pâles ===== */
  function posidonie(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("o"), r = rng(o.seed || 77), k = K[e], pro = pal === JPL.E.posidonie.pal, mer = pro ? mix(c2, "#1f9a9a", 0.42) : c2, fon = pro ? mix(c3, "#0c4a5a", 0.4) : c3;
    if (!e) return semis(pal, `<path d="M-2 -4C-3 -10 -6 -14 -7 -20L-4 -20C-2 -15 0 -10 0 -4Z" fill="${mer}"/><path d="M0 -4C0 -12 3 -17 4 -23L7 -22C6 -16 3 -10 2 -4Z" fill="${mix(mer, c1, 0.4)}"/>`);
    const T = [[fon, mix(fon, mer, 0.55), mix(mer, c1, 0.1)], [mix(fon, mer, 0.4), mer, mix(mer, c1, 0.45)], [mix(fon, mer, 0.6), mix(mer, c1, 0.2), mix(c1, "#fff", 0.1)]];
    const defs = hal(g + "h", ac) + T.map((t, i) => lin(g + i, [[0, t[2]], [0.5, t[1]], [1, t[0]]], 0, -112, 0, 0, 1)).join("");
    let L = [];
    for (let i = 0; i < 17; i++) { const u = (i % 2 ? 1 : -1) * Math.ceil(i / 2) / 8, n = i % 3; L.push([u * 17, [112, 92, 70][n] * (1 - Math.abs(u) * 0.24) * (0.9 + r() * 0.16), u * 34 + 7 + (r() - 0.5) * 10, n, i]); }
    L = L.filter((x) => x[4] < [0, 6, 11, 17, 17][e]).sort((a, b) => a[3] - b[3]);
    if (o.seul) L = [[-3, 52, -9, 1, 0], [3, 48, 10, 2, 0]];
    let s = o.seul ? "" : pied(28 * k, r);
    const epi = (x, h, p, i) => {
      const A = [x * 0.5, -3], B = [x * 0.6, -h * 0.4], C = [x + p * 0.4, -h * 0.75], D = [x + p, -h];
      let b = "";
      for (let j = 0; j < 7; j++) { const q = pt(A, B, C, D, 0.66 + j * 0.055), d = j % 2 ? 1 : -1, z = 1 - j * 0.07; b += `<g transform="translate(${F(q[0] + d * 2.6 * z)} ${F(q[1])}) rotate(${d * 32}) scale(${z.toFixed(2)})"><path d="M0 3.500C-3.300 2 -3.100 -3.500 0 -5.500 3.100 -3.500 3.300 2 0 3.500Z" fill="${j % 2 ? mix(ac, mer, 0.22) : mix(ac, "#fff", 0.4)}" stroke="${mix(mer, ac, 0.35)}" stroke-width=".5"/><path d="M0 -5L${d * 1.2} -7.600M0 -5L${-d * 1} -7.200" stroke="#ffe9a0" stroke-width=".9" stroke-linecap="round"/></g>`; }
      return groupe("j-pa", tige(A, B, C, D, 1.8, mix(mer, c1, 0.35)) + ici(D[0], D[1] + h * 0.15, `<ellipse rx="13" ry="20" fill="url(#${g}h)" class="j-hal"/>`) + `<g class="j-pfl">${b}</g>`, `--i:${i};--x:${F(x + p)};transform-origin:${F(A[0])}px 0px`);
    };
    L.forEach(([x, h, p, n], i) => {
      x *= k; h *= k; p *= k;
      const B = bande([x, 0], [x * 1.05, -h * 0.4], [x + p * 0.35, -h * 0.75], [x + p, -h], (t) => 3.1 * (0.6 + 0.4 * k) * (t > 0.93 ? Math.sqrt(Math.max(0.04, 1 - ((t - 0.93) / 0.075) ** 2)) : 0.8 + 0.2 * Math.min(1, t * 4)), 9), m = B[2];
      s += groupe("j-pa", `<path d="${doux([...B[0], ...B[1].slice().reverse()])}" fill="url(#${g}${n})"/><path d="${doux([...m, ...B[1].slice().reverse()])}" fill="${fon}" opacity=".24"/><path d="${ligne(B[0].map((q, j) => [q[0] * 0.55 + m[j][0] * 0.45, q[1] * 0.55 + m[j][1] * 0.45]).slice(1, 9))}" stroke="${mix(c1, "#fff", 0.35)}" stroke-width=".9" fill="none" stroke-linecap="round" opacity="${[0.28, 0.5, 0.75][n]}"/>`, `--i:${i};--x:${F(x + p)};transform-origin:${F(x)}px 0px`);
      n === 0 && o.tips && o.tips.push([x + p, -h]);
      if (e === 4 && !o.nu && !o.seul && i === 9) s += epi(-10, 98, -12, 4) + epi(8, 88, 24, 7);
    });
    if (e === 4 && !o.nu) s += o.seul ? epi(0, 62, 0, 0) : epi(1, 72, 3, 9);
    /* souche fibreuse */
    if (!o.seul) s += `<path d="M${F(-15 * k)} 1C${F(-13 * k)} ${F(-9 * k)} ${F(13 * k)} ${F(-9 * k)} ${F(16 * k)} 1Q0 4 ${F(-15 * k)} 1Z" fill="#8a6a44"/><path d="M${F(-10 * k)} 0l${F(2 * k)} ${F(-6 * k)}M${F(-4 * k)} 1l${F(1 * k)} ${F(-7 * k)}M${F(3 * k)} 1l${F(-1 * k)} ${F(-7 * k)}M${F(9 * k)} 0l${F(-2 * k)} ${F(-6 * k)}" stroke="#c9a878" stroke-width="1.100" stroke-linecap="round" opacity=".8"/>`;
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(22 * k, r, 3)}`;
  }

  /* ===== Herbe lilas : rubans fins qui vrillent, fleurs montées sur ressort ===== */
  function lilas(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("v"), r = rng(o.seed || 77), k = K[e], bas = mix(c3, "#2a6a6a", 0.35);
    if (!e) return semis(pal, `<path d="M0 -4C-6 -8 3 -12 -3 -16 -7 -19 0 -22 1 -24" stroke="${c2}" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M2 -4C6 -8 2 -11 7 -15" stroke="${c1}" stroke-width="2.200" fill="none" stroke-linecap="round"/>`);
    const defs = hal(g + "h", ac) + [0, 1].map((n) => lin(g + n, [[0, mix(c1, "#fff", n ? 0.3 : 0.05)], [0.5, mix(c2, c1, n ? 0.45 : 0.15)], [1, mix(bas, c2, 0.35)]], 0, -124, 0, 0, 1) + lin(g + "d" + n, [[0, mix(c2, c3, n ? 0.2 : 0.4)], [1, bas]], 0, -124, 0, 0, 1)).join("");
    /* ruban vrillé : on voit tour à tour l'endroit clair et l'envers foncé */
    const ruban = (x, h, p, n, ph) => {
      const A = [x, 0], B = [x * 1.4, -h * 0.35], C = [x + p * 1.3, -h * 0.68], D = [x + p, -h], N = 34, w = 3.7 * (0.55 + 0.45 * k), tours = 1.2 + h / 62, M = [], W = [], Y = [];
      for (let i = 0; i <= N; i++) { const t = i / N, q = pt(A, B, C, D, t); M.push([q[0] + Math.sin(t * tours * 6.28 + ph) * 4.6 * Math.min(1, t * 2.2) * (0.5 + 0.5 * k), q[1]]); Y.push(Math.sin(t * tours * 6.28 + ph) * w * 0.75 * Math.min(1, t * 6)); W.push(Math.cos(t * tours * 6.28 + ph) * w * (t > 0.86 ? (1 - t) / 0.14 : 1)); }
      let av = "", ar = "", seg = [], sg = 0;
      const fin = () => { if (seg.length > 1) { const P = seg.map(([i, v]) => [M[i][0] - v, M[i][1] + Y[i]]), Q = seg.map(([i, v]) => [M[i][0] + v, M[i][1] - Y[i]]).reverse(), c = "M" + [...P, ...Q].map((q) => F(q[0]) + " " + F(q[1])).join("L") + "Z"; sg > 0 ? (av += c) : (ar += c); } };
      for (let i = 0; i <= N; i++) { const v = Math.max(0.42 * w * (1 - i / N) ** 0.35 + 0.3, Math.abs(W[i]) * 0.92), q = W[i] >= 0 ? 1 : -1; if (q !== sg && seg.length) { seg.push([i, v]); fin(); seg = [[i, v]]; } sg = q; seg.push([i, v]); }
      fin();
      return `<path d="${ar}" fill="url(#${g}d${n})" stroke="url(#${g}d${n})" stroke-width=".7" stroke-linejoin="round"/><path d="${av}" fill="url(#${g}${n})" stroke="url(#${g}${n})" stroke-width=".7" stroke-linejoin="round"/>`;
    };
    /* ressort : la tige de la fleur s'enroule en tire-bouchon */
    const ressort = (x, h, z, i) => {
      const n = 9, H = h * 0.62, y0 = -h * 0.38;
      let ar = "", av = "";
      for (let j = 0; j < n; j++) { const y = y0 - (H * j) / n, d = H / n, R = (4.4 - j * 0.16) * z; ar += `M${F(x + R)} ${F(y)}Q${F(x)} ${F(y - d * 0.05)} ${F(x - R)} ${F(y - d * 0.5)}`; av += `M${F(x - R)} ${F(y - d * 0.5)}Q${F(x)} ${F(y - d * 1.05)} ${F(x + R)} ${F(y - d)}`; }
      const f = e === 4 && !o.nu ? ici(x, -h - 6 * z, `<circle r="15" fill="url(#${g}h)" class="j-hal"/><g transform="scale(1 .84)">${corolle(3, 8, petale(9.6, 0.86), mix(c1, "#fff", 0.25), mix(c2, c3, 0.15), 60)}${corolle(3, 8, petale(8.6, 0.7), mix(c1, "#fff", 0.62), mix(c2, c3, 0.1))}</g><circle r="2.800" fill="${mix(ac, "#ffe27a", 0.75)}"/><circle cx="-.8" cy="-.8" r="1" fill="#fff"/>`, z) : `<path d="M${F(x)} ${F(-h + 1)}C${F(x - 3.4 * z)} ${F(-h - 3 * z)} ${F(x - 2 * z)} ${F(-h - 7 * z)} ${F(x)} ${F(-h - 8 * z)}C${F(x + 2 * z)} ${F(-h - 7 * z)} ${F(x + 3.4 * z)} ${F(-h - 3 * z)} ${F(x)} ${F(-h + 1)}Z" fill="${mix(c1, c2, 0.3)}"/>`;
      return groupe("j-pa j-res", tige([x * 0.4, 0], [x * 0.5, y0 * 0.4], [x, y0 * 0.6], [x + 4.4 * z, y0], 1.7 * z, mix(c2, bas, 0.3)) + `<path d="${ar}" stroke="${mix(c3, c2, 0.35)}" stroke-width="${F(1.7 * z)}" fill="none" stroke-linecap="round"/><path d="${av}" stroke="${mix(c1, c2, 0.25)}" stroke-width="${F(1.9 * z)}" fill="none" stroke-linecap="round"/>` + f, `--i:${i};transform-origin:${F(x)}px 0px`);
    };
    let L = [[-9, 104, -26, 0, 2], [10, 110, 24, 0, 1], [-2, 124, -6, 0, 0], [5, 116, 10, 0, 5], [-12, 74, -30, 1, 4], [12, 78, 30, 1, 3], [-5, 84, -14, 1, 6], [6, 70, 14, 1, 7], [0, 58, 2, 1, 8]].filter((x) => x[4] < [0, 3, 6, 9, 9][e]);
    if (o.seul) L = [[-3, 48, -12, 1, 0], [3, 44, 13, 1, 0]];
    let s = o.seul ? "" : pied(26 * k, r);
    L.forEach(([x, h, p, n], i) => {
      s += groupe("j-pa", ruban(x * k, h * k * (0.93 + r() * 0.14), p * k, n, r() * 6), `--i:${i};transform-origin:${F(x * k)}px 0px`);
      n || (o.tips && o.tips.push([(x + p) * k, -h * k]));
      if (!o.seul && e > 2 && i === 3) s += ressort(-18, 88, 1, 2) + ressort(20, 80, 0.95, 4);
    });
    s += o.seul ? ressort(0, 56, 1.3, 0) : e > 2 ? ressort(2, 62, 1, 6) : "";
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(20 * k, r, 3)}`;
  }

  JPL.ajouter("anubias", { HT: 90, z: 0.8, pal: ["#a6e08a", "#3f9e5c", "#17563f", "#fff6e0"], f: anubias });
  JPL.ajouter("cabomba", { HT: 128, z: 0.86, pal: ["#c6ee9a", "#6cbf52", "#2a6e3a", "#fffbe8"], f: cabomba });
  JPL.ajouter("plumerose", { HT: 112, z: 0.88, pal: ["#ffc2c4", "#ee6f94", "#8f2a5a", "#f0dcff"], f: plumerose });
  JPL.ajouter("fougere", { HT: 106, z: 0.8, pal: ["#a8d4ff", "#3f7fe0", "#1c3a86", "#e4efff"], f: fougere });
  JPL.ajouter("posidonie", { HT: 114, z: 0.9, pal: ["#a4e0ee", "#3a86c8", "#1c4476", "#f2f6d8"], f: posidonie });
  JPL.ajouter("lilas", { HT: 126, z: 0.86, pal: ["#e2ccff", "#a27cf0", "#4c3396", "#fff0ff"], f: lilas });
})();
