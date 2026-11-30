/* Boutique de l'aquarium : navigation rapide (puces de catégories + filtre « Abordables »), cartes qui apparaissent
   doucement, lueur discrète sur ce qu'on peut acheter. Toutes les animations sont coupées en mode calme. */
(() => {
  if (typeof aqPanel !== "function") return;
  let only = 0;
  const sh = () => $("#aqsh"),
    off = () => {
      const s = sh(),
        t = s && s.querySelector(".aqsht"),
        c = s && s.querySelector(".aqnav");
      return (t ? t.getBoundingClientRect().height - 14 : 0) + (c ? c.getBoundingClientRect().height : 0);
    };
  const enhance = () => {
    const s = sh(),
      l = $("#aql");
    if (!s || !l || !("fish" === aqTab || "deco" === aqTab)) return;
    l.querySelectorAll(".aqnav").forEach((n) => n.remove());
    const cards = [...l.querySelectorAll(".aqcar .ai")];
    if (window.IntersectionObserver) {
      window.__aqIO && window.__aqIO.disconnect();
      window.__aqIO = new IntersectionObserver((es) => es.forEach((x) => x.target.classList.toggle("off", !x.isIntersecting)), { root: s, rootMargin: "600px" });
      cards.forEach((a) => window.__aqIO.observe(a));
    }
    cards.forEach((a, i) => {
      a.style.setProperty("--i", Math.min(i, 14));
      const b = a.querySelector(".sb.buy");
      a.classList.toggle("can", !!b && !b.classList.contains("low"));
    });
    const secs = [...l.querySelectorAll("h3.aqh")].filter((h) => h.nextElementSibling && h.nextElementSibling.classList.contains("aqcar"));
    if (!secs.length) return;
    const nav = document.createElement("div");
    nav.className = "aqnav";
    const nbCan = l.querySelectorAll(".aqcar .ai.can").length;
    nav.innerHTML =
      secs.map((h, i) => `<button data-i="${i}">${esc(h.textContent)} <em>${h.nextElementSibling.querySelectorAll(".ai").length}</em></button>`).join("") +
      `<button class="aqcan" aria-pressed="${!!only}">✓ Abordables <em>${nbCan}</em></button>`;
    const p = l.querySelector("p.aqc");
    p ? p.after(nav) : l.prepend(nav);
    const top = () => {
      const t = s.querySelector(".aqsht");
      nav.style.top = (t ? t.getBoundingClientRect().height - 14 : 0) + "px";
    };
    top();
    secs.forEach((h) => (h.style.scrollMarginTop = off() + 6 + "px"));
    const apply = () => {
      l.classList.toggle("onlycan", !!only);
      secs.forEach((h) => {
        const car = h.nextElementSibling,
          any = !only || car.querySelector(".ai.can");
        h.hidden = car.hidden = !any;
      });
      nav.querySelectorAll("button[data-i]").forEach((b) => (b.hidden = secs[+b.dataset.i].hidden));
    };
    apply();
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.classList.contains("aqcan")) {
        only = only ? 0 : 1;
        b.setAttribute("aria-pressed", !!only);
        apply();
        s.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      secs[+b.dataset.i].scrollIntoView({ behavior: "smooth", block: "start" });
    });
    s.onscroll = () => {
      const o = off() + 12;
      let k = 0;
      secs.forEach((h, i) => !h.hidden && h.getBoundingClientRect().top - s.getBoundingClientRect().top <= o && (k = i));
      nav.querySelectorAll("button[data-i]").forEach((b) => b.classList.toggle("on", +b.dataset.i === k));
    };
    s.onscroll();
  };
  const _p = aqPanel;
  aqPanel = function () {
    const r = _p.apply(this, arguments);
    try {
      enhance();
    } catch (e) {}
    return r;
  };
})();
