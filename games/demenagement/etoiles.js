// Belle-Étoile, la quatrième ville : vingt-quatre déménagements où les meubles flottent (flotte.js), cinq maisons à elle, sa grande place. Des données, comme atlante.js.
{
  const P = (c, r, plus) => ({ c, r, ...plus }), w = CW, h = CH, r = 26;
  maisonPeinte("fusee", "La fusée", 1, 3, 8.4, 77, 38, [100, 34, 52], [P(0, 0, { hublot: 192 }), P(0, 1, { hublot: 104, etagere: [216, 354] }), P(0, 2, { etagere: [34, 172] })], "e");
  maisonPeinte("planete", "La planète", 2, 2, 7.4, 48, 84, [100, 36, 52], [P(0, 0, { hublot: 116, etagere: [230, 360] }), P(1, 0, { hublot: 264 }), P(0, 1, { etagere: [36, 174] }), P(1, 1, { hublot: 264 })], "e");
  maisonPeinte("lune", "La lune", 2, 2, 7.6, 34, 86, [88, 34, 52], [P(0, 0, { hublot: 192 }), P(0, 1, { hublot: 116, etagere: [230, 360] }), P(1, 1, { etagere: [212, 350] })], "e", { d: `M${r} 0H${w - r}Q${w} 0 ${w} ${r}V${h}H${2 * w - r}Q${2 * w} ${h} ${2 * w} ${h + r}V${2 * h - r}Q${2 * w} ${2 * h} ${2 * w - r} ${2 * h}H${r}Q0 ${2 * h} 0 ${2 * h - r}V${r}Q0 0 ${r} 0Z`, coins: [[r, r, 0, 0], [0, 0, 0, r], [0, r, r, 0]] });
  maisonPeinte("etoile", "L’étoile", 2, 2, 7.6, 49.5, 87, [100, 34, 52], [P(0, 0, { hublot: 122 }), P(1, 0, { etagere: [212, 350] }), P(0, 1, { hublot: 116, etagere: [234, 364] }), P(1, 1, { hublot: 264 })], "e");
  maisonPeinte("soucoupe", "La soucoupe", 3, 1, 7.6, 24.2, 98, [100, 34, 52], [P(0, 0, { hublot: 116, etagere: [230, 360] }), P(1, 0, { etagere: [122, 262] }), P(2, 0, { hublot: 264 })], "e");
}
/* le ciel peint sur le mur de chaque pièce, quand le déménagement n'en dit pas un autre */
const CIELS = { fusee: ["constellations", "cometes", "fusees"], planete: ["lunes", "galaxies", "planetes", "cometes"], lune: ["constellations", "lunes", "fusees"], etoile: ["planetes", "constellations", "cometes", "lunes"], soucoupe: ["galaxies", "fusees", "planetes"] };
/* vole : ce qui flotte et qu'il faut attacher (un objet, ou un genre d'objet ; "*" : tout ce qui est déjà là) ; pluie : les étoiles tombées à raccrocher [sa pièce, x] ;
   tete : l'habitant vit la tête en bas ; ciel : les murs qui changent ; refait : la maison est déjà meublée */
