/* Escale (id « medit », à la place de Méditation) : de beaux lieux réels à regarder, qui respirent, et des sons pour dormir.
 *
 * Fichiers (games/escale/, réunis dans une seule fonction par index.src.html : leurs noms ne sortent pas d'ici) :
 *   ombres.js   OMBRES : un programme WebGL2 par lieu (l'eau, la brume, la flamme… bougent dans une vraie photo) et les ajouts
 *   pluie.js    PLUIE : les gouttes sur la vitre
 *   son.js      SON (sons du lieu, extraits fondus sans boucle audible), MUS (musiques facultatives, téléchargées puis gardées dans
 *               IndexedDB « calmos-escale »), REPERE (notes qui guident le souffle, les yeux fermés)
 *   dormir.js   NUITS, DODO : 4 minutes de son calculées une fois, puis rejouées par un simple lecteur ; aucune image, presque pas de calcul
 *   jeu.js      ce fichier : lieux, dessin, onglets Regarder / Respirer / Dormir, réglages
 *   style.css   interface ; tuto.js : une phrase de Zeni
 * Images et sons : escale/ (sources et licences : escale/LICENCES.md, et « Sources » dans Lieux). Musiques : escale/musiques/, hors de l'app
 * et de ses mises à jour (window.ESC_MUS, scripts/build-www.js).
 * Ouverture : act.open("medit") → escOuvrir(). Le contexte WebGL est créé à la 1re ouverture, puis gardé (comme Ricochets).
 * Gardé (st) : es:lieu = dernier lieu ; es:plus:<lieu> ; es:r:* = Respirer ; es:d:* = Dormir ; es:mus, es:vol, es:muet.
 * Moments comptés dans zn:st (séances de Méditation : tenues de Zeni, profil) : une respiration finie, 5 minutes dans l'Escale (une fois
 * par visite), ou un minuteur de Dormir arrivé au bout.
 * Tests : window.ESCALE. */
const ID = "medit", q = s => document.querySelector(s), qq = s => [...document.querySelectorAll(s)];
const lire = (k, d) => { const v = st.get("es:" + k, null); return v == null ? d : v; }, noter = (k, v) => st.set("es:" + k, v);
const lis = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const NATIF = () => !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
let calme = false;

// ---------- les scènes ----------
let sec = 0; // temps de la scène, en secondes ; une évolution complète dure 10 minutes (aller et retour)
const evo = () => Math.max(.5 - .5 * Math.cos(sec / 600 * 2 * Math.PI), fx.lucioles * .96); // les lucioles font tomber le soir
const plu = () => { const t = sec % 720; return t < 540 ? 1 - lis(75, 285, t) : lis(600, 715, t); }; // force de la pluie
const soir = () => { const t = sec % 720; return t < 540 ? lis(50, 270, t) : 1 - lis(560, 710, t); };
const SC = [
  { id: "lac", ct: "Lac", cat: "Au bord de l’eau", avec: ["pluie", "neige", "vitre"], nom: "Le lac dans la brume", geste: "Glisse doucement ton doigt sur l’eau", img: ["lac.webp", "lac-m.webp"], ap: .75, fx: .42, fy: .5, der: .035,
    son: [{ n: "vagues", g: .42, f: 3000 }, { n: "arbre", g: () => .22 + .12 * Math.sin(sec * .05) }] },
  { id: "riviere", ct: "Rivière", cat: "Au bord de l’eau", avec: ["pluie", "brume", "lucioles", "vitre"], nom: "La rivière turquoise", geste: "Glisse doucement ton doigt sur l’eau", img: ["riviere.webp", "riviere-m.webp"], ap: .758, fx: .36, fy: .55, der: .05,
    son: [{ n: "filet", g: .40, f: 4200 }, { n: "arbre", g: () => .12 + .07 * Math.sin(sec * .04) }] },
  { id: "cascade", ct: "Cascade", cat: "Au bord de l’eau", avec: ["pluie", "lucioles", "vitre"], nom: "La cascade", geste: "Glisse doucement ton doigt au pied de la chute", img: ["cascade.webp", "cascade-m.webp", "cascade-e.webp"], ap: .75, fx: .53, fy: .46, der: .03,
    son: [{ n: "chute", g: .50, f: 5200 }] },
  { id: "soleil", ct: "Soleil", cat: "Au bord de l’eau", avec: ["brume", "vitre"], nom: "Le soleil sur le lac", geste: "Glisse doucement ton doigt sur l’eau", img: ["soleil.webp", "soleil-m.webp"], ap: 1.333, fx: 0.503, fy: 0.5, der: 0.02,
    photo: { Hz: .362, Et: .55, Cv: [0, 0, 60, 0], So: [.62, .52, .66] },
    son: [{ n: "vagues", g: .40, f: 3200 }, { n: "arbre", g: () => .12 + .07 * Math.sin(sec * .05) }] },
  { id: "feuilles", ct: "Soir", cat: "Au bord de l’eau", avec: ["brume", "lucioles", "vitre"], nom: "Le soir derrière les feuilles", geste: "Glisse doucement ton doigt sur l’eau", img: ["feuilles.webp", "feuilles-m.webp"], ap: 0.75, fx: 0.62, fy: 0.52, der: 0.04,
    photo: { Hz: .70, Et: .15, Cv: [0, 0, 60, 0], So: [.50, .44, .62] },
    son: [{ n: "nuit", g: .20 }, { n: "vagues", g: .14, f: 1800 }, { n: "arbre", g: () => .14 + .08 * Math.sin(sec * .05) }] },
  { id: "foret", ct: "Forêt", cat: "Forêt et montagne", avec: ["pluie", "neige", "lucioles", "vitre"], nom: "La forêt de pins", geste: "Glisse doucement ton doigt dans la brume", img: ["foret.webp", "foret-m.webp"], ap: .75, fx: .46, fy: .45, der: .04,
    son: [{ n: "ruisseau", g: .66 }, { n: "oiseaux", g: () => .38 * (1 - .75 * lis(.7, 1, evo())) }, { n: "arbre", g: () => .18 + .12 * Math.sin(sec * .043) }] },
  { id: "montagne", ct: "Montagne", cat: "Forêt et montagne", avec: ["neige", "vitre"], nom: "Les nuages sur la montagne", geste: "Regarde les nuages passer", img: ["montagne.webp", "montagne-m.webp"], ap: 0.667, fx: 0.5, fy: 0.5, der: 0.04,
    photo: { Hz: 1, Et: 0, Cv: [.050, .003, 52, .75], So: [.42, .50, .74] },
    son: [{ n: "vent", g: () => .44 + .14 * Math.sin(sec * .05), f: 1100 }] },
  { id: "neige", ct: "Neige", cat: "Neige et hiver", avec: ["brume", "vitre"], nom: "La neige sous le lampadaire", geste: "Écarte les flocons du bout du doigt", img: ["neige.webp"], ap: .688, fx: .42, fy: .42, der: .03,
    son: [{ n: "vent", g: () => .36 + .10 * Math.sin(sec * .05), f: 800 }, { n: "arbre", g: .10, f: 1500 }] },
  { id: "hiver", ct: "Hiver", cat: "Neige et hiver", avec: ["neige", "brume", "vitre"], nom: "La rivière d’hiver", geste: "Glisse doucement ton doigt sur l’eau", img: ["hiver.webp", "hiver-m.webp"], ap: 0.75, fx: 0.42, fy: 0.5, der: 0.05,
    photo: { Hz: .52, Et: 0, Cv: [.034, .004, 58, .30], So: [.46, .50, .74] },
    son: [{ n: "vent", g: () => .32 + .10 * Math.sin(sec * .05), f: 800 }, { n: "filet", g: .10, f: 1500 }] },
  { id: "aurore", ct: "Aurore", cat: "Ciel de nuit", avec: ["neige", "vitre"], nom: "L’aurore sur la montagne", geste: "Glisse doucement ton doigt dans le ciel", img: ["aurore.webp", "aurore-m.webp"], ap: 0.72, fx: 0.5, fy: 0.5, der: 0.02,
    son: [{ n: "vent", g: () => .46 + .16 * Math.sin(sec * .06), f: 900 }] },
  { id: "lune", ct: "Lune", cat: "Ciel de nuit", avec: ["brume", "vitre"], nom: "La lune et les nuages", geste: "Écarte les nuages du bout du doigt", img: ["lune.webp"], ap: 0.75, fx: 0.5, fy: 0.5, der: 0,
    son: [{ n: "nuit", g: .26 }, { n: "vent", g: () => .20 + .08 * Math.sin(sec * .05), f: 700 }] },
  { id: "pluie", ct: "Pluie", cat: "À l’abri", avec: [], nom: "La pluie sur la vitre", geste: "Essuie la vitre avec ton doigt", img: ["vitre-j.webp", "vitre-jf.webp", "vitre-n.webp", "vitre-nf.webp"], ap: 1.5, fx: .43, fy: .56, der: 0,
    son: [{ n: "gouttes", g: () => .50 * plu() ** 1.2 }, { n: "pluie", g: () => .42 * plu() ** 1.5 }, { n: "terrasse", g: () => .34 * lis(0, .3, plu()) * (1 - .6 * plu()) }, { n: "nuit", g: () => .22 * lis(.35, 0, plu()) * soir() }] },
  { id: "bougie", ct: "Bougie", cat: "À l’abri", avec: ["averse"], nom: "La bougie", geste: "Glisse doucement ton doigt près de la flamme", img: ["bougie.webp"], ap: .75, fx: .4785, fy: .66, der: 0,
    son: [{ n: "feu", g: .72 }, { n: "feu2", g: .46 }, { n: "pluie", g: () => .12 + .05 * Math.sin(sec * .03), f: 700 }] }
];
for (const s of SC) s.plus = new Set([].concat(lire("plus:" + s.id, []) || []).filter(k => s.avec.includes(k)));
// Ce qu'on peut ajouter à un lieu. Chaque lieu dit ce qui va avec lui (« avec ») : on ne propose que ce qui est naturel.
const PLUS = {
  pluie: { nom: "La pluie", non: ["neige", "lucioles"], son: [{ n: "terrasse", g: () => .36 * fx.pluie }, { n: "pluie", g: () => .20 * fx.pluie, f: 4000 }] },
  neige: { nom: "La neige", non: ["pluie", "lucioles"], son: [{ n: "vent", g: () => .24 * fx.neige, f: 800 }] },
  brume: { nom: "La brume", non: [], son: [] },
  lucioles: { nom: "Les lucioles", non: ["pluie", "neige"], son: [{ n: "nuit", g: () => .26 * fx.lucioles }] },
  vitre: { nom: "Une vitre mouillée", non: [], son: [{ n: "gouttes", g: () => .40 * fx.vitre }] },
  averse: { nom: "La pluie au loin", non: [], son: [{ n: "terrasse", g: () => .16 * fx.averse, f: 1600 }, { n: "pluie", g: () => .30 * fx.averse, f: 1800 }] }
};
const fx = Object.fromEntries(Object.keys(PLUS).map(k => [k, 0])); // force actuelle de chaque ajout, qui monte et descend en douceur
const sons = s => { const L = s.son.map(x => ({ ...x })); if (resp.on && resp.son) L.push({ n: "vent", id: "souffle", vif: true, g: 0, f: 400 }); for (const k of s.plus) for (const x of PLUS[k].son) { const d = L.find(y => y.n === x.n && !y.id); if (d) { const a = d.g, b = x.g, v = q => typeof q === "function" ? q() : q; d.g = () => v(a) + v(b); d.f = d.f && x.f ? Math.max(d.f, x.f) : undefined; } else L.push({ ...x }); } return L; };


