/* ANIMAUX DE L'AQUARIUM, style « conte au lavis » (dosage choisi : la moitié) — construction d'après les vrais animaux.
   · Le corps suit le vrai profil de l'espèce (dos, ventre, largeur), sans raccord entre la tête et le reste.
   · Les nageoires POUSSENT du corps : leur base suit la ligne du dos, du ventre ou du flanc, et chaque rayon a sa direction et sa longueur
     (fiche : [place 0-1 le long de la base, angle en degrés, longueur, courbure] ; 0° = devant, 90° = haut, 180° = derrière).
     La toile est peinte dans le repère des rayons : ils partent tous de la base, se dédoublent vers le bord, comme les vrais.
   · Le mouvement part de la racine et arrive en retard au bout ; en virage, l'eau retient les voiles.
   · Nage : koï et combattant = ondulation du corps, puis de la queue ; clown = il rame avec ses nageoires de côté ;
     raie = vol, le bout des ailes en retard sur le milieu, l'aile qui descend plus vite qu'elle ne remonte.
   · Léger : un animal = le corps + TOUTES ses nageoires en un seul maillage + les deux yeux en un seul maillage, une texture commune (atlas
     1024 × 512, peinte par le code), et les mêmes programmes graphiques pour toutes les espèces.
   · Les nageoires sont rangées de l'arrière vers l'avant, une liste par côté regardé : elles ne se traversent plus et ne changent plus d'ordre.
   LAVIS.ANIMAL(fiche) → (K) => f, comme les espèces de especes-3d.js. Repère des dessins : tête à droite, y vers le bas.
   Mode d'emploi pour refaire une espèce : docs/poissons-lavis.md (inutile de relire ce fichier). */
{
  const SORTIE = "gl_FragColor = vec4( outgoingLight, diffuseColor.a );", k = 0.15, n = 0.5;
  const memo = (f) => { let v; return (K) => v || (v = f(K)); };
  /* ---------- pinceaux ---------- */
  const trait = (g, d, c, l, a = 1) => { g.save(); g.globalAlpha *= a; g.strokeStyle = c; g.lineWidth = l; g.lineCap = g.lineJoin = "round"; g.stroke(typeof d === "string" ? new Path2D(d) : d); g.restore(); };
  /* trait vivant : fin au bout, plein au milieu */
  const plume = (g, x0, y0, cx, cy, x1, y1, l, c, a = 1, pr = (t) => Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.92)) ** 0.7) => {
    const G = [], D = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), h = Math.hypot(dx, dy) || 1, w = (l * pr(t)) / 2; G.push([x - (dy / h) * w, y + (dx / h) * w]); D.unshift([x + (dy / h) * w, y - (dx / h) * w]); }
    g.save(); g.globalAlpha *= a; g.fillStyle = c; g.beginPath(); [...G, ...D].forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.restore();
  };
  const FIN = (t) => 1 - 0.8 * t;
  const etoile = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y - r); [[x + r, y], [x, y + r], [x - r, y], [x, y - r]].forEach(([a, b]) => g.quadraticCurveTo(x, y, a, b)); g.fill(); };
  const deg = (g, a, L) => { const d = g.createLinearGradient(...a); L.forEach((c) => d.addColorStop(c[0], c[1])); return d; };
  const rond = (g, x, y, r0, r1, L) => { const d = g.createRadialGradient(x, y, r0, x, y, r1); L.forEach((c) => d.addColorStop(c[0], c[1])); return d; };
  const hasard = (n) => { let s = n * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280), s / 233280); };
  const calque = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return c; };
  const tache = (g, R, x, y, r, c, a) => { g.save(); g.globalAlpha = a; g.fillStyle = rond(g, x, y, 0, r, [[0, c], [0.72, c], [0.9, c], [1, c.replace(/[\d.]+\)$/, "0)")]]); g.beginPath(); for (let i = 0; i <= 18; i++) { const t = (i / 18) * 6.283, q = r * (0.78 + 0.22 * R()); i ? g.lineTo(x + q * Math.cos(t), y + q * Math.sin(t)) : g.moveTo(x + q * Math.cos(t), y + q * Math.sin(t)); } g.closePath(); g.fill(); g.restore(); };

  /* flou portable et rapide : peint en tout petit, puis agrandi (Safari n'a pas ctx.filter) */
  const flou = (g, cad, r, f, mode) => { const [x, y, w, h] = cad, e = 1.5 / r, W = Math.max(4, Math.ceil(w * e)), H = Math.max(4, Math.ceil(h * e)), c = calque(W, H, (q) => { q.scale(W / w, H / h); q.translate(-x, -y); q.lineCap = q.lineJoin = "round"; f(q); }); g.save(); g.imageSmoothingEnabled = !0; g.imageSmoothingQuality = "high"; if (mode) g.globalCompositeOperation = mode; g.drawImage(c, x, y, w, h); g.restore(); };
  const PI = Math.PI, rgba = (c, a) => `rgba(${c.map((v) => Math.round(v)).join(",")},${a})`, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lisse = (a, b, x) => { const q = borne((x - a) / (b - a)); return q * q * (3 - 2 * q); };
  /* courbe douce qui passe par des lignes [x, valeurs…] */
  const suit = (P) => (x) => {
    let i = 0;
    while (i < P.length - 2 && P[i + 1][0] < x) i++;
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], t = borne((x - b[0]) / (c[0] - b[0])), h = c[0] - b[0];
    return b.slice(1).map((_, j) => { const q = j + 1, m1 = i ? ((c[q] - a[q]) / (c[0] - a[0])) * h : c[q] - b[q], m2 = i + 2 < P.length ? ((d[q] - b[q]) / (d[0] - b[0])) * h : c[q] - b[q], t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[q] + (t3 - t2) * m2; });
  };
  const TAU0 = PI * 2, RAB = 0.34, angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  /* un geste coupé net, une correction de place, un repas qui commence : la valeur saute d'une image à l'autre. saut() garde l'écart
     au-delà d'une vitesse permise (max, par seconde) et le rend en glissant : départ doux, arrivée douce, jamais plus vite que 1. */
  const saut = (tour) => {
    let v = null, r = 0, d = 0;
    const f = (x, max, dt) => {
      if (v !== null) { const q = tour ? angle(x - v) : x - v, m = max * dt + 0.002; if (Math.abs(q) > m) r -= q - Math.sign(q) * m; }
      v = x;
      if (r || d) { d = borne(d - (9 * r + 6 * d) * dt, -1, 1); r += d * dt; if (Math.abs(r) < 1e-4 && Math.abs(d) < 1e-3) r = d = 0; }
      return x + r;
    };
    f.raz = () => ((v = null), (r = d = 0));
    return f;
  };
  const RES = 4.6; /* raideur du ressort des virages */
  /* EXPRESSIONS : f.mine(nom, durée), ou a.mine = nom dans un geste. b = [sourire -1 à 1, ouverture, longueur, (libre), joue qui rosit, éclat des
     yeux, sourcils, bouche ronde 0-1] ; r = regard ; p = paupières [haut, bas, penché, sourire], seulement si le geste n'en donne pas. */
  const MINES = {
    content: { b: [1, 0, 1.04, 0, 0.35, 0.3, 0.2, 0], p: null },
    rieur: { b: [0.62, 0.66, 0.86, 0, 0.8, 0.6, 0.45, 0], p: [-0.18, -0.22, 0, 1] },
    surpris: { b: [0, 0, 0.6, 0, 0, 0.8, 1, 1], p: [0.9, -0.92, 0, 0] },
    boudeur: { b: [-1, 0, 0.78, 0, 0.15, 0, -0.9, 0], p: [0.3, -0.74, -0.3, 0] },
    endormi: { b: [0.45, 0, 0.62, 0, 0.3, 0, -0.2, 0], p: [-0.28, -0.32, 0, -0.35] },
    gourmand: { b: [0.8, 0.48, 0.86, 0, 0.5, 1, 0.4, 0], p: [0.78, -0.86, 0.06, 0.1] },
    savoure: { b: [1, 0, 0.95, 0, 0.7, 0, 0.3, 0], p: [-0.18, -0.22, 0, 0.9] },
    souffle: { b: [0, 0, 0.6, 0, 0.35, 0.3, 0.5, 0.66], p: null },
    /* curieux : va voir un décor, ou on l'appelle ; timide : touché plusieurs fois ; emu : ton retour après 3 jours ou plus (yeux mouillés, une larme) ; baille : va se coucher */
    curieux: { b: [0.35, 0, 0.62, 0, 0, 0.7, 0.9, 0], p: [0.82, -0.84, 0.16, 0], r: [0.75, 0.35] },
    timide: { b: [0.7, 0, 0.55, 0, 1, 0.4, 0.5, 0], p: [0.26, -0.72, 0.24, 0.25], r: [-0.35, -0.75] },
    emu: { b: [0.5, 0, 0.62, 0, 0.8, 1.2, 1.1, 0], p: [0.78, -0.7, 0.3, 0.12], r: [0.05, 0.25] },
    baille: { b: [0.1, 1, 0.72, 0, 0.1, 0, 0.7, 0], p: [-0.2, -0.26, 0, 0.1] },
  };

  /* ton retour après 3 jours ou plus : ils sont émus de te revoir. Une fois par ouverture de l'app, noté dans aq:vu. */
  const ABSENCE = memo(() => { try { const n = Date.now(), v = st.get("aq:vu", 0) || 0; st.set("aq:vu", n); return { oui: v && n - v > 3 * 864e5, n }; } catch (x) { return { oui: 0 }; } });
  const absent = () => { const q = ABSENCE(); return q.oui && Date.now() - q.n < 2e4; };

  /* ÂGE (fiche : age) : la même âme, vécue autrement. [allure, virage, vivacité du regard, curiosité du regard, entre deux clignements, paupière du haut,
     part de siestes le jour, durée des siestes, chance d'être curieux]. Ne change ni le corps ni la vitesse des nageoires. */
  const AGES = {
    jeune: [1.18, 1.2, 1.45, 1.3, 0.8, 0.06, 0, 0.7, 0.95],
    "jeune adulte": [1.07, 1.08, 1.15, 1.1, 0.9, 0.03, 0.03, 0.85, 0.65],
    adulte: [1, 1, 1, 1, 1, 0, 0.08, 1, 0.45],
    ancien: [0.9, 0.9, 0.85, 0.85, 1.15, -0.04, 0.3, 1.5, 0.25],
  };
  const vecu = (V, A) => ({ ...V, vit: V.vit.map((q) => q * A[0]), tour: V.tour * A[1], oeilv: V.oeilv * A[2], vif: V.vif * A[3], entre: V.entre.map((q) => q * A[4]), repos: [V.repos[0] + A[5], ...V.repos.slice(1)] });

  const ANIMAL = (e) => {
  const AGE = AGES[e.age] || AGES.adulte;
  const S = e.S, X = (x) => (x - e.c[0]) * S, Y = (y) => (e.c[1] - y) * S, PEAU = e.peau;
  /* profil : lignes [x, dos, ventre, largeur/hauteur], arrondi au museau et à la base de la queue */
  const PR = suit(e.profil), x0 = e.profil[0][0], x1 = e.profil[e.profil.length - 1][0];
  const forme = (x) => { const [a, b, l] = PR(x), m = (a + b) / 2, r = e.museau || 9, q = x > x1 - r ? Math.sqrt(Math.max(0, 1 - ((x - x1 + r) / r) ** 2)) : x < x0 + 2 ? Math.sqrt(Math.max(0, 1 - ((x0 + 2 - x) / 2) ** 2)) : 1, h = ((b - a) / 2) * q; return { m, h, l }; };
  const dos = (x) => { const f = forme(x); return f.m - f.h; }, ventre = (x) => { const f = forme(x); return f.m + f.h; };
  const pose = (x, y) => { const f = forme(x), c = borne((f.m - y) / (f.h || 1), -1, 1); return [X(x), Y(y), f.h * f.l * Math.sqrt(1 - c * c) * S]; };
  const xq = X(x0 + 2); /* base de la queue : au-delà, c'est la nageoire qui prolonge l'onde */

  /* ---------- peinture de la peau ---------- */
  const O = { trait, plume, etoile, deg, rond, tache, FIN, k, n };
  const ecailles = (g, R, [a, b, c, d, sombre, clair, p]) => {
    for (let r = 0; c + r * p * 0.72 < d; r++) for (let q = 0; a + q * p < b; q++) {
      const x = a + q * p + (r % 2) * p * 0.5, y = c + r * p * 0.72, t = p / 5.4, v = borne(1.15 - k * (0.35 + 1.5 * Math.pow(0.5 + 0.5 * Math.sin(x * 0.13 + y * 0.21) * Math.cos(y * 0.17 - x * 0.06), 1.4))) * (0.8 + 0.2 * R()) * (1 - lisse(b - 16, b, x));
      if (v < 0.03) continue;
      trait(g, `M${x + 1.8 * t} ${y - 2.1 * t}Q${x - 3.6 * t} ${y} ${x + 1.8 * t} ${y + 2.1 * t}`, sombre, 0.44 * t, 0.55 * v);
      trait(g, `M${x + 2.3 * t} ${y - 1.9 * t}Q${x - 2.7 * t} ${y} ${x + 2.3 * t} ${y + 1.9 * t}`, clair, 0.42 * t, 0.7 * v);
    }
  };
  const peau = (w, h) => calque(w, h, (g) => {
    const R = hasard(17);
    g.scale(w / PEAU[2], h / PEAU[3]); g.translate(-PEAU[0], -PEAU[1]); g.lineCap = g.lineJoin = "round";
    g.fillStyle = e.fond(g, O); g.fillRect(...PEAU);
    for (let i = 0; i < 80; i++) tache(g, R, PEAU[0] + R() * PEAU[2], PEAU[1] + R() * PEAU[3], (0.05 + R() * 0.08) * PEAU[2], e.pigments[Math.floor(R() * e.pigments.length)], 0.07 * n + 0.14 * k);
    e.motif && e.motif(g, O, R);
    e.ecailles && ecailles(g, R, e.ecailles);
    e.dessus && e.dessus(g, O, R);
    if (e.rayures) { g.globalCompositeOperation = "destination-out"; g.globalAlpha = 1; e.rayures(g, O, R); }
    /* lumiere(g, O, ton) : la bande du néon, les points de la galaxie. ton(u) = encre, u de 0 à 1 = l'ordre dans lequel ça s'allume (voir a.neon) */
    if (e.lumiere) { g.globalCompositeOperation = "destination-out"; g.globalAlpha = 1; e.lumiere(g, O, (u = 0) => `rgba(0,0,0,${(0.25 + 0.45 * u).toFixed(3)})`); }
  });

  /* ---------- nageoires ---------- */
  /* bord libre : festons ronds entre les rayons, ou pointes au bout des grands rayons ; f.breche = petite marque de vécu */
  const bord = (f) => (u) => { const q = Math.abs(Math.sin(PI * (f.lobes || 1) * u)), c = f.coin === undefined ? 0.1 : f.coin; return (1 - (f.creux || 0) * (f.pointe ? Math.pow(q, 0.8) : 1 - q)) * (1 - c * (Math.pow(1 - borne(u / 0.07), 2) + Math.pow(1 - borne((1 - u) / 0.07), 2))) * (f.breche ? 1 - f.breche[2] * Math.exp(-(((u - f.breche[0]) / f.breche[1]) ** 2)) : 1); };
  const base = (f, u) => {
    if (f.dos) { const x = f.dos[0] + (f.dos[1] - f.dos[0]) * u; return [x, dos(x) + (f.rentre || 1.2)]; }
    if (f.bas) { const x = f.bas[0] + (f.bas[1] - f.bas[0]) * u; return [x, ventre(x) - (f.rentre || 1.2)]; }
    return [f.pied[0][0] + (f.pied[1][0] - f.pied[0][0]) * u + (f.bombe || 0) * Math.sin(PI * u), f.pied[0][1] + (f.pied[1][1] - f.pied[0][1]) * u];
  };
  const finGeo = (f, d) => {
    const RY = suit(f.rayons), NU = f.nu || 12, NV = f.nv || 7, P = [], RR = [], CC = [], TT = [], pos = [], uv = [], tri = [], U = [];
    for (let i = 0; i <= NU; i++) {
      const u = i / NU, [a, L, c = 0] = RY(u), [x, y] = base(f, u), an = (a * PI) / 180, dx = Math.cos(an), dy = Math.sin(an), l = L * S, z = f.paire ? d * (f.z === undefined ? pose(x, y)[2] - 0.0005 : f.z) : 0; /* à fleur de peau : enfoncée (0,006), la racine visible glissait à chaque battement */
      const p = [X(x), Y(y), z], r = [dx * l, dy * l, 0], q = [-dy * l * c, dx * l * c, 0], t = f.plat ? [0, 0, l] : [0, 0, (f.paire ? d : 1) * l];
      for (let j = 0; j <= NV; j++) { const v = j / NV; P.push(...p); RR.push(...r); CC.push(...q); TT.push(...t); uv.push(u, v); pos.push(p[0] + r[0] * v + q[0] * v * v, p[1] + r[1] * v + q[1] * v * v, z); }
    }
    const N = NV + 1;
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const a = (Math.max(0, i - 1) * N + j) * 3, b = (Math.min(NU, i + 1) * N + j) * 3, h = (Math.min(NU, i + 1) - Math.max(0, i - 1)) / NU; for (let c = 0; c < 3; c++) U.push((pos[b + c] - pos[a + c]) / h); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * N + j, b = a + N; tri.push(a, b, a + 1, a + 1, b, b + 1); }
    return { P, RR, CC, TT, U, pos, uv, tri, nb: pos.length / 3 };
  };
  /* la toile d'une nageoire, dans le repère des rayons : en travers = d'un rayon à l'autre, en hauteur = le long du rayon */
  const finToile = (f) => {
    const RY = suit(f.rayons), bout = (u) => { const [a, L, c = 0] = RY(u), [x, y] = base(f, u), an = (a * PI) / 180; return [x + L * (Math.cos(an) - Math.sin(an) * c), y - L * (Math.sin(an) + Math.cos(an) * c)]; };
    let Au = 0, Lm = 0;
    for (let i = 0; i <= 40; i++) { const u = i / 40; Lm += RY(u)[1] / 41; if (i) { const p = bout(u), q = bout(u - 1 / 40); Au += Math.hypot(p[0] - q[0], p[1] - q[1]); } }
    const V = f.voile || e.voile, B = bord(f), R = hasard(f.n * 7 + Math.round(Lm)), m = 0.012;
    const px = (u) => u * Au, py = (v) => (1 - v) * Lm;
    return { l: Au, h: Lm, fond: rgba(V[2], 0.012), peins: (W, H) => calque(W, H, (q) => {
        q.scale(W / Au, H / Lm); q.lineCap = q.lineJoin = "round";
        const L = new Path2D();
        L.moveTo(px(m), py(-0.02));
        for (let i = 0; i <= 160; i++) { const u = m + (1 - 2 * m) * (i / 160); L.lineTo(px(u), py(0.985 * B(u))); }
        L.lineTo(px(1 - m), py(-0.02)); L.closePath();
        q.save(); q.clip(L);
        /* couleur : celle du corps à la racine, puis de plus en plus claire et légère */
        const p = f.plein === undefined ? e.plein : f.plein, tip = mix(V[3], V[4], k * 2.2);
        q.fillStyle = deg(q, [0, Lm, 0, 0], [[0, rgba(V[0], 1)], [0.12, rgba(V[0], 1)], [0.36, rgba(V[1], p > 1 ? 1 : p ? 0.97 : 0.94)], [0.68, rgba(V[2], p > 1 ? 0.99 : p ? 0.92 : 0.84)], [1, rgba(tip, p > 1 ? 0.96 : p ? 0.9 : 0.82)]]);
        q.fillRect(0, 0, Au, Lm);
        /* bandes en travers : [[de, à, couleur, force], …] le long des rayons */
        (f.bandes || []).forEach(([v0, v1, c, al]) => { q.globalAlpha = al; q.fillStyle = c; q.beginPath(); for (let i = 0; i <= 40; i++) q.lineTo(px(i / 40), py(v1 * B(i / 40))); for (let i = 40; i >= 0; i--) q.lineTo(px(i / 40), py(v0 * B(i / 40))); q.fill(); q.globalAlpha = 1; });
        /* rayures qui suivent les rayons : [[où 0-1, demi-largeur, couleur, force, jusqu'où 0-1], …] (queue du danio, de la galaxie, du rasbora) */
        (f.bandeU || []).forEach(([u, l, c, al = 0.78, bo = 0.84]) => { q.fillStyle = c || f.encre || "#33418f"; q.globalAlpha = al; q.beginPath(); q.moveTo(px(u - l), py(0.06)); q.lineTo(px(u - l * 0.8), py(bo)); q.quadraticCurveTo(px(u), py(bo + 0.06), px(u + l * 0.8), py(bo)); q.lineTo(px(u + l), py(0.06)); q.fill(); q.globalAlpha = 1; });
        /* motif de la nageoire (fiche : motif(q, largeur, hauteur, hasard), racine en bas) : points de l'ancistrus, perles du flowerhorn */
        if (f.motif) { f.motif(q, Au, Lm, R); q.globalAlpha = 1; }
        /* lavis : le pigment gagne vers le bord */
        for (let i = 0; i < 70; i++) { const v = R(), l = v < 0.4 ? e.pres : e.loin; tache(q, R, R() * Au, py(v), Au * (0.05 + R() * 0.1), l[Math.floor(R() * l.length)], (0.05 * n + 0.1 * k) * (0.3 + 1.1 * v)); }
        /* membrane : un pli doux entre deux rayons */
        for (let i = 0; i < f.n; i++) { const a = px(i / f.n), b = px((i + 1) / f.n); q.fillStyle = deg(q, [a, 0, b, 0], [[0, rgba(e.pli || V[0], 0)], [0.5, rgba(e.pli || V[0], 0.2)], [1, rgba(e.pli || V[0], 0)]]); q.fillRect(a, 0, b - a, Lm); }
        /* rayons : fins, ils se dédoublent en approchant du bord */
        for (let i = 0; i <= f.n; i++) {
          const u = borne(i / f.n, 0.02, 0.98), h = 0.97 * B(u), l = (f.trait || 1) * (i % 2 ? 0.8 : 1.05), a = e.rayonA || 0.6, fo = 0.46 + 0.12 * R(), ec = 0.24 / f.n;
          const ligne = (u0, v0, u1, v1, e0, e1, al) => { q.fillStyle = e.rayon; q.globalAlpha = al; q.beginPath(); q.moveTo(px(u0) - e0 / 2, py(v0)); q.lineTo(px(u1) - e1 / 2, py(v1)); q.lineTo(px(u1) + e1 / 2, py(v1)); q.lineTo(px(u0) + e0 / 2, py(v0)); q.fill(); q.globalAlpha = 1; };
          const pas = 5; for (let s = 0; s < pas; s++) { const v0 = 0.05 + (fo - 0.05) * (s / pas), v1 = 0.05 + (fo - 0.05) * ((s + 1) / pas); ligne(u, v0, u, v1 + 0.004, l * 1.5, l * 1.4, a * lisse(0.04, 0.3, v1)); }
          [-1, 1].forEach((s) => ligne(u, fo, borne(u + s * ec, 0.01, 0.99), h, l * 0.9, l * 0.28, a * 0.8));
        }
        /* nageoires de verre (petits poissons) : on voit l'eau à travers, la racine reste pleine */
        { const ve = f.verre === undefined ? e.verre : f.verre; if (ve) { q.globalCompositeOperation = "destination-out"; q.fillStyle = deg(q, [0, Lm, 0, 0], [[0, "rgba(0,0,0,0)"], [0.16, "rgba(0,0,0,0)"], [0.5, `rgba(0,0,0,${ve})`], [1, `rgba(0,0,0,${ve * 0.8})`]]); q.fillRect(0, 0, Au, Lm); q.globalCompositeOperation = "source-over"; } }
        if (e.marge) { q.strokeStyle = e.marge[0]; q.lineWidth = 2 * e.marge[1]; q.globalAlpha = e.marge[2]; q.stroke(L); q.globalAlpha = 1; }
        trait(q, L, e.sec, 3.6, 0.05 * n + 0.1 * k);
        /* bord d'or */
        const or = q.createLinearGradient(0, 0, Au, 0);
        for (let i = 0; i <= 12; i++) or.addColorStop(i / 12, ["#efb047", "#f8cf7c", "#e39a4a", "#f2b956"][Math.floor(R() * 4)]);
        q.strokeStyle = or; q.lineWidth = 2 * (f.or || 0.95); q.stroke(L);
        q.restore();
        /* près du corps, ni or ni marge : la nageoire sort de la peau */
        q.globalCompositeOperation = "source-atop";
        q.fillStyle = deg(q, [0, Lm, 0, Lm * 0.72], [[0, rgba(V[0], 1)], [0.35, rgba(V[0], 0.92)], [1, rgba(V[0], 0)]]); q.fillRect(0, Lm * 0.72, Au, Lm * 0.28);
        /* nageoires de côté : la racine se fond dans la peau, sans bord net */
        if (f.nom === "pect") { q.globalCompositeOperation = "destination-out"; q.fillStyle = deg(q, [0, Lm, 0, Lm * 0.86], [[0, "rgba(0,0,0,1)"], [0.15, "rgba(0,0,0,.85)"], [1, "rgba(0,0,0,0)"]]); q.fillRect(0, Lm * 0.86, Au, Lm * 0.14); }
      }) };
  };
  /* une seule texture par espèce : la peau et chaque nageoire, rangées par étagères, à la densité la plus grande qui tient */
  const NET = e.net || 0.75, plan = memo(() => {
    const AW = 1024 * NET, AH = 512 * NET, G = 6, L = [{ l: PEAU[2], h: PEAU[3], peins: peau, peau: 1 }, ...e.nageoires.map(finToile)];
    let d = 14, pris;
    const range = () => { let x = 0, y = 0, e0 = 0; const o = [...L.keys()].sort((a, b) => L[b].h - L[a].h), R = []; for (const i of o) { const w = Math.ceil(L[i].l * d) + G, h = Math.ceil(L[i].h * d) + G; if (w > AW) return null; if (x + w > AW) (x = 0), (y += e0), (e0 = 0); if (y + h > AH) return null; R[i] = [x + G / 2, y + G / 2, w - G, h - G]; x += w; e0 = Math.max(e0, h); } return R; };
    while (!(pris = range())) d *= 0.985;
    return { AW, AH, G, L, d, pris, vus: [] };
  });
  const toile = (i) => { const P = plan(), q = P.L[i]; return P.vus[i] || (P.vus[i] = q.peins(P.pris[i][2], P.pris[i][3])); };
  const atlas = (K) => {
    const { AW, AH, G, L, d, pris } = plan();
    const map = K.tex(AW, AH, (g) => L.forEach((q, i) => { const [x, y, w, h] = pris[i]; if (q.fond) (g.fillStyle = q.fond), g.fillRect(x - G / 2, y - G / 2, w + G, h + G); g.drawImage(toile(i), x, y); }));
    plan().vus = [];
    map.anisotropy = 4;
    return { map, uv: pris.map(([x, y, w, h]) => (u, v) => [(x + u * w) / AW, 1 - (y + (1 - v) * h) / AH]), d };
  };

  /* ---------- corps ---------- */
  const corps = (T, UV) => {
    const pos = [], uv = [], idx = [], [NU, NV] = e.maille || [44, 32];
    for (let i = 0; i <= NU; i++) {
      const x = x0 + ((x1 - x0) * (1 - Math.cos(PI * (1 - Math.pow(1 - i / NU, 1.35))))) / 2, f = forme(x), h = Math.max(0.02, f.h);
      for (let j = 0; j <= NV; j++) {
        const v0 = (j / NV) * PI * 2, v = v0 + 0.2 * Math.sin(2 * v0), c = Math.cos(v), th = Math.acos(borne(c, -1, 1));
        pos.push(X(x), Y(f.m) + h * c * S, h * f.l * Math.sin(v) * S);
        const q = c * (1 - RAB) + (1 - (2 * th) / PI) * RAB;
        uv.push(...UV((x - PEAU[0]) / PEAU[2], 1 - (f.m - h * q - PEAU[1]) / PEAU[3]));
      }
    }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const N = g.attributes.normal;
    for (let i = 0; i <= NU; i++) { const a = i * (NV + 1), b = a + NV, v = new T.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
    return g;
  };
  /* raie : corps et ailes d'une seule pièce, épais au milieu, fins au bord. e.disque = lignes [écart 0-1, bord avant, bord arrière] */
  const DQ = e.raie && suit(e.disque), EN = e.envergure;
  const arriere = (s) => DQ(s)[1] - 1.5 * Math.abs(Math.sin(PI * 6.5 * s)) * lisse(0.12, 0.3, s) * (1 - lisse(0.9, 1, s));
  const epais = (y, c) => { const s = Math.abs(y) / EN; return (10 * Math.exp(-((y / 15) ** 2)) + 3.4 * Math.pow(1 - s, 1.1)) * Math.pow(Math.sin(PI * Math.pow(borne(c), 0.62)), 0.75); };
  const poseR = (x, y) => { const s = Math.abs(y) / EN, a = DQ(s)[0], b = arriere(s); return [X(x), Y(y), epais(y, (a - x) / (a - b)) * S]; };
  const disque = (T, UV) => {
    const pos = [], uv = [], idx = [], NU = 60, NV = 14, N = NV + 1;
    [1, -0.55].forEach((h, face) => {
      for (let i = 0; i <= NU; i++) { const t = (i / NU) * 2 - 1, s = Math.abs(t), y = t * EN, a = DQ(s)[0], b = arriere(s); for (let j = 0; j <= NV; j++) { const c = (1 - Math.cos((PI * j) / NV)) / 2, x = a + (b - a) * c; pos.push(X(x), Y(y), epais(y, c) * h * S); uv.push(...UV((x - PEAU[0]) / PEAU[2], 1 - (y - PEAU[1]) / PEAU[3])); } }
      const o = face * (NU + 1) * N;
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = o + i * N + j, b = a + N; face ? idx.push(a, b, a + 1, a + 1, b, b + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getZ(Math.floor(NU / 2) * N + 12) < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i]; I[i] = I[i + 1]; I[i + 1] = a; } g.computeVertexNormals(); }
    return g;
  };

  /* ---------- matières ---------- */
  const TETE = "float fr=1.0-abs(dot(normal,normalize(vViewPosition)));float eclai=dot(outgoingLight,vec3(0.34))/max(0.02,dot(diffuseColor.rgb,vec3(0.34)));vec3 base=diffuseColor.rgb*1.36;\n";
  const ALEA = "float h3(vec3 p){p=fract(p*0.3183099+vec3(0.1,0.2,0.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n";
  const PART = (0.35 * n + 0.55 * k).toFixed(3);
  /* onde du corps : presque rien à la tête, tout à la queue */
  const ONDE = `uniform float uX;uniform float uCb;float on(float x){float q=(1.0-max(x,uX))*0.5,b=max(0.0,(1.0-max(x,uX-0.45))*0.5-0.3);return uA*q*q*sin(uT-2.3*(1.0-max(x,uX)))+4.0*uCb*b*b;}\n` /* uCb : virage, le corps s'arrondit vers l'intérieur, la tête ne bouge pas */, GENRE = e.raie ? "raie" : "poisson";
  /* vol de la raie : le bout de l'aile suit le milieu avec du retard, l'arrière suit l'avant */
  const VOL = `float vol(vec2 p){float a=abs(p.y);return uA*pow(a,1.4)*sin(uT-1.45*a-(0.42-p.x)*0.95)+0.014*a*sin(uT*1.9+p.x*9.0);}\n`;
  /* profondeur : ce qui est plus près de nous que le milieu de l'animal est un peu plus clair, ce qui s'éloigne plus sombre et plus froid */
  const LOIN = "#include <project_vertex>\nvD=(mvPosition.z-(modelViewMatrix*vec4(0.0,0.0,0.0,1.0)).z)/max(0.001,length(modelViewMatrix[0].xyz));";
  const PROF = (q) => `{float pd=clamp(vD,-1.1,1.1);outgoingLight*=mix(vec3(1.0),pd>0.0?vec3(1.07,1.05,1.02):vec3(0.77,0.78,0.86),abs(pd)*${q});}\n`;
  /* bouche dessinée par le programme, sur la peau (aucune pièce en plus). uB = [sourire -1 à 1, ouverture, longueur, (libre)] ;
     uBp = [bout du museau x, y, longueur, demi-trait] ; uJ = joue [x, y, rayon, rougeur]. La lèvre du poisson fait le tour du museau et se
     retrouve de l'autre côté ; celle de la raie est vue de dessus, d'un coin à l'autre. La mâchoire bouge vraiment (sommets). */
  const LEVRE = `uniform vec4 uB;uniform vec4 uBp;uniform vec2 uO;uniform vec3 uRc;uniform vec2 uRv;
float lip(float t){return ${e.raie ? "0.62*uB.x*t*t-min(uB.x,0.0)*0.5" : "uB.x*(1.05*t*t-0.85*t)+min(uB.x,0.0)*0.22*t"};}
`;
  /* mâchoire (poisson) : les lèvres s'écartent et le fond de la bouche recule, on voit donc un vrai creux de profil ;
     uO = [bouche ronde 0-1, son rayon] : le museau s'avance en deux lèvres rondes autour d'un trou, comme une carpe qui gobe */
  const MACHOIRE = `{float ml=uBp.z,mt=clamp((uBp.x-position.x)/(ml*uB.z),0.0,1.0),mp=pow(1.0-mt*mt,0.8),jy=(position.y-uBp.y)/ml-lip(mt),aj=abs(jy),mA=0.46*uB.y*ml*mp;
float dv=smoothstep(0.02,0.1,aj)*exp(-aj/0.95);
transformed.y+=(jy>0.0?0.4:-1.0)*mA*dv;
transformed.x-=(jy<0.0?0.3*mA*dv:0.0);
float cr=(1.0-smoothstep(0.03,0.12,aj))*smoothstep(0.03,0.3,uB.y)*mp;
transformed.x-=0.5*ml*cr*(1.0-0.6*mt);transformed.z*=1.0-0.45*cr;
float av=smoothstep(uBp.x-uO.y*4.0,uBp.x-uO.y*2.0,position.x)*uO.x,q=length(vec2(position.y-uBp.y,position.z))/uO.y;
transformed.x+=av*uO.y*(0.5*exp(-pow((q-1.0)/0.4,2.0))+0.45*exp(-pow(q/2.6,2.0))-1.2*(1.0-smoothstep(0.15,0.8,q)));}
`;
  const BOUCHE = `uniform vec4 uJ;uniform vec4 uG;uniform vec2 uCi;uniform vec3 uCc;uniform vec2 uLu;uniform vec3 uLc;uniform vec3 uBc;varying vec2 vM;
vec3 bouche(vec3 c){
vec3 c0=c;
float rd=smoothstep(0.12,0.55,uO.x);
if(rd>0.0){
float q=${e.raie ? "length(vec2(vM.y/1.3,uBp.x-uO.y*0.9-vM.x))/uO.y" : "length(vec2(vP.y-uBp.y,vP.z))/uO.y+8.0*step(vP.x,uBp.x-uO.y*4.0)"};
vec3 lv=mix(c0,${e.raie ? "vec3(0.72,0.42,0.55),0.4" : "mix(uBc,c0,0.6),0.42"});
vec3 k=mix(c0,lv,1.0-smoothstep(1.28,1.5,q));
k=mix(k,uBc,0.22*smoothstep(1.2,1.36,q)*(1.0-smoothstep(1.4,1.58,q)));
k+=0.06*exp(-pow((q-0.98)/0.16,2.0));
k=mix(k,mix(vec3(0.10,0.014,0.03),vec3(0.30,0.05,0.07),smoothstep(0.2,0.7,q)),1.0-smoothstep(0.7,0.86,q));
c=mix(c0,k,rd);
}
if(rd>=1.0)return c;
float tb=${e.raie ? "abs(vM.y)" : "(uBp.x-vM.x)"}/(uBp.z*uB.z),q=${e.raie ? "(uBp.x-vM.x)" : "(vM.y-uBp.y)"}/uBp.z;
if(tb>1.6||abs(q)>1.3)return c;
float t=clamp(tb,0.0,1.0),l=lip(t),A=0.46*uB.y,pr=max(0.0,1.0-t*t),h=A*pow(pr,0.8),g=1.6*t*A/uB.z/max(0.3,pow(pr,0.2)),ha=l+h*${e.raie ? "1.1" : "0.4"},ba=l-h*${e.raie ? "0.15" : "1.0"};
float w=uBp.w/uBp.z*(1.0-0.45*t)*(1.0-0.25*smoothstep(0.1,0.5,uB.y)),d=min(abs(q-ha),abs(q-ba))/sqrt(1.0+g*g);
if(tb>1.0)d=length(vec2((tb-1.0)*uB.z,q-l));
float ou=smoothstep(0.02,0.12,uB.y),de=tb<1.0?smoothstep(-0.02,0.03,min(ha-q,q-ba))*ou:0.0;
vec3 b=c,fo=mix(vec3(0.13,0.018,0.035),vec3(0.70,0.20,0.21),smoothstep(0.03,-0.03,q-mix(ba,ha,0.36)+0.6*(t-0.5)*(t-0.5))*smoothstep(0.1,0.4,uB.y));
b=mix(b,fo,de);
b=mix(b,uBc,1.0-smoothstep(w*0.55,w*1.3,d));
return mix(b,c,rd);}
`;
  const JOUE = `{float jo=length((vec2(vP.x,${e.raie ? "abs(vP.y)" : "vP.y"})-uJ.xy)/uJ.z);outgoingLight=mix(outgoingLight,vec3(0.94,0.24,0.26),0.5*uJ.w*(1.0-smoothstep(0.1,1.0,jo)));}\n`;
  /* larme : une goutte claire, plus fine en haut ; uG = [x, y, rayon, présence] */
  /* onde de lumière : uLu = [où elle est, force], uLc sa couleur ; elle file de la tête vers la queue (raie : du milieu vers le bout des ailes) */
  const LUEUR = `if(uLu.y>0.005){float lx=(${e.raie ? "abs(vP.y)" : "-vP.x"}-uLu.x)/0.17;outgoingLight+=uLc*uLu.y*exp(-lx*lx);}\n`;
  const LARME = `if(uG.w>0.01){vec2 g=${e.raie ? "vec2(abs(vP.y)-uG.y,uG.x-vP.x)" : "(vP.xy-uG.xy)"}/uG.z;float gd=length(vec2(g.x*(1.0+0.75*max(0.0,g.y)),g.y>0.0?g.y*0.62:g.y));float ga=uG.w*(1.0-smoothstep(0.86,1.02,gd));outgoingLight=mix(outgoingLight,mix(outgoingLight,vec3(0.74,0.90,0.98),0.62)*(0.86+0.2*smoothstep(0.7,-0.7,g.y)),ga);outgoingLight+=vec3(0.5)*ga*(1.0-smoothstep(0.12,0.3,length(g-vec2(-0.3,0.05))));}\n`;
  /* raie, yeux clos : l'œil rentre sous la peau et ses cils se dessinent sur la peau même, tournés vers la bouche (vu de dessus, le bas de
     son visage, c'est l'avant). uCi = [présence, courbe : 0 dort, 1 rit] */
  const CILS = e.raie ? `if(uCi.x>0.01){vec2 z=vec2((abs(vP.y)-${((e.oeil[1] - 0.5) * S).toFixed(4)})/${(0.098 * e.oeilT).toFixed(4)},(${X(e.oeil[0]).toFixed(4)}-vP.x)/${(0.098 * e.oeilT).toFixed(4)});
float ca=smoothstep(0.35,1.0,uCi.x),cy=mix(-0.42,0.22,uCi.y)+mix(0.62,-0.7,uCi.y)*z.x*z.x,ce=1.0-0.55*z.x*z.x;
outgoingLight*=1.0+0.05*ca*exp(-dot(z,z)*2.2);outgoingLight=mix(outgoingLight,uCc,ca*(1.0-smoothstep(0.055*ce,0.125*ce,abs(z.y-cy)*(1.0-0.3*abs(z.x))))*smoothstep(0.82,0.68,abs(z.x)));}\n` : "";
  const matCorps = (K, U, map) => {
    const m = new K.T.MeshToonMaterial({ map, gradientMap: K.GM });
    m.color.setScalar(0.72);
    m.userData.ondule = 1;
    m.customProgramCacheKey = () => "lavis-corps-" + GENRE + (e.lumiere ? "-l" : "");
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uNe: U.uNe, uNc: U.uNc, uCb: U.uCb, uRc: U.uRc, uRv: U.uRv, uT: U.uT, uA: U.uA, uX: U.uX, uB: U.uB, uBp: U.uBp, uBc: U.uBc, uJ: U.uJ, uO: U.uO, uG: U.uG, uCi: U.uCi, uCc: U.uCc, uLu: U.uLu, uLc: U.uLc });
      s.vertexShader = "uniform float uT;\nuniform float uA;\nvarying vec3 vP;\nvarying vec2 vM;\nvarying float vD;\n" + LEVRE + (e.raie ? VOL : ONDE) + s.vertexShader.replace("#include <begin_vertex>", e.raie ? "vec3 transformed=position;vP=position;float dz=vol(position.xy);transformed.z+=dz;transformed.y-=sign(position.y)*0.32*dz*dz;vM=position.xy;" : "vec3 transformed=position;vP=position;transformed.z+=on(position.x);" + MACHOIRE + "vM=vec2(position.x,transformed.y);").replace("#include <project_vertex>", LOIN);
      if (e.raie) s.vertexShader = s.vertexShader.replace("#include <beginnormal_vertex>", "vec2 pe=position.xy;float v0=vol(pe);vec3 objectNormal=normalize(vec3(normal.x-(vol(pe+vec2(0.02,0.0))-v0)/0.02*normal.z,normal.y-(vol(pe+vec2(0.0,0.02))-v0)/0.02*normal.z,normal.z));");
      /* rayures (fiche : raye = couleur, et rayures(g) qui les trace) : gardées à part, dans la transparence de la peau ; elles peuvent pâlir et revenir.
         uRv = [force, d'où elles sont revenues (x)] */
      s.fragmentShader = "uniform float uT;\nuniform vec4 uNe;\nuniform vec3 uNc;\nfloat gMk=0.0;\nfloat gLi=0.0;\nvarying vec3 vP;\nvarying float vD;\n" + ALEA + LEVRE + BOUCHE + s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n{" + (e.lumiere ? "float cd=1.0-diffuseColor.a/max(0.001,opacity),od=clamp((cd-0.25)/0.45,0.0,1.0);gMk=smoothstep(0.08,0.24,cd);gLi=1.0-smoothstep(uNe.z-0.04,uNe.z,od);diffuseColor.rgb=mix(diffuseColor.rgb,uRc,0.92*gMk*uNe.y*(1.0-gLi));diffuseColor.a=opacity;" : "") + "float ry=smoothstep(0.06,0.5,1.0-diffuseColor.a/max(0.001,opacity))*max(uRv.x,smoothstep(uRv.y-0.05,uRv.y+0.05,vP.x));diffuseColor.rgb=mix(diffuseColor.rgb,uRc,0.9*ry);diffuseColor.a=opacity;}").replace(SORTIE, TETE + `float gr=h3(floor(vP*vec3(95.0)));
