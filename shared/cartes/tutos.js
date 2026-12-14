/* Cartes à collectionner, étape 8 : mini-tutoriels avec Zeni (moteur shared/ui/tutoriels-jeux.js), une fois chacun,
   lancés seuls quand leur écran est affiché et libre : cartes-maree (la marée), cartes-echanger, cartes-kiosque.
   Réglage « Cartes à collectionner » désactivé : aucun. */
(() => {
  if (!window.TJ) return;
  const q = (s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length) || null;
  const ok = () => typeof CT !== "undefined" && CT.visible();
  const fin = (t) => ({ t, btn: "C’est parti", end: 1 });

  // Marée au repos : ni ouverture, ni série, ni page par-dessus.
  const mareeLibre = () => {
    const m = window.ctMaree && ctMaree.etat && ctMaree.etat();
    return !!(m && !m.ouv && !m.prise && !m.serie && !m.chances && q(".ctm.on .ctm-rang") && !document.querySelector(".cta,.cte,.ctk"));
  };
  TJ.ajouter("cartes-maree", {
    ecran: () => ok() && mareeLibre(),
    garde: () => !!q(".ctm.on"),
    etapes: [
      { t: "Bienvenue sur la <b>marée</b> ! Les bouteilles que tu gagnes en jouant viennent dériver ici." },
      { sel: ".ctm-aide", skip: () => !q(".ctm-aide"), t: "Touche une bouteille pour la ramasser, puis ouvre-la : des cartes en sortent !" },
      { sel: ".ctm-cad", skip: () => !q(".ctm-cad"), t: "Ton <b>cadeau du jour</b> t’attend ici chaque jour." },
      { sel: ".ctm-tout", skip: () => !q(".ctm-tout"), t: "<b>Tout ouvrir</b> : les bouteilles, une après l’autre." },
      { sel: ".ctm-rang", t: "Tes <b>collections</b>, les <b>échanges</b> avec tes amis et le <b>kiosque</b> de Zeni." },
      { sel: ".ctm-lien", t: "Les <b>chances</b> de chaque bouteille sont toujours affichées ici." },
      fin("Bonne pêche aux trésors ! 🌊"),
    ],
  });

  TJ.ajouter("cartes-echanger", {
    ecran: () => ok() && !!q(".cte.on .cte-tabs") && window.ctEchanger && ctEchanger.etat() && ctEchanger.etat().onglet === "ils",
    garde: () => !!q(".cte.on"),
    etapes: [
      { sel: ".cte-chips", t: "Ici, on s’offre des <b>doublons</b> entre amis : 3 dons et 5 cadeaux par jour." },
      { sel: '.cte-tabs [data-v="ils"]', t: "<b>Ils cherchent</b> : les cartes que tes amis demandent. Touche <b>Donner</b> si tu as un doublon." },
      {
        sel: '.cte-tabs [data-v="je"]',
        geste: "toucher",
        click: 1,
        until: () => ctEchanger.etat() && ctEchanger.etat().onglet === "je",
        t: "<b>Je cherche</b> : demande jusqu’à 3 cartes qui te manquent.",
      },
      { sel: ".cte-c", t: "Touche une carte qui te manque, puis <b>Demander</b>. Tes amis la verront." },
      fin("Les épiques et légendaires se donnent le samedi. Bons échanges ! 🎁"),
    ],
  });

  TJ.ajouter("cartes-kiosque", {
    ecran: () => ok() && !!q(".ctk.on .ctk-sc") && window.ctKiosque && ctKiosque.etat() && !ctKiosque.etat().vue && !ctKiosque.etat().merci,
    garde: () => !!q(".ctk.on"),
    etapes: [
      { sel: ".ctk-sc", t: "Bienvenue à mon <b>kiosque</b> ! Chaque jour, trois cartes à troquer." },
      { sel: ".ctk-nb", t: "Tu paies avec tes <b>doublons</b> : les cartes que tu as en double." },
      { sel: ".ctk-pl:not(.vendue)", skip: () => !q(".ctk-pl:not(.vendue)"), t: "Commune 4, peu commune 8, rare 16, épique 30, légendaire 60 doublons. Touche une carte pour la voir en grand et la troquer." },
      { t: "Je choisis les doublons pour toi (je garde ceux que tes amis cherchent). Tu peux les changer." },
      fin("De nouveaux trésors chaque jour ! 🐠"),
    ],
  });
})();
