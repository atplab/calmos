/* Variantes d'un même module de musique (ex. Galacfish normal / combat) : la 1re clé gère l'arrêt, les autres choisissent la variante. */
const plVar = (keys, set, sel) =>
  keys.map((k) => () => (on) => {
    try {
      const g = PLK && !PLPA && keys.includes(PLK) ? PLK : null;
      if (k === keys[0]) {
        if (g && g !== k) return;
        (sel(null), set(on));
      } else on && (sel(k), set(!0));
    } catch (e) {}
  });
const plGf = plVar(
    ["galac", "galacb"],
    (b) => "function" == typeof gfMus && gfMus(b),
    (k) => {
      "object" == typeof gfMu &&
        (k ? ((gfMu.I = 1), (gfMu.__pb = 1)) : gfMu.__pb && ((gfMu.__pb = 0), (gfMu.I = 0)));
    },
  ),
  plFg = plVar(
    ["planetes", "fgeau", "fgorb"],
    (b) => "function" == typeof fgMus && fgMus(b),
    (k) => {
      "object" == typeof fgMu && (fgMu.fm = { fgeau: "e", fgorb: "o" }[k] || 0);
    },
  ),
  plFn = (n) => () => (on) => {
    const f = window[n];
    "function" == typeof f && f(on);
  };
