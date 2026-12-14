/* Cartes à collectionner, étape 1 : tirage des bouteilles. Les cartes sont tirées À LA RÉCEPTION (hasard
   cryptographique), gardées dans la bouteille jusqu'à son ouverture. Filet de sécurité local : après REGLES.filet
   bouteilles sans carte nouvelle, la suivante en apporte une (la moins rare qui manque, jusqu'à la rareté garantie
   de la bouteille, au moins peu commune). « Nouvelle » = ni possédée, ni déjà dans une bouteille fermée.
   État (clé ct:e, synchronisée avec le compte) : { v: 2, f: bouteilles sans nouveauté,
   b: [{ i: id unique (texte), c: couleur, s: source, t: date, k: [ids des cartes] }], n: { idCarte: exemplaires },
   o: [ids des OUVBOUT dernières bouteilles ouvertes, pour qu'un autre appareil ne les fasse pas revenir] }.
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
  // Remet un état lu (ancien ou venu d'un autre appareil) dans la forme attendue ; null si inutilisable.
  function propre(e) {
    if (!e || typeof e !== "object" || !e.v) return null;
    const n = {};
    if (e.n && typeof e.n === "object")
      for (const id of Object.keys(e.n).sort()) if (CARTES[id] && e.n[id] > 0) n[id] = Math.min(1 + REGLES.maxDoublons, e.n[id] | 0);
    const b = (Array.isArray(e.b) ? e.b : []).filter(
      (x) => x && x.i != null && BOUT[x.c] && Array.isArray(x.k) && x.k.every((id) => CARTES[id]),
    );
    const o = (Array.isArray(e.o) ? e.o : []).filter((x) => x != null).slice(-OUVBOUT);
    const r = { v: 2, f: Math.max(0, +e.f || 0), b, n, o };
    // Étape 6 : j = cadeau du jour { d: dernier jour compté, p: [jours en réserve] } ; a = dernier niveau
    // d'aquarium récompensé (absent = pas encore initialisé).
    if (e.j && JOUR.test(e.j.d)) r.j = { d: e.j.d, p: (Array.isArray(e.j.p) ? e.j.p : []).filter((x) => JOUR.test(x) && x <= e.j.d).sort().slice(-REGLES.reserve) };
    if (e.a > 0) r.a = e.a | 0;
    // Étape 7 : c = collections dont le coffre a été donné (une seule fois, tous appareils confondus).
    const cs = (Array.isArray(e.c) ? e.c : []).filter((id) => COLL.some((c) => c.id === id));
    if (cs.length) r.c = [...new Set(cs)].sort();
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
    if (a.c || b.c) r.c = [...new Set([...(a.c || []), ...(b.c || [])])].sort();
    return r;
  }
  const egal = (a, b) => JSON.stringify(propre(a)) === JSON.stringify(propre(b));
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
    const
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
    return { bouteille: b, cartes, bulles, finies, coffres };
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
  const couleurAq = (l) => (l === 50 ? "o" : l % 10 === 0 ? "m" : l % 5 === 0 ? "b" : "v");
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

  const CTT = { collActive, alea, pondere, jourDe, nouvelEtat, propre, fusionner, egal, parRarete, couleurJeu, tirer, recevoir, ouvrir, doublons, possedees, kiosque, cadeau, prendreCadeau, couleurCadeau, aquarium, couleurAq };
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
    const etat = () => {
      return propre(st.get(K, null)) || nouvelEtat();
    };
    G.CT = {
      etat,
      visible: () => !st.get("ct:off", false),
      montrer(on) {
        st.set("ct:off", !on);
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
      // Niveaux joués aujourd'hui (clé ct:j = { d: jour, n: niveaux, g: bouteilles gagnées en jouant }, propre à
      // l'appareil).
      jour() {
        const j = st.get("ct:j", null),
          d = jourDe(Date.now());
        return j && j.d === d ? { d, n: j.n | 0, g: j.g | 0 } : { d, n: 0, g: 0 };
      },
      // Niveaux avant la prochaine bouteille gagnée en jouant ; 0 = plafond du jour atteint (« demain »).
      prochaine() {
        const j = G.CT.jour();
        return j.g >= REGLES.jeuMax ? 0 : REGLES.jeuPas - (j.n % REGLES.jeuPas);
      },
      // Un niveau réussi (n'importe quel jeu) : 1 bouteille tous les jeuPas niveaux, jeuMax par jour.
      niveauJoue() {
        const j = G.CT.jour();
        j.n++;
        let b = null;
        if (j.g < REGLES.jeuMax && j.n % REGLES.jeuPas === 0) {
          const e = etat();
          b = recevoir(e, couleurJeu(), "jeu");
          if (b) st.set(K, e), j.g++;
        }
        st.set("ct:j", j);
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
