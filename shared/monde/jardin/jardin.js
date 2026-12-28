/* Jardin (refonte du 23 déc. 2026, « coin jardin », sa piste 2) : données, pousse, récolte, boutique et inventaire du jardin.
   L'écran est dans coin.js : le jardin est à droite de l'aquarium, avec la même eau, les mêmes paliers et les mêmes poissons.
   - Clé « jd » (synchronisée, type j : le plus grand xp gagne ; xp ne sert plus qu'à ça) :
     { v: 2, xp, n0, j: { lagon: { p: [plantes] } }, r: [inventaire], c: { p, r }, pk }.
     Plante : { e: espèce, k: n° de place (0 à 14), t: plantée à (ms), d: avance en ms, b: dernière récolte (ms), c: couleur rare, sd: graine
     du dessin (la plante garde sa silhouette quand on la déplace), n: composts versés pour sa couleur, v: couleur choisie par une perle }.
     Inventaire : { e, a: âge gardé (ms), c, sd, n, v, su: 1 = graine surprise de la tortue }. pe = perles gardées, vs = visiteur du jour (visiteurs.js).
   - v1 → v2 (une fois) : les plantes du lagon restent à leur place ; celles des jardins kelp, grotte et récif vont dans l'inventaire
     avec leur âge et leur couleur ; n0 = ancien niveau du jardin, les graines déjà ouvertes le restent.
   - Graines ouvertes par le palier de l'aquarium (pa), prix inchangés ; une graine achetée donne de l'XP de palier, comme un décor.
   - Rien ne meurt, rien n'a faim.
   - Crabe marchand et compost (v2193, « La 1 et la 2 ») : une plante de l'inventaire se vend ou se composte (offre, ceder ; l'écran est dans
     marchand.js). gt: 1 = reçue gratuitement (tortue). vd: { "espèce:dessin": [heure, bulles, composts] } = ce qui est parti, pour que la
     synchro ne le ramène pas (synchro-cles.js). cx = bulles rendues par le crabe : le prochain achat ne redonne pas d'XP pour elles. */
