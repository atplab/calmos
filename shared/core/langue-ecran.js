/* v1946 : traduction automatique de l'écran. Hors français, tout texte affiché (nœud texte, aria-label, title,
   placeholder) dont la version française exacte est dans le dictionnaire est remplacé, même s'il n'est pas entouré
   de T(). Les clés avec {x} servent de modèles : "Niveau {n}" traduit « Niveau 12 » ; {nom…} accepte un nom propre gardé tel quel.
   Exclure une zone (noms de joueurs, messages, mots d'un jeu de mots) : attribut translate="no" ou classe notranslate. */
(() => {
  if (Langue.code === "fr") return;
  const D = LANGUES[Langue.code].mots,
    MOD = [];
  for (const k in D)
    if (/\{\w+\}/.test(k)) {
      const noms = [];
      const re = new RegExp(
        "^" +
          k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{(\w+)\\?\}/g, (m, n) => (noms.push(n), "(.+?)")) +
          "$",
      );
      MOD.push([re, noms, D[k]]);
    }
  const trad = (s) => {
    const c = s.trim();
    if (!c || !/[A-Za-zÀ-ÿ]/.test(c)) return null;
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
    return r && r !== c ? s.replace(c, r) : null;
  };
  const ATT = ["aria-label", "title", "placeholder"];
  const non = (el) => el && el.closest && el.closest('[translate="no"],.notranslate,script,style,textarea');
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
        n.nodeType === 1 && /^(SCRIPT|STYLE|TEXTAREA|SVG)$/i.test(n.nodeName) ? 2 : n.nodeType === 1 && non(n) ? 2 : 1,
    });
    for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? texte(n) : attrs(n);
  };
  const go = () => {
    arbre(document.body);
    new MutationObserver((ms) => {
      for (const m of ms)
        if (m.type === "childList") m.addedNodes.forEach(arbre);
        else if (m.type === "characterData") texte(m.target);
        else if (!non(m.target)) attrs(m.target);
    }).observe(document.body, { subtree: !0, childList: !0, characterData: !0, attributes: !0, attributeFilter: ATT });
  };
  document.body ? go() : document.addEventListener("DOMContentLoaded", go);
  window.LangueTrad = trad;
})();
