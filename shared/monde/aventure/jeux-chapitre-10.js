/* Aventure, les jeux du chapitre 10 : la fosse. L'eau y est claire comme du verre, et de tout en bas monte un bruit qui revient,
   de plus en plus fort. Trois retours qui changent assez pour avoir leur propre dessin (le reflet derrière une vitre, la porte de
   lune, l'étoile à consoler). Les autres sont déjà venus : leurs options sont dans niveaux.js (opt). */
/* ---------- le grondement ----------
   Quelqu'un crie, tout au fond. Toutes les o.per secondes, une onde part d'en bas, traverse l'écran, puis le calme revient.
   vient = elle arrive (0 à 1, juste avant) ; passe(x, y) = vrai une seule fois, quand elle est là ; force(x, y) = de 1 à 0 après.
   touche(o, x, y) = la même chose pour ce qui bouge : o s'en souvient, aucune onde ne peut le traverser entre deux images.
   dans(x, y) = dans combien de secondes elle y sera.
   maj(dt, 1) = le jeu est gagné : plus rien ne part, mais l'onde en route finit de passer.
   o.x, o.y, o.r0, o.rond = d'où elle part, si ce n'est pas d'en bas : un rond entier, qui s'éteint plus vite.
   trous(r) = où elle est cassée quand elle est rendue à r : [direction, demi-largeur] (l'abri d'une roche, abris).
   Elle se dessine devant tout le reste (g.avant), jamais derrière ce qu'elle secoue ; voir = pour l'effacer un moment */
const Gronde = (V, o = {}) => {
  const H = V.H,
    X = o.x ?? 200,
    Y = o.y ?? H * 1.22,
    R0 = o.r0 || H * 0.16,
    VIT = H * (o.vit || 1.05),
    L = [];
  let t = (o.per || 3.4) - (o.pret ?? 1.5);
  const loin = (x, y) => Math.hypot(x - X, y - Y);
  return {
    n: 0,
    vient: 0,
    voir: 1,
    trous: null,
    X,
    Y,
    per: o.per || 3.4,
    fort: o.fort || 0.7,
    /* le prochain coup n'arrive pas avant d secondes de plus que d'habitude */
    repart(d) {
      t = -d;
    },
    maj(dt, fini) {
      const per = this.per,
        fort = this.fort;
      if (!fini) t += dt;
      this.vient = fini ? 0 : cl((t - per + 0.75) / 0.75);
      if (t >= per && !fini) {
        t -= per;
        this.n++;
        L.push({ r: R0, a: R0, n: this.n });
        Son.onde(fort);
      }
      for (const w of L) {
        w.a = w.r;
        w.r += VIT * dt;
      }
      while (L.length && L[0].r > H * 2.2) L.shift();
    },
    passe(x, y) {
      const l = loin(x, y);
      return L.some((w) => w.a < l && w.r >= l);
    },
    touche(o, x, y) {
      const l = loin(x, y),
        v = L.reduce((m, w) => (w.r >= l ? Math.max(m, w.n) : m), 0),
        oui = o._gr !== undefined && v > o._gr;
      o._gr = Math.max(v, o._gr || 0);
      return oui;
    },
    /* dans combien de secondes le prochain coup touchera cet endroit */
    dans(x, y) {
      const l = loin(x, y);
      let m = Math.max(0, this.per - t) + Math.max(0, l - R0) / VIT;
      for (const w of L) if (w.r < l) m = Math.min(m, (l - w.r) / VIT);
      return m;
    },
    force(x, y, d = 0.9) {
      const l = loin(x, y);
      let m = 0;
      for (const w of L) {
        const e = (w.r - l) / VIT;
        if (e >= 0 && e < d) m = Math.max(m, 1 - e / d);
      }
      return m;
    },
    dessin(c) {
      if (SOLIDE) return;
      c.save();
      c.lineJoin = c.lineCap = "round";
      for (const w of L) {
        const a = cl(o.rond ? 1.25 - w.r / (H * 0.5) : 1.55 - w.r / (H * 1.12)) * this.fort * this.voir,
          l = o.rond ? PI : Math.asin(Math.min(1, ((V.R - V.L) / 2 + 30) / w.r)),
          N = 2 * Math.round(o.rond ? cl(w.r / 8, 16, 46) : cl(((V.R - V.L) / 400) * 13, 10, 24));
        if (a < 0.04) continue;
        const TR = this.trous ? this.trous(w.r) : [],
          F = TR.length ? 5 : 1;
        c.beginPath();
        for (let j = 0, dehors = 0; j <= N * F; j++) {
          const i = Math.floor(j / F),
            f = j / F - i,
            b = -PI / 2 + lerp(-l, l, j / F / N),
            r = w.r + (i % 2 ? 7 : -7) * (1 - 2 * f);
          if (TR.some(([d, m]) => Math.abs(b - d) < m)) {
            dehors = 0;
            continue;
          }
          c[dehors ? "lineTo" : "moveTo"](X + Math.cos(b) * r, Y + Math.sin(b) * r);
          dehors = 1;
        }
        for (const [e, col, k] of [
          [22, "#ff7f9e", 0.16],
          [9, "#ff9db4", 0.4],
          [2.8, "#fff0f4", 0.9],
        ]) {
          c.lineWidth = e;
          c.strokeStyle = al(col, k * a);
          c.stroke();
        }
      }
      c.restore();
    },
  };
};

/* L'abri des roches : l'onde se casse dessus, et se referme un peu plus loin. Derrière chacune, une poche d'eau calme.
   trous(r) = pour l'onde ; sur(x, y) = est-on à l'abri là ? place(e) = où se mettre derrière la roche e ; dessin = les poches, a = 0 à 1 */
const Abris = (GR, ROC, q) => {
  const POR = 165 * q /* jusqu'où porte l'abri */,
    L = ROC.map((e) => {
      const dx = e.x - GR.X,
        dy = e.y - GR.Y,
        d = Math.hypot(dx, dy);
      return { e, d, a: Math.atan2(dy, dx), m: Math.asin(Math.min(0.95, (e.r * 1.04) / d)), ux: dx / d, uy: dy / d };
    }),
    large = (o, r) => (r < o.d - o.e.r * 0.5 ? 0 : o.m * Math.sqrt(cl(1 - (r - o.d - o.e.r * 0.5) / POR)));
  return {
    L,
    trous: (r) => L.map((o) => [o.a, large(o, r)]).filter((e) => e[1] > 0.004),
    sur(x, y) {
      const r = Math.hypot(x - GR.X, y - GR.Y),
        a = Math.atan2(y - GR.Y, x - GR.X);
      return L.find((o) => r > o.d && Math.abs(a - o.a) < large(o, r) + (9 * q) / r && r < o.d + o.e.r * 0.5 + POR * 0.92);
    },
    place: (o) => ({ x: o.e.x + o.ux * (o.e.r + 46 * q), y: o.e.y + o.uy * (o.e.r + 46 * q) + 10 }),
    dessin(c, a) {
      if (a < 0.02 || SOLIDE) return;
      c.save();
      for (const o of L) {
        const N = 8,
          p = (r, s) => {
            const b = o.a + s * large(o, r);
            return [GR.X + Math.cos(b) * r, GR.Y + Math.sin(b) * r];
          },
          r0 = o.d,
          r1 = o.d + o.e.r * 0.5 + POR,
          [x0, y0] = p(r0, 0),
          [x1, y1] = p(r1, 0),
          f = c.createLinearGradient(x0, y0, x1, y1);
        f.addColorStop(0, "rgba(150,236,255,0)");
        f.addColorStop(0.3, "rgba(150,236,255,.23)");
        f.addColorStop(1, "rgba(150,236,255,0)");
        c.fillStyle = f;
        c.globalAlpha = a;
        /* trois fois la même poche, de plus en plus étroite : ses bords se fondent dans l'eau */
        for (const k of [1, 0.8, 0.58]) {
          c.beginPath();
          for (let i = 0; i <= N; i++) c.lineTo(...p(lerp(r0, r1, i / N), -k));
          for (let i = N; i >= 0; i--) c.lineTo(...p(lerp(r0, r1, i / N), k));
          c.fill();
        }
      }
      c.restore();
    },
  };
};

