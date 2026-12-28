/* Matchalot : l'habit du but, des coups et des panneaux. Naka a choisi « Marée » le 26 déc. (Corail, Nacre et l'ancien : ecartes/habits/).
   Il sait dessiner le fond d'un panneau, les boutons et le signe de réussite. Le but et les coups : « Masque », choisi par Naka le 26 déc. (18 h 06) ; les six autres styles sont dans ecartes/sept-styles/. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f; else racine.AquaHabits = f(racine.AquaDessin, racine.Peintre); })(typeof self !== 'undefined' ? self : this, function (D, Peintre) {
  'use strict';
  const { rr, deg, alea } = D, TAU = Math.PI * 2, borne = (v, a, b) => v < a ? a : v > b ? b : v, out = u => 1 - (1 - u) ** 3;
  const O = {}; // ce qui sert à tous

  // ---------- la barre du haut, bouton de pause à gauche, bulles à droite
  O.tuile = (x, X, Y, W, H) => { const r = Math.min(17, H * .4); rr(x, X - 1.6, Y + 1.4, W + 3.2, H + 3.2, r + 1.6); x.fillStyle = '#0b4358'; x.fill(); rr(x, X - 1.6, Y - 1.6, W + 3.2, H + 3.2, r + 1.6); x.fill(); rr(x, X, Y, W, H, r); x.fillStyle = deg(x, X, Y, X + W * .6, Y + H, ['#3aa9bf', [.55, '#1d7c95'], [1, '#19708a']]); x.fill(); x.save(); x.clip(); rr(x, X, Y + 1.6, W, H + 6, r); x.lineWidth = 1.8; x.strokeStyle = 'rgba(255,255,255,.32)'; x.stroke(); x.restore(); };
  // la flèche de retour avec sa petite pastille de pause, comme dans les autres jeux
  O.pause = (x, X, Y, W, H) => { x.save(); O.tuile(x, X, Y, W, H); const a = X + W / 2, b = Y + H / 2; x.strokeStyle = '#fff'; x.lineWidth = 3.2; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(a + 8, b); x.lineTo(a - 8, b); x.moveTo(a - 1, b - 7); x.lineTo(a - 8, b); x.lineTo(a - 1, b + 7); x.stroke(); const p = X + W - 3.5, q = Y + 3.5; x.beginPath(); x.arc(p, q, 10.5, 0, 7); x.fillStyle = '#0b4358'; x.fill(); x.beginPath(); x.arc(p, q, 8.5, 0, 7); x.fillStyle = '#ffd86b'; x.fill(); x.fillStyle = '#0b2f4a'; x.fillRect(p - 3.4, q - 4, 2.3, 8); x.fillRect(p + 1.1, q - 4, 2.3, 8); x.restore(); };
  O.bulle = (x, X, Y, R) => { const q = x.createRadialGradient(X - R * .3, Y - R * .4, 1, X, Y, R); q.addColorStop(0, '#fff'); q.addColorStop(.3, '#c9f0f8'); q.addColorStop(1, '#3fb2cf'); x.beginPath(); x.arc(X, Y, R, 0, 7); x.fillStyle = q; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#2a8fae'; x.stroke(); };
  O.largeurCompteur = (x, n) => { x.font = D.police(800, 18, 'N'); return Math.max(62, 43 + x.measureText(String(n)).width); };
  O.compteur = (x, X, Y, W, H, n) => { x.save(); O.tuile(x, X, Y, W, H); O.bulle(x, X + 20, Y + H / 2 + .5, 9.5); D.texte(x, String(n), X + 34 + (W - 43) / 2, Y + H / 2 + 6.5, D.police(800, 18, 'N'), '#fff', 'center'); x.restore(); };

  // ---------- les boutons
  /* un galet poli, un peu irrégulier : la forme du bouton « Reprendre » de l'app */
  O.galet = (x, X, Y, W, H) => { const P = (a, b) => [X + (a - 2) / 320 * W, Y + (b - 1) / 64 * H], c = (...n) => x.bezierCurveTo(...P(n[0], n[1]), ...P(n[2], n[3]), ...P(n[4], n[5])); x.beginPath(); x.moveTo(...P(34, 5)); c(70, 1, 130, 3, 176, 3); c(222, 3, 266, 0, 296, 6); c(326, 12, 323, 22, 322, 33); c(321, 44, 312, 58, 288, 62); c(264, 66, 214, 64, 160, 63); c(106, 62, 72, 66, 36, 62); c(0, 58, 2, 48, 2, 33); c(2, 18, 10, 8, 34, 5); x.closePath(); };
  const galet = (x, z, appui, C, t, f, coul) => {
    const { x: X, y: Y, w: W, h: H } = z, e = appui ? 3 : 0; x.save(); O.galet(x, X, Y + 5, W, H); x.fillStyle = C.bord; x.fill(); O.galet(x, X, Y + e, W, H); x.fillStyle = deg(x, 0, Y + e, 0, Y + e + H, C.haut); x.fill(); x.lineWidth = 1.4; x.strokeStyle = C.bord; x.stroke();
    x.save(); O.galet(x, X, Y + e, W, H); x.clip(); O.galet(x, X + 2, Y + e + 2.4, W - 4, H + 6); x.lineWidth = 2; x.strokeStyle = C.reflet; x.stroke(); x.restore(); D.texte(x, t, X + W / 2, Y + e + H / 2 + 6.4, f, coul, 'center', W - 22); x.restore();
  };
  const CORAIL = { haut: ['#ffb4a4', [.5, '#ff8f84'], [1, '#ee666d']], bord: '#a83e52', reflet: 'rgba(255,240,232,.7)' }, grand = z => D.police(700, z.demi ? 17 : 20, 'F'), petit = z => D.police(800, z.demi ? 15 : 17, 'N');
  /* un curseur de volume : son nom et ce qu'il vaut au-dessus, une rigole creuse qui se remplit de corail, et un galet de nacre à pousser du pouce */
  const curseur = (x, z, v, tenu, choisi) => {
    const h = 15, X = z.x + 2, W = z.w - 4, Y = z.cy - h / 2, xb = z.x0 + z.l * v, r = z.r * (tenu ? 1.1 : 1), ty = z.haut + Math.min(22, z.h * .38 + 2); x.save(); D.texte(x, z.t, z.x + 8, ty, D.police(700, 19, 'F'), '#fff', 'left'); D.texte(x, v > 0 ? Math.round(v * 100) + ' %' : z.curseur.zero, z.x + z.w - 8, ty, D.police(800, 16.5, 'N'), '#fff', 'right');
    rr(x, X, Y, W, h, h / 2); x.fillStyle = deg(x, 0, Y, 0, Y + h, ['#062f45', '#0d4c66']); x.fill(); if (v > 0) { x.save(); x.clip(); rr(x, X, Y, v >= 1 ? W : xb - X, h, h / 2); x.fillStyle = deg(x, 0, Y, 0, Y + h, ['#ffb4a4', [.5, '#ff8f84'], [1, '#ee666d']]); x.fill(); x.restore(); } rr(x, X, Y, W, h, h / 2); x.lineWidth = 2; x.strokeStyle = '#a9dfe6'; x.stroke();
    if (choisi) { x.beginPath(); x.arc(xb, z.cy, r + 6, 0, 7); x.lineWidth = 3; x.strokeStyle = '#ffe9a0'; x.stroke(); }
    x.beginPath(); x.arc(xb, z.cy + 3.5, r + .8, 0, 7); x.fillStyle = '#7faabe'; x.fill(); x.beginPath(); x.arc(xb, z.cy, r, 0, 7); x.fillStyle = deg(x, 0, z.cy - r, 0, z.cy + r, ['#ffffff', [.55, '#eaf4f8'], [1, '#d3e5ee']]); x.fill(); x.lineWidth = 1.4; x.strokeStyle = '#7faabe'; x.stroke(); x.beginPath(); x.arc(xb, z.cy, r * .36, 0, 7); x.fillStyle = v > 0 ? '#ff8f84' : '#9db7c4'; x.fill(); x.restore();
  };
  const boutons = (C, coul) => (x, z, appui) => (z.plein ? galet(x, z, appui, CORAIL, z.t, grand(z), '#4a0f1c') : galet(x, z, appui, C, z.t, petit(z), coul));
  const barre = (vide, plein, bord) => (x, X, Y, W, p, fini) => { x.save(); rr(x, X, Y, W, 7, 3.5); x.fillStyle = vide; x.fill(); if (p > 0 || fini) { x.save(); x.clip(); rr(x, X, Y, Math.max(7, W * (fini ? 1 : p)), 7, 3.5); x.fillStyle = plein; x.fill(); x.restore(); } rr(x, X, Y, W, 7, 3.5); x.lineWidth = 1.2; x.strokeStyle = bord; x.stroke(); x.restore(); };

  // un dessin fait une fois, à la bonne taille, puis seulement copié
  const cache = new WeakMap(), image = (J, cle, W, H, f) => { let C = cache.get(J); if (!C) cache.set(J, C = new Map()); const k = Math.min(3, J.dpr), n = cle + '/' + [W | 0, H | 0, k]; let c = C.get(n); if (!c) { if (C.size > 40) C.clear(); c = J.creer(Math.ceil(W * k), Math.ceil(H * k)); const g = c.getContext('2d'); g.scale(k, k); f(g); C.set(n, c); } return c; };
  const pose = (g, c, X, Y, W, H) => g.drawImage(c, X, Y, W, H);
  // le peintre des décors, prêté pour quelques coraux
  const peintre = g => { const t = new Peintre(g, 412, 890, false); t.Y = y => y; t.ombre = t.butte = () => { }; t.accroche = () => { }; t.plante = (X, Y, R, f) => f(); t.sc = () => 'rgba(0,0,0,0)'; return t; };

  // ====================================================================== LA MARÉE : le cadre du plateau, l'eau qui monte
  const maree = { nom: 'Marée', sombre: true, creux: 30, tete: 58, etoilesDehors: true, enBas: true, duree: 620, coulTitre: '#fff', coulTexte: '#fff', coulBulles: '#fff', titre: 38,
    hud: { num: '#fff', mot: '#fff', coche: '#a6f0ea' }, barre: barre('#4d93a5', '#c9f7f4', '#0a3a4a'), bandeau: { bord: '#6b4a24', haut: '#2a8197', bas: '#1a657b', encre: '#fff' },
    curseur, bouton: boutons({ haut: ['#ffffff', [.55, '#eaf4f8'], [1, '#d3e5ee']], bord: '#7faabe', reflet: '#fff' }, '#0b2f4a') };
  // ---------- le but et les coups (les bonbonnes et leurs plaques : ecartes/compteurs/, trois-bonbonnes/ et sept-styles/)
  const mele = (a, b, u) => 'rgb(' + [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * u)).join() + ')', DEBUT = -112, TOUR = 224, angle = t => (DEBUT + TOUR * t) * Math.PI / 180 - Math.PI / 2;
  /* le cadran : une piste ronde, ce qui reste en couleur (pêche au début, eau ensuite), une aiguille arrondie, et le nombre */
  const cadran = (x, CX, CY, r, t, dit, c) => {
    const m = r * .84, l = r * .13, trait = (a, b, k, w = l) => { x.beginPath(); x.arc(CX, CY, m, angle(a), angle(b)); x.lineWidth = w; x.strokeStyle = k; x.stroke(); }; x.save(); x.lineCap = 'round'; trait(0, 1, c.piste); const q = u => (u < .3 ? mele(c.peche, c.miel, borne((u - .1) / .2, 0, 1)) : mele(c.miel, c.eau, borne((u - .3) / .28, 0, 1)));
    if (t > .004) { x.lineCap = 'round'; trait(0, Math.min(t, .02), q(0)); trait(Math.max(0, t - .01), t, q(t)); x.lineCap = 'butt'; const N = Math.max(1, Math.ceil(t * 44)); for (let i = 0; i < N; i++) trait(t * i / N, Math.min(t, t * (i + 1) / N + .004), q(t * (i + .5) / N)); }
    const a = angle(t), C = Math.cos(a), S = Math.sin(a), ligne = (d0, d1, w, k) => { x.beginPath(); x.moveTo(CX + C * r * d0, CY + S * r * d0); x.lineTo(CX + C * r * d1, CY + S * r * d1); x.lineWidth = w; x.strokeStyle = k; x.stroke(); }; x.lineCap = 'round'; ligne(.7, .92, r * .235, c.fond); ligne(.7, .92, r * .125, c.aiguille); x.restore();
    D.texte(x, String(dit), CX, CY + r * .24, D.police(700, r * .82, 'F'), c.encre, 'center'); D.texte(x, dit > 1 ? 'coups' : 'coup', CX, CY + r * .66, D.police(800, Math.max(12.5, r * .34), 'N'), c.encre, 'center');
  };
  const rond = (x, X, Y, r) => { x.beginPath(); x.arc(X, Y, r, 0, 7); };
  /* mise(w, large, ph) rend, dans le repère de l'image : obj [x, y, largeur] pour le but, fond(g) dessiné une fois, anim [x, y, l, h] et bouge(g, t, dit, v) redessinés quand les coups changent (v : l'aiguille est en route). */
  const EAU2 = ['#2b8197', '#20697f'], ligne = (x, k, l, f) => { x.beginPath(); f(); x.lineWidth = l; x.strokeStyle = k; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
  // ---------- « Masque » : le but dans la vitre d'un masque de plongée, les coups dans un cadran au creux du tuba
  let MASQUE; { const GOMME = ['#d3f2ec', [.5, '#aee0dc'], [1, '#8bcaca']], BORD = '#4f9ba3', c0 = { fond: '#28798f', piste: 'rgba(214,246,250,.2)', peche: [255, 205, 176], miel: [246, 236, 200], eau: [176, 234, 232], aiguille: '#ffb5a6', encre: '#fff' };
    const forme = (x, X, Y, W, H, r, n, nh) => { const c = X + W / 2; x.beginPath(); x.moveTo(X + r, Y); x.lineTo(X + W - r, Y); x.bezierCurveTo(X + W - r * .3, Y, X + W, Y + r * .35, X + W, Y + r); x.lineTo(X + W, Y + H - r); x.bezierCurveTo(X + W, Y + H - r * .3, X + W - r * .4, Y + H, X + W - r, Y + H); x.lineTo(c + n, Y + H); x.bezierCurveTo(c + n * .72, Y + H, c + n * .72, Y + H + nh, c + n * .3, Y + H + nh); x.lineTo(c - n * .3, Y + H + nh); x.bezierCurveTo(c - n * .72, Y + H + nh, c - n * .72, Y + H, c - n, Y + H); x.lineTo(X + r, Y + H); x.bezierCurveTo(X + r * .4, Y + H, X, Y + H - r * .3, X, Y + H - r); x.lineTo(X, Y + r); x.bezierCurveTo(X, Y + r * .35, X + r * .3, Y, X + r, Y); x.closePath(); };
    const masque = (x, X, Y, W, H, nh) => { const r = 27, b = 6; for (const s of [X - 2.5, X + W - 5.5]) { rr(x, s, Y + H * .32, 8, H * .34, 3); x.fillStyle = '#3f8f9b'; x.fill(); } x.save(); x.translate(0, 2.6); forme(x, X, Y, W, H, r, 34, nh); x.fillStyle = '#3f8790'; x.fill(); x.restore(); forme(x, X, Y, W, H, r, 34, nh); x.fillStyle = deg(x, 0, Y, 0, Y + H + nh, GOMME); x.fill(); x.lineWidth = 1.3; x.strokeStyle = BORD; x.stroke(); ligne(x, 'rgba(63,135,144,.5)', 1.8, () => { for (const s of [-1, 1]) { x.moveTo(X + W / 2 + s * 6, Y + H + nh * .28); x.lineTo(X + W / 2 + s * 4.4, Y + H + nh * .62); } });
      rr(x, X + b, Y + b, W - 2 * b, H - 2 * b, r - b); x.fillStyle = deg(x, 0, Y, 0, Y + H, EAU2); x.fill(); x.lineWidth = 1.4; x.strokeStyle = '#1b5b6f'; x.stroke(); x.save(); x.clip(); x.fillStyle = 'rgba(255,255,255,.09)'; for (const [a, l] of [[.56, 26], [.68, 9]]) { x.beginPath(); x.moveTo(X + W * a, Y); x.lineTo(X + W * a + l, Y); x.lineTo(X + W * a + l - 34, Y + H); x.lineTo(X + W * a - 34, Y + H); x.closePath(); x.fill(); } x.restore(); };
    const tube = (x, l, f, bout) => { ligne(x, '#cf8f82', l + 2.6, f); ligne(x, '#ffcabb', l, f); x.save(); x.translate(-l * .2, -l * .12); ligne(x, 'rgba(255,255,255,.5)', l * .2, f); x.restore(); if (bout) { const [X, Y] = bout; rr(x, X - l / 2 - 1.8, Y - 2, l + 3.6, 12, 4); x.fillStyle = '#f7ab9b'; x.fill(); x.lineWidth = 1.2; x.strokeStyle = '#cf8f82'; x.stroke(); } };
    const montre = (x, CX, CY, R, t, d) => { rond(x, CX, CY + 2.4, R); x.fillStyle = '#3f8790'; x.fill(); rond(x, CX, CY, R); x.fillStyle = deg(x, 0, CY - R, 0, CY + R, GOMME); x.fill(); x.lineWidth = 1.3; x.strokeStyle = BORD; x.stroke(); rond(x, CX, CY, R - 5); x.fillStyle = deg(x, 0, CY - R, 0, CY + R, EAU2); x.fill(); x.lineWidth = 1.2; x.strokeStyle = '#1b5b6f'; x.stroke(); cadran(x, CX, CY, R - 5, t, d, c0); };
    MASQUE = { nom: 'Masque', sombre: true, hud: { num: '#fff', mot: '#fff', coche: '#c5f3ec' }, barre: barre('#5b9fb0', '#d4f6f1', '#20697f'), bandeau: { bord: '#aee0dc', haut: '#2b8197', bas: '#20697f', encre: '#fff' },
      mise: (w, large, ph) => {
        if (!large) { const R = 40, CX = w - 20 - R, CY = 57, W = CX - R - 14 - 6; return { obj: [13, 32, W - 14], fond: g => { tube(g, 8.5, () => { g.moveTo(6 + W - 12, 82); g.bezierCurveTo(6 + W + 6, 97, CX - 30, 102, CX, 102); g.bezierCurveTo(CX + 34, 102, w - 9, 88, w - 9, 62); g.lineTo(w - 9, 24); }, [w - 9, 17]); masque(g, 6, 20, W, 70, 14); }, anim: [CX - R - 4, CY - R - 4, 2 * R + 8, 2 * R + 9], bouge: (g, t, d) => montre(g, CX, CY, R, t, d) }; }
        const R = Math.min(52, (ph - 78 - 90 - 26) / 2), CX = 6 + w / 2, CY = 78 + 90 + 22 + R; return { obj: [26, 95, w - 40], fond: g => { tube(g, 10, () => { g.moveTo(w - 34, 160); g.bezierCurveTo(w - 30, CY + 4, CX + R + 34, CY + R * .8, CX + R * .6, CY + R * .5); }); masque(g, 6, 78, w, 88, 17); }, anim: [CX - R - 4, CY - R - 4, 2 * R + 8, 2 * R + 9], bouge: (g, t, d) => montre(g, CX, CY, R, t, d) };
      } };
  }

  // ---------- la vague (même houle que la marée de l'app : crêtes pointues, creux larges)
  const P = 384, LIGNE = 66, HB = 116, houle = L => t => { let x = t, y = 0; for (const [A, m, f, Q] of L) { const k = TAU * m / P; x -= Q * A * Math.sin(k * t + f); y -= A * Math.cos(k * t + f); } return [x, y]; };
  const HL = [houle([[9, 1, 2.2, 1], [6, 2, .4, 1], [1.6, 5, 1, 1]]), houle([[10, 1, 4.6, 1], [7, 3, 2, 1], [1.8, 7, 0, 1]]), houle([[13, 1, .75, 1], [6.5, 2, 3.3, 1.1], [3, 5, 1.2, 1.1], [1.2, 11, 2, 1]])];
  const TEINTES = [['rgba(223,247,247,.62)', 'rgba(159,223,231,.8)'], ['rgba(189,238,240,.8)', 'rgba(108,201,216,.92)'], ['rgba(181,238,240,.6)', [.36, 'rgba(111,208,220,.75)'], [.68, 'rgba(67,180,202,.92)'], [.86, '#2f9fb9'], [1, '#2f9fb9']]];
  const bande = (J, k) => image(J, 'vague' + k, P, HB, g => {
    const h = HL[k], z = [.42, .62, 1][k], trace = d => { g.beginPath(); for (let t = -96; t <= 2 * P; t += 6) { const [x, y] = h(t); g[t > -96 ? 'lineTo' : 'moveTo'](x, LIGNE + y + d); } }; trace(0); g.lineTo(2 * P, HB); g.lineTo(-120, HB); g.closePath(); g.fillStyle = deg(g, 0, LIGNE - 18, 0, HB, TEINTES[k]); g.fill();
    if (k === 2) { trace(12); g.lineWidth = 11; g.lineJoin = 'round'; g.strokeStyle = 'rgba(233,255,251,.2)'; g.stroke(); }
    const R = alea(40 + k * 7), L = []; for (let t = 0; t < P; t += 4.4) { const [x, y] = h(t), [, y2] = h(t + 7), haut = borne((5 - y) / 22 + (y2 > y ? .12 : -.06), 0, 1); L.push([x + 4 * (R() - .5), LIGNE + y, (1.2 + 6.4 * haut * (.3 + .7 * R())) * z, R(), haut]); }
    for (const c of [0, 1]) for (const dx of [-P, 0, P]) for (const [x, y, r, q, u] of L) { const X = x + dx; if (X < -30 || X > P + 30) continue; g.beginPath(); if (!c) { if (u <= .16) continue; g.arc(X + 2, y + r * .55 + 3.2 * z, r * 1.08, 0, 7); g.fillStyle = k === 2 ? '#a9e4ea' : '#bdeaf0'; } else { if (u > .16) g.arc(X, y + r * .25, r, 0, 7); g.fillStyle = '#fff'; } g.fill(); if (c && u > .42 && q > .66) { g.beginPath(); g.arc(X - 8 + 16 * q, y - r - 7 * q * z, (.7 + 3 * (q - .5)) * z, 0, 7); g.fill(); } }
    trace(1.2); g.lineWidth = 3 * z; g.strokeStyle = '#fff'; g.lineJoin = 'round'; g.stroke();
  });
  const crete = (J, X, t) => { const T = ((X + t) % P + P) % P; let best = 0, d = 1e9; for (let s = -24; s < P + 24; s += 8) { const [x, y] = HL[2](s), e = Math.abs(x - T); if (e < d) { d = e; best = y; } } return best; };
  maree.fond = (J, g, L, u, quoi) => {
    const W = J.W, H = J.H, t = J.reg.calme ? 0 : J.t, e = J.reg.calme ? 1 : out(u), S = L.y + (L.et ? 6 : 0), dy = (1 - e) * (H - S + 70); g.fillStyle = deg(g, 0, 0, 0, S, [`rgba(70,170,194,${.12 * e})`, `rgba(40,140,168,${.46 * e})`]); g.fillRect(0, 0, W, H); g.translate(0, dy); J._surf = S;
    const v = [-t * P / 17000, t * P / 12000, -t * P / 15000], met = k => { const c = bande(J, k), x0 = ((v[k] % P) + P) % P - P; for (let x = x0; x < W; x += P) pose(g, c, x, S - LIGNE - [18, 8, 0][k], P + .6, HB); };
    met(0); met(1);
    // le petit locataire du niveau flotte sur la vague
    const nom = J._icone(J.partie.buts[0]), flotte = ['poulpe', 'tortue', 'ermite', 'clown', 'caneton', 'bouteille', 'crabe', 'dragon1', 'pelote', 'loutre', 'phoque'].includes(nom) ? nom : J.niv.flotte || 'clown', X = J.W / 2 + Math.min(L.w * .36, 150), yv = crete(J, X, -v[2]), pente = (crete(J, X + 14, -v[2]) - crete(J, X - 14, -v[2])) / 28;
    g.save(); g.translate(X, S + yv - 8); g.rotate(pente * .8 - .06); J.atlas(g, flotte, 0, 0, 58); g.restore(); met(2);
    g.fillStyle = deg(g, 0, S + HB - LIGNE - 2, 0, S + HB - LIGNE + 320, ['#2f9fb9', [.08, '#2691ac'], [.3, '#1a7796'], [.6, '#125f7e'], [1, '#0a4767']]); g.fillRect(0, S + HB - LIGNE - 1.5, W, H - S + 80);
    const hb = Math.min(150, H - S - 60); if (hb > 60) pose(g, image(J, 'fond', W, 150, q => { const p = peintre(q); q.globalAlpha = .5; for (const s of [0, 1]) { const m = X => (s ? W - X : X), k = W > 700 ? 1.25 : 1; p.corail(m(16 * k), 152, 104 * k, { c: '#1d8f96', bout: '#5cc6c4', s: 3 + s, sol: false }); p.eventail(m(62 * k), 152, 66 * k, { c: '#1c7f93', bout: '#58bccb', s: 5 + s }); p.anemone(m(98 * k), 152, 38 * k, { c: '#23909c', bout: '#74d0d2', s: 2 + s, sol: false }); } }), 0, H - 150, W, 150);
    const bc = Math.max(20, L.x + 6); /* jamais devant un texte */ if (!J.reg.calme && J.bulleImg) for (let i = 0; i < 9; i++) { const q = ((t / (5200 + i * 700) + i * .37) % 1), hh = H - S - 40, r = 3 + (i * 5) % 6; g.globalAlpha = Math.min(1, (1 - q) * 5, q * 6) * .8; pose(g, J.bulleImg, (i % 2 ? W - ((i * .37 + .1) % 1) * bc : ((i * .37 + .1) % 1) * bc) + Math.sin(t / 700 + i) * 3 - r, H - q * hh - r, 2 * r, 2 * r); } g.globalAlpha = 1;
  };
  // le signe de réussite, posé sur la vague au milieu : [x, y, rayon, pente]
  maree.placeSigne = J => { const t = J.reg.calme ? 0 : J.t, X = J.W / 2, a = -t * P / 15000; return [X, J._surf - 17 + crete(J, X, -a) * .8, 38, (crete(J, X + 14, -a) - crete(J, X - 14, -a)) / 28 * .5]; };

  return { O, MAREE: maree, MASQUE };
});
