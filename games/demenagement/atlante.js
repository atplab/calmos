// Val-Atlante, la troisième ville : vingt déménagements où l'on rénove (renove.js), quatre maisons à elle, sa grande place. Des données, comme recif.js.
/* hl, hy : la demi-largeur et la hauteur d'une fenêtre à colonnes, plus grande qu'un hublot (maison.js, gene) */
{
  const col = { hl: 88, hy: [50, 214] }, P = (c, r, plus) => ({ c, r, ...plus });
  maisonPeinte("temple", "Le temple rond", 3, 1, 7.6, 24, 150, [100, 37.5, 50, 208.5], [P(0, 0, { hublot: 118, ...col, etagere: [226, 356] }), P(1, 0, { etagere: [122, 262] }), P(2, 0, { hublot: 266, ...col })], "t");
  maisonPeinte("fontaine", "La fontaine", 2, 2, 7.4, 48, 84, [100, 34, 59], [P(0, 0, { hublot: 140, etagere: [272, 372] }), P(1, 0, { hublot: 262, ...col }), P(0, 1, { etagere: [36, 174] }), P(1, 1, { hublot: 264 })], "t");
  maisonPeinte("sablier", "Le sablier", 1, 3, 8.4, 77, 34, [100, 34, 51], [P(0, 0, { hublot: 192, ...col }), P(0, 1, { hublot: 100, etagere: [214, 352] }), P(0, 2, { etagere: [34, 172] })], "t");
  maisonPeinte("amphore", "L’amphore", 2, 2, 7.4, 48, 84, [100, 36.5, 60], [P(0, 0, { hublot: 118, ...col }), P(1, 0, { etagere: [212, 350] }), P(0, 1, { hublot: 118, etagere: [232, 362] }), P(1, 1, { hublot: 262, ...col })], "t");
}
/* la fresque de chaque pièce, quand le déménagement n'en dit pas une autre */
const FRESQUES = { temple: ["dauphins", "vases", "papyrus"], fontaine: ["poulpes", "soleils", "lauriers", "dauphins"], sablier: ["soleils", "vases", "papyrus"], amphore: ["vases", "lauriers", "poulpes", "dauphins"] };
/* fr : les fresques qui changent ; sales : les pièces sous les algues, dans l'ordre ; statue : [laquelle, en combien de morceaux, sa pièce, sa place], tas : ses morceaux
   sont sous les algues ; caches : [l'objet, sa pièce, x, y du bas], cachés sous les algues ; refait : la maison est déjà meublée, sous les algues */
