/* Clavier du téléphone (v2086) : une seule réponse à « jusqu'où va la partie visible de l'écran ? ».
   Trois façons d'ouvrir le clavier, selon l'appareil :
   - application Android : la page entière est raccourcie (innerHeight baisse d'un coup). Pendant une image ou deux,
     visualViewport retire le clavier UNE DEUXIÈME FOIS : s'y fier faisait sauter le champ trop haut ;
   - site web et iPhone : la page garde sa taille, seul visualViewport baisse ;
   - clavier flottant : rien ne change.
   À la fermeture, le champ perd le focus avant que la page ne regrandisse : CLAV.ouvert() reste vrai jusque-là (0,6 s
   au plus), sinon la page se redessinait en entier dans la petite moitié du haut pendant une image. */
window.CLAV = (() => {
  const S = 120, // en dessous : barre d'adresse, encoche… pas un clavier
    T = 600,
    V = window.visualViewport,
    R = document.documentElement;
  let H = innerHeight, // hauteur sans clavier
    L = innerWidth,
    fin = 0,
    tm = 0;
  const champ = () => {
    const a = document.activeElement;
    return !!a && (a.isContentEditable || "TEXTAREA" === a.tagName || ("INPUT" === a.tagName && !/^(button|checkbox|radio|range|color|file|submit|reset|image|hidden)$/i.test(a.type)));
  };
  const suivre = () => {
    L !== innerWidth && ((L = innerWidth), (H = innerHeight)); // téléphone tourné : ce n'est pas le clavier
    (innerHeight > H || (!champ() && performance.now() >= fin)) && (H = innerHeight);
  };
  const bas = () => (suivre(), H - innerHeight > S || !V ? innerHeight : V.offsetTop + V.height);
  const ouvert = () => H - bas() > S && (champ() || performance.now() < fin);
  /* v2125 : ce que le clavier a retiré à la page (0 s'il est fermé, ou si la page garde sa taille). Une fenêtre qui se
     fige à innerHeight + perdu() ne change pas de taille, donc n'est pas redessinée. */
  const perdu = () => (ouvert() ? Math.max(0, H - innerHeight) : 0);
  /* range le clavier, puis appelle f quand la page a repris sa taille (tout de suite s'il est déjà fermé) */
  const fermer = (f) => {
    const t0 = performance.now(),
      voir = () => (ouvert() && performance.now() - t0 < T ? setTimeout(voir, 40) : f());
    ouvert() && champ() && document.activeElement.blur();
    voir();
  };
  /* Quand le clavier bouge, le téléphone montre un instant une bande vide sous la page : elle prend la couleur du bas de
     la page (tiroir des conversations ou eau de la barre) au lieu du bleu nuit de l'app. Dans l'application Android, la
     bande de l'ouverture est dessinée par le téléphone : CalmosEcran.fond, si cette version de l'application l'a. */
  const teinte = (e) => {
    if (e.closest(".aqadp")) return "#f6ecdc"; // bas de la fiche d'adoption
    if (e.closest(".fw-code")) return "n" === document.body.dataset.tx ? "#051743" : "#0a4767"; // fond de l'eau (fenetres-maree.css)
    if ("crq" === e.id) return document.querySelector(".port.m-nuit") ? "#104b76" : "#125a8a";
    const b = document.elementFromPoint && document.elementFromPoint(innerWidth / 2, innerHeight - 3);
    return b && b.closest("#nav") ? ("n" === document.body.dataset.tx ? "#072357" : "#0a4767") : "";
  };
  const peindre = (c, dessous) => {
    if (true === window.__artf) return; // dans l'artifact, le lecteur reprend cette couleur pour sa barre du haut
    R.style.backgroundColor = c;
    try {
      const P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.CalmosEcran,
        r = P && P.fond && P.fond({ c: dessous });
      r && r.catch && r.catch(() => {});
    } catch (e) {}
  };
  document.addEventListener(
    "focusin",
    (e) => {
      if (!champ()) return;
      clearTimeout(tm);
      const c = ouvert() ? 0 : teinte(e.target);
      0 !== c && peindre(c, c || "#0e0f34");
    },
    !0,
  );
  document.addEventListener(
    "focusout",
    () => {
      fin = performance.now() + T;
      clearTimeout(tm);
      tm = setTimeout(() => champ() || (suivre(), peindre("", "")), T + 100);
    },
    !0,
  );
  addEventListener("resize", suivre);
  return { bas, ouvert, perdu, fermer };
})();