// ---------- respirer : le lieu montre le rythme ----------
// Rythmes de Méditation : inspire, retiens, expire, pause (en secondes).
const SOUFFLES = [ // n : ce que la personne cherche ; s : le nom connu de l'exercice
  { n: "Me détendre", s: "Cohérence", br: [5, 0, 6, 0], d: "Inspire 5 s, expire 6 s" },
  { n: "Ralentir", s: "Longue expiration", br: [5, 0, 7, 0], d: "Inspire 5 s, expire 7 s" },
  { n: "Me concentrer", s: "Carrée", br: [4, 4, 4, 4], d: "Inspire, retiens, expire, attends : 4 s chacun" },
  { n: "Avant de dormir", s: "4-7-8", br: [4, 7, 8, 0], d: "Inspire 4 s, retiens 7 s, expire 8 s" },
  { n: "Souffler un bon coup", s: "Soupir", br: "soupir", d: "Deux inspirations, puis une longue expiration" }
];
const doux = x => .5 - .5 * Math.cos(Math.PI * Math.min(1, Math.max(0, x))); // on ne change jamais de sens d'un coup
function phase(br, t) {
  const L = br === "soupir" ? [["Inspire", 2, 0, .72], ["Encore un peu", 1.2, .72, 1], ["Expire", 6.3, 1, 0]] : [["Inspire", br[0], 0, 1], ["Retiens", br[1], 1, 1], ["Expire", br[2], 1, 0], ["Pause", br[3], 0, 0]];
  const T = L.reduce((s, l) => s + l[1], 0); let u = t % T; for (const [l, d, a, b] of L) { if (u < d) return { l, k: a + (b - a) * doux(u / d), cy: Math.floor(t / T) }; u -= d; } return { l: "", k: 0, cy: 0 };
}

const LS = ["bougie", "lac", "aurore"]; // ici, l'image elle-même respire ; ailleurs, la lumière du lieu s'ouvre et se referme (#esHalo)
const resp = { on: false, k: 0, p: 0, t: 0, T: 0, lb: "", son: lire("r:son", true), gui: lire("r:gui", true), gf: lire("r:gf", .7), vib: lire("r:vib", true), mots: lire("r:mots", false), i: SOUFFLES[lire("r:i", 0)] ? lire("r:i", 0) : 0, m: lire("r:m", 5) };
const duree = (br, l) => br === "soupir" ? { Inspire: 2, "Encore un peu": 1.2, Expire: 6.3 }[l] || 0 : br[{ Inspire: 0, Retiens: 1, Expire: 2, Pause: 3 }[l]] || 0;

let E = null; // l'Escale, une fois son contexte WebGL créé
function creer() {
const cv = document.createElement("canvas"); cv.id = "esCv"; cv.setAttribute("aria-hidden", "true");
const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!gl) return null;
let ips = 0;
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "a"); gl.bindAttribLocation(p, 2, "b"); gl.linkProgram(p);
  const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n.replace("[0]", "")] = gl.getUniformLocation(p, n); } return { p, u }; };
const PR = {}, pr = n => PR[n] || (PR[n] = n === "gouttes" ? prog(OMBRES.gouttesV, OMBRES.gouttesF) : n === "buee" ? prog(OMBRES.gouttesV, OMBRES.bueeF) : prog(VS, OMBRES[n]));
const quad = gl.createVertexArray(), qb = gl.createBuffer(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const pts = gl.createVertexArray(), pb = gl.createBuffer(), F = new Float32Array(6 * 6000); gl.bindVertexArray(pts); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, F.byteLength, gl.DYNAMIC_DRAW);
gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 24, 16);
const tex = (w, mip) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
// bruit doux qui se répète sans couture : brume, eau, vent
const bruit = (() => { const n = 256, D = new Uint8Array(n * n * 4), S = new Float32Array(n * n);
  let g = 7; const al = () => (g = (g * 16807) % 2147483647) / 2147483647;
  for (let c = 0; c < 4; c++) { S.fill(0); let am = 1; for (let o = 4; o <= 64; o *= 2) { const L = Float32Array.from({ length: o * o }, al), k = o / n;
      for (let y = 0; y < n; y++) { const Y = y * k, j = Y | 0; let b = Y - j; b = b * b * b * (b * (b * 6 - 15) + 10); const a0 = j * o, a1 = ((j + 1) % o) * o;
        for (let x = 0; x < n; x++) { const X = x * k, i = X | 0, i1 = (i + 1) % o; let a = X - i; a = a * a * a * (a * (a * 6 - 15) + 10); const h = L[a0 + i] + (L[a0 + i1] - L[a0 + i]) * a, q = L[a1 + i] + (L[a1 + i1] - L[a1 + i]) * a; S[y * n + x] += (h + (q - h) * b) * am; } } am *= .5; }
    let mi = 9, ma = -9; for (const v of S) { v < mi && (mi = v); v > ma && (ma = v); } for (let i = 0; i < S.length; i++) D[i * 4 + c] = (S[i] - mi) / (ma - mi) * 255; }
  const t = tex(gl.REPEAT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, D); gl.generateMipmap(gl.TEXTURE_2D); return t; })();
