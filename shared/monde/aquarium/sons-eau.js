/* Les bruits de l'eau (demandé, 1er janv. 2027 : « toujours les bop bop fait moins naturels ») : chaque geste d'un poisson a le bruit de ce qu'on voit,
   calculé par le code, sans fichier. Un bruit = trois versions peintes une fois, au premier besoin, puis jouées un peu différemment à chaque fois
   (hauteur, force, côté) : on n'entend jamais deux fois la même chose.
   SONEAU(nom, { v force 1, h hauteur 1, pan -1…1, dans secondes }). Noms : frou (coup de nageoires), file (il file), bulle, bulles (chapelet), pop (bulle qui éclate),
   goutte (une onde sur la vitre), lueur (une lumière s'allume), perle et tiret (notes rondes, q.n = degré), sourire (trois notes qui montent), coeur (pom-pom), papier (ruban déchiré), toc (nez contre la vitre),
   bois (un petit coup de marteau sur du bois) : le sculpteur,
   grince (le bambou plie sous le poids), pierre (deux pierres se touchent) et lourd (un gros poids tombe dans le sable) : l'haltérophile,
   vitre (on frotte la vitre mouillée), corde (elle passe dans l'eau puis touche le sable, 0,24 s après le début) et sable (le nez creuse, deux coups),
   couine (nez de clown), souffle (soupir), joie (pluie de petites bulles), ronde (le doigt sur un poisson : SONEAU.toucher).
   Sortie des effets (AC, mg), suit le réglage des sons ; plus doux que les anciens bips (mesuré : outils/poissons/sons.js). La harpe du gourami garde la sienne (harpe.js). */
