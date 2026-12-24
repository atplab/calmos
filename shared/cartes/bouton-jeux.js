/* Cartes à collectionner, étape 3 : bouton « Bouteilles à la mer » de la page Jeux (refait en v2073, maquette A « Les deux
   décors » : la mer de nuit de la marée au-dessus, le texte sur le sable). Placé au-dessus du mot du jour par home()
   (liste-des-jeux.js). Rien du tout si CT.visible() est faux. Mode calme / mouvement réduit : tout est figé.
   Page Jeux refaite (déc. 2026, maquette « Les jeux annoncés ») : la rangée du haut réunit Bouteilles, Mode Noël et Chez Zeni,
   dans cet ordre ; hors de Noël ou en mode calme, il en reste deux (plus larges) ou un. */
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
  /* ---------- scène du bouton (maquette A « Les deux décors », version basse) : la mer de nuit de la marée ----------
     dessin 186 × 46, rogné sur les côtés quand le bouton est étroit ; x 14 à 172 toujours visible */
  const TRAITS =
    "7 21 20 .3 1|44 20 26 .2 0|88 22 17 .25 1|160 20 22 .3 1|20 26 28 .22 0|58 25 15 .3 1|110 26 30 .2 0|166 27 18 .28 1|2 31 19 .3 1|40 33 30 .2 0|96 34 26 .28 1|150 33 34 .2 0|24 37 24 .28 1|70 39 34 .18 0|120 39 22 .3 1|158 38 24 .22 1"
      .split("|")
      .map((t) => {
        const [x, y, l, o, c] = t.split(" ");
        return `<rect x="${x}" y="${y}" width="${l}" height="${(0.5 + y / 32).toFixed(1)}" rx=".9" fill="${+c ? "#a9d2f5" : "#071a4a"}" opacity="${o}"/>`;
      })
      .join("");
  const ETOILES = [[18, 8], [34, 4], [52, 11], [70, 5], [92, 9], [108, 3], [121, 8], [166, 5], [176, 12], [8, 13]]
    .map(([x, y], i) => `<circle${i % 4 === 1 ? ` class="ctb-et" style="animation-delay:-${i % 3}s"` : ""} cx="${x}" cy="${y}" r="${i % 3 ? 0.55 : 0.85}" fill="#fff" opacity=".85"/>`)
    .join("");
  const REFLET = [9, 6, 8, 5, 7, 4].map((l, i) => `<rect x="${140 - l / 2 + (i % 2)}" y="${18.5 + i * 3.1}" width="${l}" height="1.3" rx=".65" fill="#fff0c0" opacity="${(0.75 - i * 0.09).toFixed(2)}"/>`).join("");
  const FOND = `<defs><linearGradient id="cbCi" x2="0" y2="1"><stop stop-color="#0d1238"/><stop offset="1" stop-color="#37407f"/></linearGradient><linearGradient id="cbEa" x2="0" y2="1"><stop stop-color="#1c3a7a"/><stop offset=".55" stop-color="#1d5f9c"/><stop offset="1" stop-color="#2b95b0"/></linearGradient><radialGradient id="cbHa"><stop stop-color="#fff0c0" stop-opacity=".45"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></radialGradient></defs><rect width="186" height="19" fill="url(#cbCi)"/>${ETOILES}<circle cx="140" cy="9" r="15" fill="url(#cbHa)"/><circle cx="140" cy="9" r="5" fill="#fff3c9"/><path d="M0 18H186V46H0z" fill="url(#cbEa)"/>${TRAITS}${REFLET}`;
  const RIVAGE = `<path d="M0 41.500q37 -4 84 -.7t102 -1.300V46H0z" fill="#fff" opacity=".85"/><path d="M0 43q37 -4 84 -.7t102 -1.300V46H0z" fill="#efcf9f"/>`;
  /* bouteille à moitié dans l'eau : l'eau repasse devant, avec un liseré d'écume. cx, cy = centre, h = hauteur, r = rotation */
  const flotte = (c, cx, cy, h, r, d) => {
    const w = h * 0.417,
      l = h * 0.5,
      y = cy + h * 0.13;
    return `<g class="ctb-fl" style="animation-delay:-${d}s"><image href="${BJIMG.b[c] || BJIMG.b.p}" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" transform="translate(${cx} ${cy}) rotate(${r})"/></g><path d="M${cx - l} ${y}q${l / 2} -2.500 ${l} -.4t${l} -.4v${h * 0.3}q${-l} ${h * 0.12} ${-2 * l} 0z" fill="#1f669f" opacity=".6"/><path d="M${cx - l * 0.95} ${y}q${l / 2} -2.500 ${l} -.4t${l * 0.9} -.4" fill="none" stroke="#e6f6ff" stroke-width="1.100" stroke-linecap="round" opacity=".9"/>`;
  };
  /* L = couleurs des bouteilles à ouvrir (3 dessinées au plus) ; aucune : une petite bouteille transparente, encore au large */
  const mer = (L) =>
    `<svg class="ctb-mer" viewBox="0 0 186 46" preserveAspectRatio="xMidYMax slice">${FOND}${
      L.length ? (L[1] ? flotte(L[1], 36, 25, 31, -52, 1.7) : "") + (L[2] ? flotte(L[2], 121, 25, 29, 60, 3.1) : "") + flotte(L[0], 79, 26, 45, 58, 0) : flotte("p", 78, 25, 34, 56, 0)
    }${RIVAGE}</svg>`;
  /* Dessinés dès la première image de la page Jeux (v2078, bug signalé au démarrage : Bouteilles à la mer seul et en grand,
     puis Chez Zeni arrivait). Ce fichier est donc inclus tôt, avant les cartes (CT) et l'écran « Chez Zeni » : en
     attendant, on lit la sauvegarde pour savoir quoi montrer, et le petit texte reste vide. rangMaj() complète ensuite
     sans redessiner ce qui n'a pas changé. */
  const VIDE = "\u00a0";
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
    let sous = VIDE,
      label = "Bouteilles à la mer";
    if (n) {
      sous = `${n} à ouvrir`;
      label = `Bouteilles à la mer : ${n} à ouvrir`;
    } else if (cad.length) {
      sous = "Cadeau du jour";
      label = "Bouteilles à la mer : ton cadeau du jour t’attend";
    } else if (pret) {
      const k = CT.prochaine();
      sous = k ? `Dans ${k} niveau${k > 1 ? "x" : ""}` : trois ? "Prochaine demain" : "La prochaine demain";
      label = `Bouteilles à la mer : ${k ? `prochaine bouteille dans ${k} niveau${k > 1 ? "x" : ""}` : "prochaine bouteille demain"}`;
    }
    return `<button class="ctb${fixe}" data-a="ctMaree" aria-label="${label}"><span class="ctb-sc" aria-hidden="true">${mer(n ? b.slice(0, 3) : cad.slice(0, 1))}</span><span class="ctb-tx"><b>${trois ? "Bouteilles" : "Bouteilles à la mer"}</b><small>${sous}</small></span>${n ? `<span class="ctb-nb">${n}</span>` : ""}</button>`;
  }
  /* bouton « Chez Zeni » : sa maison et le Zeni du joueur ; textes donnés par zeni-ecran.js (zjBouton) une fois chargé */
  window.zjCadre = (titre, sous, label, n) => {
    let z = "";
    try {
      z = ZJ.h(qzGuy0(""), { look: Object.assign(ZJ.look(), { k: "", f: "" }) });
    } catch (e) {}
    return `<button class="ctb zjb" data-a="zjO" aria-label="${label}"><span class="ctb-sc" aria-hidden="true" style="background-image:url(${BJIMG.m})">${z}</span><span class="ctb-tx"><b>${titre}</b><small>${sous}</small></span>${n ? `<span class="ctb-nb">${n}</span>` : ""}</button>`;
  };
  /* bouton « Mode Noël » (en saison seulement) : un sapin sous la neige ; rouge = éteint, vert = allumé */
  const SAPIN = `<svg viewBox="0 0 118 44" preserveAspectRatio="xMidYMid slice"><rect x="-120" width="360" height="44" fill="#24376f"/><g fill="#fff"><circle cx="14" cy="10" r="1.6"/><circle cx="31" cy="19" r="1.2"/><circle cx="88" cy="9" r="1.5"/><circle cx="104" cy="20" r="1.2"/><circle cx="76" cy="22" r="1.2"/><circle cx="42" cy="7" r="1.1"/></g><path d="M-120 34C-60 27-30 38 0 34c18-7 38-5 58-1s42 2 60-3c30-4 60 4 122 0v14H-120z" fill="#f2f7fd"/><svg x="38" y="1" width="42" height="42" viewBox="0 0 64 64"><path d="M32 5l11 15h-6l10 14h-7l11 15H13l11-15h-7l10-14h-6z" fill="#2f8f58" stroke="#143f28" stroke-width="2.2" stroke-linejoin="round"/><path d="M27 49h10v8H27z" fill="#8a5528" stroke="#143f28" stroke-width="2.2"/><path d="M23 27c6 4 12 4 18 0M20 40c8 5 16 5 24 0" fill="none" stroke="#ffe08a" stroke-width="2"/><circle cx="26" cy="33" r="2.6" fill="#e84b3c"/><circle cx="38" cy="36" r="2.6" fill="#5bb8ee"/><circle cx="32" cy="21" r="2.3" fill="#e84b3c"/><circle cx="24" cy="45" r="2.3" fill="#ffd24a"/><circle cx="39" cy="46" r="2.3" fill="#e84b3c"/><path d="M32 1l1.9 3.8 4.1.6-3 2.9.7 4.1L32 10.5l-3.7 1.9.7-4.1-3-2.9 4.1-.6z" fill="#ffd24a" stroke="#143f28" stroke-width="1.2"/></svg><svg x="86" y="17" width="24" height="24" viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="17" ry="3.4" fill="#000" opacity=".2"/><circle cx="32" cy="44" r="14" fill="#f4f7ff"/><circle cx="32" cy="25" r="10" fill="#fff"/><path d="M21 21q11-16 22 0z" fill="#7fd3c8"/><rect x="20" y="19" width="24" height="5" rx="2.5" fill="#fff"/><circle cx="32" cy="9" r="3.6" fill="#fff"/><circle cx="28" cy="24" r="1.5" fill="#2b2840"/><circle cx="36" cy="24" r="1.5" fill="#2b2840"/><path d="M32 27l7 1.5-7 1.2z" fill="#ff9a4a"/><circle cx="25.5" cy="28" r="1.8" fill="#ffa0b8" opacity=".6"/><circle cx="38.5" cy="28" r="1.8" fill="#ffa0b8" opacity=".6"/><path d="M19 38l-9-6" stroke="#6b4a32" stroke-width="2.4" stroke-linecap="round"/><path d="M45 38l9-7" stroke="#6b4a32" stroke-width="2.4" stroke-linecap="round"/><circle cx="9" cy="31" r="3.4" fill="#ff8a8a"/><circle cx="55" cy="30" r="3.4" fill="#ff8a8a"/><circle cx="32" cy="40" r="1.6" fill="#f3b8d6"/><circle cx="32" cy="46" r="1.6" fill="#b7d8f2"/></svg><path d="M12 30h14v9H12z" fill="#d8432e" stroke="#143f28" stroke-width="1.4"/><path d="M19 30v9M12 33.5h14" stroke="#ffd24a" stroke-width="2"/></svg>`;
  function xmBouton() {
    if (!xmasOn()) return "";
    const o = sxOn(),
      k = sxOk(styRead());
    return `<button class="ctb xmb${o ? " on" : ""}${k ? "" : " lk"}" data-a="${k ? "xmTog" : "xmLk"}" aria-label="${k ? (o ? "Mode Noël · revenir au normal" : "Passer en mode Noël") : "Mode Noël dès l’étape 10 du voyage"}"><span class="ctb-sc" aria-hidden="true">${SAPIN}</span><span class="ctb-tx"><b>Mode Noël</b><small>${k ? (o ? "Éteindre" : "Allumer") : PJ.CADENAS + " Étape 10"}</small></span></button>`;
  }
  setTimeout(() => (act.xmLk = () => gToast("Mode Noël dès l’étape 10 du voyage")));
  window.zjRangee = () => {
    const x = xmBouton(),
      c = ctBouton(!!x),
      z = window.zjBouton ? zjBouton() : zjCadre("Chez Zeni", VIDE, "Chez Zeni", 0);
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
