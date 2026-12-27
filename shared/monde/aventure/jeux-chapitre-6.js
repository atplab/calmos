/* Aventure, les jeux nouveaux du chapitre 6, la lagune des reflets : le reflet, une seule goutte, sans renverser */

/* Le reflet : Zeni en haut, son reflet en bas, reliés par un fil. Des lueurs attendent : l'une devant Zeni, les autres dans l'eau du
   reflet, et c'est lui qui les attrape. On touche en haut ou en bas, au choix : celui des deux qu'on touche vient sous le doigt.
   o.encre : l'encre cache tout ce qui est au-dessus ; seul le reflet montre les roches. Du côté de Zeni, des coraux brillent, et le
   reflet ne les montre pas. Une fois toutes prises, les lueurs traversent la surface et se rallument plus haut, pour le retour */
JEUX.reflet = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    EN = !!o.encre,
    q = cl(H / 780, 0.72, 1),
    S = H * 0.49 /* la surface */,
    RZ = 22 * q,
    /* [x, distance à la surface, rayon], en haut et en bas */
    HA = (
      EN
        ? [
            [108, 60, 35],
            [208, 262, 60],
            [308, 60, 35],
          ]
        : [
            [136, 198, 68],
            [122, 320, 84],
          ]
    ).map(([x, d, r]) => ({ x, y: S - d * q, r: r * q })),
    BA = EN ? [] : [{ x: 262, y: S + 56 * q, r: 54 * q }],
    /* les coraux du vrai : on ne les voit que du côté de Zeni */
    CV = EN
      ? [
          [26, 148, 22, "#ff9d8a"],
          [208, 122, 14, "#ffb48c"],
          [298, 236, 18, "#ff8fb8"],
          [386, 156, 21, "#ff9d8a"],
        ].map(([x, d, r, col], i) => ({ x, y: S - d * q, r: r * q, col, i, v: 1 }))
      : [],
    E = { x: EN ? 46 : 42, y: S - (EN ? 208 : 164) * q },
    /* les lueurs : bas = seul le reflet peut l'attraper */
    LU = (
      EN
        ? [
            [122, 168, 1],
            [208, 56, 1],
            [292, 168, 1],
            [352, 92, 1],
          ]
        : [
            [170, 62, 1],
            [210, 138, 0],
            [262, 180, 1],
            [336, 236, 0],
            [342, 62, 1],
          ]
    ).map(([x, d, bas], i) => ({ x, y: S - d * q, bas, i, ok: 0, k: 0 })),
    /* où elles se rallument, au-dessus, pour le chemin du retour */
    RT = [
      [112, 244],
      [164, 168],
      [264, 168],
      [348, 236],
    ].map(([x, d]) => ({ x, y: S - d * q })),
    fx = FX(),
    g = {
      z: { x: EN ? 46 : 92, y: S - 70 * q, s: 1.3 * q, f: "n", r: 0 },
      star: { x: E.x, y: E.y, r: 16, vie: 0.25 },
      gagne: false,
      presence: 1,
    },
    miroir = (y) => 2 * S - y,
    LIM = 48 * q;
  let but = null,
    heurt = 0,
    qui = 0,
    ou = null /* la roche touchée */,
    bosse = 0,
    fin = 0,
    sx = 0,
    sy = 0,
    manque = 0,
    re = 0; /* 0 : l'aller ; de 0 à 1 : elles remontent ; 1 : le retour */
  const CH = EN ? Contour(V, [...HA, ...CV], [], RZ * 0.84, (x, y) => x < 27 || x > 373 || y > S - LIM + 6 || y < H * 0.12) : null;
  const reste = () => LU.filter((e) => !e.ok);
  g.av = () => (re ? 10 : 0) + LU.length - reste().length + ":" + Math.floor(g.z.x / 60);
  g.bas = (d) => {
    but = { x: d.x, y: d.y > S + 10 ? miroir(d.y) + 54 : d.y - 54 };
  };
  g.bouge = g.bas;
  g.haut = () => {
    but = null;
  };
  g.fixe = (c) => {
    /* l'eau du reflet, un peu plus sombre */
    if (!SOLIDE && !EN)
      for (const e of HA) {
        rocher(c, e.x, e.y, e.r, e.r, mix(p.r, p.t, 0.22), e.x);
      }
    else if (!EN) for (const e of HA) rocher(c, e.x, e.y, e.r, e.r, p.r, e.x);
    if (!EN) {
      corail(c, 152, HA[0].y + HA[0].r * 0.86, 30 * q, p.a, 4, 6, PI);
      anemone(c, 196, HA[0].y - 26 * q, 11, "#ffd0a0", 0, 3);
    }
    for (const e of BA) {
      rocher(c, e.x, e.y, e.r, e.r, mix(p.a, p.r, 0.4), e.x);
      etoileMer(c, e.x - 16 * q, e.y + 12 * q, 11, p.a2, 0.4);
      coquille(c, e.x + 20 * q, e.y - 14 * q, 10, "#ffe2c0", 0.4);
    }
  };
  /* une roche arrête Zeni, ou son reflet */
  const glisse = (z, L, bas) => {
    for (const e of L) {
      const y = bas ? miroir(z.y) : z.y,
        a = z.x - e.x,
        b = y - e.y,
        l = Math.hypot(a, b) || 1;
      if (l >= e.r + RZ) continue;
      z.x = e.x + (a / l) * (e.r + RZ);
      const y2 = e.y + (b / l) * (e.r + RZ);
      z.y = bas ? miroir(y2) : y2;
      /* dans l'encre, on glisse le long sans rien sentir ; seul un vrai choc compte */
      if (EN && -(sx * a + sy * b) / l < 0.62) continue;
      heurt = bas ? 2 : 1;
      ou = e;
    }
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    bosse = Math.max(0, bosse - dt * 1.5);
    manque = Math.max(0, manque - dt * 1.4);
    heurt = 0;
    const z = g.z;
    for (const e of LU) e.k = vers(e.k, e.ok, 5, dt);
    const pris = (LU.length - reste().length) / LU.length;
    g.star.vie = vers(g.star.vie, 0.25 + 0.75 * (EN ? (re ? 0.4 + 0.6 * (re < 1 ? 0 : pris) : 0.4 * pris) : pris), 4, dt);
    /* toutes prises au bout de l'aller : elles traversent la surface et vont l'attendre plus haut */
    if (EN && !re && !reste().length) {
      re = 0.001;
      reagit(g, "oh", 1.2);
    }
    if (re > 0 && re < 1) {
      const a = re;
      re = Math.min(1, re + dt / 1.9);
      LU.forEach((e, i) => {
        const u = 0.2 + (LU.length - 1 - i) * 0.2;
        if (a < u && re >= u) {
          Son.note(6 - i, 0.1);
          fx.pop(e.x, miroir(e.y), 6, 60, 4);
        }
      });
      if (re >= 1)
        LU.forEach((e, i) => {
          Object.assign(e, { x: RT[i].x, y: RT[i].y, bas: 0, ok: 0, k: 0, i: LU.length - 1 - i });
          fx.pop(e.x, e.y, 7, 70, 4);
        });
    }
    if (fin) {
      fin += dt;
      z.x = vers(z.x, E.x + 44 * q, 5, dt);
      z.y = vers(z.y, E.y + (EN ? 8 : 34) * q, 5, dt);
      z.r = vers(z.r, 0, 6, dt);
      z.f = "ok";
      if (fin > 0.55 && !g.gagne) {
        g.gagne = true;
        g.long = 1.5;
      }
      return;
    }
    if (but) {
      const dx = cl(but.x, 28, 372) - z.x,
        dy = cl(but.y, H * 0.13, S - LIM) - z.y,
        l = Math.hypot(dx, dy),
        m = Math.min(l, Math.min(EN ? 215 : 280, l * 7) * dt) * (ou && ou.v && bosse > 0.72 ? -0.35 : 1); /* un corail le fait reculer un peu */
      if (l > 0.5) {
        const n = Math.max(1, Math.ceil(m / 5));
        sx = dx / l;
        sy = dy / l;
        for (let i = 0; i < n; i++) {
          z.x += ((dx / l) * m) / n;
          z.y += ((dy / l) * m) / n;
          glisse(z, HA, 0);
          if (EN) glisse(z, CV, 0);
          glisse(z, BA, 1);
        }
        z.y = Math.min(z.y, S - LIM);
        z.r = vers(z.r, cl(dx * 0.004, -0.3, 0.3), 5, dt);
      }
      if (heurt && l > 20) {
        if (bosse <= 0) Son.rebond();
        qui = heurt;
        bosse = Math.max(bosse, 1);
      }
    } else {
      z.y += Math.sin(t * 1.5) * 3 * dt;
      z.r = vers(z.r, 0, 4, dt);
    }
    z.f = bosse > 0.5 ? "oups" : "n";
    for (const e of LU)
      if (!e.ok && !(re > 0 && re < 1) && Math.hypot(z.x - e.x, z.y - e.y) < 32 * q + 6) {
        e.ok = 1;
        const n = LU.length - reste().length;
        Son.note(2 + n, 0.12);
        fx.pop(e.x, e.bas ? miroir(e.y) : e.y, 8, 90, 5);
        reagit(g, "ok", 0.9);
      }
    if (Math.hypot(z.x - E.x, z.y - E.y) < 40 * q) {
      if (reste().length || (EN && re < 1)) {
        /* elle dort encore : ce sont les lueurs qui manquent */
        if (!manque) Son.note(1, 0.05, 0.6);
        manque = 1;
      } else {
        fin = 0.01;
        Son.note(6, 0.14);
        fx.pop(E.x, E.y, 9, 90, 5);
        fx.pop(E.x, miroir(E.y), 9, 90, 5);
      }
    }
  };
  /* une lueur à attraper, et le petit anneau qui l'appelle */
  const point = (c, e, y, t, a) => {
    if (e.k > 0.97) return;
    const b = CALME ? 0 : Math.sin(t * 2 + e.i * 2) * 3,
      s = (1 - e.k) * a;
    c.save();
    c.globalAlpha *= s;
    lueur(c, e.x, y + b, (12 + e.k * 16) * q, "#ffe39a", 1);
    const u = manque > 0 ? 1 - manque : CALME ? 0.4 : (t * 0.6 + e.i * 0.33) % 1;
    rond(c, e.x, y + b, (18 + u * 16) * q);
    c.lineWidth = manque > 0 ? 4 : 2.6;
    c.strokeStyle = `rgba(255,236,170,${0.8 * (1 - u)})`;
    c.stroke();
    c.restore();
  };
  /* un corail en boule, qui luit dans l'encre */
  const boule = (c, e, t) => {
    halo(c, e.x, e.y, e.r * 2.3, e.col, 0.7);
    c.lineCap = "round";
    const n = 11;
    for (const m of [0, 1]) {
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + e.i,
          l = e.r * (0.94 + 0.1 * rnd(i + e.i * 7)),
          w = CALME ? 0 : Math.sin(t * 1.3 + i * 1.7) * 0.05,
          x = e.x + Math.cos(a + w) * l * 0.56,
          y = e.y + Math.sin(a + w) * l * 0.56;
        c.moveTo(e.x, e.y);
        c.lineTo(x, y);
        for (const s of [-1, 1]) {
          c.moveTo(x, y);
          c.lineTo(e.x + Math.cos(a + w + s * 0.2) * l, e.y + Math.sin(a + w + s * 0.2) * l);
        }
      }
      c.lineWidth = (m ? 2 : 5.4) * q;
      c.strokeStyle = m ? al(clair(e.col, 0.35), 0.75) : fonce(e.col, 0.18);
      c.stroke();
    }
    c.fillStyle = clair(e.col, 0.7);
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = ((i >> 1) / n) * TAU + e.i + (i % 2 ? 0.2 : -0.2) + (CALME ? 0 : Math.sin(t * 1.3 + (i >> 1) * 1.7) * 0.05),
        l = e.r * (0.94 + 0.1 * rnd((i >> 1) + e.i * 7));
      c.moveTo(e.x + Math.cos(a) * l + 2.4 * q, e.y + Math.sin(a) * l);
      c.arc(e.x + Math.cos(a) * l, e.y + Math.sin(a) * l, 2.4 * q, 0, TAU);
    }
    c.fill();
  };
  g.dessin = (c, t) => {
    const z = g.z,
      y2 = miroir(z.y),
      pr = cl(g.presence),
      X0 = V.L - (pr < 1 ? 420 : 4),
      X1 = V.R + (pr < 1 ? 420 : 4),
      B = H + (V.BL || 0);
    if (!SOLIDE) {
      const co = mix(p.b, EN ? "#2a3c9a" : "#1a1f7a", 0.5),
        a = EN ? 0.2 : 0.3,
        gr = c.createLinearGradient(0, S, 0, B);
      gr.addColorStop(0, al(co, a * pr));
      gr.addColorStop(cl((H - S) / (B - S), 0, 0.99), al(co, a * pr));
      gr.addColorStop(1, al(co, 0));
      c.fillStyle = gr;
      c.fillRect(X0, S, X1 - X0, B - S);
      if (EN) {
        /* l'encre au-dessus : on n'y voit que Zeni */
        const h = c.createLinearGradient(0, 0, 0, S);
        h.addColorStop(0, "rgba(5,6,30,0)");
        h.addColorStop(0.16, `rgba(5,6,30,${0.86 * pr})`);
        h.addColorStop(1, `rgba(5,6,30,${0.92 * pr})`);
        c.fillStyle = h;
        c.fillRect(X0, 0, X1 - X0, S);
        c.save();
        c.globalAlpha *= pr;
        for (let i = 0; i < 9; i++) {
          const x = lerp(V.L, V.R, (i + 0.5) / 9) + Math.sin(t * 0.3 + i) * 12,
            y = S * (0.2 + 0.72 * rnd(i + 4)) + Math.cos(t * 0.24 + i * 2) * 8;
          halo(c, x, y, (90 + rnd(i) * 60) * q, "#2b2a78", 0.42);
        }
        halo(c, z.x, z.y, 92 * q, "#9fb4ff", 0.55);
        for (const e of CV) boule(c, e, t);
        c.restore();
      }
      c.lineCap = "round";
      for (let k = 0; k < 3; k++) {
        c.beginPath();
        for (let x = X0; x <= X1; x += 12) c.lineTo(x, S + k * 7 + Math.sin(x * 0.035 + t * 1.5 + k * 1.4) * (3 - k * 0.6));
        c.lineWidth = 3.4 - k;
        c.strokeStyle = `rgba(255,255,255,${(0.85 - k * 0.28) * pr})`;
        c.stroke();
      }
    }
    /* dans l'encre, les roches ne se voient que dans l'eau */
    if (EN && !SOLIDE)
      for (const e of HA) {
        const w = Math.sin(t * 1.6 + e.x) * 1.4;
        c.save();
        c.globalAlpha *= pr;
        c.translate(w, 2 * S);
        c.scale(1, -1);
        rocher(c, e.x, e.y, e.r, e.r, mix(p.a, "#3a4eb4", 0.82), e.x);
        /* des rides d'eau passent dessus : c'est un reflet */
        c.lineCap = "round";
        c.lineWidth = 2.4;
        for (let k = -1; k <= 1; k++) {
          const y = e.y + k * e.r * 0.42,
            l = e.r * (0.62 - 0.12 * Math.abs(k));
          c.strokeStyle = `rgba(220,232,255,${0.3 - 0.08 * k})`;
          c.beginPath();
          for (let i = 0; i <= 6; i++) c.lineTo(e.x - l + (i / 3) * l, y + (CALME ? 0 : Math.sin(i * 1.3 + t * 1.8 + k * 2) * 2.2));
          c.stroke();
        }
        c.restore();
      }
    /* le fil : ils bougent ensemble */
    c.save();
    c.setLineDash([3, 9]);
    c.lineCap = "round";
    c.lineWidth = 3;
    c.strokeStyle = `rgba(255,255,255,${0.65 * pr})`;
    c.beginPath();
    c.moveTo(z.x, z.y + 32 * q);
    c.lineTo(z.x, y2 - 32 * q);
    c.stroke();
    c.restore();
    if (bosse > 0.05 && ou) {
      const L = EN && !ou.v ? [ou.y, miroir(ou.y)] : [ou.y];
      for (const y of L) {
        rond(c, ou.x, y, ou.r + 5 + (1 - bosse) * 12);
        c.lineWidth = 4 * bosse;
        c.strokeStyle = al("#ffe08a", bosse);
        c.stroke();
      }
    }
    if (re > 0 && re < 1)
      LU.forEach((e, i) => {
        /* elles s'éteignent en bas, et leur lueur remonte de l'autre côté en laissant une traînée */
        const u0 = (LU.length - 1 - i) * 0.2,
          u = cl((re - u0) / 0.4),
          y0 = miroir(e.y);
        for (let k = 0; k < 7; k++) {
          const v = doux(u - k * 0.05);
          if (u - k * 0.05 <= 0 && k) break;
          const x = lerp(e.x, RT[i].x, v) + Math.sin(v * PI) * 26 * (i % 2 ? 1 : -1),
            y = lerp(y0, RT[i].y, v);
          if (k) halo(c, x, y, (26 - k * 3) * q, "#ffe39a", 0.55 - k * 0.07);
          else lueur(c, x, y, 12 * q, "#ffe39a", 0.35 + 0.65 * v);
        }
      });
    else for (const e of LU) point(c, e, e.bas ? miroir(e.y) : e.y, t, pr);
    if (SOLIDE) return;
    /* l'étoile et Zeni, dans l'eau */
    const w = CALME ? 0 : Math.sin(t * 2.2) * 1.6,
      h = g.star.h || { dx: 0, dy: 0 };
    c.save();
    c.translate(w, 2 * S);
    c.scale(1, -1);
    c.globalAlpha *= 0.82 * pr;
    etoile(c, g.star.x + h.dx, g.star.y + h.dy, g.star.r, t, g.star.vie, 1, g.star.h);
    c.restore();
    c.save();
    c.translate(w, 2 * S);
    c.scale(1, -1);
    c.globalAlpha *= 0.8 * pr;
    zeni(c, z.x, z.y, z.s, z._v || z.f, z.r);
    c.restore();
    c.lineCap = "round";
    c.lineWidth = 2;
    c.strokeStyle = `rgba(255,255,255,${0.4 * pr})`;
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const y = y2 - 18 + i * 17;
      c.moveTo(z.x - 24 + i * 5, y);
      c.quadraticCurveTo(z.x, y + 3 + w, z.x + 22 - i * 4, y);
    }
    c.stroke();
    if (bosse > 0.05 && qui) {
      for (const y of EN ? [z.y - 4, y2 + 4] : [qui === 1 ? z.y - 4 : y2 + 4]) {
        rond(c, z.x, y, (36 + (1 - bosse) * 14) * q);
        c.lineWidth = 3.6 * bosse;
        c.strokeStyle = al("#ffe08a", bosse);
        c.stroke();
      }
    }
    fx.dessin(c);
  };
  /* où aller ensuite, en contournant les roches */
  const pas = () => {
    const x = g.z.x,
      d = (S - g.z.y) / q,
      P0 = (x, d) => ({ x, y: S - d * q });
    if (EN) {
      /* le vrai chemin, qui contourne les roches et les coraux */
      const L = reste().sort((a, b) => a.i - b.i),
        b = L[0] || E;
      CH.but(b.x, b.y);
      return Math.hypot(b.x - x, b.y - g.z.y) < 40 ? b : CH.suite(x, g.z.y, 74);
    }
    const n = reste()[0],
      /* le retour : par-dessus la roche du reflet, puis sous les grosses roches */
      RE = [
        [342, 62],
        [322, 150],
        [262, 186],
        [208, 136],
        [168, 62],
        [70, 66],
      ];
    if (!n) {
      let k = 0;
      RE.forEach(([a, b], i) => Math.hypot(a - x, b - d) < Math.hypot(RE[k][0] - x, RE[k][1] - d) && (k = i));
      return k < RE.length - 1 ? P0(...RE[k + 1]) : E;
    }
    if (n.i > 2) return n.i > 3 || d > 170 || x > 300 ? n : P0(240, 186);
    if (n.x > x + 40) return n.i > 1 && x < 236 ? P0(232, 184) : n;
    return x > n.x + 44 ? (x > 250 ? P0(228, 184) : P0(n.x, n.i ? 132 : 62)) : n;
  };
  g.pas = pas;
  g.indice = (k) => {
    if (fin || (re > 0 && re < 1)) return null;
    const z = g.z,
      b = pas(),
      u = doux((k - 0.2) / 0.5);
    if (but) {
      const l = Math.hypot(b.x - z.x, b.y - z.y) || 1,
        m = Math.min(l, 40);
      return { x: z.x + ((b.x - z.x) / l) * m, y: z.y + 54 + ((b.y - z.y) / l) * m, p: k > 0.12 && k < 0.92 ? 1 : 0 };
    }
    return { x: lerp(z.x, b.x, u), y: lerp(z.y + 8, b.y + 54, u), p: k > 0.14 && k < 0.82 ? 1 : 0 };
  };
  return g;
};

