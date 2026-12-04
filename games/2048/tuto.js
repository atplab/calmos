/* Tutoriel de 2048 (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const plateau = () =>
    [...document.querySelectorAll("#g2b .g2x")].map((e) => e.style.translate + e.textContent).join("|");
  const score = () => +((q("#g2s") || {}).textContent || 0);
  // sens conseillé par le jeu → main fantôme qui glisse dans ce seul sens
  const sens = (f) => {
    let n = -1;
    try {
      n = g2Sens(f);
    } catch (e) {}
    return ["glisser-g", "glisser-d", "glisser-h", "glisser-b"][n] || "toucher";
  };
  let p0 = "",
    s0 = 0;
  TJ.ajouter("g2048", {
    ecran: () => cur === "g2048" && !!q("#g2b") && !!q("#g2b .g2x") && !!(q("#g2ov") || {}).hidden,
    garde: () => cur === "g2048" && !!q("#g2b"),
    etapes: [
      { sel: "#g2b", t: "Bienvenue dans <b>2048</b> ! Voici ton plateau." },
      {
        sel: "#g2b",
        geste: () => sens(!1),
        pre: () => (p0 = plateau()),
        until: () => plateau() !== p0,
        t: "Glisse ton doigt comme la main : tous les flocons bougent.",
      },
      {
        sel: "#g2b",
        geste: () => sens(!0),
        pre: () => (s0 = score()),
        until: () => score() > s0,
        t: "Glisse vers deux flocons <b>pareils</b> : ils <b>fusionnent</b> !",
      },
      {
        sel: ".g2h .g2t",
        skip: () => INFG === "g2048",
        t: "Ton <b>objectif</b> : fais apparaître ce flocon.",
      },
      { sel: "#g2m", skip: () => !q("#g2m"), t: "Attention : tes <b>coups</b> sont comptés." },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        geste: "toucher",
        t: "Bloqué ? L’<b>ampoule</b> te montre le meilleur sens.",
      },
      { t: "Tu sais jouer ! Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
