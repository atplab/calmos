/* Tutoriels de Pose les tuyaux (voir shared/ui/tutoriels-jeux.js) : premier niveau guidé, puis une petite leçon
   à la première perle (niveau 11) et au premier courant (niveau 21). La main montre le vrai geste. */
(() => {
  const Z = () => (window.TUYTU && TUYTU()) || null,
    dedans = () => cur === "tuyaux" && !!Z();
  let n0 = 0;
  const geste = (t, plus) => ({
    sel: ".tuyj",
    skip: () => !Z() || !Z().geste(),
    pre: () => (n0 = Z() ? Z().poses : 0),
    trajet: () => (Z() ? Z().geste() : null),
    until: () => !Z() || Z().fini || Z().poses > n0,
    t,
    ...plus,
  });
  TJ.ajouter("tuyaux", {
    ecran: () => dedans() && !Z().fini && (Z().lv === 0 || TJ.vu("tuyaux") < 0),
    garde: dedans,
    etapes: [geste("Glisse ce tuyau dans le trou. Quand le chemin est complet, le poisson <b>file dans le grand bassin</b>.")],
  });
  TJ.ajouter("tuyaux_reprendre", {
    ecran: () => dedans() && !Z().fini && Z().lv === 1 && !Z().poses,
    garde: dedans,
    etapes: [{ sel: ".tuyj", t: "Un tuyau mal placé ? <b>Touche-le</b> pour le reprendre. Rien ne presse 🌿", btn: "D’accord", end: 1 }],
  });
  TJ.ajouter("tuyaux_perle", {
    ecran: () => dedans() && !Z().fini && Z().lv === 10,
    garde: dedans,
    etapes: [geste("Une perle ! Pose le tuyau dessus, et le poisson <b>la ramasse en glissant</b>.", { nouveau: 1 })],
  });
  TJ.ajouter("tuyaux_courant", {
    ecran: () => dedans() && !Z().fini && Z().lv === 20,
    garde: dedans,
    etapes: [geste("Le courant pousse le poisson tout seul. Pose un tuyau <b>juste après</b> pour le rattraper.", { nouveau: 1 })],
  });
})();
