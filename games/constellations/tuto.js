/* Tutoriel de Constellations (voir shared/ui/guide.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const M = () => (window.M3TU && M3TU()) || null;
  let c = null,
    n0 = 0;
  // du centre d'une pièce vers le centre de sa voisine
  const chemin = () => {
    const m = M();
    if (m.occ) return null;
    if (!m.p[c[0]] || !m.p[c[1]] || !m.p[c[0]].el.isConnected) c = m.coup() || c;
    return [GUIDE.milieu(m.p[c[0]].el), GUIDE.milieu(m.p[c[1]].el)];
  };
  const coup = (t, plus) => ({ t, quand: () => !M().occ, saute: () => !M().occ && !M().coup(), avant: () => ((c = M().coup()), (n0 = M().n)), trajet: chemin, jusqua: () => M().n > n0 && !M().occ, ...plus });
  TJ.ajouter("match3", {
    ecran: () => cur === "match3" && !!q("#m3b .m3t") && !!M() && !M().occ,
    garde: () => cur === "match3" && !!q("#m3b") && !!M(),
    evite: ["#m3b", "#m3go"],
    etapes: [coup("Échange ces deux pièces : <b>3 pareilles</b> s’envolent !"), coup("À toi : aligne-en <b>3 autres</b>.", { apres: 5000 })],
    fin: "Remplis tes <b>objectifs</b>, en haut. Bonne partie !",
    aides: [
      { id: "special", si: (r, d) => d > 10 && r > 3, t: "Aligne-en <b>4 ou plus</b> : tu gagnes une pièce spéciale !" },
      { id: "indice", si: (r) => r > 14, t: "L’<b>ampoule</b> te montre un coup.", sel: ".hintb" },
    ],
  });
})();
