/* Tutoriel de Bouchons au ponton (voir shared/ui/tutoriels-jeux.js).
   Zeni est le bateau coincé : il parle à la première personne. La main fait glisser un bateau
   (jamais un coup qui libérerait Zeni : le niveau finirait), puis montre « Annuler ». */
(() => {
  const q = (s) => document.querySelector(s);
  const C = () => (window.CNTU && CNTU()) || null;
  let m = null,
    n0 = 0;
  TJ.ajouter("canal", {
    ecran: () => cur === "canal" && !!C() && !C().fini && C().coups === 0 && !q("#cnlw:not([hidden])"),
    garde: () => cur === "canal" && !!q("#cnlc"),
    etapes: [
      {
        sel: "#cnlb",
        t: "Bienvenue à <b>Bouchons au ponton</b> ! Je suis coincé dans le canal : dégage-moi le passage jusqu’à l’<b>écluse</b>.",
      },
      {
        sel: "#cnlb",
        t: "Chaque bateau avance ou recule <b>dans son sens</b>, jamais de côté. Les rochers ne bougent pas.",
      },
      {
        sel: "#cnlb",
        skip: () => !(m = C().sur()),
        pre: () => (n0 = C().coups),
        trajet: () => {
          const c = C();
          return c && m && !c.drag
            ? [c.ecran(m.b, c.pos(m.b)), c.ecran(m.b, (c.pos(m.b) + m.vers) / 2), c.ecran(m.b, m.vers)]
            : null;
        },
        until: () => !C() || C().fini || C().coups > n0,
        t: "Fais glisser ce bateau, comme la main.",
      },
      {
        sel: "#cnlu",
        skip: () => !m || !C() || C().coups <= n0,
        geste: "toucher",
        until: () => !C() || C().coups <= n0,
        t: "Changé d’avis ? Touche <b>Annuler</b> pour revenir d’un coup en arrière.",
      },
      { sel: "#cnlin", skip: () => !q("#cnlin"), t: "Bloqué ? L’<b>ampoule</b> montre le prochain bateau à bouger." },
      { t: "Dès que plus rien ne bloque, je file tout seul vers l’écluse 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
