/* Décors peints des niveaux d'XP (étape 5, partie 3) : remplacent les dessins provisoires (prov: 1, posés par
   niveaux-xp.js) dans le style de decors-peints.js (outils AQPEINT.O). Classes : dpr-* repos (coupé en mode calme),
   dpt-* toucher (.dtap), dpv-* pendant la visite d'un animal (classe posée sur le décor par VISITES, plus bas).
   FORME : taille et cadrage propres à chaque décor (w, ar, vb). Visites : l'hippocampe s'enroule dans la Forêt de
   varech, la tortue broute l'Herbier des tortues, la seiche se camoufle sur la Météorite, le manchot glisse sur la
   Petite lune de glace (window.AQVIS.lancer(id) pour les tests). */
(() => {
  if (typeof DECO === "undefined" || !window.AQPEINT || !AQPEINT.O) return;
  const { ton, ombre, blob } = AQPEINT,
    { TAU, f1, mix, NUIT, rng, path, cut, ell, voile, grain, sol, bulles, etincs, poussiere, G, arc, rrect, branche, anim } = AQPEINT.O;
  const P2 = {},
    FORME = {};
  const SABLE = () => ton("#cdbf98", 0.04);

  /* bande le long d'une courbe de Bézier, demi-largeur hw(t) ; renvoie [contour, moitié ombrée, reflet] */
  const bande = (p0, c1, c2, p3, hw, n = 24) => {
    const B = (t, i) => (1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * c1[i] + 3 * (1 - t) * t * t * c2[i] + t ** 3 * p3[i];
    const C = [],
      L = [],
      R = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = Math.max(0, t - 0.01),
        b = Math.min(1, t + 0.01),
        dx = B(b, 0) - B(a, 0),
        dy = B(b, 1) - B(a, 1),
        l = Math.hypot(dx, dy) || 1,
        nx = -dy / l,
        ny = dx / l,
        w = hw(t),
        x = B(t, 0),
        y = B(t, 1);
      C.push([x, y]);
      L.push([x - nx * w, y - ny * w]);
      R.push([x + nx * w, y + ny * w]);
    }
    const ext = [...L, ...R.slice().reverse()],
      dr = [...C, ...R.slice().reverse()],
      a = Math.round(n * 0.15),
      b = Math.round(n * 0.85),
      ref = [...L.slice(a, b), ...C.slice(a, b).map((c, i) => [c[0] * 0.45 + L[a + i][0] * 0.55, c[1] * 0.45 + L[a + i][1] * 0.55]).reverse()];
    return [ext, dr, ref, C];
  };
  const peint3 = ([E, Dr, Rf], t, ho = 0.4) => path(E, t.b) + path(Dr, t.m) + (ho ? path(Rf, t.h, ho) : "");
  /* bout arrondi : largeur pleine puis quart d'ellipse sur la fin */
  const rond = (w, k = 0.12, base = 0.75) => (t) => (w / 2) * (t < 0.06 ? base + ((1 - base) * t) / 0.06 : 1) * (t > 1 - k ? Math.sqrt(Math.max(0, 1 - ((t - 1 + k) / k) ** 2)) : 1);
  /* lame d'herbe (plante marine) qui part de (x, y), hauteur h, penche de p */
  const lame = (x, y, h, p, w, t, s = 0) =>
    peint3(bande([x, y], [x + p * 0.1 + s, y - h * 0.4], [x + p * 0.7, y - h * 0.78], [x + p, y - h], rond(w), 18), t, 0.35);
  /* feuille lancéole le long d'une direction, bord ondulé (varech) */
  const feuille = (x, y, len, wid, ang, t, ond = 0.14, sd = 1) => {
    const c = Math.cos(ang),
      s = Math.sin(ang),
      L = [],
      R = [],
      C = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16,
        px = x + c * u * len,
        py = y + s * u * len,
        w = wid * Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.8 * (1 - 0.35 * u),
        o1 = w * (1 + ond * Math.sin(u * 23 + sd)),
        o2 = w * (1 + ond * Math.sin(u * 19 + sd * 2));
      C.push([px, py]);
      L.push([px + s * o1, py - c * o1]);
      R.push([px - s * o2, py + c * o2]);
    }
    const ext = [...L, ...R.slice().reverse()],
      dr = [...C, ...R.slice().reverse()],
      ref = [...L.slice(3, 12), ...C.slice(3, 12).reverse()];
    return path(ext, t.b) + path(dr, t.m) + path(ref, t.h, 0.3) + `<path d="M${f1(x)} ${f1(y)}L${f1(x + c * len * 0.9)} ${f1(y + s * len * 0.9)}" stroke="${t.d}" stroke-opacity=".35" stroke-width=".5" fill="none"/>`;
  };
  /* boule peinte (perle, flotteur, noix) */
  const bille = (x, y, r, t, ho = 0.7) =>
    ombre(ell(x, y, r, r, 0, 20), t, { ho }) + `<circle cx="${f1(x - r * 0.38)}" cy="${f1(y - r * 0.4)}" r="${f1(r * 0.22)}" fill="#fff" fill-opacity=".6"/>`;
  /* touffe de petites algues (garniture) */
  const touffe = (x, y, h, t, n = 3, cls = "dpr-sw2", du = 3.4, dl = 0) => {
    let o = "";
    for (let i = 0; i < n; i++) {
      const dx = (i - (n - 1) / 2) * 1.6;
      o += path([[x + dx - 0.8, y + 0.8], [x + dx * 1.6 + (i % 2 ? 0.6 : -0.6), y - h * (0.7 + 0.3 * ((i * 7) % 3) / 2)], [x + dx + 0.8, y + 0.8]], i % 2 ? t.h : t.b);
    }
    return G(cls, x, y, o, `animation-duration:${du}s;animation-delay:-${dl}s`);
  };
  /* petit point de lumière (marqueur invisible d'un animal en visite) */
  const repere = (cls, x, y) => `<circle class="${cls}" cx="${x}" cy="${y}" r="1.2" fill="transparent"/>`;

  /* ==================== Lot 1 : Lagon et Atlantide ==================== */

  /* Herbier marin (posidonies) : longues lanières sur un banc de sable ; repos = ondulent par touffes ;
     toucher = les lanières se couchent puis se relèvent, une petite crevette file, le sable se soulève */
  FORME.herbier = { w: 28, ar: 1.4, vb: "0 0 140 100" };
  P2.herbier = () => {
    const R = rng(21),
      TT = [ton("#4f8c5f", 0.1), ton("#62a06a", 0.04), ton("#7cb173"), ton("#8fbd76", -0.02)];
    let fond = "",
      avant = "";
    [
      [26, 6, 1, 3.8, 0.4],
      [48, 7, 0, 3.2, 1.3],
      [72, 8, 1, 3.6, 0.9],
      [96, 7, 0, 3.4, 2],
      [116, 5, 1, 3.9, 0.2],
      [38, 5, 2, 3.1, 1.7],
      [86, 6, 3, 3.5, 0.6],
      [60, 5, 3, 3.3, 2.4],
    ].forEach(([x, n, k, du, dl], j) => {
      let o = "";
      for (let i = 0; i < n; i++) {
        const dx = (i - (n - 1) / 2) * 2.4 + (R() - 0.5) * 1.5,
          h = (k > 1 ? 34 : 46) + R() * (k > 1 ? 26 : 34) - Math.abs(dx) * 1.3,
          p = dx * 1.7 + (R() - 0.5) * 8;
        o += lame(x + dx, 94 + R() * 2, h, p, 3.1 + R() * 0.8, TT[(k + i) % 4], (R() - 0.5) * 3);
      }
      const g = G("dpr-sw", x, 96, o, `animation-duration:${du}s;animation-delay:-${dl}s`);
      j < 5 ? (fond += g) : (avant += g);
    });
    const cq = [
      [44, 95, 2.6, "#e8d6c4"],
      [101, 96, 2.1, "#d9b8b0"],
      [70, 97, 1.7, "#efe4d0"],
    ]
      .map(([x, y, r, c]) => ombre(blob(x, y, r * 1.3, r, x, 0.9, 16), ton(c, -0.05), { hk: 0.5 }))
      .join("");
    const crev = `<g class="dpt-xcrv"><path d="M60 70Q66 66 72 69Q67 73 60 70Z" fill="${ton("#e9a08a", -0.08).b}"/><path d="M60 70L56 67M60 70L55 71" stroke="${ton("#e9a08a").m}" stroke-width=".5" fill="none"/><circle cx="70" cy="68.8" r=".6" fill="#1b2633"/></g>`;
    return (
      sol(70, 58) +
      G("dpt-alg", 70, 97, fond + avant) +
      cq +
      crev +
      bulles("dpr-b", [[84, 52, 1.3, 2, -46, 0, 6.5]]) +
      poussiere(70, 95, 70) +
      bulles("dpt-b", [
        [52, 40, 1.6, -2, -28, 0.1],
        [88, 34, 1.9, 3, -30, 0.25],
        [70, 46, 1.3, 1, -24, 0.4],
      ])
    );
  };

  /* Bénitier géant : deux valves festonnées, manteau bleu-vert tacheté entre elles ; repos = le manteau respire,
     une bulle sort du siphon ; toucher = le manteau rentre, les valves se ferment à moitié puis se rouvrent (jet) */
  FORME.benitier = { w: 24, ar: 1.25, vb: "0 0 100 80" };
  P2.benitier = () => {
    const tc = ton("#d9cfba"),
      tc2 = ton("#cbbfa6", 0.06),
      tm = ton("#3ea7b4", -0.06),
      tm2 = ton("#2f7fa8", 0),
      N = 5;
    const rive = (y0, a, x0 = 13, x1 = 87, haut = 1) => {
      const P = [];
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        P.push([x0 + (x1 - x0) * u, y0 - haut * a * Math.abs(Math.sin(Math.PI * N * u)) ** 0.7 * (0.55 + 0.45 * Math.sin(Math.PI * u))]);
      }
      return P;
    };
    /* valve du fond : bord festonné (vers le bas) puis dos arrondi */
    const fondV = [...rive(53, -3)];
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * Math.PI;
      fondV.push([50 + Math.cos(a) * 37, 53 - Math.sin(a) * 7]);
    }
    /* manteau ondulé */
    const man = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * TAU,
        r = 1 + 0.07 * Math.sin(a * 10) + 0.03 * Math.sin(a * 17);
      man.push([50 + Math.cos(a) * 39 * r, 58 + Math.sin(a) * 10 * r]);
    }
    const R = rng(5);
    let motif = "";
    for (let i = 0; i < 26; i++) {
      const a = R() * TAU,
        rr = Math.sqrt(R()) * 0.85,
        x = 50 + Math.cos(a) * 35 * rr,
        y = 57 + Math.sin(a) * 8 * rr;
      motif += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(0.7 + R() * 0.9)}" fill="${R() < 0.6 ? "#a9eef2" : "#e6f6c8"}" fill-opacity=".75"/>`;
    }
    for (let k = 0; k < 3; k++) {
      let d = "";
      for (let i = 0; i <= 20; i++) {
        const u = i / 20,
          x = 20 + 60 * u,
          y = 56.5 + k * 2 + Math.sin(u * 14 + k) * 1.1;
        d += (i ? "L" : "M") + f1(x) + " " + f1(y);
      }
      motif += `<path d="${d}" stroke="${tm2.d}" stroke-opacity=".45" stroke-width=".7" fill="none"/>`;
    }
    /* valve de devant : bord festonné (vers le haut) puis ventre */
    const av = rive(66, 7);
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * Math.PI;
      av.push([50 + Math.cos(a) * 37, 66 + Math.sin(a) * 11]);
    }
    let cotes = "";
    for (let k = 0; k < N; k++) {
      const u0 = (k + 0.18) / N,
        u1 = (k + 0.5) / N,
        u2 = (k + 0.82) / N,
        x = (u) => 13 + 74 * u;
      cotes += path([[x(u0), 65], [x(u1), 60], [x(u2), 65], [50 + (x(u1) - 50) * 0.4, 76]], tc.h, 0.28);
      cotes += path([[x(u2), 65], [x((k + 1) / N), 66], [50 + (x(u1) - 50) * 0.42 + 2, 76.5]], tc.d, 0.25);
    }
    const siph = `<ellipse cx="50" cy="56.6" rx="3.4" ry="1.5" fill="${tm2.d}"/><ellipse cx="49.6" cy="56.3" rx="1.6" ry=".6" fill="#0d2a3a"/>`;
    return (
      sol(50, 40, 76.5) +
      G("dpt-xbv", 50, 55, ombre(fondV, tc2, { hk: 0.5, ho: 0.4 })) +
      G("dpt-xbm", 50, 62, G("dpr-xbm", 50, 62, ombre(man, tm, { hk: 0.4, ho: 0.35 }) + motif + siph)) +
      bulles("dpr-b", [[50, 55, 1.5, 1, -48, 0, 7]]) +
      G("dpt-xbf", 50, 75, ombre(av, tc, { hk: 0.6, ho: 0.45 }) + cotes + grain(av, tc, 18, 9, 0.9)) +
      bulles("dpt-b", [
        [50, 54, 2.2, -2, -40, 0.35],
        [48, 52, 1.6, 2, -46, 0.45],
        [52, 50, 1.3, 0, -50, 0.55],
        [46, 54, 1.1, -4, -36, 0.62],
      ]) +
      etincs([
        [36, 56, 2.2, 0.9],
        [64, 55, 2, 1.05],
      ])
    );
  };

  /* Oursins violets sur un rocher : repos = les piquants pivotent lentement ; toucher = ils se hérissent en vague */
  FORME.oursins = { w: 22, ar: 1.25, vb: "0 0 100 80" };
  P2.oursins = () => {
    const ours = (cx, cy, r, c, seed, i) => {
      const t = ton(c, 0.02),
        R = rng(seed),
        n = Math.round(r * 3.2);
      let sp = "";
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU + R() * 0.15,
          l = r * (0.95 + R() * 0.45) * (Math.sin(a) > 0.35 ? 0.35 : 1),
          ca = Math.cos(a),
          sa = Math.sin(a),
          b = 0.75,
          x0 = cx + ca * r * 0.45,
          y0 = cy + sa * r * 0.45;
        const lum = -(ca * 0.62 + sa * 0.78);
        sp += path([[x0 - sa * b, y0 + ca * b], [cx + ca * (r * 0.45 + l), cy + sa * (r * 0.45 + l)], [x0 + sa * b, y0 - ca * b]], lum > 0.35 ? t.h : lum > -0.2 ? t.b : t.m);
      }
      const corps = ell(cx, cy, r * 0.56, r * 0.5, 0, 24);
      return G(
        "dpt-xour",
        cx,
        cy,
        G("dpr-xour", cx, cy, sp, `animation-duration:${f1(5 + i * 1.3)}s;animation-delay:-${i * 1.7}s`) + ombre(corps, ton(mix(c, "#000000", 0.25), 0), { ho: 0.45 }) + `<circle cx="${f1(cx)}" cy="${f1(cy - r * 0.08)}" r="${f1(r * 0.1)}" fill="${t.d}"/>`,
        `animation-delay:${(i * 0.12).toFixed(2)}s`,
      );
    };
    return (
      sol(50, 42, 77) +
      touffe(26, 76, 5, ton("#6aa06a"), 3, "dpr-sw2", 3.2, 0.4) +
      ours(62, 64.5, 13, "#7b4f9e", 3, 0) +
      ours(36, 67, 10.5, "#6a4d93", 8, 1) +
      ours(80, 70.5, 6.5, "#8c5aa0", 12, 2) +
      ours(20, 72, 5, "#5e4a8c", 17, 3) +
      etincs([
        [62, 48, 2.4, 0.15],
        [34, 54, 2, 0.3],
        [82, 60, 1.8, 0.45],
      ])
    );
  };

  /* Tronc de cocotier couché : anneaux, bout cassé creux, motte de racines, noix de coco ;
     repos = petites algues sur le dos, une bulle sort du creux ; toucher = la noix roule, sable soulevé */
  FORME.cocotier = { w: 32, ar: 1.6, vb: "0 0 160 100" };
  P2.cocotier = () => {
    const tb = ton("#9a7c5c"),
      tb2 = ton("#c2a27c", -0.04),
      tn = ton("#6e5238", 0.04);
    const hw = (t) => 10.5 - t * 3 + 0.5 * Math.sin(t * 40),
      [E, Dr, Rf, C] = bande([30, 82], [66, 70], [102, 72], [136, 60], hw, 36);
    /* cicatrices des palmes : chevrons en losanges le long du tronc */
    let cic = "";
    for (let i = 2; i < 35; i += 2) {
      const [x, y] = C[i],
        [x2, y2] = C[i + 1],
        dx = x2 - x,
        dy = y2 - y,
        l = Math.hypot(dx, dy),
        ux = dx / l,
        uy = dy / l,
        nx = -uy,
        ny = ux,
        w = hw(i / 36) * 0.92;
      cic += `<path d="M${f1(x - nx * w)} ${f1(y - ny * w)}L${f1(x + ux * 3.2)} ${f1(y + uy * 3.2)}L${f1(x + nx * w)} ${f1(y + ny * w)}" stroke="${tb.d}" stroke-opacity=".4" stroke-width="1" fill="none" stroke-linejoin="round"/>`;
      cic += `<path d="M${f1(x - nx * w * 0.8 - ux)} ${f1(y - ny * w * 0.8 - uy)}L${f1(x + ux * 1.4)} ${f1(y + uy * 1.4)}" stroke="${tb.h}" stroke-opacity=".3" stroke-width=".7" fill="none"/>`;
    }
    /* bout cassé : éclats de bois fibreux */
    const [xe, ye] = C[36],
      eclats = [];
    for (let k = 0; k <= 10; k++) {
      const a = -Math.PI / 2 + (k / 10) * Math.PI - 0.35,
        r = k % 2 ? 7.5 : 4.5 + (k % 3);
      eclats.push([xe + Math.cos(a) * r * 0.75 + (k % 2 ? 3 : 0), ye + Math.sin(a) * r]);
    }
    const bout = ell(xe, ye, 3.6, 7.6, -0.3, 24);
    /* motte de racines fines */
    let racines = "";
    const Rr = rng(4);
    for (let k = 0; k < 16; k++) {
      const a = Math.PI * 0.55 + Rr() * Math.PI * 0.9,
        l = 7 + Rr() * 8;
      racines += `<path d="M30 ${f1(80 + Rr() * 6)}Q${f1(30 + Math.cos(a) * l * 0.6)} ${f1(82 + Math.sin(a) * l * 0.5 - 2)} ${f1(30 + Math.cos(a) * l)} ${f1(Math.min(97, 82 + Math.sin(a) * l))}" stroke="${k % 3 ? tn.m : tn.b}" stroke-width="${f1(0.7 + Rr() * 0.6)}" stroke-linecap="round" fill="none"/>`;
    }
    const motte = blob(29, 82, 9, 10.5, 1.4, 0.9, 28);
    const noix = G("dpt-xcoc", 116, 89, bille(116, 89, 6.4, ton("#8b6440"), 0.4) + path([[111, 86], [116, 82.6], [121, 86], [116, 84.6]], ton("#a07a4e").m, 0.7) + `<circle cx="114.3" cy="87.4" r=".8" fill="#3a2a1c"/><circle cx="117.4" cy="87.2" r=".8" fill="#3a2a1c"/><circle cx="115.8" cy="89.6" r=".8" fill="#3a2a1c"/>`);
    return (
      sol(82, 64) +
      racines +
      ombre(motte, tn, { hk: 0.5 }) +
      path(E, tb.b) +
      path(Dr, tb.m) +
      path(Rf, tb.h, 0.3) +
      cic +
      grain(E, tb, 30, 6, 0.9) +
      path(eclats, tb2.m) +
      ombre(bout, tb2, { hk: 0.3, ho: 0.45 }) +
      path(ell(xe + 0.3, ye + 0.5, 1.5, 3.4, -0.3, 14), tb.d, 0.55) +
      touffe(64, 68, 6, ton("#6aa06a"), 3, "dpr-sw2", 3.5, 0.2) +
      touffe(92, 66, 5, ton("#7cb173"), 3, "dpr-sw2", 3.1, 1.1) +
      touffe(118, 62, 4, ton("#6aa06a"), 2, "dpr-sw2", 3.8, 2) +
      noix +
      bulles("dpr-b", [[xe + 1, ye - 4, 1.5, 2, -50, 0, 6]]) +
      poussiere(116, 95, 26, 0.1) +
      poussiere(60, 96, 40) +
      bulles("dpt-b", [
        [xe, ye - 6, 1.8, 2, -32, 0.1],
        [xe + 2, ye - 8, 1.3, -1, -28, 0.25],
      ])
    );
  };

  /* Pirogue engloutie : coque creusée à moitié dans le sable, balancier, pagaie ; repos = algue de la proue ;
     toucher = la coque se balance, des bulles sortent de dessous, le sable se soulève */
  FORME.pirogue = { w: 34, ar: 1.6, vb: "0 0 160 100" };
  P2.pirogue = () => {
    const tb = ton("#9c6c48"),
      tb2 = ton("#8a6a52", 0.08),
      ti = ton("#5e4434", 0.02);
    const bord = (u) => 66 - 12 * Math.pow(Math.abs(u - 0.5) * 2, 3) + 3 * u;
    const coque = [],
      inte = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      coque.push([14 + 132 * u, bord(u)]);
    }
    for (let i = 40; i >= 0; i--) {
      const u = i / 40,
        e = Math.sin(Math.PI * u);
      coque.push([14 + 132 * u + (u < 0.5 ? 1 : -1) * (1 - e) * 4, bord(u) + 3 + 18 * Math.pow(e, 0.6)]);
    }
    for (let i = 0; i <= 30; i++) {
      const u = 0.06 + (i / 30) * 0.88;
      inte.push([14 + 132 * u, bord(u) + 0.8]);
    }
    for (let i = 30; i >= 0; i--) {
      const u = 0.06 + (i / 30) * 0.88,
        e = Math.sin(Math.PI * ((u - 0.06) / 0.88));
      inte.push([14 + 132 * u, bord(u) + 0.8 + 6.5 * Math.pow(e, 0.7)]);
    }
    let planches = "";
    for (let k = 1; k < 4; k++) {
      let d = "";
      for (let i = 0; i <= 30; i++) {
        const u = 0.03 + (i / 30) * 0.94,
          e = Math.sin(Math.PI * u);
        d += (i ? "L" : "M") + f1(14 + 132 * u + (u < 0.5 ? 1 : -1) * (1 - e) * 2) + " " + f1(bord(u) + 3 + k * 4.5 * Math.pow(e, 0.6));
      }
      planches += `<path d="${d}" stroke="${tb.d}" stroke-opacity=".3" stroke-width=".7" fill="none"/>`;
    }
    /* balancier derrière : flotteur + deux traverses */
    const flot = bande([42, 47], [70, 45], [100, 45.5], [126, 48], rond(4.6, 0.2, 1), 20);
    const trav = [
      [62, 60, 62, 46],
      [104, 62, 104, 46],
    ]
      .map(([a, b, c, d]) => branche(a, b, c, d, 2.2, tb2).join(""))
      .join("");
    const pag = bande([48, 58], [60, 56], [76, 55], [92, 56], (t) => (t < 0.62 ? 0.9 : 0.9 + 3.6 * Math.sin(Math.PI * ((t - 0.62) / 0.38)) ** 0.8), 26);
    const algP = G("dpr-sw", 141, 54, path([[140, 55], [139, 44], [143, 36], [141.6, 46], [142.6, 55]], ton("#6aa06a").b) + path([[141.4, 55], [142, 46], [145, 41], [143.4, 49], [143.4, 55]], ton("#7cb173").m), "animation-duration:3.6s");
    return (
      sol(82, 70, 89) +
      G(
        "dpt-xpir",
        82,
        92,
        peint3(flot, tb2, 0.35) +
          trav +
          path(coque, tb.b) +
          voile(coque, 0.24) +
          planches +
          grain(coque, tb, 22, 5, 1) +
          path(inte, ti.m) +
          path(cut(inte, 0, 1, 70), ti.d, 0.7) +
          peint3(pag, ton("#b38a5e", -0.04), 0.4) +
          algP,
      ) +
      touffe(48, 88, 4, ton("#6aa06a"), 2, "dpr-sw2", 3.3, 0.7) +
      poussiere(30, 92, 30) +
      poussiere(132, 92, 30, 0.12) +
      bulles("dpt-b", [
        [74, 64, 1.9, -2, -40, 0.15],
        [92, 64, 1.5, 2, -44, 0.3],
        [84, 62, 1.2, 0, -48, 0.45],
      ])
    );
  };

  /* amphore : profil (pied, panse, épaule, col, lèvre) et anses, tournée autour de son pied */
  const amphore = (cx, by, h, a, t, seed) => {
    const ca = Math.cos(a),
      sa = Math.sin(a),
      W = (lx, ly) => [cx + lx * ca + ly * sa, by - ly * ca + lx * sa],
      K = [[0, 0.035], [0.06, 0.06], [0.2, 0.19], [0.36, 0.25], [0.52, 0.245], [0.64, 0.2], [0.7, 0.1], [0.74, 0.075], [0.9, 0.08], [0.94, 0.11], [1, 0.1]];
    const r = (u) => {
      let i = 0;
      while (i < K.length - 2 && K[i + 1][0] < u) i++;
      const [u0, r0] = K[i],
        [u1, r1] = K[i + 1],
        q = (u - u0) / (u1 - u0 || 1),
        s = (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, q)))) / 2;
      return (r0 + (r1 - r0) * s) * h;
    };
    const Pr = [],
      Pl = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      Pr.push(W(r(u), u * h));
      Pl.push(W(-r(u), u * h));
    }
    const corps = [...Pr, ...Pl.reverse()];
    const anse = (sd) => {
      const Q = (lx, ly) => W(sd * lx * h, ly * h);
      return bande(Q(0.07, 0.86), Q(0.2, 0.93), Q(0.23, 0.76), Q(0.17, 0.64), () => h * 0.018, 16);
    };
    const bandeau = (u0, u1) => {
      const P = [];
      for (let i = 0; i <= 10; i++) P.push(W(r(u0) * (1 - (2 * i) / 10), u0 * h));
      for (let i = 10; i >= 0; i--) P.push(W(r(u1) * (1 - (2 * i) / 10), u1 * h));
      return P;
    };
    const R = rng(seed);
    let incr = "";
    for (let i = 0; i < 7; i++) {
      const u = 0.15 + R() * 0.5,
        lx = (R() - 0.5) * 1.4 * r(u),
        [x, y] = W(lx, u * h);
      incr += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(0.5 + R() * 0.8)}" fill="#efe9dc" fill-opacity=".6"/>`;
    }
    const lev = W(0, h);
    return {
      s:
        peint3(anse(1), t, 0) +
        peint3(anse(-1), t, 0.3) +
        ombre(corps, t, { hk: 0.5, ho: 0.45 }) +
        path(bandeau(0.44, 0.48), t.d, 0.5) +
        path(bandeau(0.55, 0.57), t.d, 0.4) +
        incr +
        path(ell(lev[0], lev[1], h * 0.1, h * 0.03, a, 14), "#2a1a14", 0.8),
      bouche: lev,
    };
  };

  /* Amphores : une debout, une penchée, une couchée dans le sable ; repos = bulle de la couchée ;
     toucher = la penchée vacille, la couchée souffle des bulles */
  FORME.amphores = { w: 26, ar: 1.2, vb: "0 0 120 100" };
  P2.amphores = () => {
    const t1 = ton("#c47a52"),
      t2 = ton("#b8714c", 0.06),
      t3 = ton("#cf8c62", 0.02);
    const a = amphore(36, 95, 62, 0, t1, 3),
      b = amphore(70, 96, 52, 0.32, t2, 7),
      c = amphore(78, 93, 40, 1.48, t3, 11);
    const sable = blob(74, 99, 44, 8, 2.8, 0.5, 36),
      sable2 = blob(36, 99, 20, 4.5, 1, 0.5, 24);
    const bx = f1(c.bouche[0]),
      by = f1(c.bouche[1]);
    return (
      sol(58, 50) +
      c.s +
      ombre(sable, SABLE(), { hk: 0.3, ho: 0.3 }) +
      a.s +
      G("dpt-xamp", 70, 96, b.s) +
      ombre(sable2, SABLE(), { hk: 0.3, ho: 0.3 }) +
      touffe(54, 95, 5, ton("#6aa06a"), 3, "dpr-sw2", 3.4, 0.3) +
      bulles("dpr-b", [[+bx + 1, +by - 2, 1.5, 2, -60, 0, 7]]) +
      bulles("dpt-b", [
        [+bx + 1, +by - 2, 2, 3, -40, 0.2],
        [+bx + 2, +by - 3, 1.4, -1, -46, 0.35],
        [+bx, +by - 1, 1.1, 2, -50, 0.5],
      ]) +
      poussiere(70, 95, 30, 0.1) +
      etincs([[34, 50, 2.4, 0.25]])
    );
  };

  /* Mosaïque engloutie : dalle de pierre penchée, à moitié dans le sable, rosace de tesselles ; repos = des
     tesselles dorées scintillent ; toucher = la rosace s'illumine du centre vers le bord */
  FORME.mosaique = { w: 30, ar: 1.4, vb: "0 0 140 100" };
  P2.mosaique = () => {
    const tp = ton("#b8b2a2"),
      Q = [[16, 92], [126, 90], [112, 46], [28, 48]],
      M = (u, v) => {
        const x0 = Q[0][0] + (Q[1][0] - Q[0][0]) * u,
          y0 = Q[0][1] + (Q[1][1] - Q[0][1]) * u,
          x1 = Q[3][0] + (Q[2][0] - Q[3][0]) * u,
          y1 = Q[3][1] + (Q[2][1] - Q[3][1]) * u;
        return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v];
      };
    /* dalle cassée : coin haut droit manquant */
    const dalle = [M(-0.03, -0.04), M(1.03, -0.04), M(1.03, 0.5), M(0.86, 0.62), M(0.8, 1.04), M(-0.03, 1.04)];
    const ep = [M(-0.03, -0.04), M(1.03, -0.04), [M(1.03, -0.04)[0], M(1.03, -0.04)[1] + 5], [M(-0.03, -0.04)[0], M(-0.03, -0.04)[1] + 5]];
    const COL = { or: ton("#d9b45a", -0.06), bl: ton("#3f86b5"), tu: ton("#4fb3b0", -0.04), bc: ton("#e9e4d6", -0.06), ro: ton("#c46a52"), fo: ton("#2f5f8e", 0.02) };
    const R = rng(13),
      nu = 20,
      nv = 10,
      g = 0.08;
    let tes = "",
      eclat = ["", "", "", "", ""],
      scint = [];
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const u = (i + 0.5) / nu,
          v = (j + 0.5) / nv;
        if (u > 0.86 && v > 0.62) continue;
        if (u > 0.94 && v > 0.5) continue;
        if (R() < 0.06) continue;
        const dx = (u - 0.48) * 2.05,
          dy = (v - 0.5) * 1,
          d = Math.hypot(dx, dy),
          an = Math.atan2(dy, dx);
        let c;
        if (u < 0.08 || u > 0.92 || v < 0.12 || v > 0.88) c = (i + j) % 2 ? "or" : "fo";
        else if (d < 0.14) c = "or";
        else if (d < 0.3) c = Math.cos(an * 8) > 0 ? "bc" : "or";
        else if (d < 0.5) c = Math.cos(an * 8 + d * 6) > 0.1 ? "tu" : "bl";
        else if (d < 0.6) c = "ro";
        else c = (i * 3 + j) % 5 === 0 ? "tu" : "bl";
        const P = [M(i / nu + g / nu, j / nv + g / nv), M((i + 1) / nu - g / nu, j / nv + g / nv), M((i + 1) / nu - g / nu, (j + 1) / nv - g / nv), M(i / nu + g / nu, (j + 1) / nv - g / nv)],
          t = COL[c],
          k = R();
        tes += path(P, k < 0.12 ? t.h : k < 0.88 ? t.b : t.m);
        const ring = Math.min(4, Math.floor(d / 0.15));
        if (d < 0.62) eclat[ring] += path(P, "#fff6dc", 0.55);
        if (c === "or" && R() < 0.22) scint.push(M(u, v));
      }
    const sable = blob(46, 100, 52, 15, 1.2, 0.42, 40),
      sable2 = blob(124, 98, 22, 6, 2.6, 0.5, 24);
    const sc = anim(
      "dpr-xsc",
      scint.slice(0, 9).map(([x, y], i) => ({ x, y, st: `transform-origin:${f1(x)}px ${f1(y)}px;animation-delay:-${f1((i * 1.37) % 6)}s;animation-duration:${f1(4.5 + (i % 3))}s` })),
      (e) => `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="1.4" fill="#fff4cf" fill-opacity=".85"/>`,
    );
    return (
      sol(70, 60) +
      path(ep, tp.d) +
      ombre(dalle, tp, { hk: 0.4, ho: 0.3 }) +
      tes +
      voile(dalle, 0.16) +
      `<g class="dpt-xmo">${eclat.map((s, i) => `<g style="animation-delay:${(i * 0.14).toFixed(2)}s">${s}</g>`).join("")}</g>` +
      sc +
      touffe(98, 50, 5, ton("#6aa06a"), 3, "dpr-sw2", 3.2, 0.5) +
      ombre(sable, SABLE(), { hk: 0.3, ho: 0.3 }) +
      grain(sable, SABLE(), 16, 4, 0.8) +
      ombre(sable2, SABLE(), { hk: 0.3, ho: 0.3 }) +
      etincs([
        [70, 60, 3, 0.2],
        [50, 66, 2.2, 0.45],
        [90, 72, 2.4, 0.6],
      ])
    );
  };

  /* Forêt de varech : quatre tiges géantes, feuilles ondulées et flotteurs dorés, crampon sur un rocher ;
     repos = les tiges se balancent ; toucher = elles se couchent puis se relèvent ; visite = l'hippocampe
     s'enroule autour de la tige marquée .pvar (dpv-var : la tige ralentit et se balance avec lui) */
  FORME.varech = { w: 20, ar: 0.62, vb: "0 0 62 100" };
  P2.varech = () => {
    const TS = [ton("#8a8a3e", 0.06), ton("#9c8f44"), ton("#7f8740", 0.03), ton("#a39448", -0.02)],
      tf = ton("#c9a948", -0.06);
    const tige = (x0, x1, h, sw, k, cls, du, dl) => {
      const t = TS[k],
        y0 = 92,
        [E, Dr, Rf, C] = bande([x0, y0], [x0 + sw * 1.6, y0 - h * 0.35], [x1 - sw * 1.6, y0 - h * 0.7], [x1, y0 - h], (u) => 0.95 - u * 0.35, 30);
      let fs = "";
      for (let i = 4, j = 0; i < 29; i += 4, j++) {
        const [x, y] = C[i],
          sd = j % 2 ? 1 : -1,
          len = 14 + 8 * Math.sin((Math.PI * i) / 30),
          a = -Math.PI / 2 + sd * (0.62 - (i / 30) * 0.3);
        fs += feuille(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, len, 2.7, a, TS[(k + j) % 4], 0.22, i) + bille(x + Math.cos(a) * 1.2, y + Math.sin(a) * 1.2, 1.3, tf, 0.6);
      }
      const [xt, yt] = C[30];
      fs += feuille(xt, yt, 13, 2.4, -Math.PI / 2 + 0.25, t, 0.22, k);
      return G(cls, x0, y0, peint3([E, Dr, Rf], t, 0.3) + fs, `animation-duration:${du}s;animation-delay:-${dl}s`);
    };
    let cramp = "";
    [[22, 91, 15, 95, 17, 90], [26, 91, 21, 97, 24, 94], [34, 91, 40, 97, 37, 93], [40, 91, 47, 95, 45, 90], [30, 91, 31, 97, 28, 94]].forEach(
      ([a, b, c, d, qx, qy]) => (cramp += `<path d="M${a} ${b}Q${qx} ${qy} ${c} ${d}" stroke="${ton("#6f6a3a").m}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`),
    );
    return (
      sol(31, 26) +
      tige(18, 12, 68, -4, 0, "dpr-xvar", 6.2, 0.4) +
      tige(42, 50, 72, 5, 2, "dpr-xvar", 5.6, 2.2) +
      cramp +
      G("dpv-var", 30, 92, tige(30, 28, 78, 3, 1, "dpr-xvar", 6.8, 1.2)) +
      tige(36, 40, 56, -3, 3, "dpr-xvar", 5.2, 3.1) +
      repere("pvar", 29.6, 70) +
      bulles("dpr-b", [[30, 60, 1.2, 1, -50, 0, 6]]) +
      bulles("dpt-b", [
        [28, 40, 1.6, -2, -30, 0.1],
        [44, 30, 1.4, 2, -24, 0.25],
        [16, 36, 1.2, -1, -26, 0.4],
      ])
    );
  };

  /* Herbier des tortues : prairie de feuilles larges et courtes (thalassia), pierre plate ; repos = les feuilles
     ondulent ; toucher = une vague passe de gauche à droite ; visite = la tortue broute près de .pher
     (dpv-bro : brins arrachés qui flottent) */
  FORME.herbtortue = { w: 32, ar: 1.6, vb: "0 0 160 100" };
  P2.herbtortue = () => {
    const R = rng(33),
      TT = [ton("#5c9a55", 0.08), ton("#72aa5e", 0.03), ton("#86b866"), ton("#94a956", 0.02)],
      tbrun = ton("#a08e52", 0.04),
      tp = ton("#8f9aa8");
    const sab = blob(80, 99, 74, 10, 1.1, 0.5, 48);
    const pierre = blob(126, 92, 16, 6, 2.2, 0.8, 30);
    const groupes = Array.from({ length: 7 }, () => "");
    for (let i = 0; i < 46; i++) {
      const x = 12 + (i / 45) * 136 + (R() - 0.5) * 4,
        h = 22 + R() * 22 + 8 * Math.sin((x / 160) * Math.PI),
        p = (R() - 0.5) * 16,
        brun = R() < 0.1,
        t = brun ? tbrun : TT[Math.floor(R() * 4)];
      let s = lame(x, 95 + R() * 2.5, h, p, 3.8 + R() * 1.1, t, (R() - 0.5) * 2);
      if (!brun && R() < 0.35)
        for (let k = 0; k < 2; k++) s += `<circle cx="${f1(x + p * (0.6 + k * 0.15))}" cy="${f1(95 - h * (0.65 + k * 0.12))}" r=".6" fill="#eef3e4" fill-opacity=".55"/>`;
      groupes[Math.min(6, Math.floor((x / 160) * 7))] += s;
    }
    const pre = groupes
      .map((s, k) => G("dpt-xher", 12 + k * 22, 96, G("dpr-sw", 12 + k * 22, 96, s, `animation-duration:${f1(3.4 + (k % 3) * 0.5)}s;animation-delay:-${f1(k * 0.7)}s`), `animation-delay:${(k * 0.11).toFixed(2)}s`))
      .join("");
    const brins = anim(
      "dpv-bro",
      [
        [80, 70, 3, -12, 0],
        [84, 72, -2, -16, 0.8],
        [78, 74, 4, -10, 1.5],
      ].map(([x, y, dx, dy, dl]) => ({ x, y, st: `--dx:${dx}px;--dy:${dy}px;animation-delay:${dl}s` })),
      (e) => path([[e.x - 1.6, e.y], [e.x + 1.6, e.y - 0.8], [e.x + 1.4, e.y + 0.3]], TT[2].b),
    );
    return (
      sol(80, 72) +
      ombre(sab, SABLE(), { hk: 0.3, ho: 0.3 }) +
      grain(sab, SABLE(), 20, 8, 0.8) +
      ombre(pierre, tp, { hk: 0.45 }) +
      grain(pierre, tp, 8, 5) +
      pre +
      repere("pher", 80, 72) +
      brins +
      poussiere(80, 95, 60) +
      bulles("dpt-b", [
        [40, 56, 1.4, -2, -26, 0.2],
        [118, 50, 1.6, 2, -28, 0.5],
      ])
    );
  };

  /* ==================== Lot 2 : Jardin zen ==================== */
  const petale = (x, y, l, w, a, c, o = 0.9) => {
    const ca = Math.cos(a),
      sa = Math.sin(a),
      P = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12,
        r = w * Math.sin(Math.PI * u) ** 0.9;
      P.push([x + ca * u * l - sa * r, y + sa * u * l + ca * r]);
    }
    for (let i = 12; i >= 0; i--) {
      const u = i / 12,
        r = -w * Math.sin(Math.PI * u) ** 0.9;
      P.push([x + ca * u * l - sa * r, y + sa * u * l + ca * r]);
    }
    return path(P, c, o);
  };
  /* éléments qui tombent ou montent en boucle (classe animée, chaque enfant : --dx, --dy, durée, retard) */
  const flottent = (cls, L, f) =>
    anim(cls, L.map(([x, y, dx, dy, du, dl, r]) => ({ x, y, r, st: `--dx:${dx}px;--dy:${dy}px;animation-duration:${du}s;animation-delay:${dl}s;transform-origin:${f1(x)}px ${f1(y)}px` })), f);
  /* halo doux (cercles empilés, sans dégradé) */
  const halo = (x, y, r, c, o = 0.18) => [1, 0.72, 0.46, 0.24].map((k) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * k)}" fill="${c}" fill-opacity="${o}"/>`).join("");

  /* Portique rouge (torii) : poteaux vermillon sur socles de pierre, linteau noir relevé, corde et papiers ;
     repos = les papiers se balancent ; toucher = une onde de lumière traverse le portique */
  FORME.portique = { w: 24, ar: 1, vb: "0 0 100 100" };
  P2.portique = () => {
    const tr = ton("#d2553a", -0.06),
      tn = ton("#3a3434", 0),
      tp = ton("#8f969e"),
      tc = ton("#d8c08a", -0.04);
    const pot = (x) => {
      const P = [[x - 2.9, 26], [x + 2.9, 26], [x + 3.5, 91], [x - 3.5, 91]];
      return path(P, tr.b) + path([[x + 0.6, 26], [x + 2.9, 26], [x + 3.5, 91], [x + 0.8, 91]], tr.m) + path([[x - 2.2, 30], [x - 1.1, 30], [x - 1.4, 86], [x - 2.6, 86]], tr.h, 0.45);
    };
    const socle = (x) => ombre(rrect(x - 6, 88, 12, 8, 2), tp, { hk: 0.5 });
    const kas = bande([6, 15], [30, 22.5], [70, 22.5], [94, 15], () => 2.6, 30),
      cap = bande([5, 12.4], [30, 19.5], [70, 19.5], [95, 12.4], () => 1.5, 30),
      shi = bande([14, 26.5], [36, 27.5], [64, 27.5], [86, 26.5], () => 1.8, 16),
      nuki = rrect(16, 38, 68, 4.6, 1);
    let corde = "",
      shide = "";
    for (let i = 0; i <= 16; i++) {
      const u = i / 16,
        x = 30 + 40 * u,
        y = 46 + 4 * Math.sin(Math.PI * u);
      corde += (i ? "L" : "M") + f1(x) + " " + f1(y);
    }
    [36, 50, 64].forEach((x, i) => {
      const y = 46 + 4 * Math.sin(Math.PI * ((x - 30) / 40)) + 0.6;
      const P = [[x - 1.4, y], [x + 1.4, y], [x + 1.4, y + 3], [x - 0.2, y + 3], [x - 0.2, y + 6], [x + 1.6, y + 6], [x + 1.6, y + 9.5], [x - 1.2, y + 9.5], [x - 1.2, y + 6.5], [x - 1.4, y + 6.5]];
      shide += G("dpr-sw2", x, y, path(P, "#eef2f2", 0.85) + path(P.slice(4, 8), "#c9d2d6", 0.6), `animation-duration:${f1(3 + i * 0.5)}s;animation-delay:-${i * 0.8}s`);
    });
    return (
      sol(50, 40) +
      socle(28) +
      socle(72) +
      pot(28) +
      pot(72) +
      peint3(shi, tr, 0.35) +
      ombre(nuki, tr, { hk: 0.4, ho: 0.4 }) +
      ombre(rrect(45, 27, 10, 11, 1), tn, { ho: 0.3 }) +
      `<rect x="46.6" y="28.6" width="6.8" height="7.8" fill="none" stroke="${tc.b}" stroke-width=".8"/>` +
      peint3(kas, tr, 0.35) +
      peint3(cap, tn, 0.3) +
      `<path d="${corde}" stroke="${ton("#c9b27c").b}" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="${corde}" stroke="${ton("#c9b27c").d}" stroke-width=".5" stroke-dasharray="1.4 1.4" fill="none"/>` +
      shide +
      touffe(20, 90, 5, ton("#6aa06a"), 3, "dpr-sw2", 3.3, 0.3) +
      touffe(80, 90, 4, ton("#7cb173"), 2, "dpr-sw2", 3.7, 1.2) +
      `<g class="dpt-xtor" style="transform-origin:50px 60px"><ellipse cx="50" cy="60" rx="18" ry="26" fill="none" stroke="#fff4cf" stroke-opacity=".7" stroke-width="2"/><ellipse cx="50" cy="60" rx="12" ry="20" fill="#fff4cf" fill-opacity=".12"/></g>` +
      etincs([
        [50, 52, 3, 0.4],
        [40, 66, 2.2, 0.6],
        [60, 70, 2, 0.75],
      ]) +
      bulles("dpt-b", [[50, 84, 1.6, 2, -40, 0.3]])
    );
  };

  /* Touffe de bambous : chaumes à nœuds et bouquets de feuilles ; repos = se balancent ;
     toucher = ils s'entrechoquent, des feuilles frémissent */
  FORME.bambous = { w: 19, ar: 0.7, vb: "0 0 70 100" };
  P2.bambous = () => {
    const tc = [ton("#9db45e", 0.02), ton("#8aa556", 0.06), ton("#a9ba68", -0.02)],
      tf = [ton("#6f9f55"), ton("#83ad5e", -0.02)];
    const chaume = (x, h, pen, w, i) => {
      const t = tc[i % 3],
        y0 = 96,
        [E, Dr, Rf, C] = bande([x, y0], [x + pen * 0.2, y0 - h * 0.4], [x + pen * 0.6, y0 - h * 0.75], [x + pen, y0 - h], () => w / 2, 30);
      let o = peint3([E, Dr, Rf], t, 0.45);
      for (let k = 3; k < 30; k += 3) {
        const [cx, cy] = C[k];
        o += `<path d="M${f1(cx - w * 0.55)} ${f1(cy)}L${f1(cx + w * 0.55)} ${f1(cy)}" stroke="${t.d}" stroke-width=".7" stroke-linecap="round"/><path d="M${f1(cx - w * 0.5)} ${f1(cy + 0.8)}L${f1(cx + w * 0.4)} ${f1(cy + 0.8)}" stroke="${t.h}" stroke-opacity=".6" stroke-width=".5"/>`;
        if (k >= 15) {
          const sd = (k / 3) % 2 ? 1 : -1;
          for (let j = 0; j < 3; j++) o += feuille(cx, cy, 9 + j * 2, 1.25, (sd > 0 ? 0.15 : Math.PI - 0.15) + sd * (j * 0.35 - 0.25), tf[(k + j) % 2], 0.04, j);
        }
      }
      return G("dpt-xbam", x, y0, G("dpr-sw", x, y0, o, `animation-duration:${f1(4.4 + i * 0.6)}s;animation-delay:-${f1(i * 1.1)}s`), `animation-delay:${(i * 0.07).toFixed(2)}s`);
    };
    return (
      sol(35, 28) +
      chaume(18, 78, -6, 3, 1) +
      chaume(44, 70, 7, 2.8, 2) +
      chaume(28, 92, -2, 3.6, 0) +
      chaume(38, 84, 3, 3.3, 3) +
      chaume(50, 58, 5, 2.6, 4) +
      touffe(24, 94, 4, ton("#6aa06a"), 3, "dpr-sw2", 3.2, 0.6) +
      bulles("dpt-b", [
        [30, 40, 1.4, -2, -24, 0.15],
        [42, 30, 1.2, 2, -22, 0.3],
      ]) +
      etincs([
        [32, 52, 2, 0.1],
        [40, 46, 1.8, 0.3],
      ])
    );
  };

  /* Fleurs de lotus : feuilles rondes sur de longues tiges, deux fleurs roses et un bouton ;
     repos = les fleurs se balancent ; toucher = elles s'ouvrent davantage et laissent monter du pollen doré */
  FORME.lotus = { w: 24, ar: 1, vb: "0 0 100 100" };
  P2.lotus = () => {
    const tg = ton("#5f9a5e"),
      tg2 = ton("#78ad66", -0.02),
      tt = ton("#6f9a58", 0.04),
      tp = ton("#f0a6bd", -0.12),
      tp2 = ton("#e58aa6", -0.08);
    const tige = (x0, x1, y1) => `<path d="M${x0} 96Q${f1((x0 + x1) / 2 + (x1 > x0 ? -4 : 4))} ${f1((96 + y1) / 2)} ${x1} ${y1}" stroke="${tt.m}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M${f1(x0 - 0.4)} 96Q${f1((x0 + x1) / 2 + (x1 > x0 ? -4 : 4) - 0.4)} ${f1((96 + y1) / 2)} ${f1(x1 - 0.4)} ${y1}" stroke="${tt.h}" stroke-opacity=".45" stroke-width=".5" fill="none"/>`;
    const feuilleR = (cx, cy, rx, ry, rot, t) => {
      const P = [];
      for (let i = 0; i <= 40; i++) {
        const a = 0.18 + (i / 40) * (TAU - 0.36),
          r = 1 + 0.04 * Math.sin(a * 7);
        P.push([cx + Math.cos(a + rot) * rx * r, cy + Math.sin(a + rot) * ry * r]);
      }
      P.push([cx, cy]);
      let nerv = "";
      for (let k = 0; k < 7; k++) {
        const a = rot + 0.5 + (k / 7) * (TAU - 1);
        nerv += `<path d="M${cx} ${cy}L${f1(cx + Math.cos(a) * rx * 0.85)} ${f1(cy + Math.sin(a) * ry * 0.85)}" stroke="${t.d}" stroke-opacity=".3" stroke-width=".45"/>`;
      }
      return ombre(P, t, { hk: 0.35, ho: 0.45 }) + nerv + path(ell(cx, cy + ry * 0.12, rx * 0.95, ry * 0.4, 0, 20).filter((p) => p[1] > cy + ry * 0.1), t.d, 0.3);
    };
    const fleur = (cx, cy, s, i) => {
      let fond = "",
        avant = "";
      [-1.05, -0.55, 0, 0.55, 1.05].forEach((a, k) => (fond += petale(cx, cy, 13 * s, 3.4 * s, -Math.PI / 2 + a * 0.9, k % 2 ? tp2.m : tp2.b, 1)));
      const cceur = bille(cx, cy - 2 * s, 2.6 * s, ton("#e5c45a", -0.08), 0.5);
      [-0.75, -0.25, 0.25, 0.75].forEach((a, k) => (avant += petale(cx, cy + 1 * s, 12 * s, 3.6 * s, -Math.PI / 2 + a, k % 3 ? tp.b : tp.h, 0.95)));
      return G("dpr-sw", cx, cy + 14, G("dpt-xlot", cx, cy, fond + cceur + avant, `animation-delay:${(i * 0.15).toFixed(2)}s`), `animation-duration:${f1(4 + i)}s;animation-delay:-${i * 1.3}s`);
    };
    const bouton = petale(74, 46, 12, 3.4, -Math.PI / 2 - 0.15, tp2.b, 1) + petale(74, 46, 11, 2.2, -Math.PI / 2 - 0.15, tp.h, 0.6);
    const pollen = flottent(
      "dpt-xpol",
      [[42, 36, -4, -26, 1.6, 0.3], [46, 34, 3, -30, 1.7, 0.45], [64, 50, -2, -24, 1.5, 0.5], [60, 48, 4, -28, 1.6, 0.6], [44, 38, 1, -22, 1.4, 0.7]],
      (e) => `<circle cx="${e.x}" cy="${e.y}" r=".9" fill="#ffe9a8" fill-opacity=".9"/>`,
    );
    return (
      sol(50, 32) +
      tige(40, 30, 62) +
      tige(58, 72, 70) +
      tige(48, 44, 40) +
      tige(56, 62, 54) +
      tige(62, 74, 46) +
      feuilleR(28, 62, 15, 4.6, 0.3, tg) +
      feuilleR(72, 72, 13, 4, -0.2, tg2) +
      fleur(44, 38, 1, 0) +
      fleur(62, 52, 0.8, 1) +
      G("dpr-sw", 74, 60, bouton, "animation-duration:4.6s") +
      pollen
    );
  };

  /* Pierres en équilibre (cairn) : cinq galets lisses empilés ; repos = une bulle s'échappe ;
     toucher = la pile vacille de haut en bas puis se stabilise */
  FORME.cairn = { w: 17, ar: 0.6, vb: "0 0 60 100" };
  P2.cairn = () => {
    const T = [ton("#8e98a4"), ton("#a29b90", 0.02), ton("#7f8a96", 0.03), ton("#b0a89c", -0.02), ton("#8d9a94")];
    const G5 = [
      [30, 88, 19, 7.2],
      [31, 75.5, 15.5, 6],
      [29, 64.5, 12.5, 5.2],
      [31, 55, 9.6, 4.4],
      [30, 47.2, 7, 3.6],
    ];
    let pile = "";
    for (let i = G5.length - 1; i >= 0; i--) {
      const [x, y, rx, ry] = G5[i],
        P = blob(x, y, rx, ry, i * 1.7, 0.92, 36);
      pile = G("dpt-xcai", x, y + ry, ombre(P, T[i], { hk: 0.45, ho: 0.5 }) + grain(P, T[i], 6, i + 3, 0.7) + pile, `animation-delay:${((4 - i) * 0.09).toFixed(2)}s`);
    }
    return (
      sol(30, 22) +
      pile +
      touffe(48, 94, 4, ton("#6aa06a"), 2, "dpr-sw2", 3.4, 0.4) +
      bulles("dpr-b", [[37, 70, 1.2, 1, -50, 0, 8]]) +
      poussiere(30, 95, 34, 0.3)
    );
  };

  /* Sable ratissé : cercles autour de deux pierres et sillons parallèles ; repos = reflets de lumière qui glissent ;
     toucher = une onde de lumière part de la grande pierre */
  FORME.ratisse = { w: 36, ar: 2.67, vb: "0 0 160 60" };
  P2.ratisse = () => {
    const ts = ton("#d9cfae", -0.02),
      tr1 = ton("#7f8a96", 0.02),
      tr2 = ton("#988e82");
    const zone = ell(80, 42, 76, 14, 0, 64),
      dansZ = (x, y) => ((x - 80) / 74) ** 2 + ((y - 42) / 12.6) ** 2 < 1,
      R1 = [54, 40, 11, 4.4],
      R2 = [112, 44, 6, 2.6],
      prs = (x, y, R, k) => ((x - R[0]) / (R[2] + k * 4.6)) ** 2 + ((y - R[1]) / (R[3] + k * 1.6)) ** 2;
    let sill = "";
    /* cercles autour des pierres */
    [R1, R2].forEach((R, j) => {
      for (let k = 1; k <= (j ? 3 : 4); k++) {
        const rx = R[2] + k * 4.6,
          ry = R[3] + k * 1.6;
        sill += `<ellipse cx="${R[0]}" cy="${f1(R[1] + 0.5)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${ts.d}" stroke-opacity=".38" stroke-width=".8"/><ellipse cx="${R[0]}" cy="${f1(R[1] - 0.3)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="${ts.h}" stroke-opacity=".55" stroke-width=".7"/>`;
      }
    });
    /* sillons parallèles hors des cercles */
    for (let y = 31; y <= 54; y += 2.6) {
      let d = "",
        on = 0;
      for (let x = 4; x <= 156; x += 1.5) {
        const yy = y + 0.25 * Math.sin(x * 0.08),
          ok = dansZ(x, yy) && prs(x, yy, R1, 4.3) > 1 && prs(x, yy, R2, 3.3) > 1;
        if (ok) (d += (on ? "L" : "M") + f1(x) + " " + f1(yy)), (on = 1);
        else on = 0;
      }
      if (d) sill += `<path d="${d}" stroke="${ts.d}" stroke-opacity=".32" stroke-width=".7" fill="none" transform="translate(0 .5)"/><path d="${d}" stroke="${ts.h}" stroke-opacity=".5" stroke-width=".6" fill="none"/>`;
    }
    const p1 = blob(54, 40, 11, 7.5, 2.2, 0.75, 32),
      p2 = blob(112, 44, 6, 4.2, 4.1, 0.75, 24);
    const mousse = cut(p1, 0.2, -1, 0.2 * 54 - 35.5);
    const cau = flottent(
      "dpr-xcau",
      [[30, 40, 26, 2, 9, -1], [90, 46, 24, -1, 11, -5], [130, 38, 20, 2, 10, -8]],
      (e) => `<ellipse cx="${e.x}" cy="${e.y}" rx="9" ry="2.2" fill="#f4fbff" fill-opacity=".18"/><ellipse cx="${e.x + 3}" cy="${e.y + 1}" rx="4" ry="1" fill="#f4fbff" fill-opacity=".2"/>`,
    );
    return (
      `<ellipse cx="80" cy="55" rx="74" ry="5" fill="#0b1d2e" fill-opacity=".18"/>` +
      ombre(zone, ts, { hk: 0.25, ho: 0.25 }) +
      sill +
      cau +
      `<g class="dpt-xrat">${[0, 1, 2].map((k) => `<ellipse style="animation-delay:${(k * 0.25).toFixed(2)}s;transform-origin:54px 40px" cx="54" cy="40" rx="16" ry="6" fill="none" stroke="#fff4cf" stroke-opacity=".7" stroke-width="1.2"/>`).join("")}</g>` +
      ombre(p1, tr1, { hk: 0.45 }) +
      (mousse.length > 2 ? ombre(mousse, ton("#6aa06a"), { hk: 0.5, ho: 0.4 }) : "") +
      grain(p1, tr1, 8, 5) +
      ombre(p2, tr2, { hk: 0.45 }) +
      etincs([
        [54, 30, 2.4, 0.3],
        [70, 36, 1.8, 0.5],
      ])
    );
  };

  /* Petite pagode de pierre : quatre étages aux toits relevés, lanterne allumée en bas ; repos = la lumière vacille ;
     toucher = elle s'embrase et des lueurs montent */
  FORME.pagode = { w: 18, ar: 0.6, vb: "0 0 60 100" };
  P2.pagode = () => {
    const tp = ton("#a3a8ac"),
      tt = ton("#7f8790", 0.03),
      tm = ton("#6f9e63", 0.02);
    const toit = (cx, y, W) => {
      const w = W * 0.62,
        P = [
          [cx - W / 2, y - 3],
          [cx - W * 0.44, y - 0.6],
          [cx - W * 0.3, y + 0.9],
          [cx + W * 0.3, y + 0.9],
          [cx + W * 0.44, y - 0.6],
          [cx + W / 2, y - 3],
          [cx + W * 0.36, y - 2.2],
          [cx + w * 0.32, y - 4.6],
          [cx - w * 0.32, y - 4.6],
          [cx - W * 0.36, y - 2.2],
        ];
      const m = [[cx - w * 0.3, y - 4.4], [cx - w * 0.05, y - 4.6], [cx - W * 0.08, y - 2.6], [cx - W * 0.3, y - 2.4]];
      return ombre(P, tt, { hk: 0.6, ho: 0.5 }) + path(m, tm.b, 0.75);
    };
    let o = ombre(rrect(14, 88, 32, 8, 1.5), tp, { hk: 0.5 }) + ombre(rrect(18, 83, 24, 6, 1.2), tp, { hk: 0.5 });
    const E = [
      [22, 13, 66, 17],
      [18, 11, 55, 9],
      [15, 9.5, 46, 7],
      [12, 8, 38, 6],
    ];
    E.forEach(([W, w, y, h], i) => {
      o += ombre(rrect(30 - w / 2, y - 3, w, h + 3, 0.8), tp, { hk: 0.5, ho: 0.35 });
      if (!i)
        o +=
          `<path d="M26 82V73Q26 69 30 69Q34 69 34 73V82Z" fill="#2a2420"/>` +
          G("dpr-xlum", 30, 76, halo(30, 76, 9, "#ffd98a", 0.16) + `<path d="M26.8 82V73.4Q26.8 70.2 30 70.2Q33.2 70.2 33.2 73.4V82Z" fill="#f5c46a" fill-opacity=".85"/><ellipse cx="30" cy="76" rx="1.6" ry="2.4" fill="#fff3c8"/>`);
    });
    E.forEach(([W, w, y]) => (o += toit(30, y, W + 8)));
    o += ombre(ell(30, 31, 2.6, 1.6, 0, 16), tp, { hk: 0.5 }) + ombre(rrect(29, 18, 2, 13, 0.8), tt, { hk: 0.5 });
    [20, 23, 26].forEach((y) => (o += ombre(ell(30, y, 2.6, 0.9, 0, 14), tt, { hi: 0 })));
    o += bille(30, 16, 1.8, ton("#c8b06a", -0.05), 0.6);
    const lueurs = flottent(
      "dpt-xlue",
      [[29, 74, -6, -40, 1.8, 0.2], [31, 74, 7, -46, 1.9, 0.35], [30, 76, -2, -54, 2, 0.5]],
      (e) => halo(e.x, e.y, 3, "#ffe6a0", 0.3) + `<circle cx="${e.x}" cy="${e.y}" r=".8" fill="#fff6d8"/>`,
    );
    return sol(30, 22) + o + touffe(12, 92, 4, ton("#6aa06a"), 3, "dpr-sw2", 3.4, 0.2) + `<g class="dpt-xfla">${halo(30, 76, 16, "#ffd98a", 0.22)}</g>` + lueurs;
  };

  /* Grenouille de pierre : statue moussue au sourire sculpté ; repos = une bulle sort de sa bouche ;
     toucher = sa gorge se gonfle et une grosse bulle « croâ » s'envole */
  FORME.grenouille = { w: 20, ar: 1.25, vb: "0 0 100 80" };
  P2.grenouille = () => {
    const tg = ton("#8f9c88"),
      tg2 = ton("#7f8d7c", 0.04),
      tm = ton("#6f9e5c"),
      tr = ton("#7f8ea3");
    const roc = blob(50, 71, 36, 8, 1.4, 0.75, 32),
      cuisse = (sd) => blob(50 + sd * 17, 58, 10, 8, sd * 2, 0.95, 26),
      corps = blob(50, 52, 19, 15, 0.8, 0.95, 40),
      tete = blob(50, 36, 18, 10.5, 2.1, 1, 40),
      oeil = (sd) => blob(50 + sd * 10, 28, 5.6, 5, sd, 1, 22),
      patte = (sd) => blob(50 + sd * 8, 66, 4.6, 2.6, sd * 3, 0.9, 18);
    const mousseT = cut(tete, 0.1, -1, 0.1 * 50 - 30.5);
    const yeux = [-1, 1].map((sd) => `<path d="M${50 + sd * 10 - 2.8} 28.6Q${50 + sd * 10} 26.2 ${50 + sd * 10 + 2.8} 28.6" stroke="${tg.d}" stroke-width="1" fill="none" stroke-linecap="round"/>`).join("");
    const bouche = `<path d="M38 39Q50 45 62 39" stroke="${tg.d}" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="46" cy="34" r=".7" fill="${tg.d}"/><circle cx="54" cy="34" r=".7" fill="${tg.d}"/>`;
    const sac = G("dpt-xsac", 50, 44, ombre(ell(50, 46, 8, 5, 0, 22), ton("#d9dccb", -0.06), { hk: 0.4, ho: 0.6 }));
    return (
      sol(50, 38, 77) +
      ombre(roc, tr, { hk: 0.45 }) +
      grain(roc, tr, 10, 3) +
      ombre(cuisse(-1), tg2, { hk: 0.5 }) +
      ombre(cuisse(1), tg2, { hk: 0.5 }) +
      ombre(corps, tg, { hk: 0.5, ho: 0.4 }) +
      grain(corps, tg, 12, 7, 0.9) +
      sac +
      ombre(tete, tg, { hk: 0.45, ho: 0.45 }) +
      (mousseT.length > 2 ? ombre(mousseT, tm, { hk: 0.5, ho: 0.4 }) : "") +
      ombre(oeil(-1), tg, { hk: 0.5, ho: 0.6 }) +
      ombre(oeil(1), tg, { hk: 0.5, ho: 0.6 }) +
      yeux +
      bouche +
      ombre(patte(-1), tg2, { hk: 0.5 }) +
      ombre(patte(1), tg2, { hk: 0.5 }) +
      touffe(20, 66, 4, ton("#6aa06a"), 3, "dpr-sw2", 3.2, 0.5) +
      bulles("dpr-b", [[60, 39, 1.3, 2, -36, 0, 7]]) +
      bulles("dpt-b", [
        [50, 40, 4.2, 2, -34, 0.55, 1.4],
        [56, 38, 1.4, 3, -30, 0.7],
      ])
    );
  };

  /* Cerisier en fleurs : tronc tordu, nuages de fleurs roses ; repos = des pétales tombent doucement ;
     toucher = les branches tremblent, une pluie de pétales */
  FORME.cerisier = { w: 30, ar: 1.1, vb: "0 0 110 100" };
  P2.cerisier = () => {
    const tb = ton("#6a5658", 0.02),
      tf = ton("#f2b6c8", -0.14),
      tf2 = ton("#e79bb4", -0.08),
      R = rng(17);
    const tronc = bande([56, 96], [50, 80], [62, 66], [52, 50], (t) => 4.4 - t * 1.8, 24);
    let br = "";
    const bouts = [];
    const pousse = (x, y, a, l, w, d) => {
      const x2 = x + Math.cos(a) * l,
        y2 = y + Math.sin(a) * l;
      br += branche(x, y, x2, y2, w, tb).join("");
      if (d > 0) {
        pousse(x2, y2, a - 0.45 - R() * 0.3, l * 0.72, w * 0.7, d - 1);
        pousse(x2, y2, a + 0.4 + R() * 0.3, l * 0.7, w * 0.7, d - 1);
      } else bouts.push([x2, y2]);
    };
    pousse(52, 50, -Math.PI / 2 - 0.9, 16, 3.6, 3);
    pousse(52, 50, -Math.PI / 2 + 0.75, 17, 3.4, 3);
    pousse(54, 58, -0.25, 15, 2.6, 2);
    let nuages = "",
      fleurs = "";
    bouts.forEach(([x, y], i) => {
      const t = i % 2 ? tf : tf2;
      for (let k = 0; k < 5; k++) {
        const bx = x + (R() - 0.5) * 13,
          by = y + (R() - 0.5) * 8 - (k > 2 ? 2 : 0),
          r = 3.6 + R() * 2.4;
        nuages += path(blob(bx, by, r, r * 0.8, i + k, 1, 18), k < 2 ? t.m : t.b, 0.95);
        nuages += path(blob(bx - r * 0.3, by - r * 0.35, r * 0.5, r * 0.32, k, 1, 12), t.h, 0.55);
      }
      for (let k = 0; k < 5; k++)
        fleurs += `<circle cx="${f1(x + (R() - 0.5) * 14)}" cy="${f1(y + (R() - 0.5) * 9)}" r="${f1(0.7 + R() * 0.5)}" fill="#fdeef2" fill-opacity=".7"/>`;
    });
    const pet = (e) => petale(e.x, e.y, 2.4, 1.1, (e.r || 0) * 6, "#f6c9d6", 0.9);
    const tombe = flottent(
      "dpr-xpet",
      [[30, 30, -8, 62, 8, -1, 0.2], [70, 24, 10, 70, 9.5, -4, 0.7], [50, 36, -4, 58, 7.5, -6, 1.2], [84, 40, 6, 52, 8.5, -2.5, 0.4], [22, 44, -6, 48, 9, -7, 0.9]],
      pet,
    );
    const pluie = flottent(
      "dpt-xpe2",
      [[40, 30, -12, 30, 1.6, 0.05, 0.3], [60, 26, 12, 34, 1.7, 0.1, 0.8], [76, 36, 14, 28, 1.5, 0.15, 1.1], [30, 40, -14, 26, 1.6, 0.2, 0.5], [52, 34, 2, 36, 1.8, 0.25, 0.2], [66, 40, 8, 30, 1.6, 0.3, 1.4]],
      pet,
    );
    return (
      sol(56, 26) +
      G("dpt-xcer", 56, 96, peint3(tronc, tb, 0.3) + br + nuages + fleurs) +
      touffe(44, 95, 4, ton("#6aa06a"), 3, "dpr-sw2", 3.4, 0.2) +
      tombe +
      pluie
    );
  };

  /* ==================== Lot 3 : Grotte abyssale ==================== */
  /* lueur vive (ne passe pas par ton() : la lumière vient de l'animal ou du minéral lui-même) */
  const lueur = (x, y, r, c, o = 0.2) => halo(x, y, r, c, o);
  /* groupe d'éléments qui pulsent l'un après l'autre (dpr-xpu) ou s'allument au toucher (dpt-xfl) */
  const serie = (cls, L, du = 1.4) => `<g class="${cls}">${L.map((s, i) => `<g style="animation-delay:${typeof s === "string" ? f1(i * 0.12) : s[1]}s;animation-duration:${du}s">${typeof s === "string" ? s : s[0]}</g>`).join("")}</g>`;
  /* prisme hexagonal vu de côté, posé en (x, y), incliné de a : trois faces et une pointe à facettes */
  const prisme = (x, y, w, h, a, t, tp = 0.9) => {
    const ca = Math.cos(a),
      sa = Math.sin(a),
      W = (lx, ly) => [x + lx * ca + ly * sa, y - ly * ca + lx * sa],
      q = w / 4,
      pt = h + w * tp;
    const F = (x0, x1) => [W(x0, 0), W(x1, 0), W(x1, h), W(x0, h)];
    const T = (x0, x1) => [W(x0, h), W(x1, h), W(0, pt)];
    const coque = [W(-2 * q, 0), W(2 * q, 0), W(2 * q, h), W(0, pt), W(-2 * q, h)];
    return {
      s:
        path(F(-2 * q, -q), t.h) +
        path(F(-q, q), t.b) +
        path(F(q, 2 * q), t.m) +
        path(T(-2 * q, -q), mix(t.h, "#ffffff", 0.25)) +
        path(T(-q, q), t.h) +
        path(T(q, 2 * q), t.d) +
        path([W(-q * 0.8, h * 0.08), W(-q * 0.55, h * 0.08), W(-q * 0.55, h * 0.85), W(-q * 0.8, h * 0.8)], "#ffffff", 0.35),
      c: coque,
      bout: W(0, pt),
    };
  };

  /* Cheminée hydrothermale : colonne de croûtes minérales, fissures de lave à la base, fumée noire ;
     repos = la fumée monte en volutes ; toucher = la cheminée gronde : grosse bouffée, lueur de lave, bulles */
  FORME.cheminee = { w: 20, ar: 0.7, vb: "0 0 70 100" };
  P2.cheminee = () => {
    const tr = ton("#4f4a52", 0.02),
      tr2 = ton("#5d5348"),
      tc = ton("#a48452", -0.04),
      tw = ton("#bdb6a8", -0.02),
      R = rng(41);
    let col = "",
      croute = "";
    const S = [
      [36, 88, 17, 9],
      [34, 77, 14.5, 8],
      [37, 66, 12, 7.5],
      [35, 56, 10.5, 7],
      [37, 46, 9, 6.5],
      [36, 37, 7.6, 6],
      [37, 29.5, 6.4, 4.6],
    ];
    {
      const Lf = [],
        Rt = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20,
          y = 96 - u * 69,
          w = 15 * (1 - u) ** 1.3 + 5.2 + 1.2 * Math.sin(u * 17),
          x = 36 + Math.sin(u * 7) * 1.2;
        Lf.push([x - w + 0.8 * Math.sin(u * 23), y]);
        Rt.push([x + w + 0.8 * Math.sin(u * 19 + 1), y]);
      }
      const C0 = [...Lf, ...Rt.reverse()];
      col += ombre(C0, tr, { hk: 0.5, ho: 0.3 }) + grain(C0, tr, 22, 39, 0.9);
    }
    S.forEach(([x, y, rx, ry], i) => {
      (rx *= 0.82), (ry *= 0.7);
      const P = blob(x, y, rx, ry, i * 2.3, 1, 30),
        t = i % 3 === 1 ? tr2 : tr;
      col += ombre(P, t, { hk: 0.5, ho: 0.35 }) + grain(P, t, 6, i + 40, 0.8);
      /* croûtes ocre et blanches */
      const cx = x + (R() - 0.5) * rx,
        cy = y - ry * 0.3;
      croute += path(blob(cx, cy, rx * 0.4, ry * 0.32, i, 0.8, 16), (i % 2 ? tc : tw).b, 0.75) + path(blob(cx - rx * 0.1, cy - ry * 0.1, rx * 0.2, ry * 0.12, i, 1, 12), (i % 2 ? tc : tw).h, 0.5);
    });
    /* petite cheminée latérale */
    const lat = blob(22, 70, 6, 4.5, 3, 1, 22),
      lat2 = blob(18.5, 64.5, 3.8, 3, 1, 1, 18);
    col += ombre(lat, tr, { hk: 0.5 }) + ombre(lat2, tr2, { hk: 0.5 });
    /* bouches */
    const bouche = `<ellipse cx="37" cy="26" rx="4.4" ry="1.6" fill="#15121a"/><ellipse cx="18.5" cy="62" rx="2.2" ry=".9" fill="#15121a"/>`;
    /* fissures de lave */
    const fis = [
      "M28 92Q31 86 30 82Q33 78 32 74",
      "M44 93Q41 88 43 84Q41 80 43 77",
      "M36 95Q37 90 35 87",
    ]
      .map((d) => `<path d="${d}" stroke="#ff9a3c" stroke-width="1.4" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#ffe2a0" stroke-width=".5" stroke-linecap="round" fill="none"/>`)
      .join("");
    const lave = lueur(36, 88, 14, "#ff8a3c", 0.12);
    const fumee = (cls, x, y, L) =>
      anim(
        cls,
        L.map(([dx, dy, du, dl, r], i) => ({ x, y, r, st: `--dx:${dx}px;--dy:${dy}px;animation-duration:${du}s;animation-delay:${dl}s;transform-origin:${x}px ${y}px` })),
        (e, i) => path(blob(e.x, e.y, e.r, e.r * 0.85, i * 1.7, 1, 18), i % 2 ? "#3a3640" : "#4c4852", 0.55) + path(blob(e.x - e.r * 0.3, e.y - e.r * 0.3, e.r * 0.45, e.r * 0.3, i, 1, 12), "#8a8694", 0.25),
      );
    const L1 = [
      [-3, -30, 4.2, -0.2, 3.6],
      [4, -34, 4.6, -1.6, 4.2],
      [-6, -32, 4, -2.9, 3.2],
      [2, -36, 4.4, -3.8, 4.6],
    ];
    return (
      sol(35, 24) +
      lave +
      col +
      croute +
      bouche +
      fis +
      `<g class="dpt-xfl1">${lueur(36, 86, 22, "#ffab55", 0.16)}${fis}</g>` +
      fumee("dpr-xfum", 37, 25, L1) +
      fumee("dpr-xfum", 18.5, 61.5, [
        [-4, -18, 3.8, -1, 2],
        [-2, -20, 4, -3, 2.4],
      ]) +
      fumee("dpt-xfu2", 37, 25, [
        [-6, -40, 1.8, 0.05, 5],
        [5, -44, 1.9, 0.15, 6],
        [0, -48, 2, 0.25, 4.6],
        [-8, -36, 1.7, 0.35, 4],
      ]) +
      bulles("dpt-b", [
        [30, 80, 1.5, -3, -40, 0.3],
        [44, 72, 1.3, 2, -44, 0.45],
        [22, 62, 1.2, -1, -36, 0.55],
      ]) +
      poussiere(36, 95, 34, 0.1)
    );
  };

  /* Vers tubicoles : bouquet de tubes blancs aux panaches rouges ; repos = les panaches ondulent ;
     toucher = ils rentrent d'un coup dans leur tube puis ressortent un à un */
  FORME.tubicoles = { w: 22, ar: 1, vb: "0 0 100 100" };
  P2.tubicoles = () => {
    const tt = [ton("#e6e0d2", -0.08), ton("#d8d2c2", -0.04), ton("#ece6d8", -0.1)],
      tp = [ton("#e0443e", -0.2), ton("#c93a3c", -0.16), ton("#ef5a48", -0.22)],
      R = rng(52);
    const tube = (x, h, pen, w, i) => {
      const t = tt[i % 3],
        y0 = 95,
        [E, Dr, Rf, C] = bande([x, y0], [x + pen * 0.1, y0 - h * 0.4], [x + pen * 0.6, y0 - h * 0.75], [x + pen, y0 - h], (u) => (w / 2) * (1.15 - u * 0.25), 22);
      const [xt, yt] = C[22];
      /* panache : massue rouge plumeuse qui sort de la bouche */
      const tq = tp[i % 3],
        lp = w * (2.4 + R() * 0.6),
        dx = (xt - C[19][0]) * 0.6,
        [PE, PD, PR, PC] = bande([xt, yt + 0.5], [xt + dx * 0.4, yt - lp * 0.35], [xt + dx * 0.8, yt - lp * 0.7], [xt + dx, yt - lp], (u) => w * (0.5 + 0.22 * Math.sin(Math.PI * Math.min(1, u * 1.4))) * (u > 0.82 ? Math.sqrt(Math.max(0, 1 - ((u - 0.82) / 0.18) ** 2)) : 1), 16);
      let pl = peint3([PE, PD, PR], tq, 0.45);
      for (let k = 2; k < 15; k += 2) {
        const [cx, cy] = PC[k],
          hw = w * 0.6;
        pl += `<path d="M${f1(cx - hw)} ${f1(cy)}Q${f1(cx)} ${f1(cy + 1.2)} ${f1(cx + hw)} ${f1(cy)}" stroke="${tq.d}" stroke-opacity=".45" stroke-width=".5" fill="none"/>`;
      }
      let anneaux = "";
      for (let k = 3; k < 21; k += 3) {
        const [cx, cy] = C[k],
          hw = (w / 2) * (1.15 - (k / 22) * 0.25);
        anneaux += `<path d="M${f1(cx - hw)} ${f1(cy)}Q${f1(cx)} ${f1(cy + 1.1)} ${f1(cx + hw)} ${f1(cy)}" stroke="${t.d}" stroke-opacity=".35" stroke-width=".6" fill="none"/>`;
      }
      const plume = G("dpt-xtub", xt, yt, G("dpr-sw2", xt, yt, pl, `animation-duration:${f1(3 + (i % 3) * 0.6)}s;animation-delay:-${f1(i * 0.9)}s`), `animation-delay:${f1((i * 0.13) % 0.7)}s`);
      const col = `<ellipse cx="${f1(xt)}" cy="${f1(yt + 0.4)}" rx="${f1(w * 0.62)}" ry="${f1(w * 0.22)}" fill="${t.h}"/><ellipse cx="${f1(xt)}" cy="${f1(yt + 0.2)}" rx="${f1(w * 0.42)}" ry="${f1(w * 0.13)}" fill="#3a1418" fill-opacity=".8"/>`;
      return { tube: peint3([E, Dr, Rf], t, 0.45) + anneaux, plume, col };
    };
    const L = [
      [30, 58, -10, 4.6],
      [62, 66, 8, 4.8],
      [46, 78, -2, 5.2],
      [54, 52, 3, 4.2],
      [38, 44, -6, 4],
      [72, 40, 10, 3.8],
      [22, 34, -9, 3.4],
      [80, 26, 8, 3],
    ].map(([x, h, p, w], i) => tube(x, h, p, w, i));
    /* moules et petits crabes blancs au pied */
    let pied = "";
    [
      [36, 94, 3.6, 0.4],
      [58, 95, 3.2, -0.3],
      [48, 96, 2.8, 0.1],
      [70, 95, 2.6, 0.5],
    ].forEach(([x, y, r, a]) => (pied += ombre(ell(x, y, r, r * 0.5, a, 18), ton("#4e5664"), { hk: 0.5, ho: 0.5 })));
    return (
      sol(50, 36) +
      L.map((o) => o.plume).join("") +
      L.map((o) => o.tube + o.col).join("") +
      pied +
      bulles("dpr-b", [[47, 14, 1.3, 1, -40, 0, 7]]) +
      bulles("dpt-b", [
        [46, 18, 1.6, -2, -24, 0.1],
        [62, 30, 1.3, 2, -22, 0.2],
        [30, 38, 1.2, -1, -20, 0.3],
      ])
    );
  };

  /* Champignons lumineux : chapeaux bleu-vert phosphorescents tachetés ; repos = la lueur respire, des spores
     montent ; toucher = les chapeaux rebondissent et lâchent un nuage de spores brillantes */
  FORME.champis = { w: 20, ar: 1.15, vb: "0 0 92 80" };
  P2.champis = () => {
    const tpied = ton("#d6dcd2", -0.06),
      LUM2 = ["#6ff0dc", "#86e8a8", "#7ad8f4"];
    let lueurs = "",
      ch = "";
    const champi = (x, h, r, pen, i) => {
      const y0 = 77,
        c = LUM2[i % 3],
        t = { b: mix(c, "#1f4a5a", 0.25), m: mix(c, "#173a4c", 0.5), d: mix(c, "#10283a", 0.7), h: mix(c, "#ffffff", 0.45) },
        [E, Dr, Rf] = bande([x, y0], [x + pen * 0.2, y0 - h * 0.4], [x + pen * 0.7, y0 - h * 0.8], [x + pen, y0 - h], (u) => r * (0.2 - u * 0.05), 14),
        xc = x + pen,
        yc = y0 - h;
      const dome = [];
      for (let k = 0; k <= 24; k++) {
        const a = Math.PI + (k / 24) * Math.PI;
        dome.push([xc + Math.cos(a) * r, yc + Math.sin(a) * r * 0.62]);
      }
      for (let k = 0; k <= 12; k++) dome.push([xc + r - (k / 12) * 2 * r, yc + 0.8 + Math.sin((k / 12) * Math.PI) * r * 0.14]);
      const lam = `<ellipse cx="${f1(xc)}" cy="${f1(yc + 0.9)}" rx="${f1(r * 0.9)}" ry="${f1(r * 0.13)}" fill="${t.d}"/>`;
      let pts = "";
      for (let k = 0; k < 5; k++) {
        const a = Math.PI * (1.15 + k * 0.17),
          rr = r * (0.45 + 0.35 * ((k * 7) % 3) / 2);
        pts += `<circle cx="${f1(xc + Math.cos(a) * rr)}" cy="${f1(yc + Math.sin(a) * rr * 0.6)}" r="${f1(r * 0.09)}" fill="#f2fff8" fill-opacity=".85"/>`;
      }
      lueurs += `<g style="animation-delay:-${f1(i * 0.9)}s;animation-duration:${f1(3 + (i % 3) * 0.7)}s">${lueur(xc, yc - r * 0.2, r * 1.6, c, 0.1)}</g>`;
      ch += G("dpt-xcha", x, y0, peint3([E, Dr, Rf], tpied, 0.4) + lam + ombre(dome, t, { hk: 0.35, ho: 0.6 }) + pts, `animation-delay:${f1(i * 0.08)}s`);
    };
    champi(44, 40, 12, -3, 0);
    champi(62, 28, 9, 5, 1);
    champi(28, 24, 8, -5, 2);
    champi(54, 14, 5.5, 2, 3);
    champi(74, 12, 5, 4, 4);
    champi(18, 10, 4.2, -2, 5);
    const spore = (e) => `<circle cx="${e.x}" cy="${e.y}" r=".9" fill="#d8fff2"/>` + `<circle cx="${e.x}" cy="${e.y}" r="2.2" fill="#9ff6e2" fill-opacity=".25"/>`;
    return (
      sol(46, 32, 77.6) +
      `<g class="dpr-xpu">${lueurs}</g>` +
      ch +
      touffe(36, 77, 3, ton("#4f7a6a"), 3, "dpr-sw2", 3.4, 0.5) +
      flottent("dpr-xmo", [[44, 30, -6, -26, 7, -1], [62, 46, 5, -30, 8, -4], [28, 52, -4, -24, 7.5, -6], [52, 38, 3, -28, 9, -2.5]], spore) +
      flottent("dpt-xpol", [[44, 32, -10, -28, 1.6, 0.15], [48, 30, 8, -30, 1.7, 0.2], [40, 34, -4, -34, 1.6, 0.25], [62, 48, 10, -26, 1.5, 0.3], [30, 54, -10, -22, 1.5, 0.35], [56, 44, 4, -32, 1.8, 0.4]], spore)
    );
  };

  /* Éponge de verre (corbeille de Vénus) : vase en dentelle de silice, couple de crevettes à l'intérieur ;
     repos = un reflet monte le long du treillis ; toucher = le treillis s'illumine de bas en haut, les crevettes bougent */
  FORME.eponge = { w: 15, ar: 0.55, vb: "0 0 55 100" };
  P2.eponge = () => {
    const cx = 27.5,
      by = 94,
      h = 82,
      r = (u) => (3.2 + 8.6 * Math.pow(u, 0.75) + 2.2 * Math.max(0, (u - 0.88) / 0.12) ** 2) * (1 - 0.06 * Math.sin(u * 9)),
      X = (s, u) => [cx + s * r(u) + 1.6 * Math.sin(u * 3.2), by - u * h],
      N = 40;
    const corps = [];
    for (let i = 0; i <= N; i++) corps.push(X(1, i / N));
    for (let i = N; i >= 0; i--) corps.push(X(-1, i / N));
    const tv = ton("#d8e6ea", -0.12);
    const ligne = (f, o = 0.5, w = 0.55, c = "#f4fbff") => {
      let d = "";
      for (let i = 0; i <= 30; i++) {
        const [s, u] = f(i / 30);
        if (u < 0 || u > 1 || Math.abs(s) > 1) continue;
        const [x, y] = X(s, u);
        d += (d ? "L" : "M") + f1(x) + " " + f1(y);
      }
      return d ? `<path d="${d}" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" fill="none"/>` : "";
    };
    let tr = "";
    for (let k = -4; k <= 4; k++) tr += ligne((v) => [k / 4.4, v], 0.42);
    for (let k = -8; k <= 8; k++) tr += ligne((v) => [-1 + 2 * v, (k + v * 8) / 9], 0.28, 0.45) + ligne((v) => [1 - 2 * v, (k + v * 8) / 9], 0.28, 0.45);
    const anneaux = [];
    for (let k = 1; k <= 12; k++) anneaux.push(ligne((v) => [-1 + 2 * v, k / 12.5], 0.6, 0.7));
    const fond = [];
    for (let i = 0; i <= N; i++) fond.push(X(0.78, i / N));
    for (let i = N; i >= 0; i--) fond.push(X(-0.78, i / N));
    const crev = (x, y, s) =>
      `<path d="M${x} ${y}q${3 * s} -2.4 ${6 * s} -.4q-${3 * s} 2.2 -${6 * s} .4Z" fill="#e8a59a" fill-opacity=".8"/><circle cx="${f1(x + 5 * s)}" cy="${f1(y - 0.7)}" r=".45" fill="#1b2633"/>`;
    const racines = [-6, -3, 0, 3, 6]
      .map((dx, i) => `<path d="M${f1(cx + dx * 0.4)} ${by}Q${f1(cx + dx)} ${by + 2} ${f1(cx + dx * 1.8)} ${f1(by + 3.4 - (i % 2))}" stroke="#e6f1f4" stroke-opacity=".5" stroke-width=".6" fill="none"/>`)
      .join("");
    const bord = ell(X(0, 1)[0], by - h, r(1), 1.6, 0, 26);
    return (
      sol(28, 12) +
      racines +
      path(fond, "#24425a", 0.45) +
      G("dpt-xshr", 26, 52, crev(22, 54, 1) + crev(31, 44, -1)) +
      path(corps, tv.b, 0.42) +
      voile(corps, 0.18) +
      tr +
      anneaux.join("") +
      path(bord, "#e9f5f8", 0.35) +
      `<path d="${"M" + bord.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z" stroke="#f4fbff" stroke-opacity=".6" stroke-width=".7" fill="none"/>` +
      serie("dpr-xvit", anneaux.map((s, i) => [s, f1(i * 0.3 - 4.2)]), 4.2) +
      serie("dpt-xfl", anneaux.map((s, i) => [s.replace('stroke-width=".7"', 'stroke-width="1.6"'), f1(i * 0.07)]), 1) +
      bulles("dpt-b", [
        [27, 14, 1.4, -2, -22, 0.5],
        [30, 16, 1.1, 2, -20, 0.65],
      ])
    );
  };

  /* Grappe de cristaux : prismes violets et bleus qui sortent d'un même point ; repos = des reflets scintillent ;
     toucher = les cristaux s'allument l'un après l'autre */
  FORME.cristaux = { w: 20, ar: 1.1, vb: "0 0 88 80" };
  P2.cristaux = () => {
    const TC = [ton("#9c84de", -0.12), ton("#7fa8e6", -0.12), ton("#b49ae8", -0.16), ton("#8ec6ec", -0.14)];
    const L = [
      [44, 76, 9, 30, -0.05, 0],
      [36, 76, 7, 22, -0.42, 1],
      [53, 76, 7.5, 24, 0.36, 3],
      [28, 77, 5.5, 13, -0.85, 2],
      [61, 77, 5.5, 14, 0.8, 1],
      [48, 77, 5, 16, 0.12, 2],
      [40, 77, 4.5, 11, -0.2, 3],
    ].map(([x, y, w, h, a, k]) => prisme(x, y, w, h, a, TC[k]));
    const ordre = [3, 1, 4, 2, 0, 6, 5];
    const flash = ordre.map((i, j) => [path(L[i].c, "#f6f0ff", 0.55), f1(j * 0.11)]);
    const sc = anim(
      "dpr-xsc",
      L.map((p, i) => ({ x: p.bout[0], y: p.bout[1] + 2, st: `transform-origin:${f1(p.bout[0])}px ${f1(p.bout[1] + 2)}px;animation-delay:-${f1((i * 1.13) % 5)}s;animation-duration:${f1(4 + (i % 3))}s` })),
      (e) => `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="1.2" fill="#fbf6ff" fill-opacity=".9"/>`,
    );
    return (
      sol(44, 24, 77.6) +
      `<g class="dpr-xpu" style="animation-duration:3.6s">${lueur(44, 58, 22, "#b89cf0", 0.07)}</g>` +
      ordre.map((i) => L[i].s).join("") +
      [
        [38, 79, 4, 4, -0.5, 1],
        [46, 79.5, 4.4, 3.4, 0.2, 3],
        [52, 79, 3.6, 4, 0.6, 0],
        [32, 79, 3.4, 3, -0.9, 2],
        [58, 79, 3.2, 2.6, 1, 1],
      ]
        .map(([x, y, w, h, a, k]) => prisme(x, y, w, h, a, TC[k], 0.7).s)
        .join("") +
      sc +
      serie("dpt-xfl", flash, 1.1) +
      `<g class="dpt-xfl1">${lueur(44, 56, 30, "#d8c8ff", 0.14)}</g>` +
      etincs([
        [44, 22, 2.6, 0.5],
        [26, 54, 2, 0.25],
        [64, 50, 2, 0.35],
      ])
    );
  };

  /* Plumes de mer : colonies en forme de plume plantées dans le sable ; repos = elles se balancent ;
     toucher = une vague de lumière verte monte le long de chaque plume, elles se rétractent un peu */
  FORME.plumes = { w: 18, ar: 0.8, vb: "0 0 80 100" };
  P2.plumes = () => {
    const T = [ton("#e49a62", -0.06), ton("#efc79a", -0.08), ton("#d9845a", -0.04)];
    const plume = (x, h, pen, k, i) => {
      const t = T[k],
        y0 = 96,
        [E, Dr, Rf, C] = bande([x, y0], [x + pen * 0.1, y0 - h * 0.4], [x + pen * 0.6, y0 - h * 0.75], [x + pen, y0 - h], (u) => 1.6 - u * 0.7, 30);
      let fe = "";
      const fl = [];
      for (let j = 9; j < 30; j += 2) {
        const [px, py] = C[j],
          u = (j - 9) / 21,
          l = h * 0.2 * Math.sin(Math.PI * (0.12 + u * 0.8)) + 1.5,
          f = (sd) => petale(px, py, l, 1.7, -Math.PI / 2 + sd * (1.25 - u * 0.35), j % 4 ? t.b : t.h, 0.95);
        fe += f(-1) + f(1);
        fl.push([petale(px, py, l, 1.7, -Math.PI / 2 - (1.25 - u * 0.35), "#9dffb8", 0.8) + petale(px, py, l, 1.7, -Math.PI / 2 + (1.25 - u * 0.35), "#9dffb8", 0.8), f1(u * 0.7 + i * 0.12)]);
      }
      return G(
        "dpr-sw",
        x,
        y0,
        G("dpt-xplu", x, y0, peint3([E, Dr, Rf], t, 0.4) + fe + serie("dpt-xfl", fl, 0.9), `animation-delay:${f1(i * 0.12)}s`),
        `animation-duration:${f1(4 + i * 0.7)}s;animation-delay:-${f1(i * 1.3)}s`,
      );
    };
    return (
      sol(40, 22) +
      plume(26, 52, -4, 1, 1) +
      plume(54, 44, 5, 2, 2) +
      plume(40, 76, -1, 0, 0) +
      `<g class="dpt-xfl1">${lueur(40, 50, 26, "#9dffb8", 0.08)}</g>` +
      bulles("dpt-b", [
        [40, 22, 1.4, -2, -20, 0.6],
        [26, 46, 1.2, 1, -18, 0.75],
      ])
    );
  };

  /* Ammonite géante : grande coquille enroulée et nacrée, couchée sur le sable ; repos = des reflets de nacre
     glissent ; toucher = la nacre s'irise du centre vers l'ouverture, bulles qui sortent de l'ouverture */
  FORME.ammonite = { w: 24, ar: 1.25, vb: "0 0 100 80" };
  P2.ammonite = () => {
    const cx = 48,
      cy = 42,
      R0 = 33,
      k = 0.085,
      NT = 4.2,
      th1 = 0.5 + 8 * Math.PI,
      th0 = th1 - NT * TAU,
      r = (th) => R0 * Math.exp(k * (th - th1)),
      P = (th, rr) => [cx + Math.cos(th) * rr, cy + Math.sin(th) * rr * 0.94],
      tc = ton("#d6b088", -0.06),
      c0 = mix(tc.d, "#2a3448", 0.1),
      c1 = mix(tc.h, "#fff6e8", 0.2);
    let coq = "";
    const iri = [];
    const n = Math.round(NT * 44);
    for (let i = 0; i < n; i++) {
      const a = th0 + (i / n) * NT * TAU,
        b = a + (NT * TAU) / n,
        ri = (x) => (x - TAU < th0 ? r(x) * 0.25 : r(x - TAU)),
        cote = i % 4 === 0;
      /* tube enroulé : trois bandes, éclairées selon leur pente (en haut à gauche) */
      for (let j = 0; j < 3; j++) {
        const s0 = j / 3,
          s1 = (j + 1) / 3,
          rr = (x, s) => ri(x) + (r(x) - ri(x)) * s,
          Q = [P(a, rr(a, s0)), P(a, rr(a, s1)), P(b, rr(b, s1)), P(b, rr(b, s0))],
          m = (a + b) / 2,
          nn = 2 * ((s0 + s1) / 2) - 1,
          lum = 0.55 - 0.45 * nn * (Math.cos(m) * 0.62 + Math.sin(m) * 0.78) - 0.12 * Math.abs(nn);
        coq += path(Q, mix(c0, c1, Math.max(0, Math.min(1, lum + (cote ? 0.12 : 0)))));
      }
      if (i % 4 === 0 && a > th1 - 2 * TAU) {
        const Q = [P(a, ri(a)), P(a, r(a)), P(b, r(b)), P(b, ri(b))];
        iri.push([path(Q, ["#f4d8ff", "#c8f0ff", "#fff0c8"][(i / 4) % 3], 0.55), f1(((a - th1 + 2 * TAU) / (2 * TAU)) * 0.9)]);
      }
    }
    /* sutures (lignes en zigzag dans les derniers tours) */
    let sut = "";
    for (let j = 0; j < 14; j++) {
      const a = th1 - 2 * TAU + (j / 14) * 2 * TAU,
        ri = r(a - TAU),
        ro = r(a);
      let d = "";
      for (let s2 = 0; s2 <= 8; s2++) {
        const [x, y] = P(a + (s2 % 2 ? 0.04 : -0.02), ri + ((ro - ri) * s2) / 8);
        d += (s2 ? "L" : "M") + f1(x) + " " + f1(y);
      }
      sut += `<path d="${d}" stroke="${tc.d}" stroke-opacity=".3" stroke-width=".5" fill="none"/>`;
    }
    const ra = r(th1 - TAU),
      rb = r(th1),
      [ax, ay] = P(th1, (ra + rb) / 2),
      ouv = ell(ax, ay, (rb - ra) / 2 + 0.4, 2.2, th1, 22),
      levre = [P(th1 - 0.1, ra), P(th1 - 0.1, rb), P(th1 + 0.03, rb + 0.6), P(th1 + 0.03, ra - 0.4)];
    const reflets = flottent("dpr-xmo", [[34, 26, 10, 6, 7, -1], [56, 58, -8, -4, 8, -4]], (e) => `<ellipse cx="${e.x}" cy="${e.y}" rx="5" ry="1.3" fill="#fff6e6" fill-opacity=".3"/>`);
    return (
      sol(48, 34, 77.5) +
      coq +
      sut +
      path(levre, c1, 0.9) +
      path(ouv, "#2a1c18", 0.7) +
      reflets +
      serie("dpt-xfl", iri, 1.1) +
      bulles("dpt-b", [
        [ax + 2, ay - 2, 1.8, 3, -36, 0.4],
        [ax + 3, ay - 1, 1.3, -1, -42, 0.55],
        [ax + 1, ay, 1.1, 2, -46, 0.7],
      ]) +
      poussiere(48, 76, 40, 0.1)
    );
  };

  /* Géode bleue : pierre ronde fendue en deux, bandes d'agate et cristaux bleus à l'intérieur ;
     repos = le cœur bleu luit doucement ; toucher = les cristaux étincellent et la lumière déborde */
  FORME.geode = { w: 22, ar: 1.25, vb: "0 0 100 80" };
  P2.geode = () => {
    const tr = ton("#8a7e72"),
      R = rng(77),
      cx = 50,
      cy = 38,
      /* contour irrégulier de la face coupée, mis à l'échelle k pour les bandes d'agate */
      F = (k, e = 0, n = 60) => {
        const P = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU,
            m = 1 + 0.09 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a + 2) + (0.03 + e) * Math.sin(9 * a + k * 7);
          P.push([cx + Math.cos(a) * 35 * k * m + (1 - k) * 3, cy + Math.sin(a) * 19 * k * m + (1 - k) * 2.5]);
        }
        return P;
      };
    /* croûte : la face coupée vue de biais, puis le dos arrondi qui descend vers le sable */
    const roc = F(1.08).map(([x, y]) => [x, y > cy ? Math.min(76.5, y + (y - cy) * 0.75 + 3) : y - 1]);
    const face = F(1),
      bandes = [
        [0.93, "#c9b9a6"],
        [0.86, "#e9e6e0"],
        [0.8, "#7f9ec4"],
        [0.75, "#cfe0ee"],
      ]
        .map(([k, c]) => path(F(k, 0.02), mix(c, "#6a8ca6", 0.18)))
        .join("");
    const creux = F(0.7, 0.05);
    const bord = `<path d="M${face.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z" stroke="${tr.h}" stroke-opacity=".55" stroke-width=".9" fill="none"/>`;
    let pointes = "";
    for (let i = 0; i < 70; i++) {
      const a = R() * TAU,
        q = 0.35 + 0.65 * Math.sqrt(R()),
        x = cx + 2 + Math.cos(a) * 22 * q,
        y = cy + 2 + Math.sin(a) * 11.5 * q,
        s = 1.6 + R() * 1.8,
        an = a + Math.PI + (R() - 0.5) * 0.6,
        c = R() < 0.5 ? "#8fd0ff" : R() < 0.5 ? "#5c8ee8" : "#c4ecff",
        bx = Math.cos(an),
        by2 = Math.sin(an);
      pointes += path(
        [
          [x - by2 * s * 0.5, y + bx * s * 0.5],
          [x + bx * s * 1.4, y + by2 * s * 1.4],
          [x + by2 * s * 0.5, y - bx * s * 0.5],
        ],
        mix(c, "#2a4c7a", q * 0.3),
        0.9,
      );
    }
    const coeur = lueur(cx + 2, cy + 2, 14, "#7ec8ff", 0.16);
    const sc = anim(
      "dpr-xsc",
      [
        [40, 36],
        [62, 40],
        [50, 46],
        [58, 33],
        [44, 43],
      ].map(([x, y], i) => ({ x, y, st: `transform-origin:${x}px ${y}px;animation-delay:-${f1(i * 1.1)}s;animation-duration:${f1(4 + (i % 3))}s` })),
      (e) => `<circle cx="${e.x}" cy="${e.y}" r="1.1" fill="#f2fbff"/>`,
    );
    return (
      sol(50, 38, 77) +
      ombre(roc, tr, { hk: 0.5, ho: 0.35 }) +
      grain(roc, tr, 18, 7) +
      path(face, mix("#b7a896", "#6a8ca6", 0.2)) +
      bandes +
      path(creux, "#1e3a66") +
      `<g class="dpr-xpu" style="animation-duration:3.4s">${coeur}</g>` +
      pointes +
      voile(creux, 0.2) +
      bord +
      sc +
      `<g class="dpt-xfl1">${lueur(52, 40, 32, "#bfe6ff", 0.16)}</g>` +
      etincs([
        [40, 36, 2.6, 0.1],
        [62, 42, 2.4, 0.25],
        [52, 30, 2, 0.4],
        [46, 46, 2, 0.55],
      ])
    );
  };

  /* Rocher phosphorescent : rocher sombre couvert de taches de lichen lumineux ; repos = les taches s'allument
     tour à tour ; toucher = tout le rocher s'illumine et des particules lumineuses s'envolent */
  FORME.phospho = { w: 24, ar: 1.4, vb: "0 0 112 80" };
  P2.phospho = () => {
    const tr = ton("#3f4a5c", 0.04),
      tr2 = ton("#4a5466", 0.02),
      R = rng(91);
    const r1 = blob(52, 52, 36, 24, 2.4, 0.95, 48),
      r2 = blob(84, 64, 16, 12, 0.8, 0.95, 32),
      r3 = blob(24, 66, 13, 9, 3.3, 0.95, 28);
    const C = ["#5ff2d8", "#8cf59a", "#6ad4ff"];
    const taches = [];
    [
      [40, 40, 6, 0],
      [62, 36, 5, 1],
      [52, 54, 7, 2],
      [30, 56, 4, 1],
      [74, 50, 4.5, 0],
      [84, 60, 4, 2],
      [22, 64, 3.5, 0],
      [48, 30, 3.4, 1],
      [66, 60, 3.6, 0],
    ].forEach(([x, y, s, k], i) => {
      let o = lueur(x, y, s * 1.8, C[k], 0.12);
      for (let j = 0; j < 9; j++) {
        const a = R() * TAU,
          d = Math.sqrt(R()) * s;
        o += `<circle cx="${f1(x + Math.cos(a) * d)}" cy="${f1(y + Math.sin(a) * d * 0.7)}" r="${f1(0.5 + R() * 1)}" fill="${mix(C[k], "#ffffff", 0.35)}" fill-opacity=".9"/>`;
      }
      taches.push([o, f1(-i * 0.7)]);
    });
    const part = (e) => `<circle cx="${e.x}" cy="${e.y}" r=".9" fill="#e6fff6"/><circle cx="${e.x}" cy="${e.y}" r="2.4" fill="#7ff2dc" fill-opacity=".25"/>`;
    return (
      sol(56, 46, 77.4) +
      ombre(r3, tr2, { hk: 0.5, ho: 0.3 }) +
      ombre(r1, tr, { hk: 0.5, ho: 0.3 }) +
      grain(r1, tr, 18, 8) +
      ombre(r2, tr2, { hk: 0.5, ho: 0.3 }) +
      serie("dpr-xpu", taches, 3.2) +
      `<g class="dpt-xfl1">${lueur(52, 50, 40, "#8cf5d8", 0.1)}</g>` +
      flottent("dpr-xmo", [[52, 50, -4, -30, 8, -2], [74, 48, 5, -26, 9, -6]], part) +
      flottent("dpt-xpol", [[40, 40, -8, -30, 1.6, 0.1], [62, 36, 6, -32, 1.7, 0.2], [52, 52, -2, -36, 1.8, 0.25], [74, 50, 10, -26, 1.6, 0.3], [30, 56, -10, -24, 1.5, 0.35]], part)
    );
  };

  /* ==================== Lot 4 : Grand récif et Étoiles ==================== */
  const { dans } = AQPEINT.O;
  /* petit poisson de récif (corps en goutte, queue en V), tourné vers la droite si d = 1 */
  const poissonP = (x, y, s, c, d = 1) => {
    const t = ton(c, -0.1),
      P = [];
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * TAU;
      P.push([x + d * Math.cos(a) * 2.6 * s * (Math.cos(a) > 0 ? 1 : 0.85), y + Math.sin(a) * 1.15 * s]);
    }
    return (
      path([[x - d * 2 * s, y], [x - d * 3.5 * s, y - 1.3 * s], [x - d * 3.2 * s, y], [x - d * 3.5 * s, y + 1.3 * s]], t.m) +
      path(P, t.b) +
      path(P.slice(8, 15).concat([[x, y]]), t.h, 0.5) +
      `<circle cx="${f1(x + d * 1.6 * s)}" cy="${f1(y - 0.25 * s)}" r="${f1(0.38 * s)}" fill="#14202c"/>`
    );
  };
  /* banc : poissons qui vont et viennent au repos (dpr-xban) et se dispersent au toucher (dpt-xsca) */
  const banc = (L, c) =>
    L.map(([x, y, s, d, dx, dy, i]) => G("dpt-xsca", x, y, G("dpr-xban", x, y, poissonP(x, y, s, c, d), `animation-duration:${f1(3.2 + (i % 3) * 0.7)}s;animation-delay:-${f1(i * 0.9)}s`), `--dx:${dx}px;--dy:${dy}px;animation-delay:${f1(i * 0.05)}s`)).join("");

  /* Grotte de récif : bloc de récif percé d'une grotte sombre, coraux sur le dessus, petits poissons devant ;
     repos = le banc va et vient devant l'entrée ; toucher = une murène sort la tête puis rentre */
  FORME.grotterec = { w: 28, ar: 1.33, vb: "0 0 120 90" };
  P2.grotterec = () => {
    const tr = ton("#9a8a78", 0.02),
      tr2 = ton("#8c7f74", 0.05);
    const roc = blob(60, 60, 50, 30, 1.2, 0.95, 56),
      roc2 = blob(96, 70, 18, 16, 2.4, 0.95, 30);
    const ouv = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      ouv.push([56 + Math.cos(a) * 17 * (1 + 0.06 * Math.sin(a * 5)), 87 + Math.sin(a) * 26]);
    }
    const ouvF = ouv.map(([x, y]) => [x + (x - 56) * -0.15, y + (87 - y) * 0.12]);
    /* murène : tête jaune-vert tachetée, bouche entrouverte */
    const tm = ton("#a8a24a", -0.06),
      tete = blob(56, 72, 7, 5, 1, 1, 22);
    const murene = G(
      "dpt-xmur",
      56,
      84,
      path([[51, 86.5], [51, 74], [61, 74], [61, 86.5]], tm.m) +
        ombre(tete, tm, { hk: 0.5, ho: 0.5 }) +
        `<circle cx="58.6" cy="69.6" r="1.1" fill="#f3f0d8"/><circle cx="58.9" cy="69.6" r=".6" fill="#14202c"/><path d="M57 74.6Q60 75.6 63 73.8" stroke="${tm.d}" stroke-width=".8" fill="none"/>` +
        [[52, 76], [55, 79], [59, 77], [53, 82], [60, 83]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="${tm.d}" fill-opacity=".6"/>`).join(""),
    );
    /* coraux sur le dessus */
    const tc = [ton("#d98a8a", -0.06), ton("#e0b060", -0.06), ton("#9c7ac8", -0.08), ton("#6fb5a0", -0.04)];
    let cor = "";
    [[34, 34, 0], [52, 31, 1], [70, 32, 2], [86, 40, 3], [22, 44, 1]].forEach(([x, y, k], i) => {
      const t = tc[k];
      if (k === 0 || k === 2)
        for (let j = 0; j < 4; j++) cor += branche(x, y + 2, x + (j - 1.5) * 3.4, y - 7 - (j % 2) * 3, 2.2, t).join("");
      else cor += ombre(blob(x, y, 6, 4.2, i, 0.9, 20), t, { hk: 0.4, ho: 0.5 }) + grain(blob(x, y, 6, 4.2, i, 0.9, 20), t, 6, i + 3, 0.6);
    });
    return (
      sol(60, 52, 89) +
      ombre(roc, tr, { hk: 0.5, ho: 0.35 }) +
      grain(roc, tr, 22, 11) +
      ombre(roc2, tr2, { hk: 0.5, ho: 0.35 }) +
      path(ouv, "#16222e") +
      path(ouvF, "#0c141c") +
      murene +
      path(cut(ouv, 0, -1, -70), tr.d, 0.35) +
      cor +
      touffe(104, 56, 5, ton("#6aa06a"), 3, "dpr-sw2", 3.2, 0.3) +
      banc(
        [
          [40, 70, 1, 1, -14, -10, 0],
          [46, 64, 0.9, 1, -6, -16, 1],
          [72, 68, 1, -1, 16, -8, 2],
          [66, 74, 0.85, -1, 12, -14, 3],
        ],
        "#c8d8e8",
      ) +
      bulles("dpt-b", [
        [56, 66, 1.6, 2, -36, 0.4],
        [58, 64, 1.2, -1, -40, 0.55],
      ])
    );
  };

  /* Gorgone éventail : grand éventail de branches pourpres en filet ; repos = il ondule lentement ;
     toucher = il se plie dans le courant et ses polypes s'allument de la base vers le bord */
  FORME.gorgone = { w: 26, ar: 1.05, vb: "0 0 105 100" };
  P2.gorgone = () => {
    const t = ton("#b0507a", -0.12),
      R = rng(63),
      pts = [[], [], [], [], [], [], [], []];
    let br = "",
      pol = ["", "", "", "", "", "", "", ""];
    const pousse = (x, y, a, l, w, d) => {
      const x2 = x + Math.cos(a) * l,
        y2 = y + Math.sin(a) * l;
      br += branche(x, y, x2, y2, w, t).join("");
      pts[d].push([x2, y2, a]);
      for (let k = 0; k < 2; k++) {
        const u = 0.3 + k * 0.4;
        pol[d] += `<circle cx="${f1(x + (x2 - x) * u)}" cy="${f1(y + (y2 - y) * u)}" r=".5" fill="#f0c8e8" fill-opacity=".85"/>`;
      }
      if (d < 6) {
        const sp = 0.2 + R() * 0.08,
          b = a + (-Math.PI / 2 - a) * 0.15;
        pousse(x2, y2, b - sp, l * 0.86, w * 0.74, d + 1);
        pousse(x2, y2, b + sp, l * 0.86, w * 0.74, d + 1);
      }
    };
    br += branche(52, 96, 52, 86, 4.4, t).join("");
    [-1.05, -0.35, 0.35, 1.05].forEach((da) => pousse(52, 86, -Math.PI / 2 + da, 10, 2.8, 1));
    /* filet : relie les points voisins d'un même niveau */
    let filet = "";
    pts.forEach((L, d) => {
      if (d < 2) return;
      L.sort((a, b) => a[2] - b[2]);
      for (let i = 0; i < L.length - 1; i++)
        if (Math.hypot(L[i][0] - L[i + 1][0], L[i][1] - L[i + 1][1]) < 11)
          filet += `<path d="M${f1(L[i][0])} ${f1(L[i][1])}Q${f1((L[i][0] + L[i + 1][0]) / 2)} ${f1((L[i][1] + L[i + 1][1]) / 2 + 1.5)} ${f1(L[i + 1][0])} ${f1(L[i + 1][1])}" stroke="${t.m}" stroke-width=".7" fill="none"/>`;
    });
    return (
      sol(52, 20) +
      G("dpr-sw", 52, 96, G("dpt-xgor", 52, 96, filet + br + pol.join("") + serie("dpt-xfl", pol.map((s, d) => [s.replace(/r="\.5" fill="#f0c8e8" fill-opacity="\.85"/g, 'r="1.1" fill="#fff4f8"'), f1(d * 0.12)]), 1)), "animation-duration:5.2s") +
      bulles("dpt-b", [[60, 30, 1.4, 3, -20, 0.5]])
    );
  };

  /* Corail cerveau : dôme aux sillons sinueux ; repos = des reflets de lumière glissent dessus ;
     toucher = les sillons s'allument du sommet vers la base, une bulle s'échappe */
  FORME.cerveau = { w: 24, ar: 1.4, vb: "0 0 112 80" };
  P2.cerveau = () => {
    const t = ton("#a8b070", -0.04),
      cx = 56,
      cy = 76,
      rx = 46,
      ry = 40;
    const dome = [];
    for (let i = 0; i <= 48; i++) {
      const a = Math.PI + (i / 48) * Math.PI,
        m = 1 + 0.03 * Math.sin(a * 7);
      dome.push([cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m]);
    }
    const sil = [];
    for (let k = 0; k <= 10; k++) {
      const v = k / 11.5;
      let d = "",
        r2 = "",
        on = 0;
      const rk = rx * (1 - v * 0.92),
        hk = ry * (1 - v);
      for (let x = cx - rk; x <= cx + rk; x += 1.2) {
        const q = (x - cx) / rk,
          h = Math.sqrt(Math.max(0, 1 - q * q)),
          y = cy - h * hk + 1.05 * Math.sin(x * 0.34 + k * 0.8 + 1.8 * Math.sin(x * 0.06 + k * 0.5)) * Math.min(1, h * 3);
        if (dans(dome, x, y) && dans(dome, x, y - 1.5)) (d += (on ? "L" : "M") + f1(x) + " " + f1(y)), (r2 += (on ? "L" : "M") + f1(x) + " " + f1(y - 1.1)), (on = 1);
        else on = 0;
      }
      sil.push([d, r2]);
    }
    const sillons = sil.map(([d, r2]) => `<path d="${r2}" stroke="${t.h}" stroke-opacity=".55" stroke-width="1" fill="none"/><path d="${d}" stroke="${t.d}" stroke-opacity=".6" stroke-width=".9" fill="none"/>`).join("");
    const cau = flottent("dpr-xcau", [[36, 50, 20, 2, 9, -1], [70, 58, 16, -1, 11, -5]], (e) => `<ellipse cx="${e.x}" cy="${e.y}" rx="8" ry="2" fill="#f4fbff" fill-opacity=".16"/>`);
    return (
      sol(56, 46, 77.6) +
      ombre(dome, t, { hk: 0.45, ho: 0.35 }) +
      sillons +
      cau +
      serie("dpt-xfl", sil.map(([d], i) => [`<path d="${d}" stroke="#f6ffd8" stroke-opacity=".8" stroke-width="1.3" fill="none"/>`, f1(i * 0.07)]), 0.9) +
      bulles("dpr-b", [[60, 36, 1.2, 1, -40, 0, 8]]) +
      bulles("dpt-b", [[56, 36, 1.8, 2, -36, 0.6]])
    );
  };

  /* Acropora tabulaire : grande table de corail sur un pied court, chromis bleu-vert au-dessus ;
     repos = les chromis vont et viennent ; toucher = ils plongent se cacher sous la table puis ressortent */
  FORME.acropora = { w: 30, ar: 1.55, vb: "0 0 140 90" };
  P2.acropora = () => {
    const t = ton("#c0a878", -0.06),
      R = rng(88);
    const pied = bande([66, 88], [67, 78], [69, 66], [70, 56], (u) => 5.4 - u * 2, 14);
    const dessous = blob(70, 54, 56, 9, 1.6, 1, 56),
      dessus = blob(70, 50, 55, 8.5, 1.6, 1, 56);
    let grains = "";
    for (let i = 0; i < 90; i++) {
      const a = R() * TAU,
        q = Math.sqrt(R()),
        x = 70 + Math.cos(a) * 52 * q,
        y = 50 + Math.sin(a) * 7.6 * q;
      grains += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(0.5 + R() * 0.6)}" fill="${R() < 0.6 ? t.h : t.d}" fill-opacity=".5"/>`;
    }
    let bord = "";
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI,
        x = 70 + Math.cos(a) * 55,
        y = 55 + Math.sin(a) * 8.5;
      bord += `<path d="M${f1(x)} ${f1(y - 1)}l${f1(Math.cos(a) * 1.5)} 2.6" stroke="${t.m}" stroke-width="1.4" stroke-linecap="round"/>`;
    }
    const chromis = (L) =>
      L.map(([x, y, s, d, i]) => G("dpt-xdive", x, y, G("dpr-xban", x, y, poissonP(x, y, s, "#6fd0c0", d), `animation-duration:${f1(3 + (i % 3) * 0.8)}s;animation-delay:-${f1(i * 0.7)}s`), `animation-delay:${f1(i * 0.06)}s`)).join("");
    return (
      sol(70, 30, 89) +
      peint3(pied, t, 0.35) +
      path(dessous, t.d) +
      path(cut(dessous, 0, 1, 54), t.m) +
      bord +
      ombre(dessus, t, { hk: 0.35, ho: 0.4 }) +
      grains +
      chromis([
        [44, 34, 1.1, 1, 0],
        [60, 28, 1, 1, 1],
        [78, 32, 1.1, -1, 2],
        [94, 26, 0.95, -1, 3],
        [52, 22, 0.9, 1, 4],
        [86, 38, 1, -1, 5],
      ]) +
      bulles("dpt-b", [[70, 40, 1.4, 2, -26, 0.6]])
    );
  };

  /* Éponges tubes : tubes jaunes et violets aux bords ouverts ; repos = de fines particules sortent des tubes ;
     toucher = les tubes se contractent et soufflent un petit nuage */
  FORME.tubes = { w: 18, ar: 0.8, vb: "0 0 80 100" };
  P2.tubes = () => {
    const T = [ton("#e8b040", -0.08), ton("#e8903a", -0.06), ton("#9a70c0", -0.08)];
    let o = "",
      sorties = [];
    [
      [26, 54, -4, 8, 0],
      [40, 78, 1, 9.5, 1],
      [54, 62, 4, 8.5, 0],
      [32, 38, -7, 6.5, 2],
      [62, 40, 8, 6.5, 1],
    ].forEach(([x, h, p, w, k], i) => {
      const t = T[k],
        y0 = 96,
        [E, Dr, Rf, C] = bande([x, y0], [x + p * 0.2, y0 - h * 0.4], [x + p * 0.7, y0 - h * 0.8], [x + p, y0 - h], (u) => (w / 2) * (0.85 + 0.25 * u), 18);
      const [xt, yt] = C[18];
      sorties.push([xt, yt]);
      o += G(
        "dpt-xtbs",
        x,
        y0,
        peint3([E, Dr, Rf], t, 0.4) +
          grain(E, t, 10, i + 20, 0.6) +
          `<ellipse cx="${f1(xt)}" cy="${f1(yt)}" rx="${f1(w * 0.56)}" ry="${f1(w * 0.2)}" fill="${t.h}"/><ellipse cx="${f1(xt)}" cy="${f1(yt + 0.3)}" rx="${f1(w * 0.42)}" ry="${f1(w * 0.13)}" fill="${t.d}"/>`,
        `animation-delay:${f1(i * 0.07)}s`,
      );
    });
    const part = (e) => `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r=".7" fill="#fff6dc" fill-opacity=".8"/>`;
    const nuage = (cls, L) =>
      anim(cls, L, (e, i) => path(blob(e.x, e.y, e.r, e.r * 0.8, i, 1, 16), "#e8eef2", 0.35));
    return (
      sol(44, 26) +
      o +
      flottent("dpr-xmo", sorties.slice(0, 3).map(([x, y], i) => [x, y - 2, (i - 1) * 3, -22, 6 + i, -i * 2]), part) +
      nuage(
        "dpt-xfu2",
        sorties.map(([x, y], i) => ({ x, y: y - 2, r: 3 + (i % 2), st: `--dx:${(i - 2) * 2}px;--dy:-18px;animation-duration:1.6s;animation-delay:${f1(0.15 + i * 0.06)}s;transform-origin:${f1(x)}px ${f1(y)}px` })),
      )
    );
  };

  /* Coraux mous : trois arbres de polypes roses et lilas aux troncs translucides ; repos = ils respirent et
     se balancent ; toucher = ils se dégonflent puis se regonflent doucement */
  FORME.mous = { w: 24, ar: 1.1, vb: "0 0 100 90" };
  P2.mous = () => {
    const C = [ton("#e890b0", -0.12), ton("#c8a0e0", -0.12), ton("#f0a880", -0.12)],
      R = rng(31);
    const arbre = (x, h, s, k, i) => {
      const t = C[k],
        y0 = 87,
        [E, Dr, Rf, Cc] = bande([x, y0], [x - 2, y0 - h * 0.4], [x + 2, y0 - h * 0.75], [x, y0 - h], (u) => s * (3.6 - u * 1.6), 16);
      let br = "",
        pol = "";
      const bouts = [];
      const pousse = (px, py, a, l, w, d) => {
        const x2 = px + Math.cos(a) * l,
          y2 = py + Math.sin(a) * l;
        br += `<path d="M${f1(px)} ${f1(py)}L${f1(x2)} ${f1(y2)}" stroke="${mix(t.h, "#ffffff", 0.2)}" stroke-opacity=".6" stroke-width="${f1(w)}" stroke-linecap="round"/>`;
        if (d) {
          pousse(x2, y2, a - 0.5 - R() * 0.2, l * 0.75, w * 0.7, d - 1);
          pousse(x2, y2, a + 0.5 + R() * 0.2, l * 0.75, w * 0.7, d - 1);
        } else bouts.push([x2, y2]);
      };
      const [xt, yt] = Cc[16];
      pousse(xt, yt, -Math.PI / 2 - 0.5, 9 * s, 2.4 * s, 2);
      pousse(xt, yt, -Math.PI / 2 + 0.5, 9 * s, 2.4 * s, 2);
      pousse(Cc[10][0], Cc[10][1], Math.PI + 0.6, 8 * s, 2 * s, 1);
      pousse(Cc[9][0], Cc[9][1], -0.6, 8 * s, 2 * s, 1);
      bouts.forEach(([bx, by], j) => {
        pol += ombre(blob(bx, by, 4.6 * s, 3.8 * s, j + i, 1, 18), t, { hk: 0.45, ho: 0.5 });
        for (let q = 0; q < 6; q++) pol += `<circle cx="${f1(bx + (R() - 0.5) * 7 * s)}" cy="${f1(by + (R() - 0.6) * 5 * s)}" r="${f1(0.7 * s)}" fill="#fff0f6" fill-opacity=".75"/>`;
      });
      return G("dpr-sw", x, y0, G("dpt-xdef", x, y0, G("dpr-xres", x, y0, path(E, mix(t.b, "#ffffff", 0.25), 0.7) + path(Dr, t.m, 0.5) + br + pol, `animation-duration:${f1(4 + i)}s;animation-delay:-${f1(i * 1.4)}s`), `animation-delay:${f1(i * 0.12)}s`), `animation-duration:${f1(4.6 + i * 0.6)}s;animation-delay:-${f1(i * 1.1)}s`);
    };
    return sol(50, 34, 87.6) + arbre(28, 32, 0.85, 1, 1) + arbre(74, 28, 0.8, 2, 2) + arbre(50, 44, 1.05, 0, 0) + bulles("dpt-b", [[50, 30, 1.4, 2, -22, 0.4]]);
  };

  /* Patate de corail : gros pâté de récif où poussent corail cerveau, branches, assiette et éponge,
     anthias orangés autour ; repos = les anthias nagent ; toucher = ils s'éparpillent puis reviennent */
  FORME.patate = { w: 28, ar: 1.33, vb: "0 0 120 90" };
  P2.patate = () => {
    const tb = ton("#a89478", 0.02),
      tc = ton("#b4b872", -0.04),
      tbr = ton("#d88a9a", -0.08),
      tp = ton("#8fa8d0", -0.06),
      tv = ton("#9070b8", -0.06);
    const masse = blob(60, 62, 46, 26, 0.7, 0.95, 56);
    const cerv = blob(42, 52, 16, 11, 2, 1, 32);
    let sil = "";
    for (let k = 1; k < 5; k++) {
      let d = "";
      for (let x = 28; x <= 56; x += 1) {
        const y = 52 - Math.sqrt(Math.max(0, 1 - ((x - 42) / 16) ** 2)) * 11 * (1 - k / 5) + 1.2 * Math.sin(x * 0.5 + k * 2);
        if (dans(cerv, x, y)) d += (d ? "L" : "M") + f1(x) + " " + f1(y);
      }
      sil += `<path d="${d}" stroke="${tc.d}" stroke-opacity=".5" stroke-width=".8" fill="none"/>`;
    }
    let bran = "";
    [[70, 42, -0.7], [74, 40, -0.2], [78, 41, 0.3], [82, 43, 0.8], [76, 44, 0]].forEach(([x, y, a]) => {
      const x2 = x + Math.sin(a) * 12,
        y2 = y - Math.cos(a) * 12;
      bran += branche(x, y, x2, y2, 2.6, tbr).join("") + branche(x2 - Math.sin(a) * 5, y2 + Math.cos(a) * 5, x2 + 3, y2 - 2, 1.8, tbr).join("");
    });
    const assiette = blob(96, 56, 14, 3.6, 1, 1, 28);
    const eponge = bande([24, 70], [22, 62], [24, 56], [22, 50], () => 3.2, 12);
    return (
      sol(60, 48, 88) +
      ombre(masse, tb, { hk: 0.5, ho: 0.35 }) +
      grain(masse, tb, 24, 5) +
      bran +
      ombre(cerv, tc, { hk: 0.45, ho: 0.4 }) +
      sil +
      ombre(assiette, tp, { hk: 0.4, ho: 0.5 }) +
      peint3(eponge, tv, 0.4) +
      `<ellipse cx="22" cy="50" rx="2.6" ry="1" fill="${tv.d}"/>` +
      touffe(58, 40, 4, ton("#6aa06a"), 3, "dpr-sw2", 3.3, 0.4) +
      banc(
        [
          [34, 30, 1, 1, -18, -10, 0],
          [50, 24, 0.9, 1, -8, -18, 1],
          [86, 28, 1, -1, 18, -12, 2],
          [100, 38, 0.9, -1, 20, -6, 3],
          [64, 20, 0.85, 1, 4, -20, 4],
        ],
        "#f0a070",
      ) +
      bulles("dpt-b", [[60, 36, 1.5, 2, -30, 0.3]])
    );
  };

  /* Fusée échouée : vieille fusée rouge et crème couchée sur ses ailerons, hublot allumé, algues ;
     repos = le hublot clignote, des bulles s'échappent d'une fissure ; toucher = le moteur tousse : la fusée
     tremble, une flamme et un nuage de bulles sortent de la tuyère */
  FORME.fusee = { w: 30, ar: 1.2, vb: "0 0 120 100" };
  P2.fusee = () => {
    const a = -0.42,
      ox = 30,
      oy = 73,
      ca = Math.cos(a),
      sa = Math.sin(a),
      W = (lx, ly) => [ox + lx * ca - ly * sa, oy + lx * sa + ly * ca],
      Lg = 82,
      r = (u) => 11 * (u < 0.1 ? 0.82 + u * 1.8 : u > 0.62 ? Math.sqrt(Math.max(0, 1 - ((u - 0.62) / 0.38) ** 2)) : 1),
      tc = ton("#e8dcc4", -0.06),
      tr = ton("#c8484a", -0.08),
      tm = ton("#8a96a4");
    const corps = [];
    for (let i = 0; i <= 40; i++) corps.push(W((i / 40) * Lg, -r(i / 40)));
    for (let i = 40; i >= 0; i--) corps.push(W((i / 40) * Lg, r(i / 40)));
    const bandeR = (u0, u1) => {
      const P = [];
      for (let i = 0; i <= 8; i++) {
        const u = u0 + ((u1 - u0) * i) / 8;
        P.push(W(u * Lg, -r(u)));
      }
      for (let i = 8; i >= 0; i--) {
        const u = u0 + ((u1 - u0) * i) / 8;
        P.push(W(u * Lg, r(u)));
      }
      return P;
    };
    const nez = bandeR(0.78, 1);
    const aileron = (sd) => [W(4, sd * 9), W(18, sd * 10.5), W(4, sd * 22), W(-6, sd * 22)];
    const aileronC = [W(2, -1.5), W(16, -1.5), W(4, 1.5), W(-4, 1.5)];
    const tuy = [W(0, -7), W(0, 7), W(-7, 9.5), W(-7, -9.5)];
    const [hx, hy] = W(Lg * 0.5, -1.5);
    const hublot = `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="6" fill="${tm.m}"/><circle cx="${f1(hx)}" cy="${f1(hy)}" r="4.4" fill="#ffe8a0"/>`;
    const lum = `<g class="dpr-xpu" style="animation-duration:1.8s">${lueur(hx, hy, 10, "#ffe08a", 0.16)}<circle cx="${f1(hx - 1.2)}" cy="${f1(hy - 1.3)}" r="1.4" fill="#fffbe8"/></g>`;
    const rivets = [0.2, 0.3, 0.4, 0.6, 0.7].map((u) => W(u * Lg, -r(u) * 0.75)).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r=".6" fill="${tc.d}"/>`).join("");
    const rouille = [[0.35, 0.4], [0.58, -0.2], [0.24, -0.5]].map(([u, v], i) => {
      const [x, y] = W(u * Lg, v * r(u));
      return path(blob(x, y, 3 + i, 2, i, 1, 14), "#a0704a", 0.4);
    }).join("");
    const [nx, ny] = W(-8, 0);
    const [fx, fy] = W(Lg * 0.66, -r(0.66) * 0.6);
    const algue1 = G("dpr-sw", fx, fy, path([[fx - 1, fy], [fx - 2, fy - 10], [fx + 1, fy - 16], [fx + 0.5, fy - 8], [fx + 1.5, fy]], ton("#6aa06a").b), "animation-duration:3.4s");
    const nuage = anim(
      "dpt-xfu2",
      [[-3, 2, 3.5], [-8, -6, 4.5], [-14, 0, 4], [-10, -12, 3.6]].map(([dx, dy, rr], i) => ({ x: nx, y: ny, r: rr, st: `--dx:${dx * 1.6}px;--dy:${dy * 1.4 - 10}px;animation-duration:1.5s;animation-delay:${f1(0.2 + i * 0.12)}s;transform-origin:${f1(nx)}px ${f1(ny)}px` })),
      (e, i) => path(blob(e.x, e.y, e.r, e.r * 0.85, i, 1, 16), "#e6eef4", 0.45),
    );
    const flamme = `<g class="dpt-xfl1">${lueur(nx, ny, 12, "#ffb060", 0.2)}${path([W(-6, -5), W(-20, 0), W(-6, 5)], "#ffc870", 0.9)}${path([W(-6, -2.6), W(-13, 0), W(-6, 2.6)], "#fff2c0")}</g>`;
    return (
      sol(62, 42, 92) +
      path(aileron(1), tr.m) +
      G(
        "dpt-xfus",
        44,
        86,
        path(tuy, tm.m) +
          path(cut(tuy, -sa, ca, -sa * ox + ca * oy), tm.d) +
          ombre(corps, tc, { hk: 0.4, ho: 0.45 }) +
          path(bandeR(0.12, 0.2), tr.b) +
          path(nez, tr.b) +
          voile(corps, 0.18) +
          rouille +
          rivets +
          hublot +
          lum +
          path(aileronC, tr.b) +
          path(aileron(-1), tr.b) +
          path(aileron(-1).slice(1, 3).concat([W(6, -12)]), tr.h, 0.4) +
          algue1 +
          flamme,
      ) +
      bulles("dpr-b", [[fx + 4, fy + 2, 1.2, 2, -46, 0, 6]]) +
      nuage +
      bulles("dpt-b", [
        [nx, ny - 2, 1.6, -4, -34, 0.3],
        [nx + 2, ny - 4, 1.2, 2, -40, 0.45],
      ]) +
      poussiere(40, 92, 30, 0.15)
    );
  };

  /* Météorite : roche sombre à facettes, fissures qui luisent violet et bleu ; repos = les fissures respirent,
     de la poussière d'étoile scintille ; toucher = les fissures s'embrasent, étincelles ; visite = la seiche se
     pose dessus en prenant la couleur de la roche (.pmet ; dpv-met : les fissures s'atténuent) */
  FORME.meteorite = { w: 24, ar: 1.25, vb: "0 0 100 80" };
  P2.meteorite = () => {
    const t = ton("#4a4652", 0.02),
      t2 = ton("#5a5460", 0.02),
      R = rng(19);
    const roc = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU,
        rr = 1 + (R() - 0.5) * 0.18;
      roc.push([50 + Math.cos(a) * 38 * rr, Math.min(76, 52 + Math.sin(a) * 24 * rr)]);
    }
    /* facettes : triangles depuis un point haut à gauche, éclairées selon leur direction */
    let fac = "";
    const c0 = [44, 44];
    for (let i = 0; i < roc.length; i++) {
      const p = roc[i],
        q = roc[(i + 1) % roc.length],
        mx = (p[0] + q[0]) / 2 - c0[0],
        my = (p[1] + q[1]) / 2 - c0[1],
        l = Math.hypot(mx, my) || 1,
        lum = -(mx / l) * 0.62 - (my / l) * 0.78;
      fac += path([c0, p, q], lum > 0.3 ? t.h : lum > -0.2 ? t2.b : lum > -0.6 ? t.m : t.d, lum > 0.3 ? 0.55 : 1);
    }
    let crat = "";
    [[34, 52, 5, 2.4], [62, 44, 4, 2], [56, 62, 3.4, 1.6], [72, 58, 2.6, 1.3]].forEach(([x, y, rx, ry]) => (crat += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${t.d}" fill-opacity=".7"/><path d="M${x - rx} ${y}Q${x} ${y + ry * 1.6} ${x + rx} ${y}" stroke="${t.h}" stroke-opacity=".5" stroke-width=".7" fill="none"/>`));
    const fis = ["M30 44L38 50L36 58L44 64", "M56 34L60 42L70 46L74 54", "M48 70L54 62L62 66"];
    const fisS = (c, w) => fis.map((d) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`).join("");
    const lueurs = `<g class="dpv-met"><g class="dpr-xpu" style="animation-duration:3.2s">${lueur(40, 54, 12, "#b48cff", 0.12)}${lueur(66, 46, 11, "#7ad0ff", 0.12)}${fisS("#b89cff", 1.8)}${fisS("#f2eaff", 0.6)}</g></g>`;
    const sc = anim(
      "dpr-xsc",
      [[24, 36], [80, 40], [50, 26], [86, 62]].map(([x, y], i) => ({ x, y, st: `transform-origin:${x}px ${y}px;animation-delay:-${f1(i * 1.3)}s;animation-duration:${f1(4.5 + (i % 2))}s` })),
      (e) => `<circle cx="${e.x}" cy="${e.y}" r="1" fill="#f4eaff"/>`,
    );
    const part = (e) => `<circle cx="${e.x}" cy="${e.y}" r=".9" fill="#f4eaff"/><circle cx="${e.x}" cy="${e.y}" r="2.2" fill="#b48cff" fill-opacity=".3"/>`;
    return (
      sol(50, 38, 77) +
      path(roc, t.b) +
      fac +
      crat +
      grain(roc, t, 14, 3, 0.8) +
      lueurs +
      `<g class="dpt-xfl1">${lueur(52, 52, 30, "#c8a8ff", 0.14)}${fisS("#ffffff", 1.4)}</g>` +
      repere("pmet", 50, 34) +
      sc +
      flottent("dpt-xpol", [[38, 50, -8, -26, 1.5, 0.15], [66, 44, 8, -28, 1.6, 0.25], [54, 64, 2, -32, 1.7, 0.35]], part) +
      etincs([
        [36, 48, 2.4, 0.1],
        [70, 50, 2.2, 0.25],
      ])
    );
  };

  /* Petite lune de glace : boule de glace bleutée aux cratères givrés, éclats de glace autour ; repos = du givre
     scintille ; toucher = elle s'illumine et lâche des flocons ; visite = le manchot glisse sur le ventre
     par-dessus (.plun1 → .plun2 → .plun3 ; dpv-gli : traînée de givre qui brille) */
  FORME.luneglace = { w: 28, ar: 1.1, vb: "0 0 100 90" };
  P2.luneglace = () => {
    const t = ton("#cfe4f2", -0.12),
      cx = 50,
      cy = 56,
      r0 = 31;
    const boule = ell(cx, cy, r0, r0, 0, 64);
    let crat = "";
    [[40, 46, 6, 0.4], [62, 60, 4.6, -0.2], [48, 70, 3.6, 0.1], [66, 42, 3, 0.3], [32, 62, 3.4, 0]].forEach(([x, y, rr, a]) => {
      const d = Math.hypot(x - cx, y - cy) / r0,
        ry = rr * Math.sqrt(Math.max(0.2, 1 - d * d));
      crat += path(ell(x, y, rr, ry, Math.atan2(y - cy, x - cx) + Math.PI / 2, 20), t.m, 0.7) + path(cut(ell(x, y, rr, ry, Math.atan2(y - cy, x - cx) + Math.PI / 2, 20), 0.6, 0.8, 0.6 * x + 0.8 * y + rr * 0.3), t.h, 0.7);
    });
    let fissures = `<path d="M30 48L38 54L36 62M58 32L62 40L70 42" stroke="${t.h}" stroke-opacity=".7" stroke-width=".8" fill="none"/>`;
    const eclat = (x, y, w, h, a, k) => prisme(x, y, w, h, a, ton(k ? "#bfe0f4" : "#e2f0fa", -0.1), 0.7).s;
    const sc = anim(
      "dpr-xsc",
      [[38, 36], [60, 32], [72, 54], [44, 60], [30, 52]].map(([x, y], i) => ({ x, y, st: `transform-origin:${x}px ${y}px;animation-delay:-${f1(i * 1.1)}s;animation-duration:${f1(4 + (i % 3))}s` })),
      (e) => `<circle cx="${e.x}" cy="${e.y}" r="1.1" fill="#ffffff"/>`,
    );
    /* traînée de givre le long du dessus (visite du manchot) */
    const trace = [];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (1.18 + (i / 8) * 0.64),
        x = cx + Math.cos(a) * (r0 - 1),
        y = cy + Math.sin(a) * (r0 - 1);
      trace.push([`<circle cx="${f1(x)}" cy="${f1(y)}" r="1.5" fill="#ffffff" fill-opacity=".9"/>`, f1(i * 0.6)]);
    }
    const flo = flottent("dpt-xpol", [[40, 40, -10, -24, 1.6, 0.15], [58, 36, 8, -26, 1.7, 0.25], [50, 30, 0, -30, 1.8, 0.3], [66, 46, 12, -20, 1.5, 0.35]], (e) => `<circle cx="${e.x}" cy="${e.y}" r="1.1" fill="#ffffff"/><circle cx="${e.x}" cy="${e.y}" r="2.4" fill="#e6f6ff" fill-opacity=".3"/>`);
    return (
      sol(50, 30, 88) +
      eclat(80, 88, 5, 7, 0.5, 1) +
      path(boule, t.d) +
      [
        [3, 2.4, t.m, 1],
        [6, 7, t.b, 1],
        [10, 13, mix(t.b, t.h, 0.4), 0.9],
        [13, 19, t.h, 0.6],
      ]
        .map(([d, k, c, o]) => `<circle cx="${f1(cx - d * 0.62)}" cy="${f1(cy - d * 0.78)}" r="${f1(r0 - d - k * 0.3)}" fill="${c}" fill-opacity="${o}"/>`)
        .join("") +
      crat +
      fissures +
      eclat(18, 88, 6, 8, -0.4, 0) +
      eclat(26, 89, 4, 5, 0.2, 1) +
      eclat(74, 89, 4, 5, -0.3, 0) +
      `<g class="dpt-xfl1">${lueur(cx, cy, 34, "#e6f6ff", 0.14)}</g>` +
      `<g class="dpv-gli">${trace.map(([s, d]) => `<g style="animation-delay:${d}s">${s}</g>`).join("")}</g>` +
      repere("plun1", 26, 40) +
      repere("plun2", 50, 25) +
      repere("plun3", 74, 40) +
      sc +
      flo
    );
  };

  /* ---------- application : dessin peint + forme ---------- */
  const fait = AQPEINT.fait;
  const appliquer = () =>
    Object.keys(P2).forEach((id) => {
      const d = !fait[id] && DECO.find((x) => x.id === id);
      if (!d) return;
      try {
        d.svg = P2[id]();
        Object.assign(d, FORME[id] || {});
        d.peint = 1;
        delete d.prov;
        fait[id] = 1;
      } catch (x) {
        console.warn("décor peint", id, x);
      }
    });
  appliquer();
  Object.assign(AQPEINT.PEINT, P2);

  /* ---------- visites des animaux dans leur décor spécial ---------- */
  {
    const libre = (f) => f && f.g && f.g.parent && !f.vis && !f.mange && !f.mode && !(f.pause > 0) && !(f.busy > 0);
    const occupe = () => {
      const t = document.querySelector("#tank");
      return !t || t.classList.contains("ed") || document.hidden || document.body.classList.contains("calm") || !!document.querySelector("#aqsh.open") || t.dataset.dirty === "1";
    };
    const decos = (id) => [...document.querySelectorAll(`#tank .dc[data-id="${id}"]`)].filter((e) => e.getBoundingClientRect().width > 30);
    /* off = décalage (en unités du monde × taille de l'animal) entre le repère et le centre de l'animal */
    const VISITES = {
      varech: {
        bete: "hippo",
        m: ".pvar",
        off: [0.1, 0.34, 0.12],
        cls: "dvhip",
        dur: 8,
        go: (f, P) => f.accroche && f.accroche(P, 8),
      },
      herbtortue: {
        bete: "tortue",
        m: ".pher",
        off: [-0.62, 0.22, 0.2],
        cls: "dvtor",
        dur: 7.5,
        go: (f) => f.broute && f.broute(7.5),
      },
      meteorite: {
        bete: "seiche",
        m: ".pmet",
        off: [0, 0.12, 0.15],
        cls: "dvsei",
        dur: 9,
        go: (f, P) => f.camoufle && f.camoufle(P, 9),
      },
      luneglace: {
        bete: "manchot",
        m: ".plun1",
        pts: [".plun1", ".plun2", ".plun3"],
        off: [0, 0.14, 0.15],
        cls: "dvman",
        dur: 4.5,
        go: (f, P, PS) => f.glisse && f.glisse(PS, 4.5),
      },
    };
    const enCours = {};
    const visite = (id, force) => {
      const V = VISITES[id];
      if (!V || enCours[id] || (!force && occupe()) || typeof AQ3 === "undefined" || !AQ3.monde || !AQ3.anim) return;
      const f = AQ3.anim[V.bete],
        L = decos(id);
      if (!libre(f) || !L.length) return;
      const r = L[Math.floor(Math.random() * L.length)],
        m = r.querySelector(V.m),
        g = m && m.getBoundingClientRect();
      if (!g) return;
      const B = AQ3.bornes(),
        sc = f.sc || 1,
        P = AQ3.monde(g.left + g.width / 2, g.top + g.height / 2, -1.4);
      if (!P) return;
      const dec = (Q) => Q.clone().add({ x: V.off[0] * sc, y: V.off[1] * sc, z: V.off[2] * sc }),
        cible = dec(P),
        PS = (V.pts || []).map((q) => {
          const e = r.querySelector(q).getBoundingClientRect();
          return dec(AQ3.monde(e.left + e.width / 2, e.top + e.height / 2, -1.4));
        });
      cible.y = Math.max(cible.y, B.y0 - 0.15);
      cible.x = Math.max(-B.x, Math.min(B.x, cible.x));
      enCours[id] = 1;
      f.mode = "sig";
      f.tgt.copy(cible);
      f.boost = 1;
      const t0 = Date.now(),
        fin = () => ((enCours[id] = 0), f.mode === "sig" && (f.mode = null)),
        h = setInterval(() => {
          if (!f.g || !f.g.parent || f.mode !== "sig" || (!force && occupe()) || Date.now() - t0 > 40000) return clearInterval(h), fin();
          if (f.pos.distanceTo(cible) > 0.2) return void (f.boost = Math.max(f.boost, 0.4));
          clearInterval(h);
          f.mode = null;
          f.vel.set(0, 0, 0);
          V.go(f, cible, PS);
          r.classList.add(V.cls);
          clearTimeout(r["_" + V.cls]);
          r["_" + V.cls] = setTimeout(() => r.classList.remove(V.cls), V.dur * 1000);
          setTimeout(() => (enCours[id] = 0), V.dur * 1000 + 500);
        }, 100);
    };
    /* planifier(id) : une visite toutes les 30–56 s (aussi pour les décors ajoutés ailleurs, ex. Pack Crustacés) */
    const planifier = (id) => {
      const boucle = () => (setTimeout(boucle, 30000 + Math.random() * 26000), visite(id));
      setTimeout(boucle, 14000 + Math.random() * 12000);
    };
    Object.keys(VISITES).forEach(planifier);
    window.AQVIS = { lancer: (id) => ((enCours[id] = 0), visite(id, 1)), VISITES, planifier };
  }
})();
