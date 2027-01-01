/* Système d'XP de l'aquarium (refonte étape 5). Pour les joueurs, un niveau de l'aquarium s'appelle un « palier » (v2069).
   - 1 bulle dépensée dans l'aquarium (poissons, décors, copies) = 1 XP ; soins : nourrir 2 % du niveau en cours
     (5 repas par jour), vitre 5 % (tous les 3 jours). Pas d'XP en mode illimité.
   - À partir du palier 35 (1er janv. 2027, demandé : on montait trop vite) : 2 minutes de plus par palier au lieu du plafond de 45
     (xpN). L'XP gardée (aq.xp, aq:xp) reste dans l'échelle d'avant (xpV) : on convertit en la gagnant (ajouter) et en l'affichant
     (niveau), donc personne ne change de palier et rien à migrer. Gains des poissons et bonus des décors : anciens prix (pv, pb).
   - XP(L) = 720 × (1 + 0,02 (L − 1)) × min(45, 6 + 3 (L − 1)) / 60, arrondie à 10 ; AQPAL.length niveaux (51 à 60 depuis la v2115).
   - Chaque niveau débloque le poisson AQPAL[L − 1] (animal marin aux niveaux 5, 10… 60) et les deux décors de CHEMIN[L − 1] ;
     prix = 80 % de l'XP du niveau (poisson), 160 % (animal marin), 50 % (décor). Anciens prix gardés en p0 (règles
     d'avant) ; gains d'un poisson et bonus d'un décor suivent le nouveau prix. Décors spéciaux offerts aux niveaux 5, 15, 35, 45.
   - Total d'XP : champ xp de l'objet « aq » (synchronisé, max) + copie locale aq:xp ; migration unique (aq:xm) =
     valeur aux nouveaux prix de tout ce que le joueur possède
     parmi les 50 niveaux (cadeaux, événements, pêche et packs n'ont pas de prix de niveau).
   - Bonus du niveau : +2 % par niveau sur les bulles gagnées (enrobage de st.set("fl")), sauf synchro et repas des poissons.
   - Places de poissons de l'Aquarium 1 : 6, +1 aux niveaux 5, 10, 15, 20 (10 au plus).
   window.AQXP (niveau, gagner, prix…) et window.AQNIV (niveau courant, lu par jardins.js). */
