/* Tutoriel du Récif appétissant (voir shared/ui/guide.js) : la partie attend le premier geste */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () => (window.ZRG && ZRG()) || null;
  const mur = (g, x, y) => (g.inf ? g.get(x, y) === 1 : y < 0 || y >= 21 || x < 0 || x >= 15 || g[y][x] === 1);
  // depuis Zeni, sur 3 cases dans le premier couloir ouvert
  const nage = () => {
    const g = G(),
      r = q("#zrc").getBoundingClientRect(),
      t = r.width / 15,
      e = (x, y) => [r.left + (x + 0.5) * t, r.top + (y + 0.5) * t],
      { x, y } = g.z;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      let n = 0;
      while (n < 3 && !mur(g.g, x + dx * (n + 1), y + dy * (n + 1))) n++;
      if (n) return [e(x, y), e(x + dx * Math.max(n, 2), y + dy * Math.max(n, 2))];
    }
    return null;
  };
  let z0 = "";
  const ou = () => G().z.x + "," + G().z.y;
  TJ.ajouter("recif", {
    ecran: () => cur === "recif" && !!q("#zrc") && !!G() && G().state === "ready" && !G().rank,
    garde: () => cur === "recif" && !!q("#zrc") && !!G(),
    etapes: [{ t: "Glisse pour me faire <b>nager</b> : ramassons les perles !", pc: "Avec les <b>flèches</b> ou en glissant, fais-moi nager vers les perles !", avant: () => (z0 = ou()), trajet: nage, jusqua: () => G().state === "play" && ou() !== z0 }],
    fin: "Attention aux <b>prédateurs</b> !",
    aides: [{ id: "anemone", si: (r, d) => G().state === "play" && d > 7, t: "Une <b>anémone</b>, et c’est moi qui les attrape !" }],
  });
})();