const image = f => FAP.prend("escale/img/" + f).then(r => { if (!r.ok) throw Error(f); return r.blob(); }).then(b => { return createImageBitmap(b); }).then(b => { const t = tex(f === "lune.webp" || f === "cascade-e.webp" ? gl.REPEAT : gl.CLAMP_TO_EDGE, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); b.close(); return t; });
const charger = s => s.p || (s.p = Promise.all(s.img.map(image)).then(t => { s.t = t; pr(s.photo ? "photo" : s.id); return s; }).catch(e => { s.p = null; throw e; }));
const fbo = (w, h, mip) => { const t = tex(gl.CLAMP_TO_EDGE, mip), f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, w, h }; };

// ---------- taille, netteté ----------
let W = 1, H = 1, ech = 1, fg = null, fb = null, fs1 = null, fs2 = null, U = [1, 1, 0, 0];
// presque un point pour un point sur téléphone, avec un plafond de 2,2 millions de points ; baisse seule si l'appareil peine
const net = () => Math.min(devicePixelRatio || 1, 2.75, Math.sqrt(2.2e6 / (innerWidth * innerHeight))) * ech;
function taille() {
  const w = Math.max(2, Math.round(innerWidth * net())), h = Math.max(2, Math.round(innerHeight * net())); if (w === cv.width && h === cv.height) return;
  const av = W / H; cv.width = W = w; cv.height = H = h;
  for (const f of [fg, fs1, fs2]) if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); } fg = fs1 = fs2 = null;
  if (fb && Math.abs(av - W / H) > .02) { gl.deleteTexture(fb.t); gl.deleteFramebuffer(fb.f); fb = null; }
}
function cadrer(s) {
  const a = W / H, z = 1 / 1.05; let w = 1, h = 1; if (a < s.ap) w = a / s.ap; else h = s.ap / a; w *= z; h *= z;
  let x = s.fx - w / 2, y = s.fy - h / 2; const l = 1 - w; x += Math.sin(sec * .021) * Math.min(s.der, l * .3) * (calme ? .5 : 1);
  return [w, h, Math.min(1 - w, Math.max(0, x)), Math.min(1 - h, Math.max(0, y))];
}

// ---------- touchers ----------
const EAU_H = { lac: .55, riviere: .60, cascade: .635, soleil: .37, feuilles: .72, hiver: .55 }; // où commence l'eau dans la photo
let D = new Float32Array(32), di = 0, flamme = { x: 0, v: 0, h: 1, e: 1 }, doigt = null;
const essuie = () => S0.id === "pluie" || S0.plus.has("vitre");
const poser = (x, y, f = 1) => { D.set([x * U[0] + U[2], y * U[1] + U[3], sec, f], di * 4); di = (di + 1) % 8; };

// ---------- dessin ----------
let curL = 0, S0 = SC[0], fondu = 0, cible = 1, filante = null, barque = null, proS = 40, buT = 0;
const lier = (P, L) => { let i = 0; for (const n in L) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, L[n]); gl.uniform1i(P.u[n], i++); } };
const tri = () => { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3); };
function gouttes(P, f, n) { gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, f.f); gl.viewport(0, 0, f.w, f.h); gl.uniform2f(P.u.S, f.h / f.w, f.h); gl.bindVertexArray(pts); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, F, 0, n * 6); gl.drawArrays(gl.POINTS, 0, n); }
function vitre(dt, I) { // les gouttes et la buée sur la vitre
  const A = W / H;
  if (!fg) fg = fbo(W, H);
  if (!fb) { const k = 512; fb = fbo(Math.max(64, Math.round(k * Math.min(1.9, A))), k); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f); gl.clearColor(.8, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  if (Math.abs(PLUIE.A - A) > .005 || !PLUIE.G.length && !PLUIE.P.length) PLUIE.init(A);
  PLUIE.pas(dt, I, calme);
  gl.enable(gl.BLEND);
  // la buée revient lentement, plus vite quand il pleut ; elle s'en va quand la pluie s'arrête
  buT += dt; if (buT > .3) { buT = 0; const P = pr("uni"); gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f); gl.viewport(0, 0, fb.w, fb.h); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.uniform4f(P.u.C, .22 + .62 * I, 0, 0, .016); tri(); }
  if (PLUIE.nv.length) { const n = Math.min(PLUIE.nv.length / 6, 5000); F.set(PLUIE.nv.slice(0, n * 6)); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gouttes(pr("buee"), fb, n); PLUIE.nv.length = 0; }
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindFramebuffer(gl.FRAMEBUFFER, fg.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gouttes(pr("gouttes"), fg, PLUIE.tableau(F)); gl.disable(gl.BLEND);
}
function dessinerPluie(dt) {
  vitre(dt, plu());
  const P = pr("pluie"); gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
  if (!barque && soir() > .8 && sec > proS) barque = { t: 0 };
  let L = [0, 0, 0, 0]; if (barque) { barque.t += dt / 55; if (barque.t > 1) { barque = null; proS = sec + 60; } else L = [.72 - barque.t * .66, .645, 0, Math.sin(Math.PI * barque.t) ** .5 * .75]; }
  gl.uniform1f(P.u.S, soir()); gl.uniform1f(P.u.I, plu()); gl.uniform4fv(P.u.L, L); lier(P, { J: S0.t[0], JF: S0.t[1], Z: S0.t[2], ZF: S0.t[3], G: fg.t, A: fb.t, N: bruit }); return P;
}
function dessiner(dt) {
  taille(); U = cadrer(S0); let P;
  for (const k in fx) { const c = S0.plus.has(k) ? 1 : 0; fx[k] += Math.max(-dt / 2.5, Math.min(dt / 3.5, c - fx[k])); }
  const meteo = fx.pluie + fx.neige + fx.brume + fx.lucioles > .005, vit = S0.plus.has("vitre"), sup = (meteo || vit) && S0.id !== "pluie"; let fo = fondu;
  if (sup) { if (!fs1) fs1 = fbo(W, H, 1); fo = 1; }
  if (S0.id === "pluie") P = dessinerPluie(dt); else {
    P = pr(S0.photo ? "photo" : S0.id); gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, sup ? fs1.f : null); gl.viewport(0, 0, W, H);
    lier(P, S0.t[2] ? { P: S0.t[0], M: S0.t[1], X: S0.t[2], N: bruit } : S0.t[1] ? { P: S0.t[0], M: S0.t[1], N: bruit } : { P: S0.t[0], N: bruit });
    P.u.D && gl.uniform4fv(P.u.D, D); gl.uniform1f(P.u.E, evo()); gl.uniform1f(P.u.K, calme ? .6 : 1); P.u.Ha && gl.uniform2f(P.u.Ha, resp.k, resp.p);
    P.u.Pl && gl.uniform1f(P.u.Pl, fx.pluie);
    if (S0.photo) { const q = S0.photo; gl.uniform1f(P.u.Hz, q.Hz); gl.uniform1f(P.u.Et, q.Et * (1 - .8 * fx.pluie)); gl.uniform4fv(P.u.Cv, q.Cv); gl.uniform3fv(P.u.So, q.So); }
    if (S0.id === "lac") { const c = sec % 95, k = c / 42; gl.uniform4f(P.u.B, .06 + k * .95, .20 + .035 * Math.sin(k * 5) - k * .05, .0062, k < 1 && evo() < .85 ? lis(0, .12, k) * lis(1, .85, k) : 0); }
    if (S0.id === "foret") gl.uniform2f(P.u.V, .56 + .10 * Math.sin(sec * .017), (.25 + .75 * lis(.08, .5, evo())) * (.62 + .38 * Math.sin(sec * .037)) * (1 - .8 * lis(.75, 1, evo())));
    if (S0.id === "aurore") { if (!filante && sec > proS) filante = { t: 0, x: .08 + Math.random() * .45, y: .06 + Math.random() * .22 };
      let g = [0, 0, 0, 0]; if (filante) { filante.t += dt / 1.1; if (filante.t > 1.4) { filante = null; proS = sec + 35 + Math.random() * 60; } else g = [filante.x, filante.y, filante.t, Math.sin(Math.PI * Math.min(1, filante.t / 1.4)) * .85]; } gl.uniform4fv(P.u.G, g); }
    if (S0.id === "bougie") { const f = flamme, n = (a, b) => Math.sin(sec * a + b) * .5 + Math.sin(sec * a * 1.73 + b * 2.1) * .3 + Math.sin(sec * a * .41 + b) * .4; let b = n(.9, 1) * .16 + n(2.3, 4) * .06;
      if (doigt && doigt.pose) { const dx = doigt.x * U[0] + U[2] - .4785, dy = doigt.y * U[1] + U[3] - .68, d = Math.hypot(dx, dy * .8); b += -Math.sign(dx || 1) * 1.5 * Math.exp(-d * d * 42); }
      b *= 1 - .6 * resp.p; const mel = (a, r) => a + (r - a) * resp.p;
      f.v += ((b - f.x) * 26 - f.v * 5.2) * dt; f.x = Math.max(-1.7, Math.min(1.7, f.x + f.v * dt)); const m = Math.abs(f.v);
      f.h += (mel(1 + n(1.4, 2) * .07 - Math.abs(f.x) * .16, .66 + .66 * resp.k + n(1.4, 2) * .02) - f.h) * Math.min(1, dt * 6); f.e += (mel(1 + n(.8, 3) * .05 - m * .05, .62 + .62 * resp.k) - f.e) * Math.min(1, dt * 6); gl.uniform4f(P.u.Q, f.x, f.h, f.e, Math.min(1.4, .5 + m)); }
  }
  gl.uniform2f(P.u.R, W, H); gl.uniform1f(P.u.T, sec); gl.uniform1f(P.u.F, fo); gl.uniform4fv(P.u.U, U); tri();
  if (!sup) return;
  let src = fs1; const mip = f => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f.t); gl.generateMipmap(gl.TEXTURE_2D); };
  if (meteo) { mip(src); if (vit && !fs2) fs2 = fbo(W, H, 1); P = pr("meteo"); gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, vit ? fs2.f : null); gl.viewport(0, 0, W, H); lier(P, { S: src.t, N: bruit });
    gl.uniform2f(P.u.R, W, H); gl.uniform1f(P.u.T, sec); gl.uniform1f(P.u.F, vit ? 1 : fondu); gl.uniform1f(P.u.K, calme ? .6 : 1); gl.uniform4f(P.u.Q, fx.pluie, fx.neige, fx.brume, fx.lucioles); gl.uniform4fv(P.u.U, U); gl.uniform4fv(P.u.D, D); tri(); src = fs2; }
  if (vit) { const I = (.62 + .22 * Math.sin(sec * .021)) * (.25 + .75 * fx.vitre); vitre(dt, I); mip(src); P = pr("vitre"); gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); lier(P, { S: src.t, G: fg.t, A: fb.t, N: bruit }); gl.uniform2f(P.u.R, W, H); gl.uniform1f(P.u.T, sec); gl.uniform1f(P.u.F, fondu); gl.uniform1f(P.u.I, I); tri(); }
}


