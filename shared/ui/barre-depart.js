/* Barre du bas et boutons de sable dès la première image (v2080, demandé : la barre glissait depuis la gauche à l'ouverture).
   Leurs styles (nbarc, nplc, btnpl, icbul) sont chargés dans <head>, et la vague de la barre (barre-vague.js) juste après elle.
   Ils doivent quand même passer après tous les autres styles, comme avant : styleIci(id), appelé à leur ancienne place dans la
   page, y déplace la balise. L'ordre final des styles ne change donc pas. */
window.styleIci = (id) => {
  const s = document.getElementById(id);
  s && document.currentScript && document.currentScript.before(s);
};
/* v1727 : sur Android, si la page ne descend pas jusqu'en bas de l'écran (WebView arrêtée au-dessus de la barre du
   téléphone), l'encart signalé par env()/Capacitor est déjà hors de la page : --nbk = 0 pour ne pas le compter 2 fois.
   Appelé ici pour la première image, puis par barre-navigation.js. */
window.nbDessous = (() => {
  const brut = document.createElement("div");
  brut.style.cssText =
    "position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))";
  return () => {
    if (!/Android/i.test(navigator.userAgent)) return;
    if (!brut.isConnected) document.body.appendChild(brut);
    const b = brut.getBoundingClientRect().height,
      hors = b > 0 && screen.height - innerHeight >= b - 2;
    const v = hors ? "0" : "";
    if (document.documentElement.style.getPropertyValue("--nbk") !== v)
      v ? document.documentElement.style.setProperty("--nbk", v) : document.documentElement.style.removeProperty("--nbk");
  };
})();
nbDessous();
