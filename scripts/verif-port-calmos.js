// Port-Calmos en anglais : chaque texte écrit dans games/demenagement/ a-t-il sa traduction (shared/langues/en/port-calmos.js) ?
// node scripts/verif-port-calmos.js : liste ce qui manque. Les textes composés ({x}) se vérifient en jouant.
const fs = require("fs"),
  path = require("path"),
  D = path.join(__dirname, "../games/demenagement/");
global.LANGUES = { en: { mots: {} } };
const lis = (f) => (0, eval)(fs.readFileSync(path.join(__dirname, "../shared/langues/en/", f), "utf8"));
for (const f of ["demenagement.js", "port-calmos.js"]) lis(f);
const M = Object.assign({}, LANGUES.en.mots, LANGUES.en.portCalmos),
  code = fs.readdirSync(D).filter((f) => /\.js$/.test(f) && !/^(musique|images|pont)/.test(f)).map((f) => [f, fs.readFileSync(D + f, "utf8").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`])\/\/ .*$/gm, "$1")]);
// les modèles couvrent les phrases composées : {x} = n'importe quoi
const modeles = Object.keys(M).filter((k) => /\{\w+\}/.test(k)).map((k) => new RegExp("^" + k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{[abn]\\?\}/g, "\\d+").replace(/\\?\{\w+\\?\}/g, ".+") + "$"));
const connu = (t) => t in M || modeles.some((r) => r.test(t));
const manque = new Map();
for (const [f, s] of code)
  for (const m of s.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)) {
    const t = m[1].replace(/\\u00a0|&nbsp;|[\u00a0\u202f]/g, " ").trim();
    if (!/[A-Za-zÀ-ÿ]{2}/.test(t) || connu(t) || connu(t.replace(/ \+\d bulles$/, ""))) continue;
    // des noms propres, ou un bout de phrase assemblé dans le code (la phrase entière est dans le dictionnaire)
    if (/^((d’|de )?(Anse-aux-Bulles|Corail-sur-Mer|Val-Atlante|Belle-Étoile)|Port-Calmos|Zeni|Nunito.*|rêveur|léger|fêtard|Le|La|de la|de l’|Les trois|Deux|Niveau|Cap sur|Ouvrir le carton|Ce coin est plein\.|Cette pièce est pleine\.|<b>Range un objet.*|Touche le <b>carton<\/b>\.|Quinze terrains.*|Ici, (on refait|on réveille|les meubles flottent).*)$/.test(t)) continue;
    // du français : une majuscule ou un article au début et une minuscule après, ou un accent, ou une apostrophe typographique
    if (!/^(<b>)?[A-ZÀ-Ý«][a-zà-ÿ’]+[ ’a-zà-ÿ.!?…-]*|[àâéèêëîïôùûç’«»]|^(le|la|les|l’|un|une|du|de|des|d’|aux) /.test(t) || /^[A-Z][a-z]+(Left|Right|Up|Down|Element|Type)$|^M[\d. -]|[{};=]|px/.test(t)) continue;
    manque.set(t, f);
  }
for (const [t, f] of manque) console.log(f.padEnd(20), t);
console.log(manque.size ? manque.size + " textes sans traduction" : "tout est traduit : " + Object.keys(M).length + " textes");
