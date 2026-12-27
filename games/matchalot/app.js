/* Matchalot dans l'app : la carte de la plongée (six mondes, 120 niveaux), l'ouverture d'un niveau, la progression, les bulles, les gestes.
   Vient des pages d'essai (/mnt/project-files/aquamatch, page.js) : le jeu lui-même est dans moteur/, sans changement.
   Sauvegarde : ml:niv = { clef du niveau : 1 normal réussi, 2 difficile aussi } (synchronisée, synchro-cles.js : le plus avancé gagne) ;
   ml:cours = la partie en route (sur l'appareil) ; ml:su:… = pièces spéciales déjà comprises.
   Règles de Naka : 1 bulle par coup restant, de 2 à 6, une fois par difficulté ; niveau raté = on recommence avec 1 coup de plus ;
   le difficile s'ouvre quand les 120 niveaux sont réussis ; fanion, œuf, bébé tortue, pas d'étoiles, pas de vies, pas d'aides à utiliser. */
{
  const ID = 'matchalot', $id = id => document.getElementById(id), INDEX = MCL.INDEX, POISSONS = MCL.commun.POISSONS, CACHALOT = MCL.commun.CACHALOT;
  const TOUS = INDEX.flatMap(M => M.clefs), rang = clef => TOUS.indexOf(clef), toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const DOSSIER = 'matchalot/', charge1 = {}; let R = null, W = null, ecran = '', boucle = 0, attend = null, hautMenu = 0;

  // ---------- la progression
  const niv = () => st.get('ml:niv', {}) || {}, fait = clef => +niv()[clef] || 0, tout = () => UNL(), normaux = () => TOUS.filter(c => fait(c) > 0).length, dur = () => tout() || TOUS.every(c => fait(c) > 0);
  const ouvert = i => i === 0 || tout() || fait(TOUS[i]) > 0 || fait(TOUS[i - 1]) > 0;
  // le prochain à faire : d'abord tout en normal, puis tout en difficile
  const prochain = () => { for (const d of dur() ? [1, 2] : [1]) { const c = TOUS.find(c => fait(c) < d); if (c) return [c, d]; } return null; };
  const mondeDe = clef => INDEX.findIndex(M => M.clefs.includes(clef)), numero = clef => rang(clef) + 1;
  const cours = () => st.get('ml:cours', null);

  // ---------- réglages : ceux de l'app. Couper la musique ou les sons dans la pause change le réglage de l'app.
  const calme = () => document.body.classList.contains('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reg = { get calme() { return calme(); }, ips: false, rythme: 'normale' };
  const lecteur = () => !!(PLK && !PLPA), volume = () => (prefs().vol ?? 60) / 100;
  let musique = null;
  const sons = MCL.commun.AquaSons.creer({ coupe: !prefs().sfx, volume, echelle: () => musique && musique.echelle(), change: c => { prefs().sfx = !c; savePrefs(); apply(); } });

  // ---------- images
  const poissonsVus = {}, charge = src => new Promise((ok, non) => { const im = new Image(); im.onload = () => (im.decode ? im.decode().catch(() => { }) : Promise.resolve()).then(() => ok(im)); im.onerror = () => non(new Error(src.slice(0, 60))); im.src = src; });
  const svg = (s, w, h) => 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', `<svg ${/xmlns=/.test(s.slice(0, 200)) ? '' : 'xmlns="http://www.w3.org/2000/svg" '}width="${w}" height="${h}" `)), peinte = (s, w, h) => charge(svg(s, w, h)).then(im => { const c = toile(w, h); c.getContext('2d').drawImage(im, 0, 0, w, h); return c; });
  const poisson = k => poissonsVus[k] || (poissonsVus[k] = peinte(POISSONS[k], 336, 256).then(c => { poissonsVus[k].c = c; return c; }));
  let baleine = null; const cachalot = () => baleine || (baleine = (() => { const w = CACHALOT, X = 960, Y = Math.round(960 * w.H / w.L), im = { L: w.L, H: w.H, pivot: w.pivot }; return Promise.all(w.MORCEAUX.map(m => peinte(w[m], X, Y).then(c => { im[m] = c; }))).then(() => im); })());
  const script = src => charge1[src] || (charge1[src] = new Promise((ok, non) => { const s = document.createElement('script'); s.src = DOSSIER + src; s.onload = ok; s.onerror = () => { delete charge1[src]; s.remove(); non(new Error(src)); }; document.head.append(s); }));

  // ---------- entrer dans un monde : ses données, son moteur, ses dessins
  function monde(m) {
    if (W && W.m === m) return Promise.resolve(W); const k = INDEX[m].k;
    return Promise.all([script(k + '.js'), charge(DOSSIER + 'img/' + k + '.webp')]).then(([, pieces]) => {
      const X = {}; MCL.avant(X); MCL.mondes[k](X); const local = { get: (c, d) => st.get(c.startsWith('su:') ? 'ml:' + c : c, d), set: (c, v) => st.set(c.startsWith('su:') ? 'ml:' + c : c, v) }; MCL.apres(X, local);
      if (W) quitterMonde(); const images = { pieces }, NIV = X.AquaNiveaux.NIVEAUX; musique = X.AquaMusique.creer({ ctx: () => sons.ctx(), sortie: () => sons.sortie(), chemin: 'musiques/matchalot/', muette: !prefs().music, change: v => { prefs().music = !v; savePrefs(); apply(); } });
      W = { m, k, X, images, NIV, ORDRE: X.AquaNiveaux.ORDRE, musique, D: X.AquaDessin, ATLAS: X.AquaAtlas, Lieux: X.Lieux, M: X.AquaMonde };
      const J = W.J = new X.AquaJeu.Jeu({
        toiles: { jeu: $id('mlplateau'), decor: $id('mldecor'), vie: $id('mlvie') }, creer: toile, images, sons, musique, sortir: () => montrer('menu'), suivant: suivantDe, reglages: {},
        bulles: (N, d, reste) => (fait(N.clef) >= d ? 0 : Math.max(2, Math.min(6, reste))), etoiles: N => fait(N.clef), total: () => fl,
        vibre: ms => vib(ms), annonce: t => { const v = $id('mlvoix'); if (v) v.textContent = t; }, resultat, occupe: () => !!(window.GUIDE && GUIDE.etat && GUIDE.etat()) || !!document.querySelector('#mla dialog[open]'),
      });
      J.reg = reg; W.lecons = X.AquaLecons.installer(J, () => !!W && W.J === J && ecran === 'jeu' && !!J.partie); return W;
    });
  }
  function quitterMonde() { if (!W) return; W.musique.arreter(); W.J.actif = false; W = null; musique = null; }
  const poissons = i => { const L = W.Lieux.LIEUX[i], im = W.images; return Promise.all([...[...new Set([...L.v.p, ...L.h.p].map(p => p[0]))].map(k => poisson(k).then(c => { im['p_' + k] = c; })), cachalot().then(c => { im.cachalot = c; }), W.ORDRE.some(id => W.NIV[id].lieu === i && W.NIV[id].etapes[0].buts[0].k === 'raie') && !im.raie ? peinte(POISSONS.zv_manta, 1260, 960).then(c => { im.raie = c; }) : 0]); };

  // ---------- ce qui suit un niveau réussi (N : le niveau, d : 1 normal, 2 difficile)
  const DIFF = ['', 'difficile'], nomme = (clef, d) => 'Niveau ' + numero(clef) + (d > 1 ? ' · ' + DIFF[d - 1] : ''), vers = (clef, d) => ({ nom: nomme(clef, d), va: () => ouvrir(clef, { diff: d }) });
  function suivantDe(N, d) {
    const i = rang(N.clef), apres = TOUS[i + 1], M = INDEX[W.m], dernier = M.clefs[M.clefs.length - 1] === N.clef;
    if (d === 1) { if (dernier && apres) return { ...W.M.fin, ...vers(apres, 1) }; if (apres) return vers(apres, 1); const p = prochain(); return { ...W.M.fin, ...(p ? vers(...p) : {}) }; }
    const c = [...TOUS.slice(i + 1), ...TOUS.slice(0, i)].find(c => fait(c) < d); if (c) return vers(c, d);
    return { titre: `Les ${TOUS.length} tortues sont nées !`, mot: ['Tu as tout réussi, même le difficile.'] };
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
  const HTML = `<div id="mlmenu"><canvas id="mlfond" aria-hidden="true"></canvas>
<div class="mltop"><button id="mlretour" type="button" aria-label="Retour aux jeux"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.500 6.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span id="mlbulles"></span></div>
<header><h1>Matchalot</h1><p id="mltitre"></p><button id="mlsuite" type="button">Commencer</button><p id="mltotal"></p></header>
<div id="mlmondes" role="tablist" aria-label="Les mondes de la plongée"></div>
<div id="mlniveaux" role="tabpanel"></div>
<nav><button id="mlb-pieces" type="button">Les pièces spéciales</button><button id="mlb-revoir" type="button">Revoir les leçons</button></nav></div>
<section id="mljeu" hidden aria-label="Plateau de jeu"><canvas id="mldecor" aria-hidden="true"></canvas><canvas id="mlvie" aria-hidden="true"></canvas><canvas id="mlplateau" tabindex="0" role="application" aria-label="Plateau. Flèches pour se déplacer, Espace pour prendre une pièce, puis une flèche pour l’échanger."></canvas></section>
<p id="mlvoix" class="mlcache" aria-live="polite"></p><p id="mlattente" role="status">Un instant…</p>
<dialog id="mld-pieces" aria-labelledby="mlt-pieces"><h2 id="mlt-pieces">Les pièces spéciales</h2><div class="corps"><ul id="mlliste"></ul><p class="note">Pour lancer une pièce spéciale : touche-la deux fois, échange-la, ou aligne-la. Deux spéciales échangées se combinent.</p></div><button class="plein" type="button" data-ferme>Fermer</button></dialog>
<dialog id="mld-choix" aria-labelledby="mlt-choix"><h2 id="mlt-choix"></h2><p id="mls-choix" class="note"></p><div id="mlchoix"></div><button type="button" data-ferme>Fermer</button></dialog><i id="mlsonde"></i>`;
  const onglet = { m: 0 };

  // ---------- la carte : un monde à la fois, une carte par niveau avec son décor et la forme de son plateau
  const signe = nom => { const c = toile(72, 72), r = W.ATLAS.d[nom]; c.getContext('2d').drawImage(W.images.pieces, r[0], r[1], r[2], r[3], 0, 0, 72, 72); c.setAttribute('aria-hidden', 'true'); return c; };
  const signesDe = clef => { const e = fait(clef); return e > 1 ? ['sfanion', 'seclos'] : e ? (dur() ? ['sfanion', 'soeuf'] : ['sfanion']) : []; }, ditSignes = clef => { const e = fait(clef); return e > 1 ? 'Normal et difficile réussis' : e ? (dur() ? 'Normal réussi, difficile à faire' : 'Normal réussi') : 'Pas encore réussi'; };
  const CADENAS = '<svg class="mlcad" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><rect x="5" y="10.500" width="14" height="10" rx="3.500" fill="currentColor"/></svg>';
  const VW = 170, VH = 190;
  function vignette(c, N) {
    const { Lieux, D, ATLAS, images, J } = W, AquaMoteur = W.X.AquaMoteur;
    const k = Math.min(2, devicePixelRatio || 1); c.width = VW * k; c.height = VH * k; const g = c.getContext('2d'); Lieux.peindre(g, c.width, c.height, N.lieu); g.setTransform(1, 0, 0, 1, 0, 0);
    const e = N.etapes[0], G = e.grilles.v, w = G.plateau[0].length, h = G.plateau.length, P = new AquaMoteur.Partie({ ...G, sortes: e.sortes, buts: e.buts }, 5), q = Math.min(104 / w, 128 / h), L = D.boucles(w, h, P.on); g.scale(k, k); g.translate((VW - q * w) / 2, 14 + (128 - q * h) / 2);
    const bord = (d, coul, dy) => { g.save(); g.translate(0, dy || 0); g.beginPath(); for (const B of L) { D.lisse(B, q, d, Math.min(4, q * .4), 1).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); } g.fillStyle = coul; g.fill('evenodd'); g.restore(); };
    bord(4, '#3a221088', 2); bord(4, '#6b4a24'); bord(3, '#ecd09a'); bord(.6, '#287d8e'); g.imageSmoothingQuality = 'high';
    const pose = (nom, x, y) => { const r = ATLAS.d[N.dessins && N.dessins[nom] || nom], z = q * r[2] / ATLAS.case, h = q * r[3] / ATLAS.case; g.drawImage(images.pieces, r[0], r[1], r[2], r[3], x - z / 2, y - h / 2, z, h); };
    // ce qui se tient : les liens des guirlandes, puis le rideau d'un seul tenant
    const S = P.p.map((o, i) => o && o.o === 'gousse' && [o.l, P.x(i), P.y(i)]).filter(Boolean); g.lineCap = 'round'; for (const [l, k, f] of N.fils ? N.fils.flatMap((c, i) => [[.2, c[0], i], [.1, c[1], i]]) : [[.2, '#5c5618'], [.12, '#b9a23a']]) { g.lineWidth = q * l; g.strokeStyle = k; g.beginPath(); for (const a of S) for (const b of S) if ((f == null || (a[0] - 1) % N.fils.length === f) && a[0] === b[0] && Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) === 1) { g.moveTo((a[1] + .5) * q, (a[2] + .5) * q); g.lineTo((b[1] + .5) * q, (b[2] + .5) * q); } g.stroke(); }
    const crans = {}; P.p.forEach((o, i) => { if (o && o.o === 'rideau') (crans[P.y(i)] = crans[P.y(i)] || []).push(P.x(i)); });
    if (N.sillage) { g.beginPath(); for (const B of D.boucles(w, h, P.nacre.map(n => n > 0))) { D.lisse(B, q, -.6, q * .4, 1).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); } g.fillStyle = 'rgba(240,234,255,.8)'; g.fill('evenodd'); } else P.nacre.forEach((n, i) => { if (n) pose('nacre1', (P.x(i) + .5) * q, (P.y(i) + .5) * q); });
    const tache = (S, e, coul) => { g.beginPath(); for (const B of D.boucles(w, h, S)) { D.lisse(B, q, e, q * .45, 1).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); } g.fillStyle = coul; g.fill('evenodd'); };
    if (N.nuage) { const S = P.p.map(o => !!o && o.o === 'encre'); tache(S, .3, '#2c2166'); const z = g.createLinearGradient(0, h * q * .4, w * q * .4, h * q); z.addColorStop(0, '#6257b8'); z.addColorStop(.5, '#443c98'); z.addColorStop(1, '#2f2e7c'); tache(S, -1.2, z); }
    P.p.forEach((o, i) => {
      if (N.nuage && o && o.o === 'encre') return; if (!o || (o.t === 'g' && o.i !== i) || o.o === 'rideau') return; if (o.t === 'g') { if (o.g === 'crabe') pose('vieux0', (P.x(i) + 1.5) * q, (P.y(i) + 1) * q); else if (o.g === 'geante') { const X = (P.x(i) + 1.5) * q, Y = (P.y(i) + 1.5) * q; pose('coqb', X, Y); g.save(); g.translate(X, Y); J._couvercle(g, 0, q, 1); g.restore(); } else pose(o.g === 'narval' ? 'narval' : N.trio ? N.trio[P.p.filter((z, k) => z && z.t === 'g' && z.i === k && k < i).length % N.trio.length] + '0' : o.g + (N.amie && i === P.niveau.plateau.join('').lastIndexOf('J') ? 'b0' : '0'), (P.x(i) + 1) * q, (P.y(i) + 1) * q); return; } const X = (P.x(i) + .5) * q, Y = (P.y(i) + .5) * q; if (o.o === 'petits') { pose('mini0', X - q * .2, Y - q * .2); pose('mini1', X + q * .2, Y + q * .2); return; } if (o.o === 'tige') { pose('pied', X, Y); pose('tete0', X, Y); return; } { const k = J._nom0(o), V = N.varie && N.varie[k]; pose(V ? V[o.l ? (o.l - 1) % V.length : (o.id * 7 % 11) % V.length] : k, X, Y); } if (o.o === 'anemone') { if (P.clown === i) pose('clown', X, Y - q * (N.dessins ? .22 : .12)); pose(N.varie && N.varie.anemav ? N.varie.anemav[(o.id * 7 % 11) % N.varie.anemav.length] : 'anemav', X, Y); } if (P.verrou[i]) { const k = { g: 'glace', w: 'algue', f: 'filet' }[P.verrou[i]], V = N.varie && N.varie[k]; pose(V ? V[(i * 7 % 11) % V.length] : k, X, Y); }
    });
    if (P.ombre.some(Boolean)) tache(P.ombre, -.4, 'rgba(26,28,88,.66)');
    if (P.niveau.objet && ATLAS.d[e.buts[0].k]) pose(e.buts[0].k, P.niveau.objet[0] * q, (P.niveau.objet[1] - P.niveau.objet[2] / 2) * q);
    if (N.voile) { const Y = Object.keys(crans).map(Number), y0 = Math.min(...Y), x0 = Math.min(...crans[y0]), l = Math.max(...crans[y0]) + 1 - x0; g.save(); g.beginPath(); for (const B of L) { D.lisse(B, q, .6, Math.min(4, q * .4), 1).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); } g.clip(); g.beginPath(); g.rect(-9, y0 * q, w * q + 18, h * q); g.clip(); g.translate(x0 * q, y0 * q); J._toile(g, l, Math.max(...Y) + 1 - y0, q); J._vergue(g, 0, l * q, 0, q * .4, q); g.restore(); return; }
    for (const y in crans) { const x0 = Math.min(...crans[y]), x1 = Math.max(...crans[y]) + 1; g.save(); g.translate(x0 * q, y * q); g.fillStyle = '#4c4d1e'; g.fillRect(0, q * .2, (x1 - x0) * q, q * .8); J._algues(g, (x1 - x0) * q, q, q, +y, q * .42); g.restore(); }
  }
  function but(N) {
    if (N.texte) return N.texte; const e = N.etapes[0], b = e.buts[0], n = new W.X.AquaMoteur.Partie({ ...e.grilles.v, sortes: e.sortes, buts: e.buts }, 1).choses(), s = n > 1 ? 1 : 0, A = W.X.AquaJeu;
    if (b.t === 'bebe' && !b.k) return n + ' ' + A.NOMS_BEBE[N.bebe].split(' ').map(x => x + (s ? 's' : '')).join(' ') + ' à ramener'; if (b.t === 'objet') return '1 ' + b.k + ' à dégager'; if (b.t === 'loutre') return '2 loutres à réunir';
    const m = N.mots ? N.mots[s] : A.NOMS[b.t === 'piece' || b.t === 'verrou' ? b.k : b.t === 'bebe' ? b.k : b.t][s]; return n + ' ' + m + (b.t === 'piece' ? ' à récolter' : b.t === 'huitre' ? ' à ouvrir' : b.t === 'bebe' ? ' à descendre' : '');
  }
  function onglets() {
    $id('mlmondes').replaceChildren(...INDEX.map((M, m) => { const b = document.createElement('button'), n = M.clefs.filter(c => fait(c) > 0).length, o = ouvert(rang(M.clefs[0])); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', m === onglet.m); b.className = (m === onglet.m ? 'on' : '') + (o ? '' : ' ferme'); b.innerHTML = `<b>${M.nom}</b><span>${o ? `${n} sur ${M.clefs.length}` : CADENAS}</span>`; if (!o) b.setAttribute('aria-label', `${M.nom}, fermé`); b.onclick = () => { if (!o) return gToast(`Finis d’abord : ${INDEX[m - 1].nom}.`); if (m !== onglet.m) choisirMonde(m); }; return b; }));
    const s = $id('mlmondes').querySelector('.on'); if (s) $id('mlmondes').scrollLeft = s.offsetLeft - ($id('mlmondes').clientWidth - s.offsetWidth) / 2;
  }
  let serie = 0;
  function menu() {
    $id('mlbulles').textContent = '🫧 ' + FLX(); onglets(); const p = prochain(), M = INDEX[onglet.m]; $id('mltitre').textContent = 'Plongée · ' + M.nom;
    const L = $id('mlniveaux'), L0 = L.dataset.m === String(onglet.m) ? L : null;
    if (!L0) {
      L.dataset.m = onglet.m; L.replaceChildren(...W.ORDRE.map(id => { const N = W.NIV[id], b = document.createElement('button'), c = toile(VW, VH), t = document.createElement('b'), s = document.createElement('span'), e = document.createElement('div'); b.type = 'button'; b.dataset.clef = N.clef; c.setAttribute('aria-hidden', 'true'); t.textContent = N.titre; s.textContent = but(N); e.className = 'signes'; e.setAttribute('role', 'img'); b.append(c, t, s, e); b.onclick = () => toucher(N.clef); return b; }));
      const V = [...L.querySelectorAll(':scope > button > canvas')], n = ++serie; (function suite(i) { if (i < V.length && n === serie && W) requestAnimationFrame(() => { if (n !== serie || !W || ecran !== 'menu') { if (n === serie) L.dataset.m = ''; return; } vignette(V[i], W.NIV[W.ORDRE[i]]); suite(i + 1); }); })(0); fond();
    }
    for (const b of L.children) { const c = b.dataset.clef, e = b.querySelector('.signes'), o = ouvert(rang(c)); e.replaceChildren(...signesDe(c).map(signe)); if (!o) e.innerHTML = CADENAS; e.setAttribute('aria-label', o ? ditSignes(c) : 'Pas encore ouvert'); b.classList.toggle('ici', !!p && p[0] === c); b.classList.toggle('ferme', !o); }
    const q = cours(), suite = q && TOUS.includes(q.clef) ? [q.clef, q.diff || 1] : p; $id('mlsuite').textContent = !suite ? 'Rejouer depuis le début' : suite[0] === TOUS[0] && suite[1] === 1 && !normaux() ? 'Commencer' : 'Continuer : ' + nomme(...suite).toLowerCase(); $id('mlsuite').onclick = () => { const s = suite || [TOUS[0], 1]; ouvrir(s[0], { diff: s[1] }); };
    const n = normaux(), n2 = TOUS.filter(c => fait(c) > 1).length, S = [['sfanion', n]]; if (dur() || n2) S.push([n2 ? 'seclos' : 'soeuf', n2]); $id('mltotal').replaceChildren(...S.map(([s, k]) => { const b = document.createElement('b'); b.append(signe(s), `${k} sur ${TOUS.length}`); return b; }));
  }
  function toucher(clef) { if (!ouvert(rang(clef))) return gToast('Réussis d’abord le niveau ' + (rang(clef)) + '.'); if (dur()) choisir(clef); else ouvrir(clef, { diff: 1 }); }
  function choisir(clef) {
    const N = Object.values(W.NIV).find(N => N.clef === clef), f = innerWidth > innerHeight ? 'h' : 'v'; $id('mlt-choix').textContent = N.titre; $id('mls-choix').textContent = N.sous + ' · ' + but(N);
    $id('mlchoix').replaceChildren(...[1, 2].map(d => { const b = document.createElement('button'), e = document.createElement('span'), t = document.createElement('b'), s = document.createElement('small'); b.type = 'button'; e.className = 'signes'; { const s = d > 1 ? (fait(clef) > 1 ? 'seclos' : 'soeuf') : fait(clef) ? 'sfanion' : ''; if (s) e.append(signe(s)); } t.textContent = ['Normal', 'Difficile'][d - 1]; s.textContent = (d > 1 ? N.dur : N.coups)[f] + ' coups' + (fait(clef) >= d ? ' · réussi' : ''); b.append(e, t, s); b.onclick = () => { $id('mld-choix').close(); ouvrir(clef, { diff: d }); }; return b; }));
    $id('mld-choix').showModal();
  }
  let fondCle = ''; function fond() { const A = innerWidth, H = innerHeight, k = Math.min(1.5, devicePixelRatio || 1), cle = A + 'x' + H + 'm' + (W && W.m); if (!W || cle === fondCle || !A) return; fondCle = cle; const c = $id('mlfond'); c.width = A * k; c.height = H * k; W.Lieux.peindre(c.getContext('2d'), c.width, c.height, W.M.fond || 0); }
  const PIECES = [['dauh', 'Dauphin', '4 pièces à la file. Il vide toute une rangée ou toute une colonne.'], ['tor', 'Tortue', '4 pièces en carré. Elle nage vers une case qui aide ton but.'], ['glo', 'Poisson-globe', '5 pièces en L ou en T. Il éclate et vide les cases autour de lui.'], ['per', 'Perle irisée', '5 pièces à la file. Elle prend toutes les pièces d’une même sorte, et chacune touche ce qui est à côté d’elle.']];
  function dessinerPieces() { $id('mlliste').replaceChildren(...PIECES.map(([k, n, t]) => { const l = document.createElement('li'), c = toile(168, 168), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'), r = W.ATLAS.d[k]; c.getContext('2d').drawImage(W.images.pieces, r[0], r[1], r[2], r[3], 0, 0, 168, 168); b.textContent = n; s.textContent = t; d.append(b, s); l.append(c, d); return l; })); }

  // ---------- d'un écran à l'autre
  const attente = t => { const a = $id('mlattente'); if (a) { a.hidden = !t; a.textContent = t || ''; } };
  const rate = () => attente('Le jeu n’est pas arrivé. Vérifie ta connexion, puis rouvre Matchalot.');
  function choisirMonde(m) { attente('Un instant…'); attend = 'm' + m; return monde(m).then(() => { if (attend !== 'm' + m || !R) return; attente(''); onglet.m = m; $id('mlmenu').scrollTop = Math.min($id('mlmenu').scrollTop, $id('mlmondes').offsetTop - 12); menu(); }, rate); }
  function montrer(e) {
    if (!R) return; if (ecran === 'menu') hautMenu = $id('mlmenu').scrollTop; ecran = e; $id('mlmenu').hidden = e !== 'menu'; $id('mljeu').hidden = e !== 'jeu'; mlMu.on = e === 'jeu'; apply();
    if (e === 'menu') { garder(); if (W) { W.J.actif = false; W.musique.arreter(); } cancelAnimationFrame(boucle); boucle = 0; voiler(); if (W) { onglet.m = W.m; menu(); fond(); } $id('mlmenu').scrollTop = hautMenu; } else { mesurer(); tourner(); $id('mlplateau').focus({ preventScroll: true }); }
  }
  function ouvrir(clef, opt) {
    const m = mondeDe(clef); if (m < 0 || !R) return; opt = opt || {}; attend = clef; if (ecran !== 'jeu') attente('Un instant…');
    monde(m).then(() => { const N = Object.values(W.NIV).find(N => N.clef === clef); return poissons(N.lieu).catch(() => { }).then(() => {
      if (attend !== clef || !R || !W || W.m !== m) return; attente(''); const J = W.J; mesurer(true); J.partie = null; let o = { diff: opt.diff || 1 }; const q = cours();
      if (q && q.clef === clef && (q.diff || 1) === o.diff) { if (q.neuf) o.essais = q.essais; else if (q.defis === 5 && q.id === N.id && q.sous === N.sous && !!q.temps === !!N.etapes[0].grilles.v.temps) o = q; }
      if (fait(clef) && TJ.vu(W.lecons.cle(N.n)) === 0) W.lecons.vue(N.n); if (o !== q && !o.essais && o.diff === 1 && W.lecons.active(N.n)) o.graine = N.graines[innerWidth > innerHeight ? 'h' : 'v'];
      J.lancer(N, o); J.decorSale = true; montrer('jeu'); sons.reveille(); sons.volume(volume()); if (!lecteur()) musique.jouer(N.musique); if (typeof rjAdd === 'function') rjAdd(ID);
      const s = W.NIV[W.ORDRE[W.ORDRE.indexOf(N.id) + 1]]; if (s) poissons(s.lieu).catch(() => { });
    }); }).catch(rate);
  }
  // la partie en route est gardée quand on part : même graine, mêmes coups
  function garder() { if (!W || ecran === '' || !W.J.partie || W.J.fin || W.J.bouquetOn || !W.J.journal.length || W.J.partie.gagne()) return; st.set('ml:cours', Object.assign({ clef: W.J.niv.clef }, W.J.etat())); }
  let taille = ''; function mesurer(force) { const A = innerWidth, H = innerHeight, d = devicePixelRatio || 1, s = getComputedStyle($id('mlsonde')), h = parseFloat(s.paddingTop) || 0, b = parseFloat(s.paddingBottom) || 0, cle = [A, H, d, h, b].join(); if (!W || !A || !H || (cle === taille && !force)) return; taille = cle; W.J.annule(); W.J.taille(A, H, d, { h, b }); }
  function tourner() { if (boucle || ecran !== 'jeu' || document.hidden) return; let t0 = 0; const pas = t => { boucle = requestAnimationFrame(pas); if (!W || !R) return; const J = W.J; if (!J.partie) return; /* un autre monde arrive */ J.image(t); voiler(); if (t0 && !J.pause && !J.fin && J.partie) BTPS.tic(cleTemps(J.niv, J.diff), Math.min(1, (t - t0) / 1000)); t0 = t; }; boucle = requestAnimationFrame(pas); }
  // un panneau est ouvert (pause, réussi, plus de coups) : la bulle de Zeni attend derrière. guide.js reconnaît la classe plo.
  const voile = document.createElement('i'); voile.className = 'plo'; voile.style.display = 'none'; let voileMis = false;
  function voiler() { const v = ecran === 'jeu' && !!W && !!(W.J.pause || W.J.fin); if (v !== voileMis) { voileMis = v; if (v) document.body.append(voile); else voile.remove(); } }

  // ---------- la touche Retour : ferme une fenêtre, ouvre ou referme la pause, ou revient aux jeux
  const retour = () => { const d = document.querySelector('#mla dialog[open]'); if (d) return (d.close(), true); if (ecran === 'jeu' && W) { if (W.J.fin) montrer('menu'); else W.J.action('pause'); return true; } partir(); return true; };
  const partir = () => { fermer(); home(); };
  function surVisible() { if (!R) return; if (document.hidden) { cancelAnimationFrame(boucle); boucle = 0; if (W) W.J.annule(); garder(); sons.dort(); } else { sons.reveille(); tourner(); } }
  function surTaille() { if (!R) return; if (ecran === 'jeu') mesurer(); else fond(); }
  function surToucher() { if (!R) return; sons.reveille(); if (ecran === 'jeu' && W && !lecteur()) W.musique.reveil(); }

  function ouvrirApp(o) {
    if (R) return; R = document.createElement('section'); R.id = 'mla'; R.innerHTML = HTML; if (!$id('mlcss')) { const s = document.createElement('style'); s.id = 'mlcss'; s.textContent = MCL.CSS; document.head.append(s); } document.body.append(R); fondCle = taille = ''; ecran = 'menu';
    // le premier monde affiché : celui de la partie en route, sinon celui du prochain niveau
    const q = cours(), p = q && TOUS.includes(q.clef) ? [q.clef, q.diff || 1] : prochain(), m = p ? mondeDe(p[0]) : 0; R.bk = window.__calmosBack; window.__calmosBack = retour;
    document.addEventListener('visibilitychange', surVisible); addEventListener('resize', surTaille); for (const n of ['pointerdown', 'pointerup', 'keydown']) addEventListener(n, surToucher, true);
    $id('mlretour').onclick = partir; $id('mlb-pieces').onclick = () => { if (W) { dessinerPieces(); $id('mld-pieces').showModal(); } }; $id('mlb-revoir').onclick = () => { if (!W) return; W.lecons.revoir(); gToast(TJ.coupe() ? 'Les tutoriels sont éteints dans Réglages.' : 'C’est prêt : ouvre un niveau.'); };
    for (const d of R.querySelectorAll('dialog')) { d.querySelector('[data-ferme]').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); }
    // un seul doigt à la fois, sur toute la surface
    const P = $id('mlplateau'); let doigt = null; const J = () => W && W.J;
    P.addEventListener('pointerdown', e => { if (!W || doigt !== null || (e.pointerType === 'mouse' && e.button)) return; doigt = e.pointerId; try { P.setPointerCapture(e.pointerId); } catch (x) { /* déjà parti */ } J().curseur = -1; J().appui(e.clientX, e.clientY); });
    P.addEventListener('pointermove', e => { if (W && e.pointerId === doigt) J().glisse(e.clientX, e.clientY); });
    P.addEventListener('pointerup', e => { if (e.pointerId === doigt) { doigt = null; if (W) J().lache(e.clientX, e.clientY); } });
    for (const n of ['pointercancel', 'lostpointercapture']) P.addEventListener(n, e => { if (e.pointerId === doigt) { doigt = null; if (W) J().annule(); } });
    P.addEventListener('contextmenu', e => e.preventDefault());
    const GESTES = { bougerGauche: 'gauche', bougerDroite: 'droite', monter: 'haut', descendre: 'bas', sauter: 'ok', valider: 'ok' };
    R.stop = Input.sur(Object.keys(GESTES), (a, i) => { if (ecran !== 'jeu' || !W || document.querySelector('#mla dialog[open]')) return; if (i && i.evt && i.evt.preventDefault) i.evt.preventDefault(); W.J.action(GESTES[a]); }, { sources: ['clavier'] });
    const polices = Promise.race([Promise.all(['700 20px Fraunces', '700 16px "Nunito Sans"', '800 16px "Nunito Sans"'].map(f => document.fonts.load(f))).catch(() => { }), new Promise(ok => setTimeout(ok, 2500))]);
    polices.then(() => R && choisirMonde(m)).then(() => { if (!R || !W) return; sons.prepare(); if (o && o.jouer) { const s = p || [TOUS[0], 1]; ouvrir(s[0], { diff: s[1] }); } });
  }
  function fermer() {
    if (!R) return; garder(); cancelAnimationFrame(boucle); boucle = 0; attend = null; ecran = ''; voiler(); quitterMonde(); mlMu.on = false; apply(); sons.dort(); if (R.stop) R.stop(); if (window.__calmosBack === retour) window.__calmosBack = R.bk; R.remove(); R = null; serie++;
    document.removeEventListener('visibilitychange', surVisible); removeEventListener('resize', surTaille); for (const n of ['pointerdown', 'pointerup', 'keydown']) removeEventListener(n, surToucher, true);
  }
  // reglages() : le volume ou les sons viennent de changer dans l'app
  Object.assign(MCL, { ouvrir: ouvrirApp, fermer, ouvertMaintenant: () => !!R, essai: { J: () => W && W.J, W: () => W, ouvrir, TOUS, ecran: () => ecran } });
}
