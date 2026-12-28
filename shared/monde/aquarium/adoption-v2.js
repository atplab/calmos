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
    figerDessous(0);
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
    G && o.classList.add("duo2");
    app.appendChild(o);
    G && G.ids.forEach((_, i) => i && act.aqnr(i));
    o.addEventListener("click", (x) => {
      x.target === o && act.aqnc();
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
  /* fiche baissée (B2) : on observe l'animal en grand ; poignée = toucher ou glisser.
     v2125 (vidéo du 24 déc. : la fiche se vidait et sautait avec le clavier) : la fiche a trois positions, normale, baissée
     et au-dessus du clavier, et elle passe de l'une à l'autre en glissant (transform), sans jamais changer de taille. Ses
     morceaux gardent chacun leur calque : panneau, textes (.aqadm), nom à choisir (.aqadft), boutons (.aqadg) et suite du
     fond sous le panneau (.aqadsc). Avant, le clavier raccourcissait tout l'écran et le téléphone montrait des trous le
     temps de le redessiner. Pendant ce temps, la boutique et le bassin, cachés dessous, sont figés eux aussi. */
  const BAS = 17; /* espace sous les boutons, ombre comprise, au-dessus du clavier */
  const figer = (el, h) => el && ((el.style.height = h ? h + "px" : ""), (el.style.bottom = h ? "auto" : ""));
  function figerDessous(H) {
    figer($(".aqfs"), H);
    const sh = $("#aqsh.bq2");
    sh && (sh.style.height = H ? H * 0.82 + "px" : ""); /* 82vh (boutique-v2.css) */
  }
  function fiche(o) {
    const W = o.querySelector(".aqadw"), P = o.querySelector(".aqadp"), b = o.querySelector(".aqadhb");
    const G = P.querySelector(".aqadg"), l = P.querySelector(".aqadl") || P.querySelector(".aqadt");
    const bloc = (c, q) => {
      const d = document.createElement("div");
      d.className = c;
      d.append(...[...P.children].filter((x) => x.matches(q)));
      G.before(d);
      return d;
    };
    const M = bloc("aqadm", ".aqadd,.aqadc,.aqadpo"), F = bloc("aqadft", ".aqadn,.aqadi");
    const S = document.createElement("i");
    S.className = "aqadsc";
    S.setAttribute("aria-hidden", "true");
    W.appendChild(S);
    const monter = (y, ...L) => L.forEach((x) => (x.style.transform = y ? `translateY(${Math.round(y)}px)` : ""));
    /* l'animal, la plante ou la décoration : la boîte affichée, puis le centre et la taille de son dessin */
    const boite = () => [...o.querySelectorAll(".aqad3,.aqad2,.aqadtk")].find((x) => x.offsetHeight);
    const voir = (B) => {
      const c = B.matches("canvas"), r = (c ? B : B.querySelector("svg") || B).getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, k: c ? (AQ3.apercuTaille() * r.height) / B.offsetHeight : r.height };
    };
    let st = 0, pb = 20;
    const poser = () => {
      const K = window.CLAV, perdu = K ? K.perdu() : 0, H = innerHeight + perdu, obs = o.classList.contains("obs");
      const clavier = !obs && !!K && K.ouvert() && F.contains(document.activeElement);
      figer(o, perdu && H);
      figerDessous(perdu && H);
      o.classList.toggle("petit", H <= 640);
      /* marge de la barre du téléphone : elle disparaît avec le clavier, la fiche garde la sienne */
      P.style.paddingBottom = perdu ? pb + "px" : "";
      perdu || (pb = parseFloat(getComputedStyle(P).paddingBottom) || 20);
      const bt = P.clientTop, tete = l.offsetTop + l.offsetHeight, hF = F.offsetHeight, hG = G.offsetHeight;
      /* petit écran (v2192) : la fiche monte juste assez pour montrer « Adopter » au-dessus de la barre du téléphone */
      const n = Math.max(150, Math.min(Math.round(Math.min(H * 0.46, 400) - 30), H - (bt + tete + M.offsetHeight + hF + hG + pb)));
      n !== st && (P.style.top = (st = n) + "px");
      let p = 0, f = 0, g = 0, cache = obs;
      if (obs) {
        /* hauteur repliée : poignée, nom, lieu, boutons */
        g = tete - 2 - G.offsetTop;
        p = H - (st + bt + tete - 2 + hG + pb);
      } else if (clavier) {
        const V = K.bas(), libre = V - st - bt;
        if (F.offsetTop + hF + hG + BAS <= libre) g = Math.min(0, Math.max(F.offsetTop + hF, libre - BAS - hG) - G.offsetTop);
        else {
          /* pas la place pour tout : les textes s'effacent, le nom et les boutons viennent sous le titre */
          cache = !0;
          f = tete - F.offsetTop;
          g = tete + hF - G.offsetTop;
          p = Math.min(0, libre - tete - (V < hF + hG + 60 ? hF + 10 : hF + hG + BAS));
        }
      }
      (obs || clavier) && P.scrollTop && (P.scrollTop = 0);
      monter(p, P, S);
      monter(f, F);
      monter(g, G);
      M.classList.toggle("off", cache);
      F.classList.toggle("off", obs);
      F.inert = obs;
      /* l'animal : boîte plus grande quand la fiche est baissée ; seulement déplacé et réduit au-dessus du clavier */
      const B = boite(), s1 = st + (obs ? p : 0);
      let tr = "";
      if (B && clavier && p) {
        const haut = B.offsetTop - 8, place = st + p - 8 - haut, h = B.offsetHeight, d = B.querySelector("svg");
        const hd = (d ? d.clientHeight : AQ3.apercuHauteur()) || h * 0.55; /* hauteur du dessin, sans le vide autour */
        tr = `translateY(${Math.round(haut + place / 2 - B.offsetTop - h / 2)}px) scale(${Math.max(0.5, Math.min(1, place / (hd * 1.3))).toFixed(3)})`;
      }
      if (+o.dataset.st === s1 || !B) {
        o.style.setProperty("--st", s1 + "px");
        o.dataset.st = s1;
        B && (B.style.transform = tr);
        return;
      }
      const v0 = o.dataset.st ? voir(B) : null;
      B._an && B._an.cancel();
      B.style.transition = "none";
      o.style.setProperty("--st", s1 + "px");
      o.dataset.st = s1;
      B.style.transform = tr;
      B._caler && B._caler();
      v0 && B.matches("canvas") && AQ3.apercuCaler();
      const v1 = voir(B);
      B.style.transition = "";
      if (!v0 || document.body.classList.contains("calm") || !B.animate) return;
      /* la boîte a sa taille finale dès la première image ; le dessin part de sa place d'avant et glisse vers la nouvelle */
      const r = B.getBoundingClientRect(), k = v0.k / v1.k || 1, X = r.left + r.width / 2, Y = r.top + r.height / 2;
      B._an = B.animate([{ transform: `translate(${v0.x - X - k * (v1.x - X)}px,${v0.y - Y - k * (v1.y - Y)}px) scale(${k})` }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.3,.8,.3,1)" });
    };
    const placer = (obs) => {
      o.classList.toggle("obs", obs);
      b.setAttribute("aria-label", obs ? "Remonter la fiche" : "Baisser la fiche pour observer");
      poser();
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
    const ou = [window, window.visualViewport].filter(Boolean);
    const rs = () => (o.isConnected ? poser() : ou.forEach((x) => x.removeEventListener("resize", rs)));
    ou.forEach((x) => x.addEventListener("resize", rs));
    ou[1] && ou[1].addEventListener("scroll", () => o.isConnected && CLAV.ouvert() && poser()); /* site web : la page remonte sous le clavier */
  }
  /* boutons touchés pendant que le clavier est ouvert : il se range d'abord, puis la fiche se ferme. Sinon l'aquarium et la
     barre de navigation s'affichaient un instant dans la moitié du haut. */
  const apres = (f) =>
    function () {
      const o = $("#aqnm"), t = this, a = arguments;
      if (!o || !window.CLAV || !CLAV.ouvert()) return f.apply(t, a);
      if (o._ferme) return;
      o._ferme = 1;
      CLAV.fermer(() => {
        o._ferme = 0;
        o.isConnected && f.apply(t, a);
      });
    };
  act.aqny = apres(act.aqny);
  act.aqnc = apres(act.aqnc);
  /* ---------- fiche d'achat d'une décoration (mêmes fiche et fiche baissée que les poissons) ---------- */
  const THN = {
    lagon: ["a", "du Lagon", "Lagon"],
    atlantide: ["b", "de l’Atlantide", "Atlantide"],
    zen: ["c", "de Sakura", "Sakura"],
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
      `<div class="tank aqadtk"><i class="aqadom" aria-hidden="true"></i><svg class="dc ${d.k === "float" ? "" : d.k || ""}" data-id="${d.id}" viewBox="${d.vb || "0 0 100 100"}" style="aspect-ratio:${d.ar || 1};--ar:${d.ar || 1}" role="img" aria-label="${esc(d.n)}"><rect width="100%" height="100%" fill="transparent"/>${window.AQACCORD ? AQACCORD.vue(d) : d.svg}</svg></div>` +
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
    tk2._caler = taille;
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
