// Pose les tuyaux : création des niveaux (TuyauxGen). Même code pour scripts/niveaux-tuyaux.js (niveaux 1 à 60, écrits dans
// niveaux.js) et pour l'app, qui crée elle-même les niveaux après 60, à l'infini. Un numéro donne toujours le même niveau,
// sur tous les appareils : tout part du numéro, rien ne dépend de l'heure ni de la vitesse. Changer ce fichier change ces niveaux.
(() => {
const T = ("undefined" != typeof window && window.TuyauxRegles) || globalThis.TuyauxRegles,
  { C, R, OPP } = T;
/* outils : r = tirage entre 0 et 1 */
const fabrique = (r) => {
const ri = (n) => Math.floor(r() * n),
  tir = (l) => l[ri(l.length)],
  mel = (l) => l.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const ORD = (a, b) => T.TYPES.find((t) => t.includes(a) && t.includes(b));

/* un chemin au hasard, du haut vers le bas, qui ne se croise pas */
function chemin(dep, arr, pris, detour) {
  for (let q = 0; q < 60; q++) {
    const l = [],
      vu = new Set(pris);
    let i = dep,
      e = "h",
      ok = !1;
    if (vu.has(i)) return null;
    while (l.length < 24) {
      vu.add(i);
      const c = i % C,
        li = Math.floor(i / C);
      if (li === R - 1 && c === arr && "b" !== e && r() < 0.85) {
        l.push([i, e, "b"]);
        ok = !0;
        break;
      }
      const P = ["b", "b", "g", "d", ...(r() < detour * 0.35 ? ["h"] : [])].filter((s) => {
        if (s === e || ("b" === s && li === R - 1)) return !1;
        const j = T.voisin(i, s);
        return j >= 0 && !vu.has(j);
      });
      if (!P.length) break;
      let s = tir(P);
      const vers = arr < c ? "g" : arr > c ? "d" : "";
      if (r() > detour && P.includes(vers || "b")) s = li >= R - 2 && vers && P.includes(vers) ? vers : r() < 0.5 && vers ? vers : P.includes("b") ? "b" : s;
      l.push([i, e, s]);
      i = T.voisin(i, s);
      e = OPP[s];
    }
    if (ok) return l;
  }
  return null;
}
/* v = nombre de tuyaux à poser, f = poissons, p = perles, k = courants, sol = nombre de solutions permis */
function essai({ v, f, chacun = 0, p = 0, k = 0, det = 0.5, sol = 1, o = [2, 5], virages = 0 }) {
  const cols = { 1: [[1], [2], [3]], 2: [[0, 2], [0, 3], [0, 4], [1, 3], [1, 4], [2, 4]], 3: [[0, 2, 4]] }[f];
  const dep = tir(cols),
    arr = f > 1 && r() < 0.35 && f < 3 ? mel(tir(cols)) : tir(cols),
    pris = new Set(),
    L = [];
  for (let a = 0; a < f; a++) {
    const autres = dep.filter((x, b) => b > a);
    const l = chemin(dep[a], arr[a], new Set([...pris, ...autres]), det);
    if (!l) return null;
    l.forEach((x) => pris.add(x[0]));
    L.push(l);
  }
  const n = { f: dep.map((d, a) => [d, arr[a]]) };
  const cour = new Set();
  if (k) {
    const rubans = [];
    L.forEach((l) => {
      for (let a = 1; a < l.length - 2; a++)
        for (const len of [3, 2]) {
          const s = l.slice(a, a + len),
            d = s[0][2];
          if (s.length < len || a + len >= l.length || !"gd".includes(d) || s[0][1] !== "h") continue;
          if (!s.slice(0, -1).every((x) => x[2] === d) || s.at(-1)[2] === "h") continue;
          rubans.push([s[0][0], len, d, s.map((x) => x[0])]);
        }
    });
    const ch = [];
    /* jamais de tirage dans un tri : le nombre de comparaisons change d'un navigateur à l'autre, et le niveau avec */
    mel(rubans).sort((a, b) => b[1] - a[1]).forEach((x) => ch.length < k && !x[3].some((i) => cour.has(i)) && (ch.push(x), x[3].forEach((i) => cour.add(i))));
    if (ch.length < k) return null;
    n.k = ch.map((x) => x.slice(0, 3));
  }
  const cases = L.flat().filter((x) => !cour.has(x[0]));
  const libres = mel(cases.filter((x) => 1)).sort((a, b) => (Math.floor(a[0] / C) === 0 ? 1 : 0) - (Math.floor(b[0] / C) === 0 ? 1 : 0));
  if (libres.length < v) return null;
  /* trous groupés : plus lisible qu'éparpillés */
  const trous = new Set();
  let t0 = libres[0];
  while (trous.size < v) {
    const l = L.find((x) => x.includes(t0)),
      q = l.indexOf(t0);
    for (let a = q; a < l.length && trous.size < v && a - q < 2 + ri(4); a++) cour.has(l[a][0]) || trous.add(l[a][0]);
    t0 = tir(libres);
  }
  if (chacun && !L.every((l) => l.some((x) => trous.has(x[0])))) return null; // chaque poisson attend un tuyau
  const ecr = (F) => L.flat().filter(F).sort((a, b) => a[0] - b[0]).map(([i, a, b]) => i + ORD(a, b)).join(" ");
  n.x = ecr((x) => !cour.has(x[0]) && !trous.has(x[0]));
  n.s = ecr((x) => trous.has(x[0]));
  const types = new Set(n.s.split(" ").map((x) => x.slice(-2)));
  if (types.size > 5 || types.size < Math.min(virages, v)) return null;
  if (p) {
    n.p = mel([...trous]).slice(0, p).sort((a, b) => a - b);
    if (n.p.length < p) return null;
  }
  const vides = mel([...Array(C * R).keys()].filter((i) => !pris.has(i)));
  n.o = vides.slice(0, Math.min(vides.length, o[0] + ri(o[1] - o[0] + 1))).sort((a, b) => a - b);
  /* une perle doit compter : sans elle, il doit exister un autre chemin, ou le niveau reste simple */
  const N = T.lire(n),
    S = T.solutions(N, 12, 1);
  if (!S.n || S.n > sol) return null;
  return { n, essais: S.essais, S: S.n };
}
return essai;
};
const PLAN = (a) => {
  // a = numéro du niveau (1 à 60)
  if (a === 1) return { fixe: { f: [[2, 2]], x: "2hb 7hb 12hb 22hb 27hb", s: "17hb", o: [5, 24] } };
  if (a === 2) return { fixe: { f: [[1, 2]], x: "1hb 6hb 17hb 22hb 27hb", s: "11hd 12gb", o: [8, 20, 24] } };
  if (a === 3) return { v: 3, f: 1, virages: 2, det: 0.4 };
  /* 4 à 6 : le premier niveau à deux poissons ; chacun a au moins un tuyau à poser */
  if (a === 4) return { fixe: { f: [[1, 1], [3, 3]], x: "1hb 6hb 11hb 21hb 26hb 3hd 4gb 9hb 14hg 13db 18hb 28hb", s: "16hb 23hb", o: [8, 15, 19] } };
  if (a === 5) return { fixe: { f: [[1, 2], [4, 4]], x: "1hb 4hb 6hb 9hb 11hg 16gd 17gb 19hb 22hb 24hb 27hb 29hb", s: "10db 14hb 15hd", o: [2, 3, 5, 8] } };
  if (a === 6) return { fixe: { f: [[0, 0], [4, 2]], x: "0hb 2db 3gd 4hg 5hb 7hb 12hb 15hb 17hb 20hb 22hd 25hb", s: "10hb 23gb 27db 28hg", o: [14, 26, 29] } };
  if (a <= 10) return { v: 4 + (a > 8), f: 2, virages: 3, det: 0.45 };
  if (a === 11) return { fixe: { f: [[2, 2]], x: "2hb 7hb 12hd 18hg 17db 22hb 27hb", s: "13gb", p: [13], o: [20, 9] } };
  if (a <= 14) return { v: 4, f: 1 + (a > 12), p: 1, virages: 2, det: 0.55, sol: 2 };
  if (a <= 20) return { v: 5 + (a > 17), f: 2, p: 1 + (a > 16), virages: 3, det: 0.55, sol: 2 };
  if (a === 21) return { fixe: { f: [[1, 3]], x: "1hb 6hb 23hb 28hb", s: "18hb", k: [[11, 3, "d"]], o: [20, 9] } };
  if (a <= 24) return { v: 4, f: 1 + (a > 22), k: 1, virages: 2, det: 0.5, sol: 2 };
  if (a <= 30) return { v: 5 + (a > 27), f: 2, k: 1, virages: 3, det: 0.55, sol: 2 };
  if (a <= 40) return { v: 6 + (a > 36), f: 2 + (a % 3 === 0), k: a % 2, p: a % 2 ? 1 : 3, virages: 3, det: 0.55, sol: 2 };
  if (a <= 50) return { v: 7 + (a > 45), f: 2 + (a % 2), k: a % 3 ? 1 : 0, p: 2, virages: 4, det: 0.6, sol: 2 };
  return { v: 8 + (a > 54) + (a > 57), f: 2 + (a % 2), k: 1 + (a > 55 && !(a % 2) ? 1 : 0), p: 2 + (a > 54), virages: 4, det: 0.6, sol: 2 };
};
/* tirage repris d'un nombre de départ (mulberry32) */
const hasard = (g) => () => {
  g = (g + 0x6d2b79f5) | 0;
  let t = Math.imul(g ^ (g >>> 15), 1 | g);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/* après 60 : des vagues de 10, douces au début et plus longues à la fin, jamais plus dures que les niveaux 50 à 60 */
const VAGUE = [32, 36, 41, 45, 47, 51, 34, 53, 56, 60];
/* contrôle complet : la solution gardée (celle des indices) mène chaque poisson à son bassin, ramasse toutes les perles,
   n'a pas de tuyau inutile ni deux choses sur une case. Rend la liste des problèmes. */
function controle(n) {
  const N = T.lire(n),
    tous = { ...N.fixes, ...N.sol },
    tr = T.trajets(N, tous),
    vus = new Set(tr.flatMap((t) => t.l.map((x) => x[0]))),
    ch = [...N.obst, ...Object.keys(N.cour).map(Number), ...Object.keys(tous).map(Number)];
  return [!tr.every((t) => t.ok) && "chemin", T.trajets(N, N.fixes).some((t) => t.ok) && "poisson sans tuyau à poser", !N.perles.every((p) => vus.has(p)) && "perle", new Set(ch).size !== ch.length && "case double", Object.keys(tous).some((i) => !vus.has(+i)) && "tuyau inutile"].filter(Boolean);
}
const memo = {};
/* niveau n (à partir de 0, donc 60 = le 61e) */
function creer(n) {
  if (memo[n]) return memo[n];
  const essai = fabrique(hasard(Math.imul(n + 1, 2654435761))),
    a = VAGUE[n % 10],
    P = { chacun: 1, ...PLAN(a) },
    L = [];
  for (let q = 0; q < 4000 && L.length < 5; q++) {
    const e = essai(P);
    e && !controle(e.n).length && L.push(e);
  }
  L.sort((x, y) => x.essais - y.essais);
  return (memo[n] = L.length ? L[Math.min(L.length - 1, Math.floor(((n % 10) / 9) * L.length))].n : null);
}
const G_ = { fabrique, PLAN, creer, controle };
"undefined" != typeof window ? (window.TuyauxGen = G_) : (globalThis.TuyauxGen = G_);
})();