const oublier = s => { if (!s.t || s === S0) return; s.t.forEach(t => gl.deleteTexture(t)); s.t = s.p = null; }; // une photo pèse lourd dans la carte graphique : on ne garde que le lieu ouvert

// ---------- ouverture et fermeture ----------
let ouverte = false, noir = false, tourne = false, av = 0, nb = 0, dq = 0, bons = 0, dur = 2.2, vu5 = 0, compte = false, bk = null;
const la = () => ouverte && cur0() && cv.isConnected, cur0 = () => cur === ID, esc = () => q("#esc");
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { ret: "M19 12H5M11 5.5L4.5 12l6.5 6.5", oeil: "M2.5 12s3.6-6.2 9.5-6.2 9.5 6.2 9.5 6.2-3.6 6.2-9.5 6.2S2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.600z", air: "M3 9.500h10.500a2.8 2.8 0 1 0-2.8-2.800M3 13h15.200a2.8 2.8 0 1 1-2.8 2.800M3 16.500h6.600a2.3 2.3 0 1 1-2.3 2.3", lune: "M19.5 14.200A8 8 0 0 1 9.8 4.500a8 8 0 1 0 9.7 9.700z", lieux: "M4.5 4.500h6v6h-6zM13.5 4.500h6v6h-6zM4.5 13.500h6v6h-6zM13.5 13.500h6v6h-6z", plus: "M12 4l8 4.2-8 4.2-8-4.200zM4.6 12.200L12 16l7.4-3.800M4.6 16L12 19.8 19.4 16", son: "M4 9.500v5h3.500L12 18.500v-13L7.5 9.500z", s1: "M15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11", s0: "M16 9.500l5 5m0-5l-5 5", x: "M6 6l12 12M18 6L6 18", grand: "M4 9.5V4h5.5M20 9.5V4h-5.5M4 14.5V20h5.5M20 14.5V20h-5.5" };
function page() {
  app.innerHTML = `<div class="esc" id="esc" style="background-image:url(escale/img/v/${S0.id}.webp)"><div id="esToile"></div><div id="esHalo" aria-hidden="true"></div>
<div class="esUi"><div class="esHt"><button class="back esRet" data-a="back" data-v="home" aria-label="Retour">${ic(I.ret)}</button><p class="esTi"><b>Détente</b><span id="esNom"></span></p><button class="esR" id="esSon" data-a="esSon"></button></div>
<div class="esOng" role="group" aria-label="Détente">${[["voir", "oeil", "Regarder"], ["souffle", "air", "Respirer"], ["dodo", "lune", "Dormir"]].map(([v, i, t]) => `<button data-a="esOng" data-v="${v}" aria-pressed="false">${ic(I[i])}<span>${t}</span></button>`).join("")}</div>
<div class="esBas"><p id="esGe"></p><div class="esCh"><h2>Choisis un lieu</h2><button data-a="esPan" data-v="lieux">Tout voir</button></div>
<div class="esBa" id="esBa">${SC.map((s, i) => `<button data-a="esVa" data-v="${i}" aria-label="${s.nom}"><img src="escale/img/v/${s.id}.webp" alt="" width="84" height="104" loading="lazy"><span>${s.ct}</span></button>`).join("")}</div>
<div class="esAc"><button data-a="esPan" data-v="ajout" id="esPlus">${ic(I.plus)}<span>Météo et musique</span></button><button data-a="esGd" id="esGd">${ic(I.grand)}<span>Plein écran</span></button></div></div></div>
<p id="esIn" aria-live="polite"></p><p id="esMot" aria-live="polite"></p><div class="esSea"><p id="esEnc"></p><button data-a="esFin">Arrêter</button></div>
<div class="esVo" id="esVo" hidden></div><section class="esPa" id="esPa" role="dialog" aria-modal="true" hidden></section>
<div id="esNoir" hidden><div id="esNu"><p id="esH"></p><p id="esQ"></p><p id="esAi"></p><div><button data-a="esPz" id="esPz">Pause</button><button data-a="es15" id="es15">+ 15 min</button><button data-a="esLv" id="esLv">Arrêter</button></div></div></div></div>`;
  q("#esToile").appendChild(cv);
}
function ouvrir() {
  fermer(); cur = ID; nv("games"); theme(ID); const n = q("#nav"); n && (n.hidden = true); noir = false; Object.assign(resp, { on: false, p: 0, k: 0 }); fondu = 0; cible = 1; ouverte = true; vu5 = 0; compte = false; dit = false; pan = null; filtre = "Tous";
  const d = SC.findIndex(s => s.id === lire("lieu", "")); if (d >= 0 && d !== curL) { const v = S0; curL = d; S0 = SC[d]; oublier(v); }
  sec = 0; D.fill(0); filante = barque = null; proS = 40; for (const k in fx) fx[k] = S0.plus.has(k) ? 1 : 0; if (S0.plus.has("vitre")) PLUIE.A = -1;
  page(); document.body.classList.add("esOn"); window.ZNON = true; try { apply(); } catch (e) {}
  calme = document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  SON.coupe = lire("muet", false); SON.vol = lire("vol", .85); SON.demarrer(); SON.scene(sons(S0)); SON.regler(2.5); nommer(); montrer(); eveil(true);
  MUS.ouvrir().then(() => { const k = lire("mus", null); if (la() && MUS.la[k]) { MUS.choisir(k); nommer(); } });
  if (window.__calmosBack !== retour) { bk = window.__calmosBack; window.__calmosBack = retour; }
  FAP.reste(["escale/"]); const s = S0; charger(s).then(() => { if (la() && S0 === s) q("#esc").classList.add("pret"); }).catch(() => { if (la() && S0 === s) q("#esGe").textContent = "Image non chargée. Choisis un autre lieu, ou réessaie."; });
  scrollTo(0, 0); marche();
}
function marche() { if (!tourne) { tourne = true; av = performance.now(); requestAnimationFrame(boucle); } }
function fermer() {
  if (!ouverte) return; ouverte = false; plein = false; montrerBarres(true); clearTimeout(tm); clearTimeout(tn); if (DODO.on) DODO.finir(); DODO.fini = false; noir = false; resp.on = false; REPERE.b && REPERE.arret(0); MUS.choisir(null); SON.scene([]); SON.regler(.3, 0); setTimeout(() => { if (!ouverte && SON.ac) SON.ac.suspend(); }, 900); eveil(false);
  document.body.classList.remove("esOn"); window.ZNON = false; try { apply(); } catch (e) {} if (window.__calmosBack === retour) window.__calmosBack = bk;
}
// touche Retour du téléphone : elle ferme d'abord ce qui est ouvert
function retour() { if (la()) { if (noir) { reveil(); return true; } if (pan) { panneau(null); return true; } if (resp.on) { arreter(false); return true; } if (plein) { grand(false); return true; } } else fermer(); return bk ? bk() : false; }

