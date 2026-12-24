/* Jardin, les 4 plantes de la clé de Zeni (v2096) : Lotus perlier (palier 10), Bonsaï corail (20), Fleur lanterne (30),
   Queue de paon (40). Même format que les autres (outils.js). Leur éclat (j-lum) respire doucement, le jour aussi. */
(() => {
  const { F, TAU, rng, mix, st, doux, bande, ligne, pied, galets, K, semis, groupe, tige, pt, lin, rad, hal, id, corolle, petale, ici } = JPL.U;

  /* ===== Lotus perlier : grandes feuilles rondes sur tige, fleur nacrée ouverte sur sa perle ===== */
  function lotus(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("lo"), r = rng(o.seed || 77), k = K[e], nuit = mix(c3, "#0a2440", 0.4);
    if (!e) return semis(pal, `<path d="M0 -4C1 -9 -2 -12 -1 -16" stroke="${c3}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-1 -15C-9 -14 -11 -19 -7 -21 -2 -23 6 -22 8 -18 9 -15 4 -14 -1 -15Z" fill="${c2}"/><path d="M-7 -19.500Q-1 -21.5 5 -19" stroke="${c1}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`);
    const rose = mix(ac, "#ff86b8", 0.55), defs = hal(g + "h", mix(ac, "#fff", 0.3)) +
      rad(g + "f", [[0, mix(c1, "#fff", 0.25)], [0.45, mix(c2, c1, 0.4)], [0.85, mix(c2, c3, 0.12)], [1, mix(c2, c3, 0.4)]], 0.42, 0.36, 0.75) +
      [0, 1, 2].map((n) => lin(g + "p" + n, [[0, mix(rose, c2, [0.3, 0.12, 0][n])], [0.35, mix(ac, rose, [0.75, 0.5, 0.3][n])], [0.72, mix(ac, "#fff", [0.1, 0.4, 0.6][n])], [1, mix("#fff", "#c8f4ff", n ? 0.25 : 0.5)]], 0, 1, 0, 0)).join("") +
      rad(g + "q", [[0, "#fff"], [0.35, mix(ac, "#fff", 0.6)], [0.7, mix(ac, "#cfe4ff", 0.6)], [1, mix(rose, "#a8b8f0", 0.55)]], 0.36, 0.32, 0.72);
    /* feuille ronde vue de trois quarts : bord relevé, entaille vers nous, nervures en étoile */
    const feuille = (R, n) => {
      const ry = R * 0.4, N = 20, P = [], ph = r() * 6;
      for (let i = 0; i < N; i++) { const a = (i / N) * TAU - TAU / 4 * 3, m = 1 + 0.035 * Math.sin(3 * a + ph) + 0.025 * Math.sin(5 * a + ph), en = i === 0 ? 0.42 : i === 1 || i === N - 1 ? 0.97 : 1; P.push([Math.cos(a) * R * m * en, Math.sin(a) * ry * m * en]); }
      const d = doux(P);
      let v = "";
      for (let i = 1; i < 12; i++) { const a = (i / 12) * TAU + TAU / 4; v += `M0 0Q${F(Math.cos(a) * R * 0.5)} ${F(Math.sin(a) * ry * 0.5 - 1)} ${F(Math.cos(a) * R * 0.88)} ${F(Math.sin(a) * ry * 0.88)}`; }
      return `<path d="${d}" fill="${nuit}" transform="translate(0 ${F(R * 0.11)}) scale(.98)"/><path d="${d}" fill="${mix(c3, c2, 0.45)}" transform="translate(0 ${F(R * 0.055)})"/><path d="${d}" fill="url(#${g}f)"/><path d="${v}" stroke="${mix(c1, "#fff", 0.3)}" stroke-width=".9" stroke-linecap="round" fill="none" opacity="${n ? 0.65 : 0.4}"/><path d="M${F(-R * 0.86)} ${F(-ry * 0.32)}Q${F(-R * 0.62)} ${F(-ry * 0.86)} ${F(-R * 0.08)} ${F(-ry * 0.93)}" stroke="#fff" stroke-width="${F(R * 0.07)}" stroke-linecap="round" fill="none" opacity=".6"/><g class="j-lum"><circle cx="${F(R * 0.3)}" cy="${F(-ry * 0.2)}" r="${F(R * 0.085)}" fill="#fff"/><circle cx="${F(-R * 0.22)}" cy="${F(ry * 0.3)}" r="${F(R * 0.06)}" fill="#fff"/></g>`;
    };
    /* pétale de lotus : large, creusé, pointe rosée */
    const pet = (l, w, n) => `<path d="M0 0C${F(-w * 0.9)} ${F(-l * 0.14)} ${F(-w * 1.12)} ${F(-l * 0.68)} 0 ${F(-l)}C${F(w * 1.12)} ${F(-l * 0.68)} ${F(w * 0.9)} ${F(-l * 0.14)} 0 0Z" fill="url(#${g}p${n})" stroke="${mix(rose, "#fff", 0.35)}" stroke-width=".55"/><path d="M0 ${F(-l * 0.12)}Q${F(-w * 0.12)} ${F(-l * 0.5)} 0 ${F(-l * 0.82)}M${F(-w * 0.3)} ${F(-l * 0.2)}Q${F(-w * 0.55)} ${F(-l * 0.5)} ${F(-w * 0.2)} ${F(-l * 0.78)}M${F(w * 0.3)} ${F(-l * 0.2)}Q${F(w * 0.55)} ${F(-l * 0.5)} ${F(w * 0.2)} ${F(-l * 0.78)}" stroke="${rose}" stroke-width=".5" fill="none" opacity=".4"/>`;
    const fleur = (x, y, z, ouv, i0) => {
      let h = "";
      const rang = (A, l, w, n, q) => A.forEach((a, j) => { const s = Math.abs(a) / 90, L = l * (1 - s * 0.12); h += groupe("j-pa", `<g transform="rotate(${F(a * ouv)})">${pet(L, w, n)}</g>`, `--i:${q + Math.abs(j - (A.length - 1) / 2)};--a:${F(a * 0.24)}deg`); });
      h += `<circle cy="-15" r="38" fill="url(#${g}h)" class="j-hal"/>`;
      rang([-58, 58, -34, 34, -11, 11], 31, 9.5, 0, 4);
      rang([-80, 80, -50, 50, -24, 24, 0], 28, 9.5, 1, 2);
      if (ouv > 0.8) {
        let e2 = ""; for (let j = 0; j < 13; j++) { const a = ((j / 12) * 2 - 1) * 1.25; e2 += `M0 -6Q${F(Math.sin(a) * 7)} ${F(-10 - Math.cos(a) * 3)} ${F(Math.sin(a) * 12.5)} ${F(-8 - Math.cos(a) * 9)}`; }
        h += `<path d="${e2}" stroke="#f6b83c" stroke-width="1.3" stroke-linecap="round" fill="none"/><path d="${e2.replace(/M0 -6Q[-\d.]+ [-\d.]+ /g, "M").replace(/(M[-\d.]+ [-\d.]+)/g, "$1h.01")}" stroke="#fff0a0" stroke-width="2.2" stroke-linecap="round"/><g class="j-per"><circle cy="-14.5" r="7.6" fill="url(#${g}q)" stroke="${mix(rose, "#fff", 0.4)}" stroke-width=".5"/><path d="M-4.6 -17Q-3.4 -20 0 -20.3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/><circle cx="3" cy="-11.5" r="1.2" fill="#fff" opacity=".7"/></g>`;
      }
      rang([-98, 98, -66, 66, -37, 37], 20, 8, 2, 1);
      rang([-13, 13], 16.5, 7.5, 2, 0);
      if (ouv > 0.8) h += `<g class="j-per"><g class="j-lum"><circle cy="-14.5" r="6.5" fill="#fff" opacity=".85"/></g></g>`;
      return ici(x, y, h, z);
    };
    const bouton = (x, y, z, a = 0) => `<g transform="translate(${F(x)} ${F(y)}) rotate(${a}) scale(${F(z)})">${[[-15, 0], [15, 0], [0, 2]].map(([q, n]) => `<g transform="rotate(${q})">${pet(20, 6.5, n)}</g>`).join("")}<path d="M-5 -3C-3 2 3 2 5 -3 3 -8 -3 -8 -5 -3Z" fill="${mix(c2, c3, 0.2)}"/></g>`;
    if (o.seul) return `<defs>${defs}</defs>${tige([0, 0], [2, -14], [-2, -26], [0, -38], 3, mix(c3, c2, 0.4))}${tige([0, -6], [8, -12], [14, -14], [18, -20], 1.8, mix(c3, c2, 0.4))}<g transform="translate(19 -22)">${feuille(13, 1)}</g>${fleur(0, -37, 0.82, 1, 0)}`;
    /* x du pied, x, y, rayon, clair, ordre */
    let L = [[-5, -39, -47, 25, 0, 3], [6, 41, -55, 24, 0, 4], [-3, -27, -23, 23, 1, 1], [4, 31, -26, 24, 1, 2], [0, 2, -12, 18, 1, 5]].filter((x) => x[5] < [0, 3, 5, 6, 6][e]);
    let s = pied(40 * k, r);
    const T = (x0, x, y, w, c, i, h) => groupe("j-pa j-fe", tige([x0, 0], [x0 * 1.3, y * 0.45], [x * 0.96, y * 0.5], [x, y], w, c) + h, `--i:${i};transform-origin:${F(x0)}px 0px`);
    const cT = mix(c3, c2, 0.35);
    L.forEach(([x0, x, y, R, n], i) => {
      x0 *= k; x *= k; y *= k; R *= k * (0.95 + r() * 0.1);
      if (i === 2 && e > 2) {
        const Y = -72 * k;
        s += T(-1, -3, Y, 3.6, cT, 5, e === 4 && !o.nu ? fleur(-3, Y + 2, 1.12, 1, 0) : bouton(-3, Y + 1, 1.25)) + T(4, 24, -84 * k, 2.6, cT, 7, bouton(24, -84 * k, 0.9, 10));
      }
      s += T(x0, x, y, 2.8 * Math.max(0.7, k), cT, i, `<g transform="translate(${F(x)} ${F(y)}) rotate(${F((r() - 0.5) * 8 + (x > 0 ? 4 : -4))})">${feuille(R, n)}</g>`);
      o.tips && o.tips.push([x + (x > 0 ? R : -R) * 0.8, y]);
    });
    e > 2 && o.tips && o.tips.push([-3, -104]);
    return `<defs>${defs}</defs>${s}${galets(28 * k, r, 4)}`;
  }

  /* ===== Bonsaï corail : tronc tordu, coussins de mousse en nuages, fleurs blanches et pétales qui tombent ===== */
  function bonsai(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("bo"), r = rng(o.seed || 77), k = K[e], pro = pal === JPL.E.bonsai.pal, bois = pro ? "#c2543f" : mix(c3, "#8a5a4a", 0.35), boisF = mix(bois, "#4a1420", 0.55), boisC = mix(bois, "#ffc8a0", 0.55), nuit = mix(c3, "#0c2c44", 0.4);
    if (!e) return semis(pal, `<path d="M0 -4C-3 -8 3 -11 0 -15" stroke="${bois}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M-8 -14C-9 -19 -4 -20 -2 -21 1 -24 6 -21 7 -18 10 -15 6 -12 0 -13 -4 -12 -7 -12 -8 -14Z" fill="${c2}"/><path d="M-5 -17Q-2 -20 2 -20" stroke="${c1}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
    const [dr, ro] = [lin(g + "r", [[0, "#a5aeb4"], [0.5, "#75828e"], [1, "#4c5a6c"]], 0, 0, 0.5, 1), ""];
    const defs = hal(g + "h", ac) + dr + lin(g + "t", [[0, boisC], [0.4, bois], [1, boisF]], 0, 0, 1, 0.15) + rad(g + "n", [[0, mix(c1, "#fff", 0.25)], [0.45, mix(c2, c1, 0.5), 0.9], [1, c2, 0]], 0.36, 0.28, 0.72) + lin(g + "m", [[0, mix(c2, c1, 0.2)], [0.55, mix(c2, c3, 0.18)], [1, mix(c2, c3, 0.62)]]);
    const flo = `<g id="${g}f">${corolle(5, 4.6, petale(4.9, 0.72), mix(ac, "#fff", 0.45), mix("#ff9ab0", c2, 0.15))}<circle r="1.5" fill="#ff9a4a"/><path d="M0 0L-1.8 -2M0 0L1.9 -1.800M0 0L.2 -2.7" stroke="#ffcf6a" stroke-width=".6"/></g>`;
    /* coussin de mousse : grosses boules serrées, sombres dessous, claires dessus, avec des touffes */
    const nuage = (w, h, i) => {
      const B = [[-0.66, 0.08, 0.36], [0.68, 0.1, 0.34], [0.02, 0.2, 0.42], [-0.34, -0.3, 0.42], [0.38, -0.26, 0.4], [0.03, -0.56, 0.42]], b = (x, y, q, f, dy = 0, m = 1) => `<ellipse cx="${F(x * w)}" cy="${F(y * h + dy)}" rx="${F(q * w * m)}" ry="${F((q * w * 0.3 + q * h * 0.75) * m)}" fill="${f}"/>`;
      let tf = "", ts = "";
      const nt = Math.round(w * 0.6);
      for (let q = 0; q < nt; q++) { const a = q * 2.399 + i, d = Math.sqrt((q + 0.4) / nt), X = Math.cos(a) * w * 0.86 * d, Y = Math.sin(a) * h * 0.74 * d - h * 0.16, z = 1.7 + r() * 1.1, c = `M${F(X - z)} ${F(Y)}q${F(z * 0.3)} ${F(-z * 1.1)} ${F(z)} ${F(-z * 0.9)}q${F(z * 0.9)} 0 ${F(z)} ${F(z * 0.9)}`; Y < -h * 0.15 && X < w * 0.4 ? (tf += c) : (ts += c); }
      return B.slice(0, 3).map(([x, y, q]) => b(x, y, q, nuit, 3.2)).join("") + B.map(([x, y, q]) => b(x, y, q, `url(#${g}m)`)).join("") + `<g transform="translate(${F(-w * 0.04)} ${F(-h * 0.1)})">${B.map(([x, y, q]) => b(x, y, q, `url(#${g}n)`, 0, 0.8)).join("")}</g><path d="${ts}" stroke="${mix(c3, c2, 0.45)}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".5"/><path d="${tf}" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".6"/><g class="j-lum">${B.slice(3).map(([x, y, q]) => b(x, y - 0.12, q, "#fff", 0, 0.6).replace("/>", ' opacity=".4"/>')).join("")}</g>`;
    };
    const fleurs = (w, h, n, i) => { let q = ""; for (let j = 0; j < n; j++) { const a = Math.PI + ((j + 0.5) / n) * Math.PI + (r() - 0.5) * 0.35, d = 0.42 + r() * 0.5; q += `<use href="#${g}f" transform="translate(${F(Math.cos(a) * w * d)} ${F(Math.sin(a) * h * d * 0.95 + 1)}) rotate(${(i * 31 + j * 47) % 72}) scale(${(0.72 + r() * 0.34).toFixed(2)})"/>`; } return `<g class="j-pfl">${q}</g>`; };
    /* pétales qui tombent : seulement pendant le geste */
    const chute = (w, h, i) => { let q = ""; for (let j = 0; j < 4; j++) q += `<g transform="translate(${F((r() - 0.5) * w * 1.7)} ${F(h * 0.3)})"><path class="j-ptb" opacity="0" style="--i:${i * 2 + j}" d="M0 0C-2.6 -1 -2.6 -4 0 -5 2.6 -4 2.6 -1 0 0Z" fill="${mix(ac, "#ffc0d0", 0.45)}"/></g>`; return q; };
    const FL = e === 4 && !o.nu;
    if (o.seul) return `<defs>${defs}${flo}</defs>${tige([0, 0], [-7, -12], [8, -22], [-1, -36], 5, boisF)}${tige([-0.5, 0], [-7.5, -12], [7, -22], [-2, -36], 2.6, bois)}${tige([2, -20], [8, -24], [13, -24], [16, -30], 2.8, bois)}<g transform="translate(-3 -42)">${nuage(17, 12, 1)}${fleurs(17, 12, 5, 1)}</g><g transform="translate(17 -31)">${nuage(10, 7, 2)}${fleurs(10, 7, 2, 2)}</g>`;
    let s = pied(44 * k, r) + `<path d="${doux([[-40, 2], [-42, -6], [-30, -12], [-14, -15], [4, -14], [22, -13], [38, -7], [40, 2], [18, 5], [-18, 5]].map(([x, y]) => [x * k, y * k]))}" fill="url(#${g}r)"/><path d="${doux([[-30, -9], [-24, -14], [-10, -17], [8, -16], [24, -13], [28, -9], [14, -10], [2, -7], [-12, -10], [-20, -6]].map(([x, y]) => [x * k, y * k]))}" fill="${mix(c2, c3, 0.25)}"/><path d="M${F(-24 * k)} ${F(-12.5 * k)}Q${F(-12 * k)} ${F(-16 * k)} ${F(2 * k)} ${F(-15 * k)}" stroke="${mix(c1, c2, 0.3)}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".8"/>`;
    /* tronc : deux courbes contraires, large au pied */
    const A = [-6 * k, -10 * k], B = [30 * k, -30 * k], C = [-36 * k, -46 * k], D = [9 * k, -78 * k], T = bande(A, B, C, D, (t) => (8.6 - 5.4 * t) * Math.max(0.55, k), 12), m = T[2];
    const br = (t, x, y, w) => { const q = pt(A, B, C, D, t); return tige(q, [q[0] + (x * k - q[0]) * 0.4, q[1] - 1], [q[0] + (x * k - q[0]) * 0.8, y * k + 6], [x * k, y * k + 2], w * Math.max(0.6, k), boisF) + `<g transform="translate(-.6 -.7)">${tige(q, [q[0] + (x * k - q[0]) * 0.4, q[1] - 1], [q[0] + (x * k - q[0]) * 0.8, y * k + 6], [x * k, y * k + 2], w * 0.55 * Math.max(0.6, k), mix(bois, boisC, 0.25))}</g>`; };
    /* nuages : point du tronc, x, y, largeur, hauteur, ordre ; du fond vers le devant */
    const N = [[0.93, 8, -84, 27, 17, 0], [0.76, -31, -66, 21, 13, 1], [0.62, 35, -58, 22, 13, 2], [0.4, -38, -38, 17, 10.5, 3], [0.3, 41, -33, 15, 9.5, 4]].filter((x) => x[5] < [0, 1, 3, 5, 5][e]);
    s += N.filter((x) => x[5]).map((x) => br(x[0], x[1], x[2], 4.4)).join("");
    s += `<path d="M${F(A[0] - 13 * k)} ${F(-8 * k)}Q${F(A[0] - 7 * k)} ${F(-10 * k)} ${F(T[0][1][0])} ${F(T[0][1][1])}L${F(T[1][1][0])} ${F(T[1][1][1])}Q${F(A[0] + 9 * k)} ${F(-11 * k)} ${F(A[0] + 15 * k)} ${F(-8 * k)}Q${F(A[0])} ${F(-4 * k)} ${F(A[0] - 13 * k)} ${F(-8 * k)}Z" fill="${boisF}"/><path d="${doux([...T[0], ...T[1].slice().reverse()])}" fill="url(#${g}t)"/><path d="${ligne(m.map((q, j) => [q[0] * 0.55 + T[0][j][0] * 0.45, q[1] * 0.55 + T[0][j][1] * 0.45]).slice(1, 12))}" stroke="${mix(boisC, "#fff", 0.2)}" stroke-width="${F(1.5 * k)}" stroke-linecap="round" fill="none" opacity=".75"/><path d="${ligne(m.map((q, j) => [q[0] * 0.5 + T[1][j][0] * 0.5, q[1] * 0.5 + T[1][j][1] * 0.5]).slice(1, 11))}" stroke="${boisF}" stroke-width="1.2" stroke-linecap="round" fill="none" opacity=".6"/>`;
    N.forEach(([, x, y, w, h, i]) => {
      w *= k * (0.95 + r() * 0.1); h *= k;
      s += `<g transform="translate(${F(x * k)} ${F(y * k)})">` + (FL ? `<ellipse cy="${F(-h * 0.4)}" rx="${F(w * 1.2)}" ry="${F(h * 1.4)}" fill="url(#${g}h)" class="j-hal"/>` : "") + (e > 2 ? chute(w, h, i) : "") + groupe("j-pa", nuage(w, h, i) + (FL ? fleurs(w, h, [6, 4, 4, 3, 3][i], i) : ""), `--i:${i}`) + "</g>";
      o.tips && o.tips.push([x * k + (i % 2 ? -1 : 1) * w * 0.5, y * k - h * 0.7]);
    });
    return `<defs>${defs}${flo}</defs>${s}${galets(32 * k, r, 3)}`;
  }

  /* ===== Fleur lanterne : longues tiges courbées, lanternes de papier qui s'allument ===== */
  function lanterne(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("la"), r = rng(o.seed || 77), k = K[e], nuit = mix(c3, "#120c34", 0.4), vert = mix(c3, c2, 0.22);
    const petite = (z) => `<path d="M0 0C-5 1 -7 6 -4.5 10 -3 12.5 -1 13 0 15 1 13 3 12.5 4.5 10 7 6 5 1 0 0Z" fill="${mix(c2, c1, 0.2)}" transform="scale(${z})"/>`;
    if (!e) return semis(pal, `<path d="M0 -4C-1 -12 1 -19 8 -20" stroke="${vert}" stroke-width="2.2" fill="none" stroke-linecap="round"/><g transform="translate(8 -20)">${petite(0.62)}</g>`);
    const defs = rad(g + "h", [[0, mix(ac, "#ffd27a", 0.35), 0.8], [0.5, c1, 0.3], [1, c1, 0]]) + [0, 1].map((n) => rad(g + "l" + n, [[0, mix(ac, "#fff", 0.35)], [0.3, mix(c1, ac, 0.35)], [0.68, mix(c2, c1, n ? 0.3 : 0.1)], [1, mix(c2, c3, n ? 0.28 : 0.5)]], 0.44, 0.56, 0.62)).join("") + [0, 1].map((n) => lin(g + "f" + n, [[0, mix(c3, c1, n ? 0.4 : 0.22)], [0.5, mix(c3, c2, n ? 0.25 : 0.1)], [1, nuit]])).join("");
    /* lanterne pendue : six côtes de papier, coiffe de feuilles, et sa flamme de lumière en bas quand elle fleurit */
    const lant = (R, n, i, fl) => {
      const H = R * 1.32, cote = (u) => `M0 0C${F(u * R * 1.25)} ${F(H * 0.08)} ${F(u * R * 1.3)} ${F(H * 0.8)} ${F(u * R * (fl ? 0.55 : 0.12))} ${F(H * 1.02)}`;
      const bas = fl ? `L${F(R * 0.55)} ${F(H * 1.02)}Q${F(R * 0.42)} ${F(H * 1.22)} ${F(R * 0.27)} ${F(H * 1.05)}Q${F(R * 0.13)} ${F(H * 1.27)} 0 ${F(H * 1.07)}Q${F(-R * 0.13)} ${F(H * 1.27)} ${F(-R * 0.27)} ${F(H * 1.05)}Q${F(-R * 0.42)} ${F(H * 1.22)} ${F(-R * 0.55)} ${F(H * 1.02)}` : `L0 ${F(H * 1.16)}L${F(-R * 0.12)} ${F(H * 1.02)}`;
      const d = `M0 0C${F(R * 1.25)} ${F(H * 0.08)} ${F(R * 1.3)} ${F(H * 0.8)} ${F(R * (fl ? 0.55 : 0.12))} ${F(H * 1.02)}${bas}C${F(-R * 1.3)} ${F(H * 0.8)} ${F(-R * 1.25)} ${F(H * 0.08)} 0 0Z`;
      const goutte = fl ? `<g class="j-pfl"><path d="M0 ${F(H * 1.04)}v${F(R * 0.62)}M${F(-R * 0.24)} ${F(H * 1.04)}v${F(R * 0.42)}M${F(R * 0.24)} ${F(H * 1.04)}v${F(R * 0.42)}" stroke="${mix(ac, "#ffd27a", 0.4)}" stroke-width="1" stroke-linecap="round"/>${[[0, 0.72, 2.5], [-0.24, 0.5, 1.9], [0.24, 0.5, 1.9]].map(([x, y, q]) => `<circle cx="${F(x * R)}" cy="${F(H * 1.04 + y * R)}" r="${q}" fill="${mix(ac, "#fff", 0.4)}" stroke="${mix(c1, "#ffb04a", 0.5)}" stroke-width=".6"/>`).join("")}</g>` : "";
      return `<circle cy="${F(H * 0.56)}" r="${F(R * 2.1)}" fill="url(#${g}h)" class="j-hal"/>${goutte}<path d="${d}" fill="url(#${g}l${n})" stroke="${mix(c2, c3, 0.35)}" stroke-width=".7" stroke-linejoin="round"/><path d="${[-0.62, -0.22, 0.22, 0.62].map(cote).join("")}" stroke="${mix(c2, c3, 0.4)}" stroke-width=".9" fill="none" opacity=".55"/><path d="M${F(-R * 0.72)} ${F(H * 0.34)}C${F(-R * 0.86)} ${F(H * 0.5)} ${F(-R * 0.8)} ${F(H * 0.7)} ${F(-R * 0.64)} ${F(H * 0.82)}" stroke="#fff" stroke-width="${F(R * 0.13)}" fill="none" stroke-linecap="round" opacity=".7"/><g class="j-lum" style="--i:${i}"><ellipse cy="${F(H * 0.58)}" rx="${F(R * 0.62)}" ry="${F(H * 0.36)}" fill="${mix(ac, "#fff", 0.5)}" opacity=".8"/><ellipse cy="${F(H * 0.6)}" rx="${F(R * 0.34)}" ry="${F(H * 0.22)}" fill="#fff"/></g><path d="M0 -2C${F(-R * 0.3)} -1 ${F(-R * 0.62)} ${F(H * 0.08)} ${F(-R * 0.72)} ${F(H * 0.26)}Q${F(-R * 0.4)} ${F(H * 0.12)} ${F(-R * 0.2)} ${F(H * 0.2)}Q0 ${F(H * 0.1)} ${F(R * 0.2)} ${F(H * 0.2)}Q${F(R * 0.4)} ${F(H * 0.12)} ${F(R * 0.72)} ${F(H * 0.26)}C${F(R * 0.62)} ${F(H * 0.08)} ${F(R * 0.3)} -1 0 -2Z" fill="${mix(vert, c1, 0.18)}" stroke="${nuit}" stroke-width=".4"/>`;
    };
    const FL = e === 4 && !o.nu;
    /* arc : la tige monte puis retombe, ses lanternes pendent dessous */
    const arc = (x0, x, h, d, w, P, i) => {
      const A = [x0, 0], B = [x0 - d * 2, -h * 0.62], C = [x * 0.62, -h * 1.12], D = [x, -h * 0.86];
      const t = tige(A, B, C, D, w, nuit) + `<g transform="translate(-.5 -.5)">${tige(A, B, C, D, w * 0.55, mix(vert, c1, 0.22))}</g>`;
      return groupe("j-pa", t + P.map(([u, R, l], j) => { const q = pt(A, B, C, D, u); return `<g transform="translate(${F(q[0])} ${F(q[1])})">${groupe("j-pa j-lan", `<path d="M0 0V${F(l)}" stroke="${mix(vert, c1, 0.22)}" stroke-width="1.3" stroke-linecap="round"/><g transform="translate(0 ${F(l)})">${lant(R, u > 0.9 ? 1 : 0, i * 2 + j, FL)}</g>`, `--i:${i * 2 + j}`)}</g>`; }).join(""), `--i:${i};--a:${d * 4}deg;transform-origin:${F(x0)}px 0px`);
    };
    /* feuille lancéolée, veinée */
    const feu = (a, l, w, n, i) => `<g transform="rotate(${F(a)})">${groupe("j-pa j-feu", `<path d="M0 0C${F(-w)} ${F(-l * 0.25)} ${F(-w * 0.9)} ${F(-l * 0.7)} 0 ${F(-l)}C${F(w * 0.9)} ${F(-l * 0.7)} ${F(w)} ${F(-l * 0.25)} 0 0Z" fill="url(#${g}f${n})"/><path d="M0 0L0 ${F(-l)}C${F(w * 0.9)} ${F(-l * 0.7)} ${F(w)} ${F(-l * 0.25)} 0 0Z" fill="${nuit}" opacity=".3"/><path d="M0 -2V${F(-l * 0.92)}" stroke="${mix(c3, c1, 0.6)}" stroke-width="1" stroke-linecap="round" opacity=".8"/><path d="M${F(-w * 0.5)} ${F(-l * 0.35)}Q${F(-w * 0.62)} ${F(-l * 0.55)} ${F(-w * 0.3)} ${F(-l * 0.78)}" stroke="#fff" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".35"/>`, `--i:${i}`)}</g>`;
    if (o.seul) return `<defs>${defs}</defs>${arc(0, 13, 52, 1, 2.6, [[0.98, 11.5, 3]], 0)}${arc(-1, -13, 38, -1, 2.2, [[0.98, 8.5, 3]], 1)}${feu(20, 24, 5, 1, 2)}`;
    let s = pied(36 * k, r);
    s += [[-62, 36, 9, 0], [62, 37, 9, 0], [-36, 48, 10, 0], [38, 46, 10, 0]].slice(0, e === 1 ? 2 : 4).map(([a, l, w, n], i) => feu(a + (r() - 0.5) * 8, l * k, w * k, n, i)).join("");
    const Q = [[-3, -47, 104, -1, 3.2, [[0.72, 9.5, 5], [0.99, 13, 4]], 2], [4, 48, 92, 1, 3.2, [[0.7, 9, 5], [0.99, 12.5, 4]], 3], [0, 14, 128, 1, 3.6, [[0.99, 15.5, 4]], 0], [-2, -22, 66, -1, 2.8, [[0.99, 11, 3]], 1], [3, 28, 52, 1, 2.6, [[0.99, 9.5, 3]], 4]].filter((q) => q[6] < [0, 1, 3, 5, 5][e]);
    Q.forEach(([x0, x, h, d, w, P, i]) => { s += arc(x0 * k, x * k, h * k * (0.96 + r() * 0.08), d, w * Math.max(0.65, k), P.map(([u, R, l]) => [u, R * Math.max(0.5, k) * (e === 2 ? 0.85 : 1), l * k]), i); o.tips && o.tips.push([x * k, -h * 0.86 * k + 4]); });
    s += [[-18, 32, 9.5, 1], [16, 34, 9.5, 1], [-48, 28, 8, 1], [50, 27, 8, 1]].slice(0, e === 1 ? 2 : 4).map(([a, l, w, n], i) => feu(a + (r() - 0.5) * 8, l * k, w * k, n, i + 4)).join("");
    return `<defs>${defs}</defs>${s}${galets(26 * k, r, 3)}`;
  }

  /* ===== Queue de paon : longues plumes d'algue, un œil irisé au bout de chacune ===== */
  function paon(pal, e, o) {
    const [c1, c2, c3, ac] = pal, g = id("pq"), r = rng(o.seed || 77), k = K[e], nuit = mix(c3, "#0a1638", 0.45), pro = pal === JPL.E.paon.pal, coeur = pro ? "#2a3fd0" : mix(c3, "#1a2a6a", 0.35), tur = pro ? "#2fd6e0" : mix(c1, c2, 0.35);
    if (!e) return semis(pal, `<path d="M0 -4C-1 -9 -1 -13 0 -16" stroke="${c3}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M0 -12C-7 -15 -6 -23 0 -27 6 -23 7 -15 0 -12Z" fill="${c2}"/><ellipse cy="-19" rx="3.2" ry="4" fill="${ac}"/><circle cy="-18.5" r="1.9" fill="${coeur}"/>`);
    const defs = hal(g + "h", ac) + [0, 1].map((n) => lin(g + n, [[0, mix(c1, ac, n ? 0.4 : 0.15)], [0.3, mix(c2, c1, n ? 0.4 : 0.1)], [0.7, mix(c2, c3, n ? 0.35 : 0.6)], [1, nuit]])).join("") + rad(g + "e", [[0, mix(tur, "#fff", 0.35)], [0.7, tur], [1, mix(tur, c3, 0.4)]], 0.4, 0.35, 0.7) + rad(g + "c", [[0, mix(coeur, "#a8b8ff", 0.45)], [0.6, coeur], [1, mix(coeur, "#0a0a3a", 0.5)]], 0.38, 0.32, 0.75) + lin(g + "o", [[0, mix(ac, "#fff", 0.4)], [0.5, ac], [1, mix(ac, "#b06a18", 0.5)]]);
    const FL = e === 4 && !o.nu;
    /* sa fleur : une aigrette, cinq brins d'or qui portent chacun un petit cœur nacré */
    const aig = `<g id="${g}a">${[-58, -29, 0, 29, 58].map((a) => `<g transform="rotate(${a})"><path d="M0 1Q${F(a * 0.02)} -5 0 -10" stroke="${mix(ac, "#c8862a", 0.35)}" stroke-width="1" stroke-linecap="round"/><path d="M0 -8.500C-3.2 -10 -3.3 -14.5 -1 -14.8 -.4 -14.8 0 -14.2 0 -13.8 0 -14.2 .4 -14.8 1 -14.8 3.3 -14.5 3.2 -10 0 -8.500Z" fill="${mix(ac, "#fff", 0.72)}" stroke="${mix(ac, "#e08a4a", 0.45)}" stroke-width=".5"/></g>`).join("")}</g>`;
    /* l'œil : goutte dorée, turquoise, cœur de nuit ; fleurie, une couronne de petits pétales l'entoure */
    const oeil = (R, i, fl) => {
      const gt = (z, dy = 0) => `M0 ${F(-R * 1.25 * z + dy)}C${F(-R * 1.05 * z)} ${F(-R * 0.95 * z + dy)} ${F(-R * 1.05 * z)} ${F(R * 0.85 * z + dy)} 0 ${F(R * 0.95 * z + dy)}S${F(R * 1.05 * z)} ${F(-R * 0.95 * z + dy)} 0 ${F(-R * 1.25 * z + dy)}Z`;
      return `<circle r="${F(R * 2.3)}" fill="url(#${g}h)" class="j-hal"/>` + `<path d="${gt(1)}" fill="url(#${g}o)" stroke="${mix(ac, "#8a4a10", 0.5)}" stroke-width=".5"/><path d="${gt(0.76, R * 0.03)}" fill="${mix(c2, c3, 0.15)}"/><path d="${gt(0.62, R * 0.07)}" fill="url(#${g}e)"/><path d="${`M0 ${F(-R * 0.36)}C${F(-R * 0.2)} ${F(-R * 0.62)} ${F(-R * 0.52)} ${F(-R * 0.3)} ${F(-R * 0.42)} ${F(R * 0.08)}C${F(-R * 0.34)} ${F(R * 0.5)} ${F(R * 0.34)} ${F(R * 0.5)} ${F(R * 0.42)} ${F(R * 0.08)}C${F(R * 0.52)} ${F(-R * 0.3)} ${F(R * 0.2)} ${F(-R * 0.62)} 0 ${F(-R * 0.36)}Z`}" fill="url(#${g}c)"/><ellipse cx="${F(-R * 0.17)}" cy="${F(-R * 0.14)}" rx="${F(R * 0.11)}" ry="${F(R * 0.15)}" fill="#fff" opacity=".9"/><g class="j-lum" style="--i:${i}"><path d="${gt(0.62, R * 0.07)}" fill="#e8ffff" opacity=".55"/><path d="${gt(1)}" fill="none" stroke="#fffbe0" stroke-width="1.6"/></g>` + (fl ? `<use href="#${g}a" class="j-pfl" transform="translate(0 ${F(-R * 1.15)}) scale(${(R / 9).toFixed(2)})"/>` : "");
    };
    /* plume : barbes fines de chaque côté, plus longues vers l'œil */
    const plume = (l, cb, n, i, R) => {
      const A = [0, 0], B = [cb * 0.1, -l * 0.35], C = [cb * 0.45, -l * 0.72], D = [cb, -l], N = Math.max(6, Math.round(l / 7)), G = [], H = [];
      let bg = "", bd = "";
      for (let j = 0; j <= N; j++) {
        const t = 0.1 + (0.86 * j) / N, q = pt(A, B, C, D, t), q2 = pt(A, B, C, D, Math.min(1, t + 0.03)), a = Math.atan2(q2[0] - q[0], -(q2[1] - q[1])), w = R * (0.42 + 1.18 * t ** 1.7);
        [-1, 1].forEach((d) => { const b = a + d * 0.8, x = q[0] + Math.sin(b) * w * 1.3, y = q[1] - Math.cos(b) * w * 1.3, mx = q[0] + Math.sin(a + d * 1.3) * w * 0.72, my = q[1] - Math.cos(a + d * 1.3) * w * 0.72, p = `M${F(q[0])} ${F(q[1])}Q${F(mx)} ${F(my)} ${F(x)} ${F(y)}`; (d < 0 ? G : H).push([x, y]); d < 0 ? (bg += p) : (bd += p); });
      }
      const an = (cb * 0.5 * Math.PI) / 180, au = (x, y) => [D[0] + Math.cos(an) * x - Math.sin(an) * y, D[1] + Math.sin(an) * x + Math.cos(an) * y], sil = [[-1, 0], ...G, au(-R * 1.2, -R * 1.25), au(-R * 0.55, -R * 1.95), au(R * 0.55, -R * 1.95), au(R * 1.2, -R * 1.25), ...H.reverse(), [1, 0]];
      return `<path d="${doux(sil)}" fill="url(#${g}${n})"/><path d="${bd}" stroke="${mix(c3, c2, n ? 0.45 : 0.2)}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".6"/><path d="${bg}" stroke="${mix(c1, "#fff", 0.2)}" stroke-width="1" fill="none" stroke-linecap="round" opacity="${n ? 0.65 : 0.4}"/>${tige(A, B, C, D, 1.7, mix(ac, c1, 0.4), 0.9)}<g transform="translate(${F(D[0])} ${F(D[1] - R * 0.1)}) rotate(${F(cb * 0.5)})">${oeil(R, i, FL)}</g>`;
    };
    /* angle, longueur, courbe, clair, taille de l'œil, ordre */
    let L = [[-68, 74, -8, 0, 8, 7], [68, 73, 8, 0, 8, 8], [-46, 94, -8, 0, 8.8, 3], [46, 93, 8, 0, 8.8, 4], [-23, 108, -5, 0, 9.4, 1], [23, 107, 5, 0, 9.4, 2], [0, 114, 0, 0, 10, 0], [-56, 56, -6, 1, 7.6, 9], [56, 55, 6, 1, 7.6, 10], [-34, 69, -5, 1, 8, 5], [34, 68, 5, 1, 8, 6], [-11.5, 76, -2, 1, 8.4, 11], [11.5, 75, 2, 1, 8.4, 12]].filter((x) => x[5] < [0, 3, 7, 13, 13][e]);
    if (o.seul) L = [[-24, 40, -5, 0, 7, 0], [25, 38, 5, 0, 7, 0], [0, 48, 0, 1, 8.5, 0]];
    let s = o.seul ? "" : pied(34 * k, r);
    L.forEach(([a, l, cb, n, R], i) => {
      a += o.seul ? 0 : (r() - 0.5) * 3; l *= k * (0.97 + r() * 0.06);
      const q = (a * Math.PI) / 180;
      s += `<g transform="translate(0 ${F(-5 * k)}) rotate(${F(a)})">${groupe("j-pa", plume(l, cb * k, n, i, R * Math.max(0.55, k)), `--i:${F(Math.abs(a) / 12)};--a:${F(-a * 0.82)}deg;--b:${F(a * 0.06)}deg`)}</g>`;
      n || (o.tips && o.tips.push([Math.sin(q) * l + cb * k * Math.cos(q), -5 - Math.cos(q) * l]));
    });
    if (!o.seul) s += `<path d="M${F(-19 * k)} 2C${F(-17 * k)} ${F(-10 * k)} ${F(-8 * k)} ${F(-15 * k)} 0 ${F(-15 * k)}S${F(17 * k)} ${F(-10 * k)} ${F(19 * k)} 2Q0 6 ${F(-19 * k)} 2Z" fill="${mix(c3, c2, 0.3)}"/><path d="${[-0.7, -0.35, 0, 0.35, 0.7].map((u) => `M${F(u * 12 * k)} ${F(-12 * k * (1 - Math.abs(u) * 0.3))}Q${F(u * 20 * k)} ${F(-6 * k)} ${F(u * 23 * k)} 1`).join("")}" stroke="${mix(c1, c2, 0.4)}" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".6"/>`;
    return `<defs>${defs}${FL ? aig : ""}</defs>${s}${o.seul ? "" : galets(27 * k, r, 3)}`;
  }

  JPL.ajouter("lotus", { HT: 116, z: 0.86, cle: 1, pal: ["#c6f2dc", "#4cb89c", "#1a6a70", "#ffe6f2"], f: lotus });
  JPL.ajouter("bonsai", { HT: 104, z: 0.88, cle: 1, pal: ["#cdf4c8", "#58bd92", "#1f6c68", "#fff4f0"], f: bonsai });
  JPL.ajouter("lanterne", { HT: 118, z: 0.88, cle: 1, pal: ["#ffd890", "#ff8a5c", "#40388e", "#fff4cc"], f: lanterne });
  JPL.ajouter("paon", { HT: 140, z: 0.74, cle: 1, pal: ["#b4f0b0", "#24a88e", "#14487a", "#ffd868"], f: paon });
})();
