(function () {
  "use strict";
  const J = JSON.stringify,
    PE = ["🤿", "🐠", "🦀", "🐙", "🐢", "🦈"],
    A31 = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const GN = {
    carcache: "Carcaché",
    chess: "Échecs",
    scrabble: "Motuiles",
    draughts: "Dames",
    hoho: "Hoho",
    airhockey: "Air hockey",
    billard: "Billard",
    avb: "Quiz À vos bulles",
    cz: "100 Zeni ont dit",
  };
  /* un salon ouvert par une ancienne version peut encore porter Galacfish (course en ligne retirée en v2049) */
  const rmNom = (g) => GN[g] || (ALL.find((e) => e.id === g) || {}).n || "Calmos";
  const RMX = {
    carcache: 6,
    draughts: 2,
    chess: 2,
    scrabble: 2,
    hoho: 4,
    airhockey: 2,
    billard: 2,
    avb: 8,
    cz: 8,
  };
  /* cartes de Noël : décorations au lieu des animaux marins (skin de Noël) */
  const CCEX = ["❄️", "⭐", "🔔", "🍬", "🧦", "🎁", "🕯️", "🍪", "⛄", "🦌", "🎄", "🛷", "🎅"];
  const CCE = ["🐚", "🦐", "🐠", "🐡", "🦀", "🐙", "🦑", "🐢", "🦈", "🐬", "🐳", "🐋", "🦞"];
  const CCL = [
    ["Récif", "🦐", 3, [["Crevette", "🦐", 0]], 8],
    ["Anémone", "🐠", 3, [["Poisson-clown", "🐠", 1]], 10],
    ["Lagon", "🐢", 5, [["Tortue", "🐢", 1]], 14],
    [
      "Algues",
      "🦑",
      5,
      [
        ["Calamar", "🦑", 1],
        ["Crevette", "🦐", 0],
      ],
      18,
    ],
    ["Grotte", "🐙", 5, [["Poulpe", "🐙", 2]], 22],
    ["Épave", "🦈", 9, [["Requin", "🦈", 2]], 30],
    [
      "Fosse",
      "🐡",
      9,
      [
        ["Poisson-lune", "🐡", 2],
        ["Calamar", "🦑", 2],
        ["Requin", "🦈", 1],
      ],
      40,
    ],
    ["Abysses", "🐋", 9, [["Baleine", "🐋", 3]], 60],
  ];
  const LVN = ["Débutant", "Moyen", "Fort", "Expert"];
  const AVS = ["🤿", "🐠", "🦀", "🐙", "🐢", "🦈", "🐬", "🦑", "🐡", "🦞"],
    myAv = () => st.get("cc:av", "🤿");
  const CCP = [
      ["Requin", "🦈"],
      ["Poulpe", "🐙"],
      ["Baleine", "🐋"],
      ["Calamar", "🦑"],
      ["Poisson-lune", "🐡"],
      ["Tortue", "🐢"],
      ["Homard", "🦞"],
    ],
    CCN = ["Fosse", "Épave", "Banc noir", "Dorsale", "Tempête", "Gouffre", "Récif noir"];
  const ccLvl = (i) => {
    if (i < CCL.length) return CCL[i];
    const k = i - CCL.length,
      n = 1 + (k % 3),
      o = [];
    for (let j = 0; j < n; j++) {
      const q = CCP[(k + j * 2) % 7];
      o.push([q[0], q[1], j ? 2 : 3]); // v1992 : un Expert mène, les autres sont Forts
    }
    return [CCN[k % 7] + " " + (Math.floor(k / 7) + 2), CCP[k % 7][1], 9, o, 60 + 5 * Math.min(k, 40)];
  };
  const RM = {
    env: null,
    r: null,
    code: "",
    unsub: null,
    hb: null,
    cd: null,
    scr: "",
    gOpen: "",
    tries: 0,
    go: 0,
  };
  const CC = {
    S: null,
    me: 0,
    on: null,
    meta: null,
    pv: null,
    tm: null,
    mt: null,
    mo: 0,
    paid: 0,
    fm: 0,
    q: 0,
    cfg: { n: 1, lv: 1, H: 3 },
  };
  const shuf = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const ex = (d) => (typeof d.exists === "function" ? d.exists() : !!d.exists);
  const rd = (d) => {
    try {
      return ex(d) ? JSON.parse(d.data().j) : null;
    } catch (e) {
      return null;
    }
  };
  const tone = (f, d) => {
    try {
      typeof sfx === "function" && sfx(f, d || 0.1);
    } catch (e) {}
  };
  const vb = (n) => {
    try {
      navigator.vibrate && navigator.vibrate(n);
    } catch (e) {}
  };
  const myName = () => {
    const m = st.get("soc:me", null);
    return String((m && m.name) || "Toi").slice(0, 16);
  };

  /* ───────── Musique ───────── */
  (function () {
    const mk = () => {
      if (typeof bkMu !== "object") return null;
      return Object.assign({}, bkMu, {
        on: !1,
        L: null,
        T: 0,
        s: 0,
        t: 0,
        rep: 0,
        off: 0,
        nv: 1.29,
        E: 0.3125,
        pz(e, t, a, s, n) {
          const o = AM,
            i = o.createOscillator(),
            r = o.createGain(),
            l = o.createBiquadFilter();
          i.type = "triangle";
          i.frequency.value = e;
          l.type = "lowpass";
          l.frequency.value = 1100;
          r.gain.setValueAtTime(1e-4, t);
          r.gain.exponentialRampToValueAtTime(s, t + 0.03);
          r.gain.exponentialRampToValueAtTime(1e-4, t + a);
          i.connect(l);
          l.connect(r);
          r.connect(n);
          i.start(t);
          i.stop(t + a + 0.05);
        },
        gl(e, t, a, s, n) {
          const o = AM;
          [
            [1, 1, a + 0.5],
            [2.76, 0.08, 0.3],
          ].forEach(([k, v, d]) => {
            const l = o.createOscillator(),
              c = o.createGain();
            l.type = "sine";
            l.frequency.value = e * k;
            c.gain.setValueAtTime(1e-4, t);
            c.gain.exponentialRampToValueAtTime(s * v, t + 0.012);
            c.gain.exponentialRampToValueAtTime(1e-4, t + d);
            l.connect(c);
            c.connect(n);
            l.start(t);
            l.stop(t + d + 0.05);
          });
        },
        tok() {},
        kk(t, v, d) {
          const o = AM.createOscillator(),
            g = AM.createGain();
          o.type = "sine";
          o.frequency.setValueAtTime(95, t);
          o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
          g.gain.setValueAtTime(1e-4, t);
          g.gain.exponentialRampToValueAtTime(v, t + 0.012);
          g.gain.exponentialRampToValueAtTime(1e-4, t + 0.35);
          o.connect(g);
          g.connect(d);
          o.start(t);
          o.stop(t + 0.4);
        },
        build() {
          const A = typeof AM !== "undefined" ? AM : null;
          if (!A || typeof mgm === "undefined" || !mgm || this.L) return;
          const out = A.createGain();
          out.gain.value = 0;
          const lp = A.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.value = 4500;
          lp.connect(out);
          out.connect(mgm);
          const bus = A.createGain();
          bus.connect(lp);
          [
            [0.043, 0.16],
            [0.071, 0.12],
            [0.097, 0.09],
          ].forEach(([dt, g]) => {
            const d = A.createDelay(0.2),
              f = A.createBiquadFilter(),
              w = A.createGain();
            d.delayTime.value = dt;
            f.type = "lowpass";
            f.frequency.value = 1600;
            w.gain.value = g;
            bus.connect(d);
            d.connect(f);
            f.connect(w);
            w.connect(lp);
          });
          const dry = A.createGain();
          dry.connect(lp);
          const SR = A.sampleRate,
            N = SR * 5,
            M = SR,
            raw = new Float32Array(N + M);
          let l = 0;
          for (let i = 0; i < raw.length; i++) {
            l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02;
            raw[i] = l * 3.5;
          }
          const nb = A.createBuffer(1, N, SR),
            c = nb.getChannelData(0);
          for (let i = 0; i < N; i++) c[i] = raw[i];
          for (let i = 0; i < M; i++) {
            const w = i / M;
            c[i] = raw[i] * w + raw[N + i] * (1 - w);
          }
          const ns = A.createBufferSource();
          ns.buffer = nb;
          ns.loop = !0;
          const nl = A.createBiquadFilter();
          nl.type = "lowpass";
          nl.frequency.value = 170;
          nl.Q.value = 0.2;
          const ng = A.createGain();
          ng.gain.value = 0.0144;
          const lf = A.createOscillator(),
            lg = A.createGain();
          lf.frequency.value = 0.07;
          lg.gain.value = 0.0036;
          lf.connect(lg);
          lg.connect(ng.gain);
          ns.connect(nl);
          nl.connect(ng);
          ng.connect(out);
          ns.start();
          lf.start();
          this.L = { out, bus, dry, M: {} };
        },
        hh(t, v, d) {
          const A = AM;
          if (!this.NB) {
            const n = A.createBuffer(1, A.sampleRate * 0.3, A.sampleRate),
              c = n.getChannelData(0);
            for (let k = 0; k < c.length; k++) c[k] = Math.random() * 2 - 1;
            this.NB = n;
          }
          const o = A.createBufferSource(),
            f = A.createBiquadFilter(),
            g = A.createGain();
          o.buffer = this.NB;
          f.type = "highpass";
          f.frequency.value = 7000;
          g.gain.setValueAtTime(1e-4, t);
          g.gain.linearRampToValueAtTime(v, t + 0.006);
          g.gain.exponentialRampToValueAtTime(1e-4, t + 0.07);
          o.connect(f);
          f.connect(g);
          g.connect(d);
          o.start(t);
          o.stop(t + 0.1);
        },
        ep(fq, t, d, v, dst) {
          const A = AM,
            f = A.createBiquadFilter(),
            g = A.createGain();
          f.type = "lowpass";
          f.frequency.value = 1700;
          g.gain.setValueAtTime(1e-4, t);
          g.gain.linearRampToValueAtTime(v, t + 0.018);
          g.gain.exponentialRampToValueAtTime(v * 0.45, t + 0.25);
          g.gain.exponentialRampToValueAtTime(1e-4, t + d);
          [
            ["sine", 1, 1],
            ["sine", 2, 0.12],
          ].forEach(([ty, m, a]) => {
            const o = A.createOscillator(),
              og = A.createGain();
            o.type = ty;
            o.frequency.value = fq * m;
            og.gain.value = a;
            o.connect(og);
            og.connect(f);
            o.start(t);
            o.stop(t + d + 0.05);
          });
          f.connect(g);
          g.connect(dst);
        },
        CD: {
          F: [41, [57, 60, 64]],
          Dm: [38, [57, 60, 65]],
          Gm: [43, [58, 62, 65]],
          C7: [36, [58, 64, 67]],
          Bb: [46, [57, 62, 65]],
          Am: [45, [55, 60, 64]],
        },
        SQ: ["F", "Dm", "Gm", "C7", "F", "Dm", "Gm", "C7", "Bb", "Am", "Gm", "C7", "F", "Dm", "Gm", "C7"],
        MB: {
          a1: [
            [0, 72, 2],
            [2, 69, 1],
            [3, 72, 1],
            [4, 76, 3],
          ],
          a2: [
            [0, 74, 2],
            [2, 72, 1],
            [4, 69, 3],
            [7, 72, 1],
          ],
          a3: [
            [0, 70, 2],
            [2, 74, 1],
            [3, 77, 2],
            [6, 74, 2],
          ],
          a4: [
            [0, 76, 3],
            [4, 72, 2],
            [6, 70, 2],
          ],
          a5: [
            [0, 76, 2],
            [2, 79, 2],
            [4, 77, 2],
            [6, 76, 2],
          ],
          b1: [
            [0, 77, 3],
            [4, 74, 2],
            [6, 72, 2],
          ],
          b2: [
            [0, 76, 3],
            [4, 72, 1],
            [5, 74, 1],
            [6, 76, 2],
          ],
          b3: [
            [0, 74, 2],
            [2, 70, 2],
            [4, 74, 2],
            [6, 77, 2],
          ],
          b4: [
            [0, 76, 4],
            [4, 79, 2],
            [6, 76, 2],
          ],
          a6: [
            [0, 72, 4],
            [4, 76, 2],
            [6, 72, 2],
          ],
        },
        MO: ["a1", "a2", "a3", "a4", "a1", "a2", "a3", "a5", "b1", "b2", "b3", "b4", "a1", "a2", "a3", "a6"],
        tick() {
          const e = this.L,
            A = typeof AM !== "undefined" ? AM : null;
          if (!e || !A) return;
          for (this.t < A.currentTime && (this.t = A.currentTime + 0.2); this.t < A.currentTime + 0.9;) {
            const p = this.s,
              bar = p >> 3,
              k = p & 7,
              E = this.E,
              [r, v] = this.CD[this.SQ[bar]],
              intro = this.rep === 0 && bar < 4,
              T = Math.max(
                A.currentTime + 0.01,
                this.t + (k % 2 ? E * 0.33 : 0) + 0.005 * (Math.random() - 0.5),
              ),
              h = () => 0.9 + 0.2 * Math.random();
            if (k === 0) {
              v.forEach((n, j) => this.ep(this.mf(n), T + 0.014 * j, 3.2 * E, 0.045 * h(), e.bus));
              this.pz(this.mf(r), T, 3.5 * E, 0.22 * h(), e.dry);
              intro || this.kk(T, 0.09, e.dry);
            } else if (k === 5 && bar % 2) {
              v.forEach((n, j) => this.ep(this.mf(n), T + 0.01 * j, 2.2 * E, 0.026 * h(), e.bus));
            } else if (k === 4) {
              this.pz(this.mf(r + 7), T, 2.5 * E, 0.16 * h(), e.dry);
              intro || this.kk(T, 0.05, e.dry);
            }

            k % 2 === 0 && k !== 0
              ? this.hh(T, (k === 2 || k === 6 ? 0.035 : 0.02) * h(), e.dry)
              : k % 2 && !intro && this.hh(T, 0.012 * h(), e.dry);
            if (!intro) {
              const m = this.MB[this.MO[bar]].find((x) => x[0] === k);
              m && this.gl(this.mf(m[1]), T + 0.01, m[2] * E * 1.1, 0.055 * h(), e.bus);
            }
            this.t += E;
            this.s = (p + 1) % 128;
            0 === this.s && this.rep++;
          }
        },
        CH: [
          [38, [62, 66, 69, 73]],
          [43, [62, 66, 67, 71]],
          [47, [62, 66, 69, 71]],
          [45, [61, 64, 66, 71]],
          [38, [62, 66, 69, 73]],
          [43, [62, 66, 71, 74]],
          [40, [64, 67, 71, 74]],
          [45, [61, 64, 69, 73]],
        ],
        PH: [
          [
            [0, 78, 3],
            [4, 81, 2],
            [6, 85, 2],
            [8, 83, 3],
            [12, 81, 3],
          ],
          [
            [0, 83, 2],
            [2, 81, 2],
            [4, 78, 3],
            [8, 74, 2],
            [10, 78, 2],
            [12, 81, 3],
          ],
          [
            [0, 81, 3],
            [4, 78, 2],
            [6, 74, 2],
            [8, 76, 4],
            [14, 78, 2],
          ],
          [
            [0, 73, 2],
            [2, 76, 2],
            [4, 81, 3],
            [8, 85, 2],
            [10, 83, 2],
            [12, 81, 3],
          ],
          [
            [0, 85, 3],
            [4, 83, 2],
            [6, 81, 2],
            [8, 78, 3],
            [12, 81, 3],
          ],
          [
            [0, 86, 2],
            [2, 83, 2],
            [4, 81, 3],
            [8, 78, 2],
            [10, 74, 2],
            [12, 78, 3],
          ],
          [
            [0, 79, 3],
            [4, 83, 2],
            [6, 86, 2],
            [8, 83, 4],
            [14, 79, 2],
          ],
          [
            [0, 85, 2],
            [2, 81, 2],
            [4, 78, 3],
            [8, 81, 3],
            [12, 73, 4],
          ],
        ],
      });
    };
    window.ccMus = (e) => {
      if (typeof ccMu === "undefined" || !ccMu) {
        const m = mk();
        if (!m) return;
        window.ccMu = m;
      }
      ccMu.set(e);
    };
  })();

  /* ───────── Moteur ───────── */
  function ccDeck() {
    const d = [];
    for (let v = 0; v <= 12; v++) for (let k = 0; k < 8; k++) d.push(v);
    for (let k = 0; k < 4; k++) d.push(-5);
    return shuf(d);
  }
  function ccDeal(S) {
    S.deck = ccDeck();
    S.hands = [];
    for (let p = 0; p < S.n; p++) {
      const h = [];
      for (let i = 0; i < 8; i++) h.push({ v: S.deck.pop(), u: 0 });
      shuf([0, 1, 2, 3, 4, 5, 6, 7])
        .slice(0, 2)
        .forEach((i) => (h[i].u = 1));
      S.hands.push(h);
    }
    S.disc = [S.deck.pop()];
    S.turn = (S.hole - 1) % S.n;
    S.ph = "d";
    S.dr = null;
    S.end = -1;
    S.left = 0;
    S.st = "play";
  }
  function ccAvH(p) {
    try {
      const u = p && p.u;
      if (u && typeof socAv === "function" && (u === SO.uid || (SO.P && SO.P[u]))) return socAv(u);
    } catch (x) {}
    return esc((p && p.e) || "");
  }
  function ccNew(pl, H) {
    const S = {
      n: pl.length,
      pl: pl.map((p) => ({ n: p.n, e: p.e, u: p.u || "" })),
      bot: pl.map((p) => (p.lv == null ? -1 : p.lv)),
      H,
      hole: 1,
      tot: pl.map(() => 0),
      hist: [],
      seq: 1,
      gid: Date.now(),
    };
    ccDeal(S);
    return S;
  }
  function ccAcc(S) {
    const C = CC.S;
    if (!C) return !0;
    const a = S.gid || 0,
      b = C.gid || 0;
    if (a !== b) {
      if (a < b) return !1;
      CC.paid = 0;
      CC.gain = 0;
      CC.endT = 0;
      CC.mo = 0;
      return !0;
    }
    return S.seq > C.seq; // seq monte à chaque coup et à chaque manche ; le document peut être en retard sur les liens
  }
  function ccSc(h, all) {
    let t = 0;
    for (let c = 0; c < 4; c++) {
      const a = h[c],
        b = h[c + 4];
      if (a.u && b.u && a.v === b.v) continue;
      if (a.u || all) t += a.v;
      if (b.u || all) t += b.v;
    }
    return t;
  }
  function ccEst(h) {
    let t = 0;
    for (let c = 0; c < 4; c++) {
      const a = h[c],
        b = h[c + 4];
      if (a.u && b.u && a.v === b.v) continue;
      t += (a.u ? a.v : 6) + (b.u ? b.v : 6);
    }
    return t;
  }
  function ccTake(S, f) {
    if (f === "t") {
      S.dr = { v: S.disc.pop(), f: "t" };
    } else {
      if (!S.deck.length) {
        const top = S.disc.pop();
        S.deck = shuf(S.disc);
        S.disc = [top];
      }
      S.dr = { v: S.deck.pop(), f: "d" };
    }
    S.ph = "p";
  }
  function ccEnd(S) {
    const h = S.hands[S.turn];
    if (S.end < 0) {
      if (h.every((c) => c.u)) {
        S.end = S.turn;
        S.left = S.n - 1;
      }
    } else S.left--;
    if (S.end >= 0 && S.left <= 0) return ccFin(S);
    S.turn = (S.turn + 1) % S.n;
    S.ph = "d";
    S.dr = null;
  }
  function ccFin(S) {
    S.hands.forEach((h) => h.forEach((c) => (c.u = 1)));
    const sc = S.hands.map((h) => ccSc(h, 1));
    S.hist.push(sc);
    sc.forEach((x, i) => (S.tot[i] += x));
    S.st = S.hole >= S.H ? "end" : "hole";
    S.dr = null;
  }
  function ccPlace(S, i) {
    const h = S.hands[S.turn],
      o = h[i];
    S.disc.push(o.v);
    h[i] = { v: S.dr.v, u: 1 };
    S.dr = null;
    ccEnd(S);
  }
  function ccFlip(S, i) {
    const h = S.hands[S.turn];
    S.disc.push(S.dr.v);
    h[i].u = 1;
    S.dr = null;
    ccEnd(S);
  }
  function ccNextHole(S) {
    S.hole++;
    ccDeal(S);
  }
  function ccBest(h, v) {
    let b = { i: 0, d: -99 };
    for (let i = 0; i < 8; i++) {
      const g = h.map((c) => c),
        e0 = ccEst(h);
      g[i] = { v, u: 1 };
      const d = e0 - ccEst(g);
      if (d > b.d) b = { i, d };
    }
    return b;
  }
  /* IA (v1992). Niveaux : 0 Débutant (une fois sur deux au hasard), 1 Moyen (glouton, fait des erreurs), 2 Fort (glouton prudent),
     3+ Expert (compte les cartes vues, cherche les paires, évite de donner une carte utile au suivant,
     ne ferme la manche que s'il est devant). Avant v1992 les seuils [0,3,2,1.2,0.6] rendaient Fort/Expert plus faibles que Moyen. */
  const ccTh = (lv) => (lv < 2 ? 1.5 : 3);
  function ccVu(S) {
    const r = {};
    for (let v = 0; v <= 12; v++) r[v] = 8;
    r[-5] = 4;
    S.hands.forEach((h) => h.forEach((c) => c.u && r[c.v]--));
    S.disc.forEach((v) => r[v]--);
    S.dr && r[S.dr.v]--;
    let n = 0,
      t = 0;
    for (const k in r) (r[k] = Math.max(0, r[k])), (n += r[k]), (t += r[k] * k);
    return { r, n, m: n ? t / n : 5.6 };
  }
  function ccEstM(h, m) {
    let t = 0;
    for (let c = 0; c < 4; c++) {
      const a = h[c],
        b = h[c + 4];
      if (a.u && b.u && a.v === b.v) continue;
      t += (a.u ? a.v : m) + (b.u ? b.v : m);
    }
    return t;
  }
  function ccNote(S, U, h2, don, ferme) {
    const me = S.turn;
    let s = ccEstM(h2, U.m);
    if (S.end < 0 && ferme) {
      const bo = Math.min(...S.hands.map((h, p) => (p === me ? 99 : ccEstM(h, U.m))));
      s += s < bo - 1 ? -3 : 6;
    }
    if (don != null) {
      const hn = S.hands[(me + 1) % S.n];
      let g = don <= 1 ? 3 - don : 0;
      for (let i = 0; i < 8; i++) {
        const c = hn[i],
          o = hn[(i + 4) % 8];
        if (c.u && c.v === don && !(o.u && o.v === don)) g = Math.max(g, c.v + 2);
      }
      s += 0.6 * g;
    }
    return s;
  }
  function ccOpts(S, U, v, pioche) {
    const h = S.hands[S.turn],
      o = [];
    for (let i = 0; i < 8; i++) {
      const g = h.slice();
      g[i] = { v, u: 1 };
      o.push({ i, s: ccNote(S, U, g, h[i].u ? h[i].v : null, g.every((c) => c.u)) });
    }
    if (pioche) {
      const hid = [];
      h.forEach((c, i) => c.u || hid.push(i));
      if (hid.length) {
        let j = hid[0],
          bs = 1e9;
        hid.forEach((i) => {
          const p = h[(i + 4) % 8],
            k = p.u ? p.v : -1;
          k < bs && ((bs = k), (j = i));
        });
        o.push({ i: j, f: 1, s: ccNote(S, U, h, v, hid.length === 1) });
      }
    }
    return o.reduce((a, b) => (b.s < a.s ? b : a));
  }
  function ccAIdraw(S, lv) {
    const h = S.hands[S.turn],
      t = S.disc[S.disc.length - 1];
    if (lv <= 0 && Math.random() < 0.5) return t <= 2 ? "t" : "d";
    if (lv < 3) return ccBest(h, t).d >= ccTh(lv) ? "t" : "d";
    const U = ccVu(S),
      bt = ccOpts(S, U, t, 0).s;
    let e = 0;
    for (const k in U.r) U.r[k] && (e += U.r[k] * ccOpts(S, U, +k, 1).s);
    return bt <= e / U.n - 1.5 ? "t" : "d";
  }
  function ccAIplace(S, lv) {
    const h = S.hands[S.turn],
      v = S.dr.v,
      hid = [];
    h.forEach((c, i) => {
      if (!c.u) hid.push(i);
    });
    const rnd = () => hid[(Math.random() * hid.length) | 0];
    if (lv <= 0 && Math.random() < 0.5) {
      if (S.dr.f === "d" && hid.length && (v > 5 || Math.random() < 0.3)) return { f: 1, i: rnd() };
      return {
        i: hid.length && Math.random() < 0.6 ? rnd() : (Math.random() * 8) | 0,
      };
    }
    if (lv >= 3) {
      const b = ccOpts(S, ccVu(S), v, S.dr.f === "d");
      return b.f ? { f: 1, i: b.i } : { i: b.i };
    }
    const b = ccBest(h, v);
    if (S.dr.f === "d" && hid.length && (b.d < ccTh(lv) || (lv < 2 && Math.random() < 0.3)))
      return { f: 1, i: rnd() };
    return { i: b.i };
  }

  /* ───────── Jeu : affichage ───────── */
  const hue = (v) => (v < 0 ? 48 : 190 - v * 13);
  const cardH = (c, cls, a, k) =>
    `<div class="ccc ${c.u ? "up" : ""} ${cls || ""}" ${a || ""} style="--h:${hue(c.v)};--k:${k || 0}"><div class="cci"><div class="ccb2"></div><div class="ccf"><b>${c.v}</b><i>${typeof xSkOn === "function" && xSkOn("carcache") ? (c.v < 0 ? "🧊" : CCEX[c.v]) : c.v < 0 ? "🦪" : CCE[c.v]}</i></div></div></div>`;
  function ccBubbles() {
    let s = "";
    for (let i = 0; i < 14; i++)
      s += `<span style="left:${(i * 37 + 11) % 100}%;width:${8 + ((i * 7) % 16)}px;height:${8 + ((i * 7) % 16)}px;animation-duration:${9 + ((i * 3) % 9)}s;animation-delay:-${(i * 2.3) % 12}s"></span>`;
    return `<div class="ccbg" aria-hidden="true">${s}</div>`;
  }
  function ccGrid(S, p, mine, fm) {
    const h = S.hands[p],
      pv = CC.pv,
      newH = !pv || pv.hole !== S.hole,
      tm = mine && S.turn === CC.me && S.st === "play" && S.bot[CC.me] < 0,
      pp = mine && S.dr ? ccPaire(h, S.dr.v) : [];
    let s = "";
    for (let i = 0; i < 8; i++) {
      const c = h[i],
        key = c.v + ":" + c.u,
        old = pv && !newH && pv.h[p] && pv.h[p][i];
      let cl = "";
      if (newH) cl = "dl";
      else if (old && old !== key) {
        cl = old.split(":")[0] === String(c.v) && c.u ? "fl" : "dp";
      }
      const col = i % 4,
        o = h[(i + 4) % 8];
      if (c.u && o.u && o.v === c.v) cl += " pr";
      let a = "";
      if (mine && S.pk && S.st === "play" && !CC.on) {
        if (!c.u) {
          a = `data-a="ccC" data-v="${i}"`;
          cl += " can";
        }
      } else if (mine && tm && S.ph === "p") {
        !fm && S.dr && pp.includes(i) && (cl += " pp");
        if (fm) {
          if (!c.u) {
            a = `data-a="ccP" data-v="${i}"`;
            cl += " can";
          }
        } else {
          a = `data-a="ccP" data-v="${i}"`;
          cl += " can";
        }
      }
      s += cardH(c, cl, a, i);
    }
    return s;
  }
  /* E (v1992) : places où la carte v ferait une paire (pas pour 0 et la perle, une paire ne les améliore pas) */
  function ccPaire(h, v) {
    const o = [];
    if (v > 0)
      for (let i = 0; i < 8; i++) {
        const c = h[i],
          p = h[(i + 4) % 8];
        p.u && p.v === v && !(c.u && c.v === v) && o.push(i);
      }
    return o;
  }
  /* D (v1992) : en partie locale, le joueur choisit lui-même ses 2 cartes retournées */
  function ccPick(S) {
    if (CC.on || !S) return;
    const b = S.bot[CC.me];
    if (b != null && b >= 0) return;
    S.hands[CC.me].forEach((c) => (c.u = 0));
    S.pk = 2;
  }
  function ccSnap(S) {
    return {
      hole: S.hole,
      h: S.hands.map((h) => h.map((c) => c.v + ":" + c.u)),
      dt: S.disc.length + ":" + S.disc[S.disc.length - 1],
      dr: S.dr ? S.dr.v : null,
    };
  }
  function ccDraw() {
    const S = CC.S;
    if (!S) return "";
    const me = CC.me,
      pv = CC.pv,
      tm = S.turn === me && S.st === "play" && S.bot[me] < 0 && !S.pk;
    const opp = [];
    for (let p = 0; p < S.n; p++) if (p !== me) opp.push(p);
    const oh = opp
      .map(
        (p) =>
          `<div class="ccop ${S.turn === p && S.st === "play" ? "on" : ""} ${S.bot[p] >= 0 && CC.on ? "bt" : ""}"><div class="cch"><i>${ccAvH(S.pl[p])}</i><b>${esc(S.pl[p].n)}</b><em>${S.tot[p]} · ${ccSc(S.hands[p], 0)}</em></div><div class="ccg4">${ccGrid(S, p, 0)}</div></div>`,
      )
      .join("");
    const top = S.disc[S.disc.length - 1],
      dt = S.disc.length + ":" + top,
      topCl = pv && pv.hole === S.hole && pv.dt !== dt ? "dp" : "";
    const nm = (p) => esc(T(S.pl[p].n)),
      hid = S.hands[me].some((c) => !c.u),
      // B (v1992) : après avoir pioché dans la pioche, toucher la défausse = jeter la carte puis retourner une cachée
      canF = tm && S.ph === "p" && S.dr.f === "d" && hid,
      pk = S.pk && S.st === "play" && !CC.on;
    let msg;
    if (S.st !== "play") msg = S.st === "end" ? T("Fin de la partie") : T("Manche terminée !");
    else if (pk) msg = S.pk > 1 ? T("Choisis 2 cartes à retourner.") : T("Encore une carte à retourner.");
    else if (tm)
      msg =
        S.ph === "d"
          ? T("À toi ! Pioche, ou prends la défausse.")
          : CC.fm
            ? T("Touche une carte cachée pour la retourner.")
            : canF
              ? T("Touche la carte à remplacer, ou la défausse pour la jeter.")
              : T("Touche la carte à remplacer.");
    else
      msg = `${ccAvH(S.pl[S.turn])} ${T(S.ph === "d" ? "{nom} réfléchit…" : "{nom} place sa carte…", { nom: nm(S.turn) })}`;
    if (S.end >= 0 && S.st === "play")
      msg = "🔔 " + T("{nom} a tout retourné ! Dernier tour.", { nom: nm(S.end) }) + " " + msg;
    const canD = tm && S.ph === "d",
      // E (v1992) : la défausse brille si sa carte ferait une paire
      tpp = canD && top !== undefined && ccPaire(S.hands[me], top).length;
    const drw =
      S.dr && !CC.fm
        ? cardH({ v: S.dr.v, u: 1 }, pv && pv.dr !== S.dr.v ? "fy" : "", "", 0)
        : `<div class="ccem">${tm && S.ph === "d" ? "↑" : ""}</div>`;
    const deckC = `<div class="ccc"><div class="cci"><div class="ccb2"></div></div></div>`;
    const dsA = canD ? 'data-a="ccT"' : canF ? 'data-a="ccFm"' : "",
      dsTop =
        canF && CC.fm
          ? cardH({ v: S.dr.v, u: 1 }, "fmv", "", 0)
          : top === undefined
            ? '<div class="ccem" style="width:var(--cw);aspect-ratio:3/4"></div>'
            : cardH({ v: top, u: 1 }, topCl, "", 0),
      dsL = canF ? (CC.fm ? T("Annuler") : T("Jeter ici")) : T("Défausse");
    const hdr = `<div class="vztp"><button class="back" data-a="ccQuit">${CC.q ? "Vraiment quitter ?" : "‹ Quitter"}</button><div class="cchd">${T("Manche {n}/{t}", { n: `<b>${S.hole}</b>`, t: S.H })}</div></div>`;
    const html = `<div class="vzf game">${hdr}<div class="ccs"><div class="ccops n${Math.min(opp.length, 3)}">${oh}</div>
<div class="ccmid"><div class="ccpw"><div class="ccpile ${canD ? "can" : ""}" ${canD ? 'data-a="ccD"' : ""}>${deckC}<span>${S.deck.length}</span></div><small>Pioche</small></div>
<div class="ccdrw">${drw}</div>
<div class="ccpw"><div class="ccpile ${dsA ? "can" : ""} ${tpp ? "pp" : ""} ${CC.fm ? "fm" : ""}" ${dsA}>${dsTop}</div><small>${dsL}</small></div></div>
<p class="ccmsg" role="status">${msg}</p><div class="ccact"></div>
<div class="ccme ${tm ? "on" : ""}"><div class="cch"><i>${ccAvH(S.pl[me])}</i><b>${esc(S.pl[me].n)}</b><em>${T("Total {a} · cette manche {b}", { a: S.tot[me], b: ccSc(S.hands[me], 0) })}</em></div><div class="ccg4">${ccGrid(S, me, 1, CC.fm)}</div></div></div></div>${CC.mo ? ccOv() : ""}`;
    CC.pv = ccSnap(S);
    return html;
  }
  /* Chaque manche terminée compte comme un niveau joué (bouteilles à la mer, profil « N manches · M parties ») ;
     cc:mc = manches, cc:mci = manches déjà comptées (gid:manche), cc:g = parties finies. */
  function ccManche(S) {
    const id = (S.gid || 0) + ":" + S.hole,
      l = st.get("cc:mci", []),
      L = Array.isArray(l) ? l.slice() : [];
    if (L.includes(id)) return;
    L.push(id);
    st.set("cc:mci", L.slice(-40));
    st.set("cc:mc", (Math.floor(+st.get("cc:mc", 0)) || 0) + 1);
    try {
      const b = window.CT && CT.niveauJoue();
      b && CT.visible() && "function" == typeof gToast && gToast("Une bouteille a rejoint tes bouteilles");
    } catch (e) {}
  }
  function ccOv() {
    const S = CC.S,
      end = S.st === "end",
      hostOk = !CC.on || CC.on.host,
      best = Math.min(...S.tot);
    if (!CC.endT) CC.endT = Date.now();
    ccManche(S);
    const gst = () => {
      const wl = 15e3 - (Date.now() - CC.endT);
      if (wl > 0) {
        if (!CC.eT)
          CC.eT = setTimeout(() => {
            CC.eT = null;
            CC.S && CC.S.st !== "play" && ccShow();
          }, wl + 60);
        return "";
      }
      return (
        (RM.bk ? `<button class="btn alt" data-a="rmBack">↩ Retour au salon</button>` : "") +
        `<button class="btn alt" data-a="rmHome">⌂ Accueil</button>`
      );
    };
    const head = `<tr><th></th>${S.pl.map((p) => `<th>${ccAvH(p)}</th>`).join("")}</tr>`;
    const rows = S.hist
      .map((r, i) => `<tr><td>${i + 1}</td>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`)
      .join("");
    const tot = `<tr class="tt"><td>Σ</td>${S.tot.map((x) => `<td class="${x === best && end ? "win" : ""}">${x}</td>`).join("")}</tr>`;
    let btn = "",
      t = end ? T("Fin de la partie") : T("Manche {n} terminée", { n: S.hole });
    if (end) {
      ccPay();
      if (!CC.endT) CC.endT = Date.now();
      const w = S.tot[CC.me] === best;
      t = w ? "🏆 Victoire !" : "Partie terminée";
      const win = S.pl
        .filter((p, i) => S.tot[i] === best)
        .map((p) => ccAvH(p) + " " + esc(T(p.n)))
        .join(", ");
      const M = CC.meta;
      btn = `<p class="note">${w ? T("Bravo !") + " " : ""}${T(S.tot.filter((x) => x === best).length > 1 ? "Vainqueurs :" : "Vainqueur :")} ${win}.${CC.gain ? ` <b>+${CC.gain} 🫧</b>` : ""}</p>`;
      if (M && M.lv != null && w)
        btn += `<button class="btn" data-a="ccLv" data-v="${M.lv + 1}">Niveau suivant ›</button>`;
      if (!CC.on) btn += `<button class="btn alt" data-a="ccAgain">Rejouer</button>`;
      if (CC.on) {
        if (hostOk) {
          btn +=
            `<button class="btn" data-a="ccRe">↻ Rejouer</button>` +
            (RM.bk ? `<button class="btn alt" data-a="rmBack">↩ Retour au salon</button>` : "") +
            `<button class="btn alt" data-a="rmHome">⌂ Accueil</button>`;
        } else {
          btn += `<p class="note">L’hôte choisit la suite…</p>` + gst();
        }
      } else btn += `<button class="btn alt" data-a="ccHub">Menu du jeu</button>`;
    } else
      btn = hostOk
        ? `<button class="btn" data-a="ccNh">Manche suivante ›</button>`
        : `<p class="note">L’hôte lance la manche suivante…</p>` + gst();
    return `<div class="ccov"><div class="glass ccbox"><h2>${t}</h2><table class="cctb">${head}${rows}${tot}</table>${btn}</div></div>`;
  }
  function ccSn(k, t0) {
    try {
      if (typeof AC === "undefined" || !AC || !mg || !prefs().sfx) return;
      if (typeof unCs === "function" && k !== "win" && k !== "hole") {
        const m = {
          deal: ["deal"],
          draw: ["slide"],
          take: ["slide"],
          place: ["slide", "place"],
          flip: ["place"],
        }[k];
        if (m) {
          const w = (t0 || 0) * 1e3;
          unCs(m[0], w);
          m[1] && unCs(m[1], w + 70);
          return;
        }
      }
      const t = AC.currentTime + (t0 || 0) + 0.005,
        nb = AC.createBuffer(1, AC.sampleRate * 0.25, AC.sampleRate),
        d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const N = (ty, f, q, dur, v, sw) => {
        const o = AC.createBufferSource(),
          fl = AC.createBiquadFilter(),
          g = AC.createGain();
        o.buffer = nb;
        fl.type = ty;
        fl.Q.value = q;
        fl.frequency.setValueAtTime(f, t);
        sw && fl.frequency.exponentialRampToValueAtTime(sw, t + dur);
        g.gain.setValueAtTime(1e-4, t);
        g.gain.linearRampToValueAtTime(v, t + Math.min(0.02, dur / 3));
        g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
        o.connect(fl);
        fl.connect(g);
        g.connect(mg);
        o.start(t);
        o.stop(t + dur + 0.02);
      };
      const T = (f, dur, v) => {
        const o = AC.createOscillator(),
          g = AC.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * 0.6, t + dur);
        g.gain.setValueAtTime(1e-4, t);
        g.gain.linearRampToValueAtTime(v, t + 0.008);
        g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
        o.connect(g);
        g.connect(mg);
        o.start(t);
        o.stop(t + dur + 0.02);
      };
      const B = (f, d, w) => setTimeout(() => tone(f, d), (w || 0) + (t0 || 0) * 1e3);
      if (k === "deal") B(520 + (Math.round((t0 || 0) / 0.06) % 7) * 55, 0.07);
      else if (k === "draw") {
        B(420, 0.09);
        B(630, 0.1, 70);
      } else if (k === "flip") {
        B(660, 0.09);
        B(990, 0.14, 75);
      } else if (k === "place") {
        B(560, 0.08);
        B(380, 0.14, 70);
      } else if (k === "take") {
        B(480, 0.08);
        B(720, 0.1, 70);
      } else if (k === "win") {
        [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.4), i * 110));
      } else if (k === "hole") {
        [440, 554, 659].forEach((f, i) => setTimeout(() => tone(f, 0.3), i * 90));
      }
    } catch (e) {}
  }
  function ccSd(a, b) {
    if (!b) return;
    if (!a || a.hole !== b.hole) {
      for (let i = 0; i < 7; i++) ccSn("deal", i * 0.06);
      return;
    }
    if (a.dr == null && b.dr != null) {
      ccSn("draw");
      return;
    }
    if (a.dr != null && b.dr == null) {
      let fl = 0,
        pl = 0;
      b.h.forEach((h, p) =>
        h.forEach((c, i) => {
          const o = a.h[p] && a.h[p][i];
          if (o && o !== c) {
            const [ov, ou] = o.split(":"),
              [nv, nu] = c.split(":");
            nu === "1" && ou === "0" && ov === nv ? fl++ : pl++;
          }
        }),
      );
      pl ? (ccSn("place"), setTimeout(() => ccSn("flip"), 90)) : ccSn("flip");
    }
  }
  function ccRc() {
    const r = (e) => (e ? e.getBoundingClientRect() : null),
      q = (x) => document.querySelector(".vzf.game " + x),
      pl = document.querySelectorAll(".vzf.game .ccpile");
    if (!q(".ccs")) return null;
    return {
      g: [...document.querySelectorAll(".vzf.game .ccg4")].map((c) => [...c.children].map(r)),
      dr: r(q(".ccdrw .ccc")),
      dk: r(pl[0] && pl[0].querySelector(".ccc")),
      ds: r(pl[1] && pl[1].querySelector(".ccc")),
    };
  }
  function ccFly(el, f, dl) {
    if (!el || !f || !el.animate) return;
    const t = el.getBoundingClientRect();
    if (!t.width || !f.width) return;
    const dx = f.left + f.width / 2 - t.left - t.width / 2,
      dy = f.top + f.height / 2 - t.top - t.height / 2,
      sc = f.width / t.width;
    if (Math.abs(dx) + Math.abs(dy) < 4) return;
    el.style.animation = "none";
    el.style.zIndex = 60;
    const a = el.animate(
      [
        { transform: `translate(${dx}px,${dy}px) scale(${sc})`, boxShadow: "0 14px 22px rgba(0,0,0,.45)" },
        {
          transform: `translate(${dx * 0.35}px,${dy * 0.35 - 14}px) scale(${1 + (sc - 1) * 0.35 + 0.08})`,
          boxShadow: "0 18px 26px rgba(0,0,0,.4)",
          offset: 0.55,
        },
        { transform: "none", boxShadow: "0 0 0 rgba(0,0,0,0)" },
      ],
      { duration: 560, delay: dl || 0, easing: "cubic-bezier(.3,.7,.25,1)", fill: "backwards" },
    );
    a.onfinish = a.oncancel = () => {
      el.style.zIndex = "";
    };
  }
  function ccAnim(R, a, b) {
    const gs = [...document.querySelectorAll(".vzf.game .ccg4")],
      pl = document.querySelectorAll(".vzf.game .ccpile"),
      dr = document.querySelector(".vzf.game .ccdrw .ccc"),
      top = pl[1] && pl[1].querySelector(".ccc"),
      gi = (p) => (p === CC.me ? gs.length - 1 : p < CC.me ? p : p - 1);
    let rep = null;
    b.h.forEach((h, p) =>
      h.forEach((c, i) => {
        const o = a.h[p] && a.h[p][i];
        if (o && o !== c) {
          const [ov, ou] = o.split(":"),
            [nv, nu] = c.split(":");
          if (!(nu === "1" && ou === "0" && ov === nv)) rep = [gi(p), i];
        }
      }),
    );
    if (a.dr == null && b.dr != null) {
      ccFly(dr, a.dt !== b.dt ? R.ds : R.dk);
    } else if (a.dr != null && b.dr == null) {
      if (rep) {
        const el = gs[rep[0]] && gs[rep[0]].children[rep[1]];
        ccFly(el, R.dr);
        a.dt !== b.dt && ccFly(top, R.g[rep[0]] && R.g[rep[0]][rep[1]], 80);
      } else a.dt !== b.dt && ccFly(top, R.dr);
    }
  }
  function ccShow() {
    const S = CC.S;
    if (!S) return;
    S.st === "play" && (CC.mo = 0);
    S.st === "play" && (CC.endT = 0);
    const nb = $("#nav");
    nb && (nb.hidden = !0);
    const pv0 = CC.pv && CC.S === CC.pv.S ? CC.pv : CC.pv;
    const R0 = ccRc();
    app.innerHTML = ccDraw();
    try {
      R0 && pv0 && CC.pv && pv0.hole === CC.pv.hole && ccAnim(R0, pv0, CC.pv);
    } catch (e) {}
    ccSd(pv0, CC.pv);
    S.st !== "play" && !CC.sdE && ((CC.sdE = 1), ccSn(S.st === "end" ? "win" : "hole"));
    S.st === "play" && (CC.sdE = 0);
    if (S.st !== "play") {
      if (!CC.mo && !CC.mt)
        CC.mt = setTimeout(() => {
          CC.mt = null;
          CC.mo = 1;
          if (CC.S && CC.S.st !== "play") ccShow();
        }, 1500);
    } else {
      CC.mo = 0;
      clearTimeout(CC.mt);
      CC.mt = null;
    }
  }
  function ccNext() {
    clearTimeout(CC.tm);
    const S = CC.S;
    if (!S || S.st !== "play" || S.pk) return;
    const lv = S.bot[S.turn];
    if (lv < 0) return;
    // C (v1992) : adversaires plus rapides, encore plus quand ils sont nombreux (avant : 1 s et 1,25 s)
    const nb = S.bot.filter((b) => b >= 0).length,
      k = nb >= 3 ? 0.8 : 1;
    if (CC.on && !CC.on.host) return;
    CC.tm = setTimeout(
      () => {
        if (CC.S !== S || S.st !== "play" || S.bot[S.turn] !== lv) return;
        if (S.ph === "d") {
          ccTake(S, ccAIdraw(S, lv));
        } else {
          const m = ccAIplace(S, lv);
          m.f ? ccFlip(S, m.i) : ccPlace(S, m.i);
        }
        ccCommit();
      },
      (S.ph === "d" ? 700 : 850) * k,
    );
  }
  function ccCommit() {
    const S = CC.S;
    S.seq++;
    if (CC.on) {
      S.at = Date.now();
      CC.on.mien = S.seq;
      ccDiffuse(S);
    }
    ccShow();
    ccNext();
  }
  function ccMine() {
    const S = CC.S;
    return S && S.st === "play" && !S.pk && S.turn === CC.me && S.bot[CC.me] < 0 ? S : null;
  }
  BTPS.suivre(() =>
    CC.S && CC.S.st === "play" && !CC.on && document.querySelector("#app .vzf.game") ? "carcache" : "",
  );
  function ccPay() {
    if (CC.paid) return;
    CC.paid = 1;
    const S = CC.S,
      best = Math.min(...S.tot),
      won = S.tot[CC.me] === best,
      M = CC.meta;
    let g = 0;
    st.set("cc:g", st.get("cc:g", 0) + 1);
    won && st.set("cc:w", st.get("cc:w", 0) + 1);
    if (M && M.lv != null) {
      if (won) {
        const p = st.get("cc:p", 0);
        if (M.lv >= p) {
          st.set("cc:p", M.lv + 1);
          g = ccLvl(M.lv)[4];
        } else g = 2;
      }
    } else if (M && M.free) {
      g = won ? 1 : 0;
    } else if (CC.on) {
      g = won ? 6 : 2;
    }
    won && !CC.on && !(M && M.free) && BTPS.verser("carcache", "carcache");
    if (g) scrGain(g);
    CC.gain = g;
  }
  function ccStop() {
    clearTimeout(CC.eT);
    CC.eT = null;
    CC.endT = 0;
    clearTimeout(CC.tm);
    clearTimeout(CC.mt);
    CC.mt = null;
    CC.q = 0;
    CC.fm = 0;
    if (CC.on) {
      const o = CC.on;
      ccSourd(o);
      setTimeout(() => ccCoupe(o), 1500); // le temps que le dernier message parte
    }
    CC.on = null;
    CC.S = null;
    CC.pv = null;
    CC.mo = 0;
  }
  function ccLocal(opps, H, meta) {
    ccStop();
    {
      const o = $("#vzsh");
      o && o.remove();
    }
    CC.meta = meta;
    CC.me = 0;
    CC.paid = 0;
    CC.gain = 0;
    CC.S = ccNew(
      [{ n: myName(), e: myAv(), u: SO.uid || "" }, ...opps.map((o) => ({ n: o[0], e: o[1], lv: o[2] }))],
      H,
    );
    ccPick(CC.S);
    cur = "carcache";
    theme("carcache");
    ccShow();
    ccNext();
    window.scrollTo(0, 0);
  }
  function ccOnline(r) {
    const env = RM.env,
      code = RM.code;
    ccStop();
    RM.unsub && RM.unsub();
    RM.unsub = null;
    clearInterval(RM.hb);
    clearInterval(RM.cd);
    RM.scr = "";
    CC.S = null;
    CC.meta = null;
    CC.paid = 0;
    CC.gain = 0;
    CC.me = r.p.findIndex((p) => p.u === env.uid);
    /* hu = l'hôte du départ ; L = liens de l'hôte { uid: { st, n } } ; st, n1 = lien de l'invité ; un = écoute du document */
    CC.on = {
      db: env.db,
      ref: env.db.collection("cc").doc(code),
      code,
      host: r.h === env.uid,
      uid: env.uid,
      hu: r.h,
      L: {},
      st: 0,
      base: ("cc" + code + ((r.at || 0) % 1e6).toString(36) + "k").toLowerCase(),
    };
    cur = "carcache";
    theme("carcache");
    app.innerHTML = `<div class="top stk"><button class="back" data-a="ccQuit">‹ Quitter</button></div><section class="glass story pt-carcache"><i>🐚</i><h2>Manche en cours…</h2><p>Mise en place de la partie.</p></section>`;
    ccEcoute();
    if (!window.AHNET || !AHNET.dispo()) return;
    if (CC.on.host) r.p.forEach((p, k) => p.u && p.u !== env.uid && ccRelie(p.u, k, 0));
    else CC.me >= 0 && ccRejoint(CC.me, 0);
  }

  /* ───────── Liens directs (v2232) ─────────
     AHNET (games/air-hockey/reseau.js), comme le Duel de clans (games/quiz/cent-zeni.js), pour épargner Firestore.
     La partie commence tout de suite par cc/<CODE> ; pendant ce temps l'hôte se relie à chaque invité, et chacun quitte le
     document dès que son lien s'ouvre. L'hôte fait suivre les coups. Un invité sans lien (réseau fermé, version plus
     vieille) garde le document, et l'hôte l'écrit pour lui. Hôte muet plus de 10 s ou parti : les invités reviennent au
     document. Messages « ctl » : S = état (f = à prendre quoi qu'il en soit), h = battement de l'hôte, q = un invité
     quitte, x = l'hôte quitte. */
  const ccGens = (S) => S.pl.map((p, i) => (p.u && p.u !== CC.on.uid && S.bot[i] < 0 ? p.u : "")).filter(Boolean),
    ccLie = (u) => !!(CC.on.L[u] && CC.on.L[u].st),
    ccTous = () => !!CC.S && ccGens(CC.S).every(ccLie);
  /* un état reçu : une vraie partie où je joue, et rien que des nombres là où l'écran attend des nombres */
  function ccLire(S) {
    try {
      const N = (x) => (Number.isFinite(+x) ? +x : 0),
        C = (c) => ({ v: N(c.v), u: c.u ? 1 : 0 }),
        n = S.pl.length;
      if (n < 2 || n > 8 || S.hands.length !== n || S.bot.length !== n || S.tot.length !== n) return null;
      if (!["play", "hole", "end"].includes(S.st) || !S.hands.every((h) => h.length === 8)) return null;
      if (!S.pl.some((p) => p.u === CC.on.uid)) return null;
      ["n", "H", "hole", "seq", "gid", "turn", "end", "left", "at"].forEach((k) => k in S && (S[k] = N(S[k])));
      if (S.n !== n || !(S.turn >= 0 && S.turn < n)) return null;
      S.pl = S.pl.map((p) => ({ n: String(p.n || ""), e: String(p.e || ""), u: String(p.u || "") }));
      ["bot", "tot", "deck", "disc"].forEach((k) => (S[k] = S[k].map(N)));
      S.hist = S.hist.map((l) => l.map(N));
      S.hands = S.hands.map((h) => h.map(C));
      S.ph = S.ph === "p" ? "p" : "d";
      S.dr = S.dr ? { v: N(S.dr.v), f: S.dr.f === "t" ? "t" : "d" } : null;
      delete S.pk;
      return S;
    } catch (e) {
      return null;
    }
  }
  function ccRecoit(S) {
    CC.on.vu = Date.now();
    CC.S = S;
    ccShow();
    ccNext();
  }
  const ccEcrit = (S, o) => (o || CC.on).ref.set({ j: J(S) }).catch(() => gToast("Connexion instable…"));
  function ccDoc(d) {
    let S = null;
    try {
      S = ccLire(JSON.parse(d.data().j));
    } catch (e) {}
    if (!S) return;
    const o = CC.on;
    if (ccAcc(S)) {
      ccRecoit(S);
      if (o.host) (ccEnvoie(S), ccTous() && ccSourd(o));
    } else if (S.gid === CC.S.gid && S.seq < CC.S.seq && CC.S.seq === o.mien) ccEcrit(CC.S); // mon dernier coup s'est perdu avec le lien
  }
  function ccEcoute() {
    const o = CC.on;
    if (!o || o.un) return;
    o.vu = Date.now();
    o.un = o.ref.onSnapshot(
      (d) => {
        o === CC.on && !(d.metadata || {}).fromCache && ccDoc(d);
      },
      () => o === CC.on && gToast("Connexion perdue"),
    );
  }
  function ccSourd(o) {
    const f = o.un;
    o.un = null;
    try {
      f && f();
    } catch (e) {}
  }
  function ccCoupe(o) {
    try {
      o.n1 && o.n1.fermer();
      for (const u in o.L) o.L[u].n && o.L[u].n.fermer();
    } catch (e) {}
  }
  /* aux invités reliés, sauf celui de qui ça vient */
  const ccEnvoie = (S, sauf) => ccGens(S).forEach((u) => u !== sauf && ccLie(u) && CC.on.L[u].n.envoyerCtl({ t: "S", S }));
  function ccDiffuse(S) {
    const o = CC.on;
    if (o.host) {
      ccEnvoie(S);
      ccTous() ? ccSourd(o) : ccEcrit(S);
    } else {
      o.st && o.n1 && o.n1.envoyerCtl({ t: "S", S });
      (!o.st || o.muet) && ccEcrit(S);
    }
  }
  /* message d'un lien ; u = l'invité (chez l'hôte) */
  function ccEntend(m, u) {
    const o = CC.on;
    if (!m) return;
    if (!u) {
      o.vuH = Date.now();
      if (m.t === "x") {
        // l'hôte quitte : la suite se joue par le document
        const n = o.n1;
        ((o.st = 0), (o.n1 = null), (o.muet = 0));
        n && n.fermer();
        const S = ccLire(m.S);
        S && CC.S && ccAcc(S) && ccRecoit(S);
        return ccEcoute();
      }
      if (o.muet) {
        o.muet = 0;
        ccSourd(o);
        CC.S && o.n1 && o.n1.envoyerCtl({ t: "S", S: CC.S }); // ce qui s'est joué pendant son silence
      }
    } else if (m.t === "q") {
      const S = CC.S,
        i = S ? S.pl.findIndex((p) => p.u === u) : -1;
      if (i < 0 || S.bot[i] >= 0) return;
      S.bot[i] = 1;
      return ccCommit();
    }
    const S = m.t === "S" && ccLire(m.S),
      C = CC.S;
    if (!S) return;
    if (!C || ccAcc(S) || (m.f && !u && (S.seq !== C.seq || S.at !== C.at))) {
      ccRecoit(S);
      if (u) (ccEnvoie(S, u), ccTous() || ccEcrit(S));
    } else if (u && (S.gid !== C.gid || S.seq < C.seq || S.at !== C.at)) CC.on.L[u].n.envoyerCtl({ t: "S", S: C, f: 1 }); // en retard, ou deux coups en même temps : celui de l'hôte compte
  }
  /* hôte : un lien par invité */
  function ccRelie(u, i, essai) {
    const o = CC.on,
      l = (o.L[u] = o.L[u] || { st: 0, n: null });
    AHNET.creer({
      code: o.base + i,
      moi: o.uid,
      ami: u,
      db: o.db,
      libre: 1,
      onOuvert: () => {
        if (o !== CC.on || !l.n) return;
        l.st = 1;
        CC.S && l.n.envoyerCtl({ t: "S", S: CC.S });
        ccTous() && ccSourd(o);
      },
      onCtl: (m) => o === CC.on && l.n && ccEntend(m, u),
      onFermer: (r) => {
        if (o !== CC.on) return;
        ((l.st = 0), (l.n = null));
        if (!CC.S || !ccGens(CC.S).includes(u)) return; // parti : un Zeni a pris sa place
        ccEcoute();
        if (r !== "perdu") return;
        ccEcrit(CC.S);
        essai < 3 && setTimeout(() => o === CC.on && !l.n && ccRelie(u, i, essai + 1), 600);
      },
    })
      .then((n) => (o === CC.on ? (l.n = n) : n.fermer()))
      .catch(() => {});
  }
  /* invité : le lien vers l'hôte */
  function ccRejoint(i, essai) {
    const o = CC.on;
    let ouvert = 0;
    AHNET.rejoindre({
      code: o.base + i,
      moi: o.uid,
      ami: o.hu,
      db: o.db,
      libre: 1,
      attente: essai ? 18000 : 25000,
      onOuvert: () => {
        if (o !== CC.on || !o.n1) return;
        ((ouvert = o.st = 1), (o.vuH = Date.now()), (o.muet = 0));
        ccSourd(o);
        CC.S && o.n1.envoyerCtl({ t: "S", S: CC.S });
      },
      onCtl: (m) => o === CC.on && ccEntend(m),
      onFermer: () => {
        if (o !== CC.on) return;
        ((o.st = 0), (o.n1 = null), (o.muet = 0));
        ccEcoute();
        ouvert && essai < 3 && CC.S && ccGens(CC.S).includes(o.hu) && setTimeout(() => o === CC.on && ccRejoint(i, essai + 1), 800);
      },
    })
      .then((n) => (o === CC.on ? (o.n1 = n) : n.fermer()))
      .catch(() => {});
  }
  /* chaque seconde : l'hôte dit qu'il est là (4 s), l'invité s'en assure (10 s). Sans lien, si rien ne bouge depuis 2 min,
     une relecture du document (avant la v2232 : toutes les 20 s, pour tous) */
  setInterval(() => {
    const o = CC.on,
      t = Date.now();
    if (!o || document.hidden) return;
    if (o.host && t - (o.hb || 0) > 4000) {
      o.hb = t;
      for (const u in o.L) o.L[u].st && o.L[u].n.envoyerCtl({ t: "h" });
    }
    if (o.st && !o.muet && t - o.vuH > 10000) {
      o.muet = 1;
      CC.S && CC.S.seq === o.mien && ccEcrit(CC.S);
      ccEcoute();
    }
    if (o.un && CC.S && t - o.vu > 12e4 && !(CC.S.st === "play" && CC.S.turn === CC.me)) ccRelis();
  }, 1000);
  function ccRelis() {
    const o = CC.on;
    o.vu = Date.now();
    o.ref
      .get()
      .then((d) => o === CC.on && ccDoc(d))
      .catch(() => {});
  }
  /* retour dans l'app : la liaison a pu se figer ; relire une fois */
  let ccCache = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return void (ccCache = Date.now());
    const o = CC.on;
    if (!o) return;
    if (o.un) (ccSourd(o), ccEcoute());
    else if (Date.now() - ccCache > 8000) ccRelis();
  });

  /* ───────── Menu du jeu ───────── */
  const ccNomLv = (n) => n.replace(/^(.*?)( \d+)?$/, (m, a, b) => T(a) + (b || ""));
  function ccLvHtml() {
    const p = st.get("cc:p", 0),
      unl = UNL();
    const lv = CCL.map((l, i) => {
      const ok = unl || i <= p;
      return `<button class="ccl ${ok ? "" : "lk"} ${i < p ? "dn" : ""}" ${ok ? `data-a="ccLv" data-v="${i}"` : "disabled"}><i>${ok ? l[3][0][1] : "🔒"}</i><b>${i + 1}. ${ccNomLv(l[0])}</b><small>${T("{a} manches · {b} adv. · +{c} 🫧", { a: l[2], b: l[3].length, c: l[4] })}</small>${i < p ? "<u>✓</u>" : ""}</button>`;
    }).join("");
    const nx = Math.max(p, CCL.length),
      L = ccLvl(nx);
    const inf =
      unl || p >= CCL.length
        ? `<h3 class="vzh3">Infini ∞</h3><p class="note" style="margin:0 0 8px">Les niveaux continuent sans fin, avec des adversaires de plus en plus redoutables. Niveaux terminés au-delà du huitième : <b>${Math.max(0, p - CCL.length)}</b>.</p><button class="ccl" data-a="ccLv" data-v="${nx}"><i>${L[1]}</i><b>${nx + 1}. ${ccNomLv(L[0])}</b><small>${T("{a} manches · {b} adv. · +{c} 🫧", { a: L[2], b: L[3].length, c: L[4] })}</small></button>`
        : `<h3 class="vzh3">Infini ∞</h3><p class="note" style="margin:0">🔒 Termine les 8 niveaux pour débloquer l’histoire infinie.</p>`;
    return `<div class="ccls">${lv}</div>${inf}`;
  }
  function ccRules() {
    const C = (v, u, c) => cardH({ v, u: u ? 1 : 0 }, c || ""),
      H = () => C(0, 0),
      G = (x) => `<div class="ccg4">${x}</div>`,
      R = (n, t, d, v) =>
        `<div class="vzru"><div class="vzrh"><span>${n}</span><b>${t}</b></div><p>${d}</p><div class="vzrv">${v}</div></div>`,
      lb = (x, l) => `<div class="vzlb">${x}<small>${l}</small></div>`,
      ar = (x) => `<span class="vzar">${x || "➜"}</span>`;
    const board = G([H(), C(4, 1), H(), H(), H(), H(), C(7, 1), H()].join(""));
    return `<div class="vzrules">
${R(1, "Le but", "Chacun a 8 cartes face cachée, en 2 rangées de 4. Au début, tu en <b>retournes deux</b>. Le <b>plus petit total</b> gagne.", `<div class="vzrw">${board}</div>`)}
${R(2, "À ton tour : pioche", "Prends la carte de la <b>pioche</b> (inconnue) ou celle du dessus de la <b>défausse</b> (visible).", `<div class="vzrow">${lb(H(), "Pioche")}<span class="vzor">ou</span>${lb(C(5, 1), "Défausse")}</div>`)}
${R(3, "Remplace une carte", "Pose-la à la place d’une de tes cartes, cachée ou non. L’ancienne carte part à la défausse.", `<div class="vzrow">${lb(C(2, 1), "Ta carte")}${ar()}${lb(H(), "Une des tiennes")}${ar()}${lb(C(2, 1), "Posée !")}</div>`)}
${R(4, "Ou défausse et retourne", "Si tu as pioché dans la <b>pioche</b>, touche la <b>défausse</b> pour la jeter, puis <b>retourne</b> une carte cachée.", `<div class="vzrow">${lb(C(11, 1), "Trop forte")}${ar("🗑")}${lb(H(), "Retourne")}${ar()}${lb(C(3, 1), "Découverte")}</div>`)}
${R(5, "Les paires valent 0", "Deux cartes <b>identiques</b> dans la même colonne s’annulent : elles valent 0 chacune.", `<div class="vzrow"><div class="vzcol">${C(6, 1, "pr")}${C(6, 1, "pr")}<small>= 0 ✨</small></div><div class="vzcol">${C(3, 1)}${C(8, 1)}<small>= 11</small></div></div>`)}
${R(6, "Cartes à connaître", "La <b>perle</b> est la meilleure carte du jeu. Les hautes cartes font mal !", `<div class="vzrow">${lb(C(-5, 1), "Perle : −5")}${lb(C(0, 1), "Zéro")}${lb(C(12, 1), "Douze")}</div>`)}
${R(7, "Fin de manche", "Dès qu’un joueur a <b>tout retourné</b> 🔔, les autres jouent un <b>dernier tour</b>. Puis on compte.", `<div class="vzrw">${G([3, 6, 0, 8, 3, 2, 0, -5].map((v) => C(v, 1)).join(""))}</div>`)}
${R(8, "On compte les points", "Additionne les colonnes : les paires comptent 0.", `<div class="vzrw">${G([3, 6, 0, 8, 3, 2, 0, -5].map((v, i) => C(v, 1, i % 4 === 0 || i % 4 === 2 ? "pr" : "")).join(""))}<div class="vzsum"><span>0</span><span>8</span><span>0</span><span>3</span></div><p class="vzto">Total : <b>11</b></p></div>`)}
<p class="note" style="margin:6px 0 0;text-align:center">Après toutes les manches, le plus petit total gagne 🏆</p></div>`;
  }
  function ccSheet(k) {
    const old = $("#vzsh");
    old && old.remove();
    const c = CC.cfg,
      p = st.get("cc:p", 0);
    let t = "",
      h = "";
    const ch = (a, v, x, on) =>
        `<button class="chc${on ? " on" : ""}" data-a="ccCfg" data-v="${a}:${v}" aria-pressed="${on}">${x}</button>`,
      grp = (l, x) => `<div class="chgr"><div class="chl">${l}</div><div class="chq">${x}</div></div>`;
    if (k === "rules") {
      t = "Les règles";
      h = ccRules();
    } else if (k === "stats") {
      t = "Records";
      h = `<div class="vzstt"><div><b>${p}</b><small>niveaux réussis</small></div><div><b>${st.get("cc:g", 0)}</b><small>parties jouées</small></div><div><b>${st.get("cc:w", 0)}</b><small>victoires</small></div></div>`;
    } else if (k === "av") {
      t = "Ton joueur";
      h = `<p class="note" style="margin:0 0 10px">Ton avatar à la table, visible des autres joueurs.</p><div class="chq">${AVS.map((a) => `<button class="chc${a === myAv() ? " on" : ""}" data-a="ccAv" data-v="${a}" aria-pressed="${a === myAv()}" style="font-size:22px">${a}</button>`).join("")}</div>`;
    } else if (k === "free") {
      t = "Partie libre";
      h = `${grp("Adversaires", [1, 2, 3, 4, 5].map((n) => ch("n", n, n, c.n === n)).join(""))}${grp("Niveau", LVN.map((x, i) => ch("lv", i, x, c.lv === i)).join(""))}${grp("Manches", [1, 3, 5, 9].map((n) => ch("H", n, n, c.H === n)).join(""))}<p class="note" style="margin:6px 0 14px">Sans minuteur : prends ton temps.</p><button class="btn chgo" data-a="ccFree">Commencer la partie</button>`;
    } else if (k === "on") {
      t = "Social";
      h = `<p class="note" style="margin:0 0 12px">Jusqu’à 6 joueurs. Crée un salon, puis invite tes amis ou partage son code, ou entre le code d’un ami.</p><button class="btn chgo" data-a="rmNew" data-v="carcache">${JOUEURS} Créer un salon</button><button class="btn alt" data-a="rmCode">${JOUEURS} Rejoindre avec un code</button><button class="btn alt" data-a="rmQuick">🌐 Contre des inconnus</button>`;
    } else if (k === "lv") {
      t = "Niveaux";
      h = ccLvHtml();
    }
    const d = document.createElement("div");
    d.id = "vzsh";
    d.className = "vzsh";
    d.innerHTML = `<div class="vzsp" role="dialog" aria-label="${t}"><div class="vzsx"><h2>${t}</h2><button data-a="ccShX" aria-label="Fermer">✕</button></div>${h}</div>`;
    d.addEventListener("click", (e) => {
      if (e.target === d) d.remove();
    });
    document.body.appendChild(d);
  }
  function ccHub() {
    setTimeout(() => xSkAdd("carcache", ".vzf.hub"), 250);
    ccStop();
    const o = $("#vzsh");
    o && o.remove();
    cur = "carcache";
    nv("games");
    theme("carcache");
    const nb = $("#nav");
    nb && (nb.hidden = !0);
    const p = st.get("cc:p", 0),
      L = ccLvl(p),
      B = (a, v, i, t, k) =>
        `<button class="vzb" style="--k:${k}" data-a="${a}"${v ? ` data-v="${v}"` : ""}><i>${i}</i><span>${t}</span></button>`;
    app.innerHTML = `<div class="vzf hub"><div class="vzfelt"></div><div class="vztp">${bk("home")}<div class="vzti"><b>Carcaché</b><small>Salon de cartes</small></div><div class="chip">🫧 ${FLX()}</div></div>
<div class="vzmid"><div class="vzst"><div class="vzfan">${[-5, 3, 0, 9, 5].map((v, i) => `<div class="vzfc" style="--r:${(i - 2) * 13}deg;--x:${(i - 2) * 38}px;--d:${(i * 0.35).toFixed(2)}s">${cardH({ v, u: 1 }, "", "", i)}</div>`).join("")}</div><div class="vzname">Carcaché</div><p class="vzsub">Retourne, échange, forme des paires.<br>Le plus petit total gagne.</p></div></div>
<div class="vzbt"><div class="vzhl">${B("ccSh", "rules", "📖", "Règles", "#6fb7ff")}${B("ccSh", "stats", "🏆", "Records", "#ffd36a")}</div>
<div class="vzcn"><button class="vzbig" data-a="ccLv" data-v="${p}">Jouer<small>Niveau ${p + 1}</small></button><button class="vzpill" data-a="ccFree" data-v="q">Rapide<small>1 manche · ${CC.cfg.n} adv.</small></button></div>
<div class="vzhr">${B("ccSh", "free", "🎲", "Libre", "#ff9a6b")}${B("ccSh", "on", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 2 5 5"/></svg>', "Social", "#a98cff")}</div></div></div>`;
    window.scrollTo(0, 0);
  }
  /* ───────── Salons ───────── */
  async function rmEnv() {
    if (RM.env) return RM.env;
    let db = null,
      uid = "";
    try {
      db = await scrDb();
    } catch (e) {}
    if (!db) return null;
    try {
      uid = SO.uid;
      if (!uid) {
        const u = await window.claude.use("user");
        uid = await u.id();
      }
    } catch (e) {}
    if (!uid) return null;
    RM.env = { db, uid, name: myName() === "Toi" ? "Joueur " + uid.slice(0, 3) : myName() };
    return RM.env;
  }
  const rmRef = (c) => RM.env.db.collection("rm").doc(c);
  const rmPut = (c, o) => rmRef(c).set({ j: J(o) });
  /* z = Zeni choisi pour le quiz « À vos bulles ! » (games/quiz/en-ligne.js) */
  const rmMoi = (env) => Object.assign({ u: env.uid, n: env.name, e: myAv() }, st.get("avb:z", "") ? { z: st.get("avb:z", "") } : ZJ.classique(ZJ.look()) ? {} : { z: ZJ.pid() });
  /* Zeni ajoutés au salon (games/quiz/zeni-ia.js) : HoHo, À vos bulles, 100 Zeni */
  const rmZs = (r) => (r.o.pub ? [] : ZIA.duSalon(r)),
    rmNb = (r) => r.p.length + rmZs(r).length;
  const rmNew5 = () => {
    let s = "";
    for (let i = 0; i < 5; i++) s += A31[(Math.random() * 31) | 0];
    return s;
  };
  const rmNA = () => gToast("Le multijoueur n’est pas disponible ici (connexion ou compte requis).");
  function rmWatch(code) {
    RM.unsub && RM.unsub();
    RM.code = code;
    RM.go = 0;
    RM.tries = 0;
    RM.unsub = rmRef(code).onSnapshot(
      (d) => {
        RM.r = rd(d);
        rmOnRoom();
      },
      () => gToast("Connexion perdue"),
    );
    clearInterval(RM.hb);
    RM.hb = setInterval(() => {
      const r = RM.r;
      // chaque signe est lu par tous ; un salon privé reste valable 1 h (20 min dans les discussions) : un signe toutes les
      // 10 min suffit. Seul un salon public (Carcaché) doit prouver qu'il est vivant toutes les 15 s, pour la liste.
      if (r && r.st === "w" && r.h === RM.env.uid && ((r.o && r.o.pub) || Date.now() - r.at > 6e5)) {
        r.at = Date.now();
        rmPut(code, r).catch(() => {});
      }
    }, 15000);
    clearInterval(RM.cd);
    RM.cd = setInterval(rmTick, 500);
  }
  function rmOnRoom() {
    const r = RM.r,
      env = RM.env;
    if (r && r.st === "w") RM.go = 0;
    if (!r || r.st === "x") {
      if (RM.scr === "lobby") {
        gToast("Le salon est fermé.");
        rmQuit(1);
      }
      return;
    }
    if (!r.p.some((p) => p.u === env.uid)) {
      if (r.st === "w" && r.p.length < r.mx && RM.tries++ < 4) {
        r.p.push(rmMoi(env));
        rmPut(RM.code, r).catch(() => {});
      } else if (RM.scr === "lobby") {
        gToast("Impossible de rejoindre ce salon.");
        rmQuit(1);
      }
      return;
    }
    if (r.st === "s" && !RM.go) {
      RM.go = 1;
      rmGo();
      return;
    }
    if (RM.scr === "lobby" && rmSig(r) !== RM.sig) rmDraw();
  }
  const rmSig = (r) => JSON.stringify([r.g, r.p, r.mx, r.o, r.st, r.h]);
  function rmTick() {
    const r = RM.r,
      env = RM.env;
    if (!r || r.st !== "w" || RM.scr !== "lobby") return;
    const host = r.h === env.uid;
    if (r.o.pub && host) {
      if (r.p.length >= 2 && !r.cd) {
        r.cd = Date.now() + (r.p.length >= r.mx ? 3000 : 10000);
        rmPut(RM.code, r).catch(() => {});
      } else if (r.cd && Date.now() >= r.cd && !RM.st) {
        RM.st = 1;
        rmStart();
      }
    }
    const el = $("#rmcd");
    if (el && r.cd)
      el.textContent = "Départ dans " + Math.max(0, Math.ceil((r.cd - Date.now()) / 1e3)) + " s";
  }
  async function rmStart() {
    const r = RM.r,
      env = RM.env;
    if (!r || r.h !== env.uid || r.st !== "w" || rmNb(r) < 2) {
      RM.st = 0;
      return;
    }
    try {
      if (r.g === "cz") {
        r.o.id = RM.code + Date.now().toString(36);
        await env.db.collection("cc").doc(RM.code).set(CZ.pourAmis(r));
      }
      if (r.g === "carcache") {
        const S = ccNew(
          (() => {
            const u = [];
            return r.p.map((p, i) => {
              let e = p.e && !u.includes(p.e) ? p.e : AVS.find((a) => !u.includes(a));
              u.push(e);
              return { n: p.n, e, u: p.u };
            });
          })(),
          r.o.h || 3,
        );
        await env.db
          .collection("cc")
          .doc(RM.code)
          .set({ j: J(S) });
      }
      r.st = "s";
      r.at = Date.now();
      await rmPut(RM.code, r);
    } catch (e) {
      RM.st = 0;
      gToast("Impossible de lancer la partie.");
    }
  }
  function rmGo() {
    if (SO.uid && SO.got) return rmGo2();
    try {
      if (!SO.col && SO.st !== "conn") socInit();
    } catch (e) {}
    let n = 0;
    const t = setInterval(() => {
      if ((SO.uid && SO.got) || ++n > 25) {
        clearInterval(t);
        rmGo2();
      }
    }, 300);
  }
  const rmPoll = (fn, ms, n) => {
    let k = 0;
    const t = setInterval(async () => {
      k++;
      let d = !1;
      try {
        d = await fn();
      } catch (e) {}
      (d || k >= n) && clearInterval(t);
    }, ms);
  };
  /* v2065 : départ groupé. Ceux qui sont dans le salon entrent directement dans la partie : pendant le départ, socInv
     (conversations.js) ne leur envoie plus d'invitation (ni message, ni bannière, ni notification). */
  let rmDep = null;
  window.__rmDeja = (u, g) => !!(rmDep && rmDep.g === g && Date.now() - rmDep.t < 3e4 && rmDep.u.includes(u));
  /* la partie avec o est-elle à l'écran ? (ou un message d'erreur du jeu, à laisser voir) */
  function rmPret(r, o) {
    const g = r.g,
      fini = (k) => k === "new" || k === "end" || k === "load";
    if (g === "chess") return !!$("#chg") && CH.scr === "game" && CH.fid === o.u && !fini(chStat(o.u).k);
    if (g === "draughts") return !!$("#dmg") && DM.scr === "game" && DM.fid === o.u && !fini(dmStat(o.u).k);
    if (g === "scrabble") return SC.fid === o.u && (SC.scr !== "game" || !!SC.err[o.u] || !!($("#scg") && SC.G[o.u] && !SC.G[o.u].e));
    if (g === "hoho") return UN.scr === "room" && UN.room === unGid(r.p.map((p) => p.u)) && !!$("#ung") && (!!UN.err[UN.room] || !!(UN.g && UN.g.st === "play"));
    if (g === "airhockey") return AH.code === rmAhCode(r) && !!$("#ahov");
    if (g === "billard") return !!(BG && BG.on && BG.on.opp === o.u && BG.st !== "over");
    return !0;
  }
  /* voile « C’est parti ! » entre le salon et la partie : cache le menu du jeu qui s'ouvre une seconde dessous */
  function rmVoile(r, o) {
    const v = document.createElement("div"),
      t0 = Date.now();
    v.className = "rmfs rmvo";
    v.setAttribute("role", "status");
    v.innerHTML = `<div class="rmvo-c"><i>${(RGI[r.g] || ["🎮"])[0]}</i><b>C’est parti !</b><small>${rmNom(r.g)}</small></div>`;
    document.querySelectorAll(".rmvo").forEach((x) => x.remove());
    document.body.appendChild(v);
    const iv = setInterval(() => {
      let ok = !1;
      try {
        ok = rmPret(r, o);
      } catch (e) {}
      if (!ok && Date.now() - t0 < 8e3 && v.isConnected) return;
      clearInterval(iv);
      v.classList.add("part"); /* pas « fin » : c'est le fondu d'arrivée de l'app */
      setTimeout(() => v.remove(), 260);
    }, 100);
  }
  const rmAhCode = (r) => ("rm" + RM.code + ((r.at || 0) % 1e6).toString(36)).toLowerCase();
  function rmHostX(r, o) {
    const g = r.g;
    SO.P[o.u] = SO.P[o.u] || { name: o.n };
    if (g === "hoho") {
      /* 2 à 4 joueurs, Zeni du salon compris ; unMake lance la partie tout de suite */
      act.open("hoho");
      setTimeout(() => {
        UN.cfg.fr = r.p.map((p) => p.u).filter((u) => u !== SO.uid);
        act.unMake(rmZs(r));
      }, 120);
    } else if (g === "airhockey") {
      act.open("airhockey");
      setTimeout(() => act.ahAsk(o.u, rmAhCode(r)), 200);
    } else act.socPlay(g + ":" + o.u);
  }
  function rmGuestX(r, o) {
    const g = r.g;
    SO.P[o.u] = SO.P[o.u] || { name: o.n };
    if (g === "hoho") {
      const gid = unGid(r.p.map((p) => p.u));
      act.open("hoho");
      rmPoll(
        async () => {
          unWatch(gid);
          const t = UN.G[gid];
          if (t && (t.st === "lobby" || (t.st === "play" && (t.at || 0) >= (r.at || 0) - 3000))) {
            act.unJoin(gid);
            return !0;
          }
          return !1;
        },
        250,
        170,
      );
    } else if (g === "airhockey") {
      act.open("airhockey");
      setTimeout(() => act.ahJoin(rmAhCode(r), o.u), 200);
    } else {
      act.open(g);
      if (g === "chess") setTimeout(() => act.chOpen(o.u), 200);
      if (g === "draughts") setTimeout(() => act.dmOpen(o.u), 500);
    }
  }
  function bwStop() {
    try {
      RM.bw && RM.bw();
    } catch (e) {}
    RM.bw = null;
  }
  function bwStart(code) {
    bwStop();
    try {
      let first = 1;
      RM.bw = rmRef(code).onSnapshot(
        (d) => {
          if ((d.metadata || {}).fromCache) return;
          const r = rd(d);
          first = 0;
          if (!r || RM.bk !== code) return;
          if (r.h === RM.env.uid && !RM.bkH) {
            RM.bkH = !0;
            if (CC.on && !CC.on.host) {
              CC.on.host = !0;
              CC.S && ccShow();
              ccNext();
            }
          }
          if (r.st === "w" && RM.scr !== "lobby") {
            bwStop();
            if (CC.on) ccStop();
            rmReturn(code);
          }
        },
        () => {},
      );
    } catch (e) {}
  }
  function rmGo2() {
    const r = RM.r,
      env = RM.env;
    if (!r) return;
    if (!GN[r.g]) return cvPlus(r.g); // hôte sur une ancienne version : on reste dans le salon
    RM.bk = RM.code;
    RM.bkH = r.h === env.uid;
    bwStart(RM.code);
    RM.md = "";
    {
      const m = document.getElementById("rmmd");
      m && m.remove();
      act.rmInvX(); // « Inviter des amis » resté ouvert au départ
    }
    rmDep = { g: r.g, u: r.p.map((p) => p.u), t: Date.now() };
    clearInterval(RM.hb);
    clearInterval(RM.cd);
    if (r.g === "carcache") return ccOnline(r);
    RM.unsub && RM.unsub();
    RM.unsub = null;
    RM.scr = "";
    if (r.g === "avb") return AVB.depart(r, env, RM.code);
    if (r.g === "cz") return CZ.depart(r, env, RM.code);
    if (r.g === "hoho") ZIA.defs();
    /* seul avec des Zeni : une partie de HoHo ordinaire, sans rien écrire en ligne */
    if (r.g === "hoho" && r.p.length < 2) {
      act.open("hoho");
      setTimeout(() => unSolo(Math.min(3, Math.max(1, rmZs(r).length))), 200);
      return;
    }
    /* l'invité suit l'hôte (à 3 ou 4, l'autre joueur trouvé en premier n'est pas forcément lui) */
    const o = r.p.find((p) => p.u !== env.uid && (r.h === env.uid || p.u === r.h));
    if (!o) return;
    r.p.forEach((p) => p.u !== env.uid && (SO.P[p.u] = SO.P[p.u] || { name: p.n }));
    if (!SO.col && SO.st !== "conn")
      try {
        socInit();
      } catch (e) {}
    rmVoile(r, o);
    if (r.g === "billard") {
      act.open("billard");
      setTimeout(() => biOnline(o.u, r.h === env.uid ? "h" : "g"), 300); // l'hôte crée la table, l'invité l'attend
      return;
    }
    if (r.h === env.uid) {
      if (r.g === "chess") {
        CH.cfg.col = r.o.col || 0;
        CH.cfg.tc = r.o.tc || 0;
        st.set("ch:cfg", CH.cfg);
        (st.set("sg:sel", "chess"), act.open("jeuxsociete"));
        setTimeout(() => act.chInv(o.u), 120);
      } else rmHostX(r, o);
    } else if (r.g === "scrabble") {
      SO.P[o.u] = SO.P[o.u] || { name: o.n };
      act.scrFrom(o.u);
    } else rmGuestX(r, o);
  }
  function rmShell(h) {
    cur = "salon";
    nv("games");
    theme(RM.r && RM.r.g);
    const n = $("#nav");
    n && (n.hidden = !0);
    app.innerHTML = h;
    window.scrollTo(0, 0);
  }
  const RSL = [
    [50, 16],
    [18, 42],
    [82, 42],
    [30, 68],
    [70, 68],
    [50, 88],
    [18, 88],
    [82, 88],
  ];
  function rmRules(r, host, pub) {
    if (r.g === "avb") {
      const c = AVB.themeOk(r.o.c);
      return host
        ? `<div class="rmrl"><div class="chl">Thème des questions</div><div class="chq">${AVB.themes().map((x) => `<button class="chc${x === c ? " on" : ""}" data-a="rmTh" data-v="${x}">${qzNom(x)}</button>`).join("")}</div></div>`
        : `<div class="rmrl"><div class="chl">Thème des questions</div><p class="note" style="margin:0">${qzNom(c)}</p></div>`;
    }
    if (r.g !== "chess" || pub) return "";
    const o = r.o,
      col = o.col || 0,
      tc = o.tc || 0;
    if (!host)
      return `<div class="rmrl"><div class="chl">Règles de la partie</div><p class="note" style="margin:0">${col === 1 ? "L’hôte joue les Blancs, toi les Noirs" : col === -1 ? "L’hôte joue les Noirs, toi les Blancs" : "Couleurs tirées au hasard"} · ${chTcT(tc)}${tc ? " par joueur" : ""}.</p></div>`;
    return `<div class="rmrl"><div class="chl">Règles de la partie</div><div class="chl2">Ta couleur</div><div class="chq">${[
      [1, "Blancs"],
      [-1, "Noirs"],
      [0, "Au hasard"],
    ]
      .map(
        ([v, n]) =>
          `<button class="chc${col === v ? " on" : ""}" data-a="rmCh" data-v="col:${v}">${n}</button>`,
      )
      .join(
        "",
      )}</div><div class="chl2">Durée par joueur</div><div class="chq">${CHTC.map((e) => `<button class="chc${tc === e ? " on" : ""}" data-a="rmCh" data-v="tc:${e}">${chTcT(e)}</button>`).join("")}</div></div>`;
  }
  function rmHasFr() {
    const a = st.get("soc:me", null);
    return !!(a && a.fr && Object.keys(a.fr).some((e) => a.fr[e] > 0 && SO.P && SO.P[e]));
  }
  function rmInvUI() {
    const old = $("#rminv");
    old && old.remove();
    const a = st.get("soc:me", null),
      L =
        a && a.fr
          ? Object.keys(a.fr)
              .filter((e) => a.fr[e] > 0 && SO.P && SO.P[e])
              .sort((x, y) => scrNm(x).localeCompare(scrNm(y), "fr"))
          : [];
    const d = document.createElement("div");
    d.id = "rminv";
    d.className = "ccov";
    d.innerHTML = `<div class="glass ccbox"><h2>Inviter des amis</h2><p class="note">Ils reçoivent un message avec le code du salon.</p><div class="rminv">${L.length ? L.map((u) => `<div class="rmir"><span class="fr-o">${socAv(u)}<b>${esc(scrNm(u))}</b></span><button class="sb buy" data-a="rmInvS" data-v="${esc(u)}">Inviter</button></div>`).join("") : '<p class="note">Ajoute des amis dans l’onglet Amis pour les inviter ici.</p>'}</div><button class="btn alt" data-a="rmInvX">Fermer</button></div>`;
    document.body.appendChild(d);
    d.addEventListener("click", (e) => {
      e.target === d && d.remove();
    });
  }
  function rmDraw() {
    const r = RM.r,
      env = RM.env;
    if (!r) return;
    RM.sig = rmSig(r);
    const host = r.h === env.uid,
      pub = r.o.pub,
      cc = r.g === "carcache",
      me = r.p.find((p) => p.u === env.uid),
      mine = (me && me.e) || myAv();
    const sp = [],
      zs = r.g === "avb" || r.g === "cz" ? AVB.zenisDe(r.p) : null,
      bots = pub ? [] : rmZs(r),
      nb = r.p.length + bots.length,
      peutZ = host && !pub && !!ZIA.JEUX[r.g] && r.st === "w";
    bots.length && ZIA.defs();
    for (let i = 0; i < r.mx; i++) {
      const p = r.p[i],
        b = p ? null : bots[i - r.p.length],
        q = RSL[i];
      if (b || (peutZ && !p)) {
        sp.push(
          b
            ? `<div class="rmsp in" style="left:${q[0]}%;top:${q[1]}%;--d:${(i * 0.45).toFixed(2)}s"><i>${AVB.zeni(b.z)}</i>${r.g === "avb" ? ZIA.insigne(b.q) : ""}<b translate="no">${b.n}</b>${peutZ ? `<button class="ote" data-a="rmZm" data-v="${b.i}" aria-label="${T("Retirer {n}", { n: b.n })}">✕</button>` : ""}</div>`
            : `<div class="rmsp em zi" style="left:${q[0]}%;top:${q[1]}%;--d:${(i * 0.45).toFixed(2)}s"><button class="zp" data-a="rmZp" aria-label="${T("Ajouter un Zeni")}"><i>+</i><b>Zeni</b></button></div>`,
        );
        continue;
      }
      sp.push(
        p
          ? `<div class="rmsp in" style="left:${q[0]}%;top:${q[1]}%;--d:${(i * 0.45).toFixed(2)}s"><i>${zs ? AVB.zeni(zs[i]) : ccAvH(p.e ? p : { e: AVS[i % 10], u: p.u })}</i><b>${esc(p.n)}${p.u === r.h ? " 👑" : ""}</b></div>`
          : `<div class="rmsp em" style="left:${q[0]}%;top:${q[1]}%;--d:${(i * 0.45).toFixed(2)}s"><i>?</i><b>En attente</b></div>`,
      );
    }
    const letters = [...RM.code].map((c) => `<span>${c}</span>`).join(""),
      taken = r.p.filter((p) => p.u !== env.uid).map((p) => p.e);
    const gi = (RGI[r.g] || ["🎮"])[0],
      chR = pub
        ? ""
        : `<div class="rmop">${host && r.st === "w" ? `<button class="rmpb" data-a="rmMd" data-v="g"><i>${gi}</i><span>${rmNom(r.g)}<small>Changer de jeu</small></span></button>` : `<span class="rmpb st"><i>${gi}</i><span>${rmNom(r.g)}<small>Jeu du salon</small></span></span>`}<button class="rmpb" data-a="rmMd" data-v="u"><i>📖</i><span>Règles<small>Comment jouer</small></span></button>${r.g === "chess" ? `<button class="rmpb" data-a="rmMd" data-v="r"><i>⚙️</i><span>Options<small>Couleur · durée</small></span></button>` : ""}${r.g === "avb" ? `<button class="rmpb" data-a="rmMd" data-v="r"><i>⚙️</i><span>Questions<small>${qzNom(AVB.themeOk(r.o.c))}</small></span></button>` : ""}</div>`;
    const tray = 0
      ? `<div class="rmtr">${AVS.map((a) => `<button class="${a === mine ? "on" : ""}" ${taken.includes(a) ? "disabled" : ""} data-a="rmAv" data-v="${a}">${a}</button>`).join("")}</div>`
      : "";
    const go = pub
      ? `<div class="rmgo" id="rmcd">${r.p.length < 2 ? "En attente d’autres joueurs…" : ""}</div>`
      : host
        ? `<button class="rmbig" data-a="rmStart" ${nb < 2 ? "disabled" : ""}>${nb < 2 ? "En attente d’un joueur…" : "Lancer la partie"}</button>`
        : `<div class="rmgo">L’hôte lancera la partie…</div>`;
    rmShell(`<div class="rmfs ${cc ? "sea" : r.g === "avb" || r.g === "cz" ? r.g : ""}">${zs ? AVB.DEFS() : ""}${cc ? "" : ccBubbles()}<div class="rmtp"><button class="back" data-a="rmLeave">‹ Quitter</button><div class="rmti"><b>${pub ? "Recherche de joueurs" : "Salon · " + rmNom(r.g)}</b><small>${nb}/${r.mx} joueurs${cc ? " · " + (r.o.h || 3) + " manches" : ""}</small></div><div class="chip">🫧 ${FLX()}</div></div>
${pub ? "" : `<div class="rmcode" data-a="rmCopy" role="button" aria-label="Copier le code">${letters}</div>`}
<div class="rmmid"><div class="rmhl">${pub ? "" : `<button class="rmh" data-a="rmCopy"><i>📋</i><span>Copier</span></button><button class="rmh" data-a="rmInv"><i>👥</i><span>Inviter</span></button><button class="rmh" data-a="rmShare"><i>📤</i><span>Partager</span></button>`}</div>${r.g === "cz" ? CZ.cartes(r, env.uid, host, "rm") : `<div class="rmpool">${sp.join("")}</div>`}<div class="rmhr">${cc && host && !pub ? `<button class="rmh" data-a="rmOpt" data-v="c"><i>🌊</i><span>${r.o.h || 3} manches</span></button>` : ""}${r.g === "avb" && me ? `<button class="rmh" data-a="rmMd" data-v="z"><i>${AVB.zeni(zs[r.p.indexOf(me)])}</i><span>Ton Zeni</span></button>` : ""}</div></div>
${cc ? '<div class="rmsb" aria-hidden="true">🎲🃏🎴♟️🎲🃏🎴</div>' : ""}${host && bots.length && (r.g === "avb" || r.g === "cz") ? ZIA.reglage(r.o, "rmIq", r.g === "cz") : ""}${chR}<div class="rmbt">${tray}${go}</div></div>`);
    if (RM.scr !== "lobby") RM.scr = "lobby";
    RM.md && rmModal(RM.md);
  }
  function rmModal(k) {
    const old = document.getElementById("rmmd");
    old && old.remove();
    RM.md = k || "";
    const r = RM.r;
    if (!k || !r || !RM.env) return;
    const host = r.h === RM.env.uid;
    let t, h;
    if (k === "g") {
      t = "Choisir le jeu";
      h = `<div class="rmgg">${Object.keys(GN)
        .filter((x) => x !== "cz" || CZ.dispo())
        .map((x) => {
          const q = RGI[x] || ["🎮", "", ""];
          return `<button class="rmgc${r.g === x ? " on" : ""}" data-a="rmGame" data-v="${x}" ${RMX[x] < r.p.length ? "disabled" : ""}><i>${q[0]}</i><b>${GN[x]}</b><small>${q[2]}</small></button>`;
        })
        .join("")}</div>`;
    } else if (k === "u") {
      t = "Règles · " + rmNom(r.g);
      h = `<div class="rmru">${r.g === "carcache" ? ccRules() : `<p>${RGR[r.g] || ""}</p>`}</div>`;
    } else if (k === "z") {
      const zs = AVB.zenisDe(r.p),
        mi = r.p.findIndex((p) => p.u === RM.env.uid);
      t = "Choisis ton Zeni";
      h = `<div class="avb-choix">${`<button class="${ZJ.lire(zs[mi]) ? "on" : ""}" data-a="rmZ" data-v="moi" aria-label="Mon Zeni">${AVB.zeni(ZJ.pid())}<small>Le mien</small></button>`}${AVB.ZENIS.map((z, i) => `<button class="${z === zs[mi] ? "on" : ""}" data-a="rmZ" data-v="${z}" aria-label="Zeni ${i + 1}"${zs.includes(z) && z !== zs[mi] ? " disabled" : ""}>${AVB.zeni(z)}</button>`).join("")}</div>`;
    } else {
      t = "Options de la partie";
      h = rmRules(r, host, 0);
    }
    const d = document.createElement("div");
    d.id = "rmmd";
    d.className = "ccov";
    d.innerHTML = `<div class="glass ccbox"><h2>${t}</h2>${h}<button class="btn alt" data-a="rmMd" data-v="">Fermer</button></div>`;
    document.body.appendChild(d);
    d.addEventListener("click", (e) => {
      e.target === d && rmModal("");
    });
  }
  const RGI = {
    carcache: ["🐚", "Cartes · 2 à 6", "Le plus petit total gagne"],
    chess: ["♟️", "Stratégie · 2", "Échec et mat au roi adverse"],
    scrabble: ["🔤", "Mots · 2", "Forme des mots, marque des points"],
    draughts: ["⚪", "Plateau · 2", "Capture tous les pions adverses"],
    hoho: ["🎴", "Cartes · 2 à 4", "Le premier sans cartes gagne"],
    airhockey: ["🏒", "Action · 2", "Marque dans le but adverse"],
    billard: ["🎱", "Adresse · 2", "Empoche tes boules"],
    avb: ["🫧", "Quiz · 2 à 8", "Réponds vite et juste"],
    cz: ["💯", "Clans · 2 à 8", "Devine les réponses des Zeni"],
  };
  const RGR = {
    chess:
      "Mets le roi adverse en échec et mat. Chaque pièce se déplace à sa façon : le roi d’une case, la dame en ligne et en diagonale, la tour en ligne, le fou en diagonale, le cavalier en L, le pion avance et prend en diagonale. Roque, prise en passant et promotion sont permis.",
    scrabble:
      "Chacun son tour, pose des tuiles sur le plateau pour former des mots qui touchent ceux déjà posés. Les cases colorées multiplient les points. Pioche pour regarnir ton chevalet. Le plus gros score gagne.",
    draughts:
      "Déplace tes pions en diagonale d’une case. Pour capturer, saute par-dessus un pion adverse vers une case libre ; les prises sont obligatoires. Arrivé au bout, ton pion devient une dame. Capture ou bloque tous les pions adverses.",
    hoho: "Pose une carte de la même couleur ou du même symbole que celle du dessus. Si tu ne peux pas jouer, pioche. Le premier qui n’a plus de cartes gagne la manche.",
    airhockey:
      "Déplace ton maillet pour frapper le palet et l’envoyer dans le but adverse, tout en protégeant le tien. Le premier à atteindre le score fixé gagne.",
    billard:
      "Vise avec la queue et choisis la force du coup. Empoche toutes les boules de ton groupe, puis la noire, sans faire de faute, pour gagner.",
    cz: "Zeni a posé une question à 100 Zeni : devinez leurs réponses. Deux clans s’affrontent en 3 manches, et chacun répond à son tour. Plus une réponse est populaire, plus elle vaut de points. À la troisième erreur, l’autre clan a une seule réponse pour voler les points. L’hôte peut ajouter des Zeni dans chaque clan.",
    avb: "25 questions, les mêmes pour tous, chacun sur son téléphone. Tu as 20 secondes : plus tu réponds vite, plus tu marques, et les bonnes réponses de suite donnent un bonus. Une erreur ne retire rien. Classement toutes les 5 questions, puis le podium. Chaque bonne réponse donne une bulle, avec une prime pour les trois premiers.",
  };
  async function rmOpenRoom(g, pub) {
    const env = await rmEnv();
    if (!env) return rmNA();
    RM.r = null;
    RM.st = 0;
    RM.scr = "lobby";
    let code = "";
    for (let k = 0; k < 4; k++) {
      const c = rmNew5();
      let x = null;
      try {
        x = rd(await rmRef(c).get());
      } catch (e) {}
      if (!x || Date.now() - x.at > 36e5) {
        code = c;
        break;
      }
    }
    if (!code) {
      RM.scr = "";
      return gToast("Réessaie dans un instant.");
    }
    const r = {
      g,
      h: env.uid,
      p: [rmMoi(env)],
      st: "w",
      mx: RMX[g] || 2,
      o: Object.assign(
        { h: CC.cfg.H, pub: 0 },
        g === "chess" ? { col: CH.cfg.col || 0, tc: CH.cfg.tc || 0 } : g === "avb" ? { c: st.get("avb:th", "tout") } : g === "cz" ? CZ.pourSalon(env.uid) : {},
      ),
      at: Date.now(),
    };
    try {
      await rmPut(code, r);
    } catch (e) {
      RM.scr = "";
      return rmNA();
    }
    RM.r = r;
    rmWatch(code);
    rmDraw();
    rmHasFr() &&
      setTimeout(() => {
        RM.r === r && r.st === "w" && !$("#rminv") && rmInvUI();
      }, 400);
  }
  async function rmQuick() {
    const env = await rmEnv();
    if (!env) return rmNA();
    RM.r = null;
    RM.st = 0;
    const slots = shuf([2, 3, 4, 5, 6, 7, 8, 9]).map((n) => "QPUB" + n);
    gToast("Recherche d’une partie…");
    for (const c of slots) {
      let r = null;
      try {
        r = rd(await rmRef(c).get());
      } catch (e) {}
      if (
        r &&
        r.g === "carcache" &&
        r.st === "w" &&
        r.o.pub &&
        Date.now() - r.at < 45000 &&
        r.p.length < r.mx &&
        !r.p.some((x) => x.u === env.uid)
      ) {
        r.p.push({ u: env.uid, n: env.name, e: myAv() });
        r.cd = 0;
        try {
          await rmPut(c, r);
        } catch (e) {
          continue;
        }
        RM.scr = "lobby";
        RM.r = r;
        rmWatch(c);
        rmDraw();
        return;
      }
    }
    for (const c of slots) {
      let r = null;
      try {
        r = rd(await rmRef(c).get());
      } catch (e) {}
      if (!r || r.st !== "w" || Date.now() - r.at >= 45000 || !r.o.pub) {
        const n = {
          g: "carcache",
          h: env.uid,
          p: [{ u: env.uid, n: env.name, e: myAv() }],
          st: "w",
          mx: 6,
          o: { h: 3, pub: 1 },
          at: Date.now(),
        };
        try {
          await rmPut(c, n);
        } catch (e) {
          continue;
        }
        RM.scr = "lobby";
        RM.r = n;
        rmWatch(c);
        rmDraw();
        return;
      }
    }
    gToast("Tous les salons publics sont occupés, réessaie.");
  }
  async function rmJoinCode(raw) {
    const code = String(raw || "")
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (code.length !== 5) return "Le code a 5 caractères.";
    const env = await rmEnv();
    if (!env) return "Multijoueur indisponible ici.";
    let r = null;
    try {
      r = rd(await rmRef(code).get());
    } catch (e) {
      return "Connexion impossible.";
    }
    if (!r || r.st === "x" || Date.now() - r.at > 36e5) return "Aucun salon avec ce code.";
    if (r.st !== "w" && !r.p.some((p) => p.u === env.uid)) return "Cette partie est déjà lancée.";
    if (r.p.length >= r.mx && !r.p.some((p) => p.u === env.uid)) return "Ce salon est complet.";
    if (!r.p.some((p) => p.u === env.uid)) {
      r.p.push(rmMoi(env));
      try {
        await rmPut(code, r);
      } catch (e) {
        return "Impossible de rejoindre.";
      }
    }
    RM.r = r;
    RM.st = 0;
    RM.scr = "lobby";
    rmWatch(code);
    rmDraw();
    return "";
  }
  async function rmQuit(silent) {
    bwStop();
    rmDep = null;
    const r = RM.r,
      env = RM.env,
      g = r && r.g;
    RM.bk = "";
    RM.md = "";
    {
      const m = document.getElementById("rmmd");
      m && m.remove();
    }
    clearInterval(RM.hb);
    clearInterval(RM.cd);
    RM.unsub && RM.unsub();
    RM.unsub = null;
    RM.scr = "";
    if (r && env && !silent && r.st === "w") {
      try {
        r.p = r.p.filter((p) => p.u !== env.uid);
        if (r.h === env.uid) {
          const nh = r.p.find((p) => p.u);
          if (nh) r.h = nh.u;
          else r.st = "x";
        }
        await rmPut(RM.code, r);
      } catch (e) {}
    }
    RM.r = null;
    RM.code = "";
    const nb = $("#nav");
    nb && (nb.hidden = !1);
    const fr = RM.from;
    RM.from = "";
    fr === "soc"
      ? act.back("soc")
      : g === "avb"
        ? AVB.onglet()
      : g === "cz"
        ? CZ.onglet()
      : g && g !== "salon" && GN[g]
        ? act.open(g)
        : act.back("home");
  }
  async function rmReturn(code) {
    bwStop();
    rmDep = null;
    AVB.arreter();
    CZ.arreter();
    const env = await rmEnv();
    if (!env) return;
    let r = null;
    try {
      r = rd(await rmRef(code).get());
    } catch (e) {}
    if (!r || r.st === "x" || !r.p.some((p) => p.u === env.uid)) {
      RM.bk = "";
      RM.r = null;
      RM.code = "";
      gToast("Le salon est fermé.");
      const nb = $("#nav");
      nb && (nb.hidden = !1);
      return act.back(RM.from === "soc" ? "soc" : "home");
    }
    if (r.h === env.uid && r.st !== "w") {
      r.st = "w";
      r.cd = 0;
      r.at = Date.now();
      try {
        await rmPut(code, r);
      } catch (e) {}
    }
    RM.st = 0;
    RM.r = r;
    RM.scr = "lobby";
    rmWatch(code);
    if (r.st !== "w") RM.go = 1;
    rmDraw();
  }
  function rmCodeUI() {
    const old = $("#rmov");
    old && old.remove();
    const d = document.createElement("div");
    d.id = "rmov";
    d.className = "ccov";
    d.setAttribute("role", "dialog"); // la touche Retour appuie sur Annuler (touche-retour.js)
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-label", "Code multijoueur");
    d.innerHTML = `<div class="glass ccbox"><h2>Code multijoueur</h2><div class="rmtx"><p class="note">Entre le code à 5 caractères donné par ton ami.</p><p class="note" id="rmerr" role="status"></p></div><div class="rmcs"><input id="rmin" class="rmin" maxlength="7" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Code multijoueur">${'<i aria-hidden="true"></i>'.repeat(5)}</div><button class="btn" id="rmgo">Rejoindre le salon</button><button class="btn alt" id="rmno">Annuler</button></div>`;
    document.body.appendChild(d);
    const inp = d.querySelector("#rmin"),
      er = d.querySelector("#rmerr"),
      cases = d.querySelectorAll(".rmcs > i");
    /* le clavier s'ouvre une fois l'eau et la fenêtre tout à fait arrêtées (0,55 s), sans faire bouger la page */
    setTimeout(() => d.isConnected && !d.matches(".out") && inp.focus({ preventScroll: !0 }), APLD.calme() ? 50 : 600);
    /* cinq cases : les lettres tapées, puis la prochaine à remplir (.la) */
    const voir = () => {
      const c = inp.value.replace(/[^A-Z0-9]/gi, "").toUpperCase();
      cases.forEach((e, i) => {
        e.textContent = c[i] || "";
        e.classList.toggle("la", i === Math.min(c.length, 4));
      });
      return c;
    };
    voir();
    /* le clavier se range d'abord, puis la fenêtre part (clavier-ecran.js) */
    const fermer = () => CLAV.fermer(() => d.remove());
    const go = async () => {
      er.textContent = "Connexion…";
      const m = await rmJoinCode(inp.value);
      if (m) er.textContent = m;
      else fermer();
    };
    d.querySelector("#rmgo").onclick = go;
    d.querySelector("#rmno").onclick = fermer;
    inp.onkeydown = (e) => {
      if (e.key === "Enter") go();
    };
    inp.oninput = () => {
      const c = voir(),
        v = c.length > 5 ? c.slice(0, 5) : inp.value.toUpperCase();
      v !== inp.value && (inp.value = v);
      er.textContent && (er.textContent = "");
    };
  }
  function rmInject() {
    if (RM.bk) return;
    const g = RM.gOpen;
    if (!GN[g] || g === "carcache" || g === "hoho" || cur !== g) return;
    const H = new Set(),
      SEL =
        "[data-a=dmInv],[data-a=dmOpen],[data-a=chInv],[data-a=chOpen],[data-a=ahAsk],[data-a=scNew],[data-a=scrOpen],[data-a=unMake]";
    app.querySelectorAll("section").forEach((sc) => {
      if (sc.classList.contains("story")) return;
      const h = sc.querySelector("h2");
      (sc.classList.contains("soc-i") ||
        (h && /ami|multi|défi/i.test(h.textContent)) ||
        sc.querySelector(SEL) ||
        (/\bamis?\b/i.test(sc.textContent) && sc.textContent.length < 900)) &&
        H.add(sc);
    });
    H.forEach((sc) => {
      if (sc.querySelector(".rmrow") || sc.closest("#rmfs")) return;
      const d = document.createElement("div");
      d.className = "rmrow";
      d.innerHTML = `<button class="btn alt" data-a="rmNew" data-v="${g}">${JOUEURS} Créer un salon</button><button class="btn alt" data-a="rmCode">${JOUEURS} Entrer un code</button>`;
      if (g === "hoho") {
        const hh = sc.querySelector("h2");
        hh ? hh.after(d) : sc.insertBefore(d, sc.firstChild);
      } else sc.appendChild(d);
    });
  }
  {
    let t = 0;
    new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(rmInject, 150);
    }).observe(document.getElementById("app"), { childList: !0, subtree: !0 });
  }
  window.__rmJoin = async (c) => {
    RM.from = "soc";
    const m = await rmJoinCode(c);
    m && gToast(m);
  };
  setInterval(() => {
    const o = document.getElementById("rmbk");
    o && o.remove();
    const on = RM.bk && RM.scr !== "lobby" && cur !== "salon" && !CC.on,
      H = RM.bkH;
    document.querySelectorAll(".rmbk2").forEach((x) => {
      if (!on) x.remove();
    });
    if (!on) return;
    document.querySelectorAll("button").forEach((b) => {
      if (b.classList.contains("rmbk2") || !b.offsetParent) return;
      const t = ((b.childNodes[0] && b.childNodes[0].textContent) || "").trim();
      if (!(
        /^(Revanche|Rejouer|Rejouer la manche|Manche suivante ?›?|Menu|Menu du jeu|Quitter)$/i.test(t) ||
        b.dataset.a === "scNew" ||
        b.dataset.a === "ccNh"
      ))
        return;
      const p = b.parentNode;
      if (!p || p.querySelector(".rmbk2")) return;
      if (H && !p.querySelector('[data-a="rmBack"]')) {
        const n = document.createElement("button");
        n.className = "btn alt rmbk2";
        n.dataset.a = "rmBack";
        n.textContent = "↩ Retour au salon";
        p.appendChild(n);
      }
      const h = document.createElement("button");
      h.className = "btn alt rmbk2";
      h.dataset.a = "rmHome";
      h.textContent = "⌂ Accueil";
      p.appendChild(h);
    });
  }, 700);
  setTimeout(() => {
    const _o = act.open;
    act.open = function (e) {
      RM.gOpen = e;
      const r = _o.apply(this, arguments);
      setTimeout(rmInject, 120);
      return r;
    };
    Object.assign(act, {
      rmCode: () => {
        RM.from = "";
        rmCodeUI();
      },
      rmHome: () => {
        bwStop();
        rmDep = null;
        if (CC.on) {
          CC.q = 1;
          act.ccQuit();
        } else {
          RM.bk = "";
          RM.r = null;
          RM.code = "";
          const nb = $("#nav");
          nb && (nb.hidden = !1);
        }
        document.querySelectorAll(".ccov").forEach((x) => x.remove());
        act.back("home");
      },
      rmNew: (g) => {
        RM.from = "";
        rmOpenRoom(g || "carcache", 0);
      },
      rmNewS: () => {
        RM.from = "soc";
        rmOpenRoom(RM.sg || "carcache", 0);
      },
      rmCodeS: () => {
        RM.from = "soc";
        rmCodeUI();
      },
      rmSg: (v) => {
        RM.sg = v;
        SO.h = "";
        socRefresh();
      },
      rmAvT: () => {
        RM.avo = !RM.avo;
        rmDraw();
      },
      rmAv: (v) => {
        st.set("cc:av", v);
        const r = RM.r,
          m = r && r.p.find((p) => p.u === RM.env.uid);
        if (m) {
          m.e = v;
          rmPut(RM.code, r).catch(() => {});
        }
        RM.avo = !1;
        rmDraw();
      },
      ccAv: (v) => {
        st.set("cc:av", v);
        ccHub();
      },
      rmQuick: () => rmQuick(),
      rmLeave: () => rmQuit(0),
      rmJoinMsg: async (v) => {
        RM.from = "soc";
        const m = await rmJoinCode(v);
        m && gToast("Aucun salon avec ce code." === m ? "Ce salon est fermé. Demande un nouveau code à ton ami." : m);
      },
      rmBack: () => {
        const c = RM.bk || (CC.on && CC.on.code);
        if (!c) return;
        if (CC.on) ccStop();
        rmReturn(c);
      },
      rmMd: (v) => rmModal(v),
      rmGame: (v) => {
        RM.md = "";
        {
          const m = document.getElementById("rmmd");
          m && m.remove();
        }
        const r = RM.r;
        if (!r || r.h !== RM.env.uid || r.st !== "w" || !GN[v] || RMX[v] < r.p.length) return;
        r.g = v;
        r.mx = RMX[v] || 2;
        v === "avb" && !r.o.c && (r.o.c = st.get("avb:th", "tout"));
        r.at = Date.now();
        rmPut(RM.code, r).catch(() => {});
        rmDraw();
      },
      rmStart: () => {
        if (RM.r && !GN[RM.r.g]) return (cvPlus(RM.r.g), rmModal("g")); // jeu retiré : l'hôte en choisit un autre
        RM.st = 1;
        rmStart();
      },
      rmCh: (v) => {
        const r = RM.r;
        if (!r || r.h !== RM.env.uid || r.st !== "w" || r.g !== "chess") return;
        const [k, x] = String(v).split(":");
        if (k !== "col" && k !== "tc") return;
        r.o[k] = +x;
        CH.cfg[k] = +x;
        st.set("ch:cfg", CH.cfg);
        rmPut(RM.code, r).catch(() => {});
        rmDraw();
      },
      rmTh: (v) => {
        const r = RM.r;
        if (!r || r.h !== RM.env.uid || r.st !== "w" || r.g !== "avb" || !AVB.themes().includes(v)) return;
        r.o.c = v;
        st.set("avb:th", v);
        rmPut(RM.code, r).catch(() => {});
        rmDraw();
      },
      rmZ: (v) => {
        const r = RM.r,
          me = r && r.p.find((p) => p.u === RM.env.uid);
        if (!me || r.st !== "w" || ("moi" !== v && !AVB.ZENIS.includes(v))) return;
        me.z = "moi" === v ? ZJ.pid() : v;
        st.set("avb:z", "moi" === v ? "" : v);
        RM.md = "";
        const m = document.getElementById("rmmd");
        m && m.remove();
        rmPut(RM.code, r).catch(() => {});
        rmDraw();
      },
      /* Zeni du salon : v = clan (100 Zeni) ou rien ; seul l'hôte en ajoute, chacun peut changer de clan */
      ...(() => {
        const hote = (f) => (v) => {
          const r = RM.r;
          if (!r || r.h !== RM.env.uid || r.st !== "w" || r.o.pub) return;
          f(r, v);
          rmPut(RM.code, r).catch(() => {});
          rmDraw();
        };
        return {
          rmZp: hote((r, v) => ZIA.ajouter(r, "0" === v ? 0 : "1" === v ? 1 : null)),
          rmZm: hote((r, v) => ZIA.retirer(r, v)),
          rmIq: hote((r, v) => (r.o.q = +v)),
        };
      })(),
      rmKl: (v) => {
        const r = RM.r;
        if (!r || r.st !== "w" || r.g !== "cz" || (r.h !== RM.env.uid && v !== RM.env.uid)) return;
        CZ.changer(r, v);
        rmPut(RM.code, r).catch(() => {});
        rmDraw();
      },
      rmInv: () => rmInvUI(),
      rmInvX: () => {
        const d = $("#rminv");
        d && d.remove();
      },
      rmInvS: async (u) => {
        const r = RM.r;
        if (!r) return;
        const b = document.querySelector('.rminv [data-v="' + u + '"]');
        b && ((b.disabled = !0), (b.textContent = "Envoi…"));
        let ok = !1;
        try {
          ok = await cvSend(u, {
            t: Date.now(),
            x: "🎲 Rejoins mon salon " + rmNom(r.g) + " ! Code : " + RM.code,
          });
        } catch (e) {}
        b && ((b.textContent = ok ? "Invité ✓" : "Réessayer"), (b.disabled = !!ok));
        ok && b && setTimeout(() => ((b.textContent = "Réinviter"), (b.disabled = !1)), 15e3);
        gToast(ok ? "Invitation envoyée" : "Invitation non envoyée");
      },
      rmOpt: (v) => {
        const r = RM.r;
        if (r && r.h === RM.env.uid && r.st === "w") {
          r.o.h = v === "c" ? { 3: 5, 5: 9, 9: 3 }[r.o.h || 3] : +v;
          CC.cfg.H = r.o.h;
          rmPut(RM.code, r).catch(() => {});
          rmDraw();
        }
      },
      rmCopy: () => {
        try {
          navigator.clipboard.writeText(RM.code);
          gToast("Code copié : " + RM.code);
        } catch (e) {
          gToast("Code : " + RM.code);
        }
      },
      rmShare: () => {
        const t = "Rejoins-moi sur " + (GN[RM.r && RM.r.g] || "Calmos") + " ! Code du salon : " + RM.code;
        try {
          navigator.share
            ? navigator.share({ text: t })
            : (navigator.clipboard.writeText(t), gToast("Texte copié"));
        } catch (e) {}
      },
      ccHub: () => ccHub(),
      ccFr: () => {
        RM.sg = "carcache";
        const d = $("#vzsh");
        d && d.remove();
        act.tab("soc");
      },
      ccCfg: (v) => {
        const [k, x] = String(v).split(":");
        CC.cfg[k] = +x;
        ccSheet("free");
        const pl = document.querySelector(".vzpill small");
        pl && (pl.textContent = T("1 manche · {n} adv.", { n: CC.cfg.n }));
      },
      ccSh: (v) => ccSheet(v),
      ccShX: () => {
        const d = $("#vzsh");
        d && d.remove();
      },
      ccFree: (q) => {
        const c = CC.cfg,
          o = [
            ["Crevette", "🦐"],
            ["Poisson-clown", "🐠"],
            ["Tortue", "🐢"],
            ["Calamar", "🦑"],
            ["Requin", "🦈"],
          ]
            .slice(0, c.n)
            .map((x) => [x[0], x[1], c.lv]);
        q === "q" ? ccLocal(o, 1, { free: 1, q: 1 }) : ccLocal(o, c.H, { free: 1 });
      },
      ccLv: (v) => {
        const i = +v,
          l = ccLvl(i);
        if (!l) return;
        ccLocal(l[3], l[2], { lv: i });
      },
      ccAgain: () => {
        const M = CC.meta,
          c = CC.cfg;
        if (M && M.lv != null) act.ccLv(M.lv);
        else act.ccFree(M && M.q ? "q" : "");
      },
      ccD: () => {
        const S = ccMine();
        if (!S || S.ph !== "d") return;
        ccTake(S, "d");
        vb(8);
        ccCommit();
      },
      ccT: () => {
        const S = ccMine();
        if (!S || S.ph !== "d") return;
        ccTake(S, "t");
        vb(8);
        ccCommit();
      },
      ccFm: () => {
        const S = ccMine();
        if (!S || S.ph !== "p" || !S.dr || S.dr.f !== "d") return;
        CC.fm = CC.fm ? 0 : 1;
        vb(8);
        ccShow();
      },
      ccC: (v) => {
        const S = CC.S,
          i = +v;
        if (!S || !S.pk || CC.on || S.st !== "play") return;
        const c = S.hands[CC.me][i];
        if (!c || c.u) return;
        c.u = 1;
        S.pk--;
        vb(10);
        ccCommit();
      },
      ccP: (v) => {
        const S = ccMine();
        if (!S || S.ph !== "p") return;
        const i = +v;
        if (CC.fm) {
          if (S.hands[S.turn][i].u) return;
          ccFlip(S, i);
        } else ccPlace(S, i);
        CC.fm = 0;
        vb(12);
        ccCommit();
      },
      ccNh: () => {
        const S = CC.S;
        if (!S || S.st !== "hole" || (CC.on && !CC.on.host)) return;
        CC.mo = 0;
        ccNextHole(S);
        ccPick(S);
        ccCommit();
      },
      ccRe: () => {
        const on = CC.on,
          S = CC.S;
        if (!on || !on.host || !S || S.st !== "end") return;
        const N = ccNew(
          S.pl.map((p) => ({ n: p.n, e: p.e, u: p.u })),
          S.H,
        );
        N.bot = S.bot.slice();
        N.seq = S.seq + 1;
        CC.S = N;
        CC.paid = 0;
        CC.gain = 0;
        CC.endT = 0;
        CC.mo = 0;
        CC.pv = null;
        ccCommit();
      },
      ccQuit: () => {
        // Venant du « Quitter » du menu Pause, c'est déjà une confirmation : on quitte directement.
        if (!CC.q && !window.__pzq) {
          CC.q = 1;
          ccShow();
          setTimeout(() => {
            if (CC.q) {
              CC.q = 0;
              CC.S && ccShow();
            }
          }, 3000);
          return;
        }
        const on = CC.on,
          S = CC.S;
        if (on && S && CC.me >= 0) {
          // un Zeni prend la place (aussi entre deux manches) ; l'hôte relié le note lui-même, sinon par le document
          if (!on.host && on.st && !on.muet && on.n1) on.n1.envoyerCtl({ t: "q" });
          else {
            S.bot[CC.me] = 1;
            S.seq++;
            S.at = Date.now();
            if (ccGens(S).length) {
              ccEcrit(S, on);
              if (on.host) for (const u in on.L) on.L[u].st && on.L[u].n.envoyerCtl({ t: "x", S });
              else on.n1 && on.n1.envoyerCtl({ t: "q" });
            }
          }
        }
        const code = on && on.code;
        ccStop();
        bwStop();
        if (code) {
          RM.bk = "";
          RM.go = 0;
          RM.scr = "";
          clearInterval(RM.hb);
          clearInterval(RM.cd);
          try {
            RM.unsub && RM.unsub();
          } catch (e) {}
          RM.unsub = null;
          (async () => {
            try {
              const r = rd(await rmRef(code).get());
              if (r && r.p) {
                r.p = r.p.filter((p) => p.u !== on.uid);
                const nh = r.p.find((p) => p.u);
                if (!nh) r.st = "x";
                else if (r.h === on.uid) r.h = nh.u;
                await rmPut(code, r);
              }
            } catch (e) {}
          })();
          RM.r = null;
          RM.code = "";
          const nb = $("#nav");
          nb && (nb.hidden = !1);
        }
        ccHub();
      },
    });
  }, 0);
  window.ccHub = ccHub;
  /* tutoriel (games/carcache/tuto.js) : état de la partie en cours */
  window.CCTU = () => CC;
  const _sb = window.socBody;
  if (typeof _sb === "function")
    window.socBody = function () {
      const h = _sb.apply(this, arguments),
        k = '<h2 class="s">Ajouter un ami</h2>';
      if (h.indexOf(k) < 0) return h;
      const g = RM.sg || "carcache";
      return h.replace(
        k,
        () =>
          `<h2 class="s">Salon avec un code</h2><section class="glass play soc-i"><p class="note" style="margin:0 0 10px">Crée un salon, ou entre le code d’un ami. Tu choisiras le jeu dans le salon.</p><div style="display:flex;gap:8px;margin-top:4px"><button class="btn" data-a="rmNewS" style="flex:1">Créer un salon</button><button class="btn alt" data-a="rmCodeS" style="flex:1">Entrer un code</button></div></section>` +
          k,
      );
    };
})();
