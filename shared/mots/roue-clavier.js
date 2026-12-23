// Roue de lettres au clavier (jeu de mots, anagrammes) : on tape le mot, Entrée le propose, Retour arrière enlève la
// dernière lettre, Espace mélange. o = { lettres, mot: () => indices choisis, changer(indices), proposer() }.
function roueClavier(roue, o) {
  const stop = Input.sur(
    ["saisir", "effacer", "valider", "sauter"],
    (a, i) => {
      if (!roue.isConnected) return stop();
      if (i.evt.ctrlKey || i.evt.metaKey || i.evt.altKey || /^(INPUT|TEXTAREA)$/.test(i.evt.target.tagName)) return;
      if (document.querySelector("[aria-modal=true],.tuo,#tuo,.sfr")) return;
      const m = o.mot().slice();
      if (a === "saisir") {
        const l = i.touche.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase(),
          k = [...o.lettres].findIndex((x, j) => x === l && !m.includes(j));
        if (k < 0) return;
        (m.push(k), o.changer(m));
      } else if (a === "effacer") m.length && (m.pop(), o.changer(m));
      else if (a === "valider") m.length && o.proposer();
      else act.shuf && act.shuf();
      i.evt.preventDefault();
    },
    { sources: ["clavier"], actif: () => roue.isConnected },
  );
}
