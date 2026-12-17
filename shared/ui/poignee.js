/* Poignées de menu repliable (Regarde bien .ctBord, Ricochets .rcBord) :
   glisser vers le bas sur la poignée ouvre le menu, comme un toucher. Le geste ne va pas à la scène. */
(() => {
  const SEL = ".ctBord,.rcBord";
  let b = null,
    y0 = 0,
    x0 = 0;
  addEventListener(
    "pointerdown",
    (e) => {
      b = e.target.closest && e.target.closest(SEL);
      if (b) (y0 = e.clientY), (x0 = e.clientX), e.stopPropagation();
    },
    !0,
  );
  addEventListener(
    "pointermove",
    (e) => {
      if (!b) return;
      e.stopPropagation();
      const dy = e.clientY - y0;
      if (dy > 12 && dy > Math.abs(e.clientX - x0)) {
        const x = b;
        b = null;
        x.isConnected && x.click();
      }
    },
    !0,
  );
  const fin = () => (b = null);
  addEventListener("pointerup", fin, !0);
  addEventListener("pointercancel", fin, !0);
})();
