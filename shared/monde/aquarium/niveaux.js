setInterval(aqLit, 350);
const AQT = [
  [830, 530],
  [2150, 1200],
];
const AQR3 = [5, 10];
const aqWinter = () => UNL() || Date.now() >= new Date(2027, 0, 9, 10).getTime();
const aqFC = (e) =>
  e.pk ? "pol" : e.lk || e.ev ? "ev" : e.mar || ["hippo", "raie", "tortue", "meduse", "raieaur"].includes(e.id) ? "mar" : "fish";
const AQFG = [
  ["fish", "Poissons"],
  ["mar", "Animaux marins"],
  ["pol", "Pack Polaire"],
  ["ev", "Événements"],
];
/* Ordre de déblocage des 60 paliers de l'aquarium (système d'XP : niveaux-xp.js) :
   AQPAL[n - 1] = id de l'espèce débloquée au palier n. Un poisson par palier, un animal marin aux paliers 5, 10… 60.
   Hors paliers : Pack Polaire, Pack Crustacés, poissons d'événement, récompenses de la pêche. */
const AQPAL = [
  "rouge", "danio", "clown", "neon", "hippo",  // 1–5
  "platy", "archer", "cardinal", "molly", "loutre",  // 6–10
  "betta", "cory", "globe", "hachette", "tortue",  // 11–15
  "kombucha", "coffre", "ange", "gramma", "axolotl",  // 16–20
  "rasbora", "lanterne", "limace", "devil", "raie",  // 21–25
  "papillon", "gourami", "mandarin", "mainrouge", "meduse",  // 26–30
  "chirurgien", "discus", "perroquet", "levres", "seiche",  // 31–35
  "hockey", "volant", "rascasse", "ancistrus", "lamantin",  // 36–40 (hockey = le duo, voir AQGRP)
  "lune", "pompidou", "flowerhorn", "channa", "manchot",  // 41–45
  "scie", "savon", "royal", "napoleon", "requinb",  // 46–50 (le lumignon se débloque par le mode histoire)
  "galaxie", "ananas", "urano", "trompette", "pieuvre",  // 51–55
  "fleurdelise", "dragonf", "bettagal", "regalec", "cachalot",  // 56–60 (Fleurdelisé : idée, nom et description de l'utilisateur)
];
/* Poissons qui s'achètent ensemble (demandé le 24 déc. 2026). La clé est celui qui est dans AQPAL ; les autres se débloquent au même
   palier. x = prix du groupe (0,8 = un poisson, 1,6 = un animal marin, voir niveaux-xp.js) ; ro = son rôle, au-dessus de son nom ;
   v = place de chacun sur le dessin et dans l'aperçu 3D [x, y, taille, 1 = regarde à gauche].
   Un joueur qui a déjà l'un d'eux le garde : le groupe disparaît, et chaque poisson qui lui manque s'achète seul, à sa part du prix. */
const AQGRP = {
  hockey: {
    n: "Duo de hockey",
    ids: ["hockey", "gardien"],
    ro: ["Le hockeyeur", "Le gardien de but"],
    x: 1.6,
    d: "Le hockeyeur tire, le gardien arrête. Ils arrivent ensemble, prêts pour la mise au jeu.",
    v: [[-2.5, -3, 0.56], [38.5, 9.5, 0.56, 1]],
    v3: [[0, 0, 0], [1.62, -0.42, 0.3, 1]],
  },
};
const aqGr = (id) => Object.values(AQGRP).find((g) => g.ids.includes(id));
/* le groupe de ce poisson, seulement si le joueur n'en a encore aucun */
const aqGrN = (id, e) => {
  const g = aqGr(id),
    f = (e || aqRead()).f || {};
  return g && !g.ids.some((i) => f[i]) ? g : null;
};
/* tous les poissons du groupe dans un seul dessin (carte de la boutique, chemin des paliers) */
const aqGrSVG = (g) =>
  `<svg viewBox="0 -8 84 64" aria-hidden="true">${g.ids
    .map((id, i) => {
      const [x, y, k, m] = g.v[i],
        s = fishSVG(FISH.find((f) => f.id === id)).replace(/^<svg[^>]*>|<\/svg>$/g, "");
      return `<g transform="translate(${m ? x + 84 * k : x} ${y}) scale(${m ? -k : k} ${k})">${s}</g>`;
    })
    .join("")}</svg>`;
