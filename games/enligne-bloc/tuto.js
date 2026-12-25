/* Tutoriel d'Enligne-bloc (voir shared/ui/guide.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const B = () => (window.BBTU && BBTU()) || null;
  const larg = (s) => Math.max(...s.c.map((e) => e[1])) + 1,
    haut = (s) => Math.max(...s.c.map((e) => e[0])) + 1;
  // du centre de la pièce de la réserve jusqu'au point où le doigt la pose en (r, c)
  // (le jeu montre la pièce au-dessus du doigt : voir R() dans jeu.js)
  const chemin = (m) => {
    const b = B(),
      t = q(`#bbt .bbs[data-i="${m.i}"] .bbp`) || q(`#bbt .bbs[data-i="${m.i}"]`);
    if (!t || !b.P[m.i]) return null;
    const s = b.P[m.i].s,
      G = q("#bbg").getBoundingClientRect(),
      n = G.width / 8;
    return [GUIDE.milieu(t), [G.left + m.c * n + (larg(s) * n) / 2, G.top + m.r * n + haut(s) * n + 1.2 * n]];
  };
  // une place libre pour une pièce, la plus centrale possible
  const place = () => {
    const b = B();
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
  let m = null,
    s0 = 0;
  TJ.ajouter("blocs", {
    ecran: () => cur === "blocs" && !!q("#bbg") && !!B() && !B().fin && !!q("#bbov").hidden,
    garde: () => cur === "blocs" && !!q("#bbg") && !!B(),
    evite: ["#bbg", "#bbt"],
    etapes: [
      { t: "Glisse une pièce <b>dans la grille</b>.", saute: () => !(m = place()), avant: () => (s0 = B().sc), trajet: () => chemin(m), jusqua: () => B().sc > s0 },
      { t: "Bouche le trou : une ligne <b>pleine</b> disparaît !", saute: () => !(m = ligne()), trajet: () => chemin(m), jusqua: () => B().combo > 0 || !B().P[m.i] || !B().fit(B().P[m.i].s, m.r, m.c) },
    ],
    fin: "Garde de la place pour <b>les grandes pièces</b> !",
    aides: [
      { id: "trois", si: (r) => B().P.filter(Boolean).length === 1 && r > 1.5, t: "Place cette pièce : <b>trois nouvelles</b> arrivent." },
      { id: "indice", si: (r) => r > 12, t: "L’<b>ampoule</b> te montre où poser une pièce.", sel: ".hintb" },
    ],
  });
})();
