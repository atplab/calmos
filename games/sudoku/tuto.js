/* Tutoriel du Sudoku (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const cases = () => [...document.querySelectorAll(".sd[role=grid] .sd-c")];
  const bloc = (i) => 3 * ((i / 27) | 0) + (((i % 9) / 3) | 0);
  let c = -1,
    d = 0,
    seul = !1;
  // case à remplir : la case vide qui a le moins de chiffres possibles ; chiffre = solution des chiffres donnés
  const choisir = () => {
    const C = cases(),
      v = C.map((e) => +(e.firstChild && e.firstChild.nodeType === 3 ? e.textContent : 0) || 0),
      g = C.map((e, i) => (e.classList.contains("gv") ? v[i] : 0));
    let sol = null;
    try {
      sol = sdkSolve(g, 2).sol;
    } catch (e) {}
    c = -1;
    let m = 10;
    v.forEach((x, i) => {
      if (x || !sol) return;
      const u = new Set();
      v.forEach((y, j) => {
        y && (((j / 9) | 0) === ((i / 9) | 0) || j % 9 === i % 9 || bloc(j) === bloc(i)) && u.add(y);
      });
      9 - u.size < m && ((m = 9 - u.size), (c = i));
    });
    d = c >= 0 ? sol[c] : 0;
    seul = m === 1;
  };
  const cel = () => q(`.sd-c[data-v="${c}"]`);
  TJ.ajouter("sudoku", {
    ecran: () => cur === "sudoku" && playing && !!q(".sd[role=grid] .sd-c"),
    garde: () => cur === "sudoku" && !!q(".sd[role=grid]"),
    etapes: [
      {
        sel: ".sd[role=grid]",
        t: "Bienvenue dans le <b>Sudoku</b> ! Chaque ligne, colonne et carré de 3×3 doit avoir les chiffres de <b>1 à 9</b>, une seule fois.",
      },
      {
        skip: () => (choisir(), c < 0),
        pre() {
          this.sel = `.sd-c[data-v="${c}"]`;
        },
        geste: "toucher",
        until: () => !!cel() && cel().classList.contains("sel"),
        t: "Touche cette case vide.",
      },
      {
        skip: () => c < 0,
        pre() {
          this.sel = `.sdnp .sdd[data-v="${d}"]`;
          this.t = seul
            ? `Sa ligne, sa colonne et son carré ont déjà tous les autres chiffres : seul le <b>${d}</b> va ici. Touche-le.`
            : `Ici, c’est le <b>${d}</b> : touche-le.`;
        },
        geste: "toucher",
        noblur: 1,
        until: () => !!cel() && cel().textContent.trim() === String(d),
        t: "",
      },
      {
        sel: ".sdnt",
        t: "Pas sûr ? Active les <b>Notes</b> ✎ pour écrire des petits chiffres d’aide.",
      },
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Bloqué ? L’<b>ampoule</b> remplit une case pour toi.",
      },
      {
        pre() {
          this.t = q(".sd.sdnb")
            ? "À toi de remplir toute la grille. Bonne partie 🌿"
            : "Remplis toute la grille : une <b>image</b> va apparaître ✨";
        },
        t: "",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
