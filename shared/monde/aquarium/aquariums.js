/* Aquariums à thème fixe (refonte étape 4).
   - aqThemeW() : thème d'eau imposé à l'aquarium ouvert ; « noel » partout en mode Noël de l'app (sxOn).
     Les fonds ne s'achètent plus : aqRead() renvoie toujours e.w = aqThemeW().
   - Remboursement unique des anciens fonds payés en bulles (turquoise, forêt, aurore, spatial), une fois par joueur
     sur l'ensemble de ses aquariums ; drapeau e.rb dans chaque bassin (synchronisé) + clé locale aq:rb. */
(() => {
  if (typeof aqRead !== "function") return;
  const PRIX = { turquoise: 75, foret: 160, aurore: 380, spatial: 850 },
    CLES = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"];

  window.aqThemeW = () => (xOnS() ? "noel" : "lagon");

  const _rd = aqRead;
  aqRead = function () {
    const e = _rd.apply(this, arguments);
    return (e && "object" == typeof e && (e.w = aqThemeW()), e);
  };

  const lire = (k) => {
    const e = st.get(k, null);
    return e && "object" == typeof e && e.f ? e : null;
  };
  function rembourser() {
    if (st.get("aq:rb", 0)) return 0;
    const S = CLES.map(lire);
    if (!S.some(Boolean)) return 0;
    let n = 0;
    if (!S.some((e) => e && e.rb)) {
      const ids = new Set();
      S.forEach((e) => e && (e.ws || []).forEach((w) => PRIX[w] && ids.add(w)));
      ids.forEach((w) => (n += PRIX[w]));
    }
    CLES.forEach((k, i) => S[i] && ((S[i].rb = 1), st.set(k, S[i])));
    st.set("aq:rb", 1);
    if (n > 0) {
      fl += n;
      st.set("fl", fl);
      const c = $(".chip");
      c && (c.textContent = "🫧 " + FLX());
    }
    return n;
  }
  window.AQRB = { rembourser, PRIX };

  const carte = (n) => {
    if ($("#aqrb")) return;
    const d = document.createElement("div");
    d.id = "aqrb";
    d.innerHTML =
      `<div class="aqrbc glass" role="dialog" aria-live="polite"><div class="aqrbi">🫧</div>` +
      `<b>Chaque aquarium a maintenant son propre décor</b>` +
      `<p>Les fonds ne s’achètent plus : chaque aquarium a son thème, et d’autres s’ouvriront en jouant.<br>Les fonds que tu avais achetés te sont rendus : <b>+${n} 🫧</b></p>` +
      `<button class="sb">Merci</button></div>`;
    const fermer = () => (d.classList.remove("on"), setTimeout(() => d.remove(), 450));
    d.querySelector("button").onclick = fermer;
    d.onclick = (e) => e.target === d && fermer();
    document.body.appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("on")));
  };

  const css = document.createElement("style");
  css.textContent = `#aqrb{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:24px;background:rgba(6,20,40,.35);opacity:0;transition:opacity .45s ease}
#aqrb.on{opacity:1}
#aqrb .aqrbc{max-width:340px;padding:22px 22px 18px;border-radius:26px;text-align:center;transform:translateY(10px) scale(.97);transition:transform .45s cubic-bezier(.2,.8,.3,1)}
#aqrb.on .aqrbc{transform:none}
#aqrb .aqrbi{font-size:34px;line-height:1;margin-bottom:8px}
#aqrb b{display:block;font-size:17px;margin-bottom:6px}
#aqrb p{margin:0 0 14px;font-size:14px;line-height:1.45;opacity:.9}
#aqrb p b{display:inline;font-size:inherit}
body.calm #aqrb,body.calm #aqrb .aqrbc{transition-property:opacity}
body.calm #aqrb .aqrbc{transform:none}`;
  document.head.appendChild(css);

  const _as = aquaScreen;
  aquaScreen = function () {
    const r = _as.apply(this, arguments);
    setTimeout(() => {
      const n = rembourser();
      n > 0 && carte(n);
    }, 700);
    return r;
  };
})();