const PLT = [
  ["pr0", "Prologue", "Le voyage de Zeni", () => stMus(0), "#ffd9a0", "#5a3a8a"],
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => [
    "pr" + k,
    "Chapitre " + k,
    "Le voyage de Zeni",
    () => stMus(k),
    ["#9fd8ff", "#ffc9a0", "#c9b0ff", "#a0e8c0", "#ffb0c8", "#ffe28a"][k % 6],
    ["#2a3f8a", "#6a3a5a", "#3a2a7a", "#1f5a5a", "#7a2a5a", "#5a4a1a"][k % 6],
  ]),
  ["brick", "Rue du givre", "Casse-briques", plFn("kbMus"), "#c8adff", "#3f3a8f"],
  ["recif", "Le récif gourmand", "Récif appétissant", plFn("zrMus"), "#7fe0c8", "#1f4f7a"],
  ["garde", "Vagues en garde", "Attaque marine", plFn("zgMus"), "#8fc8ff", "#22306a"],
  ["crabes", "Pinces et pirouettes", "Crabes farceurs", plFn("zcMus"), "#ffb08a", "#6a2a3a"],
  ["bulles", "Pluie de bulles", "Bulles", plFn("bzMus"), "#b8e8ff", "#3a4fa0"],
  ["galac", "Galaxie des profondeurs", "Galacfish", plGf[0], "#9ab8ff", "#1a1f5a"],
  ["galacb", "Le grand combat", "Galacfish · Combat", plGf[1], "#ff9a9a", "#3a1a4a"],
  ["planetes", "Bocal de lumière", "Fusion à gogo · Fruits", plFg[0], "#ffb38a", "#4a2f70"],
  ["fgeau", "Lumières sous l’eau", "Fusion à gogo · Sous l’eau", plFg[1], "#8ae0e8", "#1f3f7a"],
  ["fgorb", "Orbite enchantée", "Fusion à gogo · Planètes", plFg[2], "#d9b8ff", "#2a1f5a"],
  ["tetris", "Blocs de glace", "Tèconta", () => ttMus, "#8fd8ff", "#3d4fa0"],
  ["g2048", "Les cloches qui doublent", "2048", () => g2Mus, "#ffd9a0", "#7a4a2a"],
  ["blocs", "Le jardin de bois", "Enligne-bloc", () => bxMus, "#c8e6b0", "#3a5a2a"],
  ["scrabble", "Les lettres du soir", "Motuiles", () => mtMus, "#e9d3a1", "#5a3a1a"],
  ["chess", "La clairière", "Échecs", () => ecMus, "#7fb88a", "#2b5f45"],
  ["draughts", "Le damier du soir", "Dames", () => dmMus, "#d9a066", "#5a3320"],
  ["hoho", "Table de velours", "HoHo", () => unMus, "#2a9d68", "#0d3b29"],
  ["solitaire", "Patience au coin du feu", "Solitaire", plFn("soMus"), "#ffd08a", "#5a2a1a"],
  ["carcache", "Cartes cachées", "Carcaché", plFn("ccMus"), "#ffb0d0", "#4a1f5a"],
  ["airhockey", "Glisse sur la glace", "Air hockey", () => ahMus, "#bfe8ff", "#3a5aa8"],
  ["quiz", "Swing de la Grande Bulle", "Quiz", plFn("qzMus"), "#8fd6d0", "#2f7f87"],
  ["billard", "Feutre vert", "Billard", plFn("blMus"), "#8ad8a0", "#1f4a3a"],
  [
    "cuisine",
    "Cuisine et pêche",
    "Cuisine · Pêche",
    () => (on) => {
      const p = !(PLK && !PLPA) && !document.hidden && "peche" === cur,
        nu = p && "object" == typeof mnMu && mnMu.veut(),
        lc = p && "object" == typeof lcMu && lcMu.veut(),
        ce = p && "object" == typeof ceMu && ceMu.veut();
      "object" == typeof mnMu && mnMu.set(nu);
      "object" == typeof lcMu && lcMu.set(lc);
      "object" == typeof ceMu && ceMu.set(ce);
      "function" == typeof kzMus && kzMus(on || (p && !nu && !lc && !ce));
    },
    "#ffd9a0",
    "#2a5a7a",
  ],
  ["m3", "Marée d’étoiles", "Aqua-match", () => m3Mus, "#3fc0cc", "#0e4f78"],
  ["colorie", "Pinceaux d’hiver", "Coloriage", () => cbMus, "#ffb36b", "#a23d8a"],
  ["canal", "Les eaux calmes", "Bouchons au ponton", plFn("cnlMus"), "#9fd8d0", "#2b6a7a"],
  ["ricochets", "Pierres sur l’eau", "Ricochets", plFn("rcMus"), "#a8d8f0", "#2a4a6a"],
  ["tuyaux", "Ça coule de source", "Pose les tuyaux", plFn("tuyMus"), "#5fd3e4", "#1d6f96"],
  ["familles", "D’un bocal à l’autre", "Réunis les familles", plFn("fmyMus"), "#8fd0ff", "#2f6fb0"],
  ["voisins", "Côte à côte", "Bons voisins", plFn("vsnMus"), "#8ff0d8", "#1c6f93"],
  ["cherche", "Jardin sous la neige", "Regarde bien", () => chMus, "#9ad98a", "#2b6a4a"],
  ["sudoku", "Chiffres au calme", "Sudoku", () => lfMus, "#9a86e8", "#2a1f66"],
  ["flow", "Fils de lumière", "Fils de couleur", () => fiMus, "#ff8fb8", "#5a3a9a"],
  ["base", "Calme d’origine", "Musique de fond de l’application", () => () => {}, "#a99cf0", "#5458AB"],
];
/* Playlists du lecteur : [id, nom, clés des musiques, couleur 1, couleur 2]. Ajouter une musique : sa clé dans PLT et dans une playlist. */
const PLG = [
  ["detente", "Détente", ["m3", "colorie", "cherche", "sudoku", "flow", "canal", "ricochets", "tuyaux", "familles", "voisins"], "#9ad98a", "#2a1f66"],
  ["zeni", "Le voyage de Zeni", PLT.filter((t) => /^pr\d+$/.test(t[0])).map((t) => t[0]), "#ffd9a0", "#5a3a8a"],
  ["arcade", "Arcade", ["brick", "recif", "garde", "crabes", "bulles"], "#c8adff", "#2a1f6a"],
  ["galac", "Galacfish", ["galac", "galacb"], "#9ab8ff", "#1a1f5a"],
  ["fusion", "Fusion à gogo", ["planetes", "fgeau", "fgorb"], "#ffb38a", "#4a2f70"],
  ["blocs", "Jeux de blocs", ["tetris", "g2048", "blocs"], "#8fd8ff", "#3d4fa0"],
  ["societe", "Jeux de société", ["scrabble", "chess", "draughts"], "#e9d3a1", "#5a3a1a"],
  ["cartes", "Jeux de cartes", ["hoho", "solitaire", "carcache"], "#2a9d68", "#0d3b29"],
  ["salle", "Salle de jeux", ["airhockey", "billard"], "#bfe8ff", "#1f4a3a"],
  ["cuisine", "Cuisine et pêche", ["cuisine"], "#ffd9a0", "#2a5a7a"],
  ["calmos", "Calmos", ["base"], "#a99cf0", "#5458AB"],
];
let PLQ = null;
let PLV = null;
let PLGA = 0;
let PLSH = 0;
/* Enchaînement : seulement si lancé depuis le bouton de la playlist ou l'aléatoire ; musique suivante après 3 min */
let PLAU = 0;
const PLDU = 180;
setInterval(() => {
  try {
    PLAU && PLK && !PLPA && plEl() >= PLDU && act.plnx(1);
  } catch (e) {}
}, 2e3);
const plG = (id) => {
  if ("fav" === id) {
    const f = plFav();
    return ["fav", "Favoris", PLT.filter((t) => f.includes(t[0])).map((t) => t[0]), "#ffe28a", "#7a4a2a"];
  }
  return PLG.find((g) => g[0] === id) || null;
};
const plOf = (k) => (PLG.find((g) => g[2].includes(k)) || PLG[0])[0];
const plNm = (t) => {
  const m = /^pr(\d+)$/.exec(t[0]);
  try {
    if (m && +m[1] && "undefined" != typeof CHP && CHP[+m[1] - 1]) return "Chapitre " + m[1] + " · " + CHP[+m[1] - 1].t;
  } catch (e) {}
  return t[1];
};
let PLC = 0;
let PLT0 = 0;
let PLE = 0;
let PLI = 0;
const PLAR = {
  tuyaux:
    '<g fill="none" stroke-linecap="round"><path d="M26-6v44q0 16 16 16h16q16 0 16 16v40" stroke="#fff" stroke-width="22" opacity=".92"/><path d="M26-6v44q0 16 16 16h16q16 0 16 16v40" stroke="#5fd3e4" stroke-width="13"/><path d="M14 22h24M62 82h24" stroke="#ff9d84" stroke-width="7"/></g><ellipse cx="50" cy="54" rx="9" ry="5.5" fill="#ffd18a"/><path d="M42 54l-7-5v10z" fill="#ffd18a"/><circle cx="54" cy="52.6" r="1.3" fill="#22283a"/><g fill="none" stroke="#fff" stroke-width="2"><circle cx="78" cy="26" r="5"/><circle cx="66" cy="14" r="3"/></g>',
  familles:
    '<path d="M27 34Q50-2 73 34" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round" opacity=".7"/><ellipse cx="50" cy="17" rx="9" ry="5.5" fill="#ffd18a"/><path d="M42 17l-7-5v10z" fill="#ffd18a"/><circle cx="54" cy="15.6" r="1.3" fill="#22283a"/><g fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="3" stroke-linejoin="round"><path d="M15 44h24q9 9 9 21 0 21-21 21T6 65q0-12 9-21z"/><path d="M61 44h24q9 9 9 21 0 21-21 21T52 65q0-12 9-21z"/></g><ellipse cx="26" cy="70" rx="9" ry="5.5" fill="#ffd18a"/><path d="M18 70l-7-5v10z" fill="#ffd18a"/><circle cx="30" cy="68.6" r="1.3" fill="#22283a"/><ellipse cx="72" cy="60" rx="9" ry="5.5" fill="#ff9d84"/><path d="M80 60l7-5v10z" fill="#ff9d84"/><circle cx="68" cy="58.6" r="1.3" fill="#22283a"/><ellipse cx="74" cy="75" rx="9" ry="5.5" fill="#ff9d84"/><path d="M82 75l7-5v10z" fill="#ff9d84"/><circle cx="70" cy="73.6" r="1.3" fill="#22283a"/>',
  voisins:
    '<path d="M50 30c-15-10-10-20-4.3-19 2.7.5 4.3 3.4 4.3 3.4s1.6-2.9 4.3-3.4c5.7-1 10.7 9-4.3 19z" fill="#ff8fa6"/><ellipse cx="28" cy="54" rx="14.4" ry="8.8" fill="#ffd18a"/><path d="M15.2 54l-11.2-8v16z" fill="#ffd18a"/><circle cx="34.4" cy="51.76" r="2.08" fill="#22283a"/><ellipse cx="72" cy="54" rx="14.4" ry="8.8" fill="#8fe3ff"/><path d="M84.8 54l11.2-8v16z" fill="#8fe3ff"/><circle cx="65.6" cy="51.76" r="2.08" fill="#22283a"/><path d="M12 100q-8-12 0-22t0-18M88 100q8-12 0-22t0-16M22 100q5-8 0-14" stroke="#7fe0a8" stroke-width="4" fill="none" stroke-linecap="round"/>',
  ricochets:
    '<path d="M0 66q25-6 50 0t50 0v34H0z" fill="#fff" opacity=".16"/><g fill="none" stroke="#fff" stroke-linecap="round"><ellipse cx="30" cy="70" rx="12" ry="3" stroke-width="2.5" opacity=".75"/><ellipse cx="54" cy="64" rx="9" ry="2.4" stroke-width="2.2" opacity=".6"/><ellipse cx="72" cy="60" rx="6" ry="1.8" stroke-width="2" opacity=".45"/><path d="M18 52q8-14 14 2q9-12 14 0q8-9 12 0" stroke-width="2.5" stroke-dasharray="3 5" opacity=".7"/></g><ellipse cx="82" cy="52" rx="8" ry="4" fill="#e9e2d6" transform="rotate(-12 82 52)"/><circle cx="76" cy="22" r="7" fill="#ffe9a8" opacity=".9"/>',
  recif:
    '<ellipse cx="46" cy="52" rx="22" ry="14" fill="#ffd18a"/><path d="M66 52l16-12v24z" fill="#ffd18a"/><circle cx="36" cy="48" r="3" fill="#22283a"/><path d="M8 92q8-22 4-40M20 92q6-14 2-26M84 92q-6-18 0-30" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>',
  garde:
    '<path d="M50 18v52M38 28h24M30 58q4 18 20 18t20-18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="50" cy="18" r="6" fill="none" stroke="#fff" stroke-width="4"/><path d="M0 86q12-8 25 0t25 0 25 0 25 0v14H0z" fill="#fff" opacity=".3"/>',
  crabes:
    '<ellipse cx="50" cy="60" rx="24" ry="15" fill="#ff7a6b"/><path d="M26 54q-14-6-12-22 8 2 10 10M74 54q14-6 12-22-8 2-10 10" stroke="#ff7a6b" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="42" cy="44" r="4" fill="#fff"/><circle cx="58" cy="44" r="4" fill="#fff"/><path d="M30 72l-10 10M70 72l10 10M40 75l-4 12M60 75l4 12" stroke="#ff7a6b" stroke-width="4" stroke-linecap="round"/>',
  bulles:
    '<g fill="#fff" fill-opacity=".2" stroke="#fff" stroke-width="2.5"><circle cx="40" cy="58" r="20"/><circle cx="68" cy="34" r="12"/><circle cx="72" cy="72" r="8"/><circle cx="26" cy="24" r="6"/></g><path d="M30 50q4-8 12-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
  galac:
    '<circle cx="64" cy="34" r="14" fill="#ffd18a"/><path d="M44 36q20-10 40-2" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><path d="M18 70q16-14 34 0-18 14-34 0z" fill="#8ad0ff"/><path d="M52 70l12-9v18z" fill="#8ad0ff"/><g fill="#fff"><circle cx="20" cy="22" r="2"/><circle cx="84" cy="70" r="2.4"/><circle cx="40" cy="14" r="1.6"/></g>',
  solitaire:
    '<rect x="22" y="24" width="34" height="48" rx="5" fill="#fff" transform="rotate(-10 39 48)"/><rect x="44" y="28" width="34" height="48" rx="5" fill="#fff"/><path d="M61 44l-7 9 7 9 7-9z" fill="#e5464f"/>',
  carcache:
    '<rect x="30" y="22" width="40" height="56" rx="6" fill="#fff" opacity=".9"/><rect x="36" y="28" width="28" height="44" rx="4" fill="none" stroke="#a23d8a" stroke-width="2.5"/><text x="50" y="58" font-size="22" font-family="Georgia,serif" text-anchor="middle" fill="#a23d8a">?</text>',
  billard:
    '<circle cx="50" cy="52" r="26" fill="#14161f"/><circle cx="50" cy="52" r="11" fill="#fff"/><text x="50" y="57" font-size="14" font-family="Georgia,serif" text-anchor="middle" fill="#14161f">8</text><circle cx="40" cy="40" r="5" fill="#fff" opacity=".25"/>',
  cuisine:
    '<path d="M24 50h52v8q0 22-26 22T24 58z" fill="#fff" opacity=".92"/><path d="M76 54h12" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M38 40q-6-8 0-16M50 40q-6-8 0-16M62 40q-6-8 0-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>',
  draughts:
    '<g fill="#fff" opacity=".18"><rect x="14" y="14" width="18" height="18"/><rect x="50" y="14" width="18" height="18"/><rect x="32" y="32" width="18" height="18"/><rect x="68" y="32" width="18" height="18"/><rect x="14" y="50" width="18" height="18"/><rect x="50" y="50" width="18" height="18"/><rect x="32" y="68" width="18" height="18"/><rect x="68" y="68" width="18" height="18"/></g><circle cx="41" cy="58" r="15" fill="#2a1a12"/><circle cx="41" cy="58" r="9" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/><circle cx="62" cy="42" r="15" fill="#fff"/><circle cx="62" cy="42" r="9" fill="none" stroke="#5a3320" stroke-opacity=".4" stroke-width="2"/>',
  scrabble:
    '<g font-family="Georgia,serif" font-size="22" text-anchor="middle" fill="#5a3a1a"><rect x="14" y="38" width="22" height="24" rx="3" fill="#fff"/><text x="25" y="57">M</text><rect x="39" y="38" width="22" height="24" rx="3" fill="#fff"/><text x="50" y="57">O</text><rect x="64" y="38" width="22" height="24" rx="3" fill="#fff"/><text x="75" y="57">T</text></g>',
  g2048:
    '<g font-family="Nunito Sans,sans-serif" font-weight="700" text-anchor="middle"><rect x="16" y="16" width="32" height="32" rx="6" fill="#fff" opacity=".9"/><text x="32" y="38" font-size="16" fill="#7a4a2a">2</text><rect x="52" y="16" width="32" height="32" rx="6" fill="#ffd18a"/><text x="68" y="38" font-size="16" fill="#7a4a2a">4</text><rect x="16" y="52" width="68" height="32" rx="6" fill="#ff9a5a"/><text x="50" y="74" font-size="18" fill="#fff">2048</text></g>',
  blocs:
    '<g fill="#fff"><rect x="16" y="58" width="22" height="22" rx="4" opacity=".9"/><rect x="40" y="58" width="22" height="22" rx="4" opacity=".9"/><rect x="64" y="58" width="22" height="22" rx="4" opacity=".9"/><rect x="40" y="34" width="22" height="22" rx="4" opacity=".6"/><rect x="40" y="10" width="22" height="22" rx="4" opacity=".35"/></g>',
};
function plArt(e) {
  const t = PLT.find((t) => t[0] === e),
    a = "pa" + e,
    k = { galacb: "galac", fgeau: "planetes", fgorb: "planetes" }[e] || e;
  let s = "";
  return (
    (s = PLAR[k]
      ? PLAR[k] + ("galacb" === e ? '<path d="M70 70l8-14 4 10 8-4-6 14z" fill="#ffe9a8"/>' : "")
      : /^pr\d+$/.test(e)
      ? '<path d="M50 30q-16-8-32-4v46q16-4 32 4 16-8 32-4V26q-16-4-32 4z" fill="#fff" opacity=".9"/><path d="M50 30v46" stroke="#5a3a8a" stroke-width="2" opacity=".5"/><circle cx="72" cy="20" r="4" fill="#ffe9a8"/><circle cx="24" cy="16" r="2.4" fill="#fff"/>'
      : "base" === e
        ? '<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M12 38q19-14 38 0t38 0"/><path d="M12 54q19-14 38 0t38 0" opacity=".7"/><path d="M12 70q19-14 38 0t38 0" opacity=".5"/></g><circle cx="50" cy="22" r="7" fill="#ffe9a8"/>'
        : "m3" === e
          ? '<path d="M0 70q12-8 25 0t25 0 25 0 25 0v30H0z" fill="#fff" opacity=".18"/><path d="M0 82q12-8 25 0t25 0 25 0 25 0v18H0z" fill="#fff" opacity=".18"/><path d="M50 18l4.5 11 12 .8-9.3 7.6 3 11.6L50 42l-10.2 7 3-11.6-9.3-7.6 12-.8z" fill="#ffe9a8"/><ellipse cx="26" cy="64" rx="9" ry="5.5" fill="#ffd18a"/><path d="M35 64l7-5v10z" fill="#ffd18a"/><circle cx="72" cy="56" r="4" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="80" cy="42" r="2.4" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="18" cy="38" r="2.6" fill="none" stroke="#fff" stroke-width="1.2"/>'
          : "tetris" === e
            ? '<g fill="#fff" opacity=".92"><rect x="30" y="26" width="18" height="18" rx="3"/><rect x="48" y="26" width="18" height="18" rx="3"/><rect x="66" y="26" width="18" height="18" rx="3"/><rect x="48" y="44" width="18" height="18" rx="3"/></g><g fill="#fff" opacity=".4"><rect x="12" y="66" width="18" height="18" rx="3"/><rect x="30" y="66" width="18" height="18" rx="3"/><rect x="48" y="66" width="18" height="18" rx="3"/><rect x="66" y="66" width="18" height="18" rx="3"/></g>'
            : "colorie" === e
              ? '<circle cx="38" cy="42" r="22" fill="#ff5d7a" opacity=".85"/><circle cx="62" cy="42" r="22" fill="#ffd24a" opacity=".85"/><circle cx="50" cy="62" r="22" fill="#4fc3ff" opacity=".85"/><path d="M20 88L78 22" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M78 22l6-8" stroke="#5a2d1a" stroke-width="5" stroke-linecap="round"/>'
              : "hoho" === e
                ? '<g transform="rotate(-18 50 62)"><rect x="24" y="22" width="34" height="50" rx="5" fill="#e5464f"/></g><g transform="rotate(0 50 62)"><rect x="33" y="20" width="34" height="50" rx="5" fill="#ffd24a"/></g><g transform="rotate(18 50 62)"><rect x="42" y="22" width="34" height="50" rx="5" fill="#3f8cff"/></g><ellipse cx="50" cy="45" rx="9" ry="14" fill="#fff" transform="rotate(30 50 45)"/>'
                : "cherche" === e
                  ? '<g fill="#fff" opacity=".35"><circle cx="20" cy="76" r="8"/><circle cx="34" cy="84" r="6"/><circle cx="80" cy="30" r="7"/></g><circle cx="44" cy="44" r="22" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="5"/><path d="M60 60l22 22" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M36 50q8-14 16-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'
                  : "sudoku" === e
                    ? '<g stroke="#fff" stroke-opacity=".6" stroke-width="1.4"><path d="M20 20h60v60H20zM40 20v60M60 20v60M20 40h60M20 60h60"/></g><g fill="#fff" font-family="Georgia,serif" font-size="14" text-anchor="middle"><text x="30" y="35">5</text><text x="50" y="55">3</text><text x="70" y="75">9</text><text x="70" y="35" opacity=".6">1</text><text x="30" y="75" opacity=".6">7</text></g>'
                    : "chess" === e
                      ? '<path d="M0 100V78l10-16 8 10 10-24 12 22 8-10 14-26 16 30 8-8 14 20v24z" fill="#0b2e22" opacity=".55"/><text x="50" y="66" font-size="54" text-anchor="middle" fill="#fff">♞</text>'
                      : "airhockey" === e
                        ? '<g stroke="#fff" stroke-opacity=".5" stroke-width="1.6" fill="none"><circle cx="50" cy="50" r="22"/><path d="M0 50h100"/></g><circle cx="38" cy="64" r="14" fill="#e5464f"/><circle cx="38" cy="64" r="6" fill="#a8222c"/><circle cx="66" cy="38" r="8" fill="#22283a"/>'
                        : "planetes" === k
                          ? '<rect x="24" y="22" width="52" height="62" rx="12" fill="#fff" opacity=".16" stroke="#fff" stroke-opacity=".7" stroke-width="2.5"/><circle cx="40" cy="70" r="11" fill="#ff6b7a"/><circle cx="61" cy="68" r="13" fill="#ffd24a"/><circle cx="50" cy="51" r="9" fill="#8ad0ff"/><circle cx="37" cy="66" r="3" fill="#fff" opacity=".6"/>'
                        : "brick" === e
                          ? '<g fill="#fff" opacity=".9"><rect x="10" y="16" width="24" height="10" rx="2"/><rect x="38" y="16" width="24" height="10" rx="2"/><rect x="66" y="16" width="24" height="10" rx="2"/></g><g fill="#fff" opacity=".55"><rect x="24" y="30" width="24" height="10" rx="2"/><rect x="52" y="30" width="24" height="10" rx="2"/></g><circle cx="58" cy="64" r="5" fill="#ffe9a8"/><rect x="34" y="84" width="34" height="7" rx="3.5" fill="#fff"/>'
                          : '<g fill="none" stroke-width="5" stroke-linecap="round"><path d="M22 74q14-40 30-20t26-22" stroke="#ffe9a8"/><path d="M22 28q22 6 28 26t28 14" stroke="#7fe0ff"/></g><g fill="#fff"><circle cx="22" cy="74" r="6"/><circle cx="78" cy="32" r="6"/><circle cx="22" cy="28" r="6"/><circle cx="78" cy="68" r="6"/></g>'),
    `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t[4]}"/><stop offset="1" stop-color="${t[5]}"/></linearGradient></defs><rect width="100" height="100" fill="url(#${a})"/>${s}</svg>`
  );
}
const plFmt = (e) => Math.floor(e / 60) + ":" + String(Math.floor(e % 60)).padStart(2, "0");
const plEl = () => (PLK && !PLPA ? (Date.now() - PLT0) / 1e3 : PLE);
/* app Android : la musique continue écran éteint (lecture-fond.js), si « Musique hors de l’application » est activée */
function plFond() {
  if (!PLK || !1 === prefs().pbg) return void LECF.retirer("lecteur");
  const t = PLT[PLC],
    /* depuis la notification : la fenêtre du lecteur ne doit pas s’ouvrir toute seule */
    sans = (a) => {
      const o = document.getElementById("plo");
      (act[a](), o || act.plx());
    };
  LECF.poser(
    "lecteur",
    { titre: T(plNm(t)), texte: "Calmos", joue: !PLPA },
    { pause: () => PLPA || sans("plpa"), lecture: () => PLPA && sans("plpl"), arreter: () => sans("pls") },
  );
}
function plSess() {
  plFond();
  const e = navigator.mediaSession;
  if (e)
    try {
      const t = PLT[PLC];
      if (!PLK) return ((e.metadata = null), void (e.playbackState = "none"));
      e.playbackState = PLPA ? "paused" : "playing";
      const a = plArt(t[0]).replace(
          "<svg ",
          '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" ',
        ),
        s = new Image(),
        n = (a) => {
          e.metadata = new MediaMetadata({
            title: plNm(t),
            artist: "Calmos · " + t[2],
            album: (plG(PLQ || plOf(t[0])) || PLG[0])[1],
            artwork: a ? [{ src: a, sizes: "512x512", type: "image/png" }] : [],
          });
        };
      (n(""),
        (s.onload = () => {
          try {
            const e = document.createElement("canvas");
            ((e.width = e.height = 512),
              e.getContext("2d").drawImage(s, 0, 0, 512, 512),
              n(e.toDataURL("image/png")));
          } catch (e) {}
        }),
        (s.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(a)),
        [
          ["play", () => act.plpl()],
          ["pause", () => act.plpa()],
          ["nexttrack", () => act.plnx(1)],
          ["previoustrack", () => act.plnx(-1)],
        ].forEach(([t, a]) => {
          try {
            e.setActionHandler(t, a);
          } catch (e) {}
        }));
    } catch (e) {}
}
let PLA = null;
function plTone(e) {
  try {
    if (!e) return void (PLA && PLA.pause());
    if (!PLA) {
      const e = 8e3,
        t = 60 * e * 2,
        a = new Uint8Array(44 + t),
        s = new DataView(a.buffer),
        n = (e, t) => {
          for (let a = 0; a < t.length; a++) s.setUint8(e + a, t.charCodeAt(a));
        };
      (n(0, "RIFF"),
        s.setUint32(4, 36 + t, !0),
        n(8, "WAVEfmt "),
        s.setUint32(16, 16, !0),
        s.setUint16(20, 1, !0),
        s.setUint16(22, 1, !0),
        s.setUint32(24, e, !0),
        s.setUint32(28, 2 * e, !0),
        s.setUint16(32, 2, !0),
        s.setUint16(34, 16, !0),
        n(36, "data"),
        s.setUint32(40, t, !0));
      for (let a = 0; a < t / 2; a++)
        s.setInt16(44 + 2 * a, Math.round(24 * Math.sin((2 * Math.PI * 25 * a) / e)), !0);
      ((PLA = new Audio(URL.createObjectURL(new Blob([a], { type: "audio/wav" })))),
        (PLA.loop = !0),
        PLA.setAttribute("playsinline", ""));
    }
    PLA.play().catch(() => {});
  } catch (e) {}
}
function plApply() {
  (plTone(!!PLK && !PLPA),
    PLT.forEach((e) => {
      try {
        e[3]()(
          PLK && !PLPA
            ? e[0] === PLK
            : !(PLK && document.hidden) && void 0 !== cur && cur === ("m3" === e[0] ? "match3" : e[0]),
        );
      } catch (e) {}
    }),
    "object" == typeof xmMu && xmMu.want && xmMus(!0),
    apply());
}
function plTick() {
  if (!document.getElementById("plp")) return (clearInterval(PLI), void (PLI = 0));
  const e = plEl(),
    t = document.getElementById("ple"),
    a = document.getElementById("plpb");
  (t && (t.textContent = plFmt(e)), a && (a.style.width = (PLAU ? (Math.min(e, PLDU) / PLDU) * 100 : ((e % 240) / 240) * 100).toFixed(1) + "%"));
}
const plFav = () => {
  try {
    const e = st.get("pl:fav", []);
    return Array.isArray(e) ? e : [];
  } catch (e) {
    return [];
  }
};
const plHe = (e, t) =>
  `<button class="plhe${t.includes(e) ? " on" : ""}" data-a="plfv" data-v="${e}" aria-label="${t.includes(e) ? "Retirer des favoris" : "Ajouter aux favoris"}" aria-pressed="${t.includes(e)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg></button>`;
