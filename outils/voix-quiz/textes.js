// Exporte les textes à lire du mode « Qui veut gagner des bulles ? » (questions + 4 réponses, bonne réponse en premier)
// vers outils/voix-quiz/textes.json, dans l'ordre où les voix sont fabriquées : difficiles (l… niv. 2), moyennes du mode (l… niv. 1),
// faciles (q…, quiz normal), moyennes du quiz normal (n…). Usage : node outils/voix-quiz/textes.js
const fs = require("fs"), path = require("path");
const R = path.join(__dirname, "..", ".."), lit = (f) => fs.readFileSync(path.join(R, f), "utf8");
global.LGD = (k, f) => f;
global.LANGUES = { en: { mots: {}, donnees: {} } };
const vm = require("vm");
const run = (code) => vm.runInThisContext(code);
run(lit("games/quiz/questions-long.js").replace("const QZL", "globalThis.QZL"));
run(lit("games/quiz/questions-plus.js").replace("const QZN", "globalThis.QZN"));
const j = lit("games/quiz/jeu.js").split("\n"), fin = j.findIndex((l, k) => k > 0 && l === "]);");
run(j.slice(1, fin + 1).join("\n").replace("const QZ ", "globalThis.QZ "));
["shared/langues/en/donnees-quiz.js", "shared/langues/en/donnees-quiz-plus.js", "shared/langues/en/donnees-quiz-long.js"].forEach((f) => run(lit(f)));
const D = LANGUES.en.donnees, SAISON = ["noel", "nouvelan"];
const out = { fr: {}, en: {} };
const met = (id, fr, en) => {
  out.fr[id] = [fr[0], ...fr[1]];
  if (en) out.en[id] = [en[0], ...en[1]];
};
for (const n of [2, 1]) QZL.forEach((q, i) => q && q[1] === n && met("l" + i, [q[2], q[3]], D.QZL && D.QZL[i] && [D.QZL[i][2], D.QZL[i][3]]));
QZ.forEach((q, i) => met("q" + i, q, D.QZ && D.QZ[i]));
QZN.forEach((q, i) => q && !SAISON.includes(q[0]) && met("n" + i, [q[1], q[2]], D.QZN && D.QZN[i] && [D.QZN[i][1], D.QZN[i][2]]));
/* phrases de Zeni (fichiers « x-… ») */
out.phrases = {
  fr: {
    "x-moi": "Salut ! C'est moi qui vais lire les questions.",
    "x-dm": "Alors… c'est ton dernier mot ?",
    "x-ok": "Oui ! C'est la bonne réponse !",
    "x-no": "Oh non… Ce n'est pas la bonne réponse.",
    "x-palier": "Bravo ! Tes bulles sont maintenant à l'abri !",
    "x-gagne": "Incroyable ! Tu as gagné la grande cagnotte !",
    "x-parti": "Bonne décision ! Tu repars avec tes bulles !",
  },
  en: {
    "x-moi": "Hi! I'll be reading the questions.",
    "x-dm": "So… is that your final answer?",
    "x-ok": "Yes! That's the right answer!",
    "x-no": "Oh no… That's not the right answer.",
    "x-palier": "Well done! Your bubbles are safe now!",
    "x-gagne": "Incredible! You won the jackpot!",
    "x-parti": "Good call! You walk away with your bubbles!",
  },
};
fs.writeFileSync(path.join(__dirname, "textes.json"), JSON.stringify(out));
const c = (L) => Object.values(L).reduce((s, a) => s + a.join(" ").length, 0);
console.log("fr", Object.keys(out.fr).length, c(out.fr), "| en", Object.keys(out.en).length, c(out.en));
