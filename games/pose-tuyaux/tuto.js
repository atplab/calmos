/* Tutoriels de Pose les tuyaux (voir shared/ui/guide.js) : premier niveau guidé, puis une petite lecon à la première
   perle (niveau 11) et au premier courant (niveau 21). Zeni montre le vrai geste. */
(() => {
  const Z = () => (window.TUYTU && TUYTU()) || null,
    dedans = () => cur === "tuyaux" && !!Z() && !document.body.classList.contains("dbtuy");
  let n0 = 0;
  const lecon = (id, n, t, plus) =>
    TJ.ajouter(id, {
      ecran: () => dedans() && !Z().fini && (Z().lv === n || (!n && TJ.vu(id) < 0)),
      garde: dedans,
      evite: [".tuys", ".tuycs"],
      etapes: [{ t, saute: () => !Z().geste(), avant: () => (n0 = Z().poses), trajet: () => Z().geste(), jusqua: () => Z().fini || Z().poses > n0 }],
      fin: "",
      ...plus,
    });
  lecon("tuyaux", 0, "Glisse ce tuyau <b>dans le trou</b>.", { fin: "Finis le chemin, et le poisson <b>file dans le bassin</b> !" });
  TJ.ajouter("tuyaux_reprendre", {
    bref: 1,
    ecran: () => dedans() && !Z().fini && Z().lv === 1 && Z().poses > 0,
    garde: dedans,
    evite: [".tuys", ".tuycs"],
    etapes: [{ t: "Mal placé ? <b>Touche-le</b> pour le reprendre." }],
  });
  lecon("tuyaux_perle", 10, "Une perle ! Pose le tuyau dessus : le poisson <b>la ramasse</b>.", { nouveau: 1 });
  lecon("tuyaux_courant", 20, "Le courant pousse le poisson. Pose un tuyau <b>juste après</b>.", { nouveau: 1 });
})();
