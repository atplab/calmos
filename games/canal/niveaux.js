// Ça coince au canal (id « canal ») : logique du plateau, solveur BFS et génération infinie des niveaux.
// Plateau 6×6, écluse à droite sur la ligne 2. Bateau 0 = Zeni (horizontal, longueur 2).
// Position d'un bateau = x s'il est horizontal, y s'il est vertical. Zeni sorti = x 6 (SORTI).
// Un coup = glisser un bateau d'autant de cases qu'on veut dans son sens ; la sortie de Zeni compte pour un coup.
// Niveau n = fonction pure de n (graine) : même numéro, même niveau, rien n'est stocké.
// Génération par retour arrière : on part du plateau résolu (Zeni sorti), on calcule par BFS inverse la distance
// de chaque état de la composante, puis on prend un état à exactement cible(n) coups : soluble par construction.
// Le seuil du solveur est un nombre d'états (et non un temps) pour que la génération reste identique sur tout appareil.
// Utilisable dans la page (window.CanalNiveaux) et sous Node (scripts/verifier-canal.js).
(function (racine) {
  'use strict';
  const T = 6,
    LIGNE = 2,
    SORTI = 6,
    SEUIL = 12000, // états explorés au maximum par le solveur ; au-delà, le plateau est rejeté
    ESSAIS = 400, // plateaux de départ tirés au maximum par niveau
    MUTATIONS = 400, // retouches par plateau de départ pour atteindre la cible
    PALIER = 120, // retouches sans progrès avant de repartir d'un nouveau plateau
    MAXB = 13; // bateaux au maximum, hors Zeni
  const PUIS = [];
  for (let i = 0, p = 1; i < 17; i++, p *= 8) PUIS.push(p);
  const DETAILS = ['voile', 'lanterne', 'rames'];

  // --- Aléa déterministe ---
  function hacher(a, b) {
    let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b + 0x632be5ab) | 0, 0xc2b2ae35);
    h ^= h >>> 16;
    h = Math.imul(h, 0x7feb352d);
    h ^= h >>> 15;
    h = Math.imul(h, 0x846ca68b);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function alea(graine) {
    let s = graine >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const entier = (r, a, b) => a + Math.floor(r() * (b - a + 1));

  // --- Forme (partie fixe) : F = { n, hz[], fx[] (ligne ou colonne fixe), ln[], roc[36] } ---
  function forme(bateaux, rochers) {
    const n = bateaux.length,
      F = { n, hz: new Uint8Array(n), fx: new Uint8Array(n), ln: new Uint8Array(n), roc: new Uint8Array(36) };
    bateaux.forEach((b, i) => {
      F.hz[i] = b.dir === 'h' ? 1 : 0;
      F.fx[i] = b.dir === 'h' ? b.y : b.x;
      F.ln[i] = b.long;
    });
    rochers.forEach((c) => (F.roc[c.y * T + c.x] = 1));
    return F;
  }
  function cle(pos) {
    let k = 0;
    for (let i = 0; i < pos.length; i++) k += pos[i] * PUIS[i];
    return k;
  }
  function decoder(k, n, pos) {
    for (let i = 0; i < n; i++) {
      const q = Math.floor(k / 8);
      pos[i] = k - q * 8;
      k = q;
    }
  }
  function remplir(F, pos, g) {
    for (let c = 0; c < 36; c++) g[c] = F.roc[c] ? 99 : -1;
    for (let i = 0; i < F.n; i++) {
      const p = pos[i];
      if (p === SORTI) continue;
      for (let j = 0; j < F.ln[i]; j++) g[F.hz[i] ? F.fx[i] * T + p + j : (p + j) * T + F.fx[i]] = i;
    }
  }
  // Appelle f(nouvelleClé, bateau, nouvellePosition) pour chaque coup possible.
  function voisins(F, pos, g, k, f, sansZeni) {
    remplir(F, pos, g);
    for (let i = sansZeni ? 1 : 0; i < F.n; i++) {
      const p = pos[i],
        L = F.ln[i],
        a = F.fx[i],
        P = PUIS[i];
      if (F.hz[i]) {
        const b = a * T;
        if (p === SORTI) {
          for (let x = T - 1; x >= 0 && g[b + x] < 0; x--) if (x <= T - L) f(k + (x - p) * P, i, x);
          continue;
        }
        for (let x = p - 1; x >= 0 && g[b + x] < 0; x--) f(k + (x - p) * P, i, x);
        let e = p + L;
        for (; e < T && g[b + e] < 0; e++) f(k + (e - L + 1 - p) * P, i, e - L + 1);
        if (i === 0 && e === T) f(k + (SORTI - p) * P, i, SORTI);
      } else {
        for (let y = p - 1; y >= 0 && g[y * T + a] < 0; y--) f(k + (y - p) * P, i, y);
        for (let e = p + L; e < T && g[e * T + a] < 0; e++) f(k + (e - L + 1 - p) * P, i, e - L + 1);
      }
    }
  }

  // --- Solveur BFS : solution minimale depuis un niveau (ou {bateaux, rochers}) ---
  // Renvoie { coups, solution:[{b, de, vers}], etats } ; null si insoluble ; { depasse:true, etats } au-delà du seuil.
  function resoudre(niv, seuil) {
    seuil = seuil || SEUIL;
    const F = forme(niv.bateaux, niv.rochers || []),
      n = F.n,
      pos = new Uint8Array(n),
      g = new Int8Array(36);
    niv.bateaux.forEach((b, i) => (pos[i] = b.dir === 'h' ? b.x : b.y));
    const k0 = cle(pos);
    if (pos[0] === SORTI) return { coups: 0, solution: [], etats: 1 };
    const par = new Map([[k0, -1]]),
      mv = new Map(),
      file = [k0];
    let fin = -1;
    for (let h = 0; h < file.length && fin < 0; h++) {
      const k = file[h];
      decoder(k, n, pos);
      voisins(F, pos, g, k, (k2, i, np) => {
        if (fin >= 0 || par.has(k2)) return;
        par.set(k2, k);
        mv.set(k2, i * 8 + np);
        file.push(k2);
        if (i === 0 && np === SORTI) fin = k2;
      });
      if (file.length > seuil) return { depasse: true, etats: file.length };
    }
    if (fin < 0) return null;
    const sol = [];
    for (let k = fin; par.get(k) !== -1; k = par.get(k)) {
      const m = mv.get(k),
        i = m >> 3;
      decoder(par.get(k), n, pos);
      sol.push({ b: i, de: pos[i], vers: m & 7 });
    }
    sol.reverse();
    return { coups: sol.length, solution: sol, etats: file.length };
  }

  // --- Retour arrière : distance au but de chaque état de la composante du plateau résolu ---
  // Table de hachage typée (clés jusqu'à 8^14) réutilisée d'un plateau à l'autre : bien plus rapide qu'une Map.
  const CAP = 1 << 16,
    MASQ = CAP - 1,
    HK = new Float64Array(CAP),
    HV = new Int32Array(CAP),
    FK = new Float64Array(SEUIL + 64),
    FD = new Uint8Array(SEUIL + 64);
  const place = (k) => (Math.imul((k >>> 0) ^ Math.imul(Math.floor(k / 4294967296), 0x9e3779b1), 0x85ebca6b) >>> 16) & MASQ;
  function chercher(k) {
    for (let h = place(k); ; h = (h + 1) & MASQ) {
      if (HK[h] === k) return HV[h];
      if (HK[h] < 0) return -1;
    }
  }
  function explorer(F, depart) {
    const n = F.n,
      pos = new Uint8Array(n),
      g = new Int8Array(36);
    HK.fill(-1);
    let nf = 0,
      d = 0,
      trop = false;
    const ajout = (k) => {
      let h = place(k);
      while (HK[h] >= 0) {
        if (HK[h] === k) return;
        h = (h + 1) & MASQ;
      }
      if (nf >= SEUIL) return void (trop = true);
      HK[h] = k;
      HV[h] = nf;
      FK[nf] = k;
      FD[nf++] = d;
    };
    ajout(cle(depart));
    // 1) tous les états résolus (Zeni sorti, les autres bateaux bougent librement)
    for (let h = 0; h < nf && !trop; h++) {
      decoder(FK[h], n, pos);
      voisins(F, pos, g, FK[h], ajout, true);
    }
    // 2) BFS inverse multi-source depuis ces états
    for (let h = 0; h < nf && !trop; h++) {
      d = FD[h] + 1;
      decoder(FK[h], n, pos);
      voisins(F, pos, g, FK[h], ajout, false);
    }
    return trop ? null : { n: nf, max: FD[nf - 1] };
  }

  // --- Difficulté : ne baisse jamais avec le numéro ---
  function cible(n) {
    n = Math.max(1, Math.floor(n));
    if (n <= 5) return 2 + Math.floor((n - 1) / 2); // 2, 2, 3, 3, 4
    if (n <= 20) return 4 + Math.floor((4 * (n - 5)) / 15); // 4 au niveau 5, 8 au niveau 20
    return Math.min(30, 8 + Math.floor(23 * (1 - Math.exp(-(n - 20) / 140)))); // puis lente montée vers 30
  }
  function bornesBateaux(c) {
    const lo = Math.min(10, 3 + Math.floor(c / 3));
    return [lo, Math.min(MAXB, lo + 2)];
  }

  // --- Tirage d'un plateau résolu (Zeni sorti) ---
  function libre(occ, b) {
    for (let j = 0; j < b.long; j++) if (occ[b.dir === 'h' ? b.y * T + b.x + j : (b.y + j) * T + b.x]) return false;
    return true;
  }
  function marquer(occ, b, v) {
    for (let j = 0; j < b.long; j++) occ[b.dir === 'h' ? b.y * T + b.x + j : (b.y + j) * T + b.x] = v;
  }
  function occupation(cfg) {
    const occ = new Uint8Array(36);
    cfg.rochers.forEach((c) => (occ[c.y * T + c.x] = 1));
    cfg.bateaux.forEach((b) => marquer(occ, b, 1));
    return occ;
  }
  function tirerBateau(r, occ) {
    for (let t = 0; t < 40; t++) {
      const long = r() < 0.3 ? 3 : 2,
        h = r() < 0.5;
      const b = h
        ? { dir: 'h', long, x: entier(r, 0, T - long), y: [0, 1, 3, 4, 5][entier(r, 0, 4)] }
        : { dir: 'v', long, x: entier(r, 0, T - 1), y: entier(r, 0, T - long) };
      if (libre(occ, b)) return b;
    }
    return null;
  }
  function tirerRocher(r, occ) {
    for (let t = 0; t < 40; t++) {
      const c = { x: entier(r, 0, T - 1), y: [0, 1, 3, 4, 5][entier(r, 0, 4)] };
      if (!occ[c.y * T + c.x]) return c;
    }
    return null;
  }
  function tirerPlateau(r, c) {
    const [lo, hi] = bornesBateaux(c),
      cfg = { bateaux: [], rochers: [] },
      nr = c < 6 ? 0 : c < 14 ? entier(r, 0, 1) : entier(r, 0, 2);
    let occ = occupation(cfg);
    for (let i = 0; i < nr; i++) {
      const k = tirerRocher(r, occ);
      if (k) cfg.rochers.push(k), (occ[k.y * T + k.x] = 1);
    }
    const nb = entier(r, lo, hi);
    for (let i = 0; i < nb; i++) {
      const b = tirerBateau(r, occ);
      if (b) cfg.bateaux.push(b), marquer(occ, b, 1);
    }
    return cfg;
  }
  function muter(r, cfg, c) {
    const [lo] = bornesBateaux(c),
      m = { bateaux: cfg.bateaux.slice(), rochers: cfg.rochers.slice() },
      u = r(),
      nb = m.bateaux.length;
    if (u < 0.35 && nb > Math.max(2, lo - 2)) m.bateaux.splice(entier(r, 0, nb - 1), 1);
    else if (u < 0.85 && nb > 0) {
      m.bateaux.splice(entier(r, 0, nb - 1), 1);
      const b = tirerBateau(r, occupation(m));
      if (b) m.bateaux.push(b);
    } else if (u < 0.93 && nb < MAXB) {
      const b = tirerBateau(r, occupation(m));
      if (b) m.bateaux.push(b);
    } else if (c >= 6) {
      if (m.rochers.length && r() < 0.5) m.rochers.splice(entier(r, 0, m.rochers.length - 1), 1);
      else if (m.rochers.length < 3) {
        const k = tirerRocher(r, occupation(m));
        if (k) m.rochers.push(k);
      }
    }
    return m;
  }
  function evaluer(cfg) {
    const bateaux = [{ dir: 'h', long: 2, x: SORTI, y: LIGNE }].concat(cfg.bateaux),
      F = forme(bateaux, cfg.rochers),
      pos = new Uint8Array(bateaux.length);
    bateaux.forEach((b, i) => (pos[i] = b.dir === 'h' ? b.x : b.y));
    const e = explorer(F, pos);
    return e && { cfg, F, e, bateaux, depart: pos };
  }

  // --- Niveau n ---
  const CACHE = new Map();
  function niveau(n) {
    n = Math.max(1, Math.floor(n));
    if (CACHE.has(n)) return CACHE.get(n);
    const c = cible(n);
    let ok = null,
      essais = 0,
      evals = 0;
    for (let a = 0; a < ESSAIS && !ok; a++) {
      essais++;
      const r = alea(hacher(n, a));
      let cur = evaluer(tirerPlateau(r, c));
      evals++;
      for (let m = 0, sans = 0; m < MUTATIONS && sans < PALIER && (!cur || cur.e.max < c); m++, sans++) {
        const nv = evaluer(muter(r, cur ? cur.cfg : tirerPlateau(r, c), c));
        evals++;
        if (nv && (!cur || nv.e.max >= cur.e.max)) {
          if (!cur || nv.e.max > cur.e.max) sans = 0;
          cur = nv;
        }
      }
      if (cur && cur.e.max >= c) ok = { cur, r };
    }
    if (!ok) throw new Error('Canal : niveau ' + n + ' introuvable');
    const { cur, r } = ok,
      { F, bateaux } = cur,
      e = explorer(F, cur.depart),
      couche = [];
    for (let h = 0; h < e.n; h++) if (FD[h] === c) couche.push(FK[h]);
    const k0 = couche[Math.floor(r() * couche.length)],
      pos = new Uint8Array(F.n),
      g = new Int8Array(36);
    // solution par descente des distances
    const sol = [];
    let cases = 0;
    for (let k = k0, d = c; d > 0; d--) {
      decoder(k, F.n, pos);
      let suiv = -1,
        coup = null;
      voisins(F, pos, g, k, (k2, i, np) => {
        if (suiv < 0 && FD[chercher(k2)] === d - 1) (suiv = k2), (coup = { b: i, de: pos[i], vers: np });
      });
      sol.push(coup);
      cases += Math.abs(coup.vers - coup.de);
      k = suiv;
    }
    decoder(k0, F.n, pos);
    const bat = bateaux.map((b, i) => {
      const o = { dir: b.dir, long: b.long, x: b.dir === 'h' ? pos[i] : b.x, y: b.dir === 'h' ? b.y : pos[i] };
      if (i === 0) o.zeni = true;
      else o.detail = DETAILS[Math.floor(r() * 3)];
      return o;
    });
    const nb = bat.length - 1,
      nr = cur.cfg.rochers.length;
    const niv = {
      numero: n,
      bateaux: bat,
      rochers: cur.cfg.rochers.map((k) => ({ x: k.x, y: k.y })),
      coups: c,
      solution: sol,
      note: {
        coups: c,
        bateaux: nb,
        rochers: nr,
        cases,
        valeur: Math.round((c + nb * 0.4 + nr * 0.3 + cases * 0.1) * 10) / 10,
        palier: c <= 4 ? 'découverte' : c <= 8 ? 'facile' : c <= 15 ? 'moyen' : c <= 24 ? 'difficile' : 'expert',
      },
      gen: { essais, evaluations: evals, etats: e.n, profondeur: e.max },
    };
    if (CACHE.size >= 40) CACHE.delete(CACHE.keys().next().value);
    CACHE.set(n, niv);
    return niv;
  }

  // --- Plateau de jeu (état modifiable, undo illimité) ---
  function plateau(niv) {
    const pl = { niveau: niv, F: forme(niv.bateaux, niv.rochers), g: new Int8Array(36), hist: [] };
    pl.depart = Uint8Array.from(niv.bateaux, (b) => (b.dir === 'h' ? b.x : b.y));
    pl.pos = pl.depart.slice();
    return pl;
  }
  // Plage atteignable du bateau i : { min, max } (max = SORTI pour Zeni si l'écluse est dégagée).
  function limites(pl, i) {
    const F = pl.F,
      p = pl.pos[i],
      L = F.ln[i],
      a = F.fx[i],
      g = pl.g;
    remplir(F, pl.pos, g);
    if (p === SORTI) return { min: SORTI, max: SORTI };
    const cel = F.hz[i] ? (v) => g[a * T + v] : (v) => g[v * T + a];
    let min = p,
      max = p;
    while (min > 0 && cel(min - 1) < 0) min--;
    while (max + L < T && cel(max + L) < 0) max++;
    if (i === 0 && max + L === T) max = SORTI;
    return { min, max };
  }
  function deplacer(pl, i, v) {
    const l = limites(pl, i);
    if (v === pl.pos[i] || v < l.min || v > l.max || (v > T - pl.F.ln[i] && v !== SORTI)) return false;
    pl.hist.push([i, pl.pos[i]]);
    pl.pos[i] = v;
    return true;
  }
  function annuler(pl) {
    const h = pl.hist.pop();
    if (!h) return false;
    pl.pos[h[0]] = h[1];
    return true;
  }
  function recommencer(pl) {
    pl.pos = pl.depart.slice();
    pl.hist = [];
  }
  const gagne = (pl) => pl.pos[0] === SORTI;
  const zeniBloque = (pl) => !gagne(pl) && limites(pl, 0).max === pl.pos[0];
  const coups = (pl) => pl.hist.length;
  // Instantané pour le rendu ou un solveur : { bateaux, rochers } aux positions courantes.
  function etat(pl) {
    return {
      bateaux: pl.niveau.bateaux.map((b, i) =>
        Object.assign({}, b, b.dir === 'h' ? { x: pl.pos[i] } : { y: pl.pos[i] }),
      ),
      rochers: pl.niveau.rochers,
    };
  }

  const API = {
    TAILLE: T,
    LIGNE,
    SORTI,
    SEUIL,
    cible,
    niveau,
    resoudre,
    plateau,
    limites,
    deplacer,
    annuler,
    recommencer,
    gagne,
    zeniBloque,
    coups,
    etat,
    viderCache: () => CACHE.clear(),
  };
  if (typeof module === 'object' && module.exports) module.exports = API;
  else racine.CanalNiveaux = API;
})(this);