window.SONEAU = (() => {
  const C = {}, NV = 3, PI = Math.PI, FORCE = 1.19; /* « monter légèrement les autres sons », « Mais très légèrement » (1er janv. 2027) : +1,5 dB : tous de la même façon, même timbre. Puis (« Je les entendais pas avec mes écouteurs », « moins discret mais toujours discret ») frou, file, souffle, toc, lourd, grince, corde et pierre remontés à l'oreille (pondération A), un peu moins graves */
  const permis = () => typeof AC !== "undefined" && AC && typeof mg !== "undefined" && mg && prefs().sfx;
  const al = (a, b) => a + (b - a) * Math.random();
  const lis = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x));
  /* souffle d'eau : du bruit dans un filtre dont la hauteur f(k) et l'ouverture suivent le mouvement ; env(k) = sa force, k de 0 à 1 */
  const eau = (y, sr, t0, dur, f, env, Q = 1.1) => {
    let b = 0, p = 0, r = 0; const n = Math.floor(dur * sr), d = Math.floor(t0 * sr);
    for (let i = 0; i < n && d + i < y.length; i++) { const k = i / n, g = 2 * Math.sin((PI * Math.min(f(k), sr / 7)) / sr); r += (Math.random() * 2 - 1 - r) * 0.6; const h = r - b - p / Q; p += g * h; b += g * p; y[d + i] += p * env(k); }
  };
  /* une vraie bulle : une note très courte qui monte en mourant, d'autant plus grave qu'elle est grosse */
  const bulle = (y, sr, t0, f0, a, tenue = 1) => {
    const d = Math.floor(t0 * sr), am = (0.13 * f0 + 0.0072 * Math.pow(f0, 1.5)) * 0.5 / tenue, n = Math.floor((sr * 6) / am), mt = al(0.25, 0.6); let w = 0;
    for (let i = 0; i < n && d + i < y.length; i++) { const t = i / sr; w += (2 * PI * f0 * (1 + mt * Math.min(1, t * am * 0.35))) / sr; y[d + i] += a * Math.sin(w) * Math.exp(-t * am) * lis(t / 0.026); }
  };
  const chapelet = (y, sr, t0, dur, n, f1, f2, a) => { for (let i = 0; i < n; i++) { const q = Math.pow(Math.random(), 1.4), f = f2 * Math.pow(f1 / f2, q); bulle(y, sr, t0 + dur * Math.pow(i / n, 0.85) + al(0, dur / n), f, a * al(0.35, 1) * Math.pow(f1 / f, 0.35)); } };
  const grains = (y, sr, t0, dur, n, f1, f2, a, mort = 1.4) => { for (let i = 0; i < n; i++) { const q = Math.pow(Math.random(), mort), f = al(f1, f2), g = a * al(0.2, 1) * (1 - 0.7 * q); eau(y, sr, t0 + dur * q, al(0.006, 0.02), () => f, (k) => g * (1 - k) * (1 - k) * lis(k * 9), 1.6); } };
  const bosse = (m, p = 1.5) => (k) => Math.pow(k < m ? lis(k / m) : lis((1 - k) / (1 - m)), p);
  /* une note ronde et chaude : aucun bourdonnement, aucun battement, aucune glissade (« les sons font un peu peur », 1er janv. 2027) */
  const note = (y, sr, t0, f0, a, monte = 0.045, mort = 7, tenue = 0) => { const d = Math.floor(t0 * sr); for (let i = 0; d + i < y.length; i++) { const t = i / sr, e = lis(t / monte) * Math.exp(-Math.max(0, t - monte - tenue) * mort); if (t > monte && e < 1e-3) break; y[d + i] += a * e * (Math.sin(2 * PI * f0 * t) + 0.12 * Math.sin(4 * PI * f0 * t)); } };
  /* la nage (« un peu trop agressant » en souffle d'eau, 1er janv. 2027) : une ondulation grave et ronde, de la famille de la « ronde » qu'il a choisie ;
     elle gonfle en douceur, presque sans souffle ni glissade (un son qui monte et redescend ferait fantôme). f1 → f2 → f3 : sa hauteur ; creux = où elle est la plus forte */
  const onde = (y, sr, dur, f1, f2, f3, creux, a = 1) => { const e = bosse(creux, 1.7); let w = 0; const n = Math.floor(dur * sr); for (let i = 0; i < n; i++) { const k = i / n; w += (2 * PI * (k < 0.5 ? f1 + (f2 - f1) * lis(k * 2) : f2 + (f3 - f2) * lis(k * 2 - 1))) / sr; y[i] += a * e(k) * (Math.sin(w) + 0.08 * Math.sin(2 * w)); } eau(y, sr, 0, dur, () => f2 * 0.9, (k) => 0.22 * a * e(k), 1.2); };
  /* un coup sur du bois, ou sur une pierre : l'objet creux répond, grave et rond */
  const MODES = [[1, 1, 34], [1.72, 0.55, 46], [2.65, 0.34, 62]];
  const PIERRE = [[1, 1, 30], [2.32, 0.42, 46], [3.7, 0.16, 70]];
  const coupBois = (y, sr, t0, f, a, sec = 1, modes = MODES) => { const d = Math.floor(t0 * sr); modes.forEach(([h, g, m]) => { const w = (2 * PI * f * h * al(0.99, 1.01)) / sr, n = Math.floor((sr * 6) / (m * sec)); for (let i = 0; i < n && d + i < y.length; i++) y[d + i] += a * g * Math.sin(w * i) * Math.exp((-i / sr) * m * sec) * lis(i / sr / 0.0025); }); };
  /* chaque bruit : [durée, force de sortie, peindre(y, sr, version), coupure des aigus (Hz)] */
  const B = {
    frou: [0.56, 0.036, (y, sr) => onde(y, sr, 0.54, al(298, 318), al(326, 346), al(308, 324), 0.26), 800],
    file: [0.8, 0.036, (y, sr) => onde(y, sr, 0.78, al(285, 302), al(328, 348), al(302, 318), 0.3), 800],
    bulle: [0.5, 0.045, (y, sr) => { const f = al(300, 340); let w = 0; for (let i = 0; i < 0.48 * sr; i++) { const t = i / sr; w += (2 * PI * f * (1 + 0.12 * lis(t / 0.25))) / sr; y[i] += Math.sin(w) * lis(t / 0.05) * Math.exp(-Math.max(0, t - 0.05) * 11); } bulle(y, sr, al(0.12, 0.17), al(520, 620), 0.3, 1.4); }, 1000],
    bulles: [0.95, 0.085, (y, sr) => chapelet(y, sr, 0.01, 0.75, 8, 330, 880, 0.8)],
    pop: [0.32, 0.085, (y, sr) => { eau(y, sr, 0, 0.05, (k) => 900 - 400 * k, (k) => 0.4 * (1 - k) * (1 - k) * lis(k * 14), 0.9); bulle(y, sr, 0.008, al(330, 420), 0.6, 0.7); chapelet(y, sr, 0.03, 0.2, 4, 600, 1100, 0.3); }, 1000],
    goutte: [0.5, 0.08, (y, sr) => { eau(y, sr, 0, 0.06, () => 1500, (k) => 0.35 * (1 - k) * lis(k * 8), 0.8); bulle(y, sr, 0.035, al(520, 700), 0.9, 1.3); chapelet(y, sr, 0.1, 0.28, 3, 620, 1100, 0.3); }, 1000],
    lueur: [1, 0.032, (y, sr) => note(y, sr, 0, 523.25, 1, 0.06, 5), 2600],
    /* perle et tiret : point et trait du morse, notes d'une suite · sourire : trois notes qui montent, tout va bien · coeur : pom-pom, chaud */
    perle: [0.6, 0.032, (y, sr) => note(y, sr, 0, 523.25, 1, 0.035, 10), 2600],
    tiret: [0.85, 0.03, (y, sr) => note(y, sr, 0, 523.25, 1, 0.05, 8, 0.2), 2600],
    sourire: [1.3, 0.034, (y, sr) => [392, 493.88, 587.33].forEach((f, i) => note(y, sr, 0.14 * i, f, 0.75 + 0.1 * i, 0.045, 5)), 2600],
    coeur: [0.8, 0.036, (y, sr) => { note(y, sr, 0, 329.63, 1, 0.04, 11); note(y, sr, 0.2, 293.66, 0.7, 0.04, 10); }, 1400],
    papier: [0.6, 0.075, (y, sr) => { eau(y, sr, 0, 0.2, (k) => 700 + 700 * k, (k) => 0.5 * bosse(0.5, 1)(k) * (0.55 + 0.45 * Math.sign(Math.sin(k * 150))), 1); grains(y, sr, 0.02, 0.5, 34, 700, 1700, 0.7); }, 800],
    toc: [0.4, 0.066, (y, sr) => { note(y, sr, 0, al(300, 320), 1, 0.022, 17); note(y, sr, 0, al(465, 485), 0.25, 0.022, 26); chapelet(y, sr, 0.1, 0.22, 3, 520, 800, 0.2); }, 900],
    bois: [0.42, 0.055, (y, sr) => { const f = al(290, 312); coupBois(y, sr, 0.004, f, 1, 0.75); coupBois(y, sr, al(0.13, 0.15), f * 1.06, 0.42, 0.9); coupBois(y, sr, al(0.215, 0.235), f * 1.1, 0.18, 1); }, 1700],
    grince: [1.05, 0.078, (y, sr) => { const f = al(232, 250), n = 17; for (let i = 0; i < n; i++) { const k = i / (n - 1); coupBois(y, sr, 0.01 + 0.9 * Math.pow(k, 0.8) + al(0, 0.012), f * (1 + 0.42 * k), (0.45 + 0.55 * bosse(0.6, 1)(k)) * al(0.6, 1), 1.3); } eau(y, sr, 0, 0.95, (k) => 520 + 260 * k, (k) => 0.35 * bosse(0.6)(k), 1.4); }, 1700],
    pierre: [0.4, 0.056, (y, sr) => { const f = al(455, 490); coupBois(y, sr, 0.004, f, 1, 1, PIERRE); coupBois(y, sr, al(0.075, 0.095), f * 1.13, 0.5, 1.2, PIERRE); }, 1900],
    lourd: [1.15, 0.078, (y, sr) => { const f = al(196, 208); note(y, sr, 0, f, 1, 0.02, 9); note(y, sr, 0, f * 1.5, 0.5, 0.02, 12); eau(y, sr, 0, 0.75, (k) => 620 - 250 * k, (k) => 1.1 * (1 - k) * (1 - k) * lis(k * 16), 0.9); note(y, sr, 0.45, f * 1.12, 0.34, 0.02, 13); eau(y, sr, 0.45, 0.4, () => 480, (k) => 0.35 * (1 - k) * (1 - k) * lis(k * 12), 0.9); chapelet(y, sr, 0.16, 0.8, 7, 420, 820, 0.16); }, 1300],
    /* « moins agressant et plus de frottage » (1er janv. 2027) : comme un chiffon mouillé, sans aucune note ni couinement ; quatre petits passages fondus l'un dans l'autre */
    vitre: [1.5, 0.043, (y, sr) => { [0, 0.33, 0.67, 1].forEach((t0, i) => { const h = i % 2 ? 0.86 : 1, a = [0.75, 0.9, 1, 0.8][i]; eau(y, sr, t0, 0.46, (k) => (560 + 170 * lis(k)) * h, (k) => a * bosse(0.5, 1.2)(k), 0.9); eau(y, sr, t0, 0.46, () => 330 * h, (k) => 0.35 * a * bosse(0.5, 1.2)(k), 1.2); }); }, 1150],
    corde: [0.62, 0.068, (y, sr) => { eau(y, sr, 0, 0.3, (k) => 420 + 620 * k, (k) => 1.1 * bosse(0.72)(k), 1.2); note(y, sr, 0.235, al(215, 230), 0.9, 0.008, 22); eau(y, sr, 0.235, 0.09, () => 1100, (k) => 0.9 * (1 - k) * (1 - k) * lis(k * 12), 0.9); grains(y, sr, 0.25, 0.22, 12, 700, 1500, 0.7); }, 1800],
    sable: [0.72, 0.075, (y, sr) => { [[0, 0.28, 1], [0.34, 0.3, 0.85]].forEach(([t0, d, a]) => { eau(y, sr, t0, d, (k) => 700 + 250 * k, (k) => 0.8 * a * bosse(0.4)(k), 0.8); for (let i = 0; i < 46; i++) { const k = Math.random(), g = a * bosse(0.4)(k) * al(0.3, 1), f = al(600, 1900); eau(y, sr, t0 + d * k, al(0.005, 0.014), () => f, (q) => 1.5 * g * (1 - q) * lis(q * 8), 1.8); } eau(y, sr, t0, d, () => 290, (k) => 0.55 * a * bosse(0.4)(k), 2); }); }, 2300],
    couine: [0.34, 0.034, (y, sr) => { let w = 0; const n = Math.floor(0.3 * sr); for (let i = 0; i < n; i++) { const k = i / n; w += (2 * PI * (430 + 120 * Math.sin(PI * Math.pow(k, 0.6)))) / sr; y[i] += (Math.sin(w) + 0.3 * Math.sin(2 * w) + 0.1 * Math.sin(3 * w)) * lis(k / 0.16) * lis((1 - k) / 0.4); } }, 2600],
    souffle: [0.7, 0.035, (y, sr) => onde(y, sr, 0.66, al(345, 360), al(332, 342), al(314, 326), 0.26), 800],
    joie: [1.5, 0.075, (y, sr) => { chapelet(y, sr, 0, 1.25, 18, 400, 1150, 0.6); eau(y, sr, 0, 1, (k) => 380 + 120 * k, (k) => 0.2 * bosse(0.2)(k), 0.8); }],
    /* le doigt sur un poisson (« un peu agressant », puis « Le 2 », 1er janv. 2027) : une grosse bulle molle, sans attaque ni aigus */
    ronde: [0.62, 0.037, (y, sr) => { const f0 = al(285, 325); let w = 0; for (let i = 0; i < 0.6 * sr; i++) { const t = i / sr; w += (2 * PI * f0 * (1 + 0.14 * lis(t / 0.4))) / sr; y[i] += (Math.sin(w) + 0.1 * Math.sin(2 * w)) * lis(t / 0.085) * Math.exp(-Math.max(0, t - 0.06) * 8.5); } eau(y, sr, 0, 0.4, () => 260, (k) => 0.3 * bosse(0.35)(k), 0.8); }, 800],
  };
  const peindre = (nom, i, sr) => {
    const [dur, , fn, aigu = 1500] = B[nom], y = new Float32Array(Math.round(dur * sr)); fn(y, sr, i);
    /* adouci (rien ne pique), bouts fondus, même force pour toutes les versions */
    let l = 0, l2 = 0, m = 0, max = 0; const c = 1 - Math.exp((-2 * PI * aigu) / sr), N = y.length;
    for (let j = 0; j < N; j++) { l += (y[j] - l) * c; l2 += (l - l2) * c; m += (l2 - m) * 0.006; y[j] = (l2 - m) * Math.min(1, (N - j) / (0.03 * sr)); max = Math.max(max, Math.abs(y[j])); }
    for (let j = 0; j < N; j++) y[j] /= max || 1;
    return y;
  };
  const SR = 24000, Y = {}, vu = (nom, i) => Y[nom + i] || (Y[nom + i] = peindre(nom, i, SR));
  const tampon = (nom, i) => { const cle = nom + i; if (!C[cle]) { const y = vu(nom, i), b = AC.createBuffer(1, y.length, SR); b.getChannelData(0).set(y); C[cle] = b; } return C[cle]; };
  /* peints d'avance, un par un, quand l'appareil n'a rien à faire : aucun à-coup pendant un geste */
  let prets = 0;
  const preparer = () => { if (prets) return; prets = 1; const L = Object.keys(B).flatMap((n) => [0, 1, 2].map((i) => [n, i])), pas = () => { const q = L.shift(); if (!q) return; try { vu(q[0], q[1]); } catch (x) {} suite(); }, suite = () => (window.requestIdleCallback ? requestIdleCallback(pas, { timeout: 4000 }) : setTimeout(pas, 120)); setTimeout(suite, 2500); };
  const der = {}, tour = {}; let voix = [], doigt = -9, suite = 0, nage = -9;
  /* les notes : toujours justes entre elles, gamme de cinq notes (do ré mi sol la) ; n = degré depuis le do grave (5 = do du milieu), ou la plus proche de h */
  const NOTES = ["lueur", "perle", "tiret"], G5 = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3], deg = (n) => 0.5 * G5[n % 5] * Math.pow(2, Math.floor(n / 5)), TOUTES = Array.from({ length: 15 }, (_, n) => deg(n));
  const juste = (q) => q.n !== undefined ? deg(Math.max(0, Math.min(11, Math.round(q.n)))) : TOUTES.reduce((a, b) => (Math.abs(Math.log(b / (q.h || 1))) < Math.abs(Math.log(a / (q.h || 1))) ? b : a));
  const jouer = (nom, q = {}) => {
    try {
      if (!B[nom] || !permis()) return;
      const t = AC.currentTime, t1 = t + Math.max(0.004, q.dans || 0);
      /* jamais un essaim : le même bruit au plus tous les 45 ms, et huit voix en tout */
      if (Math.abs(t1 - (der[nom] || -9)) < 0.045) return; voix = voix.filter((f) => f > t); if (voix.length > 7) return;
      /* un banc qui tourne fait UN seul mouvement d'eau : jamais deux bruits de nage l'un sur l'autre */
      if (jouer.NAGE.includes(nom)) { if (Math.abs(t1 - nage) < jouer.ECART) return; nage = t1; }
      der[nom] = t1; tour[nom] = ((tour[nom] === undefined ? Math.floor(Math.random() * NV) : tour[nom]) + 1) % NV;
      const s = AC.createBufferSource(), g = AC.createGain(), r = NOTES.includes(nom) ? juste(q) : nom === "sourire" || nom === "coeur" ? 1 : (q.h || 1) * al(0.94, 1.06); s.buffer = tampon(nom, tour[nom]); s.playbackRate.value = r;
      let v = FORCE * B[nom][1] * Math.min(1.3, q.v === undefined ? 1 : q.v) * al(0.85, 1), e = s;
      /* ce qu'un geste joue au moment même où on touche se fait tout petit et rond : il ne s'ajoute pas au bruit du doigt */
      if (!q.doigt && t1 - doigt < 0.3) { const l = AC.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = 700; l.Q.value = 0.3; s.connect(l); e = l; v *= 0.4; g.gain.setValueAtTime(0, t1); g.gain.linearRampToValueAtTime(v, t1 + 0.07); } else g.gain.value = v;
      e.connect(g);
      if (q.pan && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = Math.max(-0.5, Math.min(0.5, q.pan)); g.connect(p); p.connect(mg); } else g.connect(mg);
      s.start(t1); voix.push(t1 + B[nom][0] / r);
    } catch (x) {}
  };
  /* on touche un poisson : t = sa taille de voix (0 à 8). Plusieurs touchers de suite : de plus en plus discret, jamais un martèlement */
  jouer.NAGE = ["frou", "file", "souffle"]; jouer.ECART = 0.95;
  jouer.toucher = (t = 4) => { if (!permis()) return; const n = AC.currentTime; suite = n - doigt < 1.2 ? Math.min(4, suite + 1) : 0; doigt = n; jouer("ronde", { doigt: 1, h: 0.9 + 0.025 * t, v: Math.pow(0.8, suite) }); };
  jouer.hauteur = (nom, q) => (NOTES.includes(nom) ? juste(q) : q.h || 1); jouer.preparer = preparer; jouer.peindre = peindre; jouer.B = B; jouer.FORCE = FORCE;
  return jouer;
})();
