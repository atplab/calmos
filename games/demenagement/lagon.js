// La ville du Lagon : 15 déménagements, puis la grande place. Des données et rien d'autre ; la pose est dans maison.js, l'enchaînement dans voyage.js.
const NL = 15; // déménagements dans une ville ; Val-Atlante en a vingt (VILLES, atlante.js)
/* neuf : l'étape nouvelle ce jour-là, elle est facile. cale : combien de meubles dans le bateau, et ses règles (p ça pend, f fragile, marche), nv si la règle est nouvelle.
   Une seule nouveauté par déménagement */
/* chaque foyer : qui (les grands, puis p: les petits), sa maison, ses envies [clé, qui parle], les étapes, l'image de son cadre */
const LAGON = (() => {
  const B = "bateau", U = "bulles", C = "canape", R = "regard", E = "boutique", M = "maison", S = "surprise";
  return [
    { m: "theiere", qui: ["clown"], e: [["noir", 0], ["doudou", 0]], n: 5, s: [B, M, S], cale: { n: 4 }, cadre: 0 },
    { m: "phare", qui: ["tortue"], e: [["velo", 0], ["vue", 0]], n: 6, s: [B, U, M, S], cale: { n: 5 }, cadre: 1 },
    { m: "botte", qui: ["pieuvre"], e: [["etoiles", 0]], n: 7, s: [R, B, M], cale: { n: 5 }, cadre: 2 },
    { m: "phare", qui: ["chirurgien"], e: [["tresor", 0], ["amis", 0]], n: 8, avec: ["lampions"], s: [B, U, M, S], cale: { n: 5, p: 1, nv: 1 }, cadre: 3 },
    { m: "theiere", qui: ["clown", "axolotl"], e: [["fenetre", 1], ["chambres", 0], ["sien", 1]], n: 9, s: [B, M, S], neuf: B, cale: { n: 4 }, cadre: "v4", chez: 0, mot: "« Je m’installe chez mon ami ! »", dit: "L’axolotl rejoint le <b>poisson-clown</b> dans sa théière, déjà meublée." },
    { m: "phare", qui: ["hippo", "hippo"], e: [["mer", 0], ["ensemble", 1], ["vertige", 0]], n: 8, s: [B, C, M], neuf: C, cale: { n: 6, p: 1 }, cadre: 2 },
    { m: "botte", qui: ["globe"], e: [["danse", 0], ["souvenirs", 0]], n: 9, avec: ["bocal"], s: [R, B, M, S], cale: { n: 5, f: 1, nv: 1 }, cadre: 3 },
    { m: "theiere", qui: ["mandarin"], e: [["fete", 0], ["bocal", 0], ["heure", 0]], n: 9, s: [B, E, M, S], neuf: E, cale: { n: 6, f: 1 }, cadre: 0 },
    { m: "botte", qui: ["clown", "mandarin"], e: [["chacun", 0], ["amis", 1], ["doudou", 0]], n: 10, s: [B, U, C, M], cale: { n: 6 }, cadre: "v8" },
    { m: "phare", qui: ["papillon"], e: [["lecture", 0], ["tresor", 0], ["leger", 0]], n: 9, s: ["cartons", B, M, S], neuf: "cartons", cale: { n: 6, p: 1 }, cadre: 1, mot: "« Oh, tous les cartons sont mêlés ! »" },
    { m: "theiere", qui: ["perroquet"], e: [["soleil", 0], ["danse", 0], ["vue", 0]], n: 10, s: [B, C, M, S], cale: { n: 5, marche: 1, nv: 1 }, cadre: 3 },
    { m: "botte", qui: ["chirurgien"], p: ["chirurgien"], e: [["voisin", 0], ["veilleuse", 1], ["histoire", 1]], n: 10, s: [B, U, M], cale: { n: 6 }, cadre: "v11" },
    { m: "phare", qui: ["globe", "tortue"], e: [["souvenirs", 1], ["mer", 0], ["bocal", 1]], n: 9, s: [E, B, C, M, S], cale: { n: 6, f: 1 }, cadre: 1 },
    { m: "botte", qui: ["perroquet", "perroquet"], p: ["perroquet", "perroquet"], e: [["fratrie", 2], ["jouets", 3], ["dodotot", 0], ["velo", 1]], n: 12, s: [B, E, U, M], cale: { n: 6, marche: 1 }, cadre: "v13" },
    { m: "theiere", qui: ["hippo", "hippo"], e: [["voisin", 0], ["veilleuse", 1, "On laissera une lueur pour le petit."], ["ensemble", 1]], n: 11, s: [B, M], cale: { n: 7, p: 1 }, cadre: "v14", naissance: "hippo", mot: "« On prépare la chambre du petit ! »" },
  ];
})();
/* tous les foyers à la suite : les autres villes s'y ajoutent (recif.js) */
const FOYERS = [...LAGON];
/* les petits lits, et les envies à deux ou en famille */
Object.assign(MEUBLES, Object.fromEntries([["petitlit", "npetit", "le petit lit"], ["petitlit2", "npetit2", "l’autre petit lit"]].map(([id, i, n]) => [id, { id, i, n, w: 104, ht: 62, g: "sol", t: ["petitlit"], vie: "dodo", rare: 2, cases: { w: 2, h: 1, t: "" } }])));
{
  const mm = (a, b) => a.some((x) => b.some((y) => x !== y && x.p === y.p)), loin = (a, b) => a.length > 0 && b.length > 0 && !mm(a, b), aCote = (a, b) => a.some((x) => b.some((y) => Math.abs(x.p.c - y.p.c) + Math.abs(x.p.r - y.p.r) === 1));
  Object.assign(ENVIES, {
    ensemble: { v: ["mus", "banc"], ok: (m) => mm(m.de("mus"), m.de("banc")), d: ["On écoute nos chansons assis tous les deux."], a: "Le <b>banc</b> avec la <b>musique</b>.", o: "Notre chanson !" },
    chacun: { v: ["etoiles", "mus"], ok: (m) => loin(m.de("etoiles"), m.de("mus")), d: ["Je regarde le ciel en silence, loin de ses disques."], a: "La <b>longue-vue</b> loin de la <b>musique</b>.", o: "Chacun son coin !" },
    voisin: { v: ["lit", "petitlit"], ok: (m) => aCote(m.de("lit"), m.de("petitlit")), d: ["La nuit, je veux l’entendre depuis la chambre d’à côté."], a: "Le <b>petit lit</b> dans la pièce d’à côté du grand lit.", o: "Je l’entends ronfler !" },
    jouets: { v: ["petitlit", "doudou"], ok: (m) => mm(m.de("petitlit"), m.de("doudou")), d: ["Mon doudou dort avec moi !"], a: "Un <b>doudou</b> avec les petits lits.", o: "Coucou, toi !" },
    veilleuse: { v: ["petitlit", "lum"], ok: (m) => mm(m.de("petitlit"), m.de("lum")), d: ["Tu laisses la lumière, dis ?"], a: "Une <b>lumière</b> dans la pièce du petit lit.", o: "Même pas peur !" },
    histoire: { v: ["petitlit", "livres"], ok: (m) => mm(m.de("petitlit"), m.de("livres")), d: ["Encore une histoire avant de dormir !"], a: "Les <b>livres</b> dans la pièce du petit lit.", o: "Encore une !" },
    dodotot: { v: ["petitlit", "mus"], ok: (m) => loin(m.de("petitlit"), m.de("mus")), d: ["Les petits se couchent tôt, pas de musique à côté."], a: "La <b>musique</b> loin des petits lits.", o: "Chut, ils dorment." },
    fratrie: { v: ["petitlit", "petitlit2"], ok: (m) => { const L = m.de("petitlit"); return L.length === 2 && L[0].p === L[1].p; }, d: ["On dort dans la même chambre, tous les deux !"], a: "Les deux <b>petits lits</b> dans la même pièce.", o: "Bataille d’oreillers !" },
  });
  // le colocataire : ces trois-là parlent de ses affaires à lui, la maison déjà meublée ne peut pas y répondre d'avance
  for (const id of ["hamac", "sablier"]) MEUBLES[id].t.push(id);
  Object.assign(ENVIES, {
    fenetre: { v: ["hamac"], ok: (m) => m.de("hamac").some((o) => o.p.hublot), d: ["Mon hamac, je le vois devant une fenêtre."], a: "Le <b>hamac</b> dans une pièce avec une fenêtre.", o: "Quelle belle vue !" },
    chambres: { v: ["lit", "hamac"], ok: (m) => m.de("hamac").length > 0 && !mm(m.O.lit.mis ? [m.O.lit] : [], m.de("hamac")), d: ["Je ronfle un peu… Chacun sa chambre ?"], a: "Le <b>lit</b> et le <b>hamac</b> dans deux pièces.", o: "Dors bien, toi !" },
    sien: { v: ["hamac", "sablier"], ok: (m) => mm(m.de("hamac"), m.de("sablier")), d: ["Je m’endors en regardant couler mon sablier."], a: "Le <b>sablier</b> dans la pièce du hamac.", o: "Déjà… je bâille." },
  });
  Object.assign(RANG, { fenetre: 1, chambres: 2, fratrie: 2, voisin: 3, dodotot: 9, jouets: 4 });
  HABITANTS.push({ i: "chirurgien", n: "du poisson-chirurgien", c: "soigneux", e: ["tresor", "amis", "soleil"], ville: 1 }, { i: "perroquet", n: "du poisson-perroquet", c: "joyeux", e: ["soleil", "danse", "vue"], ville: 1 }, { i: "papillon", n: "du poisson-papillon", c: "calme", e: ["lecture", "tresor", "leger"], ville: 1 });
}
const NOMS_FOYERS = { 4: "des deux colocataires", 5: "des hippocampes", 8: "du clown et du mandarin", 11: "du chirurgien et de son petit", 12: "du globe et de la tortue", 13: "de la famille perroquet", 14: "de la famille hippocampe" };
/* les objets d'un déménagement : ce que les envies demandent, puis de quoi remplir sans tasser */
const compose = (i) => {
  const q = FOYERS[i], r = hasard(900 + i * 137), mel = (L) => L.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), tout = Object.values(MEUBLES).filter((m) => !m.rare && m.id !== "canape"), M = MAISONS[q.m];
  const deja = q.chez === undefined ? [] : compose(q.chez).L, L = deja.map((id) => MEUBLES[id]), a = (t) => L.some((m) => m.t.includes(t)), large = () => L.filter((m) => m.g === "sol" && !m.petit).reduce((t, m) => t + m.w, 0);
  const met = (m) => m && !L.includes(m) && !(m.t.includes("lit") && a("lit")) && !(m.t.includes("mus") && a("mus")) && L.push(m);
  const un = (t) => { if (t.startsWith("petitlit")) return met(MEUBLES[t]); if (!a(t)) met(mel(tout.filter((m) => m.t.includes(t) && (t !== "lum" || m.g === "plafond")))[0]); };
  if (deja.length) L.push(MEUBLES.hamac); else if (!i) met(MEUBLES.lit); else un("lit"); // le colocataire arrive avec son hamac
  if (typeof q.cadre === "string") met(MEUBLES.tableau); (q.avec || []).forEach((id) => met(MEUBLES[id]));
  for (const [k] of q.e) for (const t of ENVIES[k].v) t === "souvenir2" ? mel(tout.filter((m) => m.t.includes("souvenir"))).find(met) : un(t);
  for (const m of mel(tout)) { if (L.length >= q.n) break; if (m.g !== "sol" && L.filter((x) => x.g === m.g).length >= 2) continue; if (m.g === "sol" && !m.petit && large() + m.w > M.P.length * 205 - (q.statue ? 120 : 0)) continue; if (m.petit && L.filter((x) => x.petit).length >= 4) continue; met(m); }
  if (q.refait !== undefined) deja.push(...L.map((m) => m.id)); // rien à déménager : tout est déjà là
  const h = HABITANTS.find((h) => h.i === q.qui[0]), petits = q.p || [];
  return { n: VOYAGE + i, M, h: NOMS_FOYERS[i] ? { ...h, n: NOMS_FOYERS[i] } : h, gens: [...q.qui.map((i) => ({ i })), ...petits.map((i) => ({ i, petit: 1 }))], E: q.e.map(([k, qui, mot]) => [k, mot || ENVIES[k].d[0], qui]), L: [...deja, ...mel(L.filter((m) => !deja.includes(m.id))).map((m) => m.id)], deja, cadre: q.cadre, naissance: q.naissance, mot: q.mot, dit: q.dit, ...(q.pap ? { nus: q.nus, pap: q.pap, images: q.images, guir: q.guir, soif: q.soif, panne: q.panne, refait: q.refait !== undefined } : {}), ...(M.murs === "e" ? { fr: CIELS[q.m].map((f, k) => (q.ciel && q.ciel[k]) || f), vole: L.filter((m) => (q.vole || []).some((t) => t === "*" ? m.g === "sol" : m.id === t || m.t.includes(t))).map((m) => m.id), pluie: q.pluie, tete: q.tete, refait: q.refait !== undefined } : {}), ...(q.sales ? { fr: FRESQUES[q.m].map((f, k) => (q.fr && q.fr[k]) || f), refait: q.refait !== undefined, reno: { sales: q.sales, statue: q.statue, tas: q.tas, caches: q.caches, objets: [...(q.statue ? [`st_${q.statue[0]}${q.statue[1]}`] : []), ...(q.caches || []).map((c) => c[0])] } } : {}) };
};
/* la surprise tombe dans neuf déménagements sur quinze : une trouvaille différente à chaque fois */
const SURPRISES = LAGON.flatMap((q, i) => (q.s.includes("surprise") ? [i] : []));

