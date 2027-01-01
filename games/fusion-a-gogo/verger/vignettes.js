/* Les vignettes du choix des niveaux, pour Fruits : le ciel et l'herbe de la saison, et ce qu'on va remplir, bâtir ou nourrir. q est centré, 180 de côté */
function vignetteV(q, N) {
  const A = SAISONS[N.saison],
    nuit = A.nuit,
    ciel = N.s === 22 ? SOIR.ciel[1] : A.ciel[1],
    sol = N.s === 22 ? SOIR.sol : A.sol || ["#93d46a", "#66b75c", "#3f9360"],
    col = (A.col || COLLINES)[2],
    B0 = [BRANCHE.y, MONDE.sol, MONDE.H],
    E = { t: 1.2, jg: { coup: 0 }, saut: 0, nu: { x: 0, t: 0, p: 0.5 } };
  const X = { c: q, scene: N.s, E: () => E, ombre: () => {}, vise: () => 0 },
    D = suiteDuVerger(X, N, {}).dessins,
    star = (x, y, s, f = "n") => (N.star ? vedette(q, N.star, x, y, s * 1.12, f, 0, 1) : zeni(q, x, y, s, f), (ZL.length = 0));
  const g = q.createLinearGradient(0, -90, 0, 60);
  ciel.forEach((k, i) => g.addColorStop(i / 2, k));
  q.fillStyle = g;
  q.fillRect(-106, -106, 212, 212);
  if (nuit || N.s === 22) for (let i = 0; i < 22; i++) (q.fillStyle = al("#fff6da", 0.4 + 0.5 * rnd(i))), rond(q, -88 + rnd(i + 3) * 176, -88 + rnd(i * 5) * 90, 0.8 + rnd(i * 2) * 1.2), q.fill();
  q.beginPath();
  q.moveTo(-106, 24);
  q.bezierCurveTo(-40, 2, 20, 30, 106, 6);
  q.lineTo(106, 106);
  q.lineTo(-106, 106);
  q.fillStyle = deg(q, 5, 80, ...col);
  q.fill();
  q.beginPath();
  q.moveTo(-106, 52);
  q.bezierCurveTo(-30, 38, 40, 40, 106, 54);
  q.lineTo(106, 106);
  q.lineTo(-106, 106);
  q.fillStyle = deg(q, 40, 92, sol[0], sol[1]);
  q.fill();
  const z = (x, y, s, f) => (q.save(), q.translate(x, y), q.scale(s, s), f(), q.restore());
  ({
    20: () => z(-4, 26, 2.1, () => {
      vedette(q, "herisson", 0, 0, 1, "ok", 0, 1);
      (N.fruits || [2, 3, 4]).slice(0, 4).forEach((k, i) => dessineObjet(q, k, DOS[i][0], DOS[i][1], 8.6 / OBJ[k].r, REPOS, DOS[i][2]));
    }),
    21: () => {
      for (const [x, y, r, k] of [[-56, 44, 21, "#ff86b8"], [0, 56, 17, "#ffc45e"], [56, 42, 23, "#a98bff"]]) trait(q, [x, y + 34, x + 3, y + 16, x, y], 4, "#4c9a55"), fleurP(q, x, y, r, 0, x, 1, k);
      star(0, -14, 1.9, "ok");
    },
    22: () => {
      for (const [d, k] of [[0, "#d98a86"], [6, "#fff1d6"], [12, "#ffc66e"], [18, "#f08a7c"]]) {
        q.beginPath();
        q.moveTo(-86, -34);
        q.quadraticCurveTo(0, 60 + d, 86, -34);
        q.lineWidth = 8;
        q.strokeStyle = k;
        q.stroke();
      }
      dessineObjet(q, 4, -16, -14, 0.8, REPOS);
      dessineObjet(q, 3, 22, -8, 0.8, REPOS);
      star(0, 56, 1.2, "c");
    },
    23: () => (z(-24, 66, 1.9, () => D.carafe(0.7, "#ff7a6c", 0)), z(42, 68, 2, () => D.verre(0, 0, 1, "#ffa234", 1, 1))),
    24: () => {
      for (const [x, y, f] of [[-34, 34, 1], [0, 34, 1], [34, 34, 1], [-17, 63, 1], [17, 63, 0]]) hexa(q, x, y, 19), (q.fillStyle = "#f0c878"), q.fill(), hexa(q, x, y, 15.5), (q.fillStyle = f ? "#ffb52e" : "#b9824a"), q.fill();
      z(0, -24, 1.9, () => vedette(q, "abeille", 0, 0, 1, "ok", 0, 1));
    },
    25: () => {
      D.ARC.forEach((k, i) => (q.beginPath(), q.arc(0, 50, 84 - i * 9, PI, TAU), (q.lineWidth = 9.4), (q.strokeStyle = al(k, 0.85)), q.stroke()));
      BRANCHE.y = -30;
      z(-38, -20, 1.1, () => D.nuage(E));
      BRANCHE.y = B0[0];
      star(8, 44, 1.5, "ok");
    },
    26: () => (z(0, 78, 1.7, () => D.tas(0, 0, 1)), star(0, -38, 1.4, "ok"), [[-62, -40], [60, -20], [-50, 6], [66, 22]].forEach(([x, y], i) => feuilleF(q, x, y, 24, 9, i * 1.7, ["#f5933e", "#ffc24e", "#d9643c"][i % 3]))),
    27: () => z(0, 78, 1.16, () => D.bonhomme(1, 1, 0)),
    28: () => [[-34, 26, 2.3], [30, 4, 2.8]].forEach(([x, y, s], i) => surpriseF(q, (N.graine || 0) + i, x, y, s)),
    29: () => [[-46, -24, 1.7], [6, 8, 2], [54, -30, 1.6]].forEach(([x, y, s], i) => (halo(q, x, y, 50 * (s / 1.7), D.LAM[i * 2 + 1], 0.7), trait(q, [x, -106, x, (y - 92) / 2, x, y - 10], 2, "#c9b6a0"), z(x, y, s, () => D.lampion(D.LAM[i * 2 + 1], 1, 1)))),
    30: () => {
      z(0, 34, 1.28, () => D.ballon(1, 0, 0.4, 0));
      for (const s of [-1, 1]) trait(q, [s * 7, 32, s * 12, 44, s * 16, 56], 2, "#b98d5e");
      star(0, 48, 0.78, "ok");
      q.beginPath();
      q.moveTo(-20, 55);
      q.quadraticCurveTo(0, 62, 20, 55);
      q.lineTo(16, 74);
      q.quadraticCurveTo(0, 78, -16, 74);
      q.closePath();
      q.fillStyle = deg(q, 54, 78, "#dcae74", "#9c6b45");
      q.fill();
    },
    33: () => {
      trait(q, [-112, 34, -20, 2, 78, 34], 17, "#7a5240");
      trait(q, [-112, 30, -20, -2, 74, 30], 7, "#b98d66");
      for (const [x, y, k] of [[-70, 24, "#ff9fc6"], [-34, 18, "#ffd27a"], [2, 15, "#c9b0ff"], [38, 21, "#ffb09a"], [72, 33, "#ff9fc6"]]) fleurP(q, x, y, 12, 0, x, 1, k);
      dessineObjet(q, 4, -34, -26, 0.95, REPOS);
      dessineObjet(q, 3, 24, -24, 0.9, REPOS);
      star(36, 74, 1.1, "ok");
    },
    34: () => {
      for (const s of [-1, 1]) trait(q, [0, -92, s * 29, -34, s * 58, 24], 5, "#b98d5e"), trait(q, [0, -92, s * 29, -34, s * 58, 24], 2, "#efd3a0"), fleurP(q, s * 22, -48, 9, 0, 1, 1, "#ff9fc6"), fleurP(q, s * 44, -4, 9, 0, 2, 1, "#ffd27a");
      q.beginPath();
      q.roundRect(-72, 22, 144, 14, 5);
      q.fillStyle = deg(q, 22, 36, "#dcae74", "#9c6b45");
      q.fill();
      dessineObjet(q, 4, -20, -11, 0.95, REPOS);
      dessineObjet(q, 3, 28, -7, 0.95, REPOS);
      star(0, 72, 1.1, "ok");
    },
    31: () => {
      const M = N.menu || [2, 3, 4];
      [[-44, 60], [46, 60], [0, 76]].forEach(([x, y], i) => {
        ell(q, x, y, 34, 11);
        q.fillStyle = "#fff";
        q.fill();
        ell(q, x, y + 1, 23, 7);
        q.fillStyle = "#e6eef6";
        q.fill();
        dessineObjet(q, M[i], x, y - 19, 23 / OBJ[M[i]].r, REPOS);
      });
      star(0, -22, 1.6, "ok");
    },
  })[N.s]();
  [BRANCHE.y, MONDE.sol, MONDE.H] = B0;
  ZL.length = 0;
}
