/* Lobby de Matchalot : ce que toutes les versions partagent. Tout est peint sur une toile, en « points » : 412 de large debout, 1152 couché.
   Etat = où en est le joueur ; Vue = l'écran (doigt, défilement, fenêtres) ; les dessins communs : boutons, niveaux, cachalot, bateau. */
const PI = Math.PI, borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, doux = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, sort = t => 1 - Math.pow(1 - t, 3);
const TITRE = 'Fraunces, Georgia, serif', TEXTE = '"Nunito Sans", system-ui, sans-serif';
const faireToile = (w, h) => { if (typeof document === 'undefined') return globalThis.__toile(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

/* ---------- les images dessinées (SVG du jeu), mises sur toile une seule fois ---------- */
const IMAGES = {};
const chargerImage = (s, w, h) => { s = s.replace('<svg ', `<svg ${/xmlns=/.test(s.slice(0, 200)) ? '' : 'xmlns="http://www.w3.org/2000/svg" '}`); if (!/^<svg[^>]* width=/.test(s)) s = s.replace('<svg ', `<svg width="${w}" height="${h}" `); else s = s.replace(/ width="[^"]*" height="[^"]*"/, ` width="${w}" height="${h}"`); if (globalThis.__image) return globalThis.__image(s, w, h); return new Promise((ok, non) => { const im = new Image(); im.onload = () => { const c = faireToile(w, h); c.getContext('2d').drawImage(im, 0, 0, w, h); ok(c); }; im.onerror = non; im.src = 'data:image/svg+xml,' + encodeURIComponent(s); }); };
let pretes = null;
const prete = () => pretes || (pretes = (async () => { const L = [], met = (n, s, w, h) => L.push(chargerImage(s, w, h).then(c => { IMAGES[n] = c; })); for (const k in DONNEES.poissons) met(k, DONNEES.poissons[k], 252, 192); for (const k in DONNEES.signes) met(k, DONNEES.signes[k], 144, 144); for (const k of ['fanion', 'oeuf', 'tortue']) met(k + 'G', DONNEES.signes[k], 288, 288); /* en grand : la fenêtre du choix */ /* le drapeau seul, sans son petit tas de sable */ met('drapeau', DONNEES.signes.fanion.replace(/<path d="M18 184[\s\S]*?<\/g>/, ''), 208, 208); met('zeni', DONNEES.zeni, 240, 352); { const z = DONNEES.zeni, tete = z.slice(0, z.indexOf('</defs>') + 7), corps = z.slice(tete.length).replace('</svg>', ''), g = corps.indexOf('<g class="gy">'), c = corps.slice(g + 14).replace(/<\/g>\s*$/, ''), i = c.indexOf('<path d="M0 -39'), j = c.lastIndexOf('<circle', c.lastIndexOf('<circle') - 1), k = c.lastIndexOf('<circle'); for (const [n, q] of [['etoile', corps.slice(0, g)], ['antenne', c.slice(0, i)], ['corps', c.slice(i, j)], ['mainG', c.slice(j, k)], ['mainD', c.slice(k)]]) met('z_' + n, tete + q + '</svg>', 240, 352); } const w = DONNEES.cachalot; for (const m of w.MORCEAUX) met('c_' + m, w[m], 960, 520); await Promise.all(L); })());
/* en quittant Matchalot : la mémoire des images est rendue */
const oublie = () => { pretes = null; for (const k in IMAGES) { jette(IMAGES[k]); delete IMAGES[k]; } };

/* ---------- où en est le joueur ---------- */
class Etat {
  constructor(o) { Object.assign(this, { faits: 0, dur: 0, nuits: new Set(), p2: false, expe: 'bientot', ile: 3, bulles: 128, plongee: 0 }, o); this.musique = this.sons = true; const p = this.p2 && this.faits >= 120 ? 1 : 0; this.plongee = p; }
  get P() { return DONNEES.plongees[this.plongee]; }
  get debut() { return this.plongee ? 120 : 0; }
  mondes() { let n = this.debut; return this.P.mondes.map((m, j) => { const de = n + 1; n += m.niveaux.length; const f = borne(this.faits - de + 1, 0, m.niveaux.length); return { ...m, j, de, a: n, faits: f, ouvert: this.faits >= de - 1, fini: f === m.niveaux.length }; }); }
  get total() { return this.P.mondes.reduce((a, m) => a + m.niveaux.length, 0); }
  get faitsIci() { return borne(this.faits - this.debut, 0, this.total); }
  get toutNormal() { return this.faitsIci >= this.total; }
  nom(n) { let i = n - this.debut - 1; for (const m of this.P.mondes) { if (i < m.niveaux.length) return m.niveaux[i]; i -= m.niveaux.length; } return ''; }
  monde(n) { return this.mondes().find(m => n >= m.de && n <= m.a) || this.mondes()[0]; }
  /* le prochain niveau : d'abord tout en normal, puis le difficile ; null = tout est réussi */
  prochain() { if (!this.toutNormal) return { n: this.faits + 1, d: 1 }; const f = this.plongee ? 0 : this.dur; return f < this.total ? { n: this.debut + f + 1, d: 2 } : null; }
  statut(n) { const p = this.prochain(); if (p && p.n === n) return 'ici'; return n <= this.faits ? 'fait' : 'ferme'; }
  signes(n) { if (n > this.faits) return []; if (!this.toutNormal) return ['fanion']; return ['fanion', !this.plongee && n <= this.dur ? 'tortue' : 'oeuf']; }
}

/* rend la mémoire d'une toile ou d'une image reçue de l'atelier */
const jette = c => { if (c.close) c.close(); else c.width = c.height = 1; };

/* ---------- les petits dessins ---------- */
const coin = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const deg = (g, y0, y1, ...c) => { const q = g.createLinearGradient(0, y0, 0, y1); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); return q; };
function mot(g, s, x, y, { t = 16, p = 800, f = TEXTE, c = '#fff', a = 'center', ombre = '', l = 0, bord = 0 } = {}) { g.textAlign = a; g.textBaseline = 'middle'; g.font = `${p} ${t}px ${f}`; if (l) while (g.measureText(s).width > l && t > 10) g.font = `${p} ${t -= .5}px ${f}`; if (ombre) { g.lineJoin = 'round'; g.lineWidth = bord || t * .22; g.strokeStyle = ombre; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); return g.measureText(s).width; }
const OMBRE = 'rgba(6,50,70,.55)';
/* bouton de nacre (celui du jeu) ; enfonce = appuyé */
function nacre(g, x, y, w, h, o = {}) { const e = o.enfonce ? 3 : 0, r = o.r || h * .42; g.save(); coin(g, x - 1.4, y + 4, w + 2.8, h + 2.4, r + 1); g.fillStyle = o.bois ? '#5a3517' : '#7faabe'; g.fill(); g.translate(0, e); coin(g, x - 1.4, y - 1.4, w + 2.8, h + 2.8, r + 1.4); g.fill(); coin(g, x, y, w, h, r); g.fillStyle = o.bois ? deg(g, y, y + h, '#e4b67c', '#c98f55', '#a76f3b') : deg(g, y, y + h, '#ffffff', '#eaf4f8', '#d3e5ee'); g.fill(); if (o.bois) veines(g, x, y, w, h, r); g.restore(); return e; }
function veines(g, x, y, w, h, r, s = 3) { g.save(); coin(g, x, y, w, h, r); g.clip(); g.lineCap = 'round'; const q = Peintre0().hasard(s * 7 + w | 0); for (let i = 0; i < h / 7; i++) { const Y = y + (i + .6) * 7 + q(-1, 1), a = x + q(-.1, .5) * w, b = a + q(.3, .7) * w; g.beginPath(); g.moveTo(a, Y); g.quadraticCurveTo((a + b) / 2, Y + q(-2.5, 2.5), b, Y); g.lineWidth = 1.3; g.strokeStyle = 'rgba(94,52,20,.26)'; g.stroke(); } g.fillStyle = 'rgba(255,240,205,.4)'; g.fillRect(x, y, w, 2); g.restore(); }
const Peintre0 = () => PEINTRES.epave;
/* le grand bouton : corail en Plongée, bois en Expédition */
function grandBouton(g, x, y, w, h, haut, bas, o = {}) {
  const e = o.enfonce ? 4 : 0, r = h / 2; g.save(); g.shadowColor = 'rgba(6,54,74,.4)'; g.shadowBlur = 18; g.shadowOffsetY = 8; coin(g, x, y + 5, w, h, r); g.fillStyle = o.bois ? '#4c2b12' : '#8d2f19'; g.fill(); g.restore(); g.save(); g.translate(0, e); coin(g, x, y, w, h, r); g.fillStyle = o.bois ? deg(g, y, y + h, '#b97b43', '#9a5f2f', '#7c4821') : deg(g, y, y + h, '#f67f5e', '#e4613e', '#cf4a2a'); g.fill(); if (o.bois) veines(g, x, y, w, h, r, 5);
  g.save(); coin(g, x, y, w, h, r); g.clip(); g.beginPath(); g.moveTo(x + r * .7, y + 5); g.lineTo(x + w - r * .7, y + 5); g.lineWidth = 3; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.4)'; g.stroke(); g.restore();
  if (bas) { mot(g, haut, x + w / 2, y + h * .37, { t: 23, p: 700, f: TITRE, l: w - 40, ombre: 'rgba(70,20,8,.35)', bord: 3 }); mot(g, bas, x + w / 2, y + h * .72, { t: 15.5, l: w - 40, ombre: 'rgba(70,20,8,.35)', bord: 2.4 }); } else mot(g, haut, x + w / 2, y + h * .52, { t: 23, p: 700, f: TITRE, l: w - 40, ombre: 'rgba(70,20,8,.35)', bord: 3 }); g.restore();
}
const TRAITS = {
  retour: g => { g.moveTo(2.5, -7); g.lineTo(-4.5, 0); g.lineTo(2.5, 7); },
  croix: g => { g.moveTo(-5.5, -5.5); g.lineTo(5.5, 5.5); g.moveTo(5.5, -5.5); g.lineTo(-5.5, 5.5); },
  aide: g => { g.moveTo(-4.6, -3.6); g.bezierCurveTo(-4.6, -9.5, 5.2, -9.5, 5.2, -3.4); g.bezierCurveTo(5.2, .4, 0, .3, 0, 4); g.moveTo(0, 8.4); g.lineTo(0, 8.5); },
};
function icone(g, k, x, y, e = 1, c = '#0b2f4a') { g.save(); g.translate(x, y); g.scale(e, e); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = c; g.lineWidth = 3; if (k === 'reglages') { g.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * 2 * PI, r = (i >> 1) % 2 ? 7.4 : 10.2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.lineWidth = 1.6; g.fill(); g.stroke(); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#eaf4f8'; g.beginPath(); g.arc(0, 0, 3.8, 0, 7); g.fill(); } else if (k === 'cadenas') { g.lineWidth = 2.6; g.beginPath(); g.moveTo(-4.5, -1); g.lineTo(-4.5, -4); g.arc(0, -4, 4.5, PI, 0); g.lineTo(4.5, -1); g.stroke(); coin(g, -7, -1.5, 14, 10, 3.4); g.fill(); } else { g.beginPath(); TRAITS[k](g); g.stroke(); } g.restore(); }
function bulle(g, x, y, r, a = 1) { g.save(); g.globalAlpha *= a; const q = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.6, 'rgba(210,245,255,.16)'); q.addColorStop(1, 'rgba(255,255,255,.5)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = Math.max(.8, r * .07); g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); g.beginPath(); g.ellipse(x - r * .36, y - r * .42, r * .22, r * .13, -.7, 0, 7); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); g.restore(); }
/* un niveau : perle d'eau quand il est réussi, corail quand c'est le prochain, bulle sombre quand il est fermé */
function perle(g, x, y, r, n, statut, { signes = [], t = 0, enfonce } = {}) {
  g.save(); if (enfonce) { g.translate(x, y); g.scale(.93, .93); g.translate(-x, -y); }
  if (statut === 'ici') { const b = .5 + .5 * Math.sin(t * 2.6); g.beginPath(); g.arc(x, y, r + 6 + 4 * b, 0, 7); g.fillStyle = `rgba(255,236,160,${.55 - .25 * b})`; g.fill(); }
  if (statut !== 'ferme') { g.beginPath(); g.arc(x, y + r * .13, r, 0, 7); g.fillStyle = 'rgba(8,54,74,.35)'; g.fill(); }
  const q = g.createRadialGradient(x - r * .35, y - r * .45, r * .1, x, y, r * 1.05), C = { fait: ['#8fe6e4', '#3fb1bf', '#23849d'], ici: ['#ffb59c', '#f2714f', '#cf4a2a'], ferme: ['rgba(74,132,156,.94)', 'rgba(46,102,128,.94)', 'rgba(32,82,108,.95)'] }[statut]; C.forEach((c, i) => q.addColorStop(i / 2, c)); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = q; g.fill(); g.lineWidth = statut === 'ferme' ? 1.6 : 2.8; g.strokeStyle = statut === 'ferme' ? 'rgba(226,246,250,.5)' : '#ffffff'; g.stroke();
  if (statut !== 'ferme') { g.beginPath(); g.ellipse(x - r * .34, y - r * .58, r * .3, r * .13, -.5, 0, 7); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); }
  mot(g, String(n), x, y + r * .06, { t: r * (n > 99 ? .76 : .88), p: 700, f: TITRE, c: statut === 'ferme' ? '#dff1f5' : '#fff', ombre: statut === 'ferme' ? '' : statut === 'ici' ? 'rgba(120,34,14,.5)' : 'rgba(8,60,82,.55)', bord: 3 });
  signes.forEach((s, i) => { const z = r * 1.02, im = IMAGES[s]; if (im) g.drawImage(im, i ? x + r * .28 : x + r * .3, i ? y + r * .12 : y - r * 1.32, z, z); }); g.restore();
}
/* le cachalot du jeu : la queue bat, le corps se balance */
const petitCachalot = () => { if (!IMAGES.d_corps && IMAGES.c_corps) for (const m of DONNEES.cachalot.MORCEAUX) { const c = IMAGES['d_' + m] = faireToile(384, 208); c.getContext('2d').drawImage(IMAGES['c_' + m], 0, 0, 384, 208); } };
function cachalot(g, x, y, w, t, { sens = 1, bat = 1, oeil = 0 } = {}) { const D = DONNEES.cachalot, k = w / D.L; if (!IMAGES.c_corps) return; const p = w < 150; if (p) petitCachalot(); g.save(); g.translate(x, y + Math.sin(t * 1.3) * w * .02 * bat); g.scale(sens * k, k); g.rotate(Math.sin(t * .9) * .025 * bat); g.translate(-D.L / 2, -D.H / 2); const im = n => g.drawImage(IMAGES[(p ? 'd_' : 'c_') + n], 0, 0, D.L, D.H), queue = n => { g.save(); g.translate(...D.pivot); g.rotate(Math.sin(t * 1.8) * .11 * bat); g.translate(-D.pivot[0], -D.pivot[1]); im(n); g.restore(); }; queue('bordQueue'); im('bord'); queue('queue'); im('corps'); if (oeil) im('oeil'); g.restore(); }
/* ---- la nage. Les dessins regardent vers la DROITE : sens = 1 va à droite, -1 à gauche.
   [où la queue s'attache (0 à 1), force du battement, battements par seconde, vitesse en points par seconde, genre] ---- */
const NAGEOIRES = { zn_papillon: [.35, .5, 1.5, 24], zn_chirurgien: [.33, .46, 1.7, 30], zv_clown: [.19, .5, 2, 26], zv_ange: [.35, .42, 1.1, 18], zn_perroquet: [.32, .46, 1.4, 27], zv_platy: [.34, .5, 1.9, 28], zv_lune: [.22, .16, .7, 12], zv_hippo: [0, 0, 0, 0, 'debout'], zv_tortue: [0, 0, .45, 15, 'tortue'], zv_manta: [0, 0, .5, 24, 'raie'] };
/* un poisson qui nage : la queue bat (elle se raccourcit et s'allonge, comme vue de côté), le corps suit un peu, le nez s'incline avec le mouvement */
function poisson(g, k, x, y, w, sens = 1, t = 0, penche = 0) {
  const im = IMAGES[k]; if (!im) return; const [p, A, f, , genre] = NAGEOIRES[k] || NAGEOIRES.zn_papillon, W = im.width, H = im.height, e = w / W, h = H * e, a = t * f * 2 * PI + .5 * Math.sin(t * .8); g.save(); g.translate(x, y); g.scale(sens, 1); g.rotate(penche);
  if (genre === 'debout') { g.rotate(.05 * Math.sin(t * .9)); g.drawImage(im, -w * .5, -h * .5, w, h); } else if (genre === 'raie') { const z = .9 + .1 * Math.cos(a); g.scale(1 + .02 * Math.sin(a), z); g.drawImage(im, -w * .5, -h * .5, w, h); } else if (genre === 'tortue') { g.rotate(.045 * Math.sin(a)); g.scale(1, 1 + .02 * Math.cos(a)); g.drawImage(im, -w * .5, -h * .5, w, h); }
  else { const P = W * p, c = 1 - .025 * (1 - Math.cos(a + .9)), x0 = -w * .5 + P * e, dy = q => h * .018 * q * Math.sin(a - q * 1.1); g.drawImage(im, P, 0, W - P, H, x0, -h * .5, (W - P) * e * c, h); const N = 7, l = P / N; let X = x0; for (let i = 0; i < N; i++) { const u = (i + 1) / N, L = l * e * (1 - A * (.35 + .65 * u) * .5 * (1 - Math.cos(a - u * .9))), s = P - l * (i + 1); X -= L; g.drawImage(im, s, 0, Math.min(l + 1.2, W - s), H, X, -h * .5 + dy(u), L * (l + 1.2) / l, h); } }
  g.restore();
}
/* où est un nageur à l'instant t : seulement le temps compte, jamais le défilement. Il traverse, sort de l'écran, et revient plus tard dans l'autre sens.
   o = { k, y, w, W, p (son départ, 0 à 2), v (vitesse), dx, dy (sa place dans un petit groupe) } */
function trajet(o, t) {
  /* un poisson qui garde son coin : il va et vient doucement, et se retourne sans sauter */ if (o.R) { const v = Math.min(15, (NAGEOIRES[o.k] || NAGEOIRES.zn_papillon)[3] * .62), a = t * v / o.R + o.p * PI, d = Math.cos(a), q = borne(d * 5, -1, 1), sens = Math.abs(q) < .14 ? (q < 0 ? -.14 : .14) : q; return { x: o.x + o.R * Math.sin(a) + (o.dx || 0) * q, y: o.y + 5 * Math.sin(t * .5 + o.p * 9) + (o.dy || 0), sens, penche: .05 * Math.cos(t * .5 + o.p * 9) }; }
  if (o.k === 'zv_hippo') return { x: o.x + 15 * Math.sin(t * .21 + o.p * 3), y: o.y + 9 * Math.sin(t * .52 + o.p * 5) + 3 * Math.sin(t * .23), sens: o.x < o.W / 2 ? 1 : -1, penche: .04 * Math.sin(t * .37 + o.p) };
  const v = o.v || (NAGEOIRES[o.k] || NAGEOIRES.zn_papillon)[3], m = o.w + 70, L = o.W + m * 2, T = L / v, c = (((t / T + o.p) % 2) + 2) % 2, d = c < 1 ? 1 : -1, u = c % 1, s = u + .016 * Math.sin(u * 6 * PI), r = o.p * 9; const A = 8, f = .55, y = o.y + d * 16 + A * Math.sin(t * f + r) + (o.dy || 0); return { x: (d > 0 ? -m + L * s : o.W + m - L * s) + (o.dx || 0) * d, y, sens: d, penche: borne(A * f * Math.cos(t * f + r) / v, -.22, .22) };
}
function nageur(g, o, t) { const q = trajet(o, t); if (q.x > -o.w && q.x < o.W + o.w) poisson(g, o.k, q.x, q.y, o.w, q.sens, t + o.p * 4, q.penche); return q; }
/* les bulles de la mer : chacune monte d'un endroit fixe, grossit un peu et s'efface en douceur ; y en points de mer, de a à b */
let BULLE = null; const grosseBulle = () => { const c = faireToile(44, 44); bulle(c.getContext('2d'), 22, 22, 20); return c; };
function bullesMer(g, W, t, a, b, surface, pas = 170) { const H = 270; for (let i = Math.floor(a / pas); i * pas < b + H; i++) { const r = Peintre0().hasard(i * 7 + 13), x = r(.06, .94) * W, d = r(6.5, 10), p = r(0, 1), z = r(2.4, 5); for (let j = 0; j < 2; j++) { const u = (t / d + p + j * .5) % 1, y = i * pas - H * u, f = Math.min(1, u * 7, (1 - u) * 5); if (y < a - 10 || y > b + 10 || y < surface) continue; { const R = z * (.7 + .5 * u) * (j ? .7 : 1) * 1.1, q = g.globalAlpha; g.globalAlpha = q * .62 * f * borne((y - surface) / 24); g.drawImage(BULLE || (BULLE = grosseBulle()), x + j * 13 + Math.sin(t * 1.3 + i + j * 2) * 5 - R, y - R, R * 2, R * 2); g.globalAlpha = q; } } } }
function zeni(g, x, y, h, t = 0) { const im = IMAGES.zeni; if (!im) return; g.save(); g.translate(x, y + Math.sin(t * 1.7) * 2.5); g.drawImage(im, -h * 30 / 88, -h, h * 60 / 88, h); g.restore(); }
/* ce que dit Zeni, au premier passage */
/* Zeni vivant, sur son étoile, en morceaux : il flotte, son étoile penche, son antenne se balance, et de temps en temps il fait signe. y = le bas de l'étoile */
function zeniVif(g, x, y, h, t, { sens = 1, joie = 0 } = {}) {
  if (!IMAGES.z_corps) return zeni(g, x, y, h, t); const k = h / 88, b = Math.sin(t * 1.9), c = (t % 6.5) / 1.7, signe = c < 1 ? Math.sin(c * PI) : 0, q = n => g.drawImage(IMAGES[n], -30, -66, 60, 88), saut = joie ? Math.abs(Math.sin(t * 5)) * 7 * joie : 0; g.save(); g.translate(x, y - 22 * k); g.scale(k * sens, k); g.translate(0, b * 1.8 - saut); g.rotate(.035 * Math.sin(t * 1.1));
  g.save(); g.translate(0, 3); g.rotate(.07 * Math.sin(t * 1.4)); g.translate(0, -3); q('z_etoile'); g.restore(); g.save(); g.translate(0, -1 - .7 * b); g.scale(1 + .014 * b, 1 - .02 * b); g.save(); g.translate(1, -38); g.rotate(.16 * Math.sin(t * 2.3 + 1) - .1 * signe); g.translate(-1, 38); q('z_antenne'); g.restore(); q('z_corps'); g.save(); g.translate(.4 * b, -.8 * b); q('z_mainG'); g.restore(); g.save(); g.translate(signe * 5, -signe * 15); g.rotate(signe * .16 * Math.sin(t * 13)); q('z_mainD'); g.restore(); g.restore(); g.restore();
}
function parole(g, x, y, w, lignes, versX) { const h = 18 + lignes.length * 20; g.save(); g.shadowColor = 'rgba(6,54,74,.3)'; g.shadowBlur = 12; g.shadowOffsetY = 4; g.beginPath(); g.roundRect(x, y, w, h, 18); const px = versX < x ? x : x + w, s = versX < x ? 1 : -1; g.moveTo(px + s * 2, y + h * .42); g.quadraticCurveTo(px - s * 8, y + h * .6, px - s * 13, y + h * .72); g.quadraticCurveTo(px - s * 2, y + h * .76, px + s * 6, y + h * .7); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.restore(); lignes.forEach((l, i) => mot(g, l, x + w / 2, y + 19 + i * 20, { t: 16, c: '#173b52', l: w - 22 })); }
/* la corde de plongée : torsadée, claire là où on est passé */
function corde(g, P, clair) { if (P.length < 2) return; g.save(); g.lineCap = g.lineJoin = 'round'; const T = () => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); }; T(); g.lineWidth = 8; g.strokeStyle = clair ? 'rgba(92,60,26,.75)' : 'rgba(10,48,66,.4)'; g.stroke(); T(); g.lineWidth = 5.4; g.strokeStyle = clair ? '#f1d9a4' : 'rgba(214,236,240,.42)'; g.stroke(); T(); g.setLineDash([3, 6.5]); g.lineWidth = 3.4; g.strokeStyle = clair ? '#c69a5c' : 'rgba(20,70,92,.35)'; g.stroke(); g.restore(); }
function etiquette(g, s, x, y, o = {}) { g.font = `800 ${o.t || 14}px ${TEXTE}`; const w = g.measureText(s).width + 20, h = (o.t || 14) + 11, X = o.a === 'left' ? x : o.a === 'right' ? x - w : x - w / 2; coin(g, X, y - h / 2, w, h, h / 2); g.fillStyle = o.fond || 'rgba(9,58,80,.82)'; g.fill(); mot(g, s, X + w / 2, y + .5, { t: o.t || 14, c: o.c || '#fff' }); return w; }

/* passer de la Plongée à l'Expédition : l'ardoise du plongeur, la planche du bateau */
function interrupteur(g, V, x, y, w, h = 44) {
  const m = w / 2, E = V.e, ex = V.mode === 'expedition', bout = (quoi, X, on) => { const e = on ? 0 : 0, Y = y + (on ? 0 : 3), H = on ? h : h - 5, bois = quoi === 'expedition'; g.save(); g.globalAlpha = 1; coin(g, X - 1, Y + 4, m - 4, H + 1, 13); g.fillStyle = bois ? '#472710' : '#134b60'; g.fill(); coin(g, X - 1, Y - 1, m - 4, H + 2, 13); g.fillStyle = bois ? '#5c3516' : '#1f6d85'; g.fill(); coin(g, X + 2, Y + 2, m - 10, H - 4, 10.5); g.fillStyle = bois ? deg(g, Y, Y + H, ...(on ? ['#e8bb80', '#c98f55'] : ['#a87647', '#8a5b32'])) : deg(g, Y, Y + H, ...(on ? ['#ffffff', '#dfeef3'] : ['#9fc0cb', '#86abb8'])); g.fill(); if (bois) { veines(g, X + 2, Y + 2, m - 10, H - 4, 10.5); for (const q of [9, m - 17]) { g.beginPath(); g.arc(X + 2 + q, Y + H / 2, 2, 0, 7); g.fillStyle = 'rgba(70,36,12,.6)'; g.fill(); } }
    mot(g, bois ? 'Expédition' : 'Plongée', X + m / 2 - 3, Y + H / 2 + .5, { t: 17, p: 700, f: TITRE, c: bois ? (on ? '#3f220c' : '#fff0d4') : (on ? '#0f4458' : '#0d3a4c'), l: m - 40 }); g.restore(); void e; };
  bout('plongee', x + 1, !ex); bout('expedition', x + m + 3, ex); if (E.expe !== 'ouverte') { g.save(); g.translate(x + m * 1.5 + 2, y + h + 7); g.rotate(-.03); etiquette(g, 'bientôt', 0, 0, { t: 12, fond: '#fff1cb', c: '#5c3516' }); g.restore(); }
  V.zone(x, y - 2, m, h + 8, () => V.changer('plongee'), 'Plongée'); V.zone(x + m, y - 2, m, h + 16, () => V.changer('expedition'), 'Expédition');
}

/* ---------- l'écran : un doigt, des zones, des fenêtres ---------- */
class Vue {
  constructor(e, o = {}) { this.e = e; this.Sh = this.Sb = 0; this.calme = !!o.calme; this.mode = 'plongee'; this.zones = []; this.sy = 0; this.vy = 0; this.fen = null; this.fenA = 0; this.toast = null; this.anim = []; this.t = 0; this.depart = !!o.depart; this.fige = !!o.fige; }
  taille(W, H, dpr) { this.dpr = dpr; this.large = W > H * 1.05; this.W = this.large ? 1152 : 412; this.k = W / this.W; this.H = H / this.k; this.kk = this.k * dpr; { /* la barre du téléphone en haut, celle des gestes en bas */ const s = this.marges || {}, p = v => Math.round((v || 0) * dpr) / this.kk; this.Sh = p(s.h); this.Sb = p(s.b); this.Hb = this.H - this.Sb; } this.libere(); this.place(); }
  /* rend tout de suite la mémoire des décors peints */
  libere() { for (const k in this.cache) jette(this.cache[k]); this.cache = {}; this.couches = {}; }
  place() { } defile() { return 0; }
  zone(x, y, w, h, f, nom) { if (!this.sourd) this.zones.push({ x, y, w, h, f, nom }); }
  appuye(nom) { return this.sur && this.sur.nom === nom; }
  anime(ms, f, fin) { if (this.calme || this.fige) { f(1); fin && fin(); return; } this.anim.push({ t0: this.t, d: ms / 1000, f, fin }); }
  dit(s) { this.toast = { s, t0: this.t }; }
  /* peint une fois, garde : (nom, largeur, hauteur en points, dessin) */
  garde(nom, w, h, f, k = 1) { let c = this.cache[nom]; if (!c) { c = this.cache[nom] = faireToile(w * this.kk * k, h * this.kk * k); const g = c.getContext('2d'); f(g, c.width, c.height, this.kk * k); } return c; }
  image(g, t) {
    const dt = Math.min(.05, t - (this.t || t)); this.t = t; for (const a of this.anim.slice()) { const u = borne((t - a.t0) / a.d); a.f(u); if (u >= 1) { this.anim.splice(this.anim.indexOf(a), 1); a.fin && a.fin(); } }
    if (!this.doigt && Math.abs(this.vy) > 4) { this.sy += this.vy * dt; this.vy *= Math.pow(.045, dt); } const M = this.defile(); if (this.sy < 0 || this.sy > M) { this.sy = borne(this.sy, 0, M); this.vy = 0; }
    this.zones = []; this.sourd = !!this.fen; g.save(); g.setTransform(this.kk, 0, 0, this.kk, 0, 0); this.dessine(g, this.calme ? 0 : t, dt); this.sourd = false; if (this.fen) this.fenetre(g); if (this.toast) this.annonce(g); g.restore();
  }
  annonce(g) { const u = this.t - this.toast.t0; if (u > 2.6) { this.toast = null; return; } const a = borne(u / .18) * borne((2.6 - u) / .3); g.save(); g.globalAlpha = a; g.font = `800 17px ${TEXTE}`; const w = Math.min(this.W - 32, g.measureText(this.toast.s).width + 40), y = this.Hb - (this.large ? 150 : 172) + 8 * (1 - a); coin(g, (this.W - w) / 2, y - 24, w, 48, 24); g.fillStyle = 'rgba(8,52,72,.94)'; g.fill(); mot(g, this.toast.s, this.W / 2, y + 1, { t: 17, l: w - 28 }); g.restore(); }
  /* ce que fait le doigt */
  trouve(x, y) { for (let i = this.zones.length - 1; i >= 0; i--) { const z = this.zones[i]; if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z; } return null; }
  appui(x, y) { x /= this.k; y /= this.k; this.doigt = { x, y, x0: x, y0: y, s: this.sy, t: this.t, dy: 0, dx: 0 }; this.vy = 0; this.vx = 0; this.sur = this.trouve(x, y); this.pris && this.pris(x, y); }
  glisse(x, y) { const d = this.doigt; if (!d) return; x /= this.k; y /= this.k; const dy = y - d.y, dx = x - d.x, dt = Math.max(.008, this.t - d.t); d.dy = lerp(d.dy, dy / dt, .4); d.dx = lerp(d.dx, dx / dt, .4); d.x = x; d.y = y; d.t = this.t; if (!d.loin && Math.hypot(x - d.x0, y - d.y0) > 9) { d.loin = true; this.sur = null; } if (d.loin && !this.fen) this.tire(d, dx, dy); }
  tire(d, dx, dy) { this.sy -= dy; }
  lache() { const d = this.doigt; this.doigt = null; if (!d) return; if (d.loin) { if (!this.fen && this.t - d.t < .08) this.lance(d); } else if (this.sur) this.sur.f(); this.sur = null; }
  lance(d) { this.vy = borne(-d.dy, -3800, 3800); }
  molette(dy) { if (!this.fen) { this.sy += dy; this.vy = 0; } }
  /* ---- les fenêtres : la marée ---- */
  ouvre(f) { this.fen = f; this.fenA = 0; this.anime(300, u => { this.fenA = sort(u); }); }
  ferme(suite) { this.anime(200, u => { this.fenA = 1 - sort(u); }, () => { this.fen = null; suite && suite(); }); }
  fenetre(g) {
    const F = this.fen, { W, H } = this, L = F.b, h = 96 + (F.sous ? 28 : 0) + L.reduce((a, b) => a + (b.sous ? 72 : 62), 0) + (F.croix ? 26 : 66) + (F.grille || 0) + this.Sb, y = H - h * this.fenA, w = Math.min(W - 40, 420), x = (W - w) / 2; g.fillStyle = `rgba(6,60,84,${.42 * this.fenA})`; g.fillRect(0, 0, W, H); this.zone(0, 0, W, y, () => this.ferme(), 'fond');
    const vague = (dy, a, c, s) => { g.beginPath(); g.moveTo(0, H); for (let X = 0; X <= W + 6; X += 6) g.lineTo(X, y + dy + a * Math.sin(X / 47 + s + (this.calme ? 0 : this.t * .8)) + a * .5 * Math.sin(X / 21 + s * 2)); g.lineTo(W, H); g.closePath(); g.fillStyle = c; g.fill(); }; vague(4, 7, 'rgba(189,238,240,.75)', 1); vague(15, 7, '#6cc9d8', 3); vague(25, 6, deg(g, y + 20, H, '#2f9fb9', '#13688a', '#0a4767'), 5); this.zone(0, y, W, h, () => { }, 'feuille');
    let Y = y + 60; mot(g, F.titre, W / 2, Y, { t: 28, p: 700, f: TITRE, l: F.croix ? w - 100 : w }); Y += F.croix ? 34 : 30; if (F.sous) { mot(g, F.sous, W / 2, Y + 4, { t: 16, l: w }); Y += 28; } if (F.dessin) { F.dessin(g, x, Y, w); Y += F.grille; }
    if (F.croix) { const X = x + w - 40, e = nacre(g, X, y + 34, 40, 38, { r: 15, enfonce: this.appuye('Fermer') }); icone(g, 'croix', X + 20, y + 53 + e, 1); this.zone(X - 9, y + 25, 58, 58, () => this.ferme(), 'Fermer'); }
    for (const b of F.croix ? L : [...L, { nom: 'Fermer', f: null }]) { const H1 = b.sous ? 60 : 50, e = nacre(g, x, Y, w, H1, { enfonce: this.appuye(b.nom), r: 24 }), im = b.signe && IMAGES[b.signe], X = x + (b.signe ? 74 : 0), al = b.signe ? 'left' : 'center'; if (im) g.drawImage(im, x + 18, Y + e + H1 / 2 - 21, 42, 42); mot(g, b.nom, b.signe ? X : x + w / 2, Y + e + (b.sous ? 20 : 25), { t: b.sous ? 19 : 17.5, p: b.sous ? 700 : 800, f: b.sous ? TITRE : TEXTE, c: '#0b2f4a', a: al }); if (b.sous) mot(g, b.sous, b.signe ? X : x + w / 2, Y + e + 42, { t: 15, p: 700, c: '#3c5b6e', a: al }); if (b.etat) { const on = b.etat(), X2 = x + w - 70; coin(g, X2, Y + e + 11, 50, 28, 14); g.fillStyle = on ? '#2f9fb9' : '#a9bfca'; g.fill(); g.beginPath(); g.arc(X2 + (on ? 36 : 14), Y + e + 25, 11, 0, 7); g.fillStyle = '#fff'; g.fill(); } this.zone(x, Y, w, H1 + 6, () => (b.garde ? b.f() : this.ferme(b.f)), b.nom); Y += b.sous ? 72 : 62; }
  }
  /* ---- ce que font les boutons ---- */
  jouer(n, d = 1) { APP.jouer(n, d); }
  toucher(n) { const e = this.e; if (n > e.faits + 1) return this.dit(`Réussis d’abord le niveau ${e.faits + 1}.`); if (!e.toutNormal) return this.jouer(n); const s = e.signes(n)[1]; this.ouvre({ titre: 'Niveau ' + n, sous: e.nom(n), b: [{ nom: 'Normal', sous: 'Réussi', signe: 'fanion', f: () => this.jouer(n) }, { nom: 'Difficile', sous: s === 'tortue' ? 'Réussi' : 'À faire', signe: s, f: () => this.jouer(n, 2) }] }); }
  aide() { this.ouvre({ titre: 'Aide', b: [{ nom: 'Les pièces spéciales', f: () => this.dit('Ici, les pièces spéciales.') }, { nom: 'Revoir les leçons', f: () => this.dit('Les leçons sont prêtes : ouvre un niveau.') }] }); }
  reglages() { const e = this.e; this.ouvre({ titre: 'Réglages', b: [{ nom: 'Musique', garde: 1, etat: () => e.musique, f: () => { e.musique = !e.musique; } }, { nom: 'Sons', garde: 1, etat: () => e.sons, f: () => { e.sons = !e.sons; } }, { nom: 'Revoir les leçons', f: () => this.dit(APP.revoir()) }] }); }
  plongees() { this.ouvre({ titre: 'Les plongées', b: DONNEES.plongees.map((p, i) => { const n = p.mondes.reduce((a, m) => a + m.niveaux.length, 0), f = borne(this.e.faits - (i ? 120 : 0), 0, n); return { nom: p.nom, sous: `${f} niveaux sur ${n}`, signe: 'fanion', f: () => { this.e.plongee = i; this.libere(); this.place(true); } }; }) }); }
  changer(m) { this.mode = m; }
  /* ---- le haut et le bas de l'écran, pareils partout ---- */
  haut(g, { titre = true, voile = true } = {}) {
    const { W, large } = this, B = String(this.e.bulles); if (voile) { g.fillStyle = deg(g, 0, large ? 96 : 150, 'rgba(6,58,80,.6)', 'rgba(6,58,80,.32)', 'rgba(6,58,80,0)'); g.fillRect(0, 0, W, large ? 96 : 150); }
    const e = nacre(g, 14, 12, 46, 42, { r: 16, enfonce: this.appuye('Retour aux jeux') }); icone(g, 'retour', 36, 33 + e, 1.1); this.zone(8, 6, 58, 54, () => APP.sortir(), 'Retour aux jeux');
    g.font = `800 18px ${TEXTE}`; const w = g.measureText(B).width + 46; coin(g, W - 14 - w, 15, w, 37, 18.5); g.fillStyle = 'rgba(9,58,80,.86)'; g.fill(); bulle(g, W - w + 5, 33.5, 9.5); mot(g, B, W - 27, 34.5, { t: 18, a: 'right' });
    if (titre) mot(g, 'Matchalot', large ? 84 : W / 2, 35, { t: large ? 30 : 27, p: 700, f: TITRE, a: large ? 'left' : 'center', ombre: OMBRE, bord: 5 }); if (large) interrupteur(g, this, W / 2 - 150, 12, 300); else interrupteur(g, this, W / 2 - 134, 64, 268);
    if (this.e.p2 && this.mode === 'plongee') { const x = large ? 84 : W / 2 - 134, y = large ? 72 : 132, s = this.e.P.nom; g.font = `800 15px ${TEXTE}`; const l = g.measureText(s).width + 46, X = x; coin(g, X, y - 15, l, 30, 15); g.fillStyle = 'rgba(9,58,80,.86)'; g.fill(); mot(g, s, X + 16, y + .5, { t: 15, a: 'left' }); g.beginPath(); g.moveTo(X + l - 23, y - 2.5); g.lineTo(X + l - 17.5, y + 3); g.lineTo(X + l - 12, y - 2.5); g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(); this.zone(X, y - 22, l, 44, () => this.plongees(), 'plongées'); }
  }
  bas(g, o = {}) {
    const { W, H, e } = this, ex = this.mode === 'expedition', y = H - (this.large ? 78 : 88), w = this.large ? 290 : 232, x = o.x !== undefined ? o.x : (W - w) / 2, p = e.prochain(), h = 62; if (o.voile !== false) { g.fillStyle = deg(g, H - 150, H, 'rgba(6,50,72,0)', 'rgba(6,50,72,.62)', 'rgba(6,50,72,.8)'); g.fillRect(0, H - 150, W, 150); }
    let A, B, f, bois = false; if (ex) { bois = true; if (e.expe === 'ouverte') { A = 'Continuer'; B = 'Île ' + e.ile; f = () => this.dit(`Ici, l’île ${e.ile} s’ouvre.`); } else { A = 'Revenir plonger'; B = ''; bois = false; f = () => this.changer('plongee'); } } else if (!p) { A = 'Rejouer'; B = 'Choisis un niveau'; f = () => this.toucher(e.debut + 1); B = 'Niveau ' + (e.debut + 1); } else { A = e.faits ? 'Continuer' : 'Commencer'; B = 'Niveau ' + p.n + (p.d > 1 ? ' · difficile' : ''); f = () => this.jouer(p.n, p.d); }
    this.zone(x - 4, y - 4, w + 8, h + 12, f, 'jouer'); grandBouton(g, x, y, w, h, A, B, { bois, enfonce: this.appuye('jouer') });
    for (const [k, X, n, a] of [['aide', x - 66, 'Aide', () => this.aide()], ['reglages', x + w + 16, 'Réglages', () => this.reglages()]]) { const q = nacre(g, X, y + 7, 50, 46, { r: 18, enfonce: this.appuye(n) }); icone(g, k, X + 25, y + 30 + q, 1.15); this.zone(X - 5, y, 60, 62, a, n); }
    if (!e.faits && !ex && o.zeni !== false) { const zx = o.zx || (this.large ? x - 190 : 58), zy = o.zy || (this.large ? H - 18 : y - 22); const zh = o.zh || 92; zeni(g, zx, zy, zh, this.t); parole(g, zx + zh * .48, zy - (o.zp || 88), 236, ['Touche Commencer.', 'On plonge ensemble !'], zx); }
  }
  nageurs(g, L, t) { for (const [k, x, y, w] of L) nageur(g, { k, y, w, W: this.W, x: k === 'zv_hippo' ? this.W * (x > 200 ? .82 : .2) : x, p: (x % 200) / 100 }, t); }
}
