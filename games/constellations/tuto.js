/* Tutoriel de Constellations (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const M = () => (window.M3TU && M3TU()) || null;
  // geste exact : du centre d'une pièce vers le centre de sa voisine
  const chemin = (c) => {
    const m = M();
    if (!m || !c) return null;
    const a = m.p[c[0]] && m.p[c[0]].el,
      b = m.p[c[1]] && m.p[c[1]].el;
    if (!a || !b) return null;
    const r = a.getBoundingClientRect(),
      s = b.getBoundingClientRect();
    return [
      [r.left + r.width / 2, r.top + r.height / 2],
      [s.left + s.width / 2, s.top + s.height / 2],
    ];
  };
  let c1 = null,
    c2 = null,
    n0 = 0;
  const coup = () => {
    const m = M();
    return (m && !m.occ && m.coup()) || null;
  };
  const joue = () => M().n > n0 && !M().occ;
  TJ.ajouter("match3", {
    ecran: () => cur === "match3" && !!q("#m3b .m3t") && !!M() && !M().occ,
    garde: () => cur === "match3" && !!q("#m3b"),
    etapes: [
      {
        sel: "#m3b",
        t: "Bienvenue dans <b>Constellations</b> ! Aligne <b>3 pièces pareilles</b> pour les faire disparaître.",
      },
      {
        sel: "#m3b",
        skip: () => !(c1 = coup()),
        pre: () => (n0 = M().n),
        trajet: () => chemin(c1),
        until: joue,
        t: "Fais glisser cette pièce vers sa voisine, comme la main.",
      },
      {
        sel: "#m3b",
        t: "Aligne-en <b>4 ou plus</b>, ou forme un carré, un L, un T : tu gagnes une <b>pièce spéciale</b>. Touche-la pour la faire éclater !",
      },
      {
        sel: "#m3go",
        skip: () => !q("#m3go .m3g"),
        t: "Voici tes <b>objectifs</b> : remplis-les pour gagner le niveau.",
      },
      {
        sel: "#m3b",
        skip: () => !(c2 = coup()),
        pre: () => (n0 = M().n),
        trajet: () => chemin(c2),
        until: joue,
        t: "À toi : encore un alignement !",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Bloqué ? L’<b>ampoule</b> te montre un coup.",
      },
      { t: "Joue en bas du plateau : les cascades font plus de combos. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