const ATLANTE = (() => {
  const B = "bateau", U = "bulles", C = "canape", R = "regard", E = "boutique", M = "maison", S = "surprise";
  return [
    { m: "temple", qui: ["t-coffre"], e: [["frlit", 0], ["doudou", 0]], n: 6, s: [B, M, S], cale: { n: 5 }, cadre: 0, sales: [1, 0], mot: "« Un coup d’éponge, et c’est chez moi ! »" },
    { m: "fontaine", qui: ["t-seiche"], e: [["lampelit", 0], ["frplante", 0]], n: 8, s: [B, U, M, S], cale: { n: 5, p: 1 }, cadre: 1, sales: [2, 3], caches: [["lampe", 2, 262, 214]], mot: "« Il y a peut-être un trésor là-dessous ! »" },
    { m: "amphore", qui: ["t-trompette"], e: [["stfen", 0], ["frtable", 0]], n: 9, avec: ["coffre", "telescope"], s: [B, C, M, S], cale: { n: 6 }, cadre: 2, sales: [1], statue: ["tortue", 2, 1, 120], mot: "« Oh, la statue est cassée ! »" },
    { m: "temple", qui: ["t-dragonf", "hippo"], e: [["frlit", 0], ["couronnehaut", 1], ["ensemble", 0]], n: 9, s: [E, B, M], cale: { n: 6, f: 1 }, cadre: "T33", sales: [2, 0], caches: [["couronne", 2, 90, 250]] },
    { m: "sablier", qui: ["tortue"], e: [["frtable", 0], ["frmus", 0], ["lyrelit", 0]], n: 8, s: [C, M, S], cale: { n: 4 }, cadre: 3, sales: [2, 1, 0], caches: [["lyre", 1, 286, 176]], refait: 1, mot: "« La maison nous attendait, sous les algues ! »", dit: "Les meubles dorment sous les <b>algues</b>." },
    { m: "amphore", qui: ["t-rascasse"], e: [["frlivres", 0], ["stbas", 0]], n: 8, s: [R, B, M, S], cale: { n: 6, p: 1 }, cadre: 1, sales: [3, 0], statue: ["hippo", 3, 0, 290] },
    { m: "fontaine", qui: ["t-coffre", "t-coffre"], e: [["frlit", 1], ["masquemus", 0], ["amis", 1]], plus: "doudou", n: 9, s: [B, E, M, S], dur: E, cale: { n: 6, f: 1 }, cadre: "T36", sales: [1, 3], caches: [["masque", 3, 104, 250]] },
    { m: "sablier", qui: ["pieuvre"], e: [["stpoulpe", 0], ["etoiles", 0], ["doudou", 0]], plus: "bocal", n: 10, avec: ["coffre", "livres"], s: [B, U, M], cale: { n: 6 }, cadre: 2, fr: { 1: "poulpes" }, sales: [1, 2], statue: ["pieuvre", 3, 2, 290] },
    { m: "temple", qui: ["t-lamantin"], p: ["t-lamantin"], e: [["frpetit", 1], ["voisin", 0], ["lampepetit", 1]], plus: "soleil", n: 10, s: [B, C, M, S], cale: { n: 6, p: 1 }, cadre: "T38", fr: { 2: "soleils" }, sales: [2, 0], caches: [["lampe", 0, 284, 190]] },
    { m: "amphore", qui: ["axolotl"], e: [["stlit", 0], ["frplante", 0], ["leger", 0]], n: 10, s: [B, M, S], cale: { n: 6, f: 1 }, cadre: 3, sales: [3, 1, 0, 2], statue: ["baleine", 4, 2, 300], tas: [[3, 96, 210], [1, 110, 240], [0, 300, 220], [2, 226, 180]], mot: "« Ma statue est en morceaux, un peu partout ! »" },
    { m: "sablier", qui: ["mandarin"], e: [["frmus", 0], ["couronnehaut", 0], ["danse", 0]], plus: "bocal", n: 10, avec: ["banc"], s: ["cartons", B, M, S], cale: { n: 6, p: 1 }, cadre: 0, sales: [2, 0], caches: [["couronne", 0, 62, 250]] },
    { m: "fontaine", qui: ["t-seiche", "pieuvre"], e: [["frlivres", 1], ["sttable", 0], ["chacun", 0]], plus: "etoiles", n: 10, s: [B, U, C, M], dur: C, cale: { n: 7 }, cadre: "T41", sales: [0, 3], statue: ["tortue", 4, 3, 110] },
    { m: "temple", qui: ["globe"], e: [["frlitsol", 0], ["frlivres", 0], ["stfen", 0]], plus: "doudou", n: 9, s: [E, B, M], dur: B, cale: { n: 6, p: 1 }, cadre: 2, fr: { 0: "soleils", 1: "poulpes" }, sales: [1, 2], statue: ["hippo", 4, 1, 290] },
    { m: "amphore", qui: ["t-rascasse"], p: ["t-rascasse"], e: [["frpetit", 1], ["voisin", 0], ["masquepetit", 1]], plus: "velo", n: 9, s: [B, U, M], cale: { n: 6, p: 1 }, cadre: "T43", fr: { 3: "soleils" }, sales: [3, 1], caches: [["masque", 1, 96, 220]] },
    { m: "sablier", qui: ["perroquet"], e: [["troistresors", 0], ["frtable", 0], ["lecture", 0]], n: 9, s: [B, C, M, S], cale: { n: 6, p: 1 }, cadre: 3, sales: [2, 1, 0], caches: [["lyre", 2, 300, 230], ["masque", 1, 210, 210], ["couronne", 0, 330, 260]], mot: "« Trois trésors se cachent sous les algues ! »" },
    { m: "fontaine", qui: ["t-trompette", "r-ange"], e: [["frmus", 0], ["stlit", 1], ["frtable", 0]], plus: "doudou", n: 10, s: [B, E, M], dur: E, cale: { n: 6, f: 1 }, cadre: "T45", fr: { 0: "vases", 2: "papyrus" }, sales: [1, 2], statue: ["baleine", 4, 3, 110] },
    { m: "amphore", qui: ["tortue", "tortue"], p: ["tortue"], e: [["stpoulpe", 1], ["frpetit", 2], ["histoire", 2]], plus: "soleil", n: 10, s: [B, C, U, M], dur: U, cale: { n: 6, p: 1 }, cadre: "T46", fr: { 0: "soleils" }, sales: [0, 1], statue: ["pieuvre", 5, 1, 110] },
    { m: "temple", qui: ["t-dragonf"], e: [["frplante", 0], ["couronnecoffre", 0]], n: 8, s: [R, B, M, S], cale: { n: 6, p: 1 }, cadre: 1, fr: { 1: "lauriers" }, sales: [0, 1], caches: [["couronne", 1, 90, 210]] },
    { m: "sablier", qui: ["t-coffre", "papillon"], p: ["t-coffre", "papillon"], e: [["fratrie", 2], ["frpetit", 3], ["masquepetit", 2], ["noir", 1]], n: 10, s: [B, E, M], cale: { n: 7, p: 1 }, cadre: "T48", fr: { 0: "dauphins", 1: "soleils" }, sales: [1, 0, 2], caches: [["masque", 2, 300, 240]] },
    { m: "fontaine", qui: ["t-lamantin", "t-lamantin"], e: [["frpetit", 0, "On veut des soleils pour le petit."], ["voisin", 1], ["stpetit", 0]], plus: "jouets", n: 10, s: [B, U, M], cale: { n: 6, f: 1 }, cadre: "T49", sales: [2, 1], statue: ["baleine", 5, 3, 110], caches: [["lampe", 2, 290, 200]], naissance: "t-lamantin", mot: "« On prépare la chambre du petit ! »" },
  ];
})();
const NA = NL * 2; // le premier déménagement de Val-Atlante
FOYERS.push(...ATLANTE); ATLANTE.forEach((q, i) => q.s.includes("surprise") && SURPRISES.push(NA + i));
Object.assign(NOMS_FOYERS, { 33: "du dragon de mer et de l’hippocampe", 36: "des poissons-coffres", 38: "du lamantin et de son petit", 41: "de la seiche et de la pieuvre", 43: "de la rascasse et de son petit", 45: "du poisson-trompette et du poisson-ange", 46: "de la famille tortue", 48: "du poisson-coffre, du papillon et de leurs petits", 49: "des lamantins" });
for (const [i, n, c, e] of [["t-coffre", "du poisson-coffre", "tendre", ["doudou"]], ["t-seiche", "de la seiche", "curieux", ["lecture"]], ["t-trompette", "du poisson-trompette", "musicien", ["danse"]], ["t-dragonf", "du dragon de mer", "coquet", ["soleil"]], ["t-rascasse", "de la rascasse", "fier", ["vue"]], ["t-lamantin", "du lamantin", "doux", ["leger"]]]) HABITANTS.push({ i, n, c, e, ville: 3 });

