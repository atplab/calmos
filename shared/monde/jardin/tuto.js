/* Tutoriel du coin jardin (v2091, voir shared/ui/tutoriels-jeux.js) */
(() => {
  if (!window.TJ) return;
  const q = (s) => document.querySelector(s);
  TJ.ajouter("jardin", {
    ecran: () => !!window.COINJ && COINJ.la() && !q("#jdsh:not([hidden])"),
    garde: () => !!q(".aqfs") && (COINJ.la() || !!q("#jdsh")),
    etapes: [
      {
        v: 3,
        t: "Voici ton <b>jardin</b>, juste à droite de ton aquarium ! Glisse vers la droite pour y venir, vers la gauche pour repartir.",
        pc: "Voici ton <b>jardin</b>, juste à droite de ton aquarium ! Tire l’eau avec la souris, ou touche les boutons <b>Jardin</b> et <b>Aquarium</b>.",
      },
      { v: 3, sel: '.cjbar [data-a="jdpl"]', t: "Touche <b>Planter</b>, choisis une graine, puis une place dans le sable." },
      {
        v: 3,
        sel: ".cjp",
        t: "Touche une plante pour voir où elle en est. Pour la <b>déplacer</b>, garde le doigt dessus, puis glisse.",
        pc: "Clique sur une plante pour voir où elle en est. Pour la <b>déplacer</b>, attrape-la avec la souris.",
      },
      { v: 3, sel: "#cjb", t: "Une plante fleurie fait des <b>bulles</b> toutes les 4 h, 2 récoltes au plus. Rien ne fane : reviens quand tu veux 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
