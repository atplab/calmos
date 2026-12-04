/* Tutoriel de Tournade (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const Z = () => (window.TNTU && TNTU()) || null;
  let k = -1;
  const piece = () => q('.tn-t[data-v="' + k + '"]');
  const choisir = () => {
    const z = Z();
    // jamais la dernière pièce fausse : la tourner finirait le niveau et couperait le tutoriel
    k = z && z.faux.length > 1 ? z.faux.sort((a, b) => z.tours(a) - z.tours(b) || a - b)[0] : -1;
  };
  const etape = (t) => ({
    sel: ".tn-g",
    skip: () => (choisir(), k < 0),
    geste: "toucher",
    cible: () => {
      const b = piece();
      if (!b) return null;
      const r = b.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    },
    until: () => !Z() || Z().fini || Z().ok(k),
    t,
  });
  TJ.ajouter("tournade", {
    ecran: () => cur === "tournade" && !!Z() && !Z().fini,
    garde: () => cur === "tournade" && !!q(".tn-g"),
    etapes: [
      { sel: ".tn-g", t: "Bienvenue dans <b>Tournade</b> ! Un dessin se cache dans ces fils de lumière." },
      etape("Touche cette pièce pour la <b>faire tourner</b>, jusqu’à ce que ses fils rejoignent leurs voisins."),
      { sel: ".tn-g", skip: () => k < 0, t: "Bien tournée ! Une pièce s’allume quand ses fils touchent ceux de ses voisines ✨" },
      etape("À toi : tourne encore celle-ci."),
      { sel: ".hintb", skip: () => !q(".hintb"), t: "Bloqué ? L’<b>ampoule</b> remet une pièce en place." },
      { t: "Relie tous les fils pour révéler le dessin. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
