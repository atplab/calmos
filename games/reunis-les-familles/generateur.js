// Réunis les familles : création des niveaux (FamillesGen). Même code pour scripts/niveaux-familles.js (niveaux 1 à 60, écrits dans
// niveaux.js) et pour l'app, qui crée elle-même les niveaux après 60, à l'infini. Un numéro donne toujours le même niveau,
// sur tous les appareils : tout part du numéro, rien ne dépend de l'heure ni de la vitesse. Changer ce fichier change ces niveaux.
const FamillesGen = (() => {
const F = globalThis.FamillesRegles || FamillesRegles;
/* outils : r = tirage entre 0 et 1 */
const fabrique = (r) => {
const ri = (n) => Math.floor(r() * n),
  mel = (l) => l.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/* part des parties jouées au hasard qui finissent bien : plus elle est haute, plus le niveau pardonne */
function* facileP(b0, nb = 150) {
  let ok = 0;
  for (let i = 0; i < nb; i++) {
    i % 6 === 5 && (yield);
    let b = b0;
    for (let q = 0; q < 200; q++) {
      const c = F.coups(b);
      if (!c.length) break;
      const v = c.filter(([, a]) => b[a].length),
        u = v.length && r() < 0.8 ? v : c;
      b = F.jouer(b, ...u[ri(u.length)]);
    }
    F.gagne(b) && ok++;
  }
  return ok / nb;
}
/* un essai, par petits bouts : chaque « yield » est un endroit où on peut laisser l'écran respirer */
function* essaiP({ k, J, m, h = 0, f = [0, 1], max = 6e4, nb = 150 }) {
  const tas = mel([...Array(k * 4).keys()].map((i) => i % k)),
    b = [...Array(J)].map(() => []);
  for (let i = 0; i < k; i++) b[i] = tas.slice(i * 4, i * 4 + 4);
  if (b.some(F.plein)) return null;
  /* des bocaux pas tous pleins : plus vivant au départ */
  const v = J - k;
  if (r() < 0.6) for (let q = 0; q < 1 + ri(2); q++) { const d = ri(k), a = k + ri(v); b[d].length > 2 && b[a].length < 2 && b[a].push(b[d].pop()); }
  if (F.blocs(b) < k * 2.4) return null;
  const s = F.resoudre(b, { max });
  yield;
  if (!s || s.length < m[0] || s.length > m[1]) return null;
  const p = yield* facileP(b, nb);
  if (p < f[0] || p > f[1]) return null;
  /* poissons cachés : jamais celui du dessus */
  const pos = mel(b.flatMap((j, i) => j.slice(0, -1).map((_, q) => i * 4 + q))).slice(0, h),
    n = b.map((j, i) => j.map((x, q) => String.fromCharCode((pos.includes(i * 4 + q) ? 65 : 97) + x)).join("")).join("/");
  return { n, m: s.length, p };
}
const court = (g) => {
    let x;
    do x = g.next();
    while (!x.done);
    return x.value;
  },
  essai = (P) => court(essaiP(P)),
  facile = (b, nb) => court(facileP(b, nb));
return { essai, essaiP, facile };
};
/* tirage repris d'un nombre de départ (mulberry32) */
const hasard = (g) => () => {
  g = (g + 0x6d2b79f5) | 0;
  let t = Math.imul(g ^ (g >>> 15), 1 | g);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/* après 60 : des vagues de 10, douces au début, avec une pause au 7e, et plus longues à la fin ; jamais plus dures que les
   niveaux 50 à 60. k familles, J bocaux, m sauts, h cachés, f part des parties au hasard qui finissent bien */
const VAGUE = [
  { k: 3, J: 5, m: [6, 9], h: 3, f: [0.5, 1] },
  { k: 4, J: 6, m: [8, 12], h: 4, f: [0.4, 1] },
  { k: 5, J: 7, m: [11, 15], h: 3, f: [0.3, 1] },
  { k: 4, J: 5, m: [9, 13], h: 0, f: [0.1, 0.7] },
  { k: 4, J: 6, m: [8, 12], h: 8, f: [0.2, 0.9] },
  { k: 5, J: 7, m: [11, 15], h: 6, f: [0.15, 0.8] },
  { k: 4, J: 6, m: [7, 11], h: 0, f: [0.4, 1] },
  { k: 5, J: 6, m: [11, 16], h: 3, f: [0.05, 0.5] },
  { k: 5, J: 7, m: [12, 16], h: 9, f: [0.1, 0.7] },
  { k: 5, J: 7, m: [12, 17], h: 12, f: [0.05, 0.6] },
];
const memo = {},
  cours = {};
/* un essai à la fois : on peut s'arrêter entre deux pour ne pas figer l'écran */
function* etapes(n) {
  const { essaiP } = fabrique(hasard(Math.imul(n + 1, 2654435761))),
    P = { ...VAGUE[n % 10], max: 2500, nb: 30 };
  for (let q = 0; q < 4000; q++) {
    const e = yield* essaiP(P);
    if (e) return e.n;
    yield;
  }
  return null;
}
/* niveau n (à partir de 0, donc 60 = le 61e), tout de suite */
function creer(n) {
  if (n in memo) return memo[n];
  const g = cours[n] || etapes(n);
  let x;
  do x = g.next();
  while (!x.done);
  delete cours[n];
  return (memo[n] = x.value);
}
/* pareil, en arrière-plan et par petits bouts : le niveau est prêt quand le joueur y arrive */
function preparer(n) {
  if (n in memo || cours[n]) return;
  const g = (cours[n] = etapes(n)),
    pas = () => {
      if (cours[n] !== g) return;
      const x = g.next();
      x.done ? ((memo[n] = x.value), delete cours[n]) : setTimeout(pas, 24);
    };
  setTimeout(pas, 900);
}
return { fabrique, creer, preparer, VAGUE };
})();
if (typeof globalThis !== "undefined") globalThis.FamillesGen = FamillesGen;
