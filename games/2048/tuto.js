/* Tutoriel de 2048 (voir shared/ui/guide.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const plateau = () => [...document.querySelectorAll("#g2b .g2x")].map((e) => e.style.translate + e.textContent).join("|");
  const score = () => +((q("#g2s") || {}).textContent || 0);
  // sens conseillé par le jeu → Zeni glisse dans ce seul sens, au milieu du plateau
  const trajet = (fusion) => () => {
    const n = g2Sens(fusion),
      r = q("#g2b").getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2,
      d = r.width * 0.3,
      [a, b] = [[-1, 0], [1, 0], [0, -1], [0, 1]][n] || [1, 0];
    return [
      [x - a * d, y - b * d],
      [x + a * d, y + b * d],
    ];
  };
  let p0 = "",
    s0 = 0;
  TJ.ajouter("g2048", {
    ecran: () => cur === "g2048" && !!q("#g2b .g2x") && !!(q("#g2ov") || {}).hidden,
    garde: () => cur === "g2048" && !!q("#g2b"),
    evite: "#g2b",
    etapes: [
      {
        t: "Glisse : <b>tous les blocs</b> bougent.",
        pc: "Glisse, ou appuie sur une <b>flèche</b> : tous les blocs bougent.",
        trajet: trajet(!1),
        avant: () => (p0 = plateau()),
        jusqua: () => plateau() !== p0,
      },
      { t: "Deux blocs <b>pareils</b> n’en font plus qu’un.", trajet: trajet(!0), avant: () => (s0 = score()), jusqua: () => score() > s0, apres: 900 },
    ],
    fin: () => (INFG === "g2048" ? "Fais le plus gros bloc possible !" : "Fais naître le bloc demandé, <b>en haut</b> !"),
    aides: [
      { id: "coups", si: (r, d) => !!q("#g2m") && d > 12, t: "Tes <b>coups</b> sont comptés ici.", halo: "#g2m" },
      { id: "indice", si: (r) => r > 12, t: "L’<b>ampoule</b> montre le meilleur sens.", sel: ".hintb" },
    ],
  });
})();
