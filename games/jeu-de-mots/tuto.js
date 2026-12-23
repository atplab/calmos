/* Tutoriel du Jeu de mots (voir shared/ui/tutoriels-jeux.js).
   La visite de Zeni fait déjà jouer les deux premiers niveaux : si le niveau 1 est fini sans ce tutoriel,
   on le note comme vu (sauf « Revoir le tutoriel », qui met -1). */
(() => {
  const q = (s) => document.querySelector(s);
  const M = () => (window.MOTU && MOTU()) || null;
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
      const j = [...m.L].findIndex((l, j) => l === c && !pris.includes(j));
      if (j < 0) return null;
      pris.push(j);
      P.push([r.left + (m.pos[j][0] * r.width) / 100, r.top + (m.pos[j][1] * r.height) / 100]);
    }
    return P;
  };
  let g0 = 0;
  const trouve = () => M().got.length > g0;
  TJ.ajouter("mots", {
    ecran: () => {
      if (cur !== "mots" || !M()) return !1;
      if (!TJ.vu("mots") && st.get(ckey("mots") + ":0", !1)) return (st.set("tj:mots", 1), !1);
      return !0;
    },
    garde: () => cur === "mots" && !!q("#whl"),
    etapes: [
      {
        sel: "#rw",
        t: "Bienvenue dans le <b>Jeu de mots</b> ! Retrouve tous les mots cachés dans cette grille.",
      },
      {
        sel: ".pg-mots",
        pre: () => (g0 = M().got.length),
        trajet: chemin,
        until: trouve,
        t: "Glisse ton doigt de lettre en lettre comme la main, puis <b>lâche</b>.",
        pc: "Glisse la souris de lettre en lettre comme la main, puis <b>lâche</b>. Ou écris le mot au clavier, puis Entrée.",
      },
      {
        sel: "#rw",
        t: "Le mot se range dans la grille. Un mot en plus, hors de la grille, te donne une <b>bulle</b> 🫧.",
      },
      {
        sel: ".shf",
        t: "Bloqué ? <b>Mélange</b> les lettres pour voir d’autres mots.",
      },
      {
        sel: ".pg-mots",
        skip: () => !chemin(),
        pre: () => (g0 = M().got.length),
        trajet: chemin,
        until: trouve,
        t: "À toi : trouve encore un mot !",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "L’<b>ampoule</b> révèle une lettre d’un mot.",
      },
      { t: "Trouve tous les mots. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
