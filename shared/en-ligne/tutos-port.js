/* Tutoriels du port des amis (Social, étape 10 ; moteur : shared/ui/tutoriels-jeux.js).
   Un tutoriel par nouveauté, chacun avec son id TJ (« Passer » l'un ne marque pas les autres) :
   social-port (accueil + « Lire un bateau »), social-amis, social-profil, social-cv (Discussion), social-cvl (page Conversations),
   social-defis, social-nouvelles (Quoi de neuf, après social-port), social-vitrine (visite d'aquarium),
   social-deco (déco de la semaine). Lancés seuls quand leur écran est affiché, une fois.
   Zeni guide, textes courts, tutoiement. */
(() => {
  const q = (s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length) || null;
  const SOv = () => (typeof SO !== "undefined" ? SO : {});
  /* rien par-dessus : feuille de confidentialité, « Lire un bateau », carte de niveau, cadeau… */
  const libre = () => !document.querySelector(".pv-ov, #ptleg, .aqnv, .clz-nv, .clz-vo, .clz, .pou-cad, .bqkpop");
  const port = (v) => {
    const p = q("#soc .port");
    return (
      !!p &&
      !p.classList.contains("v-calme") &&
      (v ? p.classList.contains(v) : !/\bv-(amis|pf|cv|mod)\b/.test(p.className))
    );
  };
  const vu = (id) => window.TJ && TJ.vu(id) > 0;
  const fin = { t: "À toi de jouer ! 🌿", btn: "C’est parti", end: 1 };

  /* 1. Accueil du port et « Lire un bateau » (au premier passage, Zeni le montre) */
  TJ.ajouter("social-port", {
    ecran: () => port() && !!q("#soc .pt-bande .pt-b") && libre(),
    garde: () => port() || !!q("#ptleg"),
    etapes: [
      { sel: "#soc .pt-bande", t: "Bienvenue au <b>port des amis</b> ! Chaque barque, c’est un ami." },
      {
        sel: "#soc .pt-bande .pt-b",
        t: "La première, c’est la tienne. Touche une barque pour voir son profil.",
      },
      {
        sel: ".pt-aide",
        geste: "toucher",
        click: 1,
        until: () => !!q("#ptleg"),
        t: "Pour lire les barques d’un coup d’œil, touche <b>?</b>",
      },
      {
        sel: "#ptleg .pt-legc",
        t: "<b>Lanterne allumée</b> : en ligne. Étiquette <b>verte</b> : son jeu du moment. <b>Jaune</b> : une place libre pour toi.",
      },
      {
        sel: "#ptleg .pt-legc",
        t: "<b>Bulle turquoise</b> : messages pas lus. <b>Étoile</b> : un favori. <b>Gris</b> : sa dernière visite.",
      },
      {
        pre: () => {
          try {
            act.ptAideX();
          } catch (e) {}
        },
        sel: "#soc .pt-mes",
        t: "<b>Mes amis</b> : la liste complète, et ton code pour en ajouter.",
      },
      {
        sel: "#soc .df-tw, #soc .pt-row .pt-tl",
        skip: () => !q("#soc .df-tw, #soc .pt-row .pt-tl"),
        t: "Les <b>défis</b> : le même niveau pour vous deux, le plus rapide gagne.",
      },
      {
        sel: '#soc [data-a="ptConv"]',
        skip: () => !q('#soc [data-a="ptConv"]'),
        t: "<b>Conversations</b> : tes messages récents, et de quoi écrire à un ami.",
      },
      {
        sel: "#soc .ds-c, #soc .pt-deco",
        skip: () => !q("#soc .ds-c, #soc .pt-deco"),
        t: "La <b>déco de la semaine</b> : tous ensemble pour gagner un décor.",
      },
      { t: "Le <b>?</b> reste en haut si tu oublies. Bon port ! 🌿", btn: "C’est parti", end: 1 },
    ],
  });

  /* 2. Mes amis */
  TJ.ajouter("social-amis", {
    ecran: () => SOv().vw === "amis" && port("v-amis") && !!q("#soc .pt-amis .pt-add") && libre(),
    garde: () => SOv().vw === "amis" && port("v-amis"),
    etapes: [
      {
        sel: "#soc .pt-amis > :first-child",
        t: "Voici <b>tous tes amis</b> : en ligne d’abord, puis tes favoris.",
      },
      {
        sel: "#soc .pt-dem",
        skip: () => !q("#soc .pt-dem"),
        t: "<b>Demande d’ami</b> : accepte ou refuse, la personne n’est pas prévenue d’un refus.",
      },
      {
        sel: '#soc [data-a="ptRej"]',
        skip: () => !q('#soc [data-a="ptRej"]'),
        t: "Une place libre ? <b>Rejoindre</b> t’emmène dans sa partie.",
      },
      {
        sel: '#soc .pt-amis [data-a="socProf"]',
        skip: () => !q('#soc .pt-amis [data-a="socProf"]'),
        t: "Touche un ami pour ouvrir son <b>profil</b>.",
      },
      { sel: "#soc .pt-add .pt-addl", t: "Pour ajouter un ami, saisis <b>son code</b> ici." },
      { sel: "#soc .pt-moncode", t: "Ou donne-lui <b>ton code</b>. Jusqu’à 30 amis." },
      fin,
    ],
  });

  /* 3. Profil d'un ami */
  TJ.ajouter("social-profil", {
    ecran: () =>
      port("v-pf") &&
      !port("v-mod") &&
      SOv().pf &&
      SOv().pf !== SOv().uid &&
      !!q('#soc [data-a="socJe"]') &&
      libre(),
    garde: () => port("v-pf") && !port("v-mod"),
    etapes: [
      { sel: "#soc .pt-id", t: "Le <b>profil</b> de ton ami : sa barque et son palier d’aquarium." },
      { sel: '#soc [data-a="socJe"]', t: "<b>Jouer ensemble</b> crée un salon pour vous deux." },
      { sel: '#soc .pt-pf [data-a="cvOpen"]', t: "<b>Écrire</b> ouvre votre discussion." },
      { sel: '#soc [data-a="ptDefi"]', t: "<b>Défier</b> : le même niveau, le plus rapide gagne." },
      {
        sel: '#soc [data-a="vtOpen"]',
        skip: () => !q('#soc [data-a="vtOpen"]'),
        t: "<b>Son aquarium</b> : va le visiter, nourrir ses poissons et lui dire bravo.",
      },
      {
        sel: '#soc .pt-phd [data-a="cvFav"]',
        skip: () => !q('#soc .pt-phd [data-a="cvFav"]'),
        t: "L’<b>étoile</b> en fait un favori : il reste devant au port.",
      },
      {
        sel: '#soc [data-a="pfMenu"]',
        skip: () => !q('#soc [data-a="pfMenu"]'),
        t: "Retirer, signaler ou bloquer : c’est dans ce menu.",
      },
      fin,
    ],
  });

  /* page Conversations (v2080) : bulles et tiroir */
  TJ.ajouter("social-cvl", {
    ecran: () => SOv().vw === "cvs" && port("v-cvs") && !!q("#soc #crl .cr-rw") && libre(),
    garde: () => SOv().vw === "cvs" && port("v-cvs"),
    etapes: [
      { sel: "#soc #crl .cr-rw", t: "Chaque ami a sa <b>bulle</b>. Blanche : un message à lire. Mauve : un défi qui t’attend." },
      { sel: "#soc #cro", t: "Trie avec le <b>tiroir</b> : non lues, défis ou favoris." },
      { sel: "#soc .cr-ti .pt-cvf", t: "Pour écrire, tape ici <b>le nom d’un ami</b>." },
      {
        sel: "#soc .cr-ti .pt-cvf",
        skip: () => !window.TROUVE || !TROUVE.adulte(),
        t: "Un nouvel ami ? Écris <b>son pseudo en entier</b>. Toi, on ne te trouve que si tu l’actives dans Confidentialité.",
      },
      fin,
    ],
  });

  /* 4. Discussion */
  const onglet = (k) => `#soc .pt-cvtb[data-v="${k}"]`;
  TJ.ajouter("social-cv", {
    ecran: () => port("v-cv") && !!q("#soc .pt-cvw") && !!q(onglet("stk")) && libre(),
    garde: () => port("v-cv") && !!q("#soc .pt-cvw"),
    etapes: [
      { sel: "#soc #cvl", t: "Votre <b>discussion</b> : tes messages à droite, les siens à gauche." },
      {
        sel: onglet("stk"),
        geste: "toucher",
        click: 1,
        until: () => !!q("#soc .pt-cvsk"),
        t: "Touche <b>Autocollants</b>.",
      },
      { sel: "#soc .pt-cvpn", t: "Un toucher sur un autocollant, et il part tout de suite." },
      {
        sel: onglet("def"),
        geste: "toucher",
        click: 1,
        until: () => !!q("#soc .pt-cvg"),
        t: "Touche <b>Défier</b>.",
      },
      { sel: "#soc .pt-cvpn", t: "Invite-le à une partie, ou lance un <b>défi de score</b>." },
      {
        pre: () => {
          try {
            act.ptCvT("msg");
          } catch (e) {}
        },
        sel: "#soc #soc-cvin",
        t: "Et pour <b>écrire</b>, c’est ici. Reste gentil 🌿",
        btn: "Compris",
        end: 1,
      },
    ],
  });

  /* 5. Défis */
  TJ.ajouter("social-defis", {
    ecran: () => SOv().vw === "defis" && !SOv().dfN && port("v-defis") && !!q("#soc .df-la") && libre(),
    garde: () => SOv().vw === "defis" && port("v-defis"),
    etapes: [
      {
        sel: "#soc .df-c",
        skip: () => !q("#soc .df-c"),
        t: "Un ami t’a <b>défié</b> ! Joue le même niveau que lui.",
      },
      { sel: "#soc .df-la", t: "<b>Lancer un défi</b> : un ami, un jeu, un niveau." },
      {
        t: "Chacun a <b>3 essais</b>, sans limite de temps. Celui qui finit gagne ; si vous finissez tous les deux, le plus rapide.",
      },
      { t: "Gagnant : <b>30 bulles</b> 🫧, l’autre : 10. Un défi dure 7 jours.", btn: "C’est parti", end: 1 },
    ],
  });

  /* 6. Quoi de neuf et Bravo (après l'accueil) */
  TJ.ajouter("social-nouvelles", {
    ecran: () => vu("social-port") && port() && !!q("#soc .nw .nw-rw") && libre(),
    garde: () => port(),
    etapes: [
      {
        sel: "#soc .nw-h2",
        t: "<b>Quoi de neuf</b> : quand un ami passe un cap de 50 niveaux ou accueille un animal.",
      },
      {
        sel: '#soc .nw [data-a="nwBravo"]',
        skip: () => !q('#soc .nw [data-a="nwBravo"]'),
        geste: "toucher",
        t: "Touche <b>Bravo</b> pour le féliciter. Un seul par nouvelle.",
      },
      {
        sel: "#soc .nw .nw-vi",
        skip: () => !q("#soc .nw .nw-vi"),
        t: "<b>Visiter</b> t’emmène voir son nouvel animal.",
      },
      { t: "Les bravos que tu reçois s’affichent sur <b>ton profil</b>.", btn: "Compris", end: 1 },
    ],
  });

  /* 7. Visite d'un aquarium */
  const vit = () => !!q(".aqfs.vt .vt-ui .vt-bas");
  TJ.ajouter("social-vitrine", {
    ecran: () => vit() && libre(),
    garde: vit,
    etapes: [
      { sel: ".vt-ui .vt-hd", t: "Tu visites l’<b>aquarium</b> de ton ami. Regarde ses poissons !" },
      {
        sel: ".vt-ui .vt-tabs",
        skip: () => !q(".vt-ui .vt-tabs"),
        t: "Il a plusieurs aquariums : change ici.",
      },
      {
        sel: ".vt-bas .vt-b:first-child",
        t: "<b>Nourrir</b>, une fois par jour : ton ami gagne un peu d’XP.",
      },
      { sel: ".vt-bas .vt-b:last-child", t: "<b>Bravo</b>, une fois par aquarium, pour le féliciter." },
      { sel: ".vt-ui .vt-ret", t: "La flèche te ramène au port.", btn: "Compris", end: 1 },
    ],
  });

  /* 8. Déco de la semaine */
  const deco = () => SOv().vw === "deco" && port("v-deco");
  const obj = () => {
    try {
      const d = DSEM.decoDe(DSEM.semaine().w);
      return d && d.obj > 0 ? d.obj : 0;
    } catch (e) {
      return 0;
    }
  };
  const sans = () => !q("#soc .ds-big") || !!q("#soc .ds-vide");
  TJ.ajouter("social-deco", {
    ecran: () => deco() && !!q("#soc .ds-big") && libre(),
    garde: deco,
    etapes: [
      { sel: "#soc .ds-big", t: "La <b>déco de la semaine</b> : tous les joueurs la gagnent ensemble." },
      {
        sel: "#soc .ds-big",
        skip: sans,
        pre: function () {
          const o = obj();
          this.t = `Chaque niveau fini la fait avancer.${o ? ` Objectif : <b>${o} niveaux</b> au total.` : ""}`;
        },
        t: "Chaque niveau fini la fait avancer.",
      },
      {
        sel: "#soc .ds-am",
        skip: () => sans() || !q("#soc .ds-am"),
        t: "Finis <b>au moins 1 niveau</b> pour la recevoir. Ta part est ici.",
      },
      {
        sel: "#soc .ds-re",
        skip: () => !q("#soc .ds-re"),
        t: "Un ami n’a pas encore joué ? Envoie-lui un <b>coucou</b>.",
      },
      {
        sel: "#soc .ds-rg",
        skip: () => !q("#soc .ds-rg"),
        t: "Objectif atteint : elle arrive dans ton inventaire. Seuls ceux qui l’ont gagnée peuvent la racheter.",
      },
      { t: "Une nouvelle déco chaque samedi. Bon jeu ! 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