/* ce qu'on trouve en rénovant : les statues recollées, leurs joints d'or, et quatre petits objets perdus. fouille : jamais dans le bateau ni dans un carton */
const STATUES = { tortue: ["la tortue de marbre", 116], hippo: ["l’hippocampe de marbre", 86], pieuvre: ["la pieuvre de marbre", 116], baleine: ["la baleine de marbre", 118] };
/* une statue cassée en n morceaux au-dessus de son socle. Chaque morceau : le tour [x, y] en part de l'image, son étage (0 : en haut) et ses joints */
const CASSE = (id, n) => {
  const Y = id === "hippo" ? 0.655 : 0.535, r = hasard(n * 97 + id.length * 31 + 5), E = id === "hippo" ? Array(n).fill(1) : { 2: [1, 1], 3: [1, 2], 4: [2, 2], 5: [1, 2, 2] }[n], N = E.length, dent = (k) => (k ? (r() - 0.5) * 0.045 : 0);
  /* les lignes de cassure, de haut en bas ; la dernière est au ras du socle */
  const L = Array.from({ length: N }, (_, i) => { const y = Y * (0.1 + (0.9 * (i + 1)) / N), p = i < N - 1 ? (r() - 0.5) * 0.1 : 0; return Array.from({ length: 11 }, (_, j) => [j / 10, y + p * (j / 10 - 0.5) + dent(1) * (i < N - 1 ? 1.3 : 0.5)]); });
  const ha = (l, x) => { const j = Math.min(9, Math.floor(x * 10)), t = x * 10 - j; return l[j][1] * (1 - t) + l[j + 1][1] * t; }, haut = [[0, -0.05], [1, -0.05]], F = [];
  E.forEach((c, i) => {
    const a = i ? L[i - 1] : null, b = L[i], ya = (x) => (a ? ha(a, x) : -0.05), xm = 0.5 + (r() - 0.5) * 0.12, V = c > 1 ? Array.from({ length: 6 }, (_, j) => { const x = xm + dent(j % 5); return [x, ya(x) + ((ha(b, x) - ya(x)) * j) / 5]; }) : null, sur = (l, x0, x1) => [[x0, l ? ha(l, x0) : -0.05], ...(l || haut).filter(([x]) => x > x0 && x < x1), [x1, l ? ha(l, x1) : -0.05]];
    for (let k = 0; k < c; k++) { const x0 = c > 1 && k ? V[0][0] : 0, x1 = c > 1 && !k ? V[0][0] : 1, z0 = c > 1 && k ? V[5][0] : 0, z1 = c > 1 && !k ? V[5][0] : 1, bas = sur(b, z0, z1); F.push({ et: i, tour: [...sur(a, x0, x1), ...(c > 1 && !k ? V.slice(1, 5) : []), ...bas.slice().reverse(), ...(c > 1 && k ? V.slice(1, 5).reverse() : [])], joints: [bas, ...(k ? [V] : [])] }); }
  });
  return { F, socle: [[0, ha(L[N - 1], 0)], ...L[N - 1].slice(1, 10), [1, ha(L[N - 1], 1)], [1, 1.05], [0, 1.05]] };
};
const tourDe = (P) => `polygon(${P.map(([x, y]) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`).join()})`;
/* les joints d'or, qui ne se voient que sur le marbre */
const JOINTS = (n, L) => { const u = IU(n), m = `url('${u}') 0 0/100% 100% no-repeat`; return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:100%;height:100%;-webkit-mask:${m}">${L.map((l) => { const d = l.map(([x, y], i) => `${i ? "L" : "M"}${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`).join(""); return `<path d="${d}" fill="none" stroke="#a8742c" stroke-width="3.6" vector-effect="non-scaling-stroke" stroke-linejoin="round" opacity=".55"/><path d="${d}" fill="none" stroke="#f0bf55" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`; }).join("")}</svg>`; };
for (const { statue: s } of ATLANTE) if (s) { const [id, n] = s, [nom, w] = STATUES[id], i = "t-statue-" + id, k = "st_" + id + n; MEUBLES[k] = { id: k, i, n: nom, w, ht: w / T[i], g: "sol", t: ["statue", "st" + id], vie: "brille", rare: 2, fouille: 1, cases: { w: 1, h: 1, t: "" }, get h() { return `<div class="stat">${img(i)}${JOINTS(i, CASSE(id, n).F.flatMap((f) => f.joints))}</div>`; } }; }
for (const [id, n, w, vie, t] of [["lyre", "la lyre", 62, "notes", ""], ["couronne", "la couronne", 64, "brille", ""], ["lampe", "la lampe à huile", 76, "lum", "lum"], ["masque", "le masque de théâtre", 58, "saute", ""]]) MEUBLES[id] = { id, i: "t-" + id, n, w, ht: w / T["t-" + id], g: "sol", petit: 1, t: ["trouve", id, t].filter(Boolean), vie, rare: 2, fouille: 1, cases: { w: 1, h: 1, t: "" } };
{
  const mm = (a, b) => a.some((x) => b.some((y) => x !== y && x.p === y.p)), fr = (t, f, d, a, o, v = t) => ({ v: [v], ok: (m) => { const L = m.de(t); return !!m.fresque && L.length > 0 && L.every((q) => m.fresque(q.p) === f); }, mur: f, d: [d], a, o }), avec = (a, b, d, h, o) => ({ v: [a, b], ok: (m) => mm(m.de(a), m.de(b)), d: [d], a: h, o });
  Object.assign(ENVIES, {
    frlit: fr("lit", "dauphins", "Je veux m’endormir avec les dauphins.", "Le <b>lit</b> devant la fresque aux <b>dauphins</b>.", "Ils nagent dans mes rêves !"),
    frlitsol: fr("lit", "soleils", "Même la nuit, je veux des soleils autour de moi.", "Le <b>lit</b> devant la fresque aux <b>soleils</b>.", "Il fait doux, ici !"),
    frtable: fr("table", "vases", "On mangera devant les grands vases.", "La <b>table</b> devant la fresque aux <b>vases</b>.", "Un vrai banquet !"),
    frlivres: fr("livres", "poulpes", "Huit bras pour tourner les pages, quelle chance !", "Les <b>livres</b> devant la fresque aux <b>poulpes</b>.", "On lira ensemble !"),
    frplante: fr("plante", "lauriers", "Mes plantes aiment les feuilles, même peintes.", "Les <b>plantes</b> devant la fresque aux <b>lauriers</b>.", "Un vrai jardin !"),
    frpetit: fr("petitlit", "soleils", "Je veux des soleils sur mon mur !", "Le <b>petit lit</b> devant la fresque aux <b>soleils</b>.", "Il fait beau même la nuit !"),
    frmus: fr("mus", "papyrus", "La musique sonne mieux au bord de l’eau, dans les roseaux.", "La <b>musique</b> devant la fresque aux <b>papyrus</b>.", "Quelle belle rivière !"),
    stfen: { v: ["statue"], ok: (m) => m.de("statue").some((o) => o.p.hublot), d: ["Ma statue aimerait voir passer les poissons."], a: "La <b>statue</b> dans une pièce avec une fenêtre.", o: "Elle a l’air contente !" },
    stbas: { v: ["statue"], ok: (m) => m.de("statue").some((o) => o.p.r === m.M.bas), d: ["Une statue, c’est lourd. Je la veux tout en bas."], a: "La <b>statue</b> tout en bas.", o: "Elle ne bougera plus !" },
    stpoulpe: { v: ["statue"], mur: "poulpes", ok: (m) => !!m.fresque && m.de("statue").some((o) => m.fresque(o.p) === "poulpes"), d: ["Ma statue veut retrouver sa famille."], a: "La <b>statue</b> devant la fresque aux <b>poulpes</b>.", o: "Toute la famille est là !" },
    stlit: avec("statue", "lit", "Une baleine de marbre, ça veille bien sur les rêves.", "La <b>statue</b> dans la pièce du lit.", "Bonne nuit, grande baleine !"),
    stpetit: avec("statue", "petitlit", "La baleine veillera sur le petit.", "La <b>statue</b> dans la pièce du petit lit.", "Il ne sera jamais seul !"),
    sttable: avec("statue", "table", "Elle soupera avec nous, cette tortue.", "La <b>statue</b> dans la pièce de la table.", "À table, la tortue !"),
    lampelit: avec("lampe", "lit", "Cette vieille lampe, je la veux près de mon lit.", "La <b>lampe à huile</b> dans la pièce du lit.", "Quelle douce lumière !"),
    lampepetit: avec("lampe", "petitlit", "La lampe magique, c’est pour ma chambre !", "La <b>lampe à huile</b> dans la pièce du petit lit.", "Je fais un vœu !"),
    lyrelit: avec("lyre", "lit", "Quelques notes de lyre, et je m’endors.", "La <b>lyre</b> dans la pièce du lit.", "Quelle jolie berceuse !"),
    masquemus: avec("masque", "mus", "Le masque et la musique : ce soir, on joue une pièce !", "Le <b>masque</b> avec la <b>musique</b>.", "Le spectacle commence !"),
    masquepetit: avec("masque", "petitlit", "Le masque rigolo, je le veux près de mon lit !", "Le <b>masque</b> dans la pièce du petit lit.", "Bouh ! C’est moi !"),
    couronnecoffre: avec("couronne", "coffre", "Une couronne, ça se range avec un trésor.", "La <b>couronne</b> avec le <b>coffre</b>.", "Un trésor royal !"),
    couronnehaut: { v: ["couronne"], ok: (m) => m.de("couronne").some((o) => o.sur), d: ["Une couronne ne se pose pas par terre."], a: "La <b>couronne</b> sur un meuble ou une étagère.", o: "Quelle allure !" },
    troistresors: { v: ["trouve"], ok: (m) => { const L = m.de("trouve"); return L.length === 3 && L.every((o) => o.p === L[0].p); }, d: ["Mes trois trésors, je les veux ensemble."], a: "La <b>lyre</b>, le <b>masque</b> et la <b>couronne</b> dans la même pièce.", o: "Les trois sont réunis !" },
  });
  Object.assign(RANG, { frlit: 1, frlitsol: 1, frtable: 1, frlivres: 1, frplante: 1, frpetit: 1, frmus: 1, stbas: 2, stfen: 2, stpoulpe: 2, stlit: 8, sttable: 8, stpetit: 8, lampelit: 8, lampepetit: 8, lyrelit: 8, masquemus: 8, masquepetit: 8, couronnecoffre: 8, couronnehaut: 9, troistresors: 9 });
}
/* les trouvailles de Val-Atlante (rare impair : jamais dans le bateau), et de quoi décorer sa grande place */
for (const [id, n, w, vie] of [["fontaine", "la petite fontaine", 150, "bulle"], ["colonne", "la colonne fleurie", 84, "balance"], ["papyrus", "les papyrus", 116, "balance"], ["amphores", "les amphores", 132, "saute"], ["mosaique", "la mosaïque", 142, "brille"], ["dame", "la statue au trident", 66, "brille"], ["cadran", "le cadran de lune", 112, "brille"], ["fossile", "le fossile", 156, "saute"], ["porte", "la porte des rêves", 104, "brille"], ["bouee", "la bouée à cloche", 72, "balance"], ["hydravion", "l’hydravion", 162, "balance"]]) MEUBLES["a_" + id] = { id: "a_" + id, i: "t-" + id, n, w, ht: w / T["t-" + id], g: "sol", t: ["rare"], vie, rare: 5, cases: { w: 2, h: 2, t: "" } };
const TROUVAILLES3 = Object.values(MEUBLES).filter((m) => m.rare === 5).map((m) => m.id);
for (const [id, n, w, vie] of [["palais", "le palais", 176, "brille"], ["arche", "l’arche de marbre", 136, "brille"], ["ruines", "les ruines", 176, "bulle"], ["the", "la maison de thé", 170, "bulle"], ["repaire", "le repaire", 156, "bulle"], ["glycine", "la glycine", 160, "balance"], ["panneau", "le panneau", 116, "balance"], ["epave", "la vieille barque", 164, "balance"]]) MEUBLES["pt_" + id] = { id: "pt_" + id, i: "t-" + id, n, w, ht: w / T["t-" + id], g: "sol", t: ["place"], vie, rare: 2, cases: { w: 1, h: 1, t: "" } };
const LA_PLACE3 = { ...LA_PLACE, n: PLACE + 2, h: { i: "t-coffre", n: "de Val-Atlante" }, gens: ATLANTE.map((q) => ({ i: q.qui.at(-1) })), L: ["pt_palais", "pt_glycine", "reverbere", "pt_arche", "pt_the", "banc", "pt_epave", "pt_panneau", "olivier", "pt_ruines", "pt_repaire", "balancoire"] };
LA_PLACE3.M = placeDe("t-place");

