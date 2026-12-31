/* Pêche, monde Cerisiers : tout le son, calculé par le code (déc. 2026).
   - Deux musiques japonaises douces en alternance, écrites note par note, jamais deux fois pareilles (choisies le 31 déc.) :
     « Au fil de l'eau » (koto, tambour et bois au loin) et « Flûte de bambou » (shakuhachi, shō, cloche).
   - La rivière autour : un filet d'eau, un bambou qui bascule au loin, parfois un oiseau. TRÈS bas (« un peu trop fort », au Lac).
   - Les bruitages : eau, bambou, pétales et koto, toujours dans l'accord du moment.
   Musique sur AM (réglage Musique), rivière et bruitages sur AC (réglage Effets), comme son-lac.js. Rien ne claque : chaque volume part de zéro,
   les musiques sont posées 2 s d'avance, l'écho n'est calculé note à note que sur 1,25 s.
   Vraies notes : cordes et kalimba de Matchalot, déjà dans l'app ; koto.ogg et shaku.ogg ajoutés (≈ 200 Ko), tirés de VCSL (CC0) : le đàn tranh,
   cousin du koto, et une flûte à bec ténor à qui le code donne le souffle, le glissé et le tremblé du shakuhachi. Shō, cloches, tambour et bois : le code. */
const RIVSON = (() => {
  "use strict";
  const hz = (m) => 440 * 2 ** ((m - 69) / 12), alea = (g) => () => ((g = (g * 1664525 + 1013904223) >>> 0), g / 4294967296), borne = (x, a, b) => (x < a ? a : x > b ? b : x);

  /* phrases de 4 mesures de 8 croches : [mesure, croche, note, durée] ; accords : la basse, puis du grave à l'aigu.
     Les gestes du koto (sur les cordes de la gamme) : sararin = l'ongle qui glisse sur les cordes ;
     goutte = une note répétée de plus en plus vite, puis qui s'éteint, comme la pluie d'un arbre. */
  const gestes = (P, r, G) => ({
    sararin(t, haut, n, v, sens = -1) { const i = G.indexOf(haut); for (let k = 0; k < n; k++) { const y = G[i + sens * k]; if (!y) break; P.koto(t, y, v * (1 - 0.045 * k), 0.35 - 0.06 * k, 1); t += 0.075 + 0.011 * k + 0.0016 * k * k + r() * 0.008; } return t; },
    goutte(t, y, v, c = 0.2) { let d = 0.62, u = t; for (let k = 0; k < 13; k++) { P.koto(u, y, v * (k < 7 ? 0.55 + 0.065 * k : 1 - 0.13 * (k - 6)), c); u += d; d = Math.max(0.1, d * 0.8); } },
  });
  /* ---------- 1. « Au fil de l'eau » : le courant en petites vagues de koto, une fête de printemps au loin. Ré, mi, sol, la, si ---------- */
  const GE = [50, 52, 55, 57, 59, 62, 64, 67, 69, 71, 74, 76, 79, 81, 83, 86],
    EA = { D: [38, 57, 62, 64, 69], G: [43, 55, 62, 67, 71], A: [45, 57, 62, 64, 69], E: [40, 55, 59, 64, 67] },
    E1 = [[0, 0, 74, 2], [0, 2, 76, 1], [0, 3, 79, 3], [0, 6, 76, 2], [1, 0, 74, 1], [1, 1, 71, 1], [1, 2, 69, 6], [2, 1, 71, 1], [2, 2, 74, 2], [2, 4, 76, 3], [2, 7, 74, 1], [3, 0, 71, 1], [3, 1, 69, 1], [3, 2, 74, 6]],
    E2 = [[0, 0, 81, 3], [0, 3, 79, 1], [0, 4, 76, 4], [1, 0, 79, 1], [1, 1, 76, 1], [1, 2, 74, 2], [1, 4, 71, 4], [2, 0, 69, 2], [2, 2, 71, 1], [2, 3, 74, 1], [2, 4, 76, 2], [2, 6, 74, 2], [3, 0, 71, 2], [3, 2, 69, 6]],
    E3 = [[0, 1, 76, 1], [0, 2, 79, 1], [0, 3, 81, 5], [1, 0, 83, 1], [1, 1, 81, 1], [1, 2, 79, 2], [1, 4, 76, 4], [2, 0, 79, 1], [2, 1, 76, 1], [2, 2, 74, 2], [2, 4, 71, 2], [2, 6, 69, 2], [3, 0, 71, 1], [3, 1, 74, 7]],
    E4 = [[0, 0, 69, 4], [0, 4, 71, 1], [0, 5, 74, 3], [1, 0, 76, 3], [1, 3, 74, 1], [1, 4, 71, 4], [2, 0, 69, 2], [2, 2, 67, 1], [2, 3, 69, 1], [2, 4, 71, 4], [3, 0, 69, 7]],
    courant = { suite: [["DGDG"], ["GDED", E1, "k"], ["AGDA", E2, "k"], ["DEGD", E4, "s"], ["EAGD", E3, "k"], ["GDED", E1, "s"], ["DGDA"], ["EAGD", E3, "k"], ["AGDA", E2, "s"], ["GDED", E1, "k"], ["DEGD", E4, "s"]],
      poser(n, tour, r, P) {
        const [ac, chant, qui] = this.suite[n], c = 0.43, g = gestes(P, r, GE); let t = 0;
        [...ac].forEach((k, m) => {
          const V = EA[k], fin = m === 3, x = []; let u = t; for (let i = 0; i < 8; i++) { x.push(u); u += c * (fin ? 1 + 0.025 * i : 1); }
          const X = (i) => x[i] + r() * 0.012;
          P.accord(t, V); P.nappe(t, u - t, [V[1], V[2], V[4]], 0.3); P.basse(t, u - t, V[0], 0.14); P.koto(X(0), V[0], 0.46, -0.1);
          /* les petites vagues : elles montent et redescendent */
          const o = (m + n) & 1 ? [0, 1, 2, 3, 4, 3, 2, 3] : [0, 2, 3, 4, 3, 2, 1, 2], f = chant ? 0.2 : 0.27;
          for (let i = 1; i < (fin ? 6 : 8); i++) P.koto(X(i), V[o[i]] + (o[i] === 4 && !chant ? 12 : 0), f * (i === 4 ? 1.35 : 0.85 + 0.25 * r()), -0.4 + 0.09 * i);
          /* la fête au loin : un tambour très doux, un bois */
          if (n) { m % 2 === 0 && P.taiko(t, 0.55); P.bois(x[m % 2 ? 6 : 4], 0.5, 0.4); m === 3 && P.bois(x[7], 0.32, 0.4); }
          if (!chant) { m % 2 === 0 ? P.kalimba(X(3), 86, 0.16, 0.4) : P.kalimba(X(6), 81, 0.15, -0.3); fin && g.sararin(x[4], n ? 83 : 62, 8, 0.3, n ? -1 : 1); }
          (chant || []).forEach(([a, i, y, d]) => a === m && (qui === "s" ? P.shaku(x[i], y, 0.46, d * c * 1.03, 1, i ? 0 : 1) : (P.koto(X(i), y, 0.58 + 0.06 * r(), 0.16, 1, d * c), d > 4 && P.koto(x[i] + c * 3, y, 0.22, 0.3, 1))));
          if (fin && (n + tour) % 3 === 1) P.furin(x[5], 0.8);
          t = u;
        });
        return t;
      } };

  /* ---------- 2. « Flûte de bambou » : un shakuhachi seul au crépuscule, un orgue à bouche très loin, une cloche de temple. Ré, mi bémol, sol, la, do ---------- */
  const GF = [50, 51, 55, 57, 60, 62, 63, 67, 69, 72, 74, 75, 79, 81, 84],
    FA = { D: [38, 57, 62, 67, 69], G: [43, 55, 62, 67, 74], A: [45, 57, 60, 67, 69], C: [48, 55, 60, 67, 72] }, SHO = { D: [69, 74, 81], G: [67, 74, 79], A: [69, 72, 79], C: [67, 72, 79] },
    F1 = [[0, 1, 69, 5], [0, 6, 67, 1], [0, 7, 69, 1], [1, 0, 69, 6], [2, 1, 72, 2], [2, 3, 74, 5], [3, 0, 72, 1], [3, 1, 69, 6]],
    F2 = [[0, 0, 74, 6], [0, 6, 75, 1], [0, 7, 74, 1], [1, 0, 74, 6], [2, 1, 72, 1], [2, 2, 69, 3], [2, 5, 67, 3], [3, 1, 63, 1], [3, 2, 62, 5]],
    F3 = [[0, 1, 79, 2], [0, 3, 81, 5], [1, 0, 79, 2], [1, 2, 75, 1], [1, 3, 74, 5], [2, 2, 72, 2], [2, 4, 69, 4], [3, 1, 67, 1], [3, 2, 69, 5]],
    souffle = { suite: [["DGDD"], ["DACD", F1], ["DACD"], ["GDAD", F2], ["GDCD"], ["GGAD", F3], ["DCAD"], ["DACD", F1], ["GDAD", F2]],
      poser(n, tour, r, P) {
        const [ac, chant] = this.suite[n], c = 0.66, g = gestes(P, r, GF); let t = 0;
        [...ac].forEach((k, m) => {
          const V = FA[k], fin = m === 3, x = []; let u = t; for (let i = 0; i < 8; i++) { x.push(u); u += c * (fin ? 1 + 0.04 * i : 1); }
          const X = (i) => x[i] + r() * 0.025;
          P.accord(t, V); P.sho(t, u - t, SHO[k], chant ? 0.75 : 1); P.nappe(t, u - t, [V[1], V[2]], 0.24); P.basse(t, u - t, V[0], 0.15);
          if (m === 0) P.orin(t, 62, chant ? 0.7 : 1);
          P.koto(X(0), V[0], 0.42, -0.15); fin || P.koto(X(4), V[2], 0.26, -0.28);
          if (!chant) {
            if (m === 0) { P.koto(X(2), 67, 0.42, 0.12, 1, 1.6); P.koto(X(5), 69, 0.46, 0.12, 1, 2); }
            else if (m === 1) { P.koto(X(1), 74, 0.42, 0.12, 1, 1); P.koto(X(3), 72, 0.38, 0.12, 1, 2.4); P.bois(x[6], 0.4, -0.4); }
            else if (m === 2) (n + tour) & 1 ? g.goutte(x[1], 69, 0.36) : (P.koto(X(2), 63, 0.4, 0.1, 1, 0.8), P.koto(X(3), 62, 0.4, 0.1, 1, 2.6));
            else { P.koto(X(2), 57, 0.32, 0); P.koto(X(3), 62, 0.32, 0.1, 1, 2); }
          } else if (fin) P.koto(X(5), V[4], 0.24, 0.3);
          (chant || []).forEach(([a, i, y, d]) => a === m && P.shaku(x[i], y, 0.62, d * c * 1.04, 1, i < 2 || d > 4 ? 1 : 0));
          t = u;
        });
        return t;
      } };

  /* où est chaque note dans les fichiers : [hauteur (midi), début, durée] */
  const T = { koto: [[47.01, 0.03, 2.6], [56.04, 2.71, 2.6], [58.94, 5.39, 2.6], [63.03, 8.07, 2.1], [68.01, 10.25, 2.1], [71.02, 12.43, 2.1], [75.05, 14.61, 1.5], [78.02, 16.19, 1.5]], shaku: [[63.97, 0.03, 3.0], [68.06, 3.11, 3.0], [74.03, 6.19, 3.0], [78.03, 9.27, 3.0], [80.0, 12.35, 3.0]], kalimba: [[58.92, 0.03, 1.7], [62.92, 1.81, 1.7], [68.43, 3.59, 1.7], [71.18, 5.37, 1.7], [75.27, 7.15, 1.7], [78.36, 8.93, 1.7], [80.63, 10.71, 1.7]], violoncelles: [[35.99, 0.09, 3], [42.96, 3.29, 3], [47.01, 6.49, 3], [52.99, 9.69, 3], [57.02, 12.89, 3], [60.03, 16.09, 3], [64.05, 19.29, 3], [67.02, 22.49, 3], [71, 25.69, 3]], violons: [[59, 0.09, 3], [61.97, 3.29, 3], [65.99, 6.49, 3], [68.96, 9.69, 3], [72.03, 12.89, 3], [76.03, 16.09, 3], [78.99, 19.29, 3]] };
  const PIECES = { courant, souffle }, RELAIS = { courant: "souffle", souffle: "courant" }, SONS = Object.keys(T), LISSE = new WeakSet();

  /* l'écho de la vallée (le même calcul léger qu'au Lac) */
  function vallee(ctx) {
    const sr = ctx.sampleRate, D = 1.25, n = Math.round(sr * D), b = ctx.createBuffer(2, n, sr); let e = 0;
    for (let k = 0; k < 2; k++) { const c = b.getChannelData(k), r = alea(41 + k * 977); let a = 0, q = 0, h = 0; for (let i = 0; i < n; i++) { const t = i / sr; if (!(i & 63)) h = 1 - Math.exp((-2 * Math.PI * (1000 + 2900 * Math.exp(-t * 1.6))) / sr); a += h * (r() * 2 - 1 - a); q += h * (a - q); const f = Math.max(0, (t - 0.55) / (D - 0.55)); c[i] = t < 0.03 ? 0 : q * Math.min(1, (t - 0.03) / 0.12) * 10 ** (-0.7 * t) * Math.cos((Math.min(1, f) * Math.PI) / 2) ** 2; e += c[i] * c[i]; } }
    const g = 1 / Math.sqrt(e / 2); for (let k = 0; k < 2; k++) { const c = b.getChannelData(k); for (let i = 0; i < n; i++) c[i] *= g; } return b;
  }

  /* op.rive : ce que l'écho garde d'une rive à l'autre ; op.accord : l'accord du moment, donné par la musique */
  function creer(ctx, sortie, sons, op = {}) {
    const N = (t) => { const x = ctx["create" + t](); t === "BiquadFilter" && (x.frequency.automationRate = "k-rate"); return x; };
    const passe = (type, f, q = -3) => { const x = N("BiquadFilter"); x.type = type; x.frequency.value = f; x.Q.value = q; return x; }, gain = (v) => { const g = N("Gain"); g.gain.value = v; return g; }, muet = () => gain(0);
    const out = gain(1), voile = passe("lowpass", 5600), bus = gain(1), cv = N("Convolver"), wet = gain(0.46), nat = gain(0.62), natE = gain(0.62), ech = N("Delay"), re = gain(0.3), ef = passe("lowpass", 1600), eIn = gain(1), rives = [];
    cv.normalize = false; cv.buffer = vallee(ctx); bus.connect(voile); cv.connect(wet);
    { const sp = ctx.createChannelSplitter(2), me = ctx.createChannelMerger(2); cv.connect(sp); [0.61, 0.73].forEach((t, k) => { const d = ctx.createDelay(1), f = passe("lowpass", 1600), g = gain(op.rive || 0.43); d.delayTime.value = t; sp.connect(d, k); d.connect(f); f.connect(g); g.connect(me, 0, 1 - k); rives.push([d, f, g]); }); rives[0][2].connect(rives[1][0]); rives[1][2].connect(rives[0][0]); me.connect(wet); }
    wet.connect(voile); const hp = passe("highpass", 42); voile.connect(hp); hp.connect(out); nat.connect(out); natE.connect(cv); out.connect(sortie);
    ech.delayTime.value = 0.79; eIn.connect(ech); ech.connect(ef); ef.connect(re); re.connect(ech); ef.connect(cv); { const s = gain(0.45); ef.connect(s); s.connect(bus); }
    const E = { id: null, on: false, nature: false, n: 0, tour: 0, nx: 0, file: [], S: null, min: 0, acc: [] };
    const cote = (c, S) => { const k = Math.round(c * 8); if (!S.c[k]) { const p = N("StereoPanner"); p.pan.value = k / 8; p.connect(S.g); S.c[k] = p; } return S.c[k]; };
    const places = (a = 1, b = 1, c = 1) => { const S = { g: gain(a), e: gain(b), d: gain(c), c: {}, src: new Set(), env: {} }; S.g.connect(bus); S.e.connect(cv); S.d.connect(eIn); return S; };
    const envoi = (S, x, q, vers = "e") => { const k = vers + q; if (!S.env[k]) { S.env[k] = gain(q); S.env[k].connect(S[vers]); } x.connect(S.env[k]); };
    const suivre = (S, s, g) => { S.src.add(s); s.onended = () => { S.src.delete(s); g && g.disconnect(); }; };
    const proche = (ins, y) => T[ins].reduce((a, b) => (Math.abs(b[0] - y) < Math.abs(a[0] - y) ? b : a));
    function lisser(ins) { const b = sons[ins]; if (LISSE.has(b)) return; LISSE.add(b); const sr = b.sampleRate, x = b.getChannelData(0), n = Math.round(0.25 * sr); T[ins].forEach((q) => { const a = Math.round((q[1] + 0.3) * sr), z = Math.round((q[1] + q[2]) * sr); if (z > x.length) return; for (let i = 0; i < n; i++) { const w = (i + 1) / n; x[z - n + i] = x[z - n + i] * Math.cos((w * Math.PI) / 2) + x[a - n + i] * Math.sin((w * Math.PI) / 2); } }); }

    /* une vraie corde ou une vraie lame, l'attaque arrondie. o.plie : la corde du koto, tirée puis relâchée ; o.yuri : elle tremble doucement ensuite */
    function pince(ins, t, y, v, c, o, S = E.S) {
      const q = proche(ins, y), s = N("BufferSource"), f = passe("lowpass", o.f), g = muet(), ta = hz(y) / hz(q[0]), d = q[2] / ta, p = s.playbackRate;
      s.buffer = sons[ins]; f.frequency.setValueAtTime(o.f * (0.6 + 0.6 * v), t); f.frequency.setTargetAtTime(o.f * 0.4, t + 0.05, 0.6);
      if (o.plie) { p.setValueAtTime(ta * o.plie, t); p.linearRampToValueAtTime(ta, t + 0.09); } else p.value = ta;
      if (o.yuri) for (let i = 1; i < 9; i++) p.linearRampToValueAtTime(ta * (1 + (i & 1 ? 1 : -1) * 0.0032 * Math.min(1, i / 4) * (i > 6 ? 0.5 : 1)), t + 0.32 + i * 0.1);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * o.g, t + o.a); g.gain.setTargetAtTime(0, t + d * (o.d || 0.5), d * 0.14); g.gain.setTargetAtTime(0, t + d - 0.06, 0.01);
      s.connect(f); f.connect(g); g.connect(cote(c, S)); envoi(S, g, o.r); o.e && envoi(S, g, o.e, "d"); s.start(t, q[1], q[2]); suivre(S, s, g);
    }
    /* le shakuhachi : une flûte tenue, son souffle dans le bambou, une note qui arrive par en dessous (meri) et tremble de plus en plus (yuri).
       neuve : 1 = une nouvelle respiration ; 0 = la note glisse depuis la précédente */
    let der = 0, derT = -9;
    function shaku(t, y, v, d, chant, neuve, S = E.S) {
      const q = proche("shaku", y), s = N("BufferSource"), f = passe("lowpass", 2500), g = muet(), ta = hz(y) / hz(q[0]), D = Math.max(0.3, d), p = s.playbackRate, lie = !neuve && Math.abs(der - y) < 6 && t - derT < 0.12; lisser("shaku");
      s.buffer = sons.shaku; s.loop = true; s.loopStart = q[1] + 0.3; s.loopEnd = q[1] + q[2];
      p.setValueAtTime(ta * (lie ? 1 + (hz(der) / hz(y) - 1) * 0.6 : neuve ? 0.955 : 0.98), t); p.linearRampToValueAtTime(ta, t + (lie ? 0.1 : 0.2));
      if (D > 1.1) for (let i = 1; 0.55 + i * 0.1 < D; i++) p.linearRampToValueAtTime(ta * (1 + (i & 1 ? 1 : -1) * 0.0062 * Math.min(1, i / 9)), t + 0.55 + i * 0.1);
      const a = lie ? 0.07 : neuve ? 0.16 : 0.1, n = v * 0.19; der = y; derT = t + D;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(n * 0.8, t + a); if (D > 1.4) { g.gain.linearRampToValueAtTime(n * 0.66, t + a + 0.3); g.gain.linearRampToValueAtTime(n, t + D * 0.55); } g.gain.linearRampToValueAtTime(n * 0.6, t + Math.max(a + 0.02, D - 0.03)); g.gain.setTargetAtTime(0, t + D, D > 1.4 ? 0.13 : 0.05);
      s.connect(f); f.connect(g); g.connect(cote(0.1, S)); envoi(S, g, 0.95); envoi(S, g, 0.16, "d"); s.start(t, q[1] + (lie ? 0.25 : 0)); s.stop(t + D + 1); suivre(S, s, g);
      /* le souffle : autour de la note, plus fort au début d'une respiration */
      air = air || brut(0.8, 4, 57); const b = N("BufferSource"), h = passe("bandpass", hz(y) * 2, 1.6), k = muet(), w = v * (neuve ? 0.03 : 0.012); b.buffer = air; b.loop = true; b.loopStart = 0.5; b.loopEnd = 4; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(w, t + 0.06); k.gain.setTargetAtTime(v * 0.0065, t + 0.09, 0.12); k.gain.setTargetAtTime(0, t + D, 0.08); b.connect(h); h.connect(k); k.connect(cote(0.1, S)); envoi(S, k, 0.5); b.start(t, 0.5 + ((t * 0.73) % 3)); b.stop(t + D + 0.8); suivre(S, b, k);
    }
    /* une cloche : quelques partiels qui battent lentement. L = [rapport, force, durée] */
    function cloche(t, f, v, c, L, a, loin, S) { const g = gain(1), O = []; for (const [k, w, d] of L) for (const e of [-1, 1]) { const o = N("Oscillator"), h = muet(); o.frequency.value = f * k + e * 0.22 * k; h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(v * w * 0.5, t + a); h.gain.setTargetAtTime(0, t + a + 0.01, d); o.connect(h); h.connect(g); o.start(t); o.stop(t + d * 7); O.push([o, d]); } g.connect(cote(c, S)); envoi(S, g, loin); O.sort((x, y) => x[1] - y[1]).forEach(([o], i) => suivre(S, o, i === O.length - 1 ? g : null)); }
    let anche = null; const roseau = () => anche || (anche = ctx.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, 0.5, 0.42, 0.2, 0.16, 0.08, 0.05])));
    const J = {
      koto: (t, y, v, c, chant, d = 0) => pince("koto", t, y, v, c, { f: chant ? 5200 : 4000, g: 0.62, a: 0.005, r: chant ? 0.46 : 0.34, e: chant ? 0.14 : 0, d: 0.55, plie: chant && d > 1.5 ? 0.982 : 0, yuri: chant && d > 1.5 }),
      kalimba: (t, y, v, c) => pince("kalimba", t, y, v, c, { f: 3000, g: 0.62, a: 0.01, r: 0.9 }),
      shaku,
      /* l'orgue à bouche (shō) : un accord d'anches, haut et très doux, qui enfle et se retire */
      sho(t, d, L, v) { const S = E.S, f = passe("lowpass", 1900), g = muet(), fin = t + d; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.0075, t + d * 0.45); g.gain.linearRampToValueAtTime(v * 0.0045, fin); g.gain.setTargetAtTime(0, fin, 0.7); f.connect(g); g.connect(cote(-0.2, S)); envoi(S, g, 1.3); let k = L.length * 2; L.forEach((y) => [-3, 4].forEach((e) => { const o = N("Oscillator"); o.setPeriodicWave(roseau()); o.frequency.value = hz(y); o.detune.value = e; o.connect(f); o.start(t); o.stop(fin + 4.5); S.src.add(o); o.onended = () => { S.src.delete(o); --k || g.disconnect(); }; })); },
      /* la petite cloche du temple, et la clochette de verre dans le vent */
      orin: (t, y, v) => cloche(t, hz(y), v * 0.03, -0.25, [[1, 1, 2.2], [2.76, 0.34, 1.1], [5.2, 0.1, 0.4]], 0.012, 1.1, E.S),
      furin: (t, v) => [[0, 2794, 1], [0.21, 3136, 0.6], [0.55, 2794, 0.45]].forEach(([d, f, k]) => cloche(t + d, f, v * k * 0.02, 0.55, [[1, 1, 0.5], [2.4, 0.15, 0.15]], 0.006, 1.2, E.S)),
      /* un tambour très loin, un bois creux */
      taiko(t, v) { const S = E.S, o = N("Oscillator"), g = muet(); o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(61, t + 0.13); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.11, t + 0.014); g.gain.setTargetAtTime(0, t + 0.02, 0.17); o.connect(g); g.connect(cote(0, S)); envoi(S, g, 0.35); o.start(t); o.stop(t + 1.5); suivre(S, o, g); },
      bois: (t, v, c) => bambou(t, v * 0.06, c, E.S, 587, 1),
      basse(t, d, y, v) { const S = E.S, o = N("Oscillator"), q = N("Oscillator"), qg = gain(0.3), g = muet(); o.frequency.value = hz(y); q.frequency.value = hz(y) * 2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.16, t + 0.16); g.gain.setTargetAtTime(v * 0.07, t + 0.22, Math.max(0.8, d * 0.35)); g.gain.setTargetAtTime(0, t + d - 0.1, 0.24); o.connect(g); q.connect(qg); qg.connect(g); g.connect(cote(0, S)); envoi(S, g, 0.12); for (const w of [o, q]) { w.start(t); w.stop(t + d + 2); } suivre(S, o, g); suivre(S, q); },
      /* nappe : de vraies cordes très douces, deux ondes désaccordées dessous, derrière un filtre qui respire */
      nappe(t, d, L, v, lent) {
        const S = E.S, f = passe("lowpass", 420, -2), g = muet(), a = lent ? 3.4 : 1.5, r = lent ? 1.8 : 0.85, fin = t + d; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(lent ? 1000 : 820, t + d * 0.55); f.frequency.linearRampToValueAtTime(420, fin + a);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, Math.max(t + a, fin), r); f.connect(g); g.connect(S.g); envoi(S, g, lent ? 0.9 : 0.6); const G = N("StereoPanner"), D = N("StereoPanner"); G.pan.value = -0.6; D.pan.value = 0.6; G.connect(f); D.connect(f); let reste = L.length * 2;
        const fini = (s) => { S.src.add(s); s.onended = () => { S.src.delete(s); --reste || g.disconnect(); }; };
        L.forEach((y, j) => {
          const w = N("Oscillator"), h = gain(0.036); w.type = "triangle"; w.frequency.value = hz(y); w.detune.value = j & 1 ? 5 : -5; w.connect(h); h.connect(j & 1 ? G : D); w.start(t); w.stop(fin + r * 6); fini(w);
          const ins = y > 60 ? "violons" : "violoncelles", q = proche(ins, y), s = N("BufferSource"), k = gain(0.09); lisser(ins); s.buffer = sons[ins]; s.loop = true; s.loopStart = q[1] + 0.3; s.loopEnd = q[1] + q[2]; s.playbackRate.value = hz(y) / hz(q[0]); s.connect(k); k.connect(j & 1 ? D : G); s.start(t, q[1] + 0.4 + ((y * 0.37 + j * 0.61) % 1) * 1.8); s.stop(fin + r * 6); fini(s);
        });
      },
    };

    /* ---------- la rivière autour ---------- */
    let eau = null, bruit = null, ecume = null, air = null; const rN = alea(4021);
    const brut = (pas, n0, g0, ch = 1) => { const sr = ctx.sampleRate, n = Math.round(sr * n0), m = Math.round(sr * 0.5), b = ctx.createBuffer(ch, n, sr); for (let k = 0; k < ch; k++) { const c = b.getChannelData(k), r = alea(g0 + k); let a = 0; for (let i = 0; i < n; i++) { a += pas * (r() * 2 - 1 - a); c[i] = a; } for (let i = 0; i < m; i++) { const w = ((i / m) * Math.PI) / 2; c[n - m + i] = c[n - m + i] * Math.cos(w) + c[i] * Math.sin(w); } } return b; };
    /* le bambou qui bascule : un petit « toc » creux et rond */
    function bambou(t, v, c, S, f = 392, loin = 0.8) { [[1, 1, 0.075], [2.62, 0.3, 0.035]].forEach(([k, a, d]) => { const o = N("Oscillator"), g = muet(); o.frequency.setValueAtTime(f * k * 1.06, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.007); g.gain.setTargetAtTime(0, t + 0.009, d); o.connect(g); g.connect(S ? cote(c, S) : nat); S ? envoi(S, g, loin) : g.connect(natE); o.start(t); o.stop(t + d * 9 + 0.02); S ? suivre(S, o, g) : (o.onended = () => g.disconnect()); }); }
    function goutteloin(t) { const f = 500 + 520 * rN(), o = N("Oscillator"), g = muet(), v = 0.0035 + 0.004 * rN(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.14); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.018); g.gain.setTargetAtTime(0, t + 0.022, 0.035); o.connect(g); g.connect(nat); g.connect(natE); o.start(t); o.stop(t + 0.3); o.onended = () => g.disconnect(); }
    /* un petit oiseau des cerisiers : une longue note tenue, puis trois notes vives. Très loin */
    function oiseau(t) { const o = N("Oscillator"), g = muet(), p = N("StereoPanner"), q = gain(0.3), b = 1480 * (0.97 + 0.06 * rN()); p.pan.value = rN() * 1.3 - 0.65; o.frequency.setValueAtTime(b, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.0075, t + 0.5); g.gain.linearRampToValueAtTime(0.0055, t + 0.85); g.gain.linearRampToValueAtTime(0, t + 0.95); [[1, 1.3, 1.62, 0.1], [1.13, 1.62, 1.34, 0.12], [1.29, 1.2, 1.36, 0.17]].forEach(([d, f0, f1, l]) => { const u = t + d; o.frequency.setValueAtTime(b * f0, u); o.frequency.exponentialRampToValueAtTime(b * f1, u + l * 0.8); g.gain.setValueAtTime(0, u); g.gain.linearRampToValueAtTime(0.007, u + l * 0.35); g.gain.linearRampToValueAtTime(0, u + l); }); o.connect(g); g.connect(p); p.connect(q); q.connect(nat); p.connect(natE); o.start(t); o.stop(t + 1.6); o.onended = () => p.disconnect(); }
    function nature(jusque, t0) {
      if (!E.nature) return;
      if (!eau) { bruit = bruit || brut(0.12, 9, 99, 2); const s = N("BufferSource"), f = passe("bandpass", 560, 0.5), g = muet(); s.buffer = bruit; s.loop = true; s.loopStart = 0.5; s.loopEnd = 9; s.connect(f); f.connect(g); g.connect(nat); s.start(t0, 0.5); eau = { s, f, g, n: t0, b: t0 + 9, o: t0 + 21, p: t0 + 2 }; }
      if (eau.n < t0 - 5) eau.n = eau.b = eau.o = eau.p = t0 + 1;
      while (eau.n < jusque) { const t = eau.n; eau.g.gain.setTargetAtTime(0.03 + 0.016 * rN(), t, 1.1); eau.f.frequency.setTargetAtTime(500 + 260 * rN(), t, 1); eau.n = t + 1.8 + rN() * 2; }
      while (eau.p < jusque) { goutteloin(eau.p); eau.p += 0.7 + rN() * 3.2; }
      while (eau.b < jusque) { bambou(eau.b, 0.011, 0, null, 370); eau.b += 26 + rN() * 22; }
      while (eau.o < jusque) { oiseau(eau.o); eau.o += 40 + rN() * 45; }
    }
    function eauOff() { if (!eau) return; const t = ctx.currentTime, e = eau; eau = null; e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, 0.4); e.s.stop(t + 3); }

    /* ---------- les bruitages : la force de tous est ici (le son direct, l'écho, le lointain) ---------- */
    let F = null, force = 2.9 /* « fort », choisi le 31 déc. 2026 (1 = la première version, 2 = comme au Lac) */; const rF = alea(7), REPOS = [62, 64, 67, 69, 74, 76, 79, 81], fxS = () => F || (F = places(0.46 * force, 0.62 * force, 0.5 * force));
    function degres() { const a = op.accord && op.accord(); if (!a) return REPOS; const c = new Set(a.map((x) => x % 12)), L = []; for (let x = 62; x < 84; x++) c.has(x % 12) && L.push(x); return L.length > 3 ? L : REPOS; }
    function goutte(t, f, v, c, loin = 0.5) { const S = fxS(), o = N("Oscillator"), g = muet(), d = 0.05 + 28 / f; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.45, t + d * 1.8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setTargetAtTime(0, t + 0.024, d * 0.5); o.connect(g); g.connect(cote(c, S)); envoi(S, g, loin); o.start(t); o.stop(t + d * 5); suivre(S, o, g); }
    /* un souffle d'eau ou d'air : monte doucement, retombe */
    function souffleur(t, v, d, c, f0, f1, monte = 0.11, haut = 1400) { const S = fxS(), s = N("BufferSource"), f = passe("bandpass", f0, 0.7), h = passe("lowpass", haut), g = muet(); ecume = ecume || brut(0.5, 4, 31); s.buffer = ecume; s.loop = true; s.loopStart = 0.5; s.loopEnd = 4; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 5, t + monte); g.gain.setTargetAtTime(0, t + monte + 0.03, d * 0.34); s.connect(f); f.connect(h); h.connect(g); g.connect(cote(c, S)); envoi(S, g, 0.4); s.start(t, 0.5 + rF() * 2); s.stop(t + monte + d * 2.4 + 0.1); suivre(S, s, g); }
    function gerbe(t, v, d, c, f0 = 1100, nb = 3) { souffleur(t, v, d, c, f0, f0 * 0.42); for (let i = 0; i < nb; i++) goutte(t + 0.12 + rF() * d * 1.1, 480 + 620 * rF(), v * (0.1 + 0.12 * rF()), borne(c + rF() * 0.4 - 0.2, -1, 1)); }
    const corde = (t, y, v, c = 0, long = 1) => sons.koto && pince("koto", t, y, v, c, { f: 3000, g: 0.6, a: 0.012, r: 0.8 * long, e: 0.2 * long, d: 0.55 }, fxS());
    const perle = (t, y, v, c = 0) => sons.kalimba && pince("kalimba", t, y, v, c, { f: 2400, g: 0.55, a: 0.016, r: 1 }, fxS());
    const FX = {
      /* la ligne part, le flotteur se pose */
      lance(t, c) { souffleur(t, 0.05, 0.4, c * 0.5, 1300, 600); },
      flotteur(t, c) { goutte(t, 430, 0.075, c); goutte(t + 0.12, 610, 0.035, c); gerbe(t, 0.035, 0.3, c, 900, 0); },
      /* ça mord : deux gouttes graves, le bambou répond */
      mord(t, c) { goutte(t, 300, 0.1, c); goutte(t + 0.17, 250, 0.085, c); gerbe(t + 0.02, 0.06, 0.45, c, 800, 1); bambou(t + 0.09, 0.075, c * 0.4, fxS(), 330); corde(t + 0.12, degres()[0], 0.28, c * 0.4); },
      /* il frémit, puis il file */
      fremit(t, c) { [520, 620].forEach((f, i) => goutte(t + i * 0.12, f, 0.055 - 0.01 * i, c)); },
      file(t, c) { souffleur(t, 0.045, 0.55, c, 760, 380, 0.16); },
      saute(t, c, v = 1) { gerbe(t, 0.055 * v, 0.4, c, 1250, 1); },
      retombe(t, c, v = 1) { gerbe(t, 0.075 * v, 0.6, c, 850, 3); goutte(t + 0.03, 260, 0.075 * v, c, 0.6); },
      /* il est de nouveau dans la couronne : deux notes qui montent */
      rejoint(t, c) { const L = degres(); corde(t, L[1], 0.24, c * 0.4); corde(t + 0.12, L[2], 0.25, c * 0.4); },
      /* il remonte : une note de plus en plus haute */
      remonte(t, c, n = 1) { const L = degres(); corde(t, L[Math.min(L.length - 1, 1 + n)], 0.36, c * 0.4); perle(t + 0.1, L[Math.min(L.length - 1, 2 + n)], 0.17, c * 0.4); },
      /* une fleur s'envole, une fleur revient */
      part(t, c) { const L = degres(); souffleur(t, 0.014, 0.6, c, 1000, 1500, 0.22, 1800); perle(t + 0.05, L[3], 0.24, c); perle(t + 0.24, L[1], 0.19, c); },
      revient(t, c) { const L = degres(); [L[1], L[3], L[4] || L[3]].forEach((y, i) => perle(t + i * 0.14, y, 0.22, c)); },
      /* le poisson échappé : l'eau se referme, trois notes redescendent, sans gronder */
      perdu(t, c) { gerbe(t, 0.065, 0.8, c, 680, 2); goutte(t + 0.05, 230, 0.08, c); const L = degres(); [L[3], L[2], L[0]].forEach((y, i) => corde(t + 0.2 + i * 0.26, y, 0.27 - 0.04 * i, c * 0.3, 1.2)); },
      /* pris ! il sort de l'eau, le koto s'ouvre comme une fleur */
      pris(t, c, n) { gerbe(t, 0.08, 0.8, c, 1150, 4); const L = degres(), A = [L[0], L[1], L[2], L[3], L[Math.min(L.length - 1, 5)]]; n && A.push(L[L.length - 1]); A.forEach((y, i) => corde(t + 0.12 + i * (n ? 0.15 : 0.11), y, 0.32 - 0.02 * i, -0.3 + i * 0.13, 1.3)); if (n) { sons.shaku && shaku(t + 1.15, L[Math.min(L.length - 1, 5)], 0.34, 2.2, 1, 1, fxS()); cloche(t + 0.2, hz(L[0]), 0.03, -0.2, [[1, 1, 2], [2.76, 0.34, 1], [5.2, 0.1, 0.4]], 0.012, 1, fxS()); } },
      /* le coup de vent : un souffle tiède, des pétales qui tintent à peine */
      vent(t) { souffleur(t, 0.02, 2.2, -0.2, 420, 900, 0.9, 1300); const L = degres(); [4, 2, 3, 1, 2].forEach((j, i) => perle(t + 0.35 + i * 0.27 + rF() * 0.08, L[Math.min(j, L.length - 1)], 0.15 - 0.012 * i, -0.6 + i * 0.3)); },
    };
    const dernier = {};
    function effet(nom, c = 0, n) { const t = ctx.currentTime; if (ctx.state !== "running" || t - (dernier[nom] ?? -9) < 0.12) return; dernier[nom] = t; FX[nom](t + 0.012, borne(c, -0.8, 0.8), n); }

    /* ---------- le chef d'orchestre ---------- */
    function eteindre(d = 0.6) { const S = E.S, t = ctx.currentTime; E.S = null; E.file = []; if (S) { for (const x of [S.g, S.e, S.d]) x.gain.setTargetAtTime(0, t, d); S.src.forEach((s) => { try { s.stop(t + d * 7); } catch (e) {} }); setTimeout(() => { for (const x of [S.g, S.e, S.d]) x.disconnect(); }, d * 8000); } }
    function remplir(jusque) {
      while (E.nx < jusque) {
        const P = PIECES[E.id], T0 = E.nx, q = {}; for (const k in J) q[k] = (t, ...a) => E.file.push({ t: T0 + Math.max(0, t), k, a });
        q.accord = (t, L) => { E.acc.push([T0 + t, L]); E.acc.length > 14 && E.acc.shift(); };
        E.nx += P.poser(E.n, E.tour, alea(E.n * 7919 + E.tour * 104729 + 5), q);
        if (++E.n >= P.suite.length) { /* l'autre prend le relais : on se pose, une longue nappe fait le pont */
          q.nappe(E.nx - T0 - 0.5, 6, [57, 62], 0.45, 1); E.nx += 5; E.n = 0; E.id = RELAIS[E.id]; E.id === "courant" && E.tour++;
        }
      }
      E.file.sort((a, b) => a.t - b.t);
    }
    function vider(jusque) { while (E.file.length && E.file[0].t < jusque) { const e = E.file.shift(); J[e.k](Math.max(e.t, ctx.currentTime + 0.005), ...e.a); } }
    function tick() { clearTimeout(E.min); if (!E.on) return; const t = ctx.currentTime; if (!E.S || E.nx < t) { E.S && eteindre(0.1); E.file = []; E.S = places(1.15, 1.15, 1.15); E.nx = t + 0.3; } remplir(t + 3); vider(t + 2); E.min = setTimeout(tick, 200); }
    return {
      etat: E, effet,
      jouer(id) { if (E.id !== id || !E.on) { eteindre(0.35); E.id = id; E.n = E.tour = 0; E.nx = 0; E.acc = []; } E.on = true; tick(); },
      arreter() { E.on = false; clearTimeout(E.min); eteindre(0.4); E.nx = 0; E.n = 0; },
      nature(v) { clearInterval(E.seul); E.nature = v; if (v) { const f = () => ctx.state === "running" && nature(ctx.currentTime + 1.5, ctx.currentTime); f(); E.seul = setInterval(f, 300); } else eauOff(); },
      accord() { const t = ctx.currentTime, a = E.on && E.acc.filter((x) => x[0] <= t + 0.05).pop(); return a ? a[1] : null; },
      debrancher() { this.arreter(); this.nature(false); setTimeout(() => { out.disconnect(); cv.disconnect(); ech.disconnect(); re.disconnect(); rives.forEach((r) => r.forEach((x) => x.disconnect())); }, 3400); },
    };
  }
  return { creer, PIECES, SONS };
})();

/* le lecteur : le même que celui du Lac (son-lac.js) */
var ceMu = pecheMu({ moteur: RIVSON, monde: 2, premier: "courant", rive: 0.38 });
function ceMus(e) {
  ceMu.set(e);
}
document.addEventListener("visibilitychange", () => (ceMu.L || ceMu.X) && ceMu.vol(prefs().music));
