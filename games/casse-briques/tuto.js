/* Tutoriel du Casse-briques (voir shared/ui/guide.js) : un filet rattrape la balle tant qu’on apprend, rien à perdre */
(() => {
  const q = (s) => document.querySelector(s);
  const B = () => window.__BKDBG;
  // la raquette à l’écran, puis des décalages en px
  const va = (...x) => () => {
    const p = B().pad(),
      r = q("#bkcv").getBoundingClientRect(),
      a = r.left + p.x * p.P,
      y = r.top + 546 * p.P;
    return x.map((d) => [Math.max(30, Math.min(innerWidth - 30, a + d)), y]);
  };
  let x0 = 0;
  TJ.ajouter("brick", {
    ecran: () => cur === "brick" && !!q("#bkcv") && !!B() && B().st().state === "aim",
    garde: () => cur === "brick" && !!q("#bkcv"),
    evite: () => {
      const r = q("#bkcv").getBoundingClientRect();
      return [{ left: r.left, width: r.width, top: r.top + r.height * 0.6, height: r.height * 0.4 }];
    },
    pendant: () => B().filet(),
    etapes: [
      { t: "Glisse pour <b>viser</b>, puis lâche.", pc: "Vise avec la souris, puis <b>clique</b>.", trajet: va(0, 76), jusqua: () => B().st().state !== "aim" },
      { t: "La raquette <b>suit ton doigt</b>.", pc: "La raquette <b>suit ta souris</b>.", trajet: va(0, -80, 80), avant: () => (x0 = B().pad().x), jusqua: () => Math.abs(B().pad().x - x0) > 46, apres: 250 },
    ],
    fin: "Garde la balle en l’air, et attrape les <b>bonus</b> !",
    aides: [{ id: "indice", si: (r, d) => d > 45 && B().st().state === "aim", t: "L’<b>ampoule</b> te donne un coup de pouce.", sel: ".hintb" }],
  });
})();
