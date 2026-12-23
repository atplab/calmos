/* Tutoriel de l'Attaque marine (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const T = () => (window.ZGTU && ZGTU()) || null;
  const zeni = () => {
    const t = T(),
      c = q("#zgc");
    if (!t || !c) return null;
    const r = c.getBoundingClientRect();
    return [r.left + (t.S.z.x * r.width) / t.W, r.top + (t.ZY * r.height) / t.H];
  };
  let x0 = 0;
  TJ.ajouter("garde", {
    pause: !0,
    ecran: () => cur === "garde" && !!q("#zgc") && !!T() && T().S.state === "ready",
    garde: () => cur === "garde" && !!q("#zgc"),
    etapes: [
      {
        sel: "#zgc",
        t: "Bienvenue dans l’<b>Attaque marine</b> ! Vide chaque banc d’ennemis en tirant dessus.",
      },
      {
        play: 1,
        sel: "#zgc",
        pre: () => (x0 = T().S.z.x),
        trajet: () => {
          const a = zeni(),
            r = q("#zgc").getBoundingClientRect(),
            d = a && a[0] > r.left + r.width / 2 ? -90 : 90;
          return a && [a, [a[0] + d, a[1]]];
        },
        until: () => Math.abs(T().S.z.x - x0) > 40,
        t: "Glisse le doigt à gauche et à droite : Zeni <b>tire tout seul</b>.",
        pc: "Zeni suit ta souris, sans cliquer (ou les flèches), et <b>tire tout seul</b>. Clique pour commencer.",
      },
      {
        sel: "#zgc",
        t: "Attrape les <b>bonus</b> qui tombent, et cache-toi derrière les <b>coraux</b>.",
      },
      {
        sel: "#zgc",
        t: "Le <b>poisson doré</b> qui passe en haut lâche toujours un bonus !",
      },
      { t: "Protège le récif. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