function plDraw() {
  let e = document.getElementById("plo");
  const t = e ? e.scrollTop : 0;
  if (!e) {
    ((e = document.createElement("div")),
      (e.id = "plo"),
      (e.className = "plo"),
      document.body.appendChild(e));
    const bd = document.createElement("div");
    ((bd.id = "plbd"), (bd.className = "plbd"), (bd.onclick = () => act.plx()), document.body.insertBefore(bd, e));
    let t = 0,
      a = 0,
      s = !1;
    (e.addEventListener(
      "touchstart",
      (n) => {
        ((s = !1),
          (a = 0),
          !(e.scrollTop <= 0 && 1 === n.touches.length) ||
            (n.target.closest && n.target.closest("input,.plgs")) ||
            ((t = n.touches[0].clientY), (window.__plx0 = n.touches[0].clientX), (s = null)));
      },
      { passive: !0 },
    ),
      e.addEventListener(
        "touchmove",
        (n) => {
          if (null === s || !0 === s) {
            const o = n.touches[0].clientY - t;
            /* glissement surtout horizontal : ce n'est pas un geste de fermeture */
            if (null === s && Math.abs(n.touches[0].clientX - (window.__plx0 || 0)) > Math.abs(o)) return void (s = !1);
            if (null === s)
              if (o > 8 && e.scrollTop <= 0) s = !0;
              else if (o < -4) return void (s = !1);
            !0 === s &&
              (n.preventDefault(),
              (a = Math.max(0, o)),
              (e.style.transition = "none"),
              (e.style.transform = "translateY(" + a + "px)"));
          }
        },
        { passive: !1 },
      ));
    const n = () => {
      (!0 === s &&
        ((e.style.transition = "transform .25s ease"), a > 110 ? act.plx() : (e.style.transform = "")),
        (s = !1));
    };
    (e.addEventListener("touchend", n), e.addEventListener("touchcancel", n));
  }
  const a = PLT[PLC],
    s = !!PLK && !PLPA,
    n = (e) => `<svg viewBox="0 0 24 24" aria-hidden="true">${e}</svg>`,
    o = plFav(),
    q = plG(PLQ || plOf(a[0])) || PLG[0];
  (PLV && plG(PLV) && plG(PLV)[2].length) || (PLV = PLK ? q[0] : "match3" === cur ? plOf("m3") : PLT.some((t) => t[0] === cur && "base" !== cur) ? plOf(cur) : "detente");
  const v = plG(PLV),
    gs = (o.length ? [plG("fav")] : []).concat(PLG),
    cv = (g) => {
      const k = g[2];
      return k.length >= 4
        ? `<span class="plgm">${k
            .slice(0, 4)
            .map((e) => plArt(e))
            .join("")}</span>`
        : plArt(k[0]);
    },
    gc = (g) =>
      `<button class="plg${g[0] === PLV ? " on" : ""}" data-a="plpg" data-v="${g[0]}" style="--g1:${g[3]};--g2:${g[4]}"><span class="plgc">${cv(g)}${s && g[0] === (PLQ || plOf(PLK)) ? '<i class="pleq"><u></u><u></u><u></u></i>' : ""}</span><b>${g[1]}</b><small>${g[2].length} musique${g[2].length > 1 ? "s" : ""}</small></button>`,
    i = (e, k) =>
      `<div class="plrw"><button class="plr${PLK === e[0] ? " on" : ""}" data-a="plp" data-v="${e[0]}"><span class="pln">${PLK !== e[0] || PLPA ? k + 1 : '<i class="pleq"><u></u><u></u><u></u></i>'}</span><span class="plth">${plArt(e[0])}</span><span class="plrt"><b>${plNm(e)}</b><small>${e[2]}</small></span></button>${plHe(e[0], o)}</div>`,
    r = v[2]
      .map((k) => PLT.find((t) => t[0] === k))
      .filter(Boolean)
      .map(i)
      .join(""),
    vp = s && (PLQ || plOf(PLK)) === v[0];
  ((e.innerHTML = `<div class="plp" id="plp" style="--c1:${a[4]};--c2:${a[5]}"><div class="plh"><span></span><b>Musique</b><button class="plcl" data-a="plx" aria-label="Fermer">${n('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
 <div class="plbga${s ? " pl" : ""}" aria-hidden="true">${plArt(a[0]).replace("<svg ", "<svg preserveAspectRatio=\"xMidYMid slice\" ")}</div><div class="plnow"><div class="plnr"><div class="plti"><div><b>${plNm(a)}</b><span>${a[2]}</span></div>${plHe(a[0], o)}</div>
 <div class="plpbw"><div class="plpbr"><i id="plpb" style="width:0"></i></div><div class="plt"><span id="ple">${plFmt(plEl())}</span><span>${PLAU ? "suivante à " + plFmt(PLDU) : "en boucle"}</span></div></div>
 <div class="plct"><button data-a="plnx" data-v="-1" aria-label="Précédent">${n('<path d="M6 5v14M19 5L8 12l11 7z" fill="currentColor"/>')}</button><button class="plbig" data-a="plpl" aria-label="${s ? "Pause" : "Lecture"}">${n(s ? '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>' : '<path d="M8 5l12 7-12 7z" fill="currentColor"/>')}</button><button data-a="plnx" data-v="1" aria-label="Suivant">${n('<path d="M18 5v14M5 5l11 7-11 7z" fill="currentColor"/>')}</button></div></div></div>
 <div class="plgt"><h3>Playlists</h3><button class="plga${PLGA ? " on" : ""}" data-a="plgall" aria-expanded="${!!PLGA}" aria-controls="plgs"><span>${PLGA ? "Réduire" : "Tout afficher"}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div><div class="plgs${PLGA ? " all" : ""}" id="plgs">${gs.map(gc).join("")}</div>
 <section class="plgd" style="--g1:${v[3]};--g2:${v[4]}"><div class="plgh"><span class="plgi">${cv(v)}</span><div><small>Playlist</small><b>${v[1]}</b><span>${v[2].length} musique${v[2].length > 1 ? "s" : ""} · ${PLAU && vp ? (PLSH ? "aléatoire" : "à la suite") : "3 min chacune"}</span></div><button class="plgsh${PLSH && vp ? " on" : ""}" data-a="plpsh" data-v="${v[0]}" aria-label="Lecture aléatoire" aria-pressed="${!!(PLSH && vp)}">${n('<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.5 4-3.5M14 9.5C15 8 16 7 17 7h3M18 4l3 3-3 3M18 14l3 3-3 3"/>')}</button><button class="plgo" data-a="plpq" data-v="${v[0]}" aria-label="${vp ? "Pause" : "Lire la playlist"}">${n(vp ? '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>' : '<path d="M8 5l12 7-12 7z" fill="currentColor"/>')}</button></div><div class="plls">${r}</div></section>
 <button class="plbgb${!1 === prefs().pbg ? "" : " on"}" data-a="plbg" aria-pressed="${!1 !== prefs().pbg}">${n('<path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2"/>')}<span>Musique hors de l’application<small>${!1 === prefs().pbg ? "Désactivée : la musique s’arrête quand tu quittes" : "Activée : la musique continue quand tu quittes"}</small></span><i></i></button>${PLK ? '<button class="btn alt plsp" data-a="pls">Arrêter la lecture</button>' : ""}</div>`),
    PLI || (PLI = setInterval(plTick, 1e3)),
    plTick(),
    (e.scrollTop = t));
  try {
    const g = document.getElementById("plgs"),
      c = g && g.querySelector(".plg.on");
    c && (g.scrollLeft = window.__plgx != null ? window.__plgx : Math.max(0, c.offsetLeft - g.firstElementChild.offsetLeft));
    g && g.addEventListener("scroll", () => (window.__plgx = g.scrollLeft), { passive: !0 });
  } catch (e) {}
  document.querySelectorAll(".plfab").forEach((e) => e.classList.toggle("on", !!PLK && !PLPA));
}
function plStart(e) {
  const t = prefs();
  (t.music || ((t.music = !0), savePrefs()),
    (PLC = (e + PLT.length) % PLT.length),
    (PLK = PLT[PLC][0]),
    (PLPA = !1),
    (PLT0 = Date.now()),
    (PLE = 0),
    audio(),
    plApply(),
    plSess(),
    document.getElementById("plo") && plDraw());
}
(Object.assign(act, {
  plbg: () => {
    const e = prefs();
    ((e.pbg = !1 === e.pbg), savePrefs(), plFond(), plDraw());
  },
  plr: () => {
    (document.getElementById("plo") || ((PLV = null), (window.__plgx = null)), plDraw());
  },
  plpg: (e) => {
    const a = PLGA;
    ((PLV = e), (PLGA = 0), (window.__plgx = null), plDraw());
    if (a)
      try {
        const d = document.querySelector("#plo .plgd");
        d && d.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (e) {}
  },
  plpsh: (e) => {
    const g = plG(e);
    if (!g || !g[2].length) return;
    if (PLSH && PLQ === e && PLK) return ((PLSH = 0), plDraw());
    ((PLSH = 1), (PLAU = 1), (PLQ = e), plStart(PLT.findIndex((t) => t[0] === g[2][Math.floor(Math.random() * g[2].length)])));
  },
  plgall: () => {
    ((PLGA = PLGA ? 0 : 1), (window.__plgx = null), plDraw());
  },
  plpq: (e) => {
    const g = plG(e);
    if (!g || !g[2].length) return;
    if (PLK && (PLQ || plOf(PLK)) === e && g[2].includes(PLK)) return act.plpl();
    ((PLSH = 0), (PLAU = 1), (PLQ = e), plStart(PLT.findIndex((t) => t[0] === g[2][0])));
  },
  plx: () => {
    const e = document.getElementById("plo");
    e &&
      !e.classList.contains("out") &&
      (e.classList.add("out"),
      (e.style.transition = "transform .28s ease"),
      (e.style.transform = "translateY(100%)"),
      ((document.getElementById("plbd") || {}).className = "plbd out"),
      setTimeout(() => {
        const b = document.getElementById("plbd");
        b && b.classList.contains("out") && b.remove();
        e.classList.contains("out") && e.remove();
      }, 290));
  },
  plp: (e) => {
    const t = PLT.findIndex((t) => t[0] === e);
    if (PLK === e && !PLPA) return ((PLC = t), void act.plpa());
    ((PLAU = 0), (PLSH = 0), PLV && plG(PLV) && plG(PLV)[2].includes(e) && (PLQ = PLV));
    (PLQ && plG(PLQ) && plG(PLQ)[2].includes(e)) || (PLQ = plOf(e));
    plStart(t);
  },
  plpl: () => {
    if (!PLK) return plStart(PLC);
    PLPA
      ? ((PLPA = !1), (PLT0 = Date.now() - 1e3 * PLE), audio(), plApply(), plSess(), plDraw())
      : act.plpa();
  },
  plpa: () => {
    PLK && ((PLE = plEl()), (PLPA = !0), plApply(), plSess(), plDraw());
  },
  plfv: (e) => {
    const t = plFav(),
      a = t.indexOf(e);
    (a < 0 ? t.push(e) : t.splice(a, 1), st.set("pl:fav", t), plDraw());
  },
  plnx: (e) => {
    const g = plG(PLQ || plOf(PLT[PLC][0])),
      k = g && g[2].length ? g[2] : PLT.map((t) => t[0]),
      i = k.indexOf(PLT[PLC][0]);
    if (PLSH && k.length > 1) {
      let j;
      do j = Math.floor(Math.random() * k.length);
      while (j === i);
      return plStart(PLT.findIndex((t) => t[0] === k[j]));
    }
    plStart(PLT.findIndex((t) => t[0] === k[(Math.max(0, i) + (+e || 1) + k.length) % k.length]));
  },
  pls: () => {
    ((PLK = null), (PLAU = 0), (PLSH = 0), (PLPA = !1), (PLE = 0), plApply(), plSess(), plDraw());
  },
}),
  (act.plMode = (e) => {
    if (e && !plUnl(e))
      return msg(
        "orbite" === e
          ? "Mode Planètes : termine d’abord 35 niveaux en mode Fruits ou Sous l’eau."
          : "Mode Sous l’eau : termine d’abord 15 niveaux du mode Fruits.",
      );
    try {
      st.set("pl:mode", e || "");
    } catch (e) {}
    hub("planetes");
  }),
  (act.chDlg = (f) => {
    const d0 = document.getElementById("chdl");
    d0 && d0.remove();
    const d = document.createElement("div");
    d.id = "chdl";
    const r = () => {
      const t = CH.cfg;
      return `<div class="chdb" role="dialog" aria-label="Règles de la partie"><h2>Règles de la partie</h2><p class="note" style="margin:0 0 12px">${"*mm" === f ? "Recherche d’un adversaire en ligne." : "Défi contre " + esc(chNm(f)) + "."} Choisis avant de commencer.</p><div class="chgr"><div class="chl">Ta couleur</div><div class="chq">${[
        [1, "Blancs"],
        [-1, "Noirs"],
        [0, "Au hasard"],
      ]
        .map(
          ([v, n]) =>
            `<button class="chc${(t.col || 0) === v ? " on" : ""}" data-a="chDlgS" data-v="col:${v}">${n}</button>`,
        )
        .join(
          "",
        )}</div></div><div class="chgr"><div class="chl">Durée de la partie <span class="chs2">par joueur</span></div><div class="chq">${CHTC.map((e) => `<button class="chc${(t.tc || 0) === e ? " on" : ""}" data-a="chDlgS" data-v="tc:${e}">${chTcT(e)}</button>`).join("")}</div></div><div class="chrow" style="margin-top:14px"><button class="btn" data-a="chDlgGo" data-v="${esc(f)}">${"*mm" === f ? "Chercher une partie" : "Envoyer le défi"}</button><button class="btn alt" data-a="chDlgX">Annuler</button></div></div>`;
    };
    window.__chDlgR = r;
    d.innerHTML = r();
    document.body.appendChild(d);
  }),
  (act.chDlgS = (v) => {
    const [k, x] = String(v).split(":");
    ("col" !== k && "tc" !== k) || ((CH.cfg[k] = +x), st.set("ch:cfg", CH.cfg));
    const d = document.getElementById("chdl");
    d && window.__chDlgR && (d.innerHTML = window.__chDlgR());
  }),
  (act.chDlgX = () => {
    const d = document.getElementById("chdl");
    d && d.remove();
  }),
  (act.chDlgGo = (v) => {
    (act.chDlgX(), "*mm" === v ? chSearch2() : act.chInv(v));
  }),
  (act.socPlay = (e) => {
    const [t, a] = String(e).split(":");
    if (!a || !SO.P[a]) return;
    const s = (e, t) => setTimeout(e, t);
    "chess" === t
      ? ((st.set("sg:sel", "chess"), act.open("jeuxsociete")), s(() => act.chDlg(a), 80))
      : "scrabble" === t
        ? (SC.subs[a] || (SC.err[a] = 0),
          act.scrFrom(a), // installe Motuiles au besoin (avant : rien ne s’ouvrait si le jeu n’avait pas encore servi)
          (() => {
            // la partie enregistrée d’abord, puis une nouvelle seulement s’il n’y en a pas en cours
            let n = 0;
            const f = () => {
              if (SC.fid !== a || "game" !== SC.scr) return;
              if (!SC.got[a]) return void (++n < 45 && !SC.err[a] && s(f, 200));
              const e = SC.G[a];
              // partie où il n'a encore rien joué : l'invitation repart (v2295)
              e && !e.e ? +e.n < 2 && invSiBesoin("scrabble", a) : act.scNew();
            };
            s(f, 1e3);
          })())
        : "hoho" === t
          ? (act.open("hoho"),
            s(() => {
              ((UN.cfg.fr = [a]), act.unMake());
            }, 80))
          : "airhockey" === t
            ? (act.open("airhockey"), s(() => act.ahAsk(a), 80))
            : "galac" === t && cvPlus(t);
  }));
