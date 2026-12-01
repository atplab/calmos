// Vérification du jeu Ça coince au canal (games/canal/niveaux.js) : solveur, génération, plateau.
// node scripts/verifier-canal.js            → tests du solveur + niveaux 1 à 200
// node scripts/verifier-canal.js 1 500      → niveaux 1 à 500
// node scripts/verifier-canal.js --hauts    → ajoute un échantillon de niveaux élevés (lent : 30 coups)
const path = require('path');
const C = require(path.join(__dirname, '..', 'games', 'canal', 'niveaux.js'));
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const DE = +args[0] || 1,
  A = +args[1] || 200,
  HAUTS = process.argv.includes('--hauts') ? [300, 400, 500, 750, 1000, 2500, 5000, 10000] : [];
const SEUIL_MS = 250; // temps maximal accepté pour le solveur sur un niveau généré
let echecs = 0;
const ko = (m) => (echecs++, console.log('  ✗ ' + m));
const t0 = Date.now();

// --- 1. Solveur, sur des plateaux faits à la main ---
console.log('Solveur');
const Z = (x) => ({ dir: 'h', long: 2, x, y: 2, zeni: true });
const cas = [
  ['écluse libre', { bateaux: [Z(4)], rochers: [] }, 1],
  ['écluse libre de loin', { bateaux: [Z(0)], rochers: [] }, 1],
  ['un bateau à pousser', { bateaux: [Z(0), { dir: 'v', long: 2, x: 3, y: 2 }], rochers: [] }, 2],
  [
    'bateau long bloqué par un rocher puis libéré par le bas',
    { bateaux: [Z(0), { dir: 'v', long: 3, x: 4, y: 0 }], rochers: [{ x: 3, y: 0 }] },
    2,
  ],
  [
    'chaîne de deux bateaux',
    {
      bateaux: [Z(0), { dir: 'v', long: 3, x: 4, y: 1 }, { dir: 'h', long: 2, x: 4, y: 4 }],
      rochers: [{ x: 4, y: 0 }],
    },
    3,
  ],
  ['insoluble (bateau long coincé)', { bateaux: [Z(0), { dir: 'v', long: 3, x: 4, y: 0 }], rochers: [{ x: 4, y: 3 }] }, null],
];
for (const [nom, niv, att] of cas) {
  const r = C.resoudre(niv);
  const obt = r && r.coups;
  if (att === null ? r !== null : obt !== att) ko(nom + ' : attendu ' + att + ', obtenu ' + JSON.stringify(obt));
  else console.log('  ✓ ' + nom + ' (' + (att === null ? 'insoluble' : att + ' coups') + ')');
}
const dep = C.resoudre({ bateaux: [Z(0), { dir: 'v', long: 3, x: 4, y: 0 }, { dir: 'h', long: 2, x: 0, y: 5 }], rochers: [{ x: 4, y: 3 }] }, 5);
if (!dep || !dep.depasse) ko('seuil du solveur non respecté');
else console.log('  ✓ seuil : solveur arrêté au-delà de ' + 5 + ' états');

// --- 2. Courbe de difficulté ---
console.log('Courbe de difficulté');
let prec = 0,
  monte = true;
for (let n = 1; n <= 100000; n++) {
  const c = C.cible(n);
  if (c < prec) monte = false;
  prec = c;
}
if (C.cible(1) !== 2 || C.cible(5) !== 4 || C.cible(20) !== 8) ko('repères de difficulté : 2 coups au niveau 1, 4 au 5, 8 au 20');
if (!monte) ko('cible(n) redescend');
else console.log('  ✓ cible(n) ne redescend jamais (1 → 100 000) ; ' + [1, 5, 20, 50, 100, 200, 300, 400, 500].map((n) => n + ':' + C.cible(n)).join(' '));

