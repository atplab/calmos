/* Choix de la langue au premier démarrage (v1966). Le français reste la langue par défaut ; si le téléphone est
   dans une autre langue et qu'aucune langue n'a encore été choisie, on propose le choix, français recommandé.
   Écrit dans les deux langues (on ne sait pas encore laquelle le joueur lit) et hors traduction (translate="no").
   Choisir une autre langue recharge l'app ; le prologue et la visite de Noël vus entre-temps sont remis à zéro
   pour être revus dans la bonne langue. */
(() => {
  const lg = () => {
    try {
      if (Langue.choisie() || "fr" === Langue.tel() || "fr" !== Langue.code) return;
    } catch (e) {
      return;
    }
    const avant = {};
    ["sty:i", "stx:i"].forEach((k) => (avant[k] = localStorage.getItem(k)));
    const css = document.createElement("style");
    css.textContent =
      "#lgdep{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:rgba(8,24,40,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);padding:20px;font-family:inherit}" +
      "#lgdep .lgb{width:min(340px,100%);background:#f7f2e8;color:#2c3440;border-radius:22px;padding:22px 18px 16px;box-shadow:0 12px 40px rgba(0,0,0,.35);text-align:center}" +
      "#lgdep h2{margin:0 0 4px;font-size:20px}#lgdep p{margin:0 0 16px;font-size:14px;opacity:.75}" +
      "#lgdep button{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;margin:0 0 10px;padding:14px 16px;border:2px solid #d9cfbd;border-radius:14px;background:#fff;color:inherit;font:inherit;font-size:17px;font-weight:600;cursor:pointer;text-align:left}" +
      "#lgdep button.rec{border-color:#3d8fb8;background:#eaf5fb}#lgdep small{font-size:12px;font-weight:600;color:#2f7aa0;white-space:nowrap}#lgdep small.ec{color:#8a7f6c}";
    const o = document.createElement("div");
    o.id = "lgdep";
    o.setAttribute("translate", "no");
    o.className = "notranslate";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", "Langue · Language");
    const b = Langue.liste()
      .sort((a, c) => ("fr" === a[0] ? -1 : "fr" === c[0] ? 1 : 0))
      .map(
        ([v, nom, pret]) =>
          `<button data-v="${v}" class="${"fr" === v ? "rec" : ""}"><span>${nom}</span>${
            "fr" === v ? "<small>Recommandé · Recommended</small>" : pret ? "" : '<small class="ec">en cours · in progress</small>'
          }</button>`,
      )
      .join("");
    o.innerHTML = `<div class="lgb"><h2>Langue · Language</h2><p>Choisis ta langue<br>Choose your language</p>${b}</div>`;
    o.addEventListener("click", (e) => {
      const t = e.target.closest("button[data-v]");
      if (!t) return;
      const v = t.dataset.v;
      try {
        st.set("langue", v);
      } catch (e) {
        localStorage.setItem("langue", JSON.stringify(v));
      }
      if ("fr" === v) return (o.remove(), css.remove());
      for (const k in avant) null === avant[k] ? localStorage.removeItem(k) : localStorage.setItem(k, avant[k]);
      location.reload();
    });
    document.head.appendChild(css);
    document.body.appendChild(o);
    setTimeout(() => {
      try {
        o.querySelector("button.rec").focus();
      } catch (e) {}
    }, 50);
  };
  "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", lg) : lg();
})();
