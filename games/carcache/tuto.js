/* Tutoriel de Carcaché (voir shared/ui/guide.js) : parties locales seulement (niveaux, rapide, libre), jamais en salon en ligne.
   Premier tour de la première manche : retourner 2 cartes, piocher, puis placer la carte ou la jeter.
   CCTU() (games/carcache/jeu.js) donne l’état CC de la partie. */
(() => {
  const q = (s) => document.querySelector(s);
  const C = () => (window.CCTU && CCTU()) || null;
  const S = () => {
    const c = C();
    return c && c.S && !c.on && c.S.st === "play" ? c.S : null;
  };
  const main = () => S().hands[C().me];
  const monTour = () => !!S() && S().turn === C().me && S().bot[C().me] < 0;
  const pose = () => monTour() && S().ph === "p";
  const mi = (s) => GUIDE.milieu(s);
  const carte = (i) => mi(`.ccme [data-a="ccP"][data-v="${i}"]`);
  // que faire de la carte piochée : à la place de la carte qui gagne le plus, ou à la défausse
  let plan = null;
  const choisir = () => {
    const s = S(),
      h = main(),
      v = s.dr.v,
      cachee = h.findIndex((c) => !c.u);
    let b = { i: -1, g: -99 };
    h.forEach((c, i) => {
      const o = h[(i + 4) % 8],
        g = (c.u ? c.v : 6) - v + (o.u && o.v === v ? o.v + 1 : 0);
      g > b.g && (b = { i, g });
    });
    plan = b.g > 0 || s.dr.f !== "d" || cachee < 0 ? { r: 1, i: b.i } : { r: 0, i: cachee };
  };
  TJ.ajouter("carcache", {
    v: 2,
    ecran: () =>
      cur === "carcache" &&
      S().hole === 1 &&
      (S().pk === 2 || (monTour() && S().ph === "d" && !S().pk && main().filter((c) => c.u).length === 2)) &&
      !q("#vzsh") &&
      !!q(".ccme .ccg4"),
    garde: () => cur === "carcache" && !!S() && !!q(".ccs"),
    evite: [".ccme", ".ccmid"],
    etapes: [
      { t: "Retourne <b>2 cartes</b>, au choix.", saute: () => !S().pk, cible: () => mi('.ccme [data-a="ccC"]'), jusqua: () => !S().pk },
      { t: "À toi : prends une carte dans la <b>pioche</b>.", saute: () => pose(), quand: () => monTour() && S().ph === "d", cible: () => mi('.ccpile[data-a="ccD"]'), jusqua: () => !monTour() || S().ph === "p" },
      {
        saute: () => !pose(),
        avant: choisir,
        t: () =>
          !pose()
            ? ""
            : plan.r
              ? T("Un <b>{v}</b>, c’est petit ! Mets-le à la place de celle-ci.", { v: S().dr.v })
              : C().fm
                ? T("Et <b>retourne</b> une carte cachée.")
                : T("Un <b>{v}</b>, c’est gros : jette-le à la <b>défausse</b>.", { v: S().dr.v }),
        cible: () => (plan.r ? carte(plan.i) : C().fm ? carte(Math.max(0, main().findIndex((c) => !c.u))) : mi('.ccpile[data-a="ccFm"]')),
        jusqua: () => !pose(),
      },
    ],
    fin: "Le plus <b>petit total</b> gagne la partie !",
    aides: [
      { id: "defausse", si: (r) => monTour() && S().ph === "d" && r > 4, t: "Tu peux aussi prendre la carte de la <b>défausse</b>.", cible: () => mi('.ccpile[data-a="ccT"]') },
      { id: "paire", si: (r, d) => monTour() && d > 25 && r > 3, t: "Deux cartes <b>pareilles</b> dans une colonne valent 0.", halo: ".ccme .ccg4" },
    ],
  });
})();
