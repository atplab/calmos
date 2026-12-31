/* Peint les lieux des parties (scenes.js) et écrit shared/ui/lieux-images.js, puis shared/ui/lieux-couleurs.css (couleurs.py).
   npm i @resvg/resvg-js (n'importe où ; donner son dossier dans RESVG), python3 avec Pillow et jsdom pour lire DECO dans index.html.
   RESVG=/chemin/node_modules/@resvg/resvg-js DECO=/chemin/deco.json POLICES=/chemin/polices node outils/lieux-jeux/rendu.js [jeu …]
   POLICES = dossier avec Fraunces 700 et Nunito Sans 800 et 900 (.ttf). DECO = [{id, vb, svg}] : les décors de l'aquarium (JSON.stringify(DECO) dans la console de l'app).
   Une image par lieu, jour et nuit, en hauteur (390 × 845) et en largeur (1152 × 610) ; ce qu'on voit ici est ce que montre le téléphone. */
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { Resvg } = require(process.env.RESVG || "@resvg/resvg-js"), S = require("./scenes.js"), R = path.join(__dirname, "../..");
S._deco(JSON.parse(fs.readFileSync(process.env.DECO, "utf8")));
const T = process.env.TMP_LIEUX || "/tmp/lieux"; fs.mkdirSync(T, { recursive: true });
const py = (c, ...a) => execFileSync("python3", ["-c", c, ...a]).toString();
const pel = {};
for (const k of ["ourson", "lapin"]) { py("import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGBA').save(sys.argv[2])", R + `/demenage/${k}.webp`, T + `/${k}.png`); pel[k] = fs.readFileSync(T + `/${k}.png`).toString("base64"); }
const o = { peluche: (k, x, bas, w, n) => { const h = w * (k === "ourson" ? 330 / 250 : 330 / 205); return `<image href="data:image/png;base64,${pel[k]}" x="${x}" y="${bas - h}" width="${w}" height="${h}" ${n ? 'opacity=".85"' : ""}/>`; } };
const tous = Object.keys(S).filter((k) => k[0] !== "_"), faire = process.argv.slice(2).length ? process.argv.slice(2) : tous;
for (const k of faire) for (const [f, W, H, z] of [["h", 390, 845, 2.308], ["l", 1152, 610, 1.25]]) for (const n of [0, 1])
  fs.writeFileSync(`${T}/${k}_${f}${n ? "n" : "j"}.png`, new Resvg(S[k](n, W, H, o), { fitTo: { mode: "zoom", value: z }, font: { fontDirs: [process.env.POLICES || "/usr/share/fonts"], loadSystemFonts: false, defaultFontFamily: "Nunito Sans" } }).render().asPng());
/* le webp, et la couleur du haut (pendant que l'image se décode) */
py(`import sys,glob,os
from PIL import Image
for p in glob.glob(sys.argv[1]+'/*_*.png'):
    if len(sys.argv)>2 and os.path.basename(p).split('_')[0] not in sys.argv[2:]: continue
    im=Image.open(p).convert('RGB');im.save(p[:-3]+'webp',quality=64,method=6)
    open(p[:-3]+'txt','w').write('#%02x%02x%02x'%im.crop((0,0,im.width,im.height//4)).resize((1,1),Image.BOX).getpixel((0,0)))`, T, ...faire);
const b = (k, s) => "data:image/webp;base64," + fs.readFileSync(`${T}/${k}_${s}.webp`).toString("base64");
const L = ["/* GÉNÉRÉ par outils/lieux-jeux (scenes.js puis rendu.js) : les lieux peints derrière les parties, [jour, nuit] en hauteur puis en largeur. */", "const LIEUX = {"];
for (const k of tous) L.push(`  ${k}: ["${b(k, "hj")}", "${b(k, "hn")}", "${b(k, "lj")}", "${b(k, "ln")}"],`);
L.push("};");
fs.writeFileSync(R + "/shared/ui/lieux-images.js", L.join("\n") + "\n");
fs.writeFileSync(T + "/fonds.json", JSON.stringify(Object.fromEntries(tous.map((k) => [k, ["hj", "hn"].map((s) => fs.readFileSync(`${T}/${k}_${s}.txt`, "utf8"))]))));
console.log(tous.length, fs.statSync(R + "/shared/ui/lieux-images.js").size);
