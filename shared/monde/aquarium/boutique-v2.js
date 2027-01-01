/* Nouvelle boutique de l'aquarium (étape 6, déc. 2026 ; maquette validée par l'utilisateur : mélange A + C).
   Feuille qui monte du bas, 5 sections en bulles illustrées (Poissons, Décorations, Trouvailles, Spéciaux, Packs),
   fond qui change de teinte et de motif selon la section, cartes sur 3 rangées (2 en tablette) qui défilent
   vers la droite sans pages, fond de l'aquarium d'origine derrière chaque carte, tri en bas par aquarium
   (ou par catégorie dans Spéciaux). À l'ouverture, la boutique se place sur les derniers objets débloqués.
   Toute la logique d'achat reste celle d'avant (aqBuy, aqTL, aqGLk, pkbuy…) : ici, seulement l'affichage.
   Les jardins gardent l'ancienne boutique. Mode calme : fondus seulement, motifs immobiles. */
(() => {
  if (typeof aqPanel !== "function") return;
  const SHOP = ["fish", "deco", "cur", "spe", "pack"]; /* v2039 (demandé) : animaux marins dans Poissons, décors sans thème dans Trouvailles */
  const calme = () => document.body.classList.contains("calm");
  const jardin = () => !!document.querySelector(".aqfs.gdn");

  /* ---------- Pack Crustacés : dessins 2D et objets du catalogue ---------- */
  const W = (s) => `<svg x="-8" y="-12" width="100" height="70" viewBox="0 0 100 70" overflow="visible">${s}</svg>`;
  const DES = {
    zv_crabe: W(
      '<ellipse cx="50" cy="62" rx="30" ry="4" fill="#0e1f2c" opacity=".14"/><g stroke="#b8401c" stroke-width="4" stroke-linecap="round" fill="none"><path d="M31 47l-12 8M33 51l-9 10M69 47l12 8M67 51l9 10M35 41l-13-7M65 41l13-7"/></g><path d="M22 31c-8-2-12-10-8-17 4 2 8 0 10-4 7 4 7 15-2 21z" fill="#e2582a"/><path d="M78 31c8-2 12-10 8-17-4 2-8 0-10-4-7 4-7 15 2 21z" fill="#e2582a"/><path d="M15 17c2 3 5 3 8 1" stroke="#ff9a6a" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="43" rx="25" ry="15.5" fill="#ef6d33"/><path d="M25 46c6 8 16 12 25 12s19-4 25-12c-6 4-15 6-25 6s-19-2-25-6z" fill="#c8461e"/><ellipse cx="43" cy="36" rx="12" ry="5" fill="#ffb08a" opacity=".6"/><circle cx="36" cy="44" r="1.6" fill="#ffc2a0"/><circle cx="62" cy="42" r="1.8" fill="#ffc2a0"/><path d="M42 29v-9M58 29v-9" stroke="#c8461e" stroke-width="2.6" stroke-linecap="round"/><circle cx="42" cy="19" r="3.6" fill="#fff"/><circle cx="58" cy="19" r="3.6" fill="#fff"/><circle cx="42.6" cy="19.5" r="1.9" fill="#1a2240"/><circle cx="58.6" cy="19.5" r="1.9" fill="#1a2240"/><circle cx="43.2" cy="18.6" r=".7" fill="#fff"/><circle cx="59.2" cy="18.6" r=".7" fill="#fff"/><path d="M45 48q5 3 10 0" stroke="#9a3214" stroke-width="2" fill="none" stroke-linecap="round"/>',
    ),
    zv_crevette: W(
      '<path d="M76 24q-24-20-58-6" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"/><path d="M74 28q-22-10-52 2" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/><path d="M70 32c6 10-2 24-16 26-14 2-26-4-30-12 8 2 14-2 18-8 6-8 20-14 28-6z" fill="#ffcf9e"/><path d="M70 32c4 7 1 16-6 21 3-7 3-14 0-19z" fill="#f0a878"/><path d="M47 30c4 6 2 16-4 22M57 28c4 6 4 16-2 24" stroke="#d8302a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52 29v25" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/><path d="M24 46l-11 7 4-11z" fill="#ffb98a"/><path d="M24 46l-9 2" stroke="#d8302a" stroke-width="2" stroke-linecap="round"/><circle cx="71" cy="30" r="3.2" fill="#1a2240"/><circle cx="71.8" cy="29.2" r="1" fill="#fff"/><path d="M60 54l-2 8M52 56l-2 8M44 55l-3 7M66 50l1 9" stroke="#e8a47a" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="58" cy="35" rx="8" ry="3" fill="#fff" opacity=".35"/>',
    ),
    zv_bernard: W(
      '<ellipse cx="52" cy="62" rx="30" ry="4" fill="#0e1f2c" opacity=".14"/><path d="M31 57c-7-21 8-43 30-41 17 2 23 18 17 31-4 8-12 12-21 12z" fill="#f2e6d0"/><path d="M31 57c-3-8-2-16 2-22 2 10 9 18 20 21-8 3-16 3-22 1z" fill="#d9c6a4"/><path d="M39 52c-2-14 8-26 20-24 10 2 12 12 8 18" stroke="#d2b88e" stroke-width="5" fill="none"/><path d="M51 44c0-6 6-8 8-4" stroke="#c4a67a" stroke-width="4" fill="none"/><ellipse cx="46" cy="25" rx="9" ry="4" fill="#fff" opacity=".7"/><path d="M27 50c-7-4-9-12-3-15 4-1 7 2 9 6z" fill="#e04a2c"/><path d="M24 38c3-1 5 0 6 2" stroke="#ff8a6a" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M28 55l-10 6M32 57l-6 8" stroke="#d83a24" stroke-width="4" stroke-linecap="round"/><path d="M25 40v-9M32 40v-8" stroke="#d83a24" stroke-width="2.4" stroke-linecap="round"/><circle cx="25" cy="30" r="3.2" fill="#fff"/><circle cx="32" cy="31" r="3.2" fill="#fff"/><circle cx="25.6" cy="30.4" r="1.7" fill="#1a2240"/><circle cx="32.6" cy="31.4" r="1.7" fill="#1a2240"/>',
    ),
    zv_homard: W(
      '<path d="M86 36l9-6-2 10 2 10-9-6z" fill="#e8603a"/><path d="M29 36c0-8 10-12 25-12h20c8 0 14 6 14 12s-6 12-14 12H54c-15 0-25-4-25-12z" fill="#6b5228"/><path d="M29 38c0 7 10 10 25 10h20c8 0 14-5 14-10-5 4-11 6-17 6H52c-10 0-18-2-23-6z" fill="#5a4220"/><path d="M58 26v20M68 26v20M78 28v16" stroke="#4a3818" stroke-width="2.4"/><ellipse cx="49" cy="30" rx="14" ry="3.5" fill="#a8844c" opacity=".6"/><path d="M30 32c-8-4-14-2-18-8 8-4 14-2 18 4M30 40c-8 4-14 2-18 8 8 4 14 2 18-4" fill="#9a4a22"/><path d="M14 22c-8-4-10-10-6-12 4 2 8 4 10 10zM14 50c-8 4-10 10-6 12 4-2 8-4 10-10z" fill="#e8603a"/><path d="M32 30L8 12M32 42L8 60" stroke="#e8603a" stroke-width="1.2"/><circle cx="34" cy="32" r="2.8" fill="#1a2240"/><circle cx="34.8" cy="31.2" r=".9" fill="#fff"/><path d="M44 48l-3 8M52 48l-2 9M60 48l-1 9" stroke="#4a3818" stroke-width="2" stroke-linecap="round"/>',
    ),
  };
  try {
    Object.assign(FSH, Object.fromEntries(Object.entries(DES).map(([k, s]) => [k, () => s])));
  } catch (x) {}
  const CRU = [
    { id: "crabe", n: "Crabe", p: 280, sh: "zv_crabe", b: "#e05a2a", f: "#fbe8d8", sz: 0.9 },
    { id: "crevette", n: "Crevette nettoyeuse", p: 230, sh: "zv_crevette", b: "#ffc890", f: "#d8302a", sz: 0.8 },
    { id: "bernard", n: "Bernard-l'ermite", p: 310, sh: "zv_bernard", b: "#f2e6d0", f: "#d83a24", sz: 0.9 },
    { id: "homard", n: "Homard", p: 430, sh: "zv_homard", b: "#6b5228", f: "#d8582a", sz: 1.1 },
  ].map((e) => ({ ...e, pk: "crustaces", pack: "crustaces", nv: 1 }));
  const cru = (id) => FISH.find((x) => x.id === id) || CRU.find((x) => x.id === id) || (window.PKFISH || []).find((x) => x.id === id);
  const injCru = () =>
    CRU.forEach((c) => {
      const f = FISH.find((x) => x.id === c.id);
      f ? Object.assign(f, { sh: c.sh, pk: c.pk, pack: c.pack }) : (window.aqPkHas && aqPkHas("crustaces")) || UNL() ? FISH.push(c) : 0;
    });
  try {
    injCru();
  } catch (x) {}
  if (window.PKS && !PKS.crustaces)
    PKS.crustaces = { n: "Pack Crustacés", px: "2,99 $", fl: 300, f: CRU.map((c) => c.id), d: [], w: null, dt: 0 }; /* en vente dès maintenant (demandé le 9 déc. 2026, avant le 12) */
  if (window.aqPkGrant) {
    const _g = aqPkGrant;
    window.aqPkGrant = function (k) {
      "crustaces" === k && (st.set("pk:crustaces", 1), injCru(), st.set("pk:crustaces", 0));
      return _g.apply(this, arguments);
    };
  }

  /* ---------- classement ---------- */
  const PLANTES = new Set(
    "algues corail herbier varech herbtortue bambous lotus cerisier cocotier gorgone cerveau acropora tubes mous patate tubicoles champis plumes eponge phospho".split(" "),
  );
  const TH = [
    ["a", "Lagon"],
    ["b", "Atlantide"],
    ["c", "Zen"],
    ["d", "Abysses"],
    ["e", "Récif"],
    ["f", "Étoiles"],
  ];
  const NMT = Object.fromEntries(TH);
  const GTH = { sea: "a", atl: "b", zen: "c", aby: "d", rec: "e", eto: "f" };
  const SPC = [
    ["no", "Noël", "noel", ["#d85a6a", "#2c6a5a"]],
    ["pe", "Pêche", "koiciel", ["#6fae86", "#2a5a6a"]],
    ["ga", "Galacfish", "etoile", ["#7a62d8", "#221c64"]],
    ["hi", "Histoire", "lumignon", ["#e8b45a", "#9a5a36"]],
    ["pk", "Packs", "beluga", ["#7ec8ee", "#3463b0"]],
    ["se", "Déco de la semaine", "d:corailae", ["#9ff5dc", "#2a8a7a"]],
  ];
  const NIVF = () => (window.AQXP && AQXP.NIVF) || {};
  const NIVD = () => (window.AQXP && AQXP.NIVD) || {};
  const lvl = (x, t) => ("f" === t ? NIVF() : NIVD())[x.id] || 1;
  const bande = (L) => "abcdef"[Math.min(5, Math.floor(L / 10))];
  const theme = (x, t) => ("d" === t && GTH[x.g]) || bande(lvl(x, t));
  const speF = (x) => !!(x.pk || x.lk || x.ev || x.ad || x.pe || x.gl || x.sl || x.xx);
  const speD = (x) => !!(x.sem || x.pk || x.lk || x.ad || x.ch || ["xmas", "winter", "pol"].includes(x.g));
  const cat = (x) =>
    x.sem ? "se" : x.pk ? "pk" : x.pe || x.ch ? "pe" : x.lk || x.ev || x.ad || ["xmas", "winter"].includes(x.g) ? "no" : x.sl ? "hi" : x.gl || x.xx ? "ga" : "no";
  const niveau = () => (window.AQXP ? AQXP.niveau().L : 1);
  /* v2040 : décor « du thème » (onglet Décorations) = dans l'harmonie d'un aquarium (AQHARM) sans être dans AQHORS
     (plantes, coraux, patinoire), voir themes.js. Tous les autres vont dans Trouvailles, sans rien à déclarer. */
  let AVT = null;
  const duTheme = (x) => {
    if (!window.AQHARM) return !0;
    AVT || (AVT = new Set(Object.values(AQHARM).flat().filter((i) => !(window.AQHORS || []).includes(i))));
    return AVT.has(x.id);
  };
  /* v2042 (demandé) : Trouvailles, même fond de sable pour toutes les cartes (CSS .tr-pl, .tr-ob) et filtre par genre */
  const TRV = [
    ["pl", "Plantes et coraux", "corail", ["#ffd0dc", "#d8688c"]],
    ["ob", "Objets", "canard", ["#dff5b0", "#5fae4a"]],
  ];
  const genre = (x) => "tr-" + ((window.AQPLANTES || []).includes(x.id) ? "pl" : "ob");
  const PRE = { spe: "s-", cur: "tr-" };

  /* état d'un objet : null = caché ; sinon {k: buy|own|lk|pack, txt, sil, nom} */
  function etat(x, t, e) {
    const own = "f" === t ? !!e.f[x.id] : void 0 !== e.d[x.id];
    if ("d" === t && aqHid(x, t, e)) return null;
    /* déco de la semaine (étape 9 du Social) : achetable seulement par ceux qui l'ont gagnée (objectif atteint + participé) */
    /* mode illimité : toutes les décos de la semaine visibles et achetables, même futures (pour tester) */
    if (x.sem && !UNL() && !(window.DSEM && DSEM.gagne(x))) return own ? { k: "own" } : null;
    if (x.pk && !(window.aqPkHas && aqPkHas(x.pk))) {
      if (!(window.pkOpen && pkOpen(x.pk))) return null;
      return { k: "pack" };
    }
    if (own && !("d" === t && aqDup(x))) return { k: "own" };
    if (x.pe && "f" === t && !UNL()) return { k: "lk", txt: "Pêche", sil: 1, nom: "???", msg: "Se pêche dans le jeu Pêche." };
    if (aqGLk(x))
      return x.ad
        ? { k: "lk", txt: x.ad + " déc.", msg: "Offert par le calendrier de l’avent, le " + x.ad + " décembre." }
        : x.xx
          ? { k: "lk", txt: "???", sil: 1, nom: "???", msg: "Se débloquera plus tard." }
          : x.sl
            ? { k: "lk", txt: "Étape " + x.sl, msg: "Atteins l’étape " + x.sl + " de l’histoire pour le débloquer." }
            : { k: "lk", txt: "Galacfish " + x.gl, msg: "Termine le niveau " + x.gl + " de Galacfish pour le débloquer." };
    const r = aqTL(x, t, e);
    if (r && window.AQXP && AQXP.loin(r)) return null;
    /* décor de la clé de Zeni, pas encore acheté (cle-de-zeni.js) */
    if (!own && "d" === t && window.CLEZ && CLEZ.faut(x.id)) return ACHATS_OUVERTS ? { k: "cle" } : null;
    if (r) {
      return { k: "lk", txt: "Palier " + r, L: r, msg: "Se débloque au palier " + r + " de l’aquarium." };
    }
    return { k: "buy" };
  }

  /* ---------- dessins ---------- */
  const dsvg = (d) => (d ? `<svg viewBox="${d.vb || "0 0 100 100"}" aria-hidden="true">${window.AQACCORD ? AQACCORD.vue(d) : d.svg}</svg>` : "");
  const DS = (id) => dsvg(DECO.find((x) => x.id === id));
  const FS = (id) => {
    const f = cru(id);
    return f ? fishSVG(f) : "";
  };
  const BUL = '<i class="bqbu" aria-hidden="true"></i>';
  const GIFT =
    '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="90" rx="32" ry="5" fill="#0e1f2c" opacity=".15"/><path d="M18 44h64v40a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="#e86a8a"/><path d="M18 44h64v10H18z" fill="#c94f72"/><rect x="13" y="32" width="74" height="16" rx="5" fill="#f689a6"/><rect x="13" y="32" width="74" height="6" rx="3" fill="#ffb3c6" opacity=".7"/><path d="M43 32h14v58H43z" fill="#ffd36b"/><path d="M43 32h5v58h-5z" fill="#fff0b8" opacity=".7"/><path d="M50 32c-8-14-26-18-28-8-2 9 16 9 28 8zM50 32c8-14 26-18 28-8 2 9-16 9-28 8z" fill="#ffc94a"/><path d="M50 32c-6-9-17-12-19-7" stroke="#fff0b8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="50" cy="31" r="6" fill="#f5b43a"/><path d="M26 58v22" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/></svg>';
  const STAR =
    '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8l10 26 28 2-21 18 7 28-24-15-24 15 7-28-21-18 28-2z" fill="#ffd45a"/><path d="M50 8l10 26 28 2-21 18 7 28-24-15z" fill="#f3b432"/><path d="M50 18l6 18-6 4z" fill="#fff4c2" opacity=".85"/><path d="M84 4v16M76 12h16" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M16 74v12M10 80h12" stroke="#bfe8ff" stroke-width="2.5" stroke-linecap="round"/><circle cx="86" cy="80" r="3" fill="#bfe8ff"/></svg>';
  const XI = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const FL = (s) =>
    `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${s ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const LOCK =
    '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  const TABS = [
    ["fish", "Poissons", () => FS("rouge"), ["#ffe08a", "#f39a3a"]],
    ["deco", "Décorations", () => DS("chateau"), ["#9fe0ff", "#3a86d6"]],
    ["cur", "Trouvailles", () => DS("canard"), ["#dff5b0", "#5fae4a"]],
    ["spe", "Spéciaux", () => STAR, ["#e0c6ff", "#8a5ee0"]],
    ["pack", "Packs", () => GIFT, ["#ffc2d4", "#e2587e"]],
  ];

  /* motifs du fond (un par section) et lumière du haut */
  const R = (a, f) => a.map(f).join("");
  const MOT = {
    fish: () =>
      `<svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMid slice"><g class="bqm-nage">${R(
        [[250, 18, 0.75], [175, 98, 0.55], [330, 612, 0.85], [200, 650, 0.6], [8, 640, 0.6]],
        ([x, y, k]) =>
          `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff3d6" opacity=".26"><path d="M0 0c8-8 22-8 30 0l8-6v12l-8-6c-8 8-22 8-30 0z"/><path d="M-18 14c6-6 16-6 22 0l6-4v8l-6-4c-6 6-16 6-22 0z" opacity=".8"/><path d="M14 22c5-5 13-5 18 0l5-4v8l-5-4c-5 5-13 5-18 0z" opacity=".6"/></g>`,
      )}</g></svg>`,
    deco: () =>
      `<svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMax slice"><g fill="#d8f4ff" opacity=".16"><path d="M0 700V560c40-10 70 6 110-4s80-30 130-14 90 10 150-6V700z"/><path d="M-10 640h40v-90a20 20 0 0 1 40 0v90h30v-60h20v60"/><rect x="300" y="520" width="16" height="130" rx="3"/><rect x="340" y="545" width="16" height="105" rx="3"/><path d="M292 520h72v-12h-72z"/></g><g stroke="#e8f8ff" stroke-width="1.4" fill="none" opacity=".1"><path d="M0 610c60-14 120 10 190-2s130-16 200 0"/><path d="M0 650c70-12 130 10 200 0s120-12 190 2"/></g></svg>`,
    pco: () =>
      `<svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMax slice"><g fill="none" stroke="#c8f5d6" stroke-linecap="round" opacity=".24">${R(
        [[12, 4], [30, 3], [48, 5], [340, 4], [358, 6], [378, 3]],
        ([x, w], i) => `<g class="bqm-alg" style="transform-origin:${x}px 700px;animation-delay:${-i * 1.3}s"><path stroke-width="${w}" d="M${x} 700c${i % 2 ? 14 : -14}-60 ${i % 2 ? -16 : 16}-110 0-${170 + i * 25}"/></g>`,
      )}</g><g fill="#c8f5d6" opacity=".1"><circle cx="70" cy="690" r="26"/><circle cx="320" cy="694" r="30"/></g></svg>`,
    spe: () =>
      `<svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMid slice">${R(
        [[250, 22, 7], [330, 64, 5], [190, 96, 4], [372, 330, 6], [10, 300, 5], [110, 640, 7], [300, 630, 9], [200, 676, 5], [30, 600, 4]],
        ([x, y, r], i) =>
          `<g class="bqm-sc" style="animation-delay:${-i * 0.9}s"><path d="M${x} ${y - r}q1 ${r - 1} ${r} ${r}q-${r - 1} 1-${r} ${r}q-1-${r - 1}-${r}-${r}q${r - 1}-1 ${r}-${r}z" fill="#fff4c8" opacity=".45"/></g>`,
      )}</svg>`,
    pack: () =>
      `<svg viewBox="0 0 390 700" preserveAspectRatio="none"><g opacity=".14" fill="#ffe2ec"><path d="M-20 0h70L170 700H60z"/><path d="M150 0h40l140 700h-60z"/><path d="M300 0h60l60 700h-50z"/></g><g fill="#fff" opacity=".18"><circle cx="40" cy="500" r="3"/><circle cx="360" cy="420" r="4"/><circle cx="330" cy="610" r="2.5"/><circle cx="60" cy="640" r="3.5"/></g></svg>`,
  };
  const TOP = {
    fish: () =>
      `<svg viewBox="0 0 390 260" preserveAspectRatio="xMidYMid slice"><g fill="#fff6dc">${R(
        [[60, 60, 26, 0.18], [120, 30, 14, 0.22], [300, 50, 34, 0.14], [350, 120, 16, 0.18], [200, 110, 10, 0.2], [30, 150, 12, 0.15], [250, 170, 20, 0.1]],
        ([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`,
      )}</g></svg>`,
    deco: () =>
      `<svg viewBox="0 0 390 260" preserveAspectRatio="none"><g fill="#e6f8ff">${R(
        [[20, 60, 0.16], [110, 40, 0.12], [210, 70, 0.15], [300, 45, 0.11]],
        ([x, w, o]) => `<path d="M${x} -10h${w}l${w * 1.6} 280h-${w}z" opacity="${o}"/>`,
      )}</g></svg>`,
    pco: () =>
      `<svg viewBox="0 0 390 260" preserveAspectRatio="xMidYMid slice"><g fill="#eaffd8">${R(
        [[40, 40, 30, 22, 0.16], [150, 20, 24, 16, 0.13], [260, 60, 36, 24, 0.15], [350, 30, 20, 14, 0.14], [90, 140, 22, 14, 0.1], [220, 160, 28, 18, 0.09], [330, 150, 18, 12, 0.1]],
        ([x, y, a, b, o]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" opacity="${o}"/>`,
      )}</g></svg>`,
    spe: () =>
      `<svg viewBox="0 0 390 260" preserveAspectRatio="xMidYMid slice"><ellipse cx="120" cy="40" rx="160" ry="70" fill="#d9c6ff" opacity=".16"/><ellipse cx="320" cy="90" rx="110" ry="50" fill="#ffd9f2" opacity=".1"/><g fill="#fff">${Array.from(
        { length: 34 },
        (_, i) => `<circle cx="${(i * 97) % 390}" cy="${(i * 53) % 230}" r="${i % 5 ? 0.9 : 1.6}" opacity="${0.35 + (i % 3) * 0.15}"/>`,
      ).join("")}</g></svg>`,
    pack: () =>
      `<svg viewBox="0 0 390 260" preserveAspectRatio="xMidYMid slice"><g fill="#ffe4ee">${R(
        [[50, 50, 28, 0.16], [140, 90, 18, 0.12], [230, 30, 22, 0.14], [320, 80, 32, 0.12], [370, 20, 12, 0.18], [90, 180, 14, 0.1], [280, 190, 20, 0.08]],
        ([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="1.2" opacity="${o * 1.2}"/>`,
      )}</g></svg>`,
  };

  /* Trouvailles : montgolfières, notes et parapluies à la dérive */
  MOT.cur = () =>
    `<svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMid slice"><g class="bqm-nage" fill="#f4ffd8">${R(
      [[300, 14, 1, 0], [196, 74, 0.6, 1], [22, 596, 0.9, 2], [330, 560, 1.15, 0], [210, 634, 0.8, 1], [120, 652, 0.6, 2]],
      ([x, y, k, f]) =>
        `<g transform="translate(${x} ${y}) scale(${k})" opacity=".2">${
          [
            '<path d="M20 0c13 0 21 9 21 20 0 10-9 17-13 25H12C8 37-1 30-1 20-1 9 7 0 20 0zM13 49h14v3H13zM14 54h12v8a3 3 0 0 1-3 3h-6a3 3 0 0 1-3-3z"/>',
            '<path d="M12 4l24-4v30a7 6 0 1 1-4-5V10L16 13v23a7 6 0 1 1-4-5z"/>',
            '<path d="M0 24C2 8 12 0 24 0s22 8 24 24c-4-4-10-4-13 0-3-4-8-4-11 0-3-4-8-4-11 0-3-4-9-4-13 0zM22.5 24h3v20a7 7 0 0 1-14 0h3a4 4 0 0 0 8 0z"/>',
          ][f]
        }</g>`,
    )}</g></svg>`;
  TOP.cur = TOP.pco;
  MOT.aq = MOT.deco;
  TOP.aq = TOP.fish;

  /* vignettes des aquariums (fond des cartes et puces du tri) : une règle de style par aquarium, une seule fois.
     Coûteuses (décor peint recomposé) : faites au calme après l'ouverture de l'aquarium, une à la fois,
     ou toutes d'un coup quand la boutique ou l'inventaire s'ouvre (tout = 1) */
  let VG = 0, VGo = 0;
  const une = () => {
    const m = TH[VG++][0];
    try {
      const v = AQMES.vignette(m),
        c = document.createElement("canvas");
      c.width = 220;
      c.height = Math.round((220 * v.height) / v.width);
      c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      let s = $("#bqvg");
      s || ((s = document.createElement("style")), (s.id = "bqvg"), document.head.appendChild(s));
      /* insertRule : réécrire la feuille ferait recalculer le style de toute la page à chaque vignette */
      s.sheet.insertRule(`.bq .m-${m}{--vg:url(${c.toDataURL("image/jpeg", 0.72)})}`, s.sheet.cssRules.length);
    } catch (x) {}
  };
  const vignettes = (tout) => {
    if (VG >= TH.length || !window.AQMES) return;
    if (tout) {
      while (VG < TH.length) une();
      return;
    }
    if (VGo) return;
    VGo = 1;
    const calme = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 200));
    const pas = () => {
      /* pas pendant que la coquille du jardin s'ouvre ou se ferme : une vignette, c'est un à-coup */
      if (window.COQ && COQ.actif()) return void setTimeout(pas, 1200);
      if (VG < TH.length) une();
      VG < TH.length ? calme(pas) : (VGo = 0);
    };
    setTimeout(() => calme(pas), 2500);
  };
  /* une vignette de plus, demandée par l'aquarium quand il prépare tout d'avance (auCalme, scene-3d.js) ; faux = plus rien à faire */
  const avancer = () => VG < TH.length && !!window.AQMES && (une(), !0);

  /* ---------- état de la boutique ---------- */
  const S = { tab: "fish", f: { fish: "t", deco: "t", cur: "t", spe: "t" }, sx: {}, frais: 0, avancer };
  window.BQ = S;
  /* onglet d'un décor (cle-de-zeni.js : « Voir dans la boutique ») */
  S.onglet = (id) => {
    const d = DECO.find((x) => x.id === id);
    return !d ? "deco" : speD(d) ? "spe" : duTheme(d) ? "deco" : "cur";
  };

  function cartes(tab, e) {
    const L = [];
    const add = (x, t, et, m, tag, lv) => et && L.push({ x, t, et, m, tag, lv });
    if ("spe" === tab) {
      SPC.forEach(([k, nm]) => {
        FISH.filter((x) => speF(x) && cat(x) === k).forEach((x) => add(x, "f", etat(x, "f", e), "s-" + k, nm, 0));
        "pk" === k &&
          Object.keys(window.PKS || {}).forEach((p) =>
            PKS[p].f.forEach((id) => FISH.some((y) => y.id === id) || add(cru(id), "f", etat(cru(id), "f", e), "s-pk", nm, 0)),
          );
        DECO.filter((x) => !x.cache && speD(x) && cat(x) === k).forEach((x) => add(x, "d", etat(x, "d", e), "s-" + k, nm, 0));
      });
      /* demandé : les objets débloqués d'abord (à acheter, puis possédés), ensuite les packs, puis les verrouillés, et tout en bas ceux de la clé de Zeni */
      const RG = { buy: 0, own: 1, pack: 2, lk: 3, cle: 4 };
      return L.map((o, i) => [o, i]).sort((a, b) => RG[a[0].et.k] - RG[b[0].et.k] || a[1] - b[1]).map(([o]) => o);
    }
    if ("fish" === tab)
      FISH.filter((x) => !speF(x)).forEach((x) => {
        /* poissons qui s'achètent ensemble : une seule carte, tant que le joueur n'en a aucun */
        const g = aqGrN(x.id, e);
        if (g && AQGRP[x.id] !== g) return;
        add(x, "f", etat(x, "f", e), "m-" + theme(x, "f"), NMT[theme(x, "f")], lvl(x, "f"));
        g && L.length && L[L.length - 1].x === x && (L[L.length - 1].g = g);
      });
    else DECO.filter((x) => !x.cache && !speD(x) && ("deco" === tab) === duTheme(x)).forEach((x) => add(x, "d", etat(x, "d", e), "cur" === tab ? genre(x) : "m-" + theme(x, "d"), NMT[theme(x, "d")], lvl(x, "d")));
    return ordre(L);
  }
  /* v1750 (demandé) : en haut, les derniers objets débloqués puis les 1 à 3 à venir (verrouillés, niveau + 2 au plus),
     ensuite tous les autres du plus récent au plus ancien */
  function ordre(T0) {
    /* demandé : sans la clé de Zeni, ses décors tout en bas, après les autres */
    const cle = T0.filter((o) => "cle" === o.et.k).sort((a, b) => b.lv - a.lv),
      L = T0.filter((o) => "cle" !== o.et.k),
      lk = (o) => "lk" === o.et.k,
      top = Math.max(0, ...L.filter((o) => !lk(o)).map((o) => o.lv || 0));
    return L.filter((o) => !lk(o) && o.lv === top).concat(
      L.filter(lk).sort((a, b) => a.lv - b.lv),
      L.filter((o) => !lk(o) && o.lv !== top).sort((a, b) => b.lv - a.lv),
      cle,
    );
  }
  function carte(o) {
    const { x, t, et, g } = o,
      art = g ? aqGrSVG(g) : "f" === t ? fishSVG(x) : dsvg(x),
      p = g ? g.p : x.p,
      nom = et.nom || (g || x).n;
    let pill, a = "";
    if ("own" === et.k) pill = '<span class="bqp own">✓ Possédé</span>';
    else if ("pack" === et.k) ((pill = '<span class="bqp pk">Voir le pack</span>'), (a = ' data-a="aqtab" data-v="pack"'));
    else if ("cle" === et.k) ((pill = `<span class="bqp dcle">${CLEZD.etiq(296, T("Clé de Zeni"))}</span>`), (a = ' data-a="clezPop" data-v="d"'));
    else if ("lk" === et.k)
      ((pill = `<span class="bqp lkp">${LOCK} ${esc(et.txt)}</span>`), (a = ` data-a="bqlk" data-v="${esc(et.msg || "")}"`));
    else
      ((pill = `<span class="bqp${!UNL() && fl < p ? " low" : ""}">${p ? p + " " + BUL : "Obtenir"}</span>`),
        (a = ` data-a="aqbuy" data-v="${t}:${x.id}"`));
    return `<div class="bqc ${o.m}${"lk" === et.k ? " lk" : ""}${et.sil ? " sil" : ""}${"own" === et.k ? " own" : ""}${"cle" === et.k ? " dcle" : ""}"${a} data-l="${o.lv || 0}" data-k="${t}:${x.id}" role="button" tabindex="0" aria-label="${esc(nom)}"><div class="bqart${"d" === t ? " dq" : ""}">${art}</div><b class="bqn">${esc(nom)}</b>${pill}</div>`;
  }
  function filtres(tab, L) {
    if ("spe" === tab) {
      const ks = SPC.filter(([k]) => L.some((o) => o.m === "s-" + k));
      return [["t", "Tout", '<b class="all"></b>']].concat(
        ks.map(([k, nm, f, c]) => [k, nm, `<b class="spc" style="--c1:${c[0]};--c2:${c[1]}">${f.indexOf("d:") ? FS(f) : DS(f.slice(2))}</b>`]),
      );
    }
    if ("cur" === tab)
      return [["t", "Tout", '<b class="all"></b>']].concat(
        TRV.filter(([k]) => L.some((o) => o.m === "tr-" + k)).map(([k, nm, d, c]) => [k, nm, `<b class="spc" style="--c1:${c[0]};--c2:${c[1]}">${DS(d)}</b>`]),
      );
    const ms = TH.filter(([m]) => L.some((o) => o.m === "m-" + m));
    return [["t", "Tout", '<b class="all"></b>']].concat(ms.map(([m, nm]) => [m, nm, `<b class="vg m-${m}"></b>`]));
  }

  /* ---------- Packs (v1747, maquettes validées : canevas « Calmos – Refonte des cartes de packs », piste A) ----------
     Liste : cartes compactes animées (scène, contenu complet, valeur, « Voir le pack » + « Acheter · prix »).
     Fiche (POP, fenêtre plein écran depuis v1748) : bouton Retour, grande scène, aquarium inclus (Polaire), animaux et décorations (noms seuls),
     valeur, achat, conditions d'achat. Animations coupées en mode calme et en mouvement réduit. */
  /* scènes : [id, "f" poisson | "d" décor, style, classe (n nage, f flotte, w marche)] */
  const PKV = {
    polaire: {
      th: "po", aq: "Aquarium Polaire", aqd: "Un nouveau bassin à part, sous la banquise, plus grand que ton premier aquarium.",
      tag: "Un aquarium entier sous la banquise, avec ses bébés animaux, ses décors et de quoi habiller ton Zeni.",
      som: "1 aquarium · 4 bébés animaux · 3 décorations · 3 pièces pour ton Zeni", tf: "Les bébés animaux", note: "Les décorations vont aussi dans tes autres aquariums.",
      nm: { phoque: "Phoque", bebeping: "Pingouin", beluga: "Béluga", narval: "Narval", pglace: "Bloc de glace", psapin: "Sapin enneigé", pgrotte: "Grotte de glace" },
      v: { card: "#f7fbff", ink: "#1b2c55", mut: "#4f6385", acc: "#2c5fb0", acc2: "#3a7fb8", b1: "#5f9fe0", b2: "#3d78c4", tint: "#e6f0fa", bon: "rgba(15,35,90,.55)",
        ciel: "linear-gradient(180deg,#bfe3f7 0%,#7fb7e6 60%,#4f86c8 100%)", sable: "radial-gradient(ellipse at 50% 30%,#fff 0%,#dceaf6 70%)" },
      mini: [
        ["pgrotte", "d", "left:1.5%;bottom:3%;width:23%"], ["pglace", "d", "left:43%;bottom:4%;width:15%"], ["psapin", "d", "right:3%;bottom:3%;width:12%"],
        ["phoque", "f", "left:26%;bottom:6%;width:15%", "f"], ["bebeping", "f", "left:69%;bottom:6%;width:7%", "w"],
        ["beluga", "f", "top:26%;width:24%;--d:38s", "n"], ["narval", "f", "top:48%;width:22%;--d:30s;--r:-16s", "n"],
      ],
      grand: [
        ["pgrotte", "d", "left:1%;bottom:4%;width:30%"], ["pglace", "d", "left:59%;bottom:5%;width:17%"], ["psapin", "d", "right:3%;bottom:4%;width:16%"],
        ["phoque", "f", "left:32%;bottom:7%;width:22%", "f"], ["bebeping", "f", "left:52%;bottom:7%;width:7%", "w"],
        ["beluga", "f", "top:13%;width:30%;--d:36s", "n"], ["narval", "f", "top:33%;width:28%;--d:28s;--r:-15s", "n"],
      ],
    },
    crustaces: {
      tag: "4 crustacés et leurs cachettes, pour tous tes aquariums.", som: "4 crustacés · 4 décorations", tf: "Les crustacés",
      note: "Chaque crustacé vient rendre visite à sa décoration.",
      nm: { crabe: "Crabe", crevette: "Crevette", bernard: "Bernard", homard: "Homard", casier: "Casier", coqvide: "Coquilles", merou: "Mérou", seau: "Seau" },
      v: { card: "#fff7f1", ink: "#4a1f1b", mut: "#7d5a52", acc: "#b5443b", acc2: "#a0603a", b1: "#e9826e", b2: "#cc5f4f", tint: "#fbe9df", bon: "rgba(140,60,50,.5)",
        ciel: "linear-gradient(180deg,#ffd9c2 0%,#f7b9a0 50%,#e98f7a 100%)", sable: "radial-gradient(ellipse at 50% 30%,#fff1df 0%,#f3d3b4 70%)" },
      mini: [
        ["casier", "d", "left:1.5%;bottom:4%;width:23%"], ["coqvide", "d", "left:26.5%;bottom:4%;width:15.5%"], ["merou", "d", "left:44%;bottom:4%;width:20.5%"], ["seau", "d", "right:2%;bottom:4%;width:19%"],
        ["homard", "f", "left:4%;bottom:30%;width:18%", "f"], ["crevette", "f", "left:59%;top:47%;width:10.5%", "f"],
        ["crabe", "f", "left:25%;bottom:4%;width:11%", "w"], ["bernard", "f", "left:65%;bottom:4%;width:8.5%", "w"],
      ],
      grand: [
        ["casier", "d", "left:1.5%;bottom:6%;width:27%"], ["coqvide", "d", "left:27%;bottom:5%;width:15%"], ["merou", "d", "left:43%;bottom:6%;width:25%"], ["seau", "d", "right:1.5%;bottom:5%;width:24%"],
        ["homard", "f", "left:3%;bottom:40%;width:26%", "f"], ["crevette", "f", "left:61%;top:33%;width:14%", "f"],
        ["crabe", "f", "left:62%;bottom:6%;width:13%", "w"], ["bernard", "f", "left:30%;bottom:6%;width:9%", "w"],
      ],
    },
    pouponniere: {
      tag: "4 bébés poissons et leur coin de jeux, à mettre dans tous tes aquariums.", som: "4 bébés poissons · 4 décorations", tf: "Les bébés",
      note: "Les bébés viennent jouer avec chaque décoration, parfois tous ensemble.",
      nm: { berceau: "Berceau", mobile: "Mobile", biberon: "Biberon", toboggan: "Toboggan" },
      v: { card: "#fffafc", ink: "#1e2a55", mut: "#55607f", acc: "#c0406c", acc2: "#3f78b5", b1: "#6aa6dc", b2: "#4c86c4", tint: "#fdeef3", bon: "rgba(70,90,160,.55)",
        ciel: "linear-gradient(180deg,#ffdbe6 0%,#d7e3f6 52%,#a8cbeb 100%)", sable: "radial-gradient(ellipse at 50% 30%,#fff3e6 0%,#f4dcc6 70%)" },
      mini: [
        ["berceau", "d", "left:2%;bottom:6%;width:24%"], ["biberon", "d", "left:28%;bottom:8%;width:6%"], ["mobile", "d", "left:59%;bottom:6%;width:13%"], ["toboggan", "d", "right:2%;bottom:5%;width:24%"],
        ["bglobe", "f", "left:12%;top:44%;width:8.5%", "f"], ["bhippo", "f", "left:51%;top:40%;width:5.5%", "f"],
        ["bclown", "f", "top:58%;width:10.5%;--d:26s", "n"], ["braie", "f", "top:38%;width:13%;--d:36s;--r:-18s", "n"],
      ],
      grand: [
        ["berceau", "d", "left:2%;bottom:6%;width:29%"], ["biberon", "d", "left:33%;bottom:8%;width:10.5%"], ["mobile", "d", "left:45%;bottom:7%;width:18%"], ["toboggan", "d", "right:2%;bottom:6%;width:33%"],
        ["braie", "f", "left:39%;top:22%;width:19%", "f"], ["bglobe", "f", "right:19%;top:36%;width:14%", "f"],
        ["bhippo", "f", "left:65%;top:41%;width:7%", "f"], ["bclown", "f", "top:28%;width:17%;--d:26s", "n"],
      ],
    },
  };
  let VIGPO = "";
  const vigAq = (th) => {
    if (VIGPO) return VIGPO;
    try {
      VIGPO = window.AQMES && AQMES.vignette ? AQMES.vignette(th).toDataURL("image/jpeg", 0.85) : "";
    } catch (x) {}
    return VIGPO;
  };
  const pkNom = (k, id) => {
    const V = PKV[k];
    if (V.nm[id]) return V.nm[id];
    const f = cru(id);
    return f ? f.n.replace(/^Bébé /, "").replace(/,.*$/, "") : id;
  };
  const pkDessin = (t, id) => (t === "d" ? DS(id) : FS(id));
  const scene = (k, L, grand) => {
    const V = PKV[k],
      P = PKS[k],
      aq = V.th ? vigAq(V.th) : "";
    const fond = aq
      ? `<div class="bqkf"><img class="bqkpan" src="${aq}" alt="" aria-hidden="true"></div>`
      : `<div class="bqkf" style="background:${V.v.ciel}"><i class="bqkray"></i><i class="bqksab" style="background:${V.v.sable}"></i></div>`;
    const objets = L.map(([id, t, s, c]) =>
      "n" === c
        ? `<div class="bqko bqkn" style="${s}"><div class="bqkfl">${pkDessin(t, id)}</div></div>`
        : `<div class="bqko${c ? " " + { f: "bqkfl", w: "bqkw" }[c] : ""}" style="${s}">${pkDessin(t, id)}</div>`,
    ).join("");
    const bul = [8, 52, 80].map((x, i) => `<i class="bqkbu" style="left:${x}%;--r:${-i * 3}s"></i>`).join("");
    const own = window.aqPkHas && aqPkHas(k);
    return `<div class="bqksc${grand ? " g" : ""}">${fond}${bul}${objets}<span class="bqkrib" style="color:${V.v.acc}">${own ? "Acheté ✓" : "Nouveau"}</span>${aq && !grand ? '<span class="bqkaqt">Aquarium inclus</span>' : ""}<div class="bqkbon" style="background:${V.v.bon}"><b>+${P.fl} ${BUL}</b><small>bulles offertes</small></div></div>`;
  };
  /* pièces du pack pour Zeni (ZJ.duPack, zeni-joueur.js) : L = celles que porte le Zeni dessiné */
  const pkZeni = (L) => {
    const l = ZJ.propre(null);
    L.forEach((x) => (l[x.k] = x.v));
    const b = ZJ.boite(l, [-24, -60, 24, 4]),
      w = Math.max(b[2] - b[0], b[3] - b[1]);
    return ZJ.h(qzGuy0(""), { look: l }).replace(/viewBox="[^"]+"/, `viewBox="${((b[0] + b[2] - w) / 2).toFixed(1)} ${(b[3] - w).toFixed(1)} ${w.toFixed(1)} ${w.toFixed(1)}"`);
  };
  const pkVal = (k) => {
    const P = PKS[k];
    return (window.AQPXB ? P.f.concat(P.d || []).reduce((t, id) => t + (AQPXB[id] || 0), 0) : 0) + ((window.AQPXP || {})[k] || 0) + (P.fl || 0);
  };
  const pkMag = () => (typeof shopOn === "function" && shopOn() ? (typeof inStore === "function" && inStore() ? "Google Play · " : "Stripe · ") : "");
  const pkAchat = (k, grand) => {
    const P = PKS[k],
      V = PKV[k];
    return window.aqPkHas && aqPkHas(k)
      ? `<button class="bqkach own" data-a="pkinv">Voir dans l’inventaire</button>`
      : `<button class="bqkach" data-a="pkbuy" data-v="${k}" style="background:linear-gradient(180deg,${V.v.b1},${V.v.b2})">${window.LIV && LIV.attente(k) ? "Vérifier mon achat" : (grand ? "" : "Acheter · ") + P.px}</button>`;
  };
  const CGV = `<button class="bqtrm" data-a="shopTerms">conditions d’achat</button>`;
  /* packs à montrer : en vente, déjà au joueur, ou payés et en attente ; aucun = pas d'onglet Packs */
  const packsVus = () => Object.keys(window.PKS || {}).filter((k) => PKV[k] && ((window.pkOpen && pkOpen(k)) || (window.aqPkHas && aqPkHas(k)) || (window.LIV && LIV.attente(k))));
  function packs() {
    const ks = packsVus();
    if (!ks.length) return '<p class="bqvide">Les packs arriveront prochainement !</p>';
    return (
      '<div class="bqk">' +
      ks
        .map((k) => {
          const P = PKS[k],
            V = PKV[k],
            ids = P.f.map((id) => ["f", id]).concat((P.d || []).map((id) => ["d", id])),
            Z = ZJ.duPack(k),
            cases =
              (V.th ? `<li class="aq"><img src="${vigAq(V.th)}" alt="${esc(V.aq)}"></li>` : "") +
              ids.map(([t, id]) => `<li style="background:${V.v.tint}" title="${esc(pkNom(k, id))}">${pkDessin(t, id)}</li>`).join("") +
              (Z.length ? `<li style="background:${V.v.tint}" title="${esc("Pour ton Zeni")}">${pkZeni(Z)}</li>` : ""),
            n = ids.length + (V.th ? 1 : 0) + (Z.length ? 1 : 0);
          return `<article class="bqkc" style="background:${V.v.card};--ink:${V.v.ink};--mut:${V.v.mut};--acc:${V.v.acc}">${scene(k, V.mini)}<div class="bqkb"><div class="bqkt"><div><h3>${esc(P.n)}</h3><p>${esc(V.som)}</p></div><div class="bqkv"><small>Valeur</small><b>${pkVal(k).toLocaleString("fr-CA")} ${BUL}</b></div></div><ul class="bqkl" style="grid-template-columns:repeat(${n},minmax(0,1fr))" aria-label="Contenu du pack">${cases}</ul><div class="bqkbt"><button class="bqkvoir" data-a="bqpkv" data-v="${k}">Voir le pack <span aria-hidden="true">›</span></button>${pkAchat(k)}</div></div></article>`;
        })
        .join("") +
      (ACHATS_OUVERTS ? `<p class="bqknt">En achetant, tu acceptes les ${CGV} de Calmos.</p>` : "") +
      "</div>"
    );
  }
  /* fiche « Voir le pack » : fenêtre plein écran par-dessus l'aquarium (v1748, demandé) */
  const POP = {
    el: null,
    k: null,
    bk: null,
    rendre() {
      if (!POP.el) return;
      const L = POP.el.querySelector(".bqk"),
        y = L ? L.scrollTop : 0;
      POP.el.innerHTML = fiche(POP.k);
      const L2 = POP.el.querySelector(".bqk");
      L2 && (L2.scrollTop = y);
    },
    ouvrir(k) {
      if (!(window.PKS || {})[k] || !PKV[k]) return;
      POP.k = k;
      if (!POP.el) {
        POP.bk = window.__calmosBack;
        window.__calmosBack = POP.fn = () => (POP.fermer(), !0);
        const e = (POP.el = document.createElement("div"));
        e.className = "bqkpop";
        e.setAttribute("role", "dialog");
        e.setAttribute("aria-modal", "true");
        e.setAttribute("aria-label", PKS[k].n);
        /* conditions d'achat, inventaire : on ferme la fenêtre avant d'y aller */
        e.addEventListener(
          "click",
          (ev) => {
            const a = ev.target.closest && ev.target.closest("[data-a]");
            a && ["shopTerms", "pkinv", "zjO"].includes(a.dataset.a) && POP.fermer();
          },
          !0,
        );
        document.body.appendChild(e);
      }
      POP.rendre();
      const L = POP.el.querySelector(".bqk");
      L && (L.scrollTop = 0);
      requestAnimationFrame(() => POP.el && POP.el.classList.add("on"));
      try {
        sfx(560, 0.06);
      } catch (x) {}
    },
    fermer() {
      if (!POP.el) return;
      const e = POP.el;
      POP.el = null;
      POP.k = null;
      window.__calmosBack === POP.fn && (window.__calmosBack = POP.bk);
      e.classList.remove("on");
      setTimeout(() => e.remove(), calme() ? 0 : 260);
    },
  };
  window.BQPOP = POP;
  /* achat depuis la fenêtre ou la liste : on rafraîchit l'affichage quand le pack arrive */
  const maj = (POP.maj = () => {
    POP.el && POP.rendre();
    const sh = $("#aqsh");
    sh && sh.classList.contains("open") && "pack" === S.tab && rendre();
  });
  if (act.pkbuy) {
    const _b = act.pkbuy;
    act.pkbuy = async function (k) {
      const r = await _b.apply(this, arguments);
      maj();
      setTimeout(maj, 1500);
      return r;
    };
  }
  function fiche(k) {
    const P = PKS[k],
      V = PKV[k],
      aq = V.th ? vigAq(V.th) : "",
      tuile = (t, id) => `<li><span style="background:${V.v.tint}">${pkDessin(t, id)}</span><b>${esc(pkNom(k, id))}</b></li>`,
      nd = (P.d || []).length,
      Z = ZJ.duPack(k);
    return `<div class="bqk fi"><button class="bqkret" data-a="bqpkr" aria-label="Retour aux packs"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Retour</button>
<article class="bqkc g" style="background:${V.v.card};--ink:${V.v.ink};--mut:${V.v.mut};--acc:${V.v.acc}">${scene(k, V.grand, 1)}<div class="bqkb">
<div><h3>${esc(P.n)}</h3><p class="tg">${esc(V.tag)}</p></div>
${aq ? `<section><h4 style="color:${V.v.acc}">L’aquarium · 1</h4><div class="bqkaq"><img class="bqkpan" src="${aq}" alt="${esc(V.aq)}"><i class="bqkbu" style="left:12%"></i><i class="bqkbu" style="left:70%;--r:-4s"></i><div class="bqko bqkn" style="top:24%;width:22%;--d:30s;--r:-9s"><div class="bqkfl">${FS("beluga")}</div></div><span class="nm">${esc(V.aq)}</span><span class="inc" style="color:${V.v.acc}">Inclus</span></div><p class="nt">${esc(V.aqd)}</p></section>` : ""}
<section><h4 style="color:${V.v.acc}">${esc(V.tf)} · ${P.f.length}</h4><ul class="bqkg" style="grid-template-columns:repeat(${P.f.length},minmax(0,1fr))">${P.f.map((id) => tuile("f", id)).join("")}</ul></section>
${nd ? `<section><h4 style="color:${V.v.acc2}">Les décorations · ${nd}</h4><ul class="bqkg" style="grid-template-columns:repeat(${nd},minmax(0,1fr))">${P.d.map((id) => tuile("d", id)).join("")}</ul><p class="nt">${esc(V.note)}</p></section>` : ""}
${Z.length ? `<section><h4 style="color:${V.v.acc}">Pour ton Zeni · ${Z.length}</h4><ul class="bqkg" style="grid-template-columns:repeat(${Z.length},minmax(0,1fr))">${Z.map((x) => `<li><span style="background:${V.v.tint}">${pkZeni([x])}</span><b>${esc(x.n)}</b></li>`).join("")}</ul>${window.aqPkHas && aqPkHas(k) ? `<button class="bqkvoir bqkz" data-a="zjO">Habiller mon Zeni</button>` : `<p class="nt">Chaque pièce se porte seule ou avec les autres, Chez Zeni.</p>`}</section>` : ""}
<div class="bqkval"><span>Valeur du contenu</span><b>${pkVal(k).toLocaleString("fr-CA")} ${BUL}</b></div>
${pkAchat(k, 1)}
${ACHATS_OUVERTS ? `<small class="bqkcg">Achat unique · ${pkMag()}CAD, taxes en sus<br>En achetant, tu acceptes les ${CGV}</small>` : ""}
</div></article></div>`;
  }

  /* ---------- rendu ---------- */
  function rendre() {
    const sh = $("#aqsh");
    if (!sh) return;
    vignettes(sh.classList.contains("open"));
    const e = aqRead(),
      /* achats fermés : pas d'onglet vide (Packs ; Trouvailles au palier 1, où tout venait de la clé) */
      vide = { pack: !ACHATS_OUVERTS && !packsVus().length, cur: !ACHATS_OUVERTS && !cartes("cur", e).length };
    vide[S.tab] && (S.tab = "fish");
    const tab = S.tab;
    sh.classList.add("bq2");
    sh.dataset.bqm = "shop";
    let bq = sh.querySelector(".bq.bqs");
    if (!bq) {
      bq = document.createElement("div");
      bq.className = "bq bqs";
      bq.innerHTML =
        `<div class="bqfd">${TABS.map(([k]) => `<div class="bqbg t-${k}"><div class="bqtop">${TOP[k]()}</div><div class="bqmot">${MOT[k]()}</div></div>`).join("")}</div>` +
        `<div class="bqh aqsht"><i class="bqgr"></i><div class="bqhd"><h2>Boutique</h2><span class="bqsol"></span><span class="bqsp"></span><button class="bqx" data-a="aqclose" aria-label="Fermer">${XI}</button></div>` +
        `<div class="bqtb">${TABS.map(([k, nm, ic, c]) => `<button data-a="aqtab" data-v="${k}" class="t-${k}"><i style="--c1:${c[0]};--c2:${c[1]}">${ic()}</i><span>${nm}</span></button>`).join("")}</div></div>` +
        '<div class="bqcorps"></div>';
      sh.appendChild(bq);
    }
    bq.dataset.tab = tab;
    vis(sh, bq);
    bq.querySelector(".bqsol").innerHTML = `${FLX()} ${BUL}`;
    bq.querySelectorAll(".bqtb button").forEach((b) => (b.classList.toggle("on", b.dataset.v === tab), (b.style.display = vide[b.dataset.v] ? "none" : "")));
    bq.querySelectorAll(".bqbg").forEach((b) => b.classList.toggle("on", b.classList.contains("t-" + tab)));
    const C = bq.querySelector(".bqcorps");
    if ("pack" === tab) {
      C._sig = "";
      const L0 = C.querySelector(".bqk"),
        y = L0 ? L0.scrollTop : 0;
      C.innerHTML = packs();
      const L = C.querySelector(".bqk");
      L && (L.scrollTop = y);
      POP.el && POP.k && (window.PKS || {})[POP.k] && POP.rendre();
      return;
    }
    const tous = cartes(tab, e),
      F = filtres(tab, tous);
    F.some(([k]) => k === S.f[tab]) || (S.f[tab] = "t");
    const fk = S.f[tab],
      L = "t" === fk ? tous : tous.filter((o) => o.m === (PRE[tab] || "m-") + fk);
    const old = C.querySelector(".bqg"),
      memeVue = old && old.dataset.v === tab + ":" + fk && !S.frais,
      /* v2281 : ce que montre la grille, carte par carte ; rien n'a changé = rien à redessiner (161 décors peints, c'est long) */
      sig = JSON.stringify([F.map((f) => f[0]), L.map((o) => [o.t + o.x.id, o.m, o.lv, o.et.k, o.et.txt, o.et.nom, o.et.sil, o.et.msg, o.g ? o.g.p : o.x.p, "buy" === o.et.k && !UNL() && fl < (o.g ? o.g.p : o.x.p)])]);
    if (old && old.dataset.v === tab + ":" + fk && C._sig === sig) {
      S.frais && (old.scrollTop = 0);
      S.frais = 0;
      return;
    }
    C._sig = sig;
    const sx = memeVue ? old.scrollTop : 0;
    C.innerHTML =
      `<div class="bqgw"><div class="bqg" data-v="${tab}:${fk}">${L.length ? L.map(carte).join("") : '<p class="bqvide">Rien ici pour l’instant.</p>'}</div><button class="bqar g" data-a="bqar" data-v="-1" aria-label="Précédent">${FL(0)}</button><button class="bqar d" data-a="bqar" data-v="1" aria-label="Suivant">${FL(1)}</button></div>` +
      `<div class="bqrl"><div class="bqbar"><i></i></div><div class="bqft">${F.map(([k, nm, im]) => `<button data-a="bqf" data-v="${k}" class="${k === fk ? "on" : ""}" aria-label="${nm}">${im}<em>${nm}</em></button>`).join("")}</div></div>`;
    const g = C.querySelector(".bqg");
    taille(g);
    g.scrollTop = memeVue ? sx : 0;
    S.frais = 0;
    g.onscroll = () => barre(g);
    barre(g);
    const ft = C.querySelector(".bqft .on");
    ft && ft.scrollIntoView({ inline: "nearest", block: "nearest" });
  }
  /* v1750 (demandé) : défilement vertical ; colonnes selon la largeur (3 sur téléphone), cartes un peu plus hautes que larges.
     Jardins (r2) : grandes cartes avec description, 2 colonnes sur téléphone */
  function taille(g) {
    if (!g) return;
    const W = g.clientWidth - 28,
      gap = 10,
      r2 = g.classList.contains("r2"),
      c = Math.max(r2 ? 2 : 3, Math.ceil((W + gap) / ((r2 ? 210 : 160) + gap))),
      cw = (W - gap * (c - 1)) / c;
    g.style.setProperty("--c", c);
    g.style.setProperty("--ch", Math.round(r2 ? Math.min(270, Math.max(210, cw * 1.3)) : Math.min(196, Math.max(140, cw * 1.2))) + "px");
  }
  function barre(g) {
    const C = g.closest(".bqcorps"),
      i = C && C.querySelector(".bqbar i"),
      max = g.scrollWidth - g.clientWidth;
    if (!i) return;
    const w = Math.min(1, g.clientWidth / Math.max(1, g.scrollWidth));
    i.style.width = w * 100 + "%";
    i.style.left = (max > 0 ? (g.scrollLeft / max) * (1 - w) : 0) * 100 + "%";
    C.querySelector(".bqar.g").classList.toggle("off", g.scrollLeft < 4);
    C.querySelector(".bqar.d").classList.toggle("off", g.scrollLeft > max - 4);
    C.querySelector(".bqbar").classList.toggle("off", max < 4);
  }
  const quitter = () => {
    const sh = $("#aqsh");
    sh && (sh.classList.remove("bq2"), delete sh.dataset.bqm);
  };
  const vis = (sh, bq) => sh.querySelectorAll(":scope > .bq").forEach((b) => b.classList.toggle("vis", b === bq));
  const gVis = () => $("#aqsh .bq.vis .bqg");

  /* ---------- coque commune (inventaire, jardins) : fonds, en-tête, bulles illustrées ---------- */
  function coque(cls, titre, tabs, cur) {
    const sh = $("#aqsh");
    sh.classList.add("bq2");
    sh.dataset.bqm = cls;
    let bq = sh.querySelector(".bq." + cls);
    const sig = tabs.map((t) => t[0]).join();
    if (!bq || bq.dataset.sig !== sig) {
      bq && bq.remove();
      bq = document.createElement("div");
      bq.className = "bq " + cls;
      bq.dataset.sig = sig;
      bq.innerHTML =
        `<div class="bqfd">${tabs.map(([k, , , , f]) => `<div class="bqbg t-${f}" data-k="${k}"><div class="bqtop">${TOP[f]()}</div><div class="bqmot">${MOT[f]()}</div></div>`).join("")}</div>` +
        `<div class="bqh aqsht"><i class="bqgr"></i><div class="bqhd"><h2>${titre}</h2><span class="bqsol"></span><span class="bqsp"></span><button class="bqx" data-a="aqclose" aria-label="Fermer">${XI}</button></div>` +
        `<div class="bqtb">${tabs.map(([k, nm, ic, c, , a]) => `<button data-a="${a}" data-v="${k}" data-k="${k}"><i style="--c1:${c[0]};--c2:${c[1]}">${ic()}</i><span>${nm}</span></button>`).join("")}</div></div>` +
        '<div class="bqcorps"></div>';
      sh.appendChild(bq);
    }
    vis(sh, bq);
    bq.dataset.tab = cur;
    bq.querySelector(".bqsol").innerHTML = `${FLX()} ${BUL}`;
    bq.querySelectorAll(".bqtb button").forEach((b) => b.classList.toggle("on", b.dataset.k === cur));
    bq.querySelectorAll(".bqbg").forEach((b) => b.classList.toggle("on", b.dataset.k === cur));
    return bq.querySelector(".bqcorps");
  }
  /* grille + barre + tri en bas ; garde la position si la même vue est redessinée */
  function grille(C, v, cartesH, F, fk, act2, vide, r2) {
    const old = C.querySelector(".bqg"),
      sx = old && old.dataset.v === v ? old.scrollTop : 0;
    const haut = C.querySelector(".bqhaut"),
      hh = haut ? haut.outerHTML : "";
    C.innerHTML =
      hh +
      `<div class="bqgw"><div class="bqg${r2 ? " r2" : ""}" data-v="${v}">${cartesH || `<p class="bqvide">${vide}</p>`}</div><button class="bqar g" data-a="bqar" data-v="-1" aria-label="Précédent">${FL(0)}</button><button class="bqar d" data-a="bqar" data-v="1" aria-label="Suivant">${FL(1)}</button></div>` +
      `<div class="bqrl"><div class="bqbar"><i></i></div>${F.length > 1 ? `<div class="bqft tx">${F.map(([k, nm, n]) => `<button data-a="${act2}" data-v="${k}" class="${k === fk ? "on" : ""}" aria-label="${nm}">${k === "all" ? '<b class="all"></b>' : ""}<span>${nm}</span>${null != n ? `<i>${n}</i>` : ""}</button>`).join("")}</div>` : ""}</div>`;
    const g = C.querySelector(".bqg");
    taille(g);
    g.scrollTop = sx;
    g.onscroll = () => barre(g);
    barre(g);
    return g;
  }

  /* ---------- Inventaire (même style que la boutique) ---------- */
  const KS = ["aq", "aq2", "aq3", "aq4", "aq5", "aq6", "aq7", "aqpo"],
    KN = { aq: "Lagon", aq2: "Atlantide", aq3: "Sakura", aq4: "Abysses", aq5: "Récif", aq6: "Étoiles", aq7: "Mangrove", aqpo: "Polaire" },
    curK = () => ({ b: "aq2", c: "aq3", d: "aq4", e: "aq5", f: "aq6", h: "aq7", po: "aqpo" })[window.AQMD && AQMD()] || "aq";
  const ailleurs = (kind, id) => {
    const k = curK();
    for (const o of KS) {
      if (o === k) continue;
      const x = st.get(o, null);
      if (x && x[kind] && ("f" === kind ? x.f[id] && x.f[id].on : x.d[id] === 1)) return o;
    }
    return null;
  };
  const IVT = [
    ["fish", "Poissons", () => FS("rouge"), ["#ffe08a", "#f39a3a"], "fish", "bqit"],
    ["deco", "Décorations", () => DS("chateau"), ["#9fe0ff", "#3a86d6"], "deco", "bqit"],
    ["cur", "Trouvailles", () => DS("canard"), ["#dff5b0", "#5fae4a"], "cur", "bqit"],
    ["spe", "Spécial", () => STAR, ["#e0c6ff", "#8a5ee0"], "spe", "bqit"],
    ["aq", "Mon aquarium", () => HUB, ["#bfe6ff", "#3f7fcf"], "aq", "bqit"],
  ];
  const HUB =
    '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="90" rx="34" ry="5" fill="#0e1f2c" opacity=".15"/><circle cx="50" cy="48" r="38" fill="#dfe8f2"/><circle cx="50" cy="48" r="38" fill="none" stroke="#9fb2c8" stroke-width="3"/><circle cx="50" cy="48" r="29" fill="#2f8fd0"/><path d="M21 56c8-4 14 2 22-2s14-6 22-2 10 4 14 2v6a29 29 0 0 1-58 0z" fill="#e8d6a8"/><path d="M38 40c5-5 13-5 18 0l6-5v10l-6-5c-5 5-13 5-18 0z" fill="#ffa63a"/><circle cx="42" cy="39" r="1.6" fill="#1a2240"/><circle cx="64" cy="30" r="3" fill="#fff" opacity=".7"/><circle cx="58" cy="24" r="2" fill="#fff" opacity=".6"/><path d="M30 30a24 24 0 0 1 14-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/><g fill="#9fb2c8"><circle cx="50" cy="12" r="3"/><circle cx="86" cy="48" r="3"/><circle cx="50" cy="84" r="3"/><circle cx="14" cy="48" r="3"/></g></svg>';
  const IV = { tab: "fish", f: "all", arm: null };
  window.BQI = IV;
  const BT = { here: "Ranger", stored: "Mettre ici", away: "Déplacer ici" };
  function rendreInv() {
    vignettes(!ferme());
    const e = aqRead(),
      nm = aqNames(e),
      tous = { fish: [], deco: [], cur: [], spe: [], aq: [] };
    /* v1794 : un poisson de pack possédé mais absent du catalogue (pack non encore reconnu au chargement) y est remis */
    Object.keys(e.f).forEach((id) => {
      if (!e.f[id] || FISH.some((x) => x.id === id)) return;
      const c = CRU.find((x) => x.id === id) || (window.PKFISH || []).find((x) => x.id === id);
      c && FISH.push(c);
    });
    FISH.filter((x) => e.f[x.id]).forEach((x) => {
      const aw = e.f[x.id].on ? null : ailleurs("f", x.id),
        s = e.f[x.id].on ? "here" : aw ? "away" : "stored";
      tous[speF(x) ? "spe" : "fish"].push({ x, t: "f", s, aw, nom: nm[x.id] || x.n, m: speF(x) ? "s-" + cat(x) : "m-" + theme(x, "f"), lv: lvl(x, "f") });
    });
    DECO.filter((x) => void 0 !== e.d[x.id]).forEach((x) => {
      const aw = e.d[x.id] ? null : ailleurs("d", x.id),
        s = e.d[x.id] ? "here" : aw ? "away" : "stored";
      tous[speD(x) ? "spe" : duTheme(x) ? "deco" : "cur"].push({ x, t: "d", s, aw, nom: x.n, c: (e.dc && e.dc[x.id]) || 0, m: speD(x) ? "s-" + cat(x) : duTheme(x) ? "m-" + theme(x, "d") : genre(x), lv: lvl(x, "d") });
    });
    tous[IV.tab] || (IV.tab = "fish");
    const C = coque("bqi", "Inventaire", IVT, IV.tab);
    if ("aq" === IV.tab) return monAquarium(C, e);
    const L = tous[IV.tab],
      n = (s) => L.filter((o) => o.s === s).length,
      F = [
        ["all", "Tout", L.length],
        ["here", "Ici", n("here")],
        ["stored", "Rangés", n("stored")],
        ["away", "Ailleurs", n("away")],
      ].filter((f) => f[0] === "all" || f[2] > 0);
    F.some((f) => f[0] === IV.f) || (IV.f = "all");
    const O = { here: 0, stored: 1, away: 2 },
      vus = L.filter((o) => "all" === IV.f || o.s === IV.f).sort((a, b) => O[a.s] - O[b.s] || b.lv - a.lv);
    /* décorations : déplacer / remettre (les chiffres de l'aquarium sont dans l'onglet « Mon aquarium ») */
    const haut = "deco" === IV.tab || "cur" === IV.tab ? `<div class="bqhaut"><div class="bqia">${DEPL(e)}</div></div>` : "",
      h0 = C.querySelector(".bqhaut");
    h0 ? (haut ? (h0.outerHTML = haut) : h0.remove()) : haut && C.insertAdjacentHTML("afterbegin", haut);
    const cartesH = vus
      .map((o) => {
        const { x, t, s, aw } = o,
          art = "f" === t ? fishSVG(x) : dsvg(x),
          bad = "here" === s ? "✓ Ici" : "away" === s ? KN[aw] : "Rangé",
          cp = o.c
            ? `<button class="bqcp${IV.arm === x.id ? " arm" : ""}" data-a="bqdrm" data-v="${x.id}" aria-label="Retirer une copie">${IV.arm === x.id ? "Retirer ?" : "×" + (o.c + 1)}</button>`
            : "",
          th = "d" === t && window.aqDecoIci && aqDecoIci(x.id) ? '<i class="bqth" title="Thème de cet aquarium">✦</i>' : "";
        return `<div class="bqc iv ${o.m} ${s}" data-a="${"f" === t ? "aqtg" : "aqdt"}" data-v="${x.id}" data-k="${t}:${x.id}" role="button" tabindex="0" aria-label="${esc(o.nom)}"><span class="bqb ${s}">${esc(bad)}</span>${cp}<div class="bqart${"d" === t ? " dq" : ""}">${art}</div><b class="bqn">${th}${esc(o.nom)}</b><span class="bqp iv-${s}">${BT[s]}</span></div>`;
      })
      .join("");
    grille(C, "inv:" + IV.tab + ":" + IV.f, cartesH, F, "bqif", "", L.length ? "Rien dans cette catégorie." : "Rien pour l’instant : va faire un tour à la boutique.");
    const l = $("#aql");
    l && (typeof aqpO === "function" && Object.keys(aqpO(e)).length ? (l.dataset.ps = aqpSig(e)) : delete l.dataset.ps);
  }
  const DEPL = (e) =>
    `<button class="bqib" data-a="aqed">${MV} Déplacer les décors</button>${Object.keys(e.p || {}).length ? '<button class="bqil" data-a="aqpr">Remettre à leur place</button>' : ""}`;
  /* onglet « Mon aquarium » (v1750, demandé, à la place de Packs) : vignette, places, bonus, harmonie */
  function monAquarium(C, e) {
    const J = window.AQJ,
      md = (J && J.md()) || "a",
      nom = (J && J.NM && J.NM[md]) || "Aquarium",
      nF = aqOn(e).length,
      nD = aqDecN(e),
      mF = aqMaxF(),
      mD = aqMaxD(),
      h = window.aqHarm ? aqHarm(e) : 0,
      b = aqM(e) / 1e3,
      rg = FISH.filter((x) => e.f[x.id] && !e.f[x.id].on).length,
      dr = DECO.filter((x) => 0 === e.d[x.id]).length,
      tuile = (v, m, t, on) => `<div class="bqat${on ? " on" : ""}"><b>${v}${null != m ? `<i>/${m}</i>` : ""}</b><span>${t}</span></div>`;
    C.innerHTML =
      `<div class="bqaq"><div class="bqav"><span class="bqavn">${esc(nom)}</span></div>` +
      `<div class="bqag">${tuile(nF, mF, "poissons ici", nF >= mF)}${tuile(nD, mD, "décors ici", nD >= mD)}${tuile("×" + frN(b), null, "bonus des décors", b > 1)}${window.aqHarm ? tuile("+" + h + " %", null, "harmonie", h > 0) : ""}</div>` +
      `<ul class="bqal">` +
      `<li><b>Bonus des décors</b> : chaque décor posé fait gagner plus de bulles à tes poissons, jusqu’à ×2.</li>` +
      (window.aqHarm ? `<li><b>Harmonie</b> : +1 % de bulles par décor du thème de cet aquarium (✦), jusqu’à +20 %.</li>` : "") +
      `<li><b>Rangés</b> : ${rg} poisson${rg > 1 ? "s" : ""} et ${dr} décor${dr > 1 ? "s" : ""} dans ta réserve.</li></ul>` +
      `<div class="bqia">${DEPL(e)}</div></div>`;
    try {
      const v = AQMES.vignette(md),
        c = document.createElement("canvas");
      c.width = 440;
      c.height = Math.round((440 * v.height) / v.width);
      c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      C.querySelector(".bqav").prepend(c);
    } catch (x) {}
  }
  const MV = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- Jardins : boutique des plantes et « Mes plantes » ---------- */
  /* l'ancien panneau (#aql, caché) est rempli comme avant, puis recopié en cartes : toute la logique reste la sienne */
  const POUSSE =
    '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="88" rx="28" ry="5" fill="#0e2a1c" opacity=".2"/><path d="M50 86V46" stroke="#3a8a4a" stroke-width="6" stroke-linecap="round"/><path d="M50 56C50 36 64 24 84 22c0 20-14 34-34 34z" fill="#7ed36a"/><path d="M50 56c2-12 12-22 26-26" stroke="#c8f2a8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><path d="M50 66C50 50 38 40 20 40c0 16 12 26 30 26z" fill="#5ab85a"/><path d="M48 64c-4-8-12-14-22-16" stroke="#b6eaa0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>';
  const POT =
    '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 56V34" stroke="#3a8a4a" stroke-width="5" stroke-linecap="round"/><path d="M50 40c0-14 10-22 24-22 0 14-10 22-24 22zM50 46c0-12-9-18-21-18 0 12 9 18 21 18z" fill="#7ed36a"/><path d="M24 54h52l-6 34a6 6 0 0 1-6 5H36a6 6 0 0 1-6-5z" fill="#e2865a"/><path d="M22 50h56a3 3 0 0 1 3 3v5H19v-5a3 3 0 0 1 3-3z" fill="#f2a172"/><path d="M30 62l3 24" stroke="#ffc9a8" stroke-width="3" stroke-linecap="round" opacity=".6"/></svg>';
  const JDT = [
    ["plant", "Boutique", () => POUSSE, ["#c8f5b0", "#3f9e5a"], "pco", "aqtab"],
    ["gpl", "Mes plantes", () => POT, ["#ffd2b0", "#d0704a"], "deco", "aqtab"],
  ];
  const txt = (n) => (n ? n.textContent.trim() : "");
  const bul = (s) => esc(s).replace(/🫧/g, BUL);
  function rendreJardin() {
    const l = $("#aql");
    if (!l) return;
    const C = coque("bqj", jardinNom(), JDT, aqTab);
    const nAi = l.querySelectorAll(".ai").length,
      infos = [...l.querySelectorAll(":scope > p.aqc")].map(txt).filter((t) => t && (nAi || !/^Aucune plante/.test(t))),
      btns = [...l.querySelectorAll(":scope > button")].map((b) => {
        const c = b.cloneNode(!0);
        c.className = "bqib";
        return c.outerHTML.replace(/🫧/g, BUL);
      });
    const haut =
      `<div class="bqhaut">${infos.length ? `<p class="bqinfo">${infos.map(esc).join("<br>")}</p>` : ""}` +
      (btns.length ? `<div class="bqia">${btns.join("")}</div>` : "") +
      "</div>";
    C.querySelector(".bqhaut") ? (C.querySelector(".bqhaut").outerHTML = haut) : C.insertAdjacentHTML("afterbegin", haut);
    const cartesH = [...l.querySelectorAll(".ai")]
      .map((ai) => {
        const ap = ai.querySelector(".ap"),
          b = txt(ai.querySelector(".atx b")),
          sm = txt(ai.querySelector(".atx small")),
          bar = ai.querySelector(".aqm-bar"),
          bt = ai.querySelector("button");
        let pill = "", a = "";
        if (bt) {
          const v = bt.dataset.v ? ` data-v="${esc(bt.dataset.v)}"` : "";
          bt.disabled
            ? (pill = `<span class="bqp off">${bul(txt(bt))}</span>`)
            : ((a = ` data-a="${esc(bt.dataset.a || "")}"${v}`),
              (pill = `<span class="bqp${bt.classList.contains("low") ? " low" : ""}">${bul(txt(bt).replace(/^Acheter · /, ""))}</span>`));
        }
        return `<div class="bqc jd${ai.classList.contains("plh") ? " faim" : ""}"${a} role="button" tabindex="0" aria-label="${esc(b)}"><div class="bqart dq">${ap ? ap.innerHTML : ""}</div><b class="bqn">${esc(b)}</b>${sm ? `<small class="bqd">${bul(sm)}</small>` : ""}${bar ? bar.outerHTML : ""}${pill}</div>`;
      })
      .join("");
    grille(C, "jd:" + aqTab, cartesH, [], "", "", "gpl" === aqTab ? "Aucune plante ici pour l’instant : va faire un tour à la boutique." : "Tu as toutes les plantes.", 1);
  }
  const jardinNom = () => {
    const J = window.AQJ;
    return J && J.NM ? J.NM[J.md()] || "Jardin" : "Jardin";
  };

  /* ---------- branchements ---------- */
  Object.assign(act, {
    bqpkv: (k) => POP.ouvrir(k),
    bqpkr: () => POP.fermer(),
    bqf: (k) => {
      S.f[S.tab] = k;
      S.frais = 1;
      rendre();
    },
    bqit: (k) => {
      IV.tab = k;
      IV.f = "all";
      IV.arm = null;
      rendreInv();
    },
    bqif: (k) => {
      IV.f = k;
      rendreInv();
    },
    bqdrm: (v) => {
      if (IV.arm !== v) return (IV.arm = v), rendreInv();
      IV.arm = null;
      const s = aqRead(),
        n = (s.dc && s.dc[v]) || 0;
      if (!n) return rendreInv();
      s.p && delete s.p[v + "#" + n];
      n > 1 ? (s.dc[v] = n - 1) : delete s.dc[v];
      (s.dct = s.dct || {})[v] = Date.now();
      aqSave(s);
      aquaRefresh();
      rendreInv();
    },
    bqar: (d) => {
      const g = gVis();
      if (!g) return;
      const c = g.querySelector(".bqc"),
        ch = c ? c.offsetHeight + 10 : 160;
      g.scrollBy({ top: +d * ch, behavior: calme() ? "auto" : "smooth" });
    },
    bqlk: (m) => {
      m && (typeof shToast === "function" ? shToast(m) : msg(m));
      const c = document.activeElement && document.activeElement.closest && document.activeElement.closest(".bqc");
      c && !calme() && (c.classList.remove("nope"), void c.offsetWidth, c.classList.add("nope"));
    },
  });
  {
    const _o = aqOpenSh;
    aqOpenSh = function (k) {
      const sh = $("#aqsh");
      sh && !sh.classList.contains("open") && SHOP.includes(k) && ((S.frais = 1), (S.f = { fish: "t", deco: "t", cur: "t", spe: "t" }));
      /* v1794 : l'inventaire rouvre sur « Tout » (un tri « Ici » gardé cachait des poissons possédés) */
      sh && !sh.classList.contains("open") && "inv" === k && ((IV.f = "all"), (IV.arm = null));
      SHOP.includes(k) && !jardin() && vignettes(1);
      return _o.apply(this, arguments);
    };
  }
  /* v2281 (vidéo du 1er janv. 2027 : « lent et pas fluide ») : chaque achat, chaque placement et chaque ouverture du Bassin
     redessinait toute la boutique, même fermée. Fermée, elle attend maintenant un moment calme ; ouverte, c'est tout de suite. */
  let attente = 0, doigt = 0;
  ["pointerdown", "pointermove"].forEach((k) => addEventListener(k, () => (doigt = performance.now()), { capture: !0, passive: !0 }));
  const ferme = () => {
    const sh = $("#aqsh");
    return !!sh && !sh.classList.contains("open");
  };
  const plusTard = () => {
    if (attente) return;
    const pas = () => {
      attente = 0;
      if (!ferme() || jardin()) return;
      if (performance.now() - doigt < 900 || (typeof aqEd !== "undefined" && aqEd) || $("#aqnm") || (window.COQ && COQ.actif())) return plusTard();
      try {
        "inv" === aqTab ? rendreInv() : SHOP.includes(aqTab) && ((S.tab = aqTab), rendre());
      } catch (x) {
        console.error(x);
      }
    };
    attente = setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(pas, { timeout: 2500 }) : pas()), 1200);
  };
  {
    const _p = aqPanel;
    aqPanel = function () {
      /* v1794 : un onglet des jardins (« Mes plantes », boutique des plantes) gardé en revenant dans un aquarium
         affichait le texte du jardin à la place de la boutique ; l'inverse dans les jardins */
      const sh0 = $("#aqsh");
      if (!jardin() && ("plant" === aqTab || "gpl" === aqTab || "pco" === aqTab)) (aqTab = "fish"), sh0 && (sh0.dataset.tab = "fish");
      else if (jardin() && SHOP.includes(aqTab)) (aqTab = "plant"), sh0 && (sh0.dataset.tab = "plant");
      if (SHOP.includes(aqTab) && !jardin()) {
        if (ferme()) return plusTard();
        S.tab = aqTab;
        try {
          return rendre();
        } catch (x) {
          console.error(x);
        }
      }
      if (jardin() && ("plant" === aqTab || "gpl" === aqTab)) {
        const r = _p.apply(this, arguments);
        try {
          rendreJardin();
          return r;
        } catch (x) {
          console.error(x);
        }
      }
      quitter();
      return _p.apply(this, arguments);
    };
  }
  {
    const _iv = aqInv;
    aqInv = function () {
      if (!jardin() && $("#aqsh"))
        try {
          if (ferme()) return plusTard();
          return rendreInv();
        } catch (x) {
          console.error(x);
        }
      quitter();
      return _iv.apply(this, arguments);
    };
  }
  /* le doigt (souris) fait glisser la grille sur ordinateur ; un vrai glissement n'achète rien */
  {
    let d = null;
    document.addEventListener("pointerdown", (e) => {
      const g = e.pointerType === "mouse" && e.target.closest && e.target.closest("#aqsh .bqg");
      d = g ? { g, y: e.clientY, s: g.scrollTop, m: 0 } : null;
    });
    document.addEventListener("pointermove", (e) => {
      if (!d) return;
      const dy = e.clientY - d.y;
      Math.abs(dy) > 6 && (d.m = 1);
      d.m && (d.g.scrollTop = d.s - dy);
    });
    document.addEventListener("pointerup", () => {
      if (d && d.m) {
        const sw = (ev) => (ev.stopPropagation(), ev.preventDefault());
        addEventListener("click", sw, { capture: !0, once: !0 });
        setTimeout(() => removeEventListener("click", sw, !0), 50);
      }
      d = null;
    });
    addEventListener("resize", () => {
      const g = gVis();
      g && (taille(g), barre(g));
    });
    document.addEventListener("keydown", (e) => {
      if (!$("#aqsh.open.bq2") || !["ArrowUp", "ArrowDown"].includes(e.key) || e.target.closest("input,textarea")) return;
      (e.preventDefault(), act.bqar("ArrowDown" === e.key ? 1 : -1));
    });
  }
})();
