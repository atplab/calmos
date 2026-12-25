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
// cartes/img/ = images des cartes à collectionner, chargées à la demande (shared/cartes/images.js)
for (const d of ['voix', 'musiques', 'politique-confidentialite', 'vendor', 'cartes']) fs.cpSync(path.join(root, d), path.join(www, d), { recursive: true, filter: f => path.resolve(f) !== AQ });
fs.copyFileSync(path.join(root, 'native', 'calmos-native.js'), path.join(www, 'calmos-native.js'));
const p = path.join(www, 'index.html'), s = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!s.includes('<head>')) throw new Error('<head> introuvable');
// version allégée (~25 % plus petite) : l'app, les mises à jour et le cache prennent moins de place
module.exports = require('./minifier.js')(s).then(m => { fs.writeFileSync(p, m.replace('<head>', '<head><script src="calmos-native.js"></script><script>window.AQ_MUS=' + JSON.stringify(mus) + '</script>')); console.log('www/ prêt'); return mus; });
