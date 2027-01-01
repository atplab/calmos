/* Décors peints en unités d'écran : le Lagon, l'Atlantide, Sakura et le Grand récif (choisis sur maquettes le 25 déc. 2026).
   Comme la Grotte abyssale (fonds-grotte.js), chaque plan est peint pour l'écran puis posé à sa profondeur par placeEcran()
   dans scene-3d.js. Deux peintures par plan : une de jour, une de nuit, en fondu quand la nuit tombe.
   Un décor = { peindre(O, N), sable(Z), brume, brumeNuit, haut } : peindre appelle O.plan(z, dessin), du plus loin au plus près ;
   O donne les couleurs, le hasard à graine, les bords de la toile (X0, X1, Y0, Y1) et la ligne du sol (solY). La composition fait
   au plus LARGE unités ; sur une tablette, O.ex = ce qu'il reste à remplir de chaque côté.
   Ce qui bouge (facultatif, immobile en mode calme), déplacé par scene-3d.js sans rien repeindre :
   - un plan : O.plan(z, dessin, { zone: [x0, x1, y0, y1], bouge(x, y) }) ; zone = la seule partie peinte (toile plus petite) ;
     bouge rend [ax, px, ay, py, k] : déplacement ax·sin(k·t + px), ay·sin(k·t + py), un tour de t = D.balance secondes [jour, nuit] ;
   - des petites images (pétales) : D.vie = { n, images(g), teinte, creer(E) }, voir fonds-sakura.js.
   Le fond reste du paysage : rien qui ressemble à une décoration à vendre. */
