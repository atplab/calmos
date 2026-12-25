/* Tutoriel des Échecs (voir shared/ui/guide.js) : contre l’ordinateur seulement. Un pion (toucher, puis case allumée),
   puis un cavalier en glissant. */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () => (typeof CH !== "undefined" && CH.scr === "game" && CH.g && CH.g.k === "ai" ? CH.g : null);
  const S = () => chD(G()).S;
  const monTour = () => !!G() && !chRes(G()) && chMy(G()) && !CH.think;
  const cas = (i) => GUIDE.milieu(`#chg .chs[data-v="${i}"]`);
  let c = null,
    n0 = 0;
  const note = () => (n0 = G().mv.length),
    joue = () => G().mv.length > n0;
  // un pion central qui avance de deux cases (e4/d4, ou e5/d5 avec les noirs)
  const pion = () => {
    const s = S(),
      L = chLegal(s),
      P = s.t > 0 ? [[52, 36], [51, 35], [50, 34], [53, 37]] : [[12, 28], [11, 27], [10, 26], [13, 29]];
    for (const [f, t] of P) {
      const m = L.find((m) => m.f === f && m.t === t);
      if (m) return m;
    }
    return L.find((m) => Math.abs(s.b[m.f]) === 1 && !chAtk(s.b, m.t, -s.t)) || L[0] || null;
  };
  // un cavalier vers le centre, sur une case libre que l’adversaire n’attaque pas
  const cavalier = () => {
    const s = S(),
      d = (t) => Math.abs((t & 7) - 3.5) + Math.abs((t >> 3) - 3.5);
    return chLegal(s).filter((m) => Math.abs(s.b[m.f]) === 2 && !s.b[m.t] && !chAtk(s.b, m.t, -s.t)).sort((a, b) => d(a.t) - d(b.t))[0] || null;
  };
  TJ.ajouter("chess", {
    ecran: () => cur === "chess" && monTour() && !CH.pr && G().mv.length <= 1 && !!q("#chg .chb"),
    garde: () => cur === "chess" && !!G() && !!q("#chg"),
    evite: "#chg .chbw",
    etapes: [
      { saute: () => !monTour() || !(c = pion()), avant: note, t: () => (CH.sel === c.f ? "Et maintenant une <b>case allumée</b>." : "Touche ce <b>pion</b>."), cible: () => cas(CH.sel === c.f ? c.t : c.f), jusqua: joue },
      { quand: monTour, avant: () => ((c = cavalier()), note()), t: "Le cavalier <b>saute en L</b>. Glisse-le, ou joue ce que tu veux.", apres: 1200, trajet: () => c && [cas(c.f), cas(c.t)], jusqua: joue },
    ],
    fin: "Attrape le roi adverse : <b>échec et mat</b> !",
    aides: [{ id: "reprendre", si: (r, d) => monTour() && d > 60 && r > 12, t: "Un regret ? <b>Reprends</b> ton coup ici.", cible: () => GUIDE.milieu('#chg [data-a="chUndo"]') }],
  });
})();
