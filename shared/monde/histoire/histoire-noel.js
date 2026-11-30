const sFragH = (e) => `<small>Étape ${e} · ${CHP[sCh(e)].t}</small><p class="sfq">${STORY[e]}</p>`;
const XCH = [
  "La veille de Noël",
  "La vitrine",
  "Le banc sous la neige",
  "La nuit la plus longue",
  "La petite lumière",
  "Le sapin tordu",
  "Le petit pain chaud",
  "L’horloge de la place",
  "Minuit",
  "Le plus beau cadeau",
  "Le matin blanc",
  "La boulangerie",
  "Le sapin de tout le monde",
  "La dernière nuit de l’année",
  "Une année à vivre",
];
const XPRO = "Noël arrive, mais ça n’importe peu pour Zeni. Seul, il décide d’aller se promener au parc du village.";
const XSTORY = {
  2: "Les rues sentent la cannelle et les marrons chauds. Des enfants courent en tirant leurs parents par la manche, des guirlandes clignotent aux balcons. Zeni longe les murs pour ne gêner personne. Chaque pas qu’il fait résonne un peu plus fort que le précédent : ce soir, la ville est pleine, et lui est tout seul.",
  4: "Au détour d’une rue, une fenêtre éclairée. Autour d’une grande table, une famille rit, passe les plats, se dispute la dernière papillote. Zeni pose son front contre la vitre froide. Il y a une chaise de trop, là-dedans, mais ce n’est pas pour lui. Sa gorge se serre, et la buée de son souffle efface la scène.",
  6: "Il finit par s’asseoir sur un banc, la neige lui montant aux genoux. Pas de maison, pas de cadeau, pas de nom sur aucune étiquette. « À quoi bon continuer à marcher ? » murmure-t-il. Noël lui semble une fête pour les autres, un grand spectacle dont il n’a pas le billet. Il n’a jamais été aussi désespéré, ni aussi fatigué d’espérer.",
  8: "La nuit s’allonge. Zeni compte ce qu’il a perdu : les matins où il attendait d’aller mieux, les soirs où il attendait d’être prêt, les jours qu’il a laissés passer, bien emballés, sans jamais les ouvrir. « Combien en ai-je gâché ? » Plus il compte, plus son sac est lourd. C’est le moment le plus sombre du voyage, et pourtant, tout au fond de lui, quelque chose frémit.",
  10: "Au bout d’une ruelle, une guirlande oubliée sur une branche. Toutes ses ampoules sont éteintes, sauf une : une toute petite lumière rouge, têtue, qui clignote dans le vent. Elle ne demande rien à personne. Elle brille, c’est tout. Zeni la regarde longtemps. Quelque chose de tiède se pose sur ses épaules, et il se lève, sans trop savoir pourquoi.",
  12: "Sur un terrain vague, un sapin de travers, trop maigre pour qu’on l’ait jamais choisi. Personne ne l’a décoré, et pourtant il est là, vert sous la neige, tourné vers le ciel. Zeni lui accroche sa première boule. « Tu n’as pas besoin qu’on te regarde pour être un sapin », dit-il, et il comprend que la phrase lui était aussi un peu destinée.",
  14: "Une boulangère baisse son rideau de fer. Elle voit Zeni, ne pose aucune question et lui glisse dans la main un petit pain encore brûlant : « Joyeux Noël. » C’est tout. Zeni mange, assis sur le trottoir, et la chaleur descend jusqu’à ses orteils. Il y a des cadeaux qui ne s’emballent pas : un geste, un sourire, un matin qui sent bon le pain.",
  16: "Sur la place, la grande horloge approche de minuit. Zeni la regarde tourner. Chaque jour qui passe est un cadeau, pense-t-il, qu’on déballe ou qu’on laisse dans son papier. Il en a laissé tant sans les ouvrir ! Mais celui d’aujourd’hui est encore là, entier, avec ses flocons et son petit pain chaud. Il décide de ne plus rien remettre à plus tard.",
  18: "Les cloches sonnent. Zeni se met à courir, les bras grands ouverts, il dessine un ange dans la neige, glisse sur les pavés gelés, rit tout seul, puis rit plus fort. Il n’a ni maison ni invité, mais il a ce soir, tout entier, et pour la première fois depuis longtemps il n’en laisse pas une miette. Il est vivant, et ça se voit à ses joues rouges.",
  20: "En haut de la colline, il retrouve le sapin tordu, que le vent a rempli de neige scintillante. Zeni y accroche sa dernière boule. Il sait maintenant que le plus beau cadeau n’était ni une maison ni quelqu’un pour l’attendre : c’était d’être là, de vivre pleinement chaque jour, sans regretter aucun de ceux qui passent. Autour de lui, les fenêtres brillent. Demain, peut-être, l’une d’elles s’ouvrira. Mais ce soir, il est déjà comblé. Joyeux Noël, Zeni.",
  22: "Le lendemain, la ville dort sous une neige toute neuve. Zeni se réveille sur son banc, un peu transi mais étrangement léger. Pour la première fois, il ne compte pas ce qui lui manque : il compte les flocons sur sa manche, les petites traces d’oiseaux, la fumée qui monte des cheminées. Le jour est neuf, et il est à lui.",
  24: "Il retourne voir la boulangère, rien que pour lui dire merci. Elle lui tend un tablier : « J’ai besoin de bras pour les fêtes. » Zeni pétrit, rit, se brûle un doigt, recommence. Le soir venu, il a de la farine jusqu’aux oreilles et le cœur tout plein. Il n’a rien attendu : il a simplement dit oui.",
  26: "Avec les enfants du quartier, il décore le sapin tordu du terrain vague. Chacun apporte quelque chose : un ruban, un bouchon brillant, une étoile en papier. Le sapin n’a jamais été aussi beau, ni aussi bancal. Zeni comprend que la joie se partage comme les biscuits : plus on en donne, plus il en reste.",
  28: "La veille du Nouvel An, la ville compte à rebours. Zeni n’a toujours pas de maison, mais il connaît maintenant des prénoms, des sourires, une porte où frapper. Sur un bout de papier, il écrit tout ce qu’il a vécu de beau depuis Noël, et la liste déborde de la feuille.",
  30: "Minuit sonne et des feux d’artifice s’ouvrent au-dessus du fleuve. Zeni ne fait pas de vœu pour plus tard : il promet seulement de vivre chaque jour pleinement, les lumineux comme les gris, sans en regretter un seul. Quelqu’un lui prend la main, puis un autre. Une nouvelle année commence, et Zeni l’ouvre comme on ouvre un cadeau.",
};
const XR = 3;
let xFr = 0;
const xmAll = () => {
  try {
    return sxOn();
  } catch (e) {
    return !1;
  }
};
const sxOk = (e) => xmasOn() && (e.p >= 10 || UNL());
const sxOn = () => "xm" === st.get("sty:s", "main") && sxOk(styRead());
const xDust = (e) => (UNL() ? 1e6 : (e.xe || 0) - 10 * (e.xp || 0));
const xGain = (e = 1) => {
  const t = styRead();
  ((t.xe = (t.xe || 0) + Math.max(1, 0 | e)), styWrite(t));
};
const xFragH = (e) =>
  `<small>ch.${e / 2} · ${XTL()[e / 2 - 1].t}</small><p class="sfq">${XTL()[e / 2 - 1].x}</p>`;
