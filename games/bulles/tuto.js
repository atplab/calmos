/* Tutoriel de Bulles (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const T = () => (window.BZTU && BZTU()) || null;
  // joystick : on pose le doigt sous Zeni et on glisse vers le centre
  const joy = () => {
    const t = T(),
      c = q("#bzc");
    if (!t || !c) return null;
    const r = c.getBoundingClientRect(),
      x = r.left + (t.S.z.x * r.width) / t.W,
      y = Math.min(r.bottom - 40, r.top + (t.S.z.y * r.height) / t.H + 90),
      d = x > r.left + r.width / 2 ? -70 : 70;
    return [
      [x, y],
      [x + d, y],
      [x + d, y + 1],
    ];
  };
  let z0 = null;
  TJ.ajouter("bulles", {
    pause: !0,
    ecran: () => cur === "bulles" && !!q("#bzc") && !!T() && T().S.state === "ready",
    garde: () => cur === "bulles" && !!q("#bzc"),
    etapes: [
      {
        sel: "#bzc",
        t: "Bienvenue dans <b>Bulles</b> ! Dissous toute l’<b>encre</b> du niveau.",
      },
      {
        sel: "#bzc",
        t: "Zeni souffle des bulles <b>tout seul</b> vers la tache la plus proche. Les taches se divisent en plus petites.",
      },
      {
        play: 1,
        sel: "#bzc",
        pre: () => (z0 = { ...T().S.z }),
        trajet: joy,
        until: () => Math.hypot(T().S.z.x - z0.x, T().S.z.y - z0.y) > 40,
        t: "Pose le doigt n’importe où et glisse sans lâcher : un <b>joystick</b> apparaît et Zeni nage.",
        pc: "Clique pour commencer : Zeni <b>nage vers ta souris</b>. Au clavier, les flèches.",
      },
      {
        sel: "#bzc",
        t: "Évite les <b>rochers</b>, les <b>oursins</b> et les méduses !",
      },
      { t: "Nettoie l’océan. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
