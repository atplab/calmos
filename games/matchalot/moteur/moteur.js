/* Matchalot : le moteur du jeu, sans dessin ni son, sans dépendance.
   Grilles de toute taille, cases absentes permises. Chaque coup renvoie une liste de « phases »
   que l'affichage rejoue à son rythme. Même graine, même partie. */
(function (racine, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('./pilotis.js'));
  else racine.AquaMoteur = f(racine.AquaPilotis);
})(typeof self !== 'undefined' ? self : this, function (Pilotis) {
  'use strict';
  const BEBES = { 1: 'caneton', 2: 'poulpe', 3: 'crabe', 4: 'manchot', 5: 'tortue', 6: 'bouteille', b: 'phoque', l: 'lanterne' };
  // obstacles d'une case, frappés par une combinaison à côté. huitre : s'ouvre et donne une perle ; sable : s'en va et libère la case ;
  // corail : pousse d'un cran à chaque fois, puis reste en place, fleuri. Le but d'un niveau porte le même nom.
  // Un objet caché sous des obstacles (l'ancre, le coffre) : « cache » marque ses cases ; but { t: 'objet', k: 'ancre' } = plus aucun obstacle sur lui.
  // Le récif (monde 2). ver : ne sort qu'avec une combinaison de sa sorte (k) ; anemone : ne casse jamais, le poisson-clown s'y cache ;
  // ermite : avance d'un pas vers sa coquille à chaque combinaison à côté ; encre : s'en va, mais s'étend si on l'oublie ; bulle : monte d'une case par coup ;
  // perroquet : croque la roche la plus proche ; roche : ne craint que lui ; petits : un banc de petits poissons, qui s'enfuit.
  const OBSTACLES = { O: ['huitre', 2], S: ['sable', 1], C: ['corail', 2], N: ['anemone', 1], F: ['anemone', 1], B: ['ermite', 1], X: ['coquille', 1], E: ['encre', 1], U: ['bulle', 1], Y: ['perroquet', 1], M: ['roche', 1], Z: ['petits', 1],
    Q: ['ver', 1, 's'], T: ['ver', 1, 't'], R: ['ver', 1, 'c'], P: ['ver', 1, 'p'], A: ['ver', 1, 'a'] };
  // La forêt d'algues (monde 3). gousse : une guirlande (même chiffre dans « liens ») éclate d'un bout à l'autre au premier coup ; rideau : joué contre lui, il s'écarte d'un cran entier (cran = chiffre dans « liens »), dans l'ordre ;
  // tige : pousse d'une case vers le haut à chaque combinaison à côté ; dragon : se balance d'une case, tous ensemble, puis s'en va ; loutre : nage dans la case qu'on vient de vider à côté d'elle, jusqu'à son amie.
  Object.assign(OBSTACLES, { L: ['gousse', 1], W: ['rideau', 2], 7: ['tige', 1], 8: ['dragon', 2], 9: ['loutre', 1], 0: ['amie', 1] });
  // Les abysses (monde 6). lampe : le petit poisson-lampe avance d'une case vers le noir chaque fois qu'on joue à côté, et éclaire les cases sombres (« ombre ») tout autour de lui
  OBSTACLES.e = ['lampe', 1];
  // La grande mangrove (monde 7). sauteur : il saute dans la case qu'on vient de vider à côté de lui, jusqu'à sa mare. Le reste se pose par des champs du niveau, pas par une lettre :
  // racines (chemins, du cadre au bout : seul le bout recule), pendues (les graines au-dessus des colonnes), attaches (pièces prises ensemble), morceaux (la nacre s'allume un morceau à la fois), objets (plusieurs petits objets sous le sable)
  OBSTACLES.q = ['sauteur', 1];
  OBSTACLES.m = ['roche', 2]; // le cristal doré (84 difficile) : deux coups de corne, il devient d'abord un cristal ordinaire
  // le vieux crabe : trois cases sur deux, posé par son coin haut gauche (v, le reste en x) ; il demande une sorte de pièce à la fois
  const LIBERE = { sable: 1, encre: 1, bulle: 1, petits: 1, dragon: 1 }; // ceux qui laissent leur case en partant
  // gros objets de 2 × 2, posés par leur coin haut gauche (les trois autres cases en minuscule). L'éponge gonfle, puis souffle et vide tout autour.
  const GROS = { K: 'hippo', J: 'eponge', n: 'narval' }; // le narval (grotte) : il casse le cristal (roche) le plus proche avec sa corne, comme le perroquet, et reste là. Les trois autres cases en x
  const LAINES = { o: undefined, h: 1, i: 2 }; // les pelotes ; h et i : d'une autre couleur (le village)
  const SPECIALES = { D: ['dau', 'h'], V: ['dau', 'v'], H: ['tor'], G: ['glo'], I: ['per'] };
  // rythme des effets, en millisecondes (l'affichage s'en sert tel quel)
  const T = { rangee: 42, gonfle: 300, vol: 520, perle: 46, transforme: 60, depart: 90, anneau: 45 };

  function hasard(graine) {
    let a = graine >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.ent = n => Math.floor(r() * n);
    r.dans = l => l[r.ent(l.length)];
    r.melange = l => { for (let i = l.length - 1; i > 0; i--) { const j = r.ent(i + 1);[l[i], l[j]] = [l[j], l[i]]; } return l; };
    r.etat = () => a; r.remet = v => { a = v; };
    return r;
  }

  class Partie {
    /* niveau : { plateau:[lignes], nacre:[lignes]?, verrou:[lignes]?, sortes:'sctpua', buts:[{t,k,n}], coups? }
       plateau : . absent, _ pièce au hasard, lettre = cette sorte, D V H G I = spéciales, 1 à 5 = bébés, 6 = bouteille (à descendre, comme un bébé),
                 O huître, S sable, C corail à faire pousser, K = hippocampe pris dans un filet (coin haut gauche d'un carré de 2 × 2, les autres cases en k)
       cache : 1 = cette case couvre l'objet à prendre (but « objet ») ; nacre : 1 à 3 couches ; verrou : g glace, w algue, f filet */
    constructor(niveau, graine) {
      this.niveau = niveau;
      this.r = hasard(graine == null ? 1 : graine);
      const P = niveau.plateau;
      this.h = P.length; this.w = Math.max(...P.map(l => l.length));
      const n = this.w * this.h;
      this.on = new Array(n).fill(false);
      this.p = new Array(n).fill(null);
      this.verrou = new Array(n).fill('');
      this.nacre = new Array(n).fill(0);
      this.cache = new Array(n).fill(false); // ne change jamais : l'objet est là, couvert ou non
      this.ombre = new Array(n).fill(false); // les cases sombres : on y joue comme ailleurs, la lampe les éclaire
      this.sortes = niveau.sortes.split('');
      this.idSuivant = 1; this.coups = 0;
      const lib = [], bigs = [];
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const c = P[y][x] || '.', i = y * this.w + x;
        if (c === '.') continue;
        this.on[i] = true;
        if (c === '_') lib.push(i);
        else if (SPECIALES[c]) this.p[i] = this._spec(SPECIALES[c][0], SPECIALES[c][1]);
        else if (BEBES[c]) this.p[i] = { id: this.idSuivant++, t: 'b', b: BEBES[c] };
        else if (OBSTACLES[c]) { const O = OBSTACLES[c], o = this.p[i] = { id: this.idSuivant++, t: 'o', o: O[0], n: O[1], max: O[1] }; if (O[2]) o.k = O[2]; if (o.o === 'ver' && niveau.vers) o.n = o.max = niveau.vers; if (o.o === 'ver' && niveau.change) { o.ks = [o.k]; while (o.ks.length < o.max) o.ks.push(this.r.dans(this.sortes.filter(k => k !== o.ks[o.ks.length - 1]))); } if (/^(corail|huitre)$/.test(o.o) && niveau.fois) o.n = o.max = niveau.fois; /* une huître en trois fois porte un bonnet (106 difficile) */  if (c === 'F') this.clown = i; }
        else if (GROS[c]) bigs.push([i, GROS[c]]);
        else if (c in LAINES) this.p[i] = { id: this.idSuivant++, t: 'm', m: 1, k: LAINES[c] }; // pelote de mer : elle tombe et s'échange comme une pièce, sans jamais s'aligner
        else if (c === 'v') this.vieux = i;
        else if (c === 'z') (this.beni = this.beni || []).push(i); // le grand bénitier : deux cases de large (z x), trois touches
        else if (c === 'y') this.geante = i; // la perle géante : trois cases sur trois, posée par son coin (le reste en x)
        else if (c !== 'k' && c !== 'j' && c !== 'x') this.p[i] = { id: this.idSuivant++, t: 'n', k: c };
        const na = niveau.nacre && niveau.nacre[y] && niveau.nacre[y][x], ve = niveau.verrou && niveau.verrou[y] && niveau.verrou[y][x];
        if (na && na > '0' && na <= '9') this.nacre[i] = +na;
        if (niveau.cache && niveau.cache[y] && niveau.cache[y][x] === '1') this.cache[i] = true;
        if (ve && 'gwf'.includes(ve)) this.verrou[i] = ve;
        if (niveau.ombre && niveau.ombre[y] && niveau.ombre[y][x] === '1') this.ombre[i] = true;
      }
      for (const [i, quoi] of bigs) {
        const q = quoi === 'narval' ? 1 : niveau.mailles || 6, g = { id: this.idSuivant++, t: 'g', g: quoi, n: q, max: q, i };
        for (const j of [i, i + 1, i + this.w, i + this.w + 1]) { this.on[j] = true; this.p[j] = g; }
      }
      // ce qui se tient : guirlandes et crans du rideau
      this.crans = {}; this.p.forEach((o, i) => { if (!o || (o.o !== 'gousse' && o.o !== 'rideau')) return; o.l = +niveau.liens[this.y(i)][this.x(i)]; if (o.o === 'rideau') this.crans[o.l] = niveau.tours || 2; }); this.p.forEach((o, i) => { if (o && o.o === 'gousse') { o.bout = this.bout(i); o.ferme = o.bout; } });
      this.guirlandes = {}; this.p.forEach((o, i) => { if (o && o.o === 'gousse') (this.guirlandes[o.l] = this.guirlandes[o.l] || []).push(i); }); this.rond = []; if (niveau.cercle) this.p.forEach((o, i) => { if (o && o.o === 'huitre') this.rond.push(i); });
      if (this.vieux != null) { const i = this.vieux, g = { id: this.idSuivant++, t: 'g', g: 'crabe', W: 3, H: 2, n: niveau.voeux || 6, max: niveau.voeux || 6, i }; for (let b = 0; b < 2; b++) for (let a = 0; a < 3; a++) { this.on[i + a + b * this.w] = true; this.p[i + a + b * this.w] = g; } }
      if (this.geante != null) { const i = this.geante, q = niveau.lampes || 12, g = { id: this.idSuivant++, t: 'g', g: 'geante', W: 3, H: 3, n: q, max: q, i }; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) { this.on[i + a + b * this.w] = true; this.p[i + a + b * this.w] = g; } }
      this.p.forEach((o, i) => { if (o && o.o === 'lampe') for (const j of this.eclat(i)) this.ombre[j] = false; });
      /* « bercent » : la marée berce aussi les huîtres */ this.berce = o => !!o && (o.o === 'dragon' || !!niveau.bercent && o.o === 'huitre'); if (niveau.dragons || this.p.some(this.berce)) { this.houle = 1; this.p.forEach((o, i) => { if (this.berce(o)) o.x0 = this.x(i); }); }
      this.p.forEach((o, i) => { if (o && o.o === 'tige') { o.tige = o.id; o.haut = true; } });
      for (const i of this.beni || []) { this.p[i] = this.p[i + 1] = { id: this.idSuivant++, t: 'g', g: 'benitier', W: 2, H: 1, n: 3, max: 3, i }; }
      this._mangrove(niveau, lib); this._village(niveau, lib);
      this.pentes = niveau.pentes || null; // [rangée du bas d'un étage, colonne où la feuille dépose] : un bébé posé là glisse jusqu'au bout
      this._emplir(lib);
      if (this.vieux != null) { this.p[this.vieux].veut = this._envie(null); this._change(null); }
      this._regards();
      // l'ermite regarde vers sa coquille : elle est sur sa rangée
      this.p.forEach((o, i) => { if (o && o.o === 'ermite') { const c = this.p.findIndex((q, j) => q && q.o === 'coquille' && this.y(j) === this.y(i) && !q.a); if (c >= 0) { o.vers = c; o.sens = c > i ? 1 : -1; this.p[c].a = o.id; } } });
      if (this.vi && this.vi.tr) { const e = this.p[this.vi.tr.P[0]]; e.vers = this.vi.tr.P[this.vi.tr.P.length - 1]; e.sens = this.x(this.vi.tr.P[1]) < this.x(this.vi.tr.P[0]) ? -1 : 1; this.vi.tr.A.forEach(k => { this.p[this.vi.tr.P[k]].a = e.id; }); }
      this.courant = niveau.courant || null; this.courants = !this.courant ? [] : Array.isArray(this.courant[0]) ? this.courant : [this.courant]; // une rangée, ou plusieurs : [rangée, sens] : la rangée glisse d'une case après chaque coup, et ce qui sort d'un côté revient de l'autre
      if (niveau.autour) this.ronde = this.anneau(...niveau.autour); /* « autour: [colonne, rangée] » : le coin d'un carré de 5 × 5 autour d'un trou de 3 × 3 ; ses seize pièces tournent d'une case après chaque coup */ if (niveau.coule) { this.sable0 = this.p.map(o => !!o && o.o === 'sable'); this.calme = 0; }
      this.encre0 = this.p.filter(o => o && o.o === 'encre').length; this.oubli = 0;
      // « suite » : combien de bébés (ou de bulles) viennent encore ; chacun arrive quand un autre est parti, par la colonne d'un des premiers
      this.suite = niveau.suite || 0; this.arrive = 0; { const B = []; this.p.forEach((o, i) => { if (o && o.t === 'b') B.push(i); }); this.portes = [...new Set(B.map(i => this.x(i)))]; this.sorteB = B.length ? this.p[B[0]].b : null; }
      this.buts = niveau.buts.map(b => {
        if (b.t === 'nacre' && niveau.morceaux && !niveau.temps) { const n = niveau.morceaux.join('').replace(/[^1-9]/g, '').length; return { t: b.t, k: b.k, n, reste: n }; }
        if (this.mangr && b.n == null && !niveau.temps) { const n = { racine: () => this.racines.reduce((a, R) => a + R.len, 0), graine: () => [this.pend, ...this.lots].flat().reduce((a, G) => a + G.k, 0), sauteur: () => this.mares.length * (1 + (niveau.suite || 0)), tresor: () => this.tres.length, benitier: () => this.beni.length + (niveau.suite || 0) }[b.t]; if (n) return { t: b.t, k: b.k, n: n(), reste: n() }; }
        let q = b.n != null && niveau.n ? niveau.n : b.n; if (q == null && this.vi && !niveau.temps) q = this._viCompte(b); if (b.t === 'bulle' && niveau.temps && niveau.suite) this.bulles0 = this.p.filter(o => o && o.o === 'bulle').length; if (q == null && niveau.temps && this.geante == null) return { t: b.t, k: b.k, n: niveau.temps.reduce((a, t) => a + t.n, 0), reste: niveau.temps.reduce((a, t) => a + t.n, 0) };
        if (q == null && b.t === 'nacre') q = this.nacre.reduce((a, v) => a + (v > 0 ? 1 : 0), 0);
        if (q == null) { const c = this.p.filter(o => o && o.t === 'o' && o.o === b.t).length; if (c || Object.values(OBSTACLES).some(v => v[0] === b.t)) q = c + (b.t === 'bulle' || b.t === 'huitre' || b.t === 'dragon' ? this.suite : 0); if (b.t === 'dragon') this.meduses0 = this.p.map((o, i) => (o && o.o === 'dragon' ? i : -1)).filter(i => i >= 0); if (b.t === 'bulle') this.bulles0 = c; if (b.t === 'huitre') this.huitres0 = c; }
        if (q == null && b.t === 'bebe') q = this.p.filter(o => o && o.t === 'b' && (!b.k || o.b === b.k)).length + this.suite;
        if (q == null && b.t === 'objet') q = this.p.filter((o, i) => o && o.t === 'o' && this.cache[i]).length;
        if (q == null && (b.t === 'hippo' || b.t === 'eponge')) q = bigs.length;
        if (q == null && b.t === 'pas') q = this.p.reduce((a, o, i) => a + (o && o.o === 'ermite' && o.vers != null ? Math.abs(o.vers - i) : 0), 0);
        if (q == null && b.t === 'guirlande') q = this._boutons();
        if (b.t === 'rideau') q = Object.values(this.crans).reduce((a, n) => a + n, 0) + (niveau.temps ? niveau.temps.slice(1).reduce((a, S) => a + S.n, 0) : 0);
        if (b.t === 'tige') q = this.p.reduce((a, o, i) => a + (o && o.o === 'tige' ? this._resteTige(i) : 0), 0);
        if (b.t === 'pelote' && !(this.vi && niveau.laines)) q = this.p.filter(o => o && o.t === 'm').length - 1;
        if (b.t === 'loutre') q = this._chemin();
        if (b.t === 'voeu') q = this.p[this.vieux].n;
        if (b.t === 'geante') q = this.p[this.geante].n;
        if (b.t === 'ombre') q = this.ombre.filter(Boolean).length;
        if (q == null && b.t === 'verrou') q = this.verrou.filter(v => v === b.k).length;
        return { t: b.t, k: b.k, n: q, reste: q };
      });
    }
    // ---------- la mangrove
    /* tout ce que le niveau pose en plus du plateau ; sert au départ et à chaque « temps » */
    _mangrove(S, lib) {
      const N = this.niveau, w = this.w, sans = i => { const q = lib.indexOf(i); if (q >= 0) lib.splice(q, 1); }; this.mangr = !!(N.racines || N.pendues || N.mares || N.objets || this.beni);
      if (S === N) { this.racines = []; this.pend = []; this.lots = []; this.tres = []; this.mares = []; this.mare = 0; this.attache = N.attaches ? this.on.map((_, i) => (N.attaches[this.y(i)] || '')[this.x(i)] || ' ').map(c => (c === ' ' || c === '.' ? '' : c)) : null; if (this.attache) this.attache.forEach((c, i) => { if (c) { this.verrou[i] = 'w'; if (N.serre) (this.serre = this.serre || {})[c] = N.serre; } }); if (N.morceaux) { this.morceau = 0; this._morceau(); } }
      const pose = []; if (S.racines) { const base = this.racines.length, L = S.racines.map((P, q) => ({ P: P.map(([x, y]) => y * w + x), len: P.length, max: P.length, ordre: N.noeud ? base + q : 0, id: this.idSuivant++ })); this.racines = this.racines.concat(L); for (let q = L.length - 1; q >= 0; q--) L[q].P.forEach(i => { const a = this.p[i]; if (a && a.o !== 'racine') pose.push(a.id); this.p[i] = { id: this.idSuivant++, t: 'o', o: 'racine', n: 1, max: 1, R: base + q }; sans(i); }); }
      if (S.pendues) { const L = S.pendues.map(l => [...l].map((c, x) => ({ x, k: +c || 0, n: S.jets || N.jets || 1, max: S.jets || N.jets || 1 })).filter(G => G.k)); if (!this.pend.length) this.pend = L.shift(); this.lots = this.lots.concat(L); }
      if (S.attaches && S !== N) { /* d'autres pièces attachées ; une pièce spéciale ne se laisse pas prendre, le but compte celles qui le sont ; celles qui tiennent encore gardent leur lien */ this.attache = this.on.map((_, i) => (this.verrou[i] === 'w' && this.attache && this.attache[i] ? '*' + this.attache[i] : '')); let n = 0; this.on.forEach((o, i) => { const c = o && (S.attaches[this.y(i)] || '')[this.x(i)]; if (!c || c === ' ' || c === '.') return; const q = this.p[i]; if (!q || q.t !== 'n' || this.verrou[i]) return; this.attache[i] = c; this.verrou[i] = 'w'; n++; if (N.serre) (this.serre = this.serre || {})[c] = N.serre; }); for (const b of this.buts) if (b.t === 'verrou') b.reste -= S.n - n; }
      if (S.mares) { this.mares = S.mares; this.mare = 0; } if (S.mares && S === N) this.nid = this.p.findIndex(o => o && o.o === 'sauteur');
      if (S.objets) { this.tres = S.objets.map((T, q) => ({ k: T[0], o: T.slice(1), L: this.on.map((_, i) => i).filter(i => (S.cache[this.y(i)] || '')[this.x(i)] === String(q + 1)), trouve: false })); this.cache = this.on.map((_, i) => this.tres.some(T => T.L.includes(i))); }
      return pose;
    }
    /* le morceau de nacre suivant s'allume ; rend ses cases */
    _morceau() { const M = this.niveau.morceaux, k = String(++this.morceau), L = []; this.on.forEach((o, i) => { if (o && (M[this.y(i)] || '')[this.x(i)] === k) { this.nacre[i] = this.niveau.couches || 1; L.push(i); } }); return L; }
    /* la racine peut-elle reculer ? Dans un nœud, celle du dessus d'abord */
    libre(R) { return R.len > 0 && !this.racines.some(q => q.len > 0 && q.ordre < R.ordre); }
    /* le bout de la racine recule d'une case ; dans un nœud, la racine du dessous reparaît là où elles se croisaient */
    _recule(R) { R.vue = this.coups; R.oubli = 0; const q = this.racines.indexOf(R), i = R.P[--R.len]; let k = -1; this.racines.forEach((z, j) => { if (j !== q && k < 0 && z.ordre > R.ordre && z.P.indexOf(i) >= 0 && z.P.indexOf(i) < z.len) k = j; }); this.p[i] = k < 0 ? null : { id: this.idSuivant++, t: 'o', o: 'racine', n: 1, max: 1, R: k }; return i; }
    /* les cases de la mare où va le poisson sauteur, et sa distance (en sauts) */
    caseMare(k = this.mare) { const m = this.mares[k]; return m ? Array.from({ length: m[2] || 1 }, (_, q) => m[1] * this.w + m[0] + q) : []; }
    sauts(i, k = this.mare) { const Z = this.caseMare(k), D = new Map([[i, 0]]), F = [i]; while (F.length) { const j = F.shift(); if (Z.includes(j)) return D.get(j); for (const v of this.voisins4(j)) if (!D.has(v) && !(this.p[v] && this.p[v].t === 'o' && this.p[v].o !== 'sauteur')) { D.set(v, D.get(j) + 1); F.push(v); } } return 99; }
    /* le banc de poissons argentés (finale) : après chaque coup il traverse la rangée annoncée et emporte ses pièces ; il tire aussi le bout de racine qui la touche */
    _tourDuBanc(F) { if (this.rang == null) return; const y = this.rang; this._derouler(F, null, [{ t: 0, type: 'banc', y }]); this._annonce(F); }
    _annonce(F) { const R = this.racines.find(R => this.libre(R)); if (!R) { this.rang = null; return; } const y = this.y(R.P[R.len - 1]); this.rang = y; F.push({ t: 'annonce', y }); }
    // ---------- la forêt
    /* combien de cases une tige doit encore gagner pour arriver en haut */
    _resteTige(i) { let n = 0; for (let j = this.a(this.x(i), this.y(i) - 1); j >= 0; j = this.a(this.x(j), this.y(j) - 1)) n++; return n; }
    /* le chemin de la loutre à son amie, en pas (0 = côte à côte), en contournant les trous */
    _chemin(depuis) {
      const a = depuis != null ? depuis : this.p.findIndex(o => o && o.o === 'loutre'), z = this.p.findIndex(o => o && o.o === 'amie'); if (a < 0 || z < 0) return 0; const d = new Map([[a, 0]]), F = [a];
      while (F.length) { const i = F.shift(); if (i === z) return d.get(i) - 1; for (const j of this.voisins4(i)) if (!d.has(j)) { d.set(j, d.get(i) + 1); F.push(j); } } return 99;
    }
    _boutons(l) { return this.p.filter(o => o && o.o === 'gousse' && o.ferme && (l == null || o.l === l)).length + (l == null && Object.keys(this.guirlandes).length ? 2 * this.suite : 0) + (l == null && this.niveau.temps ? this.niveau.temps.slice(this.tempsOu + 1).reduce((a, S) => a + S.n, 0) : 0); } // celles qui viennent encore (« suite ») comptent aussi
    /* le bout d'une guirlande : son bouton s'ouvre au premier coup ; quand les deux sont ouverts, jamais avant, elle éclate */
    bout(i) { const l = this.p[i].l; return this.voisins4(i).filter(j => this.p[j] && this.p[j].o === 'gousse' && this.p[j].l === l).length < 2; }
    /* où roule une pelote quand on joue à côté : une case vers la pelote la plus proche (-1 : elle ne peut pas) */
    roule(i) { if (this.niveau.laines) return this._viRoule(i); let m = 1e9, s = 0; this.p.forEach((q, j) => { if (!q || q.t !== 'm' || j === i || q.k !== this.p[i].k) return; const dx = this.x(j) - this.x(i), d = Math.abs(dx) * 1.4 + Math.abs(this.y(j) - this.y(i)); if (d < m) { m = d; s = Math.sign(dx); } }); if (!s) return -1; const j = this.a(this.x(i) + s, this.y(i)), q = j >= 0 && this.p[j]; return j >= 0 && (!q || (!this.verrou[j] && (q.t === 'n' || q.t === 's'))) ? j : -1; }
    /* le chemin de la loutre, case par case, amie comprise */
    route() { const a = this.p.findIndex(o => o && o.o === 'loutre'); if (a < 0) return []; const L = [a]; let i = a, n = this._chemin(a); while (n > 0 && L.length < 60) { const j = this.voisins4(i).filter(j => !L.includes(j) && this._chemin(j) === n - 1)[0]; if (j == null) break; L.push(j); i = j; n--; } const z = this.p.findIndex(o => o && o.o === 'amie'); L.push(z); return L; }
    /* la case i et toutes celles qui la touchent, coins compris */
    /* ce que la petite lampe éclaire : tout autour d'elle, ou, avec « faible: 1 » (112 difficile), seulement devant, derrière et sur les côtés */ eclat(i) { return this.niveau.faible ? [i, ...this.voisins4(i)] : this.autour(i); }
    autour(i) { const L = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const j = this.a(this.x(i) + a, this.y(i) + b); if (j >= 0) L.push(j); } return L; }
    /* où avance le poisson-lampe : la case voisine qui mène au noir le plus proche (-1 : plus rien à éclairer). Toujours la même réponse : le joueur la voit d'avance */
    phare(i) {
      const passe = j => !this.p[j] || (!this.verrou[j] && (this.p[j].t === 'n' || this.p[j].t === 's')), D = new Map([[i, null]]); let F = [i], but = -1;
      while (F.length && but < 0) { const G = []; let m = 0; for (const j of F) for (const k of this.voisins4(j)) if (!D.has(k) && passe(k)) { D.set(k, j); G.push(k); const n = this.eclat(k).filter(q => this.ombre[q]).length; if (n > m) { m = n; but = k; } } F = G; }
      if (but < 0) return -1; while (D.get(but) !== i) but = D.get(but); return but;
    }
    /* ce que le vieux crabe demande ensuite : la sorte la plus présente autour de lui, jamais deux fois de suite la même */
    _envie(avant) { const i = this.vieux, x0 = this.x(i), y0 = this.y(i), n = {}; for (let b = -3; b < 4; b++) for (let a = -2; a < 5; a++) { const k = this.sorte(this.a(x0 + a, y0 + b)); if (k) n[k] = (n[k] || 0) + (b > -3 && a > -2 && a < 4 ? 2 : 1); } const L = this.sortes.filter(k => k !== avant), m = Math.max(...L.map(k => n[k] || 0)); return this.r.dans(L.filter(k => (n[k] || 0) >= m - 1)); }
    /* les sortes qu'un coup possible peut lui donner maintenant */
    _offres() { const S = new Set(), o = this.p[this.vieux], bord = new Set(); this.p.forEach((q, i) => { if (q === o) for (const j of this.voisins4(i)) bord.add(j); }); for (const [a, b] of this.coupsPossibles()) { const A = this.p[a], B = this.p[b]; if (a === b || A.t !== 'n' || B.t !== 'n') continue; this.p[a] = B; this.p[b] = A; for (const g of this.groupes()) if (g.c.some(i => bord.has(i))) S.add(g.k); this.p[a] = A; this.p[b] = B; } return S; }
    /* il demande une sorte qu'on peut lui donner ; si ce n'est plus possible depuis deux coups, il change d'idée */
    _change(F) { const o = this.p[this.vieux], S = this._offres(); let e = null; for (const f of F || []) for (const q of f.ev || []) if (q.type === 'servi') e = q; if (S.has(o.veut)) { this.attend = 0; return; } this.attend = e || !F ? 2 : (this.attend || 0) + 1; const L = this.sortes.filter(k => S.has(k) && !(e && k === e.k)); if (this.attend < 2 || !L.length) return; o.veut = this.r.dans(L); this.attend = 0; if (e) e.veut = o.veut; }
    /* un crabe regarde là où il ira s'il ne tombe pas : le joueur le voit avant de jouer */
    _regards() { this.p.forEach((o, i) => { if (!o || (o.b !== 'crabe' && !(this.niveau.derive && o.t === 'b'))) return; const libre = s => { const j = this.a(this.x(i) + s, this.y(i)), q = j >= 0 && this.p[j]; return q && !this.verrou[j] && (q.t === 'n' || q.t === 's'); }; if (this.niveau.paliers) { const P = this.niveau.paliers.find(P => this.y(i) >= P[0] && this.y(i) <= P[1]); if (P) o.sens = P[2]; return; } /* un sentier en zigzag : le sens dépend de la hauteur */ if (this.niveau.penche) { o.sens = this.niveau.penche; return; } /* le pont penche : tous du même côté */ if (!o.sens) o.sens = this.x(i) < this.w / 2 ? 1 : -1; if (!libre(o.sens) && libre(-o.sens)) o.sens = -o.sens; }); }
    /* deux pelotes qui se touchent n'en font plus qu'une, posée là où était la plus basse */
    _fondre(F) {
      const ev = []; for (let i = this.p.length - 1; i >= 0; i--) { const o = this.p[i]; if (!o || o.t !== 'm') continue; const j = this.voisins4(i).find(j => this.p[j] && this.p[j].t === 'm' && this.p[j].k === o.k); if (j == null) continue; const q = this.p[j]; o.m += q.m; this.p[j] = null; const e = { type: 'fusion', i, j, id: o.id, idj: q.id, m: o.m }; this._compte('pelote', null, e); ev.push(e); break; }
      if (ev.length) F.push({ t: 'fusion', ev }); return ev.length > 0;
    }
    /* un bébé arrivé sur une grande feuille glisse jusqu'à son bout ; la pièce qui était là prend sa place */
    _glisser(F) {
      if (!this.pentes) return false; const ev = []; for (const [y, x1] of this.pentes) for (let x = 0; x < this.w; x++) { const i = this.a(x, y), o = i >= 0 && this.p[i]; if (!o || o.t !== 'b') continue; let j = -1; for (const d of [0, -1, 1, -2, 2]) { const k = this.a(x1 + d, y + 2); if (k >= 0 && !(this.p[k] && this.p[k].t === 'b')) { j = k; break; } } if (j < 0) continue; const q = this.p[j]; this.p[j] = o; this.p[i] = q; ev.push({ type: 'glisse', i, j, id: o.id, idj: q ? q.id : null }); }
      if (ev.length) F.push({ t: 'glisse', ev }); return ev.length > 0;
    }
    _spec(s, d) { const o = { id: this.idSuivant++, t: 's', s }; if (s === 'dau') o.d = d || 'h'; return o; }
    _neuve(x) { if (this.arrive > 0 && this.portes.includes(x)) { this.arrive--; return { id: this.idSuivant++, t: 'b', b: this.sorteB }; } return { id: this.idSuivant++, t: 'n', k: this.r.dans(this.sortes) }; }
    /* départ : aucune combinaison déjà faite, et au moins un coup possible */
    _emplir(lib) {
      for (let essai = 0; essai < 400; essai++) {
        for (const i of lib) this.p[i] = null;
        for (const i of lib) {
          const S = this.r.melange(this.sortes.slice());
          let pose = null;
          for (const k of S) { this.p[i] = { t: 'n', k }; if (!this._touche(i)) { pose = k; break; } }
          this.p[i] = { id: 0, t: 'n', k: pose || S[0] };
        }
        if (!this.groupes().length && this.coupsPossibles(true).length) break;
      }
      for (const i of lib) this.p[i].id = this.idSuivant++;
    }

    // ---------- petites questions sur la grille
    sommet(x) { for (let y = 0; y < this.h; y++) if (this.on[y * this.w + x]) return y * this.w + x; return -1; }
    x(i) { return i % this.w; } y(i) { return (i / this.w) | 0; }
    a(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.on[y * this.w + x] ? y * this.w + x : -1; }
    voisins4(i) { const x = this.x(i), y = this.y(i); return [this.a(x + 1, y), this.a(x - 1, y), this.a(x, y + 1), this.a(x, y - 1)].filter(j => j >= 0); }
    dessus(i) { for (let j = i - this.w; j >= 0; j -= this.w) if (this.on[j]) return j; return -1; }
    dessous(i) { for (let j = i + this.w; j < this.on.length; j += this.w) if (this.on[j]) return j; return -1; }
    mobile(i) { const o = this.p[i]; return !!(this.on[i] && o && !this.verrou[i] && (o.t === 'n' || o.t === 's' || o.t === 'b' || o.t === 'm')); }
    /* ce qu'on peut échanger au doigt : les pièces, et les bulles (idée de Naka, 26 déc.). Une bulle ne tombe pas et ne se mélange pas pour autant. */
    echangeable(i) { const o = this.p[i]; return this.mobile(i) || !!(this.on[i] && o && o.o === 'bulle' && !this.verrou[i]); }
    sorte(i) { const o = this.on[i] ? this.p[i] : null; return o && o.t === 'n' ? o.k : null; }
    adjacentes(a, b) { return (Math.abs(this.x(a) - this.x(b)) + Math.abs(this.y(a) - this.y(b))) === 1; }

    /* la case i fait-elle partie d'une combinaison ? (3 en ligne ou carré de 4) */
    _touche(i) {
      const k = this.sorte(i); if (!k) return false;
      const x = this.x(i), y = this.y(i), S = (dx, dy) => { const j = this.a(x + dx, y + dy); return j >= 0 && this.sorte(j) === k; };
      const G = S(-1, 0), D = S(1, 0), H = S(0, -1), B = S(0, 1);
      if ((G && D) || (H && B)) return true;
      if (G && S(-2, 0) || D && S(2, 0) || H && S(0, -2) || B && S(0, 2)) return true;
      return (G && H && S(-1, -1)) || (G && B && S(-1, 1)) || (D && H && S(1, -1)) || (D && B && S(1, 1));
    }
    /* toutes les combinaisons du plateau, réunies quand elles partagent une case */
    groupes() {
      const n = this.on.length, par = new Map(), racine = i => { while (par.get(i) !== i) i = par.get(i); return i; };
      const motifs = [];
      const unir = m => { for (const i of m.c) if (!par.has(i)) par.set(i, i); for (const i of m.c) { const a = racine(i), b = racine(m.c[0]); if (a !== b) par.set(a, b); } motifs.push(m); };
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w;) {
        const k = this.a(x, y) >= 0 ? this.sorte(y * this.w + x) : null; let e = x + 1;
        if (k) while (e < this.w && this.a(e, y) >= 0 && this.sorte(y * this.w + e) === k) e++;
        if (k && e - x >= 3) { const c = []; for (let q = x; q < e; q++) c.push(y * this.w + q); unir({ m: 'h', c }); }
        x = e;
      }
      for (let x = 0; x < this.w; x++) for (let y = 0; y < this.h;) {
        const k = this.a(x, y) >= 0 ? this.sorte(y * this.w + x) : null; let e = y + 1;
        if (k) while (e < this.h && this.a(x, e) >= 0 && this.sorte(e * this.w + x) === k) e++;
        if (k && e - y >= 3) { const c = []; for (let q = y; q < e; q++) c.push(q * this.w + x); unir({ m: 'v', c }); }
        y = e;
      }
      for (let i = 0; i < n; i++) {
        const k = this.on[i] ? this.sorte(i) : null; if (!k) continue;
        const x = this.x(i), y = this.y(i), b = this.a(x + 1, y), c = this.a(x, y + 1), d = this.a(x + 1, y + 1);
        if (b >= 0 && c >= 0 && d >= 0 && this.sorte(b) === k && this.sorte(c) === k && this.sorte(d) === k) unir({ m: 'c', c: [i, b, c, d] });
      }
      const G = new Map();
      for (const m of motifs) { const r = racine(m.c[0]); let g = G.get(r); if (!g) G.set(r, g = { k: this.sorte(m.c[0]), c: new Set(), motifs: [] }); m.c.forEach(i => g.c.add(i)); g.motifs.push(m); }
      return [...G.values()].map(g => ({ k: g.k, motifs: g.motifs, c: [...g.c].sort((a, b) => a - b) }));
    }
    /* quelle spéciale naît de ce groupe ? 5 en ligne > L ou T > 4 en ligne > carré */
    _naissance(g, echange) {
      const L = g.motifs.filter(m => m.m !== 'c'), long = Math.max(0, ...L.map(m => m.c.length));
      let s = null, m0 = null, d;
      if (long >= 5) { s = 'per'; m0 = L.find(m => m.c.length === long); }
      else {
        let croix = -1;
        for (const h of L) if (h.m === 'h') for (const v of L) if (v.m === 'v') { const q = h.c.find(i => v.c.includes(i)); if (q != null) croix = q; }
        if (croix >= 0) { s = 'glo'; m0 = { c: [croix], croix: 1 }; }
        else if (long === 4) { s = 'dau'; m0 = L.find(m => m.c.length === 4); d = echange ? echange.sens : (m0.m === 'v' ? 'h' : 'v'); }
        else if (g.motifs.some(m => m.m === 'c')) { s = 'tor'; m0 = g.motifs.find(m => m.m === 'c'); }
      }
      if (!s) return null;
      const libre = i => !this.verrou[i];
      let ou = -1;
      if (echange) for (const i of [echange.b, echange.a]) if (ou < 0 && g.c.includes(i) && libre(i)) ou = i;
      if (ou < 0) { const c = m0.c.filter(libre); if (c.length) ou = m0.croix ? c[0] : c[(c.length - 1) >> 1]; }
      if (ou < 0) ou = g.c.find(libre); if (ou == null) return null;
      return { s, d, i: ou };
    }

    // ---------- coups possibles
    essaie(a, b) {
      // vrai si échanger a et b fait quelque chose
      if (a < 0 || b < 0 || !this.adjacentes(a, b) || !this.echangeable(a) || !this.echangeable(b) || (!this.mobile(a) && !this.mobile(b))) return false;
      const A = this.p[a], B = this.p[b];
      if (A.t === 's' || B.t === 's') return true;
      if ((A.t === 'b' || A.t === 'm') && (B.t === 'b' || B.t === 'm')) return false;
      if (A.t === 'n' && B.t === 'n' && A.k === B.k) return false;
      this.p[a] = B; this.p[b] = A;
      const ok = this._touche(a) || this._touche(b);
      this.p[a] = A; this.p[b] = B;
      return ok;
    }
    coupsPossibles(unSeul) {
      const L = [];
      for (let i = 0; i < this.on.length; i++) {
        if (!this.echangeable(i)) continue;
        const x = this.x(i), y = this.y(i);
        if (this.p[i].t === 's') { L.push([i, i]); if (unSeul) return L; }
        for (const j of [this.a(x + 1, y), this.a(x, y + 1)]) if (j >= 0 && this.essaie(i, j)) { L.push([i, j]); if (unSeul) return L; }
      }
      return L;
    }
    /* ce qui reste au but, en choses que le joueur voit : des coquilles à atteindre, des pelotes, des crans, et non des pas ou des touches */
    choses(b = this.buts[0]) { const v = this.vi && this._viChoses(b); if (v != null) return b.reste ? Math.max(1, v) : 0; return b.t === 'pas' ? this.p.filter(o => o && o.o === 'ermite' && o.vers != null && o.n > 0).length : b.t === 'rideau' ? Object.values(this.crans).filter(n => n > 0).length + this._cransApres(this.tempsOu) : b.t === 'pelote' ? (b.reste ? b.reste + 1 : 0) : b.t === 'tige' ? this.p.filter(o => o && o.o === 'tige' && o.haut && o.n > 0).length : b.t === 'verrou' && this.attache ? new Set(this.attache.filter((c, i) => c && this.verrou[i])).size + this._attachesApres(this.tempsOu) : b.reste; }
    /* les groupes de pièces attachées qui viendront aux temps suivants */
    _attachesApres(k) { return (this.niveau.temps || []).slice(k + 1).reduce((a, S) => a + new Set((S.attaches || []).join('').replace(/[ .]/g, '')).size, 0); }
    /* les crans des voiles qui ne sont pas encore tombées */
    _cransApres(k) { return (this.niveau.temps || []).slice(k + 1).reduce((a, S) => a + new Set((S.liens || []).join('').replace(/ /g, '')).size, 0); }
    gagne() { return this.buts.every(b => b.reste <= 0); }

    // ---------- jouer
    /* a === b : on touche deux fois une spéciale pour la lancer sur place */
    jouer(a, b) {
      const surPlace = a === b;
      if (surPlace ? !(this.mobile(a) && this.p[a].t === 's') : !this.essaie(a, b)) return { ok: false };
      this.coups++; this.jete = new Set(); this.cote = null; if (this.vi) this._viDebutCoup(a, b);
      const avant = new Map();
      this.p.forEach((o, i) => { if (o && o.t === 'b') avant.set(o.id, i); });
      const F = []; let echange = null, lance = null;
      if (surPlace) lance = [{ t: 0, type: 'spec', i: a, o: this.p[a] }];
      else {
        const A = this.p[a], B = this.p[b];
        this.p[a] = B; this.p[b] = A;
        F.push({ t: 'echange', a, b, ida: A.id, idb: B.id, bulle: A.t === 'o' || B.t === 'o' });
        echange = { a, b, sens: this.y(a) === this.y(b) ? 'h' : 'v' };
        if (A.t === 's' && B.t === 's') lance = [{ t: 0, type: 'combo', i: b, j: a, A, B }];
        else if (A.t === 's' || B.t === 's') {
          const S = A.t === 's' ? A : B, i = A.t === 's' ? b : a, autre = A.t === 's' ? B : A;
          lance = [{ t: 0, type: 'spec', i, o: S, k: autre.t === 'n' ? autre.k : null }];
          if (autre.t === 'o') lance.push({ t: 40, type: 'coup', i: this.p.indexOf(autre), c: 'pousse' }); // une spéciale échangée avec une bulle : elle part de là où était la bulle, et la bulle éclate
        }
      }
      this._derouler(F, echange, lance);
      if (!this.gagne() || this._bebesRestants()) { if (!this.gagne()) this._tourDesBebes(F, avant); }
      if (!this.gagne()) { const b = this.rang; this._tourDuLieu(F); this._temps(F); if (b != null) this._tourDuBanc(F); }
      this._regards();
      this._debloquer(F);
      if (this.vieux != null && !this.gagne()) this._change(F);
      return { ok: true, phases: F, gagne: this.gagne() };
    }
    _bebesRestants() { return this.p.some(o => o && o.t === 'b'); }
    /* fin de niveau : les spéciales qui restent partent toutes seules, puis quelques vagues de plus */
    bouquet(vagues, court) {
      const F = [];
      // Plongée : une seule vague, courte. Une spéciale naît par coup compté, puis toutes celles du plateau partent ensemble
      if (court) {
        const L = this.r.melange(this.p.map((o, i) => i).filter(i => this.p[i] && this.p[i].t === 'n' && !this.verrou[i])).slice(0, vagues);
        if (L.length) F.push({ t: 'efface', ev: L.map((i, q) => { const o = this._spec('dau', this.r() < .5 ? 'h' : 'v'), de = this.p[i].id; this.p[i] = o; return { t: q * 110, type: 'transforme', i, de, o }; }), chaine: 0, duree: 240 + L.length * 110 });
        const S = L.concat(this.p.map((o, i) => i).filter(i => this.p[i] && this.p[i].t === 's' && !this.verrou[i] && !L.includes(i)));
        if (S.length) this._derouler(F, null, S.map((i, q) => ({ t: q * 150, type: 'spec', i, o: this.p[i] }))); return F;
      }
      for (let tour = 0; tour < 12; tour++) {
        const S = []; this.p.forEach((o, i) => { if (o && o.t === 's' && !this.verrou[i]) S.push(i); });
        if (S.length) { const i = S[0]; this._derouler(F, null, S.slice(0, 4).map((i, q) => ({ t: q * 130, type: 'spec', i, o: this.p[i] }))); continue; }
        if (vagues <= 0) break;
        const L = this.r.melange(this.p.map((o, i) => i).filter(i => this.p[i] && this.p[i].t === 'n' && !this.verrou[i])).slice(0, Math.min(3, vagues));
        if (!L.length) break; vagues -= L.length;
        const ev = L.map((i, q) => { const o = this._spec('dau', this.r() < .5 ? 'h' : 'v'); const de = this.p[i].id; this.p[i] = o; return { t: q * 140, type: 'transforme', i, de, o }; });
        F.push({ t: 'efface', ev, chaine: 0, duree: 240 + L.length * 140 });
      }
      return F;
    }

    _derouler(F, echange, lance) {
      let chaine = 0;
      for (let garde = 0; garde < 200; garde++) {
        const g = lance ? [] : this.groupes();
        if (!lance && !g.length) { if (this._chute(F) || this._glisser(F) || this._sauver(F) || this._fondre(F)) continue; break; }
        chaine++;
        F.push(this._effacer(g, lance, echange, chaine));
        lance = null; echange = null;
        const f0 = F.length; this._chute(F);
        while (this._glisser(F) || this._sauver(F) || this._fondre(F)) this._chute(F);
        if (this.niveau.doux) this._doux(F, f0);
      }
    }
    /* « doux: .5 » (tout un monde, monde.js) : moins de combos tout seuls. Quand un jeton neuf finit un alignement par pur hasard, une fois sur deux un jeton neuf de cet alignement tombe d'une autre sorte. Tout est décidé avant de dessiner la chute : rien ne change à l'écran. Une sorte demandée par le but n'est jamais retirée. Sans ce champ, pas un seul tirage de plus */
    _doux(F, f0) {
      const N = new Set(); for (let q = f0; q < F.length; q++) if (F[q].nees) F[q].nees.forEach(id => N.add(id)); if (!N.size) return;
      const but = new Set(this.buts.filter(b => b.t === 'piece' && b.reste > 0).map(b => b.k));
      for (const G of this.groupes()) { const C = G.c.filter(i => { const o = this.p[i]; return o && o.t === 'n' && N.has(o.id) && !but.has(o.k); }); if (!C.length || this.r() >= this.niveau.doux) continue; let ok = false;
        for (const i of this.r.melange(C)) { const o = this.p[i], k0 = o.k; for (const k of this.r.melange(this.sortes.slice())) { if (k === k0) continue; o.k = k; if (!this.groupes().some(g => g.c.includes(i) || g.c.some(j => G.c.includes(j)))) { ok = true; break; } } if (ok) break; o.k = k0; } }
    }
    _compte(t, k, ev) {
      for (const b of this.buts) if (b.t === t && (b.k == null || b.t === 'objet' || b.k === k) && b.reste > 0) { b.reste--; if (ev) ev.but = this.buts.indexOf(b); return true; }
      return false;
    }
    /* une vague d'effacement : combinaisons et spéciales, réglées dans l'ordre du temps */
    _effacer(groupes, lance, echange, chaine) {
      const ev = [], file = [], vu = new Set(), protege = new Set(), parties = new Set(), vises = new Set();
      let eff = 0, ordre = 0, fin = 0, trouve = false; const route0 = this.route(); const refus = new Set(), marche = [], tiges = new Map(), boules = new Set(), phares = new Set(), reculs = new Map(), prises = new Set(); let servi = false; const but = (t, e, n) => { const b = this.buts.find(b => b.t === t); if (b) { if (n != null) b.reste = n; else b.reste = Math.max(0, b.reste - 1); e.but = this.buts.indexOf(b); e.reste_ = b.reste; } };
      const push = e => { e.o_ = ordre++; let i = file.length; while (i > 0 && (file[i - 1].t > e.t || (file[i - 1].t === e.t && file[i - 1].o_ > e.o_))) i--; file.splice(i, 0, e); };
      const dit = e => { ev.push(e); fin = Math.max(fin, e.t + (e.d || 0)); return e; };
      const couche = (i, t) => { if (this.nacre[i] > 0) { this.nacre[i]--; const e = dit({ t, type: 'nacre', i, reste: this.nacre[i] }); if (!this.nacre[i]) this._compte('nacre', null, e); } };
      // un coup sur une case. « cle » évite de compter deux fois le même effet sur le même obstacle
      const frapper = (i, t, cle, direct, sauf, sorte) => {
        if (i < 0 || !this.on[i]) return;
        const o = this.p[i], kk = cle + ':' + (o && o.t === 'g' ? 'g' + o.id : i);
        if (vu.has(kk)) return; vu.add(kk);
        if (this.verrou[i]) {
          if (!direct && this.verrou[i] === 'w') return;    // l'algue ne lâche que si on aligne sa pièce
          if (this.vi && this._viMaille(i, t, cle, vu, protege, dit)) return;
          if (this.serre && this.serre[this.attache[i]] > 1) { const c = this.attache[i]; if (vu.has(cle + 's' + c)) { protege.add(i); return; } vu.add(cle + 's' + c); this.serre[c]--; protege.add(i); dit({ t, type: 'desserre', i, g: c, reste: this.serre[c] }); return; } // une racine bien serrée lâche d'abord un peu
          const v = this.verrou[i]; this.verrou[i] = ''; protege.add(i);
          this.lache = true; const e = dit({ t, type: 'verrou', i, v, g: this.attache ? this.attache[i] : undefined }); this._compte('verrou', v, e); if (this.attache && this.attache[i]) this.attache.forEach((c, j) => { if (c === this.attache[i] && this.verrou[j]) { this.verrou[j] = ''; protege.add(j); this._compte('verrou', v, dit({ t: t + 60, type: 'verrou', i: j, v, g: c })); } }); /* libérer l'une libère les autres */ return;
        }
        if (o && o.t === 'o') { if (o.n <= 0 || o.o === 'roche' || o.o === 'coquille') return;
          if (this.vi && this._viFrappe(o, i, t, cle, direct, vu, dit)) return;
          if (o.o === 'ver' && sorte && sorte !== o.k) { if (!refus.has(i)) { refus.add(i); dit({ t, type: 'refus', i, id: o.id }); } return; }
          if (o.o === 'anemone') { if (i !== this.clown || trouve) { dit({ t, type: 'fremit', i, id: o.id }); return; } if (this.niveau.toque) { /* « toque: 2 » : la porte est fermée, il faut frapper deux fois */ if (this.frappe === cle) return; this.frappe = cle; if ((this.toc = (this.toc || 0) + 1) < this.niveau.toque) { dit({ t, type: 'toque', i, id: o.id, reste: this.niveau.toque - this.toc }); return; } this.toc = 0; } trouve = true; const L = []; this.p.forEach((q, j) => { if (q && q.o === 'anemone' && j !== i) L.push(j); }); const loin = L.filter(j => j !== this.clownAvant); const face = this.niveau.enface ? loin.filter(j => this.x(j) < (this.w - 1) / 2 !== this.x(i) < (this.w - 1) / 2) : []; /* « enface » : toujours de l'autre côté du plateau */ if (this.niveau.voisine) { const Z = loin.length ? loin : L, d = j => Math.hypot(this.x(j) - this.x(i), this.y(j) - this.y(i)), m = Math.min(...Z.map(d)); face.push(...Z.filter(j => d(j) < m + .3)); } /* « voisine » : la cachette d'à côté */ const j = this.r.dans(face.length ? face : loin.length ? loin : L); this.clownAvant = i; this.clown = j; const e = dit({ t, type: 'clown', i, vers: j, id: o.id, d: 700 }); if (this._compte('clown', null, e) && this.buts.some(b => b.t === 'clown' && !b.reste)) { e.fin = true; e.vers = i; this.clown = -1; } return; } // la dernière fois, il ne se cache plus : il s'en va
          if (o.o === 'ermite') { marche.push([o, t]); return; }
          if (o.o === 'perroquet') { let j = -1, m = 1e9; this.p.forEach((q, k) => { if (q && q.o === 'roche') { const d = Math.hypot(this.x(k) - this.x(i), this.y(k) - this.y(i)); if (d < m - .01) { m = d; j = k; } } }); if (j < 0) return; const e = dit({ t, type: 'croque', i, id: o.id, vers: j, idv: this.p[j].id, d: 620 }); if (--this.p[j].n > 0) { e.fele = 1; return; } this.p[j] = null; this._compte('roche', null, e); return; }
          if (o.o === 'amie') return;
          if (o.o === 'sauteur') { if (direct) marche.push([o, t, 2]); return; }
          if (o.o === 'racine') { const R = this.racines[o.R]; if (!this.libre(R) || R.P.indexOf(i) < R.len - (this.niveau.bout || 1)) { if (!refus.has(o.R)) { refus.add(o.R); dit({ t, type: 'retient', i, R: o.R }); } return; } const n = reculs.get(R) || new Set(); if (n.has(cle) || n.size > 0) return; n.add(cle); reculs.set(R, n); return; }
          if (o.o === 'lampe') { phares.add(o); return; }
          if (o.o === 'gousse') { // une guirlande n'éclate que ses deux bouts allumés, sans exception (Naka, 27 déc.) : une pièce spéciale allume seulement le bout qu'elle touche, et ne fait rien au milieu
            const l = o.l; if (!o.ferme) { if (!direct && !refus.has(i)) { refus.add(i); dit({ t, type: 'refus', i, id: o.id }); } return; } o.ferme = false; const reste = this.p.some(q => q && q.o === 'gousse' && q.l === l && q.ferme);
            if (reste) { but('guirlande', dit({ t, type: 'fleurit', i, id: o.id, d: 420 }), this._boutons()); return; }
            const d = new Map([[i, 0]]), F = [i]; while (F.length) { const j = F.shift(); for (const k of this.voisins4(j)) if (!d.has(k) && this.p[k] && this.p[k].o === 'gousse' && this.p[k].l === l) { d.set(k, d.get(j) + 1); F.push(k); } } const L = [...d.entries()].map(([j, n]) => ({ i: j, id: this.p[j].id, n })); for (const q of L) this.p[q.i] = null; const e = dit({ t, type: 'guirlande', i, l, L, d: Math.max(...L.map(q => q.n)) * 75 + 620 }); but('guirlande', e, this._boutons()); return; }
          if (o.o === 'rideau') { const l = o.l, c = 'cran' + cle; if (l !== Math.min(...Object.keys(this.crans).filter(k => this.crans[k] > 0 && this._suite(k, l)).map(Number)) || vu.has(c + l)) return; vu.add(c + l); this.crans[l]--; const L = []; this.p.forEach((q, j) => { if (q && q.o === 'rideau' && q.l === l) L.push({ i: j, id: q.id }); }); const e = dit({ t, type: 'rideau', i, l, L, reste: this.crans[l], d: this.crans[l] ? 340 : 640 }); if (!this.crans[l]) for (const q of L) this.p[q.i] = null; but('rideau', e); return; }
          if (o.o === 'tige') { const n = tiges.get(o.tige) || new Set(); if (n.has(cle) || n.size > (this.niveau.lent ? 0 : 1)) return; n.add(cle); tiges.set(o.tige, n); push({ t: t + 90 + (n.size - 1) * 320, type: 'pousse', tige: o.tige }); return; }
          if (o.o === 'loutre') { if (direct) marche.push([o, t, 1]); return; }
          o.n--; if (this.niveau.oublie || (this.niveau.referme && o.o === 'huitre')) { o.vue = this.coups; o.oubli = 0; } if (this.sable0 && o.o === 'sable') this.creuse = true; const e = dit({ t, type: 'obstacle', i, id: o.id, o: o.o, reste: o.n }); if (o.n <= 0) { if (o.o === 'huitre') { this.p[i] = { id: this.idSuivant++, t: 'n', k: 'p' }; e.donne = this.p[i]; protege.add(i); } else if (LIBERE[o.o]) { this.p[i] = null; if (o.o === 'encre') this.touchee = true; } this._compte(o.o, null, e); if (this.cache[i]) this._compte('objet', null, e); if (this.tres.length) for (const T of this.tres) if (!T.trouve && T.L.includes(i) && !T.L.some(j => this.p[j] && this.p[j].o === 'sable')) { T.trouve = true; this._compte('tresor', null, dit({ t: t + 120, type: 'trouve', q: this.tres.indexOf(T), k: T.k, i, d: 900 })); } } else if (o.ks) { o.k = o.ks[o.max - o.n]; e.veut = o.k; } return; }
        if (o && o.g === 'crabe') { if (o.n <= 0) return; if (servi || sorte !== o.veut) { if (!servi && (sorte || direct) && !refus.has(o.i)) { refus.add(o.i); dit({ t, type: 'refus', i: o.i, id: o.id }); } return; } /* seul un alignement de la bonne sorte compte, jamais une pièce spéciale (Naka, 26 déc.) */ servi = true; o.n--; const k = o.veut; if (o.n) o.veut = this._envie(k); const e = dit({ t, type: 'servi', i: o.i, par: i, id: o.id, k, veut: o.n ? o.veut : null, reste: o.n, max: o.max, d: 620 }); but('voeu', e, o.n); return; }
        if (o && o.g === 'geante') { if (this.lueurDe === this.coups || o.n <= 0) return; this.lueurDe = this.coups; /* une lumière par coup joué autour, alignement ou pièce spéciale : la même chose */ o.n--; const e = dit({ t, type: 'ouvre', i: o.i, par: i, id: o.id, reste: o.n, max: o.max, d: 560 }); but('geante', e, o.n); return; }
        if (o && o.g === 'roue') { this._viFrappe(o, i, t, cle, direct, vu, dit); return; }
        if (o && o.g === 'narval') { if (vu.has('narval' + o.id)) return; vu.add('narval' + o.id); /* un seul cristal par vague : il fait un aller-retour à la fois */ const [X, Y] = [this.x(o.i) + .5, this.y(o.i) + .5]; let j = -1, m = 1e9; this.p.forEach((q, k) => { if (q && q.o === 'roche') { const d = Math.hypot(this.x(k) - X, this.y(k) - Y); if (d < m - .01) { m = d; j = k; } } }); if (j < 0) return; const e = dit({ t, type: 'croque', g: 'narval', i: o.i, id: o.id, vers: j, idv: this.p[j].id, d: 620 }); if (--this.p[j].n > 0) { e.fele = 1; return; } this.p[j] = null; this._compte('roche', null, e); return; }
        if (o && o.g === 'benitier') { if (o.n <= 0) return; o.n--; const e = dit({ t, type: 'benitier', i: o.i, id: o.id, reste: o.n, max: o.max, d: o.n ? 340 : 900 }); if (o.n) return; const L = [o.i, o.i + 1], s = this.niveau.donne ? this.r.dans(['dau', 'tor', 'glo']) : null; e.donne = L.map((j, q) => { const z = s && !q ? this._spec(s, this.r() < .5 ? 'h' : 'v') : { id: this.idSuivant++, t: 'n', k: 'p' }; this.p[j] = z; protege.add(j); return z; }); this._compte('benitier', null, e); return; }
        if (o && o.t === 'g') { o.n--; if (this.niveau.oublie) { o.vue = this.coups; o.oubli = 0; } const e = dit({ t, type: 'maille', g: o.g, i: o.i, par: i, id: o.id, reste: Math.max(0, o.n), max: o.max }); const bou = this.niveau.bouffees, vent = () => { const x0 = this.x(o.i), y0 = this.y(o.i), Z = [], g = x0 < this.w / 2, Y = [y0, y0 + 1, this.on.some((q, j) => q && this.y(j) === y0 - 1 && Math.abs(this.x(j) - x0) < 4) ? y0 - 1 : y0 + 2]; for (const y of Y) for (let x = 0; x < this.w; x++) { const j = this.a(x, y); if (j >= 0 && this.p[j] !== o) Z.push([j, 260 + Math.max(0, g ? x - x0 - 1 : x0 - x) * 70]); } e.vent = { Y, s: g ? 1 : -1 }; e.d = 300 + this.w * 70; fin = Math.max(fin, t + e.d); zone(Z, t); }; /* « bouffees » : une éponge accrochée au bord souffle sur le côté toutes les n touches, et vide trois rangées */ if (bou && o.n > 0 && o.n % bou === 0) vent(); if (o.n <= 0) { for (const j of [o.i, o.i + 1, o.i + this.w, o.i + this.w + 1]) this.p[j] = null; e.libre = true; e.g = o.g; this._compte(o.g, null, e); if (bou) vent(); else if (o.g === 'eponge') { const x0 = this.x(o.i), y0 = this.y(o.i), Z = []; for (let b = -2; b < 4; b++) for (let a = -2; a < 4; a++) { const j = this.a(x0 + a, y0 + b); if (j >= 0) Z.push([j, 430 + Math.max(a < 0 ? -a : a - 1, b < 0 ? -b : b - 1) * 90]); } if (this.niveau.souffle) for (let b = y0 + 4; b < this.h; b++) for (const a of [x0, x0 + 1]) { const j = this.a(a, b); if (j >= 0) Z.push([j, 430 + (b - y0 - 1) * 90]); } /* « souffle » : une éponge perchée vide aussi tout ce qui est sous elle */ zone(Z, t); } } return; }
        if (o && o.t === 'm') { boules.add(o); return; }
        if (!direct) return;
        if (protege.has(i)) return;
        if (!o) { couche(i, t); return; }
        if (o.t === 'b') { dit({ t, type: 'bebe', i, id: o.id }); return; }
        if (o.t === 's') { if (o !== sauf && !parties.has(o.id)) { parties.add(o.id); push({ t: t + T.depart, type: 'spec', i, o }); } return; }
        this.p[i] = null; const e = dit({ t, type: 'part', i, id: o.id, k: o.k }); this._compte('piece', o.k, e); couche(i, t);
      };
      const rangee = (i, d) => { const L = [], x0 = this.x(i), y0 = this.y(i); if (d === 'h') for (let x = 0; x < this.w; x++) { const j = this.a(x, y0); if (j >= 0) L.push([j, Math.abs(x - x0) * T.rangee]); } else for (let y = 0; y < this.h; y++) { const j = this.a(x0, y); if (j >= 0) L.push([j, Math.abs(y - y0) * T.rangee]); } return L; };
      const carre = (i, r) => { const L = [], x0 = this.x(i), y0 = this.y(i); for (let y = y0 - r; y <= y0 + r; y++) for (let x = x0 - r; x <= x0 + r; x++) { const j = this.a(x, y); if (j >= 0) L.push([j, Math.max(Math.abs(x - x0), Math.abs(y - y0)) * T.anneau]); } return L; };
      const zone = (L, t) => { const c = 'e' + (eff++); for (const [j, dt] of L) push({ t: t + dt, type: 'coup', i: j, c }); };
      const retire = o => { const i = this.p.indexOf(o); if (i >= 0) { this.p[i] = null; couche(i, 0); } };
      const voler = (i, t, porte) => {
        const j = this._cible(vises, porte); if (j < 0) return; vises.add(j);
        const dist = Math.hypot(this.x(i) - this.x(j), this.y(i) - this.y(j)), d = T.vol + dist * 34;
        dit({ t, type: 'tortue', i, vers: j, d, porte: porte ? { s: porte.s, d: porte.d } : null });
        if (porte) push({ t: t + d, type: 'effet', i: j, s: porte.s, dir: porte.d });
        else push({ t: t + d, type: 'coup', i: j, c: 'e' + (eff++) });
      };
      const presente = () => { const n = {}; this.p.forEach((o, i) => { if (o && o.t === 'n') n[o.k] = (n[o.k] || 0) + 1; }); let k = null, m = 0; for (const q of this.sortes.concat(Object.keys(n))) if ((n[q] || 0) > m) { m = n[q]; k = q; } return k; };
      const effet = (s, i, dir, t, k) => {
        if (s === 'dau') { dit({ t, type: 'dauphin', i, dir, d: Math.max(this.w, this.h) * T.rangee }); zone(rangee(i, dir), t); }
        else if (s === 'glo') { dit({ t, type: 'globe', i, r: 1, d: T.gonfle + 160 }); zone(carre(i, 1), t + T.gonfle); }
        else if (s === 'tor') voler(i, t, null);
        else if (s === 'per') {
          const q = k || presente(); const L = []; this.p.forEach((o, j) => { if (o && o.t === 'n' && o.k === q) L.push(j); });
          this.r.melange(L); dit({ t, type: 'perle', i, k: q, vers: L, pas: T.perle, d: 260 + L.length * T.perle });
          { const v = 'v' + eff, c = 'e' + (eff++); L.forEach((j, m) => push({ t: t + 260 + m * T.perle, type: 'coup', i: j, c, v, k: q })); } // chaque pièce prise touche aussi ce qui est à côté d'elle (Naka, 27 déc.)
        }
      };

      // les combinaisons
      if (chaine < 2 && groupes.length) { const C = groupes.flatMap(g => g.c); this.cote = C.reduce((s, i) => s + this.x(i), 0) / C.length; }
      groupes.forEach((g, q) => {
        const nais = this._naissance(g, echange), c = 'g' + q, dans = new Set(g.c), bords = new Set();
        const e = dit({ t: 0, type: 'groupe', k: g.k, c: g.c.slice(), nait: nais });
        for (const i of g.c) for (const j of this.voisins4(i)) if (!dans.has(j)) bords.add(j);
        for (const i of g.c) frapper(i, 0, c, true);
        for (const j of bords) frapper(j, 40, c, false, null, g.k);
        if (nais) { const o = this._spec(nais.s, nais.d); this.p[nais.i] = o; protege.add(nais.i); dit({ t: 0, type: 'nait', i: nais.i, o, c: g.c.slice() }); }
      });
      // les spéciales
      for (const l of lance || []) { if (l.o) parties.add(l.o.id); push(l); }
      let tours = 0;
      while (file.length && tours++ < 6000) {
        const e = file.shift(), t = e.t;
        if (e.type === 'coup') { const o = this.p[e.i]; frapper(e.i, t, e.c, true); if (e.v && o && this.p[e.i] !== o) { prises.add(e.i); for (const j of this.voisins4(e.i)) { const q = this.p[j]; if (q && q.g === 'crabe') continue; /* lui veut un vrai alignement */ if (q && q.o === 'gousse' && q.ferme) { if (vu.has(e.v + 'l' + q.l)) continue; vu.add(e.v + 'l' + q.l); } /* un seul bout de guirlande par perle */ frapper(j, t + 40, e.v, false, null, e.k); } } }
        else if (e.type === 'pousse') { // la tige gagne une case ; une spéciale qui s'y trouvait part toute seule
          const i = this.p.findIndex(q => q && q.o === 'tige' && q.tige === e.tige && q.haut), o = this.p[i], j = i >= 0 ? this.a(this.x(i), this.y(i) - 1) : -1; if (j < 0 || (this.p[j] && this.p[j].t !== 'n' && this.p[j].t !== 's')) continue; const q = this.p[j];
          if (q && q.t === 's' && !parties.has(q.id)) { parties.add(q.id); dit({ t, type: 'part-spec', i: j, id: q.id, s: q.s }); effet(q.s, j, q.d, t); } o.haut = false; const n = this.p[j] = { id: this.idSuivant++, t: 'o', o: 'tige', n: 1, max: 1, tige: e.tige, haut: true }, fini = this.a(this.x(j), this.y(j) - 1) < 0; if (this.niveau.oublie) n.vue = this.coups; if (fini) this.p.forEach(q => { if (q && q.tige === e.tige) q.n = 0; });
          const v = dit({ t, type: 'grandit', i, j, id: o.id, o: n, idq: q && q.t === 'n' ? q.id : null, fini, d: 420 }); but('tige', v);
        }
        else if (e.type === 'banc') { dit({ t, type: 'banc', y: e.y, d: 900 }); const L = []; for (let x = 0; x < this.w; x++) { const j = this.a(x, e.y); if (j >= 0) L.push([j, 150 + x * 60]); } zone(L, t); }
        else if (e.type === 'effet') { effet(e.s, e.i, e.dir, t); push({ t, type: 'coup', i: e.i, c: 'e' + (eff++) }); }
        else if (e.type === 'spec') { if (this.p[e.i] === e.o) { this.p[e.i] = null; couche(e.i, t); } dit({ t, type: 'part-spec', i: e.i, id: e.o.id, s: e.o.s }); effet(e.o.s, e.i, e.o.d, t, e.k); }
        else if (e.type === 'transforme') {
          const o = this.p[e.i];
          if (o && o.t === 'n' && !this.verrou[e.i]) { const s = this._spec(e.s, this.r() < .5 ? 'h' : 'v'); this.p[e.i] = s; parties.add(s.id); this._compte('piece', o.k, dit({ t, type: 'transforme', i: e.i, de: o.id, k: o.k, o: s })); push({ t: e.part, type: 'spec', i: e.i, o: s }); }
          else frapper(e.i, t, 'e' + (eff++), true);
        }
        else if (e.type === 'combo') {
          const { A, B, i, j } = e, S = [A.s, B.s].sort().join('+');
          parties.add(A.id); parties.add(B.id); retire(A); retire(B);
          dit({ t, type: 'combo', i, j, s: S, ida: A.id, idb: B.id, sa: A.s, sb: B.s, d: 200 });
          const t1 = t + 200;
          if (S === 'dau+dau') { dit({ t: t1, type: 'dauphin', i, dir: 'h', d: 400 }); dit({ t: t1, type: 'dauphin', i, dir: 'v', d: 400 }); zone([...rangee(i, 'h'), ...rangee(i, 'v')], t1); }
          else if (S === 'dau+glo') {
            const L = [], x0 = this.x(i), y0 = this.y(i);
            for (let q = -1; q <= 1; q++) {
              if (y0 + q >= 0 && y0 + q < this.h) { const b = (y0 + q) * this.w + x0; L.push(...rangee(b, 'h')); dit({ t: t1, type: 'dauphin', i: b, dir: 'h', d: 400 }); }
              if (x0 + q >= 0 && x0 + q < this.w) { const b = y0 * this.w + x0 + q; L.push(...rangee(b, 'v')); dit({ t: t1, type: 'dauphin', i: b, dir: 'v', d: 400 }); }
            }
            zone(L, t1);
          }
          else if (S === 'glo+glo') { dit({ t: t1, type: 'globe', i, r: 2, d: T.gonfle + 200 }); zone(carre(i, 2), t1 + T.gonfle); }
          else if (S === 'tor+tor') for (let q = 0; q < 3; q++) voler(i, t1 + q * 90, null);
          else if (S === 'per+per') { dit({ t: t1, type: 'marée', i, d: 700 }); zone(this.on.map((o, q) => o ? [q, Math.hypot(this.x(q) - this.x(i), this.y(q) - this.y(i)) * 60] : null).filter(Boolean), t1); }
          else if (S.includes('per')) {
            const o = A.s === 'per' ? B : A, k = presente(), L = []; this.p.forEach((q, m) => { if (q && q.t === 'n' && q.k === k) L.push(m); }); this.r.melange(L);
            dit({ t: t1, type: 'perle', i, k, vers: L, pas: T.transforme, d: 260 + L.length * T.transforme });
            const debut = t1 + 260 + L.length * T.transforme + 220;
            L.forEach((m, q) => push({ t: t1 + 260 + q * T.transforme, type: 'transforme', i: m, s: o.s, part: debut + q * 70 }));
          }
          else { const porte = A.s === 'tor' ? B : A; voler(i, t1, porte); }
        }
      }
      // la loutre nage dans une case qu'on vient de vider à côté d'elle, une fois par vague ; en cascade, elle attend
      { const i = this.p.findIndex(q => q && q.o === 'loutre'); if (i >= 0 && !this.gagne()) { const o = this.p[i], V = new Set([...groupes.flatMap(g => g.c), ...prises]), voie = route0; let L = this.voisins4(i).filter(j => V.has(j) && !(this.p[j] && this.p[j].t !== 'n' && this.p[j].t !== 's')); const pousse = marche.some(m => m[2]); if (!L.length && pousse) { const n = this._chemin(i); L = this.voisins4(i).filter(j => (!this.p[j] || this.mobile(j)) && this._chemin(j) < n); }
        if (voie.length > 2 && !L.includes(voie[1]) && [...voie.slice(1, -1), ...this.voisins4(voie[voie.length - 1])].some(j => V.has(j))) L.push(voie[1]); // jouer sur son chemin doré ou à côté de son amie l'appelle aussi
        { const n = this._chemin(i); L = L.filter(j => this._chemin(j) < n || (chaine < 2 && this._chemin(j) === n)); } // jamais en arrière ; en cascade, seulement si ça la rapproche
        if (L.length) { const j = L.map(j => [this._chemin(j), j]).sort((a, b) => a[0] - b[0])[0][1], q = this.p[j]; this.p[j] = o; this.p[i] = q; const e = dit({ t: Math.max(fin, 160), type: 'nage', i, j, id: o.id, idj: q ? q.id : null, d: 420 }); { const c = this._chemin(); but('loutre', e, c + this._apres()); } } } }
      // les racines reculent d'une case par alignement joué contre leur bout, deux au plus par vague
      for (const [R, C] of reculs) { let n = 0; for (const c of C) { void c; if (!R.len) break; const i = this._recule(R), e = dit({ t: Math.max(eff ? 200 : 60, 60) + n * 260, type: 'recule', i, R: this.racines.indexOf(R), reste: R.len, d: 380 }); this._compte('racine', null, e); n++; } }
      // le poisson-archer : un jet pour chaque colonne où des pièces viennent de partir, une fois par coup ; la graine pendue au-dessus tombe
      if (this.pend.length) { const X = new Set(ev.filter(e => e.type === 'part' || e.type === 'transforme').map(e => this.x(e.i))), T = []; for (const G of this.pend) if (X.has(G.x) && !this.jete.has(G.x)) { this.jete.add(G.x); G.n--; const e = dit({ t: 90, type: G.n ? 'arrose' : 'graine', x: G.x, i: this.sommet(G.x), n: G.n, max: G.max, d: G.n ? 380 : 560 }); if (!G.n) { G.k--; e.k = G.k; G.n = G.max; this._compte('graine', null, e); } T.push(G); } this.pend = this.pend.filter(G => G.k > 0); }
      // le poisson sauteur saute dans une case qu'on vient de vider à côté de lui ; il va où l'on joue, et en cascade seulement si ça le rapproche
      { const i = this.mares.length ? this.p.findIndex(q => q && q.o === 'sauteur') : -1; if (i >= 0 && !this.gagne()) { const o = this.p[i], V = new Set([...groupes.flatMap(g => g.c), ...prises]), n = this.sauts(i), bon = j => !this.p[j] || this.p[j].t === 'n' || this.p[j].t === 's'; let L = this.voisins4(i).filter(j => V.has(j) && bon(j)).map(j => [this.sauts(j), j]); if (!L.length && marche.some(m => m[2] === 2)) L = this.voisins4(i).filter(j => bon(j) && !this.verrou[j]).map(j => [this.sauts(j), j]).filter(q => q[0] < n); if (chaine > 1) L = L.filter(q => q[0] < n);
        if (L.length) { L.sort((a, b) => a[0] - b[0]); const [m, j] = L[0], q = this.p[j]; this.p[j] = o; this.p[i] = q; const e = dit({ t: Math.max(eff ? fin : 0, 170), type: m < n ? 'saute' : 'sautille', i, j, id: o.id, idj: q ? q.id : null, d: 460 }); if (!m) { e.arrive = this.mare; e.d = 760; this._compte('sauteur', null, e); if (this.mare < this.mares.length - 1) this.mare++; else if (this.suite > 0 || this.gagne() || this.niveau.temps) { if (this.niveau.temps && !this.gagne()) e.repos = 1; else { this.p[j] = null; e.part = 1; this.revient = this.suite > 0; } } } } } }
      // le poisson-lampe avance vers le noir et éclaire autour de lui, une fois par vague
      for (const o of phares) { const i = this.p.indexOf(o); if (i < 0) continue; const j = this.phare(i); if (j < 0) continue; let a = i, z = j; for (let pas = 0; pas < 1 && z >= 0; pas++) { const q = this.p[z]; this.p[z] = o; this.p[a] = q; const L = this.eclat(z).filter(k => this.ombre[k]); for (const k of L) this.ombre[k] = false; const e = dit({ t: (pas ? fin : Math.max(eff ? fin : 0, 160)), type: 'eclaire', i: a, j: z, id: o.id, idj: q ? q.id : null, L, d: 380 }), b = this.buts.find(b => b.t === 'ombre'); if (b) { b.reste -= L.length; e.but = this.buts.indexOf(b); } a = z; z = this.phare(a); } }
      // les pelotes roulent d'une case vers leur plus proche voisine
      const poussees = new Set(); if (this.niveau.laines) this._viBoules(boules);
      for (const o of boules) { const i = this.p.indexOf(o), j = i >= 0 && !poussees.has(o) ? this.roule(i) : -1; if (j < 0) continue; const q = this.p[j]; if (this.niveau.laines && q && q.t === 'm') { if (this.voisins4(j).some(k => this.p[k] && this.p[k].t === 'm' && this.p[k].k === q.k)) continue; poussees.add(q); } /* de couleurs mêlées, au fond : celle qu'on vient de sauter ne ressaute pas aussitôt, et deux sœurs qui se touchent ne se séparent plus */ this.p[j] = o; this.p[i] = q; dit({ t: Math.max(160, eff ? fin : 160), type: 'roule', i, j, id: o.id, idj: q ? q.id : null, d: 340 }); }
      // les ermites marchent quand tout a fini d'éclater : un pas par combinaison, deux au plus par vague
      const pas = new Map(); let tm = Math.max(fin, 160);
      for (const [o, , lo] of marche) { if (lo) continue; const n = pas.get(o) || 0; if (n > 1) continue; pas.set(o, n + 1); const i = this.p.indexOf(o); if (i < 0 || o.vers == null || i === o.vers) continue; const j = o.P ? o.P[o.k + 1] : i + o.sens, q = this.p[j], arrive = j === o.vers, essai = !arrive && o.P && q && q.o === 'coquille'; if (!arrive && !essai && q && q.t !== 'n' && q.t !== 's') continue;
        if (this.niveau.oublie) { if (o.dep == null) o.dep = i; o.vue = this.coups; o.oubli = 0; } this.p[j] = o; this.p[i] = arrive || essai ? null : q; const e = dit({ t: tm + n * 300, type: 'pas', i, j, id: o.id, idj: q ? q.id : null, arrive, d: arrive || essai ? 620 : 300 }); if (o.P) { o.k++; if (essai) e.essai = q.essai; const z = o.P[o.k + 1]; if (z != null && this.x(z) !== this.x(j)) o.sens = this.x(z) < this.x(j) ? -1 : 1; } this._compte('pas', null, e); if (arrive) o.n = 0; }
      if (this.vi) this._viVague(ev, dit);
      return { t: 'efface', ev, chaine, duree: fin };
    }
    /* deux crans se suivent-ils ? Chaque pan du rideau a sa dizaine d'écart : on ne compare que les crans du même pan */
    _suite(a, b) { const P = this.pans === undefined ? this.niveau.pans : this.pans; return !P || P.some(p => p.includes(+a) && p.includes(+b)); }
    /* la case qui aide le plus l'objectif (tortue) */
    _cible(vises, porte) {
      const note = new Array(this.on.length).fill(-1);
      const veut = t => this.buts.find(b => b.t === t && b.reste > 0);
      for (let i = 0; i < this.on.length; i++) {
        if (!this.on[i] || vises.has(i)) continue; const o = this.p[i];
        if (!o || o.t === 'b' || o.t === 's' || o.t === 'm') { if (this.nacre[i] && veut('nacre') && (!o || o.t !== 'b')) note[i] = 6; continue; }
        if (o.t === 'o' && (o.n <= 0 || o.o === 'roche' || o.o === 'coquille' || o.o === 'amie' || (o.o === 'anemone' && i !== this.clown))) continue; // un corail déjà fleuri, une roche
        let s = o.t === 'n' ? 1 : 2;
        if (this.nacre[i] && veut('nacre') && !this.verrou[i]) s += 12;
        if (o.t === 'n' && !this.verrou[i] && this.buts.some(b => b.t === 'piece' && b.k === o.k && b.reste > 0)) s += 8;
        if (this.verrou[i]) s += veut('verrou') ? 13 : 3;
        if (o.t === 'o' && (veut({ anemone: 'clown', perroquet: 'roche', ermite: 'pas', gousse: 'guirlande', lampe: 'ombre' }[o.o] || o.o) || (this.cache[i] && veut('objet')))) s += 14;
        if (this.vi) s = Math.max(0, s + this._viNote(o, i)); if (o.g === 'benitier') s += 15; if (o.o === 'racine') { const R = this.racines[o.R]; s = this.libre(R) && R.P.indexOf(i) >= R.len - (this.niveau.bout || 1) ? 18 : 0; } if (o.o === 'sauteur') s = 9; if (this.pend.some(G => G.x === this.x(i) && !(this.jete && this.jete.has(G.x)))) s += 7;
        if (o.g === 'crabe') continue; // une spéciale ne lui donne rien
        if (o.g === 'narval' && veut('roche')) s += 14;
        if (o.t === 'g' && veut(o.g)) s += 15;
        if (o.o === 'rideau' && o.l !== Math.min(...Object.keys(this.crans).filter(k => this.crans[k] > 0 && this._suite(k, o.l)).map(Number))) s = 0;
        note[i] = s;
      }
      if (veut('bebe') || veut('pelote')) this.p.forEach((o, i) => { if (!o || (o.t !== 'b' && o.t !== 'm')) return; if (o.t === 'm' && !this.p.some((q, j) => q && q.t === 'm' && this.y(j) > this.y(i))) return; let q = this.dessous(i), n = 0; while (q >= 0 && n < 4) { if (note[q] >= 0) note[q] += (this.verrou[q] || (this.p[q] && this.p[q].t === 'o' && this.p[q].n > 0) ? 16 : 11) - n * 2; q = this.dessous(q); n++; } });
      if (porte && porte.s !== 'tor') {
        const base = note.slice();
        for (let i = 0; i < note.length; i++) if (base[i] >= 0) {
          let s = 0; const x = this.x(i), y = this.y(i);
          if (porte.s === 'glo') { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const j = this.a(x + a, y + b); if (j >= 0) s += Math.max(0, base[j]); } }
          else if (porte.d === 'h') for (let a = 0; a < this.w; a++) { const j = this.a(a, y); if (j >= 0) s += Math.max(0, base[j]); }
          else for (let b = 0; b < this.h; b++) { const j = this.a(x, b); if (j >= 0) s += Math.max(0, base[j]); }
          note[i] = s;
        }
      }
      const m = Math.max(...note); if (m < 0) return -1;
      return this.r.dans(note.map((v, i) => v === m ? i : -1).filter(i => i >= 0));
    }

    // ---------- chute : case par case, tout droit, en biais quand un obstacle bouche la colonne.
    // Une pièce traverse les trous du plateau case par case elle aussi : « passe » contient celles qui sont dans un trou.
    _chute(F) {
      const chemins = new Map(), nees = [], w = this.w, n = this.on.length, p = this.p, passe = new Array(n).fill(null);
      const haut = [], bas = []; for (let x = 0; x < w; x++) { let a = -1, b = -1; for (let y = 0; y < this.h; y++) if (this.on[y * w + x]) { if (a < 0) a = y; b = y; } haut.push(a); bas.push(b); }
      const trou = i => !this.on[i] && this.y(i) > haut[i % w] && this.y(i) < bas[i % w];
      const tombe = i => this.mobile(i);
      // y a-t-il de quoi remplir la case i en venant tout droit d'en haut ?
      const nourrie = i => { for (let j = i - w; j >= 0; j -= w) { if (this.on[j]) { if (p[j]) return tombe(j); } else if (passe[j]) return true; else if (j < haut[i % w] * w) return true; } return true; };
      // places libres sous un trou, moins les pièces déjà en route
      const demande = i => { let d = 0; for (let j = i; j < n; j += w) { if (this.on[j]) { if (p[j]) break; d++; } else if (j !== i && passe[j]) d--; } return d; };
      const va = (o, de, vers, tick) => { let c = chemins.get(o.id); if (!c) chemins.set(o.id, c = { id: o.id, o, de, pas: [] }); c.pas.push([tick, vers]); };
      let tick = 0, rien = false;
      while (!rien && tick < 600) {
        rien = true; const bouge = new Set();
        const pose = (o, de, i) => { if (this.on[i]) p[i] = o; else passe[i] = o; bouge.add(o.id); va(o, de, i, tick); rien = false; };
        for (let y = this.h - 1; y >= 0; y--) for (let q = 0; q < w; q++) {
          const x = (tick + y) % 2 ? w - 1 - q : q, i = y * w + x, vide = trou(i);
          if (vide ? passe[i] : (!this.on[i] || p[i])) continue;
          if (y === haut[x]) { const o = this._neuve(x); nees.push(o.id); pose(o, -1, i); continue; }
          const j = i - w;
          if (vide && demande(i) <= 0) continue;
          if (this.on[j]) { if (p[j] && tombe(j) && !bouge.has(p[j].id) && !(vide && this.pentes && p[j].t === 'b')) { const o = p[j]; p[j] = null; pose(o, j, i); continue; } }
          else if (passe[j]) { if (!bouge.has(passe[j].id)) { const o = passe[j]; passe[j] = null; pose(o, j, i); } continue; }
          if (vide || nourrie(i)) continue;
          for (const dx of (tick % 2 ? [1, -1] : [-1, 1])) {
            const d = this.a(x + dx, y - 1); if (d < 0 || !p[d] || !tombe(d) || bouge.has(p[d].id)) continue;
            const sous = this.dessous(d); if (sous >= 0 && !p[sous]) continue;
            const o = p[d]; p[d] = null; pose(o, d, i); break;
          }
        }
        if (!rien) { tick++; continue; }
        // plus rien ne bouge, mais une case reste vide sous un obstacle, sans passage en biais : une pièce venue du dessus glisse devant lui
        let plus = 0; for (let x = 0; x < w; x++) {
          let i = -1; for (let y = this.h - 1; y >= 0 && i < 0; y--) { const j = y * w + x; if (this.on[j] && !p[j]) i = j; } if (i < 0) continue;
          let j = i - w; while (j >= 0 && !(this.on[j] && p[j] && tombe(j))) j -= w; if (j >= 0 && p[j].t === 'b') continue;
          let o, de; if (j >= 0) { o = p[j]; de = j; p[j] = null; } else { o = this._neuve(); nees.push(o.id); de = -1; j = haut[x] * w + x - w; }
          let k = 0; for (let c = j + w; c <= i; c += w) va(o, de, c, tick + k++); p[i] = o; plus = Math.max(plus, k); rien = false;
        }
        tick += plus;
      }
      if (!chemins.size) return false;
      F.push({ t: 'chute', ticks: tick, chemins: [...chemins.values()], nees });
      return true;
    }
    _sauver(F) {
      const ev = [];
      this.p.forEach((o, i) => { if (o && o.t === 'b' && this.dessous(i) < 0 && (!this.niveau.sorties || this.niveau.sorties.includes(this.x(i)))) { this.p[i] = null; const e = { i, id: o.id, b: o.b }; if (o.pr) e.pr = o.pr; this._compte('bebe', o.b, e); ev.push(e); if (this.suite > 0) { this.suite--; this.arrive++; } } });
      if (ev.length) F.push({ t: 'sauve', ev });
      return ev.length > 0;
    }

    // ---------- les bébés jouent une fois, après le coup
    _tourDesBebes(F, avant) {
      const ev = [];
      const L = this.p.map((o, i) => i).filter(i => this.p[i] && this.p[i].t === 'b').sort((a, b) => b - a);
      for (const i0 of L) {
        const o = this.p[i0]; if (!o || o.t !== 'b') continue;
        const i = i0, d = avant.get(o.id); if (d == null) continue;
        const x = this.x(i), y = this.y(i), tombe = y > this.y(d);
        if (o.b === 'caneton') {
          if (i !== d) continue;
          const j = this.a(x + 1, y), q = j >= 0 ? this.p[j] : null;
          if (q && q.t === 'n' && !this.verrou[j]) { this.p[j] = null; ev.push({ b: o.b, id: o.id, i, fait: 'mange', j, idj: q.id, k: q.k }); }
          else ev.push({ b: o.b, id: o.id, i, fait: 'attend' });
        } else if (tombe) continue;
        else if (this.niveau.choix && this.dessous(i) < 0) { // au milieu, sans sortie dessous : elle va du côté où l'on vient de jouer
          const s = this.cote != null && this.cote < x ? -1 : this.cote != null && this.cote > x ? 1 : 0, j = s ? this.a(x + s, y) : -1;
          if (j >= 0 && this.mobile(j) && (this.p[j].t === 'n' || this.p[j].t === 's')) { const q = this.p[j]; this.p[j] = o; this.p[i] = q; ev.push({ b: o.b, id: o.id, i, fait: 'marche', j, idj: q.id }); }
          else ev.push({ b: o.b, id: o.id, i, fait: 'attend' });
        }
        else if (o.b === 'poulpe' || this.niveau.remonte) { // « remonte » : tout ce qui doit descendre flotte, et remonte d'une case s'il n'est pas descendu
          const j = this.a(x, y - 1);
          if (j >= 0 && this.mobile(j) && this.p[j].t !== 'b') { const q = this.p[j]; this.p[j] = o; this.p[i] = q; ev.push({ b: o.b, id: o.id, i, fait: 'monte', j, idj: q.id }); }
          else ev.push({ b: o.b, id: o.id, i, fait: 'attend' });
        } else if (o.b === 'crabe' || this.niveau.derive) { // « derive » : le courant pousse les bouteilles de côté, comme marche un crabe
          const j = this.a(x + (o.sens || 1), y); // il va là où il regardait, et nulle part ailleurs
          if (j >= 0 && this.mobile(j) && (this.p[j].t === 'n' || this.p[j].t === 's')) { const q = this.p[j]; this.p[j] = o; this.p[i] = q; ev.push({ b: o.b, id: o.id, i, fait: 'marche', j, idj: q.id }); }
          else ev.push({ b: o.b, id: o.id, i, fait: 'attend' });
        } else if (o.b === 'manchot') {
          o.glaces = (o.glaces || []).filter(j => this.verrou[j] === 'g');
          const C = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const j = this.a(x + a, y + b); if (j >= 0 && j !== i && this.p[j] && this.p[j].t === 'n' && !this.verrou[j]) C.push(j); }
          if (o.glaces.length < 3 && C.length) { const j = this.r.dans(C); this.verrou[j] = 'g'; o.glaces.push(j); ev.push({ b: o.b, id: o.id, i, fait: 'gele', j }); }
          else ev.push({ b: o.b, id: o.id, i, fait: 'attend' });
        }
      }
      if (!ev.length) return;
      F.push({ t: 'bebes', ev });
      if (ev.some(e => e.fait !== 'attend' && e.fait !== 'gele')) this._derouler(F, null, null);
    }

    // ---------- le lieu joue après les bébés : les bulles montent, l'encre s'étend, le courant pousse
    _tourDuLieu(F) {
      const w = this.w, ev = [];
      // chaque bulle échange sa place avec la pièce au-dessus d'elle ; tout en haut, elle attend
      if (this.niveau.tourne) { // ou elle tourne autour du milieu du plateau, comme une aiguille de montre
        const cx = (w - 1) / 2, cy = (this.h - 1) / 2, B = []; this.p.forEach((o, i) => { if (o && o.o === 'bulle') B.push(i); });
        for (const i of B) { const o = this.p[i], dx = this.x(i) - cx, dy = this.y(i) - cy, H = [Math.sign(-dy), 0], V = [0, Math.sign(dx)]; for (const [a, b] of Math.abs(dy) >= Math.abs(dx) ? [H, V] : [V, H]) { if (!a && !b) continue; const j = this.a(this.x(i) + a, this.y(i) + b), q = j >= 0 ? this.p[j] : null; if (!q || !this.mobile(j) || q.t === 'b' || this.voisins4(j).some(k => k !== i && this.p[k] && this.p[k].o === 'bulle')) continue; this.p[j] = o; this.p[i] = q; ev.push({ fait: 'flotte', i, j, id: o.id, idj: q.id }); break; } }
      } else if (this.niveau.descend) { // ou elle descend du plafond, une rangée par coup ; tout en bas, elle attend. Mêmes règles : jamais deux collées, jamais dans une cheminée
        for (let i = this.on.length - w - 1; i >= 0; i--) { const o = this.p[i]; if (!o || o.o !== 'bulle') continue; const j = this.on[i + w] ? i + w : -1, q = j >= 0 ? this.p[j] : null; if (j < 0 || !this.mobile(j) || q.t === 'b') continue; const cote = [-1, 1].filter(d => this.x(j) + d >= 0 && this.x(j) + d < w && this.on[j + d]); if (!cote.length || cote.some(d => this.p[j + d] && this.p[j + d].o === 'bulle') || (this.on[j + w] && this.p[j + w] && this.p[j + w].o === 'bulle')) continue; this.p[j] = o; this.p[i] = q; ev.push({ fait: 'flotte', i, j, id: o.id, idj: q.id }); }
      } else
      for (let i = w; i < this.on.length; i++) { const o = this.p[i]; if (!o || o.o !== 'bulle') continue; const j = this.on[i - w] ? i - w : -1, q = j >= 0 ? this.p[j] : null; if (j < 0 || !this.mobile(j) || q.t === 'b') continue; const cote = [-1, 1].filter(d => this.x(j) + d >= 0 && this.x(j) + d < w && this.on[j + d]); if (!cote.length || cote.some(d => this.p[j + d] && this.p[j + d].o === 'bulle')) continue; /* jamais deux bulles collées ni une bulle dans une cheminée : rien ne passerait plus dessous */ this.p[j] = o; this.p[i] = q; ev.push({ fait: 'flotte', i, j, id: o.id, idj: q.id }); }
      // de nouvelles bulles remontent du fond, deux au plus par coup, tant qu'il en reste à venir
      if (this.bulles0 && this.suite > 0) for (let q = 0; q < 2 && this.suite > 0; q++) { if (this.p.filter(o => o && o.o === 'bulle').length >= this.bulles0) break; const V = []; for (let x = 0; x < w; x++) { if (this.niveau.cheminees && !this.niveau.cheminees.includes(x)) continue; /* « cheminees » : elles ne sortent que de ces colonnes */ let i = -1; for (let k = this.h - 1; k >= 0 && i < 0; k--) { const y = this.niveau.descend ? this.h - 1 - k : k; if (this.on[y * w + x]) i = y * w + x; } if (i >= 0 && this.p[i] && this.p[i].t === 'n' && !this.verrou[i] && !this.voisins4(i).some(j => this.p[j] && this.p[j].o === 'bulle')) V.push(i); } if (!V.length) break; const i = this.r.dans(V), de = this.p[i].id, o = this.p[i] = { id: this.idSuivant++, t: 'o', o: 'bulle', n: 1, max: 1 }; this.suite--; ev.push({ fait: 'nouvelle', i, de, o }); }
      // de nouvelles huîtres se posent ailleurs, une par coup, tant qu'il en reste à venir
      if (this.huitres0 && this.suite > 0 && this.p.filter(o => o && o.o === 'huitre').length < this.huitres0) { const V = []; this.p.forEach((o, i) => { if (o && o.t === 'n' && !this.verrou[i] && this.y(i) > 1 && this.a(this.x(i), this.y(i) - 1) >= 0 && this.voisins4(i).length > 2 && !this.rond.length && ![-1, 0, 1].some(b => [-1, 0, 1].some(a => { const j = this.a(this.x(i) + a, this.y(i) + b); return j >= 0 && this.p[j] && this.p[j].o === 'huitre'; }))) V.push(i); }); /* « cercle » : elles ne se posent qu'aux places du début */ for (const i of this.rond) if (this.p[i] && this.p[i].t === 'n' && !this.verrou[i]) V.push(i); if (V.length) { const i = this.r.dans(V), de = this.p[i].id, o = this.p[i] = { id: this.idSuivant++, t: 'o', o: 'huitre', n: this.niveau.fois || 2, max: this.niveau.fois || 2 }; if (this.niveau.bercent) { o.x0 = this.x(i); o.ne = this.coups; } /* elle commence à se balancer au coup suivant */ this.suite--; ev.push({ fait: 'nouvelle', i, de, o }); } }
      // une autre méduse vient à une place du début, une par coup, tant qu'il en reste à venir
      if (this.meduses0 && this.suite > 0 && this.p.filter(o => o && o.o === 'dragon').length < this.meduses0.length) { const V = this.meduses0.filter(i => this.p[i] && this.p[i].t === 'n' && !this.verrou[i] && !this.voisins4(i).some(j => this.p[j] && this.p[j].o === 'dragon')); if (V.length) { const i = this.r.dans(V), de = this.p[i].id, o = this.p[i] = { id: this.idSuivant++, t: 'o', o: 'dragon', n: 2, max: 2, x0: this.x(i) }; this.suite--; ev.push({ fait: 'nouvelle', i, de, o }); } }
      // une nouvelle guirlande se tend à la place d'une autre, une par coup, tant qu'il en reste à venir
      if (this.suite > 0) { const G = Object.keys(this.guirlandes).filter(l => this.guirlandes[l].every(i => this.p[i] && this.p[i].t === 'n' && !this.verrou[i])); if (G.length) { const l = this.r.dans(G), L = this.guirlandes[l]; this.suite--; for (const i of L) { const de = this.p[i].id; ev.push({ fait: 'nouvelle', i, de, o: this.p[i] = { id: this.idSuivant++, t: 'o', o: 'gousse', n: 1, max: 1, l: +l } }); } for (const i of L) { const o = this.p[i]; o.bout = o.ferme = this.bout(i); } } }
      // l'encre : deux coups de suite sans la toucher, et une tache de plus ; jamais plus qu'au départ
      if (this.encre0) { const E = []; this.p.forEach((o, i) => { if (o && o.o === 'encre') E.push(i); }); this.oubli = this.touchee ? 0 : this.oubli + 1; this.touchee = false;
        if (this.oubli >= (this.niveau.vite ? 1 : 2) && E.length && E.length < this.encre0) { const V = [...new Set(E.flatMap(i => this.voisins4(i)))].filter(j => this.p[j] && this.p[j].t === 'n' && !this.verrou[j]); if (V.length) { const j = this.r.dans(V), de = this.voisins4(j).find(k => E.includes(k)), avant = this.p[j], o = this.p[j] = { id: this.idSuivant++, t: 'o', o: 'encre', n: 1, max: 1 }; this.oubli = 0; const b = this.buts.findIndex(b => b.t === 'encre'); if (b >= 0) this.buts[b].reste++; ev.push({ fait: 'etend', i: de, j, idj: avant.id, o, but: b }); } } }
      // « oublie: n » : ce qui est commencé et qu'on n'a pas touché depuis n coups revient d'un cran (ver, corail, méduse, éponge, bernard-l'ermite). La pastille compte
      if (this.niveau.oublie) { const vus = new Set(), b = this.buts.findIndex(b => b.t === 'pas'); this.p.slice().forEach((o, i) => { if (!o || vus.has(o) || !this.entame(o, i) || o.vue === this.coups) return; vus.add(o); o.oubli = (o.oubli || 0) + 1; if (o.oubli < this.niveau.oublie) return; o.oubli = 0;
        if (o.o === 'ermite') { const j = i - o.sens, q = this.p[j]; if (!q || !this.mobile(j) || (q.t !== 'n' && q.t !== 's')) return; this.p[j] = o; this.p[i] = q; if (b >= 0) this.buts[b].reste++; ev.push({ fait: 'balance', i, j, id: o.id, idj: q.id, but: b }); return; }
        if (o.o === 'tige') { const d = this.p[i + this.w], k = this.buts.findIndex(b => b.t === 'tige'); d.haut = true; d.vue = this.coups; this.p[i] = null; if (k >= 0) this.buts[k].reste++; ev.push({ fait: 'replie', i, id: o.id, but: k }); return; } // la grande algue perd sa dernière case
        o.n++; ev.push(o.t === 'g' ? { fait: 'degonfle', i: o.i, id: o.id, reste: o.n } : { fait: 'referme', i, id: o.id }); }); }
      // « referme: n » : une huître entrouverte qu'on oublie n coups se referme. Rien n'est perdu pour le but
      if (this.niveau.referme) this.p.forEach((o, i) => { if (!o || o.o !== 'huitre' || o.n >= o.max || o.n <= 0 || o.vue === this.coups) return; o.oubli = (o.oubli || 0) + 1; if (o.oubli < this.niveau.referme) return; o.oubli = 0; o.n = o.max; ev.push({ fait: 'referme', i, id: o.id }); });
      // « repousse: n » : une racine commencée qu'on oublie n coups regagne une case, là où est une pièce libre ; jamais plus qu'au départ
      if (this.niveau.repousse) this.racines.forEach((R, k) => { if (!this.libre(R) || R.len >= R.max || R.vue === this.coups) return; R.oubli = Math.min(this.niveau.repousse, (R.oubli || 0) + 1); if (R.oubli < this.niveau.repousse) return; const i = R.P[R.len], q = this.p[i]; if (!q || q.t !== 'n' || this.verrou[i]) return; R.oubli = 0; R.len++; const o = this.p[i] = { id: this.idSuivant++, t: 'o', o: 'racine', n: 1, max: 1, R: k }, b = this.buts.findIndex(b => b.t === 'racine'); if (b >= 0) this.buts[b].reste++; ev.push({ fait: 'repousse', i, R: k, o, de: q.id, reste: R.len, but: b }); });
      // « rattrape: n » : n coups de suite sans rien libérer, et le filet reprend une pièce d'une de ses places ; jamais plus qu'au départ
      if (this.niveau.rattrape) { if (!this.filet0) this.filet0 = this.niveau.verrou.flatMap((l, y) => [...l].map((c, x) => (c === 'w' ? y * w + x : -1)).filter(i => i >= 0)); this.repit = this.lache ? 0 : (this.repit || 0) + 1; this.lache = false; if (this.repit >= this.niveau.rattrape) { const V = this.filet0.filter(i => !this.verrou[i] && this.p[i] && this.p[i].t === 'n' && this.voisins4(i).some(j => this.verrou[j])); if (V.length) { const i = this.r.dans(V), b = this.buts.findIndex(b => b.t === 'verrou'); this.verrou[i] = 'w'; this.repit = 0; if (b >= 0) this.buts[b].reste++; ev.push({ fait: 'rattrape', i, but: b }); } } }
      // « coule: n » : n coups de suite sans toucher au sable, et une case déjà dégagée se recouvre ; jamais plus qu'au départ
      if (this.sable0) { this.calme = this.creuse ? 0 : this.calme + 1; this.creuse = false; if (this.calme >= this.niveau.coule) { const V = this.on.map((_, i) => i).filter(i => this.sable0[i] && this.p[i] && this.p[i].t === 'n' && !this.verrou[i] && this.voisins4(i).some(j => this.p[j] && this.p[j].o === 'sable')); if (V.length) { const j = this.r.dans(V), de = this.voisins4(j).find(k => this.p[k] && this.p[k].o === 'sable'), avant = this.p[j], o = this.p[j] = { id: this.idSuivant++, t: 'o', o: 'sable', n: 1, max: 1 }; this.calme = 0; const b = this.buts.findIndex(b => b.t === 'sable' || b.t === 'objet' && this.cache[j]); if (b >= 0) this.buts[b].reste++; ev.push({ fait: 'coule', i: de, j, idj: avant.id, o, but: b }); } } }
      for (const [y, sens] of this.courants) { const L = []; for (let x = 0; x < w; x++) if (this.on[y * w + x]) L.push(y * w + x); const P = L.map(i => this.p[i]); if (P.every((o, k) => o && this.mobile(L[k]))) { const n = L.length, va = P.map((o, k) => { const m = (k + sens + n) % n; return { id: o.id, de: L[k], vers: L[m], tour: Math.abs(m - k) > 1 }; }); va.forEach((q, k) => { this.p[q.vers] = P[k]; }); ev.push({ fait: 'courant', y, sens, va }); } }
      // la ronde : les pièces qui entourent le grand coquillage avancent toutes d'une case, comme une danse
      if (this.ronde) { const L = this.ronde, P = L.map(i => this.p[i]), n = L.length; if (P.every((o, k) => o && this.mobile(L[k]))) { const va = P.map((o, k) => ({ id: o.id, de: L[k], vers: L[(k + 1) % n] })); va.forEach((q, k) => { this.p[q.vers] = P[k]; }); ev.push({ fait: 'ronde', va }); } }
      // la houle : tous les dragons feuillus se balancent d'une case, ensemble, un coup à droite, un coup à gauche
      if (this.houle && !this.repose(this.coups)) { const D = []; this.p.forEach((o, i) => { if (this.berce(o) && o.ne !== this.coups) D.push(i); }); for (const i of this.houle > 0 ? D.slice().reverse() : D) { const o = this.p[i], j = this.prochaine(i); if (j < 0) continue; const q = this.p[j]; this.p[j] = o; this.p[i] = q; ev.push({ fait: 'balance', i, j, id: o.id, idj: q.id }); } this.houle = -this.houle; }
      // la mangrove : les graines du lot suivant, un autre poisson sauteur, le morceau de nacre suivant
      if (!this.pend.length && this.lots.length) { this.pend = this.lots.shift(); ev.push({ fait: 'pend', L: this.pend.map(G => ({ ...G })) }); }
      if (this.beni && this.suite > 0) { const V = this.beni.filter(i => [i, i + 1].every(j => this.p[j] && this.p[j].t === 'n' && !this.verrou[j])); if (V.length) { const i = this.r.dans(V), de = this.p[i].id, de2 = this.p[i + 1].id, o = this.p[i] = this.p[i + 1] = { id: this.idSuivant++, t: 'g', g: 'benitier', W: 2, H: 1, n: 3, max: 3, i }; this.suite--; ev.push({ fait: 'nouvelle', i, de, de2, o }); } }
      if (this.revient) { const i = this.nid; if (this.p[i] && this.p[i].t !== 'o') { this.revient = false; this.suite--; const de = this.p[i].id, o = this.p[i] = { id: this.idSuivant++, t: 'o', o: 'sauteur', n: 1, max: 1 }; this.mare = 0; ev.push({ fait: 'nouvelle', i, de, o }); } }
      if (this.morceau && this.nacre.filter(Boolean).length <= (this.niveau.souple || 0)) { const L = this._morceau(); if (L.length) ev.push({ fait: 'allume', L, k: this.morceau }); }
      if (this.vi) this._viLieu(ev, F);
      if (!ev.length) return; F.push({ t: 'lieu', ev }); this._derouler(F, null, null);
    }

    /* où ira ce dragon après le prochain coup (-1 : il restera là) */
    /* « oublie » : est-ce commencé, et pas fini ? */ entame(o, i) { return !!this.niveau.oublie && o.n > 0 && (o.o === 'ermite' ? o.vers != null && !o.P && o.dep != null && o.dep !== i : o.o === 'tige' ? !!o.haut && !!this.p[i + this.w] && this.p[i + this.w].tige === o.tige : (o.g === 'eponge' || /^(ver|corail|dragon)$/.test(o.o)) && o.n < o.max); }
    /* « bercent: 2 » : la marée ne berce qu'un coup sur deux, le premier est calme */ repose(coup) { return this.niveau.bercent === 2 && coup % 2 === 1; }
    prochaine(i) { const o = this.p[i], x1 = o.x0 + (this.houle > 0 ? 1 : 0); if (this.x(i) === x1) return -1; const j = this.a(x1, this.y(i)), q = j >= 0 && this.p[j]; return q && !this.verrou[j] && (q.t === 'n' || q.t === 's') ? j : -1; }

    /* « temps » (niveau à plusieurs temps, comme le 78) : quand toutes les lumières du temps en cours sont allumées, le suivant commence tout de suite, sur le même plateau.
       temps : [{ n: lumières de ce temps, plateau: la nouvelle forme (de nouvelles cases s'ouvrent, jamais l'inverse), ronde: 1 (les pièces autour du coquillage tournent), dons: 'dau tor' (pièces spéciales offertes) }] */
    seuil(k) { let s = 0; for (let j = 0; j <= k; j++) s += this.vrais && this.vrais[j] != null ? this.vrais[j] : this.niveau.temps[j].n; return s; }
    /* ce qui vient encore après le temps en cours, dans l'unité du but */ _apres() { return this.niveau.temps ? this.niveau.temps.slice(this.tempsOu + 1).reduce((a, S) => a + S.n, 0) : 0; }
    get tempsOu() { return this.niveau.temps ? this.tps || 0 : 0; }
    /* Pour tous les gestes. En plus de la nouvelle forme et des cadeaux : pose (mêmes lignes que le plateau : une lettre met là un bébé ou un obstacle, un espace ne change rien), liens (guirlandes, crans), suite (combien viennent encore pendant ce temps),
       cache et objet (le prochain objet à trouver), va (le vieux crabe change de place : [colonne, rangée]). n est compté dans l'unité du but (bébés, cases de sable, cadeaux, touches, bouts). */
    _temps(F) {
      const T = this.niveau.temps; if (!T) return; const k = this.tempsOu, b = this.buts[0], fait = this.geante != null ? this.p[this.geante].max - this.p[this.geante].n : b.n - b.reste; if (k + 1 >= T.length || fait < this.seuil(k)) return; const S = T[k + 1], w = this.w, neuves = [], dons = [], pose = []; this.tps = k + 1;
      if (S.plateau) { const on = this.on.slice(); S.plateau.forEach((l, y) => [...l].forEach((c, x) => { const i = y * w + x; if (c !== '.' && !on[i]) { on[i] = true; neuves.push(i); } })); this.on = on; if (neuves.length) this._emplir(neuves); }
      let va = null; if (S.va && this.vieux != null) { // le vieux crabe change de place ; les pièces de son nouveau coin prennent l'ancien
        const de = this.vieux, j = S.va[1] * w + S.va[0], g = this.p[de], bouge = []; for (let b = 0; b < 2; b++) for (let a = 0; a < 3; a++) { const A = de + a + b * w, B = j + a + b * w, o = this.p[B], q = neuves.indexOf(B); this.p[A] = o; this.p[B] = g; if (q >= 0) neuves[q] = A; else bouge.push({ id: o.id, vers: A }); } this.vieux = g.i = j; va = { id: g.id, de, vers: j, bouge }; }
      if (S.va && this.vieux == null) { // l'amie de la loutre change de coin ; le chemin se mesure de là où est la loutre
        const i = this.p.findIndex(o => o && o.o === 'amie'); let j = S.va[1] * w + S.va[0]; if (this.p[j] && this.p[j].o === 'loutre') j++; const o = this.p[i], q = this.p[j]; this.p[j] = o; this.p[i] = q; F.push({ t: 'lieu', ev: [{ fait: 'cachette', i, j, id: o.id, idj: q ? q.id : null }] }); (this.vrais = this.vrais || {})[k + 1] = this._chemin(); b.reste = this._chemin() + this._apres(); b.n = this.seuil(k) + b.reste; }
      const vil = this.vi ? this._viTemps(S, neuves) : null; if (S.pose) S.pose.forEach((l, y) => [...l].forEach((c, x) => { let i = y * w + x, a = this.p[i]; if (a && a.t === 'm' && c in LAINES && c !== ' ') { /* une pelote est déjà là : la nouvelle se pose à la case libre la plus proche, le but les compte toutes */ let m = 99; this.p.forEach((q, j) => { const d = Math.abs(this.x(j) - x) + Math.abs(this.y(j) - y); if (q && q.t === 'n' && !this.verrou[j] && d < m) { m = d; i = j; } }); a = this.p[i]; } if (c === ' ' || c === '_' || c === '.' || !this.on[i] || (a && a.t !== 'n' && a.t !== 's')) return; let o; if (BEBES[c]) o = { id: this.idSuivant++, t: 'b', b: BEBES[c] }; else if (c in LAINES) o = { id: this.idSuivant++, t: 'm', m: 1, k: LAINES[c] }; else if (c === 'j' || c === 'x') return; else if (c === 'J' || c === 'z') { /* une éponge (2 × 2) ou un grand bénitier (2 × 1) de plus */ const L = c === 'J' ? [i, i + 1, i + w, i + w + 1] : [i, i + 1], q = c === 'J' ? S.mailles || this.niveau.mailles || 6 : 3; if (L.some(j => !this.on[j])) return; const g = c === 'J' ? { id: this.idSuivant++, t: 'g', g: 'eponge', n: q, max: q, i } : { id: this.idSuivant++, t: 'g', g: 'benitier', W: 2, H: 1, n: 3, max: 3, i }; if (c === 'z') { if (!pose.some(e => e.o.g === 'benitier')) { this.beni = []; this.suite = S.suite || 0; } this.beni.push(i); } for (const j of L) { const b = this.p[j]; this.p[j] = g; const z = neuves.indexOf(j); if (z >= 0) neuves.splice(z, 1); pose.push({ i: j, de: b ? b.id : null, o: g }); } return; } else { const O = OBSTACLES[c]; o = { id: this.idSuivant++, t: 'o', o: O[0], n: O[1], max: O[1] }; if (O[2]) o.k = O[2]; if (o.o === 'corail' && this.niveau.fois) o.n = o.max = this.niveau.fois; if (o.o === 'ver' && this.niveau.vers) o.n = o.max = this.niveau.vers; if (S.liens) o.l = +S.liens[y][x]; if (o.o === 'ver') { if (this.niveau.vers) o.n = o.max = this.niveau.vers; if (this.niveau.change) { o.ks = [o.k]; while (o.ks.length < o.max) o.ks.push(this.r.dans(this.sortes.filter(k => k !== o.ks[o.ks.length - 1]))); } } } this.p[i] = o; const j = neuves.indexOf(i); if (j >= 0) neuves.splice(j, 1); pose.push({ i, de: a ? a.id : null, o }); }));
      if (S.pose) { this._poseTemps(S, pose); } if (S.liens && pose.some(e => e.o.o === 'rideau')) { this.crans = {}; for (const e of pose) if (e.o.o === 'rideau') this.crans[e.o.l] = S.tours || this.niveau.tours || 2; this.pans = S.pans || null; }
      let mang; if (S.racines || S.pendues || S.mares || S.objets || S.attaches) { const pris0 = this._mangrove(S, neuves); mang = { racines: S.racines ? this.racines.map((R, q) => ({ q, P: R.P, ordre: R.ordre })).slice(-S.racines.length) : null, retire: pris0, pend: S.pendues ? this.pend.map(G => ({ ...G })) : null, mares: S.mares || null, objets: S.objets ? this.tres.map(T => ({ ...T })) : null, att: S.attaches ? { L: this.attache.slice(), v: this.verrou.slice(), s: this.serre ? { ...this.serre } : null } : null }; }
      if (S.banc) this._annonce(mang.apres = []);
      if (S.cache && !S.objets) { this.cache = this.on.map((o, i) => !!S.cache[this.y(i)] && S.cache[this.y(i)][this.x(i)] === '1'); }
      const pris = new Set(this.geante != null ? this.autourG() : []); for (const d of S.dons ? S.dons.split(' ') : []) { const V = []; this.p.forEach((q, i) => { if (q && q.t === 'n' && !this.verrou[i] && !pris.has(i) && !dons.some(e => Math.abs(this.x(e.i) - this.x(i)) + Math.abs(this.y(e.i) - this.y(i)) < 4)) V.push(i); }); if (!V.length) break; const i = this.r.dans(V), de = this.p[i].id, q = this.p[i] = this._spec(d, d === 'dau' ? this.r.dans(['h', 'v']) : undefined); dons.push({ i, de, o: q }); const j = neuves.indexOf(i); if (j >= 0 && this.geante == null) neuves.splice(j, 1); }
      if (S.ronde) this.ronde = this.autourG(); F.push({ t: 'temps', k: k + 1, neuves: neuves.map(i => ({ i, o: this.p[i] })), dons, pose, cache: S.cache ? this.cache : null, objet: S.objet || null, va, liens: S.liens || null, pans: S.pans || null, mang, ...(vil ? { vil } : null) }); if (mang && mang.apres) F.push(...mang.apres);
      if (this.geante == null) { this._regards(); if (this.groupes().length) this._derouler(F, null, null); }
    }
    /* ce que la pose change : les bébés qui viennent encore, et leurs colonnes */
    _poseTemps(S, pose) { const G = pose.filter(e => e.o.o === 'gousse'); if (G.length) { this.suite = S.suite || 0; this.guirlandes = {}; for (const e of G) { e.o.bout = e.o.ferme = this.bout(e.i); (this.guirlandes[e.o.l] = this.guirlandes[e.o.l] || []).push(e.i); } }
      const B = pose.filter(e => e.o.t === 'b'); if (B.length) { this.suite = S.suite || 0; this.arrive = 0; this.portes = [...new Set(B.map(e => this.x(e.i)))]; this.sorteB = B[0].o.b; if (this.niveau.rubans) this._noue(); }
      for (const e of pose) if (e.o.o === 'ermite') { const c = this.p.findIndex((q, j) => q && q.o === 'coquille' && this.y(j) === this.y(e.i) && !q.a); if (c >= 0) { e.o.vers = c; e.o.sens = c > e.i ? 1 : -1; this.p[c].a = e.o.id; } } }
    /* les seize cases autour du grand coquillage, dans le sens d'une aiguille de montre */
    autourG() { return this.anneau(this.x(this.geante) - 1, this.y(this.geante) - 1); }
    anneau(X, Y) { const w = this.w, L = []; for (let a = 0; a < 4; a++) L.push([X + a, Y]); for (let a = 0; a < 4; a++) L.push([X + 4, Y + a]); for (let a = 4; a > 0; a--) L.push([X + a, Y + 4]); for (let a = 4; a > 0; a--) L.push([X, Y + a]); return L.map(([x, y]) => y * w + x); }

    // ---------- plateau bloqué : les pièces se mélangent toutes seules, sans coûter de coup
    _debloquer(F) {
      if (this.gagne()) return false;
      // un plateau à étages : un étage sans aucun coup se mélange tout seul, sans toucher aux autres
      if (this.pentes) { let fait = false; for (const E of this._etages()) if (!this._bouge(E)) fait = this._melange(F, E.filter(i => this.p[i] && this.p[i].t === 'n' && !this.verrou[i]), () => this._bouge(E), true) || fait; if (fait) return true; }
      if (this.coupsPossibles(true).length) return false;
      const C = []; this.p.forEach((o, i) => { if (o && o.t === 'n' && !this.verrou[i]) C.push(i); });
      return this._melange(F, C, () => this.coupsPossibles(true).length > 0);
    }
    /* les cases de chaque étage, de haut en bas ; et les coups qui se jouent dans l'un d'eux */
    _etages() { const B = this.pentes.map(p => p[0]).sort((a, b) => a - b).concat(this.h - 1), L = B.map(() => []); this.on.forEach((o, i) => { if (o) L[B.findIndex(b => this.y(i) <= b)].push(i); }); return L; }
    _coupsDans(E) { return this.coupsPossibles().filter(([a, b]) => E.includes(a) && E.includes(b)); }
    _bouge(E) { return this._coupsDans(E).length > 0; }
    /* mélange les pièces des cases C jusqu'à ce que « bon » soit vrai */
    _melange(F, C, bon, etage) {
      if (!C.length) return false;
      const O = C.map(i => this.p[i]); let ok = false;
      for (let e = 0; e < 300 && !ok; e++) { const M = this.r.melange(O.slice()); C.forEach((i, q) => { this.p[i] = M[q]; }); ok = !this.groupes().length && bon(); }
      const change = [];
      if (!ok) { // mêmes pièces impossibles à débloquer : on en change la sorte
        for (let e = 0; e < 300 && !ok; e++) { C.forEach((i, q) => { this.p[i] = { id: O[q].id, t: 'n', k: this.r.dans(this.sortes) }; }); ok = !this.groupes().length && bon(); }
        C.forEach(i => change.push({ id: this.p[i].id, k: this.p[i].k }));
      }
      const pos = new Map(O.map((o, q) => [o.id, C[q]]));
      F.push({ t: 'melange', va: C.map(i => ({ id: this.p[i].id, de: pos.get(this.p[i].id), vers: i })), change, ok, etage: !!etage });
      return true;
    }

    // ---------- pour le testeur automatique
    copie(graine) {
      const q = Object.create(Partie.prototype);
      Object.assign(q, this);
      const G = new Map();
      q.p = this.p.map(o => { if (!o) return null; let c = G.get(o); if (!c) G.set(o, c = { ...o, glaces: o.glaces && o.glaces.slice() }); return c; });
      q.verrou = this.verrou.slice(); q.nacre = this.nacre.slice(); q.ombre = this.ombre.slice(); q.racines = this.racines.map(R => ({ ...R })); q.pend = this.pend.map(G => ({ ...G })); q.lots = this.lots.map(L => L.map(G => ({ ...G }))); q.tres = this.tres.map(T => ({ ...T })); q.cache = this.cache; if (this.serre) q.serre = { ...this.serre }; if (this.beni) q.beni = this.beni.slice(); if (this.vi) q.vi = this._viCopie(); q.crans = { ...this.crans }; q.buts = this.buts.map(b => ({ ...b }));
      q.r = hasard(graine == null ? this.r.etat() : graine);
      return q;
    }
    dessin() {
      let s = ''; for (let y = 0; y < this.h; y++) { for (let x = 0; x < this.w; x++) { const i = y * this.w + x, o = this.p[i]; s += !this.on[i] ? '·' : !o ? ' ' : o.t === 'n' ? o.k : o.t === 's' ? { dau: o.d === 'h' ? 'D' : 'V', tor: 'H', glo: 'G', per: 'I' }[o.s] : o.t === 'b' ? Object.keys(BEBES).find(q => BEBES[q] === o.b) : o.t === 'o' ? Object.keys(OBSTACLES).find(q => OBSTACLES[q][0] === o.o && OBSTACLES[q][2] === o.k) : o.t === 'm' ? 'o' : o.g === 'crabe' ? 'v' : o.g === 'eponge' ? 'J' : o.g === 'narval' ? 'n' : o.g === 'geante' ? 'y' : o.g === 'benitier' ? 'z' : 'K'; } s += '\n'; } return s;
    }
  }
  if (Pilotis) Pilotis(Partie); else Partie.prototype._village = function () { this.vi = null; return []; }; // les règles du village sur pilotis (pilotis.js)
  return { Partie, hasard, BEBES, TEMPS: T };
});
