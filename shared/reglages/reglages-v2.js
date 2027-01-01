/* Page Réglages refaite (déc. 2026, maquette « E · Catégories en onglets reliés », canevas Design
   « Calmos – Maquettes des Réglages ») — remplace prefScreen (ecrans.js ; l'ajout de la visite de tutoriel.js
   n'est plus utilisé : la visite est dans Jeux).
   - 3 catégories : Jeux, Son et affichage, Compte (RG2.tab, gardée en mémoire et dans reg:tab).
   - Style Récif (24 déc. 2026, choix de Naka) : eau, bulles et plaquette nacrée, dans shared/ui/recif-reglages.css.
   - Toutes les actions d'origine sont reprises telles quelles (tg, infSet, kbl, sky, ntSet, otaCheck, oth, syAcc,
     fbIn/fbOut, tuStart) ; ids gardés : #vv, #accs, #otas, #appv. */
(() => {
  const CATS = [
    ["jeu", T("Jeux")],
    ["son", T("Son et affichage")],
    ["compte", T("Compte")],
  ];
  let TAB = "jeu";
  try {
    const t = st.get("reg:tab", "jeu");
    CATS.some((c) => c[0] === t) && (TAB = t);
  } catch (e) {}

  /* icônes des bulles (style Récif, 24 déc. 2026) */
  const IC = {
    jeu: '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="#143a59" stroke-linejoin="round" stroke-linecap="round"><path d="M7.2 7.5h9.6c2.6 0 4.4 2.2 4.8 5l.6 3.6c.3 2-1.6 3.4-3.2 2.2L16 16.2H8l-3 2.1c-1.6 1.2-3.5-.2-3.2-2.2l.6-3.6c.4-2.8 2.2-5 4.8-5z" fill="#36c6cf" stroke-width="1.6"/><path d="M7.5 10.4v3.6M5.7 12.2h3.6" stroke-width="1.7"/><circle cx="15.8" cy="11" r="1.2" fill="#ff6b5a" stroke-width=".9"/><circle cx="18" cy="13.2" r="1.2" fill="#ffd16a" stroke-width=".9"/></svg>',
    son: '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="#143a59" stroke-linejoin="round" stroke-linecap="round"><path d="M3.5 9.5v5h3.7l5 4V5.5l-5 4z" fill="#ffd66e" stroke-width="1.7"/><path d="M15.5 9q2.6 3 0 6M18 6.5q5 5.5 0 11" fill="none" stroke-width="1.8"/></svg>',
    get compte() {
      return "undefined" == typeof LBS ? this.jeu : LBS.zeni(0, 0, 30, 35);
    },
  };
  const GO =
    '<span class="rg2-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></span>';
  const HUB = {
    auto: '<svg viewBox="0 0 58 58"><rect width="29" height="58" fill="#8fd0f2"/><rect x="29" width="29" height="58" fill="#1d2a6b"/><circle cx="17" cy="29" r="7" fill="#ffd16a"/><path d="M44 23a7 7 0 1 0 0 12 5 5 0 0 1 0-12Z" fill="#fff3cf"/></svg>',
    day: '<svg viewBox="0 0 58 58"><rect width="58" height="58" fill="#8fd3f4"/><circle cx="29" cy="25" r="10" fill="#ffd16a"/><path d="M0 44q14-8 29 0t29 0V58H0Z" fill="#4aa6d8"/></svg>',
    night:
      '<svg viewBox="0 0 58 58"><rect width="58" height="58" fill="#1f2a74"/><path d="M35 17a11 11 0 1 0 6 18 9 9 0 0 1-6-18Z" fill="#fff3cf"/><circle cx="15" cy="18" r="1.3" fill="#fff"/><circle cx="20" cy="40" r="1" fill="#fff"/><circle cx="45" cy="14" r="1.1" fill="#fff"/></svg>',
    sys: '<svg viewBox="0 0 58 58"><rect width="58" height="58" fill="#3f8f8c"/><rect x="21" y="13" width="16" height="30" rx="4" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M26 38h6" stroke="#fff" stroke-width="2.4"/></svg>',
  };
  const sw = (on, attrs, label) =>
    `<button class="rg2-sw${on ? " on" : ""}" role="switch" aria-checked="${!!on}" aria-label="${label}" ${attrs}><i></i></button>`;
  const ligne = (titre, sous, ctrl) =>
    `<div class="rg2-r"><div class="rg2-t"><b>${titre}</b>${sous ? `<small>${sous}</small>` : ""}</div>${ctrl}</div>`;
  const bande = (attrs, titre, sous, fin) =>
    `<button class="rg2-st" ${attrs}><span class="rg2-t"><b>${titre}</b>${sous ? `<small${sous[1] ? ` id="${sous[1]}"` : ""}>${sous[0]}</small>` : ""}</span>${fin || GO}</button>`;

  // Cartes à collectionner (maquette « Reglage », canevas Cartes) : activé par défaut, désactivable.
  function cartes() {
    if (!window.CT) return "";
    const on = CT.visible();
    return `<div class="rg2-r rg2-ct">${`<div class="rg2-t"><b>${T("Cartes à collectionner")}</b><small>${T("Désactivé : l’album, les bouteilles et la ligne de l’écran de victoire disparaissent. Tes bouteilles restent de côté si tu changes d’avis.")}</small></div>`}${sw(on, 'data-a="ctVis"', T("Cartes à collectionner"))}</div>`;
  }
  function jeux(p) {
    const sh = (() => {
      try {
        return infShr() || "n";
      } catch (e) {
        return "n";
      }
    })();
    const kb = "azerty" === p.kbd ? "azerty" : "qwerty";
    return (
      ligne(
        "Mode calme",
        "Animations adoucies et moins de distractions. Les jeux plus dynamiques demandent une confirmation avant de s’ouvrir.",
        sw(p.calm, 'data-a="tg" data-v="calm"', "Mode calme"),
      ) +
      ligne(
        "Respiration entre les niveaux",
        "Inspire 4 s, retiens 2 s, expire 4 s",
        sw(p.breath, 'data-a="tg" data-v="breath"', "Respiration entre les niveaux"),
      ) +
      `<div class="rg2-r rg2-bl"><div class="rg2-t"><b>${T("Scores du mode infini")}</b><small>${T("Qui peut voir tes records")}</small></div><div class="rg2-pls" role="radiogroup" aria-label="${T("Partage des scores")}">${[
        ["p", T("Global")],
        ["f", T("Amis")],
        ["n", T("Privé")],
      ]
        .map(
          ([v, l]) =>
            `<button role="radio" aria-checked="${sh === v}" class="${sh === v ? "on" : ""}" data-a="infSet" data-v="${v}">${l}</button>`,
        )
        .join("")}</div></div>` +
      `<div class="rg2-r rg2-bl"><div class="rg2-t"><b>${T("Clavier du mot du jour")}</b></div><div class="rg2-pls" role="radiogroup" aria-label="${T("Clavier du mot du jour")}">${[
        ["azerty", "AZERTY"],
        ["qwerty", "QWERTY"],
      ]
        .map(
          ([v, l]) =>
            `<button role="radio" aria-checked="${kb === v}" class="${kb === v ? "on" : ""}"${kb === v ? "" : ' data-a="kbl"'}>${l}</button>`,
        )
        .join("")}</div></div>` +
      ligne(
        T("Tutoriels"),
        T("Éteint : ils sont tous passés, et plus aucun n’apparaît. Tu peux toujours en revoir un dans les règles d’un jeu."),
        sw(!TJ.coupe(), 'data-a="tuOff"', T("Tutoriels")),
      ) +
      bande('data-a="ntSet"', T("Notifications"), [T("Choisir celles reçues hors de l’appli")]) +
      bande('data-a="zjO"', T("Chez Zeni"), [T("L’habiller et voir ses quêtes")]) +
      bande('data-a="tuStart"', T("Visite guidée avec Zeni"), [T("Revoir le tour de l’app")]) +
      cartes()
    );
  }

  function son(p) {
    const bu = (k, l, ic) =>
      `<button class="rg2-bu${p[k] ? "" : " off"}" aria-pressed="${!!p[k]}" data-a="tg" data-v="${k}"><span>${ic}</span>${l}</button>`;
    return (
      `<p class="rg2-lb">${T("Son")}</p>` +
      `<div class="rg2-r rg2-vol"><div class="rg2-t"><b>${T("Volume")}</b></div><b class="rg2-pc" id="vv">${p.vol} %</b><input type="range" min="0" max="100" value="${p.vol}" data-r="vol" aria-label="${T("Volume")}" style="--p:${p.vol}%"></div>` +
      `<div class="rg2-bus">${bu(
        "music",
        T("Musique"),
        '<svg viewBox="0 0 24 24" style="stroke:#d9488a"><path d="M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3ZM19 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z"/></svg>',
      )}${bu(
        "sfx",
        T("Effets sonores"),
        '<svg viewBox="0 0 24 24" style="stroke:#e07a2a"><path d="M4 9v6h4l5 4V5L8 9ZM16.5 8.5a5 5 0 0 1 0 7"/></svg>',
      )}${bu(
        "vib",
        T("Vibrations"),
        '<svg viewBox="0 0 24 24" style="stroke:#6a4fd0"><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8v8M20 8v8"/></svg>',
      )}</div><p class="rg2-aide">${T("Touche une bulle pour l’allumer ou l’éteindre.")}</p>` +
      `<p class="rg2-lb">${T("Affichage")}</p>` +
      langue() +
      `<div class="rg2-r rg2-bl" style="border-top:0"><div class="rg2-t"><b>${T("Jour et nuit")}</b><small>${T("Aquarium et histoire")}</small></div><div class="rg2-hbs" role="radiogroup" aria-label="${T("Jour et nuit")}">${[
        ["auto", T("Auto")],
        ["day", T("Jour")],
        ["night", T("Nuit")],
        ["sys", T("Système")],
      ]
        .map(
          ([v, l]) =>
            `<button class="rg2-hb${p.sky === v ? " on" : ""}" role="radio" aria-checked="${p.sky === v}" data-a="sky" data-v="${v}"><span>${HUB[v]}</span><em>${l}</em></button>`,
        )
        .join("")}</div></div>` +
      ligne(
        T("Bulles animées"),
        T("Les bulles qui montent derrière les pages"),
        sw(p.snow, 'data-a="tg" data-v="snow"', T("Bulles animées")),
      ) +
      ips()
    );
  }

  /* v1945 : choix de la langue (Langue, shared/core/langue.js) */
  function langue() {
    if (typeof Langue == "undefined") return "";
    const c = Langue.code;
    return `<div class="rg2-r rg2-bl"><div class="rg2-t"><b>${T("Langue")}</b><small>${T("Les textes du jeu")}</small></div><div class="rg2-pls" role="radiogroup" aria-label="${T("Langue")}">${Langue.liste()
      .map(
        ([v, nom, pret]) =>
          `<button role="radio" aria-checked="${c === v}" class="${c === v ? "on" : ""}" data-a="rg2Lg" data-v="${v}"><span translate="no">${nom}</span>${pret ? "" : ` <small>(${T("en cours")})</small>`}</button>`,
      )
      .join("")}</div></div>`;
  }
  act.rg2Lg = (v) => typeof Langue != "undefined" && Langue.choisir(v);

  /* v1789 : images par seconde (CalmosIPS, shared/core/images-par-seconde.js) */
  function ips() {
    const I = window.CalmosIPS;
    if (!I) return "";
    const v = I.get();
    return `<div class="rg2-r rg2-bl"><div class="rg2-t"><b>${T("Images par seconde")}</b><small>${T("Moins d’images : le téléphone chauffe moins et la batterie dure plus longtemps. Plus d’images : animations plus fluides.")}</small></div><div class="rg2-ips" role="radiogroup" aria-label="${T("Images par seconde")}">${I.CH.map(
      (n) =>
        `<button class="${n === v ? "on" : ""}" role="radio" aria-checked="${n === v}" data-a="rg2Ips" data-v="${n}"><b>${n}</b>${n === 60 ? `<small>${T("conseillé")}</small>` : ""}</button>`,
    ).join("")}</div></div>`;
  }

  function compte() {
    const acc = st.get("sync:acc", !1);
    let h = ligne(
      T("Synchroniser avec mon compte"),
      T("Ta sauvegarde suit ton compte : connecte-toi sur un autre appareil pour retrouver tes niveaux et tes bulles."),
      sw(acc, 'data-a="syAcc"', T("Synchroniser avec mon compte")),
    );
    h += `<p class="rg2-aide rg2-acc" id="accs">${accText()}</p>`;
    window.__fb &&
      (h += `<button class="rg2-bt" data-a="${window.__fb.u ? "fbOut" : "fbIn"}">${window.__fb.u ? T("Me déconnecter ({u})", { u: esc(window.__fb.u) }) : T("Se connecter ou créer un compte")}</button>`);
    window.__artf && !window.__fb && (h += `<button class="rg2-bt" data-a="rcxVoir">Voir « Reconnecte-toi » (copie)</button>`);
    window.__artf && (h += `<button class="rg2-bt" data-a="naanVoir">Voir « Bonne année » (copie)</button>`);
    window.CalmosUpdate &&
      (h += bande(
        'data-a="otaCheck"',
        T("Mettre à jour l’application"),
        [T("Vérifier si une nouvelle version est disponible"), "otas"],
        '<span class="rg2-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4"/></svg></span>',
      ));
    h += bande('data-a="oth"', T("Autres paramètres et informations"), [
      T("Âge et protection familiale, publicité, à propos, compte"),
    ]);
    h += `<p id="appv" class="rg2-v">${T("Version")} ${APPV}${window.__ota ? " · maj : " + window.__ota : ""}</p>`;
    return h;
  }

  const CONT = { jeu: jeux, son: son, compte: compte };

  function rendre() {
    ((cur = null), nv("set"));
    const p = prefs(),
      k = CATS.findIndex((c) => c[0] === TAB),
      vieux = document.querySelector("#app .rg2"),
      memeTab = vieux && vieux.dataset.t === TAB,
      y = window.scrollY;
    app.innerHTML =
      `<header class="top pfh"><h1>${T("Réglages")}</h1><div class="chip">🫧 ${FLX()}</div></header><div class="rg2 t-${TAB}" data-t="${TAB}"><div class="rg2-bg" aria-hidden="true"><i></i><i></i><i></i></div>` +
      `<div class="rg2-cat"><span>${T("Catégories")}</span><i></i></div>` +
      `<div class="rg2-rail" role="tablist" aria-label="${T("Catégories de réglages")}">${CATS.map(
        ([id, nom]) =>
          `<button class="rg2-tab c-${id}${id === TAB ? " on" : ""}" role="tab" aria-selected="${id === TAB}" data-a="rg2Tab" data-v="${id}"><span>${IC[id]}</span><b>${nom}</b></button>`,
      ).join("")}</div>` +
      `<div class="rg2-ptr" aria-hidden="true" style="--k:${k}"></div>` +
      `<section class="rg2-p" role="tabpanel" aria-label="${CATS[k][1]}">${CONT[TAB](p)}</section></div>`;
    caler();
    memeTab ? window.scrollTo(0, y) : window.scrollTo(0, 0);
    try {
      caches.keys().then((ks) => {
        const c = ks
            .filter((x) => /^nds-gs/.test(x))
            .sort()
            .pop(),
          e = document.getElementById("appv");
        e && c && (e.textContent = T("Version") + " " + APPV + " · cache actif : " + c.replace("nds-", ""));
      });
    } catch (e) {}
  }
  /* le panneau descend jusqu'en bas de l'écran (sous la barre de navigation) */
  function caler() {
    const P = document.querySelector("#app .rg2-p");
    if (!P) return;
    const top = P.getBoundingClientRect().top + window.scrollY;
    P.style.minHeight = Math.max(0, window.innerHeight - top) + "px";
  }
  window.addEventListener("resize", () => requestAnimationFrame(caler));
  document.addEventListener("input", (e) => {
    const t = e.target;
    "vol" === (t.dataset && t.dataset.r) && t.closest(".rg2") && t.style.setProperty("--p", t.value + "%");
  });

  act.rg2Ips = (v) => {
    window.CalmosIPS && (CalmosIPS.set(v), rendre());
  };
  /* tous les tutoriels d'un coup (shared/ui/guide.js) ; le ✕ d'un tutoriel ne passe que lui */
  act.tuOff = () => {
    TJ.couper(!TJ.coupe());
    rendre();
  };
  act.ctVis = () => {
    window.CT && (CT.montrer(!CT.visible()), rendre());
  };
  act.rg2Tab = (v) => {
    if (!CATS.some((c) => c[0] === v) || v === TAB) return;
    TAB = v;
    try {
      st.set("reg:tab", v);
    } catch (e) {}
    rendre();
  };
  prefScreen = rendre;
  window.RG2 = {
    get tab() {
      return TAB;
    },
    rendre,
  };
})();
