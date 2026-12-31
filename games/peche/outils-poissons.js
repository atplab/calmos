/* Pêche : les outils de dessin des poissons, partagés par le Lac (poissons-lac.js) et les Cerisiers (poissons-cerisiers.js). Style validé le
   30 déc. 2026 : écailles, nageoires à rayons attachées au corps, œil, joue, bouche qui continue de l'autre côté. Repère 150 × 100, tête à droite. */
window.PEDES = (() => {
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

  /* allège un dessin fini : points inutiles des lignes brisées retirés (tolérance tol), coordonnées relatives, séparateurs minimum */
  const leger = (svg, tol = 0.02) => {
    const f = (v) => { const s = String(Math.round(v * 100) / 100); return s.replace(/^(-?)0\./, "$1."); };
    const joint = (a) => a.reduce((s, v) => { const t = f(v); return s + (s === "" || t[0] === "-" || (t[0] === "." && /\.\d*$/.test(s.match(/[^ -]*$/)[0])) ? "" : " ") + t; }, "");
    const dp = (P) => { const G = new Uint8Array(P.length); G[0] = G[P.length - 1] = 1; const S = [[0, P.length - 1]]; while (S.length) { const [a, b] = S.pop(); let m = 0, k = 0; const [x, y] = P[a], dx = P[b][0] - x, dy = P[b][1] - y, l2 = dx * dx + dy * dy; for (let i = a + 1; i < b; i++) { const u = P[i][0] - x, v = P[i][1] - y, t = l2 ? Math.max(0, Math.min(1, (u * dx + v * dy) / l2)) : 0, d = Math.hypot(u - t * dx, v - t * dy); if (d > m) { m = d; k = i; } } if (m > tol) { G[k] = 1; S.push([a, k], [k, b]); } } return P.filter((_, i) => G[i]); };
    const un = (d) => {
      if (/[^MLQCZz\d\s.,\-]/.test(d)) return d;
      const T = d.match(/[A-Za-z]|-?\d*\.?\d+/g); let i = 0, c = "", x = 0, y = 0, sx = 0, sy = 0, r = "", L = null;
      const R = (v) => Math.round(v * 100) / 100, sortL = () => { if (!L) return; let s = [], px = L[0][0], py = L[0][1]; dp(L).slice(1).forEach(([a, b]) => { s.push(a - px, b - py); px = a; py = b; }); r += "l" + joint(s); L = null; };
      while (i < T.length) {
        if (/[A-Za-z]/.test(T[i])) { c = T[i++]; if (c === "Z" || c === "z") { sortL(); r += "z"; x = sx; y = sy; continue; } }
        const n = c === "Q" ? 2 : c === "C" ? 3 : 1, p = []; for (let k = 0; k < n; k++) p.push([R(+T[i++]), R(+T[i++])]);
        if (p.some((q) => q.some(Number.isNaN))) return d;
        if (c === "L") { (L = L || [[x, y]]).push(p[0]); [x, y] = p[0]; continue; }
        sortL();
        if (c === "M") { r += "M" + joint(p[0]); [x, y] = [sx, sy] = p[0]; c = "L"; continue; }
        r += c.toLowerCase() + joint(p.flatMap(([a, b]) => [a - x, b - y])); [x, y] = p[n - 1];
      }
      sortL(); return r;
    };
    return svg.replace(/ d="([^"]+)"/g, (m, d) => ` d="${un(d)}"`).replace(/>\s+</g, "><");
  };

  /* un almanach de dessins : D = { identifiant : fonction qui dessine }. Chacun n'est calculé qu'au premier besoin, puis allégé et gardé */
  const album = (D) => { const F = {}; return (id) => F[id] || (F[id] = leger(D[id]())); };
  /* une copie pour la page, avec des identifiants à elle : une copie cachée ne vide pas les dégradés des autres */
  let copies = 0;
  const copie = (svg) => { const p = `k${(++copies).toString(36)}_`; return svg.replace(/( id="|url\(#|href="#)/g, `$1${p}`).replace("<svg ", '<svg aria-hidden="true" '); };
  /* fishSVG (panier, almanach, prise, aquarium…) donne ces dessins aux espèces choisies par oui(espèce) */
  function partout(oui, svg) {
    if (typeof fishSVG !== "function") return;
    const avant = fishSVG;
    fishSVG = function (e) { return e && oui(e) ? copie(svg(e.id)) : avant.apply(this, arguments); };
  }
  return { lg, nb, plume, contour, attache, levres, FUS, LEV, BAR, rayons, oeil, taches, eclats, poisson, bouche, barbe, album, partout };
})();
