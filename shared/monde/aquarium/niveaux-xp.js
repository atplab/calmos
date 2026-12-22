/* Système d'XP de l'aquarium (refonte étape 5).
   - 1 bulle dépensée dans l'aquarium (poissons, décors, copies) = 1 XP ; soins : nourrir 2 % du niveau en cours
     (5 repas par jour), vitre 5 % (tous les 3 jours), filtre 10 % (tous les 7 jours). Pas d'XP en mode illimité.
   - XP(L) = 720 × (1 + 0,02 (L − 1)) × min(45, 6 + 3 (L − 1)) / 60, arrondie à 10 ; 50 niveaux (AQPAL).
   - Chaque niveau débloque le poisson AQPAL[L − 1] (animal marin aux niveaux 5, 10… 50) et le décor DN[L − 1] ;
     prix = 80 % de l'XP du niveau (poisson), 160 % (animal marin), 50 % (décor). Anciens prix gardés en p0 (règles
     d'avant) ; gains d'un poisson et bonus d'un décor suivent le nouveau prix. Décors spéciaux offerts aux niveaux 5, 15, 35, 45.
   - Total d'XP : champ xp de l'objet « aq » (synchronisé, max) + copie locale aq:xp ; migration unique (aq:xm) =
     valeur aux nouveaux prix de tout ce que le joueur possède
     parmi les 50 niveaux (cadeaux, événements, pêche et packs n'ont pas de prix de niveau).
   - Bonus du niveau : +2 % par niveau sur toutes les bulles gagnées (enrobage de st.set("fl"), sauf synchro).
   - Places de poissons de l'Aquarium 1 : 6, +1 aux niveaux 5, 10, 15, 20 (10 au plus).
   window.AQXP (niveau, gagner, prix…) et window.AQNIV (niveau courant, lu par jardins.js). */
