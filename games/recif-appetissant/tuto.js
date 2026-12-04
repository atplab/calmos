/* Tutoriel du Récif appétissant (voir shared/ui/tutoriels-jeux.js) */
(() => {
  const q = (s) => document.querySelector(s);
  const G = () => (window.ZRG && ZRG()) || null;
  const DIR = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
  const mur = (g, x, y) => (g.inf ? g.get(x, y) === 1 : y < 0 || y >= 21 || x < 0 || x >= 15 || g[y][x] === 1);
  // trajet : depuis Zeni, sur 3 cases dans le premier couloir ouvert
  const nage = () => {
    const g = G(),
      c = q("#zrc");
    if (!g || !c) return null;
    const r = c.getBoundingClientRect(),
      t = r.width / 15,
      e = (x, y) => [r.left + (x + 0.5) * t, r.top + (y + 0.5) * t],
      { x, y } = g.z;
    for (const k of ["l", "r", "u", "d"]) {
      const [dx, dy] = DIR[k];
      let n = 0;
      while (n < 3 && !mur(g.g, x + dx * (n + 1), y + dy * (n + 1))) n++;
      if (n) return [e(x, y), e(x + dx * Math.max(n, 2), y + dy * Math.max(n, 2))];
    }
    return null;
  };
  let z0 = "";
  TJ.ajouter("recif", {
    pause: !0,
    ecran: () => cur === "recif" && !!q("#zrc") && !!G() && G().state === "ready" && !G().rank,
    garde: () => cur === "recif" && !!q("#zrc"),
    etapes: [
      {
        sel: "#zrc",
        t: "Bienvenue au <b>Récif</b> ! Aide Zeni à ramasser toutes les <b>perles</b> du labyrinthe.",
      },
      {
        sel: "#zrc",
        t: "Attention aux <b>prédateurs</b> : s’ils t’attrapent, tu perds une vie.",
      },
      {
        sel: "#zrc",
        t: "Nage sur une <b>anémone</b> : les prédateurs ont peur, et c’est toi qui les attrapes !",
      },
      {
        play: 1,
        sel: "#zrc",
        pre: () => (z0 = G().z.x + "," + G().z.y),
        trajet: nage,
        until: () => G().state === "play" && G().z.x + "," + G().z.y !== z0,
        t: "Glisse le doigt pour <b>nager</b>, comme la main.",
      },
      {
        t: "Zeni nage tout droit : glisse vers où tu veux tourner. Bonne pêche aux perles 🌿",
        btn: "C’est parti",
        end: 1,
      },
    ],
  });
})();
