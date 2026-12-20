/* Tutoriels du Quiz « La Grande Bulle » (voir shared/ui/tutoriels-jeux.js) : le plateau, puis le salon des catégories */
(() => {
  const q = (s) => document.querySelector(s);
  const Z = () => (window.QZTU && QZTU()) || null;
  TJ.ajouter("quiz", {
    ecran: () => cur === "quiz" && !!q(".qz-ch .qz-b:not([disabled])") && !!Z() && !Z().fait,
    garde: () => cur === "quiz" && !!q(".qzp"),
    etapes: [
      {
        sel: ".qz-h",
        t: "Bienvenue dans <b>La Grande Bulle</b> ! Zeni anime le jeu : lis bien sa question.",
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
        t: "Bonne réponse : la foule fait la fête et tu gagnes une <b>bulle</b> 🫧. L’explication s’affiche ici.",
      },
      {
        sel: ".qz-next",
        click: 1,
        geste: "toucher",
        t: "Touche <b>Suivant</b> pour la question d’après.",
      },
      { t: "Les questions s’enchaînent sans fin. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
  TJ.ajouter("quizsalon", {
    ecran: () => cur === "quiz" && !!q(".qzs .ecr"),
    garde: () => cur === "quiz" && !!q(".qzs"),
    etapes: [
      {
        sel: ".qzs-fams",
        t: "Le quiz a son salon ! En haut, les <b>familles</b> : culture générale, sciences, drapeaux… Fais-les glisser.",
      },
      {
        sel: ".qzs-ecrans",
        t: "Chaque écran est un <b>sujet</b>. Touche un écran et la partie commence, ou « Toute la famille » pour tout mélanger.",
      },
      {
        sel: ".qzs-go",
        t: "Ce bouton vert lance une partie tout de suite ; ensuite, il reprend ton <b>dernier sujet</b>.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
})();
