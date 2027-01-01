/* Pêche, monde Lac : tout le son (déc. 2026, choisi avec l'utilisateur sur la maquette « Lac au clair de lune »).
   - Deux musiques de nuit qui se relaient (≈ 3 min chacune, un pont tout doux entre les deux) : « Au bord de l'eau » (guitare) et
     « Nuit d'été » (piano électrique). Écrites note par note, jouées par le code, jamais deux fois pareil. Ses mots : « comme si on
     écoutait la nuit autour d'un lac, calme ». Attaques rondes, un long écho, un fond de cordes qui ne s'arrête jamais.
   - La nuit autour : l'eau contre la barque, des grillons très loin, parfois un huard. TRÈS bas (« c'est un peu trop fort »).
   - Les bruitages : de l'eau et la guitare, toujours dans l'accord du moment (« plus dans le thème du jeu et calme », puis « plus doux »).
   Musique sur la sortie des musiques (AM, mgm ; réglage Musique) ; nuit et bruitages sur celle des effets (AC, mg ; réglage Effets).
   Les vraies notes (guitare, flûte, cordes) sont celles de Matchalot, déjà dans l'app : musiques/matchalot/*.ogg (CC0, LICENCES.md). */
const NUITLAC = (() => {
  "use strict";
  const hz = (m) => 440 * 2 ** ((m - 69) / 12), alea = (g) => () => ((g = (g * 1664525 + 1013904223) >>> 0), g / 4294967296);

  /* ---------- 1. « Au bord de l'eau » : une guitare seule, ré majeur. 8 croches par mesure, 0,52 s chacune ---------- */
  const GA = { /* basse, puis les doigts, du grave à l'aigu ; nappe */
    D: [50, 57, 62, 64, 66], G: [43, 50, 59, 62, 66], B: [47, 54, 57, 62, 66], A: [45, 52, 57, 62, 64], E: [40, 47, 55, 59, 66], F: [42, 52, 57, 61, 64], g: [43, 50, 58, 62, 67], a: [45, 52, 57, 61, 64] },
    GN = { D: [50, 57, 62, 66], G: [50, 55, 59, 66], B: [50, 54, 57, 62], A: [52, 57, 62, 64], E: [52, 55, 59, 66], F: [49, 54, 57, 64], g: [50, 55, 58, 62], a: [49, 52, 57, 64] },
    DOIGTS = [[0, 2, 3, null, 1, 4, 3, 2], [0, null, 2, 3, 1, 3, 4, null], [0, 2, null, 4, 1, 3, 2, null], [0, 1, 2, 3, null, 4, null, null]],
    /* phrases de 4 mesures : [mesure, croche, note, durée] */
    G1 = [[0, 3, 69, 1], [0, 4, 74, 3], [0, 7, 76, 1], [1, 0, 78, 4], [1, 5, 76, 1], [1, 6, 74, 2], [2, 1, 71, 1], [2, 2, 74, 4], [2, 7, 71, 1], [3, 0, 69, 6]],
    G2 = [[0, 2, 78, 1], [0, 3, 76, 1], [0, 4, 74, 4], [1, 1, 71, 1], [1, 2, 74, 2], [1, 4, 76, 4], [2, 0, 74, 2], [2, 2, 71, 2], [2, 4, 64, 4], [3, 2, 69, 5]],
    G3 = [[0, 1, 74, 1], [0, 2, 78, 4], [0, 6, 76, 2], [1, 0, 73, 4], [1, 5, 76, 2], [2, 0, 74, 4], [2, 4, 71, 3], [3, 1, 69, 3], [3, 4, 66, 4]],
    G4 = [[0, 2, 74, 3], [0, 5, 71, 3], [1, 0, 70, 4], [1, 5, 69, 2], [2, 0, 69, 4], [2, 4, 66, 3], [3, 2, 64, 5]],
    FL = [[0, 4, 69, 4], [1, 0, 66, 7], [2, 2, 71, 3], [2, 5, 66, 3], [3, 0, 64, 7]],
    berge = { nom: "Au bord de l’eau", ton: 62, gamme: [2, 4, 6, 9, 11], suite: [["DGDG"], ["DGBA", G1], ["DGEa", G2], ["DGBA", G1], ["GFED", G3], ["DGEA", 0, FL], ["GgDA", G4], ["DGBA", G1], ["DGEa", G2], ["GgDD", G4], ["DGEA", 0, FL], ["GFED", G3]],
      poser(n, tour, r, P) {
        const [ac, chant, loin] = this.suite[n], c = 0.52; let t = 0;
        [...ac].forEach((k, m) => {
          const fin = m === 3, V = GA[k], D = fin && !chant ? DOIGTS[3] : DOIGTS[(m + n + tour * 2) % 3], x = []; let u = t; /* la mesure respire : elle ralentit en fin de phrase */
          for (let i = 0; i < 8; i++) { x.push(u); u += c * (fin ? 1 + 0.035 * i : 1 + 0.015 * Math.sin(i)); }
          P.nappe(t, u - t, GN[k], 0.5); P.basse(t, u - t, V[0] < 45 ? V[0] : V[0] - 12, 0.3); P.accord(t, V);
          const h = (chant || []).filter((e) => e[0] === m), pris = new Set(h.map((e) => e[1]));
          D.forEach((d, i) => { if (d == null || (pris.has(i) && i)) return; P.guitare(x[i] + r() * 0.018, V[d], (i ? 0.4 + 0.1 * r() : 0.62) * (chant ? 0.85 : 1), -0.18 + d * 0.07); });
          h.forEach(([, i, y, d]) => P.guitare(x[i] + 0.012 + r() * 0.014, y, 0.7 + (d > 2 ? 0.1 : 0) + 0.06 * r(), 0.14, 1));
          (loin || []).forEach(([a, i, y, d]) => a === m && P.flute(x[i], y, 0.3, d * c * 1.02));
          t = u;
        });
        return t;
      } };

  /* ---------- 2. « Nuit d'été » : un piano électrique tout doux, une basse ronde. Fa majeur, 8 croches de 0,5 s ---------- */
  const EA = { B: [46, 57, 60, 62, 65], A: [45, 55, 60, 64, 67], G: [43, 53, 58, 62, 69], F: [41, 52, 57, 60, 67], C: [48, 58, 62, 65, 69], D: [50, 53, 57, 60, 64], b: [46, 55, 58, 61, 65] },
    E1 = [[0, 2, 74, 2], [0, 4, 77, 3], [0, 7, 76, 1], [1, 0, 72, 5], [1, 6, 69, 1], [1, 7, 72, 1], [2, 0, 74, 3], [2, 3, 72, 1], [2, 4, 67, 4], [3, 1, 69, 2], [3, 3, 72, 5]],
    E2 = [[0, 1, 77, 2], [0, 3, 76, 1], [0, 4, 74, 4], [1, 0, 72, 2], [1, 2, 74, 2], [1, 4, 77, 4], [2, 1, 76, 2], [2, 3, 72, 5], [3, 2, 69, 5]],
    E3 = [[0, 2, 74, 2], [0, 4, 72, 1], [0, 5, 74, 3], [1, 0, 73, 4], [1, 5, 72, 3], [2, 0, 72, 2], [2, 2, 69, 5], [3, 3, 67, 1], [3, 4, 69, 4]],
    ete = { nom: "Nuit d’été", ton: 65, gamme: [0, 2, 5, 7, 9], suite: [["BFBF"], ["BAGF", E1], ["BCFD", E2], ["BAGF", E1], ["BbFF", E3], ["GDGC"], ["BAGF", E1], ["BCFD", E2], ["DAGC"], ["BbFF", E3], ["BFGC"]],
      poser(n, tour, r, P) {
        const [ac, chant] = this.suite[n], c = 0.51; let t = 0; const aFlute = chant && (n + tour) % 3 === 0;
        [...ac].forEach((k, m) => {
          const V = EA[k], fin = m === 3, x = []; let u = t; for (let i = 0; i < 8; i++) { x.push(u); u += c * (fin ? 1 + 0.03 * i : 1); }
          P.nappe(t, u - t, V.slice(1), 0.42); P.accord(t, V);
          P.basse(x[0], (x[5] || u) - x[0], V[0] > 47 ? V[0] - 12 : V[0], 0.5); (m + tour) & 1 && P.basse(x[6], u - x[6], (V[0] > 47 ? V[0] - 12 : V[0]) + ((m + n) % 3 ? 7 : 0), 0.3);
          V.slice(1).forEach((y, j) => P.rhodes(x[0] + j * 0.028 + r() * 0.012, y, 0.42 + 0.04 * r(), 5, -0.3 + j * 0.15));
          !fin && [[3, 0.2], [5, 0.24]].forEach(([i, v], q) => ((m + q + n) % 2 ? V.slice(2, 4).forEach((y, j) => P.rhodes(x[i] + j * 0.02, y, v, 2.4, 0.1 + j * 0.2)) : 0));
          if (!chant && !fin) [V[2] + 12, V[3] + 12, V[4] + 12].forEach((y, j) => y < 80 && P.rhodes(x[2 + j * 2] + r() * 0.03, y, 0.24 - 0.03 * j, 3.5, 0.4 - 0.4 * j));
          (chant || []).forEach(([a, i, y, d]) => a === m && (aFlute ? P.flute(x[i], y, 0.44, d * c * 1.02) : P.rhodes(x[i] + 0.01 + r() * 0.02, y, 0.46 + 0.05 * r(), Math.max(2.2, d * c + 1), 0.12, 1)));
          t = u;
        });
        return t;
      } };
  /* où est chaque note dans les fichiers : [hauteur (midi), début, durée] */
  const T = {"guitare":[[40.0,0.03,2.29998],[45.01,2.40998,2.29998],[50.05,4.78996,2.29998],[55.05,7.16994,2.29998],[59.14,9.54992,2.25692],[64.0,11.88683,2.29998],[69.04,14.26681,2.29998],[74.1,16.64679,1.24242],[78.98,17.96921,1.42435]],"flute":[[63.98,0.03,3.0],[68.97,3.11,3.0],[72.01,6.19,3.0],[75.98,9.27,3.0],[81.09,12.35,3.0]],"violoncelles":[[35.99,0.09,3.0],[42.96,3.29,3.0],[47.01,6.49,3.0],[52.99,9.69,3.0],[57.02,12.89,3.0],[60.03,16.09,3.0],[64.05,19.29,3.0],[67.02,22.49,3.0],[71.0,25.69,3.0]],"violons":[[59.0,0.09,3.0],[61.97,3.29,3.0],[65.99,6.49,3.0],[68.96,9.69,3.0],[72.03,12.89,3.0],[76.03,16.09,3.0],[78.99,19.29,3.0]]};
  const PIECES = { berge, ete }, SONS = ["guitare", "flute", "violoncelles", "violons"], RELAIS = { berge: "ete", ete: "berge" };

  /* le lac la nuit : un écho long, qui s'assombrit en s'éloignant. Seule la première seconde est calculée note à note (le plus coûteux
     pour un téléphone) ; ensuite l'écho passe d'une rive à l'autre par deux retards inégaux (rives), jusqu'à s'éteindre. */
  function lac(ctx) {
    const sr = ctx.sampleRate, D = 1.25, n = Math.round(sr * D), b = ctx.createBuffer(2, n, sr); let e = 0;
    for (let k = 0; k < 2; k++) { const c = b.getChannelData(k), r = alea(41 + k * 977); let a = 0, q = 0, h = 0; for (let i = 0; i < n; i++) { const t = i / sr; if (!(i & 63)) h = 1 - Math.exp((-2 * Math.PI * (900 + 2700 * Math.exp(-t * 1.6))) / sr); a += h * (r() * 2 - 1 - a); q += h * (a - q); const f = Math.max(0, (t - 0.55) / (D - 0.55)); c[i] = t < 0.03 ? 0 : q * Math.min(1, (t - 0.03) / 0.12) * 10 ** (-0.6 * t) * Math.cos((Math.min(1, f) * Math.PI) / 2) ** 2; e += c[i] * c[i]; } }
    const g = 1 / Math.sqrt(e / 2); for (let k = 0; k < 2; k++) { const c = b.getChannelData(k); for (let i = 0; i < n; i++) c[i] *= g; } return b;
  }
  const LISSE = new WeakSet();

  /* op.rive : ce que l'écho garde d'une rive à l'autre ; op.accord : l'accord du moment, donné par la musique (les bruitages jouent sur l'autre sortie) */
  function creer(ctx, sortie, sons, op = {}) {
    const N = (t) => { const x = ctx["create" + t](); t === "BiquadFilter" && (x.frequency.automationRate = "k-rate"); return x; }, out = N("Gain"), voile = N("BiquadFilter"), bus = N("Gain"), cv = N("Convolver"), wet = N("Gain"), nat = N("Gain"), natE = N("Gain"), ech = N("Delay"), re = N("Gain"), ef = N("BiquadFilter"), eIn = N("Gain"), rives = [];
    voile.type = "lowpass"; voile.frequency.value = 5200; voile.Q.value = -3; cv.normalize = false; cv.buffer = lac(ctx); wet.gain.value = 0.5; nat.gain.value = natE.gain.value = 0.75;
    bus.connect(voile); cv.connect(wet);
    { const sp = ctx.createChannelSplitter(2), me = ctx.createChannelMerger(2); cv.connect(sp); [0.61, 0.73].forEach((t, k) => { const d = ctx.createDelay(1), f = N("BiquadFilter"), g = N("Gain"); d.delayTime.value = t; f.type = "lowpass"; f.frequency.value = 1500; f.Q.value = -3; g.gain.value = op.rive || 0.47; sp.connect(d, k); d.connect(f); f.connect(g); g.connect(me, 0, 1 - k); rives.push([d, f, g]); }); rives[0][2].connect(rives[1][0]); rives[1][2].connect(rives[0][0]); me.connect(wet); } wet.connect(voile); const hp = N("BiquadFilter"); hp.type = "highpass"; hp.frequency.value = 42; hp.Q.value = -3; voile.connect(hp); hp.connect(out); nat.connect(out); natE.connect(cv); out.connect(sortie);
    ech.delayTime.value = 0.78; re.gain.value = 0.34; ef.type = "lowpass"; ef.frequency.value = 1500; ef.Q.value = -3; eIn.connect(ech); ech.connect(ef); ef.connect(re); re.connect(ech); ef.connect(cv); const eS = N("Gain"); eS.gain.value = 0.5; ef.connect(eS); eS.connect(bus);
    const E = { id: null, on: false, nature: false, n: 0, tour: 0, nx: 0, file: [], S: null, min: 0, acc: [], nT: 0 }, cotes = {};
    const cote = (c, S) => { const k = Math.round(c * 8); if (!S.c[k]) { const p = N("StereoPanner"); p.pan.value = k / 8; p.connect(S.g); S.c[k] = p; } return S.c[k]; };
    function seance() { const g = N("Gain"), e = N("Gain"), d = N("Gain"); g.connect(bus); e.connect(cv); d.connect(eIn); E.S = { g, e, d, c: {}, src: new Set(), env: {} }; }
    const envoi = (S, x, q, vers = "e") => { const k = vers + q; if (!S.env[k]) { S.env[k] = N("Gain"); S.env[k].gain.value = q; S.env[k].connect(S[vers]); } x.connect(S.env[k]); };
    const suivre = (S, s, g) => { S.src.add(s); s.onended = () => { S.src.delete(s); g.disconnect(); }; };
    const muet = () => { const g = N("Gain"); g.gain.value = 0; return g; };
    const proche = (ins, y) => T[ins].reduce((a, b) => (Math.abs(b[0] - y) < Math.abs(a[0] - y) ? b : a));
    function lisser(ins) { const b = sons[ins]; if (LISSE.has(b)) return; LISSE.add(b); const sr = b.sampleRate, x = b.getChannelData(0), n = Math.round(0.25 * sr); T[ins].forEach((q) => { const a = Math.round((q[1] + 0.3) * sr), z = Math.round((q[1] + q[2]) * sr); if (z > x.length) return; for (let i = 0; i < n; i++) { const w = (i + 1) / n; x[z - n + i] = x[z - n + i] * Math.cos((w * Math.PI) / 2) + x[a - n + i] * Math.sin((w * Math.PI) / 2); } }); }

    /* une vraie corde ou un vrai marteau, l'attaque arrondie, et une résonance grave qui la prolonge */
    function pince(ins, t, y, v, c, o, S = E.S) {
      const q = proche(ins, y), s = N("BufferSource"), f = N("BiquadFilter"), g = muet(), ta = hz(y) / hz(q[0]), d = q[2] / ta;
      s.buffer = sons[ins]; s.playbackRate.value = ta; f.type = "lowpass"; f.Q.value = -3; f.frequency.setValueAtTime(o.f * (0.6 + 0.6 * v), t); f.frequency.setTargetAtTime(o.f * 0.4, t + 0.05, 0.7);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * o.g, t + o.a); g.gain.setTargetAtTime(0, t + d * 0.55, d * 0.13); g.gain.setTargetAtTime(0, t + d - 0.04, 0.008);
      s.connect(f); f.connect(g); g.connect(cote(c, S)); envoi(S, g, o.r); o.e && envoi(S, g, o.e, "d"); s.start(t, q[1], q[2]); suivre(S, s, g);
      const z = N("Oscillator"), h = muet(); z.frequency.value = hz(y); h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(v * o.z, t + 0.12); h.gain.setTargetAtTime(0, t + 0.3, o.t); z.connect(h); h.connect(cote(c, S)); envoi(S, h, o.r); z.start(t); z.stop(t + o.t * 5); suivre(S, z, h);
    }
    const J = {
      guitare: (t, y, v, c, chant) => pince("guitare", t, y, v, c, { f: chant ? 4200 : 3400, g: 0.78, a: 0.006, r: chant ? 0.75 : 0.5, e: chant ? 0.22 : 0, z: 0.045, t: 1 }),
      /* piano électrique : deux sinus, dont l'un fait trembler l'autre au tout début */
      rhodes(t, y, v, d, c, chant) {
        const S = E.S, f = hz(y), p = N("Oscillator"), m = N("Oscillator"), mg = N("Gain"), g = muet(), h = N("Gain"), tau = Math.min(2.2, 1.9 * (300 / f) ** 0.35);
        p.frequency.value = f; p.detune.value = ((y * 7) % 5) - 2; m.frequency.value = f; mg.gain.setValueAtTime(f * (0.5 + 1.1 * v), t); mg.gain.setTargetAtTime(f * 0.18, t, 0.45); m.connect(mg); mg.connect(p.frequency);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.085, t + 0.012); g.gain.setTargetAtTime(v * 0.008, t + 0.03, tau); g.gain.setTargetAtTime(0, t + d, 0.35);
        if (!S.tr) { const l = N("Oscillator"); S.tr = N("Gain"); l.frequency.value = 2.6; S.tr.gain.value = 0.12; l.connect(S.tr); l.start(t); S.src.add(l); } h.gain.value = 1; S.tr.connect(h.gain); p.connect(g); g.connect(h); h.connect(cote(c, S)); envoi(S, h, chant ? 0.75 : 0.5); chant && envoi(S, h, 0.3, "d");
        for (const w of [p, m]) { w.start(t); w.stop(t + d + 2.4); } S.src.add(p); S.src.add(m); m.onended = () => S.src.delete(m); p.onended = () => { S.src.delete(p); h.disconnect(); S.tr.disconnect(h.gain); };
      },
      basse(t, d, y, v) { const S = E.S, o = N("Oscillator"), q = N("Oscillator"), qg = N("Gain"), g = muet(); o.frequency.value = hz(y); q.frequency.value = hz(y) * 2; qg.gain.value = 0.3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.16, t + 0.14); g.gain.setTargetAtTime(v * 0.075, t + 0.2, Math.max(0.8, d * 0.35)); g.gain.setTargetAtTime(0, t + d - 0.1, 0.22); o.connect(g); q.connect(qg); qg.connect(g); g.connect(cote(0, S)); envoi(S, g, 0.12); for (const w of [o, q]) { w.start(t); w.stop(t + d + 1.8); } suivre(S, o, g); S.src.add(q); q.onended = () => S.src.delete(q); },
      /* nappe : deux ondes un peu désaccordées par note, derrière un filtre qui respire, et de vraies cordes dessous */
      nappe(t, d, L, v, lent) {
        const S = E.S, f = N("BiquadFilter"), g = muet(), a = lent ? 3.6 : 1.5, r = lent ? 1.9 : 0.85, fin = t + d; f.type = "lowpass"; f.Q.value = -2; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(lent ? 980 : 760, t + d * 0.55); f.frequency.linearRampToValueAtTime(420, fin + a);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, Math.max(t + a, fin), r); f.connect(g); g.connect(S.g); envoi(S, g, lent ? 0.9 : 0.6); const G = N("StereoPanner"), D = N("StereoPanner"); G.pan.value = -0.6; D.pan.value = 0.6; G.connect(f); D.connect(f); let der;
        L.forEach((y, j) => { const w = N("Oscillator"), h = N("Gain"); w.type = "triangle"; w.frequency.value = hz(y); w.detune.value = j & 1 ? 5 : -5; h.gain.value = 0.043; w.connect(h); h.connect(j & 1 ? G : D); w.start(t); w.stop(fin + r * 6); S.src.add(w); w.onended = () => S.src.delete(w); der = w; });
        L.forEach((y, j) => { const ins = y > 60 ? "violons" : "violoncelles", q = proche(ins, y), s = N("BufferSource"), h = N("Gain"); lisser(ins); s.buffer = sons[ins]; s.loop = true; s.loopStart = q[1] + 0.3; s.loopEnd = q[1] + q[2]; s.playbackRate.value = hz(y) / hz(q[0]); h.gain.value = 0.085; s.connect(h); h.connect(j & 1 ? D : G); s.start(t, q[1] + 0.4 + ((y * 0.37 + j * 0.61) % 1) * 1.8); s.stop(fin + r * 6); S.src.add(s); s.onended = () => S.src.delete(s); });
        der.onended = () => { S.src.delete(der); g.disconnect(); };
      },
      flute(t, y, v, d, S = E.S) { const q = proche("flute", y), s = N("BufferSource"), f = N("BiquadFilter"), g = muet(), ta = hz(y) / hz(q[0]), D = Math.min(d, q[2] / ta - 0.5); s.buffer = sons.flute; s.playbackRate.value = ta; f.type = "lowpass"; f.Q.value = -3; f.frequency.value = 1700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.34, t + 0.22); g.gain.linearRampToValueAtTime(v * 0.42, t + Math.max(0.3, D * 0.5)); g.gain.setTargetAtTime(0, t + Math.max(0.3, D), 0.14); s.connect(f); f.connect(g); g.connect(cote(0.3, S)); envoi(S, g, 1.1); s.start(t, q[1], q[2]); suivre(S, s, g); },
    };
    /* ---------- la nuit autour ---------- */
    let bruit = null, eau = null; const rN = alea(4021), CRI = [[4150, -0.7, 0.93, 0], [3820, 0.75, 1.13, 11]].map(([f, c, p, d]) => ({ f, c, p, d, n: 0 }));
    const brut = (pas, n0, g0) => { const sr = ctx.sampleRate, n = Math.round(sr * n0), b = ctx.createBuffer(1, n, sr), c = b.getChannelData(0), r = alea(g0); let a = 0; for (let i = 0; i < n; i++) { a += pas * (r() * 2 - 1 - a); c[i] = a; } return b; };
    function eauOn(t) { /* un filet d'eau qui va et vient contre la coque */
      if (!bruit) { const sr = ctx.sampleRate, n = sr * 9; bruit = ctx.createBuffer(2, n, sr); for (let k = 0; k < 2; k++) { const c = bruit.getChannelData(k), r = alea(99 + k), m = Math.round(sr * 0.5); let a = 0; for (let i = 0; i < n; i++) { a += 0.09 * (r() * 2 - 1 - a); c[i] = a; } for (let i = 0; i < m; i++) { const w = i / m; c[n - m + i] = c[n - m + i] * Math.cos((w * Math.PI) / 2) + c[i] * Math.sin((w * Math.PI) / 2); } } }
      const s = N("BufferSource"), f = N("BiquadFilter"), g = muet(); s.buffer = bruit; s.loop = true; s.loopStart = 0.5; s.loopEnd = 9; f.type = "bandpass"; f.frequency.value = 480; f.Q.value = 0.6; s.connect(f); f.connect(g); g.connect(nat); s.start(t, 0.5); eau = { s, f, g, n: t };
    }
    function nature(jusque, t0) {
      if (!E.nature) return; if (!eau) eauOn(t0);
      while (eau.n < jusque) { const t = eau.n, d = 2.6 + rN() * 2.6, v = 0.032 + 0.03 * rN(); eau.g.gain.setTargetAtTime(v, t, 0.5); eau.f.frequency.setTargetAtTime(420 + 330 * rN(), t, 0.5); eau.g.gain.setTargetAtTime(0.02, t + d * 0.4, 0.9); eau.n = t + d; }
      for (const c of CRI) { if (c.n < t0) c.n = t0 + 1 + c.d; while (c.n < jusque) { const vague = Math.max(0, Math.sin(((c.n + c.d * 3) * 2 * Math.PI) / 34)), v = 0.0042 * vague; if (v > 0.0004) { const o = N("Oscillator"), g = muet(), p = N("StereoPanner"); o.frequency.value = c.f; p.pan.value = c.c; for (let i = 0; i < 3; i++) { const u = c.n + i * 0.042; g.gain.setValueAtTime(0, u); g.gain.linearRampToValueAtTime(v, u + 0.013); g.gain.linearRampToValueAtTime(0, u + 0.034); } o.connect(g); g.connect(p); p.connect(nat); p.connect(natE); o.start(c.n); o.stop(c.n + 0.2); o.onended = () => p.disconnect(); } c.n += c.p * (0.97 + 0.06 * rN()); } }
      if (!E.huard || E.huard < t0) E.huard = t0 + 38 + rN() * 25;
      if (E.huard < jusque) { /* un huard, de l'autre côté du lac, dans le ton de la musique */
        const t = E.huard, b = hz((op.ton ? op.ton() : 62) + 12), o = N("Oscillator"), g = muet(), l = N("Oscillator"), lg = N("Gain"), p = N("StereoPanner"); o.frequency.setValueAtTime(b * 0.749, t); o.frequency.setValueAtTime(b * 0.749, t + 0.35); o.frequency.exponentialRampToValueAtTime(b, t + 0.75); o.frequency.setValueAtTime(b, t + 1.9); o.frequency.exponentialRampToValueAtTime(b * 0.749, t + 2.7);
        l.frequency.value = 5; lg.gain.value = b * 0.006; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.011, t + 0.4); g.gain.linearRampToValueAtTime(0.016, t + 1.2); g.gain.linearRampToValueAtTime(0, t + 2.8); p.pan.value = rN() * 1.2 - 0.6; o.connect(g); g.connect(p); const q = N("Gain"); q.gain.value = 0.35; p.connect(q); q.connect(nat); p.connect(natE); for (const x of [o, l]) { x.start(t); x.stop(t + 2.9); } o.onended = () => p.disconnect(); E.huard = t + 75 + rN() * 55; }
    }
    /* ---------- les bruitages : de l'eau, et la guitare de la musique, toujours dans l'accord du moment ---------- */
    let F = null, ecume = null; const rF = alea(7), REPOS = [62, 64, 66, 69, 71, 74, 76, 78];
    const fxS = () => { if (!F) { const g = N("Gain"), e = N("Gain"), d = N("Gain"); g.connect(bus); e.connect(cv); d.connect(eIn); g.gain.value = 0.55; e.gain.value = 0.72; d.gain.value = 0.6; /* la force de tous les bruitages : le son direct, puis son écho */ F = { g, e, d, c: {}, src: new Set(), env: {} }; } return F; };
    /* les notes qui vont avec l'accord, du ré du milieu au sol aigu */
    function degres() { const a = op.accord && op.accord(); if (!a) return REPOS; const c = new Set(a.map((x) => x % 12)), L = []; for (let x = 60; x < 80; x++) c.has(x % 12) && L.push(x); return L.length > 3 ? L : REPOS; }
    /* une goutte : une bulle d'air qui chante en se refermant */
    function goutte(t, f, v, c, loin = 0.5) { const S = fxS(), o = N("Oscillator"), g = muet(), d = 0.05 + 28 / f; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.45, t + d * 1.8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setTargetAtTime(0, t + 0.024, d * 0.5); o.connect(g); g.connect(cote(c, S)); envoi(S, g, loin); o.start(t); o.stop(t + d * 4); suivre(S, o, g); }
    /* une gerbe : l'eau s'ouvre, retombe, puis quelques gouttes */
    function gerbe(t, v, d, c, f0 = 1100, nb = 4) {
      const S = fxS(), s = N("BufferSource"), f = N("BiquadFilter"), h = N("BiquadFilter"), g = muet(); ecume = ecume || brut(0.5, 2.5, 31); s.buffer = ecume; f.type = "bandpass"; f.Q.value = 0.7; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f0 * 0.42, t + d); h.type = "lowpass"; h.frequency.value = 1300; h.Q.value = -3;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 2.4, t + 0.11); g.gain.setTargetAtTime(0, t + 0.14, d * 0.34); s.connect(f); f.connect(h); h.connect(g); g.connect(cote(c, S)); envoi(S, g, 0.4); s.start(t, rF() * 0.6); s.stop(t + d * 2 + 0.1); suivre(S, s, g);
      for (let i = 0; i < nb; i++) goutte(t + 0.12 + rF() * d * 1.1, 480 + 620 * rF(), v * (0.1 + 0.12 * rF()), Math.max(-1, Math.min(1, c + rF() * 0.4 - 0.2)));
    }
    const corde = (t, y, v, c = 0, long = 1) => sons.guitare && pince("guitare", t, y, v, c, { f: 1700, g: 0.62, a: 0.03, r: 0.9 * long, e: 0.25 * long, z: 0.05, t: 0.9 * long }, fxS());
    const FX = {
      /* la ligne part : un souffle, presque rien */
      lance(t, c) { gerbe(t, 0.045, 0.42, c * 0.5, 1500, 0); },
      /* le flotteur se pose */
      flotteur(t, c) { goutte(t, 430, 0.085, c); goutte(t + 0.11, 610, 0.04, c); gerbe(t, 0.05, 0.3, c, 900, 0); },
      /* ça mord : le flotteur plonge deux fois, une corde grave répond */
      mord(t, c) { goutte(t, 300, 0.13, c); goutte(t + 0.17, 250, 0.11, c); gerbe(t + 0.02, 0.09, 0.45, c, 800, 2); const L = degres(); corde(t + 0.05, L[0] - 12, 0.34, c * 0.4); corde(t + 0.2, L[1], 0.26, c * 0.4); },
      /* le flotteur frémit : trois petites bulles */
      fremit(t, c) { [520, 600, 690].forEach((f, i) => goutte(t + i * 0.13, f, 0.05 - 0.008 * i, c)); },
      /* il tire : l'eau s'enroule et une corde grave s'étouffe */
      tire(t, c) { gerbe(t, 0.085, 0.7, c, 620, 1); const L = degres(); corde(t, L[0] - 12, 0.55, c * 0.3, 0.5); corde(t + 0.09, L[0] - 5 > 55 ? L[1] - 12 : L[0] - 12, 0.3, c * 0.3, 0.5); },
      /* bien relâché : deux notes qui montent */
      calme(t, c) { const L = degres(); corde(t, L[2], 0.34, c * 0.4); corde(t + 0.11, L[3], 0.34, c * 0.4); },
      /* il remonte d'un bon coup : une note de plus en plus haute dans l'accord */
      remonte(t, c, n) { const L = degres(), i = Math.min(L.length - 1, 1 + (n || 1)); corde(t, L[i], 0.5, c * 0.4); corde(t + 0.08, L[Math.max(0, i - 2)], 0.26, c * 0.4); gerbe(t, 0.055, 0.4, c, 900, 1); },
      /* une luciole s'en va, une luciole revient */
      part(t, c) { const L = degres(); corde(t, L[3], 0.24, c, 1.3); corde(t + 0.16, L[1], 0.2, c, 1.3); },
      revient(t, c) { const L = degres(); corde(t, L[1], 0.24, c, 1.3); corde(t + 0.14, L[3], 0.26, c, 1.3); corde(t + 0.28, L[L.length - 1], 0.24, c, 1.3); },
      /* il replonge */
      perdu(t, c) { gerbe(t, 0.1, 0.8, c, 700, 3); goutte(t + 0.05, 230, 0.12, c); const L = degres(); [L[3], L[2], L[0]].forEach((y, i) => corde(t + 0.18 + i * 0.24, y, 0.34 - 0.05 * i, c * 0.3, 1.2)); },
      /* il saute, il retombe */
      saute(t, c, v = 1) { gerbe(t, 0.075 * v, 0.4, c, 1300, 2); },
      retombe(t, c, v = 1) { gerbe(t, 0.11 * v, 0.65, c, 850, 4); goutte(t + 0.03, 260, 0.11 * v, c, 0.6); },
      /* pris ! il sort de l'eau et l'accord s'ouvre */
      pris(t, c, n) { gerbe(t, 0.12, 0.8, c, 1200, 5); const L = degres(), A = [L[0] - 12, L[0], L[1], L[2], L[3], L[Math.min(L.length - 1, 5)]]; n && A.push(L[L.length - 1]); A.forEach((y, i) => corde(t + 0.1 + i * (n ? 0.15 : 0.1), y, 0.35 - 0.015 * i, -0.3 + i * 0.12, 1.3)); if (n && sons.flute) J.flute(t + 1.1, L[L.length - 1], 0.3, 2.4, fxS()); },
      /* le lac s'éclaire : quelques cordes très légères, comme la lune qui traverse l'eau */
      clair(t) { const L = degres(); [L[1], L[2], L[3], L[L.length - 1]].forEach((y, i) => corde(t + i * 0.2, y, 0.24, -0.45 + i * 0.3, 1.4)); },
    };
    let dernier = {};
    function effet(nom, c = 0, n) { const t = ctx.currentTime; if (ctx.state === "running") { if (t - (dernier[nom] || -9) < 0.12) return; dernier[nom] = t; FX[nom](t + 0.01, Math.max(-0.8, Math.min(0.8, c)), n); } }
    function eteindre(d = 0.6) { const S = E.S, t = ctx.currentTime; E.S = null; E.file = []; if (S) { for (const x of [S.g, S.e, S.d]) x.gain.setTargetAtTime(0, t, d); S.src.forEach((s) => { try { s.stop(t + d * 6); } catch (e) {} }); setTimeout(() => { for (const x of [S.g, S.e, S.d]) x.disconnect(); }, d * 7000); } }
    function eauOff() { if (!eau) return; const t = ctx.currentTime, e = eau; eau = null; e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, 0.4); e.s.stop(t + 3); }
    function remplir(jusque) { while (E.nx < jusque) { const P = PIECES[E.id], T0 = E.nx, q = {}; for (const k of ["guitare", "piano", "rhodes", "basse", "nappe", "flute"]) q[k] = (t, ...a) => E.file.push({ t: T0 + Math.max(0, t), k, a }); q.accord = (t, L) => { E.acc.push([T0 + t, L]); E.acc.length > 14 && E.acc.shift(); }; E.nx += P.poser(E.n, E.tour, alea(E.n * 7919 + E.tour * 104729 + 5), q); if (++E.n >= P.suite.length) { /* la suivante prend le relais : on se pose, une longue nappe fait le pont */
        E.n = 0; let T1 = E.nx; if (E.id === "ete") { const V = EA.F; q.nappe(T1 - T0, 4, V.slice(1), 0.42); q.basse(T1 - T0, 3.8, V[0], 0.45); q.accord(T1 - T0, V); V.slice(1).forEach((y, j) => q.rhodes(T1 - T0 + j * 0.06, y, 0.36, 5, -0.3 + j * 0.15)); T1 += 4; }
        q.nappe(T1 - T0 - 0.5, 6, [57, 62], 0.55, 1); E.nx = T1 + 5; E.id = RELAIS[E.id]; E.id === "berge" && E.tour++; } } E.file.sort((a, b) => a.t - b.t); }
    function vider(jusque) { while (E.file.length && E.file[0].t < jusque) { const e = E.file.shift(); (!E.solo || E.solo === e.k) && J[e.k](Math.max(e.t, ctx.currentTime + 0.005), ...e.a); } }
    function tick() { clearTimeout(E.min); if (!E.on) return; const t = ctx.currentTime; if (!E.S || E.nx < t) { E.S && eteindre(0.1); E.file = []; seance(); E.nx = t + 0.25; } remplir(t + 2); vider(t + 1.3); E.min = setTimeout(tick, 200); }
    return {
      etat: E, PIECES, FX, effet,
      jouer(id, debut) { if (E.id !== id || debut) { eteindre(0.5); E.id = id; E.n = E.tour = 0; E.nx = 0; E.acc = []; } E.on = true; tick(); },
      arreter() { E.on = false; clearTimeout(E.min); eteindre(0.4); eauOff(); E.nx = 0; E.n = 0; },
      /* la nuit autour, sans musique : pour la sortie des effets */
      nature(v) { clearInterval(E.seul); E.seul = 0; E.nature = v; if (v) { const f = () => ctx.state === "running" && nature(ctx.currentTime + 1.3, ctx.currentTime); f(); E.seul = setInterval(f, 300); } else eauOff(); },
      accord() { const t = ctx.currentTime, a = E.on && E.acc.filter((x) => x[0] <= t + 0.05).pop(); return a ? a[1] : null; },
      ton: () => (PIECES[E.id] || berge).ton,
      /* écran quitté : plus aucun calcul */
      debrancher() { this.arreter(); this.nature(false); setTimeout(() => { out.disconnect(); cv.disconnect(); ech.disconnect(); re.disconnect(); rives.forEach((r) => r.forEach((x) => x.disconnect())); }, 2600); },
      profondeur(p, d) { voile.frequency.setTargetAtTime(p ? 5200 : 9000, ctx.currentTime, d / 3); wet.gain.setTargetAtTime(p ? 0.5 : 0.62, ctx.currentTime, d / 3); },
    };
  }
  return { creer, PIECES, SONS };
})();

