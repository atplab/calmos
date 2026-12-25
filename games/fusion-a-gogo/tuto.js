/* Tutoriel de Fusion à gogo (voir shared/ui/guide.js) ; s'adapte au mode : bocal, eau, orbite, Noël */
(() => {
  const q = (s) => document.querySelector(s);
  const D = () => window.__PLDBG;
  const U = () => (D() && D().tu && D().tu()) || null;
  // point du plateau (unités de jeu) → écran
  const ec = (x, y) => {
    const r = q("#plcv").getBoundingClientRect(),
      u = U();
    return [r.left + x * u.U, r.top + y * u.U];
  };
  // un objet pareil à celui en main, déjà sur le plateau (le plus haut, donc le plus facile à toucher)
  const jumeau = () => {
    const u = U();
    return (
      D()
        .ps()
        .filter((e) => e.k === u.w && !e.dead && null == e.ay)
        .sort((a, b) => (u.s ? b.y - a.y : a.y - b.y))[0] || null
    );
  };
  // bocal : glisser à l'horizontale jusqu'à x. Orbite : tourner autour du centre jusqu'à l'angle voulu.
  const viser = (x, ang) => {
    const u = U();
    if (!u.a) return [ec(u.T, u.Y), ec(Math.max(40, Math.min(320, x)) + 0.5, u.Y)];
    let d = ang - u.k;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    if (Math.abs(d) < 0.08) return [ec(u.ra[0], u.ra[1]), ec(u.ra[0] + 3, u.ra[1])];
    const R = Math.hypot(u.ra[0] - u.c, u.ra[1] - u.d),
      n = Math.max(2, Math.ceil(Math.abs(d) / 0.25));
    return [...Array(n + 1).keys()].map((i) => ec(u.c + Math.cos(u.k + (d * i) / n) * R, u.d + Math.sin(u.k + (d * i) / n) * R));
  };
  const ou = () => {
    const u = U(),
      j = jumeau();
    if (!u.a) return viser(j ? j.x : u.T < 180 ? u.T + 70 : u.T - 70);
    // planète déjà au centre : on vise tout droit, sans tourner
    if (j && Math.hypot(j.x - u.c, j.y - u.d) < 30) return viser(0, u.k);
    return viser(0, j ? Math.atan2(j.y - u.d, j.x - u.c) : u.k + 0.9);
  };
  const total = () => D().made().reduce((a, b) => a + b, 0);
  let n0 = 0,
    f0 = 0;
  TJ.ajouter("planetes", {
    ecran: () => cur === "planetes" && !!q("#plcv") && !!U() && !U().fin && !!q("#plov").hidden,
    garde: () => cur === "planetes" && !!q("#plcv") && !!U(),
    evite: ["#plcv", "#plg"],
    etapes: [
      {
        t: () => (U().a ? "Tourne autour du centre pour <b>viser</b>, puis lâche." : "Glisse pour <b>viser</b>, puis lâche."),
        avant: () => (n0 = U().n),
        trajet: () => (U().a ? viser(0, U().k + 0.8) : viser(U().T < 180 ? U().T + 80 : U().T - 80)),
        jusqua: () => U().n > n0,
      },
      { t: "Deux <b>pareils</b> qui se touchent en font un plus gros !", avant: () => (f0 = total()), trajet: ou, jusqua: () => total() > f0, apres: 900 },
    ],
    fin: () => (U().a ? "Reste dans <b>le cercle</b>. À toi !" : "Ne dépasse pas <b>la ligne</b>, en haut. À toi !"),
    aides: [{ id: "but", si: (r, d) => d > 14 && !!q("#plg") && !!q("#plg").textContent.trim() && INFG !== "planetes", t: "Ton <b>objectif</b> est ici.", halo: "#plg" }],
  });
})();
