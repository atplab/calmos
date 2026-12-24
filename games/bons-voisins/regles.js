// Bons voisins : règles et solveur (VoisinsRegles), sans écran. Utilisé par jeu.js, generateur.js et scripts/niveaux-voisins.js.
// Un niveau est une chaîne « 4x3|cases|pièces ». Cases, de gauche à droite puis de haut en bas : « . » vide, a algue, c corail,
// r rocher, s coquillage (décors déjà posés), F et G : poissons déjà installés, sans envie.
// Pièces à placer, séparées par « , » : un poisson = son envie (a c r s : ce décor à côté ; t : la tortue à côté ; x : tout seul ;
// m : avec deux amis ; h : tout en haut ; b : tout au fond), puis au besoin « - » et ce qu'il ne veut pas à côté (un décor, F, G
// ou le numéro d'une pièce) ; T = la tortue, sur deux cases côte à côte ; A C R S = un décor à placer.
// « @8 » à la fin : pièce déjà posée sur la case 8, qu'on ne bouge pas. À côté = en haut, en bas, à gauche ou à droite.
// Un ami = un poisson ou la tortue. Gagné : tout est placé et chacun est content.
const VoisinsRegles = (() => {
  const DEC = "acrs";
  const lire = (s) => {
    const [d, g, p] = s.split("|"),
      [c, r] = d.split("x").map(Number),
      N = { c, r, sol: [...g].map((x) => (x === "." ? "" : x)) };
    N.p = p.split(",").map((x) => {
      const m = x.match(/^([a-zA-Z])(?:-(\w))?(?:@(\d+))?$/),
        k = m[1];
      return {
        k: k === "T" ? "T" : DEC.toUpperCase().includes(k) ? "d" : "f", // tortue, décor, poisson
        w: k === "T" ? "" : k.toLowerCase(), // l'envie, ou le décor
        no: m[2] === undefined ? "" : /\d/.test(m[2]) ? +m[2] : m[2],
        fixe: m[3] === undefined ? -1 : +m[3],
      };
    });
    /* cases voisines, calculées une fois */
    N.v = N.sol.map((_, i) => [i % c ? i - 1 : -1, i % c < c - 1 ? i + 1 : -1, i - c, i + c < c * r ? i + c : -1].filter((j) => j >= 0));
    return N;
  };
  const depart = (N) => N.p.map((p) => p.fixe);
  /* cases couvertes par la pièce i posée en q */
  const cases = (N, i, q) => (q < 0 ? [] : N.p[i].k === "T" ? [q, q + 1] : [q]);
  /* ce qu'il y a sur chaque case : « » , lettre d'un décor ou d'un installé, ou numéro d'une pièce */
  const carte = (N, pos) => {
    const g = N.sol.slice();
    pos.forEach((q, i) => cases(N, i, q).forEach((x) => (g[x] = i)));
    return g;
  };
  const tient = (N, g, i, q) => q >= 0 && q < g.length && (N.p[i].k !== "T" || q % N.c < N.c - 1) && cases(N, i, q).every((x) => g[x] === "" || g[x] === i);
  /* les voisins d'une pièce : ce qu'elle touche, chacun une fois */
  const autour = (N, g, i, q) => {
    const S = new Set();
    cases(N, i, q).forEach((x) => N.v[x].forEach((j) => g[j] !== "" && g[j] !== i && S.add(g[j])));
    return S;
  };
  const genre = (N, x) => (typeof x === "number" ? (N.p[x].k === "d" ? N.p[x].w : N.p[x].k) : x === "F" || x === "G" ? "f" : x);
  /* l'envie de la pièce i posée en q est-elle comblée ? */
  const content = (N, g, i, q) => {
    const p = N.p[i];
    if (q < 0) return !1;
    if (p.k !== "f") return !0;
    let amis = 0,
      ok = p.w === "h" ? q < N.c : p.w === "b" ? q >= N.c * (N.r - 1) : !1;
    for (const x of autour(N, g, i, q)) {
      const k = genre(N, x);
      if (p.no !== "" && (x === p.no || k === p.no)) return !1;
      k === "f" || k === "T" ? amis++ : 0;
      if (p.w === "t" ? k === "T" : k === p.w) ok = !0;
    }
    return p.w === "x" ? !amis : p.w === "m" ? amis > 1 : ok;
  };
  const gagne = (N, pos) => {
    const g = carte(N, pos);
    return pos.every((q, i) => content(N, g, i, q));
  };
  /* parcourt les solutions qui gardent les pièces déjà posées dans « garde » ; voir(pos) renvoie vrai pour arrêter.
     max = essais au plus. Renvoie le nombre de solutions vues, ou -1 si on s'est arrêté avant la fin */
  function solutions(N, voir, { garde = null, max = 3e5 } = {}) {
    const pos = N.p.map((p, i) => (p.fixe >= 0 ? p.fixe : garde ? garde[i] : -1)),
      g = carte(N, pos),
      mob = new Set(N.p.filter((p) => p.k === "d").map((p) => p.w));
    /* d'abord les envies vérifiables tout de suite, la tortue, puis le reste */
    const sur = (i) => N.p[i].k === "f" && !(N.p[i].w === "t" || N.p[i].w === "m" || mob.has(N.p[i].w)),
      ordre = pos.map((_, i) => i).filter((i) => pos[i] < 0),
      o = [...ordre.filter((i) => N.p[i].k === "T"), ...ordre.filter((i) => N.p[i].k !== "T" && sur(i)), ...ordre.filter((i) => N.p[i].k !== "T" && !sur(i))];
    let nb = 0,
      essais = 0,
      arret = !1;
    /* un poisson « tout seul », ou qui n'aime pas un voisin, ne peut plus devenir content une fois dérangé */
    const derange = (i) => {
      const p = N.p[i];
      if (p.k !== "f" || (p.w !== "x" && p.no === "")) return !1;
      for (const x of autour(N, g, i, pos[i])) {
        const k = genre(N, x);
        if (p.no !== "" && (x === p.no || k === p.no)) return !0;
        if (p.w === "x" && (k === "f" || k === "T")) return !0;
      }
      return !1;
    };
    const va = (n) => {
      if (arret) return;
      if (n === o.length) {
        if (!pos.every((q, i) => content(N, g, i, q))) return;
        nb++;
        voir && voir(pos.slice()) && (arret = !0);
        return;
      }
      const i = o[n];
      for (let q = 0; q < g.length && !arret; q++) {
        if (g[q] !== "" || !tient(N, g, i, q)) continue;
        if (++essais > max) return void (arret = !0);
        pos[i] = q;
        cases(N, i, q).forEach((x) => (g[x] = i));
        if (!(sur(i) && !content(N, g, i, q)) && !pos.some((v, j) => v >= 0 && derange(j))) va(n + 1);
        cases(N, i, q).forEach((x) => (g[x] = ""));
        pos[i] = -1;
      }
    };
    va(0);
    return arret ? -1 : nb;
  }
  const solution = (N, garde) => {
    let s = null;
    solutions(N, (p) => ((s = p), !0), { garde });
    return s;
  };
  /* où poser la pièce i pour que ça plaise : au poisson lui-même, ou, pour un décor et la tortue, à quelqu'un qui boude */
  const bonnes = (N, pos, i) => {
    const P = pos.slice();
    P[i] = -1;
    const g0 = carte(N, P),
      ravis = (g) => P.reduce((n, q, j) => n + (N.p[j].k === "f" && content(N, g, j, q)), 0),
      a = N.p[i].k === "f" ? 0 : ravis(g0),
      L = [];
    for (let q = 0; q < g0.length; q++) {
      if (!tient(N, g0, i, q)) continue;
      P[i] = q;
      const g = carte(N, P);
      (N.p[i].k === "f" ? content(N, g, i, q) : ravis(g) > a) && L.push(q);
      P[i] = -1;
    }
    return L;
  };
  return { DEC, lire, depart, cases, carte, tient, content, gagne, solutions, solution, bonnes, genre, autour };
})();
if (typeof globalThis !== "undefined") globalThis.VoisinsRegles = VoisinsRegles;
