/* POISSONS AU LAVIS, lot 3, les petits bancs : néon (neon), cardinal, danio zébré (danio), rasbora arlequin (rasbora), rasbora galaxie (galaxie),
   poisson-hachette (hachette). Mode d'emploi : docs/poissons-lavis.md. Chacun a son âge (age) et sa façon de vivre (vivre).
   Le meneur et ses compagnons sont de vrais animaux séparés (BANC, scene-3d.js) ; un geste peut mener tout le banc (troupe, plus bas). */
{
  const { ANIMAL, AMES: { AMIE, FIER, VIF }, outils: { trait, plume, etoile, deg, rond, hasard, tache, flou, lisse, borne, suit, joue, ouie, PI } } = LAVIS;
  const son = (nom, q) => { window.SONEAU && SONEAU(nom, q); }, TAU = PI * 2, tourne = (x) => Math.atan2(Math.sin(x), Math.cos(x));
  const TX = {}, image = (K, nom, w, h, f) => TX[nom] || (TX[nom] = K.tex(w, h, f));
  const lieu = (o, x, y, z = 0) => o.point(x, y, z);

  /* ---------- NAGER : un corps simulé suit un but qui bouge. Il pousse, file et glisse, et il va toujours où pointe son nez (« nage naturelle comme
     le combattant au cerceau ») : jamais de points reliés à vitesse constante, jamais de côté. C = { p, v, th cap, tb } ---------- */
  const nager = (C, but, dt, q = {}) => {
    const { max = 1, pousse = 3, cap = null, arr = 0.5, tour = 5, vb = null } = q, dx = but.x - C.p.x, dy = but.y - C.p.y, dz = but.z - C.p.z, d = Math.hypot(dx, dy, dz);
    /* l'allure voulue baisse en arrivant ; coups de queue : il avance par poussées */
    C.tb += dt * (4 + 5 * C.v.length());
    const sp = Math.min(max, max * (d / arr)) * (1 + 0.12 * Math.sin(C.tb)), k = d > 1e-4 ? sp / d : 0, W = { x: dx * k + (vb ? vb.x : 0), y: dy * k + (vb ? vb.y : 0), z: dz * k + (vb ? vb.z : 0) };
    /* il doit d'abord tourner : tant que son nez n'est pas dans le bon sens, il pousse peu */
    const h = Math.hypot(W.x, W.z), al = h > 0.04 ? tourne(Math.atan2(-W.z, W.x) - C.th) : 0, droit = 0.3 + 0.7 * Math.max(0, Math.cos(al));
    const e = 1 - Math.exp(-dt * pousse); C.v.x += (W.x * droit - C.v.x) * e; C.v.y += (W.y - C.v.y) * e; C.v.z += (W.z * droit - C.v.z) * e;
    C.p.x += C.v.x * dt; C.p.y += C.v.y * dt; C.p.z += C.v.z * dt;
    /* cap : la direction voulue quand il avance, la pose demandée quand il est arrivé */
    const pose = cap !== null && (h < 0.16 || d < 0.14), th = pose ? cap : h > 0.04 ? Math.atan2(-W.z, W.x) : C.th, er = tourne(th - C.th);
    C.w = (C.w || 0) + (borne(er * 5, -tour, tour) - (C.w || 0)) * (1 - Math.exp(-dt * 9)); C.th += C.w * dt; C.loin = d;
    return C;
  };
  /* un poisson mené : sa place, son cap et son allure viennent du nageur C */
  const mener = (f, C) => (f.mene = (s, dt) => { s.pos.copy(C.p); s.vel.copy(C.v); s.pause = 0; const y0 = s.yaw; s.yaw = C.th; s.yr = tourne(s.yaw - y0) / Math.max(dt, 1e-3); s.bank = (s.bank || 0) + (borne(-s.yr * 0.16, -0.34, 0.34) - (s.bank || 0)) * Math.min(1, dt * 4); s.pitch = (s.pitch || 0) + (Math.atan2(s.vel.y, Math.max(Math.hypot(s.vel.x, s.vel.z), 0.25)) * 0.7 - (s.pitch || 0)) * Math.min(1, dt * 4); return 0; });
  /* TROUPE : le meneur et son banc, menés ensemble par un geste. Dans la fiche et la galerie, les compagnons qui manquent sont créés puis rangés.
     T.L = [{ f, C, a(a, dt) expression }] ; T.va(i, but, dt, q) le fait nager vers un but ; tout est rendu à la nage de tous les jours à la fin, sans saut. */
  const troupe = (o, n, large = 3) => {
    const { f, K } = o, fiche = f.fiche, B = (f.banc || []).slice(0, n), neufs = [];
    if (fiche) for (let i = B.length; i < n; i++) { const s = AQ3.figurant(f.cid || o.id); s.sc *= 0.88; s.g.scale.setScalar(s.sc); s.pos.set(-0.5 - 0.3 * i, 0.3 * (i % 2 ? 1 : -1), -0.3 * (i % 3)); s.nf = 1; f.g.parent.add(s.g); neufs.push(s); B.push(s); }
    const L = [f, ...B].map((s, i) => { const C = { p: s.pos.clone(), v: s.vel.clone(), th: s.yaw, tb: 6 * Math.random() }; if (i && !neufs.includes(s) && fiche) C.p.copy(s.g.position); return { f: s, C, mine: null, reg: null, neon: null, x: null }; });
    L.forEach((q, i) => {
      mener(q.f, q.C);
      if (i) q.f.jeu = (a, dt) => { if (q.mine) a.mine = q.mine; if (q.reg) a.reg = q.reg; if (q.neon) a.neon = q.neon; if (q.paup) a.paup = q.paup; if (q.x) q.x(a, dt); };
    });
    f.large = fiche ? large * (f.sc || 1) : 0;
    o.fini(() => { L.forEach(({ f: s, C }) => { s.mene = null; s.jeu = null; if (!fiche) s.vel.copy(C.v); s.ty = s.yaw; }); f.large = 0; neufs.forEach((s) => {
        /* les amis venus pour le geste repartent vers le fond, au lieu de disparaître d'un coup */
        const t0 = performance.now(), e0 = s.g.scale.x, z0 = s.g.position.z, c = Math.cos(s.yaw); let av = t0;
        const pas = (t) => { const q = Math.min(1, Math.max(0, (t - t0) / 800)), dt = Math.min(0.05, Math.max(0, (t - av) / 1000)); av = t; s.g.scale.setScalar(e0 * (1 - q * q) + 1e-3); s.g.position.z = z0 - 1.6 * q; s.g.position.x += c * 0.9 * dt; if (q < 1 && s.g.parent) requestAnimationFrame(pas); else s.g.parent && s.g.parent.remove(s.g), s.dispose && s.dispose(); };
        requestAnimationFrame(pas);
      }); if (!fiche) K.pickT(f); });
    const T = { L, n: L.length, fiche, neufs, va: (i, but, dt, q) => nager(L[i].C, but, dt, q), maj: (dt) => neufs.forEach((s) => { try { s.update(dt); } catch (x) {} }) };
    return T;
  };
  /* SALLE : pendant un geste que le meneur fait seul, ses amis s'écartent et le regardent. places = [[x, y, z]…] en tailles de poisson autour du centre.
     Rend une fonction (dt, centre, mine) à appeler à chaque image ; dans la fiche, il est seul : rien à faire. */
  const salle = (o, places) => {
    const { f } = o, s = f.sc || 1; if (f.fiche) return () => {};
    const L = (f.banc || []).slice(0, places.length).map((q) => ({ f: q, C: { p: q.pos.clone(), v: q.vel.clone(), th: q.yaw, tb: 6 * Math.random() }, mine: "curieux" }));
    L.forEach((q) => mener(q.f, q.C)); L.forEach((q) => (q.f.jeu = (a) => { a.mine = q.mine; a.reg = [0.75, 0.05]; }));
    o.fini(() => L.forEach(({ f: q, C }) => { q.mene = q.jeu = null; q.vel.copy(C.v); q.ty = q.yaw; }));
    return (dt, c, mine = "curieux") => L.forEach((q, i) => { const [x, y, z] = places[i], b = V(c.x + x * s, Math.max(o.K.plancher(f, 0) + 0.3 * s, c.y + y * s), c.z + z); q.mine = mine; nager(q.C, b, dt, { max: 1.5 * s, cap: DROIT(c.x - b.x || o.sens), arr: 0.5 }); });
  };
  /* le plan où joue un banc : milieu x, hauteur y, profondeur z, demi-largeur utile l, tout dans le monde ; ex = taille du meneur */
  const scene = (o, h = 1) => {
    const { f, K } = o, B = K.B, s = f.sc || 1;
    if (f.fiche) return { x: 0, y: 0, z: 0, l: 1.6 * s, s, fiche: 1 };
    const m0 = AQ3.monde(innerWidth / 2, innerHeight / 2, 0), m1 = AQ3.monde(innerWidth, innerHeight / 2, 0), l = m1 ? m1.x - m0.x - 0.25 : B.x, bas = K.plancher(f, 0) + 0.1;
    return { x: borne(f.pos.x, m0.x - Math.max(0, l - 1.5), m0.x + Math.max(0, l - 1.5)), cx: m0.x, y: borne(f.pos.y, bas + h * 0.5, Math.max(bas + h * 0.5, B.y1 - h * 0.5)), z: borne(f.pos.z, -0.5, 0.5), l, s };
  };

  /* ---------- petites images des gestes, peintes une fois, au premier besoin ---------- */
  const rondT = (K, nom, L, n = 64) => image(K, nom, n, n, (g) => { g.fillStyle = rond(g, n / 2, n / 2, 1, n / 2 - 1, L); g.fillRect(0, 0, n, n); });
  const PERLE = (K) => rondT(K, "perle", [[0, "rgba(255,255,246,1)"], [0.3, "rgba(255,206,214,1)"], [0.5, "rgba(250,84,112,.85)"], [1, "rgba(246,60,100,0)"]]);
  const BLEU = (K) => rondT(K, "bleu", [[0, "rgba(255,255,255,1)"], [0.34, "rgba(150,226,255,1)"], [0.55, "rgba(40,150,255,.8)"], [1, "rgba(30,120,255,0)"]]);
  const NUIT = (K) => rondT(K, "nuit", [[0, "rgba(14,20,62,.86)"], [0.5, "rgba(18,26,74,.66)"], [0.78, "rgba(24,36,92,.26)"], [1, "rgba(30,44,110,0)"]], 256);
  /* signes de morse : point, trait, lettre ; un halo sombre les fait ressortir devant les fonds clairs */
  const SIGNE = (K, c) => image(K, "signe" + c, 128, 128, (g) => {
    const f = (l, k, a) => { g.globalAlpha = a; g.strokeStyle = g.fillStyle = k; g.lineCap = "round"; g.lineJoin = "round"; if (c === ".") { g.beginPath(); g.arc(64, 64, 15 + l, 0, 7); g.fill(); } else if (c === "-") { g.lineWidth = 26 + 2 * l; g.beginPath(); g.moveTo(34, 64); g.lineTo(94, 64); g.stroke(); } else { g.font = "800 104px Nunito, 'Trebuchet MS', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; if (l) (g.lineWidth = 2 * l), g.strokeText(c, 64, 68); g.fillText(c, 64, 68); } g.globalAlpha = 1; };
    f(15, "#0f4fc0", 0.16); f(9, "#1766d6", 0.4); f(4.5, "#1f86f0", 1); f(0, "#eafcff", 1);
  });
  const QUOI = (K) => image(K, "quoi", 128, 128, (g) => { g.fillStyle = "rgba(255,252,242,.96)"; g.beginPath(); g.arc(64, 54, 46, 0, 7); g.fill(); g.beginPath(); g.arc(34, 106, 9, 0, 7); g.fill(); g.strokeStyle = "#efb047"; g.lineWidth = 3; g.beginPath(); g.arc(64, 54, 46, 0, 7); g.stroke(); trait(g, "M50 44C50 30 78 28 78 44C78 55 64 54 64 66", "#e0653a", 9); g.fillStyle = "#e0653a"; g.beginPath(); g.arc(64, 82, 6, 0, 7); g.fill(); });
  /* boussole : un cadran d'or et de nacre, rose des vents ; nord = vers la droite du dessin */
  const ROSE = (K) => image(K, "rose", 512, 512, (g) => {
    const C = (r, f) => { g.beginPath(); g.arc(256, 256, r, 0, 7); g.fillStyle = f; g.fill(); }; C(250, "#8a5526"); C(246, deg(g, [60, 40, 450, 470], [[0, "#ffe7a4"], [0.5, "#e9a944"], [1, "#a9662a"]])); C(222, "#8a5526"); C(218, rond(g, 230, 220, 20, 220, [[0, "#fffdf4"], [0.7, "#f6ecd4"], [1, "#e3cfa6"]]));
    for (let i = 0; i < 72; i++) { const w = (i * PI) / 36, r = i % 6 ? 204 : 194; trait(g, `M${256 + 212 * Math.cos(w)} ${256 + 212 * Math.sin(w)}L${256 + r * Math.cos(w)} ${256 + r * Math.sin(w)}`, "#9a6a34", i % 6 ? 2 : 4, 0.8); }
    for (let i = 0; i < 8; i++) { const q = (i * PI) / 4 + (i < 4 ? PI / 4 - i * PI / 4 + (i * PI) / 2 : 0), w = i < 4 ? PI / 4 + (i * PI) / 2 : ((i - 4) * PI) / 2, R = i < 4 ? 92 : 138, l = i < 4 ? 15 : 24; [-1, 1].forEach((d) => { g.fillStyle = d > 0 ? (i === 4 ? "#c8323a" : "#2c5a86") : i === 4 ? "#f4716a" : "#7fb2d8"; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + l * Math.cos(w + d * PI / 4) * 1.3, 256 + l * Math.sin(w + d * PI / 4) * 1.3); g.lineTo(256 + R * Math.cos(w), 256 + R * Math.sin(w)); g.fill(); }); }
  });
  /* ligne d'arrivée : un ruban à damier entre deux bambous */
/* la course : montant de bambou, damier de la porte, et les deux numéros (passé = vert, coché) */
  const BAMBOU = (K) => image(K, "bambou", 64, 512, (g) => { g.fillStyle = deg(g, [14, 0, 50, 0], [[0, "#c9a94e"], [0.35, "#fdefb0"], [0.7, "#e6c766"], [1, "#9a7830"]]); g.fillRect(16, 30, 32, 462); [110, 200, 290, 380].forEach((y) => trait(g, `M14 ${y}H50`, "#8a6a2a", 5, 0.75)); g.fillStyle = deg(g, [10, 0, 54, 0], [[0, "#ffe08a"], [1, "#d99a2e"]]); g.beginPath(); g.arc(32, 26, 22, 0, 7); g.fill(); g.fillStyle = deg(g, [0, 0, 64, 0], [[0, "#b9ac98"], [0.4, "#efe6d6"], [1, "#8f836f"]]); g.beginPath(); g.ellipse(32, 494, 31, 16, 0, 0, 7); g.fill(); });
  const DAMIER = (K) => image(K, "damier", 512, 160, (g) => { g.fillStyle = "#fffaf0"; g.fillRect(4, 4, 504, 152); for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) (g.fillStyle = "#2b3270"), g.fillRect(4 + i * 36, 4 + j * 38, 36, 38); trait(g, "M6 6H506V154H6Z", "#e9a944", 9); });
  const NUMERO = (K, n, ok) => image(K, "num" + n + ok, 192, 192, (g) => { const c = ok ? "#3fa94a" : "#ee5f3c"; g.fillStyle = "rgba(30,40,80,.25)"; g.beginPath(); g.arc(96, 101, 84, 0, 7); g.fill(); g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(96, 96, 84, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 15; g.beginPath(); g.arc(96, 96, 74, 0, 7); g.stroke(); if (ok) trait(g, "M60 98L86 124L134 70", c, 21); else { g.fillStyle = "#2b3270"; g.font = "900 112px Nunito, 'Trebuchet MS', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, 96, 103); } });
  const RUBANC = (K) => image(K, "rubanc", 128, 32, (g) => { g.fillStyle = deg(g, [0, 2, 0, 30], [[0, "#ff8a72"], [0.5, "#f0503e"], [1, "#b52f3a"]]); g.fillRect(0, 2, 128, 28); trait(g, "M0 5H128", "#ffd0b8", 3, 0.8); });
  /* la petite auto-coquillage qui passe sur le passage piéton, vue de devant */
  const AUTO = (K) => image(K, "auto", 256, 256, (g) => {
    g.fillStyle = rond(g, 128, 238, 4, 96, [[0, "rgba(60,80,110,.3)"], [1, "rgba(60,80,110,0)"]]); g.fillRect(20, 214, 216, 40);
    const c = new Path2D("M52 168C40 96 74 34 128 34C182 34 216 96 204 168Z"); g.fillStyle = deg(g, [0, 34, 0, 168], [[0, "#fff0b0"], [0.5, "#ffcb4a"], [1, "#f09a34"]]); g.fill(c); g.save(); g.clip(c); [-64, -32, 0, 32, 64].forEach((x) => trait(g, `M${128 + x * 1.15} 172Q${128 + x * 0.7} 92 128 30`, "#d97a26", 5, 0.5)); g.restore(); trait(g, c, "#b9652a", 5);
    const v = new Path2D("M84 118Q88 72 128 70Q168 72 172 118Z"); g.fillStyle = deg(g, [0, 70, 0, 118], [[0, "#dff6ff"], [1, "#8ccbe6"]]); g.fill(v); trait(g, v, "#fff8e0", 6); trait(g, "M102 108Q106 88 118 82", "#fff", 7, 0.8);
    g.fillStyle = "#4a3550"; [[62, 196], [164, 196]].forEach(([x, y]) => { g.beginPath(); g.roundRect(x, y - 8, 30, 46, 10); g.fill(); }); const b = new Path2D("M40 156Q128 142 216 156Q224 200 200 208L56 208Q32 200 40 156Z"); g.fillStyle = deg(g, [0, 150, 0, 208], [[0, "#ff9a5e"], [1, "#e0583e"]]); g.fill(b); trait(g, b, "#9a3a34", 5);
    [70, 186].forEach((x) => { g.fillStyle = rond(g, x, 178, 2, 22, [[0, "#ffffff"], [0.5, "#fff6c0"], [1, "#f7c04a"]]); g.beginPath(); g.arc(x, 178, 19, 0, 7); g.fill(); trait(g, `M${x - 19} 178a19 19 0 1 0 38 0a19 19 0 1 0 -38 0`, "#9a3a34", 4); }); trait(g, "M104 182Q128 200 152 182", "#7a2a30", 6);
  });
  const LUNE = (K) => image(K, "lune", 128, 128, (g) => { g.fillStyle = rond(g, 64, 64, 10, 62, [[0, "rgba(255,240,180,.75)"], [0.5, "rgba(255,224,140,.3)"], [1, "rgba(255,214,120,0)"]]); g.fillRect(0, 0, 128, 128); const q = new Path2D("M74 26A39 39 0 1 0 98 82A32 32 0 0 1 74 26Z"); g.fillStyle = deg(g, [30, 30, 90, 100], [[0, "#fffbe2"], [0.6, "#ffe38a"], [1, "#eeb04a"]]); g.fill(q); trait(g, q, "#c98430", 2.6, 0.75); g.strokeStyle = "#8a5426"; g.lineCap = "round"; g.lineWidth = 3; g.beginPath(); g.arc(54, 62, 5, 0.2, PI - 0.2); g.stroke(); g.beginPath(); g.arc(58, 76, 6, 0.3, PI - 0.5); g.stroke(); g.fillStyle = "rgba(255,120,110,.45)"; g.beginPath(); g.arc(47, 73, 5, 0, 7); g.fill(); });
  /* reflet de lumière : une tache vive aux bords dentelés, comme le soleil sur une montre */
  const REFLET = (K) => image(K, "reflet", 128, 128, (g) => { g.fillStyle = rond(g, 64, 64, 4, 62, [[0, "rgba(255,255,240,.95)"], [0.35, "rgba(255,246,190,.6)"], [1, "rgba(255,236,150,0)"]]); g.fillRect(0, 0, 128, 128); g.fillStyle = "#fffef2"; g.beginPath(); for (let i = 0; i <= 40; i++) { const w = (i / 40) * TAU, r = 27 + 4.5 * Math.sin(w * 5) + 3 * Math.sin(w * 3 + 1); g.lineTo(64 + r * Math.cos(w), 64 + 0.86 * r * Math.sin(w)); } g.fill(); trait(g, "M64 8V26M64 102V120M8 64H26M102 64H120", "#fff6c8", 5, 0.9); });
  const RAYON = (K) => image(K, "rayon", 128, 256, (g) => { g.fillStyle = deg(g, [20, 0, 108, 0], [[0, "rgba(255,252,226,0)"], [0.5, "rgba(255,252,226,.85)"], [1, "rgba(255,252,226,0)"]]); g.fillRect(0, 0, 128, 256); g.globalCompositeOperation = "destination-in"; g.fillStyle = deg(g, [0, 0, 0, 256], [[0, "rgba(0,0,0,0)"], [0.25, "#000"], [0.7, "rgba(0,0,0,.7)"], [1, "rgba(0,0,0,0)"]]); g.fillRect(0, 0, 128, 256); });
  const tenir = (q, p, s, o = 1) => { q.t = Math.max(q.t, 1); q.sp.position.copy(p); q.s = Math.max(0.001, s); q.o = o; };
  /* places du banc derrière et autour du meneur, en longueurs d'animal */
  const SUITE = [[-0.95, 0.34, 0.3], [-0.9, -0.36, -0.34], [-1.85, 0.08, 0.05], [-1.95, 0.52, -0.4], [-1.9, -0.5, 0.36]];
  const suivent = (T, dt, s, max, de = 1, q = {}) => { const C = T.L[0].C, c = Math.cos(C.th), n = Math.sin(C.th); for (let i = de; i < T.n; i++) { const [x, y, z] = SUITE[(i - 1) % 5], e = s * 1.02; T.va(i, { x: C.p.x + e * (x * c + z * n), y: C.p.y + e * y, z: C.p.z + e * (-x * n + z * c) }, dt, { max, pousse: 2.6, arr: 0.5, vb: C.v, ...q }); } };
  const V = (x, y, z) => ({ x, y, z });
  const DROIT = (d) => (d > 0 ? -0.3 : PI + 0.3);

  const GESTES = {
    neon: [
      /* le morse : plop, toutes les bandes s'éteignent. Dans le noir, il fait clignoter la sienne : point, trait… les lettres s'écrivent au-dessus de lui (AMI) ;
         ses amis répondent tous ensemble, et la lumière revient */
      { duree: 13, fais(a, G, o) {
        const { K, f, dt, lisse, entre } = o, s = f.sc || 1, d = o.sens, v = o.vu;
        if (!v.T) { v.T = troupe(o, 4, 3.3); v.P = scene(o, 1.2); o.degager(2.6, 1.6, 2.6); const MO = typeof Langue !== "undefined" && Langue.code === "en" ? [["H", "...."], ["I", ".."]] : [["A", ".-"], ["M", "--"], ["I", ".."]]; let t = 3; v.M = []; v.F = []; MO.forEach(([l, c], i) => { [...c].forEach((q, j) => { const e = q === "." ? 0.17 : 0.5; v.M.push([t, e, q, i, j, c.length]); t += e + 0.2; }); v.F.push([t + 0.05, l, i, MO.length]); t += 0.5; }); v.fin = t + 0.1; v.S = []; v.L = []; }
        const T = v.T, P = v.P, L = T.L, tF = v.fin, rev = tF + 1.5, on = v.M.some(([t, e]) => G > t && G < t + e);
        T.va(0, V(P.x, P.y, P.z + 0.25), dt, { max: 0.9 * s * 1.6, cap: DROIT(d), arr: 0.4 });
        [[-1.2, 0.2, -0.3], [-0.95, -0.55, 0.1], [1.25, 0.14, -0.4], [1.05, -0.58, -0.05]].forEach(([x, y, z], i) => i + 1 < T.n && T.va(i + 1, V(P.x + d * x * s * 1.12, P.y + y * s * 1.15, P.z + z * 0.6), dt, { max: 1.5 * s, cap: DROIT(d), arr: 0.5 }));
        /* lumières */
        const noir = (t) => G > t && G < rev, OFF = (k) => [0, 1, 0, 0.55, 14];
        a.neon = G < 1.5 ? null : noir(1.5) ? (on ? [1.25, 0, 1.1, 0.1, 40] : OFF()) : [0.16 + 0.9 * entre(rev, rev + 0.3, rev + 1, rev + 2, G), 0, 1.1, 0, 9];
        L.forEach((q, i) => { if (!i) return; const ec = entre(tF + 0.15, tF + 0.2, tF + 0.4, tF + 0.45, G) + entre(tF + 0.65, tF + 0.7, tF + 1.05, tF + 1.1, G); q.neon = G < 1.62 + 0.13 * i ? null : G < rev + 0.08 * i ? (ec > 0.5 ? [1.25, 0, 1.1, 0.1, 40] : OFF()) : [0.16 + 0.9 * entre(rev, rev + 0.3, rev + 1, rev + 2, G), 0, 1.1, 0, 9]; q.mine = G < 1.7 ? "curieux" : G < 2.9 ? "surpris" : G < tF ? "curieux" : "rieur"; q.reg = G > 2.9 && G < tF ? [i > 2 ? -0.7 : 0.7, 0.2] : [0.1, 0.05]; });
        if (o.fois("plop", G, 1.5)) son("perle", { n: 5 }), son("perle", { v: 0.8, n: 3, dans: 0.16 }); if (o.fois("nuit", G, 1.5)) v.n = o.objet(NUIT(K), f.g.position.clone(), 0.01, 40);
        if (v.n) { const n = lisse(1.5, 2.1, G) * (1 - lisse(rev, rev + 0.5, G)); v.n.sp.renderOrder = -15; tenir(v.n, new K.V3(P.x, P.y + 0.12 * s, P.z - 0.35), 5.2 * s, 0.9 * n); }
        /* point, trait : chaque signe naît quand la bande s'allume ; la lettre finie prend sa place */
        const X = (i, n) => P.x + (i - (n - 1) / 2) * 0.72 * s, Yh = P.y + 0.84 * s, n0 = v.F.length;
        v.M.forEach(([t, e, c, i, j, n], k) => { if (o.fois("m" + k, G, t)) (v.S[k] = o.objet(SIGNE(K, c), lieu(o, 0, 0.7), 0.01, 40)), son(c === "." ? "perle" : "tiret", { n: c === "." ? 6 : 4 }); const q = v.S[k]; if (!q) return; const fe = v.F[i][0], z = 1 - lisse(fe, fe + 0.15, G); q.sp.renderOrder = 6; tenir(q, new K.V3(X(i, n0) + (j - (n - 1) / 2) * 0.24 * s, Yh, P.z + 0.3), 0.42 * s * lisse(t - 0.02, t + 0.1, G) * z, z); });
        v.F.forEach(([t, l, i, n]) => { if (o.fois("l" + i, G, t)) v.L[i] = o.objet(SIGNE(K, l), lieu(o, 0, 0.7), 0.01, 40); const q = v.L[i]; if (!q) return; const z = 1 - lisse(rev + 1.6, rev + 2, G), b = 1 + 0.18 * entre(tF + 0.1, tF + 0.25, tF + 0.35, tF + 0.6, G); q.sp.renderOrder = 6; tenir(q, new K.V3(X(i, n), Yh + 0.03 * s * Math.sin(G * 3 + i), P.z + 0.3), 0.74 * s * lisse(t, t + 0.25, G) * b * z, z); });
        if (o.fois("r1", G, tF + 0.17) || o.fois("r2", G, tF + 0.67)) son("perle", { v: 0.8, n: 8 });
        if (o.fois("jour", G, rev)) { son("sourire"); L.forEach((q, i) => i && setTimeout(() => q.f.g.parent && K.emote(q.f, "star"), 70 * i)); } if (o.fois("coeur", G, rev + 0.4)) K.emote(f, "heart");
        a.mine = G < 1.5 ? "content" : G < 2.6 ? "surpris" : G < tF ? "content" : G < rev ? "curieux" : "rieur"; a.reg = G > 2.6 && G < tF ? [0.2, 0.75] : G < rev ? [-0.7, 0.1] : [0.1, 0.05];
        T.maj(dt); if (G > rev + 2.6) v.stop = 1;
      } },
      /* le retardataire : tout le banc part d'un côté… sauf un, parti de l'autre, tout content. Il s'arrête, plus personne ! Demi-tour, il file, freine trop tard, et pousse toute la file */
      { duree: 17, fais(a, G, o) {
        const { K, f, dt, lisse, entre } = o, s = f.sc || 1, v = o.vu, d = o.sens;
        if (!v.T) { v.T = troupe(o, 4, 7.6); v.P = scene(o, 1); if (v.P.fiche) v.P.l = 3.4 * s; v.P.x = v.P.cx || 0; v.k = T0(v.T); o.degager(5, 1.4, 5); v.choc = 0; v.po = [0, 0, 0, 0, 0]; }
        const T = v.T, P = v.P, L = T.L, n = T.n - 1, R = L[n], l = P.l - 0.55 * s, file = [0, 1, 2, 3].slice(0, n);
        /* la file, l'un derrière l'autre */
        const part = lisse(1.6, 2.2, G), xm = P.x + d * (l * part - 0.1), ret = v.choc && G > v.choc + 2.2;
        file.forEach((i) => { const po = (v.po[i] = v.po[i] * Math.exp(-dt * 2.4)); T.va(i, ret ? V(P.x - d * (0.5 - 0.62 * i * -1) * s * 0 + d * (0.9 - 0.95 * i) * s, P.y + 0.16 * s * Math.sin(i * 2), P.z) : V(xm - d * 1.28 * s * i + d * po, P.y + 0.1 * s * Math.sin(G * 2 - i * 0.8), P.z + 0.05 * (i % 2)), dt, { max: 1.45 * s, pousse: 2.4, cap: DROIT(d), arr: 0.5, tour: 4 }); });
        /* lui */
        const av = 5.6, perdu = G > 4.7 && G < 6.3;
        if (G < av) T.va(n, G < 1.9 ? V(P.x - d * 1.3 * s * n * 0.9, P.y - 0.3 * s, P.z + 0.15) : V(P.x - d * l, P.y - 0.34 * s + 0.1 * s * Math.sin(G * 3), P.z + 0.25), dt, { max: 1.3 * s, pousse: 2.2, cap: DROIT(-d), arr: 0.5, tour: 4 });
        else if (!v.choc) { const q = L[file[file.length - 1]].C.p; T.va(n, V(q.x + d * 0.4 * s, q.y, q.z + 0.02), dt, { max: 5.2 * s, pousse: 3.2, arr: 0.3, tour: 7 }); R.f.wig = 1; if (G > av + 0.3 && o.rythme("b", 0.07)) o.bulle(R.f.g.localToWorld(new K.V3(-0.6, 0.05 * (Math.random() - 0.5), 0)), 0.05 + 0.04 * Math.random(), 1, 0.3);
          if (Math.abs(q.x - R.C.p.x) < 1.16 * s) { v.choc = G; file.forEach((i) => setTimeout(() => (v.po[i] = 0.55 * s * (1 - 0.16 * (file.length - 1 - i))), 75 * (file.length - 1 - i))); R.C.v.x *= -0.35; son("bulles", { h: 0.8 }); K.burst(R.f.g.localToWorld(new K.V3(0.65, 0, 0)), 6); } }
        else T.va(n, ret ? V(P.x + d * (0.9 - 0.95 * n) * s, P.y, P.z) : V(L[file[file.length - 1]].C.p.x - d * 1.3 * s, P.y, P.z), dt, { max: 1.4 * s, cap: DROIT(d), arr: 0.5 });
        if (o.fois("la", G, 2.6)) K.emote(R.f, "note"); if (o.fois("bang", G, 5.3)) K.emote(R.f, "bang"), son("frou", { v: 1.1, h: 0.75 });
        if (o.fois("q", G, 4.5)) v.q = o.objet(QUOI(K), R.f.g.localToWorld(new K.V3(0.3, 0.6, 0)), 0.62 * s, 1.1); if (v.q && v.q.t < v.q.L) v.q.sp.position.copy(R.f.g.localToWorld(new K.V3(0.2, 0.68, 0)));
        R.mine = G < 1.6 ? "content" : G < 4.2 ? "content" : G < 5.2 ? "curieux" : !v.choc ? "surpris" : G < v.choc + 0.8 ? "surpris" : G < v.choc + 2 ? "timide" : "rieur"; R.reg = perdu ? [0.9 * Math.sin(G * 6), 0.2] : null;
        const ri = v.choc && G > v.choc + 0.7; file.forEach((i) => { const m = v.choc && !ri ? "surpris" : ri ? "rieur" : "content"; if (i) L[i].mine = m; else a.mine = m; });
        if (v.choc && o.fois("c", G, v.choc + 1.5)) K.emote(f, "heart"), K.emote(R.f, "heart");
        T.maj(dt); if (v.choc && G > v.choc + 4.2) v.stop = 1;
      } },
    ],
    cardinal: [
      /* le cœur : ils partent dos à dos et nagent chacun leur moitié ; la lumière reste derrière eux. Le cœur se ferme, bat deux fois, et ils s'y rassemblent comme sur une photo de famille */
      { duree: 15, fais(a, G, o) {
        const { K, f, dt, lisse, entre } = o, s = f.sc || 1, v = o.vu, d = o.sens, N = 26;
        if (!v.T) { v.T = troupe(o, 3, 5); const P = (v.P = scene(o, 1.9)); o.degager(3, 2, 3); v.k = Math.min(0.056, (P.l * 0.86) / 16) * (P.fiche ? 0.92 : 1); /* points à pas égaux le long d'une moitié */ const Q = []; let L = 0; for (let i = 0; i <= 200; i++) { const t = (i / 200) * PI, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5; if (i) L += Math.hypot(x - Q[i - 1][0], y - Q[i - 1][1]); Q.push([x, y, L]); } v.C = (u) => { const q = Math.max(0, u) * L; let i = 1; while (i < 200 && Q[i][2] < q) i++; const A = Q[i - 1], B = Q[i], w = borne((q - A[2]) / (B[2] - A[2] || 1)); return [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w]; }; v.long = L * v.k; v.u = -0.06; v.w = 0; v.B = []; v.n = [0, 0]; }
        const T = v.T, P = v.P, L = T.L, c = (sg, u, z = 0) => { const [x, y] = v.C(u); return V(P.x + sg * x * v.k, P.y + y * v.k, P.z + z); }, cote = [d, -d, d, -d];
        const part = G > 2.1, trace = part && !v.ferme;
        /* l'allure : il pousse, file dans la descente, ralentit dans les courbes serrées du haut */
        if (trace) { v.w += ((v.u < 0.3 ? 0.95 : 1.35) * s * 1.35 - v.w) * (1 - Math.exp(-dt * 1.8)); v.u += (v.w * dt) / v.long; if (v.u > 1.02) v.ferme = G; }
        const tf = v.ferme || 99;
        L.forEach((q, i) => {
          const sg = cote[i], rang = i > 1 ? 0.3 : 0;
          if (!part) T.va(i, V(P.x + sg * (i > 1 ? 0.55 : 0.62) * s, P.y + 2.5 * v.k + (i > 1 ? -0.62 : 0.12) * s, P.z + (i > 1 ? 0.05 : 0.12)), dt, { max: 1.7 * s, cap: DROIT(sg), arr: 0.5 });
          else if (trace) T.va(i, c(sg, v.u - rang + 0.1, 0.1 + 0.06 * i), dt, { max: 3.2 * s, pousse: 6, arr: 0.24, tour: 6 });
          else { const R = [[0.62, -0.24], [-0.62, -0.24], [0.6, 0.42], [-0.6, 0.42]][i]; T.va(i, V(P.x + d * R[0] * s, P.y + 1.5 * v.k + R[1] * s, P.z + 0.06 + 0.05 * i), dt, { max: 1.7 * s, cap: DROIT(sg > 0 ? 1 : -1) + (sg > 0 ? -0.35 : 0.35), arr: 0.5, tour: 4 }); }
          q.mine = G < 2.1 ? "content" : trace ? "content" : G > tf + 3 ? "rieur" : "content"; q.neon = [0.14 + (trace ? 0.55 : 0) + 0.9 * (v.bat || 0), 0, 1.1, 0, 14]; q.reg = trace ? [0.6, 0] : [0.1, 0.1];
        }); a.mine = L[0].mine; a.neon = L[0].neon; a.reg = L[0].reg;
        /* la lumière naît juste derrière eux, des deux côtés à la fois */
        const fin = lisse(tf + 5.4, tf + 6, G), bat = (v.bat = entre(tf + 1.5, tf + 1.62, tf + 1.7, tf + 2.05, G) + entre(tf + 2.3, tf + 2.42, tf + 2.5, tf + 2.9, G)), g1 = 1 + 0.13 * bat;
        for (let i = 0; i <= N; i++) if (part && !v["p" + i] && v.u - 0.05 > i / N) { v["p" + i] = 1; [1, -1].forEach((sg) => (i && i < N) || sg > 0 ? v.B.push([o.objet(PERLE(K), lieu(o, 0, 0), 0.01, 40), i / N, sg, G]) : 0); if (i % 4 === 0) son("perle", { v: 0.7, n: 2 + i / 4 }); }
        v.B.forEach(([q, u, sg, t0], i) => { const [x, y] = v.C(u); q.sp.renderOrder = -10; tenir(q, new K.V3(P.x + sg * x * v.k * g1, P.y + 1.5 * v.k + (y - 1.5) * v.k * g1, P.z - 0.05), 0.3 * s * lisse(-0.05, 0.25, G - t0) * (1 + 0.1 * Math.sin(G * 4 + i) + 0.45 * bat) * (1 - fin), 1); });
        if (o.fois("clos", G, tf)) { son("sourire"); const q = c(1, 1); for (let i = 0; i < 6; i++) o.etoile(new K.V3(q.x + 0.05 * (i - 2.5), q.y, q.z + 0.1), 0.2, 1.1, "#ffd0da"); }
        if (o.fois("b1", G, tf + 1.5) || o.fois("b2", G, tf + 2.3)) son("coeur");
        L.forEach((q, i) => { if (o.fois("h" + i, G, tf + 3.1 + 0.22 * i)) K.emote(q.f, "heart"); });
        if (o.fois("pluie", G, tf + 5.4)) v.B.forEach(([q], i) => i % 2 || o.trace(q.sp.position.clone(), "#ff8aa4", 0.2, 1.3, { vy: 0.3 }));
        T.maj(dt); if (G > tf + 6.3) v.stop = 1;
      } },
      /* la boussole : un cadran apparaît sous lui, il en devient l'aiguille. Il cherche, dépasse, revient, de moins en moins… le nord ! Tout le banc s'aligne sur lui et part droit */
      { duree: 15, fais(a, G, o) {
        const { K, f, dt, lisse, entre } = o, { T: H } = K, s = f.sc || 1, v = o.vu, d = o.sens, t0 = 1.7, tn = 7.6;
        if (!v.T) { v.T = troupe(o, 3, 4.6); v.P = scene(o, 1.2); v.P.y += 0.1; o.degager(2.6, 1.6, 2.6); v.N = DROIT(-d); v.th0 = null; }
        const T = v.T, P = v.P, L = T.L, C = L[0].C, go = lisse(tn + 2, tn + 2.6, G), nx = Math.cos(v.N), nz = -Math.sin(v.N);
        T.va(0, V(P.x + nx * 0.5 * go, P.y, P.z + nz * 0.5 * go), dt, { max: 1.2 * s, cap: G < t0 ? DROIT(d) : null, arr: 0.4 });
        /* l'aiguille : un vrai balancier amorti vers le nord, son cap mène son corps */
        if (G > t0 && G < tn + 2) { if (v.th0 === null) (v.th0 = tourne(C.th - v.N)), (v.th = v.th0 || 3), (v.w = 0), (v.th = v.th > 0 ? v.th : v.th + TAU); v.w += (-7.2 * v.th - 1.05 * v.w) * dt; v.th += v.w * dt; if (G > tn - 0.7) (v.th *= Math.exp(-dt * 5)), (v.w *= Math.exp(-dt * 5)); C.th = v.N + v.th * lisse(t0, t0 + 0.5, G) + v.th0 * 0; C.w = 0; }
        /* le cadran, couché sous lui, vu en biais */
        if (o.fois("cad", G, 0.5)) { const q = (v.q = new H.Mesh(new H.CircleGeometry(1.28 * s, 64), new H.MeshBasicMaterial({ map: ROSE(K), transparent: !0, opacity: 0, depthWrite: !1, fog: !1, side: H.DoubleSide }))); q.rotation.order = "XYZ"; q.rotation.set(-PI / 2 + 0.52, 0, v.N); q.position.set(P.x, P.y - 0.36 * s, P.z - 0.05); q.renderOrder = -12; f.g.parent.add(q);
          const le = ["N", typeof Langue !== "undefined" && Langue.code === "en" ? "W" : "O", "S", "E"]; v.le = le.map((c) => o.objet(SIGNE(K, c), f.g.position.clone(), 0.01, 40)); o.fini(() => (q.parent && q.parent.remove(q), q.geometry.dispose(), q.material.dispose())); son("bulles", { h: 0.8 }); }
        if (v.q) { const n = lisse(0.5, 1.2, G) * (1 - lisse(tn + 4.2, tn + 4.8, G)); v.q.material.opacity = n; v.q.scale.setScalar(0.7 + 0.3 * n); v.le.forEach((q, i) => { const w = (i * PI) / 2, p = v.q.localToWorld(new K.V3(1.04 * 1.28 * s * Math.cos(w) * 1.16, 1.28 * s * 1.2 * Math.sin(w), 0.02)); q.sp.renderOrder = 5; const on = i ? 0 : entre(tn, tn + 0.2, tn + 3.8, tn + 4.2, G); tenir(q, p, s * (0.36 + 0.3 * on + 0.05 * on * Math.sin(G * 6)) * n, (i ? 0.85 : 1) * n); }); }
        /* le banc tourne autour en regardant, puis se range derrière lui, tous vers le nord */
        for (let i = 1; i < T.n; i++) { const r = [[-1.15, 0.5], [-1.15, -0.42], [-2.1, 0.04]][i - 1], al = G > tn + 0.4 + 0.25 * i; T.va(i, al ? V(C.p.x + nx * r[0] * s, P.y + r[1] * s, C.p.z + nz * r[0] * s + 0.12 * (i - 2)) : V(P.x + [-1.5, 1.5, 0.1][i - 1] * s, P.y + [0.35, 0.4, 0.86][i - 1] * s, P.z - 0.45), dt, { max: 1.5 * s, cap: al ? v.N : i === 1 ? DROIT(1) : i === 2 ? DROIT(-1) : DROIT(d), arr: 0.5 }); L[i].mine = G < 1.4 ? "curieux" : G < tn ? "curieux" : "content"; L[i].reg = al ? [0.5, 0] : [0.7, -0.35]; L[i].neon = [0.14 + 0.5 * entre(tn + 1, tn + 1.4, tn + 3.5, tn + 4, G), 0, 1.1, 0]; }
        if (G > t0 && G < tn && Math.sign(v.w || 0) !== v.sw) (v.sw = Math.sign(v.w || 0));
        if (o.fois("nord", G, tn)) { son("sourire"); K.emote(f, "star"); const p = v.le[0].sp.position; for (let i = 0; i < 8; i++) o.etoile(new K.V3(p.x + 0.22 * s * Math.cos(i * 0.785), p.y + 0.22 * s * Math.sin(i * 0.785), p.z), 0.18, 1.2, "#ffd76a"); }
        a.neon = [0.14 + 0.7 * entre(tn, tn + 0.4, tn + 3.5, tn + 4, G), 0, 1.1, 0]; a.mine = G < t0 ? "curieux" : G < tn - 0.8 ? "curieux" : G < tn ? "content" : G < tn + 2 ? "rieur" : "content"; a.reg = G < t0 ? [0.4, -0.7] : [0.7, 0]; a.paup = G > t0 + 1 && G < tn - 0.5 ? [0.34, -0.5, -0.1, 0.1] : null; f.wig *= 0.9;
        if (o.fois("cap", G, tn + 2)) K.emote(f, "note"); T.maj(dt); if (G > tn + 5) v.stop = 1;
      } },
    ],
    danio: [
      /* la course (refaite, 1er janv. 2027 : « ils passent à travers, on ne comprend pas pourquoi ils reviennent ») : un aller-retour à DEUX REPÈRES, visibles dès la première seconde.
         1 : un piquet, au bout, qu'on contourne ; 2 : la porte à damier et son ruban, d'où l'on part et où l'on revient. L'aller passe devant la porte, le retour dedans :
         personne ne touche le ruban avant la fin, et il casse au premier passage. Chacun garde son couloir (sa hauteur) du départ à l'arrivée : jamais deux l'un dans l'autre.
         Porte et piquet sont de vrais objets posés en profondeur : un montant passe devant les poissons, l'autre derrière */
      { duree: 24, fais(a, G, o) {
        const { K, f, dt, lisse } = o, { T: H } = K, s = f.sc || 1, v = o.vu, d = o.sens, t0 = 3.5;
        if (!v.T) {
          v.T = troupe(o, 3, 5.6); const n = v.T.n, P = (v.P = scene(o, 2.9 * s)); P.x = P.cx || 0; if (P.fiche) P.l = 2.85 * s; o.degager(5, 3, 5);
          v.L = Array.from({ length: n }, (_, i) => 0.49 * ([0, -1, 1, -2][i] + (n > 3 ? 0.5 : 0)) * s); /* couloirs */
          const R = 0.52 * s, xg = -(P.l - 1.42 * s), xb = P.l - 1.05 * s, x0 = xg, x2 = xg - 0.5 * s; v.R = R; v.xg = xg; v.xb = xb;
          v.S = [xb - x0, PI * R, xb - x2, PI * R]; v.C = v.S.reduce((q, e) => (q.push(q[q.length - 1] + e), q), [0]); v.ruban = v.C[2] + xb - xg;
          /* un point du parcours : e = longueur nagée ; rend x, z et le cap. Aller devant (z = R), virage autour du piquet, retour derrière (z = -R), virage devant la porte */
          v.ou = (e) => { const c = v.C, q = (x, z, h) => ({ x: P.x + d * x, z: P.z + z, th: Math.atan2(-h[1], d * h[0]) }); if (e < c[1]) return q(x0 + e, R, [1, 0]); if (e < c[2]) { const w = (e - c[1]) / R; return q(xb + R * Math.sin(w), R * Math.cos(w), [Math.cos(w), -Math.sin(w)]); } if (e < c[3]) return q(xb - (e - c[2]), -R, [-1, 0]); const w = Math.min(PI, (e - c[3]) / R); return q(x2 - R * Math.sin(w), -R * Math.cos(w), [-Math.cos(w), Math.sin(w)]); };
          v.q = v.T.L.map(() => ({ e: 0, v: 0, d: null, fin: 0 })); v.ar = [];
          /* les deux repères */
          const g = (v.g = new H.Group()), plat = (l, h, map, x, y, z, pere = g) => { const m = new H.Mesh(new H.PlaneGeometry(l, h), new H.MeshBasicMaterial({ map, transparent: !0, opacity: 0, depthWrite: !1, fog: !1, side: H.DoubleSide })); m.position.set(x, y, z); pere.add(m); return m; };
          const W = 1.32, fi = -d * 0.7, pr = d, haut = 0.49 * (n > 3 ? 1.5 : 1) + 0.3, bas = -haut - 0.16, tige = haut + 0.46 - bas; v.po = new H.Group(); v.po.position.set(d * xg / s, 0, -R / s); v.po.rotation.y = fi; g.add(v.po);
          const pied = (x, z) => plat(0.15, tige, BAMBOU(K), x, bas + tige / 2, z); const co = Math.cos(fi), si = Math.sin(fi); [1, -1].forEach((c) => pied(d * xg / s + c * (W / 2) * co, -R / s - c * (W / 2) * si));
          v.dam = plat(W, 0.42, DAMIER(K), 0, haut + 0.24, 0, v.po); v.n2 = plat(0.44, 0.44, NUMERO(K, 2, 0), d * xg / s, haut + 0.26, -R / s + 0.5);
          v.ru = [1, -1].map((c) => { const b = new H.Group(); b.position.set((c * W) / 2, v.L[0] / s, 0); v.po.add(b); const m = plat(W / 2, 0.15, RUBANC(K), (-c * W) / 4, 0, 0, b); m.material.map = RUBANC(K); return { b, m, c, pres: c === pr }; });
          pied(d * xb / s, 0); v.n1 = plat(0.5, 0.5, NUMERO(K, 1, 0), d * xb / s, haut + 0.3, 0.02);
          g.position.set(P.x, P.y, P.z); g.scale.setScalar(s); f.g.parent.add(g);
          o.fini(() => { g.parent && g.parent.remove(g); g.traverse((m) => m.isMesh && (m.geometry.dispose(), m.material.dispose())); });
        }
        const T = v.T, P = v.P, L = T.L, xa = (x) => P.x + d * x, fete = ["#ff8a72", "#ffd05a", "#7fe0d0", "#8aa4ff", "#ffb0d6"];
        L.forEach((q, i) => {
          const C = q.C, c = v.q[i], y = P.y + v.L[i], dep = t0 + [0.14, 0, 0.05, 0.1][i];
          if (G < dep) { const b = v.ou(0); return T.va(i, V(b.x, y, b.z), dt, { max: 1.9 * s, cap: DROIT(d), arr: 0.5 }); }
          if (!c.fin) {
            /* il suit sa route : élan, coups de queue, un peu moins vite dans les virages ; les amis partent mieux, lui se rattrape au retour */
            if (!c.d) { const b = v.ou(0); c.d = [C.p.x - b.x, C.p.y - y, C.p.z - b.z]; c.v = Math.max(0, C.v.x * d); c.t = G; }
            const dos = c.e > v.C[1] + 0.5 * v.S[1], vi = (c.e > v.C[1] && c.e < v.C[2]) || c.e > v.C[3] ? 0.84 : 1, vt = (dos ? [3.5, 2.5, 2.36, 2.24] : [2.45, 2.62, 2.52, 2.42])[i] * vi * s * (1 + 0.1 * Math.sin(G * 11 + i * 2)) * (c.e > v.ruban ? 0.8 : 1);
            c.v += (vt - c.v) * (1 - Math.exp(-dt * 2.6)); c.e += c.v * dt; const b = v.ou(c.e), k = Math.exp(-3.2 * (G - c.t)), x = b.x + c.d[0] * k, Y = y + c.d[1] * k + 0.025 * s * Math.sin(G * 3.1 + i * 1.7), z = b.z + c.d[2] * k;
            if (dt > 0) C.v.set((x - C.p.x) / dt, (Y - C.p.y) / dt, (z - C.p.z) / dt).clampLength(0, 5 * s); C.p.set(x, Y, z); C.th += tourne(b.th - C.th) * (1 - Math.exp(-dt * 13)); C.w = 0; q.f.wig = Math.max(q.f.wig, 0.85);
            if (Math.random() < dt * 8) o.bulle(q.f.g.localToWorld(new K.V3(-0.65, 0, 0)), 0.035 + 0.04 * Math.random(), 0.9, 0.3);
            if (!v.t1 && dos) { v.t1 = G; son("frou", { h: 1.05, pan: 0.35 * d }); }
            if (!v.ar[i] && c.e + 0.8 * s > v.ruban) { v.ar[i] = G; if (!v.un) { v.un = G; son("papier"); son("joie", { dans: 0.12 }); } }
            if (c.e >= v.C[4]) c.fin = G; return;
          }
          /* arrivé : il revient devant, à sa place, toujours dans son couloir */
          T.va(i, V(xa([0.42, -0.3, 0.02, -0.55][i] * s), y, P.z + v.R), dt, { max: 1.7 * s, pousse: 2.4, cap: DROIT(d), arr: 0.9 });
        });
        /* les repères se dressent tout de suite ; un chapelet de lueurs montre le chemin : autour du 1, puis dans le 2 */
        const u = v.un || 99, m = lisse(0.15, 0.8, G) * (1 - lisse(u + 3.2, u + 3.9, G)), saut = (t) => (t && G > t ? 0.3 * Math.exp(-(G - t) * 4) * Math.cos((G - t) * 14) : 0);
        v.g.traverse((q) => q.isMesh && (q.material.opacity = m)); v.g.position.y = P.y - 0.35 * s * (1 - m);
        if (G > 1 && G < 2.9 && o.rythme("route", 0.055)) { const b = v.ou((v.C[3] * (G - 1)) / 1.9); o.trace(new K.V3(b.x, P.y + v.L[0], b.z), "#ffdf5e", 0.22, 1, { vy: 0 }); }
        if (v.t1 && o.fois("ok1", G, v.t1)) { v.n1.material.map = NUMERO(K, 1, 1); for (let i = 0; i < 7; i++) o.etoile(v.g.localToWorld(v.n1.position.clone()).add(new K.V3(0.3 * s * Math.cos(i * 0.9), 0.3 * s * Math.sin(i * 0.9), 0.05)), 0.17, 1, "#9be86f"); }
        if (v.un && o.fois("ok2", G, v.un)) v.n2.material.map = NUMERO(K, 2, 1);
        v.n1.scale.setScalar(1 + saut(v.t1)); v.n2.scale.setScalar(1 + saut(v.un));
        /* le ruban : tendu à la hauteur du meneur ; au premier nez qui passe, il se coupe au milieu et chaque moitié claque et retombe le long de son montant */
        v.ru.forEach(({ b, m: r, c }) => { const g = Math.max(0, G - u), q = 1 - Math.exp(-g * 5); b.rotation.y = (d * c * Math.sign(Math.cos(v.po.rotation.y)) * 1.1 * q * Math.cos(g * 7)) * Math.exp(-g * 0.8); b.rotation.z = c * 1.35 * lisse(0.12, 0.9, g); r.material.opacity = m * (1 - lisse(1.6, 2.3, g)); });
        /* trois bulles : elles éclatent l'une après l'autre… partez ! */
        [0, 1, 2].forEach((i) => { const tb = t0 - 1.3 + 0.65 * i; if (o.fois("b" + i, G, 1.1 + 0.15 * i)) v["b" + i] = o.bulle(lieu(o, 0, 0.6), 0.2, 30, 0); const b = v["b" + i]; if (b && G < tb) tenir(b, new K.V3(xa((0.42 * (i - 1) + 0.15) * s), P.y + 1.12 * s + 0.02 * Math.sin(G * 3 + i), P.z + v.R), 0.34 * s * lisse(1.1 + 0.15 * i, 1.5 + 0.15 * i, G)); if (b && o.fois("x" + i, G, tb)) { const p = b.sp.position.clone(); b.L = 0.01; son("pop", { v: 0.9 + 0.15 * i, h: 0.85 + 0.1 * i }); for (let j = 0; j < 8; j++) o.bulle(new K.V3(p.x + 0.12 * s * Math.cos(j * 0.785), p.y + 0.12 * s * Math.sin(j * 0.785), p.z), 0.05, 0.7, 0.4); } });
        if (o.fois("go", G, t0)) son("file", { v: 1.1 });
        if (v.un && o.fois("conf", G, v.un)) { for (let i = 0; i < 26; i++) o.trace(new K.V3(xa(v.xg) + 0.6 * s * (Math.random() - 0.5), P.y + 0.9 * s * Math.random(), P.z - v.R + 0.3), fete[i % 5], 0.13 + 0.06 * Math.random(), 1.7, { vy: 0.5 - 0.9 * Math.random() }); K.emote(f, "star"); }
        const r0 = v.q[0].fin || 99; a.mine = G < 1.6 ? "content" : G < t0 ? "boudeur" : G < u ? "content" : G < r0 + 0.5 ? "rieur" : G < r0 + 2.3 ? (Math.sin((G - u) * 9) > 0 ? "souffle" : "content") : "rieur"; if (G > 1.6 && G < t0) (a.paup = [0.3, -0.5, -0.24, 0.1]), (a.reg = [0.8, 0]); if (G > r0 + 0.5 && G < r0 + 2.3) (a.y = 0.03 * Math.sin((G - u) * 9)), (a.paup = [0.1, -0.5, 0.1, 0.3]); if (o.fois("ouf", G, r0 + 0.9)) son("souffle", { v: 0.7, h: 1.2 });
        L.forEach((q, i) => i && ((q.mine = G < t0 ? "boudeur" : G < (v.ar[i] || 99) ? "content" : "rieur"), (q.reg = G < t0 ? [0.8, 0] : null))); if (o.fois("bravo", G, r0 + 1.3)) L.forEach((q, i) => i && K.emote(q.f, "heart"));
        T.maj(dt); if (G > r0 + 3.2) v.stop = 1;
      } },
      /* le passage piéton : ses rayures glissent de lui et se posent devant, blanches. Il regarde d'un côté, de l'autre, laisse passer l'auto, puis traverse en sautant de bande en bande ; ses rayures reviennent */
      { duree: 17, place: 2.4, fais(a, G, o) {
        const { K, f, lisse, entre, dt } = o, { T: H } = K, s = f.sc || 1, v = o.vu, d = o.sens, NB = 6, PAS = 0.34, X0 = 0.98, tt = 9.4, TS = 0.44;
        const la = entre(0.1, 0.8, 99, 100, G), dx = (v.dx = v.dx !== undefined ? v.dx : f.fiche ? ((f.large = 5.4 * s), o.fini(() => (f.large = 0)), -1.9) : o.cadrer(3.05)), bas = -0.42;
        if (o.fois("sol", G, 0.1)) { o.degager(3.2, 1.3); const q = (v.q = new H.Group()); v.b = Array.from({ length: NB }, (_, i) => { const m = new H.Mesh(new H.PlaneGeometry(PAS * 0.6, 1.25), new H.MeshBasicMaterial({ color: 0xffffff, transparent: !0, opacity: 0, depthWrite: !1, fog: !1, side: H.DoubleSide })); m.position.set(d * (X0 + PAS * i), 0, 0); m.rotation.x = -PI / 2; m.renderOrder = -12; const e = new H.Mesh(new H.PlaneGeometry(PAS * 0.72, 1.31), new H.MeshBasicMaterial({ color: new H.Color("#27347f").convertSRGBToLinear(), transparent: !0, opacity: 0, depthWrite: !1, fog: !1, side: H.DoubleSide })); e.position.copy(m.position); e.position.y = -0.004; e.rotation.x = -PI / 2; e.renderOrder = -13; q.add(e, m); return [m, e]; }); q.scale.setScalar(s); q.rotation.x = 0.34; q.position.set(f.pos.x + d * dx * s, f.pos.y + bas * s, f.pos.z); f.g.parent.add(q); o.fini(() => { q.parent && q.parent.remove(q); q.children.forEach((m) => (m.geometry.dispose(), m.material.dispose())); }); }
        /* rayures : elles partent de la queue vers la tête, et les bandes se posent une à une */
        const ti = (i) => 1 + 0.26 * i, tr = (i) => 14.2 + 0.18 * i; a.raye = G < 1 ? null : G < 14 ? [0, 9] : [0, 0.8 - 1.9 * lisse(14, 15.4, G)];
        v.b && v.b.forEach(([m, e], i) => { const n = lisse(ti(i), ti(i) + 0.35, G) * (1 - lisse(tr(i), tr(i) + 0.3, G)), ap = entre(v["s" + i] || 99, (v["s" + i] || 99) + 0.08, (v["s" + i] || 99) + 0.2, (v["s" + i] || 99) + 0.6, G); m.material.opacity = 0.96 * n; e.material.opacity = 0.5 * n; m.material.color.setRGB(1, 1 - 0.12 * ap, 1 - 0.62 * ap); [m, e].forEach((q) => (q.position.y = (q === e ? -0.004 : 0) + 0.5 * (1 - n) - 0.05 * ap)); if (o.fois("p" + i, G, ti(i) + 0.3)) i % 3 || son("frou", { v: 0.6, h: 1 + 0.05 * i }); });
        /* l'auto : elle vient du fond, passe sur les bandes, et sort devant nous */
        if (o.fois("auto", G, 5)) (v.a = o.objet(AUTO(K), f.g.position.clone(), 0.01, 20)), son("couine", { v: 0.8, h: 0.75 }), son("file", { dans: 1, v: 0.9, h: 0.8 }), setTimeout(() => v.a && son("couine", { v: 0.8, h: 0.75 }), 260);
        if (v.a) { const q = lisse(5, 7.8, G), z = -3 + 5.2 * q * q, ec = 1 - lisse(7.3, 7.9, G); v.a.sp.renderOrder = z > 0 ? 8 : -5; v.a.sp.material.depthTest = !1; tenir(v.a, new K.V3(f.pos.x + d * (dx + X0 + PAS * 2.5) * s, f.pos.y + (bas + 0.36 + 0.02 * Math.sin(G * 16)) * s - 0.34 * z * 0.35, f.pos.z + z), 0.78 * s, lisse(5, 5.5, G) * ec); if (G > 5.4 && G < 7.4 && o.rythme("fu", 0.16)) o.bulle(v.a.sp.position.clone(), 0.05, 1, 0.3); }
        /* il traverse : un petit bond par bande, qui chante sous lui */
        const k = (G - tt) / TS, kk = borne(k, 0, NB + 1), i0 = Math.floor(kk), q = lisse(0.08, 0.92, kk - i0), av = (i0 + q) / (NB + 1), x = (X0 + PAS * NB + 0.72) * av, h = k > 0 && k < NB + 1 ? Math.sin(PI * (kk - i0)) : 0;
        for (let i = 0; i < NB; i++) if (o.fois("s_" + i, G, tt + TS * (i + 1) - 0.05)) (v["s" + i] = G), i % 2 || son("goutte", { v: 0.8, h: 0.8 + 0.07 * i });
        const re = lisse(12.9, 13.9, G); a.prof = la * (1 - lisse(16, 17, G)); a.x = d * (dx * la + x * (1 - 0.45 * re)); if (G > 15.9) { if (!v.la) (v.la = 1), o.rester(); a.x = 0; } a.y = 0.2 * h; a.pt = 0.34 * h * Math.cos(PI * (kk - i0)) * (k > 0 ? 1 : 0); a.pk = 14; if (h > 0) f.wig = 0.7;
        /* à gauche… à droite… (il tourne vraiment la tête vers le fond, puis vers nous) */
        const ga = entre(3.1, 3.5, 4.1, 4.5, G), dr = entre(4.5, 4.9, 5.3, 5.7, G), g2 = entre(8, 8.3, 8.6, 8.9, G), d2 = entre(8.6, 8.9, 9.1, 9.4, G), ar = entre(5.2, 5.5, 7.4, 7.9, G); a.ry = d * (0.62 * (ga + g2) - 0.72 * (dr + d2)); a.x -= d * 0.16 * ar;
        (v.sa = v.sa || salle(o, [[0.1, 1.25, -0.9], [-1.35, 1.1, -0.9], [1.5, 1.2, -1]]))(dt, { x: f.pos.x + d * (dx + 1.2) * s, y: f.pos.y, z: f.pos.z }, G > 12.6 ? "rieur" : "curieux");
        a.reg = ga + g2 > 0.3 ? [0.8, 0.1] : dr + d2 > 0.3 ? [0.8, 0.1] : ar > 0.3 ? [0.75, 0] : G < 3 ? [0.6, -0.6] : G < 13 ? [0.6, -0.5] : [0.1, 0.05];
        a.mine = G < 1 ? "surpris" : G < 3 ? "curieux" : ar > 0.3 && G < 6.6 ? "surpris" : G < tt ? "curieux" : G < 12.6 ? "content" : "rieur"; if (o.fois("ok", G, 13)) K.emote(f, "star"); if (o.fois("re", G, 15.3)) K.emote(f, "note");
      } },
    ],
    rasbora: [
      /* volte-face : en formation, ils filent ; d'un coup, tous ensemble, ils tournent. Encore. De plus en plus vite, comme un seul. Puis ils nous regardent tous en même temps */
      { duree: 15, fais(a, G, o) {
        const { K, f, dt, lisse, entre } = o, s = f.sc || 1, v = o.vu, d = o.sens;
        if (!v.T) { v.T = troupe(o, 5, 4.4); v.P = scene(o, 1.3); v.P.x = v.P.cx || 0; o.degager(5, 2, 5); v.x = 0; v.v = 0; v.sg = d; }
        const T = v.T, P = v.P, L = T.L, OF = [[1.2, 0, 0.1], [0.1, 0.42, -0.06], [0.1, -0.42, 0.04], [-1, 0.8, 0], [-1, 0, 0.12], [-1, -0.8, -0.05]], TT = [3.4, 5.2, 6.6, 7.7, 8.6], n = TT.filter((t) => G > t).length, fin = G > 9.6, sg = d * (n % 2 ? -1 : 1);
        const vx = G < 2.2 || fin ? 0 : sg * 1.15 * s * (n > 2 ? 0.85 : 1); v.v += (vx - v.v) * (1 - Math.exp(-dt * 5)); v.x = borne(v.x + v.v * dt, -(P.l - 1.9 * s), P.l - 1.9 * s);
        L.forEach((q, i) => { const e = fin ? 1.06 : 1; T.va(i, V(P.x + v.x + d * OF[i][0] * s * e, P.y + OF[i][1] * s * e, P.z + OF[i][2]), dt, { max: 2.4 * s, pousse: 6, vb: { x: v.v, y: 0, z: 0 }, cap: fin ? -PI / 2 + (i % 2 ? 0.62 : 0.62) * d : DROIT(sg), arr: 0.35, tour: 9 }); q.mine = fin ? (G < 10.6 ? "surpris" : "rieur") : "content"; q.reg = fin ? [0.1, 0.1] : [0.6, 0]; });
        TT.forEach((t, i) => { if (o.fois("t" + i, G, t)) { son("frou", { v: 0.8 + 0.05 * i, h: 0.92 + 0.05 * i, pan: i % 2 ? 0.3 : -0.3 }); i === 4 && son("joie", { v: 0.6, dans: 0.25 }); L.forEach((q) => { q.f.wig = 1; q.lu = G; if (Math.random() < 0.7) o.bulle(q.f.g.localToWorld(new K.V3(-0.5, 0, 0)), 0.05, 0.8, 0.3); }); } });
        /* un éclat de cuivre passe sur tout le banc à chaque virage */
        const ec = Math.max(0, ...TT.map((t) => entre(t, t + 0.05, t + 0.12, t + 0.5, G))), q0 = -0.7 + 1.4 * Math.max(0, ...TT.map((t) => (G > t && G < t + 0.5 ? (G - t) / 0.5 : 0))); L.forEach((q) => q.f.U.uLu.value.set(q0, 0.7 * ec)); o.lueur(q0, 0.7 * ec); L.forEach((q, i) => i && (q.x = () => q.f.U.uLu.value.set(q0, 0.7 * ec)));
        if (o.fois("nous", G, 9.6)) son("souffle", { v: 0.8, h: 1.1 }); L.forEach((q, i) => { if (o.fois("h" + i, G, 11 + 0.1 * i)) K.emote(q.f, i ? "note" : "heart"); });
        a.mine = L[0].mine; a.reg = L[0].reg; T.maj(dt); if (G > 12.8) v.stop = 1;
      } },
      /* la pyramide : trois en bas, deux au milieu, lui tout en haut, fier. Elle penche… penche… et tout le monde dégringole comme des feuilles */
      { duree: 18, fais(a, G, o) {
        const { K, f, dt, lisse, entre } = o, s = f.sc || 1, v = o.vu, d = o.sens, tc = 9.3;
        if (!v.T) { v.T = troupe(o, 5, 3.8); const P = (v.P = scene(o, 1.9)); o.degager(3, 2.4, 3); v.yb = P.y - 0.62 * s; }
        const T = v.T, P = v.P, L = T.L, PL = [[0, 2, 0], [-0.58, 1, 0.02], [0.58, 1, 0.02], [-1.16, 0, 0.04], [0, 0, 0.04], [1.16, 0, 0.04]], DE = [4.9, 3.1, 3.5, 0, 0, 0], chute = G > tc, am = 0.5 * lisse(6.4, tc, G) ** 1.5, ba = am * Math.sin((G - 6.2) * 3.1);
        L.forEach((q, i) => {
          const [x, e, z] = PL[i], tl = tc + [0, 0.22, 0.14, 0.45, 0.5, 0.4][i];
          if (G < DE[i]) T.va(i, V(P.x + d * [-1.9, -2.1, 2.1][i] * s, P.y + [0.5, -0.1, -0.1][i] * s, P.z - 0.3), dt, { max: 1.5 * s, cap: DROIT(i === 2 ? -d : d), arr: 0.5 });
          else if (G < tl) T.va(i, V(P.x + d * x * s + ba * e * 0.42 * s, v.yb + e * 0.55 * s - 0.03 * s * Math.abs(ba) * e, P.z + z), dt, { max: 2 * s, pousse: 4.5, cap: DROIT(d), arr: 0.35, tour: 5 });
          else if (G < tc + 3.4) { const sg = [1, -1, 1, -1, 1, 1][i] * Math.sign(d), g = G - tl, r = lisse(0, 2, g); T.va(i, V(P.x + d * x * s + sg * (0.3 + 0.25 * e) * s * r + 0.3 * s * Math.sin(g * 3.2 + i) * (1 - r), v.yb - 0.12 * s + e * 0.55 * s * (1 - lisse(0, 1.7, g)) + 0.12 * s * (i % 2), P.z + 0.16 * (i % 3)), dt, { max: 1.9 * s, pousse: 3, arr: 0.35, cap: DROIT(sg), tour: 4 }); }
          else T.va(i, V(P.x + d * [0.6, -0.5, 1.6, -1.5, 0.1, -0.5][i] * s, P.y + [0.1, 0.5, 0.35, 0.05, -0.5, -0.35][i] * s * 1.1, P.z + 0.05 * i), dt, { max: 1.4 * s, cap: DROIT(d), arr: 0.5 });
          /* la dégringolade : chacun roule d'un côté et de l'autre, comme une feuille */
          const g = G - tl, ro = g > 0 && g < 2.4 ? Math.sin(g * 4.4) * (1 - lisse(1.2, 2.4, g)) * (i % 2 ? 1.1 : -1.1) : 0.16 * ba * e; q.x = (b) => { b.rl += ro; b.pt += g > 0 && g < 2 ? -0.5 * Math.sin(g * 3.1) * (1 - lisse(1, 2, g)) : 0; }; if (!i) q.x(a);
          q.mine = G < 6.6 ? "content" : G < tc + 0.1 ? (i ? "surpris" : G < 7.8 ? "content" : "surpris") : G < tc + 2.4 ? "surpris" : "rieur"; q.reg = G > 6.6 && G < tc ? [0.1, i ? 0.8 : -0.8] : null;
        }); a.mine = L[0].mine; a.reg = L[0].reg; a.ouvre = 1.1 * entre(6, 6.4, 7.6, 8.2, G);
        [1, 3.9, 4.3, 5.8].forEach((t, i) => o.fois("s" + i, G, t) && son("frou", { v: 0.75, h: 0.85 + 0.1 * i })); if (o.fois("tada", G, 6.1)) { K.emote(f, "star"); son("joie", { v: 0.9 }); for (let i = 0; i < 9; i++) o.etoile(lieu(o, 0.6 * Math.cos(i * 0.7), 0.3 + 0.45 * Math.abs(Math.sin(i * 0.7))), 0.2, 1.3, "#ffd76a"); }
        if (o.fois("bang", G, tc - 0.5)) K.emote(L[Math.min(4, T.n - 1)].f, "bang"); [0, 1, 2, 3, 4].forEach((i) => { if (o.fois("c" + i, G, tc + 0.1 + 0.16 * i)) { son(i < 4 ? "frou" : "souffle", { v: 0.7, h: 1.15 - 0.1 * i }); const q = L[Math.min(i, T.n - 1)]; for (let j = 0; j < 3; j++) o.bulle(q.f.g.localToWorld(new K.V3(-0.2 + 0.2 * j, 0.1, 0)), 0.06, 1.1, 0.4); } });
        /* trois petites étoiles tournent autour de sa tête */
        if (o.fois("et", G, tc + 2)) v.E = [0, 1, 2].map(() => { const q = o.objet(rondT(K, "etourdi", [[0, "#fffbe0"], [0.3, "#ffd65a"], [0.5, "rgba(255,190,60,.7)"], [1, "rgba(255,180,50,0)"]]), lieu(o, 0.3, 0.4), 0.01, 20); return q; }); if (v.E) v.E.forEach((q, i) => { const w = G * 4.6 + (i * TAU) / 3, n = entre(tc + 2, tc + 2.3, tc + 4, tc + 4.4, G); q.sp.renderOrder = Math.sin(w) > 0 ? 6 : -4; tenir(q, lieu(o, 0.36 + 0.3 * Math.cos(w), 0.42 + 0.07 * Math.sin(w), 0.2 * Math.sin(w)), 0.17 * s * n, n); });
        L.forEach((q, i) => { if (o.fois("h" + i, G, tc + 4.2 + 0.12 * i)) K.emote(q.f, i % 2 ? "note" : "heart"); }); T.maj(dt); if (G > tc + 6) v.stop = 1;
      } },
    ],
    galaxie: [
      /* ses points s'allument un à un dans une petite nuit, de la tête à la queue… sauf le dernier. Il l'aperçoit, se secoue ; il s'allume, s'éteint ; il se secoue plus fort : voilà ! */
      { duree: 14, fais(a, G, o) {
        const { K, f, lisse, entre } = o, s = f.sc || 1, v = o.vu, N = POINTS.length, la = entre(0.1, 1, 13, 14, G), t0 = 2, t1 = 6, prog = lisse(t0 - 0.4, t1 + 0.1, G) * 0, k = borne((G - t0) / (t1 - t0)) * (N - 1), pas = Math.floor(k) + lisse(0.3, 0.8, k % 1), nuit = lisse(0.8, 1.7, G) * (1 - lisse(11.6, 12.6, G)), xy = (i, z = 0.17) => lieu(o, (POINTS[i][0] - 89) * 0.0134, (50 - POINTS[i][1]) * 0.0134, o.sens * z);
        const s1 = entre(7.9, 8.1, 8.7, 8.9, G), s2 = entre(9.8, 10, 10.7, 10.9, G), ok = G > 10.7, rate = G > 8.65 && G < 9.05 && Math.sin(G * 40) > -0.2;
        (v.sa = v.sa || salle(o, [[-1.55, 0.42, -0.45], [1.5, 0.5, -0.5]]))(o.dt, f.pos, G > 11 ? "rieur" : "curieux");
        a.prof = 0.95 * la; a.pk = 9; a.y = 0.03 * Math.sin(G * 1.3) * la + 0.1 * s2 * Math.abs(Math.sin(G * 9)); a.rl = 0.16 * s1 * Math.sin(G * 22) + 0.3 * s2 * Math.sin(G * 24); a.pt = 0.06 * s2 * Math.sin(G * 20); if (s1 + s2 > 0.3) f.wig = 1;
        /* le dernier point ne s'allume qu'à la fin */
        a.neon = G < 0.9 ? null : [ok ? 0.75 : 0.6, 1, G < t0 ? 0 : G < t1 ? pas / (N - 1) - 0.002 : ok || rate ? 1.1 : 0.985, 0.62 * nuit, G < t0 ? 7 : 30]; if (G > 11.8) a.neon = [0.3, 0, 1.1, 0.62 * nuit, 4];
        if (o.fois("n", G, 0.8)) (v.n = o.objet(NUIT(K), f.g.position.clone(), 0.01, 40)), o.degager(1.6, 1.2, 1.6); if (v.n) { v.n.sp.renderOrder = -15; tenir(v.n, f.g.position.clone().setZ(f.g.position.z - 0.5), 3.5 * s, 0.95 * nuit); }
        for (let i = 0; i < N - 1; i++) if (o.fois("p" + i, G, t0 + ((t1 - t0) * (i + 0.6)) / (N - 1))) { o.trace(xy(i), "#fff0b8", 0.24, 0.6, { vy: 0 }); i % 8 || son("perle", { v: 0.7, n: 2 + i / 8 }); }
        if (rate && o.fois("r", G, 8.66)) o.trace(xy(N - 1), "#fff0b8", 0.3, 0.5, { vy: 0 }), son("perle", { v: 0.8, n: 5 }); if (o.fois("zut", G, 9.05)) son("perle", { v: 0.8, n: 4 }), son("perle", { v: 0.7, n: 3, dans: 0.15 });
        if (o.fois("ok", G, 10.72)) { const p = xy(N - 1); son("sourire"); son("bulles", { v: 0.5, h: 1.3, dans: 0.4 }); for (let i = 0; i < 9; i++) o.etoile(new K.V3(p.x + 0.16 * s * Math.cos(i * 0.7), p.y + 0.16 * s * Math.sin(i * 0.7), p.z), 0.2, 1.3, "#ffe9a0"); K.emote(f, "star"); }
        o.lueur(-0.7 + 1.5 * lisse(10.8, 11.6, G), 0.5 * entre(10.8, 11, 11.5, 11.7, G));
        a.mine = G < 0.9 ? "curieux" : G < t1 + 0.5 ? "content" : G < 7.8 ? "curieux" : G < 8.65 ? "content" : G < 9.05 ? "surpris" : G < 10.6 ? "boudeur" : "rieur"; a.reg = G < t0 ? [0.2, 0.6] : G < t1 ? [-0.2 - 0.6 * (k / N), 0] : G < 10.7 ? [-0.85, -0.05] : [0.1, 0.1];
        if (o.fois("la", G, 7)) o.trace(xy(N - 1), "#9fb4ff", 0.26, 0.9, { vy: 0 });
      } },
      /* la petite lune : elle se met à tourner autour de lui. Il la suit des yeux, puis du corps, de plus en plus vite… elle s'arrête, pas lui ; tout étourdi, il la reçoit sur le nez */
      { duree: 15, fais(a, G, o) {
        const { K, f, lisse, entre, dt } = o, s = f.sc || 1, v = o.vu, la = entre(0.1, 1, 14, 15, G), t0 = 1, tA = 8.2; if (v.w === undefined) (v.w = o.sens > 0 ? 2.6 : 0.5), (v.om = 0), (v.ry = 0), (v.dv = 0), o.degager(1.8, 1.3, 1.8);
        (v.sa = v.sa || salle(o, [[-1.95, 0.3, -0.5], [1.95, 0.45, -0.5]]))(dt, f.pos, G > 7 && G < 9.5 ? "rieur" : "curieux");
        const ve = G < t0 ? 0 : G < 3.6 ? 1.35 : G < 6.4 ? 1.35 + 1.35 * (G - 3.6) : 5.1 * (1 - lisse(6.6, tA, G)); v.om += (ve - v.om) * (1 - Math.exp(-dt * 3)); v.w += v.om * dt;
        /* il tourne pour la garder devant lui, avec du retard ; quand elle s'arrête, il continue */
        const suit0 = G > 3.4 && G < 7.3; v.dv += ((suit0 ? Math.min(4.6, v.om) : 0) - v.dv) * (1 - Math.exp(-dt * (suit0 ? 2.2 : 1))); v.ry += v.dv * dt; if (G > 9) { const c = Math.round(v.ry / TAU) * TAU; v.ry += (c - v.ry) * (1 - Math.exp(-dt * 2)); if (G > 12 && c) v.ry -= c; }
        const ivre = entre(7.4, 8, 10.6, 11.4, G); a.prof = la; a.ry = -o.sens * 0 + v.ry * la; a.rl = 0.24 * ivre * Math.sin(G * 3.1); a.pt = 0.14 * ivre * Math.sin(G * 2.3 + 1); a.x = o.sens * 0.1 * ivre * Math.sin(G * 1.7); a.y = 0.02 * Math.sin(G * 2); a.pk = 9;
        if (o.fois("l", G, t0 - 0.3)) (v.l = o.objet(LUNE(K), f.g.position.clone(), 0.01, 40)), son("lueur", { n: 4 });
        /* son orbite, puis le nez : elle s'y pose doucement, rebondit, et s'en va */
        const po = lisse(9.4, 10.5, G), pa = lisse(12.2, 13.8, G), C = f.g.position, O = new K.V3(f.pos.x + 1.02 * s * Math.cos(v.w), f.pos.y + (0.16 + 0.14 * Math.sin(v.w)) * s, f.pos.z + 0.72 * s * Math.sin(v.w)), nez = lieu(o, 0.74, 0.14 + 0.05 * Math.abs(Math.sin((G - 10.5) * 5)) * Math.exp(-(G - 10.5) * 1.4) * (G > 10.5 ? 1 : 0), 0);
        if (v.l) { const p = O.lerp(nez, po); p.y += 0.3 * s * Math.sin(PI * po) + 1.5 * s * pa * pa; p.x += o.sens * 0.9 * s * pa; v.l.sp.renderOrder = Math.sin(v.w) < 0 && po < 0.5 ? -6 : 6; v.l.sp.material.rotation = 0.14 * Math.sin(G * 2.4); tenir(v.l, p, 0.5 * s * lisse(t0 - 0.3, t0 + 0.4, G) * (1 - 0.4 * pa), 1 - lisse(0.7, 1, pa)); if (v.om > 0.6 && o.rythme("tr", 0.07)) o.trace(p.clone(), "#ffe9a0", 0.13, 0.7, { vy: 0 }); if (pa > 0.05 && pa < 0.9 && o.rythme("t2", 0.09)) o.trace(p.clone(), "#ffe9a0", 0.12, 0.8, { vy: 0 }); }
        if (o.fois("toc", G, 10.5)) { K.onde(f, [0.74, 0.1, 0], 0.5); son("bulle", { h: 1.2 }); } for (let i = 0; i < 5; i++) if (o.fois("t" + i, G, 1.6 + [0, 1.9, 3.1, 4, 4.7][i])) son("frou", { v: 0.55, h: 0.9 + 0.08 * i });
        const l = v.l ? o.dedans(v.l.sp.position) : { x: 1, y: 0 }; a.reg = ivre > 0.4 && po < 0.5 ? [0.8 * Math.cos(G * 7), 0.7 * Math.sin(G * 7)] : pa > 0.1 ? [0.5, 0.85] : [borne(l.x * 1.1, -0.9, 0.95), borne(l.y * 2.2 - (po > 0.6 ? 0.2 : 0), -0.6, 0.8)];
        a.mine = G < t0 ? "curieux" : G < 3.6 ? "content" : G < 7.4 ? "rieur" : po < 0.6 ? "surpris" : G < 11.2 ? "surpris" : "content"; if (ivre > 0.5 && po < 0.5) a.paup = [0.24, -0.5, 0.2 * Math.sin(G * 3), 0]; a.neon = [0.12 + 0.3 * Math.min(1, v.om / 4), 0, 1.1, 0]; if (o.fois("c", G, 12.6)) K.emote(f, "heart");
      } },
    ],
    hachette: [
      /* la hache : une grosse bulle. Elle recule, prend son élan et la fend en deux d'un coup de ventre ; demi-tour, chaque moitié en deux encore. Quatre parts égales : elle est très fière */
      { duree: 26, fais(a, G, o) {
        const { K, f, dt, lisse, entre } = o, s = f.sc || 1, v = o.vu, d = o.sens;
        if (!v.T) { v.T = troupe(o, 0, 3.8); const P = (v.P = scene(o, 1.9)); P.x = P.cx || 0; o.degager(5, 2.6, 5); v.B = [{ x: 0, y: 0, r: 0.52, vx: 0, vy: 0, n: 1 }]; v.B[0].q = o.bulle(lieu(o, 0, 0), 0.1, 60, 0); v.et = 0; v.t = 0; v.sg = d; v.pret = P.l - 0.7 * s; }
        const T = v.T, P = v.P, C = T.L[0].C, LAME = -0.3 * s, e = v.et, va = (x, y, q) => T.va(0, V(P.x + x, P.y + y, P.z), dt, q); v.t += dt;
        /* étapes : 0 se place, 1 recule, 2 fend ; après chaque coup elle file, fait demi-tour et vise la suivante */
        const cible = v.B.find((b) => b.n < 3 && b.r > 0.3) || null;
        if (e === 0) { va(-d * (v.pret - 0.15), 0.2 * s, { max: 1.4 * s, cap: DROIT(d), arr: 0.5 }); if (v.t > 2.6) (v.et = 1), (v.t = 0); }
        else if (e === 1) { const q = lisse(0, 0.7, v.t) * (1 - lisse(0.85, 1, v.t)); C.v.x *= 0.9; C.v.y *= 0.9; C.v.z *= 0.9; C.p.x += -v.sg * 0.35 * s * q * dt; C.th += tourne(DROIT(v.sg) - C.th) * Math.min(1, dt * 5); a.pt = 0.22 * q; a.ouvre = 1.2 * q; if (v.t > 1) (v.et = 2), (v.t = 0), son("souffle", { h: 1.1 }); }
        else if (e === 2 && cible) {
          const dx = P.x + cible.x - C.p.x; if (!v.coup) { va(cible.x + v.sg * 0.9, cible.y - LAME * 0.9, { max: 4.6 * s, pousse: 3.4, arr: 0.2, tour: 6 }); f.wig = Math.max(f.wig, 0.8); if (dx * v.sg < 0.12 * s) { v.coup = 1; v.t = 0; fendre(o, v, cible, P, s); } }
        }
        if (v.coup && e === 2) { const reste = v.B.some((b) => b.n < 3 && b.r > 0.3); if (!v.vire) { va(v.sg * v.pret, 0.25 * s, { max: 2.2 * s, pousse: 2, arr: 0.6, tour: 5 }); if (v.t > 0.9 || Math.abs(C.p.x - P.x - v.sg * v.pret) < 0.25) v.vire = 1, (v.t = 0); } else if (reste) { va(v.sg * (v.pret - 0.25), (v.B.find((b) => b.n < 3 && b.r > 0.3).y || 0) - LAME * 0.9, { max: 1.1 * s, cap: DROIT(-v.sg), arr: 0.4, tour: 5 }); if (v.t > 1) (v.sg = -v.sg), (v.coup = v.vire = 0), (v.t = 0), (v.et = 1); } else (v.et = 3), (v.t = 0), (v.fin = G); }
        if (e === 3) { va(0, 0.05 * s, { max: 1.3 * s, cap: DROIT(v.sg), arr: 0.5 }); const q = entre(1.4, 2, 3.6, 4.2, v.t); a.pt = 0.2 * q; a.ouvre = 1.1 * q; a.rl = -0.14 * q; if (q > 0.4) a.paup = [-0.14, -0.26, 0.04, 0.6]; }
        /* les bulles : elles s'écartent, freinées par l'eau, et tremblent après le coup */
        v.B.forEach((b, i) => { b.x += b.vx * dt; b.y += b.vy * dt; const fr = Math.exp(-dt * 2); b.vx *= fr; b.vy *= fr; b.ch = (b.ch || 0) * Math.exp(-dt * 3); const g = b.ne === undefined ? lisse(0.3, 1.5, G) : 1, fi = v.fin ? lisse(v.fin + 2.4 + 0.25 * i, v.fin + 2.45 + 0.25 * i, G) : 0; if (fi > 0.5 && !b.pop) { b.pop = 1; const p = b.q.sp.position.clone(); son("pop", { h: 0.85 + 0.12 * (i % 4) }); for (let j = 0; j < 8; j++) o.etoile(new K.V3(p.x + b.r * 0.5 * s * Math.cos(j * 0.785), p.y + b.r * 0.5 * s * Math.sin(j * 0.785), p.z), 0.14, 1, "#fff2b8"); b.q.L = 0.01; } if (!b.pop) tenir(b.q, new K.V3(P.x + b.x + 0.02 * s * Math.sin(G * 1.3 + i), P.y + b.y + 0.03 * s * Math.sin(G * 1.7 + i * 2), P.z + 0.02), 2 * b.r * s * g * (1 + 0.14 * b.ch * Math.sin(G * 26))); });
        (v.sa = v.sa || salle(o, [[-1.2, -1.75, -1], [1.3, -1.7, -1.1], [0.05, -1.95, -0.9]]))(dt, P, e === 3 ? "rieur" : "curieux");
        a.mine = G < 1.2 ? "curieux" : e === 1 ? "boudeur" : e === 2 && !v.coup ? "content" : e === 3 ? "content" : "content"; if (e === 1) (a.paup = [0.22, -0.46, -0.16, 0.1]), (a.reg = [0.85, -0.1]); else if (e < 3) a.reg = [0.7, -0.1];
        if (v.fin && o.fois("st", G, v.fin + 1.5)) K.emote(f, "star"); T.maj(dt); if (v.fin && G > v.fin + 4.6) v.stop = 1;
      } },
      /* le reflet : son ventre d'argent envoie une tache de lumière devant elle. Elle la poursuit ; la tache recule d'autant. Elle ruse, bondit, se retourne… et la trouve sur son propre nez */
      { duree: 19, fais(a, G, o) {
        const { K, f, dt, lisse, entre } = o, s = f.sc || 1, v = o.vu, d = o.sens;
        if (!v.T) { v.T = troupe(o, 0, 5); const P = (v.P = scene(o, 1.5)); P.x = P.cx || 0; o.degager(5, 2, 5); v.x = v.T.L[0].C.p.x; v.r = null; v.l = P.l - 0.75 * s; }
        const T = v.T, P = v.P, C = T.L[0].C, l = v.l, E = [[0, -0.55 * d, 0.1, d, 1.3], [2, 0.1 * d, 0.3, d, 1.5], [3.4, 0.55 * d, -0.2, d, 1.9], [5, 0.55 * d, -0.2, d, 0.4], [6.6, 0.72 * d, -0.1, d, 0.42], [8.1, 0.98 * d, 0.05, d, 3.6], [8.9, -0.3 * d, 0.3, -d, 2.8], [10.3, -0.75 * d, -0.1, -d, 2.6], [11.4, 0, 0.05, d, 1.7]], q = E.filter((e) => G >= e[0]).pop();
        T.va(0, V(P.x + q[1] * l, P.y + q[2] * s * 1.6, P.z), dt, { max: q[4] * s, cap: DROIT(q[3]), arr: q[4] < 1 ? 0.2 : 0.5, pousse: q[4] > 2 ? 3.6 : 2.4, tour: 6 });
        /* la tache : toujours au bout du même rayon, devant son ventre ; elle la pousse elle-même. À la fin, le rayon raccourcit jusqu'au nez */
        if (o.fois("r", G, 0.8)) (v.r = o.objet(REFLET(K), lieu(o, 0.9, 0), 0.01, 60)), son("lueur", { v: 0.8, n: 6 });
        const nez = lisse(12.2, 13.1, G), c = Math.cos(C.th), loin = 1.25 + 0.16 * Math.sin(G * 2.1) + (G > 8.1 && G < 8.9 ? 0.5 : 0), B = new K.V3(borne(C.p.x + loin * s * Math.sign(c || 1), P.x - P.l - 0.1, P.x + P.l + 0.1), C.p.y + (0.1 + 0.22 * Math.sin(G * 1.4)) * s, P.z + 0.3); v.p = v.p || B.clone(); v.p.lerp(B, 1 - Math.exp(-dt * 7));
        if (v.r) { const p = v.p.clone().lerp(lieu(o, 0.6, 0.1, 0.1), nez), fi = 1 - lisse(16.4, 17, G); v.r.sp.renderOrder = 9; v.r.sp.material.depthTest = !1; v.r.sp.material.rotation = 0.3 * Math.sin(G * 1.1); tenir(v.r, p, s * (0.66 - 0.3 * nez) * lisse(0.8, 1.2, G) * (1 + 0.07 * Math.sin(G * 9)) * fi, 0.95 * fi); }
        o.lueur(-0.1, 0.35 + 0.12 * Math.sin(G * 6)); /* son ventre brille : c'est lui, le miroir */
        const ruse = entre(5, 5.4, 7.7, 8, G), quoi = entre(11.8, 12.2, 14.2, 14.6, G); a.rl = 0.05 * ruse * Math.sin(G * 7); a.pt = -0.08 * ruse + 0.16 * entre(14.8, 15, 16.2, 16.5, G) * Math.abs(Math.sin(G * 6)); a.pk = 10; if (G > 8.1 && G < 8.8) f.wig = 1;
        if (o.fois("b1", G, 8.15)) son("file", { h: 1.1 }); if (o.fois("b2", G, 9)) K.emote(f, "bang"); if (o.fois("q", G, 11.6)) v.q = o.objet(QUOI(K), lieu(o, 0.4, 0.7), 0.58 * s, 1.5); if (v.q && v.q.t < v.q.L) v.q.sp.position.copy(lieu(o, 0.35, 0.72)); if (o.fois("toc", G, 13.1)) son("sourire"), K.onde(f, [0.62, 0.1, 0], 0.4); if (o.fois("c", G, 15)) K.emote(f, "heart");
        (v.sa = v.sa || salle(o, [[-1.2, -1.6, -1], [1.3, -1.55, -1.1], [0.05, -1.8, -0.9]]))(dt, P, G > 11.6 ? "rieur" : "curieux");
        a.mine = G < 1.6 ? "surpris" : G < 5 ? "content" : ruse > 0.3 ? "timide" : G < 11.4 ? "surpris" : G < 12.8 ? "curieux" : G < 14.4 ? "surpris" : "rieur"; a.reg = G > 5.1 && G < 6.5 ? [-0.8, 0.5] : G < 11.5 ? [0.85, 0.1] : G < 12.6 ? [0.8 * Math.sin(G * 5), 0.2] : G < 14.6 ? [0.98, 0.25] : [0.1, 0.1]; if (ruse > 0.4) a.paup = G < 6.5 ? [0.3, -0.6, 0.1, 0.3] : [0.2, -0.42, -0.1, 0.2];
        T.maj(dt); if (G > 17.2) v.stop = 1;
      } },
    ],
  };
  const T0 = (T) => T.L.length;
  /* le coup de hache : un trait de lumière, des gouttes, et deux moitiés qui s'écartent */
  const fendre = (o, v, b, P, s) => {
    const { K } = o, r = b.r * 0.78, p = new K.V3(P.x + b.x, P.y + b.y, P.z + 0.05); b.q.L = 0.01; v.B.splice(v.B.indexOf(b), 1);
    [1, -1].forEach((c) => { const q = { x: b.x + 0.12 * c * s, y: b.y + c * r * 0.5 * s, r, n: b.n + 1, ne: 1, ch: 1, vx: (b.n === 1 ? 0.15 : 0.95) * c * s, vy: (b.n === 1 ? 1.15 : 0.1) * c * s }; q.q = o.bulle(p, 0.1, 60, 0); v.B.push(q); });
    son("file", { h: b.n === 1 ? 1.1 : 1.25 }); son("pop", { v: 1.2, h: b.n === 1 ? 0.7 : 0.9, dans: 0.05 }); K.burst(p, 8); for (let i = 0; i < 12; i++) o.trace(new K.V3(p.x + (i / 11 - 0.5) * 2.6 * b.r * s, p.y + 0.02 * Math.sin(i), p.z + 0.1), "#ffffff", 0.16 * (1 - Math.abs(i / 11 - 0.5)), 0.5, { vy: 0 });
  };

  /* ---------- leur vie, seuls : ce qu'ils font quand on ne les touche pas. Un compagnon suit son meneur (f.suit) et lui répond ---------- */
  const chef = (f) => f.suit || f;
  const VIVRE = {
    /* jeune adulte : le blagueur du banc. Repos : il fait briller sa bande, et chacun lui répond à son tour ; la nuit, les bandes pâlissent (les vrais aussi). Il mange avec ses amis autour */
    neon(K, f) { let ap = 0; f.ancH = 0.62; f.aime = (t) => { t.y = K.B.y0 + (K.B.y1 - K.B.y0) * (0.2 + 0.5 * Math.random()); }; f.appelle = (d) => (ap = 1 + d); f.repasFin = () => ((ap = 1), (f.banc || []).forEach((s, i) => s.appelle && s.appelle(0.25 * (i + 1))), K.emote(f, "heart"));
      return { avant(dt) { if (!f.suit && K.sigPret(f, dt, 14, 24)) (ap = 1.8), (f.pause = 1.2), (f.banc || []).forEach((s, i) => s.appelle && s.appelle(1 + 0.3 * i)); }, geste(a, dt) { if (!a.neon && K.VIE.nuit) a.neon = [0.02, 0.45, 1.1, 0]; if (ap > 0) { ap = Math.max(0, ap - dt); const q = ap < 1 ? Math.sin(PI * ap) : f.suit ? 0 : 0.6 * Math.abs(Math.sin(ap * 7)); if (!a.neon || K.VIE.nuit) a.neon = [0.16 + 0.8 * q, 0, 1.1, 0, 14]; if (q > 0.5 && !a.mine) a.mine = "content"; } } }; },
    /* adulte : il tient son cap. Repos : il monte se poser dans un rayon de lumière, et sa bande s'éclaire ; à table, il tourne une fois autour de son repas */
    cardinal(K, f) { let ray = 0, q = null, tr = 0; f.aime = (t) => { t.y = K.B.y0 + (K.B.y1 - K.B.y0) * (0.35 + 0.45 * Math.random()); }; f.repasFin = () => ((tr = 1.6), (f.pause = 1.6), K.emote(f, "star"));
      const range = () => { if (q) (q.L = Math.min(q.L, q.t + 0.4)), (q.fin = q.L), (q = null); }; f.range = range;
      return { avant(dt) { if (!f.suit && K.sigPret(f, dt, 18, 30)) (f.mode = "sig"), f.tgt.set(borne(f.pos.x, -K.B.x * 0.7, K.B.x * 0.7), K.B.y1 - 0.35, borne(f.pos.z, -1.5, 0.4)); if (f.mode === "sig" && !f.couche && f.pos.distanceTo(f.tgt) < 0.4) (f.mode = null), (ray = 5), (f.pause = 5), (q = K.objet(RAYON(K), f.pos, 0.01, 6)); },
        geste(a, dt) { if (ray > 0) { ray = Math.max(0, ray - dt); const k = Math.min(1, ray, (5 - ray) * 0.9); if (f.vis || f.mange || f.busy > 0) ray = 0; if (q) (q.t = Math.max(1, q.t)), (q.s = 2.4), (q.o = 0.42 * k), (q.sp.renderOrder = -14), q.sp.position.set(f.pos.x, f.pos.y + 0.35, f.pos.z - 0.2); a.neon = [0.14 + 0.6 * k, 0, 1.1, 0]; a.pt += 0.14 * k; a.ouvre += 0.6 * k; a.paup = [0.16, -0.5, 0.1, 0.4]; if (!a.mine) a.mine = "content"; if (!ray) range(); } if (tr > 0) { tr = Math.max(0, tr - dt); a.ry += TAU * lisse(0, 1, 1 - tr / 1.6); } } }; },
    /* jeune : toujours en haut, jamais longtemps en place. Repos : un sprint le long de la vitre, aller et retour, tout le banc derrière lui ; à table, il bondit sur chaque flocon */
    danio(K, f) { let leg = 0, saute = 0; const base = f.spd; f.aime = (t) => { t.y = K.B.y0 + (K.B.y1 - K.B.y0) * (0.62 + 0.36 * Math.random()); t.z = -0.6 + 1.4 * Math.random(); }; f.vVit = 1.7; f.repas = () => (saute = 0.6); f.repasFin = () => K.emote(f, "note");
      return { avant(dt) { if (f.suit) { const p = f.suit.presse || 0; f.spd = base * (1 + 1.4 * p); return; } if (K.sigPret(f, dt, 15, 26)) (f.mode = "sig"), (leg = 1), f.tgt.set((f.pos.x > 0 ? -1 : 1) * K.B.x * 0.95, f.pos.y, 0.8); if (f.mode === "sig" && f.pos.distanceTo(f.tgt) < 0.5) { if (leg < 3) leg++, (f.tgt.x = -f.tgt.x), (f.tgt.y = borne(f.tgt.y + 0.5 * (Math.random() - 0.5), K.B.y0 + 1, K.B.y1)); else (f.mode = null), (leg = 0), K.pickT(f); } if (f.mode !== "sig") leg = 0; f.presse = leg ? 1 : 0; f.hate = leg ? 1.8 : 1; f.spd = base * (leg ? 2.7 : 1); if (leg) f.wig = Math.max(f.wig, 0.6); },
        geste(a, dt) { if (saute > 0) { saute = Math.max(0, saute - dt); const q = Math.sin(PI * (1 - saute / 0.6)); a.y += 0.16 * q; a.pt += 0.3 * Math.sin(TAU * (1 - saute / 0.6)); } if (leg && !a.mine) a.mine = "rieur"; } }; },
    /* adulte : le chef de chorale. Repos : la vague, elle part de lui et passe de l'un à l'autre, deux fois ; le banc reste toujours bien rangé */
    rasbora(K, f) { f.ancH = 0.64; f.aime = (t) => { t.y = K.B.y0 + (K.B.y1 - K.B.y0) * (0.3 + 0.45 * Math.random()); t.z *= 0.7; }; f.repasFin = () => ((f.vague = 0.001), K.emote(f, "note"));
      return { avant(dt) { if (!f.suit && K.sigPret(f, dt, 14, 24)) f.vague = 0.001; if (!f.suit && f.vague) (f.vague += dt) > 5.2 && (f.vague = 0); }, geste(a, dt) { const L = chef(f); if (!L.vague || f.vis || f.busy > 0) return; const g = L.vague - 0.3 * (f.suit ? f.slot + 1 : 0), q = g > 0 && g < 3.4 ? Math.sin(PI * (g / 3.4)) : 0; a.y += 0.24 * q * Math.sin(g * 3.7); a.pt += 0.24 * q * Math.cos(g * 3.7); a.ouvre += 0.4 * q; if (q > 0.3 && !a.mine) a.mine = "content"; } }; },
    /* jeune adulte : timide, il vit en bas, près des plantes. Repos : ses points s'éclairent lentement, comme un petit ciel, et ses amis lui répondent ; la nuit, ils brillent un peu tout seuls */
    galaxie(K, f) { let ciel = 0; f.aime = (t) => { t.x *= 1.05; t.y = K.B.y0 + (K.B.y1 - K.B.y0) * (0.08 + 0.34 * Math.random()); t.z = -1.5 + 1.5 * Math.random(); }; f.scintille = (d) => (ciel = 6 + d); f.repasFin = () => ((ciel = 3), K.emote(f, "star"));
      return { avant(dt) { if (!f.suit && K.sigPret(f, dt, 13, 24)) (ciel = 6), (f.pause = 2.5), (f.banc || []).forEach((s, i) => s.scintille && s.scintille(0.7 * (i + 1))); }, geste(a, dt) { let g = K.VIE.nuit ? 0.34 : 0.1; if (ciel > 0) { ciel = Math.max(0, ciel - dt); const q = ciel < 6 ? Math.sin(PI * (ciel / 6)) : 0; g += 0.55 * q * (0.8 + 0.2 * Math.sin(ciel * 5)); a.rl += 0.07 * q * Math.sin(ciel * 1.6); if (q > 0.5 && !a.mine) a.mine = "content"; } if (!a.neon) a.neon = [g, 0, 1.1, 0]; } }; },
    /* ancienne : elle ne quitte guère le dessous de la surface. Repos : elle plane, ailes ouvertes, sans un coup de queue, et sa nacre luit ; elle gobe ses flocons là-haut, sans se presser */
    hachette(K, f) { let plane = 0; f.ancH = 0.6; f.aime = (t) => { t.y = K.B.y1 - 0.18 - 0.3 * Math.random(); t.z = -1 + 1.5 * Math.random(); }; f.repasFin = () => ((plane = 3), K.emote(f, "star")); f.repas = () => K.onde(f, f.bec, 0.5);
      return { avant(dt) { if (!f.suit && K.sigPret(f, dt, 12, 22)) plane = 5.5; if (plane > 0) f.wig *= 0.9; }, geste(a, dt) { if (plane <= 0) return; plane = Math.max(0, plane - dt); const q = Math.min(1, plane * 1.2, (5.5 - plane) * 1.2 + 0.1); a.ouvre += 1.4 * q; a.pt += 0.07 * q * Math.sin(plane * 1.3); a.rl += 0.1 * q * Math.sin(plane * 0.9); if (!(f.busy > 0)) f.U.uLu.value.set(-0.7 + 1.4 * ((plane / 1.6) % 1), 0.3 * q); if (q > 0.5 && !a.mine && !a.paup) (a.mine = "content"), (a.paup = [0.1, -0.5, 0.12, 0.4]); } }; },
  };


  /* ---------- corps communs des deux tétras : bande de lumière, lisse d'un bout à l'autre ---------- */
  const RUBAN = (g, P, c, l, a = 1) => { g.save(); g.globalAlpha = a; g.fillStyle = c; g.beginPath(); P.forEach(([x, y, e], i) => (i ? g.lineTo(x, y - e * l) : g.moveTo(x, y - e * l))); [...P].reverse().forEach(([x, y, e]) => g.lineTo(x, y + e * l)); g.closePath(); g.fill(); g.restore(); };
  const lignes = (A, n = 40) => { const q = suit(A), L = []; for (let i = 0; i <= n; i++) { const x = A[0][0] + ((A[A.length - 1][0] - A[0][0]) * i) / n; L.push([x, ...q(x)]); } return L; };

  /* ---------- NÉON BLEU (Paracheirodon innesi) : jeune adulte, blagueur, jamais loin de ses amis. Bande bleue de l'œil à la petite nageoire du dos,
     rouge seulement à l'arrière, ventre d'argent, nageoires de verre ---------- */
  const COPAIN = { ...VIF, rameur: 0, sourire: 0.9, tour: 2, vit: [0.27, 0.34], onde: 2.2, souple: 0.085, rame: 4, vif: 0.9, oeilv: 6, clin: 0.28, entre: [2, 5], repos: [0.68, -0.84, 0.08, 0.12], duree: 5.2, calme: null,
    /* il nous fait signe de la tête : viens avec nous ! */
    geste(a, G, { entre, f, K }) { const la = entre(0, 0.6, 4.4, 5.2, G), ap = entre(0.8, 1, 2.6, 2.9, G), at = entre(3, 3.3, 4.2, 4.6, G); a.face = 0.66 * la; a.z = 0.3 * la; a.pk = 12; a.ry = 0.34 * ap * Math.sin((G - 0.8) * 7); a.rl = 0.1 * ap * Math.sin((G - 0.8) * 7 + 1); a.reg = ap > 0.4 ? [0.7 * Math.sin((G - 0.8) * 7), 0.1] : [0.1, 0.05]; a.pt = 0.1 * at; a.mine = G < 0.8 ? "surpris" : G < 3 ? "content" : "rieur"; a.neon = [0.25 + 0.5 * ap * Math.max(0, Math.sin(G * 7)), 0, 1.1, 0, 10]; if (G > 3 && !f.dit) (f.dit = 1), K.emote(f, "heart"); } };
  const BN = lignes([[50, 44, 0.16], [57, 43, 0.5], [66, 42.4, 0.82], [80, 42.4, 1], [98, 43.6, 1.05], [112, 44.8, 1], [121, 45.8, 0.9], [131, 47, 0.45]]);
  const neon = { id: "neon", age: "jeune adulte", S: 0.0128, c: [88, 50], ame: COPAIN, taille: [0.44, 0.48], ombre: [1.5, 0.6], net: 0.5, maille: [30, 22], lueur: "#9fe6ff", neon: "#2f9dff", brille: 0.16, eteint: "#50606e",
    gestes: GESTES.neon,
    vivre: VIVRE.neon,
    museau: 7, peau: [34, 28, 112, 44],
    profil: [[38, 45.6, 53.8, 0.36], [48, 43.4, 55.8, 0.44], [60, 39.6, 60, 0.52], [74, 36, 63.8, 0.56], [88, 34.2, 65, 0.58], [102, 34.6, 64.2, 0.62], [114, 36.8, 62.2, 0.66], [125, 40.4, 59.2, 0.72], [136.5, 45.8, 54.8, 0.8]],
    fond: (g, { deg }) => deg(g, [0, 33, 0, 66], [[0, "#3a474c"], [0.16, "#5d7075"], [0.34, "#a9bcb8"], [0.56, "#eef2ea"], [0.8, "#fffaf4"], [1, "#e9ece6"]]),
    pigments: ["rgba(150,190,190,1)", "rgba(246,214,200,1)", "rgba(170,180,150,1)", "rgba(220,230,240,1)"], pres: ["rgba(240,170,160,1)", "rgba(200,220,226,1)"], loin: ["rgba(200,230,240,1)", "rgba(250,226,206,1)", "rgba(236,240,232,1)"],
    voile: [[226, 222, 214], [226, 236, 238], [234, 244, 248], [248, 250, 248], [255, 246, 232]], rayon: "#ffffff", rayonA: 0.7, sec: "#7f98a6", plein: 0, verre: 0.5, pli: [150, 180, 196],
    ecailles: [48, 114, 34, 64, "#56664f", "#ffffff", 4.6], cil: "#1e2a3a", iris: "#3f8fc8", oeil: [124.4, 47.9], paupiere: "#93a497", oeilT: 0.82, nez: [136, 50.2], bouche: [136.5, 50.4, 4.3], trait: 0.9, rond: 2, levre: "#6a4a48", joue: [121, 55.2, 5],
    motif(g, O, R) {
      /* rouge de l'arrière : il naît sous le milieu du corps et remonte tout entier sur la base de la queue */
      flou(g, [30, 40, 84, 34], 2.2, (q) => { q.fillStyle = "#e2303a"; q.fill(new Path2D("M95 56C86 51 70 48 58 45.4Q48 43.6 30 42L30 60Q46 57 57 59.4Q68 61.8 78 61.2Q92 60 95 56Z")); });
      flou(g, [30, 42, 70, 18], 1.6, (q) => trait(q, "M86 55Q64 51 40 48.8", "#ff7a62", 2.6, 0.75));
      /* ombre fine sous la bande, puis la bande : bleu profond au bord, électrique au cœur */
      RUBAN(g, BN.map(([x, y, e]) => [x, y + 0.5, e]), "#123a86", 4.5, 0.5); RUBAN(g, BN, "#1766d6", 3.9); RUBAN(g, BN.map(([x, y, e]) => [x, y - 0.5, e]), "#23a4ff", 2.5); RUBAN(g, BN.map(([x, y, e]) => [x, y - 1, e]), "#8ff0ff", 1);
    },
    lumiere(g, O, ton) { RUBAN(g, BN, ton(0), 3.8); },
    dessus(g, O, R) {
      ouie(g, "M113.5 38Q107.5 49 114 61", "#8c9a96", "#ffffff"); flou(g, [44, 30, 80, 14], 1.4, (q) => trait(q, "M52 40.6Q86 34.5 114 38.6", "#e4ecc8", 2.2, 0.55));
      for (let i = 0; i < 26; i++) { const x = 62 + R() * 56, y = suit(BN)(x)[0] + (R() - 0.5) * 5; g.globalAlpha = 0.85; g.fillStyle = "#e6fbff"; g.beginPath(); g.arc(x, y, 0.28 + 0.4 * R(), 0, 7); g.fill(); } g.globalAlpha = 1;
      g.fillStyle = "#ffdc86"; [[74, 57.5, 1.4], [99, 56, 1.3]].forEach((q) => etoile(g, ...q)); joue(g, 121, 55.2, "255,110,110", 5);
    },
    nageoires: [
      { nom: "caud", pied: [[40.5, 45.8], [40.5, 53.8]], rayons: [[0, 144, 30, 0.1], [0.16, 152, 33, 0.06], [0.36, 167, 21, 0.02], [0.5, 180, 14, 0], [0.64, 193, 21, -0.02], [0.84, 208, 33, -0.06], [1, 216, 30, -0.1]], n: 14, lobes: 7, creux: 0.03, coin: 0.16, vie: [0.3, 1.5, 0.4, 1.3, 0.06], volume: [0.16, 3], voile: [[230, 138, 124], [232, 226, 222], [236, 242, 244], [250, 250, 248], [255, 246, 232]], nu: 16, nv: 7 },
      { nom: "dos", dos: [85, 73], rayons: [[0, 108, 16, 0.06], [0.2, 112, 23, 0.1], [0.55, 126, 22, 0.1], [1, 150, 13, 0.02]], n: 9, lobes: 4, creux: 0.04, pointe: 1, vie: [0.12, 1.3, -1.8, 1.3, 0.05], nu: 10, nv: 6 },
      { nom: "corne", dos: [53.5, 49.5], rayons: [[0, 128, 6, 0.1], [0.5, 142, 9, 0.16], [1, 160, 7, 0.1]], n: 3, lobes: 1, creux: 0, coin: 0.3, vie: [0.1, 1, -0.5, 1.3, 0.05], nu: 5, nv: 4, trait: 0.5, or: 0.6 },
      { nom: "anale", bas: [77, 52], rayons: [[0, 256, 15, -0.04], [0.14, 250, 20, -0.08], [0.5, 238, 14, -0.06], [1, 218, 8, 0]], n: 14, lobes: 6, creux: 0.04, pointe: 1, vie: [0.13, 1.3, -2.6, 1.35, 0.05, 1.6], nu: 14, nv: 6 },
      { nom: "ventre", paire: 1, pied: [[94, 64.2], [89.5, 64.6]], z: 0.045, rayons: [[0, 256, 12, -0.04], [0.4, 246, 17, -0.08], [1, 226, 11, 0]], n: 5, lobes: 5, creux: 0.03, coin: 0.2, ecart: 0.24, decale: 1.3, vie: [0.14, 1.3, -0.8, 1.3, 0.05], nu: 6, nv: 5 },
      { nom: "pect", paire: 1, bombe: 1.4, pied: [[108.5, 51.5], [107.2, 57]], rayons: [[0, 166, 13, -0.02], [0.35, 184, 18, -0.03], [0.7, 206, 17, -0.02], [1, 226, 11, 0]], n: 9, lobes: 9, creux: 0.03, coin: 0.2, ecart: 0.66, vie: [0.4, 1.1, -1.1, 1, 0.05], or: 0.5, trait: 0.5, nu: 10, nv: 6 },
    ] };

  /* ---------- TÉTRA CARDINAL (Paracheirodon axelrodi) : adulte, posé, il tient son cap et aime les rayons de lumière. Bande turquoise du museau à la
     queue, rouge cardinal sur toute la moitié basse ---------- */
  const CAPITAINE = { ...FIER, sourire: 0.75, tour: 1.55, vit: [0.23, 0.29], onde: 1.8, souple: 0.075, rame: 3.4, vif: 0.5, oeilv: 3, clin: 0.45, entre: [3, 6.4], repos: [0.5, -0.8, 0.12, 0.15], duree: 6,
    /* il se redresse, nous salue d'un signe de tête, et sa bande s'éclaire */
    geste(a, G, { entre, f, K }) { const la = entre(0.1, 1, 5, 6, G), sa = entre(1.3, 1.8, 2.2, 2.8, G); a.face = 0.6 * la; a.z = 0.28 * la; a.pk = 5; a.pt = 0.1 * la - 0.34 * sa; a.ouvre = 0.9 * la; a.paup = sa > 0.4 ? [-0.14, -0.24, 0, 0.5] : [0.5, -0.78, 0.12, 0.25]; a.reg = [0.1, 0.05]; a.mine = "content"; a.neon = [0.2 + 0.7 * entre(2.6, 3.4, 4.6, 5.4, G), 0, 1.1, 0]; if (G > 3.2 && !f.dit) (f.dit = 1), K.emote(f, "star"); } };
  const BC = lignes([[49, 45.6, 0.2], [57, 44, 0.66], [69, 42.8, 0.94], [84, 42.6, 1.02], [100, 43.4, 1.04], [114, 44.8, 1], [124, 46.2, 0.9], [136, 48.4, 0.5]]);
  const cardinal = { id: "cardinal", age: "adulte", S: 0.0128, c: [88, 50], ame: CAPITAINE, taille: [0.5, 0.55], ombre: [1.5, 0.6], net: 0.5, maille: [30, 22], lueur: "#a6fff2", neon: "#35e0e6", brille: 0.14, eteint: "#5c6a70",
    gestes: GESTES.cardinal,
    vivre: VIVRE.cardinal,
    museau: 7.5, peau: [32, 24, 114, 50],
    profil: [[37, 45.4, 54.4, 0.36], [48, 43.2, 56.4, 0.46], [60, 39.4, 60.4, 0.54], [74, 36, 63.8, 0.6], [88, 34.4, 65.2, 0.63], [102, 34.8, 64.6, 0.65], [115, 37, 62.6, 0.68], [126, 40.8, 59.8, 0.72], [138, 46, 55.4, 0.8]],
    fond: (g, { deg }) => deg(g, [0, 33, 0, 67], [[0, "#4a423e"], [0.15, "#75695f"], [0.3, "#a3968a"], [0.42, "#d3262f"], [0.68, "#e8332f"], [0.77, "#f4705c"], [0.86, "#fff0e6"], [1, "#fff6f0"]]),
    pigments: ["rgba(230,50,60,1)", "rgba(255,120,90,1)", "rgba(190,30,60,1)", "rgba(255,190,160,1)"], pres: ["rgba(230,60,60,1)", "rgba(255,150,110,1)"], loin: ["rgba(255,190,160,1)", "rgba(250,220,210,1)", "rgba(240,130,120,1)"],
    voile: [[226, 150, 136], [240, 218, 208], [246, 238, 232], [252, 248, 242], [255, 246, 230]], rayon: "#fff6ee", rayonA: 0.65, sec: "#b0404a", plein: 0, verre: 0.5, pli: [206, 160, 150],
    ecailles: [46, 116, 31, 66, "#7c1f34", "#ffc8b0", 4.6], cil: "#2a1830", iris: "#c88a34", oeil: [125.8, 48.3], paupiere: "#a08c86", oeilT: 0.8, nez: [137.6, 50.5], bouche: [138, 50.8, 4.5], trait: 0.9, rond: 2, levre: "#6e1f2c", joue: [122, 56, 5.2],
    motif(g, O, R) {
      /* ventre blanc nacré, menton clair */
      flou(g, [84, 56, 58, 18], 2.4, (q) => { q.fillStyle = "#fff4ec"; q.fill(new Path2D("M130 58.6Q112 63.4 90 63Q100 71 122 69L140 60Z")); });
      /* museau et menton argentés : le rouge naît derrière l'œil, à l'ouïe */
      flou(g, [108, 44, 38, 26], 2, (q) => { q.fillStyle = "#f0d8ce"; q.globalAlpha = 0.9; q.fill(new Path2D("M142 49L126 51Q119 54 117 61L118 70L144 66Z")); });
      RUBAN(g, BC.map(([x, y, e]) => [x, y + 0.6, e]), "#0d2f70", 5, 0.5); RUBAN(g, BC, "#0f7fd0", 4.4); RUBAN(g, BC.map(([x, y, e]) => [x, y - 0.5, e]), "#22cfe0", 3.1); RUBAN(g, BC.map(([x, y, e]) => [x, y - 1.2, e]), "#b6fff0", 1.25);
    },
    lumiere(g, O, ton) { RUBAN(g, BC, ton(0), 4.3); },
    dessus(g, O, R) {
      ouie(g, "M114.5 38Q108 49.5 115.5 61.4", "#8a2438", "#ffd6c4"); flou(g, [44, 26, 80, 14], 1.4, (q) => trait(q, "M54 41.4Q86 34.8 114 38.8", "#e9dfe2", 2.2, 0.5));
      for (let i = 0; i < 34; i++) { const x = 52 + R() * 72, y = suit(BC)(x)[0] + (R() - 0.5) * 6.4; g.globalAlpha = 0.85; g.fillStyle = "#e8fffb"; g.beginPath(); g.arc(x, y, 0.28 + 0.42 * R(), 0, 7); g.fill(); } g.globalAlpha = 1;
      g.fillStyle = "#ffd98a"; [[72, 54.4, 1.4], [88, 58.6, 1.2], [101, 53.4, 1.4]].forEach((q) => etoile(g, ...q)); joue(g, 122, 56, "255,70,80", 5.2);
    },
    nageoires: [
      { nom: "caud", pied: [[39.5, 45.2], [39.5, 54.6]], rayons: [[0, 142, 32, 0.1], [0.16, 150, 37, 0.06], [0.36, 166, 24, 0.02], [0.5, 180, 16, 0], [0.64, 194, 24, -0.02], [0.84, 210, 37, -0.06], [1, 218, 32, -0.1]], n: 14, lobes: 7, creux: 0.03, coin: 0.16, vie: [0.28, 1.5, 0.4, 1.15, 0.06], volume: [0.18, 3], voile: [[216, 44, 46], [238, 168, 154], [246, 232, 226], [252, 246, 240], [255, 246, 230]], nu: 16, nv: 8 },
      { nom: "dos", dos: [92, 78], rayons: [[0, 106, 18, 0.06], [0.2, 110, 27, 0.1], [0.55, 124, 26, 0.1], [1, 150, 15, 0.02]], n: 10, lobes: 5, creux: 0.04, pointe: 1, vie: [0.12, 1.3, -1.8, 1.25, 0.05], voile: [[150, 136, 126], [220, 206, 198], [242, 234, 230], [252, 246, 240], [255, 246, 230]], nu: 11, nv: 7 },
      { nom: "corne", dos: [54, 49.5], rayons: [[0, 128, 7, 0.1], [0.5, 142, 10, 0.16], [1, 160, 8, 0.1]], n: 3, lobes: 1, creux: 0, coin: 0.3, vie: [0.1, 1, -0.5, 1.3, 0.05], nu: 5, nv: 4, trait: 0.5, or: 0.6 },
      { nom: "anale", bas: [78, 51], rayons: [[0, 256, 18, -0.04], [0.14, 250, 24, -0.08], [0.5, 238, 16, -0.06], [1, 218, 9, 0]], n: 16, lobes: 7, creux: 0.04, pointe: 1, vie: [0.13, 1.3, -2.6, 1.3, 0.05, 1.6], nu: 15, nv: 6 },
      { nom: "ventre", paire: 1, pied: [[95, 64.2], [90, 64.5]], z: 0.05, rayons: [[0, 256, 14, -0.04], [0.4, 246, 20, -0.08], [1, 226, 12, 0]], n: 6, lobes: 6, creux: 0.03, coin: 0.2, ecart: 0.24, decale: 1.3, vie: [0.14, 1.3, -0.8, 1.25, 0.05], nu: 6, nv: 5 },
      { nom: "pect", paire: 1, bombe: 1.4, pied: [[109, 52.5], [107.6, 58.5]], rayons: [[0, 166, 14, -0.02], [0.35, 184, 20, -0.03], [0.7, 206, 19, -0.02], [1, 226, 12, 0]], n: 10, lobes: 10, creux: 0.03, coin: 0.2, ecart: 0.66, vie: [0.4, 1.1, -1.1, 1, 0.05], voile: [[238, 150, 138], [246, 210, 200], [250, 236, 230], [254, 248, 242], [255, 246, 230]], or: 0.5, trait: 0.5, nu: 11, nv: 6 },
    ] };

  /* ---------- DANIO ZÉBRÉ (Danio rerio) : jeune, sportif, toujours en haut et en mouvement. Long et fin, rayures bleu nuit et lignes d'or ---------- */
  const SPORTIF = { ...VIF, rameur: 0, sourire: 1, tour: 2.4, vit: [0.36, 0.46], onde: 2.6, souple: 0.1, rame: 4.4, vif: 1, oeilv: 9, clin: 0.2, entre: [1.5, 3.8], repos: [0.76, -0.88, 0.06, 0.08], duree: 4.8, calme: null,
    /* il trépigne : on joue ? on joue ? */
    geste(a, G, { entre, f, K }) { const la = entre(0, 0.4, 4, 4.8, G), tr = entre(0.4, 0.6, 3.6, 4, G), b = Math.abs(Math.sin(G * 6.5)); a.face = 0.7 * la; a.z = 0.3 * la; a.pk = 16; a.y = 0.1 * tr * b; a.rl = 0.16 * tr * Math.sin(G * 6.5); a.pt = 0.08 * tr * b; a.ouvre = 0.6 * tr; a.reg = [0.15 * Math.sin(G * 3), 0.1]; a.mine = G < 0.5 ? "surpris" : "rieur"; if (G > 1.8 && !f.dit) (f.dit = 1), K.emote(f, "note"); } };
  const DPR = [[35, 46.6, 53.6, 0.42], [48, 44.4, 55.8, 0.48], [62, 41.4, 59.6, 0.54], [78, 38.6, 62.8, 0.58], [94, 37.2, 63.8, 0.6], [108, 37.6, 62.8, 0.62], [120, 39.8, 60.4, 0.66], [131, 43, 57.4, 0.72], [141.5, 47.2, 53.4, 0.82]];
  const rayes = (x0, x1, pas = 30) => { const P = suit(DPR); return [-0.76, -0.4, -0.03, 0.34, 0.7].map((h, k) => { const L = []; for (let i = 0; i <= pas; i++) { const x = x0 + ((x1 - x0) * i) / pas, [a, b] = P(x), m = (a + b) / 2, e = (b - a) / 2, t = i / pas; L.push([x, m + e * h * 0.86 - 0.4, 0.05 * e * (t > 0.9 ? 1 - (t - 0.9) * 7 : 1)]); } return L; }); };
  const danio = { id: "danio", age: "jeune", S: 0.0124, c: [89, 50], ame: SPORTIF, taille: [0.56, 0.62], ombre: [1.6, 0.55], net: 0.5, maille: [32, 20], lueur: "#fff0a8", raye: "#22409a",
    gestes: GESTES.danio,
    vivre: VIVRE.danio,
    museau: 6.5, peau: [30, 30, 118, 42], profil: DPR,
    fond: (g, { deg }) => deg(g, [0, 36, 0, 65], [[0, "#8f8a52"], [0.16, "#c4b876"], [0.34, "#f3e3a6"], [0.58, "#fdf3cf"], [0.8, "#fffaf0"], [1, "#eef0ee"]]),
    pigments: ["rgba(246,206,110,1)", "rgba(170,190,220,1)", "rgba(255,232,170,1)", "rgba(190,176,120,1)"], pres: ["rgba(120,140,210,1)", "rgba(250,214,130,1)"], loin: ["rgba(255,232,180,1)", "rgba(190,206,240,1)", "rgba(250,244,220,1)"],
    voile: [[236, 216, 150], [240, 226, 176], [246, 238, 206], [252, 248, 232], [255, 240, 200]], rayon: "#fffdf0", rayonA: 0.65, sec: "#8a8450", plein: 0, verre: 0.34, pli: [200, 190, 130],
    ecailles: [44, 116, 36, 64, "#8a7c3c", "#fffbe6", 4.2], cil: "#20264a", iris: "#b88a2e", oeil: [128.8, 49], paupiere: "#dccf98", oeilT: 0.72, nez: [141, 49.8], bouche: [141.5, 50, 4.6], trait: 0.85, rond: 2, levre: "#7a5040", joue: [125, 55, 5],
    /* deux paires de barbillons au coin de la bouche, comme le vrai */
    poils: { coin: [136.6, 53.4], fin: 0.0062, encre: "#d9b25e", barbes: [[[0, 0, -0.008], [0.002, -0.032, 0.008], [-0.014, -0.058, 0.014], [-0.042, -0.08, 0.018]], [[0.036, 0.016, -0.01], [0.044, -0.008, 0.002], [0.042, -0.028, 0.008], [0.032, -0.044, 0.01]]] },
    motif(g, O, R) { /* entre les rayures : fines lignes d'or */ rayes(38, 117).forEach((L) => RUBAN(g, L.map(([x, y, e]) => [x, y - 3.1 * e, e]), "#f2b93e", 0.62, 0.8)); flou(g, [104, 44, 18, 20], 2, (q) => { q.fillStyle = "#8f9be0"; q.globalAlpha = 0.5; q.beginPath(); q.ellipse(112, 52, 5, 6, 0, 0, 7); q.fill(); }); },
    rayures(g) { rayes(35, 118).forEach((L) => RUBAN(g, L, "#000", 1.9, 0.62)); },
    dessus(g, O, R) { ouie(g, "M117.5 40Q112 50 118 60.5", "#8a86a0", "#fffdf2"); flou(g, [50, 32, 70, 12], 1.2, (q) => trait(q, "M58 42.6Q90 36.6 116 40", "#fff6cf", 1.8, 0.6)); for (let i = 0; i < 26; i++) { g.globalAlpha = 0.7; g.fillStyle = i % 3 ? "#b9c8ff" : "#fff3b8"; g.beginPath(); g.arc(46 + R() * 70, 42 + R() * 17, 0.25 + 0.35 * R(), 0, 7); g.fill(); } g.globalAlpha = 1; joue(g, 125, 55, "255,120,90", 5); },
    nageoires: [
      { nom: "caud", pied: [[37.5, 46.6], [37.5, 53.6]], rayons: [[0, 146, 30, 0.1], [0.16, 153, 34, 0.06], [0.36, 167, 23, 0.02], [0.5, 180, 16, 0], [0.64, 193, 23, -0.02], [0.84, 207, 34, -0.06], [1, 214, 30, -0.1]], n: 14, lobes: 7, creux: 0.03, coin: 0.16, vie: [0.32, 1.5, 0.4, 1.4, 0.06], volume: [0.16, 3], bandeU: [[0.13, 0.042, 0, 0.8, 0.93], [0.32, 0.04, 0, 0.8, 0.93], [0.5, 0.036, 0, 0.8, 0.93], [0.68, 0.04, 0, 0.8, 0.93], [0.87, 0.042, 0, 0.8, 0.93]], nu: 16, nv: 8 },
      { nom: "dos", dos: [79, 64], rayons: [[0, 112, 14, 0.06], [0.25, 116, 22, 0.1], [0.6, 128, 21, 0.1], [1, 150, 12, 0.02]], n: 9, lobes: 5, creux: 0.04, pointe: 1, vie: [0.12, 1.3, -1.8, 1.4, 0.05], bandes: [[0.34, 0.5, "#4a579c", 0.35]], nu: 10, nv: 6 },
      { nom: "anale", bas: [76, 51], rayons: [[0, 256, 15, -0.04], [0.16, 250, 20, -0.08], [0.5, 238, 15, -0.06], [1, 220, 8, 0]], n: 14, lobes: 6, creux: 0.04, pointe: 1, vie: [0.13, 1.3, -2.6, 1.4, 0.05, 1.6], bandes: [[0.16, 0.29, "#33418f", 0.8], [0.42, 0.55, "#33418f", 0.8], [0.68, 0.81, "#33418f", 0.8]], nu: 15, nv: 7 },
      { nom: "ventre", paire: 1, pied: [[94, 63], [90, 63.2]], z: 0.045, rayons: [[0, 254, 10, -0.04], [0.4, 244, 14, -0.08], [1, 226, 9, 0]], n: 5, lobes: 5, creux: 0.03, coin: 0.2, ecart: 0.24, decale: 1.3, vie: [0.14, 1.3, -0.8, 1.35, 0.05], nu: 6, nv: 5 },
      { nom: "pect", paire: 1, bombe: 1.3, pied: [[112.5, 52], [111.4, 56.8]], rayons: [[0, 164, 15, -0.02], [0.35, 180, 21, -0.03], [0.7, 200, 19, -0.02], [1, 222, 11, 0]], n: 9, lobes: 9, creux: 0.03, coin: 0.2, ecart: 0.66, vie: [0.42, 1.1, -1.1, 1.05, 0.05], or: 0.5, trait: 0.5, nu: 10, nv: 6 },
    ] };

  /* ---------- RASBORA ARLEQUIN (Trigonostigma heteromorpha) : adulte, discipliné, chef de chorale du banc. Losange cuivré, triangle noir sous la dorsale ---------- */
  const CHORALE = { ...AMIE, sourire: 0.85, tour: 1.7, vit: [0.25, 0.31], onde: 1.9, souple: 0.07, rame: 3.2, vif: 0.6, oeilv: 3.6, clin: 0.5, entre: [2.8, 6], repos: [0.54, -0.8, 0.14, 0.15], duree: 5.8, calme: null,
    /* il bat la mesure de la tête, un, deux, trois, et nous donne le départ */
    geste(a, G, { entre, f, K }) { const la = entre(0.1, 0.9, 4.9, 5.8, G), me = entre(0.9, 1.1, 3.3, 3.6, G); a.face = 0.62 * la; a.z = 0.28 * la; a.pk = 8; a.pt = 0.18 * me * Math.sin((G - 0.9) * 7.9); a.rl = 0.09 * me * Math.sin((G - 0.9) * 3.95); a.ouvre = 0.8 * entre(3.3, 3.7, 4.5, 5.2, G); a.mine = G < 0.8 ? "curieux" : G < 3.5 ? "content" : "rieur"; a.reg = [0.1, 0.1]; if (G > 3.5 && !f.dit) (f.dit = 1), K.emote(f, "note"); } };
  const rasbora = { id: "rasbora", age: "adulte", S: 0.0128, c: [88, 50], ame: CHORALE, taille: [0.46, 0.5], ombre: [1.5, 0.6], net: 0.5, maille: [30, 22], lueur: "#ffcfa0",
    gestes: GESTES.rasbora,
    vivre: VIVRE.rasbora,
    museau: 5, peau: [36, 20, 108, 58],
    profil: [[40, 45.4, 54, 0.36], [50, 43, 56.6, 0.43], [62, 38.6, 60.6, 0.48], [76, 33.6, 65.4, 0.52], [90, 31, 68, 0.55], [102, 32, 67, 0.57], [114, 36.2, 64.4, 0.6], [125, 41.6, 60.6, 0.65], [136, 48, 54.4, 0.78]],
    fond: (g, { deg }) => deg(g, [0, 30, 0, 69], [[0, "#a85a3e"], [0.2, "#da7a54"], [0.5, "#f59a76"], [0.78, "#ffc9ae"], [1, "#fff0e4"]]),
    pigments: ["rgba(255,150,90,1)", "rgba(226,90,80,1)", "rgba(255,214,170,1)", "rgba(210,120,150,1)"], pres: ["rgba(240,110,70,1)", "rgba(255,180,120,1)"], loin: ["rgba(255,200,160,1)", "rgba(255,160,130,1)", "rgba(250,220,200,1)"],
    voile: [[236, 110, 76], [244, 124, 84], [250, 158, 116], [254, 214, 184], [255, 238, 214]], rayon: "#fff4e6", rayonA: 0.6, sec: "#b8503a", plein: 0, verre: 0.22, pli: [220, 90, 66],
    ecailles: [50, 116, 28, 69, "#a8452f", "#ffe2c8", 5], cil: "#3a1c28", iris: "#b85a2c", oeil: [124.2, 49.4], paupiere: "#dd8260", oeilT: 0.78, nez: [135.4, 50.9], bouche: [136, 51.3, 4.4], trait: 0.9, rond: 2, levre: "#7c3026", joue: [119, 57.4, 4.8],
    motif(g, O, R) {
      /* l'habit d'arlequin : un coin bleu nuit, haut sous la dorsale, en pointe vers la queue, ourlé de cuivre clair */
      const q = new Path2D("M81.5 39.6C83.6 46.5 86 55.5 89.4 63.4C80 56.4 64 52.4 45 50.9Q43.8 50.1 45 49.3C58 48 70.5 44.4 81.5 39.6Z");
      flou(g, [38, 28, 62, 44], 2.6, (h) => { h.lineWidth = 6; h.strokeStyle = "#ffc08c"; h.globalAlpha = 0.75; h.stroke(q); });
      g.fillStyle = deg(g, [90, 0, 44, 0], [[0, "#2b2350"], [0.5, "#1e1a3c"], [1, "#3a2340"]]); g.fill(q);
      g.save(); g.clip(q); flou(g, [44, 34, 52, 32], 2, (h) => trait(h, "M81 44.4Q70 48 52 49.7", "#6d6ad0", 2.6, 0.7)); g.restore();
    },
    dessus(g, O, R) { ouie(g, "M111.5 36.5Q104.5 49.5 112 62.6", "#a8503c", "#ffe6d2"); flou(g, [52, 22, 64, 18], 1.6, (q) => trait(q, "M62 40.4Q86 32.2 110 36.2", "#ffd9a8", 2.8, 0.6)); g.fillStyle = "#ffd98a"; [[78.5, 46, 1.2], [71, 49.4, 1], [100, 57, 1.4], [97, 41, 1.3]].forEach((q) => etoile(g, ...q)); joue(g, 119, 57.4, "255,80,90", 4.8); },
    nageoires: [
      { nom: "caud", pied: [[42.5, 44.8], [42.5, 54.4]], rayons: [[0, 144, 29, 0.1], [0.16, 152, 34, 0.06], [0.36, 167, 22, 0.02], [0.5, 180, 15, 0], [0.64, 193, 22, -0.02], [0.84, 208, 34, -0.06], [1, 216, 29, -0.1]], n: 14, lobes: 7, creux: 0.03, coin: 0.16, vie: [0.28, 1.5, 0.4, 1.15, 0.06], volume: [0.18, 3], voile: [[238, 104, 66], [248, 206, 184], [250, 234, 222], [254, 246, 238], [255, 240, 216]], bandeU: [[0.1, 0.11, "#ee6a34", 0.85, 0.8], [0.9, 0.11, "#ee6a34", 0.85, 0.8]], nu: 16, nv: 8 },
      { nom: "dos", dos: [86, 70], rayons: [[0, 104, 18, 0.06], [0.2, 110, 28, 0.1], [0.55, 126, 26, 0.1], [1, 152, 14, 0.02]], n: 10, lobes: 5, creux: 0.04, pointe: 1, vie: [0.12, 1.3, -1.8, 1.2, 0.05], nu: 11, nv: 7 },
      { nom: "anale", bas: [75, 56], rayons: [[0, 258, 16, -0.04], [0.18, 250, 23, -0.08], [0.55, 236, 18, -0.06], [1, 216, 10, 0]], n: 11, lobes: 5, creux: 0.04, pointe: 1, vie: [0.13, 1.3, -2.2, 1.25, 0.05, 1.6], voile: [[240, 136, 98], [248, 196, 168], [250, 230, 216], [254, 244, 234], [255, 240, 216]], verre: 0.4, nu: 12, nv: 7 },
      { nom: "ventre", paire: 1, pied: [[92.5, 66.8], [87.5, 67]], z: 0.05, rayons: [[0, 256, 14, -0.04], [0.4, 246, 20, -0.08], [1, 226, 12, 0]], n: 6, lobes: 6, creux: 0.03, coin: 0.2, ecart: 0.24, decale: 1.3, vie: [0.14, 1.3, -0.8, 1.2, 0.05], voile: [[240, 136, 98], [248, 196, 168], [250, 230, 216], [254, 244, 234], [255, 240, 216]], verre: 0.4, nu: 6, nv: 5 },
      { nom: "pect", paire: 1, bombe: 1.4, pied: [[106, 52], [104.6, 58.4]], rayons: [[0, 166, 14, -0.02], [0.35, 184, 20, -0.03], [0.7, 206, 19, -0.02], [1, 226, 12, 0]], n: 10, lobes: 10, creux: 0.03, coin: 0.2, ecart: 0.66, vie: [0.4, 1.1, -1.1, 1, 0.05], voile: [[244, 150, 110], [250, 186, 150], [252, 214, 188], [255, 236, 216], [255, 240, 216]], verre: 0.34, or: 0.5, trait: 0.5, nu: 11, nv: 6 },
    ] };

  /* ---------- RASBORA GALAXIE (Danio margaritatus) : jeune adulte, rêveur et timide, dans les plantes du bas. Dos d'or, flancs bleu nuit semés
     de perles claires, nageoires rouges à bandes noires ---------- */
  const ASTRONOME = { ...AMIE, sourire: 0.7, tour: 1.7, vit: [0.22, 0.29], onde: 1.8, souple: 0.075, rame: 3.4, vif: 0.75, oeilv: 3, clin: 0.5, entre: [2.4, 5.6], repos: [0.6, -0.8, 0.18, 0.1], duree: 5.8, calme: null,
    /* intimidé, il se détourne un peu, puis ose nous regarder, et ses points s'éclairent */
    geste(a, G, { entre, f, K }) { const la = entre(0.1, 0.9, 4.9, 5.8, G), ti = entre(0.5, 1, 2, 2.6, G); a.face = (0.62 - 0.4 * ti) * la; a.z = 0.25 * la; a.pk = 7; a.rl = -0.12 * ti; a.pt = -0.1 * ti + 0.05 * la; a.mine = G < 0.5 ? "surpris" : G < 2.4 ? "timide" : "content"; if (G > 2.6) a.reg = [0.12, 0.08]; a.neon = [0.1 + 0.6 * entre(2.6, 3.4, 4.6, 5.4, G), 0, 1.1, 0]; if (G > 3 && !f.dit) (f.dit = 1), K.emote(f, "star"); } };
  /* les taches : relevées une à une sur la photo d'un vrai mâle, [x, y, longueur, largeur, angle°, courbure]. Rondes, ovales, en tirets ou soudées, jamais deux
     pareilles ; fixes sur la peau. Rangées de la tête vers la queue = ordre d'allumage (garder moins de 66 taches : voir 0.985 dans le geste). */
  const POINTS = [[109.5, 44.6, 2.43, 1.32, 45, 0], [108.7, 49.2, 2.03, 1.88, 0, 0], [107, 53.1, 2.67, 1.48, 80, 0], [106.4, 43.7, 2.54, 1.17, 35, 0], [105.6, 47.7, 2.2, 2.05, 0, 0], [104.3, 52.6, 4.22, 1.97, 75, 0], [102.7, 43.1, 3.11, 1.02, 15, 0], [101.6, 47.2, 2.88, 2.58, 0, 0], [100.3, 52.5, 4.91, 2.76, 70, 0], [98.4, 44, 3.71, 2.22, 20, 0], [97.6, 56.9, 3.56, 2.58, 0, 0], [97, 48.6, 3.22, 2.76, 0, 0], [95.3, 54.1, 3.56, 2.58, 10, 0], [93.8, 46.2, 3.03, 2.58, 0, 0], [93.1, 51.1, 3.03, 2.58, 0, 0], [92.9, 57, 4.34, 2.95, 45, 0], [91.1, 44.2, 3.29, 1.72, -35, 0], [89.9, 53.3, 2.7, 2.4, 0, 0], [89.2, 48.5, 4.05, 1.88, 15, 0], [88.8, 57.2, 2.96, 2.58, 90, 0], [86.5, 51.9, 2.73, 2.58, 0, 0], [85.9, 46.1, 4.49, 1.88, 0, 0], [84.3, 43, 2.44, 1.02, 0, 0], [83.3, 56.8, 9.56, 1.88, -14, 1], [82.5, 49.9, 5.13, 2.05, 0, 0], [81.3, 53.4, 6.3, 1.72, 6, 0.4], [80.2, 45.9, 4.12, 2.4, -15, 0], [79.8, 42.6, 1.61, 1.4, 0, 0], [76.7, 43.8, 2.59, 2.22, 0, 0], [76.4, 49.7, 3.41, 2.95, 0, 0], [76.3, 54.8, 4.42, 2.95, 10, 0], [74.4, 58.6, 10.53, 2.22, 26, 0.3], [72.4, 47.4, 4.3, 2.22, -20, 0], [72.3, 52.8, 3.53, 3.14, 90, 0], [71.5, 44.1, 4.8, 1.17, -5, 0], [69.2, 51.2, 2.85, 2.4, 0, 0], [68.4, 55, 3.22, 2.4, 20, 0], [67.1, 58.9, 4.7, 2.58, 25, 0], [66.9, 48.2, 2.27, 2.05, 0, 0], [64.7, 53.1, 3.6, 2.4, 35, 0], [63.7, 47.5, 2.3, 2.22, 0, 0], [63.3, 57.4, 3.37, 2.05, 45, 0], [60.6, 53.5, 3.26, 2.95, 90, 0], [59.7, 48.1, 1.8, 1.8, 0, 0], [59.5, 58.4, 3.22, 2.76, 0, 0], [56.7, 55.2, 4.55, 1.64, -58, 0], [56.6, 46.5, 1.83, 1.48, 0, 0], [55.3, 51.5, 2.61, 1.88, 90, 0], [52.6, 47.8, 1.32, 1.32, 0, 0], [52, 55.2, 2.42, 2.05, 0, 0], [51.6, 51.6, 1.99, 1.64, 0, 0], [49.7, 48, 1.17, 1.17, 0, 0], [47.9, 51.1, 1.61, 1.4, 90, 0], [47, 54.6, 3.77, 1.88, -5, 0]];
  const perle = (g, [x, y, l, w, an, c], ep, encre) => { const d = Math.max(0.01, (l - w) / 2); g.save(); g.translate(x, y); g.rotate((an * PI) / 180); g.lineCap = "round"; g.lineWidth = ep * w; g.strokeStyle = encre; g.beginPath(); g.moveTo(-d, 0); g.quadraticCurveTo(0, 2 * c, d, 0); g.stroke(); g.restore(); };
  const galaxie = { id: "galaxie", age: "jeune adulte", S: 0.0134, c: [89, 50], ame: ASTRONOME, taille: [0.48, 0.52], ombre: [1.5, 0.6], net: 0.5, maille: [30, 22], lueur: "#fff3c8", neon: "#ffe9a8", brille: 0.1, eteint: "#34406a",
    gestes: GESTES.galaxie,
    vivre: VIVRE.galaxie,
    museau: 6, peau: [38, 24, 102, 52],
    profil: [[43, 45.4, 54.8, 0.4], [53, 43, 57.4, 0.49], [66, 38.6, 61.6, 0.57], [80, 35.2, 65.2, 0.63], [93, 34.2, 66.4, 0.66], [105, 35.4, 65.2, 0.68], [116, 38.4, 63, 0.7], [126, 42.4, 60.2, 0.73], [135.5, 47.8, 55.2, 0.84]],
    fond: (g, { deg }) => deg(g, [0, 33, 0, 68], [[0, "#7f7a3c"], [0.13, "#a3985a"], [0.27, "#4a5c72"], [0.46, "#26356c"], [0.68, "#2f4684"], [0.82, "#d2643c"], [1, "#f6a878"]]),
    pigments: ["rgba(70,100,190,1)", "rgba(36,46,110,1)", "rgba(110,120,200,1)", "rgba(60,150,180,1)"], pres: ["rgba(220,60,50,1)", "rgba(250,130,80,1)"], loin: ["rgba(255,150,110,1)", "rgba(240,90,70,1)", "rgba(255,206,170,1)"],
    voile: [[206, 52, 46], [226, 66, 52], [240, 92, 68], [252, 170, 140], [255, 226, 204]], rayon: "#ffe6d4", rayonA: 0.5, sec: "#8e2a30", plein: 0, verre: 0.16, pli: [160, 34, 44],
    ecailles: [50, 112, 32, 66, "#1a2450", "#9ab0e6", 4.6], cil: "#1a1a38", iris: "#c89a3a", oeil: [123.6, 49.4], paupiere: "#8d8148", oeilT: 0.8, nez: [135, 51.1], bouche: [135.5, 51.5, 4], trait: 0.9, rond: 2, levre: "#8e2a2a", joue: [118.6, 57, 4.8],
    motif(g, O, R) {
      /* visage doré, gorge rouge, fondus dans le bleu nuit */
      flou(g, [100, 24, 42, 52], 3.6, (q) => { q.fillStyle = "#837a42"; q.fill(new Path2D("M116 31Q111 44 117 52L142 54L142 31Z")); q.fillStyle = "#c79a86"; q.beginPath(); q.ellipse(114.5, 53, 5, 6.5, 0.2, 0, 7); q.fill(); q.fillStyle = "#e0583e"; q.fill(new Path2D("M108 60Q122 58 140 55.4L140 72L100 72Q102 65 108 60Z")); });
    },
    lumiere(g, O, ton) { POINTS.forEach((p, i) => perle(g, p, 1, ton(i / (POINTS.length - 1)))); },
    dessus(g, O, R) {
      POINTS.forEach((p) => { const [x, y, l, w, an, c] = p, haut = (q) => [x - 0.05 * w, y - q * w, l, w, an, c]; perle(g, p, 1.3, "rgba(12,18,48,.5)"); perle(g, p, 1, "#d69a50"); perle(g, haut(0.06), 0.74, "#f2c67f"); perle(g, haut(0.14), 0.36, "#ffeabb"); });
      ouie(g, "M113 38Q106.5 49.5 113.5 62.4", "#6a3a3c", "#ffdca8"); flou(g, [50, 26, 66, 14], 1.4, (q) => trait(q, "M62 41Q86 35 110 38", "#ffe49a", 2, 0.6)); joue(g, 118.6, 57, "255,80,70", 4.8);
    },
    nageoires: [
      { nom: "caud", pied: [[45.5, 44.6], [45.5, 55]], rayons: [[0, 146, 27, 0.1], [0.16, 153, 31, 0.06], [0.36, 168, 23, 0.02], [0.5, 180, 19, 0], [0.64, 192, 23, -0.02], [0.84, 207, 31, -0.06], [1, 214, 27, -0.1]], n: 13, lobes: 7, creux: 0.03, coin: 0.18, vie: [0.28, 1.5, 0.4, 1.15, 0.06], volume: [0.18, 3], voile: [[176, 60, 52], [240, 196, 184], [248, 234, 228], [254, 246, 240], [255, 226, 204]], bandeU: [[0.15, 0.12, "#e23a2e", 0.95, 0.86], [0.85, 0.12, "#e23a2e", 0.95, 0.86], [0.3, 0.04, "#2a1a34", 0.85, 0.72], [0.7, 0.04, "#2a1a34", 0.85, 0.72], [0.045, 0.03, "#2a1a34", 0.6, 0.6], [0.955, 0.03, "#2a1a34", 0.6, 0.6]], nu: 16, nv: 8 },
      { nom: "dos", dos: [83, 66], rayons: [[0, 106, 15, 0.06], [0.2, 112, 23, 0.1], [0.55, 126, 23, 0.1], [1, 150, 14, 0.02]], n: 9, lobes: 5, creux: 0.04, pointe: 1, vie: [0.12, 1.3, -1.8, 1.2, 0.05], bandes: [[0.1, 0.22, "#2a1a34", 0.88], [0.54, 0.67, "#2a1a34", 0.88], [0.74, 0.97, "#fbeee4", 0.8]], nu: 10, nv: 7 },
      { nom: "anale", bas: [74, 54], rayons: [[0, 258, 14, -0.04], [0.18, 250, 21, -0.08], [0.55, 236, 18, -0.06], [1, 216, 11, 0]], n: 10, lobes: 5, creux: 0.04, pointe: 1, vie: [0.13, 1.3, -2.2, 1.25, 0.05, 1.6], bandes: [[0.1, 0.22, "#2a1a34", 0.88], [0.54, 0.67, "#2a1a34", 0.88], [0.74, 0.97, "#fbeee4", 0.8]], nu: 11, nv: 7 },
      { nom: "ventre", paire: 1, pied: [[91, 65.4], [86.5, 65.2]], z: 0.05, rayons: [[0, 256, 13, -0.04], [0.4, 246, 19, -0.08], [1, 226, 12, 0]], n: 6, lobes: 6, creux: 0.03, coin: 0.2, ecart: 0.24, decale: 1.3, vie: [0.14, 1.3, -0.8, 1.2, 0.05], bandes: [[0.3, 0.42, "#2a1a34", 0.8], [0.66, 0.78, "#2a1a34", 0.8]], nu: 6, nv: 5 },
      { nom: "pect", paire: 1, bombe: 1.4, pied: [[107.6, 52], [106.2, 58]], rayons: [[0, 166, 13, -0.02], [0.35, 184, 18, -0.03], [0.7, 206, 17, -0.02], [1, 226, 11, 0]], n: 9, lobes: 9, creux: 0.03, coin: 0.2, ecart: 0.66, vie: [0.4, 1.1, -1.1, 1, 0.05], voile: [[214, 190, 180], [236, 226, 220], [246, 240, 236], [252, 248, 244], [255, 240, 216]], verre: 0.5, or: 0.5, trait: 0.5, nu: 10, nv: 6 },
    ] };

  /* ---------- POISSON-HACHETTE (Carnegiella strigata) : ancien, digne, toujours juste sous la surface. Dos presque droit, ventre en lame de hache, nacre
     et marbrures, longues nageoires en ailes ---------- */
  const DOYENNE = { ...AMIE, sourire: 0.6, tour: 1.3, vit: [0.19, 0.24], onde: 1.5, souple: 0.045, rame: 3.6, vif: 0.45, oeilv: 2.2, clin: 0.75, entre: [3, 6.6], repos: [0.38, -0.76, 0.2, 0.15], duree: 6.2, calme: (a, t) => { a.y = 0.02 * Math.sin(t * 0.9); a.rl = 0.025 * Math.sin(t * 0.43); },
    /* elle bombe le ventre, se tourne pour faire voir sa nacre, et approuve */
    geste(a, G, { entre, f, K }) { const la = entre(0.1, 1.2, 5.1, 6.2, G), mo = entre(1.2, 2, 3.4, 4.2, G); a.face = 0.62 * la - 0.4 * mo; a.z = 0.3 * la; a.pk = 4; a.pt = 0.16 * mo; a.rl = -0.16 * mo; a.ouvre = 0.9 * la; a.paup = mo > 0.5 ? [-0.14, -0.26, 0.04, 0.6] : [0.42, -0.74, 0.16, 0.2]; a.reg = [0.1, 0.05]; a.mine = "content"; if (G > 3.6 && !f.dit) (f.dit = 1), K.emote(f, "star"); } };
  const hachette = { id: "hachette", age: "ancien", S: 0.0126, c: [87, 52], ame: DOYENNE, taille: [0.56, 0.6], ombre: [1.3, 0.5], net: 0.5, maille: [32, 24], lueur: "#f2fbff",
    gestes: GESTES.hachette,
    vivre: VIVRE.hachette,
    museau: 6, peau: [36, 28, 104, 66],
    profil: [[41, 41.4, 49.4, 0.38], [51, 39.4, 52.8, 0.34], [62, 37.4, 59.2, 0.28], [74, 36, 67.6, 0.23], [86, 35.6, 75.2, 0.2], [97, 35.8, 78.8, 0.195], [107, 36.8, 77.4, 0.21], [116, 38.6, 71, 0.27], [124, 41, 61.6, 0.38], [131.5, 43.8, 52.4, 0.6]],
    fond: (g, { deg }) => deg(g, [0, 35, 0, 78], [[0, "#5d4b38"], [0.13, "#94794f"], [0.25, "#cdb98e"], [0.42, "#dfe2da"], [0.66, "#c3d6e0"], [0.86, "#a9bfd6"], [1, "#8fa3c4"]]),
    pigments: ["rgba(200,216,236,1)", "rgba(250,226,206,1)", "rgba(226,206,236,1)", "rgba(190,226,222,1)"], pres: ["rgba(200,190,170,1)", "rgba(226,214,196,1)"], loin: ["rgba(220,232,244,1)", "rgba(250,232,214,1)", "rgba(206,220,230,1)"],
    voile: [[150, 124, 88], [196, 178, 146], [226, 222, 206], [246, 248, 244], [255, 240, 210]], rayon: "#ffffff", rayonA: 0.75, sec: "#7c8794", plein: 0, verre: 0.4, pli: [160, 172, 186],
    ecailles: [52, 112, 38, 82, "#8e9cac", "#ffffff", 5], cil: "#2c2830", iris: "#a8813c", oeil: [119.8, 47.6], paupiere: "#b3a68a", oeilT: 0.8, nez: [131.2, 47.2], bouche: [131.6, 47, 4.1], trait: 0.9, rond: 1.9, levre: "#5f4a44", joue: [117, 55.6, 5],
    motif(g, O, R) {
      /* nacre : reflets irisés en éventail, du coin de l'ouïe vers la lame du ventre */
      for (let i = 0; i < 15; i++) { const w = 0.28 * PI + (i / 14) * 0.62 * PI, c = ["#ffffff", "#f6dcec", "#d6f2ee", "#fff0cc"][i % 4]; flou(g, [44, 40, 80, 50], 1.3, (q) => trait(q, `M${106 + 8 * Math.cos(w)} ${50 + 8 * Math.sin(w)}L${106 + 42 * Math.cos(w)} ${50 + 33 * Math.sin(w)}`, c, 1.9, 0.62)); }
      /* marbrures : taches brunes fondues, rangées en biais comme sur les vraies, jamais des barres */
      [["M103 76Q98 67 88 60.4Q79 55 65 50.6", 3.3, 1], ["M112 71Q108 62 100 56Q94 51.6 86 48", 2.8, 2], ["M91 74Q83 66.4 74 59.6Q68 55.6 59 52.4", 2.4, 3], ["M78 69Q71 62 64 57.6Q58 54 50 51.4", 1.9, 4]].forEach(([d, l, n]) => {
        flou(g, [44, 40, 74, 48], 2.2, (q) => trait(q, d, "#6b543c", l * 1.3, 0.66)); const c = document.createElementNS("http://www.w3.org/2000/svg", "path"); c.setAttribute("d", d);
        const L = c.getTotalLength(), Q = hasard(n * 7); for (let t = 0; t <= L; t += 1.7) { const p = c.getPointAtLength(t); tache(g, Q, p.x + (Q() - 0.5) * l, p.y + (Q() - 0.5) * l, l * (0.34 + 0.3 * Q()), "rgba(56,40,30,1)", 0.5); }
      });
      /* la ligne sombre et son fil d'or, de l'ouïe à la queue */
      trait(g, "M110 46.2Q82 44.6 42 45.4", "#3c332e", 2.1, 0.85); trait(g, "M110 44Q82 42.4 44 43.4", "#ffe09a", 1.1, 0.9);
    },
    dessus(g, O, R) { ouie(g, "M109.5 39.5Q103 51 110 63.4", "#8a7c6e", "#ffffff"); for (let i = 0; i < 34; i++) { g.globalAlpha = 0.8; g.fillStyle = ["#ffffff", "#ffe9b8", "#dff6ff"][i % 3]; g.beginPath(); g.arc(64 + R() * 46, 50 + R() * 22, 0.3 + 0.45 * R(), 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = "#ffdc86"; [[96, 67, 1.5], [84, 54, 1.3], [104, 58, 1.3]].forEach((q) => etoile(g, ...q)); joue(g, 117, 55.6, "255,140,120", 5); },
    nageoires: [
      { nom: "caud", pied: [[43.5, 41], [43.5, 49.6]], rayons: [[0, 146, 25, 0.1], [0.16, 153, 29, 0.06], [0.36, 167, 20, 0.02], [0.5, 180, 14, 0], [0.64, 193, 20, -0.02], [0.84, 207, 29, -0.06], [1, 214, 25, -0.1]], n: 13, lobes: 7, creux: 0.03, coin: 0.16, vie: [0.26, 1.5, 0.4, 1.1, 0.06], volume: [0.16, 3], nu: 15, nv: 7 },
      { nom: "dos", dos: [66, 55.5], rayons: [[0, 112, 8, 0.06], [0.25, 118, 13, 0.1], [0.6, 132, 12, 0.1], [1, 152, 7, 0.02]], n: 8, lobes: 4, creux: 0.04, pointe: 1, vie: [0.12, 1.3, -1.8, 1.2, 0.05], nu: 9, nv: 6 },
      { nom: "anale", bas: [77, 46], rayons: [[0, 262, 8, -0.02], [0.14, 250, 14, -0.06], [0.5, 236, 11, -0.06], [1, 218, 7, 0]], n: 18, lobes: 9, creux: 0.05, vie: [0.13, 1.3, -3.2, 1.25, 0.05, 1.6], nu: 18, nv: 6 },
      { nom: "ventre", paire: 1, pied: [[89, 75.4], [86, 74.2]], z: 0.03, rayons: [[0, 250, 6, -0.02], [0.5, 240, 8, -0.04], [1, 226, 6, 0]], n: 3, lobes: 3, creux: 0.03, coin: 0.2, ecart: 0.24, decale: 1.3, vie: [0.14, 1.3, -0.8, 1.2, 0.05], nu: 4, nv: 4 },
      { nom: "pect", paire: 1, bombe: 1.2, pied: [[106.5, 50.5], [105, 57.5]], rayons: [[0, 138, 37, 0.1], [0.25, 149, 42, 0.12], [0.6, 167, 31, 0.08], [1, 194, 17, 0]], n: 10, lobes: 5, creux: 0.05, pointe: 1, coin: 0.16, ecart: 0.6, vie: [0.4, 1.3, -1.2, 1.1, 0.05], voile: [[176, 150, 112], [214, 200, 172], [232, 230, 216], [246, 248, 244], [255, 240, 210]], verre: 0.2, or: 0.9, trait: 0.8, nu: 13, nv: 9 },
    ] };

  Object.assign(AQ3.especes, { neon: ANIMAL(neon), cardinal: ANIMAL(cardinal), danio: ANIMAL(danio), rasbora: ANIMAL(rasbora), galaxie: ANIMAL(galaxie), hachette: ANIMAL(hachette) });
}
