/* Escale (voir shared/ui/guide.js) : trois phrases en arrivant, puis une à la première respiration */
(() => {
  const vis = (s) => GUIDE.vis(s),
    E = () => cur === "medit" && window.ESCALE;
  TJ.ajouter("medit", {
    v: 5, // 1 = l'ancienne Méditation
    bref: 1,
    ecran: () => E() && !ESCALE.pan && !ESCALE.resp.on && !ESCALE.noir && !!vis(".esc.pret.vu .esBa"),
    garde: () => E() && !ESCALE.noir,
    etapes: [
      { t: "Ici, <b>rien à réussir</b> : on regarde. Choisis ton lieu <b>en bas</b>.", halo: "#esBa", evite: [".esHt", ".esOng", ".esBas"] },
      { t: "En haut, <b>respire</b> avec le lieu, ou <b>endors-toi</b> avec ses sons.", halo: ".esOng", evite: [".esHt", ".esOng", ".esBas"] },
      { t: "<b>Glisse doucement</b> ton doigt : le lieu répond. <b>Touche</b> : les boutons partent, ou reviennent.", evite: [".esHt", ".esOng", ".esBas"] },
    ],
    aides: [
      { id: "son", si: () => E() && ESCALE.pan === "souffle" && !!vis(".esEc"), t: "Les notes <b>montent</b> : inspire. Elles <b>descendent</b> : expire. Tu peux fermer les yeux.", halo: ".esEc" },
      { id: "mel", si: () => E() && ESCALE.pan === "dodo" && !!vis(".esGr"), t: "Touche <b>plusieurs sons</b> : ils se mélangent, et tu les entends tout de suite.", halo: ".esGr" },
    ],
  });
})();