(() => {
  if (!window.JDD || typeof aquaScreen !== "function") return;
  const D = JDD, F = D.F;
  const HEURE = 36e5;
  /* ---------- palettes et espèces du lagon ---------- */
  /* les formes, couleurs, hauteurs et fleurs de chaque plante sont dans plantes/ (v2095) */
  /* ca : caractère (v2094, son idée du 23 déc.) : 0 facile, 1 coquette (taillée 3 fois plus souvent, une bulle par feuille),
     2 exigeante (les algues poussent surtout près d'elle ; touchée ou soignée dans les 24 h, ses bulles valent moitié plus). Sans visite, rien ne se perd.
     cle : 1 = plante de la clé de Zeni (v2096, demandé) : il faut la clé et le palier pa ; déjà eue, elle reste au joueur. Elle ne donne pas plus de bulles que les autres.
     e : id, n : nom, tp : forme, pal, h : heures jusqu'à la floraison (v2137, demandé : environ 3 fois plus lent, l'herbe lilas 3 jours), h0 : durée d'avant, gardée par les plantes déjà en terre (sans x.l), p : prix en bulles, pa : palier de l'aquarium qui l'ouvre, nv et g : ancien niveau et ancien jardin (avant le 23 déc. 2026) */
  const ESP = [
    { e: "rubis", n: "Algue rubis", tp: "feuilles", h: 24, h0: 6, p: 40, pa: 1, nv: 1, ca: 1, s: "Frondes rouges découpées" },
    { e: "laitue", n: "Laitue de mer", tp: "ruban", h: 24, h0: 8, p: 50, pa: 1, nv: 1, ca: 0, s: "Grandes feuilles froncées" },
    { e: "raisin", n: "Raisin de mer", tp: "bulbe", h: 36, h0: 10, p: 70, pa: 1, nv: 1, ca: 0, s: "Grappes de perles vertes" },
    { e: "champi", n: "Corail champignon", tp: "champi", h: 36, h0: 12, p: 90, pa: 2, nv: 2, ca: 0, s: "Disques bleus côtelés" },
    { e: "anubias", n: "Anubias", tp: "feuilles", h: 48, h0: 16, p: 110, pa: 3, nv: 2, ca: 0, s: "Larges feuilles vertes" },
    { e: "anemone", n: "Anémone", tp: "anemone", h: 60, h0: 20, p: 140, pa: 5, nv: 3, ca: 2, s: "Tentacules mauves dodus" },
    { e: "cabomba", n: "Cabomba", tp: "plume", h: 72, h0: 24, p: 170, pa: 7, nv: 3, ca: 1, s: "Tiges en éventails légers" },
    { e: "tube", n: "Éponge tube", tp: "tube", h: 96, h0: 28, p: 200, pa: 9, nv: 4, ca: 0, s: "Tuyaux d’orgue orange" },
    { e: "fougere", n: "Fougère bleue", tp: "feuilles", h: 108, h0: 32, p: 230, pa: 13, nv: 5, ca: 0, s: "Frondes et crosses bleues" },
    { e: "posidonie", n: "Posidonie", tp: "ruban", h: 120, h0: 36, p: 260, pa: 18, nv: 6, ca: 0, s: "Longues lanières bleues" },
    { e: "gorgone", n: "Gorgone", tp: "eventail", h: 132, h0: 42, p: 300, pa: 21, nv: 7, ca: 2, s: "Éventail en dentelle" },
    { e: "kelp", n: "Kelp doré", tp: "ruban", h: 156, h0: 48, p: 350, pa: 24, nv: 8, ca: 1, s: "Chevelures de rubans dorés" },
    { e: "plumerose", n: "Cabomba rose", tp: "plume", h: 96, h0: 30, p: 210, pa: 15, nv: 5, ca: 1, s: "Plumeaux roses touffus" },
    { e: "lilas", n: "Herbe lilas", tp: "ruban", h: 72, h0: 22, p: 150, pa: 11, nv: 4, ca: 1, s: "Rubans mauves en vrille" },
    /* plantes des anciens jardins kelp, grotte et récif */
    { e: "kelpgeant", n: "Kelp géant", tp: "ruban", h: 132, h0: 40, p: 320, pa: 27, nv: 5, g: "kelp", ca: 1, s: "Hautes tiges à flotteurs" },
    { e: "laminaire", n: "Laminaire", tp: "plume", h: 96, h0: 30, p: 240, pa: 30, nv: 6, g: "kelp", ca: 0, s: "Grandes mains brunes" },
    { e: "champilune", n: "Champignon lune", tp: "champi", h: 84, h0: 26, p: 260, pa: 33, nv: 9, g: "grotte", ca: 0, s: "Clochettes qui brillent" },
    { e: "anemonelune", n: "Anémone de lune", tp: "anemone", h: 108, h0: 34, p: 300, pa: 37, nv: 10, g: "grotte", ca: 2, s: "Longs fils d’argent" },
    { e: "arcenciel", n: "Gorgone arc-en-ciel", tp: "eventail", h: 144, h0: 44, p: 380, pa: 41, nv: 13, g: "recif", ca: 2, s: "Gros doigts de toutes les couleurs" },
    { e: "table", n: "Corail table", tp: "champi", h: 120, h0: 36, p: 340, pa: 45, nv: 14, g: "recif", ca: 2, s: "Larges plateaux orange" },
    /* plantes de la clé de Zeni (plantes/cle.js) */
    { e: "lotus", n: "Lotus perlier", tp: "feuilles", h: 72, h0: 24, p: 160, pa: 10, cle: 1, ca: 0, s: "Fleur nacrée et sa perle" },
    { e: "bonsai", n: "Bonsaï corail", tp: "feuilles", h: 120, h0: 38, p: 240, pa: 20, cle: 1, ca: 1, s: "Tronc tordu, coussins de mousse" },
    { e: "lanterne", n: "Fleur lanterne", tp: "feuilles", h: 120, h0: 36, p: 310, pa: 30, cle: 1, ca: 0, s: "Lanternes qui s’allument" },
    { e: "paon", n: "Queue de paon", tp: "plume", h: 144, h0: 46, p: 360, pa: 40, cle: 1, ca: 1, s: "Longues plumes irisées" },
  ];
  const ES = Object.fromEntries(ESP.map((x) => [x.e, x]));
  /* couleurs rares (étape 3) : x.c = "nacre" | "dore" | "lumi" */
  const VAR = {
    nacre: { n: "nacrée", m: "nacré", pal: ["#fff4fb", "#f0c8f0", "#9a7ac8", "#fff8d0"] },
    dore: { n: "dorée", m: "doré", pal: ["#fff2b8", "#f2c040", "#a0700c", "#fff8e0"] },
    lumi: { n: "lumineuse", m: "lumineux", pal: ["#d0fff8", "#40e8e0", "#108a90", "#e8fffc"] },
  };
  /* compost (v2140) : la couleur rare de chaque plante, celle qui change le plus son allure. x.c = couleur rare déjà arrivée ; x.v = une perle
     en a choisi une autre ; x.n = composts déjà versés. Il en faut 1 par tranche de 10 bulles du prix, 10 au moins (sa demande). */
  const SIENNE = { rubis: "dore", laitue: "nacre", raisin: "lumi", champi: "dore", anubias: "lumi", anemone: "dore", lilas: "lumi", cabomba: "nacre", tube: "lumi", plumerose: "lumi", fougere: "dore", laminaire: "dore", posidonie: "nacre", champilune: "dore", gorgone: "nacre", anemonelune: "dore", kelpgeant: "lumi", table: "nacre", kelp: "nacre", arcenciel: "lumi", lotus: "nacre", bonsai: "dore", lanterne: "lumi", paon: "nacre" };
  const cible = (x) => x.v || x.c || SIENNE[x.e], rare = (x) => !!x.c && !x.v, nbCo = (e) => Math.max(10, Math.round(ES[e].p / 10));
  /* la couleur glisse jusqu'aux trois quarts ; le dernier compost fait le reste d'un coup */
  const palette = (x) => {
    const b = x.c && VAR[x.c] ? VAR[x.c].pal : JPL.E[x.e].pal;
    return x.n && !rare(x) ? JCO.gamme(b, VAR[cible(x)].pal, 0.76 * Math.min(1, x.n / nbCo(x.e))) : b;
  };
  /* « Lotus perlier nacré », « Queue de paon nacrée » */
  const MASC = new Set(["raisin", "champi", "champilune", "table", "kelp", "kelpgeant", "lotus", "bonsai"]);
  const nomP = (x) => x.su ? "Graine surprise" : ES[x.e].n + (x.c && VAR[x.c] ? " " + VAR[x.c][MASC.has(x.e) ? "m" : "n"] : "");
  /* anciennes plantes et anciens coraux → espèces du nouveau jardin */
  const MIG = {
    ulve: "laitue", caulerpa: "raisin", halimeda: "champi", zostere: "laitue", dulse: "rubis", sargasse: "kelp",
    posidonie: "posidonie", laminaire: "kelp", cabomba: "cabomba", anubias: "anubias", vallis: "lilas", fougere: "fougere",
    cerveau: "champi", champi: "champi", zoanthe: "anemone", bulle: "raisin", anemone: "anemone", soleil: "anemone",
    cornecerf: "gorgone", eponge: "tube", cuir: "anubias", table: "champi", gorgone: "gorgone", plume: "plumerose",
  };
  /* ---------- anciens jardins : leurs couleurs servent encore de fond aux cartes de la boutique ---------- */
  const JARD = [
    { id: "lagon", n: "Jardin du lagon", nv: 1, s: "Sable chaud et eau turquoise",
      jour: { eau: ["#0c6e8a", "#1aa3a6", "#56c9b4"], sab: [["#d9c08e", "#c8a874"], ["#ead2a0", "#d8b884"], ["#f6e2b4", "#e6c792"]], pi: ["#9fb2bc", "#7f94a2"], loin: "#3fb3b0" },
      nuit: { eau: ["#050d2e", "#0a2350", "#123a63"], sab: [["#24365c", "#1a2848"], ["#2c3f66", "#1f2e50"], ["#34497a", "#26375c"]], pi: ["#3a4e78", "#2a3a60"], loin: "#0d2a55" } },
    { id: "kelp", n: "Forêt de kelp", nv: 5, s: "Eau verte et rubans dorés, les tortues adorent",
      jour: { eau: ["#1a5a4a", "#2f8a6a", "#6fb88a"], sab: [["#9a8a5a", "#7f7048"], ["#b0a070", "#968658"], ["#c8b888", "#b0a070"]], pi: ["#6f7f6a", "#55654f"], loin: "#2a7a5a" },
      nuit: { eau: ["#04201a", "#0a3a2e", "#14523e"], sab: [["#2a3a30", "#1f2c24"], ["#33463a", "#26362c"], ["#3c5244", "#2e4034"]], pi: ["#3a4a40", "#2a3830"], loin: "#0c3326" } },
    { id: "grotte", n: "Grotte lumineuse", nv: 9, s: "Toujours la nuit : tout brille", sombre: 1,
      jour: null,
      nuit: { eau: ["#0a0624", "#1a0e44", "#2a1a62"], sab: [["#2a2050", "#1e1640"], ["#342a5e", "#261e4a"], ["#3e346c", "#302858"]], pi: ["#4a3e7a", "#382e62"], loin: "#1a1040" } },
    { id: "recif", n: "Récif arc-en-ciel", nv: 13, s: "Coraux de toutes les couleurs",
      jour: { eau: ["#2a6aa0", "#3f9ab8", "#ff9a8a"], sab: [["#f0c8b0", "#e0b098"], ["#f6d6c0", "#e8c0a8"], ["#fbe4d2", "#f0d0bc"]], pi: ["#c8a0b0", "#a88090"], loin: "#5aa0c0" },
      nuit: { eau: ["#0a1238", "#1a2a5a", "#3a3070"], sab: [["#3a3060", "#2c2450"], ["#443a6a", "#342c58"], ["#4e4476", "#3e3664"]], pi: ["#5a4a7a", "#463a64"], loin: "#1a2050" } },
  ];
  const JI = Object.fromEntries(JARD.map((j) => [j.id, j]));
  const G = (s) => s.j.lagon;
  const un = () => typeof UNL === "function" && UNL();
  /* ---------- état ---------- */
  const K = "jd", NB = 15;
  const vide = () => ({ v: 2, xp: 0, j: { lagon: { p: [] } }, r: [] });
  /* chaque plante a son dessin (sd) : avec l'espèce, c'est son nom à elle, pour ne vendre que celle-là */
  const cleP = (x) => x.e + ":" + x.sd, toutes = (s) => s.r.concat(s.j.lagon.p);
  const neuve = (s, x) => {
    const pris = new Set(toutes(s).map(cleP).concat(Object.keys(s.vd || {})));
    do x.sd = 1000 + Math.floor(Math.random() * 9000);
    while (pris.has(cleP(x)));
    return x;
  };
  /* anciennes plantes au même dessin : la deuxième en prend un autre, toujours le même d'un appareil à l'autre */
  const jumelles = (s) => {
    const vu = new Set();
    toutes(s).forEach((x) => {
      x.sd = x.sd || SEED(x.k || 0);
      while (vu.has(cleP(x))) x.sd += 9001;
      vu.add(cleP(x));
    });
    return s;
  };
  const SEED = (k) => 1000 + k * 37;
  /* ancien niveau du jardin : seuils 0, 40, 120, 240, 400… */
  const niv0 = (xp) => {
    let n = 1;
    while (20 * n * (n + 1) <= xp && n < 30) n++;
    return n;
  };
  const liste = (l) => (Array.isArray(l) ? l.filter((x) => x && ES[x.e]) : []);
  function lire() {
    let s = st.get(K, null);
    if (!s || typeof s !== "object" || !s.j) s = vide();
    s.xp = +s.xp || 0;
    s.r = liste(s.r);
    s.j.lagon = s.j.lagon || {};
    s.j.lagon.p = liste(s.j.lagon.p);
    if (s.v !== 2) ecrire(versV2(s));
    return s;
  }
  function ecrire(s) {
    return st.set(K, s);
  }
  /* un appareil pas encore à jour peut renvoyer l'ancienne forme : elle repasse ici sans rien perdre */
  function versV2(s) {
    const t = Date.now();
    s.n0 = Math.max(s.n0 || 1, niv0(s.xp));
    ["kelp", "grotte", "recif"].forEach((g) => {
      liste(s.j[g] && s.j[g].p).forEach((x) => s.r.push(Object.assign({ e: x.e, a: Math.max(0, t - x.t + (x.d || 0)), sd: SEED(x.k || 0) }, x.c && { c: x.c })));
      delete s.j[g];
    });
    const pris = new Set();
    s.j.lagon.p = s.j.lagon.p.filter((x) => {
      x.sd = x.sd || SEED(x.k || 0);
      if (x.k >= 0 && x.k < NB && !pris.has(x.k)) return pris.add(x.k), !0;
      return s.r.push(Object.assign({ e: x.e, a: Math.max(0, t - x.t + (x.d || 0)), sd: x.sd }, x.c && { c: x.c })), !1;
    });
    ["g", "pl0", "ap", "pw"].forEach((k) => delete s[k]);
    ["nt", "nx"].forEach((k) => delete s.j.lagon[k]);
    s.v = 2;
    s.xp++;
    return s;
  }
  const palier = () => (window.AQXP ? AQXP.niveau().L : 1);
  /* graine ouverte : palier atteint, déjà ouverte dans l'ancien jardin, ou déjà eue */
  const eue = (e, s = lire()) => !!(s.c && s.c.p && s.c.p[e]);
  const aCle = () => !!(window.CLEZ && CLEZ.aLui());
  const ouverte = (sp, s) => un() || eue(sp.e, s) || (sp.cle ? aCle() && palier() >= sp.pa : palier() >= sp.pa || (s.n0 || 0) >= Math.max(sp.nv, sp.g ? JI[sp.g].nv : 1));
  /* ---------- pousse ---------- */
  const age = (x, t = Date.now()) => (typeof UNL === "function" && UNL() ? 1e15 : Math.max(0, t - x.t + (x.d || 0)));
  /* x.l : graine plantée depuis la v2137, à la nouvelle vitesse. Sans lui, une plante déjà fleurie redeviendrait jeune. */
  const pousse = (x) => (x.l ? ES[x.e].h : ES[x.e].h0) * HEURE;
  const frac = (x, t) => age(x, t) / pousse(x);
  const etape = (x, t) => {
    const f = frac(x, t);
    return f < 0.08 ? 0 : f < 0.3 ? 1 : f < 0.7 ? 2 : f < 1 ? 3 : 4;
  };
  const prix = (sp) => sp.p;
  const ETN = ["Graine", "Pousse", "Jeune", "Adulte", "Fleurie"];
  const reste = (x, t = Date.now()) => {
    const f = frac(x, t), st5 = etape(x, t), cibles = [0.08, 0.3, 0.7, 1];
    if (st5 >= 4) return 0;
    return (cibles[st5] - f) * pousse(x);
  };
  const duree = (ms) => {
    const m = Math.max(1, Math.round(ms / 6e4));
    if (m < 60) return m + " min";
    const h = Math.floor(m / 60), r = m % 60;
    if (h < 24) return h + " h" + (r ? " " + String(r).padStart(2, "0") : "");
    const d = Math.floor(h / 24), q = h % 24;
    return T("{n} j", { n: d }) + (q ? " " + q + " h" : "");
  };
  /* récolte : une plante fleurie fait 1 bulle de récolte toutes les 4 h, 2 au plus */
  const IVR = 4 * HEURE, MAXR = 2;
  const floraison = (x) => x.t - (x.d || 0) + pousse(x);
  const nbRec = (x, t = Date.now()) => {
    if (etape(x, t) < 4) return 0;
    const de = Math.max(floraison(x), x.b || 0);
    return Math.max(0, Math.min(MAXR, Math.floor((t - de) / IVR)));
  };
  /* fleurs cueillies pour un bouquet : elles repoussent en 24 h (la plante, elle, ne change pas) */
  const cueillie = (x, t = Date.now()) => !!x.cu && t - x.cu < 24 * HEURE;
  /* exigeante visitée ou soignée depuis moins de 24 h (x.vi = heure de la visite) */
  const JOURNEE = 24 * HEURE;
  const choyee = (x, t = Date.now()) => ES[x.e].ca === 2 && !!x.vi && t - x.vi < JOURNEE;
  const gain = (x, t) => Math.round(Math.max(2, Math.round(ES[x.e].p / 25)) * (choyee(x, t) ? 1.5 : 1));
  /* s : état déjà lu (l'appelant l'écrit) ; rend vrai si le bonus commence */
  const soigner = (s, x, t = Date.now()) => {
    if (!x || ES[x.e].ca !== 2) return !1;
    const neuf = !choyee(x, t);
    if (neuf || t - x.vi > HEURE) (x.vi = t), s.xp++;
    return neuf;
  };
  function visite(k) {
    const s = lire(), x = G(s).p.find((y) => y.k === +k), v = x && x.vi, n = soigner(s, x);
    x && x.vi !== v && ecrire(s);
    return n;
  }
  /* bulles qui attendent dans tout le jardin */
  const aPrendre = (s, t = Date.now()) => G(s).p.reduce((a, x) => a + nbRec(x, t) * gain(x), 0);
  /* ---------- migration de l'ancien jardin (une fois) ---------- */
  /* ordre des places : réparties sur les 3 étages */
  const ORD = [7, 2, 11, 5, 14, 3, 9, 0, 12, 6, 13, 1, 10, 4, 8];
  function migrer(s) {
    if (s.m) return s;
    s.m = 1;
    const aq = st.get("aq", null), L = [];
    if (aq && typeof aq === "object")
      [aq.pl, aq.pl2].forEach((o) => o && typeof o === "object" && Object.keys(o).forEach((k) => o[k] && MIG[k] && L.push(MIG[k])));
    if (!L.length) return s;
    const t = Date.now() - 400 * HEURE;
    s.xp = Math.max(s.xp, 30 * L.length);
    const libres = ORD.filter((k) => !s.j.lagon.p.some((x) => x.k === k));
    L.forEach((e, i) => {
      const x = { e, t, b: Date.now(), sd: SEED(i) };
      libres.length ? s.j.lagon.p.push(Object.assign(x, { k: libres.shift() })) : s.r.push(x);
    });
    s.mg = L.length;
    s.c = { p: Object.fromEntries(L.map((e) => [e, 1])) };
    return s;
  }
  /* l'ancien jardin ne réclame plus de repas (point rouge de la barre) */
  try {
    aqPlTick = function () {};
  } catch (e) {}
  /* ---------- feuilles du bas ---------- */
  /* v2014 (demandé) : feuilles comme celles de l'aquarium : panneau bleu à bulles, titre blanc, pastille de bulles,
     rond blanc avec un X ; on ferme aussi en touchant à côté ou en glissant l'en-tête vers le bas */
  const XI = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  /* v2015 (demandé : « plus comme l'aquarium ») : les menus du jardin sont le panneau de l'aquarium lui-même
     (classes .bq de la boutique et de l'inventaire) : fond à bulles, en-tête fixe (titre, pastille de bulles, rond X),
     cartes .bqc ; seul le contenu défile, l'en-tête et le X restent toujours visibles. */
  const BUL = '<i class="bqbu" aria-hidden="true"></i>';
  const LOCK = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  const feuille = (html, o = {}) => {
    let f = $("#jdsh");
    if (!f) {
      const h = $(".aqfs");
      if (!h) return;
      h.insertAdjacentHTML("beforeend", '<div class="jdsh" id="jdsh" hidden></div>');
      f = $("#jdsh");
    }
    let t = o.t || "", sous = o.s || "";
    html = html.replace(/^<div class="jdft"><h2>([\s\S]*?)<\/h2>(?:<small>([\s\S]*?)<\/small>)?<\/div>/, (m, a, b) => ((t = t || a), (sous = sous || b || ""), ""));
    f.innerHTML =
      `<i class="jdsb" data-a="jdx"></i><div class="jdpan" role="dialog" aria-label="${t.replace(/<[^>]*>/g, "")}"><div class="bq jdbq${o.g ? " jdgrille" : ""}"><div class="bqfd"><div class="bqbg on t-${o.fd || "pco"}"></div></div>` +
      `<div class="bqh jdhh"><i class="bqgr"></i><div class="bqhd"><h2>${t}</h2><span class="bqsol">${typeof FLX === "function" ? FLX() : ""} ${BUL}</span><span class="bqsp"></span><button class="bqx" data-a="jdx" aria-label="Fermer">${XI}</button></div></div>` +
      `<div class="bqcorps jdcorps">${sous ? `<p class="jdsous">${sous}</p>` : ""}${html}</div></div></div>`;
    f.hidden = !1;
    const fs = $(".aqfs");
    fs && fs.classList.add("jdso");
    requestAnimationFrame(() => f.classList.add("open"));
  };
  const fermer = () => {
    const f = $("#jdsh"), fs = $(".aqfs");
    fs && fs.classList.remove("jdso");
    f && (f.classList.remove("open"), (f.hidden = !0), (f.innerHTML = ""));
  };
  (() => {
    let y0 = null, fe = null;
    document.addEventListener("pointerdown", (e) => {
      const h = e.target.closest && e.target.closest("#jdsh .jdhh");
      if (!h || e.target.closest("button")) return;
      y0 = e.clientY;
      fe = h.closest(".jdpan");
    }, !0);
    document.addEventListener("pointermove", (e) => {
      if (y0 == null || !fe) return;
      fe.style.transition = "none";
      fe.style.transform = "translateY(" + Math.max(0, e.clientY - y0) + "px)";
    }, !0);
    const up = (e) => {
      if (y0 == null || !fe) return;
      const d = e.clientY - y0, f = fe;
      y0 = fe = null;
      f.style.transition = f.style.transform = "";
      d > 70 && fermer();
    };
    document.addEventListener("pointerup", up, !0);
    document.addEventListener("pointercancel", up, !0);
  })();
  /* c : couleur rare, ou les 4 couleurs elles-mêmes */
  const mini = (e, et = 3, c) => JPV.mini(e, et, Array.isArray(c) ? c : c && VAR[c] ? VAR[c].pal : JPL.E[e].pal);
  /* v2018 (demandé : cartes « plus style des décorations, poissons ») : comme la boutique de l'aquarium, chaque carte
     a pour fond une petite scène peinte de son jardin (--vg), l'objet en grand, le nom en blanc, le prix en pastille */
  let VGJ = 0;
  function vignettesJ() {
    if (VGJ) return;
    VGJ = 1;
    let css = "";
    JARD.forEach((g) => {
      const C = g.jour || g.nuit, n = !g.jour, sab = C.sab[1], pi = C.pi;
      let v = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 280"><defs><linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.eau[0]}"/><stop offset=".55" stop-color="${C.eau[1]}"/><stop offset="1" stop-color="${C.eau[2]}"/></linearGradient><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sab[0]}"/><stop offset="1" stop-color="${sab[1]}"/></linearGradient><radialGradient id="l"><stop offset="0" stop-color="${n ? "#b8a8ff" : "#fffbe0"}" stop-opacity="${n ? 0.35 : 0.6}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="220" height="280" fill="url(#e)"/><ellipse cx="60" cy="20" rx="130" ry="90" fill="url(#l)"/>`;
      for (let k = 0; k < 5; k++) v += `<path d="M${20 + k * 44} 0l16 0-${30 + k * 6} 260h-10z" fill="#fff" opacity="${n ? 0.03 : 0.07}"/>`;
      v += `<path d="M0 150Q50 124 110 140Q170 120 220 134V280H0Z" fill="${C.loin}" opacity="${n ? 0.85 : 0.45}"/>`;
      if (g.id === "kelp") [[22, 180], [190, 178], [150, 182]].forEach(([x, y], k) => (v += `<path d="M${x} ${y}C${x - 14} ${y - 50} ${x + 16} ${y - 90} ${x + 4} ${y - 150}C${x + 10} ${y - 90} ${x - 4} ${y - 50} ${x + 8} ${y}Z" fill="${C.loin}" opacity=".7"/>`));
      if (g.id === "grotte") [[30, 60], [180, 40], [120, 90], [60, 130], [200, 120]].forEach(([x, y]) => (v += `<circle cx="${x}" cy="${y}" r="2.2" fill="#d8c8ff" opacity=".8"/><circle cx="${x}" cy="${y}" r="7" fill="#b8a8ff" opacity=".15"/>`));
      if (g.id === "recif") [[18, 172, "#ff9a7a"], [200, 168, "#c890ff"], [180, 176, "#ffd36b"]].forEach(([x, y, c]) => (v += `<circle cx="${x}" cy="${y}" r="16" fill="${c}" opacity=".45"/>`));
      /* le sable arrive à 65 % de la hauteur : là où se pose le pied de la plante dans une carte de 168 px */
      v += `<path d="M0 184Q60 172 120 180Q170 174 220 179V280H0Z" fill="url(#s)"/>`;
      for (let k = 0; k < 9; k++) v += `<ellipse cx="${k * 27 + 4}" cy="${186 + (k % 2) * 3}" rx="${10 + (k % 3) * 2}" ry="5" fill="${k % 3 ? pi[0] : pi[1]}"/>`;
      for (let k = 0; k < 10; k++) v += `<circle cx="${(k * 53) % 220}" cy="${30 + ((k * 37) % 150)}" r="${1 + (k % 3) * 0.6}" fill="#fff" opacity=".45"/>`;
      v += "</svg>";
      css += `.jdbq .bqc.jg-${g.id}{--vg:url("data:image/svg+xml,${encodeURIComponent(v)}")}`;
    });
    const st0 = document.createElement("style");
    st0.id = "jdvg";
    st0.textContent = css;
    document.head.appendChild(st0);
  }
  /* dessin d'une plante cadré pour une carte (plus serré que la vignette du carnet) */
  const artP = (e, c) => mini(e, 4, c).replace('viewBox="-60 -150 120 160"', 'viewBox="-58 -140 116 146"');
  const fleurit = (sp) => "Fleurit en " + (sp.h < 24 ? sp.h + " h" : String(Math.round((sp.h / 24) * 10) / 10).replace(".", ",") + " j");
  /* ---------- boutique de graines et inventaire du jardin ----------
     v2093 (demandé) : deux feuilles séparées, chacune ouverte par son bouton de la barre, sans onglet de l'une à l'autre */
  const libre = (s) => NB - G(s).p.length;
  const grille = (t, s, h, tete = "") => {
    const haut = tete + (libre(s) > 0 || /jdvt/.test(tete) ? "" : `<p class="jdnote jdpl0">Tes 15 places sont prises : touche une plante du jardin pour la ranger, elle garde sa taille.</p>`);
    feuille(`${haut}<div class="bqgw"><div class="bqg" style="--c:3;--ch:168px">${h}</div></div>`, { t, g: 1 });
  };
  function graines() {
    vignettesJ();
    const s = lire();
    /* plante de la clé, sans la clé : tout en bas, comme les décors de la clé dans la boutique de l'aquarium */
    const sansCle = (sp, ok) => !!sp.cle && !ok && !aCle();
    /* achats fermés (ACHATS_OUVERTS, produits.js) : les plantes de la clé sont cachées à ceux qui ne l'ont pas */
    const h = ESP.map((sp) => [sp, ouverte(sp, s)]).filter((a) => ACHATS_OUVERTS || !sansCle(...a)).sort((a, b) => b[1] - a[1] || sansCle(...a) - sansCle(...b) || a[0].pa - b[0].pa || a[0].p - b[0].p).map(([sp, ok]) => {
      const pr = prix(sp);
      if (sansCle(sp, ok))
        return `<div class="bqc jdsg jg-lagon dcle" data-a="clezPop" data-v="d" data-e="${sp.e}" role="button" tabindex="0" aria-label="${T(sp.n)}, ${T("avec la clé de Zeni, au palier {n}", { n: sp.pa })}"><div class="bqart">${artP(sp.e)}</div><b class="bqn">${sp.n}</b><small class="jdpal">${T("Palier {n}", { n: sp.pa })}</small><span class="bqp dcle">${CLEZD.etiq(296, T("Clé de Zeni"))}</span></div>`;
      const pill = ok ? `<span class="bqp${!un() && fl < pr ? " low" : ""}">${pr} ${BUL}</span>` : `<span class="bqp lkp">${LOCK} Palier ${sp.pa}</span>`;
      const a = ok ? `data-a="jdach" data-v="${sp.e}"` : `data-a="bqlk" data-v="${sp.n} se débloque au palier ${sp.pa}."`;
      return `<div class="bqc jdsg jg-${sp.g || "lagon"}${ok ? "" : " lk"}" ${a} data-e="${sp.e}" role="button" tabindex="0" aria-label="${sp.n}"><div class="bqart">${artP(sp.e)}</div><b class="bqn">${sp.n}</b>${pill}</div>`;
    }).join("");
    grille("Boutique", s, h);
  }
  /* vente : 1 = on montre au crabe ce qu'on lui vend (marchand.js) ; sinon toucher une carte la plante, comme toujours */
  function rangees(vente) {
    vignettesJ();
    const s = lire();
    vente = vente && s.r.length ? 1 : 0;
    const h = s.r.length
      ? s.r.map((x, i) => `<div class="bqc jdrc jg-${ES[x.e].g || "lagon"}" ${vente ? `data-a="jdvp" data-v="${cleP(x)}"` : `data-a="jdsd" data-v="${i}"`} role="button" tabindex="0" aria-label="${nomP(x)}${vente ? ", " + T("{n} bulles", { n: offre(x).b }) : ""}"><div class="bqart">${x.su ? CJV.graine("-58 -140 116 146") : artP(x.e, palette(x))}</div><b class="bqn">${nomP(x)}</b>${vente ? `<span class="bqp">${offre(x).b} ${BUL}</span>` : '<span class="bqp own">Planter</span>'}</div>`).join("")
      : `<p class="bqvide">Ton inventaire est vide. Touche une plante du jardin pour l’y ranger.</p>`;
    grille("Inventaire", s, h, s.r.length && window.JDM ? JDM.etal(vente) : "");
  }
  /* ---------- vendre ou composter ce qui est rangé ----------
     Moitié du prix ; le prix entier dans une couleur rare ; le quart pour une plante reçue gratuitement ; 30 pour une graine surprise, qui
     garde son secret. Jamais plus que le prix d'achat : aucune boucle ne rapporte. Compost : 1 à 5, donc toujours plus cher à acheter que
     ce que la couleur ajoute à la vente. */
  const offre = (x) => {
    const p = ES[x.e].p;
    return x.su ? { b: 30, c: 2 } : { b: x.gt ? Math.round(p / 4) : x.c ? p : Math.round(p / 2), c: Math.max(1, Math.min(5, Math.round(p / 70))) };
  };
  /* bulles déjà données ici pour une plante qui était partie plus tôt sur un autre appareil : on ne les compte pas deux fois (jd:vl, sur l'appareil) */
  const LV = "jd:vl", ventes = () => Object(st.get(LV, null));
  function doubles(s) {
    const L = ventes(), t = Date.now(), vd = s.vd || {};
    let n = 0;
    Object.keys(L).forEach((c) => {
      if (vd[c] && vd[c][0] < L[c][0]) (n += L[c][1]), delete L[c];
      else if (t - L[c][0] > 60 * JOURNEE) delete L[c];
    });
    if (!n) return;
    st.set(LV, L);
    (fl = Math.max(0, fl - n)), st.set("fl", fl);
  }
  /* quoi : "b" = au crabe, "c" = au compost ; rend { x, n } ou rien */
  function ceder(c, quoi) {
    const s = lire(), i = s.r.findIndex((x) => cleP(x) === c), x = s.r[i], t = Date.now();
    if (!x) return null;
    const o = offre(x), n = quoi === "c" ? o.c : o.b;
    if (quoi === "c" && (+s.pk || 0) + n > 99) return msg("Ton compost est déjà plein."), null;
    s.r.splice(i, 1);
    const vd = (s.vd = Object.fromEntries(Object.entries(s.vd || {}).filter(([, v]) => t - v[0] < 60 * JOURNEE)));
    vd[c] = quoi === "c" ? [t, 0, n] : [t, n, 0];
    s.xp += 2;
    if (quoi === "c") s.pk = (+s.pk || 0) + n;
    else if (!un()) {
      x.gt || x.su || (s.cx = (+s.cx || 0) + n);
      const L = ventes();
      L[c] = [t, n];
      st.set(LV, L);
      /* sans le bonus de bulles des paliers (niveaux-xp.js) : avec lui, acheter puis revendre rapporterait */
      const b = window.__flBrut;
      window.__flBrut = 1;
      (fl += n), st.set("fl", fl);
      window.__flBrut = b;
    }
    ecrire(s);
    return { x, n };
  }
  /* achat d'une graine : la fiche de la plante (fiches.js), puis on la pose dans le sable */
  function achat(e) {
    const sp = ES[e], s = lire();
    if (!sp || !ouverte(sp, s)) return;
    const pr = prix(sp);
    if (!un() && fl < pr) {
      const c = $(`.bqc[data-e="${e}"]`);
      c && (c.classList.remove("nope"), void c.offsetWidth, c.classList.add("nope"));
      return msg("Il te manque " + (pr - fl) + " bulles pour " + sp.n + ".");
    }
    JD.ficheP(e, "achat");
  }
  function achatOk() {
    const d = $("#aqnm.jdpf"), e = d && d.dataset.v, sp = e && ES[e];
    d && aqNameClose();
    if (!sp) return;
    const pr = prix(sp);
    if (!un() && !spend(pr)) return msg("Il te manque quelques bulles.");
    const s = lire();
    s.r.push(neuve(s, { e, a: 0 }));
    s.c = s.c || {};
    s.c.p = Object.assign(s.c.p || {}, { [e]: 1 });
    s.xp += 5;
    /* mêmes paliers que l'aquarium : les bulles dépensées au jardin comptent aussi, sauf celles que le crabe a rendues */
    const rendu = un() ? 0 : Math.min(pr, +s.cx || 0);
    rendu && (s.cx -= rendu);
    ecrire(s);
    chip();
    un() || (window.AQXP && AQXP.gagner(pr - rendu));
    try {
      sfx(740, 0.3);
    } catch (x) {}
    if (libre(s) <= 0) return fermer(), msg("✦ " + sp.n + " t’attend dans ton inventaire.");
    choisir(s.r.length - 1, 1);
  }
  /* ---------- actions (coin.js montre le résultat) ---------- */
  let mode = null; // null | n° dans l'inventaire de la plante à poser
  function choisir(i, neuf) {
    const s = lire(), x = s.r[+i];
    if (!x) return;
    if (libre(s) <= 0) return msg("Tes 15 places sont prises : range une plante d’abord.");
    mode = +i;
    fermer();
    COINJ.rendre();
    msg((neuf ? "✦ " + nomP(x) + " est à toi ! " : "") + "Touche une place dans la terre.");
  }
  function annuler(muet) {
    if (mode === null) return;
    const x = lire().r[mode];
    mode = null;
    COINJ.rendre();
    /* une graine achetée mais pas encore posée : on dit où la retrouver */
    muet || msg(x ? "✦ " + nomP(x) + " t’attend dans ton inventaire." : "");
  }
  /* une graine se plante « pour vrai » (loupe.js) : bien plantée, elle a 2 h d'avance ; une plante déjà poussée se pose, tout simplement */
  function planter(k, av) {
    k = +k;
    const s = lire(), x = mode !== null && s.r[mode];
    if (!x || !(k >= 0 && k < NB) || G(s).p.some((y) => y.k === k)) return;
    if (av === void 0 && !x.a && window.CJL && CJL.planter) return CJL.planter(x, k, (h) => planter(k, h));
    av = +av || 0;
    s.r.splice(mode, 1);
    /* une graine pousse à la nouvelle vitesse ; une plante rangée garde son âge et la sienne */
    x.a || (x.l = 1);
    x.t = Date.now() - (x.a || 0);
    x.b = Date.now();
    x.k = k;
    x.su && (x.gt = 1);
    delete x.su; // plantée, la graine surprise dit son nom
    av && (x.d = (x.d || 0) + av * HEURE);
    delete x.a;
    G(s).p.push(x);
    s.xp += 5;
    ecrire(s);
    mode = null;
    COINJ.rendre(k);
    try {
      sfx(660, 0.18);
    } catch (e) {}
    msg((av ? "Bien plantée : 2 h d’avance ! " : "") + nomP(x) + (etape(x) >= 4 ? " est déjà en fleur." : " fleurit dans " + duree(floraison(x) - Date.now()) + "."));
  }
  function ranger(k) {
    const s = lire(), i = G(s).p.findIndex((x) => x.k === +k), x = G(s).p[i];
    if (!x) return;
    G(s).p.splice(i, 1);
    x.a = Math.min(age(x), 400 * HEURE);
    delete x.k;
    s.r.push(x);
    s.xp++;
    ecrire(s);
    COINJ.rendre();
    msg(nomP(x) + " est dans ton inventaire. Replante-la, ou vends-la au crabe.");
  }
  /* d'une place à une autre ; si elle est prise, les deux plantes changent de place */
  function deplacer(a, b) {
    const s = lire(), x = G(s).p.find((y) => y.k === a), z = G(s).p.find((y) => y.k === b);
    if (!x || a === b || !(b >= 0 && b < NB)) return !1;
    x.k = b;
    z && (z.k = a);
    s.xp++;
    ecrire(s);
    return !0;
  }
  /* k = place, ou "tout" ; rend { bulles, places } */
  function recolter(k) {
    const s = lire(), t = Date.now(), P = [];
    let g = 0, n = 0;
    G(s).p.forEach((x) => {
      const c = (k === "tout" || x.k === +k) && nbRec(x, t);
      if (!c) return;
      g += c * gain(x);
      n += c;
      x.b = t;
      P.push(x.k);
    });
    if (!n) return null;
    s.xp += 2 * n;
    ecrire(s);
    un() || ((fl += g), st.set("fl", fl));
    return { g, P };
  }
  setTimeout(
    () =>
      Object.assign(act, {
        jdpl: () => (annuler(1), graines()),
        jdiv: () => (annuler(1), doubles(lire()), rangees()),
        jdach: achat,
        jdachok: achatOk,
        jdsd: (i) => choisir(i),
        jdx: fermer,
      }),
    0,
  );
  st.get("jd:on", 0) && st.set("jd:on", 0);
  {
    const s = jumelles(migrer(lire()));
    ecrire(s);
    s.mg && delete s.mg;
  }
  window.JD = { offre, ceder, cleP, neuve, rangees, aCle, cible, rare, nbCo, MASC, eue, choyee, soigner, visite, cueillie, un, BUL, LOCK, artP, vignettesJ, G, VAR, palette, nomP, age, frac, reste, nbRec, gain, aPrendre, floraison, lire, ecrire, etape, NB, libre, ESP, ES,  ETN, mini, feuille, fermer, duree, prix, ouverte, palier, mode: () => mode, annuler, planter, ranger, deplacer, recolter };
})();
