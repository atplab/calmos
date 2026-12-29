/* Matchalot, les 10 leçons de la forêt d'algues : Zeni montre le vrai geste, avec une phrase (moteur : guide.js, celui de l'app).
   Une nouveauté par niveau, la première fois seulement ; le ✕ de la bulle passe la leçon.
   chercher(partie, quoi) : le meilleur coup qui montre la nouveauté, [case de départ, case d'arrivée], ou null. Sert aussi à tools/graines.js. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else racine.AquaLecons = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const SPE = { dauphin: 'dau', tortue: 'tor', globe: 'glo', perle: 'per' };
  // l'événement du moteur que chaque nouveauté de la forêt doit déclencher
  const EVE = { ver: 'obstacle', encre: 'obstacle', bulle: 'obstacle', pousse: 'obstacle', clown: 'clown', eponge: 'maille', ermite: 'pas', perroquet: 'croque', guirlande: 'fleurit', emmele: ['verrou', 'desserre'], tige: 'grandit', dragon: 'obstacle', rideau: 'rideau', pelote: 'roule', loutre: 'nage', vieux: 'servi', lampe: 'eclaire', geante: 'ouvre', archer: ['graine', 'arrose'], racine: 'recule', sauteur: 'saute', benitier: 'benitier', panier: 'panier', moulin: 'moulinet', planche: 'planche', linge: 'detache', amarre: 'largue', balance: 'elan' };
  const est = (e, t) => (Array.isArray(t) ? t.includes(e.type) : e.type === t);
  function chercher(p, quoi) {
    let m = null, best = 0; const but = p.buts[0], spec = i => p.p[i] && p.p[i].t === 's';
    for (const [a, b] of p.coupsPossibles()) {
      if (a === b) continue; const A = p.p[a], B = p.p[b]; if (quoi === 'combo') { if (A.t === 's' && B.t === 's') return [a, b]; continue; } if (spec(a) || spec(b)) continue;
      for (const [x, y] of [[a, b], [b, a]]) {
        // la pièce que le doigt tient doit être celle qui complète la ligne
        const q = p.copie(), avant = new Map(); q.p.forEach((o, i) => { if (o && o.t === 'b') avant.set(o.id, q.y(i)); }); const k = p.p[x].t === 'n' ? p.p[x].k : null; if (!k || (quoi === 'pousse' && !(p.p[y].o === 'bulle'))) continue; const r = q.jouer(x, y); if (!r.ok) continue; const F = r.phases.find(f => f.t === 'efface'); if (!F) continue; const ev = F.ev, g = ev.find(e => e.type === 'groupe' && e.c.includes(y)); if (!g) continue;
        let s = 0;
        if (quoi === 'aligner') s = ev.filter(e => e.type === 'part').length === 3 ? 2 : 1;
        else if (quoi === 'but') s = ev.filter(e => e.type === 'part' && e.k === but.k).length;
        else if (SPE[quoi]) s = ev.some(e => e.type === 'nait' && e.o.s === SPE[quoi]) ? 1 : 0;
        else if (quoi === 'nacre') s = ev.filter(e => e.type === 'nacre').length;
        else if (quoi === 'objet') s = ev.filter(e => e.type === 'obstacle' && e.but != null).length; // seulement le sable posé sur l'ancre
        else if (quoi === 'tresor') s = ev.filter(e => e.type === 'obstacle' && p.cache[e.i]).length; // le sable posé sur un objet
        else if (quoi === 'loutre') s = ev.some(e => e.type === 'nage' && e.reste_ < but.reste) ? 1 : 0; // seulement ce qui la rapproche
        else if (quoi === 'balance') s = r.phases.some(f => f.t === 'lieu' && f.ev.some(e => e.fait === 'elan')) ? 1 : 0; // un coup joué du bon côté
        else if (EVE[quoi]) s = ev.filter(e => est(e, EVE[quoi])).length;
        else if (quoi === 'huitre' || quoi === 'corail') s = ev.filter(e => e.type === 'obstacle').reduce((t, e) => t + (e.reste ? 1 : 1.5), 0);
        else if (quoi === 'ouvrir') s = ev.filter(e => e.type === 'obstacle' && !e.reste).length;
        else if (quoi === 'bebe') { // seulement ce qui tombe grâce à ce coup : on regarde les cases vidées sous un bébé
          const vides = new Set(ev.filter(e => e.type === 'part').map(e => e.i)); p.p.forEach((o, i) => { if (o && o.t === 'b') for (let j = p.dessous(i); j >= 0; j = p.dessous(j)) if (vides.has(j)) s++; }); }
        if (s > best) { best = s; m = [x, y]; }
      }
    }
    return m;
  }
  const trouver = (p, s) => p.p.findIndex(o => o && o.t === 's' && o.s === s);

  /* ---------- dans la page : J = le jeu, enJeu() = l'écran du jeu est ouvert */
  function installer(J, enJeu) {
    const cle_ = n => AquaNiveaux.NIVEAUX['l' + n].clef + '-' + AquaNiveaux.NIVEAUX['l' + n].lecon; // un niveau qui change de geste remontre sa leçon
    let cle = '', vus = {}; const coup = quoi => { const c = [J.graine, J.nomGrille, J.partie.coups].join(); if (c !== cle) { cle = c; vus = {}; } return quoi in vus ? vus[quoi] : (vus[quoi] = chercher(J.partie, quoi)); };
    const pt = i => [J.bx + (J.partie.x(i) + .5) * J.c, J.by + (J.partie.y(i) + .5) * J.c], va = quoi => () => { if (J.bloque) return null; const m = coup(quoi); return m && [pt(m[0]), pt(m[1])]; };
    const boite = (x, y, w, h, rx) => ({ left: x, top: y, width: w, height: h, right: x + w, bottom: y + h, rx: rx || 14 }), calme = () => !J.bloque && !J.tw.length;
    // la vitre du but et le cadran des coups, là où habits.js les dessine
    const but_ = () => { const w = J.large ? J.pan.w : J.wHaut, Z = J.peau.mise(w, J.large, J.pan && J.pan.h), X = J.large ? J.pan.x - 6 : J.xHaut, Y = J.large ? J.pan.y - 4 : J.yHaut; return { X, Y, w, c: Z.anim }; };
    const ardoise = () => { const { X, Y, w, c } = but_(); return J.large ? boite(X + 6, Y + 78, w, 105) : boite(X + 3, Y + 20, c[0] - 6, 84); }, cadran = () => { const { X, Y, c: [a, b, l] } = but_(); return boite(X + a, Y + b, l, l, l / 2); };
    const cases = f => { const L = []; const vus = new Set(); J.partie.p.forEach((o, i) => { if (!f(o, i) || (o && vus.has(o.id))) return; if (o) vus.add(o.id); const gros = o && o.t === 'g', j = gros ? o.i : i, n = gros ? o.W || 2 : 1, m = gros ? o.H || 2 : 1; L.push(boite(J.bx + J.partie.x(j) * J.c, J.by + J.partie.y(j) * J.c, n * J.c, m * J.c)); }); return L; }; // un gros objet (éponge) : le tour de ses quatre cases
    let c0 = 0, y0 = 0, r0 = 0; const debut = () => { c0 = J.partie.coups; }, ou = (...f) => () => f.some(x => x());
    // un geste compte où qu'il soit fait. On attend que les pièces se posent ; si le joueur enchaîne sans pause, la leçon passe au coup suivant.
    const des = f => { let c = -1; return () => { if (!f()) { c = -1; return false; } if (c < 0) c = J.partie.coups; return calme() || J.partie.coups > c; }; }, fait = (k, n) => des(() => (Array.isArray(k) ? k : [k]).reduce((s, q) => s + (J.vu[q] || 0), 0) >= (n || 1)), joues = n => des(() => J.partie.coups - c0 >= n), descendu = des(() => haut() > y0);
    // le joueur est parti ailleurs : après 3 coups si celui qu'on montre n'existe plus, après 5 dans tous les cas
    const trois = joues(3), cinq = joues(5), parti = quoi => () => cinq() || (trois() && calme() && !coup(quoi));
    const lecon = (n, d) => TJ.ajouter(cle_(n), Object.assign({ ecran: () => enJeu() && J.niv.n === n && J.diff === 1 && calme() && !J.fin && !J.pause, garde: () => enJeu() && J.niv.n === n && J.diff === 1, evite: () => [ardoise(), cadran(), ...(J.large ? [boite(J.bx - 12, J.by - 12, J.partie.w * J.c + 24, J.partie.h * J.c + 24)] : [])],
      // écran large : la bulle va sous le cadran, à côté du plateau
      place: h => { if (!J.large) return null; const y = J.pan.y + J.pan.h + 2, x = J.bx + J.partie.w * J.c + 18; return y + h > J.H - 6 || J.W - x < 270 ? null : [x, y, Math.min(400, J.W - x - 8)]; } }, d));
    // ce que le coup montré va toucher : on l'entoure
    // le bébé que le coup montré fait descendre
    const sous = quoi => { const m = coup(quoi); if (!m) return []; const P = J.partie, q = P.copie(); q.jouer(...m); return cases((o, i) => o && o.t === 'b' && !q.p.some((z, j) => z && z.id === o.id && q.y(j) <= P.y(i))); };
    const touche = (quoi, type) => { const m = coup(quoi); if (!m) return []; const q = J.partie.copie(), F = q.jouer(...m).phases.find(f => f.t === 'efface'); return F ? F.ev.filter(e => est(e, type)).map(e => e.i) : []; }, entoure = (quoi, type) => () => { const L = touche(quoi, type); return cases((o, i) => L.includes(i) || (quoi === 'rideau' && o && o.o === 'rideau' && L.some(j => J.partie.p[j] && J.partie.p[j].l === o.l) && J.partie.voisins4(i).some(k => J.partie.p[k] && J.partie.p[k].t === "n"))).slice(0, 13); };
    // la perle irisée et le duo de spéciales : Zeni les montre la première fois qu'ils sont sur le plateau
    const su = (cle, vu) => { if (J.vu[vu] && !st.get('su:' + cle, 0)) st.set('su:' + cle, 1); return !!st.get('su:' + cle, 0); }, tranquille = () => calme() && !J.fin && !J.pause;
    const perle = () => { const P = J.partie, i = trouver(P, 'per'); if (i < 0 || J.bloque) return null; const V = P.voisins4(i).filter(j => P.mobile(j) && P.p[j].t === 'n'), j = V[0]; return j == null ? null : [pt(i), pt(j)]; };
    const AIDES = () => [{ id: 'per', si: () => tranquille() && !su('per', 'perle') && !!perle(), t: 'Une perle irisée ! Échange-la avec <b>cette pièce</b> : elle prend toutes les pareilles.', trajet: perle },
      { id: 'duo', si: () => tranquille() && !su('duo', 'combo') && !!coup('combo'), t: 'Deux spéciales côte à côte : <b>échange-les</b>, c’est encore plus fort !', trajet: va('combo') }];
    // une nouveauté = un geste : jouer à côté. La leçon s'en va dès que c'est fait, sur n'importe lequel
    const PIECE = { s: 'coquillages', t: 'étoiles', c: 'coraux', p: 'perles', a: 'feuilles de mer' };
    /* une leçon par niveau, tirée de monde.js : « geste » dit quel coup montrer (chercher), « lecon: [phrase, phrase de fin] » pour un geste nouveau, « rappel: phrase » pour un geste connu.
       {piece} dans la phrase = la pièce que veut l'obstacle montré (ver, vieux crabe). Elle s'en va dès que le geste est fait, n'importe où. */
    for (const id of AquaNiveaux.ORDRE) { const N = AquaNiveaux.NIVEAUX[id], q = N.lecon, dit = N.rappel || (N.zeni && N.zeni[0]); if (!q || !dit) continue; const type = EVE[q] || { nacre: 'nacre', but: 'part' }[q] || 'obstacle', fin = N.zeni && N.zeni[1] ? { fin: N.zeni[1] } : { bref: 1 };
      const veut = () => { const i = touche(q, type)[0], o = q === 'vieux' ? J.partie.p.find(o => o && o.g === 'crabe') : i != null && J.partie.p[i]; return PIECE[o && (o.veut || o.k)] || 'pièces'; }, t = dit.includes('{piece}') ? () => dit.replace('{piece}', veut()) : dit;
      if (q === 'bebe') lecon(N.n, { etapes: [{ t, avant() { debut(); y0 = haut(); }, trajet: va('bebe'), halo: () => sous('bebe'), jusqua: ou(descendu, joues(3)) }], ...fin, aides: AIDES() });
      else lecon(N.n, { etapes: [{ t, avant: debut, trajet: va(q), halo: q === 'pousse' ? () => { const m = coup(q); return m ? cases((o, i) => i === m[1]) : []; }  : q === 'archer' ? () => touche(q, type).slice(0, 2).map(i => { const x = J.partie.x(i), y0 = J._hautGraine(x), n = J.partie.h; let y = J.partie.y(i); while (y < n && J.partie.a(x, y) >= 0) y++; return boite(J.bx + x * J.c, J.by + (y0 - .05) * J.c, J.c, (y - y0 + .05) * J.c); }) /* la graine et toute sa colonne */ : entoure(q, type), jusqua: ou(q === 'objet' ? des(() => J.partie.buts[0].reste < J.partie.buts[0].n) : fait(q === 'pousse' ? 'pousse' : type), parti(q)) }], ...fin, aides: AIDES() }); }
    // le difficile : une seule phrase dit ce qui change (« mot » dans monde.js), la première fois ; elle s'efface au premier coup
    for (const id of AquaNiveaux.ORDRE) { const N = AquaNiveaux.NIVEAUX[id], Z = N.difficile; if (!Z || !Z.mot) continue; const la = () => enJeu() && J.niv.n === N.n && J.diff > 1; TJ.ajouter(N.clef + '-difficile', { ecran: () => la() && calme() && !J.fin && !J.pause, garde: la, evite: () => [ardoise(), cadran(), ...(J.large ? [boite(J.bx - 12, J.by - 12, J.partie.w * J.c + 24, J.partie.h * J.c + 24)] : [])], bref: 1, etapes: [{ t: Z.mot, avant: debut, jusqua: () => J.partie.coups > c0 }], aides: AIDES() }); }
    // un monde peut avoir ses propres leçons, écrites dans monde.js (« lecons ») : le lagon, où l'on apprend les pièces spéciales
    if (AquaMonde.lecons) AquaMonde.lecons({ J, st, SPE, lecon, trouver, va, fait, parti, joues, debut, descendu, ou, des, cases, cadran, calme, coup, pt, AIDES, note: () => { y0 = haut(); }, bouge: () => haut() > y0, num: nom => AquaNiveaux.ORDRE.map(id => AquaNiveaux.NIVEAUX[id]).find(N => N.sous === nom).n });
    // somme des hauteurs des bébés ; un bébé sauvé compte comme arrivé tout en bas
    function haut() { const P = J.partie; let s = (P.buts[0].n - P.buts[0].reste) * P.h; P.p.forEach((o, i) => { if (o && o.t === 'b') s += P.y(i); }); return s; }
    return { cle: cle_, active: n => TJ.vu(cle_(n)) <= 0 && !TJ.coupe(), vue: n => { if (TJ.vu(cle_(n)) <= 0) st.set('tj:' + cle_(n), 1); }, revoir() { for (const id of AquaNiveaux.ORDRE) { const n = AquaNiveaux.NIVEAUX[id].n; TJ.revoir(cle_(n)); st.set('tja:' + cle_(n), ''); if (AquaNiveaux.NIVEAUX[id].difficile) TJ.revoir(AquaNiveaux.NIVEAUX[id].clef + '-difficile'); } for (const s of ['per', 'duo']) st.set('su:' + s, 0); } };
  }
  return { chercher, installer };
});