/* ---- la grande place : trois tableaux côte à côte, mêmes gestes, aucune envie ; tout y est bon ---- */
const PLACE = 9000;
// chez Zeni, la pelote et le canard de bain restent eux-mêmes
for (const [id, i, n, w] of [["p_pelote", "pelote", "la pelote", 64], ["p_canard", "canard", "le canard", 52]]) MEUBLES[id] = { id, i, n, w, ht: w / T[i], g: "sol", t: [], petit: 1, vie: "saute", rare: 2, cases: { w: 1, h: 1, t: "" } };
for (const [id, i, n, w, vie] of [["p_phare", "phare", "le phare", 112, "lum"], ["p_cafe", "cafe", "le café", 200, "bulle"], ["p_paillote", "paillote", "la paillote", 170, "balance"], ["p_moulin", "moulin", "le moulin", 116, "balance"], ["p_benitier", "benitier", "le bénitier", 130, "brille"], ["p_champis", "champis", "les champignons", 112, "brille"]]) MEUBLES[id] = { id, i, n, w, ht: w / T[i], g: "sol", t: ["place"], vie, rare: 2, cases: { w: 1, h: 1, t: "" } };
const placeDe = (im) => {
  const W = 1152, H = 500, cadre = (h) => `<svg style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible" viewBox="0 0 ${W} ${H}">${h}</svg>`, d = `M26 0H${W - 26}Q${W} 0 ${W} 26V${H - 26}Q${W} ${H} ${W - 26} ${H}H26Q0 ${H} 0 ${H - 26}V26Q0 0 26 0Z`, base = `<path d="${d}" fill="#fffaf0" stroke="#fffaf0" stroke-width="22" stroke-linejoin="round"/>`;
  const M = { id: "place", nom: "La grande place", W, H, haut: 20, marge: 24, bas: 0, seuil: [576, 460, 1], P: [0, 1, 2].map((c) => ({ c, r: 0, i: c, coins: [0, 0, 0, 0] })) };
  M.ouverte = () => { const n = "p" + ++nid; return cadre(`${base}<clipPath id="${n}"><path d="${d}"/></clipPath><g clip-path="url(#${n})">${M.P.map((p) => `<image href="${IU(`${im}-${p.i}`)}" x="${p.c * CW}" width="${CW + 0.6}" height="${CH}" preserveAspectRatio="none"/>`).join("")}</g>`); };
  M.fermee = () => ""; M.nuit = (o) => cadre(`<path d="${d}" fill="#10285c" opacity="${o}"/>`);
  return M;
};
const LA_PLACE = { n: PLACE, M: placeDe("piece-place"), place: 1, h: { i: "clown", n: "d’Anse-aux-Bulles" }, gens: LAGON.map((q) => ({ i: q.qui.at(-1) })), E: [], mot: "« On décore la place tous ensemble ! »", deja: [], L: ["p_cafe", "reverbere", "manege", "p_phare", "banc", "p_benitier", "p_moulin", "arbretoiles", "p_champis", "p_paillote", "balancoire", "etoiletombee"] };
