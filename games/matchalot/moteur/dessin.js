/* Matchalot : ce qui se dessine une fois (cadre du plateau, cases, panneaux). Tout est peint dans des images en mémoire. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else racine.AquaDessin = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const D = {};
  const FR = 'Fraunces, Georgia, serif', NU = '"Nunito Sans", system-ui, sans-serif';
  D.police = (graisse, taille, f, ital) => `${ital ? 'italic ' : ''}${graisse} ${taille}px ${f === 'F' ? FR : NU}`;
  const alea = g => { let a = g >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  D.alea = alea;
  const rr = D.rr = (x, X, Y, W, H, r) => { r = Math.min(r, W / 2, H / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
  const deg = D.deg = (x, x0, y0, x1, y1, S) => { const g = x.createLinearGradient(x0, y0, x1, y1); S.forEach((c, i) => Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(i / (S.length - 1), c)); return g; };

  // ---------- contour d'un plateau de n'importe quelle forme, trous compris
  D.boucles = (w, h, on) => {
    const A = (x, y) => x >= 0 && y >= 0 && x < w && y < h && on[y * w + x], suite = new Map(), cle = (x, y) => x + ',' + y;
    const aj = (x0, y0, x1, y1) => { const k = cle(x0, y0); if (!suite.has(k)) suite.set(k, []); suite.get(k).push([x1, y1]); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (A(x, y)) { if (!A(x, y - 1)) aj(x, y, x + 1, y); if (!A(x + 1, y)) aj(x + 1, y, x + 1, y + 1); if (!A(x, y + 1)) aj(x + 1, y + 1, x, y + 1); if (!A(x - 1, y)) aj(x, y + 1, x, y); }
    const L = [];
    while (suite.size) {
      const [k0] = suite.keys(); let [x, y] = k0.split(',').map(Number), dx = 0, dy = 0; const B = [];
      for (;;) {
        const k = cle(x, y), S = suite.get(k); if (!S || !S.length) break;
        // à un croisement en coin, on tourne à droite : deux cases qui se touchent par la pointe restent séparées
        let q = 0; if (S.length > 1) q = S.findIndex(p => { const a = p[0] - x, b = p[1] - y; return a === -dy && b === dx; }); if (q < 0) q = 0;
        const n = S.splice(q, 1)[0]; if (!S.length) suite.delete(k);
        const ndx = n[0] - x, ndy = n[1] - y; if (ndx !== dx || ndy !== dy) B.push([x, y]); dx = ndx; dy = ndy; x = n[0]; y = n[1];
        if (cle(x, y) === k0) break;
      }
      // le premier point n'est peut-être pas un coin
      const m = B.length; const net = B.filter((p, i) => { const a = B[(i + m - 1) % m], b = B[(i + 1) % m]; return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1])); });
      if (net.length > 2) L.push(net);
    }
    return L;
  };
  // points d'une boucle, décalée de d vers l'extérieur, coins arrondis de rayon r
  D.lisse = (B, c, d, r, pas) => {
    const m = B.length, P = [], S = Math.sign;
    const V = B.map((p, i) => { const a = B[(i + m - 1) % m], b = B[(i + 1) % m], u = [S(p[0] - a[0]), S(p[1] - a[1])], v = [S(b[0] - p[0]), S(b[1] - p[1])]; const convexe = u[0] * v[1] - u[1] * v[0] > 0; return { x: p[0] * c + d * (u[1] + v[1]), y: p[1] * c - d * (u[0] + v[0]), u, v, r: convexe ? r + d : Math.max(1, r - d) }; });
    for (let i = 0; i < m; i++) {
      const a = V[i], b = V[(i + 1) % m], z = V[(i + m - 1) % m];
      const lb = Math.hypot(b.x - a.x, b.y - a.y), lz = Math.hypot(a.x - z.x, a.y - z.y), R = Math.max(.5, Math.min(a.r, lb / 2, lz / 2));
      const cx = a.x + (-a.u[0] + a.v[0]) * R, cy = a.y + (-a.u[1] + a.v[1]) * R, n = Math.max(3, Math.ceil(R * 1.57 / pas));
      const p0 = [a.x - a.u[0] * R, a.y - a.u[1] * R], a0 = Math.atan2(p0[1] - cy, p0[0] - cx), sens = (a.u[0] * a.v[1] - a.u[1] * a.v[0]) > 0 ? 1 : -1;
      for (let k = 0; k <= n; k++) { const t = a0 + sens * Math.PI / 2 * k / n; P.push([cx + Math.cos(t) * R, cy + Math.sin(t) * R]); }
      const Rb = Math.max(.5, Math.min(b.r, lb / 2, Math.hypot(V[(i + 2) % m].x - b.x, V[(i + 2) % m].y - b.y) / 2)), L = lb - R - Rb, q = Math.floor(L / pas);
      for (let k = 1; k < q; k++) P.push([a.x + a.v[0] * (R + L * k / q), a.y + a.v[1] * (R + L * k / q)]);
    }
    return P;
  };
  const tracer = (x, P) => { P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); };
  // des points à distance régulière le long d'une boucle
  const semer = (P, pas) => { const O = []; let reste = pas / 2; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .01) continue; let t = reste; while (t < l) { O.push([a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l, Math.atan2(b[1] - a[1], b[0] - a[0])]); t += pas; } reste = t - l; } return O; };

  /* cadre + eau + cases. style : 'gres' (Plongée) ou 'corde' (Expédition). Renvoie la marge autour des cases. */
  D.MARGE = 26;
  D.plateau = (x, w, h, on, c, style, teinte) => {
    const L = D.boucles(w, h, on), r = Math.min(15, c * .3), pad = 4, b = Math.max(8, Math.min(10, c * .2));
    const T = teinte || ['#30899a', '#2b8192', '#26788a'];
    const chemin = d => { x.beginPath(); for (const B of L) tracer(x, D.lisse(B, c, d, r, 3)); };
    const corde = style === 'corde';
    x.save();
    x.translate(0, 6); chemin(pad + b + 2.6); x.fillStyle = corde ? '#24140a' : '#4f3418'; x.fill('evenodd'); x.translate(0, -6);
    chemin(pad + b + 2.6); x.fillStyle = corde ? '#3a2210' : '#6b4a24'; x.fill('evenodd');
    chemin(pad + b + (corde ? 1 : .4)); x.fillStyle = corde ? '#c49a5c' : deg(x, 0, 0, 0, h * c, ['#f0d9a8', [.6, '#c99c62'], '#a77a44'].map((q, i) => Array.isArray(q) ? q : [i / 2, q])); x.fill('evenodd');
    if (corde) {
      for (const B of L) {
        const P = D.lisse(B, c, pad + b / 2 + .4, r, 2);
        for (const [px, py, a] of semer(P, 5.4)) { x.save(); x.translate(px, py); x.rotate(a + .72); x.beginPath(); x.ellipse(0, 0, b * .72, 2.05, 0, 0, 7); x.fillStyle = '#ead09a'; x.fill(); x.beginPath(); x.ellipse(0, 2.4, b * .72, .85, 0, 0, 7); x.fillStyle = '#8a6034'; x.fill(); x.restore(); }
      }
      chemin(pad + b + 1.4); x.lineWidth = 1.6; x.strokeStyle = 'rgba(58,34,16,.75)'; x.stroke();
    } else {
      const R = alea(5), C = ['#d9bc86', '#9cbcb5', '#b9906a', '#c9a46c', '#e6cc96', '#a7845a'];
      for (const B of L) for (const [px, py] of semer(D.lisse(B, c, pad + b / 2, r, 2), 24)) {
        const jx = (R() - .5) * 6, rx = 2.6 + R() * 1.2, ry = 1.7 + R() * 1.1; x.save(); x.translate(px + jx * .4, py + jx * .1);
        x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fillStyle = C[(R() * 6) | 0]; x.fill(); x.lineWidth = .7; x.strokeStyle = '#6b4a24'; x.stroke();
        x.beginPath(); x.ellipse(-rx * .3, -ry * .35, rx * .4, ry * .3, 0, 0, 7); x.fillStyle = 'rgba(255,255,255,.45)'; x.fill(); x.restore();
      }
    }
    chemin(pad); x.lineWidth = 2; x.strokeStyle = 'rgba(40,20,6,.55)'; x.stroke(); x.fillStyle = T[2]; x.fill('evenodd');
    x.globalCompositeOperation = 'destination-out'; // les trous laissent voir la mer
    for (const B of L) { let aire = 0; B.forEach((p, i) => { const q = B[(i + 1) % B.length]; aire += p[0] * q[1] - q[0] * p[1]; }); if (aire < 0) { x.beginPath(); tracer(x, D.lisse(B, c, pad + b + 2.6, r, 3)); x.fill(); } }
    x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < w * h; i++) if (on[i]) { const X = i % w, Y = (i / w) | 0; rr(x, X * c + .5, Y * c + .5, c - 1, c - 1, 6); x.fillStyle = (X + Y) % 2 ? T[1] : T[0]; x.fill(); x.lineWidth = .6; x.strokeStyle = 'rgba(8,50,64,.24)'; x.stroke(); }
    x.restore();
  };

  // ---------- petits dessins
  D.etoile = (x, X, Y, r, plein, bord) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .47 : r; x[k ? 'lineTo' : 'moveTo'](X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.lineJoin = 'round'; if (bord) { x.lineWidth = r * .16; x.strokeStyle = bord; x.stroke(); } x.fillStyle = plein; x.fill(); };
  D.coche = (x, X, Y, s, c, l) => { x.beginPath(); x.moveTo(X - s * .42, Y + s * .04); x.quadraticCurveTo(X - s * .22, Y + s * .12, X - s * .1, Y + s * .38); x.quadraticCurveTo(X + s * .1, Y - s * .12, X + s * .46, Y - s * .4); x.lineWidth = l || s * .16; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = c; x.stroke(); };
  D.texte = (x, t, X, Y, f, c, al, max) => { x.font = f; x.fillStyle = c; x.textAlign = al || 'left'; x.textBaseline = 'alphabetic'; if (max && x.measureText(t).width > max) { const m = /(\d+(?:\.\d+)?)px/.exec(f); x.font = f.replace(m[0], (m[1] * max / x.measureText(t).width).toFixed(2) + 'px'); } x.fillText(t, X, Y); return x.measureText(t).width; };
  // un texte blanc au contour bleu nuit : lisible sur une eau très claire comme sur une roche foncée, sans ombre floue
  D.contour = (x, t, X, Y, f, max, l) => { D.texte(x, t, X, Y, f, 'rgba(0,0,0,0)', 'center', max); x.lineJoin = 'round'; x.lineWidth = l; x.strokeStyle = '#0b4c60'; x.strokeText(t, X, Y + .6); x.fillStyle = '#fff'; x.fillText(t, X, Y); };
  // un texte où chaque ★ est dessinée, pour ne pas dépendre de la police
  D.texteEtoile = (x, t, X, Y, f, c, al, max) => {
    let e = +/(\d+(?:\.\d+)?)px/.exec(f)[1]; const mes = () => { x.font = f; return t.split('★').reduce((s, q, i) => s + x.measureText(q).width + (i ? e * 1.05 : 0), 0); }; let l = mes(); if (max && l > max) { f = f.replace(/(\d+(?:\.\d+)?)px/, (e * max / l).toFixed(2) + 'px'); e = e * max / l; l = mes(); }
    let q = al === 'center' ? X - l / 2 : al === 'right' ? X - l : X; t.split('★').forEach((p, i) => { if (i) { D.etoile(x, q + e * .52, Y - e * .36, e * .52, '#ffcf4a', '#b8660c'); q += e * 1.05; } D.texte(x, p, q, Y, f, c); x.font = f; q += x.measureText(p).width; }); return l;
  };
  D.bois = (x, X, Y, W, H, r) => {
    x.save(); rr(x, X, Y + 4.5, W, H, r); x.fillStyle = '#24140a'; x.fill(); rr(x, X, Y, W, H, r); x.fillStyle = deg(x, 0, Y, 0, Y + H, ['#96603a', [.55, '#7a4a28'], '#6a3e20'].map((q, i) => Array.isArray(q) ? q : [i / 2, q])); x.fill(); x.save(); x.clip();
    const R = alea(11); x.lineWidth = 1; for (let y = Y + 4; y < Y + H; y += 6) { x.strokeStyle = R() < .5 ? 'rgba(40,20,6,.16)' : 'rgba(255,220,170,.09)'; x.beginPath(); x.moveTo(X, y); x.bezierCurveTo(X + W * .3, y + R() * 4 - 2, X + W * .6, y + R() * 4 - 2, X + W, y + R() * 3 - 1); x.stroke(); }
    x.restore(); rr(x, X + 1.2, Y + 1.2, W - 2.4, H - 2.4, r - 1); x.lineWidth = 2.4; x.strokeStyle = '#3a2210'; x.stroke(); rr(x, X + 3, Y + 3, W - 6, H - 6, r - 2); x.lineWidth = .8; x.strokeStyle = 'rgba(255,230,180,.28)'; x.stroke(); x.restore();
  };
  D.clou = (x, X, Y, r) => { x.beginPath(); x.arc(X, Y + 1, r + .6, 0, 7); x.fillStyle = 'rgba(40,20,6,.6)'; x.fill(); const g = x.createRadialGradient(X - r * .3, Y - r * .4, 0, X, Y, r); g.addColorStop(0, '#fbe8a6'); g.addColorStop(.55, '#d9a63e'); g.addColorStop(1, '#7a5420'); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = g; x.fill(); };
  D.parchemin = (x, X, Y, W, H, graine) => {
    const R = alea(graine || 3), P = [], j = () => (R() - .5) * 2.6;
    for (let a = 6; a < W - 5; a += 12) P.push([X + a, Y + 2 + j()]); for (let b = 8; b < H - 5; b += 10) P.push([X + W - 2 + j(), Y + b]); for (let a = W - 6; a > 5; a -= 12) P.push([X + a, Y + H - 2 + j()]); for (let b = H - 8; b > 5; b -= 10) P.push([X + 2 + j(), Y + b]);
    x.save(); x.lineJoin = 'round'; x.translate(0, 3.2); x.beginPath(); tracer(x, P); x.fillStyle = '#3a2210'; x.fill(); x.translate(0, -3.2);
    x.beginPath(); tracer(x, P); x.fillStyle = deg(x, 0, Y, 0, Y + H, [[0, '#f8ecd0'], [.7, '#efdcae'], [1, '#e6cc96']]); x.fill(); const g = x.createRadialGradient(X + W / 2, Y + H / 2, Math.min(W, H) * .3, X + W / 2, Y + H / 2, Math.max(W, H) * .62); g.addColorStop(0, 'rgba(140,90,40,0)'); g.addColorStop(1, 'rgba(140,90,40,.24)'); x.fillStyle = g; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#8a5632'; x.stroke();
    x.beginPath(); x.moveTo(X + 14, Y + H * .55); x.quadraticCurveTo(X + W * .3, Y + H * .55 - 3, X + W * .5, Y + H * .56); x.strokeStyle = 'rgba(167,132,90,.14)'; x.lineWidth = 1; x.stroke(); x.restore();
  };
  D.ardoise = (x, X, Y, W, H, crayon) => {
    x.save(); rr(x, X, Y + 5, W, H, 14); x.fillStyle = 'rgba(8,60,80,.45)'; x.fill(); rr(x, X, Y, W, H, 14); x.fillStyle = '#2c6f82'; x.fill(); rr(x, X + 3, Y + 3, W - 6, H - 6, 11); x.fillStyle = deg(x, 0, Y, 0, Y + H, ['#fbfdfc', '#e9efee']); x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(47,59,66,.07)'; x.lineWidth = 1; for (let y = Y + 16; y < Y + H; y += 14) { x.beginPath(); x.moveTo(X, y); x.lineTo(X + W, y); x.stroke(); } x.restore();
    for (const a of [X + 13, X + W - 13]) { x.beginPath(); x.arc(a, Y + 13, 6, 0, 7); x.fillStyle = '#cfd8db'; x.fill(); x.beginPath(); x.arc(a, Y + 13, 4, 0, 7); x.fillStyle = '#3d4b52'; x.fill(); }
    if (crayon) { x.save(); x.translate(X + W - 82, Y - 2); x.rotate(-.07); x.fillStyle = '#f2c23a'; rr(x, 0, -4, 46, 8, 1.5); x.fill(); x.fillStyle = '#f8d968'; x.fillRect(0, -4, 46, 2.6); x.fillStyle = '#9aa4a8'; x.fillRect(-4, -4, 5, 8); x.beginPath(); x.moveTo(46, -4); x.lineTo(56, 0); x.lineTo(46, 4); x.closePath(); x.fillStyle = '#e8c9a0'; x.fill(); x.beginPath(); x.moveTo(53, -1.2); x.lineTo(56, 0); x.lineTo(53, 1.2); x.closePath(); x.fillStyle = '#2f3b42'; x.fill(); x.restore(); x.beginPath(); x.moveTo(X + W - 85, Y); x.bezierCurveTo(X + W - 80, Y + 21, X + W - 38, Y + 23, X + W - 13, Y + 13); x.lineWidth = 1.7; x.strokeStyle = '#2c3e4a'; x.stroke(); }
    x.restore();
  };
  // manomètre : l'aiguille montre les coups qui restent ; la zone basse est ambre, jamais rouge
  D.manometre = (x, CX, CY, R, n, max, affiche) => {
    const k = R / 32, A = t => (-130 + 260 * t) * Math.PI / 180 - Math.PI / 2; x.save(); x.translate(CX, CY); x.scale(k, k);
    x.beginPath(); x.arc(0, 1.6, 31, 0, 7); x.fillStyle = 'rgba(8,40,54,.4)'; x.fill(); x.beginPath(); x.arc(0, 0, 31, 0, 7); x.fillStyle = '#7d8b92'; x.fill(); let g = x.createRadialGradient(-9, -12, 2, 0, 0, 31); g.addColorStop(0, '#f4f8f9'); g.addColorStop(.6, '#c6d0d4'); g.addColorStop(1, '#8e9ca2'); x.beginPath(); x.arc(0, 0, 29.5, 0, 7); x.fillStyle = g; x.fill(); x.beginPath(); x.arc(0, 0, 26, 0, 7); x.fillStyle = '#fbfcfb'; x.fill();
    x.lineWidth = 4.5; x.lineCap = 'butt'; x.strokeStyle = '#f0c56a'; x.beginPath(); x.arc(0, 0, 23.5, A(0), A(.16)); x.stroke(); x.strokeStyle = '#4fae7a'; x.beginPath(); x.arc(0, 0, 23.5, A(.16), A(1)); x.stroke();
    x.strokeStyle = '#2f3b42'; x.lineWidth = 1.2; for (let i = 0; i <= 8; i++) { const a = A(i / 8); x.beginPath(); x.moveTo(Math.cos(a) * 23, Math.sin(a) * 23); x.lineTo(Math.cos(a) * 19.5, Math.sin(a) * 19.5); x.stroke(); }
    const a = A(Math.max(0, Math.min(1, n / max))); x.strokeStyle = '#d2452f'; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.moveTo(-Math.cos(a) * 3, -Math.sin(a) * 3); x.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); x.stroke(); x.beginPath(); x.arc(0, 0, 3, 0, 7); x.fillStyle = '#2f3b42'; x.fill();
    D.texte(x, String(affiche), 0, 17.5, D.police(700, 13, 'F'), '#2f3b42', 'center'); D.texte(x, affiche > 1 ? 'coups' : 'coup', 0, 25, D.police(800, 6.8, 'N'), '#5b6a72', 'center'); x.restore();
  };
  D.tuyau = (x, X, Y) => { x.save(); x.beginPath(); x.moveTo(X, Y); x.bezierCurveTo(X + 8, Y, X + 12, Y + 7, X + 30, Y + 7); x.lineWidth = 5; x.lineCap = 'round'; x.strokeStyle = '#24333a'; x.stroke(); rr(x, X + 13, Y + 2, 9, 9, 1.5); x.fillStyle = '#c9a24a'; x.fill(); x.lineWidth = 1; x.strokeStyle = '#7a5a20'; x.stroke(); x.restore(); };
  D.barre = (x, X, Y, W, p, fini, encre) => {
    x.save(); const H = encre ? 6.4 : 6; rr(x, X, Y, W, H, encre ? 3 : 2); x.fillStyle = encre ? 'rgba(255,250,235,.55)' : 'rgba(255,255,255,.6)'; x.fill(); x.save(); x.clip(); x.fillStyle = encre ? deg(x, X, 0, X + W, 0, ['#c96a3c', '#b8432a']) : '#2f3b42'; x.fillRect(X, Y, W * (fini ? 1 : p), H);
    if (fini || !encre) { x.strokeStyle = encre ? '#e39a6c' : 'rgba(255,255,255,.3)'; x.lineWidth = 1.4; for (let a = X - 8; a < X + W * (fini ? 1 : p); a += 4.6) { x.beginPath(); x.moveTo(a, Y + H + 1); x.lineTo(a + 5, Y - 1); x.stroke(); } } x.restore();
    rr(x, X, Y, W, H, encre ? 3 : 2); x.lineWidth = 1.2; x.strokeStyle = encre ? 'rgba(74,48,21,.6)' : '#2f3b42'; x.stroke(); x.restore();
  };
  D.boutonRond = (x, X, Y, r, quoi, style) => {
    x.save(); if (style === 'bois') { x.beginPath(); x.arc(X, Y + 3.6, r, 0, 7); x.fillStyle = '#3a2210'; x.fill(); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = deg(x, 0, Y - r, 0, Y + r, ['#a36a3e', '#714421']); x.fill(); x.lineWidth = 2; x.strokeStyle = '#4a2a12'; x.stroke(); } else { x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = 'rgba(6,58,78,.42)'; x.fill(); }
    x.strokeStyle = x.fillStyle = style === 'bois' ? '#fbe7b8' : '#fff'; x.lineCap = 'round'; x.lineJoin = 'round'; const u = r / 22; if (quoi === 'retour') { x.lineWidth = 2.8 * u; x.beginPath(); x.moveTo(X + 3 * u, Y - 7 * u); x.lineTo(X - 4 * u, Y); x.lineTo(X + 3 * u, Y + 7 * u); x.stroke(); } else { x.lineWidth = 3.4 * u; x.beginPath(); x.moveTo(X - 4 * u, Y - 6.5 * u); x.lineTo(X - 4 * u, Y + 6.5 * u); x.moveTo(X + 4 * u, Y - 6.5 * u); x.lineTo(X + 4 * u, Y + 6.5 * u); x.stroke(); } x.restore();
  };
  D.bouton = (x, X, Y, W, H, t, plein, appui) => { x.save(); const e = appui ? 2 : 0; rr(x, X, Y + 5, W, H, H / 2); x.fillStyle = plein ? '#a83a22' : '#b7d2e2'; x.fill(); rr(x, X, Y + e, W, H, H / 2); x.fillStyle = plein ? deg(x, 0, Y, 0, Y + H, ['#ff8a68', '#e8603f']) : deg(x, 0, Y, 0, Y + H, ['#f0f7fb', '#dbe9f2']); x.fill(); D.texte(x, t, X + W / 2, Y + e + H / 2 + 6, D.police(800, 17, 'N'), plein ? '#fff' : '#173b52', 'center', W - 24); x.restore(); };
  // un texte blanc reste lisible sur l'eau très claire du lagon
  D.ombre = (x, f) => { x.save(); x.shadowColor = 'rgba(4,66,88,.85)'; x.shadowBlur = 7 * (x.getTransform ? x.getTransform().a : 1); x.shadowOffsetY = 1; f(); f(); x.restore(); };
  // trois choix côte à côte, celui qui est pris est plein
  D.segments = (x, S, pris, appui, bois) => {
    const a = S[0], b = S[S.length - 1], X = a.x, W = b.x + b.w - a.x; x.save(); rr(x, X, a.y, W, a.h, a.h / 2); x.fillStyle = bois ? 'rgba(74,48,21,.16)' : 'rgba(23,59,82,.12)'; x.fill();
    for (const s of S) { const on = s.seg === pris; if (on || appui && appui.seg === s.seg) { rr(x, s.x + 3, s.y + 3, s.w - 6, s.h - 6, s.h / 2 - 3); x.fillStyle = on ? '#1f7f8f' : 'rgba(255,255,255,.5)'; x.fill(); } D.texte(x, s.t, s.x + s.w / 2, s.y + s.h / 2 + 5.5, D.police(800, 16, 'N'), on ? '#fff' : bois ? '#4a3015' : '#173b52', 'center', s.w - 12); }
    x.restore();
  };
  return D;
});
