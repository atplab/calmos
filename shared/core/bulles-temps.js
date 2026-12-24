// Bulles de temps : +1 bulle par tranche de 5 s de jeu dans un niveau (pause et arrière-plan exclus).
// Les bulles d'un niveau s'accumulent d'un essai à l'autre (clé bt:<jeu>:<niveau>, plafond 120 = 10 min ;
// première partie du jour : ×2 pendant 15 min, plafond 240 ; clé bt:j = {d jour, t début})
// et sont données à la victoire, puis remises à zéro.
// - jeux à niveaux génériques (frame/win) : comptés ici, versés par win() ;
// - jeux à niveaux avec leur propre page (sans frame, mais avec win) : mettre data-temps sur la page, le reste est pareil
//   (les trois jeux d’Aide les poissons) ;
// - jeux à boucle propre (arcade, Galacfish, Boule de neige) : BTPS.tic(cle, dt) dans la boucle ;
// - jeux de la Salle de jeux : BTPS.suivre(() => cle ou "") ;
// puis BTPS.verser(cle, id) à la victoire (crédite et affiche « ⏱️ +N bulles de temps »).
const BTPS = (() => {
  const MAX = 120,
    PAS = 5,
    AC = {},
    SUI = [];
  /* ×2 pendant les 15 premières minutes de la première partie du jour */
  const jour = () => {
    const d = new Date().toDateString();
    let j = st.get("bt:j", null);
    if (!j || j.d !== d) ((j = { d: d, t: Date.now() }), st.set("bt:j", j));
    return j;
  };
  const x2 = () => Date.now() - jour().t < 9e5;
  const plaf = () => (x2() ? 2 * MAX : MAX);
  const un = (c) => {
    const n = st.get(c, 0) || 0,
      p = plaf();
    n < p && st.set(c, Math.min(p, n + (x2() ? 2 : 1)));
  };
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
    for (; AC[c] >= PAS; ) ((AC[c] -= PAS), un(c));
  };
  setInterval(() => {
    document.hidden || idle++;
    if (!actif()) return;
    let on = 0;
    try {
      on = playing && !daily && !INFG && document.querySelector("#app .play, #app [data-temps]");
    } catch (e) {}
    if (!on) ((k = ""), (s = 0));
    else {
      const c = cle(cur, lv);
      if (c !== k) ((k = c), (s = 0));
      if (++s >= PAS) ((s = 0), un(c));
    }
    SUI.forEach((f) => {
      try {
        const c = f();
        c && tic("bt:" + c, 1);
      } catch (e) {}
    });
  }, 1e3);
  const prendreCle = (c) => {
    const n = Math.min(2 * MAX, st.get(c, 0) || 0);
    return (st.set(c, null), delete AC[c], n);
  };
  const toast = (n) => {
    const d = document.createElement("div");
    d.className = "btmp"; // style : petits-messages.css
    d.textContent = "⏱️ +" + n + " bulle" + (n > 1 ? "s" : "") + " de temps";
    d.style.cssText =
      "position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translateX(-50%);z-index:99999;padding:8px 16px;border-radius:999px;background:rgba(10,40,70,.88);color:#fff;font:600 15px system-ui,sans-serif;pointer-events:none;transition:opacity .5s;box-shadow:0 4px 16px rgba(0,0,0,.25)";
    document.body.appendChild(d);
    setTimeout(() => (d.style.opacity = "0"), 2600);
    setTimeout(() => d.remove(), 3200);
  };
  return {
    MAX,
    x2,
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
