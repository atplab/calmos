/* Rangée du haut de la page Jeux : Bouteilles à la mer, Détente (Escale, id « medit ») et Chez Zeni, placée par home() (liste-des-jeux.js).
   Refaite en v2222 (maquette « Les pastilles ») : des boutons bas, d'une autre forme que les cartes de jeux, d'où dépasse un seul objet. Chacun garde
   sa matière (plage, lac, plancher). Le petit texte et la bulle n'apparaissent que s'il y a vraiment quelque chose : cadeau, bouteille à ouvrir,
   nouveauté pour Zeni, ou la nuit pour Détente. Mode calme / mouvement réduit : tout est figé. */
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
  const plantee = (c) => {
    if (!c) return "";
    const [v, r] = VERRE[c] || VERRE.p;
    return `<g transform="translate(33 31) rotate(-35) translate(-7.5 -20)"><rect x="5" y="0.6" width="5" height="3.6" rx="1" fill="#b98a52" stroke="#3a1f10" stroke-width=".8"/><path d="M5.6 4.2h3.8v3.4c2.6 1 3.9 2.8 3.9 5.6v9.4c0 1.4-1 2.4-2.4 2.4H4.1c-1.4 0-2.4-1-2.4-2.4v-9.4c0-2.8 1.3-4.6 3.9-5.6z" fill="${v}" stroke="#3a1f10" stroke-width=".9"/><rect x="4.4" y="12" width="6.2" height="6.4" rx=".8" fill="#fbf1d8"/><path d="M3.7 11.4v7" stroke="${r}" stroke-width="1.2" stroke-linecap="round"/></g><ellipse cx="34" cy="36.5" rx="8" ry="2.6" fill="#ddb57c"/>`;
  };
  // Plage de nuit (maquette Logo 3A), gardée pour le logo ctLogo (Ta semaine) : une bouteille plantée dans le sable.
  // viewBox décalé de 2 : mêmes coordonnées que la maquette (58 × 44, bordure comprise), la bordure étant en CSS.
  const plage = (c) => `<svg class="ctb-fd" viewBox="2 2 54 40" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ctbCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173f78"/><stop offset="1" stop-color="#2f86b8"/></linearGradient></defs><rect width="58" height="44" fill="url(#ctbCiel)"/><circle cx="46" cy="9" r="4.2" fill="#fff3c4"/><circle class="ctb-et" cx="12" cy="7" r=".8" fill="#fff"/><circle class="ctb-et" cx="25" cy="4.5" r=".6" fill="#fff" style="animation-delay:-2s"/><path d="M0 29 Q15 26 30 29 T58 28 V44 H0Z" fill="#e9c896"/><g class="ctb-ec"><path d="M-14 27.5 Q-7 25.5 0 27.5 T14 27.5 T28 27.5 T42 27.5 T56 27.5 T70 27.5" stroke="#fff" stroke-width="1.6" fill="none" opacity=".85"/></g>${plantee(c)}<path d="M12 35l1 2.2 2.4.2-1.8 1.6.6 2.3-2.2-1.2-2.1 1.2.5-2.3-1.8-1.6 2.4-.2z" fill="#f08a5d"/></svg>`;
  /* ---------- les objets ----------
     dessin 54 x 64 : le bouton occupe y 18 à 64, l'objet dépasse au-dessus ; BOUT = le bout arrondi du bouton, qui retient le sol */
  const objet = (k, l, sol, o) =>
    `<svg class="ctb-o" viewBox="0 0 54 64" aria-hidden="true"><defs><clipPath id="ctBt${k}"><path d="M54 64H21A21 21 0 0 1 0 43V39A21 21 0 0 1 21 18H54Z"/></clipPath>${l}</defs><g clip-path="url(#ctBt${k})">${sol}</g>${o}</svg>`;
  const image = (c, x, y, h, r) => `<image href="${BJIMG.b[c] || BJIMG.b.p}" x="${(-h * 0.2085).toFixed(1)}" y="${-h / 2}" width="${(h * 0.417).toFixed(1)}" height="${h}" transform="translate(${x} ${y}) rotate(${r})"/>`;
  /* L = couleurs des bouteilles à ouvrir (2 dessinées au plus) ; aucune : une petite bouteille transparente */
  const mer = (L) =>
    objet(
      "b",
      '<linearGradient id="ctMe" x2="0" y2="1"><stop stop-color="#2f86b8"/><stop offset="1" stop-color="#1d4f91"/></linearGradient>',
      '<path d="M0 41q13 -4 22 1.500t13 9q3 5 4 13H0z" fill="#fff" opacity=".9"/><path d="M0 44q12 -4 20.500 1.500t12 8.500q3 4.500 4 11H0z" fill="url(#ctMe)"/>',
      `${L[1] ? `<g class="ctb-fl" style="animation-delay:-1.700s">${image(L[1], 27, 35, 42, 24)}</g>` : ""}<g class="ctb-fl">${image(L[0] || "p", 20, 31, 60, 14)}</g><g clip-path="url(#ctBtb)"><path d="M2 53q5 -2.500 9 -.5t9 0 10 1.500q4 4 5 11H0z" fill="#2468a8" opacity=".78"/><path d="M2 53q5 -2.500 9 -.5t9 0 10 1.500" fill="none" stroke="#e6f6ff" stroke-width="1.500" stroke-linecap="round"/></g>`,
    );
  /* la bougie : cire claire qui a coulé, petite soucoupe, lumière chaude */
  const BOUGIE = objet(
    "d",
    '<radialGradient id="ctLu"><stop stop-color="#ffe0a0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffc870" stop-opacity=".42"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient><linearGradient id="ctCi"><stop stop-color="#fff9ec"/><stop offset=".55" stop-color="#fbeed3"/><stop offset="1" stop-color="#dfc194"/></linearGradient><linearGradient id="ctFl" x2="0" y2="1"><stop stop-color="#ffd55c"/><stop offset="1" stop-color="#ff9a2e"/></linearGradient>',
    '<path d="M0 54q14 -3 27 0t27 0V64H0z" fill="#1d4a59" opacity=".55"/><path d="M4 58h9M30 60h10" stroke="#8fd0d2" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>',
    '<circle class="ctb-lu" cx="19" cy="18" r="21" fill="url(#ctLu)"/><ellipse cx="19" cy="57.500" rx="14.500" ry="3.800" fill="#c98a4b" stroke="#3a1f10" stroke-width="1.500"/><ellipse cx="19" cy="56.300" rx="11" ry="2.300" fill="#8f5a2c"/><path d="M10 29V55.500q9 3.400 18 0V29z" fill="url(#ctCi)" stroke="#3a1f10" stroke-width="1.600" stroke-linejoin="round"/><ellipse cx="19" cy="29" rx="9" ry="2.900" fill="#ffe9b4" stroke="#3a1f10" stroke-width="1.500"/><path d="M10.800 30.500q.6 7 2.600 7t2.300 -4.500q.5 -1.800 2 -1.600M23.500 31.400q.3 5 2 5t1.700 -5.500" fill="#fffaf0" stroke="#d9bd8d" stroke-width=".9" stroke-linejoin="round"/><path d="M19 28.600V24.500" stroke="#3a1f10" stroke-width="1.700" stroke-linecap="round"/><g class="ctb-fm"><path d="M19 6.500q7.200 8.600 4.400 14.200 -1.500 3.300 -4.400 3.300t-4.400 -3.300Q11.800 15.100 19 6.500z" fill="url(#ctFl)" stroke="#a8521a" stroke-width="1"/><path d="M19 14.500q3 4 1.900 6.700 -.6 1.500 -1.900 1.500t-1.900 -1.500Q16 18.500 19 14.500z" fill="#fff6cf"/></g>',
  );
  /* Dessinés dès la première image de la page Jeux (v2078, bug signalé au démarrage : Bouteilles à la mer seul et en grand,
     puis Chez Zeni arrivait). Ce fichier est donc inclus tôt, avant les cartes (CT) et l'écran « Chez Zeni » : en
     attendant, on lit la sauvegarde pour savoir quoi montrer, et le petit texte reste vide. rangMaj() complète ensuite
     sans redessiner ce qui n'a pas changé. */
  const visible = () => {
    if (typeof CT !== "undefined") return CT.visible();
    let calme = false;
    try {
      calme = !!prefs().calm;
    } catch (e) {}
    return !st.get("ct:off", false) && (!calme || st.get("ct:calm", null) === 1);
  };
  const couleurs = () => {
    if (typeof CT !== "undefined") return CT.bouteilles().map((x) => x.c);
    const e = st.get("ct:e", null);
    return e && Array.isArray(e.b) ? e.b.map((x) => (x && x.c) || "p") : [];
  };
  function ctBouton(trois) {
    if (!visible()) return "";
    const pret = typeof CT !== "undefined",
      b = couleurs(),
      n = b.length,
      fixe = pret && CT.calme() ? " ctb-fixe" : "",
      cad = pret ? CT.cadeau() : [];
    let sous = "",
      nb = 0,
      label = "Bouteilles à la mer";
    if (n) {
      sous = "À ouvrir";
      nb = n;
      label = `Bouteilles à la mer : ${n} à ouvrir`;
    } else if (cad.length) {
      sous = "Cadeau";
      nb = 1;
      label = "Bouteilles à la mer : ton cadeau du jour t’attend";
    } else if (pret) {
      const k = CT.prochaine();
      label = `Bouteilles à la mer : ${k ? `prochaine bouteille dans ${k} niveau${k > 1 ? "x" : ""}` : "prochaine bouteille demain"}`;
    }
    return pastille("", "ctMaree", "", label, mer(n ? b : cad), trois ? "Bouteilles" : "Bouteilles à la mer", sous, nb, fixe);
  }
  function pastille(k, a, v, label, dessin, nom, sous, nb, plus = "") {
    return `<button class="ctb${k ? " " + k : ""}${nb ? " att" : ""}${plus}" data-a="${a}"${v ? ` data-v="${v}"` : ""} aria-label="${label}"><span class="ctb-sc" aria-hidden="true">${dessin}</span><span class="ctb-tx"><b>${nom}</b><small>${sous}</small></span>${nb ? `<span class="ctb-nb">${nb}</span>` : ""}</button>`;
  }
  /* bouton « Chez Zeni » : le Zeni du joueur sur son tapis ; titre, label et nombre de nouveautés donnés par zeni-ecran.js (zjBouton) une fois chargé */
  window.zjCadre = (titre, sous, label, n) => {
    let z = "";
    try {
      z = ZJ.h(qzGuy0(""), { look: Object.assign(ZJ.look(), { k: "", f: "" }) }).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    } catch (e) {}
    return pastille("zjb", "zjO", "", label, objet("z", "", '<ellipse cx="21" cy="57" rx="19" ry="5" fill="#b4493f"/><ellipse cx="21" cy="57" rx="14.500" ry="3.600" fill="#f0d9b0"/><ellipse cx="21" cy="57" rx="10" ry="2.300" fill="#4f9a94"/>', `<g transform="translate(20 57.500) scale(.79)">${z}</g>`), titre, n ? "Nouveau" : "", n);
  };
  /* bouton « Détente » : pas un jeu, un endroit où se poser ; de 21 h à 5 h, il rappelle qu'on peut s'y endormir */
  const detente = () => {
    const h = new Date().getHours(),
      tard = h >= 21 || h < 5;
    return gHid0("medit") ? "" : pastille("cdb" + (tard ? " soir" : ""), "pjO", "medit", "Détente : regarder, respirer, dormir", BOUGIE, "Détente", tard ? "Pour dormir" : "", 0);
  };
  window.zjRangee = () => {
    const x = detente(),
      c = ctBouton(!!x),
      z = window.zjBouton ? zjBouton() : zjCadre("Chez Zeni", "", "Chez Zeni", 0);
    return `<div class="zjr${c && x ? " trois" : c || x ? "" : " seul"}">${c}${x}${z}</div>`;
  };
  /* Met la rangée affichée à jour, morceau par morceau : une image qui n'a pas changé n'est pas rechargée. */
  window.rangMaj = () => {
    const r = document.querySelector("#app .zjr");
    if (!r) return;
    const t = document.createElement("template");
    t.innerHTML = zjRangee();
    const neuf = t.content.firstElementChild,
      A = r.children,
      B = [...neuf.children];
    if (A.length !== B.length) return void r.replaceWith(neuf);
    B.forEach((b, i) => {
      const a = A[i];
      a.className !== b.className && (a.className = b.className);
      a.setAttribute("aria-label", b.getAttribute("aria-label"));
      a.dataset.a !== b.dataset.a && (a.dataset.a = b.dataset.a);
      [".ctb-sc", "b", "small", ".ctb-nb"].forEach((q) => {
        const x = a.querySelector(q),
          y = b.querySelector(q);
        if (!y) x && x.remove();
        else if (!x) a.appendChild(y);
        else if (x.innerHTML !== y.innerHTML) x.innerHTML = y.innerHTML;
      });
    });
  };
  window.ctLogo = () => plage("v"); // logo « Bouteilles à la mer » (plage de nuit), aussi dans Ta semaine
  window.ctMiniBouteille = bouteille; // aussi pour le compteur de la marée
})();
