/* Tutoriel de Tèconta (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const D = () => window.__TTDBG;
  const U = () => (D() && D().tu && D().tu()) || null;
  // centre d'une case de la grille à l'écran
  const ec = (x, y) => {
    const c = q("#ttcv"),
      u = U();
    if (!c || !u) return null;
    const r = c.getBoundingClientRect();
    return [r.left + (x + 0.5) * u.G, r.top + (y + 0.5) * u.G];
  };
  // centre de la pièce qui tombe
  const piece = () => {
    const u = U();
    if (!u || !u.cs.length) return null;
    const x = u.cs.reduce((e, c) => e + c[0], 0) / u.cs.length,
      y = Math.max(1, u.cs.reduce((e, c) => e + c[1], 0) / u.cs.length);
    return ec(x, y);
  };
  const glisse = (dy) => {
    const a = piece(),
      u = U();
    return a && [a, [a[0], a[1] + dy * u.G]];
  };
  let x0 = 0,
    k0 = 0,
    n0 = 0,
    ln = !1;
  TJ.ajouter("tetris", {
    pause: !0,
    ecran: () => cur === "tetris" && !!q("#ttcv") && !!U() && !U().ch && !!U().p && !U().fin,
    garde: () => cur === "tetris" && !!q("#ttcv"),
    etapes: [
      {
        sel: "#ttw",
        t: "Bienvenue dans <b>Tèconta</b> ! Des blocs tombent : range-les pour remplir des <b>lignes</b>.",
      },
      {
        play: 1,
        sel: "#ttw",
        pre: () => ((x0 = U().p.x), (k0 = U().n)),
        trajet: () => {
          const a = piece(),
            u = U();
          return a && [a, [a[0] + (u.p.x > 3 ? -2.2 : 2.2) * u.G, a[1]]];
        },
        until: () => U().n > k0 || (U().p && U().p.x !== x0),
        t: "Glisse à gauche ou à droite : la pièce suit ton doigt.",
        pc: "<b>← →</b> déplacent la pièce. À la souris : glisse à gauche ou à droite.",
      },
      {
        play: 1,
        sel: "#ttw",
        pre: () => (k0 = U().rot),
        geste: "toucher",
        cible: piece,
        until: () => U().rot > k0,
        t: "Touche l’écran : la pièce <b>tourne</b>.",
        pc: "<b>↑</b> la fait tourner. À la souris : clique.",
      },
      {
        play: 1,
        sel: "#ttw",
        pre: function () {
          ln = D().prep();
          n0 = U().n;
          k0 = D().st().lines;
          this.t =
            (ln ? "Cette ligne n’attend que ta pièce. " : "") +
            "Glisse <b>vers le bas</b> : la pièce tombe d’un coup !";
          this.pc = (ln ? "Cette ligne n’attend que ta pièce. " : "") + "<b>Espace</b> : la pièce tombe d’un coup !";
        },
        trajet: () => glisse(5),
        until: () => D().st().lines > k0 || U().n > n0,
        t: "",
      },
      {
        sel: "#ttw",
        pre: function () {
          this.t = ln && D().st().lines > k0
            ? "Bravo ! Une ligne pleine <b>fond</b> et te rapporte des points."
            : "Quand une ligne est <b>pleine</b>, elle fond et te rapporte des points.";
        },
        t: "",
      },
      {
        play: 1,
        sel: "#ttw",
        trajet: () => glisse(-4),
        until: () => !!U().hold,
        t: "Glisse <b>vers le haut</b> : la pièce est gardée pour plus tard.",
        pc: "<b>C</b> garde la pièce pour plus tard.",
      },
      {
        sel: ".ttbx",
        t: "La voici, dans la <b>réserve</b>. Glisse encore vers le haut pour l’échanger.",
        pc: "La voici, dans la <b>réserve</b>. <b>C</b> encore pour l’échanger.",
      },
      {
        sel: ".ttcl",
        skip: () => !q(".ttrow:not(.nob) .ttcl"),
        t: "Tu peux aussi jouer avec ces <b>boutons</b>, de chaque côté.",
      },
      {
        sel: ".ttmid",
        skip: () => INFG === "tetris",
        t: "Ton <b>objectif</b> est ici, avant que les blocs touchent le haut.",
      },
      { t: "Tu sais jouer ! Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
