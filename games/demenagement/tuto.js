/* Tutoriel de Déménagement (voir shared/ui/guide.js) : ouvrir un carton, ranger l’objet du dessus */
(() => {
  const q = (s) => document.querySelector(s);
  const D = () => (window.DMTU && DMTU()) || null;
  // point de l’écran qui touche vraiment l’élément (le centre peut tomber sur un carton voisin)
  const point = (e, ok) => {
    if (!e) return null;
    const r = e.getBoundingClientRect();
    for (const [a, b] of [[0.5, 0.5], [0.5, 0.35], [0.5, 0.65], [0.35, 0.5], [0.65, 0.5], [0.5, 0.2], [0.5, 0.8]]) {
      const x = r.left + r.width * a,
        y = r.top + r.height * b,
        t = document.elementFromPoint(x, y);
      if (t && ok(t)) return [x, y];
    }
    return GUIDE.milieu(e);
  };
  let b = -1,
    o = "",
    t0 = 0;
  const boite = (sel) => (t) => {
      const c = t.closest(sel);
      return !!c && +c.dataset.bx === b;
    },
    carton = () => point(q(`.dmbx[data-bx="${b}"]`), boite(".dmbx")),
    objet = () => point(q(`.dmbx[data-bx="${b}"] .dmtop`), boite(".dmbx.op"));
  // objet à ranger : celui du dessus du carton ouvert, s’il a une place à l’écran
  const suivant = () => {
    const d = D();
    o = (d.reste > 1 && b >= 0 && d.dessus(b)) || "";
    if (o && !d.lieu(o)) o = "";
    return !o;
  };
  // une porte ou un tiroir : un point que rien ne cache
  const porte = () => {
    const d = D(),
      l = d.lieu(o);
    if (!l || !l.ferme) return null;
    const P = l.portes.map(d.ecran).filter(Boolean);
    return (
      P.find((p) => {
        const e = document.elementFromPoint(p[0], p[1]);
        return e && e.matches(`.dmd[data-c="${l.c}"]`);
      }) || P[0]
    );
  };
  TJ.ajouter("demenage", {
    ecran: () => cur === "demenage" && playing && !!q("#dmr") && !q("#dmo") && !q("#mar") && !!D() && D().reste > 2,
    garde: () => cur === "demenage" && !!q("#dmr") && !!D(),
    etapes: [
      {
        t: "Touche un <b>carton</b> pour l’ouvrir.",
        saute: () => {
          const d = D();
          b = d.reste < 3 || !d.boites.length ? -1 : d.boites[0];
          return b < 0;
        },
        cible: carton,
        jusqua: () => D().ouvert(b),
      },
      {
        quand: () => (t0 = t0 || Date.now()) && Date.now() - t0 > 700,
        saute: () => ((t0 = 0), !1),
        avant: suivant,
        // d’abord ouvrir la porte ou le tiroir s’il le faut, puis glisser l’objet
        t: () => {
          const l = o && D().lieu(o);
          return l && l.ferme ? (l.tiroir ? "Il va là-dedans : ouvre <b>le tiroir</b>." : "Il va là-dedans : ouvre <b>la porte</b>.") : "Glisse-le <b>à sa place</b>.";
        },
        trajet: () => {
          const d = D(),
            l = o && d.lieu(o);
          if (!l) return null;
          if (l.ferme) return [porte()];
          const a = objet(),
            z = l.pt && d.ecran(l.pt);
          return a && z ? [a, [(a[0] + z[0]) / 2, Math.min(a[1], z[1]) - 30], z] : null;
        },
        jusqua: () => !o || D().range(o),
      },
    ],
    fin: "Range toute la pièce, <b>à ton rythme</b>.",
    aides: [
      { id: "porte", si: (r) => { const d = D(), x = b >= 0 && d.dessus(b), l = x && d.lieu(x); return r > 4 && !!l && !!l.ferme && ((o = x), 1); }, t: "Les <b>portes</b> et les <b>tiroirs</b> s’ouvrent.", trajet: () => [porte()] },
      { id: "indice", si: (r) => r > 14, t: "L’<b>ampoule</b> montre où va l’objet.", sel: ".hintb" },
      { id: "zoom", si: (r, d) => d > 30 && r > 4, t: "<b>Pince</b> pour voir les petits coins de près.", pc: "Ces boutons <b>zooment</b> sur les petits coins.", sel: ".dmbt" },
    ],
  });
})();