${e.raie ? "base=mix(vec3(0.90,0.84,0.78),base,smoothstep(-0.006,0.004,vP.z));outgoingLight=base*clamp(0.72+eclai*0.2,0.74,1.06);" : ""}
outgoingLight=mix(mix(outgoingLight*0.84,base*0.96,0.6)+vec3(1.0,0.85,0.7)*0.06*fr*fr,base*(0.93+0.05*min(1.3,eclai))*(0.98+0.04*gr),${PART});
${JOUE}${PROF("0.5")}${e.raie ? "if(vP.z>0.0)" : ""}outgoingLight=bouche(outgoingLight);
${LARME}${CILS}outgoingLight*=1.0-uNe.w*vec3(0.5,0.44,0.3);outgoingLight+=uNc*(uNe.x*gMk*gLi);${LUEUR}
` + SORTIE);
    };
    return m;
  };
  /* toutes les nageoires d'un coup ; chacune a son numéro (aI) et ses réglages :
     uM = [repos, ampleur, retard au bout, retard d'un rayon à l'autre] ; uN = [phase, eau qui retient, ouverture, frémissement] ;
     aS = [ondulation de profil, angle minimum : une nageoire de côté ne rentre jamais dans le corps, volume, nombre de plis].
     Volume (gonfle) : la queue n'est pas une feuille plate, ses lobes se creusent et se vrillent, la voile fait des plis ; de dos, on la voit en relief. */
  const NF = 8;
  const matFin = (K, U, map, u) => {
    const { T } = K, m = new T.MeshToonMaterial({ map, gradientMap: K.GM, transparent: !0, depthWrite: !1, side: T.DoubleSide });
    m.color.setScalar(0.72);
    m.userData.ondule = 1;
    m.customProgramCacheKey = () => "lavis-fin-" + GENRE;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uNe: U.uNe, uFo: U.uFo, uMa: U.uMa, uMb: U.uMb, uMc: U.uMc, uMd: U.uMd, uCb: U.uCb, uFi: U.uFi, uT: U.uT, uA: U.uA, uX: U.uX, uLu: U.uLu, uLc: U.uLc }, u);
      s.vertexShader = `attribute vec3 aP;attribute vec3 aR;attribute vec3 aC;attribute vec3 aT;attribute vec3 aU;attribute vec2 aQ;attribute vec4 aS;attribute float aI;
