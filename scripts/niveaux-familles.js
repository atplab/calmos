// Crée ou vérifie les 60 niveaux de Réunis les familles.
//   node scripts/niveaux-familles.js creer      → réécrit games/reunis-les-familles/niveaux.js : à éviter une fois en ligne
//   node scripts/niveaux-familles.js verifier   → chaque niveau a une solution
//   node scripts/niveaux-familles.js infini 5000 → pareil pour 5000 niveaux créés par l'app après le 60e
// Le générateur lui-même est dans games/reunis-les-familles/generateur.js.
const fs = require("fs"),
  path = require("path");
const D = path.join(__dirname, "../games/reunis-les-familles/");
require(D + "regles.js");
const F = globalThis.FamillesRegles;
let g = 20261224;
const r = () => ((g = (g * 48271) % 2147483647), g / 2147483647);
require(D + "generateur.js");
const { fabrique, creer } = globalThis.FamillesGen,
  { essai, facile } = fabrique(r);
const BLOCS = [
  // [premier, dernier, consigne] : dans un bloc, du plus facile au plus difficile
  [2, 2, { k: 2, J: 3, m: [3, 4], f: [0.5, 1] }],
  [3, 5, { k: 3, J: 5, m: [5, 8], f: [0.6, 1] }],
  [6, 7, { k: 3, J: 4, m: [6, 8], f: [0.12, 0.8] }],
  [8, 10, { k: 4, J: 6, m: [8, 11], f: [0.3, 0.95] }],
  [12, 14, { k: 3, J: 5, m: [6, 8], h: 3, f: [0.5, 1] }],
  [15, 20, { k: 4, J: 6, m: [8, 12], h: 4, f: [0.25, 0.85] }],
  [21, 25, { k: 4, J: 5, m: [9, 13], f: [0.03, 0.35] }],
  [26, 30, { k: 5, J: 7, m: [11, 15], h: 3, f: [0.15, 0.7] }],
  [31, 35, { k: 4, J: 6, m: [9, 12], h: 8, f: [0.1, 0.6] }],
  [36, 40, { k: 5, J: 7, m: [12, 16], h: 6, f: [0.1, 0.5] }],
  [41, 45, { k: 4, J: 5, m: [10, 14], h: 4, f: [0.02, 0.25] }],
  [46, 50, { k: 5, J: 7, m: [13, 17], h: 9, f: [0.05, 0.4] }],
  [51, 55, { k: 5, J: 6, m: [12, 17], h: 3, f: [0.01, 0.2] }],
  [56, 60, { k: 5, J: 7, m: [14, 18], h: 12, f: [0.03, 0.3] }],
];
const FIXES = { 1: "aaa/bbba/b", 11: "aaa/bBa/bb" };
if (process.argv[2] === "creer") {
  const N = [];
  for (const i in FIXES) N[i - 1] = FIXES[i];
  for (const [a, z, P] of BLOCS) {
    const L = [];
    for (let q = 0; q < 2e4 && L.length < (z - a + 1) * 3; q++) {
      const e = essai(P);
      e && !L.some((x) => x.n === e.n) && L.push(e);
    }
    if (L.length < z - a + 1) throw Error("bloc " + a + " : " + L.length);
    L.sort((x, y) => y.p - x.p);
    const nb = z - a + 1;
    for (let i = 0; i < nb; i++) N[a - 1 + i] = L[Math.round((i * (L.length - 1)) / Math.max(1, nb - 1))].n;
  }
  fs.writeFileSync(D + "niveaux.js", "// 60 niveaux de Réunis les familles, écrits par scripts/niveaux-familles.js (format : regles.js).\nconst FamillesNiveaux = [\n" + N.map((x) => `  "${x}",`).join("\n") + "\n];\nif (typeof globalThis !== \"undefined\") globalThis.FamillesNiveaux = FamillesNiveaux;\n");
}
require(D + "niveaux.js");
let pb = 0;
const NV = process.argv[2] === "infini" ? [...Array(+process.argv[3] || 2000).keys()].map((q) => creer(60 + q)) : globalThis.FamillesNiveaux,
  vu = new Set();
NV.forEach((n, i) => {
  if (!n || vu.has(n)) return void (pb++, console.log(i, n ? "déjà vu" : "pas créé"));
  vu.add(n);
  const { b, cache } = F.lire(n),
    nb = {};
  b.flat().forEach((x) => (nb[x] = (nb[x] || 0) + 1));
  const s = F.resoudre(b, { max: 1e6 }),
    v = F.resoudre(b, { poids: 2, max: 3e4 }),
    ko = !s || !v || Object.values(nb).some((x) => x !== 4) || b.some((j) => j.length > 4) || cache.some((c) => c.at(-1)) || b.some(F.plein);
  ko && pb++;
  (ko || NV.length <= 60) && console.log(String(i + 1).padStart(2), n.padEnd(38), s ? s.length + " sauts" : "SANS SOLUTION", "indice", v && v.vus, "hasard", facile(b).toFixed(2), ko ? "PROBLÈME" : "");
});
console.log(NV.length + " niveaux, " + pb + " problème(s)");
process.exit(pb ? 1 : 0);