(() => {
  if (typeof DECO === "undefined" || typeof FISH === "undefined" || typeof AQPAL === "undefined") return;
  const NMAX = AQPAL.length;
  const KS = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aqpo"];

  /* ---------- nouveaux décors : dessins provisoires (peints plus tard par lots) ---------- */
  const TEINTE = { sea: "#8fc9c4", atl: "#9fb8c2", zen: "#a9c7a0", aby: "#6d7fb8", rec: "#e0a493", eto: "#9a8bd0" };
  const NOUV = [
    ["herbier", "Herbier marin", "sea", "🌿"],
    ["benitier", "Bénitier géant", "sea", "🦪"],
    ["oursins", "Oursins violets", "sea", "🟣"],
    ["cocotier", "Tronc de cocotier", "sea", "🌴"],
    ["pirogue", "Pirogue engloutie", "sea", "🛶"],
    ["amphores", "Amphores", "atl", "🏺"],
    ["mosaique", "Mosaïque engloutie", "atl", "🔷"],
    ["portique", "Portique rouge", "zen", "⛩️"],
    ["bambous", "Touffe de bambous", "zen", "🎋"],
    ["lotus", "Fleurs de lotus", "zen", "🪷"],
    ["cairn", "Pierres en équilibre", "zen", "🪨"],
    ["ratisse", "Sable ratissé", "zen", "〰️"],
    ["pagode", "Petite pagode", "zen", "🏯"],
    ["grenouille", "Grenouille de pierre", "zen", "🐸"],
    ["cerisier", "Cerisier en fleurs", "zen", "🌸"],
    ["cheminee", "Cheminée hydrothermale", "aby", "🌋"],
    ["tubicoles", "Vers tubicoles", "aby", "🪱"],
    ["champis", "Champignons lumineux", "aby", "🍄"],
    ["eponge", "Éponge de verre", "aby", "🧽"],
    ["cristaux", "Grappe de cristaux", "aby", "💎"],
    ["plumes", "Plumes de mer", "aby", "🪶"],
    ["ammonite", "Ammonite géante", "aby", "🐚"],
    ["geode", "Géode bleue", "aby", "🔮"],
    ["phospho", "Rocher phosphorescent", "aby", "✨"],
    ["grotterec", "Grotte de récif", "rec", "🕳️"],
    ["gorgone", "Gorgone éventail", "rec", "🪸"],
    ["cerveau", "Corail cerveau", "rec", "🧠"],
    ["acropora", "Acropora tabulaire", "rec", "🪸"],
    ["tubes", "Éponges tubes", "rec", "🟠"],
    ["mous", "Coraux mous", "rec", "🌺"],
    ["patate", "Patate de corail", "rec", "🪸"],
    ["fusee", "Fusée échouée", "eto", "🚀"],
    /* deuxième décor de chaque niveau (DN2, plus bas) : dessins dans decors-2-<monde>.js */
    ["canard", "Canard de bain", "sea", "🦆"],
    ["masque", "Masque et tuba", "sea", "🤿"],
    ["moulin", "Moulin à courant", "sea", "🌬️"],
    ["xylophone", "Xylophone marin", "sea", "🎵"],
    ["bocal", "Mini aquarium", "sea", "🐠"],
    ["paillote", "Paillote", "sea", "🛖"],
    ["glaces", "Kiosque à glaces", "sea", "🍦"],
    ["photo", "Appareil photo", "sea", "📷"],
    ["phare", "Petit phare", "sea", "🗼"],
    ["montgolfiere", "Montgolfière", "sea", "🎈"],
    ["olivier", "Olivier englouti", "atl", "🫒"],
    ["cafe", "Café crevette", "atl", "☕"],
    ["sousmarin", "Sous-marin", "atl", "🚤"],
    ["velo", "Vélo marin", "atl", "🚲"],
    ["sablier", "Sablier inversé", "atl", "⏳"],
    ["gramophone", "Gramophone", "atl", "🎶"],
    ["colonne", "Colonne fleurie", "atl", "🏛️"],
    ["poste", "Bureau de poste", "atl", "📮"],
    ["papyrus", "Papyrus doré", "atl", "🌾"],
    ["bibliotheque", "Bibliothèque", "atl", "📚"],
    ["pelote", "Pelote de laine", "zen", "🧶"],
    ["bascule", "Fontaine bambou", "zen", "⛲"],
    ["hamac", "Hamac à sieste", "zen", "😴"],
    ["erable", "Érable rouge", "zen", "🍁"],
    ["carillon", "Carillon", "zen", "🎐"],
    ["koinobori", "Carpes au vent", "zen", "🎏"],
    ["theatre", "Théâtre d’ombres", "zen", "🎭"],
    ["nuage", "Nuage en flacon", "zen", "🌧️"],
    ["glycine", "Glycine", "zen", "💜"],
    ["the", "Maison de thé", "zen", "🍵"],
    ["scaphandre", "Scaphandre", "aby", "🧑‍🚀"],
    ["lanternefleur", "Fleur-lanterne", "aby", "🪻"],
    ["fougerelune", "Fougère de lune", "aby", "🌿"],
    ["camping", "Petit camping", "aby", "⛺"],
    ["bathysphere", "Bathysphère", "aby", "🛟"],
    ["orgue", "Orgue marin", "aby", "🎹"],
    ["cinema", "Petit cinéma", "aby", "🎬"],
    ["kaleidoscope", "Kaléidoscope", "aby", "🔭"],
    ["fossile", "Fossile rêveur", "aby", "🦴"],
    ["porte", "Porte des rêves", "aby", "🚪"],
    ["bouee", "Bouée à cloche", "rec", "🔔"],
    ["panneau", "Panneau marin", "rec", "🪧"],
    ["lavage", "Lave-poissons", "rec", "🧼"],
    ["train", "Petit train", "rec", "🚂"],
    ["repaire", "Chez la pieuvre", "rec", "🐙"],
    ["hydravion", "Hydravion", "rec", "🛩️"],
    ["ronde", "Banc dansant", "rec", "🐟"],
    ["manege", "Manège marin", "rec", "🎠"],
    ["immeuble", "Petit immeuble", "rec", "🏢"],
    ["baleine", "Baleine-jardin", "rec", "🐋"],
    /* décors spéciaux des paliers (offerts) */
    ["varech", "Forêt de varech", "sea", "🌿", 5],
    ["herbtortue", "Herbier des tortues", "rec", "🐢", 15],
    ["meteorite", "Météorite", "eto", "☄️", 35],
    ["luneglace", "Petite lune de glace", "eto", "🌙", 45],
  ];
  const prov = (ic, c) =>
    `<ellipse cx="50" cy="95" rx="40" ry="4.5" fill="#0a2a40" opacity=".16"/><path d="M12 95C12 70 29 56 50 56S88 70 88 95Z" fill="${c}" opacity=".6"/><path d="M24 80C28 68 38 62 48 61" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/><text x="50" y="66" font-size="42" text-anchor="middle" dominant-baseline="middle">${ic}</text>`;
  NOUV.forEach(([id, n, g, ic, spe]) => {
    if (DECO.some((d) => d.id === id)) return;
    DECO.push({ id, n, p: 0, x: 40, w: 22, g, svg: prov(ic, TEINTE[g]), prov: 1, ...(spe ? { spe } : {}) });
  });
  /* boutique et inventaire rangés par thème */
  {
    const G = [
      ["zen", "Jardin zen"],
      ["aby", "Grotte abyssale"],
      ["rec", "Grand récif"],
      ["eto", "Aquarium des étoiles"],
    ];
    const i = DECO_G.findIndex((g) => "atl" === g[0]);
    DECO_G.splice(i < 0 ? 1 : i + 1, 0, ...G.filter((x) => !DECO_G.some((g) => g[0] === x[0])));
    const RG = { corail: "rec", etoile: "rec", meduse: "aby", lanterne: "zen", lampions: "zen" };
    DECO.forEach((d) => RG[d.id] && (d.g = RG[d.id]));
  }

  /* ---------- courbe, niveaux et prix ---------- */
  const DN = [
    "algues", "rocher", "coquillage", "herbier", "benitier", "bulleur", "oursins", "cocotier", "pirogue",
    "arche", "ancre", "coffre", "lucioles", "amphores", "chateau", "ruines", "mosaique", "statue", "epave",
    "portique", "lanterne", "bambous", "lotus", "lampions", "cairn", "ratisse", "pagode", "grenouille", "cerisier",
    "cheminee", "meduse", "tubicoles", "champis", "eponge", "cristaux", "patinoire", "ammonite", "geode", "phospho",
    "grotterec", "corail", "gorgone", "etoile", "cerveau", "acropora", "tubes", "plumes", "mous", "patate",
    "fusee",
  ];
  /* deuxième décor de chaque niveau (demandé, déc. 2026) : même prix que le premier. Lagon (niveaux 1–10), Atlantide (11–20),
     Jardin zen (21–30), Grotte abyssale (31–40), Grand récif (41–50). Pas compté dans la migration d'XP (décors arrivés après elle).
     v2040 (demandé) : un décor du thème et un autre par niveau ; si DN[L] est une plante, un corail ou la patinoire, DN2[L] est du thème. */
  const DN2 = [
    "masque", "canard", "moulin", "paillote", "bocal", "xylophone", "glaces", "photo", "phare", "montgolfiere",
    "olivier", "cafe", "sousmarin", "velo", "sablier", "gramophone", "colonne", "poste", "papyrus", "bibliotheque",
    "pelote", "bascule", "koinobori", "erable", "carillon", "hamac", "theatre", "nuage", "the", "glycine",
    "scaphandre", "lanternefleur", "bathysphere", "camping", "fougerelune", "fossile", "cinema", "kaleidoscope", "orgue", "porte",
    "bouee", "panneau", "train", "lavage", "repaire", "hydravion", "ronde", "baleine", "immeuble", "manege",
  ];
  const r5 = (x) => 5 * Math.round(x / 5),
    r10 = (x) => 10 * Math.round(x / 10);
  const xpN = (L) => r10(12 * (1 + 0.02 * (L - 1)) * Math.min(45, 3 * L + 3));
  const NIVF = {},
    NIVD = {},
    SPE = {};
  AQPAL.forEach((id, i) => {
    const L = i + 1,
      F = FISH.find((f) => f.id === id);
    NIVF[id] = L;
    if (!F) return;
    F.p0 === undefined && (F.p0 = F.p);
    F.p = L % 5 ? r5(0.8 * xpN(L)) : r10(1.6 * xpN(L));
  });
  DN.forEach((id, i) => {
    const L = i + 1,
      D = DECO.find((d) => d.id === id);
    NIVD[id] = L;
    if (!D) return;
    D.p0 === undefined && !D.prov && (D.p0 = D.p);
    D.p = r5(0.5 * xpN(L));
  });
  DN2.forEach((id, i) => {
    const D = DECO.find((d) => d.id === id);
    NIVD[id] = i + 1;
    if (D) ((D.p = r5(0.5 * xpN(i + 1))), (D.n2 = 1), (D.mo = "abcdef"[Math.min(4, Math.floor(i / 10))]));
  });
  /* v2040 : décors descendus d'un niveau ou plus ; le bonus de bulles reste celui de la v2038, pour que personne ne perde rien */
  Object.entries({ masque: 55, paillote: 140, koinobori: 405, the: 425, bathysphere: 455, fossile: 475, train: 500, baleine: 535 }).forEach(([id, b]) => {
    const D = DECO.find((d) => d.id === id);
    D && (D.pb = b);
  });
  /* décors spéciaux (avec leur animal) : achetés au niveau spe, 65 % de l'XP du niveau (plus offerts) */
  DECO.forEach((d) => d.spe && ((NIVD[d.id] = d.spe), (SPE[d.id] = d.spe), (d.p = r5(0.65 * xpN(d.spe)))));

  /* ---------- XP du joueur ---------- */
  const lire = () => {
    const a = st.get("aq", null);
    return Math.max(+(a && a.xp) || 0, +st.get("aq:xp", 0) || 0);
  };
  const base = () => {
    let a = st.get("aq", null);
    if (!a || !a.f || "object" != typeof a.f) {
      const t = Date.now();
      a = { f: {}, d: {}, p: {}, ws: ["nuit"], w: "nuit", at: 0, fc: t, wc: t };
    }
    a.d = a.d || {};
    return a;
  };
  const ecrire = (x) => {
    x = Math.round(x);
    st.set("aq:xp", x);
    const a = base();
    ((a.xp = x), (a.at = Date.now()), st.set("aq", a));
  };
  const niveau = (x = lire()) => {
    let L = 1,
      s = 0;
    for (; L < NMAX && x >= s + xpN(L); ) ((s += xpN(L)), L++);
    return { L, dans: x - s, besoin: xpN(L), x };
  };
  const possede = (id) =>
    KS.some((k) => {
      const e = st.get(k, null);
      return e && e.d && void 0 !== e.d[id] && !(e.vd && e.vd[id]);
    });
  const nom = (L) => {
    const F = FISH.find((f) => f.id === AQPAL[L - 1]),
      D = DECO.find((d) => d.id === DN[L - 1]),
      D2 = DECO.find((d) => d.id === DN2[L - 1]);
    return [F && F.n, D && D.n, D2 && D2.n].filter(Boolean);
  };
  const OUV = { 10: "Atlantide", 20: "Jardin zen", 30: "Grotte abyssale", 40: "Grand récif", 50: "Aquarium des étoiles" },
    OUVM = { 10: "b", 20: "c", 30: "d", 40: "e", 50: "f" };
  const calme = () => document.body.classList.contains("calm");
  /* coquillage du niveau (badge et carte) */
  const COQ = (n) =>
    `<span class="aqxc"><svg viewBox="0 0 40 38" aria-hidden="true"><path class="c0" d="M15 31.5h10l-1.6 4.6h-6.8z"/><path class="c1" d="M20 33.5C11 30.5 2.5 23 3.6 14.2 4.8 6.4 12 2 20 2s15.2 4.4 16.4 12.2C37.5 23 29 30.5 20 33.5z"/><path class="c4" d="M20 33.5C11 30.5 2.5 23 3.6 14.2 9 22 31 22 36.4 14.2 37.5 23 29 30.5 20 33.5z"/><path class="c2" d="M20 32 7.5 9.5M20 32 13.5 4.6M20 32V3.2M20 32 26.5 4.6M20 32 32.5 9.5M20 32 4.4 17M20 32 35.6 17"/><ellipse class="c3" cx="12.5" cy="8.6" rx="5" ry="2.4" transform="rotate(-28 12.5 8.6)"/></svg><b>${n}</b></span>`;
  const dsvg = (d) => `<svg viewBox="${d.vb || "0 0 100 100"}" aria-hidden="true">${d.svg}</svg>`;
  /* carte « Niveau N » (remplace l'ancien message) */
  const fermerCarte = () => {
    const o = document.querySelector(".aqnv");
    if (!o) return;
    o.classList.remove("on");
    setTimeout(() => o.remove(), 420);
    window.__calmosBack === o.__bk2 && (window.__calmosBack = o.__bk);
  };
  const carte = (L, v, cad) => {
    try {
      aqShut();
    } catch (x) {}
    document.querySelectorAll(".aqnv").forEach((e) => e.remove());
    const F = FISH.find((f) => f.id === AQPAL[L - 1]),
      D = DECO.find((d) => d.id === DN[L - 1]),
      D2 = DECO.find((d) => d.id === DN2[L - 1]),
      tuile = (svg, n, k) => `<div class="aqnt"><div class="aqni">${svg}</div><b>${n}</b><small>${k}</small></div>`;
    let h = `<div class="aqnc" role="dialog" aria-modal="true" aria-labelledby="aqnh"><div class="aqnb">${COQ(L)}</div><h2 id="aqnh">Niveau ${L}</h2><p class="aqns">Nouveau dans la boutique</p><div class="aqng">`;
    F && (h += tuile(fishSVG(F), F.n, L % 5 ? "Poisson" : "Animal marin"));
    D && (h += tuile(dsvg(D), D.n, "Décor"));
    D2 && (h += tuile(dsvg(D2), D2.n, "Décor"));
    h += "</div>";
    cad.forEach((d) => (h += `<div class="aqnx"><div class="aqni">${dsvg(d)}</div><span><small>Décor spécial</small><b>${d.n}</b></span></div>`));
    const aq = [];
    for (let l = v + 1; l <= L; l++) OUV[l] && aq.push(l);
    aq.forEach((l) => (h += `<div class="aqna"><canvas width="168" height="112" data-m="${OUVM[l]}"></canvas><span><small>Aquarium à acheter${window.AQJ && AQJ.ACH ? " · " + AQJ.ACH.prix[OUVM[l]].toLocaleString("fr-FR") + " 🫧" : ""}</small><b>${OUV[l]}</b></span></div>`));
    h += `<button class="btn aqnv-b">Voir dans la boutique</button><button class="lnk aqnv-c">Continuer</button></div>`;
    const o = document.createElement("div");
    o.className = "aqnv" + (calme() ? " clm" : "");
    o.innerHTML = h;
    document.body.appendChild(o);
    o.addEventListener("click", (e) => {
      if (e.target === o || e.target.closest(".aqnv-c")) return fermerCarte();
      if (!e.target.closest(".aqnv-b")) return;
      fermerCarte();
      try {
        $(".aqfs") || aquaScreen();
        aqTabTo("fish"); /* v2039 : les animaux marins sont avec les poissons */
        setTimeout(() => {
          const b = F && (document.querySelector(`#aqsh.bq2 .bqc[data-k="f:${F.id}"]`) || document.querySelector(`#aql [data-v="f:${F.id}"]`)),
            i = b && b.closest(".bqc,.ai");
          i && (i.scrollIntoView({ block: "center", inline: "nearest", behavior: calme() ? "auto" : "smooth" }), i.classList.add("aqhl"));
        }, 380);
      } catch (x) {}
    });
    o.__bk = window.__calmosBack;
    o.__bk2 = window.__calmosBack = () => (fermerCarte(), !0);
    /* vignettes des aquariums qui s'ouvrent */
    o.querySelectorAll("canvas[data-m]").forEach((c) => {
      try {
        const s = AQMES.vignette(c.dataset.m),
          k = Math.max(c.width / s.width, c.height / s.height),
          w = s.width * k,
          hh = s.height * k;
        c.getContext("2d").drawImage(s, (c.width - w) / 2, (c.height - hh) / 2, w, hh);
      } catch (x) {}
    });
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add("on")));
    try {
      (sfx(880, 0.3), setTimeout(() => sfx(1175, 0.4), 140), vib([15, 30, 15]));
    } catch (x) {}
  };
  const monter = () => {
    const n = niveau(),
      v = +st.get("aq:nv", 1) || 1;
    if (n.L <= v) return;
    st.set("aq:nv", n.L);
    const cad = DECO.filter((d) => d.spe && d.spe > v && d.spe <= n.L);
    try {
      $(".aqfs") && aquaRefresh();
    } catch (x) {}
    badge();
    setTimeout(() => carte(n.L, v, cad), 120);
  };
  /* « +120 XP » qui monte doucement vers le badge */
  const flotter = (x) => {
    const b = document.querySelector(".aqfs .aqhd .aqxp");
    if (!b) return;
    const r = b.getBoundingClientRect(),
      f = document.createElement("span");
    f.className = "aqxf" + (calme() ? " clm" : "");
    f.textContent = "+" + x + " XP";
    f.style.left = r.left + r.width / 2 + "px";
    f.style.top = r.bottom + 6 + "px";
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 2e3);
  };
  const remplir = (p) => {
    const i = document.querySelector(".aqfs .aqhd .aqxt i");
    i && i.style.setProperty("--p", p);
  };
  const gagner = (x) => {
    if (!(x > 0) || UNL()) return 0;
    x = Math.round(x);
    ecrire(lire() + x);
    flotter(x);
    if (niveau().L > (+st.get("aq:nv", 1) || 1)) {
      remplir(1);
      clearTimeout(gagner.t);
      gagner.t = setTimeout(monter, calme() ? 200 : 850);
    } else badge();
    return x;
  };
  /* XP des soins : pourcentage du niveau en cours */
  const soin = (k) => gagner(niveau().besoin * k);

  /* ---------- migration (une seule fois) ---------- */
  const migrer = () => {
    if (st.get("aq:xm", 0)) return;
    try {
      window.AQJ && (AQJ.OK.b(), AQJ.OK.c());
    } catch (x) {}
    const vu = { f: {}, d: {} };
    let x = 0;
    KS.forEach((k) => {
      const e = st.get(k, null);
      if (!e || !e.f) return;
      Object.keys(e.f).forEach((id) => {
        if (!e.f[id] || (e.vf && e.vf[id]) || vu.f[id]) return;
        vu.f[id] = 1;
        const F = NIVF[id] && FISH.find((f) => f.id === id);
        F && (x += +F.p || 0);
      });
      Object.keys(e.d || {}).forEach((id) => {
        if (void 0 === e.d[id] || (e.vd && e.vd[id]) || vu.d[id]) return;
        vu.d[id] = 1;
        const D = NIVD[id] && !SPE[id] && DECO.find((d) => d.id === id && !d.n2);
        D && (x += +D.p || 0);
      });
      Object.entries(e.dc || {}).forEach(([id, c]) => {
        const D = NIVD[id] && DECO.find((d) => d.id === id && !d.n2);
        D && (x += (+c || 0) * (+D.p || 0));
      });
    });
    x > lire() && ecrire(x);
    st.set("aq:xm", 1);
    const L = niveau().L;
    st.set("aq:nv", L);
  };

  /* ---------- branchements ---------- */
  window.AQNIV = () => niveau().L;
  /* verrous de la boutique : niveau requis (aqTL = niveau requis si pas encore atteint) */
  aqNeed = function (e, t) {
    if (!e || UNL()) return 0;
    const n = ("f" === t ? NIVF : "d" === t ? NIVD : {})[e.id] || 0;
    return n > 1 ? n : 0;
  };
  aqTier = function () {
    return niveau().L;
  };
  aqRewards = function () {
    monter();
  };
  /* l'ancien panneau du niveau est remplacé par le badge et la barre de l'en-tête */
  aqLvHTML = function () {
    return "";
  };
  /* bulles dépensées dans l'aquarium = XP */
  const compte = (f) =>
    function () {
      const f0 = fl,
        r = f.apply(this, arguments);
      try {
        fl < f0 && gagner(f0 - fl);
      } catch (x) {}
      return r;
    };
  aqBuy = compte(aqBuy);
  aqAdopt = compte(aqAdopt);
  /* soins */
  {
    const _fd = aqFeed;
    aqFeed = function () {
      const r = _fd.apply(this, arguments);
      try {
        if (r && !UNL()) {
          const d = new Date().toDateString();
          let j = st.get("aq:xpr", null);
          (!j || j.d !== d) && (j = { d, n: 0 });
          j.n < 5 && (j.n++, st.set("aq:xpr", j), soin(0.02));
        }
      } catch (x) {}
      return r;
    };
    const tous = (k, j, f) => {
      const t = +st.get(k, 0) || 0;
      Date.now() - t >= j * 864e5 - 36e5 && (st.set(k, Date.now()), soin(f));
    };
    const _sd = aqStainDone;
    aqStainDone = function () {
      const a = AQST.done,
        r = _sd.apply(this, arguments);
      try {
        !a && AQST.done && tous("aq:xpw", 3, 0.05);
      } catch (x) {}
      return r;
    };
    const _pw = ppWin;
    ppWin = function () {
      const a = PPS.fixed,
        r = _pw.apply(this, arguments);
      try {
        !a && PPS.fixed && tous("aq:xpf", 7, 0.1);
      } catch (x) {}
      return r;
    };
  }
  /* places de poissons de l'Aquarium 1 selon le niveau */
  if (typeof window.AQCAP === "function") {
    const _cap = window.AQCAP;
    window.AQCAP = () => {
      const c = _cap();
      return c && "lagon" === c.id && !UNL() ? { ...c, f: Math.min(c.f, 6 + Math.min(4, Math.floor(niveau().L / 5))) } : c;
    };
  }
  /* bonus du niveau sur toutes les bulles gagnées */
  {
    const _set = st.set;
    let reste = 0;
    st.set = function (k, v) {
      if ("fl" === k && !window.__flBrut && "number" == typeof v) {
        try {
          const d = v - (+st.get("fl", 0) || 0),
            L = niveau().L;
          if (d > 0 && d < 1e5 && L > 1 && !UNL()) {
            const b = d * 0.02 * (L - 1) + reste,
              e = Math.floor(b);
            reste = b - e;
            e > 0 && ((v += e), (fl = v));
          }
        } catch (x) {}
      }
      return _set.call(this, k, v);
    };
  }
  /* badge du niveau (coquillage) et barre d'XP fine, près du solde de bulles */
  function badge() {
    const h = document.querySelector(".aqfs .aqhd");
    if (!h) return;
    /* titres courts dans l'en-tête (les noms complets restent dans « Mes aquariums » et les cartes) */
    const t1 = h.querySelector(".aqh1"),
      CT = { "Grotte abyssale": "Abysses", "Grand récif": "Récif", "Aquarium des étoiles": "Étoiles", "Aquarium polaire": "Polaire" };
    t1 && t1.childNodes.forEach((c) => 3 === c.nodeType && CT[c.textContent.trim()] && (c.textContent = CT[c.textContent.trim()]));
    t1 && t1.classList.toggle("lg", t1.textContent.trim().length > 13);
    let b = h.querySelector(".aqxp");
    if (UNL()) return void (b && b.remove());
    const n = niveau(),
      p = Math.max(0, Math.min(1, n.dans / n.besoin)).toFixed(3);
    if (!b || b.dataset.l != n.L) {
      b && b.remove();
      b = document.createElement("button");
      b.className = "aqxp";
      b.dataset.a = "aqxpt";
      b.dataset.l = n.L;
      b.innerHTML = COQ(n.L) + `<span class="aqxt"><i style="--p:${p}"></i></span>`;
      const c = h.querySelector(".chip");
      c ? c.before(b) : h.appendChild(b);
    }
    /* v1792 : badge() suit aqStatus (chaque seconde) → n'écrire que ce qui change */
    const al = "Niveau " + n.L + " · " + n.dans + " sur " + n.besoin + " XP",
      bi = b.querySelector(".aqxt i");
    b.getAttribute("aria-label") !== al && b.setAttribute("aria-label", al);
    bi.style.getPropertyValue("--p") !== p && bi.style.setProperty("--p", p);
  }
  /* un toucher : « 120 / 230 XP » pendant 2 s */
  act.aqxpt = () => {
    const b = document.querySelector(".aqfs .aqhd .aqxp");
    if (!b) return;
    badge();
    const n = niveau(),
      r = b.getBoundingClientRect();
    let t = document.querySelector(".aqxtip");
    t || ((t = document.createElement("span")), (t.className = "aqxtip"), document.body.appendChild(t));
    t.textContent = n.dans + " / " + n.besoin + " XP";
    t.style.right = innerWidth - r.right + "px";
    t.style.top = r.bottom + 8 + "px";
    requestAnimationFrame(() => t.classList.add("on"));
    clearTimeout(act.aqxpt.t);
    act.aqxpt.t = setTimeout(() => (t.classList.remove("on"), setTimeout(() => t.classList.contains("on") || t.remove(), 350)), 2e3);
  };
  if (typeof aqStatus === "function") {
    const _st = aqStatus;
    aqStatus = function () {
      const r = _st.apply(this, arguments);
      try {
        badge();
      } catch (x) {}
      return r;
    };
  }

  window.AQXP = {
    xpN,
    niveau,
    gagner,
    lire,
    DN,
    DN2,
    NIVF,
    NIVD,
    nv: (t, id) => ("f" === t ? NIVF : NIVD)[id] || 0,
    spe: () => 0,
    loin: (r) => r > niveau().L + 2,
    txt: (d, r) => "Se débloque au niveau " + r,
    btn: (d, r) => "🔒 Niveau " + r,
  };
  try {
    migrer();
  } catch (x) {}
})();
