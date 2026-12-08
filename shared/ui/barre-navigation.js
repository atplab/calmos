// Barre de navigation du téléphone (v1712) : filet de sécurité. Quand la barre existe (--nb > 0), tout bouton visible
// qui passe dessous (et qu'on ne peut pas faire défiler plus haut) est remonté 1 px au-dessus d'elle :
//  - s'il est dans un calque positionné (fixed/absolute) de moins de la moitié de l'écran : ce calque glisse vers le haut (propriété translate) ;
//  - s'il est dans un écran plein (fixed/absolute qui touche le bas) : cet écran reçoit un padding-bottom en plus.
// Les éléments qui débordent volontairement sous l'écran (tiroirs, cartes qui dépassent) ne sont pas touchés.
(() => {
  // v1727 : sur Android, si la page ne descend pas jusqu'en bas de l'écran (WebView arrêtée au-dessus de la barre du
  // téléphone), l'encart signalé par env()/Capacitor est déjà hors de la page : --nbk = 0 pour ne pas le compter 2 fois.
  const brut = document.createElement("div");
  brut.style.cssText =
    "position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:max(env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px))";
  const dessous = () => {
    if (!/Android/i.test(navigator.userAgent)) return;
    if (!brut.isConnected) document.body.appendChild(brut);
    const b = brut.getBoundingClientRect().height,
      hors = b > 0 && screen.height - innerHeight >= b - 2;
    const v = hors ? "0" : "";
    if (document.documentElement.style.getPropertyValue("--nbk") !== v)
      v ? document.documentElement.style.setProperty("--nbk", v) : document.documentElement.style.removeProperty("--nbk");
  };
  const SEL = 'button,[data-a],input,select,textarea,a[href],[role="button"],.chip';
  const sonde = document.createElement("div");
  sonde.style.cssText = "position:fixed;left:0;top:0;width:0;height:var(--nb1);visibility:hidden;pointer-events:none";
  const nb = () => {
    if (!sonde.isConnected) document.body.appendChild(sonde);
    return sonde.getBoundingClientRect().height;
  };
  const MON = new Set(); // éléments modifiés par ce module
  const posi = (s) => s.position === "fixed" || s.position === "absolute";
  const levee = (e) => +(e.dataset.nbl || 0);
  const reste = (e) => {
    for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) {
      const s = getComputedStyle(x);
      if (s.position === "fixed") return 0;
      if (/(auto|scroll)/.test(s.overflowY) && x.scrollHeight > x.clientHeight + 1) return x.scrollHeight - x.clientHeight - x.scrollTop;
    }
    const d = document.scrollingElement;
    return d.scrollHeight - d.clientHeight - d.scrollTop;
  };
  const vis = (e) =>
    e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : !!e.offsetParent;
  const poser = (t, v) => {
    if (t.dataset.nbm === "p") {
      const p0 = t.dataset.nbp0;
      t.style.paddingBottom = v ? `calc(${p0} + ${v}px)` : t.dataset.nbpi || "";
    } else t.style.translate = v ? `0 ${-v}px` : "";
    if (v) t.dataset.nbl = v;
    else {
      delete t.dataset.nbl;
      delete t.dataset.nbm;
      delete t.dataset.nbp0;
      delete t.dataset.nbpi;
      MON.delete(t);
    }
  };
  let ecrit = 0;
  const scan = () => {
    dessous();
    const n = nb();
    ecrit = 1;
    try {
      if (!n) return MON.forEach((t) => poser(t, 0));
      const H = innerHeight,
        lim = H - n,
        besoin = new Map();
      for (const e of document.querySelectorAll(SEL)) {
        if (e === sonde || e.closest("#nav")) continue;
        const r = e.getBoundingClientRect();
        if (r.height < 2 || r.width < 2 || r.top >= H) continue;
        // position d'origine = position actuelle + levées déjà posées sur ses ancêtres
        let deja = 0;
        for (let x = e; x; x = x.parentElement) if (x.dataset && x.dataset.nbl) deja += levee(x);
        const b0 = r.bottom + deja;
        if (b0 <= lim + 0.5 || b0 > H + 2 || !vis(e)) continue;
        if (reste(e) >= b0 - lim) continue;
        // calque à remonter
        let t = null,
          mode = "";
        for (let x = e; x && x !== document.body; x = x.parentElement) {
          const s = getComputedStyle(x);
          if (!posi(s)) continue;
          const rx = x.getBoundingClientRect();
          if (rx.height < H * 0.5) {
            if (x.style.translate && !x.dataset.nbl) break; // déjà déplacé par le jeu : on n'y touche pas
            ((t = x), (mode = "t"));
          } else if (rx.bottom + (x.dataset.nbm === "t" ? levee(x) : 0) >= H - 1) ((t = x), (mode = "p"));
          break;
        }
        if (!t) continue;
        // levées posées au-dessus du calque (elles le déplacent déjà)
        let haut = 0;
        for (let x = t.parentElement; x; x = x.parentElement) if (x.dataset && x.dataset.nbl) haut += levee(x);
        const v = Math.ceil(b0 - lim - haut);
        if (v <= 0) continue;
        const a = besoin.get(t);
        if (!a || a[0] < v) besoin.set(t, [v, mode]);
      }
      MON.forEach((t) => besoin.has(t) || !t.isConnected || poser(t, 0));
      [...MON].forEach((t) => t.isConnected || MON.delete(t));
      besoin.forEach(([v, mode], t) => {
        if (levee(t) === v && t.dataset.nbm === mode) return;
        if (!MON.has(t)) {
          t.dataset.nbm = mode;
          if (mode === "p") {
            t.dataset.nbpi = t.style.paddingBottom || "";
            t.dataset.nbp0 = getComputedStyle(t).paddingBottom;
          }
          MON.add(t);
        }
        poser(t, v);
      });
    } finally {
      setTimeout(() => (ecrit = 0));
    }
  };
  let tm = 0,
    der = 0;
  const plus = () => {
    if (tm) return;
    const d = Math.max(60, 350 - (performance.now() - der));
    tm = setTimeout(() => {
      tm = 0;
      der = performance.now();
      if (!document.hidden) scan();
    }, d);
  };
  const go = () => {
    new MutationObserver(() => ecrit || plus()).observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "hidden", "open"],
    });
    addEventListener("resize", plus);
    addEventListener("scroll", plus, { passive: true, capture: true });
    setInterval(plus, 1500);
    plus();
  };
  document.body ? go() : addEventListener("DOMContentLoaded", go);
  window.NBGARDE = { scan, nb };
})();
