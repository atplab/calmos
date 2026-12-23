/* Ordinateur : quand un jeu dépasse le bas de la fenêtre (petit portable, fenêtre basse, grande grille), tout l'écran
   est réduit juste assez pour qu'on voie le jeu en entier : la page d'un jeu ne défile pas, la dernière rangée était
   hors de portée. Il ne regrandit que si beaucoup de place se libère ; retour à la normale en sortant du jeu.
   Rien sur téléphone ni tablette (GrandEcran.possible y est faux). */
(() => {
  if (!GrandEcran.possible) return;
  const MIN = 0.62,
    // Jeux plein écran qui cachent ce qui dépasse : tout leur contenu doit tenir (cuisine, Carcaché).
    PLEIN = "#app .kzg:not(.kzlb), #app .ccs";
  let cle = "",
    f = 1,
    fige = !1, // jeu qui prend toute la hauteur qu'on lui donne : le réduire n'y change rien
    w = 0,
    h = 0;
  const jeu = () => {
    try {
      return cur && (document.querySelector(PLEIN) || (playing && document.querySelector("#app .play")))
        ? cur + ":" + (typeof L !== "undefined" ? L : "")
        : "";
    } catch (e) {
      return "";
    }
  };
  // Bas du contenu utile : cadre du jeu, boutons, toiles, sauf ce qui est dans une zone qui défile toute seule.
  function bas() {
    let b = 0;
    const k = document.querySelector(PLEIN);
    if (k) return k.scrollHeight > k.clientHeight + 1 ? k.getBoundingClientRect().top + k.scrollHeight : innerHeight - 5;
    for (const e of document.querySelectorAll("#app .glass.play, #app .play button, #app .play canvas")) {
      const r = e.getBoundingClientRect();
      if (r.width < 4 || r.height < 4 || r.bottom <= b || r.top > 4 * innerHeight) continue;
      let p = e.parentElement,
        seul = !1;
      for (; p && p.id !== "app"; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (s.overflowY === "auto" || s.overflowY === "scroll" || s.position === "fixed" || s.visibility === "hidden") {
          seul = !0;
          break;
        }
      }
      seul || (b = r.bottom);
    }
    return b;
  }
  function voir() {
    const k = jeu();
    if (k !== cle || innerWidth * GrandEcran.z !== w || innerHeight * GrandEcran.z !== h) {
      // nouvelle partie, ou fenêtre changée : on repart de la taille normale
      if (Math.abs(innerWidth * GrandEcran.z - w) > 2 || Math.abs(innerHeight * GrandEcran.z - h) > 2 || k !== cle) {
        cle = k;
        f = 1;
        fige = !1;
        GrandEcran.reduire(1);
      }
      w = innerWidth * GrandEcran.z;
      h = innerHeight * GrandEcran.z;
    }
    if (!k || fige) return;
    // Une consigne ou une rangée a disparu : on rend la place, si le gain se voit.
    if (f < 1) {
      const r = (bas() + 4) / innerHeight;
      if (r > 0.3 && r < 0.92) GrandEcran.reduire((f = Math.min(1, (f / r) * 0.995)));
    }
    for (let i = 0; i < 4; i++) {
      const b = bas() + 4,
        r = b / innerHeight;
      if (r <= 1 || f <= MIN) return;
      const avant = f;
      f = Math.max(MIN, (f / r) * 0.995);
      GrandEcran.reduire(f);
      if ((bas() + 4) / innerHeight > r - 0.01) {
        f = avant;
        fige = !0;
        return GrandEcran.reduire(f);
      }
    }
  }
  let t = 0;
  const bientot = () => {
    voir();
    clearTimeout(t);
    t = setTimeout(voir, 350); // polices, images, rangées posées après coup
  };
  const go = () => {
    const a = document.getElementById("app");
    a && new MutationObserver(bientot).observe(a, { childList: !0 });
    addEventListener("click", () => f < 1 && (clearTimeout(t), (t = setTimeout(voir, 450))));
    addEventListener("resize", (e) => e.isTrusted && setTimeout(voir, 60));
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
})();
