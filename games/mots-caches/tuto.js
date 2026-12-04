/* Tutoriel des Mots cachés (voir shared/ui/tutoriels-jeux.js) ; s'adapte au mode Cascade */
(() => {
  const q = (s) => document.querySelector(s);
  const M = () => (window.MCTU && MCTU()) || null;
  const centre = (v) => {
    const b = q(`.sg .sc[data-v="${v}"]`);
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  // de la première à la dernière lettre du mot (les deux cases les plus éloignées)
  const chemin = () => {
    const m = M(),
      L = m && m.chemin();
    if (!L || !L.length) return null;
    const P = L.map(centre);
    if (P.some((p) => !p)) return null;
    let a = P[0],
      b = P[0],
      d = -1;
    P.forEach((x) =>
      P.forEach((y) => {
        const e = Math.hypot(x[0] - y[0], x[1] - y[1]);
        e > d && ((d = e), (a = x), (b = y));
      }),
    );
    return [a, b];
  };
  let g0 = 0;
  const casc = () => !!q(".sg.ca");
  TJ.ajouter("caches", {
    ecran: () => cur === "caches" && !!q(".sg .sc") && !q(".dnote") && !!M() && INFG !== "caches",
    garde: () => cur === "caches" && !!q(".sg"),
    etapes: [
      {
        sel: ".sw",
        t: "Bienvenue dans les <b>Mots cachés</b> ! Retrouve ces mots dans la grille.",
      },
      {
        sel: ".pg-caches",
        pre: () => (g0 = M().got),
        trajet: chemin,
        until: () => M().got > g0,
        t: "Glisse ton doigt de la <b>première</b> à la <b>dernière</b> lettre du mot, comme la main.",
      },
      {
        sel: ".sg",
        pre: function () {
          this.t = casc()
            ? "Bravo ! En <b>Cascade</b>, le mot disparaît et les lettres au-dessus tombent : les mots changent de place."
            : "Bravo ! Les mots se cachent dans tous les sens, même à <b>l’envers</b>.";
        },
        t: "",
      },
      {
        sel: ".pg-caches",
        skip: () => !chemin(),
        wait: 600,
        pre: () => (g0 = M().got),
        trajet: chemin,
        until: () => M().got > g0,
        t: "À toi : trouve ce mot-là.",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Bloqué ? L’<b>ampoule</b> te montre la première lettre d’un mot.",
      },
      { t: "Trouve tous les mots. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
