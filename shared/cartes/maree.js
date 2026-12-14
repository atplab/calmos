/* Cartes à collectionner, étape 4 : la marée « Bouteilles à la mer » (window.ctMaree ; maquette Maree du canevas
   « Calmos – Cartes : 1re collection commune »). Page plein écran ; la mer est dessinée en Canvas 2D : ciel et lune,
   eau irrégulière façon Ricochets mais sans WebGL (couches de bruit calculées une fois, qui glissent lentement en
   sens contraires), reflet de la lune, scintillements, vague qui monte et descend sur le sable, et les bouteilles
   reçues qui dérivent à moitié immergées. Tout avance avec le temps réel (même vitesse à 30, 60 ou 120 i/s) ; rien
   n'est écrit dans le DOM pendant l'animation ; la boucle s'arrête quand l'appli est cachée. Mode calme : mouvements
   ralentis ; mouvement réduit : image fixe. Rien du tout si CT.visible() est faux. */
(function () {
  const NOMS = { p: "Petite bouteille", v: "Bouteille verte", b: "Bouteille bleue", m: "Bouteille violette", o: "Bouteille dorée" };
  const ART = { p: "bouteille-cadeau-mer", v: "bouteille-verte-mer", b: "bouteille-bleue-mer", m: "bouteille-violette-mer", o: "bouteille-doree-mer" };
  const LARG = 30; // largeur d'une bouteille (px CSS) à mi-distance, avant perspective et échelle de l'écran
  const RAPPORT = 168 / 100; // hauteur / largeur des dessins de bouteille (viewBox 0 -6 100 168)
  const TAU = Math.PI * 2;
  const CONTRASTE = 1.1; // écart du bruit autour de 0,5 (réglé pour ressembler aux feTurbulence de la maquette)
  let M = null; // page ouverte
  let CACHE = null; // couches d'eau gardées d'une ouverture à l'autre (même taille d'écran)

  // ---------- outils ----------
  const toile = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  };
  const borne = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const doux = (p) => (1 - Math.cos(p * TAU)) / 2; // 0 → 1 → 0 sur une période, en douceur
  function graine(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function alea(g) {
    return () => {
      g = (g + 0x6d2b79f5) | 0;
      let t = Math.imul(g ^ (g >>> 15), 1 | g);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Bruit de valeurs 2D (réseau 256 × 256, interpolation douce), 3 octaves → autour de 0,5.
  function bruit(seed) {
    const r = alea(seed),
      V = new Float32Array(65536);
    for (let i = 0; i < 65536; i++) V[i] = r();
    const f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    const v = (x, y) => {
      const xi = Math.floor(x),
        yi = Math.floor(y),
        u = f(x - xi),
        w = f(y - yi),
        a = xi & 255,
        b = (xi + 1) & 255,
        c = (yi & 255) << 8,
        d = ((yi + 1) & 255) << 8,
        p = V[a | c] + (V[b | c] - V[a | c]) * u,
        q = V[a | d] + (V[b | d] - V[a | d]) * u;
      return p + (q - p) * w;
    };
    return (x, y) => (v(x, y) * 4 + v(x * 2 + 17.3, y * 2 + 5.1) * 2 + v(x * 4 + 3.7, y * 4 + 41.9)) / 7;
  }
  // Couche de bruit coloré (comme un feTurbulence + feColorMatrix de la maquette) : a = alpha selon la valeur v du
  // bruit, fondu(y) = fondu vertical 0..1.
  function couche(w, h, fx, fy, seed, rgb, a, fondu) {
    const c = toile(w, h),
      x = c.getContext("2d"),
      id = x.createImageData(c.width, c.height),
      d = id.data,
      n = bruit(seed);
    for (let j = 0; j < c.height; j++) {
      const m = fondu ? fondu(j / c.height) : 1;
      for (let i = 0, k = j * c.width * 4; i < c.width; i++, k += 4) {
        const v = 0.5 + (n(i * fx, j * fy) - 0.5) * CONTRASTE;
        d[k] = rgb[0];
        d[k + 1] = rgb[1];
        d[k + 2] = rgb[2];
        d[k + 3] = 255 * borne(a(v)) * m;
      }
    }
    x.putImageData(id, 0, 0);
    return c;
  }
  const CLAIR = [209, 237, 255],
    SOMBRE = [3, 20, 56];
  const aClair = (v) => 2.2 * v - 1.3,
    aSombre = (v) => 1.05 - 2.4 * v;
  // Fondus des 3 bandes (maquette : ga, gb, gc).
  const fondu = (haut, bas) => (y) => Math.min(haut ? 1 : borne(y / 0.22), bas ? 1 : borne((1 - y) / 0.22));

  // ---------- dessins des bouteilles (SVG de shared/cartes/art, tramés une fois par taille) ----------
  const IMG = {};
  function image(c) {
    if (IMG[c]) return IMG[c];
    const o = (IMG[c] = { ok: false, im: new Image() });
    o.im.onload = () => {
      o.ok = true;
      M && ((M.sprites = {}), M.fixe && dessiner());
    };
    o.im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent((window.CTART || {})[ART[c]] || "");
    return o;
  }
  // Deux versions par couleur : nette (hors de l'eau) et floue, ternie (sous l'eau, maquette : blur .7, saturate .6,
  // brightness .8).
  function sprite(c) {
    const s = M.sprites[c];
    if (s) return s;
    const o = image(c);
    if (!o.ok) return null;
    const w = Math.ceil(LARG * 1.3 * M.L.k * M.dpr),
      h = Math.ceil(w * RAPPORT),
      net = toile(w, h),
      flou = toile(w, h);
    net.getContext("2d").drawImage(o.im, 0, 0, w, h);
    const f = flou.getContext("2d");
    if ("filter" in f) f.filter = `blur(${(0.7 * M.dpr).toFixed(2)}px) saturate(.6) brightness(.8)`;
    f.drawImage(net, 0, 0);
    return (M.sprites[c] = { net, flou });
  }

  // ---------- mise en page et décor fixe ----------
  function mesurer() {
    const r = M.el.getBoundingClientRect(),
      W = Math.max(1, r.width),
      H = Math.max(1, r.height),
      bas = M.bas.getBoundingClientRect().top - r.top;
    const ciel = Math.round(Math.min(200, Math.max(110, H * 0.205)));
    const rive = Math.round(Math.max(ciel + 170, bas - 44));
    const k = Math.min(1.4, Math.max(0.85, Math.sqrt((W * (rive - ciel)) / (390 * 400))));
    return { W, H, ciel, rive, k };
  }

  function construire() {
    const L = (M.L = mesurer()),
      { W, H, ciel, rive } = L,
      S = rive - ciel;
    M.dpr = Math.min(window.devicePixelRatio || 1, window.CalmosIPS ? CalmosIPS.net() : 2, 2);
    M.cv.width = Math.round(W * M.dpr);
    M.cv.height = Math.round(H * M.dpr);
    M.sprites = {};
    const cle = [W, H, ciel, rive].join("|");
    if (!CACHE || CACHE.cle !== cle) CACHE = coucheEau(L, cle);
    M.fond = decor(L);
    placer();
    const r = alea(7);
    // Scintillements (maquette : petits points qui s'allument un instant), plus nombreux sous la lune.
    M.etin = [];
    for (let i = 0; i < Math.round(10 + W / 40); i++) {
      const pres = r() < 0.5,
        y = ciel + 12 + r() * (S - 50),
        d = (y - ciel) / S;
      M.etin.push({ x: pres ? L.lune[0] + (r() - 0.5) * 120 : r() * W, y, r: 0.6 + d * 1.1, T: 2.9 + r() * 2.9, ph: r() });
    }
    // Deux étoiles qui clignotent.
    M.clig = [0, 1].map(() => ({ x: 20 + r() * (W - 40), y: 14 + r() * (ciel - 40), T: 4 + r() * 2, ph: r() }));
  }

  // Couches d'eau (3 bandes × crêtes claires et creux sombres, maquette ca/sa, cb/sb, cc/sc), reflet de la lune.
  function coucheEau(L, cle) {
    const { W, ciel, rive } = L,
      S = rive - ciel,
      A = Math.min(1.6, Math.max(1, W / 390)),
      marge = Math.ceil(100 * A),
      w = W + 2 * marge;
    const B = [
      { y0: 0, y1: 0.296, f: [0.013, 0.13], g: [3, 8], fo: fondu(1, 0), m: [[-46, 1.2, 17], [38, -0.7, 23]] },
      { y0: 0.18, y1: 0.62, f: [0.0075, 0.07], g: [8, 13], fo: fondu(0, 0), m: [[-64, 2, 19], [52, -1.2, 29]] },
      { y0: 0.528, y1: 1.02, f: [0.0048, 0.042], g: [13, 18], fo: fondu(0, 1), m: [[-86, 3, 21], [70, -1.8, 31]] },
    ];
    const bandes = B.map((b) => {
      const y = ciel + b.y0 * S,
        h = (b.y1 - b.y0) * S;
      return {
        y,
        h,
        l: [
          { cv: couche(w, h, b.f[0], b.f[1], b.g[0], CLAIR, aClair, b.fo), ax: b.m[0][0] * A, ay: b.m[0][1], T: b.m[0][2] },
          { cv: couche(w, h, b.f[0] * 1.15, b.f[1] * 1.2, b.g[1], SOMBRE, aSombre, b.fo), ax: b.m[1][0] * A, ay: b.m[1][1], T: b.m[1][2] },
        ],
      };
    });
    // Reflet de la lune : traits de lumière qui glissent sous un masque fixe (maquette rf / mrf2).
    const rw = 92,
      rh = Math.round(S * 0.76),
      // Deux couches de traits qui glissent en sens contraires : là où l'une a un trou, l'autre en a souvent
      // (v1835 : avant, une seule couche au seuil élevé laissait des endroits sans reflet).
      gl = couche(rw + 40, rh, 0.02, 0.16, 21, [255, 245, 217], (v) => 3.4 * v - 1.85),
      gl2 = couche(rw + 40, rh, 0.024, 0.19, 34, [255, 245, 217], (v) => 3.4 * v - 1.85),
      masque = toile(rw, rh),
      mx = masque.getContext("2d");
    // Masque en ellipse au fondu doux (dégradé radial dessiné dans le repère étiré de l'ellipse).
    mx.translate(rw / 2, rh * 0.4);
    mx.scale(1, rh / rw);
    // Le dégradé s'éteint avant le bord de l'ellipse et du rectangle : aucun bord net (v1832).
    const gr = mx.createRadialGradient(0, -0.1 * rw, 0, 0, -0.1 * rw, rw * 0.46);
    gr.addColorStop(0, "#fff");
    gr.addColorStop(0.55, "rgba(255,255,255,.85)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    mx.fillStyle = gr;
    mx.beginPath();
    mx.arc(0, 0, rw / 2, 0, TAU);
    mx.fill();
    return { cle, bandes, marge, reflet: { gl, gl2, masque, rw, rh, tmp: toile(rw, rh) } };
  }

  function decor(L) {
    const { W, H, ciel, rive } = L,
      S = rive - ciel,
      d = M.dpr,
      c = toile(W * d, H * d),
      x = c.getContext("2d"),
      r = alea(11);
    x.scale(d, d);
    // Ciel.
    let g = x.createLinearGradient(0, 0, 0, ciel);
    g.addColorStop(0, "#040716");
    g.addColorStop(0.7, "#121b46");
    g.addColorStop(1, "#1d2a5c");
    x.fillStyle = g;
    x.fillRect(0, 0, W, ciel + 2);
    x.fillStyle = "#e8eeff";
    for (let i = 0, n = Math.round((W * ciel) / 4200); i < n; i++) {
      x.globalAlpha = 0.4 + r() * 0.4;
      x.beginPath();
      x.arc(r() * W, r() * (ciel - 8), 0.7 + r() * 0.6, 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
    // Lune et son halo.
    const lx = Math.round(W * 0.78),
      ly = Math.round(Math.max(64, ciel * 0.58));
    L.lune = [lx, ly];
    g = x.createRadialGradient(lx, ly, 0, lx, ly, 74);
    g.addColorStop(0, "rgba(246,236,205,.5)");
    g.addColorStop(0.45, "rgba(188,210,255,.12)");
    g.addColorStop(1, "rgba(188,210,255,0)");
    x.fillStyle = g;
    x.fillRect(lx - 74, ly - 74, 148, 148);
    x.fillStyle = "#f5eccf";
    x.beginPath();
    x.arc(lx, ly, 19, 0, TAU);
    x.fill();
    x.fillStyle = "rgba(230,218,180,.7)";
    x.beginPath();
    x.arc(lx - 6, ly - 5, 4, 0, TAU);
    x.fill();
    x.fillStyle = "rgba(230,218,180,.6)";
    x.beginPath();
    x.arc(lx + 6, ly + 6, 2.6, 0, TAU);
    x.fill();
    // Mer.
    g = x.createLinearGradient(0, ciel, 0, rive + 30);
    [[0, "#14305e"], [0.06, "#0b2350"], [0.38, "#0f3a70"], [0.7, "#155d8a"], [0.9, "#1f7f9f"], [1, "#3398ae"]].forEach((s) => g.addColorStop(s[0], s[1]));
    x.fillStyle = g;
    x.fillRect(0, ciel, W, S + 30);
    // Lueur de la lune sur l'eau.
    const lueur = (cy, rx, ry) => {
      x.save();
      x.translate(lx, cy);
      x.scale(1, ry / rx);
      const q = x.createRadialGradient(0, 0, 0, 0, 0, rx);
      q.addColorStop(0, "rgba(233,228,200,.16)");
      q.addColorStop(1, "rgba(233,228,200,0)");
      x.fillStyle = q;
      x.beginPath();
      x.arc(0, 0, rx, 0, TAU);
      x.fill();
      x.restore();
    };
    lueur(ciel + S * 0.37, 50, S * 0.37);
    lueur(ciel + S * 0.13, 30, S * 0.125);
    // Grain de l'eau (maquette « grain », opacité .25).
    x.globalAlpha = 0.25;
    x.drawImage(couche(W, S, 0.005, 0.05, 7, [184, 219, 255], (v) => 1.4 * v - 0.62), 0, ciel, W, S);
    x.globalAlpha = 1;
    // Brume à l'horizon.
    g = x.createLinearGradient(0, ciel - 6, 0, ciel + 24);
    g.addColorStop(0, "rgba(159,184,232,.22)");
    g.addColorStop(1, "rgba(159,184,232,0)");
    x.fillStyle = g;
    x.fillRect(0, ciel - 6, W, 30);
    // Sable (la vague, dessinée à chaque image, le recouvre en partie).
    g = x.createLinearGradient(0, rive - 10, 0, H);
    g.addColorStop(0, "#b98f5c");
    g.addColorStop(0.1, "#dcb784");
    g.addColorStop(1, "#f3d8ac");
    x.fillStyle = g;
    x.fillRect(0, rive - 10, W, H - rive + 10);
    x.fillStyle = "rgba(150,92,52,.28)";
    for (let i = 0, n = Math.round((W * (H - rive)) / 900); i < n; i++) x.fillRect(r() * W, rive + 22 + r() * (H - rive), 1.3, 1.3);
    // Coquillage et étoile de mer.
    coquillage(x, W * 0.07, rive + 34);
    etoile(x, W * 0.9, rive + 30);
    return c;
  }
  function coquillage(x, cx, cy) {
    x.save();
    x.translate(cx, cy);
    x.rotate(-0.3);
    x.fillStyle = "#f6e6dc";
    x.strokeStyle = "#c79b86";
    x.lineWidth = 0.9;
    x.beginPath();
    x.moveTo(0, 5);
    x.arc(0, 5, 8, Math.PI * 1.1, Math.PI * 1.9);
    x.closePath();
    x.fill();
    x.stroke();
    for (let i = -2; i <= 2; i++) {
      x.beginPath();
      x.moveTo(0, 5);
      x.lineTo(Math.sin(i * 0.33) * 8, 5 - Math.cos(i * 0.33) * 8);
      x.stroke();
    }
    x.restore();
  }
  function etoile(x, cx, cy) {
    x.save();
    x.translate(cx, cy);
    x.rotate(0.4);
    x.fillStyle = "#e0704a";
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2,
        R = i % 2 ? 2.6 : 7;
      x.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    }
    x.closePath();
    x.fill();
    x.restore();
  }

  // ---------- bouteilles ----------
  // Place chaque bouteille (de la plus ancienne à la plus récente) : candidats tirés d'après son id, on garde le
  // plus éloigné des autres → mêmes places d'une ouverture à l'autre.
  function placer() {
    const { W, ciel, rive, k } = M.L,
      haut = ciel + 22,
      bas = rive - 30,
      pos = [];
    const avant = new Map((M.bt || []).map((b) => [b.i, b]));
    M.bt = M.liste.map((x) => {
      const r = alea(graine(x.i));
      let best = null,
        bd = -1;
      for (let n = 0; n < 14; n++) {
        const px = W * (0.08 + 0.84 * r()),
          d = r(),
          py = haut + d * (bas - haut);
        let m = 1e9;
        for (const p of pos) m = Math.min(m, Math.hypot((px - p[0]) * 0.8, (py - p[1]) * 1.6));
        if (m > bd) (bd = m), (best = [px, py, d]);
      }
      pos.push(best);
      const a = avant.get(x.i);
      return {
        i: x.i,
        c: x.c,
        x: best[0],
        y: best[1],
        s: 0.8 + 0.45 * best[2],
        r: (r() < 0.5 ? -1 : 1) * (56 + r() * 24),
        T: 4.4 + r() * 1.2,
        ph: r(),
        ph2: r(),
        f: [r() * TAU, r() * TAU, r() * TAU],
        vu: a ? a.vu : M.t,
      };
    });
    M.bt.sort((a, b) => a.y - b.y);
    M.k = k;
  }
  // Position de la bouteille à l'instant t (dérive lente, balancement).
  function pose(b, t) {
    const L = M.L,
      e = b.s * L.k,
      p = doux(t / b.T + b.ph),
      dx = (7 * Math.sin(t * 0.11 + b.f[0]) + 3.5 * Math.sin(t * 0.23 + b.f[1])) * e,
      dy = 1.6 * Math.sin(t * 0.17 + b.f[2]) * e;
    return { x: b.x + dx, y: b.y + dy, bob: p, e };
  }
  function dessinerBouteille(c, b, t) {
    const sp = sprite(b.c);
    if (!sp) return;
    const P = pose(b, t),
      e = P.e,
      bw = LARG * e,
      bh = bw * RAPPORT,
      wl = P.y + 0.115 * bw,
      a = ((b.r + 5 * P.bob) * Math.PI) / 180,
      cy = P.y - 2 * e * P.bob,
      L2 = bh * 0.7,
      apparait = borne((t - b.vu) / 0.8);
    if (apparait <= 0) return;
    c.globalAlpha = apparait;
    // Partie sous l'eau : floue, ternie, un peu tassée.
    c.save();
    c.beginPath();
    c.rect(P.x - L2, wl, 2 * L2, L2);
    c.clip();
    c.globalAlpha = 0.42 * apparait;
    c.translate(P.x, cy + 1.5 * e);
    c.scale(1, 0.94);
    c.rotate(a);
    c.drawImage(sp.flou, -bw / 2, -bh / 2, bw, bh);
    c.restore();
    // Partie hors de l'eau.
    c.save();
    c.beginPath();
    c.rect(P.x - L2, wl - 2 * L2, 2 * L2, 2 * L2);
    c.clip();
    c.translate(P.x, cy);
    c.rotate(a);
    c.drawImage(sp.net, -bw / 2, -bh / 2, bw, bh);
    c.restore();
    // Ronds dans l'eau autour de la bouteille.
    c.lineWidth = 1.4;
    c.strokeStyle = "rgba(232,246,255,.26)";
    c.beginPath();
    c.ellipse(P.x, wl, 19 * e, 3 * e, 0, 0, TAU);
    c.stroke();
    if (!M.lent) {
      const q = (t / 3.4 + b.ph2) % 1,
        z = 0.7 + q;
      c.globalAlpha = 0.55 * (1 - q) * apparait;
      c.lineWidth = 1.2;
      c.strokeStyle = "rgba(232,246,255,.32)";
      c.beginPath();
      c.ellipse(P.x, wl, 24 * e * z, 4 * e * z, 0, 0, TAU);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  // ---------- image ----------
  function dessiner() {
    if (!M || !M.fond) return;
    const c = M.ctx,
      t = M.t,
      d = M.dpr,
      { W, ciel, rive } = M.L,
      E = CACHE;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.drawImage(M.fond, 0, 0);
    c.setTransform(d, 0, 0, d, 0, 0);
    // Eau : chaque couche fait un aller-retour lent (maquette : animateTransform, 17 à 31 s).
    for (const b of E.bandes)
      for (const l of b.l) {
        const p = doux(t / l.T);
        c.drawImage(l.cv, -E.marge + l.ax * p, b.y + l.ay * p, l.cv.width, b.h);
      }
    // Reflet de la lune.
    const R = E.reflet,
      rx = R.tmp.getContext("2d");
    rx.globalCompositeOperation = "copy";
    rx.drawImage(R.gl, -20 - 14 * doux(t / 9), 0);
    rx.globalCompositeOperation = "source-over";
    rx.drawImage(R.gl2, -20 + 12 * doux(t / 11) - 6, 0);
    rx.globalCompositeOperation = "destination-in";
    rx.drawImage(R.masque, 0, 0);
    c.drawImage(R.tmp, M.L.lune[0] - R.rw / 2, ciel, R.rw, R.rh);
    // Scintillements et étoiles qui clignotent.
    c.fillStyle = "#fff8e6";
    for (const s of M.etin) {
      const p = (t / s.T + s.ph) % 1;
      if (p < 0.42 || p > 0.58) continue;
      c.globalAlpha = 0.85 * (1 - Math.abs(p - 0.5) / 0.08);
      c.beginPath();
      c.arc(s.x, s.y, s.r, 0, TAU);
      c.fill();
    }
    c.fillStyle = "#e8eeff";
    for (const s of M.clig) {
      c.globalAlpha = 0.2 + 0.45 * (1 - doux(t / s.T + s.ph));
      c.beginPath();
      c.arc(s.x, s.y, 1.2, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
    // La vague monte et descend sur le sable.
    const flux = 9 * (doux(t / 7.5) - 0.5),
      bord = (x) => rive + 4 - flux + 5 * Math.sin(x * 0.021 + t * 0.5) + 2.5 * Math.sin(x * 0.057 - t * 0.8);
    let g = c.createLinearGradient(0, rive - 12, 0, rive + 20);
    g.addColorStop(0, "#3398ae");
    g.addColorStop(0.55, "rgba(127,208,220,.5)");
    g.addColorStop(1, "rgba(233,251,255,.55)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, rive - 12);
    c.lineTo(W, rive - 12);
    for (let x = W; x >= -12; x -= 12) c.lineTo(x, bord(x));
    c.closePath();
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "rgba(255,255,255,.8)";
    c.beginPath();
    for (let x = -12; x <= W + 12; x += 12) c.lineTo(x, bord(x));
    c.stroke();
    c.lineWidth = 1.2;
    c.strokeStyle = "rgba(255,255,255,.3)";
    c.beginPath();
    for (let x = -12; x <= W + 12; x += 12) c.lineTo(x, bord(x + 40) - 8 + 2 * Math.sin(t * 0.7));
    c.stroke();
    // Bouteilles, des plus lointaines aux plus proches.
    for (const b of M.bt) dessinerBouteille(c, b, t);
    // Plouf du toucher.
    if (M.plouf) {
      const q = (t - M.plouf.t) / 0.9;
      if (q >= 1) M.plouf = null;
      else
        for (let i = 0; i < 2; i++) {
          const z = q * (1 + i * 0.5);
          c.globalAlpha = (1 - q) * 0.7;
          c.lineWidth = 1.6;
          c.strokeStyle = "#e8f6ff";
          c.beginPath();
          c.ellipse(M.plouf.x, M.plouf.y, 10 + 30 * z, 2 + 6 * z, 0, 0, TAU);
          c.stroke();
        }
      c.globalAlpha = 1;
    }
  }

  function boucle(now) {
    if (!M) return;
    M.raf = 0;
    const dt = Math.min(0.1, (now - (M.prec || now)) / 1000);
    M.prec = now;
    M.t += dt * (M.lent ? 0.5 : 1);
    dessiner();
    relancer();
  }
  function relancer() {
    if (M && !M.raf && !M.fixe && !document.hidden) M.raf = requestAnimationFrame(boucle);
  }
  function visib() {
    if (!M) return;
    if (document.hidden) M.raf && (cancelAnimationFrame(M.raf), (M.raf = 0));
    else (M.prec = 0), relancer();
  }

  // ---------- toucher ----------
  function trouver(px, py) {
    let best = null,
      bd = 1e9;
    for (const b of M.bt) {
      const P = pose(b, M.t),
        d = Math.hypot(px - P.x, py - P.y);
      if (d < Math.max(30, 1.1 * LARG * P.e) && d <= bd) (bd = d), (best = b);
    }
    return best;
  }
  function toucher(b) {
    if (!b) return;
    const P = pose(b, M.t);
    M.plouf = { x: P.x, y: P.y + 0.115 * LARG * P.e, t: M.t };
    try {
      vib(10);
    } catch (e) {}
    M.fixe && dessiner();
    // Étape 4b : la bouteille est ramassée et on peut l'ouvrir.
    gToast("Bientôt, tu pourras la ramasser et l'ouvrir");
  }

  // ---------- page ----------
  const ICO = {
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    col: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="12" height="16" rx="2"/><path d="M8 7.5h4M8 11h4"/><path d="M16 6.5l3 .8-3.2 12-6.2-1.7"/></svg>',
    ech: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
    kio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l2-5h14l2 5"/><path d="M3 9c0 1.7 1.3 2.5 3 2.5S9 10.7 9 9c0 1.7 1.3 2.5 3 2.5s3-.8 3-2.5c0 1.7 1.3 2.5 3 2.5S21 10.7 21 9"/><path d="M5 11.5V20h14v-8.5"/><path d="M10 20v-5h4v5"/></svg>',
  };
  function html() {
    const n = M.liste.length,
      mini = window.ctMiniBouteille ? ctMiniBouteille(n ? M.liste[n - 1].c : "v") : "",
      j = CT.jour(),
      max = (window.CTD && CTD.REGLES.jeuMax) || 4;
    let aide = "Touche une bouteille pour la ramasser";
    if (!n) {
      const k = CT.prochaine();
      aide = `Aucune bouteille pour l'instant<small>${k ? `Prochaine dans ${k} niveau${k > 1 ? "x" : ""}` : "Prochaine demain"}</small>`;
    }
    const bt = (a, ico, nom) => `<button class="ctm-bt ctm-pap" data-a="ctmBientot" data-v="${a}"><i>${ico}</i><span>${nom}</span></button>`;
    return `<canvas class="ctm-cv" aria-hidden="true"></canvas><div class="ctm-haut"><button class="ctm-ret ctm-pap" data-a="ctmRetour" aria-label="Retour">${ICO.ret}</button><h1>Bouteilles à la mer</h1><div class="ctm-nb ctm-pap" role="img" aria-label="${n} bouteille${n > 1 ? "s" : ""}">${mini}${n}</div></div><div class="ctm-aide">${aide}</div><div class="ctm-lst">${M.liste
      .map((b) => `<button data-a="ctmPrendre" data-v="${b.i}">${NOMS[b.c] || "Bouteille"} : la ramasser</button>`)
      .join("")}</div><div class="ctm-bas"><div class="ctm-rang">${bt("col", ICO.col, "Collections")}${CT.echanges() ? bt("ech", ICO.ech, "Échanger") : ""}${bt("kio", ICO.kio, "Kiosque")}</div><div class="ctm-pied">${typeof UNL === "function" && UNL() ? '<button class="ctm-test" data-a="ctmTest">+ Bouteilles de test</button><span></span>' : ""}En jouant : ${Math.min(j.g, max)} / ${max} aujourd’hui</div></div>`;
  }

  function ouvrirPage() {
    if (typeof CT === "undefined" || !CT.visible() || M) return;
    const el = document.createElement("div");
    el.className = "ctm";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Bouteilles à la mer");
    M = { el, t: 0, liste: CT.bouteilles(), bt: [], sprites: {}, raf: 0, prec: 0 };
    document.body.appendChild(el);
    remplir();
    const reduit = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    M.fixe = reduit;
    M.lent = !reduit && CT.calme();
    for (const c of new Set(M.liste.map((b) => b.c))) image(c);
    construire();
    if (M.fixe) M.t = 3;
    for (const b of M.bt) b.vu = M.t - (M.fixe ? 1 : 0.2 + Math.random() * 0.5);
    dessiner();
    relancer();
    requestAnimationFrame(() => M && M.el === el && el.classList.add("on"));
    M.ro =
      typeof ResizeObserver === "function" &&
      new ResizeObserver(() => {
        clearTimeout(M.rt);
        M.rt = setTimeout(() => M && M.el === el && (construire(), dessiner()), 120);
      });
    M.ro && M.ro.observe(el);
    document.addEventListener("visibilitychange", visib);
    M.bk = window.__calmosBack;
    window.__calmosBack = M.fn = () => (fermer(), !0);
  }

  // (Re)dessine le DOM de la page (en-tête, aide, liste, boutons) ; le canvas est recréé.
  function remplir() {
    M.el.innerHTML = html();
    M.cv = M.el.querySelector(".ctm-cv");
    M.ctx = M.cv.getContext("2d");
    M.bas = M.el.querySelector(".ctm-bas");
    M.cv.addEventListener("pointerdown", (e) => {
      const r = M.cv.getBoundingClientRect();
      toucher(trouver(e.clientX - r.left, e.clientY - r.top));
    });
  }
  // Mode illimité seulement (tests) : quelques bouteilles de chaque couleur, tirées pour de vrai.
  function test() {
    if (!M || !(typeof UNL === "function" && UNL())) return;
    let n = 0;
    for (const c of ["p", "v", "b", "m", "o", "p", "v"]) CT.recevoir(c, "test") && n++;
    if (!n) return gToast("La marée est pleine (30 bouteilles)");
    M.liste = CT.bouteilles();
    for (const c of new Set(M.liste.map((b) => b.c))) image(c);
    remplir();
    construire();
    if (M.fixe) for (const b of M.bt) b.vu = M.t - 1;
    dessiner();
    gToast(`+${n} bouteille${n > 1 ? "s" : ""} de test`);
  }

  function fermer() {
    if (!M) return;
    const m = M;
    M = null;
    m.raf && cancelAnimationFrame(m.raf);
    m.ro && m.ro.disconnect();
    clearTimeout(m.rt);
    document.removeEventListener("visibilitychange", visib);
    window.__calmosBack === m.fn && (window.__calmosBack = m.bk);
    m.el.classList.remove("on");
    setTimeout(() => m.el.remove(), 300);
    // Le compteur du bouton de la page Jeux peut avoir changé.
    try {
      cur === null && document.querySelector(".tile") && home();
    } catch (e) {}
  }

  window.ctMaree = ouvrirPage;
  setTimeout(
    () =>
      Object.assign(act, {
        ctmRetour: fermer,
        ctmTest: test,
        ctmPrendre: (id) => M && toucher(M.bt.find((b) => b.i === id)),
        ctmBientot: (v) =>
          gToast({ col: "Les collections arrivent bientôt", ech: "Les échanges arrivent bientôt", kio: "Le Kiosque de Zeni arrive bientôt" }[v] || "Bientôt"),
      }),
    0,
  );
})();
