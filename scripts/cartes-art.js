// Cartes à collectionner : regroupe les dessins de shared/cartes/art/ (SVG des maquettes) dans shared/cartes/art.js
// (window.CTART = { nom: "<svg…>" }), allégés (chiffres arrondis à 1 décimale, espaces retirés).
// Relancer après avoir changé un dessin : node scripts/cartes-art.js
const fs = require("fs"),
  path = require("path");
const dos = path.join(__dirname, "../shared/cartes/art");
const mini = (s) =>
  s
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/(\d+\.\d)\d+/g, "$1")
    .replace(/\s+/g, " ")
    .replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/ ?([MLCQSTAHVZmlcqstahvz]) ?/g, "$1").trim()}"`)
    .trim();
const art = {};
for (const f of fs.readdirSync(dos).sort()) if (f.endsWith(".svg")) art[f.slice(0, -4)] = mini(fs.readFileSync(path.join(dos, f), "utf8"));
const out = `/* GÉNÉRÉ par scripts/cartes-art.js à partir de shared/cartes/art/*.svg : ne pas éditer à la main. */\nwindow.CTART = ${JSON.stringify(art, null, 1)};\n`;
fs.writeFileSync(path.join(__dirname, "../shared/cartes/art.js"), out);
console.log(Object.keys(art).length, "dessins,", Math.round(out.length / 1024), "Ko");
