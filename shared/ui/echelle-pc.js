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
      "position:fixed;left:0;bottom:0;width:0;visibility:hidden;pointer-events:none;height:var(--nb,0px)";
    document.body.appendChild(p);
  }
  return p.offsetHeight || 0;
};
// Haut d'une toile de jeu d'arcade (barre du haut comprise) + son cadre : 86 px sur ordinateur, mesuré sur téléphone (l'heure prend plus ou moins de place).
window.HAUTJ = (cv) => {
  if (Appareil.pc()) return 86;
  const t = cv ? cv.getBoundingClientRect().top + scrollY : 0;
  return t > 0 && t < 220 ? Math.max(86, Math.ceil(t + 10)) : 86;
};
