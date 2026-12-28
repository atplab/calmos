// Les meubles, les habitants et leurs envies. Un déménagement se tire au sort à partir de son numéro : le même numéro redonne la même partie.
const MEUBLES = (() => {
  const table = `<svg viewBox="0 0 96 42" preserveAspectRatio="none">${vol("M16 10H25L21 42H13Z", "#7a5c50", [13, 10, 12, 32])}${vol("M71 10H80L83 42H75Z", "#6b5149", [71, 10, 12, 32])}${vol("M4 0H92Q96 0 95 5L93 10Q92 12 88 12H8Q4 12 3 10L1 5Q0 0 4 0Z", "#9c7765", [0, 0, 96, 12], 0.3)}<path d="M30 12Q48 22 66 12" fill="none" stroke="#6b5149" stroke-width="3"/></svg>`;
  const cadre = `<svg viewBox="0 0 60 46">${vol("M2 0H58Q60 0 60 2V44Q60 46 58 46H2Q0 46 0 44V2Q0 0 2 0Z", "#b98d55", [0, 0, 60, 46], 0.3)}<rect x="6" y="6" width="48" height="34" fill="#a9dbe2"/><path d="M6 25Q18 20 30 25T54 24V40H6Z" fill="#4c9fb5"/><path d="M6 33Q20 27 34 33T54 32V40H6Z" fill="#e3c794"/><circle cx="42" cy="14" r="4.500" fill="#ffe3a6"/><path d="M20 24L28 12V24Z" fill="#fff"/><path d="M17 25H32L29 29H20Z" fill="#8d6c5d"/></svg>`;
  // pelote et canard : les deux doudous (ourson et lapin en peluche) ; les clés sont restées, pour les parties commencées et les mêmes tirages
  // fil : ce qui dépasse au-dessus d'une lampe pendue, jusqu'à sa rosace au plafond
  // g : sol, mur ou plafond ; t : à quoi il sert ; vie : comment il réagit au doigt
  const L = {
    lit: { n: "le lit", i: "nlit", w: 178, t: "lit", vie: "dodo" }, hamac: { n: "le hamac", i: "hamac", w: 186, t: "lit", vie: "dodo" },
    lanterne: { n: "la lanterne", i: "lanterne", w: 68, g: "plafond", fil: 12, t: "lum", vie: "lum" }, lampions: { n: "les lampions", i: "lampions", w: 190, g: "plafond", t: "lum fete", vie: "lum" }, meduse: { n: "la lampe méduse", i: "meduse", w: 84, g: "plafond", fil: 26, t: "lum", vie: "lum" }, reverbere: { n: "le réverbère", i: "reverbere", w: 62, t: "lum", vie: "lum" }, scaphandre: { n: "le scaphandre", i: "scaphandre", w: 100, t: "lum", vie: "lum" },
    gramophone: { n: "le gramophone", i: "gramophone", w: 112, t: "mus", vie: "disque" }, orgue: { n: "l’orgue", i: "orgue", w: 144, t: "mus", vie: "notes" }, carillon: { n: "le carillon", i: "carillon", w: 104, t: "mus", vie: "notes" }, xylophone: { n: "le xylophone", i: "xylophone", w: 124, t: "mus", vie: "notes" },
    livres: { n: "la bibliothèque", i: "bibliotheque", w: 154, t: "livres", vie: "livre" }, table: { n: "la table", h: table, w: 152, ht: 72, t: "table", plat: 1, vie: "bulle" }, coffre: { n: "le coffre", i: "coffre", w: 110, t: "coffre", plat: 1, vie: "brille" }, banc: { n: "le banc", i: "banc", w: 158, t: "banc", vie: "bulle" },
    telescope: { n: "la longue-vue", i: "telescope", w: 104, t: "etoiles", vie: "brille" }, kaleidoscope: { n: "le kaléidoscope", i: "kaleidoscope", w: 122, t: "", vie: "brille" }, cinema: { n: "le cinéma", i: "cinema", w: 170, t: "cinema", vie: "film" }, horloge: { n: "l’horloge", i: "xhorloge", w: 64, t: "horloge", vie: "balance" }, velo: { n: "le vélo", i: "velo", w: 136, t: "velo", vie: "balance" }, olivier: { n: "l’olivier", i: "olivier", w: 98, t: "plante", vie: "balance" },
    bocal: { n: "le bocal", i: "bocal", w: 72, petit: 1, t: "bocal", vie: "bulle" }, plante: { n: "la plante", i: "planetepot", w: 78, petit: 1, t: "plante", vie: "balance" }, bouquet: { n: "le bouquet", i: "jdbouquet", w: 70, petit: 1, t: "plante", vie: "balance" }, canard: { n: "le lapin en peluche", i: "lapin", w: 47, petit: 1, t: "doudou", vie: "saute" }, pelote: { n: "l’ourson", i: "ourson", w: 56, petit: 1, t: "doudou", vie: "saute" }, sablier: { n: "le sablier", i: "sablier", w: 44, petit: 1, t: "souvenir", vie: "tourne" }, nuage: { n: "le nuage en bouteille", i: "nuage", w: 46, petit: 1, t: "souvenir", vie: "bulle" }, neige: { n: "la boule à neige", i: "xsneige", w: 52, petit: 1, t: "souvenir", vie: "brille" }, photo: { n: "l’appareil photo", i: "photo", w: 68, petit: 1, t: "souvenir", vie: "film" }, fusee: { n: "la fusée", i: "fusee", w: 84, petit: 1, t: "souvenir", vie: "saute" },
    tableau: { n: "le tableau", get h() { return JEUX.cadre === undefined ? cadre : `<img alt="" draggable="false" src="${IU(nomCadre(JEUX.cadre))}">`; }, w: 104, ht: 80, g: "mur", t: "tableau", vie: "balance" }, ammonite: { n: "l’ammonite", i: "ammonite", w: 72, g: "mur", t: "", vie: "tourne" }, etoile: { n: "l’étoile de mer", i: "etoile", w: 76, g: "mur", t: "", vie: "saute" }, ballon: { n: "la montgolfière", i: "montgolfiere", w: 84, g: "plafond", t: "", vie: "balance" },
  };
  // le canapé arrive par l'étape du gros canapé ; les trouvailles, par les cartons surprise
  const canape = `<svg viewBox="0 0 150 78">${vol("M12 24Q12 6 30 6H120Q138 6 138 24V52H12Z", "#e0776f", [12, 6, 126, 46], 0.25)}<path d="M75 8V44" stroke="#17324c" stroke-width="2" opacity=".2"/>${vol("M22 40H128V60H22Z", "#f0958a", [22, 40, 106, 20], 0.25)}<path d="M75 41V60" stroke="#17324c" stroke-width="2" opacity=".25"/>${vol("M2 34Q2 24 13 24T24 34V66H2Z", "#e0776f", [2, 24, 22, 42], 0.25)}${vol("M126 34Q126 24 137 24T148 34V66H126Z", "#cf665f", [126, 24, 22, 42], 0.15)}<path d="M12 66h9l-2 12h-5zM129 66h9l-2 12h-5z" fill="#6b5149"/>${vol("M34 26q12-7 24 0 5 11 0 20-12 5-24 0-5-9 0-20z", "#f5e6ae", [30, 22, 32, 26])}</svg>`;
  L.canape = { n: "le canapé", h: canape, w: 168, ht: 87, t: "canape", vie: "bulle" };
  for (const [id, n, w, vie] of [["etoiletombee", "l’étoile tombée", 100, "brille"], ["planetaire", "le planétaire", 120, "tourne2"], ["balancoire", "la balançoire de lune", 118, "balance"], ["soucoupe", "la soucoupe", 124, "saute"], ["theatre", "le petit théâtre", 136, "film"], ["arbretoiles", "l’arbre à étoiles", 122, "brille"], ["bathysphere", "la bathysphère", 92, "bulle"], ["manege", "le manège", 130, "notes2"], ["cerfvolant", "le cerf-volant", 74, "balance"]]) L[id] = { n, i: id, w, t: "rare", vie, rare: 1 };
  for (const [id, m] of Object.entries(L)) { m.id = id; m.g = m.g || "sol"; m.ht = m.ht || m.w / T[m.i]; m.t = m.t.split(" "); }
  // cases dans la cale : largeur, hauteur, et p pend, f fragile, l très lourd
  const C = { lit: "21", hamac: "31", lanterne: "11p", lampions: "21p", meduse: "12p", reverbere: "12", scaphandre: "22l", gramophone: "22", orgue: "22", carillon: "22", xylophone: "21", livres: "22", table: "21", coffre: "21l", banc: "31", telescope: "22", kaleidoscope: "22", cinema: "32", horloge: "12", velo: "21", olivier: "22", bocal: "11f", plante: "11", bouquet: "11", canard: "11", pelote: "11", sablier: "12f", nuage: "12f", neige: "11f", photo: "11", fusee: "11", tableau: "11", ammonite: "11", etoile: "11", ballon: "12p", canape: "21" };
  for (const m of Object.values(L)) { const c = C[m.id] || "22"; m.cases = { w: +c[0], h: +c[1], t: c[2] || "" }; }
  return L;
})();
const TROUVAILLES = Object.values(MEUBLES).filter((m) => m.rare).map((m) => m.id);

