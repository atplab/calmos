/* Peint les quatre lobbies de Réflexion (salons.js) et écrit shared/ui/salons-images.js :
   SALONS[jeu] = [[fond jour, nuit], [fond large jour, nuit], [objet jour, nuit]] ; sans objet (Tournade), le lobby montre le logo du jeu. Mêmes variables que rendu.js, plus ZENI = json {z: "<path…>"} (Zeni, dessin de la page Jeux).
   Puis couleurs.py, qui reprend le ton du bas (salons.json) pour les textes. */
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { Resvg } = require(process.env.RESVG || "@resvg/resvg-js"), S = require("./scenes.js"), P = require("./salons.js"), R = path.join(__dirname, "../..");
S._deco(JSON.parse(fs.readFileSync(process.env.DECO, "utf8")));
const T = process.env.TMP_LIEUX || "/tmp/lieux"; fs.mkdirSync(T, { recursive: true });
const py = (c, ...a) => execFileSync("python3", ["-c", c, ...a]).toString(), pel = {};
for (const k of ["ourson", "lapin"]) { py("import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGBA').save(sys.argv[2])", R + `/demenage/${k}.webp`, T + `/${k}.png`); pel[k] = fs.readFileSync(T + `/${k}.png`).toString("base64"); }
P._outils({ zeni: JSON.parse(fs.readFileSync(process.env.ZENI, "utf8")).z, peluche: (k, x, bas, w, n) => { const h = w * (k === "ourson" ? 330 / 250 : 330 / 205); return `<image href="data:image/png;base64,${pel[k]}" x="${x}" y="${bas - h}" width="${w}" height="${h}" ${n ? 'opacity=".85"' : ""}/>`; } });
const png = (svg, z, f) => fs.writeFileSync(`${T}/${f}.png`, new Resvg(svg, { fitTo: { mode: "zoom", value: z }, font: { fontDirs: [process.env.POLICES || "/usr/share/fonts"], loadSystemFonts: false, defaultFontFamily: "Nunito Sans" } }).render().asPng());
/* le lobby pose le sol à 640 (en hauteur) ou 488 (en largeur) : voir reflexion-decor.css ; l'objet a 250 au-dessus du sol et 26 au-dessous */
const TAILLES = [["h", 390, 750, 640, 195, 2.308], ["l", 1152, 610, 488, 1152 * 0.27, 1.25]], HAUT = 250, BAS = 26, ton = {};
for (const k of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(P).filter((k) => k[0] !== "_")) for (const n of [0, 1]) {
  const s = n ? "n" : "j";
  for (const [f, W, H, Y, cx, z] of TAILLES) {
    const o = P[k](n, W, H, Y, cx), c = [...o.defs.matchAll(/<linearGradient id="bs"[\s\S]*?<\/linearGradient>/g)][0][0].match(/stop-color="(#\w+)"/g).pop().slice(12, -1);
    ton[k] = ton[k] || {}; ton[k][s] = c;
    const fin = f === "h" ? `<defs><linearGradient id="fb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".8" stop-color="${c}"/></linearGradient></defs><rect y="${H - 64}" width="${W}" height="64" fill="url(#fb)"/>` : "";
    png(S._.toile({ ...o, ombre: 0 }).replace(/<\/svg>$/, fin + "</svg>"), z, `s_${k}_${f}${s}`);
  }
  const o = P[k](n, 390, 750, 640);
  if (o.objet)
    png(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="390" height="${HAUT + BAS}" viewBox="0 ${-HAUT} 390 ${HAUT + BAS}"><defs><filter id="flou" x="-60%" y="-200%" width="220%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>${o.defs}</defs>${o.objet}</svg>`, 2.77, `s_${k}_o${s}`);
}
const J = __dirname + "/salons.json", av = fs.existsSync(J) ? JSON.parse(fs.readFileSync(J, "utf8")) : {};
fs.writeFileSync(J, JSON.stringify({ ...av, ...ton }) + "\n");
console.log(py(`import sys,os,base64,io,json
from PIL import Image
T,R=sys.argv[1:3];o={}
def u(f,q):
    i=Image.open(f);i=i.convert('RGBA' if '_o' in f.rsplit('/',1)[1][-7:] else 'RGB');b=io.BytesIO();i.save(b,'WEBP',quality=q,method=6);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
for k in ['sudoku','tournade','flow','nono']: o[k]=[[u(f'{T}/s_{k}_{f}{n}.png',q) for n in 'jn'] for f,q in (('h',62),('l',58),('o',80)) if os.path.exists(f'{T}/s_{k}_{f}j.png')]
s='/* GÉNÉRÉ par outils/lieux-jeux/rendu-salons.js : les quatre lobbies de Réflexion, [[fond jour, nuit], [fond large jour, nuit], [objet jour, nuit]]. */\\nconst SALONS = {\\n'+''.join('  %s: %s,\\n'%(k,json.dumps(v)) for k,v in o.items())+'};\\n'
open(R+'/shared/ui/salons-images.js','w').write(s);print(len(s),{k:[len(x[0])//1000 for x in v] for k,v in o.items()})`, T, R));
