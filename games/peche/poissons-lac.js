/* Pêche, monde Lac : les 104 poissons redessinés (déc. 2026, style validé sur la planche « Lac au clair de lune » ; la Raie aurore garde
   son dessin), dans le style de la Mer de nuages (écailles, nageoires à rayons, œil, joue, sourire), chacun avec la vraie silhouette de son espèce.
   Repère 150 × 100, tête à droite. Un dessin n'est calculé qu'au premier besoin. fishSVG les donne partout (almanach, panier, prise, probabilités).
   La Koï dorée (koidor) est prête aussi, pour la refonte des Cerisiers : pas encore montrée. */
window.PELACD = (() => {
  let uid = 0;
  const lg = (id, a, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${a.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op == null ? "" : ` stop-opacity="${op}"`}/>`).join("")}</linearGradient>`;
  const nb = (v) => +v.toFixed(2);
  /* un trait vivant : le tracé (M, Q, q, C) devient une forme pleine dont l'épaisseur suit pr(t), sans bout carré ni rond */
  function plume(d, l, pr) {
    return d.split(/(?=M)/).map((m) => {
      const T = m.match(/[MQqC]|-?\d*\.?\d+/g), P = []; let x = 0, y = 0, c = "", i = 0;
      const pts = (n) => { const r = []; for (let k = 0; k < n; k++) r.push([+T[i++], +T[i++]]); return r; };
      while (i < T.length) {
        if (/[MQqC]/.test(T[i])) c = T[i++];
        if (c === "M") { [[x, y]] = pts(1); P.push([x, y]); continue; }
        let q = pts(c === "C" ? 3 : 2); if (c === "q") q = q.map(([a, b]) => [a + x, b + y]);
        for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t, B = c === "C" ? [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t] : [u * u, 2 * u * t, t * t], A = [[x, y], ...q]; P.push([0, 1].map((n) => B.reduce((s, b, z) => s + b * A[z][n], 0))); }
        [x, y] = q[q.length - 1];
      }
      const N = P.length - 1, G = [], D = [];
      P.forEach(([a, b], k) => { const [a0, b0] = P[Math.max(0, k - 1)], [a1, b1] = P[Math.min(N, k + 1)], h = Math.hypot(a1 - a0, b1 - b0) || 1, w = (l * pr(k / N)) / 2; G.push(`${nb(a - ((b1 - b0) / h) * w)} ${nb(b + ((a1 - a0) / h) * w)}`); D.unshift(`${nb(a + ((b1 - b0) / h) * w)} ${nb(b - ((a1 - a0) / h) * w)}`); });
      return `M${G.join("L")}L${D.join("L")}Z`;
    }).join("");
  }
  const contour = (d, pas = 160) => { /* points tous les ~0,3 le long du corps */
    const T = d.match(/[MLQC]|-?\d*\.?\d+/g), P = []; let x, y, c, i = 0;
    while (i < T.length) {
      if (/[MLQC]/.test(T[i])) c = T[i++];
      const n = c === "M" || c === "L" ? 1 : c === "Q" ? 2 : 3, A = [[x, y]]; for (let k = 0; k < n; k++) A.push([+T[i++], +T[i++]]);
      if (c === "M") P.push(A[1]);
      else if (c === "L") for (let k = 1; k <= pas; k++) P.push([x + ((A[1][0] - x) * k) / pas, y + ((A[1][1] - y) * k) / pas]);
      else for (let k = 1; k <= pas; k++) { const t = k / pas, u = 1 - t, B = n === 3 ? [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t] : [u * u, 2 * u * t, t * t]; P.push([0, 1].map((m) => B.reduce((s, b, z) => s + b * A[z][m], 0))); }
      [x, y] = A[n];
    }
    return P;
  };
  /* attache d'une nageoire : on garde ce qui sort du corps, on évase les deux coins le long du corps et on enfonce la racine dedans */
  function attache(d, cp, op = {}) {
    const N = cp.length, F = contour(d, 14), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const L = [F[0]]; for (let i = 1; i < F.length; i++) { const a = F[i - 1], b = F[i], n = Math.ceil(dist(a, b) / 2); for (let k = 1; k <= n; k++) L.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); }
    const dedans = ([x, y]) => { let r = false; for (let i = 0, j = N - 1; i < N; j = i++) { const [xi, yi] = cp[i], [xj, yj] = cp[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r; } return r; };
    let O = L.filter((q) => !dedans(q));
    const pres = (q) => { let i0 = 0, b = 1e9; cp.forEach((c, i) => { const h = dist(c, q); if (h < b) { b = h; i0 = i; } }); return i0; };
    const lon = (i, sens, l) => { let t = 0; while (t < l) { const j = (i + sens + N) % N; t += dist(cp[i], cp[j]); i = j; } return i; };
    const ia = pres(O[0]), ib = pres(O[O.length - 1]), av = op.av || ((((ib - ia) % N) + N) % N < N / 2 ? 1 : -1); /* sens de a vers b en passant sous la nageoire */
    const ev = Math.min(3.600, 1.200 + 0.17 * dist(cp[ia], cp[ib])), fa = cp[lon(ia, -av, ev)], fb = cp[lon(ib, av, ev)];
    const coupe = (A) => { let i = 0; while (i < A.length / 3 && dist(A[i], A[0]) < ev) i++; return A.slice(i); };
    O = coupe(O); O = coupe(O.reverse()).reverse();
    const c = cp.reduce((m, q) => [m[0] + q[0] / N, m[1] + q[1] / N], [0, 0]), vers = (q, l) => { const h = dist(q, c) || 1; return [q[0] + ((c[0] - q[0]) / h) * l, q[1] + ((c[1] - q[1]) / h) * l]; };
    const t = ([x, y]) => `${nb(x)} ${nb(y)}`, libre = `M${t(vers(fa, 0.3))}Q${t(cp[ia])} ${t(O[0])}L${O.slice(1).map(t).join("L")}Q${t(cp[ib])} ${t(vers(fb, 0.3))}`;
    return [libre, `${libre}L${t(vers(fb, 7))}L${t(vers(fa, 7))}Z`];
  }
  /* deux petites lèvres au bout de la bouche : la ligne passe dans le creux et continue de l'autre côté */
  function levres(P, d) {
    const [mx, my] = d.match(/-?\d*\.?\d+/g).map(Number), N = P.length, dans = Math.sign(P.reduce((s, [x, y], i) => s + x * P[(i + 1) % N][1] - P[(i + 1) % N][0] * y, 0)); let i0 = 0, b = 1e9;
    P.forEach(([x, y], i) => { const h = Math.hypot(x - mx, y - my); if (h < b) { b = h; i0 = i; } });
    return [[-1, 1.900, 2.400, 1.700, 0.950], [1, 1.800, 2.200, 1.600, 0.950]].map(([sens, dist, a, r, rentre]) => {
      let i = i0, l = 0; while (l < dist) { const j = (i + sens + N) % N; l += Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]); i = j; }
      const p = P[(i - 6 + N) % N], q = P[(i + 6) % N], g = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, tx = (q[0] - p[0]) / g, ty = (q[1] - p[1]) / g;
      const cx = P[i][0] - ty * rentre * dans, cy = P[i][1] + tx * rentre * dans, pt = (u, v) => `${nb(cx + tx * u - ty * v)} ${nb(cy + ty * u + tx * v)}`, w = nb((Math.atan2(ty, tx) * 180) / Math.PI);
      return `<path d="M${pt(-a, 0)}A${a} ${r} ${w} 1 1 ${pt(a, 0)}A${a} ${r} ${w} 1 1 ${pt(-a, 0)}Z"/>`;
    });
  }
  const FUS = (t) => Math.sin(Math.PI * t) ** 0.7, LEV = (t) => 0.95 - 0.7 * t ** 2.2, BAR = (t) => (0.75 + 0.25 * Math.min(1, t * 6)) * (1 - 0.85 * t);
  /* rayons des nageoires : ils partent en éventail de toute la base et s'affinent ; un rayon plus pâle entre deux */
  const rayons = (x, y, pts, c = "#fff", op = 0.5) => {
    const m = [0, 1].map((n) => pts.reduce((s, p) => s + p[n], 0) / pts.length), L = pts.flatMap((p, i) => (i ? [[(p[0] + pts[i - 1][0]) / 2, (p[1] + pts[i - 1][1]) / 2, 0.55], [...p, 0.95]] : [[...p, 0.95]]));
    return `<path d="${L.map(([a, b, w]) => { const x0 = x + (a - m[0]) * 0.5, y0 = y + (b - m[1]) * 0.42, h = Math.hypot(a - x0, b - y0) || 1, nx = (-(b - y0) / h) * w * 0.5, ny = ((a - x0) / h) * w * 0.5, cx = (x0 + a) / 2 + (b - y0) * 0.08, cy = (y0 + b) / 2 - (a - x0) * 0.05; return `M${nb(x0 + nx)} ${nb(y0 + ny)}Q${nb(cx + nx)} ${nb(cy + ny)} ${nb(a)} ${nb(b)}Q${nb(cx - nx)} ${nb(cy - ny)} ${nb(x0 - nx)} ${nb(y0 - ny)}Z`; }).join("")}" fill="${c}" opacity="${op}"/>`;
  };
  const oeil = (x, y, r, iris) => `<circle cx="${x}" cy="${y + 0.5}" r="${r + 0.9}" fill="#1a2038" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fffdf6"/><circle cx="${x + r * 0.12}" cy="${y + r * 0.04}" r="${r * 0.78}" fill="${iris}"/><path d="M${x - r * 0.5} ${y + r * 0.35}A${r * 0.78} ${r * 0.78} 0 0 0 ${x + r * 0.75} ${y + r * 0.4}" stroke="#fff" stroke-width="${r * 0.16}" opacity=".45" fill="none" stroke-linecap="round"/><circle cx="${x + r * 0.16}" cy="${y + r * 0.05}" r="${r * 0.48}" fill="#0a0c1c"/><circle cx="${x - r * 0.16}" cy="${y - r * 0.32}" r="${r * 0.27}" fill="#fff"/><circle cx="${x + r * 0.42}" cy="${y + r * 0.34}" r="${r * 0.12}" fill="#fff" opacity=".85"/>`;
  const taches = (l, c, op = 1) => `<g fill="${c}" opacity="${op}">${l.map(([x, y, a, b, r]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b || a}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ""}/>`).join("")}</g>`;
  const eclats = (l, c = "#fff") => `<g fill="${c}">${l.map(([x, y, r]) => `<path d="M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z"/>`).join("")}</g>`;
  /* C : corps · nag : nageoires derrière le corps [tracé, racine, pointes des rayons, couleurs] · pect : nageoire de devant · ec : taille des écailles (0 = peau lisse) · oh : hauteur de l'ouïe (1 = normale, moins pour les corps fins) */
  function poisson(o) {
    const k = "lc" + ++uid, e = o.ec == null ? 6 : o.ec, h = e * 0.82, [ox, oy, or] = o.oeil, gx = ox - or - 5, q = o.oh || 1, n = nb, ouie = (d) => `M${n(gx + 1.5 + d)} ${n(oy - 11 * q)}Q${n(gx - 7 + d)} ${n(oy + 6 * q)} ${n(gx + 4 + d)} ${n(oy + 20 * q)}`;
    const nag = ([d, r, t, a, b, z], i) => `<use href="#${k}s${i}" fill="url(#${k}n${i})"/><g clip-path="url(#${k}f${i})">${z && z.sr ? "" : rayons(...r, t, o.ray || "#fff", 0.42)}</g><path d="${att[i][0]}" fill="none" stroke="${a || o.n1}" stroke-width=".8" opacity=".5"/>${z && z.nf ? "" : `<g clip-path="url(#${k}f${i})"><use href="#${k}F"/></g>`}`;
    const cp = contour(o.C), ys = cp.map((p) => p[1]), y0 = nb(Math.min(...ys)), y1 = nb(Math.max(...ys)), lv = o.levres === 0 ? [] : levres(cp, o.bouche.match(/data-m="([^"]+)"/)[1]), clair = (o.bouche.match(/^<path data-m[^>]*>/) || [""])[0];
    const att = o.nag.map((g) => attache(g[0], cp, g[5]));
    const defs = `<path id="${k}C" d="${o.C}"/><g id="${k}F" fill="none" stroke="url(#${k}b)" stroke-linejoin="round">${[...Array(9)].map((_, i) => `<use href="#${k}C" stroke-width="${nb(1 + i * 1.350)}" opacity="${nb(0.27 - i * 0.02)}"/>`).join("")}${e ? `<use href="#${k}C" stroke="url(#${k}e)" stroke-width="3.500" opacity=".5"/>` : ""}</g>` + o.nag.map(([d, r, t, a, b], i) => { const [tx, ty] = t[Math.floor(t.length / 2)], m = Math.max(Math.abs(tx - r[0]), Math.abs(ty - r[1])) || 1, vx = (tx - r[0]) / m, vy = (ty - r[1]) / m; return `<linearGradient id="${k}n${i}" x1="${(0.5 - vx / 2).toFixed(2)}" y1="${(0.5 - vy / 2).toFixed(2)}" x2="${(0.5 + vx / 2).toFixed(2)}" y2="${(0.5 + vy / 2).toFixed(2)}"><stop offset="0" stop-color="${a || o.n1}"/><stop offset="1" stop-color="${b || o.n2}"/></linearGradient><path id="${k}s${i}" d="${att[i][1]}"/><clipPath id="${k}f${i}"><use href="#${k}s${i}"/></clipPath>`; }).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.vb || "-4 0 154 100"}"><defs>${defs}<linearGradient id="${k}b" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" stop-color="${o.dos}"/><stop offset=".42" stop-color="${o.flanc}"/><stop offset=".78" stop-color="${o.ventre}"/></linearGradient><linearGradient id="${k}p" gradientUnits="userSpaceOnUse" x1="${o.pect[1][0] + 1}" y1="${o.pect[1][1] - 1}" x2="${o.pect[2][1][0]}" y2="${o.pect[2][1][1]}"><stop offset="0" stop-color="${o.p1 || o.n1}" stop-opacity="0"/><stop offset=".32" stop-color="${o.p1 || o.n1}" stop-opacity=".92"/><stop offset=".5" stop-color="${o.p1 || o.n1}"/><stop offset="1" stop-color="${o.p2 || o.n2}"/></linearGradient><linearGradient id="${k}r" gradientUnits="userSpaceOnUse" x1="${o.pect[1][0] + 1}" y1="${o.pect[1][1] - 1}" x2="${o.pect[2][1][0]}" y2="${o.pect[2][1][1]}"><stop offset="0" stop-color="${o.p1 || o.n1}" stop-opacity="0"/><stop offset=".32" stop-color="${o.p1 || o.n1}" stop-opacity=".92"/></linearGradient><clipPath id="${k}c"><path d="${o.C}"/>${lv.join("")}</clipPath><clipPath id="${k}q"><path d="${o.pect[0]}"/></clipPath><radialGradient id="${k}j"><stop offset=".15" stop-color="${o.jc || "#ff8f8f"}" stop-opacity=".62"/><stop offset="1" stop-color="${o.jc || "#ff8f8f"}" stop-opacity="0"/></radialGradient><linearGradient id="${k}o" gradientUnits="userSpaceOnUse" x1="0" y1="${oy + 12}" x2="0" y2="${o.bas || 74}"><stop offset="0" stop-color="${o.ombre || "#2a2a5a"}" stop-opacity="0"/><stop offset="1" stop-color="${o.ombre || "#2a2a5a"}" stop-opacity=".15"/></linearGradient>
    ${e ? `<pattern id="${k}e" width="${e}" height="${n(h)}" patternUnits="userSpaceOnUse">${[["#fff", 0.09, 0.5, 0], [o.dos, 0.07, 0.4, 0.7]].map(([c, w, op, dy]) => `<path d="${[[0, 0], [-0.5, 0.5], [0.5, 0.5], [0, 1], [-0.5, 1.5], [0.5, 1.5]].map(([a, b]) => `M${n(a * e)} ${n(b * h + dy)}q${n(e * 0.1)} ${n(-e * 0.44)} ${n(e / 2)} ${n(-e * 0.46)}q${n(e * 0.4)} ${n(e * 0.02)} ${n(e / 2)} ${n(e * 0.46)}`).join("")}" stroke="${c}" stroke-width="${n(w * e)}" fill="none" opacity="${op}" stroke-linejoin="round"/>`).join("")}</pattern>` : ""}
    ${o.lueur ? `<radialGradient id="${k}g"><stop offset="0" stop-color="${o.lueur}" stop-opacity=".55"/><stop offset="1" stop-color="${o.lueur}" stop-opacity="0"/></radialGradient>` : ""}</defs>
    ${o.lueur ? `<ellipse cx="76" cy="51" rx="78" ry="47" fill="url(#${k}g)"/>` : ""}${o.derriere || ""}${o.nag.map(nag).join("")}
    <g fill="url(#${k}b)">${lv.join("")}<path d="${o.C}"/></g><g clip-path="url(#${k}c)">${o.motif || ""}${e ? `<path d="M0 0H${gx + 8}L${gx + 0.5} ${n(oy - 10 * q)}Q${gx - 7} ${n(oy + 6 * q)} ${gx + 3} ${n(oy + 19 * q)}L${gx + 8} 100H0Z" fill="url(#${k}e)"/>` : ""}${o.motif2 || ""}
    <g fill="none" stroke="#fff" transform="translate(-1 4)" opacity=".055"><path d="${o.C}" stroke-width="3"/><path d="${o.C}" stroke-width="6"/><path d="${o.C}" stroke-width="9"/><path d="${o.C}" stroke-width="12"/></g><path d="M0 0H154V100H0Z" fill="url(#${k}o)"/><path d="${plume(o.reflet, 3.4, FUS)}" fill="#fff" opacity=".26"/>
    ${o.ouie === 0 ? "" : `<path d="${plume(ouie(0), 2.1, FUS)}" fill="${o.dos}" opacity=".6"/><path d="${plume(ouie(1.9), 1.7, FUS)}" fill="#fff" opacity=".3"/>`}</g>
    <ellipse cx="${o.joue[0]}" cy="${o.joue[1]}" rx="6" ry="3.800" fill="url(#${k}j)" clip-path="url(#${k}c)"/><g clip-path="url(#${k}c)">${clair}</g>${o.barbes || ""}<g clip-path="url(#${k}c)">${o.bouche.slice(clair.length)}</g>
    <g clip-path="url(#${k}c)"><path d="${o.pect[0]}" fill="${o.dos}" opacity=".2" transform="translate(-1.200 2.200)"/></g><path d="${o.pect[0]}" fill="url(#${k}p)"/><g clip-path="url(#${k}q)">${rayons(...o.pect[1], o.pect[2], "#fff", 0.45)}</g><path d="${o.pect[0]}" fill="none" stroke="url(#${k}r)" stroke-width=".9" opacity=".8"/>
    ${oeil(ox, oy, or, o.iris)}${o.devant || ""}</svg>`;
  }
  /* bouche : part du bout du museau, s'affine vers le coin, petit pli au coin, lèvre claire dessous (toujours coupée au bord du corps) */
  const bouche = (d, c = "#6a3040", l = 1.5, ext = 2.500 /* 0 : bouche sous le museau, elle finit en pointe le long du bord */) => {
    const T = d.match(/-?\d*\.?\d+/g).map(Number), rel = d.includes("q"), [x, y] = T, cx = rel ? x + T[2] : T[2], cy = rel ? y + T[3] : T[3], ex = rel ? x + T[4] : T[4], ey = rel ? y + T[5] : T[5];
    const h = Math.hypot(cx - x, cy - y) || 1, sx = nb(x - ((cx - x) / h) * ext), sy = nb(y - ((cy - y) / h) * ext), D = `M${sx} ${sy}Q${nb(cx)} ${nb(cy)} ${nb(ex)} ${nb(ey)}`;
    const g = Math.hypot(ex - cx, ey - cy) || 1, tx = (ex - cx) / g, ty = (ey - cy) / g, pli = `M${nb(ex + ty * 1.7)} ${nb(ey - tx * 1.7)}Q${nb(ex + tx * 1.3)} ${nb(ey + ty * 1.3)} ${nb(ex - ty * 1.5)} ${nb(ey + tx * 1.5)}`;
    return `<path data-m="${x} ${y}" d="${plume(D, 1.700, FUS)}" fill="#fff" opacity=".45" transform="translate(.3 1.700)"/><path d="${plume(D, l, ext ? LEV : (t) => LEV(t) * Math.min(1, 0.1 + t * 4.500))}${plume(pli, 0.9, FUS)}" fill="${c}"/>`;
  };
  /* barbillon : large à la racine, fin au bout */
  const barbe = (d, c, l = 2.2) => `<path d="${plume(d, l, BAR)}" fill="${c}"/>`;

  const brochet = () => poisson({
    C: "M145 51.500C139 45 127 43.500 117 39.500C102 33.500 80 33 60 36.500C46 39 34 43 25 46Q17 50.5 25 55C34 58 47 63.500 63 66C84 69 106 67 120 61.500C130 58 141 58.500 145 54.500Q146.500 53 145 51.500Z",
    dos: "#335f35", flanc: "#7fa548", ventre: "#fbf3c6", n1: "#b5622c", n2: "#f6bd74", ombre: "#3a3a10", iris: "#e0a52a",
    nag: [["M29 46.500C20 42 12 32 3 26C7 36 9 43 10.500 50.500C8 58 6 66 1 76C12 70 21 60 29 54.500Z", [27, 50.500], [[5, 30], [9, 38], [11, 46], [11, 55], [8, 64], [5, 72]]],
      ["M66 37.500C64 26 52 19 39 20C42 27 41 34 42 42Z", [56, 39], [[42, 23], [48, 22], [55, 25], [61, 29]]],
      ["M64 65C61 75 50 81 38 80C42 73 41 66 42 60Z", [55, 63], [[42, 78], [48, 78], [54, 75], [60, 70]]],
      ["M93 66C91 74 84 78 76 78C79 73 79 69 80 66Z", [87, 66], [[79, 76], [84, 75], [89, 71]]]],
    motif: taches([[36, 46, 3.4, 1.7, -8], [48, 43, 3.8, 1.8, -8], [62, 41, 4, 1.9, -4], [77, 40, 4, 1.9], [91, 41.500, 3.6, 1.7, 6], [41, 52, 3.4, 1.7], [55, 50, 4, 1.9], [70, 49, 4.200, 2], [85, 49, 4, 1.9], [97, 50, 3, 1.5], [48, 57.500, 3.2, 1.5], [63, 57.500, 3.6, 1.7], [78, 58, 3.6, 1.700], [91, 57.500, 3, 1.500]], "#f4f0a2", 0.88),
    reflet: "M44 41Q76 35 104 38", pect: ["M106 57C101 67 92 71 83 70C86 62 95 56 106 57Z", [104, 58], [[86, 68], [91, 69], [97, 66]]],
    oeil: [114, 46.500, 5.4], joue: [120, 57], bouche: bouche("M146 53Q134 55.800 123.500 52.500", "#234326", 1.600) + `<path d="M139 54.200l1.200 2.600 1.300 -2.900M132.500 54.700l1.100 2.300 1.300 -2.400" fill="#fff"/><circle cx="138.500" cy="48.700" r=".9" fill="#234326" opacity=".7"/>`,
  });

  const carpe = () => poisson({
    C: "M133 56C130 43 110 22 81 21C57 20.500 39 33 26 44Q18 50 26 56C38 65 54 78 81 78.500C108 79 130 70 133 60Q133.600 58 133 56Z",
    dos: "#87521c", flanc: "#dda23f", ventre: "#fff2c8", n1: "#b8512c", n2: "#f8bd7e", ombre: "#6a3a10", iris: "#8a4a18", ec: 10, ouie: 6,
    nag: [["M30 44C22 38 16 26 5 20C6 30 8 40 13 50C8 60 5 70 4 81C15 76 23 64 30 56Z", [28, 50], [[8, 25], [10, 34], [13, 44], [13, 56], [9, 66], [7, 76]]],
      ["M102 26C97 11 86 6 78 8C64 8 48 13 34 27C40 29 42 32 42 36Z", [74, 28], [[41, 27], [50, 19], [60, 14], [70, 11], [80, 10], [90, 13], [97, 19]]],
      ["M60 75C57 86 48 91 38 91C41 84 41 76 43 70Z", [53, 74], [[41, 89], [47, 88], [53, 84]]],
      ["M92 77C90 87 82 91 73 91C77 85 77 81 78 77Z", [86, 78], [[76, 89], [82, 88], [88, 83]]]],
    reflet: "M54 32Q80 23 104 32", pect: ["M99 62C94 74 83 79 72 77C76 67 86 60 99 62Z", [97, 63], [[75, 75], [81, 76], [88, 73]]],
    oeil: [111, 45, 6], joue: [116, 58.500], jc: "#ff7a5a", bouche: bouche("M133 59.500q-5 3.500 -10 .5", "#7a3a14"),
    barbes: barbe("M128.500 60.500C131 65 130 70.500 126.500 74M123 60.500C123.500 65 121 68.500 117.500 70", "#a8662a", 2.200),
  });

  const truite = () => poisson({
    C: "M138 52.500C133 41 112 32 85 31C60 30.500 40 38 25 44.500Q17 49.75 25 55C40 61 60 70 85 70C112 70 133 64 138 56Q138.800 54 138 52.500Z",
    dos: "#4f8a80", flanc: "#c3ddd0", ventre: "#fffaf0", n1: "#6f9f92", n2: "#e4efd8", ombre: "#2a5a5a", iris: "#c98a2a", ec: 4.6,
    nag: [["M29 44.500C21 40 13 31 4 25C6 34 8 42 13 49.500C8 58 6 66 4 75C14 69 22 60 29 55Z", [27, 50], [[7, 30], [9, 38], [13, 46], [13, 54], [9, 62], [7, 70]]],
      ["M90 32C88 20 76 14 63 15C66 22 65 28 66 34Z", [80, 33], [[66, 18], [73, 18], [79, 21], [86, 26]]],
      ["M46 38C44 32 39 29 33 29C35 33 35 37 36 41Z", [42, 39], [[36, 31], [40, 33]], "#e8788a", "#ffc2c2"],
      ["M54 65C52 74 44 79 35 79C38 72 38 66 40 61Z", [48, 63], [[38, 77], [43, 76], [48, 72]], "#e8788a", "#ffd0c8"],
      ["M84 69C82 78 75 82 67 82C70 76 70 72 71 69Z", [78, 69], [[70, 80], [75, 79], [80, 75]], "#e8788a", "#ffd0c8"]],
    motif: `<path d="M14 47Q70 44 112 48Q122 51.500 127 55Q118 57 108 57Q60 57.500 14 54Z" fill="#ff7f9c" opacity=".78"/><path d="M24 49Q70 47.500 106 50.500" stroke="#ffd0dc" stroke-width="1.700" fill="none" opacity=".9"/>`,
    motif2: taches([[36, 43, 1.2], [44, 41, 1.4], [52, 43.500, 1.2], [58, 38, 1.5], [66, 41.500, 1.300], [73, 36, 1.500], [80, 40.500, 1.400], [87, 36, 1.300], [93, 41, 1.300], [99, 37.500, 1.200], [50, 36.500, 1.100], [41, 59, 1], [55, 61, 1.100], [70, 60.500, 1], [84, 62, 1]], "#274a48", 0.85),
    reflet: "M52 36.500Q80 32.500 106 37", pect: ["M103 60C98 69 89 73 80 72C83 64 92 58 103 60Z", [101, 61], [[82, 70], [88, 71], [95, 68]]], p1: "#e8788a", p2: "#ffd0c8",
    oeil: [116, 46.500, 5.6], joue: [119, 58], bouche: bouche("M138 56.500q-7 3.500 -14 .5", "#3a5a58"),
    devant: taches([[70, 20, 1], [75, 24, 1.1], [81, 25, 1], [71, 27, 1], [10, 35, 1], [14, 43, 1], [12, 60, 1]], "#274a48", 0.7),
  });

  const pics = (l) => l.map(([x, y, a, b]) => `M${x - 1.1} ${y}Q${(x + a) / 2 - 0.9} ${(y + b) / 2} ${a} ${b}Q${(x + a) / 2 + 0.9} ${(y + b) / 2} ${x + 1.1} ${y}Z`).join("");
  const perche = () => poisson({
    C: "M131 57C127 45 108 25 83 23.500C61 22.500 42 36 25 45Q17 50 25 55C40 62 56 73.500 81 74C106 74.500 128 69 131 61Q131.800 59 131 57Z",
    dos: "#4f6f2a", flanc: "#c6c650", ventre: "#fff8d6", n1: "#ea5526", n2: "#ffb27c", ombre: "#4a4a10", iris: "#e8952a", ec: 5,
    nag: [["M29 45C21 40 14 31 5 26C7 35 9 42 13 49.500C9 57 7 65 5 74C15 68 22 60 29 55Z", [27, 50], [[8, 31], [10, 39], [13, 46], [13, 53], [10, 61], [8, 69]]],
      ["M102 27L98 9L93 15L86 5L80 13L72 6L68 16L60 13L61 29Z", [83, 28], [[98, 10], [86, 6], [72, 7], [61, 14]], "#6f7f3a", "#c8cf8a"],
      ["M57 31C55 22 47 18 37 19C40 25 39 32 41 38Z", [50, 33], [[40, 21], [46, 22], [52, 26]], "#6f7f3a", "#d8d89a"],
      ["M58 70C56 80 48 85 39 85C42 78 41 71 43 65Z", [51, 69], [[42, 83], [47, 82], [53, 77]]],
      ["M90 73C88 83 80 87 71 87C75 81 75 77 76 73Z", [83, 74], [[74, 85], [80, 84], [86, 79]]]],
    motif: `<g fill="#3f5a24" opacity=".82">${[[38, 34, 9], [52, 28, 10], [67, 24, 11], [83, 22, 11], [97, 24, 8]].map(([x, y, w]) => `<path d="M${x - w / 2} ${y - 4}Q${x + 1} ${y + 14} ${x} ${y + 41}Q${x + 4} ${y + 16} ${x + w / 2} ${y - 4}Z"/>`).join("")}</g>`,
    reflet: "M56 33Q80 25 102 33", pect: ["M100 60C95 70 85 75 75 73C79 64 88 58 100 60Z", [98, 61], [[78, 71], [84, 72], [91, 69]]],
    oeil: [111, 46, 6], joue: [115, 59], bouche: bouche("M131 60q-6 3.500 -12 0", "#4a4a1a"),
    devant: `<path d="${pics([[95, 26, 98, 10], [85, 24, 86, 6], [74, 25, 72, 7], [65, 28, 60, 14]])}" fill="#4f5f24"/><circle cx="65" cy="21" r="2.300" fill="#2f3f1a"/>`,
  });

  const piranha = () => poisson({
    C: "M127 53C125 34 106 16 80 16C56 16 39 34 27 45Q19 50.5 27 56C38 68 56 84 82 84C107 84 126 75 129 64Q130 60 125.500 59.500Q127.600 56 127 53Z",
    levres: 0, dos: "#40566e", flanc: "#92acbc", ventre: "#ff6a48", n1: "#c23a34", n2: "#ff9a78", ombre: "#7a1a2a", iris: "#e23c34", ec: 5,
    nag: [["M31 45C23 38 17 26 7 20C8 31 9 41 14 50C9 60 8 70 7 82C17 76 24 64 31 56Z", [29, 50], [[10, 26], [11, 35], [14, 45], [14, 56], [11, 66], [10, 77]]],
      ["M88 18C84 5 72 1 58 3C62 9 61 15 62 21Z", [77, 19], [[61, 6], [68, 5], [75, 7], [83, 12]]],
      ["M48 32C46 26 41 24 35 25C38 29 38 33 39 37Z", [44, 33], [[38, 27], [42, 28]]],
      ["M72 82C66 93 54 97 38 92C42 84 42 76 43 69Z", [60, 78], [[42, 90], [49, 91], [56, 91], [64, 87]]],
      ["M95 82C94 91 88 95 80 95C83 90 83 87 84 83Z", [90, 83], [[83, 93], [87, 92], [91, 88]]]],
    motif: taches([[42, 40, 2], [52, 33, 2.3], [62, 27, 2], [73, 23, 2.2], [85, 24, 2], [50, 46, 2], [61, 40, 2.4], [73, 35, 2.4], [85, 36, 2], [58, 53, 1.8], [70, 48, 2.2], [82, 48, 2], [92, 30, 1.7]], "#eaf6ff", 0.8),
    reflet: "M56 27Q78 18 100 27", pect: ["M98 62C94 74 84 80 72 78C76 68 86 60 98 62Z", [96, 63], [[75, 76], [81, 77], [89, 73]]],
    oeil: [105, 41, 7], joue: [104, 55], jc: "#ff9a9a",
    bouche: bouche("M126 59.500Q118 65 110 60.500", "#5a1a28", 1.700) + `<path d="M125 60.300l-1.700 -4 -2.100 5.200zM120.700 61.900l-2 -4 -1.900 4.600zM116.300 62.500l-2.100 -3.700 -1.500 3.200z" fill="#fff" stroke="#c8a8a8" stroke-width=".35" stroke-linejoin="round"/>`,
  });

  const silure = () => poisson({
    C: "M141 57C141 45 126 34 106 33C83 32 52 41 20 48.500Q12 52.25 20 56C48 64 78 72 106 72.500C128 73 141 68 141 61Z",
    dos: "#2f2c4a", flanc: "#6f688c", ventre: "#f4e3da", n1: "#4a4468", n2: "#a89cc0", ombre: "#2a1a4a", iris: "#f0b43a", ec: 0, lueur: "#a884ff",
    nag: [["M25 48C17 43 8 40 0 42C-3 50 -3 56 0 64C9 65 18 61 25 56Z", [24, 52], [[2, 44], [-1, 50], [-1, 57], [3, 62]]],
      ["M94 34C93 23 86 17 76 16C79 23 79 29 80 35Z", [88, 35], [[79, 19], [84, 21], [89, 26]]],
      ["M82 70C76 80 64 81 54 78C44 76 34 71 28 57Z", [60, 66], [[34, 66], [41, 71], [49, 75], [57, 77], [66, 78], [74, 76]]],
      ["M104 72C103 80 97 84 89 84C92 79 92 76 93 72Z", [99, 73], [[92, 82], [96, 81], [100, 77]]]],
    motif: taches([[40, 47, 7, 2.6, -10], [58, 43, 6, 3, -8], [73, 48, 8, 3, 4], [88, 40, 7, 3], [50, 54, 5, 2, 6], [66, 56, 6, 2.2, 6], [100, 47, 5, 3, 20], [84, 57, 6, 2.200], [112, 38, 5, 2, 12]], "#24203e", 0.55) + taches([[47, 50, 1.6], [64, 50, 1.500], [80, 45, 1.700], [93, 52, 1.500], [56, 47.500, 1.200], [103, 40, 1.500]], "#c9b8ff", 0.7),
    reflet: "M70 39Q96 33.500 120 40", pect: ["M106 64C101 75 91 80 80 78C84 69 94 62 106 64Z", [104, 65], [[83, 76], [89, 77], [97, 73]]],
    oeil: [119, 47, 5], joue: [122, 57.500], jc: "#ff9fb4", bouche: bouche("M141 60.500Q130 67 115 62", "#241f3e"),
    derriere: barbe("M137 62C147 66 149 77 142 88", "#7a70a0", 2.900) + barbe("M136 52C146 46 150 31 143 20C140 15.500 135 15.500 133 19", "#7a70a0", 3.300) + barbe("M129 68C131 75 128.500 81 123 84M119 69C119.500 76 116.500 81 111 83", "#8a80a8", 2.500),
  });

  const plaque = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-6 3Q-4.500 -1.500 -2.500 -3.600Q-1.700 -4.300 -.800 -3.400Q2.500 -.500 6 3Q0 4.600 -6 3Z" fill="#c3d3ea"/><path d="M-1.700 -3.700Q-.200 0 .400 3.700Q3.500 3.600 6 3Q2.500 -.500 -.800 -3.400Q-1.200 -3.900 -1.700 -3.700Z" fill="#8fa6c8"/></g>`;
  const los = (x, y, s) => `<path d="M${x - 3.8 * s} ${y}Q${x - 1.2 * s} ${y - 0.8 * s} ${x} ${y - 2.7 * s}Q${x + 1.2 * s} ${y - 0.8 * s} ${x + 3.8 * s} ${y}Q${x + 1.2 * s} ${y + 0.8 * s} ${x} ${y + 2.7 * s}Q${x - 1.2 * s} ${y + 0.8 * s} ${x - 3.8 * s} ${y}Z" fill="#e4edf9" opacity=".9"/>`;
  const esturgeon = () => poisson({
    C: "M148 46.500C142 44 132 43 122 39C104 33 78 34 54 40L22 44Q14 47.5 22 51C44 58 70 66 98 66C113 66 122 63.800 128 61.600C131.500 61.200 135.800 60 136.300 57.700Q136.500 56.600 135.700 56C140 54 144.500 51.600 148.500 48.500Q149.500 47.200 148 46.500Z",
    levres: 0, dos: "#40567e", flanc: "#8ba4c8", ventre: "#fbf7ee", n1: "#54709c", n2: "#c0d2ec", ombre: "#2a3a6a", iris: "#e0a83a", ec: 0, lueur: "#7fb0ff", derriere: [[67, 34.600, 0.95, -5], [77.500, 32.900, 1.100, -3], [88.500, 32.300, 1.150, 1], [99, 32.800, 1.100, 6], [108.500, 34.400, 0.950, 14]].map((a) => plaque(...a)).join("") + barbe("M141 50.500C142.500 55 141.500 59.500 138.500 62.500M137 53C138 57.500 136.500 61.500 133.500 64", "#6f88b0", 2),
    nag: [["M28 43C18 36 8 24 -2 16C1 28 5 38 12 46C10 52 9 58 5 66C14 63 22 57 28 51.500Z", [25, 47], [[2, 22], [6, 30], [11, 39], [12, 49], [9, 60]]],
      ["M62 39C60 28 50 22 38 23C42 29 42 35 43 41.500Z", [54, 40], [[42, 26], [48, 27], [55, 31]]],
      ["M56 61C54 71 46 76 36 75C40 69 40 62 41 57Z", [49, 60], [[40, 73], [45, 72], [51, 67]]],
      ["M82 65C80 74 73 78 64 78C67 72 68 68 69 64Z", [76, 65], [[67, 76], [72, 75], [78, 70]]]],
    motif2: [[34, 48, 0.8], [43, 48.500, 0.95], [53, 49, 1.050], [63.500, 49.500, 1.150], [74.500, 49.500, 1.200], [85.500, 50, 1.200], [96, 50, 1.050]].map((a) => los(...a)).join("") + taches([[40, 43.500, 0.8], [58, 42, 0.9], [70, 41, 0.9], [82, 41.500, 0.9], [94, 42, 0.9], [48, 54, 0.8], [68, 57, 0.9], [88, 58, 0.9]], "#fff", 0.7),
    reflet: "M60 41Q84 36 108 39", pect: ["M108 60C103 71 93 76 82 74C86 65 96 58 108 60Z", [106, 61], [[85, 72], [91, 73], [99, 69]]],
    oeil: [116, 46.500, 5.2], joue: [120, 57], jc: "#ff9fa8", bouche: bouche("M140.300 53.700Q131.500 60.800 122.900 57", "#33456e", 1.800, 0) + `<circle cx="136" cy="45.800" r=".9" fill="#33456e" opacity=".7"/>`,
  });

  const koidor = () => poisson({
    C: "M130 55C126 43 108 27 82 26C60 25.500 44 36 32 45Q24 50 32 55C44 63 60 73 82 74C106 75 127 68 130 59Q130.800 57 130 55Z",
    dos: "#ee8f12", flanc: "#ffcf3f", ventre: "#fffce6", n1: "#ff9d1e", n2: "#fff6cc", ombre: "#9a5208", iris: "#a4560e", ec: 8, ouie: 6, lueur: "#ffd85a",
    nag: [["M36 45C30 34 20 18 0 12C4 21 6 27 5 33C1 35 -2 38 -4 43C3 44 9 47 13 50C8 55 2 58 -4 60C0 65 3 67 6 69C6 76 3 82 -1 89C18 85 30 68 36 55Z", [33, 50], [[5, 17], [9, 26], [8, 36], [0, 42], [0, 59], [9, 68], [7, 79], [4, 85]]],
      ["M100 30C96 13 82 5 60 6C54 7 48 10 43 14C50 18 52 25 51 34Z", [78, 31], [[48, 14], [56, 10], [65, 8], [74, 9], [83, 13], [92, 20]]],
      ["M64 71C60 84 50 92 35 93C41 84 43 76 46 67Z", [55, 71], [[39, 91], [46, 88], [53, 83], [59, 77]]],
      ["M94 73C92 85 83 92 70 92C75 85 77 79 79 73Z", [87, 74], [[74, 90], [80, 88], [86, 83]]]],
    motif: `<g fill="#fffdf2" opacity=".92"><path d="M60 24C64 34 74 40 88 36C96 33 98 28 96 22Z"/><path d="M42 42C50 40.500 56 46 54 53.500C52 60 45 61.500 40.500 57.500C37 53 37.500 44.500 42 42Z"/><path d="M66 62C72 56 82 58 84 66L82 78H62Z"/></g>`,
    reflet: "M58 35Q80 27.500 102 35", pect: ["M99 60C95 74 84 82 68 81C74 70 84 58 99 60Z", [97, 61], [[72, 79], [79, 79], [87, 75]]],
    oeil: [110, 46.500, 6], joue: [114, 59.500], jc: "#ff7f5a", bouche: bouche("M130 58.500q-5.500 3.500 -11 .5", "#9a4a10"),
    barbes: barbe("M125.500 60C128 64 127.500 69 124.500 72.500M119.500 59.500C120.500 63.500 118.500 67 115 69", "#ee9a28", 2.100), devant: eclats([[20, 10, 4], [118, 20, 5], [142, 40, 3.500], [108, 88, 4], [24, 92, 3]], "#fff3b0"),
  });

  /* ---------- lot 1 : les 12 communs ---------- */
  const gardon = () => poisson({
    C: "M133 54C129 43 110 29 84 28C60 27.500 42 38 26 45.500Q18 50 26 54.500C42 62 60 73 84 73C108 73 128 66 133 57.500Q133.800 55.500 133 54Z",
    dos: "#3f7688", flanc: "#bfdbe4", ventre: "#fffdf4", n1: "#d8502a", n2: "#ffb08a", ombre: "#2a4a5a", iris: "#e8452c", ec: 7,
    nag: [["M29 45.500C21 40 14 30 4 23C6 33 9 42 14 50C9 58 6 67 4 77C14 70 21 60 29 54.500Z", [27, 50], [[7, 29], [10, 38], [14, 46], [14, 54], [10, 62], [7, 71]], "#8f5f54", "#eebba0"],
      ["M93 30C91 17 79 9 65 9C68 17 67 24 68 31Z", [83, 31], [[68, 12], [75, 12], [82, 15], [88, 21]], "#8f5f54", "#eebba0"],
      ["M58 67C56 77 47 83 37 83C41 76 41 69 43 62Z", [51, 66], [[40, 81], [46, 80], [52, 75]]],
      ["M90 72C88 82 80 87 70 87C74 81 74 77 75 73Z", [83, 73], [[73, 85], [79, 84], [85, 79]]]],
    motif2: `<path d="M30 51Q66 58 101 53" stroke="#5f93a6" stroke-width="1.100" stroke-dasharray="2.500 3" fill="none" opacity=".7"/>`,
    reflet: "M56 36.500Q80 29.500 102 36", pect: ["M99 60C94 70 84 75 74 73C78 64 87 58 99 60Z", [97, 61], [[77, 71], [83, 72], [90, 69]]], p1: "#e0703a", p2: "#ffc8a0",
    oeil: [111, 46.500, 6], joue: [115, 58.500], bouche: bouche("M133 57q-6 3.500 -11.500 .5", "#3a5a68"),
  });

  const ablette = () => poisson({
    C: "M142 45.500C134 40.500 116 38 92 38C64 38 42 43.500 26 47.500Q19 50 26 52.500C44 57 66 66 92 66C116 66 135 58 142 49.500Q143.500 47 142 45.500Z",
    dos: "#2f8f8c", flanc: "#dceef6", ventre: "#ffffff", n1: "#86b2c2", n2: "#e4f2f6", ombre: "#3a5a7a", iris: "#d8c25a", ec: 5, oh: 0.86,
    nag: [["M29 47.500C21 42 14 34 5 28C7 36 9 43 14 50C9 57 7 64 5 72C14 66 21 58 29 52.500Z", [27, 50], [[8, 33], [11, 40], [14, 47], [14, 53], [11, 60], [8, 67]]],
      ["M75 40C74 29 65 22 54 21C57 28 56 34 56 41.500Z", [67, 40], [[57, 24], [62, 25], [68, 29]]],
      ["M83 64C80 74 74 79 66 79C64 70 55 63 40 56Z", [66, 59], [[48, 60], [54, 63], [60, 68], [65, 75], [72, 76]]],
      ["M98 65C96 73 90 77 82 77C85 72 85 69 86 66Z", [92, 66], [[84, 75], [89, 74], [94, 70]]]],
    motif: `<path d="M20 47.500Q70 43.500 108 45Q113 52 108 57Q66 57 20 52.500Z" fill="#fff" opacity=".6"/><path d="M24 46.500Q66 41.500 108 43.500" stroke="#5fc4c0" stroke-width="1.600" fill="none" opacity=".75"/>`,
    motif2: eclats([[46, 51, 2.600], [68, 47.500, 3], [84, 55, 3.200], [98, 47, 2.600]]),
    reflet: "M60 42.500Q86 40.500 112 42", pect: ["M106 57C102 65 93 69 84 67C87 60 95 55 106 57Z", [104, 58], [[87, 65.500], [92, 66], [98, 63]]],
    oeil: [122, 48, 5.800], joue: [121.500, 57.500], bouche: bouche("M141.500 48q-4.500 5 -10 5", "#2f6a70"),
  });

  const goujon = () => poisson({
    C: "M140 55.500C138 47 126 37.500 108 36C84 34 52 42 26 47Q19 50 26 53C50 57.500 78 65.500 106 65.500C124 65.500 138 64 140 59.500Q140.800 57.500 140 55.500Z",
    dos: "#735a32", flanc: "#ccb27c", ventre: "#fff6e0", n1: "#a98248", n2: "#f2dfb4", ombre: "#4a3416", iris: "#d89a3a", ec: 6, oh: 0.86,
    nag: [["M29 47C21 42 14 34 5 28C7 36 9 43 14 50C9 57 7 64 5 72C14 66 21 58 29 53Z", [27, 50], [[8, 33], [11, 40], [14, 47], [14, 53], [11, 60], [8, 67]]],
      ["M88 38C87 26 77 18 64 18C67 25 66 32 67 40Z", [79, 39], [[67, 21], [73, 21], [79, 25], [84, 31]]],
      ["M57 58C55 68 48 73 39 73C42 67 42 61 44 56Z", [51, 58], [[42, 71], [47, 70], [52, 65]]],
      ["M89 64C87 73 80 78 71 78C74 72 74 68 75 63Z", [82, 65], [[74, 76], [79, 75], [84, 71]]]],
    motif: taches([[35, 49.500, 3.200, 2.200], [47, 49.500, 3.800, 2.600], [60, 50, 4.100, 2.900], [74, 50.500, 4.200, 3], [88, 51, 4, 2.900], [100, 51, 3.200, 2.500]], "#3f4a5a", 0.72) + taches([[48, 43, 1.300], [57, 41.500, 1.100], [66, 40, 1.400], [76, 41, 1.200], [86, 39, 1.400], [95, 41.500, 1.200], [54, 45.500, 1], [82, 43.500, 1.100]], "#4a3818", 0.75),
    reflet: "M62 41.500Q86 37.500 108 40", pect: ["M104 60C100 70 90 75 79 73C83 64 92 58 104 60Z", [102, 61], [[82, 71], [88, 72], [95, 69]]],
    oeil: [117, 46.500, 5.800], joue: [118, 57.500], bouche: bouche("M140 59.300Q133.500 63.600 126 60.500", "#5a4018"),
    barbes: barbe("M126.500 60.500C128.500 65 127 70 122.500 73", "#8a6a36", 2.200), devant: taches([[11, 35, 1], [16, 41, 1.100], [16, 58, 1.100], [11, 64, 1], [20, 45, 1], [20, 55, 1], [71, 24, 1.100], [77, 27, 1.100], [73, 31, 1.100], [80, 33, 1.100]], "#5a4420", 0.75),
  });

  const rotengle = () => poisson({
    C: "M132 47.500C124 36 106 24 82 23.500C58 23.500 41 36 26 45Q18 50 26 55C40 63 57 77 84 77.500C110 77.500 129 65 133 52Q133.500 49.500 132 47.500Z",
    dos: "#66782a", flanc: "#f0c54e", ventre: "#fff6d0", n1: "#d3201c", n2: "#ff8f62", ombre: "#6a3a10", iris: "#f58a22", ec: 8,
    nag: [["M29 45C21 38 14 28 4 21C6 32 9 41 14 50C9 59 6 68 4 79C14 72 21 62 29 55Z", [27, 50], [[7, 27], [10, 37], [14, 46], [14, 54], [10, 63], [7, 73]]],
      ["M77 25C74 11 62 4 48 5C52 13 51 22 52 32Z", [66, 28], [[51, 8], [58, 8], [65, 11], [71, 17]]],
      ["M65 72C62 84 52 90 40 89C44 81 43 72 44 64Z", [56, 70], [[43, 87], [50, 86], [57, 80]]],
      ["M95 77C93 87 84 92 74 91C78 85 78 81 79 77Z", [88, 77], [[77, 89], [83, 88], [89, 83]]]],
    reflet: "M54 34Q78 25.500 101 34", pect: ["M99 61C94 72 83 77 72 75C76 65 86 59 99 61Z", [97, 62], [[75, 73], [81, 74], [89, 70]]],
    oeil: [111, 44.500, 6], joue: [113.500, 57.500], jc: "#ff7a5a", bouche: bouche("M132.500 50.500q-5 6 -11.500 5.500", "#6a5a1a"),
  });

  const breme = () => poisson({
    C: "M133 55C127 46 113 23 84 20C62 18.500 43 37 27 46Q20 50 27 54.500C40 65 57 85 84 85.500C110 85.500 130 73 134 59Q134.600 56.800 133 55Z",
    dos: "#58646e", flanc: "#cbd0c4", ventre: "#fffaec", n1: "#4c586e", n2: "#aebace", ombre: "#3a4256", iris: "#e8c45a", ec: 7,
    nag: [["M30 46C22 40 14 32 5 27C6 36 9 43 14 50C8 59 4 70 0 84C13 77 23 65 30 54.500Z", [28, 50], [[8, 32], [11, 39], [14, 47], [12, 57], [7, 68], [4, 78]]],
      ["M80 21C76 10 67 3 55 2C58 11 57 20 57 28Z", [70, 24], [[58, 5], [64, 7], [70, 11], [75, 16]]],
      ["M88 84C84 93 77 98 68 97C66 86 55 75 36 60Z", [66, 74], [[44, 67], [52, 74], [59, 82], [65, 90], [69, 95], [76, 94]]],
      ["M103 82C102 91 96 96 87 96C91 91 91 87 92 84Z", [98, 83], [[90, 94], [95, 92], [99, 88]]]],
    motif2: `<path d="M31 51Q62 62 99 57" stroke="#6f7a80" stroke-width="1.100" stroke-dasharray="2.500 3" fill="none" opacity=".7"/>`,
    reflet: "M58 32Q80 22 102 34", pect: ["M99 66C95 77 85 83 74 81C78 71 87 64 99 66Z", [97, 67], [[77, 79], [83, 80], [90, 76]]],
    oeil: [112, 49, 5.600], joue: [117, 60.500], bouche: bouche("M133.500 60.500q-5 3 -10 .5", "#46505c"),
  });

  const vandoise = () => poisson({
    C: "M138 52C133 43 114 34 88 33C62 32.500 42 41 26 46.500Q19 50 26 53.500C42 58 62 67 88 67C114 67 133 62.500 138 56Q139 54 138 52Z",
    dos: "#3568a6", flanc: "#b6d5f2", ventre: "#ffffff", n1: "#d0a548", n2: "#fbeec4", ombre: "#2a3f7a", iris: "#f2cf45", ec: 6, oh: 0.95,
    nag: [["M29 46.500C21 41 13 31 3 23C5 33 9 42 15 50C9 58 5 67 3 77C13 69 21 59 29 53.500Z", [27, 50], [[6, 29], [10, 38], [15, 46.500], [15, 53.500], [10, 62], [6, 71]], "#6f92bc", "#dce9f8"],
      ["M92 34C89 22 78 14 66 13C71 20 70 27 68 35Z", [82, 34], [[69, 16], [75, 17], [81, 21], [87, 27]], "#6f92bc", "#dce9f8"],
      ["M62 62C58 69 49 76 37 77C43 70 44 64 44 57Z", [53, 60], [[41, 74], [47, 71], [54, 66]]],
      ["M92 66C90 75 83 80 73 80C77 74 77 70 78 66Z", [85, 67], [[76, 78], [82, 77], [87, 72]]]],
    motif: `<path d="M22 48Q70 44.500 103 48.500Q66 51 22 51.500Z" fill="#fff" opacity=".55"/>`,
    motif2: taches([[50, 41, 1.200], [59, 38.500, 1.300], [68, 40.500, 1.200], [77, 37.500, 1.300], [86, 40.500, 1.300], [95, 38, 1.200]], "#24508c", 0.55),
    reflet: "M56 38.500Q82 34 108 39", pect: ["M104 59C100 68 90 73 80 71C84 63 93 57 104 59Z", [102, 60], [[83, 69], [89, 70], [96, 67]]],
    oeil: [116, 47, 5.800], joue: [119, 58], bouche: bouche("M137.500 57q-6 3 -11.500 0", "#2c4f80"),
  });

  const chevesne = () => poisson({
    C: "M141 51.500C137 41 120 32 94 31C66 30.500 44 39 26 45Q18 50 26 55C44 61 66 71 94 71.500C120 71.500 138 67 141.500 58Q142.300 54.500 141 51.500Z",
    dos: "#2f3a48", flanc: "#98a8ac", ventre: "#fdf0d2", n1: "#c24a24", n2: "#ffab7e", ombre: "#2a2a3a", iris: "#dcae42", ec: 0,
    nag: [["M29 45C20 38 13 30 4 25C6 34 9 42 13 50C9 58 6 66 4 75C13 70 20 62 29 55Z", [27, 50], [[8, 30], [10, 38], [13, 46], [13, 54], [10, 62], [8, 70]], "#384456", "#8d9bb0"],
      ["M92 32C91 20 80 12 66 13C69 20 67 26 68 34Z", [82, 33], [[69, 16], [75, 16], [82, 18], [88, 24]], "#384456", "#8d9bb0"],
      ["M62 66C63 76 56 84 47 84C40 83 39 74 43 61Z", [52, 65], [[43, 78], [48, 82], [54, 80], [59, 74]]],
      ["M93 71C92 81 84 86 74 85C78 80 77 75 78 71Z", [86, 72], [[77, 83], [83, 82], [89, 77]]]],
    /* le filet : grandes écailles bordées de noir */
    motif: `<g fill="none" stroke="#26303c" stroke-width="1.300" opacity=".62">${[...Array(8)].map((_, j) => `<path d="${[...Array(11)].map((_, i) => `M${23 + i * 9 + (j % 2) * 4.500} ${32 + j * 5}a4.500 4.500 0 0 0 0 9`).filter((_, i) => 23 + i * 9 + (j % 2) * 4.5 < 108.500).join("")}"/>`).join("")}</g>`,
    reflet: "M58 38Q86 31.500 112 37.500", pect: ["M105 61C100 72 89 77 78 75C82 65 92 59 105 61Z", [103, 62], [[81, 73], [87, 74], [95, 70]]], p1: "#c86a34", p2: "#ffcf9a",
    oeil: [118, 46, 5.600], joue: [119.500, 59.500], bouche: bouche("M141.500 56.500Q133 63 122.500 58.500", "#27303c"),
  });

  const carassin = () => poisson({
    C: "M129 53C125 41 109 22 82 21C59 20.500 44 34 33 44Q26 50 33 56C44 67 59 80.500 83 81C109 81 126 70 130 58.500Q130.400 55 129 53Z",
    dos: "#6d6a1c", flanc: "#e0bd52", ventre: "#fff2ba", n1: "#9a6420", n2: "#f2d48c", ombre: "#5a4208", iris: "#c8761e", ec: 9,
    nag: [["M36 44C29 37 21 30 10 27C13 35 15 43 17 50C15 57 13 65 10 73C21 70 29 63 36 56Z", [34, 50], [[13, 32], [16, 39], [17, 47], [17, 53], [16, 61], [13, 68]]],
      ["M101 26C100 12 88 4 73 4C58 4 45 12 41 26C44 30 44 33 44 37Z", [73, 28], [[45, 23], [51, 15], [60, 9], [70, 7], [80, 8], [89, 12], [96, 18]]],
      ["M66 77C64 87 57 92 48 91C44 84 45 77 47 69Z", [57, 75], [[48, 85], [53, 88], [59, 86]]],
      ["M95 80C93 90 85 95 76 94C79 88 79 84 80 80Z", [88, 81], [[79, 92], [84, 91], [90, 86]]]],
    motif2: `<ellipse cx="41" cy="50" rx="4.200" ry="5" fill="#4a3c0c" opacity=".6"/>`,
    reflet: "M57 32Q80 23 101 32.500", pect: ["M98 63C94 74 84 80 73 78C77 68 86 61 98 63Z", [96, 64], [[76, 76], [82, 77], [89, 73]]],
    oeil: [109, 45.500, 5.800], joue: [113, 58.500], jc: "#ff8a5a", bouche: bouche("M129.500 57.500q-5 3.500 -10 .5", "#6a4a10"),
  });

  const loche = () => poisson({
    C: "M142 55.500C140 47.500 130 41.500 114 40.500C86 39.500 52 42.500 24 44.500Q18 50 24 55.500C52 59 86 64.500 114 65C131 65 141 63 142.500 59Q142.800 57 142 55.500Z",
    dos: "#6b5029", flanc: "#cba86a", ventre: "#fff0cc", n1: "#a07a40", n2: "#f0d9a4", ombre: "#4a3010", iris: "#e0a040", ec: 0, oh: 0.8,
    nag: [["M27 44.500C19 40 11 37 3 37Q7.500 50 3 63C11 63 19 60 27 55.500Z", [25, 50], [[6, 41], [7, 47], [7, 53], [6, 59]]],
      ["M80 42C80 30 71 23 59 24C62 30 61 36 61 43Z", [71, 42], [[62, 27], [68, 27], [74, 31]]],
      ["M54 57C54 66 48 71 39 71C42 66 41 61 42 56Z", [49, 58], [[42, 69], [47, 67], [51, 63]]],
      ["M84 62C83 71 77 76 68 76C71 70 71 66 72 62Z", [78, 63], [[71, 74], [76, 72], [80, 68]]]],
    motif: taches([[31, 46, 4, 3.200], [42, 53, 4.500, 2.800, 12], [47, 44, 5, 3], [60, 50, 5, 3.500, -10], [68, 43, 4.500, 2.800], [76, 54, 5.500, 3, 8], [83, 45, 5.500, 3.500, -8], [95, 52, 5, 3.200, 10], [101, 43, 4.500, 2.600], [112, 42, 4, 2.200], [130, 47, 3, 1.700, 30]], "#4c3514", 0.62) + taches([[36, 50, 1.300], [53, 55, 1.300], [54, 46, 1.200], [69, 49, 1.300], [89, 49, 1.200], [88, 57, 1.300], [104, 50, 1.300]], "#3a280e", 0.6),
    reflet: "M56 45.500Q84 42.500 110 44.500", pect: ["M104 60C101 70 92 75 81 73C85 65 93 59 104 60Z", [102, 61], [[84, 71], [90, 72], [96, 68]]],
    oeil: [120, 48.500, 4.700], joue: [122, 58.500], bouche: bouche("M142.400 58.900Q136 63.200 128.500 61", "#4a3010"),
    derriere: barbe("M139 57C146 58.500 148.500 63.500 147 69M136 60C141.500 64.500 141.500 70 138 74.500", "#8f6c36", 2.200), barbes: barbe("M129 61C131.500 66 129.500 71 124.500 74", "#9a7640", 2.200), devant: taches([[9, 42, 1.200], [10, 50, 1.300], [9, 58, 1.200], [16, 45, 1.200], [16, 55, 1.200], [67, 30, 1.100], [70, 35, 1.200], [65, 37, 1.100]], "#5a401a", 0.7),
  });

  const epine = (x, y, a, b, w = 3) => `<path d="M${x - w} ${y}Q${(x - w + a) / 2 + 1} ${(y + b) / 2} ${a} ${b}Q${(x + w + a) / 2 + 1.5} ${(y + b) / 2} ${x + w} ${y}Z" fill="#e4f4f2" stroke="#3a707c" stroke-width=".9" stroke-linejoin="round"/>`;
  const epinoche = () => poisson({
    C: "M134 51C126 41 108 31.500 86 31.500C64 31.500 47 44 31 47.500Q25 50 31 52.500C47 56 64 68.500 88 69C111 69 129 62.500 134.500 55.500Q135.600 53 134 51Z",
    dos: "#2f7484", flanc: "#a4d2d2", ventre: "#ffe6d8", n1: "#4f9aa4", n2: "#d2f0ea", ombre: "#2a3a5a", iris: "#25a4ea", ec: 0,
    derriere: epine(100, 36, 90, 13, 3.4) + epine(82, 34, 71, 9, 3.6) + epine(65, 39, 57, 23, 2.6) + epine(82, 66, 70, 87, 3.2),
    nag: [["M32 47.500C25 41 18 37 9 36Q14 50 9 64C18 63 25 59 32 52.500Z", [30, 50], [[12, 40], [13, 47], [13, 53], [12, 60]]],
      ["M62 38C57 29 49 26 40 28C41 35 40 41 41 45.500Z", [51, 42], [[42, 31], [47, 30], [53, 31], [57, 34]]],
      ["M62 62C57 72 49 75 40 73C41 66 40 60 41 54.500Z", [51, 58], [[42, 70], [47, 71], [53, 70], [57, 66]]]],
    motif: `<path d="M140 52Q128 57.500 117 56Q104 55 96 59Q78 65 56 61L60 80H140Z" fill="#ff5a40" opacity=".88"/><g fill="#e6f6f4" stroke="#3f8490" stroke-width=".9" opacity=".8">${[[94, 41, 18], [86, 40, 19], [78, 41, 17], [70, 42.500, 14], [62.500, 44, 11.500], [55.500, 45.500, 9], [49, 46.500, 7]].map(([x, y, h]) => `<path d="M${x} ${y}Q${x + 6} ${y + h / 2} ${x} ${y + h}Q${x - 5.500} ${y + h / 2} ${x} ${y}Z"/>`).join("")}</g>`,
    reflet: "M64 37Q86 31.500 106 38", pect: ["M99 53C92 50 84 52 78 58C84 64 92 66 100 61Z", [98, 57], [[81, 56], [80, 59], [85, 62], [91, 63.500]]], p1: "#5aa6ae", p2: "#dcf6f0",
    oeil: [113, 46.500, 6.800], joue: [117, 59.500], jc: "#ffb09a", bouche: bouche("M134.500 55q-5.500 3.800 -11 1.200", "#2c5a68"),
  });

  const hotu = () => poisson({
    C: "M142 50C139.500 42.500 122 35.500 94 34C66 33 43 41 26 46.500Q19 50 26 53.500C44 59 66 68 94 68C113 68 122 66.200 127.500 64.500C131 64.200 135.300 63.200 135.900 61Q136 60 135.200 59.400C141.500 57.800 143.300 55 142 50Z",
    levres: 0, dos: "#3c5064", flanc: "#b2c4cc", ventre: "#fffaf0", n1: "#cf5632", n2: "#ffb898", ombre: "#2a344a", iris: "#e6b850", ec: 5.6, oh: 0.95,
    nag: [["M29 46.500C21 41 13 31 3 23C5 33 9 42 15 50C9 58 5 67 3 77C13 69 21 59 29 53.500Z", [27, 50], [[6, 29], [10, 38], [15, 46.500], [15, 53.500], [10, 62], [6, 71]]],
      ["M95 35C93 22 82 14 69 14C73 21 72 28 71 36Z", [85, 35], [[72, 17], [78, 18], [84, 21], [90, 28]], "#5a6474", "#c4b4b4"],
      ["M64 63C61 73 51 79 39 78C44 71 44 64 45 58Z", [55, 62], [[42, 76], [49, 74], [56, 69]]],
      ["M94 67C92 77 84 82 74 81C78 75 78 71 79 67Z", [87, 68], [[77, 79], [83, 78], [89, 74]]]],
    motif: `<path d="M20 44Q84 35 143 47V28H20Z" fill="#2c3e52" opacity=".4"/>`,
    reflet: "M60 40Q86 35 112 40", pect: ["M106 60C102 70 92 75 81 73C85 64 94 58 106 60Z", [104, 61], [[84, 71], [90, 72], [97, 69]]],
    oeil: [117, 47, 5.700], joue: [119.500, 58], bouche: bouche("M139.500 57.900Q130.500 63.400 121.900 60.500", "#38485a", 1.800, 0) + `<circle cx="134.500" cy="48" r=".9" fill="#38485a" opacity=".7"/>`,
  });

  const gremille = () => poisson({
    C: "M131 57C128 44 111 29 87 28C63 27.500 42 39 26 46Q19 50 26 54C42 60 58 71.500 84 72C108 72 128 69 131.500 61.500Q132 59 131 57Z",
    dos: "#67642a", flanc: "#cbbd78", ventre: "#fff6da", n1: "#8a7c3c", n2: "#eee0a8", ombre: "#3a3a10", iris: "#8b63cc", ec: 4.6,
    nag: [["M29 46C22 41 15 33 7 28C9 36 10 43 14 50C10 57 9 64 7 72C15 67 22 59 29 54Z", [27, 50], [[10, 33], [12, 40], [14, 47], [14, 53], [12, 60], [10, 67]]],
      ["M105 33L99 12L93 18L87 8L80 16L73 9L68 19L62 15L59 23C53 19 47 20 42 23C44 30 43 35 43 41Z", [76, 34], [[99, 14], [87, 10], [73, 11], [62, 17], [50, 22], [44, 26]]],
      ["M59 67C57 77 49 82 40 81C43 75 42 69 44 62Z", [52, 66], [[43, 79], [48, 78], [54, 73]]],
      ["M91 71C89 81 81 86 72 85C76 79 76 75 77 71Z", [84, 72], [[75, 83], [81, 82], [87, 77]]]],
    motif2: taches([[37, 47, 1.500], [45, 43, 1.800], [53, 46, 1.600], [56, 38, 1.900], [65, 42, 1.900], [70, 34, 1.900], [77, 39, 2], [84, 33, 1.800], [89, 40, 1.900], [96, 35, 1.600], [48, 51, 1.400], [61, 50, 1.700], [73, 48, 1.800], [86, 49, 1.700], [68, 57, 1.500], [80, 57, 1.500], [55, 57, 1.300], [120, 42, 1.300], [116, 36.500, 1.300]], "#45411a", 0.72),
    reflet: "M58 37Q80 30 101 36.500", pect: ["M97 61C92 71 82 75 72 73C76 64 85 59 97 61Z", [95, 62], [[75, 71], [81, 72], [88, 69]]],
    oeil: [109, 47, 7.200], joue: [114, 60.500], bouche: bouche("M131.500 61q-6 3.500 -12 .3", "#4c4818"),
    devant: `<path d="${pics([[98, 30, 99, 13], [87, 28, 87, 9], [76, 29, 73, 10], [66, 31, 62, 16]])}" fill="#5a5222"/>` + taches([[93, 22, 1.200], [82, 20, 1.300], [70, 22, 1.300], [92, 27, 1.200], [80, 26, 1.200], [58, 27, 1.200], [51, 25, 1.200], [53, 32, 1.200], [47, 30, 1.200], [14, 38, 1.100], [18, 45, 1.100], [18, 55, 1.100], [14, 62, 1.100]], "#45411a", 0.8),
  });

  /* ---------- lot 2 ---------- */
  const spirlin = () => poisson({
    C: "M138 51C133 41 114 32.500 90 32C64 31.500 42 41 26 46.500Q19 50 26 53.500C42 59 62 69.500 88 70C113 70 133 63 138.500 55Q139.200 53 138 51Z",
    dos: "#3f6f78", flanc: "#c6dfe8", ventre: "#fffefa", n1: "#e08a3c", n2: "#fbe3bc", ombre: "#2a3f5a", iris: "#e6c04a", ec: 5,
    nag: [["M29 46.500C21 41 13 32 4 25C6 34 9 42 14.500 50C9 58 6 66 4 75C13 68 21 59 29 53.500Z", [27, 50], [[7, 30], [10, 38], [14, 46], [14, 54], [10, 62], [7, 70]], "#7fa0ac", "#dcebee"],
      ["M84 33C82 21 72 13 60 12C64 19 63 27 63 35Z", [74, 33], [[63, 15], [69, 16], [75, 20], [80, 26]], "#7fa0ac", "#dcebee"],
      ["M82 69C79 79 73 84 65 84C63 75 54 67 41 58Z", [65, 63], [[48, 64], [54, 68], [59, 74], [64, 80], [71, 81]]],
      ["M97 69C96 77 90 81 82 81C85 76 85 73 86 69Z", [91, 70], [[84, 79], [89, 78], [94, 74]]]],
    motif: `<path d="M27 50Q64 44.500 101 48.500L102 54.500Q64 56.500 27 50Z" fill="#33505e" opacity=".4"/><path d="M26 53.500Q66 58 104 56.500" stroke="#f0a04c" stroke-width="1.600" fill="none" opacity=".75"/>`,
    /* la « couture » : une double rangée de points le long du flanc */
    motif2: taches([...Array(17)].flatMap((_, i) => { const x = 33 + i * 4.3, y = 49.5 + Math.sin((i / 16) * Math.PI) * 3.6; return [[x, y - 1.1, 0.75], [x, y + 1.1, 0.75]]; }), "#1f3440", 0.85),
    reflet: "M58 38Q84 33 110 39", pect: ["M104 59C100 68 90 73 80 71C84 63 93 57 104 59Z", [102, 60], [[83, 69], [89, 70], [96, 67]]],
    oeil: [115, 47, 6.200], joue: [118.500, 58.500], bouche: bouche("M138.300 53.600q-5.500 4 -11.500 2", "#33505a"),
  });

  const tanche = () => poisson({
    C: "M136 54C132 42 113 28 86 27C62 26.500 45 35 27 41.500Q20 50 27 58.500C45 65 62 75 86 75.500C112 75.500 132 68 136.500 58Q137 56 136 54Z",
    dos: "#33521f", flanc: "#7d9a3c", ventre: "#f0dc92", n1: "#3f5426", n2: "#8fa860", ombre: "#1f3010", iris: "#e8402a", ec: 3.6,
    nag: [["M30 41C22 35 13 31 5 30Q9 50 5 70C13 69 22 65 30 59Z", [28, 50], [[8, 34], [10, 42], [10.500, 50], [10, 58], [8, 66]]],
      ["M92 29C93 15 82 7 69 8C61 9 59 14 62 21C63 25 63 28 63 32Z", [78, 30], [[64, 13], [70, 10], [78, 11], [85, 16]]],
      ["M62 71C63 81 57 88 48 89C41 88 40 79 44 66Z", [53, 69], [[44, 84], [49, 87], [55, 84], [60, 78]]],
      ["M96 74C97 85 90 91 81 91C74 90 74 83 78 74Z", [87, 75], [[78, 87], [83, 89], [89, 87], [94, 81]]]],
    motif2: `<path d="M31 50Q66 47 103 50" stroke="#2f4418" stroke-width="1.100" stroke-dasharray="2 2.600" fill="none" opacity=".55"/><path d="M40 40Q74 30 100 40Q80 46 40 46Z" fill="#d8e27a" opacity=".16"/>`,
    reflet: "M58 35Q82 28.500 104 35.500", pect: ["M101 60C99 73 89 80 78 78C73 75 80 63 101 60Z", [99, 61], [[78, 75], [84, 77], [91, 72]]],
    oeil: [115, 46.500, 5.200], joue: [118.500, 58.500], jc: "#ffa05a", barbes: barbe("M124 60C125.500 63.500 124.500 66.500 122 68.500", "#6d8230", 1.900), bouche: bouche("M136.300 57q-6 4 -12.500 1.800", "#2c3f14", 1.700),
  });

  const fario = () => poisson({
    C: "M140 52.500C136 42 116 32 88 31C62 30.500 42 38 26 44.500Q18 50 26 55.500C42 62 62 71 88 71C116 71 136 65 140.500 56.500Q141 54.500 140 52.500Z",
    dos: "#6b4a1f", flanc: "#d3a652", ventre: "#fff2c2", n1: "#a8682a", n2: "#f2cf8a", ombre: "#4a2c10", iris: "#d8892a", ec: 4.4,
    nag: [["M29 44.500C21 39 13 33 5 28C7.500 36 9.500 43 11.500 50C9.500 57 7.500 64 5 72C13 67 21 61 29 55.500Z", [27, 50], [[8, 33], [10, 40], [11.500, 47], [11.500, 53], [10, 60], [8, 67]]],
      ["M92 32C91 19 79 11 66 12C69 19 68 27 69 34Z", [82, 33], [[69, 15], [75, 15], [82, 18], [88, 24]]],
      ["M48 38C47 31 41 27 34 28C37 32 37 37 38 41Z", [43, 39], [[36, 30], [41, 32]], "#c23a2a", "#ffa078"],
      ["M58 66C56 76 47 82 37 81C40 74 40 67 42 60Z", [50, 64], [[40, 79], [45, 78], [51, 73]]],
      ["M90 70C88 80 80 85 71 84C75 78 75 74 76 71Z", [83, 71], [[74, 82], [79, 81], [85, 76]]]],
    motif2: `<g fill="#fff2d0" opacity=".9">${[[38, 48], [50, 54], [58, 45], [70, 53], [80, 46], [93, 54], [64, 61], [84, 61]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g>` + taches([[38, 48, 1.900], [50, 54, 1.900], [58, 45, 1.900], [70, 53, 1.900], [80, 46, 1.900], [93, 54, 1.900], [64, 61, 1.700], [84, 61, 1.700]], "#dc2f22") + taches([[45, 43, 1.300], [53, 39, 1.400], [62, 37, 1.500], [71, 40, 1.500], [78, 36, 1.500], [88, 38, 1.500], [97, 37, 1.400], [97, 45, 1.400], [46, 49.500, 1.100], [68, 46, 1.200], [89, 47.500, 1.200], [120, 38.500, 1.200], [126, 43, 1.100], [109, 36, 1.300]], "#33200c", 0.85),
    reflet: "M56 36.500Q82 32.500 110 37.500", pect: ["M105 60C100 71 90 75 80 73C84 64 93 58 105 60Z", [103, 61], [[83, 71], [89, 72], [96, 69]]],
    oeil: [117, 46.500, 5.800], joue: [118, 58.500], bouche: bouche("M140.500 55.500Q133 62 121 57.500", "#4a2c10", 1.700),
    devant: taches([[73, 20, 1.100], [78, 24, 1.200], [84, 25, 1.100], [75, 27, 1.100]], "#33200c", 0.75),
  });

  const plaqueM = (l) => l.map(([x, y, a, b, r = 0]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="${a}" ry="${b}" fill="#7a480c" opacity=".5" transform="translate(-.5 .8)"/><ellipse rx="${a}" ry="${b}" fill="#e9b548"/><ellipse rx="${nb(a * 0.8)}" ry="${nb(b * 0.76)}" cx="${nb(a * 0.1)}" cy="${nb(-b * 0.1)}" fill="#f8d680"/><path d="${plume(`M${nb(-a * 0.5)} ${nb(-b * 0.1)}Q${nb(-a * 0.1)} ${nb(-b * 0.95)} ${nb(a * 0.6)} ${nb(-b * 0.35)}`, 1.3, FUS)}" fill="#fff" opacity=".7"/></g>`).join("");
  const miroir = () => poisson({
    C: "M134 57C131 43 110 21.500 81 20.500C56 20 39 33 26 44Q18 50 26 56C38 66 54 80 82 80.500C110 81 131 72 134.500 61.500Q135 59 134 57Z",
    dos: "#8a5a14", flanc: "#e2ab3c", ventre: "#fff1bd", n1: "#a8641e", n2: "#f6cf7c", ombre: "#6a3a08", iris: "#a85a14", ec: 0,
    nag: [["M30 44C22 38 15 27 5 21C6 31 8 40 13 50C8 60 5 69 4 80C15 75 23 64 30 56Z", [28, 50], [[8, 26], [10, 34], [13, 44], [13, 56], [9, 66], [7, 75]]],
      ["M103 27C100 11 88 6 78 8C63 9 49 15 37 26C42 28 43 32 43 36Z", [75, 28], [[43, 25], [51, 19], [60, 14], [70, 12], [80, 11], [90, 14], [98, 20]]],
      ["M61 76C58 87 49 92 39 92C42 85 42 77 44 70Z", [54, 75], [[42, 90], [48, 89], [54, 85]]],
      ["M94 79C92 89 84 93 75 93C79 87 79 83 80 79Z", [88, 80], [[78, 91], [84, 90], [90, 85]]]],
    motif: plaqueM([[62, 27, 5, 3, -14], [73, 24.500, 5.500, 3.200, -4], [84, 25, 5.300, 3.200, 8], [94, 28.500, 4.300, 2.800, 20], [51, 32, 4.400, 2.800, -26], [42, 38.500, 3.700, 2.400, -34], [34, 48, 3.200, 2.600], [42, 49.500, 4, 3.200], [52, 50.500, 4.700, 3.800], [63.500, 51.500, 5.300, 4.200], [76, 52, 5.600, 4.400], [88, 52, 5, 4], [45, 62, 3.600, 2.500, 26], [57, 70, 4, 2.600, 20]]),
    reflet: "M56 37Q80 31 102 38", pect: ["M100 63C95 75 84 80 73 78C77 68 87 61 100 63Z", [98, 64], [[76, 76], [82, 77], [89, 74]]],
    oeil: [112, 46, 6], joue: [116, 59.500], jc: "#ff7a4a", barbes: barbe("M129.500 61.500C132 66 131 71.500 127.500 75M124 61.500C124.500 66 122 69.500 118.500 71", "#a8661c", 2.200), bouche: bouche("M134.500 60.500q-5 3.500 -11 .5", "#6e3c08", 1.700),
  });

  const sandre = () => poisson({
    C: "M146 53C140 45 122 36 98 34.500C70 33 46 41 26 46Q18.500 50 26 54C46 59.500 70 68 98 68C122 68 140 63.500 146 57Q147.200 55 146 53Z",
    dos: "#4a5a38", flanc: "#b4b888", ventre: "#fffbe8", n1: "#7a8050", n2: "#dfe0b0", ombre: "#2f3a1a", iris: "#cfe0ea", ec: 4.6,
    nag: [["M29 46C21 40 13 31 4 24C6 33 9 42 14 50C9 58 6 67 4 76C13 69 21 60 29 54Z", [27, 50], [[7, 29], [10, 38], [14, 46], [14, 54], [10, 62], [7, 71]]],
      ["M108 36L104 18L99 23L93 13L88 20L81 12L77 21L71 15L68 40Z", [88, 37], [[104, 19], [93, 14], [81, 13], [72, 17]]],
      ["M66 38C64 26 55 20 42 21C46 27 45 34 46 43Z", [56, 39], [[46, 23], [52, 24], [58, 28], [62, 33]]],
      ["M62 63C60 73 51 78 41 77C45 71 45 64 46 58Z", [54, 62], [[44, 75], [49, 74], [56, 69]]],
      ["M100 67C98 77 90 81 81 80C85 75 85 71 86 67Z", [93, 68], [[84, 78], [89, 77], [95, 73]]]],
    motif: `<g fill="#3d4a26" opacity=".55">${[[38, 40, 7], [49, 37, 7], [60, 35, 8], [71, 33, 8], [82, 32, 8], [93, 32, 8]].map(([x, y, w]) => `<path d="M${x - w / 2} ${y}Q${x + 2} ${y + 12} ${x - 1} ${y + 23}Q${x + 5} ${y + 12} ${x + w / 2} ${y}Z"/>`).join("")}</g>`,
    reflet: "M64 39.500Q90 36.500 114 41.500", pect: ["M108 60C104 70 94 75 83 73C87 64 96 58 108 60Z", [106, 61], [[86, 71], [92, 72], [99, 69]]],
    oeil: [119, 47.500, 6.400], joue: [121.500, 59.500], bouche: bouche("M146.500 56Q136 62.500 124 58", "#333d1c", 1.700) + `<path d="M141.500 58.300l-1.300 3.200 -1.600 -2.400zM133.500 60.200l-1.300 2.500 -1.500 -2.400z" fill="#fff"/>`,
    devant: `<path d="${pics([[103, 36, 104, 19], [93, 35, 93, 14], [82, 35, 81, 13], [74, 36, 71, 16]])}" fill="#5a6234"/>` + taches([[98, 27, 1.200], [87, 25, 1.300], [77, 26, 1.200], [98, 31, 1.100], [87, 30, 1.200], [77, 31, 1.100], [51, 28, 1.100], [56, 31, 1.200], [51, 34, 1.100], [59, 35, 1.100], [13, 38, 1.100], [17, 45, 1.100], [17, 55, 1.100], [13, 62, 1.100]], "#3d4a26", 0.7),
  });

  const blackbass = () => poisson({
    C: "M142 55C138 42 118 28 90 27C64 26.500 43 37 26 44.500Q18.500 50 26 55.500C43 63 62 74.500 90 75.500C118 76 139 72 143 63.500Q143.800 59 142 55Z",
    dos: "#2f5426", flanc: "#a3b75a", ventre: "#fdf8d4", n1: "#4f6a34", n2: "#b4c684", ombre: "#1f3a14", iris: "#b8622a", ec: 5.4,
    nag: [["M29 44.500C21 39 13 32 5 26C7 35 9 42 12 50C9 58 7 65 5 74C13 68 21 61 29 55.500Z", [27, 50], [[8, 31], [10, 39], [12, 46], [12, 54], [10, 61], [8, 69]]],
      ["M102 31L99 17L93 21L88 13L82 19L76 13L73 23C68 12 58 8 47 11C51 18 50 27 50 37Z", [77, 31], [[99, 18], [88, 14], [76, 14], [64, 14], [55, 13], [51, 18]]],
      ["M62 70C61 80 53 86 43 85C40 80 43 71 45 62Z", [53, 68], [[44, 82], [50, 82], [57, 77]]],
      ["M98 75C97 85 89 90 80 89C84 83 83 79 84 75Z", [91, 76], [[82, 87], [88, 86], [94, 81]]]],
    motif: `<path d="M24 50Q32 45.500 40 48Q48 44 56 48Q64 44 72 48.500Q80 44.500 88 49Q96 45.500 103 48L103 55Q95 58 88 55.500Q80 59 72 55Q64 58 56 54Q48 57 40 53.500Q31 54.500 24 50Z" fill="#23401c" opacity=".78"/>`,
    motif2: taches([[46, 41, 1.300], [56, 38, 1.400], [66, 40, 1.400], [76, 36, 1.400], [86, 40, 1.400], [96, 37, 1.300], [50, 60, 1.100], [62, 63, 1.200], [74, 62, 1.200], [86, 64, 1.200]], "#23401c", 0.6),
    reflet: "M60 34Q86 29 110 35.500", pect: ["M104 63C100 74 90 79 79 77C83 68 92 61 104 63Z", [102, 64], [[82, 75], [88, 76], [95, 73]]],
    oeil: [117, 45.500, 6], joue: [114, 58.500], bouche: bouche("M143 61Q131 69.500 115.500 63", "#23381a", 1.900),
    devant: `<path d="${pics([[99, 30, 99, 18], [89, 28, 88, 14], [79, 28, 76, 14]])}" fill="#3d5426"/>`,
  });

  const ombre = () => poisson({
    C: "M137 53C132 43 113 32.500 88 31.500C63 31 42 40 26 46Q19 50 26 54C42 59.500 62 69.500 88 70C113 70 132 64 137 57Q138 55 137 53Z",
    dos: "#55607e", flanc: "#aab8cc", ventre: "#fbf8f0", n1: "#7a6a9c", n2: "#cdb8e0", ombre: "#2f2f5a", iris: "#e8c24a", ec: 5.6,
    nag: [["M29 46C21 40 13 30 4 22C6 32 9 41 14.500 50C9 59 6 68 4 78C13 70 21 60 29 54Z", [27, 50], [[7, 28], [10, 37], [14.500, 46], [14.500, 54], [10, 63], [7, 72]]],
      /* le grand étendard de l'ombre */
      ["M103 34C103 20 96 9 84 5C70 1 54 5 40 16C47 20 53 27 55 38Z", [80, 34], [[45, 16], [54, 11], [64, 7], [74, 6], [84, 8], [93, 14], [99, 22]], "#5f5590", "#d59ac8"],
      ["M43 42C42 36 37 33 31 34C34 38 34 41 35 44Z", [39, 43], [[33, 36], [38, 38]]],
      ["M60 65C58 74 50 79 40 78C44 72 44 66 45 60Z", [53, 64], [[43, 76], [48, 75], [55, 70]]],
      ["M91 69C89 79 82 83 73 83C77 77 77 73 78 69Z", [85, 70], [[76, 81], [81, 80], [87, 75]]]],
    motif: [40, 45.5, 51, 56.5].map((y, i) => `<path d="M24 ${49 + i * 0.6}Q66 ${y - 2} 103 ${y}" stroke="#6a7698" stroke-width="1" fill="none" opacity=".45"/>`).join(""),
    motif2: taches([[96, 42, 1.200], [89, 47, 1.300], [98, 51, 1.200], [82, 41, 1.200], [80, 52, 1.200], [73, 46, 1.100], [91, 56, 1.100], [66, 41, 1.100]], "#2a3050", 0.85),
    reflet: "M58 38Q84 33 110 38.500", pect: ["M103 60C99 69 89 74 79 72C83 64 92 58 103 60Z", [101, 61], [[82, 70], [88, 71], [95, 68]]],
    oeil: [114.500, 47, 5.800], joue: [118, 58.500], bouche: bouche("M137.300 57q-5.500 3.400 -11 .6", "#3f4664"),
    devant: taches([[50, 13.500, 1.400], [59, 10, 1.500], [69, 8.500, 1.500], [79, 9, 1.500], [88, 13, 1.500], [95, 20, 1.400], [56, 18, 1.300], [65, 16, 1.400], [75, 16, 1.400], [84, 19, 1.400], [91, 26, 1.300], [62, 24, 1.200], [71, 24, 1.300], [80, 26, 1.200]], "#c83a6e", 0.8),
  });

  const barbeau = () => poisson({
    C: "M145 55C142 46 124 35 100 33.500C72 32 46 41 26 46.500Q18.500 50 26 53.500C46 58.500 72 66.500 100 67C118 67 128 65.800 133 64.300C137.500 64 140.600 63 141 61Q141 60 140.200 59.500C144.500 58.500 146 57 145 55Z",
    dos: "#6e5a2a", flanc: "#cfb068", ventre: "#fff4d2", n1: "#d06a2c", n2: "#ffbe86", ombre: "#4a3410", iris: "#e0a63a", ec: 4.8, levres: 0,
    nag: [["M29 46.500C20 41 12 31 2 24C5 33 8 42 14 50C8 58 5 67 2 77C12 69 20 59 29 53.500Z", [27, 50], [[5, 30], [9, 38], [14, 46], [14, 54], [9, 63], [5, 71]], "#8a7038", "#dcc48a"],
      ["M94 35C92 21 81 12 68 11C73 19 72 27 72 36Z", [84, 34], [[72, 14], [78, 16], [84, 20], [90, 28]], "#8a7038", "#dcc48a"],
      ["M58 61C56 73 49 79 40 79C43 72 43 64 44 57Z", [51, 60], [[43, 77], [48, 75], [53, 69]]],
      ["M94 66C92 76 84 81 74 80C78 74 78 70 79 66Z", [87, 67], [[77, 78], [83, 77], [89, 73]]]],
    motif2: taches([[48, 44, 0.9], [58, 41, 1], [68, 43, 0.9], [78, 39, 1], [88, 42, 1], [98, 39, 0.9], [63, 48, 0.9], [84, 48, 0.9]], "#4a3a14", 0.6),
    reflet: "M64 39Q90 35 116 40", pect: ["M108 60C104 71 94 76 83 74C87 65 96 58 108 60Z", [106, 61], [[86, 72], [92, 73], [99, 70]]],
    oeil: [119.500, 46.500, 5.200], joue: [121.500, 57], derriere: barbe("M141.500 57C147.500 59.500 149 64.500 147 70", "#b8863c", 2.200),
    barbes: barbe("M128.500 61C131.500 66 130 72 125 76", "#b8863c", 2.300), bouche: bouche("M144 57.900Q136.500 63.800 127 60.800", "#5a3f12", 1.800, 0),
  });

  const truitelac = () => poisson({
    C: "M142 52C137 41 116 30.500 88 29.500C62 29 42 37.500 26 44.500Q18 50 26 55.500C42 63 62 72 88 72.500C116 72.500 138 66 142.500 57Q143 54.500 142 52Z",
    dos: "#3f5f86", flanc: "#b8cee2", ventre: "#fdfdfb", n1: "#5a7698", n2: "#bdd0e4", ombre: "#22365e", iris: "#e8b84a", ec: 4.4,
    nag: [["M29 44.500C21 39 13 33 5 27C7 35 9 43 10.500 50C9 57 7 65 5 73C13 67 21 61 29 55.500Z", [27, 50], [[8, 32], [9.500, 40], [10.500, 47], [10.500, 53], [9.500, 60], [8, 68]]],
      ["M93 31C91 18 80 10 67 10C70 18 69 26 70 33Z", [83, 32], [[70, 13], [76, 14], [83, 17], [89, 23]]],
      ["M48 38C47 31 41 27 34 28C37 32 37 37 38 41Z", [43, 39], [[36, 30], [41, 32]]],
      ["M59 67C57 77 48 83 38 82C41 75 41 68 43 61Z", [51, 65], [[41, 80], [46, 79], [52, 74]]],
      ["M91 72C89 82 81 87 72 86C76 80 76 75 77 72Z", [84, 73], [[75, 84], [80, 83], [86, 78]]]],
    /* petites croix noires, comme la vraie truite de lac */
    motif2: `<path d="${[[42, 44], [50, 40], [58, 44], [63, 37], [70, 42], [76, 36], [83, 41], [89, 35.500], [96, 41], [54, 50], [66, 49], [78, 48], [90, 49], [72, 55], [85, 56], [60, 57], [98, 50]].map(([x, y]) => `M${nb(x - 1.2)} ${nb(y - 1)}Q${x} ${nb(y + 0.3)} ${nb(x + 1.2)} ${nb(y + 1.1)}M${nb(x + 1.1)} ${nb(y - 1.2)}Q${nb(x - 0.2)} ${y} ${nb(x - 1.1)} ${nb(y + 1.1)}`).join("")}" stroke="#1c2c48" stroke-width=".95" stroke-linecap="round" fill="none" opacity=".62"/>` + taches([[121, 37.500, 1.100], [127, 42, 1.100], [111, 34.500, 1.200]], "#1c2c48", 0.7),
    reflet: "M56 35.500Q84 30.500 112 36.500", pect: ["M106 61C101 72 91 77 80 75C84 65 94 59 106 61Z", [104, 62], [[83, 73], [89, 74], [97, 70]]],
    oeil: [118.500, 46, 5.600], joue: [119.500, 58.500], bouche: bouche("M142.700 55.800Q134.500 62.500 122 57.500", "#263a5c", 1.700),
    devant: taches([[74, 19, 1.100], [79, 23, 1.200], [85, 24, 1.100], [76, 27, 1.100]], "#1c2c48", 0.7),
  });

  const lotte = () => poisson({
    C: "M142 55C139 44 126 36.500 108 36C82 35.500 52 41.500 24 45.500Q17 50 24 54.500C52 60 82 67.500 108 68C127 68 140 65 142.500 60Q143 57.500 142 55Z",
    dos: "#54452a", flanc: "#ab9058", ventre: "#fbeccb", n1: "#7c6438", n2: "#d8bf86", ombre: "#33240e", iris: "#e0a83a", ec: 0, oh: 0.9,
    nag: [["M27 45.500C20 40 12 37 5 39C1 46 1 54 5 61C12 63 20 60 27 54.500Z", [25, 50], [[6, 43], [4, 48], [4, 53], [7, 58]]],
      ["M80 40C76 29 62 26 50 28C42 29 35 34 31 47Z", [56, 42], [[36, 39], [42, 33], [50, 30], [58, 30], [66, 31], [73, 34]]],
      ["M99 38C99 28 92 23 83 24C85 29 85 34 86 40Z", [93, 37], [[85, 26], [91, 27], [96, 32]]],
      ["M80 63C75 75 62 77 51 74C43 72 36 66 31 54Z", [56, 60], [[36, 62], [42, 67], [50, 71], [58, 73], [66, 72], [73, 69]]],
      ["M112 67C112 76 106 80 98 81C100 76 100 72 101 68Z", [107, 68], [[100, 79], [105, 77], [109, 73]]]],
    motif: taches([[32, 47, 4, 2.600], [43, 51, 5, 3, 8], [48, 44.500, 5, 2.600, -8], [59, 49, 5, 3.400, -6], [68, 42.500, 6, 2.800], [73, 53, 6, 3.200, 6], [83, 46, 6, 3.600, -8], [94, 53, 5.500, 3.200, 8], [97, 41.500, 5.500, 2.800], [110, 40, 4.500, 2.500], [126, 45, 3.500, 1.900, 24]], "#33260f", 0.55) + taches([[53, 54, 1.300], [38, 45, 1.200], [64, 55, 1.300], [78, 41, 1.200], [89, 47.500, 1.200], [86, 57, 1.300], [103, 48, 1.300]], "#ffe6a8", 0.5),
    reflet: "M60 42Q86 38.500 110 41", pect: ["M106 60C103 71 93 76 82 74C86 65 95 58 106 60Z", [104, 61], [[85, 72], [91, 73], [98, 69]]],
    oeil: [119.500, 46.500, 5], joue: [121.500, 57.500],
    /* un seul barbillon au menton */
    derriere: barbe("M134 63C137.500 68 136.500 74 132 78", "#8a7040", 2.500), bouche: bouche("M142.700 58Q133.500 64 121.500 59.500", "#33260f", 1.800),
  });

  const aspe = () => poisson({
    C: "M146 49C139 41.500 120 34 96 33.500C68 33 44 41 26 46.500Q19 50 26 53.500C44 58.500 68 67.500 96 68C122 68 141 62 146.500 53Q147.500 51 146 49Z",
    dos: "#40566a", flanc: "#bfd0dc", ventre: "#ffffff", n1: "#b8603c", n2: "#f0c0a0", ombre: "#24344e", iris: "#eed25a", ec: 4.6,
    nag: [["M29 46.500C20 40 11 28 0 19C3 30 7 41 14 50C7 59 3 71 0 83C11 73 20 60 29 53.500Z", [27, 50], [[4, 26], [8, 36], [14, 46], [14, 54], [8, 65], [4, 76]], "#54687c", "#b8c6d2"],
      ["M88 35C86 20 75 10 61 8C67 17 66 27 66 37Z", [78, 34], [[65, 11], [71, 14], [77, 19], [83, 27]], "#54687c", "#b8c6d2"],
      ["M72 64C68 75 59 81 47 81C52 73 51 65 44 57Z", [58, 62], [[51, 78], [56, 76], [62, 71]]],
      ["M97 67C95 77 87 82 77 81C81 75 81 71 82 67Z", [90, 68], [[80, 79], [86, 78], [92, 74]]]],
    motif: `<path d="M20 47.500Q72 43.500 106 47Q109 51 106 55Q66 55 20 52Z" fill="#fff" opacity=".45"/>`,
    motif2: eclats([[52, 49, 2.400], [74, 47, 2.800], [92, 53, 2.600]]),
    reflet: "M60 39.500Q88 34.500 116 40", pect: ["M108 58C104 69 93 74 82 72C86 63 96 56 108 58Z", [106, 59], [[85, 70], [91, 71], [99, 67]]],
    oeil: [119.500, 46, 5.200], joue: [120, 57], bouche: bouche("M146.800 51.600Q137 60 122.500 56.500", "#2f4256", 1.700),
  });

  const saumon = () => poisson({
    C: "M147 50C139 41 118 32 92 31.500C66 31 42 39.500 26 45.500Q18.500 50 26 54.500C42 60.500 66 70.500 92 71C120 71 141 64.500 147.200 55Q148.500 52.500 147 50Z",
    dos: "#3d5a80", flanc: "#c4d3e2", ventre: "#fff6f0", n1: "#5a7090", n2: "#c2ccdc", ombre: "#26345e", iris: "#e6bc50", ec: 4.6, 
    nag: [["M29 45.500C20 40 12 31 3 24C6 34 9 42 12.500 50C9 58 6 66 3 76C12 69 20 60 29 54.500Z", [27, 50], [[6, 30], [9, 38], [12.500, 46], [12.500, 54], [9, 62], [6, 70]]],
      ["M93 33C91 19 80 11 66 11C70 19 69 27 70 35Z", [83, 33], [[69, 14], [76, 15], [83, 19], [89, 25]]],
      ["M48 39C47 32 41 28 34 29C37 33 37 38 38 42Z", [43, 40], [[36, 31], [41, 33]]],
      ["M62 66C60 76 51 82 41 81C44 74 44 67 45 60Z", [54, 64], [[44, 79], [49, 78], [55, 73]]],
      ["M95 71C93 81 85 85 76 85C80 79 80 74 81 71Z", [88, 72], [[79, 83], [84, 82], [90, 77]]]],
    motif: `<path d="M27 50.500Q66 45.500 106 48Q122 51 127 57Q110 63 92 62Q56 60.500 27 50.500Z" fill="#ff8f78" opacity=".55"/>`,
    motif2: taches([[46, 42.500, 1.200], [55, 39.500, 1.400], [64, 41.500, 1.300], [72, 37, 1.500], [80, 41, 1.400], [88, 36.500, 1.500], [97, 40.500, 1.400], [104, 36.500, 1.300], [60, 46, 1.100], [84, 46, 1.200], [116, 38, 1.300], [125, 41, 1.200]], "#1c2a48", 0.8),
    reflet: "M58 37Q86 32 114 37.500", pect: ["M108 60C103 71 93 76 82 74C86 65 96 58 108 60Z", [106, 61], [[85, 72], [91, 73], [99, 70]]],
    oeil: [119.500, 46, 5.600], joue: [120.500, 58], jc: "#ff8a80", bouche: bouche("M147.700 53.200Q137 61 122.500 56.500", "#28385a", 1.700),
  });

  /* ---------- lot 3 ---------- */
  const omble = () => poisson({
    C: "M141 52.500C136 42 116 31.500 88 30.500C62 30 42 38.500 26 45Q18.500 50 26 55C42 62 62 71.500 88 72C116 72 137 65.500 141.500 57Q142 54.500 141 52.500Z",
    dos: "#2f4a5c", flanc: "#7f9a8c", ventre: "#ff8038", n1: "#e2552a", n2: "#ffb07c", ombre: "#5a1a10", iris: "#e8b84a", ec: 4,
    nag: [["M29 45C20 40 12 31 3 24C6 34 9 42 13 50C9 58 6 66 3 76C12 69 20 60 29 55Z", [27, 50], [[6, 30], [9, 38], [13, 46], [13, 54], [9, 62], [6, 70]], "#3a566a", "#8aa4ac"],
      ["M92 32C90 19 79 11 66 11C69 19 68 27 69 34Z", [82, 33], [[69, 14], [75, 15], [82, 18], [88, 24]], "#3a566a", "#8aa4ac"],
      ["M48 38.500C47 31.500 41 27.500 34 28.500C37 32.500 37 37.500 38 41.500Z", [43, 39], [[36, 30.500], [41, 32.500]], "#3a566a", "#8aa4ac"],
      ["M59 67C57 77 48 83 38 82C41 75 41 68 43 61Z", [51, 65], [[41, 80], [46, 79], [52, 74]]],
      ["M91 71C89 82 81 87 72 86C76 80 76 75 77 72Z", [84, 72], [[75, 84], [80, 83], [86, 78]]]],
    motif2: taches([[42, 46, 1.300], [50, 42, 1.400], [58, 47, 1.400], [64, 39, 1.500], [71, 45, 1.500], [79, 38, 1.500], [84, 46, 1.500], [92, 40, 1.400], [98, 47, 1.300], [53, 53, 1.300], [66, 53, 1.400], [78, 54, 1.400], [91, 54, 1.300]], "#ffe0b8", 0.9),
    reflet: "M56 36.500Q84 31.500 112 37.500", pect: ["M106 61C101 72 91 77 80 75C84 65 94 59 106 61Z", [104, 62], [[83, 73], [89, 74], [97, 70]]],
    oeil: [118, 46.500, 5.700], joue: [119.500, 58.500], jc: "#ff6a5a", bouche: bouche("M141.700 55.800Q133.500 62.500 121.500 57.500", "#33262c", 1.700),
    /* le bord blanc des nageoires du ventre */
    devant: `<path d="${plume("M58.500 69C56 77 48 82.500 38.500 81.800M90.500 74C88 82 81 86.500 72.500 85.800", 1.900, FUS)}" fill="#fff" opacity=".9"/>`,
  });

  const huchon = () => poisson({
    C: "M147 52.500C142 44.500 126 38 104 36C74 34 46 42 26 46.500Q18.500 50 26 53.500C46 58 74 66 104 66.500C128 66.500 144 63 147.500 57Q148.200 54.500 147 52.500Z",
    dos: "#6a4430", flanc: "#cf9470", ventre: "#fff0e2", n1: "#a0563a", n2: "#eebb98", ombre: "#4a2014", iris: "#e8b44a", ec: 4,
    nag: [["M29 46.500C20 41 12 32 3 25C6 34 9 42 12.500 50C9 58 6 66 3 75C12 68 20 59 29 53.500Z", [27, 50], [[6, 30], [9, 38], [12.500, 46], [12.500, 54], [9, 62], [6, 70]]],
      ["M87 37C85 24 75 16 62 16C66 23 65 31 65 39Z", [77, 38], [[65, 19], [71, 20], [77, 24], [83, 30]]],
      ["M46 42C45 34 39 30 32 31C35 35 35 40 36 44.500Z", [41, 43], [[34, 33], [39, 35]]],
      ["M58 61C56 72 47 77 37 76C41 70 41 63 42 57Z", [50, 60], [[40, 74], [45, 73], [51, 68]]],
      ["M90 65C88 76 80 81 71 80C75 74 75 69 76 64Z", [83, 65], [[74, 78], [79, 77], [85, 72]]]],
    motif2: taches([[38, 47, 0.9], [46, 44, 1], [53, 47.500, 0.9], [59, 42, 1.100], [66, 46, 1], [72, 40, 1.100], [78, 45, 1.100], [85, 39.500, 1.100], [91, 44.500, 1.100], [98, 39.500, 1.100], [104, 45, 1], [61, 51, 0.8], [74, 51, 0.8], [87, 51, 0.8], [122, 41, 1.100], [129, 43.500, 1], [115, 39, 1.100], [135, 46.500, 0.9]], "#33180e", 0.8) + `<path d="M26 50Q70 47.500 108 50Q108 56 100 57Q62 57 26 50Z" fill="#ff8f6a" opacity=".28"/>`,
    reflet: "M66 41Q94 37.500 122 42.500", pect: ["M112 60C108 70 98 75 87 73C91 64 100 58 112 60Z", [110, 61], [[90, 71], [96, 72], [103, 69]]],
    oeil: [123, 47.500, 5.200], joue: [125, 58], bouche: bouche("M147.500 56Q138 62.500 126 58", "#421c10", 1.800),
  });

  const coregone = () => poisson({
    C: "M141 50.500C135 41.500 116 32 90 31C64 30.500 42 39.500 26 46Q19 50 26 54C42 60.500 64 70.500 90 71C116 71 134 63.500 141 55Q142 52.500 141 50.500Z",
    dos: "#54789a", flanc: "#cfe0ee", ventre: "#ffffff", n1: "#6f8cae", n2: "#dbe6f2", ombre: "#2a3a6a", iris: "#dfe6ea", ec: 6.4,
    nag: [["M29 46C20 39 11 28 0 19C3 30 8 41 15 50C8 59 3 70 0 81C11 72 20 61 29 54Z", [27, 50], [[4, 25], [9, 36], [15, 46], [15, 54], [9, 64], [4, 75]]],
      ["M93 33C90 18 79 9 65 8C70 17 69 27 70 35Z", [82, 33], [[69, 11], [75, 13], [82, 17], [88, 25]]],
      ["M47 39.500C46 32 40 28 33 29C36 33 36 38 37 42.500Z", [42, 40], [[35, 31], [40, 33]]],
      ["M60 65C57 75 48 80 37 79C42 73 42 66 43 60Z", [51, 63], [[41, 77], [46, 76], [53, 71]]],
      ["M93 70C91 80 83 85 73 84C77 78 77 74 78 70Z", [86, 71], [[76, 82], [82, 81], [88, 76]]]],
    motif: `<path d="M27 50Q66 45.500 106 48Q108 52 104 55.500Q64 57 27 50Z" fill="#fff" opacity=".5"/>`,
    motif2: eclats([[50, 49, 2.400], [72, 45, 3], [90, 52, 2.800]]),
    reflet: "M58 37.500Q86 32 112 38.500", pect: ["M106 60C102 70 92 75 81 73C85 64 94 58 106 60Z", [104, 61], [[84, 71], [90, 72], [97, 69]]],
    oeil: [118.500, 47, 6.200], joue: [121.500, 58.500], bouche: bouche("M140.500 55.500q-5 3.500 -10.500 1", "#3a5478"),
  });

  const marbree = () => poisson({
    C: "M144 53C139 42 118 31 90 30C62 29.500 42 38 26 44.500Q18.500 50 26 55.500C42 62.500 62 72 90 72.500C118 72.500 140 66.500 144.500 57.500Q145 55 144 53Z",
    dos: "#4d5a2e", flanc: "#a9b26c", ventre: "#fff5cf", n1: "#79803f", n2: "#d9d798", ombre: "#2a3410", iris: "#e09a34", ec: 4,
    nag: [["M29 44.500C21 39 13 32 4 26C6.500 34 9 42 11.500 50C9 58 6.500 66 4 74C13 68 21 61 29 55.500Z", [27, 50], [[7, 31], [9, 39], [11.500, 46], [11.500, 54], [9, 61], [7, 69]]],
      ["M94 32C92 19 81 11 67 11C71 19 70 27 71 34Z", [84, 33], [[70, 14], [76, 15], [83, 18], [89, 24]]],
      ["M48 38C47 31 41 27 34 28C37 32 37 37 38 41Z", [43, 39], [[36, 30], [41, 32]], "#c2582c", "#ffb07a"],
      ["M59 67C57 77 48 83 38 82C41 75 41 68 43 61Z", [51, 65], [[41, 80], [46, 79], [52, 74]]],
      ["M93 72C91 82 83 87 74 86C78 80 78 75 79 72Z", [86, 73], [[77, 84], [82, 83], [88, 78]]]],
    /* le marbre : veines qui serpentent */
    motif: `<path d="${plume("M30 47C38 40 42 54 50 47C56 41 58 36 66 39M44 40C50 36 52 46 60 45C70 44 68 34 78 34M36 54C44 50 50 60 60 55C68 51 72 58 80 54M64 50C72 45 76 51 84 45C90 40 94 47 104 42M82 38C90 32 94 40 104 35M84 58C92 52 96 60 106 54M50 62C58 58 66 66 76 62M88 50C94 47 98 53 105 49", 3, FUS)}" fill="#37441c" opacity=".72"/>`,
    reflet: "M56 36Q86 31 114 37", pect: ["M107 61C102 72 92 77 81 75C85 65 95 59 107 61Z", [105, 62], [[84, 73], [90, 74], [98, 70]]],
    oeil: [120, 46.500, 5.600], joue: [121, 58.500], bouche: bouche("M144.600 56Q136 63 123.500 58", "#2d3814", 1.800),
  });

  const anguille = () => poisson({
    C: "M147 45.500C142 38 129 33.500 115 34C98 35 89 47 71 50.500C53 53.500 42 38 24 36.500Q11 36 3 42Q13 43.500 23 47C37 52 48 67.500 70 67C92 66 101 56.500 117 57C131 57.500 143 56 147 50.500Q148 47.500 147 45.500Z",
    dos: "#465a78", flanc: "#a3b6cc", ventre: "#eef4fa", n1: "#5b7598", n2: "#b9cde2", ombre: "#1f2a4a", iris: "#8ec6e6", ec: 0, oh: 0.84,
    nag: [["M99 39C90 42 82 45 70 46.500C56 48.500 44 33 25 31.500C10 30.500 0 36 -3 42C6 46.500 14 48 21 51.500C35 57 46 73 70 72.500C80 72 88 68.500 94 61Z", [60, 57], [[50, 36], [50, 38], [50, 40]], null, null, { av: 1, sr: 1, nf: 1 }]],
    motif: `<g fill="none" stroke-linecap="round">${[4, 7, 10, 13].map((w) => `<path d="M140 36C126 32 122 33.500 115 34C98 35 89 47 71 50.500C53 53.500 42 38 24 36.500Q11 36 1 42" stroke="#30425f" stroke-width="${w}" opacity=".16"/><path d="M8 43Q13 43.500 23 47C37 52 48 67.500 70 67C92 66 101 56.500 117 57C131 57.500 143 56 148 51" stroke="#fff" stroke-width="${w * 0.9}" opacity=".24"/>`).join("")}<path d="M14 42Q24 42.500 32 46C46 53 54 59.500 70 59C90 57.500 96 47 108 46" stroke="#4f6486" stroke-width=".9" stroke-dasharray="2 2.600" opacity=".65"/></g>`,
    reflet: "M84 48.500Q98 38.500 118 37.500", pect: ["M109 47C104 44.500 96 45.500 90 50C95 55.500 103 57 109 53Z", [108, 50], [[93, 49], [92, 51.500], [98, 54]]],
    oeil: [124.500, 42.500, 5.600], joue: [126.500, 52], bouche: bouche("M147.500 49Q139 55 128.500 51.500", "#2c3b54", 1.600),
    devant: taches([[141.500, 44, 0.9]], "#2c3b54", 0.7),
  });

  const vairon = () => poisson({
    C: "M136 52C132 42 113 32.500 88 32C64 31.500 42 41 26 46.500Q19 50 26 53.500C42 59 64 69 88 69.500C112 69.500 131 63.500 136.500 56.500Q137 54 136 52Z",
    dos: "#5a6426", flanc: "#d8c868", ventre: "#ff8a62", n1: "#d8623a", n2: "#ffd0a4", ombre: "#5a2a10", iris: "#e8c04a", ec: 3.4,
    nag: [["M29 46.500C22 41 14 34 6 28C8 36 10 43 14 50C10 57 8 64 6 72C14 66 22 59 29 53.500Z", [27, 50], [[9, 33], [11, 40], [14, 47], [14, 53], [11, 60], [9, 67]], "#9a8a44", "#efe2ac"],
      ["M86 33C86 21 77 14 65 14C68 21 67 28 67 36Z", [77, 34], [[68, 17], [74, 18], [79, 21], [83, 27]], "#9a8a44", "#efe2ac"],
      ["M62 65C61 75 53 80 44 79C46 73 45 66 47 60Z", [55, 64], [[46, 77], [51, 76], [57, 71]]],
      ["M91 69C90 78 83 82 75 82C78 77 78 73 79 69Z", [85, 70], [[77, 80], [82, 79], [87, 75]]]],
    motif: `<path d="M30 49Q66 44.500 98 47" stroke="#f8e88a" stroke-width="2" fill="none" opacity=".8"/>` + taches([[36, 49.500, 2.500, 2.800], [45, 50, 2.800, 3.600], [54.500, 50.500, 3, 4.300], [64.500, 51, 3.100, 4.800], [75, 51, 3.200, 5], [86, 51, 3.200, 4.800], [97, 51, 3, 4.200], [50, 40, 2.600, 1.600, -10], [62, 37.500, 2.800, 1.700, -6], [74, 36, 2.800, 1.700], [86, 36, 2.800, 1.700, 4], [97, 38, 2.500, 1.600, 10]], "#3c4416", 0.68),
    reflet: "M58 38Q84 33.500 108 38.500", pect: ["M102 60C99 69 90 73 80 71C84 63 92 58 102 60Z", [100, 61], [[83, 69], [88, 70], [95, 67]]],
    oeil: [114, 47.500, 6.600], joue: [118.500, 60], jc: "#ff5a4a", bouche: bouche("M136.500 56.300q-5.500 3.600 -11 1", "#4a3a10"),
  });

  const bouviere = () => poisson({
    C: "M130 52C126 41 109 24.500 84 23.500C61 23 43 37 27 45.500Q20 50 27 54.500C42 63 58 78 84 78.500C109 78.500 127 67 131 56.500Q131.400 54 130 52Z",
    dos: "#5a7f92", flanc: "#cfcbe8", ventre: "#ffd2da", n1: "#e0486a", n2: "#ffc0c4", ombre: "#5a2a5a", iris: "#f0703a", ec: 6.6,
    nag: [["M30 45.500C22 40 14 33 6 27C8 36 10 43 14 50C10 57 8 64 6 73C14 67 22 60 30 54.500Z", [28, 50], [[9, 32], [11, 40], [14, 47], [14, 53], [11, 60], [9, 68]], "#8a90b8", "#dfe0f2"],
      ["M92 26C92 11 81 4 67 6C60 7 55 11 52 16C55 21 56 25 56 33Z", [76, 28], [[56, 14], [62, 10], [69, 8], [77, 9], [85, 14]]],
      ["M83 77C79 90 69 94 59 91C54 88 50 80 48 66Z", [65, 73], [[53, 82], [58, 88], [65, 90], [73, 87]]],
      ["M97 76C96 85 90 89 82 89C85 84 85 80 86 77Z", [91, 77], [[84, 87], [89, 86], [94, 82]]]],
    motif2: `<path d="${plume("M27 50.500Q50 48.500 78 48", 4.600, FUS)}" fill="#1fa7a8" opacity=".8"/><ellipse cx="96" cy="44" rx="3.200" ry="4" fill="#3a4f9a" opacity=".4"/><path d="M58 60Q80 72 104 62Q96 76 82 77Q66 74 58 60Z" fill="#ff8aa0" opacity=".4"/>`,
    reflet: "M58 33Q80 26 101 33.500", pect: ["M98 61C94 72 84 77 74 75C78 65 87 59 98 61Z", [96, 62], [[77, 73], [82, 74], [89, 70]]], p1: "#e8809a", p2: "#ffdce0",
    oeil: [109.500, 46.500, 6.600], joue: [113.500, 59.500], bouche: bouche("M131 56q-5 3.500 -10 .8", "#5a4668"),
  });

  const chabot = () => poisson({
    C: "M143 57C143 45 128 32.500 107 33C82 34 56 43.500 27 46.500Q20 50 27 53.500C56 57 82 67.500 108 69.500C129 70.500 142 67 143.500 61.500Q143.800 59 143 57Z",
    dos: "#5c4628", flanc: "#b8945c", ventre: "#fbeacb", n1: "#8a6838", n2: "#ecd29c", ombre: "#3a240e", iris: "#e8a83a", ec: 0,
    nag: [["M30 46.500C23 41 15 37 7 37C4 45 4 55 7 63C15 63 23 59 30 53.500Z", [28, 50], [[9, 41], [7.500, 47], [7.500, 53], [9, 59]]],
      ["M73 40C69 28 58 24 47 27C41 29 37 35 36 47Z", [55, 43], [[40, 34], [46, 30], [53, 28], [60, 30], [66, 34]]],
      ["M100 35C99 24 92 19 84 21C79 23 77 29 77 40Z", [89, 37], [[81, 26], [86, 23], [91, 24], [96, 28]]],
      ["M70 61C66 72 57 75 47 71C42 68 38 62 37 53Z", [54, 58], [[42, 65], [48, 69], [55, 71], [62, 69]]]],
    motif: taches([[38, 49, 4, 3], [54, 47, 5.500, 4.500, -8], [58, 56, 4, 2, 8], [75, 46, 7, 5.500, -10], [80, 58, 5, 2.600, 10], [98, 41, 7, 4.500, -4], [118, 38, 5, 2.500, 12], [132, 45, 3.600, 2.200, 38]], "#3f2c14", 0.55) + taches([[47, 52, 1.200], [65, 50, 1.300], [67, 43, 1.200], [87, 52, 1.300], [88, 43, 1.200], [92, 60, 1.200], [106, 48, 1.200], [128, 58, 1], [133, 56, 1]], "#33220e", 0.55),
    reflet: "M72 40Q94 35 116 38.500", pect: ["M106 58C98 50 84 50 74 57C72 66 76 75 86 79C97 79 106 71 107 62Z", [105, 61], [[77, 58], [76, 65], [80, 72], [87, 77], [95, 75]]],
    oeil: [121, 43.500, 6.200], joue: [122, 57.500], bouche: bouche("M143.600 60.500Q133 68.500 117.500 63", "#3a240e", 1.900),
    devant: taches([[47, 33, 1.200], [54, 33, 1.300], [61, 35, 1.200], [51, 38, 1.200], [85, 28, 1.200], [91, 29, 1.200], [88, 33, 1.200], [12, 44, 1.100], [12, 50, 1.200], [12, 56, 1.100], [83, 62, 1.200], [82, 69, 1.200], [90, 66, 1.200], [89, 72, 1.200]], "#4a3214", 0.6),
  });

  const lamproie = () => poisson({
    C: "M139 44C131 39.500 122 38.500 112 39.500C94 41 86 48 68 48.500C50 49 38 42 20 44Q10 45 4 50Q12 55 22 55.500C40 57 52 65.500 70 65.500C90 65.500 98 59.500 114 60C124 60.500 131 62 136 63.500C143 64 146 47 139 44Z",
    dos: "#3f5a66", flanc: "#9db4a8", ventre: "#fbf3dc", n1: "#5a7a80", n2: "#b8d0c4", ombre: "#1f3034", iris: "#a8d4e0", ec: 0, ouie: 0, levres: 0,
    nag: [["M88 45C80 38 74 34 66 37C60 39 57 43 55 50Z", [70, 47], [[60, 41], [66, 39], [72, 39], [78, 42]]],
      ["M52 49C44 40 36 34 26 35C12 36 2 42 -2 50C3 57 12 61 22 61Q32 61 38 57Z", [24, 50], [[26, 38], [26, 40]], null, null, { av: 1, sr: 1 }]],
    motif: `<g fill="none" stroke-linecap="round"><path d="M134 41C122 38 118 39 112 39.500C94 41 86 48 68 48.500C50 49 38 42 20 44Q10 45 2 50" stroke="#2f4652" stroke-width="7" opacity=".3"/><path d="M134 41C122 38 118 39 112 39.500C94 41 86 48 68 48.500C50 49 38 42 20 44Q10 45 2 50" stroke="#2f4652" stroke-width="12" opacity=".2"/><path d="M10 55Q16 55.500 22 55.500C40 57 52 65.500 70 65.500C90 65.500 98 59.500 114 60C124 60.500 131 62 136 63.500" stroke="#fff6dc" stroke-width="8" opacity=".55"/></g>`,
    motif2: /* les 7 petits trous de la lamproie */ [[111, 51], [106, 51.300], [101, 52], [96, 53], [91, 54.200], [86, 55.400], [81, 56.400]].map(([x, y]) => `<ellipse cx="${x + 0.4}" cy="${y + 0.5}" rx="1.500" ry="1.700" fill="#fff" opacity=".45"/><ellipse cx="${x}" cy="${y}" rx="1.350" ry="1.600" fill="#2a3f48" opacity=".85"/>`).join(""),
    reflet: "M78 50.500Q94 44 114 43", pect: ["M0 0Z", [0, 0], [[0, 0], [1, 1], [0, 1]]],
    oeil: [120.500, 47.500, 5.200], joue: [122, 56.500],
    bouche: `<ellipse cx="139.300" cy="53" rx="3.800" ry="6.800" transform="rotate(-4 139 54)" fill="#f3d9c0"/><ellipse cx="140.300" cy="53" rx="2.300" ry="4.700" transform="rotate(-4 140 54)" fill="#c98a80"/><ellipse cx="140.900" cy="53.200" rx="1.100" ry="2.600" transform="rotate(-4 140.600 54.300)" fill="#9a5a58"/>` + `<path d="${plume("M134.500 60Q131.500 61.300 128.500 59.200", 1.300, LEV)}" fill="#2a3f48"/>`,
  });

  const soleil = () => poisson({
    C: "M130 53C127 40 109 18.500 82 17.500C57 17 41 34 29 44.500Q22 50 29 55.500C41 66 57 83.500 82 84C109 84 127 70 131 58Q131.400 55 130 53Z",
    dos: "#3f6a58", flanc: "#c8b04a", ventre: "#ff8f2e", n1: "#5a8068", n2: "#c2dca0", ombre: "#6a2a08", iris: "#e84a2a", ec: 5.4,
    nag: [["M32 44.500C24 39 16 33 8 28C10 36 12 43 14 50C12 57 10 64 8 72C16 67 24 61 32 55.500Z", [30, 50], [[11, 33], [12.500, 40], [14, 47], [14, 53], [12.500, 60], [11, 67]]],
      ["M103 24L100 10L93 14L88 5L81 11L74 4L69 12C62 6 52 7 44 13C46 20 45 27 45 36Z", [75, 24], [[100, 11], [88, 6], [74, 5], [60, 9], [50, 13], [47, 20]]],
      ["M80 82C76 95 64 97 53 92C47 88 45 77 46 65Z", [62, 74], [[50, 84], [55, 90], [62, 93], [70, 92]]],
      ["M97 81C97 91 91 96 83 96C86 90 86 86 87 83Z", [92, 82], [[85, 94], [90, 92], [94, 88]], "#e8862a", "#ffd08a"]],
    motif: `<g fill="#3f6a3a" opacity=".28">${[[45, 32], [56, 25], [67, 20], [78, 18], [89, 20]].map(([x, y]) => `<path d="M${x - 3} ${y}Q${x + 2} ${y + 20} ${x} ${y + 40}Q${x + 5} ${y + 20} ${x + 3.5} ${y}Z"/>`).join("")}</g>` + taches([[44, 48, 1.500], [52, 41, 1.700], [53, 55, 1.700], [61, 48, 1.800], [63, 34, 1.700], [64, 62, 1.700], [72, 41, 1.800], [73, 55, 1.800], [75, 28, 1.700], [76, 68, 1.700], [83, 48, 1.800], [85, 35, 1.700], [86, 61, 1.700], [94, 41, 1.600]], "#e86a24", 0.8),
    /* les vaguelettes bleues de la joue et la tache noire et rouge de l'ouïe */
    motif2: `<path d="${plume("M102 62C108 59 112 65 119 62.500C123 61 125 63 128 61.500M99 69C106 66 111 72 118 69C121 68 123 69 125 67.500M101 54.500C105 52 108 55 111 54M97 76C103 73.500 108 78 114 75", 1.900, FUS)}" fill="#2fb4d8" opacity=".85"/><ellipse cx="90.500" cy="49.500" rx="4.600" ry="3.800" fill="#1a2430"/><path d="M87 46.500Q84 49.500 87 53Q86 49.500 87 46.500Z" fill="#fff"/><path d="M86.200 46.200Q82.200 49.500 86.200 53.300Q85 49.500 86.200 46.200Z" fill="#ee3a24"/>`,
    reflet: "M56 29Q79 21 100 30", pect: ["M97 64C93 75 83 80 72 78C76 68 86 62 97 64Z", [95, 65], [[75, 76], [81, 77], [88, 73]]], p1: "#e8a040", p2: "#ffe4a0",
    oeil: [109.500, 44.500, 6.400], joue: [118, 55.500], bouche: bouche("M131 57q-5 3.500 -9.500 1.200", "#5a3a10"),
  });

  const gambusie = () => poisson({
    C: "M133 46C126 40 112 35 92 34.500C68 34 46 42.500 28 45.500Q21 50 28 54.500C48 58.500 66 73 90 73.500C112 73.500 128 62 134 50.500Q134.500 48 133 46Z",
    dos: "#6a7650", flanc: "#c6cdb0", ventre: "#fdfaea", n1: "#9aa27c", n2: "#eaedd6", ombre: "#33402a", iris: "#9fd0e0", ec: 5.4,
    nag: [["M31 45.500C24 39 16 34 7 34Q-1 50 7 66C16 66 24 61 31 54.500Z", [29, 50], [[8, 38], [5, 46], [5, 54], [8, 62]]],
      ["M71 38C71 26 63 20 53 21C48 23 49 28 51 33C52 36 52 40 52 43Z", [62, 40], [[52, 25], [58, 23], [64, 26], [68, 31]]],
      ["M76 70C75 81 68 86 60 85C54 83 55 76 58 63Z", [67, 68], [[58, 81], [63, 83], [69, 80]]],
      ["M97 72C96 80 91 84 84 84C86 79 86 76 87 73Z", [92, 73], [[86, 82], [90, 81], [94, 77]]]],
    motif: `<ellipse cx="74" cy="62" rx="9" ry="7" fill="#3f4a4a" opacity=".22"/><path d="${plume("M30 50Q66 47.500 104 48.500", 1.800, FUS)}" fill="#6f7c58" opacity=".6"/>`,
    reflet: "M62 40Q86 36 110 40", pect: ["M103 58C100 67 91 71 82 69C85 61 93 56 103 58Z", [101, 59], [[85, 67], [90, 68], [96, 65]]],
    oeil: [116, 47, 7], joue: [115, 59.500], bouche: bouche("M134 48.500q-3 6 -10 7.500", "#4a5638"),
    devant: taches([[8, 43, 1], [6.500, 50, 1], [8, 57, 1], [14, 41, 1], [13, 47, 1], [13, 53, 1], [14, 59, 1], [55, 28, 1], [61, 28, 1], [58, 33, 1], [65, 33, 1]], "#4a5638", 0.6),
  });

  const able = () => poisson({
    C: "M138 47.500C131 41 113 35.500 90 35C66 34.500 44 42.500 27 47Q20.500 50 27 53C46 57 66 67 90 67.500C113 67.500 132 60.500 138.500 51.500Q139 49.500 138 47.500Z",
    dos: "#7a8a4a", flanc: "#dfe8e6", ventre: "#ffffff", n1: "#a8b48c", n2: "#f0f3e0", ombre: "#33485a", iris: "#eee0a0", ec: 4.6, oh: 0.9,
    nag: [["M30 47C22 42 15 35 7 29C9 37 11 43 15 50C11 57 9 63 7 71C15 65 22 58 30 53Z", [28, 50], [[10, 34], [12, 41], [15, 47], [15, 53], [12, 59], [10, 66]]],
      ["M80 36.500C79 25 71 19 60 18C63 25 62 31 62 39Z", [72, 37], [[63, 21], [68, 22], [74, 26]]],
      ["M83 66C80 76 74 80 66 80C64 72 57 64 46 57Z", [69, 61], [[53, 62], [58, 66], [62, 72], [66, 77], [73, 77]]],
      ["M98 67C97 75 91 79 84 79C86 74 86 71 87 68Z", [92, 68], [[86, 77], [90, 76], [95, 72]]]],
    /* le trait bleu acier, plus fort vers la queue */
    motif: `<path d="${plume("M26 50Q60 49 100 48.500", 4.600, (t) => (1 - 0.8 * t) * Math.min(1, 0.3 + t * 5))}" fill="#3f7fc0" opacity=".7"/><path d="${plume("M34 53.500Q68 57 104 54.500", 2.400, FUS)}" fill="#fff" opacity=".8"/>`,
    motif2: eclats([[56, 55, 2.200], [78, 44.500, 2.600], [92, 56, 2.600]]),
    reflet: "M62 40.500Q86 37 110 41", pect: ["M104 57C101 66 92 70 82 68C86 60 94 55 104 57Z", [102, 58], [[85, 66], [90, 67], [97, 64]]],
    oeil: [118.500, 47.500, 6.800], joue: [118, 59], bouche: bouche("M138.600 49.500q-4 5.500 -10.500 6", "#4a5a3a"),
  });

  /* ---------- lot 4 ---------- */
  /* filet de grandes écailles bordées (comme le chevesne) */
  const filet = (x0, x1, y0, y1, w, c, op, l = 1.1) => { const R = []; for (let j = 0, y = y0; y < y1; j++, y += w * 0.56) for (let x = x0 + (j % 2) * w * 0.5; x < x1; x += w) R.push(`M${nb(x)} ${nb(y)}a${w / 2} ${w / 2} 0 0 0 0 ${w}`); return `<path d="${R.join("")}" fill="none" stroke="${c}" stroke-width="${l}" opacity="${op}"/>`; };

  const ide = () => poisson({
    C: "M137 53.500C133 42 113 29.500 87 28.500C62 28 42 38.500 26 45.500Q18.500 50 26 54.500C42 61.500 62 73 87 73.500C113 73.500 132 66.500 137.500 57.500Q138 55.500 137 53.500Z",
    dos: "#2f4648", flanc: "#c4c6a4", ventre: "#fffbe6", n1: "#c23c2a", n2: "#ff9f80", ombre: "#33321e", iris: "#f0cf3a", ec: 5.4,
    nag: [["M29 45.500C21 40 13 31 4 24C6 33 9 42 14 50C9 58 6 67 4 77C13 70 21 60 29 54.500Z", [27, 50], [[7, 29], [10, 38], [14, 46], [14, 54], [10, 62], [7, 71]], "#6a4440", "#c89a88"],
      ["M88 31C87 18 77 9 63 9C67 17 66 24 67 33Z", [78, 31], [[67, 12], [73, 13], [79, 16], [84, 22]], "#5a5850", "#b8b09c"],
      ["M62 68C61 80 52 86 42 85C45 78 44 70 46 62Z", [54, 67], [[45, 83], [50, 82], [56, 76]]],
      ["M93 72C92 83 84 88 74 88C78 82 78 77 79 73Z", [86, 73], [[77, 86], [82, 85], [88, 79]]]],
    reflet: "M58 36Q84 30 110 37", pect: ["M102 61C98 72 87 77 76 75C80 65 90 59 102 61Z", [100, 62], [[79, 73], [85, 74], [92, 70]]], p1: "#cf5a34", p2: "#ffbe98",
    oeil: [115, 46.500, 5.600], joue: [118, 58.500], bouche: bouche("M137.600 56.500q-6 3.500 -12 .8", "#33403a"),
  });

  const bordeliere = () => poisson({
    C: "M130 54C125 44 111 24.500 84 22.500C62 21.500 43 37 27 45.500Q20 50 27 54.500C41 64 58 80.500 84 81C109 81 127 70 131 58Q131.500 56 130 54Z",
    dos: "#6f7a6a", flanc: "#dce2dc", ventre: "#ffffff", n1: "#8a8e90", n2: "#d6dad6", ombre: "#3a4450", iris: "#eef0e0", ec: 7.6,
    nag: [["M30 45.500C22 40 14 32 5 26C7 35 9 43 14 50C9 57 7 65 5 75C14 69 22 61 30 54.500Z", [28, 50], [[8, 31], [10, 39], [14, 47], [14, 53], [10, 61], [8, 70]]],
      ["M83 24C80 12 71 5 58 4C62 12 61 21 61 29Z", [73, 25], [[61, 7], [67, 9], [73, 13], [78, 18]]],
      ["M85 80C81 90 74 94 65 93C63 83 54 73 39 61Z", [65, 72], [[46, 68], [53, 74], [59, 81], [64, 88], [72, 91]]],
      ["M101 78C100 88 93 92 84 92C88 87 88 83 89 80Z", [95, 79], [[87, 90], [92, 88], [97, 84]], "#d8583e", "#ffb8a0"]],
    motif2: `<path d="M31 50.500Q62 59 98 55" stroke="#7f8a86" stroke-width="1.100" stroke-dasharray="2.500 3" fill="none" opacity=".6"/>`,
    reflet: "M58 32.500Q80 24.500 101 34", pect: ["M98 64C94 75 84 80 73 78C77 68 87 62 98 64Z", [96, 65], [[76, 76], [82, 77], [89, 73]]], p1: "#dd6648", p2: "#ffcdb8",
    oeil: [109.500, 47, 7.400], joue: [114.500, 60.500], bouche: bouche("M131 58q-5 3 -9.500 .6", "#4a5450"),
  });

  const pseudoras = () => poisson({
    C: "M138 47.500C130 40.500 112 35 90 34.500C66 34 44 42 27 46.500Q20 50 27 53.500C46 58 66 67 90 67.500C113 67.500 132 60 138.500 51.500Q139 49.500 138 47.500Z",
    dos: "#66683e", flanc: "#d8d8b4", ventre: "#fffdf0", n1: "#a09a68", n2: "#efead0", ombre: "#33301a", iris: "#e8d27a", ec: 0,
    nag: [["M30 46.500C22 41 14 34 6 28C8 36 11 43 15 50C11 57 8 64 6 72C14 66 22 59 30 53.500Z", [28, 50], [[9, 33], [12, 40], [15, 47], [15, 53], [12, 60], [9, 67]]],
      ["M89 36C88 24 79 16 67 16C70 23 69 30 70 38Z", [80, 36], [[70, 19], [76, 20], [81, 24], [85, 30]]],
      ["M65 63C64 73 57 77 48 76C50 70 49 64 51 58Z", [58, 62], [[50, 74], [55, 73], [60, 69]]],
      ["M95 67C94 75 88 79 80 79C82 74 82 71 83 67Z", [89, 68], [[82, 77], [87, 76], [91, 72]]]],
    /* chaque écaille a un petit croissant foncé */
    motif: filet(28, 106.500, 32, 66, 7, "#3f401c", 0.5, 1.3) + `<path d="${plume("M27 50Q66 48.500 108 48.500", 4.200, FUS)}" fill="#2a2c16" opacity=".75"/>`,
    reflet: "M62 40Q86 36.500 110 40.500", pect: ["M103 58C100 67 91 71 81 69C85 61 93 56 103 58Z", [101, 59], [[84, 67], [89, 68], [96, 65]]],
    oeil: [117, 47, 6], joue: [118, 58.500], bouche: bouche("M138.700 49.500q-4 5 -9.500 5", "#44431f"),
  });

  const epinochette = () => poisson({
    C: "M136 51C129 42 111 35.500 90 35.500C68 36 48 46 30 48Q25 50 30 52C48 54.500 68 65.500 90 66C111 66 130 61 136.500 55Q137.200 53 136 51Z",
    dos: "#4f6a2e", flanc: "#b4be72", ventre: "#fffbe0", n1: "#7f9250", n2: "#dfe6b4", ombre: "#26300f", iris: "#5ac0e0", ec: 0,
    /* ses 9 petites épines, penchées d'un côté puis de l'autre */
    derriere: [[103, 38, 99, 26], [96, 37.500, 90, 24], [89, 37, 85, 24], [82, 37.500, 75, 25], [75, 38.500, 70, 27], [68, 40.500, 62, 29.500], [61, 42.500, 57, 32.500], [54.500, 44.500, 50, 35], [48.500, 46, 45, 37.500]].map((a) => epine(...a, 1.700).replace(/#e4f4f2/, "#eef3cf").replace(/#3a707c/, "#56692e")).join("") + epine(84, 64, 74, 80, 2.4).replace(/#e4f4f2/, "#eef3cf").replace(/#3a707c/, "#56692e"),
    nag: [["M31 48C25 42 19 38 11 37Q15 50 11 63C19 62 25 58 31 52Z", [29, 50], [[14, 41], [15, 47], [15, 53], [14, 59]]],
      ["M46 47.500C43 40 39 37 34 37C35 41 34 44 34 48.500Z", [40, 46], [[35, 39], [39, 40], [42, 43]]],
      ["M64 60C59 69 51 72 42 70C43 64 41 59 40 52.500Z", [52, 57], [[43, 67], [48, 69], [54, 68], [59, 65]]]],
    motif: taches([[44, 48, 2.600, 1.500], [53, 47, 3.400, 2.200, -10], [60, 52, 3, 1.800, 12], [66, 44.500, 4, 2.400, -10], [73, 51, 4, 2.400, 8], [80, 42, 4.400, 2.600], [88, 49, 4.600, 2.800, -8], [95, 41.500, 4, 2.400], [98, 53, 3.600, 2.200, 10], [82, 56, 3, 1.700], [116, 39.500, 3.200, 1.600, 16]], "#374a1a", 0.5),
    reflet: "M68 41Q88 37 108 41", pect: ["M102 53C95 50 87 52 81 58C87 64 95 65.500 103 60.500Z", [101, 57], [[84, 56], [83, 59], [88, 62], [94, 63]]],
    oeil: [115.500, 47, 6.400], joue: [118.500, 58.500], bouche: bouche("M136.500 54q-4.500 4 -10.500 2.500", "#3c4a1e"),
  });

  const mulet = () => poisson({
    C: "M141 50.500C138 40 118 33.500 94 33C68 32.500 44 41 26 46Q18.500 50 26 54C44 59 68 69 94 69.500C118 69.500 138 65 141.500 56.500Q142.200 53.500 141 50.500Z",
    dos: "#4a5c6c", flanc: "#c0ccd2", ventre: "#ffffff", n1: "#74848e", n2: "#d2dadc", ombre: "#22303f", iris: "#ecdc9a", ec: 6,
    nag: [["M29 46C20 40 12 29 2 21C5 31 9 41 14.500 50C9 59 5 69 2 79C12 71 20 60 29 54Z", [27, 50], [[5, 27], [10, 37], [14.500, 46], [14.500, 54], [10, 63], [5, 73]]],
      ["M91 34L85 19L80 22L74 16L70 35Z", [80, 35], [[85, 20], [79, 21], [74, 17]]],
      ["M58 40C57 29 50 23 40 23C43 29 42 35 43 43.500Z", [51, 41], [[43, 25], [48, 27], [53, 31]]],
      ["M59 62C58 73 50 78 40 77C43 71 42 64 43 57Z", [51, 61], [[43, 75], [48, 74], [54, 69]]],
      ["M93 69C92 78 84 83 75 82C78 77 78 73 79 69Z", [86, 70], [[77, 80], [82, 80], [88, 75]]]],
    /* rayures fines d'un bout à l'autre */
    motif: [40, 44, 48, 52, 56].map((y, i) => `<path d="${plume(`M${28 + Math.abs(2 - i) * 7} ${47 + i * 1.5}Q66 ${y - 1.5} 106 ${y}`, 1.800, FUS)}" fill="#33485a" opacity=".5"/>`).join(""),
    reflet: "M62 39Q88 34.500 114 39", pect: ["M106 52C101 46 90 44 80 48C84 56 95 60 106 58Z", [105, 55], [[83, 49], [86, 53], [93, 56]]],
    oeil: [120, 48, 5.800], joue: [122.500, 59], bouche: bouche("M142 56.500q-5 3.500 -11 1", "#334450"),
  });

  const gobie = () => poisson({
    C: "M138 54C136 43 123 35 104 34.500C80 34.500 52 43.500 27 46Q20 50 27 54C54 56.500 80 66 104 67C124 67.500 136 65 138.500 59Q138.800 56.500 138 54Z",
    dos: "#7a6a44", flanc: "#dcc898", ventre: "#fffaea", n1: "#b09a64", n2: "#f2e6c2", ombre: "#40300f", iris: "#6ab8c8", ec: 4.6,
    nag: [["M30 46C24 39 17 34 9 34Q0 50 9 66C17 66 24 61 30 54Z", [28, 50], [[10, 38], [6, 46], [6, 54], [10, 62]]],
      ["M94 36C93 24 86 18 77 20C73 23 72 31 71 39Z", [83, 37], [[75, 24], [80, 22], [85, 24], [89, 29]]],
      ["M66 41C64 29 54 25 44 29C39 32 37 38 36 47Z", [52, 43], [[40, 34], [45, 31], [51, 30], [57, 32], [62, 36]]],
      ["M66 61C62 72 54 75 45 71C41 68 38 62 37 53Z", [53, 57], [[42, 65], [47, 69], [53, 70], [59, 68]]],
      ["M108 66C107 74 101 78 94 78C96 73 95 70 96 67Z", [102, 67], [[96, 76], [100, 75], [104, 71]]]],
    motif: taches([[36, 50, 3, 2.200], [47, 50, 3.800, 2.800], [59, 50.500, 4, 3], [72, 51, 4.200, 3.200], [86, 51, 4.200, 3], [52, 43.500, 3, 1.700, -8], [66, 41, 3.200, 1.800, -8], [80, 39, 3.200, 1.800], [94, 38.500, 3, 1.800], [117, 38.500, 3, 1.500, 16]], "#6a522a", 0.6) + `<ellipse cx="100" cy="51" rx="2.600" ry="3" fill="#2c4a5a" opacity=".6"/>`,
    reflet: "M68 41Q88 37 108 39.500", pect: ["M103 57C96 51 86 52 78 58C78 66 83 73 91 75C99 73 104 67 104 60Z", [102, 60], [[81, 59], [81, 65], [85, 71], [91, 73], [97, 70]]],
    oeil: [117, 45, 6.200], joue: [119, 57.500], jc: "#ff8a70", bouche: bouche("M138.600 58.500Q130 65 118.500 61", "#5a4420", 1.700),
    devant: taches([[45, 35, 1], [51, 35, 1.100], [57, 36, 1], [48, 39, 1], [54, 40, 1], [78, 27, 1.100], [84, 28, 1.100], [81, 32, 1.100], [87, 33, 1], [11, 43, 1], [9, 50, 1.100], [11, 57, 1], [18, 42, 1], [17, 50, 1], [18, 58, 1]], "#6a522a", 0.6),
  });

  const barbotte = () => poisson({
    C: "M141 56C140 44 125 33.500 105 33C80 32.500 50 42.500 26 46.500Q19 50 26 54C52 58.500 80 70.500 106 71C127 71.500 140 67.500 141.500 61Q141.800 58.500 141 56Z",
    dos: "#4a3620", flanc: "#9a7440", ventre: "#fff0c4", n1: "#5f4628", n2: "#b8955c", ombre: "#2a1a0a", iris: "#e8b84a", ec: 0,
    derriere: barbe("M136 51C144 45 147 34 141 25C138.500 21.500 135 22 134 25", "#5f4628", 2.800) + barbe("M137 63C145.500 66 148 76 142 85", "#5f4628", 2.700) + barbe("M127 68C129.500 75 127 81 121.500 84M117 69.500C117.500 76 114.500 81 109 83", "#a07c48", 2.300),
    nag: [["M29 46.500C21 41 13 36 5 34C7 40 8.500 45 9 50C8.500 55 7 60 5 66C13 64 21 59 29 54Z", [27, 50], [[8, 38], [10, 45], [10, 55], [8, 62]]],
      ["M97 34C96 22 88 14 77 14C81 21 80 28 80 36Z", [89, 34], [[80, 17], [85, 19], [90, 23], [94, 28]]],
      ["M54 42.500C52 33 45 29 36 31C40 35 41 40 42 45.500Z", [48, 42], [[39, 33], [44, 34], [49, 37]]],
      ["M76 65C72 78 60 80 50 76C43 72 39 65 36 55Z", [57, 62], [[42, 66], [48, 72], [55, 75], [62, 75], [69, 72]]],
      ["M103 70C102 78 96 82 88 82C91 77 91 74 92 70Z", [98, 71], [[91, 80], [95, 79], [99, 75]]]],
    motif: taches([[42, 48, 5, 2.600, -8], [56, 45, 6, 3, -8], [66, 52, 5, 2.600, 8], [76, 43, 7, 3.200, -4], [88, 51, 6, 3, 6], [96, 41, 6, 3], [115, 38, 5, 2.200, 12]], "#33220f", 0.42),
    reflet: "M68 39.500Q92 34.500 116 39.500", pect: ["M106 62C102 74 91 79 80 77C84 67 94 60 106 62Z", [104, 63], [[83, 75], [89, 76], [97, 72]]],
    oeil: [119, 46.500, 5], joue: [121.500, 56.500], bouche: bouche("M141.700 60Q131 67 116 62.500", "#2a1a0a", 1.900),
  });

  const alose = () => poisson({
    C: "M138 51C131 41.500 114 33 90 32C65 31.500 43 40.500 26 46.500Q19 50 26 53.500C40 59 60 75.500 88 76.500C112 77 131 66 138.500 55Q139 53 138 51Z",
    dos: "#28648a", flanc: "#d2e4ec", ventre: "#ffffff", n1: "#86a6b8", n2: "#e4eef0", ombre: "#24406a", iris: "#f0d68a", ec: 5,
    nag: [["M29 46.500C20 40 11 28 0 18C3 30 8 41 15.500 50C8 59 3 70 0 82C11 72 20 60 29 53.500Z", [27, 50], [[4, 25], [9, 36], [15.500, 46], [15.500, 54], [9, 64], [4, 75]]],
      ["M85 33C83 21 75 14 63 13C67 20 66 28 67 36Z", [76, 34], [[67, 16], [72, 17], [77, 21], [81, 27]]],
      ["M65 71C60 79 53 81 47 78C44 72 40 66 36 57Z", [52, 65], [[43, 70], [48, 75], [54, 76], [59, 74]]],
      ["M94 76C93 83 88 87 81 87C83 82 83 79 84 76Z", [89, 77], [[83, 85], [87, 84], [91, 80]]]],
    motif: `<path d="${plume("M27 50Q66 46 106 48", 5, FUS)}" fill="#f0e2b0" opacity=".5"/>`,
    motif2: taches([[98, 44, 2.600], [89, 43.500, 2.100], [80.500, 43.500, 2], [72.500, 44, 1.800], [64.500, 44.500, 1.700], [57, 45.500, 1.500], [50, 46.500, 1.300]], "#1c4668", 0.8),
    reflet: "M60 38.500Q86 33.500 110 39", pect: ["M104 63C101 73 91 78 80 76C84 67 93 61 104 63Z", [102, 64], [[83, 74], [89, 75], [96, 71]]],
    oeil: [116.500, 48.500, 6.200], joue: [120, 60], bouche: bouche("M138.700 53.500Q132 60 123 58.500", "#24485f"),
  });

  const carpecuir = () => poisson({
    C: "M134 57.500C131 43.500 110 23 82 22C57 21.500 39 34 26 44.500Q18 50 26 55.500C38 65.500 54 78.500 82 79C110 79.500 131 71.500 134.500 61.500Q135 59.500 134 57.500Z",
    dos: "#54301c", flanc: "#a8683c", ventre: "#ffe2b0", n1: "#6f3c22", n2: "#cf9462", ombre: "#33160a", iris: "#d88a2a", ec: 0,
    nag: [["M30 44.500C22 38 14 28 5 22C6 31 8 40 13 50C8 60 5 69 4 79C15 74 23 64 30 55.500Z", [28, 50], [[8, 27], [10, 35], [13, 44], [13, 56], [9, 65], [7, 74]]],
      ["M103 28C99 13 87 7 77 9C62 10 49 16 37 27C42 29 43 33 43 37Z", [75, 29], [[43, 26], [51, 20], [60, 15], [70, 13], [80, 12], [90, 15], [98, 21]]],
      ["M61 75C58 86 49 91 39 91C42 84 42 76 44 69Z", [54, 74], [[42, 89], [48, 88], [54, 84]]],
      ["M94 78C92 88 84 92 75 92C79 86 79 82 80 78Z", [88, 79], [[78, 90], [84, 89], [90, 84]]]],
    /* peau nue : deux lueurs douces et quelques plis */
    motif: `<path d="${plume("M36 47Q66 33 100 38", 9, FUS)}" fill="#ffd08a" opacity=".2"/><path d="${plume("M34 53Q66 58 98 55", 1.500, FUS)}" fill="#54301c" opacity=".35"/><path d="${plume("M92 60C88 65 82 68 76 69M54 43C60 40 66 39 72 40", 1.200, FUS)}" fill="#54301c" opacity=".25"/>` + taches([[60, 31, 1.200], [72, 28, 1.300], [84, 29, 1.200], [66, 36, 1], [90, 34, 1], [50, 37, 1], [78, 34, 1]], "#3a1c0c", 0.35),
    reflet: "M56 33.500Q80 26 102 34.500", pect: ["M100 63C95 75 84 80 73 78C77 68 87 61 100 63Z", [98, 64], [[76, 76], [82, 77], [89, 74]]],
    oeil: [112, 46.500, 5.800], joue: [116, 60], jc: "#ff8060", barbes: barbe("M129.500 62C132 66.500 131 72 127.500 75.500M124 62C124.500 66.500 122 70 118.500 71.500", "#7f4828", 2.200), bouche: bouche("M134.500 61q-5 3.500 -11 .5", "#3a1a0c", 1.700),
  });

  const amour = () => poisson({
    C: "M143 52.500C139.500 42.500 122 34 96 33C68 32.500 45 41 26 46Q18.500 50 26 54C45 59.500 68 69.500 96 70C122 70 140.500 65 143.500 57.500Q144.200 55 143 52.500Z",
    dos: "#55603a", flanc: "#cbd0a2", ventre: "#fffdee", n1: "#6c7450", n2: "#c6ccaa", ombre: "#2a2f16", iris: "#e0b850", ec: 0,
    nag: [["M29 46C20 40 12 30 3 23C6 32 9 41 13.500 50C9 59 6 68 3 77C12 70 20 60 29 54Z", [27, 50], [[6, 29], [9, 38], [13.500, 46], [13.500, 54], [9, 62], [6, 71]]],
      ["M91 34C90 22 80 14 67 14C71 21 70 28 71 36Z", [81, 34], [[71, 17], [77, 18], [82, 22], [87, 27]]],
      ["M57 61C56 71 49 76 39 75C42 69 41 62 43 57Z", [50, 60], [[42, 73], [47, 72], [52, 67]]],
      ["M94 69C93 79 85 84 76 83C79 78 79 73 80 70Z", [87, 70], [[78, 81], [83, 81], [89, 76]]]],
    motif: filet(26, 110, 31, 68, 9, "#4a5226", 0.6, 1.2),
    reflet: "M60 39.500Q88 34.500 114 39.500", pect: ["M107 60C103 71 92 76 81 74C85 64 95 58 107 60Z", [105, 61], [[84, 72], [90, 73], [98, 69]]],
    oeil: [121, 48.500, 5.200], joue: [122, 59.500], bouche: bouche("M143.600 56.500Q135.500 62 125.500 58.800", "#3a4018", 1.700),
  });

  const ombrearc = () => poisson({
    C: "M137 53C132 43 113 33.500 88 32.500C63 32 42 41 26 46.500Q19 50 26 53.500C42 59 62 68.500 88 69C113 69 132 63 137 57Q138 55 137 53Z",
    dos: "#2a3466", flanc: "#7f8cc4", ventre: "#efe6f4", n1: "#3f4a8c", n2: "#a8b4e8", ombre: "#1a1c4a", iris: "#f0cc50", ec: 5,
    nag: [["M29 46.500C21 40 13 30 4 22C6 32 9 41 14.500 50C9 59 6 68 4 78C13 70 21 60 29 53.500Z", [27, 50], [[7, 28], [10, 37], [14.500, 46], [14.500, 54], [10, 63], [7, 72]]],
      /* voile encore plus grande que celle de l'ombre commun, qui retombe vers la queue */
      ["M107 36C110 22 102 9 88 4C72 -1 50 4 30 19C36 20 40 23 43 27C49 31 53 35 54 39.500Z", [82, 35], [[35, 18], [45, 14], [55, 9], [66, 6], [77, 5], [88, 7], [97, 13], [104, 22]], "#30407e", "#4fb4c8"],
      ["M44 42.500C43 38 39 35.500 34 36.500C36 39.500 36 42 36.500 44.500Z", [40, 43], [[36, 38], [40, 39.500]]],
      ["M60 64.500C58 73 50 78 40 77C44 71 44 65 45 59.500Z", [53, 63], [[43, 75], [48, 74], [55, 69]]],
      ["M93 68C92 80 83 86 72 86C77 79 77 73 78 68Z", [86, 69], [[75, 84], [81, 82], [88, 76]], "#3f4a8c", "#f09ab8"]],
    motif2: taches([[97, 43, 1.300], [90, 48, 1.400], [99, 52, 1.300], [83, 42, 1.300], [81, 53, 1.200], [74, 47, 1.200], [92, 57, 1.100], [66, 42, 1.100], [60, 48, 1]], "#141a44", 0.85),
    reflet: "M58 39Q84 34 110 39.500", pect: ["M103 60C99 69 89 74 79 72C83 64 92 58 103 60Z", [101, 61], [[82, 70], [88, 71], [95, 68]]],
    oeil: [114.500, 47, 5.800], joue: [118, 58.500], bouche: bouche("M137.300 57q-5.500 3.400 -11 .6", "#1f2654"),
    devant: taches([[50, 14.500, 1.500], [60, 11, 1.700], [71, 9, 1.700], [82, 9.500, 1.700], [92, 14, 1.700], [99, 21, 1.600], [58, 19, 1.500], [68, 17, 1.600], [79, 17, 1.600], [89, 21, 1.600], [96, 28, 1.400], [66, 25.500, 1.400], [76, 25, 1.500], [86, 28, 1.400]], "#8ff0ea", 0.95),
  });

  const crappie = () => poisson({
    C: "M136 48C128 39.500 108 24 84 23C62 22.500 44 37 29 45.500Q22 50 29 54.500C43 64 58 79.500 83 80C108 80 129 66.500 136.500 52.500Q137.200 50 136 48Z",
    dos: "#33483a", flanc: "#b4c4a2", ventre: "#fcfbe8", n1: "#4f6450", n2: "#bccab0", ombre: "#1c2a1c", iris: "#e8c24a", ec: 5,
    nag: [["M32 45.500C24 39 16 33 7 28C9 36 11 43 13 50C11 57 9 64 7 72C16 67 24 61 32 54.500Z", [30, 50], [[10, 33], [11.500, 40], [13, 47], [13, 53], [11.500, 60], [10, 67]]],
      ["M95 27L90 14L85 17L79 8L74 12C66 4 54 4 45 11C48 19 47 28 47 37Z", [71, 29], [[90, 15], [79, 9], [68, 8], [59, 8], [51, 11], [48, 16]]],
      ["M93 78L88 88L83 86L77 94L72 91C64 97 52 96 45 89C48 81 47 72 47 64Z", [69, 72], [[88, 87], [77, 92], [67, 93], [58, 92], [50, 88]]],
      ["M106 75C106 83 101 88 94 88C96 83 96 79 97 76Z", [101, 76], [[96, 86], [100, 84], [103, 80]]]],
    /* mouchetures noires en désordre */
    motif: taches([[40, 47, 2.200, 1.600], [48, 41, 2.600, 1.800, 20], [50, 51, 2.400, 1.800], [56, 35, 2.800, 2, -10], [58, 46, 3, 2, 15], [57, 58, 2.200, 1.600], [66, 40, 3, 2.200, -20], [68, 52, 2.800, 2, 10], [68, 30, 3, 2, -10], [67, 63, 2.200, 1.500], [76, 35, 2.800, 2, 20], [77, 46, 3.200, 2.200, -10], [78, 57, 2.600, 1.800, 10], [80, 28, 2.600, 1.800], [87, 40, 3, 2, 15], [89, 52, 2.800, 1.900, -15], [89, 31, 2.400, 1.700], [88, 63, 2.200, 1.500], [97, 45, 2.200, 1.700], [97, 35, 2.200, 1.500], [110, 32, 1.800, 1.300], [118, 37, 1.700, 1.200]], "#1f3024", 0.62),
    reflet: "M58 34Q80 26.500 101 34", pect: ["M100 61C96 72 85 77 74 75C78 65 88 59 100 61Z", [98, 62], [[77, 73], [83, 74], [90, 70]]],
    oeil: [112.500, 46, 6.800], joue: [113.500, 59.500], bouche: bouche("M136.700 50Q132 60 119.500 60.500", "#24362a", 1.700),
    devant: taches([[57, 13, 1.300], [65, 13, 1.400], [73, 17, 1.300], [55, 20, 1.300], [63, 20, 1.300], [81, 18, 1.200], [55, 27, 1.200], [58, 87, 1.300], [66, 88, 1.300], [55, 80, 1.200], [63, 82, 1.200], [74, 87, 1.200], [15, 38, 1.100], [18, 46, 1.100], [18, 54, 1.100], [15, 62, 1.100]], "#1f3024", 0.55),
  });

  /* ---------- lot 5 ---------- */
  /* longue nageoire qui suit le ventre : on lit le bord du corps entre deux x, elle ondule un peu au bord ; rend le tracé et ses rayons */
  const voile = (C, xa, xb, prof, pas = 5) => {
    const P = contour(C), bord = (x) => P.reduce((m, p) => (Math.abs(p[0] - x) < 0.8 && p[1] > m ? p[1] : m), 0), H = [], B = [];
    for (let x = xa; x <= xb; x += 2) { const t = (x - xa) / (xb - xa), y = bord(x), h = prof * Math.min(1, (0.12 + t * 2.4)) * Math.min(1, (1 - t) * 6) ** 0.6; H.push([x, y - 1.500]); B.push([x - h * 0.35, y + h + Math.sin(x * 0.42) * 0.7]); }
    const L = (A) => A.map(([x, y]) => `${nb(x)} ${nb(y)}`).join("L");
    return [`M${L([H[0], ...B, H[H.length - 1]])}Z`, B.slice(2, -2).filter((_, i) => i % Math.round(pas / 2) === 0).map(([x, y]) => { const y0 = bord(x + 1.500) + 1; return `M${nb(x + 2)} ${nb(y0)}Q${nb(x + 1.4)} ${nb((y0 + y) / 2)} ${nb(x + 0.3)} ${nb(y - 1)}`; }).join("")];
  };

  const orfe = () => poisson({
    C: "M138 53C133.500 42.500 114 31.500 88 30.500C63 30 43 39.500 26 46Q18.500 50 26 54C43 60.500 63 71.500 88 72C114 72 133 65.500 138.500 57Q139 55 138 53Z",
    dos: "#e2661c", flanc: "#ffab4e", ventre: "#fff4dc", n1: "#e8642a", n2: "#ffe6c8", ombre: "#7a3410", iris: "#f2b23a", ec: 5.200,
    nag: [["M29 46C21 40 13 30 4 22C6 32 9 41 14.500 50C9 59 6 68 4 78C13 70 21 60 29 54Z", [27, 50], [[7, 28], [10, 37], [14.500, 46], [14.500, 54], [10, 63], [7, 72]]],
      ["M89 32C88 19 78 10 64 10C68 18 67 25 68 34Z", [79, 32], [[68, 13], [74, 14], [80, 17], [85, 23]]],
      ["M62 67C61 78 52 84 42 83C45 77 44 69 46 61Z", [54, 65], [[45, 81], [50, 80], [56, 74]]],
      ["M93 71C92 82 84 87 74 87C78 81 78 76 79 72Z", [86, 72], [[77, 85], [82, 84], [88, 78]]]],
    /* quelques grains sombres sur le dos, comme beaucoup d'ides dorées */
    motif2: taches([[92, 35, 1.300], [84, 37.500, 1], [71, 35.500, 1.200], [60, 40, 1], [98, 40, 0.900], [77, 41.500, 0.900]], "#7a3414", 0.5),
    reflet: "M58 38Q84 32.500 110 38.500", pect: ["M103 61C99 72 88 77 77 75C81 65 91 59 103 61Z", [101, 62], [[80, 73], [86, 74], [93, 70]]],
    oeil: [115.500, 47, 5.700], joue: [118.500, 58.500], jc: "#ff6a4a", bouche: bouche("M138.600 56.500q-6 3.500 -12 .8", "#8a3a14"),
    devant: taches([[121, 39.500, 1.100], [127, 44, 0.900]], "#7a3414", 0.5),
  });

  const truitemer = () => poisson({
    C: "M143 52.500C137 42 116 33 90 32C64 31.500 43 40 27 45.500Q19.500 50 27 54.500C43 60.500 63 70 90 70.500C117 70.500 138 65 143.500 57Q144.200 54.500 143 52.500Z",
    dos: "#4c6672", flanc: "#d3dfe5", ventre: "#ffffff", n1: "#7b8d96", n2: "#dbe4e4", ombre: "#24384a", iris: "#e6cf8a", ec: 4.400,
    /* queue presque droite */
    nag: [["M30 45.500C22 39 13 30 4 24C6 33 7.500 42 8 50C7.500 58 6 67 4 76C13 70 22 61 30 54.500Z", [28, 50], [[7, 29], [8, 38], [8.500, 46], [8.500, 54], [8, 62], [7, 71]]],
      ["M94 33C92 21 82 13 69 13C72 21 71 28 72 35Z", [84, 34], [[72, 16], [78, 17], [84, 20], [90, 25]]],
      ["M49 39.500C48 33 42 29.500 35 30C38 34 38 38.500 39 42Z", [44, 40], [[37, 32], [42, 34]]],
      ["M60 65.500C58 75 49 81 39 80C42 73 42 67 44 60.500Z", [52, 64], [[42, 78], [47, 77], [53, 72]]],
      ["M92 70.500C90 80 82 85 73 84C77 78 77 74 78 70Z", [85, 71], [[76, 82], [81, 81], [87, 76]]]],
    /* taches noires irrégulières, plus serrées vers l'épaule */
    motif2: taches([[36, 47, 1, 0.800], [44, 44, 1.200, 0.900, 20], [53, 42, 1.300, 1, -15], [50, 50, 1, 0.800], [61, 38, 1.400, 1.100, 25], [63, 46.500, 1.400, 1, -20], [70, 42, 1.500, 1.200, 10], [73, 50, 1.200, 1, 30], [78, 37, 1.500, 1.100, -10], [81, 45, 1.700, 1.300, 20], [88, 40, 1.600, 1.300, -25], [90, 49.500, 1.400, 1.100], [96, 37.500, 1.400, 1.100, 15], [98, 45.500, 1.600, 1.300, -10], [84, 55, 1, 0.800], [100, 53, 1.200, 1]], "#1c2a34", 0.8),
    reflet: "M58 38Q86 33.500 113 39", pect: ["M107 60C102 71 92 76 81 74C85 64 95 58 107 60Z", [105, 61], [[84, 72], [90, 73], [98, 69]]],
    oeil: [120, 47, 5.500], joue: [121.500, 58.500], bouche: bouche("M143.600 55.800Q135.500 62 123.500 57.500", "#2c3e4a", 1.700),
    devant: taches([[76, 20, 1.100], [81, 24, 1.100], [87, 26, 1], [77, 28, 1.100], [112, 37, 1.200], [124, 39, 1.200], [130, 43.500, 1.100]], "#1c2a34", 0.7),
  });

  const bar = () => poisson({
    C: "M144 53C139 43.500 121 33 96 31.500C69 30.500 46 40.500 27 46Q19.500 50 27 54C46 60 69 71.500 97 72C121 72 138.500 66.500 144.500 58Q145.200 55.500 144 53Z",
    dos: "#4c6258", flanc: "#cfdcd4", ventre: "#ffffff", n1: "#6f837c", n2: "#cfdad2", ombre: "#22382f", iris: "#f0dc9a", ec: 4.600,
    nag: [["M30 46C22 40 13 29 3 20C6 31 10 41 15.500 50C10 59 6 69 3 80C13 71 22 60 30 54Z", [28, 50], [[6, 26], [11, 37], [15.500, 46], [15.500, 54], [11, 63], [6, 74]]],
      ["M105 34L101 17L96 21L90 11L85 18L78 13L75 22L70 19L68 37Z", [87, 34], [[101, 18], [90, 12], [78, 14], [70, 20]]],
      ["M64 38C62 26 53 20 41 21C45 27 44 34 45 42Z", [55, 38], [[45, 23], [51, 24], [56, 28], [60, 32]]],
      ["M61 65C59 75 50 80 40 79C44 73 44 66 45 60Z", [53, 64], [[43, 77], [48, 76], [55, 71]]],
      ["M97 71.500C95 81 87 86 78 85C82 79 82 75 83 71Z", [90, 72], [[81, 83], [86, 82], [92, 77]]]],
    /* ses rayures noires, du cou à la queue */
    motif: [[-5, -14.500], [-3.600, -10], [-2, -5.200], [-0.500, -0.300], [1, 4.600], [2.600, 9.300], [4, 13.500]].map(([a, b], i) => { const y = 51 + a, z = 51 + b, x = 27 + Math.abs(i - 3) * 6.500; return `<path d="${plume(`M${x} ${nb(y + (b - a) * (i === 3 ? 0 : 0.2))}Q68 ${nb(z - 0.6)} 107 ${nb(z + (b < 0 ? 1.200 : -0.800))}`, i > 4 ? 1.700 : 2.300, FUS)}" fill="#1f2e2a" opacity="${i > 4 ? 0.6 : 0.8}"/>`; }).join(""),
    reflet: "M62 37.500Q90 32.500 115 39", pect: ["M108 61C104 72 93 77 82 75C86 65 96 59 108 61Z", [106, 62], [[85, 73], [91, 74], [99, 70]]],
    oeil: [119.500, 47, 6.200], joue: [121.500, 60], bouche: bouche("M144.700 57Q135 64 122.500 60.500", "#2c3e36", 1.700),
    devant: `<path d="${pics([[101, 30.500, 101, 18], [90, 29.500, 90, 12], [79.500, 30, 78, 14], [71.800, 31.500, 70, 20]])}" fill="#4f635a"/>`,
  });

  const truitefont = () => poisson({
    C: "M139 52C134 41 115 30.500 88 29.500C62 29 43 38 27 44.500Q19 50 27 55.500C43 62.500 62 73 88 73.500C115 73.500 135 66.500 139.500 57Q140 54.500 139 52Z",
    dos: "#32502f", flanc: "#7c9450", ventre: "#ff8a34", n1: "#f0602a", n2: "#ffab6a", ombre: "#5a2008", iris: "#e8b84a", ec: 4,
    /* queue presque carrée */
    nag: [["M30 44.500C22 38 13 29 4 24C6 33 7.500 42 8 50C7.500 58 6 67 4 76C13 71 22 62 30 55.500Z", [28, 50], [[7, 29], [8, 38], [8.500, 46], [8.500, 54], [8, 62], [7, 71]], "#5a6a34", "#d8944e"],
      ["M92 31C90 18 79 10 66 10C69 18 68 26 69 33Z", [82, 32], [[69, 13], [75, 14], [82, 17], [88, 23]], "#4f6636", "#b8bf78"],
      ["M48 37.500C47 30.500 41 26.500 34 27.500C37 31.500 37 36.500 38 40.500Z", [43, 38], [[36, 29.500], [41, 31.500]], "#4f6636", "#b8bf78"],
      ["M59 68C57 78 48 84 38 83C41 76 41 69 43 62Z", [51, 66], [[41, 81], [46, 80], [52, 75]]],
      ["M91 73C89 84 81 89 72 88C76 82 76 77 77 73Z", [84, 74], [[75, 86], [80, 85], [86, 80]]]],
    /* petits vers clairs sur le dos, points jaunes, points rouges cerclés de bleu */
    motif2: `<path d="${plume("M46 39Q49 36 52 38Q54 40 57 37M60 34Q63 36.500 66 34Q69 32 72 34.500M58 41Q62 39 65 41M75 32.500Q78 35.500 82 33Q85 31.500 88 34M70 39Q74 37 77 39.500Q80 41 83 38.500M88 38.500Q91 36.500 94 38.500Q97 40 100 37M93 34Q96 32.500 99 34.500M103 34.500Q105 36.500 108 35", 1.500, FUS)}" fill="#dfe08a" opacity=".85"/>` + taches([[40, 47, 1.300], [49, 45, 1.500], [57, 50, 1.400], [66, 45.500, 1.600], [73, 52, 1.400], [80, 45.500, 1.600], [88, 51, 1.500], [96, 45, 1.500], [50, 54, 1.200], [81, 58, 1.200]], "#f4e88c", 0.92) + [[61, 55, 1], [70, 58, 0.950], [77, 49, 1], [91, 57, 1], [45, 50.500, 0.850], [99, 51.500, 0.900]].map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${nb(2.300 * s)}" fill="#8fc4f0" opacity=".85"/><circle cx="${x}" cy="${y}" r="${nb(1.200 * s)}" fill="#e2283a"/>`).join(""),
    reflet: "M56 35.500Q84 30.500 111 36.500", pect: ["M105 61C100 73 90 78 79 76C83 66 93 59 105 61Z", [103, 62], [[82, 74], [88, 75], [96, 71]]],
    oeil: [116.500, 46.500, 5.700], joue: [118.500, 58.500], jc: "#ff6a5a", bouche: bouche("M139.700 55.500Q131.500 62.500 119.500 57.500", "#2c2a18", 1.700),
    /* bord blanc puis fine ligne noire aux nageoires du ventre */
    devant: `<path d="${plume("M56.500 71.500C53.500 78 46.500 82 39.500 81.700M88.500 77C85.500 83.500 79 87 73.500 86.700", 1.300, FUS)}" fill="#241a12" opacity=".7"/><path d="${plume("M58.500 70C56 78 48 83.500 38.500 82.800M90.500 75.500C88 84 81 88.500 72.500 87.800", 1.900, FUS)}" fill="#fff" opacity=".95"/>`,
  });

  const barbue = () => poisson({
    C: "M143 54.500C141.500 43.500 126 34 104 33C78 32.500 48 42 26 46.500Q19 50 26 53.500C46 57.500 74 69 104 69.500C126 70 142 66 143.500 59.500Q143.800 57 143 54.500Z",
    dos: "#44586c", flanc: "#9db0be", ventre: "#fbfcf8", n1: "#566a7e", n2: "#b4c4ce", ombre: "#1c2a3c", iris: "#e6c860", ec: 0,
    derriere: barbe("M138 50.500C145.500 45 148.500 35 143 26C140.500 22.500 137 23 136 26", "#4c6074", 2.700) + barbe("M139 62C147 65 149.500 76 143 87", "#4c6074", 2.800) + barbe("M129 67C131.500 74 129 80 123.500 83M119 68.500C119.500 75 116.500 80 111 82", "#8a9ca8", 2.200),
    /* queue très fourchue, longue nageoire arrondie sous le ventre */
    nag: [["M29 46.500C20 40 11 28 0 19C3 30 8 41 15.500 50C8 59 3 70 0 81C11 72 20 60 29 53.500Z", [27, 50], [[4, 26], [9, 37], [15.500, 46], [15.500, 54], [9, 63], [4, 74]]],
      ["M100 34C99 21 91 11 80 9C84 17 83 27 84 36Z", [92, 33], [[83, 13], [88, 17], [93, 22], [97, 28]]],
      ["M52 42.500C50 33.500 43 30 35 32C39 35.500 39 41 41 45.500Z", [46, 42], [[38, 34], [43, 35], [47, 38]]],
      ["M80 65C77 76 66 80 55 76C47 72 42 64 39 55Z", [60, 61], [[44, 65], [51, 72], [59, 75.500], [67, 75], [74, 71]]],
      ["M104 69C103 78 97 82 89 82C92 77 92 73 93 69Z", [99, 70], [[92, 80], [96, 79], [100, 75]]]],
    motif: taches([[40, 48, 1.500], [49, 45, 1.700], [56, 50.500, 1.500], [62, 43, 1.900], [70, 48.500, 1.700], [76, 41, 1.900], [83, 47, 1.900], [90, 39.500, 1.700], [96, 46.500, 1.800], [78, 54, 1.300], [64, 55, 1.200], [101, 53, 1.300]], "#22303f", 0.68),
    reflet: "M68 39.500Q92 34.500 116 39.500", pect: ["M108 61C104 73 93 78 82 76C86 66 96 59 108 61Z", [106, 62], [[85, 74], [91, 75], [99, 71]]],
    oeil: [120.500, 47, 5.200], joue: [123.500, 57], bouche: bouche("M143.700 58.500Q133 66 118.500 61.500", "#26364a", 1.800),
  });

  const sandrevolga = () => poisson({
    C: "M138 52.500C133 42 115 31 90 30C65 29.500 44 39.500 27 45.500Q19.500 50 27 54.500C44 61 65 71 90 71.500C115 71.500 134 66 138.500 57.500Q139.200 55 138 52.500Z",
    dos: "#5a6450", flanc: "#c6cab4", ventre: "#fffdf2", n1: "#7f8668", n2: "#e2e4cc", ombre: "#2c3524", iris: "#d8dcc8", ec: 5,
    nag: [["M30 45.500C22 40 14 31 5 24C7 33 10 42 14.500 50C10 58 7 67 5 76C14 69 22 60 30 54.500Z", [28, 50], [[8, 29], [11, 38], [14.500, 46], [14.500, 54], [11, 62], [8, 71]]],
      ["M103 33L100 15L95 19L90 9L85 15L79 8L75 17L70 12L66 35Z", [86, 33], [[100, 16], [90, 10], [79, 9], [70, 13]]],
      ["M63 36C61 24 53 17 40 18C44 24 43 32 44 41Z", [54, 36], [[44, 20], [50, 21], [55, 25], [59, 30]]],
      ["M60 66C58 76 49 81 39 80C43 74 43 67 44 60Z", [52, 65], [[42, 78], [47, 77], [54, 72]]],
      ["M94 71C92 81 84 86 75 85C79 79 79 75 80 71Z", [87, 72], [[78, 83], [83, 82], [89, 77]]]],
    /* bandes plus nettes et plus longues que celles du sandre */
    motif: `<g fill="#39442f" opacity=".74">${[[38, 40, 6, 17], [49, 36, 7, 22], [60.500, 32, 7.500, 27], [72, 29, 8, 30], [83.500, 28, 8, 31], [95, 28, 8, 30]].map(([x, y, w, h]) => `<path d="M${x - w / 2} ${y}Q${x - w * 0.15} ${y + h * 0.5} ${x - 0.8} ${y + h}Q${x + w * 0.5} ${y + h * 0.55} ${x + w / 2} ${y}Z"/>`).join("")}</g>`,
    reflet: "M60 36.500Q86 31.500 110 38", pect: ["M103 61C99 72 88 77 77 75C81 65 91 59 103 61Z", [101, 62], [[80, 73], [86, 74], [93, 70]]],
    oeil: [115, 46.500, 6.600], joue: [118, 59.500], bouche: bouche("M138.700 56.500Q131 62 121 59", "#37402c", 1.600),
    devant: `<path d="${pics([[99.500, 29.500, 100, 16], [90, 28.500, 90, 10], [80, 28.500, 79, 9], [71.500, 30, 70, 13]])}" fill="#5c644a"/>` + taches([[95, 24, 1.200], [84.500, 21, 1.300], [75, 22, 1.200], [95, 28.500, 1.100], [84.500, 27, 1.200], [75, 28, 1.100], [50, 26, 1.100], [55, 30, 1.200], [50, 33, 1.100]], "#39442f", 0.6),
  });

  const tanchedoree = () => poisson({
    C: "M136 54C132 42 113 27 86 26C62 25.500 45 34.500 27 41Q20 50 27 59C45 65.500 62 76 86 76.500C112 76.500 132 68.500 136.500 58Q137 56 136 54Z",
    dos: "#d98a10", flanc: "#ffce3e", ventre: "#fff6c4", n1: "#eea028", n2: "#fff0ae", ombre: "#8a4a08", iris: "#c4342a", ec: 3.600,
    nag: [["M30 40.500C22 34 13 30 5 29Q9 50 5 71C13 70 22 66 30 59.500Z", [28, 50], [[8, 33], [10, 42], [10.500, 50], [10, 58], [8, 67]]],
      ["M92 28C93 14 82 6 69 7C61 8 59 13 62 20C63 24 63 27 63 31Z", [78, 29], [[64, 12], [70, 9], [78, 10], [85, 15]]],
      ["M62 72C63 82 57 89 48 90C41 89 40 80 44 67Z", [53, 70], [[44, 85], [49, 88], [55, 85], [60, 79]]],
      ["M96 75C97 86 90 92 81 92C74 91 74 84 78 75Z", [87, 76], [[78, 88], [83, 90], [89, 88], [94, 82]]]],
    motif: `<path d="M38 40Q72 28 102 38Q80 47 38 47Z" fill="#fff2a0" opacity=".3"/>`,
    /* grains noirs semés sans ordre */
    motif2: `<path d="${plume("M31 50Q66 47 103 50", 1.100, FUS)}" fill="#b0700c" opacity=".55"/>` + taches([[44, 43, 1.300], [53, 55, 1], [57, 38, 1.600, 1.200, 20], [66, 44, 1.100], [71, 33.500, 1.500], [75, 58, 1.100], [82, 41, 1.700, 1.300, -15], [90, 34, 1.200], [93, 48.500, 1.100], [63, 63, 0.900], [97, 41, 1]], "#4a2c0c", 0.68),
    reflet: "M58 34.500Q82 28 104 35", pect: ["M101 60C99 73 89 80 78 78C73 75 80 63 101 60Z", [99, 61], [[78, 75], [84, 77], [91, 72]]],
    oeil: [115, 46.500, 5.300], joue: [118.500, 58.500], jc: "#ff7a4a", barbes: barbe("M124 60C125.500 63.500 124.500 66.500 122 68.500", "#c07a14", 1.900), bouche: bouche("M136.300 57q-6 4 -12.500 1.800", "#7a3c0a", 1.700),
    devant: taches([[72, 14, 1.100], [80, 19, 1.200], [69, 21, 1], [120, 36.500, 1.100], [126, 42, 0.900], [14, 42, 1], [18, 56, 1.100]], "#4a2c0c", 0.55),
  });

  const spatule = () => poisson({
    /* un tiers du corps est une longue palette plate ; la bouche est dessous, sous l'œil */
    C: "M147 43.500C142 40.500 131 41.500 121 41.500C113 41 107 37 97 35.500C80 33 60 35 46 40L23 44.500Q15 48 23 51.500C44 58 62 68 86 69C99 69.500 108 67.500 112 63C114 60.500 114.300 57 113 54C122 53 133 54.500 142 53C149.500 51.500 151 46.500 147 43.500Z",
    levres: 0, dos: "#4a5a76", flanc: "#92a4bc", ventre: "#f4f6fa", n1: "#586a88", n2: "#b8c6d8", ombre: "#1f2c48", iris: "#d8dfe8", ec: 0, ouie: 0,
    nag: [["M28 43.500C18 36 8 24 -2 15C1 28 5 38 11 47C9 54 8 61 5 70C14 66 22 58 28 52.500Z", [25, 48], [[2, 21], [6, 30], [10.500, 40], [10.500, 52], [8, 64]]],
      ["M59 38C57 26 47 19 35 20C39 26 39 33 40 42Z", [50, 38], [[39, 23], [45, 24], [52, 29]]],
      ["M55 61C53 71 44 76 34 75C38 69 38 62 39 56Z", [47, 60], [[38, 73], [43, 72], [49, 67]]],
      ["M80 68C78 78 70 83 61 82C65 76 65 71 66 66Z", [73, 68], [[64, 80], [69, 79], [75, 74]]]],
    motif: `<path d="${plume("M30 48Q62 46.500 84 47", 1.200, FUS)}" fill="#33425e" opacity=".45"/>`,
    /* grande ouïe en pointe vers l'arrière, arête et petits points de la palette */
    motif2: `<path d="${plume("M99 42Q88 45 73 56Q88 57 97 66", 2.100, FUS)}" fill="#3c4c68" opacity=".6"/><path d="${plume("M99.500 44Q89 47 76.500 55.500", 1.700, FUS)}" fill="#fff" opacity=".35"/><path d="${plume("M109 47.500Q126 46.500 145 47.500", 2.200, FUS)}" fill="#fff" opacity=".45"/>` + taches([[121, 44.500, 0.800], [127, 44, 0.800], [133, 44, 0.800], [139, 44.300, 0.800], [124, 50.500, 0.800], [130, 50.800, 0.800], [136, 50.800, 0.800], [142, 50, 0.800], [94, 40, 0.800], [100, 40.500, 0.800], [88, 52, 0.800], [93, 55, 0.800], [85, 49, 0.800], [92, 49, 0.800]], "#2f3e5a", 0.5),
    reflet: "M56 40.500Q76 37 97 39", pect: ["M90 63C86 73 76 78 65 76C69 67 78 61 90 63Z", [88, 64], [[68, 74], [74, 75], [81, 71]]],
    oeil: [107, 48, 4.400], joue: [101.500, 57], bouche: bouche("M113.600 57.500Q107 65.500 97.500 61", "#2c3a56", 1.900, 0),
  });

  const losanges = (x0, x1, y0, y1, w, h, c, op, l) => { const R = []; for (let j = 0, y = y0; y < y1; j++, y += h / 2) for (let x = x0 + (j % 2) * w * 0.5; x < x1; x += w) R.push(`M${nb(x)} ${nb(y)}L${nb(x + w / 2)} ${nb(y + h / 2)}L${nb(x + w)} ${nb(y)}`); return `<path d="${R.join("")}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linejoin="round" opacity="${op}"/>`; };
  const lepisoste = () => poisson({
    C: "M146 49.300C137 47.500 127 47 118 43.500C107 38 86 36 62 38C46 39.500 36 42.500 27 45.500Q20 50 27 54.500C37 57.500 48 60.500 62 61.500C86 63 106 62.500 118 58C127 55.500 137 55.500 146 54.300Q147.800 52 146 49.300Z",
    levres: 0, dos: "#56642e", flanc: "#a9ac66", ventre: "#fbf6d2", n1: "#7a7a38", n2: "#d2c888", ombre: "#2c3010", iris: "#e8b83a", ec: 0, oh: 0.780,
    /* nageoires du dos et du ventre tout à l'arrière, queue ronde */
    nag: [["M30 45C23 39 15 35 8 36Q-1 50 8 64C15 65 23 61 30 55Z", [28, 50], [[8, 39], [4, 45], [3.500, 51], [5, 57], [9, 62]]],
      ["M54 40C54 28 47 20 36 19C32 25 34 34 37 43Z", [46, 40], [[37, 22], [43, 23], [48, 28], [51, 33]]],
      ["M57 60C57 72 50 80 39 81C35 75 37 66 40 57Z", [48, 60], [[40, 78], [46, 77], [51, 72], [54, 67]]],
      ["M88 62C87 71 81 75 73 75C76 70 76 66 77 61Z", [82, 62], [[76, 73], [80, 72], [84, 68]]]],
    motif: losanges(24, 93, 33, 66, 6, 7, "#fffbd0", 0.5, 0.900) + losanges(24.300, 93, 33.800, 66, 6, 7, "#3c4418", 0.5, 0.700),
    motif2: taches([[34, 48, 1.900, 1.500], [42, 45, 2, 1.600], [45, 53, 1.800, 1.400], [53, 48, 2.200, 1.700], [61, 43.500, 2, 1.500], [65, 52, 2, 1.500], [74, 46, 2.200, 1.600], [84, 42.500, 1.900, 1.300], [87, 50, 1.900, 1.400], [96, 45, 1.700, 1.200]], "#2f3614", 0.62) + taches([[118, 47, 1.200, 0.900], [126, 49, 1.200, 0.800], [134, 50, 1, 0.700]], "#2f3614", 0.5),
    reflet: "M60 41.500Q84 38.500 106 42", pect: ["M99 56C95 66 86 70 76 68.500C80 60.500 88 55 99 56Z", [97, 57], [[79, 66.500], [84, 67.500], [91, 63.500]]],
    oeil: [110, 46.500, 5], joue: [113, 55], jc: "#ff9a7a",
    bouche: bouche("M146.900 52.300Q132 52.600 118.500 53.500", "#3a4016", 1.400) + `<path d="${[141.500, 137.500, 133.500, 129.500, 125.500].map((x, i) => `M${x - 0.900} ${nb(52.300 + i * 0.150)}L${x + 0.100} ${nb(54.300 + i * 0.150)}L${x + 1} ${nb(52.300 + i * 0.150)}Z`).join("")}" fill="#fff"/><circle cx="142.500" cy="50.200" r=".7" fill="#2f3614" opacity=".7"/>`,
    devant: taches([[43, 27, 1.500], [47, 33, 1.500], [40, 34, 1.400], [45, 67, 1.500], [49, 72, 1.500], [43, 74, 1.400], [12, 42, 1.500], [9, 50, 1.500], [13, 57, 1.500], [19, 46, 1.400], [19, 54, 1.400]], "#2f3614", 0.6),
  });

  const brochettigre = () => poisson({
    C: "M146 51.500C140 44.500 128 42.500 117 38.500C102 32 80 31.500 60 35C46 37.500 34 42.500 25 45.500Q17 50.500 25 55.500C34 59 47 64.500 63 67.500C84 70.500 106 68.500 120 62.500C130 58.500 142 58.500 146 55Q147.500 53 146 51.500Z",
    dos: "#4f7034", flanc: "#c2c86e", ventre: "#fffbe0", n1: "#d2602a", n2: "#ffb878", ombre: "#3a3a10", iris: "#f0bc3a", ec: 4.200,
    nag: [["M29 45.500C21 40 13 31 5 24C-1 30 6 42 11 50.500C5 59 -1 71 5 77C13 70 21 61 29 55.500Z", [27, 50.500], [[5, 29], [7, 37], [11, 46], [11, 55], [7, 64], [5, 72]]],
      ["M66 36C64 24 53 16 39 17C42 25 41 32 42 41Z", [56, 37], [[42, 20], [48, 20], [55, 23], [61, 28]]],
      ["M64 67C61 78 50 84 38 83C42 76 41 68 42 61Z", [55, 65], [[42, 81], [48, 80], [54, 77], [60, 72]]],
      ["M93 68C91 77 84 81 76 81C79 76 79 72 80 68Z", [87, 69], [[79, 79], [84, 78], [89, 74]]]],
    /* bandes sombres, coupées par endroits, du dos vers le ventre */
    motif: `<g fill="#33501f" opacity=".82">${[[34, 41, 4, 15], [43, 38, 4.500, 20], [52.500, 35, 5, 25], [62.500, 33, 5, 28], [72.500, 31, 5, 30], [82.500, 31, 5, 30], [92, 32, 5, 28], [101, 33, 4.500, 23]].map(([x, y, w, h], i) => `<path d="M${x - w / 2} ${y}Q${x - w * 0.7} ${y + h * 0.45} ${x - 4} ${y + h}Q${x + w * 0.35} ${y + h * 0.6} ${x + w / 2} ${y}Z"/>` + (i % 2 && i < 7 ? `<ellipse cx="${x + 2.600}" cy="${nb(y + h * 0.88)}" rx="1.100" ry="2.300" transform="rotate(14 ${x + 2.600} ${nb(y + h * 0.88)})"/>` : "")).join("")}</g>`,
    reflet: "M46 40Q76 33.500 104 37", pect: ["M106 58C101 69 92 73 83 72C86 63 95 57 106 58Z", [104, 59], [[86, 70], [91, 71], [97, 68]]],
    oeil: [114.500, 46.500, 5.400], joue: [120.500, 57.500], bouche: bouche("M147 53.500Q135 56.500 123.500 53", "#2f4319", 1.600) + `<path d="M140 55l1.200 2.700 1.300 -3M133.500 55.600l1.100 2.400 1.300 -2.500" fill="#fff"/><circle cx="139.500" cy="48.500" r=".9" fill="#2f4319" opacity=".7"/>`,
    devant: taches([[124, 45, 1.700, 1.100, 15], [131, 47.500, 1.500, 1, 12]], "#33501f", 0.6) + taches([[49, 25, 1.500], [55, 29, 1.500], [48, 32, 1.400], [49, 73, 1.500], [55, 72, 1.400], [47, 77, 1.300], [10, 36, 1.400], [15, 43, 1.400], [15, 58, 1.400], [10, 65, 1.400]], "#8a3414", 0.6),
  });

  const sockeye = () => poisson({
    /* mâle au moment du frai : bosse, mâchoires crochues, corps rouge et tête verte */
    C: "M147.500 56C146 49.500 138 47 128 42.500C117 36 106 25.500 89 25.500C66 26 44 39 27 45.500Q19.500 50 27 54.500C44 61 64 71.500 90 72C112 72.500 131 70.500 140 66Q145.500 63.500 144.500 59.800C146.500 60.500 148.600 59.500 147.500 56Z",
    levres: 0, dos: "#a3122e", flanc: "#ee3a46", ventre: "#ff8c74", n1: "#b01c38", n2: "#f58a80", ombre: "#5a0a24", iris: "#f0c24a", ec: 4.600,
    nag: [["M30 45.500C22 39 13 30 4 23C6 32 8.500 41 11.500 50C8.500 59 6 68 4 77C13 70 22 61 30 54.500Z", [28, 50], [[7, 28], [9.500, 38], [12, 46], [12, 54], [9.500, 62], [7, 72]], "#5a5a48", "#c06a58"],
      ["M92 27C91 14 81 6 67 6C71 14 70 22 71 30Z", [82, 27], [[71, 9], [77, 10], [83, 13], [88, 19]]],
      ["M50 37.500C49 30.500 43 26.500 36 27.500C39 31.500 39 36.500 40 40.500Z", [45, 38], [[38, 29.500], [43, 31.500]]],
      ["M60 67C58 77 49 83 39 82C42 75 42 69 44 61Z", [52, 65], [[42, 80], [47, 79], [53, 74]]],
      ["M93 72C91 83 83 88 74 87C78 81 78 77 79 72Z", [86, 73], [[77, 85], [82, 84], [88, 79]]]],
    motif: `<defs>${lg("lc905h", [[0, "#2c5238"], [0.5, "#5f9060"], [0.85, "#c8d6a4"]])}</defs><path d="M111 24L109 36Q101 53 112 68L113 80H154V24Z" fill="url(#lc905h)"/>`,
    reflet: "M58 35Q80 28 103 33.500", pect: ["M104 61C100 72 89 77 78 75C82 65 92 59 104 61Z", [102, 62], [[81, 73], [87, 74], [94, 70]]],
    oeil: [120, 48, 5.500], joue: [122, 59], bouche: bouche("M144.800 59.600Q134.500 65 122.500 61", "#1f3a28", 1.800) + `<path d="M138.500 62.100l-1.100 2.700 -1.500 -2.100zM132 63l-1 2.300 -1.400 -2z" fill="#fff"/><circle cx="138" cy="51" r=".9" fill="#1f3a28" opacity=".7"/>`,
  });

  const Cgymnote = "M146.500 49.500C144 39.500 131 33 113 33.500C94 34 81 42.500 64 44C44 45.500 26 37 5 36.500Q1.500 37.500 4 39.500C22 43.500 36 55 60 58.500C82 61.500 98 64 114 66C131 67.500 144 63.500 147 55.500Q147.700 52.500 146.500 49.500Z", vGym = voile(Cgymnote, 7, 100, 8.500, 4);
  const gymnote = () => poisson({
    C: Cgymnote,
    dos: "#34363f", flanc: "#6a6660", ventre: "#ffb648", n1: "#5a5650", n2: "#b8a684", ombre: "#1a1a24", iris: "#ffe04a", ec: 0, oh: 0.900, lueur: "#ffe84a",
    /* pas de nageoire sur le dos : une seule, très longue, sous le ventre */
    nag: [[vGym[0], [60, 58], [[58, 60], [60, 66], [62, 60]], null, null, { av: 1, sr: 1, nf: 1 }]],
    /* ligne de petits points électriques et deux éclairs doux */
    motif2: taches([[30, 44.500, 0.900], [38, 47.500, 0.900], [46, 49.500, 1], [54, 50.500, 1], [62, 50.500, 1.100], [70, 49.500, 1.100], [78, 47.800, 1.200], [86, 46, 1.200], [94, 44.500, 1.200], [102, 44, 1.200]], "#ffe95a", 0.95),
    reflet: "M84 40.500Q100 36.500 120 37.500", pect: ["M109 52C104 61.500 95 64.500 86 62.500C89.500 55.500 98 50.500 109 52Z", [107, 53], [[89, 61], [94, 62], [100.500, 59]]], p1: "#57504a", p2: "#d2b98a",
    oeil: [124.500, 44.500, 4.600], joue: [128, 55], jc: "#ff7a5a", bouche: bouche("M147.300 54Q137.500 61.500 123.500 57", "#2a2226", 1.800),
    devant: `<path d="${plume(vGym[1], 0.800, FUS)}" fill="#fff" opacity=".4"/>` + eclats([[24, 26, 4], [52, 32, 3], [88, 24, 4.500], [140, 27, 3.500], [70, 80, 4], [120, 79, 3.500]], "#fff2a0"),
  });

  /* ---------- lot 6 : les derniers vrais, puis les premiers inventés (mêmes couleurs et même allure qu'avant) ---------- */
  const haut = (C, x) => contour(C).reduce((m, p) => (Math.abs(p[0] - x) < 0.8 && p[1] < m ? p[1] : m), 99);

  const truiteleo = () => poisson({
    C: "M140 52.500C135 41.500 115 31.500 88 30.500C62 30 42 38.500 26 45Q18.500 50 26 55C42 61.500 62 71 88 71.500C115 71.500 136 65.500 140.500 57Q141 54.500 140 52.500Z",
    dos: "#a8742e", flanc: "#ecc67c", ventre: "#fff8e2", n1: "#e0742c", n2: "#ffc88a", ombre: "#5a3410", iris: "#d88a2a", ec: 4.400,
    nag: [["M29 45C21 39 13 31 4 25C6 34 8.500 42 11 50C8.500 58 6 66 4 75C13 69 21 61 29 55Z", [27, 50], [[7, 30], [9.500, 39], [11.500, 46], [11.500, 54], [9.500, 61], [7, 70]]],
      ["M92 32C90 19 79 11 66 11C69 19 68 27 69 34Z", [82, 33], [[69, 14], [75, 15], [82, 18], [88, 24]]],
      ["M48 38.500C47 31.500 41 27.500 34 28.500C37 32.500 37 37.500 38 41.500Z", [43, 39], [[36, 30.500], [41, 32.500]]],
      ["M59 66C57 76 48 82 38 81C41 74 41 67 43 60.500Z", [51, 64], [[41, 79], [46, 78], [52, 73]]],
      ["M91 71C89 81 81 86 72 85C76 79 76 75 77 71Z", [84, 72], [[75, 83], [80, 82], [86, 77]]]],
    motif: `<path d="${plume("M24 51Q66 49 122 54", 7, FUS)}" fill="#ff8a86" opacity=".4"/>`,
    /* rosettes de léopard : deux arcs bruns autour d'un coeur plus chaud */
    motif2: [[37, 47, 0.700], [46, 43, 0.850], [47, 52, 0.750], [56, 47.500, 0.950], [57, 38, 0.850], [58, 57, 0.750], [67, 42, 1], [68, 52, 0.950], [76, 35.500, 0.850], [79, 46.500, 1.050], [78, 57.500, 0.800], [89, 40, 1], [90, 52, 0.950], [99, 46.500, 0.900], [98, 36, 0.750]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) rotate(${(i * 67) % 180}) scale(${s})"><ellipse rx="2.300" ry="1.900" fill="#c47a30" opacity=".6"/><path d="${plume("M-3 .8C-3.400 -2.600 .6 -3.900 2.600 -1.900", 1.700, FUS)}${plume("M3.100 .2C3 3 -.4 3.700 -2 2.500", 1.700, FUS)}" fill="#46280f" opacity=".85"/></g>`).join(""),
    reflet: "M56 36.500Q84 31.500 111 37.500", pect: ["M105 61C100 72 90 77 79 75C83 65 93 59 105 61Z", [103, 62], [[82, 73], [88, 74], [96, 70]]],
    oeil: [117, 46.500, 5.700], joue: [119, 58.500], bouche: bouche("M140.700 55.800Q132.500 62.500 120.500 57.500", "#5a3014", 1.700),
    devant: taches([[110, 35, 1.300], [121, 38.500, 1.200], [127, 43, 1.100], [73, 19, 1.200], [79, 23, 1.300], [85, 25, 1.200], [75, 27, 1.200]], "#46280f", 0.65),
  });

  const arapaima = () => poisson({
    C: "M146 46.500C140 42 130 41 118 38.500C100 34 78 33.500 58 37.500C44 40 34 43.500 26 46Q19 50 26 54.500C36 58 50 64 66 66C88 68.500 108 67 124 62C136 58.500 145 55.500 146.800 51.500Q147.500 48.800 146 46.500Z",
    dos: "#3e5248", flanc: "#8b9b80", ventre: "#f2ecd0", n1: "#a81e30", n2: "#f0685c", ombre: "#2a1a1e", iris: "#e8a83a", ec: 9, lueur: "#ff9a6a",
    /* longues nageoires rouges tout à l'arrière, petite queue ronde */
    nag: [["M30 45.500C24 40 17 37 9 38Q1 50 9 63C17 64 24 60 30 55Z", [28, 50], [[9, 41], [6, 46.500], [5.500, 52], [7, 57], [10, 61]]],
      ["M72 36C70 25 58 18 41 19C31 21 28 31 32 45Z", [53, 40], [[33, 27], [40, 22], [48, 22], [56, 24], [63, 28], [68, 33]], null, null, { nf: 1 }],
      ["M72 65C70 77 58 83 41 82C31 80 28 69 32 55Z", [53, 61], [[33, 74], [40, 79], [48, 80], [56, 78], [63, 74], [68, 69]], null, null, { nf: 1 }],
      ["M94 66C93 75 87 79 78 79C81 74 82 70 83 66Z", [88, 67], [[81, 77], [86, 76], [90, 72]]]],
    motif: `<defs>${lg("lc906a", [[0, "#c41f32"], [0.550, "#d63a40", 0.850], [1, "#d63a40", 0]], 1, 0)}</defs><path d="M10 30H96V72H10Z" fill="url(#lc906a)"/>`,
    motif2: `<path d="${[[92, 41], [84, 45], [95, 49], [86, 53], [77, 41], [75, 57], [94, 57], [68, 49], [79, 49]].map(([x, y]) => plume(`M${x} ${y - 2.600}Q${x - 3.400} ${y} ${x} ${y + 2.600}`, 1.500, FUS)).join("")}" fill="#c41f32" opacity=".5"/>`,
    reflet: "M60 41.500Q86 37.500 112 41.500", pect: ["M106 59C102 69 92 74 81 72C85 63 95 57 106 59Z", [104, 60], [[84, 70], [90, 71], [97, 67]]], p1: "#54685a", p2: "#c08a74",
    oeil: [121, 47, 5], joue: [123, 57], bouche: bouche("M147.200 49.500Q139 57.500 126 55", "#26332c", 1.700),
    devant: eclats([[14, 20, 4], [100, 18, 4.500], [130, 25, 3.200], [112, 82, 3.600]], "#ffd0a8"),
  });

  const lampe = (x, y, r) => `<defs><radialGradient id="lc907r"><stop offset=".2" stop-color="#7ff4ff" stop-opacity=".75"/><stop offset="1" stop-color="#7ff4ff" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${nb(r * 3.600)}" fill="url(#lc907r)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#a8fbff"/><circle cx="${nb(x - r * 0.3)}" cy="${nb(y - r * 0.3)}" r="${nb(r * 0.4)}" fill="#fff"/>`;
  const epineV = (...a) => epine(...a).replace(/#e4f4f2/, "#7a58c4").replace(/#3a707c/, "#3a2470");
  const lanterne = () => poisson({
    C: "M131 58C130 41 114 25 88 24C62 23.500 44 36 30 44.500Q23 50 30 55.500C42 65.500 60 81 88 82C114 82.500 130 75 131.500 63.500Q131.700 60.500 131 58Z",
    dos: "#221c4c", flanc: "#493c92", ventre: "#9c84dc", n1: "#4a2f94", n2: "#9a78e0", ombre: "#100a30", iris: "#6ef0ff", ec: 0, lueur: "#7fc4ff",
    derriere: [[58, 33, 48, 17], [68, 29, 60, 11], [79, 27, 73, 8], [90, 27, 86, 9]].map((a) => epineV(...a, 3)).join("") + `<path d="${plume("M103 31C102 15 112 5 123 6.500Q130 8 131.500 14", 3, (t) => 1 - 0.55 * t)}" fill="#6a4cb4"/>` + lampe(132, 18, 4.200),
    nag: [["M32 44C25 37 17 33 8 33Q-1 50 8 67C17 67 25 63 32 56Z", [30, 50], [[8, 37], [5, 44], [4.500, 50.500], [5.500, 57], [9, 63]]],
      ["M72 77C70 87 62 92 52 91C46 85 46 77 48 67Z", [60, 75], [[50, 84], [54, 88], [60, 88], [66, 84]]]],
    motif2: taches([[42, 49, 1.200], [51, 43, 1.500], [54, 55, 1.400], [63, 37, 1.700], [66, 49, 1.700], [67, 63, 1.500], [78, 42, 1.900], [80, 56, 1.700], [90, 35, 1.700], [92, 49, 1.700]], "#7ff4ff", 0.24).replace(/r([xy])="([\d.]+)"/g, (_, a, v) => `r${a}="${nb(v * 1.900)}"`) + taches([[42, 49, 1.200], [51, 43, 1.500], [54, 55, 1.400], [63, 37, 1.700], [66, 49, 1.700], [67, 63, 1.500], [78, 42, 1.900], [80, 56, 1.700], [90, 35, 1.700], [92, 49, 1.700]], "#8ff6ff", 0.95),
    reflet: "M58 35Q80 27.500 102 35", pect: ["M93 65C89 76 79 81 68 79C72 69 81 63 93 65Z", [91, 66], [[71, 77], [77, 78], [84, 74]]], p1: "#5a3cae", p2: "#b89af0",
    oeil: [111, 46, 7.200], joue: [104, 60.500], jc: "#ff8ac0", bouche: bouche("M131.700 62Q121 74 104.500 68", "#150e34", 2.200) + `<path d="M127 65.800l-1.900 4 -1.700 -2.300zM120.500 69l-1.300 4 -2 -3zM113 69.800l-.7 3.600 -2.100 -3.500z" fill="#fff"/>`,
    devant: eclats([[20, 18, 4], [140, 38, 3.200], [38, 86, 3.200]], "#cfe4ff"),
  });

  const danio = () => poisson({
    C: "M134 50.500C128 42 111 35.500 90 35.500C67 35.500 46 43 28 46.500Q22 50 28 53.500C46 57.500 66 66.500 90 67C112 67 129 61 134.500 54.500Q135.300 52.500 134 50.500Z",
    dos: "#8a7a3a", flanc: "#f4dc8c", ventre: "#fffdf0", n1: "#c8b45c", n2: "#f8edbc", ombre: "#2c2c4a", iris: "#f0cf5a", ec: 0,
    nag: [["M31 46.500C23 41 14 33 5 27C7 35 10 43 14.500 50C10 57 7 65 5 73C14 67 23 59 31 53.500Z", [29, 50], [[8, 32], [11, 40], [14.500, 47], [14.500, 53], [11, 60], [8, 68]]],
      ["M77 37.500C75 27 66 21 54 21C58 27 58 33 59 41Z", [68, 39], [[57, 23], [63, 24], [68, 27], [72, 32]]],
      ["M76 65C73 75 60 81 44 78C44 71 43 64 43 56Z", [59, 62], [[46, 75], [53, 76.500], [60, 75.500], [67, 72]]],
      ["M97 66.500C96 74 91 77 84 77C86 73 87 70 87 66.500Z", [92, 67], [[86, 75], [90, 74], [94, 71]]]],
    /* ses rayures bleues, de la tête jusque dans la queue */
    motif: [[47.300, 40, 2.700], [48.700, 46, 3.300], [50, 52, 3.500], [51.700, 58, 2.900], [53, 63, 1.900]].map(([a, b, w]) => `<path d="${plume(`M${26} ${a}Q66 ${nb(b - 0.8)} 113 ${nb(b + (b < 50 ? 1 : -0.500))}`, w, FUS)}" fill="#27408f" opacity=".9"/>`).join(""),
    reflet: "M66 40.500Q88 36.500 108 40.500", pect: ["M103 57C99 66 91 70 82 68C86 60 93 55 103 57Z", [101, 58], [[85, 66], [90, 67], [96, 64]]],
    oeil: [115.500, 47.500, 6.200], joue: [118, 58.500], barbes: barbe("M128 58.500C130 62.500 129 66.500 126 69", "#a8923e", 1.700), bouche: bouche("M135 53.500q-5 4 -11.500 1.500", "#3a3a52"),
    devant: `<path d="${plume("M29 48.500Q20 45 11 35.500M29 50Q22 50 15 47.500M29 51.500Q20 55 11 64.500M72 69Q60 72.500 46 70M66 74.500Q57 77 46.500 74.800", 1.700, FUS)}" fill="#27408f" opacity=".75"/>`,
  });

  const barbeauflamme = () => poisson({
    C: "M139 54.500C135 43.500 115 31.500 89 30.500C63 30 44 39.500 27 45.500Q19.500 50 27 54.500C44 60.500 63 70 90 70.500C114 70.500 132 67.500 139 60Q140.200 57.500 139 54.500Z",
    dos: "#a83a14", flanc: "#f79a3c", ventre: "#fff0c0", n1: "#d62a1a", n2: "#ffd24e", ombre: "#6a1e0a", iris: "#ffd04a", ec: 6,
    /* nageoires en langues de feu */
    nag: [["M30 45.500C23 38 16 27 5 18C8 27 9 33 6.500 39C4 37.500 2 36.500 -1 36C3 42 5.500 47 5 50C5.500 53 3 58 -1 64C2 63.500 4 62.500 6.500 61C9 67 8 73 5 82C16 73 23 62 30 54.500Z", [28, 50], [[7, 23], [9, 34], [6, 43], [6, 57], [9, 66], [7, 77]]],
      ["M95 32C96 19 89 10 77 3C79 10 76 14 70 10C71 17 68 20 61 18C65 25 65 30 66 36Z", [82, 33], [[65, 20], [72, 14], [78, 8], [85, 14], [91, 23]]],
      ["M60 66C60 76 53 83 43 87C44 81 42 79 37 79C41 73 43 67 44 60Z", [52, 64], [[40, 77], [45, 82], [51, 78], [56, 72]]],
      ["M95 70C95 79 88 86 79 90C80 84 78 82 73 82C77 77 79 74 80 69Z", [88, 71], [[76, 81], [80, 86], [86, 82], [91, 76]]]],
    motif: `<path d="M20 50C34 40 50 41 72 36C64 42 66 44 86 42C76 47 76 49 98 49.500C80 52 78 54 88 58C72 55 68 57 72 62C58 57 38 60 20 50Z" fill="#e2381c" opacity=".5"/><path d="M22 50C38 45 48 46 62 43.500C58 47 60 48.500 74 49.500C60 51 58 53 62 55.500C50 53 36 55 22 50Z" fill="#ffd860" opacity=".6"/>`,
    reflet: "M58 37Q84 32 110 38.500", pect: ["M104 62C100 73 89 78 78 76C82 66 92 60 104 62Z", [102, 63], [[81, 74], [87, 75], [94, 71]]],
    oeil: [117, 47.500, 5.700], joue: [119, 59.500], jc: "#ff5a4a", barbes: barbe("M133.500 62C136.500 66 136 71.500 132.500 75M127 62.500C128 67 126 70.500 122.500 72.500", "#c4521c", 2.200), bouche: bouche("M139.600 58.500Q132 64 122 60.500", "#6a1e0a", 1.700),
  });

  const Carow = "M142 38C138.500 34 130 33.500 118 33.500C88 33.500 50 39 26 45Q19.500 49 26 53C46 60 72 69 98 69C120 68.500 134 59.500 141.500 44Q143.500 40.500 142 38Z";
  /* nageoire basse et longue du dos : même idée que voile(), côté dos */
  const voileD = (C, xa, xb, prof) => { const H = [], B = []; for (let x = xa; x <= xb; x += 2) { const t = (x - xa) / (xb - xa), y = haut(C, x), h = prof * Math.sin(Math.PI * t ** 0.7) ** 0.6; H.push([x, y + 1.500]); B.push([x - h * 0.4, y - h]); } const L = (A) => A.map(([x, y]) => `${nb(x)} ${nb(y)}`).join("L"); return [`M${L([H[0], ...B, H[H.length - 1]])}Z`, B.slice(1, -3).filter((_, i) => i % 2 === 0).map(([x, y]) => `M${nb(x + 3)} ${nb(haut(C, x + 3) - 1)}Q${nb(x + 2)} ${nb((y + haut(C, x + 3)) / 2)} ${nb(x + 0.600)} ${nb(y + 1.200)}`).join("")]; };
  const vAr = voileD(Carow, 32, 76, 10), vAv = voile(Carow, 30, 90, 11, 4);
  const arowana = () => poisson({
    C: Carow,
    dos: "#8096a6", flanc: "#dfe9ee", ventre: "#ffffff", n1: "#8fa4b4", n2: "#e6e4ee", ombre: "#2c3c58", iris: "#f0d070", ec: 9,
    derriere: barbe("M140.500 43C145 42 148.500 37 148 30", "#8a9cac", 2.100) + barbe("M138 48C143.500 49 148 46 149 41", "#a4b4c0", 1.900),
    nag: [["M29 45C23 40 17 36 10 36Q3 49 10 62C17 62 23 58 29 53Z", [27, 49], [[10, 39.500], [7.500, 45], [7, 50], [8, 55], [11, 59.500]]],
      [vAr[0], [55, 36], [[52, 36], [54, 30], [56, 36]], null, null, { av: -1, sr: 1, nf: 1 }], [vAv[0], [60, 66], [[58, 66], [60, 74], [62, 66]], null, null, { av: 1, sr: 1, nf: 1 }]],
    motif: `<path d="${plume("M28 50Q66 50 106 52", 11, FUS)}" fill="#f2c4dc" opacity=".35"/><path d="${plume("M30 45Q66 40 106 40", 6, FUS)}" fill="#8fd0e8" opacity=".3"/>`,
    reflet: "M62 40Q86 36 110 37", pect: ["M106 61C101 74 88 81 73 80C79 69 91 59 106 61Z", [104, 62], [[76, 78.500], [84, 78], [94, 72]]],
    oeil: [121, 43.500, 5.800], joue: [116, 55.500], ouie: 1, bouche: bouche("M142.800 41.500Q135.500 54.500 122.500 53.500", "#35475a", 1.700),
    devant: `<path d="${plume(vAr[1] + vAv[1], 0.900, FUS)}" fill="#fff" opacity=".6"/>`,
  });

  const rasbora = () => poisson({
    C: "M132 50.500C124 40 108 28 86 27C64 27 46 40.500 29 46Q23 50 29 54C46 60 62 73 86 74C108 74 126 65 132.500 55.500Q133.500 52.800 132 50.500Z",
    dos: "#b04a2c", flanc: "#f5a07c", ventre: "#fff0e4", n1: "#d8482e", n2: "#ffc09a", ombre: "#5a1e24", iris: "#f4dc9a", ec: 5,
    nag: [["M32 46C24 40 15 31 6 25C8 34 11 42 15.500 50C11 58 8 66 6 75C15 69 24 60 32 54Z", [30, 50], [[9, 30], [12, 39], [15.500, 46], [15.500, 54], [12, 61], [9, 70]]],
      ["M84 29C82 17 72 10 59 11C63 18 62 25 63 33Z", [74, 30], [[63, 13], [69, 14], [75, 18], [79, 23]]],
      ["M66 71C63 81 54 86 44 84C46 76 45 67 44 58Z", [55, 66], [[47, 82], [53, 81], [59, 77]]],
      ["M94 73C93 81 87 85 80 85C82 80 83 77 83 73Z", [88, 74], [[82, 83], [87, 81], [91, 77]]]],
    /* le grand triangle noir de l'arlequin */
    motif: `<path d="M80 40Q90 42 88 54Q86 66 76 75Q66 60 28 51Q26 50 28 49Q56 46 80 40Z" fill="#ffd2a0" opacity=".55"/>`,
    motif2: `<path d="M79 43Q87 44.500 85 54.500Q83 64 74.500 71.500Q63 58 29 50.800Q27.500 50 29 49.400Q56 48 79 43Z" fill="#1e1c34" opacity=".9"/><path d="${plume("M46 50.500Q64 49.500 80 47", 2.200, FUS)}" fill="#6a78c8" opacity=".55"/>`,
    reflet: "M62 36Q82 30.500 101 36.500", pect: ["M100 60C97 70 88 74 79 72C82 64 90 58 100 60Z", [98, 61], [[82, 70], [87, 71], [93, 67]]],
    oeil: [112, 47, 6.700], joue: [115, 59.500], jc: "#ff5a5a", bouche: bouche("M132.700 54q-5 3.800 -10.500 2", "#6a2418"),
  });

  const Cetoile = "M149 47.500C138 45.800 128 44.500 118 40.500C102 34.500 78 35.500 54 41L22 45Q14 48 22 51.500C44 57.500 70 65 96 65C108 65 115 63.500 119.500 61C123.500 60.600 127.500 59.200 127.900 56.800Q128 55.800 127.200 55.200C134 54.200 142 52.200 149 50Q150.500 48.700 149 47.500Z";
  const esturgeonet = () => poisson({
    /* museau très long et fin, dos sombre, plaques claires en étoiles */
    C: Cetoile,
    levres: 0, dos: "#1f2c50", flanc: "#4a6496", ventre: "#f8f4ee", n1: "#34508a", n2: "#8fb4e4", ombre: "#141c44", iris: "#ffd870", ec: 0, lueur: "#8fa8ff",
    derriere: [[58, 0.900, -7], [68, 1, -5], [78, 1.100, -2], [88.500, 1.100, 2], [98, 1, 7]].map(([x, s, r]) => plaque(x, nb(haut(Cetoile, x) - 1.800 * s), s, r)).join("") + barbe("M136 51.500C137.500 56 136.500 60 133.500 63M132.500 53C133.500 57.500 132 61 129.500 63", "#7088b8", 1.900),
    nag: [["M28 44C18 37 8 25 -2 17C1 29 5 39 12 47C10 53 9 59 5 67C14 64 22 58 28 52Z", [25, 48], [[2, 23], [6, 31], [11, 40], [12, 50], [9, 61]]],
      ["M54 41C52 30 42 24 30 25C34 31 34 37 35 43Z", [46, 41], [[34, 28], [40, 29], [47, 33]]],
      ["M54 60C52 70 44 75 34 74C38 68 38 61 39 56Z", [47, 59], [[38, 72], [43, 71], [49, 66]]],
      ["M80 64C78 73 71 77 62 77C65 71 66 67 67 63Z", [74, 64], [[65, 75], [70, 74], [76, 69]]]],
    motif2: eclats([[31, 48.500, 2.600], [39, 49, 3], [48, 49.300, 3.400], [58, 49.600, 3.700], [68.500, 49.800, 3.900], [79, 50, 3.900], [89, 50, 3.500]], "#f2f6ff") + eclats([[44, 44.500, 1.500], [54, 43.500, 1.700], [64, 42, 1.800], [74, 41.500, 1.800], [84, 41.500, 1.800], [94, 43, 1.700], [53, 55, 1.500], [64, 57, 1.700], [75, 58, 1.700], [87, 57.500, 1.600]], "#c4d4ff"),
    reflet: "M60 42.500Q82 38 102 41", pect: ["M99 59C95 70 85 75 74 73C78 64 88 57 99 59Z", [97, 60], [[77, 71], [83, 72], [91, 68]]],
    oeil: [108.500, 47, 5], joue: [112, 57], jc: "#ff9fa8", bouche: bouche("M127.700 55.900Q121.500 60.300 114.400 56.600", "#18224a", 1.700, 0) + `<circle cx="131" cy="47.200" r=".8" fill="#18224a" opacity=".7"/>`,
    devant: eclats([[18, 82, 3.500], [84, 16, 4.500], [122, 24, 3.500], [112, 82, 4]], "#e4ecff"),
  });

  /* ---- les inventés ---- */
  const mousseur = () => poisson({
    C: "M137 53C133 43 114 33 89 32C64 31.500 44 40 27 46Q20 50 27 54C44 60 64 69 89 69.500C114 69.500 132 64.500 137.500 57Q138 55 137 53Z",
    dos: "#5f8064", flanc: "#a3aed0", ventre: "#f4f8ec", n1: "#a4bccc", n2: "#eef6fa", ombre: "#2a3450", iris: "#8ec4e8", ec: 5.200,
    nag: [["M30 46C22 40 13 31 4 25C6 34 9 42 14 50C9 58 6 66 4 75C13 69 22 60 30 54Z", [28, 50], [[7, 30], [10, 39], [14, 46], [14, 54], [10, 61], [7, 70]]],
      ["M95 34C94 21 84 13 71 13C64 14 59 19 56 26C60 28 62 32 62 36Z", [80, 34], [[60, 23], [66, 18], [73, 16], [81, 18], [88, 24]]],
      ["M60 65C59 75 51 81 41 80C44 74 43 67 45 60Z", [53, 64], [[44, 78], [49, 77], [55, 71]]],
      ["M94 69.500C93 79 85 84 76 83C79 78 80 74 80 69.500Z", [87, 71], [[79, 81], [84, 80], [89, 75]]]],
    /* le dos vert, et une écume de petites bulles qui le borde */
    motif: `<path d="M20 47Q66 43.500 101 45Q101 37 107 28H20Z" fill="#5f8064" opacity=".7"/>`,
    motif2: [[34, 47.500, 1.100], [42, 46.300, 1.500], [50, 46.300, 1.200], [57, 45, 1.800], [65, 45.600, 1.300], [72.500, 44.200, 1.900], [80, 45.400, 1.400], [87, 44.200, 1.900], [95, 45.600, 1.400], [100.500, 44.700, 1.500]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".7"/><circle cx="${nb(x - r * 0.3)}" cy="${nb(y - r * 0.3)}" r="${nb(r * 0.35)}" fill="#fff"/>`).join(""),
    reflet: "M60 38Q86 33.500 110 39.500", pect: ["M103 60C99 71 88 76 77 74C81 64 91 58 103 60Z", [101, 61], [[80, 72], [86, 73], [93, 69]]],
    oeil: [115, 47, 6], joue: [118, 58.500], bouche: bouche("M137.600 56.500q-6 3.500 -12 .8", "#3a4a5e"),
  });

  const fifi = () => poisson({
    C: "M133 51C127 42.500 110 36 89 36C66 36 47 43.500 29 47Q23.500 50 29 53C47 56.500 66 65.500 89 66C111 66 128 61 133.500 55Q134.200 53 133 51Z",
    dos: "#e0c45a", flanc: "#fbeea4", ventre: "#fffdec", n1: "#e8cf6c", n2: "#fff8d0", ombre: "#7a5a1a", iris: "#f0a838", ec: 4.400,
    nag: [["M32 47C25 42 17 35 8 30C10 37 12 44 16 50C12 56 10 63 8 70C17 65 25 58 32 53Z", [30, 50], [[11, 35], [13, 42], [16, 47.500], [16, 52.500], [13, 58], [11, 65]]],
      ["M91 37.500C89 26 80 20 68 20C61 21 57 26 55 32C59 33 61 36 61 41Z", [77, 38], [[59, 28], [65, 24], [71, 23], [78, 25], [85, 31]]],
      ["M63 62C62 71 55 76 46 75C49 69 48 63 49 57Z", [56, 61], [[49, 73], [54, 72], [59, 67]]],
      ["M95 65.500C94 73 88 77 81 77C83 73 84 69 84 65.500Z", [89, 66], [[83, 75], [88, 74], [91, 70]]]],
    motif: `<path d="${plume("M25 50Q66 48.500 112 51", 6.500, FUS)}" fill="#dc9a14" opacity=".9"/><path d="${plume("M34 49Q66 47.300 104 49.300", 1.500, FUS)}" fill="#ffe48a" opacity=".75"/>`,
    reflet: "M66 41Q88 37 108 41", pect: ["M102 57.500C99 66 91 70 82 68.500C85 61 92 56 102 57.500Z", [100, 58.500], [[85, 66.500], [90, 67], [95, 64]]],
    oeil: [113.500, 47.500, 6.700], joue: [117, 59], bouche: bouche("M133.700 54q-5 3.800 -10.500 2", "#7a5414"),
  });

  const fifette = () => poisson({
    C: "M128 53C125 38 108 18 82 17.500C58 17.500 43 33 31 43.500Q25 50 31 56.500C43 67 58 82.500 82 83C108 83 125 70 128.500 58Q129 55.500 128 53Z",
    dos: "#b89c6a", flanc: "#e8d6a8", ventre: "#fffaea", n1: "#b08c5c", n2: "#ecd8ac", ombre: "#5a3e1a", iris: "#a8703a", ec: 6,
    nag: [["M33 43C26 36 18 33 9 34Q1 50 9 66C18 67 26 64 33 57Z", [31, 50], [[9, 38], [6, 44], [5.500, 50.500], [6.500, 57], [10, 62.500]]],
      ["M102 24C98 12 86 5 72 6C58 7 48 16 46 29C50 30 53 32 55 34Z", [76, 24], [[50, 22], [56, 15], [64, 11], [73, 9], [83, 11], [93, 17]]],
      ["M94 80C90 90 80 95 68 94C56 93 48 84 46 71C50 70 53 68 55 66Z", [74, 77], [[50, 78], [55, 85], [62, 90], [70, 91.500], [79, 90], [87, 85]]]],
    motif2: taches([[42, 47, 2, 1.700], [45, 56, 1.800, 1.500], [54, 40, 2.400, 2, 15], [57, 51, 2.700, 2.300, -10], [55, 62, 2.200, 1.800], [67, 32, 2.500, 2.100], [70, 44, 3.200, 2.700, 20], [69, 58, 2.900, 2.400, -15], [68, 71, 2.200, 1.800], [81, 27, 2.300, 1.800], [84, 38, 2.800, 2.300, -10], [83, 51, 2.900, 2.500, 10], [80, 65, 2.500, 2.100], [93, 32, 2.100, 1.700], [94, 45, 2.200, 1.900]], "#7a5030", 0.78),
    reflet: "M56 29.500Q76 21 98 30.500", pect: ["M96 61C92 72 82 77 71 75C75 65 84 59 96 61Z", [94, 62], [[74, 73], [80, 74], [87, 70]]],
    oeil: [107.500, 46, 7], joue: [111.500, 60], bouche: bouche("M128.700 57.500q-5 3.800 -10.500 1.500", "#6a4424"),
  });

  const olivia = () => poisson({
    C: "M136 52.500C131 42 113 31.500 88 30.500C63 30 44 39.500 28 45.500Q21 50 28 54.500C44 61 63 71 88 71.500C113 71.500 131 65 136.500 57Q137 54.500 136 52.500Z",
    dos: "#687a30", flanc: "#a8b85a", ventre: "#f4f2c0", n1: "#dc6a1e", n2: "#ffb868", ombre: "#2c3610", iris: "#f0a030", ec: 5.200,
    nag: [["M31 45.500C23 40 14 31 5 25C7 34 9.500 42 13.500 50C9.500 58 7 66 5 75C14 69 23 60 31 54.500Z", [29, 50], [[8, 30], [11, 39], [13.500, 46], [13.500, 54], [11, 61], [8, 70]]],
      ["M80 32C78 19 68 11 54 11C52 19 49 26 46 38Z", [66, 34], [[55, 14], [61, 14], [68, 18], [74, 24]]],
      ["M62 67C61 77 53 82 43 81C46 75 45 68 46 61Z", [54, 65], [[46, 79], [51, 78], [57, 73]]],
      ["M94 71C93 81 85 85 76 84C79 79 80 75 80 71Z", [87, 72], [[79, 82], [84, 81], [89, 77]]]],
    motif: `<g fill="#465619" opacity=".78">${[[42, 38, 5, 24], [54.500, 34, 6, 32], [67.500, 30, 6.500, 40], [81, 28, 6.500, 43], [94, 28, 6, 42]].map(([x, y, w, h]) => `<path d="M${x - w / 2} ${y}Q${x - w * 0.75} ${y + h * 0.5} ${x - 0.500} ${y + h}Q${x + w * 0.75} ${y + h * 0.5} ${x + w / 2} ${y}Z"/>`).join("")}</g>`,
    reflet: "M60 37Q84 32 109 38", pect: ["M102 61C98 72 87 77 76 75C80 65 90 59 102 61Z", [100, 62], [[79, 73], [85, 74], [92, 70]]],
    oeil: [114, 47, 6], joue: [117.500, 58.500], bouche: bouche("M136.600 56.500q-6 3.500 -12 .8", "#3c4818"),
  });

  /* ---- */
  const fifo = () => poisson({
    C: "M137.500 52.500C132 43 112 35 88 34.500C64 34 45 42.500 28 47Q21.500 50 28 53.500C45 58 64 66.500 88 67C112 67 132 62 138 56Q138.600 54 137.500 52.500Z",
    dos: "#66768e", flanc: "#a9b8cc", ventre: "#f8fbff", n1: "#a8b8c8", n2: "#e6eef4", ombre: "#22304c", iris: "#e03a3a", ec: 4.800,
    nag: [["M31 47C23 41 14 32 5 26C7 35 10 42.500 14.500 50C10 57.500 7 65 5 74C14 68 23 59 31 53.500Z", [29, 50], [[8, 31], [11, 39.500], [14.500, 46.500], [14.500, 53.500], [11, 60.500], [8, 69]]],
      ["M92 36.500C90 25 80 18 67 18C70 25 68 32 68 39Z", [80, 37], [[70, 20.500], [75, 21], [81, 24], [87, 30]]],
      ["M64 64C63 73 55 78 46 77C49 71 48 65 49 58Z", [56, 62], [[49, 75], [54, 74], [59, 69]]],
      ["M96 66.500C95 75 88 79 79 78.500C82 74 82 70 82 66Z", [89, 67], [[82, 77], [86, 76], [91, 72]]]],
    motif: `<path d="${plume("M28 49.500Q66 46.500 106 48.500", 2.200, FUS)}" fill="#f4faff" opacity=".6"/>`,
    motif2: `<path d="M107.200 49.500A7.900 7.900 0 0 1 122.300 45.600Q115 39.500 107.200 49.500Z" fill="#e03a3a"/>`,
    reflet: "M60 40.500Q86 36 106 40", pect: ["M103 59.500C99 69.500 89 74 79 72.500C82 63.500 92 57.500 103 59.500Z", [101, 60.500], [[82, 70.500], [88, 71], [94, 67.500]]],
    oeil: [115, 48.600, 5.600], joue: [118.500, 58.500], bouche: bouche("M138.200 55.500q-6 3.300 -12 .6", "#34425a"),
  });

  const fifille = () => poisson({
    C: "M131 51.500C125.500 42 109 34 88 33.500C66 33.500 48 42 33 46.500Q27.500 50 33 53.500C48 58 66 67.500 88 68C109 68 126 62.500 131.500 56Q132.200 53.500 131 51.500Z",
    dos: "#e898b0", flanc: "#f9cfdc", ventre: "#fff6f8", n1: "#f0a8c0", n2: "#fff0f5", ombre: "#7a2a4a", iris: "#c0608e", ec: 4.600,
    nag: [["M36 46.500C30 38 22 32.500 13 33.500C5 36 3.500 43 4 50C3.500 57 5 64 13 66.500C22 67.500 30 62 36 53.500Z", [34, 50], [[14, 36], [8, 40], [6.500, 46.500], [6.500, 53.500], [8, 60], [14, 64]]],
      ["M98 36C97 25 87 18 74 18C65 19 60 25 57 33C61 34 63 36.500 64 41Z", [82, 37], [[61, 27.500], [67, 22.500], [74.500, 20.500], [83, 22], [91, 27.500]]],
      ["M66 64C66 73 60 79 50 79C50.500 73 50 66 52 59Z", [59, 63], [[52, 76.500], [57, 76], [62, 71]]],
      ["M97 67C97 75.500 91 80.500 82 80.500C83 76 83 71 84 67Z", [90, 68], [[84.500, 78.500], [89, 77.500], [93.500, 73]]]],
    motif: taches([[46, 48, 2.200], [56, 44, 2.400], [58, 53, 2], [68, 41, 2.300], [70, 50, 2.500], [81, 44.500, 2.200], [83, 54, 2]], "#fff", 0.55),
    reflet: "M64 39.500Q86 35 106 39.500", pect: ["M101 59C98 69 89 73.500 79 72C82 63.500 91 57.500 101 59Z", [99, 60], [[82, 70], [87.500, 70.500], [93, 67]]],
    oeil: [111, 47.500, 6.900], joue: [114.500, 59.500], jc: "#ff6f96", bouche: bouche("M131.700 55q-5 3.800 -10.500 2", "#a04468"),
  });

  const cuivereur = () => poisson({
    C: "M136 55C132 43.500 114 30.500 89 29.500C64 29 43 39 27 45.500Q20 50 27 54.500C43 61.500 64 71.500 89 72C114 72 132 67 137 59.500Q137.300 57 136 55Z",
    dos: "#8a4c24", flanc: "#cb8c56", ventre: "#f8dcb4", n1: "#84501f", n2: "#d49a58", ombre: "#3e1e08", iris: "#e8a838", ec: 0,
    nag: [["M30 45.500C22 40 13 30.500 4 24C6 33 9 41.500 13.500 50C9 58.500 6 67 4 76C13 69.500 22 60 30 54.500Z", [28, 50], [[7, 29], [10.500, 38], [13.500, 46], [13.500, 54], [10.500, 62], [7, 71]]],
      ["M100 31.500C98 20 87 13 73 13C62 14 55 20 51 29C56 31 58 34 58.500 39Z", [78, 33], [[55, 24], [62, 18.500], [71, 15.500], [80.500, 17], [91, 23]]],
      ["M62 67.500C61 78 53 84 43 83C46 76.500 45 69 46.500 61Z", [54, 66], [[46, 81], [51.500, 80], [57.500, 74]]],
      ["M95 71.500C94 81.500 86 86.500 77 85.500C80 80 81 76 81 71.500Z", [88, 72], [[80, 83.500], [85, 82.500], [90, 77]]]],
    motif: `<defs><clipPath id="lc908c"><path d="M0 0H111L103.500 38Q96 54 106 67L111 100H0Z"/></clipPath></defs><g clip-path="url(#lc908c)">${filet(16, 112, 25, 76, 10.500, "#6e3716", 0.62, 1.300)}<g transform="translate(-1.100 .3)">${filet(16, 112, 25, 76, 10.500, "#ffe2b8", 0.5, 0.800)}</g></g>`,
    reflet: "M60 36.500Q85 31.500 109 38", pect: ["M102 62C98 73 87 78 76 76C80 66 90 60 102 62Z", [100, 63], [[79, 74], [85, 75], [92, 71]]],
    oeil: [114, 48, 6], joue: [118, 60], bouche: bouche("M137.200 59q-6 3 -12 .2", "#4e2810"),
    derriere: barbe("M129 60.500Q139 66 137.500 79", "#70401c", 2.400) + barbe("M124 62.500Q131 71 127 83", "#8a5426", 2.200),
  });

  const lavoando = () => poisson({
    C: "M137 52.500C131.500 43 112 34.500 88 34C64 33.500 47 42 32 46.500Q26 50 32 53.500C47 58 64 67 88 67.500C112 67.500 132 62.500 137.500 56Q138 54 137 52.500Z",
    dos: "#8a80aa", flanc: "#c2b8dc", ventre: "#f6f2ff", n1: "#b4a6de", n2: "#efe9ff", ombre: "#2e2456", iris: "#9a78e0", ec: 4.800,
    nag: [["M35 46.500C28 34 17 20 4 12C10 24 13 37 13 50C13 63 10 76 4 88C17 80 28 66 35 53.500Z", [32, 50], [[8, 18], [12.500, 29], [15, 40], [15.500, 50], [15, 60], [12.500, 71], [8, 82]]],
      ["M98 36C96 24 85 16.500 71 16.500C74 24 72 32 72 39Z", [84, 37], [[74, 19], [80, 20], [87, 24], [93, 30]]],
      ["M58 41C57 34 52 29.500 45 29C46.500 34 46 38.500 47 44Z", [53, 41], [[47, 31], [51, 33], [55, 37]], "#e4dcf6", "#ffffff"],
      ["M66 64.500C65 74 57 79.500 47.500 78.500C50.500 72 49.500 66 51 59Z", [58, 63], [[50.500, 76.500], [55.500, 75.500], [61, 70]]],
      ["M97 67C96 76 88 80.500 79 79.500C82 75 83 71 83 67Z", [90, 68], [[82, 77.500], [87, 76.500], [92, 72.500]]]],
    motif: `<path d="${plume("M30 50Q68 48.500 108 50", 3.200, FUS)}" fill="#8e78c8" opacity=".5"/>`,
    reflet: "M62 40Q86 35.500 107 40", pect: ["M103 59.500C99 70 88 74.500 78 73C81.500 63.500 92 57.500 103 59.500Z", [101, 60.500], [[81, 71], [87, 71.500], [94, 68]]],
    oeil: [114.500, 47.500, 6.200], joue: [118, 58.500], bouche: bouche("M137.700 55.500q-6 3.500 -12 .8", "#4c3c78"),
  });

  const picoblanco = () => poisson({
    C: "M128.500 53C125 37.500 107 20.500 83 20C61 20 46 35 34 44.500Q28 50 34 55.500C46 65 61 79.500 83 80C107 80 125.500 69 129 58.500Q129.400 55.500 128.500 53Z",
    dos: "#3e4d6c", flanc: "#6f82a6", ventre: "#c8d6ea", n1: "#566a90", n2: "#b0c0dc", ombre: "#101a34", iris: "#f0c050", ec: 5.400,
    nag: [["M37 44.500C30 36 21 31 12 32.500C5 35.500 3.500 43 4 50C3.500 57 5 64.500 12 67.500C21 69 30 64 37 55.500Z", [35, 50], [[13, 35.500], [8, 40], [6.500, 46.500], [6.500, 53.500], [8, 60], [13, 64.500]]],
      ["M76 23C75 13 68 7 59 6.500C52 9 48 17 46.500 27C50 29 52 31 53 34Z", [64, 25], [[50, 18], [54.500, 11.500], [60, 9], [66, 11], [71.500, 16]]],
      ["M105 28C104 16 97 9 87.500 8C81.500 10.500 79 16 78 23C82 24 84 25 86 28Z", [92, 24], [[81.500, 16.500], [85.500, 11.500], [90, 11], [95.500, 14], [100.500, 20]]],
      ["M90 78.500C89 88 81 93.500 71 93C73.500 87.500 74 82 73.500 76Z", [81, 78], [[74, 91], [79, 90], [85, 84.500]]]],
    motif2: taches([[45, 47, 2.600, 2.300], [43.500, 55, 1.700], [55, 39, 3, 2.700], [56, 51.500, 3.400, 3], [54, 62.500, 2.500, 2.200], [68, 31, 3.200, 2.800], [69, 43.500, 2.400, 2.100], [68, 58, 2.800, 2.500], [66, 70, 2.900, 2.500], [82, 27, 2.100, 1.800], [83, 37, 3.300, 2.900], [81, 50.500, 2.500, 2.200], [79, 71, 2.200, 1.900], [95, 31, 2.300, 2], [95.500, 43.500, 2, 1.700]], "#fff", 0.92),
    reflet: "M60 31Q80 23.500 100 32", pect: ["M97 60.500C93 71.500 83 76.500 72 74.500C76 64.500 85 58.500 97 60.500Z", [95, 61.500], [[75, 72.500], [81, 73.500], [88, 69.500]]], p1: "#4e6288", p2: "#b8c8e2",
    oeil: [108.500, 47, 7], joue: [112.500, 61], bouche: bouche("M129.200 58q-5.500 3.500 -11 .8", "#1c2844"),
  });

  const orangin = () => poisson({
    C: "M138 54C133 43.500 113 36 89 35.500C64 35 45 43.500 30 47.500Q23.500 51 30 55C45 60 64 71.500 89 72C114 72 133 66 138.500 58Q139 56 138 54Z",
    dos: "#8a5418", flanc: "#f0a03c", ventre: "#ffe6a4", n1: "#e88a22", n2: "#ffd084", ombre: "#5a2c04", iris: "#7a4614", ec: 5.200,
    nag: [["M33 48C29 36 23 24 12 21.500C3 22 1 34 5.500 46C8 56 3 68 2 80C2 88 9 89 15 84C24 76 29 65 33 54.500Z", [31, 51], [[11, 24.500], [5.500, 33], [8, 44], [9, 54], [6.500, 66], [5, 77], [10, 84]]],
      ["M110 39C105 29 102 17 102 7C86 2 71 7 62 20C58 27 55 34 52 42Z", [84, 38], [[60, 31], [66, 20], [74.500, 12], [84, 8], [93, 7.500], [100, 9], [103.500, 24]]],
      ["M64 69C63 79 55 84.500 45 83.500C48 77 47 70 48.500 62.500Z", [56, 67], [[48, 81.500], [53.500, 80.500], [59.500, 75]]],
      ["M97 71.500C96 81 88 86 79 85C82 80 83 76 83 71.500Z", [90, 72], [[82, 83], [87, 82], [92, 77]]]],
    motif: `<path d="M20 30H140V48Q122 42.500 104 46.500Q66 52.500 20 50Z" fill="#8a5418" opacity=".62"/><path d="${plume("M28 51Q66 53.500 104 47.500", 1.800, FUS)}" fill="#ffe2a0" opacity=".75"/>`,
    reflet: "M60 42Q86 37.500 108 41.500", pect: ["M103 62.500C99 73.500 88 78.500 77 76.500C81 66.500 91 60.500 103 62.500Z", [101, 63.500], [[80, 74.500], [86, 75.500], [93, 71.500]]],
    oeil: [115.500, 50, 6.200], joue: [119, 61], bouche: bouche("M138.700 57.500q-6 3.500 -12 .8", "#6e380c"),
  });

  const emerauld = () => poisson({
    C: "M138 53C133 42.500 114 33 89 32.500C64 32 46 41.500 31 46.500Q24.500 50 31 54C46 59.500 64 69.500 89 70C114 70 133 64.500 138.500 57Q139 55 138 53Z",
    dos: "#12805a", flanc: "#46c890", ventre: "#d8f8e6", n1: "#2cb880", n2: "#a8f4cc", ombre: "#04382a", iris: "#f0c040", ec: 5,
    nag: [["M34 47C30 34 23 21 12 18.500C3 19.500 0 32 4.500 45C7 55 1.500 68 .5 80C1 89 9 88.500 15 83C24 75 30 64 34 53.500Z", [32, 50], [[11, 21.500], [4.500, 31], [7, 43], [8, 54], [5.500, 66], [4, 77], [10, 83]]],
      ["M101 34.500C98 22 87 15 73 15.500C63 17 57 23 54 32C58 34 60 36.500 61 41Z", [80, 35.500], [[58, 27], [64.500, 21], [73, 18], [82, 19.500], [92, 25.500]]],
      ["M64 66.500C63 77 55 83 45 82C48 75.500 47 68 48.500 60.500Z", [56, 65], [[48, 80], [53.500, 79], [59.500, 73]]],
      ["M97 69.500C96 79.500 88 84.500 79 83.500C82 78 83 74 83 69.500Z", [90, 70], [[82, 81.500], [87, 80.500], [92, 75.500]]]],
    motif: `<path d="${["M52 38.500Q82 33.500 110 38.500", "M36 44.500Q72 40.500 107 43.500", "M27 50Q68 49 105 49.500", "M36 55.500Q70 58 104 55.500", "M50 60.500Q76 64.500 102 61.500"].map((d) => plume(d, 2.800, FUS)).join("")}" fill="#0a4a36" opacity=".85"/>`,
    reflet: "M62 37.500Q87 34 110 38.500", pect: ["M103 61C99 72 88 77 77 75C81 65 91 59 103 61Z", [101, 62], [[80, 73], [86, 74], [93, 70]]],
    oeil: [115.500, 47.500, 6.100], joue: [119, 59], bouche: bouche("M138.700 56.500q-6 3.500 -12 .8", "#0a4634"),
  });

  const mofffler = () => poisson({
    C: "M140 53.500C135 43 114 34 89 33.500C63 33 43 42 25 46.500Q18.500 50 25 54C43 59 63 69.500 89 70C115 70 135 64.500 140.500 57Q141 55 140 53.500Z",
    dos: "#4c4488", flanc: "#b8a8dc", ventre: "#f2ecff", n1: "#28347c", n2: "#7c90d8", ombre: "#1a1648", iris: "#7a9af0", ec: 5,
    nag: [["M28 46.500C20 40 12 32 3 26C5 35 8 42.500 12 50C8 57.500 5 65.500 3 75C12 69 20 60 28 54Z", [26, 50], [[6, 31], [9, 39.500], [12, 46.500], [12, 53.500], [9, 61], [6, 70]]],
      ["M102 35.500C99 24 87 16.500 73 17C62 18 56 24.500 53 33.500C57 35 60 37.500 61 41.500Z", [80, 36], [[57, 28.500], [64, 22.500], [73, 19.500], [82, 20.500], [93, 26.500]]],
      ["M62 66.500C61 76.500 53 82 43 81C46 74.500 45 67.500 46.500 60Z", [54, 65], [[46, 79], [51.500, 78], [57.500, 72.500]]],
      ["M97 69.500C96 79 88 84 79 83C82 78 83 74 83 69.500Z", [90, 70], [[82, 81], [87, 80], [92, 75.500]]]],
    motif: `<path d="M16 30H142V46Q124 42 106 44.500Q66 48.500 16 48.500Z" fill="#463e86" opacity=".72"/><path d="${plume("M24 49.500Q66 50 106 45.500", 1.500, FUS)}" fill="#f0e6ff" opacity=".7"/>`,
    reflet: "M60 39.500Q87 35 110 39", pect: ["M104 61C100 72 89 77 78 75C82 65 92 59 104 61Z", [102, 62], [[81, 73], [87, 74], [94, 70]]],
    oeil: [117, 48, 6.200], joue: [120.500, 59.500], bouche: bouche("M140.700 56.500q-6 3.500 -12 .8", "#342a68"),
  });

  const cramdoise = () => poisson({
    C: "M134.500 53.500C131 40 113 25.500 88 25C64 25 45 37.500 29 45Q22 50 29 55.500C45 64 64 77 88 77.500C113 77.500 131.500 69 135 59.500Q135.400 56.500 134.500 53.500Z",
    dos: "#cdb588", flanc: "#f4e8cc", ventre: "#fffcf0", n1: "#d88a54", n2: "#fcd8b4", ombre: "#6a3a14", iris: "#c0602a", ec: 5.800,
    nag: [["M32 45C24 38 15 29 6 22C8 32 11 41 15 50C11 59.500 8 68.500 6 79C15 72 24 63 32 55.500Z", [30, 50], [[9, 27.500], [12, 37], [15, 45.500], [15, 54.500], [12, 64], [9, 73.500]]],
      ["M102 28.500C99 16 87 8.500 72 9C60 10.500 53 18 50 28C55 30 58 32 59 36.500Z", [78, 29], [[54, 23], [61, 15.500], [71, 11.500], [81.500, 13], [93, 19.500]]],
      ["M64 71C63 81.500 55 87.500 45 86.500C48 80 47 72 48.500 64.500Z", [56, 70], [[48, 84.500], [53.500, 83.500], [59.500, 77.500]]],
      ["M97 76.500C96 86 88 91 79 90C82 85 83 81 83 76.500Z", [90, 77], [[82, 88], [87, 87], [92, 82.500]]]],
    motif2: [[41, 48, 3.800], [53, 40.500, 4.400], [53.500, 56.500, 4.200], [67.500, 34, 4], [67.500, 49.500, 5], [68, 66, 4.200], [83, 41.500, 4.600], [82, 57.500, 3.600], [96, 34.500, 3.600]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${nb(r * 0.93)}" ry="${r}" fill="#fff6e4" stroke="#b9581f" stroke-width="${nb(r * 0.42)}" opacity=".92"/><circle cx="${x}" cy="${y}" r="${nb(r * 0.34)}" fill="#b9581f"/>`).join(""),
    reflet: "M60 34.500Q84 27.500 106 35", pect: ["M100 62.500C96 74 85 79 74 77C78 66.500 88 60.500 100 62.500Z", [98, 63.500], [[77, 75], [83, 76], [90, 72]]],
    oeil: [112.500, 48, 6.600], joue: [116.500, 61.500], bouche: bouche("M135.200 59q-6 3.500 -12 .8", "#7e4018"),
  });

  const citronelle = () => poisson({
    C: "M144.500 54.500C136 45.500 115 35 89 34C64 33.500 46 42 30 46.500Q23.500 50 30 54C46 59 64 68.500 89 69C115 69 136 63.500 144.800 57.500Q145.800 56 144.500 54.500Z",
    dos: "#0e94a4", flanc: "#4cd4da", ventre: "#e2fbf4", n1: "#ecc820", n2: "#fff49c", ombre: "#04485a", iris: "#f4d43a", ec: 4.800,
    nag: [["M33 46.500C25 40.500 16 32 7 26C9 35 12 42.500 16.500 50C12 57.500 9 65.500 7 75C16 68.500 25 60 33 54Z", [31, 50], [[10, 31], [13, 39.500], [16.500, 46.500], [16.500, 53.500], [13, 61], [10, 70]]],
      ["M98 36C96 23.500 85 16 71 16C74 24 72 32 72 39.500Z", [84, 37], [[74, 18.500], [80, 19.500], [87, 23.500], [93, 29.500]]],
      ["M65 66C64 76 56 81.500 46 80.500C49 74 48 67 49.500 59.500Z", [57, 64.500], [[49, 78.500], [54.500, 77.500], [60.500, 72]]],
      ["M98 68.500C97 78 89 83 80 82C83 77 84 73 84 68.500Z", [91, 69], [[83, 80], [88, 79], [93, 74.500]]]],
    motif: `<path d="${plume("M30 50.500Q70 47.500 108 50.500", 3.400, FUS)}" fill="#fff07a" opacity=".8"/>`,
    reflet: "M62 40Q88 35.500 111 41", pect: ["M104 60.500C100 71.500 89 76.500 78 74.500C82 64.500 92 58.500 104 60.500Z", [102, 61.500], [[81, 72.500], [87, 73.500], [94, 69.500]]],
    oeil: [117, 48.500, 6], joue: [121, 59.500], bouche: bouche("M145.200 57q-8 2.800 -15 .4", "#0a5462"),
  });

  const perlement = () => poisson({
    C: "M135.500 53C131.500 41.500 113 29.500 89 29C65 29 47 39.500 32 46Q25.500 50 32 54.500C47 62 65 73 89 73.500C113 73.500 132 67 136 58.500Q136.500 55.500 135.500 53Z",
    dos: "#a89cb4", flanc: "#dcd2e0", ventre: "#fffafa", n1: "#dc9cb4", n2: "#ffe4ec", ombre: "#5a3c5e", iris: "#c888b0", ec: 5.400, lueur: "#ffd8e8",
    nag: [["M35 46C27 39 18 29.500 8 23C10.500 32.500 13.500 41 18 50C13.500 59 10.500 68 8 78C18 71.500 27 62 35 54.500Z", [33, 50], [[11, 28.500], [14.500, 37.500], [18, 46], [18, 54.500], [14.500, 63], [11, 72.500]]],
      ["M100 31.500C97 19.500 86 12.500 72 13C62 14.500 56 21 53 30C57 32 60 34.500 61 38.500Z", [79, 32.500], [[57, 25], [64, 18.500], [72, 15.500], [81, 17], [91, 23]]],
      ["M97 72.500C93 84 78 90 62 87.500C52 85.500 45 79 40 70C44 67 46 63 47 58Z", [70, 71], [[45, 73.500], [52, 80.500], [61, 84.500], [71, 85.500], [81, 83], [90, 77.500]]]],
    motif2: [[44, 50, 1.700], [53, 46, 2], [55, 55.500, 1.800], [64, 41.500, 2.100], [66, 51.500, 2.500], [66, 62, 1.900], [77, 38, 1.900], [79, 47, 2.600], [79, 58, 2.200], [91, 42, 2.200], [92, 52.500, 1.900]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#lc908p)"/>`).join(""),
    derriere: `<defs><radialGradient id="lc908p" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff0f5"/><stop offset="1" stop-color="#c99ab6"/></radialGradient></defs>`,
    reflet: "M62 36.500Q86 31 107 37.500", pect: ["M103 61C99 73.500 86 79.500 73 77.500C77.500 65.500 89 58.500 103 61Z", [101, 62], [[76, 75.500], [83, 76.500], [92, 71.500]]],
    oeil: [113.500, 47.500, 6.500], joue: [117, 60.500], bouche: bouche("M136.300 58q-6 3.500 -12 .8", "#6e4464"),
  });

  const novellob = () => poisson({
    C: "M138 53C133 42 113 33 88 32.500C63 32 44 41.500 28 46.500Q21.500 50 28 54C44 59.500 63 70.500 88 71C113 71 133 65 138.500 57Q139 55 138 53Z",
    dos: "#12121a", flanc: "#343444", ventre: "#7a7a90", n1: "#b81428", n2: "#ff6a70", ombre: "#04040c", iris: "#f03a44", ec: 5.400,
    nag: [["M31 46.500C23 40 14 31 5 24.500C7 34 10 42 14.500 50C10 58.500 7 67 5 77C14 70 23 61 31 54Z", [29, 50], [[8, 30], [11, 39], [14.500, 46.500], [14.500, 54], [11, 62], [8, 71.500]]],
      ["M108 37C100 24 82 17 64 19C50 21 41 28 34 37C39 39 42 41 43 46Z", [74, 36], [[39, 33], [46, 27], [55, 23], [65, 21.500], [76, 22], [87, 25], [98, 30.500]]],
      ["M64 67.500C63 77.500 55 83 45 82C48 75.500 47 68.500 48.500 61Z", [56, 66], [[48, 80], [53.500, 79], [59.500, 73.500]]],
      ["M97 70.500C96 80 88 85 79 84C82 79 83 75 83 70.500Z", [90, 71], [[82, 82], [87, 81], [92, 76.500]]]],
    motif: `<path d="${plume("M28 50Q66 48.500 106 50.500", 2, FUS)}" fill="#e8384a" opacity=".85"/>`,
    reflet: "M60 38.500Q86 34 109 38.500", pect: ["M103 61.500C99 72.500 88 77.500 77 75.500C81 65.500 91 59.500 103 61.500Z", [101, 62.500], [[80, 73.500], [86, 74.500], [93, 70.500]]],
    oeil: [115.500, 47.500, 6.200], joue: [119, 59.500], bouche: bouche("M138.700 56.500q-6 3.500 -12 .8", "#08080e"),
  });

  /* ---- */
  const zigui = () => poisson({
    C: "M138 56.500C133.500 47 116 37 92 35.500C66 34.500 46 41 29 45Q22.500 50 29 55C46 60 66 67 92 67.500C115 68 134 66 139 61Q139.300 58.500 138 56.500Z",
    dos: "#a05c24", flanc: "#dc9a58", ventre: "#fbe6c0", n1: "#a4601f", n2: "#ecb878", ombre: "#4a2408", iris: "#e8b040", ec: 4.600,
    nag: [["M32 45C25 38 16 31 7 27C9 35 11.500 42.500 15.500 50C11.500 57.500 9 65 7 73C16 69 25 62 32 55Z", [30, 50], [[10, 31], [12.500, 39.500], [15.500, 46.500], [15.500, 53.500], [12.500, 60.500], [10, 69]]],
      ["M97 37.500C95 25.500 85 18 72 18C75 25 73 32 73 39Z", [84, 38], [[75, 20.500], [81, 21.500], [87, 25.500], [92.500, 31]]],
      ["M64 62.500C63 72.500 55 78 45 77C48 70.500 47 64 48.500 57Z", [56, 61.500], [[48, 75], [53.500, 74], [59.500, 68.500]]],
      ["M96 67.500C95 77 87 82 78 81C81 76 82 72 82 67Z", [89, 68], [[81, 79], [86, 78], [91, 73.500]]]],
    motif: `<path d="${["M37 38Q43 50 44.500 64", "M50 35Q56.500 50 58.500 68", "M64 32Q71 50 73 70", "M78.500 31Q86 50 88 71", "M93 32Q99 48 100 70"].map((d) => plume(d, 5.200, FUS)).join("")}" fill="#54300f" opacity=".82"/>`,
    reflet: "M60 40Q86 37 108 42.500", pect: ["M104 61C100 71.500 89 76 78 74C82 64.500 92 58.500 104 61Z", [102, 62], [[81, 72], [87, 73], [94, 69]]],
    oeil: [116, 49.500, 5.600], joue: [120, 60], bouche: bouche("M139.200 60.300q-6 2.600 -12 -.2", "#4e2a0c"),
    derriere: barbe("M132 60.500Q143 64 143.500 76", "#7a4a1c", 2.200) + barbe("M127.500 62Q136 69 133.500 81", "#8e5a28", 2.100) + barbe("M123 63Q128 72 123.500 80", "#8e5a28", 1.900),
  });

  const sondeverte = () => poisson({
    C: "M132 52.500C126.500 41.500 109 32 88 31.500C66 31.500 48 41.500 33 46.500Q27.500 50 33 54C48 59.500 66 70 88 70.500C109 70.500 127 64.500 132.500 57Q133.200 54.500 132 52.500Z",
    dos: "#7ca052", flanc: "#c0dc94", ventre: "#fbffe6", n1: "#ec8ea6", n2: "#ffe0e6", ombre: "#2c4a1a", iris: "#e87a98", ec: 6,
    nag: [["M36 46.500C30 37 22 31.500 13 32.500C5 35 3.500 43 4 50C3.500 57 5 65 13 67.500C22 68.500 30 63 36 54Z", [34, 50], [[14, 35], [8, 39.500], [6.500, 46.500], [6.500, 53.500], [8, 60.500], [14, 65]]],
      ["M103 36C101 24 91 16 78 15.500C66 16 58 23 53 40Z", [82, 35.500], [[60, 28], [66, 21.500], [75, 18], [85, 19], [95, 26]]],
      ["M66 65.500C66 75 60 81 50 81C50.500 75 50 68 52 61Z", [59, 65], [[52, 78.500], [57, 78], [62, 73]]],
      ["M97 69.500C97 78.500 91 83.500 82 83.500C83 79 83 74 84 69.500Z", [90, 70], [[84.500, 81.500], [89, 80.500], [93.500, 76]]]],
    motif: `<path d="${plume("M30 50Q66 47.500 106 50", 2.600, FUS)}" fill="#f29cb2" opacity=".75"/>`,
    reflet: "M62 38Q86 33 107 38.500", pect: ["M101 60C98 70.500 88.500 75 78 73.500C81.500 64 90.500 58 101 60Z", [99, 61], [[81, 71.500], [87, 72], [93, 68.500]]],
    oeil: [111.500, 47.500, 6.800], joue: [115, 60], bouche: bouche("M132.700 56q-5 3.800 -10.500 2", "#4c6a2a"),
  });

  const scieur = () => poisson({
    C: "M138 54C133.500 42.500 114 32 89 31.500C64 31 45 41 29 46Q22.500 50 29 54.500C45 60.500 64 71 89 71.500C114 71.500 133 66 138.500 58Q139 56 138 54Z",
    dos: "#2e1058", flanc: "#6a34ac", ventre: "#dca0ec", n1: "#6424a8", n2: "#cc86f4", ombre: "#14042c", iris: "#f08af8", ec: 5.400, lueur: "#d050e0",
    derriere: `<path d="${[[104, 35, 97, 17], [94, 33.500, 86, 7.500], [83, 33, 74, 12.500], [72, 34, 62, 7], [61.500, 36.500, 51.500, 15], [52, 40, 42.500, 22]].map(([x, y, a, b]) => `M${x + 4.500} ${y + 3}Q${(x + a) / 2 + 2.500} ${(y + b) / 2} ${a} ${b}Q${a + 0.500} ${(y + b) / 2 + 2} ${x - 7} ${y + 4}Z`).join("")}" fill="url(#lc909a)" stroke="#4a1880" stroke-width=".8" stroke-linejoin="round"/><defs><linearGradient id="lc909a" gradientUnits="userSpaceOnUse" x1="0" y1="6" x2="0" y2="40"><stop offset="0" stop-color="#ecb4ff"/><stop offset=".5" stop-color="#9a4cdc"/><stop offset="1" stop-color="#3a1468"/></linearGradient></defs>`,
    nag: [["M32 46C24 39 15 30 6 23C8 33 11 41.500 15.500 50C11 58.500 8 67.500 6 78C15 71 24 62 32 54.500Z", [30, 50], [[9, 28.500], [12, 38], [15.500, 46], [15.500, 54], [12, 62.500], [9, 72.500]]],
      ["M64 67.500C63 78 55 84 45 83C48 76.500 47 69 48.500 61.500Z", [56, 66], [[48, 81], [53.500, 80], [59.500, 74]]],
      ["M97 71C96 81 88 86 79 85C82 80 83 75.500 83 71Z", [90, 71.500], [[82, 83], [87, 82], [92, 77]]]],
    motif: `<path d="M22 49L30 45.500 35 51 42 44.500 48 51.500 56 44 63 52 71 44 78 52 86 44 93 51.500 101 45 106 50Q104 53.500 101 49.500L94 56 86 49 78 57 71 49 63 57 56 49 48.500 56 42 49 35.500 54.500 30 49.500Z" fill="#f0a4ff" opacity=".42"/>`,
    reflet: "M60 38Q87 33.500 109 38.500", pect: ["M103 61.500C99 72.500 88 77.500 77 75.500C81 65.500 91 59.500 103 61.500Z", [101, 62.500], [[80, 73.500], [86, 74.500], [93, 70.500]]], p1: "#6a28b0", p2: "#d89af8",
    oeil: [115, 48, 6.200], joue: [118.500, 60], jc: "#ff8ae0", bouche: bouche("M138.700 57.500q-6 3.500 -12 .8", "#260a48"),
  });

  const voiliage = () => poisson({
    C: "M139 58C134 47.500 114 39.500 89 39C64 38.500 45 47 30 51Q23.500 54.500 30 58.500C45 64 64 74.500 89 75C114 75 134 69.500 139.500 62Q140 60 139 58Z",
    dos: "#b8b2c4", flanc: "#ece8f2", ventre: "#ffffff", n1: "#f0503e", n2: "#ffb09c", ombre: "#5a3a56", iris: "#f0604e", ec: 6,
    nag: [["M33 51.500C28 40 21 28 11 25.500C2 27 0 39 4.500 51C6.500 61 1.500 73 1 84C1.500 92 9 92 15 86.500C24 79 29 68 33 58Z", [31, 54.500], [[10, 28.500], [4.500, 37.500], [7, 49], [8, 59], [5.500, 71], [4, 81], [10, 87]]],
      ["M110 42C108 31 110 16 114 4.500C94 1 72 4 58 14C50 21 48 33 47 47Z", [82, 41], [[51.500, 32], [56, 20], [66, 12], [78, 7.500], [91, 5.500], [103, 5.500], [109, 20]]],
      ["M64 71.500C63 82 55 88 45 87C48 80.500 47 73 48.500 65.500Z", [56, 70], [[48, 85], [53.500, 84], [59.500, 78]]],
      ["M97 74.500C96 84.500 88 89.500 79 88.500C82 83.500 83 79 83 74.500Z", [90, 75], [[82, 86.500], [87, 85.500], [92, 80.500]]]],
    motif: `<path d="${plume("M28 54.500Q66 53 106 54.500", 2, FUS)}" fill="#ff8a78" opacity=".6"/>`,
    reflet: "M60 45.500Q87 40.500 110 45", pect: ["M104 65.500C100 76.500 89 81.500 78 79.500C82 69.500 92 63.500 104 65.500Z", [102, 66.500], [[81, 77.500], [87, 78.500], [94, 74.500]]],
    oeil: [116, 53, 6.200], joue: [119.500, 64.500], bouche: bouche("M139.700 61.500q-6 3.500 -12 .8", "#7a4a5a"),
  });

  const machoire = () => poisson({
    C: "M147.500 54.500C141 49 130 46.500 119 42C104 35.500 82 34 61 37.500C47 40 36 44 27 46.500Q19 50.500 27 55C36 58 48 63 64 65.500C85 68.500 107 67 121 62.500C131 60.500 142 61 147.800 57.500Q149 56 147.500 54.500Z",
    dos: "#17666c", flanc: "#46aca6", ventre: "#e2f8ea", n1: "#1f9a82", n2: "#8cecca", ombre: "#04302e", iris: "#f0c23a", ec: 4.800,
    nag: [["M30 46.500C21 41 13 32 4 26C8 35 10 42.500 11.500 50.500C9 58 7 66 2 76C13 70 22 61 30 55Z", [28, 50.500], [[6, 30], [10, 38], [12, 46], [12, 55], [9, 64], [6, 72]]],
      ["M68 39C66 27 54 19.500 41 20.500C44 28 43 35 44 43Z", [58, 40], [[44, 23], [50, 23], [57, 26], [63, 31]]],
      ["M66 65C63 75 52 81.500 40 80.500C44 73.500 43 67 44 60.500Z", [57, 63], [[44, 78.500], [50, 78], [56, 75.500], [62, 70]]],
      ["M95 66.500C93 75 86 79.500 78 79C81 74 81 70 82 66.500Z", [89, 67], [[81, 77.500], [86, 76], [91, 72]]]],
    motif: `<path d="${["M37 40Q41 51 41 61", "M49 38Q54 51 54.500 64", "M62 35.500Q68 51 68.500 66", "M76 34Q82 50 82.500 67", "M90 34Q96 50 96 66"].map((d) => plume(d, 4.600, FUS)).join("")}" fill="#0a4248" opacity=".78"/>`,
    reflet: "M46 42.500Q78 37 106 40.500", pect: ["M106 59C101 69 92 73 82.500 72C86 64 95 57.500 106 59Z", [104, 60], [[85.500, 70], [91, 71], [97, 68]]],
    oeil: [113.500, 48.500, 5.500], joue: [118, 59], bouche: bouche("M148 56Q135 58.800 122.500 54.500", "#0a3a40", 1.700) + `<path d="${[[142.500, 57], [138, 57.500], [133.500, 57.300], [129, 56.600]].map(([x, y]) => `M${x - 1.500} ${y - 0.200}l1.400 3.200 1.500 -3.100Z`).join("")}" fill="#fff"/><circle cx="140.500" cy="51.300" r=".9" fill="#0a3a40" opacity=".7"/>`,
  });

  const lunaire = () => poisson({
    C: "M136.500 53C132 41 113 29 89 28.500C65 28.500 47 39.500 33 46Q26.500 50 33 54.500C47 62 65 73.500 89 74C113 74 132.500 67.500 137 58.500Q137.500 55.500 136.500 53Z",
    dos: "#d8660c", flanc: "#ff9c3a", ventre: "#ffe8b8", n1: "#f07c1a", n2: "#ffcc80", ombre: "#5a2404", iris: "#ffb63a", ec: 5.400,
    nag: [["M36 46C30 33 19 18 5 9.500C11.500 22 15 36 15 50C15 64 11.500 78 5 90.500C19 82 30 67 36 54.500Z", [33, 50], [[9, 16], [14, 28], [17, 40], [17.500, 50], [17, 60], [14, 72], [9, 84]]],
      ["M101 31.500C99 19 87 11 72 11.500C75 19.500 73 27.500 73 35Z", [86, 32.500], [[75, 14], [81.500, 15], [89, 19], [95.500, 25.500]]],
      ["M65 69.500C64 80 56 86 46 85C49 78.500 48 71 49.500 63.500Z", [57, 68], [[49, 83], [54.500, 82], [60.500, 76]]],
      ["M97 73.500C96 83.500 88 88.500 79 87.500C82 82.500 83 78 83 73.500Z", [90, 74], [[82, 85.500], [87, 84.500], [92, 79.500]]]],
    motif2: `<defs><linearGradient id="lc909b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1614"/><stop offset=".6" stop-color="#3e322c"/><stop offset="1" stop-color="#7a6658"/></linearGradient></defs><path d="M111 20Q92.500 50 107 82H146V20Z" fill="url(#lc909b)"/><path d="${plume("M108.500 26Q93.500 51 106 77", 1.700, FUS)}" fill="#ffe2a8" opacity=".9"/>`,
    ouie: 0, reflet: "M62 36Q82 30.500 98 33.500", pect: ["M99 62C95 73 84 78 73 76C77 66 87 60 99 62Z", [97, 63], [[76, 74], [82, 75], [89, 71]]],
    oeil: [115, 48, 6.500], joue: [119, 61], jc: "#ff8a5a", bouche: bouche("M137.300 58q-6 3.500 -12 .8", "#0e0a08"),
  });

  const moustacho = () => poisson({
    C: "M136 55C132.500 41.500 114 27.500 89 27C64 27 45 38.500 29 45.500Q22 50 29 55C45 63 64 75.500 89 76C114 76 133 70 136.800 61Q137.200 58 136 55Z",
    dos: "#8e939e", flanc: "#d4d8e0", ventre: "#ffffff", n1: "#d0a434", n2: "#ffecac", ombre: "#3a3a50", iris: "#d8a030", ec: 6.200, lueur: "#ffd860",
    nag: [["M32 45.500C24 38.500 15 29.500 6 22.500C8 32.500 11 41.500 15 50C11 59 8 68 6 78.500C15 71.500 24 62.500 32 55Z", [30, 50], [[9, 28], [12, 37.500], [15, 46], [15, 54.500], [12, 63], [9, 73]]],
      ["M101 30C99 17.500 87 10 73 10.500C62 12 55.500 18.500 53 27C56 30 58 33 59 37Z", [80, 31], [[57, 23.500], [64, 17], [73, 13.500], [82, 15], [92, 21.500]]],
      ["M64 70.500C63 81 55 87 45 86C48 79.500 47 72 48.500 64.500Z", [56, 69], [[48, 84], [53.500, 83], [59.500, 77]]],
      ["M97 75.500C96 85.500 88 90.500 79 89.500C82 84.500 83 80 83 75.500Z", [90, 76], [[82, 87.500], [87, 86.500], [92, 81.500]]]],
    motif: `<path d="${plume("M28 49.500Q66 46.500 104 49", 2.200, FUS)}" fill="#ecc450" opacity=".6"/>`,
    reflet: "M60 36Q86 29.500 108 36.500", pect: ["M101 63C97 74.500 86 79.500 75 77.500C79 67 89 61 101 63Z", [99, 64], [[78, 75.500], [84, 76.500], [91, 72.500]]],
    oeil: [112.500, 46.500, 6.500], joue: [113.500, 60], bouche: bouche("M134.600 66q-4.500 2.600 -9 .4", "#4a4c58"),
    devant: `<path d="M133.500 56.500C128 53.500 121 55 118.500 60.500C116.500 65.500 112 67.500 107.500 65.500C109 71.500 117 74.500 123.500 70C128.500 66.500 131 62 135 60.500Z" fill="#6c6e7a" stroke="#4a4c58" stroke-width=".7" stroke-linejoin="round"/><path d="M134 57C139 54.500 144 57 145.500 62C146.300 65.500 147.800 67 149.300 66.300C149 71 143.500 73 139.500 69.500C136.500 66.500 136 62.500 133.500 60.500Z" fill="#5e606c" stroke="#4a4c58" stroke-width=".7" stroke-linejoin="round"/><path d="${plume("M131.500 57.500Q123.500 57 121 62.500Q118.500 67.500 113.500 68.500", 1.100, FUS)}${plume("M131 60.500Q126.500 62 124 65.500Q121 69 117 70", 0.900, FUS)}${plume("M138 58.500Q142.500 60 143.500 64.500Q144.500 67.500 146 68.300", 0.900, FUS)}" fill="#b4b6c2" opacity=".9"/>`,
  });

  const glacier = () => poisson({
    C: "M138.500 56.500C134 45 114 36 89 35.500C64 35 46 44 31 49Q24.500 53 31 57C46 63 64 73.500 89 74C114 74 133.500 68.500 139 60.500Q139.500 58.500 138.500 56.500Z",
    dos: "#6cb0dc", flanc: "#b8e2f6", ventre: "#fbfeff", n1: "#b4def4", n2: "#ffffff", ombre: "#1e4a78", iris: "#3aa0e8", ec: 5.400, lueur: "#bfe8ff",
    nag: [["M34 49.500C29 38 23 29 15 21L12.500 28 5 26.500 7 36 1.500 40 7.500 48 2.500 54 7 61 1 69 7 74 4 84 12.500 81 17 87C25 79 30 67 34 56.500Z", [31, 53], [[15, 24], [6, 28.500], [4, 40], [5, 54], [4, 69], [7, 82], [17, 84]]],
      ["M110 39.500C108 30 107 24 106 17L99 19 95 6 86.500 12.500 80 3.500 73 13 64.500 9 61.500 20 53 21 53.500 31 48 34 50 45Z", [81, 38], [[50, 35], [55, 23], [65, 12], [80, 6.500], [94.500, 9], [105, 19]]],
      ["M64 70C63 76 60 81 57 85.500L52.500 81.500 45 85.500C48 79 47 71.500 48.500 64Z", [56, 68.500], [[47.500, 83], [52.500, 79.500], [57.500, 82]]],
      ["M97 73.500C96 80 93 84 90 88L85.500 84 78.500 87.500C81.500 82.500 82.500 78 83 73.500Z", [90, 74], [[81, 85], [86, 82], [90.500, 85]]]],
    motif: `<g fill="#fff" opacity=".38"><path d="M40 46L52 41 57 50 46 55Z"/><path d="M60 40L74 37 77 48 64 51Z"/><path d="M82 37L97 38 95 49 84 48Z"/><path d="M66 54L80 51 84 62 70 65Z"/><path d="M87 52L99 52 98 63 89 62Z"/></g>`,
    reflet: "M62 42Q87 37 109 42", pect: ["M103 63.500C99 74.500 88 79.500 77 77.500C81 67.500 91 61.500 103 63.500Z", [101, 64.500], [[80, 75.500], [86, 76.500], [93, 72.500]]], p1: "#94cdec", p2: "#ffffff",
    oeil: [115.500, 51, 6.300], joue: [119, 63], bouche: bouche("M139.200 60q-6 3.500 -12 .8", "#2c608c"),
    devant: eclats([[124, 22, 3.600], [34, 16, 3], [134, 82, 2.800]], "#f0fbff"),
  });

  const nuitpac = () => poisson({
    C: "M138.500 57C134 44.500 114 34 89 33.500C64 33 46 43 31 48.500Q24.500 53 31 57.500C46 64 64 75.500 89 76C114 76 133.500 70 139 61.500Q139.500 59.500 138.500 57Z",
    dos: "#0c1444", flanc: "#23348c", ventre: "#7088dc", n1: "#1e2c8c", n2: "#7c98ff", ombre: "#02041c", iris: "#ffe07a", ec: 5.600, lueur: "#6a8aff",
    nag: [["M34 49C30 35 23 21 12 17.500C2 18 -1 31 3.500 44C6.500 55 .5 68 -1 81C-1.500 92 7 96 14 89.500C24 81 30 69 34 57Z", [31, 53], [[11, 21], [3.500, 31], [6, 44], [7, 56], [3.500, 70], [2.500, 83], [9, 90]]],
      ["M111 39C105 30 102 17 103.500 5C87 0 69 4.500 58 16C51 24 49.500 34 48 45Z", [82, 37], [[52, 32], [58, 20], [67.500, 11], [79, 5.500], [91, 4.500], [101, 7], [104.500, 22]]],
      ["M64 72C63 83 54 90 43 89C47 81.500 46.500 74 48.500 66Z", [56, 70], [[46.500, 87], [52.500, 86], [59.500, 80]]],
      ["M97 75.500C96 86.500 88 92.500 78 91.500C81.500 85.500 83 80.500 83 75.500Z", [90, 76], [[81.500, 89.500], [87, 88], [92, 82]]]],
    motif: `<path d="M22 60Q44 48 66 52Q88 56 112 44L112 53Q90 64 66 60Q46 57 26 66Z" fill="#a8b8ff" opacity=".26"/>`,
    motif2: taches([[42, 50.500, 3, 3], [55, 45, 3.800, 3.800], [58, 60, 3.200, 3.200], [71, 41, 3.200, 3.200], [73, 54, 4.200, 4.200], [72, 68, 2.800, 2.800], [88, 43.500, 3.800, 3.800], [90, 58, 3, 3]], "#ffe9a0", 0.22) + taches([[42, 50.500, 1.500, 1.500], [55, 45, 2, 2], [58, 60, 1.700, 1.700], [71, 41, 1.700, 1.700], [73, 54, 2.200, 2.200], [72, 68, 1.400, 1.400], [88, 43.500, 2, 2], [90, 58, 1.500, 1.500], [49, 55.500, 0.700, 0.700], [64, 48.500, 0.800, 0.800], [66, 62, 0.700, 0.700], [81, 48, 0.800, 0.800], [80, 63, 0.900, 0.900], [97, 50.500, 0.800, 0.800]], "#fff6c6", 0.95),
    reflet: "M62 41Q87 35.500 109 41", pect: ["M103 65C99 77.500 87 83.500 74 81C78 69.500 90 62.500 103 65Z", [101, 66], [[77, 79], [84, 80], [92, 75.500]]], p1: "#2434a0", p2: "#90a8ff",
    oeil: [115.500, 51, 6.500], joue: [119, 63.500], jc: "#ff86b8", bouche: bouche("M139.200 61q-6 3.500 -12 .8", "#060a28"),
    devant: eclats([[24, 10, 4], [130, 18, 4.200], [142, 37, 3], [34, 90, 3], [122, 88, 3.200]], "#fff6d0"),
  });

  const cuivrerosete = () => poisson({
    C: "M136.500 57C132 44 113 31.500 89 31C65 31 47 42 32 48.500Q25.500 53 32 57.500C47 65 65 76.500 89 77C113 77 132 71 137 62Q137.500 59.500 136.500 57Z",
    dos: "#ae5e44", flanc: "#e8a084", ventre: "#ffeade", n1: "#28c49a", n2: "#a8ffe4", ombre: "#5a2020", iris: "#38d0a4", ec: 6, lueur: "#ff9ac0",
    nag: [["M35 49C31 36 24 24 13 20.500C5 20 1 28 3 37C9 41 11 46 10.500 53C11 60 9 65 3 69.500C1 79 5 87 13 86.500C24 83 31 70 35 57Z", [32, 53], [[13, 24], [5.500, 32], [11, 44], [12.500, 53], [11, 62], [5.500, 74], [13, 83]]],
      ["M108 36.500C108 28 107 22 109 14C103 15 100 13 97 7.500C91 11 86 9 81 4.500C77 10 71 11 65 9.500C63 16 59 19 53 20.500C54 27 52 34 50 43Z", [81, 34.500], [[54, 23], [65, 12.500], [81, 7.500], [96, 10.500], [106, 17]]],
      ["M65 73C64 83 57 89.500 45 88.500C48 81.500 48 74 49.500 67Z", [57, 71], [[48, 86.500], [54, 85.500], [60.500, 79.500]]],
      ["M97 76.500C96 87 88 92 78 91C81.500 86 83 81 83 76.500Z", [90, 77], [[81.500, 89], [87, 87.500], [92, 82]]]],
    motif2: taches([[44, 51, 2.600, 1.900, -20], [55, 46, 3, 2.200, -15], [57, 58, 2.800, 2, 15], [69, 41, 3, 2.200, -10], [71, 53, 3.400, 2.500], [70, 66, 2.800, 2, 15], [85, 45, 3.200, 2.300], [87, 60, 2.800, 2]], "#ff8fb4", 0.5) + `<path d="${plume("M30 53Q66 50.500 104 53", 1.800, FUS)}" fill="#7cf4d0" opacity=".85"/>`,
    reflet: "M62 39Q86 33 108 40", pect: ["M102 65.500C98 77.500 86 83 73 81C77.500 70 89 63.500 102 65.500Z", [100, 66.500], [[76.500, 79], [83.500, 80], [91.500, 75.500]]],
    oeil: [113.500, 51, 6.600], joue: [117.500, 64], bouche: bouche("M137.300 61.500q-6 3.500 -12 .8", "#703026"),
    devant: eclats([[27, 12, 4], [126, 20, 3.800], [140, 38, 3], [30, 91, 3]], "#fff4ea"),
  });

  const luminose = () => poisson({
    C: "M136 59.500C132 45.500 113 32.500 88 32C64 32 46 43.500 31 50Q24.500 54.500 31 59C46 66.500 64 79.500 88 80C112 80 132 74 136.500 65Q137 62 136 59.500Z",
    dos: "#c07c14", flanc: "#f4b840", ventre: "#fff6c8", n1: "#eca828", n2: "#fff0a8", ombre: "#5c3400", iris: "#e88a1a", ec: 6.200, lueur: "#ffc050",
    derriere: `<path d="${plume("M106 38C105 24 113 12.500 124 11.500Q131.500 11.500 134 18", 3.200, (t) => 1 - 0.5 * t)}" fill="#d8962a"/>` + `<defs><radialGradient id="lc909c"><stop offset=".2" stop-color="#fff0a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe070" stop-opacity="0"/></radialGradient></defs><circle cx="134.500" cy="22.500" r="15.400" fill="url(#lc909c)"/><circle cx="134.500" cy="22.500" r="4.800" fill="#fff2a4"/><circle cx="133" cy="21" r="1.800" fill="#fff"/>`,
    nag: [["M34 50.500C29 38 22 27 12 24.500C2.500 26 0 38 4 50C6.500 60 1.500 71 1 82C1.500 90.500 9 91.500 15.500 86C25 78.500 30 68 34 58.500Z", [31, 54.500], [[11, 28], [4.500, 37], [7, 48.500], [8, 59], [5, 70], [4, 81], [10, 87]]],
      ["M103 37C97 28 94 17 94.500 7C79 3 64 8.500 55 20C49.500 28 48.500 37 47.500 46Z", [77, 36.500], [[51.500, 35], [56, 24], [64, 14.500], [74, 9], [84.500, 7], [92, 9], [95.500, 22]]],
      ["M64 74.500C63 85 55 91 44 90C47.500 83.500 47 76 48.500 69Z", [56, 73], [[47, 88], [53, 87], [59.500, 81]]],
      ["M96 79.500C95 89 87 93.500 77.500 92.500C80.500 87.500 82 83.500 82 79.500Z", [89, 80], [[80.500, 90.500], [86, 89.500], [91, 85]]]],
    motif2: taches([[43, 53, 3, 3], [55, 47, 3.600, 3.600], [57, 62, 3.200, 3.200], [70, 42, 3.200, 3.200], [72, 56, 4, 4], [71, 70, 3, 3], [86, 47, 3.600, 3.600], [87, 63, 3, 3]], "#fff8c0", 0.4) + taches([[43, 53, 1.300, 1.300], [55, 47, 1.700, 1.700], [57, 62, 1.500, 1.500], [70, 42, 1.500, 1.500], [72, 56, 1.900, 1.900], [71, 70, 1.300, 1.300], [86, 47, 1.700, 1.700], [87, 63, 1.300, 1.300]], "#fffdea", 0.9),
    reflet: "M60 40.500Q85 34.500 107 41.500", pect: ["M101 67.500C97 79 86 84.500 74 82.500C78 71.500 89 65.500 101 67.500Z", [99, 68.500], [[77, 80.500], [83.500, 81.500], [91, 77]]],
    oeil: [112.500, 52.500, 6.700], joue: [116.500, 66], bouche: bouche("M136.800 64.500q-6 3.500 -12 .8", "#7a4406"),
    devant: eclats([[22, 13, 3.200], [142, 42, 3], [124, 90, 3]], "#fff6c8"),
  });

  const pinmarais = () => poisson({
    C: "M137.500 58C133 46 113 35.500 88 35C64 35 46 45 32 50Q25.500 54 32 58C46 64.500 64 75.500 88 76C113 76 132.500 70.500 138 62Q138.500 60 137.500 58Z",
    dos: "#123e2a", flanc: "#33744f", ventre: "#b4dcc0", n1: "#22684a", n2: "#7cd8a8", ombre: "#021a10", iris: "#8affd0", ec: 5.600, lueur: "#4affb0",
    derriere: `<path d="${[["M52 45C49 34 42 28 35 31", 3], ["M60 42C58 27 50 17 41 19", 3.400], ["M69 40C68 22 61 10 50 10", 3.600], ["M78 39C78 20 73 6 63 4", 3.800], ["M87 39C88 21 85 8 76 6", 3.700], ["M96 40C98 25 96 14 89 11", 3.500], ["M104 42C107 31 106 22 100 19", 3]].map(([d, l]) => plume(d, l, (t) => (1 - 0.8 * t) * 0.62)).join("")}" fill="#3fc48c"/><path d="${["M52 45C49 34 42 28 35 31", "M60 42C58 27 50 17 41 19", "M69 40C68 22 61 10 50 10", "M78 39C78 20 73 6 63 4", "M87 39C88 21 85 8 76 6", "M96 40C98 25 96 14 89 11", "M104 42C107 31 106 22 100 19"].flatMap((d) => { const P = contour(d, 9); return P.slice(3, -1).map(([x, y], i) => { const [u, v] = P[i + 4], h = Math.hypot(u - x, v - y), a = (u - x) / h, b = (v - y) / h, l = 4.600 - i * 0.42; return [1, -1].map((c) => { const fx = a * 0.62 - b * 0.78 * c, fy = b * 0.62 + a * 0.78 * c; return `M${nb(x - a * 0.9)} ${nb(y - b * 0.9)}Q${nb(x + fx * l * 0.5 - a * 0.9)} ${nb(y + fy * l * 0.5 - b * 0.9)} ${nb(x + fx * l)} ${nb(y + fy * l)}Q${nb(x + fx * l * 0.5 + a * 0.9)} ${nb(y + fy * l * 0.5 + b * 0.9)} ${nb(x + a * 0.9)} ${nb(y + b * 0.9)}Z`; }).join(""); }); }).join("")}" fill="#8affd0" opacity=".9"/>`,
    nag: [["M35 50C29 41 21 35.500 12 36.500C4.500 39 3 47 3.500 54C3 61 4.500 69 12 71.500C21 72.500 29 67 35 58Z", [33, 54], [[13, 39.500], [7.500, 44], [6, 50.500], [6, 57.500], [7.500, 64], [13, 68.500]]],
      ["M64 72C63 82 55 88 45 87C48 80.500 47 73.500 48.500 66.500Z", [56, 70.500], [[48, 85], [53.500, 84], [59.500, 78]]],
      ["M97 75.500C96 85.500 88 90.500 79 89.500C82 84.500 83 80 83 75.500Z", [90, 76], [[82, 87.500], [87, 86.500], [92, 81.500]]]],
    motif2: taches([[42, 52.500, 1.700, 1.500], [52, 47.500, 2.300, 2], [54, 58.500, 2.600, 2.300], [66, 43.500, 2, 1.800], [68, 54, 2.900, 2.500], [68, 67, 2.200, 1.900], [82, 47, 2.700, 2.300], [84, 60, 2, 1.800], [95, 47.500, 1.700, 1.500]], "#e2f4ea", 0.88),
    reflet: "M62 42.500Q86 37.500 108 42", pect: ["M102 65.500C98 76.500 87 81.500 76 79.500C80 69.500 90 63.500 102 65.500Z", [100, 66.500], [[79, 77.500], [85, 78.500], [92, 74.500]]], p1: "#256e4e", p2: "#8ae4b4",
    oeil: [114.500, 52, 6.400], joue: [118, 64.500], bouche: bouche("M138.200 61.500q-6 3.500 -12 .8", "#06281a"),
  });

  const argentine = () => poisson({
    C: "M139.500 52.500C134 43.500 114 35.500 89 35C64 34.500 46 42.500 32 46.500Q25.500 50 32 53.500C46 57.500 64 66 89 66.500C114 66.500 134 62 140 56Q140.500 54 139.500 52.500Z",
    dos: "#a294c8", flanc: "#dad2ee", ventre: "#ffffff", n1: "#e484b4", n2: "#ffdcec", ombre: "#3a2a5a", iris: "#e0a83a", ec: 4.600,
    nag: [["M35 46.500C28 34 17 20 4 12C10 24 13.500 37 13.500 50C13.500 63 10 76 4 88C17 80 28 66 35 53.500Z", [32, 50], [[8, 18], [12.500, 29], [15.500, 40], [16, 50], [15.500, 60], [12.500, 71], [8, 82]]],
      ["M99 37C97 25 86 17 72 17C75 25 73 33 73 40Z", [85, 38], [[75, 19.500], [81, 20.500], [88, 24.500], [94, 30.500]]],
      ["M65 63.500C64 73.500 56 79 46.500 78C49.500 71.500 48.500 65 50 58Z", [57, 62], [[49.500, 76], [54.500, 75], [60, 69.500]]],
      ["M98 66C97 75 89 79.500 80 78.500C83 74 84 70 84 66Z", [91, 67], [[83, 76.500], [88, 75.500], [93, 71.500]]]],
    motif: `<path d="${plume("M24 50Q68 47.800 110 50.500", 5.400, (t) => Math.min(1, t * 5) ** 0.6 * Math.min(1, (1 - t) * 3) ** 0.7)}" fill="#e4ac30" opacity=".95"/><path d="${plume("M30 48.900Q68 46.600 103 49", 1.400, FUS)}" fill="#ffecac" opacity=".85"/>`,
    reflet: "M62 40.500Q88 36.500 110 41", pect: ["M104 58.500C100 69 89 73.500 79 72C82.500 62.500 93 56.500 104 58.500Z", [102, 59.500], [[82, 70], [88, 70.500], [95, 67]]],
    oeil: [116.500, 47.500, 6], joue: [120, 58.500], bouche: bouche("M140.200 55.500q-6 3.500 -12 .8", "#5a4884"),
  });

  const L = [
    { id: "a17", n: "Zigui", r: "u", l: 90, d: zigui },
    { id: "a18", n: "Sonde Verte", r: "u", l: 84, d: sondeverte },
    { id: "a19", n: "Reflet scieur", r: "r", l: 104, d: scieur },
    { id: "a20", n: "Voiliage", r: "r", l: 106, d: voiliage },
    { id: "a21", n: "Longue mâchoire", r: "r", l: 114, d: machoire },
    { id: "a22", n: "Orangé lunaire", r: "r", l: 104, d: lunaire },
    { id: "a23", n: "Moustacho", r: "r", l: 106, d: moustacho },
    { id: "a24", n: "Glacier des mers", r: "r", l: 106, d: glacier },
    { id: "a25", n: "Nuit des pacifiques", r: "e", l: 122, d: nuitpac },
    { id: "a26", n: "Cuivre roseté", r: "e", l: 118, d: cuivrerosete },
    { id: "a27", n: "Luminose", r: "e", l: 118, d: luminose },
    { id: "a28", n: "Pin des marais", r: "e", l: 116, d: pinmarais },
    { id: "a29", n: "Argentine lilas", r: "u", l: 92, d: argentine },
    { id: "a05", n: "Fifo", r: "c", l: 74, d: fifo },
    { id: "a06", n: "Fifille", r: "c", l: 66, d: fifille },
    { id: "a07", n: "Cui Vereur", r: "c", l: 82, d: cuivereur },
    { id: "a08", n: "Lavo ando", r: "c", l: 80, d: lavoando },
    { id: "a09", n: "Pico blanco", r: "c", l: 72, d: picoblanco },
    { id: "a10", n: "Orange", r: "u", l: 92, d: orangin },
    { id: "a11", n: "Emerauld ranch", r: "u", l: 92, d: emerauld },
    { id: "a12", n: "Moff fler", r: "u", l: 94, d: mofffler },
    { id: "a13", n: "Cramdoise", r: "u", l: 90, d: cramdoise },
    { id: "a14", n: "Citronelle", r: "u", l: 92, d: citronelle },
    { id: "a15", n: "Perlement", r: "u", l: 90, d: perlement },
    { id: "a16", n: "Novellob", r: "u", l: 92, d: novellob },
    { id: "truiteleo", n: "Truite léopard", r: "r", l: 108, d: truiteleo },
    { id: "arapaima", n: "Arapaïma", r: "e", l: 128, d: arapaima },
    { id: "lanterne", n: "Poisson-lanterne", r: "e", l: 112, d: lanterne },
    { id: "wdaniozebre0", n: "Danio zébré", r: "c", l: 64, d: danio },
    { id: "wbarbeauflamme1", n: "Barbeau flamme", r: "u", l: 96, d: barbeauflamme },
    { id: "warowanadargent2", n: "Arowana d’argent", r: "r", l: 116, d: arowana },
    { id: "wrasboraarlequi3", n: "Rasbora arlequin", r: "c", l: 62, d: rasbora },
    { id: "westurgeonetoil4", n: "Esturgeon étoilé", r: "e", l: 124, d: esturgeonet },
    { id: "a01", n: "Mousseur", r: "c", l: 80, d: mousseur },
    { id: "a02", n: "Fifi", r: "c", l: 62, d: fifi },
    { id: "a03", n: "Fifette", r: "c", l: 76, d: fifette },
    { id: "a04", n: "Olivia", r: "c", l: 82, d: olivia },
    { id: "orfe", n: "Ide dorée", r: "u", l: 84, d: orfe },
    { id: "truitemer", n: "Truite de mer", r: "u", l: 96, d: truitemer },
    { id: "bar", n: "Bar rayé", r: "u", l: 98, d: bar },
    { id: "truitefont", n: "Omble de fontaine", r: "u", l: 90, d: truitefont },
    { id: "barbue", n: "Barbue de rivière", r: "u", l: 100, d: barbue },
    { id: "sandrevolga", n: "Sandre de Volga", r: "u", l: 94, d: sandrevolga },
    { id: "tanchedoree", n: "Tanche dorée", r: "u", l: 90, d: tanchedoree },
    { id: "spatule", n: "Poisson-spatule", r: "r", l: 122, d: spatule },
    { id: "lepisoste", n: "Lépisosté", r: "r", l: 122, d: lepisoste },
    { id: "brochettigre", n: "Brochet tigre", r: "r", l: 116, d: brochettigre },
    { id: "sockeye", n: "Saumon rouge", r: "r", l: 110, d: sockeye },
    { id: "gymnote", n: "Anguille électrique", r: "r", l: 126, d: gymnote },
    { id: "ide", n: "Ide mélanote", r: "c", l: 84, d: ide },
    { id: "bordeliere", n: "Brème bordelière", r: "c", l: 78, d: bordeliere },
    { id: "pseudoras", n: "Pseudorasbora", r: "c", l: 66, d: pseudoras },
    { id: "epinochette", n: "Épinochette", r: "c", l: 62, d: epinochette },
    { id: "mulet", n: "Mulet porc", r: "c", l: 90, d: mulet },
    { id: "gobie", n: "Gobie fluviatile", r: "c", l: 68, d: gobie },
    { id: "barbotte", n: "Barbotte brune", r: "c", l: 80, d: barbotte },
    { id: "alose", n: "Alose feinte", r: "u", l: 92, d: alose },
    { id: "carpecuir", n: "Carpe cuir", r: "u", l: 96, d: carpecuir },
    { id: "amour", n: "Amour blanc", r: "u", l: 100, d: amour },
    { id: "ombrearc", n: "Ombre arctique", r: "u", l: 92, d: ombrearc },
    { id: "crappie", n: "Crapet noir", r: "u", l: 84, d: crappie },
    { id: "omble", n: "Omble chevalier", r: "r", l: 106, d: omble },
    { id: "huchon", n: "Huchon", r: "r", l: 122, d: huchon },
    { id: "coregone", n: "Corégone", r: "r", l: 104, d: coregone },
    { id: "marbree", n: "Truite marbrée", r: "r", l: 110, d: marbree },
    { id: "anguille", n: "Anguille argentée", r: "r", l: 124, d: anguille },
    { id: "vairon", n: "Vairon", r: "c", l: 66, d: vairon },
    { id: "bouviere", n: "Bouvière", r: "c", l: 66, d: bouviere },
    { id: "chabot", n: "Chabot", r: "c", l: 74, d: chabot },
    { id: "lamproie", n: "Lamproie de Planer", r: "c", l: 88, d: lamproie },
    { id: "soleil", n: "Poisson-soleil", r: "c", l: 76, d: soleil },
    { id: "gambusie", n: "Gambusie", r: "c", l: 62, d: gambusie },
    { id: "able", n: "Able de Heckel", r: "c", l: 66, d: able },
    { id: "spirlin", n: "Spirlin", r: "c", l: 70, d: spirlin },
    { id: "tanche", n: "Tanche", r: "u", l: 92, d: tanche },
    { id: "fario", n: "Truite fario", r: "u", l: 92, d: fario },
    { id: "miroir", n: "Carpe miroir", r: "u", l: 98, d: miroir },
    { id: "sandre", n: "Sandre", r: "u", l: 102, d: sandre },
    { id: "blackbass", n: "Black-bass", r: "u", l: 94, d: blackbass },
    { id: "ombre", n: "Ombre commun", r: "u", l: 92, d: ombre },
    { id: "barbeau", n: "Barbeau", r: "u", l: 98, d: barbeau },
    { id: "truitelac", n: "Truite de lac", r: "u", l: 98, d: truitelac },
    { id: "lotte", n: "Lotte", r: "u", l: 98, d: lotte },
    { id: "aspe", n: "Aspe", r: "u", l: 100, d: aspe },
    { id: "saumon", n: "Saumon", r: "r", l: 114, d: saumon },
    { id: "gardon", n: "Gardon", r: "c", l: 78, d: gardon },
    { id: "ablette", n: "Ablette", r: "c", l: 70, d: ablette },
    { id: "goujon", n: "Goujon", r: "c", l: 70, d: goujon },
    { id: "rotengle", n: "Rotengle", r: "c", l: 78, d: rotengle },
    { id: "breme", n: "Brème", r: "c", l: 86, d: breme },
    { id: "vandoise", n: "Vandoise", r: "c", l: 76, d: vandoise },
    { id: "chevesne", n: "Chevesne", r: "c", l: 90, d: chevesne },
    { id: "carassin", n: "Carassin", r: "c", l: 78, d: carassin },
    { id: "loche", n: "Loche franche", r: "c", l: 70, d: loche },
    { id: "epinoche", n: "Épinoche", r: "c", l: 64, d: epinoche },
    { id: "hotu", n: "Hotu", r: "c", l: 82, d: hotu },
    { id: "gremille", n: "Grémille", r: "c", l: 72, d: gremille },
    { id: "perche", n: "Perche", r: "c", l: 82, d: perche },
    { id: "carpe", n: "Carpe", r: "u", l: 96, d: carpe },
    { id: "truite", n: "Truite arc-en-ciel", r: "u", l: 92, d: truite },
    { id: "brochet", n: "Brochet", r: "r", l: 112, d: brochet },
    { id: "piranha", n: "Piranha", r: "r", l: 90, d: piranha },
    { id: "silure", n: "Poisson-chat géant", r: "e", l: 128, d: silure },
    { id: "esturgeon", n: "Esturgeon", r: "e", l: 124, d: esturgeon },
    { id: "koidor", n: "Koï dorée", r: "e", w: 2, l: 112, d: koidor },
  ];
  const P = Object.fromEntries(L.map((p) => [p.id, p])), FAITS = {};
  const svg = (id) => FAITS[id] || (FAITS[id] = P[id].d());
  if (typeof fishSVG === "function") {
    /* chaque copie a ses dégradés à elle : une copie cachée ne vide pas les autres */
    let n = 0;
    const avant = fishSVG;
    fishSVG = function (e) {
      return e && P[e.id] && !P[e.id].w && !e.wd ? svg(e.id).replace(/lc(?=\d)/g, `lk${(++n).toString(36)}_`).replace("<svg ", '<svg aria-hidden="true" ') : avant.apply(this, arguments);
    };
  }
  /* l = longueur dans l'eau, en pixels d'un écran de 384 */
  return { a: (id) => !!P[id], svg, l: (id) => P[id].l, ids: L.map((p) => p.id) };
})();
