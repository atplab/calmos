/* Tutoriel du Labyrinthe (voir shared/ui/guide.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const cerf = () => {
    try {
      return !daily && isX("maze", lv);
    } catch (e) {
      return !1;
    }
  };
  // case du renard = dernier point du sentier tracé
  const ici = () => {
    const p = ((q("#mzt") || {}).getAttribute && q("#mzt").getAttribute("points")) || "",
      z = p.trim().split(" ").pop().split(",").map(Number);
    return z.length === 2 && !isNaN(z[0]) ? ((z[1] - 5) / 10) * M.W + (z[0] - 5) / 10 : M.s;
  };
  let M = null,
    P = [],
    n = 0;
  const preparer = () => {
    M = mzBuild(lv);
    const s = ici();
    P = [s, ...(mzPath(M, s, M.e, M.W * M.H) || [])];
    // jusqu'au deuxième virage, 3 à 8 cases
    let v = 0;
    n = Math.min(P.length - 1, 8);
    for (let i = 2; i < P.length && i <= 8; i++)
      if (P[i] - P[i - 1] !== P[i - 1] - P[i - 2] && ++v === 2) {
        n = Math.max(3, i - 1);
        break;
      }
    n = Math.min(n, P.length - 1);
    return n < 1;
  };
  const ecr = (c) => {
    const r = q("#mzb").getBoundingClientRect(),
      f = r.width / (10 * M.W);
    return [r.left + ((c % M.W) * 10 + 5) * f, r.top + (((c / M.W) | 0) * 10 + 5) * f];
  };
  TJ.ajouter("maze", {
    ecran: () => cur === "maze" && playing && !!q("#mzb #mzf"),
    garde: () => cur === "maze" && !!q("#mzb"),
    evite: ["#mzb", ".mz-k"],
    etapes: [
      {
        t: () => (cerf() ? "Glisse le long du sentier : <b>le cerf</b> te suit." : "Glisse le long du sentier : <b>le renard</b> te suit."),
        saute: preparer,
        trajet: () => P.slice(Math.max(0, P.indexOf(ici())), n + 1).map(ecr),
        jusqua: () => P.indexOf(ici()) >= n,
      },
    ],
    fin: () => (cerf() ? "Ramène-le au pôle Nord, <b>l’étoile</b> !" : "Ramène-le à son terrier, <b>la porte dorée</b> !"),
    aides: [
      { id: "fleches", si: (r) => r > 7 && !!GUIDE.vis(".mz-k"), t: "Ces <b>flèches</b> marchent aussi.", sel: ".mz-k" },
      { id: "indice", si: (r) => r > 13, t: "Perdu ? L’<b>ampoule</b> éclaire le chemin.", sel: ".hintb" },
    ],
  });
})();
