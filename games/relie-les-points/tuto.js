/* Tutoriel de Relie les points (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const fini = (k) => k >= 0 && !!q("#fp" + k) && q("#fp" + k).classList.contains("ok");
  // fil à tracer : le plus court des fils pas encore reliés (au moins 3 cases, pour montrer un vrai trajet)
  const choisir = () => {
    let t = null;
    try {
      t = flSol();
    } catch (e) {}
    if (!t) return -1;
    let k = -1;
    t.S.forEach((p, i) => {
      if (fini(i)) return;
      const n = p.length < 3 ? 99 + p.length : p.length;
      (k < 0 || n < (t.S[k].length < 3 ? 99 + t.S[k].length : t.S[k].length)) && (k = i);
    });
    return k;
  };
  const chemin = (k) => {
    const t = flSol(),
      a = t.n,
      r = q("#flv").getBoundingClientRect(),
      f = r.width / (a + 0.12);
    return t.S[k].map((e) => [r.left + ((e % a) + 0.56) * f, r.top + (((e / a) | 0) + 0.56) * f]);
  };
  let k1 = -1,
    k2 = -1;
  TJ.ajouter("flow", {
    ecran: () => cur === "flow" && playing && !!q("#flv .fld"),
    garde: () => cur === "flow" && !!q("#flv"),
    etapes: [
      {
        sel: ".flw",
        t: "Bienvenue dans <b>Relie les points</b> ! Relie chaque point à celui de <b>la même couleur</b>.",
      },
      {
        skip: () => (k1 = choisir()) < 0,
        sel: ".flw",
        trajet: () => chemin(k1),
        until: () => fini(k1),
        t: "Pose ton doigt sur le point et glisse jusqu’à son jumeau, comme la main.",
      },
      {
        sel: ".flw",
        t: "Les fils ne se croisent jamais. Et pour gagner, <b>toutes les cases</b> doivent être remplies.",
      },
      {
        skip: () => (k2 = choisir()) < 0,
        sel: ".flw",
        trajet: () => chemin(k2),
        until: () => fini(k2),
        t: "À toi : relie ce fil-là.",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Bloqué ? L’<b>ampoule</b> trace un fil pour toi.",
      },
      { t: "Relie tous les points et remplis la grille. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
