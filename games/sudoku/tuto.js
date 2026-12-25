/* Tutoriel du Sudoku (voir shared/ui/guide.js) : la ligne, la colonne ou le carré où il ne manque qu'un chiffre */
(() => {
  const q = (s) => document.querySelector(s),
    cases = () => [...document.querySelectorAll(".sd[role=grid] .sd-c")],
    val = (e) => +(e.firstChild && e.firstChild.nodeType === 3 ? e.textContent : 0) || 0,
    U = [];
  for (let i = 0; i < 9; i++) {
    U.push(["ligne", [...Array(9).keys()].map((j) => i * 9 + j)]);
    U.push(["colonne", [...Array(9).keys()].map((j) => j * 9 + i)]);
    U.push(["carre", [...Array(9).keys()].map((j) => (((i / 3) | 0) * 3 + ((j / 3) | 0)) * 9 + (i % 3) * 3 + (j % 3))]);
  }
  let c = -1,
    d = 0,
    u = null,
    n0 = 0;
  const choisir = () => {
    const v = cases().map(val);
    c = -1;
    u = U.map((x) => [...x, x[1].filter((i) => !v[i])])
      .filter((x) => x[2].length)
      .sort((a, b) => a[2].length - b[2].length || (a[0] === "colonne") - (b[0] === "colonne"))[0];
    if (!u) return !0;
    const sol = sdkSolve(cases().map((e, i) => (e.classList.contains("gv") ? v[i] : 0)), 2).sol;
    if (!sol) return !0;
    c = u[2][0];
    d = sol[c];
    return !1;
  };
  const cel = () => q(`.sd-c[data-v="${c}"]`),
    cadre = () => {
      const L = cases(),
        a = L[u[1][0]].getBoundingClientRect(),
        b = L[u[1][8]].getBoundingClientRect();
      return [{ left: a.left, top: a.top, width: b.right - a.left, height: b.bottom - a.top, rx: 9 }];
    };
  /* phrases entières (et non assemblées), pour qu'elles se traduisent */
  const UN = { ligne: "Il manque <b>un chiffre</b> dans cette ligne : touche la case.", colonne: "Il manque <b>un chiffre</b> dans cette colonne : touche la case.", carre: "Il manque <b>un chiffre</b> dans ce carré : touche la case." };
  TJ.ajouter("sudoku", {
    ecran: () => cur === "sudoku" && playing && !!q(".sd[role=grid] .sd-c"),
    garde: () => cur === "sudoku" && !!q(".sd[role=grid]"),
    evite: [".sdnp", ".sd[role=grid]"],
    etapes: [
      { saute: choisir, avant() { this.t = u[2].length === 1 ? UN[u[0]] : "Touche cette <b>case vide</b>."; }, halo: cadre, cible: () => GUIDE.milieu(cel()), jusqua: () => cel().classList.contains("sel") },
      { saute: () => c < 0, avant() { this.t = T(u[2].length === 1 ? "De 1 à 9, il ne manque que le <b>{n}</b>." : "Ici, seul le <b>{n}</b> convient.", { n: d }); }, halo: cadre, cible: () => GUIDE.milieu(`.sdnp .sdd[data-v="${d}"]`), jusqua: () => cel().textContent.trim() === String(d) },
      { avant: () => (choisir(), (n0 = cases().filter(val).length)), apres: 9000, cible: () => (c < 0 ? null : cel().classList.contains("sel") ? GUIDE.milieu(`.sdnp .sdd[data-v="${d}"]`) : GUIDE.milieu(cel())), t: "Pareil pour chaque <b>ligne</b>, <b>colonne</b> et <b>carré</b>. À toi !", jusqua: () => cases().filter(val).length > n0 },
    ],
    fin: "C’est tout ce qu’il faut savoir. <b>Bonne partie</b> !",
    aides: [
      { id: "notes", si: (r) => r > 12, t: "Pas sûr ? Note-le <b>en petit</b>.", sel: ".sdnt" },
      { id: "indice", si: (r) => r > 18, t: "L’<b>ampoule</b> remplit une case.", sel: ".hintb" },
    ],
  });
})();
