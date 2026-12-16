// Avant « firebase deploy --only functions » (lancé tout seul, voir firebase.json predeploy) : met les musiques des packs
// payants dans functions/musiques-packs/, d'où la Function musiquePack les sert aux seuls acheteurs. Elles ne sont plus dans
// le dépôt public (v1882) : si le fichier manque, on le reprend dans l'historique git (dernier commit qui l'avait).
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..'), dst = path.join(root, 'functions', 'musiques-packs');
fs.mkdirSync(dst, { recursive: true });
for (const id of ['polaire']) {
  const f = path.join(dst, id + '.ogg'), ancien = 'musiques/aquarium/packs/' + id + '.ogg';
  if (fs.existsSync(f) && fs.statSync(f).size > 1000) continue;
  const local = path.join(root, ...ancien.split('/'));
  if (fs.existsSync(local)) { fs.copyFileSync(local, f); console.log('musique ' + id + ' : copiée'); continue; }
  try {
    const h = cp.execFileSync('git', ['log', '--diff-filter=D', '-1', '--format=%H', '--', ancien], { cwd: root }).toString().trim();
    if (!h) throw new Error('introuvable dans l’historique');
    /* sans shell : sous Windows (cmd), « ^ » est un caractère d'échappement ; « ~1 » = commit parent */
    fs.writeFileSync(f, cp.execFileSync('git', ['show', h + '~1:' + ancien], { cwd: root, maxBuffer: 64 << 20 }));
    console.log('musique ' + id + ' : reprise dans l’historique git');
  } catch (e) { console.error('Musique du pack ' + id + ' manquante (' + e.message + '). Mets ' + id + '.ogg dans functions/musiques-packs/.'); process.exit(1); }
}
