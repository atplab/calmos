/* Tutoriel de la Pêche (voir shared/ui/tutoriels-jeux.js) : lancer, ferrer, remonter une première prise.
   Pause silencieuse pendant les explications : le poisson n’attend pas sinon. */
(() => {
  const q = (s) => document.querySelector(s);
  const P = () => (window.PETU && PETU()) || null;
  const st_ = () => (P() || {}).st;
  const centre = (e) => {
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const prise = () => !!q("#peov:not([hidden]) .pecard");
  TJ.ajouter("peche", {
    pause: !0,
    ecran: () => cur === "peche" && st_() === "idle" && !prise() && !q("#peov:not([hidden])"),
    garde: () => cur === "peche" && !!q("#pesc"),
    etapes: [
      {
        sel: "#pesc",
        t: "Bienvenue à la <b>Pêche</b> ! Chaque nouvelle espèce rejoint ton almanach.",
      },
      {
        sel: "#pesc",
        geste: "toucher",
        cible: () => {
          const a = q("#pesc");
          if (!a) return null;
          const r = a.getBoundingClientRect();
          return [r.left + r.width * 0.7, r.top + r.height * 0.72];
        },
        until: () => st_() !== "idle",
        t: "Touche le lac pour <b>lancer</b> ta ligne.",
        pc: "Clique sur le lac pour <b>lancer</b> ta ligne, ou appuie sur <b>Espace</b>.",
      },
      {
        play: 1,
        sel: "#pesc",
        until: () => st_() !== "wait" && st_() !== "cast",
        t: "Patience… Attends que le <b>flotteur</b> plonge.",
      },
      {
        play: 1,
        sel: "#pebt",
        skip: () => st_() !== "bite" && st_() !== "wait",
        geste: "toucher",
        // si le poisson repart, on attend la touche suivante (la main se cache)
        cible: () => (st_() === "bite" ? centre(q("#pebt")) : null),
        until: () => st_() === "reel" || st_() === "idle",
        t: "<b>Ça mord !</b> Touche vite pour ferrer.",
        pc: "<b>Ça mord !</b> Clique vite, ou appuie sur Espace, pour ferrer.",
      },
      {
        sel: ".pehud",
        skip: () => st_() !== "reel",
        t: "Ferré ! <b>Maintiens</b> le bouton pour remonter. Quand le poisson <b>tire</b>, relâche un peu.",
        pc: "Ferré ! <b>Maintiens</b> Espace (ou le bouton) pour remonter. Quand le poisson <b>tire</b>, relâche un peu.",
      },
      {
        play: 1,
        sel: ".pehud",
        skip: () => st_() !== "reel",
        geste: "maintenir",
        // la main lâche quand le poisson tire
        cible: () => (P() && P().st === "reel" && !P().pull ? centre(q("#pebt")) : null),
        until: () => st_() !== "reel",
        t: "Maintiens… et relâche quand il tire !",
      },
      {
        sel: "#peov .pecard",
        skip: () => !prise(),
        t: "Belle prise ! Une première espèce entre dans ton <b>almanach</b>. Les doublons vont dans ton panier.",
      },
      {
        sel: "#pesc",
        skip: () => prise() || st_() !== "idle",
        t: "Il s’est décroché… La prochaine fois, relâche quand il tire.",
      },
      {
        sel: '[data-a="peBag"]',
        skip: () => prise(),
        t: "Ton <b>panier</b> : vends tes doublons contre des bulles. Le carnet à côté, c’est ton almanach.",
      },
      { t: "Bonne pêche 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
