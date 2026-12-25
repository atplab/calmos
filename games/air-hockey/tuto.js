/* Tutoriel de l’Air hockey (voir shared/ui/guide.js) : contre l’ordinateur seulement. */
(() => {
  const S = () => (typeof AH !== "undefined" && AH.mode === "lv" && AH.S) || null;
  // point de la table (x de 0 à 1, y de 0 à 1,7) à l’écran
  const ecran = (x, y) => {
    const c = AH.cv;
    if (!c || !c.isConnected) return null;
    const r = c.getBoundingClientRect();
    return [r.left + x * r.width, r.top + (y / 1.7) * r.height];
  };
  let x0 = 0;
  TJ.ajouter("airhockey", {
    ecran: () => cur === "airhockey" && !!S() && (S().st === "cd" || S().st === "play") && !S().s[0] && !S().s[1],
    garde: () => cur === "airhockey" && !!S() && S().st !== "end",
    etapes: [
      {
        fige: 1,
        t: "Glisse : ton maillet <b>rouge</b> te suit.",
        pc: "Bouge la souris : ton maillet <b>rouge</b> te suit.",
        avant: () => (x0 = S().a.x),
        trajet: () => {
          const a = S().a,
            d = a.x > 0.5 ? -0.28 : 0.28;
          return [ecran(a.x, a.y), ecran(a.x + d, a.y), ecran(a.x, a.y)];
        },
        jusqua: () => Math.abs(S().a.x - x0) > 0.1,
      },
      {
        t: "Frappe le palet vers le but <b>du haut</b> !",
        // de ton maillet jusque sous le palet, puis à travers lui
        trajet: () => {
          const s = S(),
            p = s.p,
            px = Math.max(0.15, Math.min(0.85, p.x)),
            py = Math.max(0.95, p.y + 0.12);
          return p.y < 0.86 ? null : [ecran(s.a.x, s.a.y), ecran(px, Math.min(1.55, py + 0.25)), ecran(px, py), ecran(px, Math.max(0.92, py - 0.1))];
        },
        jusqua: () => S().s[0] + S().s[1] > 0 || (S().st === "play" && S().p.vy < -0.5),
      },
    ],
    fin: "Le premier au score gagne !",
    aides: [{ id: "bords", si: () => S().s[0] + S().s[1] > 0 && S().st === "cd", t: "Vise les <b>bords</b> : les rebonds trompent l’adversaire." }],
  });
})();