uniform float uT;uniform float uA;uniform vec4 uFi;uniform vec3 uFo;uniform vec4 uMa;uniform vec4 uMb;uniform vec3 uMc;uniform vec3 uMd;uniform vec4 uM[${NF}];uniform vec4 uN[${NF}];
varying vec3 vP;varying vec2 vQ;varying float vD;
` + (e.raie ? VOL : ONDE) + `
vec4 M,N;
float plie(vec2 q){float a=M.x+M.y*sin(N.x-M.z*q.y+M.w*q.x)+N.w*q.y*sin(N.x*1.63-3.4*q.y+M.w*2.1*q.x+1.3)+N.y*q.y,d=a-aS.y;return aS.y<-5.0?a:aS.y+0.5*(d+sqrt(d*d+0.012));}
float gonfle(vec2 q){float c=2.0*q.x-1.0;return aS.z*(q.y*q.y*((c*c-0.35)*(0.85+0.45*sin(N.x-2.0))+0.75*c*sin(N.x*0.5+1.2))+0.2*pow(q.y,1.5)*sin(6.2832*aS.w*q.x+0.8*sin(N.x*0.4)+q.y*1.3));}
` + s.vertexShader
        .replace("#include <beginnormal_vertex>", `int ni=int(aI+0.5);M=uM[ni];N=uN[ni];
