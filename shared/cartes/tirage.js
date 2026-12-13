/* Cartes à collectionner, étape 1 : tirage des bouteilles. Les cartes sont tirées À LA RÉCEPTION (hasard
   cryptographique), gardées dans la bouteille jusqu'à son ouverture. Filet de sécurité local : après REGLES.filet
   bouteilles sans carte nouvelle, la suivante en apporte une (la moins rare qui manque, jusqu'à la rareté garantie
   de la bouteille, au moins peu commune). « Nouvelle » = ni possédée, ni déjà dans une bouteille fermée.
   État (clé ct:e, synchronisée à l'étape 2) : { v, q: compteur d'ids, f: bouteilles sans nouveauté,
   b: [{ i, c: couleur, s: source, t: date, k: [ids des cartes] }], n: { idCarte: exemplaires } }.
   CTT = fonctions pures (aussi pour Node / la simulation) ; CT = version de l'appli, sauvegardée avec st. */
(function (G) {
  const D = G.CTD || (typeof require !== "undefined" ? require("./donnees.js") : null);
  const { BOUT, ORDRE, GRILLE_JEU, POIDS, REGLES, KIOSQUE, SURPLUS, COLL, CARTES } = D;

  function alea() {
    const a = new Uint32Array(1);
    G.crypto.getRandomValues(a);
    return a[0] / 4294967296;
  }
  const jourDe = (t) => new Date(t).toLocaleDateString("sv");
  // Tirage pondéré : poids = tableau ou objet ; renvoie l'index ou la clé.
  function pondere(poids, rng) {
    const ks = Object.keys(poids);
    let tot = 0;
    for (const k of ks) tot += poids[k];
    let x = rng() * tot;
    for (const k of ks) if ((x -= poids[k]) < 0) return Array.isArray(poids) ? +k : k;
    return Array.isArray(poids) ? +ks[ks.length - 1] : ks[ks.length - 1];
  }

  const nouvelEtat = () => ({ v: 1, q: 0, f: 0, b: [], n: {} });
  const collActive = (c, jour) => !c.fin || jour <= c.fin;
  // Cartes en jeu ce jour-là, rangées par rareté.
  function parRarete(jour) {
    const t = [[], [], [], [], []];
    for (const c of COLL) if (collActive(c, jour)) for (const id of c.ids) t[CARTES[id].r].push(id);
    return t;
  }
  function enAttente(e) {
    const s = new Set();
    for (const b of e.b) for (const id of b.k) s.add(id);
    return s;
  }
  const couleurJeu = (rng = alea) => pondere(GRILLE_JEU, rng);

  // Tire les cartes d'une bouteille (met à jour e.f). opt : { rng, jour }.
  function tirer(e, couleur, opt = {}) {
    const rng = opt.rng || alea,
      jour = opt.jour || jourDe(Date.now()),
      B = BOUT[couleur],
      T = parRarete(jour),
      vu = enAttente(e);
    const neuve = (id) => !e.n[id] && !vu.has(id);
    const rar = (r) => {
      while (r > 0 && !T[r].length) r--;
      return r;
    };
    const k = [];
    const prendre = (r) => {
      const l = T[rar(r)];
      let id;
      for (let essai = 0; essai < 4; essai++) if (!k.includes((id = l[Math.floor(rng() * l.length)]))) break;
      k.push(id);
    };
    if (B.g >= 0) prendre(B.g);
    while (k.length < B.n) prendre(pondere(POIDS, rng));
    // Filet de sécurité.
    if (!k.some(neuve) && e.f >= REGLES.filet) {
      const plafond = Math.max(1, B.g);
      for (let r = 0; r <= plafond; r++) {
        const m = T[r].filter(neuve);
        if (!m.length) continue;
        const id = m[Math.floor(rng() * m.length)];
        // Remplace une place de même rareté, sinon la place la moins rare (jamais la garantie si elle est plus rare).
        let j = k.findIndex((x) => CARTES[x].r === r);
        if (j < 0) {
          j = 0;
          for (let i = 1; i < k.length; i++) if (CARTES[k[i]].r < CARTES[k[j]].r) j = i;
        }
        k[j] = id;
        break;
      }
    }
    e.f = k.some(neuve) ? 0 : e.f + 1;
    // Rangées de la moins rare à la plus rare (la plus belle à la fin de l'ouverture).
    return k.sort((a, b) => CARTES[a].r - CARTES[b].r);
  }

  // Reçoit une bouteille (cartes tirées tout de suite). Renvoie la bouteille, ou null si 30 sont déjà gardées.
  function recevoir(e, couleur, source, opt = {}) {
    if (!BOUT[couleur] || e.b.length >= REGLES.max) return null;
    const t = opt.t || Date.now();
    const b = { i: ++e.q, c: couleur, s: source || "", t, k: tirer(e, couleur, { rng: opt.rng, jour: opt.jour || jourDe(t) }) };
    e.b.push(b);
    return b;
  }

  // Ouvre une bouteille : ajoute ses cartes (au plus 1 + maxDoublons exemplaires ; le surplus donne des bulles).
  // Renvoie { bouteille, cartes: [{ id, nouveau, n, bulles }], bulles, finies: [ids de collection] }.
  function ouvrir(e, i) {
    const j = e.b.findIndex((b) => b.i === i);
    if (j < 0) return null;
    const b = e.b.splice(j, 1)[0],
      avant = new Set(COLL.filter((c) => c.ids.every((id) => e.n[id])).map((c) => c.id));
    let bulles = 0;
    const cartes = b.k.map((id) => {
      const nouveau = !e.n[id];
      if ((e.n[id] || 0) > REGLES.maxDoublons) {
        bulles += SURPLUS[CARTES[id].r];
        return { id, nouveau, n: e.n[id], bulles: SURPLUS[CARTES[id].r] };
      }
      e.n[id] = (e.n[id] || 0) + 1;
      return { id, nouveau, n: e.n[id], bulles: 0 };
    });
    const finies = COLL.filter((c) => !avant.has(c.id) && c.ids.every((id) => e.n[id])).map((c) => c.id);
    return { bouteille: b, cartes, bulles, finies };
  }

  // Doublons = exemplaires en plus du premier.
  const doublons = (e) => Object.values(e.n).reduce((s, x) => s + Math.max(0, x - 1), 0);
  const possedees = (e, col) => (col ? D.COLL.find((c) => c.id === col).ids : Object.keys(CARTES)).filter((id) => e.n[id]).length;

  // Vitrine du Kiosque : 3 cartes différentes, rareté de chaque place selon KIOSQUE.poids.
  function kiosque(opt = {}) {
    const rng = opt.rng || alea,
      T = parRarete(opt.jour || jourDe(Date.now())),
      v = [];
    while (v.length < KIOSQUE.places) {
      let r = pondere(KIOSQUE.poids, rng);
      while (r > 0 && !T[r].length) r--;
      const id = T[r][Math.floor(rng() * T[r].length)];
      if (!v.includes(id)) v.push(id);
    }
    return v;
  }

  const CTT = { alea, pondere, jourDe, nouvelEtat, parRarete, couleurJeu, tirer, recevoir, ouvrir, doublons, possedees, kiosque };
  G.CTT = CTT;
  if (typeof module !== "undefined") module.exports = CTT;

  // Version de l'appli (navigateur seulement).
  if (typeof st !== "undefined") {
    const K = "ct:e";
    const etat = () => {
      const e = st.get(K, null);
      return e && e.v ? e : nouvelEtat();
    };
    G.CT = {
      etat,
      nombre: () => etat().b.length,
      recevoir(couleur, source) {
        const e = etat(),
          b = recevoir(e, couleur, source);
        if (b) st.set(K, e);
        return b;
      },
      ouvrir(i) {
        const e = etat(),
          r = ouvrir(e, i);
        if (r) {
          st.set(K, e);
          if (r.bulles && typeof fl !== "undefined") (fl += r.bulles), st.set("fl", fl);
        }
        return r;
      },
    };
  }
})(typeof window !== "undefined" ? window : globalThis);
