/* Ricochets : décors peints (lieux qui ont « peint » dans RC_LIEUX : Lac d'automne, Rivière lente, Lac volcanique,
 * Lagune, Lac gelé ; PEINTRES[decor] pour les lieux 7 à 10, l'automne garde ses fonctions d'origine).
 *
 * Au chargement du lieu (derrière le fondu), chaque plan est peint une fois dans un canvas hors écran : bruit fbm
 * multi-octaves, milliers de petites touches de feuillage, lumière venant du haut à gauche, flou, brume. Tout est
 * généré par le code (aucune image extérieure). Une graine fixe tout : même graine = même décor (un par niveau).
 * rendu.js en fait des textures posées sur des cylindres autour de la caméra (vraie parallaxe quand la caméra bouge,
 * reflets exacts dans l'eau, qui reste calculée en temps réel avec le ciel).
 *
 * RCPeinture.peindre(L, graine) → { couches: [ { cv, D, hmin, hmax } × 4 ], A } :
 *   0 nuages (alpha seulement : le ciel reste calculé selon l'heure ; hmin/hmax = élévation en rad)
 *   1 montagnes lointaines (saturation ~30 %, bleu-gris, brume blanche au pied)
 *   2 collines boisées (saturation ~60 %, rouille, ocre, conifères, nappes de brume sur les pentes)
 *   3 rangée d'arbres et berge (érables, bouleaux, sapins en touches ; herbes fines, cailloux)
 * Chaque couche couvre les azimuts [-A, A] (au-delà : miroir) et les hauteurs [hmin, hmax] (m) à la distance D (m).
 * D < 0 : la couche est posée sur le plan z = -D (rivière : berge droite) ; la texture reste rangée par azimut.
 * Nuages des lieux 7–10 : alpha = couverture, rgb = ombrage (base des cumulus plus grise).
 * Couleurs peintes = lumière de jour ; le shader les éclaire selon l'heure. Interdits respectés : ni cellules ni
 * Voronoï, aucun contour net (bords adoucis), saturations différentes d'un plan à l'autre.
 * Le peintre est une fonction autonome (RC_PEINTURE, sans document ni window) : rendu.js la fait tourner dans un
 * worker (toiles OffscreenCanvas), pour peindre sans figer la page pendant le fondu ; sinon elle tourne ici.
 */
