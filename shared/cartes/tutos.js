/* Cartes à collectionner (voir shared/ui/guide.js) : une ou deux phrases à la première visite de chaque page
   (marée, échanges, kiosque), le reste au bon moment. Réglage « Cartes à collectionner » désactivé : aucun. */
(() => {
  if (!window.TJ) return;
  const q = (s) => GUIDE.vis(s);
  const ok = () => typeof CT !== "undefined" && CT.visible();
  // Marée au repos : ni ouverture, ni série, ni page par-dessus.
  const mareeLibre = () => {
    const m = window.ctMaree && ctMaree.etat && ctMaree.etat();
    return !!(m && !m.ouv && !m.prise && !m.serie && !m.chances && q(".ctm.on .ctm-rang") && !document.querySelector(".cta,.cte,.ctk"));
  };
  TJ.ajouter("cartes-maree", {
    bref: 1,
    ecran: () => ok() && mareeLibre(),
    garde: () => !!q(".ctm.on"),
    etapes: [{ t: "Les bouteilles gagnées en jouant arrivent ici. <b>Touches-en une</b> !", evite: [".ctm-rang", ".ctm-aide"] }],
    aides: [
      { id: "cadeau", si: (r) => mareeLibre() && r > 4 && !!q(".ctm-cad"), t: "Ton <b>cadeau du jour</b> t’attend ici.", halo: ".ctm-cad" },
      { id: "pages", si: (r, d) => mareeLibre() && d > 12 && r > 4, t: "Tes albums, les <b>échanges</b> et mon <b>kiosque</b> sont là.", halo: ".ctm-rang" },
    ],
  });
  TJ.ajouter("cartes-echanger", {
    bref: 1,
    ecran: () => ok() && !!q(".cte.on .cte-liege") && window.ctEchanger && ctEchanger.etat() && !ctEchanger.etat().vue,
    garde: () => !!q(".cte.on"),
    etapes: [
      { t: "<b>Épingle</b> jusqu’à 3 cartes qui te manquent : tes amis les verront.", halo: ".cte-liege" },
      { t: "Un doublon qu’un ami cherche ? Touche <b>Donner</b>.", halo: ".cte-amis" },
    ],
  });
  TJ.ajouter("cartes-kiosque", {
    bref: 1,
    ecran: () => ok() && !!q(".ctk.on .ctk-sc") && window.ctKiosque && ctKiosque.etat() && !ctKiosque.etat().vue && !ctKiosque.etat().merci,
    garde: () => !!q(".ctk.on"),
    etapes: [{ t: "Mon kiosque ! Trois cartes par jour, à payer avec <b>tes doublons</b>.", halo: ".ctk-nb" }],
  });
})();
