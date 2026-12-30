/* Cartes à collectionner, étape 1 : tirage des bouteilles. Les cartes sont tirées À LA RÉCEPTION (hasard
   cryptographique), gardées dans la bouteille jusqu'à son ouverture. Filet de sécurité local : après REGLES.filet
   bouteilles sans carte nouvelle, la suivante en apporte une (la moins rare qui manque, jusqu'à la rareté garantie
   de la bouteille, au moins peu commune). « Nouvelle » = ni possédée, ni déjà dans une bouteille fermée.
   État (clé ct:e, synchronisée avec le compte) : { v: 2, f: bouteilles sans nouveauté,
   b: [{ i: id unique (texte), c: couleur, s: source, t: date, k: [ids des cartes] }], n: { idCarte: exemplaires },
   o: [ids des OUVBOUT dernières bouteilles ouvertes, pour qu'un autre appareil ne les fasse pas revenir],
   p: compteur des niveaux joués (jouer) }.
   Fusion entre appareils (fusionner) : bouteilles fermées réunies par id, exemplaires et filet au maximum.
   CTT = fonctions pures (aussi pour Node / la simulation) ; CT = version de l'appli, sauvegardée avec st. */
(function (G) {
  const D = G.CTD || (typeof require !== "undefined" ? require("./donnees.js") : null);
  const { BOUT, ORDRE, GRILLE_JEU, POIDS, REGLES, KIOSQUE, SURPLUS, RECOMP, COLL, CARTES } = D;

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

  const nouvelEtat = () => ({ v: 2, f: 0, b: [], n: {}, o: [] });
  const OUVBOUT = 100;
  // Id de bouteille unique entre appareils : date en base 36 + 6 caractères au hasard.
  const idBout = (t, rng) =>
    t.toString(36) + Array.from({ length: 6 }, () => Math.floor(rng() * 36).toString(36)).join("");
  // Anciennes cartes des gardiens (gar1…gar9, retirées le 30 déc. 2026 : elles se gagnent maintenant dans l'histoire).
  // Celles déjà ouvertes disparaissent (id inconnu) ; dans une bouteille fermée, une carte de même rareté prend la place,
  // choisie d'après l'id de la bouteille (même résultat sur tous les appareils).
  const REMPL = [
    ["rec7", "rec8", "rec9", "bal7", "bal8", "bal9"],
    ["ric1", "ric2", "ric3", "ric4", "ric5", "ric6"],
  ];
  const sansGardiens = (b) => {
    if (!b || !Array.isArray(b.k) || !b.k.some((id) => /^gar[1-9]$/.test(id))) return b;
    let h = 7;
    for (const c of String(b.i)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const pris = new Set(b.k);
    return Object.assign({}, b, {
      k: b.k.map((id) => {
        if (!/^gar[1-9]$/.test(id)) return id;
        const L = REMPL[+id[3] > 6 ? 1 : 0];
        let j = h++ % L.length;
        for (let i = 0; i < L.length && pris.has(L[j]); i++) j = (j + 1) % L.length;
        pris.add(L[j]);
        return L[j];
      }),
    });
  };
  // Remet un état lu (ancien ou venu d'un autre appareil) dans la forme attendue ; null si inutilisable.
  function propre(e) {
    if (!e || typeof e !== "object" || !e.v) return null;
    // Étape 8 : u = exemplaires partis (dons, Kiosque) ; n = exemplaires gagnés. Les deux ne font que monter (fusion
    // au maximum entre appareils) ; exemplaires possédés = n - u (nb), jamais moins de 1 une fois la carte trouvée.
    const n = {},
      u = {};
    if (e.n && typeof e.n === "object")
      for (const id of Object.keys(e.n).sort())
        if (CARTES[id] && e.n[id] > 0) {
          const x = e.u && e.u[id] > 0 ? Math.min((e.n[id] | 0) - 1, e.u[id] | 0) : 0;
          if (x > 0) u[id] = x;
          n[id] = Math.min(1 + REGLES.maxDoublons + x, e.n[id] | 0);
        }
    const b = (Array.isArray(e.b) ? e.b : []).map(sansGardiens).filter(
      (x) => x && x.i != null && BOUT[x.c] && Array.isArray(x.k) && x.k.every((id) => CARTES[id]),
    );
    const o = (Array.isArray(e.o) ? e.o : []).filter((x) => x != null).slice(-OUVBOUT);
    const r = { v: 2, f: Math.max(0, +e.f || 0), b, n, o };
    // Étape 6 : j = cadeau du jour { d: dernier jour compté, p: [jours en réserve] } ; a = dernier niveau
    // d'aquarium récompensé (absent = pas encore initialisé).
    if (e.j && JOUR.test(e.j.d)) r.j = { d: e.j.d, p: (Array.isArray(e.j.p) ? e.j.p : []).filter((x) => JOUR.test(x) && x <= e.j.d).sort().slice(-REGLES.reserve) };
    if (e.a > 0) r.a = e.a | 0;
    // p = compteur des niveaux joués { d: dernier jour compté, n: niveaux vers la prochaine bouteille (gardés d'un jour
    // à l'autre), g: bouteilles gagnées en jouant ce jour-là }.
    if (e.p && JOUR.test(e.p.d)) r.p = { d: e.p.d, n: Math.min(REGLES.jeuPas - 1, Math.max(0, e.p.n | 0)), g: Math.min(REGLES.jeuMax, Math.max(0, e.p.g | 0)) };
    // Étape 7 : c = collections dont le coffre a été donné (une seule fois, tous appareils confondus).
    const cs = (Array.isArray(e.c) ? e.c : []).filter((id) => COLL.some((c) => c.id === id));
    if (cs.length) r.c = [...new Set(cs)].sort();
    // h = chapitres de l'histoire (1 à 10) dont la bouteille a été donnée (une seule fois, tous appareils confondus).
    const hs = (Array.isArray(e.h) ? e.h : []).filter((x) => Number.isInteger(x) && x > 0 && x < 11);
    if (hs.length) r.h = [...new Set(hs)].sort((x, y) => x - y);
    // Étape 8 : u (voir plus haut) ; s = dons envoyés pas encore confirmés [{g: id du don, f: ami, k: carte, t}] ;
    // sx = dons terminés (reçus ou rendus, pour qu'un autre appareil ne les fasse pas revenir) ; r = dons reçus ;
    // dj = { d: jour, s: envoyés, r: reçus } ; dm = { t, l: [cartes demandées] } ; k = Kiosque du jour
    // { d, v: [3 cartes], x: [places vendues] }.
    if (Object.keys(u).length) r.u = u;
    const gid = (x) => typeof x === "string" && /^[a-z0-9]{6,20}$/.test(x);
    const sx = (Array.isArray(e.sx) ? e.sx : []).filter(gid).slice(-OUVBOUT);
    if (sx.length) r.sx = sx;
    const ss = (Array.isArray(e.s) ? e.s : []).filter((x) => x && gid(x.g) && !sx.includes(x.g) && typeof x.f === "string" && x.f.length < 80 && CARTES[x.k] && x.t > 0);
    if (ss.length) r.s = ss.slice(-60).map((x) => ({ g: x.g, f: x.f, k: x.k, t: +x.t }));
    const rr = (Array.isArray(e.r) ? e.r : []).filter(gid).slice(-OUVBOUT * 1.5);
    if (rr.length) r.r = rr;
    if (e.dj && JOUR.test(e.dj.d)) r.dj = { d: e.dj.d, s: Math.max(0, e.dj.s | 0), r: Math.max(0, e.dj.r | 0) };
    if (e.dm && Array.isArray(e.dm.l)) r.dm = { t: +e.dm.t || 0, l: [...new Set(e.dm.l.filter((id) => CARTES[id]))].slice(0, REGLES.demandes) };
    if (e.k && JOUR.test(e.k.d) && Array.isArray(e.k.v) && e.k.v.length === KIOSQUE.places && e.k.v.every((id) => CARTES[id]))
      r.k = { d: e.k.d, v: e.k.v.slice(), x: [...new Set((Array.isArray(e.k.x) ? e.k.x : []).filter((i) => i >= 0 && i < KIOSQUE.places))].sort() };
    return r;
  }
  const JOUR = /^\d{4}-\d{2}-\d{2}$/;
  // Fusion de deux états sans perte : pure, ne modifie ni a ni b. Aucune bouteille coupée : la somme peut dépasser
  // REGLES.max (recevoir refuse alors les suivantes jusqu'à ce qu'on en ouvre).
  function fusionner(a, b) {
    a = propre(a);
    b = propre(b);
    if (!a || !b) return a || b || nouvelEtat();
    const o = a.o.slice();
    for (const x of b.o) if (!o.includes(x)) o.push(x);
    const ouv = new Set(o),
      vu = new Set(),
      bt = [];
    for (const x of [...a.b, ...b.b])
      if (!ouv.has(x.i) && !vu.has(x.i)) vu.add(x.i), bt.push(x);
    bt.sort((x, y) => x.t - y.t || (String(x.i) < String(y.i) ? -1 : 1));
    o.sort((x, y) => (String(x) < String(y) ? -1 : String(x) > String(y) ? 1 : 0)); // ids = date d'abord
    const n = Object.assign({}, a.n);
    for (const id in b.n) n[id] = Math.max(n[id] || 0, b.n[id]);
    const r = { v: 2, f: Math.max(a.f, b.f), b: bt, n, o: o.slice(-OUVBOUT) };
    // Cadeau du jour : le jour le plus récent gagne ; même jour = réserve commune (un cadeau pris ailleurs ne revient pas).
    if (a.j || b.j) {
      const x = a.j, y = b.j;
      r.j = !x || !y ? Object.assign({}, x || y) : x.d !== y.d ? Object.assign({}, x.d > y.d ? x : y) : { d: x.d, p: x.p.filter((d) => y.p.includes(d)) };
    }
    if (a.a || b.a) r.a = Math.max(a.a || 0, b.a || 0);
    // Compteur des niveaux : le jour le plus récent gagne ; même jour = celui qui est allé le plus loin.
    if (a.p || b.p) {
      const x = a.p, y = b.p, loin = (q) => q.g * REGLES.jeuPas + q.n;
      r.p = Object.assign({}, !x || !y ? x || y : x.d !== y.d ? (x.d > y.d ? x : y) : loin(x) >= loin(y) ? x : y);
    }
    if (a.c || b.c) r.c = [...new Set([...(a.c || []), ...(b.c || [])])].sort();
    if (a.h || b.h) r.h = [...new Set([...(a.h || []), ...(b.h || [])])].sort((x, y) => x - y);
    // Étape 8.
    if (a.u || b.u) {
      r.u = Object.assign({}, a.u);
      for (const id in b.u || {}) r.u[id] = Math.max(r.u[id] || 0, b.u[id]);
    }
    const sx = [...new Set([...(a.sx || []), ...(b.sx || [])])];
    if (sx.length) r.sx = sx.sort().slice(-OUVBOUT);
    const s = [];
    for (const x of [...(a.s || []), ...(b.s || [])]) if (!sx.includes(x.g) && !s.some((y) => y.g === x.g)) s.push(x);
    if (s.length) r.s = s.sort((x, y) => x.t - y.t);
    const rr = [...new Set([...(a.r || []), ...(b.r || [])])];
    if (rr.length) r.r = rr.sort().slice(-OUVBOUT * 1.5);
    if (a.dj || b.dj) {
      const x = a.dj, y = b.dj;
      r.dj = !x || !y ? Object.assign({}, x || y) : x.d !== y.d ? Object.assign({}, x.d > y.d ? x : y) : { d: x.d, s: Math.max(x.s, y.s), r: Math.max(x.r, y.r) };
    }
    if (a.dm || b.dm) r.dm = Object.assign({}, !b.dm || (a.dm && a.dm.t >= b.dm.t) ? a.dm : b.dm);
    if (a.k || b.k) {
      const x = a.k, y = b.k;
      if (!x || !y || x.d !== y.d) r.k = Object.assign({}, !y || (x && x.d > y.d) ? x : y);
      else if (x.v.join() === y.v.join()) r.k = { d: x.d, v: x.v, x: [...new Set([...x.x, ...y.x])].sort() };
      else r.k = Object.assign({}, x.x.length >= y.x.length ? x : y);
    }
    return r;
  }
  // Compteur des niveaux joués (synchronisé) : niveaux vers la prochaine bouteille gardés d'un jour à l'autre ;
  // g (bouteilles gagnées en jouant) repart à 0 chaque jour. Plafond jeuMax atteint : les niveaux ne comptent plus.
  const progres = (e, d) => (e.p ? { d, n: e.p.n, g: e.p.d === d ? e.p.g : 0 } : { d, n: 0, g: 0 });
  const prochaine = (e, d) => {
    const p = progres(e, d);
    return p.g >= REGLES.jeuMax ? 0 : REGLES.jeuPas - p.n;
  };
  // Un niveau réussi le jour d : renvoie la bouteille gagnée ou null. opt : { rng, t } (pour recevoir).
  function jouer(e, d, opt = {}) {
    const p = progres(e, d);
    if (p.g >= REGLES.jeuMax) return null;
    let b = null;
    if (++p.n >= REGLES.jeuPas) {
      p.n = 0;
      b = recevoir(e, couleurJeu(opt.rng), "jeu", Object.assign({ jour: d }, opt));
      if (b) p.g++; // marée pleine (REGLES.max) : bouteille perdue, comme avant
    }
    e.p = p;
    return b;
  }
  const egal = (a, b) => JSON.stringify(propre(a)) === JSON.stringify(propre(b));
  // Les nouveautés commencent le samedi à 10 h et finissent le samedi suivant à 9 h 59 : pour le jour d'aujourd'hui,
  // la « journée » des collections commence à 10 h (debut = ce jour à 10 h ; fin = jusqu'au lendemain 9 h 59).
  const jourColl = (jour) => (jour === jourDe(Date.now()) ? jourDe(Date.now() - 36e6) : jour);
  const collActive = (c, jour) => ((jour = jourColl(jour)), (!c.debut || jour >= c.debut) && (!c.fin || jour <= c.fin));
  // Cartes en jeu ce jour-là, rangées par rareté.
  function parRarete(jour) {
    const t = [[], [], [], [], []];
    for (const c of COLL) if (!c.h && collActive(c, jour)) for (const id of c.ids) t[CARTES[id].r].push(id);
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
    if (!BOUT[couleur] || (e.b.length >= REGLES.max && !opt.force)) return null;
    const t = opt.t || Date.now();
    const b = { i: idBout(t, opt.rng || alea), c: couleur, s: source || "", t, k: tirer(e, couleur, { rng: opt.rng, jour: opt.jour || jourDe(t) }) };
    e.b.push(b);
    return b;
  }

  // Ouvre une bouteille : ajoute ses cartes (au plus 1 + maxDoublons exemplaires ; le surplus donne des bulles).
  // Renvoie { bouteille, cartes: [{ id, nouveau, n, bulles }], bulles (cartes en trop), finies: [ids de collection],
  // coffres: [{ col, bulles, bouteille, rec }] }.
  function ouvrir(e, i, opt = {}) {
    const j = e.b.findIndex((b) => b.i === i);
    if (j < 0) return null;
    const b = e.b.splice(j, 1)[0];
    (e.o = e.o || []).push(b.i);
    if (e.o.length > OUVBOUT) e.o.splice(0, e.o.length - OUVBOUT);
    return Object.assign({ bouteille: b }, gagner(e, b.k, opt));
  }

  // Exemplaires possédés d'une carte (gagnés moins partis).
  const nb = (e, id) => Math.max(0, (e.n[id] || 0) - ((e.u && e.u[id]) || 0));
  // Ajoute des cartes (bouteille, don d'un ami, Kiosque) : au plus 1 + maxDoublons exemplaires, le surplus donne des
  // bulles ; coffre de chaque collection terminée. Renvoie { cartes, bulles, finies, coffres } (comme ouvrir).
  function gagner(e, ids, opt = {}) {
    const avant = new Set(COLL.filter((c) => c.ids.every((id) => e.n[id])).map((c) => c.id));
    let bulles = 0;
    const cartes = ids.map((id) => {
      const nouveau = !e.n[id];
      if (nb(e, id) > REGLES.maxDoublons) {
        bulles += SURPLUS[CARTES[id].r];
        return { id, nouveau, n: nb(e, id), bulles: SURPLUS[CARTES[id].r] };
      }
      e.n[id] = (e.n[id] || 0) + 1;
      return { id, nouveau, n: nb(e, id), bulles: 0 };
    });
    const finies = COLL.filter((c) => !avant.has(c.id) && c.ids.every((id) => e.n[id])).map((c) => c.id);
    // Coffre de chaque collection terminée, donné tout de suite (bulles + bouteille de la rareté au-dessus, source
    // "col:<id>", même si la marée est pleine ; légendaire : bulles + poisson rec). Une seule fois par collection.
    const coffres = [];
    for (const id of finies) {
      if ((e.c || []).includes(id)) continue;
      (e.c = e.c || []).push(id);
      const C = COLL.find((c) => c.id === id),
        R = RECOMP[C.r],
        bt = R.bt ? recevoir(e, R.bt, "col:" + id, { force: true, rng: opt.rng }) : null;
      coffres.push({ col: id, bulles: R.b, bouteille: bt, rec: C.rec || null });
    }
    if (e.c) e.c.sort();
    return { cartes, bulles, finies, coffres };
  }

  // Cartes de l'histoire : faits = chapitres dont le gardien est apaisé (1 à 10). Ajoute celles qui manquent, une seule
  // fois chacune, sans hasard, et une bouteille verte par chapitre (même marée pleine). L'id de la bouteille vient du
  // chapitre : donnée sur deux appareils avant la synchro, elle reste une seule bouteille (« z » : rangée après les ids
  // datés, donc jamais oubliée de la liste des ouvertes). Renvoie le résultat de gagner + bouteilles, ou null.
  function histoire(e, faits, opt = {}) {
    const C = COLL.find((c) => c.h),
      ids = C.ids.filter((id, i) => faits.includes(i + 1) && !e.n[id]);
    const bouteilles = [];
    for (const c of faits) {
      if ((e.h || []).includes(c)) continue;
      const b = recevoir(e, "v", "conte:" + c, Object.assign({}, opt, { force: true }));
      b.i = "zconte" + c;
      bouteilles.push(b);
      (e.h = e.h || []).push(c);
    }
    if (!ids.length && !bouteilles.length) return null;
    e.h && e.h.sort((x, y) => x - y);
    return Object.assign(gagner(e, ids, opt), { bouteilles });
  }

  // ---------- étape 6 : sources ----------
  // Jour suivant d'une date AAAA-MM-JJ (midi, pour éviter les changements d'heure).
  const lendemain = (d) => {
    const x = new Date(d + "T12:00:00");
    x.setDate(x.getDate() + 1);
    return x.toLocaleDateString("sv");
  };
  // Couleur du cadeau d'un jour : verte le dimanche, petite sinon.
  const couleurCadeau = (d) => (new Date(d + "T12:00:00").getDay() === 0 ? "v" : "p");
  // Met la réserve du cadeau du jour à jour (au plus REGLES.reserve jours) ; renvoie les jours en réserve.
  function cadeau(e, auj) {
    if (!e.j) e.j = { d: auj, p: [auj] };
    else if (auj > e.j.d) {
      let d = e.j.d;
      for (let i = 0; i < 400 && d < auj; i++) (d = lendemain(d)), e.j.p.push(d);
      e.j.d = auj;
      e.j.p = e.j.p.slice(-REGLES.reserve);
    }
    return e.j.p.slice();
  }
  // Reçoit les cadeaux en réserve (plus ancien d'abord) ; ceux qui ne rentrent pas (30 bouteilles) restent.
  function prendreCadeau(e, auj, opt = {}) {
    cadeau(e, auj);
    const pris = [];
    while (e.j.p.length) {
      const b = recevoir(e, couleurCadeau(e.j.p[0]), "jour", opt);
      if (!b) break;
      pris.push(b);
      e.j.p.shift();
    }
    return pris;
  }
  // Couleur du cadeau d'un niveau d'aquarium : un seul, le plus beau.
  const couleurAq = (l) => (l >= 50 && l % 10 === 0 ? "o" : l % 10 === 0 ? "m" : l % 5 === 0 ? "b" : "v");
  // Bouteilles des niveaux d'aquarium atteints depuis la dernière fois (1er appel = rien, on note le niveau).
  function aquarium(e, L, opt = {}) {
    if (!(L > 0)) return [];
    if (!e.a) return (e.a = L), [];
    const r = [];
    while (e.a < L) {
      const b = recevoir(e, couleurAq(e.a + 1), "aq:" + (e.a + 1), opt);
      if (!b) break; // marée pleine : le cadeau attend la prochaine fois
      r.push(b);
      e.a++;
    }
    return r;
  }

  // Doublons = exemplaires en plus du premier.
  const doublons = (e) => Object.keys(e.n).reduce((s, id) => s + Math.max(0, nb(e, id) - 1), 0);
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

  // ---------- étape 8 : dons entre amis et Kiosque de Zeni ----------
  const samedi = (d) => new Date(d + "T12:00:00").getDay() === 6;
  // Une carte se donne-t-elle ce jour-là ? (épiques et légendaires : le samedi seulement)
  const donnable = (id, d) => CARTES[id].r < 3 || samedi(d);
  // Compteurs du jour (dons envoyés et reçus), remis à zéro chaque jour.
  function jourDons(e, d) {
    if (!e.dj || e.dj.d !== d) e.dj = { d, s: 0, r: 0 };
    return e.dj;
  }
  // Donne un doublon à un ami. Renvoie le don, ou une raison : "limite", "doublon", "samedi", "deja".
  function donner(e, f, id, opt = {}) {
    const d = opt.jour || jourDe(opt.t || Date.now()),
      j = jourDons(e, d);
    if (j.s >= REGLES.donsEnvoyes) return "limite";
    if (nb(e, id) < 2) return "doublon";
    if (!donnable(id, d)) return "samedi";
    if ((e.s || []).some((x) => x.f === f && x.k === id)) return "deja";
    const t = opt.t || Date.now(),
      g = { g: idBout(t, opt.rng || alea), f, k: id, t };
    (e.u = e.u || {})[id] = ((e.u && e.u[id]) || 0) + 1;
    (e.s = e.s || []).push(g);
    j.s++;
    return g;
  }
  // Range un don reçu ({ g, k }) : la carte va dans l'album. Renvoie le résultat de gagner, ou "limite" / null (déjà reçu).
  function ranger(e, don, opt = {}) {
    if (!don || !CARTES[don.k] || (e.r || []).includes(don.g)) return null;
    const j = jourDons(e, opt.jour || jourDe(Date.now()));
    if (j.r >= REGLES.donsRecus) return "limite";
    j.r++;
    (e.r = e.r || []).push(don.g);
    if (e.r.length > OUVBOUT * 1.5) e.r.splice(0, e.r.length - OUVBOUT * 1.5);
    return gagner(e, [don.k], opt);
  }
  // Fin d'un don envoyé : confirmé par l'ami (rendu = false) ou jamais reçu à temps (rendu = true, la carte revient).
  function finDon(e, g, rendu) {
    const i = (e.s || []).findIndex((x) => x.g === g);
    if (i < 0) return null;
    const x = e.s.splice(i, 1)[0];
    (e.sx = e.sx || []).push(g);
    if (e.sx.length > OUVBOUT) e.sx.splice(0, e.sx.length - OUVBOUT);
    if (rendu && e.u && e.u[x.k] > 0) e.u[x.k]--;
    return x;
  }
  // Vitrine du jour (tirée une fois par jour, gardée dans l'état).
  function kiosqueJour(e, d, opt = {}) {
    if (!e.k || e.k.d !== d) e.k = { d, v: kiosque({ rng: opt.rng, jour: d }), x: [] };
    return e.k;
  }
  // Troc d'une place du Kiosque. pay = { idCarte: doublons donnés } (somme = prix, doublons seulement).
  // Renvoie le résultat de gagner (+ place, prix), ou une raison : "vendue", "prix", "doublon".
  function troquer(e, place, pay, opt = {}) {
    const K = kiosqueJour(e, opt.jour || jourDe(Date.now()), opt),
      id = K.v[place];
    if (!id || K.x.includes(place)) return "vendue";
    const prix = KIOSQUE.prix[CARTES[id].r];
    let tot = 0;
    for (const k in pay) {
      if (!CARTES[k] || !(pay[k] > 0)) return "doublon";
      if (pay[k] > nb(e, k) - 1) return "doublon";
      tot += pay[k] | 0;
    }
    if (tot !== prix) return "prix";
    e.u = e.u || {};
    for (const k in pay) e.u[k] = (e.u[k] || 0) + (pay[k] | 0);
    K.x.push(place);
    K.x.sort();
    return Object.assign({ place, prix, id }, gagner(e, [id], opt));
  }
  // Doublons que Zeni propose pour un prix : jamais ceux des cartes à garder (cherchées par les amis) ni les rares et
  // plus ; les moins rares et les plus nombreux d'abord. Renvoie { pay, tot } (tot < prix = pas assez).
  function proposer(e, prix, garder) {
    const L = Object.keys(e.n)
      .filter((id) => nb(e, id) > 1 && CARTES[id].r < 2 && !(garder && garder.has(id)))
      .sort((a, b) => CARTES[a].r - CARTES[b].r || nb(e, b) - nb(e, a) || (a < b ? -1 : 1));
    const pay = {};
    let tot = 0;
    for (const id of L) {
      if (tot >= prix) break;
      const x = Math.min(nb(e, id) - 1, prix - tot);
      pay[id] = x;
      tot += x;
    }
    return { pay, tot };
  }

  const CTT = { histoire, progres, prochaine, jouer, nb, gagner, samedi, donnable, jourDons, donner, ranger, finDon, kiosqueJour, troquer, proposer, collActive, alea, pondere, jourDe, nouvelEtat, propre, fusionner, egal, parRarete, couleurJeu, tirer, recevoir, ouvrir, doublons, possedees, kiosque, cadeau, prendreCadeau, couleurCadeau, aquarium, couleurAq };
  G.CTT = CTT;
  if (typeof module !== "undefined") module.exports = CTT;

  // Version de l'appli (navigateur seulement).
  // Réglage « Cartes à collectionner » (Réglages > Jeux) : activé par défaut ; ct:off = masqué sur cet appareil.
  // Masqué : les bouteilles continuent d'arriver et restent de côté, sans notification, pastille ni écran.
  if (typeof st !== "undefined") {
    const K = "ct:e";
    const famille = () => {
      try {
        return JSON.parse(localStorage.getItem("calmos-family-v1") || "null") || {};
      } catch (e) {
        return {};
      }
    };
    // Bouteilles reçues avant le report d'une collection (debut) : ses cartes sont remplacées par une carte de même
    // rareté déjà sortie, choisie à partir de l'id de la bouteille (même résultat sur tous les appareils).
    const avancer = (e) => {
      const jour = jourDe(Date.now()),
        T = parRarete(jour);
      let ch = false;
      for (const b of e.b)
        b.k = b.k.map((id, n) => {
          const C = COLL.find((c) => c.id === CARTES[id].col);
          if (!C || !C.debut || jourColl(jour) >= C.debut) return id;
          let r = CARTES[id].r,
            h = n + 1;
          while (r > 0 && !T[r].length) r--;
          for (const ch2 of String(b.i)) h = (h * 31 + ch2.charCodeAt(0)) >>> 0;
          ch = true;
          return T[r][h % T[r].length];
        });
      return ch;
    };
    const etat = () => {
      const e = propre(st.get(K, null)) || nouvelEtat();
      if (avancer(e)) st.set(K, e);
      return e;
    };
    G.CT = {
      etat,
      // Mode calme : bouteilles masquées tant que l'avertissement n'est pas accepté (ct:calm = 1 ; 0 = refusé).
      visible: () =>
        !st.get("ct:off", false) &&
        !(G.document && G.document.body && G.document.body.classList.contains("calm") && st.get("ct:calm", null) !== 1),
      montrer(on) {
        st.set("ct:off", !on);
        on && st.set("ct:calm", 1);
        try {
          G.dispatchEvent(new CustomEvent("calmos-cartes", { detail: { visible: !!on } }));
        } catch (e) {}
      },
      // Animations douces : mode calme (body.calm) ou mouvement réduit du système (matchMedia suit aussi le mode calme).
      calme: () =>
        !!(G.document && G.document.body && G.document.body.classList.contains("calm")) ||
        !!(G.matchMedia && G.matchMedia("(prefers-reduced-motion: reduce)").matches),
      // Âge du compte (maquette Comptes) : "adult", "teen" ou "child".
      age: () => (["adult", "teen", "child"].includes(famille().band) ? famille().band : "child"),
      // Dons et demandes entre amis : adultes, et ados avec l'accord parental (comme le Social).
      echanges() {
        const f = famille();
        return f.band === "adult" || (f.band === "teen" && f.parent === true);
      },
      nombre: () => etat().b.length,
      // Bouteilles fermées, de la plus ancienne à la plus récente (couleurs pour le bouton de la page Jeux).
      bouteilles: () => etat().b.slice(),
      // Compteur des niveaux joués (e.p, synchronisé ; voir jouer). Ancienne clé ct:j (propre à l'appareil, remise à
      // zéro chaque jour) reprise une fois : ce qui restait ce jour-là continue.
      jour() {
        const e = etat(),
          d = jourDe(Date.now());
        if (!e.p) {
          const j = st.get("ct:j", null);
          if (j && JOUR.test(j.d) && (j.n | 0) > 0) {
            const g = Math.min(REGLES.jeuMax, j.g | 0);
            e.p = { d: j.d, n: g >= REGLES.jeuMax ? 0 : (j.n | 0) % REGLES.jeuPas, g };
            st.set(K, e);
          }
        }
        return progres(e, d);
      },
      // Niveaux avant la prochaine bouteille gagnée en jouant ; 0 = plafond du jour atteint (« demain »).
      prochaine() {
        G.CT.jour();
        return prochaine(etat(), jourDe(Date.now()));
      },
      // Un niveau réussi (n'importe quel jeu) : 1 bouteille tous les jeuPas niveaux, jeuMax par jour.
      niveauJoue() {
        G.CT.jour();
        const e = etat(),
          av = JSON.stringify(e.p),
          b = jouer(e, jourDe(Date.now()));
        if (b || JSON.stringify(e.p) !== av) st.set(K, e);
        return b;
      },
      // Cadeau du jour : jours en réserve (couleurs) ; prendreCadeau() les reçoit.
      cadeau() {
        const e = etat(),
          avant = JSON.stringify(e.j || null),
          p = cadeau(e, jourDe(Date.now()));
        if (JSON.stringify(e.j) !== avant) st.set(K, e);
        return p.map(couleurCadeau);
      },
      prendreCadeau() {
        const e = etat(),
          r = prendreCadeau(e, jourDe(Date.now()));
        st.set(K, e);
        return r;
      },
      // Niveau d'aquarium atteint : bouteilles des niveaux pas encore récompensés.
      aquarium(L) {
        const e = etat(),
          a = e.a,
          r = aquarium(e, L);
        if (r.length || a !== e.a) st.set(K, e);
        return r;
      },
      // Coffres jamais donnés : collection terminée avant la v1842 (le coffre se donne d'habitude à l'ouverture).
      rattraperCoffres() {
        const e = etat(),
          r = [];
        for (const C of COLL) {
          if ((e.c || []).includes(C.id) || !C.ids.every((id) => e.n[id])) continue;
          (e.c = e.c || []).push(C.id);
          const R = D.RECOMP[C.r],
            bt = R.bt ? recevoir(e, R.bt, "col:" + C.id, { force: true }) : null;
          r.push({ col: C.id, bulles: R.b, bouteille: bt, rec: C.rec || null });
        }
        if (r.length) {
          e.c.sort();
          st.set(K, e);
          const tot = r.reduce((t, c) => t + c.bulles, 0);
          if (typeof fl !== "undefined") (fl += tot), st.set("fl", fl);
        }
        return r;
      },
      // Étape 8 : modifie l'état (fn(e) renvoie le résultat) et l'enregistre ; verse les bulles d'un résultat de gagner.
      maj(fn) {
        const e = etat(),
          av = JSON.stringify(e),
          r = fn(e);
        JSON.stringify(e) !== av && st.set(K, e); // rien de changé = rien d'écrit (pas de synchro pour rien)
        if (r && typeof r === "object" && "bulles" in r) {
          const tot = r.bulles + (r.coffres || []).reduce((t, c) => t + c.bulles, 0);
          if (tot && typeof fl !== "undefined") (fl += tot), st.set("fl", fl);
        }
        return r;
      },
      // Gardiens apaisés dans l'aventure (av:b = niveaux déjà payés, av:m = le plus loin atteint, jamais remis à zéro).
      histoire() {
        const b = st.get("av:b", null),
          m = st.get("av:m", 0) | 0,
          faits = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((c) => m >= c * 10 || (Array.isArray(b) && b.includes(c * 10)));
        return faits.length ? G.CT.maj((e) => histoire(e, faits)) : null;
      },
      nb: (id) => nb(etat(), id),
      doublons: () => doublons(etat()),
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
          const tot = r.bulles + r.coffres.reduce((t, c) => t + c.bulles, 0);
          if (tot && typeof fl !== "undefined") (fl += tot), st.set("fl", fl);
        }
        return r;
      },
    };
  }
})(typeof window !== "undefined" ? window : globalThis);
