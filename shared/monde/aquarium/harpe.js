/* La harpe du gourami (demandé, 31 déc. 2026) : vraies cordes pincées, calculées par le code, sans fichier.
   Modèle de Karplus et Strong : une corde = une petite boucle de son qui tourne à la hauteur de la note et s'adoucit à chaque tour,
   comme une corde en boyau ; pincée près du milieu (rond, peu de métal), puis la caisse de bois. Chaque note est calculée une fois, au premier besoin.
   HARPEG.note(fréquence, force, dans) ; HARPEG.ouvrir() au début du geste, HARPEG.fermer() dès qu'il finit ou qu'on l'interrompt (tout s'éteint en douceur,
   la musique de l'aquarium, baissée pendant ce temps, remonte). Sortie des effets (AC, mg) ; suit le réglage des sons. */
window.HARPEG = (() => {
  const C = {};
  let bus = null, secours = 0, batt = 0;
  const permis = () => typeof AC !== "undefined" && AC && typeof mg !== "undefined" && mg && prefs().sfx;
  function corde(f) {
    const cle = Math.round(f * 10);
    if (C[cle]) return C[cle];
    const sr = AC.sampleRate, dur = Math.min(3.4, 1.5 + 420 / f), N = Math.round(sr * dur), b = AC.createBuffer(1, N, sr), y = b.getChannelData(0);
    /* longueur de la boucle : partie entière, puis un passe-tout pour tomber juste (le filtre doux ajoute une demi-période d'échantillon) */
    const P = sr / f, n = Math.floor(P - 0.5 - 0.1), fr = P - 0.5 - n, ap = (1 - fr) / (1 + fr), L = new Float32Array(n);
    /* le doigt : souffle très adouci, toujours le même (la corde a toujours le même timbre), moins un décalage = point de pincement aux 2/5 */
    let g = 11 + cle, lp = 0, m = 0;
    const k = Math.min(0.5, 0.11 + f / 4200);
    for (let t = 0; t < 2; t++) for (let i = 0; i < n; i++) (g = (g * 1664525 + 1013904223) >>> 0), (lp += (g / 2147483648 - 1 - lp) * k), (L[i] = lp);
    const E = L.slice(), q = Math.round(n * 0.4);
    for (let i = 0; i < n; i++) (L[i] = E[i] - E[(i + n - q) % n]), (m += L[i] / n);
    for (let i = 0; i < n; i++) L[i] -= m;
    const perte = Math.pow(0.001, 1 / (f * dur * 1.05)); /* -60 dB en un peu plus que la durée */
    let p = 0, x1 = 0, a1 = 0, b1 = 0, max = 0;
    for (let i = 0; i < N; i++) {
      const s = L[p], d = 0.5 * (s + x1) * perte, o = ap * d + a1 - ap * b1;
      x1 = s; a1 = d; b1 = o; L[p] = o; p = (p + 1) % n;
      /* attaque arrondie (4 ms : la pulpe du doigt), fin fondue */
      y[i] = s * Math.min(1, i / (sr * 0.004)) * Math.min(1, (N - i) / (sr * 0.25));
      if (Math.abs(y[i]) > max) max = Math.abs(y[i]);
    }
    for (let i = 0; i < N; i++) y[i] /= max || 1;
    return (C[cle] = b);
  }
  const musique = (k, d) => { try { aqMT.baisse && aqMT.baisse(k, d); } catch (x) {} };
  return {
    corde,
    ouvrir() {
      this.fermer(0.1);
      if (!permis()) return;
      const t = AC.currentTime, out = AC.createGain(), caisse = AC.createBiquadFilter(), doux = AC.createBiquadFilter(), ec = AC.createDelay(0.5), eg = AC.createGain(), ef = AC.createBiquadFilter();
      out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.18, t + 0.02); /* 0,62 → 0,4 → 0,27 → 0,18 : baissé trois fois à sa demande (la dernière : « Mais pas trop ») */
      caisse.type = "peaking"; caisse.frequency.value = 240; caisse.Q.value = 0.8; caisse.gain.value = 4.5;
      doux.type = "lowpass"; doux.frequency.value = 4600; doux.Q.value = 0.4;
      ec.delayTime.value = 0.19; ef.type = "lowpass"; ef.frequency.value = 1500; eg.gain.setValueAtTime(0.2, t);
      caisse.connect(doux); doux.connect(out); doux.connect(ec); ec.connect(ef); ef.connect(eg); eg.connect(ec); eg.connect(out); out.connect(mg);
      bus = { e: caisse, out };
      batt = 0;
      clearTimeout(secours); secours = setTimeout(() => this.fermer(0.6), 13000); /* on a quitté l'aquarium en plein morceau : la musique doit remonter */
      musique(0.38, 0.5);
    },
    /* métronome : la note suivante tombe pile un temps après la précédente, même si une image est en retard ; il ne rattrape l'image que doucement */
    temps(dans, tm) {
      if (!bus || !permis()) return dans;
      const n = AC.currentTime, vu = n + dans, pile = batt + tm, e = vu - pile;
      batt = Math.abs(e) < 0.16 ? pile + 0.15 * e : vu;
      return Math.max(0.005, (batt = Math.max(batt, n + 0.005)) - n);
    },
    note(f, v = 0.5, dans = 0) {
      if (!bus || !permis()) return;
      const t = AC.currentTime + Math.max(0.005, dans), s = AC.createBufferSource(), g = AC.createGain(), l = AC.createBiquadFilter();
      s.buffer = corde(f);
      g.gain.setValueAtTime(v, t);
      /* plus c'est doux, plus c'est rond */
      l.type = "lowpass"; l.Q.value = 0.3; l.frequency.value = 1400 + 4200 * v + f;
      s.connect(l); l.connect(g); g.connect(bus.e);
      s.start(t);
    },
    fermer(d = 0.35) {
      if (!bus) return;
      const t = AC.currentTime, o = bus.out;
      bus = null;
      o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value, t); o.gain.linearRampToValueAtTime(0, t + d);
      setTimeout(() => o.disconnect(), d * 1000 + 300);
      musique(1, 1.2);
    },
  };
})();
