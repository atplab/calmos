(() => {
  let d = null,
    x = 0,
    y = 0,
    tk = 0;
  const B = (e) => e.target.closest && e.target.closest("[data-a=aqshop]");
  document.addEventListener(
    "pointerdown",
    (e) => {
      d = B(e);
      tk = 0;
      x = e.clientX;
      y = e.clientY;
    },
    !0,
  );
  document.addEventListener(
    "pointerup",
    (e) => {
      const b = B(e);
      if (d && b && Math.hypot(e.clientX - x, e.clientY - y) < 14) {
        tk = Date.now();
        try {
          act.aqshop();
        } catch (_) {}
      }
      d = null;
    },
    !0,
  );
  document.addEventListener(
    "click",
    (e) => {
      /* le clic du même toucher tombe sur le voile et refermerait la Boutique ; sur un téléphone lent il arrive tard (2,5 s au plus) */
      if (Date.now() - tk < 2500) {
        tk = 0;
        e.stopPropagation();
        e.preventDefault();
      }
    },
    !0,
  );
})();
