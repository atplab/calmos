// La ville du Récif, la deuxième : quinze déménagements où l'on bricole les murs (bricole.js), trois maisons à elle, sa grande place. Des données, comme lagon.js.
const PAPIERS = { // les papiers peints : leur couleur, pour le rouleau ; leur nom, pour les lecteurs d'écran
  gorgones: ["#f4c9ba", "aux coraux roses"], bulles: ["#b8dbd9", "aux bulles bleues"], bancs: ["#f5dba6", "aux poissons jaunes"], ecailles: ["#c9dec4", "aux écailles vertes"], jardin: ["#f1e6cc", "aux feuilles"], oursins: ["#d7c5de", "aux oursins lilas"],
};
/* une maison peinte : son dessin du soir (200 × 240) derrière, ses pièces devant, le mur à part pour pouvoir changer de papier ou de fresque.
   a : le début du nom de ses images, r pour le Récif, t pour l'Atlantide, e pour les Étoiles. F : le tour et les coins d'une maison qui n'est pas un rectangle. porte : son milieu, sa largeur, sa hauteur, son pas (229 : le sol) */
const maisonPeinte = (id, nom, cols, rows, z, ox, oy, porte, P, a = "r", F = null) => {
  const W = cols * CW, H = rows * CH, r = 26, fac = [-ox * z, -oy * z, 200 * z, 240 * z], dedans = F ? F.d : `M${r} 0H${W - r}Q${W} 0 ${W} ${r}V${H - r}Q${W} ${H} ${W - r} ${H}H${r}Q0 ${H} 0 ${H - r}V${r}Q0 0 ${r} 0Z`;
  const M = { id, nom, W, H, haut: oy * z * 0.86, marge: Math.max(ox, 200 - ox - W / z) * z * 0.8, P, murs: a, dedans };
  M.P.forEach((p, i) => { p.i = i; p.M = M; p.papier = "miel"; p.coins = F ? F.coins[i] : [[0, 0], [cols - 1, 0], [cols - 1, rows - 1], [0, rows - 1]].map(([c, l]) => (p.c === c && p.r === l ? r : 0)); }); M.bas = rows - 1;
  const im = (st = "") => `<img alt="" draggable="false" src="${IU(`${a}-soir-${id}`)}" style="position:absolute;left:${fac[0]}px;top:${fac[1]}px;width:${fac[2]}px;height:${fac[3]}px;max-width:none;${st}">`, svg = (h) => `<svg style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible" viewBox="0 0 ${W} ${H}">${h}</svg>`;
  M.ouverte = () => { const n = "r" + ++nid; return `${im()}<div class="murs" style="width:${W}px;height:${H}px">${P.map((p) => `<div data-mur="${p.i}" style="left:${p.c * CW}px;top:${p.r * CH}px;border-radius:${p.coins.map((c) => c + "px").join(" ")}">${a === "r" ? `<img alt="" src="${IU("r-mur-nu")}">` : ""}<div class="pap"></div><img alt="" class="pie" src="${IU(`${a}-piece-${id}-${p.i}`)}"></div>`).join("")}</div>${svg(`<clipPath id="${n}"><path d="${dedans}"/></clipPath><g clip-path="url(#${n})">${M.P.map((p) => { const x = (p.c + 1) * CW; return P.some((q) => q.c === p.c + 1 && q.r === p.r) ? `<rect x="${x - 7}" y="${p.r * CH}" width="14" height="${CH}" fill="#c9a07c"/><rect x="${x - 7}" y="${p.r * CH}" width="3" height="${CH}" fill="#ecd0a8"/><rect x="${x + 3}" y="${p.r * CH}" width="4" height="${CH}" fill="#17324c" opacity=".14"/>` : ""; }).join("")}<path d="${dedans}" fill="none" stroke="#17324c" stroke-width="16" opacity=".14"/></g><path d="${dedans}" fill="none" stroke="#fffaf0" stroke-width="7"/>`)}`; };
  M.dx = fac[0] + fac[2] / 2 - W / 2; M.pied = (229 - oy) * z - H; M.seuil = [(porte[0] - ox) * z, ((porte[3] || 229) - oy) * z, (porte[1] * z) / 128, (porte[2] * z) / 250]; M.fermee = () => im(); M.nuit = (o) => (o < 0.3 ? "" : svg(`<path d="${dedans}" fill="#0d2a58" opacity="${o}"/>`)); M.soir = 1;
  MAISONS[id] = M;
};
maisonPeinte("arrosoir", "L’arrosoir", 2, 2, 7.4, 36, 92, [96, 38, 56], [{ c: 0, r: 0, hublot: 140, etagere: [272, 372] }, { c: 1, r: 0, hublot: 272 }, { c: 0, r: 1, etagere: [36, 174] }, { c: 1, r: 1, hublot: 264 }]);
maisonPeinte("tasses", "Les trois tasses", 1, 3, 8.4, 77.2, 49, [97, 37, 54], [{ c: 0, r: 0, hublot: 192 }, { c: 0, r: 1, hublot: 100, etagere: [214, 352] }, { c: 0, r: 2, etagere: [34, 172] }]);
maisonPeinte("malle", "La malle", 3, 1, 7.2, 20, 150, [114, 40, 62], [{ c: 0, r: 0, hublot: 118, etagere: [226, 356] }, { c: 1, r: 0, etagere: [122, 262] }, { c: 2, r: 0, hublot: 238 }]);
/* le papier d'une pièce quand il n'y a rien à y faire */
const PAPIER0 = { arrosoir: ["gorgones", "bancs", "ecailles", "jardin"], tasses: ["bulles", "jardin", "oursins"], malle: ["oursins", "bancs", "gorgones"] };
/* nus : les murs à tapisser ; pap : les papiers proposés ; guir : la guirlande est dans la boîte à outils ; images : ce qu'un cadre peut montrer, touché ;
   soif : les plantes ont soif ; panne : tout est noir tant qu'il n'y a pas de lumière ; refait : la maison est déjà meublée, il n'y a que ses murs à refaire */
