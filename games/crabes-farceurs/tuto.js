/* Tutoriel des Crabes farceurs (voir shared/ui/guide.js) : le jeu s’arrête un instant sur le premier crabe */
(() => {
  const q = (s) => document.querySelector(s);
  const Z = () => (window.ZCTU && ZCTU()) || null;
  // position d'un farceur sorti de son trou, parmi ces sortes (u = l’oursin)
  const sorti = (k) => {
    const t = Z();
    if (!t || !t.S.HO) return null;
    const e = t.S.E.find((e) => k.includes(e.k) && e.st !== "down" && e.up > 0.5);
    if (!e) return null;
    const o = t.S.HO[e.h],
      r = q("#zcc").getBoundingClientRect();
    return [r.left + o.x * t.pk, r.top + (o.y - o.sz * 0.7) * t.pk];
  };
  let n0 = 0;
  TJ.ajouter("crabes", {
    ecran: () => cur === "crabes" && !!q("#zcc") && !!Z() && Z().S.state === "ready",
    garde: () => cur === "crabes" && !!q("#zcc") && !!Z(),
    etapes: [
      { t: "Des crabes vont sortir ! Touche pour <b>commencer</b>.", cible: () => GUIDE.milieu("#zcc"), jusqua: () => Z().S.state === "play" },
      { t: "<b>Tape-le</b> avant qu’il replonge !", quand: () => !!sorti("chgsp"), fige: 1, apres: 150, avant: () => (n0 = Z().S.cnt || 0), cible: () => sorti("chgsp"), jusqua: () => (Z().S.cnt || 0) > n0 },
    ],
    fin: "Attrape-en assez avant la fin du temps !",
    aides: [{ id: "oursin", si: () => !!sorti("u"), t: "Pas <b>l’oursin</b> : il pique ! Laisse-le replonger." }],
  });
})();
