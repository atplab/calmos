/* Haut de l'écran des jeux sombres, le jour (30 déc. 2026) : la bande derrière l'heure et la batterie suit le jeu au lieu de rester
   turquoise (barre-etat.css). Dans l'app Android, l'heure et la batterie passent en blanc sur ces jeux (SystemBars, dans Capacitor
   depuis la 8, donc sans nouvelle version sur le Play Store), puis reviennent au réglage du téléphone en sortant. */
(() => {
  /* jeux et salons dont le décor sombre couvre tout l'écran, barre comprise */
  const DECOR =
    "#app > :is(.wlf,.arw,.sjw,.sgw,.vzf,.rclb,.plw,.kzg,.peg,.nbl,.nbg,.zrg),#app > .play:is(.pg-planetes,.pg-quiz),#app > .qzs",
    /* vrais lieux (Escale, Ricochets) : le ciel peut être clair, un léger voile garde l'heure lisible */
    LIEU = "#app > .esc,#app > .rcL";
  const b = document.body;
  /* « Le lieu du jeu » (recif-parties.js, reflexion.js) : le haut des décors peints est toujours foncé, dans les parties, les Réglages et le salon de Réflexion */
  const peint = () => ((b.dataset.rcf || b.dataset.rcr) && document.getElementById("rcfd")) || document.querySelector("#app > .rfl.rfd");
  /* couleur du haut d'un fond, si elle est sombre */
  const fond = (e) => {
    const m = getComputedStyle(e).backgroundImage.match(/(rgba?|color)\(([^()]*)\)/);
    if (!m) return "";
    const v = (m[2].match(/-?\d*\.?\d+(e-?\d+)?/g) || []).map(Number);
    const [r, g, u] = m[1] === "color" ? v.slice(0, 3).map((x) => x * 255) : v;
    return 0.299 * r + 0.587 * g + 0.114 * u < 105 ? m[0] : "";
  };
  /* décor de Noël des jeux de table, sur tout l'écran (shared/monde/skins-noel.js) */
  const noel = () => {
    const x = document.getElementById("xfx");
    return x && b.classList.contains("g") && getComputedStyle(x).display !== "none" && !!fond(x);
  };
  let icones = "";
  const heure = (s) => {
    if (s === icones) return;
    const P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.SystemBars;
    if (!P || !P.setStyle) return;
    icones = s;
    try {
      const r = P.setStyle({ style: s, bar: "StatusBar" });
      r && r.catch && r.catch(() => {});
    } catch (e) {}
  };
  const voir = () => {
    let k = "",
      c = "";
    /* le coloriage est en travaux : il garde sa bande */
    const jeu = typeof cur !== "undefined" && cur;
    if (b.dataset.tx === "d" && jeu !== "colorie" && peint()) k = "d";
    else if (b.dataset.tx === "d" && jeu && jeu !== "colorie") {
      if (document.querySelector(LIEU)) k = "l";
      else if (document.querySelector(DECOR) || b.classList.contains("ctOn") || noel()) k = "d";
      else if (b.classList.contains("g") && !b.classList.contains("felt") && (c = fond(b))) k = "c";
    }
    (b.dataset.bst || "") !== k && (k ? (b.dataset.bst = k) : delete b.dataset.bst);
    b.style.getPropertyValue("--bst") !== c && (c ? b.style.setProperty("--bst", c) : b.style.removeProperty("--bst"));
    /* page posée sous la barre par un vieil Android : elle ne passe pas derrière l'heure, on n'y touche pas */
    heure(k && parseFloat(getComputedStyle(b, "::before").height) > 0 ? "DARK" : icones ? "DEFAULT" : "");
  };
  let der = 0;
  const bientot = () => {
    der || (der = requestAnimationFrame(() => ((der = 0), voir())));
  };
  const app = document.getElementById("app");
  app && new MutationObserver(bientot).observe(app, { childList: !0 });
  new MutationObserver(bientot).observe(b, { attributes: !0, attributeFilter: ["class", "data-tx", "data-rcf", "data-rcr"] });
  document.addEventListener("visibilitychange", () => document.hidden || bientot());
  bientot();
})();
