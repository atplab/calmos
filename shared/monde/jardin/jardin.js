/* Jardin, refonte déc. 2026 (étape 1), demandée par l'utilisateur : style D « lagon à étages », plantation libre,
   pousse en heures (5 étapes), jamais de plante qui meurt ou qui a faim, jour et nuit réels, bouton à lui dans le Bassin.
   - Écran à part (jardinScreen) dans l'onglet Bassin ; l'aquarium garde ses onglets, sans les anciens jardins.
   - Clé « jd » (synchronisée, type r) : { v, xp, j: { lagon: { p: [plantes], s: places } }, r: [réserve], m }.
     Plante : { e: espèce, k: n° de place, t: plantée à (ms), d: avance en ms (plancton), b: dernière récolte (ms) }.
   - Les plantes et coraux de l'ancien jardin (aq.pl, aq.pl2) deviennent des plantes adultes (migration une fois).
   Étapes suivantes : visiteurs de l'aquarium et carnet ; plancton, entretien, pousses rares ; autres jardins. */
(() => {
  if (!window.JDD || typeof aquaScreen !== "function") return;
  const D = JDD, F = D.F;
  const HEURE = 36e5;
  /* ---------- palettes et espèces du lagon ---------- */
  const PAL = {
    laitue: ["#a8f0c8", "#3fbf8a", "#167a5c", "#fff3a8"],
    rubis: ["#ffb0c8", "#e8507e", "#8a1f48", "#ffe0ec"],
    kelp: ["#e8d27a", "#b89a3a", "#6a5a1e", "#fff0b0"],
    eventail: ["#ffc8a8", "#ff7a5a", "#a8382a", "#ffe0c0"],
    bleu: ["#b8d8ff", "#5a8cff", "#24338f", "#e0ecff"],
    perle: ["#c8ffa0", "#7ad84a", "#2a7a2a", "#f0ffd0"],
    anemone: ["#ffd0f0", "#d878e8", "#6a2a90", "#fff0a0"],
    tube: ["#ffe0a0", "#ffb040", "#b05a10", "#fff"],
    champi: ["#d8f0ff", "#7ac8e8", "#2a6a98", "#fff"],
    lilas: ["#e8d0ff", "#a878ff", "#4a2a9a", "#ffe8ff"],
    kelpg: ["#f4e08a", "#c8a03a", "#5a4a12", "#fff4c0"],
    lune: ["#e8fcff", "#a0e8ff", "#3a7ab8", "#ffffff"],
    arc: ["#ffe08a", "#ff6aa8", "#6a3ad8", "#a8fff0"],
  };
  /* e : id, n : nom, tp : forme, pal, h : heures jusqu'à la floraison, p : prix en bulles, nv : niveau du jardin requis */
  const ESP = [
    { e: "rubis", n: "Algue rubis", tp: "feuilles", pal: "rubis", h: 6, p: 40, nv: 1, s: "Feuilles rouges en étoile" },
    { e: "laitue", n: "Laitue de mer", tp: "ruban", pal: "laitue", h: 8, p: 50, nv: 1, s: "Rubans verts qui ondulent" },
    { e: "raisin", n: "Raisin de mer", tp: "bulbe", pal: "perle", h: 10, p: 70, nv: 1, s: "Petites perles vertes" },
    { e: "champi", n: "Corail champignon", tp: "champi", pal: "champi", h: 12, p: 90, nv: 2, s: "Disques bleus empilés" },
    { e: "anubias", n: "Anubias", tp: "feuilles", pal: "laitue", h: 16, p: 110, nv: 2, s: "Larges feuilles vertes" },
    { e: "anemone", n: "Anémone", tp: "anemone", pal: "anemone", h: 20, p: 140, nv: 3, s: "Tentacules mauves" },
    { e: "cabomba", n: "Cabomba", tp: "plume", pal: "perle", h: 24, p: 170, nv: 3, s: "Tiges en éventails légers" },
    { e: "tube", n: "Éponge tube", tp: "tube", pal: "tube", h: 28, p: 200, nv: 4, s: "Tubes orange" },
    { e: "fougere", n: "Fougère bleue", tp: "feuilles", pal: "bleu", h: 32, p: 230, nv: 5, s: "Frondes bleu nuit" },
    { e: "posidonie", n: "Posidonie", tp: "ruban", pal: "bleu", h: 36, p: 260, nv: 6, s: "Grandes lames bleues" },
    { e: "gorgone", n: "Gorgone", tp: "eventail", pal: "eventail", h: 42, p: 300, nv: 7, s: "Éventail corail qui fleurit" },
    { e: "kelp", n: "Kelp doré", tp: "ruban", pal: "kelp", h: 48, p: 350, nv: 8, s: "Forêt de rubans dorés" },
    { e: "plumerose", n: "Cabomba rose", tp: "plume", pal: "rubis", h: 30, p: 210, nv: 5, s: "Tiges roses légères" },
    { e: "lilas", n: "Herbe lilas", tp: "ruban", pal: "lilas", h: 22, p: 150, nv: 4, s: "Rubans mauves" },
    /* plantes qu'on ne trouve que dans un jardin (g) */
    { e: "kelpgeant", n: "Kelp géant", tp: "ruban", pal: "kelpg", h: 40, p: 320, nv: 5, g: "kelp", s: "Immenses rubans dorés" },
    { e: "laminaire", n: "Laminaire", tp: "plume", pal: "kelp", h: 30, p: 240, nv: 6, g: "kelp", s: "Tiges brunes en éventail" },
    { e: "champilune", n: "Champignon lune", tp: "champi", pal: "lune", h: 26, p: 260, nv: 9, g: "grotte", s: "Disques qui brillent" },
    { e: "anemonelune", n: "Anémone de lune", tp: "anemone", pal: "lilas", h: 34, p: 300, nv: 10, g: "grotte", s: "Tentacules d’argent" },
    { e: "arcenciel", n: "Gorgone arc-en-ciel", tp: "eventail", pal: "arc", h: 44, p: 380, nv: 13, g: "recif", s: "Branches de toutes les couleurs" },
    { e: "table", n: "Corail table", tp: "champi", pal: "tube", h: 36, p: 340, nv: 14, g: "recif", s: "Grands plateaux orange" },
  ];
  const ES = Object.fromEntries(ESP.map((x) => [x.e, x]));
  /* couleurs rares (étape 3) : x.c = "nacre" | "dore" | "lumi" */
  const VAR = {
    nacre: { n: "nacrée", pal: ["#fff4fb", "#f0c8f0", "#9a7ac8", "#fff8d0"] },
    dore: { n: "dorée", pal: ["#fff2b8", "#f2c040", "#a0700c", "#fff8e0"] },
    lumi: { n: "lumineuse", pal: ["#d0fff8", "#40e8e0", "#108a90", "#e8fffc"] },
  };
  const palette = (x) => (x.c && VAR[x.c] ? VAR[x.c].pal : PAL[ES[x.e].pal]);
  const nomP = (x) => ES[x.e].n + (x.c && VAR[x.c] ? " " + VAR[x.c].n : "");
  /* anciennes plantes et anciens coraux → espèces du nouveau jardin */
  const MIG = {
    ulve: "laitue", caulerpa: "raisin", halimeda: "champi", zostere: "laitue", dulse: "rubis", sargasse: "kelp",
    posidonie: "posidonie", laminaire: "kelp", cabomba: "cabomba", anubias: "anubias", vallis: "lilas", fougere: "fougere",
    cerveau: "champi", champi: "champi", zoanthe: "anemone", bulle: "raisin", anemone: "anemone", soleil: "anemone",
    cornecerf: "gorgone", eponge: "tube", cuir: "anubias", table: "champi", gorgone: "gorgone", plume: "plumerose",
  };
  /* ---------- places : 3 étages (fond, milieu, devant), 5 places chacun ---------- */
  const ROWS = [
    { y: 166, sc: 1.35, x: [36, 112, 190, 268, 350] },
    { y: 268, sc: 1.05, x: [52, 132, 206, 282, 352] },
    { y: 364, sc: 0.82, x: [58, 138, 214, 290, 356] },
  ];
  /* ordre d'ouverture des places : réparties sur les 3 étages */
  const ORD = [7, 2, 11, 5, 14, 3, 9, 0, 12, 6, 13, 1, 10, 4, 8];
  const PL = (k) => {
    const r = Math.floor(k / 5), c = k % 5;
    return { r, x: ROWS[r].x[c], y: ROWS[r].y, sc: ROWS[r].sc };
  };
  /* ---------- les jardins (étape 4) : décor, niveau d'ouverture, plantes et visiteurs qu'on y trouve en plus ---------- */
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
  let gc = "lagon";
  const G = (s) => s.j[s.g] || s.j.lagon;
  /* ---------- état ---------- */
  const K = "jd";
  const vide = () => ({ v: 1, xp: 0, j: { lagon: { p: [] } }, r: [] });
  const lire = () => {
    let s = st.get(K, null);
    if (!s || typeof s !== "object" || !s.j) s = vide();
    JARD.forEach((g) => {
      s.j[g.id] = s.j[g.id] || { p: [] };
      s.j[g.id].p = Array.isArray(s.j[g.id].p) ? s.j[g.id].p.filter((x) => x && ES[x.e]) : [];
    });
    s.g = JI[s.g] ? s.g : "lagon";
    gc = s.g;
    s.r = Array.isArray(s.r) ? s.r.filter((x) => x && ES[x.e]) : [];
    s.xp = +s.xp || 0;
    return s;
  };
  const ecrire = (s) => st.set(K, s);
  /* niveau du jardin : seuils 0, 40, 120, 240, 400… (xp : planter +5, floraison +15, récolte +2) */
  const niv = (xp) => {
    let n = 1;
    while (20 * n * (n + 1) <= xp && n < 30) n++;
    return n;
  };
  const seuil = (n) => 20 * (n - 1) * n;
  const nbPlaces = (s) => Math.min(15, Math.max(5 + niv(s.xp), s.pl0 || 0));
  /* ---------- pousse ---------- */
  const age = (x, t = Date.now()) => (typeof UNL === "function" && UNL() ? 1e15 : Math.max(0, t - x.t + (x.d || 0)));
  const frac = (x, t) => age(x, t) / (ES[x.e].h * HEURE);
  const etape = (x, t) => {
    const f = frac(x, t);
    return f < 0.08 ? 0 : f < 0.3 ? 1 : f < 0.7 ? 2 : f < 1 ? 3 : 4;
  };
  /* prix d'une graine (la graine du jour est moins chère : entretien.js remplace JD.prix) */
  const prix = (sp) => (window.JD && JD.prix ? JD.prix(sp) : sp.p);
  const ETN = ["Graine", "Pousse", "Jeune", "Adulte", "Fleurie"];
  const reste = (x, t = Date.now()) => {
    const f = frac(x, t), st5 = etape(x, t), cibles = [0.08, 0.3, 0.7, 1];
    if (st5 >= 4) return 0;
    return (cibles[st5] - f) * ES[x.e].h * HEURE;
  };
  const duree = (ms) => {
    const m = Math.max(1, Math.round(ms / 6e4));
    if (m < 60) return m + " min";
    const h = Math.floor(m / 60), r = m % 60;
    return h < 24 ? h + " h" + (r ? " " + String(r).padStart(2, "0") : "") : Math.round(h / 24) + " j";
  };
  /* récolte : une plante fleurie fait 1 bulle de récolte toutes les 4 h, 2 au plus */
  const IVR = 4 * HEURE, MAXR = 2;
  const floraison = (x) => x.t - (x.d || 0) + ES[x.e].h * HEURE;
  const nbRec = (x, t = Date.now()) => {
    if (etape(x, t) < 4) return 0;
    const de = Math.max(floraison(x), x.b || 0);
    return Math.max(0, Math.min(MAXR, Math.floor((t - de) / IVR)));
  };
  const gain = (x) => Math.max(2, Math.round(ES[x.e].p / 25));
  /* ---------- migration de l'ancien jardin (une fois) ---------- */
  function migrer(s) {
    if (s.m) return s;
    s.m = 1;
    const aq = st.get("aq", null), L = [];
    if (aq && typeof aq === "object")
      [aq.pl, aq.pl2].forEach((o) => o && typeof o === "object" && Object.keys(o).forEach((k) => o[k] && MIG[k] && L.push(MIG[k])));
    if (!L.length) return s;
    const t = Date.now() - 400 * HEURE;
    s.pl0 = Math.min(15, Math.max(6, L.length));
    s.xp = Math.max(s.xp, 30 * L.length);
    const libres = ORD.slice(0, nbPlaces(s)).filter((k) => !s.j.lagon.p.some((x) => x.k === k));
    L.forEach((e, i) => {
      const x = { e, t, b: Date.now() };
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
  /* ---------- dessin du décor (style D) ---------- */
  const nuit = () => {
    if (JI[gc] && JI[gc].sombre) return !0;
    const h = new Date().getHours();
    return h >= 20 || h < 6;
  };
  /* décor : mêmes calques que la maquette D (scenes.js styleD) — une seule colline basse, trois bancs de sable
     bordés de pierres rondes ; on garde seulement de petits détails discrets (touffes, coquillage, étoile) */
  function decor(n) {
    const Jd = JI[gc] || JARD[0], C = (n ? Jd.nuit : Jd.jour) || Jd.nuit;
    const sab = C.sab, pierre = C.pi[0], pierre2 = C.pi[1];
    let s = `<defs>${D.lin("jdter0", [[0, sab[0][0]], [1, sab[0][1]]])}${D.lin("jdter1", [[0, sab[1][0]], [1, sab[1][1]]])}${D.lin("jdter2", [[0, sab[2][0]], [1, sab[2][1]]])}</defs>`;
    s += `<path d="M-800 64Q-300 40 0 74Q80 24 160 54Q240 14 390 44Q700 24 1190 54V174H-800Z" fill="${C.loin}" opacity="${n ? 0.9 : 0.5}"/>`;
    /* la forêt de kelp garde ses grands rubans au loin : c'est son caractère */
    if (gc === "kelp")
      [[16, 120, 170], [52, 126, 120], [330, 112, 180], [366, 120, 130]].forEach(([x, y, h], k) => {
        s += `<path d="${D.blade(x, y, x + (k % 2 ? 16 : -12), y - h / 2, x + (k % 2 ? -6 : 8), y - h, 6)}" fill="${C.loin}" opacity="${n ? 0.85 : 0.5}"/>`;
      });
    const ter = (y, i) => {
      let t = `<path d="M-800 ${y}L-10 ${y}Q100 ${y - 22} 200 ${y - 8}Q300 ${y - 22} 400 ${y - 4}L1190 ${y - 4}V900H-800Z" fill="url(#jdter${i})"/>`;
      for (let k = -26; k < 38; k++) {
        const kk = ((k % 13) + 13) % 13, x = k * 32 + ((i * 11) % 20) - 6, yy = y - 10 + Math.sin(kk * 1.7 + i) * 5 + (kk % 2) * 4, r = 9 + ((kk * 7 + i * 3) % 6);
        t += `<ellipse cx="${x}" cy="${F(yy + 6)}" rx="${r + 4}" ry="${F(r * 0.62)}" fill="${kk % 3 ? pierre : pierre2}"/><ellipse cx="${x - 3}" cy="${F(yy + 2)}" rx="${F(r * 0.45)}" ry="${F(r * 0.2)}" fill="#fff" opacity="${n ? 0.1 : 0.25}"/>`;
      }
      return t;
    };
    const touffe = (x, y, h, c) => {
      let t = "";
      for (let q = 0; q < 5; q++) t += `<path d="${D.blade(x - 6 + q * 3, y, x - 8 + q * 4 + (q - 2) * 2, y - h * 0.55, x - 12 + q * 6, y - h * (0.7 + (q % 2) * 0.3), 1.8)}" fill="${c}"/>`;
      return `<g class="jdtf">${t}</g>`;
    };
    const herbe = n ? ["#2f7a6a", "#3a6a8a"] : ["#4fb88a", "#7fcf8a"];
    const coquillage = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M-7 0Q-8 -9 0 -11Q8 -9 7 0Z" fill="${c}"/><path d="M0 -11V0M-4 -9L-2 0M4 -9L2 0" stroke="#fff" stroke-width=".8" opacity=".6"/></g>`;
    const etoile = (x, y) => `<path transform="translate(${x} ${y}) rotate(18)" d="M0 -9L2.6 -3L9 -2.8L4 1.4L5.6 8L0 4.4L-5.6 8L-4 1.4L-9 -2.8L-2.6 -3Z" fill="${n ? "#a8603a" : "#f08a4a"}"/>`;
    const t0 = ter(ROWS[0].y + 6, 0), t1 = ter(ROWS[1].y + 4, 1) + touffe(92, ROWS[1].y + 12, 16, herbe[1]) + coquillage(318, ROWS[1].y + 28, n ? "#a888c8" : "#ffc8d8");
    const t2 = ter(ROWS[2].y + 2, 2) + touffe(326, ROWS[2].y + 18, 14, herbe[0]) + etoile(176, ROWS[2].y + 44);
    return { t0, t1, t2, fond: s };
  }
  /* eau de la maquette : halo, lumière tachetée et fin réseau ondulé (caustiques), particules — sur tout l'écran */
  function eauSVG(n) {
    const r = D.rng(5), W = 390, y0 = 40, y1 = 300, op = n ? 0.05 : 0.13, col = n ? "#a8c8ff" : "#effff8";
    let s = `<svg class="jdcs" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice"><defs><filter id="jdcf" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="jdcfb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs><g class="jdcm">`;
    for (let i = 0; i < 7; i++) s += `<ellipse cx="${F(r() * W)}" cy="${F(y0 + r() * (y1 - y0) * 0.6)}" rx="${F(50 + r() * 60)}" ry="${F(18 + r() * 20)}" fill="${col}" fill-opacity="${F(op * 1.2)}" filter="url(#jdcfb)"/>`;
    let net = "";
    for (let j = 0; j < 7; j++) {
      const y = y0 + (j * (y1 - y0)) / 7;
      let d = `M-10 ${F(y)}`;
      for (let x = 0; x <= W + 20; x += 26) d += `Q${F(x + 13)} ${F(y + (r() - 0.5) * 22)} ${F(x + 26)} ${F(y + (r() - 0.5) * 10)}`;
      net += `<path d="${d}" stroke="${col}" stroke-opacity="${F(op * (1 - j / 8))}" stroke-width="${F(1.5 + r())}" fill="none"/>`;
    }
    for (let j = 0; j < 12; j++) {
      const x = (j * W) / 11;
      let d = `M${F(x)} ${F(y0)}`;
      for (let y = y0; y <= y1; y += 26) d += `Q${F(x + (r() - 0.5) * 22)} ${F(y + 13)} ${F(x + (r() - 0.5) * 12)} ${F(y + 26)}`;
      net += `<path d="${d}" stroke="${col}" stroke-opacity="${F(op * 0.7)}" stroke-width="1.2" fill="none"/>`;
    }
    s += `<g filter="url(#jdcf)" style="mix-blend-mode:screen">${net}</g></g><g class="jdpt">`;
    const q = D.rng(11), pc = n ? "#bfe0ff" : "#ffffff", po = n ? 0.55 : 0.45;
    for (let i = 0; i < 36; i++) s += `<circle cx="${F(q() * W)}" cy="${F(90 + q() * 550)}" r="${F(0.8 + q() * 1.8)}" fill="${pc}" fill-opacity="${F(po * (0.4 + q() * 0.6))}"/>`;
    return s + "</g></svg>";
  }
  const eauHTML = (n) => `<i class="jdlu"></i>${eauSVG(n)}`;
  /* bulle de récolte (même dessin que les bulles des maquettes) */
  const bulle = (x, y, r, k, v) =>
    `<g class="jdb" data-a="jdrec" data-v="${v}" style="--k:${k}"><circle cx="${F(x)}" cy="${F(y)}" r="${F(r + 8)}" fill="#000" fill-opacity="0"/><circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" fill="url(#jdbul)" stroke="#e8fbff" stroke-opacity=".9" stroke-width="1.2"/><ellipse cx="${F(x - r * 0.35)}" cy="${F(y - r * 0.4)}" rx="${F(r * 0.3)}" ry="${F(r * 0.18)}" fill="#fff" transform="rotate(-30 ${F(x - r * 0.35)} ${F(y - r * 0.4)})"/></g>`;
  /* hauteur approximative d'une plante adulte (pour poser les bulles de récolte au-dessus) */
  const HT = { ruban: 150, eventail: 130, feuilles: 70, plume: 130, anemone: 70, bulbe: 95, tube: 90, champi: 70 };
  /* ---------- écran ---------- */
  const HK = { scene: [], dock: [], ouvert: [], fiche: [], reserve: [], boutique: [] };
  let mode = null; // null | { e: espèce à planter, r: index dans la réserve ou -1 }
  let tick = 0;
  const SEED = (k) => 1000 + k * 37;
  function scene(s, t) {
    const n = nuit(), dc = decor(n), Lg = G(s), places = ORD.slice(0, nbPlaces(s));
    const rows = [[], [], []];
    Lg.p.forEach((x, i) => {
      const P = PL(x.k), sp = ES[x.e], et = etape(x, t);
      let g = `<g class="jdp${et >= 4 ? " fl" : ""}${x.c ? " rare" : ""}" data-a="jdp" data-v="${i}" style="--sd:${F(4.5 + (x.k % 4) * 0.7)}s">`;
      g += `<ellipse cx="${P.x}" cy="${P.y - 14}" rx="34" ry="${F(30 + 40 * P.sc)}" fill="#000" fill-opacity="0"/>`;
      g += `<g class="jdsw">${D.plant(et === 0 ? "x" : sp.tp, P.x, P.y, P.sc, palette(x), et, { seed: SEED(x.k), glow: (n || x.c === "lumi") && et >= 3 })}</g>`;
      g += "</g>";
      const nr = nbRec(x, t);
      for (let q = 0; q < nr; q++) g += bulle(P.x + (q ? -16 : 10), P.y - HT[sp.tp] * P.sc - 18 - q * 24, 11, q, i);
      rows[P.r].push(g);
    });
    let slots = "";
    if (mode) {
      places.forEach((k) => {
        if (Lg.p.some((x) => x.k === k)) return;
        const P = PL(k);
        slots += `<g class="jdsl" data-a="jdsl" data-v="${k}"><ellipse cx="${P.x}" cy="${P.y}" rx="34" ry="12" fill="url(#jdslg)"/><ellipse cx="${P.x}" cy="${P.y}" rx="24" ry="8" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/><circle cx="${P.x}" cy="${P.y - 22}" r="14" fill="#2f9e7a"/><path d="M${P.x - 6} ${P.y - 22}h12M${P.x} ${P.y - 28}v12" stroke="#fff" stroke-width="3" stroke-linecap="round"/><ellipse cx="${P.x}" cy="${P.y - 10}" rx="38" ry="34" fill="#000" fill-opacity="0"/></g>`;
      });
    }
    const defs = `<defs>${D.rad("jdbul", [[0, "#ffffff", 0.95], [0.45, "#bdf6ff", 0.6], [1, "#4ab8ff", 0.35]], 0.35, 0.3, 0.75)}${D.rad("jdslg", [[0, "#fffbe0", 0.85], [1, "#fffbe0", 0]])}</defs>`;
    let plus = "";
    HK.scene.forEach((f) => {
      try {
        plus += f(s, t, n) || "";
      } catch (e) {}
    });
    return `<svg class="jdsc" viewBox="0 0 390 600" preserveAspectRatio="xMidYMax meet" aria-label="Ton jardin">${defs}${dc.fond}${dc.t0}${rows[0].join("")}${dc.t1}${rows[1].join("")}${dc.t2}${rows[2].join("")}${plus}${slots}</svg>`;
  }
  const eauCSS = () => {
    const Jd = JI[gc] || JARD[0], C = (nuit() ? Jd.nuit : Jd.jour) || Jd.nuit;
    return `background:linear-gradient(180deg,${C.eau[0]} 0%,${C.eau[1]} 48%,${C.eau[2]} 100%)`;
  };
  function entete(s) {
    const n = niv(s.xp), pl = nbPlaces(s), occ = G(s).p.length, a = seuil(n), b = seuil(n + 1);
    const pc = Math.max(0, Math.min(100, Math.round(((s.xp - a) / (b - a)) * 100)));
    return `<header class="top jdhd"><button class="jdbk" data-a="jdaq" aria-label="Retour à l’aquarium"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="jdti"><h1>${(JI[gc] || JARD[0]).n}<i class="jdbeta">Bêta</i></h1><small>Niveau ${n} · ${occ}/${pl} places<i class="jdnv"><i style="width:${pc}%"></i></i></small></div><div class="chip">🫧 ${FLX()}</div></header>`;
  }
  /* barre du bas, dans le style de l'aquarium : boutons ronds à contour blanc, icônes au trait, grande pilule verte au centre */
  const IK = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const rond = (a, c, d, n, x = "") => `<button class="aqrb jdrb ${c}" data-a="${a}" aria-label="${n}"><span class="aqri">${IK(d)}${x}</span><b>${n}</b></button>`;
  function dock(s = lire()) {
    const t = Date.now(), nr = G(s).p.reduce((a, x) => a + nbRec(x, t), 0);
    return `<div class="jdbar">${HK.dock.map((f) => f()).join("")}<button class="aqfeedb jdplb" data-a="jdpl">${mode ? "Choisir une place" : "Planter"}</button>${rond("jdrecall", "jdrr", '<path d="M4 10h16l-1.7 9.2a1 1 0 0 1-1 .8H6.7a1 1 0 0 1-1-.8L4 10Z"/><path d="M8.5 10 11 5M15.5 10 13 5"/><path d="M9.5 13.5v3M14.5 13.5v3"/>', "Récolter", nr ? `<em class="jdnb">${nr}</em>` : "")}${rond("jdjl", "jdrj", '<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2v-13Z"/><path d="M9 4.5v13M15 6.5v13"/>', "Jardins")}</div>`;
  }
  const ouvert = () => !!document.querySelector(".jdfs");
  function jardinScreen() {
    let s = migrer(lire());
    ecrire(s);
    cur = null;
    origin = "home";
    nv("aqua");
    mt = "m-jd";
    mode = null;
    st.set("jd:on", 1);
    const t = Date.now();
    app.innerHTML = `<div class="jdfs${nuit() ? " nuit" : ""}" data-g="${gc}" style="${eauCSS()}"><div class="jdeau" aria-hidden="true">${eauHTML(nuit())}</div>${entete(s)}<div class="jdbd" id="jdbd">${scene(s, t)}</div><p class="m jdm" id="m-jd" role="status"></p>${dock(s)}<div class="jdsh" id="jdsh" hidden></div></div>`;
    window.scrollTo(0, 0);
    if (s.mg) {
      msg("🌿 Tes " + s.mg + " plantes de l’ancien jardin sont là, en fleur" + (s.r.length ? " (" + s.r.length + " dans ta réserve)" : "") + ".");
      delete s.mg;
      ecrire(s);
    }
    clearInterval(tick);
    tick = setInterval(() => (ouvert() ? redessiner() : clearInterval(tick)), 2e4);
    HK.ouvert.forEach((f) => {
      try {
        f(lire());
      } catch (e) {}
    });
  }
  function jardins() {
    const s = lire(), n = niv(s.xp), un = typeof UNL === "function" && UNL();
    feuille(`<div class="jdft"><h2>Mes jardins</h2><small>Chacun a ses plantes et ses visiteurs</small></div><div class="jdjl">` + JARD.map((g) => {
      const C = g.jour || g.nuit, ok = un || n >= g.nv, nb = s.j[g.id].p.length;
      return `<button class="jdjc${g.id === gc ? " on" : ""}${ok ? "" : " lk"}" data-a="jdjg" data-v="${g.id}"${ok ? "" : " disabled"} style="background:linear-gradient(160deg,${C.eau[0]},${C.eau[1]} 60%,${C.sab[1][0]})"><b>${g.n}</b><small>${ok ? (g.id === gc ? "Tu y es" : nb + " plante" + (nb > 1 ? "s" : "")) + " · " + g.s : "S’ouvre au niveau " + g.nv + " du jardin"}</small></button>`;
    }).join("") + `</div>`);
  }
  function allerA(id) {
    const s = lire();
    if (!JI[id] || (niv(s.xp) < JI[id].nv && !(typeof UNL === "function" && UNL()))) return;
    s.g = id;
    gc = id;
    ecrire(s);
    fermer();
    jardinScreen();
  }
  function redessiner() {
    const s = lire(), b = $("#jdbd"), h = $(".jdhd");
    if (!b) return;
    const fs = $(".jdfs");
    fs && (fs.classList.toggle("nuit", nuit()), fs.setAttribute("style", eauCSS()), (fs.dataset.g = gc));
    const e = $(".jdeau"), nn = nuit() ? "1" : "0";
    e && e.dataset.n !== nn && ((e.innerHTML = eauHTML(nuit())), (e.dataset.n = nn));
    b.innerHTML = scene(s, Date.now());
    h && (h.outerHTML = entete(s));
    const d = $(".jdbar");
    d && (d.outerHTML = dock(s));
    fs && fs.classList.toggle("jdmode", !!mode);
  }
  /* ---------- feuilles du bas ---------- */
  /* v2014 (demandé) : feuilles comme celles de l'aquarium : panneau bleu à bulles, titre blanc, pastille de bulles,
     rond blanc avec un X ; on ferme aussi en touchant à côté ou en glissant l'en-tête vers le bas */
  const XI = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  /* v2015 (demandé : « plus comme l'aquarium ») : les menus du jardin sont le panneau de l'aquarium lui-même
     (classes .bq de la boutique et de l'inventaire) : fond à bulles, en-tête fixe (titre, pastille de bulles, rond X),
     gros ronds pour les onglets, cartes .bqc ; seul le contenu défile, l'en-tête et le X restent toujours visibles. */
  const BUL = '<i class="bqbu" aria-hidden="true"></i>';
  const LOCK = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  const feuille = (html, o = {}) => {
    const f = $("#jdsh");
    if (!f) return;
    let t = o.t || "", sous = o.s || "";
    html = html.replace(/^<div class="jdft"><h2>([\s\S]*?)<\/h2>(?:<small>([\s\S]*?)<\/small>)?<\/div>/, (m, a, b) => ((t = t || a), (sous = sous || b || ""), ""));
    const tb = o.tb ? `<div class="bqtb">${o.tb.map(([k, nm, ic, c, a, on]) => `<button class="${on ? "on" : ""}" data-a="${a}" data-v="${k}"><i style="--c1:${c[0]};--c2:${c[1]}">${ic}</i><span>${nm}</span></button>`).join("")}</div>` : "";
    f.innerHTML =
      `<i class="jdsb" data-a="jdx"></i><div class="jdpan" role="dialog" aria-label="${t.replace(/<[^>]*>/g, "")}"><div class="bq jdbq${o.g ? " jdgrille" : ""}"><div class="bqfd"><div class="bqbg on t-${o.fd || "pco"}"></div></div>` +
      `<div class="bqh jdhh"><i class="bqgr"></i><div class="bqhd"><h2>${t}</h2><span class="bqsol">${typeof FLX === "function" ? FLX() : ""} ${BUL}</span><span class="bqsp"></span><button class="bqx" data-a="jdx" aria-label="Fermer">${XI}</button></div>${tb}</div>` +
      `<div class="bqcorps jdcorps">${sous ? `<p class="jdsous">${sous}</p>` : ""}${html}</div></div></div>`;
    f.hidden = !1;
    const fs = $(".jdfs");
    fs && fs.classList.add("jdso");
    requestAnimationFrame(() => f.classList.add("open"));
  };
  const fermer = () => {
    const f = $("#jdsh"), fs = $(".jdfs"), c = $("#jdachf");
    c && c.remove();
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
  const mini = (e, et = 3, c) => {
    const sp = ES[e];
    return `<svg viewBox="-60 -150 120 160" aria-hidden="true">${D.plant(sp.tp, 0, 0, 0.62, c && VAR[c] ? VAR[c].pal : PAL[sp.pal], et, { seed: 77 })}</svg>`;
  };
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
  let ong = "b";
  const fleurit = (sp) => "Fleurit en " + (sp.h < 24 ? sp.h + " h" : String(Math.round((sp.h / 24) * 10) / 10).replace(".", ",") + " j");
  function graines(o) {
    vignettesJ();
    const s = lire(), n = niv(s.xp), libre = nbPlaces(s) - G(s).p.length, un = typeof UNL === "function" && UNL();
    ong = o === "r" || o === "b" ? o : s.r.length && o === "@" ? "r" : ong === "r" && !s.r.length ? "b" : ong;
    let h = "";
    if (ong === "r") {
      h = s.r.length
        ? s.r.map((x, i) => `<div class="bqc jdrc jg-${ES[x.e].g || gc}" data-a="jdsd" data-v="@${i}" role="button" tabindex="0" aria-label="${nomP(x)}"><div class="bqart">${artP(x.e, x.c)}</div><b class="bqn">${nomP(x)}</b><span class="bqp own">Planter</span>${HK.reserve.map((f) => f(x, i)).join("")}</div>`).join("")
        : `<p class="bqvide">Ta réserve est vide. Touche une plante du jardin pour l’y ranger.</p>`;
    } else {
      h = ESP.filter((sp) => !sp.g || sp.g === gc).sort((a, b) => !!b.g - !!a.g || a.nv - b.nv || a.p - b.p).map((sp) => {
        const lk = sp.nv > n && !un, pr = prix(sp);
        const pill = lk ? `<span class="bqp lkp">${LOCK} Niveau ${sp.nv}</span>` : `<span class="bqp${!un && fl < pr ? " low" : ""}">${pr} ${BUL}</span>`;
        const a = lk ? `data-a="bqlk" data-v="${sp.n} se débloque au niveau ${sp.nv} du jardin."` : `data-a="jdach" data-v="${sp.e}"`;
        return `<div class="bqc jdsg jg-${sp.g || gc}${lk ? " lk" : ""}" ${a} data-e="${sp.e}" role="button" tabindex="0" aria-label="${sp.n}">${sp.g ? '<span class="bqtg">Rien qu’ici</span>' : ""}<div class="bqart">${artP(sp.e)}</div><b class="bqn">${sp.n}</b>${pill}</div>`;
      }).join("");
    }
    let haut = "";
    if (ong === "b")
      HK.boutique.forEach((f) => {
        try {
          haut += f(s) || "";
        } catch (e) {}
      });
    if (libre <= 0) haut = `<p class="jdnote jdpl0">Toutes tes places sont prises : range une plante (touche-la) pour en libérer une. Ton jardin gagne une place à chaque niveau.</p>` + haut;
    feuille(`${haut}<div class="bqgw"><div class="bqg" style="--c:3;--ch:168px">${h}</div></div>`, {
      t: "Boutique",
      g: 1,
      tb: [
        ["b", "Graines", `<svg viewBox="-60 -150 120 160" aria-hidden="true">${mini("laitue", 4).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`, ["#c8f7c0", "#2fae6e"], "jdgt", ong === "b"],
        ["r", "Ma réserve" + (s.r.length ? " · " + s.r.length : ""), '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M18 40h64l-6 42a6 6 0 0 1-6 5H30a6 6 0 0 1-6-5Z" fill="#c98a4a"/><path d="M18 40h64" stroke="#8a5428" stroke-width="5" stroke-linecap="round"/><path d="M30 40l12-18M70 40 58 22" stroke="#8a5428" stroke-width="5" stroke-linecap="round"/><path d="M36 52v22M50 52v22M64 52v22" stroke="#a86a34" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="30" r="7" fill="#5fd08a"/><circle cx="56" cy="28" r="6" fill="#ff8aa8"/></svg>', ["#ffe2b0", "#e09a4a"], "jdgt", ong === "r"],
      ],
    });
  }
  /* achat d'une graine : la même fenêtre que pour adopter un poisson, puis on la pose dans le sable */
  function achat(e) {
    const sp = ES[e], s = lire(), un = typeof UNL === "function" && UNL();
    if (!sp || (sp.g && sp.g !== gc)) return;
    if (sp.nv > niv(s.xp) && !un) return msg("Se débloque au niveau " + sp.nv + " du jardin.");
    const pr = prix(sp);
    if (!un && fl < pr) {
      const c = $(`.bqc[data-e="${e}"]`);
      c && (c.classList.remove("nope"), void c.offsetWidth, c.classList.add("nope"));
      return msg("Il te manque " + (pr - fl) + " bulles pour " + sp.n + ".");
    }
    if (window.JD && JD.ficheP) return JD.ficheP(e, "achat");
    const old = $("#jdachf");
    old && old.remove();
    const d = document.createElement("div");
    d.className = "sfr jdcf";
    d.id = "jdachf";
    d.dataset.v = e;
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.innerHTML = `<div class="glass sfc aqnm"><h2>${sp.n}</h2><div class="aqnp jdcfp">${mini(e, 4)}</div><p class="note">${sp.s} · ${fleurit(sp)}</p>${libre(s) > 0 ? "" : '<p class="note jdcfn">Toutes tes places sont prises : elle ira dans ta réserve.</p>'}<button class="btn" data-a="jdachok">Acheter · ${un ? 0 : pr} 🫧</button><button class="btn alt" data-a="jdachno">Annuler</button></div>`;
    d.addEventListener("click", (x) => x.target === d && d.remove());
    ($(".jdfs") || document.body).appendChild(d);
    const y = d.querySelector("[data-a=jdachok]");
    y && y.focus({ preventScroll: !0 });
  }
  const libre = (s) => nbPlaces(s) - G(s).p.length;
  function achatOk() {
    const d = $("#jdachf") || $("#aqnm.jdpf"), e = d && d.dataset.v, sp = e && ES[e];
    d && (d.id === "aqnm" && typeof aqNameClose === "function" ? aqNameClose() : d.remove());
    if (!sp) return;
    const pr = prix(sp), un = typeof UNL === "function" && UNL();
    if (!un && !spend(pr)) return msg("Il te manque quelques bulles.");
    const s = lire();
    s.r.push({ e, t: Date.now(), a: 0, b: Date.now() });
    s.c = s.c || {};
    s.c.p = s.c.p || {};
    s.c.p[e] = 1;
    ecrire(s);
    chip();
    try {
      sfx(740, 0.3);
    } catch (x) {}
    if (libre(s) <= 0) return fermer(), redessiner(), msg("✦ " + sp.n + " t’attend dans ta réserve.");
    choisir("@" + (s.r.length - 1), 1);
  }

  function fiche(i) {
    const s = lire(), x = G(s).p[i];
    if (!x) return;
    const sp = ES[x.e], t = Date.now(), et = etape(x, t), r = reste(x, t);
    const dots = ETN.map((nm, k) => `<li class="${k < et ? "ok" : k === et ? "on" : ""}"><i></i><span>${nm}</span></li>`).join("");
    const nr = nbRec(x, t);
    const info = et >= 4
      ? nr ? `Elle a ${nr} bulle${nr > 1 ? "s" : ""} de récolte pour toi.` : "Elle donne une bulle de récolte toutes les 4 h."
      : (et === 3 ? "Fleurie" : ETN[et + 1]) + " dans " + duree(r) + ". Elle pousse toute seule.";
    let ex = "", bt = "";
    HK.fiche.forEach((f) => {
      try {
        const r = f(s, x, i, t) || {};
        ex += r.info || "";
        bt += r.bt || "";
      } catch (e) {}
    });
    feuille(`<div class="jdfi"><div class="jdfa">${mini(x.e, Math.max(1, et), x.c)}</div><div><b class="jdfn">${ETN[et]}</b><small>${sp.s}</small></div></div><ol class="jdet">${dots}</ol><p class="jdinfo">${info}</p>${ex}<div class="jdbt">${bt}${nr ? `<button class="jdbtn" data-a="jdrec" data-v="${i}">Récolter</button>` : ""}<button class="jdbtn sec" data-a="jdrg" data-v="${i}">Ranger dans la réserve</button></div>`, { t: nomP(x) });
  }
  /* ---------- actions ---------- */
  function choisir(v, neuf) {
    const s = lire();
    if (nbPlaces(s) - G(s).p.length <= 0) return msg("Toutes tes places sont prises : range une plante d’abord.");
    if (v[0] === "@") {
      const i = +v.slice(1);
      if (!s.r[i]) return;
      mode = { e: s.r[i].e, r: i };
    } else {
      const sp = ES[v];
      if (!sp || (sp.g && sp.g !== gc)) return;
      if (sp.nv > niv(s.xp) && !(typeof UNL === "function" && UNL())) return;
      if (!(typeof UNL === "function" && UNL()) && fl < prix(sp)) return msg("Il te manque " + (prix(sp) - fl) + " bulles pour " + sp.n + ".");
      mode = { e: v, r: -1 };
    }
    fermer();
    redessiner();
    msg((neuf ? "✦ " + ES[mode.e].n + " est à toi ! " : "") + "Touche une place qui brille pour la planter.");
    const a = $(".jdann");
    a || $(".jdfs").insertAdjacentHTML("beforeend", `<button class="jdann" data-a="jdann">Annuler</button>`);
  }
  function planter(k) {
    k = +k;
    if (!mode) return;
    const s = lire(), Lg = G(s);
    if (!ORD.slice(0, nbPlaces(s)).includes(k) || Lg.p.some((x) => x.k === k)) return;
    let x;
    if (mode.r >= 0) {
      x = s.r.splice(mode.r, 1)[0];
      if (!x) return;
      /* une plante rangée garde son âge */
      x.t = Date.now() - (x.a || 0);
      delete x.a;
    } else {
      const sp = ES[mode.e];
      if (!spend(prix(sp))) return;
      x = { e: mode.e, t: Date.now() };
      s.xp += 5;
    }
    x.k = k;
    Lg.p.push(x);
    s.c = s.c || {};
    s.c.p = s.c.p || {};
    s.c.p[x.e] = 1;
    ecrire(s);
    mode = null;
    $(".jdann") && $(".jdann").remove();
    redessiner();
    chip();
    sfx(660, 0.18);
    msg(nomP(x) + " : c’est planté ! " + (etape(x) >= 4 ? "Déjà en fleur." : "Ça pousse tout seul."));
  }
  function ranger(i) {
    const s = lire(), x = G(s).p[+i];
    if (!x) return;
    G(s).p.splice(+i, 1);
    x.a = age(x);
    delete x.k;
    s.r.push(x);
    ecrire(s);
    fermer();
    redessiner();
    msg(nomP(x) + " est dans ta réserve. Replante-la quand tu veux, gratuitement.");
  }
  function recolter(i) {
    const s = lire(), t = Date.now();
    const L = i === "tout" ? G(s).p.map((x, k) => k) : [+i];
    let g = 0, n = 0;
    L.forEach((k) => {
      const x = G(s).p[k];
      if (!x) return;
      const c = nbRec(x, t);
      if (!c) return;
      g += c * gain(x);
      n += c;
      x.b = t;
    });
    if (!n) return msg(i === "tout" ? "Rien à récolter pour l’instant : les plantes fleuries donnent une bulle toutes les 4 h." : "Rien à récolter pour l’instant.");
    s.xp += 2 * n;
    ecrire(s);
    if (!(typeof UNL === "function" && UNL())) (fl += g), st.set("fl", fl);
    chip();
    try {
      sfx(520, 0.06);
      setTimeout(() => sfx(1046, 0.1), 50);
      setTimeout(() => sfx(1568, 0.12), 120);
      vib([10, 20, 15]);
    } catch (e) {}
    fermer();
    redessiner();
    msg("+" + g + " 🫧 récoltées");
  }
  /* floraison : +15 xp une fois par plante (compté à l'ouverture et à chaque redessin) */
  const _sc = scene;
  scene = function (s, t) {
    let ch = 0;
    G(s).p.forEach((x) => {
      if (!x.f && etape(x, t) >= 4) (x.f = 1), (s.xp += 15), ch++;
    });
    ch && ecrire(s);
    return _sc(s, t);
  };
  setTimeout(
    () =>
      Object.assign(act, {
        jdopen: jardinScreen,
        jdaq: () => {
          st.set("jd:on", 0);
          clearInterval(tick);
          aquaScreen();
        },
        jdpl: graines,
        jdgt: (v) => graines(v),
        jdach: achat,
        jdachok: achatOk,
        jdachno: () => {
          const d = $("#jdachf");
          d && d.remove();
        },
        jdlk: (e) => ES[e] && msg(ES[e].n + " se débloque au niveau " + ES[e].nv + " du jardin."),
        jdjl: jardins,
        jdjg: allerA,
        jdsd: choisir,
        jdsl: planter,
        jdp: (v) => (mode ? null : fiche(+v)),
        jdrg: ranger,
        jdrec: recolter,
        jdrecall: () => recolter("tout"),
        jdx: fermer,
        jdann: () => {
          mode = null;
          $(".jdann") && $(".jdann").remove();
          redessiner();
          msg("");
        },
      }),
    0,
  );
  /* fermer la feuille en touchant le voile */
  document.addEventListener("click", (e) => {
    const f = e.target.closest && e.target.closest("#jdsh");
    f && e.target === f && fermer();
  });
  /* ---------- Bassin : le jardin a son bouton ; les anciens onglets « Jardin » disparaissent ---------- */
  /* bouton à lui, sous le bouton Inventaire de l'aquarium (pas dans les onglets des aquariums) */
  const BTN =
    '<button class="aqrb jdgo" data-a="jdopen" aria-label="Ouvrir le jardin"><span class="aqri"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M12 15c0-3-2.5-5.5-6-5.5 0 3 2.5 5.5 6 5.5z"/></svg><i class="jdbeta">Bêta</i></span><b>Jardin</b></button>';
  const _as = aquaScreen;
  aquaScreen = function () {
    const m = st.get("aq:md", "a");
    if (m === "g" || m === "g2") st.set("aq:md", "a");
    /* le Bassin rouvre le jardin si on l'a quitté depuis le jardin */
    if (st.get("jd:on", 0)) return jardinScreen();
    const r = _as.apply(this, arguments);
    try {
      const fs = $(".aqfs");
      fs && !fs.querySelector(".jdgo") && fs.insertAdjacentHTML("beforeend", BTN);
    } catch (e) {}
    return r;
  };
  window.JD = { rond, BUL, LOCK, artP, vignettesJ, G, JARD, JI, gc: () => gc, VAR, palette, nomP, age, reste, nbRec, lire, ecrire, niv, etape, nbPlaces, ESP, ES, PAL, PL, HT, ETN, mini, feuille, fermer, redessiner, nuit, duree, HK, ouvrir: () => jardinScreen() };
  window.jardinScreen = jardinScreen;
})();
