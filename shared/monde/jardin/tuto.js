/* Coin jardin (voir shared/ui/guide.js) : une phrase en arrivant, puis une à chaque découverte ; planter et tailler
   s'expliquent dans leur bulle (loupe.js), le bouquet sur sa carte */
(() => {
  if (!window.TJ) return;
  const q = (s) => document.querySelector(s),
    ferme = () => !q("#jdsh:not([hidden])");
  /* COINJ.la() reste vrai quand on change de page depuis le jardin : l'aquarium doit être à l'écran */
  const libre = () => garde() && !q("#jdsh:not([hidden]),.cjl,#aqnm") && JD.mode() === null && !COINJ.GESTE.actif(),
    garde = () => !!window.COINJ && COINJ.la() && !!q(".aqfs");
  TJ.ajouter("jardin", {
    v: 3,
    ecran: () => garde() && ferme() && !document.body.classList.contains("dbut"),
    garde: () => !!q(".aqfs") && (garde() || !!q("#jdsh")),
    etapes: [{ t: "Ton jardin ! Choisis une <b>graine</b> dans la Boutique.", saute: () => !!q(".cj .cjp"), sel: '.cjbar [data-a="jdpl"]', jusqua: () => !ferme() }, { t: "Touche une plante pour voir <b>où elle en est</b>.", saute: () => !q(".cj .cjp"), halo: ".cj .cjp" }],
    fin: () => (ferme() ? "Touche l’ouverture pour ressortir dans <b>l’aquarium</b>." : ""),
    aides: [
      { id: "bulles", si: (r) => libre() && r > 5 && !!q(".cj .cjp"), t: "Fleurie, une plante fait des <b>bulles</b>. Rien ne fane !" },
      { id: "deplacer", si: (r, d) => libre() && d > 20 && r > 5 && !!q(".cj .cjp"), t: "Garde le doigt sur une plante pour <b>la déplacer</b>.", pc: "Attrape une plante avec la souris pour <b>la déplacer</b>." },
    ],
  });
  const mot = (id, ecran, t, halo) => TJ.ajouter(id, { bref: 1, ecran: () => libre() && ecran(), garde, etapes: [{ t, halo }] });
  mot("jardin-algue", () => TJ.vu("jardin") >= 3 && !!q(".cj .cjm"), "Une algue ! <b>Touche-la</b> pour l’enlever.", ".cj .cjm");
  mot("jardin-plantes", () => TJ.vu("jardin") >= 3 && !!q(".cj .cjp"), "Chaque plante a son geste et son bruit. <b>Touche-la</b> !", ".cj .cjp");
  mot("jardin-visite", () => TJ.vu("jardin") >= 3 && !!q(".cj .cjp.exi"), "Elle est exigeante : <b>touche-la chaque jour</b>, elle fera plus de bulles.", ".cj .cjp.exi");
  /* le crabe marchand (v2193), dans l'inventaire ouvert */
  const etal = () => q("#jdsh.open .jdma:not(.jdvt)") && !q("#jdcp,#aqnm");
  TJ.ajouter("jardin-marchand", { bref: 1, ecran: () => TJ.vu("jardin") >= 3 && !!etal(), garde: () => !!etal(), etapes: [{ t: "Une plante en trop ? <b>Touche le crabe</b> : il l’achète, ou elle va au compost.", halo: "#jdsh .jdma" }] });
  /* compost : la couleur d'abord (v2140), et la pousse pour un jardin où rien n'est encore en fleur */
  const co = (f) => TJ.vu("jardin-algue") >= 1 && !q(".cj .cjm.tenue,.cjvo") && +JD.lire().pk > 0 && f(JD.G(JD.lire()).p, (x) => JD.etape(x) >= 4 && !JD.rare(x));
  mot("jardin-couleur", () => co((P, v) => P.some(v)), "Du compost ! Verse-le sur une plante <b>en fleur</b> : sa couleur change peu à peu.", '.cjbar [data-a="jdco"]');
  mot("jardin-compost", () => co((P, v) => P.length && !P.some(v)), "Du compost ! Glisse-le sur une plante : elle pousse <b>plus vite</b>.", '.cjbar [data-a="jdco"]');
})();