/* les villes, dans l'ordre, et leur nom choisi par l'utilisateur (à venir : Belle-Étoile) : v0, le premier déménagement ; n, combien ; cle, la mémoire de sa grande place ;
   fond, son quartier du soir, large de W ; icone, ce qui marque sa place une fois décorée ; butin, ses trouvailles ; bonjour, quand on y arrive */
const VILLES = [
  { id: "lagon", nom: "Anse-aux-Bulles", v0: 0, n: NL, place: LA_PLACE, cle: "pl", fond: "quartier", W: 1536, icone: "manege", ciel: ["#5b79b4", "#8d93bb", "#a58793"], butin: TROUVAILLES, bonjour: "Quinze terrains attendent leurs habitants !" },
  { id: "recif", nom: "Corail-sur-Mer", v0: NL, n: NL, place: LA_PLACE2, cle: "pl2", fond: "r-quartier", W: 1536, icone: "r-arche", ciel: ["#5a5fa8", "#a07fb0", "#b98f9f"], butin: TROUVAILLES2, bonjour: "Ici, on refait aussi les murs !" },
  { id: "atlante", nom: "Val-Atlante", v0: NA, n: ATLANTE.length, place: LA_PLACE3, cle: "pl3", fond: "t-quartier", W: 2112, icone: "t-arche", ciel: ["#2a5f8f", "#5f8f9a", "#c99a78"], butin: TROUVAILLES3, bonjour: "Ici, on réveille de vieilles maisons !" },
];
