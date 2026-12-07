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
  /* ombre portée douce (couches empilées, bord fondu, un peu décalée vers la droite : lumière en haut à gauche)
     + ombre de contact sombre et serrée sous la base, pour que l'objet repose sur le sable */
  const sol = (cx, rx, y = 97.6) => {
    const yc = y - 0.7,
      ry = rx * 0.07 + 0.9;
    let o = "";
    for (let i = 0; i < 8; i++) {
      const k = 0.98 - i * 0.07;
      o += `<ellipse cx="${f1(cx + rx * 0.06 * k)}" cy="${f1(yc + 0.15 * k)}" rx="${f1(rx * k)}" ry="${f1(ry * k)}" fill="#0e1f2c" fill-opacity=".04"/>`;
    }
    for (let i = 0; i < 3; i++) {
      const k = 0.72 - i * 0.14;
      o += `<ellipse cx="${f1(cx + rx * 0.02)}" cy="${f1(yc - 0.1)}" rx="${f1(rx * k)}" ry="${f1(Math.min(1.2, ry * 0.45) * (0.6 + k * 0.5))}" fill="#06111b" fill-opacity=".07"/>`;
    }
    return o;
  };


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
  const poussiere = (cx, y, w, d0 = 0) =>
    `<g class="dpt-p" fill="#b9b49c" fill-opacity=".35">${[-1, -0.4, 0.3, 1]
      .map((k, i) => `<ellipse style="--dx:${f1(k * w * 0.5)}px;animation-delay:${f1(d0 + i * 0.05)}s;transform-origin:${f1(cx + k * w * 0.3)}px ${y}px" cx="${f1(cx + k * w * 0.3)}" cy="${y}" rx="${f1(w * 0.16)}" ry="${f1(w * 0.07)}"/>`)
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

  /* ==================== Lot 3 : ruines et hiver ==================== */

  /* petits éléments qui n'existent que pendant une animation : g animés avec variables CSS */
  const anim = (c, L, f) =>
    `<g class="${c}">${L.map((e, i) => `<g style="${e.st}">${f(e, i)}</g>`).join("")}</g>`;
  const flocon = (x, y, r) =>
    `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 2.2)}" fill="#eaf6ff" fill-opacity=".18"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#f4fbff" fill-opacity=".9"/>`;
  /* neige qui tombe au repos (dpr-flo) */
  const neige = (L) =>
    anim(
      "dpr-flo",
      L.map(([x, y, r, dx, dy, du, dl]) => ({ x, y, r, st: `--dx:${dx}px;--dy:${dy}px;animation-duration:${du}s;animation-delay:-${dl}s` })),
      (e) => flocon(e.x, e.y, e.r),
    );
  /* paquets de neige qui tombent au toucher (dpt-nei) */
  const chute = (L, ns) =>
    anim(
      "dpt-nei",
      L.map(([x, y, r, dx, dy, dl]) => ({ x, y, r, st: `--dx:${dx}px;--dy:${dy}px;animation-delay:${dl}s` })),
      (e) => ombre(blob(e.x, e.y, e.r, e.r * 0.75, e.x, 1, 16), ns, { hk: 0.5 }),
    );
  /* neige : ombres plus légères que les autres matières */
  const NEIGE = () => {
    const b = mix("#f2f7fb", EAU, 0.12);
    return { b, m: mix(b, NUIT, 0.17), d: mix(b, NUIT, 0.28), h: mix(b, CLAIR, 0.5) };
  };

  /* Colonnes et arche engloutie (Atlantide) : repos = de la poussière de sable scintille et dérive ;
     toucher = des petits cailloux tombent du haut de la colonne, roulent sur le tambour et sur la dalle */
  PEINT.ruines = () => {
    const t = ton("#9aa6b2"),
      t2 = ton("#8b98aa"),
      t3 = ton("#a6b0bb"),
      tm = ton("#6a9e72"),
      ts = ton("#c2b48c", 0.05),
      tc = ton("#d97f93"),
      arcB = { box: [52, 4, 136, 50] };
    let o = sol(70, 62, 86) + ombre(rrect(1, 75.5, 138, 9, 2.5), t2, { box: [1, 60, 139, 90] });
    /* colonne cannelée brisée à gauche */
    const col = [
      [12.5, 76],
      [12.5, 44],
      [15, 39.5],
      [18.5, 43],
      [22, 36],
      [25, 41],
      [27.5, 38.5],
      [27.5, 76],
    ];
    o += ombre(rrect(9, 71, 22, 5.5, 1.2), t2) + ombre(col, t, { box: [12.5, 36, 27.5, 76] });
    for (let x = 15.5; x < 27; x += 3) o += `<path d="M${x} 46V70" stroke="${t.d}" stroke-opacity=".28" stroke-width=".9" stroke-linecap="round"/>`;
    o += ombre(blob(19, 41.5, 5.5, 2, 1, 1, 22), tm, { hk: 0.5, ho: 0.4 });
    /* tambour tombé contre sa base */
    o += ombre(rrect(32, 65, 22, 11, 1.8), t3, { box: [32, 65, 54, 76] });
    [67.8, 70.5, 73.2].forEach((y) => (o += `<path d="M34.5 ${y}H52" stroke="${t3.d}" stroke-opacity=".3" stroke-width=".9" stroke-linecap="round"/>`));
    o += path(ell(32.6, 70.5, 3.2, 5.4, 0, 28), t3.h) + path(ell(32.6, 70.5, 1.8, 3.2, 0, 20), t3.b) + path(ell(33, 71, 0.8, 1.4, 0, 12), t3.m);
    /* pilier et arche coupée net */
    for (let i = 0; i < 4; i++) o += ombre(rrect(52.5, 48 + i * 7, 17, 6.7, 1.2), i % 2 ? t2 : t, arcB);
    o += ombre(rrect(49, 72, 24, 4.5, 1.2), t2);
    const A = [0, 0.27, 0.53, 0.8, 1.06, 1.33, 1.56];
    for (let i = 0; i < A.length - 1; i++)
      o += ombre(arc(94, 48, 24, 42, Math.PI + A[i] + 0.012, Math.PI + A[i + 1] - 0.012, 8), i % 2 ? t2 : t3, arcB);
    /* cassure en dents au bout de l'arche */
    o += ombre([[93.4, 6.1], [97.2, 8.6], [95.4, 12.2], [98.4, 15.6], [95.8, 19.2], [97.4, 22.4], [93.6, 24.1]], t3, { hi: 0 });
    const pa = (a, r) => [94 + Math.cos(Math.PI + a) * r, 48 + Math.sin(Math.PI + a) * r];
    [
      [0.55, 3.4, 6.5],
      [0.95, 2.8, 7],
      [1.3, 2.4, 5.5],
    ].forEach(([a, ry, rx], i) => {
      const [x, y] = pa(a, 41.5);
      o += ombre(blob(x, y, rx, ry, i + 2, 1, 22), tm, { hk: 0.5, ho: 0.4 });
    });
    /* souche à droite + gravats */
    o += ombre(rrect(110, 71, 22, 5.5, 1.2), t2);
    o += ombre([[113, 76], [113, 58], [117, 54], [120, 58], [124, 53], [128, 57], [128, 76]], t, { box: [113, 53, 128, 76] });
    for (let x = 116; x < 127; x += 3) o += `<path d="M${x} 60V70" stroke="${t.d}" stroke-opacity=".28" stroke-width=".9" stroke-linecap="round"/>`;
    o += ombre(blob(90, 72.5, 5, 3.5, 2, 1, 20), t2) + ombre(blob(99.5, 74, 4, 2.4, 4, 1, 18), t3) + ombre(blob(84.5, 74.6, 2.4, 1.6, 1, 1, 14), t);
    /* petit corail sur la souche */
    const cor = (x, y, a, l, w, d) => {
      const x2 = x + Math.cos(a) * l,
        y2 = y + Math.sin(a) * l;
      let s = branche(x, y, x2, y2, w, tc).join("");
      if (d) s += cor(x2, y2, a - 0.5, l * 0.72, w * 0.7, d - 1) + cor(x2, y2, a + 0.5, l * 0.72, w * 0.7, d - 1);
      else s += `<circle cx="${f1(x2)}" cy="${f1(y2)}" r="${f1(w * 0.55)}" fill="${tc.h}"/>`;
      return s;
    };
    o += cor(121, 55, -Math.PI / 2, 4, 2.6, 2);
    /* algues : debout et pendues sous l'arche */
    o +=
      G("dpr-sw", 5, 80, algue(5, 80, 24, 3, 5, tm, 1.1), "animation-duration:3.6s") +
      G("dpr-sw", 79, 80, algue(79, 80, 28, -3, 5.4, tm, 0.3), "animation-duration:3.2s") +
      G("dpr-sw", 106, 80, algue(106, 80, 20, 2, 4.4, tm, 2.4), "animation-duration:3.9s;animation-delay:-1.2s") +
      G("dpr-sw", 135, 80, algue(135, 80, 24, -3, 5, tm, 1.7), "animation-duration:3.4s;animation-delay:-.6s");
    [
      [0.9, 13, 1.5],
      [1.22, 17, -2],
    ].forEach(([a, h, p], i) => {
      const [x, y] = pa(a, 24.5);
      o += G("dpr-sw", f1(x), f1(y), algue(x, y, -h, p, 3.2, tm, i * 2 + 0.5, 1), `animation-duration:${3.3 + i * 0.5}s`);
    });
    /* sable devant */
    o += `<path d="M0 90V84.5C25 81 55 86.5 85 83.5C110 81.5 128 84.5 140 82.5V90Z" fill="${ts.b}"/><path d="M0 90V87.5C30 85.5 60 89 90 86.8C115 85.5 130 87.5 140 86V90Z" fill="${ts.m}" fill-opacity=".5"/>`;
    /* repos : poussière de sable qui scintille et dérive */
    const R = rng(11),
      pou = [];
    for (let i = 0; i < 10; i++)
      pou.push({ x: 8 + R() * 124, y: 62 + R() * 20, st: `--dx:${f1((R() - 0.5) * 12)}px;animation-duration:${f1(4 + R() * 3)}s;animation-delay:-${f1(R() * 7)}s` });
    o += anim("dpr-pou", pou, (e) => `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="1.8" fill="#fff2cf" fill-opacity=".25"/><circle cx="${f1(e.x)}" cy="${f1(e.y)}" r=".6" fill="#fff8e4"/>`);
    /* toucher : cailloux qui roulent */
    const cai = [
      [24.5, 39, 2.2, 7.5, 23.5, 22, 23.5, 31, 35.5, 0],
      [21.5, 36.5, 1.6, 10, 26, 28, 26, 38, 38, 0.18],
      [26, 40.5, 1.8, 6.5, 22.5, 18, 22.5, 26, 34.5, 0.34],
    ].map(([x, y, r, x1, y1, x2, y2, x3, y3, dl]) => ({
      x,
      y,
      r,
      st: `transform-origin:${x}px ${y}px;--x1:${x1}px;--y1:${y1}px;--x2:${x2}px;--y2:${y2}px;--x3:${x3}px;--y3:${y3}px;animation-delay:${dl}s`,
    }));
    o += anim("dpt-cai", cai, (e) => ombre(blob(e.x, e.y, e.r, e.r * 0.85, e.x, 1, 14), ton("#8a8f99"), { hk: 0.5 }));
    return o + poussiere(60, 76, 20, 0.9) + poussiere(34, 77, 12, 0.5);
  };

  /* Sapin enneigé : repos = il se balance à peine, quelques flocons tombent ;
     toucher = il frissonne et la neige glisse de ses branches */
  PEINT.sapin = () => {
    const tg = ton("#3f8a5e"),
      tn = NEIGE(),
      tt = ton("#7a5a44");
    const cote = (y0, y1, hw, u, s) => [50 + s * hw * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 1.6];
    const etage = (y0, y1, hw) => {
      const P = [[50, y0]];
      for (let i = 1; i <= 8; i++) P.push(cote(y0, y1, hw, i / 8, 1));
      for (let i = 1; i < 24; i++) {
        const u = i / 24;
        P.push([50 + hw - 2 * hw * u, y1 - 0.6 + 2.8 * Math.abs(Math.sin(u * Math.PI * 3))]);
      }
      for (let i = 8; i >= 1; i--) P.push(cote(y0, y1, hw, i / 8, -1));
      return P;
    };
    const calotte = (y0, y1, hw, f, k) => {
      const P = [[50, y0]];
      for (let i = 1; i <= 6; i++) P.push(cote(y0, y1, hw, (f * i) / 6, 1));
      const [xr, yr] = cote(y0, y1, hw, f, 1);
      for (let i = 1; i < 14; i++) {
        const u = i / 14;
        P.push([xr - 2 * (xr - 50) * u, yr + 0.6 + 1.9 * Math.sin(u * Math.PI * 2.6 + k) ** 2]);
      }
      for (let i = 6; i >= 1; i--) P.push(cote(y0, y1, hw, (f * i) / 6, -1));
      return P;
    };
    const T = [
      [40, 86, 36, 0.4, 0.3],
      [24, 66, 28, 0.42, 1.2],
      [8, 44, 19, 0.5, 2],
    ];
    let arbre = "";
    T.forEach(([y0, y1, hw, f, k], i) => {
      arbre += ombre(etage(y0, y1, hw), i ? tg : ton("#3a8058", 0.04));
      arbre += ombre(calotte(y0, y1, hw, f, k), tn, { ho: 0.7 });
      [1 / 6, 0.5, 5 / 6].forEach((u) => {
        const x = 50 + hw - 2 * hw * u,
          y = y1 + 1.6,
          P = [];
        for (let j = 0; j <= 12; j++) {
          const a = Math.PI + (j / 12) * Math.PI;
          P.push([x + Math.cos(a) * 4.2, y + Math.sin(a) * 2.2]);
        }
        arbre += path(P, tn.b) + path(cut(P, 0, 1, y - 0.7), tn.m) + path(ell(x - 1.2, y - 1.4, 1.6, 0.55, -0.15, 12), tn.h, 0.8);
      });
    });
    const flo = neige([
      [24, 14, 0.8, 4, 34, 7, 0],
      [74, 8, 0.7, -3, 38, 8.5, 2.5],
      [86, 34, 0.9, 3, 30, 6.5, 4],
      [14, 40, 0.7, -2, 32, 7.5, 5.5],
      [62, 2, 0.6, 4, 40, 9, 1.2],
      [36, 24, 0.6, -3, 34, 8, 6.4],
    ]);
    const tombe = chute(
      [
        [27, 85, 2, -3, 9, 0.1],
        [73, 85, 1.8, 3, 9, 0.18],
        [30, 64, 1.7, -4, 26, 0.28],
        [70, 64, 1.6, 4, 26, 0.36],
        [40, 43, 1.4, -3, 44, 0.46],
        [60, 43, 1.4, 3, 44, 0.54],
      ],
      tn,
    );
    return (
      sol(50, 32) +
      ombre(rrect(45.5, 82, 9, 12, 1.5), tt, { hk: 0.4 }) +
      G("dpt-sec", 50, 92, G("dpr-sap", 50, 92, arbre)) +
      ombre(blob(50, 96, 32, 5.5, 1, 0.7, 40), tn, { ho: 0.7 }) +
      flo +
      tombe
    );
  };

  /* Bonhomme de neige : repos = il agite une main, son écharpe flotte, il cligne des yeux ;
     toucher = il sautille en s'écrasant, sa tuque saute, la neige vole à ses pieds */
  PEINT.bonhomme = () => {
    const tn = NEIGE(),
      ts = ton("#c95b5b"),
      tq = ton("#5b7fc4"),
      tb = ton("#7a5a44"),
      tc = ton("#e2894a", -0.12),
      noir = "#2b3644";
    const bras = (x1, y1, x2, y2, tx, ty) => branche(x1, y1, x2, y2, 2.4, tb).join("") + branche(x1 + (x2 - x1) * 0.62, y1 + (y2 - y1) * 0.62, tx, ty, 1.6, tb).join("");
    const brasG = G("dpr-bon", 37, 46, bras(37, 46, 17, 33, 16, 39));
    const brasD = bras(63, 46, 83, 37, 84, 31);
    const corps =
      ombre(ell(50, 74, 23, 21, 0, 48), tn, { ho: 0.7 }) +
      ombre(ell(50, 46.5, 16, 15, 0, 40), tn, { ho: 0.7 }) +
      ombre(ell(50, 25, 11.5, 11, 0, 36), tn, { ho: 0.7 }) +
      [43, 50, 66].map((y) => `<circle cx="50" cy="${y}" r="1.5" fill="${noir}" fill-opacity=".85"/>`).join("");
    const echarpe =
      G("dpr-ech", 58, 38, ombre([[56, 36.5], [62, 37], [66.5, 53], [60.6, 54.4]], ts, { hi: 0 }) + `<path d="M61 54.2L61.4 56.6M63.2 53.8L63.8 56.2M65.4 53.3L66 55.6" stroke="${ts.m}" stroke-width="1.1" stroke-linecap="round"/>`) +
      ombre(rrect(37.5, 33.6, 25, 6.2, 3.1), ts, { hk: 0.5 });
    const visage =
      G("dpr-cli", 50, 23, path(ell(45.8, 22.6, 1.35, 1.7, 0, 14), noir) + path(ell(54.2, 22.6, 1.35, 1.7, 0, 14), noir) + `<circle cx="45.4" cy="22" r=".45" fill="#fff" fill-opacity=".7"/><circle cx="53.8" cy="22" r=".45" fill="#fff" fill-opacity=".7"/>`) +
      `<path d="M49.4 25.4L59.5 27.6L49.4 29Z" fill="${tc.b}"/><path d="M49.4 27.4L59.5 27.6L49.4 29Z" fill="${tc.m}"/>` +
      [
        [44.6, 30],
        [47.2, 31.3],
        [50, 31.8],
        [52.8, 31.3],
        [55.4, 30],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".75" fill="${noir}" fill-opacity=".8"/>`)
        .join("");
    const dome = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      dome.push([50 + Math.cos(a) * 11.2, 17.5 + Math.sin(a) * 9.5]);
    }
    const tuque = G(
      "dpt-chap",
      50,
      17,
      ombre(dome, tq) +
        `<path d="M44 11.5Q50 9 56 11.5M42 14.6Q50 12 58 14.6" stroke="${tq.h}" stroke-opacity=".45" stroke-width="1" fill="none"/>` +
        ombre(rrect(38.3, 15, 23.4, 5.2, 2.6), ton("#6e90d0"), { hk: 0.5 }) +
        ombre(ell(50, 7.6, 3.6, 3.4, 0, 20), tn, { hk: 0.5 }),
    );
    const pieds = chute(
      [
        [34, 94, 1.8, -10, -12, 0.12],
        [66, 94, 1.8, 10, -12, 0.12],
        [42, 95, 1.4, -6, -16, 0.2],
        [58, 95, 1.4, 6, -16, 0.2],
      ],
      tn,
    );
    return (
      sol(50, 28) +
      ombre(blob(50, 96, 30, 5, 2, 0.7, 40), tn, { ho: 0.7 }) +
      G("dpt-bon", 50, 95, brasG + brasD + corps + echarpe + visage + tuque) +
      pieds
    );
  };

  /* Igloo : repos = la lueur de l'entrée respire, une bulle sort du sommet ;
     toucher = la lueur s'allume, un petit poisson sort de l'entrée, fait signe et y retourne */
  PEINT.igloo = () => {
    const ti = ton("#e6f0f8", -0.16),
      tn = NEIGE(),
      tp = ton("#f0a04a", -0.1);
    const dome = [];
    for (let i = 0; i <= 48; i++) {
      const a = Math.PI + (i / 48) * Math.PI;
      dome.push([50 + Math.cos(a) * 40, 94 + Math.sin(a) * 44]);
    }
    const lw = (y) => 40 * Math.sqrt(Math.max(0, 1 - ((94 - y) / 44) ** 2));
    const ligne = (d) => `<path d="${d}" stroke="${ti.d}" stroke-opacity=".32" stroke-width=".8" fill="none" stroke-linecap="round"/>`;
    let joints = "";
    const R = [94, 83, 72.5, 63, 55, 50.5];
    R.slice(1, 5).forEach((y) => {
      const w = lw(y);
      joints += ligne(`M${f1(50 - w + 0.6)} ${y}Q50 ${f1(y + 3)} ${f1(50 + w - 0.6)} ${y}`);
    });
    for (let j = 0; j < 4; j++) {
      const y0 = R[j],
        y1 = R[j + 1],
        w = lw((y0 + y1) / 2),
        n = 5 - j;
      for (let k = 0; k < n; k++) {
        const u = (k + (j % 2 ? 0.5 : 0.25)) / n,
          x = 50 - w + 2 * w * u;
        if (Math.abs(x - 50) < 16 && j < 2) continue;
        joints += ligne(`M${f1(x)} ${f1(y0 - 0.6)}L${f1(x + (x - 50) * 0.08)} ${f1(y1 + 1.6)}`);
      }
    }
    const tun = [];
    for (let i = 0; i <= 30; i++) {
      const a = Math.PI + (i / 30) * Math.PI;
      tun.push([50 + Math.cos(a) * 16, 95 + Math.sin(a) * 19]);
    }
    const porte = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      porte.push([50 + Math.cos(a) * 8.6, 95 + Math.sin(a) * 12.4]);
    }
    const poisson =
      path(ell(50, 89, 5, 3, 0, 24), tp.b) +
      path([[54.2, 89], [59.6, 85.4], [58.4, 89], [59.6, 92.6]], tp.m) +
      path(ell(50.8, 90.4, 3.4, 1.4, 0, 16), tp.m) +
      path([[49.6, 86.3], [52.6, 83.8], [53.4, 86.6]], tp.m) +
      `<circle cx="47.6" cy="88.2" r=".95" fill="#2b3644"/><circle cx="47.3" cy="87.9" r=".35" fill="#fff"/>`;
    return (
      sol(50, 42) +
      ombre(dome, ti, { ho: 0.6 }) +
      joints +
      path(ell(50, 50.8, 3.2, 1.2, 0, 16), ti.d) +
      ombre(tun, ti, { k: 0.55, ho: 0.5 }) +
      ligne("M35.6 86Q50 83 64.4 86") +
      ligne("M42 82.8V77.6M58 82.8V77.6M38.6 94V86.6M61.4 94V86.6") +
      path(porte, "#2f3446") +
      G("dpr-feu", 50, 92, `<ellipse cx="50" cy="91.5" rx="6.6" ry="5.2" fill="#ffc874" fill-opacity=".5"/><ellipse cx="50" cy="92.5" rx="3.6" ry="2.6" fill="#ffe2a8" fill-opacity=".55"/>`) +
      G("dpt-ray", 50, 90, `<ellipse cx="50" cy="90" rx="12" ry="8" fill="#ffd98a" fill-opacity=".16"/><ellipse cx="50" cy="91.5" rx="6.6" ry="5.6" fill="#ffe7b0" fill-opacity=".35"/>`) +
      G("dpt-poi", 50, 89, poisson) +
      ombre(blob(50, 97.6, 46, 3, 3, 0.7, 48), tn, { ho: 0.7 }) +
      bulles("dpr-b", [
        [50, 48.5, 1.4, 2, -36, 0, 3.8],
        [50, 48.5, 1, -2, -30, 1.9, 3.8],
      ]) +
      bulles("dpt-b", [
        [47, 86, 1.6, -6, -26, 0.25],
        [52, 84, 1.3, 4, -30, 0.4],
        [49, 85, 1.1, -2, -34, 0.55],
      ])
    );
  };

  /* Cristaux de glace : repos = des reflets glissent le long des cristaux ;
     toucher = les cristaux tintent l'un après l'autre, étincelles et flocons */
  PEINT.glace = () => {
    const tc = ton("#bfe4f4", -0.12),
      tc2 = ton("#a9d4ee", -0.06),
      tn = NEIGE();
    const cri = (bx, by, a, L, w, t, i) => {
      const u = [Math.sin(a), -Math.cos(a)],
        n = [Math.cos(a), Math.sin(a)],
        p = (s, k) => [bx + u[0] * s + n[0] * k, by + u[1] * s + n[1] * k],
        sh = L * 0.76,
        bl = p(0, -w / 2),
        br = p(0, w / 2),
        r1 = p(0, -w * 0.08),
        r2 = p(0, w * 0.3),
        sl = p(sh, -w / 2),
        sr = p(sh, w / 2),
        s1 = p(sh, -w * 0.08),
        s2 = p(sh, w * 0.3),
        tip = p(L, w * 0.02);
      const g = `<path d="${D([bl, sl, tip, s1, r1])}" fill="${t.h}"/><path d="${D([r1, s1, tip, s2, r2])}" fill="${t.b}"/><path d="${D([r2, s2, tip, sr, br])}" fill="${t.m}"/>` + path([p(L * 0.1, -w * 0.4), p(sh * 0.9, -w * 0.4), p(sh * 0.9, -w * 0.3), p(L * 0.1, -w * 0.3)], "#f6fcff", 0.5);
      const a0 = p(L * 0.12, -w * 0.47),
        a1 = p(L * 0.12, -w * 0.12),
        a2 = p(L * 0.12 + 4, -w * 0.12),
        a3 = p(L * 0.12 + 4, -w * 0.47),
        d = sh * 0.72;
      const ref = `<g class="dpr-ref" style="--dx:${f1(u[0] * d)}px;--dy:${f1(u[1] * d)}px;animation-delay:-${f1(i * 1.3)}s;animation-duration:${f1(4.4 + i * 0.6)}s"><path d="${D([a0, a1, a2, a3])}" fill="#ffffff" fill-opacity=".7"/></g>`;
      return G("dpt-tin", f1(bx), f1(by), g + ref, `animation-delay:${f1(i * 0.12)}s`);
    };
    const C = [
      [24, 94, -0.72, 26, 9, tc2],
      [70, 94, 0.52, 34, 10.5, tc2],
      [33, 95, -0.34, 48, 12.5, tc],
      [58, 95, 0.24, 52, 13, tc],
      [46, 96, -0.06, 68, 15.5, tc],
    ];
    const tips = C.map(([bx, by, a, L]) => [bx + Math.sin(a) * L, by - Math.cos(a) * L]);
    return (
      sol(48, 36) +
      C.map(([bx, by, a, L, w, t], i) => cri(bx, by, a, L, w, t, i)).join("") +
      ombre(blob(47, 96, 36, 5, 2, 0.7, 40), tn, { ho: 0.7 }) +

      etincs(tips.map(([x, y], i) => [f1(x), f1(y), 3 + (i % 2), f1(0.1 + i * 0.12)])) +
      chute(
        tips.slice(2).map(([x, y], i) => [f1(x), f1(y + 4), 1.2, (i - 1) * 4, 22 + i * 6, f1(0.3 + i * 0.15)]),
        tn,
      )
    );
  };

  /* Paquets cadeaux : repos = le petit paquet du dessus sursaute de temps en temps ;
     toucher = le couvercle du grand paquet saute sur une lueur, le petit bondit, étincelles et bulles colorées */
  PEINT.cadeaux = () => {
    const paquet = (x, y, w, h, d, c, cr) => {
      const t = ton(c),
        r = ton(cr, -0.08),
        dy = d * 0.6,
        rw = Math.max(1.6, w * 0.09),
        cx = x + w / 2;
      const face = [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ],
        dessus = [
          [x, y],
          [x + d, y - dy],
          [x + w + d, y - dy],
          [x + w, y],
        ],
        cote = [
          [x + w, y],
          [x + w + d, y - dy],
          [x + w + d, y + h - dy],
          [x + w, y + h],
        ];
      const corps =
        path(face, t.b) +
        path([[x, y + h * 0.78], [x + w, y + h * 0.78], [x + w, y + h], [x, y + h]], t.m, 0.55) +
        path(cote, t.d) +
        path([[x + rw * 0.5, y + 1.2], [x + w * 0.36, y + 1.2], [x + rw * 0.5, y + h * 0.3]], t.h, 0.35) +
        `<rect x="${f1(cx - rw / 2)}" y="${y}" width="${f1(rw)}" height="${h}" fill="${r.b}"/><rect x="${f1(cx + rw * 0.1)}" y="${y}" width="${f1(rw * 0.4)}" height="${h}" fill="${r.m}"/>` +
        `<rect x="${x}" y="${f1(y + h / 2 - rw / 2)}" width="${w}" height="${f1(rw)}" fill="${r.b}"/>` +
        path([[x + w, y + h / 2 - rw / 2], [x + w + d, y + h / 2 - rw / 2 - dy], [x + w + d, y + h / 2 + rw / 2 - dy], [x + w, y + h / 2 + rw / 2]], r.m);
      const nx = cx + d / 2,
        ny = y - dy / 2;
      const noeud =
        ombre(ell(nx - 3.6, ny - 2.6, 4.2, 2.6, -0.5, 24), r, { hk: 0.5 }) +
        ombre(ell(nx + 3.6, ny - 2.6, 4.2, 2.6, 0.5, 24), r, { hk: 0.5 }) +
        path([[nx - 0.8, ny], [nx - 4, ny + 4.6], [nx - 2, ny + 4]], r.m) +
        path([[nx + 0.8, ny], [nx + 4.4, ny + 4.2], [nx + 2.4, ny + 4.2]], r.m) +
        `<circle cx="${f1(nx)}" cy="${f1(ny - 1)}" r="1.7" fill="${r.b}"/>`;
      const haut =
        path(dessus, t.h) +
        path([[cx - rw / 2, y], [cx - rw / 2 + d, y - dy], [cx + rw / 2 + d, y - dy], [cx + rw / 2, y]], r.h) +
        path([[x + d / 2, y - dy / 2 - rw * 0.3], [x + w + d / 2, y - dy / 2 - rw * 0.3], [x + w + d / 2, y - dy / 2 + rw * 0.3], [x + d / 2, y - dy / 2 + rw * 0.3]], r.b, 0.85);
      return { corps, haut, noeud, couv: [x, y, w, d, dy, t] };
    };
    const A = paquet(10, 62, 34, 34, 8, "#c9505a", "#e6c25a"),
      B = paquet(56, 53, 25, 43, 7, "#5a9e6e", "#efe2c0"),
      C = paquet(17, 41, 21, 19, 6, "#6f86c4", "#e9a0b0");
    /* couvercle du paquet B : le dessus + une bande du haut */
    const [bx, by, bw, bd, bdy, bt] = B.couv;
    const bord = path([[bx - 0.8, by - 0.4], [bx + bw + 0.8, by - 0.4], [bx + bw + 0.8, by + 5], [bx - 0.8, by + 5]], bt.b) + path([[bx + bw + 0.8, by - 0.4], [bx + bw + bd + 0.8, by - bdy - 0.4], [bx + bw + bd + 0.8, by - bdy + 5], [bx + bw + 0.8, by + 5]], bt.d) + `<rect x="${f1(bx + bw / 2 - 1.3)}" y="${f1(by - 0.4)}" width="2.6" height="5.4" fill="${ton("#efe2c0", -0.08).b}"/>`;
    const sautille = G("dpt-sau", 30, 60, G("dpr-sau", 30, 60, C.corps + C.haut + C.noeud));
    return (
      sol(48, 42) +
      B.corps +
      G("dpt-ray", 72, 48, `<ellipse cx="72" cy="47.5" rx="11" ry="4" fill="#ffe3a0" fill-opacity=".5"/>`) +
      G("dpt-cou", 57, 53, B.haut + bord + B.noeud) +
      A.corps +
      A.haut +
      A.noeud +
      sautille +
      etincs([
        [66, 40, 3, 0.2],
        [78, 36, 2.4, 0.32],
        [72, 30, 3.4, 0.44],
        [62, 32, 2.2, 0.56],
      ]) +
      bulles(
        "dpt-b",
        [
          [70, 46, 1.5, -6, -30, 0.25],
          [74, 46, 1.2, 5, -34, 0.35],
          [72, 45, 1.8, 0, -40, 0.45],
        ],
      )
    );
  };

  /* Flocon de glace flottant : repos = il tourne très lentement, son halo respire ;
     toucher = il fait un tour complet en s'illuminant et lâche des petits flocons */
  PEINT.cristal = () => {
    const t = ton("#bfe6f8", -0.14),
      dot = (x, y) => x * LUM[0] + y * LUM[1];
    let o = "";
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 3,
        u = [Math.cos(a), Math.sin(a)],
        n = [-u[1], u[0]],
        p = (s, q) => [50 + u[0] * s + n[0] * q, 50 + u[1] * s + n[1] * q],
        cg = dot(-n[0], -n[1]) < 0 ? t.h : t.m,
        cd = dot(n[0], n[1]) < 0 ? t.h : t.m;
      const moit = (sg, c) => path([p(5, 0), p(6, sg * 2.6), p(30, sg * 2.2), p(42, 0)], c);
      o += moit(-1, cg) + moit(1, cd);
      [
        [17, 10, 2.2],
        [27, 7.5, 1.8],
      ].forEach(([s, l, w]) =>
        [-1, 1].forEach((sg) => {
          const b = Math.PI / 3,
            vx = Math.cos(a + sg * b),
            vy = Math.sin(a + sg * b),
            [x0, y0] = p(s, 0),
            m = [-vy, vx],
            c = dot(vx, vy) < 0 ? t.h : dot(m[0] * sg, m[1] * sg) < 0 ? t.b : t.m;
          o += path([[x0, y0], [x0 + vx * l * 0.45 + m[0] * w, y0 + vy * l * 0.45 + m[1] * w], [x0 + vx * l, y0 + vy * l], [x0 + vx * l * 0.45 - m[0] * w, y0 + vy * l * 0.45 - m[1] * w]], c);
        }),
      );
      const [dx, dy] = p(36, 0);
      o += path([[dx - u[0] * 2.6, dy - u[1] * 2.6], [dx + n[0] * 1.8, dy + n[1] * 1.8], [dx + u[0] * 2.6, dy + u[1] * 2.6], [dx - n[0] * 1.8, dy - n[1] * 1.8]], t.h, 0.8);
    }
    const hex = (r) => {
      const P = [];
      for (let i = 0; i < 6; i++) P.push([50 + Math.cos((i * Math.PI) / 3) * r, 50 + Math.sin((i * Math.PI) / 3) * r]);
      return P;
    };
    o += ombre(hex(7.5), t) + path(hex(3.6), "#f6fcff", 0.7);
    const eclats = anim(
      "dpt-nei",
      [0, 1, 2, 3, 4, 5].map((k) => {
        const a = -Math.PI / 3 + (k * Math.PI) / 3;
        return { st: `--dx:${f1(Math.cos(a) * 26)}px;--dy:${f1(Math.sin(a) * 26)}px;animation-delay:${f1(0.2 + k * 0.06)}s` };
      }),
      () => flocon(50, 50, 1.4),
    );
    return (
      G("dpr-hal", 50, 50, `<circle cx="50" cy="50" r="44" fill="#cfefff" fill-opacity=".05"/><circle cx="50" cy="50" r="28" fill="#e2f6ff" fill-opacity=".08"/>`) +
      G("dpt-flash", 50, 50, `<circle cx="50" cy="50" r="40" fill="#e6f7ff" fill-opacity=".1"/><circle cx="50" cy="50" r="20" fill="#ffffff" fill-opacity=".18"/>`) +
      G("dpt-tour", 50, 50, G("dpr-rot", 50, 50, o)) +
      eclats +
      etincs([
        [16, 30, 2.6, 0.3],
        [84, 68, 2.8, 0.42],
        [74, 14, 2.2, 0.55],
        [24, 82, 2.4, 0.66],
      ])
    );
  };

  /* Guirlande lumineuse (au plafond) : repos = les ampoules se balancent et scintillent en chenillard ;
     toucher = une vague de lumière parcourt la guirlande et les ampoules se balancent fort */
  PEINT.guirlande = () => {
    const tf = ton("#3d4a5e"),
      C = ["#e06a6a", "#e8c25a", "#6cc4d8", "#7cc48a", "#b48ae0"];
    let o = `<path d="M0 1Q12.5 15 25 2 37.5 15 50 2 62.5 15 75 2 87.5 15 100 1" stroke="${tf.b}" stroke-width=".8" fill="none"/>`;
    let k = 0;
    for (let s = 0; s < 4; s++)
      [0.25, 0.5, 0.75].forEach((u) => {
        const y0 = s ? 2 : 1,
          y1 = s === 3 ? 1 : 2,
          x = f1(25 * s + 2 * (1 - u) * u * 12.5 + u * u * 25),
          y = f1((1 - u) ** 2 * y0 + 2 * (1 - u) * u * 15 + u * u * y1),
          c = C[k % 5],
          t = ton(c, -0.12),
          by = f1(y + 3.6);
        const amp =
          `<rect x="${f1(x - 0.85)}" y="${f1(y - 0.2)}" width="1.7" height="1.6" rx=".4" fill="${tf.m}"/>` +
          ombre(ell(x, by, 1.4, 2.1, 0, 18), t, { ho: 0.7 }) +
          `<circle cx="${f1(x - 0.5)}" cy="${f1(by - 0.8)}" r=".42" fill="#fff" fill-opacity=".7"/>`;
        const halo = G("dpr-amp", x, by, `<circle cx="${x}" cy="${by}" r="3.4" fill="${c}" fill-opacity=".22"/><circle cx="${x}" cy="${by}" r="2.2" fill="${c}" fill-opacity=".3"/>`, `animation-delay:-${f1((k % 4) * 0.6)}s`);
        const flash = G("dpt-amp", x, by, `<circle cx="${x}" cy="${by}" r="3" fill="${mix(c, "#ffffff", 0.45)}" fill-opacity=".4"/>`, `animation-delay:${f1(k * 0.07)}s`);
        o += G(
          "dpt-bal",
          x,
          y,
          G("dpr-bal", x, y, halo + flash + amp, `animation-duration:${f1(2.6 + (k % 3) * 0.5)}s;animation-delay:-${f1(k * 0.37)}s`),
          `animation-delay:${f1(k * 0.07)}s`,
        );
        k++;
      });
    return o;
  };

  /* ==================== Lot 4 : Noël ==================== */
  /* étoile à 5 branches en facettes : chaque demi-branche est claire ou sombre selon la lumière */
  const etoile5 = (cx, cy, R, r, t, rot = 0) => {
    let o = "";
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + rot + (k * TAU) / 5,
        P = (ang, rr) => [cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr],
        tip = P(a, R);
      [-1, 1].forEach((s) => {
        const n = P(a + (s * Math.PI) / 5, r),
          mx = (tip[0] + n[0]) / 2 - cx,
          my = (tip[1] + n[1]) / 2 - cy,
          l = mx * LUM[0] + my * LUM[1];
        o += path([[cx, cy], tip, n], l < -R * 0.15 ? t.h : l < R * 0.2 ? t.b : t.m);
      });
    }
    return o + `<circle cx="${f1(cx - R * 0.12)}" cy="${f1(cy - R * 0.14)}" r="${f1(R * 0.1)}" fill="#fff" fill-opacity=".55"/>`;
  };
  /* boule peinte : aplats + point de lumière */
  const boule = (x, y, r, c, k = -0.06) =>
    ombre(ell(x, y, r, r, 0, 22), ton(c, k), { ho: 0.75 }) +
    `<circle cx="${f1(x - r * 0.38)}" cy="${f1(y - r * 0.4)}" r="${f1(r * 0.2)}" fill="#fff" fill-opacity=".7"/>`;
  /* clochette dorée accrochée en (x, y) */
  const cloche = (x, y, s, t) => {
    const P = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12,
        w = s * (0.35 + 0.65 * Math.pow(u, 1.6));
      P.push([x + w, y + s * 0.3 + u * s * 1.5]);
    }
    for (let i = 12; i >= 0; i--) {
      const u = i / 12,
        w = s * (0.35 + 0.65 * Math.pow(u, 1.6));
      P.push([x - w, y + s * 0.3 + u * s * 1.5]);
    }
    const top = ell(x, y + s * 0.4, s * 0.36, s * 0.3, 0, 14);
    return (
      ombre([...P.slice(0, 13), ...P.slice(13)], t, { ho: 0.7 }) +
      path(top, t.b) +
      `<circle cx="${f1(x)}" cy="${f1(y + s * 1.9)}" r="${f1(s * 0.3)}" fill="${t.d}"/>` +
      path(ell(x, y + s * 1.78, s, s * 0.18, 0, 18), t.m, 0.7)
    );
  };
  /* couronne de feuillage : rangs de feuilles éclairées comme un tore (dessus-gauche clair, dessous-droite sombre) */
  const feuillage = (cx, cy, R, th, seed) => {
    const Rn = rng(seed),
      tf = ton("#3c8a5c", 0.02),
      niv = [tf.h, tf.b, tf.m, tf.d];
    let o = path(arc(cx, cy, R - th, R + th, 0, TAU, 60), tf.d);
    [-0.62, 0.62, 0].forEach((sg) => {
      const r = R + sg * th,
        N = Math.round((TAU * r) / 3.3);
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU + Rn() * 0.2,
          x = cx + Math.cos(a) * r,
          y = cy + Math.sin(a) * r,
          l = -Math.sign(sg) * (Math.cos(a) * LUM[0] + Math.sin(a) * LUM[1]) + (Rn() - 0.5) * 0.5,
          q = sg === 0 ? (l > 0.2 ? 0 : l > -0.3 ? 1 : 2) : l > 0.4 ? 0 : l > 0 ? 1 : l > -0.45 ? 2 : 3,
          rot = a + Math.PI / 2 + (Rn() - 0.5) * 1.3,
          F = ell(x, y, 4.2, 1.6, rot, 14);
        o += path(F, niv[q]) + path(cut(F, -Math.sin(rot), Math.cos(rot), -Math.sin(rot) * x + Math.cos(rot) * y), niv[Math.min(3, q + 1)], 0.6);
      }
    });
    return o;
  };
  const baies = (cx, cy, R, angs) =>
    angs
      .map((a) => {
        const x = cx + Math.cos(a) * R,
          y = cy + Math.sin(a) * R;
        return boule(x - 1.7, y + 0.6, 1.7, "#c9505a") + boule(x + 1.6, y + 0.9, 1.6, "#c9505a") + boule(x, y - 1.5, 1.7, "#d05a5e");
      })
      .join("");
  /* nœud de ruban : deux boucles, deux pans, le nœud */
  const noeud = (x, y, s, t) =>
    ombre([[x - 0.6, y + 0.6], [x - s * 1.5, y + s * 2.6], [x - s * 0.9, y + s * 2.4], [x - s * 0.7, y + s * 2.9], [x - s * 0.1, y + s * 0.9]], t, { hi: 0 }) +
    ombre([[x + 0.6, y + 0.6], [x + s * 1.3, y + s * 2.8], [x + s * 0.8, y + s * 2.5], [x + s * 0.5, y + s * 3], [x + s * 0.1, y + s * 0.9]], t, { hi: 0 }) +
    ombre(ell(x - s * 0.95, y - s * 0.35, s * 1.05, s * 0.6, -0.4, 22), t, { ho: 0.6 }) +
    ombre(ell(x + s * 0.95, y - s * 0.35, s * 1.05, s * 0.6, 0.4, 22), t, { ho: 0.6 }) +
    path(ell(x - s * 0.95, y - s * 0.35, s * 0.45, s * 0.22, -0.4, 12), t.d, 0.8) +
    path(ell(x + s * 0.95, y - s * 0.35, s * 0.45, s * 0.22, 0.4, 12), t.d, 0.8) +
    ombre(ell(x, y, s * 0.45, s * 0.42, 0, 14), t, { hi: 0 });

  /* Sapin de Noël décoré : repos = il se balance, les boules luisent tour à tour, le halo de l'étoile respire ;
     toucher = il rebondit, les boules s'allument en cascade de haut en bas et l'étoile fait un tour */
  PEINT.xsapin = () => {
    const tg = ton("#3f8a5e"),
      tg2 = ton("#3a8058", 0.04),
      tt = ton("#7a5a44"),
      tor = ton("#e6c25a", -0.06),
      tpot = ton("#c9505a");
    const etage = (y0, y1, hw) => {
      const P = [[50, y0]];
      for (let i = 1; i <= 8; i++) {
        const u = i / 8;
        P.push([50 + hw * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 1.4]);
      }
      for (let i = 1; i < 20; i++) {
        const u = i / 20;
        P.push([50 + hw - 2 * hw * u, y1 - 0.4 + 2.4 * Math.abs(Math.sin(u * Math.PI * 2.5))]);
      }
      for (let i = 8; i >= 1; i--) {
        const u = i / 8;
        P.push([50 - hw * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 1.4]);
      }
      return P;
    };
    const T = [
      [38, 82, 33],
      [24, 64, 26],
      [12, 46, 18],
    ];
    let arbre = "";
    T.forEach(([y0, y1, hw], i) => (arbre += ombre(etage(y0, y1, hw), i ? tg : tg2)));
    /* guirlandes dorées en festons */
    [
      [27, 70, 73, 63, 5],
      [32, 56, 68, 49, 4.4],
      [38, 41, 62, 35, 3.4],
    ].forEach(([x0, y0, x1, y1, cr]) => {
      const mx = (x0 + x1) / 2,
        my = (y0 + y1) / 2 + cr;
      arbre += `<path d="M${x0} ${y0}Q${mx} ${my + cr} ${x1} ${y1}" stroke="${tor.m}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M${x0} ${f1(y0 - 0.5)}Q${mx} ${f1(my + cr - 0.5)} ${x1} ${f1(y1 - 0.5)}" stroke="${tor.h}" stroke-width=".7" fill="none" stroke-linecap="round" stroke-dasharray="1.2 1.6"/>`;
    });
    const B = [
      [40, 52, "#6f86c4"],
      [60, 44, "#c9505a"],
      [47, 33, "#e6c25a"],
      [33, 66, "#c9505a"],
      [56, 60, "#e6c25a"],
      [70, 70, "#6f86c4"],
      [26, 80, "#e6c25a"],
      [46, 76, "#b48ae0"],
      [64, 84, "#c9505a"],
      [78, 82, "#e6c25a"],
    ];
    B.forEach(([x, y, c], i) => {
      const r = 2.7;
      arbre +=
        G("dpr-amp", x, y, `<circle cx="${x}" cy="${y}" r="5" fill="${c}" fill-opacity=".25"/>`, `animation-delay:-${f1(i * 0.53)}s;animation-duration:${f1(2.2 + (i % 3) * 0.6)}s`) +
        `<path d="M${x} ${f1(y - r - 1.4)}V${f1(y - r)}" stroke="${tor.m}" stroke-width=".6"/>` +
        boule(x, y, r, c) +
        G("dpt-amp", x, y, `<circle cx="${x}" cy="${y}" r="5.5" fill="${mix(c, "#ffffff", 0.55)}" fill-opacity=".55"/>`, `animation-delay:${f1(0.08 + (y - 30) * 0.012)}s`);
    });
    const etoile =
      G("dpr-hal", 50, 11, `<circle cx="50" cy="11" r="12" fill="#ffe6a0" fill-opacity=".14"/><circle cx="50" cy="11" r="7.5" fill="#fff0c0" fill-opacity=".2"/>`) +
      G("dpt-tour", 50, 11.5, etoile5(50, 11.5, 8.5, 3.6, ton("#f0d070", -0.12)));
    const pot = [
      [37, 86],
      [63, 86],
      [60, 97],
      [40, 97],
    ];
    return (
      sol(50, 22) +
      ombre(rrect(46, 78, 8, 10, 1.4), tt, { hk: 0.4 }) +
      ombre(pot, tpot) +
      path([[36, 85], [64, 85], [64, 88.5], [36, 88.5]], tor.b) +
      path([[36, 87.2], [64, 87.2], [64, 88.5], [36, 88.5]], tor.m) +
      G("dpt-xsa", 50, 86, G("dpr-sap", 50, 86, arbre + etoile)) +
      etincs([
        [20, 40, 2.6, 0.5],
        [82, 30, 2.4, 0.62],
        [16, 66, 2.2, 0.74],
        [86, 58, 2.6, 0.86],
      ])
    );
  };

  /* Sucres d'orge plantés dans le sable : repos = ils oscillent doucement, chacun à son rythme ;
     toucher = ils font « boing » comme des ressorts, l'un après l'autre, et des grains de sucre scintillent */
  PEINT.sucre = () => {
    const tb = ton("#f2ece6", -0.12),
      tr = ton("#d9454f", -0.06),
      ts = ton("#c2b48c", 0.05);
    const canne = (x, h, dir, lean, w) => {
      const tx = x + lean,
        ty = 97 - h,
        R = w * 1.05,
        cx = tx + dir * R,
        P = [];
      for (let i = 0; i <= 10; i++) P.push([x + (lean * i) / 10, 97 - (h * i) / 10]);
      for (let i = 1; i <= 16; i++) {
        const a = Math.PI + (i / 16) * (Math.PI + 0.55);
        P.push([cx + dir * Math.cos(a) * R, ty + Math.sin(a) * R]);
      }
      const d = (dx, dy) => "M" + P.map((p) => f1(p[0] + dx) + " " + f1(p[1] + dy)).join("L"),
        s = w * 0.15,
        da = `stroke-dasharray="${f1(w * 0.75)} ${f1(w * 0.75)}"`,
        L = `fill="none" stroke-linecap="round" stroke-linejoin="round"`;
      return (
        `<path d="${d(0, 0)}" stroke="${tb.m}" stroke-width="${w}" ${L}/>` +
        `<path d="${d(0, 0)}" stroke="${tr.m}" stroke-width="${w}" ${da} ${L}/>` +
        `<path d="${d(-s, -s)}" stroke="${tb.b}" stroke-width="${f1(w * 0.66)}" ${L}/>` +
        `<path d="${d(-s, -s)}" stroke="${tr.b}" stroke-width="${f1(w * 0.66)}" ${da} ${L}/>` +
        `<path d="${d(-w * 0.24, -w * 0.2)}" stroke="#fff" stroke-opacity=".45" stroke-width="${f1(w * 0.16)}" ${L}/>`
      );
    };
    const C = [
      [30, 60, -1, -4, 7.4, 3.6, 0],
      [52, 76, 1, 3, 8.4, 4.4, 1.3],
      [72, 52, 1, 5, 6.8, 3.2, 2.1],
    ];
    let o = sol(50, 34);
    C.forEach(([x, h, dir, lean, w, du, dl], i) => {
      o += G("dpt-boi", x, 97, G("dpr-can", x, 97, canne(x, h, dir, lean, w), `animation-duration:${du}s;animation-delay:-${dl}s`), `animation-delay:${f1(i * 0.16)}s`);
    });
    C.forEach(([x, h, dir, lean, w], i) => (o += ombre(blob(x, 97.5, w * 1.5, w * 0.5, i * 2, 0.6, 24), ts, { ho: 0.4 })));
    return (
      o +
      etincs([
        [24, 30, 2.4, 0.15],
        [60, 16, 2.8, 0.3],
        [80, 40, 2.2, 0.45],
        [44, 46, 2, 0.55],
        [36, 22, 1.8, 0.65],
      ]) +
      poussiere(50, 95, 40, 0.05)
    );
  };

  /* Couronne de Noël posée sur le sable : repos = la clochette se balance, les pans du ruban flottent ;
     toucher = la clochette sonne (ondes), la couronne vacille */
  PEINT.couronne = () => {
    const tr = ton("#c9505a", -0.04),
      tor = ton("#e6c25a", -0.08),
      cx = 50,
      cy = 58,
      R = 28;
    const pans = noeud(50, 24, 5.4, tr);
    const cl =
      `<path d="M50 26V40" stroke="${tr.m}" stroke-width="1.4"/>` + cloche(50, 39, 5.2, tor);
    const ondes = anim(
      "dpt-ond",
      [0, 1, 2].map((i) => ({ st: `transform-origin:50px 47px;animation-delay:${f1(0.1 + i * 0.28)}s` })),
      () => `<circle cx="50" cy="47" r="9" fill="none" stroke="#fff4cf" stroke-opacity=".6" stroke-width="1"/>`,
    );
    return (
      sol(50, 30) +
      G(
        "dpt-cwo",
        50,
        92,
        feuillage(cx, cy, R, 7.5, 5) +
          baies(cx, cy, R, [0.15, 0.95, 1.75, 2.5, 3.3, 4.05]) +
          G("dpt-son", 50, 26, G("dpr-bal", 50, 26, cl, "animation-duration:3.6s")) +
          pans,
      ) +
      ondes +
      ombre(blob(50, 96.5, 26, 3.6, 1, 0.7, 36), ton("#c2b48c", 0.05), { ho: 0.4 })
    );
  };

  /* Couronne de Noël sur chevalet (calendrier) : repos = ses petites lumières s'allument tour à tour, en ronde ;
     toucher = elle saute sur son clou, toutes les lumières s'allument et des étincelles jaillissent */
  PEINT.xcouronne = () => {
    const tb = ton("#8a6448"),
      tr = ton("#c9505a", -0.04),
      cx = 50,
      cy = 44,
      R = 23,
      Cs = ["#e8c25a", "#e06a6a", "#6cc4d8", "#e8c25a", "#7cc48a", "#e06a6a", "#b48ae0", "#e8c25a", "#6cc4d8", "#7cc48a"];
    let o = sol(50, 26) + branche(50, 40, 50, 96, 3, tb)[0] + branche(30, 98, 44, 52, 4, tb).join("") + branche(70, 98, 56, 52, 4, tb).join("");
    o += ombre(rrect(28, 80, 44, 3.4, 1.2), tb, { hi: 0 });
    let lum = "";
    Cs.forEach((c, i) => {
      const a = -Math.PI / 2 + 0.3 + (i / Cs.length) * TAU,
        x = f1(cx + Math.cos(a) * R),
        y = f1(cy + Math.sin(a) * R);
      lum +=
        G("dpr-amp", x, y, `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}" fill-opacity=".35"/>`, `animation-duration:4s;animation-delay:-${f1(4 - i * 0.4)}s`) +
        boule(x, y, 1.6, c, -0.15) +
        G("dpt-amp", x, y, `<circle cx="${x}" cy="${y}" r="4" fill="${mix(c, "#ffffff", 0.5)}" fill-opacity=".55"/>`, "animation-delay:.25s");
    });
    const cour = feuillage(cx, cy, R, 6.5, 9) + baies(cx, cy, R, [0.7, 2.4, 4.0]) + lum + noeud(50, 66.5, 4.6, tr);
    return (
      o +
            G("dpt-ccs", 50, 80, cour) +
      etincs([
        [22, 26, 2.4, 0.25],
        [78, 30, 2.6, 0.35],
        [26, 62, 2, 0.45],
        [76, 64, 2.2, 0.55],
      ])
    );
  };

  /* Traîneau du Père Noël : repos = il tangue doucement sur ses patins, les grelots se balancent ;
     toucher = il glisse vers l'avant et revient, un cadeau saute hors de la hotte, le sable se soulève */
  PEINT.traineau = () => {
    const tr = ton("#c94a4f", -0.02),
      tor = ton("#e6c25a", -0.08),
      ts = ton("#8a5a4a", 0.02),
      tw = ton("#f2ece6", -0.12);
    const corps = [
      [12, 46],
      [18, 40],
      [27, 41],
      [31, 50],
      [34, 58],
      [62, 60],
      [72, 57],
      [78, 49],
      [84, 43],
      [91, 44],
      [91, 52],
      [86, 62],
      [78, 72],
      [68, 77],
      [22, 77],
      [14, 70],
    ];
    const kdo = (x, y, w, h, c, cr) => {
      const t = ton(c, -0.04),
        r = ton(cr, -0.1);
      return (
        ombre(rrect(x, y, w, h, 0.8), t) +
        `<rect x="${f1(x + w / 2 - 0.9)}" y="${y}" width="1.8" height="${h}" fill="${r.b}"/><rect x="${x}" y="${f1(y + h / 2 - 0.9)}" width="${w}" height="1.8" fill="${r.b}"/>` +
        path(ell(x + w / 2 - 1.8, y - 1, 2, 1.2, -0.4, 12), r.b) +
        path(ell(x + w / 2 + 1.8, y - 1, 2, 1.2, 0.4, 12), r.m)
      );
    };
    const sac = ombre(blob(36, 40, 16, 13, 2, 0.9, 40), ts) + path(ell(36, 29, 10, 2.6, 0, 20), ts.d, 0.6);
    const kdos =
      kdo(26, 22, 10, 9, "#6f86c4", "#efe2c0") +
      G("dpt-kdo", 41, 26, kdo(36, 19, 9, 10, "#5a9e6e", "#e9a0b0")) +
      kdo(44, 25, 8, 7, "#b48ae0", "#e6c25a");
    const patin = `<path d="M8 89H80Q93 89 93 80Q93 73 87 75" stroke="${tor.m}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M8 88.2H80Q91.6 88.2 91.8 80Q91.6 74.4 87 75.6" stroke="${tor.b}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M10 87.6H76" stroke="${tor.h}" stroke-width=".7" stroke-opacity=".7" stroke-linecap="round"/>`;
    const montants = [24, 46, 66].map((x) => ombre(rrect(x - 1.6, 76, 3.2, 12, 1), tor, { hi: 0 })).join("");
    const bord = [
      [14, 70],
      [22, 77],
      [68, 77],
      [78, 72],
      [80, 69],
      [69, 73.5],
      [23, 73.5],
      [16, 67],
    ];
    const volute = `<circle cx="88" cy="47" r="4" fill="none" stroke="${tor.b}" stroke-width="2"/><circle cx="88" cy="47" r="1.4" fill="${tor.h}"/>`;
    const deco = `<path d="M38 66Q50 60 62 66" stroke="${tor.b}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="50" cy="63.2" r="1.8" fill="${tor.h}"/>`;
    const grelots = [76, 81].map((x, i) => G("dpr-bal", x, 60, `<path d="M${x} 60V63" stroke="${tw.m}" stroke-width=".7"/>` + boule(x, 64.5, 2, "#e6c25a", -0.1), `animation-duration:${1.6 + i * 0.4}s;animation-delay:-${i * 0.7}s`)).join("");

    return (
      sol(50, 44, 92) +
      G(
        "dpt-gli2",
        50,
        90,
        G("dpr-roc", 50, 90, sac + kdos + montants + patin + ombre(corps, tr) + path(bord, tor.b) + path(bord.slice(0, 4), tor.m) + volute + deco + grelots),
      ) +
      poussiere(26, 90, 30, 0.1) +
      poussiere(70, 90, 26, 0.35) +
      etincs([
        [40, 10, 2.6, 0.3],
        [52, 14, 2, 0.45],
        [32, 12, 2.2, 0.55],
      ])
    );
  };

  /* Maison en pain d'épices : repos = les fenêtres luisent comme une bougie, des bulles montent de la cheminée ;
     toucher = un bonhomme en pain d'épices sort de la cheminée et salue, les bonbons du toit sautillent */
  PEINT.pain = () => {
    const tp = ton("#b9784a", -0.02),
      tt = ton("#7a4a32"),
      tg = NEIGE(),
      tbh = ton("#c98a56", -0.04),
      tf = ton("#f0c070", -0.15);
    /* bonhomme (derrière la cheminée et le toit) */
    const bh =
      G(
        "dpt-bis",
        68,
        44,
        G("dpt-bra", 64.6, 41.6, branche(64.6, 41.6, 60.6, 36.4, 2.6, tbh).join(""), "animation-delay:.5s") +
          branche(71, 41.6, 72.8, 45, 2.2, tbh).join("") +
          ombre(ell(68, 44.5, 3.6, 4.6, 0, 18), tbh, { hi: 0 }) +
          ombre(ell(68, 37.6, 3.4, 3.4, 0, 18), tbh, { ho: 0.5 }) +
          `<circle cx="66.8" cy="37" r=".5" fill="${tt.d}"/><circle cx="69.2" cy="37" r=".5" fill="${tt.d}"/><path d="M66.6 39Q68 40.2 69.4 39" stroke="#f6f0ea" stroke-width=".5" fill="none" stroke-linecap="round"/><circle cx="68" cy="43.4" r=".6" fill="#d9454f"/><circle cx="68" cy="45.6" r=".6" fill="#7cc48a"/>`,
      );
    const mur = [
      [22, 96],
      [22, 54],
      [50, 28],
      [78, 54],
      [78, 96],
    ];
    const toit = [
      [50, 19],
      [92, 57],
      [86, 63],
      [50, 30.5],
      [14, 63],
      [8, 57],
    ];
    /* glaçage : bande ondulée le long d'un bord, avec des coulures */
    const glacage = (x0, y0, x1, y1, n, ep, cou, k) => {
      const dx = x1 - x0,
        dy = y1 - y0,
        l = Math.hypot(dx, dy),
        nx = -dy / l,
        ny = dx / l,
        s = ny < 0 ? -1 : 1,
        H = [],
        B = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          x = x0 + dx * u,
          y = y0 + dy * u,
          g = ep * (0.75 + 0.25 * Math.sin(u * 23 + k)) + cou * Math.max(0, Math.sin(u * 47 + k * 2)) ** 6;
        H.push([x - s * nx, y - s * ny]);
        B.push([x + s * nx * g, y + s * ny * g]);
      }
      const P = [...H, ...B.slice().reverse()],
        O = [...B.map((p) => [p[0] - s * nx * 0.9, p[1] - s * ny * 0.9]), ...B.slice().reverse()];
      return path(P, tg.b) + path(O, tg.m, 0.75);
    };
    const fen = (x, y, i) =>
      G("dpr-amp", x + 5, y + 5, `<rect x="${x - 2}" y="${y - 2}" width="14" height="14" rx="3" fill="#ffd27a" fill-opacity=".3"/>`, `animation-duration:${f1(2.8 + i * 0.7)}s;animation-delay:-${i}s`) +
      `<rect x="${x}" y="${y}" width="10" height="10" rx="1.5" fill="${tf.b}"/><rect x="${x + 5}" y="${y}" width="5" height="5" fill="${tf.h}" fill-opacity=".6"/>` +
      `<path d="M${x + 5} ${y}V${y + 10}M${x} ${y + 5}H${x + 10}" stroke="${tg.b}" stroke-width="1.3"/>` +
      `<rect x="${x - 0.8}" y="${y - 0.8}" width="11.6" height="11.6" rx="2" fill="none" stroke="${tg.b}" stroke-width="1.2"/>`;
    const gom = (x, y, c, i) =>
      G("dpt-gom", x, y + 2, ombre(blob(x, y, 2.6, 2.4, i, 0.7, 18), ton(c, -0.08), { ho: 0.7 }), `animation-delay:${f1(0.15 + i * 0.12)}s`);
    const porte = [...[...Array(15)].map((_, i) => [50 - 7 * Math.cos((i / 14) * Math.PI), 81 - 7 * Math.sin((i / 14) * Math.PI)]), [57, 96], [43, 96]];
    return (
      sol(50, 36) +
      bh +
      bulles("dpr-b", [
        [68, 27, 1.4, 2, -40, 0, 5],
        [69, 27, 1.1, -2, -36, 1.8, 5.5],
        [67, 27, 1.2, 1, -44, 3.5, 6],
      ]) +
      ombre(mur, tp, { box: [16, 40, 84, 100] }) +
      grain(mur, tp, 26, 4, 0.9) +
      ombre([[62, 30], [74, 30], [74, 52], [62, 40]], tp, { hi: 0 }) +
      ombre(rrect(61, 27.5, 14, 4, 1.6), tg, { hi: 0 }) +
      ombre(toit, tt, { box: [8, 19, 92, 63] }) +
      glacage(50, 19, 92, 57, 40, 2.6, 2.4, 1) +
      glacage(50, 19, 8, 57, 40, 2.6, 2.4, 2.3) +
      gom(38, 37.5, "#d9454f", 0) +
      gom(62, 37.5, "#7cc48a", 1) +
      gom(50, 26, "#e6c25a", 2) +
      gom(26, 48.5, "#6f86c4", 3) +
      gom(74, 48.5, "#b48ae0", 4) +
      fen(27, 64, 0) +
      fen(63, 64, 1) +
      ombre(porte, ton("#6e4430"), { hi: 0 }) +
      `<path d="${D(porte).slice(0, -1)}" stroke="${tg.b}" stroke-width="1.1" fill="none" stroke-dasharray="2 1.2"/>` +
      `<circle cx="54.4" cy="88" r=".9" fill="${tor_()}"/>` +
      glacage(21, 95.5, 79, 95.5, 30, 1.6, 1.2, 4) +
      `<circle cx="50" cy="48" r="3.4" fill="${tg.b}"/><circle cx="50" cy="48" r="2" fill="#d9454f" fill-opacity=".8"/>` +
      etincs([
        [60, 14, 2.4, 0.55],
        [76, 20, 2.2, 0.7],
      ])
    );
  };
  const tor_ = () => ton("#e6c25a", -0.08).b;

  /* Boule de Noël géante (flottante) : repos = elle tourne un peu sur son crochet, un reflet glisse sur le verre ;
     toucher = elle tremble comme une gelée, ses étoiles scintillent et des bulles s'échappent */
  PEINT.xboule = () => {
    const cx = 50,
      cy = 58,
      r = 33,
      tb = ton("#c94a5a", -0.06),
      tor = ton("#e6c25a", -0.08),
      O = ell(cx, cy, r, r, 0, 48);
    const bande = (off, b, e) => {
      const P = [];
      for (let i = 0; i <= 30; i++) {
        const x = -r * 1.1 + (i / 30) * r * 2.2,
          q = Math.sqrt(Math.max(0, 1 - (x / r) ** 2));
        P.push([cx + x, cy + off + b * q]);
      }
      for (let i = 30; i >= 0; i--) {
        const x = -r * 1.1 + (i / 30) * r * 2.2,
          q = Math.sqrt(Math.max(0, 1 - (x / r) ** 2));
        P.push([cx + x, cy + off + e + b * q]);
      }
      return inter(P, O);
    };
    let verre = path(O, tb.b) + path(bande(-10, 5, 3.4), tor.b) + path(bande(4, 7, 5), tor.b) + path(bande(15, 6, 2.6), tor.b);
    [
      [30, 66],
      [44, 70],
      [58, 70],
      [72, 66],
    ].forEach(([x, y]) => (verre += etoile5(x, y + 0.2, 2.6, 1.1, tor)));
    verre += voile(O, 0.3);
    const crochet = `<path d="M50 22Q44 14 50 11Q56 14 50 22" stroke="${tor.m}" stroke-width="1.4" fill="none"/>`;
    const cap = ombre(rrect(43, 22, 14, 7, 1.6), tor) + `<path d="M44.5 25.5h11" stroke="${tor.d}" stroke-width=".7" stroke-dasharray="1 1.2"/>`;
    const gli = G("dpr-gli", 36, 44, path(ell(37, 45, 6.5, 2.6, -0.7, 18), "#ffffff", 0.35) + `<circle cx="34" cy="49" r="1.2" fill="#fff" fill-opacity=".6"/>`);
    return (
      G("dpr-bal", 50, 12, G("dpt-jel", 50, 58, verre + gli) + cap + crochet, "animation-duration:5s") +
      etincs([
        [30, 66, 3, 0.2],
        [58, 70, 3, 0.35],
        [72, 66, 2.6, 0.5],
        [44, 70, 2.8, 0.62],
      ]) +
      bulles("dpt-b", [
        [40, 30, 1.8, -6, -24, 0.3],
        [62, 32, 1.5, 6, -26, 0.45],
        [50, 26, 2, 0, -28, 0.6],
      ])
    );
  };

  /* Étoile de Noël (flottante) : repos = elle palpite doucement, ses rayons tournent en scintillant ;
     toucher = elle se retourne comme une pièce dans un éclair et sème de petites étoiles */
  PEINT.xetoile = () => {
    let ray = "";
    for (let k = 0; k < 10; k++) {
      const a = (k * TAU) / 10 + 0.31,
        l = k % 2 ? 34 : 46,
        w = k % 2 ? 2.4 : 3.6,
        n = [-Math.sin(a), Math.cos(a)];
      ray += path([[50 + n[0] * w, 50 + n[1] * w], [50 + Math.cos(a) * l, 50 + Math.sin(a) * l], [50 - n[0] * w, 50 - n[1] * w]], "#fff0c0", 0.14);
    }
    const mini = anim(
      "dpt-nei",
      [0, 1, 2, 3, 4, 5, 6].map((k) => {
        const a = -Math.PI / 2 + (k * TAU) / 7;
        return { a, st: `--dx:${f1(Math.cos(a) * 34)}px;--dy:${f1(Math.sin(a) * 34 + 6)}px;animation-delay:${f1(0.35 + k * 0.05)}s` };
      }),
      () => etoile5(50, 50, 3.4, 1.4, ton("#f6e08a", -0.15)),
    );
    return (
      G("dpr-hal", 50, 50, `<circle cx="50" cy="50" r="40" fill="#ffe6a0" fill-opacity=".07"/><circle cx="50" cy="50" r="26" fill="#fff0c0" fill-opacity=".1"/>`) +
      G("dpr-ray", 50, 50, ray) +
      G("dpt-flash", 50, 50, `<circle cx="50" cy="50" r="36" fill="#fff6d8" fill-opacity=".16"/><circle cx="50" cy="50" r="18" fill="#ffffff" fill-opacity=".22"/>`) +
      G("dpt-flip", 50, 50, G("dpr-pul", 50, 52, etoile5(50, 52, 34, 14, ton("#f0d070", -0.12)))) +
      mini
    );
  };

  /* Lumière d'artifice (flottante) : repos = la gerbe respire et ses étincelles clignotent ;
     toucher = elle se rallume en une nouvelle explosion, des étincelles colorées filent au loin */
  PEINT.xfeu = () => {
    const cx = 50,
      cy = 52,
      Cs = ["#e06a6a", "#e8c25a", "#6cc4d8", "#7cc48a", "#b48ae0", "#e8a06a", "#e06a9a"];
    let ray = "",
      eti = "";
    for (let k = 0; k < 14; k++) {
      const a = (k * TAU) / 14 + 0.12,
        c = Cs[k % 7],
        t = ton(c, -0.16),
        u = [Math.cos(a), Math.sin(a)],
        n = [-u[1], u[0]],
        r1 = k % 2 ? 26 : 34,
        p = (s, q) => [cx + u[0] * s + n[0] * q, cy + u[1] * s + n[1] * q],
        lit = u[0] * LUM[0] + u[1] * LUM[1] < 0;
      ray += path([p(6, 0), p(r1 - 6, 1.6), p(r1, 0), p(r1 - 6, -1.6)], lit ? t.b : t.m) + path([p(8, 0), p(r1 - 6, 0.6), p(r1 - 1, 0), p(r1 - 6, -0.3)], t.h, 0.8);
      const [hx, hy] = p(r1 + 3.2, 0);
      ray += boule(hx, hy, 1.9, c, -0.2);
      eti += G("dpr-amp", f1(hx), f1(hy), `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="4.2" fill="${c}" fill-opacity=".3"/>`, `animation-duration:${f1(1.4 + (k % 4) * 0.35)}s;animation-delay:-${f1(k * 0.29)}s`);
    }
    const R = rng(31),
      pt = [];
    for (let i = 0; i < 10; i++) {
      const a = R() * TAU,
        d = 38 + R() * 8;
      pt.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d, Cs[i % 7], i]);
    }
    const piq = anim(
      "dpr-pou",
      pt.map(([x, y, c, i]) => ({ x, y, c, st: `--dx:0px;animation-duration:${f1(2.4 + (i % 3))}s;animation-delay:-${f1(i * 0.5)}s` })),
      (e) => `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="1.6" fill="${e.c}" fill-opacity=".3"/><circle cx="${f1(e.x)}" cy="${f1(e.y)}" r=".6" fill="#fff8e4"/>`,
    );
    const jet = anim(
      "dpt-nei",
      [...Array(12)].map((_, k) => {
        const a = (k * TAU) / 12 + 0.3;
        return { c: Cs[k % 7], st: `--dx:${f1(Math.cos(a) * 44)}px;--dy:${f1(Math.sin(a) * 44 + 8)}px;animation-delay:${f1(0.3 + (k % 3) * 0.08)}s` };
      }),
      (e) => `<circle cx="50" cy="52" r="2.6" fill="${e.c}" fill-opacity=".35"/><circle cx="50" cy="52" r="1.2" fill="#fff6e0"/>`,
    );
    const coeur =
      `<circle cx="${cx}" cy="${cy}" r="11" fill="#ffe2a0" fill-opacity=".18"/><circle cx="${cx}" cy="${cy}" r="6.5" fill="#fff0c8" fill-opacity=".4"/>` +
      ombre(ell(cx, cy, 3.6, 3.6, 0, 16), ton("#f6e6b0", -0.2), { ho: 0.8 });
    return (
      G("dpr-hal", cx, cy, `<circle cx="${cx}" cy="${cy}" r="44" fill="#ffd27a" fill-opacity=".06"/><circle cx="${cx}" cy="${cy}" r="28" fill="#ffe6b0" fill-opacity=".09"/>`) +
      G("dpt-flash", cx, cy, `<circle cx="${cx}" cy="${cy}" r="40" fill="#fff4dc" fill-opacity=".16"/><circle cx="${cx}" cy="${cy}" r="16" fill="#ffffff" fill-opacity=".25"/>`) +
      G("dpt-bou", cx, cy, G("dpr-feu", cx, cy, ray + eti)) +
      coeur +
      piq +
      jet
    );
  };

  /* ==================== Lot 5 : Pack Polaire ==================== */
  /* Bloc de glace : repos = des reflets scintillent sur les arêtes, de petites bulles prises dans la glace frémissent ;
     toucher = il frissonne, des fêlures s'illuminent, des éclats sautent du sommet, le petit poisson pris dedans gigote */
  PEINT.pglace = () => {
    const t = ton("#cdeaf6", -0.2),
      tn = NEIGE(),
      O = [
        [8, 78],
        [12, 46],
        [28, 30],
        [38, 9],
        [58, 5],
        [70, 22],
        [85, 27],
        [94, 52],
        [96, 78],
      ];
    const F = [
      [[[38, 9], [58, 5], [50, 36]], t.h],
      [[[28, 30], [38, 9], [50, 36]], mix(t.h, t.b, 0.3)],
      [[[58, 5], [70, 22], [50, 36]], t.b],
      [[[12, 46], [28, 30], [50, 36], [36, 58]], mix(t.h, t.b, 0.55)],
      [[[70, 22], [85, 27], [66, 50], [50, 36]], t.m],
      [[[8, 78], [12, 46], [36, 58], [26, 78]], t.b],
      [[[36, 58], [50, 36], [66, 50], [58, 78], [26, 78]], mix(t.b, t.m, 0.4)],
      [[[66, 50], [85, 27], [94, 52], [80, 78], [58, 78]], t.d],
      [[[80, 78], [94, 52], [96, 78]], mix(t.d, NUIT, 0.15)],
    ];
    let o = `<ellipse cx="52" cy="78.4" rx="46" ry="3" fill="#0b1d2e" fill-opacity=".22"/>`;
    let bloc = F.map(([P, c]) => path(P, c, 0.94)).join("");
    /* petit poisson pris dans la glace */
    const tp = ton("#e8955a", 0.1);
    bloc += G(
      "dpt-fre",
      46,
      63,
      `<g opacity=".55">${path(ell(46, 63, 5, 2.6, -0.15, 18), tp.b)}${path([[41.5, 63.6], [37.6, 60.6], [38.2, 66.4]], tp.m)}<circle cx="49" cy="62.2" r=".6" fill="${tp.d}"/></g>`,
    );
    /* bulles prises dans la glace */
    const R = rng(7),
      bq = [];
    for (let i = 0; i < 9; i++) bq.push({ x: 22 + R() * 56, y: 40 + R() * 32, r: 0.6 + R() * 1.1, st: `--dx:${f1((R() - 0.5) * 3)}px;animation-duration:${f1(4 + R() * 3)}s;animation-delay:-${f1(R() * 6)}s` });
    bloc += bq.map((b) => `<circle cx="${f1(b.x)}" cy="${f1(b.y)}" r="${f1(b.r)}" fill="#f2fbff" fill-opacity=".45"/>`).join("");
    /* fêlures (s'allument au toucher) */
    const fel = `<path d="M48 36L44 46L47 52L42 62M44 46L36 48M47 52L55 56M66 50L70 60L67 66" stroke="${t.h}" stroke-opacity=".45" stroke-width=".7" fill="none" stroke-linecap="round"/>`;
    bloc += fel + G("dpt-gl", 50, 50, fel.replace(`stroke-opacity=".45" stroke-width=".7"`, `stroke-opacity="1" stroke-width="1.3"`).replace(t.h, "#ffffff"));
    /* arêtes claires */
    bloc += `<path d="M12 46L28 30L38 9L58 5L70 22" stroke="#f4fbff" stroke-opacity=".7" stroke-width="1.1" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M50 36L36 58M50 36L66 50" stroke="${t.h}" stroke-opacity=".5" stroke-width=".6"/>`;
    /* calotte de neige */
    const cap = [[33, 17]];
    [[38, 8.2], [48, 5.4], [58, 4.2], [64, 12], [68, 18.5]].forEach((p) => cap.push(p));
    for (let i = 1; i < 12; i++) {
      const u = i / 12;
      cap.push([68 - 35 * u, 18.5 - 1.5 * u + 2.2 * Math.abs(Math.sin(u * Math.PI * 2.4))]);
    }
    bloc += ombre(cap, tn, { ho: 0.7 });
    const glints = [
      [38, 10, 2.6],
      [28, 31, 2],
      [85, 28, 2.2],
      [12, 47, 1.8],
    ]
      .map(([x, y, s], i) => G("dpr-amp", x, y, etinc(x, y, s, "#f6fdff"), `animation-duration:${f1(2.6 + i * 0.7)}s;animation-delay:-${f1(i * 1.1)}s`))
      .join("");
    const ecl = anim(
      "dpt-nei",
      [
        [44, 8, -14, -18],
        [52, 6, 4, -22],
        [60, 8, 16, -16],
        [36, 12, -20, -8],
        [66, 14, 20, -6],
      ].map(([x, y, dx, dy], i) => ({ x, y, st: `--dx:${dx}px;--dy:${dy}px;animation-delay:${f1(0.12 + i * 0.06)}s` })),
      (e) => path([[e.x, e.y - 2], [e.x + 1.6, e.y + 1], [e.x - 1.4, e.y + 1.4]], "#eaf8ff", 0.9),
    );
    return o + G("dpt-gla", 52, 78, bloc + anim("dpr-pou", bq, (b) => `<circle cx="${f1(b.x)}" cy="${f1(b.y)}" r="${f1(b.r * 0.5)}" fill="#ffffff" fill-opacity=".8"/>`)) + glints + ecl + poussiere(52, 77, 50, 0.1);
  };

  /* Épinette chargée de neige (Pack Polaire) : repos = flocons qui tombent, un paquet de neige glisse d'une branche de temps en temps ;
     toucher = elle se plie comme un ressort et la neige jaillit de toutes les branches */
  PEINT.psapin = () => {
    const tg = ton("#2f7a5a", 0.04),
      tg2 = ton("#2a6e52", 0.08),
      tn = NEIGE(),
      tt = ton("#6a4e3c");
    const cote = (y0, y1, hw, u, s) => [50 + s * hw * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 2 + u ** 4 * 3];
    const etage = (y0, y1, hw) => {
      const P = [[50, y0]];
      for (let i = 1; i <= 8; i++) P.push(cote(y0, y1, hw, i / 8, 1));
      for (let i = 1; i < 22; i++) {
        const u = i / 22;
        P.push([50 + hw - 2 * hw * u, y1 + 2.4 - 2.6 * Math.abs(Math.sin(u * Math.PI * 3))]);
      }
      for (let i = 8; i >= 1; i--) P.push(cote(y0, y1, hw, i / 8, -1));
      return P;
    };
    const calotte = (y0, y1, hw, f, k) => {
      const P = [[50, y0 - 1.2]];
      for (let i = 1; i <= 6; i++) {
        const [x, y] = cote(y0, y1, hw, (f * i) / 6, 1);
        P.push([x + 0.6, y - 0.8]);
      }
      const [xr, yr] = cote(y0, y1, hw, f, 1);
      for (let i = 1; i < 14; i++) {
        const u = i / 14;
        P.push([xr - 2 * (xr - 50) * u, yr + 0.8 + 2.4 * Math.sin(u * Math.PI * 3 + k) ** 2]);
      }
      for (let i = 6; i >= 1; i--) {
        const [x, y] = cote(y0, y1, hw, (f * i) / 6, -1);
        P.push([x - 0.6, y - 0.8]);
      }
      return P;
    };
    const T = [
      [72, 108, 38, 0.62, 0.4],
      [54, 90, 32, 0.6, 1.3],
      [37, 72, 26, 0.6, 2.1],
      [21, 54, 19, 0.62, 0.7],
      [6, 35, 12, 0.7, 1.8],
    ];
    let arbre = "";
    T.forEach(([y0, y1, hw, f, k], i) => {
      arbre += ombre(etage(y0, y1, hw), i % 2 ? tg2 : tg, { box: [50 - hw, y0, 50 + hw, y1 + 3] });
      arbre += ombre(calotte(y0, y1, hw, f, k), tn, { ho: 0.75 });
      /* neige au bout des branches */
      [-1, 1].forEach((s) => {
        const [x, y] = cote(y0, y1, hw, 0.98, s);
        arbre += ombre(blob(x - s * 1.5, y + 1, 3.6, 2, k + s, 0.9, 16), tn, { ho: 0.7 });
      });
    });
    arbre += ombre(blob(50, 6, 3.4, 3, 1, 1, 16), tn, { ho: 0.8 });
    const glis = G(
      "dpr-glis",
      82,
      108,
      ombre(blob(82, 108, 4, 2.4, 2, 0.9, 16), tn, { ho: 0.7 }),
    );
    const flo = neige([
      [20, 18, 0.9, 4, 60, 8, 0],
      [80, 12, 0.8, -3, 64, 9.5, 3],
      [88, 50, 1, 3, 50, 7.5, 5],
      [12, 60, 0.8, -2, 48, 8.5, 1.5],
      [66, 4, 0.7, 4, 70, 10, 6],
      [34, 30, 0.7, -3, 60, 9, 4.2],
    ]);
    const jet = chute(
      [
        [14, 110, 2.4, -10, 8, 0.12],
        [86, 110, 2.4, 10, 8, 0.16],
        [20, 92, 2.2, -12, 20, 0.22],
        [80, 92, 2.2, 12, 20, 0.26],
        [26, 74, 2, -12, 36, 0.32],
        [74, 74, 2, 12, 36, 0.36],
        [32, 56, 1.8, -10, 52, 0.42],
        [68, 56, 1.8, 10, 52, 0.46],
        [50, 6, 2, 0, -10, 0.3],
      ],
      tn,
    );
    const mont = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      mont.push([2 + 96 * u, 123.4 - Math.sin(u * Math.PI) ** 0.6 * (7 + 1.4 * Math.sin(u * 13))]);
    }
    mont.push([98, 124.4], [2, 124.4]);
    return (
      `<ellipse cx="50" cy="122.5" rx="44" ry="3" fill="#0b1d2e" fill-opacity=".22"/>` +
      ombre(rrect(45.5, 100, 9, 16, 1.5), tt, { hk: 0.4 }) +
      G("dpt-psa", 50, 116, G("dpr-sap", 50, 116, arbre + glis)) +
      ombre(mont, tn, { ho: 0.75, box: [4, 104, 96, 126] }) +
      flo +
      jet
    );
  };

  /* Grotte de glace (Pack Polaire ; les poissons s'y cachent, leurs yeux brillent dans l'entrée) :
     repos = la lueur de l'entrée respire, une goutte se forme au bout d'un glaçon et tombe ;
     toucher = les glaçons tintent l'un après l'autre, la grotte s'illumine, de la neige tombe du toit */
  PEINT.pgrotte = () => {
    const ti = ton("#d8eef8", -0.2),
      tn = NEIGE(),
      dome = cut(ell(50, 67, 48, 58, 0, 72), 0, -1, -67),
      porte = cut(ell(50, 67, 22, 30, 0, 48), 0, -1, -67.5);
    let o = `<ellipse cx="50" cy="67.4" rx="48" ry="2.4" fill="#0b1d2e" fill-opacity=".22"/>` + ombre(dome, ti, { box: [2, 9, 98, 67] });
    /* rangées de blocs de glace */
    [22, 34, 46, 57].forEach((y, j) => {
      const yy = (y - 67) / 58,
        hw = 48 * Math.sqrt(Math.max(0, 1 - yy * yy));
      o += `<path d="M${f1(50 - hw + 1)} ${y}Q50 ${y - 2} ${f1(50 + hw - 1)} ${y}" stroke="${ti.d}" stroke-opacity=".35" stroke-width=".8" fill="none"/>`;
      const y2 = j ? [22, 34, 46, 57][j - 1] : 12;
      for (let x = 50 - hw + ((j % 2) * 7 + 6); x < 50 + hw - 4; x += 14)
        o += `<path d="M${f1(x)} ${f1(y - 1)}L${f1(x + (x - 50) * 0.08)} ${f1(y2 + 1)}" stroke="${ti.d}" stroke-opacity=".3" stroke-width=".7"/>`;
    });
    o += `<path d="M14 40C20 26 32 16 46 13" stroke="#f4fbff" stroke-opacity=".7" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    /* calotte de neige */
    o += ombre(inter(blob(50, 13, 34, 9.5, 1.3, 1, 40), dome), tn, { ho: 0.75 });
    /* entrée : bord en blocs, intérieur sombre, lueur */
    o += ombre(cut(ell(50, 67, 28, 36, 0, 48), 0, -1, -67), ton("#e4f4fb", -0.22), { box: [22, 31, 78, 67] });
    for (let k = 1; k < 7; k++) {
      const a = Math.PI + (k * Math.PI) / 7;
      o += `<path d="M${f1(50 + Math.cos(a) * 22)} ${f1(67 + Math.sin(a) * 30)}L${f1(50 + Math.cos(a) * 28)} ${f1(67 + Math.sin(a) * 36)}" stroke="${ti.d}" stroke-opacity=".4" stroke-width=".8"/>`;
    }
    o += path(porte, mix(NUIT, "#3a78a4", 0.5)) + path(cut(ell(50, 69, 16, 22, 0, 40), 0, -1, -67.5), mix(NUIT, "#24577e", 0.4));
    o += G("dpr-hal", 50, 62, `<ellipse cx="50" cy="63" rx="15" ry="6" fill="#9fd8f2" fill-opacity=".22"/><ellipse cx="50" cy="64" rx="8" ry="3" fill="#cdeefa" fill-opacity=".22"/>`);
    o += G("dpt-flash", 50, 56, `<ellipse cx="50" cy="56" rx="20" ry="12" fill="#e6f8ff" fill-opacity=".35"/>`);
    /* yeux d'un poisson caché (affichés par polaire.css quand la grotte est occupée) */
    o += `<g class="dqCvE"><g class="dqCvB"><ellipse cx="45" cy="56" rx="2.2" ry="2.6" fill="#fff"/><ellipse cx="55" cy="56" rx="2.2" ry="2.6" fill="#fff"/><circle cx="45.4" cy="56.4" r="1.3" fill="#0a0f1c"/><circle cx="55.4" cy="56.4" r="1.3" fill="#0a0f1c"/></g></g>`;
    /* glaçons */
    const GL = [
      [-2.45, 3.4],
      [-1.95, 4.6],
      [-1.6, 5.4],
      [-1.15, 4],
      [-0.7, 3],
    ];
    let gla = "";
    GL.forEach(([a, l], i) => {
      const x = 50 + Math.cos(a) * 24.5,
        y = 67 + Math.sin(a) * 32.6;
      gla += G(
        "dpt-bal",
        f1(x),
        f1(y),
        path([[x - 1, y - 0.6], [x + 1, y - 0.6], [x + 0.1, y + l]], mix(ti.h, "#bfe6f6", 0.4), 0.9) + path([[x - 0.7, y - 0.4], [x - 0.1, y - 0.4], [x - 0.1, y + l * 0.8]], "#ffffff", 0.6),
        `animation-delay:${f1(0.08 + i * 0.09)}s`,
      );
    });
    o += gla;
    /* goutte au bout d'un glaçon */
    const gx = f1(50 + Math.cos(-1.6) * 24.5 + 0.1),
      gy = f1(67 + Math.sin(-1.6) * 32.6 + 6);
    o += G("dpr-gou", gx, gy, `<ellipse cx="${gx}" cy="${gy}" rx=".9" ry="1.2" fill="#e6f8ff" fill-opacity=".85"/>`);
    /* congère devant */
    const C = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30,
        x = u * 100;
      C.push([x, 63.4 - 2.4 * Math.sin(u * Math.PI * 4.2 + 0.6) ** 2 + (Math.abs(x - 50) < 21 ? 2.2 : 0)]);
    }
    C.push([100, 69], [0, 69]);
    o += ombre(C, tn, { ho: 0.6, box: [0, 58, 100, 70] });
    o += chute(
      [
        [16, 34, 1.8, -6, 24, 0.15],
        [84, 34, 1.8, 6, 24, 0.22],
        [30, 18, 1.6, -4, 38, 0.3],
        [70, 18, 1.6, 4, 38, 0.36],
      ],
      tn,
    );
    return o;
  };

  /* ==================== Lot 6 : Pêche ==================== */
  /* Ponton de pêche : repos = la lanterne se balance et luit, le bouchon flotte ;
     toucher = le bouchon plonge, la canne plie, un petit poisson saute hors de l'eau puis replonge */
  PEINT.pontonpeche = () => {
    const tw = ton("#a87c52"),
      tw2 = ton("#94693f", 0.04),
      tm = ton("#5e9a6a"),
      tl = ton("#e8c25a", -0.1),
      tr = ton("#d9454f", -0.08),
      tf = ton("#7a5232");
    let o = sol(48, 40);
    /* poteaux avec algues */
    [
      [17, 1],
      [73, 2],
    ].forEach(([x, k]) => {
      o += ombre(rrect(x, 48, 8, 49, 2), tw2, { hk: 0.4 }) + grain(rrect(x, 48, 8, 49, 2), tw2, 6, k, 0.8);
      o += G("dpr-sw", x + 4, 97, algue(x + 3, 97, 16 + k * 3, 2, 4, tm, k * 1.3), `animation-duration:${3 + k * 0.4}s`);
    });
    /* tablier */
    o += ombre(rrect(6, 44, 88, 5.6, 1.2), tw, { box: [6, 40, 94, 52] }) + path([[6.6, 49], [93.4, 49], [93, 53], [7, 53]], tw2.d);
    for (let x = 18; x < 92; x += 12) o += `<path d="M${x} 44.6V48.8" stroke="${tw.d}" stroke-opacity=".6" stroke-width=".7"/>`;
    o += `<path d="M8 45.2H92" stroke="${tw.h}" stroke-opacity=".5" stroke-width=".7"/>`;
    /* lanterne sur sa perche */
    o += ombre(rrect(80.5, 12, 3, 33, 1), tf, { hi: 0 }) + `<path d="M82 14H74" stroke="${tf.b}" stroke-width="1.6" stroke-linecap="round"/>`;
    const lan =
      `<path d="M75 14V19" stroke="${tf.m}" stroke-width=".7"/>` +
      G("dpr-amp", 75, 26, `<circle cx="75" cy="26" r="11" fill="#ffd27a" fill-opacity=".16"/><circle cx="75" cy="26" r="6" fill="#ffe2a0" fill-opacity=".25"/>`, "animation-duration:3.4s") +
      ombre(rrect(71, 19, 8, 3, 1), tf, { hi: 0 }) +
      ombre(rrect(71.5, 21.5, 7, 9, 1.4), tl, { ho: 0.75 }) +
      `<path d="M73.8 22V30M76.2 22V30" stroke="${tf.m}" stroke-width=".5" stroke-opacity=".7"/>` +
      ombre(rrect(71, 30, 8, 2, 0.8), tf, { hi: 0 }) +
      G("dpt-flash", 75, 26, `<circle cx="75" cy="26" r="9" fill="#fff2c8" fill-opacity=".4"/>`);
    o += G("dpr-bal", 75, 14, lan, "animation-duration:3.8s");
    /* canne, fil et bouchon */
    const can =
      branche(22, 44, 44, 12, 2.2, tf).join("") +
      `<circle cx="27" cy="37" r="1.8" fill="${tf.d}"/>` +
      G("dpt-bch", 44, 72, `<path d="M44 12Q47.5 42 44 70.5" stroke="#e8eef6" stroke-opacity=".75" stroke-width=".5" fill="none"/>` + G("dpr-flt", 44, 72, boule(44, 72.6, 2.3, "#d9454f") + `<path d="M41.7 72.6H46.3" stroke="#f2ece6" stroke-width=".9"/>`));
    o += G("dpt-cn2", 22, 44, can);
    /* petit poisson qui saute */
    const tp = ton("#e8955a");
    o += G(
      "dpt-psn",
      56,
      80,
      ombre(ell(56, 80, 4.6, 2.4, -0.3, 18), tp, { ho: 0.6 }) + path([[51.6, 81.4], [48, 79], [48.6, 84]], tp.m) + `<circle cx="58.6" cy="79" r=".6" fill="${tp.d}"/>`,
    );
    return (
      o +
      bulles("dpr-b", [[30, 70, 1.4, 2, -40, 0, 6]]) +
      bulles("dpt-b", [
        [44, 74, 1.6, -4, -26, 0.15],
        [46, 74, 1.2, 4, -30, 0.25],
        [56, 84, 1.4, 3, -24, 0.8],
      ])
    );
  };

  /* Roseaux lumineux : repos = ils se balancent, leurs épis luisent tour à tour ;
     toucher = ils se courbent, les épis s'illuminent et lâchent des spores de lumière qui montent */
  PEINT.roseaulum = () => {
    const ts = ton("#4f9a6c", 0.04),
      tf = ton("#6ab27a"),
      tb = ton("#a8f0d8", -0.25),
      R = [
        [30, 70, -6, 3.4, 3.6, 0],
        [44, 84, 3, 3.6, 4.2, 1.2],
        [55, 76, 1, 3.4, 3.8, 0.6],
        [68, 62, 7, 3.2, 4.6, 1.8],
      ];
    let o = sol(50, 30);
    let tout = "";
    R.forEach(([x, h, pen, w, du, dl], i) => {
      const tx = x + pen,
        ty = 97 - h;
      const epi =
        G("dpr-amp", tx, ty + 4, `<circle cx="${tx}" cy="${ty + 4}" r="6.5" fill="#9ff0d4" fill-opacity=".2"/><circle cx="${tx}" cy="${ty + 4}" r="4" fill="#c8fff0" fill-opacity=".25"/>`, `animation-duration:3s;animation-delay:-${f1(i * 0.75)}s`) +
        ombre(rrect(tx - 2.1, ty, 4.2, 10, 2), tb, { ho: 0.8 }) +
        `<path d="M${tx} ${ty}V${ty - 3.5}" stroke="${ts.b}" stroke-width=".8" stroke-linecap="round"/>` +
        G("dpt-amp", tx, ty + 4, `<circle cx="${tx}" cy="${ty + 4}" r="7" fill="#e6fff6" fill-opacity=".55"/>`, `animation-delay:${f1(0.1 + i * 0.1)}s`);
      const tige = algue(x, 97, h - 8, pen, w, ts, i * 1.7, 1);
      tout += G("dpr-sw", x, 97, tige + epi, `animation-duration:${du}s;animation-delay:-${dl}s`);
    });
    /* feuilles */
    const feu = [
      [24, 40, -9, 6, 0.3],
      [38, 34, 8, 5.4, 1.4],
      [50, 44, -6, 6, 2.2],
      [62, 36, 10, 5.6, 0.9],
      [74, 30, 8, 5, 2.6],
    ]
      .map(([x, h, p, w, k]) => G("dpr-sw2", x, 97, algue(x, 97, h, p, w, tf, k * 2), `animation-duration:${f1(3.4 + k * 0.5)}s;animation-delay:-${k}s`))
      .join("");
    const spores = anim(
      "dpt-nei",
      R.flatMap(([x, h, pen], i) =>
        [0, 1].map((j) => ({ x: x + pen, y: 97 - h + 4, st: `--dx:${(j ? 6 : -5) + i}px;--dy:-${22 + j * 10}px;animation-delay:${f1(0.3 + i * 0.1 + j * 0.15)}s` })),
      ),
      (e) => `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="2.4" fill="#9ff0d4" fill-opacity=".35"/><circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="1" fill="#f0fff8"/>`,
    );
    o += G("dpt-ros", 50, 97, tout) + feu;
    o += ombre(blob(50, 97, 24, 3.6, 2, 0.7, 30), ton("#4a6a4a", 0.05), { ho: 0.3 });
    return o + spores;
  };

  /* Coffre des marais : repos = une lueur verte filtre sous le couvercle, une luciole tourne autour, bulles dans la mousse ;
     toucher = le couvercle se soulève, la lumière jaillit, une petite grenouille sort la tête et des lucioles s'envolent */
  PEINT.coffremarais = () => {
    const tb = ton("#7a6a48", 0.04),
      tl = ton("#83744c"),
      tfe = ton("#5a6a5a", 0.05),
      tm = ton("#5ea05e"),
      tor = ton("#c9b45a", -0.04),
      tg = ton("#6cbf6a", -0.05);
    let o = sol(50, 40, 90);
    /* intérieur lumineux et grenouille (cachés derrière la face avant) */
    o += G("dpr-hal", 50, 52, `<ellipse cx="50" cy="52" rx="38" ry="8" fill="#9affc8" fill-opacity=".18"/>`);
    o += path(ell(50, 53, 34, 4, 0, 30), mix(NUIT, "#1e4a2a", 0.4));
    o += G("dpt-ray", 50, 50, [-0.4, 0, 0.4].map((a) => path([[50 - 12 + a * 20, 52], [50 + 12 + a * 20, 52], [50 + a * 60 + 6, 18], [50 + a * 60 - 6, 18]], "#c8ffe0", 0.13)).join(""));
    o += G(
      "dpt-gre",
      50,
      62,
      ombre(ell(50, 63, 9, 7, 0, 24), tg, { ho: 0.6 }) +
        ombre(ell(45, 56.5, 3, 3, 0, 14), tg, { hi: 0 }) +
        ombre(ell(55, 56.5, 3, 3, 0, 14), tg, { hi: 0 }) +
        `<circle cx="45" cy="56.4" r="1.6" fill="#f4f0e0"/><circle cx="55" cy="56.4" r="1.6" fill="#f4f0e0"/><circle cx="45.3" cy="56.6" r=".9" fill="#1a2418"/><circle cx="55.3" cy="56.6" r=".9" fill="#1a2418"/><path d="M45 61.6Q50 64 55 61.6" stroke="${tg.d}" stroke-width=".7" fill="none" stroke-linecap="round"/>`,
    );
    /* face avant */
    const caisse = rrect(14, 52, 72, 35, 3);
    o += ombre(caisse, tb, { box: [14, 44, 86, 92] }) + grain(caisse, tb, 16, 3, 1);
    [60, 69, 78].forEach((y) => (o += `<path d="M16 ${y}H84" stroke="${tb.d}" stroke-opacity=".4" stroke-width=".7"/>`));
    [26, 70].forEach((x) => (o += ombre(rrect(x, 52, 5, 35, 0.8), tfe, { hi: 0 })));
    o += ombre(rrect(43, 50, 14, 15, 2.4), tor, { ho: 0.7 }) + `<circle cx="50" cy="55.6" r="2" fill="${tor.d}"/><path d="M50 56.6V60.6" stroke="${tor.d}" stroke-width="1.6" stroke-linecap="round"/>`;
    /* couvercle */
    const dome = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      dome.push([50 + Math.cos(a) * 36, 52 + Math.sin(a) * 22]);
    }
    let cv = ombre(dome, tl, { box: [14, 30, 86, 52] }) + `<path d="M14.5 50.5H85.5" stroke="${tl.d}" stroke-width="2"/>`;
    [28.5, 72.5].forEach((x) => {
      const yt = 52 - 22 * Math.sqrt(Math.max(0, 1 - ((x - 50) / 36) ** 2));
      cv += `<path d="M${x} ${f1(yt + 0.6)}V51" stroke="${tfe.b}" stroke-width="5"/><path d="M${x + 1.2} ${f1(yt + 0.8)}V51" stroke="${tfe.m}" stroke-width="2"/>`;
    });
    /* mousse qui pend du couvercle */
    const mou = [];
    for (let i = 0; i <= 30; i++) {
      const a = Math.PI * 1.08 + (i / 30) * Math.PI * 0.62,
        r = 22.6 + 1.2 * Math.sin(i * 1.7);
      mou.push([50 + Math.cos(a) * 36 * (r / 22), 52 + Math.sin(a) * r]);
    }
    for (let i = 30; i >= 0; i--) {
      const a = Math.PI * 1.08 + (i / 30) * Math.PI * 0.62,
        r = 18.4 - 2.4 * Math.max(0, Math.sin(i * 1.3 + 0.4)) ** 3;
      mou.push([50 + Math.cos(a) * 36 * (r / 22), 52 + Math.sin(a) * r]);
    }
    cv += ombre(mou, tm, { ho: 0.4, box: [14, 30, 86, 52] });
    cv += `<path d="M22 40Q21 45 22.6 48M37 33.4Q36.4 38 37.6 40.6M58 32.6Q58.6 36 57.6 38.4" stroke="${tm.m}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    o += G("dpt-lid3", 86, 52, cv);
    /* herbes au pied */
    o += G("dpr-sw2", 16, 90, algue(16, 90, 14, -3, 4, tm, 1), "animation-duration:3.6s") + G("dpr-sw2", 84, 90, algue(84, 90, 12, 3, 4, tm, 2.4), "animation-duration:4.1s");
    /* luciole qui tourne */
    o += G("dpr-luc", 50, 40, `<circle cx="30" cy="24" r="3" fill="#c8ff9a" fill-opacity=".25"/><circle cx="30" cy="24" r="1" fill="#f0ffd8"/>`);
    const luc = anim(
      "dpt-nei",
      [
        [-24, -30],
        [-8, -40],
        [10, -38],
        [26, -28],
        [0, -46],
      ].map(([dx, dy], i) => ({ st: `--dx:${dx}px;--dy:${dy}px;animation-delay:${f1(0.35 + i * 0.08)}s` })),
      () => `<circle cx="50" cy="50" r="2.8" fill="#c8ff9a" fill-opacity=".3"/><circle cx="50" cy="50" r="1.1" fill="#f0ffd8"/>`,
    );
    return o + luc + bulles("dpr-b", [[42, 30, 1.6, -2, -40, 0, 5], [66, 32, 1.3, 2, -36, 2.4, 6]]);
  };

  /* ==================== Patinoire du hockeyeur (dernier décor) ==================== */
  /* Patinoire vue de 3/4 (vue 0 0 160 100) : glace, lignes, but et filet à droite, lampe de but, bandes.
     Repos = un reflet glisse sur la glace, la rondelle dérive à peine ; toucher (.dtap) = la rondelle file au fond
     du filet, le filet se gonfle, la lampe de but clignote, étincelles ; .dbut = même but sans la rondelle 2D
     (posé quand le poisson hockeyeur tire, voir plus bas). .pbut = repère invisible de l'entrée du but. */
  PEINT.patinoire = () => {
    const tg = ton("#e2f0f8", -0.12),
      tb = ton("#eef4f8", -0.05),
      tr = ton("#3f6fb0"),
      tro = ton("#d8505a"),
      tk = ton("#2a3038", 0.05),
      tw = ton("#9a6a45"),
      ns = NEIGE();
    /* plan de la glace (u, v dans 0..1) → vue de 3/4 */
    const pl = (u, v) => [80 + (u - 0.5) * (112 + 32 * v), 58 + 31 * v];
    const tour = (h = 0) => {
      const P = [],
        r = 0.16,
        c = [
          [1 - r, r, -Math.PI / 2],
          [1 - r, 1 - r, 0],
          [r, 1 - r, Math.PI / 2],
          [r, r, Math.PI],
        ];
      c.forEach(([cu, cv, a0]) => {
        for (let i = 0; i <= 8; i++) {
          const a = a0 + ((Math.PI / 2) * i) / 8,
            [x, y] = pl(cu + Math.cos(a) * r * 0.62, cv + Math.sin(a) * r * 2);
          P.push([x, y - h]);
        }
      });
      return P;
    };
    const G0 = tour(0),
      L = (u0, v0, u1, v1, c, w, o = 0.5) => {
        const [a, b] = pl(u0, v0),
          [x, y] = pl(u1, v1);
        return `<path d="M${f1(a)} ${f1(b)}L${f1(x)} ${f1(y)}" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round"/>`;
      },
      cercle = (cu, cv, ru, rv, c, w, o = 0.5, a0 = 0, a1 = TAU) => {
        const P = [];
        for (let i = 0; i <= 28; i++) {
          const a = a0 + ((a1 - a0) * i) / 28;
          P.push(pl(cu + Math.cos(a) * ru, cv + Math.sin(a) * rv));
        }
        return `<path d="M${P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}"/>`;
      };
    let o = `<ellipse cx="80" cy="93" rx="76" ry="6" fill="#0b1d2e" fill-opacity=".22"/>`;
    /* bandes du fond et des côtés (le mur monte de 6) */
    const G1 = G0.slice(18).concat(G0.slice(0, 18)),
      fond = G1.filter((p) => p[1] < 86);
    const mur = [...fond, ...fond.slice().reverse().map(([x, y]) => [x, y - 6])];
    o += path(mur, tb.m) + path(fond.map(([x, y]) => [x, y - 6]).concat(fond.slice().reverse().map(([x, y]) => [x, y - 7.6])), tr.b);
    o += fond.filter((p, i) => i % 4 === 2).map(([x, y]) => `<path d="M${f1(x)} ${f1(y - 0.6)}V${f1(y - 5.4)}" stroke="${tb.d}" stroke-opacity=".35" stroke-width=".5"/>`).join("");
    o += `<path d="M${fond.map(([x, y]) => f1(x) + " " + f1(y - 1.2)).join("L")}" fill="none" stroke="#e8c14a" stroke-opacity=".55" stroke-width="1.1"/>`;
    /* glace */
    o += ombre(G0, { b: tg.b, m: mix(tg.b, NUIT, 0.08), d: mix(tg.b, NUIT, 0.14), h: tg.h }, { ho: 0.5, k: 0.7 });
    o += cercle(0.5, 0.5, 0.075, 0.24, tr.b, 0.7) + L(0.5, 0.02, 0.5, 0.98, tro.b, 1.3, 0.45) + L(0.33, 0.02, 0.33, 0.98, tr.b, 1.2, 0.45) + L(0.67, 0.02, 0.67, 0.98, tr.b, 1.2, 0.45);
    o += L(0.13, 0.04, 0.13, 0.96, tro.b, 0.6, 0.4) + L(0.86, 0.04, 0.86, 0.96, tro.b, 0.6, 0.4);
    o += [[0.22, 0.3], [0.22, 0.7], [0.76, 0.3], [0.76, 0.7]].map(([u, v]) => cercle(u, v, 0.045, 0.15, tro.b, 0.5, 0.35)).join("");
    o += [[0.5, 0.5], [0.22, 0.3], [0.22, 0.7], [0.76, 0.3], [0.76, 0.7]].map(([u, v]) => { const [x, y] = pl(u, v); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.2" ry=".55" fill="${u === 0.5 ? tr.b : tro.b}" fill-opacity=".55"/>`; }).join("");
    /* zone du gardien, bleu pâle */
    {
      const P = [pl(0.86, 0.36)];
      for (let i = 0; i <= 16; i++) {
        const a = -Math.PI / 2 + (Math.PI * i) / 16;
        P.push(pl(0.86 - Math.cos(a) * 0.06, 0.5 + Math.sin(a) * 0.15));
      }
      o += path(P, "#9cc8ec", 0.45);
    }
    /* reflet qui glisse sur la glace (repos) */
    const ref = [pl(0.36, 0.1), pl(0.42, 0.1), pl(0.36, 0.9), pl(0.3, 0.9)];
    o += G("dpr-pgl", 80, 75, path(ref, "#ffffff", 0.18) + path([pl(0.44, 0.1), pl(0.46, 0.1), pl(0.4, 0.9), pl(0.38, 0.9)], "#ffffff", 0.12));
    o += path(cut(G0, 0, -1, -64), "#ffffff", 0.12);
    /* rondelle (repos : dérive à peine ; toucher : file au fond du filet) */
    const [px, py] = pl(0.42, 0.56),
      [gx, gy] = pl(0.91, 0.5),
      rond = `<ellipse cx="${f1(px + 0.6)}" cy="${f1(py + 1)}" rx="3.6" ry="1.2" fill="#0b1d2e" fill-opacity=".22"/><ellipse cx="${f1(px)}" cy="${f1(py + 0.9)}" rx="3.1" ry="1.3" fill="${tk.d}"/><rect x="${f1(px - 3.1)}" y="${f1(py - 0.4)}" width="6.2" height="1.3" fill="${tk.m}"/><ellipse cx="${f1(px)}" cy="${f1(py - 0.4)}" rx="3.1" ry="1.3" fill="${tk.b}"/><ellipse cx="${f1(px - 0.9)}" cy="${f1(py - 0.7)}" rx="1.2" ry=".4" fill="${tk.h}" fill-opacity=".6"/>`;
    o += G("dpr-ppk", px, py, G("dpt-ppk", px, py, rond, `--dx:${f1(gx - px)}px;--dy:${f1(gy - py)}px`));
    /* but : filet (se gonfle), montants rouges, lampe derrière */
    const [ax, ay] = pl(0.86, 0.38),
      [bx, by] = pl(0.86, 0.62),
      [cx1, cy1] = pl(0.93, 0.42),
      [dx1, dy1] = pl(0.93, 0.58),
      H = 11;
    let filet = path([[ax, ay - H], [cx1, cy1 - H * 0.55], [cx1, cy1], [dx1, dy1], [bx, by], [bx, by - H]], "#eef6fb", 0.16);
    for (let k = 1; k < 6; k++) {
      const t = k / 6;
      filet += `<path d="M${f1(ax + (bx - ax) * t)} ${f1(ay + (by - ay) * t - H)}L${f1(cx1 + (dx1 - cx1) * t)} ${f1(cy1 + (dy1 - cy1) * t - H * 0.55)}L${f1(cx1 + (dx1 - cx1) * t)} ${f1(cy1 + (dy1 - cy1) * t)}" fill="none" stroke="#f4fbff" stroke-opacity=".55" stroke-width=".35"/>`;
    }
    for (let k = 1; k < 4; k++) {
      const t = k / 4;
      filet += `<path d="M${f1(ax + (cx1 - ax) * t)} ${f1(ay - H + (cy1 - H * 0.55 - ay + H) * t)}L${f1(bx + (dx1 - bx) * t)} ${f1(by - H + (dy1 - H * 0.55 - by + H) * t)}L${f1(bx + (dx1 - bx) * t)} ${f1(by + (dy1 - by) * t)}" fill="none" stroke="#f4fbff" stroke-opacity=".5" stroke-width=".35"/>`;
    }
    o += G("dpt-pnet", ax, (ay + by) / 2, filet);
    const tige = (x1, y1, x2, y2, w) => `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${tro.m}" stroke-width="${w}" stroke-linecap="round"/><path d="M${f1(x1 - 0.3)} ${f1(y1)}L${f1(x2 - 0.3)} ${f1(y2)}" stroke="${tro.h}" stroke-opacity=".5" stroke-width="${w * 0.35}" stroke-linecap="round"/>`;
    o += tige(cx1, cy1, cx1, cy1 - H * 0.55, 1) + tige(ax, ay - H, cx1, cy1 - H * 0.55, 0.9) + tige(ax, ay, cx1, cy1, 0.8);
    o += tige(ax, ay, ax, ay - H, 1.6) + tige(ax, ay - H, bx, by - H, 1.6) + tige(bx, by, bx, by - H, 1.7) + tige(bx, by, dx1, dy1, 0.9) + tige(bx, by - H, dx1, dy1 - H * 0.55, 0.9) + tige(dx1, dy1, dx1, dy1 - H * 0.55, 1);
    {
      const [mx, my] = pl(0.86, 0.5);
      o += `<rect class="pbut" x="${f1(mx - 1)}" y="${f1(my - 2)}" width="2" height="2" fill="none"/>`;
    }
    const [lx, ly] = pl(0.95, 0.02);
    o += `<rect x="${f1(lx - 2.6)}" y="${f1(ly - 10.5)}" width="5.2" height="3" rx=".8" fill="${tk.b}"/><path d="M${f1(lx - 2.2)} ${f1(ly - 10.5)}A2.2 2.6 0 0 1 ${f1(lx + 2.2)} ${f1(ly - 10.5)}Z" fill="${tro.d}"/>`;
    o += G("dpt-plamp", lx, ly - 11, `<circle cx="${f1(lx)}" cy="${f1(ly - 11.5)}" r="9" fill="#ff5a5a" fill-opacity=".28"/><circle cx="${f1(lx)}" cy="${f1(ly - 11.5)}" r="4.5" fill="#ff8a7a" fill-opacity=".45"/><path d="M${f1(lx - 2.2)} ${f1(ly - 10.5)}A2.2 2.6 0 0 1 ${f1(lx + 2.2)} ${f1(ly - 10.5)}Z" fill="#ffd0c0"/>`);
    /* bande de devant (basse) + neige raclée dans les coins + bâton appuyé à gauche */
    const devant = G0.filter((p) => p[1] > 76);
    o += path([...devant, ...devant.slice().reverse().map(([x, y]) => [x, y + 3.6])], tb.b) + path(devant.slice().reverse().map(([x, y]) => [x, y + 3.6]).concat(devant.map(([x, y]) => [x, y + 2.4])), "#e8c14a", 0.45);
    o += `<path d="M${devant.map(([x, y]) => f1(x) + " " + f1(y)).join("L")}" fill="none" stroke="${tr.b}" stroke-width="1.2" stroke-linecap="round"/>`;
    o += ombre(blob(18, 86, 7, 3, 1, 0.8, 20), ns, { ho: 0.4 }) + ombre(blob(144, 86, 6, 2.6, 2, 0.8, 20), ns, { ho: 0.4 }) + ombre(blob(30, 62, 5, 2, 3, 0.8, 18), ns, { ho: 0.4 });
    o += branche(22, 66, 32, 46, 1.6, tw).join("") + `<path d="M21.2 66.6Q20 69 23.6 69.2L29 68.6" stroke="${tk.b}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    /* étincelles au but */
    return o + etincs([[gx - 2, gy - 8, 2.2, 0.72], [gx + 4, gy - 4, 1.8, 0.8], [gx - 6, gy - 2, 1.6, 0.88], [lx, ly - 15, 2, 0.76]]);
  };

  /* ==================== Lot 7 : coraux du Lagon (Jardin 2) ==================== */
  /* Les coraux ne sont pas des entrées DECO : ce sont les plantes du Jardin 2 (AQX.D[id](y) → {base, front, sway, seats}).
     On ne remplace que le dessin : pousse, bulles à récolter (seats) et récolte restent ceux de coraux-et-plantes.js.
     y = ligne du sol dans la vue 0 0 100 H. Tout est dans <g class="cpk"> (règles de decors-peints.css, section coraux) ;
     toucher = .dtap posé sur le svg .pl par l'écouteur plus bas. */
  const PK = {};
  /* tige effilée le long d'une courbe quadratique : [contour, moitié droite (ombre)] */
  const tige = (x0, y0, cx, cy, x1, y1, w0, w1, n = 14) => {
    const L = [],
      R = [],
      C = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        q = (a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c,
        x = q(x0, cx, x1),
        y = q(y0, cy, y1),
        dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx),
        dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy),
        l = Math.hypot(dx, dy) || 1,
        w = (w0 + (w1 - w0) * t) / 2;
      C.push([x, y]);
      L.push([x + (dy / l) * w, y - (dx / l) * w]);
      R.push([x - (dy / l) * w, y + (dx / l) * w]);
    }
    const g = L[0][0] < R[0][0] ? R : L;
    return [[...L, ...R.reverse()], [...C, ...g.slice().reverse()]];
  };
  const tigeP = (T, t, o = 1) => path(T[0], t.b, o < 1 ? o : null) + path(T[1], t.m, o < 1 ? o : null);
  const perle = (x, y, r, t, o = 0.9) =>
    `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${t.b}" fill-opacity="${o}"/>` +
    path(inter(ell(x, y, r, r, 0, 28), ell(x + r * 0.45, y + r * 0.5, r * 1.05, r * 0.9, 0, 28)), t.m, o) +
    `<ellipse cx="${f1(x - r * 0.34)}" cy="${f1(y - r * 0.4)}" rx="${f1(r * 0.36)}" ry="${f1(r * 0.2)}" fill="${t.h}" fill-opacity=".75"/>`;
  const V = (o) => Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(";");

  /* Corail cerveau : repos = le dôme respire ; toucher = il se tasse, ses sillons s'allument du bord vers le sommet, bulles */
  PK.cerveau = (Y) => {
    const t = ton("#e0a462"),
      tr = ton("#7d8699", 0.05);
    let o = sol(50, 36, Y) + ombre(blob(50, Y - 3, 36, 6, 1.1, 0.7, 40), tr, { hi: 0 });
    const cy = Y - 18,
      D = blob(50, cy, 31, 25, 0.7, 0.72, 64);
    let d = ombre(D, t, { ho: 0.5 }),
      gl = "";
    for (let k = 0; k < 6; k++) {
      const s = 0.93 - k * 0.15,
        P = [];
      for (let i = 0; i <= 48; i++) {
        const a = Math.PI + 0.06 + (i / 48) * (Math.PI - 0.12),
          w = 1 + 0.045 * Math.sin(i * 0.75 + k * 1.7) + 0.025 * Math.sin(i * 1.6 + k);
        P.push([50 + Math.cos(a) * 29 * s * w, cy + 3 + Math.sin(a) * 23 * s * w]);
      }
      const dd = "M" + P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L");
      d += `<path d="${dd}" fill="none" stroke="${t.d}" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/><path d="${dd}" fill="none" stroke="${t.h}" stroke-opacity=".35" stroke-width=".6" transform="translate(-.5 -.8)"/>`;
      gl += G("dpt-gl", 50, cy, `<path d="${dd}" fill="none" stroke="#ffe6b8" stroke-opacity=".85" stroke-width="1.5" stroke-linecap="round"/>`, `--dl:${f1(0.15 + k * 0.1)}s`);
    }
    o += G("dpr-pls", 50, Y, G("dpt-sq", 50, Y, d + gl), V({ s: 1.025, du: "4.5s" }));
    return o + bulles("dpt-b", [[46, Y - 44, 1.6, -3, -34, 0.35], [55, Y - 42, 1.2, 3, -30, 0.55], [50, Y - 45, 1, 0, -40, 0.75]]);
  };

  /* Corail champignon : repos = les deux disques basculent doucement ; toucher = ils frémissent, leurs lamelles s'illuminent */
  PK.champi = (Y) => {
    const t = ton("#4cc4bc"),
      tr = ton("#7f8ea0", 0.05);
    const disque = (cx, cy, rx, ry, rot, i) => {
      const P = ell(cx, cy, rx, ry, rot, 48);
      let s = path(ell(cx + 0.5, cy + 2.6, rx * 0.98, ry * 0.95, rot, 40), t.d) + ombre(P, t, { ho: 0.45 }),
        g = "";
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * TAU,
          c = Math.cos(rot),
          sn = Math.sin(rot),
          ex = Math.cos(a) * rx * 0.92,
          ey = Math.sin(a) * ry * 0.92,
          x2 = cx + ex * c - ey * sn,
          y2 = cy + ex * sn + ey * c;
        s += `<path d="M${f1(cx)} ${f1(cy)}L${f1(x2)} ${f1(y2)}" stroke="${t.m}" stroke-opacity=".5" stroke-width=".6"/>`;
        g += `<path d="M${f1(cx)} ${f1(cy)}L${f1(x2)} ${f1(y2)}" stroke="#d8fff8" stroke-width=".7"/>`;
      }
      s += path(ell(cx, cy, rx * 0.16, ry * 0.32, rot, 16), t.d) + `<ellipse cx="${f1(cx - 0.6)}" cy="${f1(cy - 0.5)}" rx="1.2" ry=".5" fill="${t.h}"/>`;
      s += G("dpt-gl", cx, cy, g + path(ell(cx, cy, rx * 0.5, ry * 0.5, rot, 20), "#e8fffb", 0.35), `--dl:${0.1 + i * 0.15}s`);
      return G("dpr-osc", cx, cy + ry, G("dpt-sq", cx, cy + ry, s, V({ sx: 1.1, sy: 0.78, dl: i * 0.12 + "s" })), V({ r: "3deg", du: 4 + i * 1.3 + "s", dl: -i * 1.7 + "s" }));
    };
    let o = sol(50, 34, Y);
    o += ombre(blob(64, Y - 20, 15, 22, 2.1, 0.92), tr) + ombre(blob(32, Y - 12, 15, 13, 0.4, 0.92), tr);
    o += disque(66, Y - 44, 17, 6.5, 0.14, 1) + disque(33, Y - 29, 19, 7, -0.1, 0);
    return o + etincs([[22, Y - 40, 2.2, 0.3], [78, Y - 56, 2, 0.45], [50, Y - 52, 1.6, 0.6]]);
  };

  /* Zoanthes : repos = les petites fleurs s'ouvrent et se ferment chacune à son rythme ;
     toucher = elles se referment toutes en vague de gauche à droite puis se rouvrent, une bulle part */
  PK.zoanthe = (Y) => {
    const tr = ton("#6f7a8c", 0.05),
      tt = ton("#a8806a"),
      C = [
        ["#ff8a3a", "#6fe8c0"],
        ["#f06aa8", "#ffd86a"],
        ["#9a7aff", "#7affd0"],
        ["#5fd0ff", "#ffb04a"],
      ];
    let o = sol(50, 40, Y) + ombre(blob(50, Y - 2, 40, 22, 2, 0.12, 60), tr);
    const R = rng(7),
      pts = [];
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 7 - r; i++) {
        const x = 19 + r * 5 + i * 10 + (R() - 0.5) * 3,
          h = 22 * Math.sqrt(Math.max(0, 1 - ((x - 50) / 40) ** 2));
        pts.push([x, Y - 2 - h + 1.5 + r * 5 + R() * 2, r]);
      }
    pts.sort((a, b) => a[1] - b[1]);
    pts.forEach(([x, y, r], i) => {
      const [c1, c2] = C[i % 4],
        tf = ton(c1, -0.05),
        tc = ton(c2, -0.05),
        k = (x - 19) / 62;
      const fleur =
        `<ellipse cx="${f1(x)}" cy="${f1(y - 8)}" rx="6.4" ry="2.9" fill="${tf.b}"/>` +
        [-5, -2.8, 0, 2.8, 5].map((dx) => `<ellipse cx="${f1(x + dx)}" cy="${f1(y - 8.6 - Math.cos(dx / 3.3) * 1.2)}" rx="1.8" ry=".9" fill="${tf.h}" fill-opacity=".7"/>`).join("") +
        `<ellipse cx="${f1(x + 0.5)}" cy="${f1(y - 7.4)}" rx="3.4" ry="1.4" fill="${tf.m}"/><ellipse cx="${f1(x)}" cy="${f1(y - 8)}" rx="2.1" ry="1" fill="${tc.b}"/>`;
      const pied = ombre(rrect(x - 2.6, y - 8, 5.2, 9, 2), tt, { hi: 0 });
      o += G("dpt-rt", x, y, pied + G("dpr-pls", x, y - 8, fleur, V({ s: 0.72, du: f1(2.6 + R() * 2) + "s", dl: -f1(R() * 3) + "s" })), V({ s: 0.25, dl: f1(k * 0.5) + "s" }));
    });
    return o + bulles("dpt-b", [[52, Y - 26, 1.8, -2, -36, 0.9]]);
  };

  /* Corail bulle : repos = les perles gonflent et dégonflent doucement ; toucher = elles se dégonflent d'un coup,
     regonflent une à une, bulles qui montent */
  PK.bulle = (Y) => {
    const t = ton("#d6eedc", -0.08),
      tr = ton("#7a8a8c", 0.05);
    let o = sol(50, 26, Y) + ombre(blob(50, Y - 4, 24, 7, 0.3, 0.8, 40), tr, { hi: 0 });
    const P = [
      [45, Y - 48, 6.5], [57, Y - 47, 6], [38, Y - 37, 7.5], [51, Y - 38, 8], [63, Y - 36, 7],
      [32, Y - 25, 7], [44, Y - 26, 8.5], [57, Y - 27, 8.5], [68, Y - 25, 6.5],
      [38, Y - 13, 8], [50, Y - 12, 8.5], [62, Y - 14, 7.5],
    ];
    const R = rng(3);
    o += `<path d="M44 ${Y - 4}Q48 ${Y - 30} 47 ${Y - 44}M56 ${Y - 4}Q54 ${Y - 28} 57 ${Y - 42}" stroke="${t.d}" stroke-opacity=".35" stroke-width="2" fill="none"/>`;
    P.forEach(([x, y, r], i) => {
      o += G("dpt-rt", x, y + r, G("dpr-pls", x, y + r, perle(x, y, r, t, 0.86), V({ s: 1.07, du: f1(2.8 + R() * 2) + "s", dl: -f1(R() * 3) + "s" })), V({ s: 0.62, dl: f1(0.05 * (P.length - i)) + "s" }));
    });
    return o + bulles("dpt-b", [[44, Y - 50, 1.6, -3, -38, 0.5], [58, Y - 48, 1.3, 2, -34, 0.7], [50, Y - 46, 1.1, 0, -42, 0.95]]) + bulles("dpr-b", [[52, Y - 52, 1.1, 2, -36, 0, 7]]);
  };

  /* Anémone : repos = les tentacules ondulent chacun à son rythme ; toucher = ils se replient vers le disque,
     les pointes violettes s'illuminent, puis ils se redéploient */
  PK.anemone = (Y) => {
    const tc = ton("#d99a86"),
      tt = ton("#ebb2c6", -0.04),
      tp = ton("#b57ad8", -0.04),
      dy = Y - 38;
    let o = sol(50, 22, Y);
    const col = tige(50, Y, 50, Y - 20, 50, dy, 22, 26, 10);
    const pied = ombre([...col[0]], tc, { box: [37, dy, 63, Y] }) + [0.3, 0.55, 0.8].map((k) => `<path d="M${f1(39 - k)} ${f1(Y - 38 * k)}Q50 ${f1(Y - 38 * k + 2.4)} ${f1(61 + k)} ${f1(Y - 38 * k)}" stroke="${tc.d}" stroke-opacity=".35" stroke-width=".8" fill="none"/>`).join("");
    const R = rng(13),
      ten = (k, n, L, by, w, rang) => {
        const a = -1.2 + (2.4 * k) / (n - 1) + (R() - 0.5) * 0.12,
          bx = 50 + Math.sin(a) * 11,
          x1 = bx + Math.sin(a) * L * 0.95,
          y1 = by - Math.cos(a) * L,
          c = (R() - 0.5) * 12;
        const T = tige(bx, by, bx + Math.sin(a) * L * 0.4 + c, by - Math.cos(a) * L * 0.6, x1, y1, w, w * 0.55, 12);
        const s = tigeP(T, rang ? tt : { b: tt.m, m: tt.d }) + `<circle cx="${f1(x1)}" cy="${f1(y1)}" r="${f1(w * 0.62)}" fill="${rang ? tp.b : tp.m}"/><circle cx="${f1(x1 - w * 0.2)}" cy="${f1(y1 - w * 0.22)}" r="${f1(w * 0.22)}" fill="${tp.h}" fill-opacity=".7"/>`;
        const g = G("dpt-gl", x1, y1, `<circle cx="${f1(x1)}" cy="${f1(y1)}" r="${f1(w * 1.8)}" fill="#f0c8ff" fill-opacity=".35"/><circle cx="${f1(x1)}" cy="${f1(y1)}" r="${f1(w * 0.7)}" fill="#fbeaff"/>`, `--dl:${f1(0.45 + R() * 0.2)}s`);
        return G("dpr-osc", bx, by, s + g, V({ r: f1(3 + R() * 4) + "deg", du: f1(2.6 + R() * 2.2) + "s", dl: -f1(R() * 3) + "s" }));
      };
    let fond = "",
      avant = "";
    for (let k = 0; k < 9; k++) fond += ten(k, 9, 36 + R() * 9, dy - 0.5, 4.4, 0);
    for (let k = 0; k < 8; k++) avant += ten(k + 0.5, 9, 30 + R() * 8, dy + 1.2, 4.8, 1);
    const disque = path(ell(50, dy, 14, 4.2, 0, 32), tc.b) + path(ell(50, dy + 0.4, 5, 1.6, 0, 18), tc.d) + `<ellipse cx="46" cy="${f1(dy - 1.2)}" rx="5" ry="1.2" fill="${tc.h}" fill-opacity=".5"/>`;
    o += pied + G("dpt-rt", 50, dy, fond, V({ s: 0.5 })) + disque + G("dpt-rt", 50, dy, avant, V({ s: 0.5, dl: "0.06s" }));
    return o + bulles("dpt-b", [[48, Y - 70, 1.6, -3, -30, 0.9], [54, Y - 66, 1.2, 3, -28, 1.05]]);
  };

  /* Corail soleil : repos = les couronnes dorées s'ouvrent et se ferment ; toucher = elles rentrent dans leurs coupes,
     les coupes rougeoient puis les couronnes ressortent avec des étincelles */
  PK.soleil = (Y) => {
    const tr = ton("#5a4a6a", 0.04),
      tu = ton("#f08a3a"),
      tg = ton("#ffd23a", -0.06);
    let o = sol(50, 36, Y) + ombre(blob(50, Y - 4, 36, 14, 0.5, 0.3, 50), tr);
    const C = [[36, Y - 32], [62, Y - 36], [48, Y - 40], [42, Y - 22], [56, Y - 24], [30, Y - 14], [68, Y - 16]],
      R = rng(21);
    C.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => {
      const tube = [[x - 5.2, y], [x + 5.2, y], [x + 4.2, y + 10], [x - 4.2, y + 10]];
      let s = ombre(tube, tu, { box: [x - 6, y - 2, x + 6, y + 10] }) + path(ell(x, y, 5.4, 2.1, 0, 20), tu.h) + path(ell(x, y + 0.3, 4, 1.4, 0, 18), tu.d);
      let cr = "";
      for (let q = 0; q < 11; q++) {
        const g = -Math.PI + 0.15 + (q * (Math.PI - 0.3)) / 10,
          L = 6.5 + (q % 2) * 1.5;
        cr += `<path d="M${f1(x + Math.cos(g) * 3)} ${f1(y)}L${f1(x + Math.cos(g) * L)} ${f1(y + Math.sin(g) * L * 0.8 - 1.5)}" stroke="${q % 2 ? tg.b : tg.m}" stroke-width="1.3" stroke-linecap="round"/><circle cx="${f1(x + Math.cos(g) * L)}" cy="${f1(y + Math.sin(g) * L * 0.8 - 1.5)}" r=".8" fill="${tg.h}"/>`;
      }
      s += G("dpt-gl", x, y, path(ell(x, y + 4, 6, 6, 0, 18), "#ffb070", 0.45), `--dl:${f1(0.3 + i * 0.05)}s`);
      o += s + G("dpt-rt", x, y, G("dpr-pls", x, y, cr, V({ s: 0.7, du: f1(2.8 + R() * 2) + "s", dl: -f1(R() * 3) + "s" })), V({ s: 0.1, dl: f1(i * 0.06) + "s" }));
    });
    return o + etincs([[48, Y - 50, 2.2, 0.95], [34, Y - 42, 1.8, 1.05], [64, Y - 46, 1.8, 1.1]]);
  };

  /* Corne de cerf : repos = les polypes au bout des branches scintillent ; toucher = une lumière monte du pied
     jusqu'au bout des branches, étincelles aux pointes */
  PK.cornecerf = (Y) => {
    const t = ton("#f0a07c"),
      tr = ton("#7d8699", 0.05),
      S = [],
      B = [];
    const br = (x, y, a, l, w, d) => {
      const x2 = x + Math.sin(a) * l,
        y2 = y - Math.cos(a) * l;
      S.push([x, y, x2, y2, w, d]);
      if (d < 3) {
        br(x2, y2, a - 0.42 - d * 0.05, l * 0.74, w * 0.72, d + 1);
        br(x2, y2, a + 0.38 + d * 0.04, l * 0.7, w * 0.72, d + 1);
      } else B.push([x2, y2, w]);
    };
    br(50, Y - 2, -0.06, 30, 12, 0);
    let o = sol(50, 22, Y) + ombre(blob(50, Y - 3, 16, 5, 0.6, 0.7, 30), tr, { hi: 0 });
    const P = S.map((s) => branche(...s.slice(0, 5), t));
    o += P.map((p) => p[0]).join("") + P.map((p) => p[1]).join("") + P.map((p) => p[2]).join("");
    o += S.filter((s) => s[5] > 0)
      .map(([x1, y1, x2, y2, w], i) => [0.35, 0.7].map((u, j) => {
        const sd = (i + j) % 2 ? 1 : -1, l = Math.hypot(x2 - x1, y2 - y1) || 1, px = x1 + (x2 - x1) * u + ((y2 - y1) / l) * w * 0.45 * sd, py = y1 + (y2 - y1) * u - ((x2 - x1) / l) * w * 0.45 * sd;
        return `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(w * 0.28)}" fill="${sd < 0 ? t.b : t.m}"/>`;
      }).join(""))
      .join("");
    o += G("dpr-tw", 50, Y - 60, B.map(([x, y, w], i) => (i % 2 ? "" : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(w * 0.55)}" fill="${t.h}"/>`)).join(""), V({ du: "2.6s" }));
    o += G("dpr-tw", 50, Y - 60, B.map(([x, y, w], i) => (i % 2 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(w * 0.55)}" fill="${t.h}"/>` : "")).join(""), V({ du: "3.4s", dl: "-1.3s" }));
    o += S.map(([x1, y1, x2, y2, w, d]) => G("dpt-gl", x1, y1, `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="#ffe6d6" stroke-opacity=".75" stroke-width="${f1(w * 0.45)}" stroke-linecap="round"/>`, `--dl:${f1(d * 0.16)}s`)).join("");
    return o + etincs(B.filter((b, i) => i % 2 === 0).map(([x, y], i) => [f1(x), f1(y - 2), 1.8, f1(0.6 + i * 0.05)]));
  };

  /* Éponge tubulaire : repos = du plancton doré s'échappe des tubes ; toucher = les tubes s'étirent l'un après
     l'autre et soufflent un nuage doré */
  PK.eponge = (Y) => {
    const t = ton("#e2b452"),
      tr = ton("#7d8699", 0.05);
    let o = sol(50, 32, Y) + ombre(blob(50, Y - 2, 30, 5, 0.6, 0.7, 30), tr, { hi: 0 });
    const T = [[46, 110, 9.5], [61, 86, 9], [31, 68, 8.5], [72, 54, 7.5]];
    T.forEach(([x, h, w], i) => {
      const P = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        P.push([x - w * (0.82 + 0.18 * u) - 0.7 * Math.sin(u * 9 + i), Y - h * u]);
      }
      for (let k = 12; k >= 0; k--) {
        const u = k / 12;
        P.push([x + w * (0.82 + 0.18 * u) + 0.7 * Math.sin(u * 8 + i * 2), Y - h * u]);
      }
      let s = ombre(P, t, { box: [x - w, Y - h, x + w, Y] });
      for (let k = 1; k < h / 9; k++) s += `<path d="M${f1(x - w * 0.9)} ${f1(Y - k * 9)}Q${x} ${f1(Y - k * 9 + 2)} ${f1(x + w * 0.9)} ${f1(Y - k * 9)}" stroke="${t.d}" stroke-opacity=".28" stroke-width=".8" fill="none"/>`;
      s += grain(P, t, Math.round(h / 4), 5 + i, 0.9);
      s += path(ell(x, Y - h, w, w * 0.36, 0, 30), t.h) + path(ell(x + 0.4, Y - h + 0.5, w * 0.74, w * 0.24, 0, 24), mix(t.d, NUIT, 0.4));
      const pf = anim(
        "dpt-pf",
        [-1, 0, 1, 0.5].map((k, j) => ({ st: `--dx:${f1(k * 7)}px;--dy:-${18 + j * 5}px;animation-delay:${f1(0.25 + i * 0.12 + j * 0.06)}s` })),
        () => `<circle cx="${x}" cy="${f1(Y - h)}" r="${f1(w * 0.45)}" fill="#ffe9a8" fill-opacity=".35"/><circle cx="${x}" cy="${f1(Y - h)}" r="1" fill="#fff6d6"/>`,
      );
      o += G("dpt-sq", x, Y, s, V({ sx: 0.9, sy: 1.1, dl: f1(i * 0.12) + "s" })) + pf;
    });
    return o + anim(
      "dpr-b",
      T.map(([x, h], i) => ({ st: `--dx:${i % 2 ? 4 : -4}px;--dy:-28px;animation-duration:${6 + i}s;animation-delay:-${i * 1.7}s` })),
      (e, i) => `<circle cx="${T[i][0]}" cy="${f1(Y - T[i][1] - 1)}" r=".9" fill="#ffe9a8"/><circle cx="${T[i][0] + 1.5}" cy="${f1(Y - T[i][1] - 3)}" r=".6" fill="#fff2c4"/>`,
    );
  };

  /* Corail cuir : repos = les doigts se balancent, les polypes scintillent ; toucher = il se dégonfle,
     polypes rentrés, puis se regonfle */
  PK.cuir = (Y) => {
    const t = ton("#d6cf92"),
      tr = ton("#7d8699", 0.05);
    let o = sol(50, 22, Y) + ombre(blob(50, Y - 3, 18, 5, 0.6, 0.7, 30), tr, { hi: 0 });
    const tronc = tige(50, Y, 49, Y - 26, 50, Y - 50, 22, 15, 10);
    let c = ombre(tronc[0], t, { box: [38, Y - 50, 62, Y] });
    const F = [[-1.05, 34], [-0.6, 40], [-0.2, 42], [0.22, 41], [0.62, 39], [1.05, 33]],
      R = rng(9),
      dots = [[], [], []];
    let doigts = "";
    F.forEach(([a, L], i) => {
      const bx = 50 + a * 5,
        by = Y - 48,
        x1 = bx + Math.sin(a) * L,
        y1 = by - Math.cos(a) * L * 0.95;
      const T = tige(bx, by, bx + Math.sin(a) * L * 0.25, by - L * 0.6, x1, y1, 12, 8, 12);
      let s = ombre(T[0], t, { box: [Math.min(bx, x1) - 6, y1 - 4, Math.max(bx, x1) + 6, by] }) + path(ell(x1, y1, 4, 4, 0, 18), t.b) + `<ellipse cx="${f1(x1 - 1.2)}" cy="${f1(y1 - 1.4)}" rx="1.6" ry="1" fill="${t.h}" fill-opacity=".6"/>`;
      for (let k = 0; k < 6; k++) {
        const u = 0.3 + 0.7 * R();
        dots[k % 3].push([bx + (x1 - bx) * u + (R() - 0.5) * 5, by + (y1 - by) * u + (R() - 0.5) * 4]);
      }
      doigts += G("dpr-osc", bx, by, s, V({ r: f1(1.5 + R() * 1.5) + "deg", du: f1(3.6 + R() * 2) + "s", dl: -f1(R() * 3) + "s" }));
    });
    const pol = dots
      .map((L, j) => G("dpr-tw", 50, Y - 70, L.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r=".9" fill="#fbf8e0"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="#fbf8e0" fill-opacity=".18"/>`).join(""), V({ du: f1(2.2 + j * 0.7) + "s", dl: -j + "s" })))
      .join("");
    c += doigts + G("dpt-hd", 50, Y - 70, pol);
    return o + G("dpt-rt", 50, Y, c, V({ s: 0.84 }));
  };

  /* Corail table : repos = les polypes du plateau scintillent en vague ; toucher = le plateau vibre comme une cloche,
     des ondes de lumière s'élargissent dessus, sable soulevé au pied */
  PK.table = (Y) => {
    const t = ton("#a894d8"),
      tr = ton("#7d8699", 0.05),
      py = Y - 70;
    let o = sol(50, 22, Y) + ombre(blob(50, Y - 3, 16, 5, 0.6, 0.7, 30), tr, { hi: 0 });
    const pied = tige(50, Y, 51, Y - 30, 50, py + 2, 13, 8, 10);
    let p = ombre(pied[0], t, { box: [42, py, 58, Y], hi: 0 });
    p += [[-1, 30], [1, 28], [-0.4, 18], [0.5, 20]].map(([k, l]) => branche(50, py + 6, 50 + k * l, py + 1.5, 3, t).join("")).join("");
    const E = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU;
      E.push([50 + Math.cos(a) * 38, py + Math.sin(a) * 6.5 * (0.86 + 0.14 * Math.cos(a * 9))]);
    }
    const bas = E.filter((q) => q[1] >= py - 0.01).sort((u, v) => v[0] - u[0]);
    p += path([...bas, ...bas.slice().reverse().map(([x, y]) => [x, y + 4])], t.d) + path(bas.map(([x, y]) => [x, y + 1.5]).concat(bas.slice().reverse().map(([x, y]) => [x, y + 4])), NUIT, 0.25);
    p += ombre(E, t, { ho: 0.45 });
    const R = rng(4),
      ond = [[], [], []];
    for (let i = 0; i < 30; i++) {
      const a = R() * TAU,
        r = Math.sqrt(R()) * 0.9,
        x = 50 + Math.cos(a) * 36 * r,
        y = py - 2.5 + Math.sin(a) * 4.5 * r;
      ond[Math.min(2, Math.floor(Math.abs(x - 50) / 13))].push(`<circle cx="${f1(x)}" cy="${f1(y)}" r=".7" fill="${t.h}"/>`);
    }
    p += ond.map((L, j) => G("dpr-tw", 50, py, L.join(""), V({ du: "2.4s", dl: f1(-2.4 + j * 0.6) + "s" }))).join("");
    p += [0, 1, 2].map((k) => G("dpt-rip", 50, py - 2.5, `<ellipse cx="50" cy="${f1(py - 2.5)}" rx="36" ry="5" fill="none" stroke="#f2ecff" stroke-width="1.2"/>`, `--dl:${f1(0.1 + k * 0.28)}s`)).join("");
    return o + G("dpt-wb", 50, Y, p, V({ r: "2.5deg" })) + poussiere(50, Y - 1, 30, 0.1);
  };

  /* Gorgone éventail : repos = l'éventail se balance dans le courant ; toucher = il ploie fort d'un côté et de l'autre,
     ses polypes blancs s'allument */
  PK.gorgone = (Y) => {
    const t = ton("#e05a72"),
      tr = ton("#7d8699", 0.05),
      bx = 50,
      by = Y - 16,
      R = rng(17),
      S = [],
      N = [];
    /* ramification en éventail (dichotomique), puis des ponts entre rameaux voisins = la dentelle */
    const br = (x, y, a, l, w, d, id) => {
      const c = (R() - 0.5) * 0.18,
        x2 = x + Math.sin(a + c) * l,
        y2 = y - Math.cos(a + c) * l;
      S.push([x, y, x2, y2, w, d]);
      N.push([x2, y2, d, id]);
      if (d < 5) {
        const e = 0.17 + R() * 0.12;
        br(x2, y2, a - e, l * (0.8 + R() * 0.12), w * 0.74, d + 1, id * 2);
        br(x2, y2, a + e, l * (0.8 + R() * 0.12), w * 0.74, d + 1, id * 2 + 1);
      }
    };
    [-0.82, -0.27, 0.27, 0.82].forEach((a, i) => br(bx, by, a, 22 - Math.abs(a) * 5, 3.6, 1, 4 + i));
    let o = sol(50, 18, Y) + ombre(blob(50, Y - 3, 14, 5, 0.6, 0.7, 30), tr, { hi: 0 });
    const bouts = N.filter((n) => n[2] === 5).sort((u, v) => Math.atan2(u[0] - bx, by - u[1]) - Math.atan2(v[0] - bx, by - v[1]));
    let f = path([[bx, by], ...bouts.map((n) => [n[0], n[1]])], t.b, 0.2);
    let maille = "",
      pol = "";
    N.filter((n) => n[2] >= 3).forEach((n, i, A) => {
      let m = null,
        dm = 9.5;
      A.forEach((q) => {
        const d = Math.hypot(q[0] - n[0], q[1] - n[1]);
        q !== n && q[3] >> 1 !== n[3] >> 1 && d < dm && q[0] > n[0] && ((m = q), (dm = d));
      });
      if (m) maille += `<path d="M${f1(n[0])} ${f1(n[1])}Q${f1((n[0] + m[0]) / 2 + (R() - 0.5) * 2)} ${f1((n[1] + m[1]) / 2 + 1.5)} ${f1(m[0])} ${f1(m[1])}" stroke="${n[0] > 52 ? t.m : t.b}" stroke-width=".8" fill="none" stroke-linecap="round"/>`;
      R() < 0.55 && (pol += `<circle cx="${f1(n[0])}" cy="${f1(n[1])}" r=".9" fill="#fff0f4"/>`);
    });
    S.slice().sort((u, v) => u[5] - v[5]).reverse().forEach(([x1, y1, x2, y2, w]) => {
      const c = (x1 + x2) / 2 > 52 ? t.m : t.b;
      f += `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${c}" stroke-width="${f1(w * 0.55 + 0.4)}" stroke-linecap="round"/>`;
      (x1 + x2) / 2 <= 52 && w > 1.5 && (f += `<path d="M${f1(x1 - 0.5)} ${f1(y1 - 0.3)}L${f1(x2 - 0.5)} ${f1(y2 - 0.3)}" stroke="${t.h}" stroke-opacity=".45" stroke-width=".5" stroke-linecap="round"/>`);
    });
    f = f.replace(/^(<path[^>]*\/>)/, "$1" + maille);
    f += G("dpt-gl", bx, by, pol.replace(/r="\.9"/g, 'r="2.2"').replace(/#fff0f4/g, "#ffe0ea") + pol, "--dl:.25s");
    const tronc = branche(bx, Y - 2, bx, by, 5, t).join("");
    return o + tronc + G("dpr-sky", bx, by, G("dpt-wb", bx, by, f, V({ r: "6deg" })), V({ k: "3deg", du: "5.2s" }));
  };

  /* Plume de mer : repos = la plume ondoie ; toucher = elle plie, et ses barbes s'illuminent du pied jusqu'au sommet
     (les vraies plumes de mer sont bioluminescentes) */
  PK.plume = (Y) => {
    const t = ton("#e8b85c"),
      tl = ton("#f0c870"),
      ts = ton("#a89070", 0.05),
      top = Y - 118;
    let o = sol(50, 12, Y) + ombre(ell(50, Y - 2, 7, 5, 0, 24), ts, { hi: 0 });
    const ax = (u) => [50 + Math.sin(u * 3.2) * 2.2, Y - 4 - (Y - 4 - top) * u];
    const T = tige(50, Y - 4, 53, Y - 60, 50, top, 4.4, 1.6, 16);
    let p = "",
      gl = "";
    for (let i = 0; i < 22; i++) {
      const u = 0.22 + (i / 21) * 0.74,
        [x, y] = ax(u),
        s = i % 2 ? 1 : -1,
        L = 17 * Math.sin(Math.PI * (0.18 + u * 0.82)) + 3,
        x1 = x + s * L,
        y1 = y - L * 0.55,
        W = 3.6 * (1 - u * 0.4);
      const Pf = [];
      for (let k = 0; k <= 10; k++) {
        const v = k / 10;
        Pf.push([x + (x1 - x) * v, y + (y1 - y) * v - Math.sin(Math.PI * v) * W]);
      }
      for (let k = 10; k >= 0; k--) {
        const v = k / 10;
        Pf.push([x + (x1 - x) * v, y + (y1 - y) * v + Math.sin(Math.PI * v) * W * 0.6]);
      }
      const tt = s < 0 ? tl : { b: t.m, m: t.d, h: t.b };
      p += path(Pf, tt.b) + path(Pf.slice(11), tt.m, 0.8) + `<path d="M${f1(x + (x1 - x) * 0.15)} ${f1(y + (y1 - y) * 0.15 - W * 0.5)}L${f1(x + (x1 - x) * 0.85)} ${f1(y + (y1 - y) * 0.85 - W * 0.4)}" stroke="${tt.h}" stroke-opacity=".55" stroke-width=".6"/>`;
      gl += G("dpt-gl", x, y, path(Pf, "#c8fff0", 0.7), `--dl:${f1(0.15 + (i / 21) * 0.8)}s`);
    }
    p = tigeP(T, t) + p + gl;
    return o + G("dpr-osc", 50, Y, G("dpt-wb", 50, Y, p, V({ r: "5deg" })), V({ r: "2.2deg", du: "5s" }));
  };

  /* application aux coraux du jardin : seats (bulles à récolter) et taille du dessin d'origine */
  const KOR = (() => {
    const X = window.AQX;
    if (!X || !X.D) return {};
    const fait = {};
    Object.keys(PK).forEach((id) => {
      const o = X.D[id];
      if (typeof o !== "function") return;
      try {
        PK[id](157);
      } catch (e) {
        return;
      }
      X.D[id] = (y) => ({ base: `<g class="cpk" data-k="${id}">${PK[id](y)}</g>`, front: "", sway: "", seats: o(y).seats });
      fait[id] = 1;
    });
    return fait;
  })();
  /* toucher d'un corail (hors bulles à récolter) : .dtap pendant 2,1 s */
  {
    let d0 = null;
    document.addEventListener(
      "pointerdown",
      (e) => {
        const p = e.target && e.target.closest && e.target.closest(".tank .pl");
        d0 = p && KOR[p.dataset.id] && !e.target.closest(".plb") ? [p, e.clientX, e.clientY, Date.now()] : null;
      },
      true,
    );
    document.addEventListener(
      "pointerup",
      (e) => {
        if (!d0) return;
        const [p, x, y, t] = d0;
        d0 = null;
        if (Math.hypot(e.clientX - x, e.clientY - y) > 12 || Date.now() - t > 600) return;
        p.classList.remove("dtap");
        void p.getBoundingClientRect();
        p.classList.add("dtap");
        clearTimeout(p._dt);
        p._dt = setTimeout(() => p.classList.remove("dtap"), 2100);
      },
      true,
    );
  }

  /* ---------- application ---------- */
  /* certains décors (xfeu, xcouronne du calendrier) sont ajoutés à DECO plus tard, dans un setTimeout : on repasse */
  const fait = {};
  const appliquer = () =>
    Object.keys(PEINT).forEach((id) => {
      const d = !fait[id] && DECO.find((x) => x.id === id && !x.n.startsWith("Poisson"));
      if (!d) return;
      try {
        d.svg = PEINT[id]();
        d.peint = 1;
        fait[id] = 1;
      } catch (x) {}
    });
  appliquer();
  setTimeout(appliquer, 0);
  setTimeout(appliquer, 1500);
  /* Patinoire : de temps en temps, le poisson hockeyeur (3D) vient se placer devant le but et marque.
     Pas en mode calme, ni en placement, ni pendant une visite ou un repas. */
  {
    const rink = () => [...document.querySelectorAll('#tank .dc[data-id^="patinoire"]')].filter((e) => e.getBoundingClientRect().width > 40);
    const libre = (f) => f && !f.vis && !f.mange && !f.mode && !(f.pause > 0) && !(f.busy > 0) && !(f.roll > 0) && !(f.shot > 0);
    const occupe = () => {
      const t = document.querySelector("#tank");
      return !t || t.classList.contains("ed") || document.hidden || document.body.classList.contains("calm") || !!document.querySelector("#aqsh.open") || t.dataset.dirty === "1";
    };
    let enCours = 0;
    const but = (r) => {
      r.classList.remove("dbut");
      r.getBoundingClientRect();
      r.classList.add("dbut");
      clearTimeout(r._db);
      r._db = setTimeout(() => r.classList.remove("dbut"), 2100);
    };
    const match = () => {
      setTimeout(match, 26000 + Math.random() * 22000);
      if (enCours || occupe() || typeof AQ3 === "undefined" || !AQ3.monde) return;
      const f = AQ3.anim && AQ3.anim.hockey,
        R = rink();
      if (!libre(f) || !R.length) return;
      const r = R[Math.floor(Math.random() * R.length)],
        q = r.getBoundingClientRect(),
        m = r.querySelector(".pbut"),
        g = m && m.getBoundingClientRect();
      if (!g) return;
      const sens = g.left + g.width / 2 > q.left + q.width / 2 ? 1 : -1,
        B = AQ3.bornes(),
        sc = f.sc || 1,
        z = -1.4,
        P = AQ3.monde(g.left + g.width / 2 - sens * q.width * 0.3, g.top + g.height / 2, z),
        cible = P && P.clone().add({ x: -sens * 0.75 * sc, y: 0.5 * sc, z: -0.17 * sc });
      if (!cible) return;
      cible.y = Math.max(cible.y, B.y0 - 0.15);
      cible.x = Math.max(-B.x, Math.min(B.x, cible.x));
      enCours = 1;
      f.mode = "sig";
      f.tgt.copy(cible);
      f.boost = 1;
      const t0 = Date.now(),
        h = setInterval(() => {
          if (!f.g || !f.g.parent || f.mode !== "sig" || occupe()) return clearInterval(h), (enCours = 0), f.mode === "sig" && (f.mode = null);
          if (Date.now() - t0 > 12000) return clearInterval(h), (enCours = 0), (f.mode = null);
          if (f.pos.distanceTo(cible) > 0.22) return void (f.boost = Math.max(f.boost, 0.4));
          clearInterval(h);
          f.mode = null;
          f.vel.set(0, 0, 0);
          f.yaw = sens > 0 ? 0 : Math.PI;
          f.yr = 0;
          f.pause = 2.4;
          setTimeout(() => {
            f.shot = 0;
            f.tap && f.tap();
            setTimeout(() => {
              but(r);
              try {
                typeof sfx === "function" && (sfx(660, 0.12), setTimeout(() => sfx(880, 0.14), 120), setTimeout(() => sfx(1175, 0.18), 260));
              } catch (x) {}
            }, 120);
            setTimeout(() => ((f.pause = 0), f.repas && f.repas(), (enCours = 0)), 1700);
          }, 450);
        }, 100);
    };
    setTimeout(match, 15000);
    window.AQPAT = { match: () => ((enCours = 0), match()) };
  }
  window.AQPEINT = {
    PEINT, fait, ton, ombre, blob, PK, KOR,
    /* outils pour les autres fichiers de décors peints (decors-peints-xp.js) */
    O: { TAU, f1, mix, EAU, NUIT, CLAIR, LUM, rng, D, path, cut, proj, dans, inter, ell, zones, voile, grain, sol, bulle, bulles, etinc, etincs, poussiere, G, ruban, algue, arc, rrect, branche, anim, flocon, neige, chute, NEIGE, etoile5, boule },
  };
})();
