/* Pierres de l'Atlantide peintes comme le marbre du fond (fonds-atlantide.js : S.col, K.patine, K.fissure, K.troncon), en SVG
   (26 déc. 2026, « les colones etx ressemblent pas au fond »). Même cadrage, mêmes silhouettes, mêmes parties animées que le dessin
   d'origine ; utilisé par accord-fonds.js, seulement dans le bassin de l'Atlantide. La mousse suit toujours le bord de la pierre.
   Deux jeux de couleurs, fondus avec --sun (color-mix ; sans color-mix, les teintes de jour restent). */
(() => {
  if (typeof DECO === "undefined" || !window.AQD2 || !window.AQACCORD) return;
  const { TAU, f1, mix, D, sol, arc, blob, branche, rrect, ell, rng } = Object.assign({}, AQPEINT.O, { blob: AQPEINT.blob }),
    { ton } = AQPEINT, { li, pts } = AQD2.H;
  /* teintes du fond ; la nuit, le bassin assombrit déjà de 20 % */
  const NUIT = { p: "#98c4c4", p2: "#2f6778", om: "#0c3348", cl: "#dcf5ef", or: "#e0b765", or2: "#8f7446", mo: "#4a9480", mo2: "#1f5f60" };
  const JOUR = { p: "#dfe3cd", p2: "#5f9995", om: "#1e5a64", cl: "#fffdf0", or: "#eecb74", or2: "#b98d4a", mo: "#7db47c", mo2: "#3f8272" };
  let C = JOUR;
  const mx = mix, P = (o) => D(o);
  let pre = "", n = 0, defs = "";
  const deb = (id) => ((pre = "mb" + id), (n = 0), (defs = ""));
  /* dégradé en coordonnées du dessin */
  const lin = (x0, y0, x1, y1, S) => { const i = pre + n++; defs += `<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}">${S.map(([k, c, o]) => `<stop offset="${k}" stop-color="${c}"${o != null ? ` stop-opacity="${o}"` : ""}/>`).join("")}</linearGradient>`; return `url(#${i})`; };
  const MARB = (x0, y0, x1, y1, f = 0) => lin(x0, y0, x1, y1, [[0, mx(C.p, C.p2, 0.22 + f)], [0.24, mx(mx(C.p, C.cl, 0.35), C.p2, f)], [0.5, mx(C.p, C.p2, 0.08 + f)], [1, mx(C.p, C.p2, 0.86)]]);
  const fo = (d, c, o) => `<path d="${d}" fill="${c}"${o != null ? ` fill-opacity="${o}"` : ""}/>`;
  const dans = (d, s) => { const i = pre + "c" + n++; defs += `<clipPath id="${i}"><path d="${d}"/></clipPath>`; return `<g clip-path="url(#${i})">${s}</g>`; };
  const L = (Q) => "M" + Q.map(([x, y]) => f1(x) + " " + f1(y)).join("L");
  /* fissure qui se divise : trait clair décalé, trait sombre */
  const fissure = (r, x, y, l, a, w = 0.55) => {
    const T = []; const f = (x, y, l, a, w) => { const Q = [[x, y]], m = Math.max(3, Math.round(l / 3)); for (let i = 0; i < m; i++) { const b = a + (r() - 0.5) * 1.6, p = Q[Q.length - 1]; Q.push([p[0] + (Math.cos(b) * l) / m, p[1] + (Math.sin(b) * l) / m]); if (l > 9 && r() < 0.3) f(...Q[Q.length - 1], l * 0.4, a + (r() < 0.5 ? -0.9 : 0.9), w * 0.6); } T.push([Q, w]); };
    f(x, y, l, a, w);
    return T.map(([Q, w]) => li(L(Q.map((p) => [p[0] + 0.55, p[1]])), C.cl, w, 0.5)).join("") + T.map(([Q, w]) => li(L(Q), C.om, w, 0.62)).join("");
  };
  /* coulures effilées et taches d'algue, sans bord droit */
  const patine = (r, x0, y0, x1, y1, q = 1, sec = 0) => {
    const w = x1 - x0, h = y1 - y0, g1 = lin(0, y0, 0, y1, [[0, C.mo2, 0.3], [0.8, C.mo2, 0]]);
    let d = "", a = "";
    for (let i = 0; !sec && i < Math.max(2, (w / 8) * q); i++) { const x = x0 + r() * w, l = h * (0.3 + r() * 0.5), e = 0.5 + r() * 1; d += `M${f1(x - e * 1.6)} ${f1(y0)}Q${f1(x - e * 0.5)} ${f1(y0 + l * 0.3)} ${f1(x)} ${f1(y0 + l)}Q${f1(x + e * 0.5)} ${f1(y0 + l * 0.3)} ${f1(x + e * 1.6)} ${f1(y0)}z`; }
    for (let i = 0; i < ((w * h) / 130) * q; i++) a += P(blob(x0 + r() * w, y0 + Math.pow(r(), 1.4) * h, 0.7 + r() * 1.3, 0.5 + r() * 0.7, i, 1, 9));
    return fo(d, g1) + fo(a, C.mo, 0.26);
  };
  /* bloc mouluré (bases, socles, tailloirs) */
  const bloc = (x, y, l, e) => `<rect x="${f1(x - l / 2)}" y="${f1(y - e)}" width="${f1(l)}" height="${f1(e)}" rx="${f1(e * 0.28)}" fill="${lin(x - l / 2, 0, x + l / 2, 0, [[0, mx(C.p, C.cl, 0.25)], [0.45, C.p], [1, C.p2]])}"/><rect x="${f1(x - l * 0.46)}" y="${f1(y - e)}" width="${f1(l * 0.8)}" height="${f1(Math.max(0.5, e * 0.16))}" fill="${C.cl}" fill-opacity=".45"/>` + `<rect x="${f1(x - l / 2)}" y="${f1(y - e * 0.14)}" width="${f1(l)}" height="${f1(e * 0.14)}" fill="${C.om}" fill-opacity=".22"/>`;
  /* fût cannelé dans une silhouette donnée */
  const fut = (r, S, x, w, y0, y1, o = {}) => {
    const d = P(S); let s = "";
    const nc = o.nc || 5, pas = w / (nc + 0.3); let a = "", b = "";
    for (let k = 0; k < nc; k++) { const X = x - w / 2 + (k + 0.45) * pas; a += `M${f1(X)} ${y1}V${y0}h${f1(pas * 0.34)}V${y1}z`; b += `M${f1(X + pas * 0.34)} ${y1}V${y0}h${f1(pas * 0.17)}V${y1}z`; }
    s += fo(a, C.p2, 0.5) + fo(b, C.cl, 0.36);
    (o.j || []).forEach((y) => (s += `<rect x="${f1(x - w)}" y="${f1(y)}" width="${f1(2 * w)}" height=".6" fill="${C.om}" fill-opacity=".3"/>`));
    s += `<rect x="${f1(x - w)}" y="${f1(y1 - (y1 - y0) * 0.4)}" width="${f1(2 * w)}" height="${f1((y1 - y0) * 0.4)}" fill="${lin(0, y1, 0, y1 - (y1 - y0) * 0.4, [[0, C.om, 0.3], [1, C.om, 0]])}"/>`;
    s += patine(r, x - w / 2, y0, x + w / 2, y1, o.q || 1) + (o.f || "");
    return fo(d, MARB(x - w / 2, 0, x + w / 2, 0)) + dans(d, s);
  };
  /* mousse posée sur un bord : E = points du bord (de gauche à droite), p = épaisseur vers la pierre ; elle suit la courbe et
     retombe en festons, puis elle est découpée par la pierre (clip). Seul un mince ourlet dépasse, collé au bord. */
  const mousse = (r, clip, E, p = 3) => {
    const N = 26, lg = [0]; for (let i = 1; i < E.length; i++) lg.push(lg[i - 1] + Math.hypot(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1]));
    const T = lg[lg.length - 1], at = (u) => { let i = 1; while (i < E.length - 1 && lg[i] < u * T) i++; const k = (u * T - lg[i - 1]) / (lg[i] - lg[i - 1] || 1), A = E[i - 1], B = E[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, -(B[1] - A[1]) / l, (B[0] - A[0]) / l]; };
    const H = [], B = [], k0 = r() * 6; for (let i = 0; i <= N; i++) { const u = i / N, [x, y, nx, ny] = at(u), f = Math.pow(Math.sin(Math.PI * u), 0.55), v = p * f * (0.62 + 0.38 * Math.abs(Math.sin(u * T * 0.42 + k0))); H.push([x - nx * 0.75 * f, y - ny * 0.75 * f]); B.unshift([x + nx * v, y + ny * v]); }
    const y0 = Math.min(...H.map((q) => q[1])), y1 = Math.max(...B.map((q) => q[1])), g = lin(0, y0, 0, y1, [[0, mx(C.mo, "#ffffff", 0.16)], [1, C.mo2]]);
    const bas = P(H.concat(B)), ourlet = P(H.concat(E.length > 2 ? Array.from({ length: N + 1 }, (_, i) => at(1 - i / N).slice(0, 2)) : E.slice().reverse()));
    return dans(clip, fo(bas, g)) + fo(ourlet, g);
  };
  const arcE = (cx, cy, R, a0, a1) => Array.from({ length: 25 }, (_, i) => { const a = Math.PI + a0 + ((a1 - a0) * i) / 24; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
  /* petite touffe au pied d'une algue */
  const touffe = (x, y, w = 4) => fo(`M${f1(x - w)} ${y}Q${f1(x - w * 0.7)} ${f1(y - w * 0.55)} ${f1(x - w * 0.3)} ${f1(y - w * 0.45)}Q${f1(x)} ${f1(y - w * 0.95)} ${f1(x + w * 0.35)} ${f1(y - w * 0.45)}Q${f1(x + w * 0.8)} ${f1(y - w * 0.5)} ${f1(x + w)} ${y}Q${f1(x)} ${f1(y + w * 0.28)} ${f1(x - w)} ${y}z`, lin(0, y - w * 0.8, 0, y + 1, [[0, C.mo], [1, C.mo2]]));
  const pend = (r, x, y, l, w) => { let o = ""; for (let i = 0; i < 4; i++) { const X = x + (i - 1.5) * w * 0.3, h = l * (0.45 + r() * 0.6); o += li(`M${f1(X)} ${f1(y)}Q${f1(X + (r() - 0.5) * h * 0.3)} ${f1(y + h * 0.5)} ${f1(X + (r() - 0.5) * h * 0.3)} ${f1(y + h)}`, i % 2 ? C.mo : C.mo2, 0.8 + r() * 0.6); } return o; };
  /* le dessin d'origine garde ses parties animées : morceaux de premier niveau */
  const morceaux = (s) => { const Q = [], re = /<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g; let n = 0, d = 0, m; while ((m = re.exec(s))) { if (m[1]) n--; else if (!m[3]) n++; if (!n) Q.push(s.slice(d, re.lastIndex)), (d = re.lastIndex); } return Q; };
  const orig = (id) => DECO.find((d) => d.id === id).svg, anime = (id, f) => morceaux(orig(id)).filter((p) => /^<g class="d[p2]/.test(p) && (!f || f(p))).join("");
  const acc = (s) => AQACCORD.couleurs(s, "atlantide");
  const M = {};

  M.arche = () => {
    deb("ar"); const r = rng(7), cx = 50, cy = 52, r1 = 16, r2 = 31; let s = "", bord = "";
    const A = arc(cx, cy, r1, r2, Math.PI, TAU, 40);
    /* anneau d'une pièce, joints fins entre les claveaux, moulure claire au bord */
    let j = ""; for (let i = 1; i < 9; i++) { const a = Math.PI + (i / 9) * Math.PI; j += `M${f1(cx + Math.cos(a) * r1)} ${f1(cy + Math.sin(a) * r1)}L${f1(cx + Math.cos(a) * r2)} ${f1(cy + Math.sin(a) * r2)}`; }
    const arcL = (R) => `M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}`;
    s += fo(P(A), MARB(19, 22, 81, 50)) + dans(P(A), `<path d="${arcL(r1 + 1.6)}" stroke="${C.p2}" stroke-width="3.4" stroke-opacity=".5" fill="none"/>` + `<path d="${arcL(r1 + 4.4)}" stroke="${C.cl}" stroke-width=".8" stroke-opacity=".5" fill="none"/>` + `<path d="${arcL(r2 - 0.7)}" stroke="${C.cl}" stroke-width="1.4" stroke-opacity=".6" fill="none"/>` + `<path d="${arcL(r2 - 2.3)}" stroke="${C.p2}" stroke-width=".7" stroke-opacity=".6" fill="none"/>` + li(j, C.om, 0.65, 0.42) + patine(r, 19, 21, 81, 50, 0.8) + fissure(r, 62, 25, 14, 1.9));
    /* piliers cannelés, tailloir et base, bords ébréchés */
    [[26.5, 0], [73.5, 1]].forEach(([x, k]) => {
      const S = k ? [[x - 6.6, 87], [x - 6.6, 56], [x + 6.6, 56], [x + 6.6, 69], [x + 6.1, 69.8], [x + 5.8, 71.2], [x + 6.3, 72.4], [x + 6.6, 73], [x + 6.6, 87]] : [[x - 6.6, 87], [x - 6.6, 77], [x - 6.2, 75.8], [x - 5.9, 74.6], [x - 6.3, 73.2], [x - 6.6, 72.5], [x - 6.6, 56], [x + 6.6, 56], [x + 6.6, 87]];
      s += fut(r, S, x, 13.2, 55, 87, { nc: 4, j: [66, 76.5], f: fissure(r, x + (k ? -2 : 3), 60, 15, 1.7) }) + bloc(x, 56.4, 16, 4.6) + bloc(x, 87.6, 16, 3.6);
    });
    s += pend(r, 33, 29.4, 8, 5) + pend(r, 68, 29, 6.5, 4) + mousse(r, P(A), arcE(cx, cy, r2, 0.62, 1.12), 4) + mousse(r, P(A), arcE(cx, cy, r2, 1.4, 1.78), 3) + mousse(r, P(A), arcE(cx, cy, r2, 2.02, 2.46), 3.6) + mousse(r, "M18 51.8H35V56H18z", [[18.6, 51.8], [27, 51.8]], 2.6);
    /* runes gravées dans le marbre, sous leur lueur */
    const grav = [...orig("arche").matchAll(/<path d="([^"]+)" stroke="#9fe6ef"/g)].map((m) => li(m[1], C.cl, 2, 0.6) + li(m[1], C.mo2, 1.5, 0.85)).join("");
    return sol(50, 40, 87) + `<defs>${defs}</defs>` + `<g class="stn">${s}${grav}</g>` + acc(anime("arche"));
  };

  M.ruines = () => {
    deb("ru"); const r = rng(5); let o = "";
    /* dalle : pavés du fond, bord cassé */
    const dal = [[1, 78], [5, 75.6], [40, 75.2], [96, 75.6], [134, 75.2], [139, 77.4], [137.6, 81], [139, 86], [1, 86], [2.6, 82]];
    o += fo(P(dal), lin(0, 75, 0, 86, [[0, mx(C.p, C.cl, 0.2)], [0.25, C.p], [1, mx(C.p, C.p2, 0.75)]])) + dans(P(dal), li("M22 75L20 86M47 75L46 86M74 75L75 86M103 75L105 86M127 75L130 86M0 79.6H140", C.om, 0.55, 0.36) + fissure(r, 88, 77, 9, 0.9));
    const col = [[12.5, 72], [12.5, 44], [15, 39.5], [18.5, 43], [22, 36], [25, 41], [27.5, 38.5], [27.5, 72]];
    o += fut(r, col, 20, 15, 34, 72, { nc: 5, j: [58], f: fissure(r, 21, 44, 16, 1.5) }) + bloc(20, 73.6, 18.6, 3) + bloc(20, 76.6, 22, 3.2) + mousse(r, P(col), [[12.5, 44], [15, 39.5], [18.5, 43], [22, 36]], 3.4);
    /* tambour couché (K.troncon) */
    { const x0 = 33, x1 = 56, y0 = 65, y1 = 76; const S = `M${x0} ${y0}H${x1}V${y1}H${x0}z`; let a = "", b = ""; for (let k = 1; k < 5; k++) { const y = y0 + (k / 5) * (y1 - y0); a += `M${x0} ${f1(y)}H${x1}v.8H${x0}z`; b += `M${x0} ${f1(y + 0.8)}H${x1}v.5H${x0}z`; }
      o += fo(S, lin(0, y0, 0, y1, [[0, mx(C.p, C.cl, 0.4)], [0.35, C.p], [1, mx(C.p, C.p2, 0.9)]])) + dans(S, fo(a, C.p2, 0.45) + fo(b, C.cl, 0.32) + patine(r, x0, y0, x1, y1, 0.8, 1)) + `<ellipse cx="${x0}" cy="70.5" rx="3.1" ry="5.5" fill="${lin(30, 65, 36, 76, [[0, mx(C.p, C.cl, 0.3)], [1, mx(C.p, C.p2, 0.55)]])}" stroke="${C.p2}" stroke-width=".5" stroke-opacity=".6"/><ellipse cx="${x0}" cy="70.5" rx="1.5" ry="2.8" fill="none" stroke="${C.p2}" stroke-width=".5" stroke-opacity=".5"/>`; }
    /* pilier et arche brisée */
    /* l'arche et sa cassure ne font qu'une seule pierre */
    const A = arcE(94, 48, 42, 0, 1.55).concat([[96.4, 6.4], [97.6, 8.8], [95.9, 10.7], [97, 13.2], [98.6, 14.6], [97.5, 17.4], [95.6, 18.8], [96.6, 21.6], [95.4, 23.9]], arcE(94, 48, 24, 0, 1.55).reverse());
    let j = ""; [0.27, 0.53, 0.8, 1.06, 1.33].forEach((a) => { const q = Math.PI + a; j += `M${f1(94 + Math.cos(q) * 24)} ${f1(48 + Math.sin(q) * 24)}L${f1(94 + Math.cos(q) * 42)} ${f1(48 + Math.sin(q) * 42)}`; });
    const arcL = (R) => `M${94 - R} 48A${R} ${R} 0 0 1 94 ${48 - R}H100`, gA = MARB(50, 14, 98, 40);
    o += fut(r, [[52.5, 73], [52.5, 48], [69.5, 48], [69.5, 63.2], [69, 64], [68.7, 65.3], [69.1, 66.6], [69.5, 67.2], [69.5, 73]], 61, 17, 47, 73, { nc: 5, j: [60], q: 0.8 }) + bloc(61, 74, 20.6, 2.6) + bloc(61, 76.6, 24, 3);
    o += fo(P(A), gA) + dans(P(A), `<path d="${arcL(25.6)}" stroke="${C.p2}" stroke-width="3.4" stroke-opacity=".5" fill="none"/><path d="${arcL(28.6)}" stroke="${C.cl}" stroke-width=".8" stroke-opacity=".5" fill="none"/><path d="${arcL(41.3)}" stroke="${C.cl}" stroke-width="1.4" stroke-opacity=".6" fill="none"/><path d="${arcL(39.6)}" stroke="${C.p2}" stroke-width=".7" stroke-opacity=".6" fill="none"/>` + li(j, C.om, 0.65, 0.42) + patine(r, 52, 6, 94, 48, 0.6) + fissure(r, 72, 14, 15, 1.2));
    const pa = (a, R) => [94 + Math.cos(Math.PI + a) * R, 48 + Math.sin(Math.PI + a) * R];
    o += bloc(61, 49.6, 20.6, 3.8) + mousse(r, P(A), arcE(94, 48, 42, 0.42, 0.72), 4) + mousse(r, P(A), arcE(94, 48, 42, 0.86, 1.14), 3.4) + mousse(r, P(A), arcE(94, 48, 42, 1.26, 1.47), 2.8) + mousse(r, "M50.7 45.8H71.3V49.6H50.7z", [[51.4, 45.8], [57, 45.8]], 2);
    /* souche et gravats taillés */
    o += fut(r, [[113, 73], [113, 58], [117, 54], [120, 58], [124, 53], [128, 57], [128, 73]], 120.5, 15, 52, 73, { nc: 5, f: fissure(r, 119, 59, 11, 1.7) }) + bloc(120.5, 74, 18.6, 2.6) + bloc(120.5, 76.6, 22, 3);
    [[89, 76.4, 9, 6.4, -8], [98.5, 76.6, 7.4, 4.4, 12], [83.6, 76.4, 4.6, 3, 5]].forEach(([x, y, w, h, a]) => (o += `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" rx="1" fill="${lin(x - w / 2, y - h, x + w / 2, y, [[0, mx(C.p, C.cl, 0.2)], [0.5, C.p], [1, mx(C.p, C.p2, 0.9)]])}"/></g>`));
    const tc = ton("#d97f93"); const cor = (x, y, a, l, w, d) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; let s = branche(x, y, x2, y2, w, tc).join(""); return s + (d ? cor(x2, y2, a - 0.5, l * 0.72, w * 0.7, d - 1) + cor(x2, y2, a + 0.5, l * 0.72, w * 0.7, d - 1) : `<circle cx="${f1(x2)}" cy="${f1(y2)}" r="${f1(w * 0.55)}" fill="${tc.h}"/>`); };
    o += cor(121, 55, -Math.PI / 2, 4, 2.6, 2) + mousse(r, "M113 73V58L117 54L120 58L124 53L128 57V73z", [[120, 58], [124, 53], [128, 57]], 2.6);
    /* devant les algues : touffes au pied, mousse sous l'arche où elles s'accrochent */
    const pend2 = [0.9, 1.22].map((a) => { const [x, y] = pa(a, 24.6); return touffe(x, y + 1, 2.6); }).join(""), ap = [5, 79, 106, 135].map((x) => touffe(x, 81.2, 4)).join("") + pend2;
    return sol(70, 62, 86) + `<defs>${defs}</defs>` + o + acc(anime("ruines")) + ap;
  };

  M.statue = () => {
    deb("st"); const r = rng(9), T = (Q) => D(Q); let o = "";
    const socle = (x0, y0, w, h) => bloc(x0 + w / 2, y0 + h, w, h);
    o += socle(16, 141, 68, 13) + socle(19, 136, 62, 5.4) + socle(22, 126.6, 56, 10) + socle(20, 123.6, 60, 3.4);
    o += dans("M16 124H84V154H16z", patine(r, 18, 126, 82, 153, 0.7) + fissure(r, 66, 127, 22, 1.8));
    /* bandeau d'or du socle, comme les frises du temple */
    o += `<rect x="22" y="134.2" width="56" height="1.7" fill="${lin(22, 0, 78, 0, [[0, mx(C.or, C.cl, 0.3)], [0.5, C.or], [1, C.or2]])}"/>`;
    const gor = lin(66, 0, 81, 0, [[0, mx(C.or, C.cl, 0.4)], [0.5, C.or], [1, C.or2]]);
    o += `<rect x="72.3" y="20" width="2.2" height="104" rx="1" fill="${gor}"/>` + fo("M66.5 30V20Q66.5 25 73.4 26Q80.3 25 80.3 20V30Q80.3 33 73.4 33Q66.5 33 66.5 30Z", gor) + fo("M66.5 20L65.5 14L68 19ZM73.4 19V10L74.8 19ZM80.3 20L81.3 14L78.8 19Z", gor);
    const robe = [[36, 72], [64, 72], [70, 124], [30, 124]]; let a = "", b = "";
    [36, 41.5, 47, 52.5, 58, 63].forEach((x, i) => { const x2 = 50 + (x - 50) * 1.45; a += `M${f1(x)} 78L${f1(x2 - 1.4)} 124h2.8L${f1(x + 0.5)} 78z`; b += `M${f1(x + 0.6)} 78L${f1(x2 + 1.4)} 124h1.2L${f1(x + 1)} 78z`; });
    o += fo(P(robe), MARB(30, 0, 70, 0)) + dans(P(robe), fo(a, C.p2, 0.5) + fo(b, C.cl, 0.45) + `<rect x="28" y="96" width="44" height="28" fill="${lin(0, 124, 0, 98, [[0, C.om, 0.32], [1, C.om, 0]])}"/>` + patine(r, 30, 76, 70, 124, 0.5) + fissure(r, 58, 84, 26, 1.75));
    const bg = pts("M36 62Q29 72 30 82Q30 90 32 96L37 95Q35 88 36 82Q37 74 41 66Z", 40), bd = pts("M63 62Q69 67 70 74Q72 79 72 84L67 86Q66 80 65 76Q63 70 60 66Z", 40);
    o += fo(P(bg), MARB(29, 0, 41, 0));
    const bu = []; for (let i = 0; i <= 30; i++) { const q = Math.PI + (i / 30) * Math.PI; bu.push([50 + Math.cos(q) * 15, 74 + Math.sin(q) * 16]); } bu.push([65, 78], [35, 78]);
    o += fo(P(bu), MARB(35, 60, 66, 74)) + dans(P(bu), li("M37 64Q46 76 64 77M40 61Q50 71 65 71M45 59Q53 66 64 65", C.p2, 1.1, 0.5) + li("M37 65.2Q46 77.2 64 78.2M40 62.2Q50 72.2 65 72.2", C.cl, 0.6, 0.5));
    o += `<rect x="35" y="76.4" width="30" height="2" rx="1" fill="${lin(35, 0, 65, 0, [[0, mx(C.or, C.cl, 0.3)], [0.5, C.or], [1, C.or2]])}"/>`;
    o += fo(P(rrect(46.5, 52, 7, 8, 2)), lin(46, 0, 54, 0, [[0, C.p], [1, mx(C.p, C.p2, 0.8)]])) + fo(P(bd), MARB(60, 0, 73, 0, 0.1));
    o += fo(P(ell(50, 32.5, 5.5, 4.5, 0, 24)), MARB(44, 28, 56, 37)) + fo(P(ell(50, 44, 9.5, 11.5, 0, 36)), MARB(40, 34, 61, 54)) + dans(P(ell(50, 44, 9.5, 11.5, 0, 36)), li("M40 41Q43 34.5 50 34Q57 34.5 60 41M41 38Q45 32.5 50 32.4Q55 32.5 59 38", C.p2, 0.8, 0.55));
    o += li("M45 45Q46.6 46.6 48.2 45M51.8 45Q53.4 46.6 55 45", C.om, 0.9, 0.75) + li("M50 45.6L49.4 48.6H50.6M48.4 51Q50 51.8 51.6 51", C.p2, 0.6, 0.8);
    o += mousse(r, "M20 120.2H80V136H20z", [[31, 120.3], [66, 120.3]], 2.6) + mousse(r, P(bu), bu.slice(2, 12), 3) + mousse(r, "M19 130.6H81V142H19z", [[19.6, 130.7], [33, 130.7]], 2.6);
    return sol(50, 38, 155) + `<defs>${defs}</defs>` + o + acc(anime("statue")) + touffe(22, 136.4, 3.6) + touffe(80, 136.4, 3.6);
  };

  M.colonne = () => {
    deb("co"); const r = rng(3);
    let o = bloc(50, 126, 60, 5.4) + bloc(50, 120.8, 54, 5) + bloc(50, 116.2, 46, 5.4) + bloc(50, 111, 41, 3.4);
    o += fut(r, pts("M31.5 109L34 24L42 18L50 26L58 15L66 22L68.5 109Z", 40), 50, 36, 13, 109, { nc: 5, j: [52, 82], q: 0.7, f: fissure(r, 60, 24, 34, 1.8) + fissure(r, 38, 88, 18, 1.2) }) + mousse(r, P(pts("M31.5 109L34 24L42 18L50 26L58 15L66 22L68.5 109Z", 40)), [[34, 24], [42, 18], [50, 26]], 3.4);
    /* lianes, feuilles et fleurs du dessin d'origine */
    const Q = morceaux(orig("colonne")), i0 = Q.findIndex((p) => /stroke-width="3"/.test(p) && /M30 118/.test(p));
    o += acc(Q.slice(i0).filter((p) => !/d2tas/.test(p)).join(""));
    return sol(50, 32, 127) + `<defs>${defs}</defs>` + o;
  };
  /* petit château devenu petit palais : même cadre, même porte, même fenêtre éclairée et même fanion que le château d'origine */
  M.chateau = () => {
    deb("ch"); const r = rng(12); let o = "";
    const OR = (x0, x1) => lin(x0, 0, x1, 0, [[0, mx(C.or, C.or2, 0.2)], [0.26, mx(C.or, C.cl, 0.45)], [0.55, C.or], [1, C.or2]]);
    const dome = (x, y, R, h, nf) => {
      const d = `M${f1(x - R)} ${y}C${f1(x - R * 1.03)} ${f1(y - h * 0.75)} ${f1(x - R * 0.45)} ${f1(y - h)} ${x} ${f1(y - h)}C${f1(x + R * 0.45)} ${f1(y - h)} ${f1(x + R * 1.03)} ${f1(y - h * 0.75)} ${f1(x + R)} ${y}z`; let a = "", b = "";
      for (let i = 1; i < nf; i++) { const q = (i / nf) * 2 - 1, n = (k) => `M${f1(x + q * R + k)} ${y}C${f1(x + q * R * 1.03 + k)} ${f1(y - h * 0.7)} ${f1(x + q * R * 0.45 + k)} ${f1(y - h * 0.96)} ${x} ${f1(y - h)}`; a += n(0); b += n(-0.5); }
      return fo(d, OR(x - R, x + R)) + dans(d, li(b, C.cl, 0.4, 0.4) + li(a, C.or2, 0.65, 0.7) + `<rect x="${f1(x - R)}" y="${f1(y - h * 0.4)}" width="${f1(2 * R)}" height="${f1(h * 0.4)}" fill="${lin(0, y, 0, y - h * 0.4, [[0, C.or2, 0.4], [1, C.or2, 0]])}"/>`);
    };
    const boule = (x, y, R) => `<rect x="${f1(x - R * 0.35)}" y="${f1(y)}" width="${f1(R * 0.7)}" height="${f1(R * 2.6)}" fill="${C.or2}"/><circle cx="${x}" cy="${y}" r="${R}" fill="${OR(x - R, x + R)}"/>`;
    const pan = (x0, y0, x1, y1, f = "") => { const d = `M${x0} ${y0}H${x1}V${y1}H${x0}z`; return fo(d, MARB(x0, 0, x1, 0)) + dans(d, f + `<rect x="${x0}" y="${f1(y1 - (y1 - y0) * 0.35)}" width="${x1 - x0}" height="${f1((y1 - y0) * 0.35)}" fill="${lin(0, y1, 0, y1 - (y1 - y0) * 0.35, [[0, C.om, 0.26], [1, C.om, 0]])}"/>`); };
    const baie = (x, y, w, h) => { const d = `M${f1(x - w / 2)} ${f1(y + h)}V${f1(y + w / 2)}A${w / 2} ${w / 2} 0 0 1 ${f1(x + w / 2)} ${f1(y + w / 2)}V${f1(y + h)}z`; return fo(d, lin(0, y, 0, y + h, [[0, C.om], [1, mx(C.om, C.p2, 0.75)]])) + li(d, C.cl, 0.5, 0.5); };
    /* tambour et grande coupole */
    o += boule(50, 20.6, 1.5) + pan(38.5, 36, 61.5, 56, li("M38.5 47.5H61.5", C.om, 0.5, 0.3) + patine(r, 39, 37, 61, 52, 0.6)) + baie(43, 40, 3.2, 6.4) + baie(50, 40, 3.4, 6.4) + baie(57, 40, 3.2, 6.4) + bloc(50, 37.6, 26, 2.6) + dome(50, 35, 12, 12.4, 6);
    /* deux tours */
    [[20, 0], [80, 1]].forEach(([x, k]) => {
      o += boule(x, 38.4, 1.1) + pan(x - 7.5, 50, x + 7.5, 95, li(`M${x - 8} 66H${x + 8}M${x - 8} 80H${x + 8}`, C.om, 0.5, 0.3) + patine(r, x - 7.5, 52, x + 7.5, 90, 0.8) + fissure(r, x + (k ? 2 : -2), 81, 11, 1.6)) + baie(x, 56, 4, 7.4) + baie(x, 71, 3.4, 6) + bloc(x, 52, 17.6, 3) + dome(x, 49, 7.6, 9, 4);
    });
    /* façade : mur, quatre colonnes, frise et fronton d'or */
    o += pan(26, 62, 74, 95, li("M26 74H74M26 84H74", C.om, 0.5, 0.22));
    [31.4, 39.4, 60.6, 68.6].forEach((x, i) => { o += fut(r, [[x - 2.4, 93], [x - 2.1, 67], [x + 2.1, 67], [x + 2.4, 93]], x, 4.4, 67, 93, { nc: 3, q: 0.3 }) + bloc(x, 68, 6, 1.8) + bloc(x, 94, 6.2, 2); });
    [35.4, 64.6].forEach((x) => (o += baie(x, 74, 2.8, 8)));
    const F = [[23, 61.4], [50, 49], [77, 61.4]];
    o += bloc(50, 66.6, 52, 5.2) + `<rect x="24.6" y="62.8" width="50.8" height="1.4" fill="${OR(24, 76)}"/>` + fo(L(F) + "z", MARB(23, 0, 77, 0)) + dans(L(F) + "z", patine(r, 28, 52, 72, 61, 0.6)) + `<path d="${L([[22.4, 61.6], [50, 48.8], [77.6, 61.6]])}" fill="none" stroke="${OR(22, 78)}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>` + `<rect x="22" y="60.6" width="56" height="1.5" rx=".5" fill="${OR(22, 78)}"/><circle cx="50" cy="56.4" r="2.5" fill="${OR(47.5, 52.5)}"/>`;
    /* perron, encadrement de la porte */
    o += bloc(50, 97.4, 80, 3.4) + li("M42.4 97V87A7.6 7.6 0 0 1 57.6 87V97", C.p, 2.6) + li("M41.3 97V87A8.7 8.7 0 0 1 58.7 87V97", C.om, 0.4, 0.4) + li("M50.1 21V12", C.or2, 1);
    o += mousse(r, "M12 49H28V54H12z", [[12.4, 49.1], [20, 49.1]], 2.6) + mousse(r, "M10 94H90V97.4H10z", [[66, 94], [84, 94]], 2.4) + mousse(r, L(F) + "z", [[60, 53.6], [70, 58.2]], 2.4) + pend(r, 86, 52, 9, 3);
    return sol(50, 42) + `<defs>${defs}</defs>` + o + `<path d="M43.5 97V87A6.5 6.5 0 0 1 56.5 87V97Z" fill="#ffcf7e" fill-opacity=".75"/>` + acc(anime("chateau", (p) => /dpr-fan/.test(p))) + anime("chateau", (p) => !/dpr-fan/.test(p));
  };
  AQACCORD.NEUF.atlantide = Object.fromEntries(Object.keys(M).map((k) => [k, () => { C = JOUR; const a = M[k](); C = NUIT; const b = M[k](); C = JOUR; return AQACCORD.fondre(a, b); }]));
})();
