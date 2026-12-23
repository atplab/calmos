/* Tutoriel de Galacfish (voir shared/ui/tutoriels-jeux.js) : jeu en temps réel, figé pendant les explications */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () => (window.GFTU && GFTU()) || null;
  const mer = () => typeof GFTH !== "undefined" && GFTH === "mer";
  let x0 = 0;
  TJ.ajouter("galac", {
    pause: !0,
    // au tout début d’une partie (après « Jouer » dans le salon, ou sur l’écran « Touche pour commencer »)
    ecran: () => {
      const g = cur === "galac" && G();
      return !!g && (g.st === "ready" || (g.st === "play" && g.dist < 600));
    },
    garde: () => {
      const g = cur === "galac" && G();
      return !!g && ["ready", "play", "pause"].includes(g.st);
    },
    etapes: [
      {
        sel: "#gfw",
        pre() {
          this.t = `Bienvenue dans <b>Galacfish</b> ! Ton poisson étoile file ${mer() ? "dans l’océan" : "entre les planètes"}.`;
        },
        t: "",
      },
      {
        play: 1,
        sel: "#gfw",
        pre: () => (x0 = G().x),
        // le doigt se pose sous le poisson (il nage vers où le doigt glisse)
        trajet: () => {
          const g = G();
          if (!g) return null;
          const c = innerWidth / 2,
            y = Math.min(g.poisson()[1] + 90, innerHeight - 50);
          return [
            [c, y],
            [c - 80, y],
            [c + 80, y],
          ];
        },
        until: () => !G() || (G().protege(1.2), G().st === "play" && Math.abs(G().x - x0) > 40),
        t: "Garde ton doigt appuyé et <b>glisse</b> : ton poisson nage vers lui.",
        pc: "Bouge la souris : ton poisson nage <b>vers elle</b>, sans cliquer. Au clavier, les flèches.",
      },
      {
        sel: ".gfd",
        pre() {
          this.t = mer()
            ? "Ramasse les <b>perles</b> : elles s’ajoutent ici et te rapportent des bulles."
            : "Ramasse les <b>poussières</b> ✦ : elles s’ajoutent ici et te rapportent des bulles.";
        },
        t: "",
      },
      {
        sel: "#gfw",
        pre() {
          this.t = `<b>Frôle</b> les ${mer() ? "obstacles" : "planètes"} sans les toucher : chaque frôlement fait grimper ton combo.`;
        },
        t: "",
      },
      {
        sel: "#gfw",
        t: "Évite les méduses et les autres dangers. L’<b>almanach</b>, dans le salon, te les présente.",
      },
      { sel: ".gfm", skip: () => !q(".gfm"), t: "Ici, la <b>distance</b> parcourue. Va le plus loin possible !" },
      { pre: () => G() && G().protege(2), t: "Bon voyage 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