/* La musique du Lac, comme celle de la Mer de nuages (mnMu) : theme.js l'allume, preferences.js règle sa force. */
/* Le lecteur d'un monde de la Pêche qui a sa musique à lui (Lac ici, Cerisiers dans son-cerisiers.js).
   o : moteur (NUITLAC, RIVSON) · monde (numéro) · premier (premier morceau) · rive (écho des bruitages) · pret (réglage à la création, facultatif) */
const pecheMu = (o) => ({
  on: !1,
  ko: 0,
  T: 0,
  L: null, // la musique (AM)
  X: null, // la nuit et les bruitages (AC)
  S: {}, // les vraies notes, partagées
  P: null,
  R: 0,
  /* vrai si la Pêche ouverte est le Lac (et si ses sons se lisent) */
  veut() {
    try {
      return this.ko < 2 && "peche" === cur && o.monde === peWd() && !peXm();
    } catch (e) {
      return !1;
    }
  },
  /* un fichier : pris une seule fois dans l'app (FAP) ; sur le web il est gardé pour jouer hors ligne (sw.js ne garde pas les sons) */
  async octets(f) {
    const u = "musiques/matchalot/" + f + ".ogg",
      natif = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
    let c = null,
      r = null;
    if (!natif && window.caches)
      try {
        c = await caches.open("lac-sons-1");
        r = await c.match(u);
      } catch (e) {}
    if (!r) {
      r = await FAP.prend(u);
      if (!r.ok) throw Error(u);
      if (c)
        try {
          await c.put(u, r.clone());
        } catch (e) {}
    }
    return r.arrayBuffer();
  },
  charger() {
    clearTimeout(this.libre);
    return (
      this.P ||
      (this.P = Promise.all(
        o.moteur.SONS.map(async (f) => {
          const b = await this.octets(f);
          this.S[f] = await new Promise((ok, non) => {
            const q = AM.decodeAudioData(b, ok, non);
            q && q.catch && q.catch(() => {});
          });
        }),
      ).catch((e) => {
        this.P = null;
        throw e;
      }))
    );
  },
  set(e) {
    if ((e = !!e) === this.on) return;
    this.on = e;
    clearTimeout(this.T);
    e ? this.jouer() : this.taire();
    typeof AM !== "undefined" && AM && typeof music !== "undefined" && music && apply();
  },
  async jouer() {
    if (typeof AM === "undefined" || !AM || !mgm) return void (this.T = setTimeout(() => this.on && this.jouer(), 600));
    if (!prefs().music) return;
    try {
      await this.charger();
    } catch (e) {
      this.ko++;
      /* sans réseau : nouvel essai plus tard ; en attendant, la musique d'avant */
      setTimeout(() => (this.ko = 0), 6e4);
      if (!this.on) return;
      if (this.ko < 2) return void (this.T = setTimeout(() => this.on && this.jouer(), 1500));
      this.set(!1);
      return void ("peche" === cur && kzMus(!0));
    }
    if (!this.on || !prefs().music || document.hidden) return;
    if (!this.L) {
      const g = (this.out = AM.createGain());
      g.gain.value = 0;
      g.connect(mgm);
      this.L = o.moteur.creer(AM, g, this.S, {});
      o.pret && o.pret(this.L);
    }
    this.L.etat.on || this.L.jouer(this.L.etat.id || o.premier);
    this.vol(!0);
  },
  taire() {
    const L = this.L,
      s = this.out;
    this.L = this.out = null;
    L && (L.debrancher(), setTimeout(() => s.disconnect(), 3400));
    clearTimeout(this.libre);
    this.libre = setTimeout(() => this.on || this.X || ((this.S = {}), (this.P = null)), 18e4);
  },
  /* même force que la musique de la Mer de nuages (mesurée) */
  vol(e) {
    if (e && this.on && !(this.L && this.L.etat.on) && this.ko < 2) this.jouer();
    if (!e && this.L && this.L.etat.on) this.L.arreter();
    this.out && this.out.gain.setTargetAtTime(e && this.on && !document.hidden ? NVLAC : 0, AM.currentTime, 0.4);
    this.nuit();
  },
  /* ---------- la nuit et les bruitages : tant que l'écran du monde est ouvert (monde-lac.js, monde-cerisiers.js) ---------- */
  ouvert: !1,
  ouvrir() {
    this.ouvert = !0;
    this.nuit();
  },
  fermer() {
    this.ouvert = !1;
    const X = this.X,
      s = this.xo;
    this.X = this.xo = null;
    X && (X.debrancher(), setTimeout(() => s.disconnect(), 3400));
  },
  nuit() {
    if (!this.ouvert || typeof AC === "undefined" || !AC || !mg) return;
    const joue = prefs().sfx && !document.hidden;
    if (joue && !this.X) {
      this.xo = AC.createGain();
      this.xo.gain.value = NVLAC;
      this.xo.connect(mg);
      this.X = o.moteur.creer(AC, this.xo, this.S, { rive: o.rive, accord: () => this.L && this.L.accord(), ton: () => (this.L && this.L.ton ? this.L.ton() : 62) });
      this.charger().catch(() => {}); // sans les vraies cordes, il reste l'eau
    }
    this.X && !!this.X.etat.nature !== !!joue && this.X.nature(!!joue);
  },
  /* un bruitage : son nom, sa place (-1 à gauche, 1 à droite), sa force ou son rang */
  fx(nom, cote, n) {
    this.X || this.nuit();
    this.X && prefs().sfx && this.X.effet(nom, cote, n);
  },
  /* le lac s'éclaire : la musique s'ouvre un peu, puis revient à la nuit */
  clair(s) {
    const L = this.L;
    if (!L || !L.profondeur) return;
    clearTimeout(this.R);
    L.profondeur(0, 2);
    this.R = setTimeout(() => L.profondeur(1, 5), 1e3 * s);
  },
});
const NVLAC = 0.74;
var lcMu = pecheMu({ moteur: NUITLAC, monde: 1, premier: "berge", rive: 0.4, pret: (L) => L.profondeur(1, 0.01) });
function lcMus(e) {
  lcMu.set(e);
}
document.addEventListener("visibilitychange", () => (lcMu.L || lcMu.X) && lcMu.vol(prefs().music));
