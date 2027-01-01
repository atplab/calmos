/* Mesure les bruits de l'eau (shared/monde/aquarium/sons-eau.js) sans les entendre : node outils/poissons/sons.js [journal.json…]
   Sans argument : force de chaque bruit (les 100 ms les plus fortes, en dB) comparée à l'ancien bip ; aucun ne doit le dépasser.
   Avec des journaux [[secondes, nom, options]…] : mélange d'un geste entier, sa crête (1 = saturation) et sa force. */
global.window = {};
require("../../shared/monde/aquarium/sons-eau.js");
const S = window.SONEAU, NAGE = S.NAGE || [], ECART = S.ECART || 0, sr = 24000, db = (x) => +(20 * Math.log10(x || 1e-9)).toFixed(1);
const fort = (y) => { const W = 0.1 * sr; let c = 0, m = 0; for (let j = 0; j < y.length; j++) { c += y[j] ** 2; if (j >= W) c -= y[j - W] ** 2; m = Math.max(m, c); } return Math.sqrt(m / W); };
const bip = (d) => { const y = new Float32Array(sr); for (let j = 0; j < sr; j++) { const t = j / sr; y[j] = 0.2 * (t < 0.006 ? t / 0.006 : Math.exp(-(t - 0.006) / (d / 6))) * Math.sin(2 * Math.PI * 523 * t); } return y; };
const ref = db(fort(bip(0.1))); console.log("ancien bip :", ref, "dB");
const J = process.argv.slice(2);
if (!J.length) for (const n in S.B) { const v = [0, 1, 2].map((i) => db(fort(S.peindre(n, i, sr).map((x) => x * S.FORCE * S.B[n][1])))); console.log(n.padEnd(9), v.join("  "), Math.max(...v) > ref ? "  PLUS FORT QUE LE BIP" : ""); }
for (const f of J) { const L = JSON.parse(require("fs").readFileSync(f, "utf8")), y = new Float32Array(32 * sr); let k = 0, nage = -9;
  for (const [t, n, q = {}] of L) { if (NAGE.includes(n)) { if (t + (q.dans || 0) - nage < ECART) continue; nage = t + (q.dans || 0); } const b = S.peindre(n, k++ % 3, sr), r = S.hauteur(n, q), g = S.FORCE * S.B[n][1] * Math.min(1.3, q.v === undefined ? 1 : q.v), d = Math.round((t + (q.dans || 0)) * sr); for (let j = 0; j < b.length / r - 1; j++) y[d + j] += b[Math.floor(j * r)] * g; }
  console.log(f.split("/").pop().padEnd(24), "crête", y.reduce((m, x) => Math.max(m, Math.abs(x)), 0).toFixed(2), " force", db(fort(y)), "dB"); }
