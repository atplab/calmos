/* Tutoriel de Relie les points (voir shared/ui/guide.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const fini = (k) => k >= 0 && !!q("#fp" + k) && q("#fp" + k).classList.contains("ok");
  let k = -1;
  // le plus court des fils pas encore reliés (au moins 3 cases, pour montrer un vrai trajet)
  const choisir = () => {
    const s = flSol(),
      L = s ? s.S.map((p, i) => [p.length < 3 ? 99 : p.length, i]).filter((x) => !fini(x[1])).sort((a, b) => a[0] - b[0]) : [];
    k = L.length ? L[0][1] : -1;
    return k < 0;
  };
  const chemin = () => {
    const s = flSol(),
      r = q("#flv").getBoundingClientRect(),
      f = r.width / (s.n + 0.12);
    return s.S[k].map((e) => [r.left + ((e % s.n) + 0.56) * f, r.top + (((e / s.n) | 0) + 0.56) * f]);
  };
  const etape = (t, plus) => ({ t, saute: choisir, trajet: chemin, jusqua: () => fini(k), ...plus });
  TJ.ajouter("flow", {
    ecran: () => cur === "flow" && playing && !!q("#flv .fld"),
    garde: () => cur === "flow" && !!q("#flv"),
    evite: ".flw",
    etapes: [etape("Relie les deux points <b>de la même couleur</b>."), etape("Encore un ! Les fils <b>ne se croisent jamais</b>.", { apres: 4500 })],
    fin: "Relie tout, et remplis <b>toutes les cases</b> !",
    aides: [{ id: "indice", si: (r) => r > 12, t: "L’<b>ampoule</b> trace un fil pour toi.", sel: ".hintb" }],
  });
})();
