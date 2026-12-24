// Crée ou vérifie les 60 niveaux de Pose les tuyaux.
//   node scripts/niveaux-tuyaux.js creer      → réécrit games/pose-tuyaux/niveaux.js : change les 60 niveaux déjà jouables, à éviter
//   node scripts/niveaux-tuyaux.js verifier   → chaque niveau a une solution, atteinte avec les pièces du bas
//   node scripts/niveaux-tuyaux.js infini 5000 → pareil pour 5000 niveaux créés par l'app après le 60e
// Le générateur lui-même est dans games/pose-tuyaux/generateur.js.
const fs = require("fs"),
  path = require("path");
const D = path.join(__dirname, "../games/pose-tuyaux/");
require(D + "regles.js");
const T = globalThis.TuyauxRegles,
  { C, R, OPP } = T;
let g = 20261223;
const r = () => ((g = (g * 48271) % 2147483647), g / 2147483647);
require(D + "generateur.js");
const { fabrique, PLAN, creer, controle } = globalThis.TuyauxGen,
  essai = fabrique(r);
if (process.argv[2] === "creer") {
  const out = [];
  for (let a = 1; a <= 60; a++) {
    const P = { chacun: 1, ...PLAN(a) };
    if (P.fixe) {
      out.push(P.fixe);
      continue;
    }
    const L = [];
    for (let q = 0; q < 6e4 && L.length < 14; q++) {
      const e = essai(P);
      e && L.push(e);
    }
    if (!L.length) throw new Error("pas de niveau " + a);
    /* parmi les candidats : de plus en plus de recherche à mesure qu'on avance */
    L.sort((x, y) => x.essais - y.essais);
    const e = L[Math.min(L.length - 1, Math.floor(((a % 10 || 10) / 10) * L.length * 0.999))];
    out.push(e.n);
    console.log(a, "pièces", P.v, "solutions", e.S, "recherche", e.essais);
  }
  const J = (n) => "{ " + ["f", "x", "s", "p", "k", "o"].filter((c) => n[c] && n[c].length).map((c) => c + ": " + JSON.stringify(n[c])).join(", ") + " }";
  fs.writeFileSync(D + "niveaux.js", "// Les 60 niveaux de Pose les tuyaux. Écrit par scripts/niveaux-tuyaux.js (format expliqué dans regles.js) : ne pas modifier à la main.\nwindow.TuyauxNiveaux = [\n" + out.map((n) => "  " + J(n) + ",").join("\n") + "\n];\n");
}
globalThis.window = {};
eval(fs.readFileSync(D + "niveaux.js", "utf8").replace("window.", "globalThis.window."));
const NV = "infini" === process.argv[2] ? [...Array(+process.argv[3] || 2000).keys()].map((q) => creer(60 + q)) : globalThis.window.TuyauxNiveaux;
let bad = 0;
const vu = new Set();
NV.forEach((n, a) => {
  const pb = n ? [...controle(n), ...(T.solutions(T.lire(n), 1).n ? [] : ["solution"]), ...(vu.has(JSON.stringify(n)) ? ["déjà vu"] : [])] : ["pas créé"];
  vu.add(JSON.stringify(n));
  pb.length && (bad++, console.log("niveau", a + 1, pb.join(", ")));
});
console.log(NV.length, "niveaux vérifiés,", bad, "à problème");
