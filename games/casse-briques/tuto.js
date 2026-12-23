/* Tutoriel du Casse-briques (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const D = () => window.__BKDBG;
  // raquette à l'écran (la raquette est vers y = 566 sur 600 unités de jeu)
  const raq = () => {
    const c = q("#bkcv"),
      p = D() && D().pad();
    if (!c || !p) return null;
    const r = c.getBoundingClientRect();
    return [r.left + p.x * p.P, r.top + 566 * p.P];
  };
  let x0 = 0;
  TJ.ajouter("brick", {
    pause: !0,
    ecran: () => cur === "brick" && !!q("#bkcv") && !!D() && D().st().state === "aim",
    garde: () => cur === "brick" && !!q("#bkcv"),
    etapes: [
      {
        sel: "#bkcv",
        t: "Bienvenue dans le <b>Casse-briques</b> ! Casse toutes les briques sans laisser tomber la balle.",
      },
      {
        play: 1,
        sel: "#bkcv",
        trajet: () => {
          const a = raq();
          return a && [a, [a[0] + 70, a[1]]];
        },
        until: () => D().st().state !== "aim",
        t: "Glisse pour <b>viser</b>, puis lâche : la balle part !",
        pc: "Vise avec la souris, puis <b>clique</b> : la balle part ! Au clavier : les flèches, puis Espace.",
      },
      {
        play: 1,
        sel: "#bkcv",
        pre: () => (x0 = D().pad().x),
        trajet: () => {
          const a = raq();
          return a && [a, [a[0] - 70, a[1]], [a[0] + 70, a[1]]];
        },
        // on attend que la balle remonte : pendant l'explication qui suit, le jeu est figé balle en l'air
        until: () => {
          const b = D().st2().b;
          return Math.abs(D().pad().x - x0) > 40 && (!b || (b.vy < 0 && b.y < 420));
        },
        t: "Glisse à gauche et à droite : la <b>raquette</b> suit ton doigt.",
        pc: "La <b>raquette</b> suit ta souris, sans cliquer (ou les flèches).",
      },
      {
        sel: "#bkcv",
        t: "Attrape les <b>bonus</b> qui tombent : trois balles, grande raquette, filet, ralenti…",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Besoin d’aide ? L’<b>ampoule</b> te donne un coup de pouce.",
      },
      { t: "Ne laisse pas tomber la balle. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
