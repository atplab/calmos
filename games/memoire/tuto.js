/* Tutoriel de Mémoire (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const cartes = () => [...document.querySelectorAll(".mmg .mmc")];
  const img = (e) => ((e && e.querySelector(".mmfr svg")) || {}).outerHTML || "";
  const carte = (j) => q(`.mmc[data-v="${j}"]`);
  const ouverte = (j) => !!carte(j) && carte(j).classList.contains("open");
  // c1, puis c2 (pas pareille), puis c3 = jumelle de c2 : on montre l'échec, puis la paire retrouvée de mémoire
  let t0 = 0,
    c1 = -1,
    c2 = -1,
    c3 = -1;
  const choisir = () => {
    const L = cartes().filter((e) => !e.classList.contains("done") && !e.classList.contains("open"));
    const a = L[0],
      b = a && L.find((e) => img(e) !== img(a) && L.some((f) => f !== e && img(f) === img(e) && f !== a)),
      c = b && L.find((f) => f !== b && img(f) === img(b));
    [c1, c2, c3] = [a, b, c].map((e) => (e ? +e.dataset.v : -1));
  };
  const sur = (j) =>
    function () {
      this.sel = `.mmc[data-v="${j()}"]`;
    };
  TJ.ajouter("memo", {
    ecran: () => cur === "memo" && playing && !!q(".mmg .mmc"),
    garde: () => cur === "memo" && !!q(".mmg"),
    etapes: [
      {
        sel: ".mmg",
        t: "Bienvenue dans <b>Mémoire</b> ! Sous chaque carte se cache une lanterne. Retrouve-les <b>par paires</b>.",
      },
      {
        skip: () => (choisir(), c3 < 0),
        pre: sur(() => c1),
        geste: "toucher",
        until: () => ouverte(c1),
        t: "Touche une carte pour la retourner.",
      },
      {
        skip: () => c3 < 0,
        pre: sur(() => c2),
        geste: "toucher",
        until: () => ouverte(c2),
        t: "Puis une deuxième.",
      },
      {
        skip: () => c3 < 0,
        sel: ".mmg",
        until: () => !ouverte(c1) && !ouverte(c2) && Date.now() - t0 > 2600,
        pre: () => (t0 = Date.now()),
        bloque: 1,
        t: "Pas pareilles : elles se referment. Retiens bien où elles sont !",
      },
      {
        skip: () => c3 < 0,
        pre: sur(() => c3),
        geste: "toucher",
        until: () => ouverte(c3),
        t: "Retourne celle-ci.",
      },
      {
        skip: () => c3 < 0,
        pre: sur(() => c2),
        geste: "toucher",
        until: () => !!carte(c2) && carte(c2).classList.contains("done"),
        t: "Tu l’as déjà vue ! Touche sa <b>jumelle</b>, celle de tout à l’heure.",
      },
      {
        skip: () => c3 < 0,
        sel: ".mmh",
        t: "Une paire ! Elle reste allumée. La barre montre les lanternes trouvées.",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Trou de mémoire ? L’<b>ampoule</b> montre toutes les cartes un instant.",
      },
      { t: "Allume toutes les lanternes ! Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