const ETOILES = (() => {
  const B = "bateau", U = "bulles", C = "canape", R = "regard", E = "boutique", M = "maison", S = "surprise";
  return [
    { m: "fusee", qui: ["e-lumignon"], e: [["plplante", 0], ["doudou", 0]], n: 6, s: [B, M, S], cale: { n: 5 }, cadre: 0, mot: "« Ici, les meubles tiennent au plafond ! »" },
    { m: "planete", qui: ["e-volant"], e: [["flvue", 0], ["pltable", 0]], n: 8, vole: ["lit"], s: [B, U, M, S], cale: { n: 5, p: 1 }, cadre: 1, mot: "« Mon lit flotte ! Il lui faut une corde. »" },
    { m: "etoile", qui: ["e-raie"], e: [["cilit", 0], ["pllivres", 0]], plus: "doudou", n: 9, s: [B, C, M, S], cale: { n: 6 }, cadre: 2 },
    { m: "lune", qui: ["e-bettagal", "clown"], e: [["tetes", 0], ["cilit", 1], ["plmus", 0]], n: 10, s: [E, B, M], cale: { n: 6, f: 1 }, cadre: "E53" },
    { m: "soucoupe", qui: ["e-cardinal"], e: [["citable", 0], ["cilivres", 0], ["noir", 0]], n: 7, avec: ["coffre"], vole: ["*"], s: [C, M, S], cale: { n: 4 }, cadre: 3, refait: 1, mot: "« Oh non, tout s’est envolé ! »", dit: "Attache chaque meuble : tire sa <b>corde</b> jusqu’au plancher." },
    { m: "planete", qui: ["e-galaxie"], e: [["plcoffre", 0], ["citable", 0]], n: 9, avec: ["banc"], vole: ["banc"], s: [R, B, M, S], cale: { n: 6, p: 1 }, cadre: 1 },
    { m: "etoile", qui: ["e-lune", "e-lune"], e: [["flvue", 1], ["cimus", 0], ["amis", 1]], plus: "doudou", avec: ["canard"], n: 10, vole: ["lit"], s: [B, E, M, S], dur: E, cale: { n: 6, f: 1 }, cadre: "E56" },
    { m: "fusee", qui: ["e-cachalot"], e: [["flhaut", 0], ["cimus", 0], ["plbanc", 0]], n: 9, vole: ["lit"], s: [B, U, M], cale: { n: 6 }, cadre: 2 },
    { m: "lune", qui: ["e-lumignon"], p: ["e-lumignon"], e: [["cipetit", 1], ["voisin", 0], ["plpetit", 1]], plus: "soleil", avec: ["plante"], n: 10, s: [B, C, M, S], cale: { n: 6, p: 1 }, cadre: "E58" },
    { m: "soucoupe", qui: ["axolotl"], e: [["pllit", 0], ["pltable", 0], ["vide", 0]], plus: "bocal", avec: ["bocal"], n: 11, s: [B, M, S], cale: { n: 6, f: 1 }, cadre: 3, tete: 1, mot: "« Chez moi, on vit la tête en bas ! »" },
    { m: "planete", qui: ["e-raie"], e: [["cilit", 0], ["paire", 0], ["leger", 0]], n: 10, avec: ["ballon"], vole: ["lit", "ballon"], s: ["cartons", B, M, S], cale: { n: 6, p: 1 }, cadre: 0, ciel: { 0: "constellations" } },
    { m: "etoile", qui: ["e-galaxie", "hippo"], e: [["pllivres", 1], ["citable", 0], ["chacun", 0]], plus: "etoiles", n: 11, s: [B, U, C, M], dur: C, cale: { n: 7 }, cadre: "E61" },
    { m: "fusee", qui: ["pieuvre"], e: [["cilit", 0], ["souslit", 0], ["plmus", 0]], plus: "bocal", n: 9, avec: ["coffre", "bocal"], vole: ["lit"], s: [E, B, M], dur: B, cale: { n: 6, p: 1 }, cadre: 2 },
    { m: "planete", qui: ["e-cardinal", "e-cardinal"], p: ["e-cardinal", "e-cardinal"], e: [["fratrie", 2], ["cipetit", 3], ["pltable", 0], ["velo", 1]], n: 11, s: [B, C, U, M], cale: { n: 7, p: 1 }, cadre: "E63", ciel: { 1: "fusees" } },
    { m: "etoile", qui: ["e-volant"], e: [["plplante", 0], ["cimus", 0], ["lecture", 0]], n: 9, s: [B, C, M, S], cale: { n: 6, p: 1 }, cadre: 3, pluie: [[0, 90], [0, 270], [1, 80], [1, 210], [1, 320], [2, 140], [2, 300], [3, 110]], mot: "« Les étoiles sont tombées du plafond ! »" },
    { m: "soucoupe", qui: ["e-bettagal", "e-bettagal"], e: [["tetes", 0], ["flvue", 1], ["cilivres", 0]], plus: "doudou", n: 10, vole: ["lit"], s: [B, E, M], dur: E, cale: { n: 6, f: 1 }, cadre: "E65" },
    { m: "lune", qui: ["tortue"], e: [["pllit", 0], ["vide", 0], ["ciplante", 0]], n: 9, s: [B, U, M, S], cale: { n: 6, p: 1 }, cadre: 1 },
    { m: "planete", qui: ["e-volant"], p: ["e-volant"], e: [["flpetit", 1], ["histoire", 1], ["voisin", 0]], plus: "soleil", avec: ["bouquet"], n: 11, vole: ["petitlit"], s: [B, C, U, M], dur: U, cale: { n: 6, p: 1 }, cadre: "E67" },
    { m: "fusee", qui: ["e-galaxie"], e: [["flhaut", 0], ["souslit", 0], ["plplante", 0]], n: 9, avec: ["coffre"], vole: ["lit"], s: [C, B, M, S], cale: { n: 6, p: 1 }, cadre: 1 },
    { m: "etoile", qui: ["e-cachalot", "e-cachalot"], p: ["e-cachalot"], e: [["flfamille", 2], ["citable", 1], ["amis", 0]], plus: "bocal", avec: ["bocal"], n: 11, vole: ["lit", "petitlit", "banc"], s: [B, E, M, S], cale: { n: 7, p: 1 }, cadre: "E69", mot: "« Toute la famille veut flotter ! »" },
    { m: "lune", qui: ["chirurgien", "papillon"], e: [["cilit", 0], ["pltable", 1], ["plmus", 1]], plus: "etoiles", avec: ["telescope"], n: 10, s: [B, C, U, M], dur: C, cale: { n: 6, p: 1 }, cadre: "E70" },
    { m: "soucoupe", qui: ["e-raie"], e: [["danse", 0], ["pllivres", 0], ["flvue", 0]], n: 10, vole: ["lit"], s: [B, U, M, S], cale: { n: 6, f: 1 }, cadre: 0 },
    { m: "planete", qui: ["e-lune"], p: ["e-lune"], e: [["cipetit", 1], ["veilleuse", 1], ["plbanc", 0]], plus: "etoiles", avec: ["telescope"], n: 11, s: [B, E, M], dur: B, cale: { n: 6, p: 1 }, cadre: "E72", ciel: { 2: "fusees" } },
    { m: "etoile", qui: ["e-lumignon", "e-lumignon"], e: [["cipetit", 0, "On veut des fusées sur les murs du petit."], ["voisin", 1], ["flpetit", 0, "Le petit lit flottera devant la fenêtre."]], plus: "jouets", avec: ["pelote"], n: 11, vole: ["petitlit"], s: [B, U, M], cale: { n: 7, f: 1 }, cadre: "E73", ciel: { 2: "fusees" }, naissance: "e-lumignon", mot: "« On prépare la chambre du petit ! »" },
  ];
})();
const NE = NA + ATLANTE.length; // le premier déménagement de Belle-Étoile
FOYERS.push(...ETOILES); ETOILES.forEach((q, i) => q.s.includes("surprise") && SURPRISES.push(NE + i));
Object.assign(NOMS_FOYERS, { 53: "du betta et du clown", 56: "des poissons-lunes", 58: "du lumignon et de son petit", 61: "des rasboras et de l’hippocampe", 63: "de la famille cardinal", 65: "des bettas", 67: "du poisson volant et de son petit", 69: "de la famille cachalot", 70: "du chirurgien et du papillon", 72: "du poisson-lune et de son petit", 73: "des lumignons" });
for (const [i, n, c, e] of [["e-lumignon", "du lumignon étoilé", "rêveur", ["etoiles"]], ["e-volant", "du poisson volant", "léger", ["vue"]], ["e-raie", "de la raie manta", "calme", ["leger"]], ["e-bettagal", "du betta couronne", "coquet", ["tresor"]], ["e-cardinal", "du tétra cardinal", "vif", ["noir"]], ["e-galaxie", "des rasboras galaxie", "curieux", ["amis"]], ["e-lune", "du poisson-lune", "doux", ["soleil"]], ["e-cachalot", "du petit cachalot", "gourmand", ["amis"]]]) HABITANTS.push({ i, n, c, e, ville: 4 });

