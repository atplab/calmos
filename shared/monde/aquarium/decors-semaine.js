/* Déco de la semaine (Social, refonte « Le port des amis », étape 9) : décors communs à tous les joueurs, gagnés
   ensemble (shared/en-ligne/deco-semaine.js). Chaque décor est un vrai décor peint (outils AQPEINT.O), rangé dans
   « Spécial » (boutique et inventaire, catégorie « Déco de la semaine ») grâce au champ sem = semaine (samedi 10 h,
   heure de l'Est). Gagné si l'objectif (obj niveaux au total) est atteint et qu'on a fini au moins 1 niveau ; seuls
   ces joueurs peuvent en racheter (300 bulles, copies aqDup).
   corailae = Corail arc-en-ciel : coraux branchus aux bandes de l'arc-en-ciel sur un galet ;
              repos = il se balance et une lumière douce remonte ses couleurs, de la base aux pointes ;
              toucher = une vague de lumière monte vite, les pointes s'arrondissent, étincelles et bulles.
   Classes : dpr-* repos (bassin seulement, coupé en mode calme), dpt-* toucher (.dtap). */
(() => {
  if (typeof DECO === "undefined" || !window.AQPEINT || !AQPEINT.O) return;
  const { ton, ombre, blob } = AQPEINT,
    { f1, rng, path, ell, grain, sol, bulles, etinc, G, branche } = AQPEINT.O;

  /* ---------- Corail arc-en-ciel ---------- */
  const corailae = () => {
    const R = rng(4127);
    /* une couleur par génération de branches : rose, orange, jaune, vert, bleu, violet */
    const T = ["#f0708e", "#f59a4c", "#f2cf52", "#6fcf8c", "#5aaee8", "#a17ae6"].map((c) => ton(c, -0.2)),
      segs = [[], [], [], [], [], []],
      bouts = [];
    let br = "";
    /* bandes de l'arc-en-ciel le long de chaque bras : la couleur suit la distance depuis la base (BANDE unités) */
    const BANDE = 8.5,
      coul = (dist) => Math.min(5, Math.floor(dist / BANDE));
    const trait = (x1, y1, x2, y2, w1, w2, d0) => {
      const l = Math.hypot(x2 - x1, y2 - y1) || 1,
        cuts = [0];
      /* un morceau par bande de couleur (coupé seulement aux changements de couleur : pas de bourrelets) */
      for (let k = Math.floor(d0 / BANDE) + 1; k * BANDE < d0 + l; k++) cuts.push((k * BANDE - d0) / l);
      cuts.push(1);
      for (let i = 0; i < cuts.length - 1; i++) {
        const u0 = cuts[i],
          u1 = cuts[i + 1],
          k = coul(d0 + l * (u0 + u1) * 0.5),
          w = w1 + (w2 - w1) * (u0 + u1) * 0.5,
          P = [x1 + (x2 - x1) * u0, y1 + (y2 - y1) * u0, x1 + (x2 - x1) * u1, y1 + (y2 - y1) * u1];
        br += branche(...P, w, T[k]).join("");
        segs[k].push([...P, w]);
      }
      return l;
    };
    const pousse = (x, y, a, l, w, d, d0) => {
      const c = Math.sin(a + Math.PI / 2) * l * 0.18,
        xm = x + Math.cos(a) * l * 0.5 + Math.cos(a + Math.PI / 2) * c * 0.3,
        ym = y + Math.sin(a) * l * 0.5,
        x2 = x + Math.cos(a) * l,
        y2 = y + Math.sin(a) * l;
      const l1 = trait(x, y, xm, ym, w, w * 0.92, d0),
        l2 = trait(xm, ym, x2, y2, w * 0.92, w * 0.84, d0 + l1);
      const dd = d0 + l1 + l2;
      if (d >= 3 || (d >= 2 && R() < 0.35)) return bouts.push([x2, y2, w * 0.84, coul(dd)]);
      const sp = 0.36 + R() * 0.1,
        b = a + (-Math.PI / 2 - a) * 0.35;
      pousse(x2, y2, b - sp, l * (0.74 + R() * 0.08), w * 0.78, d + 1, dd);
      pousse(x2, y2, b + sp, l * (0.74 + R() * 0.08), w * 0.78, d + 1, dd);
    };
    /* pied court qui sort du galet, puis trois bras (comme sur la maquette : un Y avec un bras au milieu) */
    const d0 = trait(55, 87, 55, 76, 8, 7.4, 0);
    pousse(55, 76, -Math.PI / 2 - 0.6, 17, 6.4, 1, d0);
    pousse(55, 76, -Math.PI / 2 + 0.04, 19, 6.2, 1, d0);
    pousse(55, 76, -Math.PI / 2 + 0.62, 17, 6.4, 1, d0);
    /* pointes arrondies (polypes) : petite boule claire de la couleur de la branche */
    const pointe = ([x, y, w, d], k = 1) => {
      const t = T[d],
        r = Math.max(1.5, w * 0.62) * k;
      return ombre(ell(x, y, r, r, 0, 16), t, { ho: 0.7 }) + `<circle cx="${f1(x - r * 0.35)}" cy="${f1(y - r * 0.38)}" r="${f1(r * 0.28)}" fill="#fff" fill-opacity=".7"/>`;
    };
    const boules = bouts.map((b, i) => `<g style="transform-origin:${f1(b[0])}px ${f1(b[1])}px;animation-delay:${f1(0.5 + b[3] * 0.08 + (i % 3) * 0.04)}s">${pointe(b)}</g>`).join("");
    /* petits polypes clairs le long des branches */
    let pol = "";
    segs.forEach((L, d) =>
      L.forEach(([x1, y1, x2, y2, w], i) => {
        for (let q = 0; q < 2; q++) {
          const u = 0.3 + q * 0.4,
            s = (R() < 0.5 ? -1 : 1) * w * 0.3;
          pol += `<circle cx="${f1(x1 + (x2 - x1) * u + s)}" cy="${f1(y1 + (y2 - y1) * u)}" r="${f1(Math.max(0.35, w * 0.11))}" fill="${T[d].h}" fill-opacity=".9"/>`;
        }
      }),
    );
    /* lumière qui remonte les couleurs : un trait clair par génération (repos lent, toucher rapide) */
    const lum = (cls, o, k) =>
      `<g class="${cls}">${segs
        .map(
          (L, d) =>
            `<g style="animation-delay:${f1(d * k)}s">${L.map(([x1, y1, x2, y2, w]) => `<path d="M${f1(x1 - w * 0.12)} ${f1(y1 - w * 0.1)}L${f1(x2 - w * 0.12)} ${f1(y2 - w * 0.1)}" stroke="#fffbea" stroke-opacity="${o}" stroke-width="${f1(w * 0.42)}" stroke-linecap="round" fill="none"/>`).join("")}</g>`,
        )
        .join("")}</g>`;
    /* galet gris-bleu sous le pied, petit caillou à côté */
    const Gt = ton("#8f9aa6", 0.02),
      GP = blob(55, 90, 17, 7, 2, 0.7),
      cai = blob(80, 94, 5.4, 3, 1, 0.6),
      Ct = ton("#b8a98a", 0.02);
    const etoiles = `<g class="dpt-s">${bouts
      .filter((_, i) => i % 3 === 0)
      .slice(0, 5)
      .map(([x, y], i) => `<g style="transform-origin:${f1(x)}px ${f1(y)}px;animation-delay:${f1(0.55 + i * 0.09)}s">${etinc(f1(x + 2), f1(y - 3), 2.4)}</g>`)
      .join("")}</g>`;
    return (
      sol(55, 30) +
      ombre(cai, Ct, { ho: 0.4 }) +
      G(
        "dpr-sw",
        55,
        86,
        br + pol + lum("dpr-xlu", 0.55, 0.38) + lum("dpt-xae", 0.85, 0.11) + `<g class="dpt-xbo">${boules}</g>`,
        "animation-duration:5.6s",
      ) +
      ombre(GP, Gt, { hk: 0.5, ho: 0.45 }) +
      grain(GP, Gt, 16, 9, 0.8) +
      path(ell(49, 85.6, 6, 1.2, -0.1), "#fff", 0.18) +
      etoiles +
      bulles("dpr-b", [[62, 30, 1.1, 2, -30, 0, 7]]) +
      bulles("dpt-b", [
        [50, 34, 1.6, -2, -28, 0.4],
        [64, 30, 1.2, 2, -32, 0.6],
      ])
    );
  };

  /* ---------- entrées DECO ---------- */
  const L = [["corailae", "Corail arc-en-ciel", corailae, { sem: "2026-12-12", obj: 200, x: 50, w: 22, ar: 1.1, vb: "0 0 110 100" }]];
  L.forEach(([id, n, fn, F]) => {
    if (DECO.some((d) => d.id === id)) return;
    try {
      DECO.push(Object.assign({ id, g: "sem", n, p: 300, p0: 0, svg: fn(), peint: 1 }, F));
      AQPEINT.fait && (AQPEINT.fait[id] = 1);
    } catch (x) {
      console.warn("déco de la semaine", id, x);
    }
  });
})();
