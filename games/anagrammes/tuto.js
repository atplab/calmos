/* Tutoriel des Anagrammes (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const M = () => (window.ANTU && ANTU()) || null;
  // le plus court des mots pas encore trouvés, tracé de lettre en lettre sur la roue
  const chemin = () => {
    const m = M();
    if (!m) return null;
    const k = m.mots.map((w, i) => i).filter((i) => !m.got.includes(i)).sort((a, b) => m.mots[a].length - m.mots[b].length)[0];
    if (k == null) return null;
    const r = m.el.getBoundingClientRect(),
      pris = [],
      P = [];
    for (const c of m.mots[k]) {
      const j = m.L.findIndex((l, j) => l === c && !pris.includes(j));
      if (j < 0) return null;
      pris.push(j);
      P.push([r.left + (m.pos[j][0] * r.width) / 100, r.top + (m.pos[j][1] * r.height) / 100]);
    }
    return P;
  };
  let g0 = -1;
  const trouve = () => !M() || M().got.length > g0;
  // jamais le dernier mot : il finirait le niveau et couperait le tutoriel
  const reste2 = () => !!M() && M().mots.length - M().got.length >= 2;
  const etape = (t) => ({
    sel: ".whw",
    skip: () => !chemin() || !reste2(),
    pre: () => (g0 = M().got.length),
    trajet: chemin,
    until: trouve,
    t,
  });
  TJ.ajouter("ana", {
    ecran: () => cur === "ana" && !!M() && M().got.length < M().mots.length,
    garde: () => cur === "ana" && !!q("#whl"),
    etapes: [
      { sel: "#agr", pre: () => (g0 = -1), t: "Bienvenue dans les <b>Anagrammes</b> ! Tous ces mots se forment avec les mêmes lettres." },
      etape("Glisse ton doigt de lettre en lettre comme la main, puis <b>lâche</b>."),
      { sel: "#agr", skip: () => g0 < 0 || !M() || M().got.length === g0, t: "Le mot se place dans la grille, et ses lettres aident les mots qui le croisent." },
      { sel: ".shf", t: "Bloqué ? <b>Mélange</b> la roue pour voir les lettres autrement." },
      { sel: ".hintb", skip: () => !q(".hintb"), t: "L’<b>ampoule</b> dévoile une lettre. Un mot hors grille te donne une <b>bulle</b> 🫧." },
      etape("À toi : trouve encore un mot !"),
      { t: "Trouve tous les mots de la grille. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
