/* Tutoriel de Phrases mystères (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const P = () => (window.PHTU && PHTU()) || null;
  // centre du bon mot dans la réserve
  const bon = () => {
    const p = P(),
      b = p && p.mot && [...document.querySelectorAll(".bank .ch:not(.u)")].find((e) => e.textContent === p.mot);
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  let f0 = 0;
  const place = {
    play: 1,
    sel: ".bank",
    geste: "toucher",
    cible: bon,
    until: () => P().F > f0,
  };
  TJ.ajouter("phrase", {
    ecran: () => cur === "phrase" && !!q(".sent .bl") && !!q(".bank") && !!P() && !!P().mot,
    garde: () => cur === "phrase" && !!q(".sent"),
    etapes: [
      {
        sel: ".sent",
        t: "Bienvenue dans <b>Phrases mystères</b> ! Des mots manquent dans cette phrase.",
      },
      {
        sel: ".sent .bl.sel",
        t: "Ce <b>trou</b> attend son mot. Sa longueur donne le nombre de lettres.",
      },
      {
        ...place,
        pre: () => (f0 = P().F),
        t: "Touche le bon mot dans la réserve : il se place dans le trou.",
      },
      {
        sel: ".bank",
        t: "Attention : certains mots de la réserve sont des <b>pièges</b> !",
      },
      {
        sel: ".sent",
        t: "Tu peux aussi toucher un autre <b>trou</b> pour le remplir d’abord.",
      },
      {
        ...place,
        skip: () => !bon(),
        pre: () => (f0 = P().F),
        t: "À toi : trouve le mot suivant.",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Bloqué ? L’<b>ampoule</b> place un mot pour toi.",
      },
      { t: "Complète toute la phrase. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
