/* Cartes à collectionner, étape 3 : bouton « Bouteilles à la mer » de la page Jeux (maquettes JeuxBouton et
   JeuxBoutonVide du canevas « Calmos – Cartes : 1re collection commune »). Placé au-dessus du mot du jour par home()
   (liste-des-jeux.js). Rien du tout si CT.visible() est faux. Mode calme / mouvement réduit : tout est figé. */
(function () {
  // Couleurs des bouteilles (verre, reflet) : p petite, v verte, b bleue, m violette, o dorée.
  const VERRE = {
    p: ["#d9ecef", "#f7fcfd"],
    v: ["#3fbf86", "#9ff0c8"],
    b: ["#3a8fd6", "#a8d8ff"],
    m: ["#9a6ad6", "#dcc4ff"],
    o: ["#e0a83a", "#ffe6a0"],
  };
  // Petite bouteille (15 × 26) dessinée simplement : à cette taille, le détail des grandes ne se voit pas.
  const bouteille = (c) => {
    const [v, r] = VERRE[c] || VERRE.p;
    return `<svg viewBox="0 0 15 26" aria-hidden="true"><rect x="5" y="0.6" width="5" height="3.6" rx="1" fill="#b98a52" stroke="#3a1f10" stroke-width=".8"/><path d="M5.6 4.2h3.8v3.4c2.6 1 3.9 2.8 3.9 5.6v9.4c0 1.4-1 2.4-2.4 2.4H4.1c-1.4 0-2.4-1-2.4-2.4v-9.4c0-2.8 1.3-4.6 3.9-5.6z" fill="${v}" stroke="#3a1f10" stroke-width=".9"/><rect x="4.4" y="13" width="6.2" height="6.4" rx=".8" fill="#fbf1d8" opacity=".9"/><path d="M3.7 12.4v8.4" stroke="${r}" stroke-width="1.2" stroke-linecap="round" opacity=".9"/></svg>`;
  };
  // Places des 3 bouteilles dans le hublot (maquette) : gauche, haut, rotation.
  const PLACES = [
    [4, 6, -58],
    [21, 3, 64],
    [34, 12, -78],
  ];
  function ctBouton() {
    if (typeof CT === "undefined" || !CT.visible()) return "";
    const b = CT.bouteilles(),
      n = b.length,
      fixe = CT.calme() ? " ctb-fixe" : "";
    let sous, label;
    const cad = CT.cadeau().length;
    if (cad && !n) {
      sous = "Ton cadeau du jour t’attend";
      label = "Bouteilles à la mer : ton cadeau du jour t’attend";
    } else if (n) {
      sous = cad ? "Ton cadeau du jour t’attend" : CT.echanges() ? "Collections · échanges" : "Collections";
      label = `Bouteilles à la mer : ${n} à ouvrir`;
    } else {
      const k = CT.prochaine();
      sous = k ? `Prochaine bouteille dans ${k} niveau${k > 1 ? "x" : ""}` : "Prochaine bouteille demain";
      label = `Bouteilles à la mer : ${sous.toLowerCase()}`;
    }
    const fl = b
      .slice(0, 3)
      .map(
        (x, i) =>
          `<span class="ctb-bt" style="left:${PLACES[i][0]}px;top:${PLACES[i][1]}px;--r:${PLACES[i][2]}deg;--d:${-i * 1.3}s">${bouteille(x.c)}</span>`,
      )
      .join("");
    return `<button class="ctb${fixe}" data-a="ctMaree" aria-label="${label}"><span class="ctb-hub" aria-hidden="true"><svg class="ctb-vg" width="110" height="40" viewBox="0 0 110 40"><path d="M0 22 Q7 19 14 22 T28 22 T42 22 T56 22 T70 22 T84 22 T98 22 T112 22" fill="none" stroke="#bfe6ff" stroke-width="1.6" stroke-opacity=".8"/><path d="M0 24.5 Q7 22.2 14 24.5 T28 24.5 T42 24.5 T56 24.5 T70 24.5 T84 24.5 T98 24.5 T112 24.5 V27 H0 Z" fill="#fff" fill-opacity=".75"/></svg>${fl}</span><span class="ctb-tx"><b>Bouteilles à la mer</b><small>${sous}</small></span>${n ? `<span class="ctb-nb">${n}</span>` : ""}</button>`;
  }
  window.ctBouton = ctBouton;
  window.ctMiniBouteille = bouteille; // aussi pour le compteur de la marée
  // Réglage changé : l'accueil se redessine s'il est affiché.
  addEventListener("calmos-cartes", () => {
    try {
      cur === null && document.querySelector(".tile") && home();
    } catch (e) {}
  });
  // Ce script est inclus en fin de page : l'accueil a souvent déjà été dessiné sans le bouton. On le redessine une
  // fois s'il est affiché (et dès que la page a fini de charger).
  const rattraper = () => {
    try {
      cur === null && document.querySelector(".tile") && !document.querySelector(".ctb") && ctBouton() && home();
    } catch (e) {}
  };
  setTimeout(rattraper, 0);
  addEventListener("load", rattraper);
  setTimeout(
    () =>
      Object.assign(act, {
        // La marée (étape 4) n'existe pas encore.
        ctMaree: () => {
          if (typeof CT === "undefined" || !CT.visible()) return;
          typeof window.ctMaree === "function" ? window.ctMaree() : gToast("La marée arrive bientôt");
        },
      }),
    0,
  );
})();
