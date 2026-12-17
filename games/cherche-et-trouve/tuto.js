/* Tutoriels de Regarde bien (voir shared/ui/tutoriels-jeux.js), Zeni en guide.
   « regarde » : mode Cherche et trouve ; « regarde-dif » : mode Différences (au premier passage dans ce mode).
   Ils s'appuient sur window.CTTU() (ecran.js) : la vue en cours et sa partie .tu (cible, position, recentrer). */
(() => {
  const q = (s) => document.querySelector(s);
  const V = (m) => {
    const v = window.CTTU && CTTU();
    return v && (!m || v.m === m) ? v : null;
  };
  const repli = () => document.body.classList.contains("ctRepli");
  const menuClos = () => !q("#ctDd:not(.x)") && !q("#ctSkw button");
  let k = null,
    v0 = "";
  // montre la première cible, recentrée, et attend qu'on la touche
  const trouver = (m, t) => ({
    sel: m === "c" ? "#ctV" : "#ctDf",
    skip: () => {
      const v = V(m);
      k = v && v.tu.n() > 1 ? v.tu.k() : null;
      return k == null || k === -1;
    },
    pre() {
      const v = V(m);
      v.tu.vise(k);
      this.t = t.replace("%", m === "c" ? "« " + v.tu.nom(k) + " »" : "");
    },
    geste: "toucher",
    cible: () => (V(m) ? V(m).tu.xy(k) : null),
    until: () => !V(m) || V(m).tu.ok(k),
    t,
  });
  const ecran = (m) => () => {
    const v = V(m);
    return !!v && v.tu.n() > 2 && menuClos() && !q("#ctWin:not([hidden])");
  };
  const garde = (m) => () => cur === "cherche" && !!V(m);

  TJ.ajouter("regarde", {
    ecran: ecran("c"),
    garde: garde("c"),
    etapes: [
      { sel: "#ctV", t: "Bienvenue dans <b>Regarde bien</b> ! Une grande scène pleine de petits détails." },
      { sel: "#ctTray", t: "En bas, les objets à <b>retrouver</b> dans la scène." },
      {
        sel: "#ctV",
        pre: () => (v0 = (q("#ctMw") && q("#ctMw").style.transform) || ""),
        geste: "glisser-g",
        until: () => !q("#ctMw") || q("#ctMw").style.transform !== v0,
        t: "Glisse un doigt pour <b>explorer</b>. Pince avec deux doigts pour agrandir.",
      },
      trouver("c", "Regarde : % est là. <b>Touche-le</b> !"),
      { sel: "#ctTray", t: "Trouvé ! Il s’efface et quitte la liste." },
      { sel: ".hintb", skip: repli, t: "Bloqué ? L’<b>ampoule</b> te montre où chercher." },
      { sel: ".ctModes", skip: repli, t: "Ici, tu passes aux <b>Différences</b>, et la difficulté se règle juste en dessous." },
      // v2 : masquer et remettre la barre du haut
      { v: 2, sel: ".ctDm", skip: repli, geste: "toucher", until: repli, t: "Touche <b>Masquer</b> pour cacher la barre du haut et voir toute la scène." },
      { v: 2, sel: ".ctBord", skip: () => !repli(), geste: "toucher", until: () => !repli(), t: "Pour la remettre, touche la <b>poignée</b> en haut." },
      { t: "Trouve le reste. Bonne exploration 🌿", btn: "C’est parti", end: 1 },
    ],
  });

  TJ.ajouter("regarde-dif", {
    ecran: ecran("d"),
    garde: garde("d"),
    etapes: [
      { sel: "#ctDf", t: "Deux scènes presque pareilles. Trouve ce qui <b>change</b> !" },
      trouver("d", "Ici, quelque chose a changé. <b>Touche</b> l’endroit, sur l’une ou l’autre scène."),
      { sel: "#ctCnt", t: "Bien vu ! Le compteur montre combien tu en as trouvé." },
      { sel: "#ctDf", t: "Pince avec deux doigts : les deux scènes s’agrandissent <b>ensemble</b>." },
      { v: 2, sel: ".ctBord", skip: () => !repli(), geste: "toucher", until: () => !repli(), t: "Touche la <b>poignée</b> pour ouvrir le menu : indice, difficulté et modes." },
      { v: 2, sel: ".ctDm", skip: repli, geste: "toucher", until: repli, t: "Touche <b>Masquer</b> pour cacher la barre du haut et retrouver les scènes en grand." },
      { t: "À toi de trouver les autres 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
