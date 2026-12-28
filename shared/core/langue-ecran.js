/* v1946 : traduction automatique de l'écran. Hors français, tout texte affiché (nœud texte, aria-label, title,
   placeholder) dont la version française exacte est dans le dictionnaire est remplacé, même s'il n'est pas entouré
   de T(). Les clés avec {x} servent de modèles : "Niveau {n}" traduit « Niveau 12 » ; {nom…} accepte un nom propre gardé tel quel.
   Exclure une zone (noms de joueurs, messages, mots d'un jeu de mots) : attribut translate="no" ou classe notranslate. */
(() => {
  if (Langue.code === "fr") return;
  const D = LANGUES[Langue.code].mots,
    MOD = [];
  const modeles = (D, MOD) => {
  for (const k in D)
    if (/\{\w+\}/.test(k)) {
      const noms = [];
      const re = new RegExp(
        "^" +
          k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{(\w+)\\?\}/g, (m, n) => (noms.push(n), "(.+?)")) +
          "$",
      );
      MOD.push([re, noms, D[k], k.replace(/\{\w+\}/g, "").length]);
    }
  // v1963 : les modèles les plus précis d'abord (« {nom}, Fêtes {n} : … » avant « {nom} : … »)
  MOD.sort((a, b) => b[3] - a[3]);
  };
  modeles(D, MOD);
  const traducteur = (D, MOD) => (s) => {
    const c0 = s.trim();
    if (!c0 || !/[A-Za-zÀ-ÿ]/.test(c0)) return null;
    // v1963 : espaces insécables (Niveau&nbsp;3, « … ») lus comme des espaces ordinaires
    const c = /[\u00a0\u202f]/.test(c0) && !D[c0] ? c0.replace(/[\u00a0\u202f]/g, " ") : c0;
    let r = D[c];
    if (!r)
      for (const [re, noms, t] of MOD) {
        const m = c.match(re);
        // une valeur avec des lettres doit être elle-même traduite, sinon on garderait du français au milieu
        // {nom…} : nom propre (joueur, carte, objet…) gardé tel quel s'il n'est pas au dictionnaire
        if (m && m.slice(1).every((v, i) => !/[A-Za-zÀ-ÿ]/.test(v) || D[v] || /^nom/.test(noms[i]))) {
          r = t.replace(/\{(\w+)\}/g, (x, n) => {
            const i = noms.indexOf(n);
            return i < 0 ? x : D[m[i + 1]] || m[i + 1];
          });
          break;
        }
      }
    return r && r !== c ? s.replace(c0, r) : null;
  };
  const trad = traducteur(D, MOD);
  const ATT = ["aria-label", "title", "placeholder"];
  const non = (el) => el && el.closest && el.closest('[translate="no"],.notranslate,script,style,textarea');
  const suiveur = (trad) => {
  const texte = (n) => {
    if (non(n.parentElement)) return;
    const r = trad(n.nodeValue);
    r && (n.nodeValue = r);
  };
  const attrs = (el) => {
    for (const a of ATT) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) {
        const r = trad(v);
        r && el.setAttribute(a, r);
      }
    }
  };
  const arbre = (root) => {
    if (root.nodeType === 3) return texte(root);
    if (root.nodeType !== 1 || non(root)) return;
    attrs(root);
    const w = document.createTreeWalker(root, 5, {
      acceptNode: (n) =>
        n.nodeType === 1 && /^(SCRIPT|STYLE|TEXTAREA|SVG)$/i.test(n.nodeName)
          ? (/^svg$/i.test(n.nodeName) && !non(n) && attrs(n), 2)
          : n.nodeType === 1 && non(n)
            ? 2
            : 1,
    });
    for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? texte(n) : attrs(n);
    // v1963 : textes des SVG (sans parcourir tout le dessin) : <text>, <tspan>, <title>
    if (root.querySelectorAll)
      for (const el of root.querySelectorAll("svg text, svg tspan, svg title"))
        if (!non(el.parentElement)) for (const c of el.childNodes) c.nodeType === 3 && texte(c);
  };
  /* traduit ce qui est là, puis tout ce qui arrive ou change */
  return (racine) => {
    racine.nodeType === 1 ? arbre(racine) : racine.childNodes.forEach(arbre);
    new MutationObserver((ms) => {
      for (const m of ms)
        if (m.type === "childList") m.addedNodes.forEach(arbre);
        else if (m.type === "characterData") texte(m.target);
        else if (!non(m.target)) attrs(m.target);
    }).observe(racine, { subtree: !0, childList: !0, characterData: !0, attributes: !0, attributeFilter: ATT });
  };
  };
  const go = () => suiveur(trad)(document.body);
  document.body ? go() : document.addEventListener("DOMContentLoaded", go);
  window.LangueTrad = trad;
  /* un jeu avec ses mots à lui (LANGUES.<code>[cle]), cherchés avant ceux de l'app : { dit(phrase), mot(clé), suit(sa racine) } */
  window.LangueJeu = (cle) => {
    const P = LANGUES[Langue.code][cle] || {},
      D2 = Object.assign(Object.create(D), P),
      M2 = [];
    modeles(P, M2);
    const t = traducteur(D2, M2.concat(MOD));
    return { dit: t, mot: (s) => D2[s], suit: suiveur(t) };
  };
  /* v1963 : textes dessinés sur canvas (fillText, strokeText, measureText) traduits aussi, avec un cache. */
  const CACHE = new Map();
  const cv = (s) => {
    if (typeof s !== "string" || !/[A-Za-zÀ-ÿ]/.test(s)) return s;
    let r = CACHE.get(s);
    if (r === undefined) {
      CACHE.size > 4000 && CACHE.clear();
      r = trad(s) || s;
      CACHE.set(s, r);
    }
    return r;
  };
  for (const P of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D])
    if (P && P.prototype)
      for (const f of ["fillText", "strokeText", "measureText"]) {
        const o = P.prototype[f];
        if (typeof o === "function")
          P.prototype[f] = function (t, ...a) {
            return o.call(this, cv(t), ...a);
          };
      }
})();
