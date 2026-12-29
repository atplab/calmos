// Aide les poissons : moteur des musiques des trois jeux (window.APLM). Les partitions sont dans games/<jeu>/musique.js :
//   tuyaux   « Ça coule de source »    harpe, flûte, clarinette, marimba. 92 à la noire, ré majeur (un passage en sol).
//   familles « D’un bocal à l’autre »  clarinette, flûte, cordes pincées, kalimba. Valse, 104 à la noire, sol majeur (un couplet en do).
//   voisins  « Côte à côte »           piano à gauche, vibraphone à droite. 80 à la noire, fa majeur.
// Ses retours : « plus vivantes (tout en les gardant calmes) », pas de « notes agressantes », rien qui « angoisse », pas « IA » ni « vide »,
// « un peu comme l’aquarium (mais pas une vraie musique pour pas que ce soit trop lourd) ». D’où :
//   - un fond qui ne s’arrête jamais (cordes et bois tenus, les voix bougent une à une) et une contrebasse pincée ;
//   - devant, des instruments joués à la main : temps souple, nuances, notes liées, jamais deux fois la même prise de suite.
// Garder : attaques rondes, presque rien entre 2 et 5 kHz, ni triton ni demi-ton frappés ensemble, peu d’écho, rien qui insiste dans le grave.
// Les sons : quelques vraies notes, musiques/poissons/*.ogg (Opus mono, 353 Ko en tout, au plus 261 Ko par jeu, domaine public CC0 :
// musiques/poissons/LICENCES.md). Lus seulement quand un des trois jeux s’ouvre (ou depuis le lecteur) et que la musique est permise ;
// gardés hors ligne dans le cache « apl-sons-1 » sur le web ; libérés 3 min après la sortie. Changer un fichier = monter APLM.V.
// Dans le lobby (demandé, v2121) : la musique du jeu de la grande bulle. APLM.theme(jeu) choisit laquelle des trois joue ; elle continue
// sans coupure du lobby au niveau et au retour (l'arrêt attend 40 ms : nv() coupe toujours la musique avant que la page suivante la redemande).
// D'une musique à l'autre : la première s'éteint en 0,4 s, la suivante entre à 0,5 s, tout doucement. Jamais deux ensemble.
// Tant que les sons ne sont pas lus, rien ne joue ; s’ils ne se lisent pas, la musique de fond de l’appli revient (nouvel essai au niveau suivant).
window.APLM = (() => {
  const V = 1,
    P = {},
    N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
    n = (s) => (typeof s === "number" ? s : N[s[0]] + (s[1] === "#" ? 1 : s[1] === "b" ? -1 : 0) + 12 * (+s[s.length - 1] + 1));

  /* ---------- écriture ----------
     Tout se compte en croches. « F#5/3 » = fa dièse, 3 croches ; « r/2 » = silence ; « | » = barre de mesure.
     Accord : nom → notes tenues par le fond, du grave à l'aigu (la première est la basse). */

  const lire = (s) =>
      s.split("|").map((b) => {
        let i = 0;
        return b
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((x) => {
            const [a, d = "1"] = x.split("/"),
              e = [i, a === "r" ? null : n(a), +d];
            i += +d;
            return e;
          })
          .filter((e) => e[1] !== null);
      }),
    acc = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.split(" ").map(n)])),
    /* une phrase de 8 mesures : elle s'ouvre, culmine vers la 6e, puis se repose */
    ARC = [0.84, 0.92, 1, 0.9, 0.98, 1.1, 1.02, 0.84],
    /* deuxième note de la contrebasse : une autre note de l'accord, la quinte si elle y est */
    quinte = (A) => {
      const c = A.map((x) => x % 12);
      let q = null;
      for (let x = 43; x < 56; x++) c.includes(x % 12) && x % 12 !== A[0] % 12 && (q === null || Math.abs(Math.abs(x - A[0]) - 6) < Math.abs(Math.abs(q - A[0]) - 6)) && (q = x);
      return q;
    },
    /* sons d'un accord étalés sur deux ou trois octaves, pour les arpèges : k = 0 (basse), 1, 2… */
    etale = (A, bas, haut) => {
      const c = [...new Set(A.map((x) => x % 12))],
        R = [];
      for (let x = bas; x <= haut; x++) c.includes(x % 12) && R.push(x);
      return R;
    };

  /* où est chaque note dans les fichiers : [hauteur (midi), début (s), durée (s)] ; pour le fond : [hauteur, début, fin de la boucle] */
  const TABLE = {
    fond: {
      cordes: [[43, 0.15, 2.9], [49, 3.25, 6.0], [54, 6.35, 9.1], [59, 9.45, 12.2], [64, 12.55, 15.3], [69, 15.65, 18.4]],
      souffle: [[50, 18.75, 20.95], [56, 21.3, 23.5], [62, 23.85, 26.05], [68, 26.4, 28.6]],
      basse: [[38.08, 28.83, 1.9], [44.06, 30.76, 1.6], [52.01, 32.39, 1.5]],
    },
    vents: {
      flute: [[63.97, 0.03, 2.5], [68.99, 2.56, 2.5], [75.99, 5.09, 2.5]],
      clarinette: [[62.05, 7.62, 2.6], [65.01, 10.25, 2.6], [70.05, 12.88, 2.6], [74.03, 15.51, 2.6]],
    },
    tuyaux: {
      harpe: [[44.95, 0.03, 1.9], [54.91, 1.96, 1.9], [61.87, 3.89, 1.8], [64.98, 5.72, 1.7], [75.87, 7.45, 1.4]],
      marimba: [[55.0, 8.88, 1.2], [65.0, 10.11, 1.1], [72.04, 11.24, 0.9]],
    },
    familles: {
      kalimba: [[65.4, 0.03, 1.2], [67.17, 1.26, 1.5], [75.34, 2.79, 1.3]],
      pizz: [[59.0, 4.12, 0.7], [62.01, 4.85, 0.7], [69.06, 5.58, 0.7], [71.99, 6.31, 0.7]],
    },
    voisins: {
      piano: [[42.9, 0.03, 2.4], [52.99, 2.46, 2.2], [61.01, 4.69, 2.1], [69.03, 6.82, 1.9], [75.02, 8.75, 1.7]],
      vibra: [[64.0, 10.48, 2.4], [71.0, 12.91, 2.2], [77.0, 15.14, 1.9]],
    },
  };

  /* ---------- le temps ----------
     Un musicien ne joue pas au métronome : il ralentit d'un cheveu avant chaque nouvelle partie et respire au milieu des phrases. */
  const TEMPS = {};
  function temps(id) {
    if (TEMPS[id]) return TEMPS[id];
    const M = P[id],
      b = (M.t * 30) / M.bpm,
      X = [0];
    for (let m = 0; m < M.mesures; m++) {
      const fin = M.sections.includes((m + 1) % M.mesures) || m === M.mesures - 1,
        avant = M.sections.includes((m + 2) % M.mesures);
      X.push(X[m] + b * (fin ? 1.05 : avant ? 1.015 : (m & 3) === 3 ? 1.012 : (m & 3) === 1 ? 0.99 : 0.997));
    }
    return (TEMPS[id] = X);
  }
  const alea = (g) => () => ((g = (g * 1664525 + 1013904223) >>> 0), g / 4294967296);

  /* ---------- la partition des musiciens de devant ----------
     une mesure prête à jouer : [{ t, i, n, v, d, c, l (liée à la précédente) }] */
  const CHANTE = { flute: 1, clarinette: 1 },
    ECART = { basse: 0.006, harpe: 0.009, piano: 0.009, marimba: 0.012, pizz: 0.013, kalimba: 0.012, vibra: 0.012, flute: 0.018, clarinette: 0.018 };
  function notes(id, m, tour = 0) {
    const M = P[id],
      X = temps(id),
      cr = (X[m + 1] - X[m]) / M.t,
      r = alea(m * 7919 + tour * 104729 + M.bpm),
      O = [],
      /* chaque musicien a son humeur du moment : un peu en avance ou en retard, un peu plus fort ou plus doux, pendant toute une mesure */
      H = {},
      humeur = (i) => H[i] || (H[i] = [(r() - 0.5) * 0.012, 0.95 + 0.1 * r()]);
    M.mes(m, tour, {
      note(i, ins, x, v, d, c) {
        const [a, f] = humeur(ins),
          e = i % 1 ? 0 : i & 1 ? M.lilt || 0 : 0;
        O.push({ t: Math.max(0, (i + e) * cr + a + (CHANTE[ins] ? 0.012 : 0) + (r() + r() - 1) * ECART[ins]), i: ins, n: x, v: v * f * (0.92 + 0.16 * r()), d: d * cr, c });
      },
    });
    /* jamais la même note deux fois au même moment : la plus en vue reste */
    const poids = (e) => e.v * ({ flute: 3, clarinette: 2.6, vibra: 2, kalimba: 1.5 }[e.i] || 1),
      G = [];
    O.sort((a, b) => poids(b) - poids(a));
    O.forEach((e) => {
      /* pas de note qui frotte (demi-ton ou triton) contre une voix plus en vue qui attaque au même moment */
      if (G.some((g) => Math.abs(g.t - e.t) < 0.1 && (g.n === e.n || [1, 11].includes(Math.abs(g.n - e.n)) || (Math.abs(g.n - e.n) === 6 && !(CHANTE[g.i] && CHANTE[e.i]))))) return;
      /* ni la même note redite par un accompagnement pendant qu'une autre la tient */
      if (G.some((g) => g.n === e.n && e.t > g.t && e.t < g.t + Math.min(g.d, 0.8) && e.i !== g.i && !CHANTE[e.i])) return;
      G.push(e);
    });
    G.sort((a, b) => a.t - b.t);
    /* souffle : une note qui en suit une autre de près est liée, sauf si c'est la même (elle est redite) */
    for (const i in CHANTE) {
      const L = G.filter((e) => e.i === i);
      L.forEach((e, j) => {
        const q = L[j + 1];
        if (q && q.t - e.t - e.d < 0.09) (q.n === e.n ? (e.d = q.t - e.t - 0.09) : ((e.d = q.t - e.t), (q.l = 1), (e.s = 1)));
        else e.d *= 0.94;
      });
    }
    return G;
  }

  /* ---------- le fond ----------
     Cordes et bois tenus, toujours là. Une note commune à deux accords ne s'arrête pas : seules les autres voix bougent. */
  const FOND = {};
  function fond(id) {
    if (FOND[id]) return FOND[id];
    const M = P[id],
      X = temps(id),
      R = [],
      quand = (m, i) => X[m] + ((X[m + 1] - X[m]) * i) / M.t;
    let tenues = [];
    M.accords.forEach((B, m) =>
      B.forEach(([i, A]) => {
        const t = quand(m, i),
          reste = [];
        tenues.forEach((e) => (A.includes(e.n) && t - e.t < 9 ? reste.push(e) : (e.d = t - e.t)));
        A.forEach((x, k) => {
          if (reste.some((e) => e.n === x)) return;
          const e = { t, m, n: x, k: k ? 1 + ((k - 1) % 4) : 0 };
          R.push(e);
          reste.push(e);
        });
        tenues = reste;
      }),
    );
    tenues.forEach((e) => (e.d = X[M.mesures] - e.t));
    return (FOND[id] = R);
  }

  /* ---------- la pièce : petite, chaleureuse, sans queue ---------- */
  function piece(sr) {
    const L = Math.round(sr * 0.8),
      o = [new Float32Array(L), new Float32Array(L)];
    let e = 0;
    o.forEach((c, k) => {
      const r = alea(77 + k * 1301),
        q = 1 - Math.exp((-2 * Math.PI * 2100) / sr);
      let a = 0,
        b = 0;
      for (let i = 0; i < L; i++) {
        const t = i / sr;
        a += q * (r() * 2 - 1 - a);
        b += q * (a - b);
        c[i] = b * (t < 0.011 ? 0 : Math.min(1, (t - 0.011) / 0.012) * 10 ** (-3 * (t / 0.8)) * Math.min(1, (0.8 - t) / 0.05));
        e += c[i] * c[i];
      }
    });
    const k = 1 / Math.sqrt(e / 2);
    o.forEach((c) => c.forEach((x, i) => (c[i] = x * k)));
    return o;
  }

  /* dosage : instruments, clarté (coupe-haut à pleine force), pièce, niveau de chaque musique (même force que les autres de Calmos, v2039) */
  const NI = { cordes: 0.17, souffle: 0.155, basse: 0.62, flute: 0.74, clarinette: 0.74, harpe: 0.66, marimba: 0.78, kalimba: 0.72, pizz: 0.6, piano: 0.8, vibra: 0.72 },
    CLAR = { basse: 1500, flute: 2600, clarinette: 2600, harpe: 3000, marimba: 2400, kalimba: 2400, pizz: 2400, piano: 2600, vibra: 2600 },
    PIECE = 0.09,
    NV = { tuyaux: 0.61, familles: 0.66, voisins: 0.76 },
    COTE = { cordes: [0, -0.55, 0.5, -0.25, 0.3], souffle: [0, 0.45, -0.4, 0.15, -0.1] },
    FICHIERS = { tuyaux: ["fond", "vents", "tuyaux"], familles: ["fond", "vents", "familles"], voisins: ["fond", "voisins"] };

  /* ---------- les sons ---------- */
  const SONS = {}, // fichier → AudioBuffer (ou la promesse de sa lecture), partagés par les trois musiques
    OU = {}, // instrument → fichier
    JEUX = [];
  for (const f in TABLE) for (const i in TABLE[f]) OU[i] = f;
  let PC = null; // la pièce, la même pour les trois
  const pret = (id) => FICHIERS[id].every((f) => SONS[f] && SONS[f].duration);
  /* la note enregistrée la plus proche ; quand deux conviennent, l'une puis l'autre, pour ne jamais entendre deux fois la même */
  const TOURNE = {};
  function choisir(i, x) {
    const G = TABLE[OU[i]][i].slice().sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x));
    if (G[1] && Math.abs(G[1][0] - x) - Math.abs(G[0][0] - x) < 2.5) return G[(TOURNE[i + x] = 1 - (TOURNE[i + x] || 0))];
    return G[0];
  }
  /* fichier compressé : dans l'appli il est déjà sur l'appareil ; sur le web il est gardé pour jouer hors ligne (sw.js ne garde pas les sons) */
  async function octets(f) {
    const u = "musiques/poissons/" + f + ".ogg?v=" + V,
      natif = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
    let c = null,
      r = null;
    if (!natif && window.caches)
      try {
        c = await caches.open("apl-sons-1");
        r = await c.match(u);
      } catch (e) {}
    if (!r) {
      r = await fetch(u);
      if (!r.ok) throw Error(u);
      if (c)
        try {
          /* une seule version de chaque fichier */
          for (const k of await c.keys()) k.url.includes("/" + f + ".ogg") && (await c.delete(k));
          await c.put(u, r.clone());
        } catch (e) {}
    }
    return r.arrayBuffer();
  }
  const charger = (id) =>
    Promise.all(
      FICHIERS[id].map(
        (f) =>
          SONS[f] ||
          (SONS[f] = octets(f)
            .then(
              (b) =>
                new Promise((ok, ko) => {
                  const q = AM.decodeAudioData(b, ok, ko);
                  q && q.catch && q.catch(() => {});
                }),
            )
            .then((b) => (SONS[f] = b))
            .catch((e) => {
              delete SONS[f];
              throw e;
            })),
      ),
    );
  /* ≈ 12 Mo décodés pour un jeu : rendus 3 minutes après la sortie */
  let libre = 0;
  function liberer() {
    clearTimeout(libre);
    libre = setTimeout(() => JEUX.some((j) => j.on) || Object.keys(SONS).forEach((f) => delete SONS[f]), 18e4);
  }

  function jeu(id, partition) {
    const S = (P[id] = partition),
      X = temps(id);
    const J = {
      on: !1,
      lit: 0, // sons en cours de lecture
      L: null,
      S: null,
      T: 0,
      m: 0,
      tour: 0,
      nx: 0,
      off: 0,
      fin: 0, // arrêt en attente
      file: [],
      build() {
        const a = AM,
          out = a.createGain(),
          bus = a.createGain(),
          cv = a.createConvolver(),
          wet = a.createGain(),
          b = PC || (PC = a.createBuffer(2, Math.round(a.sampleRate * 0.8), a.sampleRate));
        PC.pret || (piece(a.sampleRate).forEach((c, i) => b.getChannelData(i).set(c)), (PC.pret = 1));
        cv.normalize = !1;
        cv.buffer = b;
        wet.gain.value = PIECE;
        out.gain.value = 0;
        bus.connect(out);
        bus.connect(cv);
        cv.connect(wet);
        wet.connect(out);
        out.connect(mgm);
        this.L = { out, bus };
      },
      /* une séance d'écoute = un gain à elle : à l'arrêt elle s'éteint d'un bloc, jamais deux séances mêlées */
      seance() {
        const g = AM.createGain(),
          Z = { g, src: new Set(), cotes: new Map(), neuf: 1 };
        g.connect(this.L.bus);
        for (const i of ["cordes", "souffle"]) {
          const f = AM.createBiquadFilter(),
            v = AM.createGain();
          f.type = "lowpass";
          f.Q.value = -3;
          f.frequency.value = 1900;
          v.gain.value = S.fond(this.m)[i === "cordes" ? 0 : 1];
          v.connect(f);
          f.connect(g);
          Z[i] = { f, v, p: COTE[i].map((c) => this.pan(c, v)) };
        }
        this.S = Z;
      },
      fermer() {
        const Z = this.S;
        this.S = null;
        this.file = [];
        if (!Z) return;
        const n = AM.currentTime;
        Z.g.gain.setTargetAtTime(0, n, 0.16);
        Z.src.forEach((s) => s.stop(n + 0.7));
        setTimeout(() => Z.g.disconnect(), 1500);
      },
      pan(c, vers) {
        const p = AM.createStereoPanner ? AM.createStereoPanner() : AM.createGain();
        p.pan && (p.pan.value = c);
        p.connect(vers);
        return p;
      },
      cote(c) {
        const Z = this.S,
          k = Math.round(c * 10) / 10;
        Z.cotes.has(k) || Z.cotes.set(k, this.pan(k, Z.g));
        return Z.cotes.get(k);
      },
      source(i, x, cents) {
        const s = AM.createBufferSource(),
          G = choisir(i, x);
        s.buffer = SONS[OU[i]];
        s.playbackRate.value = 2 ** ((x - G[0] + cents / 100) / 12);
        this.S.src.add(s);
        return [s, G];
      },
      /* une note de devant */
      jouer(e) {
        const Z = this.S,
          t = Math.max(e.T, AM.currentTime),
          [s, G] = this.source(e.i, e.n, 0),
          ta = s.playbackRate.value,
          g = AM.createGain(),
          f = AM.createBiquadFilter(),
          v = e.v * NI[e.i],
          lie = CHANTE[e.i] && e.l,
          saut = lie ? 0.09 : 0,
          long = (G[2] - saut) / ta,
          d = Math.min(e.d, Math.max(0.12, long - 0.3));
        f.type = "lowpass";
        f.Q.value = -3;
        f.frequency.value = CLAR[e.i] * (0.5 + 0.7 * Math.min(1, e.v));
        if (CHANTE[e.i]) {
          /* le souffle : la note s'ouvre, puis se pose */
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(v * 0.82, t + (lie ? 0.05 : 0.03));
          d > 0.5 && g.gain.linearRampToValueAtTime(v, t + d * 0.4);
          g.gain.linearRampToValueAtTime(v * (e.s ? 0.86 : 0.7), t + d);
          g.gain.setTargetAtTime(0, t + d, e.s ? 0.045 : 0.1);
        } else {
          g.gain.value = v;
          g.gain.setTargetAtTime(0, t + d, 0.16);
        }
        s.connect(f);
        f.connect(g);
        g.connect(this.cote(e.c));
        s.start(t, G[1] + saut, G[2] - saut);
        s.stop(t + Math.min(long, d + 1.2));
        s.onended = () => (Z.src.delete(s), g.disconnect());
      },
      /* une voix du fond : une boucle qui entre et sort lentement */
      tenir(e, i) {
        const Z = this.S,
          fin = e.T + e.d,
          t = Math.max(e.T - 0.12, AM.currentTime),
          [s, G] = this.source(i, e.n, (((e.n * 7 + e.k * 5) % 7) - 3) * 1.1),
          g = AM.createGain(),
          l = G[2] - G[1],
          v = NI[i] * (e.k ? 1 : 1.15) * (e.n > 64 ? 0.8 : 1),
          a = i === "cordes" ? 0.55 : 0.85;
        s.loop = !0;
        s.loopStart = G[1];
        s.loopEnd = G[2];
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + a);
        g.gain.setTargetAtTime(0, Math.max(t + a, fin - 0.05), 0.3);
        s.connect(g);
        g.connect(Z[i].p[e.k]);
        s.start(t, G[1] + l * ((e.n * 0.37 + e.k * 0.23 + e.m * 0.11) % 1));
        s.stop(fin + 2);
        s.onended = () => (Z.src.delete(s), g.disconnect());
      },
      tick() {
        const n = AM.currentTime,
          loin = document.hidden ? 2.4 : 0.8; // appli en arrière-plan : les minuteries sont ralenties, on prévoit plus loin
        /* première mesure, ou retour après une pause : nouvelle séance à la mesure prévue, sans rattraper les notes manquées */
        if (!this.S || this.nx < n + 0.02) {
          const d = this.S ? 0.15 : 0.6; // la musique d'avant a le temps de s'éteindre
          this.fermer();
          this.seance();
          this.nx = n + d;
        }
        const Z = this.S;
        while (this.nx < n + loin) {
          const m = this.m,
            o = this.nx - X[m],
            F = S.fond(m);
          for (const e of notes(id, m, this.tour)) this.file.push({ ...e, T: this.nx + e.t });
          for (const e of fond(id))
            if (e.m === m || (Z.neuf && e.m < m && e.t + e.d > X[m] + 0.3)) {
              const T = Math.max(o + e.t, this.nx),
                q = { ...e, T, d: o + e.t + e.d - T };
              this.file.push({ ...q, fond: "cordes" });
              e.n > 46 && this.file.push({ ...q, fond: "souffle" });
            }
          /* le fond s'épaissit et s'éclaire avec la musique */
          ["cordes", "souffle"].forEach((i, k) => {
            Z[i].v.gain.setTargetAtTime(F[k], this.nx, 1.1);
            Z[i].f.frequency.setTargetAtTime(1300 + 700 * F[k], this.nx, 1.4);
          });
          Z.neuf = 0;
          this.file.sort((a, b) => a.T - b.T);
          this.nx = o + X[m + 1];
          ++this.m >= S.mesures && ((this.m = 0), this.tour++);
        }
        while (this.file.length && this.file[0].T < n + loin - 0.1) {
          const e = this.file.shift();
          e.fond ? this.tenir(e, e.fond) : this.jouer(e);
        }
      },
      loop() {
        clearTimeout(this.T);
        if (!this.on) return;
        /* le contexte audio n'existe qu'après un premier toucher ; les sons ne sont lus que si la musique est permise */
        if (void 0 !== AM && AM && void 0 !== mgm && mgm && prefs().music) {
          if (!pret(id)) this.lire();
          else if (!document.hidden || bgOn()) {
            this.L || (this.build(), this.vol(!0));
            this.tick();
          }
        }
        this.T = setTimeout(() => this.loop(), 110);
      },
      lire() {
        if (this.lit) return;
        this.lit = 1;
        charger(id).then(
          () => ((this.lit = 0), this.on && this.loop()),
          () => ((this.lit = 0), this.set(!1)), // illisible (hors ligne au premier essai…) : la musique de l'appli reprend
        );
      },
      vol(e) {
        if (!this.L || void 0 === AM || !AM || (e && this.fin)) return;
        this.L.out.gain.setTargetAtTime(e && this.on ? NV[id] : 0, AM.currentTime, e ? (this.on ? 0.02 : 0.25) : 0.08);
      },
      set(e) {
        if ((e = !!e) === this.on) return;
        this.on = e;
        if (e) {
          clearTimeout(libre);
          if (this.fin) this.fin = clearTimeout(this.fin) || 0; // redemandée tout de suite : elle ne s'est pas arrêtée
          else {
            /* on reprend où on en était si on revient vite, sinon au début */
            Date.now() - this.off > 45e3 && ((this.m = 0), (this.tour = 0));
            this.nx = 0;
          }
          this.loop();
        } else {
          clearTimeout(this.T);
          this.fin = setTimeout(() => {
            this.fin = 0;
            this.off = Date.now();
            this.fermer();
            this.vol(prefs().music);
            liberer();
          }, 40);
        }
        this.vol(prefs().music);
        "function" == typeof apply && apply();
      },
    };
    J.id = id;
    JEUX.push(J);
    return J;
  }
  /* la musique d'un des trois jeux (dans son lobby ou en jeu), ou aucune ; le lecteur de musique passe avant. Le jeu quitté s'arrête d'abord */
  function theme(g) {
    const q = PLK && !PLPA ? PLK : g;
    JEUX.forEach((j) => j.id === q || j.set(!1));
    JEUX.forEach((j) => j.id === q && j.set(!0));
  }

  return { V, P, TABLE, FICHIERS, SONS, NV, ecrire: { n, lire, acc, ARC, quinte, etale }, notes, fond, temps, jeu, theme, joue: () => JEUX.some((j) => j.on) };
})();
