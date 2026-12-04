/* Tutoriel de Carcaché (voir shared/ui/tutoriels-jeux.js) : parties locales seulement (niveaux, rapide, libre),
   jamais en salon en ligne. Au premier tour de la première manche, la main fait piocher puis, selon la carte,
   remplacer une carte ou « défausser et retourner ». Les adversaires sont figés pendant les explications.
   CCTU() (games/carcache/jeu.js) donne l’état CC de la partie. */
(() => {
  const q = (s) => document.querySelector(s);
  const C = () => (window.CCTU && CCTU()) || null;
  const S = () => {
    const c = C();
    return c && c.S && !c.on && c.S.st === "play" ? c.S : null;
  };
  const monTour = () => {
    const s = S();
    return !!s && s.turn === C().me && s.bot[C().me] < 0;
  };
  const pose = () => monTour() && S().ph === "p";
  const centre = (e) => {
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null;
  };
  // que faire de la carte piochée : la garder à la place de la carte qui gagne le plus, ou la défausser
  let plan = null;
  const choisir = () => {
    const s = S(),
      h = s.hands[C().me],
      v = s.dr.v,
      cache = h.map((c, i) => (c.u ? -1 : i)).filter((i) => i >= 0);
    let b = { i: -1, g: -99 };
    h.forEach((c, i) => {
      const o = h[(i + 4) % 8],
        g = (c.u ? c.v : 6) - v + (o.u && o.v === v ? o.v + 1 : 0);
      g > b.g && (b = { i, g });
    });
    plan =
      b.g > 0 || s.dr.f !== "d" || !cache.length
        ? { k: "r", i: b.i }
        : { k: "f", i: cache[0] };
  };
  TJ.ajouter("carcache", {
    pause: !0,
    ecran: () =>
      cur === "carcache" &&
      monTour() &&
      S().ph === "d" &&
      S().hole === 1 &&
      S().hands[C().me].filter((c) => c.u).length === 2 &&
      !q("#vzsh") &&
      !!q(".ccme .ccg4"),
    garde: () => cur === "carcache" && !!S() && !!q(".ccs"),
    etapes: [
      {
        sel: ".ccme",
        t: "Bienvenue à <b>Carcaché</b> ! Voici tes 8 cartes. À la fin, le <b>plus petit total</b> gagne.",
      },
      {
        sel: ".ccme .ccg4",
        t: "Deux sont déjà retournées. Les autres sont <b>cachées</b>, même pour toi !",
      },
      {
        sel: ".ccmid",
        skip: () => !monTour() || S().ph !== "d",
        geste: "toucher",
        cible: () => centre(q('.ccpile[data-a="ccD"]')),
        until: () => !S() || S().ph === "p" || !monTour(),
        t: "À ton tour : touche la <b>pioche</b>.",
      },
      {
        sel: ".ccdrw",
        skip: () => !pose(),
        pre() {
          choisir();
          this.t =
            `Tu as pioché un <b>${S().dr.v}</b>. ` +
            (plan.k !== "r"
              ? "C’est gros : mieux vaut ne pas le garder."
              : S().hands[C().me][plan.i].u
                ? `C’est moins que ton <b>${S().hands[C().me][plan.i].v}</b> : échange-les !`
                : "C’est petit : garde-le !");
        },
      },
      {
        sel: ".ccme",
        skip: () => !pose() || plan.k !== "r",
        geste: "toucher",
        cible: () => centre(q(`.ccme [data-a="ccP"][data-v="${plan.i}"]`)),
        until: () => !pose(),
        pre() {
          this.t = S().hands[C().me][plan.i].u
            ? "Touche ton <b>" +
              S().hands[C().me][plan.i].v +
              "</b> : il part à la défausse, ta nouvelle carte prend sa place."
            : "Pose-le à la place d’une carte <b>cachée</b> : touche-la.";
        },
      },
      {
        sel: ".ccact",
        skip: () => !pose() || plan.k !== "f" || C().fm,
        geste: "toucher",
        cible: () => centre(q(".ccgh")),
        until: () => !pose() || !!C().fm,
        t: "Touche <b>Défausser et retourner</b>.",
      },
      {
        sel: ".ccme",
        skip: () => !pose() || plan.k !== "f",
        geste: "toucher",
        cible: () => {
          const h = S() && S().hands[C().me];
          h && h[plan.i].u && (plan.i = h.findIndex((c) => !c.u));
          return centre(q(`.ccme [data-a="ccP"][data-v="${plan.i}"]`));
        },
        until: () => !pose(),
        t: "Puis touche une carte cachée pour la <b>retourner</b>.",
      },
      {
        sel: ".ccme .ccg4",
        t: "Astuce : deux cartes <b>pareilles</b> dans la même colonne valent <b>0</b> !",
      },
      {
        play: 1,
        sel: ".ccs",
        skip: () => monTour(),
        until: () => !S() || monTour(),
        t: "À tes adversaires de jouer…",
      },
      {
        sel: ".ccmid > .ccpw:last-child",
        t: "Tu peux aussi prendre la carte de la <b>défausse</b> : tu sais déjà ce qu’elle vaut.",
      },
      {
        sel: ".ccme",
        t: "Quand quelqu’un a <b>tout retourné</b> 🔔, les autres jouent un dernier tour. Puis on compte !",
      },
      { t: "Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
