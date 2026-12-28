// Le grand déménagement : un habitant, ses objets, et des étapes qui changent d'une fois à l'autre. Tout s'enchaîne sans rien quitter ; on peut s'arrêter n'importe quand et reprendre au même endroit.
{
  const dessin = (id) => { const m = MEUBLES[id]; return m.h ? m.h.replace("<svg", '<svg width="100%" height="100%"') : img(m.i); };
  const ETAPES = {
    regard: { nom: "Dernier regard", dit: "Voir sa vieille chambre", bravo: "La photo est prise !", im: "tableau" },
    cartons: { nom: "Les cartons mélangés", dit: "Trouver à qui est chaque carton", bravo: "Chacun a les siens !", im: 0 },
    bateau: { nom: "Le bateau", dit: "Charger ses meubles", im: "ancre" },
    boutique: { nom: "L’escale", dit: "Aider à la boutique de coquilles" },
    canape: { nom: "Le gros canapé", dit: "Passer les couloirs", bravo: "Il est passé !", im: "canape" },
    bulles: { nom: "Les bulles porteuses", dit: "Monter les meubles par la fenêtre", bravo: "Tout est monté !", im: "bulle" },
    maison: { nom: "La nouvelle maison", dit: "Tout installer", im: "lit" },
    surprise: { nom: "La surprise", dit: "Ouvrir le dernier carton", im: "cadeau" },
  };
  /* les étapes du voyage v : la première fois, l'essentiel ; ensuite deux étapes tirées parmi quatre, et parfois la chambre de mémoire */
  const etapes = (v) => {
    if (v < NV) return FOYERS[v].s;
    const r = hasard(v * 611 + 5), mel = (L) => L.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const mil = mel([["boutique", "bulles"], ["boutique", "canape"], ["bulles", "canape"], ["bulles"], ["canape"]])[0];
    return [r() < 0.5 && "regard", "bateau", ...mil, "maison", "surprise"].filter(Boolean);
  };
  /* la difficulté d'une étape. Dans le Lagon : ce qui est nouveau ce jour-là est facile, le reste normal. Ensuite, un déménagement corsé
     sur cinq, et une seule de ses étapes l'est ; celle d'après est facile */
  const durete = (v, e) => {
    if (v < 3 || v === NL || v === NA || v === NE) return 0; if (v >= NL && v < NV) { const q = FOYERS[v], i = q.s.indexOf(q.dur); return !q.dur ? 1 : e === q.dur ? 2 : q.s.indexOf(e) === i + 1 ? 0 : 1; } if (v < NL) return [].concat(LAGON[v].neuf || []).includes(e) || (e === "bateau" && LAGON[v].cale.nv) ? 0 : 1;
    const p = palier(v); if (p !== 2) return p; const E = etapes(v).filter((x) => x !== "regard" && x !== "surprise"), d = Math.floor(v / 5) % E.length, i = E.indexOf(e); return i === d ? 2 : i === d + 1 ? 0 : 1;
  };
  /* la cale de chaque déménagement écrit : ses meubles (« meuble:x,y » = un petit carton attaché dans ce casier, à partir du coin bas gauche du meuble),
     sa forme (la première case de chaque colonne), sa hauteur, ses règles (p ça pend, f fragile). Choisies par mesure (outils/cales.mjs) :
     combien de gestes en trop fait un joueur simulé ; le but de chaque voyage est donné par JEUX.elan (commun.js) */
  const CALES = {
    0: "meduse lit gramophone pelote bocal|0000|3|",
    1: "scaphandre:-1,0 lit meduse velo bocal|0000|3|",
    2: "meduse:1,1 telescope nuage canard lit|0000|3|",
    3: "banc hamac lampions neige table tableau|0000|3|p",
    4: "sablier:-1,0 hamac:1,1 tableau|0000|3|",
    5: "hamac:1,1 banc:0,-1 bocal canape:0,1 sablier:1,1 gramophone:1,-1|00000|4|",
    6: "kaleidoscope livres sablier:1,1 canard lit neige|00000|3|f",
    7: "bocal table coffre:0,1 photo horloge gramophone lampions:1,1|0000|4|f",
    8: "table:1,1 xylophone tableau telescope:2,0 banc hamac:1,1 canape|00000|4|",
    9: "lit:1,1 plante lampions ballon:-1,1 nuage:1,0 gramophone:0,-1 coffre:1,1|00000|4|p",
    10: "canape gramophone:-1,1 lampions nuage sablier:-1,1 hamac:0,1 plante|10000|4|",
    11: "hamac:0,-1 scaphandre:-1,0 meduse:1,1 livres:0,2 ballon pelote|00000|4|",
    12: "sablier bocal canape:1,1 lampions scaphandre:1,2 lit:0,-1|0000|4|f",
    13: "petitlit petitlit2 velo gramophone hamac:2,-1 fusee|1000|4|",
    14: "lanterne hamac:0,1 sablier:1,0 petitlit:0,-1 xylophone ballon:-1,0|0000|4|p",
    15: "livres carillon:2,1 nuage:1,0 lit pelote|00000|3|",
    16: "coffre:1,1 table:1,-1 pelote hamac:1,-1 ballon:1,0|1100|4|",
    17: "kaleidoscope:0,2 lanterne ballon:-1,1 canape neige lit:1,1|00000|3|p",
    18: "ballon:1,1 gramophone:1,-1 meduse plante telescope:1,2 hamac:2,-1|00000|4|",
    20: "banc:1,-1 lit:1,-1 photo table:0,-1 pelote|10002|3|",
    21: "xylophone:0,-1 etoile sablier:-1,0 lampions:0,-1 lanterne telescope|00000|3|",
    22: "meduse:-1,1 hamac carillon:2,1 olivier:-1,0 plante canape:0,1|00000|4|p",
    23: "orgue:0,-1 hamac:0,-1 canape:1,1 telescope:1,-1 bocal bouquet|00100|4|",
    24: "velo lit:0,1 livres carillon plante lanterne olivier:0,2|00000|4|",
    25: "lit meduse:-1,0 ballon:1,0 ammonite kaleidoscope:1,2 petitlit|0000|4|",
    26: "olivier bouquet canape table hamac:2,-1 coffre|1000|4|",
    28: "canape petitlit2:0,-1 nuage:-1,0 petitlit lanterne velo lit|0001|4|p",
    29: "olivier lampions:1,-1 hamac carillon meduse coffre petitlit|00000|4|",
    30: "telescope lit:1,1 pelote canard table:0,1|0000|3|",
    31: "meduse ballon:-1,1 canard coffre ammonite olivier hamac|0000|4|p",
    32: "canape:1,1 lit:0,1 table:1,1 ammonite telescope:0,-1 photo fusee|20001|4|",
    33: "banc:2,-1 hamac:0,-1 sablier:-1,1 photo gramophone bouquet|10002|4|f",
    35: "livres bouquet lit:1,1 sablier:-1,0 reverbere:1,0 scaphandre:1,-1 tableau|00000|4|",
    36: "xylophone:1,-1 banc:1,-1 hamac:1,1 ballon:1,1 lanterne table|10002|4|",
    37: "telescope:0,2 fusee bouquet livres:2,1 ballon:1,0 bocal hamac|10000|4|",
    38: "sablier:-1,1 petitlit canape:1,-1 lampions:0,-1 bouquet table:0,-1 lit|20001|4|p",
    39: "ballon:1,1 livres plante olivier:-1,1 hamac gramophone|00000|4|",
    40: "meduse:-1,1 lampions:0,-1 gramophone:2,0 fusee neige banc photo lit:0,-1|0000|5|p",
    41: "lit lampions:0,-1 canape:0,1 gramophone table:1,1 telescope:1,2|00000|4|",
    42: "lampions:1,-1 scaphandre:0,2 livres:1,2 hamac etoile nuage:-1,0|00000|4|p",
    43: "scaphandre:2,1 carillon:-1,0 lit:1,-1 petitlit:1,-1 fusee velo:1,1|00000|4|",
    44: "meduse:-1,0 livres:2,1 table:1,-1 canape lit:1,1 sablier:1,1 neige|00000|4|p",
    45: "lampions:1,1 nuage:-1,1 xylophone:0,-1 tableau table:1,1 bocal hamac ammonite|11000|4|f",
    46: "lampions:1,-1 sablier:-1,0 petitlit:0,1 lit canape:1,1 olivier:-1,1 tableau|00000|4|p",
    47: "ballon coffre:1,-1 lit:1,1 olivier:0,2 reverbere banc sablier|00000|4|p",
    48: "bouquet lampions:0,-1 hamac:2,-1 petitlit2:1,1 carillon:2,1 tableau petitlit:0,1|00000|4|p",
    49: "table:1,-1 hamac plante ballon:1,0 livres:2,1 olivier|00001|4|",
    50: "kaleidoscope:0,2 lit:1,1 lampions:0,-1 xylophone:0,1 canard plante|0000|4|",
    51: "lit:1,-1 horloge ballon:1,1 orgue table:0,-1 photo|0000|4|p",
    52: "telescope:-1,1 canape:0,-1 livres hamac olivier lanterne|00000|4|",
    53: "table:0,-1 neige banc hamac gramophone:1,-1 meduse:-1,1 ammonite|00001|4|f",
    55: "ballon:-1,0 table banc:2,1 fusee lit coffre:1,1 canard|0000|4|p",
    56: "nuage table:1,-1 orgue:0,-1 ammonite meduse:1,0 hamac:0,-1 banc:2,1|20001|5|f",
    57: "ballon:1,1 fusee xylophone:1,1 hamac:0,1 lanterne banc:1,-1|0000|4|",
    58: "scaphandre:0,-1 lit:1,1 reverbere:1,0 telescope tableau bocal canape:0,1|00000|4|",
    59: "nuage xylophone:1,-1 bocal table:0,-1 lit:1,1 plante meduse:1,0|0000|4|f",
    60: "telescope sablier:1,1 horloge:1,0 gramophone:1,2 hamac ballon coffre|10002|5|p",
    61: "canape table tableau livres:-1,0 telescope lit:0,1 orgue:2,1 sablier:1,1|00000|5|",
    62: "gramophone coffre:0,1 hamac:2,1 tableau kaleidoscope:0,-1 plante|10001|4|",
    63: "lampions sablier:-1,0 table canape petitlit:0,1 velo:0,-1 lanterne|0000|4|p",
    64: "lampions:0,-1 canape:1,-1 lit:1,-1 scaphandre:-1,0 livres:-1,1 carillon:0,-1 neige|00000|5|p",
    65: "livres:-1,0 lampions:0,-1 hamac:0,-1 table:1,-1 banc:1,-1 canard|00000|4|",
    66: "coffre:1,-1 cinema:0,2 lanterne sablier:1,1 bouquet lit:1,1 olivier:-1,0|10001|5|p",
    67: "lampions:0,-1 petitlit lit:0,1 coffre:1,1 livres:-1,1 canape:0,1 bouquet|00000|4|p",
    68: "lanterne olivier coffre carillon:1,-1 canape:1,1 bocal hamac|00100|4|p",
    69: "kaleidoscope:-1,0 lit:1,1 nuage:-1,1 petitlit:1,1 neige banc:1,1 tableau|00000|4|",
    70: "ballon hamac table telescope tableau carillon:0,2 canape:0,1|00000|4|p",
    71: "neige livres:-1,1 orgue:2,0 lampions:1,1 ballon hamac:0,-1|00000|4|f",
    72: "lanterne lit meduse:-1,1 petitlit:1,-1 banc:1,1 reverbere:1,1 telescope|00000|4|p",
    73: "photo carillon:0,-1 petitlit:0,1 pelote banc velo:1,-1 hamac:1,-1 kaleidoscope:0,2|00000|5|",
    74: "lit:0,-1 lampions horloge:1,0 etoile lanterne cinema|0000|4|p",
    75: "lampions tableau hamac livres:2,0 cinema sablier:1,1|00000|4|p",
    76: "banc table:1,1 hamac nuage canape:1,1 livres lampions|00000|4|p",
    77: "coffre:1,-1 fusee banc:0,1 meduse:1,1 canard lit:0,1 gramophone:-1,0|00000|4|p",
    78: "ballon telescope:-1,1 lit:1,-1 nuage:-1,0 table canape:1,1 fusee lanterne|00000|4|p",
    79: "lit:0,-1 xylophone:1,-1 canape:1,1 banc table:1,-1 etoile|0000|4|",
    80: "ballon:-1,1 lampions:1,1 canape:1,1 lit fusee kaleidoscope velo:1,1 tableau|00000|4|",
    81: "canape meduse:-1,1 tableau carillon:2,1 kaleidoscope:2,1 neige pelote lit|00000|4|f",
    82: "hamac:1,1 ammonite orgue meduse:1,1 tableau telescope:2,1|10001|4|",
    83: "lampions:0,-1 livres:0,-1 hamac telescope canape:0,1 etoile|00001|4|",
    84: "hamac:1,-1 meduse:-1,0 nuage tableau reverbere coffre:1,-1|0001|4|",
    85: "lampions:0,1 canape table livres meduse horloge telescope|00100|4|",
    86: "cinema:2,-1 lampions lit table banc xylophone:0,-1|10000|4|",
    87: "olivier neige canape:0,-1 fusee lit:1,-1|0000|3|",
    88: "horloge canape orgue:-1,0 cinema lit:1,-1 nuage|00000|4|",
    89: "hamac:0,-1 canape:0,-1 gramophone telescope:-1,1 etoile fusee|11000|4|"
  };
  /* ce qu'on charge dans le bateau du voyage v : combien de meubles, et une ou deux règles, jamais plus */
  const charge = (v) => { const pal = durete(v, "bateau"); if (v < NV) return { pal, but: 46 * elan(v, pal), ...FOYERS[v].cale, fixe: CALES[v] }; const k = pal === 2 ? ["pf", "pm", "fm"][v % 3] : ["p", "f", "m", "", "p", "f"][Math.floor(hasard(v * 71 + 3)() * 6)]; return { pal, but: 46 * elan(v, pal), fixe: CALES[v], n: [5, 6 + (v % 3 === 0), 7][pal], p: k.includes("p"), f: k.includes("f"), marche: k.includes("m") }; };
  const butin = (v) => (v < NV ? villeDe(v).butin : [...TROUVAILLES, ...TROUVAILLES2, ...TROUVAILLES3, ...TROUVAILLES4]), rang = (v) => (v < NV ? Math.max(0, SURPRISES.filter((x) => villeDe(x) === villeDe(v)).indexOf(v)) : v), trouvaille = (v) => butin(v)[rang(v) % butin(v).length];
  /* la maison du voyage v : les mêmes objets servent à toutes les étapes */
  const memo = {};
  const maison = (v) => {
    if (memo[v]) return memo[v];
    const n = VOYAGE + v, lagon = v < NV, D = lagon ? compose(v) : tire(n), E = etapes(v), r = hasard(v * 331 + 17), utile = (id) => [...D.E, ...(v >= NE && lagon && FOYERS[v].plus ? [[FOYERS[v].plus]] : [])].some(([k]) => ENVIES[k].v.some((t) => MEUBLES[id].t.includes(t)));
    const change = (neuf) => { const L = D.L.filter((id) => !(D.deja || []).includes(id) && !(id === "tableau" && typeof D.cadre === "string") && !utile(id) && !(D.memoire || []).includes(id) && !(D.vole || []).includes(id) && !MEUBLES[id].rare && id !== "canape" && !MEUBLES[id].t.includes("lit")), g = L.filter((id) => MEUBLES[id].g === "sol" && !MEUBLES[id].petit), q = g[0] || L[0]; /* loin dans les déménagements sans fin : jamais plus que ce que les planchers peuvent porter */ if (v >= 100 && !g[0] && D.L.filter((id) => MEUBLES[id].g === "sol" && !MEUBLES[id].petit).reduce((t, id) => t + MEUBLES[id].w, MEUBLES[neuf].w) > (D.M.P.length - D.E.some(([k]) => k === "danse")) * 310) return; if (q) D.L[D.L.indexOf(q)] = neuf; else D.L.push(neuf); };
    if (E.includes("regard")) {
      const loin = D.E.slice(0, 2).some(([k]) => k === "leger" || k === "heure" || k === "danse"), lit = D.L.find((id) => MEUBLES[id].t.includes("lit"));
      if (!lagon) D.E.sort((a, b) => (a[0] === "danse") - (b[0] === "danse")); // danser seul et retrouver sa vieille chambre se gênent
      D.E = D.E.slice(0, 2); const veut = (k) => D.E.some(([q]) => q === k), le = (t) => D.L.find((id) => MEUBLES[id].t.includes(t));
      // ce qui doit déjà être près du lit fait partie de la vieille chambre : sinon la pièce serait trop pleine
      const force = (veut("cinema") && le("cinema")) || (veut("vertige") && ((veut("tresor") && le("coffre")) || (veut("velo") && le("velo")))), b = force || D.L.find((id) => { const m = MEUBLES[id]; return m.g === "sol" && id !== lit && m.w < 130 && !(loin && (m.t.includes("mus") || m.t.includes("horloge"))) && !m.t.includes("coffre") && !m.t.includes("bocal") && !(veut("etoiles") && m.t.includes("etoiles")); }), c = D.L.find((id) => MEUBLES[id].g === "plafond" && !(veut("lecture") && MEUBLES[id].t.includes("lum")) && !(veut("fete") && MEUBLES[id].t.includes("fete"))) || D.L.find((id) => MEUBLES[id].g === "mur");
      if (b && c) { D.memoire = [lit, b, c]; D.gauche = r() < 0.5; D.haut = r() < 0.5; D.E.push(["avant", ENVIES.avant.d[0]]); } else D.E = lagon ? compose(v).E : tire(n).E;
    }
    if (E.includes("canape")) change("canape");
    if (v && (!lagon || SURPRISES.includes(v - 1))) change(trouvaille(v - 1)); // la trouvaille du déménagement d'avant
    if (lagon && FOYERS[v].plus) D.E.push([FOYERS[v].plus, ENVIES[FOYERS[v].plus].d[0], 0]); // une envie de plus, avec les objets déjà là
    if (D.reno) D.L.push(...D.reno.objets); // ce qu'on trouve en rénovant n'est ni dans le bateau, ni dans un carton
    return (memo[v] = ordonne(D));
  };
  /* la vieille chambre, vue de face : lit, un meuble, et ce qui est accroché */
  const vieille = (D) => {
    const [a, b, c] = D.memoire.map((id) => MEUBLES[id]), xa = D.gauche ? 88 : 172, xb = D.gauche ? 204 : 56, xc = D.haut ? xa : xb, k = 0.68, o = (m, x, y) => `<div class="abs" data-obj="${m.id}" style="left:${x - (m.w * k) / 2}px;top:${y - m.ht * k}px;width:${m.w * k}px;height:${m.ht * k}px">${dessin(m.id)}<i class="bon">${coeur}</i></div>`;
    return `<div class="chambre">${PEINT.chambre(D.n, 248, 280, 0.67, xc > 124 ? 62 : 186, 336)}${o(a, xa, 262)}${o(b, xb, 262)}${o(c, xc, c.g === "plafond" ? c.ht * k : 128)}</div>`;
  };

  /* avant le Récif, les déménagements d'après le Lagon étaient tirés au sort : une partie rendue là entre au Récif, au premier qui lui manque (r2 : déjà passée par là).
     Pareil pour Val-Atlante, après le Récif (r3), et pour Belle-Étoile (r4) : ses maisons tirées au sort sous les mêmes numéros s'en vont. Ce qu'elle avait déjà fait reste compté (fv, pont.js) */
  const etat = () => { const m = JEUX.memoire(), w = (m.voy = m.voy || { v: 0, i: 0 }); let q = NL; while (q < NV && m.ville[q]) q++; if (w.v >= NL && (w.v < NV || q < NV) && (w.v !== q || !m.r2 || (w.v >= NA && !m.r3) || (w.v >= NE && !m.r4))) { m.fv = Math.max(m.fv || 0, w.v); w.v = q; w.i = 0; w.p = null; m.v = null; m.village = 0; } if (w.v >= NL) m.r2 = 1; if (!m.r3) (m.r3 = 1), (m.faites = (m.faites || []).filter((f) => f.n < VOYAGE + NA || f.n >= VOYAGE + NV)); if (!m.r4) (m.r4 = 1), (m.faites = (m.faites || []).filter((f) => f.n < VOYAGE + NE || f.n >= VOYAGE + NV)); w.i = Math.min(w.i, etapes(w.v).length - 1); return w; };
  /* comment le monde bouge d'une étape à la suivante : on navigue, on plonge, on entre */
  const sens = (a, b) => (b === "surprise" ? "fondu" : b === "maison" ? "recul" : b === "canape" && a === "bulles" ? "zoom" : a === "regard" || b === "boutique" || a === "canape" ? "droite" : "bas");
  const lance = (v, i, seul, par) => {
    const D = maison(v), E = seul ? [seul] : etapes(v), e = seul || E[i], m = JEUX.memoire();
    JEUX.cadre = D.cadre; FIL = { v, D, E, e, i, seul, pal: durete(v, e), elan: elan(v, durete(v, e)), charge: charge(v),
      /* où l'étape en est, pour la reprendre au même endroit */
      p: seul ? null : etat().e === e ? etat().p : null, note(p) { if (seul) return void (this.p = p); const w = etat(); w.e = e; w.p = p; JEUX.garde(); this.p = p; },
      fini() {
        if (seul) { FIL = null; CAL.temps("e-" + e); let k = v + 1; while (e !== "cartons" && !etapes(k).includes(e)) k++; return victoire(ETAPES[e].bravo, "", "Encore une", () => lance(k, 0, e), "Revenir en ville", ferme); }
        const w = etat(); w.p = null; w.i = i + 1;
        if (i === E.length - 1) { w.v = v + 1; w.i = 0; m.v = null; FIL = null; if (v >= NV) m.village = 2; else (m.neuve = v), (m.gain = recolte("ville", 5, 1)); CAL.temps(v); JEUX.garde(); return enchaine(v < NV ? "cite" : "maison", "fondu"); }
        JEUX.garde(); lance(v, i + 1, 0, sens(e, E[i + 1]));
      },
      /* ce qui monte dans la cale : ses gros objets d'abord, le reste suit dans les cartons */
      meubles: () => D.L0.map((id) => MEUBLES[id]).filter((q) => !(q.rare & 1) && !q.fouille && !(D.deja || []).includes(q.id)).sort((a, b) => b.cases.w * b.cases.h - a.cases.w * a.cases.h).map((q) => ({ i: q.i, m: q, w: q.cases.w, h: q.cases.h, f: q.cases.t === "f", l: false, p: q.cases.t === "p", t: q.cases.t, a: false })),
      gros: () => D.L0.map((id) => MEUBLES[id]).filter((q) => !(D.deja || []).includes(q.id) && q.g === "sol" && !q.petit && !q.fouille && q.id !== "canape").sort((a, b) => b.w * b.ht - a.w * a.ht).slice(0, durete(v, "bulles") ? 3 : 2) };
    if (e === "maison" && (!m.v || m.v.n !== VOYAGE + v)) { m.v = { n: VOYAGE + v, o: null }; JEUX.garde(); }
    return par ? enchaine(e, par) : ouvre(e);
  };
  JEUX.voyage = {
    maison, etapes, durete, charge, vieille, trouvaille, rang, butin, lance, dessin, etat, noms: ETAPES,
    qui: (D) => D.h.n.replace(/^(du|de la|de l’)\s?/, (m) => ({ "du ": "Le ", "de la ": "La ", "de l’": "L’" }[m])),
    va: ([v, e]) => { const w = etat(); w.v = v; w.p = null; w.i = Math.max(0, etapes(v).indexOf(e)); JEUX.memoire().v = null; JEUX.garde(); }, // pour les vérifications
    seule: (v, e) => lance(v, 0, e),
    reprend: (par) => { const w = etat(); lance(w.v, w.i, 0, par); },
  };
}
const cadeau = (petit) => `<svg viewBox="0 0 92 84"><g class="couv">${vol("M4 22H88V36H4Z", "#ffcf6b", [4, 22, 84, 14], 0.3)}<path d="M46 22C30 2 16 8 24 18 28 23 40 23 46 22ZM46 22C62 2 76 8 68 18 64 23 52 23 46 22Z" fill="#f58d86" stroke="#d3645f" stroke-width="1.500"/></g>${vol("M9 36H83L81 82Q81 84 79 84H13Q11 84 11 82Z", "#f3b94f", [9, 36, 74, 48], 0.2)}<path d="M39 36H53V84H39Z" fill="#f58d86"/><path d="M39 36H53V44H39Z" fill="#17324c" opacity=".14"/></svg>`;
