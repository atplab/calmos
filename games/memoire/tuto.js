/* Tutoriel de Mémoire (voir shared/ui/guide.js) : deux cartes au choix, puis une paire dont une carte a déjà été vue */
(() => {
  const q = (s) => document.querySelector(s);
  const cartes = () => [...document.querySelectorAll(".mmg .mmc")];
  const img = (e) => ((e && e.querySelector(".mmfr svg")) || {}).outerHTML || "";
  const a = (e, c) => !!e && e.classList.contains(c);
  const carte = (j) => q(`.mmc[data-v="${j}"]`);
  const ouvertes = () => cartes().filter((e) => a(e, "open") && !a(e, "done"));
  let vues = new Set(),
    c1 = -1, // carte jamais vue…
    c2 = -1; // … dont la jumelle a déjà été vue
  const paire = () => {
    const L = cartes().filter((e) => !a(e, "done"));
    c1 = c2 = -1;
    for (const e of L) {
      if (vues.has(e.dataset.v)) continue;
      const j = L.find((f) => f !== e && vues.has(f.dataset.v) && img(f) === img(e));
      if (j) return ((c1 = +e.dataset.v), (c2 = +j.dataset.v), !1);
    }
    return !0;
  };
  TJ.ajouter("memo", {
    ecran: () => cur === "memo" && playing && !!q(".mmg .mmc"),
    garde: () => cur === "memo" && !!q(".mmg"),
    evite: ".mmg",
    pendant: () => ouvertes().forEach((e) => vues.add(e.dataset.v)),
    etapes: [
      { t: "Retourne <b>deux cartes</b>, au choix.", avant: () => (vues = new Set()), cible: () => GUIDE.milieu(cartes().find((e) => !a(e, "open") && !a(e, "done"))), jusqua: () => vues.size >= 2 },
      { t: "Maintenant, <b>celle-ci</b>…", quand: () => !ouvertes().length, saute: () => !ouvertes().length && paire(), avant: paire, cible: () => c1 >= 0 && GUIDE.milieu(carte(c1)), jusqua: () => c1 < 0 || a(carte(c1), "open") || a(carte(c1), "done") },
      { t: "Tu l’as déjà vue ! Touche <b>sa jumelle</b>.", saute: () => c1 < 0 || !a(carte(c1), "open"), apres: 1200, cible: () => GUIDE.milieu(carte(c2)), jusqua: () => a(carte(c2), "done") || !a(carte(c1), "open") },
    ],
    fin: "Retrouve toutes les <b>paires</b> !",
    aides: [{ id: "indice", si: (r) => r > 12, t: "L’<b>ampoule</b> montre toutes les cartes un instant.", sel: ".hintb" }],
  });
})();
