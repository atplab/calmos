/* Tutoriel de Bouchons au ponton (voir shared/ui/guide.js). Zeni est le bateau coincé : il parle à la première personne.
   Il fait glisser un bateau (jamais un coup qui le libérerait : le niveau finirait). */
(() => {
  const q = (s) => document.querySelector(s);
  const C = () => (window.CNTU && CNTU()) || null;
  let m = null,
    n0 = 0;
  TJ.ajouter("canal", {
    ecran: () => cur === "canal" && !!C() && !C().fini && C().coups === 0 && !q("#cnlw:not([hidden])"),
    garde: () => cur === "canal" && !!q("#cnlc") && !!C(),
    evite: "#cnlb",
    etapes: [
      {
        t: "Je suis coincé ! Fais glisser ce bateau <b>dans son sens</b>.",
        saute: () => !(m = C().sur()),
        avant: () => (n0 = C().coups),
        trajet: () => {
          const c = C();
          return c.drag ? null : [c.ecran(m.b, c.pos(m.b)), c.ecran(m.b, m.vers)];
        },
        jusqua: () => C().fini || C().coups > n0,
      },
    ],
    fin: "Dégage-moi le chemin jusqu’à <b>l’écluse</b> !",
    aides: [
      { id: "annuler", si: (r) => C().coups > 3 && r > 5, t: "Changé d’avis ? <b>Annuler</b> revient en arrière.", sel: "#cnlu" },
      { id: "indice", si: (r) => r > 12, t: "L’<b>ampoule</b> montre le prochain bateau à bouger.", sel: "#cnlin" },
    ],
  });
})();
