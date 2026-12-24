// Bons voisins : création des niveaux (VoisinsGen). Même code pour scripts/niveaux-voisins.js (niveaux 1 à 60, écrits dans
// niveaux.js) et pour l'app, qui crée elle-même les niveaux après 60, à l'infini. Un numéro donne toujours le même niveau,
// sur tous les appareils : tout part du numéro, rien ne dépend de l'heure ni de la vitesse. Changer ce fichier change ces niveaux.
const VoisinsGen = (() => {
  const G = globalThis.VoisinsRegles || VoisinsRegles;
  /* outils : r = tirage entre 0 et 1 */
  const fabrique = (r) => {
    const ri = (n) => Math.floor(r() * n),
      mel = (l) => l.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    /* part des parties où quelqu'un qui suit seulement les cases vertes, dans n'importe quel ordre, réussit du premier coup :
       plus elle est haute, plus le niveau est facile */
    function facile(N, nb = 60) {
      let ok = 0;
      for (let e = 0; e < nb; e++) {
        const pos = G.depart(N);
        let reste = mel(pos.map((_, i) => i).filter((i) => pos[i] < 0));
        while (reste.length) {
          let i = -1,
            L = [];
          for (const j of reste) if ((L = N.p[j].k === "T" ? [] : G.bonnes(N, pos, j)).length) { i = j; break; }
          if (i < 0) {
            /* personne n'a de case verte : la tortue, sinon le premier, n'importe où */
            i = reste.find((j) => N.p[j].k === "T") ?? reste[0];
            const g = G.carte(N, pos);
            L = g.map((_, q) => q).filter((q) => G.tient(N, g, i, q));
            if (!L.length) break;
          }
          pos[i] = L[ri(L.length)];
          reste = reste.filter((j) => j !== i);
        }
        !reste.length && G.gagne(N, pos) && ok++;
      }
      return ok / nb;
    }
    /* un essai : on installe tout le monde au hasard, puis on lit ce que chacun peut aimer là où il est.
       c × l cases ; k poissons à placer, fx installés, d décors posés, T tortue, m décors à placer, W envies permises,
       n « pas à côté de », f facilité voulue, s solutions au plus, w envie obligatoire,
       max = calcul au plus, nb = parties d'essai (moins dans l'app, pour aller vite) */
    function essai({ c, l, k, fx = 0, d = 4, T = 0, m = 0, W, n = 0, f = [0, 1], s = 1e9, w = "", max = 4e4, nb: parties = 60 }) {
      const g = Array(c * l).fill(""),
        libre = () => mel(g.map((x, i) => (x === "" ? i : -1)).filter((i) => i >= 0)),
        P = [];
      let tq = -1;
      if (T) {
        tq = mel(g.map((_, i) => i).filter((i) => i % c < c - 1))[0];
        g[tq] = g[tq + 1] = "T";
      }
      const gen = mel([...G.DEC]),
        mob = gen.slice(0, m),
        fixes = gen.slice(m);
      mob.forEach((x) => (g[libre()[0]] = x.toUpperCase()));
      for (let i = 0; i < d; i++) g[libre()[0]] = i < fixes.length ? fixes[i] : fixes[ri(fixes.length)];
      const Li = libre();
      if (Li.length < k + fx) return null;
      Li.slice(0, fx).forEach((q, i) => (g[q] = "FG"[i]));
      const pf = Li.slice(fx, fx + k);
      pf.forEach((q, i) => (g[q] = i));
      const animal = (x) => typeof x === "number" || x === "F" || x === "G" || x === "T",
        voi = (q) => [q % c ? q - 1 : -1, q % c < c - 1 ? q + 1 : -1, q - c, q + c < c * l ? q + c : -1].filter((j) => j >= 0).map((j) => g[j]).filter((x) => x !== "");
      const nb = {};
      let doit = w;
      for (const q of pf) {
        const V = [...new Set(voi(q))],
          A = V.filter(animal).length,
          vrai = new Set(V.map((x) => (typeof x === "string" && !"FG".includes(x) ? x.toLowerCase() : "")));
        A || vrai.add("x");
        A > 1 && vrai.add("m");
        q < c && vrai.add("h");
        q >= c * (l - 1) && vrai.add("b");
        const L = [...W].filter((x) => vrai.has(x) && (nb[x] || 0) < 2);
        if (!L.length) return null;
        let e = L[ri(L.length)];
        if (doit && L.includes(doit)) e = doit;
        /* une envie que rien d'autre ne comble passe d'abord : le décor à placer, la tortue */
        else if (r() < 0.55) e = L.find((x) => mob.includes(x) && !nb[x]) || L.find((x) => x === "t" && !nb[x]) || e;
        e === doit && (doit = "");
        nb[e] = (nb[e] || 0) + 1;
        P.push({ e, no: "", V });
      }
      if (doit || mob.some((x) => !nb[x])) return null;
      const ecrit = () => `${c}x${l}|${g.map((x) => (x === "" || typeof x === "number" || /[TACRS]/.test(x) ? "." : x)).join("")}|${[...P.map((p) => p.e + (p.no === "" ? "" : "-" + p.no)), ...(T ? ["T"] : []), ...mob.map((x) => x.toUpperCase())].join(",")}`;
      /* « pas à côté de » : seulement s'il enlève des solutions */
      let N = G.lire(ecrit()),
        sol = G.solutions(N, null, { max });
      if (sol < 1) return null;
      const cibles = [...P.keys(), ..."FG".slice(0, fx), ...fixes];
      for (let q = 0, z = 0; q < n * 8 && z < n; q++) {
        const i = ri(k),
          p = P[i],
          x = cibles[ri(cibles.length)];
        if (p.no !== "" || x === i || x === p.e || p.e === "x" || p.V.includes(x)) continue;
        if (typeof x === "number" && P[x].e === "x") continue;
        p.no = x;
        const M = G.lire(ecrit()),
          t = G.solutions(M, null, { max });
        if (t < 1 || t > sol * 0.85) {
          p.no = "";
          continue;
        }
        (N = M), (sol = t), z++;
      }
      if (sol > s || (n && !P.some((p) => p.no !== ""))) return null;
      const p = facile(N, parties);
      return p < f[0] || p > f[1] ? null : { n: ecrit(), s: sol, p };
    }
    return { essai, facile };
  };
  /* tirage repris d'un nombre de départ (mulberry32) */
  const hasard = (g) => () => {
    g = (g + 0x6d2b79f5) | 0;
    let t = Math.imul(g ^ (g >>> 15), 1 | g);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const TOUT = "acrstxhbm",
    SANS = "acrsxhbm"; // sans la tortue
  /* après 60 : des vagues de 10, douces au début, avec une pause au 7e, et plus longues à la fin ; jamais plus dures que les
     niveaux 50 à 60 */
  const VAGUE = [
    { c: 4, l: 3, k: 3, fx: 1, d: 4, W: SANS, n: 1, f: [0.35, 1] },
    { c: 4, l: 3, k: 3, d: 3, T: 1, W: TOUT, n: 1, f: [0.25, 0.9] },
    { c: 4, l: 4, k: 4, fx: 1, d: 4, m: 1, W: SANS, n: 1, f: [0.15, 0.7] },
    { c: 4, l: 4, k: 4, fx: 1, d: 4, T: 1, W: TOUT, n: 1, f: [0.1, 0.6] },
    { c: 4, l: 4, k: 5, d: 5, W: SANS, n: 2, f: [0.08, 0.5] },
    { c: 4, l: 4, k: 4, fx: 1, d: 3, T: 1, m: 1, W: TOUT, n: 1, f: [0.05, 0.4] },
    { c: 3, l: 3, k: 3, fx: 1, d: 3, W: SANS, n: 1, f: [0.25, 1] },
    { c: 4, l: 4, k: 5, fx: 1, d: 4, m: 1, W: SANS, n: 2, f: [0.03, 0.3] },
    { c: 4, l: 4, k: 5, fx: 1, d: 4, T: 1, W: TOUT, n: 2, f: [0.03, 0.3] },
    { c: 4, l: 4, k: 4, fx: 2, d: 3, T: 1, m: 1, W: TOUT, n: 2, f: [0.02, 0.25] },
  ];
  const memo = {},
    cours = {};
  /* un essai à la fois : on peut s'arrêter entre deux pour ne pas figer l'écran */
  function* etapes(n) {
    const { essai } = fabrique(hasard(Math.imul(n + 7, 2654435761)));
    for (let q = 0; q < 5000; q++) {
      const e = essai({ ...VAGUE[n % 10], max: 6000, nb: 30 });
      if (e) return e.n;
      yield;
    }
    return null;
  }
  /* niveau n (à partir de 0, donc 60 = le 61e), tout de suite */
  function creer(n) {
    if (n in memo) return memo[n];
    const g = cours[n] || etapes(n);
    let x;
    do x = g.next();
    while (!x.done);
    delete cours[n];
    return (memo[n] = x.value);
  }
  /* pareil, en arrière-plan : le niveau est prêt quand le joueur y arrive */
  function preparer(n) {
    if (n in memo || cours[n]) return;
    const g = (cours[n] = etapes(n)),
      pas = () => {
        if (cours[n] !== g) return;
        const x = g.next();
        x.done ? ((memo[n] = x.value), delete cours[n]) : setTimeout(pas, 24);
      };
    setTimeout(pas, 900);
  }
  return { fabrique, creer, preparer, VAGUE, TOUT, SANS };
})();
if (typeof globalThis !== "undefined") globalThis.VoisinsGen = VoisinsGen;