window.AQECRAN = (() => {
  const { tuileSable } = AQPEINT;
  const TAU = Math.PI * 2,
    H = 783,
    LARGE = 470;
  const RNG = (a) => () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hx = (h) => (Array.isArray(h) ? h : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const mx = (a, b, k) => {
    a = hx(a);
    b = hx(b);
    return a.map((v, i) => v + (b[i] - v) * k);
  };
  const css = (c, al = 1) =>
    `rgba(${hx(c)
      .map((v) => Math.round(Math.max(0, Math.min(255, v))))
      .join(",")},${al})`;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  /* bruit doux 1D, périodique */
  const bruit = (s, n) => {
    const r = RNG(s),
      v = Array.from({ length: n }, () => r() * 2 - 1);
    return (t) => {
      t = (((t % 1) + 1) % 1) * n;
      const i = Math.floor(t),
        f = t - i,
        k = f * f * (3 - 2 * f);
      return v[i % n] * (1 - k) + v[(i + 1) % n] * k;
    };
  };
  const halo = (g, x, y, R, c, a, sy = 1) => {
    g.save();
    g.translate(x, y);
    g.scale(1, sy);
    const d = g.createRadialGradient(0, 0, 0, 0, 0, R);
    [
      [0, 1],
      [0.15, 0.76],
      [0.3, 0.5],
      [0.5, 0.22],
      [0.75, 0.06],
      [1, 0],
    ].forEach(([p, k]) => d.addColorStop(p, css(c, a * k)));
    g.fillStyle = d;
    g.fillRect(-R, -R, 2 * R, 2 * R);
    g.restore();
  };
  /* point vivant : halo + coeur clair */
  const point = (g, x, y, s, c, a = 1) => {
    halo(g, x, y, s * 6, c, 0.42 * a);
    g.fillStyle = css(mx(c, "#ffffff", 0.6), 0.95 * a);
    g.beginPath();
    g.arc(x, y, s, 0, TAU);
    g.fill();
  };
  const lisse = (pts, ferme = 1) => {
    const p = new Path2D(),
      L = pts.length,
      m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let s = ferme ? m(pts[L - 1], pts[0]) : pts[0];
    p.moveTo(...s);
    for (let i = 0; i < L - (ferme ? 0 : 1); i++) {
      const q = m(pts[i], pts[(i + 1) % L]);
      p.quadraticCurveTo(...pts[i], ...q);
    }
    ferme && p.closePath();
    return p;
  };
  /* forme ronde irrégulière */
  const galet = (r, x, y, rx, ry, rot = 0, irr = 0.16, n = 9) => {
    const a0 = r() * TAU,
      P = [];
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * TAU) / n,
        k = 1 + (r() - 0.5) * 2 * irr,
        X = Math.cos(a) * rx * k,
        Y = Math.sin(a) * ry * k;
      P.push([x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)]);
    }
    return lisse(P);
  };

  /* l'écran en unités : hauteur H, largeur LG, dont W pour la composition et ex de chaque côté */
  const cadre = (asp) => {
    const LG = H * asp,
      W = Math.min(LG, LARGE);
    return { H, LG, W, ex: (LG - W) / 2 };
  };
  /* contexte d'un décor : asp = largeur / hauteur de l'écran ; sol(z) = ligne du sol (0 en haut, 1 en bas) ; marge = part découverte
     en se déplaçant ; [dx, dy] = au moins ceci (v2279 : tous les plans glissent ensemble). Rend la liste des plans, sans rien peindre. */
  function contexte(asp, sol, marge, [dx, dy] = [0, 0]) {
    const { LG, W, ex } = cadre(asp),
      plans = [];
    const O = { W, H, u: 1, ex, TAU, RNG, hx, mx, css, cl, bruit, halo, point, lisse, galet, X0: 0, X1: 0, Y0: 0, Y1: 0, solY: (z) => sol(z) * H };
    const bords = (z, i) => {
      const k = 18.5 / (10 - z),
        m = Math.max((0.19 * k + 0.06) * marge, dx) * LG + ex;
      return { X0: -m, X1: W + m, Y0: -Math.max((0.42 * k + 0.07) * marge, dy) * H, Y1: Math.min(1.02, i ? sol(z) + 0.03 : Math.max(sol(z) + 0.06, sol(-20) + 0.02)) * H };
    };
    O.plan = (z, dessin, { zone: q, bouge } = {}) => {
      const b = bords(z, plans.length);
      if (q) Object.assign(b, { X0: Math.max(b.X0, q[0]), X1: Math.min(b.X1, q[1]), Y0: Math.max(b.Y0, q[2]), Y1: Math.min(b.Y1, q[3]) });
      plans.push({ z, dessin, bouge, ...b });
    };
    O.LG = LG;
    /* bords du plan le plus large : pour ce qui se calcule avant de peindre */
    Object.assign(O, bords(-9.7, 0));
    return { O, plans };
  }
  /* prépare un décor : plans avec leurs bords en fractions d'écran et peint(nuit) → toile. dos(x, z) = bord du sable devant ce plan, à l'écran */
  function preparer(D, asp, sol, net, marge, dos, bord) {
    const jeux = [0, 1].map((N) => {
      const c = contexte(asp, sol, marge, bord);
      D.peindre(c.O, N);
      return c;
    });
    return jeux[0].plans.map((P, i) => {
      const { ex, LG } = jeux[0].O;
      return {
        z: P.z,
        i,
        x0: (P.X0 + ex) / LG,
        x1: (P.X1 + ex) / LG,
        y0: P.Y0 / H,
        y1: P.Y1 / H,
        /* mouvement d'un point de la toile, en fractions d'écran */
        bouge:
          P.bouge &&
          ((x, y) => {
            const [ax, px, ay, py, k] = P.bouge(x * LG - ex, y * H);
            return [ax / LG, px, ay / H, py, k];
          }),
        peint(N) {
          const { O, plans } = jeux[N ? 1 : 0],
            Q = plans[i],
            c = document.createElement("canvas"),
            g = c.getContext("2d");
          Object.assign(O, { X0: Q.X0, X1: Q.X1, Y0: Q.Y0, Y1: Q.Y1 });
          c.width = Math.round((Q.X1 - Q.X0) * net);
          c.height = Math.round((Q.Y1 - Q.Y0) * net);
          g.setTransform(c.width / (Q.X1 - Q.X0), 0, 0, c.height / (Q.Y1 - Q.Y0), 0, 0);
          g.translate(-Q.X0, -Q.Y0);
          g.lineCap = g.lineJoin = "round";
          g.save();
          Q.dessin(g);
          g.restore();
          if (i) pied(g, O, Q, i, sol(Q.z) * H, dos);
          return c;
        },
      };
    });
  }
  /* pied du décor fondu dans le sable : la scène ne teste pas la profondeur (le raccord ferait un escalier de pixels) */
  function pied(g, O, Q, i, y0, dos) {
    const h = 3 + i;
    g.globalCompositeOperation = "destination-out";
    for (let x = O.X0; x < O.X1; x += 4) {
      const y = dos ? dos((x + O.ex) / O.LG, Q.z) * H + 2 : y0,
        d = g.createLinearGradient(0, y + h * 0.4, 0, y + h * 2);
      d.addColorStop(0, "rgba(0,0,0,0)");
      d.addColorStop(1, "#000");
      g.fillStyle = d;
      g.fillRect(x, y, 4.3, H);
    }
    g.globalCompositeOperation = "source-over";
  }

  /* ---------- outils de peinture ---------- */
  const outils = (O) => {
    const { W } = O,
      u = 1;
    const lin = (g, x0, y0, x1, y1, L) => {
      const q = g.createLinearGradient(x0, y0, x1, y1);
      L.forEach(([p, c, a]) => q.addColorStop(p, css(c, a == null ? 1 : a)));
      return q;
    };
    /* eau : dégradé vertical, y en fraction de l'écran */
    const eau = (g, L) => {
      const a = L[0][0],
        b = L[L.length - 1][0];
      g.fillStyle = lin(
        g,
        0,
        a * H,
        0,
        b * H,
        L.map(([p, c]) => [(p - a) / (b - a), c]),
      );
      g.fillRect(O.X0, O.Y0, O.X1 - O.X0, O.Y1 - O.Y0);
    };
    /* vaguelettes : lentilles de lumière aplaties, de plus en plus serrées vers la ligne yb */
    const rides = (g, s, yb, haut, c, a, o = {}) => {
      const r = RNG(s);
      for (let k = 0; k < (o.n || 15); k++) {
        const t = Math.pow((k + 0.5) / (o.n || 15), 1.7),
          y = yb - haut * t,
          w = (10 + 78 * t) * u,
          e = (0.7 + 5.4 * t) * u;
        for (let x = O.X0 - r() * w; x < O.X1; x += w * (0.75 + r() * 1.1)) {
          const L = w * (0.45 + r() * 0.6),
            Y = y + (r() - 0.5) * e * 1.6;
          g.strokeStyle = css(c, a * (0.35 + r() * 0.65) * (1 - 0.35 * t));
          g.lineWidth = Math.max(0.6, e * (0.16 + r() * 0.2));
          g.beginPath();
          g.moveTo(x, Y);
          g.quadraticCurveTo(x + L * 0.25, Y - e * 0.9, x + L * 0.5, Y);
          g.quadraticCurveTo(x + L * 0.75, Y + e * 0.9, x + L, Y);
          g.stroke();
        }
      }
    };
    /* masse au profil f(x) (écran), du bord haut éclairé au bas sombre */
    const masse = (g, f, c, c2, o = {}) => {
      const x0 = o.x0 == null ? O.X0 : o.x0,
        x1 = o.x1 == null ? O.X1 : o.x1,
        P = [];
      for (let x = x0; x <= x1 + 1; x += 3) P.push([x, f(x)]);
      const y0 = Math.min(...P.map((p) => p[1])),
        yb = o.yb == null ? H : o.yb;
      const p = new Path2D();
      p.moveTo(x0, yb);
      P.forEach((q) => p.lineTo(...q));
      p.lineTo(x1, yb);
      p.closePath();
      g.fillStyle = lin(g, 0, y0, 0, o.h ? y0 + o.h * H : yb, [
        [0, c],
        [1, c2],
      ]);
      g.fill(p);
      if (o.r) {
        g.save();
        g.clip(p);
        const s = new Path2D();
        P.forEach((q, i) => (i ? s.lineTo(...q) : s.moveTo(...q)));
        [
          [16, 0.2],
          [6, 0.28],
          [1.6, 0.7],
        ].forEach(([w, a]) => {
          g.strokeStyle = css(o.r, a * (o.kr || 1));
          g.lineWidth = w * u;
          g.stroke(s);
        });
        g.restore();
      }
      return p;
    };
    /* galet ombré : lumière en haut à gauche */
    const pierre = (g, r, x, y, rx, ry, c, o = {}) => {
      const f = galet(r, x, y, rx, ry, (r() - 0.5) * (o.rot == null ? 0.2 : o.rot), o.irr || 0.1, 9),
        om = o.om || "#17434a",
        cr = o.cl || "#ffffff";
      g.fillStyle = lin(g, x - rx * 0.3, y - ry, x + rx * 0.35, y + ry, [
        [0, mx(c, cr, 0.3)],
        [0.38, c],
        [1, mx(c, om, 0.5)],
      ]);
      g.fill(f);
      if (o.mousse) {
        g.save();
        g.clip(f);
        const m = galet(r, x - rx * 0.12, y - ry * 0.78, rx * 0.86, ry * 0.56, 0, 0.22, 11);
        g.fillStyle = lin(g, x, y - ry, x, y - ry * 0.2, [
          [0, mx(o.mousse, cr, 0.22)],
          [1, o.mousse],
        ]);
        g.fill(m);
        g.restore();
      }
      return f;
    };
    /* lame d'herbe */
    const lame = (g, x, y, h, w, pli, c, c2) => {
      g.fillStyle = lin(g, 0, y, 0, y - h, [
        [0, c2],
        [1, c],
      ]);
      g.beginPath();
      g.moveTo(x - w / 2, y);
      g.quadraticCurveTo(x - w * 0.6 + pli * 0.25, y - h * 0.6, x + pli, y - h);
      g.quadraticCurveTo(x + w * 0.7 + pli * 0.3, y - h * 0.55, x + w / 2, y);
      g.fill();
    };
    const touffe = (g, r, x, y, h, n, c, c2, et = 0.5) => {
      for (let i = 0; i < n; i++) {
        const k = (i + 0.5) / n - 0.5,
          hh = h * (0.55 + r() * 0.5) * (1 - Math.abs(k) * 0.5);
        lame(
          g,
          x + k * h * et,
          y + r() * 2 * u,
          hh,
          (2 + r() * 1.8) * u * Math.max(0.6, h / (44 * u)),
          (k * 0.6 + (r() - 0.5) * 0.35) * hh,
          mx(c, "#ffffff", r() * 0.16),
          c2,
        );
      }
    };
    /* banc de petits poissons en silhouette */
    const banc = (g, s, x, y, n, L, c, a, dir = 1, k = 1, et = 0.42) => {
      const r = RNG(s);
      for (let i = 0; i < n; i++) {
        const t = r() * TAU,
          d = Math.sqrt(r()),
          X = x + Math.cos(t) * d * L,
          Y = y + Math.sin(t) * d * L * et,
          z = (3.1 + r() * 2.2) * k * u;
        g.save();
        g.translate(X, Y);
        g.scale(dir, 1);
        g.rotate((r() - 0.5) * 0.3);
        g.fillStyle = css(Array.isArray(c[0]) || typeof c === "string" ? c : c[i % c.length], a * (0.65 + r() * 0.35));
        g.beginPath();
        g.moveTo(z, 0);
        g.quadraticCurveTo(0, -z * 0.62, -z * 0.8, 0);
        g.quadraticCurveTo(0, z * 0.62, z, 0);
        g.moveTo(-z * 0.6, 0);
        g.lineTo(-z * 1.35, -z * 0.45);
        g.lineTo(-z * 1.2, 0);
        g.lineTo(-z * 1.35, z * 0.45);
        g.fill();
        g.restore();
      }
    };
    /* lune ou soleil vu à travers l'eau */
    const astre = (g, x, y, R, c, a = 1) => {
      halo(g, x, y, R * 5.5, c, 0.34 * a);
      halo(g, x, y, R * 2.1, c, 0.5 * a);
      const q = g.createRadialGradient(x, y, 0, x, y, R);
      q.addColorStop(0, css(mx(c, "#ffffff", 0.75), 0.95 * a));
      q.addColorStop(0.72, css(mx(c, "#ffffff", 0.5), 0.88 * a));
      q.addColorStop(1, css(c, 0));
      g.fillStyle = q;
      g.beginPath();
      g.arc(x, y, R, 0, TAU);
      g.fill();
    };
    const bruit2 = (s) => {
      const r = RNG(s),
        T = new Float32Array(65536);
      for (let i = 0; i < 65536; i++) T[i] = r() * 2 - 1;
      return (x, y) => {
        const i = Math.floor(x),
          j = Math.floor(y),
          a = x - i,
          b = y - j,
          p = a * a * (3 - 2 * a),
          q = b * b * (3 - 2 * b),
          k = (m, n) => T[((n & 255) << 8) | (m & 255)],
          t = k(i, j) * (1 - p) + k(i + 1, j) * p,
          v = k(i, j + 1) * (1 - p) + k(i + 1, j + 1) * p;
        return t * (1 - q) + v * q;
      };
    };
    /* vrai relief de sable : rides qui se rejoignent et s'effacent, creux doux, grain, puis l'eau qui prend le dessus avec la profondeur.
     f(x) = crête ; ref(x) = ligne que suivent les rides (différente de la crête, sinon on voit des courbes de niveau) */
    const relief = (g, o) => {
      const k = o.k || 1.7,
        x0 = o.x0,
        x1 = o.x1,
        y0 = o.y0,
        y1 = o.y1,
        w = Math.ceil((x1 - x0) * k),
        h = Math.ceil((y1 - y0) * k),
        A = new Float32Array(w * h),
        B = new Float32Array(w * h),
        n1 = bruit2(o.s),
        n2 = bruit2(o.s + 7),
        n3 = bruit2(o.s + 13),
        r = RNG(o.s),
        F = new Float32Array(w),
        R = new Float32Array(w);
      for (let i = 0; i < w; i++) {
        const x = x0 + i / k;
        F[i] = o.f(x);
        R[i] = o.ref(x);
      }
      const a = o.a || 0.05,
        l0 = o.l0 || 2.6;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const y = y0 + j / k,
            d = y - F[i];
          if (d < -2) continue;
          const x = x0 + i / k,
            dr = Math.max(0, y - R[i]) / u,
            V = Math.log(1 + (a * dr) / l0) / a,
            pr = 1 + dr / 150,
            U = (x - 0.75 * W) / u / pr;
          const kw = o.wa == null ? 1 : o.wa,
            wa = kw * (1.5 * n1(U / 46, V / 9) + 0.75 * n1(U / 19 + 40, V / 4.6)) + 0.22 * n2(U / 7, V / 2),
            ph = V + wa,
            q = ph - Math.floor(ph),
            cr = q < 0.68 ? 0.5 - 0.5 * Math.cos((q / 0.68) * Math.PI) : 0.5 + 0.5 * Math.cos(((q - 0.68) / 0.32) * Math.PI);
          const pat = cl((o.pb == null ? 0.62 : o.pb) + 0.95 * n2(U / 62 + 9, V / 11) + 0.3 * n3(U / 20, V / 5)),
            lam = (l0 + a * dr) * u;
          A[j * w + i] =
            (cr - 0.5) * lam * 0.3 * pat * (o.rides == null ? 1 : o.rides) +
            (n3(U / 40 + 3, V / 13) * 1.5 + n3(U / 95, V / 26) * 2.6) * lam * 0.62 * (o.rides == null ? 1 : Math.max(0.5, o.rides)) +
            (o.pli ? (n1(x / (88 * u) + 5, (y + 0.35 * (x - 0.75 * W)) / (44 * u)) + 0.42 * n2(x / (37 * u), (y + 0.3 * (x - 0.75 * W)) / (19 * u))) * o.pli * u : 0);
          B[j * w + i] = d;
        }
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const q = c.getContext("2d"),
        im = q.createImageData(w, h),
        D = im.data,
        C1 = hx(o.c1),
        C2 = hx(o.c2),
        C3 = hx(o.c3),
        E0 = hx(o.e0),
        E1 = hx(o.e1);
      for (let j = 1; j < h - 1; j++)
        for (let i = 1; i < w - 1; i++) {
          const p = j * w + i,
            d = B[p];
          if (d <= -1 || !(F[i] < y0 + j / k + 2)) continue;
          const y = y0 + j / k,
            x = x0 + i / k,
            gx = (A[p + 1] - A[p - 1]) * k * 0.5,
            gy = (A[p + w] - A[p - w]) * k * 0.5,
            t = cl((y - o.ys) / (o.yb - o.ys));
          let L = 0.56 + gy * 0.8 + gx * 0.42 * (o.lx || 1);
          L += (r() - 0.5) * (o.gr || 0.075);
          if (o.gr) {
            const z = r();
            if (z > 0.9965) L += 0.3;
            else if (z < 0.003) L -= 0.26;
            if (o.bo) L -= o.bo * Math.exp(-d / (o.bl * u));
          }
          L = cl(L, 0.02, 1.05);
          const ca = o.caus ? Math.pow(1 - Math.abs(n1(x / (17 * u) + 0.8 * n2(x / (30 * u), y / (16 * u)), y / (8.5 * u) + 20)), 9) * o.caus * (1 - t) * (1 - t) : 0;
          const e = (o.f0 || 1.5) + (o.f1 || 10) * t,
            al = cl((d + 1) / (e * u)),
            ho = cl(o.m0 + (o.m1 - o.m0) * Math.pow(t, 0.8) + 0.12 * (1 - al));
          for (let z = 0; z < 3; z++) {
            let v = L < 0.5 ? C3[z] + (C2[z] - C3[z]) * L * 2 : C2[z] + (C1[z] - C2[z]) * (L - 0.5) * 2;
            v += (255 - v) * ca;
            const E = E0[z] + (E1[z] - E0[z]) * t;
            D[p * 4 + z] = v + (E - v) * ho;
          }
          D[p * 4 + 3] = 255 * al * al * (3 - 2 * al);
        }
      q.putImageData(im, 0, 0);
      g.drawImage(c, x0, y0, w / k, h / k);
    };
    const sable = (o) => tuileSable(o);
    return { bruit2, relief, lin, eau, rides, masse, pierre, lame, touffe, banc, astre, sable };
  };

  /* ---------- registre ---------- */
  const DECORS = {};
  /* D.sable : réglages de la tuile du sol (tuileSable), D.sur(g, n) : ce qu'on peint par-dessus ;
     D.sol : couleur donnée au sable, le jour et la nuit ; D.haut : hauteur à l'écran que les poissons ne dépassent pas */
  function decor(id, D) {
    DECORS[id] = D;
    let T = null;
    D.tuile = () => {
      if (!T) {
        T = tuileSable(D.sable);
        T = T.image || T;
        D.sur && D.sur(T.getContext("2d"), T.width);
      }
      return T;
    };
    AQFOND[id] = () => ({ plans: [], ecran: D, tuile: D.tuile(), brouillard: [15, 44] });
    AQFOND[id].beau = 1; /* pas de retouche (fonds-beaute.js) : les couleurs sont déjà les bonnes */
  }

  /* ---------- le même décor en 2D, sans la scène : boutique, adoption, profil, chemin des paliers ---------- */
  function vignette(id, g, W0, H0) {
    /* couchée : le milieu de l'écran, recadré ; debout : tout l'écran */
    const D = DECORS[id],
      haut = H0 > W0,
      asp = haut ? Math.max(0.49, W0 / H0) : 0.72,
      LG = H * asp,
      e = Math.max(W0 / LG, H0 / (haut ? H : 400)),
      x0 = (W0 - LG * e) / 2,
      y0 = haut ? 0 : -(D.cadre || 0.17) * H * e;
    /* même caméra que la scène au repos : (0, 2,2, 10) visant (0, -0,4, 0), sol à 30 % du bas */
    const th = Math.atan2(2.6, 10),
      sn = Math.sin(th),
      cs = Math.cos(th),
      tf = Math.tan(Math.PI / 8),
      n = -0.4 * tf,
      sy = 2.2 + (-18.5 * (sn - n * cs)) / (cs + n * sn),
      sol = (z) => {
        const dy = sy - 2.2,
          dz = z - 10;
        return (1 - (dy * cs - dz * sn) / ((-dy * sn - dz * cs) * tf)) / 2;
      };
    const P = preparer(D, asp, sol, Math.max(0.5, Math.min(2, e)), 0.12, (x, z) => sol(z) + 0.004 * Math.sin(x * 11 + z) + 0.002 * Math.sin(x * 27));
    const pose = (p) => g.drawImage(p.peint(0), x0 + p.x0 * LG * e, y0 + p.y0 * H * e, (p.x1 - p.x0) * LG * e, (p.y1 - p.y0) * H * e);
    pose(P[0]);
    /* sol en perspective : la tuile par bandes, de plus en plus serrées vers le fond */
    const ys = y0 + sol(-21) * H * e,
      T = D.tuile(),
      c = document.createElement("canvas");
    c.width = c.height = 512;
    const q = c.getContext("2d");
    q.drawImage(T, 0, 0, 512, 512);
    q.globalCompositeOperation = "multiply";
    q.fillStyle = css(mx(D.sol[0], "#ffffff", 0.75)); /* les lumières de la scène éclaircissent le sable */
    q.fillRect(0, 0, 512, 512);
    g.fillStyle = D.brume;
    g.fillRect(0, ys, W0, H0 - ys);
    for (let y = Math.floor(ys); y < H0; y++) {
      const t = (y - ys) / (H * e * 0.5) + 0.02,
        u = (0.22 + 1.5 * t) * e,
        v = (((60 / t) % 512) + 512) % 512,
        w = 512 * u;
      for (let x = W0 / 2 - w * Math.ceil(W0 / 2 / w); x < W0; x += w) g.drawImage(c, 0, Math.min(510, v), 512, 1, x, y, w + 0.5, 1.2);
    }
    const b = g.createLinearGradient(0, ys, 0, ys + 0.2 * H * e);
    b.addColorStop(0, css(D.brume, 0.7));
    b.addColorStop(1, css(D.brume, 0));
    g.fillStyle = b;
    g.fillRect(0, ys, W0, H0 - ys);
    P.slice(1).forEach(pose);
  }
  return { RNG, mx, css, galet, cadre, outils, decor, preparer, vignette, a: (id) => !!DECORS[id] };
})();
