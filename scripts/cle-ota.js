// Crée la clé de signature des mises à jour OTA (à lancer UNE fois, sur ton PC) : node scripts/cle-ota.js
// La clé privée va dans ton dossier personnel (~/.calmos/ota-privee.pem), jamais dans le dépôt. Sauvegarde-la
// (clé USB, gestionnaire de mots de passe) : sans elle, tu ne peux plus publier de mise à jour OTA, il faudra passer
// par le Play Store avec une nouvelle clé. La clé publique est écrite dans native/calmos-native.js (OTA_PUB).
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const dir = path.join(os.homedir(), '.calmos'), priv = process.env.CALMOS_OTA_KEY || path.join(dir, 'ota-privee.pem');
const nat = path.join(__dirname, '..', 'native', 'calmos-native.js');
if (fs.existsSync(priv)) { console.log('Une clé existe déjà : ' + priv + ' (rien changé).'); process.exit(0); }
const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
fs.mkdirSync(path.dirname(priv), { recursive: true });
fs.writeFileSync(priv, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
const pub = publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
const s = fs.readFileSync(nat, 'utf8');
if (!/var OTA_PUB = '[^']*';/.test(s)) throw new Error('OTA_PUB introuvable dans native/calmos-native.js');
fs.writeFileSync(nat, s.replace(/var OTA_PUB = '[^']*';/, "var OTA_PUB = '" + pub + "';"));
console.log('Clé privée : ' + priv + '  ← à sauvegarder hors du PC, à ne jamais partager ni pousser');
console.log('Clé publique ajoutée dans native/calmos-native.js');
