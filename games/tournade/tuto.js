/* Tutoriel de Tournade (voir shared/ui/guide.js) */
(() => {
  const Z = () => (window.TNTU && TNTU()) || null;
  let k = -1;
  // jamais la dernière pièce fausse : la tourner finirait le niveau
  const choisir = () => {
    const z = Z();
    k = z.faux.length > 1 ? z.faux.sort((a, b) => z.tours(a) - z.tours(b) || a - b)[0] : -1;
    return k < 0;
  };
  const etape = (t, plus) => ({ t, saute: choisir, cible: () => GUIDE.milieu(`.tn-t[data-v="${k}"]`), jusqua: () => Z().fini || Z().ok(k), ...plus });
  TJ.ajouter("tournade", {
    ecran: () => cur === "tournade" && !!Z() && !Z().fini,
    garde: () => cur === "tournade" && !!document.querySelector(".tn-g") && !!Z(),
    evite: ".tn-g",
    etapes: [etape("Touche cette pièce : <b>elle tourne</b>. Relie ses fils aux voisins."), etape("Encore celle-ci. Bien reliée, <b>elle s’allume</b> !", { apres: 2500 })],
    fin: "Relie tous les fils : <b>un dessin</b> va apparaître !",
    aides: [{ id: "indice", si: (r) => r > 12, t: "L’<b>ampoule</b> remet une pièce en place.", sel: ".hintb" }],
  });
})();
