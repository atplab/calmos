// Montre les consignes réécrites pour l'ordinateur (shared/core/mots-ordinateur.js), une par ligne : avant → après.
// Usage : node scripts/verif-mots-ordinateur.js [reste]   (« reste » : consignes qui parlent encore de doigt ou de toucher)
const fs = require("fs"), path = require("path"), vm = require("vm");
const R = path.join(__dirname, ".."), lire = (f) => fs.readFileSync(path.join(R, f), "utf8");
const c = { navigator: { language: "fr" }, localStorage: { getItem: () => null } };
c.window = c; vm.createContext(c);
for (const m of lire("index.src.html").matchAll(/@inclure (shared\/langues\/[^*\s]+)\*/g)) if (!/donnees/.test(m[1])) try { vm.runInContext(lire(m[1]).replace(/^/, "var LANGUES=globalThis.LANGUES||(globalThis.LANGUES={fr:{mots:{}}});"), c); } catch (e) { console.error(m[1], e.message); }
vm.runInContext(lire("shared/core/mots-ordinateur.js").split("\n(() => {")[0] + "\nglobalThis.MotsPC = MotsPC;", c);
const reste = process.argv[2] === "reste";
for (const k of Object.keys(c.LANGUES.en.mots)) {
  const r = c.MotsPC.dire(k, "fr");
  if (reste ? /\b(touche|doigt|pince|toucher)\b/i.test(r) : r !== k) console.log(reste ? r : k + "\n   → " + r);
}