const HABITANTS = [
  { i: "clown", n: "du poisson-clown", c: "peureux", e: ["noir", "doudou", "vertige", "tresor", "leger"] },
  { i: "pieuvre", n: "de la pieuvre", c: "curieuse", e: ["lecture", "etoiles", "bocal", "souvenirs", "heure"] },
  { i: "mandarin", n: "du poisson-mandarin", c: "fêtard", e: ["danse", "fete", "amis", "cinema", "bocal"] },
  { i: "tortue", n: "de la tortue", c: "voyageuse", e: ["velo", "vue", "souvenirs", "mer", "soleil"] },
  { i: "axolotl", n: "de l’axolotl", c: "endormi", e: ["leger", "heure", "cinema", "doudou", "noir"] },
  { i: "globe", n: "du poisson-globe", c: "rêveur", e: ["etoiles", "vue", "mer", "soleil", "danse"] },
  { i: "hippo", n: "de l’hippocampe", c: "coquet", e: ["amis", "soleil", "tresor", "lecture", "vertige"] },
];
/* une envie : ce que l'habitant dit, ce qu'il faut deviner, la vérification, l'indice si on touche sa phrase, son merci.
   m = la maison en cours : m.de(tag) = objets posés de ce genre ; o.p = sa pièce */
const ENVIES = (() => {
  const mm = (a, b) => a.some((x) => b.some((y) => x !== y && x.p === y.p));
  return {
    noir: { d: ["J’ai un peu peur du noir.", "La nuit, j’aime garder une lueur."], v: ["lit", "lum"], ok: (m) => mm(m.de("lit"), m.de("lum")), a: "Une <b>lumière</b> dans la pièce où il dort.", o: "Je n’ai plus peur !" },
    leger: { d: ["Le moindre bruit me réveille.", "J’ai le sommeil léger."], v: ["lit", "mus"], ok: (m) => m.de("lit").length && m.de("mus").length && !mm(m.de("lit"), m.de("mus")), a: "La <b>musique</b> loin du lit.", o: "Quel calme !" },
    lecture: { d: ["Je lis jusqu’à tard le soir.", "Mes yeux se fatiguent quand je lis."], v: ["livres", "lum"], ok: (m) => mm(m.de("livres"), m.de("lum")), a: "Une <b>lumière</b> près des livres.", o: "Encore un chapitre !" },
    etoiles: { d: ["Je veux voir les étoiles de près.", "Le ciel me fait rêver."], v: ["etoiles"], ok: (m) => m.de("etoiles").some((o) => o.p.r === 0), a: "La <b>longue-vue</b> tout en haut.", o: "J’en vois mille !" },
    vertige: { d: ["J’ai le vertige quand je dors.", "En hauteur, je ne ferme pas l’œil."], v: ["lit"], ok: (m) => m.de("lit").some((o) => o.p.r === m.M.bas), a: "Le <b>lit</b> tout en bas.", o: "Bien au sol, ouf !" },
    vue: { d: ["J’aime me réveiller avec la vue.", "Le matin, je regarde passer les bancs."], v: ["lit"], ok: (m) => m.de("lit").some((o) => o.p.hublot), a: "Le <b>lit</b> dans une pièce avec un hublot.", o: "Quel beau réveil !" },
    doudou: { d: ["Je ne dors jamais sans mon doudou.", "J’ai besoin d’un câlin pour dormir."], v: ["lit", "doudou"], ok: (m) => mm(m.de("lit"), m.de("doudou")), a: "Un <b>doudou</b> dans la pièce où il dort.", o: "Bonne nuit, toi !" },
    soleil: { d: ["Mes plantes boudent, il fait trop sombre.", "Ma plante cherche le soleil."], v: ["plante"], ok: (m) => m.de("plante").every((o) => o.p.hublot) && m.de("plante").length > 0, a: "Les <b>plantes</b> dans une pièce avec un hublot.", o: "Elle sourit !" },
    bocal: { d: ["Mon petit voisin aime prendre de la hauteur.", "Au sol, mon poisson ne voit rien."], v: ["bocal", "table"], ok: (m) => m.de("bocal").some((o) => o.sur), a: "Le <b>bocal</b> sur un meuble ou une étagère.", o: "Il voit tout !" },
    cinema: { d: ["Le soir, je regarde un film sous la couette.", "Je m’endors toujours devant un film."], v: ["lit", "cinema"], ok: (m) => mm(m.de("lit"), m.de("cinema")), a: "Le <b>cinéma</b> dans la pièce où il dort.", o: "Chut, ça commence !" },
    mer: { d: ["Je veux m’endormir devant la mer.", "La mer m’aide à rêver."], v: ["lit", "tableau"], ok: (m) => mm(m.de("lit"), m.de("tableau")), a: "Le <b>tableau</b> dans la pièce où il dort.", o: "J’entends les vagues !" },
    heure: { d: ["La nuit, je ne veux pas savoir l’heure.", "Tic, tac… impossible de dormir."], v: ["lit", "horloge"], ok: (m) => m.de("lit").length && m.de("horloge").length && !mm(m.de("lit"), m.de("horloge")), a: "L’<b>horloge</b> loin du lit.", o: "Quelle heure ? Aucune idée !" },
    amis: { d: ["J’invite souvent du monde à souper.", "Mes amis restent toujours manger."], v: ["table", "banc"], ok: (m) => mm(m.de("table"), m.de("banc")), a: "Le <b>banc</b> avec la <b>table</b>.", o: "À table !" },
    danse: { d: ["Quand la musique joue, il me faut de la place.", "Je danse avec de grands gestes."], v: ["mus"], ok: (m) => m.de("mus").some((o) => m.dans(o.p).filter((q) => q.d.g === "sol" && !q.sur).length === 1), a: "La <b>musique</b>, seule sur son plancher.", o: "Et un, et deux !" },
    fete: { d: ["Chez moi, c’est la fête tous les soirs.", "Une fête, ça se prépare !"], v: ["mus", "fete"], ok: (m) => mm(m.de("mus"), m.de("fete")), a: "Les <b>lampions</b> avec la musique.", o: "Que la fête commence !" },
    tresor: { d: ["Personne ne doit voir mon trésor.", "Mon coffre n’aime pas les curieux."], v: ["coffre"], ok: (m) => m.de("coffre").some((o) => !o.p.hublot), a: "Le <b>coffre</b> dans une pièce sans hublot.", o: "Ni vu ni connu !" },
    velo: { d: ["Le matin, je pars toujours en coup de vent.", "Monter mon vélo ? Trop lourd !"], v: ["velo"], ok: (m) => m.de("velo").some((o) => o.p.r === m.M.bas), a: "Le <b>vélo</b> tout en bas.", o: "Prêt à partir !" },
    avant: { d: ["Je veux ma chambre comme avant.", "Tu te souviens de ma vieille chambre ?"], v: [], ok: (m) => { const L = m.memoire.map((id) => m.O[id]); if (L.some((o) => !o || !o.mis)) return false; const [a, b, c] = L; return a.p === b.p && b.p === c.p && a.x < b.x === m.gauche && (Math.abs(c.x - a.x) < Math.abs(c.x - b.x)) === m.haut; }, a: "", o: "On dirait vraiment avant !" },
    souvenirs: { d: ["Mes souvenirs de voyage restent ensemble.", "J’aime voir tous mes souvenirs d’un coup."], v: ["souvenir", "souvenir2"], ok: (m) => { const s = m.de("souvenir"); return s.length > 1 && s.every((o) => o.p === s[0].p); }, a: "Tous les <b>petits souvenirs</b> dans la même pièce.", o: "Que de voyages !" },
  };
})();

