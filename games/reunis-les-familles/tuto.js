/* Tutoriels de Réunis les familles (voir shared/ui/guide.js) : premier niveau guidé, la règle au niveau 2,
   puis une petite leçon à la première bulle (niveau 11). Zeni montre le bocal à toucher. */
(() => {
  const Z = () => (window.FMYTU && FMYTU()) || null,
    dedans = () => cur === "familles" && !!Z();
  let n0 = 0;
  const lecon = (id, n, t1, t2, plus) =>
    TJ.ajouter(id, {
      ecran: () => dedans() && !Z().fini && !Z().sauts && (Z().lv === n || (!n && TJ.vu(id) < 0)),
      garde: dedans,
      evite: ".fmyj",
      etapes: [{ avant: () => (n0 = Z().sauts), t: () => (Z().sel >= 0 ? t2 : t1), cible: () => Z().centre(Z().sel >= 0 ? 1 : 0), jusqua: () => Z().fini || Z().sauts > n0 }],
      fin: "",
      ...plus,
    });
  lecon("familles", 0, "Il s’est trompé de bocal ! <b>Touche-le</b>, ou fais-le glisser.", "Et maintenant <b>sa famille</b> : il saute dedans.");
  TJ.ajouter("familles_vide", {
    bref: 1,
    ecran: () => dedans() && !Z().fini && Z().lv === 1 && !Z().sauts,
    garde: dedans,
    evite: ".fmyj",
    etapes: [{ t: "Il saute avec sa famille, ou dans <b>un bocal vide</b>." }],
  });
  lecon("familles_bulle", 10, "Qui se cache dans la bulle ? Fais sauter <b>le poisson du dessus</b>.", "Envoie-le <b>avec sa famille</b>.", { nouveau: 1 });
})();