let XG = null;
function XN() {
  const m = st.get("xm:mode", "");
  return "calm" === m ? 20 : "reg" === m ? 40 : 30;
}
function XMS() {
  const n = XN();
  return 20 === n ? [6, 14, 20] : 40 === n ? [14, 26, 40] : [10, 20, 30];
}
function XM(l) {
  return XMS()[l / 10 - 1] || l;
}
const XNEW = {
  "a": [
    "Le marchand de marrons",
    "Au coin d’un carrefour, un marchand de marrons souffle sur ses braises. La fumée sent la forêt et l’enfance. Zeni s’arrête, les mains tendues vers la chaleur, sans oser rien demander. L’homme lui sourit d’un air distrait et sert le client suivant. Zeni repart les doigts tièdes, un peu moins seul qu’avant.",
  ],
  "b": [
    "Le chant sous le porche",
    "Sous un porche, des enfants chantent un vieux chant de Noël, un peu faux, un peu trop fort, et personne n’en rit. Zeni s’assoit sur une marche et se surprend à fredonner. Sa voix tremble d’abord, puis tient. Chanter faux compte aussi : l’important, c’est de ne pas rester muet.",
  ],
  "c": [
    "La lettre sans adresse",
    "Zeni trouve une boîte aux lettres rouge couverte de givre. Il écrit une lettre, mais pas pour demander quoi que ce soit : seulement pour dire merci, à la lumière têtue, au petit pain chaud, à la nuit elle-même. Il la glisse dans la fente, sans adresse. Quelque part, il en est sûr, elle arrivera.",
  ],
  "d": [
    "Le bonhomme de neige",
    "Les enfants du quartier l’appellent : il manque un bras au bonhomme de neige qu’ils construisent. Zeni cherche une branche, la plante, ajuste l’écharpe. « Il te ressemble ! » rigole une petite fille. Zeni regarde le bonhomme et son sourire de cailloux, et pour une fois, il trouve que ça lui va bien.",
  ],
  "e": [
    "La table dressée",
    "À la boulangerie, la boulangère installe une longue table pour le réveillon de ceux qui n’ont personne. Elle dispose une assiette, puis une autre. « Celle-là, c’est la tienne », dit-elle. Zeni s’assoit, les joues brûlantes, et pour la première fois depuis longtemps, la chaise de trop est pour lui.",
  ],
};
function XTL() {
  const n = XN(),
    L =
      20 === n
        ? [1, 3, 4, 5, 6, 7, 9, 10, 13, 15]
        : 40 === n
          ? [1, 2, "a", 3, 4, 5, 6, "b", 7, 8, 9, "c", 10, 11, 12, "d", 13, "e", 14, 15]
          : Array.from({ length: 15 }, (e, t) => t + 1);
  return L.map((e) =>
    "number" == typeof e ? { t: XCH[e - 1], x: XSTORY[2 * e], n: e } : { t: XNEW[e][0], x: XNEW[e][1], n: e },
  );
}
function xmSnap() {
  st.get("xm:mode", "") || st.set("xm:mode", "calm" === APM() ? "calm" : "reg");
}
function xGeo() {
  const NN = XN();
  if (XG && XG.n === NN) return XG;
  const e = [],
    t = [],
    a = [];
  for (let t = 0; t <= NN; t++) {
    const a = t / NN;
    e.push([195 + 105 * Math.sin(a * Math.PI * 4.4 + 0.5) * (1 - 0.12 * a), 4765 - 4465 * a]);
  }
  const s = (e, t, a, s, n) =>
    0.5 * (2 * t + (-e + a) * n + (2 * e - 5 * t + 4 * a - s) * n * n + (3 * t - e - 3 * a + s) * n * n * n);
  for (let n = 0; n < NN; n++) {
    const o = e[Math.max(n - 1, 0)],
      i = e[n],
      r = e[n + 1],
      l = e[Math.min(n + 2, NN)];
    a[n] = t.length;
    for (let e = 0; e < 12; e++) {
      const a = e / 12;
      t.push([s(o[0], i[0], r[0], l[0], a), s(o[1], i[1], r[1], l[1], a)]);
    }
  }
  return ((a[NN] = t.length), t.push(e[NN]), (XG = { n: NN, H: 4940, NXY: e, pts: t, nodeIx: a }));
}
const XD = {
  shd: (e, t) =>
    `<ellipse cx="0" cy="2" rx="${(1.15 * t).toFixed(1)}" ry="${(0.34 * t).toFixed(1)}" fill="url(#syshd${e})"/>`,
  pine: (e, t) =>
    `<g transform="scale(${t.toFixed(2)})">${XD.shd(e.m, 30)}<rect x="-5" y="-16" width="10" height="16" rx="3" fill="url(#sywd${e.m})"/>${STIER(40, 26, -12, e.c[1])}${STIER(36, 21, -38, scMix(e.c[1], e.c[0], 0.5))}${STIER(32, 15, -62, e.c[0])}${SSNOW(40, 26, -12) + SSNOW(36, 21, -38) + SSNOW(32, 15, -62)}${SHL(-8, -80, 4, 7, -20, 0.3)}</g>`,
  chalet: (e, t, a) => {
    const s = e.night,
      n = `url(#xwl${a % 2}${e.m})`,
      o = `url(#xrf${a % 2}${e.m})`,
      i = s ? "#ffe08a" : "#ffd36b";
    return `<g transform="scale(${t.toFixed(2)})">${XD.shd(e.m, 40)}<rect x="20" y="-74" width="10" height="22" rx="3" fill="${s ? "#5a4a6e" : "#9a6a58"}"/><path d="M18 -75h14" stroke="#fff" stroke-width="7" stroke-linecap="round"/>${s ? "" : '<g fill="#fff" opacity=".55"><circle cx="27" cy="-86" r="4"/><circle cx="31" cy="-96" r="5.4"/><circle cx="27" cy="-108" r="6.6"/></g>'}<rect x="-32" y="-44" width="64" height="44" rx="7" fill="${n}"/><path d="M-32 -12h64" stroke="#000" stroke-opacity=".07" stroke-width="2"/><path d="M-42 -40L0 -72L42 -40Z" fill="${o}" stroke="${o}" stroke-width="10" stroke-linejoin="round"/><path d="M0 -74L22 -57Q16 -52 10 -56Q4 -50 -2 -55Q-9 -50 -14 -56Q-19 -52 -22 -57Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M-45 -38H45" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><g fill="#fff"><circle cx="-34" cy="-35" r="2.2"/><circle cx="-12" cy="-34.5" r="2.6"/><circle cx="14" cy="-35" r="2"/><circle cx="33" cy="-34.5" r="2.4"/></g>${SHL(-14, -58, 12, 4, -36, 0.45)}${s ? `<circle cx="0" cy="-22" r="46" fill="url(#sygl${e.m})" opacity=".45"/>` : ""}<rect x="-23" y="-31" width="14" height="13" rx="4" fill="${i}"/><rect x="9" y="-31" width="14" height="13" rx="4" fill="${i}"/><path d="M-16 -31v13M-23 -24.5h14M16 -31v13M9 -24.5h14" stroke="#7a4a3a" stroke-width="1.6" opacity=".55"/><path d="M-24 -17h16M8 -17h16" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M-7 0V-14a7 7 0 0 1 14 0V0Z" fill="${s ? "#3e2c4c" : "#8a4f3c"}"/><circle cx="4" cy="-7" r="1.2" fill="#ffd36b"/><path d="M-10 -16q10 -8 20 0" fill="none" stroke="#2f8a52" stroke-width="3.2" stroke-linecap="round"/><circle cx="0" cy="-14" r="2.2" fill="#e8434f"/>${SHL(-24, -40, 8, 3, 0, 0.25)}</g>`;
  },
  lamp: (e, t) => {
    const a = e.night;
    return `<g transform="scale(${t.toFixed(2)})">${XD.shd(e.m, 12)}<ellipse cx="0" cy="-3" rx="9" ry="3.6" fill="${a ? "#3a3a6a" : "#4a4a70"}"/><rect x="-2.6" y="-60" width="5.2" height="58" rx="2.6" fill="url(#xpo${e.m})"/><circle cx="0" cy="-74" r="${a ? 34 : 22}" fill="url(#sygl${e.m})" opacity="${a ? 1 : 0.6}"/><rect x="-8" y="-82" width="16" height="18" rx="4" fill="${a ? "#ffe9a0" : "#fff3c8"}" stroke="${a ? "#3a3a6a" : "#4a4a70"}" stroke-width="2.4"/><path d="M-11 -82Q0 -94 11 -82Z" fill="${a ? "#3a3a6a" : "#4a4a70"}" stroke="${a ? "#3a3a6a" : "#4a4a70"}" stroke-width="3" stroke-linejoin="round"/><path d="M-10 -84Q0 -94 10 -84" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M-4 -60q4 4 8 0" fill="none" stroke="#e8434f" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-58" r="2" fill="#2f8a52"/>${SHL(-4, -77, 2, 4, 0, 0.5)}</g>`;
  },
  gift: (e, t, a) => {
    const s = [
      ["#e8434f", "#ffd45a"],
      ["#3b9be0", "#ffffff"],
      ["#3fb36b", "#e8434f"],
    ][a % 3];
    return `<g transform="scale(${t.toFixed(2)})">${XD.shd(e.m, 14)}<rect x="-12" y="-20" width="24" height="20" rx="4" fill="${s[0]}"/><rect x="-14" y="-25" width="28" height="7" rx="3" fill="${scLt(s[0], 0.12)}"/><path d="M0 -25V0" stroke="${s[1]}" stroke-width="4"/><path d="M0 -25q-9 -9 -9 -2q0 3 9 2q9 1 9 -2q0 -7 -9 2" fill="none" stroke="${s[1]}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-14 -25h28" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>${SHL(-7, -15, 3, 5, 0, 0.35)}</g>`;
  },
  pond: (e, t, a) => {
    const s = e.night;
    return `<ellipse cx="0" cy="4" rx="${t + 10}" ry="${a + 7}" fill="url(#xmd${e.m})"/><ellipse rx="${t + 8}" ry="${a + 5}" fill="url(#xmn${e.m})"/><ellipse cy="2" rx="${t}" ry="${a}" fill="url(#xic${e.m})"/><path d="M${0.55 * -t} ${0.1 * -a}q${0.3 * t} ${0.5 * -a} ${0.62 * t} ${0.1 * -a}t${0.5 * t} ${0.2 * a}M${0.3 * -t} ${0.35 * a}q${0.35 * t} ${0.35 * -a} ${0.7 * t} 0" fill="none" stroke="#fff" stroke-width="1.6" opacity="${s ? 0.35 : 0.7}" stroke-linecap="round"/>${SHL(0.35 * -t, 0.3 * -a, 0.28 * t, 0.14 * a, -6, s ? 0.25 : 0.6)}${SHL(0.3 * t, 0.25 * a, 0.14 * t, 0.08 * a, -6, s ? 0.2 : 0.45)}`;
  },
  kiosk: (e, t) => {
    const a = e.night,
      s = `url(#xrf0${e.m})`,
      n = a ? "#cfc6e6" : "#fff7ee",
      o = ["#e8434f", "#f2b632", "#3b9be0", "#3fb36b", "#c25be0"];
    let i = "";
    for (let t = 0; t < 9; t++) {
      const s = t / 8,
        n = 80 * s - 40,
        r = 7 * Math.sin(s * Math.PI) - 64;
      i +=
        (a ? `<circle cx="${n.toFixed(1)}" cy="${r.toFixed(1)}" r="5" fill="url(#sygl${e.m})"/>` : "") +
        `<circle cx="${n.toFixed(1)}" cy="${r.toFixed(1)}" r="2.3" fill="${o[t % 5]}"/>`;
    }
    return `<g transform="scale(${t})">${XD.shd(e.m, 48)}<ellipse cy="-4" rx="52" ry="12" fill="${a ? "#4a4a7a" : "#b9a7c4"}"/><ellipse cy="-8" rx="50" ry="11" fill="${a ? "#6a6a9a" : "#e6dbe8"}"/><path d="M-50 -8Q0 -2 50 -8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>${[-38, -13, 13, 38].map((e) => `<rect x="${e - 3}" y="-66" width="6" height="58" rx="3" fill="${n}"/>`).join("")}<path d="M-40 -28h80" stroke="${n}" stroke-width="3"/>${[-30, -20, -5, 5, 20, 30].map((e) => `<path d="M${e} -28v-8" stroke="${n}" stroke-width="2"/>`).join("")}<path d="M-56 -64L0 -102L56 -64Z" fill="${s}" stroke="${s}" stroke-width="10" stroke-linejoin="round"/><path d="M0 -104L26 -86Q19 -81 12 -85Q5 -79 -2 -84Q-10 -79 -16 -85Q-22 -81 -26 -86Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M-60 -62H60" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${SHL(-20, -82, 14, 4, -34, 0.4)}${i}<circle cy="-110" r="12" fill="url(#sygl${e.m})"/><polygon points="${sStar(0, -110, 7, 3.2)}" fill="url(#systd${e.m})" stroke="#ffc83d" stroke-width="2" stroke-linejoin="round"/></g>`;
  },
  bush: (e, t, a) => {
    const s = e.night,
      n = ["#ffd45a", "#e8434f", "#ffffff"];
    return `<g transform="scale(${t})">${XD.shd(e.m, 20)}<circle cx="-13" cy="-10" r="11" fill="url(#xfo${e.m})"/><circle cx="13" cy="-9" r="10" fill="url(#xfo${e.m})"/><circle cy="-16" r="14" fill="url(#xfo${e.m})"/><path d="M-22 -14Q-12 -30 0 -30Q12 -30 22 -14Q12 -20 0 -20Q-12 -20 -22 -14Z" fill="#fff"/>${[
      [-14, -8],
      [-4, -12],
      [8, -7],
      [15, -14],
      [-9, -18],
    ]
      .map(
        ([t, o], i) =>
          (s ? `<circle cx="${t}" cy="${o}" r="4.5" fill="url(#sygl${e.m})"/>` : "") +
          `<circle cx="${t}" cy="${o}" r="1.8" fill="${n[(i + a) % 3]}"/>`,
      )
      .join("")}</g>`;
  },
  fence: (e, t) => {
    const a = e.night ? "#3a3a62" : "#4a4a6e";
    let s = `<path d="M0 -12H${t}M0 -24H${t}" stroke="${a}" stroke-width="2.6"/><path d="M0 -26H${t}" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`;
    for (let e = 0; e <= t; e += 16)
      s += `<rect x="${e - 1.4}" y="-30" width="2.8" height="30" rx="1.4" fill="${a}"/><circle cx="${e}" cy="-32" r="2.6" fill="${a}"/><circle cx="${e}" cy="-34" r="2.3" fill="#fff"/>`;
    return s;
  },
  mound: (e, t, a, s, n) =>
    `<ellipse cx="${t}" cy="${a + 0.35 * n}" rx="${s}" ry="${0.9 * n}" fill="url(#xmd${e.m})"/><ellipse cx="${t}" cy="${a}" rx="${s}" ry="${n}" fill="url(#xmn${e.m})"/>${SHL(t - 0.3 * s, a - 0.35 * n, 0.42 * s, 0.28 * n, -6, e.night ? 0.12 : 0.5)}`,
};
function xMapSVG(e, t) {
  const a = "n" === t,
    s = xGeo(),
    { H: n, NXY: o, pts: i, nodeIx: r } = s,
    l = e.xp || 0,
    c = (e) => {
      const t = 43758.5453 * Math.sin(127.1 * e + 311.7);
      return t - Math.floor(t);
    };
  SGY = { pts: i, nodeIx: r, NXY: o, vb0: 0, R: 3, cur: [o[l][0], o[l][1]] };
  const d = a ? ["#5a3563", "#2b2655", "#141840", "#0c0f2e"] : ["#fff2d8", "#efdcea", "#cbd6ec", "#a9b6d6"],
    f = a ? "#8f9ddb" : "#dbe7f8",
    u = (e) => (a ? scMix(e, "#232a68", 0.42) : e),
    h = { m: t, night: a, c: a ? ["#3f8a8a", "#1d4f55"] : ["#7fd9bb", "#3f9a7d"] },
    p = (e, a, s, n = 'x1="0" y1="0" x2="0" y2="1"') =>
      `<linearGradient id="${e}${t}" ${n}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${s}"/></linearGradient>`,
    m = (e, a, s) =>
      `<radialGradient id="${e}${t}" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${s}"/></radialGradient>`;
  let b =
    `<defs>${SDEFS(t)}<linearGradient id="xsk${t}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${d[0]}"/><stop offset=".38" stop-color="${d[1]}"/><stop offset=".72" stop-color="${d[2]}"/><stop offset="1" stop-color="${d[3]}"/></linearGradient><radialGradient id="xgl${t}"><stop offset="0" stop-color="#ffd27a" stop-opacity="${a ? 0.55 : 0.5}"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>` +
    p("xwl0", u("#f7dcc0"), u("#d9a882")) +
    p("xwl1", u("#f4e6d2"), u("#c9b298")) +
    p("xrf0", u("#e0645a"), u("#a8383a")) +
    p("xrf1", u("#4f9a7a"), u("#2a6a56")) +
    p("xpo", "#6a6a92", "#3a3a5e", 'x1="0" y1="0" x2="1" y2="0"') +
    m("xmn", a ? "#c3ccf2" : "#ffffff", a ? "#7a86c8" : "#d4e0f4") +
    p("xmd", a ? "#5a64a6" : "#b9c6e4", a ? "#3a4280" : "#9aa8d0") +
    m("xbl", a ? "#9aa6e0" : "#ffffff", a ? "#5a64a6" : "#c7d4ee") +
    m("xic", a ? "#8fa6dc" : "#e8f6ff", a ? "#46578f" : "#9ccbe8") +
    m("xfo", a ? "#3f8a8a" : "#8fe0c2", a ? "#1d4f55" : "#3f9a7d") +
    `</defs><ellipse cx="195" cy="${n + 60}" rx="300" ry="90" fill="${f}" opacity=".6"/><circle cx="${o[XN()][0]}" cy="${o[XN()][1] - 60}" r="340" fill="url(#xgl${t})"/>`;
  if (a) {
    for (let e = 0; e < 7; e++)
      b += `<ellipse cx="${(390 * c(e + 90)).toFixed(0)}" cy="${(150 + (e * (0.7 * n)) / 7 + 120 * c(e + 95)).toFixed(0)}" rx="${(140 + 110 * c(e + 99)).toFixed(0)}" ry="${(80 + 70 * c(e + 103)).toFixed(0)}" fill="url(#synb${e % 3}n)"/>`;
    let e = "";
    for (let t = 0; t < 110; t++)
      e += `<circle cx="${(390 * c(t)).toFixed(0)}" cy="${(c(t + 0.3) * n * 0.7).toFixed(0)}" r="${(0.8 + 1.5 * c(t + 9)).toFixed(1)}" opacity="${(0.45 + 0.5 * c(t + 5)).toFixed(2)}"${t % 7 == 0 ? ` class="stw" style="animation-delay:-${(3 * c(t + 13)).toFixed(1)}s"` : ""}/>`;
    b += `<g fill="#fff">${e}</g><circle cx="318" cy="150" r="60" fill="#fff6d8" opacity=".12"/><path d="M326 122A30 30 0 1 0 326 178A22 22 0 1 1 326 122Z" fill="#fff6d8"/>`;
  } else {
    b += `<circle cx="316" cy="150" r="44" fill="url(#sygl${t})" opacity=".6"/><circle cx="316" cy="150" r="26" fill="#fff8dc"/>`;
    for (let e = 0; e < 9; e++)
      b += `<g transform="translate(${(390 * c(e)).toFixed(0)} ${(200 + 210 * e + 60 * c(e + 3)).toFixed(0)}) scale(${(1 + 0.6 * c(e + 7)).toFixed(2)})" opacity=".85">${SK.cloud.f({ night: 0 })}</g>`;
  }
  for (let e = 0, t = 420; t < n; e++, t += 250) {
    const a = e % 2 == 0;
    b += XD.mound(h, a ? -20 : 410, t, 200, 72) + XD.mound(h, a ? 10 : 380, t + 40, 150, 50);
  }
  const g = (e) => {
      for (let t = 0; t < XN(); t++) {
        const a = o[t],
          s = o[t + 1];
        if (e <= a[1] && e >= s[1]) return a[0] + ((s[0] - a[0]) * (a[1] - e)) / (a[1] - s[1]);
      }
      return 195;
    },
    E = i.map((e, t) => (t ? "L" : "M") + e[0].toFixed(1) + " " + e[1].toFixed(1)).join("");
  ((b += sRibbon(E, { p: a ? ["#aab6ea", "#7684c8", "#cfd8f8"] : ["#ffffff", "#cfe0f5", "#f6faff"] }, a)),
    l > 0 &&
      (b += `<path d="${i
        .slice(0, r[l] + 1)
        .map((e, t) => (t ? "L" : "M") + e[0].toFixed(1) + " " + e[1].toFixed(1))
        .join(
          "",
        )}" fill="none" stroke="${a ? "#ffd86b" : "#ffc83d"}" stroke-width="5.5" stroke-dasharray="0.1 12" stroke-linecap="round"/>`));
  const y = [],
    v = (e, t, a) =>
      y.push({ y: t, h: `<g transform="translate(${e.toFixed(1)} ${t.toFixed(1)})">${a}</g>` });
  for (let e = 0, t = n - 110; t > 120; e++, t -= 62 + 34 * c(e)) {
    const a = g(t),
      s = c(e + 2) < 0.5 ? -1 : 1;
    let n = a + s * (105 + 55 * c(e + 4));
    ((n < 18 || n > 372) && (n = a - s * (105 + 55 * c(e + 4))),
      (n = Math.max(16, Math.min(374, n))),
      v(n, t, XD.pine(h, (82 + 52 * c(e + 6)) / 100)));
  }
  for (let e = 0, t = n - 330; t > 300; e++, t -= 300) {
    let a = g(t) + (e % 2 ? -1 : 1) * (120 + 20 * c(e + 11));
    ((a = Math.max(50, Math.min(340, a))), v(a, t + 4, XD.chalet(h, (64 + 18 * c(e + 13)) / 64, e)));
  }
  for (let e = 0, t = n - 250; t > 200; e++, t -= 190) {
    const a = g(t),
      s = e % 2 ? 1 : -1;
    v(Math.max(14, Math.min(376, a + 58 * s)), t, XD.lamp(h, 0.9));
  }
  for (let e = 0, a = n - 420; a > 380; e++, a -= 380) {
    const s = g(a),
      n = e % 2 ? 1 : -1;
    v(
      Math.max(30, Math.min(360, s + n * (70 + 30 * c(e + 31)))),
      a,
      e % 2
        ? `<g transform="scale(1.15)">${XD.shd(t, 20)}${SK.snowman.f({ m: t })}</g>`
        : XD.gift(h, 1, e) + `<g transform="translate(20 4)">${XD.gift(h, 0.7, e + 1)}</g>`,
    );
  }
  {
    const [e, s] = o[0],
      n = s + 40;
    ((b +=
      XD.mound(h, 195, n + 150, 260, 120) +
      `<path d="M${e} ${s + 6}C${e - 10} ${n + 40} 200 ${n + 80} 195 ${n + 190}" fill="none" stroke="${a ? "#7684c8" : "#cfe0f5"}" stroke-width="30" stroke-linecap="round"/><path d="M${e} ${s + 6}C${e - 10} ${n + 40} 200 ${n + 80} 195 ${n + 190}" fill="none" stroke="${a ? "#aab6ea" : "#ffffff"}" stroke-width="22" stroke-linecap="round"/>`),
      v(108, n + 70, XD.pond(h, 82, 28)),
      v(316, n + 92, XD.kiosk(h, 0.92)),
      v(70, n + 8, XD.lamp(h, 0.85)),
      v(262, n + 168, XD.lamp(h, 0.85)),
      v(30, n + 138, XD.pine(h, 0.95)),
      v(368, n + 12, XD.pine(h, 0.8)),
      v(372, n + 200, XD.pine(h, 1)),
      v(186, n + 28, XD.bush(h, 0.9, 0)),
      v(52, n + 190, XD.bush(h, 1, 1)),
      v(150, n + 150, XD.bush(h, 0.8, 2)),
      v(176, n + 112, `<g transform="scale(1.05)">${XD.shd(t, 20)}${SK.snowman.f({ m: t })}</g>`),
      v(40, n + 232, XD.fence(h, 120)),
      v(230, n + 232, XD.fence(h, 130)),
      v(
        170,
        n + 232,
        `<rect x="-5" y="-48" width="10" height="48" rx="3" fill="${a ? "#3a3a62" : "#4a4a6e"}"/><path d="M-6 -50h12" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cy="-56" r="9" fill="url(#sygl${t})"/><circle cy="-56" r="3.4" fill="#ffe08a"/>`,
      ),
      v(
        220,
        n + 232,
        `<rect x="-5" y="-48" width="10" height="48" rx="3" fill="${a ? "#3a3a62" : "#4a4a6e"}"/><path d="M-6 -50h12" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cy="-56" r="9" fill="url(#sygl${t})"/><circle cy="-56" r="3.4" fill="#ffe08a"/>`,
      ));
  }
  (y.sort((e, t) => e.y - t.y), (b += y.map((e) => e.h).join("")));
  {
    const [e, s] = o[XN()],
      n = ["#e8434f", "#f2b632", "#3b9be0", "#ffffff", "#e8434f", "#c25be0"];
    let i = "",
      r = "";
    for (let e = 0; e < 16; e++) {
      const s = e % 3,
        o = 0.15 + 0.55 * c(e + 20),
        l = [-14, -40, -64][s] - [32, 30, 26][s] * o * 0.85,
        d = [26, 21, 15][s] * (1 - o) * 0.9,
        f = ((2 * c(e + 40) - 1) * d).toFixed(1),
        u = l.toFixed(1);
      ((i += `<circle cx="${f}" cy="${u}" r="3.4" fill="${n[e % 6]}"/><circle cx="${(f - 1.1).toFixed(1)}" cy="${(u - 1.1).toFixed(1)}" r="1.1" fill="#fff" opacity=".7"/>`),
        a && (r += `<circle cx="${f}" cy="${u}" r="7" fill="url(#sygl${t})" opacity=".7"/>`));
    }
    const l =
      '<path d="M-22 -22Q0 -12 22 -26M-18 -48Q0 -38 18 -50M-12 -72Q0 -64 12 -74" fill="none" stroke="#ffd45a" stroke-width="1.6" stroke-dasharray="0.1 4.4" stroke-linecap="round"/>';
    ((b += `<g transform="translate(${e} ${s + 12}) scale(2.6)">${XD.shd(t, 30)}<rect x="-5" y="-16" width="10" height="16" rx="3" fill="url(#sywd${t})"/>${STIER(40, 26, -12, h.c[1])}${STIER(36, 21, -38, scMix(h.c[1], h.c[0], 0.5))}${STIER(32, 15, -62, h.c[0])}${SSNOW(40, 26, -12) + SSNOW(36, 21, -38) + SSNOW(32, 15, -62)}${l}${r}${i}${SHL(-8, -80, 4, 7, -20, 0.3)}<circle cx="0" cy="-98" r="16" fill="url(#sygl${t})"/><polygon points="${sStar(0, -98, 8.5, 4)}" fill="url(#systd${t})" stroke="#ffc83d" stroke-width="2.4" stroke-linejoin="round"/>${SHL(-2.4, -101, 1.6, 2.6, -20, 0.6)}</g>`),
      (b += `<g transform="translate(${e - 62} ${s + 22})">${XD.gift(h, 1.2, 0)}</g><g transform="translate(${e + 58} ${s + 24})">${XD.gift(h, 1.1, 1)}</g><g transform="translate(${e + 36} ${s + 34})">${XD.gift(h, 0.8, 2)}</g>`));
  }
  {
    const [e, s] = o[0],
      n = a ? "#6a4a5a" : "#a06a42";
    b += `<g transform="translate(${e} ${s})">${XD.shd(t, 30)}<rect x="-26" y="-8" width="5" height="12" rx="2" fill="${a ? "#3a2a40" : "#5a3a24"}"/><rect x="21" y="-8" width="5" height="12" rx="2" fill="${a ? "#3a2a40" : "#5a3a24"}"/><rect x="-32" y="-14" width="64" height="8" rx="4" fill="url(#sywd${t})"/><rect x="-30" y="-30" width="60" height="7" rx="3.5" fill="url(#sywd${t})"/><path d="M-20 -23v9M20 -23v9" stroke="${n}" stroke-width="4" stroke-linecap="round"/><path d="M-32 -15Q0 -21 32 -15" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-30 -31Q0 -38 30 -31" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>${SHL(-14, -28, 8, 1.4, 0, 0.4)}</g>`;
  }
  b += `<defs>${["#e8434f", "#f2b632", "#3b9be0", "#3fb36b", "#c25be0"].map((e, a) => `<radialGradient id="xbo${a}${t}" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="${scLt(e, 0.45)}"/><stop offset=".55" stop-color="${e}"/><stop offset="1" stop-color="${scDk(e, 0.35)}"/></radialGradient>`).join("")}<radialGradient id="xbof${t}" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="${a ? "#7a84c0" : "#e6ebf8"}"/><stop offset="1" stop-color="${a ? "#3d4580" : "#9aa5cc"}"/></radialGradient>${p("xcap", "#fbe7a0", "#b88a2a", 'x1="0" y1="0" x2="1" y2="0"')}</defs>`;
  for (let e = 0; e <= XN(); e++) {
    const [s, n] = o[e],
      i = e <= l,
      r = e > 0 && e % 2 == 0,
      c = r ? 17 : 13,
      d = n - c - 8;
    if (
      ((b += `<g><ellipse cx="${s}" cy="${n + 3}" rx="${c + 6}" ry="5" fill="url(#syshd${t})"/>${e === l ? `<circle cx="${s}" cy="${d}" r="${c + 17}" fill="#fff3b0" opacity="${a ? 0.5 : 0.42}" class="spulse"/>` : ""}${r ? `<circle cx="${s}" cy="${d}" r="${c + 8}" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="0.1 6.4" stroke-linecap="round" opacity=".95"/>` : ""}<path d="M${s} ${d - c - 1}v-6" stroke="#caa648" stroke-width="2"/><rect x="${s - 5}" y="${d - c - 6}" width="10" height="7" rx="2" fill="url(#xcap${t})"/><circle cx="${s}" cy="${d}" r="${c}" fill="url(#${i ? "xbo" + (e % 5) : "xbof"}${t})"/>${i ? `<path d="M${s - c + 1.5} ${d + 2}Q${s} ${d + 0.55 * c} ${s + c - 1.5} ${d + 2}" fill="none" stroke="#fff" stroke-width="2.2" opacity=".5"/>` : ""}${SHL(s - 0.34 * c, d - 0.4 * c, 0.3 * c, 0.17 * c, -30, 0.75)}${sPill(s, n + 5, e || "Départ", i, e ? 22 : 50, t)}</g>`),
      r)
    ) {
      const t = i ? XTL()[e / 2 - 1].t : "ch." + e / 2,
        n = Math.round(6.1 * t.length + 18),
        o = (s < 195 ? 1 : -1) > 0 ? s + c + 12 : s - c - 12 - n;
      b += `<g><rect x="${o}" y="${d - 9}" width="${n}" height="18" rx="9" fill="${a ? "#161a4a" : "#fff"}" opacity="${a ? 0.82 : 0.93}"/><text x="${o + n / 2}" y="${d + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="${i ? (a ? "#ffd86b" : "#9a6200") : a ? "#aab6f0" : "#6a74a6"}">${t}</text></g>`;
    }
  }
  return `<svg id="${a ? "smapn" : "smap"}" class="${a ? "smn" : "smd"}" viewBox="0 0 390 ${n}" style="overflow:visible"${a ? ' aria-hidden="true"' : ` role="img" aria-label="Carte de Noël : étape ${l} sur ${XN()}"`}>${b}</svg>`;
}
function xHud(e) {
  const t = e.xp || 0;
  return `<header class="top shud"><div class="shc" data-a="sstory" role="button" tabindex="0" aria-label="Changer d’histoire"><h1>Histoire</h1><small>Un noël pour Zeni · étape ${t} / ${XN()} ▾</small><span class="sty-bar"><b style="width:${((t / XN()) * 100).toFixed(1)}%"></b></span></div><div class="sht"><div class="chip" title="Bulles">🫧 ${FLX()}</div><button class="shb" data-a="sbook" aria-label="Relire l’histoire"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z"/><path d="M5 20.5A2.5 2.5 0 0 0 7.5 23H19v-5"/><path d="M9 8h6"/></svg></button><button class="plfab${PLK && !PLPA ? " on" : ""}" data-a="plr" aria-label="Lecteur de musique"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg></button></div></header>`;
}
function xBar(e) {
  const t = xDust(e),
    a = (e.xp || 0) >= XN(),
    s = Math.floor(t / 10),
    n = t % 10,
    o = `<span class="orb xm" aria-hidden="true"><i>🎄</i>${UNL() ? "" : `<span class="ring">${Array.from({ length: n }, (e, t) => `<u class="on" style="--a:${(360 * t) / n}deg"></u>`).join("")}</span>`}</span>`;
  return `<div class="sbar" id="sbar"><div class="sbi"><span class="sdr">${o}<b role="img" aria-label="${UNL() ? "sapins illimités" : s + " sapin" + (s > 1 ? "s" : "") + ", " + n + " boule" + (n > 1 ? "s" : "") + " de Noël sur 10 pour le suivant"}">${UNL() ? "∞" : s}<em>${UNL() ? "" : s > 1 ? "sapins" : "sapin"}</em></b></span>${a ? "<small>Joyeux Noël</small>" : ""}</div><button class="btn${!a && t < 10 ? " low" : ""}" data-a="sgo" ${a || sBusy ? "disabled" : ""}>Avancer</button></div>`;
}
function xGo() {
  if (sBusy) return;
  const e = styRead();
  if (((mt = "m"), (e.xp || 0) >= XN())) return sMsg("Joyeux Noël, Zeni.");
  if (xDust(e) < 10) {
    const t = 10 - (xDust(e) % 10);
    return sMsg(
      "Il faut un sapin (10 boules de Noël) : encore " +
        t +
        " boule" +
        (t > 1 ? "s" : "") +
        ". Termine des niveaux de Noël dans les jeux.",
    );
  }
  sBusy = !0;
  const t = e.xp || 0;
  ((e.xp = t + 1), styWrite(e));
  const a = $("#sbar button");
  (a && (a.disabled = !0), sWalk(t, e.xp, () => xArrive(e.xp)));
}
function xArrive(e) {
  sBusy = !1;
  const t = e % 2 == 0,
    a = 1 + (t ? (XN() === e ? 19 + ("reg" === st.get("xm:mode", "") ? 100 : 0) : 4) : 0);
  if (((fl += a), st.set("fl", fl), !$("#smap"))) return void (t && (xFr = e));
  (sfx(t ? 784 : 660, 0.5), vib([20, 40, 20]), dayScreen());
  const M3 = XMS(),
    s = {
      [M3[0]]: "Les décorations de Noël sont débloquées dans la boutique de l’aquarium.",
      [M3[1]]: "Le Poisson Père Noël t’attend dans la boutique de l’aquarium.",
      [M3[2]]: "Le fond « Nuit de Noël » et le Poisson sapin de Noël sont débloqués pour l’aquarium.",
    }[e];
  t
    ? xChOpen(e, `<p class="sfr-g">+${a} 🫧</p>` + (s ? `<p class="sfr-g">🎁 ${s}</p>` : ""))
    : ((mt = "m"), sMsg("+1 🫧 · étape " + e));
}
((act.sstory = () => {
  const e = styRead(),
    t = sxOn(),
    a = sxOk(e);
  sOv(
    `<small>Choisir l’histoire</small><div class="sch"><button class="sck${t ? "" : " on"}" data-a="spick" data-v="main"><b>Le voyage de Zeni</b><small>${CHP[sCh(e.p)].t} · étape ${e.p} / ${SMX}</small></button><button class="sck${t ? " on" : ""}" data-a="spick" data-v="xm"${a ? "" : " disabled"}><b>🎄 Un noël pour Zeni</b><small>${a ? "Étape " + (e.xp || 0) + " / " + XN() : xmasOn() ? "Se débloque à l’étape 10 du voyage (tu es à l’étape " + e.p + ")" : "🔒 Disponible le 1er décembre"}</small></button></div>`,
    "Fermer",
  );
}),
  (act.spick = (e) => {
    "xm" === e && sxOk(styRead()) && xmSnap();
    ("xm" !== e || sxOk(styRead())) && (st.set("sty:s", "xm" === e ? "xm" : "main"), dayScreen());
  }));
