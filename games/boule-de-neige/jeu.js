// Boule de neige : jeu de Noël. Mode « Bataille de neige » (dynamique) jouable ; « Respiration de neige » (calme) à venir.
// Écrans : nbHub() (choix du mode et du niveau) et nbPlay(n) (partie, canvas #nbc). Contrôles uniquement via Input.sur.
// Sauvegarde (st) : nb:lv (plus haut niveau débloqué), nb:st (étoiles par niveau), nb:ko (échecs d'affilée), nb:gau (gaucher).
(() => {
  const ID = "neige";
  const MAXLV = 10; // niveaux faits à la main (10 = le Gros Père Bonhomme) ; ensuite niveaux générés à l'infini
  const BOSSHP = 6;
  // n = bonshommes à toucher, w = vagues, sim = simultanés max, tel = télégraphie (s), mix = composition (N Mitaine, I Igloo, G Patineur)
  const LV = [
    { n: 4, w: 2, sim: 2, tel: 1.7, mix: "N", rw: 20, tuto: 1 },
    { n: 5, w: 2, sim: 2, tel: 1.6, mix: "NNINN", rw: 25 },
    { n: 7, w: 2, sim: 2, tel: 1.5, mix: "NNGNING", rw: 30 },
    { n: 8, w: 3, sim: 2, tel: 1.4, mix: "NIGNNGIN", rw: 35 },
    { n: 9, w: 3, sim: 3, tel: 1.35, mix: "NIGNGNIN", rw: 40, feint: 0.1 },
    { n: 10, w: 3, sim: 3, tel: 1.25, mix: "NIGNGNIN", rw: 45, feint: 0.12, paci: 1 },
    { n: 12, w: 3, sim: 3, tel: 1.15, mix: "NGNIGNNG", rw: 50, feint: 0.15, paci: 1, cross: 1 },
    { n: 14, w: 4, sim: 3, tel: 1.05, mix: "IINGNIGN", rw: 55, feint: 0.2, paci: 1, cross: 1 },
    { n: 15, w: 4, sim: 4, tel: 1.0, mix: "NIGNGINN", rw: 60, feint: 0.2, paci: 1, cross: 1, frag: 1 },
    { n: 4, w: 1, sim: 3, tel: 1.1, mix: "N", rw: 100, boss: 1 },
  ];
  const DECOR = ["La clairière enneigée", "Le lac gelé", "La forêt de sapins géants", "La montagne", "La nuit polaire"];
  const TOD = ["jour", "soir", "nuit"];
  const TODN = { jour: "de jour", soir: "au crépuscule", nuit: "de nuit" };
  const palOf = (n) => Math.floor((n - 1) / 5) % 5;
  const todOf = (n) => TOD[(n - 1) % 3];
  const todNow = () => {
    const h = new Date().getHours();
    return h >= 7 && h < 17 ? "jour" : h >= 17 && h < 20 ? "soir" : "nuit";
  };
  // Bonshommes propres à un moment : V Ballon (jour), J Jongleur (soir), O Ombre (nuit) ; T Géant (toujours, niv. 18+)
  const SPEC = { jour: ["V", 11], soir: ["J", 13], nuit: ["O", 15] };
  // Niveau n : table pour 1 à 10, puis génération sans fin (boss tous les 10, répit en 5)
  const genLv = (n) => {
    const tod = todOf(n);
    if (n <= LV.length) {
      const L = Object.assign({}, LV[n - 1]);
      L.paci = L.paci && tod !== "jour";
      return Object.assign(L, { tod, pal: palOf(n) });
    }
    const k = n - 10,
      boss = n % 10 === 0,
      repit = n % 10 === 5,
      sp = SPEC[tod];
    let mix = "NIGNNGIN";
    n >= sp[1] && (mix += sp[0] + sp[0]);
    n >= 18 && (mix += "T");
    n >= 25 && (mix += sp[0]);
    return {
      n: boss ? 6 : Math.min(22, 12 + Math.floor(k / 3)) - (repit ? 4 : 0),
      w: boss ? 1 : Math.min(5, 3 + Math.floor(k / 12)),
      sim: boss ? 4 : Math.min(5, 3 + Math.floor(k / 10)),
      tel: Math.max(0.65, 1 - k * 0.01) + (repit ? 0.15 : 0),
      mix,
      rw: boss ? 100 : 60 + Math.min(60, k * 2),
      feint: 0.2,
      paci: tod !== "jour",
      cross: 1,
      boss: boss ? 1 : 0,
      bossHp: 6 + Math.floor(n / 20) * 2,
      repit,
      tod,
      pal: palOf(n),
    };
  };
  // Mode Rank : vagues sans fin de plus en plus dures, le moment de la journée tourne à chaque vague
  const rankWave = (w) => {
    const tod = TOD[w % 3],
      eq = 3 + Math.floor(w * 1.6),
      sp = SPEC[tod];
    let mix = "NIGNNGIN";
    eq >= sp[1] - 4 && (mix += sp[0] + sp[0]);
    eq >= 16 && (mix += "T");
    return {
      n: 1e9,
      cnt: 4 + Math.floor(w * 0.8),
      w: 1e9,
      sim: Math.min(5, 2 + Math.floor(w / 3)),
      tel: Math.max(0.65, 1.5 - w * 0.06),
      mix,
      feint: w >= 3 ? 0.2 : 0,
      paci: tod !== "jour",
      cross: w >= 5 ? 1 : 0,
      boss: w % 6 === 5 ? 1 : 0,
      bossHp: 4 + Math.floor(w / 6) * 2,
      tod,
      pal: Math.floor(w / 3) % 5,
      rw: 0,
    };
  };
  const RANG = ["Flocon curieux", "Marcheur de neige", "Souffle de l’aurore", "Gardien de l’hiver"];
  // Game feel (secondes)
  const SPLAT = 3.2; // durée de l'éblouissement après une boule reçue
  const PEEK = 0.2, BACK = 0.25, DIVE = 0.15, DIVEREC = 0.5, RELOAD = 0.4;
  const CH0 = 0.4, CH1 = 1.2, CHBUZZ = 1.5, SAMESIDE = 0.5;
  const REACH = 0.86; // on voit presque tout le terrain de son côté ; l'autre côté sort de l'écran
  const OUTT = 1e9; // tactile : on reste dehors jusqu'à ce qu'on rentre soi-même (glisser vers le centre/le bas, ou toucher le fort)
  const AMMO = 5, AMMOT = 0.225; // réserve de boules : 5 au plus, 1 refaite toutes les 0,225 s à l'abri
  const STEP = 0.4; // temps pour sortir de derrière son petit mur
  const zone = () => (S && S.cl ? rnd(-0.78, 0.78) : (Math.random() < 0.5 ? -1 : 1) * rnd(0.42, 0.92)); // part de l'écran atteignable depuis un côté
  const MITC = ["#ff8a8a", "#7fd3c8", "#ffd27a", "#b9a2ff", "#8fc4ff"];

  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (p) => p * p * (3 - 2 * p);
  const calm = () => document.body.classList.contains("calm");
  const gau = () => !!st.get("nb:gau", 0);
  const best = () => Math.max(1, st.get("nb:lv", 1));
  const stars = () => st.get("nb:st", {}) || {};
  const rang = () => RANG[best() > 30 ? 3 : best() > 15 ? 2 : best() > 5 ? 1 : 0];

  // ---------- Sons (Web Audio commun : AC, mg) ----------
  let NZ = null;
  const ok = () => !(S && S.demo && !RS) && typeof AC !== "undefined" && AC && typeof mg !== "undefined" && mg && prefs().sfx;
  const noise = () => {
    if (NZ) return NZ;
    const b = AC.createBuffer(1, AC.sampleRate * 0.6, AC.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return (NZ = b);
  };
  const nz = (dur, f0, f1, g, type = "bandpass", q = 1.2) => {
    if (!ok()) return;
    const t = AC.currentTime,
      s = AC.createBufferSource(),
      f = AC.createBiquadFilter(),
      a = AC.createGain();
    s.buffer = noise();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + 0.012);
    a.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f);
    f.connect(a);
    a.connect(mg);
    s.start(t);
    s.stop(t + dur + 0.05);
  };
  const bell = (fr, g = 0.08, dur = 1.4, dl = 0) => {
    if (!ok()) return;
    const t = AC.currentTime + dl;
    [
      [1, 1],
      [2.76, 0.35],
      [5.4, 0.12],
    ].forEach(([m, k]) => {
      const o = AC.createOscillator(),
        a = AC.createGain();
      o.frequency.value = fr * m;
      a.gain.setValueAtTime(0, t);
      a.gain.linearRampToValueAtTime(g * k, t + 0.005);
      a.gain.exponentialRampToValueAtTime(0.0005, t + dur / m);
      o.connect(a);
      a.connect(mg);
      o.start(t);
      o.stop(t + dur + 0.1);
    });
  };
  const bellTick = () => bell(1568, 0.02, 0.25);
  const SND = {
    pouf: () => (nz(0.32, 1400, 260, 0.32), bell(1318, 0.035, 0.6, 0.05)),
    lance: () => nz(0.22, 600, 2600, 0.28, "bandpass", 0.8),
    fort: () => nz(0.28, 500, 160, 0.62, "lowpass", 0.7),
    touche: () => (nz(0.4, 900, 200, 0.4, "lowpass", 0.8), bell(392, 0.04, 0.5)),
    impact: () => nz(0.18, 1800, 500, 0.32),
    charge: () => bell(1760, 0.055, 0.25),
    atch: () => (nz(0.12, 3000, 1800, 0.12, "highpass", 0.6), nz(0.3, 2400, 600, 0.16)),
    merci: () => [1046, 1318, 1568].forEach((f, i) => bell(f, 0.05, 1.2, i * 0.09)),
    gel: () => (nz(0.5, 3200, 900, 0.11, "highpass", 0.7), [1568, 1175, 880].forEach((f, i) => bell(f, 0.027, 0.9, i * 0.07))),
    mur: () => nz(0.22, 700, 220, 0.5, "lowpass", 0.8),
    gagne: () => [784, 988, 1175, 1568].forEach((f, i) => bell(f, 0.06, 1.8, i * 0.14)),
    vague: () => [880, 1175].forEach((f, i) => bell(f, 0.045, 1.2, i * 0.12)),
  };

  // ---------- État ----------
  let RS = null; // séance de « Respiration de neige » en cours
  let S = null, CV = null, C = null, W = 0, H = 0, DPR = 1, RAF = 0, ARR = [], BG = null, FLK = [];

  // v1806 : la partie tourne à toutes les images de l'écran (la limite d'i/s la rendait saccadée, ~25 i/s)
  const libre = (on) => window.CalmosIPS && CalmosIPS.libre && CalmosIPS.libre(on);
  // v2000 : une seule boucle à la fois ; une image demandée par une ancienne boucle (ex. démo Bataille quand on
  // passe en Respiration dans le lobby) ne fait plus rien.
  const rafSeul = (f) => {
    const id = requestAnimationFrame((ts) => id === RAF && f(ts));
    return id;
  };
  const stop = () => {
    libre(0);
    document.body.classList.remove("nbjeu");
    cancelAnimationFrame(RAF);
    RAF = 0;
    ARR.forEach((f) => f());
    ARR = [];
    S = null;
    RS = null;
  };

  const size = () => {
    if (!CV) return;
    const r = CV.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    CV.width = Math.round(W * DPR);
    CV.height = Math.round(H * DPR);
    BG = null;
    FLK = [...Array(70)].map(() => ({ x: Math.random(), y: Math.random(), r: rnd(0.6, 2.4), v: rnd(0.02, 0.06), d: rnd(0, 6) }));
  };

  // ---------- Projection du terrain ----------
  const HZ = () => H * 0.38;
  const NR = () => H * 0.8;
  const R0 = () => Math.min(W * 1.35, H * 1.25) * 0.058;
  const proj = (wx, z) => {
    const s = 0.3 + 0.8 * z;
    return {
      x: W / 2 + S.camX * (0.35 + 0.65 * z) + wx * W * 0.4 * (0.62 + 0.38 * z),
      y: HZ() + (NR() - HZ()) * z + S.camY * (0.4 + 0.6 * z),
      s,
    };
  };

  // ---------- Partie ----------
  const mkEnemy = (k) => {
    const L = S.L,
      e = {
        k,
        wx: zone(),
        z: 0.02,
        sz: rnd(0.46, 0.72),
        st: "arrive",
        ph: rnd(0, 6),
        t: 0,
        cd: rnd(0.8, 1.8),
        hp: k === "I" ? (S.lv >= 8 ? 3 : 2) : 1,
        hit: 0,
        blink: rnd(1, 4),
        look: 0,
        col: MITC[(Math.random() * MITC.length) | 0],
        col2: MITC[(Math.random() * MITC.length) | 0],
        pom: { x: 0, y: 0, vx: 0, vy: 0 },
        trail: [],
        vx: 0,
      };
    if (k === "I") e.armor = e.hp === 3 ? ["ventre", "torse"] : ["torse"];
    if (k === "G") {
      e.xa = e.wx;
      e.xb = -Math.sign(e.wx || 1) * rnd(0.55, 0.9);
      e.gp = 0;
      e.gd = rnd(2.8, 4.2) * (1.1 - S.lv * 0.02);
    }
    if (k === "B") {
      Object.assign(e, { wx: 0, z: 0.05, sz: 0.3, hp: S.L.bossHp || BOSSHP, mhp: S.L.bossHp || BOSSHP, sc: 0.8 + BOSSHP * 0.22, cd: 2.5, col: "#e85a5a" });
      S.demo || banner("Le Gros Père Bonhomme !", "Chaque coup lui fait perdre une boule");
    }
    if (k === "T") Object.assign(e, { hp: 3, cd: rnd(1.5, 2.5) });
    if (!S.demo) {
      const v = seen();
      v.includes(k) || (v.push(k), st.set("nb:vu", v), k !== "N" && setTimeout(() => S && tip(`Nouveau bonhomme : <b>${(ALMA.find((a) => a[0] === k) || [])[1] || ""}</b> ! Il est ajouté à la fiche des bonshommes.`), 600));
    }
    if (k === "O") e.vis = 1;
    if (k === "V") e.hx = null;
    if (k === "P") {
      const side = Math.random() < 0.5 ? -1 : 1;
      Object.assign(e, { wx: side * 1.25, z: rnd(0.28, 0.38), sz: 0, st: "passe", dir: -side, hp: 99, cd: 1e9 });
    }
    // Éviter de se superposer à un autre bonhomme
    if (k !== "P" && k !== "B")
      for (let tries = 0; tries < 8; tries++) {
        if (!S.en.some((o) => o.k !== "P" && Math.abs(o.wx - e.wx) < 0.32 && Math.abs(o.sz - e.sz) < 0.2)) break;
        e.wx = zone();
        if (k === "G") e.xa = e.wx;
      }
    if ((k === "N" || k === "I") && S.walls) {
      const w = S.walls.find((w) => w.hp > 0 && !w.occ);
      if (w && Math.random() < 0.7) {
        w.occ = e;
        e.wall = w;
        e.hx = e.wx = w.wx;
        e.dir = Math.abs(w.wx) > 0.7 ? -Math.sign(w.wx) : Math.random() < 0.5 ? -1 : 1;
        e.ox = 0;
        e.sz = w.z - 0.07;
      }
    }
    if (!e.wall && k !== "P" && (k === "V" || k === "T" || k === "J" || k === "N" || k === "G" || k === "I") && S.lv >= 2 && Math.random() < (S.demo ? 0.4 : 0.35)) {
      e.from = Math.sign(e.wx) || 1;
      e.tx = e.wx;
      e.wx = e.from * 1.3;
      e.z = e.sz;
      if (k === "G") e.xa = e.tx;
    }
    e.dk = 0;
    e.pk = rnd(1.5, 3);
    if (S.lv === 1 && !S.firstDone) ((S.firstDone = 1), (e.cd = 5));
    S.en.push(e);
    return e;
  };

  // Petits murs de neige derrière lesquels les bonshommes se cachent
  const mkWalls = (n) => {
    const sg = Math.random() < 0.5 ? -1 : 1,
      xs = n === 1 ? [sg * 0.62] : n < 5 ? [-0.62, 0.62] : [sg * 0.48, sg * 0.86, -sg * 0.64];
    return xs.map((wx) => ({ wx: wx + rnd(-0.05, 0.05), z: rnd(0.5, 0.64), hp: 3, max: 3, sh: 0, occ: null, up: 0 }));
  };
  const wallRect = (w) => {
    const p = proj(w.wx, w.z),
      r = R0() * p.s,
      h = w.hp > 0 ? r * 1.75 * Math.max(0.3, w.hp / w.max) * ease(Math.min(1, w.up)) : 0;
    return { x: p.x, y: p.y, hw: r * 1.55, h, r };
  };
  const hitWall = (w, full) => {
    const q = wallRect(w);
    w.sh = 0.3;
    puff(q.x, q.y - q.h, 10, q.r * 0.6, "#f4f8ff");
    SND.mur();
    w.occ && w.occ.ox < 0.6 && Math.random() < 0.5 && txt(q.x, q.y - q.h - q.r * 1.2, "Raté ! Il est caché", "#e9f3ff");
  };

  const waveSizes = (n, w) => {
    const a = [];
    let left = n;
    for (let i = 0; i < w; i++) {
      const k = Math.round(left / (w - i));
      a.push(k);
      left -= k;
    }
    return a.sort((x, y) => x - y);
  };

  const startWave = () => {
    if (S.rk) {
      S.L = rankWave(S.wave);
      if (S.L.tod !== S.tod || S.L.pal !== S.pal) ((S.tod = S.L.tod), (S.pal = S.L.pal), (BG = null));
    }
    const L = S.L,
      sizes = S.rk ? [L.cnt] : waveSizes(L.n, L.w),
      cnt = S.rk ? L.cnt : sizes[S.wave],
      before = S.rk ? 0 : sizes.slice(0, S.wave).reduce((a, b) => a + b, 0);
    S.queue = [...Array(cnt)].map((_, i) => L.mix[((before + i) * 3 + S.wave) % L.mix.length]);
    // le Gros Père Bonhomme arrive après les autres
    if (L.boss && (S.rk || S.wave === 0)) S.queue.splice(Math.min(3, S.queue.length), 0, "B");
    S.spawnT = 0.6;
    S.fort = [S.fmax, S.fmax];
    S.paciT = L.paci && S.wave >= 1 ? rnd(2.5, 5) : -1;
    S.state = "play";
    hud();
  };

  const level = (n, rk, cl) => {
    const L = rk ? rankWave(0) : genLv(n);
    S = {
      lv: n,
      L,
      t: 0,
      state: "intro",
      introT: 2.2,
      wave: 0,
      queue: [],
      spawnT: 0,
      en: [],
      pb: [],
      eb: [],
      parts: [],
      txt: [],
      fall: [],
      lives: 3,
      maxL: 3,
      kills: 0,
      score: 0,
      bonus: 0,
      pos: 0,
      tgt: 0,
      mode: "in",
      lock: 0,
      inv: 0,
      camX: 0,
      camY: 0,
      ch: -1,
      chSrc: "",
      buzz: 0,
      reload: 0,
      pend: -1,
      rx: W / 2,
      ry: H * 0.5,
      ax: W / 2,
      ay: H * 0.5,
      aimSrc: "kb",
      mag: 0,
      lean: { key: 0, touch: null },
      fmax: L.frag ? 3 : 5,
      fort: [3, 3],
      fortHit: [0, 0],
      lastSide: Math.random() < 0.5 ? -1 : 1,
      imp: [],
      splat: [],
      shake: 0,
      lastFeint: false,
      tuto: L.tuto ? 0 : -1,
      ptrs: {},
      aimPtr: null,
      ind: Math.max(0.45, 0.72 - 0.03 * (n - 1)),
      fl: Math.max(0.7, 1.08 - 0.04 * (n - 1)),
      walls: [],
      rk: rk ? 1 : 0,
      cl: cl ? 1 : 0,
      tod: L.tod,
      pal: L.pal,
      ammo: AMMO,
      amT: 0,
    };
    S.walls = cl ? [] : mkWalls(rk ? 5 : n);
    S.fort = [S.fmax, S.fmax];
    hud();
    ov("");
    tuto();
  };

  // Côté où le joueur est exposé : -1 gauche, 1 droite, 0 à l'abri
  // Zone du corps à l'écran ; boss : pile de 1 à 3 boules selon ses points de vie
  const bossSegs = (e) => (e.hp > 4 ? 3 : e.hp > 2 ? 2 : 1);
  const BSEG = [1, 0.76, 0.56];
  const body = (e) => {
    const p = proj(e.wx, e.z);
    if (e.k === "B") {
      const r = R0() * p.s * e.sc,
        rs = BSEG.slice(3 - bossSegs(e)),
        h = rs.reduce((a, v) => a + v * 1.85, 0) * r;
      return { x: p.x, y: p.y - h / 2, rx: r * rs[0] * 1.05 + W * 0.01, ry: h / 2 + W * 0.01, r, p };
    }
    const r = R0() * p.s * (SCL[e.k] || 1);
    return { x: p.x, y: p.y - lift(e, r) - r * 1.75 + (e.dk || 0) * r * 1.9, rx: r * 1.15 + W * 0.012, ry: r * 1.95 + W * 0.012, r, p };
  };
  // Caché derrière son petit mur (une fois arrivé), ou Ombre presque invisible : intouchable
  const hid = (e) => (!!e.wall && e.st !== "arrive" && e.ox < 0.6) || (e.k === "O" && e.vis < 0.4);
  const SCL = { T: 1.55 };
  const lift = (e, r) => (e.k === "V" ? r * (2.5 + Math.sin(S.t * 1.5 + e.ph) * 0.18) * (1 - ease(e.drop || 0)) : 0);
  const exposed = () => (S.pos < -0.5 ? -1 : S.pos > 0.5 ? 1 : 0);

  const activeAtk = () => S.en.filter((e) => e.st === "windup" && !e.feint).length + S.eb.length;

  const tryAttack = (e) => {
    const L = S.L,
      cap = S.lv < 4 ? 1 : 2;
    if (activeAtk() >= cap) return (e.cd = rnd(0.3, 0.7));
    let side = exposed() || (Math.random() < 0.7 ? S.lastSide : -S.lastSide);
    if (L.cross) {
      const other = S.eb[0] || S.en.find((o) => o.st === "windup" && !o.feint);
      if (other) side = -(other.side || side);
    }
    const feint = !!L.feint && !S.lastFeint && Math.random() < L.feint;
    const tImp = S.t + L.tel * (e.k === "B" ? 1.25 : e.k === "T" ? 1.2 : 1) + S.fl * (e.k === "B" ? 1.15 : e.k === "T" ? 1.1 : 1) + (e.wall ? STEP : 0);
    if (!feint && S.imp.some((i) => i.side === side && Math.abs(i.t - tImp) < SAMESIDE)) return (e.cd = 0.25);
    S.lastFeint = feint;
    e.st = e.wall ? "sort" : "windup";
    e.t = 0;
    e.side = side;
    e.feint = feint;
    e.brk = !!L.brk && Math.random() < 0.5;
    if (!feint) S.imp.push({ side, t: tImp, e });
  };

  const release = (e) => {
    e.st = "throw";
    e.t = 0;
    if (e.feint) {
      SND.atch();
      const p = proj(e.wx, e.z),
        r = R0() * p.s;
      puff(p.x + r * 0.3, p.y - r * 3.25, 10, r * 0.5, "#ffffff");
      txt(p.x, p.y - r * 4.2, "Atchoum !", "#e9f3ff");
      return;
    }
    if (e.k === "B") {
      const bb = body(e);
      S.eb.push({ x0: bb.x + bb.rx * 0.8, y0: bb.y, side: e.side, t: 0, dur: S.fl * 1.15, r0: bb.r * 0.35, big: 1, from: e });
      SND.fort();
      if (e.hp <= 3 || Math.random() < 0.35) e.volley = { t: 0.75, side: -e.side };
      return;
    }
    const bb = body(e),
      r = bb.r;
    S.eb.push({ x0: bb.x + r * 0.9, y0: bb.y - r * 1.1, side: e.side, t: 0, dur: S.fl * (e.k === "T" ? 1.1 : 1), r0: r * 0.22, big: e.k === "T", from: e });
    e.k === "J" && (e.volley = { t: 0.62, side: e.side });
    SND.lance();
  };

  const hurtMe = (side) => {
    S.lives--;
    S.hitT = (S.hitT || 0) + 1;
    S.inv = 1;
    S.lock = 0.6;
    S.outT = 0;
    S.pad = null;
    S.tgt = 0;
    S.ch = -1;
    S.pend = -1;
    S.shake = 0.35;
    const cx = W / 2 + side * W * 0.22;
    S.splat.push({ x: cx, y: H * 0.45, r: Math.max(W, H) * 0.32, t: 0, d: 0, big: 1 });
    for (let i = 0; i < 18; i++)
      S.splat.push({ x: cx + rnd(-W * 0.42, W * 0.42), y: H * 0.45 + rnd(-H * 0.35, H * 0.35), r: rnd(0.07, 0.19) * Math.min(W, H), t: 0, d: rnd(0, 6) });
    SND.touche();
    vib([40, 30, 40]);
    hud(1);
    if (S.lives <= 0) lose();
  };

  // x d'arrivée d'une boule ennemie : penché du même côté elle vient vers nous ; penché de l'autre, elle sort de l'écran
  const ebX = (side) => {
    const lp = ease(Math.abs(S.pos)),
      same = Math.sign(S.pos) === (side < 0 ? -1 : 1);
    return W / 2 + side * W * (0.3 * (1 - (same ? 0.85 * lp : 0)) + (same ? 0 : 0.5 * lp));
  };

  const fortHit = (b) => {
    const i = b.side < 0 ? 0 : 1,
      x = ebX(b.side),
      y = fortTop(i);
    puff(x, y, 14, Math.min(W, H) * 0.05, "#f4f8ff");
    SND.fort();
    S.fortHit[i] = 0.35;
    for (let k = 0; k < 4; k++)
      S.parts.push({ x: x + rnd(-W * 0.06, W * 0.06), y, vx: rnd(-60, 60), vy: rnd(-160, -60), t: 0, d: 0.7, s: rnd(3, 6), c: "#eef4ff" });
  };

  const enemyImpact = (b) => {
    S.imp = S.imp.filter((i) => i.e !== b.from);
    const ex = exposed();
    if (S.inv <= 0 && !S.demo && (S.cl || ex === b.side)) hurtMe(b.side);
    else fortHit(b);
  };

  const kill = (e, full) => {
    e.st = "pouf";
    e.t = 0;
    S.kills++;
    S.score += (full ? 150 : 100) * (e.k === "B" ? 5 : e.k === "T" ? 2 : 1);
    const p = proj(e.wx, e.z),
      r = R0() * p.s * (e.k === "B" ? e.sc : SCL[e.k] || 1);
    puff(p.x, p.y - r * 1.8, e.k === "B" ? 50 : 26, r * 1.1, "#ffffff");
    if (e.k === "B") {
      for (let i = 0; i < 30; i++) S.parts.push({ x: p.x, y: p.y - r * 2, vx: rnd(-220, 220), vy: rnd(-320, -80), t: 0, d: rnd(1, 1.8), s: rnd(3, 6), star: 1, c: ["#ffe48a", "#ffffff", "#ff9ab0", "#9ad4ff"][i % 4] });
      txt(p.x, p.y - r * 3, "Le Gros Père Bonhomme fait POUF !", "#ffe39a");
      S.shake = 0.4;
    }
    for (let i = 0; i < 9; i++) S.parts.push({ x: p.x, y: p.y - r * 2, vx: rnd(-80, 80), vy: rnd(-180, -60), t: 0, d: rnd(0.8, 1.3), s: rnd(2, 4.5), star: 1, c: i % 2 ? "#ffe48a" : "#ffffff" });
    e.hat = { x: p.x, y: p.y - r * 3.6, vx: rnd(-40, 40), vy: -rnd(160, 230), a: 0, va: rnd(-5, 5) };
    txt(p.x, p.y - r * 3.2, "pouf !", "#ffffff");
    SND.pouf();
    vib(18);
    hud();
  };

  const hitEnemy = (e, full) => {
    const p = proj(e.wx, e.z),
      r = R0() * p.s * (SCL[e.k] || 1);
    if (e.k === "V" && !e.popped) {
      e.popped = 1;
      txt(p.x, p.y - lift(e, r) - r * 5, "Pop !", "#ffd0d0");
      puff(p.x, p.y - lift(e, r) - r * 4.1, 12, r * 0.5, "#ffd0d0");
      SND.impact();
      e.hit = 0.4;
      return;
    }
    if (e.k === "P") {
      if (e.sulk) return;
      e.sulk = 1;
      e.dir = e.wx < 0 ? -1 : 1;
      txt(p.x, p.y - r * 4, "Hmph…", "#ffe9b0");
      SND.impact();
      return;
    }
    if (e.k === "B") {
      const before = bossSegs(e),
        bb = body(e);
      e.hp = Math.max(0, e.hp - (full ? 2 : 1));
      if (e.hp <= 0) return kill(e, full);
      if (bossSegs(e) < before) {
        S.fall.push({ x: bb.x, y: bb.p.y - bb.r * 0.9, vx: (Math.random() < 0.5 ? -1 : 1) * rnd(120, 180), vy: -rnd(60, 120), a: 0, va: rnd(-4, 4), s: bb.r * 1.6, t: 0, round: 1, ground: bb.p.y });
        txt(bb.x, bb.y - bb.ry - 20, "Ouf ! Il rapetisse !", "#ffe39a");
      } else txt(bb.x, bb.y - bb.ry - 10, full ? "−2" : "−1", "#ffffff");
      e.hit = 0.5;
      puff(bb.x, bb.y, 14, bb.r * 0.5, "#ffffff");
      SND.impact();
      vib(25);
      hud();
      return;
    }
    let dmg = full ? 2 : 1;
    while (dmg-- > 0 && e.hp > 0) {
      e.hp--;
      if (e.armor && e.armor.length && e.hp > 0) {
        const piece = e.armor.pop(),
          y = p.y - r * (piece === "ventre" ? 0.95 : 2.2);
        for (let i = 0; i < 4; i++)
          S.fall.push({ x: p.x + (i % 2 ? 1 : -1) * r * 0.3, y: y + (i < 2 ? -r * 0.25 : r * 0.25), vx: rnd(-70, 70), vy: rnd(-160, -40), a: 0, va: rnd(-7, 7), s: r * 0.34, t: 0, c: "rgba(170,225,255,.85)", ice: 1, ground: p.y });
        SND.impact();
      }
    }
    if (e.hp <= 0) return kill(e, full);
    e.hit = 0.4;
    puff(p.x, p.y - lift(e, r) - r * 2, 10, r * 0.6, "#ffffff");
  };

  // Bonhomme visible sous un point de l'écran (avec la caméra actuelle)
  const enemyAt = (tx, ty, marge = 1) => {
    let tgt = null,
      bd = 1e9;
    for (const e of S.en) {
      if (e.st === "pouf") continue;
      let d;
      if (hid(e)) {
        // caché : seule la tête qui dépasse du mur peut être touchée
        const p = proj(e.wx, e.z),
          r = R0() * p.s,
          hx = p.x,
          hy = p.y - r * 3.12 + (e.dk || 0) * r * 1.9,
          hr = r * 0.62 * marge,
          q = e.wall ? wallRect(e.wall) : null;
        if (q && hy + hr * 0.4 > q.y - q.h) continue;
        d = ((tx - hx) ** 2 + (ty - hy) ** 2) / (hr * hr);
      } else {
        const b = body(e);
        d = ((tx - b.x) / (b.rx * marge)) ** 2 + ((ty - b.y) / (b.ry * marge)) ** 2;
      }
      if (d < 1 && d < bd) ((bd = d), (tgt = e));
    }
    return tgt;
  };
  // La boule garde la vue du moment du lancer : rentrer à l'abri juste après ne fait pas rater la cible
  const lands = (b) => {
    const cx = S.camX,
      cy = S.camY;
    S.camX = b.cx;
    S.camY = b.cy;
    try {
      const L = b.lock;
      if (L && S.en.includes(L) && L.st !== "pouf" && !hid(L)) return hitEnemy(L, b.full);
      const head = enemyAt(b.tx, b.ty);
      if (head && hid(head)) return hitEnemy(head, b.full);
      for (const w of S.walls) {
        if (w.hp <= 0) continue;
        const q = wallRect(w);
        if (Math.abs(b.tx - q.x) < q.hw && b.ty > q.y - q.h && b.ty < q.y + q.r * 0.25) return hitWall(w, b.full);
      }
      const tgt = enemyAt(b.tx, b.ty);
      if (tgt) hitEnemy(tgt, b.full);
      else (puff(b.tx + (cx - b.cx) * 0.75, b.ty, 8, Math.min(W, H) * 0.025, "#ffffff"), SND.impact());
    } finally {
      S.camX = cx;
      S.camY = cy;
    }
  };

  const throwBall = (power) => {
    if (S.ammo <= 0 && !S.cl) {
      txt(W / 2, H * 0.62, "Plus de boules !", "#ffe39a");
      SND.impact();
      S.noAmmo || ((S.noAmmo = 1), tip("Ta réserve est vide : <b>rentre à l’abri</b> pour refaire des boules."));
      return;
    }
    S.cl || S.ammo--;
    hud();
    const full = power >= CH1;
    const side = exposed() || 1;
    // v1812 : le bonhomme touché du doigt reste la cible, même si la caméra a bougé entre le toucher et le lancer
    let tx = S.ax,
      ty = S.ay,
      lk = null;
    const T = S.tLock;
    S.tLock = null;
    if (T && S.en.includes(T) && T.st !== "pouf" && !hid(T)) {
      const bb = body(T),
        ok = S.cl || !exposed() || (exposed() < 0 ? bb.x <= W * REACH + bb.rx : bb.x >= W * (1 - REACH) - bb.rx);
      ok && ((tx = bb.x), (ty = bb.y), (lk = T));
    }
    S.pb.push({ x0: W / 2 + side * W * 0.18, y0: H * 0.95, tx, ty, t: 0, dur: 0.34, full, r0: Math.min(W, H) * (full ? 0.05 : 0.035), cx: S.camX, cy: S.camY, lock: lk || enemyAt(tx, ty, tactile() ? 1.35 : 1.15) });
    S.reload = RELOAD;
    S.lastSide = side;
    SND.lance();
    vib(12);
    if (S.tuto === 1) ((S.tuto = 2), tuto());
  };

  const startCharge = (src) => {
    if (!S || !["play", "break", "intro"].includes(S.state) || S.ch >= 0) return;
    S.ch = S.t;
    S.chSrc = src;
    // côté de sortie : tactile = côté de l'écran touché (si à l'abri) ; clavier = dernier côté ; souris = jamais (← → seulement)
    S.chSide = src === "ptr" ? 0 : src === "touch" ? S.tSide : exposed() || S.lastSide;
    if (src === "ptr" && !S.cl && !exposed() && !S.mTip) ((S.mTip = 1), tip("Penche-toi avec <b>← →</b> (ou Q / D), puis clique pour lancer."));
    S.buzz = 0;
    S.chFull = 0;
  };
  const endCharge = (src) => {
    if (!S || S.ch < 0 || (src && S.chSrc !== src)) return;
    const held = S.t - S.ch;
    S.ch = -1;
    if (S.reload > 0) return;
    if (S.cl || Math.abs(S.pos) > 0.85) throwBall(held);
    else S.pend = held; // lancé dès que le joueur est sorti
  };
  const dive = () => {
    if (!S || S.state !== "play" || S.cl) return;
    S.tLock = null;
    if (Math.abs(S.pos) > 0.05) ((S.mode = "dive"), (S.lock = DIVE + DIVEREC));
    S.ch = -1;
    S.pend = -1;
    S.tgt = 0;
    S.outT = 0;
    S.chSide = 0;
  };

  const lose = () => {
    S.state = "lose";
    if (S.rk) {
      const rec = typeof infSave === "function" && infSave(ID, S.score),
        g = dmR(ID, Math.min(60, S.wave * 4));
      fl += g;
      st.set("fl", fl);
      return setTimeout(
        () =>
          S &&
          ov(
            `<div class="nbot lose"><small>Mode Rank · vague ${S.wave + 1}</small><b>${S.score} pts</b><span>${rec ? "Nouveau record !" : "Record : " + (typeof infBest === "function" ? infBest(ID) : 0) + " pts"}${g ? " · +" + g + " 🫧" : ""}</span><div class="nbob"><button class="nbbig" data-a="nbRk">Rejouer</button><button class="nbpill" data-a="infBd" data-v="${ID}">Classement</button><button class="nbpill" data-a="nbQ">Retour</button></div></div>`,
          ),
        900,
      );
    }
    const ko = st.get("nb:ko", { lv: 0, k: 0 });
    const k = ko.lv === S.lv ? ko.k + 1 : 1;
    st.set("nb:ko", { lv: S.lv, k });
    setTimeout(
      () =>
        S &&
        ov(
          `<div class="nbot lose"><small>Niveau ${S.lv}</small><b>Bisou de neige !</b><span>${S.kills}/${S.L.n} bonshommes · ${S.score} pts</span>${k >= 3 ? '<p class="nbhelp">Ce niveau résiste ? Prends un flocon de plus pour cette tentative.</p>' : ""}<div class="nbob">${k >= 3 ? `<button class="nbbig" data-a="nbBonus">Réessayer avec ❄ +1</button>` : ""}<button class="${k >= 3 ? "nbpill" : "nbbig"}" data-a="${S.cl ? "nbCl" : "nbGo"}" data-v="${S.lv}">Réessayer</button><button class="nbpill" data-a="nbQ">Retour</button></div></div>`,
        ),
      900,
    );
  };

  const win = () => {
    S.state = "win";
    BTPS.verser("nb:" + (S.cl ? "c" : "b") + ":" + S.lv, ID);
    const n = S.lv,
      sv = clamp(S.lives, 1, 3),
      all = stars(),
      first = !all[n];
    all[n] = Math.max(all[n] || 0, sv);
    st.set("nb:st", all);
    st.set("nb:ko", { lv: 0, k: 0 });
    S.cl ? n >= st.get("nb:clv", 1) && st.set("nb:clv", n + 1) : n >= best() && st.set("nb:lv", n + 1);
    const g = dmR(ID, 3 + S.bonus);
    fl += g;
    st.set("fl", fl);
    try {
      typeof styGain === "function" && (xOnS() ? xGain(3) : styGain(3));
    } catch (e) {}
    const newScarf = S.L.boss && !st.get("nb:echarpe", 0);
    newScarf && st.set("nb:echarpe", 1);
    SND.gagne();
    vib([30, 60, 30]);
    const etoiles = [1, 2, 3].map((i) => `<i class="${i <= sv ? "on" : ""}">★</i>`).join("");
    setTimeout(
      () =>
        S &&
        ov(
          `<div class="nbot win"><small>Niveau ${n} réussi !</small><div class="nbst">${etoiles}</div><b>${S.score} pts</b><span>${g ? "+" + g + " 🫧" : "Mode calme : pas de bulles"}${S.bonus ? " · dont " + S.bonus + " offertes par la Lanterne" : ""}</span><div class="nbob">${newScarf ? `<p class="nbhelp">🧣 Tu as gagné l’<b>Écharpe rouge</b> ! Elle orne maintenant ta mitaine.</p>` : ""}<button class="nbbig" data-a="${S.cl ? "nbCl" : "nbGo"}" data-v="${n + 1}">Niveau ${n + 1}</button><button class="nbpill" data-a="${S.cl ? "nbCl" : "nbGo"}" data-v="${n}">Rejouer</button><button class="nbpill" data-a="nbQ">Retour</button></div></div>`,
        ),
      1100,
    );
    hud();
  };

  // ---------- Particules et textes ----------
  const puff = (x, y, n, r, c) => {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2),
        v = rnd(0.4, 1) * r * 2.4;
      S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - r * 0.6, t: 0, d: rnd(0.45, 0.9), s: rnd(0.18, 0.42) * r, c });
    }
  };
  const txt = (x, y, s, c) => S.txt.push({ x, y, s, c, t: 0 });

  // ---------- Mise à jour ----------
  const update = (dt) => {
    S.t += dt;
    if (S.state === "intro") {
      S.introT -= dt;
      if (S.introT <= 0) startWave();
    } else if (S.state === "break") {
      S.breakT -= dt;
      if (S.breakT <= 0) startWave();
    }
    const playing = S.state === "play";

    // Penché / abri
    S.lock = Math.max(0, S.lock - dt);
    S.inv = Math.max(0, S.inv - dt);
    S.reload = Math.max(0, S.reload - dt);
    let tg = 0;
    const kL = Input.enfonce("bougerGauche"),
      kR = Input.enfonce("bougerDroite");
    if (kL !== kR) tg = kL ? -1 : 1;
    else if (S.pad) tg = S.pad.side;
    else if ((S.ch >= 0 || S.pend >= 0) && S.chSide) tg = S.chSide;
    else if (S.outT > 0) tg = S.tSide;
    S.aimPtr || S.pad || (S.outT = Math.max(0, (S.outT || 0) - dt));
    if (S.lock > 0 || !(playing || S.state === "break" || S.state === "intro") || S.cl) tg = 0;
    if (tg && S.tuto === 0) ((S.tuto = 1), tuto());
    S.tgt = tg;
    const d = S.tgt - S.pos;
    if (Math.abs(d) > 1e-3) {
      const towardOut = Math.abs(S.tgt) > Math.abs(S.pos) && Math.sign(S.tgt) === Math.sign(S.pos || S.tgt);
      const dur = S.mode === "dive" ? DIVE : towardOut ? PEEK : BACK;
      const step = dt / dur;
      S.pos += clamp(d, -step, step);
    } else S.mode = "in";
    if (Math.abs(S.pos) < 0.02 && S.mode === "dive" && S.tgt === 0) S.mode = "in";
    const pe = ease(Math.abs(S.pos)) * Math.sign(S.pos);
    S.camX = -pe * W * (S.cl ? 0.07 : 0.42);
    S.camY = Math.abs(pe) * H * 0.03;
    if (S.pend >= 0 && Math.abs(S.pos) > 0.85 && S.reload <= 0) (throwBall(S.pend), (S.pend = -1));
    if (S.pend >= 0 && !tg) S.pend = -1;

    // Musique dynamique : vies restantes et pression des attaques
    if (typeof nbMu === "object" && !S.demo) {
      const recent = (S.hitT = (S.hitT || 0) * Math.exp(-dt / 4));
      nbMu.vies = S.lives;
      const tgI = clamp(activeAtk() * 0.35 + S.en.filter((e) => e.k !== "P" && e.st !== "pouf").length * 0.08 + recent * 0.4, 0, 1);
      nbMu.int += (Math.max(tgI, S.L.boss ? 0.5 : 0) - nbMu.int) * Math.min(1, dt * 0.6);
      nbMu.repos = !playing;
    }
    // Réserve : on refait des boules seulement à l'abri
    if ((playing || S.state === "break" || S.state === "intro") && Math.abs(S.pos) < 0.5 && S.ammo < AMMO) {
      S.amT += dt;
      if (S.amT >= AMMOT) ((S.amT = 0), S.ammo++, hud(), bellTick());
    } else if (S.ammo >= AMMO || Math.abs(S.pos) >= 0.5) S.amT = Math.max(0, S.amT - dt * 0.5);
    // Charge
    if (S.ch >= 0) {
      const h = S.t - S.ch;
      if (h >= CH1 && !S.chFull) ((S.chFull = 1), SND.charge());
      if (h >= CHBUZZ && !S.buzz) ((S.buzz = 1), vib(15));
    }

    // Visée : souris/doigt = réticule ; clavier = aimantation au plus proche
    let mx = S.rx,
      my = S.ry;
    if (S.aimSrc === "kb") {
      const side = exposed() || S.tgt || S.lastSide;
      let bestE = null,
        bd = 1e9;
      for (const e of S.en) {
        if (e.st === "pouf" || e.k === "P" || hid(e)) continue;
        const bb = body(e),
          sideOk = (bb.x - W / 2) * side >= -W * 0.08;
        if (!sideOk && !S.cl) continue;
        const dd = Math.abs(bb.x - (W / 2 + side * W * 0.25));
        if (dd < bd) ((bd = dd), (bestE = { x: bb.x, y: bb.y }));
      }
      if (bestE) ((S.rx += (bestE.x - S.rx) * Math.min(1, dt * 10)), (S.ry += (bestE.y - S.ry) * Math.min(1, dt * 10)));
      mx = S.rx;
      my = S.ry;
      S.mag = bestE ? 1 : 0;
    } else {
      S.mag = 0;
      const lim = W * (tactile() ? 0.07 : 0.045);
      let bd = lim;
      for (const e of S.en) {
        if (e.st === "pouf" || hid(e)) continue;
        const bb = body(e),
          r = bb.r,
          cx = bb.x,
          cy = bb.y,
          dd = Math.hypot(cx - S.rx, cy - S.ry) - Math.min(bb.rx, bb.ry);
        if (dd < bd) ((bd = dd), (mx = S.rx + (cx - S.rx) * 0.45), (my = S.ry + (cy - S.ry) * 0.45), (S.mag = 1));
      }
    }
    // on ne peut viser que la moitié du terrain du côté où l'on est sorti
    const ex = exposed();
    if (ex < 0 && !S.cl) mx = Math.min(mx, W * REACH);
    if (ex > 0 && !S.cl) mx = Math.max(mx, W * (1 - REACH));
    S.ax = mx;
    S.ay = my;

    // Lobby : scène vivante
    if (S.demo) {
      S.spawnT -= dt;
      const alive = S.en.filter((e) => e.k !== "P" && e.st !== "pouf").length;
      if (alive < 3 && S.spawnT <= 0) (mkEnemy(S.L.mix[(Math.random() * S.L.mix.length) | 0]), (S.spawnT = rnd(1.2, 2.4)));
      if ((S.paciT -= dt) <= 0) ((S.paciT = rnd(14, 24)), S.en.some((e) => e.k === "P") || mkEnemy("P"));
    }
    S.walls.forEach((w) => ((w.sh = Math.max(0, w.sh - dt)), (w.up = Math.min(1, w.up + dt * 1.6))));
    // Apparitions
    if (playing) {
      S.spawnT -= dt;
      const alive = S.en.filter((e) => e.k !== "P" && e.st !== "pouf").length;
      if (S.queue.length && alive < S.L.sim + (S.queue[0] === "B" ? 1 : 0) && S.spawnT <= 0) (mkEnemy(S.queue.shift()), (S.spawnT = S.queue[0] === "B" ? 3 : rnd(0.9, 1.6)));
      if (S.paciT > 0 && (S.paciT -= dt) <= 0) mkEnemy("P");
      if (!S.queue.length && !alive) {
        S.wave++;
        if (S.rk) S.score += 50 * S.wave;
        if (!S.rk && S.wave >= S.L.w) win();
        else {
          S.state = "break";
          S.breakT = 2.4;
          if (S.wave % 2 === 0 && S.lives < S.maxL) (S.lives++, txt(W - 60, 70, "+1 ❤", "#ffd0d8"));
          banner(`Vague ${S.wave + 1}`, S.rk ? TODN[rankWave(S.wave).tod] : "");
          SND.vague();
          hud();
        }
      }
    }

    // Bonshommes
    for (const e of S.en) {
      e.ph += dt * (e.st === "arrive" ? 7 : 2.2);
      e.blink -= dt;
      if (e.blink < -0.13) e.blink = rnd(2, 5);
      e.hit = Math.max(0, e.hit - dt);
      e.t += dt;
      // pompon à ressort
      const pm = e.pom,
        ax = -pm.x * 120 - pm.vx * 9 + (e.st === "arrive" ? Math.cos(e.ph) * 40 : 0) - e.vx * 60,
        ay = -pm.y * 120 - pm.vy * 9 + (e.st === "arrive" ? Math.sin(e.ph * 2) * 50 : 0);
      pm.vx += ax * dt;
      pm.vy += ay * dt;
      pm.x += pm.vx * dt;
      pm.y += pm.vy * dt;
      if (e.k === "P") {
        const sp = e.sulk ? 1.1 : 0.2;
        e.vx = e.dir * sp;
        e.wx += e.vx * dt;
        e.ph += dt * 4;
        if (e.fo != null || Math.abs(e.wx) > 0.5 / (0.4 * (0.62 + 0.38 * e.z)) + 0.12) {
          // une fois sorti de l'écran, il continue 1 s en s'estompant avant de disparaître
          const first = e.fo == null;
          e.fo = (e.fo || 0) + dt;
          if (e.fo >= 1) e.gone = 1;
          if (first && !e.sulk) {
            const p = proj(clamp(e.wx, -1, 1), e.z);
            S.bonus += 1;
            txt(p.x, p.y - 80, "Merci ! +1 🫧", "#ffe39a");
            SND.merci();
          }
        }
        continue;
      }
      // Jongleur : 2e boule du même côté, 0,62 s plus tard
      if (e.k === "J" && e.volley && (e.volley.t -= dt) <= 0) {
        const bb = body(e);
        e.st !== "pouf" && S.eb.push({ x0: bb.x - bb.r * 0.9, y0: bb.y - bb.r, side: e.volley.side, t: 0, dur: S.fl, r0: bb.r * 0.2, from: null });
        e.st !== "pouf" && SND.lance();
        e.volley = null;
      }
      // Ombre : apparaît et s'efface ; elle ne lance que visible
      if (e.k === "O") {
        const cyc = (S.t + e.ph) % 3.8,
          tv = e.st === "windup" || e.st === "throw" || e.hit > 0 || e.st === "arrive" ? 1 : cyc < 2.4 ? 1 : 0.15;
        e.vis += (tv - e.vis) * Math.min(1, dt * 5);
        if (e.st === "idle" && e.vis < 0.6) e.cd = Math.max(e.cd, 0.3);
      }
      // Ballon : flotte dans les airs de son côté
      // Ballon éclaté : le bonhomme tombe, quel que soit son état
      if (e.k === "V" && e.popped && (e.drop || 0) < 1) {
        e.drop = Math.min(1, (e.drop || 0) + dt * 1.6);
        if (e.drop >= 1) {
          const pf = proj(e.wx, e.z);
          puff(pf.x, pf.y, 8, R0() * pf.s * 0.5, "#ffffff");
          e.hit = Math.max(e.hit, 0.25);
        }
      }
      if (e.k === "V" && e.st !== "arrive" && e.st !== "pouf") {
        e.hv = e.hv == null ? e.wx : e.hv;
        e.wx = e.hv + Math.sin(S.t * 0.45 + e.ph) * 0.14 * (1 - (e.drop || 0));
      }
      if (e.k === "B") {
        e.sc += (0.8 + e.hp * 0.22 - e.sc) * Math.min(1, dt * 4);
        if (e.st !== "arrive" && e.st !== "pouf") e.wx = Math.sin(S.t * 0.35) * 0.28;
        if (e.volley && (e.volley.t -= dt) <= 0) {
          const bb = body(e);
          S.eb.push({ x0: bb.x - bb.rx * 0.8, y0: bb.y, side: e.volley.side, t: 0, dur: S.fl * 1.15, r0: bb.r * 0.35, big: 1, from: null });
          SND.fort();
          e.volley = null;
        }
      }
      if (e.st === "arrive" && e.k === "B") {
        e.z += dt * 0.06;
        Math.random() < dt * 3 && (S.shake = Math.max(S.shake, 0.12));
        if (e.z >= e.sz) ((e.z = e.sz), (e.st = "idle"), (e.t = 0));
      } else if (e.st === "arrive" && e.from) {
        e.vx = -e.from * 0.34;
        e.wx += e.vx * dt;
        if ((e.wx - e.tx) * e.from <= 0) ((e.wx = e.tx), (e.vx = 0), (e.st = "idle"), (e.t = 0), e.k === "G" && ((e.xa = e.wx), (e.gp = 0)));
      } else if (e.st === "arrive") {
        e.z += dt * 0.13;
        if (e.z >= e.sz) ((e.z = e.sz), (e.st = "idle"), (e.t = 0));
      } else if (e.st === "pouf") {
        if (e.t > 1.4) e.gone = 1;
        if (e.hat) ((e.hat.vy += 520 * dt), (e.hat.x += e.hat.vx * dt), (e.hat.y += e.hat.vy * dt), (e.hat.a += e.hat.va * dt));
        continue;
      } else if (playing || S.state === "break" || S.demo) {
        if (e.st === "idle" && e.hit <= 0) {
          e.cd -= dt;
          if (e.cd <= 0 && (playing || S.demo)) tryAttack(e);
        } else if (e.st === "sort") {
          if (e.t >= STEP) ((e.st = "windup"), (e.t = 0));
        } else if (e.st === "windup") {
          if (e.t >= S.L.tel * (e.k === "B" ? 1.25 : e.k === "T" ? 1.2 : 1)) release(e);
        } else if (e.st === "throw" && e.t > 0.32) ((e.st = "idle"), (e.cd = e.k === "B" ? rnd(1.6, 2.6) * (e.hp <= 3 ? 0.75 : 1) : rnd(2.3, 3.7) * (1.35 - S.lv * 0.045)));
      }
      // Patineur
      if (e.k === "G" && e.st !== "arrive") {
        e.gp += dt / e.gd;
        if (e.gp >= 1) {
          e.gp = 0;
          e.xa = e.xb;
          const sg = Math.sign(e.xa) || 1;
          e.xb = -sg * rnd(0.55, 0.9);
        }
        const nx = e.xa + (e.xb - e.xa) * ease(e.gp);
        e.vx = (nx - e.wx) / Math.max(dt, 1e-3);
        e.wx = nx;
        if ((e.trT = (e.trT || 0) - dt) <= 0) ((e.trT = 0.05), e.trail.push({ wx: e.wx, z: e.z, t: S.t }));
        e.trail = e.trail.filter((p) => S.t - p.t < 2.4);
      } else if (e.st === "idle" && e.hx == null) {
        e.vx = Math.sin(e.ph * 0.35) * 0.02;
        e.wx = clamp(e.wx + e.vx * dt, -0.85, 0.85);
      }
      // se cacher derrière son mur, jeter un œil de temps en temps
      let dkT = 0;
      if (e.wall && e.st !== "arrive") {
        const out = e.st === "sort" || e.st === "windup" || e.st === "throw" || e.hit > 0;
        e.ox = clamp(e.ox + (out ? dt : -dt) / 0.35, 0, 1);
        const nx = e.hx + ease(e.ox) * e.dir * 0.27;
        e.vx = (nx - e.wx) / Math.max(dt, 1e-3);
        e.wx = nx;
        if (e.st === "idle" && e.ox < 0.2) {
          e.pk -= dt;
          if (e.pk < -0.9) e.pk = rnd(1.8, 3.6);
          dkT = e.pk > 0 ? 1 : 0.5;
        }
      }
      e.dk += clamp(dkT - e.dk, -dt / 0.28, dt / 0.28);
      e.look += ((e.st === "windup" ? e.side : Math.sin(e.ph * 0.3) * 0.3) - e.look) * Math.min(1, dt * 6);
    }
    S.en = S.en.filter((e) => !e.gone);

    // Boules du joueur
    for (const b of S.pb) {
      b.t += dt;
      if (b.t >= b.dur) ((b.done = 1), lands(b));
    }
    S.pb = S.pb.filter((b) => !b.done);
    // Boules ennemies
    for (const b of S.eb) {
      b.t += dt;
      if (b.t >= b.dur) ((b.done = 1), enemyImpact(b));
      else if (!b.shown && b.dur - b.t <= S.ind) {
        b.shown = 1;
        if (S.tuto === 2) ((S.tuto = 3), tuto());
      }
    }
    S.eb = S.eb.filter((b) => !b.done);
    S.imp = S.imp.filter((i) => i.t > S.t - 0.6);

    // Effets
    for (const p of S.parts) ((p.t += dt), (p.x += p.vx * dt), (p.y += p.vy * dt), (p.vy += (p.star ? 140 : 260) * dt), (p.vx *= 1 - dt * 2));
    S.parts = S.parts.filter((p) => p.t < p.d);
    for (const f of S.fall) {
      f.t += dt;
      f.vy += 900 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.a += f.va * dt;
      if (f.y > f.ground) ((f.y = f.ground), (f.vy *= -0.3), (f.vx *= 0.6), (f.va *= 0.5));
    }
    S.fall = S.fall.filter((f) => f.t < 1.6);
    for (const t of S.txt) t.t += dt;
    S.txt = S.txt.filter((t) => t.t < 1.3);
    for (const s of S.splat) s.t += dt;
    S.splat = S.splat.filter((s) => s.t < SPLAT);
    S.shake = Math.max(0, S.shake - dt);
    S.fortHit = S.fortHit.map((v) => Math.max(0, v - dt));
  };

  // ---------- Dessin ----------
  const fortTop = (i) => {
    const hf = S.fort[i] / S.fmax;
    return lerpY() + (1 - hf) * H * (S.fort[i] ? 0.09 : 0.22);
  };
  const lerpY = () => (S.demo ? H * 0.9 : S.cl ? H * (0.6 + 0.2 * ease(Math.abs(S.pos))) : H * 0.46);

  // Couleurs du ciel selon le moment de la journée
  const SKY = {
    jour: ["#5d9be0", "#a9d2ff", "#eaf5ff", "#9fb4dc", "#c7d4ee", "#e8eefb", "#fbfdff"],
    soir: ["#2d2466", "#b05f95", "#ffb88a", "#7d6aa8", "#a891c6", "#e2d4ee", "#f5ecf6"],
    nuit: ["#141a4a", "#3b4a9a", "#8fa3dc", "#5d6aa8", "#8b97cc", "#cfd7f2", "#e9eefb"],
  };
  const drawBG = () => {
    const pal = S.pal || 0,
      tod = S.tod || "nuit",
      key = pal + tod;
    if (!BG || BG.key !== key || BG.w !== W || BG.h !== H) {
      const cv = document.createElement("canvas"),
        bw = W * 1.3,
        K = SKY[tod];
      cv.width = Math.round(bw * DPR);
      cv.height = Math.round(H * DPR);
      const c = cv.getContext("2d");
      c.scale(DPR, DPR);
      const hz = HZ();
      let g = c.createLinearGradient(0, 0, 0, hz);
      g.addColorStop(0, K[0]);
      g.addColorStop(0.6, K[1]);
      g.addColorStop(1, K[2]);
      c.fillStyle = g;
      c.fillRect(0, 0, bw, hz + 2);
      if (tod !== "jour")
        for (let i = 0; i < (tod === "nuit" ? 70 : 20); i++) {
          c.globalAlpha = rnd(0.25, 0.9) * (tod === "nuit" ? 1 : 0.6);
          c.fillStyle = "#fff";
          c.beginPath();
          c.arc(Math.random() * bw, Math.random() * hz * (tod === "nuit" ? 0.75 : 0.4), rnd(0.4, 1.4), 0, 7);
          c.fill();
        }
      c.globalAlpha = 1;
      // soleil ou lune
      const mx = bw * (tod === "soir" ? 0.25 : 0.78),
        my = hz * (tod === "soir" ? 0.82 : 0.28),
        mr = Math.min(W, H) * (tod === "soir" ? 0.07 : 0.05),
        col = tod === "jour" ? "255,250,215" : tod === "soir" ? "255,190,130" : "255,248,220";
      g = c.createRadialGradient(mx, my, mr * 0.2, mx, my, mr * 3.6);
      g.addColorStop(0, `rgba(${col},.6)`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
      c.fillStyle = tod === "jour" ? "#fffbe0" : tod === "soir" ? "#ffcf8a" : "#fff8e6";
      c.beginPath();
      c.arc(mx, my, mr, 0, 7);
      c.fill();
      // montagnes (palier montagne : immenses)
      const mont = (n, hMul, col1) => {
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) * (bw / n) + rnd(-30, 30),
            h = hz * hMul * rnd(0.7, 1),
            w2 = h * rnd(0.9, 1.3);
          c.fillStyle = col1;
          c.beginPath();
          c.moveTo(x - w2, hz + 2);
          c.lineTo(x, hz - h);
          c.lineTo(x + w2, hz + 2);
          c.fill();
          c.fillStyle = "rgba(255,255,255,.9)";
          c.beginPath();
          c.moveTo(x, hz - h);
          c.lineTo(x - w2 * 0.28, hz - h * 0.7);
          c.lineTo(x - w2 * 0.1, hz - h * 0.74);
          c.lineTo(x + w2 * 0.05, hz - h * 0.66);
          c.lineTo(x + w2 * 0.28, hz - h * 0.72);
          c.fill();
        }
      };
      pal === 3 ? mont(4, 0.85, K[3]) : pal === 4 ? mont(5, 0.45, K[3]) : 0;
      const hill = (yb, amp, col1, seed) => {
        c.fillStyle = col1;
        c.beginPath();
        c.moveTo(0, hz + 2);
        for (let x = 0; x <= bw; x += 8) c.lineTo(x, yb - amp * (0.6 + 0.4 * Math.sin(x / (bw * 0.13) + seed)) * (0.7 + 0.3 * Math.sin(x / (bw * 0.05) + seed * 2)));
        c.lineTo(bw, hz + 2);
        c.fill();
      };
      hill(hz, hz * 0.22, K[3], 1);
      hill(hz, hz * 0.13, K[4], 4);
      // sapins au loin (beaucoup plus dans la forêt)
      const nT = pal === 2 ? 46 : 22;
      for (let i = 0; i < nT; i++) {
        const x = (i / nT) * bw + rnd(-10, 10),
          h = rnd(0.07, 0.15) * H * (pal === 2 ? 1.5 : 1),
          y = hz + rnd(-2, 6);
        if (pal === 1 && x > bw * 0.25 && x < bw * 0.75) continue;
        c.fillStyle = tod === "jour" ? (i % 2 ? "#3f7a6a" : "#4b8a76") : i % 2 ? "#3c5f86" : "#466c93";
        c.beginPath();
        c.moveTo(x, y - h);
        c.lineTo(x - h * 0.32, y);
        c.lineTo(x + h * 0.32, y);
        c.fill();
        c.fillStyle = "rgba(255,255,255,.85)";
        c.beginPath();
        c.moveTo(x, y - h);
        c.lineTo(x - h * 0.12, y - h * 0.62);
        c.lineTo(x + h * 0.12, y - h * 0.62);
        c.fill();
      }
      // sol enneigé
      g = c.createLinearGradient(0, hz, 0, H);
      g.addColorStop(0, K[5]);
      g.addColorStop(1, K[6]);
      c.fillStyle = g;
      c.fillRect(0, hz, bw, H - hz);
      if (pal === 1) {
        g = c.createLinearGradient(0, hz, 0, hz + (NR() - hz) * 0.7);
        g.addColorStop(0, tod === "soir" ? "#c9b0e0" : "#a8cdee");
        g.addColorStop(1, "#cfe6fb");
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(bw / 2, hz + (NR() - hz) * 0.3, bw * 0.42, (NR() - hz) * 0.36, 0, 0, 7);
        c.fill();
        c.strokeStyle = "rgba(255,255,255,.6)";
        c.lineWidth = 1.5;
        for (let i = 0; i < 9; i++) {
          const y = hz + (NR() - hz) * rnd(0.08, 0.55),
            x = bw / 2 + rnd(-bw * 0.3, bw * 0.3);
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + rnd(20, 60), y + rnd(-2, 2));
          c.stroke();
        }
      }
      // forêt : grands sapins au premier plan sur les côtés
      if (pal === 2)
        for (const sx of [0.04, 0.12, 0.88, 0.97]) {
          const x = sx * bw,
            h = H * rnd(0.42, 0.55),
            y = hz + (NR() - hz) * 0.45;
          for (let k = 0; k < 4; k++) {
            const yy = y - h + (k * h) / 4,
              ww = h * (0.12 + k * 0.06);
            c.fillStyle = tod === "jour" ? "#3a7062" : "#34557a";
            c.beginPath();
            c.moveTo(x, yy);
            c.lineTo(x - ww, yy + h * 0.32);
            c.lineTo(x + ww, yy + h * 0.32);
            c.fill();
            c.fillStyle = "rgba(255,255,255,.9)";
            c.beginPath();
            c.moveTo(x, yy);
            c.lineTo(x - ww * 0.5, yy + h * 0.12);
            c.lineTo(x + ww * 0.5, yy + h * 0.12);
            c.fill();
          }
        }
      c.fillStyle = "rgba(170,185,230,.25)";
      for (let i = 0; i < 14; i++) {
        c.beginPath();
        c.ellipse(Math.random() * bw, hz + (H - hz) * rnd(0.15, 0.9), rnd(20, 60), rnd(3, 8), 0, 0, 7);
        c.fill();
      }
      BG = { cv, key, w: W, h: H };
    }
    C.drawImage(BG.cv, -W * 0.15 + S.camX * 0.3, S.camY * 0.25, W * 1.3, H);
    // aurore boréale : nuit polaire, ou de nuit à partir du niveau 21
    if (tod === "nuit" && (pal === 4 || S.lv >= 21 || (S.rk && S.wave >= 6))) {
      const t = calm() ? 0 : S.t,
        hz = HZ();
      for (let k = 0; k < 3; k++) {
        const g = C.createLinearGradient(0, hz * 0.1, 0, hz * 0.7);
        g.addColorStop(0, "rgba(120,255,190,0)");
        g.addColorStop(0.5, `rgba(${k === 1 ? "160,120,255" : "110,255,190"},${0.22 - k * 0.04})`);
        g.addColorStop(1, "rgba(120,255,190,0)");
        C.fillStyle = g;
        C.beginPath();
        C.moveTo(0, hz * 0.7);
        for (let x = 0; x <= W; x += 16) C.lineTo(x, hz * (0.25 + k * 0.1) + Math.sin(x * 0.006 + t * 0.4 + k * 1.7) * hz * 0.12 + Math.sin(x * 0.017 + t * 0.7) * hz * 0.04);
        C.lineTo(W, hz * 0.7);
        C.fill();
      }
    }
  };

  const drawSnow = (dt) => {
    if (calm() || !prefs().snow) return;
    C.fillStyle = "rgba(255,255,255,.8)";
    C.beginPath();
    for (const f of FLK) {
      f.y += f.v * dt;
      f.d += dt;
      if (f.y > 1.02) ((f.y = -0.02), (f.x = Math.random()));
      const x = (f.x * W + Math.sin(f.d) * 8 + S.camX * 0.5 + W) % W,
        y = f.y * H;
      C.moveTo(x + f.r, y);
      C.arc(x, y, f.r, 0, 7);
    }
    C.fill();
  };

  const ball = (x, y, r, a = 1) => {
    const g = C.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(0.7, `rgba(248,251,255,${a})`);
    g.addColorStop(1, `rgba(${S && S.tod === "nuit" ? "138,160,212" : S && S.tod === "soir" ? "150,172,218" : "160,182,224"},${a})`);
    C.fillStyle = g;
    C.beginPath();
    C.arc(x, y, r, 0, 7);
    C.fill();
  };

  const arm = (x, y, ang, len, w, mit) => {
    const ex = x + Math.cos(ang) * len,
      ey = y + Math.sin(ang) * len;
    C.strokeStyle = "#6b4a32";
    C.lineWidth = w;
    C.lineCap = "round";
    C.beginPath();
    C.moveTo(x, y);
    C.lineTo(ex, ey);
    const mx = x + Math.cos(ang) * len * 0.6,
      my = y + Math.sin(ang) * len * 0.6;
    C.moveTo(mx, my);
    C.lineTo(mx + Math.cos(ang - 0.7) * len * 0.28, my + Math.sin(ang - 0.7) * len * 0.28);
    C.stroke();
    if (mit) {
      C.fillStyle = mit;
      C.beginPath();
      C.ellipse(ex, ey, w * 1.9, w * 1.6, ang, 0, 7);
      C.fill();
      C.beginPath();
      C.arc(ex + Math.cos(ang - 1.4) * w * 1.6, ey + Math.sin(ang - 1.4) * w * 1.6, w * 0.8, 0, 7);
      C.fill();
      C.fillStyle = "rgba(255,255,255,.55)";
      C.fillRect(ex - Math.cos(ang) * w * 1.9 - w, ey - Math.sin(ang) * w * 1.9 - w * 0.5, w * 2, w);
    }
    return { x: ex, y: ey };
  };

  const face = (x, y, r, e) => {
    const lk = e.look * r * 0.18,
      closed = e.blink < 0,
      hurt = e.hit > 0;
    C.fillStyle = "#2b2840";
    for (const s of [-1, 1]) {
      const ex = x + s * r * 0.36 + lk,
        ey = y - r * 0.12;
      if (closed || hurt) {
        C.strokeStyle = "#2b2840";
        C.lineWidth = r * 0.09;
        C.beginPath();
        if (hurt) (C.moveTo(ex - r * 0.1, ey - r * 0.08), C.lineTo(ex + r * 0.08 * s, ey), C.lineTo(ex - r * 0.1, ey + r * 0.08));
        else (C.moveTo(ex - r * 0.1, ey), C.lineTo(ex + r * 0.1, ey));
        C.stroke();
      } else {
        C.beginPath();
        C.ellipse(ex, ey, r * 0.1, r * 0.13, 0, 0, 7);
        C.fill();
        C.fillStyle = "#fff";
        C.beginPath();
        C.arc(ex - r * 0.03, ey - r * 0.05, r * 0.035, 0, 7);
        C.fill();
        C.fillStyle = "#2b2840";
      }
    }
    // joues
    C.fillStyle = "rgba(255,140,170,.45)";
    for (const s of [-1, 1]) (C.beginPath(), C.arc(x + s * r * 0.55 + lk * 0.5, y + r * 0.16, r * 0.13, 0, 7), C.fill());
    // nez carotte
    C.fillStyle = "#ff9a4a";
    C.beginPath();
    C.moveTo(x + lk - r * 0.08, y + r * 0.02);
    C.lineTo(x + lk + r * 0.08, y + r * 0.08);
    C.lineTo(x + lk + r * (0.42 + Math.abs(e.look) * 0.1) * (e.look < -0.2 ? -1 : 1), y + r * 0.12);
    C.fill();
    // bouche
    C.strokeStyle = "#2b2840";
    C.lineWidth = r * 0.07;
    C.beginPath();
    if (hurt || e.st === "pouf") C.arc(x + lk * 0.6, y + r * 0.4, r * 0.09, 0, 7);
    else if (e.sulk) C.arc(x + lk * 0.6, y + r * 0.5, r * 0.18, Math.PI * 1.15, Math.PI * 1.85);
    else C.arc(x + lk * 0.6, y + r * 0.22, r * 0.22, Math.PI * 0.2, Math.PI * 0.8);
    C.stroke();
  };

  // Mode Noël : chapeau de Père Noël (remplace la tuque) et chapeau de lutin (remplace le seau)
  const noelHat = (x, y, r, e) => {
    C.fillStyle = "#d8383f";
    C.beginPath();
    C.moveTo(x - r * 0.9, y - r * 0.4);
    C.quadraticCurveTo(x - r * 0.7, y - r * 1.7, x + r * 0.8, y - r * 1.5);
    C.quadraticCurveTo(x + r * 0.7, y - r * 0.9, x + r * 0.9, y - r * 0.4);
    C.closePath();
    C.fill();
    C.fillStyle = "#fff";
    C.beginPath();
    C.roundRect ? C.roundRect(x - r * 0.98, y - r * 0.62, r * 1.96, r * 0.3, r * 0.15) : C.rect(x - r * 0.98, y - r * 0.62, r * 1.96, r * 0.3);
    C.fill();
    ball(x + r * 0.8 + e.pom.x * r * 0.02 * 20, y - r * 1.42 + e.pom.y * r * 0.02 * 20, r * 0.26);
  };
  const elfHat = (x, y, r) => {
    C.fillStyle = "#2f9e5a";
    C.beginPath();
    C.moveTo(x - r * 0.8, y - r * 0.4);
    C.lineTo(x + r * 0.15, y - r * 2.1);
    C.lineTo(x + r * 0.8, y - r * 0.4);
    C.closePath();
    C.fill();
    C.fillStyle = "#d8383f";
    C.beginPath();
    C.roundRect ? C.roundRect(x - r * 0.88, y - r * 0.62, r * 1.76, r * 0.26, r * 0.1) : C.rect(x - r * 0.88, y - r * 0.62, r * 1.76, r * 0.26);
    C.fill();
    C.fillStyle = "#ffd45a";
    C.beginPath();
    C.arc(x + r * 0.15, y - r * 2.1, r * 0.15, 0, 7);
    C.fill();
    C.fillStyle = "#fff";
    for (const k of [-0.35, 0.05, 0.45]) {
      C.beginPath();
      C.arc(x + r * k, y - r * 0.49, r * 0.06, 0, 7);
      C.fill();
    }
  };
  const tuque = (x, y, r, e, col) => {
    if (xOnS()) return noelHat(x, y, r, e);
    C.fillStyle = col;
    C.beginPath();
    C.moveTo(x - r * 0.9, y - r * 0.45);
    C.quadraticCurveTo(x, y - r * 1.9, x + r * 0.9, y - r * 0.45);
    C.fill();
    // deux bandes claires qui font tout le tour de la tuque : découpées exactement sur son contour
    C.save();
    C.clip();
    C.fillStyle = "rgba(255,255,255,.35)";
    C.fillRect(x - r, y - r * 0.86, r * 2, r * 0.11);
    C.fillRect(x - r, y - r * 1.08, r * 2, r * 0.11);
    C.restore();
    C.fillStyle = "#fff";
    C.beginPath();
    C.roundRect ? C.roundRect(x - r * 0.9, y - r * 0.62, r * 1.8, r * 0.3, r * 0.15) : C.rect(x - r * 0.9, y - r * 0.62, r * 1.8, r * 0.3);
    C.fill();
    const px = x + e.pom.x * r * 0.02 * 20,
      py = y - r * 1.48 + e.pom.y * r * 0.02 * 20;
    ball(px, py, r * 0.26);
  };

  const drawBoss = (e, o) => {
    if (e.st === "pouf") return;
    const bb = o ? { r: o.r, p: { x: o.x, y: o.y } } : body(e),
      r = bb.r,
      x = bb.p.x,
      y = bb.p.y,
      rs = BSEG.slice(3 - bossSegs(e)),
      hitK = e.hit > 0 ? Math.sin((e.hit / 0.5) * Math.PI * 4) * 0.08 : 0,
      wu = e.st === "windup" ? clamp(e.t / (S.L.tel * 1.25), 0, 1) : 0,
      th = e.st === "throw" ? clamp(e.t / 0.3, 0, 1) : 0,
      breath = 1 + Math.sin(S.t * 1.6) * 0.02;
    C.fillStyle = "rgba(70,80,140,.25)";
    C.beginPath();
    C.ellipse(x, y, r * rs[0] * 1.2, r * rs[0] * 0.28, 0, 0, 7);
    C.fill();
    C.save();
    C.translate(x, y);
    C.rotate(hitK + Math.sin(S.t * 0.7) * 0.03);
    C.scale(1 / breath, breath);
    let cy = 0;
    const centers = rs.map((k) => {
      const c = cy - r * k * 0.92;
      cy -= r * k * 1.85;
      return c;
    });
    rs.forEach((k, i) => ball(0, centers[i], r * k));
    // boutons de nacre sur les boules du corps
    rs.slice(0, -1).forEach((k, i) => {
      for (let j = -1; j <= 1; j++) {
        C.fillStyle = j ? "#b7d8f2" : "#f3b8d6";
        C.beginPath();
        C.arc(0, centers[i] + j * r * k * 0.35, r * 0.07, 0, 7);
        C.fill();
      }
    });
    const hc = centers[centers.length - 1],
      hr = r * rs[rs.length - 1],
      armY = rs.length > 1 ? centers[rs.length - 2] - r * rs[rs.length - 2] * 0.3 : hc + hr * 0.3,
      armX = rs.length > 1 ? r * rs[rs.length - 2] * 0.85 : hr * 0.9;
    // bras : le droit tourne comme au bowling pendant la préparation
    const aL = Math.PI + 0.5 + Math.sin(S.t * 1.3) * 0.1,
      aR = wu > 0 ? -Math.PI / 2 + wu * Math.PI * 3 : th > 0 ? 0.6 - th * 1.2 : -0.5 - Math.sin(S.t * 1.3) * 0.1;
    arm(-armX, armY, aL, r * 1.2, r * 0.12, "#e85a5a");
    const pr = arm(armX, armY, aR, r * 1.2, r * 0.12, "#e85a5a");
    wu > 0 && ball(pr.x, pr.y, r * (0.15 + 0.3 * wu));
    // visage
    C.save();
    C.translate(0, hc);
    face(0, 0, hr, e);
    // moustache en brindilles
    C.strokeStyle = "#6b4a32";
    C.lineWidth = hr * 0.06;
    C.lineCap = "round";
    for (const sg of [-1, 1])
      for (let k = 0; k < 3; k++) {
        C.beginPath();
        C.moveTo(sg * hr * 0.08, hr * 0.26);
        C.quadraticCurveTo(sg * hr * 0.35, hr * (0.18 + k * 0.06), sg * hr * (0.62 + k * 0.05), hr * (0.12 + k * 0.1));
        C.stroke();
      }
    // pipe à bulles
    C.strokeStyle = "#8a5a3a";
    C.lineWidth = hr * 0.07;
    C.beginPath();
    C.moveTo(hr * 0.15, hr * 0.42);
    C.lineTo(hr * 0.62, hr * 0.5);
    C.stroke();
    C.fillStyle = "#8a5a3a";
    C.fillRect(hr * 0.58, hr * 0.3, hr * 0.16, hr * 0.22);
    C.restore();
    for (let k = 0; k < 4; k++) {
      const u = (S.t * 0.35 + k / 4) % 1;
      C.globalAlpha = 1 - u;
      C.strokeStyle = "rgba(200,230,255,.9)";
      C.lineWidth = 1.5;
      C.beginPath();
      C.arc(hr * 0.68 + Math.sin(u * 9 + k) * hr * 0.2, hc + hr * 0.3 - u * hr * 2.5, hr * (0.06 + u * 0.08), 0, 7);
      C.stroke();
      C.globalAlpha = 1;
    }
    // haut-de-forme
    C.fillStyle = "#2b2840";
    C.fillRect(-hr * 1.05, hc - hr * 0.98, hr * 2.1, hr * 0.18);
    C.fillRect(-hr * 0.68, hc - hr * 2.05, hr * 1.36, hr * 1.1);
    C.fillStyle = "#e85a5a";
    C.fillRect(-hr * 0.68, hc - hr * 1.2, hr * 1.36, hr * 0.2);
    C.fillStyle = "#7fd3c8";
    C.beginPath();
    C.arc(hr * 0.42, hc - hr * 1.12, hr * 0.13, 0, 7);
    C.fill();
    C.restore();
  };

  const drawEnemy = (e, o) => {
    if (e.k === "B") return drawBoss(e, o);
    if (e.st === "pouf") {
      if (e.hat && e.t < 1.2) {
        C.save();
        C.globalAlpha = 1 - e.t / 1.2;
        C.translate(e.hat.x, e.hat.y);
        C.rotate(e.hat.a);
        const r = R0() * proj(e.wx, e.z).s * 0.55;
        if (e.k === "B") ((C.fillStyle = "#2b2840"), C.fillRect(-r * 1.2, -r * 2, r * 2.4, r * 2), (C.fillStyle = "#e85a5a"), C.fillRect(-r * 1.2, -r * 0.5, r * 2.4, r * 0.35));
        else if (e.k === "I" && xOnS()) elfHat(0, r * 0.6, r);
        else if (e.k === "I") ((C.fillStyle = "#8aa0c8"), C.fillRect(-r * 0.7, -r * 0.9, r * 1.4, r * 0.9));
        else tuque(0, r * 0.6, r, { pom: { x: 0, y: 0 } }, e.k === "G" ? "#e86a6a" : e.col);
        C.restore();
      }
      return;
    }
    const p = o || proj(e.wx, e.z),
      r = (o ? o.r : R0() * p.s) * (o ? 1 : SCL[e.k] || 1),
      walk = (e.st === "arrive" && e.k !== "V") || e.k === "P",
      hop = walk ? Math.abs(Math.sin(e.ph)) * r * 0.16 : Math.abs(Math.sin(e.ph)) * r * 0.03,
      sq = walk ? 1 + Math.cos(e.ph * 2) * 0.04 : 1 + Math.sin(e.ph * 1.3) * 0.015,
      hitK = e.hit > 0 ? Math.sin((e.hit / 0.4) * Math.PI * 3) * 0.12 : 0,
      tilt = (walk ? Math.sin(e.ph) * 0.07 : 0) + clamp(e.vx * 0.35, -0.25, 0.25) + hitK,
      x = p.x,
      lf = o ? 0 : lift(e, r),
      y = p.y;
    const ghost = e.k === "O" ? clamp(e.vis, 0.12, 1) * 0.85 : e.fo ? clamp(1 - e.fo, 0, 1) : 1;
    // Lanterne : halo doré
    if (e.k === "P") {
      const hr = r * (3 + Math.sin(S.t * 2.4) * 0.25),
        g = C.createRadialGradient(x, y - r * 1.8, r * 0.3, x, y - r * 1.8, hr);
      g.addColorStop(0, e.sulk ? "rgba(200,200,220,.18)" : "rgba(255,214,120,.42)");
      g.addColorStop(1, "rgba(255,214,120,0)");
      C.fillStyle = g;
      C.beginPath();
      C.arc(x, y - r * 1.8, hr, 0, 7);
      C.fill();
    }
    // traces de patin : passées + trajectoire annoncée
    if (e.k === "G" && !o) {
      C.strokeStyle = "rgba(120,160,220,.45)";
      C.lineWidth = Math.max(1, r * 0.05);
      for (const off of [-0.25, 0.25]) {
        C.beginPath();
        e.trail.forEach((q, i) => {
          const pp = proj(q.wx, q.z),
            xx = pp.x + off * r;
          i ? C.lineTo(xx, pp.y) : C.moveTo(xx, pp.y);
        });
        C.stroke();
      }
    }
    // halo derrière le bonhomme pour qu'il ressorte du fond (clair le soir et la nuit, bleuté le jour)
    if (S.tod && e.k !== "P") {
      const hy = y - lf - r * 1.75,
        hg = C.createRadialGradient(x, hy, r * 0.3, x, hy, r * 2.7),
        ha = S.tod === "nuit" ? 0.85 : S.tod === "soir" ? 0.62 : 0.22,
        hc = S.tod === "jour" ? "70,90,170" : "235,242,255";
      hg.addColorStop(0, `rgba(${hc},${ha})`);
      hg.addColorStop(1, `rgba(${hc},0)`);
      C.save();
      C.globalAlpha = ghost;
      C.fillStyle = hg;
      C.beginPath();
      C.arc(x, hy, r * 2.7, 0, 7);
      C.fill();
      C.restore();
    }
    // ombre
    C.fillStyle = "rgba(70,80,140,.22)";
    C.beginPath();
    C.ellipse(x, y, r * 1.1, r * 0.26, 0, 0, 7);
    C.fill();
    C.save();
    C.globalAlpha = ghost;
    if (e.dk > 0.01) (C.beginPath(), C.rect(x - r * 5, y - r * 9, r * 10, r * 9 + r * 0.05), C.clip());
    // Ballon : ballon rouge et ficelle au-dessus
    if (e.k === "V") {
      const by0 = y - lf - r * 4.1,
        bx = x + Math.sin(S.t * 1.2 + e.ph) * r * 0.25;
      C.strokeStyle = "rgba(90,70,60,.7)";
      C.lineWidth = 1.2;
      C.beginPath();
      C.moveTo(x, y - lf - r * 3.5);
      C.quadraticCurveTo(x + r * 0.2, by0 + r * 0.9, bx, by0 + r * 0.75);
      C.stroke();
      if (!e.popped) {
        const g = C.createRadialGradient(bx - r * 0.3, by0 - r * 0.3, r * 0.1, bx, by0, r * 0.85);
        g.addColorStop(0, "#ffd0d0");
        g.addColorStop(1, e.col === "#7fd3c8" ? "#3fb5a8" : "#ef5f6f");
        C.fillStyle = g;
        C.beginPath();
        C.ellipse(bx, by0, r * 0.72, r * 0.85, 0, 0, 7);
        C.fill();
        C.beginPath();
        C.moveTo(bx - r * 0.1, by0 + r * 0.85);
        C.lineTo(bx + r * 0.1, by0 + r * 0.85);
        C.lineTo(bx, by0 + r * 0.72);
        C.fill();
      }
      C.fillStyle = "rgba(70,80,140,.12)";
    }
    C.translate(x, y - lf - hop + (e.dk || 0) * r * 1.9);
    C.rotate(tilt);
    C.scale(1 / sq, sq);
    const by = -r * 0.92,
      my = by - r * 1.22,
      hy = my - r * 0.98,
      wu = e.st === "windup" ? clamp(e.t / S.L.tel, 0, 1) : 0,
      th = e.st === "throw" ? clamp(e.t / 0.25, 0, 1) : 0;
    // patins
    if (e.k === "G") {
      C.strokeStyle = "#c9d6ea";
      C.lineWidth = r * 0.08;
      for (const s of [-1, 1]) {
        C.beginPath();
        C.moveTo(s * r * 0.35 - r * 0.32, -r * 0.02);
        C.lineTo(s * r * 0.35 + r * 0.32, -r * 0.02);
        C.quadraticCurveTo(s * r * 0.35 + r * 0.45, -r * 0.02, s * r * 0.35 + r * 0.4, -r * 0.16);
        C.stroke();
      }
    }
    ball(0, by, r);
    ball(0, my, r * 0.76);
    // boutons de nacre
    if (e.k !== "I")
      for (let i = 0; i < 3; i++) {
        const bx = Math.sin(i * 1.2) * r * 0.04,
          byy = my - r * 0.34 + i * r * 0.32;
        const g = C.createRadialGradient(bx - r * 0.03, byy - r * 0.03, 1, bx, byy, r * 0.09);
        g.addColorStop(0, "#fff");
        g.addColorStop(1, i === 1 ? "#f3b8d6" : "#b7d8f2");
        C.fillStyle = g;
        C.beginPath();
        C.arc(bx, byy, r * 0.085, 0, 7);
        C.fill();
      }
    // plastron d'Igloo
    if (e.k === "I" && e.armor)
      for (const piece of e.armor) {
        const cy = piece === "ventre" ? by : my;
        for (let i = 0; i < 4; i++) {
          const cx = (i % 2 ? 1 : -1) * r * 0.27,
            yy = cy + (i < 2 ? -r * 0.24 : r * 0.24),
            s = r * 0.46;
          C.fillStyle = "rgba(160,220,255,.78)";
          C.strokeStyle = "rgba(255,255,255,.9)";
          C.lineWidth = r * 0.035;
          C.beginPath();
          C.roundRect ? C.roundRect(cx - s / 2, yy - s / 2, s, s, s * 0.18) : C.rect(cx - s / 2, yy - s / 2, s, s);
          C.fill();
          C.stroke();
          C.fillStyle = "rgba(255,255,255,.65)";
          C.fillRect(cx - s * 0.3, yy - s * 0.32, s * 0.18, s * 0.42);
        }
      }
    // bras
    const sh = my - r * 0.15,
      aw = r * 0.1,
      mit = e.k === "N" ? e.col : null,
      L = r * 1.15;
    let aL = Math.PI + 0.45 + Math.sin(e.ph * 0.9) * 0.08,
      aR = -0.45 - Math.sin(e.ph * 0.9 + 1) * 0.08;
    if (walk && e.k !== "P") ((aL = Math.PI + 0.3 + Math.sin(e.ph) * 0.35), (aR = -0.3 + Math.sin(e.ph) * 0.35));
    if (e.k === "P") ((aL = Math.PI - 0.9 + Math.sin(S.t * 1.7) * 0.06), (aR = -0.35 + (Math.sin(S.t * 0.8) > 0.6 ? Math.sin(S.t * 14) * 0.35 - 0.6 : 0)));
    let ballAt = null;
    if (wu > 0) {
      if (wu < 0.6) {
        // les mitaines se frottent devant le corps
        const rub = Math.sin(e.t * 28) * 0.12;
        aL = 0.45 + rub;
        aR = Math.PI - 0.45 + rub;
      } else {
        const k = (wu - 0.6) / 0.4;
        aL = Math.PI + 0.2;
        aR = -0.4 - k * 1.6;
      }
    }
    if (th > 0) aR = -2 + th * 2.4;
    const pl = arm(-r * 0.62, sh, aL, L, aw, mit);
    const pr = arm(r * 0.62, sh, aR, L, aw, mit);
    if (wu > 0 && !e.feint) ballAt = wu < 0.6 ? { x: (pl.x + pr.x) / 2, y: (pl.y + pr.y) / 2, r: r * 0.12 + r * 0.18 * (wu / 0.6) } : { x: pr.x, y: pr.y, r: r * 0.3 };
    if (wu > 0 && e.feint && wu < 0.6) ballAt = { x: (pl.x + pr.x) / 2, y: (pl.y + pr.y) / 2, r: r * 0.2 * (wu / 0.6) };
    if (wu > 0 && wu < 0.6 && Math.random() < 0.3) S.parts.push({ x: x + (pl.x + pr.x) / 2, y: y - hop + (pl.y + pr.y) / 2, vx: rnd(-30, 30), vy: rnd(-50, -10), t: 0, d: 0.5, s: r * 0.05, star: 1, c: "#ffffff" });
    if (ballAt) ball(ballAt.x, ballAt.y, ballAt.r);
    // Lanterne : bâton et lanterne qui se balance
    if (e.k === "P") {
      const sw = Math.sin(S.t * 2.1) * 0.35,
        lx = pl.x + Math.sin(sw) * r * 0.6,
        ly = pl.y + Math.cos(sw) * r * 0.6;
      C.strokeStyle = "#5a3a22";
      C.lineWidth = r * 0.04;
      C.beginPath();
      C.moveTo(pl.x, pl.y);
      C.lineTo(lx, ly - r * 0.18);
      C.stroke();
      const fl2 = e.sulk ? 0.25 : 0.75 + Math.sin(S.t * 13) * 0.1 + Math.sin(S.t * 7.3) * 0.08,
        g = C.createRadialGradient(lx, ly, 1, lx, ly, r * 0.9);
      g.addColorStop(0, `rgba(255,220,130,${fl2})`);
      g.addColorStop(1, "rgba(255,220,130,0)");
      C.fillStyle = g;
      C.beginPath();
      C.arc(lx, ly, r * 0.9, 0, 7);
      C.fill();
      C.fillStyle = "#c9862e";
      C.fillRect(lx - r * 0.2, ly - r * 0.24, r * 0.4, r * 0.07);
      C.fillRect(lx - r * 0.2, ly + r * 0.18, r * 0.4, r * 0.07);
      C.fillStyle = `rgba(255,236,170,${0.6 + fl2 * 0.4})`;
      C.fillRect(lx - r * 0.16, ly - r * 0.17, r * 0.32, r * 0.35);
    }
    // écharpe
    if (e.k === "G" || e.k === "P") {
      const col = e.k === "G" ? "#e86a6a" : "#f0c36a",
        dir = e.vx > 0.01 ? -1 : e.vx < -0.01 ? 1 : 0.4;
      C.fillStyle = col;
      C.beginPath();
      C.ellipse(0, my - r * 0.62, r * 0.6, r * 0.16, 0, 0, 7);
      C.fill();
      C.strokeStyle = col;
      C.lineWidth = r * 0.2;
      C.lineCap = "round";
      C.beginPath();
      C.moveTo(dir * r * 0.3, my - r * 0.6);
      const len = e.k === "G" ? 1.5 + Math.min(1, Math.abs(e.vx) * 2) : 0.7;
      for (let i = 1; i <= 6; i++) {
        const k = i / 6;
        C.lineTo(dir * (r * 0.3 + k * r * len), my - r * 0.6 + k * r * (e.k === "G" ? 0.3 : 0.9) + Math.sin(S.t * 9 - k * 5) * r * 0.12 * k);
      }
      C.stroke();
      if (e.k === "G") {
        C.strokeStyle = "rgba(255,255,255,.8)";
        C.lineWidth = r * 0.05;
        C.stroke();
      }
    }
    ball(0, hy, r * 0.56);
    C.save();
    C.translate(0, hy);
    face(0, 0, r * 0.56, e);
    // Ombre : yeux qui luisent
    if (e.k === "O") {
      C.globalAlpha = 1;
      C.fillStyle = "rgba(120,230,255,.9)";
      C.shadowColor = "#7fe8ff";
      C.shadowBlur = r * 0.4;
      for (const sg of [-1, 1]) (C.beginPath(), C.arc(sg * r * 0.2 + e.look * r * 0.1, -r * 0.07, r * 0.055, 0, 7), C.fill());
      C.shadowBlur = 0;
      C.globalAlpha = ghost;
    }
    C.restore();
    // Jongleur : trois balles qui tournent
    if (e.k === "J" && e.st !== "windup")
      for (let k2 = 0; k2 < 3; k2++) {
        const a = S.t * 5 + k2 * 2.09;
        ball(Math.cos(a) * r * 0.75, hy - r * 1.25 + Math.sin(a) * r * 0.55, r * 0.14);
      }
    // couvre-chefs
    const hr = r * 0.56;
    if (e.k === "N") tuque(0, hy, hr, e, e.col2);
    else if (e.k === "I" && xOnS()) elfHat(0, hy, hr);
    else if (e.k === "I") {
      C.fillStyle = "#8aa0c8";
      C.beginPath();
      C.moveTo(-hr * 0.75, hy - hr * 0.55);
      C.lineTo(hr * 0.75, hy - hr * 0.55);
      C.lineTo(hr * 0.6, hy - hr * 1.45);
      C.lineTo(-hr * 0.6, hy - hr * 1.45);
      C.fill();
      C.fillStyle = "#a9bbdc";
      C.fillRect(-hr * 0.85, hy - hr * 0.62, hr * 1.7, hr * 0.16);
      C.strokeStyle = "rgba(255,255,255,.5)";
      C.lineWidth = hr * 0.06;
      C.beginPath();
      C.moveTo(-hr * 0.35, hy - hr * 1.3);
      C.lineTo(-hr * 0.42, hy - hr * 0.75);
      C.stroke();
    } else if (e.k === "G") {
      C.strokeStyle = "#e86a6a";
      C.lineWidth = hr * 0.14;
      C.beginPath();
      C.arc(0, hy, hr * 0.98, Math.PI * 1.1, Math.PI * 1.9);
      C.stroke();
      C.fillStyle = "#fff";
      for (const s of [-1, 1]) {
        const g = C.createRadialGradient(s * hr * 0.92, hy - hr * 0.1, 1, s * hr * 0.92, hy - hr * 0.1, hr * 0.32);
        g.addColorStop(0, "#ffd0d0");
        g.addColorStop(1, "#e86a6a");
        C.fillStyle = g;
        C.beginPath();
        C.arc(s * hr * 0.92, hy - hr * 0.1, hr * 0.3, 0, 7);
        C.fill();
      }
    } else if (e.k === "P") tuque(0, hy, hr, e, "#f6e7c8");
    else if (e.k === "V") {
      // casque d'aviateur et lunettes
      C.fillStyle = "#a4703f";
      C.beginPath();
      C.arc(0, hy, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95);
      C.fill();
      C.strokeStyle = "#5a4a3a";
      C.lineWidth = hr * 0.1;
      C.beginPath();
      C.moveTo(-hr * 0.9, hy - hr * 0.45);
      C.lineTo(hr * 0.9, hy - hr * 0.45);
      C.stroke();
      C.fillStyle = "rgba(160,220,255,.85)";
      for (const sg of [-1, 1]) (C.beginPath(), C.arc(sg * hr * 0.33, hy - hr * 0.5, hr * 0.2, 0, 7), C.fill());
    } else if (e.k === "J") {
      // bonnet de bouffon à deux pointes et grelots
      for (const sg of [-1, 1]) {
        C.fillStyle = sg < 0 ? "#9a6ae0" : "#ff9a4a";
        C.beginPath();
        C.moveTo(0, hy - hr * 0.55);
        C.quadraticCurveTo(sg * hr * 0.9, hy - hr * 1.6, sg * hr * 1.3, hy - hr * 0.9);
        C.lineTo(sg * hr * 0.85, hy - hr * 0.5);
        C.fill();
        ball(sg * hr * 1.3, hy - hr * 0.9 + Math.sin(S.t * 8 + sg) * hr * 0.05, hr * 0.16);
      }
      C.fillStyle = "#ffd86b";
      C.fillRect(-hr * 0.95, hy - hr * 0.62, hr * 1.9, hr * 0.18);
    } else if (e.k === "T") {
      // grosse chapka à oreillettes
      C.fillStyle = "#8a5a3a";
      C.beginPath();
      C.arc(0, hy - hr * 0.25, hr * 1.02, Math.PI, 0);
      C.fill();
      C.fillStyle = "#e9dcc8";
      C.fillRect(-hr * 1.08, hy - hr * 0.42, hr * 2.16, hr * 0.26);
      for (const sg of [-1, 1]) (C.beginPath(), C.ellipse(sg * hr * 0.95, hy + hr * 0.05, hr * 0.22, hr * 0.42, 0, 0, 7), C.fill());
    }
    C.restore();
  };

  const WIMG = new Map();
  const wallImg = (q) => {
    // une image par taille de mur (pleine hauteur) ; un mur qui monte ou s'abîme est la même image, tassée
    const r = Math.round(q.r * 2) / 2,
      hw = r * 1.55,
      h = r * 1.75,
      key = r + "," + DPR;
    let cv = WIMG.get(key);
    if (cv) return cv;
    if (WIMG.size > 40) WIMG.clear();
    cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(hw * 2 * DPR));
    cv.height = Math.max(1, Math.round(h * DPR));
    const c = cv.getContext("2d");
    c.scale(DPR, DPR);
    const rows = Math.max(1, Math.round((h / r) * 1.4)),
      bh = h / rows,
      cols = 4,
      bw = (hw * 2) / cols;
    c.strokeStyle = "rgba(140,160,210,.5)";
    c.lineWidth = 1;
    for (let rI = 0; rI < rows; rI++) {
      const y = h - (rI + 1) * bh;
      const g = c.createLinearGradient(0, y, 0, y + bh);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#d6e0f4");
      c.fillStyle = g;
      for (let k = -0.5 * (rI % 2); k < cols; k++) {
        const x0 = Math.max(0, k * bw),
          x1 = Math.min(hw * 2, (k + 1) * bw);
        if (x1 - x0 < 2) continue;
        c.beginPath();
        c.roundRect ? c.roundRect(x0 + 1, y + 1, x1 - x0 - 2, bh - 2, bh * 0.3) : c.rect(x0 + 1, y + 1, x1 - x0 - 2, bh - 2);
        c.fill();
        c.stroke();
      }
    }
    WIMG.set(key, cv);
    return cv;
  };
  // Moitié du fort (briques comprises), dessinée une fois par taille d'écran ; le haut de l'image = le haut du mur
  let FIMG = null;
  const fortImg = (bw, bh) => {
    const fw = W * 0.55 + 1,
      key = W + "," + H + "," + DPR;
    if (FIMG && FIMG.key === key) return FIMG.cv;
    const cv = document.createElement("canvas");
    cv.width = Math.round(fw * DPR);
    cv.height = Math.round(H * DPR);
    const c = cv.getContext("2d");
    c.scale(DPR, DPR);
    const g = c.createLinearGradient(0, 0, 0, H * 0.54);
    g.addColorStop(0, "#f7faff");
    g.addColorStop(1, "#c9d6f0");
    c.fillStyle = g;
    c.fillRect(0, bh * 0.5, fw, H);
    c.strokeStyle = "rgba(150,170,215,.45)";
    c.lineWidth = 1.5;
    const x1 = fw - 1;
    for (let row = 0; row < 16; row++) {
      const y = row * bh;
      if (y > H) break;
      const g2 = c.createLinearGradient(0, y, 0, y + bh);
      g2.addColorStop(0, "#ffffff");
      g2.addColorStop(1, "#dbe4f6");
      c.fillStyle = g2;
      for (let x = -((row % 2) * bw) / 2; x < x1; x += bw) {
        const xa = Math.max(x, 0);
        c.beginPath();
        c.roundRect ? c.roundRect(xa, y, Math.min(bw - 3, x1 - xa), bh - 3, bh * 0.3) : c.rect(x, y, bw - 3, bh - 3);
        c.fill();
        c.stroke();
      }
    }
    FIMG = { key, cv };
    return cv;
  };

  const drawWall = (w) => {
    const q = wallRect(w),
      sx = w.sh > 0 ? Math.sin(S.t * 70) * 3 * (w.sh / 0.3) : 0,
      x = q.x + sx;
    C.fillStyle = "rgba(70,80,140,.2)";
    C.beginPath();
    C.ellipse(q.x, q.y, q.hw * 1.1, q.r * 0.3, 0, 0, 7);
    C.fill();
    if (q.h <= 0) {
      C.fillStyle = "#e9eefc";
      for (let i = -2; i <= 2; i++) (C.beginPath(), C.ellipse(x + i * q.hw * 0.35, q.y - q.r * 0.08, q.r * 0.32, q.r * 0.18, 0, 0, 7), C.fill());
      return;
    }
    const top = q.y - q.h;
    // v1807 : briques dessinées une fois dans une image (avant : un dégradé par brique à chaque image = jeu saccadé)
    C.drawImage(wallImg(q), x - q.hw, top, q.hw * 2, q.h);
    // chapeau de neige
    C.fillStyle = "#ffffff";
    C.beginPath();
    C.ellipse(x, top + 1, q.hw * 1.04, q.r * 0.16, 0, Math.PI, 0);
    C.fill();
    if (w.hp < w.max) {
      C.strokeStyle = "rgba(110,130,185,.6)";
      C.lineWidth = 1.5;
      C.beginPath();
      C.moveTo(x - q.hw * 0.2, top + 2);
      C.lineTo(x - q.hw * 0.05, top + q.h * 0.5);
      C.lineTo(x - q.hw * 0.25, q.y - 2);
      C.stroke();
    }
  };

  const drawFort = () => {
    const fy = lerpY(),
      pe = ease(Math.abs(S.pos)) * Math.sign(S.pos),
      off = -pe * W * (S.cl ? 0.5 : 0.91),
      bw = Math.min(W, H) * 0.12,
      bh = bw * 0.55;
    // corps du mur
    for (let i = 0; i < 2; i++) {
      const x0 = i ? W / 2 + off : -W * 0.05 + off,
        x1 = i ? W * 1.05 + off : W / 2 + off,
        top = fortTop(i),
        shake = S.fortHit[i] > 0 ? Math.sin(S.t * 60) * 3 * S.fortHit[i] * 3 : 0;
      C.drawImage(fortImg(bw, bh), x0, top + shake, W * 0.55 + 1, H);
      if (S.fort[i] < S.fmax) {
        C.strokeStyle = "rgba(120,140,190,.5)";
        C.lineWidth = 2;
        C.beginPath();
        const cx = i ? W * 0.72 + off : W * 0.28 + off;
        C.moveTo(cx, top + 4);
        C.lineTo(cx + 10, top + bh * 0.9);
        C.lineTo(cx - 6, top + bh * 1.6);
        C.stroke();
      }
    }
    // indicateurs dorés du côté visé
    for (const b of S.eb) {
      const left = b.dur - b.t,
        fa = clamp(Math.min(b.t / 0.3, left / 0.25), 0, 1);
      // dès le lancer : bande dorée et flèches sur le bord du côté où la boule va tomber
      {
        const sd = b.side < 0 ? -1 : 1,
          pu = 0.7 + Math.sin(S.t * 9) * 0.3,
          u = Math.min(W, H) * 0.06,
          ex0 = sd < 0 ? 0 : W,
          gs = C.createLinearGradient(ex0, 0, ex0 - sd * W * 0.2, 0);
        gs.addColorStop(0, `rgba(255,200,90,${0.13 * pu * fa})`);
        gs.addColorStop(1, "rgba(255,200,90,0)");
        C.fillStyle = gs;
        !S.demo && C.fillRect(sd < 0 ? 0 : W * 0.8, 0, W * 0.2, H);
        C.save();
        C.lineCap = "round";
        C.lineJoin = "round";
        for (let j = 0; j < 2 && !S.demo; j++) {
          const cx0 = ex0 - sd * (W * 0.05 + j * u * 0.9),
            cy0 = H * 0.5;
          C.beginPath();
          C.moveTo(cx0 + sd * u * 0.5, cy0 - u);
          C.lineTo(cx0 - sd * u * 0.5, cy0);
          C.lineTo(cx0 + sd * u * 0.5, cy0 + u);
          C.strokeStyle = `rgba(60,40,0,${0.25 * fa})`;
          C.lineWidth = u * 0.42;
          C.stroke();
          C.strokeStyle = `rgba(255,222,120,${0.5 * pu * fa})`;
          C.lineWidth = u * 0.26;
          C.stroke();
        }
        C.restore();
      }
      if (left > S.ind) continue;
      const k = 1 - left / S.ind,
        pul = 0.65 + Math.sin(S.t * 22) * 0.2,
        i = b.side < 0 ? 0 : 1,
        me = exposed() === b.side,
        cx = me ? W / 2 : W / 2 + b.side * W * 0.32,
        cy = me ? H * 0.8 : fortTop(i),
        R = Math.min(W, H) * (0.18 + 0.1 * k);
      const g = C.createRadialGradient(cx, cy, 2, cx, cy, R);
      g.addColorStop(0, `rgba(255,214,110,${0.38 * pul * fa})`);
      g.addColorStop(1, "rgba(255,214,110,0)");
      C.fillStyle = g;
      C.beginPath();
      C.arc(cx, cy, R, 0, 7);
      C.fill();
      const ge = C.createLinearGradient(b.side < 0 ? 0 : W, 0, b.side < 0 ? W * 0.22 : W * 0.78, 0);
      ge.addColorStop(0, `rgba(255,205,100,${0.18 * pul * fa})`);
      ge.addColorStop(1, "rgba(255,205,100,0)");
      C.fillStyle = ge;
      C.fillRect(b.side < 0 ? 0 : W * 0.78, 0, W * 0.22, H);
    }
  };

  // L'autre moitié du terrain est hors de portée : voile léger
  const drawSide = () => {
    const ex = exposed();
    if (!ex) return;
    const k = clamp((Math.abs(S.pos) - 0.5) * 2, 0, 1),
      x0 = ex < 0 ? W * REACH : 0,
      x1 = ex < 0 ? W : W * (1 - REACH),
      g = C.createLinearGradient(ex < 0 ? x0 : x1, 0, ex < 0 ? x0 + W * 0.12 : x1 - W * 0.12, 0);
    g.addColorStop(0, "rgba(20,26,80,0)");
    g.addColorStop(1, `rgba(20,26,80,${0.28 * k})`);
    C.fillStyle = g;
    C.fillRect(x0, 0, x1 - x0, H);
  };

  const drawMe = () => {
    // mitaine du joueur avec la boule
    const pe = ease(Math.abs(S.pos)) * Math.sign(S.pos),
      side = pe < 0 ? -1 : 1,
      x = W / 2 + pe * W * 0.22 + W * 0.12 * (1 - Math.abs(pe)),
      y = H * (0.98 - 0.06 * Math.abs(pe)) + Math.sin(S.t * 2) * 2,
      u = Math.min(W, H);
    const h = S.ch >= 0 ? S.t - S.ch : 0,
      cr = S.reload > 0 || S.ammo <= 0 ? (S.ammo <= 0 && Math.abs(S.pos) < 0.5 ? u * 0.03 * ease(S.amT / AMMOT) : 0) : u * (0.03 + 0.025 * clamp(h / CH1, 0, 1)),
      buzz = S.buzz ? Math.sin(S.t * 70) * 2 : 0;
    C.fillStyle = "#5bb8c8";
    C.beginPath();
    C.ellipse(x, y, u * 0.075, u * 0.06, side * 0.2, 0, 7);
    C.fill();
    C.fillStyle = st.get("nb:echarpe", 0) ? "#e85a5a" : "#e9fbff";
    C.fillRect(x - u * 0.07, y + u * 0.035, u * 0.14, u * 0.035);
    if (st.get("nb:echarpe", 0)) {
      C.fillStyle = "#fff";
      for (let k = 0; k < 3; k++) C.fillRect(x - u * 0.05 + k * u * 0.045, y + u * 0.035, u * 0.014, u * 0.035);
      C.strokeStyle = "#e85a5a";
      C.lineWidth = u * 0.022;
      C.lineCap = "round";
      C.beginPath();
      C.moveTo(x + u * 0.06, y + u * 0.05);
      for (let k = 1; k <= 4; k++) C.lineTo(x + u * (0.06 + k * 0.03), y + u * (0.05 + k * 0.012) + Math.sin(S.t * 6 - k) * u * 0.01);
      C.stroke();
    }
    if (cr) ball(x + buzz, y - u * 0.05, cr);
  };

  const drawReticle = () => {
    const x = S.ax,
      y = S.ay,
      u = Math.min(W, H),
      r = u * 0.032,
      out = Math.abs(S.pos) > 0.85,
      a = out || S.ch >= 0 ? 1 : 0.4;
    C.save();
    C.globalAlpha = a;
    C.strokeStyle = S.mag ? "#ffd86b" : "#ffffff";
    C.lineWidth = 2.2;
    C.beginPath();
    C.arc(x, y, r, 0, 7);
    C.stroke();
    for (let i = 0; i < 4; i++) {
      const an = (i * Math.PI) / 2 + Math.PI / 4;
      C.beginPath();
      C.moveTo(x + Math.cos(an) * r * 0.55, y + Math.sin(an) * r * 0.55);
      C.lineTo(x + Math.cos(an) * r * 0.85, y + Math.sin(an) * r * 0.85);
      C.stroke();
    }
    if (S.ch >= 0) {
      const h = S.t - S.ch,
        k = clamp(h / CH1, 0, 1);
      C.strokeStyle = k >= 1 ? "#ffe9a0" : "#bfe3ff";
      C.lineWidth = 4;
      C.beginPath();
      C.arc(x, y, r * 1.35, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2);
      C.stroke();
      if (k >= 1) {
        C.globalAlpha = 0.35 + Math.sin(S.t * 18) * 0.2;
        C.fillStyle = "#fff4c4";
        C.beginPath();
        C.arc(x, y, r * 0.5, 0, 7);
        C.fill();
      }
    }
    if (S.reload > 0) {
      C.globalAlpha = 0.5;
      C.strokeStyle = "#ffffff";
      C.lineWidth = 3;
      C.beginPath();
      C.arc(x, y, r * 1.35, -Math.PI / 2, -Math.PI / 2 + (1 - S.reload / RELOAD) * Math.PI * 2);
      C.stroke();
    }
    C.restore();
  };

  const draw = (dt) => {
    C.setTransform(DPR, 0, 0, DPR, 0, 0);
    const sk = S.shake > 0 ? Math.sin(S.t * 50) * 6 * S.shake : 0;
    C.save();
    C.translate(sk, 0);
    drawBG();
    const items = [...S.en.map((e) => ({ z: e.z, e })), ...S.walls.map((w) => ({ z: w.z, w }))].sort((a, b) => a.z - b.z);
    for (const it of items) it.e ? drawEnemy(it.e) : drawWall(it.w);
    // boules du joueur
    for (const b of S.pb) {
      const k = b.t / b.dur,
        dc = (S.camX - b.cx) * 0.75 * k,
        x = b.x0 + (b.tx - b.x0) * k + dc,
        y = b.y0 + (b.ty - b.y0) * k - Math.sin(k * Math.PI) * H * 0.12,
        r = b.r0 * (1 - 0.7 * k);
      C.globalAlpha = 0.35;
      ball(x - (b.tx - b.x0) * 0.04, y + 6, r * 0.8);
      C.globalAlpha = 1;
      ball(x, y, r);
    }
    for (const f of S.fall) {
      C.save();
      C.globalAlpha = clamp(1.6 - f.t, 0, 1);
      C.translate(f.x, f.y);
      C.rotate(f.a);
      if (f.round) {
        C.restore();
        C.globalAlpha = clamp(1.6 - f.t, 0, 1);
        ball(f.x, f.y - f.s / 2, f.s / 2);
        C.globalAlpha = 1;
        continue;
      }
      C.fillStyle = f.c;
      C.fillRect(-f.s / 2, -f.s / 2, f.s, f.s);
      if (f.ice) ((C.fillStyle = "rgba(255,255,255,.7)"), C.fillRect(-f.s * 0.3, -f.s * 0.32, f.s * 0.16, f.s * 0.4));
      C.restore();
    }
    for (const p of S.parts) {
      C.globalAlpha = 1 - p.t / p.d;
      C.fillStyle = p.c;
      C.beginPath();
      if (p.star) {
        const s = p.s;
        C.moveTo(p.x, p.y - s * 1.6);
        C.lineTo(p.x + s * 0.4, p.y - s * 0.4);
        C.lineTo(p.x + s * 1.6, p.y);
        C.lineTo(p.x + s * 0.4, p.y + s * 0.4);
        C.lineTo(p.x, p.y + s * 1.6);
        C.lineTo(p.x - s * 0.4, p.y + s * 0.4);
        C.lineTo(p.x - s * 1.6, p.y);
        C.lineTo(p.x - s * 0.4, p.y - s * 0.4);
      } else C.arc(p.x, p.y, p.s * (1 + p.t), 0, 7);
      C.fill();
    }
    C.globalAlpha = 1;
    drawSnow(dt);
    S.cl || drawFort();
    // boules ennemies (au premier plan)
    for (const b of S.eb) {
      const k = b.t / b.dur,
        tx = ebX(b.side),
        ty = H * 0.48,
        x = b.x0 + (tx - b.x0) * k,
        y = b.y0 + (ty - b.y0) * k - Math.sin(k * Math.PI) * H * 0.1,
        r = b.r0 + (Math.min(W, H) * (b.big ? 0.16 : 0.1) - b.r0) * k * k;
      ball(x, y, r);
    }
    if (S.tod !== "jour") {
      C.globalCompositeOperation = "multiply";
      C.fillStyle = S.tod === "soir" ? "#fff0e6" : "#d6dcf6";
      C.fillRect(0, 0, W, H);
      C.globalCompositeOperation = "source-over";
    }
    if (!S.demo) (drawMe(), drawReticle());
    for (const t of S.txt) {
      C.globalAlpha = clamp(1.3 - t.t, 0, 1);
      C.fillStyle = t.c;
      C.font = `700 ${Math.round(Math.min(W, H) * 0.04)}px system-ui,sans-serif`;
      C.textAlign = "center";
      C.strokeStyle = "rgba(40,50,120,.55)";
      C.lineWidth = 4;
      C.lineJoin = "round";
      C.strokeText(t.s, t.x, t.y - t.t * 40);
      C.fillText(t.s, t.x, t.y - t.t * 40);
    }
    C.globalAlpha = 1;
    // éclaboussure de neige sur l'écran
    for (const s of S.splat) {
      const a = clamp((SPLAT - s.t) / 1.4, 0, 1) * (s.big ? 0.96 : 0.92),
        dy = s.t * s.t * 9;
      C.fillStyle = `rgba(255,255,255,${a})`;
      C.beginPath();
      C.arc(s.x, s.y + dy, s.r * (1 + s.t * 0.1), 0, 7);
      C.fill();
      C.fillStyle = `rgba(200,215,245,${a * 0.6})`;
      C.beginPath();
      C.arc(s.x + s.r * 0.2, s.y + dy + s.r * 0.25, s.r * 0.6, 0, 7);
      C.fill();
    }
    C.restore();
    if (S.state === "intro") {
      const k = clamp(S.introT / 2.2, 0, 1);
      C.fillStyle = `rgba(20,24,70,${0.35 * k})`;
      C.fillRect(0, 0, W, H);
    }
  };

  let last = 0;
  const loop = (ts) => {
    if (!S || !CV || !CV.isConnected) return stop();
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016);
    last = ts;
    update(dt);
    S && S.state === "play" && !S.demo && !S.rk && BTPS.tic("nb:" + (S.cl ? "c" : "b") + ":" + S.lv, dt);
    if (S) draw(dt);
    RAF = rafSeul(loop);
  };

  // ---------- Interface ----------
  const $$ = (s) => document.querySelector(s);
  const ov = (h) => {
    const o = $$("#nbov");
    o && ((o.innerHTML = h), o.classList.toggle("on", !!h));
  };
  const banner = (s, sub) => {
    const b = $$("#nbbn");
    if (!b) return;
    b.innerHTML = `<b>${s}</b>${sub ? `<small>${sub}</small>` : ""}`;
    b.classList.remove("on");
    void b.offsetWidth;
    b.classList.add("on");
  };
  // cœur enneigé = une vie
  const HEART =
    '<svg viewBox="0 0 24 22" width="24" height="22"><defs><clipPath id="nbhc"><path d="M12 21C5 15.5 1.5 11.5 1.5 7.2C1.5 4 4 1.8 6.9 1.8C9 1.8 10.9 3 12 4.9C13.1 3 15 1.8 17.1 1.8C20 1.8 22.5 4 22.5 7.2C22.5 11.5 19 15.5 12 21Z"/></clipPath></defs><path d="M12 21C5 15.5 1.5 11.5 1.5 7.2C1.5 4 4 1.8 6.9 1.8C9 1.8 10.9 3 12 4.9C13.1 3 15 1.8 17.1 1.8C20 1.8 22.5 4 22.5 7.2C22.5 11.5 19 15.5 12 21Z" fill="#e8506a"/><path clip-path="url(#nbhc)" fill="#fff" d="M0 0H24V6.4C22 8.2 20.6 6.4 18.8 8C17.2 9.4 15.8 7.4 14.2 8.6C13.2 9.4 12.6 8.4 12 8.4C11.4 8.4 10.8 9.4 9.8 8.6C8.2 7.4 6.8 9.4 5.2 8C3.4 6.4 2 8.2 0 6.4Z"/></svg>';
  const hud = (hurt) => {
    if (!S) return;
    const l = $$("#nblf"),
      w = $$("#nbwv"),
      bar = $$("#nbbar");
    const am = $$("#nbam2");
    am && S.cl && (am.innerHTML = "");
    am && !S.cl && (am.innerHTML = [...Array(AMMO)].map((_, i) => `<i class="${i < S.ammo ? "on" : ""}"></i>`).join("") + (S.ammo < AMMO && Math.abs(S.pos) < 0.5 ? "" : ""));
    l && (l.innerHTML = [...Array(S.maxL)].map((_, i) => `<i class="${i < S.lives ? "on" : ""}">${HEART}</i>`).join(""));
    hurt && l && (l.classList.remove("hurt"), void l.offsetWidth, l.classList.add("hurt"));
    w && (w.textContent = S.rk ? `Vague ${S.wave + 1} · ${S.score} pts` : `Vague ${Math.min(S.wave + 1, S.L.w)}/${S.L.w}`);
    bar && (bar.style.width = (S.rk ? 100 : (100 * S.kills) / S.L.n) + "%");
    const bf = $$("#nbbbf"),
      bo = S.en.find((e) => e.k === "B");
    bf && (bf.style.width = (bo ? (100 * bo.hp) / (bo.mhp || BOSSHP) : 100) + "%");
    const bbx = $$(".nbbb");
    bbx && (bbx.hidden = !bo);
  };
  const tactile = () => (typeof Appareil === "object" && Appareil.tactile && Appareil.tactile()) || "ontouchstart" in window;
  const tuto = () => {
    const t = $$("#nbtu");
    if (!t || !S) return;
    const T = tactile();
    const m = [
      T ? "<b>Glisse</b> vers la gauche ou la droite (ou touche ◀ ▶) pour <b>sortir de ce côté</b>." : "Maintiens <b>← ou →</b> pour te pencher : tu ne peux viser que les bonhommes <b>de ce côté</b>.",
      T ? "Dehors, <b>touche un bonhomme</b> : la boule part là où est ton doigt. Maintiens pour charger." : "Vise avec la <b>souris</b>, clique (ou <b>Espace</b>) : maintiens pour charger, relâche pour lancer.",
      "Quand une <b>lueur dorée</b> brille de ton côté, rentre vite à l’abri ! C’est aussi là que tu refais des boules.",
      T ? "Pour rentrer : glisse vers le bas ou vers le centre, ou touche le mur. Tu rentres aussi tout seul." : "Relâche la flèche pour rentrer, ou <b>↓</b> pour plonger.",
    ][S.tuto];
    t.innerHTML = m ? `<span>${m}</span>` : "";
    t.classList.toggle("on", !!m);
    if (S.tuto === 3) setTimeout(() => S && S.tuto === 3 && ((S.tuto = -1), tuto()), 3500);
  };

  const tip = (h) => {
    const t = $$("#nbtu");
    if (!t || !S || S.tuto >= 0) return;
    t.innerHTML = `<span>${h}</span>`;
    t.classList.add("on");
    clearTimeout(tip.T);
    tip.T = setTimeout(() => t.classList.remove("on"), 3800);
  };

  const bindInput = (root) => {
    const kb = Input.sur(
      ["bougerGauche", "bougerDroite", "descendre", "annuler", "sauter"],
      (a, i) => {
        if (!S) return;
        if (i.evt && i.evt.cancelable && ["sauter", "bougerGauche", "bougerDroite", "descendre"].includes(a)) i.evt.preventDefault();
        if (i.repeat) return;
        if (a === "sauter") {
          if (i.phase === "appui") ((S.aimSrc = "kb"), startCharge("kb"));
          else endCharge("kb");
        } else if ((a === "descendre" || a === "annuler") && i.phase === "appui") dive();
        else if (i.phase === "appui") S.aimSrc = S.aimSrc === "ptr" && performance.now() - (S.ptrT || 0) < 1500 ? "ptr" : "kb";
      },
      { relache: true, sources: ["clavier"], actif: () => !!S && root.isConnected, touches: { q: "bougerGauche", a: "bougerGauche", d: "bougerDroite", s: "descendre" } },
    );
    const pt = Input.sur(
      ["toucher", "glisser", "survoler", "lacher", "menu"],
      (a, i) => {
        if (!S) return;
        const e = i.evt;
        if (e.target && e.target.closest && e.target.closest("button,.nbot")) return;
        if (a === "menu") return (e.preventDefault(), dive());
        const r = CV.getBoundingClientRect(),
          x = i.x - r.left,
          y = i.y - r.top;
        if (i.source === "souris") {
          S.aimSrc = "ptr";
          S.ptrT = performance.now();
          if (a === "toucher") (e.button === 0 || e.button === undefined) && startCharge("ptr");
          if (a === "lacher") endCharge("ptr");
          if (a !== "lacher") ((S.rx = clamp(x, 0, W)), (S.ry = clamp(y, 0, H)));
          return;
        }
        // tactile : 1) toucher un côté de l'écran (ou un bouton ◀ ▶) = sortir de ce côté et y rester un moment ;
        // 2) une fois dehors, toucher un bonhomme = la boule part là (maintenir = charger) ; glisser vers le bas = rentrer
        const id = e.pointerId;
        e.cancelable && e.preventDefault();
        const pad = e.target.closest && e.target.closest(".nbpad");
        if (a === "toucher") {
          try {
            root.setPointerCapture(id);
          } catch (er) {}
          if (pad) {
            const ps = +pad.dataset.s,
              cur = exposed() || (S.outT > 0 && Math.abs(S.pos) > 0.3 ? S.tSide : 0);
            // dehors : la flèche de l'autre côté = se cacher (et non passer de l'autre côté)
            if (cur && cur !== ps && !S.cl) return ((S.aimPtr = null), (S.outT = 0), (S.tgt = 0), (S.ch = -1), (S.pend = -1), (S.chSide = 0), dive(), (S.lock = Math.min(S.lock, 0.08)));
            S.pad = { id, side: +pad.dataset.s };
            S.tSide = S.pad.side;
            S.outT = OUTT;
            return;
          }
          // un ancien toucher resté coincé ne doit jamais bloquer les suivants
          if (S.aimPtr && S.aimPtr.id !== id && S.t - (S.aimPtr.tm || S.aimPtr.t0) < 0.4) return;
          S.aimPtr && !S.aimPtr.peek && endCharge("touch");
          S.aimPtr = { id, x0: x, y0: y, t0: S.t, tm: S.t };
          S.aimSrc = "ptr";
          S.tLock = enemyAt(x, y, 1.35);
          S.rx = clamp(x, 0, W);
          S.ry = clamp(y, H * 0.08, H);
          const ex = exposed() || (S.pad && S.pad.side) || (S.outT > 0 && Math.abs(S.pos) > 0.3 ? S.tSide : 0);
          // toucher le fort (le bord opposé) quand on est dehors = rentrer à l'abri
          if (ex && !S.pad && !S.cl && (ex < 0 ? x > W * REACH : x < W * (1 - REACH))) return ((S.aimPtr = null), (S.outT = 0), (S.tgt = 0), (S.ch = -1), (S.pend = -1));
          else if (ex || S.cl) ((S.tSide = ex || 1), (S.outT = OUTT), startCharge("touch"));
          else S.aimPtr.peek = 1;
        } else if (a === "glisser" && S.aimPtr && S.aimPtr.id === id) {
          const ap = S.aimPtr;
          ap.tm = S.t;
          const dx = x - ap.x0,
            dy = y - ap.y0,
            side = exposed() || S.tSide || 0,
            fast = S.t - ap.t0 < 0.9,
            hideNow = () => ((S.aimPtr = null), (S.outT = 0), (S.tgt = 0), (S.ch = -1), (S.pend = -1), (S.chSide = 0), dive(), (S.lock = Math.min(S.lock, 0.08)));
          // caché : glisser à gauche = sortir à gauche, à droite = sortir à droite ; vers le bas = rester caché
          if (!S.cl && (ap.peek || (!S.outT && Math.abs(S.pos) < 0.5))) {
            if (!ap.peek) ((ap.peek = 1), (S.ch = -1), (S.pend = -1));
            if (dy > 50 && dy > Math.abs(dx) * 1.3) return hideNow();
            if (Math.abs(dx) > 24 && Math.abs(dx) >= Math.abs(dy) * 0.8) {
              S.tSide = dx < 0 ? -1 : 1;
              S.chSide = 0;
              S.outT = OUTT;
            }
            S.rx = clamp(x, 0, W);
            S.ry = clamp(y, H * 0.08, H);
            return;
          }
          // dehors : glisser vers le bas, ou vers le centre, = rentrer à l'abri
          if (!S.cl && fast && ((dy > 55 && dy > Math.abs(dx) * 1.2) || (side && -dx * side > 60 && Math.abs(dx) > Math.abs(dy) * 1.2))) return hideNow();
          S.tLock = enemyAt(x, y, 1.35);
          S.rx = clamp(x, 0, W);
          S.ry = clamp(y, H * 0.08, H);
        } else if (a === "lacher") {
          if (S.pad && S.pad.id === id) ((S.pad = null), (S.outT = OUTT * 0.6));
          if (S.aimPtr && S.aimPtr.id === id) {
            const ap = S.aimPtr;
            S.aimPtr = null;
            if (!ap.peek) ((S.outT = OUTT), endCharge("touch"));
          }
        }
      },
      { cible: root, annulation: true, passive: false },
    );
    const rs = () => S && size();
    addEventListener("resize", rs);
    ARR.push(kb, pt, () => removeEventListener("resize", rs));
  };

  function nbPlay(n, rk, cl) {
    stop();
    cur = ID;
    nv("games");
    typeof nbMu === "object" && (nbMu.chanson(cl ? "classique" : "vif"), (nbMu.decor = !rk && palOf(+n || 1) === 1 ? 1 : 0), (nbMu.vies = 3), (nbMu.int = 0));
    theme(ID);
    const nav = $$("#nav");
    nav && (nav.hidden = !0);
    n = Math.max(1, +n || 1);
    const L0 = rk ? rankWave(0) : genLv(n);
    app.innerHTML = `<div class="nbg"><div class="nbtp"><button class="back" data-a="nbQ">‹ Retour</button><div class="nbti"><b>${rk ? "Mode Rank" : (cl ? "Classique · " : "Niveau ") + n}</b><small id="nbwv"></small></div><div class="nbbl" id="nbam2" aria-label="Réserve de boules"></div><div class="nblf" id="nblf"></div></div><div class="nbpr"><i id="nbbar"></i></div><div class="nbbb" hidden><b>Gros Père Bonhomme</b><i><u id="nbbbf"></u></i></div><canvas id="nbc" aria-label="Bataille de neige, niveau ${n}"></canvas><div class="nbtu" id="nbtu"></div><div class="nbbn" id="nbbn"></div>${tactile() ? '<div class="nbpad l" data-s="-1" role="button" aria-label="Sortir à gauche"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></div><div class="nbpad r" data-s="1" role="button" aria-label="Sortir à droite"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></div>' : ""}<div class="nbov" id="nbov"></div></div>`;
    CV = $$("#nbc");
    // v1812 : canvas opaque (le navigateur ne redessine plus ce qu'il y a dessous) ; fonds de l'app masqués pendant la partie
    C = CV.getContext("2d", { alpha: false });
    document.body.classList.add("nbjeu");
    const root = $$(".nbg");
    root.addEventListener("contextmenu", (e) => e.preventDefault());
    size();
    const bonus = window.__nbBonus;
    window.__nbBonus = 0;
    S = null;
    level(n, rk, cl);
    if (bonus) ((S.lives = S.maxL = 4), (S.bonusLife = 1), hud());
    rk
      ? banner("Mode Rank", `Vagues sans fin · record ${typeof infBest === "function" ? infBest(ID) : 0} pts`)
      : banner(L0.boss ? `Niveau ${n} · Boss` : `Niveau ${n}`, `${DECOR[L0.pal]} ${TODN[L0.tod]} · ${L0.n} bonshommes${L0.repit ? " · niveau de répit" : ""}`);
    bindInput(root);
    last = 0;
    libre(1);
    RAF = rafSeul(loop);
  }

  // ---------- Écran du jeu (choix du mode et du niveau) ----------
  const ICO =
    '<ellipse cx="32" cy="58" rx="17" ry="3.4" fill="#000" opacity=".2"/><circle cx="32" cy="44" r="14" fill="#f4f7ff"/><circle cx="32" cy="25" r="10" fill="#fff"/><path d="M21 21q11-16 22 0z" fill="#7fd3c8"/><rect x="20" y="19" width="24" height="5" rx="2.5" fill="#fff"/><circle cx="32" cy="9" r="3.6" fill="#fff"/><circle cx="28" cy="24" r="1.5" fill="#2b2840"/><circle cx="36" cy="24" r="1.5" fill="#2b2840"/><path d="M32 27l7 1.5-7 1.2z" fill="#ff9a4a"/><circle cx="25.5" cy="28" r="1.8" fill="#ffa0b8" opacity=".6"/><circle cx="38.5" cy="28" r="1.8" fill="#ffa0b8" opacity=".6"/><path d="M19 38l-9-6" stroke="#6b4a32" stroke-width="2.4" stroke-linecap="round"/><path d="M45 38l9-7" stroke="#6b4a32" stroke-width="2.4" stroke-linecap="round"/><circle cx="9" cy="31" r="3.4" fill="#ff8a8a"/><circle cx="55" cy="30" r="3.4" fill="#ff8a8a"/><circle cx="32" cy="40" r="1.6" fill="#f3b8d6"/><circle cx="32" cy="46" r="1.6" fill="#b7d8f2"/>';
  try {
    window.GIL && (GIL[ID] = ICO);
    typeof GSTEP === "object" && !(ID in GSTEP) && (GSTEP[ID] = 0);
  } catch (e) {}


  // =====================================================================================
  // MODE CALME « Respiration de neige » : la boule grossit quand on inspire (on maintient),
  // part quand on expire (on relâche). Aucun échec possible : un bonhomme qui passe fait un bisou.
  // Sauvegarde : nb:rlv (séance atteinte), nb:rbest (plus longue série), nb:r10 (cycle 10 s), nb:rlong (séance longue)
  // =====================================================================================
  const RTH = [
    ["Découvrir son souffle", "Appuie sur le bouton rond en bas pour commencer à inspirer, garde appuyé, puis relâche pour expirer."],
    ["Trouver le rythme", "Trois boules parfaites d’affilée : <b>état Zen</b>, les points comptent double."],
    ["Le carillon", "Cinq boules parfaites d’affilée : un <b>carillon</b> guide ta respiration."],
    ["L’harmonie", "Certains bonshommes s’arrêtent et <b>inspirent</b> avec toi : une boule parfaite sur eux vaut ×5."],
    ["La longue vague", "Une séance plus longue, avec tout ce que tu as appris."],
    ["La mer d’étoiles", "Les jauges alternent : une lente, une rapide."],
    ["Compter les bulles", "Une petite mélodie de souffle : trois courtes, une longue."],
    ["Deux souffles", "Deux jauges, à gauche puis à droite, chacune à son tour."],
    ["Le silence blanc", "Plus de jauge visible : respire au ressenti."],
    ["Séance finale du chapitre", "Huit minutes sous l’aurore. À la fin, un grand bonhomme paisible t’attend."],
  ];
  const RFRAG = [1, 1, 2, 2, 3, 3, 3, 4, 4, 0];
  const rBest = () => Math.max(1, st.get("nb:rlv", 1));
  const rLv = (n) => {
    const i = n <= 10 ? n - 1 : 1 + ((n - 11) % 8), // après 10 : on revisite les thèmes 2 à 9
      long = st.get("nb:rlong", 0);
    let dur = n === 1 ? 180 : n === 5 ? 360 : n % 10 === 0 ? 480 : 240;
    long && n % 10 && (dur = 480);
    long || (dur = Math.min(dur, st.get("nb:r10", 0) ? 180 : 150));
    return {
      n,
      th: RTH[n <= 10 ? n - 1 : i],
      i: n <= 10 ? n - 1 : i,
      dur,
      zen: i >= 1,
      chime: i >= 2,
      harm: i >= 3,
      cyc: i === 5 ? [10, 6] : i === 6 ? [5, 5, 5, 10] : [st.get("nb:r10", 0) ? 10 : 8],
      two: i === 7,
      blind: i === 8,
      finale: n % 10 === 0,
      first: (n === 1 ? 6 : 5) + (st.get("nb:r10", 0) ? 5 : 0),
      frag: n <= 10 ? RFRAG[n - 1] : 2 + Math.min(3, Math.floor(n / 10)),
    };
  };
  const rCycle = () => {
    const c = RS.L.cyc;
    return c[RS.ci % c.length];
  };
  const RINH = 3.5 / 8; // part d'inspiration dans un cycle (3,5 s sur 8 s)
  const rInh = () => (RS && RS.L.cyc.length === 1 && st.get("nb:r10", 0) ? 0.5 : RINH); // cycle lent : 5 s / 5 s
  const rGuide = () => {
    // phase du guide : 0 → 1 pendant l'inspiration, 1 → 0 pendant l'expiration
    const P = rCycle(),
      u = RS.gt / P,
      inh = rInh();
    return u < inh ? u / inh : 1 - (u - inh) / (1 - inh);
  };

  function nbBreath(n) {
    stop();
    cur = ID;
    nv("games");
    typeof nbMu === "object" && (nbMu.chanson("calme"), (nbMu.vies = 3), (nbMu.int = 0), (nbMu.repos = 0));
    theme(ID);
    const nav = $$("#nav");
    nav && (nav.hidden = !0);
    n = Math.max(1, +n || 1);
    const L = rLv(n);
    app.innerHTML = `<div class="nbg rsp"><div class="nbtp"><button class="back" data-a="nbQ">‹ Retour</button><div class="nbti"><b>Séance ${n}</b><small id="nbwv">${L.th[0]}</small></div><div class="nbrs" id="nbrs"></div></div><div class="nbpr"><i id="nbbar"></i></div><canvas id="nbc" aria-label="Respiration de neige, séance ${n}"></canvas><div class="nbtu" id="nbtu"></div><div class="nbbn" id="nbbn"></div><div class="nbov" id="nbov"></div></div>`;
    CV = $$("#nbc");
    // v1812 : canvas opaque (le navigateur ne redessine plus ce qu'il y a dessous) ; fonds de l'app masqués pendant la partie
    C = CV.getContext("2d", { alpha: false });
    document.body.classList.add("nbjeu");
    const root = $$(".nbg");
    root.addEventListener("contextmenu", (e) => e.preventDefault());
    size();
    RS = { L, t: 0, gt: 0, ci: 0, hold: -1, fill: 0, melt: 0, rel: 0, en: [], balls: [], parts: [], txt: [], spawnT: L.first, streak: 0, best: 0, harm: 0, score: 0, zen: 0, guided: 0, done: 0, side: 1, lastG: 0, perfects: 0, giant: null };
    S = { t: 0, L: { tel: 1.4 }, demo: 1, camX: 0, camY: 0, en: [], walls: [] }; // pour les fonctions de dessin partagées
    banner(`Séance ${n}`, L.th[0]);
    setTimeout(() => {
      const t = $$("#nbtu");
      t && ((t.innerHTML = `<span>${L.th[1]}</span>`), t.classList.add("on"), setTimeout(() => t.classList.remove("on"), 6000));
    }, 2400);
    rHud();
    const inh = (a, i) => {
      if (!RS || RS.done) return;
      if (i.evt && i.evt.target && i.evt.target.closest && i.evt.target.closest("button,.nbot")) return;
      if (i.evt && i.evt.cancelable && a !== "lacher") i.evt.preventDefault();
      if (i.repeat) return;
      const down = a === "toucher" || (a === "sauter" && i.phase === "appui"),
        up = a === "lacher" || (a === "sauter" && i.phase === "relache");
      if (RS.giant && down) return rGiantTouch();
      let onBtn = a !== "toucher";
      if (!onBtn) {
        const rc = CV.getBoundingClientRect(),
          bx = W / 2 + (RS.L.two ? RS.side * W * 0.22 : 0);
        onBtn = Math.hypot(i.x - rc.left - bx, i.y - rc.top - H * 0.84) <= Math.min(W, H) * 0.12 * 1.35;
      }
      if (down && onBtn && RS.hold < 0 && RS.t - RS.rel > Math.max(0.8, RS.exDur || 0)) ((RS.hold = RS.t), (RS.fill = 0), (RS.melt = 0));
      if (up && RS.hold >= 0) rRelease();
    };
    const a1 = Input.sur(["toucher", "lacher"], inh, { cible: root, annulation: true, passive: false }),
      a2 = Input.sur(["sauter"], inh, { relache: true, sources: ["clavier"] }),
      rs = () => RS && size();
    addEventListener("resize", rs);
    ARR.push(a1, a2, () => removeEventListener("resize", rs));
    last = 0;
    RAF = rafSeul(rLoop);
  }

  const rHud = () => {
    if (!RS) return;
    const r = $$("#nbrs"),
      b = $$("#nbbar");
    r && (r.innerHTML = "");
    b && (b.style.width = Math.min(100, (100 * RS.t) / RS.L.dur) + "%");
  };

  const rRelease = () => {
    const P = rCycle(),
      inhT = P * rInh(),
      held = RS.t - RS.hold,
      f = Math.min(1, held / inhT),
      perfect = f >= 0.72 && f <= 0.95 && RS.melt < 0.15,
      size2 = f * (1 - RS.melt);
    RS.hold = -1;
    RS.rel = RS.t;
    RS.gt = 0;
    RS.exDur = P * (1 - rInh());
    RS.ci++;
    RS.L.two && (RS.side = -RS.side);
    if (size2 < 0.25) {
      rTxt(W / 2, H * 0.62, "Un petit souffle…", "#e9f3ff");
      return;
    }
    if (perfect) {
      RS.streak++;
      RS.perfects++;
      RS.best = Math.max(RS.best, RS.streak);
      bell(1318, 0.05, 1.4);
      bell(1760, 0.03, 1.2, 0.08);
      if (RS.L.zen && RS.streak % 3 === 0 && RS.zen <= 0) {
        RS.zen = 15;
        rTxt(W / 2, H * 0.4, "État Zen ✦", "#ffe9a8");
        [784, 988, 1175, 1568].forEach((fr, i) => bell(fr, 0.04, 1.6, i * 0.12));
      }
      if (RS.L.chime && RS.streak >= 5 && !RS.guided) ((RS.guided = 1), rTxt(W / 2, H * 0.34, "Le carillon te guide", "#d8f1ff"));
    } else {
      RS.streak = 0;
      bell(880, 0.03, 0.8);
    }
    // cible : un bonhomme en harmonie d'abord, sinon le plus proche du centre
    const gx = RS.L.two ? W / 2 + RS.side * W * 0.22 : W / 2,
      gy = H * 0.84;
    let tg = RS.en.find((e) => e.harmT > 0 && !e.happy) || null;
    if (!tg) {
      let bd = 1e9;
      for (const e of RS.en) if (!e.happy && Math.abs(e.x - gx) < bd) ((bd = Math.abs(e.x - gx)), (tg = e));
    }
    RS.balls.push({ x0: gx, y0: gy - H * 0.05, tg, tx: tg ? tg.x : gx + rnd(-W * 0.2, W * 0.2), ty: tg ? tg.y - tg.r * 1.8 : H * 0.5, t: 0, dur: RS.exDur * 0.96, r: Math.min(W, H) * 0.035 * (0.6 + size2 * 0.6), perfect, zen: RS.zen > 0 });
  };

  const rTxt = (x, y, s2, c) => RS.txt.push({ x, y, s: s2, c, t: 0 });
  const rPuff = (x, y, n, r, c, star) => {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, 6.28),
        v = rnd(0.3, 1) * r * 2;
      RS.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - r, t: 0, d: rnd(0.8, 1.5), s: rnd(0.15, 0.35) * r, c, star });
    }
  };

  const rGiantTouch = () => {
    const g = RS.giant;
    if (!g || g.touched) return;
    g.touched = 1;
    rPuff(g.x, g.y - g.r * 2, 40, g.r, "#ffffff", 1);
    [523, 659, 784, 1046, 1318].forEach((fr, i) => bell(fr, 0.05, 2, i * 0.15));
    rTxt(g.x, g.y - g.r * 4.4, "Merci pour ce moment de calme", "#ffe9a8");
    setTimeout(() => RS && rEnd(), 2600);
  };

  const rEnd = () => {
    if (!RS || RS.done) return;
    RS.done = 1;
    const L = RS.L,
      n = L.n,
      bestAll = Math.max(st.get("nb:rbest", 0), RS.best);
    st.set("nb:rbest", bestAll);
    n >= rBest() && st.set("nb:rlv", n + 1);
    const amt = L.dur >= 480 ? 15 : st.get("nb:r10", 0) ? 6 : 5;
    L.frag = xOnS() ? amt : 0;
    let g = 0,
      titre = "";
    try {
      L.frag && typeof styGain === "function" && (xOnS() ? xGain(L.frag) : styGain(L.frag));
    } catch (e) {}
    g = dmR(ID, amt);
    fl += g;
    st.set("fl", fl);
    if (L.finale) {
      !st.get("nb:gardien", 0) && ((titre = "Tu reçois le titre <b>Gardien du souffle</b>."), st.set("nb:gardien", 1));
    }
    const m = Math.floor(RS.t / 60),
      sec = Math.round(RS.t % 60);
    ov(
      `<div class="nbot win"><small>Séance ${n} · ${L.th[0]}</small><b>Séance terminée</b><span>${m} min${sec ? " " + sec + " s" : ""}</span><span>${L.frag ? "🎄 +" + L.frag + " boule" + (L.frag > 1 ? "s" : "") + " de Noël" : ""}${g ? (L.frag ? " · " : "") + "+" + g + " 🫧" : ""}</span>${titre ? `<p class="nbhelp">${titre}</p>` : ""}<div class="nbob"><button class="nbbig" data-a="nbBr" data-v="${n + 1}">Séance ${n + 1}</button><button class="nbpill" data-a="nbBr" data-v="${n}">Refaire</button><button class="nbpill" data-a="nbQ">Retour</button></div></div>`,
    );
    [659, 784, 988, 1318].forEach((fr, i) => bell(fr, 0.045, 2, i * 0.18));
  };

  const rUpdate = (dt) => {
    const L = RS.L;
    RS.t += dt;
    S.t = RS.t;
    if (RS.done) return;
    // guide respiratoire
    const prevPhase = RS.gt / rCycle() < rInh();
    RS.hold >= 0 && (RS.gt += dt);
    if (RS.gt >= rCycle()) RS.gt -= rCycle();
    const ph = RS.gt / rCycle() < rInh();
    if (RS.guided && ph !== prevPhase) ph ? bell(1046, 0.03, 1.6) : bell(784, 0.025, 2);
    // boule qui grossit pendant qu'on maintient ; elle fond si on attend trop
    if (RS.hold >= 0) {
      const inhT = rCycle() * rInh(),
        f = (RS.t - RS.hold) / inhT;
      RS.fill = Math.min(1, f);
      if (f > 1.15) RS.melt = Math.min(0.7, RS.melt + dt * 0.25);
    }
    RS.zen = Math.max(0, RS.zen - dt);
    // bonshommes : 1er après 15 s (30 s en séance 1), puis toutes les 15 à 25 s ; 40 s pour traverser
    const ending = RS.t > L.dur - 12;
    if (!ending && (RS.spawnT -= dt) <= 0) {
      RS.spawnT = rnd(8, 13) * (st.get("nb:r10", 0) ? 1.3 : 1);
      const dir = Math.random() < 0.5 ? 1 : -1,
        cols = ["#f3b8d6", "#b7d8f2", "#cfe6c8", "#ffe2a8", "#d9c8ff"];
      RS.en.push({ k: "N", st: "arrive", x: dir > 0 ? -W * 0.08 : W * 1.08, dir, y: H * rnd(0.66, 0.72), r: Math.min(W, H * 1.2) * 0.05, ph: rnd(0, 6), t: 0, hit: 0, blink: 2, look: 0, col: cols[(Math.random() * 5) | 0], col2: cols[(Math.random() * 5) | 0], pom: { x: 0, y: 0, vx: 0, vy: 0 }, trail: [], vx: 0, dk: 0, vis: 1, harm: L.harm && Math.random() < 0.5 ? rnd(0.3, 0.7) : -1, harmT: 0 });
    }
    for (const e of RS.en) {
      e.t += dt;
      e.blink -= dt;
      e.blink < -0.13 && (e.blink = rnd(2, 5));
      if (e.happy) {
        e.happy += dt;
        if (e.happy > 1.6) e.gone = 1;
        continue;
      }
      // Harmonie : il s'arrête et inspire (auréole qui gonfle)
      const u = (e.x / W + 0.08) / 1.16,
        uu = e.dir > 0 ? u : 1 - u;
      if (e.harm > 0 && uu >= e.harm && !e.harmDone) ((e.harmT = 5), (e.harmDone = 1));
      if (e.harmT > 0) {
        e.harmT -= dt;
        e.st = "idle";
        e.vx = 0;
      } else {
        e.st = "arrive";
        e.vx = e.dir * 0.06;
        e.x += ((e.dir * (W * 1.16)) / 30) * dt;
        e.ph += dt * 3.2;
      }
      if ((e.dir > 0 && e.x > W * 1.1) || (e.dir < 0 && e.x < -W * 0.1)) {
        e.gone = 1;
        rTxt(clamp(e.x, 40, W - 40), e.y - e.r * 4, "Bisou de neige ♡", "#ffd0e0");
      }
    }
    RS.en = RS.en.filter((e) => !e.gone);
    // boules qui volent lentement vers leur cible
    for (const b of RS.balls) {
      b.t += dt;
      if (b.tg && !b.tg.happy && !b.tg.gone) ((b.tx = b.tg.x), (b.ty = b.tg.y - b.tg.r * 1.8));
      b.zen && Math.random() < 0.6 && RS.parts.push({ x: b.x || b.x0, y: b.y || b.y0, vx: rnd(-10, 10), vy: rnd(-10, 10), t: 0, d: 0.9, s: rnd(1.5, 3), c: "#fff8d8", star: 1 });
      if (b.t >= b.dur) {
        b.done = 1;
        const e = b.tg;
        if (e && !e.happy && !e.gone) {
          let pts = b.perfect ? 3 : 1;
          b.zen && (pts *= 2);
          if (e.harmT > 0 && b.perfect) {
            pts *= 5;
            RS.harm++;
            RS.star = { x: W * 0.1, y: H * 0.1, t: 0 };
            rTxt(e.x, e.y - e.r * 4.6, "Harmonie ✦", "#ffe9a8");
            [1046, 1318, 1568, 2093].forEach((fr, i) => bell(fr, 0.04, 1.6, i * 0.1));
          }
          RS.score += pts;
          e.happy = 0.01;
          rPuff(e.x, e.y - e.r * 1.8, 22, e.r, "#ffffff", 0);
          rPuff(e.x, e.y - e.r * 2.2, 8, e.r, "#ffe9a8", 1);
          bell(1568, 0.03, 1.2);
        } else rPuff(b.tx, b.ty, 10, Math.min(W, H) * 0.03, "#ffffff", 1);
      }
    }
    RS.balls = RS.balls.filter((b) => !b.done);
    for (const p of RS.parts) ((p.t += dt), (p.x += p.vx * dt), (p.y += p.vy * dt), (p.vy += 30 * dt));
    RS.parts = RS.parts.filter((p) => p.t < p.d);
    for (const t of RS.txt) t.t += dt;
    RS.txt = RS.txt.filter((t) => t.t < 2.4);
    RS.star && (RS.star.t += dt) > 1.6 && (RS.star = null);
    // fin de séance (finale : le grand bonhomme paisible à toucher)
    if (RS.t >= L.dur) {
      if (L.finale && !RS.giant) {
        RS.giant = { x: W / 2, y: H * 0.72, r: Math.min(W, H) * 0.09, k: "N", st: "idle", ph: 0, t: 0, hit: 0, blink: 2, look: 0, col: "#ffe2a8", col2: "#d9c8ff", pom: { x: 0, y: 0 }, trail: [], vx: 0, dk: 0, vis: 1, a: 0 };
        const t = $$("#nbtu");
        t && ((t.innerHTML = "<span>Un grand bonhomme paisible est venu te voir. <b>Touche-le</b> pour finir la séance.</span>"), t.classList.add("on"));
      } else if (!L.finale) rEnd();
    }
    RS.giant && (RS.giant.a = Math.min(1, RS.giant.a + dt * 0.5));
    (RS.hudT = (RS.hudT || 0) - dt) <= 0 && ((RS.hudT = 0.25), rHud());
  };

  let RBG = null;
  const rDraw = () => {
    C.setTransform(DPR, 0, 0, DPR, 0, 0);
    const L = RS.L,
      t = calm() ? 0 : RS.t,
      hz = H * 0.46,
      sh = H * 0.6;
    // baie au clair de lune (fond mis en cache)
    if (!RBG || RBG.w !== W || RBG.h !== H) {
      const cv = document.createElement("canvas");
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      const c = cv.getContext("2d");
      c.scale(DPR, DPR);
      let g = c.createLinearGradient(0, 0, 0, hz);
      g.addColorStop(0, "#12184a");
      g.addColorStop(0.7, "#3c3f8e");
      g.addColorStop(1, "#8a86c8");
      c.fillStyle = g;
      c.fillRect(0, 0, W, hz);
      for (let i = 0; i < 80; i++) ((c.globalAlpha = rnd(0.2, 0.9)), (c.fillStyle = "#fff"), c.beginPath(), c.arc(Math.random() * W, Math.random() * hz * 0.8, rnd(0.4, 1.3), 0, 7), c.fill());
      c.globalAlpha = 1;
      const mx = W * 0.7,
        my = hz * 0.3,
        mr = Math.min(W, H) * 0.06;
      g = c.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 4);
      g.addColorStop(0, "rgba(255,246,220,.5)");
      g.addColorStop(1, "rgba(255,246,220,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, W, hz);
      c.fillStyle = "#fff6e0";
      c.beginPath();
      c.arc(mx, my, mr, 0, 7);
      c.fill();
      // mer
      g = c.createLinearGradient(0, hz, 0, sh);
      g.addColorStop(0, "#2c3478");
      g.addColorStop(1, "#4b5aa8");
      c.fillStyle = g;
      c.fillRect(0, hz, W, sh - hz + 10);
      // rivage enneigé
      g = c.createLinearGradient(0, sh, 0, H);
      g.addColorStop(0, "#cfd8f4");
      g.addColorStop(1, "#f2f5ff");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, sh + 6);
      for (let x = 0; x <= W; x += 10) c.lineTo(x, sh + Math.sin(x / 70) * 5);
      c.lineTo(W + 2, sh + Math.sin(W / 70) * 5);
      c.lineTo(W + 2, H);
      c.lineTo(0, H);
      c.fill();
      RBG = { cv, w: W, h: H, mx };
    }
    C.drawImage(RBG.cv, 0, 0, W, H);
    // reflet de lune et vaguelettes
    for (let i = 0; i < 12; i++) {
      const y = hz + ((i + 0.5) / 12) * (sh - hz),
        w2 = (6 + i * 4) * (0.8 + 0.2 * Math.sin(t * 1.3 + i));
      C.fillStyle = `rgba(255,246,220,${0.5 - i * 0.03})`;
      C.fillRect(RBG.mx - w2 / 2 + Math.sin(t * 0.8 + i) * 3, y, w2, 1.6);
    }
    C.strokeStyle = "rgba(200,215,255,.25)";
    C.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const y = hz + 8 + i * ((sh - hz) / 6);
      C.beginPath();
      for (let x = 0; x <= W + 12; x += 12) C.lineTo(x, y + Math.sin(x / 40 + t * 0.6 + i) * 2);
      C.stroke();
    }
    // aurore (finale et état Zen)
    if (L.finale || RS.zen > 0) {
      const k = L.finale ? 1 : Math.min(1, RS.zen / 2);
      for (let j = 0; j < 3; j++) {
        const g = C.createLinearGradient(0, hz * 0.1, 0, hz * 0.8);
        g.addColorStop(0, "rgba(120,255,190,0)");
        g.addColorStop(0.5, `rgba(${j === 1 ? "170,130,255" : "120,255,200"},${(0.2 - j * 0.04) * k})`);
        g.addColorStop(1, "rgba(120,255,190,0)");
        C.fillStyle = g;
        C.beginPath();
        C.moveTo(0, hz * 0.8);
        for (let x = 0; x <= W; x += 16) C.lineTo(x, hz * (0.3 + j * 0.1) + Math.sin(x * 0.006 + t * 0.3 + j * 1.7) * hz * 0.12);
        C.lineTo(W, hz * 0.8);
        C.fill();
      }
    }
    // neige douce
    if (!calm() && prefs().snow) {
      C.fillStyle = "rgba(255,255,255,.75)";
      C.beginPath();
      for (const f of FLK) {
        f.y += f.v * 0.016 * 0.6;
        f.y > 1.02 && ((f.y = -0.02), (f.x = Math.random()));
        const x = f.x * W + Math.sin(RS.t * 0.6 + f.d) * 8,
          y = f.y * H;
        C.moveTo(x + f.r, y);
        C.arc(x, y, f.r, 0, 7);
      }
      C.fill();
    }
    // bonshommes
    for (const e of [...RS.en].sort((a, b) => a.y - b.y)) {
      if (e.harmT > 0) {
        const k = 0.5 + 0.5 * Math.sin((1 - e.harmT / 5) * Math.PI * 2 * 0.8),
          g = C.createRadialGradient(e.x, e.y - e.r * 1.8, e.r * 0.4, e.x, e.y - e.r * 1.8, e.r * (2.2 + k * 1.4));
        g.addColorStop(0, "rgba(255,230,160,.4)");
        g.addColorStop(1, "rgba(255,230,160,0)");
        C.fillStyle = g;
        C.beginPath();
        C.arc(e.x, e.y - e.r * 1.8, e.r * (2.2 + k * 1.4), 0, 7);
        C.fill();
      }
      C.save();
      e.happy && (C.globalAlpha = Math.max(0, 1 - e.happy / 1.6));
      drawEnemy(e, { x: e.x, y: e.y, r: e.r });
      C.restore();
    }
    if (RS.giant) {
      C.save();
      C.globalAlpha = RS.giant.a;
      const g = C.createRadialGradient(RS.giant.x, RS.giant.y - RS.giant.r * 2, 4, RS.giant.x, RS.giant.y - RS.giant.r * 2, RS.giant.r * 4);
      g.addColorStop(0, "rgba(255,236,180,.45)");
      g.addColorStop(1, "rgba(255,236,180,0)");
      C.fillStyle = g;
      C.fillRect(0, 0, W, H);
      RS.giant.touched || drawEnemy(RS.giant, { x: RS.giant.x, y: RS.giant.y, r: RS.giant.r });
      C.restore();
    }
    // boules en vol
    for (const b of RS.balls) {
      const k = ease(Math.min(1, b.t / b.dur));
      b.x = b.x0 + (b.tx - b.x0) * k;
      b.y = b.y0 + (b.ty - b.y0) * k - Math.sin(k * Math.PI) * H * 0.15;
      ball(b.x, b.y, b.r * (1 - 0.35 * k));
    }
    for (const p of RS.parts) {
      C.globalAlpha = 1 - p.t / p.d;
      C.fillStyle = p.c;
      C.beginPath();
      C.arc(p.x, p.y, p.s, 0, 7);
      C.fill();
    }
    C.globalAlpha = 1;
    if (RS.star) {
      const k = RS.star.t / 1.6;
      C.strokeStyle = `rgba(255,240,190,${1 - k})`;
      C.lineWidth = 3;
      C.beginPath();
      C.moveTo(W * (0.1 + k * 0.7), H * (0.08 + k * 0.2));
      C.lineTo(W * (0.1 + k * 0.7) - 60, H * (0.08 + k * 0.2) - 20);
      C.stroke();
    }
    // jauge(s) de respiration
    const P = rCycle(),
      g = rGuide(),
      inhPh = RS.gt / P < rInh(),
      R0g = Math.min(W, H) * 0.12,
      gys = H * 0.84,
      sides = L.dur >= 1e8 ? [] : L.two ? [-1, 1] : [0];
    for (const sd of sides) {
      const gx = W / 2 + sd * W * 0.22,
        on = !L.two || sd === RS.side;
      C.globalAlpha = on ? 1 : 0.3;
      C.fillStyle = "rgba(20,26,80,.35)";
      C.beginPath();
      C.arc(gx, gys, R0g * 1.12, 0, 7);
      C.fill();
      // zone parfaite (80 %)
      C.strokeStyle = "rgba(255,220,130,.5)";
      C.lineWidth = R0g * 0.2;
      C.beginPath();
      C.arc(gx, gys, R0g * 0.83, 0, 7);
      C.stroke();
      if (!L.blind && on && RS.hold < 0 && RS.rel && RS.t - RS.rel < (RS.exDur || 0)) {
        C.strokeStyle = "rgba(255,210,235,.9)";
        C.lineWidth = 4;
        C.beginPath();
        C.arc(gx, gys, R0g * (0.15 + 0.85 * (1 - (RS.t - RS.rel) / RS.exDur)), 0, 7);
        C.stroke();
      }
      if (!L.blind && on && RS.hold >= 0) {
        C.strokeStyle = inhPh ? "rgba(190,230,255,.95)" : "rgba(255,210,235,.9)";
        C.lineWidth = 4;
        C.beginPath();
        C.arc(gx, gys, R0g * (0.15 + 0.85 * g), 0, 7);
        C.stroke();
      }
      if (on && RS.hold >= 0) {
        const f = RS.fill * (1 - RS.melt),
          br = R0g * (0.12 + 0.85 * f);
        ball(gx, gys, br);
        RS.fill >= 0.72 && RS.fill <= 0.95 && RS.melt < 0.15 && ((C.strokeStyle = "#ffe39a"), (C.lineWidth = 3), C.beginPath(), C.arc(gx, gys, br + 4, 0, 7), C.stroke());
        RS.melt > 0 && ((C.fillStyle = "rgba(180,210,255,.6)"), C.beginPath(), C.arc(gx, gys + br * 0.9, br * 0.35 * RS.melt + 2, 0, 7), C.fill());
      }
      C.globalAlpha = 1;
    }
    C.fillStyle = "#fff";
    C.textAlign = "center";
    C.font = `700 ${Math.round(Math.min(W, H) * 0.04)}px system-ui,sans-serif`;
    const zone = RS.hold >= 0 && RS.fill >= 0.72 && RS.fill <= 0.95 && RS.melt < 0.15,
      lab = RS.hold >= 0
        ? RS.melt > 0
          ? "Relâche… la boule fond"
          : zone
            ? "Relâche maintenant : expire"
            : "Inspire… garde le doigt posé"
        : RS.t - RS.rel < (RS.exDur || 2.5) && RS.rel
          ? "Expire doucement…"
          : L.blind
            ? "Appuie sur le bouton, respire au ressenti"
            : "Appuie sur le bouton pour inspirer";
    // consigne lisible : texte blanc sur une pastille sombre
    const pill = (txt2, y, col) => {
      const fs = Math.round(Math.min(W, H) * 0.045),
        tw = C.measureText(txt2).width + fs * 1.4;
      C.fillStyle = "rgba(16,20,70,.78)";
      C.beginPath();
      C.roundRect ? C.roundRect(W / 2 - tw / 2, y - fs * 1.1, tw, fs * 1.6, fs * 0.8) : C.rect(W / 2 - tw / 2, y - fs * 1.1, tw, fs * 1.6);
      C.fill();
      C.fillStyle = col;
      C.fillText(txt2, W / 2, y);
    };
    C.font = `800 ${Math.round(Math.min(W, H) * 0.045)}px system-ui,sans-serif`;
    L.dur < 1e8 && pill(lab, gys - R0g * 1.4, zone ? "#ffe39a" : RS.hold >= 0 ? "#bfe6ff" : "#ffffff");
    if (RS.zen > 0) pill("Zen ✦ points ×2", H * 0.17, "#ffe9a8");
    for (const tx of RS.txt) {
      C.globalAlpha = clamp(2.4 - tx.t, 0, 1);
      C.fillStyle = tx.c;
      C.strokeStyle = "rgba(16,20,70,.85)";
      C.lineWidth = 5;
      C.lineJoin = "round";
      C.strokeText(tx.s, tx.x, tx.y - tx.t * 25);
      C.fillText(tx.s, tx.x, tx.y - tx.t * 25);
    }
    C.globalAlpha = 1;
  };

  const rLoop = (ts) => {
    if (!RS || !CV || !CV.isConnected) return stop();
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016);
    last = ts;
    rUpdate(dt);
    RS && rDraw();
    RAF = rafSeul(rLoop);
  };

  // ---------- Lobby (scène vivante, comme Galacfish) ----------
  let MODE = "b";
  const IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>',
    boule: '<svg class="nbic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M8 10a4 4 0 0 1 3-3"/></svg>',
    top: '<svg class="nbic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V12M10 20V6M16 20v-9M22 20H2"/></svg>',
    coupe: '<svg class="nbic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/></svg>',
    lune: '<svg class="nbic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    epee: '<svg class="nbic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><path d="M8.5 9.5l7 5M15.5 9.5l-7 5"/></svg>',
    livre: '<svg class="nbic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/></svg>',
    regles: '<svg class="nbic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5V5.5M9 8h7M9 12h5"/></svg>',
    main: '<svg class="nbic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v7.5c0 4-2.5 7-6.5 7S5 17 5 14l-1-3a1.5 1.5 0 0 1 2.8-1L8 13"/></svg>',
  };
  // ordre de déblocage par défaut et niveau d'apparition (pour l'indice)
  const ALMQ = { N: 1, I: 2, G: 3, P: 6, B: 10, V: 13, J: 14, O: 15, T: 18 };
  const seen = () => {
    let l = st.get("nb:vu", null);
    if (!Array.isArray(l)) {
      const b = best();
      l = Object.keys(ALMQ).filter((k) => ALMQ[k] < b).sort((a, c) => ALMQ[a] - ALMQ[c]);
      st.set("nb:vu", l);
    }
    return l;
  };
  const ALMA = [
    ["N", "Mitaine", "Le bonhomme de base. Il frotte ses mitaines avant de lancer : guette ce geste !", "1 coup"],
    ["I", "Igloo", "Casque-seau et plastron de glace. Chaque coup fait tomber un bloc.", "2 à 3 coups"],
    ["G", "Patineur", "Il glisse sur la glace d’un bord à l’autre.", "1 coup, mais il bouge"],
    ["B", "Gros Père Bonhomme", "Le boss du niveau 10 : haut-de-forme, moustache et pipe à bulles. Il lance d’énormes boules, parfois deux d’affilée.", "Chaque coup lui fait perdre une boule"],
    ["V", "Ballon", "Il flotte dans le ciel accroché à son ballon. On ne le croise que de jour.", "1 coup · jour"],
    ["J", "Jongleur", "Il jongle avec trois boules et en lance deux à la suite, du même côté. Il sort au crépuscule.", "1 coup · soir"],
    ["O", "Ombre", "Un bonhomme de nuit qui apparaît et s’efface. Intouchable quand il est presque invisible.", "1 coup · nuit"],
    ["T", "Géant", "Deux fois plus grand, il lance d’énormes boules, un peu plus lentement. Dès le niveau 18.", "3 coups"],
    ["P", "Lanterne", "Il ne lance jamais rien. Laisse-le passer : il t’offre des bulles.", "Ne pas toucher"],
  ];
  const icoEnemy = (k, sil) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 120;
    const old = C;
    C = cv.getContext("2d");
    try {
      const e = { k, st: "idle", ph: 1, t: 0, hit: 0, blink: 1, look: 0.2, col: "#ff8a8a", col2: "#7fd3c8", pom: { x: 0, y: 0 }, trail: [], vx: 0, dk: 0, hp: k === "B" ? BOSSHP : 3, armor: ["torse"] };
      e.vis = 1;
      drawEnemy(e, { x: 60, y: k === "V" ? 118 : 112, r: k === "B" ? 17 : k === "V" ? 17 : 25 });
      if (sil) {
        C.globalCompositeOperation = "source-in";
        C.fillStyle = "#3a4290";
        C.fillRect(0, 0, 120, 120);
        C.globalCompositeOperation = "source-over";
      }
    } catch (er) {}
    C = old;
    return `<img src="${cv.toDataURL()}" alt="">`;
  };
  // Petites illustrations des règles, dessinées comme le jeu
  const ruleImg = (kind) => {
    const cv = document.createElement("canvas");
    cv.width = 320;
    cv.height = 150;
    const old = C,
      oW = W,
      oH = H;
    C = cv.getContext("2d");
    W = 320;
    H = 150;
    try {
      const g = C.createLinearGradient(0, 0, 0, 150);
      g.addColorStop(0, "#3b4a9a");
      g.addColorStop(0.5, "#a9b8e8");
      g.addColorStop(0.52, "#e6ecfb");
      g.addColorStop(1, "#f7f9ff");
      C.fillStyle = g;
      C.fillRect(0, 0, 320, 150);
      const sm = (x, y, r, extra) => drawEnemy(Object.assign({ k: "N", st: "idle", ph: 1, t: 0, hit: 0, blink: 1, look: 0, col: "#ff8a8a", col2: "#7fd3c8", pom: { x: 0, y: 0 }, trail: [], vx: 0, dk: 0, hp: 1, vis: 1 }, extra), { x, y, r });
      const wall = (x0, x1, top) => {
        for (let ry = top; ry < 150; ry += 16)
          for (let x = x0 - ((ry / 16) % 2) * 14; x < x1; x += 28) {
            C.fillStyle = "#fff";
            C.strokeStyle = "rgba(140,160,210,.6)";
            C.beginPath();
            C.roundRect ? C.roundRect(Math.max(x, x0), ry, Math.min(26, x1 - Math.max(x, x0)), 14, 4) : C.rect(x, ry, 26, 14);
            C.fill();
            C.stroke();
          }
      };
      const arrow = (x, y, dx, col = "#ffd86b") => {
        C.strokeStyle = col;
        C.fillStyle = col;
        C.lineWidth = 5;
        C.lineCap = "round";
        C.beginPath();
        C.moveTo(x, y);
        C.lineTo(x + dx, y);
        C.stroke();
        C.beginPath();
        C.moveTo(x + dx + Math.sign(dx) * 10, y);
        C.lineTo(x + dx - Math.sign(dx) * 2, y - 9);
        C.lineTo(x + dx - Math.sign(dx) * 2, y + 9);
        C.fill();
      };
      const mitt = (x, y, br) => {
        C.fillStyle = "#5bb8c8";
        C.beginPath();
        C.ellipse(x, y, 24, 19, 0, 0, 7);
        C.fill();
        br && ball(x, y - 16, br);
      };
      if (kind === "pencher") {
        sm(60, 100, 16);
        wall(170, 320, 40);
        mitt(120, 140, 9);
        arrow(160, 70, -60);
      } else if (kind === "viser") {
        sm(160, 105, 20);
        C.strokeStyle = "#ffd86b";
        C.lineWidth = 3;
        C.beginPath();
        C.arc(160, 70, 16, 0, 7);
        C.stroke();
        C.strokeStyle = "#ffe9a0";
        C.lineWidth = 5;
        C.beginPath();
        C.arc(160, 70, 24, -Math.PI / 2, Math.PI);
        C.stroke();
        mitt(250, 140, 14);
      } else if (kind === "lueur") {
        wall(0, 320, 70);
        const gg = C.createRadialGradient(80, 70, 4, 80, 70, 90);
        gg.addColorStop(0, "rgba(255,214,110,.85)");
        gg.addColorStop(1, "rgba(255,214,110,0)");
        C.fillStyle = gg;
        C.fillRect(0, 0, 320, 150);
        ball(110, 45, 22);
        arrow(200, 120, 50, "#7fe0b8");
        mitt(270, 140, 0);
      } else if (kind === "reserve") {
        wall(0, 320, 55);
        for (let i = 0; i < 5; i++) ball(90 + i * 34, 30, 12, i < 3 ? 1 : 0.3);
        mitt(160, 140, 12);
        C.fillStyle = "#2b2f6e";
        C.font = "700 15px system-ui,sans-serif";
        C.textAlign = "center";
        C.fillText("à l’abri : +1 boule", 160, 100);
      } else if (kind === "cache") {
        sm(95, 110, 18, { dk: 0.5 });
        C.fillStyle = "#fff";
        C.strokeStyle = "rgba(140,160,210,.6)";
        for (let i = 0; i < 4; i++) (C.beginPath(), C.roundRect ? C.roundRect(60 + i * 18, 82, 17, 28, 4) : C.rect(60 + i * 18, 82, 17, 28), C.fill(), C.stroke());
        sm(230, 110, 18, { st: "windup", t: 0.9 });
        arrow(150, 60, 40);
      } else if (kind === "rbouton") {
        C.fillStyle = "rgba(20,26,80,.35)";
        C.beginPath();
        C.arc(160, 92, 46, 0, 7);
        C.fill();
        C.strokeStyle = "rgba(255,220,130,.6)";
        C.lineWidth = 9;
        C.beginPath();
        C.arc(160, 92, 34, 0, 7);
        C.stroke();
        ball(160, 92, 8);
        C.strokeStyle = "rgba(255,255,255,.8)";
        C.lineWidth = 3;
        for (const q of [58, 70]) (C.beginPath(), C.arc(160, 92, q, 0, 7), C.stroke());
        mitt(205, 135, 0);
      } else if (kind === "rinspire") {
        [[60, 9], [160, 18], [262, 30]].forEach(([x, rr]) => ball(x, 92, rr));
        C.strokeStyle = "#ffe39a";
        C.lineWidth = 4;
        C.beginPath();
        C.arc(262, 92, 36, 0, 7);
        C.stroke();
        arrow(88, 125, 40);
        arrow(190, 125, 40);
      } else if (kind === "rexpire") {
        sm(260, 105, 19);
        ball(55, 118, 22);
        C.strokeStyle = "rgba(255,255,255,.85)";
        C.lineWidth = 3;
        C.setLineDash([2, 9]);
        C.beginPath();
        C.moveTo(82, 112);
        C.quadraticCurveTo(160, 20, 240, 66);
        C.stroke();
        C.setLineDash([]);
        ball(150, 44, 12);
        C.fillStyle = "#ffe39a";
        for (const [x, y] of [[236, 54], [284, 60], [262, 40]]) (C.beginPath(), C.arc(x, y, 4, 0, 7), C.fill());
      } else if (kind === "rfond") {
        ball(160, 88, 30);
        C.fillStyle = "rgba(180,210,255,.8)";
        for (const [x, y, rr] of [[150, 126, 5], [170, 132, 7], [186, 122, 4]]) (C.beginPath(), C.ellipse(x, y, rr, rr * 0.6, 0, 0, 7), C.fill());
        C.strokeStyle = "#ffd86b";
        C.lineWidth = 3;
        C.beginPath();
        C.arc(160, 88, 38, 0.2, 5.8);
        C.stroke();
      } else if (kind === "boss") {
        drawBoss({ k: "B", st: "idle", hp: 6, ph: 1, t: 0, hit: 0, blink: 1, look: 0, pom: { x: 0, y: 0 } }, { x: 160, y: 140, r: 22 });
      }
    } catch (er) {}
    C = old;
    W = oW;
    H = oH;
    return `<img class="nbri" src="${cv.toDataURL()}" alt="">`;
  };
  const panel = (h) => {
    const p = $$("#nblp");
    if (!p) return;
    p.innerHTML = `<button class="nblx" data-a="nbPx" aria-label="Fermer">✕</button>${h}`;
    p.hidden = false;
    p.classList.remove("out");
  };
  const closePanel = () => {
    const p = $$("#nblp");
    if (!p || p.hidden) return;
    p.classList.add("out");
    setTimeout(() => ((p.hidden = true), p.classList.remove("out")), 220);
  };

  function nbHub() {
    stop();
    typeof nbMu === "object" && ((nbMu.vies = 3), (nbMu.int = 0), (nbMu.repos = 0));
    cur = ID;
    nv("games");
    typeof nbMu === "object" && nbMu.chanson("calme");
    theme(ID);
    const nav = $$("#nav");
    nav && (nav.hidden = !0);
    const b = best(),
      sv = stars(),
      tot = Object.values(sv).reduce((a, v) => a + v, 0),
      R = MODE === "r",
      RK = false,
      CL = MODE === "c",
      cb = Math.max(1, st.get("nb:clv", 1)),
      LS = typeof UNL === "function" && UNL();
    const MAIN = CL ? `<button class="nbl-p nbl-big" data-a="nbCl" data-v="${cb}">${IC.play}Jouer le niveau ${cb}</button>` : R ? `<button class="nbl-p nbl-big" data-a="nbBr" data-v="${rBest()}">${IC.play}Séance ${rBest()}</button>` : `<button class="nbl-p nbl-big" data-a="nbGo" data-v="${b}">${IC.play}Jouer le niveau ${b}</button>`,
      SEC = R ? `${LS ? `<button class="nbl-b" data-a="nbRLv" aria-label="Choisir une séance"><b>Séance ${rBest()} ▾</b><small>choisir</small></button>` : ""}<button class="nbl-b" data-a="nbROpt" aria-label="Réglages de la respiration"><b>Réglages</b><small>${st.get("nb:r10", 0) ? "cycle 10 s" : "cycle 8 s"}${st.get("nb:rlong", 0) ? " · 8 min" : ""}</small></button>` : CL ? "" : LS ? `<button class="nbl-b" data-a="nbLv" aria-label="Choisir un niveau"><b>Niveau ${b} ▾</b><small><i>★</i> ${tot}</small></button>` : "";
    app.innerHTML = `<div class="nbl${R ? " rsp" : ""}"><canvas id="nbc" aria-label="Boule de neige"></canvas>
<div class="nblt">${bk("home")}<div class="nblw">${R ? "La baie au clair de lune" : CL ? "Mode classique" : DECOR[palOf(b)]}</div><div class="chip">🫧 ${FLX()}</div></div>
<div class="nblh"><b>Boule de neige</b></div>
<div class="nblm" role="tablist"><button role="tab" class="${R || CL ? "" : "on"}" aria-selected="${!R && !CL}" data-a="nbMode" data-v="b">${IC.epee}Bataille</button><button role="tab" class="${CL ? "on" : ""}" aria-selected="${CL}" data-a="nbMode" data-v="c">${IC.boule}Classique</button><button role="tab" class="${R ? "on" : ""}" aria-selected="${R}" data-a="nbMode" data-v="r">${IC.lune}Respiration</button></div>
<div class="nblc"><div class="nblg l"><button class="nbl-i" style="--c:#9ad4ff" data-a="nbAm" aria-label="Almanach">${IC.livre}<span>Almanach</span></button><button class="nbl-i" style="--c:#ff8ad8" data-a="nbRu" aria-label="Règles">${IC.regles}<span>Règles</span></button></div>${MAIN}<div class="nblg r">${SEC}${R ? "" : `<button class="nbl-i" style="--c:#ffd86b" data-a="nbRk" aria-label="Mode Rank">${IC.coupe}<span>Mode Rank</span></button><button class="nbl-i" style="--c:#ff9a6b" data-a="infBd" data-v="${ID}" aria-label="Classement du mode Rank">${IC.top}<span>Classement</span></button>`}</div></div>
<div class="nblp" id="nblp" hidden></div></div>`;
    CV = $$("#nbc");
    C = CV.getContext("2d");
    const root = $$(".nbl");
    root.addEventListener("pointerdown", (e) => {
      const p = $$("#nblp");
      p && !p.hidden && !e.target.closest(".nblp,button") && closePanel();
      if (S && S.demo && !RS && !e.target.closest(".nblp,button,.nblt")) {
        const rc = CV.getBoundingClientRect(),
          tx = e.clientX - rc.left,
          ty = e.clientY - rc.top;
        S.pb.push({ x0: W / 2, y0: H * 1.02, tx, ty, t: 0, dur: 0.34, full: 0, r0: Math.min(W, H) * 0.035, cx: S.camX, cy: S.camY, lock: enemyAt(tx, ty, 1.35) });
      }
    });
    size();
    S = null;
    RS = null;
    if (R) {
      S = { t: 0, L: { tel: 1.4 }, demo: 1, camX: 0, camY: 0, en: [], walls: [] };
      // Respiration : la vraie baie au clair de lune, sans murs ni fort
      RS = { L: Object.assign({}, rLv(rBest()), { dur: 1e9, finale: false, blind: false, two: false }), t: 0, gt: 0, ci: 0, hold: -1, fill: 0, melt: 0, rel: 0, en: [], balls: [], parts: [], txt: [], spawnT: 1, streak: 0, best: 0, harm: 0, score: 0, zen: 0, guided: 0, done: 0, side: 1, lastG: 0, perfects: 0, giant: null };
    } else {
      level(b, 0, CL ? 1 : 0);
      S.demo = 1;
      S.tod = todNow();
      S.pal = RK ? 4 : palOf(b);
      S.state = "demo";
      S.paciT = rnd(4, 8);
      S.spawnT = 0.2;
      S.L = Object.assign({}, S.L, { feint: 0, boss: 0, mix: S.L.mix.replace(/[VJO]/g, (c) => (c === SPEC[S.tod][0] ? c : "N")) + SPEC[S.tod][0] });
    }
    const rs = () => (S || RS) && size();
    addEventListener("resize", rs);
    ARR.push(() => removeEventListener("resize", rs));
    last = 0;
    RAF = rafSeul(R ? rLoop : loop);
    window.scrollTo(0, 0);
  }

  Object.assign(act, {
    nbGo: (v) => nbPlay(+v),
    nbQ: () => (stop(), nbHub()),
    nbPx: () => closePanel(),
    nbMode: (v) => ((MODE = v === "r" || v === "c" ? v : "b"), nbHub()),
    nbCl: (v) => nbPlay(+v, 0, 1),
    nbRk: () => nbPlay(1, 1),
    nbBr: (v) => nbBreath(+v),
    nbRLv: () => {
      if (!(typeof UNL === "function" && UNL())) return;
      const b = rBest(),
        N = Math.max(10, Math.ceil((b + 5) / 5) * 5);
      panel(
        `<h3>Choisir une séance</h3><div class="nblg">${[...Array(N).keys()].map((i) => `<button class="lv ${i + 1 < b ? "d" : i + 1 === b ? "nx" : "far"}" data-a="nbBr" data-v="${i + 1}" aria-label="Séance ${i + 1}">${(i + 1) % 10 === 0 ? "☾" : i + 1}</button>`).join("")}</div>`,
      );
    },
    nbROpt: () =>
      panel(
        `<h3>Réglages de la respiration</h3><p class="note">Le cycle normal dure 8 s (3,5 s d’inspiration, 4,5 s d’expiration). Le cycle lent dure 10 s (5 s / 5 s). Sans séance longue, une séance dure 2 min 30 au plus (3 min en cycle lent).</p><div class="nbob"><button class="nbbig" data-a="nbRT" data-v="r10">${st.get("nb:r10", 0) ? "✓ " : ""}Cycle lent de 10 s (5 s / 5 s)</button><button class="nbbig" data-a="nbRT" data-v="rlong">${st.get("nb:rlong", 0) ? "✓ " : ""}Séances longues de 8 min</button></div>`,
      ),
    nbRT: (v) => (st.set("nb:" + v, st.get("nb:" + v, 0) ? 0 : 1), act.nbROpt(), nbHub(), act.nbROpt()),
    nbSoon: () =>
      panel(
        `<h3>Respiration de neige</h3><p class="note">Le mode calme arrive bientôt : une jauge guide ta respiration, la boule grossit quand tu inspires et part quand tu expires. Les bonshommes marchent tout doucement, et aucun échec n’est possible.</p>`,
      ),
    nbLv: () => {
      if (!(typeof UNL === "function" && UNL())) return;
      const b = best(),
        sv = stars(),
        N = Math.max(10, Math.ceil((b + 5) / 5) * 5),
        grp = [];
      for (let g = 0; g < N; g += 5) {
        const pal = palOf(g + 1);
        grp.push(
          `<div class="nbwh"><span>${DECOR[pal]}</span><small>${g + 1} à ${g + 5}</small></div><div class="nblg">${[1, 2, 3, 4, 5]
            .map((d) => {
              const n = g + d,
                s2 = sv[n] || 0;
              return `<button class="lv ${s2 ? "d" : n === b ? "nx" : "far"}" data-a="nbGo" data-v="${n}" style="animation-delay:${(d - 1) * 0.03}s" aria-label="Niveau ${n}${s2 ? ", " + s2 + " étoile" + (s2 > 1 ? "s" : "") : ""}">${n % 10 === 0 ? "☃" : n}<em>${[1, 2, 3].map((k) => (k <= s2 ? "★" : "<u>★</u>")).join("")}</em></button>`;
            })
            .join("")}</div>`,
        );
      }
      panel(`<h3>Choisir un niveau</h3>${grp.join("")}<p class="note">Un boss tous les 10 niveaux. Les niveaux se suivent à l’infini.</p>`);
    },
    nbAm: () =>
      panel(
        (() => {
          const v = MODE === "r" ? ["N"] : seen(),
            vus = v.map((k) => ALMA.find((a) => a[0] === k)).filter(Boolean),
            caches = (MODE === "r" ? [] : ALMA.filter((a) => !v.includes(a[0]))).sort((a, b) => ALMQ[a[0]] - ALMQ[b[0]]);
          return `<h3>Les bonshommes${MODE === "r" ? "" : ` · ${vus.length}/${ALMA.length}`}</h3>${vus.map((a) => `<div class="nbam">${icoEnemy(a[0])}<div><b>${a[1]}</b><span>${a[2]}</span><small>${a[3]}</small></div></div>`).join("")}${caches.map((a) => `<div class="nbam nbamx">${icoEnemy(a[0], 1)}<div><b>???</b><span>Pas encore rencontré.</span><small>Apparaît vers le niveau ${ALMQ[a[0]]}</small></div></div>`).join("")}`;
        })(),
      ),
    nbRu: () =>
      panel(
        MODE === "c"
          ? `<h3>Les règles · Classique</h3>
<div class="nbrr">${ruleImg("viser")}<p class="note"><b>Vise</b> n’importe quel bonhomme du terrain : la boule part <b>là où tu vises</b>. Maintiens pour la charger (une boule pleine compte double), relâche pour lancer.</p></div>
<div class="nbrr">${ruleImg("reserve")}<p class="note">Pas de fort et <b>boules illimitées</b> : tu peux tirer sans t’arrêter, mais tu ne peux pas te cacher.</p></div>
<div class="nbrr">${ruleImg("lueur")}<p class="note">Une <b>lueur dorée</b> annonce une boule qui arrive vers toi. Touché, tu perds un cœur et tu es aveuglé un instant.</p></div>
<div class="nbrr">${ruleImg("boss")}<p class="note">Tous les 10 niveaux, le <b>Gros Père Bonhomme</b>. Le jour, le soir et la nuit amènent chacun leurs propres bonshommes. Élimine-les tous, vague après vague, pour réussir le niveau.</p></div>
<p class="note">Clavier : Espace charge et lance (la visée se cale sur le bonhomme le plus proche). Souris : vise et clique. Tactile : touche un bonhomme.</p>`
          : MODE === "r"
            ? `<h3>Les règles · Respiration</h3>
<p class="note">Un mode sans danger, sans vies ni défaite : on respire avec la neige.</p>
<div class="nbrr">${ruleImg("rbouton")}<p class="note"><b>Commence :</b> appuie sur le bouton rond en bas (ou Espace). L’inspiration ne démarre que quand tu appuies.</p></div>
<div class="nbrr">${ruleImg("rinspire")}<p class="note"><b>Inspire :</b> garde appuyé pendant que la boule grossit. Relâche quand elle atteint l’anneau doré.</p></div>
<div class="nbrr">${ruleImg("rexpire")}<p class="note"><b>Expire :</b> la boule part tout doucement vers un bonhomme, et l’apaise quand ton souffle se termine. Attends la fin avant de recommencer.</p></div>
<div class="nbrr">${ruleImg("rfond")}<p class="note">Ne retiens pas trop longtemps : la boule fond. Trop petite, elle ne compte pas.</p></div>
<p class="note">La séance se termine quand la jauge du haut est pleine. Les Réglages changent la durée du cycle (8 s ou 10 s) et celle de la séance.</p>`
            : `<h3>Les règles</h3>
<div class="nbrr">${ruleImg("pencher")}<p class="note"><b>Penche-toi</b> à gauche ou à droite pour sortir de ton fort. Tu ne vois et ne vises que les bonshommes <b>de ce côté</b>.</p></div>
<div class="nbrr">${ruleImg("viser")}<p class="note">La boule part <b>là où tu vises</b> : maintiens pour la charger (une boule pleine compte double), relâche pour lancer.</p></div>
<div class="nbrr">${ruleImg("lueur")}<p class="note">Une <b>lueur dorée</b> de ton côté : une boule arrive, rentre à l’abri ! Touché, tu es aveuglé par la neige un bon moment.</p></div>
<div class="nbrr">${ruleImg("reserve")}<p class="note">Tu as <b>5 boules</b>. Tu en refais seulement à l’abri, très vite, et aussi entre les vagues.</p></div>
<div class="nbrr">${ruleImg("cache")}<p class="note">Derrière leur petit mur, les bonshommes sont intouchables… sauf si leur <b>tête dépasse</b>. Attends qu’ils se décalent pour lancer.</p></div>
<div class="nbrr">${ruleImg("boss")}<p class="note">Tous les 10 niveaux, le <b>Gros Père Bonhomme</b>. Le jour, le soir et la nuit amènent chacun leurs propres bonshommes. En <b>mode Rank</b> (bouton coupe), les vagues ne s’arrêtent jamais. Le <b>mode Classique</b> retrouve la bataille d’origine : pas de petits murs, boules illimitées, tout le terrain visible.</p></div>
<p class="note">Clavier : ← → se pencher, Espace charger et lancer, ↓ plonger. Souris : vise et clique (on se penche avec les flèches). Tactile : touche un côté (ou ◀ ▶) pour sortir, puis touche les bonhommes. Pour rentrer : glisse vers le bas ou vers le centre, ou touche le mur.</p>`,
      ),
    nbBonus: () => {
      if (!S) return;
      const n = S.lv;
      window.__nbBonus = 1;
      nbPlay(n);
    },
  });
  window.nbHub = nbHub;
  window.nbPlay = nbPlay;
  window.NBDBG = () => S;
})();
