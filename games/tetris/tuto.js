/* Tutoriel de Tèconta (voir shared/ui/guide.js) : la pièce reste en l’air pendant que Zeni montre, et repart dès qu’on touche */
(() => {
  const q = (s) => document.querySelector(s);
  const D = () => window.__TTDBG;
  const U = () => (D() && D().tu && D().tu()) || null;
  // centre de la pièce qui tombe, à l'écran
  const piece = () => {
    const u = U(),
      r = q("#ttcv").getBoundingClientRect();
    if (!u.cs.length) return null;
    const x = u.cs.reduce((e, c) => e + c[0], 0) / u.cs.length,
      y = Math.max(1, u.cs.reduce((e, c) => e + c[1], 0) / u.cs.length);
    return [r.left + (x + 0.5) * u.G, r.top + (y + 0.5) * u.G];
  };
  const va = (dx, dy) => () => {
    const a = piece(),
      u = U();
    if (!a) return null;
    const s = dx && u.p.x > 3 ? -1 : 1;
    return [a, [a[0] + s * dx * u.G, a[1] + dy * u.G]];
  };
  let x0 = 0,
    k0 = 0,
    ln = !1;
  TJ.ajouter("tetris", {
    ecran: () => cur === "tetris" && !!q("#ttcv") && !!U() && !U().ch && !!U().p && !U().fin,
    garde: () => cur === "tetris" && !!q("#ttcv") && !!U(),
    evite: "#ttw",
    etapes: [
      { fige: 1, t: "Glisse : la pièce <b>suit ton doigt</b>.", pc: "<b>← →</b> : la pièce se déplace.", avant: () => ((x0 = U().p.x), (k0 = U().n)), trajet: va(2.2, 0), jusqua: () => U().n > k0 || (!!U().p && U().p.x !== x0) },
      { fige: 1, t: "Touche : elle <b>tourne</b>.", pc: "<b>↑</b> : elle tourne.", avant: () => (k0 = U().rot), cible: piece, jusqua: () => U().rot > k0 },
      {
        fige: 1,
        t: () => (ln ? "Ta pièce va pile <b>dans ce trou</b> : glisse vers le bas." : "Glisse <b>vers le bas</b> : elle tombe d’un coup."),
        pc: "<b>Espace</b> : elle tombe d’un coup.",
        avant: () => ((ln = D().prep()), (k0 = U().n)),
        trajet: va(0, 5),
        jusqua: () => U().n > k0,
      },
    ],
    fin: "Une ligne <b>pleine</b> disparaît. À toi !",
    aides: [
      { id: "garder", si: (r, d) => d > 14 && !U().hold && !U().fin, t: "Glisse <b>vers le haut</b> pour garder une pièce de côté.", pc: "<b>C</b> garde une pièce de côté." },
      { id: "boutons", si: (r, d) => d > 40 && !!GUIDE.vis(".ttrow:not(.nob) .ttcl"), t: "Ces <b>boutons</b> marchent aussi.", halo: ".ttrow:not(.nob) .ttcl" },
    ],
  });
})();
