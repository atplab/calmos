/* Tutoriel de la Pêche (voir shared/ui/guide.js) : lancer, ferrer, remonter une première prise.
   Quand ça mord, le jeu s’arrête un instant : le poisson attend que le joueur touche. */
(() => {
  const q = (s) => document.querySelector(s);
  const P = () => (window.PETU && PETU()) || {};
  const prise = () => !!q("#peov:not([hidden]) .pecard");
  let prises = 0;
  TJ.ajouter("peche", {
    ecran: () => cur === "peche" && P().st === "idle" && !q("#peov:not([hidden])"),
    garde: () => cur === "peche" && !!q("#pesc"),
    evite: "#pebt",
    etapes: [
      {
        t: "Touche l’eau pour <b>lancer</b> ta ligne.",
        pc: "Clique sur l’eau pour <b>lancer</b> ta ligne, ou appuie sur Espace.",
        cible: () => {
          const r = q("#pesc").getBoundingClientRect();
          return [r.left + r.width * 0.7, r.top + r.height * 0.72];
        },
        jusqua: () => P().st !== "idle",
      },
      { t: "<b>Ça mord !</b> Touche vite ici.", pc: "<b>Ça mord !</b> Clique ici, ou appuie sur Espace.", fige: 1, apres: 150, quand: () => P().st === "bite" || P().st === "reel" || P().st === "idle", saute: () => ["reel", "idle"].includes(P().st), cible: () => (P().st === "bite" ? GUIDE.milieu("#pebt") : null), jusqua: () => P().st === "reel" || P().st === "idle" },
      { t: () => (P().pull ? "Il tire : <b>relâche</b> !" : typeof Appareil !== "undefined" && Appareil.souris() ? "<b>Garde le bouton enfoncé</b> pour remonter." : "<b>Garde le doigt</b> dessus pour remonter."), saute: () => P().st !== "reel", tenir: 1, apres: 300, cible: () => (P().st === "reel" && !P().pull ? GUIDE.milieu("#pebt") : null), jusqua: () => P().st !== "reel" && ((prises = prise()), !0) },
    ],
    fin: () => (prises || prise() ? "Belle prise ! Elle entre dans ton <b>almanach</b>." : "Il s’est décroché… <b>Relance</b> ta ligne !"),
    aides: [{ id: "panier", si: (r) => P().st === "idle" && !prise() && r > 2.5 && Object.keys(st.get("pe:bag", {}) || {}).length > 0, t: "Tes doublons se vendent ici, contre des <b>bulles</b>.", sel: '[data-a="peBag"]' }],
  });
})();
