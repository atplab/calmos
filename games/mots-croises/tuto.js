/* Tutoriel des Mots croisés (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const C = () => (window.CWTU && CWTU()) || null;
  // centre de la touche du clavier pour la lettre attendue
  const touche = () => {
    const c = C(),
      b = c && c.lettre && q(`.kb button[data-v="${c.lettre}"]`);
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  let k0 = 0;
  // on commence par le plus court des mots pas encore trouvés
  const court = () => {
    const m = C().mots,
      k = m.indexOf(Math.min(...m));
    m[k] < 99 && act.csel(k);
    k0 = C().ok;
  };
  const mot = {
    play: 1,
    sel: ".kb",
    geste: "toucher",
    cible: touche,
    until: () => C().ok > k0,
  };
  TJ.ajouter("croises", {
    ecran: () => cur === "croises" && !!q(".cg") && !!q(".kb") && !!C(),
    garde: () => cur === "croises" && !!q(".cg"),
    etapes: [
      {
        sel: ".cg",
        t: "Bienvenue dans les <b>Mots croisés</b> ! Trouve chaque mot grâce à sa <b>définition</b>.",
      },
      {
        sel: ".cc",
        pre: court,
        t: "Voici la définition du mot <b>en surbrillance</b>. Les flèches passent à la suivante.",
      },
      {
        ...mot,
        pre: () => (k0 = C().ok),
        t: "Tape le mot avec le clavier : la main te montre chaque lettre.",
        pc: "Écris le mot avec ton clavier : la main te montre chaque lettre.",
      },
      {
        sel: ".cg",
        t: "Bravo ! Touche une <b>case</b> de la grille pour choisir un autre mot.",
      },
      {
        ...mot,
        skip: () => Math.min(...C().mots) >= 99,
        pre: court,
        t: "À toi : écris ce mot-là.",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Bloqué ? L’<b>ampoule</b> écrit une lettre pour toi.",
      },
      { t: "Remplis toute la grille. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
