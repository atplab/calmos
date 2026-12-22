/* Tutoriel de « À vos bulles ! » (games/quiz/en-ligne.js) : l'onglet, avant d'entrer dans un salon (une partie en ligne ne peut pas attendre) */
(() => {
  const q = (s) => document.querySelector(s);
  TJ.ajouter("quizavb", {
    ecran: () => cur === "quiz" && !!q(".qzp.avb-acc .avb-go"),
    garde: () => cur === "quiz" && !!q(".qzp.avb-acc"),
    etapes: [
      { sel: ".qzl-regles", t: "Bienvenue dans <b>À vos bulles !</b> De 2 à 8 joueurs répondent aux mêmes questions, chacun sur son téléphone." },
      { sel: ".x-bulle", t: "L’anneau autour de la bulle montre le temps : <b>20 secondes</b>. Une bonne réponse rapide donne jusqu’à <b>1000 points</b>, et une erreur ne retire rien." },
      { sel: ".avb-go [data-a=rmNew]", t: "<b>Crée un salon</b> et donne son code à tes amis. Tu y choisis aussi le thème des questions et ton Zeni." },
      { sel: ".avb-go [data-a=rmCode]", t: "Un ami t’a donné son code ? <b>Entre-le ici</b>. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
