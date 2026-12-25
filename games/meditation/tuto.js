/* Zone calme (voir shared/ui/guide.js) : une phrase en arrivant, puis une au premier exercice de respiration */
(() => {
  const vis = (s) => GUIDE.vis(s),
    SONS = ".rcli[data-a=znSnd],.rc:has([data-a=znSnd])"; // le lobby décoré (lobbies-decor.js), ou celui du mode Noël
  TJ.ajouter("medit", {
    bref: 1,
    ecran: () => cur === "medit" && !!vis(".rclb[data-j=medit],.znop") && !ZN.ses && !ZN.br,
    garde: () => cur === "medit" && !ZN.ses,
    etapes: [{ t: "Ici, <b>aucun score</b>. Une séance, une respiration ou des sons doux ?", evite: ".rclg,.znop" }],
    aides: [
      { id: "souffle", si: () => !!vis("#znbc"), t: "<b>Inspire</b> quand le cercle grandit, <b>expire</b> quand il rapetisse.", evite: "#znbc" },
      { id: "sons", si: (r) => r > 9 && !ZN.br && !!vis(SONS), t: "Mer, pluie, oiseaux : <b>mélange les sons</b> comme tu veux.", halo: SONS },
    ],
  });
})();
