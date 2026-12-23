/* 🫧 → icône de bulle, dès le premier affichage (v2080 : inclus tôt, juste après la traduction) */
(() => {
  const E = "🫧",
    SK = /^(SCRIPT|STYLE|TEXTAREA|INPUT|CANVAS|OPTION)$/;
  function fix(n) {
    if (n.nodeType === 3) {
      const p = n.parentNode;
      if (!p || !n.data.includes(E) || SK.test(p.nodeName) || (p.classList && p.classList.contains("cbub")))
        return;
      // v1963 : traduire la phrase entière avant de la couper autour des bulles
      if (window.LangueTrad && !(p.closest && p.closest('[translate="no"],.notranslate'))) {
        const r = window.LangueTrad(n.data);
        r && (n.data = r);
      }
      const f = document.createDocumentFragment();
      n.data.split(E).forEach((t, i) => {
        if (i) {
          const b = document.createElement("span");
          b.className = "cbub";
          b.textContent = E;
          f.appendChild(b);
        }
        t && f.appendChild(document.createTextNode(t));
      });
      p.replaceChild(f, n);
    } else if (n.nodeType === 1 && !SK.test(n.nodeName)) {
      const w = document.createTreeWalker(n, 4),
        L = [];
      let x;
      while ((x = w.nextNode())) L.push(x);
      L.forEach(fix);
    }
  }
  new MutationObserver((m) => {
    for (const r of m) {
      if (r.type === "characterData") fix(r.target);
      else r.addedNodes.forEach(fix);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  fix(document.body);
})();
