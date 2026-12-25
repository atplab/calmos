/* Tutoriel des Mots cachés (voir shared/ui/guide.js) ; s'adapte au mode Cascade */
(() => {
  const q = (s) => document.querySelector(s);
  const M = () => (window.MCTU && MCTU()) || null;
  // de la première à la dernière lettre du mot (les deux cases les plus éloignées)
  const chemin = () => {
    const L = M().chemin();
    if (!L || !L.length) return null;
    const P = L.map((v) => GUIDE.milieu(`.sg .sc[data-v="${v}"]`));
    if (P.some((p) => !p)) return null;
    let a = P[0],
      b = P[0],
      d = -1;
    P.forEach((x) => P.forEach((y) => { const e = Math.hypot(x[0] - y[0], x[1] - y[1]); e > d && ((d = e), (a = x), (b = y)); }));
    return [a, b];
  };
  let g0 = 0;
  const etape = (t, plus) => ({ t, saute: () => !chemin(), avant: () => (g0 = M().got), trajet: chemin, jusqua: () => M().got > g0, ...plus });
  TJ.ajouter("caches", {
    ecran: () => cur === "caches" && !!q(".sg .sc") && !q(".dnote") && !!M() && INFG !== "caches",
    garde: () => cur === "caches" && !!q(".sg") && !!M(),
    evite: [".sg", ".sw"],
    etapes: [etape("Un mot est caché ici : glisse <b>du début à la fin</b>."), etape("Encore un ! Ils se cachent <b>dans tous les sens</b>.", { apres: 5000 })],
    fin: () => (q(".sg.ca") ? "En Cascade, les lettres <b>tombent</b> : les mots bougent !" : "Trouve tous les mots <b>de la liste</b> !"),
    aides: [{ id: "indice", si: (r) => r > 14, t: "L’<b>ampoule</b> montre la première lettre d’un mot.", sel: ".hintb" }],
  });
})();
