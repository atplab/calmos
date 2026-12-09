/* Cadeau aux joueurs actuels (déc. 2026, demandé) : le Pack Pouponnière est offert à ceux qui avaient DÉJÀ Calmos
   avant cette mise à jour, jamais aux nouveaux joueurs. Décidé une seule fois, au tout premier lancement de cette
   version, AVANT que l'appli n'écrive quoi que ce soit : des données de jeu déjà présentes = joueur actuel.
   cad:pou = 1 (à offrir), 0 (nouveau joueur), 2 (offert). Remis à l'ouverture de l'appli à partir du 19 déc. 2026
   (shared/monde/aquarium/decors-pouponniere.js). */
/* Nouveaux joueurs des 8 et 9 déc. 2026 (demandé) : cadeau aussi. Premier lancement avant le 10 déc. = 1 ; joueur déjà
   marqué nouveau (0) dont la fenêtre d'âge a été remplie ces deux jours-là (calmos-family-v1.at = 1er lancement) = 1. */
(() => {
  try {
    const D0 = new Date(2026, 11, 8).getTime(),
      D1 = new Date(2026, 11, 10).getTime();
    if ("0" === localStorage.getItem("cad:pou")) {
      const at = +((JSON.parse(localStorage.getItem("calmos-family-v1") || "null") || {}).at || 0);
      if (at >= D0 && at < D1) localStorage.setItem("cad:pou", "1");
      return;
    }
    if (null !== localStorage.getItem("cad:pou")) return;
    const ancien = Object.keys(localStorage).some(
      (k) => /^(fl|aq|aq2|aq3|tu:done|soc:me|wd:fin|zn:st|pe:seen|bi:w)$/.test(k) || /^c:[a-z0-9_]+/.test(k),
    );
    localStorage.setItem("cad:pou", ancien || Date.now() < D1 ? "1" : "0");
  } catch (x) {}
})();
