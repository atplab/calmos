/* Tutoriel de Phrases mystères (voir shared/ui/guide.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const P = () => (window.PHTU && PHTU()) || null;
  const bon = () => P().mot && GUIDE.milieu([...document.querySelectorAll(".bank .ch:not(.u)")].find((e) => e.textContent === P().mot) || null);
  let f0 = 0;
  const etape = (t, plus) => ({ t, saute: () => !bon(), avant: () => (f0 = P().F), halo: ".sent .bl.sel", cible: bon, jusqua: () => P().F > f0, ...plus });
  TJ.ajouter("phrase", {
    ecran: () => cur === "phrase" && !!q(".sent .bl") && !!q(".bank") && !!P() && !!P().mot,
    garde: () => cur === "phrase" && !!q(".sent") && !!P(),
    evite: [".sent", ".bank"],
    etapes: [etape("Quel mot va <b>dans ce trou</b> ? Touche-le."), etape("Attention, il y a <b>des pièges</b>. À toi !", { apres: 7000 })],
    fin: "Complète toute la <b>phrase</b> !",
    aides: [
      { id: "trou", si: (r) => r > 9, t: "Tu peux toucher <b>un autre trou</b> et le remplir d’abord.", halo: ".sent" },
      { id: "indice", si: (r) => r > 15, t: "L’<b>ampoule</b> place un mot pour toi.", sel: ".hintb" },
    ],
  });
})();
