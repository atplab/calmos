/* Décors du Pack Crustacés (déc. 2026, maquettes validées : canevas « Calmos – Décors du Pack Crustacés ») :
   un décor par crustacé, peint avec les outils AQPEINT.O comme decors-peints-xp.js.
   casier  = Casier à homard : repos = la bouée tire sur sa corde ; toucher = la trappe s'ouvre, bulles, sable ;
             visite = le homard vient à l'entrée (la trappe s'ouvre).
   coqvide = Coquilles à louer : repos = 4 coquilles en désordre ; toucher = elles se rangent par taille ;
             visite = le bernard-l'ermite vient près de la plus grande (elles se rangent).
   merou   = Mérou de pierre : repos = bulles de la bouche ; toucher = la mâchoire s'ouvre en grand ;
             visite = la crevette nettoyeuse vient à la bouche (mâchoire ouverte).
   seau    = Seau de plage : repos = un filet de sable glisse du bord ; toucher = le seau bascule, nuage de sable ;
             visite = le crabe vient au bord du seau (le seau se soulève).
   Classes : dpr-* repos, dpt-* toucher (.dtap), dpv-* visite (.dvcas/.dvcoq/.dvmer/.dvsea, posée par AQVIS). */
(() => {
  if (typeof DECO === "undefined" || !window.AQPEINT || !AQPEINT.O) return;
  const { ton, blob, ombre } = AQPEINT,
    { TAU, f1, rng, path, ell, grain, sol, bulles, poussiere, G, rrect } = AQPEINT.O;
  const ln = (x1, y1, x2, y2, c, w, o = 1) =>
    `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}" fill="none"/>`;
  const crv = (d, c, w, o = 1) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`;
  const pl = (P) => "M" + P.map((p) => f1(p[0]) + " " + f1(p[1])).join("L");
  const butte = (cx, y, rx, ry, k = 1) => {
    const P = blob(cx, y, rx, ry, k, 0);
    return (
      path(P, "#d4c59a", 0.95) +
      path(blob(cx - rx * 0.15, y - ry * 0.35, rx * 0.6, ry * 0.4, k + 1, 0.5), "#e6d9b4", 0.8) +
      grain(P, { h: "#efe4c4", d: "#b9a97e" }, 14, 3 + k, 0.7)
    );
  };
  const rep = (cls, x, y) => `<circle class="${cls}" cx="${x}" cy="${y}" r=".2" fill="none"/>`;
  const rot = (P, cx, cy, a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return P.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  };

  /* ---------- Casier à homard (3/4 avant) ---------- */
  const casier = () => {
    const W = ton("#9a7448"),
      Wd = ton("#6e5434"),
      cx = 66,
      by = 70,
      r = 22,
      dx = -30,
      dy = -11;
    const archP = (ox, oy) => {
      const P = [[ox - r, oy]];
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI + (i / 24) * Math.PI;
        P.push([ox + Math.cos(a) * r, oy - 9 + Math.sin(a) * r]);
      }
      P.push([ox + r, oy]);
      return P;
    };
    const F = archP(cx, by),
      B = archP(cx + dx, by + dy);
    let o = sol(cx - 12, 46, 73);
    /* corde et bouée (la bouée flotte : dpr-xbou) */
    const bx = 100,
      byy = 7;
    o += crv(`M${cx - 6} ${by - 9 - r}Q${cx + 14} ${by - 40} ${bx - 2} ${byy + 8}`, "#c9b48a", 1.3);
    const BO = ell(bx, byy, 7.5, 6.2);
    o += G(
      "dpr-xbou",
      bx,
      byy,
      ombre(BO, ton("#e0503a")) +
        path(ell(bx, byy + 0.6, 7.6, 1.6), ton("#f4efe6").b) +
        path(ell(bx - 2.4, byy - 2.6, 2.4, 1.1, -0.3), "#fff", 0.45) +
        ln(bx, byy - 6, bx, byy - 9, "#7a6a50", 1.4),
    );
    /* filet du fond, arceau du fond, lattes */
    const hull = [...B.slice(0, 13), ...F.slice(13), ...F.slice(0, 1)];
    o += path(hull, ton("#46606a", 0.1).b, 0.55);
    o += crv(pl(B), Wd.m, 2.4);
    for (let i = 1; i < 25; i += 3) {
      const [x1, y1] = B[i],
        [x2, y2] = F[i];
      o +=
        ln(x1, y1, x2, y2, W.m, 2.6) +
        ln(x1 - 0.3, y1 - 0.5, x2 - 0.3, y2 - 0.5, W.b, 1.8) +
        ln(x1 - 0.5, y1 - 0.8, x2 - 0.5, y2 - 0.8, W.h, 0.5, 0.6);
    }
    /* trappe sur le dessus (charnière à gauche) */
    const hx = cx - 15,
      hy = by - 9 - r + 1.5,
      a = (-12 * Math.PI) / 180,
      [Hx, Hy] = rot([[-7, 0]], hx, hy, a)[0];
    const trappe =
      ombre(rot(rrect(-7, -3, 14, 6, 1.2), hx, hy, a), W, { ho: 0.4 }) +
      (([p, q]) => ln(p[0], p[1], q[0], q[1], W.d, 0.6))(
        rot(
          [
            [-5, 0],
            [5, 0],
          ],
          hx,
          hy,
          a,
        ),
      ) +
      (([p]) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r=".8" fill="#3a3a3a"/>`)(
        rot([[5, 0]], hx, hy, a),
      );
    o += G("dpv-xtra", f1(Hx), f1(Hy), G("dpt-xtra", f1(Hx), f1(Hy), trappe));
    /* rails du bas */
    o += ombre(rrect(cx + dx - r - 2, by + dy - 2, 4, 14, 1.5), Wd, { ho: 0.3 });
    o += ombre(
      [
        [cx + dx - r - 1, by + dy + 9],
        [cx - r, by + 1],
        [cx + r + 2, by + 1],
        [cx + r + 2, by + 4],
        [cx - r - 2, by + 4],
        [cx + dx - r - 2, by + dy + 12],
      ],
      Wd,
      { ho: 0.3 },
    );
    /* face avant : filet + entrée en entonnoir */
    o += path(F, ton("#5a7680", 0.05).b, 0.35);
    for (let k = 0; k < 16; k++) {
      const t = (k / 16) * TAU;
      o += ln(
        cx + Math.cos(t) * 6.5,
        by - 12 + Math.sin(t) * 6.5,
        cx + Math.cos(t) * (r - 1),
        by - 12 + Math.sin(t) * (r - 3) * 0.9,
        "#e8f0ea",
        0.4,
        0.5,
      );
    }
    o +=
      path(ell(cx, by - 12, 7.7, 7.7), ton("#c9b48a").m) +
      path(ell(cx, by - 12, 6.5, 6.5), "#16262c") +
      path(ell(cx - 1.5, by - 14, 3.9, 2.9), "#24404a", 0.7);
    /* arceau avant et socle */
    o +=
      crv(pl(F), W.m, 3.2) +
      crv(pl(F.slice(1, -1).map(([x, y]) => [x - 0.4, y - 0.5])), W.b, 2.1) +
      crv(pl(F.slice(4, 14).map(([x, y]) => [x - 0.6, y - 0.9])), W.h, 0.6, 0.6);
    o += ombre(rrect(cx - r - 2, by - 2, 2 * r + 4, 5, 1.5), Wd, { ho: 0.35 });
    o +=
      crv(`M${cx + r - 2} ${by + 2}q4 -8 -1 -15q-3 -6 2 -12`, ton("#4f8a4a").b, 2.2) +
      crv(`M${cx + r} ${by + 2}q-3 -6 1 -11`, ton("#6aa055").b, 1.6);
    o += bulles("dpr-b", [[cx + 1, by - 22, 1.5, 2, -40, 0, 3.2]]);
    o += bulles("dpt-b", [
      [cx, by - 18, 2.2, -2, -30, 0.1],
      [cx + 3, by - 22, 1.6, 3, -36, 0.25],
      [cx - 2, by - 20, 1.2, -1, -42, 0.4],
      [hx + 2, hy - 2, 1.8, 2, -26, 0.35],
      [hx - 1, hy - 4, 1.3, -2, -30, 0.5],
    ]);
    o += poussiere(cx - 6, by + 2, 34);
    o += rep("pcas", cx - 4, by - 4);
    return o;
  };

  /* ---------- Coquilles à louer : rangées par taille, posées en désordre au repos (dpx-cq) ---------- */
  const coq = (cx, by, r, c1, c2, kind, ap) => {
    const t = ton(c1),
      tb = ton(c2);
    const dir =
      kind === "turban" ? -Math.PI / 2 - 0.15 : kind === "buccin" ? -Math.PI / 2 - 0.55 : -Math.PI * 0.78;
    const W = [];
    let x = cx,
      y = by - r * 0.9,
      rr = r;
    for (let k = 0; k < 5; k++) {
      W.push([x, y, rr]);
      const st = kind === "escargot" ? 0.62 : 0.7;
      x += Math.cos(dir) * rr * st;
      y += Math.sin(dir) * rr * st;
      rr *= kind === "escargot" ? 0.6 : kind === "buccin" ? 0.68 : 0.64;
    }
    let o = "";
    W.slice()
      .reverse()
      .forEach(([x, y, rr]) => {
        o += ombre(ell(x, y, rr, rr * (kind === "escargot" ? 0.9 : 0.78), kind === "buccin" ? -0.5 : 0), t, {
          ho: 0.5,
        });
        for (let b = 0, n = kind === "turban" ? 3 : 2; b < n; b++) {
          const yy = y - rr * 0.15 + b * rr * 0.35;
          o += crv(
            `M${f1(x - rr * 0.86)} ${f1(yy)}Q${f1(x)} ${f1(yy + rr * 0.25)} ${f1(x + rr * 0.86)} ${f1(yy - rr * 0.1)}`,
            tb.b,
            f1(rr * (kind === "turban" ? 0.16 : 0.22)),
            0.85,
          );
        }
      });
    const ax = cx + r * 0.42,
      ay = by - r * 0.55;
    o +=
      path(ell(ax, ay, r * 0.46, r * 0.55, 0.5), ton(ap || "#f0d8c0").h) +
      path(ell(ax + 0.6, ay + 0.6, r * 0.32, r * 0.42, 0.5), ton(ap || "#e8b898").d) +
      path(ell(ax + 1, ay + 1.2, r * 0.18, r * 0.28, 0.5), "#2a1c18", 0.8);
    o += path(ell(cx - r * 0.35, by - r * 1.25, r * 0.28, r * 0.12, -0.5), "#fff", 0.4);
    return sol(cx, r * 1.1, by + 0.6) + o;
  };
  const coqvide = () => {
    /* [x rangé, rayon, couleurs, sorte, ouverture, x au repos, angle au repos] */
    const C = [
      [16, 5, "#f2a08a", "#d86a5a", "turban", "#ffd8c8", 64, -18],
      [35, 7, "#efe4cc", "#9a6a44", "escargot", null, 16, 14],
      [58, 9.2, "#f6f2ea", "#d8c8b0", "buccin", "#f0a060", 86, 8],
      [86, 12, "#f0e2c6", "#8a5a36", "escargot", null, 42, -6],
    ];
    let o = butte(55, 56, 52, 5, 2);
    C.forEach(([x, r, c1, c2, k, ap, xr, ar], i) => {
      o += `<g class="dpx-cq" style="--tx:${xr - x}px;--r:${ar}deg;--dl:${(i * 0.08).toFixed(2)}s;transform-origin:${x}px 52px">${coq(x, 52, r, c1, c2, k, ap)}</g>`;
    });
    o += bulles("dpr-b", [[44, 34, 1.4, 1, -34, 0, 3.4]]);
    o += poussiere(52, 56, 60, 0.1);
    o += rep("pcoq", 70, 50);
    return o;
  };

  /* ---------- Mérou de pierre (station de nettoyage) ---------- */
  const merou = () => {
    const P = ton("#a49a86"),
      Pd = ton("#7e7766");
    const tete = [
      [12, 74],
      [11, 56],
      [16, 40],
      [26, 28],
      [40, 22],
      [56, 22],
      [70, 26],
      [82, 34],
      [90, 42],
      [93, 48],
      [91, 51],
      [66, 54],
      [80, 64],
      [80, 72],
      [60, 75],
    ];
    let o = sol(52, 48, 76);
    o += ombre(tete, P, { ho: 0.45 }) + grain(tete, P, 40, 7, 1.2);
    /* gueule (fond sombre, découvert quand la mâchoire s'ouvre) */
    o +=
      path(
        [
          [92, 50.5],
          [66, 53.5],
          [91, 66],
        ],
        "#16242a",
      ) +
      path(
        [
          [86, 52],
          [68, 54.2],
          [86, 62],
        ],
        "#28404a",
        0.8,
      );
    o += crv(`M66 53.6Q80 49.5 92.5 50`, P.h, 2.6, 0.9);
    for (let i = 0; i < 5; i++)
      o += path(
        [
          [72 + i * 4, 52],
          [73.5 + i * 4, 54.2],
          [75 + i * 4, 51.8],
        ],
        "#ece4d2",
        0.8,
      );
    /* mâchoire du bas : tourne autour du coin de la bouche */
    const mac = [
      [66, 53.6],
      [93, 59.6],
      [96, 62.4],
      [93, 66.6],
      [82, 69.4],
      [70, 63],
    ];
    const machoire =
      ombre(mac, Pd, { ho: 0.3 }) +
      crv(`M66 54.4L93 60`, P.h, 2.6, 0.8) +
      [0, 1, 2, 3]
        .map((i) =>
          path(
            [
              [75 + i * 4.6, 57.2 + i * 1.05],
              [76.6 + i * 4.6, 55 + i * 1.05],
              [78.2 + i * 4.6, 57.7 + i * 1.05],
            ],
            "#ece4d2",
            0.75,
          ),
        )
        .join("");
    o += G("dpv-xmjo", 66, 54, G("dpt-xmjo", 66, 54, machoire));
    /* œil sculpté */
    o +=
      path(ell(71, 36, 6, 5.4), Pd.d) +
      path(ell(70.6, 35.6, 4.6, 4.2), Pd.b) +
      path(ell(71.4, 36.4, 2.4, 2.2), "#3c4a50") +
      path(ell(69.8, 34.6, 1.2, 0.9), "#e8eef0", 0.5);
    /* opercule, écailles gravées, taches, mousse, anatifes */
    o += crv(`M48 26Q38 46 46 72`, Pd.d, 1.4, 0.8) + crv(`M48.6 26Q38.8 46 46.8 72`, P.h, 0.6, 0.6);
    const R = rng(11);
    for (let i = 0; i < 26; i++) {
      const x = 18 + R() * 26,
        y = 36 + R() * 32;
      o += crv(`M${f1(x)} ${f1(y)}q2.2 -2.4 4.4 0`, Pd.m, 0.7, 0.7);
    }
    for (let i = 0; i < 9; i++)
      o += path(ell(55 + R() * 24, 30 + R() * 16, 1.6 + R(), 1.1 + R() * 0.8, R() * 3), Pd.m, 0.45);
    o +=
      path(blob(36, 24, 14, 4, 3, 0.6), ton("#5f9050").b, 0.9) +
      path(blob(30, 23, 6, 2.5, 5, 0.7), ton("#7ab060").b, 0.8);
    for (let i = 0; i < 5; i++)
      o +=
        path(ell(20 + i * 4, 58 + (i % 2) * 5, 1.6, 1.3), "#e6e0cc") +
        path(ell(20 + i * 4, 58 + (i % 2) * 5, 0.6, 0.5), "#6a6050");
    o += butte(40, 77, 40, 5, 1);
    o += bulles("dpr-b", [
      [94, 49, 1.6, 3, -30, 0, 2.8],
      [95, 47, 1.1, 1, -34, 1.4, 2.8],
    ]);
    o += bulles("dpt-b", [
      [95, 52, 2.4, 4, -36, 0.2],
      [96, 50, 1.8, 1, -42, 0.35],
      [94, 54, 1.4, 6, -30, 0.5],
      [97, 51, 1.1, -1, -46, 0.62],
      [95, 53, 0.9, 3, -50, 0.75],
    ]);
    o += rep("pmer", 88, 58);
    return o;
  };

  /* ---------- Seau de plage renversé ---------- */
  const seau = () => {
    const T = ton("#3fb6c8"),
      J = ton("#f2c640"),
      cx = 46,
      cy = 48;
    let o = sol(52, 40, 66);
    /* pelle plantée */
    o +=
      ombre(
        [
          [78, 28],
          [81, 27],
          [74, 60],
          [71, 60],
        ],
        J,
        { ho: 0.5 },
      ) +
      ombre(rrect(73.4, 22.6, 9, 4.2, 2), J) +
      ombre(
        [
          [69, 58],
          [77, 59],
          [76, 66],
          [70, 66],
        ],
        ton("#f0a030"),
      );
    /* seau couché (tronc de cône), ouverture à gauche */
    let b = ombre(
      [
        [cx - 18, cy - 15],
        [cx + 15, cy - 10],
        [cx + 15, cy + 10],
        [cx - 18, cy + 15],
      ],
      T,
      { ho: 0.5 },
    );
    b += path(ell(cx + 15, cy, 3.2, 10), T.d) + path(ell(cx + 14.6, cy, 2.2, 8.6), T.m);
    for (let i = 0; i < 4; i++)
      b += ln(cx - 10 + i * 6.5, cy - 13.5 + i * 1.2, cx - 10 + i * 6.5, cy + 13.5 - i * 1.2, T.h, 0.8, 0.35);
    b +=
      path(rrect(cx - 7, cy - 6, 12, 8, 2), ton("#fff4dc").b, 0.85) +
      path(ell(cx - 1, cy - 2, 3, 2.4), ton("#f08060").b) +
      path(ell(cx - 3.5, cy - 0.4, 1.4, 1.1), ton("#f08060").b);
    b +=
      path(ell(cx - 18, cy, 5.5, 15.6), T.h) +
      path(ell(cx - 17.6, cy, 4.2, 14), "#163038") +
      path(ell(cx - 16.6, cy + 4, 2.6, 8), "#2a4c52", 0.7);
    b +=
      crv(`M${cx - 10} ${cy - 14}Q${cx - 2} ${cy - 30} ${cx + 8} ${cy - 11}`, J.m, 1.8) +
      crv(`M${cx - 10} ${cy - 14.4}Q${cx - 2.4} ${cy - 30.4} ${cx + 8} ${cy - 11.4}`, J.h, 0.6, 0.7);
    o += `<g class="dpx-sea" style="transform-origin:${cx + 8}px ${cy + 12}px"><g class="dpv-xsea" style="transform-origin:${cx + 8}px ${cy + 12}px"><g class="dpt-xsea" style="transform-origin:${cx + 8}px ${cy + 12}px">${b}</g></g></g>`;
    o += butte(50, 66, 42, 6, 4);
    /* filet de sable qui glisse du bord */
    o += `<g class="dpr-xsab" fill="#e2d4a8">${[0, 1, 2, 3, 4].map((i) => `<g style="animation-delay:${(i * 0.42).toFixed(2)}s"><circle cx="${f1(cx - 20.5 - i * 0.3)}" cy="${f1(cy + 6)}" r="${f1(0.7 - i * 0.06)}"/></g>`).join("")}</g>`;
    o += poussiere(36, 66, 46);
    o += bulles("dpt-b", [
      [26, 40, 1.6, -2, -26, 0.3],
      [24, 44, 1.1, 1, -32, 0.45],
    ]);
    o += rep("psea", 22, 60);
    return o;
  };

  /* ---------- entrées DECO du pack ---------- */
  const L = [
    ["casier", "Casier à homard", casier, { x: 8, w: 27, ar: 1.5, vb: "0 0 120 80" }],
    ["coqvide", "Coquilles à louer", coqvide, { x: 40, w: 26, ar: 1.72, vb: "0 0 110 64" }],
    ["merou", "Mérou de pierre", merou, { x: 66, w: 25, ar: 1.34, vb: "0 0 110 82" }],
    ["seau", "Seau de plage", seau, { x: 26, w: 21, ar: 1.39, vb: "0 0 100 72" }],
  ];
  typeof DECO_G !== "undefined" &&
    !DECO_G.some((g) => g[0] === "cru") &&
    DECO_G.push(["cru", "Pack Crustacés"]);
  L.forEach(([id, n, fn, F]) => {
    if (DECO.some((d) => d.id === id)) return;
    try {
      DECO.push(Object.assign({ id, g: "cru", pk: "crustaces", n, p: 0, pb: 120, svg: fn(), peint: 1 }, F));
      AQPEINT.fait && (AQPEINT.fait[id] = 1);
    } catch (x) {
      console.warn("décor crustacé", id, x);
    }
  });
  if (window.PKS && PKS.crustaces) PKS.crustaces.d = L.map((e) => e[0]);

  /* ---------- visites : chaque crustacé vient à son décor et fait son geste ---------- */
  const V = window.AQVIS && AQVIS.VISITES;
  if (V && AQVIS.planifier) {
    const geste = (f) => f.tap && f.tap();
    Object.assign(V, {
      casier: { bete: "homard", m: ".pcas", off: [0, 0.08, 0.2], cls: "dvcas", dur: 5, go: geste },
      coqvide: { bete: "bernard", m: ".pcoq", off: [0, 0.08, 0.2], cls: "dvcoq", dur: 5, go: geste },
      merou: { bete: "crevette", m: ".pmer", off: [0.05, 0.06, 0.2], cls: "dvmer", dur: 5, go: geste },
      seau: { bete: "crabe", m: ".psea", off: [0, 0.08, 0.2], cls: "dvsea", dur: 5, go: geste },
    });
    ["casier", "coqvide", "merou", "seau"].forEach((id) => AQVIS.planifier(id));
  }
})();
