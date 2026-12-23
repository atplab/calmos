/* Jardin, les algues : Kelp doré, Kelp géant, Laminaire, Algue rubis, Laitue de mer, Raisin de mer. */
(() => {
  const { F, TAU, rng, mix, st, doux, bande, ligne, pied, galets, K, semis, groupe, tige, pt, lin, rad, hal, id, corolle, petale, ici } = JPL.U;

  /* crampon : petites racines qui serrent la roche */
  const crampon = (x, w, c, cl, n = 6) => { let d = ""; for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5; d += `M${F(x + u * w * 0.35)} -9Q${F(x + u * w * 0.9)} -8 ${F(x + u * w * 1.15)} ${F(2 - Math.abs(u) * 1.5)}`; } return `<path d="${d}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${cl}" stroke-width="1" stroke-linecap="round" fill="none" opacity=".55" transform="translate(-.6 -.6)"/>`; };

  /* ===== Kelp géant : très hautes tiges souples, une feuille dentée par flotteur ===== */
  function kelpgeant(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("k"), r = rng(o.seed || 77), k = K[e], brun = mix(c3, "#5a3410", 0.45);
    if (!e) return semis(pal, `<path d="M0 -4C-2 -9 2 -12 0 -17" stroke="${brun}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M0 -12C6 -13 9 -18 14 -18 10 -13 6 -9 0 -12Z" fill="${c2}"/><circle cx="0" cy="-18" r="3.600" fill="${c1}"/>`);
    const defs = hal(g + "h", ac) + rad(g + "b", [[0, "#fff6c8"], [0.35, c1], [0.8, mix(c2, "#e08a20", 0.35)], [1, brun]], 0.36, 0.32, 0.72) + [0, 1].map((n) => lin(g + n, [[0, mix(c2, brun, n ? 0.05 : 0.35)], [0.45, mix(c2, c1, n ? 0.55 : 0.12)], [1, mix(c1, "#fff", n ? 0.18 : 0)]], 0, 0, 1, 0)).join("");
    /* feuille couchée vers la droite : bord denté, froncée au milieu */
    const lame = (l, w, n) => {
      const H = [], B = [], m = 7;
      for (let i = 0; i <= m; i++) { const t = i / m, z = w * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.13)) ** 0.75 * (t > 0.92 ? 0.35 : 1), y = -l * 0.16 * Math.sin(t * 2.4) + l * 0.1 * t * t; H.push([t * l, y - z - (i % 2 ? 0.9 : 0)]); B.push([t * l, y + z + (i % 2 ? 0 : 0.9)]); }
      const M = H.map((q, i) => [q[0], (q[1] + B[i][1]) / 2]);
      return `<path d="${doux([...H, ...B.slice().reverse()])}" fill="url(#${g}${n})"/><path d="${doux([...M, ...B.slice().reverse()])}" fill="${brun}" opacity=".22"/><path d="${ligne(M)}" stroke="${mix(c1, "#fff", 0.35)}" stroke-width=".9" fill="none" opacity=".75"/><path d="${[2, 4, 6].map((i) => `M${F(H[i][0])} ${F(H[i][1] + w * 0.35)}q${F(l * 0.05)} ${F(w * 0.3)} 0 ${F(w * 0.55)}`).join("")}" stroke="${brun}" stroke-width=".7" fill="none" opacity=".35"/>`;
    };
    const mod = [0, 1].map((n) => [0, 1].map((v) => `<g id="${g}l${n}${v}">${lame(28, 4.900 + v * 0.7, n)}</g>`).join("")).join("");
    let L = [[-13, 146, -24, 0, 1], [14, 134, 25, 0, 2], [0, 168, 3, 0, 0], [-6, 94, -30, 1, 3], [8, 84, 29, 1, 4]].filter((x) => x[4] < [0, 1, 3, 5, 5][e]);
    if (o.seul) L = [[0, 60, 0, 1, 0]];
    let s = o.seul ? "" : pied(32 * k, r) + crampon(0, 34 * Math.max(0.6, k), brun, c2);
    L.forEach(([x, h, p, n], i) => {
      x *= k; h *= k * (0.94 + r() * 0.12); p *= k;
      const A = [x * 0.45, -3], B = [x * 1.8, -h * 0.34], C = [x - p * 0.3, -h * 0.68], D = [x + p, -h], nb = Math.max(2, Math.round(h / 18)), z = 0.55 + 0.45 * k;
      let ar = "", av = "";
      for (let j = 0; j < nb; j++) {
        const t = 0.2 + (0.76 * j) / (nb - 1 || 1), q = pt(A, B, C, D, t), d = (j + i) % 2 ? 1 : -1, l = (31 - 11 * t) * z * (0.9 + r() * 0.2), a = -28 - 26 * t + (r() - 0.5) * 12;
        const f = `<g class="j-pa" style="--i:${j};--a:${F(d * 16)}deg;transform-origin:${F(q[0])}px ${F(q[1])}px"><g transform="translate(${F(q[0])} ${F(q[1])}) scale(${d} 1) rotate(${F(a)})"><use href="#${g}l${n}${j % 4 > 1 ? 1 : 0}" transform="translate(5 0) scale(${(l / 28).toFixed(2)})"/><ellipse cx="3.600" rx="${F(4.2 * z)}" ry="${F(3.2 * z)}" fill="url(#${g}b)"/><ellipse cx="2.600" cy="-1.100" rx="1.200" ry=".8" fill="#fff" opacity=".8"/></g></g>`;
        j % 2 ? (av += f) : (ar += f);
      }
      /* fleur : petit soleil aux longs pétales au sommet */
      const f = e === 4 && !o.nu && (o.seul || i < 3) ? ici(D[0], D[1] - 5, `<circle r="16" fill="url(#${g}h)" class="j-hal"/>${corolle(11, 11, petale(11, 0.27), mix(ac, "#ffd23a", 0.35), mix(c2, "#d07a10", 0.5), 6)}${corolle(11, 7, petale(7.6, 0.27), mix(ac, "#fff", 0.55), mix(c1, "#e09a20", 0.4), 22)}<circle r="3.400" fill="${mix(c2, "#c86a14", 0.6)}"/><circle cx="-1" cy="-1" r="1.300" fill="#ffd890"/>`, o.seul ? 1.25 : 1) : `<g transform="translate(${F(D[0])} ${F(D[1])}) rotate(-70)"><use href="#${g}l${n}0" transform="scale(${(0.55 * z).toFixed(2)})"/></g>`;
      s += groupe("j-pa j-rev", ar + tige(A, B, C, D, 2.7 * Math.max(0.7, k), brun) + tige(A, B, C, D, 1.1, mix(c2, c1, 0.3), 0.8) + av + f, `--i:${i};--a:${F(p > 0 ? 5 : -5)}deg;transform-origin:${F(A[0])}px 0px`);
      i < 3 && o.tips && o.tips.push(D);
    });
    return `<defs>${defs}${mod}</defs>${s}${o.seul ? "" : galets(28 * k, r, 3)}`;
  }

  /* ===== Kelp doré : une corde, un gros flotteur, et sa chevelure de rubans ===== */
  function kelp(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("j"), r = rng(o.seed || 77), k = K[e], brun = mix(c3, "#3c2c08", 0.35);
    if (!e) return semis(pal, `<path d="M0 -4C-3 -10 3 -12 0 -18" stroke="${brun}" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M1 -21C8 -26 10 -20 12 -14M-1 -21C-7 -25 -9 -20 -10 -15" stroke="${c2}" stroke-width="2.200" stroke-linecap="round" fill="none"/><circle cy="-20" r="4.200" fill="${mix(c2, c1, 0.4)}"/>`);
    const defs = hal(g + "h", ac) + rad(g + "b", [[0, "#fffbe0"], [0.3, c1], [0.75, mix(c2, c3, 0.12)], [1, brun]], 0.35, 0.3, 0.78) + [0, 1, 2].map((n) => lin(g + n, [[0, [mix(c2, c3, 0.45), mix(c2, c3, 0.12), mix(c2, c1, 0.45)][n]], [1, [mix(c2, c3, 0.15), mix(c2, c1, 0.4), mix(c1, "#fff", 0.2)][n]]])).join("") + lin(g + "t", [[0, mix(c2, c1, 0.5)], [0.5, mix(c2, c3, 0.3)], [1, brun]], 0, 0, 1, 0);
    /* ruban de la chevelure : part du flotteur, monte un peu puis retombe en ondulant */
    const ruban = (x, y, d, l, w, n, i) => {
      const B = bande([x, y], [x + d * l * 0.32, y - l * 0.42], [x + d * l * 0.62, y - l * 0.02], [x + d * l * 0.58, y + l * 0.52], (t) => w * (0.45 + 0.55 * Math.min(1, t * 3.5)) * (t > 0.7 ? Math.max(0.12, 1 - ((t - 0.7) / 0.32) ** 2) : 1), 7), on = (P, q) => P.map((v, j) => [v[0] + Math.sin(j * 1.9 + i * 1.7 + q) * w * 0.42 * Math.min(1, j / 2), v[1]]);
      const G = on(B[0], 0), Dr = on(B[1], 0.7), M = on(B[2], 0.35);
      return groupe("j-pa", `<path d="${doux([...G, ...Dr.slice().reverse()])}" fill="url(#${g}${n})"/><path d="${doux([...M, ...(d > 0 ? G : Dr).slice().reverse()])}" fill="${n ? c3 : brun}" opacity=".2"/><path d="${ligne(M)}" stroke="${n === 2 ? "#fff" : c1}" stroke-width=".9" fill="none" opacity="${[0.3, 0.45, 0.65][n]}"/>`, `--i:${i};--a:${d * 7}deg;transform-origin:${F(x)}px ${F(y)}px`);
    };
    let L = [[-9, 108, -30, 0.84, 1], [13, 84, 34, 0.72, 2], [0, 152, 6, 1, 0]].filter((x) => x[4] < [0, 1, 2, 3, 3][e]);
    if (o.seul) L = [[0, 62, 0, 0.62, 0]];
    let s = o.seul ? "" : pied(34 * k, r) + crampon(0, 38 * Math.max(0.6, k), brun, mix(c2, c3, 0.3), 7);
    L.forEach(([x, h, p, z, ,], i) => {
      x *= k; h *= k; p *= k; z *= 0.5 + 0.5 * k;
      const A = [x * 0.5, -4], B = [x * 0.4 - p * 0.5, -h * 0.36], C = [x + p * 1.1, -h * 0.62], D = [x + p, -h + 12 * z], T = bande(A, B, C, D, (t) => (1.7 + 2.6 * t * t * t) * z, 10), Y = D[1] - 9 * z;
      let ar = "", av = "";
      [[-1, 78, 0], [1, 74, 0], [-0.45, 70, 0], [0.5, 66, 0], [-1.15, 56, 1], [1.12, 60, 1], [-0.7, 78, 1], [0.78, 74, 1]].forEach(([d, l, n], j) => { ar += ruban(D[0] + d * 3 * z, Y - 4 * z, d, l * z * (0.92 + r() * 0.16), 5.4 * z, n, j); });
      [[-0.85, 48, 2], [0.95, 44, 2], [0.35, 58, 2]].forEach(([d, l, n], j) => { av += ruban(D[0] + d * 3 * z, Y - 3 * z, d, l * z, 4.6 * z, n, j + 3); });
      const cl = (dx, dy, a, q) => `<g class="j-pfl" transform="translate(${F(D[0] + dx * z)} ${F(Y + dy * z)}) rotate(${a}) scale(${q})"><path d="M0 0C-1 -4 -1 -6 0 -8" stroke="${mix(c2, c3, 0.3)}" stroke-width="1.400" fill="none"/><path d="M0 -7C-5.500 -8 -6 -14 -7.500 -18 -5 -17 -4 -19.500 -2.200 -17.500 -1 -20 1 -20 2.200 -17.500 4 -19.500 5 -17 7.500 -18 6 -14 5.500 -8 0 -7Z" fill="${mix(ac, "#ff8a3a", 0.62)}" stroke="${mix(c3, "#b04a10", 0.6)}" stroke-width=".6"/><path d="M-3 -10C-3.800 -12.500 -4 -14.500 -4.800 -16.500" stroke="#fff" stroke-width="1.200" stroke-linecap="round" fill="none" opacity=".75"/><path d="M-1 -17v-3.500M1.200 -17l.6 -3" stroke="#fff2a8" stroke-width="1" stroke-linecap="round"/></g>`;
      s += groupe("j-pa j-cor", `<path d="${doux([...T[0], ...T[1].slice().reverse()])}" fill="url(#${g}t)"/><path d="${ligne(T[0].map((q, j) => [q[0] * 0.6 + T[2][j][0] * 0.4, q[1]]))}" stroke="${mix(c1, "#fff", 0.2)}" stroke-width="${F(0.9 * z)}" fill="none" opacity=".6"/>${ar}<ellipse cx="${F(D[0])}" cy="${F(Y)}" rx="${F(9 * z)}" ry="${F(10.5 * z)}" fill="url(#${g}b)"/>${av}<ellipse cx="${F(D[0] - 3 * z)}" cy="${F(Y - 3.6 * z)}" rx="${F(2.4 * z)}" ry="${F(1.7 * z)}" fill="#fff" opacity=".85" transform="rotate(-30 ${F(D[0] - 3 * z)} ${F(Y - 3.6 * z)})"/>` + (e === 4 && !o.nu ? `<ellipse cx="${F(D[0])}" cy="${F(Y - 10 * z)}" rx="${F(22 * z)}" ry="${F(16 * z)}" fill="url(#${g}h)" class="j-hal"/>` + cl(-6, -6, -46, z) + cl(6.5, -6, 44, z) + cl(0, -8, -4, z * 1.12) : ""), `--i:${i};--a:${p > 0 ? 9 : p < 0 ? -9 : 10}deg;transform-origin:${F(A[0])}px 0px`);
      o.tips && (o.tips.push([D[0], Y - 14 * z]), o.tips.push([D[0] - 30 * z, Y + 12 * z]), o.tips.push([D[0] + 30 * z, Y + 12 * z]));
    });
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(30 * k, r, 3)}`;
  }

  /* ===== Laminaire : de grandes mains brunes et vernies, ouvertes sur leur tige ===== */
  function laminaire(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("m"), r = rng(o.seed || 77), k = K[e], nuitB = mix(c3, "#2e1a10", 0.5);
    if (!e) return semis(pal, `<path d="M0 -4V-11" stroke="${c3}" stroke-width="2.600" stroke-linecap="round"/><path d="M-1 -10C-7 -13 -7 -18 -6 -21 -4 -18 -3 -17 -1.500 -16 -2 -19 -1 -22 0 -24 1 -22 2 -19 1.500 -16 3 -17 4 -18 6 -21 7 -18 7 -13 1 -10Z" fill="${c2}"/>`);
    const defs = hal(g + "h", ac) + [0, 1].map((n) => lin(g + n, [[0, n ? mix(c1, "#fff", 0.05) : mix(c2, c1, 0.3)], [0.45, n ? mix(c2, c1, 0.12) : mix(c2, c3, 0.35)], [1, n ? mix(c3, c2, 0.25) : nuitB]], -40, -70, 0, 6, 1)).join("");
    /* main : la paume s'ouvre en doigts en lanière */
    const main = (R, n, i, W) => {
      const nd = R > 40 ? 7 : 6, ouv = W || 1.9;
      let ds = "", pm = "", rf = "", sm = "";
      for (let j = 0; j < nd; j++) {
        const u = j / (nd - 1) - 0.5, a = u * ouv, l = R * 1.12 * (1 - Math.abs(u) * 0.4) * (0.93 + r() * 0.14), x0 = Math.sin(a) * R * 0.2, y0 = -Math.cos(a) * R * 0.2, cb = u * R * 0.3 + (r() - 0.5) * R * 0.2;
        const D = [Math.sin(a) * l + cb, -Math.cos(a) * l + Math.abs(u) * R * 0.18], B = bande([x0 * 0.4, y0 * 0.4], [x0 * 1.7, y0 * 1.9], [Math.sin(a) * l * 0.72, -Math.cos(a) * l * 0.82], D, (t) => R * 0.074 * (0.92 + 0.4 * Math.sin(t * 3.1)) * (t > 0.86 ? Math.sqrt(Math.max(0.03, 1 - ((t - 0.86) / 0.142) ** 2)) : 1), 6);
        const c = doux([...B[0], ...B[1].slice().reverse()]);
        const doigt = `<path d="${c}" fill="url(#${g}${n})"/><path d="${doux([...B[2], ...B[1].slice().reverse()])}" fill="${nuitB}" opacity=".24"/><path d="${ligne(B[0].map((q, m) => [q[0] * 0.5 + B[2][m][0] * 0.5, q[1] * 0.5 + B[2][m][1] * 0.5]).slice(2, 6))}" stroke="#fff" stroke-width="${F(R * 0.028)}" stroke-linecap="round" fill="none" opacity="${n ? 0.6 : 0.3}"/>`;
        ds += groupe("j-pa", doigt, `--i:${j};--a:${F(-u * 46)}deg`);
      }
      pm = `<path d="M0 4C${F(-R * 0.1)} ${F(-R * 0.04)} ${F(-R * 0.34)} ${F(-R * 0.1)} ${F(-R * 0.33)} ${F(-R * 0.26)}C${F(-R * 0.3)} ${F(-R * 0.4)} ${F(-R * 0.12)} ${F(-R * 0.44)} 0 ${F(-R * 0.44)}S${F(R * 0.3)} ${F(-R * 0.4)} ${F(R * 0.33)} ${F(-R * 0.26)}C${F(R * 0.34)} ${F(-R * 0.1)} ${F(R * 0.1)} ${F(-R * 0.04)} 0 4Z" fill="url(#${g}${n})"/><path d="M0 4C${F(R * 0.1)} ${F(-R * 0.04)} ${F(R * 0.34)} ${F(-R * 0.1)} ${F(R * 0.33)} ${F(-R * 0.26)}C${F(R * 0.26)} ${F(-R * 0.2)} ${F(R * 0.1)} ${F(-R * 0.2)} 0 4Z" fill="${nuitB}" opacity=".3"/><path d="M${F(-R * 0.23)} ${F(-R * 0.2)}Q${F(-R * 0.2)} ${F(-R * 0.31)} ${F(-R * 0.08)} ${F(-R * 0.35)}" stroke="#fff" stroke-width="${F(R * 0.045)}" stroke-linecap="round" fill="none" opacity="${n ? 0.65 : 0.3}"/>`;
      return ds + pm;
    };
    /* rosette nacrée posée dans la paume */
    const ros = (y, z) => ici(0, y, `<circle r="15" fill="url(#${g}h)" class="j-hal"/>${corolle(8, 8.5, petale(8.6, 0.42), mix(ac, "#ff9a7a", 0.5), mix(c3, "#b04a3a", 0.5))}${corolle(8, 5.5, petale(5.6, 0.42), mix(ac, "#fff", 0.4), mix(c2, "#e07a5a", 0.4), 22)}<circle r="2" fill="#fff6c8"/>`, z);
    let L = [[-12, 48, -24, 42, 0, 1, -27], [13, 43, 26, 40, 0, 2, 27], [0, 72, 0, 50, 0, 0, 0], [-6, 22, -19, 35, 1, 3, -22], [8, 20, 21, 33, 1, 4, 24]].filter((x) => x[5] < [0, 1, 3, 5, 5][e]);
    if (o.seul) L = [[0, 34, 0, 30, 1, 0, 0]];
    let s = o.seul ? "" : pied(34 * k, r) + crampon(0, 36 * Math.max(0.6, k), nuitB, c3, 7);
    L.forEach(([x, h, p, R, n, , a], i) => {
      x *= k; h *= k; p *= k; R *= k * (0.95 + r() * 0.1);
      a += (r() - 0.5) * 6;
      const A = [x * 0.5, -4], B = [x * 0.9, -h * 0.45], C = [x + p * 0.45, -h * 0.75], D = [x + p, -h];
      s += groupe("j-pa j-tig", tige(A, B, C, D, 4.2 * Math.max(0.6, k), nuitB) + tige(A, B, C, D, 1.7 * Math.max(0.6, k), mix(c3, c2, 0.6)) + `<g transform="translate(${F(D[0])} ${F(D[1])}) rotate(${F(a)})">${main(R, n, i)}${e === 4 && !o.nu && (o.seul || n || i === 2) ? ros(-R * 0.22, o.seul ? 1.25 : n ? 0.95 : 1.1) : ""}</g>`, `--i:${i};--a:${F(p / 8)}deg;transform-origin:${F(A[0])}px 0px`);
      i < 3 && o.tips && o.tips.push([D[0] + Math.sin((a * Math.PI) / 180) * R, D[1] - Math.cos((a * Math.PI) / 180) * R]);
    });
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(28 * k, r, 3)}`;
  }

  /* ============================ Algue rubis : frondes en main ouverte, fleurs en œillet ============================ */
  function rubis(pal, e, o = {}) {
    const [c1, c2, c3, ac] = pal, g = id("r"), r = rng(o.seed || 77), k = K[e];
    if (!e) return semis(pal, `<path d="M0 -4C-1 -10 -7 -12 -9 -17 -3 -18 1 -14 1 -9 2 -15 6 -19 11 -19 11 -13 5 -10 2 -4Z" fill="${c2}"/><path d="M0 -4C-1 -10 -7 -12 -9 -17" stroke="${c1}" stroke-width="1" fill="none"/>`);
    const deg = (n, t) => { const s = [mix(c3, "#1c1436", 0.25 + t * 0.2), mix(c3, c2, 0.75 - t * 0.55), mix(c2, c1, 0.5 - t * 0.4)]; return `<radialGradient id="${g}${n}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="78">${st(0, s[0])}${st(0.42, s[1])}${st(1, s[2])}</radialGradient>`; };
    const defs = deg("a", 0) + deg("b", 0.5) + deg("c", 1) + `<radialGradient id="${g}h">${st(0, ac, 0.75)}${st(1, ac, 0)}</radialGradient><radialGradient id="${g}f">${st(0.12, c2)}${st(0.3, mix(c2, c1, 0.45))}${st(0.44, mix(ac, c1, 0.3))}${st(1, mix(ac, "#fff", 0.35))}</radialGradient>`;
    const bouts = [];
    /* une fronde pousse vers le haut puis s'ouvre en 3 ou 4 doigts ondulés ; elle est tournée ensuite */
    const fronde = (a, l, niv) => {
      const n = l > 58 ? 4 : 3, D = [], S = [], V = [], cour = a / 90, T = [];
      const lobe = (A, an, L, w) => {
        const x = A[0] + Math.sin(an) * L, y = A[1] - Math.cos(an) * L, p = r() * 6, B = bande(A, [A[0] + Math.sin(an * 0.3) * L * 0.4, A[1] - L * 0.36], [x - Math.sin(an * 1.2) * L * 0.3, y + Math.cos(an) * L * 0.36], [x, y], (t) => w * (0.42 + 0.58 * Math.sin(Math.min(1, t * 1.25) * 1.57)) * (t > 0.8 ? Math.sqrt(Math.max(0.05, 1 - ((t - 0.8) / 0.21) ** 2)) : 1) * (1 + 0.12 * Math.sin(t * 12 + p)), 6);
        D.push(doux([...B[0], ...B[1].slice().reverse()]));
        S.push(doux([...B[2], ...B[1].slice().reverse()]));
        V.push(ligne(B[2].slice(0, 6)));
        T.push([x, y, an]);
        return B[2];
      };
      /* tronc plat, en coin */
      const tr = bande([0, 0], [0, -l * 0.16], [cour * 3, -l * 0.3], [cour * 5, -l * 0.5], (t) => l * (0.03 + 0.12 * t ** 1.3), 6);
      D.push(doux([...tr[0], ...tr[1].slice().reverse()]));
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) - 0.5, an = u * 1.4 + (r() - 0.5) * 0.16 - cour * 0.12, L = l * (0.66 - Math.abs(u) * 0.26 + (r() - 0.5) * 0.08), A = [u * l * 0.11 + cour * 3, -l * (0.36 - Math.abs(u) * 0.12)];
        const M = lobe(A, an, L, l * 0.105);
        /* petit doigt de côté : la fronde se partage encore */
        if (l > 40 && (i === 0 || i === n - 1 || r() < 0.5)) { const q = M[3], s = i === 0 ? -1 : i === n - 1 ? 1 : r() < 0.5 ? -1 : 1; lobe([q[0], q[1]], an + s * (0.7 + r() * 0.2), l * 0.24, l * 0.062); }
      }
      const d = D.join(""), h =
        `<path d="${d}" fill="url(#${g}${niv > 0.6 ? "c" : niv > 0.2 ? "b" : "a"})" stroke="${niv > 0.6 ? mix(c2, c3, 0.35) : niv > 0.2 ? mix(c2, c1, 0.35) : mix(c1, c2, 0.25)}" stroke-width="1.300" stroke-linejoin="round" paint-order="stroke"/>` +
        `<path d="${S.join("")}" fill="${c3}" opacity="${niv > 0.6 ? 0.22 : 0.26}"/><path d="${V.join("")}" stroke="${mix(c1, "#fff", 0.1)}" stroke-width=".9" fill="none" stroke-linecap="round" opacity="${niv > 0.6 ? 0.22 : 0.5}"/><path d="M0 0L${F(cour * 4)} ${F(-l * 0.42)}" stroke="${c3}" stroke-width="${F(l * 0.05)}" stroke-linecap="round" opacity=".45"/>`;
      return { h, T, a, niv, l };
    };
    /* du fond vers l'avant ; o = ordre d'arrivée pendant la pousse */
    const L = [[-25, 80, 1, 2], [24, 78, 1, 3], [-1, 87, 0.5, 0], [-52, 63, 0.5, 5], [51, 64, 0.5, 4], [-34, 60, 0, 1], [33, 58, 0, 6], [-6, 56, 0, 7]].filter((x) => x[3] < [0, 3, 5, 8, 8][e]);
    o.seul && L.splice(0, 9, [-14, 44, 0.5, 0], [16, 40, 0.5, 0], [0, 64, 0, 0]);
    let s = o.seul ? "" : pied(40 * k, r);
    const fr = L.map(([a, l, niv]) => fronde(a + (r() - 0.5) * 8, l * k * (0.95 + r() * 0.1), niv));
    const pos = (f, T, m = 1) => { const q = (f.a * Math.PI) / 180; return [T[0] * m * Math.cos(q) - T[1] * m * Math.sin(q), T[0] * m * Math.sin(q) + T[1] * m * Math.cos(q)]; };
    fr.forEach((f, i) => {
      let h = f.h;
      const M = f.T.reduce((a, b) => (b[1] < a[1] ? b : a));
      bouts.push(pos(f, M));
      if (e === 4 && !o.nu && (o.seul ? i === 2 : i > 1 && i !== 6)) h += oeillet(M[0], M[1] + 3, i === 7 ? 9.4 : 8.4, pal, g, r, -f.a);
      s += `<g transform="rotate(${F(f.a)})">${groupe("j-pf", h, `--a:${F(-f.a * 0.86)}deg;--i:${i}`)}</g>`;
    });
    o.tips && o.tips.push(...bouts.filter((b, i) => i > 1));
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(26 * k, r, e > 1 ? 4 : 2)}`;
  }
  /* œillet de mer : cinq pétales au bord dentelé, un anneau rubis au cœur */
  function oeillet(x, y, R, pal, g, r, rot) {
    const [c1, c2, c3, ac] = pal;
    let d = "", pl = "";
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - 1.57 + (r() - 0.5) * 0.12, P = (t, q) => F(Math.cos(a + t) * q) + " " + F(Math.sin(a + t) * q);
      d += `M0 0Q${P(-0.62, R * 0.5)} ${P(-0.6, R * 0.86)}`;
      for (let j = 0; j < 5; j++) d += `L${P(-0.48 + j * 0.24, R * (1.04 + (j === 2 ? 0.04 : 0)))}L${P(-0.36 + j * 0.24, R * 0.92)}`;
      d += `Q${P(0.62, R * 0.5)} 0 0Z`;
      pl += `M${P(0.62, R * 0.3)}L${P(0.6, R * 0.8)}`;
    }
    return `<g class="j-pfl" transform="translate(${F(x)} ${F(y)}) rotate(${F(rot)}) scale(1 .86)"><circle r="${F(R * 1.9)}" fill="url(#${g}h)" class="j-hal"/><path d="${d}" fill="${mix(c2, c3, 0.4)}" opacity=".35" transform="translate(.7 1.300)"/><path d="${d}" fill="url(#${g}f)" stroke="${mix(c1, c2, 0.25)}" stroke-width=".5" stroke-linejoin="round"/><path d="${pl}" stroke="${mix(c1, c2, 0.5)}" stroke-width=".6" stroke-linecap="round" opacity=".6"/><circle r="${F(R * 0.17)}" fill="${mix(c3, c2, 0.3)}"/><path d="M-1 -.6L-1.900 -2.600M.8 -.8L1.500 -2.800" stroke="#fff" stroke-width=".7" stroke-linecap="round"/><circle cx="-1.900" cy="-2.800" r=".8" fill="#fff"/><circle cx="1.500" cy="-3" r=".8" fill="#fff"/></g>`;
  }

  /* ============================ Laitue de mer : lames froncées, boutons d'or dans les plis ============================ */
  function laitue(pal, e, o = {}) {
    const [c1, c2, c3, ac] = pal, g = id("l"), r = rng(o.seed || 77), k = K[e];
    if (!e) return semis(pal, `<path d="M0 -4C-8 -7 -11 -13 -7 -19 -4 -17 -3 -18 -1 -20 1 -17 3 -18 6 -19 10 -12 7 -7 1 -4Z" fill="${c2}"/><path d="M-6 -17.500C-3 -16 -3 -17 -1 -18.500 1 -16 3 -16.500 5 -17.500" stroke="${c1}" stroke-width="1.600" fill="none" stroke-linecap="round"/>`);
    const T = [[mix(c3, "#0a3a44", 0.35), mix(c3, c2, 0.45), mix(c2, c1, 0.12)], [mix(c3, "#0a3a44", 0.2), mix(c2, c3, 0.25), mix(c2, c1, 0.4)], [c3, c2, mix(c2, c1, 0.72)]];
    const defs = T.map((t, i) => `<linearGradient id="${g}${i}" x1=".5" y1="1" x2=".42" y2="0">${st(0, t[0])}${st(0.42, t[1])}${st(1, t[2])}</linearGradient>`).join("") + `<radialGradient id="${g}e">${st(0, mix(c1, "#fff", 0.3), 0.8)}${st(1, c1, 0)}</radialGradient><radialGradient id="${g}h">${st(0, ac, 0.75)}${st(1, ac, 0)}</radialGradient><radialGradient id="${g}f" cx=".5" cy="1" r="1">${st(0.2, mix(ac, "#f0a020", 0.75))}${st(0.6, mix(ac, "#ffd040", 0.6))}${st(1, mix(ac, "#fff", 0.4))}</radialGradient>`;
    /* lame : une feuille fine et chiffonnée. Son bord ondule en boucles (il avance, recule et déborde de côté), comme un volant :
       chaque boucle prend la lumière, chaque creux fait un pli court qui s'éteint vers le pied. */
    const lame = (l, w, niv, cr) => {
      const p1 = r() * 6, p2 = r() * 6, yc = -l * 0.56, ry = l * 0.4, n = Math.max(5, Math.round((w * 1.5 + ry * 1.7) / 8.4)), P = (p) => F(p[0]) + " " + F(p[1]);
      const pt = (s, m) => { const a = s * 2.5, q = m * (1 + 0.09 * Math.sin(a * 2 + p1) + 0.06 * Math.sin(a * 3.7 + p2)), x = w * Math.sin(a) * (1 + 0.32 * Math.cos(a)) * q, y = yc - ry * Math.cos(a) * q; return [x + cr * ((-y / l) ** 2) * l, y]; };
      const am = Array.from({ length: n + 1 }, () => 0.55 + r() * 0.95), S = 6, B = [], ds = 2 / n;
      for (let i = 0; i < n; i++) for (let k = 0; k < S; k++) {
        const u = k / S, f = u * TAU, s = -1 + (i + u) * ds, A = am[i] * (1 - u) + am[i + 1] * u, fin = Math.min(1, (1 - Math.abs(s)) * 5 + 0.15);
        B.push(pt(s - ds * 0.19 * A * fin * Math.sin(f), 1 - 0.085 * A * fin * Math.cos(f)));
      }
      B.push(pt(1, 0.92));
      const co = [cr * l * 0.1, -l * 0.34], ver = (p, t) => [p[0] + (co[0] - p[0]) * t, p[1] + (co[1] - p[1]) * t];
      let bord = ligne(B).slice(1), d = `M-2 1C-5 ${F(-l * 0.02)} ${F(B[0][0] * 0.95)} ${F(B[0][1] + l * 0.09)} ${bord}`, vol = "", omb = "", pli = "";
      for (let i = 0; i < n; i++) {
        const q = B.slice(i * S + 1, i * S + S), m = pt(-1 + (i + 0.5) * ds, 0.74 - am[i] * 0.05), g1 = q[0], g2 = q[q.length - 1];
        /* la boucle éclairée, puis son revers à droite */
        vol += ligne(q) + `Q${P(ver(g2, 0.1))} ${P(m)}Q${P(ver(g1, 0.12))} ${P(g1)}Z`;
        omb += ligne(q.slice(2)) + `Q${P(ver(g2, 0.12))} ${P(ver(m, 0.1))}Q${P(ver(q[2], 0.2))} ${P(q[2])}Z`;
        if (i) { const c = B[i * S], z = ver(c, 0.34 + r() * 0.34), a = pt(-1 + (i - 0.14) * ds, 0.76), b = pt(-1 + (i + 0.2) * ds, 0.78); pli += `M${P(c)}Q${P(a)} ${P(z)}Q${P(b)} ${P(c)}Z`; }
      }
      d += `C${F(B[B.length - 1][0] * 0.95)} ${F(B[B.length - 1][1] + l * 0.09)} 5 ${F(-l * 0.02)} 2 1Z`;
      const cl = mix(c1, "#fff", 0.2);
      return `<path d="${d}" fill="url(#${g}${niv})" opacity=".96"/><ellipse cx="${F(cr * l * 0.2 - w * 0.25)}" cy="${F(-l * 0.6)}" rx="${F(w * 0.42)}" ry="${F(l * 0.17)}" fill="url(#${g}e)" opacity="${[0.3, 0.45, 0.6][niv]}"/><path d="${vol}" fill="${mix(c2, cl, [0.22, 0.5, 0.82][niv])}" opacity="${[0.7, 0.75, 0.85][niv]}"/><path d="${omb}" fill="${mix(c3, c2, 0.5)}" opacity="${[0.3, 0.34, 0.36][niv]}"/><path d="${pli}" fill="${mix(c3, "#0a3a44", 0.25)}" opacity="${[0.4, 0.42, 0.42][niv]}"/><path d="M${bord}" stroke="${mix(c1, "#fff", 0.55)}" stroke-width=".9" fill="none" stroke-linejoin="round" opacity="${[0.3, 0.6, 0.95][niv]}"/>`;
    };
    /* angle, longueur, demi-largeur, niveau (0 fond), ordre d'arrivée */
    const L = [[-20, 104, 25, 0, 2], [21, 99, 25, 0, 3], [2, 116, 25, 0, 0], [-42, 80, 21, 1, 5], [42, 78, 21, 1, 4], [-10, 86, 24, 1, 1], [16, 72, 22, 1, 6], [-46, 50, 17, 2, 7], [47, 47, 16, 2, 8], [1, 50, 21, 2, 9]].filter((x) => x[4] < [0, 3, 6, 10, 10][e]);
    o.seul && L.splice(0, 10, [-12, 56, 14, 1, 0], [14, 52, 13, 1, 0]);
    let s = o.seul ? `<path d="M0 0Q-2 -30 1 -56" stroke="${mix(c2, c3, 0.4)}" stroke-width="2.200" fill="none" stroke-linecap="round"/>` : pied(36 * k, r);
    L.forEach(([a, l, w, niv, or], i) => {
      a += (r() - 0.5) * 6;
      const q = (a * Math.PI) / 180, H = lame(l * k * (0.95 + r() * 0.1), w * k * (0.94 + r() * 0.12), niv, (a / 90) * 0.18);
      s += `<g transform="rotate(${F(a)})">${groupe("j-pl", H, `--i:${i};--n:${niv}`)}</g>`;
      niv < 1 + (or > 3) && o.tips && o.tips.push([Math.sin(q) * l * k, -Math.cos(q) * l * k]);
      if (e === 4 && !o.nu) {
        /* nichées dans les plis, à moitié cachées par la lame suivante */
        o.seul && i === 1 && (s += bouton(1, -60, 11, pal, g, 0));
        i === 4 && (s += bouton(-27, -78, 8, pal, g, -14) + bouton(23, -86, 8.4, pal, g, 16));
        i === 6 && (s += bouton(-3, -57, 9.4, pal, g, 4) + bouton(38, -52, 7.8, pal, g, 24));
      }
    });
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(24 * k, r, e > 1 ? 4 : 2)}`;
  }
  /* bouton d'or : cinq pétales ronds qui se recouvrent, un cœur de grains */
  function bouton(x, y, R, pal, g, rot) {
    const ac = pal[3], bord = mix(ac, "#c87a10", 0.5);
    let h = "", gr = "";
    for (let i = 0; i < 5; i++) h += `<path d="M0 0C${F(-R * 0.72)} ${F(-R * 0.12)} ${F(-R * 0.74)} ${F(-R)} ${F(-R * 0.1)} ${F(-R * 1.02)}S${F(R * 0.76)} ${F(-R * 0.2)} 0 0Z" transform="rotate(${i * 72 + 8})" fill="url(#${g}f)" stroke="${bord}" stroke-width=".5" stroke-opacity=".7"/>`;
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = R * 0.09 * Math.sqrt(i) * 1.15; gr += `<circle cx="${F(Math.cos(a) * q)}" cy="${F(Math.sin(a) * q)}" r="${F(R * 0.075)}"/>`; }
    return `<g class="j-pfl" transform="translate(${F(x)} ${F(y)}) scale(1 .84) rotate(${rot})"><circle r="${F(R * 2)}" fill="url(#${g}h)" class="j-hal"/>${h}<circle r="${F(R * 0.33)}" fill="${mix(ac, "#d8860c", 0.7)}"/><g fill="${mix(ac, "#fff", 0.35)}">${gr}</g></g>`;
  }

  /* ============================ Raisin de mer : grappes de perles sur une tige qui court, clochettes ============================ */
  function raisin(pal, e, o = {}) {
    const [c1, c2, c3, ac] = pal, g = id("g"), r = rng(o.seed || 77), k = K[e];
    const per = (id, a, b, c, d) => `<radialGradient id="${g}${id}" cx=".36" cy=".32" r=".72">${st(0, a)}${st(0.3, b)}${st(0.72, c)}${st(0.9, d)}${st(1, mix(c, b, 0.5))}</radialGradient>`;
    const defs = per("a", mix(c1, "#fff", 0.75), mix(c1, c2, 0.2), mix(c2, c3, 0.12), mix(c3, c2, 0.35)) + per("b", mix(c1, "#fff", 0.2), mix(c1, c2, 0.75), mix(c2, c3, 0.5), mix(c3, "#0a3030", 0.12)) + per("m", "#fff", mix(ac, "#fff", 0.5), mix(ac, c1, 0.45), mix(c1, c2, 0.45)) + `<radialGradient id="${g}h">${st(0, ac, 0.7)}${st(1, ac, 0)}</radialGradient><linearGradient id="${g}c" x1="0" y1="0" x2="1" y2=".6">${st(0, "#fff")}${st(0.55, mix(ac, "#fff", 0.35))}${st(1, mix(ac, c2, 0.4))}</linearGradient>`;
    const B = (x, y, R, id) => `<circle cx="${F(x)}" cy="${F(y)}" r="${F(R)}" fill="url(#${g}${id})"/>`;
    if (!e) return `<defs>${defs}</defs>` + semis(pal, `<path d="M0 -4Q-1 -10 1 -16" stroke="${c3}" stroke-width="1.800" fill="none"/>${B(-3.5, -8, 3, "b")}${B(4, -10, 3, "a")}${B(-2.5, -14, 2.8, "a")}${B(2, -18, 3, "a")}`);
    let s = o.seul ? "" : pied(40 * k, r);
    /* la tige court sur le sable, avec ses petites racines */
    const x0 = -40 * k, x1 = 41 * k, sol = (x) => -3.4 - 1.6 * Math.sin(x * 0.11 + 1);
    let rac = "", P = [];
    for (let i = 0; i <= 8; i++) P.push([x0 + ((x1 - x0) * i) / 8, sol(x0 + ((x1 - x0) * i) / 8)]);
    for (let i = 0; i < 7; i++) { const x = x0 + (x1 - x0) * (0.08 + i * 0.14); rac += `M${F(x)} ${F(sol(x))}q${F(-1.5 + r() * 3)} 3 ${F(-3 + r() * 6)} ${F(5 + r() * 2)}`; }
    o.seul || (s += `<path d="${rac}" stroke="#d8d8b0" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/><path d="${ligne(P)}" stroke="${c3}" stroke-width="${F(2.4 + 2.4 * k)}" fill="none" stroke-linecap="round"/><path d="${ligne(P.map((p) => [p[0], p[1] - 1]))}" stroke="${mix(c2, c1, 0.4)}" stroke-width="1.300" fill="none" stroke-linecap="round" opacity=".9"/>`);
    /* x du pied, hauteur, penche, niveau (0 fond), ordre, fleurie */
    const L = [[-22, 82, -7, 0, 3, 0], [21, 88, 7, 0, 2, 1], [-1, 100, 0, 1, 0, 1], [-37, 52, -8, 1, 5, 0], [37, 58, 9, 1, 4, 0], [-14, 56, -5, 1, 1, 0], [13, 50, 4, 1, 6, 0]].filter((x) => x[4] < [0, 3, 5, 7, 7][e]);
    o.seul && L.splice(0, 9, [0, 74, 0, 1, 0, 1]);
    L.forEach(([bx, h, p, niv, , fl], i) => {
      bx *= k; h *= k * (0.93 + r() * 0.14); p *= k;
      const by = sol(bx), R0 = 4.7 * (0.55 + 0.45 * k), at = (t) => [bx + p * t * t + Math.sin(t * 3 + i) * 1.2, by - h * t], fin = fl && e === 4 && !o.nu ? 0.58 : 1;
      let der = "", h1 = "", y = 0.13, j = i % 2, n = 0;
      const ax = [0, 0.25, 0.5, 0.75, 1].map((t) => at(t * fin));
      while (y < fin) {
        const R = R0 * (1 - 0.42 * y) * (0.92 + r() * 0.16), q = at(y), w = R * (1.18 - 0.45 * y * y);
        /* une rangée sur deux : deux perles de côté, puis une devant */
        if (j % 2) { der += B(q[0] - w * 1.05, q[1] + 0.6, R * 0.92, "b"); h1 += B(q[0] + w * 0.98, q[1], R * 0.94, niv ? "a" : "b") + B(q[0] - w * 0.12, q[1] - R * 0.2, R, niv ? "a" : "b"); }
        else h1 += B(q[0] - w * 0.86, q[1], R, "a") + B(q[0] + w * 0.5, q[1] + 0.5, R * 0.97, niv ? "a" : "b");
        y += (R * 1.28) / h; j++; n++;
      }
      const z = at(1);
      fin === 1 && (h1 += B(z[0], z[1] - 1, R0 * 0.62, "a"));
      let cl = "";
      if (fin < 1) {
        /* le haut fleurit : clochettes qui pendent de chaque côté, boutons fermés à la pointe */
        cl = `<ellipse cx="${F(at(0.8)[0])}" cy="${F(at(0.8)[1])}" rx="17" ry="${F(h * 0.26)}" fill="url(#${g}h)" class="j-hal"/><path d="${ligne([0.5, 0.65, 0.8, 0.9, 1.02].map(at))}" stroke="${mix(c2, c3, 0.3)}" stroke-width="1.500" fill="none" stroke-linecap="round"/>`;
        [0.57, 0.64, 0.71, 0.78, 0.85, 0.91].forEach((t, m) => { const q = at(t), sx = m % 2 ? 1 : -1, G = 1.12 - (t - 0.58) * 1.25; cl += cloche(q[0], q[1], sx, G, g, c2, c3); });
        cl += B(at(0.97)[0] - 1.4, at(0.97)[1], 1.9, "m") + B(at(1.02)[0] + 0.4, at(1.02)[1] - 0.6, 1.7, "m");
      }
      s += groupe("j-pg", `<path d="${ligne(ax)}" stroke="${mix(c3, "#0a3030", 0.2)}" stroke-width="${F(R0 * 0.9)}" fill="none" stroke-linecap="round"/>${der}${h1}${cl}`, `--i:${i};transform-origin:${F(bx)}px ${F(by)}px`);
      (i < 3) && o.tips && o.tips.push([z[0], z[1] - 3]);
    });
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(22 * k, r, 3)}`;
  }
  const cloche = (x, y, sx, G, g, c2, c3) =>
    `<path d="M${F(x)} ${F(y)}q${F(sx * 4 * G)} ${F(-2.4 * G)} ${F(sx * 6.4 * G)} ${F(1.4 * G)}" stroke="${mix(c2, c3, 0.2)}" stroke-width="1" fill="none"/><g transform="translate(${F(x + sx * 6.6 * G)} ${F(y + 1.2 * G)}) rotate(${sx * -10}) scale(${F(G * 10) / 10})"><path d="M0 -.6C-3.800 -.4 -3.700 4 -4.700 7.400 -3.500 6.900 -3 8.500 -1.700 7.300 -1 8.800 1 8.800 1.700 7.300 3 8.500 3.500 6.900 4.700 7.400 3.700 4 3.800 -.4 0 -.6Z" fill="url(#${g}c)" stroke="${mix(c2, c3, 0.3)}" stroke-width=".45" stroke-opacity=".55"/><path d="M1 0C3 1.500 2.500 5 3.300 7.200" stroke="${c2}" stroke-width="1" opacity=".35" fill="none"/><path d="M-1.900 1.500C-2.700 3 -2.700 4.500 -3 5.800" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none"/></g>`;

  JPL.ajouter("kelp", { HT: 172, z: 0.72, pal: ["#ffe08e", "#dd9f3a", "#7e4a16", "#fff2c8"], f: kelp });
  JPL.ajouter("kelpgeant", { HT: 178, z: 0.76, pal: ["#e4da86", "#a69a3c", "#4e4c1a", "#fff2b8"], f: kelpgeant });
  JPL.ajouter("laminaire", { HT: 116, z: 0.72, pal: ["#f2bc78", "#bc7638", "#64341a", "#ffe2cc"], f: laminaire });
  JPL.ajouter("rubis", { HT: 84, z: 0.8, pal: ["#ffa9bd", "#e0436f", "#7d1a42", "#ffe3ea"], f: rubis });
  JPL.ajouter("laitue", { HT: 114, z: 0.8, pal: ["#c4f2a4", "#52b878", "#1a7058", "#ffe88a"], f: laitue });
  JPL.ajouter("raisin", { HT: 100, z: 0.88, pal: ["#d2f59a", "#7cc64a", "#2c7434", "#fbffe6"], f: raisin });
})();
