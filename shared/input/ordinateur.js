/* Ordinateur (vraie souris) : ce qui manquait pour jouer sans écran tactile.
   - Échap = le bouton retour (même chaîne que le bouton retour d'Android, window.__calmosBack) ; une fenêtre ouverte
     se ferme d'abord. Un jeu qui se sert déjà d'Échap (pause, plonger…) la garde : on regarde ses abonnements Input.
   - Entrée, quand rien n'est choisi au clavier : le bouton principal de l'écran (Niveau suivant, Jouer, Continuer…).
   - Molette sur une rangée qui défile de côté : elle défile, si la page n'a rien à faire défiler à cet endroit.
   - Glisser une image ou un lien avec la souris ne lance plus le « fantôme » du navigateur.
   Rien n'est branché sur téléphone ni tablette. */
(() => {
  if (!Appareil.souris()) return;
  document.documentElement.classList.add("souris");
  const vu = (e) => {
    if (!e || !e.isConnected || e.disabled) return !1;
    const r = e.getBoundingClientRect(),
      s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.pointerEvents !== "none" && +s.opacity > 0.05;
  };
  const saisie = (e) => e && (e.isContentEditable || (/^(INPUT|TEXTAREA|SELECT)$/.test(e.nodeName) && !/^(button|checkbox|radio|range)$/.test(e.type)));
  const libre = (action, touche) =>
    !Input.abos.some((a) => (!a.opts.actif || a.opts.actif()) && (!a.opts.cible || a.opts.cible.isConnected !== !1) && ((a.liste && a.liste.includes(action)) || (a.opts.touches && touche in a.opts.touches)));

  // ---------- fenêtre ouverte par-dessus l'écran ----------
  const FEN =
    "#lgdep,#famlock,#apsc,#ntt,#apm,#semo,#dsbv,#rsmo,.sfr,.pv-ov,.pou-cad,#db.plein,[aria-modal=true],[role=dialog],[role=alertdialog]";
  function fenetre() {
    const x = innerWidth / 2,
      y = innerHeight / 2;
    // L'élément du dessus au centre, s'il appartient à une fenêtre (pas à la page elle-même).
    for (const e of document.elementsFromPoint(x, y)) {
      const f = e.closest(FEN);
      if (f && vu(f)) return f;
      const c = getComputedStyle(e);
      if (c.position === "fixed" && !e.closest("#app") && e.offsetWidth >= innerWidth * 0.9 && e.offsetHeight >= innerHeight * 0.9 && c.pointerEvents !== "none")
        return e;
      if (e.id === "app") break;
    }
    return null;
  }
  const FERME = /^(reprendre|fermer|annuler|non( merci)?|plus tard|pas maintenant|merci ?!?|compris|ok|retour|continuer|[✕×x])$/i;
  function boutonFermer(f) {
    const bs = [...f.querySelectorAll("button,[role=button],a[data-a]")].filter(vu);
    return (
      bs.find((b) => /^(fermer|close)\b/i.test(b.getAttribute("aria-label") || "")) ||
      bs.find((b) => FERME.test((b.textContent || "").trim())) ||
      null
    );
  }
  function echap() {
    // Même règle que la touche Retour d'Android (shared/ui/touche-retour.js) : la fenêtre du dessus d'abord.
    if (window.__calmosBack === BASE && "function" == typeof bkFen && bkFen()) return !0;
    const f = fenetre();
    if (f && !f.closest("#app")) {
      if (window.__calmosBack !== BASE && window.__calmosBack.__pc !== BASE) return window.__calmosBack();
      const b = boutonFermer(f);
      if (b) return (b.click(), !0);
      return retour();
    }
    const d = f && boutonFermer(f);
    if (d) return (d.click(), !0);
    return retour();
  }
  let BASE = null;
  const retour = () => {
    const j = document.querySelector('#app [data-a="jdaq"]'); // jardin : retour à l'aquarium, pas à l'accueil
    if (j && vu(j)) return (j.click(), !0);
    window.__echap = 1; // pas de message « Appuie encore pour quitter » : Échap ne quitte jamais l'appli
    try {
      if (window.__calmosBack && window.__calmosBack()) return !0;
      // Écrans dont le retour a son propre nom (ludothèque, arcade, échecs, dames…).
      const b = [...document.querySelectorAll("#app .back")].find(vu);
      return b ? (b.click(), !0) : !1;
    } finally {
      window.__echap = 0;
    }
  };

  // ---------- bouton principal ----------
  const PRINCIPAL = [
    ".vwb .vwn",
    "[role=dialog] .nxb",
    ".nxb",
    ".ctm-otap",
    ".ctm-pouv",
    ".ctm-tout",
    "#app .rc .rc-go",
    "#app [data-a=play]:not(.lv)",
  ];
  const TITRE = /^(jouer|continuer|commencer|niveau suivant|suivant|reprendre|histoire|c’est parti|ouvrir)\b/i;
  function principal() {
    const f = fenetre(),
      ou = f || document;
    for (const s of PRINCIPAL) {
      const b = [...ou.querySelectorAll(s)].find(vu);
      if (b) return b;
    }
    return [...ou.querySelectorAll("button")].find((b) => TITRE.test((b.innerText || "").trim()) && vu(b)) || null;
  }

  addEventListener("DOMContentLoaded", () => setTimeout(() => (BASE = window.__calmosBack), 0));
  addEventListener(
    "keydown",
    (e) => {
      if (!e.isTrusted || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return;
      const a = document.activeElement;
      if (e.key === "Escape") {
        if (document.fullscreenElement) return;
        if (saisie(a) && !fenetre()) return a.blur();
        if (!fenetre() && !libre("annuler", "Escape")) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        echap();
      } else if (e.key === "Tab") {
        // Fenêtre ouverte : Tab reste dedans (sinon il se promène dans la page cachée derrière).
        const f = fenetre();
        if (!f || f.closest("#app")) return;
        const l = [...f.querySelectorAll('button,a[href],input,select,textarea,summary,[tabindex]:not([tabindex="-1"])')].filter((x) => vu(x));
        if (!l.length) return;
        const i = l.indexOf(a),
          j = i < 0 ? (e.shiftKey ? l.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + l.length) % l.length;
        e.preventDefault();
        l[j].focus();
      } else if (e.key === "Enter" || (e.key === " " && fenetre() && libre("sauter", " "))) {
        if ((a && a !== document.body && a !== document.documentElement && a.id !== "app") || (!fenetre() && !libre("valider", "Enter"))) return;
        const b = principal();
        b && (e.preventDefault(), e.stopImmediatePropagation(), b.click());
      }
    },
    !0,
  );

  // ---------- molette sur une rangée horizontale ----------
  const defile = (e, axe) => {
    const o = getComputedStyle(e)["overflow" + axe];
    return (o === "auto" || o === "scroll") && (axe === "X" ? e.scrollWidth - e.clientWidth : e.scrollHeight - e.clientHeight) > 2;
  };
  addEventListener(
    "wheel",
    (e) => {
      if (e.defaultPrevented || e.deltaX || !e.deltaY || e.ctrlKey || e.shiftKey) return;
      const page = document.documentElement;
      if (page.scrollHeight - page.clientHeight > 4) return;
      for (let n = e.target; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
        if (defile(n, "Y")) return;
        if (defile(n, "X")) return void (n.scrollLeft += e.deltaMode ? e.deltaY * 30 : e.deltaY);
      }
    },
    { passive: !0 },
  );
  addEventListener("dragstart", (e) => /^(IMG|A|CANVAS|svg|image)$/.test(e.target.nodeName || "") && e.preventDefault());
})();
