/* Tutoriel de Ricochets (voir shared/ui/tutoriels-jeux.js) : Zeni montre le geste avec la main fantôme,
   fait lancer une vraie pierre, explique l'angle (geste bas et rasant = plus de rebonds), puis fait
   battre un petit objectif : 3 rebonds. L'éclat de réussite apparaît là où la pierre finit ses rebonds.
   Nouvelles mécaniques (v: 2, 3…) : chacune a son propre identifiant TJ (ricochets-niveaux, -bouees, -cibles, -pierre,
   -nenuphars, -rochers, -fiche, -vagues, -courant, -feuilles, -riviere, -fumerolles, -ilots, -glace, -eruption ;
   Empilement : -empilement (prendre, poser), -equilibre (le fil, à 3 pierres), -chute (après une pile tombée : reprendre
   les pierres tombées, ou la pierre du haut)) ; Cabane : -cabane (l'étagère, la fiche d'une pierre), -poche (emporter
   une pierre), -carnet (ouvrir, tourner la page), -fenetre (choisir le lac, s'il y en a au moins 2)), lancé à la première
   apparition de l'élément (dans son lieu) et seulement pour qui ne l'a pas vu : ainsi,
   passer le tutoriel de base ne marque pas les suivants comme vus. Repères à l'écran : window.RCNIV (niveaux.js),
   window.RCEMP (empilement.js), window.RCCAB (cabane.js). */
