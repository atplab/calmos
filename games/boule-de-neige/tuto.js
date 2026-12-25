/* Tutoriel de Boule de neige (voir shared/ui/guide.js) : sortir de l'abri, lancer, rentrer. Rien ne touche le joueur tant qu'il apprend */
(() => {
  const N = () => (window.NBTU && NBTU()) || null;
  /* le côté où un bonhomme se montre ; -1 gauche, 1 droite */
  const cote = () => {
    const L = N().S.en.filter((e) => e.k !== "P" && e.st !== "pouf" && !(e.wall && e.ox < 0.6));
    return L.length ? Math.sign(L[0].wx) || 1 : 0;
  };
  const point = (x, y) => {
    const r = N().r;
    return [r.left + r.width * x, r.top + r.height * y];
  };
  let c = 1,
    n0 = 0;
  TJ.ajouter("neige", {
    ecran: () => cur === "neige" && !!N() && (N().debut || TJ.vu("neige") < 0),
    garde: () => cur === "neige" && !!N(),
    pendant: () => N().protege(),
    evite: ".nbpad",
    etapes: [
      {
        saute: () => N().S.cl,
        quand: () => cote() && (c = cote()),
        t: "Un bonhomme ! <b>Glisse vers lui</b> pour sortir de ton abri.",
        pc: "Un bonhomme ! Garde <b>← ou →</b> appuyée pour te pencher vers lui.",
        trajet: () => [point(0.5, 0.62), point(0.5 + 0.26 * (cote() || c), 0.62)],
        jusqua: () => N().dehors() && !!N().cible(),
      },
      {
        quand: () => !!N().cible(),
        t: "<b>Touche-le</b> : ta boule part droit sur lui.",
        pc: "<b>Clique</b> sur lui : ta boule part tout droit.",
        avant: () => (n0 = N().S.nl),
        cible: () => N().cible(),
        jusqua: () => N().S.nl > n0,
      },
      {
        saute: () => N().S.cl,
        t: "Glisse vers le bas : à l’abri, tu <b>refais des boules</b>.",
        pc: "Lâche la flèche : à l’abri, tu <b>refais des boules</b>.",
        trajet: () => [point(0.5, 0.5), point(0.5, 0.72)],
        jusqua: () => N().cache(),
      },
    ],
    fin: () => (N().S.cl ? "À toi de jouer !" : "Une <b>lueur dorée</b> ? Rentre vite, une boule arrive !"),
  });
})();
