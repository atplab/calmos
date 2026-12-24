/* Tutoriel de Déménagement (voir shared/ui/tutoriels-jeux.js) : ouvrir un carton, ranger l’objet du dessus */
(() => {
  const q = (s) => document.querySelector(s);
  const D = () => (window.DMTU && DMTU()) || null;
  const centre = (e) => {
    const r = e.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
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
    return centre(e);
  };
  let b = -1,
    o = "",
    porte = 0;
  const carton = () =>
    point(q(`.dmbx[data-bx="${b}"]`), (t) => {
      const c = t.closest(".dmbx");
      return !!c && +c.dataset.bx === b;
    });
  const objet = () =>
    point(q(`.dmbx[data-bx="${b}"] .dmtop`), (t) => {
      const c = t.closest(".dmbx.op");
      return !!c && +c.dataset.bx === b;
    });
  // carton choisi : de préférence un dont l’objet du dessus se range à découvert
  const choisir = () => {
    const d = D();
    b = -1;
    if (!d || d.reste < 3 || !d.boites.length) return;
    b = d.boites[0];
  };
  // objet suivant à ranger : celui du dessus du carton ouvert, s’il a une place à l’écran
  const suivant = () => {
    const d = D();
    o = (d && d.reste > 1 && b >= 0 && d.dessus(b)) || "";
    if (o && !d.lieu(o)) o = "";
    return !o;
  };
  // n = 1 : deuxième objet, choisi au moment de l’étape
  const ouvrir = (t, n) => ({
    sel: "#dmw",
    skip: () => {
      if (n && suivant()) return !0;
      const d = D();
      return !o || !d.lieu(o) || !d.lieu(o).ferme;
    },
    pre() {
      porte = 1;
      this.t = t.replace("%", D().lieu(o).tiroir ? "le <b>tiroir</b>" : "la <b>porte</b>");
    },
    geste: "toucher",
    // un point de la porte que rien ne cache (un carton posé devant, par exemple)
    cible: () => {
      const d = D(),
        l = d && o && d.lieu(o);
      if (!l || !l.ferme) return null;
      const P = l.portes.map(d.ecran).filter(Boolean),
        v = P.find((p) => {
          const e = document.elementFromPoint(p[0], p[1]);
          return e && e.matches(`.dmd[data-c="${l.c}"]`);
        });
      return v || P[0];
    },
    until: () => {
      const d = D(),
        l = d && o && d.lieu(o);
      return !l || !l.ferme;
    },
    t,
  });
  const ranger = (t) => ({
    sel: "#dmw",
    skip: () => !o || !D().lieu(o) || !D().lieu(o).pt,
    pre() {
      this.t = t.replace("%", D().nom(o));
    },
    trajet: () => {
      const d = D(),
        l = d && o && d.lieu(o),
        a = objet();
      if (!l || !l.pt || !a) return null;
      const z = d.ecran(l.pt);
      return z && [a, [(a[0] + z[0]) / 2, Math.min(a[1], z[1]) - 30], z];
    },
    until: () => !D() || D().range(o),
    t,
  });
  TJ.ajouter("demenage", {
    ecran: () => cur === "demenage" && playing && !!q("#dmr") && !q("#dmo") && !q("#mar") && !!D() && D().reste > 2,
    garde: () => cur === "demenage" && !!q("#dmr"),
    etapes: [
      {
        sel: "#dmw",
        t: "Bienvenue dans <b>Déménagement</b> ! Sors les objets des cartons et range chacun <b>à sa place</b>.",
      },
      {
        sel: "#dmw",
        skip: () => (choisir(), b < 0),
        geste: "toucher",
        cible: carton,
        until: () => !D() || D().ouvert(b),
        t: "Touche un <b>carton</b> pour l’ouvrir.",
      },
      { skip: suivant, sel: "#dmw", wait: 700, t: "Les objets sortent un à un : on prend toujours <b>celui du dessus</b>." },
      ouvrir("Il se range dedans : touche % pour l’ouvrir."),
      ranger("Glisse « % » jusqu’à sa place, comme la main."),
      {
        sel: "#dmw",
        skip: () => !o || !D().range(o),
        t: "Bien rangé ! À la fin, un objet mal placé devient <b>rouge</b> : il suffit de le déplacer.",
      },
      ouvrir("Celui-ci va dedans : ouvre d’abord %.", 1),
      ranger("À toi : range « % »."),
      {
        sel: "#dmw",
        skip: () => porte,
        t: "Les <b>portes</b> et les <b>tiroirs</b> s’ouvrent : touche-les avant d’y glisser un objet.",
      },
      { sel: ".dmbt", t: "Avec <b>+</b> et <b>−</b> (ou en pinçant), zoome sur les petits coins." },
      { sel: ".hintb", skip: () => !q(".hintb"), t: "Pas sûr ? L’<b>ampoule</b> montre où va l’objet." },
      { t: "Range toute la pièce, à ton rythme. Bonne détente 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
