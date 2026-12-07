/* Carte de citation (étape 6) : orne la bulle actuelle (3D : carte() de scene-3d.js ; 2D : aqQuoteGo d'animations.js)
   d'une pastille avec le nom du poisson et d'un médaillon de son dessin 2D. Styles dans citation.css (.aqci).
   Ne jamais ajouter de <span> : scene-3d.js révèle les mots de la carte par ses spans. */
window.AQCIT = (() => {
  function nom(id) {
    let n = "";
    try {
      const e = aqRead().f[id];
      n = e && typeof e.n === "string" ? e.n.trim() : "";
    } catch (x) {}
    const sp = typeof FISH !== "undefined" ? FISH.find((f) => f.id === id) : null;
    if (!n || n === id) n = sp ? sp.n : "";
    return { n, sp };
  }
  function orner(el, id) {
    if (!el || el.classList.contains("aqci")) return;
    const { n, sp } = nom(id);
    el.classList.add("aqci");
    if ((el.textContent || "").length > 90) el.classList.add("lg"), (el.style.fontSize = "");
    if (n) {
      const b = document.createElement("b");
      b.className = "aqcn";
      b.textContent = n;
      el.appendChild(b);
    }
    let svg = "";
    try {
      svg = sp ? fishSVG(sp) : "";
    } catch (x) {}
    if (svg) {
      const m = document.createElement("i");
      m.className = "aqcm";
      m.setAttribute("aria-hidden", "true");
      m.innerHTML = svg;
      el.appendChild(m);
      tete(m);
    }
    cote(el);
  }
  /* place la tête (80 % de la largeur du dessin, tourné vers la droite) au centre de la bulle ; le corps en sort */
  function tete(m) {
    const sv = m.querySelector("svg");
    if (!sv) return;
    try {
      const bb = sv.getBBox(), vb = sv.viewBox.baseVal, k = 100 / (vb.width || 84);
      if (!bb.width) return;
      const hx = (bb.x - vb.x + 0.8 * bb.width) * k, hy = (bb.y - vb.y + 0.45 * bb.height) * k;
      sv.style.setProperty("--hx", hx.toFixed(1) + "px");
      sv.style.top = (22 - hy).toFixed(1) + "px";
      sv.style.translate = "0 0";
    } catch (x) {}
  }
  /* médaillon du côté opposé à la pointe (à rappeler une fois --tl posé) */
  function cote(el) {
    el && el.classList.toggle("mg", parseFloat(el.style.getPropertyValue("--tl")) > 30);
  }
  return { orner, cote };
})();
