/* Tutoriels de Réunis les familles (voir shared/ui/tutoriels-jeux.js) : premier niveau guidé, la règle au niveau 2,
   puis une petite leçon à la première bulle (niveau 11). La main montre le bocal à toucher. */
(() => {
  const Z = () => (window.FMYTU && FMYTU()) || null,
    dedans = () => cur === "familles" && !!Z();
  let n0 = 0;
  const main = (k, t, plus) => ({
      sel: ".fmyj",
      geste: "toucher",
      cible: () => (Z() ? Z().centre(k) : null),
      t,
      ...plus,
    }),
    choisir = (t, plus) => main(0, t, { until: () => !Z() || Z().fini || Z().sel >= 0 || Z().sauts > 0, ...plus }),
    sauter = (t) => main(1, t, { pre: () => (n0 = Z() ? Z().sauts : 0), skip: () => !Z() || Z().sauts > 0, until: () => !Z() || Z().fini || Z().sauts > n0 });
  TJ.ajouter("familles", {
    ecran: () => dedans() && !Z().fini && (Z().lv === 0 || TJ.vu("familles") < 0),
    garde: dedans,
    etapes: [choisir("Un poisson s’est trompé de bocal. <b>Touche son bocal</b>, ou glisse le poisson jusqu’à sa famille."), sauter("Touche maintenant <b>le bocal de sa famille</b> : il saute dedans.")],
  });
  TJ.ajouter("familles_vide", {
    ecran: () => dedans() && !Z().fini && Z().lv === 1 && !Z().sauts,
    garde: dedans,
    etapes: [{ sel: ".fmyj", t: "Un poisson saute sur sa famille, ou dans <b>un bocal vide</b>. Tu peux toujours annuler, rien ne presse 🌿", btn: "D’accord", end: 1 }],
  });
  TJ.ajouter("familles_bulle", {
    ecran: () => dedans() && !Z().fini && Z().lv === 10 && !Z().sauts,
    garde: dedans,
    etapes: [choisir("Qui se cache dans la bulle ? Fais sauter le poisson du dessus pour <b>le découvrir</b>.", { nouveau: 1 }), sauter("Envoie-le <b>avec sa famille</b>, et la bulle éclate.")],
  });
})();
