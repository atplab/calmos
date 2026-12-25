/* Tutoriels de Regarde bien (voir shared/ui/guide.js) : Cherche et trouve, puis Différences au premier passage dans ce mode.
   Ils s'appuient sur window.CTTU() (ecran.js) : la vue en cours et sa partie .tu (cible, position, recentrer). */
(() => {
  const q = (s) => document.querySelector(s);
  const V = (m) => {
    const v = window.CTTU && CTTU();
    return v && (!m || v.m === m) ? v : null;
  };
  const repli = () => document.body.classList.contains("ctRepli");
  const glisse = () => {
    const r = q("#ctV").getBoundingClientRect(),
      y = r.top + r.height * 0.5;
    return [
      [r.left + r.width * 0.7, y],
      [r.left + r.width * 0.3, y],
    ];
  };
  let k = null,
    v0 = "";
  // Zeni montre la première cible, recentrée, et attend qu'on la touche
  const trouver = (m, t) => ({
    saute: () => {
      k = V(m).tu.n() > 1 ? V(m).tu.k() : null;
      return k == null || k === -1;
    },
    avant() {
      V(m).tu.vise(k);
      this.t = m === "c" ? T(t, { nom: T(V(m).tu.nom(k)) }) : t;
    },
    apres: 900,
    cible: () => V(m).tu.xy(k),
    jusqua: () => V(m).tu.ok(k),
  });
  const ecran = (m) => () => !!V(m) && V(m).tu.n() > 2 && !q("#ctDd:not(.x)") && !q("#ctSkw button") && !q("#ctWin:not([hidden])"),
    garde = (m) => () => cur === "cherche" && !!V(m),
    indice = { id: "indice", si: (r) => r > 20 && !repli(), t: "L’<b>ampoule</b> te montre où chercher.", sel: ".hintb" },
    poignee = { id: "poignee", si: (r) => repli() && r > 2, t: "Le menu revient avec cette <b>poignée</b>.", sel: ".ctBord" };

  TJ.ajouter("regarde-t", {
    ecran: ecran("c"),
    garde: garde("c"),
    evite: ["#ctTray"],
    etapes: [
      trouver("c", "Trouvé : <b>{nom}</b> ! Touche-le."),
      { t: "Glisse pour <b>explorer</b> la scène.", trajet: glisse, avant: () => (v0 = (q("#ctMw") || { style: {} }).style.transform), jusqua: () => (q("#ctMw") || { style: {} }).style.transform !== v0 },
    ],
    fin: "Les objets à trouver sont <b>en bas</b>. À toi !",
    aides: [
      { id: "zoom", si: (r, d) => d > 8 && r > 2, t: "<b>Pince</b> avec deux doigts pour agrandir.", pc: "La <b>molette</b> agrandit la scène." },
      indice,
      { id: "modes", si: (r, d) => d > 60 && r > 6 && !repli(), t: "Les <b>Différences</b> sont ici, avec la difficulté.", sel: ".ctModes" },
      poignee,
    ],
  });
  TJ.ajouter("regarde-dif-t", {
    ecran: ecran("d"),
    garde: garde("d"),
    etapes: [trouver("d", "Ici, quelque chose <b>a changé</b>. Touche-le !")],
    fin: "Trouve les autres, sur l’une ou l’autre scène.",
    aides: [
      { id: "zoom", si: (r, d) => d > 8 && r > 2, t: "Pince : les deux scènes grandissent <b>ensemble</b>.", pc: "La molette agrandit les deux scènes <b>ensemble</b>." },
      indice,
      poignee,
    ],
  });
})();
