/* Matchalot dans l'app : le chemin (lobby/, un écran peint à part), l'ouverture d'un niveau, la progression, les bulles, les gestes.
   Vient des pages d'essai (/mnt/project-files/aquamatch, page.js) : le jeu lui-même est dans moteur/, sans changement.
   Sauvegarde : ml:niv = { clef du niveau : 1 normal réussi, 2 difficile aussi } (synchronisée, synchro-cles.js : le plus avancé gagne) ;
   ml:cours = la partie en route (sur l'appareil) ; ml:su:… = pièces spéciales déjà comprises.
   Règles de Naka : 1 bulle par coup restant, de 2 à 6, une fois par difficulté ; niveau raté = on recommence avec 1 coup de plus ;
   un seul chemin et une seule progression, en normal ; la version difficile d'un niveau (de nuit, avec un changement à elle) s'ouvre dès que CE niveau est réussi, en bonus : elle ne bloque jamais la suite (Naka, 29 déc.) ; fanion, œuf, bébé tortue, pas d'étoiles, pas de vies, pas d'aides à utiliser. */
{
  const ID = 'matchalot', $id = id => document.getElementById(id), INDEX = MCL.INDEX, POISSONS = MCL.commun.POISSONS, CACHALOT = MCL.commun.CACHALOT;
  const TOUS = INDEX.flatMap(M => M.clefs), rang = clef => TOUS.indexOf(clef), toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const DOSSIER = 'matchalot/', charge1 = {}; let R = null, W = null, ecran = '', boucle = 0, attend = null;

  // ---------- la progression
  const niv = () => st.get('ml:niv', {}) || {}, fait = clef => +niv()[clef] || 0, tout = () => UNL(), denuit = clef => tout() || fait(clef) > 0, nuits = () => TOUS.reduce((a, c) => a + (fait(c) > 1), 0); // denuit : la version de nuit de ce niveau est ouverte
  // le prochain à faire : le chemin, en normal ; une fois au bout, les nuits qui restent
  const prochain = () => { for (const d of [1, 2]) { const c = TOUS.find(c => fait(c) < d); if (c) return [c, d]; } return null; };
  const mondeDe = clef => INDEX.findIndex(M => M.clefs.includes(clef)), numero = clef => rang(clef) + 1;
  // combien de niveaux réussis à la suite depuis le premier (le chemin s'ouvre dans l'ordre)
  const suite = () => { const o = niv(), i = TOUS.findIndex(c => !(+o[c] >= 1)); return i < 0 ? TOUS.length : i; };
  const cours = () => st.get('ml:cours', null);

  // ---------- réglages : ceux de l'app. Couper la musique ou les sons dans la pause change le réglage de l'app.
  const calme = () => document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reg = { get calme() { return calme(); }, ips: false, rythme: 'normale' };
  // Paramètres (dans la pause) : la force de la musique et des sons de Matchalot, de 0 à 1, une part du Volume de l'app (Réglages). À 0, c'est l'interrupteur de l'app qui se coupe : un seul réglage, jamais deux qui se contredisent.
  const force = k => { const v = +(st.get('ml:vol', null) || {})[k]; return v > 0 && v <= 1 ? v : 1; }, garde = k => v => st.set('ml:vol', Object.assign({}, st.get('ml:vol', null) || {}, { [k]: v }));
  const lecteur = () => !!(PLK && !PLPA), volume = () => (prefs().vol ?? 60) / 100;
  let musique = null;
  const sons = MCL.commun.AquaSons.creer({ coupe: !prefs().sfx, force: force('sons'), garde: garde('sons'), volume, echelle: () => musique && musique.echelle(), change: c => { prefs().sfx = !c; savePrefs(); apply(); } });

  // ---------- images
  const poissonsVus = {}, charge = src => new Promise((ok, non) => { const im = new Image(); im.onload = () => (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => ok(im)); im.onerror = () => non(new Error(src.slice(0, 60))); im.src = src; });
  const svg = (s, w, h) => 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', `<svg ${/xmlns=/.test(s.slice(0, 200)) ? '' : 'xmlns="http://www.w3.org/2000/svg" '}width="${w}" height="${h}" `)), peinte = (s, w, h) => charge(svg(s, w, h)).then(im => { const c = toile(w, h); c.getContext('2d').drawImage(im, 0, 0, w, h); return c; });
  const poisson = k => poissonsVus[k] || (poissonsVus[k] = peinte(POISSONS[k], 336, 256).then(c => { poissonsVus[k].c = c; return c; }));
  let baleine = null; const cachalot = () => baleine || (baleine = (() => { const w = CACHALOT, X = 960, Y = Math.round(960 * w.H / w.L), im = { L: w.L, H: w.H, pivot: w.pivot }; return Promise.all(w.MORCEAUX.map(m => peinte(w[m], X, Y).then(c => { im[m] = c; }))).then(() => im); })());
  const script = src => charge1[src] || (charge1[src] = new Promise((ok, non) => { const s = document.createElement('script'); s.src = DOSSIER + src; s.onload = ok; s.onerror = () => { delete charge1[src]; s.remove(); non(new Error(src)); }; document.head.append(s); }));

  // ---------- entrer dans un monde : ses données, son moteur, ses dessins
  function monde(m) {
    if (W && W.m === m) return Promise.resolve(W); const k = INDEX[m].k;
    return Promise.all([script(k + '.js'), FAP.url(DOSSIER + 'img/' + k + '.webp').then(charge)]).then(([, pieces]) => {
      const X = {}; MCL.avant(X); MCL.mondes[k](X); const local = { get: (c, d) => st.get(c.startsWith('su:') ? 'ml:' + c : c, d), set: (c, v) => st.set(c.startsWith('su:') ? 'ml:' + c : c, v) }; MCL.apres(X, local);
      if (W) quitterMonde(); const images = { pieces }, NIV = X.AquaNiveaux.NIVEAUX; musique = X.AquaMusique.creer({ ctx: () => (audio(), AM), sortie: () => mgm, chemin: 'musiques/matchalot/', prend: FAP.prend, muette: !prefs().music, force: force('musique'), garde: garde('musique'), change: v => { prefs().music = !v; savePrefs(); apply(); } });
      W = { m, k, X, images, NIV, ORDRE: X.AquaNiveaux.ORDRE, musique, D: X.AquaDessin, ATLAS: X.AquaAtlas, Lieux: X.Lieux, M: X.AquaMonde };
      const J = W.J = new X.AquaJeu.Jeu({
        toiles: { jeu: $id('mlplateau'), decor: $id('mldecor'), vie: $id('mlvie') }, creer: toile, images, sons, musique, sortir: () => montrer('menu'), suivant: suivantDe, reglages: {},
        bulles: (N, d, reste) => (fait(N.clef) >= d ? 0 : Math.max(2, Math.min(6, reste))), etoiles: N => fait(N.clef), total: () => fl,
        vibre: ms => vib(ms), annonce: t => { const v = $id('mlvoix'); if (v) v.textContent = t; }, resultat, occupe: () => !!(window.GUIDE && GUIDE.etat && GUIDE.etat()),
      });
      J.reg = reg; W.lecons = X.AquaLecons.installer(J, () => !!W && W.J === J && ecran === 'jeu' && !!J.partie); return W;
    });
  }
  function quitterMonde() { if (!W) return; W.musique.debrancher(); W.J.actif = false; W = null; musique = null; }
  const poissons = i => { const L = W.Lieux.LIEUX[i], im = W.images; return Promise.all([...[...new Set([...L.v.p, ...L.h.p].map(p => p[0]))].map(k => poisson(k).then(c => { im['p_' + k] = c; })), cachalot().then(c => { im.cachalot = c; }), W.ORDRE.some(id => W.NIV[id].lieu === i && W.NIV[id].etapes[0].buts[0].k === 'raie') && !im.raie ? peinte(POISSONS.zv_manta, 1260, 960).then(c => { im.raie = c; }) : 0]); };

  // ---------- ce qui suit un niveau réussi (N : le niveau, d : 1 normal, 2 difficile)
  const nomme = (clef, d) => 'Niveau ' + numero(clef) + (d > 1 ? ' · difficile' : ''), vers = (clef, d) => ({ nom: nomme(clef, d), va: () => ouvrir(clef, { diff: d }) });
  function suivantDe(N, d) { const s = suite1(N, d); if (d === 1 && s.va && fait(N.clef) === 1) s.nuit = { nom: 'Essayer de nuit', va: () => ouvrir(N.clef, { diff: 2 }) }; return s; } // sa nuit vient de s'ouvrir : on peut l'essayer, ou continuer
  function suite1(N, d) {
    const i = rang(N.clef), apres = TOUS[i + 1], M = INDEX[W.m], dernier = M.clefs[M.clefs.length - 1] === N.clef;
    if (d === 1) { if (dernier && apres) return { ...W.M.fin, nom: nomme(apres, 1), va: () => entrer(i + 2) }; /* un nouveau monde : on repasse par le chemin, avec son moment d'histoire */ if (apres) return vers(apres, 1); const p = prochain(); return { ...W.M.fin, ...(p ? vers(...p) : {}) }; }
    // après une nuit : la suite du chemin si le joueur y était arrivé, sinon la nuit suivante pas encore réussie
    const f = suite(); if (f <= i + 1 && f < TOUS.length) return INDEX.some(M => M.clefs[0] === TOUS[f]) ? { nom: nomme(TOUS[f], 1), va: () => entrer(f + 1) } : vers(TOUS[f], 1); const c = TOUS.slice(i + 1).concat(TOUS).find(c => fait(c) === 1); if (c) return vers(c, 2); if (f < TOUS.length) return vers(TOUS[f], 1);
    return { titre: `Les ${TOUS.length} tortues sont nées !`, mot: ['Tu as tout réussi, même de nuit.'] };
  }
  // niveau fini (et = 0 : plus de coups). Les bulles vont dans l'app, une fois par difficulté ; les bulles de temps en plus.
  function resultat(N, et, coups, bl) {
    if (!et) { st.set('ml:cours', { neuf: 1, clef: N.clef, diff: W.J.diff, essais: W.J.essais + 1 }); return; }
    st.set('ml:cours', null); const o = Object.assign({}, niv()); o[N.clef] = Math.max(et, +o[N.clef] || 0); st.set('ml:niv', o); W.lecons.vue(N.n);
    const g = dmR(ID, bl || 0); if (g) { fl += g; st.set('fl', fl); } BTPS.verser(cleTemps(N, et), ID); try { styGain(3); } catch (e) { /* sans l'histoire */ }
    if (typeof rjAdd === 'function') rjAdd(ID);
    try { const b = typeof CT !== 'undefined' && CT.niveauJoue(); if (b && CT.visible()) setTimeout(() => gToast('Une bouteille a rejoint tes bouteilles'), 900); } catch (e) { /* sans les cartes */ }
  }
  const cleTemps = (N, d) => 'ml:' + N.n + (d > 1 ? 'd' : '');

  // ---------- la page : posée par-dessus l'app, dans son propre calque
  const HTML = `<div id="mllobby"><canvas id="mlchemin" role="img"></canvas><nav aria-label="Matchalot">${[['retour', 'Retour aux jeux'], ['jouer', 'Continuer'], ['guide', 'Le guide'], ['reglages', 'Réglages'], ['dur', 'Normal ou difficile']].map(([k, n]) => `<button type="button" data-ml="${k}">${n}</button>`).join('')}</nav></div>
<section id="mljeu" hidden aria-label="Plateau de jeu"><canvas id="mldecor" aria-hidden="true"></canvas><canvas id="mlvie" aria-hidden="true"></canvas><canvas id="mlplateau" tabindex="0" role="application" aria-label="Plateau. Flèches pour se déplacer, Espace pour prendre une pièce, puis une flèche pour l’échanger."></canvas></section>
<p id="mlvoix" class="mlcache" aria-live="polite"></p><p id="mlattente" role="status">Un instant…</p><i id="mlsonde"></i>`;

  // ---------- le chemin (matchalot/lobby.js) : V = l'écran peint, gardé pendant un niveau et rendu en quittant Matchalot
  let V = null, chemin = null, tour = 0, arrivee = 0, dernier = [0, 0], faites = new Set(), mesure = ''; // dernier = [niveaux réussis à la suite, nuits réussies] ; faites : les numéros des nuits réussies
  const calque = () => $id('mlchemin'), polices = () => Promise.race([Promise.all(['700 20px Fraunces', '700 16px "Nunito Sans"', '800 16px "Nunito Sans"'].map(f => document.fonts.load(f))).catch(() => { }), new Promise(ok => setTimeout(ok, 2500))]);
  const charger = () => chemin || (chemin = script('lobby.js').then(() => { brancher(); return Promise.all([MCL.lobby.prete(), polices()]); }).catch(e => { chemin = null; throw e; }));
  const marges = () => { const s = getComputedStyle($id('mlsonde')); return { h: parseFloat(s.paddingTop) || 0, b: Math.max(parseFloat(s.paddingBottom) || 0, window.NBGARDE ? NBGARDE.nb() : 0) }; }; // en bas : la barre de navigation du téléphone
  function etat() {
    const e = new MCL.lobby.Etat({ expe: 'bientot' }), lit = (k, get, set) => Object.defineProperty(e, k, { get, set });
    lit('faits', () => dernier[0]); lit('dur', () => dernier[1]); lit('nuits', () => faites); lit('bulles', () => FLX()); lit('musique', () => !!prefs().music, v => { prefs().music = !!v; savePrefs(); apply(); }); lit('sons', () => !sons.muet(), v => { if (sons.muet() === !!v) sons.couper(); }); return e;
  }
  function tailler() { const A = innerWidth, H = innerHeight, d = Math.min(2.5, devicePixelRatio || 1), m = marges(), cle = [A, H, d, m.h, m.b].join(); if (!V || !A || !H || cle === mesure) return; mesure = cle; const c = calque(); c.width = Math.round(A * d); c.height = Math.round(H * d); V.marges = m; V.taille(A, H, d); }
  const dire = () => { const c = calque(); if (c) c.setAttribute('aria-label', `Le chemin : ${dernier[0]} niveaux réussis sur ${TOUS.length}` + (dernier[1] ? `, ${dernier[1]} en difficile` : '')); };
  /* arriver sur le chemin. nuit : le joueur vient de ce niveau de nuit (son numéro), le chemin reste de nuit, là. n : le niveau que le chemin doit montrer (sinon, le prochain) */
  function arriver(nuit, n) {
    attente(V ? '' : 'Un instant…'); const tic = ++arrivee; return charger().then(() => {
      if (!R || ecran !== 'menu' || tic !== arrivee) return; attente(''); const L = MCL.lobby, avant = dernier; dernier = [suite(), nuits()]; faites = new Set(TOUS.flatMap((c, i) => (fait(c) > 1 ? [i + 1] : []))); nuit = nuit && denuit(TOUS[nuit - 1]) ? nuit : 0; dire();
      if (!V) { V = new L.Vue(etat(), { calme: calme() }); const dit = V.dit; V.dit = function (s) { if (!s) return; dit.call(this, s); const v = $id('mlvoix'); if (v) v.textContent = s; }; V.nuit = !!nuit; if (nuit) V.mer.ici = nuit; mesure = ''; tailler(); }
      else {
        const bouge = V.anim.length; V.calme = calme(); V.gd = V.recit = V.fen = V.toast = null; V.anim = []; V.vy = 0; V.rideau = V.voileA = 0; V.doigt = V.sur = null; if (V.mode !== 'plongee') { V.mode = 'plongee'; V.mont = 0; }
        if (nuit) V.mer.ici = nuit; if (V.nuit !== !!nuit) { V.nuit = !!nuit; mesure = ''; } const m = mesure; tailler(); const p = n || V.mer.prochain(V.nuit); if (m === mesure && p && (n || avant[0] !== dernier[0] || avant[1] !== dernier[1])) ensuite = () => V.va(V.butNiveau(p)); /* après la première image : le temps a repris */ else if (bouge && p) V.sy = V.butNiveau(p);
      }
      glisser(); if (!tiede) { tiede = 1; setTimeout(prevoir, 1500); }
    }, rate);
  }
  /* pendant que le joueur regarde le chemin : le monde du prochain niveau arrive déjà */
  let tiede = 0; function prevoir() { const p = R && prochain(); if (!p) return; const k = INDEX[mondeDe(p[0])].k; script(k + '.js').catch(() => { }); FAP.url(DOSSIER + 'img/' + k + '.webp').then(u => { new Image().src = u; }).catch(() => { }); FAP.reste(['matchalot/', 'musiques/matchalot/']); }
  /* un nouveau monde commence sur le chemin : on y descend, puis Zeni raconte (lobby/c1.js, jouer) */
  function entrer(n) { montrer('menu', n); charger().then(() => setTimeout(() => { if (R && ecran === 'menu' && V && !V.recit && !V.gd && !V.fen) V.jouer(n, 1); }, calme() ? 60 : 900)); }
  /* sous le doigt et pendant l'élan, toutes les images de l'écran (120 par seconde s'il le peut) ; au repos, 60 au plus, pour ne pas chauffer */
  let ensuite = null;
  function glisser() {
    if (tour || ecran !== 'menu' || !V || document.hidden) return; const c = calque(), g = c.getContext('2d', { alpha: false }), I = window.CalmosIPS, pause = 1000 / Math.min(60, I ? I.get() : 60) - 3; let vue = 0; if (I) I.libre(1);
    const pas = ms => { tour = requestAnimationFrame(pas); if (!V) return; const vif = V.doigt || V.anim.length || Math.abs(V.vy) > 4 || (V.gd && Math.abs(V.gd.vy) > 4); if (!vif && ms - vue < pause) return; vue = ms; V.image(g, ms / 1000 + 10); if (ensuite) { const f = ensuite; ensuite = null; f(); } V.travail(4); }; tour = requestAnimationFrame(pas);
  }
  function poser() { cancelAnimationFrame(tour); tour = 0; if (window.CalmosIPS) CalmosIPS.libre(0); if (V) { V.doigt = V.sur = null; V.vy = 0; } }
  const LECONS = new RegExp('^tj:((' + INDEX.map(M => M.k).join('|') + '):.+)');
  /* « Revoir les leçons » : celles déjà vues reviennent, dans tous les mondes */
  function revoir() { for (const k of Object.keys(localStorage)) { const m = LECONS.exec(k); if (m) { TJ.revoir(m[1]); st.set('tja:' + m[1], ''); } } for (const s of ['per', 'duo']) st.set('ml:su:' + s, 0); return TJ.coupe() ? 'Les tutoriels sont éteints dans Réglages.' : 'C’est prêt : ouvre un niveau.'; }
  function brancher() { Object.assign(MCL.lobby.APP, { jouer: (n, d) => ouvrir(TOUS[n - 1], { diff: d }), sortir: partir, tout, revoir }); }

  // ---------- d'un écran à l'autre
  const attente = t => { const a = $id('mlattente'); if (a) { a.hidden = !t; a.textContent = t || ''; } };
  const rate = () => attente('Le jeu n’est pas arrivé. Vérifie ta connexion, puis rouvre Matchalot.');
  function montrer(e, n) {
    if (!R) return; ecran = e; $id('mllobby').hidden = e !== 'menu'; $id('mljeu').hidden = e !== 'jeu'; mlMu.on = e === 'jeu'; apply();
    if (e === 'menu') { garder(); const nuit = W && W.J.diff === 2 && W.J.partie ? numero(W.J.niv.clef) : 0; if (W) { W.J.actif = false; W.musique.arreter(); } cancelAnimationFrame(boucle); boucle = 0; voiler(); attend = null; arriver(n ? 0 : nuit, n); } else { poser(); mesurer(); tourner(); $id('mlplateau').focus({ preventScroll: true }); }
  }
  function ouvrir(clef, opt) {
    const m = mondeDe(clef); if (m < 0 || !R) return; opt = opt || {}; attend = clef; if (ecran !== 'jeu') attente('Un instant…');
    monde(m).then(() => { const N = Object.values(W.NIV).find(N => N.clef === clef); return poissons(N.lieu).catch(() => { }).then(() => {
      if (attend !== clef || !R || !W || W.m !== m) return; attente(''); const J = W.J; mesurer(true); J.partie = null; let o = { diff: opt.diff === 2 && denuit(clef) ? 2 : 1 }; const Z = (o.diff > 1 && N.difficile) || N; /* le plateau de nuit est le sien */ const q = cours();
      if (q && q.clef === clef && (q.diff || 1) === o.diff) { if (q.neuf) o.essais = q.essais; else if (q.defis === (Z === N ? 5 : 6) + (N.version || 0) * 10 && q.id === N.id && q.sous === N.sous && !!q.temps === !!Z.etapes[0].grilles.v.temps) o = q; }
      if (fait(clef) && TJ.vu(W.lecons.cle(N.n)) === 0) W.lecons.vue(N.n); if (o !== q && !o.essais && o.diff === 1 && W.lecons.active(N.n)) o.graine = N.graines[innerWidth > innerHeight ? 'h' : 'v'];
      J.lancer(N, o); J.decorSale = true; montrer('jeu'); sons.reveille(); sons.volume(volume()); if (!lecteur()) musique.jouer(N.musique); if (typeof rjAdd === 'function') rjAdd(ID);
      const s = W.NIV[W.ORDRE[W.ORDRE.indexOf(N.id) + 1]]; if (s) poissons(s.lieu).catch(() => { });
    }); }).catch(rate);
  }
  // la partie en route est gardée quand on part : même graine, mêmes coups
  function garder() { if (!W || ecran === '' || !W.J.partie || W.J.fin || W.J.bouquetOn || !W.J.journal.length || W.J.partie.gagne()) return; st.set('ml:cours', Object.assign({ clef: W.J.niv.clef }, W.J.etat())); }
  let taille = ''; function mesurer(force) { const A = innerWidth, H = innerHeight, d = devicePixelRatio || 1, { h, b } = marges(), cle = [A, H, d, h, b].join(); if (!W || !A || !H || (cle === taille && !force)) return; taille = cle; W.J.annule(); W.J.taille(A, H, d, { h, b }); }
  function tourner() { if (boucle || ecran !== 'jeu' || document.hidden) return; let t0 = 0; const pas = t => { boucle = requestAnimationFrame(pas); if (!W || !R) return; const J = W.J; if (!J.partie) return; /* un autre monde arrive */ J.image(t); voiler(); if (t0 && !J.pause && !J.fin && J.partie) BTPS.tic(cleTemps(J.niv, J.diff), Math.min(1, (t - t0) / 1000)); t0 = t; }; boucle = requestAnimationFrame(pas); }
  // un panneau est ouvert (pause, réussi, plus de coups) : la bulle de Zeni attend derrière. guide.js reconnaît la classe plo.
  const voile = document.createElement('i'); voile.className = 'plo'; voile.style.display = 'none'; let voileMis = false;
  function voiler() { const v = ecran === 'jeu' && !!W && !!(W.J.pause || W.J.fin); if (v !== voileMis) { voileMis = v; if (v) document.body.append(voile); else voile.remove(); } }

  // ---------- la touche Retour : ferme une fenêtre, ouvre ou referme la pause, ou revient aux jeux
  const retour = () => { if (ecran === 'menu' && V) { if (V.fen) { V.ferme(); return true; } if (V.recit) { V.fini(false); return true; } if (V.gd) { V.fermeGuide(); return true; } if (V.mode === 'expedition') { V.changer('plongee'); return true; } } if (ecran === 'jeu' && W) { if (W.J.fin) montrer('menu'); else W.J.action('pause'); return true; } partir(); return true; };
  const partir = () => { fermer(); home(); };
  function surVisible() { if (!R) return; if (document.hidden) { cancelAnimationFrame(boucle); boucle = 0; poser(); if (W) W.J.annule(); garder(); sons.dort(); } else { sons.reveille(); tourner(); glisser(); } }
  function surTaille() { if (!R) return; if (ecran === 'jeu') mesurer(); else tailler(); }
  function surToucher() { if (!R) return; sons.reveille(); if (ecran === 'jeu' && W && !lecteur()) W.musique.reveil(); }

  function ouvrirApp(o) {
    if (R) return; R = document.createElement('section'); R.id = 'mla'; R.innerHTML = HTML; if (!$id('mlcss')) { const s = document.createElement('style'); s.id = 'mlcss'; s.textContent = MCL.CSS; document.head.append(s); } document.body.append(R); taille = mesure = ''; ecran = '';
    const q = cours(), p = q && TOUS.includes(q.clef) && (q.diff !== 2 || denuit(q.clef)) ? [q.clef, q.diff || 1] : prochain(); R.bk = window.__calmosBack; window.__calmosBack = retour;
    document.addEventListener('visibilitychange', surVisible); addEventListener('resize', surTaille); for (const n of ['pointerdown', 'pointerup', 'keydown']) addEventListener(n, surToucher, true);
    // le chemin : un doigt, la molette, les flèches, et des boutons pour qui n'a pas de doigt
    { const C = $id('mlchemin'); let d = null; const fin = e => { if (e.pointerId !== d) return false; d = null; return !!V; };
      C.addEventListener('pointerdown', e => { if (!V || d !== null || (e.pointerType === 'mouse' && e.button)) return; d = e.pointerId; try { C.setPointerCapture(d); } catch (x) { /* déjà parti */ } V.appui(e.clientX, e.clientY); });
      C.addEventListener('pointermove', e => { if (V && e.pointerId === d) V.glisse(e.clientX, e.clientY, e.timeStamp / 1000); }); C.addEventListener('pointerup', e => { if (fin(e)) V.lache(); });
      for (const n of ['pointercancel', 'lostpointercapture']) C.addEventListener(n, e => { if (fin(e)) V.doigt = V.sur = null; });
      C.addEventListener('wheel', e => { if (V) { e.preventDefault(); V.molette((e.deltaY || e.deltaX) / V.k); } }, { passive: false }); C.addEventListener('contextmenu', e => e.preventDefault());
      const FAIS = { retour: () => retour(), jouer: () => { const n = V.nuit && V.mer.prochain(true); if (V.recit) V.fini(true); else if (n) V.jouer(n, 2); else V.jouer(V.mer.prochain() || 1); }, guide: () => (V.gd ? V.fermeGuide() : V.ouvreGuide()), reglages: () => V.reglages(), dur: () => (V.mer.unDur ? V.regler(!V.nuit) : V.dit(V.mer.motDur)) };
      for (const b of R.querySelectorAll('[data-ml]')) b.onclick = () => { if (V || b.dataset.ml === 'retour') FAIS[b.dataset.ml](); }; }
    // un seul doigt à la fois, sur toute la surface
    const P = $id('mlplateau'); let doigt = null; const J = () => W && W.J;
    P.addEventListener('pointerdown', e => { if (!W || doigt !== null || (e.pointerType === 'mouse' && e.button)) return; doigt = e.pointerId; try { P.setPointerCapture(e.pointerId); } catch (x) { /* déjà parti */ } J().curseur = -1; J().appui(e.clientX, e.clientY); });
    P.addEventListener('pointermove', e => { if (W && e.pointerId === doigt) J().glisse(e.clientX, e.clientY); });
    P.addEventListener('pointerup', e => { if (e.pointerId === doigt) { doigt = null; if (W) J().lache(e.clientX, e.clientY); } });
    for (const n of ['pointercancel', 'lostpointercapture']) P.addEventListener(n, e => { if (e.pointerId === doigt) { doigt = null; if (W) J().annule(); } });
    P.addEventListener('contextmenu', e => e.preventDefault());
    const GESTES = { bougerGauche: 'gauche', bougerDroite: 'droite', monter: 'haut', descendre: 'bas', sauter: 'ok', valider: 'ok' };
    R.stop = Input.sur(Object.keys(GESTES), (a, i) => { if (ecran === 'menu' && V && (a === 'monter' || a === 'descendre')) return V.molette(a === 'monter' ? -90 : 90); if (ecran !== 'jeu' || !W) return; if (i && i.evt && i.evt.preventDefault) i.evt.preventDefault(); W.J.action(GESTES[a]); }, { sources: ['clavier'] });
    // ▶ de « Derniers jeux » : tout de suite dans le niveau ; le chemin attendra le retour
    if (sons.muet() === !!prefs().sfx) sons.couper(!prefs().sfx, true); // coupés ou remis dans les Réglages de l'app entre-temps
    sons.prepare(); if (o && o.jouer) { const s = p || [TOUS[0], 1]; $id('mllobby').hidden = true; polices().then(() => { if (R && !ecran) ouvrir(s[0], { diff: s[1] }); }); } else { ecran = 'menu'; mlMu.on = false; arriver(q && q.diff === 2 ? numero(q.clef) : 0); }
  }
  function fermer() {
    if (!R) return; garder(); poser(); if (V) { V.arrete(); V = null; } if (chemin && MCL.lobby) MCL.lobby.oublie(); chemin = null; cancelAnimationFrame(boucle); boucle = 0; attend = null; ecran = ''; voiler(); quitterMonde(); mlMu.on = false; apply(); sons.dort(); if (R.stop) R.stop(); if (window.__calmosBack === retour) window.__calmosBack = R.bk; R.remove(); R = null;
    document.removeEventListener('visibilitychange', surVisible); removeEventListener('resize', surTaille); for (const n of ['pointerdown', 'pointerup', 'keydown']) removeEventListener(n, surToucher, true);
  }
  // reglages() : le volume ou les sons viennent de changer dans l'app
  Object.assign(MCL, { ouvrir: ouvrirApp, fermer, ouvertMaintenant: () => !!R, essai: { J: () => W && W.J, W: () => W, ouvrir, TOUS, ecran: () => ecran, V: () => V, relire: () => { if (ecran === 'menu') { if (V) V.arrete(); V = null; arriver(); } } } });
}
