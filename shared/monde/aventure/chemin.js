/* Aventure, les chemins dans l'eau libre : à la fin d'un niveau et pendant la descente, Zeni et l'étoile contournent ce qui est
   plein (personnages, coquilles, roches) par une courbe douce, au lieu de filer tout droit au travers.
   On peint les deux niveaux en tout petit, sans lueurs ni poussières (SOLIDE = 1) : ce qui reste opaque est plein. Puis on cherche
   le chemin le moins cher : l'eau libre coûte un peu, frôler un rocher davantage, passer dedans très cher (seulement si tout est bouché). */
class Eau {
  constructor(x0, x1, y0, y1) {
    this.p = Math.max(10, Math.sqrt(((x1 - x0) * (y1 - y0)) / 5500));
    this.x0 = x0;
    this.y0 = y0;
    this.n = Math.ceil((x1 - x0) / this.p);
    this.m = Math.ceil((y1 - y0) / this.p);
    const t = (Eau.toile = Eau.toile || document.createElement("canvas"));
    t.width = this.n * 2;
    t.height = this.m * 2;
    this.c = Eau.ctx = Eau.ctx || t.getContext("2d", { willReadFrequently: true });
    /* les images toutes faites (bulles, lueurs) viennent de la carte graphique : les relire ferait attendre. Aucune n'est solide */
    this.c.drawImage = () => {};
  }
  /* f(c) dessine quelque chose de plein, dans un niveau posé en (dx, dy) */
  peins(f, dx = 0, dy = 0) {
    const c = this.c,
      k = 2 / this.p,
      e = [SOLIDE, DEC, EV, ST];
    c.save();
    c.setTransform(k, 0, 0, k, (dx - this.x0) * k, (dy - this.y0) * k);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    [SOLIDE, DEC, EV] = [1, 0, 0];
    if (e[3] !== "lueurs") matiere("lueurs");
    try {
      f(c);
    } catch (_) {
    } finally {
      if (e[3] !== "lueurs") matiere(e[3]);
      [SOLIDE, DEC, EV] = e;
      c.restore();
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  /* ce qui est plein, et à quelle distance on en est partout ailleurs */
  lis() {
    const { n, m, p } = this,
      D = this.c.getImageData(0, 0, n * 2, m * 2).data,
      d = (this.d = new Float32Array(n * m));
    let plein = 0;
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const a = (j * 4 * n + i * 2) * 4 + 3,
          s = D[a] + D[a + 4] + D[a + 8 * n] + D[a + 8 * n + 4] > 660;
        if (s) plein++;
        d[j * n + i] = s ? 0 : 1e6;
      }
    /* tout l'écran est plein (un dessin qui le couvre) : il n'y a rien à contourner */
    if (plein > n * m * 0.62) d.fill(1e6);
    this.etend(d);
    /* dedans, la distance est négative : on sait par où en sortir */
    const e = d.map((v) => (v ? 0 : 1e6));
    this.etend(e);
    for (let k = 0; k < d.length; k++) if (!d[k]) d[k] = -Math.min(e[k], 300) + p * 0.5;
    return this;
  }
  /* chaque case prend la distance de sa voisine la plus proche */
  etend(d) {
    const { n, m, p } = this,
      g = p * 1.41,
      f = (k, q, l) => d[q] + l < d[k] && (d[k] = d[q] + l);
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        if (i) f(k, k - 1, p);
        if (j) {
          f(k, k - n, p);
          if (i) f(k, k - n - 1, g);
          if (i < n - 1) f(k, k - n + 1, g);
        }
      }
    for (let j = m - 1; j >= 0; j--)
      for (let i = n - 1; i >= 0; i--) {
        const k = j * n + i;
        if (i < n - 1) f(k, k + 1, p);
        if (j < m - 1) {
          f(k, k + n, p);
          if (i < n - 1) f(k, k + n + 1, g);
          if (i) f(k, k + n - 1, g);
        }
      }
  }
  /* la distance au plein le plus proche */
  loin(x, y) {
    const { n, m, p, d } = this,
      u = cl((x - this.x0) / p - 0.5, 0, n - 1.001),
      v = cl((y - this.y0) / p - 0.5, 0, m - 1.001),
      i = u | 0,
      j = v | 0,
      k = j * n + i,
      a = u - i,
      b = v - j;
    return Math.min(400, lerp(lerp(d[k], d[k + 1], a), lerp(d[k + n], d[k + n + 1], a), b));
  }
  /* de a vers b, en gardant r autour de soi ; bords = [gauche, droite], qu'on évite aussi. En deux temps, pour ne prendre qu'un
     petit bout de chaque image : yield* route(…) rend le chemin */
  *route(a, b, r, bords) {
    const { n, m, p, d } = this,
      N = n * m,
      ci = (q) => cl(Math.floor((q.y - this.y0) / p), 0, m - 1) * n + cl(Math.floor((q.x - this.x0) / p), 0, n - 1),
      A = ci(a),
      B = ci(b),
      G = new Float32Array(N).fill(1e9),
      P = new Int32Array(N).fill(-1),
      dA = d[A] < p * 0.5,
      dB = d[B] < p * 0.5,
      prix = (k) => {
        const l = d[k],
          x = this.x0 + ((k % n) + 0.5) * p,
          y = this.y0 + (((k / n) | 0) + 0.5) * p,
          /* il part de devant quelque chose, ou il y arrive : tout près, il passe par où il veut */
          pres = (dA && Math.hypot(x - a.x, y - a.y) < 46) || (dB && Math.hypot(x - b.x, y - b.y) < 46),
          e = bords ? Math.max(0, bords[0] - x, x - bords[1]) : 0,
          v = 1 - cl(l / r);
        return 1 + (l < p * 0.5 ? (pres ? 2 : 34) : 0) + 7 * v * v + Math.min(6, e * 0.14);
      },
      /* des seaux, un par prix : plus vite qu'un tas */
      S = [[A]],
      Q = p;
    G[A] = 0;
    const V8 = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.41],
      [-1, 1, 1.41],
      [1, -1, 1.41],
      [-1, -1, 1.41],
    ];
    for (let s = 0; s < S.length; s++) {
      const L = S[s];
      if (!L) continue;
      for (let h = 0; h < L.length; h++) {
        const k = L[h];
        if (k === B) {
          s = 1e9;
          break;
        }
        if (Math.floor(G[k] / Q) < s) continue;
        const i = k % n,
          j = (k / n) | 0;
        for (const [di, dj, l] of V8) {
          const x = i + di,
            y = j + dj;
          if (x < 0 || y < 0 || x >= n || y >= m) continue;
          const o = y * n + x,
            g = G[k] + l * p * prix(o);
          if (g < G[o] - 0.01) {
            G[o] = g;
            P[o] = k;
            const e = Math.floor(g / Q);
            (S[e] = S[e] || []).push(o);
          }
        }
      }
    }
    let L = [];
    for (let k = B; k >= 0 && L.length < N; k = P[k]) L.push({ x: this.x0 + ((k % n) + 0.5) * p, y: this.y0 + (((k / n) | 0) + 0.5) * p });
    L.reverse();
    if (L.length < 2) L = [a, b];
    L[0] = { x: a.x, y: a.y };
    L[L.length - 1] = { x: b.x, y: b.y };
    yield;
    return this.adoucis(L, r, bords);
  }
  /* un élastique : il se tend, et ce qui est plein le repousse */
  adoucis(L, r, bords) {
    const N = 40,
      T = Trace(L);
    let q = Array.from({ length: N + 1 }, (_, i) => T.en(i / N));
    for (let t = 0; t < 130; t++) {
      const z = q.map((o) => o),
        te = t < 60 ? 0.6 : 0.34;
      for (let i = 1; i < N; i++) {
        let x = q[i].x + ((q[i - 1].x + q[i + 1].x) / 2 - q[i].x) * te,
          y = q[i].y + ((q[i - 1].y + q[i + 1].y) / 2 - q[i].y) * te;
        const l = this.loin(x, y);
        if (l < r) {
          const gx = this.loin(x + 8, y) - this.loin(x - 8, y),
            gy = this.loin(x, y + 8) - this.loin(x, y - 8),
            g = Math.hypot(gx, gy) || 1,
            f = Math.min(9, (r - l) * 0.45);
          x += (gx / g) * f;
          y += (gy / g) * f;
        }
        if (bords) x += x < bords[0] ? Math.min(3, bords[0] - x) : x > bords[1] ? -Math.min(3, x - bords[1]) : 0;
        z[i] = { x, y };
      }
      q = z;
    }
    /* et le dernier coup de lissage */
    for (let t = 0; t < 3; t++)
      q = q.map((o, i) => (i && i < N ? { x: (q[i - 1].x + q[i + 1].x + 2 * o.x) / 4, y: (q[i - 1].y + q[i + 1].y + 2 * o.y) / 4 } : o));
    /* rien ne le pousse hors de l'écran : on le voit toujours en entier */
    if (bords) q = q.map((o, i) => ({ x: lerp(o.x, cl(o.x, bords[0] - 10, bords[1] + 10), Math.min(1, i / 6, (N - i) / 6)), y: o.y }));
    return Trace(q);
  }
}
/* une ligne de points, parcourue à vitesse égale ; en(u), u de 0 à 1 */
function Trace(L) {
  const l = [0];
  for (let i = 1; i < L.length; i++) l.push(l[i - 1] + Math.hypot(L[i].x - L[i - 1].x, L[i].y - L[i - 1].y));
  const T = l[l.length - 1] || 1;
  return {
    L,
    long: T,
    en(u) {
      const s = cl(u) * T;
      let i = 1;
      while (i < L.length - 1 && l[i] < s) i++;
      const k = cl((s - l[i - 1]) / (l[i] - l[i - 1] || 1)),
        a = L[Math.max(0, i - 2)],
        b = L[i - 1],
        c = L[i],
        d = L[Math.min(L.length - 1, i + 1)],
        f = (e) =>
          0.5 * (2 * b[e] + (c[e] - a[e]) * k + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * k * k + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * k * k * k);
      return { x: f("x"), y: f("y") };
    },
  };
}
/* ce qui est plein dans un niveau : ses rochers, ce que le jeu a posé, et ses personnages */
const pleinDe = {
  roche(V, g) {
    const l = g.lieu;
    return (c) => {
      if (ROCHERS[l]) for (const r of ROCHERS[l](V).flatMap((r) => [r, PETIT(r)])) rocher(c, r[0], r[1], r[2], r[3], "#456", r[4]);
      if (g.fixe) g.fixe(c);
    };
  },
  jeu: (g, t) => (c) => {
    if ("presence" in g) {
      const p = g.presence;
      g.presence = 1;
      g.dessin(c, t);
      g.presence = p;
    } else g.dessin(c, t);
  },
};
/* les retrouvailles : l'étoile et Zeni nagent l'un vers l'autre, et s'arrêtent côte à côte dans l'eau libre.
   part = la part du chemin que fait l'étoile (0 = elle l'attend) */
