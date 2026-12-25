/* Tutoriel du Solitaire (voir shared/ui/guide.js) : au début d’une donne (niveaux ou mode rapide).
   Une carte qui peut bouger (même conseil que l’ampoule, sans dépenser de bulle), puis la pioche. */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () => (typeof SL !== "undefined" && SL.g && !SL.done && q("#sob") ? SL.g : null);
  // la partie visible de la carte (le haut, quand d’autres cartes la recouvrent)
  const carte = (c) => {
    const e = SL.el && SL.el[c],
      r = e && e.getBoundingClientRect();
    return r && r.width ? [r.left + r.width / 2, r.top + Math.min(r.height / 2, Math.max(12, r.height * 0.14))] : null;
  };
  let h = null,
    e0 = "";
  const etat = () => G().S.length + ":" + G().W.length + ":" + G().mv;
  TJ.ajouter("solitaire", {
    ecran: () => cur === "solitaire" && !!G() && G().mv === 0 && !SL.busy && !!q("#sob .scd"),
    garde: () => cur === "solitaire" && !!G(),
    evite: "#sob",
    etapes: [
      {
        t: "Touche cette carte : elle trouve <b>sa place</b> toute seule.",
        saute: () => {
          h = null;
          try {
            h = soHintFind();
          } catch (e) {}
          return !h || h.c < 0;
        },
        avant: () => (e0 = etat()),
        cible: () => carte(h.c),
        jusqua: () => etat() !== e0,
      },
      { t: "Rien à jouer ? Touche la <b>pioche</b>.", saute: () => !G().S.length, avant: () => (e0 = etat()), cible: () => GUIDE.milieu("#sob .sstk"), jusqua: () => etat() !== e0 },
    ],
    fin: "En bas, rouge sur noir <b>en descendant</b>. En haut, de l’as au roi.",
    aides: [
      { id: "annuler", si: (r, d) => d > 15 && r > 7, t: "<b>Annuler</b> revient en arrière, autant que tu veux.", sel: '#sog [data-a="soUndo"]' },
      { id: "indice", si: (r) => r > 14, t: "L’<b>ampoule</b> te montre un coup.", sel: "#sog .hintb" },
    ],
  });
})();
