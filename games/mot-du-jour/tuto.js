/* Tutoriel du Mot du jour (voir shared/ui/tutoriels-jeux.js) : la main tape un premier mot, touche par touche */
(() => {
  const q = (s) => document.querySelector(s);
  let W = "";
  const centre = (b) => {
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const touche = () =>
    W.startsWith(wdBuf)
      ? centre(q('#wdk .kk[data-v="' + W[wdBuf.length] + '"]'))
      : centre(q('#wdk [data-a="wdb"]'));
  TJ.ajouter("wordle", {
    ecran: () => {
      if (cur !== "wordle" || !q("#wdk .wk")) return !1;
      // déjà joué aujourd’hui sans tutoriel : noté comme vu (« Revoir le tutoriel » met -1, attendra le mot de demain)
      if (wdRead().g.length) return (st.get("tj:wordle", 0) === 0 && st.set("tj:wordle", 1), !1);
      return !wdBuf;
    },
    garde: () => cur === "wordle" && !!q("#wdg"),
    etapes: [
      { sel: "#wdg", t: "Bienvenue dans le <b>Mot du jour</b> ! Devine le mot de <b>5 lettres</b> en 6 essais." },
      {
        sel: "#wdk",
        pre: () => (W = LGD("WDTU", ["NEIGE", "CARTE", "SALON"]).find((w) => w !== wKey(wdRead().d))),
        geste: "toucher",
        cible: touche,
        until: () => wdRead().g.length > 0 && !wdLock,
        t: "Tape un premier mot avec la main : la 5ᵉ lettre le <b>valide</b> tout seul.",
      },
      {
        sel: "#wdg .wr",
        t: "<b>Vert</b> : bonne lettre, bonne place. <b>Jaune</b> : elle est ailleurs. <b>Gris</b> : pas dans le mot.",
      },
      { sel: "#wdk", t: "Le clavier se colore aussi. Chaque lettre bien placée rapporte des <b>bulles</b> 🫧." },
      { t: "Un nouveau mot t’attend chaque jour. À toi de jouer 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