function aqSpent(e) {
  let t = 0,
    a = 0;
  return (
    FISH.forEach((a) => {
      e && e.f && e.f[a.id] && !(e.vf && e.vf[a.id]) && (t += +(a.p0 ?? a.p) || 0);
    }),
    DECO.forEach((t) => {
      e && e.d && void 0 !== e.d[t.id] && !(e.vd && e.vd[t.id]) && (a += +(t.p0 ?? t.p) || 0);
    }),
    { f: t, d: a }
  );
}
function aqTier(e) {
  if (UNL()) return 3;
  const t = aqSpent(e);
  let a = 1;
  for (const [e, s] of AQT) {
    if (!(t.f >= e && t.d >= s)) break;
    a++;
  }
  return a;
}
function aqNeed(e, t) {
  if (!e || UNL() || e.lk) return 0;
  if ("w" === t && "spatial" === e.id) return 2;
  if ("f" === t) {
    if ((e.sw && !e.pk) || ["hippo", "discus", "raie", "lune", "tortue", "hockey", "gardien"].includes(e.id)) return 2;
    if ("royal" === e.id) return 3;
    if ("meduse" === e.id) return Date.now() < new Date(2026, 10, 16).getTime() ? 0 : 3;
  }
  return 0;
}
const aqTL = (e, t, a) => {
  const s = aqNeed(e, t);
  return s && aqTier(a || aqRead()) < s ? s : 0;
};
const aqHid = (e, t, a) =>
  "d" === t && (("winter" === e.g && !aqWinter()) || e.ch) && void 0 === (a || aqRead()).d[e.id];
function aqRewards(e) {
  const t = aqSpent(e),
    a = e.lr || {};
  let s = 0,
    n = !1;
  if (
    ([
      [0, 0, t.f],
      [0, 1, t.d],
      [1, 0, t.f],
      [1, 1, t.d],
    ].forEach(([e, t, o]) => {
      const i = e ? AQT[e - 1][t] : 0,
        r = AQT[e][t];
      [1, 2].forEach((l) => {
        const c = e + "" + t + l;
        !a[c] && o >= i + ((r - i) * l) / 3 && ((a[c] = 1), (n = !0), UNL() || (s += AQR3[l - 1]));
      });
    }),
    n)
  ) {
    const t = e.lt || 1,
      n = aqTier(e);
    if (((e.lr = a), (e.lt = n), aqSave(e), s)) {
      ((fl += s), st.set("fl", fl));
      const e = document.querySelector(".aqhd .chip");
      e && (e.textContent = "🫧 " + FLX());
    }
    if (((mt = "m-aq"), n > t))
      msg(
        "✦ Aquarium " +
          n +
          " débloqué ! De nouveaux poissons t’attendent à la boutique." +
          (s ? " +" + s + " 🫧" : ""),
      );
    else if (s) {
      const e = "✦ Palier atteint : +" + s + " 🫧";
      (msg(e),
        setTimeout(() => {
          const t = $("#m-aq");
          t && t.textContent === e && (t.textContent = "");
        }, 5e3));
    }
    (s || n > t) && (sfx(880, 0.3), setTimeout(() => sfx(1175, 0.4), 140));
  }
}
function aqLvHTML(e) {
  const m = typeof AQMD === "function" ? AQMD() : "a",
    a = aqSpent(e),
    last = "c" === m,
    n = AQT["b" === m ? 1 : 0],
    num = { a: 1, b: 2, c: 3 }[m] || 1,
    bar = (ic, v, k) => {
      const r = n[k],
        l = last ? 1 : Math.max(0, Math.min(1, v / r));
      return `<div class="aqlb"><i>${ic}</i><div class="aqlt"><span style="width:${(100 * l).toFixed(1)}%"></span><em style="left:33.3%" class="${l >= 1 / 3 ? "ok" : ""}"></em><em style="left:66.6%" class="${l >= 2 / 3 ? "ok" : ""}"></em></div></div>`;
    };
  return `${last ? '<b class="aqln">Palier max</b>' : ""}${bar("🐟", a.f, 0)}${bar("🪸", a.d, 1)}`;
}
const aqStatus0 = aqStatus;
