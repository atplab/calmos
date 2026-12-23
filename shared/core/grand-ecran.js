/* Ordinateur, grande fenêtre : toute l'appli est agrandie d'un coup, comme avec « Ctrl + » (zoom CSS sur la page).
   Les écrans sont dessinés pour une fenêtre d'environ 1280 × 750 ; sur 1920 × 950, tout y était minuscule.
   Pour le reste du code rien ne change : tailles de fenêtre, souris, rectangles et unités vw/vh sont ramenés à la
   fenêtre « virtuelle », seuils des @media compris (1920 / 1,27 = 1512 px…), donc jeux, toiles et mises en page se calculent comme avant.
   Jamais sur téléphone ni tablette (rien n'est branché), ni si le navigateur ne fait pas ce qu'on attend (essai au
   démarrage : sinon, échelle 1 comme avant). window.GrandEcran = { z, choisir(v), choix } ; clé locale « calmos-taille »
   (0 = automatique). */
window.GrandEcran = (() => {
  const BASE = [1280, 750],
    MAX = 2.4,
    CLE = "calmos-taille";
  const API = { z: 1, choix: 0, possible: false, styles: () => {}, choisir: () => {}, reduire: () => {} };
  try {
    if (matchMedia("(pointer:coarse)").matches || !("currentCSSZoom" in Element.prototype)) return API;
  } catch (e) {
    return API;
  }
  const lire = (o, k) => {
    while (o && !Object.getOwnPropertyDescriptor(o, k)) o = Object.getPrototypeOf(o);
    const d = o && Object.getOwnPropertyDescriptor(o, k);
    return d && d.get ? [o, d] : null;
  };
  const racine = document.documentElement,
    nat = {};
  for (const k of ["innerWidth", "innerHeight", "devicePixelRatio", "scrollX", "scrollY", "pageXOffset", "pageYOffset"])
    nat[k] = lire(window, k);
  if (!nat.innerWidth || !nat.innerHeight || !nat.devicePixelRatio) return API;
  const W = () => nat.innerWidth[1].get.call(window),
    H = () => nat.innerHeight[1].get.call(window),
    D = () => nat.devicePixelRatio[1].get.call(window);
  let Z = 1,
    branche = false,
    dpr = D();

  // ---------- unités vw / vh ----------
  // Dans une page agrandie, 100vh vaudrait 100 % de la fenêtre × l'échelle : on divise par --zp.
  const UNITE = /\/\*[\s\S]*?\*\/|url\(\s*(?:"[^"]*"|'[^']*'|[^)"']*)\s*\)|"[^"]*"|'[^']*'|(?<![\w#.])(-?\d*\.?\d+[dsl]?v(?:h|w|min|max))(?![\w-])/g;
  const css = (t) => t.replace(UNITE, (m, u) => (u ? `calc(${u} / var(--zp, 1))` : m));
  function styles() {
    if (!branche) return;
    for (const s of document.querySelectorAll("style:not([data-zp])")) {
      if (document.readyState === "loading" && !s.nextSibling) continue; // peut-être encore en cours de lecture
      s.dataset.zp = "";
      const t = s.textContent,
        n = css(t);
      n !== t && (s.textContent = n);
      s.sheet && chercher(s.sheet.cssRules);
    }
    seuils();
  }
  // Seuils des @media : le navigateur les compare à la vraie fenêtre, on les multiplie donc par l'échelle. Sinon une page
  // de 1920 × 950 (750 px « virtuels » de haut) recevait la mise en page des grandes hauteurs, et le bas sortait de l'écran.
  let medias = [];
  const PX = /(\d*\.?\d+)px/g;
  function chercher(l) {
    for (const r of l) {
      if (r.media && /(width|height)/.test(r.media.mediaText) && !/device/.test(r.media.mediaText)) medias.push([r, r.media.mediaText, 1]);
      if (r.cssRules && !r.selectorText) chercher(r.cssRules);
    }
  }
  function seuils() {
    medias = medias.filter(([r]) => r.parentStyleSheet && r.parentStyleSheet.ownerNode && r.parentStyleSheet.ownerNode.isConnected);
    for (const m of medias)
      if (m[2] !== Z) {
        m[2] = Z;
        m[0].media.mediaText = Z === 1 ? m[1] : m[1].replace(PX, (_, v) => +(v * Z).toFixed(2) + "px");
      }
  }
  API.css = (t) => (branche ? css(t) : t);
  API.styles = styles;

  // ---------- mesures ramenées à la fenêtre virtuelle ----------
  function brancher() {
    if (branche) return;
    branche = true;
    const getter = (proto, k, f) => {
      const l = lire(proto, k);
      if (!l) return;
      const g = l[1].get;
      Object.defineProperty(l[0], k, { ...l[1], get() { return f(g.call(this), this); } });
    };
    for (const k of ["innerWidth", "innerHeight"]) {
      const g = nat[k][1].get;
      Object.defineProperty(window, k, { configurable: true, enumerable: true, get: () => Math.round(g.call(window) / Z), set() {} });
    }
    Object.defineProperty(window, "devicePixelRatio", { configurable: true, enumerable: true, get: () => D() * Z, set() {} });
    const div = (v) => v / Z;
    // Seulement les vrais événements : ceux que l'appli fabrique (manette) sont déjà dans la fenêtre virtuelle.
    const ev = (v, e) => (e.isTrusted ? v / Z : v);
    for (const k of ["clientX", "clientY", "x", "y", "pageX", "pageY", "movementX", "movementY"]) getter(MouseEvent.prototype, k, ev);
    if (window.Touch) for (const k of ["clientX", "clientY", "pageX", "pageY"]) getter(Touch.prototype, k, div);
    if (window.VisualViewport) for (const k of ["width", "height", "offsetLeft", "offsetTop", "pageLeft", "pageTop"]) getter(VisualViewport.prototype, k, div);
    const boite = (r) => (Z === 1 ? r : new DOMRect(r.x / Z, r.y / Z, r.width / Z, r.height / Z));
    for (const P of [Element.prototype, Range.prototype]) {
      const un = P.getBoundingClientRect,
        tous = P.getClientRects;
      P.getBoundingClientRect = function () { return boite(un.call(this)); };
      P.getClientRects = function () {
        const l = tous.call(this);
        return Z === 1 ? l : Array.from(l, boite);
      };
    }
    // Défilement de la page (celui des éléments, lui, est déjà en pixels de l'élément).
    for (const k of ["scrollX", "scrollY", "pageXOffset", "pageYOffset"]) {
      const g = nat[k][1].get;
      Object.defineProperty(window, k, { configurable: true, enumerable: true, get: () => g.call(window) / Z, set() {} });
    }
    for (const k of ["scrollTo", "scroll", "scrollBy"]) {
      const f = window[k];
      window[k] = (x, y) =>
        x && typeof x === "object"
          ? f.call(window, { ...x, ...(x.left != null && { left: x.left * Z }), ...(x.top != null && { top: x.top * Z }) })
          : f.call(window, x * Z, y * Z);
    }
    for (const k of ["clientWidth", "clientHeight", "scrollWidth", "scrollHeight"]) getter(racine, k, (v, e) => (e === racine ? v / Z : v));
    const st = Object.getOwnPropertyDescriptor(Element.prototype, "scrollTop");
    Object.defineProperty(racine, "scrollTop", { configurable: true, get: () => st.get.call(racine) / Z, set: (v) => st.set.call(racine, v * Z) });
    for (const k of ["elementFromPoint", "elementsFromPoint"]) {
      const f = Document.prototype[k];
      Document.prototype[k] = function (x, y) { return f.call(this, x * Z, y * Z); };
    }
    const ctm = SVGGraphicsElement.prototype.getScreenCTM;
    SVGGraphicsElement.prototype.getScreenCTM = function () {
      const m = ctm.call(this);
      if (!m || Z === 1) return m;
      const s = (this.ownerSVGElement || this).createSVGMatrix();
      s.a = s.d = 1 / Z;
      return s.multiply(m);
    };
    // Feuilles de style de la page, au fur et à mesure (tête, corps, et celles que les jeux ajoutent).
    const mo = new MutationObserver((l) => {
      for (const m of l)
        for (const n of m.addedNodes) {
          if (n === document.body) mo.observe(n, { childList: true });
          if (n.nodeName === "STYLE" || n.nodeName === "BODY" || n.nodeName === "SCRIPT") return styles();
        }
    });
    for (const n of [racine, document.head, document.body]) n && mo.observe(n, { childList: true });
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", styles) : styles();
  }

  // ---------- échelle ----------
  // Zoom du navigateur (Ctrl +) déjà en place au chargement : on ne l'annule pas.
  const PAS = [1.1, 1.25, 1.5, 1.75, 2, 2.5, 3];
  const zoomNav = () => {
    const r = window.outerWidth / W();
    return PAS.find((p) => Math.abs(r / p - 1) < 0.015) || 1;
  };
  function calcul() {
    const n = zoomNav();
    let z = API.choix || (W() < 1100 ? 1 : Math.min((W() * n) / BASE[0], (H() * n) / BASE[1], MAX));
    if (!API.choix && z < 1.06) z = 1;
    z *= F;
    return z === 1 ? 1 : W() / Math.round(W() / z); // largeur virtuelle entière
  }
  function poser(z) {
    if (z === Z) return;
    z !== 1 && brancher();
    Z = API.z = z;
    racine.style.zoom = z === 1 ? "" : z;
    racine.style.setProperty("--zp", z);
    branche && seuils();
  }
  // Fenêtre basse : un jeu qui dépasse est réduit juste assez pour tenir (shared/ui/ajuster-jeu.js). f = 0 à 1.
  let F = 1;
  function reduire(f) {
    if (Math.abs(f - F) < 0.004) return;
    F = f;
    poser(calcul());
    dispatchEvent(new Event("resize"));
  }
  function choisir(v) {
    API.choix = v;
    try {
      v ? localStorage.setItem(CLE, v) : localStorage.removeItem(CLE);
    } catch (e) {}
    poser(calcul());
    dispatchEvent(new Event("resize"));
  }
  // Le navigateur fait-il ce qu'on attend ? (rectangles et unités vw multipliés par l'échelle)
  function essai() {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;left:10px;top:0;width:100vw;height:20px;visibility:hidden;pointer-events:none";
    racine.appendChild(d);
    racine.style.zoom = 2;
    const r = d.getBoundingClientRect(),
      ok = Math.abs(r.left - 20) < 1 && Math.abs(r.height - 40) < 1 && Math.abs(r.width / W() - 2) < 0.05;
    racine.style.zoom = "";
    d.remove();
    return ok;
  }
  try {
    if (!essai()) return API;
    API.possible = true;
    API.choix = Math.min(MAX, Math.max(0, +localStorage.getItem(CLE) || 0));
    API.choisir = choisir;
    API.reduire = reduire;
    poser(calcul());
    addEventListener(
      "resize",
      (e) => {
        if (!e.isTrusted) return;
        const d = D(),
          zoome = Math.abs(d - dpr) > 0.01;
        dpr = d;
        zoome || poser(calcul()); // « Ctrl + » pendant la visite : l'échelle ne bouge pas, le zoom se voit
      },
      true,
    );
  } catch (e) {}
  return API;
})();
