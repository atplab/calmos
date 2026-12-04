/* Tutoriel du Nonogramme (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s),
    qa = (s) => [...document.querySelectorAll(s)];
  const taille = () => {
    const c = qa("#nng .nnc"),
      W = new Set(qa("#nng .nnk").map((b) => [...b.classList].find((x) => /^nk\d/.test(x))).filter(Boolean)).size;
    return { W, H: W ? c.length / W : 0 };
  };
  const ch = (k) => qa("#nng ." + k).map((b) => +b.textContent || 0).filter(Boolean);
  const juste = (k) => {
    const L = qa("#nng ." + k);
    return L.length > 0 && L.every((b) => b.classList.contains("ok"));
  };
  // une ligne (r) ou colonne (c) d'un seul bloc qui la remplit en entier : sûre à 100 %
  const pleine = (t) => {
    const { W, H } = taille(),
      n = t === "r" ? H : W,
      m = t === "r" ? W : H;
    for (let i = 0; i < n; i++) {
      const k = (t === "r" ? "nr" : "nk") + i,
        c = ch(k);
      if (c.length === 1 && c[0] === m && !juste(k)) return i;
    }
    return -1;
  };
  const centre = (i) => {
    const r = q(`#nng .nnc[data-i="${i}"]`).getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  let y = -1,
    x = -1;
  TJ.ajouter("nono", {
    ecran: () => cur === "nono" && playing && !!q("#nng .nnc"),
    garde: () => cur === "nono" && !!q("#nng"),
    etapes: [
      {
        sel: "#nng",
        t: "Bienvenue dans le <b>Nonogramme</b> ! Une image se cache dans cette grille.",
      },
      {
        skip: () => (y = pleine("r")) < 0,
        pre() {
          this.sel = `#nng .nr${y}:not(:empty)`;
          this.t = `Les chiffres disent combien de cases colorier. Ici, <b>${ch("nr" + y)[0]}</b> : toute la ligne est pleine !`;
        },
        t: "",
      },
      {
        skip: () => y < 0,
        sel: "#nng",
        trajet: () => {
          const { W } = taille();
          return [centre(y * W), centre(y * W + W - 1)];
        },
        until: () => juste("nr" + y),
        t: "Glisse le doigt sur toute la ligne, comme la main.",
      },
      {
        skip: () => y < 0,
        pre() {
          this.sel = `#nng .nr${y}:not(:empty)`;
        },
        t: "Bravo ! Une ligne juste : son chiffre <b>pâlit</b>.",
      },
      {
        skip: () => (x = pleine("c")) < 0,
        sel: "#nng",
        trajet: () => {
          const { W, H } = taille();
          return [centre(x), centre((H - 1) * W + x)];
        },
        until: () => juste("nk" + x),
        pre() {
          this.t = `Pareil pour les colonnes : celle-ci dit <b>${ch("nk" + x)[0]}</b>. Remplis-la.`;
        },
        t: "",
      },
      {
        sel: "#nnp .nnx",
        t: "Le <b>×</b> sert à marquer les cases qui restent <b>vides</b>. Choisis-le, puis touche les cases.",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Bloqué ? L’<b>ampoule</b> révèle une ligne.",
      },
      { t: "Fais apparaître l’image ! Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
