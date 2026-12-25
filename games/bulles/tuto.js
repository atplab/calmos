/* Tutoriel de Bulles (voir shared/ui/guide.js) : la partie attend le premier geste */
(() => {
  const q = (s) => document.querySelector(s);
  const B = () => (window.BZTU && BZTU()) || null;
  let z0 = null;
  TJ.ajouter("bulles", {
    ecran: () => cur === "bulles" && !!q("#bzc") && !!B() && B().S.state === "ready",
    garde: () => cur === "bulles" && !!q("#bzc") && !!B(),
    etapes: [
      {
        t: "Pose ton doigt n’importe où et <b>glisse</b> : je nage !",
        pc: "Clique, puis bouge la souris : je nage <b>vers elle</b>.",
        avant: () => (z0 = { ...B().S.z }),
        // joystick : le doigt se pose sous Zeni et glisse vers le centre
        trajet: () => {
          const t = B(),
            r = q("#bzc").getBoundingClientRect(),
            x = r.left + (t.S.z.x * r.width) / t.W,
            y = Math.min(r.bottom - 40, r.top + (t.S.z.y * r.height) / t.H + 90),
            d = x > r.left + r.width / 2 ? -70 : 70;
          return [
            [x, y],
            [x + d, y],
          ];
        },
        jusqua: () => Math.hypot(B().S.z.x - z0.x, B().S.z.y - z0.y) > 40,
      },
    ],
    fin: "Mes bulles dissolvent <b>l’encre</b>. Évitons les rochers !",
  });
})();
