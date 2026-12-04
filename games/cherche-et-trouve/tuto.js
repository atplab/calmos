/* Tutoriel de Cherche et trouve (voir shared/ui/tutoriels-jeux.js).
   Dans les chapitres de Noël, c’est Zeni qui se cache dans la scène : il en parle à la première personne. */
(() => {
  const q = (s) => document.querySelector(s);
  const C = () => (window.CHTU && CHTU()) || null;
  const reste = () => {
    const c = C();
    return c ? c.T.length - c.f.length : 0;
  };
  // la cible est-elle bien visible (entre la barre du haut et la liste du bas) ?
  const vue = (k) => {
    const c = C(),
      [x, y] = c.ecran(k),
      [y0, y1] = c.bande();
    return x > 24 && x < innerWidth - 24 && y > y0 + 100 && y < y1 - 40;
  };
  let k = -1,
    v0 = null;
  // d’abord le personnage (ou Zeni), puis un objet ; jamais la dernière cible (le niveau finirait)
  const choisir = () => {
    const c = C();
    k = -1;
    if (!c || reste() < 3) return;
    const L = c.T.map((e, i) => i).filter((i) => !c.f.includes(i));
    k = L.find((i) => c.T[i].k === "g");
    if (k === undefined) k = L[0];
  };
  const qui = () => {
    const c = C(),
      t = c && c.T[k];
    if (!t) return "";
    return t.k === "g" ? (c.x ? "moi" : "le petit bonhomme") : "« " + t.n + " »";
  };
  const trouver = (t) => ({
    sel: "#hv",
    skip: () => (choisir(), k < 0),
    pre() {
      vue(k) || C().voir(k);
      const c = C();
      this.t = c.T[k].k === "g" && c.x ? "Je suis là ! <b>Touche-moi</b> pour me retrouver." : t.replace("%", qui());
    },
    geste: "toucher",
    cible: () => (C() && k >= 0 ? C().ecran(k) : null),
    until: () => !C() || C().f.includes(k),
    t,
  });
  TJ.ajouter("cherche", {
    ecran: () => cur === "cherche" && playing && !!q("#hv") && !q("#hov") && !!C() && !C().intro && reste() > 2,
    garde: () => cur === "cherche" && !!q("#hv"),
    etapes: [
      {
        sel: "#hv",
        t: "Bienvenue dans <b>Cherche et trouve</b> ! Une grande scène pleine de petits détails.",
      },
      {
        sel: ".hbar",
        pre() {
          this.t = C().x
            ? "En bas, ce qu’il faut retrouver : <b>moi</b>, Zeni, caché dans la scène, puis des objets."
            : "En bas, ce qu’il faut retrouver : le <b>petit bonhomme</b>, puis ses affaires.";
        },
        t: "",
      },
      {
        sel: "#hv",
        skip: () => (choisir(), k < 0),
        pre: () => (v0 = C().vue()),
        // glisser vers la cible, pour la rapprocher du centre
        trajet: () => {
          const c = C();
          if (!c) return null;
          const [y0, y1] = c.bande(),
            o = [innerWidth / 2, (y0 + y1) / 2],
            [x, y] = c.ecran(k);
          let dx = o[0] - x,
            dy = o[1] - y;
          const n = Math.hypot(dx, dy);
          n < 40 ? ((dx = -90), (dy = -40)) : n > 120 && ((dx *= 120 / n), (dy *= 120 / n));
          return [o, [o[0] + dx / 2, o[1] + dy / 2], [o[0] + dx, o[1] + dy]];
        },
        until: () => {
          const v = C() && C().vue();
          return !v || Math.hypot(v[0] - v0[0], v[1] - v0[1]) > 20;
        },
        t: "Glisse un doigt pour <b>explorer</b> la scène.",
      },
      {
        sel: '.hzb[data-v="1"]',
        pre: () => (v0 = C().vue()),
        geste: "toucher",
        until: () => !C() || C().vue()[2] > v0[2] * 1.2,
        t: "<b>Agrandis</b> avec + (ou pince avec deux doigts) : les objets aiment les coins.",
      },
      trouver("Regarde : % est là. <b>Touche</b> dessus !"),
      {
        sel: ".hbar",
        skip: () => k < 0,
        pre() {
          this.t = C().x && C().T[k].k === "g" ? "Tu m’as trouvé ! Je suis <b>coché</b> dans la liste." : "Trouvé ! C’est <b>coché</b> dans la liste.";
        },
        t: "",
      },
      trouver("À toi : touche %."),
      { sel: ".hintb", skip: () => !q(".hintb"), t: "Bloqué ? L’<b>ampoule</b> entoure la bonne zone." },
      { t: "Retrouve tout ce qui reste. Bonne exploration 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
