/* Tutoriels du Quiz « La Grande Bulle » (voir shared/ui/tutoriels-jeux.js) : le plateau, puis le salon des catégories */
(() => {
  const q = (s) => document.querySelector(s);
  const Z = () => (window.QZTU && QZTU()) || null;
  TJ.ajouter("quiz", {
    ecran: () => cur === "quiz" && !q(".qzp.qzl") && !!q(".qz-ch .qz-b:not([disabled])") && !!Z() && !Z().fait,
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
      {
        v: 2,
        sel: ".qzm",
        t: "Nouveau : les <b>modes</b> du quiz sont en haut. Essaie <b>Qui veut gagner des bulles ?</b> 15 questions de plus en plus dures, des jokers, et jusqu’à 200 bulles à gagner.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  /* Qui veut gagner des bulles ? (games/quiz/long.js) : la première question, « dernier mot », l’échelle, les jokers */
  const L = () => (window.QZLTU && QZLTU()) || null;
  TJ.ajouter("quizlong", {
    ecran: () => cur === "quiz" && !!q(".qzp.qzl .x-rep .qzl-vu") && !!L() && L().ecran === "q" && L().e === "q" && L().rv === 4 && L().ch < 0,
    garde: () => cur === "quiz" && !!q(".qzp.qzl") && !!L() && !L().perdu,
    etapes: [
      {
        sel: ".qzl-bande",
        t: "Bienvenue dans <b>Qui veut gagner des bulles ?</b> 15 questions, de plus en plus dures. Aux questions <b>5</b> et <b>10</b> (en or), tes bulles sont à l’abri.",
      },
      {
        sel: ".qz-ch",
        geste: "toucher",
        cible: () => {
          const b = document.querySelectorAll(".qz-ch .qz-b")[L().bon];
          if (!b) return null;
          const r = b.getBoundingClientRect();
          return [r.left + r.width / 2, r.top + r.height / 2];
        },
        until: () => L().ch === L().bon,
        t: "Choisis une réponse. Pour cette fois, la main te souffle la bonne !",
      },
      {
        sel: ".qzl-dm",
        t: "Zeni te demande si c’est ton <b>dernier mot</b> : <b>Non</b> pour changer d’avis, <b>Oui</b> pour valider.",
      },
      {
        sel: ".qzl-oui",
        click: 1,
        geste: "toucher",
        t: "Touche <b>Oui !</b>",
      },
      {
        sel: ".qz-next",
        click: 1,
        geste: "toucher",
        t: "Bravo ! Touche <b>Suivant</b> pour voir l’échelle des gains.",
      },
      {
        sel: ".qzl-ech",
        t: "Chaque bonne réponse te fait monter, jusqu’à <b>200</b> 🫧. Si tu te trompes, tu retombes au dernier palier.",
      },
      {
        sel: ".qzl-rep2",
        t: "Tu peux aussi <b>repartir</b> quand tu veux avec les bulles déjà gagnées.",
      },
      {
        sel: ".qzl-ech-b .qzl-go",
        click: 1,
        geste: "toucher",
        t: "On continue ? Touche ici pour la question suivante.",
      },
      {
        sel: ".qzl-j",
        t: "Tes <b>3 jokers</b>, une fois par partie : <b>50/50</b> enlève deux mauvaises réponses, <b>Zeni</b> te donne son avis et <b>Changer</b> pioche une autre question.",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
