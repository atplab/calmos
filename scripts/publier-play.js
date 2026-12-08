// À lancer SEULEMENT quand le nouvel AAB est disponible sur le Play Store : `npm run play`
// Écrit play.json ({ build: versionCode, version: versionName }) dans atplab/calmos-updates.
// Les apps dont le versionCode est plus petit affichent alors le message « Nouvelle version » (mobile/mise-a-jour-play.js).
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const REPO = 'https://github.com/atplab/calmos-updates.git';
const g = fs.readFileSync(path.join(__dirname, '..', 'android/app/build.gradle'), 'utf8');
const play = { build: +/versionCode (\d+)/.exec(g)[1], version: /versionName "([^"]+)"/.exec(g)[1], date: new Date().toISOString().slice(0, 10) };
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'calmos-play-'));
const sh = c => cp.execSync(c, { cwd: d, stdio: 'inherit' });
sh('git clone -q --depth 1 ' + REPO + ' .');
fs.rmSync(path.join(d, '.git'), { recursive: true, force: true });
fs.writeFileSync(path.join(d, 'play.json'), JSON.stringify(play));
sh('git init -q -b main'); sh('git add -A'); sh('git -c user.name=calmos -c user.email=nextonset@pm.me commit -qm ' + JSON.stringify('play ' + play.version));
sh('git push -f ' + REPO + ' main');
console.log('play.json publié :', play, '— les versions plus anciennes verront le message dans ~1 minute.');
