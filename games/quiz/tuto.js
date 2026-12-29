/* Tutoriels du Quiz « La Grande Bulle » (voir shared/ui/guide.js) : le plateau, le salon des catégories, puis
   « Qui veut gagner des bulles ? » */
(() => {
  const q = (s) => document.querySelector(s);
  const Z = () => (window.QZTU && QZTU()) || null;
  const rep = (k) => GUIDE.milieu(document.querySelectorAll(".qz-ch .qz-b")[k]);
  TJ.ajouter("quiz", {
    ecran: () => cur === "quiz" && !q(".qzp.qzl") && !!q(".qz-ch .qz-b:not([disabled])") && !!Z() && !Z().fait,
    garde: () => cur === "quiz" && !!q(".qzp") && !!Z(),
    evite: [".qz-ch", ".qz-ch", ".qz-h"], // deux fois : mieux vaut couvrir la bulle de Zeni que deux réponses (petit écran)
    etapes: [{ t: "Quelle est la bonne réponse ? Psst… <b>celle-ci</b> !", apres: 2600, cible: () => rep(Z().bon), jusqua: () => Z().fait }],
    fin: "Une bonne réponse, <b>une bulle</b> ! Je ne souffle plus.",
  });
  TJ.ajouter("quizsalon", {
    v: 2,
    bref: 1,
    ecran: () => cur === "quiz" && !!q(".qzs .ecr"),
    garde: () => cur === "quiz" && !!q(".qzs"),
    etapes: [
      { v: 1, t: "Chaque écran est un <b>sujet</b>. Lequel te tente ?", evite: ".qzs-ecrans" },
      { v: 2, t: "Les <b>modes</b> sont en haut. Dans l’un d’eux, jusqu’à 200 bulles !", halo: ".qzm" },
    ],
  });
  /* Qui veut gagner des bulles ? (games/quiz/long.js) : la première question, « dernier mot », les jokers */
  const L = () => (window.QZLTU && QZLTU()) || null;
  TJ.ajouter("quizlong", {
    ecran: () => cur === "quiz" && !!q(".qzp.qzl .x-rep .qzl-vu") && !!L() && L().ecran === "q" && L().e === "q" && L().rv === 4 && L().ch < 0,
    garde: () => cur === "quiz" && !!q(".qzp.qzl") && !!L() && !L().perdu,
    evite: [".qz-ch", ".qz-ch", ".qzl-dm", ".qz-h"],
    etapes: [
      { t: "Une réponse, puis ton dernier mot. Psst… <b>celle-ci</b> !", apres: 2600, cible: () => rep(L().bon), jusqua: () => L().ch === L().bon },
      { t: "C’est ton <b>dernier mot</b> ? Touche Oui !", sel: ".qzl-oui", jusqua: () => L().e !== "q" || !GUIDE.vis(".qzl-oui") },
    ],
    fin: "Aux questions <b>5</b> et <b>10</b>, tu peux partir avec tes bulles.",
    aides: [{ id: "jokers", si: (r) => L().e === "q" && L().ch < 0 && r > 6, t: "Tes <b>3 jokers</b> servent une fois chacun.", halo: ".qzl-j" }],
  });
})();