{
  const mm = (a, b) => a.some((x) => b.some((y) => x !== y && x.p === y.p)), haut = (o) => o.sur === "plafond", flot = (o) => o.sur === "corde";
  /* au plafond ; devant un ciel peint ; au bout d'une corde */
  const pl = (t, d, a, o) => ({ v: [t], haut: 1, ok: (m) => { const L = m.de(t); return L.length > 0 && L.every(haut); }, d: [d], a, o }), ci = (t, f, d, a, o) => ({ v: [t], mur: f, ok: (m) => { const L = m.de(t); return !!m.fresque && L.length > 0 && L.every((q) => m.fresque(q.p) === f); }, d: [d], a, o });
  MEUBLES.ballon.t.push("ballon");
  Object.assign(ENVIES, {
    pllit: pl("lit", "Le plafond, c’est là qu’on dort le mieux.", "Le <b>lit</b> au plafond : monte-le tout en haut.", "On dirait que je vole !"),
    pllivres: pl("livres", "Mes livres, je les lis la tête en bas.", "Les <b>livres</b> au plafond : monte-les tout en haut.", "Quelle histoire renversante !"),
    pltable: pl("table", "Une table au plafond, et plus une miette par terre !", "La <b>table</b> au plafond : monte-la tout en haut.", "À table, là-haut !"),
    plplante: pl("plante", "Chez nous, les plantes poussent la tête en bas.", "Les <b>plantes</b> au plafond : monte-les tout en haut.", "Quel joli jardin !"),
    plmus: pl("mus", "La musique, je la veux au-dessus de ma tête.", "La <b>musique</b> au plafond : monte-la tout en haut.", "Elle tombe du ciel !"),
    plcoffre: pl("coffre", "Pour cacher un trésor, rien ne vaut le plafond.", "Le <b>coffre</b> au plafond : monte-le tout en haut.", "Personne ne lève les yeux !"),
    plbanc: pl("banc", "S’asseoir au plafond, c’est la mode ici.", "Le <b>banc</b> au plafond : monte-le tout en haut.", "On voit tout, d’ici !"),
    plpetit: pl("petitlit", "Je veux dormir au plafond, comme une étoile !", "Le <b>petit lit</b> au plafond : monte-le tout en haut.", "Je suis une étoile !"),
    tetes: { v: ["table", "banc"], ok: (m) => m.de("table").some((a) => m.de("banc").some((b) => a.p === b.p && haut(a) !== haut(b))), d: ["La table d’un côté, le banc de l’autre : un en bas, un en haut !"], a: "La <b>table</b> et le <b>banc</b> dans la même pièce, un au plafond, l’autre au plancher.", o: "Passe-moi le sel, là-haut !" },
    vide: { v: ["lit"], ok: (m) => m.de("lit").some((o) => o.sur && !m.dans(o.p).some((q) => q.d.g === "sol" && !q.sur)), d: ["Le plancher de ma chambre doit rester vide."], a: "<b>Rien au plancher</b> dans la pièce du lit.", o: "Que d’espace !" },
    flvue: { v: ["lit"], ok: (m) => m.de("lit").some((o) => o.p.hublot), d: ["Mon lit flottera devant la grande planète."], a: "Le <b>lit</b> dans une pièce avec une fenêtre.", o: "Elle est si belle, ce soir !" },
    flhaut: { v: ["lit"], ok: (m) => m.de("lit").some((o) => o.p.r === 0), d: ["Je veux flotter tout près des étoiles."], a: "Le <b>lit</b> dans la pièce du haut.", o: "Je pourrais les toucher !" },
    flpetit: { v: ["petitlit"], ok: (m) => m.de("petitlit").some((o) => o.p.hublot), d: ["De mon lit, je veux voir la planète !"], a: "Le <b>petit lit</b> dans une pièce avec une fenêtre.", o: "Bonne nuit, planète !" },
    flfamille: { v: ["lit", "petitlit"], ok: (m) => mm(m.de("lit"), m.de("petitlit")), d: ["On flotte tous dans la même chambre !"], a: "Le <b>lit</b> et le <b>petit lit</b> dans la même pièce.", o: "Bataille d’oreillers en l’air !" },
    paire: { v: ["lit", "ballon"], ok: (m) => mm(m.de("lit"), m.de("ballon")), d: ["Ma montgolfière et moi, on flotte ensemble."], a: "La <b>montgolfière</b> dans la pièce du lit.", o: "En route pour les rêves !" },
    souslit: { v: ["lit", "coffre"], ok: (m) => m.de("lit").some((l) => flot(l) && m.de("coffre").some((c) => c.p === l.p && !c.sur && Math.abs(c.x - l.x) < 74)), d: ["Mon lit flotte ? Alors mon trésor ira dessous."], a: "Le <b>coffre</b> au plancher, juste sous le lit qui flotte.", o: "Je dors dessus, bien au chaud !" },
    cilit: ci("lit", "constellations", "Je veux compter les constellations avant de dormir.", "Le <b>lit</b> devant le mur aux <b>constellations</b>.", "La Grande Ourse, juste là !"),
    citable: ci("table", "planetes", "On mangera au milieu des planètes.", "La <b>table</b> devant le mur aux <b>planètes</b>.", "Un souper dans l’espace !"),
    cilivres: ci("livres", "galaxies", "Mes histoires se passent toutes dans les galaxies.", "Les <b>livres</b> devant le mur aux <b>galaxies</b>.", "Il était une fois, très loin…"),
    cipetit: ci("petitlit", "fusees", "Je veux des fusées sur mon mur !", "Le <b>petit lit</b> devant le mur aux <b>fusées</b>.", "Trois, deux, un, décollage !"),
    cimus: ci("mus", "cometes", "Cette musique file comme une comète.", "La <b>musique</b> devant le mur aux <b>comètes</b>.", "Fais un vœu !"),
    ciplante: ci("plante", "lunes", "Mes plantes poussent au clair de lune.", "Les <b>plantes</b> devant le mur aux <b>lunes</b>.", "Elles ont déjà grandi !"),
  });
  ENVIES.danse.ok = (m) => m.de("mus").some((o) => !o.sur && m.dans(o.p).filter((q) => q.d.g === "sol" && !q.sur).length === 1);
  Object.assign(RANG, { cilit: 1, citable: 1, cilivres: 1, cipetit: 1, cimus: 1, ciplante: 1, flhaut: 1, flvue: 2, flpetit: 2, pllit: 2, plplante: 3, pltable: 3, pllivres: 3, plmus: 3, plcoffre: 3, plbanc: 3, plpetit: 3, flfamille: 7, paire: 7, tetes: 7, souslit: 8, vide: 9 });
}
/* les trouvailles de Belle-Étoile (rare impair : jamais dans le bateau), et de quoi décorer sa grande place */
for (const [id, n, w, vie] of [["rover", "le petit rover", 132, "saute"], ["satellite", "le satellite", 128, "balance"], ["cratere", "le cratère fleuri", 116, "brille"], ["cristaux", "les cristaux", 104, "brille"], ["fougerelune", "la fougère de lune", 116, "balance"], ["grandeourse", "la Grande Ourse", 150, "brille"], ["luneglace", "la lune de glace", 112, "brille"], ["meteorite", "la météorite", 118, "saute"], ["barque", "la barque des rêves", 138, "balance"], ["cristal", "le grand cristal", 108, "brille"]]) MEUBLES["e_" + id] = { id: "e_" + id, i: "e-" + id, n, w, ht: w / T["e-" + id], g: "sol", t: ["rare"], vie, rare: 7, cases: { w: 2, h: 2, t: "" } };
const TROUVAILLES4 = Object.values(MEUBLES).filter((m) => m.rare === 7).map((m) => m.id);
for (const [id, i, n, w, vie] of [["observatoire", "r-observatoire", "l’observatoire", 150, "brille"], ["serre", "r-serre", "la serre", 168, "brille"], ["puits", "r-puits", "le puits aux vœux", 104, "brille"], ["tournelunes", "r-tournelunes", "les tourne-lunes", 104, "balance"], ["cadran", "t-cadran", "le cadran de lune", 112, "brille"], ["fleur", "r-lanternefleur", "la fleur-lanterne", 116, "brille"], ["cristaux", "e-cristaux", "les cristaux", 104, "brille"], ["rover", "e-rover", "le petit rover", 132, "saute"]]) MEUBLES["pe_" + id] = { id: "pe_" + id, i, n, w, ht: w / T[i], g: "sol", t: ["place"], vie, rare: 2, cases: { w: 1, h: 1, t: "" } };
const LA_PLACE4 = { ...LA_PLACE, n: PLACE + 3, h: { i: "e-lumignon", n: "de Belle-Étoile" }, gens: ETOILES.map((q) => ({ i: q.qui.at(-1) })), L: ["pe_observatoire", "arbretoiles", "reverbere", "pe_puits", "pe_serre", "banc", "pe_tournelunes", "telescope", "pe_cristaux", "pe_cadran", "balancoire", "pe_fleur", "pe_rover"] };
LA_PLACE4.M = placeDe("e-place");
VILLES.push({ id: "etoiles", nom: "Belle-Étoile", v0: NE, n: ETOILES.length, place: LA_PLACE4, cle: "pl4", fond: "e-quartier", W: 2496, icone: "r-observatoire", ciel: ["#4a3f86", "#8a78c4", "#e6c2dc"], butin: TROUVAILLES4, bonjour: "Ici, les meubles flottent !" });
const NV = FOYERS.length, villeDe = (v) => VILLES.reduce((a, b) => (v >= b.v0 ? b : a)), rangVille = (v) => VILLES.indexOf(villeDe(v));
