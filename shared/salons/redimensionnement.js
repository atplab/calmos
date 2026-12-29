(() => {
  const L = ".wlf,.arw,.rftp,.sjw,.sgw";
  let t;
  /* un bouton du salon est sous le bas de l'écran (petit téléphone, affichage agrandi, longue liste de Noël) : la page doit défiler */
  const cache = () => {
    if (typeof playing !== "undefined" && playing) return !1;
    if (!document.querySelector("#app .opts, " + L)) return !1;
    const bas = (window.basLibre ? basLibre() : innerHeight) + 2 - scrollY;
    return [...document.querySelectorAll("#app button, #app [data-a]")].some((e) => {
      const r = e.getBoundingClientRect();
      if (r.height < 8 || r.width < 8 || r.bottom <= bas) return !1;
      for (let p = e; p && p.id !== "app"; p = p.parentElement) {
        const s = getComputedStyle(p);
        if ("fixed" === s.position || "hidden" === s.visibility || "0" === s.opacity || (p !== e && /auto|scroll|hidden|clip/.test(s.overflowY))) return !1;
      }
      return !0;
    });
  };
  const f = () => {
    const d = document.documentElement;
    d.classList.remove("nsl");
    /* fin du Mot du jour : le tiroir des amis doit pouvoir défiler */
    if (document.getElementById("wdtir")) return;
    const g = document.body.classList.contains("g");
    if (!g && !document.querySelector(L)) return;
    if (d.scrollHeight - innerHeight <= (document.querySelector(".rfl") ? 0 : g ? 220 : 70) && !cache()) d.classList.add("nsl");
  };
  const a = document.getElementById("app");
  a &&
    new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(f, 80);
    }).observe(a, { childList: true });
  addEventListener("resize", f);
  setInterval(f, 1200);
})();
