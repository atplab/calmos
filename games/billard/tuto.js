/* Tutoriel du Billard (voir shared/ui/tutoriels-jeux.js) : viser, régler, tirer le premier coup (la casse).
   Pas en ligne (l’adversaire attendrait). */
(() => {
  const q = (s) => document.querySelector(s);
  const ok = () => typeof BG !== "undefined" && BG && BG.mode !== "online";
  // centre d’une bille à l’écran
  const ecran = (b) => {
    const V = biView();
    if (!V) return null;
    const r = V.cv.getBoundingClientRect();
    return [r.left + V.m + b.x * V.s, r.top + V.m + b.y * V.s];
  };
  // bille à viser : la plus proche de la blanche, pas déjà dans l’axe de la queue (le toucher doit changer la visée)
  let cible = null,
    a0 = 0;
  const choisir = () => {
    const c = biCue();
    cible = null;
    let d = 1e9;
    BG.b.forEach((b) => {
      if (!b.n || b.in) return;
      const a = Math.atan2(b.y - c.y, b.x - c.x),
        e = Math.abs(Math.atan2(Math.sin(a - BG.aim), Math.cos(a - BG.aim))),
        h = Math.hypot(b.x - c.x, b.y - c.y);
      e > 0.03 && h < d && ((d = h), (cible = b));
    });
  };
  const centre = (s) => {
    const e = q(s);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2, r];
  };
  TJ.ajouter("billard", {
    ecran: () =>
      cur === "billard" && ok() && !!q("#bicv") && BG.turn === 0 && BG.brk && (BG.st === "place" || BG.st === "aim"),
    garde: () => cur === "billard" && ok() && !!q("#bicv") && BG.st !== "over",
    etapes: [
      {
        sel: ".bicw",
        t: "Bienvenue au <b>billard</b> ! Rentre toutes tes billes, puis la <b>noire</b> en dernier.",
      },
      {
        play: +Appareil.souris(), // ordinateur : molette, flèches et Espace doivent arriver au jeu
        sel: ".bicw",
        skip: () => (choisir(), !cible),
        pre: () => (a0 = BG.aim),
        geste: "toucher",
        cible: () => cible && ecran(cible),
        until: () => Math.abs(BG.aim - a0) > 0.01,
        t: "Touche une bille pour <b>viser</b> (ou glisse sur la table pour tourner la queue).",
        pc: "Clique sur une bille pour <b>viser</b>.",
      },
      {
        play: +Appareil.souris(), // ordinateur : molette, flèches et Espace doivent arriver au jeu
        sel: "#biwh",
        pre: () => (a0 = BG.aim),
        trajet: () => {
          const c = centre("#biwh");
          return c && [[c[0], c[1] - 30], [c[0], c[1] - 10], [c[0], c[1] + 10]];
        },
        until: () => Math.abs(BG.aim - a0) > 0.005,
        t: "La <b>molette</b> règle la visée au millimètre : glisse dessus.",
        pc: "Tourne la <b>molette</b> de ta souris (ou ← →) : la visée se règle au millimètre.",
      },
      {
        play: +Appareil.souris(), // ordinateur : molette, flèches et Espace doivent arriver au jeu
        sel: "#bipw",
        trajet: () => {
          const c = centre("#bipw");
          if (!c) return null;
          const r = c[2];
          return [[c[0], r.top + 12], [c[0], r.top + r.height * 0.45], [c[0], r.top + r.height * 0.75]];
        },
        until: () => BG.st === "strike" || BG.st === "moving" || BG.turn !== 0,
        t: "Tire la <b>jauge</b> vers le bas pour la puissance, puis <b>lâche</b> : la blanche part !",
        pc: "Tiens <b>Espace</b> pour doser la force, puis relâche : la blanche part ! (Ou tire la jauge vers le bas.)",
      },
      {
        play: 1,
        sel: ".bicw",
        skip: () => BG.st !== "strike" && BG.st !== "moving",
        until: () => BG.st !== "strike" && BG.st !== "moving",
        t: "Regarde les billes rouler…",
      },
      {
        sel: "#bist",
        t: "Ici, les billes de chacun : <b>pleines</b> ou <b>rayées</b>, selon la première que tu rentres.",
      },
      {
        sel: "#bisp",
        skip: () => !q("#bisp"),
        t: "Ce bouton donne de l’<b>effet</b> : la blanche peut suivre, revenir ou tourner.",
      },
      {
        t: "Attention : la noire trop tôt, et c’est perdu. Pense aussi à où la blanche s’arrêtera 🌿",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
