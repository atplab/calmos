/* Matchalot : moteur des musiques. Les partitions (partitions.js) sont écrites note par note ; le code les joue avec de vraies notes enregistrées.
   Rien n'est un long fichier : la musique tourne sans fin, sans couture, et chaque passage est un peu différent du précédent.
   Chaque note appartient à une couche (air, réponse, accompagnement, perles, basse, nappe, grave) : profondeur(0…2) les dose en douceur,
   de la Surface au Fond, sans jamais couper. */
(function (R, f) { typeof module === "object" && module.exports ? (module.exports = f()) : (R.AQM = f()); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
    n = (s) => (typeof s === "number" ? s : N[s[0]] + (s[1] === "#" ? 1 : s[1] === "b" ? -1 : 0) + 12 * (+s[s.length - 1] + 1)),
    /* « B4/3 r/2 » : si 4 pendant 3 croches, silence de 2 ; « | » : barre de mesure */
    lire = (s) => s.split("|").map((b) => { let i = 0; return b.trim().split(/\s+/).filter(Boolean).map((x) => { const [a, d = "1"] = x.split("/"), e = [i, a === "r" ? null : n(a), +d]; i += +d; return e; }).filter((e) => e[1] !== null); }),
    /* accord : « basse / notes tenues » */
    acc = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => { const [b, h] = v.split("/"); return [k, { b: n(b.trim()), h: h.trim().split(/\s+/).map(n) }]; })),
    ARC = [0.86, 0.93, 1, 0.92, 0.98, 1.08, 1.02, 0.86],
    etale = (A, bas, haut) => { const c = [...new Set([A.b, ...A.h].map((x) => x % 12))], r = []; for (let x = bas; x <= haut; x++) c.includes(x % 12) && r.push(x); return r; },
    quinte = (A) => { const c = A.h.map((x) => x % 12), q = (A.b + 7) % 12, v = c.includes(q) ? q : c.find((x) => x !== A.b % 12); let b = A.b - 12 + ((v - (A.b % 12) + 24) % 12); if (b < 38) b += 12; return b; },
    alea = (g) => () => ((g = (g * 1664525 + 1013904223) >>> 0), g / 4294967296);
  const P = {}, T = {}; // T : où est chaque note dans les fichiers (table.json)
  const charger = (t) => Object.assign(T, t);

  /* le temps : la musique respire à la fin des phrases */
  const temps = {};
  function X(id) {
    if (temps[id]) return temps[id];
    const M = P[id], b = (M.t * 30) / M.bpm, x = [0];
    for (let m = 0; m < M.mesures; m++) { const fin = M.sections.includes((m + 1) % M.mesures); x.push(x[m] + b * (fin ? 1.04 : (m & 3) === 3 ? 1.012 : (m & 3) === 1 ? 0.992 : 1)); }
    return (temps[id] = x);
  }

  /* dosage : force, clarté (coupe-haut), écart au temps, envoi vers la pièce */
  const I = {
    guitare: { g: 0.62, f: 3400, e: 0.008, r: 1 }, harpe: { g: 0.54, f: 3000, e: 0.009, r: 1.2 }, piano: { g: 0.62, f: 2700, e: 0.008, r: 1.1 }, marimba: { g: 0.66, f: 2400, e: 0.012, r: 1 },
    vibra: { g: 0.5, f: 2600, e: 0.012, r: 1.4 }, contrebasse: { g: 0.46, f: 1500, e: 0.006, r: 0.35 }, flute: { g: 0.52, f: 2700, e: 0.016, r: 1.35 },
    violons: { g: 0.68, f: 1900, e: 0.018, r: 1.3 }, violoncelles: { g: 0.7, f: 1700, e: 0.018, r: 1.2 }, cor: { g: 0.46, f: 1700, e: 0.02, r: 1.3 },
    basson: { g: 0.82, f: 2100, e: 0.014, r: 1 }, pizz: { g: 0.5, f: 2600, e: 0.01, r: 1 }, clarinette: { g: 0.56, f: 2500, e: 0.014, r: 1.2 }, strum: { g: 0.5, f: 2900, e: 0.008, r: 0.9 }, tuba: { g: 0.62, f: 1300, e: 0.012, r: 0.7 }, harmonica: { g: 0.4, f: 2000, e: 0.014, r: 1.1 }, ocarina: { g: 0.5, f: 2600, e: 0.016, r: 1.5 }, kalimba: { g: 0.6, f: 2500, e: 0.01, r: 1.3 }, carillon: { g: 0.42, f: 2400, e: 0.012, r: 1.5 }, perc: { g: 0.7, f: 9500, e: 0.006, r: 0.45 },
  },
    SOUFFLE = { flute: 1, basson: 1, clarinette: 1, harmonica: 1, ocarina: 1, violons: 1, violoncelles: 1, cor: 1 },
    COUCHES = ["air", "reponse", "accomp", "perles", "rythme", "basse", "nappe", "grave"],
    /* Surface, Récif, Fond */
    PROF = { air: [1, 0.92, 0.5], reponse: [0.85, 1, 0.45], accomp: [1, 0.92, 0.66], perles: [1, 0.8, 0.62], rythme: [1, 0.75, 0.3], basse: [0.95, 1.05, 1.1], nappe: [0.85, 1.05, 1.35], grave: [0, 0.5, 1], piece: [0.17, 0.22, 0.32], voile: [14000, 5200, 1900], sortie: [1, 0.87, 0.77] },
    dose = (k, p) => { const L = PROF[k], i = Math.min(1, Math.floor(p)), u = p - i; return k === "voile" ? L[i] * (L[i + 1] / L[i]) ** u : L[i] + (L[i + 1] - L[i]) * u; };

  /* ---------- une mesure prête à jouer ---------- */
  function notes(id, m, tour) {
    const M = P[id], x = X(id), cr = (x[m + 1] - x[m]) / M.t, r = alea(m * 7919 + tour * 104729 + M.bpm * 31), O = [], H = {}, humeur = (i) => H[i] || (H[i] = [(r() - 0.5) * 0.012, 0.95 + 0.1 * r()]);
    M.mes(m, tour, (i, ins, nt, v, d, c, g, gl) => {
      const [a, f] = humeur(ins + g), e = i % 1 ? 0 : i & 1 ? M.lilt || 0 : 0;
      O.push({ t: Math.max(0, (i + e) * cr + a + (r() + r() - 1) * I[ins].e), i: ins, n: nt, v: v * f * (0.93 + 0.14 * r()), d: d * cr, c, g, gl: gl || 0 });
    });
    const poids = (e) => e.v * (e.g === "air" ? 4 : e.g === "reponse" ? 3 : e.g === "basse" ? 2 : 1), G = [];
    O.sort((a, b) => poids(b) - poids(a));
    O.forEach((e) => {
      if (e.g === "rythme") return G.push(e);
      if (G.some((g) => { if (g.g === "rythme") return false; const k = Math.abs(g.n - e.n); return Math.abs(g.t - e.t) < 0.1 && (k === 0 || k === 1 || k === 11 || k === 13 || (k === 6 && !(e.g === "air" || e.g === "reponse"))); })) return;
      if (G.some((g) => g.g !== "rythme" && g.n === e.n && e.t > g.t && e.t < g.t + Math.min(g.d, 0.7) && e.i !== g.i && e.g !== "air")) return;
      G.push(e);
    });
    G.sort((a, b) => a.t - b.t);
    for (const i in SOUFFLE) for (const g of ["air", "reponse"]) {
      const L = G.filter((e) => e.i === i && e.g === g);
      L.forEach((e, j) => { const q = L[j + 1]; if (q && q.t - e.t - e.d < 0.09) q.n === e.n ? (e.d = q.t - e.t - 0.09) : ((e.d = q.t - e.t), (q.l = 1), (e.s = 1)); else e.d *= 0.95; });
    }
    /* cordes pincées : dans une mélodie qui marche pas à pas, le doigt arrête la note d'avant ; sur un saut, elle résonne */
    for (const i of ["guitare", "strum", "pizz", "carillon", "piano", "vibra", "marimba", "harpe", "kalimba"]) for (const g of ["air", "reponse"]) {
      const L = G.filter((e) => e.i === i && e.g === g);
      L.forEach((e, j) => { const q = L[j + 1]; if (q && Math.abs(q.n - e.n) < 3) e.d = Math.min(e.d, q.t - e.t + 0.03); });
    }
    return G;
  }
  /* la nappe : une note commune à deux accords ne s'arrête pas, seules les autres voix bougent */
  const nappes = {};
  function nappe(id) {
    if (nappes[id]) return nappes[id];
    const M = P[id], x = X(id), R = [], quand = (m, i) => x[m] + ((x[m + 1] - x[m]) * i) / M.t;
    let T_ = [], gr = null;
    M.accords.forEach((B, m) => B.forEach(([i, A]) => {
      const t = quand(m, i), reste = [];
      T_.forEach((e) => (A.h.includes(e.n) && t - e.t < 9 ? reste.push(e) : (e.d = t - e.t)));
      A.h.forEach((y, k) => { if (reste.some((e) => e.n === y)) return; const e = { t, m, n: y, k }; R.push(e); reste.push(e); });
      T_ = reste;
      const b = A.b > 47 ? A.b - 12 : A.b;
      if (!gr || gr.n !== b) { gr && (gr.d = t - gr.t); gr = { t, m, n: b, k: 0, grave: 1 }; R.push(gr); }
    }));
    T_.forEach((e) => (e.d = x[M.mesures] - e.t)); gr.d = x[M.mesures] - gr.t;
    return (nappes[id] = R);
  }
  /* l'accord qui sonne, et les notes que les cascades du jeu peuvent prendre sans jamais frotter */
  function accordA(id, m, u) { const B = P[id].accords[m]; let a = B[0][1]; B.forEach(([i, A]) => { if (u * P[id].t >= i - 0.2) a = A; }); return a; }
  function echelle(id, A) {
    const c = [...new Set([A.b, ...A.h].map((x) => x % 12))], ok = c.slice();
    P[id].penta.forEach((p) => { if (!ok.includes(p) && !c.some((q) => [1, 11].includes(Math.abs(p - q)))) ok.push(p); });
    const L = []; for (let x = 67; x < 100; x++) ok.includes(x % 12) && L.push(x); return L;
  }

  /* une pièce de pierre et d'eau : chaleureuse, un peu profonde, sans aigus */
  function piece(ctx) {
    const sr = ctx.sampleRate, D = 1.7, L = Math.round(sr * D), b = ctx.createBuffer(2, L, sr);
    let e = 0;
    for (let k = 0; k < 2; k++) {
      const c = b.getChannelData(k), r = alea(77 + k * 1301); let a = 0, q = 0;
      for (let i = 0; i < L; i++) { const t = i / sr, h = 1 - Math.exp((-2 * Math.PI * (2600 - 1500 * Math.min(1, t / 0.9))) / sr); a += h * (r() * 2 - 1 - a); q += h * (a - q); c[i] = q * (t < 0.016 ? 0 : Math.min(1, (t - 0.016) / 0.02) * 10 ** (-3 * (t / D)) * Math.min(1, (D - t) / 0.08)); e += c[i] * c[i]; }
    }
    const k = 1 / Math.sqrt(e / 2); for (let j = 0; j < 2; j++) { const c = b.getChannelData(j); for (let i = 0; i < L; i++) c[i] *= k; }
    return b;
  }

  const LISSE = new WeakSet(); // les sons tenus dont la boucle est déjà lissée
  /* ---------- un lecteur ---------- */
  function creer(ctx, sortie, sons) {
    const out = ctx.createGain(), voile = ctx.createBiquadFilter(), sec = ctx.createGain(), envoi = ctx.createGain(), cv = ctx.createConvolver(), wet = ctx.createGain(), force = ctx.createGain();
    voile.type = "lowpass"; voile.Q.value = -3; cv.normalize = false; cv.buffer = piece(ctx);
    sec.connect(voile); envoi.connect(cv); cv.connect(wet); wet.connect(voile); voile.connect(force); force.connect(out); out.connect(sortie);
    const L = { id: null, on: false, p: 0, S: null, m: 0, tour: 0, nx: 0, plan: [], min: 0, nb: 0 }, TOURNE = {};
    const place = (z, c, vers) => { const k = z + Math.round(c * 10), q = L.S.cotes; if (!q.has(k)) { const p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); p.pan && (p.pan.value = Math.round(c * 10) / 10); p.connect(vers); q.set(k, p); } return q.get(k); };
    function seance() {
      const g = ctx.createGain(), e = ctx.createGain(), S = { g, e, c: {}, envois: {}, src: new Set(), cotes: new Map(), neuf: 1 };
      g.connect(sec); e.connect(envoi);
      for (const k of COUCHES) { const a = ctx.createGain(), b = ctx.createGain(); a.gain.value = b.gain.value = dose(k, L.p); a.connect(g); b.connect(e); S.c[k] = { sec: a, envoi: b }; }
      const F = P[L.id].fond(L.m); S.vn = ctx.createGain(); S.vc = ctx.createGain(); S.fn = ctx.createBiquadFilter(); S.fn.type = "lowpass"; S.fn.Q.value = -3; S.fn.frequency.value = 2000; S.vn.gain.value = F[0]; S.vc.gain.value = F[1];
      S.vn.connect(S.fn); S.vc.connect(S.fn); S.fn.connect(S.c.nappe.sec); const d = ctx.createGain(); d.gain.value = 1.2; S.fn.connect(d); d.connect(S.c.nappe.envoi);
      L.S = S;
    }
    function fermer(dur) { const S = L.S; L.S = null; if (!S) return; const t = ctx.currentTime; [S.g, S.e].forEach((x) => x.gain.setTargetAtTime(0, t, dur)); S.src.forEach((s) => { try { s.stop(t + dur * 5); } catch (e) {} }); setTimeout(() => { S.g.disconnect(); S.e.disconnect(); }, dur * 6000); }
    /* une prise tenue tourne en rond : ses 30 dernières millisecondes glissent vers ce qui précède le début de la boucle, le retour ne s'entend plus. Une seule fois par son. */
    function lisser(ins) {
      const b = sons[ins]; if (LISSE.has(b) || !b.getChannelData) return; LISSE.add(b); const sr = b.sampleRate, x = b.getChannelData(0), n = Math.round(0.03 * sr);
      T[ins].n.forEach((q) => { const a = Math.round(q[1] * sr), z = Math.round((q[1] + q[2]) * sr); if (a < n || z > x.length) return; for (let i = 0; i < n; i++) { const u = (i + 1) / n, w = u * u * (3 - 2 * u); x[z - n + i] += (x[a - n + i] - x[z - n + i]) * w; } });
      b.copyToChannel && b.copyToChannel(x, 0);
    }
    const boucler = (s, q) => { const sr = s.buffer.sampleRate || ctx.sampleRate; s.loop = true; s.loopStart = Math.round(q[1] * sr) / sr; s.loopEnd = Math.round((q[1] + q[2]) * sr) / sr; };
    /* un volume part toujours de zéro : aucun bout de son ne passe avant l'heure, même si la note démarre un cheveu plus tôt */
    const muet = () => { const g = ctx.createGain(); g.gain.value = 0; return g; };
    /* les envois vers la pièce, un par instrument et par couche */
    const envoyer = (g, e) => { const E = L.S.envois, k = e.i + e.g; if (!E[k]) { E[k] = ctx.createGain(); E[k].gain.value = I[e.i].r; E[k].connect(L.S.c[e.g].envoi); } g.connect(E[k]); };
    /* la note enregistrée la plus proche ; quand deux conviennent, l'une puis l'autre */
    function source(ins, x, cents) {
      if (T[ins].s === "tenu") lisser(ins);
      /* percussions : pas de hauteur, deux prises de chaque, l'une puis l'autre */
      if (T[ins].s === "perc") { const G = T[ins].n.filter((a) => a[0] === x), q = G[(TOURNE[ins + x] = ((TOURNE[ins + x] || 0) + 1) % G.length)], s = ctx.createBufferSource(); s.buffer = sons[ins]; s.playbackRate.value = 0.985 + 0.03 * ((L.nb * 0.37) % 1); L.S.src.add(s); return [s, q]; }
      const G = T[ins].n.slice().sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x)), k = ins + x; let q = G[0];
      if (G[1] && T[ins].s !== "tenu" && Math.abs(G[1][0] - x) - Math.abs(G[0][0] - x) < 1.6) q = G[(TOURNE[k] = 1 - (TOURNE[k] || 0))];
      const s = ctx.createBufferSource(); s.buffer = sons[ins]; s.playbackRate.value = 2 ** ((x - q[0] + cents / 100) / 12); L.S.src.add(s); return [s, q];
    }
    const vie = (S, s, g, a, b) => { L.nb++; L.vies && L.vies.push([a, b]); s.onended = () => { L.nb--; S.src.delete(s); g.disconnect(); }; };
    function jouer(e) {
      const S = L.S, J = I[e.i], tenu = T[e.i].s === "tenu", souffle = SOUFFLE[e.i], t = Math.max(e.T - (tenu ? 0.05 : souffle ? 0.02 : 0), ctx.currentTime) /* un archet met du temps à s'ouvrir : il part un peu avant */, [s, q] = source(e.i, e.n, 0), g = muet(), f = ctx.createBiquadFilter(), v = (e.v * J.g * (e.i === "perc" && e.n < 2 ? 0.62 : 1)) / T[e.i].g, ta = s.playbackRate.value, saut = souffle && !tenu && e.l ? 0.1 : 0, long = tenu ? 99 : (q[2] - saut) / ta, d = Math.min(e.d, Math.max(0.12, long - 0.3)),
        /* quand elle s'arrête : une fois éteinte, et toujours en douceur */
        fin = Math.min(long, d + (tenu ? 1.1 : souffle && e.s ? 0.5 : 1.05));
      f.type = "lowpass"; f.Q.value = -3; f.frequency.value = J.f * (P[L.id].clair || 1) * (0.55 + 0.6 * Math.min(1.1, e.v));
      /* une note qui glisse : elle part gl demi-tons plus bas (bulle qui monte, dauphin qui saute) */
      if (e.gl) { const G = 0.05 + 0.012 * Math.abs(e.gl) + (tenu ? 0.06 : 0); s.playbackRate.setValueAtTime(ta * 2 ** (e.gl / 12), t); s.playbackRate.exponentialRampToValueAtTime(ta, t + (tenu ? 0.05 : 0) + G); }
      if (souffle) {
        /* la note s'ouvre, gonfle un peu, puis se pose */
        const a = tenu ? (e.l ? 0.09 : 0.13) : e.l ? 0.06 : 0.04; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.8, t + a); d > 0.5 && g.gain.linearRampToValueAtTime(v, t + d * 0.45); g.gain.linearRampToValueAtTime(v * (e.s ? 0.88 : 0.7), t + Math.max(d, a + 0.02)); g.gain.setTargetAtTime(0, t + Math.max(d, a + 0.02), e.s ? 0.05 : tenu ? 0.16 : 0.11);
      } else { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.0015); g.gain.setTargetAtTime(0, t + d, 0.2); }
      g.gain.setTargetAtTime(0, t + fin - 0.03, 0.005);
      s.connect(f); f.connect(g); g.connect(place(e.g + "s", e.c, S.c[e.g].sec)); envoyer(g, e);
      if (tenu) { boucler(s, q); s.start(t, q[1] + q[2] * ((e.n * 0.37 + e.t * 0.61) % 1)); }
      else s.start(t, q[1] + saut, q[2] - saut);
      s.stop(t + fin); vie(S, s, g, t, t + fin);
    }
    function tenir(e, ins, cote, v, t1) {
      const S = L.S, fin = e.T + e.d, t = Math.max(e.T - 0.14, ctx.currentTime), [s, q] = source(ins, e.n, (((e.n * 7 + e.k * 5 + (cote > 0 ? 3 : 0)) % 7) - 3) * 1.3), g = muet(), a = e.grave ? 1.1 : 0.7;
      boucler(s, q); v /= T[ins].g;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, Math.max(t + a, fin - 0.05), 0.32); s.connect(g);
      if (e.grave) { g.connect(place("gs", 0, S.c.grave.sec)); g.connect(S.c.grave.envoi); } else g.connect(place(ins === "cor" ? "nc" : "nn", cote, ins === "cor" ? S.vc : S.vn));
      s.start(t, q[1] + q[2] * ((e.n * 0.37 + e.k * 0.23 + e.m * 0.11 + (cote > 0 ? 0.5 : 0)) % 1)); s.stop(Math.max(t + a, fin) + 2.2); vie(S, s, g, t, Math.max(t + a, fin) + 2.2);
    }
    /* pose une mesure entière à partir de T0 ; rend sa durée */
    function mesure(T0) {
      const id = L.id, M = P[id], m = L.m, x = X(id), S = L.S, F = M.fond(m);
      for (const e of notes(id, m, L.tour)) L.file.push({ ...e, T: T0 + e.t });
      for (const e of nappe(id)) if (e.m === m || (S.neuf && e.m < m && e.t + e.d > x[m] + 0.3)) { const Tn = Math.max(T0 - x[m] + e.t, T0); L.file.push({ ...e, T: Tn, d: T0 - x[m] + e.t + e.d - Tn, fond: 1 }); }
      S.vn.gain.setTargetAtTime(F[0], T0, 1.1); S.vc.gain.setTargetAtTime(F[1], T0, 1.1); S.fn.frequency.setTargetAtTime((1500 + 800 * F[0]) * (M.clair || 1), T0, 1.4); S.neuf = 0;
      L.plan.push({ T: T0, d: x[m + 1] - x[m], m, tour: L.tour }); L.plan.length > 6 && L.plan.shift(); L.file.sort((a, b) => a.T - b.T);
      ++L.m >= M.mesures && ((L.m = 0), L.tour++); return x[m + 1] - x[m];
    }
    function vider(jusque) {
      while (L.file.length && L.file[0].T < jusque) {
        const e = L.file.shift(); if (!e.fond) { jouer(e); continue; }
        if (e.grave) { if (L.p > 0.05) { tenir(e, "violoncelles", 0, 0.2); } continue; }
        const ins = e.n > 60 ? "violons" : "violoncelles", c = [0.5, -0.7, 0.8, -0.4, 0.6][e.k % 5], v = 0.125 * (e.n > 66 ? 0.8 : 1); tenir(e, ins, c, v); tenir(e, ins, -c, v * 0.8); e.n < 66 && e.n > 46 && e.k < 3 && tenir(e, "cor", -c * 0.7, 0.08);
      }
    }
    L.file = [];
    function tick() {
      clearTimeout(L.min); if (!L.on) return; const t = ctx.currentTime, loin = 1.1;
      if (!L.S || L.nx < t + 0.02) { fermer(0.12); L.file = []; seance(); L.nx = t + 0.12; }
      while (L.nx < t + loin) L.nx += mesure(L.nx);
      vider(t + loin - 0.2); L.min = setTimeout(tick, 120);
    }
    function appliquer(p, d) { L.p = p; const t = ctx.currentTime, k = d / 3; if (L.S) for (const c of COUCHES) { L.S.c[c].sec.gain.setTargetAtTime(dose(c, p), t, k); L.S.c[c].envoi.gain.setTargetAtTime(dose(c, p), t, k); } wet.gain.setTargetAtTime(dose("piece", p), t, k); voile.frequency.setTargetAtTime(dose("voile", p), t, k); force.gain.setTargetAtTime(dose("sortie", p), t, k); }
    wet.gain.value = dose("piece", 0); voile.frequency.value = dose("voile", 0); out.gain.value = 1;
    return {
      etat: L,
      jouer(id, debut) { if (L.id !== id || debut != null) { fermer(0.14); L.file = []; L.plan = []; L.id = id; L.m = debut || 0; L.tour = 0; L.nx = 0; out.gain.value = P[id].niveau || 1; } L.on = true; if (L.nx === 0 || !L.S) { L.S && fermer(0.1); L.file = []; seance(); L.nx = ctx.currentTime + 0.25; } tick(); },
      arreter() { L.on = false; clearTimeout(L.min); const q = L.plan.filter((x) => x.T <= ctx.currentTime).pop(); if (q) { L.m = q.m; L.tour = q.tour; } fermer(0.18); L.file = []; L.plan = []; L.nx = 0; },
      profondeur(p, d = 4) { appliquer(p, d); },
      /* où on en est : mesure (avec sa fraction), tour */
      ou() { const t = ctx.currentTime, q = L.plan.filter((x) => x.T <= t).pop(); return q ? { m: q.m, u: Math.min(1, (t - q.T) / q.d), tour: q.tour } : null; },
      echelle() { const o = this.ou(); return o ? echelle(L.id, accordA(L.id, o.m, o.u)) : null; },
      /* pour les mesures : tout poser d'avance dans un contexte hors ligne */
      rendre(id, o = {}) {
        L.id = id; L.m = o.debut || 0; L.tour = o.tour || 0; L.on = true; appliquer(o.p || 0, 0.003); wet.gain.value = dose("piece", L.p); voile.frequency.value = dose("voile", L.p); out.gain.value = P[id].niveau || 1; seance();
        (o.solo || o.sans) && COUCHES.forEach((c) => { if (o.solo ? !o.solo.includes(c) : o.sans.includes(c)) L.S.c[c].sec.gain.value = L.S.c[c].envoi.gain.value = 0; });
        let t = 0.1, k = o.mesures || P[id].mesures; const pas = (d) => { while (k > 0 && t < d + 3) { t += mesure(t); k--; } vider(d + 2); }; pas(0); return pas;
      },
    };
  }
  return { charger, n, lire, acc, ARC, etale, quinte, alea, P, T, I, PROF, COUCHES, X, notes, nappe, accordA, echelle, creer, partition: (id, M) => (P[id] = M), duree: (id) => X(id)[P[id].mesures] };
});
