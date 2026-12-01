// Vérifie les décors de « Bouchons au ponton » : node scripts/verifier-decors.js
const D = require('../games/canal/decors.js');
let ko = 0;
const ok = (c, m) => (c ? 0 : (ko++, console.log('ÉCHEC :', m)));
ok(D.nombre >= 12, 'au moins 12 décors (' + D.nombre + ')');
ok(new Set(D.DECORS.map((d) => d.id)).size === D.nombre, 'ids uniques');
ok(new Set(D.DECORS.map((d) => JSON.stringify([d.ciel, d.eau, d.berge]))).size === D.nombre, 'palettes distinctes');
for (const d of D.DECORS) ok(d.acc.length >= 4 && d.mu && d.mu.cordes != null && d.nom, 'décor complet : ' + d.id);
let prec = -1;
const vus = new Set();
for (let n = 1; n <= 20000; n++) {
  const d = D.decor(n);
  ok(D.decor(n).index === d.index && D.decor(n).graine === d.graine, 'déterminisme ' + n);
  ok(d.palier === Math.floor((n - 1) / 5), 'palier de 5 niveaux ' + n);
  if ((n - 1) % 5 === 0) {
    ok(d.index !== prec, 'même décor deux paliers de suite au niveau ' + n);
    prec = d.index;
    vus.add(d.index);
  } else ok(d.index === prec, 'décor changé au milieu du palier ' + n);
}
ok(vus.size === D.nombre, 'tous les décors apparaissent');
console.log(ko ? ko + ' échec(s)' : 'OK : ' + D.nombre + ' décors, 4000 paliers sans répétition consécutive');
process.exit(ko ? 1 : 0);
