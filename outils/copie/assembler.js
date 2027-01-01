// Calmos copie (artifact d'essai privé) : tout assembler à partir du dépôt, en une commande. Mode d'emploi : LISEZMOI.md, à côté.
//   node outils/copie/assembler.js <sortie> --avant <dossier> --tampon <id lu dans la page en ligne>
// S'arrête avec un message clair si un fichier manque, si la limite approche, ou si la copie en ligne contient un travail absent d'ici.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { execFileSync, spawnSync } = require("child_process");
const ICI = __dirname, R = path.join(ICI, "..", "..");
const LIMITE = 512, PLACE = 60, // fichiers dans un artifact ; places à garder libres
  GROS = 30e6, LOT_N = 250, LOT_O = 60e6, PAQUET = 1.1e6;
const stop = (m) => { console.error("\nARRÊT : " + m); process.exit(1); };
const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const sortie = process.argv[2] && !process.argv[2].startsWith("--") ? path.resolve(process.argv[2]) : stop("dis où écrire : node outils/copie/assembler.js <sortie> …");
const git = (...a) => execFileSync("git", ["-C", R, ...a], { maxBuffer: 1e9 }).toString();
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const lis = (f) => { try { return fs.readFileSync(path.join(R, f)); } catch (e) { stop("il manque le fichier " + f); } };
const une = (s, a, b, quoi) => { const n = s.split(a).length - 1; if (n !== 1) stop(`${quoi} : texte trouvé ${n} fois au lieu d'une, l'app a changé à cet endroit. Corriger outils/copie/assembler.js.\n  ${a.slice(0, 120)}`); return s.replace(a, () => b); };

/* ---------- 1. ce qui est en ligne : rien de ce qu'une autre conversation y a mis ne doit se perdre */
const avant = arg("--avant"), tampon = arg("--tampon");
let etat = null;
if (!process.argv.includes("--premiere")) {
  if (!avant || !tampon) stop("il faut --avant <dossier où sont etat.json et en-cours.patch.txt, lus dans la copie en ligne> et --tampon <id lu dans la page en ligne> (LISEZMOI.md).");
  const f = path.join(avant, "etat.json"), p = path.join(avant, "en-cours.patch.txt");
  if (!fs.existsSync(f) || !fs.existsSync(p)) stop("etat.json ou en-cours.patch.txt manque dans " + avant + ".");
  etat = JSON.parse(fs.readFileSync(f, "utf8"));
  if (etat.id !== tampon) stop(`la page en ligne (${tampon}) n'a pas été faite avec cet assembleur (${etat.id}) : quelqu'un a publié index.html seul. Regarder ce que c'était avant de la remplacer.`);
  if (spawnSync("git", ["-C", R, "merge-base", "--is-ancestor", etat.base, "HEAD"]).status) stop(`la copie en ligne part de ${etat.base.slice(0, 8)}, absent d'ici : faire « git pull --rebase » (ou un clone plus profond) avant.`);
  if (fs.statSync(p).size > 1 && !process.argv.includes("--remplace") && spawnSync("git", ["-C", R, "apply", "--check", "-R", path.resolve(p)]).status) {
    const L = [...fs.readFileSync(p, "utf8").matchAll(/^diff --git a\/(\S+)/gm)].map((m) => m[1]);
    stop(`la copie en ligne contient un travail pas encore poussé (${etat.version}) qui n'est pas ici, ou qui a changé depuis :\n  ${L.join("\n  ")}\nL'ajouter d'abord : git apply -3 ${p}\nS'il est déjà ici sous une forme plus récente (poussé ou retouché), le vérifier, puis relancer avec --remplace.`);
  }
}

/* ---------- 2. la page */
execFileSync("node", [path.join(R, "scripts", "build-index.js")], { stdio: "inherit" });
let page = fs.readFileSync(path.join(R, "index.html"), "utf8");
const version = (/const APPV = "([^"]+)"/.exec(page) || stop("numéro de version introuvable"))[1];
if (fs.existsSync(sortie) && fs.readdirSync(sortie).length && !fs.existsSync(path.join(sortie, "a-publier.json"))) stop(sortie + " contient autre chose qu'une sortie de cet assembleur : choisir un dossier vide.");
fs.rmSync(sortie, { recursive: true, force: true });
fs.mkdirSync(path.join(sortie, "copie"), { recursive: true });

/* ---------- 3. les fichiers du dépôt que la page prend elle-même : tout le dossier, moins ce qui est dans les paquets */
const F = {}; // adresse dans la copie → fichier sur le disque
const dossier = (d, ok = () => true) => { const P = path.join(R, d); if (!fs.existsSync(P)) stop("il manque le dossier " + d); for (const f of fs.readdirSync(P, { recursive: true }).sort()) if (fs.statSync(path.join(P, f)).isFile() && !f.endsWith(".md") && ok(f)) F[d + "/" + f.split(path.sep).join("/")] = path.join(P, f); };
for (const d of ["cartes/img", "escale", "matchalot", "musiques", "nouvelles", "vendor", "voix"]) dossier(d);
dossier("demenage", (f) => f === "tuile.webp" || f === "valse.ogg");
for (const f of ["icon-192.png", "apple-touch-icon.png"]) F[f] = path.join(R, f);

