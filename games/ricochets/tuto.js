/* Tutoriel de Ricochets (voir shared/ui/tutoriels-jeux.js) : Zeni montre le geste avec la main fantôme,
   fait lancer une vraie pierre, explique l'angle (geste bas et rasant = plus de rebonds), puis fait
   battre un petit objectif : 3 rebonds. L'éclat de réussite apparaît là où la pierre finit ses rebonds. Nouvelle mécanique plus tard : ajouter des étapes avec v: 2, 3… */
(() => {
  const q = (s) => document.querySelector(s);
  const ok = () => cur === "ricochets" && !!window.RICO && !!q("#rcCv");
  // geste bas et rasant : de la pierre vers le lac, sans monter trop haut sur l'écran
  const geste = () => {
    const p = RICO.pierreEcran();
    if (!p) return null;
    const H = innerHeight,
      x = Math.round(p[0] / 6) * 6,
      y = Math.round(p[1] / 6) * 6;
    return [
      [x, y],
      [x - 4, y - Math.round(H * 0.09)],
      [x - 8, y - Math.round(H * 0.17)],
    ];
  };
  let n0 = 0;
  TJ.ajouter("ricochets", {
    ecran: () => ok() && RICO.etat.mode === "libre" && RICO.phase() === "main" && !q("#rcPan.on"),
    garde: () => ok(),
    etapes: [
      { t: "Bienvenue au bord du lac ! Ici, on fait des <b>ricochets</b>." },
      {
        play: 1,
        sel: "#rcCv",
        pre: () => (n0 = RICO.etat.lancers),
        t: "Pose ton doigt sur la pierre, <b>glisse vers le lac</b> d’un geste vif, puis lâche.",
        trajet: geste,
        until: () => RICO.etat.lancers > n0,
      },
      {
        play: 1,
        sel: "#rcCv",
        t: "Regarde-la rebondir…",
        until: () => !RICO.etat.vol && RICO.etat.lancers > n0,
        okPos: () => RICO.finEcran(),
      },
      {
        t: "Le secret : un geste <b>bas et rasant</b>. Lâche la pierre près de l’eau, elle rebondit plus. Un geste qui monte haut la fait plonger.",
      },
      {
        play: 1,
        sel: "#rcCv",
        pre: () => (n0 = RICO.etat.lancers),
        t: "À toi : fais au moins <b>3 rebonds</b>. Essaie autant de fois que tu veux.",
        trajet: geste,
        until: () => RICO.etat.lancers > n0 && !RICO.etat.vol && !!RICO.etat.dernier && RICO.etat.dernier.rebonds >= 3,
        okPos: () => RICO.finEcran(),
      },
      { t: "Bravo ! Lance autant de pierres que tu veux 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