(() => {
  if (typeof DECO === "undefined" || typeof FISH === "undefined" || typeof AQPAL === "undefined") return;
  const NMAX = AQPAL.length;
  const KS = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"];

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
    /* paliers 51 à 60, Aquarium des étoiles : dessins dans decors-2-etoiles.js */
    ["reverbere", "Réverbère à étoile", "eto", "🏮"],
    ["telescope", "Télescope", "eto", "🔭"],
    ["tournelunes", "Tourne-lunes", "eto", "🌻"],
    ["soucoupe", "Soucoupe posée", "eto", "🛸"],
    ["cratere", "Cratère à étincelles", "eto", "🌋"],
    ["rover", "Petit rover", "eto", "🤖"],
    ["planetaire", "Planétaire", "eto", "🪐"],
    ["banc", "Banc des étoiles", "eto", "🪑"],
    ["serre", "Serre lunaire", "eto", "🌱"],
    ["etoiletombee", "Étoile tombée", "eto", "⭐"],
    ["puits", "Puits aux vœux", "eto", "🪣"],
    ["satellite", "Satellite fleuri", "eto", "🛰️"],
    ["balancoire", "Balançoire de lune", "eto", "🌙"],
    ["cadran", "Cadran lunaire", "eto", "🕰️"],
    ["planetepot", "Planète en pot", "eto", "🪴"],
    ["observatoire", "Observatoire", "eto", "🏛️"],
    ["cerfvolant", "Cerf-volant comète", "eto", "🪁"],
    ["arbretoiles", "Arbre à étoiles", "eto", "🌳"],
    ["barque", "Barque des étoiles", "eto", "🛶"],
    ["grandeourse", "Grande Ourse", "eto", "🐻"],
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
      ["zen", "Sakura"],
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
     Sakura (21–30), Grotte abyssale (31–40), Grand récif (41–50). Pas compté dans la migration d'XP (décors arrivés après elle).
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
  const xpV = (L) => r10(12 * (1 + 0.02 * (L - 1)) * Math.min(45, 3 * L + 3)), // échelle gardée dans les données
    xpN = (L) => (L < 35 ? xpV(L) : r10(12 * (1 + 0.02 * (L - 1)) * (45 + 2 * (L - 34)))), // XP demandée au joueur
    ANC = {}; // prix dans l'échelle xpV : gains des poissons, bonus des décors et migration
  const NIVF = {},
    NIVD = {},
    SPE = {};
  AQPAL.forEach((id, i) => {
    const L = i + 1,
      G = AQGRP[id],
      I = G ? G.ids : [id],
      prix = (x) => (G ? r10(G.x * x) : L % 5 ? r5(0.8 * x) : r10(1.6 * x)),
      p = prix(xpN(L)),
      part = r5(p / I.length),
      av = prix(xpV(L)),
      pav = r5(av / I.length);
    G && (G.p = p);
    I.forEach((k, j) => {
      const F = FISH.find((f) => f.id === k);
      NIVF[k] = L;
      if (!F) return;
      F.p0 === undefined && (F.p0 = F.p);
      F.p = j ? part : p - part * (I.length - 1);
      ANC[k] = j ? pav : av - pav * (I.length - 1);
      L > 34 && (F.pv = ANC[k]);
    });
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
  /* v2072 (demandé, rangé par lui) : ce que montre chaque palier du chemin, [gratuit, avec la clé de Zeni]. C'est ce tableau qui
     donne le palier et le prix de chaque décor ; DN et DN2 ne servent plus qu'à savoir quels décors sont arrivés en v2040. */
  const CHEMIN = [
    ["algues", "masque"], ["rocher", "canard"], ["coquillage", "moulin"], ["herbier", "bocal"], ["benitier", "paillote"],
    ["bulleur", "xylophone"], ["oursins", "glaces"], ["cocotier", "photo"], ["pirogue", "phare"], ["arche", "montgolfiere"],
    ["ancre", "olivier"], ["coffre", "cafe"], ["lucioles", "sousmarin"], ["amphores", "velo"], ["chateau", "sablier"],
    ["ruines", "gramophone"], ["mosaique", "colonne"], ["statue", "poste"], ["epave", "papyrus"], ["portique", "bibliotheque"],
    ["lanterne", "pelote"], ["bambous", "bascule"], ["lotus", "koinobori"], ["lampions", "erable"], ["cairn", "carillon"],
    ["hamac", "ratisse"], ["pagode", "theatre"], ["grenouille", "nuage"], ["the", "cerisier"], ["glycine", "cheminee"],
    ["champis", "scaphandre"], ["meduse", "tubicoles"], ["lanternefleur", "bathysphere"], ["camping", "eponge"], ["cristaux", "fougerelune"],
    ["patinoire", "fossile"], ["ammonite", "cinema"], ["geode", "kaleidoscope"], ["phospho", "orgue"], ["grotterec", "porte"],
    ["corail", "bouee"], ["gorgone", "panneau"], ["etoile", "train"], ["cerveau", "lavage"], ["repaire", "acropora"],
    ["tubes", "hydravion"], ["ronde", "plumes"], ["mous", "baleine"], ["patate", "immeuble"], ["fusee", "manege"],
    ["reverbere", "telescope"], ["tournelunes", "soucoupe"], ["cratere", "rover"], ["observatoire", "planetaire"], ["banc", "serre"],
    ["etoiletombee", "puits"], ["satellite", "balancoire"], ["cadran", "planetepot"], ["arbretoiles", "cerfvolant"], ["barque", "grandeourse"],
  ];
  CHEMIN.forEach((t, i) =>
    t.forEach((id) => {
      const D = DECO.find((d) => d.id === id);
      NIVD[id] = i + 1;
      ANC[id] = r5(0.5 * xpV(i + 1));
      D && ((D.p = r5(0.5 * xpN(i + 1))), i > 33 && (D.pb = ANC[id]));
    }),
  );
  /* v2040 : décors descendus d'un niveau ou plus (v2072 : bocal et champis aussi) ; le bonus de bulles reste celui de la v2038, pour que personne ne perde rien */
  Object.entries({ masque: 55, bocal: 115, paillote: 140, champis: 445, koinobori: 405, the: 425, bathysphere: 455, fossile: 475, train: 500, baleine: 535 }).forEach(([id, b]) => {
    const D = DECO.find((d) => d.id === id);
    D && (D.pb = b);
  });
  /* décors spéciaux (avec leur animal) : achetés au niveau spe, 65 % de l'XP du niveau (plus offerts) */
  DECO.forEach((d) => d.spe && ((NIVD[d.id] = d.spe), (SPE[d.id] = d.spe), (d.p = r5(0.65 * xpN(d.spe))), d.spe > 34 && (d.pb = r5(0.65 * xpV(d.spe)))));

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
    x = Math.round(100 * x) / 100;
    st.set("aq:xp", x);
    const a = base();
    ((a.xp = x), (a.at = Date.now()), st.set("aq", a));
  };
  const niveau = (x = lire()) => {
    let L = 1,
      s = 0;
    for (; L < NMAX && x >= s + xpV(L); ) ((s += xpV(L)), L++);
    return { L, dans: Math.floor(((x - s) * xpN(L)) / xpV(L) + 1e-6), besoin: xpN(L), x, s };
  };
  /* total x + g XP gagnées : chaque palier traversé compte à sa propre échelle */
  const ajouter = (x, g) => {
    for (;;) {
      const { L, s } = niveau(x),
        k = xpN(L) / xpV(L),
        fin = s + xpV(L);
      if (L >= NMAX || g < (fin - x) * k) return x + g / k;
      g -= (fin - x) * k;
      x = fin;
    }
  };
  const possede = (id) =>
    KS.some((k) => {
      const e = st.get(k, null);
      return e && e.d && void 0 !== e.d[id] && !(e.vd && e.vd[id]);
    });
  const calme = () => document.body.classList.contains("calm");
  const plusTard = () => aqRewards(); // par là : bloqué pendant la visite d'un ami (vitrine.js)
  const monter = () => {
    const n = niveau(),
      v = +st.get("aq:nv", 1) || 1;
    if (n.L <= v) return;
    if (!DVU.pret()) return DVU.apres(plusTard); // déjà annoncé sur un autre appareil ? (deja-vu.js)
    st.set("aq:nv", n.L);
    const cad = DECO.filter((d) => d.spe && d.spe > v && d.spe <= n.L);
    try {
      $(".aqfs") && aquaRefresh();
    } catch (x) {}
    badge();
    setTimeout(() => window.CLEZ && CLEZ.carte(n.L, v, cad), 120); /* carte du palier : cle-de-zeni.js */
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
    const i = document.querySelector(".aqfs .aqhd .aqxp");
    i && i.style.setProperty("--p", p);
  };
  const gagner = (x) => {
    if (!(x > 0) || UNL()) return 0;
    x = Math.round(x);
    ecrire(ajouter(lire(), x));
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
        F && (x += ANC[id] || 0);
      });
      Object.keys(e.d || {}).forEach((id) => {
        if (void 0 === e.d[id] || (e.vd && e.vd[id]) || vu.d[id]) return;
        vu.d[id] = 1;
        const D = NIVD[id] && !SPE[id] && DECO.find((d) => d.id === id && !d.n2);
        D && (x += ANC[id] || 0);
      });
      Object.entries(e.dc || {}).forEach(([id, c]) => {
        const D = NIVD[id] && DECO.find((d) => d.id === id && !d.n2);
        D && (x += (+c || 0) * (ANC[id] || 0));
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
  /* badge du palier (coquillage, cle-dessins.js) dans un anneau d'XP, entre la pancarte et le solde de bulles */
  function badge() {
    const h = document.querySelector(".aqfs .aqhd");
    if (!h) return;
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
      b.innerHTML = `<svg class="aqan" viewBox="0 0 50 50" aria-hidden="true"><circle class="f" cx="25" cy="25" r="24.5"/><circle class="c" cx="25" cy="25" r="22"/><circle class="p" cx="25" cy="25" r="22" pathLength="1" transform="rotate(-90 25 25)"/></svg>` + CLEZD.coq(n.L);
      b.style.setProperty("--p", p);
      const c = h.querySelector(".chip");
      c ? c.before(b) : h.appendChild(b);
    }
    /* v1792 : badge() suit aqStatus (chaque seconde) → n'écrire que ce qui change */
    const al = "Palier " + n.L + " · " + n.dans + " sur " + n.besoin + " XP";
    b.getAttribute("aria-label") !== al && b.setAttribute("aria-label", al);
    b.style.getPropertyValue("--p") !== p && b.style.setProperty("--p", p);
  }
  /* un toucher ouvre le chemin des paliers (act.aqxpt dans cle-de-zeni.js) */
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
    CHEMIN,
    NIVF,
    NIVD,
    possede,
    nv: (t, id) => ("f" === t ? NIVF : NIVD)[id] || 0,
    spe: () => 0,
    loin: (r) => r > niveau().L + 2,
    txt: (d, r) => "Se débloque au palier " + r,
    btn: (d, r) => "🔒 Palier " + r,
  };
  try {
    migrer();
  } catch (x) {}
})();
