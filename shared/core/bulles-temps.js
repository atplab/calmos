// Bulles de temps : +1 bulle par tranche de 30 s de jeu dans un niveau (pause et arrière-plan exclus).
// Les bulles d'un niveau s'accumulent d'un essai à l'autre (clé bt:<jeu>:<niveau>, plafond 20)
// et sont données à la victoire, puis remises à zéro.
// - jeux à niveaux génériques (frame/win) : comptés ici, versés par win() ;
// - jeux à boucle propre (arcade, Galacfish, Boule de neige) : BTPS.tic(cle, dt) dans la boucle ;
// - jeux de la Salle de jeux : BTPS.suivre(() => cle ou "") ;
// puis BTPS.verser(cle, id) à la victoire (crédite et affiche « ⏱️ +N bulles de temps »).
const BTPS = (() => {
  const MAX = 20,
    AC = {},
    SUI = [];
  let k = "",
    s = 0;
  const cle = (g, l) => "bt:" + g + ":" + l;
  // inactivité : après 3 min sans toucher l'écran (ni clavier), on arrête de compter jusqu'au prochain appui
  let idle = 0;
  ["pointerdown", "touchstart", "keydown", "wheel"].forEach((e) =>
    document.addEventListener(e, () => (idle = 0), { capture: !0, passive: !0 }),
  );
  const actif = () =>
    idle < 180 && !document.hidden && !document.documentElement.classList.contains("pzon");
  const tic = (c, dt) => {
    if (!c || !(dt > 0) || dt > 2) return;
    AC[c] = (AC[c] || 0) + dt;
    if (AC[c] >= 30) {
      AC[c] -= 30;
      const n = st.get(c, 0) || 0;
      n < MAX && st.set(c, n + 1);
    }
  };
  setInterval(() => {
    document.hidden || idle++;
    if (!actif()) return;
    let on = 0;
    try {
      on = playing && !daily && !INFG && document.querySelector("#app .play");
    } catch (e) {}
    if (!on) ((k = ""), (s = 0));
    else {
      const c = cle(cur, lv);
      if (c !== k) ((k = c), (s = 0));
      if (++s >= 30) {
        s = 0;
        const n = st.get(c, 0) || 0;
        n < MAX && st.set(c, n + 1);
      }
    }
    SUI.forEach((f) => {
      try {
        const c = f();
        c && tic("bt:" + c, 1);
      } catch (e) {}
    });
  }, 1e3);
  const prendreCle = (c) => {
    const n = Math.min(MAX, st.get(c, 0) || 0);
    return (st.set(c, null), delete AC[c], n);
  };
  const toast = (n) => {
    const d = document.createElement("div");
    d.textContent = "⏱️ +" + n + " bulle" + (n > 1 ? "s" : "") + " de temps";
    d.style.cssText =
      "position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translateX(-50%);z-index:99999;padding:8px 16px;border-radius:999px;background:rgba(10,40,70,.88);color:#fff;font:600 15px system-ui,sans-serif;pointer-events:none;transition:opacity .5s;box-shadow:0 4px 16px rgba(0,0,0,.25)";
    document.body.appendChild(d);
    setTimeout(() => (d.style.opacity = "0"), 2600);
    setTimeout(() => d.remove(), 3200);
  };
  return {
    MAX,
    // jeux génériques : bulles accumulées pour ce niveau, remises à zéro
    prendre(g, l) {
      return ((k = ""), (s = 0), prendreCle(cle(g, l)));
    },
    tic(c, dt) {
      actif() && tic("bt:" + c, dt);
    },
    suivre(f) {
      SUI.push(f);
    },
    // victoire d'un jeu à boucle propre : crédite les bulles de temps de la clé et les affiche
    verser(c, id) {
      let n = 0;
      try {
        n = dmR(id, prendreCle("bt:" + c));
        if (n > 0) {
          ((fl += n), st.set("fl", fl));
          typeof chip === "function"
            ? chip()
            : document.querySelectorAll(".chip").forEach((e) => (e.textContent = "🫧 " + FLX()));
          toast(n);
        }
      } catch (e) {}
      return n;
    },
  };
})();
