// Rappel des touches d'un jeu sur ordinateur : touchesPC([["← →", "Déplacer"], …]) rend la liste en HTML.
// Une touche par groupe séparé d’une espace. Textes traduits à l’affichage (shared/core/langue-ecran.js).
const touchesPC = (l) =>
  '<dl class="pc-tch">' +
  l
    .map(
      ([t, quoi]) =>
        `<div><dt>${t
          .split(" ")
          .map((k) => `<kbd>${k}</kbd>`)
          .join("")}</dt><dd>${quoi}</dd></div>`,
    )
    .join("") +
  "</dl>";