const xVig = (e) => {
  const t = e / 14,
    a = scMix("#1b2150", "#8a5070", t),
    s = scMix("#2a2f70", "#e8a868", t),
    n = "xv" + e;
  let o = "";
  for (let e = 0; e < 14; e++)
    o += `<circle cx="${(300 * (0.5 * Math.sin(91.7 * e) + 0.5)) | 0}" cy="${(70 * (0.5 * Math.sin(37.3 * e) + 0.5)) | 0}" r="1.3" fill="#fff" opacity=".8"/>`;
  return `<svg class="bkv" viewBox="0 0 300 96" aria-hidden="true"><defs><linearGradient id="${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${s}"/></linearGradient></defs><rect width="300" height="96" rx="14" fill="url(#${n})"/>${o}<ellipse cx="150" cy="104" rx="190" ry="30" fill="#f4f8ff"/><g>${CHK.pine(70, 92, 64, "#1d4a44", "#2a6a5c", 1)}${CHK.pine(235, 94, 76, "#1d4a44", "#2a6a5c", 1)}${CHK.pine(160, 96, 48, "#1d4a44", "#2a6a5c", 1)}</g><circle cx="${70 + 160 * t}" cy="${60 - 10 * t}" r="${3 + 5 * t}" fill="#ffd45a" opacity="${0.35 + 0.65 * t}"/></svg>`;
};
function xBookS() {
  const e = styRead(),
    t = [];
  for (let a = 2; a <= (e.xp || 0); a += 2) t.push(a);
  const a = t.length < XN() / 2 ? 2 * (t.length + 1) : 0,
    /* pages illustrées du conte (XPG) quand elles existent, sinon l’ancienne page du chapitre */
    xg = (n) => "undefined" != typeof XPG && XPG[n],
    xc = (e) => (XTL()[e / 2 - 1] || {}).n,
    s = [{ k: "cov" }];
  let r = 0;
  xg(0) ? XPG[0].forEach((_, p) => s.push({ k: p ? "frx" : "pro", x: 0, p })) : s.push({ k: "pro" });
  t.forEach((e) => {
    const c = xc(e);
    r = s.length;
    xg(c) ? XPG[c].forEach((_, p) => s.push({ k: p ? "frx" : "fr", n: e, x: c, p })) : s.push({ k: "fr", n: e });
  });
  s.push(a ? { k: "lk", n: a } : { k: "end" });
  return {
    ks: t,
    r,
    P: s,
    tab: "daily",
    bk: bk("day"),
    pg: (e, t, a) =>
      null != e.x
        ? `<div class="bki"><span class="bke">${e.x ? "ch." + e.n / 2 + " · " + XTL()[e.n / 2 - 1].t : "Prologue"}</span><div class="xbv"><svg viewBox="0 0 300 210">${pcR(XPG[e.x][e.p][0]("b" + e.x + "_" + e.p), "w" + e.x + "_" + e.p)}</svg></div><p class="bkt">${XPG[e.x][e.p][1]}</p>${a}</div>`
        : "cov" === e.k
        ? `<div class="bki"><svg viewBox="-32 -34 64 68" width="64" height="68" aria-hidden="true"><path d="M0 -30L-20 -4H-9L-24 18H-6V28H6V18H24L9 -4H20Z" fill="#2f8a62" stroke="#bfe9cf" stroke-width="2.4" stroke-linejoin="round"/><circle cx="-6" cy="2" r="3.4" fill="#e8434f"/><circle cx="8" cy="12" r="3.4" fill="#f2b632"/><polygon points="${sStar(0, -32, 7, 3.2)}" fill="#ffd45a"/></svg><h2>Un noël pour Zeni</h2><p>quinze chapitres, de Noël au Nouvel An</p><p class="bkh">Fais glisser ou touche un bord pour ouvrir</p></div>`
        : "pro" === e.k
          ? `<div class="bki"><span class="bke">Prologue</span>${xVig(0)}<p class="bkt">${XPRO}</p>${a}</div>`
          : "fr" === e.k
            ? `<div class="bki"><span class="bke">ch.${e.n / 2} · ${XTL()[e.n / 2 - 1].t}</span>${xVig(Math.round(((e.n / 2 - 1) * 14) / (XN() / 2 - 1)))}<p class="bkt">${XTL()[e.n / 2 - 1].x}</p>${a}</div>`
            : "lk" === e.k
              ? `<div class="bki"><span class="bke">ch.${e.n / 2}</span><p class="bkt" style="margin-top:34px">Cette page s’écrira plus loin dans la nuit, quand Zeni y sera arrivé.</p>${a}</div>`
              : `<div class="bki"><span class="bke">Joyeux Noël</span><p class="bkt" style="margin-top:34px">Bonne nuit, Zeni. Chaque jour est un cadeau : celui-ci, tu l’as ouvert tout entier.</p>${a}</div>`,
  };
}
