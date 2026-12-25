/* Tutoriel du Jeu de mots (voir shared/ui/guide.js). Le début de l’app (shared/ui/debut.js) l’a peut-être déjà montré.
   Niveau 1 fini sans ce tutoriel : noté comme vu (sauf « Revoir le tutoriel », qui met -1). */
(() => {
  const M = () => (window.MOTU && MOTU()) || null;
  // le plus court des mots pas encore trouvés, de lettre en lettre sur la roue
  const chemin = () => {
    const m = M(),
      k = m.mots.map((w, i) => i).filter((i) => !m.got.includes(i)).sort((a, b) => m.mots[a].length - m.mots[b].length)[0];
    if (k == null) return null;
    const r = m.el.getBoundingClientRect(),
      pris = [],
      P = [];
    for (const c of m.mots[k]) {
      const j = [...m.L].findIndex((l, j) => l === c && !pris.includes(j));
      if (j < 0) return null;
      pris.push(j);
      P.push([r.left + (m.pos[j][0] * r.width) / 100, r.top + (m.pos[j][1] * r.height) / 100]);
    }
    return P;
  };
  let g0 = 0;
  const etape = (t, plus) => ({ t, saute: () => !chemin(), avant: () => (g0 = M().got.length), trajet: chemin, jusqua: () => M().got.length > g0, ...plus });
  TJ.ajouter("mots", {
    ecran: () => {
      if (cur !== "mots" || !M() || document.body.classList.contains("dbmot")) return !1;
      if (!TJ.vu("mots") && st.get(ckey("mots") + ":0", !1)) return (st.set("tj:mots", 1), !1);
      return !0;
    },
    garde: () => cur === "mots" && !!document.querySelector("#whl") && !!M(),
    evite: [".pg-mots"],
    etapes: [
      etape("Glisse d’une lettre à l’autre pour <b>écrire un mot</b>.", { pc: "Glisse d’une lettre à l’autre, ou <b>écris le mot</b> au clavier." }),
      etape("Oui ! À toi d’en trouver <b>un autre</b>.", { apres: 6000 }),
    ],
    fin: "Remplis toutes les cases. À toi !",
    aides: [
      { id: "melange", si: (r) => r > 9, t: "Bloqué ? <b>Mélange</b> les lettres.", sel: ".shf" },
      { id: "indice", si: (r) => r > 14, t: "L’<b>ampoule</b> te souffle une lettre.", sel: ".hintb" },
      { id: "plus", si: (r, d) => d > 40 && r > 3, t: "Un mot hors de la grille ? Tu gagnes <b>une bulle</b>." },
    ],
  });
})();