vec2 q=aQ;float th=plie(q),ct=cos(th),st=sin(th),du=(plie(q+vec2(0.02,0.0))-th)/0.02;
float gf=gonfle(q),gu=(gonfle(q+vec2(0.02,0.0))-gf)/0.02,gv=(gonfle(q+vec2(0.0,0.02))-gf)/0.02;
vec3 nt=aT*ct-aR*st,ray=aR+aC*2.0*q.y,dv=ray*ct+aT*st+nt*gv,dw=aU+q.y*du*nt+nt*gu;
vec3 objectNormal=normalize(cross(dw,dv));`)
        .replace("#include <begin_vertex>", `vec3 transformed=aP+(aR*q.y+aC*q.y*q.y)*ct+aT*q.y*st+nt*gf+aU*((q.x-0.5)*q.y*N.z*0.3+q.y*q.y*aS.x*(0.7*sin(N.x*0.85-2.6*q.y+M.w*0.8*q.x+0.6)+0.35*sin(N.x*0.5-1.3*q.y-M.w*1.3*q.x)));
/* filaments (fiche : fil: 1) : uFi = [vers l'avant à gauche, à droite, frisson, sa phase] ; la racine tourne moins que le bout */
if(aS.w<-0.5){float fa=(aT.z>0.0?uFi.x:uFi.y)*(0.62+0.38*q.y)+uFi.z*q.y*sin(uFi.w-5.0*q.y+(aT.z>0.0?0.0:1.6)),fc=cos(fa),fs=sin(fa);vec2 fd=transformed.xy-aP.xy;transformed.xy=aP.xy+vec2(fd.x*fc-fd.y*fs,fd.x*fs+fd.y*fc);
/* « mains » : le bout du filament va exactement où on le demande (uMa, uMb = point, présence ; uMc, uMd = coude) ; il garde sa longueur, le coude descend */
vec4 mt=aT.z>0.0?uMa:uMb;if(mt.w>0.001){vec3 mb=vec3(uFo.xy,aP.z),mc=aT.z>0.0?uMc:uMd,md=2.0*(1.0-q.y)*(mc-mb)+2.0*q.y*(mt.xyz-mc);vec2 mn=normalize(vec2(-md.y,md.x)+vec2(0.00001));
vec3 mp=mb+2.0*q.y*(1.0-q.y)*(mc-mb)+q.y*q.y*(mt.xyz-mb);mp.xy+=mn*(0.5-q.x)*uFo.z*(1.0-0.45*q.y);transformed=mix(transformed,mp,mt.w);}}
${e.raie ? "transformed.z+=vol(aP.xy);" : "transformed.z+=on(mix(aP.x,transformed.x,0.5));"}vP=position;vQ=q;`)
        .replace("#include <project_vertex>", LOIN);
      s.fragmentShader = "uniform vec4 uNe;uniform vec2 uLu;uniform vec3 uLc;varying vec3 vP;varying vec2 vQ;varying float vD;\n" + ALEA + s.fragmentShader.replace(SORTIE, TETE + `float gr=h3(floor(vec3(vP.xy*95.0,1.0)));
