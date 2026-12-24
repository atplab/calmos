// Aide les poissons : la nage des poissons dans les trois jeux (APLD.banc).
// Chaque poisson est dessiné dans son propre petit canevas, de taille fixe, présent dès le départ : aucun calque créé ni
// redimensionné. Le dessin de l'espèce est découpé en tranches : une onde part de la tête et grandit vers la queue, et le corps
// se courbe parce que la tête tourne la première et que la queue suit. Les espèces qui ne nagent pas ainsi ont leur façon à elles.
(() => {
  const B = 56, // boîte d'un dessin, en unités de jeu
    PI2 = Math.PI * 2,
    borne = (x, a, b) => (x < a ? a : x > b ? b : x),
    doux = (t) => ((t = borne(t, 0, 1)), t * t * (3 - 2 * t));
  /* façons de nager : raide = part du corps qui ne plie pas (depuis la tête), amp = ampleur, fr = rythme,
     debout = reste droit, rames = ce qui bouge en bas du dessin, ailes = battement, bulbe = pulsation, banc = petit groupe */
  const RAIDE = { raide: 0.62, amp: 1.1 },
    LENT = { raide: 0.35, amp: 0.8, fr: 0.62 },
    FACONS = {
      neon: { banc: 1, fr: 1.35 },
      rasbora: { banc: 1, fr: 1.35 },
      globe: RAIDE,
      coffre: RAIDE,
      lune: RAIDE,
      boule: RAIDE,
      kombucha: RAIDE,
      lumignon: RAIDE,
      ck40: RAIDE,
      ange: RAIDE,
      discus: RAIDE,
      papillon: RAIDE,
      gardien: RAIDE,
      hockey: RAIDE,
      lanterne: RAIDE,
      flowerhorn: RAIDE,
      rascasse: RAIDE,
      scie: { raide: 0.5, amp: 0.8 },
      seiche: { raide: 0.2, amp: 0.45, fr: 0.8 },
      manchot: { raide: 0.7, amp: 0.4, fr: 0.7 },
      phoque: LENT,
      beluga: LENT,
      narval: LENT,
      lamantin: LENT,
      loutre: LENT,
      requinb: LENT,
      axolotl: { raide: 0.3, amp: 1, fr: 0.7 },
      tortue: { rames: 0.56, raide: 0.99, amp: 0, fr: 0.5 },
      raie: { ailes: 0.3, raide: 0.5, amp: 0.7, fr: 0.55 },
      raieaur: { ailes: 0.3, raide: 0.5, amp: 0.7, fr: 0.55 },
      hippo: { debout: 1, rames: 0.45, raide: 0.99, amp: 0, fr: 0.7 },
      bebeping: { debout: 1, raide: 0.99, amp: 0, fr: 0.7 },
      meduse: { debout: 1, bulbe: 0.13, rames: 0.35, raide: 0.99, amp: 0, fr: 0.55 },
    },
    NORMAL = { raide: 0.22, amp: 1 };

  /* ---------- dessins : une image par espèce et par taille, gardée d'un niveau à l'autre ---------- */
  const IMG = new Map(),
    UN = () => 1;
  const toile = (l, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(l));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  function image(id, r) {
    const cle = id + "|" + r;
    let e = IMG.get(cle);
    if (e) return e;
    e = { pret: 0, r, f: FACONS[id] || NORMAL, M: [] };
    IMG.set(cle, e);
    e.p = new Promise((ok) => {
      const im = new Image(),
        n = Math.round(B * r);
      im.onload = () => {
        try {
          const c = toile(n, n),
            x = c.getContext("2d", { willReadFrequently: true });
          x.drawImage(im, 0, 0, n, n);
          e.M = membres(c, x, n, r, e.f.banc);
          e.pret = e.M.length;
        } catch (q) {}
        ok(e);
      };
      im.onerror = () => ok(e);
      im.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(
          APLD.svg(n, n, APLD.poisson(id, B / 2, B / 2, B), "", `0 0 ${B} ${B}`)
            .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ')
            .replace(/animation-[a-z]+:[^;"]+;?/g, "")
            /* une image n'a pas les styles de la page : ceux qui comptent au repos */
            .replace(">", "><style>.zvSheen{opacity:.16}.zvMo,.rdfgt,.rdfbu{opacity:0}</style>"),
        );
    });
    return e;
  }
  /* un poisson = un membre ; un petit groupe est séparé en poissons distincts, qui nagent chacun à leur rythme */
  function membres(c, x, n, r, banc) {
    const D = x.getImageData(0, 0, n, n).data,
      vu = new Int32Array(n * n),
      L = [];
    const boite = (S) => {
      let a = n,
        b = 0,
        h = n,
        d = 0;
      for (const p of S) {
        const i = p % n,
          j = (p / n) | 0;
        i < a && (a = i);
        i > b && (b = i);
        j < h && (h = j);
        j > d && (d = j);
      }
      return [a, h, b + 1, d + 1];
    };
    /* le haut et le bas du dessin, colonne par colonne */
    const bords = (S, dx, dy) => {
      const haut = new Int16Array(n + 2).fill(n),
        bas = new Int16Array(n + 2);
      for (const p of S) {
        const i = (p % n) + dx,
          j = ((p / n) | 0) + dy;
        if (i < 0 || i > n) continue;
        j < haut[i] && (haut[i] = j);
        j >= bas[i] && (bas[i] = j + 1);
      }
      return { haut, bas };
    };
    if (!banc) {
      const S = [];
      for (let p = 0; p < n * n; p++) D[p * 4 + 3] > 24 && S.push(p);
      if (!S.length) return [];
      const [a, h, b, d] = boite(S);
      return [{ c, ...bords(S, 0, 0), x0: a / r, x1: b / r, y0: h / r, y1: d / r, cx: B / 2, cy: B / 2, ox: 0, oy: 0 }];
    }
    for (let p = 0; p < n * n; p++) {
      if (vu[p] || D[p * 4 + 3] <= 24) continue;
      const S = [p];
      vu[p] = 1;
      for (let k = 0; k < S.length; k++) {
        const q = S[k],
          i = q % n;
        for (const v of [i ? q - 1 : -1, i < n - 1 ? q + 1 : -1, q - n, q + n]) v >= 0 && v < n * n && !vu[v] && D[v * 4 + 3] > 24 && ((vu[v] = 1), S.push(v));
      }
      S.length > n * n * 0.004 && L.push(S);
    }
    const T = L.map((S) => {
      const [a, h, b, d] = boite(S),
        t = toile(n, n);
      /* recopie centrée : le milieu de ce poisson au milieu de l'image */
      const cx = (a + b) / 2,
        cy = (h + d) / 2,
        m = 2;
      t.getContext("2d").drawImage(c, a - m, h - m, b - a + 2 * m, d - h + 2 * m, n / 2 - (b - a) / 2 - m, n / 2 - (d - h) / 2 - m, b - a + 2 * m, d - h + 2 * m);
      const l = (b - a) / 2 / r,
        e = (d - h) / 2 / r;
      return { c: t, ...bords(S, Math.round(n / 2 - cx), Math.round(n / 2 - cy)), x0: B / 2 - l, x1: B / 2 + l, y0: B / 2 - e, y1: B / 2 + e, cx: B / 2, cy: B / 2, ox: cx / r - B / 2, oy: cy / r - B / 2 };
    });
    /* le plus à droite nage devant */
    return T.sort((a, b) => b.ox - a.ox);
  }

  /* ---------- une image de nage ---------- */
  let atelier = null;
  /* l'onde : colonnes calées sur les pixels, sans couture ni recouvrement ; rend une toile n × n */
  function onde(e, m, ph, force) {
    const n = m.c.width,
      r = e.r,
      f = e.f;
    if (!atelier || atelier.width < n) atelier = toile(n, n);
    const x = atelier.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, atelier.width, atelier.height);
    const ca = f.raide ?? 0.22,
      A = (f.amp ?? 1) * (0.032 + 0.05 * force) * (m.x1 - m.x0) * r;
    if (f.rames || f.bulbe) {
      /* rangées : le bas du dessin (nageoires, queue, tentacules) balance, le haut reste */
      const h = m.y1 - m.y0,
        H = Math.ceil(n / 30),
        bu = f.bulbe ? f.bulbe * (0.5 + 0.5 * Math.sin(ph)) : 0;
      let a0 = 0;
      const dec = (y) => {
        const u = borne((y / r - m.y0) / h, 0, 1),
          v = borne((u - f.rames) / (1 - f.rames), 0, 1);
        return (f.debout ? 3.4 : 5.2) * r * v * v ** 0.4 * Math.sin(ph - 1.5 * v) * (0.7 + 0.5 * force);
      };
      for (let y = 0; y < n; y += H) {
        const a1 = dec(y + H),
          k = (a1 - a0) / H,
          l = 1 - bu * (1 - borne((y / r - m.y0) / h, 0, 1));
        x.setTransform(l, 0, k, 1, a0 - k * y + ((1 - l) * n) / 2, 0);
        x.drawImage(m.c, 0, y, n, H, 0, y, n, H);
        a0 = a1;
      }
      return atelier;
    }
    const L = m.x1 - m.x0,
      cw = Math.max(2, Math.round(n / (force < 0.1 ? 16 : 26))),
      ail = f.ailes ? 1 - f.ailes * (0.5 - 0.5 * Math.cos(ph)) : 1;
    const env = (X) => {
      const u = borne((m.x1 - X / r) / L, 0, 1.05),
        v = borne((u - ca) / (1 - ca), 0, 1.1);
      return [u, v ** 1.5];
    };
    const Y = (X) => {
        const [u, v] = env(X);
        return A * (v * Math.sin(ph - 5 * u) + 0.1 * (1 - u) * Math.sin(ph + 1.6));
      },
      /* la queue qui part vers le fond ou vers nous paraît plus courte */
      XX = (X) => Math.round(X + (f.ailes ? 0 : 0.075 * env(X)[1] * L * r * (0.5 + 0.5 * Math.sin(ph * 2 - 1.2)) * (0.4 + 0.6 * force)));
    /* seulement là où il y a du dessin */
    const g0 = Math.max(0, Math.floor(m.x0 * r) - 2),
      g1 = Math.min(n, Math.ceil(m.x1 * r) + 2),
      h0 = Math.max(0, Math.floor(m.y0 * r) - 2),
      hh = Math.min(n, Math.ceil(m.y1 * r) + 2) - h0;
    let y0 = Y(g0),
      x0 = XX(g0);
    for (let X = g0; X < g1; X += cw) {
      const l = Math.min(cw, g1 - X),
        y1 = Y(X + l),
        x1 = XX(X + l),
        w = x1 - x0;
      if (w > 0) {
        const k = (y1 - y0) / w;
        x.setTransform(1, k, 0, ail, 0, y0 - k * x0 + ((1 - ail) * n) / 2);
        x.drawImage(m.c, X, h0, l, hh, x0, h0, w, hh);
      }
      y0 = y1;
      x0 = x1;
    }
    return atelier;
  }
  /* pose le poisson : ang(v) et mir(v) donnent l'angle et le côté du corps à v unités du milieu (vers la tête si v > 0) ;
     lac = où regarde chaque partie du corps, en radians : 0 = à droite, π = à gauche, entre les deux elle tourne vers nous.
     Un nombre pour tout le corps, ou une fonction de v pendant un demi-tour */
  function pose(ctx, R, e, m, px, py, ang, mir, k, ph, force, lac = 0) {
    const t = onde(e, m, ph, force),
      n = m.c.width,
      r = e.r,
      q = R * k;
    const a0 = ang(0);
    let droit = 1;
    const a = m.x0 - B / 2 - 1,
      b = m.x1 - B / 2 + 1,
      N = 18,
      dv = (b - a) / N,
      T = [],
      tourne = typeof lac === "function",
      z = tourne ? 1 : Math.cos(lac) < 0 ? -1 : 1,
      /* vu de face, un poisson garde son épaisseur : jamais un simple trait */
      ep = borne((0.36 * (m.y1 - m.y0)) / (m.x1 - m.x0), 0.14, 0.42),
      garde = (c) => (Math.abs(c) < ep ? (c < 0 ? -ep : ep) : c);
    for (let i = 0; i < N; i++) {
      const v = (a + dv * (i + 0.5)) * k,
        g = ang(v),
        s = garde(mir(v));
      Math.abs(g - a0) > 0.015 && (droit = 0);
      Math.abs(s - garde(mir(0))) > 0.02 && (droit = 0);
      T.push([v, g, s, tourne ? Math.cos(lac(v)) : 1]);
    }
    if (droit && !tourne) {
      const c = Math.cos(a0) * q,
        s = Math.sin(a0) * q,
        l = garde(mir(0));
      ctx.setTransform(c * z, s, -s * l * z, c * l, px * R, py * R);
      ctx.drawImage(t, 0, 0, n, n, -B / 2, -B / 2, B, B);
      return;
    }
    /* du milieu vers chaque bout, chaque tranche part de la fin de la précédente */
    const mi = T.findIndex((z) => z[0] >= 0),
      hh = ((m.y1 - m.y0) / 2) * k;
    const trait = (i, x, y) => {
      const [, g, s, l] = T[i],
        zi = z * garde(l),
        co = Math.abs((T[Math.min(N - 1, i + 1)][1] - T[Math.max(0, i - 1)][1]) / 2),
        /* un peu plus large dans un virage, pour ne pas laisser de jour du côté extérieur */
        w = dv + Math.min(dv, (co * hh) / k) + 0.7 / q,
        c = Math.cos(g) * q,
        d = Math.sin(g) * q,
        u = B / 2 + a + dv * (i + 0.5) - w / 2;
      ctx.setTransform(c * zi, d, -d * s * zi, c * s, (px + (x - px) * z) * R, y * R);
      ctx.drawImage(t, u * r, 0, w * r, n, -w / 2, -B / 2, w, B);
    };
    /* le point du milieu du corps est en (px, py) */
    const P = [];
    let x = px,
      y = py;
    const reste = T[mi][0];
    x += Math.cos(T[mi][1]) * reste * T[mi][3];
    y += Math.sin(T[mi][1]) * reste;
    P[mi] = [x, y];
    for (let i = mi + 1; i < N; i++) {
      const g = (T[i][1] + T[i - 1][1]) / 2;
      x += Math.cos(g) * dv * k * ((T[i][3] + T[i - 1][3]) / 2);
      y += Math.sin(g) * dv * k;
      P[i] = [x, y];
    }
    [x, y] = P[mi];
    for (let i = mi - 1; i >= 0; i--) {
      const g = (T[i][1] + T[i + 1][1]) / 2;
      x -= Math.cos(g) * dv * k * ((T[i][3] + T[i + 1][3]) / 2);
      y -= Math.sin(g) * dv * k;
      P[i] = [x, y];
    }
    /* de la queue à la tête, qui passe devant ; au pli, le corps est arrondi, comme vu de face */
    for (let i = 0; i < N; i++) {
      trait(i, ...P[i]);
      if (!tourne || i + 1 === N || T[i][3] * T[i + 1][3] > 0) continue;
      const [, g, s] = T[i],
        o = Math.sign(T[i][3]) || 1,
        x = (P[i][0] + P[i + 1][0]) / 2,
        y = (P[i][1] + P[i + 1][1]) / 2,
        X = Math.round((B / 2 + a + dv * (i + 1)) * r),
        h0 = m.haut[X] / r - B / 2,
        h1 = m.bas[X] / r - B / 2;
      if (!(h1 > h0)) continue;
      /* épais vers la tête et le ventre, mince à la queue */
      const L = 0.3 * Math.min(h1 - h0, m.x1 - m.x0) * (1 - 0.8 * doux(((m.x1 - B / 2 - a - dv * (i + 1)) / (m.x1 - m.x0) - 0.45) / 0.35));
      if (L < 0.8) continue;
      ctx.save();
      ctx.setTransform(o * q, 0, 0, Math.cos(g) * q * s, x * R, y * R);
      ctx.beginPath();
      ctx.ellipse(0, (h0 + h1) / 2, L, (h1 - h0) / 2, 0, -Math.PI / 2, Math.PI / 2);
      ctx.clip();
      ctx.drawImage(t, X, 0, 1, n, -0.6, -B / 2, L + 1, B);
      ctx.restore();
    }
  }

  /* ---------- un trajet connu d'avance (les tuyaux) ---------- */
  /* P : points [x, y] ; rend position, angle et côté à la distance s, avec un tracé lissé et des demi-tours en douceur */
  function route(P, pas = 1.5) {
    const D = [0];
    for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = D.at(-1),
      N = Math.ceil(L / pas),
      X = [],
      Y = [];
    for (let i = 0, k = 0; i <= N; i++) {
      const s = (L * i) / N;
      while (k < D.length - 2 && D[k + 1] < s) k++;
      const t = (s - D[k]) / (D[k + 1] - D[k] || 1);
      X.push(P[k][0] + (P[k + 1][0] - P[k][0]) * t);
      Y.push(P[k][1] + (P[k + 1][1] - P[k][1]) * t);
    }
    const lisse = (V, w) => V.map((_, i) => {
      let a = 0,
        n = 0;
      const l = Math.min(w, i, V.length - 1 - i);
      for (let j = i - l; j <= i + l; j++) (a += V[j]), n++;
      return a / n;
    });
    let A = X.map((_, i) => Math.atan2(Y[Math.min(N, i + 1)] - Y[Math.max(0, i - 1)], X[Math.min(N, i + 1)] - X[Math.max(0, i - 1)]));
    for (let i = 1; i <= N; i++) {
      while (A[i] - A[i - 1] > Math.PI) A[i] -= PI2;
      while (A[i] - A[i - 1] < -Math.PI) A[i] += PI2;
    }
    A = lisse(A, 3);
    /* le côté du corps : il roule sur lui-même là où le trajet est le plus vertical, juste avant de repartir de l'autre côté */
    let c = 1,
      M = A.map(() => 1);
    const roule = (i, v) => {
      let k = i;
      for (let j = i; j >= Math.max(0, i - 34); j--) Math.abs(Math.cos(A[j])) < Math.abs(Math.cos(A[k])) - 0.01 && (k = j);
      M.fill(v, k);
      c = v;
    };
    A.forEach((a, i) => Math.abs(Math.cos(a)) > 0.75 && Math.sign(Math.cos(a)) !== c && roule(i, Math.sign(Math.cos(a))));
    M = lisse(lisse(M, 6), 4);
    const val = (V) => (s) => {
      const q = borne((s / L) * N, 0, N),
        i = Math.min(N - 1, q | 0);
      return V[i] + (V[i + 1] - V[i]) * (q - i);
    };
    return { L, x: val(X), y: val(Y), a: val(A), m: val(M), fin: A[N] };
  }

  /* ---------- le geste du doigt, pour les trois jeux ---------- */
  /* suit la vitesse du doigt : un geste vif lâché un peu trop tôt ou trop tard garde sa direction */
  APLD.elan = () => {
    const S = [];
    return {
      note: (x, y, t = performance.now()) => {
        S.push([x, y, t]);
        while (S.length > 2 && t - S[0][2] > 110) S.shift();
      },
      /* { vif, x, y } : geste vif ou non, et sa direction (vecteur de longueur 1) ; un doigt arrêté avant de lâcher n'est pas vif */
      lire: (t = performance.now()) => {
        const a = S[0],
          b = S.at(-1);
        if (!a || S.length < 2 || t - b[2] > 90) return { vif: 0, x: 0, y: 0 };
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          d = Math.hypot(dx, dy);
        return { vif: d > 16 && d / Math.max(16, b[2] - a[2]) > 0.28, x: dx / (d || 1), y: dy / (d || 1) };
      },
    };
  };

  /* ---------- le banc : tous les poissons d'un jeu, une seule boucle ---------- */
  /* u() = pixels par unité ; n.espion = position d'un poisson que le jeu déplace lui-même, ou null ; vivant() = le jeu est encore à l'écran */
  APLD.banc = ({ u, vivant }) => {
    const calme = APLD.calme(),
      T = [];
    let R = 0,
      lent = 16, // durée moyenne d'une image
      t0 = 0,
      en = 0;
    const taille = () => (R = Math.min(2.5, Math.max(1, Math.round(u() * (devicePixelRatio || 1) * 4) / 4)));
    /* un poisson dans l'élément el ; boite = côté du canevas, en unités ; ech = taille du dessin (1 = 56 unités) */
    function ajoute(el, id, { boite = 84, ech = 1, montre = 1 } = {}) {
      R || taille();
      const c = toile(boite * R, boite * R);
      c.className = "nage";
      c.style.cssText = `width:calc(var(--u)*${boite});height:calc(var(--u)*${boite});margin:calc(var(--u)*${-boite / 2}) 0 0 calc(var(--u)*${-boite / 2})`;
      el.appendChild(c);
      const e = image(id, R),
        n = { el, c, x: c.getContext("2d"), e, f: e.f, id, boite, ech, k: ech, R, ph: Math.random() * 6, force: 0, h: 0, mi: 0, q: 0, but: 1, lac: 0, vire: 0, fil: 0, bute: 1, P: null, vx: 0, vy: 0, montre, i: T.length };
      T.push(n);
      e.pret ? dessine(n) : e.p.then(() => (e.pret ? vivant() && dessine(n) : el.insertAdjacentHTML("beforeend", APLD.svg(B, B, APLD.poisson(id, B / 2, B / 2, B * ech)))));
      return n;
    }
    /* angles du corps : tête (h), milieu (mi), queue (q) */
    /* demi-tour : la tête tourne la première, la queue suit, et le corps se plie entre les deux */
    const DEMI = 520,
      oriente = (n, j = 0) => {
        if (!n.vire) return n.lac;
        const t = borne(n.vire * (1 + 0.16 * j) - 0.16 * j, 0, 1),
          l = 24 * n.k,
          de = Math.PI - n.lac;
        return (v) => de + (n.lac - de) * doux((t - 0.4 * (0.5 - borne(v / l, -1, 1) / 2)) / 0.6);
      };
    const libreA = (n) => {
      const l = 24 * n.k;
      return (v) => (v > 0 ? n.mi + (n.h - n.mi) * Math.min(1, v / l) : n.mi + (n.q - n.mi) * Math.min(1, -v / l));
    };
    function dessine(n) {
      if (!n.e.pret || !n.montre) return;
      const { x, c } = n;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, c.width, c.height);
      const o = n.boite / 2;
      if (n.trace) return n.trace(n, x, o);
      const A = libreA(n);
      n.e.M.forEach((m, j) => {
        const w = n.k,
          /* dans un groupe, chacun flotte un peu à sa façon */
          fx = n.f.banc ? 1.3 * Math.sin(n.ph * 0.31 + j * 2.1) : 0,
          fy = n.f.banc ? 1.1 * Math.sin(n.ph * 0.37 + j * 1.3) : 0,
          X = (m.ox + fx) * w,
          Y = (m.oy + fy) * w,
          g = n.mi * (n.f.banc ? 1 : 0),
          O = oriente(n, j);
        pose(x, n.R, n.e, m, o + (X * Math.cos(g) - Y * Math.sin(g)) * Math.cos(typeof O === "function" ? O(0) : O), o + Y * Math.cos(g) + X * Math.sin(g), n.f.debout ? () => n.mi : A, UN, w, n.ph + j * 1.7, n.force, O);
      });
    }
    const mets = (n, x, y) => (n.pose = [x, y]);
    /* la tête va vers où le poisson avance ; à l'arrêt, il se remet à plat. dt en ms, vitesse en unités par seconde */
    function vire(n, vx, vy, dt) {
      const v = Math.hypot(vx, vy),
        w = doux((v - 14) / 60);
      n.force += ((n.f.debout ? 0.7 : 1) * doux(v / 170) - n.force) * (1 - Math.exp(-dt / 140));
      /* il se retourne une seule fois, quand il a vraiment avancé de l'autre côté (n.seuil unités) ; à l'arrêt il reste comme il est */
      if (n.vers) n.fil = n.vers === n.but ? 0 : 99;
      else if (vx * n.but < -18 && Math.abs(vx) > Math.abs(vy) * 0.35) n.fil += (Math.abs(vx) * dt) / 1000;
      else n.fil = Math.max(0, n.fil - (Math.abs(vx) * dt) / 1000 - dt / 40);
      if (n.vire) n.vire = n.vire + dt / DEMI < 1 ? n.vire + dt / DEMI : 0;
      else if (n.fil > (n.seuil ?? 12)) {
        n.fil = 0;
        n.but = -n.but;
        n.lac = n.but < 0 ? Math.PI : 0;
        n.vire = 0.001;
      }
      let but = 0;
      if (v > 3) {
        /* angle par rapport à l'horizontale, dans le sens où il regarde */
        but = Math.atan2(vy, Math.abs(vx)) * w * (n.bute ?? 1);
      }
      if (n.f.debout) but = borne(Math.abs(vx) / 420, 0, 0.38) + (n.f.raide > 0.9 ? 0.05 * Math.sin(n.ph * 0.5) : 0);
      const l = (z, ms) => 1 - Math.exp(-dt / ms);
      n.h += (but - n.h) * l(0, 70);
      n.mi += (n.h - n.mi) * l(0, 75);
      n.q += (n.mi - n.q) * l(0, 85);
    }
    const VW = document.getElementsByClassName("vw"),
      arret = () => document.hidden || VW.length;
    function pas(t) {
      if (!vivant()) return (en = 0);
      requestAnimationFrame(pas);
      const dt = Math.min(50, t - t0 || 16);
      t0 = t;
      if (arret()) return;
      lent += (dt - lent) * 0.08;
      /* au repos : un battement lent, dessiné moins souvent quand un autre poisson nage, et presque plus si le téléphone peine */
      const rythme = lent > 23 ? 220 : T.some((n) => n.avance) ? 110 : 64;
      for (const n of T) {
        const va = n.avance,
          ep = !va && n.espion ? n.espion() : null;
        if (va || ep) {
          /* en route : le jeu donne la position, image par image */
          const p = va ? va(t, dt, n) : ep;
          if (p) {
            if (n.P) {
              const f = 1 - Math.exp(-dt / 30);
              n.vx += (((p[0] - n.P[0]) * 1000) / dt - n.vx) * f;
              n.vy += (((p[1] - n.P[1]) * 1000) / dt - n.vy) * f;
            }
            n.P = p;
          }
          n.trace || vire(n, n.vx, n.vy, dt);
          n.ph += (dt / 1000) * (n.f.fr || 1) * (4.2 + 10 * n.force);
          n.repos = 0;
          /* au bain, il nage doucement : une image sur deux suffit */
          if (n.bain && !n.vire && t < (n.prochain || 0)) continue;
          n.prochain = t + 26;
          dessine(n);
          continue;
        }
        n.ph += (dt / 1000) * (n.f.fr || 1) * (3 + 9 * n.force);
        if (n.repos < 700 || n.force > 0.02 || n.vire) {
          /* il finit de se remettre à plat */
          n.repos = (n.repos || 0) + dt;
          n.vx *= 0.86;
          n.vy *= 0.86;
          n.P = null;
          vire(n, n.vx, n.vy, dt);
          dessine(n);
        } else if (t >= (n.prochain || 0)) {
          n.prochain = t + rythme * (0.85 + 0.3 * Math.random());
          dessine(n);
        }
      }
    }
    return {
      T,
      ajoute,
      dessine,
      pose,
      route,
      /* un poisson suit une fonction (t, dt, n) → [x, y] ; null = fini */
      suit: (n, f) => ((n.avance = f), (n.P = null), (n.vx = n.vy = 0)),
      lache: (n) => ((n.avance = null), (n.trace = null), (n.repos = 0)),
      demarre: () => {
        if (calme || en) return;
        en = 1;
        t0 = performance.now();
        requestAnimationFrame(pas);
      },
      vide: () => ((T.length = 0), taille()),
      calme,
      doux,
    };
  };
})();
