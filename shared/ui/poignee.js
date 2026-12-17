/* Menus repliables (Regarde bien, Ricochets) :
   glisser vers le bas sur la poignée (.ctBord, .rcBord) ouvre le menu, comme un toucher ;
   glisser vers le haut sur le menu ouvert (.ctHaut, .rcHaut) le referme, comme son bouton Masquer.
   Le geste ne va pas à la scène. */
(() => {
  const Z = [
    [".ctBord,.rcBord", 1, (b) => b],
    [".ctHaut", -1, () => !document.body.classList.contains("ctRepli") && document.querySelector(".ctDm")],
    [".rcHaut", -1, () => !document.body.classList.contains("rcRepli") && document.querySelector(".rcFl")],
  ];
  let z = null,
    el = null,
    y0 = 0,
    x0 = 0,
    sans = 0;
  addEventListener(
    "pointerdown",
    (e) => {
      z = null;
      for (const q of Z) {
        const b = e.target.closest && e.target.closest(q[0]);
        if (b) {
          (z = q), (el = b), (y0 = e.clientY), (x0 = e.clientX);
          q[1] > 0 && e.stopPropagation();
          break;
        }
      }
    },
    !0,
  );
  addEventListener(
    "pointermove",
    (e) => {
      if (!z) return;
      z[1] > 0 && e.stopPropagation();
      const dy = (e.clientY - y0) * z[1];
      if (dy > 12 && dy > Math.abs(e.clientX - x0)) {
        const b = z[2](el);
        z = null;
        e.stopPropagation();
        if (b && b.isConnected) (sans = Date.now() + 500), b.click();
      }
    },
    !0,
  );
  const fin = () => (z = null);
  addEventListener("pointerup", fin, !0);
  addEventListener("pointercancel", fin, !0);
  // pas de clic sur un bouton du menu à la fin d'un glissement qui l'a refermé
  addEventListener(
    "click",
    (e) => {
      if (Date.now() < sans && e.isTrusted) e.stopPropagation(), e.preventDefault();
    },
    !0,
  );
})();
