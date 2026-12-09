// Prépare une mise à jour "sans Play Store" : update/bundle-<version>.zip + update/latest-<versionName>.json
// Chaque version native lit son propre manifeste (latest-1.0.8.json…). latest.json reste celui des anciennes
// versions (≤ HERITAGE, qui ne savent lire que lui) : il est figé sur le dernier bundle compatible, qui contient le
// message « Installe la nouvelle version » (mobile/mise-a-jour-play.js). play.json (npm run play) n'est jamais effacé.
const fs = require('fs'), path = require('path'), cp = require('child_process'), AdmZip = require('adm-zip');
const crypto = require('crypto');
const HERITAGE = '1.0.7'; // dernière version native dont le code OTA ne lit que latest.json
const REPO = 'https://github.com/atplab/calmos-updates.git', SITE = 'https://atplab.github.io/calmos-updates/';
const root = path.join(__dirname, '..'), up = path.join(root, 'update');
require('./build-www.js').then(() => {
const native = /versionName "([^"]+)"/.exec(fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8'))[1];
const ver = native + '-' + new Date().toISOString().replace(/\D/g, '').slice(0, 12);
fs.rmSync(up, { recursive: true, force: true });
// Reprend ce qui est déjà publié pour garder latest.json (anciennes versions), son bundle et play.json
try { cp.execSync('git clone -q --depth 1 ' + REPO + ' ' + JSON.stringify(up), { stdio: 'inherit' }); } catch (e) { fs.mkdirSync(up); }
fs.rmSync(path.join(up, '.git'), { recursive: true, force: true });
const lire = f => { try { return JSON.parse(fs.readFileSync(path.join(up, f), 'utf8')); } catch (e) { return null; } };
const garder = new Set(['play.json']);
const vieux = lire('latest.json');
if (native !== HERITAGE && vieux && vieux.native === HERITAGE) {
  garder.add('latest.json'); garder.add('latest-' + HERITAGE + '.json'); garder.add(path.basename(vieux.url));
}
// Autres versions natives récentes déjà publiées (ex. 1.0.8 quand on publie en 1.0.9) : elles reçoivent le même
// contenu, sinon leurs joueurs (Play Store pas encore à jour) ne recevraient plus aucune mise à jour.
const autres = fs.readdirSync(up).map(f => /^latest-(.+)\.json$/.exec(f)).filter(m => m && m[1] !== native && m[1] !== HERITAGE).map(m => m[1]);
for (const f of fs.readdirSync(up)) if (!garder.has(f)) fs.rmSync(path.join(up, f), { recursive: true, force: true });
const zip = 'bundle-' + ver + '.zip';
const z = new AdmZip(); z.addLocalFolder(path.join(root, 'www')); z.writeZip(path.join(up, zip));
const checksum = crypto.createHash('sha256').update(fs.readFileSync(path.join(up, zip))).digest('hex');
const man = JSON.stringify({ version: ver, native, checksum, size: fs.statSync(path.join(up, zip)).size, url: SITE + zip });
fs.writeFileSync(path.join(up, 'latest-' + native + '.json'), man);
for (const n of autres) fs.writeFileSync(path.join(up, 'latest-' + n + '.json'), JSON.stringify({ ...JSON.parse(man), native: n }));
if (autres.length) console.log('Aussi pour les versions natives :', autres.join(', '));
if (native === HERITAGE) fs.writeFileSync(path.join(up, 'latest.json'), man);
console.log('Mise à jour prête :', ver, native === HERITAGE ? '(aussi dans latest.json)' : '(latest.json gardé pour les ' + HERITAGE + ')');
// Publie dans le dépôt séparé atplab/calmos-updates (un seul commit, remplacé à chaque fois : l'historique ne grossit pas)
const sh = c => cp.execSync(c, { cwd: up, stdio: 'inherit' });
sh('git init -q -b main'); sh('git add -A'); sh('git -c user.name=calmos -c user.email=nextonset@pm.me commit -qm ' + JSON.stringify('update ' + ver));
sh('git push -f ' + REPO + ' main');
console.log('Publié. Disponible dans ~1 minute sur ' + SITE + 'latest-' + native + '.json');
});
