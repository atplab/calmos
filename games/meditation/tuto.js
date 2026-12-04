/* Tutoriel de la Méditation (voir shared/ui/tutoriels-jeux.js) : visite de la zone calme, puis un exercice de respiration */
(() => {
  const q = (s) => document.querySelector(s);
  TJ.ajouter("medit", {
    // respiration figée pendant les explications
    pause: !0,
    ecran: () => cur === "medit" && !!q(".znop") && !ZN.ses && !ZN.br,
    garde: () => cur === "medit" && !ZN.ses,
    etapes: [
      {
        sel: ".gdet",
        t: "Bienvenue dans la <b>zone calme</b> ! Ici, pas de score : juste un moment pour souffler.",
      },
      {
        sel: ".znop .rc",
        t: "Les <b>séances guidées</b> : une voix t’accompagne, avec un son doux en fond.",
      },
      {
        sel: ".rc:has([data-a=znSnd])",
        t: "Le <b>mixeur de sons</b> : mer, pluie, oiseaux… Mélange-les comme tu veux.",
      },
      {
        sel: "[data-a=znBr]",
        click: 1,
        geste: "toucher",
        t: "Essayons la <b>respiration</b>. Touche « Ouvrir ».",
      },
      {
        sel: '.znpre [data-v="0"]',
        click: 1,
        geste: "toucher",
        t: "Choisis un rythme. <b>Cohérence</b> : 5 s pour inspirer, 6 s pour expirer.",
      },
      {
        sel: "#znbc",
        t: "Suis le cercle : <b>inspire</b> quand il grandit, <b>expire</b> quand il rapetisse.",
      },
      {
        sel: "[data-a=znBStop]",
        t: "Tu peux arrêter quand tu veux. Chaque séance finie compte dans tes moments de calme.",
      },
      { t: "Respire tranquillement, je te laisse 🌿", btn: "Merci", end: 1 },
    ],
  });
})();