// --- 3. Niveaux générés ---
function verifier(n) {
  const tg = Date.now();
  const niv = C.niveau(n);
  const dg = Date.now() - tg;
  const e = [];
  const occ = new Map();
  const poser = (x, y, q) => {
    if (x < 0 || x > 5 || y < 0 || y > 5) e.push(q + ' hors plateau');
    const k = y * 6 + x;
    if (occ.has(k)) e.push(q + ' chevauche ' + occ.get(k));
    occ.set(k, q);
  };
  const z = niv.bateaux[0];
  if (!z.zeni || z.dir !== 'h' || z.long !== 2 || z.y !== C.LIGNE || z.x > 4) e.push('Zeni mal placé');
  niv.rochers.forEach((r, i) => {
    if (r.y === C.LIGNE) e.push('rocher sur la ligne de l’écluse');
    poser(r.x, r.y, 'rocher ' + i);
  });
  niv.bateaux.forEach((b, i) => {
    if (![2, 3].includes(b.long)) e.push('longueur ' + b.long);
    if (i && b.dir === 'h' && b.y === C.LIGNE) e.push('bateau horizontal sur la ligne de l’écluse');
    if (i && !['voile', 'lanterne', 'rames'].includes(b.detail)) e.push('détail manquant');
    for (let j = 0; j < b.long; j++) poser(b.dir === 'h' ? b.x + j : b.x, b.dir === 'h' ? b.y : b.y + j, 'bateau ' + i);
  });
  const ts = Date.now();
  const s = C.resoudre(niv);
  const ds = Date.now() - ts;
  if (!s) e.push('insoluble');
  else if (s.depasse) e.push('solveur au-delà du seuil');
  else {
    if (s.coups !== niv.coups) e.push('solveur ' + s.coups + ' coups ≠ annoncé ' + niv.coups);
    if (s.etats > C.SEUIL) e.push('trop d’états');
    if (ds > SEUIL_MS) e.push('solveur trop lent (' + ds + ' ms)');
  }
  // rejouer la solution du niveau et celle du solveur sur le plateau de jeu
  for (const [nom, sol] of [
    ['solution du niveau', niv.solution],
    ['solution du solveur', s && s.solution],
  ]) {
    if (!sol) continue;
    const pl = C.plateau(niv);
    if (C.gagne(pl)) e.push('déjà gagné');
    let ok = true;
    for (const m of sol) ok = ok && C.deplacer(pl, m.b, m.vers);
    if (!ok || !C.gagne(pl) || C.coups(pl) !== niv.coups) e.push(nom + ' ne mène pas à la sortie en ' + niv.coups + ' coups');
    while (C.annuler(pl));
    if (C.coups(pl) || pl.pos.some((p, i) => p !== pl.depart[i])) e.push('annuler ne revient pas au départ');
    C.deplacer(pl, sol[0].b, sol[0].vers);
    C.recommencer(pl);
    if (C.coups(pl) || pl.pos.some((p, i) => p !== pl.depart[i])) e.push('recommencer incorrect');
  }
  // coups interdits
  const pl = C.plateau(niv);
  const l0 = C.limites(pl, 0);
  if (C.deplacer(pl, 0, l0.max === C.SORTI ? 9 : l0.max + 1)) e.push('coup hors limites accepté');
  if (C.zeniBloque(pl) !== (l0.max === pl.pos[0])) e.push('zeniBloque incohérent');
  return { niv, dg, ds, e };
}
function bloc(liste, titre, determinisme) {
  console.log(titre);
  const st = { n: 0, gen: 0, genMax: 0, genMaxN: 0, solMax: 0, coups: [], bat: [] };
  let precC = 0;
  for (const n of liste) {
    const r = verifier(n);
    st.n++;
    st.gen += r.dg;
    if (r.dg > st.genMax) (st.genMax = r.dg), (st.genMaxN = n);
    st.solMax = Math.max(st.solMax, r.ds);
    st.coups.push(r.niv.coups);
    st.bat.push(r.niv.note.bateaux);
    if (r.niv.coups < precC) r.e.push('difficulté en baisse (' + precC + ' → ' + r.niv.coups + ')');
    precC = r.niv.coups;
    if (determinisme) {
      const a = JSON.stringify(r.niv);
      C.viderCache();
      if (JSON.stringify(C.niveau(n)) !== a) r.e.push('non déterministe');
    }
    r.e.forEach((m) => ko('niveau ' + n + ' : ' + m));
    if (liste.length <= 20)
      console.log(
        '  niveau ' + n + ' : ' + r.niv.coups + ' coups, ' + r.niv.note.bateaux + ' bateaux, ' + r.niv.note.rochers + ' rochers, ' +
          r.niv.note.palier + ', généré en ' + r.dg + ' ms, résolu en ' + r.ds + ' ms',
      );
  }
  const moy = (t) => (t.reduce((a, b) => a + b, 0) / t.length).toFixed(1);
  console.log(
    '  ' + st.n + ' niveaux · coups ' + Math.min(...st.coups) + '–' + Math.max(...st.coups) + ' (moy. ' + moy(st.coups) + ') · bateaux ' +
      Math.min(...st.bat) + '–' + Math.max(...st.bat) + ' · génération ' + (st.gen / 1000).toFixed(1) + ' s (max ' + st.genMax + ' ms, niveau ' +
      st.genMaxN + ') · solveur max ' + st.solMax + ' ms (seuil ' + SEUIL_MS + ' ms, ' + C.SEUIL + ' états)',
  );
}
const plage = [];
for (let n = DE; n <= A; n++) plage.push(n);
bloc(plage, 'Niveaux ' + DE + ' à ' + A + ' (tous résolubles, coups annoncés = solveur, déterminisme, rejeu, annuler)', true);
if (HAUTS.length) bloc(HAUTS, 'Niveaux élevés', false);

console.log((echecs ? '✗ ' + echecs + ' échec(s)' : '✓ tout est bon') + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
process.exit(echecs ? 1 : 0);