/* ---------- 4. Port-Calmos : ses images en paquets, dans l'ordre où le jeu les demande (ordre-port-calmos.json), les autres à la suite */
const DEM = path.join(R, "demenage"), ordre = JSON.parse(fs.readFileSync(path.join(ICI, "ordre-port-calmos.json"), "utf8")), rang = new Map(ordre.map((n, i) => [n, i]));
const COPIE = { id: "", f: {}, v: {} }, DG = {}, groupes = [[], []];
const noms = fs.readdirSync(DEM).filter((f) => /\.(avif|mp3)$/.test(f)).map((f) => (f.endsWith(".mp3") ? f : f.slice(0, -5)));
const tous = new Set(noms);
/* un téléphone ne montre que le milieu des murs et des fonds (« -c ») : les entiers, pour tablette et ordinateur, ont leurs propres paquets */
for (const n of noms.sort((a, b) => (rang.get(a) ?? 1e6) - (rang.get(b) ?? 1e6) || (a < b ? -1 : 1))) groupes[tous.has(n + "-c") ? 1 : 0].push(n);
/* en .json (nom, image en base64) : un artifact refuse un paquet d'octets qui ressemble à une image */
const poser = (nom, morceaux) => { const b = Buffer.from("[\n" + morceaux.map((m) => JSON.stringify(m)).join(",\n") + "\n]\n"); fs.writeFileSync(path.join(sortie, "copie", nom), b); F["copie/" + nom] = path.join(sortie, "copie", nom); COPIE.v[nom] = sha(b).slice(0, 8); };
let np = 0;
for (const G of groupes) {
  let M = [], o = 0, nom = null;
  for (const n of G) {
    const b = lis("demenage/" + (n.endsWith(".mp3") ? n : n + ".avif")), h = sha(b);
    if (o && o + b.length > PAQUET) { poser(nom, M); M = []; o = 0; }
    if (!o) nom = `port-calmos-${++np}.json`;
    DG[n] = [h, h]; // pas de .webp : la copie ne sert que sur des appareils récents, qui lisent l'AVIF
    COPIE.f[h] = [nom, M.length];
    M.push([n, b.toString("base64")]); o += b.length;
  }
  if (o) poser(nom, M);
}
COPIE.f[sha(lis("demenage/valse.ogg"))] = "demenage/valse.ogg?v=" + sha(lis("demenage/valse.ogg")).slice(0, 8);
page = une(page, "const app = () => !!(window.DG_APP && window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());", "const app = () => !!window.DG_APP; // Calmos copie : par les paquets", "images de Port-Calmos");

/* ---------- 5. les ajouts réservés à la copie : amis fictifs, « Essayer le nouveau début », raccourcis de Port-Calmos et de la Pêche, barre d'état */
const aj = (f) => fs.readFileSync(path.join(ICI, "ajouts", f), "utf8").replace(/\n$/, ""), ri = lis("shared/reglages/reinitialiser.js").toString(), z = "!/^zn:am:/.test(k));\n", i0 = ri.indexOf("const RSE = {"), i1 = ri.indexOf(z);
if (i0 < 0 || i1 < i0) stop("shared/reglages/reinitialiser.js a changé (RSE, rsEfface) : corriger l'étape 5 de outils/copie/assembler.js.");
page = une(page, "<script>window.GIL = {\n", '<script id="essaia">(() => {\n' + ri.slice(i0, i1 + z.length) + aj("essai-avant.html") + "<script>window.GIL = {\n", "essai du nouveau début");
const k = page.lastIndexOf("</script>") + 9;
page = page.slice(0, k) + aj("apres.html") + page.slice(k);
page = page.replace(/<title>Calmos<\/title>(<meta name="claude:search"[^>]*>)?/, '<title>Calmos copie</title><meta name="claude:search" content="Copie d’essai privée de Calmos, une application de jeux relaxants sous la mer : aquarium, pêche, quiz, cartes, Escale, Histoire et Port-Calmos, le jeu de déménagement. On y joue à la prochaine version avant tout le monde.">');
if (!page.includes("<title>Calmos copie</title>")) stop("titre de la page introuvable.");

