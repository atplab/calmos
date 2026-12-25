/* Tutoriel du Coloriage (voir shared/ui/guide.js) : dessins à numéros (écran .cds, état CD) */
(() => {
  const q = (s) => document.querySelector(s);
  const reste = () => (CD.f ? CD.f.filter((e) => !e).length : 0);
  let r = -1, // zone à colorier
    c = 0;
  const pt = (k) => {
    const R = CD.M.R[k],
      b = CD.cv.getBoundingClientRect();
    return [b.left + CD.ox + R.lx * CD.z, b.top + CD.oy + R.ly * CD.z];
  };
  // la plus grande zone de la couleur choisie, bien visible dans le cadre
  const zone = () => {
    r = -1;
    if (!CD.M || reste() < 2) return;
    const b = CD.cv.getBoundingClientRect();
    let m = 0;
    CD.M.R.forEach((R, k) => {
      if (CD.f[k] || R.c !== CD.sel || !R.lx) return;
      const [x, y] = pt(k);
      if (x < b.left + 24 || x > b.right - 24 || y < b.top + 24 || y > b.bottom - 24) return;
      R.fs > m && ((m = R.fs), (r = k));
    });
  };
  TJ.ajouter("colorie", {
    ecran: () => cur === "colorie" && !!q(".cds #cdc") && !!CD.M && !CD.ok && reste() > 1,
    garde: () => cur === "colorie" && !!q("#cdc"),
    evite: ["#cdpal"],
    etapes: [
      {
        t: "Choisis une <b>couleur</b>.",
        // une autre couleur que celle déjà choisie, pour montrer la palette
        saute: () => {
          const L = [...q("#cdpal").querySelectorAll(".cdsw")].map((e) => +e.dataset.v).filter((v) => cdLeft(v));
          c = L.find((v) => v === CD.sel + 1) || L.find((v) => v !== CD.sel) || 0;
          return !c;
        },
        avant: () => q(`.cdsw[data-v="${c}"]`).scrollIntoView({ inline: "center", block: "nearest" }),
        cible: () => GUIDE.milieu(`.cdsw[data-v="${c}"]`),
        jusqua: () => CD.sel === c,
      },
      { t: "Touche une zone <b>hachurée</b> : elle se colorie !", saute: () => (zone(), r < 0), cible: () => pt(r), jusqua: () => CD.ok || !!CD.f[r] || (CD.M.R[r].c !== CD.sel && (zone(), !1)) },
    ],
    fin: "Colorie tout le dessin, <b>sans te presser</b>.",
    aides: [
      { id: "zoom", si: (s, d) => d > 6 && s > 3, t: "Petites zones ? <b>Pince</b> pour zoomer, ou touche +.", pc: "Petites zones ? La <b>molette</b> zoome.", sel: '.cdz [data-v="1"]' },
      { id: "indice", si: (s) => s > 18, t: "L’<b>ampoule</b> montre une zone qui t’échappe.", sel: ".hintb" },
    ],
  });
})();
