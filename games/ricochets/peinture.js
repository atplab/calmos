/* Ricochets : décors peints (lieux qui ont « peint » dans RC_LIEUX ; d'abord le Lac d'automne).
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
 * Couleurs peintes = lumière de jour ; le shader les éclaire selon l'heure. Interdits respectés : ni cellules ni
 * Voronoï, aucun contour net (bords adoucis), saturations différentes d'un plan à l'autre.
 */
(() => {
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

  const CACHE = {};
  function peindre(L, graine) {
    const k = L.id + ":" + graine;
    if (CACHE[k]) return CACHE[k];
    const g = (graine * 7919) >>> 0,
      Dr = L.rive.d[0] + 2;
    const res = { A, couches: [nuages(g), montagnes(g), collines(g), arbres(g, Dr)] };
    // un seul décor gardé à la fois (mémoire du téléphone)
    for (const x in CACHE) delete CACHE[x];
    CACHE[k] = res;
    return res;
  }
  window.RCPeinture = { peindre, A };
})();
