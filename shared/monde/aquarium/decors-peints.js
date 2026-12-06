/* Décors 2D PEINTS de l'aquarium (étape 3 de la refonte, déc. 2026), dans le style du prototype 3D :
   formes douces, ombrage en aplats, reflet clair en haut à gauche, aucun contour noir.
   Couleurs plus ternes et bleutées que les animaux (ton() les mêle à l'eau), même lumière pour tous (LUM).
   Chaque décor remplace seulement le dessin (svg) de son entrée DECO : placement, taille, rotation, limite de 30,
   inventaire et achats restent inchangés. Animations : classes dpr-* = au repos (coupées en mode calme),
   dpt-* = au toucher (jouées pendant .dtap, posée par act.aqdc). Ajouter un décor = une fonction dans PEINT. */
(() => {
  if (typeof DECO === "undefined") return;
  const TAU = Math.PI * 2,
    f1 = (n) => Math.round(n * 10) / 10;
  /* ---------- couleurs ---------- */
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const hex = (a) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => {
    const A = rgb(a),
      B = rgb(b);
    return hex(A.map((v, i) => v + (B[i] - v) * t));
  };
  const EAU = "#6a8ca6",
    NUIT = "#17324c",
    CLAIR = "#e6f3fb";
  /* ton(c, k) : base ternie et bleutée ; mid/deep = ombres froides ; hi = reflet ; k = recul (plus loin = plus d'eau) */
  const ton = (c, k = 0) => {
    const b = mix(c, EAU, 0.3 + k);
    return { b, m: mix(b, NUIT, 0.3), d: mix(b, NUIT, 0.52), h: mix(b, CLAIR, 0.4) };
  };
  /* ---------- géométrie ---------- */
  const LUM = [0.62, 0.78]; /* la lumière vient d'en haut à gauche : l'ombre est du côté de ce vecteur */
  const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0), s / 4294967296);
  const D = (P) => "M" + P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z";
  const path = (P, c, o) => `<path d="${D(P)}" fill="${c}"${o != null ? ` fill-opacity="${o}"` : ""}/>`;
  const blob = (cx, cy, rx, ry, k = 0, plat = 0.8, n = 56) => {
    const P = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        r = 1 + 0.06 * Math.sin(3 * a + k) + 0.04 * Math.sin(5 * a + 2 * k);
      P.push([cx + Math.cos(a) * rx * r, Math.min(cy + Math.sin(a) * ry * r, cy + ry * plat)]);
    }
    return P;
  };
  /* garde la partie du polygone où nx*x + ny*y >= k (Sutherland-Hodgman sur un demi-plan) */
  const cut = (P, nx, ny, k) => {
    const o = [],
      v = (p) => nx * p[0] + ny * p[1] - k;
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length],
        va = v(a),
        vb = v(b);
      if (va >= 0) o.push(a);
      if (va >= 0 !== vb >= 0) {
        const t = va / (va - vb);
        o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    return o;
  };
  const proj = (P, n = LUM) => P.map((p) => n[0] * p[0] + n[1] * p[1]);
  const dans = (P, x, y) => {
    let c = !1;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++)
      P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0] && (c = !c);
    return c;
  };
  /* intersection d'un polygone avec un polygone CONVEXE (découpe par chaque bord) */
  const inter = (P, E) => {
    let ar = 0;
    for (let i = 0; i < E.length; i++) {
      const a = E[i],
        b = E[(i + 1) % E.length];
      ar += a[0] * b[1] - b[0] * a[1];
    }
    const sg = ar > 0 ? 1 : -1;
    let o = P;
    for (let i = 0; i < E.length && o.length > 2; i++) {
      const a = E[i],
        b = E[(i + 1) % E.length],
        nx = -(b[1] - a[1]) * sg,
        ny = (b[0] - a[0]) * sg;
      o = cut(o, nx, ny, nx * a[0] + ny * a[1]);
    }
    return o;
  };
  const ell = (cx, cy, rx, ry, rot = 0, n = 40) => {
    const P = [],
      c = Math.cos(rot),
      s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        x = Math.cos(a) * rx,
        y = Math.sin(a) * ry;
      P.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return P;
  };
  /* zones de lumière d'une forme, d'après sa boîte : ombre (grande ellipse décalée en bas à droite),
     ombre profonde, reflet (ellipse couchée en haut à gauche) — comme les rochers peints du prototype */
  const zones = (P, k = 1, bx) => {
    const xs = P.map((p) => p[0]),
      ys = P.map((p) => p[1]),
      [x0, y0, x1, y1] = bx || [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      rx = (x1 - x0) / 2,
      ry = (y1 - y0) / 2;
    return [
      inter(P, ell(cx + rx * 0.42 * k, cy + ry * 0.58 * k, rx * 1.02, ry * 0.86, -0.2)),
      inter(P, ell(cx + rx * 0.66 * k, cy + ry * 0.9 * k, rx * 0.78, ry * 0.56, -0.2)),
      inter(P, ell(cx - rx * 0.3, cy - ry * 0.5, rx * 0.46, ry * 0.24, -0.28)),
    ];
  };
  /* ombrage en aplats : base, ombre, ombre profonde, reflet */
  const ombre = (P, t, o = {}) => {
    const [A, B, H] = zones(P, o.k ?? 1, o.box);
    let out = path(P, t.b);
    A.length > 2 && (out += path(A, t.m));
    B.length > 2 && (out += path(B, t.d));
    o.hi !== 0 && H.length > 2 && (out += path(H, t.h, o.ho ?? 0.55));
    return out;
  };
  /* même ombrage posé par-dessus un dessin (voile froid transparent) */
  const voile = (P, o = 0.22) => {
    const [A, B, H] = zones(P);
    return (
      (A.length > 2 ? path(A, NUIT, o) : "") +
      (B.length > 2 ? path(B, NUIT, o * 0.8) : "") +
      (H.length > 2 ? path(H, CLAIR, 0.22) : "")
    );
  };
  /* grain : petites touches à peine plus claires ou plus sombres, seulement à l'intérieur */
  const grain = (P, t, n, seed, r = 1.1) => {
    const R = rng(seed),
      xs = P.map((p) => p[0]),
      ys = P.map((p) => p[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys);
    let s = "";
    for (let i = 0, k = 0; i < n && k < n * 8; k++) {
      const x = x0 + R() * (x1 - x0),
        y = y0 + R() * (y1 - y0);
      if (!dans(P, x, y)) continue;
      const rr = r * (0.5 + R());
      if (!dans(P, x - rr, y) || !dans(P, x + rr, y) || !dans(P, x, y + rr) || !dans(P, x, y - rr)) continue;
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${R() < 0.5 ? t.h : t.d}" fill-opacity=".3"/>`;
      i++;
    }
    return s;
  };
  /* ombre de contact sur le sable */
  const sol = (cx, rx, y = 97.6) =>
    `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${f1(rx * 0.12 + 1)}" fill="#0b1d2e" fill-opacity=".22"/><ellipse cx="${cx}" cy="${y}" rx="${f1(rx * 0.7)}" ry="${f1(rx * 0.08 + 0.6)}" fill="#0b1d2e" fill-opacity=".22"/>`;
  /* bulle douce (anneau clair très léger + point de lumière), dans un groupe animé */
  const bulle = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#dff1fb" fill-opacity=".14"/><circle cx="${x}" cy="${y}" r="${f1(r * 0.86)}" fill="none" stroke="#eaf7ff" stroke-opacity=".5" stroke-width="${f1(Math.max(0.35, r * 0.16))}"/><circle cx="${f1(x - r * 0.35)}" cy="${f1(y - r * 0.38)}" r="${f1(r * 0.24)}" fill="#fff" fill-opacity=".75"/>`;
  /* bulles qui partent d'un point : c = classe (dpr-b au repos, dpt-b au toucher) */
  const bulles = (c, L) =>
    `<g class="${c}">${L.map(([x, y, r, dx, dy, dl, du]) => `<g style="--dx:${dx}px;--dy:${dy}px;animation-delay:${dl}s${du ? `;animation-duration:${du}s` : ""}">${bulle(x, y, r)}</g>`).join("")}</g>`;
  /* petite étincelle à 4 branches */
  const etinc = (x, y, s, c = "#fff4cf") =>
    `<path d="M${x} ${f1(y - s)}Q${f1(x + s * 0.18)} ${f1(y - s * 0.18)} ${f1(x + s)} ${y}Q${f1(x + s * 0.18)} ${f1(y + s * 0.18)} ${x} ${f1(y + s)}Q${f1(x - s * 0.18)} ${f1(y + s * 0.18)} ${f1(x - s)} ${y}Q${f1(x - s * 0.18)} ${f1(y - s * 0.18)} ${x} ${f1(y - s)}Z" fill="${c}"/>`;
  const etincs = (L) =>
    `<g class="dpt-s">${L.map(([x, y, s, dl]) => `<g style="transform-origin:${x}px ${y}px;animation-delay:${dl}s">${etinc(x, y, s)}</g>`).join("")}</g>`;
  /* nuage de sable soulevé au toucher */
  const poussiere = (cx, y, w) =>
    `<g class="dpt-p" fill="#b9b49c" fill-opacity=".35">${[-1, -0.4, 0.3, 1]
      .map((k, i) => `<ellipse style="--dx:${f1(k * w * 0.5)}px;animation-delay:${i * 0.05}s;transform-origin:${f1(cx + k * w * 0.3)}px ${y}px" cx="${f1(cx + k * w * 0.3)}" cy="${y}" rx="${f1(w * 0.16)}" ry="${f1(w * 0.07)}"/>`)
      .join("")}</g>`;
  const G = (cls, ox, oy, inner, st = "") =>
    `<g class="${cls}" style="transform-origin:${ox}px ${oy}px${st ? ";" + st : ""}">${inner}</g>`;

  /* ruban (algue, lanière) le long d'une courbe de Bézier ; renvoie [contour, moitié droite, reflet] */
  const ruban = (p0, c1, c2, p3, w, seed = 0, n = 26, ond = 0.12) => {
    const B = (t, i) =>
        (1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * c1[i] + 3 * (1 - t) * t * t * c2[i] + t ** 3 * p3[i],
      C = [],
      L = [],
      R = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = B(t, 0),
        y = B(t, 1),
        t2 = Math.min(1, t + 0.01),
        dx = B(t2, 0) - B(Math.max(0, t - 0.01), 0),
        dy = B(t2, 1) - B(Math.max(0, t - 0.01), 1),
        l = Math.hypot(dx, dy) || 1,
        nx = -dy / l,
        ny = dx / l,
        hw = (w / 2) * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.25 + 0.12))) * Math.pow(1 - t, 0.45),
        wl = hw * (1 + ond * Math.sin(t * 17 + seed)),
        wr = hw * (1 + ond * Math.sin(t * 15 + seed * 2.3));
      C.push([x, y]);
      L.push([x - nx * wl, y - ny * wl]);
      R.push([x + nx * wr, y + ny * wr]);
    }
    const ext = [...L, ...R.reverse()];
    R.reverse();
    const droite = [...C, ...R.slice().reverse()];
    const a = Math.round(n * 0.22),
      b = Math.round(n * 0.85),
      ref = [...L.slice(a, b), ...C.slice(a, b).map((c, i) => [c[0] * 0.4 + L[a + i][0] * 0.6, c[1] * 0.4 + L[a + i][1] * 0.6]).reverse()];
    return [ext, droite, ref];
  };
  const algue = (x0, y0, h, pen, w, t, seed, fin = 0) => {
    const [E, Dr, Rf] = ruban(
      [x0, y0],
      [x0 - pen * 0.4 + (seed % 3) - 1, y0 - h * 0.35],
      [x0 + pen * 1.1, y0 - h * 0.68],
      [x0 + pen, y0 - h],
      w,
      seed,
    );
    return path(E, t.b) + path(Dr, t.m) + (fin ? "" : path(Rf, t.h, 0.45));
  };
  /* bandeau d'anneau (arc épais) */
  const arc = (cx, cy, r1, r2, a0, a1, n = 30) => {
    const P = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      P.push([cx + Math.cos(a) * r2, cy + Math.sin(a) * r2]);
    }
    for (let i = n; i >= 0; i--) {
      const a = a0 + ((a1 - a0) * i) / n;
      P.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]);
    }
    return P;
  };
  /* rectangle aux coins arrondis en polygone */
  const rrect = (x, y, w, h, r, n = 6) => {
    const P = [],
      c = [
        [x + w - r, y + r, -Math.PI / 2],
        [x + w - r, y + h - r, 0],
        [x + r, y + h - r, Math.PI / 2],
        [x + r, y + r, Math.PI],
      ];
    c.forEach(([cx, cy, a0]) => {
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((Math.PI / 2) * i) / n;
        P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
    });
    return P;
  };
  /* trait épais aux bouts ronds (branches) : ombre pleine, base plus fine décalée vers la lumière, reflet */
  const branche = (x1, y1, x2, y2, w, t) => {
    const s = w * 0.14,
      L = `stroke-linecap="round" fill="none"`;
    return [
      `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${t.m}" stroke-width="${f1(w)}" ${L}/>`,
      `<path d="M${f1(x1 - s)} ${f1(y1 - s)}L${f1(x2 - s)} ${f1(y2 - s)}" stroke="${t.b}" stroke-width="${f1(w * 0.7)}" ${L}/>`,
      w > 3.4
        ? `<path d="M${f1(x1 - w * 0.2)} ${f1(y1 - w * 0.12)}L${f1(x2 - w * 0.2)} ${f1(y2 - w * 0.12)}" stroke="${t.h}" stroke-opacity=".5" stroke-width="${f1(w * 0.22)}" ${L}/>`
        : "",
    ];
  };

  /* ==================== Lot 1 : fond marin ==================== */
  const PEINT = {};

  /* Algues ondulantes : touffe de lanières ; repos = ondulent ; toucher = se plient puis reprennent leur forme */
  PEINT.algues = () => {
    const T1 = ton("#3f9a73", 0.1),
      T2 = ton("#58ad7a"),
      T3 = ton("#7cbd7c");
    const F = [
      [30, 86, 10, 11, T1, 3.4, 0.2, 1],
      [64, 80, -8, 11, T1, 3.9, 0.9, 1],
      [22, 70, -6, 12, T2, 3.1, 0.5],
      [44, 96, 6, 14, T2, 3.7, 0],
      [74, 74, 8, 12, T3, 3.3, 1.4],
      [55, 62, -4, 11, T3, 2.9, 0.7],
    ];
    const peb = [
      blob(36, 95, 10, 5, 1, 0.6, 32),
      blob(58, 96, 12, 4.5, 2.4, 0.6, 32),
      blob(47, 97, 8, 3.4, 4, 0.6, 32),
    ];
    const tp = ton("#8a97a3");
    const alg = F.map(
      ([x, h, p, w, t, du, dl, fin], i) =>
        G("dpr-sw", x, 97, algue(x, 97, h, p, w, t, i * 1.7 + 0.4, fin), `animation-duration:${du}s;animation-delay:-${dl}s`),
    ).join("");
    return (
      sol(50, 26) +
      G("dpt-alg", 50, 97, alg) +
      peb.map((P) => ombre(P, tp, { hk: 0.5 })).join("") +
      bulles("dpt-b", [
        [44, 8, 2.2, 3, -30, 0.05],
        [75, 26, 1.8, -2, -26, 0.2],
        [55, 38, 1.5, 2, -24, 0.32],
        [22, 30, 1.6, -3, -22, 0.12],
      ])
    );
  };

  /* Rocher moussu : repos = les brins de mousse frémissent et une petite bulle s'échappe d'une fissure ;
     toucher = le rocher se tasse puis se redresse, un nuage de sable se soulève */
  PEINT.rocher = () => {
    const tr = ton("#7f93a8"),
      tr2 = ton("#8a95ad", 0.06),
      tm = ton("#6aa06a");
    const A = blob(44, 72, 38, 27, 1.3, 0.92),
      Bp = blob(80, 88, 15, 11, 3.1, 0.88);
    const mousse = (P, k) => {
      const ys = P.map((p) => p[1]),
        y0 = Math.min(...ys),
        cx = P.reduce((a, p) => a + p[0], 0) / P.length,
        C = cut(P, 0.18, -1, 0.18 * cx - (y0 + k));
      return C.length > 2 ? ombre(C, tm, { s1: 0.6, s2: 0.9, hk: 0.5, ho: 0.45 }) : "";
    };
    let tufs = "";
    [
      [20, 56, 5, 3.4],
      [30, 49, 6, 4.1],
      [43, 46, 6.5, 3.6],
      [57, 48, 5, 4.4],
      [68, 54, 4.6, 3.2],
    ].forEach(([x, y, h, du], i) => {
      const brins = [-1.6, 0, 1.6]
        .map((dx, j) => {
          const P = [
            [x + dx - 0.9, y + 1.5],
            [x + dx + j * 0.4 - 0.6, y - h * (0.7 + j * 0.15)],
            [x + dx + 0.9, y + 1.5],
          ];
          return path(P, j === 1 ? tm.h : tm.b);
        })
        .join("");
      tufs += G("dpr-sw2", x, y + 1, brins, `animation-duration:${du}s;animation-delay:-${i * 0.7}s`);
    });
    const fis = [
      [52, 66],
      [56, 74],
      [53, 82],
      [57, 90],
      [58.6, 90],
      [57.6, 82],
      [58, 74],
      [54, 66],
    ];
    return (
      sol(50, 42) +
      G(
        "dpt-rk",
        46,
        98,
        ombre(A, tr, { hk: 0.4 }) +
          grain(A, tr, 26, 7, 1.3) +
          path(fis, tr.d, 0.7) +
          mousse(A, 10) +
          ombre(Bp, tr2, { hk: 0.45 }) +
          grain(Bp, tr2, 8, 3) +
          mousse(Bp, 4) +
          G("dpt-tuf", 44, 56, tufs),
      ) +
      bulles("dpr-b", [[55.5, 66, 1.6, 2, -58, 0, 7]]) +
      poussiere(46, 96, 64) +
      bulles("dpt-b", [
        [55, 64, 1.9, -2, -34, 0.1],
        [52, 60, 1.4, 3, -30, 0.25],
      ])
    );
  };

  /* Grand coquillage (vu de profil, charnière à gauche) : repos = la valve du haut s'entrouvre et libère
     une grosse bulle ; toucher = elle s'ouvre grand vers le haut, la perle brille */
  PEINT.coquillage = () => {
    const tc = ton("#d99aa8"),
      tb = ton("#c8899b", 0.05),
      tci = ton("#a8566e", 0.05),
      tp = ton("#f2ecf4", -0.12);
    const H = [16, 82],
      cx = 50,
      cy = 82,
      rx = 34;
    /* demi-valve festonnée (haut = au-dessus de la ligne de fermeture), qui part de la charnière */
    const valve = (ry, haut) => {
      const P = [];
      for (let i = 0; i <= 64; i++) {
        const t = i / 64,
          a = haut ? Math.PI + t * Math.PI : Math.PI - t * Math.PI,
          f = 1 + 0.035 * Math.cos(t * 22 * Math.PI) * Math.min(1, t * 6);
        P.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]);
      }
      return P;
    };
    const cotes = (P, t) => {
      let o = "";
      for (let i = 0; i < 11; i++) {
        if (i % 2) continue;
        const k0 = Math.round((i / 11) * 64),
          k1 = Math.round(((i + 1) / 11) * 64);
        o += path([H, ...P.slice(k0, k1 + 1)], t.h, 0.3);
      }
      return o;
    };
    const haut = valve(25, 1),
      bas = valve(11, 0);
    const oreille = (dy) => [
      [H[0] + 1, H[1]],
      [H[0] - 4, H[1] + dy * 0.9],
      [H[0] + 7, H[1] + dy],
    ];
    const valveHaut =
      `<ellipse cx="50" cy="83" rx="32.5" ry="3.2" fill="${tci.b}"/>` +
      path(haut, tc.b) +
      cotes(haut, tc) +
      voile(haut, 0.2) +
      ombre(oreille(-7), tc, { hi: 0 });
    const creux = cut(ell(51, 82, 31, 6.5), 0, -1, -82);
    return (
      sol(50, 36) +
      ombre(oreille(6), tb, { hi: 0 }) +
      path(bas, tb.b) +
      cotes(bas, tb) +
      voile(bas, 0.26) +
      path(creux, tci.d) +
      G(
        "dpt-pl",
        57,
        77,
        `<circle cx="57" cy="77" r="13" fill="#fff6dc" fill-opacity=".16"/><circle cx="57" cy="77" r="8.5" fill="#fff6dc" fill-opacity=".24"/>`,
      ) +
      `<circle cx="57" cy="77.5" r="5.4" fill="${tp.m}"/><circle cx="56.4" cy="76.9" r="4.6" fill="${tp.b}"/><circle cx="55" cy="75.4" r="1.7" fill="#fff" fill-opacity=".85"/>` +
      bulles("dpr-cb", [[70, 76, 5, 4, -72, 0, 11]]) +
      G("dpt-lid", H[0], H[1], G("dpr-lid", H[0], H[1], valveHaut)) +
      etincs([
        [50, 70, 3, 0.35],
        [64, 72, 2.4, 0.5],
        [58, 64, 2, 0.62],
      ])
    );
  };

  /* Corail rose : repos = les polypes s'ouvrent et se ferment ; toucher = se rétracte puis se rouvre */
  PEINT.corail = () => {
    const t = ton("#d97f93"),
      tp = ton("#f1c9cf", -0.05),
      tb = ton("#8b93a4");
    const R = rng(11),
      S = [[], [], []],
      bouts = [];
    const br = (x, y, a, l, w, d) => {
      const x2 = x + Math.cos(a) * l,
        y2 = y + Math.sin(a) * l,
        p = branche(x, y, x2, y2, w, t);
      p.forEach((s, i) => (S[i] += s));
      if (d > 0) {
        br(x2, y2, a - 0.42 - R() * 0.25, l * 0.78, w * 0.74, d - 1);
        br(x2, y2, a + 0.38 + R() * 0.25, l * 0.76, w * 0.74, d - 1);
      } else bouts.push([x2, y2, w]);
    };
    br(50, 92, -Math.PI / 2, 15, 11, 4);
    const pol = bouts
      .map(
        ([x, y, w], i) =>
          `<g class="dpr-pol" style="transform-origin:${f1(x)}px ${f1(y)}px;animation-delay:-${f1((i * 0.37) % 2.6)}s"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(w * 0.62)}" fill="${tp.m}"/><circle cx="${f1(x - 0.3)}" cy="${f1(y - 0.3)}" r="${f1(w * 0.42)}" fill="${tp.b}"/><circle cx="${f1(x - w * 0.18)}" cy="${f1(y - w * 0.2)}" r="${f1(w * 0.15)}" fill="#fff" fill-opacity=".6"/></g>`,
      )
      .join("");
    const pied = blob(50, 94, 17, 6, 2, 0.6, 40);
    return (
      sol(50, 22) +
      G("dpt-cor", 50, 94, S[0] + S[1] + S[2] + G("dpt-pol", 50, 60, pol)) +
      ombre(pied, tb, { hk: 0.5 }) +
      bulles("dpt-b", [
        [40, 30, 1.6, -2, -24, 0.15],
        [62, 24, 1.9, 2, -26, 0.3],
      ])
    );
  };

  /* Étoile de mer : repos = les bras ondulent l'un après l'autre ; toucher = petit bond et tour sur elle-même */
  PEINT.etoile = () => {
    const t = ton("#e0874c");
    const bras = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 5;
      const pts = [];
      const L = 37,
        w0 = 10;
      for (let k = 0; k <= 14; k++) {
        const u = k / 14,
          hw = w0 * (1 - u * 0.72);
        pts.push([u * L, -hw]);
      }
      for (let k = 0; k <= 10; k++) {
        const b = Math.PI / 2 - (k / 10) * Math.PI;
        pts.push([L + Math.cos(b) * w0 * 0.28, -Math.sin(b) * w0 * 0.28]);
      }
      for (let k = 14; k >= 0; k--) {
        const u = k / 14,
          hw = w0 * (1 - u * 0.72);
        pts.push([u * L, hw]);
      }
      const W = pts.map(([x, y]) => [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y]);
      let pts2 = "";
      for (let k = 1; k <= 4; k++) {
        const d = k * 7.5,
          r = 1.7 - k * 0.22;
        pts2 += `<circle cx="${f1(Math.cos(a) * d)}" cy="${f1(Math.sin(a) * d)}" r="${f1(r)}" fill="${t.h}" fill-opacity=".55"/>`;
      }
      bras.push(
        G("dpr-bras", 0, 0, ombre(W, t, { hi: 0 }) + pts2, `animation-delay:-${f1(i * 0.9)}s;--r:${i % 2 ? 5 : -5}deg`),
      );
    }
    const c = blob(0, 0, 11, 11, 0.5, 1, 32);
    const corps =
      bras.join("") + ombre(c, t, { hk: 0.5, ho: 0.5 }) + `<circle cx="0" cy="0" r="3" fill="${t.h}" fill-opacity=".7"/>`;
    return (
      sol(50, 30, 96) +
      G(
        "dpt-hop",
        50,
        94,
        `<g transform="translate(50 78) scale(1 .62)">${G("dpt-roue", 0, 0, corps)}</g>`,
      ) +
      etincs([
        [30, 72, 2.6, 0.3],
        [72, 70, 3, 0.45],
        [52, 62, 2.2, 0.6],
      ])
    );
  };

  /* Pierre à bulles : repos = filet de bulles ; toucher = la pierre tremble et lâche une gerbe de bulles */
  PEINT.bulleur = () => {
    const t = ton("#7d8699"),
      tm = ton("#6aa06a");
    const P = blob(50, 82, 40, 17, 2.2, 0.92);
    const trous = [
      [30, 84, 3, 1.8],
      [66, 88, 2.4, 1.5],
      [40, 91, 2, 1.2],
      [74, 80, 1.8, 1.1],
    ]
      .map(
        ([x, y, rx, ry]) =>
          `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${t.d}"/><ellipse cx="${x}" cy="${f1(y + ry * 0.55)}" rx="${f1(rx * 0.8)}" ry="${f1(ry * 0.45)}" fill="${t.h}" fill-opacity=".4"/>`,
      )
      .join("");
    const C = cut(P, 0.1, -1, -73);
    const B = [];
    for (let i = 0; i < 5; i++) B.push([52 + (i % 2 ? 1 : -1), 68, 1.6 + (i % 3) * 0.7, (i % 2 ? 1 : -1) * (2 + i), -84, (i * 0.55).toFixed(2), 2.6]);
    const T = [];
    for (let i = 0; i < 9; i++) T.push([50 + (i % 3) * 2, 68, 1.8 + (i % 4) * 0.8, ((i * 37) % 13) - 6, -60 - (i % 3) * 14, (i * 0.06).toFixed(2)]);
    return (
      sol(50, 42) +
      G(
        "dpt-jig",
        50,
        98,
        ombre(P, t) +
          grain(P, t, 30, 5, 1.2) +
          trous +
          (C.length > 2 ? ombre(C, tm, { s1: 0.6, s2: 0.95, hk: 0.5, ho: 0.4 }) : "") +
          `<ellipse cx="52" cy="69" rx="6.5" ry="2.8" fill="${t.d}"/><ellipse cx="52" cy="70" rx="4.2" ry="1.5" fill="#0d1c2a"/>`,
      ) +
      bulles("dpr-b", B) +
      bulles("dpt-b", T) +
      poussiere(50, 96, 66)
    );
  };

  /* Vieille ancre : repos = la chaîne ondule maillon par maillon, l'algue enroulée ondule ;
     toucher = l'ancre se soulève un peu et retombe dans le sable */
  PEINT.ancre = () => {
    const t = ton("#7b8592"),
      tr = ton("#a06e52", 0.05),
      ta = ton("#4f9a72");
    const anneau = `<circle cx="50" cy="20" r="6.2" fill="none" stroke="${t.b}" stroke-width="3.4"/><path d="M${f1(50 + 6.2 * Math.cos(-0.5))} ${f1(20 + 6.2 * Math.sin(-0.5))}A6.2 6.2 0 0 1 ${f1(50 + 6.2 * Math.cos(2.6))} ${f1(20 + 6.2 * Math.sin(2.6))}" fill="none" stroke="${t.m}" stroke-width="3.4"/><path d="M${f1(50 + 6.2 * Math.cos(3.4))} ${f1(20 + 6.2 * Math.sin(3.4))}A6.2 6.2 0 0 1 ${f1(50 + 6.2 * Math.cos(4.4))} ${f1(20 + 6.2 * Math.sin(4.4))}" fill="none" stroke="${t.h}" stroke-opacity=".6" stroke-width="1.4"/>`;
    const tige = rrect(46, 26, 8, 58, 3.5),
      jas = rrect(32, 33, 36, 6.5, 3.2),
      bras = arc(50, 64, 20, 26.5, Math.PI * 0.12, Math.PI * 0.88, 36),
      pt = (s) => {
        const a = s > 0 ? Math.PI * 0.12 : Math.PI * 0.88,
          x = 50 + Math.cos(a) * 23.2,
          y = 64 + Math.sin(a) * 23.2;
        return [
          [x - s * 4, y + 3],
          [x - s * 1.5, y - 3],
          [x + s * 7, y - 11],
          [x + s * 5.5, y + 2],
          [x + s * 2, y + 6],
        ];
      };
    const couronne = blob(50, 88, 6, 4.4, 1, 1, 28);
    let rouille = "";
    [
      [48.5, 44, 2.2, 3],
      [51, 70, 1.8, 2.6],
      [38, 36, 2.4, 1.6],
      [33, 80, 2.2, 1.6],
      [66, 84, 2.4, 1.5],
    ].forEach(([x, y, rx, ry], i) => (rouille += path(blob(x, y, rx, ry, i, 1, 18), tr.b, 0.75)));
    const bx = { box: [28, 14, 74, 92] };
    const fer =
      ombre(bras, t, bx) +
      ombre(pt(1), t, bx) +
      ombre(pt(-1), t, bx) +
      ombre(tige, t, bx) +
      ombre(jas, t, bx) +
      ombre(couronne, t, bx) +
      rouille +
      anneau;
    const alg = G("dpr-sw", 47, 97, algue(47, 97, 46, 6, 6, ta, 2.2), "animation-duration:3.6s");
    let ch = "";
    const M = [
      [43, 24],
      [38, 30],
      [33, 37],
      [29, 45],
      [26, 54],
      [24, 63],
      [23, 72],
      [23, 81],
      [24, 90],
    ];
    M.forEach(([x, y], i) => {
      const v = i % 2,
        e = v
          ? `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="3.6" fill="${t.m}"/>`
          : `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="3.8" fill="none" stroke="${t.b}" stroke-width="1.6"/><path d="M${f1(x + 1.4)} ${f1(y - 3)}A2.8 3.8 0 0 1 ${f1(x + 1.4)} ${f1(y + 3)}" fill="none" stroke="${t.m}" stroke-width="1.6"/>`;
      ch += `<g class="dpr-ml" style="transform-origin:${x}px ${y}px;animation-delay:-${f1(i * 0.32)}s">${e}</g>`;
    });
    return (
      sol(50, 40) +
      `<g transform="rotate(-8 50 90)">${G("dpt-anc", 50, 92, G("dpt-ch", 43, 24, ch) + fer)}</g>` +
      alg +
      poussiere(50, 96, 60)
    );
  };

  /* Coffre au trésor : repos = le couvercle se soulève avec quelques bulles ; toucher = il s'ouvre grand,
     lueur dorée et pièces qui scintillent */
  PEINT.coffre = () => {
    const tw = ton("#9a6a45"),
      tw2 = ton("#86593a"),
      tm = ton("#c2a35e"),
      to = ton("#e3be55", -0.1);
    const corps = rrect(17, 62, 66, 34, 4),
      cv = [];
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI + (i / 40) * Math.PI;
      cv.push([50 + Math.cos(a) * 34, 63 + Math.sin(a) * 17]);
    }
    cv.push([84, 65], [16, 65]);
    const pl = (P, a, b) => cut(cut(P, 0, 1, a), 0, -1, -b);
    const planches = [70, 78, 86].map((y, i) => path(pl(corps, y, y + 1.1), tw.d, 0.55)).join("");
    const lattes = [52, 57].map((y) => path(pl(cv, y, y + 1.1), tw.d, 0.55)).join("");
    const sangle = (x, P) => {
      const S = cut(cut(P, 1, 0, x - 3.2), -1, 0, -(x + 3.2));
      return ombre(S, tm, { s1: 0.5, hk: 0.35, ho: 0.5 });
    };
    const ser = rrect(45, 64, 10, 12, 2.5);
    const ombreP = (P) => voile(P, 0.22);
    const couvercle =
      path(cv, tw2.b) +
      lattes +
      sangle(28, cv) +
      sangle(72, cv) +
      ombreP(cv);
    const pieces = [
      [36, 62, 4],
      [44, 60, 4.4],
      [53, 61, 4],
      [61, 60.5, 4.2],
      [48, 58, 3.6],
      [57, 57.5, 3.4],
      [40, 57.8, 3.2],
    ]
      .map(
        ([x, y, r]) =>
          `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.6)}" fill="${to.m}"/><ellipse cx="${f1(x - 0.4)}" cy="${f1(y - 0.4)}" rx="${f1(r * 0.78)}" ry="${f1(r * 0.42)}" fill="${to.b}"/><ellipse cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.2)}" rx="${f1(r * 0.3)}" ry="${f1(r * 0.15)}" fill="#fff" fill-opacity=".55"/>`,
      )
      .join("");
    return (
      sol(50, 38) +
      G("dpt-gl", 50, 60, `<ellipse cx="50" cy="60" rx="34" ry="16" fill="#ffe7a0" fill-opacity=".18"/><ellipse cx="50" cy="60" rx="22" ry="9" fill="#ffefb8" fill-opacity=".22"/>`) +
      `<ellipse cx="50" cy="63" rx="31" ry="4.5" fill="#1e1a1c" fill-opacity=".6"/>` +
      pieces +
      path(corps, tw.b) +
      planches +
      sangle(28, corps) +
      sangle(72, corps) +
      ombreP(corps) +
      ombre(ser, tm, { hk: 0.4 }) +
      `<path d="M50 68.5a1.8 1.8 0 1 1 0.01 0L51.2 73.4H48.8Z" fill="${tw.d}"/>` +
      G("dpt-lid2", 17, 63, G("dpr-lid2", 17, 63, couvercle)) +
      bulles("dpr-cfb", [
        [70, 60, 1.8, 2, -50, 0, 9],
        [64, 60, 1.3, -2, -46, 0.25, 9],
        [76, 61, 1.5, 3, -44, 0.45, 9],
      ]) +
      etincs([
        [40, 54, 3, 0.35],
        [58, 52, 3.4, 0.5],
        [49, 50, 2.4, 0.7],
        [66, 56, 2.2, 0.85],
      ])
    );
  };


  /* ==================== Lot 2 : château, lumières, Atlantide ==================== */

  /* Petit château : repos = le fanion flotte, une fenêtre s'allume doucement ;
     toucher = la porte s'ouvre sur une lueur chaude, quelques bulles sortent */
  PEINT.chateau = () => {
    const tp = ton("#d8c39a"),
      tt = ton("#6f86b0"),
      tf = ton("#d9707a"),
      tb = ton("#6b4a3a"),
      box = { box: [12, 20, 88, 97] };
    const crenaux = (x0, x1, y, h = 3.4) => {
      const P = [[x0, y + h]];
      const n = Math.max(2, Math.round((x1 - x0) / 4.4));
      for (let i = 0; i < n; i++) {
        const a = x0 + ((x1 - x0) * i) / n,
          b = x0 + ((x1 - x0) * (i + 0.55)) / n;
        P.push([a, y], [b, y], [b, y + h * 0.55], [x0 + ((x1 - x0) * (i + 1)) / n, y + h * 0.55]);
      }
      P.push([x1, y], [x1, y + h]);
      return P;
    };
    const mur = rrect(24, 58, 52, 39, 1.5),
      tg = rrect(12, 42, 17, 55, 1.5),
      td = rrect(71, 42, 17, 55, 1.5),
      tc = rrect(39, 30, 22, 67, 1.5);
    const toit = (x, y, w, h) => [
      [x - 1.5, y],
      [x + w / 2, y - h],
      [x + w + 1.5, y],
      [x + w / 2 + 0.6, y + 1.2],
    ];
    const fen = (x, y, w = 3.4, h = 5.2) =>
      `<path d="M${x - w / 2} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y + w / 2}V${y + h}Z" fill="${tp.d}"/>`;
    const porte = (c) => `<path d="M43.5 97V87A6.5 6.5 0 0 1 56.5 87V97Z" fill="${c}"/>`;
    let pierres = "";
    [
      [27, 66, 6],
      [33, 78, 5],
      [64, 70, 6],
      [15, 60, 5],
      [77, 83, 5],
      [44, 46, 5],
      [52, 62, 4],
    ].forEach(([x, y, w]) => (pierres += `<rect x="${x}" y="${y}" width="${w}" height="2.6" rx="1.3" fill="${tp.d}" fill-opacity=".35"/>`));
    const corps =
      ombre(mur, tp, box) +
      ombre(crenaux(24, 76, 55), tp, { ...box, hi: 0 }) +
      ombre(tg, tp, box) +
      ombre(td, tp, box) +
      ombre(tc, tp, box) +
      ombre(crenaux(38, 62, 27), tp, { ...box, hi: 0 }) +
      ombre(toit(12, 42, 17, 16), tt, { hk: 0.4 }) +
      ombre(toit(71, 42, 17, 16), tt, { hk: 0.4 }) +
      pierres +
      fen(20.5, 54) +
      fen(79.5, 54) +
      fen(50, 40) +
      `<path d="M50 30V12" stroke="${tb.b}" stroke-width="1.2"/>`;
    const fanion = G("dpr-fan", 50.6, 12, `<path d="M50.6 12.2L61 14.8L50.6 18.6Z" fill="${tf.b}"/><path d="M50.6 15.6L61 14.8L50.6 18.6Z" fill="${tf.m}"/>`);
    const lueur = G("dpr-fen", 50, 43, `<path d="M48.3 45.2V41.7A1.7 1.7 0 0 1 51.7 41.7V45.2Z" fill="#ffd98a"/><circle cx="50" cy="43" r="4.5" fill="#ffd98a" fill-opacity=".18"/>`);
    return (
      sol(50, 42) +
      corps +
      fanion +
      lueur +
      `<path d="M43.5 97V87A6.5 6.5 0 0 1 56.5 87V97Z" fill="#ffcf7e" fill-opacity=".75"/>` +
      G("dpt-porte", 43.5, 92, porte(tb.b) + `<rect x="49.4" y="85" width="1.2" height="12" fill="${tb.d}"/><circle cx="54" cy="92" r=".8" fill="${tp.h}"/>`) +
      G("dpt-ray", 50, 92, `<ellipse cx="50" cy="91" rx="13" ry="7" fill="#ffd98a" fill-opacity=".22"/>`) +
      bulles("dpt-b", [
        [50, 88, 1.8, -3, -40, 0.35],
        [48, 90, 1.4, 2, -36, 0.5],
        [52, 89, 1.6, 4, -44, 0.65],
      ])
    );
  };

  /* Méduse lumineuse (flotte) : repos = la cloche pulse, les filaments ondulent ;
     toucher = elle s'illumine fort et donne un coup de cloche vers le haut */
  PEINT.meduse = () => {
    const t = ton("#c7a6f0", -0.05),
      tf = ton("#e5b8e6", -0.05);
    const cloche = [];
    for (let i = 0; i <= 50; i++) {
      const a = Math.PI + (i / 50) * Math.PI;
      cloche.push([50 + Math.cos(a) * 30, 42 + Math.sin(a) * 26]);
    }
    for (let i = 0; i <= 12; i++) {
      const x = 80 - (i / 12) * 60;
      cloche.push([x, 42 + 2.4 * Math.abs(Math.sin(i * 1.3))]);
    }
    let fil = "";
    [28, 38, 46, 54, 62, 72].forEach((x, i) => {
      const L = 34 + (i % 3) * 8,
        d = `M${x} 43C${x - 4} ${43 + L * 0.3} ${x + 5} ${43 + L * 0.6} ${x} ${43 + L}`;
      fil += G(
        "dpr-fil",
        x,
        43,
        `<path d="${d}" stroke="${i % 2 ? tf.b : t.h}" stroke-opacity=".55" stroke-width="${i % 2 ? 1.6 : 2.6}" fill="none" stroke-linecap="round"/>`,
        `animation-delay:-${i * 0.4}s`,
      );
    });
    const bras = `<path d="M44 43Q40 58 46 72Q50 62 50 43ZM56 43Q60 58 54 70Q50 62 50 43Z" fill="${tf.m}" fill-opacity=".6"/>`;
    const corps =
      fil +
      bras +
      `<g fill-opacity=".82">${ombre(cloche, t, { ho: 0.6 }).replace(/<path /g, '<path fill-opacity=".8" ')}</g>` +
      `<path d="M30 40Q50 30 70 40Q50 36 30 40Z" fill="${t.d}" fill-opacity=".25"/>` +
      [30, 38, 46, 54, 62, 70].map((x, i) => `<circle cx="${x}" cy="${f1(42.4 + (i % 2) * 0.6)}" r="1.1" fill="#f6e8ff" fill-opacity=".8"/>`).join("");
    return (
      G("dpt-flash", 50, 40, `<circle cx="50" cy="38" r="40" fill="#e6d2ff" fill-opacity=".09"/><circle cx="50" cy="38" r="26" fill="#f3e8ff" fill-opacity=".14"/>`) +
      G("dpt-med", 50, 42, G("dpr-cl", 50, 42, corps)) +
      etincs([
        [24, 26, 2.6, 0.2],
        [76, 30, 3, 0.35],
        [50, 8, 2.4, 0.5],
      ])
    );
  };

  /* Lanterne flottante : repos = se balance et sa lumière respire ;
     toucher = brille fort et tourne sur elle-même, le pompon se balance */
  PEINT.lanterne = () => {
    const t = ton("#e29a5a", -0.08),
      tc = ton("#6e4b3e"),
      tq = ton("#c95b5b");
    const corps = ell(50, 52, 24, 21, 0, 56);
    let cot = "";
    [-0.62, -0.3, 0, 0.3, 0.62].forEach((k) => {
      const x = 50 + k * 24,
        bx = 24 * Math.sqrt(1 - k * k) * 0.25 + 4;
      cot += `<path d="M${f1(x)} 32Q${f1(x + k * 16)} 52 ${f1(x)} 72" stroke="${t.m}" stroke-opacity=".55" stroke-width="1" fill="none"/>`;
    });
    const lum = `<ellipse cx="46" cy="50" rx="13" ry="12" fill="#ffe1a6" fill-opacity=".38"/><ellipse cx="44" cy="47" rx="6" ry="5" fill="#fff0cc" fill-opacity=".45"/>`;
    const tete = ombre(rrect(38, 27, 24, 6, 2.5), tc, { hk: 0.35 }),
      pied = ombre(rrect(40, 71, 20, 5, 2.2), tc, { hk: 0.35 });
    const corpsDessin = ombre(corps, t, { hi: 0 }) + G("dpr-lum", 46, 50, lum) + G("dpt-lum", 46, 50, `<ellipse cx="48" cy="51" rx="19" ry="17" fill="#fff0c4" fill-opacity=".45"/>`) + cot + tete + pied;
    const pompon = G(
      "dpt-pom",
      50,
      76,
      G("dpr-pom", 50, 76, `<path d="M50 76V84" stroke="${tq.m}" stroke-width="1.2"/><path d="M47.6 84H52.4L53.4 92H46.6Z" fill="${tq.b}"/><path d="M50 84H52.4L53.4 92H50Z" fill="${tq.m}"/>`),
    );
    return (
      `<path d="M50 27V14" stroke="${tc.b}" stroke-width="1.2"/>` +
      G("dpr-lan", 50, 14, G("dpt-lan", 50, 52, corpsDessin) + pompon)
    );
  };

  /* Lampions suspendus (au plafond) : repos = chacun oscille à son rythme, lumière chaude ;
     toucher = ils brillent plus fort l'un après l'autre et des lucioles s'envolent */
  PEINT.lampions = () => {
    const tf = ton("#4f5c6e");
    const L = [
      [20, 33, "#d9765e", 0],
      [50, 49, "#d97f9a", 0.6],
      [80, 29, "#e0b05a", 1.2],
    ];
    let o = `<path d="M0 4Q25 11 50 6T100 5" stroke="${tf.b}" stroke-width="1" fill="none"/>`;
    L.forEach(([x, y, c, dl], i) => {
      const t = ton(c, -0.06),
        top = i === 1 ? 7 : 6,
        P = ell(x, y, 9, 10.5, 0, 40);
      let cot = "";
      [-0.55, 0, 0.55].forEach((k) => (cot += `<path d="M${f1(x + k * 9)} ${y - 9.6}Q${f1(x + k * 15)} ${y} ${f1(x + k * 9)} ${y + 9.6}" stroke="${t.m}" stroke-opacity=".5" stroke-width=".8" fill="none"/>`));
      const d =
        `<path d="M${x} ${top}V${y - 11}" stroke="${tf.b}" stroke-width=".8"/>` +
        ombre(P, t, { hi: 0 }) +
        `<ellipse cx="${x - 2}" cy="${y - 1}" rx="5" ry="6" fill="#ffe4b0" fill-opacity=".35"/>` +
        G("dpt-lp", x, y, `<ellipse cx="${x - 1}" cy="${y}" rx="8" ry="9" fill="#fff0c8" fill-opacity=".5"/>`, `animation-delay:${dl * 0.4}s`) +
        cot +
        `<rect x="${x - 4.5}" y="${y - 12}" width="9" height="2.6" rx="1.2" fill="${tf.b}"/><rect x="${x - 4}" y="${y + 9.6}" width="8" height="2.4" rx="1.1" fill="${tf.b}"/>` +
        `<path d="M${x} ${y + 12}V${y + 16}" stroke="${t.m}" stroke-width="1"/>`;
      o += G("dpr-lmp", x, top, d, `animation-delay:-${dl}s;animation-duration:${3.4 + i * 0.5}s`);
    });
    const LU = [];
    for (let i = 0; i < 7; i++) LU.push([20 + ((i * 13) % 62), 40 + (i % 3) * 6, 0.9 + (i % 2) * 0.5, (i % 2 ? 1 : -1) * (3 + i), -24 - (i % 3) * 6, (0.1 + i * 0.08).toFixed(2)]);
    o += `<g class="dpt-luc">${LU.map(([x, y, r, dx, dy, dl]) => `<g style="--dx:${dx}px;--dy:${dy}px;animation-delay:${dl}s"><circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#ffe6a3" fill-opacity=".2"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff4cf"/></g>`).join("")}</g>`;
    return o;
  };

  /* Arche de pierre (Atlantide) : repos = les runes pulsent doucement, les poissons la traversent ;
     toucher (ou poisson qui passe) = les runes s'allument en vague */
  PEINT.arche = () => {
    const t = ton("#8f9cae"),
      tm = ton("#6a9e72"),
      tr = "#9fe6ef",
      box = { box: [16, 18, 84, 88] };
    let bl = "";
    const cx = 50,
      cy = 52,
      r1 = 16,
      r2 = 31,
      n = 9;
    const run = [];
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI + (i / n) * Math.PI + 0.012,
        a1 = Math.PI + ((i + 1) / n) * Math.PI - 0.012;
      bl += ombre(arc(cx, cy, r1, r2, a0, a1, 8), i === 4 ? ton("#97a3b4") : t, box);
      if (i % 2 === 0) {
        const am = (a0 + a1) / 2,
          rr = (r1 + r2) / 2;
        run.push([cx + Math.cos(am) * rr, cy + Math.sin(am) * rr, i]);
      }
    }
    const pil = (x) => {
      let o = "";
      [52, 61, 70, 79].forEach((y, k) => (o += ombre(rrect(x, y + 0.3, 15, 8.4, 1.6), k % 2 ? ton("#8796a8") : t, box)));
      return o;
    };
    const runes = run
      .concat([
        [26.5, 65, 9],
        [73.5, 74, 10],
      ])
      .map(([x, y, i], k) => {
        const g = [`M${f1(x - 1.4)} ${f1(y - 2)}L${f1(x)} ${f1(y + 2)}L${f1(x + 1.4)} ${f1(y - 2)}`, `M${f1(x - 1.6)} ${f1(y)}H${f1(x + 1.6)}M${x} ${f1(y - 2.2)}V${f1(y + 2.2)}`, `M${f1(x - 1.3)} ${f1(y + 1.8)}L${f1(x - 1.3)} ${f1(y - 1.8)}L${f1(x + 1.4)} ${f1(y)}Z`][k % 3];
        return `<g class="dpr-run" style="animation-delay:-${k * 0.7}s"><g class="dpt-run" style="transform-origin:${f1(x)}px ${f1(y)}px;animation-delay:${k * 0.12}s"><circle cx="${f1(x)}" cy="${f1(y)}" r="4.2" fill="${tr}" fill-opacity=".18"/><path d="${g}" stroke="${tr}" stroke-width=".9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
      })
      .join("");
    const mousse = [
      [30, 31, 7, 3],
      [50, 21.5, 6, 2.4],
      [69, 30, 6, 2.6],
      [22, 52, 5, 2],
    ]
      .map(([x, y, rx, ry], i) => ombre(blob(x, y, rx, ry, i + 1, 1, 26), tm, { hk: 0.5, ho: 0.4 }))
      .join("");
    const algues = G("dpr-sw", 19, 88, algue(19, 88, 20, 3, 4.5, tm, 1.2), "animation-duration:3.2s") + G("dpr-sw", 82, 88, algue(82, 88, 16, -3, 4, tm, 2.9), "animation-duration:3.8s");
    return (
      sol(50, 40, 87) +
      `<g class="stn">${bl + pil(19) + pil(66) + mousse}</g>` +
      runes +
      algues
    );
  };

  /* Lucioles de mer (flottent) : repos = l'essaim flotte et scintille ;
     toucher = elles s'envolent en spirale puis reviennent */
  PEINT.lucioles = () => {
    const R = rng(5);
    let o = "";
    for (let i = 0; i < 13; i++) {
      const x = 18 + R() * 64,
        y = 24 + R() * 52,
        r = 1 + R() * 0.9,
        c = i % 4 ? "#bdf1f4" : "#f6efb8",
        a = (i / 13) * TAU;
      o += `<g class="dpt-sp" style="--dx:${f1(Math.cos(a) * 22)}px;--dy:${f1(Math.sin(a) * 22 - 10)}px;--r:${i % 2 ? 160 : -160}deg;transform-origin:50px 50px;animation-delay:${f1(i * 0.03)}s"><g class="dpr-luc" style="--dx:${f1((R() - 0.5) * 8)}px;--dy:${f1((R() - 0.5) * 8)}px;animation-duration:${f1(5 + R() * 4)}s;animation-delay:-${f1(R() * 6)}s"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 4)}" fill="${c}" fill-opacity=".12"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 2)}" fill="${c}" fill-opacity=".25"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#f8fdff"/></g></g>`;
    }
    return o;
  };

  /* Statue d'Atlantide : repos = les algues qui la couvrent ondulent ;
     toucher = ses yeux s'illuminent et une pluie de paillettes tombe */
  PEINT.statue = () => {
    const t = ton("#a3adb8"),
      tm = ton("#6a9e72"),
      box = { box: [18, 18, 84, 156] };
    const socle1 = rrect(16, 136, 68, 18, 2.5),
      socle2 = rrect(22, 124, 56, 13, 2.2);
    const robe = [
      [36, 72],
      [64, 72],
      [70, 124],
      [30, 124],
    ];
    const buste = [];
    for (let i = 0; i <= 30; i++) {
      const a = Math.PI + (i / 30) * Math.PI;
      buste.push([50 + Math.cos(a) * 15, 74 + Math.sin(a) * 16]);
    }
    buste.push([65, 78], [35, 78]);
    const tete = ell(50, 44, 9.5, 11.5, 0, 36),
      chignon = ell(50, 32.5, 5.5, 4.5, 0, 24),
      cou = rrect(46.5, 52, 7, 8, 2);
    const brasG = [
      [36, 62],
      [30, 82],
      [32, 96],
      [37, 95],
      [36, 82],
      [40, 66],
    ];
    const brasD = [
      [63, 62],
      [70, 74],
      [72, 84],
      [67, 86],
      [65, 76],
      [60, 66],
    ];
    let plis = "";
    [40, 46, 52, 58].forEach((x, i) => (plis += `<path d="M${x + 0.5} 80L${f1(x - 3 + i * 2.3)} 124" stroke="${t.d}" stroke-opacity=".3" stroke-width="1.4"/>`));
    const trident =
      `<rect x="72.3" y="20" width="2.2" height="104" rx="1" fill="${t.m}"/>` +
      `<path d="M66.5 30V20Q66.5 25 73.4 26Q80.3 25 80.3 20V30Q80.3 33 73.4 33Q66.5 33 66.5 30Z" fill="${t.b}"/><path d="M66.5 20L65.5 14L68 19ZM73.4 19V10L74.8 19ZM80.3 20L81.3 14L78.8 19Z" fill="${t.b}"/>`;
    const corps =
      ombre(socle1, t, box) +
      ombre(socle2, ton("#99a3af"), box) +
      trident +
      ombre(robe, t, box) +
      plis +
      ombre(brasG, t, { ...box, hi: 0 }) +
      ombre(buste, t, box) +
      ombre(cou, t, { ...box, hi: 0 }) +
      ombre(brasD, t, { ...box, hi: 0 }) +
      ombre(chignon, t, box) +
      ombre(tete, t, box) +
      `<path d="M45 45Q46.6 46.6 48.2 45M51.8 45Q53.4 46.6 55 45" stroke="${t.d}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    const yeux = G("dpt-yeux", 50, 45, `<circle cx="46.6" cy="45.4" r="3.6" fill="#a8f0ff" fill-opacity=".3"/><circle cx="53.4" cy="45.4" r="3.6" fill="#a8f0ff" fill-opacity=".3"/><path d="M45 45Q46.6 46.6 48.2 45M51.8 45Q53.4 46.6 55 45" stroke="#e8fcff" stroke-width="1.2" fill="none" stroke-linecap="round"/>`);
    const mousse = [
      [50, 124, 22, 3],
      [40, 60, 6, 2.4],
      [28, 136, 8, 2.4],
    ]
      .map(([x, y, rx, ry], i) => ombre(blob(x, y, rx, ry, i, 1, 26), tm, { hk: 0.5, ho: 0.4 }))
      .join("");
    const alg =
      G("dpr-sw", 38, 66, algue(38, 66, 26, 4, 4, tm, 0.7), "animation-duration:3.4s") +
      G("dpr-sw", 61, 70, algue(61, 70, 22, -3, 3.6, tm, 2.2), "animation-duration:4s") +
      G("dpr-sw", 22, 136, algue(22, 136, 30, 4, 6, tm, 1.5), "animation-duration:3.6s") +
      G("dpr-sw", 80, 136, algue(80, 136, 26, -4, 5.5, tm, 3.3), "animation-duration:3.1s");
    const pai = [];
    for (let i = 0; i < 9; i++) pai.push([24 + ((i * 17) % 54), 12 + (i % 3) * 8, 1.8 + (i % 2), 0.12 * i]);
    return (
      sol(50, 38, 155) +
      corps +
      yeux +
      mousse +
      alg +
      `<g class="dpt-pai">${pai.map(([x, y, s, dl]) => `<g style="animation-delay:${dl}s">${etinc(x, y, s, "#fff1c2")}</g>`).join("")}</g>`
    );
  };

  /* Épave aux coraux : repos = des bulles sortent du hublot ;
     toucher = le petit coffre de la brèche s'entrouvre, bulles dorées */
  PEINT.epave = () => {
    const tw = ton("#8a6448"),
      tw2 = ton("#76533c"),
      tv = ton("#c9c2b0", 0.05),
      tc1 = ton("#d97f93"),
      tc2 = ton("#e0a15e"),
      tc3 = ton("#a58ad8"),
      tm = ton("#6a9e72"),
      to = ton("#e3be55", -0.1);
    const coque = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40,
        x = 10 + u * 100,
        y = 58 + 4 * u - 2;
      coque.push([x, y - 6 * Math.sin(u * Math.PI) * 0 + (u > 0.85 ? -(u - 0.85) * 60 : 0)]);
    }
    for (let i = 40; i >= 0; i--) {
      const u = i / 40,
        x = 14 + u * 92;
      coque.push([x, 58 + 4 * u + 24 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) ** 0.7]);
    }
    const breche = [
      [56, 64],
      [61, 70],
      [58, 76],
      [66, 80],
      [70, 72],
      [67, 64],
    ];
    let lat = "";
    [67, 74, 80].forEach((y) => (lat += path(cut(cut(coque, 0, 1, y), 0, -1, -(y + 0.9)), tw.d, 0.5)));
    const mat = [
      [44, 58],
      [47, 58],
      [56, 18],
      [53, 17],
    ];
    const voile = [
      [53, 22],
      [76, 30],
      [72, 50],
      [49, 50],
    ];
    const coraux = (x, y, t, s) => {
      let o = "";
      const b = (x1, y1, a, l, w, d) => {
        const x2 = x1 + Math.cos(a) * l,
          y2 = y1 + Math.sin(a) * l;
        o += branche(x1, y1, x2, y2, w, t).join("");
        if (d) b(x2, y2, a - 0.5, l * 0.75, w * 0.7, d - 1), b(x2, y2, a + 0.5, l * 0.75, w * 0.7, d - 1);
        else o += `<circle cx="${f1(x2)}" cy="${f1(y2)}" r="${f1(w * 0.55)}" fill="${t.h}"/>`;
      };
      b(x, y, -Math.PI / 2, 4 * s, 2.6 * s, 2);
      return o;
    };
    const coffret =
      `<rect x="59" y="71" width="8" height="5.6" rx="1" fill="${tw.b}"/><rect x="62.4" y="71" width="1.2" height="5.6" fill="${to.m}"/>` +
      G("dpt-cof", 59, 71, `<path d="M58.6 71.2Q63 66.8 67.4 71.2Z" fill="${tw2.b}"/><path d="M63 68.8Q65.6 69.2 67.4 71.2H63Z" fill="${tw2.m}"/>`);
    return (
      sol(60, 50, 87) +
      `<path d="M0 90Q10 82 30 84T80 82T120 86V90Z" fill="#8c846c" fill-opacity=".45"/>` +
      ombre(mat, tw2, { hi: 0 }) +
      `<g fill-opacity=".85">${ombre(voile, tv, { ho: 0.4 })}</g>` +
      `<path d="M56 18L96 42" stroke="${tw2.b}" stroke-width=".7"/>` +
      ombre(coque, tw, { box: [10, 50, 110, 86] }) +
      lat +
      path(breche, "#1c1a1e", 0.85) +
      `<ellipse cx="63" cy="72" rx="7" ry="4" fill="#ffd77e" fill-opacity=".16"/>` +
      coffret +
      `<circle cx="34" cy="66" r="4.4" fill="${tv.m}"/><circle cx="34" cy="66" r="3" fill="#1d2a36"/><circle cx="33" cy="65" r="1" fill="#fff" fill-opacity=".5"/>` +
      coraux(24, 60, tc1, 1.1) +
      coraux(78, 62, tc2, 0.9) +
      coraux(92, 58, tc3, 1.2) +
      ombre(blob(84, 62, 5, 2, 2, 1, 20), tm, { hk: 0.5 }) +
      G("dpr-sw", 104, 86, algue(104, 86, 18, -2, 4, tm, 2), "animation-duration:3.5s") +
      bulles("dpr-b", [
        [34, 64, 1.5, 2, -58, 0, 3.4],
        [34, 64, 1.1, -2, -50, 1.7, 3.4],
      ]) +
      bulles(
        "dpt-b dpt-or",
        [0, 1, 2, 3, 4].map((i) => [63, 69, 1.4 + (i % 2) * 0.6, (i % 2 ? 1 : -1) * (2 + i), -30 - i * 5, (0.3 + i * 0.08).toFixed(2)]),
      )
    );
  };

  /* ---------- application ---------- */
  const fait = {};
  Object.keys(PEINT).forEach((id) => {
    const d = DECO.find((x) => x.id === id && !x.n.startsWith("Poisson"));
    if (!d) return;
    try {
      d.svg = PEINT[id]();
      d.peint = 1;
      fait[id] = 1;
    } catch (x) {}
  });
  window.AQPEINT = { PEINT, fait, ton, ombre, blob };
})();
