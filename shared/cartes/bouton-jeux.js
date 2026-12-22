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
  // 2e et 3e bouteilles reçues, qui dérivent près de la plage (maquette Logo 3A) : centre x, y (dessin 54 × 40), rotation.
  const PLACES = [
    [8, 20, -72],
    [47, 21, 70],
  ];
  const plantee = (c) => {
    if (!c) return "";
    const [v, r] = VERRE[c] || VERRE.p;
    return `<g transform="translate(33 31) rotate(-35) translate(-7.5 -20)"><rect x="5" y="0.6" width="5" height="3.6" rx="1" fill="#b98a52" stroke="#3a1f10" stroke-width=".8"/><path d="M5.6 4.2h3.8v3.4c2.6 1 3.9 2.8 3.9 5.6v9.4c0 1.4-1 2.4-2.4 2.4H4.1c-1.4 0-2.4-1-2.4-2.4v-9.4c0-2.8 1.3-4.6 3.9-5.6z" fill="${v}" stroke="#3a1f10" stroke-width=".9"/><rect x="4.4" y="12" width="6.2" height="6.4" rx=".8" fill="#fbf1d8"/><path d="M3.7 11.4v7" stroke="${r}" stroke-width="1.2" stroke-linecap="round"/></g><ellipse cx="34" cy="36.5" rx="8" ry="2.6" fill="#ddb57c"/>`;
  };
  // Plage de nuit (maquette Logo 3A) : la 1re bouteille reçue est plantée dans le sable sous la lune, de sa couleur ;
  // sans bouteille, la plage reste vide.
  // viewBox décalé de 2 : mêmes coordonnées que la maquette (58 × 44, bordure comprise), la bordure étant en CSS.
  const plage = (c) => `<svg class="ctb-fd" viewBox="2 2 54 40" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ctbCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173f78"/><stop offset="1" stop-color="#2f86b8"/></linearGradient></defs><rect width="58" height="44" fill="url(#ctbCiel)"/><circle cx="46" cy="9" r="4.2" fill="#fff3c4"/><circle class="ctb-et" cx="12" cy="7" r=".8" fill="#fff"/><circle class="ctb-et" cx="25" cy="4.5" r=".6" fill="#fff" style="animation-delay:-2s"/><path d="M0 29 Q15 26 30 29 T58 28 V44 H0Z" fill="#e9c896"/><g class="ctb-ec"><path d="M-14 27.5 Q-7 25.5 0 27.5 T14 27.5 T28 27.5 T42 27.5 T56 27.5 T70 27.5" stroke="#fff" stroke-width="1.6" fill="none" opacity=".85"/></g>${plantee(c)}<path d="M12 35l1 2.2 2.4.2-1.8 1.6.6 2.3-2.2-1.2-2.1 1.2.5-2.3-1.8-1.6 2.4-.2z" fill="#f08a5d"/></svg>`;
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
      .slice(1, 3)
      .map(
        (x, i) =>
          `<span class="ctb-bt" style="left:${PLACES[i][0] - 7.5}px;top:${PLACES[i][1] - 13}px;--r:${PLACES[i][2]}deg;--d:${-i * 1.7}s">${bouteille(x.c)}</span>`,
      )
      .join("");
    return `<button class="ctb${fixe}" data-a="ctMaree" aria-label="${label}"><span class="ctb-hub" aria-hidden="true">${plage(b[0] && b[0].c)}${fl}</span><span class="ctb-tx"><b>Bouteilles à la mer</b><small>${sous}</small></span>${n ? `<span class="ctb-nb">${n}</span>` : ""}</button>`;
  }
  window.ctBouton = ctBouton;
  window.ctLogo = () => plage("v"); // logo « Bouteilles à la mer » (plage de nuit), aussi dans Ta semaine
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
      cur === null && document.querySelector(".tile") && !document.querySelector(".ctb:not(.zjb)") && ctBouton() && home();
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