/* une lanterne de verre, en 0, 0. l = sa lumière, de 0 à 1 */
function lampion(c, l) {
  c.lineWidth = 2.6;
  c.lineCap = "round";
  c.strokeStyle = teinter("#a8643c");
  c.beginPath();
  c.arc(0, -21, 6, PI, TAU);
  c.stroke();
  c.beginPath();
  c.roundRect(-13, -17, 26, 33, 11);
  P(c, mix("#8296cc", "#ffcf6b", Math.round(l * 12) / 12), -17, 16, { b: [-13, -17, 26, 33] });
  if (l > 0.05) {
    ell(c, 0, 1, 5 * l, 8 * l);
    c.fillStyle = `rgba(255,250,220,${0.9 * l})`;
    c.fill();
  }
  for (const y of [-20, 13]) {
    c.beginPath();
    c.roundRect(-9, y, 18, 6, 2.5);
    P(c, "#c4784a", y, y + 6);
  }
}
/* Une seule goutte : des lanternes nouées par un fil. Celles d'un même fil s'allument ensemble. La goutte tombe là où on la lâche, et
   son onde doit toucher tous les fils à la fois. Pendant qu'on cherche, tout ce qu'elle allumerait brille déjà un peu.
   o.derive : les lanternes dérivent, il faut aussi le bon moment
   o.gronde : le bruit du fond les secoue, et on lâche la goutte pendant l'accalmie. La bonne place n'est jamais au centre, et change
   d'un tableau à l'autre ; au troisième, chaque coup déplace les lanternes, et la bonne place avec elles */
