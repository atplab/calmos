/* Tutoriel de Fusion à gogo (voir shared/ui/tutoriels-jeux.js) ; s'adapte au mode : bocal, eau, orbite, Noël */
(() => {
  const q = (s) => document.querySelector(s);
  const D = () => window.__PLDBG;
  const U = () => (D() && D().tu && D().tu()) || null;
  // point du plateau (unités de jeu) → écran, arrondi pour que la main ne recommence pas à chaque image
  const ec = (x, y) => {
    const c = q("#plcv"),
      u = U();
    if (!c || !u) return null;
    const r = c.getBoundingClientRect();
    return [Math.round((r.left + x * u.U) / 6) * 6, Math.round((r.top + y * u.U) / 6) * 6];
  };
  // un objet pareil à celui en main, déjà sur le plateau (le plus haut, donc le plus facile à toucher)
  const jumeau = () => {
    const u = U();
    if (!u) return null;
    const L = D()
      .ps()
      .filter((e) => e.k === u.w && !e.dead && null == e.ay);
    if (!L.length) return null;
    return L.sort((a, b) => (u.s ? b.y - a.y : a.y - b.y))[0];
  };
  // bocal : glisser à l'horizontale jusqu'à x, puis lâcher. Orbite : tourner autour du centre jusqu'à l'angle voulu.
  const viser = (x, ang) => {
    const u = U();
    if (!u) return null;
    if (!u.a) {
      const X = Math.max(40, Math.min(320, x));
      return Math.abs(X - u.T) < 8 ? [ec(u.T, u.Y), ec(u.T + 1, u.Y)] : [ec(u.T, u.Y), ec(X, u.Y)];
    }
    let d = ang - u.k;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    if (Math.abs(d) < 0.08) {
      const a = ec(u.ra[0], u.ra[1]);
      return a && [a, [a[0] + 1, a[1]]];
    }
    const R = Math.hypot(u.ra[0] - u.c, u.ra[1] - u.d),
      n = Math.max(2, Math.ceil(Math.abs(d) / 0.25)),
      P = [];
    for (let i = 0; i <= n; i++) {
      const t = u.k + (d * i) / n;
      P.push(ec(u.c + Math.cos(t) * R, u.d + Math.sin(t) * R));
    }
    return P;
  };
  const ou = () => {
    const u = U();
    if (!u) return null;
    const j = jumeau();
    if (!u.a) return viser(j ? j.x : u.T < 180 ? u.T + 70 : u.T - 70);
    // planète déjà au centre : on vise tout droit, sans tourner
    if (j && Math.hypot(j.x - u.c, j.y - u.d) < 30) return viser(0, u.k);
    return viser(0, j ? Math.atan2(j.y - u.d, j.x - u.c) : u.k + 0.9);
  };
  const nom = () => (U() || {}).nom || "fruits",
    un = () =>
      ({ planètes: "une planète", objets: "un objet", décorations: "une décoration" })[nom()] || "un fruit",
    total = () => D().made().reduce((a, b) => a + b, 0);
  let n0 = 0,
    f0 = 0;
  TJ.ajouter("planetes", {
    pause: !0,
    ecran: () => cur === "planetes" && !!q("#plcv") && !!U() && !U().fin && !!q("#plov").hidden,
    garde: () => cur === "planetes" && !!q("#plcv"),
    etapes: [
      {
        sel: "#pntw",
        pre: function () {
          this.t = U().a
            ? "Bienvenue dans <b>Fusion à gogo</b> ! Lance des <b>planètes</b> vers le centre."
            : `Bienvenue dans <b>Fusion à gogo</b> ! Lâche des <b>${nom()}</b> dans le bocal.`;
        },
        t: "",
      },
      {
        play: 1,
        sel: "#pntw",
        pre: function () {
          n0 = U().n;
          this.t = U().a
            ? "Glisse autour du centre pour <b>viser</b>, puis lâche : la planète part !"
            : `Glisse pour placer ${un()}, puis <b>lâche</b> !`;
        },
        trajet: () => {
          const u = U();
          return u && (u.a ? viser(0, u.k + 0.8) : viser(u.T < 180 ? u.T + 80 : u.T - 80));
        },
        until: () => U().n > n0,
        t: "",
      },
      {
        play: 1,
        sel: "#pntw",
        pre: function () {
          f0 = total();
          this.t = `Deux ${nom()} <b>identiques</b> qui se touchent <b>fusionnent</b> en plus gros. Suis la main !`;
        },
        trajet: ou,
        until: () => total() > f0,
        t: "",
      },
      {
        sel: "#plg",
        skip: () => !q("#plg") || !q("#plg").textContent.trim() || INFG === "planetes",
        t: "Ton <b>objectif</b> est ici : fais naître ce qui est demandé.",
      },
      {
        sel: "#pntw",
        pre: function () {
          const u = U();
          this.t = u.a
            ? "Attention : tes planètes ne doivent pas toucher le <b>cercle</b> trop longtemps."
            : `Attention : tes ${nom()} ne doivent pas dépasser la <b>ligne</b> du bocal.`;
        },
        t: "",
      },
      { t: "Tu sais jouer ! Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
