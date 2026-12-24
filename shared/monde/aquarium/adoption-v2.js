/* Écran d'adoption refait (déc. 2026, maquette B validée « fiche plein bassin ») : l'animal en 3D nage sur place
   dans un petit aquarium en haut (AQ3.apercu ; dessin 2D si la 3D n'est pas prête), fiche nacrée qui remonte :
   nom, lieu de vie réel + nom latin (ou « Né dans Calmos »), description (AQFICHE), taille / eau / repas,
   nom à choisir (flèches = un autre nom au hasard), Annuler / Adopter. Ids et actions d'origine gardés :
   #aqnm (data-f, data-s), #aqni, act.aqnr / aqny / aqnc. */
(() => {
  if (typeof aqNameOpen !== "function") return;
  const COQ =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C7 3 3 7 3 12c0 3 1.5 5.5 3.5 7h11c2-1.5 3.5-4 3.5-7 0-5-4-9-9-9Z" fill="#f6c9a8" stroke="#c9775a" stroke-width="1.2"/><path d="M12 4v15M8.3 5 9.6 19M15.7 5 14.4 19M5.2 8.3l2.5 10.6M18.8 8.3l-2.5 10.6" stroke="#c9775a" stroke-width="1" fill="none"/></svg>';
  const GLOBE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5s1.2-6.1 3.8-8.5Z"/></svg>';
  const ETOILE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.3 5.2 5.6.5-4.2 3.7 1.3 5.5L12 15.5l-5 2.9 1.3-5.5-4.2-3.7 5.6-.5Z"/></svg>';
  const FLECHES =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 8.5A8 8 0 0 0 5 7.2"/><path d="M19.8 4v4.6h-4.6"/><path d="M4.5 15.5A8 8 0 0 0 19 16.8"/><path d="M4.2 20v-4.6h4.6"/></svg>';
  const BUL = '<i class="aqadb" aria-hidden="true"></i>';
  const fr = (n) => Number(n || 0).toLocaleString("fr-FR");
  const _close = aqNameClose;
  aqNameClose = function () {
    typeof AQ3 !== "undefined" && AQ3.finApercu && AQ3.finApercu();
    return _close.apply(this, arguments);
  };
  aqNameOpen = function (e) {
    const t = aqRead(),
      a = $("#aqnm");
    a && a.remove();
    typeof AQ3 !== "undefined" && AQ3.finApercu && AQ3.finApercu();
    const nav = $("#nav");
    nav && (nav.hidden = !0);
    const n = aqRnd(t),
      G = aqGrN(e.id, t),
      X = G || e,
      F = G ? { inv: 1, d: G.d } : (window.AQFICHE && AQFICHE[e.id]) || null,
      tk = $("#tank"),
      cs = tk && getComputedStyle(tk),
      w1 = (cs && cs.getPropertyValue("--w1").trim()) || "#5ad6dc",
      w2 = (cs && cs.getPropertyValue("--w2").trim()) || "#127897";
    const ligne = !F
      ? ""
      : F.inv
        ? `<p class="aqadl">${ETOILE}<span><b>Né dans Calmos</b></span></p>`
        : `<p class="aqadl">${GLOBE}<span><b>${esc(F.l)}</b></span></p>`;
    const cases =
      F && !F.inv && F.t
        ? `<div class="aqadc"><div><small>Taille</small><b>${esc(F.t)}</b></div><div><small>Eau</small><b>${esc(F.e)}</b></div><div><small>Mange</small><b>${esc(F.m)}</b></div></div>`
        : "";
    const o = document.createElement("div");
    o.className = "sfr aqad";
    o.id = "aqnm";
    o.dataset.f = e.id;
    o.dataset.s = n;
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "aqnt");
    o.style.setProperty("--w1", w1);
    o.style.setProperty("--w2", w2);
    o.innerHTML =
      `<div class="aqadw"><div class="aqadv"><i class="aqadfd" aria-hidden="true"></i><i class="aqadr" aria-hidden="true"></i><div class="aqad2">${G ? aqGrSVG(G) : fishSVG(e)}</div><canvas class="aqad3" aria-label="${esc(X.n)} en 3D"></canvas>` +
      `<span class="aqadx">${COQ}+${fr(X.p)} XP</span><button class="aqadf" data-a="aqnc" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>` +
      `<span class="aqadtip" aria-hidden="true">${G ? "Touche-les pour les voir réagir" : "Touche-le pour le voir réagir"}</span><div class="aqadp"><button class="aqadhb" aria-label="Baisser la fiche pour observer"><i class="aqadh" aria-hidden="true"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg></button><div class="aqadt"><h2 id="aqnt">${esc(X.n)}</h2>${F && F.la ? `<i class="aqadla">${esc(F.la)}</i>` : ""}</div>${ligne}` +
      (F && F.d ? `<p class="aqadd">${esc(F.d)}</p>` : "") +
      cases +
      (G ? G.ro : ["Comment l’appeler ?"])
        .map((ro, i) => `<label class="aqadn" for="aqni${i || ""}">${esc(ro)}</label><div class="aqadi"><input class="ci nm" id="aqni${i || ""}" type="text" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${esc(i ? "" : n)}"><button class="aqadz" data-a="aqnr" data-v="${i || ""}" aria-label="Un autre nom au hasard">${FLECHES}</button></div>`)
        .join("") +
      `<div class="aqadg"><button class="aqadc0" data-a="aqnc">Annuler</button><button class="aqady" data-a="aqny">Adopter · ${fr(X.p)} ${BUL}</button></div></div></div>`;
    G && o.classList.add("gr");
    app.appendChild(o);
    G && G.ids.forEach((_, i) => i && act.aqnr(i));
    o.addEventListener("click", (x) => {
      x.target === o && aqNameClose();
    });
    o.addEventListener("keydown", (x) => {
      "Escape" === x.key
        ? (x.preventDefault(), aqNameClose())
        : "Enter" === x.key && /^aqni/.test(x.target.id) && (x.preventDefault(), act.aqny());
    });
    const cv = o.querySelector(".aqad3");
    /* 3D : seulement si la scène de l'aquarium est prête (même Three.js, mêmes modèles) */
    const ok = typeof AQ3 !== "undefined" && AQ3.apercu && AQ3.apercu(cv, e.id);
    o.classList.toggle("a3", !!ok);
    cv.addEventListener("pointerdown", (x) => {
      if (!(typeof AQ3 !== "undefined" && AQ3.toucherApercu && AQ3.toucherApercu())) return;
      /* petit cœur qui monte là où on a touché */
      const r = o.querySelector(".aqadv").getBoundingClientRect(), h = document.createElement("i");
      h.className = "aqadco";
      h.setAttribute("aria-hidden", "true");
      h.style.left = x.clientX - r.left + "px";
      h.style.top = x.clientY - r.top + "px";
      o.querySelector(".aqadv").appendChild(h);
      setTimeout(() => h.remove(), 1300);
      typeof vib === "function" && vib(10);
      typeof sfx === "function" && sfx(620, 0.2);
    });
    const y = o.querySelector("[data-a=aqny]");
    y && y.focus({ preventScroll: !0 });
    fond(o, e);
    fiche(o);
  };
  /* v2016 : la fiche des plantes du jardin (jardin/fiches.js) reprend cet écran et sa poignée */
  window.AQADFICHE = fiche;
  /* décor de fond peint de l'aquarium où l'animal vit dans le jeu (thème de son niveau ; Pack Polaire = Polaire) */
  const FD = {};
  function lieuJeu(e) {
    if (e.pk === "polaire") return "po";
    const L = (window.AQXP && AQXP.NIVF && AQXP.NIVF[e.id]) || 1;
    return "abcdef"[Math.min(5, Math.floor(L / 10))];
  }
  function fond(o, e) {
    const v = lieuJeu(e), el = o.querySelector(".aqadfd");
    const poser = () => {
      if (!el.isConnected) return;
      try {
        FD[v] = FD[v] || AQMES.vignette(v).toDataURL("image/jpeg", 0.82);
        el.style.backgroundImage = "url(" + FD[v] + ")";
        el.classList.add("on");
      } catch (x) {}
    };
    if (!window.AQMES || !AQMES.vignette) return;
    FD[v] ? poser() : setTimeout(poser, 60); /* la 1re peinture du thème (~0,3 s) après l'apparition de la fiche */
  }
  /* fiche baissée (B2) : on observe l'animal en grand ; poignée = toucher ou glisser */
  function fiche(o) {
    const W = o.querySelector(".aqadw"), P = o.querySelector(".aqadp"), b = o.querySelector(".aqadhb");
    const haut = () => Math.min(innerHeight * 0.46, 400) - 30;
    const bas = () => {
      /* hauteur repliée : poignée, nom, lieu, boutons */
      const g = P.querySelector(".aqadg"), l = P.querySelector(".aqadl") || P.querySelector(".aqadt");
      const pb = parseFloat(getComputedStyle(P).paddingBottom) || 20;
      return W.clientHeight - (l.offsetTop + l.offsetHeight + 14 + g.offsetHeight + pb);
    };
    const placer = (obs) => {
      o.classList.toggle("obs", obs);
      b.setAttribute("aria-label", obs ? "Remonter la fiche" : "Baisser la fiche pour observer");
      const t = obs ? bas() : haut();
      P.style.top = Math.round(t) + "px";
      o.style.setProperty("--st", Math.round(t) + "px");
    };
    placer(!1);
    b.addEventListener("click", () => {
      if (b._g) return (b._g = 0);
      placer(!o.classList.contains("obs"));
    });
    let y0 = null;
    b.addEventListener("pointerdown", (x) => ((y0 = x.clientY), (b._g = 0)));
    b.addEventListener("pointermove", (x) => {
      if (y0 === null) return;
      const d = x.clientY - y0;
      if (Math.abs(d) > 28) {
        b._g = 1;
        placer(d > 0);
        y0 = null;
      }
    });
    ["pointerup", "pointercancel"].forEach((k) => b.addEventListener(k, () => (y0 = null)));
    const rs = () => (o.isConnected ? placer(o.classList.contains("obs")) : removeEventListener("resize", rs));
    addEventListener("resize", rs);
  }
  /* ---------- fiche d'achat d'une décoration (mêmes fiche et fiche baissée que les poissons) ---------- */
  const THN = {
    lagon: ["a", "du Lagon", "Lagon"],
    atlantide: ["b", "de l’Atlantide", "Atlantide"],
    zen: ["c", "du Jardin zen", "Jardin zen"],
    abysses: ["d", "des Abysses", "Abysses"],
    recif: ["e", "du Grand récif", "Grand récif"],
    etoiles: ["f", "de l’Aquarium des étoiles", "Étoiles"],
    mangrove: ["h", "de la Mangrove", "Mangrove"],
    polaire: ["po", "de l’aquarium Polaire", "Polaire"],
  };
  const BOITE =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5 12 5l8 4.5v8.5l-8 3.5-8-3.5Z"/><path d="M4 9.5 12 14l8-4.5M12 14v7"/></svg>';
  function origine(d) {
    const H = window.AQHARM || {};
    for (const k in H) if (H[k].includes(d.id) && THN[k]) return { m: THN[k][0], de: "Vient " + THN[k][1], h: THN[k][2] };
    if (d.pk === "crustaces") return { m: "a", de: "Vient du Pack Crustacés" };
    if (d.pk === "pouponniere") return { m: "a", de: "Vient du Pack Pouponnière" };
    if (["xmas", "winter"].includes(d.g)) return { m: "a", de: "Une décoration de Noël" };
    const L = (window.AQXP && AQXP.NIVD && AQXP.NIVD[d.id]) || 1, m = d.mo || "abcdef"[Math.min(5, Math.floor(L / 10))];
    const k = Object.keys(THN).find((x) => THN[x][0] === m) || "lagon";
    return { m, de: "Vient " + THN[k][1] };
  }
  window.aqDecoOpen = function (v) {
    const id = String(v).split(":")[1], d = (typeof dget === "function" && dget(id)) || DECO.find((x) => x.id === id);
    if (!d) return aqBuy(v);
    const e = aqRead(), O = origine(d), a = $("#aqnm");
    a && a.remove();
    typeof AQ3 !== "undefined" && AQ3.finApercu && AQ3.finApercu();
    const nav = $("#nav");
    nav && (nav.hidden = !0);
    const ici = Object.keys(e.d || {}).filter((k) => 1 === e.d[k]).length,
      max = typeof aqMaxD === "function" ? aqMaxD() : 30,
      bonus = Math.round((d.pb || d.p || 0) / 10),
      txt = (window.AQDECOTXT && AQDECOTXT[d.id]) || "",
      tk = $("#tank"),
      cs = tk && getComputedStyle(tk);
    const o = document.createElement("div");
    o.className = "sfr aqad aqdeco";
    o.id = "aqnm";
    o.dataset.f = d.id;
    o.dataset.v = v;
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-labelledby", "aqnt");
    o.style.setProperty("--w1", (cs && cs.getPropertyValue("--w1").trim()) || "#5ad6dc");
    o.style.setProperty("--w2", (cs && cs.getPropertyValue("--w2").trim()) || "#127897");
    o.innerHTML =
      `<div class="aqadw"><div class="aqadv"><i class="aqadfd" aria-hidden="true"></i><i class="aqadr" aria-hidden="true"></i>` +
      `<div class="tank aqadtk"><i class="aqadom" aria-hidden="true"></i><svg class="dc ${d.k === "float" ? "" : d.k || ""}" data-id="${d.id}" viewBox="${d.vb || "0 0 100 100"}" style="aspect-ratio:${d.ar || 1};--ar:${d.ar || 1}" role="img" aria-label="${esc(d.n)}"><rect width="100%" height="100%" fill="transparent"/>${d.svg}</svg></div>` +
      `<span class="aqadx">${COQ}+${fr(d.p)} XP</span><button class="aqadf" data-a="aqnc" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>` +
      `<span class="aqadtip" aria-hidden="true">Touche-la pour la voir s’animer</span>` +
      `<div class="aqadp"><button class="aqadhb" aria-label="Baisser la fiche pour observer"><i class="aqadh" aria-hidden="true"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg></button>` +
      `<div class="aqadt"><h2 id="aqnt">${esc(d.n)}</h2><span class="aqadla">Décoration</span></div><p class="aqadl aqadb2">${BOITE}<span><b>${esc(O.de)}</b></span></p>` +
      (txt ? `<p class="aqadd">${esc(txt)}</p>` : "") +
      `<div class="aqadc"><div><small>Bonus</small><b>+${bonus} % bulles</b></div><div><small>Harmonie</small><b>${O.h ? "✦ " + esc(O.h) : "Partout"}</b></div><div><small>Places</small><b>${ici} / ${max}</b></div></div>` +
      `<p class="aqadpo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>Après l’achat, tu la poses où tu veux dans l’aquarium.</p>` +
      `<div class="aqadg"><button class="aqadc0" data-a="aqnc">Annuler</button><button class="aqady" data-a="aqdcok">Acheter · ${fr(d.p)} ${BUL}</button></div></div></div>`;
    app.appendChild(o);
    o.addEventListener("click", (x) => {
      x.target === o && aqNameClose();
    });
    o.addEventListener("keydown", (x) => "Escape" === x.key && (x.preventDefault(), aqNameClose()));
    const sv = o.querySelector(".aqadtk .dc");
    /* taille du dessin calculée ici (sans container queries : Firefox ne rejouait pas les animations du toucher) */
    const tk2 = o.querySelector(".aqadtk"), ar = d.ar || 1;
    const taille = () => (sv.style.height = Math.max(40, Math.min(tk2.clientHeight * 0.86, (tk2.clientWidth * 0.88) / ar)) + "px");
    "ResizeObserver" in window ? new ResizeObserver(taille).observe(tk2) : addEventListener("resize", taille);
    taille();
    /* toute la zone de l'aquarium répond (les décors ne captent le doigt que sur leurs formes peintes) */
    o.querySelector(".aqadv").addEventListener("pointerdown", (x) => {
      if (document.body.classList.contains("calm") || x.target.closest("button,.aqadx")) return;
      sv.classList.remove("dtap");
      sv.getBoundingClientRect();
      sv.classList.add("dtap");
      clearTimeout(sv._dt);
      sv._dt = setTimeout(() => sv.classList.remove("dtap"), 2100);
      const r = o.querySelector(".aqadv").getBoundingClientRect(), h = document.createElement("i");
      h.className = "aqadco";
      h.setAttribute("aria-hidden", "true");
      h.style.left = x.clientX - r.left + "px";
      h.style.top = x.clientY - r.top + "px";
      o.querySelector(".aqadv").appendChild(h);
      setTimeout(() => h.remove(), 1300);
      (window.AQD2 && AQD2.toucher(d.id, sv)) || (typeof sfx === "function" && sfx(520 + (hs(d.id) % 7) * 90, 0.25));
      typeof vib === "function" && vib(10);
    });
    o.classList.add("a3");
    const y = o.querySelector("[data-a=aqdcok]");
    y && y.focus({ preventScroll: !0 });
    fondM(o, O.m);
    fiche(o);
  };
  function fondM(o, v) {
    const el = o.querySelector(".aqadfd");
    const poser = () => {
      if (!el.isConnected) return;
      try {
        FD[v] = FD[v] || AQMES.vignette(v).toDataURL("image/jpeg", 0.82);
        el.style.backgroundImage = "url(" + FD[v] + ")";
        el.classList.add("on");
      } catch (x) {}
    };
    if (!window.AQMES || !AQMES.vignette) return;
    FD[v] ? poser() : setTimeout(poser, 60);
  }
  /* achat d'une décoration depuis la boutique : la fiche d'abord (les achats internes gardent aqBuy direct) */
  const _ab = act.aqbuy;
  act.aqbuy = (v) => {
    if (/^d:/.test(String(v)) && !$("#aqnm")) return aqDecoOpen(v);
    return _ab(v);
  };
  act.aqdcok = () => {
    const o = $("#aqnm"), v = o && o.dataset.v;
    if (!v) return;
    aqNameClose();
    aqBuy(v);
  };
  /* retour Android : ferme la fiche */
  const back = window.__calmosBack;
  window.__calmosBack = function () {
    if ($("#aqnm.aqad")) return aqNameClose(), !0;
    return typeof back === "function" ? back.apply(this, arguments) : !1;
  };
})();
