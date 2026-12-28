/* Matchalot : l'affichage, les gestes et les animations. Le moteur décide, ce fichier montre.
   Trois toiles superposées : le décor (redessiné seulement quand la caméra bouge), la vie (poissons, bulles), le jeu. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f; else racine.AquaJeu = f(racine.AquaMoteur, racine.AquaDessin, racine.AquaAtlas, racine.Lieux, racine.Peintre, racine.AquaHabits); })(typeof self !== 'undefined' ? self : this, function (M, D, ATLAS, Lieux, Peintre, Habits) {
  'use strict';
  const { O, MAREE, MASQUE } = Habits;
  const { Partie, TEMPS } = M;
  // l'indice : 8 s sans rien jouer (Naka, 27 déc.) ; un tour d'indice, pause comprise ; ce qui, touché par un alignement, fait avancer un but
  const REPOS = 8000, CYCLE = 3400, AIDENT = ['obstacle', 'nacre', 'maille', 'pas', 'croque', 'fleurit', 'grandit', 'rideau', 'roule', 'nage', 'eclaire', 'ouvre', 'verrou', 'servi', 'clown', 'fusion'];
  const borne = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, u) => a + (b - a) * u;
  const E = { lin: u => u, out: u => 1 - (1 - u) ** 3, in: u => u * u, io: u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, dos: u => { const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; }, elas: u => u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(u * 13) };
  const TEINTE = { s: '#5fd6d0', t: '#ffb04a', c: '#ff7d72', p: '#e9e0ff', u: '#b48cff', a: '#86e08e', k: '#8fdcff', m: '#e3b483' };
  const DIFF = ['Normal', 'Difficile'];
  const NOMS = { s: ['coquillage', 'coquillages'], t: ['étoile', 'étoiles'], c: ['corail', 'coraux'], p: ['perle', 'perles'], u: ['oursin', 'oursins'], a: ['feuille de mer', 'feuilles de mer'], k: ['cristal', 'cristaux'], m: ['ammonite', 'ammonites'], nacre: ['case nacrée', 'cases nacrées'], huitre: ['huître', 'huîtres'], bebe: ['bébé', 'bébés'], bouteille: ['bouteille', 'bouteilles'], objet: ['case à dégager', 'cases à dégager'], sable: ['case de sable', 'cases de sable'], corail: ['corail à faire pousser', 'coraux à faire pousser'], ver: ['ver à faire sortir', 'vers à faire sortir'], clown: ['cachette à trouver', 'cachettes à trouver'], eponge: ['éponge à gonfler', 'éponges à gonfler'], pas: ['coquille à atteindre', 'coquilles à atteindre'], encre: ['tache à nettoyer', 'taches à nettoyer'], bulle: ['bulle à éclater', 'bulles à éclater'], roche: ['roche à croquer', 'roches à croquer'], hippo: ['filet', 'filet'], verrou: ['glace', 'glaces'], g: ['glace', 'glaces'], w: ['pièce à démêler', 'pièces à démêler'], guirlande: ['fleur à ouvrir', 'fleurs à ouvrir'], tige: ['algue à faire pousser', 'algues à faire pousser'], dragon: ['dragon à réveiller', 'dragons à réveiller'], rideau: ['cran à ouvrir', 'crans à ouvrir'], pelote: ['pelote à réunir', 'pelotes à réunir'], loutre: ['case à nager', 'cases à nager'], voeu: ['cadeau à donner', 'cadeaux à donner'], ombre: ['case à éclairer', 'cases à éclairer'], geante: ['lumière à allumer', 'lumières à allumer'], f: ['filet', 'filets'] };
  // une case se franchit en 104 ms au départ d'une chute, puis de plus en plus vite
  /* Le rythme de ce qui se passe tout seul après un coup. vit = vitesse de l'horloge, lire = temps où les pièces
     alignées brillent avant de partir, pause = petit repos entre deux cascades. Le geste sous le doigt n'est jamais ralenti. */
  const RYTHMES = { douce: { nom: 'Douce', vit: .56, lire: 170, pause: 90 }, normale: { nom: 'Normale', vit: .72, lire: 130, pause: 55 }, rapide: { nom: 'Rapide', vit: 1, lire: 0, pause: 0 } };
  const PAS = [0, 104]; { const a = 2 / (104 * 104), vmax = 1 / 37; let t = 104, s = 1; const tv = vmax / a, sv = .5 * a * tv * tv; for (let k = 2; k < 700; k++) { t = k <= sv ? Math.sqrt(2 * k / a) : tv + (k - sv) / vmax; PAS.push(t); } }
  const NOMS_BEBE = { caneton: 'caneton', poulpe: 'petit poulpe', tortue: 'bébé tortue', manchot: 'petit manchot', crabe: 'petit crabe', phoque: 'bébé phoque' };
  const DESCEND = ['bouteille à descendre', 'bouteilles à descendre'], FIXES = ['sable', 'corail', 'ver', 'anemone', 'ermite', 'coquille', 'encre', 'bulle', 'perroquet', 'roche', 'petits', 'gousse', 'rideau', 'tige', 'dragon', 'loutre', 'amie', 'lampe']; // FIXES : ne tombent pas à l'entrée, ils font partie du lieu
  const FONDS = {
    recif: { poissons: [['clown', .2, .1, 1], ['chirurgien', .33, .1, -1], ['clown', .47, .075, 1], ['papillon', .72, .095, -1]] },
    lagon: { poissons: [['papillon', .2, .1, 1], ['tortuem', .34, .19, -1], ['platy', .55, .085, 1], ['ange', .74, .1, -1]] },
    cristal: { poissons: [['crevette', .24, .11, 1], ['neon', .4, .1, -1], ['ange', .62, .1, 1], ['meduse', .16, .09, -1]] },
    grotte0: { poissons: [['chirurgien', .22, .09, 1], ['tortuem', .36, .18, 1], ['papillon', .56, .09, -1]] },
    grotte1: { poissons: [['clown', .28, .09, 1], ['gramma', .5, .085, -1], ['ange', .7, .1, 1]] },
    grotte2: { poissons: [['hippom', .3, .1, -1], ['coffre', .46, .09, 1], ['hippom', .55, .08, 1], ['perroquet', .2, .11, -1]] },
  };

  // les noms des dessins du récif (monde 2)
  const RECIF = { ver: o => 'ver' + o.k + (o.n > 0 && o.n === o.max ? 0 : 1), anemone: () => 'anem', ermite: o => (o.n > 0 ? 'ermite' : 'ermite2'), coquille: () => 'coquille', encre: () => 'encre', bulle: () => 'bulle', perroquet: () => 'perro', roche: o => 'roche' + o.id % 2, petits: () => 'mini0',
    // la forêt (monde 3)
    gousse: o => (o.ferme ? 'bouton' : 'gousse' + (o.bout ? 1 : 0)), rideau: () => 'rideau', tige: () => 'tige', dragon: o => 'dragon' + (o.n > 1 ? 0 : 1), loutre: () => 'loutre', amie: () => 'amie',
    // les abysses (monde 6)
    lampe: () => 'lampe' };
  const FIN = { eponge: 'tout est soufflé', clown: 'poisson trouvé', pas: 'dans sa coquille', corail: 'jardin fleuri', guirlande: 'tout est fleuri', tige: 'tout a poussé', rideau: 'rideau ouvert', pelote: 'une seule pelote', loutre: 'patte dans la patte', voeu: 'crabe comblé', verrou: 'tout est libre', ombre: 'tout est éclairé', geante: 'coquille ouverte' }; // le mot du but, une fois atteint
  // événements de la forêt : quel geste les montre
  const EFFETS = { guirlande: 'defaire', fleurit: 'fleurit', rideau: 'ecarte', grandit: 'grandit', nage: 'nage', roule: 'roule', servi: 'servi', eclaire: 'eclaire', ouvre: 'ouvre' };
  const BANC = [[.24, -.27, 1, 1], [-.22, -.13, 0, 1], [.2, .11, 0, 1], [-.17, .29, 1, 1]]; // les quatre petits poissons d'une case : [x, y, lequel, sens]
  // le bouton de pause est dessiné une fois, puis copié à chaque image
  function pastille(g, b, e) { if (!this._pastille || this._pastilleK !== this.dpr) { const c = this._pastille = this.creer(Math.ceil(64 * this.dpr), Math.ceil(60 * this.dpr)), q = c.getContext('2d'); this._pastilleK = this.dpr; q.scale(this.dpr, this.dpr); O.pause(q, 6, 10, b.tw, b.th); } g.drawImage(this._pastille, b.tx - 6, b.ty - 10 + e, this._pastille.width / this.dpr, this._pastille.height / this.dpr); }
  class Jeu {
    constructor(o) {
      this.toiles = o.toiles; this.creer = o.creer; this.img = o.images; this.sons = o.sons || { joue() { }, note() { } }; this.sortir = o.sortir || (() => { }); this.vibre = o.vibre || (() => { }); this.total = o.total || (() => 0); this.occupe = o.occupe || null; this.annonce = o.annonce || (() => { }); this.resultat = o.resultat || (() => { }); this.garder = o.garder || (() => { }); this.suivant = o.suivant || null; this.musique = o.musique || null; this.bulles_ = o.bulles || (() => 0); this.dejaEu = o.etoiles || (() => 0);
      this.reg = Object.assign({ cadeau: true, ips: false, calme: false, rythme: 'normale' }, o.reglages || {});
      this.t = 0; this.vit = 1; this.lent = 1; this.tw = []; this.combos = []; this.V = new Map(); this.fx = []; this.parts = []; this.vols = []; this.zones = []; this.blocs = []; this.R = D.alea(77);
      this.cam = { z: 0, y: 0 }; this.poissons = []; this.bulles = []; this.decorSale = true; this.W = 0; this.ips = { n: 0, t: 0, v: 0, pire: 0 }; this.peur = 0; this.plat = { x: 0, y: 0, a: 1 }; this.actif = false; this.hudA = 1;
    }

    // ---------- niveau
    lancer(niv, opt) {
      opt = opt || {}; this.niv = niv; this.diff = niv.dur ? Math.min(2, opt.diff || 1) : 1; this.essais = opt.essais || 0; this.graine = opt.graine || (Date.now() % 1e9); this.etape = opt.etape || 0; this.parEtape = opt.parEtape || []; this.portees = opt.portees || []; this.cadeau = !!opt.cadeau; this._reprise = opt.journal || null; this._forcee = opt.grille || null; this.fin = null; this.pause = false; this.bouquetOn = false; this.bouquetVa = false; this.aVenir = this.arrivees = this.enVol = 0; this.compte = null; { const v = this.niv.vue || this.etape; this.cam = { z: v > 0 ? 1 : 0, y: v > 1 ? 1 : 0 }; } this.actif = true; this.vit = 1; this.lent = 1; this.plat = { x: 0, y: 0, a: 1 }; this.hudA = 1;
      this._etape();
    }
    rythme() { return RYTHMES[this.reg.rythme] || RYTHMES.normale; }
    grille() { const g = this.et.grilles, large = this.W > this.H; if (large && g.h) return ['h', g.h]; if (!large && g.p && this.H < 720) return ['p', g.p]; return ['v', g.v || g.h]; }
    _etape() {
      const N = this.niv; this.et = N.etapes[this.etape]; const [nom, gr] = this._forcee && this.et.grilles[this._forcee] ? [this._forcee, this.et.grilles[this._forcee]] : this.grille(); this._forcee = null; this.depart = { portees: this.portees.slice(), cadeau: this.cadeau }; this.nomGrille = nom;
      this.partie = new Partie({ ...gr, sortes: this.et.sortes, buts: this.et.buts, mailles: gr.mailles || this.et.mailles }, this.graine + this.etape * 101 + this.essais * 13);
      this.vu = {}; const cc = this.diff > 1 ? N.dur : N.coups, cp = cc && (cc[nom] || cc.v || cc); this.max = cp ? cp + this.essais : 0; this.combos = [];
      this.tw.length = 0; this.fx.length = 0; this.vols.length = 0; this.V.clear(); this.sel = -1; this.prise = null; this.tampon = null; this.curseur = -1; this.fin = null; this.banniere = null;
      const p = this.partie;
      // les spéciales de l'étape d'avant descendent avec le plateau
      const libres = p.p.map((o, i) => i).filter(i => p.p[i] && p.p[i].t === 'n' && !p.verrou[i]);
      const poser = (s, d, i0) => { if (!libres.length) return; const x = i0 % p.w, y = (i0 / p.w) | 0; libres.sort((a, b) => Math.hypot(p.x(a) - x, p.y(a) - y) - Math.hypot(p.x(b) - x, p.y(b) - y)); const i = libres.shift(); p.p[i] = p._spec(s, d); return i; };
      for (const q of this.portees) poser(q.s, q.d, borne(q.y, 0, p.h - 1) * p.w + borne(q.x, 0, p.w - 1)); this.portees = [];
      if (this.cadeau) { this.iCadeau = poser('dau', 'h', ((p.h * .55) | 0) * p.w + (p.w >> 1)); this.cadeau = false; } else this.iCadeau = -1;
      // reprise d'une partie : on rejoue ses coups sans les montrer
      this.journal = []; if (this._reprise) { for (const [a, b] of this._reprise) if (p.jouer(a, b).ok) this.journal.push([a, b]); this._reprise = null; this.iCadeau = -1; }
      this.aff = p.buts.map(b => b.reste); this.affCoups = p.coups; this.aig = null; this.sableV = new Set(); this.sableSale = true; p.p.forEach((o, i) => { if (o && o.t === 'o' && o.o === 'sable') this.sableV.add(i); }); this.aSable = this.sableV.size > 0; this.objet = p.niveau.objet || null; this.ancreT = null; this.posee = false; this.raie = p.buts.some(b => b.k === 'raie'); this.raieA = 1; this.clownV = p.clown == null || p.clown < 0 ? null : { id: p.p[p.clown].id, sens: 1, a: 1 }; this.voeuV = null; this.rondeT = 0; this.flux = null; this._ouvert = null; this.nuitV = p.niveau.temps && this.niv.nuit ? p.tempsOu / (p.niveau.temps.length - 1) : 0; this.rejoints = []; this.partis = new Set(); this.finale = null; this.rideauV = {}; this.liensV = p.niveau.liens; this.pansV = p.niveau.pans || null; this.hisse = 1; this.tpsV = 0; this._rideauI = {}; for (const l in p.crans) { const n0 = p.niveau.tours || 2, n = p.crans[l]; this.rideauV[l] = { n, n0, u: n && n < n0 ? (N.voile ? .42 : .3) * (n0 - n) / Math.max(1, n0 - 1) : 0, parti: !n }; } this._voiles = null; this.foret = p.p.some(o => o && (/^(gousse|rideau|tige|dragon|loutre|lampe)$/.test(o.o) || o.b === 'crabe')) || !!p.pentes; this.enRoute = 0; this.sortieFin = 0; this.decorSale = true; this.affB = this.affB0 = this._fondDe(); { const G = new Set(p.p.filter(o => o && o.t === 'g' && o.g !== 'crabe' && o.g !== 'narval' && o.g !== 'geante')); this.affM = this.affM0 = [...G].reduce((a, o) => a + o.n, 0); if (this.journal.length) this.affM0 = (this.et.mailles || 6) * this.et.grilles[nom].plateau.join('').replace(/[^KJ]/g, '').length; } this.verrouV = p.verrou.map(v => v ? { v, s: 1, a: 1 } : null); this.nacreV = p.nacre.slice(); this.ombreV = p.ombre.slice(); this.ombreI = null;
      this._peupler(N.lieu != null ? { poissons: [] } : FONDS[N.fond === 'grotte' ? 'grotte' + (N.vue || this.etape) : N.fond] || FONDS.recif); this.nageurs = null;
      this.mettre(); this._entree();
    }
    _vis(o, i) { const p = this.partie, v = { id: o.id, o, x: p.x(i), y: p.y(i), ex: 1, ey: 1, rot: 0, a: 1, dx: 0, dy: 0, k: this._nom(o) }; this.V.set(o.id, v); return v; }
    /* « varie » (monde.js) : plusieurs dessins pour un même obstacle, pour que deux voisins ne soient jamais pareils */
    _nom(o) { const k = this._nom0(o), V = this.niv && this.niv.varie && this.niv.varie[k]; return V ? V[o.l ? (o.l - 1) % V.length : (o.id * 7 % 11) % V.length] : k; }
    /* le même choix pour un dessin posé par-dessus : le devant d'un rocher, un filet */
    _var(nom, q) { const V = this.niv.varie && this.niv.varie[nom]; return V ? V[(q * 7 % 11) % V.length] : nom; }
    /* la couleur d'une éponge : « trio » donne un dessin à chacune, dans l'ordre du plateau */
    _eponge(i) { const T = this.niv.trio; if (!T) return this._amie(i) ? 'epongeb' : 'eponge'; const p = this.partie, L = []; p.niveau.plateau.forEach((l, y) => [...l].forEach((c, x) => { if (c === 'J') L.push(y * p.w + x); })); return T[Math.max(0, L.indexOf(i)) % T.length]; }
    /* l'autre éponge du plateau, d'une autre couleur (« amie ») : celle dont le coin est le plus bas */
    _amie(i) { if (!this.niv.amie) return false; const p = this.partie, G = p.niveau.plateau.join('').lastIndexOf('J'); return i === G && G >= 0 && p.w * p.h === p.niveau.plateau.join('').length; }
    _nom0(o) { return o.t === 'n' ? o.k : o.t === 's' ? (o.s === 'dau' ? 'dau' + o.d : o.s) : o.t === 'b' ? o.b : o.t === 'o' ? (RECIF[o.o] ? RECIF[o.o](o) : o.o === 'sable' ? 'sable' : o.o === 'corail' ? 'cor' + o.id % 3 + (o.n <= 0 ? 2 : o.max - o.n === 2 ? 3 : o.max - o.n) : 'huitre' + Math.min(2, Math.max(1, o.n))) : o.t === 'm' ? 'pelote' : o.g === 'crabe' ? 'vieux0' : o.g === 'eponge' ? 'eponge0' : o.g === 'narval' ? 'narval' : o.g === 'geante' ? 'coqb' : 'hippo'; }
    /* la bouteille : combien de cases sous elle, avant le sable (0 = arrivée, ou pas de bouteille) */
    _fondDe() { const p = this.partie; let n = 0; p.p.forEach((o, i) => { if (!o || o.b !== 'bouteille') return; const v = this.V.get(o.id), y = v ? Math.round(v.y) : p.y(i); for (let j = p.x(i) + Math.max(0, y + 1) * p.w; j < p.on.length; j += p.w) if (p.on[j]) n++; }); return n; }
    _entree() {
      const p = this.partie; let fin = 0; this.bloque = true;
      p.p.forEach((o, i) => {
        if (!o || this.V.has(o.id)) return; const v = this._vis(o, o.t === 'g' ? o.i : i);
        if (o.t === 'g') { v.a = 0; this.anime(260, 420, u => { v.a = u; v.ex = v.ey = .7 + .3 * u; }, E.dos); return; }
        if (o.t === 'o' && FIXES.includes(o.o)) { if (o.o !== 'sable') { v.ex = v.ey = 0; this.anime(300 + v.x * 40, 420, u => { v.ex = v.ey = u; }, E.dos); } return; }
        const y1 = v.y, d = v.x * 26 + (p.h - 1 - y1) * 22, dur = 540; v.y = y1 - p.h; v.coupe = true; fin = Math.max(fin, d + dur);
        this.anime(d, dur, u => { v.y = mix(y1 - p.h, y1, u); }, u => 1 - (1 - u) ** 2.2, () => { v.coupe = false; this._tasse(v, .5); });
      });
      this.quand(fin * .55, () => this.sons.joue('pluie'));
      this.quand(fin + 60, () => { this.bloque = false; if (this.journal.length) this._apres(); if (this.iCadeau >= 0) this._cadeau(); this.annonce(`${this.niv.titre}. ${p.buts.map(b => p.choses(b) + ' ' + this._mot(b, p.choses(b))).join(', ')}.`); });
    }
    _cadeau() { const o = this.partie.p[this.iCadeau], v = o && this.V.get(o.id); if (!v) return; this._anneau(v.x, v.y, 1.3, '#fff6c8', 700); this._eclats(v.x, v.y, 10, '#fff0b0'); this.anime(0, 700, u => { v.ex = v.ey = 1 + Math.sin(u * Math.PI) * .32; }); this._dire('Un dauphin t’attend'); this.sons.joue('cadeau'); }
    /* le nombre écrit à côté du but : des choses que le joueur voit (bouteilles, tasses, pelotes, crans), jamais des pas ni des touches. La barre, elle, avance à chaque pas */
    _vus(b, i) { const a = this.aff[i]; if (a <= 0) return 0; if (b.t === 'pelote') return a + 1; const n = b.t === 'pas' ? [...this.V.values()].filter(v => v.o.o === 'ermite' && v.k !== 'ermite2').length : b.t === 'rideau' ? Object.values(this.rideauV).filter(R => R.n > 0).length + this.partie._cransApres(this.tpsV) : b.t === 'tige' ? this._algues_() : a; return Math.max(1, n); }
    /* les grandes algues qui n'ont pas encore atteint le haut, comme on les voit */
    _algues_() { const p = this.partie, T = {}; for (const v of this.V.values()) if (v.o.o === 'tige') { const q = T[v.o.tige]; if (!q || v.y < q.y) T[v.o.tige] = v; } return Object.values(T).filter(v => p.a(Math.round(v.x), Math.round(v.y) - 1) >= 0).length; }
    _mot(b, n) { if (this.niv.mots) return this.niv.mots[n > 1 ? 1 : 0]; if (b.k === 'bouteille') return NOMS.bouteille[n > 1 ? 1 : 0]; if (b.t === 'bebe' && NOMS_BEBE[this.niv.bebe]) { const m = NOMS_BEBE[this.niv.bebe]; return n > 1 ? m.split(' ').map(x => x + 's').join(' ') : m; } return NOMS[b.t === 'piece' || b.t === 'verrou' ? b.k : b.t][n > 1 ? 1 : 0]; }

    // ---------- horloge des animations
    anime(delai, dur, fn, ease, fini) { this.tw.push({ t0: this.t + delai, d: Math.max(1, dur), fn, e: ease || E.lin, fini }); }
    quand(delai, fn) { this.tw.push({ t0: this.t + delai, d: 0, fn: null, fini: fn }); }
    _tick(dt) {
      this.t += dt * this.vit * this.lent; const L = this.tw; this.tw = []; const garde = [];
      for (const w of L) { if (this.t < w.t0) { garde.push(w); continue; } const u = w.d ? (this.t - w.t0) / w.d : 1; if (w.fn) w.fn(w.e(u >= 1 ? 1 : u)); if (u >= 1) { if (w.fini) w.fini(); } else garde.push(w); }
      this.tw = garde.concat(this.tw);
      this.fx = this.fx.filter(f => this.t < f.t0 + f.d); this.parts = this.parts.filter(q => this.t < q.t0 + q.d); this.vols = this.vols.filter(q => !q.fini);
    }

    // ---------- petites matières : bulles, éclats, anneaux
    _bulle(x, y, n, f) { if (this.reg.calme) n = Math.ceil(n / 3); for (let q = 0; q < n && this.parts.length < 240; q++) { const a = this.R() * 6.28, v = .4 + this.R() * 1.1; this.parts.push({ g: 'b', x: x + .5, y: y + .5, vx: Math.cos(a) * v * (f || 1), vy: Math.sin(a) * v * (f || 1) - .5, r: .05 + this.R() * .1, t0: this.t + this.R() * 40, d: 420 + this.R() * 380 }); } }
    _eclats(x, y, n, c, f) { if (this.reg.calme) n = Math.ceil(n / 3); for (let q = 0; q < n && this.parts.length < 240; q++) { const a = q / n * 6.28 + this.R() * .5, v = 1.1 + this.R() * 1.3; this.parts.push({ g: 'e', x: x + .5, y: y + .5, vx: Math.cos(a) * v * (f || 1), vy: Math.sin(a) * v * (f || 1), r: .07 + this.R() * .08, c, t0: this.t, d: 360 + this.R() * 260 }); } }
    _anneau(x, y, r, c, d) { this.fx.push({ t0: this.t, d: d || 360, f: (g, u, k) => { g.globalAlpha = (1 - u) * .8; g.lineWidth = k * .12 * (1 - u) + 1; g.strokeStyle = c || '#fff'; g.beginPath(); g.arc((x + .5) * k, (y + .5) * k, k * r * (.35 + .65 * E.out(u)), 0, 7); g.stroke(); g.globalAlpha = 1; } }); }
    _tasse(v, force) { const k = borne(force, 0, 1); this.anime(0, 230, u => { const s = Math.sin(u * Math.PI * 2) * (1 - u) * .17 * k; v.ey = 1 - s; v.ex = 1 + s * .8; v.tasse = s; }, E.lin, () => { v.ex = v.ey = 1; v.tasse = 0; }); }
    /* une cascade de plus : le chiffre s'affiche au plus près, mais jamais devant une pièce, le but, les coups ou la barre (Naka, 26 déc.). Il ne retient jamais le jeu. */
    /* la bulle se pose là où le combo vient de se faire (demande de Naka, 26 déc.), une seule à la fois, et part pendant que les pièces tombent */
    _combo(n, C) { const p = this.partie, moy = f => C.reduce((s, i) => s + f(i), 0) / C.length; this.combos = []; if (n < 5) this.combos.push({ n, x: this.bx + (moy(i => p.x(i)) + .5) * this.c, y: this.by + (moy(i => p.y(i)) + .5) * this.c, t0: this.t, fin: this.t + 560 });
      // à partir de ×5, le grand cachalot saute ; s'il est déjà en l'air, seul son chiffre change
      if (n > 4) { const b = this.bond; if (b && this.t - b.t0 < 620) { b.n = n; b.tn = this.t; } else this.bond = { t0: this.t, tn: this.t, n, sens: b ? -b.sens : 1 }; } }
    _dire(t, grand) { this.banniere = { t, t0: this.t, d: grand ? 1500 : 1250, grand }; }

    // ---------- rejouer les phases du moteur
    jouer(phases, suite) {
      let q = 0; this.bloque = true; const p = this.partie, R = this.rythme(); let ch = 0, avant = '';
      const E0 = phases[0] && phases[0].t === 'echange'; if (!E0) this.lent = R.vit;
      for (const F of phases) {
        if (F.t === 'echange') { const A = this.V.get(F.ida), B = this.V.get(F.idb); const go = (v, i) => { const x0 = v.x + v.dx, y0 = v.y + v.dy; v.dx = v.dy = 0; v.x = x0; v.y = y0; const x1 = p.x(i), y1 = p.y(i), d = Math.hypot(x1 - x0, y1 - y0); this.anime(q, 40 + 90 * d, u => { v.x = mix(x0, x1, u); v.y = mix(y0, y1, u); }, E.out); return 40 + 90 * d; }; q += Math.max(go(A, F.b), go(B, F.a)) * .82; this.quand(q, () => { this.lent = R.vit; }); }
        else if (F.t === 'efface') { ch = F.chaine; if (avant === 'chute' && ch > 1) q += R.pause; q += this._effacer(F, q); }
        else if (F.t === 'chute') q += this._chuter(F, q);
        else if (F.t === 'sauve') { for (const e of F.ev) this.quand(q, () => this._sauve(e)); q += F.ev.some(e => e.b === 'bouteille') ? 1250 : 420; }
        else if (F.t === 'fusion' || F.t === 'glisse') q += this['_' + F.t](F, q);
        else if (F.t === 'bebes') q += this._bebes(F, q);
        else if (F.t === 'lieu') q += this._lieu(F, q);
        else if (F.t === 'temps') q += this._tempsSuivant(F, q);
        else if (F.t === 'melange') q += this._melanger(F, q);
        avant = F.t;
      }
      this.quand(q, () => { this.lent = 1; this.bloque = false; this._accorder(); suite && suite(); });
    }
    /* à la fin de chaque coup, l'image et le moteur disent la même chose */
    _accorder() {
      const p = this.partie, vus = new Set();
      p.p.forEach((o, i) => { if (!o || vus.has(o.id)) return; vus.add(o.id); let v = this.V.get(o.id); const j = o.t === 'g' ? o.i : i; if (!v) v = this._vis(o, j); if (Math.abs(v.x - p.x(j)) + Math.abs(v.y - p.y(j)) > .01) { this.ecarts = (this.ecarts || 0) + 1; v.x = p.x(j); v.y = p.y(j); } v.o = o; v.k = this._nom(o); v.a = 1; v.coupe = false; });
      for (const id of [...this.V.keys()]) if (!vus.has(id)) { this.V.delete(id); this.ecarts = (this.ecarts || 0) + 1; }
      for (const v of this.V.values()) if (v.o.b === 'crabe') v.sens = v.o.sens; for (const l in this.rideauV) this.rideauV[l].n = p.crans[l]; { const o = p.p.find(o => o && o.g === 'crabe'); if (o) { const v = this.V.get(o.id); if (v && v.voeu && o.veut && v.voeu.a !== o.veut) v.voeu = { de: v.voeu.a, a: o.veut, t: this.t }; } if (o && this.voeuV !== o.veut) { this.voeuV = o.veut || this.voeuV; this.hudSale = true; } }
      this.verrouV = p.verrou.map((v, i) => v ? (this.verrouV[i] && this.verrouV[i].v === v ? Object.assign(this.verrouV[i], { a: 1, s: 1 }) : { v, s: 1, a: 1 }) : null); this.nacreV = p.nacre.slice(); if (this.ombreV.some((b, i) => b !== p.ombre[i])) this.ombreV = p.ombre.slice();
      if (this.clownV && p.clown >= 0) this.clownV.id = p.p[p.clown].id;
      if (this.aSable) { const S = new Set(); p.p.forEach((o, i) => { if (o && o.o === 'sable') S.add(i); }); if (S.size !== this.sableV.size) { this.sableV = S; this.sableSale = true; } }
      if (!this.vols.length) { this.aff = p.buts.map(b => b.reste); this.hudSale = true; }
    }
    _effacer(F, q0) {
      const p = this.partie, nait = new Map(), attente = new Map(); let fin = 150;
      const ch = F.chaine, R = this.rythme(), C = [...new Set(F.ev.filter(e => e.type === 'groupe').flatMap(e => e.c))];
      // les pièces alignées brillent un instant, pour qu'on voie ce qui va partir (moins longtemps juste après le geste)
      const lire = C.length ? R.lire * (ch > 1 ? 1 : .55) : 0;
      if (lire) { this.quand(q0, () => { this.fx.push({ t0: this.t, d: lire + 60, sous: 1, f: (g, u, k) => { g.globalAlpha = Math.min(1, u * 4) * .62; g.fillStyle = '#fff3c4'; for (const i of C) { D.rr(g, (p.x(i) + .04) * k, (p.y(i) + .04) * k, .92 * k, .92 * k, k * .2); g.fill(); } g.globalAlpha = 1; } }); for (const i of C) { const o = [...this.V.values()].find(v => Math.abs(v.x - p.x(i)) < .02 && Math.abs(v.y - p.y(i)) < .02); if (o) this.anime(0, lire, u => { o.ex = o.ey = 1 + Math.sin(u * Math.PI / 2) * .1; }, E.out); } }); q0 += lire; }
      for (const e of F.ev) if (e.type === 'nait') for (const i of e.c) nait.set(i, e.i);
      if (F.ev.some(e => e.type === 'groupe')) { this.quand(q0, () => { this.sons.note(ch); this.vibre(ch > 1 ? 14 : 9); if (ch > 1) this._combo(ch, F.ev.filter(e => e.type === 'groupe').map(e => e.c).sort((a, b) => b.length - a.length)[0]); if (ch >= 4) this.peur = 1; }); }
      for (const e of F.ev) {
        const t = q0 + e.t, X = p.x(e.i || 0), Y = p.y(e.i || 0);
        if (e.type === 'part') {
          fin = Math.max(fin, e.t + 170); const vers = e.t === 0 ? nait.get(e.i) : null;
          this.quand(t, () => {
            const v = this.V.get(e.id); if (!v) return; const c = TEINTE[e.k] || '#fff';
            if (vers != null) { const x0 = v.x, y0 = v.y, x1 = p.x(vers), y1 = p.y(vers); this.anime(0, 150, u => { v.x = mix(x0, x1, u); v.y = mix(y0, y1, u); v.ex = v.ey = 1 - u * .45; v.a = 1 - u * u * .8; }, E.in, () => this.V.delete(e.id)); if (e.but != null) this._voler(e.k, X, Y, e.but); return; }
            this.V.delete(e.id);
            if (e.but != null) this._voler(e.k, X, Y, e.but);
            else this.fx.push({ t0: this.t, d: 190, f: (g, u, k) => { const s = u < .3 ? 1 + u * .5 : Math.max(0, 1.15 * (1 - (u - .3) / .7)); this.sprite(g, v.k, X, Y, s, s, 0, 1 - u * .5); } });
            this._bulle(X, Y, 4); if (e.but != null || this.R() < .5) this._eclats(X, Y, 4, c, .8);
          });
        }
        else if (e.type === 'nait') { fin = Math.max(fin, 330); this.quand(q0 + 120, () => { const v = this._vis(e.o, e.i); v.ex = v.ey = 0; this.anime(0, 300, u => { v.ex = v.ey = u; }, E.dos); this._anneau(X, Y, 1.05, '#fff'); this._eclats(X, Y, 8, '#fff6cf', 1.1); this.sons.joue('nait'); }); }
        else if (e.type === 'verrou') { fin = Math.max(fin, e.t + 200); this.quand(t, () => this._casse(e.i, e.v)); }
        else if (e.type === 'nacre') this.quand(t + 60, () => { this.nacreV[e.i] = e.reste; if (!this.niv.sillage) { this._anneau(X, Y, .6, '#f4f0ff', 300); this._eclats(X, Y, 5, '#f1ebff'); } this.sons.joue('nacre'); if (e.but != null) this._voler('icnacre', X, Y, e.but); });
        else if (e.type === 'obstacle' && e.o === 'sable') { fin = Math.max(fin, e.t + 210); this.quand(t, () => this._sable(e, X, Y)); }
        else if (e.type === 'obstacle' && e.o === 'corail') { fin = Math.max(fin, e.t + 300); this.quand(t, () => this._pousse(e, X, Y)); }
        else if (e.type === 'obstacle' && e.o !== 'huitre') { fin = Math.max(fin, e.t + (e.o === 'ver' ? 340 : 230)); this.quand(t, () => (e.o === 'bulle' ? this._crever(e, X, Y) : this['_' + e.o](e, X, Y))); }
        else if (EFFETS[e.type]) { fin = Math.max(fin, e.t + e.d); this.quand(t, () => this['_' + EFFETS[e.type]](e, X, Y)); }
        else if (e.type === 'refus' || e.type === 'fremit') this.quand(t, () => { const v = this.V.get(e.id); if (v) this.anime(0, 420, u => { v.rot = Math.sin(u * 15) * .07 * (1 - u); }, E.lin, () => { v.rot = 0; }); });
        else if (e.type === 'clown') { fin = Math.max(fin, e.t + 700); this.quand(t, () => this._file(e, X, Y)); }
        else if (e.type === 'croque') { const d = attente.get(e.id) || 0; attente.set(e.id, d + 560); fin = Math.max(fin, e.t + d + 640); this.quand(t + d, () => this._croque(e, X, Y)); }
        else if (e.type === 'pas') { fin = Math.max(fin, e.t + e.d); this.quand(t, () => this._marche(e, X, Y)); }
        else if (e.type === 'obstacle') { fin = Math.max(fin, e.t + (e.donne ? 420 : 240)); this.quand(t, () => { const v = this.V.get(e.id); if (!v) return; this.sons.joue('huitre'); v.k = 'huitre1'; this.anime(0, 260, u => { v.rot = Math.sin(u * 19) * .13 * (1 - u); v.ex = v.ey = 1 + Math.sin(u * Math.PI) * .12; }); this._bulle(X, Y, 7); if (e.donne) this.quand(150, () => { this.V.delete(e.id); this._bulle(X, Y, 10, 1.3); if (e.but != null) this._voler('huitre1', X, Y, e.but); const n = this._vis(e.donne, e.i); n.ex = n.ey = 0; this.anime(0, 260, u => { n.ex = n.ey = u; }, E.dos); }); }); }
        else if (e.type === 'maille') { fin = Math.max(fin, e.t + (e.libre ? 900 : 260)); this.quand(t, () => (e.g === 'eponge' ? this._gonfle(e, X, Y) : this._maille(e))); }
        else if (e.type === 'bebe') this.quand(t, () => { const v = this.V.get(e.id); if (v) this.anime(0, 300, u => { v.saut = Math.sin(u * Math.PI) * .22; v.rot = Math.sin(u * 12) * .1 * (1 - u); }); });
        else if (e.type === 'part-spec') this.quand(t, () => { if (this.compte && this.compte.delete(e.id)) this._gagner(X, Y); const v = this.V.get(e.id); this.V.delete(e.id); if (v) this._anneau(X, Y, 1.1, '#fff'); });
        else if (e.type === 'transforme') { fin = Math.max(fin, e.t + 160); this.quand(t, () => { const a = this.V.get(e.de), x = a ? a.x : X, y = a ? a.y : Y; this.V.delete(e.de); const v = this._vis(e.o, e.i); v.x = x; v.y = y; v.ex = v.ey = .5; this.anime(0, 240, u => { v.ex = v.ey = mix(.5, 1, u); }, E.dos); this._eclats(X, Y, 5, '#fff'); this.sons.joue('tinte'); if (e.but != null) this._voler(e.k, X, Y, e.but); }); }
        else if (e.type === 'dauphin') { this.quand(t, () => this._dauphin(e)); fin = Math.max(fin, e.t + 420); }
        else if (e.type === 'globe') { this.quand(t, () => this._globe(e)); fin = Math.max(fin, e.t + TEMPS.gonfle + 260); }
        else if (e.type === 'tortue') { this.quand(t, () => this._tortue(e)); fin = Math.max(fin, e.t + e.d + 140); }
        else if (e.type === 'perle') { this.quand(t, () => this._perle(e)); fin = Math.max(fin, e.t + 420); }
        else if (e.type === 'marée') this.quand(t, () => { this.peur = 1; this.sons.joue('grande'); this.vibre(40); for (let q = 0; q < 3; q++) this.quand(q * 130, () => this._anneau(X, Y, 7, q ? '#ffd9ec' : '#fff', 900)); });
        else if (e.type === 'combo') this.quand(t, () => { const a = this.V.get(e.ida), b = this.V.get(e.idb); this.V.delete(e.ida); this.V.delete(e.idb); const xa = p.x(e.j), ya = p.y(e.j); this.sons.joue('combo'); this.vibre(26); this.peur = Math.max(this.peur, .7); this.fx.push({ t0: this.t, d: 210, f: (g, u, k) => { const r = 1 + u * .35; for (const [v, s] of [[a, 1], [b, -1]]) if (v) this.sprite(g, v.k, mix(s > 0 ? X : xa, X, u) + Math.cos(u * 7) * .25 * s * (1 - u), mix(s > 0 ? Y : ya, Y, u) + Math.sin(u * 7) * .25 * s * (1 - u), r, r, u * 3 * s, 1); } }); this.quand(200, () => { this._anneau(X, Y, 2.2, '#fff6cf', 460); this._eclats(X, Y, 14, '#fff6cf', 1.6); }); });
      }
      return Math.max(fin, F.duree || 0) + lire;
    }
    _chuter(F, q0) {
      const p = this.partie, w = p.w; let fin = 0;
      const nees = new Set(F.nees), hauts = []; for (let x = 0; x < w; x++) { let y = 0; while (y < p.h && !p.on[y * w + x]) y++; hauts.push(y); }
      for (const c of F.chemins) {
        const neuve = nees.has(c.id), pas = c.pas, L = []; // [début, fin, x0, y0, x1, y1, trou0, trou1]
        let x0, y0, t = 0, k0 = pas[0][0], j = 0;
        if (neuve) { const i = pas[0][1]; x0 = i % w; y0 = ((i / w) | 0) - 1 - k0; for (let k = 0; k < k0; k++) L.push([PAS[k], PAS[k + 1], x0, y0 + k, x0, y0 + k + 1, 1, 1]); y0 += k0; j = k0; k0 = 0; }
        else { x0 = c.de % w; y0 = (c.de / w) | 0; }
        let dernier = neuve ? pas[0][0] - 1 : pas[0][0] - 1, base = neuve ? 0 : PAS[pas[0][0]]; if (!neuve) j = 0; let trouA = neuve ? 1 : 0; // 1 = hors des cases : dans un trou, ou au-dessus du plateau
        for (const [k, i] of pas) {
          if (k !== dernier + 1) { base = PAS[k]; j = 0; }
          const x1 = i % w, y1 = (i / w) | 0, trouB = p.on[i] ? 0 : 1, a = base + PAS[j], b = base + PAS[j + 1]; const deb = L.length ? Math.max(a, L[L.length - 1][1]) : a;
          L.push([deb, Math.max(deb + 20, b), x0, y0, x1, y1, trouA, trouB]); x0 = x1; y0 = y1; trouA = trouB; dernier = k; j++;
        }
        // sous un grand trou, la traversée cachée est plus courte : le plateau ne doit jamais avoir l'air arrêté
        if (!this.sansRaccourci) for (let a = 0, gain = 0; a < L.length; a++) {
          const trou = s => s < L.length && L[s][7] && L[s][5] > hauts[L[s][4]]; if (!trou(a)) { L[a][0] -= gain; L[a][1] -= gain; continue; }
          let b = a; while (trou(b)) b++; const m = b - a, f = m > 2 ? (2 + (m - 2) * .35) / m : 1; for (; a < b; a++) { const d = L[a][1] - L[a][0], att = a && L[a][0] - gain > L[a - 1][1] ? L[a][0] - gain - L[a - 1][1] : 0, t0 = a ? L[a - 1][1] + att : L[a][0]; gain += d * (1 - f); L[a][0] = t0; L[a][1] = t0 + d * f; } a--;
        }
        const n = L.length, debut = L[0][0], duree = L[n - 1][1]; fin = Math.max(fin, duree);
        const o = c.o, tot = L.reduce((s, l) => s + Math.abs(l[5] - l[3]), 0); let q = 0, v = null, cachee = false; const suivie = (o.t === 'b' || o.t === 's') && pas.some(s => !p.on[s[1]]);
        this.quand(q0 + debut, () => { v = this.V.get(c.id); if (!v) v = this._vis(o, pas[0][1]); v.a = 1; v.x = L[0][2]; v.y = L[0][3]; v.ex = v.ey = 1; v.rot = 0; });
        this.anime(q0 + debut, duree - debut, u => {
          if (!v) return; const m = debut + u * (duree - debut); while (q < n - 1 && m >= L[q][1]) q++;
          const l = L[q], s = borne((m - l[0]) / (l[1] - l[0]), 0, 1); v.x = mix(l[2], l[4], s); v.y = mix(l[3], l[5], s);
          v.coupe = !!(l[6] || l[7]); v.ey = 1.05; v.ex = .97;
          // un bébé ou une pièce spéciale qui ressort sous un trou fait quelques bulles, pour qu'on le retrouve
          if (suivie) { const vu = !v.coupe || this._fenetre(v) !== -1; if (vu && cachee) for (let q = 0; q < (this.reg.calme ? 2 : 5); q++) { const a = this.R() * 6.28; this.parts.push({ g: 'b', x: v.x + .5 + Math.cos(a) * .42, y: Math.ceil(v.y) + .55 + Math.sin(a) * .2, vx: Math.cos(a) * .5, vy: .15, r: .05 + this.R() * .08, t0: this.t + 60 + this.R() * 60, d: 300 + this.R() * 160 }); } cachee = !vu; }
        }, E.lin, () => { if (!v) return; v.coupe = false; v.a = 1; v.ex = v.ey = 1; this._tasse(v, .35 + tot * .13); if (this.R() < .45) this.sons.joue('pose', tot); });
      }
      return fin + 40;
    }
    /* seul ce qu'on collecte vole vers le but (Naka, 27 déc. : le reste distrait) : les récoltes de pièces. Ce qu'on nettoie, casse, allume, libère ou ramène disparaît ou change sur place. « envol: 1 » ou « envol: 0 » dans monde.js décide autrement pour un niveau */
    _vole(but) { const b = this.partie.buts[but]; return this.niv.envol != null ? !!this.niv.envol : !!b && b.t === 'piece'; }
    /* ce qui vole va jusqu'à son compteur ; ce qui ne vole pas le fait baisser tout de suite ; plusieurs choses parties ensemble ne font qu'un petit son et un petit battement */
    _voler(k, X, Y, but) {
      const h = this.hudBut && this.hudBut[but]; if (!h) { this.aff[but] = Math.max(0, this.aff[but] - 1); return; }
      if (!this._vole(but)) { this.aff[but] = Math.max(0, this.aff[but] - 1); this.hudSale = true; if (!(this.t - this._tSans < 260)) { this._tSans = this.t; h.t = this.t; h.doux = 1; this.sons.joue('compte', this.aff[but]); } if (!this.aff[but]) { this.sons.joue('but'); h.ok = this.t; } return; }
      const c = this.c, x0 = this.bx + (X + .5) * c, y0 = this.by + (Y + .5) * c, d = 520 + Math.hypot(h.x - x0, h.y - y0) * .28, s = (this.R() - .5) * 90; const vol = { k, x: x0, y: y0, s: 1, r: 0, fini: false }; this.vols.push(vol);
      this.anime(0, d, u => { const a = E.io(u); vol.x = mix(x0, h.x, a) + Math.sin(u * Math.PI) * s; vol.y = mix(y0, h.y, a) - Math.sin(u * Math.PI) * 46; vol.s = (k === 'sable' ? .55 : 1) * (u < .18 ? 1 + u * 1.5 : mix(1.27, .52, (u - .18) / .82)); vol.r = Math.sin(u * 5) * .3; }, E.lin, () => { vol.fini = true; this.aff[but] = Math.max(0, this.aff[but] - 1); this.hudSale = true; h.t = this.t; this.sons.joue('compte', this.aff[but]); if (!this.aff[but]) { this.sons.joue('but'); h.ok = this.t; } });
    }
    /* fin de niveau : une bulle gagnée monte jusqu'au compteur du haut, qui compte un de plus */
    _gagner(X, Y) {
      if (this.aVenir <= 0) return; this.aVenir--; this.enVol++; const [hx, hy] = this.posBulles || [this.W - 40, 40], x0 = this.bx + (X + .5) * this.c, y0 = this.by + (Y + .5) * this.c, R = this.c * .3, s = (this.aVenir % 2 ? 1 : -1) * 34, arrive = () => { this.enVol--; this.arrivees++; this.sautB = this.t; this.hudSale = true; this.sons.joue('compte', this.arrivees); };
      if (this.reg.calme) { this.quand(200, arrive); return; }
      const vol = { k: 'gain', x: x0, y: y0, s: 0, r: 0, fini: false }; this.vols.push(vol);
      this.anime(0, 640 + Math.hypot(hx - x0, hy - y0) * .5, u => { const a = E.io(u); vol.x = mix(x0, hx, a) + Math.sin(u * Math.PI * 2) * s * (1 - u); vol.y = mix(y0, hy, a); vol.s = u < .16 ? R * E.dos(u / .16) : mix(R, 9.5, (u - .16) / .84); }, E.lin, () => { vol.fini = true; arrive(); });
    }
    /* un toucher pendant le bouquet : tout finit d'un coup, sans bruit, et le panneau arrive avec le bon total */
    _passer() {
      const s = this.sons; this.sons = Object.assign(Object.create(s), { joue() { }, note() { } }); this.vit = 4; try { for (let n = 0; n < 2000 && !this.fin; n++) this._tick(50); } finally { this.sons = s; }
      this.parts = []; this.fx = []; this.vols = []; this.combos = []; this.bond = null; this.banniere = null; this.hudSale = true; if (this.fin) this.fin.t0 = this.t; s.joue('etoiles');
    }
    _casse(i, v) {
      const p = this.partie, X = p.x(i), Y = p.y(i), o = this.verrouV[i]; this.verrouV[i] = null; this.sons.joue(v === 'g' ? 'glace' : 'corde'); if (!o) return;
      if (v === 'g') { this._eclats(X, Y, 9, '#dff6ff', 1.1); this._anneau(X, Y, .8, '#dff6ff'); this.fx.push({ t0: this.t, d: 260, f: (g, u) => this.sprite(g, 'glace', X, Y, 1 + u * .25, 1 + u * .25, 0, 1 - u) }); }
      else this.fx.push({ t0: this.t, d: 460, f: (g, u) => { const a = E.in(u); this.sprite(g, v === 'w' ? 'algue' : 'filet', X + (v === 'w' ? Math.sin(u * 6) * .1 : 0), Y + a * 1.1, 1 - u * .2, 1 + u * .15, u * (v === 'f' ? .5 : .15), 1 - a); } });
      this._bulle(X, Y, 5);
    }
    /* une case de sable s'effrite : des grains qui coulent, un petit nuage, et la place est libre */
    _sable(e, X, Y) {
      this.V.delete(e.id); this.sableV.delete(e.i); this.sableSale = true; if (this.t !== this._tSable) { this._tSable = this.t; this.sons.joue('pouf'); }
      const G = Array.from({ length: this.reg.calme ? 5 : 11 }, (_, q) => [((q * 7) % 11) / 10 - .5, ((q * 4) % 9) / 9 - .5, .09 + this.R() * .1, (this.R() - .5) * .9, q % 3]);
      this.fx.push({ t0: this.t, d: 520, f: (g, u, k) => { if (u < .3) this.sprite(g, 'sable', X, Y, 1 + u * .3, 1 - u * 1.6, 0, 1 - u / .3); for (const [x, y, r, v, q] of G) { g.globalAlpha = 1 - u * u; g.fillStyle = ['#fbe9b8', '#ecd091', '#cfa963'][q]; g.beginPath(); g.arc((X + .5 + x * .8 + v * u * .6) * k, (Y + .5 + y * .8 - Math.sin(u * 2.2) * .12 + u * u * 1.1) * k, r * k * (1 - u * .5), 0, 7); g.fill(); } g.globalAlpha = 1; } });
      if (e.but != null) this._voler('sable', X, Y, e.but);
    }
    /* un corail prend un âge de plus ; au dernier, il fleurit et reste dans le jardin */
    _pousse(e, X, Y) {
      const v = this.V.get(e.id); if (!v) return; const fleuri = !e.reste; v.k = v.k.slice(0, 4) + (fleuri ? 2 : v.o.max - e.reste === 2 ? 3 : 1); this.sons.joue(fleuri ? 'sauve' : 'nait'); this.vibre(fleuri ? 16 : 8);
      this.anime(0, fleuri ? 620 : 460, u => { v.ey = .62 + .38 * u; v.ex = .82 + .18 * u; }, E.dos, () => { v.ex = v.ey = 1; }); this._bulle(X, Y - .2, fleuri ? 8 : 4);
      if (fleuri) { const c = { 0: '#ffc2e0', 1: '#fff0a6', 2: '#d6c8ff' }[v.k[3]]; this._anneau(X, Y, 1.2, c, 480); this._eclats(X, Y - .2, 9, c, 1.2); if (e.but != null) this._voler(v.k, X, Y, e.but); }
    }
    // ---------- le récif
    /* le ver reconnaît sa pièce : son panache s'ouvre d'un coup */
    _ver(e, X, Y) { const v = this.V.get(e.id); if (!v) return; v.k = v.k.slice(0, 4) + 1; this.sons.joue(e.reste ? 'huitre' : 'sauve'); this.vibre(16); this.anime(0, 620, u => { v.ey = .5 + .5 * u; v.ex = .7 + .3 * u; }, E.dos, () => { v.ex = v.ey = 1; }); const c = TEINTE[v.k[3]]; this._anneau(X, Y - .1, 1.2, c, 480); this._eclats(X, Y - .2, 9, c, 1.2); this._bulle(X, Y - .3, 7); if (e.but != null) this._voler(v.k, X, Y, e.but); }
    /* l'encre se défait en volutes */
    _encre(e, X, Y) { const v = this.V.get(e.id), k = v ? v.k : 'encre'; this.V.delete(e.id); if (!(this.t - this._tEncre < 260)) { this._tEncre = this.t; this.sons.joue('pouf'); } if (this.niv.nuage) { if (e.but != null) this._voler('encre', X, Y, e.but); return; } /* d'un seul tenant : l'encre se dissout sur place (_nuage) */ const G = Array.from({ length: this.reg.calme ? 3 : 7 }, (_, q) => [q * .9 + this.R(), .25 + this.R() * .3, .1 + this.R() * .1]); this.fx.push({ t0: this.t, d: 560, f: (g, u, c) => { if (!this.niv.nuage) this.sprite(g, k, X, Y, 1.05 + u * .3, 1.05 + u * .3, u * .5, (1 - u) * (1 - u)); g.fillStyle = '#4a3a88'; for (const [a, d, r] of G) { g.globalAlpha = (1 - u) * .6; g.beginPath(); g.arc((X + .5 + Math.cos(a + u * 1.6) * d * (.6 + u * 1.5)) * c, (Y + .5 + Math.sin(a + u * 1.6) * d * (.6 + u * 1.5) - u * .3) * c, r * c * (1 + u), 0, 7); g.fill(); } g.globalAlpha = 1; } }); if (e.but != null) this._voler('encre', X, Y, e.but); }
    /* la bulle éclate en gouttelettes */
    _crever(e, X, Y) { this.V.delete(e.id); this.sons.joue('eclate', 1); this.vibre(9); this._bulle(X, Y, 9, 1.2); if (e.but != null) this._voler('bulle', X, Y, e.but); this.fx.push({ t0: this.t, d: 300, f: (g, u, k) => this._savon(g, (X + .5) * k, (Y + .5) * k, k * .45, 0, .02 + u * .96) }); }
    _petits(e, X, Y) { this.V.delete(e.id); this.peur = Math.max(this.peur, .3); if (this.t !== this._tPetits) { this._tPetits = this.t; this.sons.joue('jet'); } const p = this.partie, cx = p.w / 2 - .5, D = BANC.map(([x, y, q], i) => { const s = (X + x > cx) === (i % 4 !== 2) ? 1 : -1; return [x, y, q, s, 2.2 + this.R() * 2.4, (this.R() - .6) * 2.2]; }); // chacun file de son côté
      this.fx.push({ t0: this.t, d: 620, dessus: 1, f: (g, u) => { const a = u * u * .8 + u * .2; for (const [x, y, q, s, vx, vy] of D) this.sprite(g, 'mini' + q, X + x + s * vx * a, Y + y + vy * a, s, 1, Math.sin(u * 30) * .08 + vy * .12 * s, u > .6 ? (1 - u) / .4 : 1); } }); this._bulle(X, Y, 3); if (e.but != null) this._voler('icraie', X, Y, e.but); }
    /* le poisson-clown sort de son anémone et file dans une autre */
    _file(e, X, Y) {
      const p = this.partie, x1 = p.x(e.vers), y1 = p.y(e.vers), s = x1 === X ? (this.R() < .5 ? 1 : -1) : Math.sign(x1 - X), v = this.V.get(e.id), w = this.V.get(p.p[e.vers] && p.p[e.vers].id), C = this.clownV; this.sons.joue('nait'); this.vibre(14); if (C) C.a = 0; this._bulle(X, Y - .2, 8); this._eclats(X, Y - .2, 6, '#ffd9a0', 1);
      if (e.fin) { if (v) this.anime(0, 420, u => { v.rot = Math.sin(u * 15) * .08 * (1 - u); }, E.lin, () => { v.rot = 0; }); if (C) C.dehors = { X, Y, t: this.t, s: X < p.w / 2 ? 1 : -1 }; if (e.but != null) this._voler('lueur', X, Y, e.but); return; }
      if (v) this.anime(0, 420, u => { v.rot = Math.sin(u * 15) * .08 * (1 - u); }, E.lin, () => { v.rot = 0; });
      this.fx.push({ t0: this.t, d: 660, dessus: 1, f: (g, u) => { const a = E.io(u), h = Math.sin(u * Math.PI), x = mix(X, x1, a), y = mix(Y, y1, a) - .12 - h * .8; this.sprite(g, 'clown', x, y, s * (.86 + h * .3), .86 + h * .3, (Math.sin(u * 24) * .1 + (y1 - Y) * .07 * s * h), 1); if (this.R() < .5) this._bulle(x - s * .4, y, 1, .4); } });
      this.quand(655, () => { if (C) { C.id = w ? w.id : C.id; C.a = 1; C.sens = s; } if (w) this.anime(0, 420, u => { w.rot = Math.sin(u * 15) * .08 * (1 - u); w.ey = 1 - Math.sin(u * Math.PI) * .08; }, E.lin, () => { w.rot = 0; w.ey = 1; }); this._bulle(x1, y1 - .2, 5); this.sons.joue('pose', 3); });
      if (e.but != null) this._voler('lueur', X, Y, e.but);
    }
    /* trouvé pour la dernière fois : il sort en entier, attend que tout soit posé (_clownDehors), fait un tour devant le plateau, puis rejoint les siens dans le décor */
    _clownDehors(g) {
      const C = this.clownV, q = C.dehors, u = borne((this.t - q.t) / 260, 0, 1), z = mix(.86, 1.35, E.dos(u)), b = this.reg.calme ? 0 : Math.sin(this.t / 300) * .06; this.sprite(g, 'clown', q.X, mix(q.Y - .12, q.Y - .55, E.out(u)) + b, q.s * z, z, this.reg.calme ? 0 : Math.sin(this.t / 420) * .06, 1);
    }
    /* ceux qui ont rejoint le décor (poisson-clown, petits poulpes, bébés tortues) : leur place, en pixels, toujours sous le plateau ou à côté */
    _sortie(i, nom) {
      const large = this.W > this.H * 1.05, t = new Peintre(null, this.W, this.H, large), S = Lieux.LIEUX[this.niv.lieu][large ? 'h' : 'v'].sorties || [large ? [900, 545, 90] : [206, 836, 62]], rang = i / S.length | 0, [x, y, l] = rang ? (q => [q[0] + (rang % 2 ? 1 : -1) * q[2] * .72, q[1] + q[2] * (i % 2 ? -.4 : .3), q[2] * .84 ** rang])(S[i % S.length]) : S[i], p = this.partie, at = ATLAS.d[this._mue(nom)] || [0, 0, 176, 134], k = t.k, W = q => q * k * at[2] / 176, H = q => q * k * at[3] / 176;
      // la place libre : sous le plateau, ou à sa droite sous le panneau quand l'écran est large. Le dessin rapetisse au besoin, pour ne jamais passer derrière le plateau
      const bas = this.H - this.sur.b - 2, haut = large ? this.pan.y + this.pan.h + 4 : this.by + p.h * this.c + D.MARGE * .55, g0 = large ? this.bx + p.w * this.c + D.MARGE * .7 : 2, g1 = this.W - 4, mini = /duo|bonhomme|boussole|amphore|gouvernail|longuevue|carte|cloche|sousmarin|vieux/.test(nom) ? 62 : 30;
      const f = Math.min(1, Math.max((bas - haut) / H(l), Math.min(1, mini / H(l))), (g1 - g0) / W(l)), w = W(l) * f, h = H(l) * f;
      let X = x * k; if (large) { const a = Math.min(...S.map(q => q[0] * k - W(q[2]) * f / 2)), b = Math.max(...S.map(q => q[0] * k + W(q[2]) * f / 2)); if (a < g0 || b > g1) X = b - a <= g1 - g0 ? X + (a < g0 ? g0 - a : g1 - b) : g0 + w / 2 + (X - w / 2 - a) / Math.max(1, b - a - w) * (g1 - g0 - w); }
      return [borne(X, g0 + w / 2, Math.max(g0 + w / 2, g1 - w / 2)), Math.min(bas - h / 2, Math.max(t.Y(y) * k, haut + h / 2)), l * k * f];
    }
    /* un bébé sauvé sort par le bas du plateau et nage jusque dans le décor, où il reste */
    _rejoint(nom, X, Y, sens = 1) {
      const i = this.rejoints.length + this.enRoute, S = this._sortie(i, nom), c = this.c, x1 = (S[0] - this.bx) / c - .5, y1 = (S[1] - this.by) / c - .5, z1 = S[2] / (c * 176 / 180), calme = this.reg.calme, d = calme ? 650 : 1050, s = x1 < X ? -1 : 1; this.enRoute++; this.sortieFin = Math.max(this.sortieFin, this.t + d); this.sons.joue('jet');
      const cx = mix(X, x1, .3) + s * .9, cy = Math.max(Y + .9, mix(Y, y1, .55)); this.fx.push({ t0: this.t, d, dessus: 1, f: (g, u) => { const a = E.io(u), b = 1 - a, x = b * b * X + 2 * a * b * cx + a * a * x1, y = b * b * Y + 2 * a * b * cy + a * a * y1, h = Math.sin(u * Math.PI), z = mix(1, z1, E.io(borne((u - .4) / .6, 0, 1))) * (1 + (calme ? 0 : h * .3)), n = calme ? 0 : Math.sin(u * 26) * .07 * (1 - u); this.sprite(g, nom, x, y, z * (1 + n) * sens, z * (1 - n), calme ? 0 : Math.sin(u * 13) * .16 * (1 - u) + s * h * .16, 1); if (!calme && this.R() < .4) this._bulle(x, y - z * .3, 1, .5); } });
      this.quand(d - 20, () => { this.enRoute--; this.rejoints.push({ nom, i, d: sens }); if (nom === 'crabe') this.sons.joue('pouf'); });
    }
    _clownPart() {
      const C = this.clownV, q = C.dehors, p = this.partie, c = this.c, S = this._sortie(0), x1 = (S[0] - this.bx) / c - .5, y1 = (S[1] - this.by) / c - .5, z1 = S[2] / (c * 176 / 180), cx = p.w / 2 - .5, cy = p.h / 2 - .8, s = q.s, r = Math.min(2, p.w / 3.6), calme = this.reg.calme, d = calme ? 900 : 1700; C.dehors = null; this.sons.joue('jet'); for (const o of this.combos) o.fin = Math.min(o.fin, this.t + 130);
      const P = calme ? [[q.X, q.Y - .55], [x1, y1]] : [[q.X, q.Y - .55], [cx + s * r, cy + .5], [cx + s * r * .5, cy - 1.1], [cx - s * r, cy - .1], [cx - s * r * .2, cy + 1.6], [x1, y1]], n = P.length - 1, at = i => P[borne(i, 0, n)];
      const ou = w => { const i = Math.min(n - 1, Math.floor(w * n)), u = w * n - i, [a, b, e, f] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return [0, 1].map(k => .5 * (2 * b[k] + (e[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * e[k] - f[k]) * u * u + (3 * b[k] - a[k] - 3 * e[k] + f[k]) * u * u * u)); };
      let sx = s; this.fx.push({ t0: this.t, d, dessus: 1, f: (g, u) => {
        const w = E.io(u) * .6 + u * .4, [x, y] = ou(w), [xa, ya] = ou(Math.min(1, w + .02)), dx = xa - x, dy = ya - y, z = calme ? mix(1.35, z1, u) : u < .2 ? mix(1.35, 2, u * 5) : mix(2, z1, E.io(borne((u - .55) / .45, 0, 1))), fin = borne((u - .86) / .14, 0, 1);
        if (Math.abs(dx) > .004) sx += (Math.sign(dx) - sx) * .22; if (fin) sx = mix(sx, 1, fin); const e = Math.abs(sx) < .18 ? .18 * (sx < 0 ? -1 : 1) : sx;
        this.sprite(g, 'clown', x, y, e * z, z, calme ? 0 : (borne(Math.atan2(dy, Math.abs(dx) + .02), -.7, .7) * .7 * Math.sign(e) + Math.sin(u * 40) * .05) * (1 - fin), 1); if (!calme && this.R() < .45) this._bulle(x - e * z * .4, y, 1, .5); } });
      this.quand(d - 20, () => this.rejoints.push({ nom: this._mue('clown') === 'clown' ? 'zv_clown' : 'clown', i: 0 })); return d;
    }
    /* l'éponge se gonfle un peu plus ; la dernière fois, elle souffle toutes ses bulles et s'en va, légère */
    _gonfle(e, X, Y) {
      const v = this.V.get(e.id); if (!v) return; v.mailles = e.reste; this.affM = Math.max(0, this.affM - 1); this.hudSale = true; const h = this.hudBut && this.hudBut[0]; if (h) h.t = this.t; if (e.reste <= 3) v.k = 'eponge1'; this.vibre(12);
      if (!e.libre) { this.sons.joue('gonfle'); this.anime(0, 420, u => { v.ex = 1 + Math.sin(u * Math.PI) * .1; v.ey = 1 + Math.sin(u * Math.PI) * .07 - Math.sin(u * Math.PI * 2) * .05; }, E.lin, () => { v.ex = v.ey = 1; }); this._bulle(X + .5, Y - .1, 5); return; }
      this.V.delete(e.id); this.sons.joue('gonfle'); const F_ = this._eponge(e.i), k = F_ + 1;
      this.fx.push({ t0: this.t, d: 430, dessus: 1, f: (g, u) => { const s = .99 + E.out(u) * .24, w = Math.sin(u * 34) * .02 * u; this.sprite(g, k, X + .5, Y + .5, s * (1 + w), s * (1 - w), 0, 1); } });
      this.quand(430, () => { this.sons.joue('eclate', 3); this.vibre(30); this.peur = 1; for (const q of [0, 1, 2]) this._anneau(X + .5, Y + .5, 2.4 + q * .6, ['#fff', '#e6cfff', '#bff1ff'][q], 480 + q * 90); this._bulle(X + .5, Y + .3, 40, 3.2); this._eclats(X + .5, Y + .5, 14, '#e6cfff', 2.6);
        this.fx.push({ t0: this.t, d: 1100, dessus: 1, f: (g, u) => { const s = 1.23 - Math.min(1, u * 3) * .5; this.sprite(g, F_ + 0, X + .5 + Math.sin(u * 7) * .35, Y + .5 - u * u * (Y + 4), s, s, Math.sin(u * 8) * .16, u > .7 ? (1 - u) / .3 : 1); if (this.R() < .5) this._bulle(X + .5 + (this.R() - .5), Y + 1 - u * u * (Y + 4), 1, .5); } }); });
      if (e.but != null) this.quand(430, () => { this.aff[e.but] = Math.max(0, this.aff[e.but] - 1); this.hudSale = true; if (!this.aff[e.but]) { this.sons.joue('but'); if (h) h.ok = this.t; } });
    }
    /* le bernard-l'ermite fait un pas ; au dernier, il change de maison */
    _marche(e, X, Y) {
      const p = this.partie, v = this.V.get(e.id), q = e.idj != null && this.V.get(e.idj), xj = p.x(e.j), s = Math.sign(xj - X); if (!v) return; this.sons.joue('pince'); this.vibre(10);
      const pas = (d, fini) => this.anime(0, d, u => { v.x = mix(X, xj, E.io(u)); v.saut = Math.abs(Math.sin(u * 9.42)) * .12; v.rot = Math.sin(u * 19) * .07; }, E.lin, () => { v.saut = v.rot = 0; v.x = xj; if (fini) fini(); }); v.sens = s;
      if (!e.arrive) { pas(290); if (q) this.anime(30, 240, u => { q.x = mix(xj, X, u); q.saut = -Math.sin(u * Math.PI) * .1; }, E.io, () => { q.saut = 0; }); }
      else { pas(240, () => { if (q) this.V.delete(e.idj); v.k = 'ermite2'; this.sons.joue('sauve'); this.vibre(24); this.anime(0, 380, u => { v.ex = v.ey = .6 + .4 * u; }, E.dos, () => { v.ex = v.ey = 1; }); this._anneau(xj, Y, 1.4, '#ffe2a8', 560); this._eclats(xj, Y, 14, '#ffd27a', 1.5); this._bulle(xj, Y, 10, 1.3); this.fx.push({ t0: this.t, d: 700, f: (g, u) => this.sprite(g, 'vieille', X + .3 - s * u * .5, Y - Math.sin(u * Math.PI) * .7 + u * .3, s, 1, -s * u * 4, 1 - u * u) }); }); }
      if (e.but != null) this._voler('lueur', X, Y, e.but);
    }
    /* le perroquet nage jusqu'à la roche la plus proche, croque, et revient */
    _croque(e, X, Y) {
      if (e.g === 'narval') return this._corne(e, X + .5, Y + .5);
      const p = this.partie, v = this.V.get(e.id), x1 = p.x(e.vers), y1 = p.y(e.vers), s = x1 === X ? (X < p.w / 2 ? 1 : -1) : Math.sign(x1 - X), xb = x1 - s * .55; if (v) v.a = 0; this.sons.joue('jet');
      this.fx.push({ t0: this.t, d: 560, dessus: 1, f: (g, u) => { const va = u < .45 ? E.io(u / .45) : u < .6 ? 1 : 1 - E.io((u - .6) / .4), w = u < .6 ? s : -s, b = u > .42 && u < .62 ? Math.sin((u - .42) * 63) * .06 : 0; this.sprite(g, 'perro', mix(X, xb, va) + b * s, mix(Y, y1, va), w, 1, Math.sin(u * 30) * .06, 1); } });
      this.quand(255, () => { const q = this.V.get(e.idv), k = q ? q.k : 'roche0'; this.V.delete(e.idv); this.sons.joue('miam'); this.vibre(16); const G = Array.from({ length: this.reg.calme ? 5 : 12 }, (_, i) => [((i * 7) % 12) / 11 - .5, ((i * 5) % 9) / 8 - .5, .07 + this.R() * .08, (this.R() - .5) * 1.8, i % 3]);
        this.fx.push({ t0: this.t, d: 520, f: (g, u, c) => { if (u < .28) this.sprite(g, k, x1, y1, 1 - u * 2, 1 - u * 2, u * 1.5, 1 - u * 2); for (const [x, y, r, w, i] of G) { g.globalAlpha = 1 - u * u; g.fillStyle = ['#d8c3b0', '#b0958a', '#f3e6cf'][i]; g.beginPath(); g.arc((x1 + .5 + x * .7 + w * u * .6) * c, (y1 + .5 + y * .7 - Math.sin(u * 2.4) * .2 + u * u * 1.3) * c, r * c * (1 - u * .4), 0, 7); g.fill(); } g.globalAlpha = 1; } }); this._bulle(x1, y1, 5); if (e.but != null) this._voler('lueur', x1, y1, e.but); });
      this.quand(556, () => { if (v) { v.a = 1; v.sens = s; } });
    }
    /* le narval nage jusqu'au cristal le plus proche, le touche du bout rond de sa corne, et revient ; le cristal tombe en éclats doux de sa couleur */
    _corne(e, X, Y) {
      const p = this.partie, v = this.V.get(e.id), x1 = p.x(e.vers), y1 = p.y(e.vers), s = Math.abs(x1 - X) < .6 ? (X < p.w / 2 ? 1 : -1) : Math.sign(x1 - X), z = .8, xb = x1 - s * 1.2 * z, yb = y1 + .12; if (v) v.a = 0; this.sons.joue('jet');
      this.fx.push({ t0: this.t, d: 560, dessus: 1, f: (g, u) => { const va = u < .45 ? E.io(u / .45) : u < .6 ? 1 : 1 - E.io((u - .6) / .4), q = mix(1, z, Math.min(1, va * 1.6)), w = u < .72 ? s : mix(s, v ? v.sens || 1 : 1, 1) , b = u > .42 && u < .6 ? Math.sin((u - .42) * 52) * .1 : 0, r = .74 * Math.min(1, va * 1.3) * w; this.sprite(g, 'narval', mix(X, xb, va) + b * s, mix(Y, yb, va) - Math.sin(va * Math.PI) * .18, w * q, q, r, 1); if (!this.reg.calme && this.R() < .4) this._bulle(mix(X, xb, va) - s * .6, mix(Y, yb, va), 1, .5); } });
      this.quand(255, () => { const q = this.V.get(e.idv), k = q ? q.k : 'roche0', C = { cristal1: '#c9b4ff', cristal4: '#c9b4ff', cristal2: '#a6efe0' }[k] || '#a9e4ff'; this.V.delete(e.idv); this.sons.joue('glace'); this.vibre(16); const G = Array.from({ length: this.reg.calme ? 5 : 13 }, (_, i) => [((i * 7) % 12) / 11 - .5, ((i * 5) % 9) / 8 - .5, .07 + this.R() * .1, (this.R() - .5) * 1.9, i % 3, this.R() * 6]);
        this.fx.push({ t0: this.t, d: 560, f: (g, u, c) => { if (u < .28) this.sprite(g, k, x1, y1, 1 - u * 1.4, 1 - u * 2.4, u * .8 * s, 1 - u * 2.6); for (const [x, y, r, w, i, a] of G) { g.save(); g.globalAlpha = 1 - u * u; g.fillStyle = [C, '#f2fcff', '#8fb6f0'][i]; g.translate((x1 + .5 + x * .7 + w * u * .6) * c, (y1 + .5 + y * .7 - Math.sin(u * 2.4) * .24 + u * u * 1.2) * c); g.rotate(a + u * 4 * Math.sign(w)); const R = r * c * (1.25 - u * .5); g.beginPath(); g.moveTo(-R * .7, R * .5); g.lineTo(-R * .4, -R); g.lineTo(R * .3, -R * 1.1); g.lineTo(R * .8, R * .2); g.lineTo(R * .1, R); g.closePath(); g.fill(); g.restore(); } g.globalAlpha = 1; } }); this._bulle(x1, y1, 5); this._eclats(x1, y1, 6, '#ffffff', 1.1); if (e.but != null) this._voler('lueur', x1, y1, e.but); });
      this.quand(556, () => { if (v) { v.a = 1; v.sens = s; this.anime(0, 260, u => { v.ex = v.ey = 1 + Math.sin(u * Math.PI) * .06; }, E.lin, () => { v.ex = v.ey = 1; }); } });
    }
    /* après les bébés : les bulles montent, l'encre s'étend, le courant pousse sa rangée */
    _lieu(F, q0) {
      const p = this.partie; let fin = 0, un = false;
      for (const e of F.ev) {
        if (e.fait === 'flotte') { fin = Math.max(fin, 420); const x = p.x(e.i), x1 = p.x(e.j), y0 = p.y(e.i), y1 = p.y(e.j); this.quand(q0, () => { const v = this.V.get(e.id), q = this.V.get(e.idj); if (!un) { un = true; this.sons.joue('flot'); } if (v) this.anime(0, 370, u => { v.x = mix(x, x1, u); v.y = mix(y0, y1, u); v.dx = Math.sin(u * Math.PI * 2) * .07; }, E.io, () => { v.dx = 0; v.x = x1; v.y = y1; }); if (q) this.anime(20, 330, u => { q.x = mix(x1, x, u); q.y = mix(y1, y0, u); q.ex = q.ey = 1 - Math.sin(u * Math.PI) * .16; }, E.io, () => { q.ex = q.ey = 1; q.x = x; q.y = y0; }); }); }
        else if (e.fait === 'nouvelle') { fin = Math.max(fin, 420); this.quand(q0 + 120, () => { this.V.delete(e.de); const v = this._vis(e.o, e.i); v.ex = v.ey = 0; this._bulle(p.x(e.i), p.y(e.i) + .3, 5); this.anime(0, 380, u => { v.ex = v.ey = u; }, E.dos, () => { v.ex = v.ey = 1; }); }); }
        else if (e.fait === 'etend') { fin = Math.max(fin, 550); const x0 = p.x(e.i), y0 = p.y(e.i), x1 = p.x(e.j), y1 = p.y(e.j); this.quand(q0, () => { const q = this.V.get(e.idj); this.sons.joue('pouf'); const v = this._vis(e.o, e.j); v.ex = v.ey = 0; v.x = mix(x0, x1, .3); v.y = mix(y0, y1, .3); this.anime(0, 500, u => { v.ex = v.ey = .3 + .7 * u; v.x = mix(x0, x1, .3 + .7 * u); v.y = mix(y0, y1, .3 + .7 * u); }, E.out, () => { v.x = x1; v.y = y1; v.ex = v.ey = 1; }); if (q) this.anime(120, 300, u => { q.ex = q.ey = 1 - u * .6; q.a = 1 - u; }, E.in, () => this.V.delete(e.idj)); if (e.but >= 0) { this.aff[e.but]++; this.hudSale = true; if (this.hudBut && this.hudBut[e.but]) this.hudBut[e.but].t = this.t; } }); }
        else if (e.fait === 'balance') { fin = Math.max(fin, 480); const x0 = p.x(e.i), x1 = p.x(e.j), y = p.y(e.i); this.quand(q0, () => { const v = this.V.get(e.id), q = this.V.get(e.idj); if (!un) { un = true; this.sons.joue('flot'); } if (v) { v.sens = Math.sign(x1 - x0); this.anime(0, 440, u => { v.x = mix(x0, x1, u); v.saut = Math.sin(u * Math.PI) * .12; v.rot = Math.sin(u * Math.PI) * .16 * v.sens; }, E.io, () => { v.x = x1; v.saut = v.rot = 0; }); } if (q) this.anime(20, 390, u => { q.x = mix(x1, x0, u); q.ex = q.ey = 1 - Math.sin(u * Math.PI) * .14; }, E.io, () => { q.x = x0; q.ex = q.ey = 1; }); void y; }); }
        else if (e.fait === 'ronde') { fin = Math.max(fin, 520); this.quand(q0, () => { if (!un) { un = true; this.sons.joue('flot'); } this.flux = this.t; for (const m of e.va) { const v = this.V.get(m.id); if (!v) continue; const x0 = p.x(m.de), x1 = p.x(m.vers), y0 = p.y(m.de), y1 = p.y(m.vers); this.anime(0, 470, u => { v.x = mix(x0, x1, u); v.y = mix(y0, y1, u); }, E.io, () => { v.x = x1; v.y = y1; }); } }); }
        else if (e.fait === 'courant') { fin = Math.max(fin, 500); this.quand(q0, () => { if (!un) { un = true; this.sons.joue('flot'); } this.flux = this.t; for (const m of e.va) { const v = this.V.get(m.id); if (!v) continue; const x0 = p.x(m.de), x1 = p.x(m.vers), y = e.y;
          if (!m.tour) this.anime(0, 450, u => { v.x = mix(x0, x1, u); v.saut = Math.sin(u * Math.PI) * .06; }, E.io, () => { v.x = x1; v.saut = 0; });
          else { const k = v.k; this.anime(0, 450, u => { v.x = x0 + e.sens * u * .8; v.a = Math.max(0, 1 - u * 2); }, E.io, () => { v.x = x1; v.a = 1; }); this.fx.push({ t0: this.t, d: 450, f: (g, u) => { const a = E.io(u); this.sprite(g, k, x1 - e.sens * .8 * (1 - a), y, 1, 1, 0, borne(a * 2 - 1, 0, 1)); } }); } } }); }
      }
      return fin;
    }
    // ---------- la forêt d'algues (monde 3)
    /* le deuxième bout s'allume, la lumière se rejoint au milieu, puis toute la guirlande éclate, une perle après l'autre ; un bout rejoint le décor */
    _defaire(e) {
      const p = this.partie, T0 = 430; { const q = this.V.get(e.L.find(q => q.i === e.i).id); if (q) { q.k = 'gousse1'; q.tl = this.t; this.sons.joue('sauve'); this.anime(0, 380, u => { q.ex = q.ey = 1 + Math.sin(u * Math.PI) * .28; }, E.lin, () => { q.ex = q.ey = 1; }); this._anneau(p.x(e.i), p.y(e.i), .8, '#fff', 360); } } this.vibre(12); for (const q of e.L) this.quand(T0 + q.n * 75, () => { const v = this.V.get(q.id), x = p.x(q.i), y = p.y(q.i), k = v ? v.k : 'gousse0'; this.V.delete(q.id); this.sons.joue('compte', q.n); this._bulle(x, y, 5, 1.1); this._eclats(x, y, 5, '#ffe9a0', 1); this._anneau(x, y, .7, '#fff3b8', 260); this.fx.push({ t0: this.t, d: 200, f: (g, u) => this.sprite(g, k, x, y, 1 + u * .3, 1 + u * .3, 0, 1 - u) }); });
      const n = Math.max(...e.L.map(q => q.n)), L = e.L.find(q => q.n === n), x = p.x(L.i), y = p.y(L.i); this.quand(T0 + n * 75 + 60, () => { this.sons.joue('sauve'); if (e.but != null) this._voler('lueur', x, y, e.but); if (this.rejoints.filter(o => o.nom === 'gousse1').length < 7) this._rejoint('gousse1', x, y); });
    }
    /* les guirlandes de cristaux : un fil de la couleur de chacune. Un bout allumé envoie sa lumière jusqu'au milieu ; l'autre bout respire doucement dans un halo : c'est lui qu'il reste à allumer */
    _guirlandes(g, G, t, vif) {
      const c = this.c, L = {}; for (const v of G) (L[v.o.l] = L[v.o.l] || []).push(v); g.lineCap = g.lineJoin = 'round';
      for (const l in L) {
        const S = L[l], col = this.niv.fils[(l - 1) % this.niv.fils.length], pres = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 1.05, P = [S.find(v => S.filter(q => q !== v && pres(q, v)).length < 2)], pt = v => [(v.x + .5) * c, (v.y + .5) * c]; if (!P[0]) continue;
        for (;;) { const q = S.find(v => !P.includes(v) && pres(v, P[P.length - 1])); if (!q) break; P.push(q); } const X = P.map(pt), n = X.length;
        // une ligne le long du fil, de a à b (en perles)
        const ligne = (a, b) => { g.beginPath(); const en = u => { const i = Math.min(n - 2, Math.max(0, Math.floor(u))), k = u - i; return [mix(X[i][0], X[i + 1][0], k), mix(X[i][1], X[i + 1][1], k)]; }; g.moveTo(...en(a)); for (let i = Math.floor(a) + 1; i < b; i++) g.lineTo(...X[i]); g.lineTo(...en(b)); };
        if (n > 1) { for (const [w, k] of [[.2, col[0]], [.1, col[1]]]) { g.lineWidth = c * w; g.strokeStyle = k; ligne(0, n - 1); g.stroke(); } }
        const allume = v => v.k === 'gousse1', A = allume(P[0]), B = allume(P[n - 1]);
        for (const [on, v, dep] of [[A, P[0], 0], [B, P[n - 1], 1]]) if (on && n > 1) { const u = E.io(borne((this.t - (v.tl || 0)) / (A && B ? 380 : 900), 0, 1)) * (n - 1) / 2, [a, b] = dep ? [n - 1 - u, n - 1] : [0, u]; if (u <= .02) continue;
          for (const [w, k, al] of [...[.74, .66, .58, .5, .43, .36, .3, .24].map(w => [w, '#ffdc80', .12]), [.13, '#fffae6', 1]]) { g.globalAlpha = al; g.lineWidth = c * w; g.strokeStyle = k; ligne(a, b); g.stroke(); } g.globalAlpha = 1; }
        if (n > 1 && A !== B) { const v = A ? P[n - 1] : P[0], [x, y] = pt(v), k = vif ? .5 + .5 * Math.sin(t / 850) : .6, r = c * (.74 + .06 * k), z = g.createRadialGradient(x, y, c * .2, x, y, r); z.addColorStop(0, 'rgba(255,240,186,.95)'); z.addColorStop(.6, 'rgba(255,226,140,.5)'); z.addColorStop(1, 'rgba(255,226,140,0)'); g.globalAlpha = .55 + .35 * k; g.fillStyle = z; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; }
      }
    }
    /* un bouton s'ouvre en fleur */
    _fleurit(e, X, Y) {
      const v = this.V.get(e.id); if (!v) return; this.sons.joue('sauve'); this.vibre(9); v.k = 'gousse1'; v.tl = this.t; this.anime(0, 420, u => { const k = 1 + Math.sin(u * Math.PI) * .28; v.ex = v.ey = k; }, E.lin, () => { v.ex = v.ey = 1; }); this._eclats(X, Y, 7, '#ffd3e6', 1); this._anneau(X, Y, .8, '#fff', 360); if (e.but != null) this._voler('lueur', X, Y, e.but);
    }
    /* un rideau d'algues : des lames serrées qui montent, dessinées pour une zone de w × h ; d = ce qui dépasse en haut */
    _algues(g, w, h, c, s, d = 0) {
      const r = D.alea(s * 7 + 3), n = Math.max(3, Math.round(w / c * 3.1)); g.save(); g.lineJoin = 'round';
      for (let rang = 0; rang < 2; rang++) for (let i = 0; i < n; i++) { const x = (i + .5 + (rang ? .35 : 0)) / n * w, l = c * (.2 + r() * .07), y0 = h + 1, y1 = (rang ? -d * .45 : -d) + r() * c * .3, H = y0 - y1, k = r() * 6, P = []; for (let q = 0; q <= 12; q++) { const u = q / 12, a = l * Math.pow(Math.sin(Math.PI * Math.min(1, .14 + u * .86)), .55), X = x + Math.sin(u * 4 + k) * c * .05; P.push([X, y0 - u * H, a]); }
        g.beginPath(); P.forEach(([X, Y, a], q) => (q ? g.lineTo(X - a, Y) : g.moveTo(X - a, Y))); for (const [X, Y, a] of P.slice().reverse()) g.lineTo(X + a, Y); g.closePath(); const z = g.createLinearGradient(0, y1, 0, y0), C = rang ? ['#e2d17a', '#b19c3e', '#7d7428'] : ['#b9a748', '#877c2e', '#5d5a22']; z.addColorStop(0, C[0]); z.addColorStop(.45, C[1]); z.addColorStop(1, C[2]); g.fillStyle = z; g.fill(); g.lineWidth = Math.max(.8, c * .02); g.strokeStyle = 'rgba(77,74,24,.75)'; g.stroke();
        g.beginPath(); P.slice(1, 12).forEach(([X, Y], q) => (q ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.lineWidth = Math.max(1, c * .03); g.strokeStyle = rang ? 'rgba(255,248,196,.6)' : 'rgba(240,226,140,.35)'; g.stroke(); if (rang && i % 2) { const [X, Y] = P[4 + (i % 3) * 2]; g.beginPath(); g.ellipse(X + l * .5, Y, c * .07, c * .055, .4, 0, 7); g.fillStyle = '#f0dc80'; g.fill(); g.lineWidth = 1; g.stroke(); } }
      g.restore();
    }
    /* une grande voile à la place des algues : une vieille toile d'un seul morceau. Tout est en cases : W le long de la barre, H la profondeur.
       Rien n'est aligné sur les cases, exprès : quelques grands plis qui se resserrent vers le bas, deux coutures courbes, deux pièces cousues, une queue de cachalot peinte et délavée. droit : l'angle qui remet la queue debout quand la voile s'ouvre de côté */
    _toile(g, W, H, c, droit = 0) {
      const serre = (x, d) => W / 2 + (x - W / 2) * (1 - .2 * Math.pow(borne(d / H, 0, 1), 1.4)), trait = (P, l, k) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = l; g.strokeStyle = k; g.stroke(); }; g.save(); g.scale(c, c); g.lineCap = g.lineJoin = 'round';
      g.fillStyle = D.deg(g, 0, -.4, 0, H + .4, ['#fbeecb', '#f6e4bb', '#e9cd98']); g.fillRect(-.6, -.6, W + 1.2, H + 1.2);
      { const q = g.createRadialGradient(W * .42, H * .3, 0, W * .42, H * .3, W * .62); q.addColorStop(0, 'rgba(255,252,238,.75)'); q.addColorStop(1, 'rgba(255,252,238,0)'); g.fillStyle = q; g.fillRect(-.6, -.6, W + 1.2, H + 1.2); }
      // la marque du bateau : une queue de cachalot, peinte à la main il y a longtemps
      { const k = Math.min(W, H) * .5; g.save(); g.translate(W * .5, H * .47); g.rotate(droit); g.scale(k, k); g.beginPath(); g.moveTo(0, -.2); g.bezierCurveTo(-.14, -.38, -.42, -.42, -.66, -.36); g.bezierCurveTo(-.56, -.12, -.34, .02, -.12, .06); g.bezierCurveTo(-.09, .2, -.12, .34, -.2, .46); g.quadraticCurveTo(0, .4, .2, .46); g.bezierCurveTo(.12, .34, .09, .2, .12, .06); g.bezierCurveTo(.34, .02, .56, -.12, .66, -.36); g.bezierCurveTo(.42, -.42, .14, -.38, 0, -.2); g.closePath(); g.fillStyle = 'rgba(74,140,150,.42)'; g.fill(); for (const [y, l] of [[.56, .46], [.67, .28]]) { g.beginPath(); g.moveTo(-l, y); g.bezierCurveTo(-l * .5, y - .07, -l * .3, y + .06, 0, y); g.bezierCurveTo(l * .3, y - .06, l * .5, y + .07, l, y); g.lineWidth = .045; g.strokeStyle = 'rgba(74,140,150,.4)'; g.stroke(); } g.restore(); }
      // les plis : une ombre douce d'un côté, une lumière de l'autre
      for (const [x, d0, d1, l, s] of [[.05, -.1, .9, .34, .05], [.17, -.1, .58, .24, -.06], [.31, -.1, 1.05, .46, .1], [.47, -.1, .42, .22, -.04], [.6, -.1, .86, .4, -.12], [.73, .28, 1.05, .3, .06], [.84, -.1, .66, .34, -.05], [.96, -.1, 1, .3, -.04]]) {
        const G = [], N = 16; for (let i = 0; i <= N; i++) { const u = i / N, d = mix(d0, d1, u) * H; G.push([serre(x * W, d) + Math.sin(u * 3.4 + x * 9) * s * 2, d, l * Math.pow(Math.sin(Math.PI * mix(d0 < 0 ? .16 : 0, 1, u)), .8)]); } const m = G[N >> 1][0];
        for (const [e, K] of [[1, ['rgba(176,128,66,.36)', 'rgba(176,128,66,0)']], [-1, ['rgba(255,253,240,.5)', 'rgba(255,253,240,0)']]]) { g.beginPath(); G.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); for (const [X, Y, q] of G.slice().reverse()) g.lineTo(X + e * q, Y); g.closePath(); g.fillStyle = D.deg(g, m, 0, m + e * l, 0, K); g.fill(); }
        trait(G.slice(0, N - 2).map(q => [q[0], q[1]]), .022, 'rgba(160,116,62,.32)');
      }
      // deux coutures, courbes comme la toile
      for (const [x, s] of [[.255, .1], [.69, -.13]]) { const P = [], Q = []; for (let i = 0; i <= 24; i++) { const d = mix(-.3, H + .3, i / 24), X = serre(x * W, d) + Math.sin(d * .9 + x * 5) * s; P.push([X, d]); Q.push([X + .085, d]); } trait(P, .03, 'rgba(158,114,60,.6)'); g.setLineDash([.09, .11]); trait(Q, .028, 'rgba(158,114,60,.55)'); g.setLineDash([]); }
      // deux pièces cousues de travers
      for (const [x, y, w, h, r, k] of [[.13, .4, .95, .72, -.13, '#eec78c'], [.83, .62, .74, .86, .16, '#e3c9a0']]) { g.save(); g.translate(serre(x * W, y * H), y * H); g.rotate(r); g.beginPath(); g.moveTo(-w / 2, -h / 2 + .04); g.quadraticCurveTo(0, -h / 2 - .03, w / 2, -h / 2); g.quadraticCurveTo(w / 2 - .04, 0, w / 2 + .02, h / 2 - .03); g.quadraticCurveTo(0, h / 2 + .05, -w / 2 + .03, h / 2); g.quadraticCurveTo(-w / 2 - .03, 0, -w / 2, -h / 2 + .04); g.closePath(); g.fillStyle = k; g.fill(); g.lineWidth = .025; g.strokeStyle = 'rgba(150,104,52,.55)'; g.stroke();
        const S = (X, Y, u, v) => { g.beginPath(); g.moveTo(X - u, Y - v); g.lineTo(X + u, Y + v); g.lineWidth = .035; g.strokeStyle = '#a5773f'; g.stroke(); }; for (let i = 0; i < 4; i++) { const u = (i + .5) / 4 - .5; S(u * w * .94, -h / 2, .015, .07); S(u * w * .94 + .02, h / 2, -.02, .07); } for (let i = 0; i < 3; i++) { const u = (i + .5) / 3 - .5; S(-w / 2, u * h * .9, .07, .015); S(w / 2, u * h * .9 + .02, .07, -.02); } g.restore(); }
      // l'ourlet du bas, qui ondule, avec sa corde
      { const P = [], y = x => H - .24 + Math.sin(x * 1.15 + .6) * .06 + Math.sin(x * 2.7) * .025; for (let x = -.5; x <= W + .5; x += .12) P.push([x, y(x)]); g.beginPath(); P.forEach(([x, d], i) => (i ? g.lineTo(x, d) : g.moveTo(x, d))); g.lineTo(W + .6, H + .6); g.lineTo(-.6, H + .6); g.fillStyle = 'rgba(190,144,82,.26)'; g.fill(); trait(P, .085, '#8f6431'); trait(P, .05, '#dcb676'); }
      g.restore();
    }
    /* la barre de bois et la toile déjà enroulée dessous, serrée par quelques cordes : y = le haut, e = l'épaisseur du rouleau, tour = de combien il a tourné. Les bouts passent sous le cadre */
    _vergue(g, x0, x1, y, e, c, tour = 0) {
      const W = (x1 - x0) / c, E_ = e / c, b = .17, L = [-.12, ...[.115, .3, .47, .705, .885].map(k => k * W), W + .12]; g.save(); g.translate(x0, y); g.scale(c, c); g.lineCap = g.lineJoin = 'round';
      const bas = i => E_ + .05 + (i % 2 ? .05 : .015) + E_ * .12, rouleau = () => { g.beginPath(); g.moveTo(L[0] - .3, b * .5); g.lineTo(L[0] - .3, E_); for (let i = 0; i < L.length - 1; i++) { if (!i) g.lineTo(L[0], E_ * .95); const a = L[i], z = L[i + 1], h = bas(i); g.bezierCurveTo(a + (z - a) * .18, h + .02, a + (z - a) * .8, h + .03, z, E_ * .86); } g.lineTo(W + .5, E_); g.lineTo(W + .5, b * .5); g.closePath(); };
      // l'ombre du rouleau et les petites fronces de la toile qui en sort
      { const o = g.createLinearGradient(0, E_, 0, E_ + .42); o.addColorStop(0, 'rgba(110,72,30,.5)'); o.addColorStop(1, 'rgba(110,72,30,0)'); g.fillStyle = o; g.fillRect(-.6, E_ - .05, W + 1.2, .47); }
      for (const [k, l, s] of [[.06, .4, .03], [.16, .62, -.05], [.245, .3, .02], [.36, .7, .06], [.44, .34, -.03], [.56, .52, -.06], [.65, .3, .02], [.75, .66, .05], [.83, .36, -.02], [.94, .5, -.04]]) { const x = k * W; g.beginPath(); g.moveTo(x - .05, E_); g.quadraticCurveTo(x + s, E_ + l * .5, x + s * 1.6, E_ + l); g.quadraticCurveTo(x + s + .05, E_ + l * .45, x + .07, E_); { const o = g.createLinearGradient(0, E_, 0, E_ + l); o.addColorStop(0, 'rgba(142,94,42,.5)'); o.addColorStop(1, 'rgba(142,94,42,0)'); g.fillStyle = o; } g.fill(); }
      rouleau(); g.fillStyle = D.deg(g, 0, b * .5, 0, E_ + .1, ['#d9b67c', [.3, '#fdf3d6'], [.62, '#efd7a6'], '#b98c50'].map((q, i) => (Array.isArray(q) ? q : [i / 3, q]))); g.fill(); g.save(); g.clip();
      // le bord enroulé tourne avec la barre ; les plis partent des cordes
      for (let k = 0; k < 2; k++) { const a = ((tour / Math.PI + k / 2) % 1 + 1) % 1, q = b + (E_ - b) * (.5 - Math.cos(a * Math.PI) * .5); g.beginPath(); for (let x = -.4; x <= W + .4; x += .2) g.lineTo(x, q + Math.sin(x * 1.7 + k * 2) * .025); g.lineWidth = .03 * Math.sin(a * Math.PI) + .004; g.strokeStyle = 'rgba(146,102,52,.6)'; g.stroke(); }
      for (let i = 1; i < L.length - 1; i++) for (const [u, v, l] of [[-1, .35, .34], [1, .3, .42], [-1, .7, .24], [1, .75, .28]]) { const x = L[i] + u * .06, m = mix(b, E_, v); g.beginPath(); g.moveTo(x, m); g.quadraticCurveTo(x + u * l * .5, m + (v - .5) * .02, x + u * l, m + (v - .5) * .16); g.lineWidth = .028; g.strokeStyle = 'rgba(150,104,52,.5)'; g.stroke(); }
      g.restore(); rouleau(); g.lineWidth = .035; g.strokeStyle = '#8d6532'; g.stroke();
      // la barre
      g.beginPath(); g.rect(-.6, 0, W + 1.2, b); g.fillStyle = D.deg(g, 0, 0, 0, b, ['#c08a50', '#93602f', '#6d4520']); g.fill(); for (const d of [0, b]) { g.beginPath(); g.moveTo(-.6, d); g.lineTo(W + .6, d); g.lineWidth = .035; g.strokeStyle = '#54341a'; g.stroke(); } for (const [a, z, d, k] of [[.05, .22, .045, 'rgba(255,220,160,.5)'], [.33, .6, .05, 'rgba(255,220,160,.5)'], [.74, .93, .042, 'rgba(255,220,160,.5)'], [.14, .29, .11, 'rgba(66,38,14,.4)'], [.5, .67, .115, 'rgba(66,38,14,.4)'], [.8, .87, .11, 'rgba(66,38,14,.4)']]) { g.beginPath(); g.moveTo(a * W, d); g.quadraticCurveTo((a + z) / 2 * W, d + .012, z * W, d); g.lineWidth = .02; g.strokeStyle = k; g.stroke(); }
      // les cordes : deux tours, un nœud, deux bouts qui pendent
      for (let i = 1; i < L.length - 1; i++) { const x = L[i], s = i % 2 ? 1 : -1, bo = Math.sin(tour * 2 + i * 1.7) * .03; for (const [l, k] of [[.1, '#6f4a20'], [.058, '#e6c488']]) { g.lineWidth = l; g.strokeStyle = k; for (const u of [-.035, .035]) { g.beginPath(); g.moveTo(x + u - .02 * s, -.02); g.quadraticCurveTo(x + u + .05 * s, E_ * .5, x + u - .02 * s, E_ * .9); g.stroke(); } g.beginPath(); g.moveTo(x, E_ * .9); g.quadraticCurveTo(x - .09, E_ + .08, x - .07 + bo, E_ + .2 + .04 * (i % 3)); g.moveTo(x, E_ * .9); g.quadraticCurveTo(x + .07, E_ + .05, x + .09 + bo, E_ + .14 + .03 * (i % 2)); g.stroke(); } g.beginPath(); g.ellipse(x, E_ * .9, .075, .06, 0, 0, 7); g.fillStyle = '#e6c488'; g.fill(); g.lineWidth = .024; g.strokeStyle = '#6f4a20'; g.stroke(); }
      g.restore();
    }
    /* le petit dessin du but : une voile à demi roulée sous sa barre */
    _icVoile(g, w) {
      g.save(); g.scale(w, w); g.lineCap = g.lineJoin = 'round'; const F = () => { g.beginPath(); g.moveTo(.13, .3); g.bezierCurveTo(.2, .5, .17, .7, .1, .9); g.quadraticCurveTo(.3, .8, .5, .88); g.quadraticCurveTo(.7, .96, .9, .86); g.bezierCurveTo(.82, .68, .81, .5, .87, .3); g.closePath(); };
      F(); g.lineWidth = .11; g.strokeStyle = '#6b4a24'; g.stroke(); g.fillStyle = D.deg(g, 0, .3, 0, .9, ['#fff6dc', '#f1d9a8']); g.fill(); g.save(); g.clip(); for (const [x, s] of [[.34, .05], [.62, -.05]]) { g.beginPath(); g.moveTo(x, .3); g.quadraticCurveTo(x + s, .6, x - s * .4, .95); g.lineWidth = .05; g.strokeStyle = 'rgba(176,128,66,.6)'; g.stroke(); } g.restore();
      D.rr(g, .06, .16, .88, .24, .12); g.fillStyle = D.deg(g, 0, .16, 0, .4, ['#fff3d2', '#d8b377']); g.fill(); g.lineWidth = .05; g.strokeStyle = '#6b4a24'; g.stroke(); D.rr(g, 0, .08, 1, .13, .065); g.fillStyle = '#a56d38'; g.fill(); g.strokeStyle = '#54341a'; g.lineWidth = .045; g.stroke(); for (const x of [.28, .7]) { g.beginPath(); g.moveTo(x, .06); g.lineTo(x, .42); g.lineWidth = .1; g.strokeStyle = '#6f4a20'; g.stroke(); g.lineWidth = .055; g.strokeStyle = '#eccb8e'; g.stroke(); }
      g.restore();
    }
    /* la voile entière, pan par pan : une toile tendue, tenue en haut par sa barre. La barre descend en l'enroulant et découvre les cases */
    _voilure(g) {
      const p = this.partie, c = this.c, t = this.t; if (!this._voiles || this._voiles.c !== c || this._voiles.p !== p) {
        const C = {}, K = D.boucles(p.w, p.h, p.on), W = this._voiles = { c, p, L: [], contour: x => { x.beginPath(); for (const B of K) { D.lisse(B, c, 4, Math.min(15, c * .3), 2).forEach(([X, Y], i) => (i ? x.lineTo(X, Y) : x.moveTo(X, Y))); x.closePath(); } } }; this.liensV.forEach((r, y) => [...r].forEach((k, x) => { if (this.rideauV[k]) (C[k] = C[k] || []).push([x, y]); })); for (const P of this.pansV || [Object.keys(C)]) {
          const B = P.map(l => { const X = C[l].map(q => q[0]), Y = C[l].map(q => q[1]); return { l, x0: Math.min(...X), x1: Math.max(...X) + 1, y0: Math.min(...Y), y1: Math.max(...Y) + 1 }; }), couche = B.every(b => b.y1 - b.y0 === 1), gauche = !couche && B[B.length - 1].x0 < B[0].x0, d0 = couche ? B[0].y0 : gauche ? B[0].x1 : B[0].x0;
          for (const b of B) { [b.s0, b.s1] = couche ? [b.x0, b.x1] : [b.y0, b.y1]; [b.a, b.b] = couche ? [b.y0 - d0, b.y1 - d0] : gauche ? [d0 - b.x1, d0 - b.x0] : [b.x0 - d0, b.x1 - d0]; } const s0 = Math.min(...B.map(b => b.s0)), s1 = Math.max(...B.map(b => b.s1)), z = B[B.length - 1].b, d = this.dpr, bord = .4, im = this.creer(Math.ceil((s1 - s0 + 2 * bord) * c * d), Math.ceil((z + bord) * c * d)), q = im.getContext('2d'); q.scale(d, d); q.translate(bord * c, 0); this._toile(q, s1 - s0, z, c, couche ? 0 : -Math.PI / 2);
          // l'ombre du cadre sur la toile, tout le long du contour : la voile a l'air de passer dessous
          q.translate(-s0 * c, 0); if (couche) q.translate(0, -d0 * c); else if (gauche) q.transform(0, -1, 1, 0, 0, d0 * c); else q.transform(0, 1, 1, 0, 0, -d0 * c); W.contour(q); q.lineJoin = 'round'; for (let k = 0; k < 12; k++) { q.lineWidth = c * (.05 + k * .035); q.strokeStyle = `rgba(104,66,26,${.075 - k * .004})`; q.stroke(); } q.globalCompositeOperation = 'destination-in'; q.fill(); /* découpée au bord du cadre une fois pour toutes */
          W.L.push({ B, couche, gauche, d0, s0, s1, z, im, bord });
        }
      }
      // tout est peint sur une image à part, faite quand la barre s'arrête ; au repos, on la recopie
      const F = this._voiles, m = Math.ceil(c * .3), d_ = this.dpr, L_ = []; for (const V of F.L) { const n = V.B.findIndex(b => !this.rideauV[b.l].parti); if (n < 0) continue; const b = V.B[n], R = this.rideauV[b.l], f = V.B[n + 1]; if (R.vise != null && R.n > 0) { const k = 1 - Math.exp(-Math.min(60, t - (R.t || t)) / 110); R.u += (R.vise - R.u) * k; } R.t = t;
        const y = mix(V.z + .6, mix(b.a, f ? b.b : b.b + .5, R.u) + (R.sec || 0) * .025, this.hisse); L_.push([V, y]); }
      if (!L_.length) return; const cle = L_.map(q => q[1].toFixed(3)).join(); if (F.cle !== cle) { F.cle = cle; F.pret = false; for (const [V, pos] of L_) this._pan(g, V, pos, c, F.contour); return; }
      if (!F.pret) { F.pret = true; const T = F.im = F.im || this.creer(Math.ceil((p.w * c + 2 * m) * d_), Math.ceil((p.h * c + 2 * m) * d_)), x = T.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, T.width, T.height); x.setTransform(d_, 0, 0, d_, m * d_, m * d_); for (const [V, pos] of L_) this._pan(x, V, pos, c, F.contour); }
      g.drawImage(F.im, -m, -m, F.im.width / d_, F.im.height / d_);
    }
    _pan(g, V, pos, c, contour) {
      const place = () => (V.couche ? g.transform(1, 0, 0, 1, 0, V.d0 * c) : g.transform(0, 1, V.gauche ? -1 : 1, 0, V.d0 * c, 0)); { const e = (.36 + .24 * Math.min(1, pos / V.z)) * c;
        g.save(); place(); const l = V.z - pos; if (l > .02) { const d = this.dpr, y = pos * c; g.drawImage(V.im, 0, y * d, V.im.width, V.im.height - y * d, (V.s0 - V.bord) * c, y, V.im.width / d, V.im.height / d - y); } g.restore(); g.save(); contour(g); g.clip(); place(); this._vergue(g, V.s0 * c, V.s1 * c, pos * c, e, c, pos * 7); g.restore(); }
    }
    /* un cran du rideau, dessiné une fois ; couché = le rideau du bas (rangées), sinon celui des côtés (colonnes) */
    _cran(l) {
      const c = this.c, d = this.dpr, p = this.partie, cle = [l, c, d].join(); if (this._rideauI[l] && this._rideauI[l].cle === cle) return this._rideauI[l]; const L = p.niveau.liens, C = []; L.forEach((r, y) => [...r].forEach((k, x) => { if (+k === +l) C.push([x, y]); })); const x0 = Math.min(...C.map(q => q[0])), x1 = Math.max(...C.map(q => q[0])) + 1, y0 = Math.min(...C.map(q => q[1])), y1 = Math.max(...C.map(q => q[1])) + 1, m = c * .5, im = this.creer(Math.ceil(((x1 - x0) * c + 2 * m) * d), Math.ceil(((y1 - y0) * c + m) * d)), g = im.getContext('2d'); g.scale(d, d); g.translate(m, m);
      const couche = y1 - y0 === 1; if (couche) { g.fillStyle = '#4c4d1e'; for (const [x, y] of C) g.fillRect((x - x0) * c, (y - y0) * c + c * .2, c + .5, c * .8 + .5); this._algues(g, (x1 - x0) * c, c, c, l, c * .42); } else for (const [x, y] of C) { g.save(); g.fillStyle = '#4c4d1e'; g.fillRect((x - x0) * c, (y - y0) * c, c + .5, c + .5); g.restore(); }
      if (!couche) { for (let x = x0; x < x1; x++) { const Y = C.filter(q => q[0] === x).map(q => q[1]), a = Math.min(...Y), n = Y.length; g.save(); g.translate((x - x0) * c, (a - y0) * c); this._algues(g, c, n * c, c, l * 11 + x, 0); g.restore(); } } return (this._rideauI[l] = { cle, im, x: x0 * c - m, y: y0 * c - m, w: im.width / d, h: im.height / d, couche, cote: (x0 + x1) / 2 < p.w / 2 ? -1 : 1 });
    }
    /* joué contre le rideau : il s'entrouvre, puis le cran entier s'écarte et rend ses cases */
    _ecarte(e, X, Y) {
      const R = this.rideauV[e.l]; this.sons.joue(e.reste ? 'corde' : 'libre'); this.vibre(e.reste ? 9 : 18); if (e.but != null) this._voler('lueur', X, Y, e.but); R.n = e.reste; this._bulle(X, Y, 6);
      // la voile : chaque touche enroule un peu de toile et la barre descend un peu ; à la dernière, elle va d'un trait jusqu'au cran suivant, puis les pièces tombent
      if (this.niv.voile) { if (e.reste) { R.vise = .42 * (R.n0 - e.reste) / Math.max(1, R.n0 - 1); this.anime(0, 420, u => { R.sec = Math.sin(u * 14) * (1 - u); }, E.lin, () => { R.sec = 0; }); return; } const u0 = R.u; R.sec = 0; for (const q of e.L) this.V.delete(q.id); this.anime(0, 640, u => { R.u = mix(u0, 1, u); }, E.io, () => { R.parti = true; }); this.peur = Math.max(this.peur, .4); return; }
      if (e.reste) { const u0 = R.u, u1 = .3 * Math.min(1, (R.n0 - e.reste) / Math.max(1, R.n0 - 1)); /* chaque fois un peu plus */ this.anime(0, 480, u => { R.sec = Math.sin(u * 16) * (1 - u); R.u = mix(u0, u1, Math.min(1, u * 1.6)); }, E.lin, () => { R.sec = 0; R.u = u1; }); return; }
      for (const q of e.L) this.V.delete(q.id); const u0 = R.u; this.anime(0, 620, u => { R.u = mix(u0, 1, u); }, E.io, () => { R.parti = true; }); this.peur = Math.max(this.peur, .5);
    }
    /* la tige gagne une case */
    _grandit(e, X, Y) {
      const p = this.partie, y0 = p.y(e.i), y1 = p.y(e.j), q = e.idq != null && this.V.get(e.idq); this.sons.joue(e.fini ? 'sauve' : 'nait'); this.vibre(e.fini ? 18 : 9); if (q) this.anime(0, 200, u => { q.ex = q.ey = 1 - u; q.y = y1 - u * .3; }, E.in, () => { this.V.delete(e.idq); });
      const v = this._vis(e.o, e.j); v.y = y0; this.anime(0, 400, u => { v.y = mix(y0, y1, u); }, E.dos, () => { v.y = y1; }); this._bulle(X, y1, e.fini ? 12 : 5); if (e.but != null) this._voler('lueur', X, y1, e.but); if (e.fini) this.quand(300, () => { this._anneau(X, y1, 1.4, '#fff0a0', 560); this._eclats(X, y1, 14, '#ffe98a', 1.6); });
    }
    /* un dragon feuillu : il ouvre l'œil, puis il s'en va dans le décor */
    _dragon(e, X, Y) {
      const v = this.V.get(e.id); if (!v) return; if (e.reste) { v.k = 'dragon1'; this.sons.joue('nait'); this.vibre(9); this._bulle(X, Y, 6); this._eclats(X, Y, 8, '#d9c65c', 1.3); this.anime(0, 420, u => { v.ex = v.ey = .7 + .3 * u; }, E.dos, () => { v.ex = v.ey = 1; }); return; }
      this.V.delete(e.id); this.sons.joue('sauve'); this.vibre(16); this._bulle(X, Y, 10, 1.2); this._eclats(X, Y, 8, '#ffd27a', 1.2); if (e.but != null) this._voler('lueur', X, Y, e.but); this._rejoint('dragon1', X, Y);
    }
    /* une pelote roule d'une case, ou deux n'en font plus qu'une */
    _roule(e, X, Y) {
      const p = this.partie, v = this.V.get(e.id), q = e.idj != null && this.V.get(e.idj), x1 = p.x(e.j), s = Math.sign(x1 - X); if (!v) return; this.sons.joue('pose', 9); this.vibre(8); this.anime(0, 330, u => { v.x = mix(X, x1, u); v.rot = u * 6.283 * s; }, E.io, () => { v.x = x1; v.rot = 0; }); if (q) this.anime(20, 280, u => { q.x = mix(x1, X, u); q.saut = Math.sin(u * Math.PI) * .3; }, E.io, () => { q.x = X; q.saut = 0; });
    }
    _fusion(F, q0) {
      const p = this.partie; for (const e of F.ev) this.quand(q0, () => { const v = this.V.get(e.id), q = this.V.get(e.idj), x = p.x(e.i), y = p.y(e.i), x0 = p.x(e.j), y0 = p.y(e.j); this.sons.joue('gonfle'); this.vibre(20); if (q) this.anime(0, 230, u => { q.x = mix(x0, x, u); q.y = mix(y0, y, u); q.ex = q.ey = 1 - u * .3; q.rot = u * 3 * (Math.sign(x - x0) || 1); }, E.in, () => { this.V.delete(e.idj); }); this.quand(200, () => { if (v) { v.m = e.m; this.anime(0, 460, u => { v.ex = v.ey = .72 + .28 * u; }, E.dos, () => { v.ex = v.ey = 1; }); } this._anneau(x, y, 1.1 + e.m * .12, '#ffe9c0', 480); this._eclats(x, y, 12, '#e8c48c', 1.5); this._bulle(x, y, 10, 1.3); if (e.but != null) this._voler('lueur', x, y, e.but); }); });
      return 640;
    }
    _boule(g, v) { const m = v.m || (v.m = v.o.m), s = .82 + Math.min(4, m - 1) * .13, b = this.reg.calme ? 0 : Math.sin(this.t / 900 + v.id) * .014; let X = v.x + v.dx, Y = v.y + v.dy - (v.saut || 0) - (s - 1) * .3 + (v.tasse || 0) * .42; const h = v.haut ? 1.07 : 1; this.sprite(g, 'pelote', X, Y, v.ex * s * h * (1 + b), v.ey * s * h * (1 - b), v.rot, v.a); }
    /* la loutre nage dans la case qu'on vient de vider */
    _nage(e, X, Y) {
      const p = this.partie, v = this.V.get(e.id), q = e.idj != null && this.V.get(e.idj), x1 = p.x(e.j), y1 = p.y(e.j); if (!v) return; this.sons.joue('jet'); this.vibre(12); if (x1 !== X) v.sens = Math.sign(x1 - X); this.anime(0, 410, u => { v.x = mix(X, x1, u); v.y = mix(Y, y1, u); v.saut = Math.sin(u * Math.PI) * .16; v.rot = Math.sin(u * Math.PI) * .22 * (y1 > Y ? 1 : -1) * (v.sens || 1); }, E.io, () => { v.x = x1; v.y = y1; v.saut = v.rot = 0; }); for (let i = 0; i < 4; i++) this.quand(i * 80, () => this._bulle(v.x, v.y + .2, 2, .6)); if (q) this.anime(40, 330, u => { q.x = mix(x1, X, u); q.y = mix(y1, Y, u); }, E.io);
      if (e.reste_ != null) this.quand(300, () => { this.aff[0] = e.reste_; this.hudSale = true; const h = this.hudBut && this.hudBut[0]; if (h) h.t = this.t; if (!e.reste_) this.sons.joue('but'); });
    }
    /* un bébé arrivé sur la grande feuille : il glisse jusqu'à son bout, et la pièce d'en dessous remonte à sa place */
    _glisse(F, q0) {
      const p = this.partie; for (const e of F.ev) this.quand(q0, () => { const v = this.V.get(e.id), q = e.idj != null && this.V.get(e.idj), x0 = p.x(e.i), y0 = p.y(e.i), x1 = p.x(e.j), y1 = p.y(e.j), s = Math.sign(x1 - x0) || 1; if (!v) return; this.sons.joue('vague'); this.vibre(20); v.coupe = false; v.haut = true;
        this.anime(0, 860, u => { const a = borne(u / .22, 0, 1), b = E.io(borne((u - .18) / .56, 0, 1)), c = borne((u - .74) / .26, 0, 1); v.x = mix(x0, x1, b); v.y = c > 0 ? mix(y0 + 1.12, y1, c * c) : y0 + a * .74 + b * .38; v.rot = (Math.sin(borne((u - .1) / .66, 0, 1) * Math.PI) * .42 + Math.sin(u * 30) * .04) * s; }, E.lin, () => { v.x = x1; v.y = y1; v.rot = 0; v.haut = false; this._tasse(v, .7); this.sons.joue('miam'); }); for (let i = 1; i < 8; i++) this.quand(i * 90, () => this._bulle(v.x - s * .3, v.y + .2, 2, .5));
        if (q) { this.anime(0, 240, u => { q.ex = q.ey = 1 - u; }, E.in, () => { q.x = x0; q.y = y0; }); this.anime(420, 260, u => { q.ex = q.ey = u; }, E.dos, () => { q.ex = q.ey = 1; }); } });
      return 940;
    }
    // ---------- les abysses (monde 6)
    /* le poisson-lampe avance d'une case, et sa lumière gagne les cases sombres autour de lui */
    _eclaire(e, X, Y) {
      this._nage(Object.assign({}, e, { reste_: null }), X, Y); const p = this.partie; if (!e.L.length) return;
      this.quand(230, () => { this.ombreV = this.ombreV.map((b, i) => b && !e.L.includes(i)); this.sons.joue('tinte', e.L.length * 2); this._anneau(p.x(e.j), p.y(e.j), 1.7, '#fff3b8', 520); e.L.forEach((i, q) => { this._eclats(p.x(i), p.y(i), 3, '#ffe9a0', .8); if (e.but != null) this.quand(q * 60, () => this._voler('lueur', p.x(i), p.y(i), e.but)); }); });
    }
    /* l'ombre : un seul voile bleu nuit aux bords ronds, peint une fois ; quand la lumière avance, l'ancien voile fond dans le nouveau. dessus = le voile léger posé sur les pièces */
    _voile(S) {
      const p = this.partie, c = this.c, d = this.dpr, W = p.w * c, H = p.h * c, i = this.creer(Math.ceil(W * d), Math.ceil(H * d)), x = i.getContext('2d'); if (!S.some(Boolean)) return i; x.scale(d, d); const B = D.boucles(p.w, p.h, S), trace = e => { x.beginPath(); for (const b of B) { D.lisse(b, c, e, c * .46, 2).forEach((q, k) => (k ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); } };
      for (const [e, a] of [[-.01, .28], [-.05, .34], [-.1, .5]]) { trace(c * e); x.fillStyle = `rgba(24,26,84,${a})`; x.fill('evenodd'); } x.save(); trace(-c * .1); x.clip('evenodd'); const r = D.alea(17); for (let q = 0; q < 16; q++) { const X = r() * W, Y = r() * H, R = c * (.8 + r() * 1.6), z = x.createRadialGradient(X, Y, 0, X, Y, R); z.addColorStop(0, r() < .5 ? 'rgba(92,86,190,.42)' : 'rgba(10,12,56,.36)'); z.addColorStop(1, 'rgba(40,40,120,0)'); x.fillStyle = z; x.fillRect(X - R, Y - R, 2 * R, 2 * R); } for (let q = 0; q < 34; q++) { const X = r() * W, Y = r() * H, R = c * (.012 + r() * r() * .035); x.globalAlpha = .35 + r() * .5; x.fillStyle = r() < .3 ? '#ffe9b8' : '#cfd6ff'; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); } x.restore(); return i;
    }
    _fondOmbre(g, dessus) {
      const p = this.partie, c = this.c, W = p.w * c, H = p.h * c, im = this._fondre('ombreI', [W, H, this.dpr].join(), this.ombreV.map(b => +b).join(''), () => this._voile(this.ombreV), 520); g.globalAlpha = dessus ? .3 : 1; g.drawImage(im, 0, 0, W, H); g.globalAlpha = 1;
      if (!dessus) for (const v of this.V.values()) if (v.o.o === 'lampe') { const x = (v.x + .5) * c, y = (v.y + .5) * c, R = c * (1.62 + (this.reg.calme ? 0 : Math.sin(this.t / 700) * .06)), q = g.createRadialGradient(x, y, c * .2, x, y, R); q.addColorStop(0, 'rgba(255,240,178,.85)'); q.addColorStop(.55, 'rgba(255,236,170,.34)'); q.addColorStop(1, 'rgba(255,236,170,0)'); g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c, p.y(i) * c, c + .5, c + .5); g.clip(); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.restore(); }
    }
    /* un coup joué autour de la perle géante : une lumière s'allume et la valve se relève d'un cran, d'un trait */
    _ouvre(e) {
      const v = this.V.get(e.id), p = this.partie; if (!v) return; const u0 = v.ouv == null ? this._ouvDe(e.max - e.reste - 1, e.max) : v.ouv, u1 = this._ouvDe(e.max - e.reste, e.max, v.tp), k = e.max - e.reste - 1, [k0, kn] = this._rangT(v.tp || 0, e.max), [lx, ly] = this._perlee(k - k0, kn); this.sons.joue('huitre'); this.vibre(14); this.anime(0, 540, u => { v.ouv = mix(u0, u1, u); }, E.dos, () => { v.ouv = u1; }); this.anime(0, 420, u => { v.rot = Math.sin(u * 15) * .014 * (1 - u); }, E.lin, () => { v.rot = 0; });
      this._bulle(v.x + 1, v.y + 1, 9, 2); this.quand(160, () => { v.lum = Math.max(v.lum || 0, k + 1); v.tl = this.t; this.sons.joue('tinte', k); this._anneau(v.x + 1 + lx, v.y + 1 + ly, .5, '#fff3b8', 420); this._eclats(v.x + 1 + lx, v.y + 1 + ly, 6, '#ffe9a0', .9); if (e.but != null) this._voler('lueur', v.x + 1 + lx, v.y + 1 + ly, e.but); }); void p;
    }
    /* les lumières du temps q : la première, et combien il y en a. Sans « temps », toutes ensemble */
    _rangT(q, n) { const p = this.partie; return p.niveau.temps ? [q ? p.seuil(q - 1) : 0, p.niveau.temps[q].n] : [0, n]; }
    /* de combien le coquillage est ouvert avec L lumières : un peu à chaque coup, et nettement plus à chaque temps fini (q = le temps montré) */
    _ouvDe(L, n, q) { const p = this.partie, T = p.niveau.temps; if (!T || L >= n) return L / n; if (q == null) q = p.tempsOu; const [a, b] = this._rangT(q, n); return [0, .37, .62][q] + Math.min(1, (L - a) / b) * [.2, .12, .13][q]; }
    /* un temps est fini : ses lumières fondent dans le coquillage, qui se réchauffe et s'ouvre ; puis les nouvelles cases s'ouvrent, les cadeaux brillent, et les lumières suivantes arrivent */
    _tempsSuivant(F, q0) {
      if (this.partie.geante == null) return this._tempsAutre(F, q0);
      const p = this.partie, calme = this.reg.calme, O = this._ouvert;
      this.quand(q0, () => { const v = [...this.V.values()].find(v => v.o.g === 'geante'), a = p.niveau.temps[F.k], x = v.x + 1, y = v.y + 1, u0 = v.ouv, u1 = this._ouvDe(v.o.max - v.o.n, v.o.max, F.k), t0 = F.k - 1; this.sons.joue('perle'); this.vibre(26); this._anneau(x, y, 2.7, '#fff3cf', 900); this._bulle(x, y + .4, calme ? 5 : 12, 2);
        this.anime(0, 460, u => { v.fonte = u; }, E.io, () => { v.tp = F.k; v.lum = v.o.max - v.o.n; v.fonte = 0; v.pose = 0; }); this.anime(120, 900, u => { v.ouv = mix(u0, u1, u); v.chaud = t0 + u; }, E.io, () => { v.ouv = u1; v.chaud = F.k; }); this.anime(1000, 520, u => { v.pose = u; }, E.lin, () => { v.pose = 1; }); if (a.mot) this._dire(a.mot); });
      let d = 1000; if (F.neuves.length) { this.quand(q0 + 520, () => { p.on = O.on; this._cadreSuivant(); this.sons.joue('libre'); for (const e of F.neuves) { const v = this._vis(e.o, e.i); v.ex = v.ey = 0; const w = 260 + Math.abs(p.x(e.i) - (p.w - 1) / 2) * 45; this.anime(w, 340, u => { v.ex = v.ey = u; }, E.dos, () => { v.ex = v.ey = 1; }); if (!calme && e.i % 2) this.quand(w, () => this._bulle(p.x(e.i), p.y(e.i) + .3, 2, .7)); } }); d = 1250; }
      this.quand(q0 + 700, () => { if (O) p.ronde = O.ronde; if (p.ronde && !this.rondeT) { this.rondeT = this.t; this.sons.joue('flot'); } });
      F.dons.forEach((e, i) => this.quand(q0 + d + i * 190, () => { this.V.delete(e.de); const v = this._vis(e.o, e.i), X = p.x(e.i), Y = p.y(e.i); this.sons.joue('tinte', 4 + i * 3); this._anneau(X, Y, 1.05, '#fff6c8', 520); this._eclats(X, Y, 8, '#ffe9a0', 1); this.anime(0, 420, u => { v.ex = v.ey = .5 + .5 * u; }, E.dos, () => { v.ex = v.ey = 1; }); }));
      return d + 560;
    }
    /* la même chose pour les autres gestes : un mot, le plateau s'agrandit, puis arrivent ceux du temps suivant (bébés, obstacles) et les cadeaux. Rien ne monte vers le but, rien ne bloque l'image */
    _tempsAutre(F, q0) {
      const p = this.partie, calme = this.reg.calme, O = this._ouvert, a = p.niveau.temps[F.k], mx = (p.w - 1) / 2; let d = 500;
      if (F.objet) { /* une raie s'envole, puis la suivante se glisse sous le plateau */ this.quand(q0, () => { this.ancreT = this.t; this.sons.joue('libre'); this.quand(700, () => this.sons.joue('descente')); this.quand(2360, () => { this.objet = F.objet; this.ancreT = null; this.posee = false; this.anime(0, 700, u => { this.raieA = u; }, E.io, () => { this.raieA = 1; }); }); }); q0 += 2340; }
      this.quand(q0 + 80, () => { this.sons.joue('perle'); this.vibre(26); if (a.mot) this._dire(a.mot); if (this.niv.nuit) { const u0 = this.nuitV || 0, u1 = F.k / (p.niveau.temps.length - 1); this.anime(0, 1600, u => { this.nuitV = mix(u0, u1, u); }, E.io, () => { this.nuitV = u1; }); } });
      const arrive = (e, w) => { const v = this._vis(e.o, e.o.t === 'g' ? e.o.i : e.i); v.ex = v.ey = 0; this.anime(w, 360, u => { v.ex = v.ey = u; }, E.dos, () => { v.ex = v.ey = 1; }); return v; };
      if (F.neuves.length || O && O.on.some((x, i) => x !== p.on[i])) { this.quand(q0 + 420, () => { if (O) p.on = O.on; this._cadreSuivant(); this._voiles = null; this.sons.joue('libre'); for (const e of F.neuves) { const w = 240 + Math.abs(p.x(e.i) - mx) * 45; arrive(e, w); if (!calme && e.i % 2) this.quand(w, () => this._bulle(p.x(e.i), p.y(e.i) + .3, 2, .7)); } }); d = 1150; }
      if (F.va) { this.quand(q0 + d, () => { const v = this.V.get(F.va.id), x0 = v.x, y0 = v.y, x1 = p.x(F.va.vers), y1 = p.y(F.va.vers); this.sons.joue('flot'); v.haut = 1; this.anime(0, 1100, u => { v.x = mix(x0, x1, u); v.y = mix(y0, y1, u); v.saut = calme ? 0 : Math.abs(Math.sin(u * Math.PI * 4)) * .22; v.rot = calme ? 0 : Math.sin(u * Math.PI * 4) * .05; }, E.io, () => { v.x = x1; v.y = y1; v.saut = v.rot = v.haut = 0; this.sons.joue('pouf'); this._bulle(x1 + 1, y1 + .5, 8, 1.4); }); for (const e of F.va.bouge) { const w = this.V.get(e.id); if (!w) continue; const a = w.x, b = w.y; this.anime(260, 700, u => { w.x = mix(a, p.x(e.vers), u); w.y = mix(b, p.y(e.vers), u); }, E.io, () => { w.x = p.x(e.vers); w.y = p.y(e.vers); }); } }); d += 1200; }
      if (F.liens && this.niv.voile) { /* une nouvelle voile tombe : sa barre monte, la toile se déroule derrière elle et couvre les pièces */
        const pose = F.pose; this.quand(q0 + d, () => { this.liensV = F.liens; this.pansV = F.pans; this.tpsV = F.k; this.rideauV = {}; const n0 = a.tours || p.niveau.tours || 2; for (const e of pose) this.rideauV[e.o.l] = { n: n0, n0, u: 0, parti: false }; this._voiles = null; this.hisse = 0; this.hudSale = true; this.sons.joue('descente'); this.vibre(20); const Y = pose.map(e => p.y(e.i)), y0 = Math.min(...Y), y1 = Math.max(...Y) + 1; for (const e of pose) { const u = (y1 - p.y(e.i) - 1) / (y1 - y0), v = e.de != null && this.V.get(e.de); if (v) this.quand(1050 * (w0 => (w0 < .5 ? Math.sqrt(w0 / 2) : 1 - Math.sqrt((1 - w0) / 2)))(Math.min(1, u + .5 / (y1 - y0))), () => this.V.delete(e.de)); const w = this._vis(e.o, e.i); w.ex = w.ey = 1; }
          this.anime(0, 1050, u => { this.hisse = u; }, E.io, () => { this.hisse = 1; this.sons.joue('corde'); }); }); d += 1250; F.pose = []; }
      const dp = F.pose.some(e => e.o.o === 'gousse') ? 0 : Math.min(90, 1100 / (F.pose.length || 1)); F.pose.forEach((e, i) => this.quand(q0 + d + i * dp, () => { if (e.de != null) this.V.delete(e.de); arrive(e, 0); if (i < 8) this.sons.joue('tinte', i); this._anneau(p.x(e.i), p.y(e.i), .9, '#fff6c8', 420); if (e.o.t === 'b') this._bulle(p.x(e.i), p.y(e.i), 5, 1); })); if (F.pose.length) d += F.pose.length * dp + 200;
      F.dons.forEach((e, i) => this.quand(q0 + d + i * 190, () => { this.V.delete(e.de); arrive(e, 0); const X = p.x(e.i), Y = p.y(e.i); this.sons.joue('tinte', 4 + i * 3); this._anneau(X, Y, 1.05, '#fff6c8', 520); this._eclats(X, Y, 8, '#ffe9a0', 1); }));
      return d + (F.dons.length ? 560 : 260) + (F.objet ? 2340 : 0);
    }
    /* « nuit » : le soir tombe à chaque temps (le lagon, 17). Un voile bleu doux et une lueur de lune par-dessus le décor, sous le plateau */
    _fondNuit(g) {
      const u = this.nuitV || 0, W = this.W, H = this.H; if (!u) return; const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#5a66b0'); q.addColorStop(.45, '#3c4f9c'); q.addColorStop(1, '#2c3a7c'); g.save(); g.globalAlpha = .56 * u; g.fillStyle = q; g.fillRect(0, 0, W, H);
      const X = W * (this.large ? .86 : .74), Y = H * (this.large ? .12 : .055), R = Math.min(W, H) * .5, r = g.createRadialGradient(X, Y, 0, X, Y, R); r.addColorStop(0, 'rgba(255,250,224,.95)'); r.addColorStop(.12, 'rgba(255,248,220,.5)'); r.addColorStop(1, 'rgba(210,222,255,0)'); g.globalAlpha = u; g.fillStyle = r; g.fillRect(X - R, Y - R, 2 * R, 2 * R);
      g.fillStyle = '#fffbe6'; for (let i = 0; i < 16; i++) { const x = W * ((i * .381 + .07) % 1), y = H * (.66 + ((i * .237) % 1) * .3), a = this.reg.calme ? .5 : .35 + .3 * Math.sin(this.t / 1300 + i * 1.7); g.globalAlpha = u * a; g.beginPath(); g.arc(x, y + (this.reg.calme ? 0 : Math.sin(this.t / 2100 + i) * 5), 1.3 + (i % 3) * .5, 0, 7); g.fill(); } g.restore();
    }
    /* le cadre s'agrandit : l'ancien plateau fond dans le nouveau */
    _cadreSuivant() { this.platAvant = { im: this.platImg, t: this.t }; this.platImg = this._plateau(); this.fonduT = this.t + 480; }
    _plateau() { const p = this.partie, c = this.c, mg = D.MARGE, f = this.creer(Math.ceil((p.w * c + 2 * mg) * this.dpr), Math.ceil((p.h * c + 2 * mg + 6) * this.dpr)), g = f.getContext('2d'); g.scale(this.dpr, this.dpr); g.translate(mg, mg); D.plateau(g, p.w, p.h, p.on, c, this.exp ? 'corde' : 'gres', this.niv.fond === 'cristal' ? ['#5b6fb0', '#5163a4', '#46569a'] : null); return f; }
    /* la lumière de la perle sur le plateau, sous les pièces : plus grande et plus dorée à chaque temps */
    _fondPerle(g, V) {
      const v = V.find(v => v.o.g === 'geante'), k = v ? v.chaud == null ? this.partie.tempsOu : v.chaud : 0; if (!k) return; const p = this.partie, c = this.c, X = (v.x + 1.5) * c, Y = (v.y + 1.5) * c, R = c * (2.6 + k * 1.15) * (1 + (this.reg.calme ? 0 : Math.sin(this.t / 1500) * .03)), q = g.createRadialGradient(X, Y, c, X, Y, R); q.addColorStop(0, `rgba(255,250,214,${.4 + .16 * k})`); q.addColorStop(.42, `rgba(196,255,236,${.2 + .11 * k})`); q.addColorStop(1, 'rgba(140,240,236,0)');
      g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c, p.y(i) * c, c + .5, c + .5); g.clip(); g.fillStyle = q; g.fillRect(X - R, Y - R, 2 * R, 2 * R); g.restore();
    }
    /* la ronde : un courant d'eau dorée qui tourne autour du coquillage, plus vite quand il pousse les pièces */
    _fondRonde(g) {
      const p = this.partie, c = this.c, L = p.ronde, a0 = this.reg.calme || !this.rondeT ? 1 : borne((this.t - this.rondeT) / 700, 0, 1), pousse = this.flux != null ? Math.max(0, 1 - (this.t - this.flux) / 700) : 0; this._av = (this._av || 0) + (this.reg.calme ? 0 : Math.min(40, this.t - (this._avT || this.t)) * (.02 + pousse * .2)); this._avT = this.t;
      const X = (p.x(L[0]) + 2.5) * c, Y = (p.y(L[0]) + 2.5) * c, tour = (r, e) => { const m = r * c; g.beginPath(); g.roundRect(X - m, Y - m, 2 * m, 2 * m, Math.max(2, (r - 1.5 + e) * c)); };
      g.save(); g.globalAlpha = a0; g.lineWidth = c * .98; g.strokeStyle = 'rgba(206,255,244,.3)'; tour(2, .5); g.stroke(); g.lineWidth = Math.max(1.4, c * .03); g.strokeStyle = 'rgba(255,232,160,.75)'; tour(2.48, .5); g.stroke(); tour(1.52, .3); g.stroke(); g.lineCap = 'round';
      // les filets d'eau : chacun a sa place, sa longueur et sa vitesse
      [[1.68, .9, 4.1, .9, 0], [1.9, .6, 3.3, 1.1, 2.7], [2.1, 1.1, 5.2, 1, 5.9], [2.32, .8, 4.6, .95, 9.4]].forEach(([r, l, v, s, d], i) => { g.lineWidth = Math.max(1.5, c * (.03 + (i % 2) * .018)); g.strokeStyle = `rgba(255,255,255,${.4 + (i % 3) * .12})`; g.setLineDash([l * c, v * c]); g.lineDashOffset = -(this._av * s * c / 50 + d * c); tour(r, .35); g.stroke(); }); g.restore();
    }
    /* quatre petites flèches, là où quatre cases se touchent : on voit de quel côté tourne la ronde */
    _flechesRonde(g) { const p = this.partie, c = this.c, L = p.ronde, a = this.reg.calme || !this.rondeT ? 1 : borne((this.t - this.rondeT - 300) / 400, 0, 1), X = (p.x(L[0]) + 2.5) * c, Y = (p.y(L[0]) + 2.5) * c, k = c * .15 * (1 + (this.flux != null ? Math.max(0, 1 - (this.t - this.flux) / 700) * .25 : 0)); for (let i = 0; i < 4; i++) { g.save(); g.globalAlpha = a; g.translate(X, Y); g.rotate(i * Math.PI / 2); g.translate(0, -2.5 * c); g.beginPath(); g.arc(0, 0, k, 0, 7); g.fillStyle = '#c98a2c'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#fff6da'; g.stroke(); g.lineWidth = Math.max(2, k * .36); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-k * .22, -k * .45); g.lineTo(k * .3, 0); g.lineTo(-k * .22, k * .45); g.stroke(); g.restore(); } }
    /* la place de la lumière n° k, en cases depuis le milieu : une guirlande en zigzag sur la valve du bas, qui suit son bord ; elles ne se touchent jamais. Un nombre impair est le plus joli */
    _perlee(k, n) { const u = (n > 1 ? k / (n - 1) * 2 - 1 : 0) * .78, y = 130 + 18 * (1 - u * u) + (k % 2 ? 30 : 13); return [u * 88 * .94 / 60, (y * .94 + 5 - 104) / 60]; }
    /* la valve du haut, d'un seul tenant : une vraie coquille bombée qui tourne autour de sa charnière, au fond. op : 0 fermée, 1 grande ouverte (l'éventail de nacre) ; face : 1 = le dehors, -1 = le dedans. Dehors et dedans ont les mêmes cinq côtes, qui vont toutes jusqu'au bord. q = la taille d'une case ; le milieu du coquillage est en 0, 0 */
    _couvercle(g, op, q, face, chaud = 0) {
      const teint = (a, b) => { if (!chaud) return a; const n = (h, i) => parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16), k = borne(chaud, 0, 2); return `rgb(${[0, 1, 2].map(i => { const A = n(a, i), B = n(b, i), m = borne((A + B) / 2 + [5, -13, 13][i], 0, 255); return Math.round(k < 1 ? mix(A, m, k) : mix(m, B, k - 1)); }).join()})`; }; // chaud : 0 lilas, 1 rose, 2 rose doré (les temps du 78)
      const B = [0, .175, .37, .63, .825, 1], PI = Math.PI, th = op * PI / 2, C = Math.cos(th), S = Math.sin(th), w = S * S, N = 14, rang = u => { let i = 0; while (i < 4 && u > B[i + 1]) i++; return (u - B[i]) / (B[i + 1] - B[i]); };
      const dome = (u, r) => { const s = u * 2 - 1, k = r * PI / 2; return [89 * s * (.13 + .87 * Math.sin(k)), 131 + 18 * (1 - s * s) * r * r + 6 * (1 - Math.cos(2 * PI * rang(u))) / 2 * r ** 5 - 99 * Math.cos(k)]; }, nacre = (u, t) => { const a = PI * (.5 + 1.05 * (.5 - u)), R = 24 + 60 * t + (u < .175 || u > .825 ? .72 : 1) * 10 * Math.sin(PI * rang(u)) ** .9 * t ** 4; return [Math.cos(a) * R * 1.03, 116 - Math.sin(a) * R * 1.05]; };
      // le bord tourne autour de la charnière (hauteur 106). Le dehors va du bord jusqu'au contour rond de la coquille, où les côtes se rejoignent ; il s'amincit à mesure que la valve se relève. Le dedans va tout droit de la charnière au bord
      const bord = u => { const [x, y] = dome(u, 1), [X, Y] = nacre(u, 1); return [mix(x, X, w), 106 + (y - 106) * C + (Y - 106) * S]; }, G = bord(0), H = bord(1), tour = u => { const a = PI * (1 - u), [X, Y] = nacre(u, 1), s = Math.abs(u * 2 - 1) ** 7, z = u < .5 ? G : H, x = mix(Math.cos(a) * 89, X, w), y = mix(131 - 99 * Math.sin(a) ** .92, Y, w); return [mix(x, z[0], s), mix(y, z[1], s)]; };
      const dehors = (u, r) => { const s = u * 2 - 1, K = .13 + .87 * w, [x, y] = tour(.5 + s / 2 * (K + (1 - K) * Math.sin(r * PI / 2))), [X, Y] = bord(u), W = r ** 1.5 * (1 - s ** 8); return r === 1 ? [104 + X, Y] : [104 + mix(x, X, W), mix(y, Y, W)]; }, dedans = (u, t) => { const [x, y] = bord(u), [X, Y] = nacre(u, 0); return [104 + mix(X * mix(3.4, 1, w ** 3), x, t), mix(mix(122, Y, w ** 3), y, t)]; }, pt = face > 0 ? dehors : dedans;
      if (face > 0 ? w > .985 : op < .15) return; const trace = (a, b) => { const n = Math.max(2, Math.ceil((b - a) * 50)); g.beginPath(); for (let i = 0; i <= N; i++) g[i ? 'lineTo' : 'moveTo'](...pt(a, i / N)); for (let i = 1; i <= n; i++) g.lineTo(...pt(a + (b - a) * i / n, 1)); for (let i = N - 1; i >= 0; i--) g.lineTo(...pt(b, i / N)); for (let i = n - 1; i > 0; i--) g.lineTo(...pt(a + (b - a) * i / n, 0)); g.closePath(); };
      g.save(); g.scale(q / 60, q / 60); g.translate(-104 + 6, -104 + 5); g.scale(.94, .94); g.lineJoin = g.lineCap = 'round'; const TR = teint('#3f3f94', '#8d4a6c'), al = g.globalAlpha; g.strokeStyle = g.fillStyle = TR; g.lineWidth = 7; if (face > 0) for (let i = 0; i < 5; i++) { trace(B[i], B[i + 1]); g.stroke(); } else { g.beginPath(); for (let i = 0; i <= 90; i++) g[i ? 'lineTo' : 'moveTo'](...pt(i / 90, 1)); g.lineTo(178, 132); g.lineTo(30, 132); g.closePath(); g.stroke(); g.fillStyle = teint('#e4ddfb', '#ffe9dd'); g.fill(); }
      const [T, cr] = face > 0 ? [[['#ddd7ff', '#fff0d8'], ['#c8c0fa', '#ffdcc4'], ['#b2a9ee', '#fbc3bb'], ['#9c93e0', '#eea7b2']].map(z => teint(...z)), teint('#6a60be', '#c06f86')] : [[['#fbf7ff', '#fffaf0'], ['#efe9ff', '#fff0e2'], ['#ddd6fa', '#ffe0d6'], ['#cdc6f3', '#f8cdcb']].map(z => teint(...z)), teint('#a29fda', '#d998a2')], met = (a, b, coul, z) => { g.globalAlpha = al * z; g.fillStyle = coul; trace(a, b); g.fill(); };
      for (let i = 0; i < 5; i++) { const a = B[i], b = B[i + 1], l = b - a, m = Math.abs((a + b) / 2 - .34); met(a, b, T[Math.min(3, Math.floor(m * 5.2))], 1); met(a + l * .66, b, cr, .2); met(a + l * .84, b, cr, .2); met(a + l * (.2 + i % 3 * .03), a + l * (.42 + i % 2 * .06), '#fff', .5 - m * .4); } for (let i = 1; i < 5; i++) met(B[i] - .007, B[i] + .007, cr, 1); g.globalAlpha = al;
      g.strokeStyle = TR; g.lineWidth = 3.4; g.beginPath(); for (let i = 0; i <= 90; i++) g[i ? 'lineTo' : 'moveTo'](...pt(i / 90, 1)); g.stroke(); if (face > 0 && C > .55) { const [x, y] = pt(.25, .5), k = (C - .55) / .45; g.globalAlpha = al * .6 * Math.min(1, k * 2); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, 13 + 8 * k, 4 + 4.5 * k, -.66, 0, 7); g.fill(); } g.restore();
    }
    /* la perle géante : le coussin, la perle, la valve du bas et ses lumières, et la valve du haut qui se relève. ouv : 0 fermée, 1 ouverte ; z : la taille ; plus : la perle qui monte, à la fin */
    _geante(g, v, X = v.x + 1, Y = v.y + 1, z = 1, plus = 0) {
      const o = v.o, c = this.c, vif = !this.reg.calme, n = o.max, tp = v.tp == null ? (v.tp = this.partie.tempsOu) : v.tp, chaud = v.chaud == null ? (v.chaud = tp) : v.chaud, u = v.ouv == null ? (v.ouv = this._ouvDe(n - o.n, n, tp)) : v.ouv, L = v.lum == null ? (v.lum = n - o.n) : v.lum, b = 1 + (vif ? Math.sin(this.t / 1200) * .006 : 0); g.save(); g.globalAlpha = v.a; g.translate((X + .5) * c, (Y + .5) * c); g.rotate(v.rot || 0); g.scale(v.ex * z * b, v.ey * z / b);
      const im = (nom, x, y, e = 1) => { const r = ATLAS.d[nom], w = r[2] / ATLAS.case * c * e, h = r[3] / ATLAS.case * c * e; g.drawImage(this.img.pieces, r[0], r[1], r[2], r[3], x * c - w / 2, y * c - h / 2, w, h); }, lueur = (R, a) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, R * c); q.addColorStop(0, `rgba(255,244,200,${a})`); q.addColorStop(1, 'rgba(255,244,200,0)'); g.fillStyle = q; g.fillRect(-R * c, -R * c, 2 * R * c, 2 * R * c); }; if (u > 0) lueur(2.1, .5 * Math.min(1, u));
      const tiede = nom => { im(nom, 0, 0); if (chaud > 0) { const a0 = g.globalAlpha; for (const q of [1, 2]) { const a = borne(chaud - q + 1, 0, 1); if (a > 0 && chaud - q < 1) { g.globalAlpha = a0 * a; im(nom + q, 0, 0); } } g.globalAlpha = a0; } }, dedans = () => { tiede('coqc'); im('gperle', 0, .08 - plus, .78 + (vif ? Math.sin(this.t / 620) * .01 : 0)); tiede('coqb'); const [k0, kn] = this._rangT(tp, n), F = v.fonte || 0; for (let k = 0; k < kn; k++) { const [x, y] = this._perlee(k, kn), on = k + k0 < L, w = v.pose == null || v.pose >= 1 ? 1 : E.dos(borne(v.pose * 2 - k / kn, 0, 1)); if (w <= 0) continue; if (F) { const a0 = g.globalAlpha; g.globalAlpha = a0 * (1 - F); im('lum1', x, y, .46 + F * .5); g.globalAlpha = a0; continue; } const a = w * ( on ? .46 + (k + k0 === L - 1 ? Math.max(0, 1 - (this.t - (v.tl || -1e9)) / 420) * .3 : 0) + (vif ? Math.sin(this.t / 520 + k * 1.7) * .02 : 0) : .31); im(on ? 'lum1' : 'lum0', x, y, a); } };
      this._couvercle(g, u, c, -1, chaud); dedans(); this._couvercle(g, u, c, 1, chaud); g.restore();
    }
    /* la pieuvre gourmande a eu tout ce qu'elle voulait : elle rit, tourne sur elle-même, puis va dormir dans le décor */
    _finGourmande(v) {
      const calme = this.reg.calme, x0 = v.x, y0 = v.y; v.k = 'vieux1'; this.sons.joue('gagne'); this.vibre(24); this._anneau(x0 + 1, y0 + .5, 2.6, '#ffd3ec', 800); this._eclats(x0 + 1, y0 + .5, 18, '#ffc2ea', 2.4); if (!calme) this.anime(0, 1300, u => { v.saut = Math.abs(Math.sin(u * Math.PI * 3)) * .34 * (1 - u * .4); v.rot = Math.sin(u * 13) * .09 * (1 - u); v.ex = 1 + Math.sin(u * 19) * .04 * (1 - u); v.ey = 2 - v.ex; }, E.lin, () => { v.saut = v.rot = 0; v.ex = v.ey = 1; }); for (let i = 0; i < 4; i++) this.quand(i * 260, () => this._bulle(x0 + 1 + (i % 2 ? .9 : -.9), y0 + 1, 7, 1.4)); this.quand(1350, () => { this.partis.add(v.id); this._rejoint('vieux1', x0 + 1, y0 + .5); }); return 1350 + (calme ? 650 : 1050);
    }
    /* la fin de la première plongée : le coquillage s'ouvre en grand, la lumière de la perle remplit la mer, et un ami de chacun des six mondes vient la voir ; le grand cachalot passe au-dessus */
    _finPerle() {
      const p = this.partie, calme = this.reg.calme, v = [...this.V.values()].find(v => v.o.g === 'geante'); if (!v) return 0; const t0 = this.t, d = calme ? 5600 : 8600, c = this.c, x0 = v.x + 1, y0 = v.y + 1, cx = this.W / 2, large = this.large, X1 = large ? p.w / 2 - .5 : p.w / 2 - .5, Y1 = p.h / 2 - .5 + (large ? .55 : .7), z1 = Math.min(1.42, p.w * .56 / 3.1, p.h * .6 / 3), im = this.img.cachalot, N = this.niv.amis || [], r = D.alea(5); v.ouv = 1; v.lum = v.o.max; void cx; // le coquillage reste ouvert sur le plateau après la scène
      const cadre = g => { g.beginPath(); for (const B of D.boucles(p.w, p.h, p.on)) { D.lisse(B, c, 4, Math.min(15, c * .3), 2).forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.closePath(); } g.clip('evenodd'); };
      // les places des amis, en cases autour de la perle : [x, y, d'où il vient, quand]
      const W = p.w, H = p.h, P = (large ? [[-3.9, 1.3], [3.9, 1.35], [-4.1, -.75], [4.15, -.7], [-2.55, 2.25], [2.6, 2.3], [2.75, -1.95]] : [[-2.45, 1.9], [2.5, 1.95], [-2.55, -.95], [2.55, -.75], [-.68, 3.08], [.7, 3.02], [2.05, -2.5]]).map(([x, y], i) => ({ nom: N[i % N.length], x: X1 + x, y: Y1 + y, s: x < 0 ? -1 : 1, t: 2300 + i * 420, f: r() * 6 })); P.length = Math.min(P.length, N.length);
      this.sons.joue('gagne'); this.vibre(30); this.quand(650, () => { this.sons.joue('perle'); this._anneau(X1, Y1, 3.4, '#fff6d8', 1100); }); this.quand(1200, () => { this.sons.joue('grande'); this._anneau(X1, Y1, 5, '#ffe9f4', 1300); }); for (const q of P) this.quand(q.t, () => this.sons.joue('jet')); this.quand(d - 2600, () => this.sons.joue('libre'));
      const sc = this.anime(0, 900, u => { v.fin = u; }, E.io); void sc;
      this.finale = g => {
        const e = this.t - t0; if (e >= d) { this.finale = null; return; } const a = borne(e / 500, 0, 1) * borne((d - e) / 600, 0, 1), jour = E.io(borne((e - 500) / 1500, 0, 1)), m = E.io(borne(e / 1000, 0, 1)), X = mix(x0, X1, m), Y = mix(y0, Y1, m), PX = (X + .5) * c, PY = (Y + .3) * c, ec = Math.max(this.W, this.H);
        // la mer s'éclaire derrière le plateau
        g.save(); g.globalCompositeOperation = 'destination-over'; { const k = a * jour, Q = g.createRadialGradient(PX, PY, c, PX, PY, ec * .95); Q.addColorStop(0, `rgba(255,248,220,${.86 * k})`); Q.addColorStop(.35, `rgba(255,224,236,${.62 * k})`); Q.addColorStop(.7, `rgba(190,206,255,${.44 * k})`); Q.addColorStop(1, `rgba(150,190,255,${.3 * k})`); g.fillStyle = Q; g.fillRect(-this.bx, -this.by - this.plat.y, this.W, this.H); } g.restore();
        // dans le cadre : l'eau des abysses, puis la lumière qui la gagne, de grands rayons lents, tous différents
        g.save(); cadre(g); g.globalAlpha = a; g.fillStyle = D.deg(g, 0, 0, 0, H * c, ['#4d62bd', '#5b5cb6', '#6a5fb0']); g.fillRect(-c, -c, (W + 2) * c, (H + 2) * c); { const Q = g.createRadialGradient(PX, PY, 0, PX, PY, Math.max(W, H) * c * (.3 + .75 * jour)); Q.addColorStop(0, '#fffbe9'); Q.addColorStop(.3, '#ffe6d8'); Q.addColorStop(.62, 'rgba(236,190,236,.72)'); Q.addColorStop(1, 'rgba(150,170,240,0)'); g.globalAlpha = a * (.35 + .65 * jour); g.fillStyle = Q; g.fillRect(-c, -c, (W + 2) * c, (H + 2) * c); }
        g.translate(PX, PY); g.rotate(calme ? 0 : e / 26000); const R = D.alea(23); for (let i = 0; i < 13; i++) { const an = (i + R() * .8) / 13 * 6.283, l = .05 + R() * .09, L = (W + H) * c * (.5 + R() * .3), z = g.createRadialGradient(0, 0, c * .6, 0, 0, L); z.addColorStop(0, 'rgba(255,253,236,.5)'); z.addColorStop(1, 'rgba(255,253,236,0)'); g.globalAlpha = a * jour * (.5 + (calme ? 0 : .3 * Math.sin(e / 900 + i * 2.1))); g.fillStyle = z; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L, an - l, an + l); g.fill(); } g.restore();
        // le grand cachalot passe derrière, tout en haut
        if (im && im.corps && e > 1700) { const u = borne((e - 1700) / (d - 2300), 0, 1), w = Math.min(W * .74, H * 1.1) * c, h = w * im.H / im.L, x = mix(-w * .7, W * c + w * .7, u), y = c * (large ? 1 : 1.25) + Math.sin(u * 6) * c * .22, k = w / im.L, bat = calme ? 0 : Math.sin(e / 260) * .15, [px, py] = im.pivot; g.save(); cadre(g); g.globalAlpha = a * .92; g.translate(x, y); const met = (q, t) => { g.save(); if (t) { const A = px * k - w / 2, B = py * k - h / 2; g.translate(A, B); g.rotate(bat); g.translate(-A, -B); } g.drawImage(im[q], -w / 2, -h / 2, w, h); g.restore(); }; met('bordQueue', 1); met('bord'); met('queue', 1); met('corps'); g.restore(); }
        // la perle dans son coquillage grand ouvert
        v.a = borne((d - e) / 600, 0, 1); this._geante(g, v, X, Y, mix(1, z1, m), .12 * jour + (calme ? 0 : Math.sin(e / 700) * .03)); v.a = 1;
        // les amis arrivent l'un après l'autre, de chaque côté
        P.forEach((q, i) => { const u = E.out(borne((e - q.t) / 1000, 0, 1)); if (!u) return; const f = calme ? 0 : Math.sin(e / 520 + q.f), x = mix(q.x + q.s * (large ? 5 : 4), q.x, u), y = mix(q.y + .8, q.y, u) + f * .07, z = large ? 1.16 : 1.12, tourne = /tortue|petitm|dumbo/.test(q.nom) ? 1 : -q.s; this.sprite(g, q.nom, x, y, z * tourne * (1 + (calme ? 0 : Math.sin(e / 300 + i) * .02)), z, f * .05, borne((e - q.t) / 200, 0, 1) * borne((d - e) / 600, 0, 1)); });
        if (!calme && this.R() < .5) this._eclats(X1 + (this.R() - .5) * W * .8, Y1 + (this.R() - .6) * H * .7, 1, '#fff6d0', .5);
      };
      return d;
    }
    /* le vieux crabe reçoit ce qu'il voulait, sourit, et pense à autre chose */
    _servi(e) {
      const v = this.V.get(e.id), p = this.partie; if (!v) return; const x = v.x + 1, y = v.y + .5, X = p.x(e.par), Y = p.y(e.par); this.sons.joue('sauve'); this.vibre(18); v.k = 'vieux1'; this._eclats(x, y + .3, 12, TEINTE[e.k], 1.7); this._bulle(x, y, 8, 1.4); void X; void Y; this.anime(0, 620, u => { v.saut = Math.abs(Math.sin(u * Math.PI * 2)) * .13 * (1 - u * .4); v.rot = Math.sin(u * 12) * .03 * (1 - u); }, E.lin, () => { v.saut = v.rot = 0; if (e.reste) v.k = 'vieux0'; });
      v.voeu = { de: e.k, a: e.veut, t: this.t }; this.quand(330, () => { this.voeuV = e.veut || this.voeuV; this.hudSale = true; }); this.quand(200, () => { this.aff[0] = e.reste; this.hudSale = true; const h = this.hudBut && this.hudBut[0]; if (h) h.t = this.t; if (!e.reste) this.sons.joue('but'); });
    }
    _vieux(g, v) {
      const o = v.o, c = this.c, vif = !this.reg.calme, b = vif ? Math.sin(this.t / 1100) * .012 : 0, X = v.x + 1, Y = v.y + .5 - (v.saut || 0), n = o.n / o.max; if (!v.voeu) { v.voeu = { de: null, a: o.veut, t: -1e9 }; this.voeuV = o.veut; this.hudSale = true; }
      // l'indice brille sous lui, de plus en plus
      { const R = c * (1 + .5 * (1 - n)), x = (X + .5) * c, y = (Y + .98) * c, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(255,224,120,${.3 + .5 * (1 - n)})`); q.addColorStop(1, 'rgba(255,224,120,0)'); g.fillStyle = q; g.fillRect(x - R, y - R * .7, 2 * R, R * 1.1); }
      this.sprite(g, v.k, X, Y + .02, v.ex * (1 + b), v.ey * (1 - b), v.rot, v.a); if (o.n <= 0 && this.t - v.voeu.t > 300) return;
      // ce qu'il veut, dans une bulle posée sur sa barbe : son visage reste dégagé
      const w = v.voeu, u = borne((this.t - w.t) / 520, 0, 1), k = u < .45 ? w.de : w.a, z = v.a * (u < .45 ? 1 - u / .45 : E.dos((u - .45) / .55)) * (1 + (vif && u >= 1 ? Math.max(0, Math.sin(this.t / 520)) * .06 : 0)); if (!k || z <= 0) return; const x = (X + .5) * c, y = (Y + 1.02) * c, R = c * .47 * z; g.save(); g.beginPath(); g.arc(x, y + 2, R + 2.5, 0, 7); g.fillStyle = '#5e2417'; g.fill(); g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.restore(); this.sprite(g, k, x / c - .5, y / c - .5, .86 * z, .86 * z, 0, 1);
    }
    /* sous les pièces : les liens des guirlandes, les tiges, le rideau, les grandes feuilles et le chemin de la loutre */
    _fondForet(g, V) {
      const p = this.partie, c = this.c, vif = !this.reg.calme, t = this.t; g.save(); g.lineCap = g.lineJoin = 'round';
      if (p.pentes) this._feuilles(g);
      const G = V.filter(v => v.o.o === 'gousse'); if (G.length && this.niv.fils) this._guirlandes(g, G, t, vif); else if (G.length) for (const [l, k] of [[.2, '#5c5618'], [.12, '#b9a23a']]) { g.lineWidth = c * l; g.strokeStyle = k; g.beginPath(); for (const v of G) for (const q of G) if (v.o.l === q.o.l && Math.abs(v.x - q.x) + Math.abs(v.y - q.y) < 1.05 && (q.x > v.x + .5 || q.y > v.y + .5)) { g.moveTo((v.x + .5) * c, (v.y + .47) * c); g.lineTo((q.x + .5) * c, (q.y + .47) * c); } g.stroke(); }
      const T = new Map(); for (const v of V) if (v.o.o === 'tige') { if (!T.has(v.o.tige)) T.set(v.o.tige, []); T.get(v.o.tige).push(v); }
      if (this.niv.puits) for (const L of T.values()) { const v = L.reduce((a, b) => (b.y < a.y ? b : a)), x = v.x * c, y = (v.y + .5) * c; let y0 = Math.round(v.y); while (p.a(Math.round(v.x), y0 - 1) >= 0) y0--; y0 *= c; if (y - y0 < 4) continue; const b = vif ? .06 * Math.sin(t / 1400 + v.x) : 0; g.fillStyle = D.deg(g, 0, y0, 0, y, [`rgba(255,253,220,${.5 + b})`, `rgba(235,255,240,${.22 + b})`, 'rgba(235,255,240,0)']); g.beginPath(); g.moveTo(x + c * .16, y0); g.lineTo(x + c * .84, y0); g.lineTo(x + c, y); g.lineTo(x, y); g.fill(); }
      for (const L of T.values()) { L.sort((a, b) => b.y - a.y); const b = L[0], h = L[L.length - 1], pen = y => (vif ? Math.sin(t / 1100 + b.x + y * .5) * .05 * Math.min(1, (b.y + .5 - y) * .6) : 0), P = [[(b.x + .5) * c, (b.y + .86) * c]]; for (let y = b.y + .5; y > h.y + .3; y -= .25) P.push([(b.x + .5 + pen(y)) * c, (y + .5) * c]); P.push([(h.x + .5 + pen(h.y)) * c, (h.y + .68) * c]); const e = L.reduce((m, v) => Math.min(m, v.ex), 1);
        for (const [l, k, d] of [[.2, '#5c5618', 0], [.13, h.o.n > 0 ? '#a8a63c' : '#d8b23c', 0], [.04, '#f6eda8', -.03]]) { g.lineWidth = c * l * e; g.strokeStyle = k; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x + d * c, y) : g.moveTo(x + d * c, y))); g.stroke(); }
        L.forEach((v, i) => { if (v === h && i) return; const s = i % 2 ? -1 : 1; if (i) this.sprite(g, 'lame', v.x + pen(v.y) + s * .24, v.y + .06, s * .92, .92, (vif ? Math.sin(t / 900 + i) * .06 : 0), 1); }); this.sprite(g, 'pied', b.x, b.y + .02, e, e, 0, 1); if (L.length > 1 || h.o.n > 0) this.sprite(g, 'tete' + (h.o.n > 0 ? 0 : 1), h.x + pen(h.y), h.y - (L.length > 1 ? .06 : .24), e, e, vif ? Math.sin(t / 900 + h.x) * .05 : 0, 1); }
      const C = Object.keys(this.rideauV); if (C.length && this.niv.voile) this._voilure(g); else if (C.length) { g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c - .5, p.y(i) * c - .5, c + 1, c + 1); g.clip(); for (const l of C) { const R = this.rideauV[l]; if (R.parti) continue; const I = this._cran(l), b = vif ? Math.sin(t / 1300 + l * .9) * c * .02 : 0, s = (R.sec || 0) * c * .06; g.globalAlpha = R.u > .3 ? borne(1 - (R.u - .55) / .45, 0, 1) : 1; const dx = I.couche ? b + s : I.cote * R.u * I.w * .8 + s, dy = I.couche ? R.u * c * 1.05 : 0; g.drawImage(I.im, I.x + dx, I.y + dy, I.w, I.h); } g.restore(); }
      if (p.p.some(o => o && o.o === 'loutre') && !p.gagne()) { if (this._routeN !== p.coups || this._routeP !== p) { this._routeN = p.coups; this._routeP = p; this._route = p.route(); } const L = this._route; L.forEach((i, k) => { if (!k || k === L.length - 1) return; const a = vif ? .2 + .28 * Math.max(0, Math.sin(t / 420 - k * .8)) : .34; D.rr(g, (p.x(i) + .05) * c, (p.y(i) + .05) * c, .9 * c, .9 * c, c * .2); g.fillStyle = `rgba(255,226,170,${a})`; g.fill(); }); }
      g.restore();
    }
    /* le vieux mât couché ou debout sous les pièces : mat = { v: colonne, h: rangée } */
    _fondMat(g) {
      const p = this.partie, c = this.c, col = this.large && this.niv.mat.h != null ? null : this.niv.mat.v, W = p.w * c, H = p.h * c; g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c, p.y(i) * c, c + .5, c + .5); g.clip(); if (col == null) { g.translate(0, (this.niv.mat.h + 1) * c); g.rotate(-Math.PI / 2); } else g.translate(col * c, 0); const L = col == null ? W : H;
      g.globalAlpha = .78; g.fillStyle = D.deg(g, 0, 0, c, 0, ['#8a5e3a', '#b98a58', '#7a5030']); g.fillRect(c * .06, 0, c * .88, L); g.globalAlpha = .4; g.lineCap = 'round'; g.lineWidth = Math.max(1.2, c * .035); g.strokeStyle = '#4e3018'; for (let i = 0; i < 4; i++) { g.beginPath(); for (let y = 0; y <= L + c; y += c * .5) g.lineTo(c * (.2 + i * .2) + Math.sin(y / c * .9 + i * 2) * c * .035, y); g.stroke(); } g.globalAlpha = .85; for (let y = c * .5; y < L; y += c * 2) { g.lineWidth = c * .07; for (const k of [0, .1, .2]) { g.strokeStyle = k === .1 ? '#e2c48c' : '#c9a468'; g.beginPath(); g.moveTo(c * .04, y + k * c); g.lineTo(c * .96, y + k * c + c * .03); g.stroke(); } } g.restore();
    }
    /* les petites flèches : où iront les dragons et les crabes au prochain coup, et où avancera le poisson-lampe */
    _fleches(g, V) {
      if (this.bloque || this.bouquetOn || this.fin) { this._fl = this.t; return; } const p = this.partie, c = this.c, a = borne((this.t - (this._fl || 0)) / 200, 0, 1), R = Math.max(7.5, c * .16); p.p.forEach((o, i) => { if (!o) return; let s = 0; if (o.o === 'lampe') { const j = p.phare(i); if (j < 0) return; const dx = p.x(j) - p.x(i), dy = p.y(j) - p.y(i), d = this.reg.calme ? 0 : Math.max(0, Math.sin(this.t / 330)) * 1.6; g.save(); g.globalAlpha = a; g.translate((p.x(i) + .5 + dx * .62) * c + dx * d, (p.y(i) + .5 + dy * .62) * c + dy * d); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#a8651c'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#fff6cf'; g.stroke(); g.lineWidth = R * .34; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-R * .2, -R * .42); g.lineTo(R * .26, 0); g.lineTo(-R * .2, R * .42); g.stroke(); g.restore(); return; } if (o.o === 'dragon') { const j = p.prochaine(i); s = j < 0 ? 0 : p.x(j) - p.x(i); } else if (o.b === 'crabe') { const j = p.a(p.x(i) + o.sens, p.y(i)), q = j >= 0 && p.p[j]; s = q && p.mobile(j) && (q.t === 'n' || q.t === 's') ? o.sens : 0; } if (!s) return;
        const x = (p.x(i) + .5 + s * .5) * c, y = (p.y(i) + .5) * c, d = this.reg.calme ? 0 : Math.max(0, Math.sin(this.t / 330)) * 1.6 * s; g.globalAlpha = a; g.beginPath(); g.arc(x + d, y, R, 0, 7); g.fillStyle = '#2c6f82'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = R * .34; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + d - s * R * .2, y - R * .42); g.lineTo(x + d + s * R * .26, y); g.lineTo(x + d - s * R * .2, y + R * .42); g.stroke(); g.globalAlpha = 1; }); void V;
    }
    /* les grandes feuilles du toboggan : une gouttière qui descend vers la case d'arrivée */
    _feuilles(g) {
      const p = this.partie, c = this.c; for (const [y, x1] of p.pentes) { const X = [-.42, x1 + .5, p.w + .42], H = [y + 1.2, y + 1.66, y + 1.2 + .46 * (1 - Math.min(1, (p.w - x1) / p.w * 1.4))], h = u => { const x = mix(X[0], X[2], u), a = x < X[1] ? (x - X[0]) / (X[1] - X[0]) : (X[2] - x) / (X[2] - X[1]), b = x < X[1] ? H[0] : H[2]; return [x, mix(b, H[1], a * a * (3 - 2 * a))]; }, N = 40, P = Array.from({ length: N + 1 }, (_, i) => h(i / N)), e = i => .17 * Math.pow(Math.sin(Math.PI * (.04 + .92 * i / N)), .5) * (1 + .1 * Math.sin(i * 1.3));
        const T = d => { g.beginPath(); P.forEach(([x, z], i) => (i ? g.lineTo(x * c, (z - e(i) * .7 + d) * c) : g.moveTo(x * c, (z - e(i) * .7 + d) * c))); for (let i = N; i >= 0; i--) g.lineTo(P[i][0] * c, (P[i][1] + e(i) + d) * c); g.closePath(); }; T(.05); g.fillStyle = 'rgba(10,50,60,.35)'; g.fill(); T(0); const gl = this.niv.toboggan; g.fillStyle = D.deg(g, 0, (y + 1) * c, 0, (y + 1.9) * c, gl ? ['#f4fcff', '#a9dcf8', '#6fa6e2'] : ['#f2e08a', '#c2ab42', '#857a2a']); g.fill(); g.lineWidth = Math.max(1.6, c * .045); g.strokeStyle = gl ? '#3c5f9e' : '#5c5618'; g.stroke();
        if (gl) { this._lame(g, P, e, N, c); continue; }
        g.beginPath(); P.slice(2, N - 1).forEach(([x, z], i) => (i ? g.lineTo(x * c, z * c) : g.moveTo(x * c, z * c))); g.lineWidth = Math.max(1.4, c * .04); g.strokeStyle = 'rgba(255,250,205,.85)'; g.stroke(); g.lineWidth = Math.max(1, c * .022); g.strokeStyle = 'rgba(92,86,24,.45)'; for (let i = 4; i < N - 3; i += 3) { const [x, z] = P[i], s = x < X[1] ? 1 : -1; g.beginPath(); g.moveTo(x * c, z * c); g.lineTo((x + s * .16) * c, (z + e(i) * .75) * c); g.moveTo(x * c, z * c); g.lineTo((x + s * .16) * c, (z - e(i) * .5) * c); g.stroke(); } }
    }
    /* le toboggan taillé dans un seul cristal : des facettes inégales, un long reflet, deux petites fêlures */
    _lame(g, P, e, N, c) {
      const r = D.alea(23), pt = (i, k) => [P[i][0] * c, (P[i][1] + (k < 0 ? k * .7 : k) * e(i)) * c]; g.save(); let i = 1; while (i < N - 2) { const n = Math.min(N - 1, i + 2 + Math.floor(r() * 4)), d = Math.floor(r() * 3) - 1, m = Math.max(0, Math.min(N, n + d)); g.beginPath(); g.moveTo(...pt(i, -.1)); g.lineTo(...pt(n, .05)); g.lineTo(...pt(m, .95)); g.lineTo(...pt(Math.max(0, i + d), .95)); g.closePath(); g.fillStyle = ['rgba(255,255,255,.34)', 'rgba(84,134,206,.3)', 'rgba(255,255,255,.12)', 'rgba(150,120,220,.2)'][Math.floor(r() * 4)]; g.fill(); i = n; }
      g.lineCap = 'round'; g.beginPath(); for (let q = 2; q < N - 1; q++) { const [x, y] = pt(q, -.45); g[q > 2 ? 'lineTo' : 'moveTo'](x, y); } g.lineWidth = Math.max(1.8, c * .06); g.strokeStyle = 'rgba(255,255,255,.92)'; g.stroke(); g.lineWidth = Math.max(1, c * .025); g.strokeStyle = 'rgba(60,95,158,.4)'; for (const q of [9, 27]) { const [x, y] = pt(q, -.1); g.beginPath(); g.moveTo(x, y); g.lineTo(x + c * .1, y + c * .09); g.lineTo(x + c * .06, y + c * .18); g.stroke(); } g.restore();
    }
    /* un dessin peint une fois, qui se fond dans le suivant quand la forme change (l'encre, la zone sombre, la nacre). Le mélange est exact : ni image plus claire au changement, ni voile qui pâlit au milieu.
       nom = où le garder ; forme = ce qui change ; taille = ce qui oblige à tout refaire ; peint() = la nouvelle image ; d = la durée. Rend l'image à dessiner. Deux changements très proches n'en font qu'un */
    _fondre(nom, taille, forme, peint, d) {
      let I = this[nom]; const p = this.partie, melange = I => { const u = I.avant ? borne((this.t - I.t) / d, 0, 1) : 1; if (u >= 1) { I.avant = null; return I.im; } if (I.mt === this.t) return I.mel; I.mt = this.t; const m = I.mel = I.mel || this.creer(I.im.width, I.im.height), x = m.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, m.width, m.height); x.globalAlpha = 1 - u; x.drawImage(I.avant, 0, 0); x.globalCompositeOperation = 'lighter'; x.globalAlpha = u; x.drawImage(I.im, 0, 0); return m; };
      if (!I || I.p !== p || I.taille !== taille) this[nom] = I = { p, taille, forme, im: peint(), avant: null, t: this.t - 1e6 };
      else if (I.forme !== forme && this.t - I.t > 130) { const avant = melange(I); this[nom] = I = { p, taille, forme, im: peint(), avant, t: this.t }; this.fonduT = this.t + d; }
      return melange(I);
    }
    /* le sillage de lumière : la nacre d'un seul tenant, un chemin lumineux qui serpente sous les pièces ; il s'efface là où l'on joue. Bords découpés au cadre, grains de lumière jetés au hasard */
    _fondSillage(g) {
      const p = this.partie, c = this.c, d = this.dpr, W = p.w * c, H = p.h * c, S = this.nacreV.map(n => n > 0); if (!S.some(Boolean) && !(this.silI && this.silI.p === p)) return;
      const im = this._fondre('silI', [W, H, d].join(), S.map(b => +b).join(''), () => { const i = this.creer(Math.ceil(W * d), Math.ceil(H * d)), x = i.getContext('2d'); x.scale(d, d); if (!S.some(Boolean)) return i; const B = D.boucles(p.w, p.h, S), trace = e => { x.beginPath(); for (const b of B) { D.lisse(b, c, e, c * .42, 2).forEach((q, k) => (k ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); } }; trace(-c * .02); x.fillStyle = 'rgba(196,186,255,.5)'; x.fill('evenodd'); trace(-c * .07); x.fillStyle = D.deg(x, 0, 0, W * .5, H, ['rgba(255,252,238,.72)', 'rgba(232,222,255,.66)', 'rgba(214,240,255,.7)']); x.fill('evenodd'); x.lineWidth = Math.max(1.6, c * .045); x.strokeStyle = 'rgba(255,255,255,.95)'; x.stroke();
        if (this.niv.rubans) { /* trois rubans, une couleur chacun, comme une aurore */
          x.clearRect(0, 0, W, H); const L = this.niv.rubans[p.w > 8 ? 'h' : 'v'], K = [['#6fd8cf', '#c9fff2', '#e9fffa'], ['#8f8cf0', '#d3ccff', '#f3f0ff'], ['#ef86b8', '#ffd0e6', '#fff0f8']]; for (const n of [1, 2, 3]) { const Q = S.map((b, j) => b && +L[p.y(j)][p.x(j)] === n); if (!Q.some(Boolean)) continue; const C = D.boucles(p.w, p.h, Q), tr = e => { x.beginPath(); for (const b of C) { D.lisse(b, c, e, c * .4, 2).forEach((q, k) => (k ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); } }; tr(-c * .03); x.fillStyle = K[n - 1][0]; x.fill('evenodd'); tr(-c * .08); x.fillStyle = D.deg(x, 0, 0, W * .3, H, [K[n - 1][1], K[n - 1][0], K[n - 1][1]]); x.fill('evenodd'); x.lineWidth = Math.max(1.6, c * .045); x.strokeStyle = K[n - 1][2]; x.stroke();
            x.save(); tr(-c * .1); x.clip('evenodd'); x.lineWidth = c * .16; x.strokeStyle = 'rgba(255,255,255,.5)'; tr(-c * .2); x.stroke(); x.restore(); Q.forEach((b, j) => { if (!b) return; const r = D.alea(j * 31 + 5); for (let q = 0; q < 3; q++) { x.beginPath(); x.arc((p.x(j) + .15 + r() * .7) * c, (p.y(j) + .15 + r() * .7) * c, c * (.016 + r() * .03), 0, 7); x.fillStyle = 'rgba(255,255,255,.9)'; x.fill(); } }); } return i; }
        if (this.niv.rosace) { x.save(); trace(-c * .09); x.clip('evenodd'); const cle = [W, H, d].join(); if (this._rosCle !== cle) { this._rosCle = cle; const f = this.rosImg = this.creer(i.width, i.height), y = f.getContext('2d'); y.scale(d, d); this._rosace(y, W, H, c); } x.drawImage(this.rosImg, 0, 0, i.width / d, i.height / d); x.restore(); return i; } // la fleur est peinte une seule fois ; seul son contour change
        x.save(); trace(-c * .09); x.clip('evenodd'); x.lineCap = 'round'; const ce = (j, a) => [(p.x(j) + .5 + Math.sin(j * 2.3 + a) * .1) * c, (p.y(j) + .5 + Math.cos(j * 1.7 + a) * .1) * c]; for (const [l, k, a] of [[.36, 'rgba(255,255,255,.42)', 0], [.12, 'rgba(255,246,206,.85)', 1.3]]) { x.lineWidth = c * l; x.strokeStyle = k; x.beginPath(); S.forEach((b, j) => { if (!b) return; for (const v of [j + 1, j + p.w]) if (S[v] && (v !== j + 1 || p.x(j) < p.w - 1)) { x.moveTo(...ce(j, a)); x.lineTo(...ce(v, a)); } }); x.stroke(); } S.forEach((b, j) => { if (!b) return; const r = D.alea(j * 31 + 5); for (let q = 0; q < 7; q++) { const R = c * (.014 + r() * r() * .05); x.beginPath(); x.arc((p.x(j) + r()) * c, (p.y(j) + r()) * c, R, 0, 7); x.fillStyle = r() < .4 ? 'rgba(255,240,186,.95)' : 'rgba(255,255,255,.9)'; x.fill(); } }); x.restore(); return i; }, 190);
      g.globalAlpha = this.niv.rosace ? 1 : this.reg.calme ? .92 : .88 + Math.sin(this.t / 900) * .08; g.drawImage(im, 0, 0, W, H); g.globalAlpha = 1;
    }
    /* la rosace de nacre : une seule grande fleur, à la taille du plateau, trois rangs de pétales ronds autour d'un cœur doré ; elle s'efface là où l'on joue. Rose et crème, sur une eau claire : les perles lilas s'en détachent. Chaque pétale a son contour, un peu différent des autres */
    _rosace(x, W, H, c) {
      const r = D.alea(29), k = Math.sqrt(W / H), R = Math.sqrt(W * H) * .5, T = [[1.06, 8, .5, ['#ffe2ec', '#f4a6c4'], '#bd5f8a'], [.7, 8, 0, ['#fff7f0', '#fbcfc9'], '#c67a80'], [.4, 6, .5, ['#ffffff', '#fff0d2'], '#c99a62']]; x.save(); x.lineJoin = 'round'; { const f = x.createLinearGradient(0, 0, W * .3, H); f.addColorStop(0, '#d4f1f0'); f.addColorStop(1, '#bfe2f0'); x.fillStyle = f; x.fillRect(-c, -c, W + 2 * c, H + 2 * c); } x.translate(W / 2, H / 2); x.scale(k, 1 / k);
      for (const [e, n, a, F, bord] of T) for (let q = 0; q < n; q++) { const L = R * e * (.97 + r() * .06), l = L * Math.PI / n * (1.02 + r() * .1), p = () => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-l * 1.15, -L * .42, -l * 1.1, -L * .98, 0, -L); x.bezierCurveTo(l * 1.1, -L * .98, l * 1.15, -L * .42, 0, 0); x.closePath(); }; x.save(); x.rotate((q + a) / n * Math.PI * 2 + (r() - .5) * .06); const z = x.createLinearGradient(0, 0, 0, -L); z.addColorStop(0, F[1]); z.addColorStop(.35, F[1]); z.addColorStop(1, F[0]); p(); x.fillStyle = z; x.shadowColor = 'rgba(120,50,96,.4)'; x.shadowBlur = c * .22 * this.dpr; x.fill(); x.shadowBlur = 0; x.shadowColor = 'transparent';
        x.save(); p(); x.clip(); x.lineWidth = c * .2; x.strokeStyle = 'rgba(255,255,255,.55)'; p(); x.stroke(); x.restore(); x.lineWidth = Math.max(1.4, c * .042); x.strokeStyle = bord; x.globalAlpha = .75; p(); x.stroke(); x.globalAlpha = 1; x.restore(); }
      x.scale(1 / k, k); const z = x.createRadialGradient(-c * .14, -c * .16, 0, 0, 0, c * .62); z.addColorStop(0, '#fffbe0'); z.addColorStop(.6, '#ffe48c'); z.addColorStop(1, '#f6c257'); x.beginPath(); x.arc(0, 0, c * .56, 0, 7); x.fillStyle = z; x.shadowColor = 'rgba(120,50,96,.45)'; x.shadowBlur = c * .2 * this.dpr; x.fill(); x.shadowBlur = 0; x.shadowColor = 'transparent'; x.lineWidth = Math.max(1.6, c * .05); x.strokeStyle = '#b9772a'; x.stroke(); x.restore();
    }
    /* le petit effet de fin d'un niveau (« fete » dans niveaux.js) : ['nage', dessins…] = ils passent devant le plateau ; ['reflets'] = une vague d'éclats sur la nacre ; ['bulles'] = de grosses bulles montent. Rien en mode calme */
    _fete() {
      const F = this.niv.fete, p = this.partie, w = p.w, h = p.h; if (!F || this.reg.calme) return 0; const passe = (d, f, t) => this.fx.push({ t0: this.t + (t || 0), d, dessus: 1, f });
      if (F[0] === 'nage') { this.sons.joue('jet'); F.slice(1).forEach((nom, i) => { const s = i % 2 ? -1 : 1, y0 = h * (.36 + .22 * i) - .5; passe(2000, (g, u) => { const x = s > 0 ? mix(-1.8, w + .8, u) : mix(w + .8, -1.8, u), y = y0 + Math.sin(u * 9) * .45, b = Math.sin(u * 34) * .05; this.sprite(g, nom, x, y, s * 1.7 * (1 + b), 1.7 * (1 - b), Math.cos(u * 9) * .12 * s, 1); if (this.R() < .4) this._bulle(x - s * .8, y, 1, .5); }, i * 260); }); return 2000 + (F.length - 2) * 260; }
      if (F[0] === 'reflets') { const N = p.niveau.nacre; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (+(N[y] || '')[x] > 0) this.quand((x + y) * 75, () => { this._eclats(x, y, 5, '#fff6ff', 1.1); this._anneau(x, y, .7, '#f4f0ff', 420); }); this.sons.joue('perle'); return 1500; }
      if (F[0] === 'bulles') { this.sons.joue('jet'); for (let i = 0; i < 9; i++) { const x = (i * 4 % 9 + .5) / 9 * w - .5, z = .8 + i % 3 * .35; passe(1500, (g, u) => this.sprite(g, 'bulle', x + Math.sin(u * 8 + i) * .22, mix(h + .4, -1.8, E.io(u)), z, z, 0, u > .8 ? (1 - u) / .2 : 1), i * 90); } return 2250; }
      return 0;
    }
    /* la fin des niveaux de la forêt : ce qu'on vient de réussir se voit en entier avant « Niveau réussi » */
    _finForet() {
      const p = this.partie, k = p.buts[0].t, V = [...this.V.values()], calme = this.reg.calme; if (this.niv.lumiere) return this._finLumiere(); if (k === 'geante') return this._finPerle(); if (k === 'voeu' && this.niv.gourmande) { const v = V.find(v => v.o.g === 'crabe'); return v ? this._finGourmande(v) : 0; } if (!['tige', 'rideau', 'pelote', 'loutre', 'voeu'].includes(k)) return 0;
      if (k === 'tige') { const L = V.filter(v => v.o.o === 'tige' && v.o.haut); L.forEach((v, i) => this.quand(150 + i * 220, () => { this.sons.joue('tinte', i * 2); this._anneau(v.x, v.y, 1.5, '#fff0a0', 700); this._eclats(v.x, v.y, 16, '#ffe98a', 1.8); })); return 500 + L.length * 220; }
      if (k === 'rideau' && this.niv.voile) return this._finVoile();
      if (k === 'rideau') { const t0 = this.t, d = 1900; this.sons.joue('perle'); this.peur = .6; this.finale = g => { const u = (this.t - t0) / d; if (u >= 1) { this.finale = null; return; } const c = this.c, W = p.w * c, H = p.h * c, a = Math.sin(u * Math.PI); g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c, p.y(i) * c, c + .5, c + .5); g.clip(); g.globalAlpha = a * .5; g.fillStyle = '#fdffd0'; for (let i = 0; i < 6; i++) { const x = W * (i + .2 + (calme ? 0 : u * .5)) / 6, l = W * (.05 + (i % 3) * .025); g.beginPath(); g.moveTo(x - l * .4, 0); g.lineTo(x + l * .4, 0); g.lineTo(x + l * 1.6 - H * .12, H); g.lineTo(x - l * 1.6 - H * .12, H); g.fill(); } g.restore(); if (!calme && this.R() < .5) this._eclats(this.R() * p.w - .5, this.R() * p.h - .5, 1, '#fffbd0', .4); }; return 1700; }
      if (k === 'pelote') { const v = V.find(v => v.o.t === 'm'); if (!v) return 0; this.sons.joue('libre'); this._anneau(v.x, v.y, 2, '#ffe9c0', 700); this.anime(0, 700, u => { v.saut = Math.abs(Math.sin(u * Math.PI * 2)) * .4 * (1 - u * .5); v.ex = v.ey = 1 + Math.sin(u * Math.PI) * .12; }, E.lin, () => { v.saut = 0; }); const nom = this.niv.bonhomme ? 'bonhomme' : 'pelote'; if (this.niv.bonhomme) this.quand(340, () => { v.k = 'bonhomme'; this.sons.joue('sauve'); this._eclats(v.x, v.y, 16, '#ffffff', 1.6); }); this.quand(720 + (this.niv.bonhomme ? 500 : 0), () => { this.partis.add(v.id); this._rejoint(nom, v.x, v.y); }); return 720 + (this.niv.bonhomme ? 500 : 0) + (calme ? 650 : 1050); }
      if (k === 'loutre') {
        const a = V.find(v => v.o.o === 'loutre'), b = V.find(v => v.o.o === 'amie'); if (!a || !b) return 0; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, t0 = this.t, S = this._sortie(0, 'duo'), c = this.c, x1 = (S[0] - this.bx) / c - .5, y1 = (S[1] - this.by) / c - .5, z1 = S[2] / (c * 176 / 180), cx = p.w / 2 - .5, cy = borne(my, 1, p.h - 2), d = calme ? 1900 : 3500; this.sons.joue('sauve'); this.vibre(24); this._anneau(mx, my, 1.8, '#ffd3de', 700); this.partis.add(a.id); this.partis.add(b.id);
        this.finale = g => { const u = (this.t - t0) / d; if (u >= 1) { this.finale = null; return; } const m = E.out(borne(u * 4, 0, 1)), w = E.io(borne((u - .64) / .36, 0, 1)), x = mix(mix(mx, cx, m), x1, w), y = mix(mix(my, cy, m), y1, w) + (calme ? 0 : Math.sin(u * 14) * .06), z = mix(mix(.6, 1.5, E.dos(m)), z1, w); this.sprite(g, 'duo', x, y, z, z, calme ? 0 : Math.sin(u * 9) * .06, 1); if (!calme && this.R() < .35) this._bulle(x + (this.R() - .5) * 1.6, y + .3, 1, .5); }; this.quand(d - 20, () => { this.rejoints.push({ nom: 'duo', i: 0 }); }); this.quand(d * .62, () => this.sons.joue('jet')); return d;
      }
      // le vieux crabe se lève, fait un pas de côté, et montre ce qu'il gardait : une boussole, avec un grand cachalot qui passe au loin
      const v = V.find(v => v.o.g === 'crabe'); if (!v) return 0; const t0 = this.t, d = calme ? 3000 : 4300, x0 = v.x, y0 = v.y, s = x0 > (p.w - 3) / 2 ? -1 : 1 /* toujours vers le milieu : il ne sort pas de l'écran */, cx = p.w / 2 - .5, cy = Math.max(1.6, p.h / 2 - 1.3), S = this._sortie(0, 'boussole'), c = this.c, x1 = (S[0] - this.bx) / c - .5, y1 = (S[1] - this.by) / c - .5, z1 = S[2] / (c * 176 / 180), im = this.img.cachalot; v.k = 'vieux1'; this.sons.joue('gagne');
      this.anime(420, 700, u => { v.x = x0 + s * u * 1.05; v.saut = Math.abs(Math.sin(u * 9.42)) * .16; v.rot = Math.sin(u * 19) * .04; }, E.io, () => { v.saut = v.rot = 0; }); this.anime(d - 780, 640, u => { v.x = x0 + s * (1 - u) * 1.05; v.saut = Math.abs(Math.sin(u * 9.42)) * .12; }, E.io, () => { v.x = x0; v.saut = 0; }); this.quand(420, () => this.sons.joue('pince')); this.quand(800, () => this.sons.joue('perle')); this.quand(d - 700, () => this.sons.joue('descente'));
      this.finale = g => {
        const e = this.t - t0, u = e / d; if (u >= 1) { this.finale = null; return; } const W = p.w * c, H = p.h * c, a = borne((e - 700) / 500, 0, 1) * borne((d - 500 - e) / 400, 0, 1), m = E.dos(borne((e - 760) / 620, 0, 1)), w = E.io(borne((e - d + 800) / 780, 0, 1));
        if (a > 0) { g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c, p.y(i) * c, c + .5, c + .5); g.clip(); g.globalAlpha = a * .82; g.fillStyle = D.deg(g, 0, 0, 0, H, ['#2f7f78', '#1a5a66', '#123f55']); g.fillRect(0, 0, W, H); if (im && im.corps) { if (!this._loin) { const q = this._loin = this.creer(480, Math.ceil(480 * im.H / im.L)), z = q.getContext('2d'); for (const n of ['queue', 'corps']) z.drawImage(im[n], 0, 0, q.width, q.height); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#0c3347'; z.fillRect(0, 0, q.width, q.height); } const l = W * .86, h = l * im.H / im.L, k = borne((e - 800) / (d - 1300), 0, 1); g.globalAlpha = a * .62; g.drawImage(this._loin, mix(-l * .7, W * .5, k), H * .56 - Math.sin(k * 3) * H * .05, l, h); } const X = (cx + .5) * c, Y = (cy + .5) * c, q = g.createRadialGradient(X, Y, 0, X, Y, c * 3); q.addColorStop(0, 'rgba(255,236,160,.75)'); q.addColorStop(1, 'rgba(255,236,160,0)'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); this._vieux(g, v); }
        if (m > 0) { const x = mix(mix(x0 + 1, cx, m), x1, w), y = mix(mix(y0 + 1, cy, m), y1, w) - Math.sin(w * Math.PI) * .6, z = mix(mix(.25, calme ? 1.1 : 1.3, m), z1, w); this.sprite(g, 'boussole', x, y, z, z, 0, 1); const r = e < 1300 ? e / 90 : 2.5 + Math.exp(-(e - 1300) / 420) * 12 * Math.cos((e - 1300) / 170); this.sprite(g, 'aiguille', x, y + .074 * z, z * 1.24, z * 1.24, calme ? 2.5 : r, 1); if (!calme && this.R() < .3) this._eclats(x + (this.R() - .5) * 2, y + (this.R() - .5) * 2, 1, '#fff3b0', .5); }
      };
      this.quand(d - 20, () => { this.rejoints.push({ nom: 'boussole', i: 0 }); this.sons.joue('pouf'); }); return d;
    }
    /* la fin de la grotte bleue : les cristaux s'allument l'un après l'autre, toute la grotte s'éclaire, un grand cachalot passe et s'enfonce dans l'ouverture des abysses ; son sillage reste un instant pour montrer le chemin */
    _finLumiere() {
      const p = this.partie, calme = this.reg.calme, t0 = this.t, d = calme ? 4600 : 6400, c = this.c, W = p.w * c, H = p.h * c, im = this.img.cachalot, R = D.alea(19), sol = u => H * (.8 + .035 * Math.sin(u * 7 + .6) + .02 * Math.sin(u * 17)), n = p.w > 9 ? 9 : 6, L = Array.from({ length: n }, (_, i) => [(i + .5 + (R() - .5) * .5) / n * p.w, .95 + R() * .85, 250 + ((i * 5) % n) * 210, i % 5, i % 2 ? '#fff0b4' : '#fffbe2']).sort((a, b) => a[1] - b[1]).reverse(), ox = W * .72, oy = H * (p.w > 9 ? .43 : .39), or = Math.min(W * .2, H * .2), tb = 250 + n * 210;
      this.sons.joue('gagne'); this.peur = .4; for (const [x, , t] of L) this.quand(t, () => { this.sons.joue('tinte', Math.round(x)); this._eclats(x - .5, sol(x / p.w) / c - 1.1, 5, '#fff6d0', 1); }); this.quand(tb - 100, () => this.sons.joue('perle')); this.quand(tb + 250, () => this.sons.joue('grande')); this.quand(d - 1500, () => this.sons.joue('descente'));
      // le chemin du cachalot : il entre à gauche, remonte vers nous, puis s'éloigne dans l'ouverture
      const A = [[-W * .45, H * .62], [W * .16, H * .5], [W * .52, H * .42], [ox, oy]], ou = u => { const b = 1 - u; return [0, 1].map(k => b * b * b * A[0][k] + 3 * b * b * u * A[1][k] + 3 * b * u * u * A[2][k] + u * u * u * A[3][k]); };
      this.finale = g => {
        const e = this.t - t0; if (e >= d) { this.finale = null; return; } const a = borne(e / 450, 0, 1) * borne((d - e) / 500, 0, 1), jour = borne((e - 300) / (tb - 200), 0, 1), v = E.io(borne((e - tb + 200) / (d - tb - 700), 0, 1));
        // toute la grotte s'éclaire autour du plateau
        g.save(); g.globalCompositeOperation = 'destination-over'; const k = a * jour, Q = g.createRadialGradient(W / 2, H * .6, W * .2, W / 2, H * .6, Math.max(this.W, this.H) * .8); Q.addColorStop(0, `rgba(255,250,214,${.62 * k})`); Q.addColorStop(.5, `rgba(214,240,255,${.46 * k})`); Q.addColorStop(1, `rgba(190,205,255,${.2 * k})`); g.fillStyle = Q; g.fillRect(-this.bx, -this.by - this.plat.y, this.W, this.H); g.restore();
        g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect((p.x(i) - .05) * c, (p.y(i) - .05) * c, c * 1.1, c * 1.1); g.clip(); g.globalAlpha = a * .97; g.fillStyle = D.deg(g, 0, 0, 0, H, ['#4d6cc0', '#5f86d6', '#86a8ea']); g.fillRect(0, 0, W, H); g.globalAlpha = a * jour * .75; g.fillStyle = D.deg(g, 0, 0, 0, H, ['#8fc4f4', '#a9dcf6', '#e6f6ff']); g.fillRect(0, 0, W, H); g.globalAlpha = a * .5; g.lineCap = 'round'; for (const [y, l, k] of [[.13, .05, '#dcebff'], [.27, .025, '#5f82cc'], [.52, .04, '#dcebff'], [.64, .02, '#6f90d6']]) { g.lineWidth = c * l * 1.6; g.strokeStyle = k; g.beginPath(); for (let i = 0; i <= 20; i++) g[i ? 'lineTo' : 'moveTo'](i / 20 * W, H * (y + .022 * Math.sin(i * .5 + y * 20) + .01 * Math.sin(i * 1.3 + y * 9))); g.stroke(); } g.globalAlpha = a;
        // l'ouverture des abysses, bleu profond, au bord de roche
        for (const [q, f] of [[1.16, '#8ea6e8'], [1.05, '#5a70b8'], [1, 0]]) { g.beginPath(); for (let i = 0; i <= 28; i++) { const z = i / 28 * 6.283, r = or * q * (1 + .07 * Math.sin(3 * z + 1) + .04 * Math.sin(5 * z)); g[i ? 'lineTo' : 'moveTo'](ox + Math.cos(z) * r * 1.12, oy + Math.sin(z) * r); } g.closePath(); g.fillStyle = f || D.deg(g, 0, oy - or, 0, oy + or, ['#3f78b8', '#28508f', '#1b3368']); g.fill(); }
        for (const [x, , t, , co] of L) { const q = borne((e - t) / 420, 0, 1); if (!q) continue; const X = x * c, Y = sol(x / p.w) - c * .5, r = c * 2.3 * q, z = g.createRadialGradient(X, Y, 0, X, Y, r); z.addColorStop(0, co); z.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = a * .85; g.fillStyle = z; g.fillRect(X - r, Y - r, 2 * r, 2 * r); } g.globalAlpha = a;
        // le sol de roche, puis les bouquets qui s'allument, le pied dans la roche
        g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 30; i++) g.lineTo(i / 30 * W, sol(i / 30)); g.lineTo(W, H); g.closePath(); g.fillStyle = D.deg(g, 0, H * .76, 0, H, ['#a9bdf2', '#7f97dc', '#6a80c8']); g.fill(); g.lineWidth = c * .05; g.strokeStyle = '#e4ecff'; g.beginPath(); for (let i = 0; i <= 30; i++) g[i ? 'lineTo' : 'moveTo'](i / 30 * W, sol(i / 30) + c * .02); g.stroke(); g.fillStyle = '#6379c2'; for (let i = 0; i < 9; i++) { const u = (i * .37 + .06) % 1; g.beginPath(); g.ellipse(u * W, sol(u) + c * (.45 + (i * 5 % 7) * .16), c * (.1 + i % 3 * .05), c * .04, 0, 0, 7); g.fill(); }
        for (const [x, z, t, m] of L) { const q = borne((e - t) / 420, 0, 1), s = z * (1 + Math.sin(q * Math.PI) * .12); this.sprite(g, 'cristal' + m, x - .5, sol(x / p.w) / c + .16 - .5 - .42 * s, s * (m % 2 ? -1 : 1), s, 0, a * (.45 + .55 * q)); }
        // le sillage de lumière, puis le cachalot
        for (let i = 0; i < 22; i++) { const u = i / 21; if (u > v) break; const [x, y] = ou(u), z = borne((v - u) * 7, 0, 1) * (1 - u * .45), r = c * (.1 + ((i * 7) % 5) * .022) * z; if (r <= 0) continue; const o = Math.sin(i * 2.4) * c * .16 * (1 - u); const l = g.createRadialGradient(x, y + o, 0, x, y + o, r * 3); l.addColorStop(0, 'rgba(255,248,204,.95)'); l.addColorStop(.3, 'rgba(255,248,204,.5)'); l.addColorStop(1, 'rgba(255,248,204,0)'); g.globalAlpha = a; g.fillStyle = l; g.fillRect(x - r * 3, y + o - r * 3, r * 6, r * 6); }
        if (im && im.corps && v > 0 && v < 1) { const [x, y] = ou(v), [xa, ya] = ou(Math.min(1, v + .02)), w = Math.min(W * .78, H * .95) * mix(1, .16, E.in(v)), h = w * im.H / im.L, ec = w / im.L, bat = calme ? 0 : Math.sin(e / 230) * .16, [px, py] = im.pivot; g.save(); if (v > .8) { g.beginPath(); g.ellipse(ox, oy, or * 1.5, or * 1.4, 0, 0, 7); g.clip(); } g.globalAlpha = a * borne((1 - v) * 7, 0, 1); g.translate(x, y); g.rotate(borne(Math.atan2(ya - y, xa - x), -.5, .5) * .7); const met = (q, tourne) => { g.save(); if (tourne) { const X = px * ec - w / 2, Y = py * ec - h / 2; g.translate(X, Y); g.rotate(bat); g.translate(-X, -Y); } g.drawImage(im[q], -w / 2, -h / 2, w, h); g.restore(); }; met('bordQueue', 1); met('bord'); met('queue', 1); met('corps'); if (!calme && v > .42 && v < .47) met('oeil'); g.restore(); if (!calme && this.R() < .35) this._bulle(x / c - .5, y / c - .7, 1, .6); }
        g.restore();
      };
      return d;
    }
    /* la fin de l'épave : la voile est ouverte, les lanternes s'allument l'une après l'autre, la carte se déroule et le chemin de la grotte bleue s'y dessine */
    _finVoile() {
      const p = this.partie, calme = this.reg.calme, t0 = this.t, d = calme ? 4200 : 5400, c = this.c, cx = p.w / 2 - .5, cy = p.h / 2 - .2, S = this._sortie(0, 'carte'), x1 = (S[0] - this.bx) / c - .5, y1 = (S[1] - this.by) / c - .5, z1 = S[2] / (c * 176 / 180), n = p.w > 9 ? 5 : 4, z0 = Math.min(p.w * .8, p.h * .95) / 2.31, H0 = [...Array(p.w).keys()].filter(x => p.on[x]), L = Array.from({ length: n }, (_, i) => [H0[0] + (i + .5) / n * H0.length - .5, (i % 2 ? .75 : .45), 300 + i * 330]), C = [[-.68, .3], [-.42, .02], [-.12, .2], [.12, -.12], [.36, -.04], [.6, -.3]], chemin = u => { const N = C.length - 1, k = Math.min(N - 1, u * N | 0), f = u * N - k, q = [C[Math.max(0, k - 1)], C[k], C[k + 1], C[Math.min(N, k + 2)]]; return [0, 1].map(i => .5 * (2 * q[1][i] + (q[2][i] - q[0][i]) * f + (2 * q[0][i] - 5 * q[1][i] + 4 * q[2][i] - q[3][i]) * f * f + (3 * q[1][i] - q[0][i] - 3 * q[2][i] + q[3][i]) * f * f * f)); };
      this.sons.joue('gagne'); L.forEach(([x, y, t], i) => this.quand(t, () => { this.sons.joue('tinte', i * 2); this._eclats(x, y + .3, 6, '#ffe9a0', 1); })); const tc = 300 + n * 330; this.quand(tc, () => this.sons.joue('glisse')); this.quand(tc + 650, () => this.sons.joue('perle')); this.quand(d - 700, () => this.sons.joue('descente'));
      this.finale = g => {
        const e = this.t - t0; if (e >= d) { this.finale = null; return; } const W = p.w * c, H = p.h * c, a = borne(e / 400, 0, 1) * borne((d - 450 - e) / 400, 0, 1);
        g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c, p.y(i) * c, c + .5, c + .5); g.clip(); g.globalAlpha = a * .8; g.fillStyle = D.deg(g, 0, 0, 0, H, ['#3a4f6e', '#2b5a74', '#1d4a64']); g.fillRect(0, 0, W, H); for (const [x, y, t] of L) { const k = borne((e - t) / 260, 0, 1); if (!k) continue; const X = (x + .5) * c, Y = (y + .75) * c, R = c * 2.5 * k, q = g.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, 'rgba(255,222,140,.75)'); q.addColorStop(1, 'rgba(255,222,140,0)'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(X - R, Y - R, 2 * R, 2 * R); } g.restore();
        for (const [x, y, t] of L) { const on = e > t, b = calme ? 0 : Math.sin(this.t / 520 + x) * .09, k = on ? 1 + Math.sin(borne((e - t) / 300, 0, 1) * Math.PI) * .2 : 1; this.sprite(g, on ? 'lanterne1' : 'lanterne0', x, y, 1.25 * k, 1.25 * k, b, a); }
        const m = borne((e - tc) / 520, 0, 1); if (m > 0) { const w = E.io(borne((e - d + 800) / 780, 0, 1)), z = mix(z0, z1, w), x = mix(cx, x1, w), y = mix(cy, y1, w) - Math.sin(w * Math.PI) * .6, s = E.out(m); this.sprite(g, 'carte', x, y, z * mix(.12, 1, s), z, calme ? 0 : Math.sin(e / 900) * .025 * (1 - w), 1);
          const v = borne((e - tc - 700) / 1500, 0, 1), k = c * z * 1.12; if (v > 0) { g.save(); g.translate((x + .5) * c, (y + .5) * c); g.lineCap = 'round'; for (let i = 0; i <= 15 * v; i++) { const [X, Y] = chemin(i / 15 * .999); g.beginPath(); g.arc(X * k, Y * k, k * .032, 0, 7); g.fillStyle = '#2f8fb0'; g.fill(); } if (v >= 1) { const [X, Y] = C[C.length - 1], b = calme ? 1 : 1 + Math.sin(this.t / 200) * .12, q = g.createRadialGradient(X * k, Y * k, 0, X * k, Y * k, k * .34 * b); q.addColorStop(0, 'rgba(120,226,255,.95)'); q.addColorStop(1, 'rgba(120,226,255,0)'); g.fillStyle = q; g.fillRect((X - .4) * k, (Y - .4) * k, .8 * k, .8 * k); } g.restore(); if (v < 1 && !calme && this.R() < .3) { const [X, Y] = chemin(v * .999); this._eclats(x + X * z * 1.12, y + Y * z * 1.12, 1, '#c8f4ff', .5); } } }
      };
      this.quand(d - 20, () => { this.rejoints.push({ nom: 'carte', i: 0 }); this.sons.joue('pouf'); }); return d;
    }
    _maille(e) {
      const v = this.V.get(e.id); if (!v) return; this.sons.joue('corde'); this.vibre(12); v.mailles = e.reste; this.affM = e.reste; this.hudSale = true; const p = this.partie, X = p.x(e.i), Y = p.y(e.i);
      if (!e.libre) { this.anime(0, 320, u => { v.rot = Math.sin(u * 17) * .07 * (1 - u); v.ex = v.ey = 1 + Math.sin(u * Math.PI) * .05; }); const a = this.R() * 6.28; this.fx.push({ t0: this.t, d: 420, f: (g, u, k) => { g.save(); g.translate((X + 1 + Math.cos(a) * .7) * k, (Y + 1 + Math.sin(a) * .7 + u * u * 1.2) * k); g.rotate(u * 3); g.globalAlpha = 1 - u; g.strokeStyle = '#6b4523'; g.lineWidth = k * .09; g.lineCap = 'round'; g.beginPath(); g.moveTo(-k * .25, 0); g.lineTo(k * .25, 0); g.stroke(); g.strokeStyle = '#d9a765'; g.lineWidth = k * .05; g.stroke(); g.restore(); } }); this._bulle(X + .5, Y + .5, 6); return; }
      this.V.delete(e.id); this.peur = .5; this.sons.joue('libre'); this._eclats(X + .5, Y + .5, 16, '#fff0c0', 2); this._bulle(X + .5, Y + .5, 16, 1.6);
      this.fx.push({ t0: this.t, d: 620, f: (g, u) => this.sprite(g, 'maille', X + .5, Y + .5 + E.in(u) * 2.2, 1, 1, u * .5, 1 - u) });
      this.fx.push({ t0: this.t, d: 1500, dessus: 1, f: (g, u, k) => { const a = E.io(u), x = X + .5 + Math.sin(u * 7) * .9 * (1 - u) + a * 1.2, y = Y + .5 - a * (Y + 6); this.sprite(g, 'hippo', x, y, 1 - a * .25, 1 - a * .25, Math.sin(u * 9) * .16, u > .85 ? (1 - u) / .15 : 1); if (this.R() < .35) this._bulle(x, y + .8, 1); } });
      if (e.but != null) this._voler('f_hippom', X + .5, Y + .5, e.but);
    }
    _dauphin(e) {
      const p = this.partie, h = e.dir === 'h', X = p.x(e.i), Y = p.y(e.i); this.sons.joue('vague'); this.vibre(16);
      // jusqu'où va la rangée, trous compris
      let a = 1e9, b = -1; for (let i = 0; i < p.on.length; i++) if (p.on[i] && (h ? p.y(i) === Y : p.x(i) === X)) { const q = h ? p.x(i) : p.y(i); a = Math.min(a, q); b = Math.max(b, q); }
      const m = h ? X : Y, n = Math.max(m - a, b - m) + 1, d = n * TEMPS.rangee + 260;
      this.fx.push({ t0: this.t, d, sous: 1, f: (g, u, k) => {
        const av = Math.min(n, u * d / TEMPS.rangee), g0 = Math.max(a, m - av), g1 = Math.min(b + 1, m + 1 + av), al = u < .6 ? 1 : 1 - (u - .6) / .4; g.save(); if (!h) { g.translate((X + .5) * k, 0); g.rotate(Math.PI / 2); g.translate(0, -(Y + .5) * k); g.translate(0, (Y + .5) * k - .5 * k); } else g.translate(0, Y * k);
        const y0 = k * .06, H = k * .88; g.globalAlpha = al * .8; const q = g.createLinearGradient(0, y0, 0, y0 + H); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(.22, 'rgba(170,235,245,.55)'); q.addColorStop(1, 'rgba(120,150,245,.35)'); g.fillStyle = q; g.beginPath(); g.moveTo(g0 * k, y0 + H); const S = 7; for (let i = 0; i <= S * (g1 - g0); i++) { const x = g0 + i / S; g.lineTo(x * k, y0 + Math.sin(x * 5 + u * 14) * k * .045 + k * .05); } g.lineTo(g1 * k, y0 + H); g.closePath(); g.fill(); g.restore(); g.globalAlpha = 1; } });
      this.fx.push({ t0: this.t, d, f: (g, u) => { const av = Math.min(n + .6, u * d / TEMPS.rangee), al = borne((n + .6 - av) * 1.6, 0, 1) * (u > .85 ? (1 - u) / .15 : 1), sa = Math.sin(av * 1.5) * .28; if (al <= 0) return; const rot = Math.cos(av * 1.5) * .35; if (h) { this.sprite(g, 'dauseul', X + av, Y - Math.abs(sa), 1, 1, -rot, al); this.sprite(g, 'dauseul', X - av, Y - Math.abs(sa), -1, 1, rot, al); } else { this.sprite(g, 'dauseul', X + sa * .6, Y - av, 1, 1, -Math.PI / 2 + rot * .5, al); this.sprite(g, 'dauseul', X - sa * .6, Y + av, 1, 1, Math.PI / 2 + rot * .5, al); } if (this.R() < .7) { const s = this.R() < .5 ? 1 : -1; this._bulle(h ? X + av * s : X, h ? Y : Y + av * s, 1, .7); } } });
    }
    _globe(e) {
      const p = this.partie, X = p.x(e.i), Y = p.y(e.i), G = TEMPS.gonfle; this.sons.joue('gonfle');
      this.fx.push({ t0: this.t, d: G, dessus: 1, f: (g, u, k) => { const s = 1 + E.dos(u) * (e.r > 1 ? 2.5 : 1.25), w = Math.sin(u * 30) * .03 * u; this.sprite(g, 'glo', X, Y, s * (1 + w), s * (1 - w), 0, 1); } });
      this.quand(G, () => { this.sons.joue('eclate', e.r); this.vibre(24); this._anneau(X, Y, e.r + 1.1, '#fff', 420); this._anneau(X, Y, e.r + .5, '#ffd0de', 340); this._bulle(X, Y, 18 * e.r, 1.5 + e.r); this._eclats(X, Y, 12 * e.r, '#ffdf9a', 1.8 + e.r * .8); if (e.r > 1) this.peur = 1; });
    }
    _tortue(e) {
      const p = this.partie, X = p.x(e.i), Y = p.y(e.i), x1 = p.x(e.vers), y1 = p.y(e.vers), dx = x1 - X, dy = y1 - Y, L = Math.hypot(dx, dy) || 1, s = this.R() < .5 ? 1 : -1, cx = (X + x1) / 2 - dy / L * s * (1 + L * .22), cy = (Y + y1) / 2 + dx / L * s * (1 + L * .22) - .8; this.sons.joue('tortue'); let av = null;
      this.fx.push({ t0: this.t, d: e.d, dessus: 1, f: (g, u) => { const a = E.io(borne((u - .12) / .88, 0, 1)), b = 1 - a, x = b * b * X + 2 * a * b * cx + a * a * x1, y = b * b * Y + 2 * a * b * cy + a * a * y1, r = 1 + Math.sin(u * Math.PI) * .45; const an = av ? Math.atan2(y - av[1], x - av[0]) : Math.atan2(cy - Y, cx - X); if (!av || Math.hypot(x - av[0], y - av[1]) > .004) this._an = an; av = [x, y]; this.sprite(g, 'tor', x, y, r * (1 + Math.sin(u * 26) * .05), r, this._an, 1); if (e.porte) this.sprite(g, e.porte.s === 'dau' ? 'dau' + e.porte.d : e.porte.s, x, y - .15, .62, .62, 0, 1); if (this.R() < .5) this._bulle(x, y, 1, .3); } });
      this.quand(e.d, () => { this._anneau(x1, y1, 1, '#fff6c8'); this._eclats(x1, y1, 8, '#ffe9a0'); this.sons.joue('pouf'); });
    }
    _perle(e) {
      const p = this.partie, X = p.x(e.i), Y = p.y(e.i), C = ['#ff8fb4', '#ffd36b', '#7fe3a0', '#6cc7ff', '#b48cff'], D0 = 260 + e.vers.length * e.pas + 260; this.sons.joue('perle'); this.vibre(20); if (e.vers.length > 9) this.peur = .8;
      this.fx.push({ t0: this.t, d: D0, dessus: 1, f: (g, u, k) => { const t = u * D0, x = (X + .5) * k, y = (Y + .5) * k, s = t < 200 ? 1 + E.dos(t / 200) * .4 : 1.4 * (t > D0 - 200 ? Math.max(0, (D0 - t) / 200) : 1);
        for (let q = 0; q < 5; q++) { g.globalAlpha = .55 * borne((D0 - t) / 200, 0, 1); g.strokeStyle = C[q]; g.lineWidth = k * .06; g.beginPath(); g.arc(x, y, k * (.62 + q * .075) * s * .8, t / 160 + q, t / 160 + q + 4.2); g.stroke(); }
        g.globalAlpha = 1; e.vers.forEach((j, m) => { const w = (t - 260 - m * e.pas + 110) / 260; if (w < 0 || w > 1) return; const x1 = (p.x(j) + .5) * k, y1 = (p.y(j) + .5) * k, a = Math.min(1, w * 2.4), b = Math.max(0, w * 2 - 1); g.globalAlpha = 1 - b * .7; g.strokeStyle = C[m % 5]; g.lineWidth = k * .11 * (1 - b); g.lineCap = 'round'; g.beginPath(); g.moveTo(mix(x, x1, b), mix(y, y1, b)); g.quadraticCurveTo((x + x1) / 2 + (y1 - y) * .16, (y + y1) / 2 - (x1 - x) * .16, mix(x, x1, a), mix(y, y1, a)); g.stroke(); });
        g.globalAlpha = 1; this.sprite(g, 'per', X, Y, s, s, Math.sin(t / 260) * .15, 1); } });
      e.vers.forEach((j, m) => this.quand(260 + m * e.pas, () => this.sons.joue('tinte', m)));
    }
    /* la bouteille sort du plateau, coule, et se pose dans le sable du décor : c'est elle qu'on voit ensuite */
    _pose(e, X, Y) {
      this.V.delete(e.id); this.vibre(18); this.sons.joue('descente'); const c = this.c, q = this._place('bouteille'), x1 = q[0] - .5, y1 = q[1] - .5, z = q[2] / (c * 172 / 180); this._bulle(X, Y + .3, 8, 1.2);
      const f = (g, u) => { const a = E.io(u), b = u * u; this.sprite(g, 'bouteille', mix(X, x1, a) + Math.sin(u * 9) * .16 * (1 - u), mix(Y, y1, .25 * u + .75 * b), mix(1, z, a), mix(1, z, a), .65 * a + Math.sin(u * 9) * .14 * (1 - u), 1); if (this.R() < .4) this._bulle(mix(X, x1, a), mix(Y, y1, .25 * u + .75 * b) - .3, 1, .4); }; this.fx.push({ t0: this.t, d: 1100, dessus: 1, f });
      this.quand(1090, () => { this.posee = true; this.decorSale = true; this.sons.joue('pouf'); for (let i = 0; i < (this.reg.calme ? 6 : 16); i++) { const a = i / 16 * 6.28; this.parts.push({ g: 'e', x: x1 + .5 + Math.cos(a) * z * .3, y: y1 + .8, vx: Math.cos(a) * 1.6, vy: -.4 - this.R() * .9, r: .06 + this.R() * .07, c: '#f6dfa8', t0: this.t, d: 420 + this.R() * 260 }); } });
      this.aff = this.aff.map((a, i) => (e.but == null || i === e.but ? Math.max(0, a - 1) : a)); if (!this.aff[0]) this.affB = 0; this.hudSale = true; const h = this.hudBut && this.hudBut[0]; if (h) h.t = this.t; this.quand(1100, () => this.sons.joue('but'));
    }
    _sauve(e) {
      if (e.b === 'bouteille' && !Lieux.LIEUX[this.niv.lieu].v.sorties) return this._pose(e, this.partie.x(e.i), this.partie.y(e.i));
      const v = this.V.get(e.id), p = this.partie, X = p.x(e.i), Y = p.y(e.i); this.V.delete(e.id); this.sons.joue('sauve'); this.vibre(18); this._eclats(X, Y, 10, '#ffe28a', 1.3); this._bulle(X, Y, 8, 1.2); void v;
      this.fx.push({ t0: this.t, d: 420, dessus: 1, f: (g, u) => this.sprite(g, e.b, X, Y - Math.sin(u * Math.PI) * .5, 1 + Math.sin(u * Math.PI) * .2, 1 + Math.sin(u * Math.PI) * .2, Math.sin(u * 14) * .14, 1) });
      this.quand(400, () => { if (e.but != null) this._voler(Lieux.LIEUX[this.niv.lieu] && Lieux.LIEUX[this.niv.lieu].v.sorties ? 'lueur' : e.b, X, Y, e.but); if (this.niv.lieu != null && Lieux.LIEUX[this.niv.lieu].v.sorties) this._rejoint(e.b, X, Y); });
    }
    _bebes(F, q0) {
      const p = this.partie; let fin = 0;
      for (const e of F.ev) {
        const X = p.x(e.i), Y = p.y(e.i);
        if (e.fait === 'attend') { this.quand(q0, () => { const v = this.V.get(e.id); if (v) this.anime(0, 520, u => { v.rot = Math.sin(u * 12) * .09 * (1 - u); }); }); continue; }
        if (e.fait === 'mange') { fin = Math.max(fin, 480); this.quand(q0, () => { const v = this.V.get(e.id), q = this.V.get(e.idj); this.sons.joue('miam'); if (v) this.anime(0, 460, u => { const a = Math.sin(u * Math.PI); v.rot = a * .55 + (u > .7 ? Math.sin(u * 40) * .08 : 0); v.dx = a * .22; }, E.lin, () => { v.rot = 0; v.dx = 0; }); if (q) { const x0 = q.x, y0 = q.y; this.anime(130, 210, u => { q.x = mix(x0, X + .35, u); q.y = mix(y0, Y + .1, u); q.ex = q.ey = 1 - u; }, E.in, () => { this.V.delete(e.idj); this._bulle(X + .4, Y, 4); }); } }); }
        else if (e.fait === 'monte' || e.fait === 'marche') { const h = e.fait === 'marche'; if (h) this.quand(q0, () => { const v = this.V.get(e.id); if (v) v.sens = Math.sign(p.x(e.j) - X); });  fin = Math.max(fin, 400); this.quand(q0, () => { const v = this.V.get(e.id), q = this.V.get(e.idj), xj = p.x(e.j), yj = p.y(e.j); this.sons.joue(h ? 'pince' : 'jet'); if (v) this.anime(0, 380, u => { const a = E.io(u); v.x = mix(X, xj, a); v.y = mix(Y, yj, a); if (h) { v.saut = Math.abs(Math.sin(u * 13)) * .1; v.rot = Math.sin(u * 26) * .06; } else { v.ey = 1 + Math.sin(u * 6.28) * .16; v.ex = 1 - Math.sin(u * 6.28) * .12; } }, E.lin, () => { v.saut = 0; v.rot = 0; v.ex = v.ey = 1; }); if (q) this.anime(60, 300, u => { q.x = mix(xj, X, u); q.y = mix(yj, Y, u); }, E.io); if (!h) this._bulle(X, Y + .3, 5); }); }
        else if (e.fait === 'gele') { fin = Math.max(fin, 460); this.quand(q0, () => { const v = this.V.get(e.id), xj = p.x(e.j), yj = p.y(e.j); this.sons.joue('givre'); if (v) this.anime(0, 420, u => { v.dx = Math.sin(u * 60) * .035 * (1 - u); v.ex = 1 + Math.sin(u * Math.PI) * .06; }, E.lin, () => { v.dx = 0; v.ex = 1; }); this.fx.push({ t0: this.t, d: 330, dessus: 1, f: (g, u, k) => { for (let q = 0; q < 6; q++) { const w = borne(u * 1.4 - q * .07, 0, 1); g.globalAlpha = .75 * (1 - w * .6); g.fillStyle = '#eefaff'; g.beginPath(); g.arc((mix(X, xj, w) + .5 + Math.sin(q * 2.1) * .12) * k, (mix(Y, yj, w) + .4 + Math.cos(q * 1.7) * .1) * k, k * (.06 + w * .12), 0, 7); g.fill(); } g.globalAlpha = 1; } }); this.quand(260, () => { const o = this.verrouV[e.j] = { v: 'g', s: 0, a: 1 }; this.anime(0, 260, u => { o.s = u; }, E.dos); this._eclats(xj, yj, 5, '#eefaff', .7); }); }); }
      }
      return fin;
    }
    _melanger(F, q0) {
      const p = this.partie, mx = (p.w - 1) / 2, my = (p.h - 1) / 2;
      this.quand(q0, () => { if (!F.etage) this._dire('Les pièces se mélangent'); this.sons.joue('melange'); }); // un seul étage : un petit mélange, sans annonce
      if (F.etage) { for (const m of F.va) { const x0 = p.x(m.de), y0 = p.y(m.de), x1 = p.x(m.vers), y1 = p.y(m.vers), ch = F.change.find(c => c.id === m.id); let v; this.quand(q0, () => { v = this.V.get(m.id); }); this.anime(q0 + 60, 560, u => { if (!v) return; v.x = mix(x0, x1, u); v.y = mix(y0, y1, u); v.ex = v.ey = 1 - Math.sin(u * Math.PI) * .22; if (ch && u > .5) v.k = ch.k; }, E.io); } return 660; }
      for (const m of F.va) { const x0 = p.x(m.de), y0 = p.y(m.de), x1 = p.x(m.vers), y1 = p.y(m.vers), ch = F.change.find(c => c.id === m.id); let v; this.quand(q0, () => { v = this.V.get(m.id); });
        this.anime(q0 + 120, 420, u => { if (!v) return; const a = u * 2.4, k = 1 - u * .75, dx = x0 - mx, dy = y0 - my; v.x = mx + (dx * Math.cos(a) - dy * Math.sin(a)) * k; v.y = my + (dx * Math.sin(a) + dy * Math.cos(a)) * k; v.ex = v.ey = 1 - u * .25; }, E.io, () => { if (v && ch) v.k = ch.k; });
        this.anime(q0 + 560, 420, u => { if (!v) return; const a = (1 - u) * -2.4, k = 1 - (1 - u) * .75, dx = x1 - mx, dy = y1 - my; v.x = mx + (dx * Math.cos(a) - dy * Math.sin(a)) * k; v.y = my + (dx * Math.sin(a) + dy * Math.cos(a)) * k; v.ex = v.ey = .75 + u * .25; }, E.io); }
      return 1040;
    }

    // ---------- coups, réussite, échec
    coup(a, b) {
      const on0 = this.partie.on, ronde0 = this.partie.ronde, r = this.partie.jouer(a, b); this._ouvert = null; if (r.ok && r.phases.some(F => F.t === 'temps')) { this._ouvert = { on: this.partie.on, ronde: this.partie.ronde }; this.partie.on = on0; this.partie.ronde = ronde0; } // les nouvelles cases ne se montrent qu'à leur tour (_tempsSuivant)
      if (!r.ok) { this._retour(a, b); return false; }
      for (const F of r.phases) if (F.ev) for (const e of F.ev) { const k = e.type === 'nait' ? 'nait_' + e.o.s : e.type || e.b && 'sauve' || e.fait; this.vu[k] = (this.vu[k] || 0) + 1; } if (r.phases[0] && r.phases[0].bulle) this.vu.pousse = (this.vu.pousse || 0) + 1; this.journal.push([a, b]); this.affCoups = this.partie.coups; this.hudSale = true; this.sel = -1; if (a === b) { const v = this.V.get(this.partie.p[a] && this.partie.p[a].id); void v; } else this.sons.joue('glisse');
      this.jouer(r.phases, () => this._apres()); return true;
    }
    _retour(a, b) {
      const p = this.partie, A = p.p[a] && this.V.get(p.p[a].id), B = p.p[b] && this.V.get(p.p[b].id), dx = p.x(b) - p.x(a), dy = p.y(b) - p.y(a); if (!A) return; this.bloque = true; this.sons.joue('non');
      const s0 = Math.min(1, Math.abs(A.dx) + Math.abs(A.dy)), peut = B && p.echangeable(b), m = peut ? 1 : .3, d1 = 110 * Math.max(.1, m - s0);
      const met = u => { A.dx = dx * u; A.dy = dy * u; if (peut) { B.dx = -dx * u; B.dy = -dy * u; } };
      this.anime(0, d1, u => met(mix(s0, m, u)), E.out); this.anime(d1 + 20, 190, u => met(m * (1 - u)), E.io, () => { met(0); this.bloque = false; this._tampon(); });
    }
    /* de quoi reprendre la partie plus tard : la graine et les coups joués */
    etat() { return { id: this.niv.id, sous: this.niv.sous, defis: 5, diff: this.diff, graine: this.graine, essais: this.essais, etape: this.etape, parEtape: this.parEtape.slice(0, this.etape), portees: this.depart.portees, cadeau: this.depart.cadeau, grille: this.nomGrille, journal: this.journal, temps: this.partie.niveau.temps ? 1 : 0 }; }
    _apres() {
      const p = this.partie;
      if (p.gagne()) { this._reussi(); return; }
      if (this.max && p.coups >= this.max) { this.bloque = true; this.quand(380, () => { this.fin = { t: 'perdu', t0: this.t }; this.sons.joue('fin'); this.resultat(this.niv, 0, p.coups); this.annonce('Plus de coups. Tu peux recommencer avec un coup de plus.'); }); return; }
      this._tampon();
    }
    _tampon() { const q = this.tampon; this.tampon = null; if (!q || this.bloque) return; const o = this.partie.p[q.a]; if (o && o.id === q.id && this.t - q.t < 1600) this.coup(q.a, q.b); }
    cibles() { const c = this.et.cible && (this.et.cible[this.nomGrille] || this.et.cible.v); return c; }
    _reussi() {
      const N = this.niv, p = this.partie; this.bloque = true; this.parEtape[this.etape] = p.coups; const dern = this.etape === N.etapes.length - 1; this.sons.joue('gagne');
      if (!dern) { const c = this.cibles(); this.cadeau = this.reg.cadeau && p.coups <= c; this._dire(`${this.et.nom} finie${p.coups <= c ? ' · 3 étoiles' : ''}`.replace('Récif finie', 'Récif fini').replace('Fond finie', 'Fond fini'), 1); this.quand(1150, () => this._descendre()); return; }
      const reste = this.max ? this.max - p.coups : 0; this.reste = reste; const et = this.etoiles(); const vagues = this.max ? Math.min(6, reste) : [0, 0, 3, 6][et];
      const bravo = () => this._dire(this.max ? 'Niveau réussi !' : 'Expédition réussie !', 1); const parti = this.clownV && this.clownV.dehors ? this._clownPart() : Math.max(this._finForet(), this._fete(), this.sortieFin - this.t, 0); if (this.raie || parti || (this.objet && p.buts[0].k !== 'ancre')) this.quand(parti ? parti - 150 : 1900, bravo); else bravo(); this.bouquetOn = true; let attente = parti ? parti + 350 : 700;
      // l'ancre dégagée se montre en entier ; le jardin fleuri frémit
      if (this.raie) { attente = 2300; this.ancreT = this.t; this.sons.joue('libre'); this.quand(700, () => { this.sons.joue('descente'); this.peur = 1; }); }
      else if (this.objet) { attente = 2400; this.ancreT = this.t; this.sons.joue('libre'); this.quand(2210, () => { this.posee = true; this.decorSale = true; this.sons.joue('pouf'); if (p.buts[0].k !== 'ancre') this.rejoints.push({ nom: p.buts[0].k, i: 0 }); }); this.quand(500, () => { for (let q = 0; q < 3; q++) this._bulle(this.objet[0] - 1.5 + q, this.objet[1] - this.objet[2] * .6, 7, 1.6); }); }
      for (const v of this.V.values()) if (/^(cor\d|ver)/.test(v.k)) this.anime(200 + v.x * 70, 900, u => { v.rot = Math.sin(u * 13) * .09 * (1 - u); v.ey = 1 + Math.sin(u * Math.PI) * .1; }, E.lin, () => { v.rot = 0; v.ey = 1; });
      // une bulle par coup restant (2 à 6, choix de Naka, 26 déc.) : chaque spéciale née ici en envoie une au compteur ; ce qui manque part du bas du plateau
      this.quand(attente, () => { const F = p.bouquet(vagues, !!this.max), bl = this.bulles_(N, et, reste); this.bouquetVa = true; this.aVenir = this.max ? bl : 0; this.arrivees = this.enVol = 0; this.compte = new Set(); for (const f of F) if (f.t === 'efface' && !f.chaine) for (const e of f.ev) if (e.type === 'transforme') this.compte.add(e.o.id);
        this.vit = this.vit > 2 ? this.vit : this.max ? 1.4 : 1.25; const fini = () => { for (let q = 0; q < this.aVenir; q++) this.quand(q * 240, () => this._gagner(p.w / 2 - .5, p.h - 1.4)); const attend = () => { if (this.aVenir > 0 || this.enVol > 0) this.quand(50, attend); else { this.vit = 1; this.quand(this.arrivees ? 420 : 260, montre); } }; this.bloque = true; attend(); }; const montre = () => { this.bouquetOn = this.bouquetVa = false; this.bloque = true; this.fin = { t: 'gagne', t0: this.t, et: this.max ? Math.max(et, this.dejaEu(N)) : et, bulles: bl }; this.resultat(N, et, this.totalCoups(), bl); this.arrivees = 0; this.hudSale = true; this.sons.joue('etoiles'); this.annonce(this.max ? (this.diff > 1 ? 'Réussi en difficile.' : 'Niveau réussi.') + (bl ? ` ${bl} bulles gagnées.` : '') : `Réussi, ${this.fin.et} étoile${this.fin.et > 1 ? 's' : ''}.`); }; if (F.length) this.jouer(F, fini); else fini(); });
    }
    etoiles() { const N = this.niv; if (this.max) return this.diff; // 1 = normal (le fanion), 2 = difficile (la tortue), même après un essai de plus
      const tot = this.parEtape.reduce((a, b) => a + b, 0), c = N.etoiles[this.nomGrille] || N.etoiles.v; return tot <= c[0] ? 3 : tot <= c[1] ? 2 : 1; }
    totalCoups() { let s = 0; for (let i = 0; i < this.etape; i++) s += this.parEtape[i] || 0; return s + this.partie.coups; }
    _descendre() {
      const p = this.partie; this.portees = []; const S = [];
      p.p.forEach((o, i) => { if (o && o.t === 's') { this.portees.push({ s: o.s, d: o.d, x: p.x(i), y: p.y(i) }); S.push(o.id); } });
      for (const v of this.V.values()) if (!S.includes(v.id)) { const d = this.R() * 260, y0 = v.y; this.anime(d, 420, u => { v.y = y0 - u * u * 2.4; v.a = 1 - u; v.ex = v.ey = 1 - u * .3; }, E.lin, () => { if (this.R() < .4) this._bulle(v.x, v.y, 3); this.V.delete(v.id); }); }
      if (this.large) this.anime(150, 420, u => { this.hudA = 1 - u; });
      this.sons.joue('descente'); const H = this.H, e0 = this.etape, duree = 2700;
      this.anime(420, 900, u => { this.plat.y = -u * (H * 1.05); }, u => u * u);
      this.anime(300, duree, u => { if (e0 === 0) this.cam.z = u; else this.cam.y = u; this.decorSale = true; }, E.io, () => { });
      this.quand(420 + duree - 700, () => { this.etape++; this.plat.y = H; this._etapeArrive(); });
    }
    _etapeArrive() { const H = this.H; this._etape(); if (this.large) { this.hudA = 0; this.anime(200, 500, u => { this.hudA = u; }); } this.bloque = true; this.plat.y = H; this.anime(0, 900, u => { this.plat.y = H * (1 - u); }, E.out, () => { this.plat.y = 0; }); this._dire(`Étape ${this.etape + 1} · ${this.et.nom}`, 1); }

    // ---------- gestes. Coordonnées en pixels CSS.
    _case(x, y) { const X = Math.floor((x - this.bx) / this.c), Y = Math.floor((y - this.by) / this.c); return this.partie.a(X, Y); }
    appui(x, y) {
      if (!this.actif) return; this._ideeFin(); for (const z of this._zones()) if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) { this.zoneAppui = z; this.hudSale = true; if (z.curseur) { this.choix = -1; const X = z.x0 + z.l * z.curseur.lit(); z.dec = Math.abs(x - X) < z.r + 10 ? x - X : 0; this._tirer(z, x - z.dec); } return; }
      if (this.fin || this.pause) return; if (this.bouquetOn) { if (this.bouquetVa) this._passer(); else this.vit = 4; return; }
      const i = this._case(x, y); if (i < 0) { this.sel = -1; return; } const o = this.partie.p[i]; this.prise = { i, x, y, t: this.t, id: o && o.id, vif: !this.bloque, p: 0 };
      if (!this.bloque && o && !this.partie.echangeable(i)) { const v = this.V.get(o.id); if (v && o.t !== 'g') this.anime(0, 220, u => { v.rot = Math.sin(u * 14) * .07 * (1 - u); }); }
    }
    glisse(x, y) {
      { const z = this.zoneAppui; if (z && z.curseur) return this._tirer(z, x - z.dec); }
      const q = this.prise; if (!q) return; const dx = x - q.x, dy = y - q.y, ax = Math.abs(dx), ay = Math.abs(dy), c = this.c;
      if (!q.dir) { if (Math.max(ax, ay) < 5) return; q.dir = ax > ay ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; }
      else if (Math.max(ax, ay) > 5) { const n = ax > ay * 1.15 ? [Math.sign(dx), 0] : ay > ax * 1.15 ? [0, Math.sign(dy)] : q.dir; if (n[0] !== q.dir[0] || n[1] !== q.dir[1]) { this._lache(q); q.dir = n; } }
      const P = this.partie, X = P.x(q.i), Y = P.y(q.i), j = P.a(X + q.dir[0], Y + q.dir[1]), s = borne((q.dir[0] ? dx * q.dir[0] : dy * q.dir[1]) / c, 0, 1);
      if (!q.vif) { if (s > .34 && j >= 0) { this.tampon = { a: q.i, b: j, id: q.id, t: this.t }; this.prise = null; } return; }
      if (this.bloque) return; const A = q.id && this.V.get(q.id), oj = j >= 0 && P.p[j], B = oj && this.V.get(oj.id), ok = P.echangeable(q.i) && j >= 0 && P.echangeable(j); if (!A || !P.echangeable(q.i)) return;
      q.j = j; q.p = s; const k = ok ? s : s * .22; A.dx = q.dir[0] * k; A.dy = q.dir[1] * k; A.haut = true; if (ok) { B.dx = -A.dx; B.dy = -A.dy; }
      if (ok && s >= .56) { this.prise = null; A.haut = false; this.coup(q.i, j); }
    }
    _lache(q) { const P = this.partie, A = q.id && this.V.get(q.id), oj = q.j >= 0 && P.p[q.j], B = oj && this.V.get(oj.id); for (const v of [A, B]) if (v && (v.dx || v.dy)) { const x0 = v.dx, y0 = v.dy; this.anime(0, 130, u => { v.dx = x0 * (1 - u); v.dy = y0 * (1 - u); }, E.out, () => { v.haut = false; }); } }
    lache(x, y) {
      const z = this.zoneAppui; if (z && z.curseur) { this._finir(); this.zoneAppui = null; return; } if (z) { this.zoneAppui = null; this.hudSale = true; if (x >= z.x - 8 && x <= z.x + z.w + 8 && y >= z.y - 8 && y <= z.y + z.h + 8) { this.sons.joue('touche'); z.act(); } return; }
      const q = this.prise; this.prise = null; if (!q || !q.vif || this.bloque || this.fin || this.pause) return; const P = this.partie;
      if (q.dir) { const vite = q.p / Math.max(30, this.t - q.t) > .0014; if (q.j >= 0 && P.echangeable(q.i) && P.echangeable(q.j) && (q.p > .27 || (vite && q.p > .08))) this.coup(q.i, q.j); else this._lache(q); return; }
      this._toucher(q.i);
    }
    _toucher(i) {
      const P = this.partie; if (this.sel >= 0 && this.sel !== i && P.adjacentes(this.sel, i)) { const s = this.sel; this.sel = -1; this.coup(s, i); return; }
      if (this.sel === i) { this.sel = -1; if (P.p[i] && P.p[i].t === 's') this.coup(i, i); return; }
      this.sel = P.echangeable(i) ? i : -1; if (this.sel >= 0) { this.sons.joue('touche'); const v = this.V.get(P.p[i].id); if (v) this._tasse(v, .5); }
    }
    annule() { this._ideeFin(); if (this.prise) this._lache(this.prise); this.prise = null; this._finir(); this.zoneAppui = null; }
    /* Paramètres au clavier : haut et bas pour choisir, gauche et droite pour régler, Espace pour revenir */
    _auClavier(a) { const Z = this._zones(), n = Z.length; if (a === 'haut' || a === 'bas') { this.choix = this.choix < 0 ? 0 : (this.choix + (a === 'bas' ? 1 : n - 1)) % n; return; } if (a === 'ok') { Z[n - 1].act(); return; } const z = Z[Math.max(0, this.choix)]; this.choix = Math.max(0, this.choix); if (z.curseur && (a === 'gauche' || a === 'droite')) { const v = borne(Math.round(z.curseur.lit() * 10 + (a === 'droite' ? 1 : -1)) / 10, 0, 1); z.curseur.met(v); z.curseur.fin(v); } }
    /* clavier : flèches pour le curseur, Espace pour prendre, puis une flèche pour échanger */
    action(a) {
      if (!this.actif) return; this._ideeFin(); if (a === 'pause') { if (this.pause && this.params) { this._finir(); this.zoneAppui = null; this.params = false; } else if (!this.fin) this.pause = !this.pause; return; } if (this.pause && this.params) return this._auClavier(a); if (this.fin || this.pause) { if (a === 'ok') { const z = this._zones()[0]; if (z) z.act(); } return; } if (this.bouquetOn) { if (a === 'ok') { if (this.bouquetVa) this._passer(); else this.vit = 4; } return; }
      const P = this.partie, D4 = { gauche: [-1, 0], droite: [1, 0], haut: [0, -1], bas: [0, 1] }[a];
      if (this.curseur < 0) { this.curseur = P.on.indexOf(true); return; }
      if (a === 'ok') { this._toucher(this.curseur); return; } if (!D4) return;
      if (this.sel === this.curseur && this.sel >= 0) { const j = P.a(P.x(this.sel) + D4[0], P.y(this.sel) + D4[1]); if (j >= 0) { const s = this.sel; this.sel = -1; if (!this.bloque && this.coup(s, j)) this.curseur = j; } return; }
      let x = P.x(this.curseur), y = P.y(this.curseur); for (let k = 0; k < 14; k++) { x += D4[0]; y += D4[1]; if (x < 0 || y < 0 || x >= P.w || y >= P.h) return; const j = P.a(x, y); if (j >= 0) { this.curseur = j; return; } }
    }

    // ---------- mise en page
    taille(W, H, dpr, marges) {
      this.W = W; this.H = H; this.dpr = Math.min(3, dpr || 1); this.sur = Object.assign({ h: 0, b: 0 }, marges || {});
      const T = this.toiles, dj = this.dpr, dd = Math.min(2, this.dpr), dv = Math.min(1.5, this.dpr); for (const [c, k] of [[T.jeu, dj], [T.decor, dd], [T.vie, dv]]) { c.width = Math.round(W * k); c.height = Math.round(H * k); }
      this.dd = dd; this.dv = dv; this.decorSale = true; if (!this.partie) return;
      // écran tourné avant le premier coup : on prend la grille faite pour ce sens-là
      if (this.actif && !this.partie.coups && !this.fin && !this.plat.y && this.et && this.grille()[0] !== this.nomGrille) { this.portees = this.depart.portees; this.cadeau = this.depart.cadeau; this._etape(); } else this.mettre();
    }
    mettre() {
      const p = this.partie, W = this.W, H = this.H, large = W > H, exp = this.niv.mode === 'expe', m = 16; this.large = large; this.exp = exp; const sh = this.sur.h, sb = this.sur.b;
      let c; if (large) {
        const pw = borne(W * .27, 226, 300); c = Math.min((H - sh - sb - 2 * m - 20) / p.h, (W - pw - (exp ? 54 : 70) - 2 * m) / p.w, 74); const lb = c * p.w, ec = exp ? 34 : Math.max(34, 2 * borne(c * .46, 20, 30) + 4), tot = lb + ec + pw; const x0 = Math.max(18 + m, (W - tot) / 2); this.bx = x0; this.by = sh + (H - sh - sb - c * p.h) / 2 - 2; this.pan = { x: x0 + lb + ec, y: 0, w: pw, h: 0 };
      } else {
        const ht = sh + (exp ? 104 : 160), hb = sb + (exp ? 92 : 12); c = Math.min((W - 2 * m - (exp ? 0 : 4)) / p.w, (H - ht - hb - 2 * m) / p.h, 76); this.bx = (W - c * p.w) / 2; const libre = H - ht - hb - c * p.h - 2 * m; this.by = ht + m + (exp ? Math.min(22, Math.max(0, libre * .3)) : Math.min(40, Math.max(0, libre * .18))); this.yHaut = sh + 46; this.wHaut = Math.min(W - 16, 560); this.xHaut = (W - this.wHaut) / 2; this.yBas = this.by + c * p.h + m + (exp ? 10 : 20) + Math.min(16, Math.max(0, libre * .2));
      }
      this.c = c = Math.floor(c * this.dpr) / this.dpr; if (!large) this.bx = (W - c * p.w) / 2;
      // l'atlas à la bonne taille : chaque pièce est ensuite copiée sans être agrandie
      const k = c * this.dpr / ATLAS.case, src = this.img.pieces; this.ka = k; if (this._ka !== k) { this._ka = k; const f = this.creer(Math.ceil(src.width * k), Math.ceil(src.height * k)), g = f.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, src.width * k, src.height * k); this.feuille = f; }
      this.platImg = this._plateau(); this.platAvant = null;
      if (!this.bulleImg) { const b = this.creer(64, 64), q = b.getContext('2d'), z = q.createRadialGradient(26, 24, 4, 32, 32, 28); z.addColorStop(0, 'rgba(255,255,255,.05)'); z.addColorStop(.75, 'rgba(230,250,255,.16)'); z.addColorStop(1, 'rgba(240,253,255,.75)'); q.fillStyle = z; q.beginPath(); q.arc(32, 32, 28, 0, 7); q.fill(); q.lineWidth = 2; q.strokeStyle = 'rgba(255,255,255,.75)'; q.stroke(); q.beginPath(); q.ellipse(23, 21, 7, 4.5, -.7, 0, 7); q.fillStyle = 'rgba(255,255,255,.95)'; q.fill(); this.bulleImg = b; }
      this._blocs();
    }
    _icone(b) { const R = { ver: 'verc1', clown: 'clown', eponge: 'eponge1', pas: 'coquille', encre: 'encre', bulle: 'bulle', roche: 'roche0', guirlande: 'gousse1', tige: 'tete0', dragon: 'dragon1', rideau: 'rideau', pelote: 'pelote', loutre: 'loutre', voeu: this.voeuV || 'vieux1', ombre: 'icombre', geante: 'lum1', bebe: b.k ? '' : this.niv.bebe }[b.t]; if (R) return R; if (b.k === 'raie') return 'icraie'; return b.k === 'bouteille' || b.t === 'objet' || b.t === 'sable' ? b.k || b.t : b.t === 'corail' ? 'cor02' : b.t === 'piece' ? b.k : b.t === 'nacre' ? 'icnacre' : b.t === 'huitre' ? 'huitre1' : b.t === 'verrou' ? { g: 'glace', w: 'algue', f: 'filet' }[b.k] : b.t === 'hippo' ? 'f_hippom' : this.niv.lecon ? (this.niv.lecon === 'caneton' ? 'caneton' : 'tortue') : (this._bebeIcone = this._bebeIcone || {}, this.partie.p.find(o => o && o.t === 'b') ? (this._bebeIcone[this.etape + '/' + this.niv.titre] = this.partie.p.find(o => o && o.t === 'b').b) : this._bebeIcone[this.etape + '/' + this.niv.titre] || 'tortue'); }
    atlas(g, nom, X, Y, w, a) { if (nom === 'rideau') { g.save(); g.globalAlpha = a == null ? 1 : a; g.translate(X - w / 2, Y - w / 2); if (this.niv.voile) this._icVoile(g, w); else this._algues(g, w, w * .96, w * .5, 3); g.restore(); return; } nom = this._mue(nom); const r = ATLAS.d[nom], cote = nom.startsWith('f_') ? Math.max(r[2], r[3]) * .86 : ATLAS.case * (nom === 'hippo' ? 2 : nom.startsWith('eponge') ? 2.15 : nom.startsWith('vieux') || r[2] > 600 ? 3.1 : r[2] > 400 ? 2.2 : 1.02), k = w / cote; g.globalAlpha = a == null ? 1 : a; g.drawImage(this.img.pieces, r[0], r[1], r[2], r[3], X - r[2] * k / 2, Y - r[3] * k / 2, r[2] * k, r[3] * k); g.globalAlpha = 1; }
    get habit() { return MAREE; }
    get peau() { return MASQUE; }
    /* ce qui reste de coups, de 0 à 1 : l'aiguille y va lentement (_jeu) */
    get plein_() { return this.max ? borne((this.max - this.affCoups) / this.max, 0, 1) : 1; }
    _blocs() {
      const p = this.partie, N = this.niv, W = this.W, B = this.blocs = [], sh = this.sur.h, n = p.buts.length; this.hudBut = p.buts.map(() => ({ x: 0, y: 0, t: -1e9 })); this.boutons = []; this.reserve = []; this.hudSale = true;
      const bloc = (x, y, w, h, f) => { const c = this.creer(Math.ceil(w * this.dpr), Math.ceil(h * this.dpr)); B.push({ x, y, w, h, c, f }); };
      const sous = N.sous + (this.diff > 1 ? ' · ' + DIFF[this.diff - 1] : ''), bt = (x, y, r, quoi, act) => this.boutons.push({ x: x - r - 4, y: y - r - 4, w: 2 * r + 8, h: 2 * r + 8, act, quoi, cx: x, cy: y, r }), X_ = this.peau, T_ = X_.hud;
      // un seul bouton en haut à gauche : il ouvre la pause (reprendre, recommencer, les niveaux). À droite, le compteur de bulles.
      const bp = (x, y) => this.boutons.push({ x: x - 5, y: y - 3, w: 56, h: 50, act: pause, quoi: 'pause', tx: x, ty: y, tw: 46, th: 42 }), nb = this.total() + 6, lc = this.exp ? 0 : O.largeurCompteur(this.toiles.jeu.getContext('2d'), nb), chip = (g, x, y, ox, oy) => { this.posBulles = [ox + x + 20, oy + y + 21]; const k = 1 + borne(1 - (this.t - (this.sautB || -1e9)) / 260, 0, 1) * .12, a = x + lc / 2, b = y + 21; g.save(); g.translate(a, b); g.scale(k, k); g.translate(-a, -b); O.compteur(g, x, y, lc, 42, this.total() + (this.arrivees || 0)); g.restore(); };
      // la bonbonne a sa propre image : seule elle est redessinée quand l'aiguille bouge
      const cadran = (X, Y, Z) => { const [a, b, l, h] = Z.anim; bloc(X + a, Y + b, l, h, g => { const t = this.aig == null ? this.plein_ : this.aig; g.save(); g.translate(-a, -b); Z.bouge(g, t, Math.max(0, this.max - this.affCoups), Math.max(0, t - this.plein_) * this.max); g.restore(); }); B[B.length - 1].aig = true; };
      const quitter = () => { this.actif = false; this.sortir(); }, pause = () => { this.pause = true; };
      const objets = (g, x, y, w, h, encre, colonne) => { // les objectifs, côte à côte ou l'un sous l'autre
        p.buts.forEach((b, i) => {
          const hip = b.t === 'hippo' || b.t === 'eponge', ep = b.t === 'eponge', r = ep ? (this.aff[i] > 0 ? Math.max(1, [...this.V.values()].filter(v => v.o.g === 'eponge').length) : 0) : hip ? (this.aff[i] > 0 ? Math.max(1, this.affM) : 0) : this._vus(b, i), fini = r <= 0, X = colonne ? x : x + w / n * i, Y = colonne ? y + i * h : y, L = colonne ? w : w / n, ic = colonne ? 36 : n > 2 ? 28 : 31, bump = 1 + Math.max(0, 1 - (this.t - this.hudBut[i].t) / 220) * (this.hudBut[i].doux ? .08 : .22);
          const px = colonne ? X + ic / 2 : X + 8 + ic / 2, py = colonne ? Y + ic / 2 + 2 : Y + ic / 2; if (b.t === 'bulle' || ((b.t === 'encre' || b.t === 'objet') && X_.sombre)) { const en = b.t !== 'bulle'; g.save(); g.globalAlpha = fini ? .55 : 1; g.fillStyle = en ? '#a9e2ea' : '#2f8a9d'; g.beginPath(); g.arc(px, py, ic * bump * (en ? .54 : .45), 0, 7); g.fill(); g.restore(); } this.atlas(g, this._icone(b), px, py, ic * bump, fini ? .55 : 1); this.hudBut[i].x = this._ox + px; this.hudBut[i].y = this._oy + py; const c = encre ? '#4a3015' : T_.num;
          if (fini) D.coche(g, px + ic / 2 + 18, py + 1, 21, encre ? '#b8432a' : T_.coche, 3.2); else D.texte(g, String(r), px + ic / 2 + 7, py + 8, D.police(700, 22, 'F', !encre && T_.ital), c);
          const mot = !r && (N.fini || FIN[b.t]) ? N.fini || FIN[b.t] : !ep && hip ? (r > 1 ? 'mailles à défaire' : 'maille à défaire') : b.k === 'bouteille' ? (r ? DESCEND[r > 1 ? 1 : 0] : b.n > 1 ? 'arrivées au sable' : 'arrivée au sable') : b.t === 'corail' && !(r && N.mots) ? (r ? 'à faire pousser' : 'jardin fleuri') : b.t === 'objet' && !r ? (b.k === 'longuevue' ? 'longue-vue' : b.k) + (b.k === 'gouvernail' ? ' dégagé' : ' dégagée') : this._mot(b, r || b.n), xn = px + ic / 2 + (fini ? 34 : 14 + g.measureText(String(r)).width); if (colonne) D.texte(g, mot, X + L, py + 6, D.police(700, 14, 'N'), encre ? '#7a5a34' : T_.mot, 'right'); else if ((!encre || n < 2) && X + L - 8 - xn > 36) D.texte(g, mot, X + L - 8, py + 6, D.police(800, n < 2 ? 14 : 11.5, 'N'), encre ? '#7a5a34' : T_.mot, 'right', X + L - 8 - xn);
          const va = !r ? 1 : hip ? 1 - (ep ? this.affM : r) / (this.affM0 || 6) : b.k === 'bouteille' && !p.niveau.suite ? 1 - this.affB / (this.affB0 || 1) : 1 - this.aff[i] / b.n, bx = colonne ? X : X + 8, byy = colonne ? Y + 45 : Y + (encre ? 38 : 35), bl = colonne ? L : L - 16; if (encre) D.barre(g, bx, byy, bl, va, fini, encre); else X_.barre(g, bx, byy, bl, va, fini); if (p.niveau.temps && !fini) for (let q = 0; q < p.niveau.temps.length - 1; q++) { const s = p.seuil(q) / b.n, ok = va >= s - 1e-6; g.beginPath(); g.arc(bx + bl * s, byy + 3.5, 5.6, 0, 7); g.fillStyle = ok ? '#ffd977' : '#dff3f2'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = ok ? '#a8742a' : '#20697f'; g.stroke(); } // les repères des temps
        });
      };
      const carte = (g, x, y, w) => { // Surface, Récif, Fond
        const S = N.etapes.map(e => e.nom), m = S.length; g.save(); g.translate(x, y); const pt = [[3, 4], [w * .17, 2], [w * .33, 5], [w * .5, 2], [w * .67, 5], [w * .83, 2], [w - 3, 4], [w - 2, 37], [w * .83, 39], [w * .67, 36.5], [w * .5, 39], [w * .33, 36.5], [w * .17, 39], [2, 37]]; g.beginPath(); pt.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.fillStyle = '#f2e0b4'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#8a5632'; g.stroke();
        const X = i => 24 + (w - 48) * i / (m - 1); for (let i = 0; i < m - 1; i++) { g.beginPath(); g.setLineDash(i < this.etape ? [] : [4, 4]); g.moveTo(X(i) + 13, 13); g.lineTo(X(i + 1) - 13, 13); g.lineWidth = 2.2; g.strokeStyle = '#b8432a'; g.stroke(); } g.setLineDash([]);
        S.forEach((s, i) => { const a = X(i); if (i < this.etape) { g.beginPath(); g.arc(a, 13, 8.5, 0, 7); g.fillStyle = '#4fa85e'; g.fill(); D.coche(g, a, 13, 10, '#f6f0d8', 2); } else if (i === this.etape) { g.beginPath(); g.arc(a, 13, 11, 0, 7); g.fillStyle = '#fff8e6'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = '#e8735a'; g.stroke(); g.fillStyle = '#8a5632'; g.beginPath(); g.moveTo(a - 7, 14); g.lineTo(a + 7, 14); g.lineTo(a + 4, 18); g.lineTo(a - 4, 18); g.closePath(); g.fill(); g.fillStyle = '#e8735a'; g.beginPath(); g.moveTo(a + 1, 5); g.lineTo(a + 7, 12); g.lineTo(a + 1, 12); g.closePath(); g.fill(); } else { g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = '#b8432a'; g.beginPath(); g.moveTo(a - 5, 8); g.lineTo(a + 5, 18); g.moveTo(a + 5, 8); g.lineTo(a - 5, 18); g.stroke(); } D.texte(g, s, i === 0 ? a - 12 : i === m - 1 ? a + 12 : a, 33.5, D.police(700, 11, 'F'), i === this.etape ? '#b8432a' : '#4a3015', i === 0 ? 'left' : i === m - 1 ? 'right' : 'center'); }); g.restore();
      };
      const titreBois = (g, x, y, w) => { D.bois(g, x, y, w, 44, 12); D.clou(g, x + 13, y + 22, 3.6); D.clou(g, x + w - 13, y + 22, 3.6); D.texte(g, N.sous, x + w / 2, y + 17, D.police(800, 11, 'N'), '#f6d68e', 'center', w - 44); D.texte(g, N.titre, x + w / 2, y + 34.5, D.police(700, 16, 'F'), '#fbe7b8', 'center', w - 44); };
      const moves = () => { const t = this.totalCoups(); return t; }, ligneEt = () => { const c = N.etoiles && (N.etoiles[this.nomGrille] || N.etoiles.v); if (!c) return ''; const t = moves(); return t <= c[0] ? `3 ★ jusqu’à ${c[0]}` : t <= c[1] ? `2 ★ jusqu’à ${c[1]}` : '1 ★, prends ton temps'; };
      if (!this.large) {
        const y0 = sh + 8; this.reserve.push([0, 0, W, y0 + 50]); if (!this.exp) this.reserve.push([this.xHaut, this.yHaut + 14, this.wHaut, 93]); if (this.exp) { bt(34, y0 + 24, 21, 'retour', quitter); bt(W - 34, y0 + 24, 21, 'pause', pause); } else bp(14, y0 + 2);
        if (this.exp) {
          bloc(0, 0, W, y0 + 96, g => { titreBois(g, 64, y0 + 2, W - 128); if (N.etapes.length > 1) carte(g, 14, y0 + 56, W - 28); });
          const h = 74, y = this.yBas; bloc(8, y - 4, W - 16, h + 12, g => { const w = W - 16; D.parchemin(g, 4, 4, w - 8, h, 3); D.clou(g, 16, 15, 4.4); D.clou(g, w - 16, 15, 4.4); this._ox = 8; this._oy = y - 4; const cw = 104; objets(g, 16, 17, w - cw - 34, 0, true); g.setLineDash([4, 3]); g.lineWidth = 1.5; g.strokeStyle = 'rgba(74,48,21,.45)'; g.beginPath(); g.moveTo(w - cw - 14, 16); g.lineTo(w - cw - 14, h - 8); g.stroke(); g.setLineDash([]); const cx = w - cw / 2 - 10, t = String(moves()); g.font = D.police(700, 25, 'F'); const lt = g.measureText(t).width; const mot = moves() > 1 ? 'coups' : 'coup'; g.font = D.police(800, 13, 'N'); const lm = g.measureText(mot).width, d = cx - (lt + 5 + lm) / 2; D.texte(g, t, d, 44, D.police(700, 25, 'F'), '#4a3015'); D.texte(g, mot, d + lt + 5, 44, D.police(800, 13, 'N'), '#4a3015'); D.texteEtoile(g, ligneEt(), cx, 63, D.police(800, 12, 'N'), '#9a4e1a', 'center', cw - 4); });
        } else {
          bloc(0, 0, W, y0 + 52, g => { const lm = W - 2 * Math.max(70, lc + 24); D.contour(g, N.titre, W / 2, y0 + 22, D.police(700, 23, 'F'), lm, 5); D.contour(g, sous, W / 2, y0 + 42, D.police(800, 14.5, 'N'), lm, 4); chip(g, W - 14 - lc, y0 + 2, 0, 0); });
          // le but et les coups qui restent, juste sous le nom du niveau
          const y = this.yHaut, w = this.wHaut, Z = X_.mise(w, false); bloc(this.xHaut, y, w, 114, g => { Z.fond(g); this._ox = this.xHaut; this._oy = y; objets(g, ...Z.obj, 0, false); }); cadran(this.xHaut, y, Z);
        }
      } else {
        const P = this.pan, w = P.w, multi = this.exp && N.etapes.length > 1; const hh = this.exp ? (multi ? 168 : 124) + n * 60 + 70 : 104 + n * 60 + 140; P.h = Math.min(hh, this.H - 12); P.y = N.fond === 'grotte' && !this.etape && !N.vue ? 12 : Math.max(6, (this.H - P.h) / 2); // à la Surface, l'entrée de la grotte reste visible sous le parchemin
        const r = 20; if (!this.exp) P.y = Math.max(6, Math.min(P.y, this.H - this.sur.b - P.h - 132)); this.reserve.push([P.x, P.y, w, P.h]); const Z = this.exp ? null : X_.mise(w, true, P.h);
        if (this.exp) { bt(P.x + 24, P.y + 24, r, 'retour', quitter); bt(P.x + w - 24, P.y + 24, r, 'pause', pause); } else bp(P.x + 2, P.y + 2);
        if (this.exp) bloc(P.x - 6, P.y - 4, w + 12, P.h + 10, g => { titreBois(g, 56, 6, w - 100); let y = 62; if (multi) { carte(g, 6, y, w); y += 46; } const h = P.h - y - 6; D.parchemin(g, 4, y, w + 4, h, 8); D.clou(g, 18, y + 12, 4.4); D.clou(g, w - 6, y + 12, 4.4); this._ox = P.x - 6; this._oy = P.y - 4; objets(g, 24, y + 20, w - 36, 60, true, true); const yb = y + 24 + n * 60; g.setLineDash([4, 3]); g.lineWidth = 1.5; g.strokeStyle = 'rgba(74,48,21,.45)'; g.beginPath(); g.moveTo(22, yb); g.lineTo(w - 10, yb); g.stroke(); g.setLineDash([]); const lt = D.texte(g, String(moves()), 24, yb + 33, D.police(700, 30, 'F'), '#4a3015'); D.texte(g, moves() > 1 ? 'coups' : 'coup', 31 + lt, yb + 33, D.police(800, 15, 'N'), '#4a3015'); D.texteEtoile(g, ligneEt(), 24, yb + 53, D.police(800, 13.5, 'N'), '#9a4e1a', 'left', w - 40); });
        else bloc(P.x - 6, P.y - 4, w + 12, P.h + 10, g => { D.contour(g, N.titre, 6 + (56 + w - lc - 8) / 2, 34, D.police(700, 23, 'F'), w - lc - 70, 5); D.contour(g, sous, 6 + w / 2, 68, D.police(800, 15, 'N'), w - 8, 4); chip(g, 6 + w - lc - 2, 6, P.x - 6, P.y - 4); Z.fond(g); this._ox = P.x - 6; this._oy = P.y - 4; objets(g, ...Z.obj, 60, false, true); }); if (Z) cadran(P.x - 6, P.y - 4, Z);
      }
    }

    // ---------- dessin
    /* un dessin de l'atlas, en cases */
    /* un niveau peut redessiner un objet du moteur : « dessins » dans monde.js (l'anémone devient un tonneau…) */
    _mue(nom) { const d = this.niv && this.niv.dessins; return d && d[nom] || nom; }
    sprite(g, nom, X, Y, ex, ey, rot, a) {
      if (a <= 0 || !ex || !ey) return; const r = ATLAS.d[this._mue(nom)], k = this.ka, c = this.c, w = r[2] * k, h = r[3] * k, u = 1 / this.dpr; if (a !== 1) g.globalAlpha = a < 0 ? 0 : a;
      if (ex === 1 && ey === 1 && !rot) g.drawImage(this.feuille, r[0] * k, r[1] * k, w, h, (X + .5) * c - w * u / 2, (Y + .5) * c - h * u / 2, w * u, h * u);
      else { g.save(); g.translate((X + .5) * c, (Y + .5) * c); if (rot) g.rotate(rot); g.scale(ex, ey); g.drawImage(this.feuille, r[0] * k, r[1] * k, w, h, -w * u / 2, -h * u / 2, w * u, h * u); g.restore(); }
      if (a !== 1) g.globalAlpha = 1;
    }
    /* Une pièce qui passe sous un trou, ou qui entre par le haut, glisse sous le bord du cadre : on ne la voit jamais hors des cases.
       _fenetre dit où elle dépasse : null = entière dans les cases, -1 = cachée, sinon la case où l'on en voit un bout. */
    _fenetre(v) { const p = this.partie, x = Math.round(v.x), A = p.a(x, Math.floor(v.y + .001)), B = p.a(x, Math.ceil(v.y - .001)); return A >= 0 && B >= 0 ? null : A >= 0 ? A : B; }
    _coupee(g, v) {
      const j = this._fenetre(v); if (j === null) return this._piece(g, v); if (j < 0) return; const p = this.partie, c = this.c, x = p.x(j), y = p.y(j), h = p.a(x, y - 1) >= 0 ? c : 4, b = p.a(x, y + 1) >= 0 ? c : 4;
      g.save(); g.beginPath(); g.rect(x * c - 6, y * c - h, c + 12, c + h + b); g.clip(); this._piece(g, v); g.restore();
    }
    _piece(g, v) {
      if (v.k === 'sable' || v.k === 'rideau' || v.k === 'tige' || this.partis.has(v.id)) return;
      if (v.o.t === 'm') return this._boule(g, v); if (v.o.g === 'crabe') return this._vieux(g, v); if (v.o.g === 'geante') return this._geante(g, v); // le sable est dessiné d'un seul tenant, sous les pièces
      if (v.o.o === 'corail') { const ph = v.id * 1.3, s = !this.reg.calme && v.k[4] === '2' ? Math.sin(this.t / 760 + ph) * .022 : 0; this.sprite(g, v.k, v.x, v.y - .05 + (1 - v.ey) * .42, v.ex * 1.08, v.ey * 1.08, v.rot + s, v.a); return; }
      if (v.o.t === 'o' && RECIF[v.o.o]) return this._recif(g, v);
      const o = v.o, vivant = !this.reg.calme && (o.t === 's' || o.t === 'b'), ph = v.id * 1.7; let X = v.x + v.dx, Y = v.y + v.dy - (v.saut || 0), ex = v.ex, ey = v.ey, r = v.rot; if (v.haut) { ex *= 1.07; ey *= 1.07; }
      if (vivant && !this.bloque) { const s = Math.sin(this.t / 620 + ph); ey *= 1 + s * .022; ex *= 1 - s * .016; if (o.t === 's') Y += Math.sin(this.t / 800 + ph) * .022; else if (o.b === 'manchot') X += Math.sin(this.t / 45) * .006 * (Math.sin(this.t / 900 + ph) > .5 ? 1 : 0); else if (o.b === 'caneton') r += Math.sin(this.t / 700 + ph) * .04; else if (o.b === 'phoque') Y += Math.sin(this.t / 700 + ph) * .02; else if (o.b === 'crabe') r += Math.sin(this.t / 500 + ph) * .03; }
      if (v.tasse) Y += v.tasse * .42; if (o.b === 'crabe') ex *= v.sens || o.sens || 1; // sa grosse pince montre où il va
      if (o.g === 'eponge') { const n = v.mailles == null ? o.n : v.mailles, s = .86 + .14 * (1 - n / o.max), b = this.reg.calme ? 0 : Math.sin(this.t / 800 + ph) * .012; if (v.mailles == null && n <= 3) v.k = 'eponge1'; this.sprite(g, this._eponge(o.i) + v.k.slice(-1), X + .5, Y + .5 + (1 - s) * .85, ex * s * (1 + b), ey * s * (1 - b), r, v.a); if (n > 0) { const c = this.c, x = (X + 1.76) * c, y = (Y + 1.76) * c, R = c * .25; g.globalAlpha = v.a; g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = '#4e2c90'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#efe0ff'; g.stroke(); D.texte(g, String(n), x, y + R * .42, D.police(800, R * 1.15, 'N'), '#fff', 'center'); g.globalAlpha = 1; } return; }
      if (o.g === 'narval') { const b = this.reg.calme ? 0 : Math.sin(this.t / 760 + ph); this.sprite(g, 'narval', X + .5, Y + .52 + b * .035, ex * (v.sens || 1) * .97, ey * .97, r + b * .02, v.a); return; }
      if (o.t === 'g') { this.sprite(g, 'hippo', X + .5, Y + .5 + (this.reg.calme ? 0 : Math.sin(this.t / 900) * .03), ex * .92, ey * .92, r, v.a); const n = v.mailles == null ? o.n : v.mailles; if (n > 0) { this.sprite(g, 'maille', X + .5, Y + .5, ex, ey, r, v.a * mix(.55, 1, n / o.max)); const c = this.c, x = (X + 1.72) * c, y = (Y + 1.74) * c, R = c * .27; g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = '#7a4a28'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fbe7b8'; g.stroke(); D.texte(g, String(n), x, y + R * .42, D.police(800, R * 1.15, 'N'), '#fff6dc', 'center'); } return; }
      this.sprite(g, v.k, X, Y, ex, ey, r, v.a);
    }
    /* les habitants du récif, chacun avec sa petite vie au repos */
    _recif(g, v) {
      const q = v.o.o, vif = !this.reg.calme, ph = v.id * 1.9, X = v.x + v.dx, Y = v.y + v.dy - (v.saut || 0), t = this.t; if (q === 'encre') return;
      if (q === 'petits') { BANC.forEach(([x, y, k, s], i) => { const a = vif ? t / 700 + ph + i * 1.7 : 0, m = v.id * 7 + i * 5, w = (v.id * 3 + v.id % 7) % 2 ? -s : s; x += ((m % 11) / 11 - .5) * .13; y += ((m * 3 % 13) / 13 - .5) * .13; this.sprite(g, 'mini' + (k + (v.id >> 1)) % 2, X + x * (w < 0 ? -1 : 1) + Math.sin(a) * .045 * v.ex, Y + y + Math.cos(a * 1.3) * .03, w * v.ex, v.ey, Math.sin(a) * .06, v.a); }); return; }
      if (q === 'anemone') { const C = this.clownV, r = v.rot + (vif ? Math.sin(t / 950 + ph) * .03 : 0), pied = (1 - v.ey) * .42; this.sprite(g, 'anem', X, Y - .03 + pied, v.ex * 1.04, v.ey * 1.04, r, v.a); if (C && C.id === v.id && C.a) this.sprite(g, 'clown', X + (vif ? Math.sin(t / 800) * .05 : 0), Y - (this.niv.dessins ? .22 : .13) + (vif ? Math.sin(t / 520) * .035 : 0), C.sens * .84 * v.ex, .84 * v.ey, vif ? Math.sin(t / 640) * .07 : 0, 1); this.sprite(g, this._var('anemav', v.id), X, Y - .03 + pied, v.ex * 1.04, v.ey * 1.04, r * .6, v.a); return; }
      let ex = v.ex * 1.04, ey = v.ey * 1.04, r = v.rot, x = X, y = Y; const s = vif ? Math.sin(t / 720 + ph) : 0;
      if (q === 'ver') { if (v.k[4] === '1' && v.o.n > 0) { ex *= .74; ey *= .6; } /* à moitié sorti */ y += (1 - ey) * .42 - .03; if (v.k[4] === '1') r += s * .025; } else if (q === 'bulle') { ex = v.ex * (1 + s * .02); ey = v.ey * (1 - s * .02); y += s * .015; } else if (q === 'perroquet') { const d = v.sens || (v.x < this.partie.w / 2 ? 1 : -1); ex *= d; y += s * .035; r += s * .035 * d; } else if (q === 'ermite') { ex *= v.sens || v.o.sens || 1; ey *= 1 + s * .02; if (v.k === 'ermite') r += Math.sin(t / 430 + ph) * .02 * (vif ? 1 : 0); } else if (q === 'loutre') { ex *= v.sens || 1; y += s * .02; r += s * .02; } else if (q === 'lampe') { ex *= v.sens || 1; y += s * .03; r += s * .03; } else if (q === 'amie') { y += s * .025; r += s * .03; } else if (q === 'dragon') { ex *= v.sens || 1; r += (vif ? Math.sin(t / 900) * .07 : 0); } else if (q === 'gousse') { ex *= .94; ey *= .94; if (v.o.bout && vif) { const k = 1 + Math.max(0, Math.sin(t / 640 + ph)) * .05; ex *= k; ey *= k; } } else if (q === 'coquille') { const e = this.partie.p.find(o => o && o.o === 'ermite' && o.id === v.o.a); ex *= e && e.sens < 0 ? -1 : 1; if (vif) { const k = 1 + Math.max(0, Math.sin(t / 900)) * .035; ex *= k; ey *= k; } }
      this.sprite(g, v.k, x, y, ex, ey, r, v.a);
    }
    /* L'indice (demande de Naka, 27 déc. : « si au bout de 8 secondes rien est joué, tu peux montrer genre un coup qui serait faisable »).
       Plateau au repos depuis REPOS : les deux pièces à échanger se penchent l'une vers l'autre, le reste de l'alignement bouge un peu, puis une pause.
       Un coup qui aide le but s'il y en a un, sinon n'importe lequel ; jamais présenté comme le meilleur, gardé tant que rien n'est joué. Mode calme : une lueur douce, sans mouvement.
       occupe() (donné par la page) : vrai pendant une leçon de Zeni ou sous une fenêtre. */
    _idee(dt) {
      const q = this.idee; if (!this.actif || this.bloque || this.fin || this.pause || this.prise || this.zoneAppui || this.bouquetOn || (this.occupe && this.occupe()) || (q && q.n !== this.partie.coups)) { this._ideeFin(); return; }
      this.repos = (this.repos || 0) + dt; if (this.repos < REPOS - 1200) return;
      // le coup se cherche un peu par image, avant l'heure : aucune image n'attend
      if (!q) { const p = this.partie, L = p.coupsPossibles(), R = D.alea(this.graine + p.coups * 31), n = L.map(m => [R(), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]); this.idee = { n: p.coups, L: n.filter(([a, b]) => a !== b && p.p[a].t !== 's' && p.p[b].t !== 's'), S: n, k: 0, m: null, t: 0, age: 0 }; return; }
      if (!q.m) { const m = q.L[q.k++]; if (m && !this._aide(m)) return; q.m = m || q.L[0] || q.S[0]; if (!q.m) return; q.g = this._famille(q.m); }
      if (this.repos < REPOS) return; q.t += dt; const u = q.t % CYCLE / 1400; this.ideeOn = u < 1; const o = i => { const o = this.partie.p[i]; return o && this.V.get(o.id); };
      if (this.reg.calme) return; const [a, b] = q.m, A = o(a), B = o(b); if (!A || !B) return; const f = u < 1 ? Math.sin(u * Math.PI) ** 2 : 0, v = u < 1 ? Math.sin(u * Math.PI * 4) * Math.sin(u * Math.PI) : 0;
      if (a === b) { A.ex = A.ey = 1 + f * .09; q.v = [A]; return; }
      const dx = this.partie.x(b) - this.partie.x(a), dy = this.partie.y(b) - this.partie.y(a), l = f * .17; A.dx = dx * l; A.dy = dy * l; B.dx = -dx * l; B.dy = -dy * l; q.v = [A, B]; for (const i of q.g) { const w = o(i); if (w && w !== A && w !== B) { w.rot = v * .085; w.ex = w.ey = 1 + f * .035; q.v.push(w); } }
    }
    _ideeFin() { const q = this.idee; this.repos = 0; this.ideeOn = false; if (!q) return; this.idee = null; for (const v of q.v || []) { v.dx = v.dy = v.rot = 0; v.ex = v.ey = 1; } }
    /* est-ce que ce coup fait avancer le but ? Le but baisse, un animal descend, ou un obstacle est touché dès le premier alignement (ce qui tombe ensuite par chance ne compte pas) */
    _aide([a, b]) {
      const p = this.partie, q = p.copie(7), but = p.buts[0], r = q.jouer(a, b); if (!r.ok) return false; const F = r.phases.find(f => f.t === 'efface' && f.ev); if (!F) return false;
      if (but.t === 'piece') return F.ev.some(e => e.type === 'part' && e.k === but.k); if (F.ev.some(e => AIDENT.includes(e.type))) return true;
      if (but.t !== 'bebe') return false; const X = new Set(F.ev.filter(e => e.type === 'part').map(e => e.i)); return p.p.some((o, i) => { if (!o || o.t !== 'b') return false; for (let j = p.dessous(i); j >= 0; j = p.dessous(j)) if (X.has(j)) return true; return false; });
    }
    /* les autres pièces de l'alignement, là où elles sont avant l'échange */
    _famille([a, b]) { if (a === b) return []; const r = this.partie.copie(7).jouer(a, b), F = r.ok && r.phases.find(f => f.t === 'efface' && f.ev), S = new Set(); if (F) for (const e of F.ev) if (e.type === 'groupe' && (e.c.includes(a) || e.c.includes(b))) for (const i of e.c) if (i !== a && i !== b) S.add(i); return [...S].filter(i => this.partie.p[i] && this.partie.p[i].t === 'n'); }
    _ideeLueur(g) { const q = this.idee; if (!q || !q.m || !this.reg.calme || this.repos < REPOS) return; const u = q.t % CYCLE / 2000; if (u >= 1) return; const c = this.c, p = this.partie; g.save(); g.globalAlpha = Math.sin(u * Math.PI) * .6; for (const i of new Set([...q.m, ...q.g])) { const x = (p.x(i) + .5) * c, y = (p.y(i) + .5) * c, z = g.createRadialGradient(x, y, c * .2, x, y, c * .56); z.addColorStop(0, '#fffbe6'); z.addColorStop(.6, '#fff3c4aa'); z.addColorStop(1, '#fff3c400'); g.fillStyle = z; g.beginPath(); g.arc(x, y, c * .56, 0, 7); g.fill(); } g.restore(); }
    image(now) {
      const dt = this._t0 == null ? 16 : now - this._t0; const actif = this.ideeOn || this.tw.length || this.parts.length || this.prise || this.vols.length || this.combos.length || this.bond || this.banniere || this.fin || this.decorSale || this.hudSale || this.t < this.fonduT;
      // au repos, 30 images par seconde suffisent : ça ménage la batterie
      if (!actif && dt < 31 && this._t0 != null) return false; this._t0 = now; this._compter(now, dt);
      this._tick(Math.min(60, dt)); this._idee(Math.min(60, dt)); this.peur *= Math.exp(-dt / 900);
      this._decor(); if (!this._tv || now - this._tv > 31) { this._vie(now, Math.min(90, now - (this._tv || now))); this._tv = now; }
      this._jeu(); return true;
    }
    _compter(now, dt) { const s = this.ips; s.n++; s.pire = Math.max(s.pire, dt); if (now - s.t > 1000) { s.v = Math.round(s.n * 1000 / (now - s.t)); s.p = Math.round(s.pire); s.n = 0; s.pire = 0; s.t = now; } }
    _jeu() {
      const g = this.toiles.jeu.getContext('2d'), d = this.dpr, c = this.c, p = this.partie; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, this.W, this.H); if (!p) return; if (this.niv.nuit) this._fondNuit(g);
      if (this.affB) { const n = this._fondDe(); if (n !== this.affB && this.aff[0] > 0) { this.affB = n; this.hudSale = true; if (this.hudBut[0]) this.hudBut[0].t = this.t; } }
      const vise = this.plein_, pas = Math.min(60, this.t - (this.aigT || this.t)); this.aigT = this.t; let bouge = false; if (this.aig == null || this.reg.calme) { bouge = this.aig !== vise; this.aig = vise; } else if (this.aig !== vise) { this.aig += (vise - this.aig) * (1 - Math.exp(-pas / 300)); if (Math.abs(vise - this.aig) < .002) this.aig = vise; bouge = true; }
      if (bouge && !this.hudSale) for (const b of this.blocs) if (b.aig) { const q = b.c.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); q.clearRect(0, 0, b.w, b.h); b.f(q); }
      if (this.hudSale) { this.hudSale = false; for (const b of this.blocs) { const q = b.c.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); q.clearRect(0, 0, b.w, b.h); b.f(q); } for (const h of this.hudBut) if (this.t - h.t < 230) this.hudSale = true; if (this.t - (this.sautB || -1e9) < 290) this.hudSale = true; }
      const by = this.by + this.plat.y;
      if (by < this.H && by + c * p.h > -60) {
        g.save(); g.translate(this.bx, by); const V = [...this.V.values()];
        const pose = im => g.drawImage(im, -D.MARGE, -D.MARGE, im.width / d, im.height / d); if (this.platAvant) { const u = (this.t - this.platAvant.t) / 460; if (u >= 1 || this.reg.calme) this.platAvant = null; else { pose(this.platAvant.im); g.globalAlpha = Math.max(0, u); } } pose(this.platImg); g.globalAlpha = 1;
        if (p.geante != null && p.niveau.temps) this._fondPerle(g, V); if (p.ronde) this._fondRonde(g);
        if (this.aSable) this._fondSable(g);
        if (this.raie) this._fondRaie(g); if (p.courant) this._fondCourant(g); if (p.encre0 && !this.niv.nuage) this._fondEncre(g, V);
        if (this.niv.sillage) this._fondSillage(g); else this.nacreV.forEach((n, i) => { if (n > 0) this.sprite(g, 'nacre' + Math.min(3, n), p.x(i), p.y(i), 1, 1, 0, 1); });
        if (this.niv.mat) this._fondMat(g); if (p.buts[0].t === 'ombre') this._fondOmbre(g); if (p.niveau.cheminees) for (const x of p.niveau.cheminees) { let y = p.h - 1; while (y > 0 && p.a(x, y) < 0) y--; this.sprite(g, 'chemin', x, y + 1.02, .82, .82, 0, 1); }
        if (this.foret) this._fondForet(g, V);
        for (const f of this.fx) if (f.sous && this.t >= f.t0) f.f(g, borne((this.t - f.t0) / f.d, 0, 1), c); this._ideeLueur(g);
        const choix = () => { if (this.sel >= 0 || this.curseur >= 0) for (const [i, k] of [[this.curseur, 0], [this.sel, 1]]) if (i >= 0) { const s = k ? 1 + Math.sin(this.t / 220) * .025 : 1; D.rr(g, (p.x(i) + .5 - .48 * s) * c, (p.y(i) + .5 - .48 * s) * c, .96 * s * c, .96 * s * c, c * .2); if (k) { g.fillStyle = 'rgba(255,240,180,.35)'; g.fill(); } g.lineWidth = 2.6; g.strokeStyle = k ? '#ffe9a0' : '#fff'; g.stroke(); } }; if (!this.niv.nuage) choix();
        for (const v of V) if (!v.haut && v.o.g !== 'geante') { if (v.coupe) this._coupee(g, v); else this._piece(g, v); } for (const v of V) if (v.o.g === 'geante') this._piece(g, v);
        if (p.ronde) this._flechesRonde(g); if (this.niv.nuage) this._devantEncre(g, V, choix);
        this.verrouV.forEach((o, i) => { if (!o) return; const v = o.v === 'g' ? 'glace' : o.v === 'w' ? 'algue' : 'filet', b = o.v === 'w' && !this.reg.calme ? Math.sin(this.t / 900 + i) * .02 : 0; this.sprite(g, this._var(v, i), p.x(i) + b, p.y(i), o.s, o.s, b, o.a); });
        for (const v of V) if (v.haut) this._piece(g, v);
        if (p.buts[0].t === 'ombre') this._fondOmbre(g, 1);
        if (this.foret) this._fleches(g, V);
        if (this.finale) this.finale(g);
        if (this.ancreT != null) this.raie ? this._raieMontree(g) : this._ancreMontree(g);
        if (this.clownV && this.clownV.dehors) this._clownDehors(g);
        for (const f of this.fx) if (!f.sous && !f.dessus && this.t >= f.t0) f.f(g, borne((this.t - f.t0) / f.d, 0, 1), c);
        for (const f of this.fx) if (f.dessus && this.t >= f.t0) f.f(g, borne((this.t - f.t0) / f.d, 0, 1), c);
        for (const q of this.parts) { if (this.t < q.t0) continue; const u = (this.t - q.t0) / q.d, s = (this.t - q.t0) / 1000, x = (q.x + q.vx * s * (1 - u * .4)) * c, y = (q.y + q.vy * s - (q.g === 'b' ? s * s * 1.1 : 0)) * c, r = q.r * c * (q.g === 'b' ? 1 + u * .3 : 1 - u * .6); g.globalAlpha = u > .6 ? (1 - u) / .4 : 1; if (q.g === 'b') g.drawImage(this.bulleImg, x - r, y - r, 2 * r, 2 * r); else { g.fillStyle = q.c; g.beginPath(); g.moveTo(x, y - r * 1.7); g.quadraticCurveTo(x + r * .25, y - r * .25, x + r * 1.7, y); g.quadraticCurveTo(x + r * .25, y + r * .25, x, y + r * 1.7); g.quadraticCurveTo(x - r * .25, y + r * .25, x - r * 1.7, y); g.quadraticCurveTo(x - r * .25, y - r * .25, x, y - r * 1.7); g.fill(); } } g.globalAlpha = 1;
        g.restore();
      }
      // ceux qui ont rejoint le décor sont dessinés devant le plateau, jamais derrière
      if (this.rejoints.length && this.niv.lieu != null) this._nageurs(g, 0, this.reg.calme ? 0 : (this._t0 || 0) / 1000, true);
      g.globalAlpha = this.hudA; if (this.hudA > 0) for (const b of this.blocs) g.drawImage(b.c, b.x, b.y, b.w, b.h);
      g.globalAlpha = 1; if (this.hudA > .5) for (const b of this.boutons) if (b.tw) { const e = this.zoneAppui === b ? 2 : 0; pastille.call(this, g, b, e); } else D.boutonRond(g, b.cx, b.cy + (this.zoneAppui === b ? 2 : 0), b.r, b.quoi, this.exp ? 'bois' : 'eau');
      for (const v of this.vols) { g.save(); g.translate(v.x, v.y); g.rotate(v.r); if (v.k === 'lueur') { const R = c * v.s * .3, q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, '#fffdf0'); q.addColorStop(.35, 'rgba(255,232,150,.95)'); q.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); } else if (v.k === 'gain') { if (v.s > 1) O.bulle(g, 0, 0, v.s); } else this.atlas(g, v.k, 0, 0, c * v.s * .96); g.restore(); }
      this._combos(g); this._banniere(g); if (this.pause) { if (this.pauseT == null) { this.pauseT = this.t; this.annonce('Pause. Reprendre, Recommencer, Le chemin, Paramètres.'); } this._panneau(g, this.params ? 'params' : 'pause', this.pauseT); } else { this.pauseT = this.certain = null; this.params = false; if (this.fin) this._panneau(g, this.fin.t, this.fin.t0); }
      if (this.reg.ips) { const s = this.ips; D.rr(g, 6, this.H - 30, 190, 24, 8); g.fillStyle = 'rgba(4,30,44,.75)'; g.fill(); D.texte(g, `${s.v} images/s · pire ${s.p || 0} ms`, 14, this.H - 13, D.police(700, 13, 'N'), '#fff'); }
    }
    /* le sable d'un seul tenant et, dessous, l'objet à prendre. Le sable posé sur lui en garde la forme, bombée : on voit quelles cases comptent. Redessinés seulement quand une case s'en va */
    _fondSable(g) {
      const p = this.partie, c = this.c, d = this.dpr, W = p.w * c, H = p.h * c, O = this.objet, cle = [W, H, d, p.buts[0].k, O].join();
      if (O && this._ancreCle !== cle) { this._ancreCle = cle; const a = O[2] * c, k = 1.15, i = this.ancreImg = this.creer(Math.ceil(a * k * d), Math.ceil(a * k * d)), x = i.getContext('2d'); x.scale(d, d); const t = new Peintre(x, 412, 890, false); t.Y = y => y; t.ombre = t.butte = () => { }; t.plante = (X, Y, R, f) => f(); const im = ATLAS.d[p.buts[0].k]; if (p.buts[0].k === 'ancre') t.ancre(a * k / 2, a * k * .95, a, { c: '#9fb0b8', rot: 0, s: 8 }); else { x.imageSmoothingQuality = 'high'; x.drawImage(this.img.pieces, ...im, a * k / 2 - a / 2, a * k * .95 - a, a, a); } this.ancreD = a * k; this.ancreH = a; this.sableSale = true;
        const teint = coul => { const z = this.creer(i.width, i.height), q = z.getContext('2d'); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = coul; q.fillRect(0, 0, z.width, z.height); return z; }; this.ancreRelief = [teint('#8f6528'), teint('#fffbe6'), teint('#f0d596')]; }
      const D0 = this.ancreD, ax = O ? O[0] * c - D0 / 2 : 0, ay = O ? O[1] * c - D0 * .95 : 0; if (O && this.ancreT == null && !this.posee) g.drawImage(this.ancreImg, ax, ay, D0, D0);
      if (this.sableSale || this._sableCle !== cle) {
        this.sableSale = false; this._sableCle = cle; const i = this.sableImg = this.sableImg && this.sableImg.width === Math.ceil(W * d) && this.sableImg.height === Math.ceil(H * d) ? this.sableImg : this.creer(Math.ceil(W * d), Math.ceil(H * d)), x = i.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
        if (this.sableV.size) {
          const on = p.on.map((_, j) => this.sableV.has(j)), B = D.boucles(p.w, p.h, on), trace = (e, dy) => { x.beginPath(); for (const b of B) { D.lisse(b, c, e, c * .26, 2).forEach((q, j) => (j ? x.lineTo(q[0], q[1] + dy) : x.moveTo(q[0], q[1] + dy))); x.closePath(); } };
          trace(-1, 0); x.fillStyle = '#a97c3e'; x.fill('evenodd'); x.save(); trace(-1, 0); x.clip('evenodd'); trace(-2.2, -2.4); x.fillStyle = D.deg(x, 0, H * .35, 0, H, ['#fdeec6', '#f3d99c', '#dcb870']); x.fill('evenodd'); x.lineCap = 'round';
          for (const j of this.sableV) { const X = p.x(j) * c, Y = p.y(j) * c, s = (j * 7) % 5; if (!this.sableV.has(j - p.w) || p.y(j) === 0) { x.strokeStyle = 'rgba(255,253,240,.9)'; x.lineWidth = Math.max(2, c * .055); x.beginPath(); x.moveTo(X + c * .24, Y + c * .1); x.lineTo(X + c * .74, Y + c * .1); x.stroke(); }
            x.strokeStyle = 'rgba(176,128,62,.42)'; x.lineWidth = Math.max(1.4, c * .036); for (const h of [.36, .64]) { x.beginPath(); for (let q = 0; q <= 8; q++) { const u = q / 8; x[q ? 'lineTo' : 'moveTo'](X + c * (.14 + u * .72), Y + c * (h + Math.sin(u * 6.28 + s) * .045)); } x.stroke(); }
            x.fillStyle = 'rgba(150,104,46,.4)'; for (let q = 0; q < 3; q++) { x.beginPath(); x.arc(X + c * (.2 + ((q * 3 + s) % 7) * .1), Y + c * (.22 + ((q * 5 + s * 2) % 6) * .12), c * .017, 0, 7); x.fill(); }
            if (this.sableV.has(j + 1) && p.x(j) < p.w - 1) { x.strokeStyle = 'rgba(255,248,222,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X + c, Y + c * .2); x.lineTo(X + c, Y + c * .8); x.stroke(); } if (this.sableV.has(j + p.w)) { x.strokeStyle = 'rgba(255,248,222,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X + c * .2, Y + c); x.lineTo(X + c * .8, Y + c); x.stroke(); } }
          if (O) { x.beginPath(); for (const j of this.sableV) x.rect(p.x(j) * c - .5, p.y(j) * c - .5, c + 1, c + 1); x.clip(); /* la forme est entière sous tout le sable, même là où la case ne compte pas (vase coupé, vu par Naka) */ const e = Math.max(1.6, c * .045), [n, l, m] = this.ancreRelief; for (const [q, dx, dy, o] of [[n, e, e * 1.5, .62], [l, -e * .7, -e, .95], [m, 0, 0, 1], [this.ancreImg, 0, 0, .2]]) { x.globalAlpha = o; x.drawImage(q, ax + dx, ay + dy, D0, D0); } x.globalAlpha = 1; }
          x.restore(); } }
      if (this.sableV.size) g.drawImage(this.sableImg, 0, 0, this.sableImg.width / d, this.sableImg.height / d);
    }
    /* la raie manta, dessinée une fois à la taille du plateau ; là où des petits poissons la cachent, l'eau est plus sombre */
    _fondRaie(g) {
      const p = this.partie, c = this.c, d = this.dpr, O = this.objet, im = this.img.raie, cle = [c, d, O[2]].join(); if (!im) return; if (this._raieCle !== cle) { this._raieCle = cle; const u = O[2] * c / 50, w = 84 * u, h = 64 * u, i = this.raieImg = this.creer(Math.ceil(h * d), Math.ceil(w * d)), x = i.getContext('2d'); x.scale(d, d); x.translate(h / 2, w / 2); x.rotate(-Math.PI / 2); x.imageSmoothingQuality = 'high'; x.drawImage(im, -w / 2, -h / 2, w, h); this.raieD = [h, w]; }
      if (this.ancreT != null || this.posee) return; const [w, h] = this.raieD, x = O[0] * c, y = O[1] * c, s = this.reg.calme ? 1 : 1 + Math.sin(this.t / 1100) * .012;
      g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c, p.y(i) * c, c + .5, c + .5); g.clip(); g.save(); g.translate(x, y); g.scale(s, 1); g.globalAlpha = .28; g.fillStyle = '#e6fbff'; g.shadowColor = 'transparent'; g.globalAlpha = this.raieA == null ? 1 : this.raieA; g.drawImage(this.raieImg, -w / 2, -h / 2, w, h); g.restore();
      g.fillStyle = 'rgba(30,108,128,.62)'; for (const v of this.V.values()) if (v.o.o === 'petits') g.fillRect(v.x * c, v.y * c, c + .5, c + .5); g.restore();
    }
    /* tous les petits poissons sont partis : la raie bat des ailes, s'élève et s'envole hors de l'écran */
    _raieMontree(g) {
      const u = (this.t - this.ancreT) / 2300; if (u >= 1 || !this.raieImg) { this.ancreT = null; this.posee = true; return; } const p = this.partie, c = this.c, W = p.w * c, H = p.h * c, a = Math.min(1, u * 6) * borne((.8 - u) * 4, 0, 1), [w, h] = this.raieD, m = E.out(borne(u * 3, 0, 1)), v = borne((u - .38) / .62, 0, 1), y = mix(this.objet[1] * c, H * .5, m) - v * v * (this.by + H + h * .6), z = (this.reg.calme ? 1.05 : 1 + .16 * m) * (1 - v * .12), bat = this.reg.calme ? 1 : 1 - Math.abs(Math.sin(u * 11)) * .16;
      g.save(); g.globalAlpha = a * .78; g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c, p.y(i) * c, c + .5, c + .5); g.clip(); g.fillStyle = '#1b5f72'; g.fillRect(0, 0, W, H); const q = g.createRadialGradient(this.objet[0] * c, y, 0, this.objet[0] * c, y, w * .7); q.addColorStop(0, 'rgba(190,240,255,.85)'); q.addColorStop(1, 'rgba(190,240,255,0)'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore();
      g.save(); g.translate(this.objet[0] * c, y); g.scale(z * bat, z); g.drawImage(this.raieImg, -w / 2, -h / 2, w, h); g.restore(); if (this.R() < .6) this._bulle(this.objet[0] - .5 + (this.R() - .5) * 4, y / c + 1, 1, .6);
    }
    /* la rangée du courant : une eau plus claire et des filets qui filent dans son sens, plus vite quand elle pousse */
    _fondCourant(g) {
      const p = this.partie, c = this.c, pousse = this.flux != null ? Math.max(0, 1 - (this.t - this.flux) / 700) : 0; this._av = (this._av || 0) + (this.reg.calme ? 0 : Math.min(40, this.t - (this._avT || this.t)) * (.02 + pousse * .22)); this._avT = this.t;
      for (const [y, s] of p.courants) { const X = []; for (let x = 0; x < p.w; x++) if (p.on[y * p.w + x]) X.push(x); const x0 = X[0] * c, x1 = (X[X.length - 1] + 1) * c, L = x1 - x0, Y = y * c;
      g.save(); g.beginPath(); g.rect(x0, Y, L, c); g.clip(); g.fillStyle = 'rgba(160,238,255,.32)'; g.fillRect(x0, Y, L, c); g.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const l = c * (.5 + (i % 3) * .28), T = L + 2 * l, a = (((i * .377 + y * .19) * T + this._av * (.8 + (i % 4) * .15) * c / 50) % T), X0 = s > 0 ? x0 - l + a : x1 + l - a, h = Y + c * (.1 + (i * .43 % 1) * .82); g.strokeStyle = `rgba(255,255,255,${.35 + (i % 3) * .15})`; g.lineWidth = Math.max(1.6, c * (.03 + (i % 2) * .018)); g.beginPath(); g.moveTo(X0 - s * l * .5, h); g.quadraticCurveTo(X0, h - c * .05, X0 + s * l * .5, h); g.stroke(); }
g.restore();
      // une petite flèche sur le cadre, de chaque côté : on voit d'avance où ça pousse
      const k = 1 + pousse * .25; for (const q of [x0 - 9, x1 + 9]) { D.rr(g, q - 9 * k, Y + c / 2 - 12 * k, 18 * k, 24 * k, 8 * k); g.fillStyle = '#2c6f82'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 3.4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(q - s * 2.6 * k, Y + c / 2 - 5.5 * k); g.lineTo(q + s * 3 * k, Y + c / 2); g.lineTo(q - s * 2.6 * k, Y + c / 2 + 5.5 * k); g.stroke(); }
      }
    }
    /* « nuage » : l'encre d'un seul tenant, un gros nuage aux bords ronds ; quand un coin est nettoyé, l'ancien nuage fond dans le nouveau */
    _nuage(g, L) {
      const p = this.partie, c = this.c, W = p.w * c, H = p.h * c, S = new Array(p.on.length).fill(false); for (const v of L) S[Math.round(v.y) * p.w + Math.round(v.x)] = true; const im = this._fondre('nuI', [W, H, this.dpr].join(), S.map(b => +b).join(''), () => this._cumulus(S), 300);
      g.save(); g.beginPath(); for (const B of D.boucles(p.w, p.h, p.on)) { D.lisse(B, c, 4, Math.min(15, c * .3), 2).forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.closePath(); } g.clip('evenodd'); g.drawImage(im, -c, -c, W + 2 * c, H + 2 * c); g.restore();
    }
    /* l'image du nuage : un seul contour continu, qui ne suit pas les cases. F = la distance au bord des cases d'encre (moins de 0 dedans), arrondie, puis poussée en langues inégales par un relief qui n'est pas aligné sur la grille.
       Le bord déborde de 5 à 24 % sur la case voisine : il passe devant les pièces (voir _jeu), sans jamais les cacher */
    /* l'encre passe un peu par-dessus les pièces posées ; celle qu'on touche, qui bouge, qui tombe ou qui disparaît reste devant, et se glisse dessous en douceur une fois posée */
    _devantEncre(g, V, choix) {
      this._fondEncre(g, V); choix(); for (const v of V) { if (v.o.o === 'encre' || v.haut) continue; const j = Math.round(v.y) * this.partie.w + Math.round(v.x), vif = j === this.sel || v.x % 1 || v.y % 1 || v.dx || v.dy || v.saut || v.a < 1 || Math.abs(v.ex - 1) + Math.abs(v.ey - 1) + Math.abs(v.rot) > .01; if (vif) v.tb = this.t; const k = v.tb == null ? 0 : 1 - (this.t - v.tb) / 240; if (k <= 0) continue; const a = v.a; v.a = a * k; if (v.coupe) { if (k === 1) this._coupee(g, v); } else this._piece(g, v); v.a = a; }
    }
    _cumulus(S0) {
      // le nuage déborde d'une case sous le cadre, pour toucher le bord partout
      const q0 = this.partie, w = q0.w + 2, h = q0.h + 2, dans = (X, Y) => X > 0 && Y > 0 && X <= q0.w && Y <= q0.h ? (Y - 1) * q0.w + X - 1 : -1, S = Array.from({ length: w * h }, (_, j) => { const X = j % w, Y = j / w | 0, k = dans(X, Y); if (k >= 0 && q0.on[k]) return S0[k]; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const n = dans(X + a, Y + b); if (n >= 0 && S0[n] && !(a && b && [dans(X + a, Y), dans(X, Y + b)].some(z => z >= 0 && q0.on[z] && !S0[z]))) return true; } return false; });
      const c = this.c, d = this.dpr, W = w * c, H = h * c, toile = () => { const i = this.creer(Math.ceil(W * d), Math.ceil(H * d)), x = i.getContext('2d'); x.scale(d, d); return [i, x]; }, [i, x] = toile(); if (!S0.some(Boolean)) return i;
      const N = 12, nw = w * N + 1, nh = h * N + 1; let F = new Float32Array(nw * nh);
      for (let y = 0; y < nh; y++) for (let X = 0; X < nw; X++) { const u = X / N, v = y / N, a = Math.min(w - 1, u | 0), b = Math.min(h - 1, v | 0), ici = S[b * w + a]; let m = 4; for (let Y = Math.max(0, b - 1); Y <= Math.min(h - 1, b + 1); Y++) for (let Z = Math.max(0, a - 1); Z <= Math.min(w - 1, a + 1); Z++) if (S[Y * w + Z] !== ici) { const dx = Math.max(Z - u, 0, u - Z - 1), dy = Math.max(Y - v, 0, v - Y - 1), q = dx * dx + dy * dy; if (q < m) m = q; } m = Math.min(1, Math.sqrt(m)); F[y * nw + X] = ici ? -m : m; }
      // arrondir les coins : trois petits flous
      for (let k = 0; k < 3; k++) for (const [n, m, a, b] of [[nh, nw, nw, 1], [nw, nh, 1, nw]]) { const G = new Float32Array(F.length), R = k ? 3 : 2; for (let e = 0; e < n; e++) for (let f = 0; f < m; f++) { let t = 0; for (let r = -R; r <= R; r++) t += F[e * a + borne(f + r, 0, m - 1) * b]; G[e * a + f * b] = t / (2 * R + 1); } F = G; }
      const hache = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7 + 5.3) * 43758.5453; return q - Math.floor(q); }, relief = (X, Y) => { const a = Math.floor(X), b = Math.floor(Y), u = X - a, v = Y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return mix(mix(hache(a, b), hache(a + 1, b), s), mix(hache(a, b + 1), hache(a + 1, b + 1), s), t); };
      // V = le voile clair qui part du bord et se fond, plus ou moins loin selon l'endroit
      const creux = S.map((b, j) => (b ? 0 : [j - 1, j + 1, j - w, j + w].filter(z => S[z]).length)), V = new Float32Array(F.length), net = z => { const q = borne((z - .1) / .8, 0, 1); return q * q * (3 - 2 * q); };
      // les reliefs ne changent pas pendant la partie : calculés une seule fois
      let Z = this.encreZ; if (!Z || Z.nw !== nw || Z.nh !== nh) { Z = this.encreZ = { nw, nh, n: new Float32Array(F.length), m: new Float32Array(F.length), l: new Float32Array(F.length) }; for (let j = 0; j < F.length; j++) { const u = j % nw / N, v = (j / nw | 0) / N, a = u * .82 - v * .57, b = u * .57 + v * .82; Z.n[j] = net(relief(a * 1.45 + 3, b * 1.45)); Z.m[j] = relief(a * 3.1, b * 3.1 + 9); Z.l[j] = net(relief(a * 1.7 + 20, b * 1.7 + 4)); } }
      for (let y = 0; y < nh; y++) for (let X = 0; X < nw; X++) { const u = X / N, v = y / N, j = y * nw + X, n = Z.n[j], m = Z.m[j], f = F[j]; let libre = 1; { const A = Math.min(w - 1, u | 0), B = Math.min(h - 1, v | 0), e = f - borne(-.05 + .28 * n + .06 * (m - .5), -.07, .22), dc = Math.hypot(u - A - .5, v - B - .5), l = S[B * w + A] ? -9 : (creux[B * w + A] > 2 ? .35 : .285) - dc, k = Math.max(0, .1 - Math.abs(e - l)); F[j] = Math.max(e, l) + k * k / .4; libre = l < -5 ? 1 : borne((dc - .12) / .3, 0, 1); } /* le milieu d'une case libre reste libre : la pièce se reconnaît toujours */ V[j] = borne(1 - Math.max(0, F[j]) / (.1 + .3 * Z.l[j]), 0, 1) * libre; if (!X || !y || X === nw - 1 || y === nh - 1) F[j] = 1; }
      // le contour : là où F change de signe, d'un point au suivant, puis une courbe qui passe par les milieux
      const suite = new Map(), P = new Map(), mets = (a, b) => { const k = a < b ? a * 2 + (b - a === 1 ? 0 : 1) : b * 2 + (a - b === 1 ? 0 : 1); if (!P.has(k)) { const t = F[a] / (F[a] - F[b]); P.set(k, [mix(a % nw, b % nw, t) / N * c, mix(a / nw | 0, b / nw | 0, t) / N * c]); } return k; }, lie = (a, b) => suite.set(a, b);
      for (let y = 0; y < nh - 1; y++) for (let X = 0; X < nw - 1; X++) { const A = y * nw + X, B = A + 1, C = B + nw, D_ = A + nw, k = (F[A] < 0) | (F[B] < 0) << 1 | (F[C] < 0) << 2 | (F[D_] < 0) << 3; if (!k || k === 15) continue; const h_ = () => mets(A, B), r = () => mets(B, C), z = () => mets(D_, C), g = () => mets(A, D_); switch (k) { case 1: lie(g(), h_()); break; case 2: lie(h_(), r()); break; case 3: lie(g(), r()); break; case 4: lie(r(), z()); break; case 5: lie(g(), h_()); lie(r(), z()); break; case 6: lie(h_(), z()); break; case 7: lie(g(), z()); break; case 8: lie(z(), g()); break; case 9: lie(z(), h_()); break; case 10: lie(h_(), r()); lie(z(), g()); break; case 11: lie(z(), r()); break; case 12: lie(r(), g()); break; case 13: lie(r(), h_()); break; case 14: lie(h_(), g()); } }
      const boucles = []; while (suite.size) { const [d0] = suite.keys(), T = []; let k = d0; while (suite.has(k)) { T.push(P.get(k)); const n = suite.get(k); suite.delete(k); k = n; } boucles.push(T.filter((_, q) => q % 2 === 0 || T.length < 12)); }
      const forme = x => { x.beginPath(); for (const T of boucles) { const n = T.length, M = q => [(T[q][0] + T[(q + 1) % n][0]) / 2, (T[q][1] + T[(q + 1) % n][1]) / 2]; x.moveTo(...M(n - 1)); for (let q = 0; q < n; q++) x.quadraticCurveTo(T[q][0], T[q][1], ...M(q)); x.closePath(); } };
      // un fondu : une petite image, agrandie ; f(F) donne sa force, de 0 à 1
      const fondu = (F, coul, f) => { const z = this.creer(nw, nh), y = z.getContext('2d'), I = y.createImageData(nw, nh); for (let q = 0; q < F.length; q++) { I.data[q * 4] = coul[0]; I.data[q * 4 + 1] = coul[1]; I.data[q * 4 + 2] = coul[2]; I.data[q * 4 + 3] = 255 * f(F[q]); } y.putImageData(I, 0, 0); return y => { y.imageSmoothingEnabled = true; y.imageSmoothingQuality = 'high'; y.drawImage(z, -c / N / 2, -c / N / 2, nw * c / N, nh * c / N); }; };
      const doux = u => { const q = borne(u, 0, 1); return q * q * (3 - 2 * q); };
      fondu(V, [52, 42, 134], q => .82 * q * doux(q))(x);
      if (!this.encreP || this.encreP.c !== c || this.encreP.w !== w) this.encreP = { c, w, im: this._encrePeinte(w, h, toile) }; const [m, y] = toile(); y.fillStyle = '#000'; forme(y); y.fill('evenodd'); y.globalCompositeOperation = 'source-in'; y.drawImage(this.encreP.im, 0, 0, W, H); y.globalCompositeOperation = 'source-atop'; fondu(F, [40, 30, 108], q => .8 * doux((q + .13) / .15) ** 1.4)(y); x.drawImage(m, 0, 0, W, H); return i;
    }
    /* l'encre, peinte une seule fois pour tout le plateau : des nappes de bleu nuit et de violet, puis de longs voiles qui suivent un même courant, chacun à sa largeur ; ils partent des bords et se fondent les uns dans les autres. Quand on nettoie un coin, le dessin dessous ne bouge pas */
    _encrePeinte(w, h, toile) {
      const c = this.c, d = this.dpr, W = w * c, H = h * c, [i, x0] = toile(); let x = x0; const r = D.alea(71), g0 = x.createLinearGradient(0, H * .25, W * .3, H); g0.addColorStop(0, '#5146a6'); g0.addColorStop(.5, '#3d3691'); g0.addColorStop(1, '#2b2c78'); x.fillStyle = g0; x.fillRect(0, 0, W, H);
      const nappe = (X, Y, R, e, a, k, o) => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(1, e); const z = x.createRadialGradient(0, 0, 0, 0, 0, R); z.addColorStop(0, `rgba(${k},${o})`); z.addColorStop(.55, `rgba(${k},${o * .45})`); z.addColorStop(1, `rgba(${k},0)`); x.fillStyle = z; x.fillRect(-R, -R, 2 * R, 2 * R); x.restore(); };
      for (let q = 0; q < 26; q++) nappe(r() * W, r() * H, c * (1 + r() * 2.6), .35 + r() * .5, r() * 3, ['112,98,206', '34,34,104', '96,72,178', '70,104,196', '40,28,98'][q % 5], .3 + r() * .28);
      // le courant : l'encre monte du fond en panaches, et s'enroule un peu, chaque fois autrement
      const M = [[.22, .6, 2.1, 1.7], [.5, .5, -1.8, 2.2], [.84, .62, 2.3, 1.3], [.6, .84, -1.7, 1.1], [.06, .9, -1.8, 1.5], [.98, .34, -1.6, 2]].map(([a, b, f, R]) => [a * w, b * h, f, R]), vers = (X, Y) => { let u = .5 * Math.sin(Y * .75 + X * .3) + .22 * Math.sin(X * 1.3), v = -.95 + .25 * Math.sin(X * .9 + 2); for (const [a, b, f, R] of M) { const dx = X - a, dy = Y - b, k = f * Math.exp(-(dx * dx + dy * dy) / (R * R)) / R; u -= dy * k; v += dx * k; } const n = Math.hypot(u, v) || 1; return [u / n, v / n]; };
      const fil = (X, Y, n) => { const P = [[X, Y]]; let tourne = 0, a0 = null; for (let q = 0; q < n; q++) { const [u, v] = vers(X, Y), a = Math.atan2(v, u); if (a0 != null) tourne += Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); a0 = a; if (Math.abs(tourne) > 3.7) break; X += u * .06; Y += v * .06; P.push([X, Y]); } return P; };
      // un voile : un ruban large, net d'un côté et fondu de l'autre, qui naît et meurt en douceur
      const voile = (X, Y, n, l, k, o, cote) => { const P = fil(X, Y, n), N = P.length, f = r() * 6; if (N < 9) return; for (let e = 0; e < 14; e++) { const t = e / 13, G = [], Z = []; P.forEach(([a, b], q) => { const p = P[Math.min(N - 1, q + 2)], m = P[Math.max(0, q - 2)], dx = p[0] - m[0], dy = p[1] - m[1], L = Math.hypot(dx, dy) || 1, u = q / (N - 1), e0 = Math.sin(Math.PI * u ** .8) * l * (.8 + .3 * Math.sin(u * 4 + f)) * cote, A = e0 * (1 - t) ** 1.25, C = -e0 * .16 * (1 - t); G.push([(a - dy / L * A) * c, (b + dx / L * A) * c]); Z.push([(a - dy / L * C) * c, (b + dx / L * C) * c]); }); x.beginPath(); [...G, ...Z.reverse()].forEach((z, q) => (q ? x.lineTo(...z) : x.moveTo(...z))); x.closePath(); x.fillStyle = `rgba(${k},${o / 14 * (.7 + t * .6)})`; x.fill(); } };
      const K = ['142,126,232', '104,128,222', '30,28,98', '170,136,230', '122,110,216', '26,28,92', '96,150,228'], ou = q => .3 + ((q * .618 + r() * .2) % 1) * (w - .6);
      // d'abord les grands voiles, peints en petit puis agrandis : ils deviennent flous, comme de l'encre dans l'eau
      { const x1 = x, k = Math.max(3, c * d / 15), pet = this.creer(Math.ceil(W * d / k), Math.ceil(H * d / k)), y = pet.getContext('2d'); y.scale(d / k, d / k); y.drawImage(i, 0, 0, W, H); x = y; for (let q = 0; q < 24; q++) voile(ou(q), h * (.42 + r() * .62), 40 + r() * 80 | 0, .5 + r() * r() * 1.4, K[q % 7], .4 + r() * .36, r() < .5 ? 1 : -1); x = x1; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(pet, 0, 0, W, H); }
      // puis quelques voiles plus nets et des filaments
      for (let q = 0; q < 13; q++) voile(ou(q + 5), h * (.42 + r() * .62), 30 + r() * 80 | 0, .2 + r() * r() * .9, K[(q * 3) % 7], .2 + r() * .3, r() < .5 ? 1 : -1);
      for (let q = 0; q < 15; q++) voile(ou(q + .5), h * (.4 + r() * .65), 22 + r() * 60 | 0, .05 + r() * .17, q % 4 ? '196,184,255' : '150,204,252', .16 + r() * .24, r() < .5 ? 1 : -1);
      for (let q = 0; q < 30; q++) { x.globalAlpha = .18 + r() * .34; x.fillStyle = r() < .3 ? '#bfe0ff' : '#cbbffb'; x.beginPath(); x.arc(r() * W, r() * H, c * (.01 + r() * r() * .035), 0, 7); x.fill(); } x.globalAlpha = 1; return i;
    }
    /* les taches d'encre se fondent les unes dans les autres, sous les pièces */
_fondEncre(g, V) { const p = this.partie, c = this.c, L = V.filter(v => v.o.o === 'encre'); if (this.niv.nuage) return this._nuage(g, L); if (!L.length) return; g.save(); g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c - 1, p.y(i) * c - 1, c + 2, c + 2); g.clip(); for (const n of ['encref', 'encrel']) for (const v of L) { const s = this.reg.calme ? 0 : Math.sin(this.t / 900 + v.id * 1.9) * .025; this.sprite(g, n, v.x, v.y, (1.2 + s) * v.ex, (1.2 - s) * v.ey, v.rot + (v.id * 2.4) % 6.28 + (n === 'encrel' && !this.reg.calme ? Math.sin(this.t / 2300 + v.id) * .3 : 0), v.a); } g.restore(); }
    /* un objet du décor (la bouteille, l'ancre) : sa place, en cases du plateau, et sa taille en pixels */
    _place(nom) { const large = this.W > this.H * 1.05, t = new Peintre(null, this.W, this.H, large), q = Lieux.LIEUX[this.niv.lieu][large ? 'h' : 'v'].d.find(d => d[0] === nom); return [(q[1] * t.k - this.bx) / this.c, (t.Y(q[2]) * t.k - this.by) / this.c, q[3] * t.k]; }
    /* l'ancre est dégagée : le plateau s'assombrit, l'ancre se montre en entier, puis elle va se poser dans le décor */
    _ancreMontree(g) {
      const u = (this.t - this.ancreT) / 2300; if (u >= 1 || !this.ancreImg) { this.ancreT = null; return; } const p = this.partie, c = this.c, W = p.w * c, H = p.h * c, a = Math.min(1, u * 6) * borne((.9 - u) * 5, 0, 1), m = E.out(borne(u * 3, 0, 1)), z = this.reg.calme ? 1.1 : .9 + .26 * E.dos(borne(u * 3, 0, 1)), v = E.io(borne((u - .66) / .34, 0, 1)), D0 = this.ancreD, x0 = this.objet[0] * c, y0 = this.objet[1] * c - D0 * .45 - H * .1 * m;
      g.save(); g.globalAlpha = a * .8; g.beginPath(); for (let i = 0; i < p.on.length; i++) if (p.on[i]) g.rect(p.x(i) * c, p.y(i) * c, c + .5, c + .5); g.clip(); g.fillStyle = '#1b5f72'; g.fillRect(0, 0, W, H); const q = g.createRadialGradient(x0, y0, 0, x0, y0, D0 * .75); q.addColorStop(0, 'rgba(255,240,180,.8)'); q.addColorStop(1, 'rgba(255,240,180,0)'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore();
      let r = 0, k, X1, Y1; if (p.buts[0].k === 'ancre') { const [px, py, l] = this._place('ancre'); k = l / this.ancreH; r = .42 * v; X1 = px * c + Math.sin(.42) * l * .5; Y1 = py * c - Math.cos(.42) * l * .5; } else { const S = this._sortie(0, p.buts[0].k); k = S[2] * ATLAS.d[p.buts[0].k][3] / 176 / this.ancreH; X1 = S[0] - this.bx; Y1 = S[1] - this.by; }
      const ye = mix(y0, Y1, v) - Math.sin(v * Math.PI) * c * .6, xe = mix(x0, X1, v), e = mix(z, k, v);
      g.save(); g.globalAlpha = Math.min(1, u * 6); g.translate(xe, ye); g.rotate(r + (this.reg.calme ? 0 : Math.sin(u * 12) * .05 * (1 - v))); g.scale(e, e); g.drawImage(this.ancreImg, -D0 / 2, -D0 / 2, D0, D0); g.restore(); if (v > 0 && this.R() < .4) this._bulle(xe / c - .5, ye / c - .5, 1, .5);
    }
    _banniere(g) {
      const b = this.banniere; if (!b) return; const u = (this.t - b.t0) / b.d; if (u >= 1) { this.banniere = null; return; } const s = u < .16 ? E.dos(u / .16) : 1, a = u > .8 ? (1 - u) / .2 : 1, tl = b.grand ? 24 : 19; g.save(); g.globalAlpha = borne(a, 0, 1); const x = this.large ? this.bx + this.partie.w * this.c / 2 : this.W / 2, bas = !this.large && !this.exp, y = b.grand ? this.by + this.partie.h * this.c * .42 : bas ? Math.min(this.H - this.sur.b - 24, this.by + this.partie.h * this.c + 40) : Math.max(this.sur.h + 40, this.by - 14); g.translate(x, y - (b.grand ? 0 : 4)); g.rotate(-.03); g.scale(s, s); g.font = D.police(700, tl, 'F'); const w = Math.min(this.W - 30, g.measureText(b.t).width + 34), h = tl + 18; if (this.exp) { D.rr(g, -w / 2, -h / 2 + 4, w, h, 13); g.fillStyle = '#c9a96a'; g.fill(); D.rr(g, -w / 2, -h / 2, w, h, 13); g.fillStyle = D.deg(g, 0, -h / 2, 0, h / 2, ['#fffdf6', '#fff3d6', '#f6dfae']); g.fill(); } else { D.rr(g, -w / 2 - 3, -h / 2 + 2, w + 6, h + 6, 16); g.fillStyle = 'rgba(8,60,80,.45)'; g.fill(); const q = this.peau.bandeau; D.rr(g, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 16); g.fillStyle = q.bord; g.fill(); D.rr(g, -w / 2, -h / 2, w, h, 13); g.fillStyle = D.deg(g, 0, -h / 2, 0, h / 2, [q.haut, q.bas]); g.fill(); }
      D.texte(g, b.t, 0, tl * .34, D.police(700, tl, 'F'), this.exp ? '#c9492f' : this.peau.bandeau.encre, 'center', w - 24); g.restore();
    }
    // ---------- les combos : une bulle légère de ×2 à ×4, puis le grand cachalot dès ×5 (choix de Naka, 26 déc. ; les affichages écartés sont dans ecartes/combos)
    _chiffre(g, t, x, y, taille, c, bord) { g.font = D.police(700, taille, 'F'); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = Math.max(4, taille * .16); g.strokeStyle = bord; g.strokeText(t, x, y + taille * .35); g.fillStyle = c; g.fillText(t, x, y + taille * .35); }
    _combos(g) {
      const L = this.combos = this.combos.filter(q => this.t < q.fin); if (this.bond && this.t - this.bond.t0 > 1250) this.bond = null; if (!L.length && !this.bond) return;
      g.save(); for (const q of L) if (q.n < 5) this._bulleCombo(g, q, this.t - q.t0, q.fin - this.t); if (this.bond) this._bond(g); g.restore();
    }
    get rBulle() { return borne(this.c * .46, 20, 30); }
    // la bulle arrive, puis éclate ; même chiffre jaune à contour foncé que le cachalot
    _bulleCombo(g, q, e, r) {
      const calme = this.reg.calme, R = this.rBulle, z = calme ? 1 : E.dos(borne(e / 170, 0, 1)), fin = 1 - borne(r / 150, 0, 1); if (z <= 0) return; const x = q.x, y = q.y + (calme ? 0 : Math.sin(e / 210) * 1.2), s = R * (1.06 + .05 * (q.n - 2));
      g.globalAlpha = 1; this._savon(g, x, y, R * Math.min(z, 1.06), e, fin); g.globalAlpha = 1 - fin * fin; this._chiffre(g, '×' + q.n, x, y, s * z, '#ffe27a', '#0b4c60');
    }
    /* une bulle de savon : presque transparente, le bord irisé ; ec de 0 à 1 : elle éclate */
    _savon(g, x, y, r, e, ec) {
      if (r <= 0 || ec >= 1) return; const calme = this.reg.calme, w = calme ? 0 : Math.sin(e / 170) * .028; g.save(); g.translate(x, y);
      if (ec > 0) { g.globalAlpha *= 1 - ec; for (let i = 0; i < 10; i++) { const a = i * .628 + .2, d = r * (.98 + ec * .42); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(.5, r * .07 * (1 - ec * .6)), 0, 7); g.fillStyle = ['#ffffff', '#ffd3ec', '#c5f6ff', '#fff2b8'][i % 4]; g.fill(); } g.lineWidth = Math.max(1, r * .05 * (1 - ec)); g.strokeStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(0, 0, r * (1 + ec * .2), i * 1.257, i * 1.257 + .7 * (1 - ec)); g.stroke(); } g.restore(); return; }
      g.scale(1 + w, 1 - w); g.beginPath(); g.arc(0, 0, r, 0, 7); let q = g.createRadialGradient(-r * .15, -r * .2, r * .2, 0, 0, r); q.addColorStop(0, 'rgba(200,244,255,.10)'); q.addColorStop(.68, 'rgba(190,240,255,.16)'); q.addColorStop(.86, 'rgba(226,206,255,.34)'); q.addColorStop(1, 'rgba(255,255,255,.62)'); g.fillStyle = q; g.fill();
      const t = calme ? .6 : e / 900, X = Math.cos(t) * r, Y = Math.sin(t) * r; q = g.createLinearGradient(-X, -Y, X, Y); ['#ff9fd6', '#ffe48a', '#a6f5cf', '#8fe3ff', '#c9b0ff'].forEach((k, i) => q.addColorStop(i / 4, k)); g.lineWidth = Math.max(2, r * .1); g.strokeStyle = q; g.globalAlpha *= .92; g.beginPath(); g.arc(0, 0, r * .95, 0, 7); g.stroke(); g.lineWidth = Math.max(1, r * .03); g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
      g.lineCap = 'round'; g.lineWidth = r * .11; g.beginPath(); g.arc(0, 0, r * .76, -2.75, -1.95); g.stroke(); g.lineWidth = r * .08; g.beginPath(); g.arc(0, 0, r * .76, -1.68, -1.6); g.stroke(); g.lineWidth = r * .05; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(0, 0, r * .78, .45, 1.15); g.stroke(); g.restore();
    }
    /* l'eau libre où saute le cachalot : sous le plateau, ou à côté sous le panneau quand l'écran est large */
    _bassin() {
      const p = this.partie, H = this.H - this.sur.b; if (!this.large) { const y = this.by + p.h * this.c + D.MARGE * .55; return [0, y, this.W, this.H - y]; }
      const y = this.pan.y + this.pan.h + 2, x = this.bx + p.w * this.c + D.MARGE; return [x, y, this.W - x, H - y];
    }
    // le cachalot : un bond dans l'eau libre, puis il replonge. Sur téléphone, il monte un court instant devant la dernière rangée, pour bien le voir (demande de Naka). Il s'efface dès qu'un doigt touche une pièce
    _bond(g) {
      const b = this.bond, im = this.img.cachalot, u = (this.t - b.t0) / 1250; if (!im || u >= 1) return; if (this.prise) b.part = (b.part || 0) + .14; const a = 1 - (b.part || 0); if (a <= 0) { this.bond = null; return; }
      const [X0, Y0, L, Hb] = this._bassin(), S = borne(Hb * .42, 26, 44), w = Math.min(L * .46, this.large ? Hb * 1.5 : Math.max(Hb * 1.5, 150), 230), h = w * im.H / im.L, bas = Y0 + Hb, sens = b.sens, v = this.reg.calme ? .5 : u, monte = this.large ? 0 : this.c * .95 + D.MARGE * .55, haut = Y0 + h * .62 + 3 - monte, dx = Math.min(L * .34, w * .9), mx = X0 + L / 2 - sens * L * .14, y = Math.max(haut, bas + h * .55 - Math.sin(v * Math.PI) * (bas + h * .55 - haut)), x = mx + sens * (v - .5) * dx, pente = Math.atan2(-Math.cos(v * Math.PI) * Math.PI * (bas - haut), dx * 2.6) * .5;
      const al = a * (this.reg.calme ? borne(Math.min(u, 1 - u) * 6, 0, 1) : 1); g.save(); g.beginPath(); g.rect(X0, Y0 - monte - h * .5, L, Hb + monte + h * .5 + 2); g.clip(); g.globalAlpha = al;
      // les gerbes d'eau, au départ et au retour
      for (const [t0, xs] of [[.02, mx - sens * .5 * dx], [.8, mx + sens * .5 * dx]]) { const k = (u - t0) / .42; if (k > 0 && k < 1) for (let i = 0; i < 14; i++) { const f = i / 13 - .5, z = .6 + ((i * 7) % 5) / 8, X = xs + f * w * (.5 + k * .9), Y = bas + 6 - Math.sin(Math.min(1, k * 1.05) * Math.PI) * h * 1.05 * z * (1 - Math.abs(f)); g.beginPath(); g.arc(X, Y, w * (.034 - .02 * k) * z + 1.5, 0, 7); g.fillStyle = i % 3 ? '#e9fbff' : '#9fe0f2'; g.fill(); } }
      g.save(); g.translate(x, y); g.scale(sens, 1); g.rotate(pente);
      // la queue bat, l'œil s'ouvre une fois en haut du saut ; chaque morceau est une image déjà prête
      const e = w / im.L, bat = this.reg.calme ? 0 : Math.sin(u * 15) * .2, [px, py] = im.pivot, met = (m, tourne) => { g.save(); if (tourne) { const X = px * e - w / 2, Y = py * e - h / 2; g.translate(X, Y); g.rotate(bat); g.translate(-X, -Y); } g.drawImage(im[m], -w / 2, -h / 2, w, h); g.restore(); };
      met('bordQueue', 1); met('bord'); met('queue', 1); met('corps'); if (!this.reg.calme && u > .5 && u < .6) met('oeil'); g.restore();
      const n = borne((this.t - b.tn) / 240, 0, 1), f = borne((1 - u) * 5, 0, 1); g.globalAlpha = al * f; this._chiffre(g, '×' + b.n, X0 + L / 2 + sens * L * .27, Y0 + Hb * .5, S * (this.reg.calme ? 1 : 1.18 - .18 * E.dos(n)), '#ffe27a', '#0b4c60'); g.restore();
    }
    // ---------- panneaux : pause, réussi, plus de coups. Leur dessin est dans habits.js, leur contenu et leurs places ici.
    /* Paramètres : la force de la musique et celle des sons, de 0 (coupé) à 1. Ce qu'on règle s'entend pendant qu'on glisse ; noté quand on lâche */
    _curseurs() { return [this.musique && ['Musique', 'Coupée', this.musique], ['Sons', 'Coupés', this.sons]].filter(Boolean).map(([t, zero, L]) => ({ t, zero, lit: () => (this.tire && this.tire.t === t ? this.tire.v : (L.muette || L.muet)() ? 0 : L.force()), met: v => { L.force(v); if (v > 0 && (L.muette || L.muet)()) L.couper(false, true); }, fin: v => { if (v > 0) L.garder(); else if (!(L.muette || L.muet)()) L.couper(true); if (t === 'Sons') this.sons.joue('touche'); } })); }
    _tirer(z, x) { const v = borne((x - z.x0) / z.l, 0, 1), n = v < .03 ? 0 : v > .97 ? 1 : Math.round(v * 100) / 100; if (this.tire && this.tire.v === n && this.tire.t === z.t) return; this.tire = { t: z.t, v: n }; z.curseur.met(n); }
    _finir() { const z = this.zoneAppui, q = this.tire; this.tire = null; if (z && z.curseur && q) z.curseur.fin(q.v); }
    _plan(quoi) {
      const par = quoi === 'params'; if (par) quoi = 'pause';
      const N = this.niv, p = this.partie, W = this.W, H = this.H, X = this.habit, w = Math.min(380, W - 24), menu = () => { this.actif = false; this.pause = false; this.sortir(); }, rej = e => this.lancer(N, { essais: e || 0, diff: this.diff }), fin = this.fin;
      let L; if (par) L = { titre: 'Paramètres', lignes: [], rangs: 4, curseurs: this._curseurs(), bt: [['Retour', () => { this.params = false; }]] }; else if (quoi === 'pause') L = { titre: 'Pause', lignes: [], coin: ['Paramètres', () => { this.params = true; this.choix = -1; this.certain = null; }, 0, 'params'], bt: [[['Reprendre', () => { this.pause = false; }, 1, 0, .58], this._recommencer(() => rej(0))], ['Le chemin', menu, 0, 'chemin']] };
      else if (quoi === 'perdu') { const r = p.buts.filter(b => b.reste > 0).map(b => `${p.choses(b)} ${this._mot(b, p.choses(b))}`), t = r.length > 1 ? r.slice(0, -1).join(', ') + ' et ' + r[r.length - 1] : r[0]; const b0 = p.buts[0]; L = { titre: 'Plus de coups', lignes: [b0.k === 'bouteille' ? (b0.reste > 1 ? 'Les bouteilles ne sont pas encore au sable.' : b0.n > 1 ? 'Une bouteille n’est pas encore au sable.' : 'La bouteille n’est pas encore au sable.') : b0.t === 'objet' ? b0.k === 'raie' ? `Encore ${t} autour de la raie.`.replace(' à dégager', '') : `Encore ${t} sur ${{ gouvernail: 'le gouvernail', longuevue: 'la longue-vue', conque: 'la conque' }[b0.k] || 'l’' + b0.k}.`.replace(' à dégager', '') : `Il restait ${t}.`, 'Tu recommences avec 1 coup de plus,', 'et ta réussite compte pareil.'], bt: [['Recommencer · +1 coup', () => rej(this.essais + 1), 1], ['Le chemin', menu, 0, 'chemin']] }; }
      else { const et = fin.et, l = [], reste = this.reste; if (this.max && this.diff > 1) l.push('Réussi en ' + DIFF[this.diff - 1].toLowerCase() + '.'); if (this.max) l.push(reste ? `Il restait ${reste} coup${reste > 1 ? 's' : ''} sur ${this.max}.` : 'Fini sur le dernier coup.'); else { l.push(`${this.totalCoups()} coups en tout.`); if (N.etapes.length > 1) l.push(N.etapes.map((e, i) => `${e.nom} ${this.parEtape[i]}`).join(' · ')); } const sv = this.suivant && this.suivant(N, this.diff); if (sv && sv.mot) l.push(...sv.mot); L = { titre: sv && sv.titre || (this.max ? 'Niveau réussi !' : 'Expédition réussie !'), et, lignes: l, bulles: fin.bulles, bt: sv && sv.va ? [[sv.nom, sv.va, 1], ['Rejouer', () => rej(0)], ['Le chemin', menu, 0, 'chemin']] : [['Le chemin', menu, 1, 'chemin'], ['Rejouer', () => rej(0)]] }; }
      const serre = H < 480, tt = serre ? 56 : 76, bas = X.enBas ? 14 + this.sur.b : 0, ht = Math.min(X.tete, Math.max(serre ? 34 : 44, H * .11));
      const cr = Math.min(X.creux || 0, serre && quoi === 'pause' ? 10 : 30), h0 = tt + cr + (X.pied || 0) + (L.et && !X.etoilesDehors ? 66 : 0) + L.lignes.length * 24 + (L.bulles ? 38 : 0) + (L.lignes.length ? 10 : 0) + 8, pb = borne((H - 12 - bas - ht - h0) / (L.rangs || L.bt.length), 42, 60), h = h0 + (L.rangs || L.bt.length) * pb; const x = (W - w) / 2, y = X.enBas ? Math.max(ht, H - h - bas) : Math.max(8 + ht * (H < 700 ? 1 : .5), (H - h) / 2 + ht * .4 * (X.tete ? 1 : 0));
      L.w = w; L.h = h; L.x = x; L.y = y; L.tt = tt; L.creux = cr; L.zones = []; let yb = y + h0 - 8 - (X.pied || 0); const mg = w < 350 ? 14 : 22, met = (b, k, n, dx) => { const l = (w - mg * 2 - (n - 1) * 10) * (b[4] || 1 / n); L.zones.push({ x: x + mg + dx, y: yb, w: l, h: pb - 13, act: b[1], t: b[0], plein: b[2], genre: b[3], demi: n > 1 }); return dx + l + 10; };
      if (L.curseurs) { const n = L.curseurs.length, hc = pb * 3 / n; for (const c of L.curseurs) { const r = Math.min(17, hc * .24), bout = r + 5; L.zones.push({ x: x + 22, y: yb + hc * .34, w: w - 44, h: hc * .66, t: c.t, curseur: c, haut: yb, cy: yb + hc * .66, r, x0: x + 22 + bout, l: w - 44 - bout * 2 }); yb += hc; } }
      for (const b of L.bt) { if (Array.isArray(b[0])) b.reduce((dx, q, k) => met(q, k, b.length, dx), 0); else met(b, 0, 1, 0); yb += pb; }
      if (L.coin) { const b = L.coin, c = 54; L.zones.push({ x: x + w - mg - c, y: y + cr + (tt < 70 ? 29 : 34) - c / 2, w: c, h: c, act: b[1], t: b[0], genre: b[3], rond: true }); } // à droite du titre
      return L;
    }
    /* « Recommencer » est près du pouce : si un coup est joué, le premier toucher demande « Sûr ? » pendant 3 secondes, le deuxième recommence */
    _recommencer(va) { const d = this.certain == null ? 1e9 : this.t - this.certain, sur = d < 3000; return [sur ? 'Sûr ?' : 'Recommencer', () => { if (!this.totalCoups()) return va(); const e = this.certain == null ? 1e9 : this.t - this.certain; if (e < 350) return; if (e < 3000) { this.certain = null; return va(); } this.certain = this.t; this.annonce('Sûr ? Touche encore pour recommencer.'); }, 0, sur ? 'certain' : 'refaire', .42]; }
    _zones() { if (this.pause) return this._plan(this.params ? 'params' : 'pause').zones; if (this.fin) return this.t - this.fin.t0 > 250 ? this._plan(this.fin.t).zones : []; return this.boutons; }
    _panneau(g, quoi, t0) {
      const X = this.habit, L = this._plan(quoi), u = borne((this.t - t0) / X.duree, 0, 1), c1 = X.coulTexte, cx = L.x + L.w / 2; g.save(); X.fond(this, g, L, u, quoi === 'params' ? 'pause' : quoi); let y = L.y + L.creux + (L.tt < 70 ? 38 : 46); D.texte(g, L.titre, cx, y, D.police(700, L.tt < 70 ? 27 : X.titre, 'F'), X.coulTitre, 'center', L.w - 48); y += 14;
      if (L.et && this.max && X.placeSigne) { const v = this.reg.calme ? 1 : borne((this.t - t0 - 300) / 420, 0, 1), s = E.dos(v), [a, b, R, rot] = X.placeSigne(this); if (s > 0) { g.save(); g.translate(a, b); g.rotate(rot); this.atlas(g, this.diff > 1 ? 'seclos' : 'sfanion', 0, 0, R * 2 * s); g.restore(); } } // un seul signe : le fanion en normal, la tortue qui éclot en difficile
      else if (L.et) { const ne = this.max ? 2 : 3; for (let i = 0; i < ne; i++) { const v = this.reg.calme ? 1 : borne((this.t - t0 - 300 - i * 230) / 340, 0, 1), s = i < L.et ? E.dos(v) : 1, [a, b, R, rot] = X.placeEtoile ? X.placeEtoile(this, L, i, ne) : [cx + (i - (ne - 1) / 2) * 66, y + 32 - (ne === 3 && i === 1 ? 6 : 0), 24, 0]; g.save(); g.translate(a, b); g.rotate(rot); X.etoile(g, 0, 0, R, false); if (i < L.et && s > 0) X.etoile(g, 0, 0, (R + 2) * s, true); g.restore(); } if (!X.etoilesDehors) y += 66; }
      y += 8 - (76 - L.tt); for (const l of L.lignes) { y += L.tt < 70 ? 21 : 22; D.texte(g, l, cx, y, D.police(700, 16.5, 'N'), c1, 'center', L.w - 36); }
      if (L.bulles) { y += 34; const t = `+${L.bulles} bulle${L.bulles > 1 ? 's' : ''}${this.max && this.reste > L.bulles ? ', le maximum' : ''}`; g.font = D.police(700, 23, 'F'); const lt = g.measureText(t).width, x0 = cx - (lt + 32) / 2; O.bulle(g, x0 + 12, y - 8, 12); D.texte(g, t, x0 + 32, y, D.police(700, 23, 'F'), X.coulBulles); }
      for (const z of L.zones) if (z.curseur) X.curseur(g, z, z.curseur.lit(), !!this.tire && this.tire.t === z.t, this.choix >= 0 && L.zones[this.choix] === z); else X.bouton(g, z, this.zoneAppui && this.zoneAppui.t === z.t || L.curseurs && L.zones[this.choix] === z), z.genre === 'chemin' && this.atlas(g, 'sfanion', z.x + 41, z.y + z.h / 2 + (this.zoneAppui && this.zoneAppui.t === z.t ? 3 : 0), Math.min(39, z.h * .8));
      g.restore();
    }

    // ---------- décor et vie
    _decor() {
      if (!this.decorSale) return; this.decorSale = false; const T = this.toiles.decor, g = T.getContext('2d'), k = this.dd, W = this.W, H = this.H, s = W > H ? 'h' : 'v', N = this.niv; g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = 'high';
      if (N.lieu != null) { g.setTransform(1, 0, 0, 1, 0, 0); Lieux.peindre(g, T.width, T.height, N.lieu, this.posee ? null : N.etapes[0].buts.map(b => b.k).filter(k => k === 'ancre' || k === 'bouteille')); return; }
      if (N.fond !== 'grotte') { const im = this.img[N.fond + '-' + s]; if (!im) return; const e = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * e) / 2, H - im.height * e, im.width * e, im.height * e); return; }
      const col = this.img['grotte-col-' + s], surf = this.img['grotte-surf-' + s]; if (!col || !surf) return; const z = this.cam.z, ZR = [.812, .63, .12], ZZ = 1 / ZR[2], ox = ZR[0] * ZZ / (ZZ - 1) * W, oy = ZR[1] * ZZ / (ZZ - 1) * H, e = Math.max(W / col.width, 2 * H / col.height), cw = col.width * e, chh = col.height * e;
      g.fillStyle = '#3a2a16'; g.fillRect(0, 0, W, H); g.save(); if (z < 1) { const q = ZZ ** (z - 1); g.translate(ox, oy); g.scale(q, q); g.translate(-ox, -oy); }
      const X0 = (W - cw) / 2, Y0 = -this.cam.y * (chh - H);
      // autour de la grotte, la même roche en miroir : pas de bord noir pendant l'approche
      if (z < 1) { const hp = 900 * e; if (this._roc !== col) { this._roc = col; this.roc = this.creer(9, 1); const q = this.roc.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(col, 0, 0, col.width, 14, 0, 0, 9, 1); } for (const a of [-1, 1]) { g.save(); g.translate(a < 0 ? X0 : X0 + 2 * cw, Y0); g.scale(-1, 1); g.drawImage(col, 0, 0, cw, chh); g.drawImage(this.roc, 0, -hp, cw, hp + 1); g.restore(); } g.drawImage(this.roc, X0, Y0 - hp, cw, hp + 1); g.fillStyle = 'rgba(38,22,8,.42)'; g.fillRect(X0 - cw, Y0, cw, chh); g.fillRect(X0 + cw, Y0, cw, chh); const o = g.createLinearGradient(0, Y0 - hp * .45, 0, Y0); o.addColorStop(0, 'rgba(30,18,6,.72)'); o.addColorStop(1, 'rgba(30,18,6,0)'); g.fillStyle = o; g.fillRect(X0 - cw, Y0 - hp, 3 * cw, hp); }
      g.drawImage(col, X0, Y0, cw, chh); g.restore();
      if (z < 1) { g.fillStyle = `rgba(6,24,32,${.4 * (1 - z)})`; g.fillRect(0, 0, W, H); g.save(); const q = ZZ ** z; g.translate(ox, oy); g.scale(q, q); g.translate(-ox, -oy); const f = Math.max(W / surf.width, H / surf.height); g.drawImage(surf, 0, 0, W, H); void f; g.restore(); }
    }
    _peupler(F) { this.poissons = F.poissons.map(([k, y, w, d], i) => ({ k, y, w, d, x: ((i * .37 + .15) % 1), v: .018 + (i % 3) * .007, f: i * 1.9 })); if (!this.bulles.length) for (let i = 0; i < 12; i++) this.bulles.push({ x: this.R(), y: this.R(), r: 2 + this.R() * 3.4, v: .025 + this.R() * .03, f: this.R() * 6 }); }
    /* les cases vides entourées par le plateau (les trous), pas les creux du bord */
    _trous() {
      const p = this.partie; if (!p) return []; if (this._trouP === p.on) return this._trouL; this._trouP = p.on; const L = [], vu = new Set(), file = [];
      const va = (x, y) => { if (x < -1 || y < -1 || x > p.w || y > p.h || p.a(x, y) >= 0) return; const k = (y + 1) * (p.w + 2) + x + 1; if (!vu.has(k)) { vu.add(k); file.push([x, y]); } }; va(-1, -1);
      while (file.length) { const [x, y] = file.pop(); va(x + 1, y); va(x - 1, y); va(x, y + 1); va(x, y - 1); }
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.a(x, y) < 0 && !vu.has((y + 1) * (p.w + 2) + x + 1)) L.push([x, y]); return (this._trouL = L);
    }
    /* les poissons du lieu (Lieux.LIEUX), avec leur nage : va = traverse, flotte = sur place, pose = marche un peu sur le sable */
    _nageurs(g, s, tc, seul) {
      const W = this.W, H = this.H, large = W > H * 1.05, l = Lieux.LIEUX[this.niv.lieu], cle = [W, H, this.niv.lieu].join();
      if (!this.nageurs || this.nageurs.cle !== cle) { const t = new Peintre(null, W, H, large); this.nageurs = { cle, k: t.k, L: l[large ? 'h' : 'v'].p.map(([sh, x, y, w, nage, gauche], i) => ({ sh, x: x * t.k, y: t.Y(y) * t.k, l: w * t.k, nage, d: gauche ? -1 : 1, f: i * 1.9 })) }; }
      for (const o of this.rejoints) if (!this.nageurs.L.some(f => f.r === o)) { const [x, y, w] = this._sortie(o.i, o.nom); if (o.t == null) o.t = tc; this.nageurs.L.push({ r: o, sh: o.nom, x, y, l: w, nage: /crabe|bonhomme|pelote|boussole|gousse|bouteille|amphore|gouvernail|longuevue|carte|cloche|sousmarin/.test(o.nom) ? 'fixe' : 'flotte', d: o.d || 1, f: o.i * 2, sorti: o.t }); }
      const double = f => f.sh === 'zv_tortue' || f.sh === 'zv_hippo', k = this.nageurs.k, L = this.nageurs.L, rang = L.some(double) && this._trous().length ? [...L.filter(double), null, ...L.filter(f => !double(f))] : L;
      for (const f of rang) {
        if (seul ? !(f && f.sorti != null) : f && f.sorti != null) continue;
        if (!f) { for (const [x, y] of this._trous()) g.clearRect(this.bx + x * this.c - 3, this.by + y * this.c - 3, this.c + 6, this.c + 6); continue; }
        const im = this.img['p_' + f.sh], at = im ? null : ATLAS.d[this._mue(f.sh)]; if (!im && !at) continue; let dx = 0, dy = 0, r = 0;
        if (f.nage === 'va') { f.x += f.d * (22 * k + f.l * .12) * s * (1 + this.peur * 5); if (f.x > W + f.l) f.x = -f.l; if (f.x < -f.l) f.x = W + f.l; dy = Math.sin(tc * 1.2 + f.f) * 6; r = Math.cos(tc * 1.2 + f.f) * .035; }
        else if (f.nage === 'flotte') { dx = Math.sin(tc * .45 + f.f) * 6; dy = Math.sin(tc * .8 + f.f) * 4.5; r = Math.sin(tc * .45 + f.f + 1) * .026; if (f.sorti != null) { const a = borne((tc - f.sorti) / 1.5, 0, 1); dx *= a; dy *= a; r *= a; } }
        else if (f.nage !== 'fixe') { const u = (tc / 11 + f.f) % 1; dx = 16 * (u < .38 ? 0 : u < .5 ? (u - .38) / .12 : u < .82 ? 1 : u < .94 ? (.94 - u) / .12 : 0); }
        const bat = f.nage === 'pose' || f.nage === 'fixe' ? 1 : 1 + Math.sin(tc * (5 + this.peur * 9) + f.f) * .03, w = f.l, h = w * 64 / 84; g.save(); g.translate(f.x + dx, f.y + dy); g.rotate(r * f.d); g.scale(f.d * bat, 1); if (at) { const q = w / 176; g.drawImage(this.img.pieces, at[0], at[1], at[2], at[3], -at[2] * q / 2, -at[3] * q / 2, at[2] * q, at[3] * q); } else g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
      }
    }
    /* la vieille carte du 76 : chaque étoile ramassée en allume une petite dans le décor, et une ligne les relie */
    _constellation(g, now) {
      const p = this.partie; if (!p) return; const W = this.W, H = this.H, large = W > H * 1.05, L = this.niv.constellation[large ? 'h' : 'v'], cle = [W, H].join(), b = p.buts[0]; if (!this._cons || this._cons.cle !== cle) { const t = new Peintre(null, W, H, large); this._cons = { cle, k: t.k, P: L.map(([x, y]) => [x * t.k, t.Y(y) * t.k]) }; }
      const { k, P } = this._cons, n = Math.floor((1 - this.aff[0] / b.n) * P.length + 1e-6), r = (large ? 8 : 5.6) * k; g.save(); g.lineJoin = g.lineCap = 'round';
      if (n > 1) { g.beginPath(); P.slice(0, n).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = r * .3; g.strokeStyle = '#d98a3c'; g.stroke(); }
      P.forEach(([x, y], i) => { const on = i < n, R = r * (on ? 1.12 + (this.reg.calme ? 0 : Math.sin(now / 600 + i * 1.7) * .08) : .8); g.beginPath(); for (let j = 0; j <= 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? R * .56 : R; g[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineWidth = r * .42; g.strokeStyle = on ? '#a4631c' : '#b99562'; g.stroke(); g.fillStyle = on ? '#ffd257' : '#ecd6a4'; g.fill(); }); g.restore();
    }
    _vie(now, dt) {
      const g = this.toiles.vie.getContext('2d'), k = this.dv, W = this.W, H = this.H; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); if (this.niv.constellation) this._constellation(g, now); if (this.reg.calme) return; const m = Math.min(W, H), s = dt / 1000, im = this.img.pieces, tc = now / 1000;
      if (this.niv.lieu != null) this._nageurs(g, s, tc);
      // la tortue et l'hippocampe du décor ressemblent aux bébés : derrière un trou du plateau, on ne les voit pas passer
      const doubles = f => f.k === 'tortuem' || f.k === 'hippom', rang = this.poissons.some(doubles) && this._trous().length ? [...this.poissons.filter(doubles), null, ...this.poissons.filter(f => !doubles(f))] : this.poissons;
      for (const f of rang) { if (!f) { for (const [x, y] of this._trous()) g.clearRect(this.bx + x * this.c - 3, this.by + y * this.c - 3, this.c + 6, this.c + 6); continue; }
        f.x += f.d * f.v * s * (1 + this.peur * 9); const l = f.w * m * 1.15, r = ATLAS.d['f_' + f.k], h = l * r[3] / r[2]; if (f.x * W > W + l) f.x = -l / W; if (f.x * W < -l) f.x = 1 + l / W; const x = f.x * W, y = f.y * H + Math.sin(tc * .7 + f.f) * 7, bat = 1 + Math.sin(tc * (5 + this.peur * 12) + f.f) * .035; g.save(); g.translate(x, y); g.rotate(Math.cos(tc * .7 + f.f) * .05 * f.d); g.scale(f.d * bat, 1); g.drawImage(im, r[0], r[1], r[2], r[3], -l / 2, -h / 2, l, h); g.restore(); }
      for (const b of this.bulles) { b.y -= b.v * s; if (b.y < -.03) { b.y = 1.02; b.x = this.R(); } if (this.bulleImg) g.drawImage(this.bulleImg, b.x * W + Math.sin(tc + b.f) * 6 - b.r, b.y * H - b.r, b.r * 2, b.r * 2); }
    }
  }
  return { Jeu, FONDS, NOMS, NOMS_BEBE, PAS, RYTHMES };
});
