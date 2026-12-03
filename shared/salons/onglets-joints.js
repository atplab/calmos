// Salons Jeux de mots / Jeux de réflexion : place l'ouverture du contour de la carte sous l'onglet choisi.
(() => {
  const f = () => {
    document.querySelectorAll(".rfl > .rfst, .wlf > .wlst").forEach((c) => {
      const b = c.parentNode.querySelector(":scope > .rfsel button[aria-selected=true], :scope > .wlsel button[aria-selected=true]");
      if (!b) return;
      const r = c.getBoundingClientRect(),
        t = b.getBoundingClientRect(),
        x0 = Math.round(t.left - r.left),
        x1 = Math.round(t.right - r.left);
      c.style.setProperty("--tx0", x0 + "px");
      c.style.setProperty("--tx1", x1 + "px");
      c.classList.toggle("tjl", x0 <= 4);
      c.classList.toggle("tjr", x1 >= r.width - 4);
    });
  };
  let q = 0;
  const go = () => {
    q || (q = requestAnimationFrame(() => ((q = 0), f())));
  };
  const a = document.getElementById("app");
  a &&
    new MutationObserver(go).observe(a, {
      childList: !0,
      subtree: !0,
      attributes: !0,
      attributeFilter: ["aria-selected"],
    });
  addEventListener("resize", go);
  document.addEventListener("scroll", (e) => e.target.matches && e.target.matches(".wlsel,.rfsel") && go(), !0);
})();
