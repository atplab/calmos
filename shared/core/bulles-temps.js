// Bulles de temps : +1 bulle par tranche de 30 s de jeu dans un niveau (pause et arrière-plan exclus).
// Les bulles d'un niveau s'accumulent d'un essai à l'autre (clé bt:<jeu>:<niveau>, plafond 20)
// et sont données à la victoire (win()), puis remises à zéro.
const BTPS = (() => {
  const MAX = 20;
  let k = "",
    s = 0;
  const cle = (g, l) => "bt:" + g + ":" + l;
  setInterval(() => {
    let on = 0;
    try {
      on =
        playing &&
        !daily &&
        !INFG &&
        !document.hidden &&
        !document.documentElement.classList.contains("pzon") &&
        document.querySelector("#app .play");
    } catch (e) {}
    if (!on) return void ((k = ""), (s = 0));
    const c = cle(cur, lv);
    if (c !== k) ((k = c), (s = 0));
    if (++s >= 30) {
      s = 0;
      const n = st.get(c, 0);
      n < MAX && st.set(c, n + 1);
    }
  }, 1e3);
  return {
    MAX,
    // bulles accumulées pour ce niveau, remises à zéro
    prendre(g, l) {
      const c = cle(g, l),
        n = Math.min(MAX, st.get(c, 0) || 0);
      return (st.set(c, null), (k = ""), (s = 0), n);
    },
  };
})();