// ---------- boucle : 30 images par seconde au plus ----------
function boucle(t) {
  if (!la()) { tourne = false; fermer(); return; } if (noir) { tourne = false; return; } // Dormir : plus une seule image
  requestAnimationFrame(boucle); if (!S0.t || document.hidden || document.documentElement.classList.contains("pzon")) { av = t; return; }
  if (t - av < 1000 / 30 - 3) return; const vr = Math.min(.25, (t - av) / 1000); av = t; const dt = Math.min(.1, vr);
  sec += dt * (calme ? .55 : 1); fondu += Math.max(-dt / dur, Math.min(dt / dur, cible - fondu)); fondu = Math.max(0, Math.min(1, fondu));
  respirer(vr); dessiner(dt * (calme ? .75 : 1)); nb++; dq += vr;
  if (dq > 2) { ips = nb / dq; nb = dq = 0; if (ips < 24 && ech > .5) { ech *= .85; bons = 0; } else if (ips > 28.5 && ech < 1 && ++bons > 12) { ech = Math.min(1, ech * 1.1); bons = 0; } SON.suivre(); calme = document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches; vu5 += 2; if (vu5 >= 300 && !compte) { compte = true; moment(5); } }
}
// un moment de calme de plus (même compteur que les séances de Méditation)
function moment(min) { const s = Object.assign({ m: 0, n: 0, d: "", s: 0 }, st.get("zn:st", null)), d = new Date().toLocaleDateString("sv"); s.m += min; s.n++; if (s.d !== d) { s.s = s.d === jourHier() ? (s.s || 0) + 1 : 1; s.d = d; } st.set("zn:st", s); }

// ---------- la séance de respiration ----------
const mot = (x, o) => { const e = q("#esMot"); if (!e) return; if (o && e.textContent !== x) { e.classList.remove("on"); setTimeout(() => { e.textContent = x; if (resp.lb === x || !resp.on) e.classList.add("on"); }, e.textContent ? 260 : 0); } else e.classList.toggle("on", !!o); };
function respirer(dt) {
  if (resp.on) {
    resp.t += dt; const t = resp.t - 4; resp.p = Math.min(1, resp.p + dt / 3); // 4 secondes pour s'installer
    if (t < 0) resp.k += (0 - resp.k) * Math.min(1, dt * 1.5);
    else { const f = phase(resp.br, t), lim = resp.br === "soupir" || resp.br[1] ? 5 : 3; resp.k = f.k; // on montre les mots au début, puis ils s'effacent
      if (f.l !== resp.lb) { if (f.l === "Inspire" && t >= resp.T) return arreter(true); // on finit toujours sur une expiration complète
        resp.lb = f.l; mot(f.l, resp.mots || f.cy < lim || performance.now() < resp.rap); if (resp.gui) REPERE.temps(f.l, duree(resp.br, f.l)); if (resp.vib) vib(f.l === "Inspire" ? 35 : f.l === "Expire" ? [18, 70, 18] : 10); } }
    if (resp.gui) REPERE.suivre(t < 0 ? 0 : resp.k); q("#esEnc").textContent = t < 0 ? "" : resp.T - t > 90 ? T("Encore {n} min", { n: Math.round((resp.T - t) / 60) }) : "Bientôt fini";
  } else if (resp.p > 0) { resp.p = Math.max(0, resp.p - dt / 5); resp.k += (.5 - resp.k) * Math.min(1, dt * .8); }
  SON.souffle(resp.k, resp.p); const h = q("#esHalo"); if (h) h.style.opacity = LS.includes(S0.id) ? 0 : (resp.p * (1 - resp.k) * .85).toFixed(3);
}
function commencer() {
  const s = SOUFFLES[resp.i]; Object.assign(resp, { on: true, br: s.br, t: 0, T: resp.m * 60, lb: "Installe-toi", rap: 0 }); if (resp.p === 0) resp.k = .5; panneau(null); clearTimeout(tm); const e = esc(); e.classList.remove("vu"); e.classList.add("souf"); q("#esMot").classList.toggle("esHa", S0.id === "bougie"); mot("Installe-toi", true); dire("Touche l’écran si tu veux arrêter", 6000); SON.scene(sons(S0));
  if (resp.gui) { SON.regler(3, .5); MUS.fondre(2, 0); REPERE.debut(resp.gf).catch(() => {}); } // le lieu et la musique se font plus discrets : le repère s'entend sans être fort
}
function arreter(fini) {
  if (!resp.on) return; resp.on = false; resp.lb = ""; taire(); const e = esc(); e && e.classList.remove("souf", "vu"); if (resp.gui) { fini ? REPERE.fin() : REPERE.arret(1.5); SON.regler(4); } setTimeout(() => { if (la() && !resp.on) SON.scene(sons(S0)); }, 5200); onglets();
  if (fini) { moment(resp.m); compte = true; const b = dmR(ID, 2); if (b) { fl += b; st.set("fl", fl); gToast("+" + b + " 🫧"); } mot("Reste ici aussi longtemps que tu veux", true); setTimeout(() => { if (!resp.on) mot("", false); }, 7000); } else { mot("", false); montrer(); }
}

// ---------- changer de lieu ----------
let occ = false;
async function aller(i) {
  i = (i + SC.length) % SC.length; const cache = !esc().classList.contains("vu") && !resp.on; /* en plein écran, on y reste */ if (resp.on) arreter(false); if (occ || i === curL && S0.t) return; occ = true; const s = SC[i], pret = charger(s).catch(() => null);
  if (S0.t) { dur = .9; cible = 0; await new Promise(r => setTimeout(r, 950)); }
  if (!await pret) { occ = false; cible = 1; if (la()) q("#esGe").textContent = "Image non chargée. Réessaie."; plein ? grand(false) : montrer(); return; }
  const v = S0; curL = i; S0 = s; if (v !== s) oublier(v); occ = false; noter("lieu", s.id); if (!la()) return;
  sec = 0; D.fill(0); filante = barque = null; proS = 30; fondu = 0; dur = 2.2; cible = 1; for (const k in fx) fx[k] = s.plus.has(k) ? 1 : 0; if (s.plus.has("vitre")) PLUIE.A = -1; SON.scene(sons(s)); esc().classList.add("pret"); nommer(); if (cache && !esc().classList.contains("vu")) dire(s.nom, 3000); else montrer();
}
function nommer() {
  if (!la()) return; q("#esNom").textContent = S0.nom; q("#esGe").textContent = S0.geste; q("#esPlus").classList.toggle("mis", S0.plus.size > 0 || !!MUS.k); const s = q("#esSon"); s.innerHTML = ic(I.son + (SON.coupe ? I.s0 : I.s1)); s.setAttribute("aria-label", SON.coupe ? "Remettre le son" : "Couper le son");
  qq("#esBa button").forEach((b, i) => { const o = i === curL; b.setAttribute("aria-pressed", o); if (o) { const p = b.parentNode; p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: calme ? "auto" : "smooth" }); } }); onglets();
}
const onglets = () => { const o = resp.on || pan === "souffle" ? "souffle" : pan === "dodo" ? "dodo" : "voir"; qq(".esOng button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === o)); };

// ---------- l'interface s'efface quand on regarde ----------
let tm = 0, pan = null, filtre = "Tous";
function montrer() { const e = esc(); if (!e) return; e.classList.add("vu"); taire(); clearTimeout(tm); tm = setTimeout(() => { const f = document.activeElement; pan || !e.isConnected || (f && e.contains(f) && f.matches(":focus-visible")) || q(".gdx") || cacher(); }, 10000); }

// Un toucher cache ou montre les boutons (plein écran) ; glisser ou garder le doigt posé fait répondre le lieu. La première fois de chaque visite, une phrase le dit.
let ti = 0, dit = false; const dire = (x, ms = 4000) => { const e = q("#esIn"); if (!e) return; clearTimeout(ti); e.textContent = x; e.classList.add("on"); ti = setTimeout(() => e.classList.remove("on"), ms); };
const taire = () => { clearTimeout(ti); const e = q("#esIn"); e && e.classList.remove("on"); };
function cacher() { clearTimeout(tm); const e = esc(); if (!e) return; const y = e.classList.contains("vu"); e.classList.remove("vu"); if (y && !resp.on && !noir && !dit) { dit = true; dire("Touche l’écran pour revoir les boutons"); } }

// ---------- plein écran : plus que le lieu, sans boutons ni barres du téléphone ----------
// Boutons visibles = pas de plein écran : ⤢ veut donc toujours dire « plein écran », en un seul appui, comme un toucher sur le lieu. On en sort par un toucher ou Retour.
let plein = false, barres = true; const DE = document.documentElement, SB = () => NATIF() && Capacitor.Plugins && Capacitor.Plugins.SystemBars;
function montrerBarres(o) { // app Android : SystemBars, fourni par Capacitor ; ailleurs : le plein écran du navigateur (refusé dans certains cadres : les boutons se cachent quand même)
  if (o === barres) return; barres = o; const b = SB(), rien = () => {};
  try { if (b) (o ? b.show() : b.hide()).catch(rien); else if (!o) DE.requestFullscreen && DE.requestFullscreen({ navigationUI: "hide" }).catch(rien); else if (document.fullscreenElement) document.exitFullscreen().catch(rien); } catch (e) {}
}
function grand(o) { plein = o; montrerBarres(!o); if (o) { panneau(null); cacher(); } else montrer(); }
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && plein && la()) { barres = true; plein = false; montrer(); } }); // quitté avec Retour ou Échap

