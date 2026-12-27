/* LE LAGON, monde 1 de la première plongée : niveaux 1 à 17. Les 10 premiers défis gardés par Naka le 26 déc. 2026 (a : leur ancien numéro), et 7 nouveaux, gardés le 27 déc. (« Oui les 42 »).
   Aucun geste nouveau : chaque retour change une chose. Le 17 est la finale, en trois temps, et le soir tombe (« nuit »).
   Signes et champs : GESTES.md. Coups et parties de départ : reglages.js (écrit par les outils). lieu : le rang du décor dans lieux.js. lecons : les leçons du lagon, où l'on apprend les pièces spéciales (les autres viennent de « rappel »). */
(function (r, v) { if (typeof module === 'object' && module.exports) module.exports = v; else r.AquaMonde = v; if (typeof globalThis !== 'undefined') globalThis.AquaMonde = v; })(typeof self !== 'undefined' ? self : this, {
  cle: 'lagon', titre: 'le lagon', de: 'du lagon', premier: 1, avant: 'matchalot-lagon-v2', flotte: 'caneton', fond: 0, partition: 'monde-1-lagon.js',
  fin: { titre: 'Le lagon est fini !', mot: ['Dans la bouteille, un message :', '« Cherche la perle géante. »'] },
  musiques: {
    bulles: ['violons', 'violoncelles', 'cor', 'guitare', 'marimba', 'vibra', 'harpe', 'contrebasse', 'perc', 'flute'],
    tresors: ['guitare', 'marimba', 'harpe', 'carillon', 'contrebasse', 'perc', 'flute', 'violons', 'violoncelles', 'cor'],
    canetons: ['basson', 'pizz', 'contrebasse', 'perc', 'marimba', 'vibra', 'harpe', 'flute', 'violons', 'violoncelles', 'cor'],
  },
  niveaux: [
    { nom: 'Les bouteilles', geste: 'aligner', a: 1, lieu: 0, musique: 'bulles', buts: [{ t: 'bebe', k: 'bouteille' }],
      v: ['_6___6_', '_______', '_______', '_______', '_______', '_______', '_______', '_______'],
      h: ['__6____6__', '__________', '__________', '__________', '__________', '__________', '__________'] },
    { nom: 'Les premières herbes', geste: 'dauphin', a: 2, lieu: 1, musique: 'tresors', nb: { v: 36, h: 36 }, buts: [{ t: 'piece', k: 'a', n: 24 }],
      v: ['._____.', '_______', '_______', '_______', '_______', '_______', '_______', '._____.'],
      h: ['.________.', '__________', '__________', '__________', '__________', '.________.'] },
    { nom: 'Les poissons-clowns', geste: 'nacre', a: 3, lieu: 2, musique: 'bulles', buts: [{ t: 'nacre' }],
      v: ['..._...', '..___..', '._____.', '_______', '_______', '_______', '._____.', '..___..', '..._...'],
      nv: ['.......', '..111..', '.11111.', '1111111', '1111111', '1111111', '.11111.', '..111..', '.......'],
      h: ['..._____...', '._________.', '___________', '___________', '___________', '._________.', '..._____...'],
      nh: ['...........', '..1111111..', '.111111111.', '.111111111.', '.111111111.', '..1111111..', '...........'] },
    { nom: 'Les étoiles de mer', geste: 'tortue', a: 4, lieu: 3, musique: 'tresors', nb: { v: 30, h: 32 }, buts: [{ t: 'piece', k: 't', n: 24 }],
      v: ['_.._.._', '__._.__', '_______', '_______', '_______', '_______', '_______', '_______'],
      h: ['_.._.._.._', '__.____.__', '__________', '__________', '__________', '__________', '__________'] },
    { nom: 'Les éventails', geste: 'huitre', a: 5, lieu: 4, musique: 'bulles', sortes: 'sctpa', suite: { v: 5, h: 4 }, buts: [{ t: 'huitre' }],
      v: ['..._...', '..___..', '..___..', '.O___O.', '._____.', '_O_O_O_', '_______', '_O___O_', '_______'],
      h: ['....___....', '..._____...', '..___O___..', '._________.', '__O__O__O__', '___________', '_O___O___O_'] },
    { nom: 'La tortue', geste: 'bebe', a: 6, lieu: 5, musique: 'canetons', sortes: 'sctp', suite: { v: 2, h: 4 }, buts: [{ t: 'bebe' }],
      v: ['___5___', '__5____', '._____.', '._____.', '..___..', '..___..', '..___..', '..___..'],
      h: ['____5_5____', '___________', '._________.', '.._______..', '..._____...', '....___....', '....___....'] },
    { nom: 'Les petites vagues', geste: 'nacre', lieu: 10, fete: ['reflets'], rappel: 'Trois vagues de nacre : aligne des pièces <b>sur elles</b> !', musique: 'canetons', buts: [{ t: 'nacre' }],
      v: ['___....', '____...', '____...', '_____..', '_____..', '______.', '______.', '_______', '_______'],
      nv: ['       ', ' 11    ', '1111   ', '       ', '11 11  ', '11111  ', '       ', '111 111', '1111111'],
      h: ['_____......', '______.....', '_______....', '________...', '_________..', '__________.', '___________'],
      nh: [' 11        ', '111111     ', '           ', ' 11  11    ', '111111111  ', '           ', ' 11  11  11'] },
    { nom: 'Les coquillages', geste: 'globe', a: 7, lieu: 6, musique: 'tresors', nb: { v: 24, h: 30 }, buts: [{ t: 'piece', k: 's', n: 24 }],
      v: ['_______', '_______', '_______', '__...__', '__...__', '__...__', '_______', '_______', '_______'],
      h: ['___________', '___________', '____...____', '____...____', '____...____', '___________', '___________'] },
    { nom: 'La vieille ancre', geste: 'objet', a: 8, lieu: 7, musique: 'bulles', buts: [{ t: 'objet', k: 'ancre' }],
      v: ['_______', '_______', '_______', 'S_____S', 'SSSSSSS', 'SSSSSSS', 'SSSSSSS', '.SSSSS.'],
      cv: ['.......', '.......', '.......', '.......', '..111..', '..111..', '.11111.', '.11111.'], ov: [3.46, 7.95, 4.4],
      h: ['___________', '___________', 'S_________S', 'SS_SSSSS_SS', 'SSSSSSSSSSS', 'SSSSSSSSSSS', '.SSSSSSSSS.'],
      ch: ['...........', '...........', '...........', '....111....', '....111....', '..1111111..', '...11111...'], oh: [5.46, 6.95, 4.4] },
    { nom: 'Les bouteilles en escalier', geste: 'bebe', lieu: 11, rappel: 'Elles partent de trois marches : aligne des pièces <b>sous chacune</b> !', musique: 'bulles', sortes: 'sctp', suite: { v: 2, h: 2 }, buts: [{ t: 'bebe', k: 'bouteille' }],
      v: ['6_.....', '__.....', '__6_...', '____...', '____6_6', '_______', '_______', '_______', '_______'],
      h: ['_6_6.......', '____.......', '____6__....', '_______....', '_______6__6', '___________', '___________'] },
    { nom: 'Le jardin de corail', geste: 'corail', a: 9, lieu: 8, musique: 'tresors', sortes: 'sctp', buts: [{ t: 'corail' }],
      v: ['_______', '_C___C_', '___C___', '_______', '_CDG_C_', '___C___', '_______', '_C___C_', 'C_____C'],
      h: ['___________', '___C___C___', '_C___C___C_', '_.___.___._', '_C__DG___C_', '___C_C_C___', 'C__.___.__C'] },
    { nom: 'Les huîtres voisines', geste: 'huitre', lieu: 12, rappel: 'Elles vivent par deux : un alignement bien placé en touche <b>deux à la fois</b> !', musique: 'canetons', sortes: 'sctp', suite: { v: 12, h: 11 }, cercle: 1, buts: [{ t: 'huitre' }],
      v: ['_______', '_OO____', '_______', '._____.', '._OO__.', '._____.', '_______', '____OO_', '_______'],
      h: ['___________', '_OO_____OO_', '.._______..', '..__OO___..', '.._______..', '_OO_____OO_', '___________'] },
    { nom: 'La course des tortues', geste: 'bebe', lieu: 13, rappel: 'Deux couloirs, deux tortues : aligne des pièces <b>sous elles</b> !', musique: 'bulles', sortes: 'sctp', suite: { v: 3, h: 4 }, buts: [{ t: 'bebe' }],
      v: ['_5_._5_', '___.___', '___.___', '___.___', '___.___', '_______', '_______', '._____.', '..___..'],
      h: ['__5_..._5__', '____...____', '____...____', '____...____', '___________', '___________', '.._______..'] },
    { nom: 'La rame oubliée', geste: 'objet', lieu: 14, texte: '1 rame à dégager', rappel: 'Une rame dort <b>sur le côté</b> : aligne des pièces tout près du sable !', musique: 'tresors', buts: [{ t: 'objet', k: 'rame' }],
      v: ['.______', 'SS_____', 'SSS____', 'SSS____', 'SSS____', 'SSS____', 'SSS____', 'SSS____', 'SSS___.'],
      cv: ['.......', '11.....', '11.....', '11.....', '11.....', '111....', '111....', '111....', '111....'], ov: [1.36, 8.95, 7.9],
      h: ['.__________', 'SS_________', 'SSS________', 'SSS________', 'SSSS_______', 'SSSS_______', 'SSS_______.'],
      ch: ['...........', '11.........', '11.........', '11.........', '111........', '111........', '111........'], oh: [1.3, 6.95, 5.9] },
    { nom: 'Le corail en couronne', geste: 'corail', lieu: 15, rappel: 'Une couronne de coraux : fais <b>le tour</b>, chacun pousse en deux fois !', musique: 'canetons', sortes: 'sctp', buts: [{ t: 'corail' }],
      v: ['._____.', '_C___C_', '___C___', '_C_._C_', '___.___', '_C_._C_', '___C___', '_C___C_', '._____.'],
      h: ['._________.', '_C__C_C__C_', '___________', '_C__...__C_', '___C___C___', '_C__C_C__C_', '._________.'] },
    { nom: 'La nacre du soir', geste: 'nacre', lieu: 16, fete: ['reflets'], rappel: 'Au milieu, la nacre est <b>plus épaisse</b> : passe deux fois !', musique: 'tresors', buts: [{ t: 'nacre' }],
      v: ['_______', '_______', '_______', '_______', '._____.', '._____.', '..___..', '..___..', '._____.'],
      nv: ['       ', ' 11111 ', ' 12221 ', ' 12221 ', ' 12221 ', ' 12221 ', '  222  ', '       ', '       '],
      h: ['___________', '___________', '._________.', '._________.', '..._____...', '....___....', '..._____...'],
      nh: ['           ', ' 111111111 ', '  1222221  ', '  1222221  ', '   12221   ', '    111    ', '           '] },
    { nom: 'Le soir', geste: 'bebe', a: 10, lieu: 9, nuit: 1, musique: 'canetons', texte: '8 canetons à ramener', buts: [{ t: 'bebe' }],
      v: ['.......', '..1_1..', '._____.', '._____.', '._____.', '._____.', '._____.', '..___..', '.......'],
      h: ['..._____...', '..._1_1_...', '..._____...', '..._____...', '..._____...', '....___....', '...........'],
      temps: [{ n: 2 },
        { n: 3, mot: 'Le plateau s’agrandit !', dons: 'dau tor', v: ['.......', '._____.', '_______', '_______', '_______', '_______', '_______', '._____.', '..___..'], pv: ['       ', ' 1 1 1 '],
          h: ['.._______..', '.._______..', '.._______..', '.._______..', '.._______..', '..._____...', '....___....'], ph: ['   1 1 1   '] },
        { n: 3, mot: 'La lune se lève !', dons: 'glo dau', v: ['..___..', '._____.', '_______', '_______', '_______', '_______', '_______', '_______', '._____.'], pv: ['  1 1  ', ' 1     '],
          h: ['._________.', '___________', '___________', '___________', '___________', '._________.', '.._______..'], ph: [' 1   1   1 '] }] },
  ],
  lecons({ J, st, SPE, lecon, trouver, va, fait, parti, joues, debut, descendu, ou, des, cases, cadran, calme, coup, pt, AIDES, note, bouge, num }) {
      // une pièce spéciale : la fabriquer, puis s'en servir. Si elle est faite plus tard, une petite aide montre comment la lancer.
      const speciale = (n, quoi, faire, lancer, joue, geste) => { let dit = 0; const s = SPE[quoi], su = () => { if (J.vu[joue] && !st.get('su:' + s, 0)) st.set('su:' + s, 1); return !!st.get('su:' + s, 0); }, prete = () => calme() && trouver(J.partie, s) >= 0, cible = geste || (() => { const i = trouver(J.partie, s); return i < 0 || J.bloque ? null : pt(i); }), but = geste ? { trajet: cible } : { cible };
        lecon(n, { etapes: [{ t: faire, avant: debut, trajet: va(quoi), jusqua: ou(fait('nait_' + s), parti(quoi)) }, Object.assign({ t: lancer, avant() { debut(); dit = 1; }, saute: () => trouver(J.partie, s) < 0, jusqua: ou(des(() => (su(), J.vu[joue])), des(() => trouver(J.partie, s) < 0), joues(3)) }, but)],
          aides: [Object.assign({ id: s, si: () => !su() && !dit && prete() && !J.fin && !J.pause, t: lancer }, but)] }); };

      lecon(num('Les bouteilles'), { etapes: [
        { t: 'Glisse cette pièce : <b>3 pareilles</b> à la file, et elles partent !', avant: debut, trajet: va('aligner'), jusqua: joues(1) },
        { t: 'Ton but : les <b>bouteilles</b>. Aligne des pièces <b>sous elles</b>, elles descendent !', avant() { debut(); note(); }, trajet: va('bebe'), halo: () => cases(o => o && o.t === 'b'), jusqua: ou(descendu, joues(3)) },
        { t: 'Ce cadran compte les <b>coups qui restent</b>. Prends ton temps !', halo: () => [cadran()] }], fin: 'Amène les deux bouteilles <b>jusqu’au sable</b> !' });
      speciale(num('Les premières herbes'), 'dauphin', '<b>4 à la file</b>, et un dauphin arrive !', () => { const o = J.partie.p[trouver(J.partie, 'dau')]; return `Touche-le <b>deux fois</b> : il file et vide toute la ${o && o.d === 'v' ? 'colonne' : 'rangée'}.`; }, 'dauphin');
      lecon(num('Les poissons-clowns'), { etapes: [{ t: 'Aligne des pièces <b>sur la nacre</b> : elle s’en va !', avant: debut, trajet: va('nacre'), jusqua: ou(fait('nacre'), parti('nacre')) }], fin: 'Nettoie <b>toutes</b> les cases nacrées !' });
      speciale(num('Les étoiles de mer'), 'tortue', '<b>4 en carré</b>, et une tortue arrive !', 'Touche-la <b>deux fois</b> : elle nage vers une pièce utile à ton but.', 'tortue');
      lecon(num('Les éventails'), { etapes: [
        { t: 'Aligne des pièces <b>à côté</b> d’une huître : elle s’entrouvre !', avant: debut, trajet: va('huitre'), jusqua: ou(fait('obstacle'), parti('huitre')) },
        { t: 'Encore une fois à côté, et elle donne sa <b>perle</b> !', avant: debut, trajet: va('ouvrir'), halo: () => cases(o => o && o.t === 'o' && o.n === 1), saute: () => J.vu.obstacle >= 2, jusqua: ou(fait('obstacle', 2), joues(3)) }] });
      lecon(num('La tortue'), { etapes: [{ t: 'Aligne des pièces <b>sous</b> le bébé tortue : il descend !', avant() { debut(); note(); }, trajet: va('bebe'), halo: () => cases(o => o && o.t === 'b'), jusqua: ou(descendu, joues(3)) }], fin: 'Amène-les tous les deux <b>jusqu’en bas</b> !' });
      speciale(num('Les coquillages'), 'globe', '<b>5 en L ou en T</b>, et un poisson-globe arrive !', 'Touche-le <b>deux fois</b> : il gonfle et vide tout autour de lui.', 'globe');
      lecon(num('La vieille ancre'), { etapes: [{ t: 'L’<b>ancre</b> est sous le sable ! Aligne des pièces <b>à côté</b> pour la dégager.', avant: debut, trajet: va('objet'), halo: () => cases((o, i) => o && o.t === 'o' && J.partie.cache[i]), jusqua: ou(des(() => J.partie.buts[0].reste < J.partie.buts[0].n), joues(3)) }], fin: 'Dégage <b>toute l’ancre</b> : le reste du sable peut rester !', aides: AIDES() });
      lecon(num('Le jardin de corail'), { etapes: [
        { t: 'Aligne des pièces <b>à côté</b> d’un petit corail : il pousse !', avant: debut, trajet: va('corail'), halo: () => cases(o => o && o.t === 'o'), jusqua: ou(fait('obstacle'), parti('corail')) },
        { t: 'Encore une fois à côté, et il <b>fleurit</b> !', avant: debut, trajet: va('ouvrir'), halo: () => cases(o => o && o.t === 'o' && o.n === 1), saute: () => J.vu.obstacle >= 2, jusqua: ou(fait('obstacle', 2), joues(3)) }], fin: 'Fais fleurir <b>tout le jardin</b> !', aides: AIDES() });
      lecon(num('Le soir'), { etapes: [
        { t: 'S’il ne descend pas, le <b>caneton</b> mange la pièce à sa droite.', avant() { note(); }, halo: () => cases(o => o && o.t === 'b') },
        { t: 'Aligne des pièces <b>sous lui</b> pour le faire descendre !', saute: () => bouge(), avant() { debut(); note(); }, trajet: va('bebe'), jusqua: ou(descendu, joues(3)) }], fin: 'Amène-les tous <b>jusqu’en bas</b> !', aides: AIDES() });
  },
});
