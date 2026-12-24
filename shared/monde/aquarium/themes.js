/* Thèmes des aquariums (refonte étape 4, partie 3) : chaque aquarium a un thème fixe et unique.
   - AQTHEMES[mode] = { id du thème (WATER / PAL / AQFOND), places de poissons f et de décors d, musique mu }
     Tailles des bassins : vue.js (TAILLES). Décor de fond : fonds-3d.js (Lagon) et fonds-themes.js (les autres).
     Lumière, particules et particularités 3D (arche, halos, bancs, poussière d'étoile) : PAL de scene-3d.js.
   - aqThemeW() : thème de l'aquarium ouvert ; l'ambiance de Noël remplace le Lagon seulement en mode Noël de l'app.
   - Harmonie du thème : chaque décor du thème posé dans son aquarium = +1 % de bulles, jusqu'à +20 % (aqHarm).
   - Particularités en 2D (calque du bassin, derrière les décors) : pont de bois, nénuphars, lanternes et pluie douce
     du Jardin zen. */
(() => {
  if (typeof aqRead !== "function" || typeof WATER === "undefined") return;
  const TH = {
    a: { id: "lagon", n: "Lagon", f: 10, d: 30, mu: { E: 0.3, tr: 0 } },
    b: { id: "atlantide", n: "Atlantide", f: 12, d: 38, mu: { E: 0.34, tr: -3 } },
    c: { id: "zen", n: "Jardin zen", f: 13, d: 45, mu: { E: 0.4, tr: 2, pent: 1 } },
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
    { id: "zen", n: "Jardin zen", p: 0, c1: "#86d0b2", c2: "#1d5e55", th: 1 },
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

  /* ---------- Jardin zen : pont de bois, nénuphars et lanternes à la surface, pluie douce ---------- */
  const R = (a) => () => ((a = (a * 16807) % 2147483647) / 2147483647);
  function zenHTML() {
    const [sx, sy] = window.AQVUE ? AQVUE.taille() : [1, 1], r = R(7), hb = 9 / sy;
    let p = "";
    for (let i = 0; i < 16; i++) {
      const x = ((i * 6.3 + r() * 5) % 100).toFixed(1), s = (0.7 + r() * 0.6).toFixed(2), d = (3.2 + r() * 2.4).toFixed(1);
      p += `<i style="left:${x}%;--s:${s};--d:${d}s;--dl:${(-r() * 6).toFixed(1)}s"></i>`;
    }
    let n = "";
    [[6, 1.1, 0.4], [14, 0.8, 2.6], [31, 1.3, 1.2], [63, 0.9, 5.1], [90, 1.15, 3.4], [97, 0.75, 0.9]].forEach(([x, s, a]) => {
      n += `<svg class="aqzn" style="left:${x}%;--s:${s};--a:${a}rad" viewBox="0 0 60 20"><ellipse cx="30" cy="9" rx="28" ry="7" fill="#2f5e3c" opacity=".8"/><path d="M30 9 L58 6 A28 7 0 0 1 56 12Z" fill="#7cb08a" opacity=".55"/><ellipse cx="22" cy="7.5" rx="12" ry="2.4" fill="#a6d8a4" opacity=".35"/></svg>`;
    });
    /* pont : tablier vu de dessous, poteaux qui descendent dans l'eau, lanternes au-dessus des poteaux */
    const pont = `<svg class="aqzp" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="aqzpB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4e37"/><stop offset="1" stop-color="#6b4e37" stop-opacity="0"/></linearGradient><radialGradient id="aqzpL"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".8"/><stop offset=".35" stop-color="#ffc878" stop-opacity=".3"/><stop offset="1" stop-color="#ffc878" stop-opacity="0"/></radialGradient></defs>${[40, 140, 260, 360]
      .map((x) => `<rect x="${x - 7}" y="18" width="14" height="282" fill="url(#aqzpB)"/><rect x="${x - 7}" y="18" width="4" height="200" fill="#a88566" opacity=".35"/>`)
      .join("")}<path d="M0 26 Q200 -4 400 26 L400 40 Q200 10 0 40Z" fill="#5a412e"/><path d="M0 26 Q200 -4 400 26" stroke="#c49a72" stroke-width="3" fill="none" opacity=".6"/>${[...Array(20)]
      .map((_, k) => `<path d="M${k * 20 + 4} ${30 - Math.sin((k / 19) * Math.PI) * 15} v8" stroke="#2e2118" stroke-width="2" opacity=".55"/>`)
      .join("")}${[40, 140, 260, 360].map((x) => `<circle cx="${x}" cy="12" r="46" fill="url(#aqzpL)"/>`).join("")}</svg>`;
    return `<div class="aqzen" aria-hidden="true" style="--hb:${hb.toFixed(2)}%;--zy:${(100 / sy).toFixed(2)}%"><div class="aqzpl">${pont}</div>${n}<div class="aqzr">${p}</div></div>`;
  }
  const _th = tankHTML;
  tankHTML = function (e) {
    const h = _th.apply(this, arguments);
    if (!dedans() || mode() !== "c") return h;
    return h.replace(/(<div[^>]*id="tank"[^>]*>)/, "$1" + zenHTML());
  };
  const css = document.createElement("style");
  css.textContent = `.aqzen{position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden}
.aqzen .aqzpl{position:absolute;left:52%;width:30%;top:0;height:calc(var(--zy) * .55)}
.aqzen .aqzp{width:100%;height:100%;display:block;opacity:.85}
.aqzen .aqzn{position:absolute;top:calc(var(--hb) * .05);width:calc(9% * var(--s));transform:rotate(var(--a)) scaleY(.55);opacity:.85;filter:blur(.3px)}
.aqzen .aqzr{position:absolute;left:0;right:0;top:0;height:var(--hb)}
.aqzen .aqzr i{position:absolute;top:35%;width:calc(34px * var(--s));height:calc(9px * var(--s));margin-left:calc(-17px * var(--s));border-radius:50%;border:1.5px solid rgba(235,255,245,.55);opacity:0;animation:aqzR var(--d) ease-out infinite;animation-delay:var(--dl)}
@keyframes aqzR{0%{transform:scale(.1);opacity:0}12%{opacity:.75}100%{transform:scale(1.6);opacity:0}}
body.calm .aqzen .aqzr i{animation:none;opacity:.25;transform:scale(1)}
.aqth{color:#ffe7a6;font-weight:600}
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
