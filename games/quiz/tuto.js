/* Tutoriel du Quiz (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const Z = () => (window.QZTU && QZTU()) || null;
  TJ.ajouter("quiz", {
    ecran: () => cur === "quiz" && !!q(".qz-ch .qz-b:not([disabled])") && !!Z() && !Z().fait,
    garde: () => cur === "quiz" && !!q(".qz"),
    etapes: [
      {
        sel: ".qz-h",
        t: "Bienvenue dans le <b>Quiz</b> ! Lis bien la question.",
      },
      {
        sel: ".qz-ch",
        geste: "toucher",
        cible: () => {
          const b = document.querySelectorAll(".qz-ch .qz-b")[Z().bon];
          if (!b) return null;
          const r = b.getBoundingClientRect();
          return [r.left + r.width / 2, r.top + r.height / 2];
        },
        until: () => Z().fait,
        t: "Choisis une des <b>quatre réponses</b>. Pour cette fois, la main te souffle la bonne !",
      },
      {
        sel: ".qz-fb",
        t: "Chaque bonne réponse te donne une <b>bulle</b> 🫧. L’explication s’affiche ici.",
      },
      {
        sel: ".qz-next",
        click: 1,
        geste: "toucher",
        t: "Touche <b>Question suivante</b> pour continuer.",
      },
      { t: "Les questions s’enchaînent sans fin. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