vec3 toile=mix(outgoingLight*0.86,base*0.97,0.45),racine=mix(outgoingLight*0.84,base*0.96,0.6);
outgoingLight=mix(mix(racine,toile,smoothstep(0.0,0.4,vQ.y)),base*(0.95+0.04*min(1.3,eclai))*(0.975+0.05*gr),${PART});
float nv=1.0-fr;outgoingLight*=mix(0.86,1.03,smoothstep(0.05,0.8,nv));
diffuseColor.a=1.0-pow(1.0-min(0.995,diffuseColor.a),1.0/max(0.4,nv));
${PROF("0.85")}outgoingLight*=1.0-uNe.w*vec3(0.5,0.44,0.3);${LUEUR}` + SORTIE);
    };
    return m;
  };
  /* l'œil entier, paupières comprises, est peint sur un galet lisse : uP = haut, bas (bords des paupières), penché, sourire ;
     uR = regard. Grand iris brun chaud ; le blanc ne se voit que lorsqu'elle regarde de côté. */
  /* raie : la paupière prend la couleur de la peau à cet endroit (uMap) et s'ouvre dans le sens de son visage : vu de dessus, le haut de
     l'œil est vers la queue, le bas vers la bouche, pareil des deux côtés (aL = côté). Yeux clos, l'œil rentre sous la peau (uTr), comme chez les
     vraies raies, et ses cils se dessinent dessus (CILS). */
  const matOeil = (K, u) => {
    const m = new K.T.MeshToonMaterial({ gradientMap: K.GM, side: K.T.DoubleSide });
    m.customProgramCacheKey = () => "lavis-oeil-" + GENRE;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = "attribute vec3 aO;attribute float aL;attribute vec2 aPe;uniform float uTr;uniform float uFl;uniform float uClos;varying vec3 vO;varying float vL;varying vec2 vPe;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\nvO=vec3(aO.xy*uFl,aO.z);${e.raie ? `{vec3 oe=aO*${(0.1 * e.oeilT).toFixed(4)};transformed.xy-=0.55*uTr*oe.xy;transformed.z-=uTr*(oe.z*0.9+0.03);}` : "transformed-=normal*uClos*max(0.0,aO.z);"}vL=aL;vPe=aPe;`);
      s.fragmentShader = "uniform vec4 uP;uniform vec2 uR;uniform vec3 uS;uniform vec3 uC;uniform vec3 uI;uniform float uE;uniform float uClos;uniform float uTr;uniform float uFl;uniform vec2 uPl;uniform vec2 uVu;uniform sampler2D uMap;\nvarying vec3 vO;varying float vL;varying vec2 vPe;\n" + s.fragmentShader
        .replace("#include <color_fragment>", "diffuseColor.rgb=" + (e.raie ? "sRGBToLinear(texture2D(uMap,vPe)).rgb*0.72;" : "uS*0.72;"))
        .replace(SORTIE, `outgoingLight=mix(outgoingLight*0.86,diffuseColor.rgb*1.28,0.5+0.3*step(0.02,uClos));
outgoingLight*=mix(1.0,mix(0.95,1.03,smoothstep(0.95,0.35,length(vO.xy))),step(0.02,uClos));
vec2 ps=${e.raie ? "(vO.xy-uVu*uFl)*0.9" : "vO.xy"}; /* raie : l'ouverture de l'œil se tourne vers nous, sinon on voyait surtout la paupière sur le côté */
vec2 p=${e.raie ? "vec2(-ps.y*vL,-ps.x)*uFl" : "ps"};float x2=p.x*p.x;
float hu=uP.x+uP.z*p.x-0.42*x2*(1.0-uP.w),hb=uP.y+0.5*x2*(1.0-uP.w)-0.55*x2*uP.w;
${e.raie ? "hb-=0.2*smoothstep(0.1,0.6,uP.x-uP.y);" : ""}
float md=0.5*(uP.x+uP.y)+uP.z*0.6*p.x+mix(0.42,-0.62,uP.w)*x2;
float ov=smoothstep(0.02,0.16,uP.x-uP.y);
hu=mix(md,hu,ov);hb=mix(md,hb,ov);
float d=min(min(hu-p.y,p.y-hb),(0.86-length(p*vec2(1.0,0.98))));
float dedans=smoothstep(-0.012,0.03,d)*ov;
vec2 q=ps-uR*vec2(0.24,0.2);float ri=length(q);
vec3 oeil=mix(vec3(0.93,0.86,0.77),vec3(1.0,0.97,0.92),smoothstep(-0.5,0.5,p.y));
vec3 iris=mix(vec3(0.050,0.020,0.022),uI,smoothstep(0.35,-0.75,q.y)*smoothstep(0.18,0.66,ri));
oeil=mix(iris,oeil,smoothstep(0.71,0.77,ri));
oeil=mix(vec3(0.012,0.006,0.012),oeil,smoothstep(0.34,0.46,ri));
oeil+=vec3(0.95,0.95,0.92)*(1.0-smoothstep(0.15+0.05*uE,0.20+0.055*uE,length((ps-uR*0.12-vec2(-0.22,0.34))*vec2(1.0,0.92))));
oeil+=vec3(0.55,0.52,0.5)*(1.0-smoothstep(0.06+0.05*uE,0.11+0.05*uE,length(ps-uR*0.12-vec2(0.27,-0.20))));
if(uPl.x>0.0){float ea=p.y-hb-0.15*uPl.x-0.018*sin(p.x*9.0+uPl.y*2.1);oeil=mix(oeil,oeil*0.72+vec3(0.34,0.41,0.45),0.75*uPl.x*(1.0-smoothstep(-0.03,0.05,ea)));oeil+=vec3(0.55,0.6,0.62)*uPl.x*exp(-ea*ea*700.0);oeil+=vec3(0.7)*uPl.x*(1.0-smoothstep(0.05,0.1,length(ps-uR*0.12-vec2(-0.02,0.12+0.02*sin(uPl.y*3.0)))));}
oeil*=0.55+0.45*smoothstep(0.0,0.34,hu-p.y); /* ombre douce de la paupière */
outgoingLight=mix(outgoingLight,min(oeil,vec3(1.0)),dedans);
/* trait des cils, plus marqué en haut ; petit pli de paupière au-dessus */
float bord=length(p)<0.9?1.0:smoothstep(0.98,0.9,length(p));
float cil=(1.0-smoothstep(0.035,0.085,abs(hu-p.y)))*step(abs(p.x),0.84)*smoothstep(0.86,0.7,abs(p.x));
float cib=(1.0-smoothstep(0.02,0.06,abs(hb-p.y)))*0.45*ov*smoothstep(0.86,0.6,abs(p.x));
float tour=(1.0-smoothstep(0.02,0.06,abs(0.86-length(p*vec2(1.0,0.98)))))*0.55*ov*step(hb-0.03,p.y)*step(p.y,hu+0.03);
outgoingLight=mix(outgoingLight,uC,max(max(cil,cib),tour)*bord*(1.0-uTr));
float pli=(1.0-smoothstep(0.015,0.06,abs(hu+0.2-p.y)))*0.28*smoothstep(0.8,0.4,length(p));
outgoingLight*=1.0-pli*(1.0-uTr)*vec3(0.35,0.6,0.7);
${SORTIE}`);
    };
    return m;
  };



  /* [volume, nombre de plis] par nageoire ; une fiche peut donner le sien (volume: [v, p]) */
  const VOLUME = { caud: [0.26, 4], dos: [0.12, 2.5], anale: [0.14, 2.5] };
  const pieces = memo((K) => {
    const { T } = K, AT = atlas(K), M = [];
    e.nageoires.forEach((f, i) => (f.paire || f.miroir ? [1, -1] : [1]).forEach((d) => M.push({ f, d, uv: AT.uv[i + 1], m: finGeo(f.miroir && d < 0 ? { ...f, pied: f.pied.map(([x, y]) => [x, -y]), rayons: f.rayons.map(([u, a, L, c = 0]) => [u, -a, L, -c]) } : f, d) })));
    const TB = { position: [], aP: [], aR: [], aC: [], aT: [], aU: [], aQ: [], uv: [], aS: [], aI: [] };
    let v0 = 0;
    M.forEach((q, i) => {
      const { m, f } = q, add = (n, A) => { for (let j = 0; j < A.length; j++) TB[n].push(A[j]); };
      add("position", m.pos); add("aP", m.P); add("aR", m.RR); add("aC", m.CC); add("aT", m.TT); add("aU", m.U); add("aQ", m.uv);
      for (let j = 0; j < m.nb; j++) TB.uv.push(...q.uv(m.uv[j * 2], m.uv[j * 2 + 1])), TB.aS.push(f.souple === undefined ? 0.05 : f.souple, f.paire ? (f.mini === undefined ? 0.16 : f.mini) : -9, ...(f.fil ? [0, -1] : f.volume || VOLUME[f.nom] || [0, 0])), TB.aI.push(i);
      q.tri = m.tri.map((t) => t + v0);
      v0 += m.nb;
    });
    const AB = {};
    for (const n in TB) AB[n] = new T.Float32BufferAttribute(TB[n], { aQ: 2, uv: 2, aS: 4, aI: 1 }[n] || 3);
    AB.normal = new T.Float32BufferAttribute(new Float32Array(TB.position.length).fill(0).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3);
    /* encombrement au repos (cadrage de la fiche d'adoption) */
    const boite = new T.Box3(), vb = new T.Vector3();
    for (let j = 0; j < TB.aI.length; j++) { const w = TB.aQ[j * 2 + 1], th = M[TB.aI[j]].f.ecart || 0, ct = Math.cos(th), st = Math.sin(th), q = (n) => TB.aP[j * 3 + n] + (TB.aR[j * 3 + n] * w + TB.aC[j * 3 + n] * w * w) * ct + TB.aT[j * 3 + n] * w * st; boite.expandByPoint(vb.set(q(0), q(1), q(2))); }
    /* de l'arrière vers l'avant : nageoires du côté caché, queue, ventre, dos, puis celles du côté qu'on voit (ventrales sous les pectorales).
       Vu de dos, la queue est ce qu'on a de plus près : elle passe devant tout le reste. fins = [côté gauche, côté droit, les deux mêmes de dos] */
    const RANG = { ventre: 0.1, pect: 0.2, caud: 1, anale: 2, dos: 3 }, fins = [[1, 0], [-1, 0], [1, 1], [-1, 1]].map(([cote, der]) => {
      const g = new T.BufferGeometry();
      for (const n in AB) g.setAttribute(n, AB[n]);
      g.setIndex([...M].sort((a, b) => { const r = (q) => (der && q.f.nom === "caud" ? 9 : RANG[q.f.nom] || 0) + (q.f.paire && q.d === cote ? 5 : 0); return r(a) - r(b); }).flatMap((q) => q.tri));
      g.boundingBox = boite;
      return g;
    });
    /* les deux yeux en un seul maillage */
    const yeux = (() => {
      const o = new T.SphereGeometry(0.1, ...(e.maille ? [16, 10] : [20, 12])).scale(1, 1, e.raie ? 0.62 : 0.5), pos = [], nor = [], aO = [], idx = [], V = new T.Vector3(), N = new T.Vector3(), P0 = o.attributes.position, N0 = o.attributes.normal;
      [1, -1].forEach((d, i) => {
        const m = new T.Matrix4(), E = new T.Euler(), at = new T.Vector3();
        if (e.raie) { const a = poseR(e.oeil[0], d * e.oeil[1]); at.set(a[0], a[1], a[2] - 0.006); E.set(d * 0.3, 0.12, 0); }
        else { const a = pose(...e.oeil), s = pose(e.oeil[0] + 3, e.oeil[1])[2] - pose(e.oeil[0] - 3, e.oeil[1])[2]; at.set(a[0], a[1], d * (a[2] - 0.024)); E.set(d * -0.1, d * borne(Math.atan(-s / (6 * S)), 0.2, 0.6), 0); }
        m.compose(at, new T.Quaternion().setFromEuler(E), new T.Vector3(e.oeilT, e.oeilT, e.oeilT));
        const nm = new T.Matrix3().getNormalMatrix(m);
        for (let j = 0; j < P0.count; j++) { V.fromBufferAttribute(P0, j); aO.push(V.x * 10, V.y * 10, V.z * 10); V.applyMatrix4(m); pos.push(V.x, V.y, V.z); N.fromBufferAttribute(N0, j).applyMatrix3(nm).normalize(); nor.push(N.x, N.y, N.z); }
        for (let j = 0; j < o.index.count; j++) idx.push(o.index.array[j] + i * P0.count);
      });
      const aL = [], aPe = [], v1 = pos.length / 3;
      for (let j = 0; j < v1; j++) {
        /* peau juste derrière l'œil, sans le bord d'or de l'aile */
        const ox = pos[j * 3] / S + e.c[0], oy = e.c[1] - pos[j * 3 + 1] / S, dy = (oy < e.c[1] ? -1 : 1) * e.oeil[1], qx = e.raie ? e.oeil[0] - 4.5 + (ox - e.oeil[0]) * 0.45 : ox, qy = e.raie ? dy * 0.94 + (oy - dy) * 0.45 : oy;
        aL.push(j < P0.count ? 1 : -1), aPe.push(...AT.uv[0]((qx - PEAU[0]) / PEAU[2], 1 - (qy - PEAU[1]) / PEAU[3]));
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("aO", new T.Float32BufferAttribute(aO, 3)); g.setAttribute("aL", new T.Float32BufferAttribute(aL, 1)); g.setAttribute("aPe", new T.Float32BufferAttribute(aPe, 2)); g.setIndex(idx);
      return g;
    })();
        const tube = (pts, r, fin, N = 14) => { const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), q = new T.TubeGeometry(c, N, r, 6), p = q.attributes.position; for (let i = 0; i <= N; i++) { const o = c.getPointAt(i / N), w = fin(i / N); for (let j = 0; j <= 6; j++) { const a = i * 7 + j; p.setXYZ(a, o.x + (p.getX(a) - o.x) * w, o.y + (p.getY(a) - o.y) * w, o.z + (p.getZ(a) - o.z) * w); } } q.computeVertexNormals(); return q; };
    const R = { M, map: AT.map, dens: AT.d, fins, yeux, corps: e.raie ? disque(T, AT.uv[0]) : corps(T, AT.uv[0]) };
    if (e.raie) {
      /* elle naît en pointe DANS le corps et grossit en sortant : dessous comme dessus, aucun bout ouvert ni collerette */
      R.queue = tube([[0.24, 0, 0.022], [0.12, 0, 0.018], [0, 0, 0.006], [-0.3, 0, 0], [-0.7, 0, 0], [-1.15, 0, 0]], 0.042, (t) => lisse(0, 0.2, t) * (1 - 0.84 * Math.pow(t, 0.7)) + 0.002, 34);
      R.halo = K.tex(64, 64, (g) => { g.fillStyle = rond(g, 32, 32, 1, 32, [[0, "rgba(255,250,226,1)"], [0.25, "rgba(190,250,240,.6)"], [1, "rgba(150,230,240,0)"]]); g.fillRect(0, 0, 64, 64); });
    }
    if (e.poils) {
      /* sourcils et moustaches en un seul maillage ; aG = [pivot x, pivot y, moustache ?] */
      /* tête étroite : ecart = demi-distance minimum entre les sourcils, sinon ils se croisent sur le crâne ; grandeur, tourne (0 = parallèles) */
      const { ecart: ec = 0, grandeur: ms = 1, tourne: to = 0.42 } = e.poils, L = [], sc = e.poils.sourcil && pose(...e.poils.sourcil), co = pose(...e.poils.coin), pos = [], nor = [], aG = [], idx = [];
      [1, -1].forEach((d) => {
        /* barbes = plusieurs paires de barbillons ; sans sourcil : barbillons seuls */
        (e.poils.barbes || [e.poils.barbe]).forEach((B) => L.push([tube(B.map((p) => [p[0], p[1], p[2] * d]), e.poils.fin || 0.0115, (t) => 1 - 0.75 * t).translate(co[0], co[1], d * (co[2] - 0.012)), co, 1]));
        if (!sc) return;
        const q = tube([[0.075, 0.012, d * -0.012], [0.02, 0.03, d * 0.006], [-0.045, 0.012, d * 0.006], [-0.1, -0.035, 0]].map((p) => p.map((v) => v * 0.92 * ms)), 0.02 * ms, (t) => Math.max(0.05, Math.pow(Math.sin(PI * Math.min(1, 0.12 + t * 0.88)), 0.6))).applyMatrix4(new T.Matrix4().compose(new T.Vector3(sc[0], sc[1], d * Math.max(ec, sc[2] + 0.006)), new T.Quaternion().setFromEuler(new T.Euler(d * -0.42, d * to, 0)), new T.Vector3(1, 1, 1)));
        L.push([q, sc, 0]);
      });
      L.forEach(([q, c, m]) => { const v = pos.length / 3; pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) aG.push(c[0], c[1], m); idx.push(...[...q.index.array].map((t) => t + v)); });
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setAttribute("aG", new T.Float32BufferAttribute(aG, 3)); g.setIndex(idx);
      R.poils = g;
    }
    return R;
  });

  const creer = (K) => {
    const f0 = {}, { T, V3, rnd, TAU, bump } = K, R = pieces(K), V = vecu(e.ame, AGE);
    const FL = e.nageoires.find((q) => q.fil), FO = FL ? [X((FL.pied[0][0] + FL.pied[1][0]) / 2), Y((FL.pied[0][1] + FL.pied[1][1]) / 2), FL.z || 0, suit(FL.rayons)(0.5)[1] * S * 1.02] : [0, 0, 0, 1];
    const U = { uFo: { value: new T.Vector3(FO[0], FO[1], 3.3 * S) }, uMa: { value: new T.Vector4() }, uMb: { value: new T.Vector4() }, uMc: { value: new V3() }, uMd: { value: new V3() }, uCb: { value: 0 }, uRc: { value: new T.Color(e.raye || e.eteint || "#000").convertSRGBToLinear().multiplyScalar(0.72) }, uNe: { value: new T.Vector4(e.brille || 0, 0, 2, 0) }, uNc: { value: new T.Color(e.neon || "#fff").convertSRGBToLinear() }, uRv: { value: new T.Vector2(e.raye ? 1 : 0, e.raye ? -9 : 9) }, uFi: { value: new T.Vector4() }, uT: { value: rnd(0, 6) }, uA: { value: 0.1 }, uX: { value: xq }, uB: { value: new T.Vector4(0.7, 0, 1, 0) }, uBp: { value: new T.Vector4(X(e.bouche[0]), Y(e.bouche[1]), e.bouche[2] * S, 0.62 * S * (e.trait || 1)) }, uG: { value: new T.Vector4(0, 0, 1.75 * S, 0) }, uCi: { value: new T.Vector2() }, uLu: { value: new T.Vector2() }, uLc: { value: new T.Color(e.lueur || "#fff0c0").convertSRGBToLinear() }, uCc: { value: new T.Color(e.cil || "#734058").convertSRGBToLinear() }, uO: { value: new T.Vector2(0, S * (e.rond || Math.max(2.1, 0.25 * e.bouche[2]))) }, uBc: { value: new T.Color(e.levre || "#a8584c").convertSRGBToLinear() }, uJ: { value: new T.Vector4(X(e.joue[0]), e.raie ? Math.abs(Y(e.joue[1])) : Y(e.joue[1]), (e.joue[2] || 7) * S, 0) } }, g = new T.Group(), c = new T.Group();
    g.rotation.order = "YZX";
    g.add(c);
    if (e.raie) c.rotation.x = -0.8; /* couchée, un peu penchée vers nous : on voit son dos et ses ailes */
    const body = new T.Mesh(R.corps, matCorps(K, U, R.map));
    c.add(body);
    const V4 = () => Array.from({ length: NF }, () => new T.Vector4()), UF = { uM: { value: V4() }, uN: { value: V4() } };
    const NG = R.M.map(({ f, d }, i) => { const [am, re, ku, vit = 1, fl = 0.06, ph = 0] = f.vie, M = UF.uM.value[i].set(f.ecart || 0, am, re, ku), N = UF.uN.value[i].set(ph + (d < 0 ? f.decale || 0 : 0), 0, 0, fl); return { f, M, N, vit, d }; });
    const voiles = new T.Mesh(R.fins[0], matFin(K, U, R.map, UF));
    /* quel côté regarde-t-on ? la liste des nageoires suit (avec une petite marge, pour ne pas hésiter de face) */
    let cote = 0, der = 0;
    /* d'où on le regarde, dans son repère (x vers la tête, z vers son côté). Une nageoire de côté qui passe par la tranche se
       retourne et a l'air pliée : son battement reste donc toujours du même côté de la tranche (voir pect dans update). */
    const vue = { x: 0, y: 0, z: 1 };
    voiles.onBeforeRender = (r, s, cam) => { const m = voiles.matrixWorld.elements, w = cam.matrixWorld.elements, x = w[12] - m[12], y = w[13] - m[13], z = w[14] - m[14], l = Math.hypot(x, y, z) * Math.hypot(m[8], m[9], m[10]) || 1, q = (x * m[8] + y * m[9] + z * m[10]) / l; vue.z = q; vue.x = (x * m[0] + y * m[1] + z * m[2]) / l; vue.y = (x * m[4] + y * m[5] + z * m[6]) / l; if (cote ? q > 0.04 : q < -0.04) cote = cote ? 0 : 1; if (der ? vue.x > -0.12 : vue.x < -0.28) der = der ? 0 : 1; };
    c.add(voiles);
    body.frustumCulled = voiles.frustumCulled = !1;
    /* le regard */
    const lin = (h) => new T.Color(h).convertSRGBToLinear(), OE = { uP: { value: new T.Vector4(...V.repos) }, uR: { value: new T.Vector2() }, uFl: { value: 1 }, uS: { value: lin(e.paupiere) }, uC: { value: lin(e.cil || "#734058") }, uI: { value: lin(e.iris || "#95613c") }, uE: { value: 0 }, uClos: { value: 0 }, uTr: { value: 0 }, uPl: { value: new T.Vector2() }, uVu: { value: new T.Vector2() }, uMap: { value: R.map } };
    const oeilM = new T.Mesh(R.yeux, matOeil(K, OE)), TE = new T.Color("#7fa86a").convertSRGBToLinear();
    let fdu = 0;
    c.add(oeilM);
    f0.corps = [body, voiles, oeilM]; /* le reflet du betta en reprend les pièces */
    let queue = null, lampe = null;
    const UQ = { uQ: { value: 0 } }, UP = { uG: { value: new T.Vector3() } };
    if (e.poils) {
      const m = new T.MeshToonMaterial({ color: lin(e.poils.encre || "#f7e8d8").multiplyScalar(0.66), gradientMap: K.GM });
      m.customProgramCacheKey = () => "lavis-poils";
      m.onBeforeCompile = (s) => { s.uniforms.uG = UP.uG; s.vertexShader = "attribute vec3 aG;uniform vec3 uG;\n" + s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed=position;vec2 dg=position.xy-aG.xy;float an=mix(uG.y*0.1,uG.x,aG.z);transformed.xy=aG.xy+vec2(dg.x*cos(an)-dg.y*sin(an),dg.x*sin(an)+dg.y*cos(an));transformed.y+=0.02*uG.y*(1.0-aG.z);transformed.z+=aG.z*uG.z*dg.y;"); };
      c.add(new T.Mesh(R.poils, m));
    }
    if (e.raie) {
      const m = new T.MeshToonMaterial({ color: lin("#4cc6d0").multiplyScalar(0.7), gradientMap: K.GM });
      m.customProgramCacheKey = () => "lavis-fouet";
      m.onBeforeCompile = (s) => { s.uniforms.uQ = UQ.uQ; /* dessous clair, comme le ventre */ s.fragmentShader = "varying float vDs;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(0.60,0.54,0.50),diffuseColor.rgb,smoothstep(-0.75,-0.05,vDs));"); s.vertexShader = "uniform float uQ;varying float vDs;\n" + s.vertexShader.replace("#include <begin_vertex>", "vDs=normal.z;vec3 transformed=position;float ql=max(0.0,-position.x);transformed.y+=0.13*ql*ql*sin(uQ-ql*2.6);transformed.z+=0.09*ql*ql*sin(uQ*0.8-ql*2.2+1.0);"); };
      queue = new T.Group();
      queue.position.set(X(e.disque[0][2] + 3), 0, -0.012);
      queue.add(new T.Mesh(R.queue, m));
      lampe = new T.Sprite(new T.SpriteMaterial({ map: R.halo, transparent: !0, depthWrite: !1 }));
      queue.add(lampe);
      c.add(queue);
    }
    const f = { g, U, eyes: [], spd: rnd(...V.vit), gulp: rnd(0, TAU), emo: [0.4, 0.55], bouche: 0.3, avant: 0.66, bec: [X(e.nez[0]), Y(e.nez[1]), 0], regard: null };
    K.hitOn(body, f);
    const bz = R.fins[0].boundingBox, ZA = [new V3(), new V3(), new V3(), new V3()], ym = (bz.min.y + bz.max.y) / 2;
    f.zone = () => {
      g.updateMatrixWorld();
      const Q = e.raie ? [[-0.45, 0, 0], [0.5, 0, 0], [0, 0.8 * EN * S, 0], [0, -0.8 * EN * S, 0]] : [[bz.min.x * 0.85, ym * 0.6, 0], [x1 && X(x1) - 0.12, 0, 0], [0, bz.max.y, 0], [0, bz.min.y, 0]];
      Q.forEach((q, i) => c.localToWorld(ZA[i].set(...q)));
      return ZA;
    };
    let t = rnd(0, 9), G = -1, fv = 0, aval = 0, ad = 0, rt = 0, ya = null, tr = 0, ouvre = 0, rame = rnd(0, 6), elan = 1, sommeil = 0, bord0 = 1, cotv = 1;
    /* douceur : yd, yv = cap montré et sa vitesse ; ecv = écart vers la vitre, sans tour de cadran ; cw = part du geste de repos ; vs, wg = allure et frétillement adoucis */
    let ptv = 0, pleure = 0, pl = 0, lt = 0, tim = 0, rep = 0, asp = 0, yd = null, yv = 0, ecv = 0, cw = 1, vs = 0, wg = 0;
    const SA = { x: saut(), y: saut(), z: saut(), rl: saut(1), pt: saut(1), ry: saut(1) };
    /* expression du moment : B = [sourire, ouverture, longueur, (libre), joue, éclat, sourcils, bouche ronde], rejoint en douceur celle qui est demandée */
    let mi = "", mt = 0;
    const B = [V.sourire || 0.8, 0, 1, 0, 0, 0, 0, 0], RO = U.uO.value.y;
    f.mine = (nom, d = 1.2) => MINES[nom] && ((mi = nom), (mt = d));
    const rg = new T.Vector2(), rc = new T.Vector2(), L = new T.Vector4(...V.repos);
    const entre = (a, b, c, d, x) => lisse(a, b, x) * (1 - lisse(c, d, x));
    /* GESTES du toucher : ceux de la fiche (propres à l'espèce, un différent à chaque fois), puis celui de son caractère */
    const GE = [...(e.gestes || []), { duree: V.duree, fais: (a, G, o) => V.geste(a, G, o) }];
    let cg = 0, gx = 0, gi = 0, ge = GE[0], hop = 0, sens = 1, haut = 1, bas = 1;
    f.duree = ge.duree;
    f.gestes = GE; /* outils/poissons */
    const LW = new V3(), pointe = (x, y, z = 0) => c.localToWorld(LW.set(x, y, z)).clone();
    /* o.point(x, y, z) = un point de l'animal dans le monde ; o.trace, o.bulle, o.etoile = effets ; o.sens = côté où il nage (1 droite) ;
       o.haut, o.bas = la place libre au-dessus et au-dessous ; o.fois(clé, G, quand) = vrai une seule fois ; o.rythme(clé, dt, s) = toutes les s secondes */
    /* objets que le geste tient lui-même (balles, souvenir, nez, nid) : dès qu'il finit ou qu'un autre commence, ils s'effacent en 0,3 s, jamais figés en l'air */
    const tenus = [], lache = () => { tenus.forEach((q) => q.fini ? q.fini() : q.t < q.L && (q.L = Math.min(q.L, q.t + 0.3), (q.fin = q.L))); tenus.length = 0; };
    /* o.fini(fn) : rangement de ce que le geste a posé lui-même (anneau, reflet), dès qu'il finit ou qu'un autre commence ;
       o.cadrer(x) = de combien reculer (≤ 0, vers l'avant de l'animal) pour que x unités devant lui tiennent dans le bassin */
    f.dispose = () => lache();
    /* o.degager(x, y) : les autres, devant lui, s'écartent vers le fond le temps du geste ; o.monter(h) = de combien monter pour que h unités sous lui restent visibles */
    const degager = (x = 2.4, y = 1.3, ar = 1.6) => { const w = f.sc || 1; Object.values(AQ3.anim || {}).forEach((q) => { if (q === f || q.suit || !K.libre(q) || (f.fiche || f.pos.lengthSq() < 1e-6)) return; const dx = (q.pos.x - f.pos.x) * sens, dy = Math.abs(q.pos.y - f.pos.y); if (dx > -ar * w && dx < (x + 0.8) * w && dy < (y + 0.4) * w) q.tgt.set(q.pos.x, Math.min(K.B.y1, q.pos.y + (q.pos.y > f.pos.y ? 0.7 : 0.3)), -2.5), (q.depl = 0.8); }); };
    /* o.poser(x, y, z) : le geste l'a emmené ailleurs, il reste là (mettre a.x, a.y, a.z à 0 dans la même image) */
    /* geste coupé en route : il continue de là où on le voit, au lieu de glisser jusqu'à son point de départ */
    const rester = () => { if (!f.fiche) f.pos.copy(f.g.position); };
    /* o.dedans(point du monde) = le même point dans le repère de l'animal (pour a.main) */
    const O2 = { dedans: (v) => (f.g.updateMatrixWorld(!0), c.worldToLocal(v.clone())), poser: (x, y, z, cap) => (f.pos.set(x, y, z), (gx = x), cap !== undefined && (f.yaw = cg = cap)), rester: () => (rester(), (gx = f.pos.x)), degager, monter: (h) => ((f.fiche || f.pos.lengthSq() < 1e-6) ? 0 : borne(h - 0.62 - (f.pos.y - K.plancher(f, f.pos.z)) / (f.sc || 1), 0, Math.max(0, haut))), fini: (fn) => tenus.push({ fini: fn }), cadrer: (x) => Math.min(0, (K.B.x + 0.3 - sens * f.pos.x) / (f.sc || 1) - x), entre, lisse, borne, f, K, V3, point: pointe, trace: (p, col, sz, L, q) => K.trace(p, col, sz, L, q), etoile: (p, sz = 0.22, L = 1.6, col) => K.trace(p, col, sz, L, { etoile: 1 }), bulle: (p, sz, L, vy) => { const q = K.bulle(p, sz, L, vy); if (q && vy < 0.05) tenus.push(q); return q; }, objet: (map, p, sz, L) => { const q = K.objet(map, p, sz, L); tenus.push(q); return q; },
      fois: (n, G, q) => G > q && !O2.vu[n] && (O2.vu[n] = 1), rythme: (n, q) => (O2.vu[n] = (O2.vu[n] || 0) - O2.dt) < 0 && ((O2.vu[n] = q), !0), lueur: (x, v) => U.uLu.value.set(x, v), vu: {}, dt: 0, nageoire: { x: X(e.nageoires[0].pied ? e.nageoires[0].pied[0][0] - 34 : -40) } };
    /* réaction immédiate à chaque toucher : petit bond, bulles, yeux ronds */
    f.bond = () => { if (hop < 0.35) hop = 0.7; f.joy = 1; f.wig = Math.max(f.wig, 0.6); f.blink = 1; const m = pointe(...f.bec); for (let i = 0; i < 4; i++) K.bulle(m, rnd(0.05, 0.1), rnd(0.8, 1.4), rnd(0.35, 0.7)); };
    /* touché encore : passe tout de suite au geste suivant s'il est assez droit pour enchaîner sans se tordre ; sinon, juste après. */
    f.change = () => { if (G < 0 || G < 1.2 || Math.abs(ptv) > 0.7) return !1; lache(); rester(); G = -1; return !0; };
    let clics = 0, dc = 0;
    f.encore = () => { clics = t - dc < 1.2 ? clics + 1 : 1; dc = t; if (clics > 2) tim = 2.4; }; /* harcelé de clics : timide */
    /* la souris passe au-dessus : il la regarde, curieux */
    let sv = 0; const svP = new V3(), svR = [0, 0];
    f.regarde = (rayon) => { rayon.closestPointToPoint(f.g.position, svP).sub(f.g.position); const s1 = Math.cos(yd === null ? f.yaw : yd) >= 0 ? 1 : -1; svR[0] = borne(svP.x * s1 * 1.6, -0.9, 0.9); svR[1] = borne(svP.y * 1.8, -0.8, 0.8); sv = 0.5; };
    if (absent()) f.mine("emu", 14);
    f.direct = 1; /* un toucher passe avant ses habitudes (A.toucher) */
    f.tap = () => {
      if (G >= 0) return;
      ge = GE[gi++ % GE.length]; G = 0; cg = f.yaw; gx = f.pos.x; f.joy = 1; f.dit = f.nez = 0; f.busy = ge.duree; O2.vu = {};
      sens = Math.cos(yd === null ? f.yaw : yd) >= 0 ? 1 : -1;
      haut = Math.max(0, (K.B.y1 + 0.3 - f.pos.y) / (f.sc || 1)); bas = Math.max(0, (f.pos.y - K.B.y0) / (f.sc || 1));
      if ((f.fiche || f.pos.lengthSq() < 1e-6)) haut = bas = 1; /* fiche d'adoption, galerie */
      /* geste qui a besoin de place devant lui (place, en unités) : s'il y en a plus de l'autre côté, il se retourne d'abord */
      { const d = (q) => (K.B.x + 0.3 - q * f.pos.x) / (f.sc || 1); if (ge.place && d(sens) < ge.place - 0.3 && d(-sens) > d(sens) + 0.3) (sens = -sens), (cg = f.yaw = sens > 0 ? 0 : PI); }
      f.duree = GE[gi % GE.length].duree; /* celui d'après, lu par la fiche et la galerie avant de toucher */
    };
    /* repas et visite, pour toutes les espèces ; une fiche peut remplacer chaque geste dans vivre(K, f, outils) */
    f.repas = () => ((aval = 1.5), (asp = 0));
    f.vToc = (q, v) => { v.dz = 0.12 * bump(q, 0.1, 0.42) + 0.12 * bump(q, 0.52, 0.84); [0.28, 0.7].forEach((s, i) => !v["o" + i] && q > s && ((v["o" + i] = 1), K.onde(f, f.bec, 0.8))); };
    f.vSouffle = () => (f.souffle = 0.2);
    f.vLire = () => (f.mot = 1);
    f.vAdieu = (q) => { ad = 0.5 * Math.sin(q * TAU) * (1 - q); if (q > 0.5 && !f.ae) (f.ae = 1), K.emote(f, "star"); };
    const H = (e.vivre && e.vivre(K, f, { entre, lisse, borne })) || {};
    f.update = (dt) => {
      t += dt;
      if (H.avant) H.avant(dt);
      if (f.net) (f.net = 0), (yd = null), Object.values(SA).forEach((q) => q.raz()); /* posé ailleurs exprès (essais) : aucun fondu */
      /* repas : le flocon le plus proche vient jusqu'à la bouche */
      if (f.mange && !f.vis) {
        const m = f.g.localToWorld(new V3(f.bec[0] + 0.04, f.bec[1], 0));
        for (const n of K.food) if (n.wait <= 0 && !n.eat && K.aMoi(f, n) && n.p.distanceTo(m) < 0.8) { n.p.lerp(m, 1 - Math.exp(-dt * ((V.aspire || 2.2) + 4 * (asp += dt)))); break; } /* aspiré de plus en plus fort : il ne le pousse plus devant lui sans l'attraper */
      } else asp = 0;
      const dy = K.act(f, dt, 2.2), roule = K.rollAng(f, dt), v0 = f.vel.length(), v = (vs += (v0 - vs) * Math.min(1, dt * 3.5)), a = { face: 0, x: 0, y: 0, z: 0, rl: 0, pt: 0, ry: 0, paup: null, pk: 0, reg: null, prof: 0, ouvre: 0, bou: 0, src: 0, mine: null, fil: null, main: null, fond: 0, raye: null, neon: null };
      /* demi-tour : il ralentit tant que son corps n'a pas suivi, au lieu de glisser de côté ou à reculons */
      if (!f.vis && !f.couche && !f.mange && v0 > 0.02) f.vel.multiplyScalar(Math.exp(-dt * 1.5 * (1 - (f.vel.x * Math.cos(f.yaw) - f.vel.z * Math.sin(f.yaw)) / v0)));
      if (f.vis || f.couche || f.mange) { if (G >= 0) lache(), rester(), (G = -1), (f.busy = 0); }
      U.uLu.value.y = 0;
      if (G >= 0) { if (!f.mene) (f.pos.x += (gx - f.pos.x) * Math.min(1, dt * 2.5)), /* il ne dérive pas : ce qu'il a posé devant lui reste à l'écran */ (f.yaw = cg), (f.yr = 0), /* il ne change pas de côté au milieu d'un geste */ f.vel.multiplyScalar(Math.exp(-dt * 3)); G += dt; f.busy = Math.max(0, ge.duree - G); O2.dt = dt; O2.t = t; O2.sens = sens; O2.haut = haut; O2.bas = bas; ge.fais(a, G, O2); if (G > ge.duree || O2.vu.stop) lache(), (G = -1), O2.vu.stop && (f.busy = 0); /* o.vu.stop : le geste se termine quand il veut (trajet simulé) */ }
      if (hop > 0) { hop = Math.max(0, hop - dt); const q = 1 - hop / 0.7; a.y += 0.09 * Math.sin(PI * q); a.rl += 0.16 * Math.sin(PI * 2 * q) * (1 - q); if (q < 0.6 && !a.mine) a.mine = "surpris"; }
      if (V.calme) { cw += ((G < 0 && !f.vis && !f.couche ? 1 : 0) - cw) * Math.min(1, dt * 3); const b = { face: 0, y: 0, rl: 0, pt: 0, src: 0 }; V.calme(b, t, lisse); if (b.fil) (a.fil = a.fil || b.fil), delete b.fil; for (const q in b) a[q] += b[q] * cw; }
      /* visite : de trois quarts devant la vitre, il parle, puis salue */
      const ph = f.vis && f.vis.ph;
      fv += ((ph && ph !== "arr" ? 1 : 0) - fv) * Math.min(1, dt * 2.5);
      if (fv > 0.01) { a.face = Math.max(a.face, 0.9 * fv); a.ouvre += 0.35 * fv; a.reg = [0.12, 0.06]; if (e.raie) a.pt -= 0.3 * fv; if (ph === "dep") a.rl += ad; }
      if (!f.vis) f.ae = 0;
      f.mot = Math.max(0, (f.mot || 0) - dt * 3.5); f.souffle = Math.max(0, (f.souffle || 0) - dt); a.bou += 0.7 * f.mot + (f.souffle > 0 ? 0.9 : 0); a.src += 0.5 * f.mot;
      /* il suit des yeux ce qu'il va manger, puis savoure */
      if (f.mange && f.vise) a.reg = [0.75, borne((f.vise.p.y - f.pos.y) * 1.2, -0.6, 0.6)];
      aval = Math.max(0, aval - dt);
      if (aval > 0 && !f.mange) (a.paup = [-0.18, -0.22, 0, 0.9]), (a.mine = "savoure");
      if (f.mange) (a.mine = "gourmand"), f.vise && (a.bou += 0.9 * (1 - lisse(0.12, 0.6, f.vise.p.distanceTo(f.pos) - f.avant * (f.sc || 1))));
      /* visite : il souffle sa bulle, parle un peu, puis dit au revoir */
      if (ph === "souffle") a.mine = "souffle"; else if (ph === "lire" && f.vis.t < 3.2) a.bou += 0.42 * Math.max(0, Math.sin(f.vis.t * 7) * Math.sin(f.vis.t * 2.3 + 0.6)); else if (ph === "dep") a.mine = "rieur";
      if (H.geste) H.geste(a, dt, v);
      /* il va voir un décor ou accourt quand on l'appelle : curieux ; il va se coucher : il bâille d'abord */
      if (!a.mine && !f.rest && ((f.mode === "go" && f.deco) || (f.boost > 0.2 && !f.mange && !f.vis && f.appel > 0))) a.mine = "curieux";
      f.appel = Math.max(0, (f.appel || 0) - dt);
      if ((sv -= dt) > 0 && G < 0) { a.reg = svR; if (!a.mine && !f.rest && !f.mange) a.mine = "curieux"; }
      if (f.rest && !rep) f.mine("baille", 2.4);
      rep = f.rest ? 1 : 0;
      /* touché encore et encore : timide, il rougit et baisse les yeux */
      if ((tim -= dt) > 0) (a.mine = "timide"), (a.paup = a.reg = null), (a.pt -= 0.1 * Math.min(1, tim));
      if (f.jeu) f.jeu(a, dt); /* scènes avec un décor ou un autre animal : f.jeu règle ces mêmes canaux, puis se retire (f.jeu = null) */
      f.wig = Math.max(0, f.wig - dt * 1.1);
      wg += (f.wig - wg) * Math.min(1, dt * 4);
      /* côté montré : dès qu'il nage vers nous (ou nous tourne le dos), on le garde de trois quarts, jamais de face ni en lame */
      const dv = angle(f.yaw + PI / 2);
      if (dv * bord0 < -0.12 && Math.abs(dv) < 3) bord0 = -bord0;
      cotv += (bord0 - cotv) * Math.min(1, dt * 3.2);
      const vf = Math.max(a.face, a.prof), face = a.prof > a.face ? (sens > 0 ? -0.28 : PI + 0.28) : -PI / 2 + 0.78 * cotv, e1 = vf > 0.02 ? ecv + angle(face - f.yaw - ecv) : angle(face - f.yaw), ec = (ecv = Math.abs(e1) > PI + 0.6 ? angle(e1) : e1), s = f.sc || 1, bat = Math.sin(U.uT.value);
      /* place : f.pos plus le geste ; un geste coupé net ou une correction de place se rattrape en glissant (SA) */
      f.g.position.set(SA.x(f.pos.x + a.x * s, 2.7, dt), SA.y(f.pos.y + (a.y + 0.012 * Math.sin(t * 1.1) - (e.raie ? 0.05 * bat : 0)) * s, 2.7, dt), SA.z(f.pos.z + a.z * s, 2.7, dt));
      const y0 = f.yaw + ec * vf, d0 = angle(y0 + PI / 2), d1 = PI - Math.abs(d0), cap = y0 + cotv * (0.75 * Math.exp(-((d0 / 0.6) ** 2)) - 0.5 * Math.exp(-((d1 / 0.5) ** 2))) + 0.08 * Math.sin(K.G.value * 1.1);
      /* virage : le cap montré rejoint le cap voulu comme au bout d'un ressort amorti, avec une vitesse limite (V.tour, rad/s) */
      if (yd === null) (yd = cap), (yv = 0);
      let er = angle(cap - yd);
      if (Math.abs(er) > 2.5 && Math.abs(yv) > 0.08) er = Math.sign(yv) * Math.abs(er);
      const vt = V.tour * (f.hate || 1);
      yv += (RES * RES * borne(er, (-2 * vt) / RES, (2 * vt) / RES) - 2 * RES * yv) * dt;
      yd += yv * dt;
      const yaw = yd + SA.ry(a.ry, 5, dt);
      if (e.raie) { const cy = Math.cos(yaw); c.rotation.x = -PI / 2 + 0.77 * cy; OE.uFl.value = cy < 0 ? -1 : 1; }
      ptv = angle(a.pt);
      f.g.rotation.set(SA.rl(f.bank * (1 - vf) + a.rl, 3.4, dt) + roule, yaw, SA.pt(borne(f.pitch, -0.45, 0.45) * (1 - vf) + a.pt, 5.2, dt) + Math.sin(K.G.value * 1.1) * 0.025);
      /* l'eau retient les nageoires quand l'animal tourne */
      const vy = ya === null || dt <= 0 ? 0 : borne(angle(yaw - ya) / dt, -4, 4);
      ya = yaw;
      tr += (borne(vy * 0.3, -0.75, 0.75) - tr) * Math.min(1, dt * 4);
      U.uCb.value += (borne(vy * -0.24, -0.4, 0.4) - U.uCb.value) * Math.min(1, dt * 4.5);
      ouvre += (a.ouvre - ouvre) * Math.min(1, dt * 3);
      /* rythme : l'onde accélère avec la nage ; la raie abaisse ses ailes plus vite qu'elle ne les remonte */
      U.uT.value += dt * (e.raie ? (1.25 + v * 1.5 + wg * 1.5) * (1 + 0.28 * Math.cos(U.uT.value)) : V.onde + v * 5 + wg * 6);
      U.uA.value = e.raie ? 0.34 + 0.12 * Math.min(1, v * 2) - 0.1 * ouvre : V.souple * (0.75 + 0.9 * Math.min(1, v * 1.6 + Math.abs(dy)) + 0.5 * wg);
      UQ.uQ.value = t * 1.3;
      /* le clown rame par petites séries, une nageoire puis l'autre */
      elan = V.rameur ? 0.55 + 0.45 * lisse(-0.35, 0.5, Math.sin(t * 0.9) + v) : 1;
      rame += dt * (V.rame + v * (V.rameur ? 1.8 : 3)) * (V.rameur ? 0.7 + 0.3 * elan : 1);
      NG.forEach(({ f: q, M, N, vit, d }) => {
        N.y = tr * (q.paire ? d * 0.35 : 1) * (q.traine === undefined ? 1 : q.traine);
        if (q.nom === "pect") { const p = rame + (d < 0 ? (V.rameur ? PI : 0.5) : 0); N.x = p + 0.45 * Math.sin(p);
          const s = d * vue.z, tr0 = Math.atan2(Math.abs(s), s > 0 ? -vue.x : vue.x) - Math.max(0, N.y), L0 = 0.18, J = 1.45; /* tranche ; J : la courbure s'ajoute au battement */
          let m = q.ecart + 0.18 * ouvre, am = q.vie[0] * (V.rameur ? elan : 1);
          if (tr0 > 0.62) (m = Math.min(m, tr0 - 0.14 - J * L0)), (am = Math.min(am, (tr0 - 0.14 - m) / J)); /* repliée vers le corps */
          else (m = Math.max(m, tr0 + 0.14 + J * L0)), (am = Math.min(am, (m - tr0 - 0.14) / J)); /* vu presque de dos ou de face : ouverte au-delà */
          const k = Math.min(1, dt * 7);
          M.x += (m - M.x) * k; M.y += (am - M.y) * k; }
        else if (q.nom === "caud") {
          N.x = U.uT.value - 2.3 * (1 - xq) - 0.5;
          /* vue par la tranche, la queue bat un peu moins et un peu plus du côté qu'on voit ; c'est son volume (gonfle) qui la garde belle */
          const b = Math.atan2(vue.z, vue.x || 1e-6), be = b > PI / 2 ? b - PI : b < -PI / 2 ? b + PI : b, sg = be < 0 ? -1 : 1, r = Math.abs(be) - 0.3, J = 1.35;
          if (sg * N.y < 0) N.y = -sg * Math.min(Math.abs(N.y), Math.max(0, r * 0.4));
          const am0 = q.vie[0], pr = r - (sg * N.y < 0 ? Math.abs(N.y) : 0), dec = borne(J * am0 - pr, 0, 0.12), k = Math.min(1, dt * 6);
          M.x += (sg * dec - M.x) * k; M.y += (borne((pr + dec) / J, am0 * 0.6, am0) - M.y) * k;
        }
        else N.x += dt * vit * (1 + v * 1.4);
        N.z += ((q.nom === "pect" ? 0 : ouvre + 0.16 * Math.sin(t * 0.7 + (q.vie[5] || 0))) - N.z) * Math.min(1, dt * 3);
      });
      if (voiles.geometry !== R.fins[cote + 2 * der]) voiles.geometry = R.fins[cote + 2 * der];
      /* filaments, rayures, et se fondre dans le décor (a.fond 0-1, a.teinte = couleur) */
      const fi = a.fil || [0, 0, 0], kf = Math.min(1, dt * (a.filv || 5)), F4 = U.uFi.value;
      F4.x += (fi[0] - F4.x) * kf; F4.y += (fi[1] - F4.y) * kf; F4.z += ((fi[2] || 0) + 0.05 - F4.z) * kf; F4.w += dt * (1.3 + 9 * (fi[2] || 0));
      /* mains : a.main = [celle qu'on voit, l'autre], chacune [x, y, z, présence] dans son repère, ou null */
      if (FL) [0, 1].forEach((i) => {
        const m = a.main && a.main[sens > 0 ? i : 1 - i], M = i ? U.uMb.value : U.uMa.value, C = i ? U.uMd.value : U.uMc.value;
        if (m) M.set(...m); else if (M.w) M.w = M.w < 0.004 ? 0 : M.w * Math.exp(-dt * 6);
        if (!M.w) return;
        const dx = M.x - FO[0], dy = M.y - FO[1], D = Math.hypot(dx, dy) || 1e-3, h = D * Math.sqrt(0.375 * Math.max(0, FO[3] / D - 1)) * 2, c = dx < 0 ? -1 : 1;
        C.set(FO[0] + dx / 2 + ((c * dy) / D) * Math.min(0.62, h), FO[1] + dy / 2 - ((c * dx) / D) * Math.min(0.62, h), (M.z + (i ? -1 : 1) * FO[2]) / 2);
      });
      const ry = (e.raye && a.raye) || (e.raye ? [1, -9] : [0, 9]); U.uRv.value.x += (ry[0] - U.uRv.value.x) * Math.min(1, dt * 3.2); U.uRv.value.y = ry[1];
      /* lumière propre : a.neon = [éclat, éteint 0-1, jusqu'où c'est allumé (0 rien, 1,1 tout), ombre sur tout l'animal, vitesse] */
      { const q = a.neon || [e.brille || 0, 0, 1.1, 0], k = Math.min(1, dt * (q[4] || 5)), N = U.uNe.value; N.x += (q[0] - N.x) * k; N.y += (q[1] - N.y) * k; N.z += (q[2] - N.z) * k; N.w += ((q[3] || 0) - N.w) * k; }
      if (a.fond > 0.01 || fdu > 0.01) {
        fdu += (a.fond - fdu) * Math.min(1, dt * 3);
        const cache = fdu > 0.01;
        if (a.teinte) TE.set(a.teinte).convertSRGBToLinear();
        [[body, 0.8], [voiles, 0.86], [oeilM, 0.3]].forEach(([m, k]) => { const q = m.material; if (m !== voiles && q.transparent !== cache) q.transparent = cache; q.opacity = 1 - k * (cache ? fdu : 0); q.color.setScalar(m === oeilM ? 1 : 0.72); if (cache && m !== oeilM) q.color.lerp(TE, 0.75 * fdu); });
      }
      f.joy = Math.max(0, f.joy - dt * 0.4);
      const re = 1 + 0.012 * Math.sin(t * 1.6);
      if (!e.raie) body.scale.set(1, 1, re);
      /* paupières et regard */
      f.blink -= dt;
      const dort = (f.couche && f.blink < 0) || (f.rest && f.mode === "hold");
      if ((mt -= dt) <= 0) mi = "";
      const nm = dort ? "endormi" : a.mine || mi, mn = MINES[nm], vb = Math.min(1, dt * (nm === "surpris" ? 13 : 7));
      const res = (V.sourire || 0.8) + 0.1 * Math.sin(t * 0.37), but = mn ? mn.b : [res, 0, 1, 0, 0, 0, 0, 0];
      B.forEach((q, i) => (B[i] += ((i === 0 && but[0] > 0.5 ? Math.max(but[0], res) : but[i]) - q) * vb));
      a.src += B[6];
      U.uB.value.set(B[0], borne(B[1] + 0.55 * a.bou + (nm === "endormi" ? 0.05 + 0.05 * Math.sin(t * 1.6) : nm === "gourmand" ? 0.14 * Math.sin(t * 3.4) : nm === "savoure" ? 0.12 * Math.abs(Math.sin(t * 5)) : 0)), e.raie ? Math.max(0.62, B[2]) : B[2], B[3]);
      U.uO.value.set(borne(B[7] * 1.6), RO * (0.45 + 0.47 * B[7] + 0.12 * Math.min(1, a.bou) * B[7]));
      U.uJ.value.w = B[4];
      /* ému : les yeux se remplissent, le sourire tremble un peu, et une fois sur quatre seulement, une seule larme glisse */
      pl += ((nm === "emu" ? 1 : 0) - pl) * Math.min(1, dt * 1.6);
      OE.uPl.value.set(pl < 0.01 ? 0 : pl, t);
      if (pl > 0.01) {
        if (lt > 0 || (pl > 0.75 && pleure)) lt += dt / 4.2; if (lt > 1) lt = pleure = 0;
        const R = (0.1 * e.oeilT) / S, q = lisse(0, 1, borne((lt - 0.12) / 0.7)), d = R * (0.98 + 0.8 * q), k = lisse(0.06, 0.2, lt) * (1 - lisse(0.82, 1, lt)) * lisse(0, 0.5, pl);
        e.raie ? U.uG.value.set(X(e.oeil[0] + R * (0.75 + 0.45 * q)), (e.oeil[1] - 2.5 - 2.5 * q) * S, 1.3 * S, k) : U.uG.value.set(X(e.oeil[0] + 0.12 * R), Y(e.oeil[1] + d), 1.75 * S, k);
        U.uB.value.x += 0.1 * pl * Math.sin(t * 9) * Math.max(0, Math.sin(t * 0.9));
      } else (U.uG.value.w = lt = 0), (pleure = Math.random() < 0.25 ? 1 : 0);
      if (mn && mn.r && !a.reg) a.reg = mn.r;
      OE.uE.value = B[5];
      const Q = a.paup || (mn && mn.p) || V.repos, vi = Math.min(1, dt * (a.pk || 7));
      ["x", "y", "z", "w"].forEach((q, i) => (L[q] += (Q[i] - L[q]) * vi));
      const cd = V.clin, b = (sommeil += ((dort ? 1 : 0) - sommeil) * Math.min(1, dt * 3)) > 0.02 ? sommeil : f.blink < 0 ? Math.sin(Math.min(1, -f.blink / cd) * PI) : 0;
      if (f.blink < -cd) f.blink = rnd(...V.entre);
      OE.uP.value.set(L.x + (-0.3 - L.x) * b, L.y + (-0.34 - L.y) * b, L.z * (1 - b * 0.5), L.w + ((dort ? -0.35 : 0) - L.w) * b);
      if ((rt -= dt) < 0) (rt = rnd(1.4, 3.6)), rc.set(rnd(-0.7, 0.8), rnd(-0.45, 0.45)).multiplyScalar(V.vif);
      const rr = a.reg || f.regard || [rc.x, rc.y];
      rg.x += (rr[0] - rg.x) * Math.min(1, dt * V.oeilv); rg.y += (rr[1] - rg.y) * Math.min(1, dt * V.oeilv);
      OE.uR.value.copy(rg);
      if (e.raie) OE.uVu.value.set(0.42 * vue.x, 0.42 * vue.y), OE.uTr.value += ((dort || Q[0] - Q[1] < 0.12 ? 1 : 0) - OE.uTr.value) * Math.min(1, dt * 6), U.uCi.value.set(OE.uTr.value, lisse(0.2, 0.7, OE.uP.value.w));
      OE.uClos.value = (e.raie ? 0.065 : 0.012) * (1 - lisse(0.08, 0.45, OE.uP.value.x - OE.uP.value.y)) * e.oeilT;
      f.gulp += dt * 1.6;
      if (e.poils) UP.uG.value.set(0.09 * Math.sin(t) + 0.15 * a.src - 0.12 * Math.min(1, v), a.src, 0.3 * tr);
      if (lampe) { const q = t * 1.3, l = 1.15; lampe.position.set(-l, 0.13 * l * l * Math.sin(q - l * 2.6), 0.09 * l * l * Math.sin(q * 0.8 - l * 2.2 + 1)); lampe.scale.setScalar(0.2 + 0.04 * Math.sin(t * 1.3) + 0.12 * ouvre); }
      K.shadowUpd(f);
    };
    f.corps = f0.corps;
    K.place(f, rnd(...(e.taille || [0.78, 0.88])), ...(e.ombre || [2, 0.8]));
    f.age = e.age || "adulte"; f.sieste = AGE[6]; f.longue = AGE[7]; f.curious = Math.random() < AGE[8];
    return f;
  };
  /* préparation par petites étapes (une toile à la fois), pour ouvrir l'aquarium sans à-coup : voir sync() dans scene-3d.js */
  creer.etapes = (K) => [...plan().L.map((_, i) => () => toile(i)), () => (pieces(K), (creer.pret = 1))];
  return creer;
  };

  /* ---------- caractères ---------- */
  const coeur = (o, G, a) => { if (G > a && !o.f.dit) (o.f.dit = 1), o.K.emote(o.f, "heart"); };
  const AMIE = { sourire: 0.85, tour: 1.25, vit: [0.17, 0.23], onde: 1.5, souple: 0.085, rame: 1.5, vif: 0.45, oeilv: 2.4, clin: 0.75, entre: [3, 6.5], repos: [0.3, -0.74, 0.22, 0.1], duree: 7,
    calme(a, t) { a.src = 0.15 * Math.sin(t * 0.6); },
    geste(a, G, { entre, ...o }) { const la = entre(0.1, 1.5, 5.6, 7, G), ferme = entre(1.7, 2.6, 3.7, 4.6, G), oui = entre(4.5, 4.8, 5.5, 5.9, G); a.face = 0.84 * la; a.z = 0.5 * la; a.pk = 3; a.pt = -0.17 * ferme - 0.13 * oui * Math.sin((G - 4.5) * 8); a.paup = ferme > 0.35 ? [-0.2, -0.24, 0.05, 0.55] : la > 0.3 ? [0.44, -0.62, 0.2, 0.35] : null; a.reg = [0.1, 0.12]; a.src = 1.1 * la - 0.7 * ferme; a.ouvre = 0.6 * la; a.rl = 0.06 * la; if (la > 0.2) a.mine = "content"; coeur(o, G, 4.9); } };
  const FIER = { sourire: 0.5, tour: 1.3, vit: [0.17, 0.23], onde: 1.5, souple: 0.07, rame: 4.2, vif: 0.5, oeilv: 2.6, clin: 0.5, entre: [2.8, 6], repos: [0.46, -0.8, 0.16, 0.1], duree: 6.6,
    geste(a, G, { entre, ...o }) { const la = entre(0.1, 1.2, 5.4, 6.6, G), ferme = entre(2.9, 3.6, 4.4, 5.1, G); a.face = 0.78 * la; a.z = 0.3 * la; a.pk = 4; a.pt = 0.08 * entre(0.8, 1.6, 2.6, 3.2, G) - 0.16 * ferme; a.ouvre = 1.1 * entre(0.6, 1.8, 5.2, 6.4, G); a.paup = ferme > 0.35 ? [-0.2, -0.24, 0.05, 0.55] : la > 0.3 ? [0.6, -0.8, 0.14, 0.2] : null; a.reg = [0.12, 0.1]; /* d'abord vexé qu'on le dérange, puis tout fier */ a.mine = G > 0.15 && G < 1.6 ? "boudeur" : G >= 1.6 && G < 6 ? "content" : null; if (G > 0.15 && G < 1.6) a.paup = null; coeur(o, G, 4.6); } };
  const VIF = { sourire: 1, tour: 1.9, vit: [0.34, 0.46], onde: 2.1, souple: 0.05, rame: 4.6, rameur: 1, vif: 1, oeilv: 8, clin: 0.22, entre: [1.6, 4], repos: [0.7, -0.86, 0.08, 0.1], duree: 5.6,
    calme(a, t, lisse) { const q = (t % 7) / 7; a.rl = 0.2 * (lisse(0.3, 0.38, q) - lisse(0.55, 0.63, q)) - 0.16 * (lisse(0.63, 0.71, q) - lisse(0.8, 0.88, q)); a.face = 0.22 * (lisse(0.28, 0.38, q) - lisse(0.8, 0.9, q)); a.y = 0.02 * Math.sin(t * 2.3); },
    geste(a, G, { entre, f, K, V3 }) { const la = entre(0, 0.5, 4.8, 5.6, G), g1 = entre(0.3, 0.55, 0.85, 1.05, G), g2 = entre(1, 1.25, 1.5, 1.75, G), va = entre(1.75, 2.15, 2.35, 2.9, G), se = entre(2.7, 2.95, 3.4, 3.7, G), rire = entre(3.5, 3.8, 4.7, 5.2, G); a.face = 0.78 * la; a.rl = 0.4 * g1 - 0.4 * g2; a.z = 0.2 * la + 0.6 * va; a.pk = 14; a.ry = 0.2 * se * Math.sin(G * 15); a.pt = 0.05 * rire * Math.sin(G * 11); a.y = 0.04 * rire * Math.abs(Math.sin(G * 6)); if (G > 2.15 && !f.nez) (f.nez = 1), K.onde(f, f.bec, 1), K.burst(f.g.localToWorld(new V3(0.7, 0, 0)), 5); a.paup = va > 0.8 ? [-0.1, -0.2, -0.1, 0] : G > 2.3 && G < 3.5 ? [0.3, -0.6, 0.2, 0] : rire > 0.4 ? [-0.18, -0.22, 0, 1] : [0.88, -0.9, 0, 0]; a.reg = [0.12, 0.05]; a.ouvre = 0.8 * rire; a.mine = G < 1.6 || (va > 0.3 && G < 2.4) ? "surpris" : G > 2.4 && G < 3.4 ? "boudeur" : G < 5.3 ? "rieur" : null; coeur({ f, K }, G, 4); } };
  const SEREIN = { sourire: 0.8, tour: 1.15, vit: [0.2, 0.28], onde: 1, souple: 1, rame: 1, vif: 0.45, oeilv: 2.4, clin: 0.7, entre: [3, 6.5], repos: [0.46, -0.76, 0.04, 0.15], duree: 6.8,
    geste(a, G, { entre, ...o }) { const la = entre(0.1, 1.6, 5.4, 6.8, G), ferme = entre(1.8, 2.6, 4, 4.8, G); a.face = 0.26 * la; a.z = 0.45 * la; a.rl = -0.22 * la; a.y = 0.05 * la; a.pk = 3.5; a.ouvre = la; a.pt = 0.06 * la * Math.sin(G * 1.8); a.paup = ferme > 0.35 ? [-0.2, -0.24, 0, 0.8] : la > 0.3 ? [0.6, -0.72, 0.02, 0.35] : null; a.reg = [0.05, -0.15]; a.mine = G < 1.1 ? "surpris" : la > 0.2 ? "content" : null; if (G < 1.1) a.paup = null; coeur(o, G, 4.3); } };
  const joue = (g, x, y, c, r = 6, a = 0.28) => { g.fillStyle = rond(g, x, y, 0.5, r, [[0, `rgba(${c},${a})`], [1, `rgba(${c},0)`]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const sourire = (g, x, y, l, c, e = 1.2, h = 0.4) => plume(g, x + 7, y - 2, x - l * 0.45, y + l * h, x - l, y + l * (h - 0.52), e, c, 1, (t) => 1 - 0.55 * t);
  /* opercule : un arc net, une ombre douce derrière, une lumière devant */
  const ouie = (g, d, c, cl) => { g.save(); g.translate(-1.6, 0); trait(g, d, c, 3.8, 0.09); trait(g, d, c, 2.6, 0.1); trait(g, d, c, 1.4, 0.1); g.restore(); trait(g, d, c, 0.85, 0.75); g.save(); g.translate(1, 0); trait(g, d, cl, 0.8, 0.45); g.restore(); };

  window.LAVIS = { ANIMAL, MINES, AMES: { AMIE, FIER, VIF, SEREIN }, outils: { trait, plume, etoile, deg, rond, hasard, calque, tache, flou, rgba, mix, borne, lisse, suit, joue, sourire, ouie, PI, FIN } };
}