const hasard = (g) => { g = (g * 48271 + 11) % 2147483647 || 7; return () => (g = (g * 48271) % 2147483647) / 2147483647; };
/* le déménagement numéro n ; à partir de 2100, ce sont les maisons des grands déménagements */
const VOYAGE = 2100;
const demenagement = (n) => (n === PLACE ? LA_PLACE : n === PLACE + 1 ? LA_PLACE2 : n === PLACE + 2 ? LA_PLACE3 : n === PLACE + 3 ? LA_PLACE4 : n >= VOYAGE ? JEUX.voyage.maison(n - VOYAGE) : ordonne(tire(n)));
/* envies et cartons dans le même ordre : ce que la phrase demande sort en premier. D'abord les envies qui fixent une pièce,
   puis celles qui viennent se greffer sur le même meuble ; ainsi, suivre les phrases suffit, sans rien redéplacer */
const RANG = { danse: 0, tresor: 1, velo: 1, vertige: 2, vue: 2, etoiles: 2, avant: 3, cinema: 4, amis: 5, soleil: 6, souvenirs: 6 };
const ordonne = (D) => {
  const a = (id, t) => MEUBLES[id].t.includes(t), sortis = [], E = [], reste = [...D.E]; // sortis : dans l'ordre où ils sortent des cartons
  const objets = (k) => k === "avant" ? D.memoire : ENVIES[k].v.flatMap((t) => { const C = D.L.filter((id) => a(id, t)); return t === "plante" || t === "souvenir" ? C : [C.find((id) => t !== "lum" && sortis.includes(id)) || C.find((id) => !sortis.includes(id)) || C[0]].filter(Boolean); });
  while (reste.length) {
    const prix = ([k]) => (RANG[k] ?? 7) - (sortis.length && objets(k).some((id) => sortis.includes(id)) ? 10 : 0);
    const e = reste.reduce((x, y) => (prix(y) < prix(x) ? y : x)); reste.splice(reste.indexOf(e), 1); E.push(e);
    const neufs = [...new Set(objets(e[0]))].filter((id) => !sortis.includes(id)).sort((x, y) => (e[0] === "avant" ? 0 : MEUBLES[y].w - MEUBLES[x].w)); sortis.push(...neufs);
  }
  return { ...D, E, L: [...sortis, ...D.L.filter((id) => !sortis.includes(id))], L0: D.L };
};
/* dès la troisième ville, quatre envies ; sauf dans ces maisons, où la quatrième ne tient pas avec les autres (vérifié par outils/env4.mjs) */
const SAGES = [37, 160];
const tire = (n) => {
  const M = MAISONS[["theiere", "phare", "botte"][n % 3]], h = HABITANTS[n % 7], j = n >= VOYAGE ? n - VOYAGE : n, pal = n >= VOYAGE ? JEUX.voyage.durete(j, "maison") : palier(j);
  // le premier garde les mêmes meubles que la toute première maquette
  if (!n) return { n, M, h, E: ["noir", "doudou"].map((k) => [k, ENVIES[k].d[0]]), L: ["lit", "lanterne", "bocal", "table", "gramophone", "canard"] };
  const r = hasard(5 + n * 7841), mel = (L) => L.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), N = j < 3 ? 6 + j : [8, 10, 12][pal]; // des objets sans tasser : la maison n'est jamais pleine à craquer
  const envies = mel(h.e).slice(0, j < 3 ? 2 : n >= VOYAGE && elan(j, pal) > 1.5 && !SAGES.includes(j) ? 4 : 3).filter((k, i, E) => !(j >= 100 && n >= VOYAGE && k === "cinema" && E.includes("danse"))), L = [], /* danser seul et dormir devant un film prennent deux pièces à eux deux : jamais ensemble */ tout = Object.values(MEUBLES).filter((m) => !m.rare && m.id !== "canape");
  const large = () => L.filter((m) => m.g === "sol" && !m.petit).reduce((t, m) => t + m.w, 0);
  const place = (m) => m && !L.includes(m) && !(m.t.includes("lit") && L.some((q) => q.t.includes("lit"))) && !(m.t.includes("mus") && L.some((q) => q.t.includes("mus"))) && L.push(m);
  // une lampe demandée pend au plafond : elle ne prend pas de plancher, l'envie reste toujours faisable
  const un = (t) => { const c = mel(tout.filter((m) => m.t.includes(t) && (t !== "lum" || m.g === "plafond"))); if (!c.some((m) => L.includes(m))) place(c[0]); };
  un("lit");
  for (const k of envies) for (const t of ENVIES[k].v) { if (t === "souvenir2") mel(tout.filter((m) => m.t.includes("souvenir"))).find(place); else un(t); }
  for (const g of mel(["plafond", "mur"])) if (!L.some((m) => m.g === g)) place(mel(tout.filter((m) => m.g === g))[0]);
  for (const m of mel(tout)) { if (L.length >= N) break; if (m.g === "plafond" && L.filter((q) => q.g === "plafond").length >= 2) continue; if (m.g === "mur" && L.filter((q) => q.g === "mur").length >= 2) continue; if (m.g === "sol" && !m.petit && large() + m.w > M.P.length * 215) continue; if (m.petit && L.filter((q) => q.petit).length >= 4) continue; place(m); }
  return { n, M, h, E: envies.map((k) => [k, ENVIES[k].d[Math.floor(r() * 2)]]), L: mel(L).map((m) => m.id) };
};