const RECIF = (() => {
  const B = "bateau", U = "bulles", C = "canape", R = "regard", E = "boutique", M = "maison", S = "surprise";
  return [
    { m: "tasses", qui: ["r-platy"], e: [["murbleu", 0], ["doudou", 0]], n: 5, s: [B, M, S], cale: { n: 4 }, cadre: 0, nus: [2, 1, 0], pap: ["bulles", "bancs", "gorgones"], mot: "« Ici, les murs sont à nous ! »" },
    { m: "malle", qui: ["r-gramma"], e: [["murjaune", 0], ["tresor", 0]], plus: "doudou", n: 6, s: [B, U, M, S], cale: { n: 5 }, cadre: 1, nus: [0, 1, 2], pap: ["oursins", "bancs", "ecailles"] },
    { m: "arrosoir", qui: ["r-ananas"], e: [["photo", 0], ["vue", 0]], plus: "noir", n: 8, s: [B, C, M, S], cale: { n: 5, p: 1 }, cadre: "R17", nus: [3, 1], pap: ["jardin", "gorgones", "bulles"], images: [0, 2] },
    { m: "tasses", qui: ["r-betta"], e: [["pareil", 0], ["etoiles", 0]], n: 7, s: [R, B, M], cale: { n: 6, f: 1 }, cadre: 2, nus: [2, 1, 0], pap: ["gorgones", "jardin", "bulles"] },
    { m: "arrosoir", qui: ["papillon", "papillon"], e: [["murlilas", 0], ["photo", 1], ["ensemble", 0]], n: 9, s: [C, M, S], cale: { n: 4 }, cadre: "R19", nus: [2, 3, 0, 1], pap: ["oursins", "jardin", "bancs"], images: [1, 3], refait: 1, mot: "« On ne déménage pas : on refait tout ! »", dit: "Les meubles sont déjà là. Il reste les <b>murs</b>." },
    { m: "malle", qui: ["globe"], e: [["guirtable", 0], ["amis", 0]], plus: "bocal", n: 7, s: [B, U, M], cale: { n: 5, marche: 1 }, cadre: 3, nus: [1], pap: ["bulles", "ecailles", "bancs"], guir: 1 },
    { m: "arrosoir", qui: ["pieuvre"], e: [["varie", 0], ["lecture", 0], ["vertige", 0]], n: 9, s: [E, B, M, S], dur: E, cale: { n: 6 }, cadre: 0, nus: [2, 3, 0, 1], pap: ["gorgones", "bulles", "jardin", "bancs"], guir: 1 },
    { m: "tasses", qui: ["axolotl"], e: [["soif", 0], ["leger", 0]], plus: "noir", n: 8, avec: ["olivier", "plante"], s: [B, C, M], cale: { n: 6, p: 1 }, cadre: 1, nus: [1], pap: ["jardin", "bulles", "ecailles"], guir: 1, soif: 1 },
    { m: "malle", qui: ["clown", "r-platy"], e: [["murrose", 0], ["photo", 1], ["chacun", 0]], n: 9, s: [B, U, C, M], dur: C, cale: { n: 6, p: 1 }, cadre: "R23", nus: [0, 2], pap: ["gorgones", "oursins", "bancs"], images: [2, 0], guir: 1 },
    { m: "arrosoir", qui: ["mandarin"], e: [["guirlit", 0], ["fete", 0], ["danse", 0]], n: 9, s: [B, M, S], cale: { n: 6, f: 1 }, cadre: 3, nus: [], pap: ["bulles", "gorgones", "jardin"], guir: 1, panne: 1, mot: "« Oh non, une panne de courant ! »" },
    { m: "tasses", qui: ["r-gramma"], p: ["r-gramma"], e: [["murpetit", 1], ["veilleuse", 1], ["voisin", 0]], n: 8, s: [B, E, M], cale: { n: 6 }, cadre: "R25", nus: [1, 0], pap: ["bulles", "oursins", "jardin"], guir: 1 },
    { m: "malle", qui: ["hippo"], e: [["murjardin", 0], ["soif", 0], ["tresor", 0]], n: 9, avec: ["olivier", "bouquet"], s: [B, C, M, S], cale: { n: 6, f: 1 }, cadre: 0, nus: [0, 1], pap: ["jardin", "ecailles", "gorgones"], guir: 1, soif: 1 },
    { m: "arrosoir", qui: ["perroquet", "papillon"], e: [["photobanc", 1], ["bocal", 0], ["guirtable", 1]], n: 10, s: [E, U, M, S], dur: U, cale: { n: 6 }, cadre: "R27", nus: [2, 3], pap: ["bancs", "jardin", "bulles"], images: [1, 3], guir: 1 },
    { m: "arrosoir", qui: ["r-ananas", "r-ananas"], p: ["r-ananas", "r-ananas"], e: [["fratrie", 2], ["murvert", 3], ["guirpetit", 2], ["velo", 1]], n: 11, s: [B, C, U, M], cale: { n: 7, p: 1 }, cadre: "R28", nus: [3, 1], pap: ["ecailles", "bancs", "gorgones"], guir: 1 },
    { m: "tasses", qui: ["r-ange", "r-ange"], e: [["murpetit", 0, "On veut des murs bleus pour le petit."], ["voisin", 1], ["veilleuse", 1, "On laissera une lueur pour le petit."]], n: 8, s: [B, M], cale: { n: 6 }, cadre: "R29", nus: [1, 0], pap: ["bulles", "jardin", "oursins"], guir: 1, naissance: "r-ange", mot: "« On prépare la chambre du petit ! »" },
  ];
})();
FOYERS.push(...RECIF); RECIF.forEach((q, i) => q.s.includes("surprise") && SURPRISES.push(NL + i));
Object.assign(NOMS_FOYERS, { 19: "des poissons-papillons", 23: "du clown et du platy", 25: "du gramma et de son petit", 27: "du perroquet et du papillon", 28: "de la famille ananas", 29: "des poissons-anges" });
{
  /* ce que les murs peuvent combler. m.mur(p) : le papier de la pièce ; m.guir(p) : une guirlande y pend ; m.image() : ce que montre le cadre ; m.bu() : les plantes sont arrosées */
  const la = (m, t, f) => m.de(t).some((o) => f(o.p, o)), mur = (t, p, v = t) => ({ v: [v], ok: (m) => !!m.mur && la(m, t, (q) => m.mur(q) === p), mur: p });
  Object.assign(ENVIES, {
    murbleu: { ...mur("lit", "bulles"), d: ["Je dors mieux entre des murs bleus."], a: "Le papier <b>bleu</b> dans la pièce du lit.", o: "Comme au fond de l’eau !" },
    murjaune: { ...mur("table", "bancs"), d: ["Pour manger, je veux une pièce couleur de soleil."], a: "Le papier <b>jaune</b> dans la pièce de la table.", o: "Il fait beau ici !" },
    murlilas: { ...mur("lit", "oursins"), d: ["On rêve d’une chambre lilas."], a: "Le papier <b>lilas</b> dans la pièce du lit.", o: "Que c’est doux !" },
    murrose: { ...mur("lit", "gorgones"), d: ["Une chambre rose corail, ça me ferait plaisir."], a: "Le papier <b>rose</b> dans la pièce du lit.", o: "J’adore ce rose !" },
    murjardin: { ...mur("table", "jardin"), d: ["J’aimerais manger au milieu des feuilles."], a: "Le papier <b>à feuilles</b> dans la pièce de la table.", o: "Un vrai pique-nique !" },
    murpetit: { ...mur("petitlit", "bulles"), d: ["Je veux des bulles sur mes murs !"], a: "Le papier <b>à bulles</b> dans la pièce du petit lit.", o: "Plein de bulles !" },
    murvert: { ...mur("petitlit", "ecailles"), d: ["Notre chambre, on la veut toute verte !"], a: "Le papier <b>vert</b> dans la pièce des petits lits.", o: "Verte de partout !" },
    pareil: { v: [], ok: (m) => !!m.mur && m.M.P.every((p) => m.mur(p) !== "nu" && m.mur(p) === m.mur(m.M.P[0])), d: ["J’aime quand tout va ensemble : le même papier partout."], a: "Le <b>même papier</b> dans toutes les pièces.", o: "Tout est assorti !" },
    varie: { v: [], ok: (m) => !!m.mur && m.M.P.every((p) => m.mur(p) !== "nu") && new Set(m.M.P.map(m.mur)).size === m.M.P.length, d: ["Une couleur par pièce, sinon je me perds !"], a: "Un papier <b>différent</b> dans chaque pièce.", o: "Je ne me perdrai plus !" },
    guirtable: { v: ["table"], ok: (m) => !!m.guir && la(m, "table", m.guir), d: ["On soupera sous les lampions !"], a: "Une <b>guirlande</b> dans la pièce de la table.", o: "Comme à la fête !", guir: 1 },
    guirlit: { v: ["lit"], ok: (m) => !!m.guir && la(m, "lit", m.guir), d: ["Je veux m’endormir sous mille petites lumières."], a: "Une <b>guirlande</b> dans la pièce du lit.", o: "On dirait des étoiles !", guir: 1 },
    guirpetit: { v: ["petitlit"], ok: (m) => !!m.guir && la(m, "petitlit", m.guir), d: ["On veut des lampions au-dessus de nos lits !"], a: "Une <b>guirlande</b> dans la pièce des petits lits.", o: "Ça brille !", guir: 1 },
    photo: { v: ["lit", "tableau"], ok: (m) => !!m.image && m.image() === "photo" && la(m, "tableau", (p) => m.de("lit").some((l) => l.p === p)), d: ["Notre photo, je veux la voir en me réveillant."], a: "Le <b>cadre</b> dans la pièce du lit. Touche-le pour changer d’image.", o: "C’est nous, là !" },
    photobanc: { v: ["banc", "tableau"], ok: (m) => !!m.image && m.image() === "photo" && la(m, "tableau", (p) => m.de("banc").some((l) => l.p === p)), d: ["Notre photo irait si bien près du banc."], a: "Le <b>cadre</b> dans la pièce du banc. Touche-le pour changer d’image.", o: "On est beaux !" },
    soif: { v: ["plante"], ok: (m) => !!m.bu && m.de("plante").length > 0 && m.bu(), d: ["Mes plantes ont soif après ce long voyage."], a: "<b>Touche</b> chaque plante, une fois posée, pour l’arroser.", o: "Elles revivent !" },
  });
  Object.assign(RANG, { pareil: 0, varie: 0, murbleu: 1, murlilas: 1, murrose: 1, murjaune: 1, murjardin: 1, murpetit: 1, murvert: 3, photo: 4, photobanc: 6, guirtable: 7, guirlit: 7, guirpetit: 7, soif: 8 });
  for (const [i, n, c, e] of [["r-platy", "du platy", "gai", ["doudou"]], ["r-gramma", "du gramma royal", "secret", ["tresor"]], ["r-ananas", "du poisson-ananas", "tendre", ["vue"]], ["r-betta", "du betta lilas", "coquet", ["etoiles"]], ["r-ange", "du poisson-ange", "doux", ["vue"]]]) HABITANTS.push({ i, n, c, e, ville: 2 });
}
/* les trouvailles du Récif, et de quoi décorer sa grande place */
for (const [id, n, w, vie] of [["lanternefleur", "la fleur-lanterne", 116, "brille"], ["tournelunes", "les tourne-lunes", 104, "balance"], ["puits", "le puits aux vœux", 104, "brille"], ["camping", "le petit camping", 158, "bulle"], ["geode", "la géode bleue", 104, "brille"], ["grenouille", "la grenouille de pierre", 112, "saute"], ["koinobori", "les carpes au vent", 118, "balance"], ["bascule", "la fontaine de bambou", 130, "bulle"]]) MEUBLES[id] = { id, i: "r-" + id, n, w, ht: w / T["r-" + id], g: "sol", t: ["rare"], vie, rare: 3, cases: { w: 2, h: 2, t: "" } };
const TROUVAILLES2 = Object.values(MEUBLES).filter((m) => m.rare === 3).map((m) => m.id);
for (const [id, n, w, vie] of [["arche", "l’arche", 150, "brille"], ["pagode", "la pagode", 68, "brille"], ["serre", "la serre", 168, "brille"], ["poste", "la poste", 164, "bulle"], ["observatoire", "l’observatoire", 148, "brille"], ["patate", "le rocher fleuri", 138, "bulle"], ["gorgone", "l’éventail de corail", 132, "balance"], ["corailae", "le corail arc-en-ciel", 104, "brille"], ["cairn", "les pierres en équilibre", 68, "saute"]]) MEUBLES["pr_" + id] = { id: "pr_" + id, i: "r-" + id, n, w, ht: w / T["r-" + id], g: "sol", t: ["place"], vie, rare: 2, cases: { w: 1, h: 1, t: "" } };
const LA_PLACE2 = { ...LA_PLACE, n: PLACE + 1, h: { i: "r-platy", n: "de Corail-sur-Mer" }, gens: RECIF.map((q) => ({ i: q.qui.at(-1) })), L: ["pr_arche", "pr_corailae", "reverbere", "pr_serre", "pr_gorgone", "banc", "pr_poste", "pr_pagode", "pr_observatoire", "balancoire", "pr_patate", "pr_cairn"] };
LA_PLACE2.M = placeDe("r-place");
