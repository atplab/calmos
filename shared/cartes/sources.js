/* Cartes à collectionner, étape 6 : sources des bouteilles (maquette Sources du canevas « Calmos – Cartes »).
   - Écran de victoire (win() de progression.js, hors défis) : 1 niveau joué ; tous les REGLES.jeuPas niveaux,
     une bouteille au hasard (REGLES.jeuMax par jour) et une seule ligne « Une bouteille a rejoint tes bouteilles ».
   - Niveaux de l'aquarium (clé aq:nv écrite par niveaux-xp.js) : verte, bleue tous les 5, violette tous les 10,
     dorée au 50 ; ligne ajoutée à la carte du niveau. 1re fois sur un appareil = niveau noté, rien de donné.
   - Cadeau du jour : carte de la marée (maree.js) et texte du bouton de la page Jeux.
   Réglage masqué (CT.visible() faux) : les bouteilles arrivent quand même, sans aucune ligne. */
(function () {
  if (typeof CT === "undefined") return;
  const NOM = { p: "Une petite bouteille", v: "Une bouteille verte", b: "Une bouteille bleue", m: "Une bouteille violette", o: "Une bouteille dorée" };
  const ligne = (c, txt, cls) =>
    `<p class="ctv ${cls || ""}" style="--ctv:${{ p: "#cfe7ea", v: "#6fd39b", b: "#8cc1ff", m: "#c5a6ff", o: "#f3c862" }[c] || "#6fd39b"}">${window.ctMiniBouteille ? ctMiniBouteille(c) : ""}<span>${txt}</span></p>`;

  // Victoire : défis exclus (defis.js remplace l'écran par .dffin ou ignore l'appel).
  const brancher = () => {
    if (typeof win !== "function" || win.__ct) return;
    const _w = win;
    win = function () {
      const r = _w.apply(this, arguments);
      try {
        const s = document.querySelector("#app section.story");
        if (s && !document.querySelector(".dffin")) {
          const b = CT.niveauJoue();
          if (b && CT.visible() && !(s.classList.contains("vwb") && window.VW && VW.bouteille(s, b.c))) {
            const p = s.querySelector("p.big");
            p && p.insertAdjacentHTML("afterend", ligne(b.c, "Une bouteille a rejoint tes bouteilles"));
          }
        }
      } catch (e) {}
      return r;
    };
    win.__ct = 1;
  };

  // Aquarium : niveau atteint.
  const aqNiveau = () => (window.AQXP && typeof AQXP.niveau === "function" ? +st.get("aq:nv", 1) || 1 : 0);
  const aq = () => {
    const L = aqNiveau();
    if (!L) return;
    const r = CT.aquarium(L);
    if (!r.length || !CT.visible()) return;
    const montrer = (k) => {
      const c = document.querySelector(".aqnv .aqnc .aqnv-b");
      if (!c) return k < 12 && setTimeout(() => montrer(k + 1), 150);
      if (c.parentNode.querySelector(".ctv")) return;
      const der = r[r.length - 1];
      c.insertAdjacentHTML("beforebegin", ligne(der.c, r.length > 1 ? `${r.length} bouteilles ont rejoint tes bouteilles` : `${NOM[der.c]} a rejoint tes bouteilles`, "ctv-aq"));
    };
    setTimeout(() => montrer(0), 200);
  };
  const _set = st.set;
  st.set = function (k, v) {
    const r = _set.apply(this, arguments);
    if (k === "aq:nv") setTimeout(aq, 0);
    return r;
  };

  setTimeout(() => {
    brancher();
    aq(); // 1re fois : note le niveau actuel (anciens joueurs : pas de rattrapage)
  }, 0);
  addEventListener("load", brancher);
})();