/* ---------- la main, seulement si on en a besoin ----------
   Pour un geste qu'on connaît déjà. cache() = la main reste rangée. Elle vient après o.vain essais manqués, après o.calme secondes sans
   rien toucher, ou après o.long secondes de jeu sans réussir ; elle repart dès qu'on réussit (bien). peut = on pourrait jouer */
const Rare = (o) => {
  let v = 0,
    ca = 0,
    lo = 0;
  return {
    rate() {
      v++;
    },
    bien() {
      v = ca = lo = 0;
    },
    maj(dt, touche, peut) {
      if (touche) ca = 0;
      if (!peut) return;
      lo += dt;
      if (!touche) ca += dt;
    },
    cache: () => v < o.vain && ca < o.calme && lo < o.long,
  };
};

/* ---------- Derrière la vitre ----------
   Le geste du reflet, debout cette fois : une grande vitre au milieu, Zeni d'un côté, son reflet de l'autre, qui fait tout en même
   temps. Des roches et des lueurs des deux côtés. L'étoile est derrière : seul le reflet peut la rejoindre, et la vitre redevient de l'eau */
JEUX.verre = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 780, 0.72, 1),
    M = 200 /* la vitre */,
    RZ = 20 * q,
    /* de = 1 : derrière la vitre. x est toujours compté du côté de Zeni */
    RO = [
      [148, 0.3, 37, 0],
      [50, 0.415, 38, 1],
      [150, 0.53, 38, 0],
      [50, 0.645, 38, 1],
      [150, 0.76, 36, 0],
    ].map(([x, y, r, de], i) => ({ x, y: y * H, r: r * q, de, i, l: 0 })),
    LU = [
      [52, 0.305, 0],
      [150, 0.415, 1],
      [50, 0.53, 1],
      [150, 0.645, 0],
      [52, 0.765, 1],
    ].map(([x, y, de], i) => ({ x, y: y * H, de, i, ok: 0, k: 0 })),
    E = { x: 112, y: H * 0.865 },
    vu = (e) => (e.de ? 2 * M - e.x : e.x) /* où on le voit */,
    fx = FX(),
    g = {
      z: { x: 104, y: H * 0.2, s: 1.18 * q, f: "n", r: 0 },
      star: { x: 2 * M - E.x, y: E.y, r: 17 * q, vie: 0.3 },
      gagne: false,
      presence: 1,
    },
    CH = Contour(V, RO, [], RZ * 0.86, (x, y) => x < 24 || x > M - 24 || y < H * 0.13 || y > H * 0.92);
  let but = null,
    ou = null,
    bosse = 0,
    manque = 0,
    fin = 0;
  const reste = () => LU.filter((e) => !e.ok);
  g.av = () => LU.length - reste().length + ":" + Math.floor(g.z.y / 50);
  g.bas = (d) => {
    /* on peut mener Zeni, ou son reflet : c'est pareil */
    but = { x: d.x > M ? 2 * M - d.x : d.x, y: d.y - 52 };
  };
  g.bouge = g.bas;
  g.haut = () => {
    but = null;
  };
  g.fixe = (c) => {
    for (const e of RO) {
      rocher(c, vu(e), e.y, e.r, e.r, e.de ? mix(p.a2, p.r, 0.55) : mix(p.r, p.t, 0.24), e.i + 4);
      if (e.de) coquille(c, vu(e) - 10 * q, e.y - 6 * q, 10 * q, "#ffe2c0", 0.4);
      else etoileMer(c, vu(e) + 8 * q, e.y - 8 * q, 10 * q, p.a, 0.4);
    }
  };
  const glisse = (z) => {
    for (const e of RO) {
      const a = z.x - e.x,
        b = z.y - e.y,
        l = Math.hypot(a, b) || 1;
      if (l >= e.r + RZ) continue;
      z.x = e.x + (a / l) * (e.r + RZ);
      z.y = e.y + (b / l) * (e.r + RZ);
      e.l = 1;
      ou = e;
    }
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    bosse = Math.max(0, bosse - dt * 1.6);
    manque = Math.max(0, manque - dt * 1.4);
    ou = null;
    const z = g.z;
    for (const e of LU) e.k = vers(e.k, e.ok, 5, dt);
    for (const e of RO) e.l = Math.max(0, e.l - dt * 2);
    if (fin) {
      /* leurs mains se touchent : la vitre n'était que de l'eau, et l'étoile la traverse */
      fin += dt;
      const u = doux((fin - 0.55) / 0.9);
      z.x = vers(z.x, 112, 4, dt);
      z.y = vers(z.y, E.y - 6 * q, 4, dt);
      z.r = vers(z.r, 0, 6, dt);
      z.f = fin < 0.6 ? "oh" : "ok";
      g.star.vie = vers(g.star.vie, 1, 5, dt);
      g.star.x = lerp(2 * M - E.x, z.x + 42 * q, u);
      g.star.y = E.y - Math.sin(u * PI) * 46 * q - 40 * q * u;
      if (fin > 1.6 && !g.gagne) {
        g.gagne = true;
        g.long = 1.3;
      }
      return;
    }
    g.star.vie = vers(g.star.vie, 0.3 + (0.6 * (LU.length - reste().length)) / LU.length, 4, dt);
    if (but) {
      const dx = cl(but.x, 26, M - 28) - z.x,
        dy = cl(but.y, H * 0.14, H * 0.9) - z.y,
        l = Math.hypot(dx, dy),
        m = Math.min(l, Math.min(185, l * 7) * dt),
        n = Math.max(1, Math.ceil(m / 5)),
        x0 = z.x,
        y0 = z.y;
      if (l > 0.5) {
        for (let i = 0; i < n; i++) {
          z.x = cl(z.x + ((dx / l) * m) / n, 26, M - 28);
          z.y += ((dy / l) * m) / n;
          glisse(z);
        }
        z.r = vers(z.r, cl(dx * 0.004, -0.3, 0.3), 5, dt);
      }
      /* il n'avance presque plus : il est vraiment contre une roche, d'un côté ou de l'autre */
      if (ou && l > 24 && Math.hypot(z.x - x0, z.y - y0) < m * 0.45) {
        if (bosse <= 0) Son.rebond();
        bosse = Math.max(bosse, 1);
      }
    } else {
      z.y += Math.sin(t * 1.5) * 3 * dt;
      z.r = vers(z.r, 0, 4, dt);
    }
    z.f = bosse > 0.5 ? "oups" : "n";
    for (const e of LU)
      if (!e.ok && Math.hypot(z.x - e.x, z.y - e.y) < 32 * q + 6) {
        e.ok = 1;
        Son.note(2 + LU.length - reste().length, 0.12);
        fx.pop(vu(e), e.y, 8, 90, 5);
        reagit(g, "ok", 0.9);
      }
    if (Math.hypot(z.x - E.x, z.y - E.y) < 38 * q) {
      if (reste().length) {
        if (!manque) Son.note(1, 0.05, 0.6);
        manque = 1;
      } else {
        fin = 0.01;
        Son.note(6, 0.14);
        Son.note(8, 0.08, 1.6);
        fx.pop(M, E.y, 14, 120, 5);
      }
    }
  };
  g.dessin = (c, t) => {
    const z = g.z,
      T0 = CALME ? 0 : t,
      pr = cl(g.presence),
      x2 = 2 * M - z.x,
      va = 1 - doux((fin - 0.35) / 1) /* la vitre qui s'en va */,
      B = H + (V.BL || 0);
    if (!SOLIDE) {
      /* derrière, l'eau est un peu plus pâle, et de longs reflets y glissent */
      c.save();
      c.globalAlpha *= pr * va;
      const gr = c.createLinearGradient(M, 0, M + 210, 0);
      gr.addColorStop(0, "rgba(226,236,255,.3)");
      gr.addColorStop(0.5, "rgba(206,220,255,.15)");
      gr.addColorStop(1, "rgba(206,220,255,0)");
      c.fillStyle = gr;
      c.fillRect(M, -V.BL, 210, B + V.BL);
      c.lineCap = "round";
      for (const [x, y, l, w] of [
        [M + 34, 0.2, 74, 8],
        [M + 54, 0.23, 40, 4],
        [M + 128, 0.4, 96, 10],
        [M + 152, 0.44, 46, 4],
        [M + 40, 0.63, 84, 9],
        [M + 132, 0.82, 60, 7],
      ]) {
        const d = Math.sin(T0 * 0.5 + x) * 7;
        c.beginPath();
        c.moveTo(x + d, H * y);
        c.lineTo(x + d - l * 0.34, H * y + l);
        c.lineWidth = w;
        c.strokeStyle = "rgba(255,255,255,.2)";
        c.stroke();
      }
      /* le bord de la vitre : une ligne d'eau, bien droite, qui frémit à peine */
      const y1 = CH ? E.y : 0;
      for (const [w, col, dx] of [
        [15, "rgba(214,228,255,.24)", 0],
        [4.6, "rgba(255,255,255,.9)", -2],
        [2, "rgba(150,176,240,.9)", 4],
      ]) {
        c.beginPath();
        for (let y = -V.BL; y <= B; y += 16)
          c.lineTo(M + dx + (fin ? Math.sin(y * 0.09 - fin * 22) * 13 * Math.exp(-Math.abs(y - y1) / 130) * cl(fin * 3) : 0) * (CALME ? 0.3 : 1), y);
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
      c.restore();
      /* le fil : ils bougent ensemble */
      c.save();
      c.globalAlpha *= pr * va;
      c.setLineDash([3, 9]);
      c.lineCap = "round";
      c.lineWidth = 3;
      c.strokeStyle = "rgba(255,255,255,.65)";
      c.beginPath();
      c.moveTo(z.x + 28 * q, z.y);
      c.lineTo(x2 - 28 * q, z.y);
      c.stroke();
      c.restore();
    }
    for (const e of RO)
      if (e.l > 0.05 && bosse > 0.05) {
        rond(c, vu(e), e.y, e.r + 5 + (1 - bosse) * 12);
        c.lineWidth = 4 * bosse;
        c.strokeStyle = al("#ffe08a", bosse * e.l);
        c.stroke();
      }
    for (const e of LU) {
      if (e.k > 0.97) continue;
      const u = manque > 0 ? 1 - manque : CALME ? 0.4 : (t * 0.6 + e.i * 0.33) % 1,
        y = e.y + Math.sin(T0 * 2 + e.i * 2) * 3;
      c.save();
      c.globalAlpha *= (1 - e.k) * pr;
      lueur(c, vu(e), y, (12 + e.k * 16) * q, "#ffe39a", 1);
      rond(c, vu(e), y, (18 + u * 16) * q);
      c.lineWidth = manque > 0 ? 4 : 2.6;
      c.strokeStyle = `rgba(255,236,170,${0.8 * (1 - u)})`;
      c.stroke();
      c.restore();
    }
    if (SOLIDE) return;
    /* une place pour la main du reflet, sous l'étoile, quand il ne reste qu'elle */
    if (!reste().length && !fin) {
      rond(c, 2 * M - E.x, E.y, (30 + (CALME ? 0 : 4 * Math.sin(t * 3.4))) * q);
      c.lineWidth = 3;
      c.strokeStyle = "rgba(255,240,196,.85)";
      c.stroke();
    }
    c.save();
    c.translate(2 * M, 0);
    c.scale(-1, 1);
    c.globalAlpha *= 0.86 * pr * va;
    if (va > 0.02) {
      halo(c, z.x, z.y, 70 * q, "#dfe9ff", 0.5);
      zeni(c, z.x, z.y, z.s, z._v || z.f, z.r);
      c.lineCap = "round";
      c.lineWidth = 2;
      c.strokeStyle = "rgba(255,255,255,.4)";
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        c.moveTo(z.x - 20 + i * 15, z.y - 24 * q);
        c.lineTo(z.x - 30 + i * 15, z.y + 22 * q);
      }
      c.stroke();
    }
    c.restore();
    fx.dessin(c);
  };
  g.indice = (k) => {
    if (fin) return null;
    const z = g.z,
      n = reste().sort((a, b) => a.i - b.i)[0] || E;
    CH.but(n.x, n.y);
    const b = Math.hypot(n.x - z.x, n.y - z.y) < 40 ? n : CH.suite(z.x, z.y, 74),
      u = doux((k - 0.2) / 0.5);
    if (but) {
      const l = Math.hypot(b.x - z.x, b.y - z.y) || 1,
        m = Math.min(l, 40);
      return { x: z.x + ((b.x - z.x) / l) * m, y: z.y + 52 + ((b.y - z.y) / l) * m, p: k > 0.12 && k < 0.92 ? 1 : 0 };
    }
    return { x: lerp(z.x, b.x, u), y: lerp(z.y + 8, b.y + 52, u), p: k > 0.14 && k < 0.82 ? 1 : 0 };
  };
  return g;
};

