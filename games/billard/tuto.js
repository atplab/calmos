/* Tutoriel du Billard (voir shared/ui/guide.js) : viser, puis tirer le premier coup (la casse).
   Pas en ligne (l’adversaire attendrait). */
(() => {
  const q = (s) => document.querySelector(s);
  const ok = () => typeof BG !== "undefined" && BG && BG.mode !== "online";
  // centre d’une bille à l’écran
  const ecran = (b) => {
    const V = biView();
    if (!V) return null;
    const r = V.cv.getBoundingClientRect();
    return [r.left + V.m + b.x * V.s, r.top + V.m + b.y * V.s];
  };
  // bille à viser : la plus proche de la blanche, pas déjà dans l’axe de la queue (le toucher doit changer la visée)
  let cible = null,
    a0 = 0;
  const choisir = () => {
    const c = biCue();
    cible = null;
    let d = 1e9;
    BG.b.forEach((b) => {
      if (!b.n || b.in) return;
      const a = Math.atan2(b.y - c.y, b.x - c.x),
        e = Math.abs(Math.atan2(Math.sin(a - BG.aim), Math.cos(a - BG.aim))),
        h = Math.hypot(b.x - c.x, b.y - c.y);
      e > 0.03 && h < d && ((d = h), (cible = b));
    });
    return cible;
  };
  const aMoi = () => BG.turn === 0 && BG.st === "aim";
  TJ.ajouter("billard", {
    ecran: () => cur === "billard" && ok() && !!q("#bicv") && BG.turn === 0 && BG.brk && (BG.st === "place" || BG.st === "aim"),
    garde: () => cur === "billard" && ok() && !!q("#bicv") && BG.st !== "over",
    evite: ".bicw",
    etapes: [
      {
        t: "Touche une bille pour <b>la viser</b>.",
        saute: () => !choisir(),
        avant: () => (a0 = BG.aim),
        cible: () => cible && ecran(cible),
        jusqua: () => Math.abs(BG.aim - a0) > 0.01,
      },
      {
        t: "Tire la <b>jauge</b> vers le bas, puis lâche.",
        pc: "Tiens <b>Espace</b> pour doser la force, puis lâche.",
        trajet: () => {
          const r = q("#bipw").getBoundingClientRect(),
            x = r.left + r.width / 2;
          return [
            [x, r.top + 12],
            [x, r.top + r.height * 0.75],
          ];
        },
        jusqua: () => BG.st === "strike" || BG.st === "moving" || BG.turn !== 0,
      },
    ],
    fin: "Rentre toutes tes billes, puis la <b>noire</b> en dernier.",
    aides: [
      { id: "molette", si: (r, d) => aMoi() && d > 6 && r > 3, t: "La <b>molette</b> règle la visée au millimètre.", pc: "Tourne la <b>molette</b> de ta souris : visée au millimètre.", sel: "#biwh" },
      { id: "types", si: (r) => aMoi() && r > 5, t: "Tes billes sont ici : <b>pleines</b> ou <b>rayées</b>.", halo: "#bist" },
      { id: "effet", si: (r, d) => aMoi() && d > 40 && r > 5 && !!q("#bisp"), t: "Ce bouton donne de <b>l’effet</b> à la blanche.", sel: "#bisp" },
    ],
  });
})();
