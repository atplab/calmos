// Réunis les familles : règles et solveur (FamillesRegles), sans écran. Utilisé par jeu.js et scripts/niveaux-familles.js.
// Un niveau est une chaîne : les bocaux séparés par « / », chaque poisson de bas en haut par la lettre de sa famille ;
// une majuscule = un poisson caché dans une bulle. Un bocal garde 4 poissons. Les poissons du dessus d'une même famille
// sautent ensemble, sur un poisson de leur famille ou dans un bocal vide. Gagné : chaque famille au complet dans son bocal.
const FamillesRegles = (() => {
  const H = 4;
  const lire = (s) => ({
    b: s.split("/").map((x) => [...x.toLowerCase()].map((c) => c.charCodeAt(0) - 97)),
    cache: s.split("/").map((x) => [...x].map((c) => c !== c.toLowerCase())),
  });
  const plein = (j) => j.length === H && j.every((x) => x === j[0]);
  const gagne = (b) => b.every((j) => !j.length || plein(j));
  /* combien de poissons du dessus sautent ensemble (cache : un poisson caché ne suit pas) */
  const groupe = (j, cache) => {
    let n = 0;
    while (n < j.length && j[j.length - 1 - n] === j[j.length - 1] && !(cache && cache[j.length - 1 - n])) n++;
    return n;
  };
  const permis = (b, d, a) => {
    const x = b[d],
      y = b[a];
    return d !== a && x.length > 0 && !plein(x) && y.length < H && (!y.length || y[y.length - 1] === x[x.length - 1]);
  };
  /* un saut utile : pas d'un bocal d'une seule famille vers un bocal vide */
  const coups = (b, cache) => {
    const L = [];
    let vide = !1;
    for (let d = 0; d < b.length; d++) {
      if (!b[d].length || plein(b[d])) continue;
      vide = !1;
      const pur = groupe(b[d], cache && cache[d]) === b[d].length;
      for (let a = 0; a < b.length; a++) {
        if (!permis(b, d, a)) continue;
        if (!b[a].length) {
          if (pur || vide) continue;
          vide = !0;
        }
        L.push([d, a]);
      }
    }
    return L;
  };
  const jouer = (b, d, a) => {
    const n = Math.min(groupe(b[d]), H - b[a].length),
      c = b.slice();
    c[a] = b[a].concat(b[d].slice(b[d].length - n));
    c[d] = b[d].slice(0, b[d].length - n);
    return c;
  };
  const blocs = (b) => {
    let n = 0;
    for (const j of b) for (let i = 0; i < j.length; i++) if (!i || j[i] !== j[i - 1]) n++;
    return n;
  };
  const cle = (b) => b.map((j) => j.join("")).sort().join("/");
  /* chemin le plus court (poids 1) ou un bon chemin vite trouvé (poids 2) : [[de, vers], …], ou null */
  function resoudre(b0, { poids = 1, max = 4e5 } = {}) {
    const k = new Set(b0.flat()).size,
      F = [],
      vus = new Map(),
      met = (n) => {
        const h = blocs(n.b) - k,
          p = n.g + poids * h;
        (F[p] || (F[p] = [])).push(n);
      };
    met({ b: b0, g: 0 });
    vus.set(cle(b0), 0);
    let q = 0;
    for (let p = 0; p < F.length; p++)
      while (F[p] && F[p].length) {
        const n = F[p].pop();
        if (gagne(n.b)) {
          const L = [];
          for (let x = n; x.c; x = x.de) L.unshift(x.c);
          return Object.assign(L, { vus: q });
        }
        if (n.g > vus.get(cle(n.b))) continue;
        if (++q > max) return null;
        for (const [d, a] of coups(n.b)) {
          const b = jouer(n.b, d, a),
            c = cle(b),
            g = n.g + 1;
          if (vus.has(c) && vus.get(c) <= g) continue;
          vus.set(c, g);
          met({ b, g, c: [d, a], de: n });
          const h = blocs(b) - k;
          g + poids * h < p && (p = g + poids * h);
        }
      }
    return null;
  }
  return { H, lire, plein, gagne, groupe, permis, coups, jouer, resoudre, blocs };
})();
if (typeof globalThis !== "undefined") globalThis.FamillesRegles = FamillesRegles;
