// Cartes à collectionner : dessins dérivés des maquettes (shared/cartes/art/), à relancer si une source change,
// puis node scripts/cartes-art.js.
//  - bouteille-<couleur>-ouverte-mer.svg (petite, verte, violette, dorée) : la bouteille fermée sans son bouchon,
//    goulot ouvert comme sur bouteille-bleue-ouverte-mer.svg (seule ouverte dessinée dans les maquettes) ;
//  - rouleau-h-<rareté>.svg : le rouleau horizontal de l'ouverture (seul rouleau-h-rare.svg existe), aux couleurs
//    des rouleaux verticaux de chaque rareté (rubans et sceau ; embouts dorés pour épique et légendaire).
const fs = require("fs"),
  path = require("path");
const dos = path.join(__dirname, "../shared/cartes/art");
const lire = (f) => fs.readFileSync(path.join(dos, f), "utf8");
const ecrire = (f, s) => fs.writeFileSync(path.join(dos, f), s);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (h, c, k) => "#" + hex(h).map((v, i) => Math.round(v + (c[i] - v) * k).toString(16).padStart(2, "0")).join("");

for (const c of ["cadeau", "verte", "violette", "doree"]) {
  const s = lire(`bouteille-${c}-mer.svg`);
  const i0 = s.lastIndexOf("<", s.indexOf('fill="#c49562"'));
  const re = /<path[^>]*\/>|<ellipse[^>]*\/>|<circle[^>]*fill="#6a6257"[^>]*\/>/y;
  let j = i0;
  for (;;) {
    re.lastIndex = j;
    const m = re.exec(s);
    if (!m) break;
    j = re.lastIndex;
  }
  // Couleur du rebord du goulot (chemin juste avant le bouchon, rempli à 80 %).
  const avant = s.slice(0, i0),
    rebord = [...avant.matchAll(/fill="(#[0-9a-f]{6})" fill-opacity="\.8"/gi)].pop();
  const col = rebord ? rebord[1] : "#7a8a9a";
  const goulot = `<ellipse cx="50" cy="19.4" rx="8" ry="2.4" fill="${mix(col, [0, 0, 0], 0.78)}" fill-opacity=".6"/><ellipse cx="50" cy="18.8" rx="8.6" ry="2.6" fill="none" stroke="${mix(col, [255, 255, 255], 0.45)}" stroke-opacity=".6" stroke-width=".8"/>`;
  ecrire(`bouteille-${c}-ouverte-mer.svg`, s.slice(0, i0) + goulot + s.slice(j));
}

const H = lire("rouleau-h-rare.svg");
const RAR = {
  commune: { c: "#a8825a", cap: null },
  peucommune: { c: "#2f8f5c", cap: null },
  epique: { c: "#7a42c8", cap: "url(#gd)" },
  legendaire: { c: "#e8a21a", cap: "url(#gd)" },
};
for (const [r, o] of Object.entries(RAR)) {
  let s = H.split("#2a6fd0").join(o.c);
  s = o.cap ? s.split('stroke="#c8d6e8"').join(`stroke="${o.cap}"`) : s.replace(/<ellipse[^>]*fill="none" stroke="#c8d6e8"[^>]*\/>/g, "");
  ecrire(`rouleau-h-${r}.svg`, s);
}
console.log("dessins dérivés écrits");
