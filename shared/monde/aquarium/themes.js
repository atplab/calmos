/* Thèmes des aquariums (refonte étape 4, partie 3) : chaque aquarium a un thème fixe et unique.
   - AQTHEMES[mode] = { id du thème (WATER / PAL / AQFOND), places de poissons f et de décors d, musique mu }
     Tailles des bassins : vue.js (TAILLES). Décor de fond : fonds-3d.js (Lagon) et fonds-themes.js (les autres).
     Lumière, particules et particularités 3D (fontaine, halos, bancs, poussière d'étoile) : PAL de scene-3d.js.
   - aqThemeW() : thème de l'aquarium ouvert ; l'ambiance de Noël remplace le Lagon seulement en mode Noël de l'app.
   - Harmonie du thème : chaque décor du thème posé dans son aquarium = +1 % de bulles, jusqu'à +20 % (aqHarm).
   - Sakura garde l'identifiant de l'ancien Jardin zen (zen, mode c), partout dans le code et les sauvegardes. */
(() => {
  if (typeof aqRead !== "function" || typeof WATER === "undefined") return;
  const TH = {
    a: { id: "lagon", n: "Lagon", f: 10, d: 30, mu: { E: 0.3, tr: 0 } },
    b: { id: "atlantide", n: "Atlantide", f: 12, d: 38, mu: { E: 0.34, tr: -3 } },
    c: { id: "zen", n: "Sakura", f: 13, d: 45, mu: { E: 0.4, tr: 2, pent: 1 } },
    d: { id: "abysses", n: "Grotte abyssale", f: 15, d: 52, mu: { E: 0.46, tr: -7 } },
    e: { id: "recif", n: "Grand récif", f: 16, d: 60, mu: { E: 0.27, tr: 4 } },
    f: { id: "etoiles", n: "Aquarium des étoiles", f: 18, d: 75, mu: { E: 0.37, tr: 7, pent: 1 } },
    h: { id: "mangrove", n: "Mangrove", f: 19, d: 82, mu: { E: 0.4, tr: 2, pent: 1 } },
    po: { id: "polaire", n: "Aquarium polaire", f: 12, d: 40, mu: { E: 0.33, tr: 5 } },
  };
  /* décors de chaque thème (harmonie) ; un décor n'appartient qu'à un thème. Décors des niveaux 1–50 et des paliers :
     niveaux-xp.js. La Mangrove n'a pas encore de décors à elle (paliers 61 et suivants). */
  const HARM = {
    lagon: ["algues", "rocher", "coquillage", "bulleur", "herbier", "benitier", "oursins", "cocotier", "pirogue", "varech", "masque", "paillote", "phare"],
    atlantide: ["arche", "lucioles", "statue", "epave", "ruines", "ancre", "coffre", "chateau", "amphores", "mosaique"],
    zen: ["lanterne", "lampions", "pontonpeche", "portique", "bambous", "lotus", "cairn", "ratisse", "pagode", "grenouille", "cerisier", "bascule", "koinobori", "the"],
    abysses: ["meduse", "roseaulum", "coffremarais", "cheminee", "tubicoles", "champis", "eponge", "cristaux", "plumes", "ammonite", "geode", "phospho", "bathysphere", "fossile"],
    recif: ["corail", "etoile", "grotterec", "gorgone", "cerveau", "acropora", "tubes", "mous", "patate", "herbtortue", "bouee", "panneau", "lavage", "repaire", "hydravion", "ronde", "immeuble", "baleine"],
    etoiles: ["fusee", "meteorite", "luneglace", "reverbere", "telescope", "tournelunes", "soucoupe", "cratere", "rover", "planetaire", "banc", "serre", "etoiletombee", "puits", "satellite", "balancoire", "cadran", "planetepot", "observatoire", "cerfvolant", "arbretoiles", "barque", "grandeourse"],
    mangrove: [],
    polaire: ["pglace", "psapin", "pgrotte", "bonhomme", "igloo", "glace", "cristal", "patinoire"],
  };
  WATER.push(
    { id: "atlantide", n: "Atlantide", p: 0, c1: "#52b4bd", c2: "#0f4760", th: 1 },
    { id: "zen", n: "Sakura", p: 0, c1: "#f6cfd0", c2: "#8fbfb6", th: 1 },
    { id: "abysses", n: "Grotte abyssale", p: 0, c1: "#25508c", c2: "#030a20", th: 1 },
    { id: "recif", n: "Grand récif", p: 0, c1: "#43d2ec", c2: "#0a5e94", th: 1 },
    { id: "etoiles", n: "Aquarium des étoiles", p: 0, c1: "#5b47b2", c2: "#0a0630", sd: "Poussière d’étoile", th: 1 },
    { id: "mangrove", n: "Mangrove", p: 0, c1: "#d9764f", c2: "#5a3050", th: 1 },
  );
  /* eau de l'aquarium Polaire : plus profonde que l'ancien fond nordique (calques 2D et 3D accordés) */
  Object.assign(WATER.find((w) => w.id === "polaire") || {}, { c1: "#68b4e2", c2: "#154c80" });
  const dedans = () => !!(document.querySelector(".aqfs") || window.__aqin);
  const mode = () => (dedans() && typeof window.AQMD === "function" ? AQMD() : "a");
  const th = () => TH[mode()] || TH.a;
  window.AQTHEMES = TH;
  window.AQHARM = HARM;
  /* rangement de la boutique et de l'inventaire seulement (demandé, déc. 2026) : plantes, coraux et patinoire comptent
     toujours pour l'harmonie ci-dessus, mais vont dans l'onglet Trouvailles. Ainsi chaque niveau de 1 à 50 a un décor du thème
     et un autre (le niveau 9 en a deux du thème).
     Demandé le 22 déc. 2026 : algues ondulantes dans Décorations, masque et tuba dans Trouvailles. */
  window.AQHORS = [
    "masque", "herbier", "varech", "bambous", "lotus", "cerisier", "champis", "patinoire", "corail", "gorgone",
    "cerveau", "acropora", "tubes", "plumes", "mous", "patate", "herbtortue",
  ];
  /* filtre « Plantes et coraux » de l'onglet Trouvailles ; tous les autres décors de l'onglet sont des « Objets » */
  window.AQPLANTES = AQHORS.filter((i) => "patinoire" !== i && "masque" !== i).concat("olivier", "colonne", "papyrus", "erable", "glycine", "lanternefleur", "fougerelune");
  window.AQCAP = () => th();
  window.aqThemeW = () => (mode() === "a" && typeof xOnS === "function" && xOnS() ? "noel" : th().id);

  /* ---------- harmonie du thème ---------- */
  window.aqDecoIci = (id) => HARM[th().id].includes(String(id).split("#")[0]);
  window.aqHarm = (e) => {
    if (!e || !e.d) return 0;
    const L = HARM[th().id];
    let n = 0;
    L.forEach((id) => {
      e.d[id] === 1 && n++;
      n += (e.dc && e.dc[id]) || 0;
    });
    return Math.min(20, n);
  };
  /* message doux quand on pose un décor du thème */
  setTimeout(() => {
    if (typeof act !== "object" || !act.aqdt) return;
    const _dt = act.aqdt;
    act.aqdt = function (v) {
      const h0 = aqHarm(aqRead()), r = _dt.apply(this, arguments), h1 = aqHarm(aqRead());
      h1 > h0 && setTimeout(() => ((mt = "m-aq"), msg("✦ Harmonie du thème : +" + h1 + " % de bulles dans cet aquarium.")), 30);
      return r;
    };
  }, 0);

  /* ---------- musique propre à chaque thème (tempo, tonalité, gamme) ---------- */
  const mf0 = (n) => 440 * Math.pow(2, (n - 69) / 12),
    PENT = [0, 0, 2, 2, 4, 4, 7, 7, 7, 9, 9, 12];
  function musique() {
    if (typeof aqMu !== "object") return;
    const m = th().mu;
    aqMu.E = m.E;
    aqMu.mf = (n) => {
      if (m.pent && n >= 70) n = n - (n % 12) + PENT[n % 12];
      return mf0(n + m.tr);
    };
  }

  const css = document.createElement("style");
  css.textContent = `.aqth{color:#ffe7a6;font-weight:600}
.ivs .ivh b{color:#ffe7a6}`;
  document.head.appendChild(css);

  /* ---------- branchements ---------- */
  /* onglets : l'aquarium ouvert reste visible dans la barre (elle défile si elle déborde) */
  const montrer = () =>
    requestAnimationFrame(() => {
      const b = document.querySelector('.aqvg [aria-selected="true"]'), w = b && b.parentElement;
      w && w.scrollWidth > w.clientWidth && (w.scrollLeft = b.offsetLeft - (w.clientWidth - b.offsetWidth) / 2);
    });
  const _as = aquaScreen;
  aquaScreen = function () {
    const r = _as.apply(this, arguments);
    musique();
    montrer();
    return r;
  };
  const _ar = aquaRefresh;
  aquaRefresh = function () {
    const r = _ar.apply(this, arguments);
    musique();
    montrer();
    return r;
  };
})();