// ---------- les panneaux ----------
const ONDE = '<svg class="esOn1" viewBox="0 0 412 26" preserveAspectRatio="none" aria-hidden="true"><path d="M0 27V14C34 5 68 4 103 11s69 13 103 7 69-15 103-9 69 11 103 4v14z" class="f"/><path d="M0 14C34 5 68 4 103 11s69 13 103 7 69-15 103-9 69 11 103 4" class="l" vector-effect="non-scaling-stroke"/></svg>';
const puce = (a, v, t, o) => `<button data-a="${a}" data-v="${v}" aria-pressed="${!!o}">${t}</button>`, vig = (a, v, im, t, o) => `<button class="esVg" data-a="${a}" data-v="${v}" aria-pressed="${!!o}"><img src="escale/img/v/${im}.webp" alt="" width="120" height="98" loading="lazy"><span>${t}</span></button>`;
const case_ = (k, t, d, o) => `<label class="esCa"><span>${t}${d ? `<small>${d}</small>` : ""}</span><input type="checkbox" data-r="${k}"${o ? " checked" : ""}></label>`, regle = (k, t, d, v, a = 0, b = 1) => `<label class="esCa"><span>${t}${d ? `<small>${d}</small>` : ""}</span><input type="range" data-r="${k}" min="${a}" max="${b}" step=".01" value="${v}"></label>`;
const Mo = o => Langue.code === "fr" ? (o / 1e6).toFixed(1).replace(".", ",") + " Mo" : (o / 1e6).toFixed(1) + " MB";
const listeMus = (v, F = () => true, sans = true) => `<div class="esLi" data-mus>${(sans ? `<button data-a="esMu" data-v="" aria-pressed="${!v}"><b>Sans musique</b></button>` : "") + Object.entries(MUSIQUES).filter(([k, m]) => F(m, k)).map(([k, m]) => { const c = MUS.cours[k]; return `<button data-a="esMu" data-v="${k}" aria-pressed="${k === v}"><b>${m.nom}</b><span>${MUS.la[k] ? "" : c ? Math.round(c * 100) + " %" : MUS.rate === k ? "Réessayer" : T("Télécharger, {o}", { o: Mo(m.o) })}</span><small>${m.d}</small></button>`; }).join("")}</div>`;
const CATS = [["Tous"], ["Eau", "Au bord de l’eau"], ["Forêt", "Forêt et montagne"], ["Neige", "Neige et hiver"], ["Nuit", "Ciel de nuit"], ["Abri", "À l’abri"]];
const SOURCES = `<details class="esSo"><summary>Photos, sons et musiques : les sources</summary><p>Photos en CC0, WordPress Photo Directory. Elles ont été recadrées et animées ; l’aurore, la lune, la pluie, les flocons, les lucioles et les oiseaux sont dessinés par le code.</p><p>Sons en CC0 de Joseph Sardin, BigSoundBank. La pluie contient « Rain » d’alex36917 (Freesound, CC BY 4.0), éditée par Porrumentzio pour Blanket, puis adoucie. Le bruit blanc doux est fabriqué par le code.</p><p>Musiques écrites pour Calmos et assemblées note à note à partir de vrais instruments : VSCO 2 Community Edition et VCSL, de Versilian Studios, en CC0.</p></details>`;
const ouverts = {}, plus = (k, t, c) => `<details class="esSo esPl" data-p="${k}"${ouverts[k] ? " open" : ""}><summary>${t}</summary><div>${c}</div></details>`; // le facultatif est replié : on voit d'abord l'essentiel
document.addEventListener("toggle", e => { const k = la() && e.target.dataset && e.target.dataset.p; if (k) ouverts[k] = e.target.open; }, true);
const VUES = {
  lieux: () => ["Choisis un lieu", `<div class="esPu c6">${CATS.map(([n]) => puce("esCat", n, n, n === filtre)).join("")}</div><div class="esGr">${SC.map((s, i) => { const c = CATS.find(x => x[0] === filtre)[1]; return c && s.cat !== c ? "" : vig("esVa", i, s.id, s.nom, i === curL); }).join("")}</div>${SOURCES}`],
  ajout: () => ["Météo et musique", (S0.avec.length ? `<h3>Ajouter à ce lieu</h3><div class="esPu">${S0.avec.map(k => puce("esAj", k, PLUS[k].nom, S0.plus.has(k))).join("")}</div>` : `<p>La pluie est déjà là : elle va et vient toute seule.</p>`) + `<h3>Une musique</h3>${listeMus(MUS.k)}${Object.keys(MUS.la).length ? '<button class="esTx" data-a="esReti">Retirer les musiques du téléphone</button>' : ""}${regle("vol", "Volume", "", SON.vol, 0, 1.3)}`],
  souffle: () => { const s = SOUFFLES[resp.i]; return ["Respirer", `<h3>Que cherches-tu ?</h3><div class="esLi">${SOUFFLES.map((x, i) => `<button data-a="esRy" data-v="${i}" aria-pressed="${i === resp.i}"><b>${x.n}</b><span>${x.s}</span><small>${x.d}</small></button>`).join("")}</div>
${s.br !== "soupir" && s.br[1] ? "<p>Ce rythme demande de retenir son souffle. Choisis-en un autre si tu es enceinte ou si tu as un problème cardiaque ou respiratoire.</p>" : ""}<h3>Pendant combien de temps ?</h3><div class="esPu c4">${[2, 5, 10, 15].map(m => puce("esRm", m, m + " min", m === resp.m)).join("")}</div>
${case_("gui", "Me guider avec des notes", "Pour les yeux fermés : elles montent, inspire ; elles descendent, expire.", resp.gui)}<div class="esEc"${resp.gui ? "" : " hidden"}><button data-a="esEc" data-v="Inspire">Écouter inspire</button><button data-a="esEc" data-v="Expire">Écouter expire</button></div>
${plus("souffle", "Plus de réglages", `${resp.gui ? regle("gf", "Force des notes", "", resp.gf, .2, 1.4) : ""}${case_("son", "Le vent respire aussi", "", resp.son)}${prefs().vib && navigator.vibrate ? case_("vib", "Vibration à chaque temps", "", resp.vib) : ""}${case_("mots", "Garder les mots à l’écran", "Sinon, ils s’effacent après quelques souffles.", resp.mots)}`)}
<p>Si la tête te tourne, arrête et respire normalement.</p>`, '<button class="esGo" data-a="esCo">Commencer</button>']; },
  dodo: () => { const K = Object.keys(nuit.ks), mu = nuit.mu && MUSIQUES[nuit.mu]; return ["Dormir", `<p>L’écran devient noir, le son continue, puis il s’arrête tout seul.</p><h3>Quels sons ?</h3><p>Choisis-en un ou plusieurs : ils se mélangent.</p><div class="esGr">${Object.entries(NUITS).map(([k, n]) => vig("esDs", k, n.img, n.nom, k in nuit.ks)).join("")}</div>
${K.length > 1 ? `<div class="esDo">${K.map(k => regle("d:n:" + k, NUITS[k].nom, "", nuit.ks[k], .1, 1)).join("")}</div>` : ""}<h3>Avec une musique ?</h3>${listeMus(nuit.mu, (m, k) => m.nuit || k === nuit.mu)}
${plus("dodoM", "D’autres musiques", listeMus(nuit.mu, (m, k) => !m.nuit && k !== nuit.mu, false))}<h3>Pendant combien de temps ?</h3><div class="esPu c3">${DUREES.map(([m, t]) => puce("esDm", m, t, m === nuit.m)).join("")}</div>
${plus("dodo", "Régler le son", `${regle("d:v", "Volume", "", nuit.v, .1, 1)}${mu && K.length ? regle("d:eq", "Dosage", "À gauche la nature, à droite la musique.", nuit.eq, .1, .9) : ""}${K.length ? regle("d:cl", "Couleur du son", "À gauche plus doux, à droite plus clair.", nuit.cl) : ""}${mu && K.length && nuit.m > 60 ? case_("d:ef", "La musique s’efface", "Après 45 minutes, seuls les sons restent.", nuit.ef) : ""}`)}`,
    `<button class="esGo" data-a="esDo"${K.length || mu ? "" : " disabled"}>${K.length || mu ? "Commencer" : "Choisis un son ou une musique"}</button>`]; }
};
function panneau(k) {
  const e = q("#esPa"); if (!e) return; const neuf = pan !== k, av = pan, y = neuf ? 0 : (q(".esCo") || {}).scrollTop || 0; pan = k; e.hidden = q("#esVo").hidden = !k; esc().classList.toggle("esPn", !!k);
  if (k) { const [t, c, p] = VUES[k](); e.className = "esPa" + (neuf ? " mont" : ""); e.setAttribute("aria-label", t); e.innerHTML = `${ONDE}<header><h2>${t}</h2><button class="esFe" data-a="esPan" data-v="">${ic(I.x)}<span>Fermer</span></button></header><div class="esCo">${c}</div>${p ? `<div class="esPi">${p}</div>` : ""}`; q(".esCo").scrollTop = y; }
  if (neuf && !resp.on && (k === "dodo" || av === "dodo")) essayer(k === "dodo");
  onglets(); montrer();
}
MUS.vue = () => { if (la() && (pan === "ajout" || pan === "dodo")) panneau(pan); };

