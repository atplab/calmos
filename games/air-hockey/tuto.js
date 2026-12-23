/* Tutoriel de l’Air hockey (voir shared/ui/tutoriels-jeux.js) : contre l’ordinateur seulement.
   Pause silencieuse pendant les explications (le compte à rebours et le palet attendent). */
(() => {
  const q = (s) => document.querySelector(s);
  const S = () => (typeof AH !== "undefined" && AH.mode === "lv" && AH.S) || null;
  // point de la table (x de 0 à 1, y de 0 à 1,7) à l’écran
  const ecran = (x, y) => {
    const c = AH.cv;
    if (!c || !c.isConnected) return null;
    const r = c.getBoundingClientRect();
    return [r.left + x * r.width, r.top + (y / 1.7) * r.height];
  };
  TJ.ajouter("airhockey", {
    pause: !0,
    ecran: () => cur === "airhockey" && !!S() && (S().st === "cd" || S().st === "play") && !S().s[0] && !S().s[1],
    garde: () => cur === "airhockey" && !!S() && S().st !== "end",
    etapes: [
      {
        sel: "#ahw",
        t: "Bienvenue à l’<b>air hockey</b> ! Envoie le palet dans le but <b>d’en haut</b>.",
      },
      {
        play: 1,
        sel: "#ahw",
        // de ton maillet (rouge, en bas) jusque sous le palet, puis à travers lui
        trajet: () => {
          const s = S();
          if (!s) return null;
          const p = s.p,
            px = Math.max(0.15, Math.min(0.85, p.x)),
            py = Math.max(0.95, p.y + 0.12);
          return [ecran(s.a.x, s.a.y), ecran(px, Math.min(1.55, py + 0.25)), ecran(px, py), ecran(px, Math.max(0.92, py - 0.1))];
        },
        until: () => {
          const s = S();
          return !s || s.s[0] + s.s[1] > 0 || (s.st === "play" && Math.hypot(s.p.vx, s.p.vy) > 0.4);
        },
        t: "Pose ton doigt et glisse : ton maillet <b>rouge</b> le suit. Frappe le palet !",
        pc: "Bouge la souris : ton maillet <b>rouge</b> la suit, sans cliquer. Frappe le palet !",
      },
      {
        sel: "#ahw",
        t: "Tu restes dans ta moitié. Vise les <b>bords</b> : les rebonds trompent l’adversaire.",
      },
      { t: "Le premier à atteindre le score gagne. Bonne partie 🌿", btn: "C’est parti", end: 1 },
    ],
  });
})();
