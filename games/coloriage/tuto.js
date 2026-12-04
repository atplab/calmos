/* Tutoriel du Coloriage (voir shared/ui/tutoriels-jeux.js) : dessins à numéros (écran .cds, état CD) */
(() => {
  const q = (s) => document.querySelector(s);
  const reste = () => (CD.f ? CD.f.filter((e) => !e).length : 0);
  // zone à colorier : la plus grande zone de la couleur choisie, bien visible dans le cadre
  let r = -1,
    c = 0,
    z0 = 0,
    o0 = null;
  const pt = (k) => {
    const R = CD.M.R[k],
      b = CD.cv.getBoundingClientRect();
    return [b.left + CD.ox + R.lx * CD.z, b.top + CD.oy + R.ly * CD.z];
  };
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
  const colorier = (t) => ({
    sel: "#cdw",
    skip: () => (zone(), r < 0),
    geste: "toucher",
    cible: () => (r >= 0 && CD.cv ? pt(r) : null),
    until: () => !CD.M || CD.ok || CD.f[r],
    t,
  });
  TJ.ajouter("colorie", {
    ecran: () => cur === "colorie" && !!q(".cds #cdc") && !!CD.M && !CD.ok && reste() > 1,
    garde: () => cur === "colorie" && !!q("#cdc"),
    etapes: [
      {
        sel: "#cdw",
        t: "Bienvenue dans le <b>Coloriage</b> ! Chaque zone porte un <b>numéro</b> : celui de sa couleur.",
      },
      {
        // une autre couleur que celle déjà choisie, pour montrer la palette
        skip: () => {
          const L = [...q("#cdpal").querySelectorAll(".cdsw")].map((e) => +e.dataset.v).filter((v) => cdLeft(v));
          c = L.find((v) => v === CD.sel + 1) || L.find((v) => v !== CD.sel) || 0;
          return !c;
        },
        pre() {
          this.sel = `.cdsw[data-v="${c}"]`;
          const b = q(this.sel);
          b && b.scrollIntoView({ inline: "center", block: "nearest" });
        },
        geste: "toucher",
        until: () => CD.sel === c,
        t: "Touche une <b>couleur</b> de la palette.",
      },
      {
        sel: "#cdw",
        t: "Ses zones sont maintenant <b>hachurées</b>, et leurs numéros en gras.",
      },
      colorier("Touche une zone hachurée : elle se colorie !"),
      {
        sel: '.cdz [data-v="1"]',
        pre: () => (z0 = CD.z),
        geste: "toucher",
        until: () => CD.z > z0 * 1.2,
        t: "Les petites zones ? <b>Zoome</b> avec + (ou pince avec deux doigts).",
      },
      {
        sel: "#cdw",
        pre: () => (o0 = [CD.ox, CD.oy]),
        trajet: () => {
          const b = CD.cv && CD.cv.getBoundingClientRect();
          if (!b) return null;
          const x = b.left + b.width / 2,
            y = b.top + b.height / 2;
          return [
            [x, y],
            [x - 50, y - 30],
            [x - 100, y - 60],
          ];
        },
        until: () => Math.hypot(CD.ox - o0[0], CD.oy - o0[1]) > 20,
        t: "Glisse un doigt pour te <b>déplacer</b> dans le dessin.",
      },
      colorier("À toi : colorie celle-ci."),
      {
        sel: ".hintb",
        skip: () => !q(".hintb"),
        t: "Une zone t’échappe ? L’<b>ampoule</b> zoome dessus et la fait briller.",
      },
      { t: "Colorie tout le dessin, sans te presser. Bonne détente 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