/* une grande lune de pierre : ses mers, et un croissant gravé */
const luneF = (c) => {
  rond(c, 0, 0, 104);
  chair(c, "#c9cdea", [-104, -104, 208, 208], {
    ly: 0.28,
    g: 0.6,
    f(c) {
      for (const [x, y, r] of [
        [-46, -40, 20],
        [38, -58, 13],
        [58, 20, 24],
        [-30, 52, 26],
        [-70, 18, 11],
        [8, -14, 10],
        [20, 66, 12],
      ]) {
        rond(c, x, y, r);
        c.fillStyle = "rgba(96,102,168,.28)";
        c.fill();
        c.beginPath();
        c.arc(x, y, r - 1.5, 0.2, 1.7);
        c.lineWidth = 2.4;
        c.strokeStyle = "rgba(255,255,255,.5)";
        c.stroke();
      }
      c.lineCap = "round";
      for (const [r, w, col] of [
        [90, 6, "rgba(84,88,160,.3)"],
        [88, 1.8, "rgba(255,255,255,.55)"],
      ]) {
        rond(c, 0, 0, r);
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
    },
  });
};
/* ---------- La porte de lune ----------
   Le geste de « La porte à deux » : deux lumières, une de chaque côté. On les tient, et on les accompagne le long de la porte, jusqu'en
   haut. Un fil les relie : aucune ne monte loin sans l'autre. Une seule main suffit, l'une après l'autre. Le grondement les secoue */
/* la deuxième porte : plus vieille, plus lourde. Une grande spirale de pierre, comme un coquillage d'un autre temps ; le cri passe par le sillon */
const spirale = (c, k0 = 0, k1 = 1) => {
  c.beginPath();
  for (let i = 0; i <= 90; i++) {
    const u = lerp(k0, k1, i / 90),
      a = -PI * 0.62 + u * TAU * 2.6,
      r = 90 * (1 - u) ** 0.78 + 5;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
};
const vieilleF = (c) => {
  rond(c, 0, 0, 104);
  chair(c, "#8b78bd", [-104, -104, 208, 208], {
    ly: 0.3,
    g: 0.5,
    f(c) {
      c.lineCap = "round";
      /* les côtes, d'un tour à l'autre */
      for (let i = 0; i < 46; i++) {
        const u = i / 46,
          a = -PI * 0.62 + u * TAU * 2.6,
          r = 90 * (1 - u) ** 0.78 + 5,
          l = 3 + 17 * (1 - u);
        c.beginPath();
        c.moveTo(Math.cos(a) * (r + l * 0.15), Math.sin(a) * (r + l * 0.15));
        c.quadraticCurveTo(
          Math.cos(a + 0.08) * (r + l * 0.7),
          Math.sin(a + 0.08) * (r + l * 0.7),
          Math.cos(a + 0.05) * (r + l),
          Math.sin(a + 0.05) * (r + l),
        );
        c.lineWidth = 1.5 + 3.5 * (1 - u);
        c.strokeStyle = "rgba(226,206,255,.2)";
        c.stroke();
      }
      spirale(c);
      c.lineWidth = 9;
      c.strokeStyle = "rgba(48,28,96,.5)";
      c.stroke();
      spirale(c);
      c.lineWidth = 4;
      c.strokeStyle = "rgba(34,16,74,.6)";
      c.stroke();
      rond(c, 0, 0, 99);
      c.lineWidth = 8;
      c.strokeStyle = "rgba(52,34,104,.34)";
      c.stroke();
    },
  });
};
/* un sceau : une pince de nacre, à cheval sur le bord de la porte et sur la roche. Il en saute un à chaque cran */
const sceauF = (col) => (c) => {
  c.beginPath();
  c.roundRect(-12, -23, 24, 46, 11);
  P(c, col, -23, 23, { b: [-12, -23, 24, 46] });
  for (const y of [-12, 12]) {
    rond(c, 0, y, 4.6);
    c.fillStyle = "rgba(60,34,90,.34)";
    c.fill();
    rond(c, -1, y - 1.2, 2.4);
    c.fillStyle = "rgba(255,255,255,.55)";
    c.fill();
  }
};
JEUX.tandem = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 780, 0.72, 1),
    fx = FX(),
    P0 = { x: 200, y: H * 0.425 },
    R = 104 * q,
    /* quelqu'un crie juste derrière : le bruit sort de la porte */
    GR = Gronde(V, { per: 3.1, pret: 0.9, fort: 0.9, x: P0.x, y: P0.y, r0: R * 0.9, rond: 1 }),
    RR = Math.min(R + 60 * q, 156),
    COL = ["#ffe0a0", "#ffb0c8"],
    lieu = (i, u) => {
      /* la première s'ouvre vers le haut ; la deuxième, en sens inverse : les doigts restent où ils sont, et redescendent */
      const a = lerp(PI / 2 - 0.62, -PI / 2 + 0.72, po ? 1 - u : u); /* au départ comme à l'arrivée, de la place pour deux pouces */
      return { x: P0.x + (i ? 1 : -1) * Math.cos(a) * RR, y: P0.y + Math.sin(a) * RR * 1.06, a };
    },
    C = [0, 1].map((i) => ({ i, u: 0, t: 0, m: 0, d: null, id: null, abs: 9, cran: 0 })),
    ECART = 0.17,
    g = {
      z: { x: 200, y: H * 0.87, s: 1.42, f: "n", r: 0 },
      star: { x: P0.x, y: P0.y, r: 17, vie: 0, voile: 1 },
      gagne: false,
      multi: 1,
      long: 2.15,
      part: 0,
      hum: "",
      motH: "max(68px, 9%)",
    },
    B2 = BOND(g, 0.9);
  let po = 0 /* 0 : la porte de lune ; 1 : l'autre, juste derrière */,
    pas = 0 /* la première s'est ouverte, on découvre la deuxième */,
    o1 = 0 /* de combien la première a roulé, une fois ouverte */,
    br = 0; /* le cri de la deuxième, de 1 à 0 : on tient bon, on n'avance plus */
  const SC = [
    [-0.12, 0, 0],
    [2.2, 0, 0],
    [4.1, 0, 0],
  ].map(([a]) => ({ a, t: 0 }));
  let L0 = [],
    n = 0 /* les crans de la porte */,
    ou = 0,
    choc = 0,
    fin = 0,
    en = 0 /* depuis quand ils entrent */,
    coups = 0,
    seul = 0;
  g.av = () => C.reduce((s, e) => s + Math.floor(e.u * 14), 0) + n * 40 + po * 200;
  g.bas = () => {};
  g.doigts = (L) => {
    L0 = L.map((d, i) => ({ ...d, id: d.id ?? i }));
  };
  /* chaque lumière garde le doigt qui l'a prise, par son numéro, où qu'il aille, jusqu'à ce qu'il se lève. Deux doigts trop proches que le
     téléphone confond, ou un doigt qu'il perd un instant : elle l'attend un peu avant de se croire lâchée */
  const tenues = (dt) => {
    for (const e of C) {
      e.d = L0.find((d) => d.id === e.id) || null;
      e.abs = e.d ? 0 : e.abs + dt;
      if (!e.d) e.id = null;
    }
    for (const d of L0) {
      if (C.some((e) => e.d === d)) continue;
      const m = C.filter((e) => !e.d)
        .map((e) => ({ e, l: Math.hypot(lieu(e.i, e.u).x - d.x, lieu(e.i, e.u).y - d.y) }))
        .sort((a, b) => a.l - b.l)[0];
      if (m && m.l < 88) {
        /* un gros pouce posé à côté : elle garde la même distance avec lui */
        const p = lieu(m.e.i, m.e.u);
        Object.assign(m.e, { d, id: d.id, abs: 0, dx: d.x - p.x, dy: d.y - p.y });
      }
    }
    /* à la souris : celle qu'on tient entraîne l'autre, en miroir */
    for (const e of C) {
      const a = C[1 - e.i];
      e.suit = SEULE && !e.d && a.d ? 1 : 0;
      if (e.suit) e.abs = 0;
    }
  };
  /* où en est un doigt le long de la glissière */
  const pres = (i, d) => {
    let b = 0,
      m = 1e9;
    for (let k = 0; k <= 40; k++) {
      const e = lieu(i, k / 40),
        l = Math.hypot(e.x - d.x, e.y - d.y);
      if (l < m) ((m = l), (b = k / 40));
    }
    return b;
  };
  g.fixe = (c) => {
    rocher(c, P0.x, P0.y + 6 * q, R * 1.24, R * 1.22, mix(p.r, p.t, 0.2), 8);
    rond(c, P0.x, P0.y, R * 1.06);
    c.fillStyle = "#170d3c";
    c.fill();
  };
  /* la porte de lune s'en va, et il y en a une autre */
  const autre = () => {
    po = 1;
    n = 0;
    ou = 0;
    pas = 0.001;
    for (const e of C) Object.assign(e, { u: 0, v: 0, cran: 0, bloque: 0, dx: 0, dy: 0 });
    GR.per = 3;
    GR.fort = 1.15;
    GR.repart(0.1);
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    GR.maj(dt, fin);
    br = Math.max(0, br - dt / 0.95);
    for (const e of SC) if (e.t) e.t += dt;
    if (pas && pas < 1.7) {
      const a = pas;
      pas += dt;
      o1 = doux((pas - 0.1) / 1.25);
      if (a < 0.75 && pas >= 0.75) {
        for (const e of SC) e.t = 0;
        reagit(g, "oh", 1);
        g.mot = T("Derrière, il y en avait une autre, bien plus vieille.");
      }
    }
    choc = Math.max(0, choc - dt * 2.4);
    if (GR.n > coups) {
      coups = GR.n;
      choc = Math.max(choc, po ? 1 : 0.8);
      const tiennent = C[0].abs < 0.4 && C[1].abs < 0.4;
      if (po && !fin) br = 1;
      if (!fin) reagit(g, po ? (tiennent ? "fort" : "oups") : "oh", po ? 0.9 : 0.5);
    }
    seul = 0;
    tenues(dt);
    /* presque arrivées toutes les deux : elles finissent toutes seules */
    const seules = Math.min(C[0].u, C[1].u) > 0.88;
    for (const e of C) {
      const a = C[1 - e.i],
        s = lieu(e.i, e.u),
        d = e.d,
        on = !fin && e.abs < 0.4,
        crie = po && br > 0.12,
        bruit = GR.touche(e, s.x, s.y);
      if (on && !e.t) {
        Son.note(e.i ? 4 : 2, 0.1, 0.9);
        fx.pop(s.x, s.y, 5, 60, 4);
      }
      e.t = on ? 1 : 0;
      e.m = vers(e.m, e.t, 11, dt);
      if (seules) {
        e.u = Math.min(1, e.u + 0.24 * dt);
        e.bloque = 0;
      } else if (crie || (pas && pas < 1.5)) {
        /* il crie juste derrière : tenue, elle recule à peine ; lâchée, elle retombe au dernier cran */
        e.bloque = 0;
        e.v = 0;
        if (crie) e.u = Math.max(Math.min(e.u, n / 3), e.u - dt * (on ? 0.05 : 0.34));
      } else if (on) {
        const b = Math.min(
          1,
          a.u + ECART,
          d ? Math.max(e.u, pres(e.i, d), pres(e.i, { x: d.x - e.dx, y: d.y - e.dy })) : e.suit ? Math.max(e.u, a.u) : e.u,
        );
        e.u += cl(b - e.u, 0, (po ? 0.27 : 0.21) * dt);
        e.bloque = e.u > a.u + ECART - 0.01 && e.u < 0.99;
      } else {
        e.bloque = 0;
        /* le bruit la secoue : elle glisse un peu, jamais plus bas que le dernier cran */
        if (!fin && e.u < 0.995 && bruit) e.v = 0.06;
        if (e.v > 0) {
          const m = Math.min(e.v, dt * 0.14);
          e.v -= m;
          e.u = Math.max(Math.min(e.u, n / 3), e.u - m);
        }
      }
      const cr = Math.floor(e.u * 9);
      if (cr > e.cran) Son.note(1 + (cr % 6) + e.i, 0.045, 0.5);
      e.cran = cr;
    }
    if (C[0].bloque || C[1].bloque) seul = 1;
    const bas = Math.min(C[0].u, C[1].u);
    if (!fin && Math.floor(bas * 3 + 0.01) > n) {
      n++;
      choc = 1;
      Son.sceau(po ? 1.1 : 1);
      Son.note(3 + n * 2, 0.1, 1.6);
      if (n >= 3) setTimeout(() => Son.roule(po ? 1.8 : 1.25, po), po ? 260 : 120);
      fx.pop(P0.x, P0.y, 12, 140, 5);
      reagit(g, "ok", 1);
      SC[n - 1].t = 0.001;
      if (n >= 3) po ? (fin = 0.001) : autre();
    }
    ou = vers(ou, fin ? 1 : (n + 0.7 * cl(bas * 3 - n)) * 0.085, fin ? (po ? 2.1 : 2.6) : 7, dt);
    if (g.gagne) return entre(dt, t);
    if (B2.on) return;
    g.star.vie = cl(fin ? 0.3 + fin : 0.1 + ou);
    g.star.y = P0.y + Math.sin(t * 1.5) * 3;
    g.z.y = H * 0.87 + Math.sin(t * 1.7) * 3;
    g.z.f = fin ? "ok" : C[0].t && C[1].t ? "fort" : po && GR.vient > 0.4 ? "inquiet" : "n";
    g.z.r = vers(g.z.r, C[0].t && C[1].t && !CALME ? Math.sin(t * 22) * 0.02 : 0, 12, dt);
    if (fin && (fin += dt) > 1.25) B2.go(V);
  };
  /* la porte est ouverte : ils entrent pour de vrai. Le noir grandit jusqu'à tout couvrir, et la glissade continue dedans */
  const Z1 = {},
    noir = () => doux((en - 0.45) / 1.35) ** 2 * (Math.hypot(200 - V.L, H * 0.62) + 60);
  const entre = (dt, t) => {
    g.hum = "inquiet";
    if (!en) Object.assign(Z1, { x: g.z.x, y: g.z.y, s: g.z.s, sx: g.star.x, sy: g.star.y, sr: g.star.r });
    en += dt;
    const u = doux((en - 0.15) / 1.5),
      v1 = CALME ? 0 : 1;
    g.z.x = lerp(Z1.x, P0.x - 30 * q, u);
    g.z.y = lerp(Z1.y, P0.y + 12 * q, u) + Math.sin(t * 1.7) * 3 * u;
    g.z.s = lerp(Z1.s, 1.2 * q + 0.1, u);
    g.z.f = en < 0.6 ? "ok" : en < 1.2 ? "oh" : "inquiet";
    /* elle se serre contre lui */
    g.star.x = lerp(Z1.sx, P0.x + 22 * q, u) + (en > 1.1 ? Math.sin(t * 37) * 1.2 * v1 : 0);
    g.star.y = lerp(Z1.sy, P0.y - 30 * q, u);
    g.star.r = lerp(Z1.sr, 14, u);
    if (en > 1.15 && coups < 999) {
      coups = 999;
      Son.criV(0.45);
    }
  };
  /* dedans : le noir, le bord de la porte qui passe autour d'eux, des grains de lumière qu'on dépasse, et un premier cri, au loin */
  const dedans = (c, t) => {
    const a = 1 - doux((g.part - 0.52) / 0.36),
      r = R * 1.06 + noir();
    if (a < 0.01 || SOLIDE) return;
    c.save();
    c.globalAlpha *= a;
    if (noir() > 0.5 && r < Math.hypot(200 - V.L, H * 0.62) + 40) {
      rond(c, P0.x, P0.y, r + 8 * (r / R));
      c.lineWidth = 17 * (r / R);
      c.strokeStyle = mix(p.r, p.t, 0.12);
      c.stroke();
      rond(c, P0.x, P0.y, r + 1);
      c.lineWidth = 3 * (r / R);
      c.strokeStyle = mix(p.r, p.t, 0.42);
      c.stroke();
    }
    c.fillStyle = "#0c0628";
    if (r > Math.hypot(200 - V.L, H * 0.62) + 40) c.fillRect(V.L - 90, -H * 0.4, V.R - V.L + 180, H * 3.6);
    else {
      rond(c, P0.x, P0.y, r);
      c.fill();
    }
    if (en > 0.7) {
      const k = cl((en - 0.7) * 1.6) * (1 - cl(g.part * 2.4)),
        w = cl((en - 1.15) / 1.7);
      halo(c, P0.x, P0.y, 250 * q, "#ff5f86", 0.34 * Math.sin(w * PI) * k);
      c.fillStyle = "#cfd8ff";
      for (let i = 0; i < 26; i++) {
        const z = CALME ? rnd(i) : (rnd(i) + (en - 0.7) * (0.35 + 0.3 * rnd(i + 40))) % 1,
          b = rnd(i + 9) * TAU,
          l = 30 + z * z * r;
        if (l > r) continue;
        c.globalAlpha = 0.55 * a * k * Math.sin(z * PI);
        rond(c, P0.x + Math.cos(b) * l, P0.y + Math.sin(b) * l, 0.8 + 2 * z);
        c.fill();
      }
    }
    c.restore();
  };
  g.dessin = (c, t) => {
    if (en > 1.9) return dedans(c, t);
    const T0 = CALME ? 0 : t,
      tr = CALME ? 0 : choc * 4 * Math.sin(choc * 15);
    c.save();
    rond(c, P0.x, P0.y, R * 1.06);
    c.clip();
    if (!SOLIDE) {
      /* derrière, il fait noir, et ça crie : une lueur rouge passe par l'ouverture à chaque coup */
      c.fillStyle = "#0c0628";
      c.fillRect(P0.x - R * 1.1, P0.y - R * 1.1, R * 2.2, R * 2.2);
      halo(c, P0.x, P0.y, R * 1.25, "#ff5f86", (fin ? 0.22 : 0.16) + 0.6 * Math.min(1, choc) * (n < 3 ? 1 : 0.4));
    }
    /* la deuxième, un peu plus au fond. Elle roule de l'autre côté, lentement */
    if (po && !(SOLIDE && ou > 0.6)) {
      const k = (R / 100) * lerp(0.9, 0.97, o1);
      c.save();
      c.translate(P0.x - ou * R * 2.2 + tr, P0.y + (fin ? 0 : tr * 0.4));
      c.rotate(-ou * 2.2);
      c.scale(k, k);
      peau(c, "vieillep", "#8b78bd", [-106, -106, 212, 212], vieilleF);
      if (!SOLIDE) {
        /* le cri passe par le sillon : il rougit quand il arrive, puis il éclate */
        const v = Math.max(0.55 * GR.vient, br, 0.12);
        c.lineCap = "round";
        for (const [w, a, col] of [
          [15, 0.24, "#ff5f86"],
          [5, 0.85, "#ff9db4"],
        ]) {
          spirale(c);
          c.lineWidth = w;
          c.strokeStyle = al(col, a * v);
          c.stroke();
        }
        halo(c, 0, 0, 100, "#ffc9e4", 0.08 + 0.2 * Math.min(C[0].m, C[1].m));
      }
      c.restore();
      if (!SOLIDE) {
        /* l'ombre de l'embrasure, tout autour */
        rond(c, P0.x, P0.y, R * 1.01);
        c.lineWidth = 11 * q;
        c.strokeStyle = "rgba(12,6,40,.5)";
        c.stroke();
        if (o1 < 1) {
          c.fillStyle = `rgba(12,6,40,${0.7 * (1 - o1)})`;
          c.fillRect(P0.x - R * 1.1, P0.y - R * 1.1, R * 2.2, R * 2.2);
        }
      }
    }
    /* la première roule sur le côté, comme une lune qui se couche */
    const o = po ? lerp(0.24, 1, o1) : ou;
    if (o < 1 && !(SOLIDE && (po || ou > 0.6))) {
      c.save();
      c.translate(P0.x + o * R * 2.2 + tr * (po ? 0 : 1), P0.y + (po ? 0 : tr * 0.3));
      c.rotate(o * 2.2);
      c.scale(R / 100, R / 100);
      peau(c, "lunep", "#c9cdea", [-106, -106, 212, 212], luneF);
      if (!SOLIDE) halo(c, 0, 0, 96, "#fff3d0", 0.16 + 0.3 * Math.min(C[0].m, C[1].m));
      c.restore();
    }
    c.restore();
    /* les trois sceaux ; à la deuxième porte, ils se referment d'abord sous nos yeux : elle est scellée, elle aussi */
    for (const e of SC) {
      const ap = po ? doux((pas - 0.75 - SC.indexOf(e) * 0.16) / 0.3) : 1,
        w = e.t ? cl(e.t / 0.7) : 0;
      if (SOLIDE || w >= 1 || ap < 0.02 || (po && pas < 0.75)) continue;
      c.save();
      c.globalAlpha *= (1 - w * w) * Math.min(1, ap * 2);
      c.translate(P0.x + Math.cos(e.a) * R * (1.06 + 0.5 * w), P0.y + Math.sin(e.a) * R * (1.06 + 0.5 * w) + 60 * w * w * q);
      c.rotate(e.a + PI / 2 + PI / 2 + w * 2.4);
      const k = q * (po ? 1.12 : 0.96) * (1 + 0.5 * (1 - ap));
      c.scale(k, k);
      peau(c, po ? "sceau2" : "sceau1", po ? "#d99a72" : "#e9dcf6", [-14, -25, 28, 50], sceauF(po ? "#d99a72" : "#e9dcf6"));
      c.restore();
    }
    const vis = fin ? cl(1 - fin * 1.5) : 1;
    if (vis > 0.02) {
      c.save();
      c.globalAlpha *= vis;
      /* les deux glissières, et leur bout tout en haut */
      c.lineCap = "round";
      for (const e of C) {
        for (const [u0, u1, w, col] of [
          [0, 1, 13, "rgba(16,12,66,.42)"],
          [0, 1, 3, "rgba(255,255,255,.5)"],
          [0, e.u, 7, al(COL[e.i], 0.85)],
        ]) {
          if (u1 - u0 < 0.01) continue;
          c.beginPath();
          for (let k = 0; k <= 24; k++) {
            const s = lieu(e.i, lerp(u0, u1, k / 24));
            c.lineTo(s.x, s.y);
          }
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke();
        }
        for (let k = 1; k <= 3; k++) {
          const s = lieu(e.i, k / 3);
          perle(c, s.x, s.y, k === 3 ? 8 : 5.4, k <= n ? "#ffe39a" : "#93a4d8");
        }
      }
      /* le fil : il se tend quand l'une a trop d'avance */
      const [A, B] = C.map((e) => lieu(e.i, e.u)),
        te = cl(Math.abs(C[0].u - C[1].u) / ECART);
      c.beginPath();
      c.moveTo(A.x, A.y);
      const ly = Math.max(A.y, B.y) + (1 - te) * 46 * q;
      c.quadraticCurveTo(200, ly + (A.y + B.y) * 0 + 8, B.x, B.y);
      c.lineWidth = 3 + te;
      c.strokeStyle = al(mix("#dfe6ff", "#ffb48a", te), 0.75);
      c.stroke();
      for (const e of C) {
        const s = lieu(e.i, e.u),
          tb = CALME ? 0 : Math.sin(t * 30 + e.i) * (e.bloque ? 1.4 : po ? 3 * br : 0),
          ap = !e.t ? 0.5 + 0.5 * Math.sin(T0 * 3.4) : 0;
        halo(c, s.x, s.y, 78 * q, COL[e.i], 0.45 + 0.45 * e.m);
        c.save();
        c.translate(s.x + tb, s.y);
        coquille(c, 0, 8, 27 + 3 * e.m, mix(COL[e.i], "#8f96d0", 0.3 * (1 - Math.round(e.m * 8) / 8)), 0);
        c.restore();
        rond(c, s.x, s.y, (e.t ? 46 : 38 + ap * 7) * (e.bloque ? 1.05 : 1));
        c.lineWidth = 3.2;
        c.strokeStyle = e.t ? al(e.bloque ? "#ffb48a" : COL[e.i], 0.9) : `rgba(255,255,255,${0.85 - ap * 0.4})`;
        c.stroke();
        /* le cri : on garde les doigts posés, et le rond se remplit */
        if (po && !fin && br > 0.05 && !SOLIDE) rondPlein(c, s.x, s.y, 46, e.t ? cl((1 - br) / 0.88) : 0, cl(br * 6));
        /* par où l'accompagner */
        if (!e.bloque && e.u < 0.97 && !(br > 0.12 && po))
          for (let k = 1; k <= 2; k++) {
            const w = CALME ? 0.5 : (t * 0.8 + k * 0.5) % 1,
              h = lieu(e.i, Math.min(1, e.u + 0.12 + 0.07 * w + 0.05 * (k - 1))),
              h2 = lieu(e.i, Math.min(1, e.u + 0.13 + 0.07 * w + 0.05 * (k - 1))),
              r = Math.atan2(h2.y - h.y, h2.x - h.x);
            c.save();
            c.translate(h.x, h.y);
            c.rotate(r);
            c.globalAlpha *= Math.sin(w * PI) * 0.9;
            c.beginPath();
            c.moveTo(-6, -8);
            c.lineTo(3, 0);
            c.lineTo(-6, 8);
            c.lineJoin = "round";
            c.lineWidth = 4;
            c.strokeStyle = "#fff2c4";
            c.stroke();
            c.restore();
          }
      }
      c.restore();
    }
    fx.dessin(c);
    if (en > 0) dedans(c, t);
  };
  /* celle qui attend l'autre : une main montre l'autre */
  let lg = 0;
  g.avant = (c, t) => {
    if (en < 0.5) GR.dessin(c);
    lg = seul ? lg + 1 / 60 : 0;
    if (lg > 0.7 && !fin) {
      const e = C[0].bloque ? C[1] : C[0];
      if (e.t) return;
      const s = lieu(e.i, e.u);
      doigt(c, s.x, s.y + 4, CALME ? 1 : cl(0.5 + Math.sin(t * 4)), cl((lg - 0.7) * 3));
    }
  };
  g.indices = (k) => {
    if (fin || (pas && pas < 1.5)) return [];
    /* pendant le cri, les mains restent posées */
    if (po && br > 0.12) return C.map((e) => ({ x: lieu(e.i, e.u).x, y: lieu(e.i, e.u).y + 4, s: e.i ? 1 : -1, p: 1, q: cl((1 - br) / 0.88) }));
    const u = doux((k - 0.24) / 0.5) * 0.3,
      b = Math.min(C[0].u, C[1].u);
    return C.map((e) => {
      const s = lieu(e.i, Math.min(1, b + u));
      return { x: s.x, y: s.y + 4, s: e.i ? 1 : -1, p: k > 0.14 && k < 0.86 ? 1 : 0 };
    });
  };
  return g;
};

