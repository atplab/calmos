// Pose les tuyaux (id « tuyaux ») : règles pures, sans écran ni sauvegarde (window.TuyauxRegles).
// Plateau de 5 colonnes × 6 lignes, cases numérotées i = ligne × 5 + colonne.
// Un tuyau = ses deux ouvertures : h (haut), b (bas), g (gauche), d (droite) → hb, gd, hg, hd, gb, db.
// En bas, un grand bassin commun : un poisson y entre par n'importe quelle colonne. Une case ne sert qu'à un poisson.
// Niveau (niveaux.js) : f = [[colonne de départ, colonne de la solution gardée], …] ; x = tuyaux déjà posés « case + tuyau » ;
//   s = la solution (les tuyaux du plateau du bas, à leur place) ; p = perles ; k = courants [case, longueur, "d" ou "g"] ;
//   o = obstacles (étoile, coquillage…).
// Courant : le poisson qui y entre est poussé jusqu'à sa dernière case, puis passe dans le tuyau posé juste après.
// Aussi lu par scripts/niveaux-tuyaux.js (création et vérification des niveaux).
(() => {
  const C = 5,
    R = 6,
    OPP = { h: "b", b: "h", g: "d", d: "g" },
    PAS = { h: -C, b: C, g: -1, d: 1 },
    TYPES = ["hb", "gd", "hg", "hd", "gb", "db"];
  const voisin = (i, d) => {
    const c = i % C;
    if (("g" === d && !c) || ("d" === d && c === C - 1)) return -1;
    const j = i + PAS[d];
    return j < 0 || j >= C * R ? -1 : j;
  };
  const lireT = (s) => {
    const o = {};
    (s || "").split(" ").forEach((e) => e && (o[parseInt(e, 10)] = e.slice(-2)));
    return o;
  };
  /* niveau prêt à jouer */
  function lire(n) {
    const cour = {};
    (n.k || []).forEach(([i, l, d], q) => {
      for (let a = 0; a < l; a++) cour[i + a * PAS[d]] = { q, d, fin: a === l - 1 };
    });
    const sol = lireT(n.s),
      bac = {};
    Object.values(sol).forEach((t) => (bac[t] = (bac[t] || 0) + 1));
    return { f: n.f, fixes: lireT(n.x), sol, bac, perles: n.p || [], cour, k: n.k || [], obst: n.o || [] };
  }
  const sortie = (t, entree) => (t[0] === entree ? t[1] : t[1] === entree ? t[0] : "");
  /* Les chemins du poisson a avec les tuyaux posés (fixes compris). Un chemin = cases traversées [case, entrée, sortie].
     Après un courant, plusieurs tuyaux peuvent convenir : ok = tous les chemins qui atteignent le grand bassin ; bout = le plus long
     des autres. pris = cases où passe un autre poisson ; gene = le tuyau s'arrête à cause de lui. */
  function chemins(N, tuyaux, a, pris) {
    const ok = [];
    let bout = { l: [], ok: !1 };
    const fin = (l, gene) => l.length > bout.l.length && (bout = { l, ok: !1, gene });
    const va = (i, e, l) => {
      const k = N.cour[i],
        t = tuyaux[i],
        s1 = !k && t && sortie(t, e);
      if (l.some((q) => q[0] === i) || (k ? e === k.d : !s1)) return fin(l); // bord fermé, ou à contre-courant
      if (pris && pris.has(i)) return fin(l, !!l.length && !N.cour[l[l.length - 1][0]]);
      const S = !k ? [s1] : k.fin ? [k.d, "b", "h"].filter((d) => d !== e) : [k.d];
      S.forEach((s) => {
        const m = [...l, [i, e, s]];
        if ("b" === s && i >= C * (R - 1)) return void ok.push({ l: m, ok: !0 });
        const j = voisin(i, s);
        j < 0 ? fin(m) : va(j, OPP[s], m);
      });
    };
    va(N.f[a][0], "h", []);
    return { ok, bout };
  }
  /* Le trajet de chaque poisson, tous ensemble : une case ne sert qu'à un seul. On fait arriver le plus de poissons possible,
     d'abord ceux qui sont déjà partis, avec le plus de perles. */
  function trajets(N, tuyaux, partis = []) {
    const T_ = N.f.map((_, a) => chemins(N, tuyaux, a).ok);
    let mieux = [],
      best = -1;
    const choisit = (a, pris, tr, n) => {
      if (a === N.f.length) return void (n > best && ((best = n), (mieux = tr)));
      T_[a].forEach((t) => {
        if (t.l.some((q) => pris.has(q[0]))) return;
        choisit(a + 1, new Set([...pris, ...t.l.map((q) => q[0])]), [...tr, t], n + 1e6 + (partis[a] ? 1e4 : 0) + 100 * t.l.filter((q) => N.perles.includes(q[0])).length + t.l.length);
      });
      choisit(a + 1, pris, [...tr, null], n);
    };
    choisit(0, new Set(), [], 0);
    const pris = new Set(mieux.flatMap((t) => (t ? t.l.map((q) => q[0]) : [])));
    return mieux.map((t, a) => t || chemins(N, tuyaux, a, pris).bout);
  }
  /* toutes les façons de réussir avec les pièces du bas (max = on s'arrête là) ;
     propre = chacun à la colonne de la solution gardée (le générateur : les niveaux déjà créés ne changent pas) */
  function solutions(N, max = 50, propre = 0) {
    const pose = {},
      bac = { ...N.bac },
      pris = new Set(),
      vues = new Set();
    let essais = 0;
    const poisson = (a) => {
      if (vues.size >= max) return;
      if (a === N.f.length) {
        N.perles.every((p) => pris.has(p)) &&
          vues.add(
            Object.keys(pose)
              .map((i) => i + pose[i])
              .join(" "),
          );
        return;
      }
      va(a, N.f[a][0], "h");
    };
    const suite = (a, i, s) => {
      if ("b" === s && i >= C * (R - 1)) return void ((!propre || i % C === N.f[a][1]) && poisson(a + 1));
      const j = voisin(i, s);
      j >= 0 && va(a, j, OPP[s]);
    };
    const va = (a, i, e) => {
      if (++essais > 4e5 || vues.size >= max || pris.has(i) || N.obst.includes(i)) return;
      const k = N.cour[i];
      pris.add(i);
      if (k) {
        if (e !== k.d) k.fin ? ["b", k.d, "h"].forEach((s) => s !== e && suite(a, i, s)) : suite(a, i, k.d);
      } else if (N.fixes[i]) {
        const s = sortie(N.fixes[i], e);
        s && suite(a, i, s);
      } else
        for (const t of TYPES) {
          const s = bac[t] && sortie(t, e);
          if (!s) continue;
          bac[t]--;
          pose[i] = t;
          suite(a, i, s);
          delete pose[i];
          bac[t]++;
        }
      pris.delete(i);
    };
    poisson(0);
    return { n: vues.size, l: [...vues], essais };
  }
  const R_ = { C, R, TYPES, OPP, lire, lireT, trajets, solutions, voisin };
  "undefined" != typeof window ? (window.TuyauxRegles = R_) : (globalThis.TuyauxRegles = R_);
})();
