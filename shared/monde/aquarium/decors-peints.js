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

  /* Grand coquillage : repos = s'ouvre et libère une grosse bulle ; toucher = s'ouvre grand, la perle brille */
  PEINT.coquillage = () => {
    const tc = ton("#d99aa8"),
      tci = ton("#a8566e", 0.05),
      tp = ton("#f2ecf4", -0.12);
    const hx = 50,
      hy = 93,
      R = 38,
      nr = 11;
    const ev = [];
    for (let i = 0; i <= 88; i++) {
      const th = Math.PI + (i / 88) * Math.PI,
        r = R * (1 + 0.035 * Math.cos(nr * 2 * (th - Math.PI)));
      ev.push([hx + Math.cos(th) * r * 1.02, hy + Math.sin(th) * r * 0.98]);
    }
    const valve = [[hx, hy], ...ev];
    let cotes = "";
    for (let i = 0; i < nr; i++) {
      if (i % 2) continue;
      const a0 = Math.PI + (i / nr) * Math.PI,
        a1 = Math.PI + ((i + 1) / nr) * Math.PI,
        W = [[hx, hy]];
      for (let k = 0; k <= 8; k++) {
        const th = a0 + ((a1 - a0) * k) / 8,
          r = R * (1 + 0.035 * Math.cos(nr * 2 * (th - Math.PI)));
        W.push([hx + Math.cos(th) * r * 1.02, hy + Math.sin(th) * r * 0.98]);
      }
      cotes += path(W, tc.h, 0.32);
    }
    const couv =
      path(valve, tc.b) +
      cotes +
      voile(valve, 0.2) +
      path(
        [
          [hx - 9, hy + 1],
          [hx - 13, hy - 6],
          [hx + 13, hy - 6],
          [hx + 9, hy + 1],
        ],
        tc.m,
      );
    const bas = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI;
      bas.push([hx + Math.cos(a) * 37, 91 + Math.sin(a) * 6.5]);
    }
    const bord = [...bas, [hx - 37, 89], [hx + 37, 89]].slice(0, 41);
    const levre = [...bord, ...bord.map((p) => [p[0], p[1] - 4]).reverse()];
    const perle = `<circle cx="50" cy="83" r="6" fill="${tp.m}"/><circle cx="49.4" cy="82.4" r="5.2" fill="${tp.b}"/><circle cx="47.8" cy="80.8" r="1.9" fill="#fff" fill-opacity=".85"/>`;
    return (
      sol(50, 36) +
      `<ellipse cx="50" cy="89" rx="34" ry="7.5" fill="${tci.d}"/><ellipse cx="50" cy="88.2" rx="30" ry="5.4" fill="${tci.b}"/>` +
      G(
        "dpt-pl",
        50,
        83,
        `<circle cx="50" cy="83" r="13" fill="#fff6dc" fill-opacity=".16"/><circle cx="50" cy="83" r="9" fill="#fff6dc" fill-opacity=".22"/>`,
      ) +
      perle +
      bulles("dpr-cb", [[50, 74, 5.2, 3, -78, 0, 11]]) +
      G("dpt-lid", hx, hy, G("dpr-lid", hx, hy, couv)) +
      path(levre, tc.m) +
      path(levre.map((p) => [p[0], p[1] - 0.8]).slice(0, 30), tc.b, 0.6) +
      etincs([
        [43, 78, 3, 0.35],
        [57, 80, 2.4, 0.5],
        [50, 73, 2, 0.62],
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