/* chaque disposition : la bonne place (p), la seule possible, large d'au moins 35 autour d'elle, et les fils (T). Cherchées par calcul :
   aucun fil n'en croise un autre, aucune lanterne sous le doigt quand il est à la bonne place, et du centre il manque toujours un fil */
const GOUTTES_GRONDE = [
  [
    {
      p: [-26, -72],
      T: [
        [
          [-81, -70],
          [-120, 26],
          [-37, 39],
        ],
        [
          [131, 100],
          [36, 68],
          [4, -30],
        ],
        [
          [-126, -136],
          [-20, -127],
          [91, -141],
        ],
      ],
    },
  ],
  [
    {
      p: [2, 88],
      T: [
        [
          [44, -116],
          [107, -23],
          [31, 57],
        ],
        [
          [-63, -86],
          [-113, -17],
          [-35, 55],
        ],
        [
          [-127, 121],
          [-24, 118],
        ],
        [
          [111, 94],
          [34, 128],
        ],
      ],
    },
  ],
  /* les mêmes neuf lanternes, à trois places l'une après l'autre */
  [
    {
      p: [66, -44],
      T: [
        [
          [-101, -93],
          [-33, -127],
          [19, -68],
        ],
        [
          [-97, 70],
          [-1, 85],
          [59, 6],
        ],
        [
          [121, 54],
          [116, -61],
          [44, -143],
        ],
      ],
    },
    {
      p: [46, 68],
      T: [
        [
          [-120, -94],
          [-61, -9],
          [27, 22],
        ],
        [
          [-121, 132],
          [-33, 86],
          [33, 115],
        ],
        [
          [97, 66],
          [129, -32],
          [42, -94],
        ],
      ],
    },
    {
      p: [-62, 48],
      T: [
        [
          [-64, -3],
          [-57, -122],
          [-5, -40],
        ],
        [
          [-101, 86],
          [6, 134],
          [121, 102],
        ],
        [
          [-11, 60],
          [70, -21],
          [121, -95],
        ],
      ],
    },
  ],
];
JEUX.goutte = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = Math.min(1, H / 780),
    CX = 200,
    CY = H * 0.46,
    R = 90 * q,
    fx = FX(),
    DE = !!o.derive,
    GO = !!o.gronde,
    GR = GO ? Gronde(V, { per: 3.6, pret: 1.4, fort: 0.8 }) : null,
    AI = Rare({ vain: 3, calme: 7, long: 24 }),
    /* chaque tableau : des fils, chacun avec ses lanternes ; la première est celle du milieu */
    TA = GO
      ? GOUTTES_GRONDE.map((e) => e[0].T)
      : [
          [
            [
              [-44, -26],
              [-108, -86],
            ],
            [
              [60, 40],
              [116, 104],
              [50, 156],
            ],
          ],
          [
            [
              [6, -64],
              [-44, -132],
              [22, -192],
            ],
            [
              [66, 32],
              [128, 92],
              [84, 166],
            ],
            [
              [-54, 34],
              [-124, 78],
              [-104, 160],
            ],
          ],
        ],
    g = { z: { x: 66, y: H * 0.86, s: 1.34 * q, f: "n", r: 0 }, star: { x: 206, y: H * 0.115, r: 17, vie: 0.2 }, gagne: false },
    B2 = BOND(g);
  if (GO) g.garde = [[CX - 140 * q, CY - 178 * q, CX + 140 * q, CY + 174 * q]]; /* la phrase ne couvre aucune lanterne */
  let n = 0 /* le tableau */,
    L = [],
    ne = 0,
    part2 = 0 /* le tableau réussi s'en va */,
    O = [],
    but = null,
    la = { x: CX, y: CY },
    chute = null,
    repos = 0,
    an = 0,
    plein = 0,
    mieux = 0,
    sure = 0 /* la goutte lâchée allumera tout */,
    essais = 0;
  const DI = () => GOUTTES_GRONDE[n],
    pose = () => {
      L = TA[n].flatMap((G, k) => G.map(([x, y], i) => ({ x0: CX + x * q, y0: CY + y * q, x: 0, y: 0, k, i, l: 0, on: 0, c: 0, d: 0, gl: 1 })));
      ne = 0;
      if (GO) {
        /* il faut le temps de regarder : les coups s'espacent quand ils déplacent tout. Le premier attend qu'on ait vu où elles sont */
        GR.per = DI().length > 1 ? 5.4 : 3.6;
        if (n) GR.repart(DI().length > 1 ? 0.6 : 1.2);
        for (const e of L) e._gr = GR.n;
      }
      bouge(0);
    },
    /* quand elles dérivent, chaque fil va et vient à son rythme ; ils se rapprochent tous ensemble de temps en temps */
    ecart = (k, t) => (DE ? 34 * q * (1 - Math.cos(t * 0.9 + k * 0.5)) * (0.5 + 0.5 * k) : 0);
  function bouge(t) {
    for (const e of L) {
      const m = TA[n][e.k][0],
        l = Math.hypot(m[0], m[1]) || 1,
        d = ecart(e.k, t);
      /* l'onde les écarte l'une après l'autre ; elles reviennent en se balançant */
      const f = GO ? GR.force(e.x0, e.y0, 1.5) : 0,
        w = f > 0 ? Math.sin((1 - f) * PI * 3) * f * f * 1.7 : 0;
      e.f = f;
      if (GO) {
        /* poussées vers le haut, elles se balancent ; quand le coup les déplace, elles glissent jusqu'à leur nouvelle place */
        const b = e.gl < 1 ? 0.3 : 1,
          u = doux(e.gl);
        e.x = (e.gl < 1 ? lerp(e.x1, e.x0, u) : e.x0) + 26 * q * w * b * (e.k % 2 ? 1 : -1);
        e.y =
          (e.gl < 1 ? lerp(e.y1, e.y0, u) - Math.sin(u * PI) * 16 * q : e.y0) -
          34 * q * Math.max(0, w) * b +
          (CALME ? 0 : Math.sin(t * 1.2 + e.i * 2 + e.k) * 2);
        continue;
      }
      e.x = e.x0 + (m[0] / l) * d;
      e.y = e.y0 + (m[1] / l) * d + (CALME ? 0 : Math.sin(t * 1.2 + e.x0) * 2);
    }
  }
  /* le coup touche une lanterne : elle s'en va à sa place suivante. La plus basse part la première */
  function deplace(dt) {
    const D = DI();
    if (D.length < 2 || part2) return;
    for (const e of L) {
      if (GR.touche(e, e.x, e.y)) {
        e.x1 = e.x;
        e.y1 = e.y;
        e.d = (e.d + 1) % D.length;
        const [x, y] = D[e.d].T[e.k][e.i];
        e.x0 = CX + x * q;
        e.y0 = CY + y * q;
        e.gl = 0;
      }
      if (e.gl < 1) e.gl = Math.min(1, e.gl + dt / 0.85);
    }
  }
  /* tout ce qu'une goutte tombée là finirait par allumer : la lanterne touchée, et toutes celles du même fil */
  const atteint = (d) => {
      const K = new Set(L.filter((e) => Math.hypot(e.x - d.x, e.y - d.y) < R).map((e) => e.k));
      return L.filter((e) => K.has(e.k));
    },
    nb = () => L.filter((e) => e.on).length,
    /* la goutte est exactement sous le doigt : c'est son rond, plus large que lui, qui montre où elle va */
    vise2 = (d) => ({ x: d.x, y: d.y });
  pose();
  g.av = () => n * 20 + mieux;
  g.bas = (d) => {
    /* une goutte bien lâchée finit sa course, même si on retouche tout de suite */
    if (B2.on || part2 || sure) return;
    but = vise2(d);
  };
  /* un doigt posé trop tôt (le tableau s'en allait) reprend la goutte dès qu'elle est là */
  g.bouge = g.bas;
  g.haut = () => {
    if (!but) return;
    sure = atteint(but).length === L.length ? 1 : 0;
    chute = { x: but.x, y: but.y, k: 0 };
    but = null;
    O = [];
    for (const e of L) e.on = 0;
    repos = 0;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    ne = Math.min(1, ne + dt / 0.6);
    /* pendant que l'onde court, plus rien ne dérive : ce qu'on a vu est ce qui arrive */
    if (!O.length && !chute && !nb()) {
      g.td = (g.td || 0) + dt;
      if (GO && (part2 || ne >= 1)) GR.maj(dt, part2);
      if (GO) deplace(dt);
      if (GO && GR.touche(g.z, g.z.x, g.z.y)) reagit(g, "oh", 0.7);
    }
    AI.maj(dt, but, !part2 && !chute && !O.length && ne >= 1);
    /* tant que sa goutte court, le grondement s'arrête : il s'efface, au lieu de rester figé */
    if (GO) GR.voir = vers(GR.voir, O.length || chute ? 0 : 1, 9, dt);
    bouge(DE ? g.td || 0 : t);
    an = vers(an, but ? 1 : 0, 13, dt);
    if (but) la = but;
    const A = but ? atteint(but) : [];
    plein = vers(plein, but && A.length === L.length ? 1 : 0, 12, dt);
    if (but && A.length === L.length && !g.vu) Son.note(5, 0.05, 0.5);
    g.vu = but && A.length === L.length ? 1 : 0;
    for (const e of L) e.c = vers(e.c, A.includes(e) ? 1 : 0, 13, dt);
    if (chute) {
      chute.k += dt / 0.24;
      if (chute.k >= 1) {
        O.push({ x: chute.x, y: chute.y, r: 0 });
        fx.pop(chute.x, chute.y, 5, 50, 3);
        Son.ploc();
        essais++;
        chute = null;
      }
    }
    for (const w of O) {
      w.r += dt * 175 * q;
      for (const e of L) {
        if (e.on) continue;
        /* par l'onde de la goutte, ou par le fil depuis sa voisine */
        const touche = w.k === undefined ? Math.hypot(e.x - w.x, e.y - w.y) < Math.min(w.r, R) : e.k === w.k && Math.hypot(e.x - w.x, e.y - w.y) < w.r;
        if (!touche) continue;
        e.on = 1;
        Son.note(nb() - 1, 0.1);
        mieux = Math.max(mieux, nb());
        O.push({ x: e.x, y: e.y, r: 0, k: e.k });
      }
    }
    O = O.filter((w) => w.r < R * (w.k === undefined ? 1 : GO ? 1.5 : 1.1));
    for (const e of L) e.l = vers(e.l, e.on, e.on ? 9 : 2.6, dt);
    if (part2) {
      part2 += dt;
      if (part2 > 1.35) {
        part2 = 0;
        sure = 0;
        n++;
        mieux = 0;
        pose();
      }
    } else if (nb() === L.length && !O.length && !B2.on) {
      if (n < TA.length - 1) {
        part2 = 0.001;
        AI.bien();
        for (const e of L) fx.pop(e.x, e.y, 3, 60, 4);
        Son.note(7, 0.12, 1.2);
        reagit(g, "ok", 1.2);
      } else B2.go(V);
    } else if (!O.length && !chute && nb() && nb() < L.length) {
      repos += dt;
      if (repos > 0.9) {
        for (const e of L) e.on = 0;
        sure = 0;
        reagit(g, "oups", 0.9);
        AI.rate();
      }
    }
    const f = L.reduce((s, e) => s + e.l, 0) / L.length;
    g.star.vie = vers(g.star.vie, B2.on ? 1 : 0.2 + (0.8 * (n + f)) / TA.length, 6, dt);
    if (B2.on) return;
    g.z.y = H * 0.86 + (CALME ? 0 : Math.sin(t * 1.7) * 3);
    g.z.f = part2 || nb() > 3 || plein > 0.5 ? "ok" : but ? "oh" : "n";
  };
  const lanterne = (c, e, t) => {
    const s = 1.3 * q * doux(ne * 1.5 - e.i * 0.18 - e.k * 0.08) * (part2 ? 1 - doux((part2 - 0.6) / 0.6) : 1);
    if (s < 0.02) return;
    const l = cl(e.l + e.c * 0.34);
    halo(c, e.x, e.y, 68 * q, "#ffd98a", l * 0.95);
    c.save();
    c.translate(e.x, e.y);
    c.rotate(CALME ? 0 : Math.sin(t * 1.3 + e.x0) * 0.06 + (e.f || 0) ** 2 * Math.sin(t * 19 + e.x0) * 0.34);
    c.scale(s, s);
    lampion(c, l);
    c.restore();
  };
  g.dessin = (c, t) => {
    const a0 = part2 ? 1 - doux((part2 - 0.5) / 0.5) : doux(ne * 1.4 - 0.4);
    /* les fils */
    if (a0 > 0.01) {
      c.save();
      c.globalAlpha *= a0;
      c.lineCap = "round";
      for (const e of L) {
        if (!e.i) continue;
        const b = L.find((x) => x.k === e.k && x.i === e.i - 1),
          l = cl(Math.min(e.l, b.l) + e.c * 0.4);
        for (const [w, col] of [
          [6, "rgba(12,24,64,.35)"],
          [3.4, mix("#8fa6d8", "#ffe39a", Math.round(l * 10) / 10)],
        ]) {
          c.beginPath();
          c.moveTo(b.x, b.y);
          c.quadraticCurveTo((b.x + e.x) / 2, (b.y + e.y) / 2 + 13 * q, e.x, e.y);
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke();
        }
      }
      c.restore();
    }
    for (const e of L) lanterne(c, e, t);
    for (const w of O) {
      if (w.k !== undefined) continue;
      const a = 1 - w.r / R;
      rond(c, w.x, w.y, w.r);
      c.lineWidth = 5 * a + 1.6;
      c.strokeStyle = `rgba(255,240,190,${0.25 + a * 0.7})`;
      c.stroke();
    }
    fx.dessin(c);
  };
  /* jusqu'où va l'onde, tout autour du doigt, et la goutte dessous. Lâchée, elle s'enfonce et l'onde part de là */
  g.avant = (c, t) => {
    if (GO) GR.dessin(c);
    if (an > 0.02) {
      c.save();
      if (plein < 0.5) {
        c.setLineDash([5, 9]);
        c.lineDashOffset = CALME ? 0 : -t * 8;
      }
      c.lineWidth = 3 + plein * 2.4;
      c.strokeStyle = plein > 0.5 ? `rgba(255,224,130,${0.95 * an})` : `rgba(255,255,255,${0.8 * an})`;
      rond(c, la.x, la.y, R * (0.82 + 0.18 * an));
      c.stroke();
      c.restore();
    }
    const D = but || chute;
    if (!D) return;
    const k = chute ? chute.k ** 2 : 0,
      s = 1 - 0.75 * k;
    halo(c, D.x, D.y, 40 * s, plein > 0.5 ? "#ffe39a" : "#bff2ff", 0.9);
    if (chute) {
      ell(c, D.x, D.y + 2, 8 + 16 * k, 3 + 6 * k);
      c.lineWidth = 2.4;
      c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - k)})`;
      c.stroke();
    }
    c.save();
    c.translate(D.x, D.y);
    c.scale(s, s);
    c.beginPath();
    c.moveTo(0, -16);
    c.bezierCurveTo(16, 3, 10, 14, 0, 14);
    c.bezierCurveTo(-10, 14, -16, 3, 0, -16);
    P(c, plein > 0.5 ? "#ffe39a" : "#bff0ff", -16, 14);
    c.restore();
  };
  g.glisse = g.avant;
  /* le meilleur endroit : au milieu des premières lanternes de chaque fil, ou celui de la disposition */
  const bon = () => {
    if (GO) {
      const [x, y] = DI()[L[0].d].p;
      return { x: CX + x * q, y: CY + y * q };
    }
    const M = L.filter((e) => !e.i);
    return { x: M.reduce((s, e) => s + e.x, 0) / M.length, y: M.reduce((s, e) => s + e.y, 0) / M.length };
  };
  g.pas = () => ({
    ...bon(),
    va:
      atteint(bon()).length === L.length && !part2 && !chute && !O.length && ne >= 1 && !nb() && (!GO || (!GR.vient && L.every((e) => !e.f && e.gl >= 1))),
  });
  /* la toute première fois, la main guide le premier tableau. Ensuite on connaît le geste, et elle montrerait la réponse : elle ne vient que
     si on n'y arrive pas */
  g.demo = () => (GO || DE || n > 0) && AI.cache();
  g.indice = (k) => {
    if (O.length || chute || part2 || (GO && L.some((e) => e.gl < 1))) return null;
    const u = doux((k - 0.18) / 0.4),
      b = bon();
    /* quand elles dérivent : on garde la goutte, et on ne lâche que lorsque le rond est plein */
    if ((DE || GO) && but) return { x: b.x, y: b.y, p: atteint(but).length === L.length ? 0 : 1 };
    return { x: lerp(b.x + 80, b.x, u), y: lerp(b.y + 90, b.y, u), p: k > 0.1 && k < 0.76 ? 1 : 0 };
  };
  return g;
};

/* Sans renverser : un bol plein de lumière. On le porte jusqu'à la lampe de verre, sans geste brusque, et il se penche tout seul
   au-dessus d'elle. Ce qui déborde revient dès qu'on est calme : rien n'est perdu.
   o.deux : deux lampes, l'une après l'autre, et une méduse qui passe entre les deux */
JEUX.renverser = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 760, 0.78, 1),
    fx = FX(),
    LAS = (
      o.deux
        ? [
            { x: 92, y: H * 0.35, s: -1 },
            { x: 308, y: H * 0.29, s: 1 },
          ]
        : [{ x: 308, y: H * 0.3, s: 1 }]
    ).map((e) => ({
      ...e,
      lv: 0,
      vx: e.x - 63 * q * e.s,
      vy: e.y - 80 * q /* d'où le bol se penche au-dessus d'elle */,
      fond: e.y + 22 * q,
      bord: e.y - 58 * q,
    })),
    N = LAS.length,
    ROC = [...LAS.map((e) => ({ x: e.x, y: e.y + 78 * q, r: 50 * q })), o.deux ? { x: 206, y: H * 0.585, r: 40 * q } : { x: 128, y: H * 0.57, r: 48 * q }],
    W = 38 * q,
    D0 = o.deux ? { x: 200, y: H * 0.77 } : { x: 78, y: H * 0.76 },
    ME = o.deux ? { x: 200, y: H * 0.3, r: 19 * q, b: 0 } : null;
  let i = 0,
    LA = LAS[0],
    B = { ...D0 },
    vx = 0,
    vy = 0,
    th = 0 /* la surface qui penche */,
    vt = 0,
    niv = 1,
    but = null,
    G = [] /* les gouttes perdues */,
    E = [] /* les étincelles qui reviennent */,
    note = 0,
    deb = 0,
    dep2 = 0,
    inc = 0 /* le bol qui se penche */,
    jet = 0,
    verse = 0,
    vide = 0,
    plein = 0,
    nl = 0,
    sorti = 1;
  const der = LAS[N - 1],
    g = {
      z: { x: B.x, y: B.y + 72 * q, s: 1.34 * q, f: "n", r: 0 },
      star: { x: der.x, y: der.fond, r: 14 * q, vie: 0.12 },
      gagne: false,
    },
    B2 = BOND(g, 0.8);
  g.fixe = (c) => {
    ROC.forEach((e, k) => {
      rocher(c, e.x, e.y, e.r, e.r * 0.86, mix(p.r, p.t, 0.28), Math.round(e.x));
      if (k < N) anemone(c, e.x + 26 * q * (e.x < 200 ? -1 : 1), e.y - e.r * 0.66, 10 * q, p.a, 0, 2 + k);
      else coquille(c, e.x - 8 * q, e.y - e.r * 0.62, 10 * q, "#ffe2c0", 0.2);
    });
  };
  g.av = () => i * 10 + ":" + Math.round(B.x / 40) + ":" + Math.round(B.y / 40) + ":" + Math.round(LA.lv * 5);
  g.dbg = () => ({ niv, lv: LA.lv, th, inc, B, verse, i });
  g.bas = (d) => {
    but = d;
  };
  g.bouge = g.bas;
  g.haut = () => {};
  const secoue = (s) => {
    vt += s;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    for (const e of G) {
      e.t += dt;
      e.vy += 420 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    }
    G = G.filter((e) => e.t < 1.1);
    for (const e of E) e.t += dt / 0.62;
    E = E.filter((e) => e.t < 1);
    g.star.y = vers(g.star.y, lerp(der.fond, der.bord, der.lv), 9, dt);
    if (ME) {
      ME.y = H * 0.3 + (CALME ? 0 : Math.sin(t * 0.75) * H * 0.13);
      ME.b = Math.max(0, ME.b - dt * 1.6);
    }
    const fin = plein > 0;
    if (B2.on) {
      vx = vers(vx, 0, 6, dt);
      vt += (-58 * th - 5 * vt) * dt;
      th += vt * dt;
      inc = vers(inc, 0, 6, dt);
      jet = vers(jet, 0, 12, dt);
      return;
    }
    /* près de la lampe, il se place tout seul et verse ; on s'éloigne quand on veut */
    if (but) {
      const l = Math.hypot(but.x - LA.x + 30 * LA.s, but.y - LA.y);
      verse = Math.hypot(B.x - LA.vx, B.y - LA.vy) < (verse ? 90 : 62) && l < (verse ? 150 : 128) ? 1 : 0;
    }
    if (fin) verse = 1;
    let wx = 0,
      wy = 0;
    if (but || verse) {
      const dx = (verse ? LA.vx : but.x) - B.x,
        dy = (verse ? LA.vy : but.y - 72) - B.y,
        d = Math.hypot(dx, dy) || 1,
        v = Math.min(verse ? 190 : 760, d * (verse ? 5 : 6));
      wx = (dx / d) * v;
      wy = (dy / d) * v;
    }
    const ax = vx,
      ay = vy;
    vx = vers(vx, wx, 11, dt);
    vy = vers(vy, wy, 11, dt);
    B.x = cl(B.x + vx * dt, 34, 366);
    B.y = cl(B.y + vy * dt, Math.min(LA.vy, H * 0.12), H * 0.8);
    for (const e of ROC) {
      const dx = B.x - e.x,
        dy = B.y + 34 * q - e.y,
        l = Math.hypot(dx, dy) || 1,
        m = e.r + 36 * q;
      if (l < m) {
        B.x = e.x + (dx / l) * m;
        B.y = e.y + (dy / l) * m - 34 * q;
      }
    }
    if (ME) {
      const dx = B.x - ME.x,
        dy = B.y + 20 * q - ME.y,
        l = Math.hypot(dx, dy) || 1,
        m = ME.r + 40 * q;
      if (l < m) {
        /* elle le repousse doucement, et la lumière clapote */
        B.x += (dx / l) * (m - l) * Math.min(1, dt * 9);
        B.y += (dy / l) * (m - l) * Math.min(1, dt * 9);
        if (ME.b < 0.1) {
          secoue(Math.sign(dx || 1) * 1.9);
          Son.ploc();
          ME.b = 1;
        }
      }
    }
    /* la lumière clapote : un départ ou un arrêt brusque, dans n'importe quel sens, la fait passer par-dessus le bord */
    const sx = vx - ax,
      sg = Math.abs(sx) > 0.6 ? Math.sign(sx) : -Math.sign(th) || 1;
    vt += (-58 * th - 2.5 * vt - ((0.0094 * sx + 0.0048 * Math.abs(vy - ay) * sg) * (verse ? 0.2 : 1)) / Math.max(dt, 0.004)) * dt;
    th = cl(th + vt * dt, -0.78, 0.78);
    const dep = verse ? 0 : Math.abs(th) - 0.27,
      vit = Math.hypot(vx, vy);
    if (dep > 0 && niv > 0.12) {
      niv = Math.max(0.12, niv - dt * (0.45 + dep * 3.2));
      dep2 = 0.5;
      deb -= dt;
      while (deb < 0) {
        deb += 0.026;
        G.push({
          x: B.x + Math.sign(th) * 33 * q,
          y: B.y - 8,
          vx: Math.sign(th) * (50 + Math.random() * 80) + vx * 0.3,
          vy: -90 - Math.random() * 70,
          t: 0,
          r: 3 + Math.random() * 3,
        });
        if ((note += 1) % 6 === 0) Son.note(1, 0.05, 0.4);
      }
    } else if (niv < 1 && (vit < 90 || verse) && !(verse && !vide && inc > 0.2) && !fin) {
      /* rien n'est perdu : dès que c'est calme, des étincelles reviennent dans le bol */
      niv = Math.min(1, niv + dt * 0.42);
      deb -= dt;
      while (deb < 0) {
        deb += 0.07;
        const a = -PI * (0.08 + Math.random() * 0.84),
          l = 70 + Math.random() * 40;
        E.push({ x: Math.cos(a) * l, y: Math.sin(a) * l - 6, t: 0 });
      }
    } else deb = Math.max(deb, 0);
    dep2 = Math.max(0, dep2 - dt);
    const la = verse && Math.hypot(B.x - LA.vx, B.y - LA.vy) < 26;
    if (vide && niv > 0.62) vide = 0;
    if (verse && niv < 0.1) vide = 1;
    inc = vers(inc, la && !vide && !fin ? (0.4 + (1 - niv) * 0.62) * LA.s : 0, 5, dt);
    const coule = la && !vide && !fin && Math.abs(inc) > 0.3;
    jet = vers(jet, coule ? 1 : 0, coule ? 7 : 12, dt);
    if (coule && jet > 0.5) {
      const a = dt * 0.52;
      niv = Math.max(0.05, niv - a);
      LA.lv = Math.min(1, LA.lv + a * 1.35);
      if (LA.lv * 6 > nl) {
        nl++;
        Son.note(nl, 0.08);
      }
      if (LA.lv >= 1) {
        plein = 0.001;
        Son.note(8, 0.12);
        fx.pop(LA.x, LA.bord, 12, 100, 5);
      }
    }
    if (fin) {
      plein += dt;
      if (plein > 0.55) {
        if (i === N - 1) B2.go(V);
        else {
          i++;
          LA = LAS[i];
          plein = nl = verse = 0;
          vide = 0;
          reagit(g, "ok", 1.1);
        }
      }
    }
    g.z.x = B.x;
    g.z.y = B.y + 72 * q;
    g.z.r = vers(g.z.r, cl(vx * 0.0005, -0.2, 0.2) + inc * 0.12, 10, dt);
    g.z.f = dep2 > 0 ? "oups" : coule || fin ? "ok" : "n";
    g.star.vie = 0.14 + (0.86 * LAS.reduce((s, e) => s + e.lv, 0)) / N;
  };
  const vase = (c) => {
      c.beginPath();
      c.moveTo(-25 * q, -44 * q);
      c.bezierCurveTo(-25 * q, -30 * q, -42 * q, -26 * q, -42 * q, -1 * q);
      c.bezierCurveTo(-42 * q, 26 * q, -28 * q, 40 * q, -17 * q, 40 * q);
      c.lineTo(17 * q, 40 * q);
      c.bezierCurveTo(28 * q, 40 * q, 42 * q, 26 * q, 42 * q, -1 * q);
      c.bezierCurveTo(42 * q, -26 * q, 25 * q, -30 * q, 25 * q, -44 * q);
    },
    surf = (e) => lerp(38, -40, e.lv) * q;
  /* une lampe : un grand vase de verre ouvert ; l'étoile dort au fond et flotte sur la lumière qu'on y verse */
  const lampe = (c, e, t) => {
    const lv = e.lv,
      ici = e === LA && !B2.on;
    halo(c, e.x, e.y - 4 * q, 132 * q, "#ffd98a", 0.12 + lv * 0.88);
    c.save();
    c.translate(e.x, e.y);
    c.beginPath();
    c.roundRect(-24 * q, 36 * q, 48 * q, 11 * q, 4 * q);
    P(c, "#c4784a", 36 * q, 47 * q);
    vase(c);
    c.fillStyle = al(teinter("#0f1c4a"), 0.42 * (1 - lv * 0.7));
    c.fill();
    if (lv > 0.004) {
      c.save();
      vase(c);
      c.closePath();
      c.clip();
      const y0 = surf(e);
      c.beginPath();
      c.moveTo(-60, 70);
      for (let x = -60; x <= 60; x += 8) c.lineTo(x, y0 + Math.sin(x * 0.16 + t * 4) * (0.8 + (ici ? jet * 2.4 : 0)) * q);
      c.lineTo(60, 70);
      c.closePath();
      c.fillStyle = deg(c, y0, 40 * q, "#ffe79a", "#ffb640");
      c.fill();
      c.restore();
    }
    c.lineCap = "round";
    if (lv < 0.99) {
      c.setLineDash([2, 8]);
      c.lineWidth = 3.4;
      c.strokeStyle = `rgba(255,236,180,${0.9 * cl((1 - lv) * 3)})`;
      c.beginPath();
      c.moveTo(-26 * q, -31 * q);
      c.lineTo(26 * q, -31 * q);
      c.stroke();
      c.setLineDash([]);
    }
    vase(c);
    c.lineWidth = 3.8;
    c.lineJoin = "round";
    c.strokeStyle = "rgba(255,255,255,.82)";
    c.stroke();
    c.lineWidth = 3;
    c.strokeStyle = "rgba(255,255,255,.4)";
    c.beginPath();
    c.moveTo(-33 * q, 8 * q);
    c.quadraticCurveTo(-35 * q, -10 * q, -26 * q, -19 * q);
    c.stroke();
    ell(c, 0, -44 * q, 26 * q, 6.5 * q);
    c.fillStyle = al(teinter("#0f1c4a"), 0.55 * (1 - lv * 0.8));
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = teinter("#e0a25e");
    c.stroke();
    c.restore();
    /* des gouttes fantômes montrent où la lumière doit tomber */
    if (ici && lv < 0.05 && jet < 0.05 && !SOLIDE)
      for (let k0 = 0; k0 < 3; k0++) {
        const k = CALME ? (k0 + 0.5) / 3 : (t * 0.55 + k0 / 3) % 1,
          y = lerp(e.y - 116 * q, e.y - 46 * q, k);
        c.beginPath();
        c.moveTo(e.x, y - 9 * q);
        c.quadraticCurveTo(e.x + 7.5 * q, y + 1 * q, e.x, y + 6 * q);
        c.quadraticCurveTo(e.x - 7.5 * q, y + 1 * q, e.x, y - 9 * q);
        c.fillStyle = `rgba(255,226,140,${0.8 * Math.sin(k * PI)})`;
        c.fill();
      }
  };
  const bol = (c) => {
    c.beginPath();
    c.moveTo(-W, -12 * q);
    c.quadraticCurveTo(-W * 0.86, 27 * q, 0, 27 * q);
    c.quadraticCurveTo(W * 0.86, 27 * q, W, -12 * q);
    c.closePath();
  };
  g.dessin = (c, t) => {
    for (const e of LAS) lampe(c, e, t);
    if (ME) {
      if (ME.b > 0.02) halo(c, ME.x, ME.y, 60 * q, "#ffc4e8", ME.b);
      meduse(c, ME.x, ME.y, ME.r, "#c9b0ff", t * 0.8, 0.95);
    }
    /* le filet de lumière, du bord du bol jusqu'à la surface */
    if (jet > 0.03) {
      const s = LA.s,
        ca = Math.cos(inc),
        sa = Math.sin(inc),
        x0 = B.x + s * W * ca + 12 * q * sa,
        y0 = B.y + s * W * sa - 12 * q * ca,
        y1 = lerp(y0, LA.y + surf(LA), Math.min(1, jet * 1.6)),
        x1 = lerp(x0, LA.x - 3 * s, Math.min(1, jet * 1.6));
      c.lineCap = "round";
      for (const [w, col] of [
        [13, "rgba(255,190,70,.45)"],
        [8, "#ffcf5a"],
        [3, "#fff2c0"],
      ]) {
        c.lineWidth = w * q * (0.5 + 0.5 * jet) * (1 + Math.sin(t * 17) * 0.05);
        c.strokeStyle = col;
        c.beginPath();
        c.moveTo(x0, y0);
        c.quadraticCurveTo(x1, y0 + 4 * q, x1, y1);
        c.stroke();
      }
      halo(c, x1, y1, 30 * q, "#fff0b0", 0.8 * jet);
      if (jet > 0.8 && !CALME)
        for (let k0 = 0; k0 < 3; k0++) {
          const k = (t * 2.3 + k0 / 3) % 1;
          rond(c, x1 + (k0 - 1) * 13 * k * q, y1 - Math.sin(k * PI) * 13 * q, 2.4 * (1 - k));
          c.fillStyle = "#ffe9a6";
          c.fill();
        }
    }
    for (const e of G) {
      const a = 1 - e.t / 1.1;
      halo(c, e.x, e.y, 9 + e.r * 3, "#ffd25a", 0.95 * a);
      rond(c, e.x, e.y, e.r);
      c.fillStyle = `rgba(255,224,138,${a})`;
      c.fill();
    }
    for (const e of E) {
      const u = doux(e.t),
        x = B.x + e.x * (1 - u),
        y = B.y - 6 + e.y * (1 - u),
        a = Math.sin(e.t * PI);
      halo(c, x, y, 9, "#ffe08a", a);
      rond(c, x, y, 2.2);
      c.fillStyle = `rgba(255,242,192,${a})`;
      c.fill();
    }
    /* le bol de verre et sa lumière */
    c.save();
    c.translate(B.x, B.y);
    const rb = inc + cl(vx * 0.0004, -0.12, 0.12);
    halo(c, 0, -4, 84, "#ffe08a", 0.25 + niv * 0.7);
    c.rotate(rb);
    bol(c);
    c.fillStyle = al(teinter("#dfeeff"), 0.32);
    c.fill();
    c.save();
    bol(c);
    c.clip();
    c.rotate(-rb + th);
    c.beginPath();
    const yb = W * Math.sin(Math.abs(rb)) - 12 * q * Math.cos(rb),
      y0 = Math.max(lerp(24, -9, niv) * q, lerp(-99, yb + (1 - niv) * 9 * q, cl(Math.abs(inc) * 1.6)));
    c.moveTo(-90, 80);
    for (let x = -90; x <= 90; x += 9) c.lineTo(x, y0 + Math.sin(x * 0.13 + t * 5) * (1 + Math.abs(vt) * 0.7));
    c.lineTo(90, 80);
    c.closePath();
    c.fillStyle = "#ffcf5a";
    c.fill();
    c.restore();
    bol(c);
    c.lineWidth = 3.6;
    c.strokeStyle = "rgba(255,255,255,.9)";
    c.stroke();
    c.restore();
    fx.dessin(c);
  };
  /* le chemin de la main : entre les rochers, lentement, jusqu'au-dessus de la lampe */
  const CHS = o.deux
      ? [
          [
            [200, H * 0.77],
            [120, H * 0.66],
            [128, H * 0.62],
            [178, H * 0.42],
            [176, LAS[0].vy + 40 * q],
            [LAS[0].vx, LAS[0].vy],
          ],
          [
            [LAS[0].vx, LAS[0].vy],
            [200, Math.min(LAS[0].vy, LAS[1].vy) - 4],
            [LAS[1].vx, LAS[1].vy],
          ],
        ]
      : [
          [
            [78, H * 0.76],
            [222, H * 0.62],
            [214, H * 0.5],
            [176, H * 0.36],
            [184, LA.vy + 40 * q],
            [LA.vx, LA.vy],
          ],
        ],
    loinCH = () => {
      const CH = CHS[i];
      let k = 0,
        m = 1e9;
      CH.forEach(([x, y], n) => {
        const l = Math.hypot(B.x - x, B.y - y);
        if (l < m) {
          m = l;
          k = n;
        }
      });
      return CH[Math.min(CH.length - 1, k + 1)];
    };
  g.pas = loinCH;
  g.indice = (k) => {
    if (verse) return null;
    const [x, y] = loinCH(),
      u = doux((k - 0.15) / 0.65);
    return { x: lerp(B.x, x, u), y: lerp(B.y, y, u) + 72, p: k > 0.08 && k < 0.9 ? 1 : 0 };
  };
  return g;
};
