/* Menus repliables (Regarde bien, Ricochets) :
   glisser vers le bas sur la poignée (.ctBord, .rcBord) ouvre le menu, comme un toucher ;
   glisser vers le haut sur le menu ouvert (.ctHaut, .rcHaut) le referme, comme son bouton Masquer.
   Le geste n'agit qu'au lâcher, après un vrai glissement (≥ 28 px, surtout vertical) : un simple toucher
   reste un clic normal. Juste après une ouverture ou une fermeture, aucun autre geste n'est pris (rebond). */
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
    id = null,
    sans = 0;
  addEventListener(
    "pointerdown",
    (e) => {
      z = null;
      if (Date.now() < sans) return;
      for (const q of Z) {
        const b = e.target.closest && e.target.closest(q[0]);
        if (b) {
          (z = q), (el = b), (y0 = e.clientY), (x0 = e.clientX), (id = e.pointerId);
          break;
        }
      }
    },
    !0,
  );
  addEventListener(
    "pointerup",
    (e) => {
      if (!z || e.pointerId !== id) return (z = null);
      const q = z,
        dy = (e.clientY - y0) * q[1];
      z = null;
      if (dy < 28 || dy < Math.abs(e.clientX - x0) * 1.5) return;
      const b = q[2](el);
      if (!b || !b.isConnected) return;
      // le clic natif qui suit ce lâcher est absorbé : le geste a déjà agi
      sans = Date.now() + 600;
      b.click();
    },
    !0,
  );
  addEventListener("pointercancel", () => (z = null), !0);
  addEventListener(
    "click",
    (e) => {
      if (Date.now() < sans && e.isTrusted) e.stopPropagation(), e.preventDefault();
    },
    !0,
  );
})();