(() => {
  const q = (s) => document.querySelector(s);
  const ok = () => cur === "ricochets" && !!window.RICO && !!q("#rcCv");
  // geste bas et rasant : de la pierre vers le lac, sans monter trop haut sur l'écran
  const geste = () => {
    const p = RICO.pierreEcran();
    if (!p) return null;
    const H = innerHeight,
      x = Math.round(p[0] / 6) * 6,
      y = Math.round(p[1] / 6) * 6;
    return [
      [x, y],
      [x - 4, y - Math.round(H * 0.09)],
      [x - 8, y - Math.round(H * 0.17)],
    ];
  };
  let n0 = 0;
  TJ.ajouter("ricochets", {
    ecran: () => ok() && RICO.etat.mode === "libre" && RICO.phase() === "main" && !q("#rcPan.on") && !RICO.fondu(),
    garde: () => ok() && RICO.etat.mode === "libre",
    etapes: [
      { t: "Bienvenue au bord du lac ! Ici, on fait des <b>ricochets</b>." },
      {
        play: 1,
        sel: "#rcCv",
        pre: () => (n0 = RICO.etat.lancers),
        t: "Pose ton doigt sur la pierre, <b>glisse vers le lac</b> d’un geste vif, puis lâche.",
        trajet: geste,
        until: () => RICO.etat.lancers > n0,
      },
      {
        play: 1,
        sel: "#rcCv",
        t: "Regarde-la rebondir…",
        until: () => !RICO.etat.vol && RICO.etat.lancers > n0,
        okPos: () => RICO.finEcran(),
      },
      {
        t: "Le secret : un geste <b>bas et rasant</b>. Lâche la pierre près de l’eau, elle rebondit plus. Un geste qui monte haut la fait plonger.",
      },
      {
        play: 1,
        sel: "#rcCv",
        pre: () => (n0 = RICO.etat.lancers),
        t: "À toi : fais au moins <b>3 rebonds</b>. Essaie autant de fois que tu veux.",
        trajet: geste,
        until: () =>
          RICO.etat.lancers > n0 && !RICO.etat.vol && !!RICO.etat.dernier && RICO.etat.dernier.rebonds >= 3,
        okPos: () => RICO.finEcran(),
      },
      { t: "Bravo ! Lance autant de pierres que tu veux 🌿", btn: "C’est parti", end: 1 },
    ],
  });

  // ===== mode Niveaux et ses nouveautés =====
  const niv = () => ok() && RICO.etat.mode === "niveaux" && !!window.RCNIV;
  const enJeu = () =>
    niv() && RCNIV.vue() === "jeu" && RICO.phase() === "main" && RCNIV.camRepos() && !RICO.fondu();
  // geste de la pierre vers un point de l'écran (la main montre la direction)
  const vers = (f) => () => {
    const p = RICO.pierreEcran(),
      t = f();
    if (!p || !t) return geste();
    let dx = t[0] - p[0],
      dy = Math.min(-40, t[1] - p[1]);
    const l = Math.hypot(dx, dy),
      L = innerHeight * 0.17;
    dx = (dx / l) * L;
    dy = (dy / l) * L;
    const r = (v) => Math.round(v / 12) * 12;
    return [
      [r(p[0]), r(p[1])],
      [r(p[0] + dx * 0.5), r(p[1] + dy * 0.5)],
      [r(p[0] + dx), r(p[1] + dy)],
    ];
  };
  const lanceFini = () => RCNIV.lances() > n0 && !RICO.etat.vol && RICO.phase() !== "vol";
  // une nouveauté : explication avec la main sur l'objet, puis un lancer guidé, éclat là où ça a réussi
  // (lieu > 0 : seulement dans ce lieu ; lieu < 0 : partout sauf dans ce lieu)
  const dansLieu = (l) => !l || (l > 0 ? RCNIV.niveau().lieu === l : RCNIV.niveau().lieu !== -l);
  const nouveaute = (id, v, type, t1, t2, reussi, pos, fin, lieu) =>
    TJ.ajouter(id, {
      ecran: () => enJeu() && RCNIV.a(type) && RCNIV.lances() === 0 && dansLieu(lieu),
      garde: () => niv() && (RCNIV.vue() === "jeu" || RCNIV.vue() === "fin"),
      etapes: [
        { v, nouveau: 1, sel: "#rcCv", cible: pos, t: t1 },
        {
          v,
          play: 1,
          sel: "#rcCv",
          pre: () => (n0 = RCNIV.lances()),
          trajet: vers(pos),
          t: t2,
          until: lanceFini,
          okPos: () => (reussi() ? pos() : RICO.finEcran()),
        },
        { v, t: fin, btn: "Compris", end: 1 },
      ],
    });
  TJ.ajouter("ricochets-niveaux", {
    ecran: () => niv() && RCNIV.vue() === "carte" && !!q("#rcMap") && !RICO.fondu(),
    garde: () => niv(),
    etapes: [
      {
        v: 2,
        nouveau: 1,
        sel: "#rcMap",
        t: "Voici la <b>carte des lieux</b>. Chaque lieu a 10 niveaux, à ton rythme.",
      },
      {
        v: 2,
        sel: '#rcMap [data-v="1"]',
        click: 1,
        geste: "toucher",
        t: "Touche le <b>Lac de Zeni</b> pour commencer.",
      },
      {
        v: 2,
        sel: '#rcChem [data-v="1"]',
        click: 1,
        geste: "toucher",
        t: "Voici le chemin des niveaux. Touche le <b>niveau 1</b>.",
      },
      {
        v: 2,
        sel: "#rcNvH",
        t: "Ton <b>objectif</b> est écrit ici. Les petits ronds sont les <b>pierres</b> qu’il te reste.",
      },
      {
        v: 2,
        play: 1,
        sel: "#rcCv",
        pre: () => (n0 = RCNIV.lances()),
        trajet: geste,
        t: "À toi ! Fais au moins <b>2 rebonds</b>.",
        until: () => RCNIV.vue() !== "jeu",
        okPos: () => RICO.finEcran(),
      },
      {
        v: 2,
        t: "Moins tu utilises de pierres, plus tu gagnes d’<b>étoiles</b> (jusqu’à 3). Chaque niveau réussi te donne aussi des bulles 🫧.",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
  nouveaute(
    "ricochets-bouees",
    3,
    "b",
    "Des <b>bouées</b> ! Fais passer ta pierre entre les deux.",
    "Vise le passage, puis lance.",
    () => RCNIV.portes() > 0,
    () => RCNIV.porte(0),
    "Quand ta pierre passe, les bouées deviennent <b>dorées</b>.",
  );
  nouveaute(
    "ricochets-cibles",
    4,
    "c",
    "Des <b>couronnes</b> flottent sur l’eau. Fais rebondir ta pierre dedans, en commençant par celle qui brille.",
    "Vise la couronne qui brille, puis lance.",
    () => RCNIV.cibles() > 0,
    () => RCNIV.prochaineCible() || RCNIV.objet("c", 0),
    "Une couronne touchée devient <b>dorée</b>, et la suivante se met à briller.",
  );
  nouveaute(
    "ricochets-nenuphars",
    6,
    "n",
    "Des <b>nénuphars</b> ! Si ta pierre rebondit dessus, il la <b>relance</b>.",
    "Vise un nénuphar, puis lance.",
    () => RCNIV.nenuphars() > 0,
    () => RCNIV.objet("n", 0),
    "Un nénuphar relance toujours ta pierre : sers-t’en pour aller plus loin.",
  );
  nouveaute(
    "ricochets-rochers",
    7,
    "r",
    "Des <b>rochers</b> affleurent. Si ta pierre en touche un, elle s’arrête.",
    "Lance en passant à côté des rochers.",
    () => !1,
    () => RCNIV.objet("r", 0),
    "Contourne les rochers : ils ne bougent pas, prends ton temps.",
  );
  nouveaute(
    "ricochets-vagues",
    9,
    "v",
    "Des <b>vaguelettes</b> arrivent du large. Si ta pierre touche une vague, elle la <b>soulève</b> : un rebond de plus.",
    "Vise les vagues, puis lance.",
    () => RCNIV.vagues() > 0,
    () => RCNIV.objet("v", 0),
    "Une vague aide toujours ta pierre : sers-t’en pour aller plus loin.",
  );
  nouveaute(
    "ricochets-courant",
    10,
    "k",
    "Un <b>courant</b> traverse le fjord. Quand ta pierre touche l’eau dedans, il la <b>pousse sur le côté</b>.",
    "Lance tout droit et regarde ta pierre dévier.",
    () => !1,
    () => RCNIV.objet("k", 0),
    "Pour viser juste, vise un peu du côté d’où vient le courant.",
    -7,
  );
  // lieux 7 à 10
  nouveaute(
    "ricochets-riviere",
    12,
    "k",
    "Ici, la <b>rivière file</b> toujours vers la droite. À chaque rebond, ta pierre <b>dérive</b> un peu, et plus fort dans les veines de courant.",
    "Lance tout droit et regarde-la dériver.",
    () => !1,
    () => RCNIV.objet("k", 0),
    "Vise un peu à gauche de ta cible : le courant fera le reste.",
    7,
  );
  nouveaute(
    "ricochets-fumerolles",
    13,
    "u",
    "Une <b>fumerolle</b> ! De l’eau tiède monte et fume. Si ta pierre traverse la vapeur, le <b>souffle la soulève</b>.",
    "Vise la vapeur, puis lance.",
    () => RCNIV.fumerolles() > 0,
    () => RCNIV.objet("u", 0),
    "Le souffle porte ta pierre plus haut et plus loin.",
  );
  nouveaute(
    "ricochets-ilots",
    14,
    "i",
    "Un <b>îlot de sable</b> affleure. Arrivée vite et à plat, ta pierre <b>ricoche</b> sur le sable ; sinon, elle s’y pose.",
    "Vise l’îlot, puis lance.",
    () => RCNIV.ilots() > 0,
    () => RCNIV.objet("i", 0),
    "Un îlot compte dès que ta pierre le touche.",
  );
  nouveaute(
    "ricochets-glace",
    15,
    "g",
    "Une <b>plaque de glace</b> ! Ta pierre <b>glisse loin</b> dessus, puis repart sur l’eau si elle va encore vite.",
    "Vise la glace, puis lance.",
    () => RCNIV.glaces() > 0,
    () => RCNIV.objet("g", 0),
    "Au loin, le lac est gelé : ta pierre y glisse aussi.",
  );
  nouveaute(
    "ricochets-feuilles",
    11,
    "f",
    "De <b>grandes feuilles</b> flottent. Si ta pierre rebondit dessus, elle repart, un peu moins fort qu’avec un nénuphar.",
    "Vise une feuille, puis lance.",
    () => RCNIV.feuilles() > 0,
    () => RCNIV.objet("f", 0),
    "Les feuilles t’aident à aller plus loin.",
  );
  // éruption du volcan : la houle qu'elle soulève porte la pierre
  const crete = () => RICO.ecran([0, 0, 11]);
  TJ.ajouter("ricochets-eruption", {
    ecran: () => enJeu() && RICO.lieuActuel().decor === "volcan" && RICO.volcan() > 0.6,
    garde: () => niv() && (RCNIV.vue() === "jeu" || RCNIV.vue() === "fin"),
    etapes: [
      {
        v: 16,
        nouveau: 1,
        sel: "#rcCv",
        cible: crete,
        t: "Le volcan <b>se réveille</b> ! Tout doux : il soulève une <b>houle</b> qui arrive vers toi.",
      },
      {
        v: 16,
        play: 1,
        sel: "#rcCv",
        pre: () => (n0 = RCNIV.lances()),
        trajet: vers(crete),
        t: "Lance pendant la houle : une vague qui passe <b>soulève ta pierre</b>.",
        until: lanceFini,
        okPos: () => RICO.finEcran(),
      },
      {
        v: 16,
        t: "Le volcan se réveille de temps en temps : profites-en pour aller plus loin.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  // ===== mode Empilement =====
  const emp = () => ok() && RICO.etat.mode === "empilement" && !!window.RCEMP;
  const empCalme = () => emp() && RCEMP.pret() && !RCEMP.tient() && !RCEMP.anim();
  // la main va d'une pierre de la plage jusqu'au-dessus de la pile
  const empTrajet = (de) => () => {
    const a = de(),
      b = RCEMP.dessus();
    if (!a || !b) return null;
    const r = (v) => Math.round(v / 6) * 6;
    return [
      [r(a[0]), r(a[1])],
      [r((a[0] + b[0]) / 2), r(Math.min(a[1], b[1]) - 30)],
      [r(b[0]), r(b[1])],
    ];
  };
  let e0 = 0;
  const empPose = () => RCEMP.n() > e0 && !RCEMP.anim() && !RCEMP.tient();
  TJ.ajouter("ricochets-empilement", {
    ecran: () => empCalme() && RCEMP.n() === 0,
    garde: () => emp(),
    etapes: [
      {
        v: 17,
        nouveau: 1,
        sel: "#rcCv",
        cible: () => RCEMP.socle(),
        t: "Ici, on <b>empile des pierres</b> en équilibre, tout doucement, sur ce grand galet plat.",
      },
      {
        v: 17,
        play: 1,
        sel: "#rcCv",
        pre: () => (e0 = RCEMP.n()),
        trajet: empTrajet(() => RCEMP.libre(0)),
        t: "Prends une pierre sur la plage, <b>glisse-la au-dessus</b>, puis lâche.",
        until: empPose,
        okPos: () => RCEMP.sommet(),
      },
      {
        v: 17,
        play: 1,
        sel: "#rcCv",
        pre: () => (e0 = RCEMP.n()),
        trajet: empTrajet(() => RCEMP.libre(0)),
        t: "Encore une : pose-la <b>bien au milieu</b>.",
        until: empPose,
        okPos: () => RCEMP.sommet(),
      },
      {
        v: 17,
        t: "Bravo ! Empile autant que tu veux : ta plus haute pile devient ton <b>record</b>.",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
  TJ.ajouter("ricochets-equilibre", {
    ecran: () => empCalme() && RCEMP.n() >= 3 && TJ.vu("ricochets-empilement") > 0,
    garde: () => emp(),
    etapes: [
      {
        v: 18,
        nouveau: 1,
        sel: "#rcCv",
        cible: () => RCEMP.sommet(),
        t: "Quand tu tiens une pierre, un <b>fil</b> descend vers ta pile. Clair : elle tiendra. <b>Orangé</b> : elle va vaciller. <b>Rose</b> : elle va tomber.",
      },
      {
        v: 18,
        play: 1,
        sel: "#rcCv",
        pre: () => (e0 = RCEMP.n()),
        trajet: empTrajet(() => RCEMP.libre(0)),
        t: "Prends une pierre, regarde le fil, et pose-la quand il est <b>clair</b>.",
        until: empPose,
        okPos: () => RCEMP.sommet(),
      },
      {
        v: 18,
        t: "Plus la pile monte, plus le milieu compte. Les pierres plates aident.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  TJ.ajouter("ricochets-chute", {
    ecran: () => empCalme() && RCEMP.tombees() > 0 && TJ.vu("ricochets-empilement") > 0,
    garde: () => emp(),
    etapes: [
      {
        v: 19,
        nouveau: 1,
        sel: "#rcCv",
        cible: () => RCEMP.tombee(),
        t: "Ta pile a basculé, ce n’est pas grave ! Les pierres tombées restent sur la plage : tu peux les <b>reprendre</b>.",
      },
      {
        v: 19,
        play: 1,
        sel: "#rcCv",
        pre: () => (e0 = RCEMP.n()),
        trajet: empTrajet(() => RCEMP.tombee()),
        t: "Reprends une pierre tombée et repose-la sur ta pile.",
        until: empPose,
        okPos: () => RCEMP.sommet(),
      },
      {
        v: 19,
        t: "Tu peux aussi reprendre la <b>pierre du haut</b> de ta pile pour la reposer mieux.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  // ===== mode Cabane =====
  const cab = () => ok() && RICO.etat.mode === "cabane" && !!window.RCCAB;
  const ficheOn = () => !!q("#rcCabF.on");
  const carnetOn = () => !!q("#rcCabN.on");
  const cabCalme = () => cab() && RCCAB.pret() && !ficheOn() && !carnetOn() && !q(".rcCabS");
  TJ.ajouter("ricochets-cabane", {
    ecran: () => cabCalme() && !!q(".rcCabP.ok"),
    garde: () => cab(),
    etapes: [
      {
        v: 20,
        nouveau: 1,
        sel: "#rcCabZ",
        t: "Bienvenue dans ta <b>cabane</b> ! Sur l’étagère, les pierres que tu as trouvées.",
      },
      {
        v: 20,
        sel: ".rcCabP.ok",
        click: 1,
        geste: "toucher",
        t: "Touche une pierre pour voir <b>sa fiche</b>.",
        until: ficheOn,
      },
      {
        v: 20,
        t: "Les formes pâles, ce sont les pierres qui t’attendent encore, au fil des lieux.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  TJ.ajouter("ricochets-poche", {
    ecran: () => cab() && ficheOn() && !!q(".rcCabFb .rcCabPo") && TJ.vu("ricochets-cabane") > 0,
    garde: () => cab() && ficheOn(),
    etapes: [
      {
        v: 21,
        nouveau: 1,
        sel: ".rcCabFb .rcCabPo",
        click: 1,
        geste: "toucher",
        t: "Touche <b>Emporter</b> : cette pierre sera dans ta main pour les ricochets.",
        until: () => !!RCCAB.poche(),
      },
      {
        v: 21,
        t: "Tu peux la <b>reposer</b> ici quand tu veux.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  TJ.ajouter("ricochets-carnet", {
    ecran: () => cabCalme() && TJ.vu("ricochets-cabane") > 0 && !!q("#rcCabCar"),
    garde: () => cab(),
    etapes: [
      {
        v: 22,
        nouveau: 1,
        sel: "#rcCabCar",
        click: 1,
        geste: "toucher",
        t: "Voici ton <b>carnet</b>. Touche-le pour l’ouvrir.",
        until: carnetOn,
      },
      {
        v: 22,
        sel: "#rcCabN .rcCnS2:not([disabled])",
        click: 1,
        geste: "toucher",
        t: "Touche la flèche pour <b>tourner la page</b>.",
      },
      {
        v: 22,
        t: "Tes souvenirs s’y écrivent tout seuls : tes ricochets, tes lieux, tes pierres.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  TJ.ajouter("ricochets-fenetre", {
    ecran: () => cabCalme() && TJ.vu("ricochets-carnet") > 0 && RCCAB.lieux().length >= 2,
    garde: () => cab(),
    etapes: [
      {
        v: 23,
        nouveau: 1,
        sel: "#rcCabFen",
        click: 1,
        geste: "toucher",
        t: "Touche la <b>fenêtre</b>.",
        until: () => !!q(".rcCabS"),
      },
      {
        v: 23,
        sel: ".rcCabS",
        t: "Touche un lac : tu le verras par la fenêtre.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  TJ.ajouter("ricochets-pierre", {
    ecran: () => enJeu() && RCNIV.possede().length > 1 && !!q("#rcPie.on"),
    garde: () => niv() && RCNIV.vue() === "jeu",
    etapes: [
      {
        v: 5,
        nouveau: 1,
        sel: "#rcPie .rcPc:not(.on)",
        click: 1,
        geste: "toucher",
        t: "Tu as une nouvelle pierre ! Touche-la pour la prendre en main.",
      },
      {
        v: 5,
        sel: "#rcPie",
        t: "Chaque pierre a son petit effet : plus plate, plus lourde… Change de pierre avant un lancer, quand tu veux.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
  // garder le doigt sur une pierre : sa fiche (son effet comparé aux autres)
  TJ.ajouter("ricochets-fiche", {
    ecran: () => enJeu() && RCNIV.possede().length > 1 && !!q("#rcPie.on") && TJ.vu("ricochets-pierre") > 0,
    garde: () => niv() && RCNIV.vue() === "jeu",
    etapes: [
      {
        v: 8,
        nouveau: 1,
        play: 1,
        sel: "#rcPie .rcPc.on",
        geste: "maintenir",
        t: "Garde le doigt sur une pierre pour voir ce qu’elle a de <b>spécial</b>.",
        until: () => RCNIV.fiche(),
      },
      {
        v: 8,
        play: 1,
        sel: "#rcFiche",
        t: "Les barres montrent son effet ; les petits ronds, tes autres pierres. Lâche pour fermer.",
        until: () => !RCNIV.fiche(),
      },
      {
        v: 8,
        t: "Bien ! Tu peux regarder la fiche de chaque pierre, quand tu veux.",
        btn: "Compris",
        end: 1,
      },
    ],
  });
})();
