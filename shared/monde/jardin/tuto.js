/* Tutoriel du nouveau jardin (refonte déc. 2026, voir shared/ui/tutoriels-jeux.js) */
(() => {
  if (!window.TJ) return;
  const q = (s) => document.querySelector(s);
  TJ.ajouter("jardin", {
    ecran: () => !!q(".jdfs") && !q("#jdsh:not([hidden])"),
    garde: () => !!q(".jdfs"),
    etapes: [
      { sel: ".jdhd", t: "Bienvenue dans ton <b>jardin</b> ! Ici, les plantes poussent toutes seules, même quand tu n’es pas là." },
      { sel: '.jdbar [data-a="jdpl"]', t: "Touche <b>Planter</b>, choisis une graine, puis une place qui brille dans le sable." },
      { sel: ".jdsc", t: "Chaque plante passe par 5 étapes : graine, pousse, jeune, adulte, puis <b>fleurie</b>. Touche-la pour voir où elle en est." },
      { sel: '.jdbar [data-a="jdrecall"]', t: "Une plante fleurie fait une <b>bulle</b> toutes les 4 h. Rien ne fane : reviens quand tu veux." },
      { v: 2, sel: '.jdbar [data-a="jdcn"]', t: "Des <b>visiteurs</b> de l’aquarium viennent voir les plantes qu’ils aiment, même quand tu n’es pas là. Touche-les pour leur cadeau : le <b>Carnet</b> garde tout ce que tu découvres." },
      { v: 2, t: "Bonne balade dans ton jardin 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