function RC_PEINTURE() {
  "use strict";
  const A = 1.2;
  // ---------- hasard et bruit avec graine ----------
  const alea = (g) => {
    let s = g >>> 0 || 1;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  function bruit(g) {
    const r = alea(g),
      N = 256,
      T = new Float32Array(N * N);
    for (let i = 0; i < T.length; i++) T[i] = r();
    const f = (x, y) => {
      const xi = Math.floor(x),
        yi = Math.floor(y),
        fx = x - xi,
        fy = y - yi,
        u = fx * fx * (3 - 2 * fx),
        v = fy * fy * (3 - 2 * fy),
        x0 = xi & 255,
        y0 = yi & 255,
        x1 = (x0 + 1) & 255,
        y1 = (y0 + 1) & 255,
        a = T[y0 * N + x0],
        b = T[y0 * N + x1],
        c = T[y1 * N + x0],
        d = T[y1 * N + x1];
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    f.fbm = (x, y, o) => {
      let s = 0,
        a = 0.5,
        t = 0;
      for (let i = 0; i < o; i++) (s += a * f(x, y)), (t += a), (x = x * 2.03 + 17.3), (y = y * 2.03 + 9.1), (a *= 0.5);
      return s / t;
    };
    return f;
  }
  const sat = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lisse = (a, b, x) => {
    const t = sat((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // teinte (degrés), saturation et luminosité (0..1) → rgb 0..255
  function hsl(h, s, l) {
    h = (((h % 360) + 360) % 360) / 360;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s,
      p = 2 * l - q,
      k = (t) => {
        t = (t + 1) % 1;
        return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
      };
    return [k(h + 1 / 3) * 255, k(h) * 255, k(h - 1 / 3) * 255];
  }
  // garder la teinte mais réduire la saturation (part s) et rapprocher d'une couleur de brume (part b)
  const desat = (c, s) => {
    const g = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
    return mix([g, g, g], c, s);
  };
  const css = (c, a) => (a == null ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`);
  const toile = (w, h) => {
    const c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h });
    return c;
  };
  // flou doux d'une toile (filtre du canvas ; sans filtre disponible, la toile reste nette)
  function flou(cv, px) {
    const t = toile(cv.width, cv.height),
      x = t.getContext("2d");
    x.filter = `blur(${px}px)`;
    x.drawImage(cv, 0, 0);
    const c = cv.getContext("2d");
    c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(t, 0, 0);
  }
  // silhouette d'une crête (m) le long de l'arc : fbm lisse, sommets doux
  const crete = (f, u, base, amp, k, o) => base + amp * Math.pow(f.fbm(u * k + 3.1, 0.37, o), 1.35) * 1.6;

  // ---------- 0 : nuages fins et vaporeux, étirés à l'horizontale (alpha) ----------
  function nuages(g) {
    const W = 1024,
      H = 256,
      f = bruit(g + 11),
      cv = toile(W, H),
      ctx = cv.getContext("2d"),
      im = ctx.createImageData(W, H),
      d = im.data;
    for (let y = 0; y < H; y++) {
      const e = 1 - y / H; // élévation relative (0 horizon, 1 haut)
      for (let x = 0; x < W; x++) {
        const n = f.fbm(x * 0.006, y * 0.045 + e * 3, 5),
          n2 = f.fbm(x * 0.02 + 40, y * 0.12, 3);
        // voiles légers, plus fins vers l'horizon ; quelques traînées
        let a = lisse(0.48, 0.78, n * 0.8 + n2 * 0.25) * 0.75 * lisse(0, 0.12, e) * (1 - 0.35 * e);
        const i = (y * W + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = 255;
        d[i + 3] = sat(a) * 255;
      }
    }
    ctx.putImageData(im, 0, 0);
    flou(cv, 2);
    return { cv, D: 0, hmin: 0, hmax: 0.7 };
  }

  // ---------- 1 : montagnes lointaines (bleu-gris, faible contraste, brume blanche au pied) ----------
  function montagnes(g) {
    const W = 1024,
      H = 256,
      D = 2600,
      hmin = -60,
      hmax = 900,
      f = bruit(g + 23),
      cv = toile(W, H),
      ctx = cv.getContext("2d"),
      im = ctx.createImageData(W, H),
      d = im.data,
      my = (hmax - hmin) / H,
      brume = [232, 234, 238];
    const chaines = [
      { base: 330, amp: 620, k: 2.2, col: desat(hsl(216, 0.4, 0.6), 0.32), voile: 0.32 },
      { base: 190, amp: 430, k: 3.4, col: desat(hsl(214, 0.35, 0.47), 0.32), voile: 0.18 },
    ];
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const tops = chaines.map((c, k) => crete(f, u + k * 0.37, c.base, c.amp, c.k, 5));
      for (let y = 0; y < H; y++) {
        const h = hmax - (y + 0.5) * my,
          i = (y * W + x) * 4;
        let c = null,
          a = 0;
        chaines.forEach((ch, k) => {
          const cov = sat((tops[k] - h) / my + 0.5);
          if (cov <= 0) return;
          // pentes : un peu plus claires vers le soleil (gauche), ravines douces
          const v = f.fbm(u * 18 + k * 5, h * 0.004, 4),
            col = mix(mix(ch.col, [ch.col[0] * 1.1, ch.col[1] * 1.1, ch.col[2] * 1.08], v), brume, ch.voile + 0.25 * (1 - h / tops[k]) * 0.6);
          c = c ? mix(c, col, cov) : col;
          a = Math.max(a, cov);
        });
        if (!c) continue;
        // bande de brume blanche au pied
        c = mix(c, brume, lisse(160, -20, h) * 0.9);
        d[i] = c[0];
        d[i + 1] = c[1];
        d[i + 2] = c[2];
        d[i + 3] = a * 255;
      }
    }
    ctx.putImageData(im, 0, 0);
    flou(cv, 1.4);
    return { cv, D, hmin, hmax };
  }

  // ---------- 2 : collines boisées (rouille, ocre, conifères ; brume accrochée aux pentes) ----------
  function collines(g) {
    const W = 2048,
      H = 512,
      D = 480,
      hmin = -30,
      hmax = 230,
      r = alea(g + 31),
      f = bruit(g + 37),
      cv = toile(W, H),
      mx = (2 * A * D) / W,
      my = (hmax - hmin) / H,
      brume = [226, 226, 228];
    // palette à ~60 % de saturation : dégradé chaud continu (rouille, rouge sourd, orange, ocre, or) et taches rares
    // de conifères vert sombre
    // dégradé rangé par teinte (rouge sombre → rouille → orange → ocre → or) : aucune couleur ne revient, donc pas
    // d'anneaux autour des taches
    const chaud = [hsl(356, 0.5, 0.33), hsl(10, 0.6, 0.37), hsl(20, 0.7, 0.43), hsl(30, 0.72, 0.47), hsl(40, 0.66, 0.5)].map((c) => desat(c, 0.62)),
      conif = desat(hsl(140, 0.3, 0.2), 0.62);
    const couleur = (u, h) => {
      const n = lisse(0.28, 0.72, f.fbm(u * 18, h * 0.024, 4)) * (chaud.length - 1.001),
        i = Math.floor(Math.max(0, n)),
        c = mix(chaud[i], chaud[Math.min(i + 1, chaud.length - 1)], n - i);
      return mix(c, conif, lisse(0.6, 0.7, f.fbm(u * 30 + 30, h * 0.04 + 5, 3)) * 0.85);
    };
    // hauteurs bornées pour rester dans l'image (hmax) : aucune forme coupée
    const rangs = [
      { base: 30, amp: 62, k: 3, voile: 0.2, s: 0 },
      { base: 8, amp: 42, k: 5, voile: 0.05, s: 1 },
    ];
    const topDe = (rg, u) => crete(f, u + rg.s * 0.53, rg.base, rg.amp, rg.k, 4);
    rangs.forEach((rg) => {
      // chaque rang est peint sur sa toile, découpé par sa crête, puis posé (le plus lointain d'abord)
      const rc = toile(W, H),
        ctx = rc.getContext("2d");
      // fond de la pente (demi-résolution, agrandi : couleurs fondues sans motif)
      const w2 = W / 4,
        h2 = H / 4,
        b = toile(w2, h2),
        bx = b.getContext("2d"),
        im = bx.createImageData(w2, h2),
        d = im.data;
      for (let x = 0; x < w2; x++) {
        const u = x / w2,
          top = topDe(rg, u);
        for (let y = 0; y < h2; y++) {
          const h = hmax - (y + 0.5) * my * 4;
          const cov = sat((top - h) / (my * 4) + 0.5);
          if (cov <= 0) continue;
          let c = mix(couleur(u, h), [52, 34, 28], 0.3 * f.fbm(u * 30, h * 0.03, 3));
          c = mix(c, brume, rg.voile);
          const i = (y * w2 + x) * 4;
          d[i] = c[0];
          d[i + 1] = c[1];
          d[i + 2] = c[2];
          d[i + 3] = cov * 255;
        }
      }
      bx.putImageData(im, 0, 0);
      ctx.imageSmoothingEnabled = !0;
      ctx.drawImage(b, 0, 0, W, H);
      // des milliers de petites touches (cimes vues de loin) : une ombre décalée en bas à droite, la touche
      // éclairée du haut à gauche ; peu opaques et fondues ensuite (pas de motif régulier)
      const n = rg.s ? 26000 : 18000;
      for (let k = 0; k < n; k++) {
        const u = r(),
          top = topDe(rg, u),
          h = top - Math.pow(r(), 0.9) * (top - hmin),
          R = (1 + 1.6 * r()) * (rg.s ? 1 : 0.75),
          x = u * W,
          y = (hmax - h) / my;
        if (h > top - R * 0.3) continue;
        let c = couleur(u + (r() - 0.5) * 0.004, h);
        // chaque cime a sa nuance
        c = mix(c, chaud[(r() * chaud.length) | 0], 0.25 * r());
        const lum = 0.7 + 0.5 * r();
        c = mix([c[0] * lum, c[1] * lum, c[2] * lum], brume, rg.voile);
        ctx.fillStyle = css(mix(c, [28, 20, 20], 0.45), 0.5);
        ctx.beginPath();
        ctx.ellipse(x + (R * 0.3) / mx, y + (R * 0.25) / my, R / mx, (R * 0.8) / my, 0, 0, 6.2832);
        ctx.fill();
        ctx.fillStyle = css(mix(c, [255, 232, 190], 0.15 * r()), 0.8);
        ctx.beginPath();
        ctx.ellipse(x, y, (R * 0.75) / mx, (R * 0.65) / my, r() * 3, 0, 6.2832);
        ctx.fill();
      }
      flou(rc, 0.6);
      // silhouette douce : on efface ce qui dépasse la crête (masque légèrement flouté)
      const m = toile(W, H),
        mc = m.getContext("2d");
      mc.fillStyle = "#fff";
      mc.beginPath();
      mc.moveTo(0, H);
      for (let x = 0; x <= W; x += 2) mc.lineTo(x, (hmax - topDe(rg, x / W)) / my);
      mc.lineTo(W, H);
      mc.closePath();
      mc.fill();
      flou(m, 1);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(m, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      cv.getContext("2d").drawImage(rc, 0, 0);
    });
    const fin = cv,
      fx = fin.getContext("2d");
    // brume : nappes accrochées aux pentes, plus épaisses dans les creux et au pied
    const w2 = W / 4,
      h2 = H / 4,
      b = toile(w2, h2),
      bx = b.getContext("2d"),
      im = bx.createImageData(w2, h2),
      d = im.data;
    for (let x = 0; x < w2; x++) {
      const u = x / w2,
        top = topDe(rangs[1], u);
      for (let y = 0; y < h2; y++) {
        const h = hmax - (y + 0.5) * my * 4,
          n = f.fbm(u * 22 + 7, h * 0.045 + 3, 5),
          rel = h / Math.max(top, 1);
        const w = f.fbm(u * 40 + 3, h * 0.09 + 1, 4);
        let a = lisse(0.46, 0.7, n * 0.75 + w * 0.35) * lisse(1, 0.45, rel) * lisse(0.1, 0.35, rel) * 0.85 + lisse(0.3, 0.0, rel) * 0.5;
        const i = (y * w2 + x) * 4;
        d[i] = brume[0];
        d[i + 1] = brume[1];
        d[i + 2] = brume[2];
        d[i + 3] = sat(a) * 255;
      }
    }
    bx.putImageData(im, 0, 0);
    flou(b, 1.5);
    fx.globalCompositeOperation = "source-atop";
    fx.drawImage(b, 0, 0, W, H);
    fx.globalCompositeOperation = "source-over";
    return { cv: fin, D, hmin, hmax };
  }

  // ---------- 3 : rangée d'arbres et berge ----------
  function arbres(g, D) {
    const W = 2048,
      H = 512,
      hmin = -5,
      hmax = 27,
      r = alea(g + 53),
      f = bruit(g + 59),
      cv = toile(W, H),
      ctx = cv.getContext("2d"),
      mx = (2 * A * D) / W,
      my = (hmax - hmin) / H,
      arc = A * D;
    const X = (m) => (m + arc) / mx,
      Y = (h) => (hmax - h) / my,
      voile = [214, 206, 196];
    const L = [-0.55, 0.83]; // lumière : du haut à gauche
    // --- bois du fond (derrière la rangée) : masse de feuillage plus terne, trouée, haut irrégulier ---
    const hb = (m) => 6.5 + 6 * f.fbm(m * 0.03 + 2, 0.5, 4) + 1.5 * f.fbm(m * 0.2, 1.5, 2);
    {
      const w2 = W / 2,
        h2 = H / 2,
        b = toile(w2, h2),
        bx = b.getContext("2d"),
        im = bx.createImageData(w2, h2),
        d = im.data;
      for (let x = 0; x < w2; x++) {
        const m = (x / w2) * 2 * arc - arc,
          top = hb(m);
        for (let y = 0; y < h2; y++) {
          const h = hmax - (y + 0.5) * my * 2,
            cov = sat((top - h) / (my * 2) + 0.5);
          if (cov <= 0) continue;
          const n = f.fbm(m * 0.08, h * 0.12, 4),
            k = f.fbm(m * 0.02 + 9, h * 0.03, 3);
          let c = k < 0.42 ? hsl(14, 0.6, 0.3) : k < 0.55 ? hsl(28, 0.65, 0.36) : k < 0.66 ? hsl(44, 0.6, 0.4) : hsl(130, 0.25, 0.18);
          c = mix([c[0] * 0.45, c[1] * 0.4, c[2] * 0.4], c, lisse(0.35, 0.7, n));
          // sous-bois sombre en bas
          c = mix(c, [32, 26, 22], lisse(3.5, 0, h) * 0.6);
          c = mix(c, voile, 0.16);
          const i = (y * w2 + x) * 4;
          d[i] = c[0];
          d[i + 1] = c[1];
          d[i + 2] = c[2];
          d[i + 3] = cov * 255;
        }
      }
      bx.putImageData(im, 0, 0);
      ctx.drawImage(b, 0, 0, W, H);
      // petites touches sur la masse
      for (let k = 0; k < 14000; k++) {
        const m = r() * 2 * arc - arc,
          top = hb(m),
          h = r() * top;
        const lit = sat(0.5 + 0.6 * (h / top - 0.5) + (r() - 0.5) * 0.5);
        const base = f.fbm(m * 0.02 + 9, h * 0.03, 3) < 0.55 ? (f.fbm(m * 0.02 + 9, h * 0.03, 3) < 0.42 ? 12 : 28) : 44;
        const c = mix(mix(hsl(base - 10, 0.55, 0.2), hsl(base + 8, 0.75, 0.55), lit), voile, 0.18);
        ctx.fillStyle = css(c, 0.8);
        ctx.beginPath();
        ctx.ellipse(X(m), Y(h), (0.25 + 0.25 * r()) / mx, (0.2 + 0.2 * r()) / my, r() * 3, 0, 6.2832);
        ctx.fill();
      }
    }
    // --- berge : terre sombre, herbes fines, cailloux, transition douce vers l'eau ---
    const hs = (m) => 0.35 + 0.35 * f.fbm(m * 0.08 + 4, 2.5, 3);
    {
      const w2 = W / 2,
        h2 = H / 2,
        b = toile(w2, h2),
        bx = b.getContext("2d"),
        im = bx.createImageData(w2, h2),
        d = im.data;
      for (let x = 0; x < w2; x++) {
        const m = (x / w2) * 2 * arc - arc,
          top = hs(m);
        for (let y = 0; y < h2; y++) {
          const h = hmax - (y + 0.5) * my * 2;
          if (h > top + 0.2) continue;
          const a = sat((top - h) / 0.25),
            n = f.fbm(m * 0.6, h * 2, 3);
          let c = mix([58, 50, 34], [96, 86, 52], n);
          c = mix(c, [38, 32, 26], lisse(0.1, -0.4, h) * 0.8);
          const i = (y * w2 + x) * 4;
          d[i] = c[0];
          d[i + 1] = c[1];
          d[i + 2] = c[2];
          d[i + 3] = a * 255;
        }
      }
      bx.putImageData(im, 0, 0);
      ctx.drawImage(b, 0, 0, W, H);
    }
    // --- arbres : deux rangs (le second plus petit et voilé), espacements et tailles variés ---
    const tronc = (x0, y0, x1, y1, w0, w1, c) => {
      ctx.strokeStyle = c;
      const n = 6;
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 1) / n;
        ctx.lineWidth = Math.max(0.7, w0 + (w1 - w0) * a);
        ctx.beginPath();
        ctx.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a);
        ctx.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b);
        ctx.stroke();
      }
    };
    function erable(m, h0, Ht, v) {
      // teinte de l'arbre : rouge, orange ou jaune (avec du vert parfois au cœur)
      const t = r(),
        coul = t < 0.34 ? { l: hsl(30, 0.92, 0.6), m: hsl(10, 0.82, 0.45), o: hsl(350, 0.6, 0.2) } : t < 0.72 ? { l: hsl(40, 0.95, 0.6), m: hsl(24, 0.9, 0.5), o: hsl(355, 0.58, 0.24) } : { l: hsl(50, 0.9, 0.62), m: hsl(40, 0.85, 0.48), o: hsl(16, 0.55, 0.24) };
      const vert = r() < 0.45 ? hsl(78, 0.45, 0.32) : null;
      const cx = m + (r() - 0.5) * 0.6,
        cy = h0 + Ht * 0.6,
        Rx = Ht * (0.32 + 0.12 * r()),
        Ry = Ht * (0.36 + 0.06 * r());
      // tronc et branches (visibles dans les trouées)
      const bois = css(mix([40, 28, 24], voile, v));
      tronc(X(m), Y(h0 - 0.3), X(cx), Y(h0 + Ht * 0.35), (Ht * 0.03) / mx, (Ht * 0.022) / mx, bois);
      const nb = 4 + ((r() * 3) | 0);
      for (let i = 0; i < nb; i++) {
        const an = -1.2 + (2.4 * (i + r() * 0.7)) / nb,
          l = Ht * (0.28 + 0.15 * r()),
          sx = cx,
          sy = h0 + Ht * (0.3 + 0.08 * r()),
          ex = sx + Math.sin(an) * l * 1.1,
          ey = sy + Math.cos(an) * l * 0.9;
        tronc(X(sx), Y(sy), X(ex), Y(ey), (Ht * 0.014) / mx, 0.8, bois);
        const fx = ex + Math.sin(an + 0.5) * l * 0.4,
          fy = ey + Math.cos(an + 0.5) * l * 0.35;
        tronc(X(ex), Y(ey), X(fx), Y(fy), 1, 0.6, bois);
      }
      // grappes : la couronne est faite de plusieurs paquets de feuilles
      const gr = [];
      const ng = 6 + ((r() * 5) | 0);
      for (let i = 0; i < ng; i++) {
        const a = r() * 6.2832,
          d = Math.sqrt(r()) * 0.7;
        gr.push([cx + Math.cos(a) * Rx * d, cy + Math.sin(a) * Ry * d * 0.85, (0.42 + 0.3 * r()) * Rx]);
      }
      // touches de feuilles : ombre d'abord, puis le côté éclairé par-dessus
      const tou = [];
      const N = Math.round(Ht * Ht * 15);
      for (let k = 0; k < N; k++) {
        const G = gr[(r() * gr.length) | 0],
          a = r() * 6.2832,
          d = Math.sqrt(r());
        const px = G[0] + Math.cos(a) * G[2] * d,
          py = G[1] + Math.sin(a) * G[2] * d * 0.85;
        // trouées : là où le bruit est bas, pas de feuilles (on voit le fond)
        if (f(px * 0.9 + 50, py * 0.9) < 0.22 + 0.25 * d * d) continue;
        const nx = (px - cx) / Rx,
          ny = (py - cy) / Ry,
          ll = sat(0.5 + 0.75 * (nx * L[0] + ny * L[1]) + 0.35 * (Math.cos(a) * L[0] + Math.sin(a) * L[1]) * d + (r() - 0.5) * 0.35);
        tou.push([px, py, ll, d]);
      }
      tou.sort((p, q) => p[2] - q[2]);
      for (const [px, py, ll, d] of tou) {
        let c = ll < 0.5 ? mix(coul.o, coul.m, ll * 2) : mix(coul.m, coul.l, (ll - 0.5) * 2);
        if (vert && d < 0.5 && ll < 0.6) c = mix(c, vert, 0.4);
        // lumière qui traverse les feuilles au bord, côté soleil
        if (d > 0.8 && ll > 0.6) c = mix(c, [255, 222, 120], 0.25);
        c = mix(c, voile, v);
        const s = 0.18 + 0.2 * r();
        ctx.fillStyle = css(c, 0.92);
        ctx.beginPath();
        ctx.ellipse(X(px), Y(py), s / mx, (s * 0.7) / my, r() * 3.14, 0, 6.2832);
        ctx.fill();
      }
    }
    function bouleau(m, h0, Ht, v) {
      const blanc = css(mix([222, 220, 210], voile, v)),
        x0 = X(m),
        top = h0 + Ht * 0.92,
        lean = (r() - 0.5) * 0.06 * Ht;
      tronc(x0, Y(h0 - 0.3), X(m + lean), Y(top), (Ht * 0.017) / mx, (Ht * 0.008) / mx, blanc);
      // marques noires de l'écorce
      ctx.fillStyle = css(mix([30, 28, 26], voile, v));
      for (let y = h0 + 0.4; y < top - 1; y += 0.35 + r() * 0.8) {
        const k = (y - h0) / (top - h0);
        ctx.fillRect(X(m + lean * k) - (Ht * 0.017) / mx / 2, Y(y), ((Ht * 0.017) / mx) * (0.4 + 0.6 * r()), Math.max(1, 0.1 / my));
      }
      // feuillage léger, jaune, en petites touches
      const cx = m + lean * 0.7,
        cy = h0 + Ht * 0.66,
        Rx = Ht * 0.2,
        Ry = Ht * 0.3,
        N = Math.round(Ht * Ht * 4);
      for (let k = 0; k < N; k++) {
        const a = r() * 6.2832,
          d = Math.sqrt(r()),
          px = cx + Math.cos(a) * Rx * d,
          py = cy + Math.sin(a) * Ry * d;
        if (f(px * 1.4 + 90, py * 1.4) < 0.42) continue;
        const ll = sat(0.5 + 0.7 * (((px - cx) / Rx) * L[0] + ((py - cy) / Ry) * L[1]) + (r() - 0.5) * 0.4);
        const c = mix(mix(hsl(32, 0.6, 0.32), hsl(50, 0.92, 0.62), ll), voile, v);
        ctx.fillStyle = css(c, 0.9);
        ctx.beginPath();
        ctx.ellipse(X(px), Y(py), (0.12 + 0.1 * r()) / mx, (0.09 + 0.07 * r()) / my, r() * 3, 0, 6.2832);
        ctx.fill();
      }
    }
    function sapin(m, h0, Ht, v) {
      // conifère sombre : étages qui retombent, bord dentelé, lumière du haut à gauche
      tronc(X(m), Y(h0 - 0.3), X(m), Y(h0 + Ht * 0.3), (Ht * 0.02) / mx, (Ht * 0.015) / mx, css(mix([36, 26, 20], voile, v)));
      const N = Math.round(Ht * Ht * 5);
      for (let k = 0; k < N; k++) {
        const yy = Math.pow(r(), 0.8),
          hh = h0 + Ht * (0.12 + 0.88 * yy),
          w = Ht * 0.22 * (1 - yy) * (0.75 + 0.25 * Math.sin(yy * 40 + m)),
          px = m + (r() * 2 - 1) * w,
          ll = sat(0.45 + 0.6 * (((px - m) / Math.max(w, 0.1)) * L[0]) * 0.5 + 0.25 * yy + (r() - 0.5) * 0.3);
        const c = mix(mix([18, 30, 22], [62, 92, 56], ll), voile, v);
        ctx.fillStyle = css(c, 0.9);
        ctx.beginPath();
        ctx.ellipse(X(px), Y(hh), (0.18 + 0.12 * r()) / mx, (0.1 + 0.06 * r()) / my, (r() - 0.5) * 0.6, 0, 6.2832);
        ctx.fill();
      }
    }
    for (const rang of [
      { v: 0.2, hmin: 7, hmax: 12, pas: [3, 7] },
      { v: 0.04, hmin: 10, hmax: 20, pas: [4.5, 10] },
    ]) {
      let m = -arc + r() * 4;
      while (m < arc) {
        const Ht = rang.hmin + (rang.hmax - rang.hmin) * r(),
          h0 = hs(m) - 0.1,
          t = r();
        if (t < 0.58) erable(m, h0, Ht, rang.v);
        else if (t < 0.84) bouleau(m, h0, Ht * 0.95, rang.v);
        else sapin(m, h0, Ht * 1.05, rang.v);
        m += rang.pas[0] + (rang.pas[1] - rang.pas[0]) * r();
      }
    }
    // --- herbes fines et cailloux au bord, par-dessus les pieds des arbres ---
    for (let k = 0; k < 9000; k++) {
      const m = r() * 2 * arc - arc,
        top = hs(m),
        h = top - r() * 0.5,
        l = 0.15 + 0.5 * r(),
        c = mix(mix([70, 66, 36], [170, 150, 84], r()), voile, 0.06);
      ctx.strokeStyle = css(c, 0.8);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X(m), Y(h));
      ctx.lineTo(X(m + (r() - 0.5) * 0.25), Y(h + l));
      ctx.stroke();
    }
    for (let k = 0; k < 900; k++) {
      const m = r() * 2 * arc - arc,
        h = hs(m) - 0.15 - r() * 0.35,
        s = 0.12 + 0.25 * r(),
        g0 = 110 + 60 * r();
      ctx.fillStyle = css([g0, g0 * 0.97, g0 * 0.92], 0.95);
      ctx.beginPath();
      ctx.ellipse(X(m), Y(h), s / mx, (s * 0.55) / my, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = css([g0 * 1.25, g0 * 1.22, g0 * 1.15], 0.6);
      ctx.beginPath();
      ctx.ellipse(X(m - s * 0.25), Y(h + s * 0.15), (s * 0.45) / mx, (s * 0.22) / my, 0, 0, 6.2832);
      ctx.fill();
    }
    flou(cv, 0.5);
    return { cv, D, hmin, hmax };
  }

  // =====================================================================================================
  // Lieux 7 à 10 : même principe que l'automne, avec une boîte à outils commune.
  // Une couche = une toile posée sur un cylindre (D > 0, m = abscisse le long de l'arc) ou sur un plan z = -D
  // (D < 0 : berge droite d'une rivière ; m = x du monde, texture rangée par azimut vu du départ : autant de pixels
  // par degré partout). X(m), Y(h) en pixels ; kx(m), ky : pixels par mètre ; M(x) : inverse de X.
  // =====================================================================================================
  function geo(W, H, D, hmin, hmax, A2) {
    const plan = D < 0,
      Dd = Math.abs(D),
      ky = H / (hmax - hmin);
    return {
      W, H, D, hmin, hmax, ky,
      arc: plan ? Dd * Math.tan(A2) : A2 * Dd,
      X: plan ? (m) => (Math.atan(m / Dd) / (2 * A2) + 0.5) * W : (m) => (m / (2 * A2 * Dd) + 0.5) * W,
      kx: plan ? (m) => ((W / (2 * A2)) * Dd) / (Dd * Dd + m * m) : () => W / (2 * A2 * Dd),
      M: plan ? (x) => Dd * Math.tan((x / W - 0.5) * 2 * A2) : (x) => (x / W - 0.5) * 2 * A2 * Dd,
      Y: (h) => (hmax - h) * ky,
      Hm: (y) => hmax - y / ky,
    };
  }
  const nouv = (G) => {
    const cv = toile(G.W, G.H);
    return { cv, ctx: cv.getContext("2d"), G };
  };
  const fin_ = (T) => ({ cv: T.cv, D: T.G.D, hmin: T.G.hmin, hmax: T.G.hmax });
  // calcul par pixel sur une grille réduite (r), agrandie ensuite : fonds fondus, sans motif ; f(m, h, cv) → [r, g, b, a?]
  // o.col(m) : valeur calculée une fois par colonne (cv) ; o.haut(cv), o.bas(cv) : hauteurs entre lesquelles calculer
  function pixels(T, r, f, o) {
    const G = T.G,
      w = Math.ceil(G.W / r),
      h = Math.ceil(G.H / r),
      b = toile(w, h),
      bx = b.getContext("2d"),
      im = bx.createImageData(w, h),
      d = im.data;
    o = o || {};
    for (let x = 0; x < w; x++) {
      const m = G.M((x + 0.5) * r),
        cv = o.col ? o.col(m) : null,
        y0 = o.haut ? Math.max(0, Math.floor(G.Y(o.haut(cv)) / r) - 1) : 0,
        y1 = o.bas ? Math.min(h, Math.ceil(G.Y(o.bas(cv)) / r) + 1) : h;
      for (let y = y0; y < y1; y++) {
        const c = f(m, G.Hm((y + 0.5) * r), cv);
        if (!c) continue;
        const i = (y * w + x) * 4;
        d[i] = c[0];
        d[i + 1] = c[1];
        d[i + 2] = c[2];
        d[i + 3] = (c[3] == null ? 1 : c[3]) * 255;
      }
    }
    bx.putImageData(im, 0, 0);
    T.ctx.imageSmoothingEnabled = !0;
    T.ctx.drawImage(b, 0, 0, G.W, G.H);
  }
  // une touche (ellipse) en mètres, à l'abscisse m et à la hauteur h
  function ell(T, m, h, rx, ry, rot, c, a) {
    const G = T.G,
      x = G.X(m);
    if (x < -40 || x > G.W + 40) return;
    const k = G.kx(m),
      ctx = T.ctx;
    ctx.fillStyle = css(c, a == null ? 0.9 : a);
    ctx.beginPath();
    ctx.ellipse(x, G.Y(h), Math.max(0.6, rx * k), Math.max(0.6, ry * G.ky), rot || 0, 0, 6.2832);
    ctx.fill();
  }
  // un trait (branche, tige, tronc) en mètres, épaisseur e0 → e1 (m)
  function trait(T, pts, e0, e1, c, a, emin) {
    const G = T.G,
      ctx = T.ctx,
      mn = emin || 0.6;
    ctx.strokeStyle = css(c, a == null ? 1 : a);
    ctx.lineCap = "round";
    for (let i = 1; i < pts.length; i++) {
      const t = (i - 0.5) / (pts.length - 1),
        m = pts[i][0];
      ctx.lineWidth = Math.max(mn, (e0 + (e1 - e0) * t) * G.kx(m));
      ctx.beginPath();
      ctx.moveTo(G.X(pts[i - 1][0]), G.Y(pts[i - 1][1]));
      ctx.lineTo(G.X(m), G.Y(pts[i][1]));
      ctx.stroke();
    }
  }
  // efface ce qui dépasse la ligne haute top(m) (masque adouci, aucun bord net)
  function decouper(T, top, px) {
    const G = T.G,
      m = toile(G.W, G.H),
      mc = m.getContext("2d");
    mc.fillStyle = "#fff";
    mc.beginPath();
    mc.moveTo(0, G.H);
    for (let x = 0; x <= G.W; x += 2) mc.lineTo(x, G.Y(top(G.M(x))));
    mc.lineTo(G.W, G.H);
    mc.closePath();
    mc.fill();
    flou(m, px || 1);
    T.ctx.globalCompositeOperation = "destination-in";
    T.ctx.drawImage(m, 0, 0);
    T.ctx.globalCompositeOperation = "source-over";
  }
  // pose la toile b par-dessus la toile a
  const poser = (a, b) => a.ctx.drawImage(b.cv, 0, 0);
  // ---------- feuillage calculé par pixel (photographique) dans un tampon à résolution réduite ----------
  // fn(m, h) → [r, g, b, a] ; posé « par-dessus » ce qui est déjà dans le tampon ; le tampon est ensuite agrandi
  function tampon(T, r) {
    const G = T.G,
      w = Math.ceil(G.W / r),
      h = Math.ceil(G.H / r);
    return { G, r, w, h, d: new Float32Array(w * h * 4) };
  }
  function feuillage(B, m0, m1, h0, h1, fn) {
    const G = B.G,
      r = B.r,
      X0 = Math.max(0, Math.floor(G.X(m0) / r)),
      X1 = Math.min(B.w - 1, Math.ceil(G.X(m1) / r)),
      Y0 = Math.max(0, Math.floor(G.Y(h1) / r)),
      Y1 = Math.min(B.h - 1, Math.ceil(G.Y(h0) / r)),
      d = B.d;
    for (let x = X0; x <= X1; x++) {
      const m = G.M((x + 0.5) * r);
      for (let y = Y0; y <= Y1; y++) {
        const c = fn(m, G.Hm((y + 0.5) * r));
        if (!c || !(c[3] > 0)) continue;
        const i = (y * B.w + x) * 4,
          a = c[3] > 1 ? 1 : c[3],
          da = d[i + 3] * (1 - a),
          oa = a + da;
        d[i] = (c[0] * a + d[i] * da) / oa;
        d[i + 1] = (c[1] * a + d[i + 1] * da) / oa;
        d[i + 2] = (c[2] * a + d[i + 2] * da) / oa;
        d[i + 3] = oa;
      }
    }
  }
  function poserTampon(T, B) {
    const cv = toile(B.w, B.h),
      x = cv.getContext("2d"),
      im = x.createImageData(B.w, B.h);
    for (let i = 0; i < B.d.length; i += 4) {
      im.data[i] = B.d[i];
      im.data[i + 1] = B.d[i + 1];
      im.data[i + 2] = B.d[i + 2];
      im.data[i + 3] = B.d[i + 3] * 255;
    }
    x.putImageData(im, 0, 0);
    T.ctx.imageSmoothingEnabled = !0;
    T.ctx.drawImage(cv, 0, 0, T.G.W, T.G.H);
  }
  // palette à trois tons (ombre, moyen, lumière) : s 0..1
  const ton = (pal, s) => (s < 0.5 ? mix(pal.o, pal.m, s * 2) : mix(pal.m, pal.l, (s - 0.5) * 2));
  // volume de feuillage : forme(m, h) > 0 dedans (≈ distance au bord, en part du rayon) ; nx, ny = position dans la
  // couronne (-1..1) pour la lumière d'ensemble ; o.k = échelle des paquets (1/m), o.ani = étirement vertical
  // (saule : rameaux), o.f = feuilles (1/m). Les paquets sont éclairés par la pente du bruit vers la lumière.
  function volume(f, sd, pal, voile, v, o) {
    const k = o.k || 1.3,
      ani = o.ani || 1,
      kf = o.f || 7,
      L0 = LUM[0] * 0.3,
      L1 = LUM[1] * 0.3;
    return (m, h, fo, nx, ny) => {
      if (fo < -0.5) return null;
      const c = f.fbm(m * k + sd, h * k * ani + sd * 0.3, 3),
        bord = fo + (c - 0.5) * 0.9;
      if (bord <= 0) return null;
      const c2 = f.fbm((m + L0 / k) * k + sd, (h + L1 / k) * k * ani + sd * 0.3, 3),
        fe = f(m * kf + sd * 3, h * kf * (ani > 1 ? 0.45 : 1) + 7),
        a = sat(bord * 5) * lisse(0.12, 0.32, fe + bord * 0.8);
      if (a <= 0) return null;
      const s = sat(0.42 + 0.32 * (nx * LUM[0] + ny * LUM[1]) + (c2 - c) * 5 + (c - 0.5) * 0.6 + (fe - 0.5) * 0.22 - 0.25 * lisse(0.25, 0, bord) * 0);
      return [...mix(ton(pal, s), voile, v), a];
    };
  }
  const assombrir = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const LUM = [-0.55, 0.83]; // lumière peinte : du haut à gauche

  // ---------- ciel : nuages vus en perspective (champ de nuages à l'altitude hc), alpha + ombrage dans rgb ----------
  // type : "cumulus" (beau temps, bases plates), "strates" (voile gris étiré), "cirrus" (fins filaments du crépuscule)
  function nuagesP(g, A2, type, seuil) {
    const W = 1024,
      H = 256,
      f = bruit(g + 11),
      cv = toile(W, H),
      ctx = cv.getContext("2d"),
      im = ctx.createImageData(W, H),
      d = im.data;
    const o = { cumulus: { hc: 1500, k: 1 / 1300, s: 0.53, sx: 1, sz: 1 }, strates: { hc: 2200, k: 1 / 2600, s: 0.42, sx: 0.45, sz: 1.6 }, cirrus: { hc: 7000, k: 1 / 5000, s: 0.5, sx: 0.25, sz: 2.2 } }[type];
    if (seuil) o.s = seuil;
    for (let y = 0; y < H; y++) {
      const e = (1 - (y + 0.5) / H) * 0.7;
      if (e < 0.003) continue;
      const R = Math.min(60000, o.hc / Math.tan(e)),
        flouL = Math.min(1, R / 25000);
      for (let x = 0; x < W; x++) {
        const az = ((x + 0.5) / W - 0.5) * 2 * A2,
          px = R * Math.sin(az),
          pz = R * Math.cos(az),
          n = f.fbm(px * o.k * o.sx + 50, pz * o.k * o.sz + 30, 5);
        let a, sh;
        if (type === "cumulus") {
          // au loin, les nuages se serrent près de l'horizon et s'adoucissent
          a = lisse(o.s, o.s + 0.08 + 0.18 * flouL, n + 0.04 * flouL);
          sh = 1 - 0.38 * lisse(o.s + 0.06, o.s + 0.3, n) * (1 - 0.5 * flouL);
        } else if (type === "strates") {
          a = lisse(o.s, o.s + 0.3, n) * 0.8;
          sh = 0.85 - 0.25 * lisse(o.s + 0.15, o.s + 0.45, n);
        } else {
          const fil = f.fbm(px * o.k * 4 + 9, pz * o.k * 0.6, 3);
          a = lisse(o.s, o.s + 0.25, n * 0.7 + fil * 0.35) * 0.55;
          sh = 1;
        }
        a *= lisse(0, 0.035, e);
        const i = (y * W + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = sat(sh) * 255;
        d[i + 3] = sat(a) * 255;
      }
    }
    ctx.putImageData(im, 0, 0);
    flou(cv, type === "cirrus" ? 1.2 : 1.6);
    return { cv, D: 0, hmin: 0, hmax: 0.7 };
  }
  // ligne de crête douce
  const ligne = (f, m, base, amp, k, sd, o) => base + amp * Math.pow(sat(f.fbm(m * k + sd, 0.37 + sd * 0.01, o || 4)), 1.3) * 1.5;

  // ---------- arbres calculés par pixel (dans un tampon) ----------
  // colonne courante : évite de recalculer une ligne de crête pour chaque pixel d'une même colonne
  const parColonne = (fn) => {
    let lm = NaN,
      lv = 0;
    return (m) => (m === lm ? lv : ((lm = m), (lv = fn(m))));
  };
  function troncP(B, m, h0, h1, e0, e1, pen, c) {
    feuillage(B, m - e0 * 2 - Math.abs(pen), m + e0 * 2 + Math.abs(pen), h0, h1, (x, y) => {
      const t = (y - h0) / (h1 - h0),
        dx = x - m - pen * t * t,
        e = e0 + (e1 - e0) * t,
        d = Math.abs(dx) - e;
      // écorce : côté gauche éclairé, sillons
      return d > 0.04 ? null : [...assombrir(c, 0.75 + 0.5 * sat(0.5 - dx / (2 * e))), sat(0.5 - d / 0.04) * lisse(1, 0.85, t)];
    });
  }
  function arbreRondP(B, f, r, m, h0, Ht, pal, voile, v) {
    const cx = m + (r() - 0.5) * Ht * 0.08,
      cy = h0 + Ht * 0.6,
      Rx = Ht * (0.3 + 0.12 * r()),
      Ry = Ht * (0.38 + 0.06 * r()),
      fn = volume(f, r() * 200, pal, voile, v, { k: 1.25, f: 7 });
    troncP(B, m, h0 - 0.3, h0 + Ht * 0.5, Ht * 0.022, Ht * 0.014, cx - m, mix([46, 40, 34], voile, v));
    feuillage(B, cx - Rx * 1.3, cx + Rx * 1.3, cy - Ry * 1.3, cy + Ry * 1.3, (x, y) => {
      const nx = (x - cx) / Rx,
        ny = (y - cy) / Ry;
      return fn(x, y, 1 - Math.sqrt(nx * nx + ny * ny), nx, ny);
    });
  }
  function peuplierP(B, f, r, m, h0, Ht, voile, v) {
    const Wd = Ht * (0.085 + 0.04 * r()),
      pen = (r() - 0.5) * Ht * 0.05,
      bomb = 0.55 + 0.35 * r(),
      fn = volume(f, r() * 200, { o: hsl(118, 0.3, 0.09), m: hsl(98, 0.32, 0.22), l: hsl(80, 0.36, 0.42) }, voile, v, { k: 1.7, ani: 0.55, f: 8 });
    troncP(B, m, h0 - 0.3, h0 + Ht * 0.25, Wd * 0.18, Wd * 0.12, 0, mix([60, 56, 50], voile, v));
    feuillage(B, m - Wd * 1.6 - Math.abs(pen), m + Wd * 1.6 + Math.abs(pen), h0, h0 + Ht * 1.08, (x, y) => {
      const t = (y - h0) / Ht;
      if (t < 0.04) return null;
      const w = Wd * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(t, 1), bomb)), 0.7) + 0.02,
        ax = m + pen * t;
      return fn(x, y, t > 1 ? -1 : 1 - Math.abs(x - ax) / w, (x - ax) / w, (t - 0.6) * 2.2);
    });
  }
  // saule : dôme d'où tombe un rideau de rameaux (bruit étiré à la verticale) ; longueurs variées, beaucoup jusqu'à l'eau
  function sauleP(B, f, r, m, h0, Ht, voile, v) {
    const Wc = Ht * (0.5 + 0.18 * r()),
      sd = r() * 200,
      asy = (r() - 0.5) * 0.3,
      fn = volume(f, sd, { o: hsl(100, 0.28, 0.08), m: hsl(88, 0.24, 0.23), l: hsl(80, 0.27, 0.44) }, voile, v, { k: 2.2, ani: 0.16, f: 9 }),
      top = (x) => {
        const t = (x - m) / Wc;
        return h0 + Ht * Math.pow(Math.max(0, 1 - t * t), 0.5) * (1 + asy * t);
      };
    troncP(B, m, h0 - 0.3, h0 + Ht * 0.45, Ht * 0.022, Ht * 0.012, (r() - 0.5) * 0.8, mix([44, 40, 36], voile, v));
    feuillage(B, m - Wc * 1.05, m + Wc * 1.05, 0, h0 + Ht * 1.2, (x, y) => {
      const t = top(x);
      if (t <= h0 + 0.2) return null;
      const st = f.fbm(x * 1.6 + sd, 0.5, 2),
        bas = Math.max(0.06, h0 - 0.2 + (t - h0) * 0.6 * lisse(0.35, 0.75, st) * (1 - 0.5 * Math.abs(x - m) / Wc)),
        fo = Math.min((t - y) / (Ht * 0.22), (y - bas) / (Ht * 0.12), 1);
      return fn(x, y, fo, (x - m) / Wc, (y - h0 - Ht * 0.55) / (Ht * 0.5));
    });
  }
  // ---------- feuillages communs (lumière du haut à gauche) ----------
  // couronne faite de paquets de feuilles : chaque paquet est éclairé en haut à gauche et sombre dessous (c'est ce qui
  // donne le volume) ; les paquets du fond, plus sombres, d'abord ; trouées par bruit. forme(x, y) → 0..1 (dans la couronne)
  function paquets(T, r, f, cx, cy, Rx, Ry, pal, v, voile, o) {
    o = o || {};
    const tp = o.taille || 1,
      forme = o.forme || ((x, y) => 1 - ((x - cx) / Rx) ** 2 - ((y - cy) / Ry) ** 2),
      nP = Math.round(((Rx * Ry) / (tp * tp)) * 3.2 * (o.dens || 1)),
      P = [];
    for (let k = 0; k < nP * 25 && P.length < nP; k++) {
      const x = cx + (r() * 2 - 1) * Rx,
        y = cy + (r() * 2 - 1) * Ry,
        fo = forme(x, y) + (f(x * 0.5 + 40, y * 0.5) - 0.5) * 0.5;
      if (fo < 0) continue;
      P.push([x, y, r(), fo]);
    }
    P.sort((a, b) => a[2] - b[2]);
    const G = T.G,
      ctx = T.ctx;
    for (const [px, py, z, fo] of P) {
      const R = tp * (0.45 + 0.4 * r()) * (0.75 + 0.25 * sat(fo * 2)),
        g0 = sat(0.5 + 0.55 * (((px - cx) / Rx) * LUM[0] + ((py - cy) / Ry) * LUM[1])) * (0.5 + 0.5 * z),
        X = G.X(px),
        Y = G.Y(py),
        kx = G.kx(px),
        ky = G.ky;
      if (X < -60 || X > G.W + 60) continue;
      // le paquet : contour irrégulier, dégradé de la lumière (haut gauche) vers l'ombre (bas droite)
      const coul = (ll) => mix(ll < 0.55 ? mix(pal.o, pal.m, ll / 0.55) : mix(pal.m, pal.l, (ll - 0.55) / 0.45), voile, v),
        gr = ctx.createRadialGradient(X + LUM[0] * R * 0.4 * kx, Y - LUM[1] * R * 0.4 * ky, R * 0.1 * kx, X, Y, R * 1.15 * kx);
      gr.addColorStop(0, css(coul(sat(g0 * 0.7 + 0.42)), 0.92));
      gr.addColorStop(0.55, css(coul(sat(g0 * 0.7 + 0.12)), 0.92));
      gr.addColorStop(1, css(coul(sat(g0 * 0.5 - 0.1)), 0.85));
      ctx.fillStyle = gr;
      ctx.beginPath();
      const ph = r() * 6.28;
      for (let q = 0; q <= 16; q++) {
        const a = (q / 16) * 6.2832,
          rr = R * (0.72 + 0.4 * f(Math.cos(a + ph) * 1.7 + px * 3, Math.sin(a + ph) * 1.7 + py * 3));
        ctx[q ? "lineTo" : "moveTo"](X + Math.cos(a) * rr * kx, Y + Math.sin(a) * rr * 0.85 * ky);
      }
      ctx.fill();
      // quelques feuilles qui accrochent la lumière ou s'enfoncent dans l'ombre
      for (let q = 0; q < 7; q++) {
        const a = r() * 6.2832,
          d = Math.sqrt(r()) * 0.9,
          loc = Math.cos(a) * d * LUM[0] + Math.sin(a) * d * LUM[1],
          ll = sat(g0 * 0.7 + 0.45 * loc + 0.1 + (r() - 0.5) * 0.25),
          s0 = tp * (0.06 + 0.06 * r());
        ell(T, px + Math.cos(a) * R * d, py + Math.sin(a) * R * d * 0.85, s0 * 1.3, s0, r() * 3.14, coul(ll), 0.8);
      }
    }
  }
  // arbre rond (aulne, frêne, chêne) : tronc et branches visibles dans les trouées, couronne en paquets
  function feuillu(T, r, f, m, h0, Ht, pal, v, voile, dens) {
    const cx = m + (r() - 0.5) * Ht * 0.06,
      cy = h0 + Ht * 0.6,
      Rx = Ht * (0.3 + 0.12 * r()),
      Ry = Ht * (0.38 + 0.06 * r()),
      bois = mix([46, 40, 34], voile, v);
    trait(T, [[m, h0 - 0.3], [cx, h0 + Ht * 0.45]], Ht * 0.035, Ht * 0.02, bois);
    for (let i = 0; i < 4; i++) {
      const an = -1 + (2 * (i + r() * 0.7)) / 4,
        l = Ht * (0.22 + 0.12 * r());
      trait(T, [[cx, h0 + Ht * 0.38], [cx + Math.sin(an) * l, h0 + Ht * 0.38 + Math.cos(an) * l * 0.8]], Ht * 0.014, Ht * 0.006, bois);
    }
    paquets(T, r, f, cx, cy, Rx, Ry, pal, v, voile, { taille: Math.max(0.5, Ht * 0.08), dens });
  }
  // peuplier d'Italie : colonne étroite et irrégulière (chacun sa silhouette), paquets allongés vers le haut
  function peuplier(T, r, m, h0, Ht, v, voile, f) {
    const Wd = Ht * (0.09 + 0.04 * r()),
      pen = (r() - 0.5) * Ht * 0.04,
      bomb = 0.6 + 0.3 * r(),
      pal = { o: hsl(120, 0.3, 0.1), m: hsl(98, 0.33, 0.24), l: hsl(80, 0.38, 0.42) };
    trait(T, [[m, h0 - 0.3], [m, h0 + Ht * 0.25]], Wd * 0.18, Wd * 0.12, mix([60, 56, 50], voile, v));
    const larg = (y) => {
      const t = (y - h0) / Ht;
      return t < 0.06 || t > 1 ? -1 : Wd * Math.pow(Math.sin(Math.PI * Math.pow(t, bomb)), 0.7);
    };
    paquets(T, r, f, m + pen * 0.5, h0 + Ht * 0.55, Wd * 1.2, Ht * 0.5, pal, v, voile, {
      taille: Math.max(0.45, Wd * 0.35),
      forme: (x, y) => {
        const w = larg(y);
        return w <= 0 ? -1 : 1 - Math.abs(x - m - pen * ((y - h0) / Ht)) / w;
      },
    });
  }
  // saule : couronne en dôme d'où pendent des rideaux de rameaux fins jusqu'à l'eau ; vert argenté, plus clair au soleil
  function saule(T, r, f, m, h0, Ht, v, voile) {
    const Wc = Ht * (0.5 + 0.18 * r()),
      pal = { o: hsl(98, 0.28, 0.13), m: hsl(84, 0.27, 0.3), l: hsl(72, 0.32, 0.56) },
      bois = mix([50, 44, 38], voile, v),
      asy = (r() - 0.5) * 0.3,
      top = (x) => {
        const t = (x - m) / Wc;
        return h0 + Ht * Math.pow(Math.max(0, 1 - t * t), 0.5) * (1 + asy * t) * (0.9 + 0.2 * f(x * 0.4 + 3, m));
      };
    const pen = (r() - 0.5) * 0.6;
    trait(T, [[m, h0 - 0.3], [m + pen * 0.6, h0 + Ht * 0.2], [m + pen, h0 + Ht * 0.34]], Ht * 0.06, Ht * 0.035, bois);
    for (let i = 0; i < 5; i++) {
      const an = -1.1 + (2.2 * (i + r() * 0.6)) / 5,
        l = Ht * (0.35 + 0.15 * r());
      trait(T, [[m + pen, h0 + Ht * 0.33], [m + pen + Math.sin(an) * l * 0.5, h0 + Ht * 0.33 + Math.cos(an) * l * 0.55], [m + pen + Math.sin(an) * l, h0 + Ht * 0.33 + Math.cos(an) * l * 0.8]], Ht * 0.024, Ht * 0.007, bois);
    }
    // corps de la couronne : paquets sombres et moyens (les rameaux du fond)
    paquets(T, r, f, m, h0 + Ht * 0.62, Wc * 0.9, Ht * 0.42, { o: hsl(100, 0.28, 0.08), m: hsl(88, 0.26, 0.18), l: hsl(78, 0.28, 0.32) }, v, voile, {
      taille: Math.max(0.5, Ht * 0.07),
      forme: (x, y) => (y > top(x) || y < h0 + Ht * 0.2 ? -1 : 0.3 + 0.7 * (1 - Math.abs(x - m) / Wc)),
    });
    // rameaux qui pendent : fins, serrés, de longueurs variées ; ceux de devant plus clairs ; quelques-uns jusqu'à l'eau
    const N = Math.round(Wc * 22);
    const meches = [];
    for (let k = 0; k < N; k++) meches.push([m + (r() * 2 - 1) * Wc, r()]);
    meches.sort((a, b) => a[1] - b[1]);
    for (const [x0, prof] of meches) {
      const yT = top(x0) - (1 - prof) * Ht * 0.25 - r() * Ht * 0.06,
        lg = (yT - h0) * (0.25 + 0.75 * Math.pow(r(), 0.7)) * (0.6 + 0.4 * prof),
        bas = Math.max(0.08 + r() * 0.3, yT - lg),
        dx = Math.sign(x0 - m || 1) * (0.2 + 0.8 * r()) * Ht * 0.04,
        cl = f(x0 * 0.35 + 5, 3.3),
        lum0 = 0.05 + 0.5 * prof * (0.6 + 0.6 * cl);
      for (let y = yT; y > bas; y -= 0.07 + r() * 0.06) {
        const t = (yT - y) / Math.max(0.5, yT - bas),
          x = x0 + dx * Math.sin(Math.min(1, t * 2.2) * 1.57) + (f(x0 * 2, y * 0.5) - 0.5) * 0.25,
          nx = (x - m) / Wc,
          ll = sat(lum0 + 0.3 * (nx * LUM[0] + ((y - h0) / Ht) * LUM[1] * 0.6) - 0.15 * t + (r() - 0.5) * 0.12);
        if (f(x * 1.6 + 11, y * 1.3) < 0.32) continue;
        const c = ll < 0.5 ? mix(pal.o, pal.m, ll * 2) : mix(pal.m, pal.l, (ll - 0.5) * 2);
        ell(T, x, y, 0.025 + 0.02 * r(), 0.07 + 0.05 * r(), (r() - 0.5) * 0.4, mix(c, voile, v), 0.75);
      }
    }
  }
  // roseaux et grandes herbes au bord de l'eau
  function roseaux(T, r, m, h0, n, Hm, voile, v) {
    for (let k = 0; k < n; k++) {
      const x = m + (r() - 0.5) * n * 0.08,
        H = Hm * (0.4 + 0.6 * r()),
        pe = (r() - 0.5) * H * 0.25,
        c = mix(mix(hsl(80, 0.35, 0.28), hsl(62, 0.4, 0.55), r()), voile, v);
      trait(T, [[x, h0], [x + pe * 0.4, h0 + H * 0.6], [x + pe, h0 + H]], 0.025, 0.01, c, 0.9);
    }
  }

  // ---------- 7 : Rivière lente ----------
  // 1 : collines lointaines (bocage bleuté, champs plus clairs, brume au pied)
  function rivCollines(g, A2) {
    const G = geo(1024, 256, 2600, -40, 300, A2),
      T = nouv(G),
      f = bruit(g + 23),
      brume = [214, 222, 228];
    const top1 = (m) => ligne(f, m * 0.0004, 70, 150, 1, 0.3, 4),
      top2 = (m) => ligne(f, m * 0.0004, 10, 75, 1.6, 4.1, 4);
    pixels(T, 2, (m, h, cv) => {
      const [t1, t2] = cv;
      const near = h < t2 + 2,
        top = near ? t2 : t1,
        cov = sat((top - h) / 4 + 0.5);
      // bois sombres et prés plus clairs, en taches irrégulières (aucune forme géométrique)
      const pr = lisse(0.5, 0.62, f.fbm(m * 0.004 + (near ? 9 : 0), h * 0.02, 4)),
        bois = mix(hsl(130, 0.25, 0.22), hsl(110, 0.25, 0.3), f.fbm(m * 0.02, h * 0.06, 3)),
        pre = mix(hsl(85, 0.35, 0.48), hsl(60, 0.35, 0.58), f.fbm(m * 0.01 + 3, h * 0.03, 3));
      let c = desat(mix(bois, pre, pr * 0.8), 0.45);
      c = mix(c, brume, (near ? 0.38 : 0.6) + 0.25 * lisse(top * 0.5, -20, h));
      return [c[0], c[1], c[2], cov];
    }, { col: (m) => [top1(m), top2(m)], haut: (cv) => Math.max(cv[0], cv[1]) + 3 });
    flou(T.cv, 1);
    return fin_(T);
  }
  // 2 : derrière la berge, la prairie, une haie lointaine, des rideaux de peupliers et quelques arbres ronds
  function rivPrairie(g, A2, D) {
    const G = geo(4096, 512, -D, -2, 34, A2),
      T = nouv(G),
      r = alea(g + 31),
      f = bruit(g + 37),
      voile = [200, 210, 214],
      B = tampon(T, 2);
    const haie = parColonne((m) => 3.5 + 5 * f.fbm(m * 0.02 + 5, 0.5, 4) + 2 * f.fbm(m * 0.12, 2.5, 2));
    // la prairie au pied, puis la haie lointaine (même rendu que les arbres, plus voilée)
    feuillage(B, -G.arc, G.arc, -2, 0.6, (m, h) => [...mix(mix(hsl(78, 0.34, 0.36), hsl(62, 0.32, 0.48), f.fbm(m * 0.05, h, 3)), voile, 0.28), 1]);
    const fnH = volume(f, 3, { o: hsl(125, 0.28, 0.1), m: hsl(105, 0.28, 0.22), l: hsl(85, 0.32, 0.38) }, voile, 0.32, { k: 1.1, f: 6 });
    feuillage(B, -G.arc, G.arc, 0.2, 12, (m, h) => {
      const hh = haie(m);
      return fnH(m, h, (hh - h) / 2, 0, ((h - 0.2) / hh) * 2 - 1);
    });
    let m = -G.arc;
    while (m < G.arc) {
      if (r() < 0.55) {
        const n = 4 + ((r() * 12) | 0),
          H0 = 22 + 8 * r();
        for (let i = 0; i < n && m < G.arc; i++) {
          if (r() > 0.12) peuplierP(B, f, r, m, 0, H0 * (0.8 + 0.3 * r()), voile, 0.24);
          m += 4.5 + 2.5 * r();
        }
      } else arbreRondP(B, f, r, m, 0, 11 + 8 * r(), { o: hsl(128, 0.28, 0.09), m: hsl(105, 0.28, 0.21), l: hsl(85, 0.34, 0.37) }, voile, 0.27);
      m += 10 + 30 * r();
    }
    poserTampon(T, B);
    flou(T.cv, 0.5);
    return fin_(T);
  }
  // 3 : la berge d'en face, à 40 m : tantôt basse et herbeuse (la prairie descend à l'eau), tantôt haute et ravinée
  //     (terre nue, racines) ; saules qui pendent jusqu'à l'eau, aulnes, buissons qui retombent, roseaux en touffes
  function rivBerge(g, A2, D) {
    const G = geo(4096, 1024, -D, -0.6, 20, A2),
      T = nouv(G),
      r = alea(g + 53),
      f = bruit(g + 59),
      voile = [205, 210, 210];
    const hs = (m) => 0.25 + 1.2 * Math.pow(f.fbm(m * 0.028 + 4, 2.5, 4), 1.6) + 0.22 * f.fbm(m * 0.22, 7.5, 3),
      raide = (m) => lisse(0.55, 0.95, hs(m)),
      hb = (m) => hs(m) + 4.5 + 6 * f.fbm(m * 0.03 + 2, 0.5, 4) + 2 * f.fbm(m * 0.2, 1.5, 2);
    // bois du fond, sombre, varié (verts froids et chauds), puis les arbres de la rive ; tout par pixel
    const B = tampon(T, 2),
      HS = parColonne(hs),
      HB = parColonne(hb),
      fnB = volume(f, 11, { o: hsl(130, 0.3, 0.06), m: hsl(110, 0.28, 0.15), l: hsl(88, 0.32, 0.3) }, voile, 0.1, { k: 0.95, f: 6 });
    feuillage(B, -G.arc, G.arc, 0, 18, (m, h) => {
      const s0 = HS(m),
        top = HB(m);
      return h < s0 - 0.2 ? null : fnB(m, h, (top - h) / 2.2, 0, ((h - s0) / (top - s0)) * 2 - 1);
    });
    let m = -G.arc + r() * 6;
    const devant = [];
    while (m < G.arc) {
      const t = r(),
        h0 = hs(m) - 0.25;
      if (t < 0.42) devant.push([m, h0, 8 + 5 * r()]), (m += 9 + 9 * r());
      else if (t < 0.86) arbreRondP(B, f, r, m, h0, 7 + 6 * r(), { o: hsl(125, 0.32, 0.07), m: hsl(102, 0.3, 0.19), l: hsl(84, 0.36, 0.36) }, voile, 0.05), (m += 4 + 7 * r());
      else peuplierP(B, f, r, m, h0, 17 + 6 * r(), voile, 0.08), (m += 3 + 4 * r());
    }
    for (const [m0, h0, Ht] of devant) sauleP(B, f, r, m0, h0, Ht, voile, 0.03);
    poserTampon(T, B);
    // la berge : terre nue là où elle est haute (sous une frange d'herbe), herbe et vase là où elle est basse
    pixels(T, 1, (m, h, cv) => {
      const [top, rd] = cv;
      const cov = sat((top + 0.05 - h) / 0.1);
      if (cov <= 0) return null;
      const n = f.fbm(m * 0.6, h * 1.6, 3),
        frange = lisse(top - 0.25 - 0.15 * f(m * 2, 1.7), top - 0.05, h);
      let terre = mix([70, 56, 40], [116, 96, 66], n);
      terre = mix(terre, [52, 44, 34], lisse(0.6, 0.75, f.fbm(m * 0.9 + 3, h * 4, 2)) * 0.5);
      const herbe = assombrir(mix(hsl(92, 0.36, 0.2), hsl(74, 0.38, 0.36), n), 0.55 + 0.45 * f.fbm(m * 0.05 + 9, 1.3, 3));
      let c = mix(herbe, terre, rd * (1 - frange));
      c = mix(c, [34, 30, 25], lisse(0.22, -0.05, h) * 0.85);
      return [...c, cov];
    }, { col: (m) => [hs(m), raide(m)], haut: (cv) => cv[0] + 0.1, bas: () => -0.6 });
    // racines (seulement sur les berges hautes), herbes qui retombent par-dessus le bord
    for (let k = 0; k < 600; k++) {
      const m0 = (r() * 2 - 1) * G.arc;
      if (raide(m0) < 0.4) continue;
      const top = hs(m0),
        y0 = top - 0.05 - r() * 0.25,
        l = 0.25 + 0.5 * r(),
        dx = (r() - 0.5) * 0.5;
      trait(T, [[m0, y0], [m0 + dx * 0.5, y0 - l * 0.5], [m0 + dx, Math.max(0, y0 - l)]], 0.03, 0.01, mix([54, 44, 34], voile, 0.03), 0.75);
    }
    for (let k = 0; k < 12000; k++) {
      const m0 = (r() * 2 - 1) * G.arc,
        top = hs(m0),
        h = top - r() * 0.1,
        l = (0.12 + 0.35 * r()) * (r() < 0.25 ? -1.4 : 1),
        c = assombrir(mix(mix(hsl(90, 0.38, 0.22), hsl(68, 0.38, 0.46), r()), voile, 0.04), 0.55 + 0.45 * f.fbm(m0 * 0.05 + 9, 1.3, 3));
      trait(T, [[m0, h], [m0 + (r() - 0.5) * 0.25, h + l * 0.6], [m0 + (r() - 0.5) * 0.4, h + l]], 0.016, 0.006, c, 0.85);
    }
    // buissons qui retombent vers l'eau
    for (let k = 0; k < 170; k++) {
      const m0 = (r() * 2 - 1) * G.arc,
        top = hs(m0) + 0.6 * r(),
        w = 0.8 + 2.6 * r();
      for (let q = 0; q < 160 * w; q++) {
        const x = m0 + (r() * 2 - 1) * w,
          e = 1 - Math.abs(x - m0) / w,
          y = top + 0.6 * e - r() * (top + 0.6 * e - 0.05) * (0.4 + 0.6 * e),
          ll = sat(0.25 + 0.5 * ((y - 0.05) / (top + 0.6)) + (r() - 0.5) * 0.4);
        ell(T, x, y, 0.06 + 0.07 * r(), 0.05 + 0.05 * r(), r() * 3, mix(mix(hsl(120, 0.32, 0.1), hsl(85, 0.42, 0.4), ll), voile, 0.04), 0.85);
      }
    }
    // roseaux en touffes, surtout devant les berges basses ; quelques pierres à moitié dans l'eau
    for (let k = 0; k < 120; k++) {
      const m0 = (r() * 2 - 1) * G.arc;
      if (raide(m0) > 0.6 && r() < 0.7) continue;
      roseaux(T, r, m0, -0.05 + r() * 0.15, 8 + ((r() * 18) | 0), 0.9 + 1 * r(), voile, 0.04);
    }
    for (let k = 0; k < 60; k++) {
      const m0 = (r() * 2 - 1) * G.arc,
        s0 = 0.12 + 0.3 * r(),
        y = -0.05 + 0.12 * r(),
        g0 = 90 + 50 * r();
      ell(T, m0, y + s0 * 0.25, s0, s0 * 0.5, (r() - 0.5) * 0.3, [g0, g0 * 0.96, g0 * 0.9], 0.95);
      ell(T, m0 - s0 * 0.25, y + s0 * 0.42, s0 * 0.45, s0 * 0.18, 0, [g0 * 1.25, g0 * 1.22, g0 * 1.15], 0.45);
    }
    flou(T.cv, 0.5);
    return fin_(T);
  }

  // ---------- 8 : Lac volcanique ----------
  const rid = (f, x, y) => 1 - Math.abs(2 * f(x, y) - 1);
  // 1 : le grand volcan au loin (cône concave ; ravines sinueuses qui descendent du sommet, éclairées d'un côté ;
  //     névés et cendre claire dans les couloirs, roux près du cratère), une vieille crête érodée à gauche ; voilé
  function volLoin(g, A2) {
    const D = 4300,
      G = geo(2048, 512, D, -60, 1500, A2),
      T = nouv(G),
      f = bruit(g + 23),
      brume = [190, 196, 208],
      m0 = (0.1 + (f(3.3, 1.1) - 0.5) * 0.2) * D,
      Hv = 1150 + 150 * f(7.1, 2.2),
      R = 3600;
    const volc = (m) => {
      const t = Math.abs(m - m0) / R;
      let h = t < 1 ? Hv * Math.pow(1 - t, 1.65) : 0;
      h = Math.min(h, Hv * 0.93 - 25 * lisse(0.035, 0, t));
      return h + 40 * (f.fbm(m * 0.002 + 5, 0.3, 4) - 0.5) * (1 - t * 0.5) + 12 * rid(f, m * 0.01, 2.5) * (1 - t);
    };
    const crete = (m) => ligne(f, m * 0.00025, 90, 320, 1, 2.7, 5) * lisse(m0 - 600, m0 - 2600, m) + 60 * lisse(m0 + 2500, m0 + 5000, m);
    // ravines : coordonnée angulaire depuis le sommet, déformée (elles serpentent et se ramifient)
    const rav = (m, h) => {
      const a = (m - m0) / Math.max(80, Hv - h + 150);
      return f.fbm(a * 6 + 1.8 * f.fbm(a * 1.5 + 1, h * 0.0016, 3) + 7, h * 0.0011, 4);
    };
    pixels(T, 2, (m, h, cv) => {
      const [hv, hc] = cv,
        top = Math.max(hv, hc),
        cov = sat((top - h) / 8 + 0.5);
      let c;
      if (hv >= hc - 1 && h < hv) {
        const ra = rav(m, h),
          ra2 = rav(m + 25, h),
          creux = 1 - Math.abs(2 * ra - 1),
          pente = sat(0.5 + (ra2 - ra) * 14),
          alt = h / Hv;
        c = mix([74, 66, 62], [128, 114, 100], lisse(0.3, 0.75, f.fbm(m * 0.004, h * 0.004, 4)));
        c = mix(c, [146, 92, 66], lisse(0.72, 0.94, alt) * 0.5);
        // bas des pentes : un peu de végétation rase
        c = mix(c, [92, 98, 70], lisse(0.25, 0.05, alt) * 0.45 * f.fbm(m * 0.01, h * 0.01, 3));
        const ne = lisse(0.5, 0.75, alt + (creux - 0.5) * 0.5 + (f.fbm(m * 0.02, h * 0.006, 3) - 0.5) * 0.3);
        c = mix(c, [232, 234, 240], ne * 0.85);
        c = assombrir(c, 0.62 + 0.55 * pente);
        c = assombrir(c, 0.9 + 0.2 * lisse(300, -700, m - m0));
      } else {
        c = mix([84, 92, 88], [118, 120, 110], f.fbm(m * 0.005, h * 0.006, 4));
        c = assombrir(c, 0.8 + 0.3 * rid(f, m * 0.004, h * 0.003));
      }
      c = desat(c, 0.4);
      c = mix(c, brume, 0.32 + 0.3 * lisse(top * 0.6, -40, h));
      return [...c, cov];
    }, { col: (m) => [volc(m), crete(m)], haut: (cv) => Math.max(cv[0], cv[1]) + 10 });
    flou(T.cv, 0.7);
    // le cratère (azimut, hauteur, distance) : les éruptions du shader partent de là
    const o = fin_(T);
    o.sommet = [m0 / D, volc(m0), D];
    return o;
  }
  // 2 : cônes de scories rouges et coulées anciennes moussues, à 850 m (saturation ~40 %)
  function volCones(g, A2) {
    const D = 850,
      G = geo(2048, 512, D, -10, 240, A2),
      T = nouv(G),
      r = alea(g + 31),
      f = bruit(g + 37),
      brume = [196, 196, 204],
      cones = [];
    for (let i = 0; i < 3; i++) cones.push({ m: ((i - 1) * 0.75 + (r() - 0.5) * 0.4) * D, H: 60 + 70 * r(), R: 220 + 140 * r(), e: 0.8 + 0.4 * r() });
    const plaine = (m) => 10 + 22 * f.fbm(m * 0.004 + 3, 0.7, 4) + 5 * f.fbm(m * 0.03, 2.2, 2) + 3 * rid(f, m * 0.05, 4.4);
    const cone = (m) => {
      let h = 0,
        k = -1;
      cones.forEach((c, i) => {
        const t = Math.abs(m - c.m) / c.R;
        if (t >= 1) return;
        // cône aux flancs concaves, cratère au sommet, bord un peu ébréché
        let y = c.H * Math.pow(1 - t, c.e) * Math.min(1, (1 - t) * 3) - c.H * 0.1 * lisse(0.22, 0, t) + 4 * (f(m * 0.05, i) - 0.5);
        if (y > h) (h = y), (k = i);
      });
      return [h, k];
    };
    pixels(T, 2, (m, h, cv) => {
      const [hc, k] = cv[0],
        hp = cv[1],
        top = Math.max(hc, hp),
        cov = sat((top - h) / 1.5 + 0.5);
      let c;
      if (hc > hp && h < hc) {
        const C = cones[k],
          a = (m - C.m) / Math.max(10, C.H - h + 20),
          ra = f.fbm(a * 5 + 1.2 * f(a * 2 + k, h * 0.02) + k * 3, h * 0.012, 3),
          ra2 = f.fbm((a + 0.05) * 5 + 1.2 * f((a + 0.05) * 2 + k, h * 0.02) + k * 3, h * 0.012, 3);
        c = mix([104, 56, 42], [150, 88, 60], f.fbm(m * 0.03, h * 0.05, 3));
        c = mix(c, [62, 48, 44], lisse(0.6, 0.9, 1 - Math.abs(2 * ra - 1)) * 0.5);
        c = mix(c, [86, 94, 62], lisse(0.35, 0, h / C.H) * 0.5 * lisse(0.4, 0.6, f.fbm(m * 0.02, h * 0.08, 3)));
        c = assombrir(c, (0.65 + 0.5 * sat(0.5 + (ra2 - ra) * 10)) * (0.85 + 0.25 * lisse(C.R * 0.3, -C.R * 0.3, m - C.m)));
      } else {
        const mo = lisse(0.42, 0.62, f.fbm(m * 0.015 + 5, h * 0.06, 4));
        c = mix([50, 48, 46], [98, 108, 74], mo);
        c = assombrir(c, 0.6 + 0.5 * rid(f, m * 0.06, h * 0.12));
      }
      c = desat(c, 0.55);
      c = mix(c, brume, 0.26 + 0.25 * lisse(top * 0.4, -5, h));
      return [...c, cov];
    }, { col: (m) => [cone(m), plaine(m)], haut: (cv) => Math.max(cv[0][0], cv[1]) + 3 });
    flou(T.cv, 0.6);
    return fin_(T);
  }
  // 3 : la rive d'en face : plage de sable noir, champ de lave aux blocs déchiquetés (fissures sombres, faces éclairées
  //     à gauche) couverts de mousse grise et vert-jaune ; croûtes claires et soufrées près des fumerolles
  function volRive(g, A2, D) {
    const G = geo(4096, 512, D, -1, 16, A2),
      T = nouv(G),
      r = alea(g + 53),
      f = bruit(g + 59);
    const plage = (m) => 0.3 + 0.35 * f.fbm(m * 0.03 + 4, 2.5, 3),
      lave = (m) => plage(m) + 1 + 4 * Math.pow(f.fbm(m * 0.012 + 1, 0.5, 5), 1.4) * 1.6 + 1.3 * rid(f, m * 0.3, 1.7) + 0.5 * rid(f, m * 1.1, 3.3) + 2.5 * Math.pow(f.fbm(m * 0.006 + 8, 1.5, 3), 3) * 3;
    const roche = (m, h) => f.fbm(m * 0.5 + 0.6 * f(m * 0.2, h * 0.3), h * 1.1, 4);
    pixels(T, 2, (m, h, cv) => {
      const [hp, hl] = cv;
      if (h < hp - 0.05) return null;
      const cov = sat((hl - h) / 0.12 + 0.5);
      if (cov <= 0) return null;
      const ro = roche(m, h),
        ro2 = roche(m - 0.15, h + 0.12),
        fiss = lisse(0.85, 0.97, 1 - Math.abs(2 * ro - 1)),
        face = sat(0.5 + (ro2 - ro) * 9),
        mo = lisse(0.45, 0.62, f.fbm(m * 0.05 + 7, h * 0.25, 4) + (h - hp) * 0.03) * (1 - fiss),
        cr = lisse(0.8, 0.88, f.fbm(m * 0.02 + 13, h * 0.1, 3));
      let c = mix([30, 28, 28], [70, 64, 58], face);
      c = mix(c, mix([96, 106, 72], [156, 160, 96], f.fbm(m * 0.5 + 2, h * 1.2, 3)), mo * 0.85);
      c = mix(c, mix([200, 196, 180], [210, 190, 104], f.fbm(m * 0.3, h, 2)), cr * 0.6 * (1 - fiss));
      c = assombrir(c, (0.6 + 0.55 * face) * (1 - 0.6 * fiss));
      return [...desat(c, 0.8), cov];
    }, { col: (m) => [plage(m), lave(m)], haut: (cv) => cv[1] + 0.3, bas: (cv) => cv[0] - 0.1 });
    // plage de sable noir, luisante au bord de l'eau
    pixels(T, 1, (m, h, hp) => {
      const cov = sat((hp - h) / 0.06 + 0.5);
      if (cov <= 0) return null;
      const n = f.fbm(m * 0.4, h * 3, 3);
      let c = mix([22, 21, 22], [50, 48, 46], n);
      c = mix(c, [12, 12, 14], lisse(0.15, -0.05, h) * 0.7);
      return [...c, cov];
    }, { col: plage, haut: (hp) => hp + 0.1, bas: () => -1 });
    flou(T.cv, 0.5);
    return fin_(T);
  }

  // ---------- 9 : Lagune ----------
  // cocotier : stipe fin et courbe, bagues, couronne de palmes arquées (folioles fines), noix, palmes sèches pendantes
  function cocotier(T, r, m, h0, Ht, v, voile) {
    const pen = (r() - 0.5) * Ht * 0.45,
      bois = (k) => mix(mix([96, 86, 72], [146, 134, 114], k), voile, v),
      pts = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push([m + pen * t * t, h0 + Ht * t]);
    }
    trait(T, pts, Ht * 0.022, Ht * 0.014, bois(0.4));
    // côté éclairé du stipe
    trait(T, pts.map(([x, y]) => [x - Ht * 0.004, y]), Ht * 0.008, Ht * 0.005, bois(0.95), 0.6);
    const [cx, cy] = pts[10];
    // palmes : arc qui monte puis retombe ; folioles de part et d'autre
    const np = 18 + ((r() * 9) | 0);
    const palmes = [];
    for (let i = 0; i < np; i++) palmes.push(-Math.PI + (2 * Math.PI * (i + r() * 0.6)) / np);
    palmes.sort((a, b) => Math.sin(a) - Math.sin(b)); // celles du fond d'abord
    for (const an of palmes) {
      const L = Ht * (0.3 + 0.12 * r()),
        sx = Math.cos(an),
        mo = Math.sin(an) * 0.5 + 0.5,
        seche = r() < 0.1,
        lum = sat(0.35 + 0.5 * (-sx * LUM[0] * 0.6 + mo * 0.5) + (r() - 0.5) * 0.25),
        coul = seche ? mix([118, 92, 56], [170, 140, 90], lum) : mix(hsl(100, 0.4, 0.2), hsl(78, 0.55, 0.5), lum),
        q = [];
      const mont = 0.15 + 0.35 * mo * r();
      for (let k = 0; k <= 16; k++) {
        const t = k / 16,
          x = cx + sx * L * t * (0.9 + 0.1 * mo),
          y = cy + L * (mont * Math.sin(t * 2.4) - (seche ? 1.1 * t * t : (0.55 + 0.3 * r() * 0) * t * t));
        q.push([x, y]);
      }
      trait(T, q, Ht * 0.008, Ht * 0.003, mix(assombrir(coul, 0.8), voile, v), 0.9, 1.1);
      for (let k = 1; k < 16; k++) {
        const [x, y] = q[k],
          [x2, y2] = q[k + 1],
          dx = x2 - x,
          dy = y2 - y,
          l = Math.hypot(dx, dy) || 1,
          nx = -dy / l,
          ny = dx / l,
          lf = L * 0.2 * Math.sin((k / 16) * 3.1) + L * 0.04;
        for (const sgn of [-1, 1]) {
          const ex = x + nx * lf * sgn * 0.55 + dx * 0.4,
            ey = y + ny * lf * sgn * 0.25 - lf * 0.75;
          trait(T, [[x, y], [ex, ey]], Ht * 0.006, Ht * 0.003, mix(mix(coul, assombrir(coul, 0.7), sgn > 0 ? 0.4 : 0), voile, v), 0.8, 1.1);
        }
      }
    }
    // noix de coco
    for (let i = 0; i < 4 + r() * 5; i++) ell(T, cx + (r() - 0.5) * Ht * 0.05, cy - Ht * 0.02 - r() * Ht * 0.03, Ht * 0.012, Ht * 0.012, 0, mix([84, 72, 40], voile, v), 0.95);
  }
  // 1 : la grande île au loin (aiguille de basalte, crêtes déchiquetées, végétation dense ; très voilée)
  function lagIle(g, A2) {
    const D = 7500,
      G = geo(2048, 512, D, -40, 1000, A2),
      T = nouv(G),
      f = bruit(g + 23),
      brume = [196, 214, 226],
      m0 = (-0.42 + (f(1.7, 4.4) - 0.5) * 0.3) * D,
      W0 = 2600;
    const ile = (m) => {
      const t = (m - m0) / W0;
      if (Math.abs(t) > 1.25) return 0;
      const base = 420 * Math.exp(-t * t * 2.2) * (0.8 + 0.4 * f.fbm(m * 0.0015, 0.2, 4)),
        aig = 780 * Math.exp(-Math.pow((t + 0.12) / 0.09, 2)) * (0.94 + 0.06 * f(m * 0.01, 3)),
        dents = 90 * (1 - Math.abs(2 * f.fbm(m * 0.004 + 9, 1.1, 3) - 1)) * Math.exp(-t * t * 3);
      return Math.max(base + dents, aig) * lisse(1.25, 0.95, Math.abs(t));
    };
    pixels(T, 2, (m, h, top) => {
      if (h < 0) return [...mix([44, 96, 140], brume, 0.35), 1];
      const cov = sat((top - h) / 6 + 0.5);
      if (cov <= 0) return null;
      const fal = lisse(0.55, 0.85, Math.abs(f.fbm(m * 0.004, h * 0.004, 3) - 0.5) * 3 + lisse(500, 800, h));
      let c = mix(hsl(130, 0.4, 0.26), hsl(105, 0.45, 0.36), f.fbm(m * 0.006, h * 0.01, 4));
      c = mix(c, [84, 92, 96], fal * 0.7);
      c = desat(c, 0.35);
      c = mix(c, brume, 0.38 + 0.3 * lisse(300, -20, h));
      return [...c, cov];
    }, { col: ile, haut: (t) => t + 12 });
    flou(T.cv, 0.8);
    return fin_(T);
  }
  // 2 : le récif au loin : la mer bleu sombre derrière, la barre d'écume des vagues, des motus bas et lointains
  function lagRecif(g, A2) {
    const D = 1600,
      G = geo(2048, 256, D, -8, 40, A2),
      T = nouv(G),
      r = alea(g + 31),
      f = bruit(g + 37),
      voile = [206, 222, 230];
    const motu = (m) => {
      const k = f.fbm(m * 0.0016 + 2, 0.4, 3);
      return k > 0.48 ? Math.min(1, (k - 0.48) * 12) * (3 + 3 * f(m * 0.01, 1.1)) : 0;
    };
    pixels(T, 1, (m, h, mt) => {
      if (h > mt + 0.8 && h > 1.6) return null;
      // l'eau : turquoise du lagon tout en bas, la barre d'écume, puis l'océan sombre jusqu'à l'horizon
      if (h <= 0.5 || mt < 0.5) {
        if (h > 1.4) return null;
        const ec = Math.exp(-Math.pow((h - 0.45 - 0.3 * f.fbm(m * 0.02, 1.3, 3)) / 0.35, 2)) * (0.7 + 0.3 * f.fbm(m * 0.05, 3.3, 3));
        let c = h < 0.05 ? [96, 196, 200] : [34, 84, 128];
        c = mix(c, [246, 250, 252], ec * 0.9);
        return [...mix(c, voile, 0.25), sat((1.2 - h) / 0.3)];
      }
      const cov = sat((mt - h) / 0.8 + 0.5);
      const c = h < 1.2 ? [236, 232, 214] : mix(hsl(110, 0.4, 0.24), hsl(90, 0.45, 0.38), f.fbm(m * 0.05, h * 0.2, 3));
      return [...mix(c, voile, 0.35), cov];
    }, { col: motu, haut: (mt) => mt + 1, bas: () => -8 });
    // cocotiers minuscules sur les motus
    for (let m = -G.arc; m < G.arc; m += 3 + 6 * r()) {
      const mt = motu(m);
      if (mt < 4) continue;
      cocotier(T, r, m, mt * 0.6, 14 + 8 * r(), 0.38, voile);
    }
    flou(T.cv, 0.6);
    return fin_(T);
  }
  // 3 : le motu d'en face : plage de sable blanc, buissons, cocotiers penchés ; une passe sans arbres par endroits
  function lagMotu(g, A2, D) {
    const G = geo(4096, 512, D, -1, 26, A2),
      T = nouv(G),
      r = alea(g + 53),
      f = bruit(g + 59),
      voile = [214, 226, 232];
    const terre = (m) => 1 - lisse(0.6, 0.68, f.fbm(m * 0.003 + 6, 0.8, 3)),
      sable = (m) => (0.35 + 0.9 * Math.pow(f.fbm(m * 0.02 + 1, 1.5, 4), 1.3) + 0.15 * f.fbm(m * 0.15, 2.5, 2)) * (0.35 + 0.65 * terre(m)),
      buis = (m) => sable(m) + terre(m) * (1.5 + 7 * Math.pow(f.fbm(m * 0.035 + 3, 2.7, 4), 1.6) * 1.4 + 1.6 * rid(f, m * 0.25, 0.2) + 0.6 * f.fbm(m * 0.9, 0.2, 2));
    // végétation basse : masse vert vif, plus sombre dessous
    pixels(T, 2, (m, h, cv) => {
      const [hs, hb] = cv;
      const cov = sat((hb - h) / 0.3 + 0.5);
      if (cov <= 0 || h < hs - 0.1) return null;
      const n = f.fbm(m * 0.25, h * 0.5, 4),
        t = f.fbm(m * 0.02 + 4, 0.7, 3);
      let c = mix(mix(hsl(140, 0.35, 0.09), hsl(110, 0.3, 0.12), t), mix(hsl(100, 0.38, 0.32), hsl(75, 0.42, 0.42), t), lisse(0.3, 0.75, n) * (0.35 + 0.65 * sat((h - hs) / (hb - hs + 0.1))));
      return [...mix(c, voile, 0.12), cov];
    }, { col: (m) => [sable(m), buis(m)], haut: (cv) => cv[1] + 0.5, bas: (cv) => cv[0] - 0.2 });
    for (let k = 0; k < 22000; k++) {
      const m = (r() * 2 - 1) * G.arc,
        hs = sable(m),
        hb = buis(m);
      if (hb - hs < 0.3) continue;
      const h = hs + r() * (hb - hs),
        ll = sat(0.3 + 0.6 * ((h - hs) / (hb - hs)) + (r() - 0.5) * 0.5);
      ell(T, m, h, 0.2 + 0.3 * r(), 0.15 + 0.2 * r(), r() * 3, mix(mix(hsl(125, 0.45, 0.12), hsl(85, 0.55, 0.48), ll), voile, 0.1), 0.75);
    }
    // cocotiers : par bosquets, souvent penchés vers l'eau
    let m = -G.arc + r() * 5;
    while (m < G.arc) {
      const t = terre(m);
      if (t > 0.3 && r() < 0.9 * t) cocotier(T, r, m, sable(m) + 0.3, 12 + 12 * r(), 0.05, voile);
      m += 2.5 + 6 * r();
    }
    // plage : sable blanc, plus doré en haut, mouillé et plus sombre au bord
    pixels(T, 1, (m, h, hs) => {
      const cov = sat((hs - h) / 0.05 + 0.5);
      if (cov <= 0) return null;
      const n = f.fbm(m * 0.3, h * 4, 3),
        laisse = Math.exp(-Math.pow((h - hs * 0.45 - 0.1 * f(m * 0.4, 3.3)) / 0.05, 2)) * lisse(0.4, 0.6, f.fbm(m * 0.2, 5.5, 2));
      let c = mix([214, 206, 186], [246, 240, 226], n);
      c = mix(c, [176, 168, 148], lisse(0.18, -0.05, h) * 0.7);
      c = mix(c, [150, 130, 100], laisse * 0.5);
      // ombre douce sous la végétation
      c = assombrir(c, 1 - 0.25 * lisse(hs - 0.3, hs, h));
      return [...c, cov];
    }, { col: sable, haut: (hs) => hs + 0.1, bas: () => -1 });
    flou(T.cv, 0.5);
    return fin_(T);
  }

  // ---------- 10 : Lac gelé au crépuscule ----------
  // épicéa enneigé : flèche étroite, branches qui retombent sous le poids de la neige (paquets blancs sur le dessus)
  function epiceaN(T, r, m, h0, Ht, v, voile, neige) {
    const Wd = Ht * (0.13 + 0.04 * r());
    trait(T, [[m, h0 - 0.3], [m, h0 + Ht * 0.2]], Wd * 0.12, Wd * 0.08, mix([40, 34, 30], voile, v));
    const N = Math.round(Ht * Wd * 30),
      tou = [];
    for (let k = 0; k < N; k++) {
      const yy = Math.pow(r(), 0.8),
        w = Wd * Math.pow(1 - yy, 1.05) * (0.8 + 0.25 * Math.sin(yy * 30 + m)),
        px = m + (r() * 2 - 1) * w,
        py = h0 + Ht * (0.05 + 0.95 * yy),
        dessus = r() < neige * (0.55 + 0.4 * (1 - Math.abs(px - m) / Math.max(w, 0.1))),
        ll = sat(0.45 + 0.5 * ((px - m) / Math.max(w, 0.2)) * LUM[0] + 0.2 * yy + (r() - 0.5) * 0.3);
      tou.push([px, py, ll, dessus]);
    }
    tou.sort((p, q) => p[3] - q[3] || p[2] - q[2]);
    for (const [px, py, ll, dessus] of tou) {
      if (dessus) ell(T, px, py + 0.06, 0.16 + 0.14 * r(), 0.08 + 0.06 * r(), (r() - 0.5) * 0.4, mix(mix([196, 206, 224], [250, 252, 255], ll), voile, v), 0.92);
      else ell(T, px, py, 0.16 + 0.12 * r(), 0.09 + 0.06 * r(), (r() - 0.5) * 0.6, mix(mix([12, 22, 20], [44, 62, 52], ll), voile, v), 0.92);
    }
  }
  // épicéa enneigé par pixel : flèche étroite, étages de branches qui retombent, neige posée sur le dessus de chaque étage
  function epiceaP(B, f, r, m, h0, Ht, voile, v, neige) {
    const Wd = Ht * (0.12 + 0.05 * r()),
      nT = 8 + 6 * r(),
      sd = r() * 300,
      pen = (r() - 0.5) * 0.3;
    feuillage(B, m - Wd * 1.4, m + Wd * 1.4, h0 - 0.3, h0 + Ht * 1.03, (x, y) => {
      const t = (y - h0) / Ht;
      if (t < -0.02 || t > 1.02) return null;
      const ph = t * nT + (f(x * 1.5 + sd, y * 0.3) - 0.5) * 0.8,
        fr = ph - Math.floor(ph),
        ax = m + pen * t,
        w = Wd * Math.pow(Math.max(0, 1 - t), 1.05) * (0.5 + 0.5 * Math.pow(1 - fr, 0.7)) * (0.8 + 0.4 * f(x * 2.5 + sd, y * 2.5)) + (t < 0.15 ? 0.06 : 0.02),
        dx = x - ax,
        a = sat((w - Math.abs(dx)) / 0.12 + 0.5);
      if (a <= 0) return null;
      const n = f(x * 6 + sd, y * 6),
        sn = neige * lisse(0.4, 0.78, fr + (n - 0.5) * 0.6 + 0.15 * (1 - Math.abs(dx) / w)),
        lit = sat(0.5 - (dx / w) * 0.45 + (n - 0.5) * 0.3);
      const vert = mix([10, 20, 18], [42, 60, 50], lit * (0.4 + 0.6 * fr)),
        blanc = mix([170, 184, 210], [246, 249, 255], lit);
      return [...mix(mix(vert, blanc, sn), voile, v), a];
    });
  }
  // bouleau nu en hiver : tronc blanc, ramure fine et grise
  function bouleauN(T, r, m, h0, Ht, v, voile) {
    const pen = (r() - 0.5) * Ht * 0.08;
    trait(T, [[m, h0 - 0.2], [m + pen * 0.5, h0 + Ht * 0.5], [m + pen, h0 + Ht]], Ht * 0.02, Ht * 0.006, mix([224, 222, 216], voile, v));
    for (let i = 0; i < 26; i++) {
      const t = 0.3 + 0.7 * r(),
        x = m + pen * t,
        y = h0 + Ht * t,
        an = (r() < 0.5 ? -1 : 1) * (0.4 + 0.7 * r()),
        l = Ht * (0.12 + 0.18 * r()) * (1.1 - t * 0.6);
      trait(T, [[x, y], [x + Math.sin(an) * l * 0.6, y + Math.cos(an) * l * 0.5], [x + Math.sin(an) * l, y + Math.cos(an) * l * 0.75]], Ht * 0.004, 0.01, mix([96, 88, 86], voile, v), 0.55);
    }
  }
  // 1 : montagnes enneigées au loin (crêtes nettes, arêtes rocheuses, voile bleu-violet)
  function givMonts(g, A2) {
    const D = 3800,
      G = geo(2048, 512, D, -40, 950, A2),
      T = nouv(G),
      f = bruit(g + 23),
      brume = [204, 210, 226];
    const top = (m) => {
      const t = m * 0.00035,
        a = 1 - Math.abs(2 * f.fbm(t * 1.3 + 4, 0.3, 5) - 1);
      return 160 + 560 * Math.pow(a, 1.6) + 60 * f.fbm(t * 6, 1.7, 3) + 25 * rid(f, m * 0.004, 3.1);
    };
    // relief : arêtes et couloirs qui descendent en se ramifiant (bruit déformé), éclairés depuis la gauche
    const rel = (m, h) => f.fbm(m * 0.0028 + 0.9 * f.fbm(m * 0.0012, h * 0.002, 3), h * 0.0016, 4);
    pixels(T, 2, (m, h, tp) => {
      const cov = sat((tp - h) / 6 + 0.5);
      if (cov <= 0) return null;
      const r0 = rel(m, h),
        r1 = rel(m + 30, h),
        face = sat(0.5 + (r1 - r0) * 12),
        arete = lisse(0.82, 0.95, 1 - Math.abs(2 * r0 - 1)),
        alt = h / tp;
      let c = mix([150, 160, 186], [244, 246, 252], face);
      // rochers sombres sur les arêtes raides et en bas
      c = mix(c, mix([70, 74, 88], [112, 116, 128], face), sat(arete * 0.8 * lisse(0.15, 0.5, alt) + lisse(0.35, 0.05, alt) * 0.5));
      c = mix(c, brume, 0.38 + 0.25 * lisse(tp * 0.5, -20, h));
      return [...c, cov];
    }, { col: top, haut: (t) => t + 10 });
    flou(T.cv, 0.6);
    return fin_(T);
  }
  // 2 : collines couvertes de taïga enneigée (épicéas sombres serrés, givrés en haut), clairières blanches
  function givTaiga(g, A2) {
    const D = 750,
      G = geo(2048, 512, D, -5, 150, A2),
      T = nouv(G),
      r = alea(g + 31),
      f = bruit(g + 37),
      voile = [196, 204, 222];
    const top = (m) => ligne(f, m * 0.0018, 14, 70, 1, 1.3, 4),
      top2 = (m) => ligne(f, m * 0.0012, 40, 90, 1, 6.3, 4);
    pixels(T, 2, (m, h, cv) => {
      const [t1, t2] = cv,
        tp = Math.max(t1, t2),
        loin = t2 > t1 && h > t1;
      const cov = sat((tp - h) / 1.2 + 0.5);
      if (cov <= 0) return null;
      const n = f.fbm(m * 0.08 + (loin ? 7 : 0), h * 0.12, 4),
        cl = lisse(0.58, 0.68, f.fbm(m * 0.01 + 3, h * 0.03, 3)),
        gv = lisse(0.4, 1, h / tp);
      let c = mix([26, 38, 36], [70, 84, 84], n);
      c = mix(c, [210, 218, 232], sat(cl * 0.85 + gv * 0.45 + lisse(0.62, 0.8, n) * 0.4));
      c = mix(c, voile, loin ? 0.55 : 0.3);
      return [...c, cov];
    }, { col: (m) => [top(m), top2(m)], haut: (cv) => Math.max(cv[0], cv[1]) + 3 });
    // petites flèches d'épicéas sur la crête proche
    for (let k = 0; k < 9000; k++) {
      const m = (r() * 2 - 1) * G.arc,
        tp = top(m),
        h = tp - r() * 5,
        H = 6 + 6 * r();
      if (r() < 0.5) ell(T, m, h + H * 0.35, H * 0.09, H * 0.38, 0, mix([30, 42, 40], voile, 0.3), 0.7);
      else ell(T, m, h + H * 0.4, H * 0.08, H * 0.3, 0, mix([206, 214, 230], voile, 0.25), 0.55);
    }
    flou(T.cv, 0.7);
    return fin_(T);
  }
  // 3 : la rive d'en face : congères, épicéas chargés de neige, quelques bouleaux nus, rochers coiffés de neige
  function givRive(g, A2, D) {
    const G = geo(4096, 512, D, -1, 28, A2),
      T = nouv(G),
      r = alea(g + 53),
      f = bruit(g + 59),
      voile = [200, 208, 226];
    const hs = (m) => 0.6 + 0.6 * f.fbm(m * 0.03 + 4, 2.5, 4),
      hb = (m) => hs(m) + 6 + 5 * f.fbm(m * 0.03 + 2, 0.5, 4) + 2 * f.fbm(m * 0.2, 1.5, 2);
    // forêt du fond : masse sombre et givrée, par pixel
    const B = tampon(T, 1),
      HS = parColonne(hs),
      HB = parColonne(hb),
      fnB = volume(f, 17, { o: [14, 22, 24], m: [44, 58, 60], l: [150, 162, 178] }, voile, 0.22, { k: 1.4, f: 6 });
    feuillage(B, -G.arc, G.arc, 0, 20, (m, h) => {
      const s0 = HS(m),
        top = HB(m);
      if (h < s0 - 0.2) return null;
      const c = fnB(m, h, (top - h) / 1.8, 0, ((h - s0) / (top - s0)) * 2 - 1);
      if (!c) return null;
      // neige accrochée par plaques
      const sn = lisse(0.55, 0.75, f.fbm(m * 0.9, h * 1.6, 3));
      return [...mix(c, [226, 232, 244], sn * 0.7), c[3]];
    });
    let m = -G.arc + r() * 4;
    while (m < G.arc) {
      const t = r();
      if (t < 0.85) epiceaP(B, f, r, m, hs(m) - 0.3, 8 + 12 * r(), voile, 0.04, 0.45 + 0.4 * r());
      else bouleauN(T, r, m, hs(m) - 0.2, 8 + 6 * r(), 0.05, voile);
      m += 1.6 + 4.5 * r();
    }
    poserTampon(T, B);
    // rochers coiffés de neige au bord
    for (let k = 0; k < 160; k++) {
      const m0 = (r() * 2 - 1) * G.arc,
        s = 0.3 + 0.8 * r(),
        b = hs(m0) - 0.2;
      ell(T, m0, b + s * 0.3, s, s * 0.55, 0, [44, 44, 50], 0.95);
      ell(T, m0 - s * 0.1, b + s * 0.62, s * 0.85, s * 0.28, 0, [234, 238, 248], 0.95);
    }
    // congères : neige épaisse et douce, ombrée en bleu dans les creux
    pixels(T, 1, (m, h, s) => {
      const cov = sat((s - h) / 0.06 + 0.5);
      if (cov <= 0) return null;
      const n = f.fbm(m * 0.15, h * 1.5, 3),
        cr = (s - h) / Math.max(s, 0.3);
      let c = mix([244, 247, 252], [192, 204, 228], lisse(0.25, 0.9, cr) * 0.6 + (n - 0.5) * 0.3);
      return [...c, cov];
    }, { col: hs, haut: (s) => s + 0.1, bas: () => -1 });
    flou(T.cv, 0.5);
    return fin_(T);
  }

  const PEINTRES = {
    riviere: (g, L) => ({ A: 1.05, couches: [nuagesP(g, 1.05, "cumulus"), rivCollines(g, 1.05), rivPrairie(g, 1.05, L.rive.d[0] + 50), rivBerge(g, 1.05, L.rive.d[0] + 0.5)] }),
    volcan: (g, L) => ({ A, couches: [nuagesP(g, A, "cumulus"), volLoin(g, A), volCones(g, A), volRive(g, A, L.rive.d[0] + 2)] }),
    lagune: (g, L) => ({ A, couches: [nuagesP(g, A, "cumulus", 0.58), lagIle(g, A), lagRecif(g, A), lagMotu(g, A, L.rive.d[0] + 2)] }),
    givre: (g, L) => ({ A, couches: [nuagesP(g, A, "cirrus"), givMonts(g, A), givTaiga(g, A), givRive(g, A, L.rive.d[0] + 2)] }),
  };

  const CACHE = {};
  function peindre(L, graine) {
    const k = L.id + ":" + graine;
    if (CACHE[k]) return CACHE[k];
    const g = (graine * 7919) >>> 0,
      Dr = L.rive.d[0] + 2;
    const res = PEINTRES[L.decor] ? PEINTRES[L.decor](g, L) : { A, couches: [nuages(g), montagnes(g), collines(g), arbres(g, Dr)] };
    // un seul décor gardé à la fois (mémoire du téléphone)
    for (const x in CACHE) delete CACHE[x];
    CACHE[k] = res;
    return res;
  }
  return { peindre, A };
}
window.RCPeinture = RC_PEINTURE();
