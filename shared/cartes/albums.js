/* Cartes à collectionner, étape 7 : albums et collections (window.ctAlbums ; maquettes Albums, Album2, AlbumComplet,
   AlbumGardiens, AlbumAbysses… du canevas 4d45bd3e). Page plein écran au-dessus de la marée : « Mon album » (toutes
   les collections, tuiles avec progression et coffre), puis une collection (9 cartes, coffre, précédente / suivante,
   glisser). Le coffre d'une collection terminée est donné à l'ouverture de la bouteille (CTT.ouvrir) ; ici on ne fait
   que l'afficher (et rattraper un coffre jamais donné : collection terminée avant la v1842). */
(function () {
  let A = null;
  const RART = ["commune", "peucommune", "rare", "epique", "legendaire", "conte"];
  const COUL = ["#e8cf98", "#4fcf8e", "#5aa8ff", "#b07cff", "#ffd98a", "#a9c8ff"];
  // Fond de chaque collection (dégradé des maquettes).
  const FOND = {
    rec: ["#17599a", "#0c326a", "#07193f"],
    bal: ["#17599a", "#0c326a", "#07193f"],
    prt: ["#2a8aa6", "#17507f", "#0b2552"],
    pou: ["#2a8aa6", "#17507f", "#0b2552"],
    con: ["#3a4fa8", "#1f2c74", "#0a1034"],
    noe: ["#24407e", "#142a5e", "#0a1636"],
    ric: ["#3d7fa8", "#1d4f7c", "#0c2448"],
    mer: ["#4b3a95", "#2a2068", "#120c38"],
    arc: ["#4b3a95", "#2a2068", "#120c38"],
    aby: ["#1b3c80", "#0b1c4e", "#020718"],
  };
  const NOMBT = { p: "Petite bouteille", v: "Bouteille verte", b: "Bouteille bleue", m: "Bouteille violette", o: "Bouteille dorée" };
  const REC = { dragon: "Poisson-dragon des abysses" };
  const ICO = {
    g: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    d: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    bulle: '<svg class="cta-bul" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="#bfeaff" fill-opacity=".35" stroke="#fff" stroke-width="1.4"/><circle cx="5.8" cy="5.6" r="1.6" fill="#fff"/></svg>',
    poisson:
      '<svg class="cta-poi" viewBox="0 0 22 14" aria-hidden="true"><path d="M2 7c3-5 10-6 14-2l4-3v10l-4-3c-4 4-11 3-14-2z" fill="#3a2470" stroke="#c9a8ff" stroke-width="1.2" stroke-linejoin="round"/><circle cx="6" cy="6" r="1.2" fill="#fff"/></svg>',
  };
  // Dessins des maquettes (CTART) en URL d'objet, créées une fois.
  const URLS = {};
  const art = (n) => {
    if (!(n in URLS)) {
      const s = (window.CTART || {})[n];
      URLS[n] = s ? URL.createObjectURL(new Blob([s], { type: "image/svg+xml" })) : "";
    }
    return URLS[n];
  };
  const mini = (c) => (window.ctMiniBouteille ? ctMiniBouteille(c) : "");
  const jour = () => CTT.jourDe(Date.now());
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // Collections montrées : en cours, ou passées dont on a au moins une carte.
  const liste = (e) => CTD.COLL.filter((c) => CTT.collActive(c, jour()) || CTT.possedees(e, c.id));
  // Cartes déjà vues dans l'album (pastille « Nouveau » pour les autres ; propre à l'appareil).
  function vues(e) {
    let v = st.get("ct:vu", null);
    if (!Array.isArray(v)) (v = Object.keys(e.n)), st.set("ct:vu", v); // 1re fois : rien n'est « nouveau »
    return new Set(v);
  }
  function marquerVues(ids) {
    const v = new Set(st.get("ct:vu", []));
    let ch = false;
    for (const id of ids) v.has(id) || (v.add(id), (ch = true));
    ch && st.set("ct:vu", [...v]);
  }

  // Étoiles d'une carte (standard actuel, toutes les collections) : étoiles en verre de mer sur un ruban de parchemin ;
  // carte manquante = ruban terni et étoiles vides foncées (maquettes Ns*).
  function etoiles(C, a) {
    const n = C.sp || C.h ? 1 : C.r + 1,
      s = C.h ? "tc" : C.sp ? "ts" : "t",
      et = a ? (C.h ? "etoile-conte" : C.sp ? "etoile-verre-speciale" : "etoile-verre") : "etoile-vide";
    return `<span class="cta-rub${a ? "" : " vide"}"><img src="${art(s + "-g")}" alt=""><span style="width:${(((15 + 14 * n) / 112) * 100).toFixed(1)}cqw;background-image:url('${art(s + "-m" + n)}')">${`<img src="${art(et)}" alt="">`.repeat(n)}</span><img src="${art(s + "-d")}" alt=""></span>`;
  }
  // Cadre au papier usé selon la rareté.
  const cadre = (C) => (C.sp ? "cadre-special" : "cadre-" + RART[C.r]) + "-usure";
  // Intérieur d'une carte : image (ou dos), cadre usé, ruban + étoiles, extra (pastilles), nom.
  // o.im = image même si non possédée ; o.nom = false : sans nom ; o.mini : sans ruban ni nom (vignettes).
  function face(id, a, o = {}, extra = "") {
    const C = CTD.CARTES[id];
    return `${
      a || o.im ? `<img class="cta-im" src="cartes/img/${encodeURIComponent(id)}.webp" alt="" loading="lazy" decoding="async">` : '<span class="cta-im cta-dos"></span>'
    }<img class="cta-cad" src="${art(cadre(C))}" alt="">${o.mini ? "" : etoiles(C, a)}${extra}${o.mini || o.nom === false ? "" : `<span class="cta-nom">${esc(C.nom)}</span>`}`;
  }
  const classes = (C, a) => `cta-c std2${a ? "" : " manq"}${C.sp ? " sp" : ""}${C.h ? " conte" : ""}${C.nom.length > 22 ? " long" : ""}`;
  // Carte décorative pour les autres écrans (récapitulatif, Échanger, Kiosque) : ctCarte(id, {a, im, nom, mini}).
  window.ctCarte = (id, o = {}) => {
    const C = CTD.CARTES[id];
    return C ? `<span class="${classes(C, o.a !== false)}${o.mini ? " mini" : ""}" aria-hidden="true">${face(id, o.a !== false, o, o.extra || "")}</span>` : "";
  };
  // Une carte de l'album (possédée ou non). vu = pastille « Nouveau » absente.
  function carte(id, e, vu, grand) {
    const C = CTD.CARTES[id],
      n = CTT.nb(e, id),
      a = n > 0,
      badge = a && !vu ? '<b class="cta-nv">Nouveau</b>' : n > 1 ? `<b class="cta-x">×${n}</b>` : "";
    return `<${grand ? "div" : "button"} class="${classes(C, a)}"${grand ? "" : ` data-a="ctaCarte" data-v="${id}"`} aria-label="${esc(C.nom)} : ${a ? (n > 1 ? `${n} exemplaires` : "trouvée") : "pas encore trouvée"}">${face(id, a, {}, badge)}</${grand ? "div" : "button"}>`;
  }
  const recompense = (C) => {
    const R = CTD.RECOMP[C.r];
    return `${ICO.bulle}${R.b} bulles <i>+</i> ${R.bt ? `${mini(R.bt)}${NOMBT[R.bt]}` : `${ICO.poisson}${REC[C.rec] || "Poisson rare"}`}`;
  };
  // Récompense 2A1-3 (retouches) : barre de 9 cases avec le coffre au bout, plaque de laiton rivetée qui pend au coffre
  // par une chaînette ; « Dans ce coffre » puis les récompenses en grand sur un cartouche crème.
  const BUL2 = '<svg class="cta-pbul" viewBox="0 0 44 36" aria-hidden="true"><g fill="#bcd6f5" fill-opacity=".8" stroke="#35557f" stroke-width="2.4"><circle cx="13" cy="22" r="10"/><circle cx="30" cy="24" r="8"/><circle cx="26" cy="9" r="6.5"/></g><g fill="#fff" opacity=".8"><ellipse cx="9.5" cy="18" rx="3" ry="2" transform="rotate(-35 9.5 18)"/><ellipse cx="27.5" cy="21" rx="2.4" ry="1.5" transform="rotate(-35 27.5 21)"/></g></svg>';
  const CHAINE = `<svg class="cta-chn" viewBox="0 0 20 46" aria-hidden="true">${[4, 11, 18, 25, 32, 39].map((y, i) => `<ellipse cx="${10 + (i % 2)}" cy="${y}" rx="3.2" ry="4.2"/>`).join("")}</svg>`;
  function coffreHtml(C, a, fini) {
    const R = CTD.RECOMP[C.r],
      lot = `<span>${BUL2}${R.b} bulles</span><span>${
        R.bt ? `<i class="cta-pbt">${mini(R.bt)}</i>1 ${NOMBT[R.bt].toLowerCase()}` : `<i class="cta-pbt">${ICO.poisson}</i>${REC[C.rec] || "Poisson rare"}${fini && C.rec ? " <small>(bientôt dans ton aquarium)</small>" : ""}`
      }</span>`;
    return `<div class="cta-cof${fini ? " fini" : ""}" style="--rc:${COUL[C.r]}"><span class="cta-cft">${fini ? "Collection terminée !" : `Coffre de la collection · ${a} / ${C.ids.length}`}</span><div class="cta-cbar" role="img" aria-label="${a} cartes sur ${C.ids.length}"><span style="--n:${C.ids.length}">${Array.from({ length: C.ids.length }, (_, i) => `<i${i < a ? ' class="on"' : ""}></i>`).join("")}</span><img src="${art("coffre")}" alt=""></div><div class="cta-plw">${CHAINE}<div class="cta-plq"><i class="cta-riv"></i><i class="cta-riv"></i><i class="cta-riv"></i><i class="cta-riv"></i><i class="cta-anse"></i><span class="cta-plt">${fini ? "Coffre reçu" : "Dans ce coffre"}</span><div class="cta-crt">${lot}</div></div></div></div>`;
  }
  // Badge 1B (retouches) : 5 étoiles en verre de mer, pleines selon la rareté, les autres en creux ; le mot dessous.
  const MOT = ["#f1dcae", "#8fe3b6", "#9cc9ff", "#cfb2ff", "#ffe2a0", "#c9dcff"];
  const badge5 = (r) => r > 4 ? `<img src="${art("etoile-conte")}" alt="">` : [0, 1, 2, 3, 4].map((i) => `<img src="${art(i <= r ? "etoile-verre" : "etoile-vide")}"${i <= r ? "" : ' class="creux"'} alt="">`).join("");
  const etoilesRar = (r, cls) => `<span class="${cls}">${r > 4 ? `<img src="${art("etoile-conte")}" alt="">` : `<img src="${art("etoile-verre")}" alt="">`.repeat(r + 1)}</span>`;
  const bandeauFin = (C) => (C.fin && CTT.collActive(C, jour()) ? `<span class="cta-fin">Jusqu’au ${new Date(C.fin + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</span>` : "");

  // ---------- « Mon album » : toutes les collections ----------
  function htmlListe() {
    const e = CT.etat(),
      L = liste(e),
      vu = vues(e),
      tot = L.reduce((t, c) => t + CTT.possedees(e, c.id), 0),
      noe = L.find((c) => c.fin && CTT.collActive(c, jour()));
    const tuile = (C) => {
      const a = CTT.possedees(e, C.id),
        der = [...C.ids].reverse().find((id) => e.n[id]),
        nv = C.ids.some((id) => e.n[id] && !vu.has(id)),
        fini = a === C.ids.length,
        R = CTD.RECOMP[C.r];
      return `<button class="cta-t${fini ? " fini" : ""}" data-a="ctaCol" data-v="${C.id}" style="--rc:${C.fin ? "#ff7b7b" : COUL[C.r]}"><span class="cta-tim">${
        der ? `<img src="cartes/img/${encodeURIComponent(der)}.webp" alt="" loading="lazy" decoding="async">` : '<span class="cta-dos"></span>'
      }${etoilesRar(C.r, "cta-tet")}${nv ? '<b class="cta-nv">Nouveau</b>' : ""}${bandeauFin(C)}</span><span class="cta-tbas"><span class="cta-tnom">${esc(C.nom)}</span><span class="cta-tpr"><i><b style="width:${((100 * a) / C.ids.length).toFixed(1)}%"></b></i>${a}/${C.ids.length}</span><span class="cta-tre"><img src="${art("coffre")}" alt="">${
        fini ? "Coffre reçu" : `${R.b} bulles + ${R.bt ? mini(R.bt) : ICO.poisson}`
      }</span></span></button>`;
    };
    const n = CT.nombre();
    return `<div class="cta-in cta-lst"><div class="cta-haut"><button class="cta-rond" data-a="ctaRetour" aria-label="Retour">${ICO.g}</button><h1>Mon album</h1><div class="cta-chip">${tot} / ${L.reduce((t, c) => t + c.ids.length, 0)}</div></div>${
      noe ? `<button class="cta-noel" data-a="ctaCol" data-v="${noe.id}"><img src="${art("noel-bandeau")}" alt=""><span><b>${esc(noe.nom)}</b>${bandeauFin(noe)}</span></button>` : ""
    }<div class="cta-tuiles">${L.map(tuile).join("")}</div><div class="cta-pied"><button class="ctm-pap cta-mesb" data-a="ctaBouteilles">${mini(n ? CT.bouteilles()[n - 1].c : "v")}<span>Mes bouteilles</span><b>${n}</b></button></div></div>`;
  }

  // ---------- Une collection ----------
  function htmlCol(id) {
    const e = CT.etat(),
      L = liste(e),
      k = Math.max(0, L.findIndex((c) => c.id === id)),
      C = L[k],
      a = CTT.possedees(e, C.id),
      fini = a === C.ids.length,
      vu = vues(e),
      rar = CTD.RAR[C.r].nom;
    const coffre = coffreHtml(C, a, fini);
    const html = `<div class="cta-in cta-col" data-col="${C.id}"><div class="cta-haut"><button class="cta-rond" data-a="ctaRetour" aria-label="Retour à l’album">${ICO.g}</button><div class="cta-sur">Mon album</div><div class="cta-chip${fini ? " or" : ""}">${a} / ${C.ids.length}</div></div><div class="cta-gauche"><div class="cta-nav"><button class="cta-rond" data-a="ctaPrec" aria-label="Collection précédente"${k ? "" : " disabled"}>${ICO.g}</button><div class="cta-titre"><span class="cta-rar" role="img" aria-label="${C.h ? rar : `${rar} : ${C.r + 1} étoile${C.r ? "s" : ""} sur 5`}">${badge5(C.r)}</span><h1>${esc(C.nom)}</h1><span class="cta-rmot" style="color:${MOT[C.r]}">${C.h ? "Cartes du conte" : `Collection ${rar.toLowerCase()}`}</span><span class="cta-pts">${L.map((x, j) => `<i${j === k ? ` class="on" style="background:${COUL[C.r]}"` : ""}></i>`).join("")}</span>${bandeauFin(C)}${C.h && !fini ? '<span class="cta-hist">Apaise un gardien de l’histoire pour gagner sa carte</span>' : ""}</div><button class="cta-rond" data-a="ctaSuiv" aria-label="Collection suivante"${k < L.length - 1 ? "" : " disabled"}>${ICO.d}</button></div></div><div class="cta-grille">${C.ids
      .map((x) => carte(x, e, vu.has(x)))
      .join("")}</div>${coffre}</div>`;
    return { html, C, L, k };
  }

  function montrer(vue, id, sens) {
    if (!A) return;
    A.vue = vue;
    A.id = id;
    let C = null;
    if (vue === "col") {
      const r = htmlCol(id);
      C = r.C;
      A.id = C.id;
      A.el.innerHTML = r.html;
      const f = FOND[C.id] || FOND.rec;
      A.el.style.setProperty("--f1", f[0]), A.el.style.setProperty("--f2", f[1]), A.el.style.setProperty("--f3", f[2]);
      A.el.classList.toggle("aby", C.id === "aby");
      A.el.setAttribute("aria-label", C.nom);
      // Les cartes vues ici perdent leur pastille « Nouveau » la prochaine fois.
      marquerVues(C.ids.filter((x) => CT.etat().n[x]));
      if (sens) {
        const g = A.el.querySelector(".cta-grille");
        g.classList.add(sens > 0 ? "de-d" : "de-g");
        requestAnimationFrame(() => requestAnimationFrame(() => g.classList.remove("de-d", "de-g")));
      }
    } else {
      A.el.innerHTML = htmlListe();
      A.el.style.setProperty("--f1", FOND.rec[0]), A.el.style.setProperty("--f2", FOND.rec[1]), A.el.style.setProperty("--f3", FOND.rec[2]);
      A.el.classList.remove("aby");
      A.el.setAttribute("aria-label", "Mon album");
    }
    A.el.scrollTop = 0;
    const f = A.el.querySelector(".cta-rond");
    f && f.focus({ preventScroll: true });
  }
  function aller(d) {
    if (!A || A.vue !== "col") return;
    const L = liste(CT.etat()),
      k = L.findIndex((c) => c.id === A.id) + d;
    if (k >= 0 && k < L.length) montrer("col", L[k].id, d);
  }

  // Carte en grand (toucher une carte).
  function zoom(id) {
    if (!A || A.zoom) return;
    const e = CT.etat(),
      C = CTD.CARTES[id],
      n = CTT.nb(e, id),
      d = document.createElement("div");
    d.className = "cta-zoom";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", C.nom);
    d.innerHTML = `<button class="cta-zf" data-a="ctaZoomFin" aria-label="Fermer"></button><div class="cta-zc">${carte(id, e, true, true)}</div><div class="cta-zi"><span style="color:${COUL[C.r]}">${C.sp ? "Légendaire spéciale" : CTD.RAR[C.r].nom}</span><b>${esc(C.nom)}</b><small>${
      n ? (n > 1 ? `${n} exemplaires · ${n - 1} doublon${n > 2 ? "s" : ""}` : C.h ? "Gagnée dans l’histoire" : "1 exemplaire") : C.h ? `Apaise ce gardien au chapitre ${C.h} de l’histoire` : "Pas encore trouvée"
    }</small></div>`;
    A.el.appendChild(d);
    A.zoom = d;
    requestAnimationFrame(() => d.classList.add("on"));
    d.querySelector(".cta-zf").focus({ preventScroll: true });
  }
  function zoomFin() {
    if (!A || !A.zoom) return;
    const d = A.zoom;
    A.zoom = null;
    d.classList.remove("on");
    setTimeout(() => d.remove(), 220);
  }
  function retour() {
    if (!A) return;
    if (A.zoom) return zoomFin();
    if (A.vue === "col" && !A.direct) return montrer("liste");
    fermer();
  }

  // Coffres jamais donnés (collection terminée avant la v1842) : donnés à l'ouverture de l'album.
  function rattraper() {
    const r = CT.rattraperCoffres ? CT.rattraperCoffres() : [];
    for (const c of r) {
      const C = CTD.COLL.find((x) => x.id === c.col);
      gToast(`Coffre de « ${C.nom} » : +${c.bulles} bulles${c.bouteille ? " et une " + NOMBT[c.bouteille.c].toLowerCase() : ""}`);
    }
    r.some((c) => c.bouteille) && window.dispatchEvent(new CustomEvent("calmos-bouteilles"));
  }

  // ctAlbums() = « Mon album » ; ctAlbums(id) = directement une collection (Retour ferme alors l'album).
  function ouvrir(id, opt = {}) {
    if (typeof CT === "undefined" || !CT.visible() || A) return;
    CT.histoire();
    rattraper();
    const el = document.createElement("div");
    el.className = "cta";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    document.body.appendChild(el);
    A = { el, vue: "liste", id: null, direct: !!id, zoom: null, ferme: opt.ferme };
    montrer(id ? "col" : "liste", id);
    requestAnimationFrame(() => A && A.el === el && el.classList.add("on"));
    // Glisser à gauche / à droite dans une collection : collection suivante / précédente.
    let p0 = null;
    el.addEventListener("pointerdown", (ev) => {
      p0 = A && A.vue === "col" && !A.zoom && ev.isPrimary ? { x: ev.clientX, y: ev.clientY, t: Date.now() } : null;
    });
    el.addEventListener("pointerup", (ev) => {
      if (!p0) return;
      const dx = ev.clientX - p0.x,
        dy = ev.clientY - p0.y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 1.6 * Math.abs(dy) && Date.now() - p0.t < 700) {
        A.glisse = Date.now();
        aller(dx < 0 ? 1 : -1);
      }
      p0 = null;
    });
    el.addEventListener("click", (ev) => A && A.glisse && Date.now() - A.glisse < 300 && (ev.stopPropagation(), ev.preventDefault()), true);
    A.bk = window.__calmosBack;
    window.__calmosBack = A.fn = () => (retour(), !0);
  }
  function fermer() {
    if (!A) return;
    const a = A;
    A = null;
    window.__calmosBack === a.fn && (window.__calmosBack = a.bk);
    a.el.classList.remove("on");
    setTimeout(() => a.el.remove(), 280);
    a.ferme && a.ferme();
  }
  window.ctAlbums = ouvrir;
  ctAlbums.fermer = fermer;
  ctAlbums.etat = () => A && { vue: A.vue, id: A.id, zoom: !!A.zoom };
  setTimeout(
    () =>
      Object.assign(act, {
        ctaRetour: retour,
        ctaCol: (id) => A && montrer("col", id),
        ctaPrec: () => aller(-1),
        ctaSuiv: () => aller(1),
        ctaCarte: (id) => zoom(id),
        ctaZoomFin: zoomFin,
        // « Mes bouteilles » : la marée (déjà ouverte dessous, ou ouverte maintenant).
        ctaBouteilles: () => {
          const surMaree = !!document.querySelector(".ctm");
          fermer();
          surMaree || (window.ctMaree && ctMaree());
        },
      }),
    0,
  );
})();