const BOND = (g, d = 0.85, part = 0) => {
  let k = -1,
    ch = null,
    cherche = null;
  /* un petit bout par image, puis ils partent */
  function* chemins(V) {
    const z = { x: g.z.x, y: g.z.y },
      e = { x: g.star.x, y: g.star.y },
      t = g.z.s / 1.3,
      r = 25 * t,
      E = new Eau(-20, 420, 0, V.H);
    E.peins(pleinDe.roche(V, g));
    E.peins(pleinDe.jeu(g, 0));
    yield;
    E.lis();
    /* où ils se retrouvent : le long du chemin, dans l'eau la plus libre près de l'endroit voulu */
    let m = e;
    if (part) {
      const T = yield* E.route(z, e, r, [38, 362]);
      let n = -1e9;
      for (let u = 1 - part - 0.22; u <= 1 - part + 0.22; u += 0.04) {
        const q = T.en(u),
          l = Math.min(70, E.loin(q.x, q.y)) - Math.abs(u - 1 + part) * 60;
        if (l > n) ((n = l), (m = q));
      }
      yield;
    }
    /* à côté d'elle, jamais dessus ni sur quelqu'un */
    let n = -1e9,
      f = null;
    for (let i = 0; i < 12; i++) {
      const w = (i / 12) * TAU,
        q = { x: m.x + Math.cos(w) * 42 * t, y: m.y + 12 + Math.sin(w) * 30 },
        l =
          Math.min(30, E.loin(q.x, q.y)) * 3 -
          Math.hypot(q.x - z.x, q.y - z.y) * 0.12 -
          Math.abs(Math.sin(w)) * 14 -
          (q.x < 36 || q.x > 364 || q.y < 70 ? 90 : 0);
      if (l > n) ((n = l), (f = q));
    }
    const Z = yield* E.route(z, f, r, [34, 366]);
    yield;
    return { z: Z, e: part ? yield* E.route(e, m, 18, [24, 376]) : null };
  }
  return {
    get on() {
      return k >= 0;
    },
    go(V) {
      if (k >= 0) return;
      k = 0;
      g.z.f = "ok";
      g.star.vie = 1;
      cherche = chemins(V);
    },
    maj(dt) {
      if (k < 0) return;
      if (cherche) {
        const q = cherche.next();
        if (!q.done) return;
        cherche = null;
        ch = q.value;
        d = Math.max(d, Math.min(1.5, ch.z.long / 330));
      }
      const x = g.z.x;
      k += dt / d;
      const u = doux(k),
        q = ch.z.en(u);
      g.z.x = q.x;
      g.z.y = q.y;
      if (ch.e) {
        const w = ch.e.en(u);
        g.star.x = w.x;
        g.star.y = w.y;
      }
      g.z.r = vers(g.z.r || 0, k < 1 ? cl((g.z.x - x) / dt / 900, -0.35, 0.35) : 0, 8, dt);
      if (k >= 1) g.gagne = true;
    },
  };
};
