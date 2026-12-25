/* Tutoriel des Dames (voir shared/ui/guide.js) : contre l’ordinateur seulement. Avancer un pion ; la prise et la dame
   s’expliquent quand elles se présentent. */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () => (window.DM && DM.scr === "game" && DM.g && DM.g.k === "ai" ? DM.g : null);
  const S = () => DMT.dmReplay(G().mv).S;
  const monTour = () => !!G() && !q("#dmg .chend") && S().t === G().me && !DM.think;
  const cas = (i) => GUIDE.milieu(`#dmg .chs[data-v="${i}"]`);
  let c = null,
    n0 = 0;
  // coup conseillé : une prise s’il y en a (obligatoire), sinon un pion qui ne se fait pas prendre tout de suite
  const coup = () => {
    const s = S(),
      L = DMT.dmGen(s),
      fin = (m) => m.path[m.path.length - 1],
      sur = (m) => !DMT.dmGen(DMT.dmMk(s, m)).some((x) => x.cap.includes(fin(m))),
      mil = (m) => Math.abs((fin(m) & 7) - 3.5),
      A = L.filter(sur).sort((a, b) => b.cap.length - a.cap.length || mil(a) - mil(b));
    return A[0] || L[0] || null;
  };
  const prise = () => {
    const L = DMT.dmGen(S());
    return L.find((m) => m.cap.length) || null;
  };
  TJ.ajouter("draughts", {
    ecran: () => cur === "draughts" && monTour() && G().mv.length <= 1 && !!q("#dmg .chb"),
    garde: () => cur === "draughts" && !!G() && !!q("#dmg"),
    evite: "#dmg .chbw",
    etapes: [
      {
        saute: () => !monTour() || !(c = coup()),
        avant: () => (n0 = G().mv.length),
        // le pion tant qu’il n’est pas choisi, puis la prochaine case du trajet
        t: () => (DM.sel === c.f ? "Et maintenant <b>sa case</b>." : "Touche ce pion : il avance <b>en diagonale</b>."),
        cible: () => cas(DM.sel === c.f ? c.path[DM.seq.length] : c.f),
        jusqua: () => G().mv.length > n0,
      },
    ],
    fin: "Prends toutes les pièces adverses, ou <b>bloque-les</b> !",
    aides: [
      { id: "prise", si: () => monTour() && !!(c = prise()), t: "Une prise ! <b>Saute</b> par-dessus son pion.", trajet: () => (DM.sel === c.f ? cas(c.path[DM.seq.length]) : [cas(c.f), cas(c.path[0])]) },
      { id: "dame", si: () => [...S().b].some((p) => Math.abs(p) === 2 && Math.sign(p) === Math.sign(G().me)), t: "Une <b>dame</b> ! Elle file sur toute la diagonale." },
      { id: "reprendre", si: (r, d) => monTour() && d > 60 && r > 12 && !!q('#dmg [data-a="dmUndo"]'), t: "Un regret ? <b>Reprends</b> ton coup ici.", sel: '#dmg [data-a="dmUndo"]' },
    ],
  });
})();
