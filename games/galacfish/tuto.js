/* Tutoriel de Galacfish (voir shared/ui/guide.js) : le jeu attend le premier geste, et rien ne touche le poisson tant qu’on apprend */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () => (window.GFTU && GFTU()) || null;
  const mer = () => typeof GFTH !== "undefined" && GFTH === "mer";
  let x0 = 0;
  TJ.ajouter("galac", {
    // au tout début d’une partie (après « Jouer » dans le salon, ou sur l’écran « Touche pour commencer »)
    ecran: () => cur === "galac" && !!G() && (G().st === "ready" || (G().st === "play" && G().dist < 600)),
    garde: () => cur === "galac" && !!G() && ["ready", "play", "pause"].includes(G().st),
    etapes: [
      {
        fige: 1,
        t: "Garde le doigt posé et <b>glisse</b> : ton poisson te suit.",
        pc: "Bouge la souris : ton poisson <b>la suit</b>.",
        avant: () => (x0 = G().x),
        // le doigt se pose sous le poisson (il nage vers où le doigt glisse)
        trajet: () => {
          const c = innerWidth / 2,
            y = Math.min(G().poisson()[1] + 90, innerHeight - 50);
          return [
            [c, y],
            [c - 80, y],
            [c + 80, y],
          ];
        },
        jusqua: () => (G().protege(2), G().st === "play" && Math.abs(G().x - x0) > 40),
      },
    ],
    fin: () => (mer() ? "Ramasse les <b>perles</b>, et ne touche rien d’autre !" : "Ramasse les <b>poussières</b> ✦, et ne touche rien d’autre !"),
    aides: [{ id: "frole", si: (r, d) => G().st === "play" && d > 9, t: "<b>Frôle</b> les obstacles sans les toucher : ton combo grimpe !" }],
  });
})();
