// Range des fichiers de reste/ (ou d'ailleurs) sans changer l'ordre d'inclusion dans index.src.html.
// Usage : node scripts/refacto/ranger.js plan.txt
// Chaque ligne du plan : « source -> cible » (fichier entier déplacé)
//                     ou « source:début-fin -> cible » (lignes début..fin, 1-based, incluses ; « fin » = $).
// Les morceaux d'un même fichier doivent couvrir tout le fichier, dans l'ordre : le marqueur de la source est remplacé
// par les marqueurs des morceaux, à la même place. Lignes vides ou commençant par # ignorées.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), R = (f) => path.join(root, f);
const plan = fs.readFileSync(process.argv[2], 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && l[0] !== '#');
let src = fs.readFileSync(R('index.src.html'), 'utf8');
const par = new Map();
for (const l of plan) {
  const m = l.match(/^(\S+?)(?::(\d+)-(\d+|\$))?\s*->\s*(\S+)$/);
  if (!m) throw 'ligne invalide : ' + l;
  const [, s, a, b, c] = m;
  if (!par.has(s)) par.set(s, []);
  par.get(s).push({ a: a ? +a : 1, b: b && b !== '$' ? +b : Infinity, c });
}
for (const [s, morceaux] of par) {
  const mk = '/*@inclure ' + s + '*/';
  if (src.split(mk).length !== 2) throw 'marqueur absent ou multiple : ' + s;
  const L = fs.readFileSync(R(s), 'utf8').replace(/\n$/, '').split('\n');
  let attendu = 1;
  for (const p of morceaux) {
    if (p.a !== attendu) throw s + ' : morceau commençant à ' + p.a + ', attendu ' + attendu;
    p.b = Math.min(p.b, L.length);
    attendu = p.b + 1;
  }
  if (attendu !== L.length + 1) throw s + ' : morceaux incomplets';
  for (const p of morceaux) {
    if (fs.existsSync(R(p.c))) throw 'cible existe déjà : ' + p.c;
    fs.mkdirSync(path.dirname(R(p.c)), { recursive: true });
    fs.writeFileSync(R(p.c), L.slice(p.a - 1, p.b).join('\n') + '\n');
  }
  fs.unlinkSync(R(s));
  src = src.replace(mk, morceaux.map((p) => '/*@inclure ' + p.c + '*/').join('\n'));
}
// Renumérote les reste/principal-*.js (y compris des morceaux nommés par ex. reste/principal-12-suite.js) en 1, 2, …
const pr = [...src.matchAll(/\/\*@inclure (reste\/principal-[^*\s]+\.js)\*\//g)].map((x) => x[1]);
pr.forEach((f, i) => fs.renameSync(R(f), R(f + '.tmp' + i)));
pr.forEach((f, i) => fs.renameSync(R(f + '.tmp' + i), R('reste/principal-' + (i + 1) + '.js')));
let k = 0;
src = src.replace(/\/\*@inclure reste\/principal-[^*\s]+\.js\*\//g, () => '/*@inclure reste/principal-' + ++k + '.js*/');
fs.writeFileSync(R('index.src.html'), src);
console.log(par.size + ' source(s) rangée(s)');
