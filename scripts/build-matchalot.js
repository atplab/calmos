// Matchalot : assemble games/matchalot/ en fichiers chargés seulement à l'ouverture du jeu (dossier matchalot/, hors de index.html).
// Lancé par build-index.js. matchalot/moteur.js = le jeu (commun), matchalot/<monde>.js = un monde, matchalot/img/<monde>.webp = ses dessins.
// Chaque monde a son propre moteur, recréé à l'entrée : les outils de dessin d'un monde ne touchent jamais ceux d'un autre.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), S = path.join(root, 'games/matchalot'), D = path.join(root, 'matchalot');
const MONDES = ['lagon', 'recif', 'foret', 'epave', 'grotte', 'abysses'], NOMS = { lagon: 'Lagon', recif: 'Récif', foret: 'Forêt d’algues', epave: 'Épave', grotte: 'Grotte bleue', abysses: 'Abysses' };
const lire = f => fs.readFileSync(path.join(S, f), 'utf8').trimEnd() + '\n';
fs.mkdirSync(D, { recursive: true });
// ce que le salon doit savoir des mondes sans les charger : leurs noms et la clef de chaque niveau
const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-');
const INDEX = MONDES.map(k => { const M = require(path.join(S, 'mondes', k, 'monde.js')); if (M.cle !== k) throw new Error('clef du monde ' + k); return { k, nom: NOMS[k], premier: M.premier, clefs: M.niveaux.map(q => k + ':' + (q.clef || slug(q.nom))), lieux: M.niveaux.map((q, i) => (q.lieu == null ? i : q.lieu)) }; });
let n = 1; for (const M of INDEX) { if (M.premier !== n) throw new Error('numéros : ' + M.k); n += M.clefs.length; }
if (new Set(INDEX.flatMap(M => M.clefs)).size !== n - 1) throw new Error('deux niveaux ont la même clef');
const dans = (...L) => L.map(f => lire('moteur/' + f + '.js')).join('');
const moteur = `/* Matchalot (généré par scripts/build-matchalot.js, ne pas modifier : les sources sont dans games/matchalot/) */
{
const MCL = window.MCL = { mondes: {}, INDEX: ${JSON.stringify(INDEX.map(({ lieux, ...M }) => M))} };
/* commun aux six mondes : les sons, le cachalot, les poissons */
MCL.commun = (function (self) {
${dans('sons', 'cachalot', 'poissons')}return self;
})({});
/* avant un monde : le peintre des décors et le moteur des musiques */
MCL.avant = function (self) {
${dans('peintre', 'aqm', 'gestes', 'table')}};
/* après un monde : le jeu, avec les données de ce monde */
MCL.apres = function (self, st) {
const AquaMonde = self.AquaMonde;
${dans('pilotis', 'moteur', 'niveaux', 'dessin', 'habits', 'mangrove', 'village', 'jeu', 'musique')}const AquaNiveaux = self.AquaNiveaux;
${dans('lecons')}return self;
};
MCL.CSS = ${JSON.stringify(lire('apparence.css'))};
${lire('app.js')}}
`;
fs.writeFileSync(path.join(D, 'moteur.js'), moteur);
for (const k of MONDES) {
  const M = lire(`mondes/${k}/monde.js`).replace(" if (typeof globalThis !== 'undefined') globalThis.AquaMonde = v;", '');
  if (/globalThis/.test(M)) throw new Error('monde.js écrit hors du jeu : ' + k);
  fs.writeFileSync(path.join(D, k + '.js'), `/* Matchalot, ${k} (généré, sources dans games/matchalot/mondes/${k}/) */\nMCL.mondes.${k} = function (self) {\n${lire(`mondes/${k}/atlas.js`)}${lire(`mondes/${k}/partition.js`)}${M}${lire(`mondes/${k}/reglages.js`)}${lire(`mondes/${k}/lieux.js`)}};\n`);
}
// le lobby « Le chemin » (games/matchalot/lobby/) : un seul fichier, chargé quand on arrive sur le chemin, et relu par l'atelier qui peint à côté (Worker)
const lob = f => lire('lobby/' + f + '.js');
const lobby = `/* Matchalot, le lobby « Le chemin » (généré par scripts/build-matchalot.js, sources dans games/matchalot/lobby/) */
(function () {
const ATELIER = typeof document === 'undefined', DOSSIER = 'matchalot/', MONDES = ${JSON.stringify(INDEX.map(M => [M.k, M.nom, M.clefs.length, M.lieux]))};
if (ATELIER) self.__toile = (w, h) => new OffscreenCanvas(w, h);
${lob('images')}${lob('donnees')}const PEINTRES = {}, LIEUX = {}, peintre_ = function (self) {
${lire('moteur/peintre.js')}};
${MONDES.map(k => `(function (self) { peintre_(self);\n${lire(`mondes/${k}/lieux.js`)}PEINTRES.${k} = self.Peintre; LIEUX.${k} = self.Lieux; }).call({}, {});\n`).join('')}${['commun', 'cabine', 'mondes', 'couleurs', 'ponton', 'd1', 'c1', 'e1'].map(lob).join('')}const AquaDessin = (function (self) {
${lire('moteur/dessin.js')}return self.AquaDessin; })({});
${lob('guide-donnees')}${lob('guide')}${lob('sortie')}})();
`;
fs.writeFileSync(path.join(D, 'lobby.js'), lobby);
console.log(`matchalot/ assemblé (${n - 1} niveaux)`);