/* ---------- 6. ce que la page demande existe-t-il ? (les noms écrits en entier) */
for (const m of new Set(page.match(/(?<=["'`(])(?:cartes\/img|escale|matchalot|musiques|nouvelles|vendor|voix)\/[\w./-]+\.(?:webp|png|js|ogg|webm|mp3)(?=["'`)?])/g))) if (!F[m]) stop("la page demande " + m + ", absent du dépôt.");

/* ---------- 7. l'état : base, travail en cours, empreintes ; c'est ce que la prochaine session relit */
const base = git("rev-parse", git("merge-base", "HEAD", "origin/main").trim()).trim(), idx = path.join(sortie, ".index");
fs.copyFileSync(git("rev-parse", "--path-format=absolute", "--git-path", "index").trim(), idx);
const env = { ...process.env, GIT_INDEX_FILE: idx }, g2 = (...a) => execFileSync("git", ["-C", R, ...a], { env, maxBuffer: 1e9 });
g2("add", "-A", "--", ".");
const patch = g2("diff", "--cached", "--binary", base, "--", ".", ":!index.html", ":!matchalot/*.js", ":!www");
fs.rmSync(idx);
fs.writeFileSync(path.join(sortie, "copie", "en-cours.patch.txt"), patch);
COPIE.id = version.replace(/\s*·\s*/, "-") + "-" + base.slice(0, 8) + "-" + sha(Buffer.concat([patch, Buffer.from(page)])).slice(0, 6);
if (page.indexOf("<head>") > 200) stop("début de la page introuvable.");
page = page.replace("<head>", () => `<head><meta name="calmos-copie" content="${COPIE.id}"><script>window.COPIE=${JSON.stringify(COPIE)};window.DG_APP=${JSON.stringify(DG)};\n${fs.readFileSync(path.join(ICI, "avant.js"), "utf8")}</script>`);
fs.writeFileSync(path.join(sortie, "index.html"), page);
F["index.html"] = path.join(sortie, "index.html");
F["copie/en-cours.patch.txt"] = path.join(sortie, "copie", "en-cours.patch.txt");
/* les scripts de la page se lisent-ils ? */
{ const vm = require("vm"); let n = 0; for (const m of page.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) { if (/json|module/.test(m[1])) continue; try { new vm.Script(m[2]); n++; } catch (e) { stop("un script de la page ne se lit pas : " + e.message); } } console.log(n + " scripts lus, aucune erreur"); }
const E = { id: COPIE.id, version, base, fait: new Date().toISOString(), f: {} };
for (const a of Object.keys(F).sort()) { const t = fs.statSync(F[a]).size; if (!t && a !== "copie/en-cours.patch.txt") stop(a + " est vide."); if (t > GROS) stop(`${a} pèse ${(t / 1e6).toFixed(1)} Mo, trop pour un fichier (30 au plus).`); E.f[a] = sha(fs.readFileSync(F[a])); }
if (!patch.length) { fs.writeFileSync(F["copie/en-cours.patch.txt"], "\n"); E.f["copie/en-cours.patch.txt"] = sha("\n"); }
fs.writeFileSync(path.join(sortie, "copie", "etat.json"), JSON.stringify(E));
F["copie/etat.json"] = path.join(sortie, "copie", "etat.json");

/* ---------- 8. la place, puis ce qu'il y a à publier : seulement ce qui a changé */
const n = Object.keys(F).length, libre = LIMITE - n;
if (libre < PLACE) stop(`${n} fichiers sur ${LIMITE} : il ne resterait que ${libre} places (il en faut ${PLACE}). Mettre un dossier de plus en paquets (étape 4).`);
const change = Object.keys(F).filter((a) => !etat || a === "index.html" || a === "copie/etat.json" || etat.f[a] !== E.f[a]), remove = etat ? Object.keys(etat.f).filter((a) => !F[a]) : [], lots = [];
let lot = null, poids = 0;
/* la page et l'état en dernier : elle n'arrive qu'une fois ses fichiers en ligne */
const fin = (a) => (a === "index.html" || a.startsWith("copie/e") ? 1 : 0);
for (const a of change.sort((x, y) => fin(x) - fin(y))) { const t = fs.statSync(F[a]).size; if (!lot || lot.length >= LOT_N || poids + t > LOT_O) lots.push((lot = [])), (poids = 0); const ici = path.join(sortie, a); if (F[a] !== ici) (fs.mkdirSync(path.dirname(ici), { recursive: true }), fs.copyFileSync(F[a], ici)); lot.push({ as: a, path: ici }); poids += t; }
fs.writeFileSync(path.join(sortie, "a-publier.json"), JSON.stringify({ label: version, lots, remove }, null, 1));
console.log(`\nCalmos copie ${version} prête : ${n} fichiers (${libre} places libres), ${(Object.values(F).reduce((s, f) => s + fs.statSync(f).size, 0) / 1e6).toFixed(0)} Mo, ${np} paquets pour Port-Calmos.\nÀ publier : ${change.length} fichiers en ${lots.length} envoi(s), ${remove.length} à retirer → ${path.join(sortie, "a-publier.json")}\nTampon : ${COPIE.id}${patch.length ? "\nTravail pas encore poussé, rangé dans la copie : " + [...patch.toString("latin1").matchAll(/^diff --git a\/(\S+)/gm)].length + " fichiers" : ""}`);
