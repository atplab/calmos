/* Tutoriel du Mot du jour (voir shared/ui/guide.js) : Zeni souffle un premier mot, touche par touche */
(() => {
  const q = (s) => document.querySelector(s);
  let W = "";
  TJ.ajouter("wordle", {
    ecran: () => {
      if (cur !== "wordle" || !q("#wdk .wk")) return !1;
      // déjà joué aujourd’hui sans tutoriel : noté comme vu (« Revoir le tutoriel » met -1, attendra le mot de demain)
      if (wdRead().g.length) return (st.get("tj:wordle", 0) === 0 && st.set("tj:wordle", 1), !1);
      return !wdBuf;
    },
    garde: () => cur === "wordle" && !!q("#wdg"),
    evite: ["#wdk", "#wdg"],
    etapes: [
      {
        avant() {
          W = LGD("WDTU", ["NEIGE", "CARTE", "SALON"]).find((w) => w !== wKey(wdRead().d));
          this.t = T("Un mot de <b>5 lettres</b> à deviner. Essaie avec <b>{mot}</b> !", { mot: W });
        },
        cible: () => GUIDE.milieu(W.startsWith(wdBuf) ? '#wdk .kk[data-v="' + W[wdBuf.length] + '"]' : '#wdk [data-a="wdb"]'),
        jusqua: () => wdRead().g.length > 0 && !wdLock,
      },
      { t: "<b>Vert</b> : bien placée. <b>Jaune</b> : ailleurs dans le mot.", halo: "#wdg .wr", duree: 9000 },
    ],
    fin: "Un nouveau mot t’attend <b>chaque jour</b>.",
  });
})();
