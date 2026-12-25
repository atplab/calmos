/* Tutoriel des Mots croisés (voir shared/ui/guide.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const C = () => (window.CWTU && CWTU()) || null;
  let k0 = 0;
  // on commence par le plus court des mots pas encore trouvés
  const court = () => {
      const m = C().mots,
        k = m.indexOf(Math.min(...m));
      m[k] < 99 && act.csel(k);
      k0 = C().ok;
    },
    mot = (t, plus) => ({ t, avant: court, cible: () => C().lettre && GUIDE.milieu(`.kb button[data-v="${C().lettre}"]`), jusqua: () => C().ok > k0, ...plus });
  TJ.ajouter("croises", {
    ecran: () => cur === "croises" && !!q(".cg") && !!q(".kb") && !!C(),
    garde: () => cur === "croises" && !!q(".cg") && !!C(),
    evite: [".cc", ".kb", ".cg"],
    etapes: [mot("Lis la <b>définition</b>, puis écris le mot. Je te souffle !", { halo: ".cc" }), mot("Bravo ! Essaie <b>celui-là</b>.", { saute: () => Math.min(...C().mots) >= 99, halo: ".cc", apres: 9000 })],
    fin: "Touche une <b>case</b> de la grille pour changer de mot.",
    aides: [{ id: "indice", si: (r) => r > 15, t: "L’<b>ampoule</b> écrit une lettre pour toi.", sel: ".hintb" }],
  });
})();