// ---------- ajouter ----------
function ajouter(k) {
  const P = S0.plus; if (P.has(k)) P.delete(k); else { P.add(k); for (const n of PLUS[k].non) P.delete(n); if (k === "vitre") { PLUIE.A = W / H; PLUIE.P = []; PLUIE.G = []; PLUIE.nv = []; PLUIE.cas.clear(); for (let i = 0; i < 6; i++) PLUIE.grosse(); if (fb) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } } }
  noter("plus:" + S0.id, [...P]); SON.scene(sons(S0)); nommer(); panneau("ajout");
}

// ---------- dormir : écran noir, son seul, arrêt tout seul ----------
const DUREES = [[15, "15 min"], [30, "30 min"], [45, "45 min"], [60, "1 h"], [120, "2 h"], [480, "8 h"]];
const nuit = { ks: null, m: lire("d:m", 30), v: lire("d:v", .6), mu: lire("d:mu", null), eq: lire("d:eq", .65), cl: lire("d:cl", .5), ef: lire("d:ef", false) }; let tn = 0;
{ const v = lire("d:ks", null), k = lire("d:k", null); if (v && typeof v === "object") nuit.ks = Object.fromEntries(Object.entries(v).filter(([k, x]) => NUITS[k] && x > 0)); else if (k) nuit.ks = NUITS[k] ? { [k]: .7 } : {}; } // d:k : avant la v2205, un seul son
// Pendant qu'on choisit, on entend le vrai mélange : les mêmes sons, aux mêmes dosages que la nuit.
const couches = () => Object.keys(nuit.ks).flatMap(k => NUITS[k].son.map(([n, g, f, O = {}]) => ({ id: "n:" + k + ":" + n, n, f: Math.min(11000, f * 4 ** (2 * nuit.cl - 1)), g: () => g * (NUITS[k].e || 1) * (nuit.ks[k] || 0) * (O.h ? .2 + .8 * Math.sin(performance.now() / 4000) ** 2 : 1) })));
function fort(t = .4) { const V = Object.values(nuit.ks), K = V.length, c = SON.coupe; SON.regler(t, nuit.v / Math.max(.3, Math.hypot(...V)) * (nuit.mu ? Math.min(1, 2 * (1 - nuit.eq)) : 1) / Math.max(.01, SON.vol)); MUS.fondre(t, c ? 0 : nuit.v * (K ? Math.min(1, 2 * nuit.eq) : 1) / .62); }
function essayer(o) { if (o) { SON.scene(couches()); MUS.choisir(nuit.mu); fort(1.2); } else { SON.scene(sons(S0)); MUS.choisir(lire("mus", null)); SON.regler(1.2); } }
const hm = d => d.toLocaleTimeString(Langue.code, { hour: "2-digit", minute: "2-digit" }).replace(/^(\d+):(\d+)$/, "$1 h $2");
function lueur(ms = 7000, aide) { // ce qu'on voit quand on touche l'écran noir, puis tout redevient noir
  const d = DODO, n = q("#esNoir"); if (!n) return; q("#esH").textContent = hm(new Date()); q("#esQ").textContent = d.fini ? T("Le son s’est arrêté à {h}", { h: d.a_ }) : d.titre() + (d.pause ? ", " + T("en pause") : " " + T("jusqu’à {h}", { h: hm(new Date(d.stop)) }));
  q("#esAi").textContent = aide || ""; q("#esPz").textContent = d.pause ? "Reprendre" : "Pause"; q("#esPz").hidden = q("#es15").hidden = d.fini; q("#esLv").textContent = d.fini ? "Revenir" : "Arrêter"; n.classList.add("on"); clearTimeout(tn); tn = setTimeout(() => n.classList.remove("on"), ms);
}
async function dormir() {
  const b = q(".esGo"); if (!b || b.disabled) return; b.disabled = true; b.textContent = "Un instant…"; await new Promise(r => setTimeout(r, 40));
  try { await DODO.lancer(nuit.ks, nuit.m, nuit.v, nuit.mu, nuit.eq, nuit.cl, nuit.ef && nuit.m > 60); } catch (e) { console.warn("escale", e); b.textContent = "Le son n’a pas pu démarrer. Réessayer"; b.disabled = false; return; }
  if (!la()) { DODO.finir(); return; } arreter(false); panneau(null); clearTimeout(tm); esc().classList.remove("vu"); SON.regler(1.5, 0); setTimeout(() => { if (noir && SON.ac) SON.ac.suspend(); }, 2500);
  q("#esNoir").hidden = false; noir = true; SB() && montrerBarres(false); eveil(garder()); lueur(9000, garder() ? "Laisse ton téléphone ouvert ici : l’écran reste noir." : "Tu peux verrouiller ton téléphone. Touche l’écran noir pour revoir ceci.");
}
// Écran verrouillé, Android 17 coupe le son d'une app sans service de lecture. Si l'app installée ne l'a pas encore (lecture-fond.js), on garde l'écran allumé, tout noir.
const garder = () => NATIF() && !DODO.service;
function reveil() { DODO.on && DODO.finir(); DODO.fini = false; noir = false; plein || montrerBarres(true); clearTimeout(tn); const n = q("#esNoir"); if (n) { n.classList.remove("on"); n.hidden = true; } SON.ac && SON.ac.resume(); SON.regler(3); eveil(true); montrer(); marche(); }
DODO.quand = () => { if (DODO.fini && DODO.auBout) { DODO.auBout = false; moment(Math.min(60, nuit.m)); compte = true; eveil(false); } if (noir && q("#esNoir.on")) lueur(); };

