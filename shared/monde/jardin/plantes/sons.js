/* Sons des plantes du jardin (v2095) : fabriqués en direct, sans fichier. Chacun suit la matière et le geste de sa plante :
   feuilles souples qui se froissent (rubis), eau qui passe dans une feuille fine, à trois temps (laitue), perles pleines d'eau (raisin),
   gros corail sourd le jour et lueur chaude la nuit (champi), tuyaux d'orgue (tube), ressort (lilas), boîte à musique (anemonelune)… Même gamme pour tous (do pentatonique) : ils s'accordent s'ils se croisent.
   Pas d'écho, pas de bruit blanc : le souffle est grave et filtré. S = PLSONS(contexte, sortie) ; S.xxx(heure de départ, …). */
window.PLSONS = (ac, dest) => {
  const out = ac.createGain(), doux = ac.createBiquadFilter(), lim = ac.createDynamicsCompressor();
  doux.type = "lowpass";
  doux.frequency.value = 5200;
  doux.Q.value = 0.3;
  lim.threshold.value = -14;
  lim.ratio.value = 6;
  lim.attack.value = 0.004;
  lim.release.value = 0.16;
  out.connect(doux).connect(lim).connect(dest);
  /* souffle : bruit brun, plus grave que le bruit blanc, toujours le même */
  const N = Math.round(ac.sampleRate * 3.7), buf = ac.createBuffer(1, N, ac.sampleRate), d = buf.getChannelData(0);
  let g = 7, v = 0;
  for (let i = 0; i < N; i++) {
    g = (g * 1664525 + 1013904223) >>> 0;
    v = v * 0.985 + (g / 2147483648 - 1) * 0.085;
    d[i] = v;
  }
  /* enveloppe : montée a, tenue jusqu'à b, puis descente douce jusqu'au silence en t + z */
  const env = (t, pts) => {
    const e = ac.createGain();
    e.gain.setValueAtTime(0, t);
    pts.forEach(([dt, x]) => e.gain.linearRampToValueAtTime(x, t + dt));
    return e;
  };
  const cloche = (t, vol, a, z) => {
    const e = ac.createGain();
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(vol, t + a);
    e.gain.setTargetAtTime(0, t + a, z / 4.6);
    e.gain.linearRampToValueAtTime(0, t + a + z * 1.5);
    return e;
  };
  const onde = (t, f, vol, a, z, o = {}) => {
    const s = ac.createOscillator(), e = cloche(t, vol, a, z);
    s.type = o.w || "sine";
    s.frequency.setValueAtTime(f * (o.de || 1), t);
    o.de && s.frequency.exponentialRampToValueAtTime(f, t + (o.g || 0.04));
    o.vers && s.frequency.exponentialRampToValueAtTime(f * o.vers, t + a + z * 0.8);
    s.connect(e).connect(out);
    s.start(t);
    s.stop(t + a + z * 1.5 + 0.02);
  };
  /* souffle filtré qui glisse d'une hauteur à l'autre */
  const souffle = (t, pts, f1, f2, q, dur, k = 0) => {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), h = ac.createBiquadFilter(), e = env(t, pts);
    s.buffer = buf;
    /* rien au-dessus : une feuille mouillée, pas du sable */
    h.type = "lowpass";
    h.frequency.value = Math.max(f1, f2) * 1.5;
    h.Q.value = 0.5;
    b.type = "bandpass";
    b.Q.value = q;
    b.frequency.setValueAtTime(f1, t);
    b.frequency.exponentialRampToValueAtTime(f2, t + dur);
    s.connect(b).connect(h).connect(e).connect(out);
    s.start(t, (k * 0.137) % 1);
    s.stop(t + dur + 0.02);
  };
  const DO = 261.63, n = (k) => DO * 2 ** (k / 12), GAMME = [12, 14, 16, 19, 21, 24, 26, 28, 31, 33].map(n);
  return {
    out,
    /* timide : sept feuilles qui se replient l'une sur l'autre, de plus en plus grave, et un petit soupir */
    rubis(t) {
      for (let i = 0; i < 7; i++) souffle(t + i * 0.056, [[0.012, 1.7 - i * 0.14], [0.028, 0.9 - i * 0.08], [0.062, 0]], 1450 - i * 130, 800 - i * 60, 2.2, 0.062, i * 3);
      onde(t + 0.1, n(16), 0.05, 0.05, 0.4, { vers: 0.8 });
      onde(t + 0.1, n(4), 0.035, 0.06, 0.42, { vers: 0.8 });
    },
    /* elle se rouvre : le froissement remonte, à peine */
    rouvre(t) {
      for (let i = 0; i < 6; i++) souffle(t + i * 0.15, [[0.05, 0.5], [0.16, 0]], 480 + i * 70, 760 + i * 110, 1.3, 0.16, i * 5 + 2);
      [4, 7, 9].forEach((k, i) => onde(t + 0.1 + i * 0.26, n(k), 0.035, 0.1, 0.6));
    },
    /* danseuse : une valse d'eau, un remous par mouvement et trois notes pincées, la première plus grave */
    laitue(t) {
      [0.02, 0.5, 1.02, 1.54, 2].forEach((x, i) => souffle(t + x, [[0.2, [0.85, 1, 0.8, 0.6, 0.36][i]], [0.52, 0]], i % 2 ? 760 : 300, i % 2 ? 300 : 760, 0.9, 0.52, i * 4 + 1));
      [[0.1, 0, 0.1], [0.36, 7, 0.055], [0.62, 12, 0.055], [0.88, -3, 0.09], [1.14, 9, 0.05], [1.4, 12, 0.05], [1.66, 0, 0.075], [1.92, 7, 0.04], [2.18, 16, 0.045]].forEach(([x, k, v]) => {
        onde(t + x, n(k), v, 0.008, 0.6);
        onde(t + x, n(k) * 2, v * 0.28, 0.006, 0.24);
      });
    },
    /* joueur : une perle pleine d'eau, « ploc » rond qui saute vers sa note ; u de 0 (bas) à 1 (haut) */
    perle(t, u, v = 1) {
      const f = GAMME[Math.max(0, Math.min(9, Math.round(u * 9)))] * 0.75;
      onde(t, f, 0.17 * v, 0.004, 0.2, { de: 0.52, g: 0.045 });
      onde(t + 0.012, f * 2, 0.03 * v, 0.004, 0.09, { de: 0.7, g: 0.03 });
    },
    /* ses clochettes : petit grelot clair, plus long que les perles */
    grelot(t) {
      [[0, 24], [0.11, 28], [0.2, 31]].forEach(([x, k]) => [[1, 0.062, 0.75], [2.01, 0.018, 0.4], [3.02, 0.006, 0.2]].forEach(([m, v, z]) => onde(t + x, n(k) * m, v, 0.009, z)));
    },
    /* couche-tard, le jour : un gros bâillement sourd, puis il retombe */
    baille(t) {
      [[-8, 0.13], [4, 0.035]].forEach(([k, v]) => {
        const s = ac.createOscillator(), e = env(t, [[0.34, v], [0.62, v * 0.9], [1.3, 0]]);
        s.type = "triangle";
        s.frequency.setValueAtTime(n(k), t);
        s.frequency.linearRampToValueAtTime(n(k + 5), t + 0.42);
        s.frequency.linearRampToValueAtTime(n(k - 3), t + 1.3);
        s.connect(e).connect(out);
        s.start(t);
        s.stop(t + 1.32);
      });
      souffle(t + 0.1, [[0.35, 0.3], [1, 0]], 260, 190, 1.1, 1, 6);
    },
    /* couche-tard, la nuit : chaque disque s'allume, une nappe chaude monte doucement */
    lueur(t) {
      [-12, -5, 0, 4, 7, 9, 12, 16].forEach((k, i) => {
        const x = t + i * 0.1, v = 0.062 - i * 0.004;
        [[1, v], [1.004, v * 0.6]].forEach(([m, w]) => {
          const s = ac.createOscillator(), e = env(x, [[0.16, w], [0.5, w * 0.7], [1.75 - i * 0.05, 0]]);
          s.frequency.value = n(k) * m;
          s.connect(e).connect(out);
          s.start(x);
          s.stop(x + 1.8);
        });
      });
    },
    /* tranquille : un « hum hum » de bois creux, qui dit oui */
    anubias(t) {
      [[0.05, 4, 2], [0.85, 7, 1], [1.7, 2, 1]].forEach(([x, k, v], i) => {
        [[1, 0.1], [2, 0.03], [3, 0.012]].forEach(([m, w]) => onde(t + x, n(k) * m, w * (i ? 0.85 : 1), 0.09, 0.55, { vers: 0.94 }));
        souffle(t + x, [[0.1, 0.24 * v], [0.34, 0]], 420, 300, 1.2, 0.34, i * 4 + 9);
      });
    },
    /* chatouilleuse : un petit rire de gouttes, vite, qui s'éteint */
    cabomba(t) {
      [19, 24, 21, 26, 21, 24, 19, 21, 16].forEach((k, i) => onde(t + i * 0.105 + (i % 2) * 0.018, n(k), 0.13 - i * 0.009, 0.005, 0.085, { de: 0.86, g: 0.03 }));
      for (let i = 0; i < 9; i++) souffle(t + i * 0.12, [[0.01, 0.36 - i * 0.03], [0.055, 0]], 1300 - (i % 2) * 260, 1000, 2, 0.055, i * 2 + 1);
    },
    /* elle rougit : une note qui monte toute seule, puis un accord tiède */
    plumerose(t) {
      onde(t, n(12), 0.07, 0.12, 0.55, { de: 0.75, g: 0.34 });
      [[0.42, 12, 0.05], [0.5, 16, 0.045], [0.58, 21, 0.036], [1.15, 14, 0.026], [1.25, 19, 0.024]].forEach(([x, k, v]) => (onde(t + x, n(k), v, 0.12, 1.25), onde(t + x, n(k) * 1.004, v * 0.6, 0.14, 1.2)));
    },
    /* curieuse : une spirale de notes qui se déroule, et reste en l'air comme une question */
    fougere(t) {
      let x = 0;
      [0, 4, 7, 9, 12, 14, 16, 19].forEach((k, i) => (onde(t + x, n(k), 0.085 - i * 0.004, 0.006, 0.2 + i * 0.03), onde(t + x, n(k) * 3, 0.01, 0.004, 0.07), (x += 0.17 - i * 0.014)));
      onde(t + x + 0.1, n(21), 0.05, 0.05, 0.8, { de: 0.89, g: 0.3 });
      onde(t + x + 0.1, n(9), 0.03, 0.05, 0.7);
    },
    /* sage : une longue houle, avec deux notes très graves dessous */
    posidonie(t) {
      souffle(t, [[1.1, 0.62], [2.5, 0]], 190, 560, 0.7, 2.5, 3);
      souffle(t + 0.95, [[1, 0.46], [2.5, 0]], 520, 200, 0.7, 2.5, 6);
      [[0.15, -5, 0.07], [0.35, 2, 0.05], [1.35, 0, 0.055], [1.5, 7, 0.036]].forEach(([d, k, v]) => {
        [[1, v], [2, v * 0.3]].forEach(([m, w]) => {
          const s = ac.createOscillator(), e = env(t + d, [[0.6, w], [1.9, 0]]);
          s.frequency.value = n(k) * m;
          s.connect(e).connect(out);
          s.start(t + d);
          s.stop(t + d + 1.95);
        });
      });
    },
    /* ressort : « boïng » rond, deux fois, la hauteur tremble puis se pose */
    lilas(t) {
      [[0, 7, 0.2, 0.62], [0.52, 12, 0.11, 0.5]].forEach(([d, k, v, z]) => {
        const s = ac.createOscillator(), m = ac.createOscillator(), p = ac.createGain(), e = cloche(t + d, v, 0.008, z);
        s.type = "triangle";
        s.frequency.setValueAtTime(n(k) * 0.72, t + d);
        s.frequency.exponentialRampToValueAtTime(n(k), t + d + 0.09);
        m.frequency.setValueAtTime(13, t + d);
        m.frequency.linearRampToValueAtTime(7.5, t + d + z);
        p.gain.setValueAtTime(n(k) * 0.15, t + d);
        p.gain.exponentialRampToValueAtTime(n(k) * 0.004, t + d + z);
        m.connect(p).connect(s.frequency);
        s.connect(e).connect(out);
        [m, s].forEach((o) => (o.start(t + d), o.stop(t + d + z * 1.5 + 0.04)));
      });
    },
    /* musicienne : une flûte de Pan, un tuyau après l'autre, avec un peu de souffle */
    tube(t) {
      [9, 12, 7, 14, 4, 12, 16].forEach((k, i) => {
        const x = t + i * 0.22, v = 0.082, d = i === 6 ? 0.7 : 0.3;
        [[1, v], [2, v * 0.1], [3, v * 0.14]].forEach(([m, w]) => {
          const s = ac.createOscillator(), e = env(x, [[0.045, w], [d * 0.6, w * 0.8], [d, 0]]);
          s.frequency.setValueAtTime(n(k) * m * 0.985, x);
          s.frequency.linearRampToValueAtTime(n(k) * m, x + 0.06);
          s.connect(e).connect(out);
          s.start(x);
          s.stop(x + d + 0.03);
        });
        souffle(x, [[0.03, 0.62], [0.1, 0.24], [d, 0]], n(k) * 2.1, n(k) * 2, 5, d, i * 3);
      });
    },
    /* câline : un ronron grave et chaud qui se serre, puis se relâche */
    anemone(t) {
      const a = ac.createGain(), l = ac.createOscillator(), p = ac.createGain(), e = env(t, [[0.7, 1], [1.7, 0.85], [2.9, 0]]);
      a.gain.value = 0.68;
      p.gain.value = 0.32;
      l.frequency.value = 17;
      l.connect(p).connect(a.gain);
      a.connect(e).connect(out);
      [[-8, 0.12, "triangle"], [-1, 0.06, "sine"], [4, 0.055, "sine"], [11, 0.02, "sine"]].forEach(([k, v, w]) => {
        const s = ac.createOscillator(), g2 = ac.createGain();
        s.type = w;
        s.frequency.value = n(k);
        g2.gain.value = v;
        s.connect(g2).connect(a);
        s.start(t);
        s.stop(t + 2.95);
      });
      l.start(t);
      l.stop(t + 2.95);
    },
    /* rêveuse : une berceuse de boîte à musique, lente */
    anemonelune(t) {
      [[0, 19, 1], [0.42, 16, 0.8], [0.84, 12, 0.85], [1.4, 14, 0.8], [1.82, 9, 0.75], [2.5, 12, 0.7]].forEach(([x, k, v]) => [[1, 0.07, 1.2], [2.99, 0.013, 0.35]].forEach(([m, w, z]) => onde(t + x, n(k + 12) * m, w * v, 0.005, z)));
      onde(t, n(0), 0.045, 0.5, 1.4);
      onde(t + 1.4, n(-3), 0.045, 0.5, 1.6);
    },
    /* fière : une harpe grattée d'un geste large, et l'accord qui tient */
    gorgone(t) {
      [0, 4, 7, 12, 14, 16, 19, 24].forEach((k, i) => [[1, 0.068, 0.95], [2, 0.022, 0.5], [3, 0.008, 0.25]].forEach(([m, v, z]) => onde(t + 0.02 + i * 0.05, n(k) * m, v * (1 - i * 0.05), 0.005, z * (1.25 - i * 0.05))));
      [[0.45, 0], [0.47, 7], [0.49, 16]].forEach(([x, k]) => {
        const s = ac.createOscillator(), e = env(t + x, [[0.35, 0.03], [0.9, 0.026], [1.8, 0]]);
        s.type = "triangle";
        s.frequency.value = n(k);
        s.connect(e).connect(out);
        s.start(t + x);
        s.stop(t + x + 1.85);
      });
    },
    /* festive : sept couleurs, sept lames de marimba, puis l'accord */
    arcenciel(t) {
      const lame = (x, k, v) => (onde(x, n(k), v, 0.004, 0.32), onde(x, n(k) * 3.93, v * 0.16, 0.003, 0.06), onde(x, n(k) * 0.5, v * 0.2, 0.004, 0.16));
      [0, 2, 4, 5, 7, 9, 11].forEach((k, i) => lame(t + i * 0.1, k + 12, 0.082 - i * 0.003));
      [12, 16, 19].forEach((k, i) => lame(t + 0.86 + i * 0.012, k + 12, 0.055));
      [12, 7, 12].forEach((k, i) => lame(t + 1.2 + i * 0.13, k, 0.05));
    },
    /* accueillant : on toque deux fois à la porte, et le poisson répond en bulles */
    table(t) {
      [0, 0.19].forEach((x, i) => (onde(t + x, n(-1 + i * 5), 0.16, 0.003, 0.075), onde(t + x, n(-1 + i * 5) * 2.4, 0.04, 0.002, 0.035), souffle(t + x, [[0.004, 0.8], [0.04, 0]], 700, 480, 1.6, 0.04, i * 4)));
      [[0.72, 9, 0.085], [0.86, 14, 0.075], [1.02, 11, 0.07], [1.5, 16, 0.06], [1.62, 19, 0.05], [3.1, 14, 0.045], [3.24, 9, 0.045]].forEach(([x, k, v]) => onde(t + x, n(k), v, 0.012, 0.07, { de: 0.6, g: 0.07 }));
    },
    /* somnambule : un verre qui chante, deux battements lents */
    champilune(t) {
      [[0, 12, 0.1], [0.12, 19, 0.066], [0.9, 16, 0.085], [1.02, 24, 0.046], [1.75, 21, 0.046]].forEach(([x, k, v]) => {
        const s = ac.createOscillator(), vb = ac.createOscillator(), p = ac.createGain(), e = env(t + x, [[0.38, v], [0.7, v * 0.7], [1.7, 0]]);
        s.frequency.value = n(k);
        vb.frequency.value = 4.6;
        p.gain.value = n(k) * 0.006;
        vb.connect(p).connect(s.frequency);
        s.connect(e).connect(out);
        [s, vb].forEach((o) => (o.start(t + x), o.stop(t + x + 1.75)));
      });
    },
    /* frimeur : un coup de cheveux, et trois cordes grattées pour la pose */
    kelp(t) {
      souffle(t, [[0.32, 0.72], [0.72, 0]], 420, 980, 0.9, 0.72, 2);
      souffle(t + 0.62, [[0.34, 0.8], [0.9, 0]], 1050, 330, 0.9, 0.9, 5);
      [[1.12, 0], [1.15, 7], [1.18, 12], [1.21, 16], [1.5, 0], [1.53, 9], [1.56, 14], [1.59, 19]].forEach(([x, k], i) => [[1, 0.056, 0.42], [2, 0.026, 0.24], [3, 0.012, 0.13]].forEach(([m, v, z]) => onde(t + x, n(k) * m, v * (i > 3 ? 0.85 : 1), 0.004, z * (i > 3 ? 1.5 : 0.6))));
    },
    /* poli : un violoncelle qui s'incline, puis se relève */
    kelpgeant(t) {
      [[0.05, 4, 0.9], [0.85, -3, 1.15], [1.95, 0, 1.25]].forEach(([x, k, d], i) => [[1, 0.075], [2, 0.034], [3, 0.017], [4, 0.007]].forEach(([m, v]) => {
        const s = ac.createOscillator(), e = env(t + x, [[0.22, v], [d * 0.62, v * 0.8], [d, 0]]);
        s.frequency.setValueAtTime(n(k) * m * (i === 1 ? 1.05 : 0.99), t + x);
        s.frequency.linearRampToValueAtTime(n(k) * m, t + x + 0.16);
        s.connect(e).connect(out);
        s.start(t + x);
        s.stop(t + x + d + 0.03);
      }));
      souffle(t + 0.2, [[0.9, 0.45], [2, 0]], 330, 230, 0.9, 2, 8);
    },
    /* bon public : elle applaudit, trois claps mouillés, et deux petites notes de bravo */
    laminaire(t) {
      [0.2, 0.67, 1.14].forEach((x, i) => {
        for (let j = 0; j < 4; j++) souffle(t + x + j * 0.016, [[0.004, 1.35 - j * 0.24], [0.05, 0]], 880 - j * 90, 520, 1.5, 0.05, i * 5 + j * 2);
        onde(t + x, 210, 0.12, 0.004, 0.07, { vers: 0.7 });
      });
      [[1.42, 12], [1.54, 19]].forEach(([x, k]) => (onde(t + x, n(k), 0.06, 0.006, 0.32), onde(t + x, n(k) * 2, 0.014, 0.005, 0.14)));
    },
    /* ---- plantes de la clé de Zeni (v2096) ---- */
    /* généreux : des verres qui chantent l'un après l'autre pendant qu'il s'ouvre, puis la perle, ronde et claire */
    lotus(t) {
      [[0.05, 7, 0.05, 1.3], [0.95, 0, 0.075, 2.4], [1.25, 7, 0.06, 2.3], [1.55, 12, 0.05, 2.2], [1.85, 16, 0.04, 2.1]].forEach(([x, k, v, d]) =>
        [[1, 1], [2.005, 0.22]].forEach(([m, q]) => {
          const s = ac.createOscillator(), e = env(t + x, [[d * 0.34, v * q], [d * 0.6, v * q * 0.75], [d, 0]]);
          s.frequency.value = n(k) * m;
          s.connect(e).connect(out);
          s.start(t + x);
          s.stop(t + x + d + 0.03);
        }));
      onde(t + 2.35, n(24), 0.1, 0.006, 1.1, { de: 0.75, g: 0.05 });
      onde(t + 2.35, n(36), 0.018, 0.005, 0.5);
      onde(t + 2.35, n(12), 0.045, 0.02, 0.9);
    },
    /* soigné : trois cordes de bois pincées, et ses pétales qui tombent, une petite note chacun */
    bonsai(t) {
      const corde = (x, k, v, z) => {
        [[1, 1, 1], [2, 0.42, 0.55], [3, 0.2, 0.34], [4.02, 0.08, 0.2]].forEach(([m, q, r]) => onde(t + x, n(k) * m, v * q, 0.003, z * r, { de: 1.018, g: 0.09 }));
        souffle(t + x, [[0.003, 0.5], [0.028, 0]], 1100, 600, 1.8, 0.028, k + 9);
      };
      corde(0.04, -3, 0.11, 1);
      corde(0.3, 4, 0.095, 0.95);
      corde(0.62, 9, 0.085, 1.2);
      [28, 26, 24, 21, 19, 16].forEach((k, i) => onde(t + 1.12 + i * 0.235 + (i % 2) * 0.05, n(k), 0.034 - i * 0.002, 0.012, 0.42));
    },
    /* veilleuse : un fond chaud, et une lumière de célesta par lanterne qui s'allume */
    lanterne(t) {
      [[0, 0.036], [7, 0.024]].forEach(([k, v]) => {
        const s = ac.createOscillator(), e = env(t, [[0.7, v], [2.6, v * 0.8], [3.9, 0]]);
        s.type = "triangle";
        s.frequency.value = n(k) / 2;
        s.connect(e).connect(out);
        s.start(t);
        s.stop(t + 3.95);
      });
      [12, 19, 16, 24, 21, 28, 31].forEach((k, i) => {
        const x = t + 0.6 + i * 0.27, v = 0.07 - i * 0.004;
        onde(x, n(k), v, 0.005, 0.85);
        onde(x, n(k) * 4, v * 0.1, 0.003, 0.16);
        onde(x, n(k) / 2, v * 0.35, 0.02, 0.6);
      });
    },
    /* vedette : ses plumes se replient, puis la roue s'ouvre d'un grand froissement et tremble sur une quinte */
    paon(t) {
      for (let i = 0; i < 6; i++) souffle(t + 0.08 + i * 0.1, [[0.03, 0.62 - i * 0.05], [0.1, 0]], 1150 - i * 90, 700 - i * 50, 1.3, 0.1, i * 3 + 1);
      for (let i = 0; i < 12; i++) souffle(t + 1.1 + i * 0.062, [[0.022, 0.55 + i * 0.05], [0.085, 0]], 520 + i * 75, 820 + i * 100, 1.4, 0.085, i * 4 + 2);
      [[0, 0], [0.1, 7], [0.2, 12], [0.3, 16]].forEach(([x, k]) => onde(t + 1.35 + x, n(k), 0.06, 0.02, 0.8));
      [[12, 0.05], [19, 0.04], [24, 0.022]].forEach(([k, v]) => {
        const s = ac.createOscillator(), tr = ac.createOscillator(), p = ac.createGain(), m = ac.createGain(), e = env(t + 1.95, [[0.3, v], [1.2, v * 0.8], [1.95, 0]]);
        s.frequency.value = n(k);
        tr.frequency.value = 7.5;
        p.gain.value = 0.42;
        m.gain.value = 0.58;
        tr.connect(p).connect(m.gain);
        s.connect(m).connect(e).connect(out);
        [s, tr].forEach((o) => (o.start(t + 1.95), o.stop(t + 3.95)));
      });
    },
  };
};
