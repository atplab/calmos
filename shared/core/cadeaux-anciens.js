/* Cadeau aux joueurs actuels (déc. 2026, demandé) : le Pack Pouponnière est offert à ceux qui avaient DÉJÀ Calmos
   avant cette mise à jour, jamais aux nouveaux joueurs. Décidé une seule fois, au tout premier lancement de cette
   version, AVANT que l'appli n'écrive quoi que ce soit : des données de jeu déjà présentes = joueur actuel.
   cad:pou = 1 (à offrir), 0 (nouveau joueur), 2 (offert). Remis à l'ouverture de l'appli à partir du 19 déc. 2026
   (shared/monde/aquarium/decors-pouponniere.js). */
(() => {
  try {
    if (null !== localStorage.getItem("cad:pou")) return;
    const ancien = Object.keys(localStorage).some(
      (k) => /^(fl|aq|aq2|aq3|tu:done|soc:me|wd:fin|zn:st|pe:seen|bi:w)$/.test(k) || /^c:[a-z0-9_]+/.test(k),
    );
    localStorage.setItem("cad:pou", ancien ? "1" : "0");
  } catch (x) {}
})();
