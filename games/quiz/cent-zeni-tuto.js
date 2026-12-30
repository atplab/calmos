/* « 100 Zeni ont dit » (games/quiz/cent-zeni.js) : la première réponse */
TJ.ajouter("centzeni", {
  ecran: () => cur === "cz" && !!document.querySelector("#czrep") && !!window.CZTU() && CZTU().moi && !CZTU().S.vu.length,
  garde: () => cur === "cz" && !!document.querySelector(".qzp.cz .cz-tab") && !!window.CZTU(),
  evite: [".cz-bas", ".cz-bas", ".cz-pose"],
  etapes: [{ avant() { this.t = T("Écris une réponse que beaucoup de Zeni ont dite. Essaie <b>« {r} »</b> !", { r: CZTU().exemple }); }, t: "Écris une réponse que beaucoup de Zeni ont dite.", sel: "#czrep", jusqua: () => { const c = CZTU(); return !c || c.S.vu.length > 0 || c.S.fin; } }],
  fin: "Plus il y a de Zeni, <b>plus tu marques</b>. Trois erreurs, et la manche finit.",
});
