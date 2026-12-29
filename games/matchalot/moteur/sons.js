/* Matchalot : les sons. Tout est calculé ici (notes de bois, gouttes, verre), sans fichier ni bruit blanc.
   synthe(nom, x) rend les échantillons ; la page les joue, les tests les mesurent. */
(function (racine, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else racine.AquaSons = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const TX = 32000, PI2 = Math.PI * 2;
  // gamme pentatonique : deux sons qui se croisent vont toujours bien ensemble
  const G = [0, 2, 4, 7, 9], note = n => 261.63 * 2 ** ((G[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);

  function toile(s) { return new Float32Array(Math.ceil(s * TX)); }
  // une onde qui glisse de f0 à f1 ; a = attaque, d = temps pour s'éteindre
  function onde(B, t, f0, f1, d, v, a, glisse) {
    const i0 = Math.round(t * TX), n = Math.min(B.length - i0, Math.round(d * TX)); let ph = 0; a = a || .004; const g = glisse || d;
    for (let i = 0; i < n; i++) { const s = i / TX, u = Math.min(1, s / g), f = f0 * (f1 / f0) ** u; ph += PI2 * f / TX; const env = s < a ? s / a : Math.exp(-4.6 * (s - a) / (d - a)), bout = Math.min(1, (n - i) / (TX * .006)); B[i0 + i] += Math.sin(ph) * env * bout * v; }
  }
  const bois = (B, t, f, v, d) => { onde(B, t, f, f, d || .42, v, .003); onde(B, t, f * 3.93, f * 3.93, .09, v * .2, .002); onde(B, t, f * 2, f * 2, .16, v * .09, .003); };
  const verre = (B, t, f, v, d) => { onde(B, t, f, f, d || .6, v, .002); onde(B, t, f * 2.76, f * 2.76, .28, v * .22, .002); onde(B, t, f * 5.4, f * 5.4, .1, v * .07, .002); };
  const goutte = (B, t, f, v, d) => onde(B, t, f, f * 2.1, d || .1, v, .006, (d || .1) * .8);
  const doux = (B, t, f, v, d, a) => { onde(B, t, f, f, d, v, a || .05); onde(B, t, f * 1.004, f * 1.004, d, v * .6, a || .05); onde(B, t, f * 2, f * 2, d * .7, v * .12, a || .05); };
  // une petite salle ronde autour des sons
  function salle(B, k) { const R = [[.0297, .30], [.0411, .26], [.0613, .20]], S = B.slice(); for (const [d, g] of R) { const D = Math.round(d * TX), L = new Float32Array(B.length); let bas = 0; for (let i = D; i < B.length; i++) { bas += (S[i - D] + L[i - D] * .55 - bas) * .35; L[i] = bas; B[i] += L[i] * g * k; } } const f = Math.min(B.length, Math.round(.03 * TX)); for (let i = 0; i < f; i++) B[B.length - 1 - i] *= i / f; return B; }

  const S = {
    note: [.8, (B, n) => { const k = Math.min(10, n - 1); bois(B, 0, note(5 + k), .30); bois(B, .055, note(7 + k), .24); bois(B, .11, note(9 + k), .17); goutte(B, .02, 520 + 30 * k, .06); }],
    bois: [.6, B => { bois(B, 0, 523.25, .3); }],
    touche: [.16, B => { goutte(B, 0, 480, .16, .09); }],
    pose: [.22, (B, n) => { const v = Math.min(.2, .07 + n * .006); onde(B, 0, 210, 120, .12, v, .004); onde(B, .012, 620, 470, .05, v * .25, .003); }],
    pluie: [1.1, B => { for (let i = 0; i < 9; i++) goutte(B, i * .075 + (i % 3) * .012, note(9 - i % 5) * (i % 2 ? 1 : .75), .075, .13); }],
    glisse: [.14, B => { onde(B, 0, 330, 440, .1, .09, .02); }],
    non: [.34, B => { bois(B, 0, note(2), .13, .2); bois(B, .1, note(1), .11, .22); }],
    nait: [1.0, B => { [5, 7, 9, 12].forEach((n, i) => bois(B, i * .06, note(n), .19)); verre(B, .24, note(14), .1, .6); }],
    cadeau: [1.3, B => { [5, 8, 10, 12, 15].forEach((n, i) => verre(B, i * .09, note(n), .13, .7)); }],
    nacre: [.7, B => { verre(B, 0, note(12), .11, .5); verre(B, .07, note(14), .07, .5); }],
    huitre: [.5, B => { onde(B, 0, 170, 250, .14, .2, .01); bois(B, .06, note(6), .14, .3); goutte(B, .16, 700, .08); }],
    tinte: [.5, (B, m) => { verre(B, 0, note(10 + ((m || 0) % 5)), .1, .4); }],
    grande: [1.6, B => { onde(B, 0, 130, 65, .6, .3, .02); [0, 3, 5, 8].forEach((n, i) => doux(B, i * .05, note(n), .11, 1.2, .08)); for (let i = 0; i < 8; i++) goutte(B, .1 + i * .06, 300 + i * 90, .05, .14); }],
    combo: [1.1, B => { [5, 9, 10, 14].forEach((n, i) => bois(B, i * .045, note(n), .18)); onde(B, 0, 180, 360, .35, .15, .03); verre(B, .2, note(15), .1, .7); }],
    compte: [.22, (B, n) => { bois(B, 0, note(8 + ((n || 0) % 3)), .09, .16); }],
    but: [1.0, B => { bois(B, 0, note(7), .22); bois(B, .1, note(10), .22); verre(B, .2, note(12), .12, .7); }],
    glace: [.7, B => { verre(B, 0, note(13), .12, .3); verre(B, .05, note(16), .08, .35); verre(B, .09, note(11), .08, .4); }],
    corde: [.34, B => { onde(B, 0, 330, 210, .16, .17, .004); onde(B, .05, 500, 300, .1, .08, .004); goutte(B, .1, 380, .07); }],
    libre: [.6, B => { onde(B, 0, 280, 190, .14, .14, .004); bois(B, .08, note(8), .15); bois(B, .15, note(10), .13); }],
    vague: [.95, B => { onde(B, 0, 240, 620, .5, .12, .12, .5); onde(B, .02, 243, 640, .5, .09, .14, .5); onde(B, .1, 1150, 1900, .1, .05, .02); onde(B, .22, 1300, 2150, .12, .045, .02); for (let i = 0; i < 6; i++) goutte(B, .08 + i * .06, 420 + i * 70, .05, .12); }],
    gonfle: [.42, B => { onde(B, 0, 170, 420, .38, .17, .1, .34); onde(B, .02, 340, 840, .34, .05, .1, .32); }],
    eclate: [.9, (B, r) => { onde(B, 0, 260, 85, .28, .32, .003); for (let i = 0; i < 10; i++) goutte(B, .015 + i * .028, 330 + ((i * 7) % 10) * 95, .075, .11); if (r > 2) doux(B, .02, note(0), .12, .8, .02); }],
    tortue: [.6, B => { bois(B, 0, note(3), .17); bois(B, .09, note(5), .17); bois(B, .18, note(7), .17); }],
    pouf: [.34, B => { onde(B, 0, 300, 150, .16, .17, .01); goutte(B, .04, 420, .09); goutte(B, .09, 560, .06); }],
    perle: [1.7, B => { doux(B, 0, note(5), .1, 1.4, .1); doux(B, .05, note(9), .08, 1.4, .12); for (let i = 0; i < 12; i++) verre(B, .14 + i * .075, note(8 + (i * 2) % 9), .05, .5); }],
    sauve: [1.2, B => { [7, 9, 10, 12].forEach((n, i) => bois(B, i * .1, note(n), .2)); verre(B, .4, note(15), .11, .7); }],
    // un courant d'eau très doux : il revient à chaque coup, il ne doit jamais fatiguer
    flot: [.5, B => { onde(B, 0, 210, 330, .4, .075, .12, .36); onde(B, .04, 420, 560, .24, .018, .08, .22); goutte(B, .16, 430, .035, .13); }],
    miam: [.3, B => { onde(B, 0, 240, 420, .09, .15, .01); onde(B, .11, 260, 460, .1, .13, .01); }],
    pince: [.2, B => { bois(B, 0, note(11), .12, .08); bois(B, .07, note(11), .1, .08); }],
    jet: [.45, B => { onde(B, 0, 380, 760, .3, .11, .03, .28); goutte(B, .2, 600, .06); }],
    givre: [.7, B => { verre(B, 0, note(15), .07, .4); verre(B, .08, note(13), .07, .5); }],
    melange: [1.1, B => { for (let i = 0; i < 10; i++) goutte(B, i * .06, 300 + ((i * 3) % 7) * 70, .075, .13); doux(B, 0, note(3), .07, .9, .15); }],
    fin: [1.5, B => { doux(B, 0, note(7), .15, .6, .04); doux(B, .22, note(5), .15, .7, .04); doux(B, .46, note(3), .16, .95, .05); }],
    gagne: [1.6, B => { [5, 7, 8, 10, 12].forEach((n, i) => bois(B, i * .11, note(n), .2)); doux(B, .5, note(5), .1, 1, .1); doux(B, .5, note(8), .08, 1, .1); }],
    etoiles: [1.6, B => { [0, 1, 2].forEach(i => { verre(B, .26 + i * .23, note(10 + i * 2), .15, .7); bois(B, .26 + i * .23, note(5 + i * 2), .15); }); }],
    descente: [2.4, B => { onde(B, 0, 330, 110, 1.9, .13, .3, 1.7); onde(B, 0, 332, 111, 1.9, .1, .32, 1.7); for (let i = 0; i < 14; i++) goutte(B, .1 + i * .13, 700 - i * 34, .05, .15); doux(B, 1.2, note(0), .1, 1.1, .3); }],
  };
  const VAR = { note: n => Math.min(11, n | 0), pose: n => Math.min(18, Math.ceil(n / 3) * 3), tinte: n => (n | 0) % 5, compte: n => (n | 0) % 3, eclate: n => (n > 2 ? 3 : 2) };
  function synthe(nom, x) { const s = S[nom]; if (!s) return null; const B = toile(s[0] + .12); s[1](B, x); return salle(B, .7); }

  // ---------- le lecteur de la page
  function creer(o) {
    o = o || {}; let ctx = null, sortie = null, vol = null, fx = null, force = o.force == null ? 1 : o.force, essai = force, coupe = !!o.coupe; const memo = new Map(), dernier = {}; let voix = 0;
    const L = {
      reveille() { try { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ctx = new C({ latencyHint: (window.SONLAT || { fx: .04 }).fx }); const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.attack.value = .004; c.release.value = .18; sortie = ctx.createGain(); sortie.gain.value = .75; sortie.connect(c); vol = ctx.createGain(); vol.gain.value = o.volume ? o.volume() : 1; fx = ctx.createGain(); fx.gain.value = Math.pow(force, 1.5); c.connect(fx); fx.connect(vol); vol.connect(ctx.destination); } if (ctx.state !== 'running') ctx.resume(); } catch (e) { /* pas de son ici : le jeu continue */ } },
      sortie: () => vol, volume(v) { if (vol) vol.gain.setTargetAtTime(v, ctx.currentTime, .1); }, // dans l'app : le volume des réglages, pour les sons et la musique
      /* la force des sons, sans la musique : de 0 à 1 (le curseur de Paramètres). 0 se tait sans oublier l'ancienne ; garder() : on a lâché le curseur */
      force(v) { if (v == null) return force; if (v > 0) essai = v; if (fx) fx.gain.setTargetAtTime(Math.pow(v, 1.5), ctx.currentTime, .03); }, garder() { force = essai; if (o.garde) o.garde(force); },
      dort() { if (ctx && ctx.state === 'running') ctx.suspend(); },
      joue(nom, x) {
        if (coupe || !ctx || ctx.state !== 'running' || voix > 14) return; const t = ctx.currentTime; if (t - (dernier[nom] || -1) < .045) return; dernier[nom] = t; const v = VAR[nom] ? VAR[nom](x || 0) : 0, cle = nom + v;
        let b = memo.get(cle); if (!b) { const e = synthe(nom, v); if (!e) return; b = ctx.createBuffer(1, e.length, TX); b.copyToChannel(e, 0); memo.set(cle, b); }
        const s = ctx.createBufferSource(); s.buffer = b; s.connect(sortie); voix++; s.onended = () => { voix--; s.disconnect(); }; s.start();
      },
      ctx: () => ctx,
      /* une cascade : trois notes de bois qui montent, prises dans l'accord de la musique quand elle joue */
      note(n) {
        const E = o.echelle && !coupe && ctx && ctx.state === 'running' && o.echelle(); if (!E || !E.length) return L.joue('note', n); const t = ctx.currentTime; if (t - (dernier.note || -1) < .045) return; dernier.note = t;
        let b = memo.get('bois0'); if (!b) { const e = synthe('bois', 0); b = ctx.createBuffer(1, e.length, TX); b.copyToChannel(e, 0); memo.set('bois0', b); }
        let i0 = E.findIndex(x => x >= 71); if (i0 < 0) i0 = 0; [1, .8, .57].forEach((v, j) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = 440 * 2 ** ((E[Math.min(i0 + n - 1 + j, E.length - 1)] - 69) / 12) / 523.25; g.gain.value = v; s.connect(g); g.connect(sortie); voix++; s.onended = () => { voix--; g.disconnect(); }; s.start(t + j * .055); });
      }, muet: () => coupe, couper(v, silence) { coupe = v == null ? !coupe : !!v; if (o.change) o.change(coupe); if (!coupe) { L.reveille(); if (!silence) { L.force(force); setTimeout(() => L.joue('touche'), 60); } } },
      // on prépare les sons pendant les moments creux, pour qu'aucun ne retarde une image
      prepare() { const noms = Object.keys(S), file = []; for (const n of noms) if (VAR[n]) { const vu = new Set(); for (let i = 1; i < 19; i++) { const v = VAR[n](i); if (!vu.has(v)) { vu.add(v); file.push([n, v]); } } } else file.push([n, 0]); const suite = () => { if (!ctx) { setTimeout(suite, 700); return; } const q = file.shift(); if (!q) return; if (!memo.has(q[0] + q[1])) { const e = synthe(q[0], q[1]), b = ctx.createBuffer(1, e.length, TX); b.copyToChannel(e, 0); memo.set(q[0] + q[1], b); } (window.requestIdleCallback || (f => setTimeout(f, 40)))(suite); }; suite(); },
    };
    return L;
  }
  return { creer, synthe, NOMS: Object.keys(S), TX };
});
