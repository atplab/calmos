/* Tutoriel de l’Attaque marine (voir shared/ui/guide.js) : la partie attend le premier geste */
(() => {
  const q = (s) => document.querySelector(s);
  const Z = () => (window.ZGTU && ZGTU()) || null;
  const zeni = () => {
    const t = Z(),
      r = q("#zgc").getBoundingClientRect();
    return [r.left + (t.S.z.x * r.width) / t.W, r.top + (t.ZY * r.height) / t.H];
  };
  let x0 = 0;
  TJ.ajouter("garde", {
    ecran: () => cur === "garde" && !!q("#zgc") && !!Z() && Z().S.state === "ready",
    garde: () => cur === "garde" && !!q("#zgc") && !!Z(),
    evite: () => {
      const r = q("#zgc").getBoundingClientRect();
      return [{ left: r.left, width: r.width, top: r.top, height: r.height * 0.45 }];
    },
    etapes: [
      {
        t: "Glisse : je nage et je <b>tire tout seul</b>.",
        pc: "Bouge la souris : je te suis et je <b>tire tout seul</b>.",
        avant: () => (x0 = Z().S.z.x),
        trajet: () => {
          const a = zeni(),
            d = a[0] > innerWidth / 2 ? -80 : 80;
          return [a, [a[0] + d, a[1]], a];
        },
        jusqua: () => Math.abs(Z().S.z.x - x0) > 40,
      },
    ],
    fin: "Attrape les <b>bonus</b>, et cache-toi derrière les coraux !",
  });
})();
