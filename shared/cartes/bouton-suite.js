/* Boutons « Bouteilles à la mer » et « Chez Zeni » de la page Jeux, suite (v2078) : ce qui demande les cartes (CT) et les
   actions. Le dessin est dans bouton-jeux.js, inclus plus tôt. */
(function () {
  // Réglage changé : l'accueil se redessine s'il est affiché.
  addEventListener("calmos-cartes", () => {
    try {
      cur === null && document.querySelector(".tile") && home();
    } catch (e) {}
  });
  // Les cartes sont prêtes : la rangée déjà affichée reçoit son texte et ses bouteilles, à la même taille.
  try {
    rangMaj();
  } catch (e) {}
  setTimeout(
    () =>
      Object.assign(act, {
        // La marée (étape 4) n'existe pas encore.
        ctMaree: () => {
          if (typeof CT === "undefined" || !CT.visible()) return;
          typeof window.ctMaree === "function" ? window.ctMaree() : gToast("La marée arrive bientôt");
        },
      }),
    0,
  );
})();
