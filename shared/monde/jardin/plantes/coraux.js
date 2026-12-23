/* Jardin, les coraux et leurs voisins : Anémone, Anémone de lune, Gorgone, Gorgone arc-en-ciel, Corail table, Éponge tube,
   Corail champignon, Champignon lune. */
(() => {
  const { F, TAU, rng, mix, st, doux, bande, ligne, pied, galets, K, semis, groupe, tige, pt, lin, rad, hal, id, corolle, petale, ici } = JPL.U;
  /* roche où s'accroche un corail */
  const roche = (g, w, h) => [lin(g + "r", [[0, "#a5aeb4"], [0.5, "#75828e"], [1, "#4c5a6c"]], 0, 0, 0.5, 1), `<path d="${doux([[-1, 0.1], [-1.06, -0.35], [-0.82, -0.75], [-0.5, -0.86], [-0.2, -1.04], [0.14, -1], [0.44, -0.94], [0.8, -0.8], [1.03, -0.38], [1, 0.1], [0.5, 0.24], [-0.5, 0.24]].map(([x, y]) => [x * w, y * h]))}" fill="url(#${g}r)"/><path d="M${F(-w * 0.9)} ${F(-h * 0.32)}Q${F(-w * 0.72)} ${F(-h * 0.66)} ${F(-w * 0.44)} ${F(-h * 0.7)}M${F(w * 0.4)} ${F(-h * 0.74)}Q${F(w * 0.6)} ${F(-h * 0.74)} ${F(w * 0.76)} ${F(-h * 0.52)}" stroke="#d5dee0" stroke-width="1.500" stroke-linecap="round" fill="none" opacity=".6"/><path d="M${F(-w * 0.62)} ${F(-h * 0.14)}q4 -2 7 .5M${F(w * 0.5)} ${F(-h * 0.2)}q4 -2.500 7 0" stroke="#d890a8" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55"/>`];

  /* ===== Anémone : gros coussin de tentacules dodus à bouts ronds, petites anémones marguerites ===== */
  function anemone(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("n"), r = rng(o.seed || 77), k = K[e], nuitV = mix(c3, "#241046", 0.4);
    if (!e) return semis(pal, `<path d="M-5 -4C-6 -9 -4 -11 0 -11S6 -9 5 -4Z" fill="${c2}"/><path d="M-4 -10l-3 -6M-1.300 -11l-1 -7M1.500 -11l1.500 -7M4 -10l3.500 -5" stroke="${c1}" stroke-width="2.600" stroke-linecap="round"/>`);
    const w = 46 * k, h = 19 * k, [dr, ro] = roche(g, w * 0.92, h);
    const defs = hal(g + "h", ac) + dr + lin(g + "c", [[0, mix(c2, "#ff9ab8", 0.35)], [0.5, mix(c2, c3, 0.3)], [1, nuitV]], 0, 0, 1, 0.35) + rad(g + "d", [[0, mix(c1, "#fff", 0.3)], [0.4, mix(c2, c1, 0.25)], [1, mix(c3, c2, 0.35)]]) + rad(g + "b", [[0, "#fff"], [0.45, mix(ac, c1, 0.3)], [1, mix(c1, c2, 0.35)]], 0.36, 0.32, 0.75);
    const marg = (z) => `<circle r="14" fill="url(#${g}h)" class="j-hal"/><g transform="scale(1 .8)">${corolle(14, 9, petale(9.4, 0.2), mix(ac, "#fff", 0.35), mix(c2, "#e0803a", 0.4))}${corolle(10, 6, petale(6, 0.26), mix(ac, "#ffc23a", 0.35), mix(c2, "#e0803a", 0.5), 12)}</g><ellipse rx="3" ry="2.500" fill="${mix(c3, "#8a2a5a", 0.4)}"/><ellipse cx="-.8" cy="-.7" rx="1" ry=".7" fill="#fff" opacity=".8"/>`;
    if (o.seul) return `<defs>${defs}</defs>` + tige([0, 0], [-3, -16], [3, -32], [0, -47], 4.6, `url(#${g}c)`) + tige([0, 0], [-3, -16], [3, -32], [0, -48], 3.4, mix(c2, c1, 0.2)) + ici(0, -50, marg(), 1.65);
    const H = 17 * k, X = 29 * k, Y = -h * 0.8 - H;
    let s = pied(48 * k, r) + ro;
    /* tentacules : gros doigts souples ; ceux de derrière montent, ceux de devant retombent et relèvent le bout */
    const T = [], nR = [0, 2, 3, 4, 4][e];
    for (let q = 0; q < nR; q++) {
      const n = [17, 14, 10, 6][q] - (e === 1 ? 5 : 0), R = [1, 0.74, 0.46, 0.16][q];
      for (let j = 0; j < n; j++) {
        const a = ((j + (q % 2) * 0.5 + (r() - 0.5) * 0.4) / n) * TAU, c = Math.cos(a), z = Math.sin(a), x = c * X * R, y = Y + z * X * 0.4 * R, l = (30 + q * 3) * k * (0.86 + r() * 0.24), dv = Math.max(0, z) * R;
        const dx = c * l * (0.3 + R * 0.5) + (r() - 0.5) * 6 * k, dy = -l * (0.98 - dv * 1.25 - Math.abs(c) * R * 0.34), D = [x + dx, y + dy], B = [x + dx * 0.55, y - l * (0.34 - dv * 0.1)], C = [x + dx * 1.12, y + dy * 0.45 - l * 0.12 + dv * l * 0.52];
        T.push([y, [x, y], B, C, D, z * R, q]);
      }
    }
    T.sort((a, b) => a[0] - b[0]);
    const tn = T.length, dess = (t, i) => {
      const [, A, B, C, D, z, q] = t, u = (z + 1) / 2, ep = 7.4 * Math.max(0.6, k), col = mix(mix(c3, c2, 0.5), mix(c2, c1, 0.4), u);
      return groupe("j-pa", tige(A, B, C, D, ep, mix(col, nuitV, 0.35)) + `<g transform="translate(-.6 -.4)">${tige(A, B, C, D, ep * 0.66, col)}</g>` + `<path d="M${F(B[0] * 0.5 + C[0] * 0.5 - 1)} ${F(B[1] * 0.5 + C[1] * 0.5)}L${F(D[0] - 1.200)} ${F(D[1] + 1)}" stroke="${mix(c1, "#fff", 0.3)}" stroke-width="1.300" stroke-linecap="round" opacity="${F(0.2 + u * 0.4)}"/><circle cx="${F(D[0])}" cy="${F(D[1])}" r="${F(ep * 0.62)}" fill="url(#${g}b)"/>`, `--i:${i % 9};--a:${F(-(D[0] - A[0]) * 1.5)}deg;transform-origin:${F(A[0])}px ${F(A[1])}px`);
    };
    const av = T.filter((t) => t[5] > 0.2), ar = T.filter((t) => t[5] <= 0.2);
    s += ar.filter((t) => t[5] < -0.1).map(dess).join("");
    s += `<path d="M${F(-X * 0.86)} ${F(Y)}C${F(-X * 0.62)} ${F(Y + H * 0.4)} ${F(-X * 0.62)} ${F(Y + H * 0.7)} ${F(-X * 1.02)} ${F(Y + H * 1.02)}Q0 ${F(Y + H * 1.32)} ${F(X * 1.02)} ${F(Y + H * 1.02)}C${F(X * 0.62)} ${F(Y + H * 0.7)} ${F(X * 0.62)} ${F(Y + H * 0.4)} ${F(X * 0.86)} ${F(Y)}Z" fill="url(#${g}c)"/><path d="${[-0.5, -0.24, 0.04, 0.3, 0.52].map((u) => `M${F(u * X * 1.3)} ${F(Y + 3)}Q${F(u * X * 1.05)} ${F(Y + H * 0.6)} ${F(u * X * 1.55)} ${F(Y + H * 1.08)}`).join("")}" stroke="${mix(c1, "#ffc0d0", 0.4)}" stroke-width="1.200" fill="none" opacity=".42" stroke-linecap="round"/><ellipse cy="${F(Y)}" rx="${F(X * 1.04)}" ry="${F(X * 0.42)}" fill="url(#${g}d)"/>`;
    s += ar.filter((t) => t[5] >= -0.1).map(dess).join("") + av.map(dess).join("");
    o.tips && T.forEach((t, i) => i % Math.ceil(tn / 7) === 0 && o.tips.push(t[4]));
    if (e === 4 && !o.nu) [[-37, -13, 1], [34, -15, 1.12], [43, -4, 0.8], [-22, -5, 0.86], [13, -6, 0.95]].forEach(([x, y, z]) => (s += `<path d="M${F(x)} ${F(y + 6)}L${F(x)} ${F(y)}" stroke="${mix(c2, c3, 0.3)}" stroke-width="4" stroke-linecap="round"/>` + ici(x, y - 2, marg(), z)));
    return `<defs>${defs}</defs>${s}${galets(38 * k, r, 3)}`;
  }

  /* ===== Anémone de lune : colonne fine, longs filaments d'argent qui retombent, fleur en croissants ===== */
  function anemonelune(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("y"), r = rng(o.seed || 77), k = K[e], nuitB = mix(c3, "#141a4a", 0.45);
    if (!e) return semis(pal, `<path d="M0 -4V-12" stroke="${c3}" stroke-width="3" stroke-linecap="round"/><path d="M0 -12C-3 -20 -9 -18 -10 -12M0 -12C3 -20 9 -18 10 -12M0 -12V-20" stroke="${c1}" stroke-width="1.500" fill="none" stroke-linecap="round"/>`);
    const defs = hal(g + "h", mix(c1, "#dff4ff", 0.6)) + lin(g + "c", [[0, mix(c2, c1, 0.35)], [0.45, mix(c2, c3, 0.5)], [1, nuitB]], 0, 0, 1, 0) + lin(g + "f", [[0, "#fff"], [0.35, mix(c1, "#fff", 0.35)], [1, mix(c2, c1, 0.35)]], 0, -130, 0, -10, 1) + lin(g + "a", [[0, mix(c1, c2, 0.35)], [1, mix(c3, c2, 0.4)]], 0, -130, 0, -10, 1) + rad(g + "l", [[0, "#fff"], [0.6, mix(ac, "#fff6d8", 0.5)], [1, mix(c1, c2, 0.3)]], 0.4, 0.36, 0.7) + lin(g + "m", [[0, "#fff"], [0.6, mix(ac, "#ffe9a0", 0.35)], [1, mix(c1, c2, 0.5)]], 0, 0, 1, 0.4);
    /* fleur : une perle bercée dans un croissant de lune */
    const cr = "M-12.500 -7C-13.500 4 -6 11.500 2 11.500 9.500 11.500 14.500 5 14 -3.500 11.500 2.500 6.500 5 1.500 4.500 -5 4 -10.500 0 -12.500 -7Z";
    const lune = () => `<circle r="24" fill="url(#${g}h)" class="j-hal"/><path d="${cr}" fill="url(#${g}m)" stroke="${mix(c2, c3, 0.1)}" stroke-width=".7" stroke-linejoin="round"/><path d="M-10.500 0C-8.500 6 -3 9.500 2 9.500" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="1.500" cy="-2.500" r="5.600" fill="url(#${g}l)" stroke="${mix(c2, c1, 0.4)}" stroke-width=".5"/><path d="M-1.700 -4Q-.8 -6.200 1.800 -6.200" stroke="#fff" stroke-width="1.300" fill="none" stroke-linecap="round"/><g class="j-lum"><path d="${cr}" fill="#fffdf0" opacity=".75"/><circle cx="1.500" cy="-2.500" r="5" fill="#fff"/></g>`;
    if (o.seul) return `<defs>${defs}</defs>` + tige([0, 0], [4, -16], [-4, -32], [0, -46], 3, mix(c3, c2, 0.5)) + tige([0, 0], [4, -16], [-4, -32], [0, -46], 1.1, c1, 0.7) + [-1, 1].map((d) => tige([0, -26], [d * 6, -40], [d * 16, -34], [d * 14, -18], 1.5, `url(#${g}f)`)).join("") + ici(0, -54, lune(), 1, -8);
    const H = 60 * k, Y = -H, X = 6.6 * k;
    let s = pied(30 * k, r);
    const fil = (d, l, q, i, cl) => { const A = [d * X * 0.75, Y + q], hh = l * (0.72 - Math.abs(d) * 0.22), B = [A[0] + d * l * 0.18, Y - hh], C = [A[0] + d * l * 0.85, Y - hh * 0.95], D = [A[0] + d * l * 0.86 + (r() - 0.5) * 5, Y + l * (0.18 + Math.abs(d) * 0.62)]; o.tips && cl && i % 3 === 0 && o.tips.push([D[0], D[1]]); return groupe("j-pa", tige(A, B, C, D, (cl ? 1.6 : 1.9) * Math.max(0.65, k), `url(#${g}${cl ? "f" : "a"})`) + (cl ? `<circle cx="${F(D[0])}" cy="${F(D[1])}" r="${F((i % 3 ? 1.4 : 2.1) * Math.max(0.7, k))}" fill="#fff"/>` : ""), `--i:${i};--a:${F(d * -13)}deg;transform-origin:${F(A[0])}px ${F(A[1])}px`); };
    const N = [0, 6, 10, 14, 14][e];
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N * 2 - 1; s += fil(u * 0.95, (50 + r() * 14) * k, -2, i, 0); }
    s += `<path d="M${F(-X)} ${F(Y)}C${F(-X * 0.62)} ${F(Y + H * 0.3)} ${F(-X * 0.8)} ${F(Y + H * 0.75)} ${F(-X * 1.5)} 0Q0 4 ${F(X * 1.5)} 0C${F(X * 0.8)} ${F(Y + H * 0.75)} ${F(X * 0.62)} ${F(Y + H * 0.3)} ${F(X)} ${F(Y)}Z" fill="url(#${g}c)"/><path d="${[0.2, 0.36, 0.52, 0.68, 0.84].map((t) => `M${F(-X * 0.72)} ${F(Y + H * t)}q${F(X * 0.72)} ${F(3 * k)} ${F(X * 1.44)} 0`).join("")}" stroke="${mix(c1, c2, 0.4)}" stroke-width="1" fill="none" opacity=".4"/><path d="M${F(-X * 0.5)} ${F(Y + 6)}Q${F(-X * 0.35)} ${F(Y + H * 0.5)} ${F(-X * 0.85)} -5" stroke="#fff" stroke-width="1.500" fill="none" opacity=".4" stroke-linecap="round"/><ellipse cy="${F(Y)}" rx="${F(X * 1.05)}" ry="${F(X * 0.42)}" fill="${mix(c1, "#fff", 0.25)}"/><ellipse cy="${F(Y)}" rx="${F(X * 0.6)}" ry="${F(X * 0.22)}" fill="${mix(c3, c2, 0.35)}"/>`;
    for (let i = 0; i < N; i++) { const u = ((i * 5) % N + 0.5) / N * 2 - 1; s += fil(u, (38 + r() * 20) * k, 1.5, i, 1); }
    /* filaments courts, dressés au cœur */
    for (let i = 0; i < Math.min(N, 7); i++) { const u = i / 3 - 1; s += tige([u * X * 0.45, Y], [u * X * 0.6, Y - 6 * k], [u * X * 1.1, Y - 9 * k], [u * X * 1.4, Y - 13 * k], 1.5, mix(c1, "#fff", 0.6)); }
    if (e === 4 && !o.nu) s += tige([0, Y], [0, Y - 8], [0, Y - 14], [0, Y - 18], 2, mix(c2, c1, 0.4)) + ici(0, Y - 27, lune(), 1, -8);
    return `<defs>${defs}</defs>${s}${galets(22 * k, r, 3)}`;
  }

  /* ===== Gorgone : grand éventail en dentelle, tout plat, semé de polypes étoilés ===== */
  function gorgone(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("e"), r = rng(o.seed || 77), k = K[e];
    if (!e) return semis(pal, `<path d="M0 -3V-12M0 -9L-6 -16M0 -11L5 -18M0 -12L-1 -20M-4 -13.500L-8 -13M3.500 -15L8 -15" stroke="${c2}" stroke-width="2" stroke-linecap="round" fill="none"/>`);
    const defs = hal(g + "h", ac) + rad(g + "v", [[0, mix(c1, "#fff", 0.1), 0.42], [0.75, c1, 0.26], [1, c1, 0.1]], 0.5, 0.9, 0.95);
    const S = [[], [], []], BP = [], bouts = [], H = 112 * k;
    /* éventail plat : chaque branche se partage en deux, et de petits ponts ferment la dentelle */
    const P = (a, q) => { const R = H * q * (0.86 + 0.14 * Math.cos(a * 1.5)); return [Math.sin(a) * R * 0.94, -5 * k - Math.cos(a) * R]; };
    const NV = [0.12, 0.4, 0.62, 0.81, 1], OU = [0, 0.7, 0.92, 1.04, 1.04][e];
    const trace = (a, qa, b, qb, w) => { const A = P(a, qa), D = P(b, qb), B = P(a + (b - a) * 0.15, qa + (qb - qa) * 0.4), C = P(a + (b - a) * 0.8, qa + (qb - qa) * 0.62); S[w].push(`M${F(A[0])} ${F(A[1])}C${F(B[0])} ${F(B[1])} ${F(C[0])} ${F(C[1])} ${F(D[0])} ${F(D[1])}`); return D; };
    let pont = "", grain = "";
    if (o.seul) [[-0.5, 40], [-0.18, 52], [0.16, 48], [0.46, 38]].forEach(([a, l], i) => { const D = [Math.sin(a) * l, -10 - Math.cos(a) * l]; S[1].push(`M0 -14Q${F(D[0] * 0.2)} ${F(D[1] * 0.6)} ${F(D[0])} ${F(D[1])}`); bouts.push(D); [-1, 1].forEach((d) => { const m = [D[0] * 0.55, -14 + (D[1] + 14) * 0.6], f = [m[0] + d * 7, m[1] - 9]; S[2].push(`M${F(m[0])} ${F(m[1])}Q${F(m[0] + d * 5)} ${F(m[1] - 2)} ${F(f[0])} ${F(f[1])}`); bouts.push(f); }); });
    else {
      S[0].push(`M0 0L${P(0, 0.12).map(F).join(" ")}`);
      const nb = [0, 3, 4, 6, 6][e], fin = [0, 2, 3, 4, 4][e], Q = NV.map((q) => q / NV[fin]);
      let cur = [];
      for (let i = 0; i < nb; i++) { const b = ((i / (nb - 1)) * 2 - 1) * OU * 0.8 + (r() - 0.5) * 0.06, q = Q[1] * (0.94 + r() * 0.12); trace(0, 0.12, b, q, 0); cur.push([[0, 0.12], [b, q]]); }
      for (let n = 2; n <= fin; n++) {
        const nx = [], ec = (OU * 1.6) / (nb - 1) / 2 ** (n - 1);
        cur.forEach((L) => [-0.5, 0.5].forEach((d) => { const [a, qa] = L[L.length - 1], b = a + d * ec * (0.95 + r() * 0.2), q = Q[n] * (n === fin ? 0.93 + r() * 0.09 : 0.96 + r() * 0.08), D = trace(a, qa, b, q, n > 2 ? 2 : 1); nx.push([...L, [b, q]]); n === fin ? bouts.push(D) : BP.push([D[0], D[1], 1]); }));
        cur = nx;
      }
      /* dentelle : des ponts entre branches voisines, à plusieurs hauteurs */
      const ang = (L, q) => { for (let i = 1; i < L.length; i++) if (q <= L[i][1]) { const t = (q - L[i - 1][1]) / (L[i][1] - L[i - 1][1]), u = t * t * (3 - 2 * t); return L[i - 1][0] + (L[i][0] - L[i - 1][0]) * u; } return null; };
      if (e > 1) [0.46, 0.53, 0.6, 0.67, 0.73, 0.79, 0.85, 0.9].forEach((q, m) => { if (e === 2 && m % 2) return; for (let i = 0; i < cur.length - 1; i++) { const qa = q + (r() - 0.5) * 0.05, qb = q + (r() - 0.5) * 0.05, a = ang(cur[i], qa), b = ang(cur[i + 1], qb); if (a == null || b == null || b - a < 0.035 || r() < 0.24) continue; const A = P(a, qa), D = P(b, qb), M = P((a + b) / 2, (qa + qb) / 2 + (m % 2 ? 0.02 : -0.02)); pont += `M${F(A[0])} ${F(A[1])}Q${F(M[0])} ${F(M[1])} ${F(D[0])} ${F(D[1])}`; if (m % 2) grain += `M${F(M[0])} ${F(M[1])}h.01`; } });
      bouts.forEach(([x, y]) => (grain += `M${F(x)} ${F(y)}h.01`));
    }
    /* voile translucide derrière la dentelle */
    const cont = [[0, -10 * k], ...[-0.72, -0.96, -0.98, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 0.98, 0.96, 0.72].map((u, i) => P(u * OU, i === 0 || i === 14 ? 0.42 : i === 1 || i === 13 ? 0.74 : 1.01))], z = Math.max(0.62, k);
    const trait = (w0, w1, w2, c, op = 1, dx = 0) => `<g fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dx ? ` transform="translate(${dx} ${dx})"` : ""}><path d="${S[0].join("")}" stroke-width="${F(w0 * z)}"/><path d="${S[1].join("")}" stroke-width="${F(w1 * z)}"/><path d="${S[2].join("")}${pont}" stroke-width="${F(w2 * z)}"/></g>`;
    let s = o.seul ? "" : pied(30 * k, r);
    let ev = o.seul ? "" : `<path d="${doux(cont)}" fill="url(#${g}v)"/>`;
    ev += trait(5.6, 3.5, 2.1, mix(c3, "#5a1020", 0.1)) + trait(4, 2.4, 1.4, c2) + trait(1.2, 0.8, 0.4, mix(c1, "#fff", 0.2), 0.8, -0.7);
    if (e > 1) ev += `<path d="${grain}" stroke="${mix(c1, "#fff", 0.45)}" stroke-width="${F(2.8 * z)}" stroke-linecap="round"/>`;
    /* polypes : étoiles à huit rayons, serrées au bord */
    if (e === 4 && !o.nu) {
      const et = (x, y, q, i) => `<use href="#${g}e" class="j-pfl" style="--i:${i % 7}" transform="translate(${F(x)} ${F(y)}) scale(${q.toFixed(2)}) rotate(${(i * 23) % 45})"/>`;
      ev += `<g id="${g}hh">${bouts.filter((_, i) => i % 9 === 4).map(([x, y]) => `<circle cx="${F(x * 0.9)}" cy="${F(y * 0.92)}" r="17" fill="url(#${g}h)" class="j-hal"/>`).join("")}</g>` + bouts.filter((_, i) => o.seul || i % 5 < 2).map(([x, y], i) => et(x, y, (o.seul ? 1.35 : 0.8) + r() * 0.35, i)).join("") + BP.filter((b, i) => i % 3 === 0).map(([x, y], i) => et(x, y, 0.75, i + 3)).join("");
    }
    const etoile = `<g id="${g}e">${corolle(8, 4.6, "M0 0C-1.700 -1.500 -1.500 -4 0 -5.200 1.500 -4 1.700 -1.500 0 0Z", mix(ac, "#fff", 0.55), mix(c2, "#fff", 0.2))}<circle r="1.300" fill="${mix(ac, "#ff9a3a", 0.6)}"/></g>`;
    s += groupe("j-pa", ev, "--i:0;transform-origin:0px 0px");
    if (o.seul) s = tige([0, 0], [0, -5], [0, -10], [0, -15], 3.4, c2) + s; else s += `<path d="M${F(-13 * k)} 2C${F(-9 * k)} ${F(-6 * k)} ${F(-4 * k)} ${F(-6 * k)} ${F(-3 * k)} ${F(-13 * k)}L${F(3 * k)} ${F(-13 * k)}C${F(4 * k)} ${F(-6 * k)} ${F(9 * k)} ${F(-6 * k)} ${F(13 * k)} 2Q0 5 ${F(-13 * k)} 2Z" fill="${mix(c3, c2, 0.25)}"/><path d="M${F(-9 * k)} 0C${F(-6 * k)} ${F(-5 * k)} ${F(-2 * k)} ${F(-6 * k)} ${F(-1.6 * k)} ${F(-12 * k)}" stroke="${c1}" stroke-width="1.300" fill="none" opacity=".7" stroke-linecap="round"/>`;
    o.tips && bouts.forEach((b, i) => i % Math.max(1, Math.floor(bouts.length / 7)) === 0 && o.tips.push(b));
    return `<defs>${defs}${etoile}</defs>${s}${o.seul ? "" : galets(24 * k, r, 3)}`;
  }

  /* ===== Gorgone arc-en-ciel : candélabre de gros doigts duveteux, chacun sa couleur ===== */
  function arcenciel(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("i"), r = rng(o.seed || 77), k = K[e], arc = pal === JPL.E.arcenciel.pal || o.arc;
    const C = arc ? ["#ff5f6e", "#ff9a3c", "#ffd23c", "#5fd06a", "#34b8e0", "#6a7cf0", "#c062e8"] : [0, 1, 2, 3, 4, 5, 6].map((i) => mix(mix(c3, c2, 0.55 + (i % 3) * 0.2), c1, [0.1, 0.35, 0.6, 0.75, 0.55, 0.3, 0.05][i]));
    if (!e) return semis(pal, [-7, 0, 7].map((x, i) => `<path d="M0 -4Q${x} -6 ${x} -14" stroke="${C[i * 3]}" stroke-width="4" stroke-linecap="round" fill="none"/>`).join(""));
    const tronc = mix(C[5], "#4a2a6a", 0.5), defs = hal(g + "h", ac) + C.map((c, i) => lin(g + i, [[0, mix(c, "#fff", 0.12)], [0.6, c], [1, mix(c, tronc, 0.7)]], 0, -110 * (o.seul ? 0.5 : k), 0, -8, 1)).join("");
    /* gerbe : gros doigts courbes partis du même pied, certains fourchent */
    let L = [[-42, 96, 1, 0.34], [40, 104, 5, 0.3], [-14, 124, 2, 0.1], [16, 130, 4, -0.1], [-66, 66, 0, 0.6], [64, 72, 6, 0.6], [-30, 70, 0, 0.3], [1, 98, 3, 0], [32, 74, 5, 0.3]];
    L = e === 1 ? [L[2], L[4], L[5]] : e === 2 ? [L[0], L[1], L[2], L[3], L[6], L[8]] : L;
    if (o.seul) L = [[-13, 44, 1, 0.3], [2, 60, 3, 0], [15, 48, 5, 0.3]];
    const z = Math.max(0.62, k), ep = o.seul ? 6 : 8.2 * z, kk = o.seul ? 1 : k;
    let s = o.seul ? "" : pied(34 * k, r);
    const FO = [], G1 = [], G2 = [];
    L.forEach(([x, h, c, cb], i) => { FO.push([[x * 0.1 * kk, -8 * kk], x * kk, h * kk * (0.95 + r() * 0.1), c, cb, 0]); });
    /* fourches : partent à mi-hauteur d'un doigt */
    if (e > 1 && !o.seul) [[0, 1, -1], [1, 5, 1], [3, 4, 1], [2, 2, -1]].slice(0, e === 2 ? 2 : 4).forEach(([j, c, d]) => FO.push([null, j, 0, c + (d > 0 ? 1 : -1), d, 1]));
    const faits = [];
    FO.forEach(([dep, x, h, c, cb, four], i) => {
      let A, B, Q, D;
      if (four) { const p = faits[x]; if (!p) return; const m = pt(...p, 0.5), t = p[3]; A = m; D = [t[0] + cb * 17 * k, m[1] + (t[1] - m[1]) * 0.62]; B = [m[0] + cb * 9 * k, m[1] - 3 * k]; Q = [D[0] - cb * 2 * k, D[1] + 14 * k]; } else { A = dep; D = [x, -h]; B = [x * 0.62, -8 * kk - h * 0.16]; Q = [x * (1.02 + Math.abs(cb) * 0.12), -h * 0.62]; faits.push([A, B, Q, D]); }
      const ht = Math.hypot(D[0] - A[0], D[1] - A[1]), col = C[Math.max(0, Math.min(6, c))], som = mix(col, "#3a1a5a", 0.42), cla = mix(col, "#fff", 0.45), n = Math.round(ht / (6.4 * z));
      /* duvet : petits polypes de chaque côté du doigt */
      let du = "", pt2 = "";
      for (let j = 0; j <= n; j++) { const q = pt(A, B, Q, D, 0.06 + (0.92 * j) / n); [-1, 1].forEach((d) => { du += `M${F(q[0] + d * ep * 0.42)} ${F(q[1])}l${F(d * 3 * z)} ${F(-2.4 * z)}`; }); pt2 += `M${F(q[0] + (j % 2 ? 1 : -1) * ep * 0.16)} ${F(q[1])}h.01`; }
      const fl = e === 4 && !o.nu;
      let pol = "";
      if (fl) for (let j = 0; j < (four ? 1 : 3); j++) { const q = pt(A, B, Q, D, 0.56 + j * 0.15), d = (j + i) % 2 ? 1 : -1; pol += `<use href="#${g}p" transform="translate(${F(q[0] + d * ep * 0.55)} ${F(q[1])}) rotate(${d * 62})"/>`; }
      (four ? G1 : G2).push(groupe("j-pa", (fl ? `<ellipse cx="${F(D[0])}" cy="${F(D[1] + 12)}" rx="15" ry="24" fill="url(#${g}h)" class="j-hal"/>` : "") + `<path d="${du}" stroke="${cla}" stroke-width="${F(1.5 * z)}" stroke-linecap="round" opacity=".9"/>` + tige(A, B, Q, D, ep * (four ? 0.84 : 1), som) + `<g transform="translate(-.9 -.4)">${tige(A, B, Q, D, ep * (four ? 0.62 : 0.74), `url(#${g}${Math.max(0, Math.min(6, c))})`)}</g><g transform="translate(${F(-ep * 0.2)} 0)">${tige(pt(A, B, Q, D, 0.12), pt(A, B, Q, D, 0.4), pt(A, B, Q, D, 0.7), pt(A, B, Q, D, 0.97), ep * 0.17, "#fff", 0.55)}</g><path d="${pt2}" stroke="${mix(col, "#fff", 0.75)}" stroke-width="${F(1.6 * z)}" stroke-linecap="round" opacity=".7"/>${pol ? `<g class="j-pfl">${pol}</g>` : ""}` + (fl ? `<g class="j-pfl" transform="translate(${F(D[0])} ${F(D[1] - 1)})"><use href="#${g}p" transform="rotate(-38) scale(1.150)"/><use href="#${g}p" transform="rotate(38) scale(1.150)"/><use href="#${g}p" transform="scale(1.400)"/></g>` : ""), `--i:${i};--a:${F(D[0] * 0.12)}deg;transform-origin:${F(A[0])}px ${F(A[1])}px`));
      o.tips && i < 9 && o.tips.push(D);
    });
    s += G1.join("") + G2.join("");
    const poly = `<g id="${g}p"><path d="M0 0V-5" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/><path d="M0 -4.500L-4.200 -7M0 -4.500L-2.600 -9.200M0 -4.500V-10M0 -4.500L2.600 -9.200M0 -4.500L4.200 -7" stroke="${mix(ac, "#fff", 0.55)}" stroke-width="1.300" stroke-linecap="round"/><circle cy="-4.800" r="1.500" fill="#ffd86a"/></g>`;
    return `<defs>${defs}${poly}</defs>${s}${o.seul ? "" : `<path d="M${F(-15 * k)} 2C${F(-10 * k)} ${F(-6 * k)} ${F(-5 * k)} ${F(-7 * k)} ${F(-4 * k)} ${F(-11 * k)}L${F(4 * k)} ${F(-11 * k)}C${F(5 * k)} ${F(-7 * k)} ${F(10 * k)} ${F(-6 * k)} ${F(15 * k)} 2Q0 5 ${F(-15 * k)} 2Z" fill="${tronc}"/>` + galets(26 * k, r, 3)}`;
  }

  /* ===== Corail table : plateaux larges et fins, tout en petites branches ; un poisson dort dessous ===== */
  function table(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("w"), r = rng(o.seed || 77), k = K[e], nuitB = mix(c3, "#3a1420", 0.45);
    if (!e) return semis(pal, `<path d="M0 -3V-9" stroke="${c3}" stroke-width="4" stroke-linecap="round"/><ellipse cy="-11" rx="10" ry="3.500" fill="${c2}"/><ellipse cy="-12" rx="9" ry="2.600" fill="${c1}"/>`);
    const defs = hal(g + "h", ac) + [0, 1].map((n) => lin(g + n, [[0, mix(c1, "#fff", n ? 0.15 : 0)], [0.5, mix(c2, c1, n ? 0.35 : 0.1)], [1, mix(c2, c3, n ? 0.25 : 0.5)]], 0, 0, 1, 0.5)).join("") + lin(g + "t", [[0, mix(c2, c3, 0.25)], [0.4, mix(c3, c2, 0.3)], [1, nuitB]], 0, 0, 1, 0);
    /* bouquet de fleurs en boutons roses, serrées */
    const flo = (n, R) => { let b = ""; for (let j = 0; j < n; j++) { const a = j * 2.4, q = Math.sqrt(j / n) * R; b += `<use href="#${g}f" transform="translate(${F(Math.cos(a) * q)} ${F(Math.sin(a) * q * 0.62 - q * 0.1)}) rotate(${(j * 31) % 72})"/>`; } return b; };
    const plateau = (x, y, R, rot, n, i, h) => {
      const ry = R * 0.23, ep = 3.4 + R * 0.05, p = r() * 6, N = 22, bord = (m) => { const P = []; for (let q = 0; q < N; q++) { const a = (q / N) * TAU, w = (1 + 0.06 * Math.sin(3 * a + p) + 0.045 * Math.sin(5 * a + p * 2)) * m; P.push([Math.cos(a) * R * w, Math.sin(a) * ry * w]); } return P; };
      const B = bord(1), D = doux(B);
      let fr = "", fr2 = "", br = "", bs = "", dess = "";
      /* frange du bord : petits doigts */
      const nf = Math.round(R * 1.1);
      for (let q = 0; q < nf; q++) { const a = (q / nf) * TAU + r() * 0.05, w = 1 + 0.06 * Math.sin(3 * a + p) + 0.045 * Math.sin(5 * a + p * 2), c = Math.cos(a) * R * w, v = Math.sin(a) * ry * w, l = 3 + r() * 2.4; (Math.sin(a) > 0 ? (fr += `M${F(c * 0.98)} ${F(v)}l${F(Math.cos(a) * l * 0.8)} ${F(1.6 - r())}`) : (fr2 += `M${F(c * 0.98)} ${F(v)}l${F(Math.cos(a) * l * 0.8)} ${F(-l * 0.55)}`)); }
      /* dessus : petites branches en Y, claires devant, sombres derrière */
      const nb = Math.round(R * 0.85);
      for (let q = 0; q < nb; q++) { const a = q * 2.399 + p, d = Math.sqrt((q + 0.5) / nb) * 0.9, X = Math.cos(a) * R * d, Y = Math.sin(a) * ry * d, l = 3 + r() * 1.8, t = `M${F(X)} ${F(Y)}v${F(-l)}M${F(X)} ${F(Y - l * 0.35)}l${F(-l * 0.5)} ${F(-l * 0.5)}M${F(X)} ${F(Y - l * 0.45)}l${F(l * 0.5)} ${F(-l * 0.5)}`; bs += `M${F(X + 0.8)} ${F(Y + 0.5)}v${F(-l * 0.7)}`; br += t; }
      /* dessous : branches rayonnantes qui portent le plateau */
      for (let q = 0; q < 9; q++) { const u = q / 8 - 0.5; dess += `M${F(u * 7)} ${F(h * 0.62)}Q${F(u * R * 0.7)} ${F(ry * 0.8 + ep + h * 0.12)} ${F(u * R * 1.72)} ${F(ry * Math.sqrt(1 - Math.min(0.96, (u * 1.72) ** 2)) * 0.8 + ep * 0.4)}`; }
      const fl = e === 4 && !o.nu;
      return groupe("j-pa", `<g transform="translate(${F(x)} ${F(y)}) rotate(${rot})">` + (fl ? `<ellipse cy="-4" rx="${F(R * 0.95)}" ry="${F(R * 0.5)}" fill="url(#${g}h)" class="j-hal"/>` : "") + (h ? `<path d="M${F(-5 * k)} ${F(ep)}C${F(-4.4 * k)} ${F(h * 0.5)} ${F(-6 * k)} ${F(h * 0.8)} ${F(-9 * k)} ${F(h)}Q0 ${F(h + 4)} ${F(9 * k)} ${F(h)}C${F(6 * k)} ${F(h * 0.8)} ${F(4.4 * k)} ${F(h * 0.5)} ${F(5 * k)} ${F(ep)}Z" fill="url(#${g}t)"/>` : "") + `<path d="${dess}" stroke="${mix(c3, nuitB, 0.35)}" stroke-width="${F(2.8 * Math.max(0.6, k))}" stroke-linecap="round" fill="none"/><path d="${fr2}" stroke="${mix(c2, c3, 0.3)}" stroke-width="2.200" stroke-linecap="round"/><path d="${D}" fill="${nuitB}" transform="translate(0 ${F(ep)}) scale(.97 1)"/><path d="${D}" fill="${mix(c3, c2, 0.4)}" transform="translate(0 ${F(ep * 0.45)})"/><path d="${fr}" stroke="${mix(c3, c2, 0.55)}" stroke-width="2.600" stroke-linecap="round" transform="translate(0 ${F(ep * 0.5)})"/><path d="${fr}" stroke="${mix(c1, "#fff", 0.2)}" stroke-width="2" stroke-linecap="round"/><path d="${D}" fill="url(#${g}${n})"/><path d="${bs}" stroke="${mix(c3, c2, 0.35)}" stroke-width="1.600" stroke-linecap="round" opacity=".55"/><path d="${br}" stroke="${mix(c1, "#fff", n ? 0.4 : 0.2)}" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` + (fl ? `<g class="j-pfl"><g transform="translate(${F(-R * 0.42)} ${F(-ry * 0.2 - 2)})">${flo(9, 8.500)}</g><g transform="translate(${F(R * (R > 45 ? 0.62 : 0.3))} ${F(ry * 0.15 - 2)})">${flo(R > 40 ? 12 : 7, R > 40 ? 10 : 7)}</g></g>` : "") + "</g>", `--i:${i};--a:${rot > 0 ? 3 : -3}deg;transform-origin:${F(x)}px ${F(y + (h || 0))}px`);
    };
    const fleur = `<g id="${g}f">${corolle(5, 3.4, petale(3.6, 0.7), mix(ac, "#ff8ab8", 0.45), mix(c2, "#d0407a", 0.5))}<circle r="1.200" fill="#fff6c0"/></g>`;
    if (o.seul) return `<defs>${defs}${fleur}</defs>` + tige([0, 0], [-3, -14], [3, -28], [0, -42], 3.6, mix(c3, c2, 0.4)) + tige([0, -22], [-6, -28], [-12, -30], [-15, -40], 2.6, mix(c3, c2, 0.5)) + tige([0, -18], [6, -24], [12, -26], [15, -36], 2.6, mix(c3, c2, 0.5)) + `<g transform="translate(0 -47) scale(1.500)">${flo(9, 8)}</g><g transform="translate(-16 -42) scale(1.150)">${flo(6, 6)}</g><g transform="translate(16 -38) scale(1.150)">${flo(6, 6)}</g>`;
    const L = [[4, -76, 38, 3, 1, 2, 30], [-10, -48, 54, -3, 1, 0, 46], [27, -27, 37, 5, 0, 1, 25]].filter((x) => x[5] < [0, 1, 2, 3, 3][e]);
    let s = pied(48 * k, r) + `<path d="M${F(-18 * k)} 2C${F(-13 * k)} ${F(-7 * k)} ${F(-8 * k)} ${F(-8 * k)} ${F(-6 * k)} ${F(-14 * k)}L${F(8 * k)} ${F(-14 * k)}C${F(12 * k)} ${F(-8 * k)} ${F(20 * k)} ${F(-7 * k)} ${F(24 * k)} 2Q2 6 ${F(-18 * k)} 2Z" fill="${mix(c3, nuitB, 0.55)}"/>`;
    /* le poisson qui vit dessous : il sort quand on touche la table */
    const poi = e > 2 ? `<g class="j-poi" transform="translate(${F(-30 * k)} ${F(-17 * k)})"><g class="j-poin"><path d="M7 0C11 -5 14 -5 15 -4 13.500 -1.500 13.500 1.500 15 4 14 5 11 5 7 0Z" fill="#ffd23c"/><path d="M-10 0C-7 -6.500 4 -7 9 0 4 7 -7 6.500 -10 0Z" fill="#4a7cf0"/><path d="M-10 0C-7 -6.500 4 -7 9 0 2 -2.500 -5 -2.500 -10 0Z" fill="#7ea6ff"/><path d="M-3 -5.200Q1 -9 5 -3.600Z" fill="#ffd23c"/><circle cx="-5.500" cy="-1" r="1.700" fill="#fff"/><circle cx="-5.800" cy="-1" r=".95" fill="#14204a"/></g></g>` : "";
    [L[2], L[1]].forEach((l) => l && l[4] === 0 && (s += plateau(l[0] * k, l[1] * k, l[2] * k, l[3], l[4], l[5], l[6] * k)));
    s += poi;
    const gr = L.filter((l) => l[4]).sort((a, b) => a[5] - b[5]);
    /* le plus haut est porté par le grand plateau */
    gr.sort((a, b) => b[1] - a[1]).forEach((l) => (s += plateau(l[0] * k, l[1] * k, l[2] * k * (0.96 + r() * 0.08), l[3], l[4], l[5], l[6] * k)));
    o.tips && L.forEach(([x, y, R]) => o.tips.push([(x - R * 0.8) * k, y * k], [(x + R * 0.8) * k, y * k], [x * k, (y - 6) * k]));
    return `<defs>${defs}${fleur}</defs>${s}${galets(34 * k, r, 3)}`;
  }

  /* ===== Éponge tube : grands tuyaux d'orgue, bord retroussé, cœur sombre, soleils dorés autour ===== */
  function tube(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("t"), r = rng(o.seed || 77), k = K[e], nuitB = mix(c3, "#4a1430", 0.5);
    if (!e) return semis(pal, `<path d="M-4 -3C-5 -9 -4.500 -13 -4 -15L4 -15C4.500 -13 5 -9 4 -3Z" fill="${c2}"/><ellipse cy="-15" rx="4.600" ry="1.900" fill="${c1}"/><ellipse cy="-15" rx="2.600" ry="1" fill="${nuitB}"/>`);
    const defs = hal(g + "h", ac) + [0, 1].map((n) => lin(g + n, [[0, mix(c2, c1, n ? 0.75 : 0.35)], [0.3, mix(c2, c1, n ? 0.3 : 0)], [0.7, mix(c2, c3, n ? 0.35 : 0.6)], [1, mix(c3, nuitB, n ? 0.2 : 0.6)]], 0, 0, 1, 0.08)).join("") + lin(g + "o", [[0, nuitB], [1, mix(c3, c2, 0.25)]]);
    /* soleil : petite anémone dorée collée au tube */
    const sol = `<g id="${g}f">${corolle(12, 7, petale(7, 0.17), mix("#ffd84a", ac, 0.15), "#d08a10")}<circle r="2.500" fill="#ffb31e"/><circle cx="-.7" cy="-.7" r=".9" fill="#fff0a8"/></g>`;
    const tuyau = (x0, x, y, R, rot, n, i, fl) => {
      const h = -y, ry = R * 0.36, S = (u, t) => { const cx = x0 + (x - x0) * t ** 1.5, w = R * (0.72 + 0.2 * t + 0.1 * Math.sin(t * 7 + i) - (t > 0.93 ? 0.02 : 0)); return [cx + u * w, y * t]; };
      const G = [], Dr = [], m = 9;
      for (let j = 0; j <= m; j++) { G.push(S(-1, j / m)); Dr.push(S(1, j / m)); }
      const corps = "M" + [...G, ...Dr.reverse()].map((q) => F(q[0]) + " " + F(q[1])).join("L") + "Z", lisse = ligne([...G]) + ligne(Dr).replace("M", "L") + "Z";
      let an = "", po = "";
      for (let j = 1; j < h / 11; j++) { const t = (j * 11) / h, a = S(-0.86, t), b = S(0.8, t), c = S(0, t); an += `M${F(a[0])} ${F(a[1])}Q${F(c[0])} ${F(c[1] + ry * 0.75)} ${F(b[0])} ${F(b[1])}`; }
      for (let j = 0; j < h / 7; j++) { const q = S((r() - 0.5) * 1.3, 0.1 + r() * 0.8); po += `M${F(q[0])} ${F(q[1])}h.01`; }
      const a1 = S(-0.62, 0.12), a2 = S(-0.62, 0.5), a3 = S(-0.62, 0.9);
      const f = (fl || []).map(([u, t, z, a]) => { const q = S(u, t); return `<circle cx="${F(q[0])}" cy="${F(q[1])}" r="11" fill="url(#${g}h)" class="j-hal"/><use href="#${g}f" class="j-pfl" transform="translate(${F(q[0])} ${F(q[1])}) rotate(${a}) scale(${z} ${(z * (t > 0.95 ? 0.8 : 1)).toFixed(2)})"/>`; }).join("");
      return groupe("j-pa j-tuy", `<path d="${lisse}" fill="url(#${g}${n})"/><path d="${an}" stroke="${mix(c3, nuitB, 0.3)}" stroke-width="1.300" fill="none" opacity=".32"/><path d="${an}" stroke="${mix(c1, "#fff", 0.25)}" stroke-width="1" fill="none" opacity=".45" transform="translate(-.4 -1.500)"/><path d="${po}" stroke="${nuitB}" stroke-width="1.800" stroke-linecap="round" opacity=".28"/><path d="M${F(a1[0])} ${F(a1[1])}Q${F(a2[0])} ${F(a2[1])} ${F(a3[0])} ${F(a3[1])}" stroke="#fff" stroke-width="${F(R * 0.2)}" stroke-linecap="round" fill="none" opacity="${n ? 0.4 : 0.22}"/><g transform="translate(${F(x)} ${F(y)}) rotate(${rot})"><ellipse rx="${F(R * 1.06)}" ry="${F(ry * 1.08)}" fill="${mix(c1, "#fff", n ? 0.25 : 0.05)}"/><ellipse cy=".5" rx="${F(R * 1.06)}" ry="${F(ry * 1.08)}" fill="none" stroke="${mix(c2, c3, 0.3)}" stroke-width=".7" opacity=".6"/><ellipse cy="${F(ry * 0.1)}" rx="${F(R * 0.76)}" ry="${F(ry * 0.72)}" fill="url(#${g}o)"/><path d="M${F(-R * 0.7)} ${F(ry * 0.3)}Q0 ${F(ry * 1.05)} ${F(R * 0.7)} ${F(ry * 0.3)}" stroke="${mix(c2, c1, 0.4)}" stroke-width="1.200" fill="none" opacity=".7"/></g><g transform="translate(${F(x)} ${F(y)})"><g class="j-bou" opacity="0" fill="#e8fbff" stroke="#fff" stroke-width=".6"><circle r="3"/><circle cx="3.500" cy="-6" r="2"/><circle cx="-2.500" cy="-10" r="1.500"/></g></g>${f}`, `--i:${i};--a:${F((x - x0) * 0.06)}deg;--ox:${F(x)};--oy:${F(y)};transform-origin:${F(x0)}px 0px`);
    };
    if (o.seul) return `<defs>${defs}${sol}</defs>` + tuyau(0, -2, -40, 7.5, -4, 1, 0, []) + tuyau(3, 13, -26, 6, 10, 1, 1, []) + [[-2, -49, 1.5], [14, -34, 1.15], [-10, -34, 1.05]].map(([x, y, z]) => `<use href="#${g}f" transform="translate(${x} ${y}) scale(${z})"/>`).join("");
    const FL = e === 4 && !o.nu;
    let s = pied(38 * k, r);
    [[-10, -20, -88, 11, -5, 0, 1, [[-0.7, 0.62, 0.9, 10], [0.3, 0.99, 1.05, 0]]], [9, 14, -104, 12, 3, 0, 0, [[0.75, 0.74, 1, 20], [-0.5, 1, 1.05, 5]]], [18, 38, -72, 10.5, 9, 0, 3, [[0.2, 0.98, 1, 12]]], [-18, -40, -56, 10, -10, 1, 4, [[-0.3, 0.98, 0.95, 0]]], [-1, -3, -66, 12.5, -2, 1, 2, [[0.62, 0.7, 1.1, 0], [-0.68, 0.98, 1, 14]]], [15, 24, -40, 10, 7, 1, 5, [[-0.2, 0.62, 1, 8]]], [-14, -21, -30, 9, -7, 1, 6, [[0.1, 0.98, 0.9, 0]]]].filter((x) => x[6] < [0, 3, 5, 7, 7][e]).forEach(([x0, x, y, R, rot, n, i, f]) => {
      s += tuyau(x0 * k, x * k, y * k * (0.94 + r() * 0.12), R * Math.max(0.5, k), rot, n, i, FL ? f : []);
      o.tips && o.tips.push([x * k, y * k]);
    });
    return `<defs>${defs}${sol}</defs>${s}<path d="M${F(-30 * k)} 2C${F(-24 * k)} ${F(-8 * k)} ${F(-8 * k)} ${F(-6 * k)} 0 ${F(-7 * k)}S${F(24 * k)} ${F(-8 * k)} ${F(31 * k)} 2Q0 6 ${F(-30 * k)} 2Z" fill="${mix(c3, c2, 0.25)}"/><path d="M${F(-24 * k)} -1Q${F(-12 * k)} ${F(-6 * k)} ${F(-2 * k)} ${F(-4.5 * k)}" stroke="${c1}" stroke-width="1.300" fill="none" opacity=".6" stroke-linecap="round"/>${galets(30 * k, r, 3)}`;
  }

  /* ===== Champignon lune : clochettes translucides sur tiges fines, lamelles qui luisent, spores ===== */
  function champilune(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("z"), r = rng(o.seed || 77), k = K[e], nuitB = mix(c3, "#141a50", 0.45);
    if (!e) return semis(pal, `<path d="M0 -4V-13" stroke="${c1}" stroke-width="2.600" stroke-linecap="round"/><path d="M-7 -11C-7 -19 -3 -22 0 -22S7 -19 7 -11Q0 -8.500 -7 -11Z" fill="${c2}"/><path d="M-4.500 -13C-4.500 -17 -2.500 -19 -1 -19.500" stroke="#fff" stroke-width="1.300" fill="none" stroke-linecap="round" opacity=".8"/>`);
    const defs = rad(g + "h", [[0, "#c8fbff", 0.75], [0.5, "#7ae0ff", 0.25], [1, "#7ae0ff", 0]]) + [0, 1].map((n) => lin(g + n, [[0, mix(c1, "#fff", n ? 0.3 : 0)], [0.45, mix(c2, c1, n ? 0.3 : 0)], [1, mix(c2, c3, n ? 0.45 : 0.8)]], 0.1, 0, 0.7, 1)).join("") + lin(g + "l", [[0, nuitB], [1, mix(c2, c1, 0.4)]]) + lin(g + "t", [[0, mix(c1, "#fff", 0.35)], [0.5, mix(c1, c2, 0.5)], [1, mix(c3, c2, 0.4)]], 0, 0, 1, 0) + lin(g + "o", [[0, "#5fe6ff", 0.15], [0.6, "#8ff6ff", 0.6], [1, "#fff", 0.95]]);
    /* chapeau en cloche de rayon R, bord en festons, lamelles visibles dessous */
    const cloche = (R, n, i, fl) => {
      const h = R * 1.18, nf = 7;
      let fe = "", la = "", go = "", gl = "";
      for (let j = 0; j < nf; j++) { const x1 = R - (2 * R * (j + 1)) / nf, xm = x1 + R / nf, b = (x) => R * 0.24 * (1 - (x / R) ** 2); fe += `Q${F(xm)} ${F(b(xm) + R * 0.2)} ${F(x1)} ${F(b(x1))}`; if (j % 2 === 0 || j === 3) { const l = 5 + ((j * 7) % 5) + r() * 3; go += `M${F(xm)} ${F(b(xm) + R * 0.08)}v${F(l)}`; gl += `<path d="M${F(xm)} ${F(b(xm) + l)}c-3 3.500 -2.600 6 0 6s3 -2.500 0 -6Z"/>`; } }
      for (let j = 0; j < 11; j++) { const u = j / 5 - 1; la += `M${F(u * R * 0.16)} ${F(-R * 0.08)}L${F(u * R * 0.9)} ${F(R * 0.24 * (1 - (u * 0.9) ** 2) - R * 0.02)}`; }
      const d = `M${F(-R)} 0C${F(-R * 1.02)} ${F(-h * 0.62)} ${F(-R * 0.5)} ${F(-h)} 0 ${F(-h)}S${F(R * 1.02)} ${F(-h * 0.62)} ${F(R)} 0${fe}Z`;
      return `<ellipse cy="${F(-R * 0.2)}" rx="${F(R * 2)}" ry="${F(R * 1.7)}" fill="url(#${g}h)" class="j-hal"/>` + (fl ? `<g class="j-pfl"><path d="${go}" stroke="${mix(c1, "#fff", 0.6)}" stroke-width=".9"/><g fill="${mix(ac, "#ffe9a0", 0.5)}" stroke="${mix(c2, "#e0b040", 0.45)}" stroke-width=".5">${gl}</g></g>` : "") + `<ellipse cy="${F(R * 0.05)}" rx="${F(R * 0.94)}" ry="${F(R * 0.25)}" fill="url(#${g}l)"/><path d="${la}" stroke="${mix(c1, "#fff", 0.3)}" stroke-width=".8" opacity=".7"/><path d="${d}" fill="url(#${g}${n})" stroke="${mix(c2, c3, 0.35)}" stroke-width=".6" fill-opacity=".94"/><path d="${[-0.62, -0.3, 0.04, 0.38, 0.68].map((u) => `M${F(u * R * 0.16)} ${F(-h * 0.97)}Q${F(u * R * 0.95)} ${F(-h * 0.6)} ${F(u * R * 1.02)} ${F(R * 0.1)}`).join("")}" stroke="${mix(c1, "#fff", 0.4)}" stroke-width=".9" fill="none" opacity=".5"/><g fill="#fff" opacity=".82"><ellipse cx="${F(-R * 0.36)}" cy="${F(-h * 0.6)}" rx="${F(R * 0.13)}" ry="${F(R * 0.17)}" transform="rotate(28 ${F(-R * 0.36)} ${F(-h * 0.6)})"/><ellipse cx="${F(R * 0.14)}" cy="${F(-h * 0.74)}" rx="${F(R * 0.1)}" ry="${F(R * 0.08)}"/><ellipse cx="${F(R * 0.42)}" cy="${F(-h * 0.42)}" rx="${F(R * 0.09)}" ry="${F(R * 0.12)}"/><ellipse cx="${F(-R * 0.64)}" cy="${F(-h * 0.26)}" rx="${F(R * 0.06)}" ry="${F(R * 0.09)}"/></g><g class="j-lum"><path d="${d}" fill="url(#${g}o)"/><path d="${la}" stroke="#fff" stroke-width="1" opacity=".8"/></g>`;
    };
    const champ = (x0, x, y, R, rot, n, i, fl) => { const A = [x0, -2], B = [x0 + (x - x0) * 0.1, y * 0.4], C = [x0 + (x - x0) * 0.75, y * 0.62], D = [x, y], w = Math.max(1.4, R * 0.15), T = bande(A, B, C, D, (t) => w * (1.25 - 0.45 * t), 7); return groupe("j-pa", `<path d="${doux([...T[0], ...T[1].slice().reverse()])}" fill="url(#${g}t)"/><g transform="translate(${F(x)} ${F(y)}) rotate(${rot})"><g class="j-chp">${cloche(R, n, i, fl)}</g></g>`, `--i:${i};--a:${F(rot * 0.5)}deg;transform-origin:${F(x0)}px 0px`); };
    if (o.seul) return `<defs>${defs}</defs>` + champ(0, -4, -42, 13, -6, 1, 0, 1) + champ(1, 15, -26, 8.5, 12, 1, 1, 0);
    const [dr, ro] = roche(g, 32 * k, 11 * k), FL = e === 4 && !o.nu;
    let s = pied(38 * k, r) + ro;
    [[-7, -30, -62, 15, -9, 0, 3], [8, 32, -56, 14, 10, 0, 4], [0, 3, -84, 20, 2, 1, 0], [-13, -46, -30, 11, -14, 1, 5], [-4, -16, -36, 13, -5, 1, 1], [6, 18, -30, 11.5, 7, 1, 2], [14, 46, -22, 8.5, 14, 1, 6]].filter((x) => x[6] < [0, 2, 5, 7, 7][e]).forEach(([x0, x, y, R, rot, n, i]) => {
      s += champ(x0 * k, x * k, y * k * (0.95 + r() * 0.1) - 3 * k, R * k, rot + (r() - 0.5) * 5, n, i, FL && i !== 6 && i !== 2);
      o.tips && o.tips.push([x * k, (y - R) * k]);
    });
    /* spores en suspension, la nuit */
    if (e > 2) s += `<g class="j-lum j-spo" fill="#e8ffff">${Array.from({ length: 12 }, () => `<circle cx="${F((r() - 0.5) * 104)}" cy="${F(-18 - r() * 92)}" r="${F(0.7 + r() * 1.1)}"/>`).join("")}</g>`;
    return `<defs>${defs}${dr}</defs>${s}${galets(30 * k, r, 3)}`;
  }

  /* ============================ Corail champignon : disques côtelés sur leur roche, couronne de tentacules ============================ */
  function champi(pal, e, o = {}) {
    const [c1, c2, c3, ac] = pal, g = id("c"), r = rng(o.seed || 77), k = K[e];
    const nuit = mix(c3, "#1a1c5a", 0.45);
    const defs = [0, 1].map((n) => `<radialGradient id="${g}${n}" cx=".5" cy=".52" r=".52">${st(0, mix(c3, c2, n ? 0.35 : 0.1))}${st(0.34, mix(c3, c2, n ? 0.85 : 0.55))}${st(0.78, mix(c2, c1, n ? 0.35 : 0.05))}${st(0.93, mix(c1, c2, n ? 0.12 : 0.45))}${st(1, mix(c1, "#fff", n ? 0.35 : 0))}</radialGradient>`).join("") + `<linearGradient id="${g}t" x1="0" x2="1" y1="0" y2=".2">${st(0, mix(c2, c1, 0.35))}${st(0.45, mix(c2, c3, 0.35))}${st(1, nuit)}</linearGradient><linearGradient id="${g}r" x1="0" y1="0" x2=".5" y2="1">${st(0, "#a5aeb4")}${st(0.5, "#75828e")}${st(1, "#4c5a6c")}</linearGradient><radialGradient id="${g}h">${st(0, "#9ff4ff", 0.7)}${st(0.5, "#6ad8ff", 0.28)}${st(1, "#6ad8ff", 0)}</radialGradient><radialGradient id="${g}o">${st(0, "#fff", 0.95)}${st(0.3, "#b8fbff", 0.85)}${st(0.75, "#4fe0ff", 0.5)}${st(1, "#8ff2ff", 0.85)}</radialGradient>`;
    const disque = (x, y, R, rot, n, i, tige) => {
      const ry = R * 0.4, ep = R * 0.17, p = r() * 6, N = 18, bord = (m, dy = 0) => { const P = []; for (let q = 0; q < N; q++) { const a = (q / N) * TAU, w = (1 + 0.045 * Math.sin(4 * a + p) + 0.03 * Math.sin(7 * a + p * 2)) * m; P.push([Math.cos(a) * R * w, Math.sin(a) * ry * w + dy + Math.sin(3 * a + p) * R * 0.022]); } return P; };
      const D = doux(bord(1)), fl = e === 4 && !o.nu && i !== 4 && i !== 6, id = g + "d" + i;
      let cot = "", som = "", lam = "", av = "", ar = "", pa = "", pr = "", lu = "";
      const nc = R > 15 ? 22 : 15;
      for (let q = 0; q < nc; q++) {
        const a = ((q + 0.5) / nc) * TAU, c = Math.cos(a), z = Math.sin(a), d = q % 2 ? 0.44 : 0.27;
        cot += `M${F(c * R * d)} ${F(z * ry * d)}L${F(c * R * 0.93)} ${F(z * ry * 0.93)}`;
        const b = a + Math.PI / nc;
        som += `M${F(Math.cos(b) * R * 0.5)} ${F(Math.sin(b) * ry * 0.5)}L${F(Math.cos(b) * R * 0.9)} ${F(Math.sin(b) * ry * 0.9)}`;
        if (z > 0.1) lam += `M${F(c * R * 0.98)} ${F(z * ry + ep * 0.15)}L${F(c * R * 0.8)} ${F(z * ry + ep * 1.05)}`;
      }
      if (fl) {
        const nt = R > 15 ? 20 : 14;
        for (let q = 0; q < nt; q++) {
          const a = ((q + 0.3) / nt) * TAU, c = Math.cos(a), z = Math.sin(a), l = R * (q % 2 ? 0.27 : 0.19), X = c * R * 0.95, Y = z * ry * 0.95, dev = z > 0.12, x2 = X + c * l * 0.95, y2 = Y + z * l * 0.5 - (dev ? -l * 0.12 : l * 0.75);
          const t = `M${F(X)} ${F(Y)}Q${F(X + c * l * 0.8)} ${F(Y + z * l * 0.6 + (dev ? 1.5 : 0))} ${F(x2)} ${F(y2)}`, b = `<circle cx="${F(x2)}" cy="${F(y2)}" r="${F(0.6 + R * 0.034)}"/>`;
          dev ? ((av += t), (pa += b)) : ((ar += t), (pr += b));
        }
      }
      const tent = (t, b, f) => t && `<g class="j-ten"><path d="${t}" stroke="${f ? mix(c1, "#fff", 0.45) : mix(c1, c2, 0.4)}" stroke-width="${F(0.9 + R * 0.034)}" stroke-linecap="round" fill="none"/><g fill="${f ? "#fff" : mix(ac, c1, 0.25)}">${b}</g></g>`;
      const w1 = R * 0.24, w2 = R * 0.36, h = tige;
      return `<g transform="translate(${F(x)} ${F(y)})">` +
        `<path d="M${F(-w1)} ${F(ep)}C${F(-w1 * 0.9)} ${F(h * 0.5)} ${F(-w2 - rot * 0.1)} ${F(h * 0.7)} ${F(-w2 - rot * 0.16)} ${F(h)}Q${F(-rot * 0.16)} ${F(h + 3)} ${F(w2 - rot * 0.16)} ${F(h)}C${F(w2 - rot * 0.1)} ${F(h * 0.7)} ${F(w1 * 0.9)} ${F(h * 0.5)} ${F(w1)} ${F(ep)}Z" fill="url(#${g}t)"/>` +
        groupe("j-pd", `<g transform="rotate(${rot})"><ellipse cy="${F(ry * 0.3)}" rx="${F(R * 1.75)}" ry="${F(R * 1.15)}" fill="url(#${g}h)" class="j-hal"/>${tent(ar, pr, 0)}<path id="${id}" d="${D}" fill="${nuit}" transform="translate(0 ${F(ep)}) scale(.97)"/><path d="${D}" fill="${mix(c3, c2, 0.25)}" transform="translate(0 ${F(ep * 0.55)}) scale(.985)"/><path d="${lam}" stroke="${mix(c3, c2, 0.7)}" stroke-width=".7" opacity=".7"/><path d="${D}" fill="url(#${g}${n})"/><path d="${som}" stroke="${c3}" stroke-width="${F(R * 0.045)}" stroke-linecap="round" opacity=".28"/><path d="${cot}" stroke="${mix(c1, "#fff", 0.35)}" stroke-width="${F(R * 0.05)}" stroke-linecap="round" opacity=".62"/><ellipse rx="${F(R * 0.2)}" ry="${F(ry * 0.23)}" fill="${mix(c1, "#fff", 0.2)}"/><ellipse cy="${F(ry * 0.02)}" rx="${F(R * 0.11)}" ry="${F(ry * 0.1)}" fill="${nuit}"/><path d="M${F(-R * 0.86)} ${F(-ry * 0.3)}Q${F(-R * 0.62)} ${F(-ry * 0.82)} ${F(-R * 0.1)} ${F(-ry * 0.9)}" stroke="#fff" stroke-width="${F(R * 0.07)}" stroke-linecap="round" fill="none" opacity=".7"/>` +
          `<g class="j-lum"><path d="${D}" fill="url(#${g}o)" opacity=".5"/><path d="${cot}" stroke="#d8ffff" stroke-width="${F(R * 0.045)}" stroke-linecap="round"/><path d="${D}" fill="none" stroke="#c8fbff" stroke-width="1.200"/><ellipse rx="${F(R * 0.2)}" ry="${F(ry * 0.24)}" fill="#fff"/></g>${tent(av, pa, 1)}</g>`, `--i:${i};--r:${F(rot > 0 ? 7 : -7)}deg`) + "</g>";
    };
    if (!e) return `<defs>${defs}</defs>` + semis(pal, disque(-1, -11, 7.5, -6, 1, 0, 9));
    /* x, y, rayon, inclinaison, clair, ordre */
    const L = [[-7, -66, 23, -4, 0, 2], [25, -51, 19, 12, 0, 3], [-34, -45, 18, -14, 0, 4], [6, -42, 20, 3, 1, 0], [-22, -26, 17, -8, 1, 1], [33, -26, 16, 10, 1, 5], [9, -17, 14, 4, 1, 6], [-42, -15, 10, -10, 1, 7]].filter((x) => x[5] < [0, 2, 5, 8, 8][e]);
    o.seul && L.splice(0, 9, [0, -56, 17, -5, 1, 0]);
    let s = o.seul ? "" : pied(46 * k, r);
    o.seul || (s += `<path d="${doux([[-46, 2], [-49, -7], [-38, -15], [-24, -17], [-10, -21], [6, -20], [20, -19], [36, -16], [47, -8], [46, 2], [22, 5], [-22, 5]].map(([x, y]) => [x * k, y * k + (y > 0 ? 0 : 1)]))}" fill="url(#${g}r)"/><path d="M${F(-42 * k)} ${F(-6 * k)}Q${F(-34 * k)} ${F(-13 * k)} ${F(-20 * k)} ${F(-14 * k)}M${F(16 * k)} ${F(-15 * k)}Q${F(26 * k)} ${F(-15 * k)} ${F(34 * k)} ${F(-11 * k)}" stroke="#d5dee0" stroke-width="1.600" stroke-linecap="round" fill="none" opacity=".6"/><path d="M${F(-30 * k)} ${F(-3 * k)}q4 -2 7 .5M${F(24 * k)} ${F(-4 * k)}q4 -2.500 8 0M${F(-4 * k)} ${F(-2 * k)}q3 -2 6 0" stroke="#d890a8" stroke-width="2.200" stroke-linecap="round" fill="none" opacity=".55"/>`);
    L.forEach(([x, y, R, rot, n, or], i) => {
      x *= k; y *= k; R *= k * (0.94 + r() * 0.12);
      s += disque(x, y, R, rot + (r() - 0.5) * 5, n, or, Math.max(6, -y - 4));
      o.tips && i < 6 && o.tips.push([x, y - R * 0.4]);
    });
    return `<defs>${defs}</defs>${s}${o.seul ? "" : galets(34 * k, r, 3)}`;
  }

  JPL.ajouter("anemone", { HT: 86, z: 0.88, pal: ["#ffd0f0", "#d878e8", "#6a2a90", "#ffe9a8"], f: anemone });
  JPL.ajouter("anemonelune", { HT: 108, z: 0.96, pal: ["#eaf0ff", "#a9b4ee", "#4a4c9c", "#fff8e4"], f: anemonelune });
  JPL.ajouter("gorgone", { HT: 118, z: 0.76, pal: ["#ffc8a8", "#ff7258", "#a4342c", "#ffe8cc"], f: gorgone });
  JPL.ajouter("arcenciel", { HT: 140, z: 0.74, pal: ["#ffe08a", "#ff6aa8", "#6a3ad8", "#e8fff8"], f: arcenciel });
  JPL.ajouter("table", { HT: 90, z: 0.82, pal: ["#ffd6a0", "#f0935a", "#9a4630", "#ffe0ee"], f: table });
  JPL.ajouter("tube", { HT: 110, z: 0.88, pal: ["#ffc890", "#f2783a", "#9c3420", "#fff0b0"], f: tube });
  JPL.ajouter("champi", { HT: 78, z: 0.88, pal: ["#cfeefc", "#62aede", "#2b5794", "#f6ffff"], f: champi });
  JPL.ajouter("champilune", { HT: 108, z: 0.88, pal: ["#e4f8ff", "#9ad4f4", "#4a6cc0", "#ffffff"], f: champilune });
})();
