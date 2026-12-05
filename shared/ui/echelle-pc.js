window.PCK = function () {
  try {
    return !Appareil.pc()
      ? 1
      : Math.min(1.8, Math.max(1, ((innerHeight || 700) - 86) / 760));
  } catch (e) {
    return 1;
  }
};
window.PCW = function (h) {
  try {
    return !Appareil.pc()
      ? 560
      : Math.max(560, Math.min(1000, Math.round(h * 1.05)));
  } catch (e) {
    return 560;
  }
};
// Hauteur de la barre de navigation du système (retour, accueil…) en bas de l’écran.
window.SAB = () => {
  let p = window.SAB.p;
  if (!p || !p.isConnected) {
    p = window.SAB.p = document.createElement("div");
    p.style.cssText =
      "position:fixed;left:0;bottom:0;width:0;visibility:hidden;pointer-events:none;height:max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))";
    document.body.appendChild(p);
  }
  return p.offsetHeight || 0;
};
