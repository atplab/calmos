/* Téléphone et tablette (v2189) : quand un jeu dépasse le bas de l'écran (petit écran, affichage agrandi dans les réglages du téléphone),
   il est réduit juste assez pour finir au-dessus de la barre de navigation. Un jeu ne défile pas : la dernière rangée était hors de portée.
   - jeux faits de cases et de boutons : zoom CSS du cadre (#app > .play, jamais la barre du haut), posé sur le cadre lui-même :
     un nouveau cadre naît toujours à la taille normale, sinon un jeu qui mesure sa place à l'ouverture se tromperait ;
   - cuisine : zoom du comptoir (.kzk) ; Carcaché : taille des cartes (--cck).
   Jeux dessinés sur une toile : ils calculent leur hauteur eux-mêmes (basLibre()). Ordinateur : ajuster-jeu.js. */
/* hauteur que la barre du téléphone laisse à la page */
window.basLibre = () => innerHeight - (window.NBGARDE ? NBGARDE.nb() : SAB());
(() => {
  if (GrandEcran.possible || !("currentCSSZoom" in Element.prototype)) return;
  const MIN = { tz: 0.6, kz: 0.6, cc: 0.42 },
    JEUX = "croises,ana,mots,caches,phrase,wordle,memo,maze,chess,draughts,scrabble,sudoku,tournade,flow,nono,g2048,blocs"
      .split(",")
      .map((j) => "#app > .play.pg-" + j)
      .join(),
    app = document.getElementById("app");
  let cle = "",
    f = 1,
    cadre = null,
    large = 0,
    der = null;
  /* place d'origine d'un élément, sans la levée posée par barre-navigation.js */
  const bas = (e) => {
    let b = e.getBoundingClientRect().bottom;
    for (let x = e; x && x !== app; x = x.parentElement) b += +((x.dataset && x.dataset.nbm === "t" && x.dataset.nbl) || 0);
    return b;
  };
  /* ce qui est à l'écran : [élément réduit, place voulue, place permise] */
  const mesure = () => {
    const L = basLibre() - 4,
      cc = document.querySelector("#app .ccs");
    if (cc) return ["cc", cc.scrollHeight, cc.clientHeight + 1];
    const k = document.querySelector("#app .kzg:not(.kzlb) .kzk");
    if (k) {
      const g = k.closest(".kzg"),
        h = k.getBoundingClientRect().top + g.scrollTop,
        d = k.querySelector(".kzin") || k.lastElementChild;
      return ["kz", d.getBoundingClientRect().bottom + g.scrollTop - h, L - h];
    }
    const p = document.querySelector(JEUX);
    /* Mot du jour fini : le classement est une liste qui défile, jamais réduite */
    if (!p || p.querySelector("#wdtir")) return null;
    const h = Math.max(p.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(p).marginTop) || 0), 0);
    let b = bas(p);
    for (const e of p.querySelectorAll(":scope > .mz-k, :scope > .cha")) b = Math.max(b, bas(e));
    return ["tz", b + scrollY - h, L - h, p];
  };
  const poser = (v, m) => {
    f = v;
    const pose = (n, oui) => (oui && v < 1 ? app.style.setProperty(n, v) : app.style.removeProperty(n));
    pose("--ktz", m === "kz");
    pose("--cck", m === "cc");
    if (!cadre) return;
    const t = m === "tz" && v < 1;
    cadre.style.zoom = t ? v : "";
    /* échecs, dames, mémoire : le plateau prend toute la largeur, il faut donc rétrécir le cadre entier et pas seulement ses textes */
    if (cadre.matches(".pg-chess,.pg-draughts,.pg-memo")) {
      cadre.style.maxWidth = t ? large + "px" : "";
      t ? cadre.style.setProperty("margin-inline", "auto", "important") : cadre.style.removeProperty("margin-inline");
    }
  };
  const voir = () => {
    const k = [typeof cur === "undefined" ? "" : cur, typeof lv === "undefined" ? "" : lv, innerWidth, innerHeight].join();
    if (k !== cle) {
      cle = k;
      f < 1 && poser(1);
      cadre = null;
    }
    for (let i = 0; i < 6; i++) {
      const m = mesure();
      if (!m) return f < 1 && poser(1);
      if (m[3] && m[3] !== cadre) ((cadre = m[3]), (f = 1), (large = cadre.offsetWidth));
      if (m[1] <= m[2] || f <= MIN[m[0]]) return;
      poser(+Math.max(MIN[m[0]], Math.min(f - 0.01, f * (m[2] / m[1]))).toFixed(3), m[0]);
    }
  };
  /* un nouvel écran : tout de suite, avant l'image suivante (on ne voit pas le jeu rapetisser) ; un détail qui change : 5 fois par seconde au plus */
  let tard = 0;
  const bientot = () => {
    if (der) return;
    der = requestAnimationFrame(() => ((der = null), voir()));
  };
  new MutationObserver((l) => {
    if (l.some((m) => m.target === app)) return bientot();
    tard || (tard = setTimeout(() => ((tard = 0), voir()), 200));
  }).observe(app, { childList: !0, subtree: !0 });
  /* avant les jeux qui se redessinent au changement de taille : ils mesurent à la taille normale */
  addEventListener("resize", () => ((cle = ""), f < 1 && poser(1), bientot()), !0);
  document.fonts && document.fonts.ready && document.fonts.ready.then(bientot);
})();
