/* Tutoriel des Anagrammes (voir shared/ui/guide.js) */
(() => {
  const M = () => (window.ANTU && ANTU()) || null;
  // le plus court des mots pas encore trouvés, de lettre en lettre sur la roue
  const chemin = () => {
    const m = M(),
      k = m.mots.map((w, i) => i).filter((i) => !m.got.includes(i)).sort((a, b) => m.mots[a].length - m.mots[b].length)[0];
    if (k == null) return null;
    const r = m.el.getBoundingClientRect(),
      pris = [],
      P = [];
    for (const c of m.mots[k]) {
      const j = m.L.findIndex((l, j) => l === c && !pris.includes(j));
      if (j < 0) return null;
      pris.push(j);
      P.push([r.left + (m.pos[j][0] * r.width) / 100, r.top + (m.pos[j][1] * r.height) / 100]);
    }
    return P;
  };
  let g0 = 0;
  // jamais le dernier mot : il finirait le niveau pendant le tutoriel
  const etape = (t, apres) => ({ t, apres, saute: () => M().mots.length - M().got.length < 2, avant: () => (g0 = M().got.length), trajet: chemin, jusqua: () => M().got.length > g0 });
  TJ.ajouter("ana", {
    ecran: () => cur === "ana" && !!M() && M().got.length < M().mots.length,
    garde: () => cur === "ana" && !!document.querySelector("#whl"),
    evite: ["#agr", ".whw"],
    etapes: [etape("Glisse d’une lettre à l’autre pour <b>écrire un mot</b>."), etape("Tous les mots ont <b>les mêmes lettres</b>. Encore un !", 6000)],
    fin: "Remplis toutes les cases. À toi !",
    aides: [
      { id: "melange", si: (r) => r > 9, t: "Bloqué ? <b>Mélange</b> les lettres.", sel: ".shf" },
      { id: "indice", si: (r) => r > 14, t: "L’<b>ampoule</b> te souffle une lettre.", sel: ".hintb" },
    ],
  });
})();
