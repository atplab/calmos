/* Tutoriel d'Enligne-bloc (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const B = () => (window.BBTU && BBTU()) || null;
  const larg = (s) => Math.max(...s.c.map((e) => e[1])) + 1,
    haut = (s) => Math.max(...s.c.map((e) => e[0])) + 1;
  // geste exact : du centre de la pièce de la réserve jusqu'au point où le doigt la pose en (r, c)
  // (le jeu montre la pièce au-dessus du doigt : voir R() dans jeu.js)
  const chemin = (m) => {
    const b = B(),
      g = q("#bbg"),
      t = q(`#bbt .bbs[data-i="${m && m.i}"] .bbp`) || q(`#bbt .bbs[data-i="${m && m.i}"]`);
    if (!b || !g || !t || !b.P[m.i]) return null;
    const s = b.P[m.i].s,
      G = g.getBoundingClientRect(),
      n = G.width / 8,
      a = t.getBoundingClientRect();
    return [
      [a.left + a.width / 2, a.top + a.height / 2],
      [G.left + m.c * n + (larg(s) * n) / 2, G.top + m.r * n + haut(s) * n + 1.2 * n],
    ];
  };
  // une place libre pour une pièce, la plus centrale possible
  const place = () => {
    const b = B();
    if (!b) return null;
    let m = null,
      dm = 1e9;
    b.P.forEach((p, i) => {
      if (!p) return;
      for (let r = 0; r <= 8 - haut(p.s); r++)
        for (let c = 0; c <= 8 - larg(p.s); c++) {
          if (!b.fit(p.s, r, c)) continue;
          const d = Math.hypot(r + haut(p.s) / 2 - 4, c + larg(p.s) / 2 - 4);
          d < dm && ((dm = d), (m = { i, r, c }));
        }
    });
    return m;
  };
  // ligne du bas (ou la plus basse possible) qui n'attend plus qu'une pièce
  const ligne = () => {
    const b = B();
    if (!b) return null;
    for (let L = 7; L >= 0; L--)
      for (let i = 0; i < 3; i++) {
        const p = b.P[i];
        if (!p) continue;
        for (let k = 0; k < haut(p.s); k++) {
          const r = L - k;
          if (r < 0 || r + haut(p.s) > 8) continue;
          for (let c = 0; c <= 8 - larg(p.s); c++) if (b.prep(i, r, c, L)) return { i, r, c };
        }
      }
    return null;
  };
  let m1 = null,
    m2 = null,
    s0 = 0;
  TJ.ajouter("blocs", {
    ecran: () => cur === "blocs" && !!q("#bbg") && !!B() && !B().fin && !!q("#bbov").hidden,
    garde: () => cur === "blocs" && !!q("#bbg"),
    etapes: [
      {
        sel: ".bbw",
        t: "Bienvenue dans <b>Enligne-bloc</b> ! Range les pièces dans cette grille.",
      },
      {
        sel: ".pg-blocs",
        skip: () => !(m1 = place()),
        pre: () => (s0 = B().sc),
        trajet: () => chemin(m1),
        until: () => B().sc > s0,
        t: "Prends une pièce en bas et glisse-la dans la grille, comme la main.",
      },
      {
        sel: ".pg-blocs",
        skip: () => !(m2 = ligne()),
        trajet: () => chemin(m2),
        until: () => B().combo > 0 || !B().P[m2.i] || !B().fit(B().P[m2.i].s, m2.r, m2.c),
        t: "Cette ligne est presque pleine. Pose la pièce dans le trou !",
      },
      {
        sel: ".bbw",
        pre: function () {
          this.t =
            (B().combo > 0 ? "Bravo ! " : "") +
            "Une <b>ligne</b> ou une <b>colonne</b> pleine disparaît et te rapporte des points.";
        },
        t: "",
      },
      {
        sel: "#bbt",
        t: "Les pièces arrivent par <b>trois</b>. Place-les toutes pour en recevoir trois nouvelles.",
      },
      {
        sel: ".bbsc",
        skip: () => INFG === "blocs",
        t: "Atteins ce <b>score</b> pour gagner le niveau.",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Bloqué ? L’<b>ampoule</b> te montre où poser une pièce.",
      },
      { t: "Garde de la place pour les grandes pièces. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
