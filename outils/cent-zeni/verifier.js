/* Vérifie les questions de « 100 Zeni ont dit » : node outils/cent-zeni/verifier.js */
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "../../games/quiz");
const M = require(path.join(D, "cent-zeni-mots.js"));
const C = new Function(fs.readFileSync(path.join(D, "cent-zeni-donnees.js"), "utf8") + ";return CZD")();
let n = 0;
const non = (...x) => (n++, console.log("✗", ...x));
const vues = new Map();
const tableau = (Q, max) => {
  const cle = M.norme(Q.q);
  vues.has(cle) ? non("question en double :", Q.q) : vues.set(cle, 1);
  const s = Q.r.reduce((a, r) => a + r[1], 0);
  s > 100 && non("plus de 100 votes :", Q.q, s);
  s < 85 && non("moins de 85 votes :", Q.q, s);
  Q.q.length > 78 && non("question longue :", Q.q);
  Q.r.forEach((r, i) => {
    r[0] && r[1] > 0 ? 0 : non("réponse mal écrite :", Q.q, r);
    i && Q.r[i - 1][1] < r[1] && non("votes pas en ordre :", Q.q, r[0]);
    r[0].length > max && non("réponse longue :", r[0]);
    [r[0], ...r[2].split(",")].filter(Boolean).forEach((x) => M.cherche(x, Q.r) !== i && non("tombe sur une autre case :", Q.q, x, "→", (Q.r[M.cherche(x, Q.r)] || [])[0]));
  });
};
C.m.forEach((Q) => {
  Q.r.length === 6 || non("il faut 6 réponses :", Q.q);
  tableau(Q, 22);
  Q.p.length === 4 && Q.l.length === 4 || non("il faut 4 + 4 réponses à côté :", Q.q);
  [...Q.p, ...Q.l].forEach((x) => { const k = M.cherche(x, Q.r, [...Q.p, ...Q.l]); k !== -1 && non("réponse à côté acceptée :", Q.q, x, "→", (Q.r[k] || [])[0]); });
});
C.f.forEach((Q) => tableau(Q, 22));
console.log(`${C.m.length} questions de manche, ${C.f.length} de finale, ${n} problème(s)`);
process.exit(n ? 1 : 0);
