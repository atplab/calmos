// Prépare www/ pour Capacitor (fonctionne sous Windows, Mac et Linux).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), www = path.join(root, 'www');
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www);
// Images : seulement celles qu'utilisent la page ou le manifeste (ex. p780.png, 1,6 Mo, n'est pas utilisée)
const used = fs.readFileSync(path.join(root, 'index.html'), 'utf8') + fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
for (const f of fs.readdirSync(root)) if ((/\.png$/.test(f) && used.includes(f)) || /\.webmanifest$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(www, f));
// musiques/aquarium/ : hors de l'app et de ses mises à jour, qui les reprenaient à chaque fois (≈ 22 Mo : le téléphone vide au démarrage
// les fichiers gardés entre deux mises à jour). L'app télécharge chaque musique une seule fois (musiques-themes.js), à l'adresse de son
// contenu : window.AQ_MUS = { thème: sha256 }, publiés sous f/<sha256> par build-update.js. Remplacer un .ogg suffit pour l'app.
// (packs/ = musiques des packs payants, servies seulement aux acheteurs : jamais listées ici)
const AQ = path.join(root, 'musiques', 'aquarium');
const mus = {};
for (const f of fs.readdirSync(AQ)) if (/\.ogg$/.test(f)) mus[f.slice(0, -4)] = crypto.createHash('sha256').update(fs.readFileSync(path.join(AQ, f))).digest('hex');
// escale/musiques/ : pareil pour les 8 musiques facultatives d'Escale (≈ 45 Mo), téléchargées si le joueur les demande : window.ESC_MUS
const ESC = path.join(root, 'escale', 'musiques');
for (const f of fs.readdirSync(ESC)) mus['escale:' + f.slice(0, -5)] = crypto.createHash('sha256').update(fs.readFileSync(path.join(ESC, f))).digest('hex');
// Fichiers à part d'Escale et de Matchalot (images, sons, instruments, ≈ 15 Mo) : même principe, APART = { chemin: sha256 }, lu par
// shared/core/fichiers-a-part.js. Le code de Matchalot (.js) et les vignettes d'Escale (img/v) restent livrés avec l'app.
const apart = {};
for (const [d, ext] of [['escale/img', '.webp'], ['escale/son', '.webm'], ['matchalot/img', '.webp'], ['matchalot/lobby', '.webp'], ['musiques/matchalot', '.ogg']])
  for (const f of fs.readdirSync(path.join(root, d))) if (f.endsWith(ext)) apart[d + '/' + f] = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, d, f))).digest('hex');
const HORS = new Set([AQ, ESC, ...Object.keys(apart).map(f => path.join(root, f))]);
// nouvelles/ = images de « Ta semaine » (shared/ui/semaine.js) ; celles des vieilles semaines peuvent être retirées
// cartes/img/ = images des cartes à collectionner, chargées à la demande (shared/cartes/images.js)
for (const d of ['voix', 'musiques', 'politique-confidentialite', 'vendor', 'cartes', 'escale', 'matchalot', 'nouvelles']) fs.cpSync(path.join(root, d), path.join(www, d), { recursive: true, filter: f => !HORS.has(path.resolve(f)) });
// demenage/ : même principe que les musiques d'aquarium (hors de l'app et de ses mises à jour, une seule fois) : DG_APP = { nom: [sha256 avif,
// sha256 webp] }, lu par games/demenagement/images.js. Seule la tuile de la page Jeux est livrée.
const DEM = path.join(root, 'demenage'), dem = {}, fichiers = [];
fs.mkdirSync(path.join(www, 'demenage')); fs.copyFileSync(path.join(DEM, 'tuile.webp'), path.join(www, 'demenage', 'tuile.webp'));
// la musique du jeu : même adresse, à son contenu (EMPREINTE, games/demenagement/musique.js)
fichiers.push([path.join(DEM, 'valse.ogg'), crypto.createHash('sha256').update(fs.readFileSync(path.join(DEM, 'valse.ogg'))).digest('hex')]);
for (const f of fs.readdirSync(DEM)) if (/\.(avif|webp|mp3)$/.test(f) && f !== 'tuile.webp') {
  const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(DEM, f))).digest('hex'), e = path.extname(f);
  (dem[e === '.mp3' ? f : path.basename(f, e)] ||= [])[e === '.webp' ? 1 : 0] = h; fichiers.push([path.join(DEM, f), h]);
}
for (const id in mus) fichiers.push([id.startsWith('escale:') ? path.join(ESC, id.slice(7) + '.webm') : path.join(AQ, id + '.ogg'), mus[id]]);
for (const f in apart) fichiers.push([path.join(root, f), apart[f]]);
fs.copyFileSync(path.join(root, 'native', 'calmos-native.js'), path.join(www, 'calmos-native.js'));
const p = path.join(www, 'index.html'), s = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!s.includes('<head>')) throw new Error('<head> introuvable');
// version allégée (~25 % plus petite) : l'app, les mises à jour et le cache prennent moins de place
module.exports = require('./minifier.js')(s).then(m => { const E = {}, A = {}; for (const [k, h] of Object.entries(mus)) k.startsWith('escale:') ? (E[k.slice(7)] = h) : (A[k] = h);
  fs.writeFileSync(p, m.replace('<head>', '<head><script src="calmos-native.js"></script><script>window.AQ_MUS=' + JSON.stringify(A) + ';window.ESC_MUS=' + JSON.stringify(E) + ';window.DG_APP=' + JSON.stringify(dem) + ';window.APART=' + JSON.stringify(apart) + '</script>')); console.log('www/ prêt'); return fichiers; });
