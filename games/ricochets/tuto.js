/* Tutoriels de Ricochets (voir shared/ui/guide.js) : lancer une vraie pierre, puis viser 3 rebonds.
   Chaque nouveauté a son petit tutoriel à elle (ricochets-niveaux, -bouees, -cibles, -pierre, -nenuphars, -rochers, -fiche,
   -vagues, -courant, -feuilles, -riviere, -fumerolles, -ilots, -glace, -eruption ; Empilement : -empilement (prendre, poser),
   -equilibre (le fil, à 3 pierres), -chute (reprendre les pierres tombées) ; Cabane : -cabane, -poche, -carnet, -fenetre),
   lancé à la première apparition de l'élément : un seul geste, une phrase. v = version gardée de l'ancien tutoriel, pour que
   ceux qui l'ont vu ne le revoient pas. Repères à l'écran : window.RCNIV (niveaux.js), window.RCEMP (empilement.js), window.RCCAB (cabane.js). */
(() => {
  const q = (s) => document.querySelector(s);
  const ok = () => cur === "ricochets" && !!window.RICO && !!q("#rcCv");
  // geste bas et rasant : de la pierre vers le lac, sans monter trop haut sur l'écran
  const geste = () => {
    const p = RICO.pierreEcran();
    return p && [p, [p[0] - 4, p[1] - innerHeight * 0.09], [p[0] - 8, p[1] - innerHeight * 0.17]];
  };
  const pierre = () => {
    // la pierre et le lac juste au-dessus : la bulle les laisse voir
    const p = RICO.pierreEcran();
    return p ? [{ left: p[0] - 60, width: 120, top: p[1] - innerHeight * 0.35, height: innerHeight * 0.4 }] : [];
  };
  let n0 = 0;
  const libre = () => ok() && RICO.etat.mode === "libre";
  TJ.ajouter("ricochets", {
    ecran: () => libre() && RICO.phase() === "main" && !q("#rcPan.on") && !RICO.fondu(),
    garde: libre,
    evite: pierre,
    etapes: [
      {
        t: "Glisse la pierre <b>vers le lac</b>, d’un geste vif, et lâche.",
        avant: () => (n0 = RICO.etat.lancers),
        trajet: geste,
        eclat: () => RICO.finEcran(),
        jusqua: () => RICO.etat.lancers > n0 && !RICO.etat.vol,
      },
      {
        t: "<b>Bas et rasant</b>, elle rebondit plus. Essaie 3 rebonds !",
        quand: () => RICO.phase() === "main",
        avant: () => (n0 = RICO.etat.lancers),
        trajet: geste,
        eclat: () => RICO.finEcran(),
        /* 3 rebonds, ou quelques essais : on n'insiste pas */
        jusqua: () => RICO.etat.lancers > n0 && !RICO.etat.vol && ((!!RICO.etat.dernier && RICO.etat.dernier.rebonds >= 3) || RICO.etat.lancers > n0 + 3),
      },
    ],
    fin: "Lance autant de pierres que tu veux !",
  });

  // ===== mode Niveaux et ses nouveautés =====
  const niv = () => ok() && RICO.etat.mode === "niveaux" && !!window.RCNIV;
  const enJeu = () => niv() && RCNIV.vue() === "jeu" && RICO.phase() === "main" && RCNIV.camRepos() && !RICO.fondu();
  const jeuOuFin = () => niv() && (RCNIV.vue() === "jeu" || RCNIV.vue() === "fin");
  // de la pierre vers un point de l'écran
  const vers = (f) => () => {
    const p = RICO.pierreEcran(),
      t = f();
    if (!p || !t) return geste();
    const dx = t[0] - p[0],
      dy = Math.min(-40, t[1] - p[1]),
      k = (innerHeight * 0.17) / Math.hypot(dx, dy);
    return [p, [p[0] + dx * k, p[1] + dy * k]];
  };
  const lanceFini = () => RCNIV.lances() > n0 && !RICO.etat.vol && RICO.phase() !== "vol";
  // une nouveauté : on lance vers l'objet, éclat là où ça a réussi (lieu > 0 : seulement dans ce lieu ; lieu < 0 : partout sauf là)
  const dansLieu = (l) => !l || (l > 0 ? RCNIV.niveau().lieu === l : RCNIV.niveau().lieu !== -l);
  const lancer = (id, v, ecran, t, pos, reussi, fin) =>
    TJ.ajouter(id, {
      v,
      nouveau: 1,
      ecran: () => enJeu() && ecran(),
      garde: jeuOuFin,
      evite: pierre,
      etapes: [
        {
          t,
          avant: () => (n0 = RCNIV.lances()),
          trajet: vers(pos),
          // un petit rond de lumière autour de l'objet dont on parle
          halo: () => {
            const p = pos();
            return p && RICO.phase() === "main" ? [{ left: p[0] - 26, top: p[1] - 26, width: 52, height: 52, rx: 29 }] : [];
          },
          eclat: () => (reussi() ? pos() : RICO.finEcran()),
          jusqua: lanceFini,
        },
      ],
      fin,
    });
  const nouveaute = (id, v, type, t, reussi, pos, fin, lieu) => lancer(id, v, () => RCNIV.a(type) && RCNIV.lances() === 0 && dansLieu(lieu), t, pos, reussi, fin);
  const obj = (t) => () => RCNIV.objet(t, 0),
    non = () => !1;
  TJ.ajouter("ricochets-niveaux", {
    v: 2,
    ecran: () => niv() && RCNIV.vue() === "carte" && !!q("#rcMap") && !RICO.fondu(),
    garde: niv,
    etapes: [
      { t: "10 lieux, à ton rythme. Commence par <b>mon lac</b>.", saute: () => !GUIDE.vis('#rcMap [data-v="1"]'), sel: '#rcMap [data-v="1"]', jusqua: () => !!GUIDE.vis('#rcChem [data-v="1"]') || RCNIV.vue() === "jeu" },
      { t: "Touche le <b>niveau 1</b>.", saute: () => RCNIV.vue() === "jeu", sel: '#rcChem [data-v="1"]', jusqua: () => RCNIV.vue() === "jeu" },
      { t: "Fais au moins <b>2 rebonds</b> : c’est ton objectif.", quand: enJeu, avant: () => (n0 = RCNIV.lances()), trajet: geste, halo: "#rcNvH", eclat: () => RICO.finEcran(), jusqua: () => RCNIV.vue() !== "jeu" },
    ],
    fin: "Moins de pierres, <b>plus d’étoiles</b> !",
  });
  nouveaute("ricochets-bouees", 3, "b", "Des bouées ! Lance ta pierre <b>entre les deux</b>.", () => RCNIV.portes() > 0, () => RCNIV.porte(0), "Bien passée, une bouée devient <b>dorée</b>.");
  nouveaute("ricochets-cibles", 4, "c", "Des couronnes ! Rebondis dans <b>celle qui brille</b>.", () => RCNIV.cibles() > 0, () => RCNIV.prochaineCible() || RCNIV.objet("c", 0), "Une couronne touchée, et <b>la suivante</b> se met à briller.");
  nouveaute("ricochets-nenuphars", 6, "n", "Des nénuphars ! Rebondis dessus : ils <b>relancent</b> ta pierre.", () => RCNIV.nenuphars() > 0, obj("n"), "Un nénuphar aide toujours à <b>aller plus loin</b>.");
  nouveaute("ricochets-rochers", 7, "r", "Des rochers ! Ils arrêtent ta pierre : passe <b>à côté</b>.", non, obj("r"), "Ils ne bougent pas : prends <b>ton temps</b>.");
  nouveaute("ricochets-vagues", 9, "v", "Des vaguelettes ! Touche-les : <b>un rebond de plus</b>.", () => RCNIV.vagues() > 0, obj("v"), "Une vague <b>soulève</b> toujours ta pierre.");
  nouveaute("ricochets-courant", 10, "k", "Un courant ! Il <b>pousse ta pierre</b> sur le côté. Essaie.", non, obj("k"), "Vise un peu <b>du côté d’où il vient</b>.", -7);
  // lieux 7 à 10
  nouveaute("ricochets-riviere", 12, "k", "Ici, la rivière <b>file vers la droite</b>. Essaie.", non, obj("k"), "Vise un peu <b>à gauche</b> : le courant fait le reste.", 7);
  nouveaute("ricochets-fumerolles", 13, "u", "De la vapeur ! Son souffle <b>soulève ta pierre</b>.", () => RCNIV.fumerolles() > 0, obj("u"), "Le souffle la porte <b>plus haut et plus loin</b>.");
  nouveaute("ricochets-ilots", 14, "i", "Un îlot de sable ! Vite et à plat, ta pierre <b>ricoche</b> dessus.", () => RCNIV.ilots() > 0, obj("i"), "Un îlot compte dès que ta pierre <b>le touche</b>.");
  nouveaute("ricochets-glace", 15, "g", "De la glace ! Ta pierre <b>glisse loin</b> dessus.", () => RCNIV.glaces() > 0, obj("g"), "Elle repart sur l’eau si elle va <b>encore vite</b>.");
  nouveaute("ricochets-feuilles", 11, "f", "De grandes feuilles ! Ta pierre <b>repart</b> dessus.", () => RCNIV.feuilles() > 0, obj("f"), "Un peu moins fort que les nénuphars.");
  // éruption du volcan : la houle qu'elle soulève porte la pierre
  lancer("ricochets-eruption", 16, () => RICO.lieuActuel().decor === "volcan" && RICO.volcan() > 0.6, "Le volcan se réveille ! Lance <b>pendant la houle</b>.", () => RICO.ecran([0, 0, 11]), non, "Il se réveille parfois : <b>profites-en</b> !");

  // ===== mode Empilement =====
  const emp = () => ok() && RICO.etat.mode === "empilement" && !!window.RCEMP;
  const empCalme = () => emp() && RCEMP.pret() && !RCEMP.tient() && !RCEMP.anim();
  // d'une pierre de la plage jusqu'au-dessus de la pile
  const empTrajet = (de) => () => {
    const a = de(),
      b = RCEMP.dessus();
    return a && b ? [a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 30], b] : null;
  };
  const poser = (t, de, plus) => ({ t, quand: empCalme, avant: () => (n0 = RCEMP.n()), trajet: empTrajet(de), eclat: () => RCEMP.sommet(), jusqua: () => RCEMP.n() > n0 && !RCEMP.anim() && !RCEMP.tient(), ...plus });
  const plage = () => RCEMP.libre(0);
  TJ.ajouter("ricochets-empilement", {
    v: 17,
    ecran: () => empCalme() && RCEMP.n() === 0,
    garde: emp,
    etapes: [poser("Glisse une pierre <b>au-dessus du galet</b>, puis lâche.", plage), poser("Encore une, <b>bien au milieu</b>.", plage, { apres: 1500 })],
    fin: "Ta plus haute pile sera ton <b>record</b> !",
  });
  TJ.ajouter("ricochets-equilibre", {
    v: 18,
    nouveau: 1,
    ecran: () => empCalme() && RCEMP.n() >= 3 && TJ.vu("ricochets-empilement") > 0,
    garde: emp,
    etapes: [poser("Suis <b>le fil</b> : clair, elle tiendra. Rose, elle tombera.", plage)],
    fin: "Les pierres <b>plates</b> aident à monter plus haut.",
  });
  TJ.ajouter("ricochets-chute", {
    v: 19,
    nouveau: 1,
    ecran: () => empCalme() && RCEMP.tombees() > 0 && TJ.vu("ricochets-empilement") > 0,
    garde: emp,
    etapes: [poser("Ce n’est pas grave ! <b>Reprends</b> une pierre tombée.", () => RCEMP.tombee())],
    fin: "Tu peux aussi reprendre <b>celle du haut</b>.",
  });
  // ===== mode Cabane =====
  const cab = () => ok() && RICO.etat.mode === "cabane" && !!window.RCCAB;
  const ficheOn = () => !!q("#rcCabF.on");
  const carnetOn = () => !!q("#rcCabN.on");
  const cabCalme = () => cab() && RCCAB.pret() && !ficheOn() && !carnetOn() && !q(".rcCabS");
  const cabane = (id, v, ecran, etapes, fin, plus) => TJ.ajouter(id, { v, nouveau: 1, ecran, garde: cab, etapes, fin, ...plus });
  cabane("ricochets-cabane", 20, () => cabCalme() && !!q(".rcCabP.ok"), [{ t: "Ta cabane ! Voici tes pierres. <b>Touches-en une</b>.", sel: ".rcCabP.ok", jusqua: ficheOn }], "Les formes pâles t’attendent <b>au fil des lieux</b>.");
  cabane("ricochets-poche", 21, () => cab() && ficheOn() && !!q(".rcCabFb .rcCabPo") && TJ.vu("ricochets-cabane") > 0, [{ t: "<b>Emporte-la</b> : tu la lanceras aux ricochets.", sel: ".rcCabFb .rcCabPo", jusqua: () => !!RCCAB.poche() }], "Tu peux la reposer ici <b>quand tu veux</b>.", { garde: () => cab() && ficheOn() });
  cabane(
    "ricochets-carnet",
    22,
    () => cabCalme() && TJ.vu("ricochets-cabane") > 0 && !!q("#rcCabCar"),
    [
      { t: "Ton carnet ! <b>Ouvre-le</b>.", sel: "#rcCabCar", jusqua: carnetOn },
      { t: "Tes souvenirs s’écrivent tout seuls. <b>Tourne la page</b>.", saute: () => !q("#rcCabN .rcCnS2:not([disabled])"), avant: () => (n0 = (q("#rcCabN") || {}).textContent), sel: "#rcCabN .rcCnS2:not([disabled])", jusqua: () => !carnetOn() || q("#rcCabN").textContent !== n0 },
    ],
    "",
  );
  cabane(
    "ricochets-fenetre",
    23,
    () => cabCalme() && TJ.vu("ricochets-carnet") > 0 && RCCAB.lieux().length >= 2,
    [{ t: "Change la vue : touche <b>la fenêtre</b>.", sel: "#rcCabFen", jusqua: () => !!q(".rcCabS") }],
    "Choisis un lac : tu le verras <b>par la fenêtre</b>.",
  );
  const pierres = () => enJeu() && RCNIV.possede().length > 1 && !!q("#rcPie.on"),
    enPartie = () => niv() && RCNIV.vue() === "jeu";
  TJ.ajouter("ricochets-pierre", {
    v: 5,
    nouveau: 1,
    ecran: pierres,
    garde: enPartie,
    etapes: [{ t: "Une nouvelle pierre ! <b>Prends-la</b> en main.", avant: () => (n0 = (q("#rcPie .rcPc.on") || {}).outerHTML), sel: "#rcPie .rcPc:not(.on)", jusqua: () => (q("#rcPie .rcPc.on") || {}).outerHTML !== n0 }],
    fin: "Chaque pierre a son <b>petit effet</b>.",
  });
  // garder le doigt sur une pierre : sa fiche (son effet comparé aux autres)
  TJ.ajouter("ricochets-fiche", {
    v: 8,
    nouveau: 1,
    ecran: () => pierres() && TJ.vu("ricochets-pierre") > 0,
    garde: enPartie,
    etapes: [{ t: "<b>Garde le doigt</b> sur ta pierre pour voir son effet.", tenir: 1, sel: "#rcPie .rcPc.on", jusqua: () => RCNIV.fiche() }],
    fin: "Lâche pour <b>fermer</b>.",
  });
})();