// ---------- écran allumé ----------
let ve = null; async function eveil(o) { try { if (o && !ve && navigator.wakeLock) { ve = await navigator.wakeLock.request("screen"); ve.addEventListener("release", () => { ve = null; }); if (!ouverte) eveil(false); } else if (!o && ve) { const v = ve; ve = null; await v.release(); } } catch (e) {} }
document.addEventListener("visibilitychange", () => { if (!ouverte) return; if (noir) { if (!document.hidden && garder()) eveil(true); return; } MUS.veille(document.hidden); if (document.hidden) SON.ac && SON.ac.suspend(); else if (la()) { SON.ac && SON.ac.resume(); eveil(true); } });

// ---------- gestes ----------
// toucher = plein écran, aller et retour ; glisser doucement (ou garder le doigt posé) = le lieu répond ; glisser vite de côté = changer de lieu
let G = null, der = 0; const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
cv.addEventListener("pointerdown", e => { if (G || !S0.t) return; const p = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} G = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, bouge: 0, p, joue: false }; const g = G; if (essuie()) G.attente = [p]; else setTimeout(() => G === g && jouer(), 330); });
function jouer() { if (!G || G.joue || essuie()) return; G.joue = true; der = performance.now(); const p = G.p; doigt = { ...p, pose: true }; poser(p.x, p.y, EAU_H[S0.id] && p.y * U[1] + U[3] < EAU_H[S0.id] ? 0 : 1); } // le doigt reste ou glisse : ce n'est plus un simple toucher
cv.addEventListener("pointermove", e => { if (!G || e.pointerId !== G.id) return; const p = G.p = pos(e); G.bouge = Math.max(G.bouge, Math.hypot(e.clientX - G.x, e.clientY - G.y));
  if (essuie()) { const a = W / H, r = .036 * Math.min(1.25, .75 + a * .5); const fait = z => { const o = G.d || z, n = Math.max(1, Math.ceil(Math.hypot((z.x - o.x) * a, z.y - o.y) / (r * .4))); for (let i = 1; i <= n; i++) PLUIE.doigt((o.x + (z.x - o.x) * i / n) * a, o.y + (z.y - o.y) * i / n, r); G.d = z; };
    if (G.attente) { G.attente.push(p); if (e.timeStamp - G.t > 220) { G.attente.forEach(fait); G.attente = null; } } else fait(p); }
  else if (!G.joue) { if (G.bouge > 12 && e.timeStamp - G.t > 130) jouer(); return; }
  else if (e.timeStamp - der > (EAU_H[S0.id] ? 260 : 120) && G.bouge > 12) { der = e.timeStamp; if (!EAU_H[S0.id] || p.y * U[1] + U[3] > EAU_H[S0.id]) poser(p.x, p.y, EAU_H[S0.id] ? .9 : .5); }
  doigt = { ...p, pose: true }; });
const leve = e => { if (!G || e.pointerId !== G.id) return; const dx = e.clientX - G.x, dy = e.clientY - G.y, dt = e.timeStamp - G.t, g = G; G = null; doigt = null;
  if (e.type === "pointerup" && !resp.on && dt < 350 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) return aller(curL + (dx < 0 ? 1 : -1));
  if (essuie()) { const a = W / H, p = pos(e); if (g.attente && g.bouge >= 12) PLUIE.doigt(p.x * a, p.y, .036); if (g.bouge >= 12) PLUIE.leve(p.x * a, p.y, .036); }
  if (e.type === "pointerup" && g.bouge < 12 && !g.joue) { if (resp.on) montrer(); else grand(esc().classList.contains("vu")); if (resp.on) { resp.rap = performance.now() + 14000; resp.t > 4 && mot(resp.lb, true); } } };
cv.addEventListener("pointerup", leve); cv.addEventListener("pointercancel", leve);
cv.addEventListener("webglcontextlost", e => { e.preventDefault(); E = null; if (la()) { fermer(); home(); } });
document.addEventListener("input", e => { const k = la() && e.target.dataset && e.target.dataset.r; if (!k || !q("#esPa").contains(e.target)) return; const t = e.target, v = t.type === "checkbox" ? t.checked : +t.value;
  if (k === "vol") { SON.vol = v; noter("vol", v); SON.regler(.2); } else if (k.startsWith("d:n:")) { nuit.ks[k.slice(4)] = v; noter("d:ks", nuit.ks); SON.suivre(); fort(.2); } else if (k.startsWith("d:")) { nuit[k.slice(2)] = v; noter(k, v); k === "d:cl" ? SON.scene(couches()) : fort(.2); } else { resp[k] = v; noter("r:" + k, v); if (k === "gui") panneau("souffle"); if (k === "gf" && REPERE.out) REPERE.out.gain.setTargetAtTime(v, SON.ac.currentTime, .05); } });
addEventListener("resize", () => la() && nommer());
addEventListener("keydown", e => { if (e.key === "Tab" && la() && !noir && !resp.on && !esc().classList.contains("vu")) plein ? grand(false) : montrer(); }); // au clavier

const prendre = async k => !k || MUS.la[k] || await MUS.telecharger(k); // pas encore là : on la télécharge, puis on la choisit
Object.assign(act, {
  esSon: () => { SON.coupe = !SON.coupe; noter("muet", SON.coupe); SON.regler(.6); nommer(); montrer(); },
  esGd: () => grand(true),
  esOng: v => { if (resp.on && v === "voir") return arreter(false); if (v === "dodo") { nuit.ks = nuit.ks || { [NUIT_DE[S0.id]]: .7 }; if (!MUS.la[nuit.mu]) nuit.mu = null; } panneau(v === "voir" || pan === v ? null : v); },
  esPan: v => panneau(v || null), esCat: v => { filtre = v; panneau("lieux"); }, esVa: v => { panneau(null); aller(+v); }, esAj: v => ajouter(v),
  esMu: async v => { const k = v || null, d = pan; if (!await prendre(k) || !la()) return; if (d === "dodo") { nuit.mu = k; noter("d:mu", k); if (pan === d) { MUS.choisir(k); fort(1.5); } } else { noter("mus", k); MUS.choisir(k); nommer(); } if (pan === d) panneau(d); },
  esReti: () => { MUS.retirer(); noter("mus", null); nuit.mu = null; noter("d:mu", null); nommer(); },
  esRy: v => { resp.i = +v; noter("r:i", resp.i); panneau("souffle"); }, esRm: v => { resp.m = +v; noter("r:m", resp.m); panneau("souffle"); }, esCo: () => commencer(), esFin: () => arreter(false),
  esEc: v => { REPERE.debut(resp.gf).then(() => { REPERE.temps(v, 5); const t = performance.now(), i = setInterval(() => { const u = (performance.now() - t) / 5000; if (u >= 1 || resp.on) { clearInterval(i); resp.on || REPERE.arret(1.2); } else REPERE.suivre(v === "Inspire" ? doux(u) : 1 - doux(u)); }, 60); }).catch(() => {}); },
  esDs: v => { if (v in nuit.ks) delete nuit.ks[v]; else nuit.ks[v] = .7; noter("d:ks", nuit.ks); SON.scene(couches()); fort(); panneau("dodo"); }, esDm: v => { nuit.m = +v; noter("d:m", nuit.m); panneau("dodo"); }, esDo: () => dormir(),
  esPz: () => { if (!q("#esNoir.on")) return lueur(); DODO.pause ? DODO.reprendre() : DODO.pauser(); lueur(); }, es15: () => { if (q("#esNoir.on")) DODO.plus(15); lueur(); }, esLv: () => q("#esNoir.on") ? reveil() : lueur(),
});
document.addEventListener("click", e => { if (!la()) return; const n = q("#esNoir"); if (noir && n.contains(e.target) && !e.target.closest("button")) lueur(); else if (e.target.id === "esVo") panneau(null); }); // le premier toucher ne fait qu'éclairer
return { ouvrir, fermer, aller, panneau, commencer, arreter, dormir, reveil, dessiner, resp, SC, DODO, MUS, SON, REPERE, nuit, get S0() { return S0; }, get pan() { return pan; }, get noir() { return noir; }, get plein() { return plein; }, get tourne() { return tourne; }, get sec() { return sec; }, set sec(v) { sec = v; }, set fondu(v) { fondu = v; }, get ips() { return ips; } };
}
window.escOuvrir = () => { try { E = E || creer(); } catch (e) { console.warn("escale", e); E = null; } if (!E) { gToast("Ton appareil n’arrive pas à afficher les lieux."); return home(); } window.ESCALE = E; E.ouvrir(); };
