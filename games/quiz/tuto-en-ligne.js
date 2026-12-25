/* « À vos bulles ! » (games/quiz/en-ligne.js) : l'onglet, avant d'entrer dans un salon (une partie en ligne ne peut pas attendre) */
TJ.ajouter("quizavb", {
  bref: 1,
  ecran: () => cur === "quiz" && !!document.querySelector(".qzp.avb-acc .avb-go"),
  garde: () => cur === "quiz" && !!document.querySelector(".qzp.avb-acc"),
  evite: ".avb-go",
  etapes: [{ t: "De 2 à 8 joueurs, <b>les mêmes questions</b>, chacun son téléphone." }, { t: "<b>Crée un salon</b>, ou entre le code d’un ami.", halo: ".avb-go" }],
});
