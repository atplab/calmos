// Crée ou vérifie les 60 niveaux de Bons voisins.
//   node scripts/niveaux-voisins.js creer       → réécrit games/bons-voisins/niveaux.js : à éviter une fois en ligne
//   node scripts/niveaux-voisins.js verifier    → chaque niveau a une solution, et la nouvelle espèce du carnet y a sa place
//   node scripts/niveaux-voisins.js infini 5000 → pareil pour 5000 niveaux créés par l'app après le 60e
// Le générateur lui-même est dans games/bons-voisins/generateur.js.
const fs = require("fs"),
  path = require("path");
const D = path.join(__dirname, "../games/bons-voisins/");
["regles", "envies", "generateur"].forEach((f) => require(D + f + ".js"));
const G = globalThis.VoisinsRegles,
  { CARNET, de } = globalThis.VoisinsEnvies;
let g = 20261223;
const r = () => ((g = (g * 48271) % 2147483647), g / 2147483647);
const { fabrique, creer } = globalThis.VoisinsGen,
  { essai, facile } = fabrique(r);
/* [premier, dernier, consigne] ; f = facilité, de la première à la dernière du bloc. Nouveautés : tout seul au 4, « pas à
   côté de » au 8, la tortue au 11, un décor à placer au 21, tout en haut et tout au fond au 31, deux amis au 41 */
const BLOCS = [
  [2, 3, { c: 3, l: 3, k: 2, d: 4, W: "acrs" }, 1, 0.8],
  [4, 5, { c: 3, l: 3, k: 2, fx: 1, d: 3, W: "acrsx" }, 0.9, 0.7],
  [6, 7, { c: 3, l: 3, k: 3, fx: 1, d: 3, W: "acrsx" }, 0.8, 0.6],
  [8, 10, { c: 4, l: 3, k: 3, fx: 1, d: 4, W: "acrsx", n: 1 }, 0.8, 0.5],
  [12, 14, { c: 4, l: 3, k: 2, fx: 1, d: 3, T: 1, W: "acrsxt" }, 0.95, 0.7],
  [15, 17, { c: 4, l: 3, k: 3, d: 3, T: 1, W: "acrsxt", n: 1 }, 0.75, 0.45],
  [18, 20, { c: 4, l: 4, k: 4, fx: 1, d: 4, T: 1, W: "acrsxt", n: 1 }, 0.5, 0.3],
  [22, 25, { c: 4, l: 3, k: 3, fx: 1, d: 3, m: 1, W: "acrsx" }, 0.8, 0.45],
  [26, 30, { c: 4, l: 4, k: 4, fx: 1, d: 3, T: 1, m: 1, W: "acrsxt", n: 1 }, 0.55, 0.2],
  [31, 34, { c: 4, l: 3, k: 3, fx: 1, d: 4, W: "acrsxhb", n: 1 }, 0.8, 0.45],
  [35, 40, { c: 4, l: 4, k: 5, d: 4, m: 1, W: "acrsxhb", n: 1 }, 0.4, 0.15],
  [41, 44, { c: 4, l: 3, k: 4, fx: 1, d: 3, W: "acrsxhbm" }, 0.7, 0.35],
  [45, 50, { c: 4, l: 4, k: 5, fx: 1, d: 4, T: 1, W: "acrstxhbm", n: 1 }, 0.4, 0.12],
  [51, 55, { c: 4, l: 4, k: 5, fx: 1, d: 4, m: 1, W: "acrsxhbm", n: 2 }, 0.3, 0.06],
  [56, 60, { c: 4, l: 4, k: 4, fx: 2, d: 3, T: 1, m: 1, W: "acrstxhbm", n: 2 }, 0.3, 0.05],
];
/* leçons : le 1 (une algue à côté), le 11 (la tortue), le 21 (l'algue à placer près de celui qui boude) */
const FIXES = { 1: "3x3|.a...Fr.c|a", 11: "3x3|rFc.aG...|T", 21: "3x3|r....Fs.c|a@4,A" };
/* envie que la nouvelle espèce du carnet amène au niveau i (de 1 à 60), et celle d'une nouveauté */
const DOIT = (i) => (i % 2 ? { 31: "h", 41: "m" }[i] || "" : de(CARNET[i / 2 - 1]));
if (process.argv[2] === "creer") {
  const N = [],
    vu = new Set();
  for (const i in FIXES) N[i - 1] = FIXES[i];
  for (const [a, z, P, f1, f2] of BLOCS)
    for (let i = a; i <= z; i++) {
      const but = f1 + ((f2 - f1) * (i - a)) / Math.max(1, z - a),
        w = DOIT(i);
      if (w && !P.W.includes(w)) throw Error("niveau " + i + " : envie " + w);
      let m = null;
      for (let q = 0; q < 6000 && !(m && Math.abs(m.p - but) < 0.02); q++) {
        const e = essai({ ...P, w });
        e && !vu.has(e.n) && (!m || Math.abs(e.p - but) < Math.abs(m.p - but)) && (m = e);
      }
      if (!m) throw Error("niveau " + i);
      vu.add(m.n);
      N[i - 1] = m.n;
    }
  fs.writeFileSync(D + "niveaux.js", "// 60 niveaux de Bons voisins, écrits par scripts/niveaux-voisins.js (format : regles.js).\nconst VoisinsNiveaux = [\n" + N.map((x) => `  "${x}",`).join("\n") + "\n];\nif (typeof globalThis !== \"undefined\") globalThis.VoisinsNiveaux = VoisinsNiveaux;\n");
}
require(D + "niveaux.js");
const inf = process.argv[2] === "infini",
  NV = inf ? [...Array(+process.argv[3] || 2000).keys()].map((q) => creer(60 + q)) : globalThis.VoisinsNiveaux,
  vu = new Set();
let pb = 0;
NV.forEach((n, i) => {
  if (!n || vu.has(n)) return void (pb++, console.log(i, n ? "déjà vu" : "pas créé"));
  vu.add(n);
  const N = G.lire(n),
    s = G.solutions(N, null, { max: 2e6 }),
    v = G.solution(N),
    w = inf ? "" : DOIT(i + 1),
    /* chaque envie doit pouvoir être comblée, et personne n'est déjà gagné au départ */
    ko = !s || !v || !G.gagne(N, v) || N.p.length > 6 || G.gagne(N, G.depart(N)) || (w && !N.p.some((p) => p.w === w)) || N.p.some((p, j) => p.no === j);
  ko && pb++;
  (ko || !inf) && console.log(String(i + 1).padStart(2), n.padEnd(44), s, "solutions, facile", facile(N, 200).toFixed(2), ko ? "PROBLÈME" : "");
});
console.log(NV.length + " niveaux, " + pb + " problème(s)");
process.exit(pb ? 1 : 0);
