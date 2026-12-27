// Assemble index.html à partir de index.src.html : chaque marqueur /*@inclure chemin*/ est remplacé par le fichier.
// Usage : node scripts/build-index.js   (à lancer après chaque modification des sources)
const fs = require('fs'), path = require('path');
require('./build-matchalot.js'); // Matchalot : ses fichiers à part, chargés à l'ouverture du jeu
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'index.src.html'), 'utf8');
let n = 0;
const out = src.replace(/\/\*@inclure ([^*\s]+)\*\//g, (m, f) => (n++, fs.readFileSync(path.join(root, f), 'utf8')));
// Images du déménagement (games/demenagement/images.js) : DGI = { nom: empreinte courte }
const crypto = require('crypto'), DEM = path.join(root, 'demenage'), dgi = {};
for (const f of fs.readdirSync(DEM).sort()) {
  const m = /^(.+)\.(avif|webp|mp3)$/.exec(f);
  if (!m || f === 'tuile.webp' || m[2] === 'webp') continue; // la tuile de la page Jeux reste livrée avec l'app
  const b = fs.readFileSync(path.join(DEM, f)), h = crypto.createHash('sha256').update(b);
  if (m[2] === 'avif') h.update(fs.readFileSync(path.join(DEM, m[1] + '.webp'))); // le .webp des vieux navigateurs doit exister
  dgi[m[2] === 'mp3' ? f : m[1]] = h.digest('hex').slice(0, 8);
}
// La musique du jeu (musique.js) vérifie son fichier avant de le garder : les deux doivent aller ensemble
if (!out.includes(crypto.createHash('sha256').update(fs.readFileSync(path.join(DEM, 'valse.ogg'))).digest('hex'))) throw new Error('demenage/valse.ogg ne va pas avec EMPREINTE (games/demenagement/musique.js)');
const fini = out.replace('/*@images demenage*/', () => 'window.DGI=' + JSON.stringify(dgi) + ';');
fs.writeFileSync(path.join(root, 'index.html'), fini);
console.log(`index.html assemblé (${n} fichiers, ${(out.length / 1e6).toFixed(2)} Mo)`);
