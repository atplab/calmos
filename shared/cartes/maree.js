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
  // Halo de la bouteille ramassée (maquette MareeRamasser : #8cc1ff pour la bleue) et couleur de la ligne « N cartes ».
  const HALO = { p: "#ffdcae", v: "#9fe8b8", b: "#8cc1ff", m: "#cdaaff", o: "#ffd77a" };
  const VOL = 0.6; // durée du trajet de la bouteille ramassée (s)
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
  // SVG d'une toile : largeur et hauteur écrites (sans elles, Firefox ne dessine rien dans un canvas).
  const svgUrl = (t) => {
    const s = String(t || ""),
      vb = (s.match(/viewBox="([^"]+)"/) || [])[1],
      tete = (s.match(/<svg[^>]*>/) || [""])[0];
    if (!vb || /\swidth=/.test(tete)) return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    const [, , w, h] = vb.split(/[\s,]+/).map(Number);
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s.replace("<svg", `<svg width="${w * 4}" height="${h * 4}"`));
  };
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
    o.im.src = svgUrl((window.CTART || {})[ART[c]]);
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
    if (souris()) M.dpr = Math.min(M.dpr, Math.max(1, Math.sqrt(2.6e6 / (W * H)))); // très grand écran : image de 2,6 Mpx au plus
    M.cv.width = Math.round(W * M.dpr);
    M.cv.height = Math.round(H * M.dpr);
    M.sprites = {};
    const cle = [W, H, ciel, rive].join("|");
    if (!CACHE || CACHE.cle !== cle) CACHE = coucheEau(L, cle);
    M.fond = decor(L);
    placer();
    M.prise && M.pr && preparerPrise();
    M.ouv && M.ouv.L && dispoOuv();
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
  // Ordinateur : la bouteille sous la souris (ou choisie avec Tab) grossit un peu, s'éclaire et dit son nom.
  const souris = () => typeof Appareil !== "undefined" && Appareil.souris();
  function viser(b) {
    const i = b ? b.i : null;
    if (!M || M.vise === i) return;
    M.vise = i;
    M.cv.style.cursor = i ? "pointer" : "";
    M.fixe && dessiner();
  }
  function dessinerNom(c, b, t) {
    const P = pose(b, t),
      q = b.hv || 0;
    if (q < 0.05) return;
    const nom = NOMS[b.c] || "Bouteille",
      fs = 14;
    c.save();
    c.font = `700 ${fs}px "Nunito Sans", system-ui, sans-serif`;
    const w = c.measureText(nom).width + 24,
      h = 28,
      x = Math.min(M.L.W - w - 8, Math.max(8, P.x - w / 2)),
      y = P.y - 34 * P.e - h - 4 * q;
    c.globalAlpha = q;
    c.fillStyle = "rgba(8,12,36,.82)";
    c.beginPath();
    c.roundRect ? c.roundRect(x, y, w, h, h / 2) : c.rect(x, y, w, h);
    c.fill();
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(nom, x + w / 2, y + h / 2 + 1);
    c.restore();
  }
  function dessinerBouteille(c, b, t) {
    const sp = sprite(b.c);
    if (!sp) return;
    const P = pose(b, t);
    if (M.vise === b.i || b.hv) {
      const but = M.vise === b.i && !M.prise ? 1 : 0;
      b.hv = M.fixe ? but : Math.abs(but - (b.hv || 0)) < 0.02 ? but : (b.hv || 0) + (but - (b.hv || 0)) * 0.22;
      if (b.hv) {
        const R = 62 * P.e,
          g = c.createRadialGradient(P.x, P.y, 0, P.x, P.y, R);
        g.addColorStop(0, HALO[b.c] + "8c");
        g.addColorStop(1, HALO[b.c] + "00");
        c.globalAlpha = b.hv;
        c.fillStyle = g;
        c.fillRect(P.x - R, P.y - R, 2 * R, 2 * R);
        c.globalAlpha = 1;
        P.e *= 1 + 0.16 * b.hv;
      }
    }
    const e = P.e,
      bw = LARG * e,
      bh = bw * RAPPORT,
      wl = P.y + 0.115 * bw,
      a = ((b.r + 5 * P.bob) * Math.PI) / 180,
      cy = P.y - 2 * e * P.bob,
      L2 = bh * 0.7,
      apparait = borne((t - b.vu) / 0.8) * (b.ma == null ? 1 : b.ma);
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
    for (const b of M.bt) if (!M.prise || b.i !== M.prise.i || M.prise.fondu) dessinerBouteille(c, b, t);
    for (const b of M.bt) b.hv && !M.prise && dessinerNom(c, b, t);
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
    if (M.ouv) dessinerOuv(c);
    else if (M.prise) dessinerPrise(c);
    if (M.sortie) dessinerSortie(c);
  }

  function boucle(now) {
    if (!M) return;
    M.raf = 0;
    const dt = Math.min(0.1, (now - (M.prec || now)) / 1000);
    M.prec = now;
    if (!M.fixe) M.t += dt * (M.lent ? 0.5 : 1);
    M.tr += dt; // temps réel (ramassage et ouverture : même durée en mode calme)
    dessiner();
    relancer();
  }
  function relancer() {
    if (M && !M.raf && !M.album && (!M.fixe || (M.ouv && M.ouv.bouge) || M.sortie) && !document.hidden) M.raf = requestAnimationFrame(boucle);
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
    if (!b || M.prise) return;
    ramasser(b);
  }

  // ---------- ramasser (étape 4b, maquette MareeRamasser) ----------
  // La bouteille touchée sort de l'eau et monte au centre (VOL s), agrandie, avec un halo qui pulse et des gouttes ;
  // un voile assombrit la mer (qui continue de bouger). Le texte et les boutons sont dans le DOM (.ctm-prise), écrits
  // une seule fois. Mode calme : fondu d'une seconde sans trajet ; mouvement réduit : tout de suite à sa place.
  const lisse = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q));
  const sortie = (q) => (q >= 1 ? 1 : 1 - Math.pow(1 - q, 3));
  const btPar = (i) => M.bt.find((b) => b.i === i);

  // Provenance d'une bouteille d'après sa source (b.s) : "jour", "jeu", "aq:15", "ami:Pseudo", "col:rec", "test".
  function provenance(b) {
    const s = String(b.s || ""),
      [k, v] = [s.split(":")[0], s.slice(s.indexOf(":") + 1)];
    if (k === "test") return "Bouteille de test";
    if (k === "jour") return "Cadeau du jour";
    if (k === "jeu") return "Gagnée en jouant";
    if (k === "aq" && v) return `Reçue au palier ${v} de l’aquarium`;
    if (k === "conte" && v) return `Reçue au chapitre ${v} de l’histoire`;
    if (k === "ami" && v) return `Offerte par ${v}`;
    if (k === "col" && window.CTD) {
      const c = CTD.COLL.find((x) => x.id === v);
      if (c) return `Récompense de « ${c.nom} »`;
    }
    try {
      return "Reçue le " + new Date(b.t).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
    } catch (e) {
      return "";
    }
  }
  function contenu(c) {
    const B = window.CTD && CTD.BOUT[c];
    if (!B) return "";
    return `${B.n} cartes` + (B.g >= 0 ? ` · au moins 1 ${CTD.RAR[B.g].nom.toLowerCase()}` : "");
  }

  // Sons doux (Web Audio de l'appli, coupés avec les effets sonores), synthétisés : verre, eau, bouchon, papier, note.
  let BRUIT = null;
  function audio() {
    try {
      if (typeof AC === "undefined" || !AC || typeof mg === "undefined" || !mg || !prefs().sfx) return null;
      if (!BRUIT) {
        BRUIT = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
        const d = BRUIT.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      return AC;
    } catch (e) {
      return null;
    }
  }
  // Note simple : fréquence f0 → f1 pendant g secondes, volume v, extinction d.
  function ton(t, f0, f1, g, v, d, type = "sine") {
    const o = AC.createOscillator(),
      a = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + g);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(v, t + 0.004);
    a.gain.setTargetAtTime(0, t + 0.006, d);
    o.connect(a).connect(mg);
    o.start(t);
    o.stop(t + 0.03 + d * 6);
  }
  // Bruit filtré : filtre type, fréquence f0 → f1, volume v, extinction d.
  function souffle(t, type, f0, f1, q, v, d, dur = 0.6) {
    const b = AC.createBufferSource(),
      fi = AC.createBiquadFilter(),
      a = AC.createGain();
    b.buffer = BRUIT;
    b.playbackRate.value = 0.8 + Math.random() * 0.4;
    fi.type = type;
    fi.Q.value = q;
    fi.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) fi.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(v, t + 0.006);
    a.gain.setTargetAtTime(0, t + 0.01, d);
    b.connect(fi).connect(a).connect(mg);
    b.start(t, Math.random() * 0.3);
    b.stop(t + dur);
  }
  // Tintement de verre (bouteille effleurée) : partiels d'un verre (1 ; 2,32 ; 4,25), chacun doublé et très
  // légèrement désaccordé (battement doux), les aigus s'éteignent plus vite ; petit « tic » d'attaque ; le tout
  // adouci par un passe-bas.
  function verre(t, v, h = 1) {
    const sortieV = AC.createBiquadFilter(),
      g = AC.createGain();
    sortieV.type = "lowpass";
    sortieV.frequency.value = 4200;
    sortieV.Q.value = 0.4;
    g.gain.value = v;
    g.connect(sortieV).connect(mg);
    const f0 = 1520 * h;
    for (const [k, a, d] of [
      [1, 1, 0.16],
      [2.32, 0.42, 0.09],
      [4.25, 0.14, 0.045],
    ])
      for (const dt of [-0.0018, 0.0018]) {
        const o = AC.createOscillator(),
          e = AC.createGain();
        o.frequency.value = f0 * k * (1 + dt);
        e.gain.setValueAtTime(0, t);
        e.gain.linearRampToValueAtTime(a * 0.5, t + 0.003);
        e.gain.setTargetAtTime(0, t + 0.004, d);
        o.connect(e).connect(g);
        o.start(t);
        o.stop(t + d * 7);
      }
    // Le « tic » du contact.
    const b = AC.createBufferSource(),
      fi = AC.createBiquadFilter(),
      e = AC.createGain();
    b.buffer = BRUIT;
    fi.type = "bandpass";
    fi.frequency.value = 3200 * h;
    fi.Q.value = 1.2;
    e.gain.setValueAtTime(0.35, t);
    e.gain.setTargetAtTime(0, t + 0.001, 0.004);
    b.connect(fi).connect(e).connect(g);
    b.start(t, Math.random() * 0.5);
    b.stop(t + 0.04);
  }
  function son(type) {
    if (!audio()) return;
    try {
      const n = AC.currentTime + 0.005,
        v = M && M.lent ? 0.88 : 1.6;
      if (type === "prise") {
        // La bouteille sort de l'eau (goutte qui remonte), puis deux petits tintements de verre.
        ton(n, 300, 620, 0.12, 0.05 * v, 0.04);
        souffle(n, "bandpass", 1600, 900, 1.2, 0.03 * v, 0.05, 0.25);
        verre(n + 0.07, 0.05 * v);
        verre(n + 0.19, 0.022 * v, 1.04);
      } else if (type === "plouf") {
        // La bouteille retombe dans l'eau : éclaboussure (bruit qui s'assourdit), coup sourd, bulles, tintement.
        souffle(n, "lowpass", 3200, 420, 0.7, 0.11 * v, 0.12, 0.6);
        souffle(n + 0.02, "bandpass", 900, 500, 1.5, 0.05 * v, 0.09, 0.4);
        ton(n, 150, 70, 0.12, 0.06 * v, 0.05);
        for (const [dt, f] of [
          [0.09, 520],
          [0.15, 680],
          [0.22, 600],
          [0.3, 760],
        ])
          ton(n + dt, f, f * 1.9, 0.05, 0.03 * v, 0.025);
        verre(n + 0.01, 0.018 * v, 0.9);
      } else if (type === "bouchon") {
        // Le bouchon saute : petit « pop » d'air et tintement du goulot.
        souffle(n, "highpass", 1800, 1800, 0.7, 0.07 * v, 0.012, 0.08);
        ton(n, 920, 320, 0.06, 0.09 * v, 0.03);
        verre(n + 0.04, 0.035 * v, 1.08);
      } else if (type === "papier") {
        // Le parchemin se déroule : petits froissements irréguliers.
        let t = n;
        for (let i = 0; i < 7; i++) {
          souffle(t, "bandpass", 2600 + Math.random() * 2400, 2200, 0.8, (0.034 + Math.random() * 0.036) * v, 0.02 + Math.random() * 0.02, 0.15);
          t += 0.05 + Math.random() * 0.06;
        }
      } else if (type === "note") {
        // Carte nouvelle : petite note douce (une seule, plus basse, en mode calme).
        if (M && M.lent) return ton(n, 1046, 1046, 0, 0.03, 0.18, "triangle");
        ton(n, 1046, 1046, 0, 0.04, 0.16, "triangle");
        ton(n + 0.11, 1568, 1568, 0, 0.035, 0.22, "triangle");
      }
    } catch (e) {}
  }

  function ramasser(b) {
    const P = pose(b, M.t),
      bw = LARG * P.e;
    M.prise = {
      i: b.i,
      c: b.c,
      t0: M.tr,
      etat: "monte",
      fondu: M.lent, // mode calme : la bouteille s'efface sur la mer pendant que la grande apparaît
      de: { x: P.x, y: P.y - 2 * P.e * P.bob, a: ((b.r + 5 * P.bob) * Math.PI) / 180, w: bw },
    };
    M.plouf = { x: P.x, y: P.y + 0.115 * bw, t: M.t };
    M.el.classList.add("pris");
    const d = document.createElement("div");
    d.className = "ctm-prise";
    d.innerHTML = `<div class="ctm-pinfo" role="group" aria-label="${NOMS[b.c] || "Bouteille"}"><h2>${NOMS[b.c] || "Bouteille"}</h2><div class="ctm-pcont" style="color:${HALO[b.c] || "#8cc1ff"}">${contenu(b.c)}</div><div class="ctm-pprov">${provenance(M.liste.find((x) => x.i === b.i) || b)}</div></div><div class="ctm-pbts"><button class="ctm-pap ctm-pouv" data-a="ctmOuvrir">Ouvrir</button><button class="ctm-pre" data-a="ctmRemettre">La remettre à l’eau</button></div>`;
    M.el.appendChild(d);
    M.pr = d;
    preparerPrise();
    precharger(b);
    requestAnimationFrame(() => M && M.pr === d && d.classList.add("on"));
    setTimeout(() => M && M.pr === d && d.querySelector(".ctm-pouv").focus({ preventScroll: true }), M.fixe ? 0 : 450);
    son("prise");
    try {
      vib(10);
    } catch (e) {}
    if (M.fixe) dessiner();
  }

  // Place de la grande bouteille (entre l'en-tête et le texte) et dessin agrandi, avec son ombre, tramé une fois.
  function preparerPrise() {
    const p = M.prise,
      r = M.el.getBoundingClientRect(),
      haut = M.el.querySelector(".ctm-haut").getBoundingClientRect().bottom - r.top,
      txt = M.pr ? M.pr.querySelector(".ctm-pinfo").getBoundingClientRect().top - r.top : M.L.H * 0.62,
      place = Math.max(80, txt - haut),
      bh = Math.max(84, Math.min(174, place * 0.58)),
      bw = bh / RAPPORT;
    p.L = { x: M.L.W / 2, y: haut + place * 0.5, w: bw, h: bh, haut };
    const o = image(p.c),
      d = M.dpr,
      pad = Math.ceil(26 * d);
    p.sp = null;
    if (!o.ok) return;
    const w = Math.ceil(bw * d),
      h = Math.ceil(bh * d),
      cv = toile(w + 2 * pad, h + 2 * pad),
      x = cv.getContext("2d");
    x.shadowColor = "rgba(0,0,0,.5)";
    x.shadowBlur = 14 * d;
    x.shadowOffsetY = 10 * d;
    x.drawImage(o.im, pad, pad, w, h);
    p.sp = { cv, pad: pad / d };
    // Halo tramé une fois (dégradé radial de la maquette).
    const R = Math.ceil(bh * 0.69 * d),
      hc = toile(2 * R, 2 * R),
      hx = hc.getContext("2d"),
      g = hx.createRadialGradient(R, R, 0, R, R, R),
      col = HALO[p.c] || "#8cc1ff";
    g.addColorStop(0, col + "8c");
    g.addColorStop(0.6, col + "1f");
    g.addColorStop(1, col + "00");
    hx.fillStyle = g;
    hx.fillRect(0, 0, 2 * R, 2 * R);
    p.halo = { cv: hc, r: R / d };
  }

  function remettre() {
    const p = M && M.prise;
    if (!p || p.etat === "retour") return;
    p.etat = "retour";
    p.t1 = M.tr;
    p.depuis = poseGrande(p, M.tr);
    p.fondu = M.lent;
    M.el.classList.remove("pris");
    const d = M.pr;
    M.pr = null;
    d.classList.remove("on");
    setTimeout(() => d.remove(), 320);
    if (M.fixe) finRetour();
  }
  function finRetour() {
    const p = M.prise,
      b = btPar(p.i);
    M.prise = null;
    if (b) {
      b.ma = 1;
      const P = pose(b, M.t);
      M.plouf = { x: P.x, y: P.y + 0.115 * LARG * P.e, t: M.t };
      son("plouf");
    }
    if (M.fixe) dessiner();
  }

  // Pose de la grande bouteille au centre (avec un léger flottement).
  function poseGrande(p, tr) {
    const L = p.L,
      bob = M.fixe ? 0 : Math.sin((tr * TAU) / (M.lent ? 7 : 4)),
      bal = M.fixe ? 0 : Math.sin((tr * TAU) / (M.lent ? 9 : 5));
    return { x: L.x, y: L.y + 3 * bob, a: ((-8 + 1.5 * bal) * Math.PI) / 180, w: L.w };
  }

  function dessinerPrise(c) {
    const p = M.prise,
      tr = M.tr,
      L = p.L;
    if (!L) return;
    const b = btPar(p.i),
      fin = M.fixe ? 1 : 0;
    let q, voile, P, alpha = 1;
    const centre = poseGrande(p, tr);
    if (p.etat !== "retour") {
      q = fin || borne((tr - p.t0) / (p.fondu ? 1 : VOL));
      if (q >= 1 && p.etat === "monte") p.etat = "la";
      voile = fin || borne((tr - p.t0) / (p.fondu ? 1 : 0.35));
      if (p.fondu) {
        if (b) b.ma = 1 - lisse(q);
        P = centre;
        alpha = lisse(q);
      } else {
        const e = sortie(q);
        P = {
          x: p.de.x + (centre.x - p.de.x) * e,
          y: p.de.y + (centre.y - p.de.y) * e - 26 * Math.sin(Math.PI * e),
          a: p.de.a + (centre.a - p.de.a) * e,
          w: p.de.w + (centre.w - p.de.w) * e,
        };
      }
    } else {
      const D = p.fondu ? 1 : 0.55;
      q = borne((tr - p.t1) / D);
      voile = 1 - q;
      const cible = b ? pose(b, M.t) : null;
      if (p.fondu || !cible) {
        if (b) b.ma = lisse(q);
        P = p.depuis;
        alpha = 1 - lisse(q);
      } else {
        const e = lisse(q),
          vers = { x: cible.x, y: cible.y - 2 * cible.e * cible.bob, a: ((b.r + 5 * cible.bob) * Math.PI) / 180, w: LARG * cible.e };
        P = {
          x: p.depuis.x + (vers.x - p.depuis.x) * e,
          y: p.depuis.y + (vers.y - p.depuis.y) * e - 22 * Math.sin(Math.PI * e),
          a: p.depuis.a + (vers.a - p.depuis.a) * e,
          w: p.depuis.w + (vers.w - p.depuis.w) * e,
        };
      }
      if (q >= 1) return finRetour();
    }
    // Voile sur la mer, sous l'en-tête (bord adouci).
    const { W, H } = M.L;
    if (voile > 0) {
      c.globalAlpha = voile;
      const g = c.createLinearGradient(0, L.haut - 18, 0, L.haut + 6);
      g.addColorStop(0, "rgba(4,8,26,0)");
      g.addColorStop(1, "rgba(4,8,26,.7)");
      c.fillStyle = g;
      c.fillRect(0, L.haut - 18, W, 24);
      c.fillStyle = "rgba(4,8,26,.7)";
      c.fillRect(0, L.haut + 6, W, H - L.haut - 6);
    }
    // Halo qui pulse et gouttes qui tombent (seulement quand la bouteille est arrivée).
    const ici = M.fixe ? 1 : p.etat === "la" || (p.etat === "monte" && p.fondu) ? (p.fondu ? alpha : borne((tr - p.t0 - VOL * 0.6) / 0.4)) : p.etat === "retour" ? voile : 0;
    if (p.halo && ici > 0) {
      const z = 1 + (M.fixe ? 0 : 0.035 * Math.sin((tr * TAU) / (M.lent ? 6 : 3.2))),
        R = p.halo.r * z;
      c.globalAlpha = ici * (M.fixe ? 1 : 0.88 + 0.12 * Math.sin((tr * TAU) / (M.lent ? 6 : 3.2)));
      c.drawImage(p.halo.cv, L.x - R, L.y + 0.09 * L.h - R, 2 * R, 2 * R);
      const k = L.h / 174;
      c.fillStyle = "#cfe8ff";
      for (const [dx, dy, s, ph] of [
        [-34, 76, 1, 0],
        [32, 86, 1, 0.37],
        [-2, 102, 0.85, 0.7],
      ]) {
        const u = M.fixe ? 0.25 : ((tr / (M.lent ? 3.2 : 1.8) + ph) % 1),
          x = L.x + dx * k,
          y = L.y + (dy - 10 + 26 * u) * k + 0.09 * L.h;
        c.globalAlpha = ici * 0.8 * (u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85);
        const r = 3 * s * k;
        c.beginPath();
        c.moveTo(x, y - 2.2 * r);
        c.quadraticCurveTo(x + r * 1.1, y - 0.2 * r, x, y + r);
        c.quadraticCurveTo(x - r * 1.1, y - 0.2 * r, x, y - 2.2 * r);
        c.fill();
      }
    }
    // La bouteille.
    if (p.sp && alpha > 0) {
      const s = P.w / L.w,
        w = L.w * s,
        h = L.h * s,
        pd = p.sp.pad * s;
      c.globalAlpha = alpha;
      c.save();
      c.translate(P.x, P.y);
      c.rotate(P.a);
      c.drawImage(p.sp.cv, -w / 2 - pd, -h / 2 - pd, w + 2 * pd, h + 2 * pd);
      c.restore();
    }
    c.globalAlpha = 1;
  }

  // ---------- ouvrir (étape 4c, maquettes MareeOuvre, OuvertureCalme, Carte, Parchemins) ----------
  // CT.ouvrir est appelé au toucher de « Ouvrir », avant la première image : les cartes sont gagnées même si l'appli
  // se ferme pendant l'animation. Normal : le bouchon saute, le parchemin (rareté la plus haute de la bouteille) sort
  // du goulot puis se déroule sur la 1re carte ; un toucher par carte (le parchemin se ré-enroule et se déroule sur la
  // suivante), un dernier toucher ramène à la marée. Mode calme : fondus d'une seconde (3 temps) ; mouvement réduit :
  // fondus de 0,3 s, rien ne bouge. Tout est tramé avant d'être montré (cadres, rouleau, étoiles, cartes entières) :
  // pendant l'animation, aucun SVG décodé, aucun filtre, aucune écriture dans le DOM hors des touchers.
  const RCOUL = ["#e3c48a", "#3aa06a", "#2f7fe0", "#8a4fd8", "#e0a92e", "#6f8fe0"]; // couleur de chaque rareté (maquette Parchemins)
  const RUBAN = ["#b08a52", "#3aa06a", "#2f7fe0", "#8a4fd8", "#d9971a", "#2c3f94"]; // fond du ruban (texte blanc lisible)
  const RART = ["commune", "peucommune", "rare", "epique", "legendaire", "conte"];
  const OUVERTE = { p: "bouteille-cadeau-ouverte-mer", v: "bouteille-verte-ouverte-mer", b: "bouteille-bleue-ouverte-mer", m: "bouteille-violette-ouverte-mer", o: "bouteille-doree-ouverte-mer" };
  const CARTE_R = 144 / 112; // hauteur / largeur d'une carte
  const ROUL_R = 34 / 116; // hauteur / largeur du rouleau horizontal (viewBox -2 -4 116 34)
  const POLICE = '"Nunito Sans", system-ui, sans-serif';

  // Dessins par nom (shared/cartes/art), décodés une fois.
  const ARTS = {};
  function art(nom) {
    if (ARTS[nom]) return ARTS[nom];
    const o = (ARTS[nom] = { ok: false, im: new Image() });
    o.p = new Promise((res) => {
      o.im.onload = () => {
        const fin = () => ((o.ok = true), res(o));
        o.im.decode ? o.im.decode().then(fin, fin) : fin();
      };
      o.im.onerror = () => res(o);
    });
    o.im.src = svgUrl((window.CTART || {})[nom]);
    return o;
  }
  const cadreDe = (C) => (C.sp ? "cadre-special" : "cadre-" + RART[C.r]) + "-usure"; // papier usé selon la rareté
  // Ruban de parchemin et étoile en verre de mer (standard actuel, comme l'album).
  const rubanDe = (C) => (C.sp ? ["ts-g", "ts-m1", "ts-d", "etoile-verre-speciale"] : ["t-g", "t-m" + (C.r + 1), "t-d", "etoile-verre"]);
  // Tout ce qu'il faut pour ouvrir cette bouteille (lancé dès qu'elle est ramassée).
  function besoins(b) {
    const k = (M.liste.find((x) => x.i === b.i) || {}).k || [],
      C = k.map((id) => CTD.CARTES[id]).filter(Boolean),
      max = C.reduce((m, c) => Math.max(m, c.r), 0);
    const n = new Set([OUVERTE[b.c], "bouteille-bouchon", "rouleau-h-" + RART[max]]);
    for (const c of C) for (const x of [cadreDe(c), ...rubanDe(c)]) n.add(x);
    return [...n].filter((x) => (window.CTART || {})[x]);
  }
  const precharger = (b) =>
    Promise.all([
      ...besoins(b).map((n) => art(n).p),
      window.ctPrechargerImages && ctPrechargerImages((M.liste.find((x) => x.i === b.i) || {}).k), // images des cartes (étape 4d)
    ]);

  // Une carte entière, tramée une fois à la bonne taille (maquette Carte : image, cadre, étoiles, nom).
  function tramerCarte(id, cw) {
    const C = CTD.CARTES[id],
      d = M.dpr,
      W = Math.round(cw * d),
      H = Math.round(cw * CARTE_R * d),
      cv = toile(W, H),
      x = cv.getContext("2d"),
      im = window.ctImageCarte ? ctImageCarte(id) : null; // étape 4d (shared/cartes/images.js)
    // Image (10,7 %, 9 %, 78,6 % × 55,6 %), en « cover » ; en attendant les images, un fond de mer doux.
    const ix = 0.107 * W,
      iy = 0.09 * H,
      iw = 0.786 * W,
      ih = 0.556 * H;
    if (im && im.width) {
      const s = Math.max(iw / im.width, ih / im.height),
        sw = iw / s,
        sh = ih / s;
      x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, ix, iy, iw, ih);
    } else {
      const g = x.createLinearGradient(0, iy, 0, iy + ih);
      g.addColorStop(0, "#bfe3ee");
      g.addColorStop(0.55, "#7fbcd2");
      g.addColorStop(1, "#4f8fb0");
      x.fillStyle = g;
      x.fillRect(ix, iy, iw, ih);
      x.strokeStyle = "rgba(255,255,255,.35)";
      x.lineWidth = 1.2 * d;
      for (let k = 1; k <= 3; k++) {
        x.beginPath();
        for (let u = 0; u <= 1.001; u += 0.05) x.lineTo(ix + u * iw, iy + ih * (0.25 * k) + Math.sin(u * 9 + k) * 2.5 * d);
        x.stroke();
      }
    }
    const cad = art(cadreDe(C));
    if (cad.ok) x.drawImage(cad.im, 0, 0, W, H);
    // Ruban de parchemin + étoiles en verre de mer (rareté + 1 ; légendaire spéciale : 1), mêmes proportions que
    // l'album (.cta-rub, en % de la largeur) : centré à 50 % / 63,8 %, haut de 19,6 %.
    const n = C.sp ? 1 : C.r + 1,
      [rg, rm, rd, re] = rubanDe(C).map(art);
    if (rg.ok && rm.ok && rd.ok && re.ok) {
      const rh = 0.196 * W,
        bw = 0.071 * W,
        mw = ((15 + 14 * n) / 112) * W,
        tw = mw + 2 * (bw - 0.054 * W),
        x0 = (W - tw) / 2,
        y0 = 0.638 * H - rh / 2,
        mx = x0 + bw - 0.054 * W;
      x.drawImage(rm.im, mx, y0, mw, rh);
      x.drawImage(rg.im, x0, y0, bw, rh);
      x.drawImage(rd.im, mx + mw - 0.054 * W, y0, bw, rh);
      const ew = 0.116 * W,
        eh = 0.125 * W,
        gap = 0.004 * W,
        ex = W / 2 - (n * ew + (n - 1) * gap) / 2;
      for (let k = 0; k < n; k++) x.drawImage(re.im, ex + k * (ew + gap), 0.638 * H - eh / 2, ew, eh);
    }
    // Nom (zone 9 % / 71,5 % / 9 % / 10 %, comme l'album), centré, 3 lignes au plus.
    const zx = 0.09 * W,
      zw = 0.82 * W,
      zy = 0.715 * H,
      zh = (1 - 0.715 - 0.1) * H;
    let fs = 0.08 * W,
      lignes = [];
    for (let essai = 0; essai < 6; essai++) {
      x.font = `800 ${fs}px ${POLICE}`;
      lignes = [];
      let l = "";
      for (const m of C.nom.split(" ")) {
        const t = l ? l + " " + m : m;
        if (x.measureText(t).width > zw && l) lignes.push(l), (l = m);
        else l = t;
      }
      lignes.push(l);
      if (lignes.length * fs * 1.08 <= zh && lignes.length <= 3) break;
      fs *= 0.9;
    }
    x.fillStyle = "#5a3b1a";
    x.textAlign = "center";
    x.textBaseline = "middle";
    const ly = zy + zh / 2 - ((lignes.length - 1) * fs * 1.08) / 2;
    lignes.forEach((l, k) => x.fillText(l, zx + zw / 2, ly + k * fs * 1.08));
    return cv;
  }
  // Pastille en haut à droite de la carte : « Nouvelle ! », « ×N » ou « +N bulles » (maquette Carte : ×2 bleu nuit).
  function tramerPastille(c, cw) {
    const d = M.dpr,
      t = c.bulles ? `+${c.bulles} bulle${c.bulles > 1 ? "s" : ""}` : c.nouveau ? "Nouvelle !" : "×" + c.n,
      fs = 0.052 * cw * d,
      cv0 = toile(1, 1).getContext("2d");
    cv0.font = `900 ${fs}px ${POLICE}`;
    const w = cv0.measureText(t).width + fs * 1.1,
      h = fs * 1.45,
      cv = toile(w + 4 * d, h + 4 * d),
      x = cv.getContext("2d");
    x.fillStyle = c.nouveau && !c.bulles ? "#d9532b" : "#24357a";
    x.beginPath();
    x.roundRect ? x.roundRect(2 * d, 2 * d, w, h, h / 2) : x.rect(2 * d, 2 * d, w, h);
    x.fill();
    x.font = `900 ${fs}px ${POLICE}`;
    x.fillStyle = "#fff";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(t, 2 * d + w / 2, 2 * d + h / 2 + fs * 0.05);
    return cv;
  }
  function tramerSvg(nom, w, h, ombre) {
    const o = art(nom);
    if (!o.ok) return null;
    const d = M.dpr,
      pad = ombre ? Math.ceil(22 * d) : 0,
      cv = toile(Math.ceil(w * d) + 2 * pad, Math.ceil(h * d) + 2 * pad),
      x = cv.getContext("2d");
    if (ombre) (x.shadowColor = "rgba(0,0,0,.45)"), (x.shadowBlur = 10 * d), (x.shadowOffsetY = 8 * d);
    x.drawImage(o.im, pad, pad, Math.ceil(w * d), Math.ceil(h * d));
    return { cv, pad: pad / d, w, h };
  }
  function tramerHalo(col, R) {
    const d = M.dpr,
      r = Math.ceil(R * d),
      cv = toile(2 * r, 2 * r),
      x = cv.getContext("2d"),
      g = x.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, col + "b3");
    g.addColorStop(0.55, col + "40");
    g.addColorStop(1, col + "00");
    x.fillStyle = g;
    x.fillRect(0, 0, 2 * r, 2 * r);
    return { cv, r: R };
  }

  // Mise en page de l'ouverture : ruban, carte, sous-titre, et place finale de la bouteille ouverte.
  function dispoOuv() {
    const O = M.ouv,
      r = M.el.getBoundingClientRect(),
      si = O.el.querySelector(".ctm-sinfo"),
      haut = (si || M.el.querySelector(".ctm-haut")).getBoundingClientRect().bottom - r.top + (si ? 6 : 0),
      bas = O.el.querySelector(".ctm-obas").getBoundingClientRect().top - r.top - 8,
      { W } = M.L,
      zone = Math.max(200, bas - haut);
    // Ruban (32 px) au-dessus du rouleau fermé (moitié de sa hauteur au-dessus du haut de la carte), sous-titre.
    const ruban = (cw) => 36 + cw * 1.088 * ROUL_R * 0.5;
    let cw = Math.min(souris() ? 330 : 272, W - 64),
      ch = cw * CARTE_R;
    if (ch + ruban(cw) + 40 > zone) (cw = (zone - 76) / (CARTE_R + 1.088 * ROUL_R * 0.5)), (ch = cw * CARTE_R);
    const fixe = ruban(cw) + 40;
    const reste = zone - fixe - ch,
      dessus = reste >= 150 ? Math.min(150, reste) : 0, // place pour la bouteille au-dessus (téléphone)
      y0 = haut + dessus + (reste - dessus) / 2,
      cx = W / 2,
      cy = y0 + ruban(cw);
    const L = { haut, cw, ch, cx, cy, rx: cx - cw / 2, ry: y0, sy: cy + ch + 12 };
    // Bouteille ouverte (maquette : 72 px, −32°, en haut à gauche de la carte).
    const bw = Math.min(72, cw * 0.29) * (dessus ? 1 : 0.9);
    if (dessus) L.bt = { x: L.rx + bw * 0.55, y: haut + dessus * 0.55, w: bw };
    else if (L.rx > bw * 1.6 + 16) L.bt = { x: L.rx - bw * 0.9, y: cy + ch * 0.22, w: bw };
    else L.bt = null;
    O.L = L;
    O.el.style.setProperty("--ry", y0 + "px");
    O.el.style.setProperty("--sy", L.sy + "px");
    // Dessins à la taille de la mise en page.
    const p = O.prise;
    O.bout = tramerSvg(OUVERTE[O.c], p.L.w, p.L.h, true);
    O.bouchon = tramerSvg("bouteille-bouchon", 20 * (p.L.w / 102), 22 * (p.L.w / 102), false);
    O.roul = tramerSvg("rouleau-h-" + RART[O.max], cw * 1.088, cw * 1.088 * ROUL_R, false);
    O.cv = {};
    O.past = {};
    O.halo = {};
    tramerUne(O.k < 0 ? 0 : O.k);
  }
  function tramerUne(k) {
    const O = M.ouv,
      c = O && O.cartes[k];
    if (!c || O.cv[k]) return;
    O.cv[k] = tramerCarte(c.id, O.L.cw);
    O.past[k] = tramerPastille(c, O.L.cw);
    const r = CTD.CARTES[c.id].r;
    O.halo[r] = O.halo[r] || tramerHalo(RCOUL[r], O.L.cw * 0.95);
  }

  function ouvrir() {
    const p = M && M.prise;
    if (!p || p.etat === "retour" || M.ouv) return;
    const r = CT.ouvrir(p.i);
    if (!r) return M.serie ? ((M.prise = null), serieSuivante()) : (remettre(), gToast("Cette bouteille a déjà été ouverte"));
    const S = M.serie;
    if (S) S.res.push(r);
    // La bouteille quitte la marée (les autres gardent leur place).
    M.liste = CT.bouteilles();
    M.bt = M.bt.filter((b) => b.i !== p.i);
    majEntete();
    const max = r.cartes.reduce((m, c) => Math.max(m, CTD.CARTES[c.id].r), 0),
      n = r.cartes.length,
      douce = M.lent || M.fixe;
    const el = document.createElement("div");
    el.className = "ctm-ouv" + (S ? " ctm-oserie" : "");
    el.innerHTML = (S ? serieHaut(p.c, n) : "") + `<button class="ctm-otap" data-a="ctmSuite" aria-label="Continuer"></button><div class="ctm-oruban" style="background:${RUBAN[max]}">${CTD.RAR[max].nom.toUpperCase()}</div><div class="ctm-osous">${douce ? "" : "Le parchemin se déroule…"}</div><div class="ctm-obas"><div class="ctm-opts">${r.cartes
      .map(() => "<span></span>")
      .join("")}</div><div class="ctm-oaide">${NOMS[p.c] || "Bouteille"} · touche pour dérouler</div>${S ? serieBas() : ""}</div><div class="ctm-olive" aria-live="polite"></div>`;
    if (M.pr) M.pr.remove(), (M.pr = null);
    if (S && S.vieux) S.vieux.remove(), (S.vieux = null);
    M.el.appendChild(el);
    M.el.classList.add("pris", "ouv");
    M.ouv = { el, r, cartes: r.cartes, n, max, c: p.c, prise: p, k: -1, ph: "attente", t0: M.tr, depart: poseGrande(p, M.tr), douce, bouge: true };
    // Les dessins sont déjà chargés en général (préchargés au ramassage) ; sinon, on attend (la bouteille flotte).
    precharger({ i: p.i, c: p.c }).then(() => {
      if (!M || !M.ouv || M.ouv.el !== el) return;
      dispoOuv();
      const O = M.ouv;
      O.ph = douce ? "fondu" : "bouchon";
      O.t0 = M.tr;
      O.depart = poseGrande(p, M.tr);
      if (douce) entrer(0);
      else son("bouchon");
      el.classList.add("on");
      el.querySelector(".ctm-otap").focus({ preventScroll: true });
      relancer();
    });
    M.prise = null;
    relancer();
  }
  // Montre la carte k (fin du déroulé ou du fondu) : textes, points, annonce, son.
  function montrer(k) {
    const O = M.ouv,
      c = O.cartes[k],
      C = CTD.CARTES[c.id],
      col = CTD.COLL.find((x) => x.id === C.col),
      der = k === O.n - 1;
    O.k = k;
    O.vu = M.tr;
    O.el.querySelector(".ctm-osous").textContent = `${col ? col.nom : ""} · ${CTD.RAR[C.r].nom}`;
    O.el.querySelectorAll(".ctm-opts span").forEach((s, j) => {
      s.className = j === k ? "on" : j < k ? "vu" : "";
      s.style.background = j === k ? RCOUL[C.r] : "";
    });
    const S = M.serie,
      fin = S && S.k >= S.ids.length - 1;
    O.el.querySelector(".ctm-oaide").textContent = der
      ? S
        ? fin
          ? "Touche pour voir le récapitulatif"
          : "Touche pour la bouteille suivante"
        : "Touche pour revenir à la marée"
      : "Touche la carte pour la suivante";
    O.el.querySelector(".ctm-otap").setAttribute("aria-label", der ? (S ? (fin ? "Voir le récapitulatif" : "Bouteille suivante") : "Revenir à la marée") : "Carte suivante");
    if (S) O.el.querySelector(".ctm-sbt small").textContent = `${CTD.BOUT[O.c].nom} · carte ${k + 1} sur ${O.n}`;
    O.el.querySelector(".ctm-olive").textContent =
      `${c.nouveau ? "Nouvelle carte" : "Carte"} : ${C.nom}, ${col ? col.nom : ""}, ${CTD.RAR[C.r].nom.toLowerCase()}` + (c.bulles ? `, en trop : +${c.bulles} bulles` : c.nouveau ? "" : `, ${c.n} exemplaires`);
    if (c.nouveau) son("note");
    // Trame la suivante pendant que celle-ci est regardée.
    setTimeout(() => M && M.ouv === O && tramerUne(k + 1), 60);
  }
  // Début de l'affichage de la carte k (déroulé ou fondu).
  function entrer(k) {
    const O = M.ouv;
    tramerUne(k);
    O.k = k;
    O.vu = null;
    if (!O.douce) {
      O.ph = "deroule";
      O.t0 = M.tr;
      son("papier");
      O.el.querySelector(".ctm-osous").textContent = "Le parchemin se déroule…";
    }
  }
  // Un toucher : passe la phase en cours, ou carte suivante, ou fin.
  function suite() {
    const O = M && M.ouv;
    if (!O || O.ph === "attente") return;
    if (O.ph === "bouchon") {
      O.t0 = M.tr - 1.25; // va tout de suite au déroulé
    } else if (O.ph === "deroule") {
      O.t0 = M.tr - 0.75;
    } else if (O.ph === "enroule") {
      O.t0 = M.tr - 0.3;
    } else if (O.ph === "fondu" || O.ph === "xfondu") {
      O.t0 = M.tr - 2;
    } else if (O.ph === "carte") {
      if (O.k >= O.n - 1) return M.serie ? serieSuivante() : seuleFin();
      if (O.douce) (O.ph = "xfondu"), (O.t0 = M.tr), (O.de = O.k), tramerUne(O.k + 1), (O.k = O.k + 1), (O.vu = null);
      else (O.ph = "enroule"), (O.t0 = M.tr);
    }
    O.bouge = true;
    relancer();
  }
  // Une seule bouteille : ses cartes sont montrées dans le récapitulatif (comme après « Tout ouvrir »).
  function seuleFin() {
    const O = M.ouv;
    M.serie = { ids: [O.prise.i], cs: [O.c], k: 0, res: [O.r], seule: true };
    serieFin();
  }
  function finOuv() {
    const O = M && M.ouv;
    if (!O) return;
    M.ouv = null;
    M.sortie = { t0: M.tr };
    M.el.classList.remove("pris", "ouv");
    O.el.classList.remove("on");
    setTimeout(() => O.el.remove(), 320);
    if (O.r.bulles) gToast(`+${O.r.bulles} bulle${O.r.bulles > 1 ? "s" : ""} (cartes en trop)`);
    coffresToast(O.r.coffres);
    if ((O.r.coffres || []).some((c) => c.bouteille) || M.besoin) (M.besoin = false), setTimeout(() => M && !M.ouv && !M.prise && rafraichir(), 340);
    relancer();
  }

  function dessinerOuv(c) {
    const O = M.ouv,
      L = O.L,
      tr = M.tr,
      { W, H } = M.L,
      p = O.prise;
    // Voile (déjà posé par le ramassage).
    const haut = (L && L.haut) || p.L.haut;
    c.fillStyle = "rgba(4,8,26,.7)";
    c.fillRect(0, haut + 6, W, H - haut - 6);
    let g = c.createLinearGradient(0, haut - 18, 0, haut + 6);
    g.addColorStop(0, "rgba(4,8,26,0)");
    g.addColorStop(1, "rgba(4,8,26,.7)");
    c.fillStyle = g;
    c.fillRect(0, haut - 18, W, 24);
    // Pas encore prêt : la bouteille fermée continue de flotter.
    if (!L) return void (p.sp && dessinerGrande(c, p.sp, poseGrande(p, tr), 1, p.L.w));
    let u = tr - O.t0,
      carteA = 0, // opacité de la carte k
      bord = 1, // part déroulée (0 → 1)
      roulA = 0, // opacité du rouleau
      vol = null; // rouleau en vol (sort du goulot)
    // --- la bouteille ---
    const fin = L.bt;
    if (O.ph === "bouchon" || O.ph === "attente") {
      const q1 = O.ph === "attente" ? 0 : lisse(borne((u - 0.35) / 0.65));
      const P0 = O.depart,
        tremble = O.ph === "bouchon" && u < 0.25 ? Math.sin(u * 110) * 0.06 * (1 - u / 0.25) : 0;
      let P = { x: P0.x, y: P0.y, a: P0.a + tremble, w: P0.w },
        a = 1;
      if (fin) P = { x: P0.x + (fin.x - P0.x) * q1, y: P0.y + (fin.y - P0.y) * q1, a: P0.a + ((-32 * Math.PI) / 180 - P0.a) * q1 + tremble, w: P0.w + (fin.w - P0.w) * q1 };
      else a = 1 - borne((u - 0.6) / 0.5);
      O.pb = P;
      O.pba = a;
      const ouverte = O.ph === "bouchon" && u >= 0.25;
      dessinerGrande(c, ouverte && O.bout ? O.bout : p.sp, P, a, p.L.w);
      if (ouverte) {
        const col = goulot(P);
        // Éclat au goulot.
        const qe = (u - 0.25) / 0.45;
        if (qe < 1 && p.halo) {
          c.globalAlpha = 1 - qe;
          const R = (18 + 40 * qe) * (P.w / 72);
          c.drawImage(p.halo.cv, col.x - R, col.y - R, 2 * R, 2 * R);
          c.strokeStyle = "#e7f4ff";
          c.lineWidth = 2;
          c.lineCap = "round";
          c.beginPath();
          for (const ang of [-1.1, -0.45, 0.2]) {
            const r1 = R * 0.55,
              r2 = R * (0.75 + 0.3 * qe);
            c.moveTo(col.x + Math.cos(ang) * r1, col.y + Math.sin(ang) * r1 - R * 0.2);
            c.lineTo(col.x + Math.cos(ang) * r2, col.y + Math.sin(ang) * r2 - R * 0.2);
          }
          c.stroke();
          c.globalAlpha = 1;
        }
        // Le bouchon saute en arc, tourne, puis s'efface.
        const qb = (u - 0.25) / 0.95;
        if (qb < 1 && O.bouchon && O.b0 !== undefined) {
          const s = P.w / 72,
            bx = O.b0.x + 95 * s * qb,
            by = O.b0.y - 150 * s * qb + 230 * s * qb * qb;
          c.globalAlpha = 1 - borne((qb - 0.65) / 0.35);
          c.save();
          c.translate(bx, by);
          c.rotate(O.b0.a + qb * 5.5);
          c.drawImage(O.bouchon.cv, -O.bouchon.w / 2, -O.bouchon.h / 2, O.bouchon.w, O.bouchon.h);
          c.restore();
          c.globalAlpha = 1;
        } else if (O.b0 === undefined) O.b0 = { x: col.x, y: col.y, a: P.a };
        // Le parchemin roulé sort du goulot et vole jusqu'au haut de la carte.
        const qv = (u - 0.55) / 0.7;
        if (qv > 0 && qv < 1) vol = { q: sortie(qv), de: col };
        if (qv >= 1) roulA = 1;
        if (u >= 1.25) entrer(0);
        bord = 0;
      } else bord = 0;
    } else {
      // Mode calme / mouvement réduit : la bouteille fermée s'efface pendant le 1er fondu. Sinon, la bouteille
      // ouverte reste posée à sa place (légère houle).
      if (O.douce) {
        if (O.ph === "fondu") dessinerGrande(c, p.sp, poseGrande(p, tr), 1 - lisse(borne(u / (M.fixe ? 0.3 : 1))), p.L.w);
      } else if (fin && O.bout) {
        const b = M.fixe ? 0 : Math.sin((tr * TAU) / 4.5);
        dessinerGrande(c, O.bout, { x: fin.x, y: fin.y + 2 * b, a: (-32 * Math.PI) / 180 + 0.02 * b, w: fin.w }, 1, p.L.w);
      }
    }
    // --- la carte --- (la phase a pu changer juste au-dessus)
    const D = M.fixe ? 0.3 : 1;
    u = tr - O.t0;
    if (O.ph === "deroule") {
      const q = borne(u / 0.75);
      bord = lisse(q);
      roulA = 1;
      carteA = 1;
      if (q >= 1) (O.ph = "carte"), (O.t0 = tr), montrer(O.k);
    } else if (O.ph === "enroule") {
      const q = borne(u / 0.3);
      bord = 1 - lisse(q);
      roulA = 1;
      carteA = 1;
      if (q >= 1) entrer(O.k + 1);
    } else if (O.ph === "carte") {
      carteA = 1;
      bord = 1;
      roulA = O.douce ? 0 : 1 - borne(u / 0.25);
      if (O.douce || u > 0.3) O.bouge = !M.fixe; // plus rien ne bouge en mouvement réduit
    } else if (O.ph === "fondu") {
      const q = borne(u / D);
      carteA = lisse(q);
      if (q >= 1) (O.ph = "carte"), (O.t0 = tr), montrer(0);
    } else if (O.ph === "xfondu") {
      const q = borne(u / D);
      carteA = lisse(q);
      dessinerCarte(c, O.de, 1 - lisse(q), 1, 0);
      if (q >= 1) (O.ph = "carte"), (O.t0 = tr), montrer(O.k);
    }
    if (carteA > 0 && O.k >= 0) dessinerCarte(c, O.k, carteA, bord, O.ph === "carte" ? u : 0);
    // --- le rouleau ---
    if (O.roul) {
      const rw = O.roul.w,
        rh = O.roul.h;
      if (vol) {
        const s = 0.32 + 0.68 * vol.q,
          x0 = vol.de.x,
          y0 = vol.de.y,
          x1 = L.cx,
          y1 = L.cy,
          mx = (x0 + x1) / 2 + 30,
          my = Math.min(y0, y1) - 40,
          e = vol.q,
          x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * mx + e * e * x1,
          y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * my + e * e * y1;
        c.globalAlpha = borne(vol.q * 4);
        c.save();
        c.translate(x, y);
        c.rotate((1 - e) * -0.9);
        c.drawImage(O.roul.cv, (-rw * s) / 2, (-rh * s) / 2, rw * s, rh * s);
        c.restore();
        c.globalAlpha = 1;
      } else if (roulA > 0) {
        const y = L.cy + bord * L.ch + (O.ph === "carte" ? 10 * borne(u / 0.25) : 0);
        c.globalAlpha = roulA;
        c.drawImage(O.roul.cv, L.cx - rw / 2, y - rh / 2, rw, rh);
        c.globalAlpha = 1;
      }
    }
  }
  // Position du goulot de la grande bouteille (viewBox 0 -6 100 168 : goulot en y ≈ 9).
  function goulot(P) {
    const h = P.w * RAPPORT,
      dy = -0.41 * h;
    return { x: P.x - Math.sin(P.a) * dy, y: P.y + Math.cos(P.a) * dy };
  }
  function dessinerGrande(c, sp, P, a, w0) {
    if (!sp || a <= 0) return;
    const s = P.w / w0,
      w = w0 * s,
      h = w0 * RAPPORT * s,
      pd = sp.pad * s;
    c.globalAlpha = a;
    c.save();
    c.translate(P.x, P.y);
    c.rotate(P.a);
    c.drawImage(sp.cv, -w / 2 - pd, -h / 2 - pd, w + 2 * pd, h + 2 * pd);
    c.restore();
    c.globalAlpha = 1;
  }
  // Carte k : halo de sa rareté, carte coupée au bord du parchemin, pastille et petits éclats quand elle est là.
  function dessinerCarte(c, k, a, bord, u) {
    const O = M.ouv,
      L = O.L,
      cv = O.cv[k];
    if (!cv) return;
    const C = CTD.CARTES[O.cartes[k].id],
      hv = O.halo[C.r];
    if (bord >= 1 && hv) {
      const z = M.fixe ? 1 : 1 + 0.03 * Math.sin((M.tr * TAU) / (M.lent ? 6 : 3.4)),
        R = hv.r * 1.25 * z;
      c.globalAlpha = a * (O.ph === "carte" ? borne(u / 0.4) : 1) * 0.9;
      c.drawImage(hv.cv, L.cx - R, L.cy + L.ch / 2 - R, 2 * R, 2 * R);
    }
    c.globalAlpha = a;
    const vis = L.ch * bord;
    if (vis > 0.5) c.drawImage(cv, 0, 0, cv.width, (cv.height * vis) / L.ch, L.rx, L.cy, L.cw, vis);
    // Pastille (petit rebond à l'apparition, sauf mode calme et mouvement réduit).
    const pa = O.past[k];
    if (pa && bord >= 1) {
      const d = M.dpr,
        q = O.ph === "carte" ? borne((u - 0.1) / 0.35) : 1,
        z = O.douce ? 1 : q < 1 ? 0.6 + 0.55 * Math.sin(q * Math.PI * 0.75) : 1,
        w = (pa.width / d) * z,
        h = (pa.height / d) * z;
      c.globalAlpha = a * (O.douce ? 1 : borne(q * 2));
      c.drawImage(pa, L.rx + L.cw * 0.87 - w, L.cy + L.ch * 0.105, w, h);
    }
    // Éclats autour des cartes rares et plus (pas en mode calme ni en mouvement réduit).
    if (C.r >= 2 && bord >= 1 && !O.douce) {
      c.fillStyle = "#fff6cf";
      for (let j = 0; j < 6; j++) {
        const ph = (M.tr / 2.2 + j / 6) % 1,
          al = Math.sin(ph * Math.PI),
          ang = j * 1.05 + 0.4,
          x = L.cx + Math.cos(ang) * L.cw * 0.62,
          y = L.cy + L.ch / 2 + Math.sin(ang) * L.ch * 0.56,
          r = 5 * al;
        c.globalAlpha = a * al * 0.9;
        c.beginPath();
        c.moveTo(x, y - r);
        c.quadraticCurveTo(x, y, x + r, y);
        c.quadraticCurveTo(x, y, x, y + r);
        c.quadraticCurveTo(x, y, x - r, y);
        c.quadraticCurveTo(x, y, x, y - r);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }
  // Après l'ouverture, le voile s'efface sur la marée.
  function dessinerSortie(c) {
    const q = borne((M.tr - M.sortie.t0) / (M.fixe ? 0.3 : 0.45)),
      { W, H } = M.L,
      haut = M.el.querySelector(".ctm-haut").getBoundingClientRect().bottom - M.el.getBoundingClientRect().top;
    if (q >= 1) return void (M.sortie = null);
    c.globalAlpha = 1 - q;
    c.fillStyle = "rgba(4,8,26,.7)";
    c.fillRect(0, haut, W, H - haut);
    c.globalAlpha = 1;
  }
  // En-tête et aide après l'ouverture (écrit une fois).
  function majEntete() {
    const n = M.liste.length,
      nb = M.el.querySelector(".ctm-nb"),
      ai = M.el.querySelector(".ctm-aide"),
      li = M.el.querySelector(`.ctm-lst [data-v="${CSS.escape(M.prise ? M.prise.i : "")}"]`);
    if (nb) (nb.innerHTML = (window.ctMiniBouteille ? ctMiniBouteille(n ? M.liste[n - 1].c : "v") : "") + n), nb.setAttribute("aria-label", `${n} bouteille${n > 1 ? "s" : ""}`);
    if (ai) ai.innerHTML = aideHtml();
    li && li.remove();
    const to = M.el.querySelector(".ctm-tout");
    if (to) n < 2 ? to.remove() : ((to.innerHTML = toutHtml()), to.setAttribute("aria-label", `Tout ouvrir : ${n} bouteilles`));
  }

  // ---------- étape 5 : « Tout ouvrir » (maquette Serie), récapitulatif (OuvertureMulti), les chances (Chances) ----------
  // Une bouteille après l'autre, de la plus ancienne à la plus récente, avec la même ouverture qu'à l'unité (sans le
  // ramassage) ; « Bouteille suivante » passe le reste de la bouteille en cours (ses cartes sont déjà gagnées),
  // « M'arrêter là » montre le récapitulatif : les bouteilles restantes restent sur la marée.
  function retour() {
    if (!M) return;
    if (M.ch) return chancesFin();
    if (M.serie) return M.serie.recap ? recapFin() : serieFin();
    M.ouv ? finOuv() : M.prise ? remettre() : fermer();
  }
  const toutHtml = () => `Tout ouvrir · ${window.ctMiniBouteille ? ctMiniBouteille(M.liste.length ? M.liste[M.liste.length - 1].c : "v") : ""}${M.liste.length}`;
  function serieHaut(c, n) {
    const S = M.serie,
      N = S.ids.length;
    const bts = S.cs
      .map((x, j) => `<i class="${j < S.k ? "fait" : j === S.k ? "on" : ""}">${window.ctMiniBouteille ? ctMiniBouteille(x) : ""}</i>`)
      .join("");
    return `<div class="ctm-sinfo"><div class="ctm-sbt"><b>Bouteille ${S.k + 1} sur ${N}</b><small style="color:${HALO[c] || "#c5a6ff"}">${CTD.BOUT[c].nom} · ${n} cartes</small></div><div class="ctm-sbts" role="img" aria-label="Bouteille ${S.k + 1} sur ${N}">${bts}</div></div>`;
  }
  function serieBas() {
    const S = M.serie,
      reste = S.ids.length - S.k - 1;
    return `<div class="ctm-sbas"><button class="ctm-pap ctm-pouv" data-a="ctmSerieSuite">${reste ? "Bouteille suivante" : "Voir le récapitulatif"}</button>${
      reste ? `<button class="ctm-pre" data-a="ctmStop">M’arrêter là</button><div class="ctm-snote">Si tu t’arrêtes, ${reste > 1 ? `les ${reste} autres retournent` : "la dernière retourne"} sur la marée.</div>` : ""
    }</div>`;
  }
  function serieDebut() {
    if (M.prise || M.ouv || M.serie || M.liste.length < 2) return;
    M.serie = { ids: M.liste.map((b) => b.i), cs: M.liste.map((b) => b.c), k: 0, res: [] };
    M.el.classList.add("pris");
    son("prise");
    serieOuvrir();
  }
  // Ouvre la bouteille M.serie.k : grande bouteille posée au centre tout de suite, puis l'ouverture habituelle.
  function serieOuvrir() {
    const S = M.serie,
      i = S.ids[S.k],
      b = M.liste.find((x) => x.i === i);
    if (!b) return serieSuivante(); // ouverte entre-temps (autre appareil)
    const o = image(b.c),
      go = () => {
        if (!M || M.serie !== S || S.ids[S.k] !== i) return;
        M.prise = { i, c: b.c, t0: M.tr - 2, etat: "la", fondu: false };
        preparerPrise();
        ouvrir();
      };
    // Dessins et images préchargés avant (la bouteille est encore dans M.liste) ; la suivante pendant celle-ci.
    const pret = new Promise((res) => (o.ok ? res() : (o.im.addEventListener("load", res), setTimeout(res, 1500))));
    Promise.all([precharger(b), pret]).then(go);
    const nx = M.liste.find((x) => x.i === S.ids[S.k + 1]);
    nx && setTimeout(() => M && M.serie === S && (image(nx.c), precharger(nx)), 800);
  }
  function serieQuitter() {
    const O = M.ouv;
    M.ouv = null;
    if (O) {
      O.el.classList.remove("on");
      M.serie.vieux = O.el;
      setTimeout(() => O.el.remove(), 320);
    }
  }
  function serieSuivante() {
    const S = M.serie;
    if (!S || S.recap || (M.ouv && M.ouv.ph === "attente")) return;
    serieQuitter();
    if (++S.k >= S.ids.length) return serieFin();
    serieOuvrir();
    relancer();
  }
  function serieFin() {
    const S = M.serie;
    if (!S || S.recap || (M.ouv && M.ouv.ph === "attente")) return;
    serieQuitter();
    M.prise = null;
    if (!S.res.length) return (M.serie = null), M.el.classList.remove("pris", "ouv"), (M.sortie = { t0: M.tr }), relancer();
    S.recap = true;
    M.el.classList.remove("ouv");
    M.el.classList.add("pris", "recap");
    const el = document.createElement("div");
    el.className = "ctm-recap";
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Récapitulatif");
    el.innerHTML = recapHtml(S);
    // Toucher l'écran ferme le récapitulatif ; glisser fait défiler les cartes (un toucher qui arrête le défilement ne ferme pas).
    const rin = el.querySelector(".ctm-rin");
    let defile = 0, x0 = 0, y0 = 0;
    rin.addEventListener("scroll", () => (defile = performance.now()), { passive: true });
    el.addEventListener("pointerdown", (e) => ((x0 = e.clientX), (y0 = e.clientY)));
    el.addEventListener("click", (e) => {
      if (e.target.closest("button,a") || performance.now() - defile < 250 || Math.hypot(e.clientX - x0, e.clientY - y0) > 12) return;
      M && M.serie === S && recapFin();
    });
    el.style.setProperty("--haut", M.el.querySelector(".ctm-haut").getBoundingClientRect().bottom - M.el.getBoundingClientRect().top + "px");
    M.el.appendChild(el);
    S.el = el;
    requestAnimationFrame(() => M && M.serie === S && el.classList.add("on"));
    setTimeout(() => M && M.serie === S && el.querySelector(".ctm-rh").focus({ preventScroll: true }), 60);
    if (S.res.some((r) => r.cartes.some((c) => c.nouveau))) son("note");
    relancer();
  }
  const pl = (n, mot, mots) => `${n} ${n > 1 ? mots || mot + "s" : mot}`;
  function recapHtml(S) {
    const tout = S.res.flatMap((r) => r.cartes),
      nouv = tout.filter((c) => c.nouveau),
      dbl = tout.filter((c) => !c.nouveau && !c.bulles),
      bul = S.res.reduce((t, r) => t + r.bulles, 0),
      finies = new Set(S.res.flatMap((r) => r.finies)),
      reste = S.ids.length - S.res.length,
      e = CT.etat(),
      img = (id, o) =>
        window.ctCarte ? ctCarte(id, o) : `<img src="cartes/img/${encodeURIComponent(id)}.webp" alt="" style="border-color:${BORD[CTD.CARTES[id].r]}" loading="lazy" decoding="async">`; // cadre usé (albums.js)
    let h = `<div class="ctm-rin"><div class="ctm-rtete"><h2 class="ctm-rh" tabindex="-1">${S.seule ? `${NOMS[S.cs[0]] || "Bouteille"} ouverte` : pl(S.res.length, "bouteille ouverte", "bouteilles ouvertes")}</h2><div>${pl(tout.length, "carte")} · ${pl(nouv.length, "nouvelle")}${reste ? ` · ${pl(reste, "bouteille reste", "bouteilles restent")} sur la marée` : ""}</div></div>`;
    // Toutes les cartes pigées, en parchemins, une seule fois par carte (×N = pigée N fois) : nouvelles d'abord, puis les plus rares.
    const grp = new Map();
    for (const c of tout) {
      const g = grp.get(c.id) || grp.set(c.id, { id: c.id, n: 0, nouveau: false, bulles: 0, tropTout: true }).get(c.id);
      g.n++;
      g.nouveau = g.nouveau || !!c.nouveau;
      g.bulles += c.bulles || 0;
      g.tropTout = g.tropTout && !!c.bulles;
    }
    const ord = [...grp.values()].sort((a, b) => b.nouveau - a.nouveau || CTD.CARTES[b.id].r - CTD.CARTES[a.id].r || b.n - a.n);
    const pastille = (g) =>
      g.nouveau ? `<b class="cta-nv">Nouvelle${g.n > 1 ? ` ×${g.n}` : ""}</b>` : g.tropTout ? `<b class="cta-x ctm-rbx">+${g.bulles}</b>` : g.n > 1 ? `<b class="cta-x">×${g.n}</b>` : "";
    h += `<section><h3>Tes cartes · ${tout.length}${dbl.length ? ` <small>${pl(dbl.length, "doublon")} ${CT.echanges() ? "prêts à offrir" : "pour le Kiosque de Zeni"}</small>` : ""}</h3><div class="ctm-rgr">${ord
      .map((g) => {
        const C = CTD.CARTES[g.id];
        return `<div class="ctm-rv${g.nouveau ? " nv" : ""}" role="img" aria-label="${C.nom}${g.nouveau ? ", nouvelle" : ""}${g.n > 1 ? `, pigée ${g.n} fois` : ""}${g.bulles ? `, en trop : +${g.bulles} bulles` : ""}">${img(g.id, { extra: pastille(g) })}</div>`;
      })
      .join("")}</div>${bul ? `<div class="ctm-rbul">+${bul} bulle${bul > 1 ? "s" : ""} pour les cartes en trop</div>` : ""}</section>`;
    // Collections qui avancent (nouvelles cartes), les plus avancées d'abord.
    const cols = {};
    for (const c of nouv) {
      const k = CTD.CARTES[c.id].col;
      cols[k] = (cols[k] || 0) + 1;
    }
    const lc = Object.keys(cols)
      .map((k) => ({ C: CTD.COLL.find((x) => x.id === k), n: cols[k], a: CTT.possedees(e, k) }))
      .sort((a, b) => b.a - a.a || b.n - a.n);
    if (lc.length)
      h += `<section><h3>Tes collections avancent</h3><div class="ctm-rcol">${lc
        .map(
          (x) =>
            `<div><div class="ctm-rcl"><span>${x.C.nom}</span><em>+${x.n}</em><b>${finies.has(x.C.id) ? "Terminée !" : `${x.a} / 9`}</b></div><div class="ctm-rbar"><i style="width:${Math.round((100 * x.a) / 9)}%"></i></div></div>`,
        )
        .join("")}</div></section>`;
    const cof = S.res.flatMap((r) => r.coffres || []);
    if (cof.length)
      h += `<section class="ctm-rcof"><h3>Coffre${cof.length > 1 ? "s" : ""} gagné${cof.length > 1 ? "s" : ""}</h3>${cof
        .map((c) => {
          const C = CTD.COLL.find((x) => x.id === c.col);
          return `<div><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent((window.CTART || {}).coffre || "")}" alt=""><span><b>${C.nom}</b>+${c.bulles} bulles${c.bouteille ? ` · ${window.ctMiniBouteille ? ctMiniBouteille(c.bouteille.c) : ""}${NOMS[c.bouteille.c] || "Bouteille"}` : ""}</span></div>`;
        })
        .join("")}</section>`;
    return (
      h +
      `</div><div class="ctm-rbts"><button class="ctm-pap ctm-pouv" data-a="ctmAlbums">Voir mes collections</button><button class="ctm-pre ctm-rferm" data-a="ctmRecapFin">Touche l’écran pour revenir à la marée</button></div>`
    );
  }
  const BORD = ["#e8dcbf", "#6fd39b", "#8cc1ff", "#c5a6ff", "#ffd77a", "#a9c8ff"]; // bord des vignettes (maquette OuvertureMulti)
  // Coffre d'une collection terminée (donné par CT.ouvrir) : un message par coffre.
  function coffresToast(cs) {
    (cs || []).forEach((c, j) => {
      const C = CTD.COLL.find((x) => x.id === c.col);
      setTimeout(() => gToast(`Collection « ${C.nom} » terminée ! +${c.bulles} bulles${c.bouteille ? ` et une ${(NOMS[c.bouteille.c] || "bouteille").toLowerCase()}` : ""}`), 400 + 2600 * j);
    });
  }
  function recapFin() {
    const S = M.serie;
    if (!S) return;
    if (S.res.some((r) => (r.coffres || []).some((c) => c.bouteille)) || M.besoin) (M.besoin = false), setTimeout(() => M && !M.serie && rafraichir(), 340);
    M.serie = null;
    M.el.classList.remove("pris", "recap");
    if (S.el) S.el.classList.remove("on"), setTimeout(() => S.el.remove(), 320);
    M.el.querySelector(".ctm-tout") || M.liste.length < 2 || remplirBas();
    relancer();
  }
  // Le bouton « Tout ouvrir » revient si des bouteilles sont arrivées entre-temps (rare) : on réécrit le bas.
  function remplirBas() {
    const d = document.createElement("div");
    d.innerHTML = html();
    const b = M.el.querySelector(".ctm-bas");
    b && b.replaceWith(d.querySelector(".ctm-bas"));
  }

  // Fiche « Les chances » (feuille du bas). Toutes les valeurs viennent de CTD (donnees.js).
  function chances() {
    if (M.ch || M.ouv || M.prise || M.serie) return;
    const R = CTD.REGLES,
      G = CTD.GRILLE_JEU,
      gm = Math.max(...Object.values(G)),
      totP = CTD.POIDS.reduce((a, b) => a + b, 0),
      pc = (v) => `${String(+v.toFixed(1)).replace(".", ",")} %`,
      BARRE = { p: "#ffb3c6", v: "#6fd39b", b: "#8cc1ff", m: "#c5a6ff", o: "#f3c862" };
    const el = document.createElement("div");
    el.className = "ctm-ch";
    el.innerHTML = `<div class="ctm-chf" data-a="ctmChancesFin"></div><div class="ctm-chs" role="dialog" aria-modal="true" aria-labelledby="ctm-cht"><div class="ctm-chp"></div><div class="ctm-chh"><h2 id="ctm-cht">Les chances</h2><button class="ctm-chx" data-a="ctmChancesFin" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="ctm-chc"><p>Bouteille gagnée en jouant : 1 tous les ${R.jeuPas} niveaux joués, ${R.jeuMax} par jour au plus. Sa couleur est tirée au hasard :</p><div class="ctm-chl">${CTD.ORDRE.map(
      (c) =>
        `<div>${window.ctMiniBouteille ? ctMiniBouteille(c) : ""}<span>${CTD.BOUT[c].nom} <small>· ${CTD.BOUT[c].n} cartes</small></span><i><b style="width:${Math.round((100 * G[c]) / gm)}%;background:${BARRE[c]}"></b></i><em>${pc(G[c])}</em></div>`,
    ).join("")}</div><section><h3>Dans chaque bouteille</h3><p>Au moins 1 carte de la rareté indiquée sur la bouteille. Les cartes sont tirées quand tu la reçois.</p><p>Chacune des autres cartes :</p><div class="ctm-chr">${CTD.RAR.slice(0, 5).map(
      (r, i) => `<span><i style="background:${RCOUL[i]}"></i>${r.nom} <b>${pc((100 * CTD.POIDS[i]) / totP)}</b></span>`,
    ).join("")}</div><p>Après ${R.filet} bouteilles sans nouvelle carte, la suivante t’en apporte une. Au-delà de ${R.maxDoublons} doublons d’une carte, chaque exemplaire en trop donne des bulles.</p></section><section><h3>Sans hasard</h3><p>Cadeau du jour : une petite (une verte le dimanche). Aquarium : verte à chaque palier, bleue tous les 5, violette tous les 10, dorée aux paliers 50 et 60. Collection terminée : une bouteille en récompense.</p><p>Cartes du conte : jamais dans une bouteille. Chaque gardien apaisé dans l’histoire donne la sienne.</p></section></div></div>`;
    M.el.appendChild(el);
    M.ch = el;
    requestAnimationFrame(() => M && M.ch === el && el.classList.add("on"));
    setTimeout(() => M && M.ch === el && el.querySelector(".ctm-chx").focus({ preventScroll: true }), 60);
  }
  function chancesFin() {
    const el = M.ch;
    if (!el) return;
    M.ch = null;
    el.classList.remove("on");
    setTimeout(() => el.remove(), 320);
    const l = M.el.querySelector(".ctm-lien");
    l && l.focus({ preventScroll: true });
  }

  // ---------- page ----------
  const ICO = {
    ret: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    col: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="12" height="16" rx="2"/><path d="M8 7.5h4M8 11h4"/><path d="M16 6.5l3 .8-3.2 12-6.2-1.7"/></svg>',
    ech: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
    kio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l2-5h14l2 5"/><path d="M3 9c0 1.7 1.3 2.5 3 2.5S9 10.7 9 9c0 1.7 1.3 2.5 3 2.5s3-.8 3-2.5c0 1.7 1.3 2.5 3 2.5S21 10.7 21 9"/><path d="M5 11.5V20h14v-8.5"/><path d="M10 20v-5h4v5"/></svg>',
  };
  function aideHtml() {
    if (M.liste.length) return "Touche une bouteille pour la ramasser";
    // Rien à ramasser (maquette Mention 4C) : une bouteille en pointillés qui se remplit à chaque niveau joué.
    const k = CT.prochaine(),
      pas = (window.CTD && CTD.REGLES.jeuPas) || 6,
      fait = Math.max(0, Math.min(pas, (CT.jour().n | 0))),
      h = (21 * fait) / pas,
      corps = "M5.6 4.2h3.8v3.4c2.6 1 3.9 2.8 3.9 5.6v9.4c0 1.4-1 2.4-2.4 2.4H4.1c-1.4 0-2.4-1-2.4-2.4v-9.4c0-2.8 1.3-4.6 3.9-5.6z",
      svg = `<svg class="ctm-vbt" viewBox="0 0 15 26" aria-hidden="true"><defs><clipPath id="ctmVc"><path d="${corps}"/></clipPath></defs>${h ? `<rect x="0" y="${(25.2 - h).toFixed(2)}" width="15" height="${(h + 1).toFixed(2)}" fill="#3fbf86" clip-path="url(#ctmVc)" opacity=".85"/>` : ""}<path d="${corps}" fill="none" stroke="#bfe6ff" stroke-width=".7" stroke-dasharray="1.4 1"/><rect x="5" y="0.6" width="5" height="3.6" rx="1" fill="none" stroke="#bfe6ff" stroke-width=".6" stroke-dasharray="1 .8"/></svg><i class="ctm-vvg"></i>`;
    if (!k) return `<span class="ctm-vide">${svg}<b>La marée se repose</b><small>Prochaine bouteille demain · ${fait} / ${pas}</small></span>`;
    return `<span class="ctm-vide">${svg}<b>Une bouteille dérive vers toi</b><small>Encore ${k} niveau${k > 1 ? "x" : ""} · ${fait} / ${pas}</small></span>`;
  }
  // Étape 6 : carte « Ton cadeau du jour » (maquette Sources, 2), au-dessus des boutons, tant qu'il y a une réserve.
  function cadeauHtml() {
    const p = CT.cadeau();
    if (!p.length) return "";
    const R = (window.CTD && CTD.REGLES.reserve) || 3,
      dim = p[p.length - 1] === "v",
      mini = window.ctMiniBouteille ? ctMiniBouteille(p[p.length - 1]) : "";
    let pts = "";
    for (let i = 0; i < R; i++) pts += `<i class="${i < p.length ? "on" : ""}"></i>`;
    const nb = p.length > 1 ? `Prendre les ${p.length}` : "La prendre";
    return `<div class="ctm-cad ctm-pap" role="group" aria-label="Ton cadeau du jour"><span class="ctm-cadb" aria-hidden="true">${mini}</span><div class="ctm-cadt"><b>Ton cadeau du jour</b><small>${dim ? "Verte du dimanche · 3 cartes" : "Petite bouteille · 2 cartes"}</small><span class="ctm-cadr">En réserve${pts}${p.length} / ${R}</span></div><button class="ctm-cadp" data-a="ctmCadeau">${nb}</button></div>`;
  }
  // Reçoit le cadeau du jour : les bouteilles arrivent sur la marée.
  function prendreCadeau() {
    if (!M || M.prise || M.ouv || M.serie) return;
    const r = CT.prendreCadeau();
    if (!r.length) return gToast("La marée est pleine (30 bouteilles)");
    rafraichir();
    gToast(r.length > 1 ? `${r.length} bouteilles rejoignent la marée` : "Ta bouteille rejoint la marée");
  }
  // Liste relue (nouvelles bouteilles) : DOM et canvas refaits.
  function rafraichir() {
    M.liste = CT.bouteilles();
    for (const c of new Set(M.liste.map((b) => b.c))) image(c);
    remplir();
    construire();
    if (M.fixe) for (const b of M.bt) b.vu = M.t - 1;
    dessiner();
  }
  function html() {
    const n = M.liste.length,
      mini = window.ctMiniBouteille ? ctMiniBouteille(n ? M.liste[n - 1].c : "v") : "",
      j = CT.jour(),
      max = (window.CTD && CTD.REGLES.jeuMax) || 4;
    const aide = aideHtml();
    const bt = (a, ico, nom) => `<button class="ctm-bt ctm-pap" data-a="${{ col: "ctmAlbums", ech: "ctmEchanger", kio: "ctmKiosque" }[a]}" data-v="${a}"><i>${ico}</i><span>${nom}</span></button>`;
    return `<canvas class="ctm-cv" aria-hidden="true"></canvas><div class="ctm-haut"><button class="ctm-ret ctm-pap" data-a="ctmRetour" aria-label="Retour">${ICO.ret}</button><h1>Bouteilles à la mer</h1><div class="ctm-nb ctm-pap" role="img" aria-label="${n} bouteille${n > 1 ? "s" : ""}">${mini}${n}</div></div><div class="ctm-aide">${aide}</div><div class="ctm-lst">${M.liste
      .map((b) => `<button data-a="ctmPrendre" data-v="${b.i}">${NOMS[b.c] || "Bouteille"} : la ramasser</button>`)
      .join("")}</div><div class="ctm-bas">${n > 1 ? `<button class="ctm-pap ctm-tout" data-a="ctmTout" aria-label="Tout ouvrir : ${n} bouteilles">${toutHtml()}</button>` : ""}<div class="ctm-rang">${bt("col", ICO.col, "Collections")}${CT.echanges() ? bt("ech", ICO.ech, "Échanger") : ""}${bt("kio", ICO.kio, "Kiosque")}</div><div class="ctm-pied"><button class="ctm-lien" data-a="ctmChances">Les chances</button><span></span>${typeof UNL === "function" && UNL() ? '<button class="ctm-test" data-a="ctmTest">+ Test</button>' : ""}En jouant : ${Math.min(j.g, max)} / ${max} aujourd’hui</div></div>`;
  }

  function ouvrirPage() {
    if (typeof CT === "undefined" || !CT.visible() || M) return;
    // Cadeau du jour (jusqu'à 3 jours en réserve) : posé directement sur la marée à l'ouverture (v1844). Marée pleine :
    // il reste en réserve jusqu'à la prochaine ouverture.
    const cad = CT.prendreCadeau();
    const el = document.createElement("div");
    el.className = "ctm";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Bouteilles à la mer");
    M = { el, t: 0, tr: 0, prise: null, pr: null, ouv: null, sortie: null, liste: CT.bouteilles(), bt: [], sprites: {}, raf: 0, prec: 0 };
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
    cad.length && gToast(cad.length > 1 ? `Tes ${cad.length} cadeaux du jour sont sur la marée` : "Ton cadeau du jour est sur la marée");
    M.ro =
      typeof ResizeObserver === "function" &&
      new ResizeObserver(() => {
        clearTimeout(M.rt);
        M.rt = setTimeout(() => M && M.el === el && (construire(), dessiner()), 120);
      });
    M.ro && M.ro.observe(el);
    document.addEventListener("visibilitychange", visib);
    M.bk = window.__calmosBack;
    window.__calmosBack = M.fn = () => (retour(), !0);
  }

  // (Re)dessine le DOM de la page (en-tête, aide, liste, boutons) ; le canvas est recréé.
  function remplir() {
    M.el.innerHTML = html();
    M.cv = M.el.querySelector(".ctm-cv");
    M.ctx = M.cv.getContext("2d");
    M.bas = M.el.querySelector(".ctm-bas");
    M.cv.addEventListener("pointerdown", (e) => {
      if (M.prise || M.ouv) return;
      const r = M.cv.getBoundingClientRect();
      toucher(trouver(e.clientX - r.left, e.clientY - r.top));
    });
    if (!souris()) return;
    M.vise = null;
    M.cv.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = M.cv.getBoundingClientRect();
      viser(M.prise || M.ouv ? null : trouver(e.clientX - r.left, e.clientY - r.top));
    });
    M.cv.addEventListener("pointerleave", () => viser(null));
    const lst = M.el.querySelector(".ctm-lst");
    lst.addEventListener("focusin", (e) => viser(btPar(e.target.dataset.v)));
    lst.addEventListener("focusout", () => viser(null));
  }
  // Mode illimité seulement (tests) : quelques bouteilles de chaque couleur, tirées pour de vrai.
  function test() {
    if (!M || !(typeof UNL === "function" && UNL())) return;
    let n = 0;
    for (const c of ["p", "v", "b", "m", "o", "p", "v"]) CT.recevoir(c, "test") && n++;
    if (!n) return gToast("La marée est pleine (30 bouteilles)");
    rafraichir();
    gToast(`+${n} bouteille${n > 1 ? "s" : ""} de test`);
  }

  // Étapes 7 et 8 : albums, Échanger, Kiosque par-dessus la marée (boucle d'animation arrêtée pendant ce temps).
  function couvrir(ouvre, sel) {
    if (!M || typeof ouvre !== "function" || document.querySelector(".cta,.cte,.ctk")) return;
    if (M.serie && M.serie.recap) recapFin();
    if (M.ouv || M.prise || M.serie) return;
    M.album = true;
    M.raf && (cancelAnimationFrame(M.raf), (M.raf = 0));
    const m = M;
    ouvre({
      ferme: () => {
        if (M !== m) return;
        M.album = false;
        M.prec = 0;
        if (M.besoin) (M.besoin = false), rafraichir();
        relancer();
      },
    });
    document.querySelector(sel) || ((M.album = false), relancer());
  }
  const albums = () => window.ctAlbums && couvrir((o) => ctAlbums(null, o), ".cta");
  // Bouteilles arrivées pendant que la marée est ouverte (coffre rattrapé depuis l'album…).
  addEventListener("calmos-bouteilles", () => {
    if (!M) return;
    M.album || M.ouv || M.serie || M.prise ? (M.besoin = true) : rafraichir();
  });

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
  // Pour les tests : phase de l'ouverture en cours.
  ctMaree.etat = () => M && { serie: M.serie && { k: M.serie.k, n: M.serie.ids.length, recap: !!M.serie.recap }, chances: !!M.ch, ouv: M.ouv && { ph: M.ouv.ph, k: M.ouv.k, u: +(M.tr - M.ouv.t0).toFixed(2) }, prise: M.prise && M.prise.etat, tr: +M.tr.toFixed(2) };
  setTimeout(
    () =>
      Object.assign(act, {
        ctmRetour: () => M && retour(),
        ctmTout: () => M && serieDebut(),
        ctmSerieSuite: () => M && M.serie && serieSuivante(),
        ctmStop: () => M && M.serie && serieFin(),
        ctmRecapFin: () => M && recapFin(),
        ctmChances: () => M && chances(),
        ctmChancesFin: () => M && chancesFin(),
        ctmRemettre: () => remettre(),
        ctmOuvrir: () => M && ouvrir(),
        ctmSuite: () => M && suite(),
        ctmTest: test,
        ctmCadeau: prendreCadeau,
        ctmPrendre: (id) => M && toucher(M.bt.find((b) => b.i === id)),
        ctmAlbums: albums,
        ctmEchanger: () => window.ctEchanger && couvrir((o) => ctEchanger(o), ".cte"),
        ctmKiosque: () => window.ctKiosque && couvrir((o) => ctKiosque(o), ".ctk"),
      }),
    0,
  );
})();
