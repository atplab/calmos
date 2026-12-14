// Prépare www/ pour Capacitor (fonctionne sous Windows, Mac et Linux).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), www = path.join(root, 'www');
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www);
// Images : seulement celles qu'utilisent la page ou le manifeste (ex. p780.png, 1,6 Mo, n'est pas utilisée)
const used = fs.readFileSync(path.join(root, 'index.html'), 'utf8') + fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
for (const f of fs.readdirSync(root)) if ((/\.png$/.test(f) && used.includes(f)) || /\.webmanifest$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(www, f));
// musiques/aquarium/packs/ = musiques des aquariums de packs payants : hors de l'app, téléchargées seulement si le pack est acheté (musiques-themes.js)
const PACKS = path.join(root, 'musiques', 'aquarium', 'packs');
// cartes/img/ = images des cartes à collectionner, chargées à la demande (shared/cartes/images.js)
for (const d of ['voix', 'musiques', 'politique-confidentialite', 'vendor', 'cartes']) fs.cpSync(path.join(root, d), path.join(www, d), { recursive: true, filter: f => path.resolve(f) !== PACKS });
fs.copyFileSync(path.join(root, 'native', 'calmos-native.js'), path.join(www, 'calmos-native.js'));
const p = path.join(www, 'index.html'), s = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!s.includes('<head>')) throw new Error('<head> introuvable');
// version allégée (~25 % plus petite) : l'app, les mises à jour et le cache prennent moins de place
module.exports = require('./minifier.js')(s).then(m => { fs.writeFileSync(p, m.replace('<head>', '<head><script src="calmos-native.js"></script>')); console.log('www/ prêt'); });