/* ---------- Consoler l'étoile ----------
   Le geste de la caresse, pour elle cette fois. Tout le long, c'est elle qui rassurait Zeni ; ici elle tremble, et c'est son tour. On la
   frotte doucement ; quand le grondement passe, une main posée sur elle suffit à la garder au calme */
JEUX.consoler = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 780, 0.72, 1.06),
    fx = FX(),
    FR = Frotte(),
    AI = Rare({ vain: 9, calme: 5, long: 25 }),
    /* derrière la porte, il fait noir. Le cri vient de loin devant, toujours du même endroit : là où sera l'ombre, et le Vacarme au niveau 100.
       Trois haltes, de plus en plus près : où est l'étoile, où est Zeni, et la lueur du cri, qui grandit sur place (sa taille, sa force entre deux
       cris). À la dernière, l'ombre se dessine sur la paroi, une seule fois : toute pâle d'abord, le temps de deviner quelqu'un ; puis elle fonce à chaque
       cri, et elle repâlit. Rien ne change de côté, rien ne bouge avec nous */
    OY = OMBRE_V.Y(H, 0, OMBRE_V.r(H), OMBRE_V.y(H)),
    HA = [
      { s: [222, 0.765], z: [90, 0.865], o: [40 * q, 0.3] },
      { s: [258, 0.722], z: [126, 0.822], o: [72 * q, 0.36] },
      { s: [238, 0.68], z: [106, 0.78], o: [OMBRE_V.R(H, 0, OMBRE_V.r(H)), OMBRE_V.a] },
    ],
    S = { x: HA[0].s[0], y: H * HA[0].s[1] },
    R = 46 * q,
    g = {
      z: { x: HA[0].z[0], y: H * HA[0].z[1], s: 1.5 * q, f: "inquiet", r: 0 },
      star: { x: S.x, y: S.y, r: R, vie: 0.22 },
      gagne: false,
      presence: 1,
      part: 0,
      /* en route vers le dernier gardien, son sourire s'en va : l'ombre est là */
      get hum() {
        return g.part > 0.42 ? "inquiet" : "";
      },
      tend: 0.05,
      garde: [
        [40, H * 0.5, 340, H * 0.98],
        [90, OY - 70 * q, 310, OY + 70 * q],
      ],
    },
    Z0 = { ...g.z };
  const GR = Gronde(V, { x: 200, y: OMBRE_V.y(H), r0: OMBRE_V.r(H), rond: 1, per: 3.3, pret: 1.1, fort: 0.6 }),
    /* ce qui flotte dans l'eau vient vers nous et nous dépasse quand on avance */
    PL = Array.from({ length: 26 }, (_, i) => ({ a: rnd(i * 7 + 3) * TAU, u: rnd(i * 5 + 1), v: 0.7 + rnd(i * 3 + 2) * 0.6 }));
  let but = null,
    ha = 0 /* la halte où ils sont */,
    va = 1 /* de 0 à 1, ils avancent jusqu'à elle */,
    att = 0,
    coups = 0,
    c2 = 0,
    cr = 0 /* le dernier coup, de 1 à 0 */,
    om = 0 /* la force de la lueur */,
    si = 0 /* l'ombre, sur la paroi du fond */,
    l = 0 /* son calme */,
    lv = 0,
    n = 0,
    bu = 0.2,
    sous = 9 /* depuis quand une main l'a touchée */,
    peur = 0,
    su = 0 /* Zeni sursaute : le premier cri devant l'ombre */,
    zy = g.z.y,
    fin = 0;
  const la = (d) => d && Math.hypot(d.x - S.x, d.y - S.y) < 92 * q;
  g.av = () => Math.floor(l * 12);
  g.bas = (d) => {
    but = d;
    if (la(d)) sous = 0;
  };
  g.haut = () => {
    but = null;
  };
  g.bouge = (d) => {
    if (!but) return g.bas(d);
    const v = Math.hypot(d.x - but.x, d.y - but.y);
    but = d;
    if (!la(d) || fin || va < 1 || att) return;
    /* devant l'ombre, elle ne se rassure pas tout à fait avant d'avoir tenu bon pendant un cri */
    const m = Math.max(0, Math.min(v / 1100, bu, 1 - l, (ha + 1) / 3 - l + (ha === 2 && (coups === c2 || cr > 0.5) ? -0.05 : 0.002))),
      a = Math.floor(l * 9);
    bu -= m;
    l += m;
    if (Math.floor(l * 9) > a) Son.note(2 + (Math.floor(l * 9) % 6), 0.055, 0.9);
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    FR.maj(dt, la(but) ? but : null);
    GR.maj(dt, fin);
    AI.maj(dt, but, va >= 1 && !att && !fin);
    bu = Math.min(0.2, bu + dt * 0.125);
    sous = la(but) ? 0 : sous + dt;
    peur = Math.max(0, peur - dt * 0.9);
    const v1 = CALME ? 0 : 1,
      e = g.star,
      z = g.z;
    /* chaque coup éclaire le fond, un instant : quelqu'un d'immense est là, les bras levés */
    if (GR.n > coups) {
      coups = GR.n;
      cr = 1;
      if (ha === 2) su = 1;
    }
    cr = Math.max(0, cr - dt / 1.7);
    const b0 = HA[ha].o[1];
    om = vers(om, fin ? OMBRE_V.a : b0 + (1 - b0) * Math.min(1, (1 - cr) * 7) * cr, CALME ? 3 : 7, dt);
    /* l'ombre se lève en douceur, pâle, avant le moindre cri */
    if (ha === 2 && va > 0.7) si = Math.min(1, si + dt / 1.3);
    su = Math.max(0, su - dt / 0.42);
    g.tend = 0.05 + 0.05 * ha;
    /* plus calme, elle peut avancer : ils nagent ensemble jusqu'à la halte suivante, un peu plus près du cri */
    if (att && (att -= dt) <= 0) {
      att = 0;
      AI.bien();
      ha++;
      va = 0;
      GR.per = ha === 1 ? 3 : 2.8;
      GR.fort = ha === 1 ? 0.8 : 1;
      if (ha === 2) {
        /* tout près, l'ombre d'abord : le cri ne vient que plus de deux secondes après l'arrivée */
        GR.repart(-GR.per + 1.7 + 2.3);
        c2 = coups = GR.n;
      }
    }
    if (va < 1) {
      va = Math.min(1, va + dt / 1.7);
      if (!CALME) for (const e of PL) if ((e.u += dt * e.v * 1.5 * Math.sin(va * PI)) > 1) e.u -= 1;
      const A = HA[ha - 1],
        F = HA[ha],
        u = doux(va),
        w = doux(va * 1.12 - 0.12);
      S.x = lerp(A.s[0], F.s[0], u);
      S.y = lerp(A.s[1], F.s[1], u) * H;
      Z0.x = lerp(A.z[0], F.z[0], w);
      Z0.y = lerp(A.z[1], F.z[1], w) * H;
      if (va >= 1) {
        /* si près, elle a peur de nouveau */
        peur = 0.9;
        parleE("peur", 0.04);
      }
    }
    if (!fin && va >= 1 && GR.passe(S.x, S.y)) {
      /* seule, elle a peur de nouveau ; avec une main sur elle, elle tient bon */
      const seule = sous > 0.45;
      peur = seule ? 1 : 0.35;
      if (seule) l = Math.max(n / 3, l - 0.12);
      else Son.note(4, 0.06, 1);
      if (seule) parleE("peur", 0.04);
      reagit(g, seule ? "oups" : "fort", 0.6);
    }
    if (Math.floor(l * 3 + 0.004) > n) {
      n++;
      Son.note(3 + n * 2, 0.11, 1.5);
      fx.pop(S.x, S.y, 9, 110, 5);
      if (n < 3) {
        reagit(g, "ok", 1);
        att = 0.7;
      } else {
        fin = 0.001;
        parleE("douce", 0.09);
      }
    }
    lv = vers(lv, l, 5, dt);
    if (fin) {
      /* elle s'étire, elle fait un tour, et elle vient se poser contre lui */
      fin += dt;
      const u = doux((fin - 0.5) / 1.5),
        x1 = Z0.x + 44 * q,
        y1 = Z0.y - 78 * q;
      e.x = lerp(S.x, x1, u) + Math.sin(u * PI) * 62 * v1;
      e.y = lerp(S.y, y1, u) - Math.sin(u * PI) * 40;
      e.r = lerp(R * (1 + 0.16 * Math.sin(cl(fin * 2) * PI)), 17, u);
      e.vie = 1;
      z.f = fin < 0.6 ? "oh" : "ok";
      zy = z.y = Z0.y - Math.abs(Math.sin(cl((fin - 1.7) / 0.6) * PI)) * 14;
      if (fin > 2.3 && !g.gagne) {
        g.gagne = true;
        g.long = 1.4;
      }
      return;
    }
    /* à chaque halte, elle tremble plus fort, tant qu'on ne l'a pas rassurée */
    const ici = va < 1 || att ? 1 : cl(lv * 3 - ha),
      tr = (1 - ici) * (1.2 + 0.9 * ha) + peur * (3 + 1.3 * ha);
    e.x = S.x + Math.sin(t * 37) * tr * v1;
    e.y = S.y + Math.cos(t * 31) * tr * 0.8 * v1 + Math.sin(t * 1.5) * 3 * lv;
    e.r = R * (0.84 + 0.05 * lv + 0.11 * ici - 0.1 * peur) * (1 - 0.16 * Math.sin(va * PI));
    e.vie = cl(0.2 + 0.4 * lv + 0.34 * ici - 0.12 * peur);
    /* Zeni s'approche d'elle à mesure qu'elle se calme */
    const pres = va < 1 ? 14 : 3;
    z.x = vers(z.x, Z0.x + 26 * ici * q, va < 1 ? 14 : 2, dt);
    zy = vers(zy, Z0.y - 24 * ici * q + Math.sin(t * 1.7) * 3, pres, dt);
    z.y = zy - Math.sin(su * PI) * 13 * q * v1;
    z.r = vers(z.r, va < 1 ? 0.12 * Math.sin(va * PI) : 0, 6, dt);
    /* il voit l'ombre se lever : il s'inquiète, et il ne sourit plus tant qu'elle n'a pas crié */
    z.f = su > 0 ? "peur" : om > 0.55 ? "oh" : ici > 0.6 && (ha < 2 || coups > c2) ? "n" : "inquiet";
  };
  g.dessin = (c, t) => {
    const e = g.star,
      r = 88 * q,
      pr = cl(g.presence);
    if (!SOLIDE) {
      /* le noir : on descend dedans, et il continue jusqu'au dernier gardien (SCENES.vacarme) */
      c.fillStyle = `rgba(10,5,38,${NOIR_FOND * (g.part ? 1 : pr)})`;
      c.fillRect(V.L - 90, -H * 1.4, V.R - V.L + 180, H * 2.8);
      const A = HA[Math.max(0, ha - 1)].o,
        F = HA[ha].o,
        u = va < 1 ? doux(va) : 1;
      /* la lueur ne se promène pas : on s'en approche, alors elle grandit */
      ombreVacarme(c, 200, OY, lerp(A[0], F[0], u), om * (g.part ? 1 : pr), t, doux(si));
      const f = va < 1 ? Math.sin(va * PI) * pr : 0;
      if (f > 0.02 && !CALME) {
        c.lineCap = "round";
        for (const e of PL) {
          const d = 50 + e.u * e.u * H * 0.8,
            l = 5 + e.u * 26 * f;
          c.beginPath();
          c.moveTo(200 + Math.cos(e.a) * d, OY + Math.sin(e.a) * d);
          c.lineTo(200 + Math.cos(e.a) * (d + l), OY + Math.sin(e.a) * (d + l));
          c.lineWidth = 0.8 + 2.4 * e.u;
          c.strokeStyle = `rgba(214,206,255,${0.42 * f * cl(e.u * 4) * cl((1 - e.u) * 5)})`;
          c.stroke();
        }
      }
    }
    /* quand elle s'en va avec Zeni, sa lumière part avec elle */
    halo(c, e.x, e.y, (120 + 90 * lv) * q, "#fff0b4", (0.25 + 0.5 * lv) * (1 - doux(g.part / 0.4)));
    if (!fin && !SOLIDE && pr > 0.02) {
      c.save();
      c.globalAlpha *= pr;
      /* tout autour d'elle, où en est son calme : le doigt ne le cache pas */
      const a = CALME ? 0.4 : 0.5 + 0.5 * Math.sin(t * 2.2);
      c.lineCap = "round";
      c.lineWidth = 6;
      c.strokeStyle = `rgba(255,244,206,${la(but) ? 0.34 : 0.14 + 0.2 * a})`;
      rond(c, S.x, S.y, r);
      c.stroke();
      if (lv > 0.01) {
        c.lineWidth = 7.5;
        c.strokeStyle = "#ffe08a";
        c.beginPath();
        c.arc(S.x, S.y, r, -PI / 2, -PI / 2 + TAU * lv);
        c.stroke();
      }
      for (let i = 1; i < 3; i++) {
        const w = -PI / 2 + (TAU * i) / 3;
        perle(c, S.x + Math.cos(w) * r, S.y + Math.sin(w) * r, 5.6, i <= n ? "#ffe39a" : "#93a4d8");
      }
      c.restore();
    }
    if (but && la(but)) halo(c, but.x, but.y, 44, "#ffffff", 0.35);
  };
  g.glisse = (c) => {
    c.save();
    c.globalAlpha *= cl(g.presence);
    GR.dessin(c);
    c.restore();
  };
  g.avant = (c, t) => {
    GR.dessin(c);
    /* sa main la protège : le bruit s'arrête sur un petit dôme de lumière */
    const f = fin ? 0 : GR.force(S.x, S.y, 0.7);
    if (f > 0.02 && sous < 0.6) {
      c.beginPath();
      const b = Math.atan2(GR.Y - S.y, GR.X - S.x); /* du côté d'où il vient */
      c.arc(S.x, S.y, 74 * q, b - PI * 0.38, b + PI * 0.38);
      c.lineCap = "round";
      c.lineWidth = 7 * f + 1;
      c.strokeStyle = `rgba(255,240,196,${0.85 * f})`;
      c.stroke();
    }
    FR.dessin(c, t);
    fx.dessin(c);
  };
  g.presse = () => g.av() < 2;
  /* aux haltes suivantes, on sait déjà : la main ne revient que si on ne fait rien */
  g.demo = () => ha > 0 && AI.cache();
  g.indice = (k) => (fin || g.gagne || va < 1 || att ? null : FR.main(k, [{ x: S.x, y: S.y }], 46 * q));
  return g;
};
