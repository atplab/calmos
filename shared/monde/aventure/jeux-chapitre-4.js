/* Aventure, les jeux du chapitre 4 : trois nouveaux (la marée, la chaîne des coquilles, le poulpe caméléon), et deux retours assez
   différents pour avoir leur propre code (les éclats à deux faces, toujours plus grand). Les autres retours sont dans leur jeu,
   avec une option (opt) : la bulle juste (flot), le courant (glacons), les anneaux (tournent), les méduses (fils). */
/* La marée : le doigt monte ou descend, n'importe où sur l'écran, et l'eau suit. La barque reste à gauche, comme Zeni sur sa raie, et le
   monde avance vers elle, un peu plus vite à chaque passage. Quand l'eau n'est pas à la bonne hauteur, elle fonce dans le mur et rebondit
   vers l'arrière : le temps de corriger, et elle repart vers le même mur. Seul le tout premier passage de l'aventure attend le joueur.
   o.portes : de vieilles portes de pierre, qui montent et descendent. Celle où la barque entre s'arrête, le temps de la laisser passer */
JEUX.maree = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 760, 0.76, 1),
    fx = FX(),
    BX = 92,
    M = (
      o.portes
        ? [
            [0.57, 0.03, 0.8, 0],
            [0.41, 0.045, 0.8, 2],
            [0.58, 0.06, 0.9, 4],
            [0.38, 0.07, 0.95, 1],
            [0.53, 0.085, 1.05, 3],
          ]
        : o.monte
          ? [[0.63], [0.54], [0.45], [0.36], [0.28]] /* chaque passage est un peu plus haut que l'autre */
          : [[0.57], [0.4], [0.58], [0.36]]
    ).map(([h, A = 0, w = 0, ph = 0], i) => ({ X: 262 + i * (o.portes ? 286 : 272), y: H * h, y0: H * h, A: A * H, w, ph, k: 1, x: 999 })),
    DEMI = 82 * q /* la moitié d'une ouverture : la barque et Zeni y tiennent en entier, avec de la marge */,
    HC = 30 * q /* du milieu de Zeni et sa barque jusqu'à l'eau */,
    HZ = 34 * q,
    TOL = 24 * q,
    MW = 23 /* la moitié d'un mur */,
    PRES = 31 * q + MW + 2 /* en deçà, la barque est dans l'ouverture */,
    FIN = M[M.length - 1].X + 196 /* jusqu'où on avance : l'étoile est là, au milieu de l'eau */,
    W0 = H * (o.monte ? 0.79 : 0.74),
    YE = H * (o.monte ? 0.19 : 0.27),
    g = { z: { x: BX, y: W0 - HZ, s: 1.18 * q, f: "n", r: 0 }, star: { x: 470, y: YE, r: 16, vie: 1 }, gagne: false },
    B = BOND(g);
  g.porte = () => ({ x: BX + M[0].X - 76, y: M[0].y }); /* devant la première ouverture : l'étoile y passe pour partir devant */
  let W = W0 /* le niveau de l'eau */,
    WV = W0 /* celui que le doigt demande */,
    vw = 0,
    but = null,
    d = 0 /* le chemin parcouru */,
    vd = 0,
    passe = 0,
    reb = 9 /* depuis quand elle a rebondi */,
    nreb = 0 /* combien de fois sur ce mur */,
    rx = 0 /* où était son nez : la vague part de là */,
    rr = 0 /* elle bascule en arrière, puis se remet droite */,
    vr = 0,
    lieu1 = null,
    fond0 = W0; /* o.monte : l'eau redescend toute seule, jamais plus bas que le dernier passage franchi */
  const VB = o.portes ? 140 : o.monte ? 146 : 130,
    APP = !o.portes && !o.monte /* le premier niveau de la marée apprend le geste */,
    mur = () => M.find((m) => m.X - d > -PRES),
    veut = () => {
      const m = mur();
      return m ? m.y + HC : H * (o.monte ? 0.3 : 0.46);
    },
    juste = (m) => Math.abs(W - m.y - HC) < TOL,
    houle = (i, t, e = 0) => {
      let y = Math.sin((i + d) * 0.035 + t * 1.7 + e) * 3.4 + Math.sin((i + d) * 0.011 - t + e) * 3;
      /* le choc soulève une vague, qui s'en va des deux côtés */
      if (reb < 1.2) for (const s of [-1, 1]) y -= 13 * q * (1 - reb / 1.2) * Math.exp(-(((i - rx - s * 190 * reb) / 30) ** 2));
      return y;
    };
  g.av = () => passe * 10 + Math.round(W / 40);
  g.niveau = () => [W, veut(), d];
  g.dbg = () => ({ d, vd, passe, nreb, reb, W, l: mur() ? mur().X - d : 1e3, avant: passe ? M[passe - 1].X - d : -1e3, PRES });
  g.bas = (e) => {
    but = { y: e.y, w: WV };
  };
  g.bouge = (e) => {
    if (!but) return g.bas(e);
    WV = cl(but.w + (e.y - but.y) * 1.15, H * (o.monte ? 0.24 : 0.3), H * 0.8);
    /* tout près de la bonne hauteur, elle s'y pose un peu */
    const v = veut();
    if (Math.abs(WV - v) < 15) WV = lerp(WV, v, 0.5);
  };
  g.haut = () => {
    but = null;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B.maj(dt);
    for (const m of M) {
      const l = m.X - d;
      /* la porte s'arrête dès que la barque s'y engage, puis repart derrière elle */
      m.k = vers(m.k, m.A && Math.abs(l) < PRES + 18 && (l < PRES || juste(m)) ? 0 : 1, 7, dt);
      if (m.A) {
        m.ph += dt * m.w * m.k;
        m.y = m.y0 + Math.sin(m.ph) * m.A;
      }
      m.x = BX + l;
    }
    if (B.on) {
      /* il est passé : la marée se retire */
      W = vers(W, H + 60, 3.6, dt);
      return;
    }
    const m = mur(),
      l = m ? m.X - d : 1e3,
      dans = m && l < PRES,
      ok = !m || juste(m),
      V0 = VB * (1 + 0.07 * passe),
      attend = APP && !passe && !ok; /* le tout premier mur attend qu'on ait compris */
    /* dans l'ouverture, l'eau suit encore le doigt, mais de moins en moins vers les bords : elle ne peut pas le cogner */
    if (o.monte && g.ici && !dans && m) {
      const w = Math.min(Math.max(fond0, WV), WV + dt * 30 * q);
      if (but) but.w += w - WV;
      WV = w;
    }
    const vise = dans ? m.y + HC + TOL * Math.tanh((WV - m.y - HC) / TOL) : WV,
      w0 = W;
    /* l'eau a du poids : elle suit le doigt en glissant */
    W += cl(vers(W, vise, 9, dt) - W, -560 * dt, 560 * dt);
    vw = vers(vw, (W - w0) / Math.max(dt, 0.004), 8, dt);
    /* elle avance toujours. Après un rebond, elle reprend de la vitesse tout en douceur */
    const v = !g.ici ? 0 : attend ? cl((l - PRES - 10) * 2.4, 0, V0) : V0;
    vd = vers(vd, Math.min(v, (FIN - d) * 2.2 + 6), v < vd ? 9 : vd < 0 ? 2.5 : 3.2, dt);
    const d1 = d + vd * dt;
    if (m && !dans && m.X - d1 < PRES && Math.abs(W - m.y - HC) > TOL * 1.35) {
      /* le nez dans le mur : elle rebondit vers l'arrière, avec une vague */
      d = m.X - PRES - 0.5;
      vd = -300;
      reb = 0;
      nreb++;
      rx = BX + 31 * q;
      vr = -5.2;
      Son.ploc();
      Son.note(0, 0.09, 0.5);
      fx.pop(rx, W - 4, 9, 120, 4);
      reagit(g, "oh", 0.62);
    } else d = Math.min(FIN, passe && vd < 0 ? Math.max(d1, M[passe - 1].X + PRES + 12) : d1);
    reb += dt;
    vr += (-60 * rr - 6.5 * vr) * dt;
    rr += vr * dt;
    const n = M.filter((e) => e.X - d < -PRES).length;
    if (n > passe) {
      if (o.monte) fond0 = M[n - 1].y + HC + 34 * q;
      passe = n;
      nreb = 0;
      Son.note(2 + n, 0.12);
      fx.pop(BX, W, 7, 60, 4);
      reagit(g, "ok", 0.8);
    }
    g.star.x = BX + 214 + (FIN - d);
    g.star.y = YE + Math.sin(t * 1.1) * 5;
    g.star.vie = cl((560 - g.star.x) / 130);
    g.z.x = BX;
    g.z.y = W - HZ + Math.sin(t * 2.1) * 2.4;
    g.z.r = Math.sin(t * 1.6) * 0.045 + cl(vw * 0.0007, -0.16, 0.16) + 0.03 + rr;
    /* il s'accroche, puis il se reprend, les yeux sur le mur */
    g.z.f = reb < 1.15 ? "oups" : m && l < 150 && ok ? "ok" : nreb > 0 || (o.monte && vw < -26) ? "fort" : "n";
    if (FIN - d < 3) B.go(V);
  };
  /* ---------- ce qui défile derrière et dessous ---------- */
  const sol = (x, k, y0, a) => y0 + Math.sin((x + d * k) * 0.013) * a + Math.sin((x + d * k) * 0.031 + 2) * a * 0.4,
    SOL = H * 0.92;
  g.sol = (x) => sol(x, 1, SOL, 11);
  if (o.monte) g.butte = { f: (x) => sol(x, 1, SOL, 11) + penteB(V, x, 92), l: 92, plein: mix(mix(p.r, p.t, 0.2), p.b, 0.8) };
  const image = (l, h, peins) => {
      const im = toile(Math.ceil(l * V.k), Math.ceil(h * V.k)),
        c = im.getContext("2d"),
        K0 = K;
      c.scale(V.k, V.k);
      K = V.k;
      enDecor(() => peins(c));
      K = K0;
      return { im, l, h };
    },
    cristal = (c, X, Y, h, w) =>
      SOLIDE
        ? facettes(c, [
            [X - w, Y],
            [X - w * 0.1, Y - h],
            [X + w, Y],
          ])
        : cristalPeint(c, X, Y, h, w),
    colonne = (c, x, y, h, w) => {
      const e = mix(p.a, p.r, 0.5);
      c.beginPath();
      c.moveTo(x - w / 2, y);
      c.lineTo(x - w / 2, y - h + 7);
      c.quadraticCurveTo(x - w * 0.2, y - h - 6, x, y - h + 6);
      c.quadraticCurveTo(x + w * 0.28, y - h + 14, x + w / 2, y - h + 2);
      c.lineTo(x + w / 2, y);
      c.closePath();
      chair(c, e, [x - w / 2, y - h, w, h], { lx: 0.2, ly: 0.1, om: 0.6, g: 1 });
      c.strokeStyle = al(fonce(teinter(e), 0.5), 0.35);
      c.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        c.beginPath();
        c.moveTo(x - w / 2 + (i * w) / 4, y - h + 14);
        c.lineTo(x - w / 2 + (i * w) / 4, y);
        c.stroke();
      }
    },
    /* peints une seule fois, dès que le niveau se prépare */
    objets = () =>
      (lieu1 =
        lieu1 ||
        (o.portes
          ? [
              image(60, 96, (c) => colonne(c, 30, 96, 78, 34)),
              image(84, 70, (c) => gorgone(c, 42, 68, 56, "#d77f9c", 6)),
              image(120, 60, (c) => (colonne(c, 24, 60, 34, 30), coquille(c, 84, 48, 12, "#ffe2c0", 0.2))),
            ]
          : o.monte
            ? [
                image(70, 120, (c) => (kelp(c, 26, 118, 104, p.v, 0, 2), kelp(c, 50, 118, 66, clair(p.v, 0.1), 0, 5))),
                image(84, 70, (c) => gorgone(c, 42, 68, 56, p.a, 6)),
                image(
                  80,
                  90,
                  (c) => (algue(c, 24, 88, 76, p.v, 0, 3, 12), algue(c, 46, 88, 54, clair(p.v, 0.14), 0, 4, 11), algue(c, 62, 88, 38, p.v, 0, 1, 9)),
                ),
              ]
            : [
                image(70, 108, (c) => (cristal(c, 28, 108, 92, 20), cristal(c, 52, 108, 54, 15))),
                image(60, 64, (c) => cristal(c, 30, 64, 52, 19)),
                image(90, 50, (c) => (cristal(c, 24, 50, 30, 13), cristal(c, 56, 50, 44, 16))),
              ])),
    /* au loin : des pics de glace, ou des colonnes debout dans la brume (peints une fois, lointains.js) ; sinon une prairie qui penche */
    BANDE = o.monte ? null : new Lointain(V, H, p, o.portes),
    lointain = (c, t0) => {
      if (BANDE) return BANDE.dessine(c, d);
      const L0 = V.L - 30,
        k = 0.32,
        pas = 32,
        n0 = Math.floor((L0 + d * k) / pas),
        g1 = c.createLinearGradient(0, H * 0.44, 0, H * 0.95);
      g1.addColorStop(0, al(mix(p.t, p.b, 0.35), 0.75));
      g1.addColorStop(1, al(mix(p.t, p.b, 0.7), 0));
      c.fillStyle = g1;
      c.beginPath();
      /* la prairie, au loin : de longues lames qui penchent toutes ensemble */
      for (let n = n0; n * pas - d * k < V.R + 60; n++) {
        const x = n * pas - d * k + 12 * rnd(n + 5),
          y = H * (0.42 + 0.28 * rnd(n + 3)),
          e = Math.sin((CALME ? 0 : t0) * 0.7 + n * 0.3) * 16 + 8,
          w = 6 + 3 * rnd(n);
        c.moveTo(x - w, H);
        c.quadraticCurveTo(x - w, lerp(H, y, 0.6), x + e, y);
        c.quadraticCurveTo(x + w, lerp(H, y, 0.6), x + w, H);
      }
      c.fill();
    },
    /* le fond : il descend jusque sous l'écran et s'y efface. Au 81, on descend le long de son bord : il reste plein (g.butte) */
    fond1 = (c) => {
      const bas = H + V.BL * (o.monte ? 1 : 0.9),
        f = c.createLinearGradient(0, SOL - 12, 0, bas),
        e = mix(p.r, p.t, 0.2);
      f.addColorStop(0, e);
      f.addColorStop(0.35, mix(e, p.b, 0.45));
      f.addColorStop(1, al(mix(e, p.b, 0.8), o.monte ? 1 : 0));
      c.fillStyle = f;
      c.beginPath();
      c.moveTo(V.L - 20, bas);
      for (let x = V.L - 20; x <= V.R + 6; x += 14) c.lineTo(x, sol(x, 1, SOL, 11));
      /* après le bord, il descend en pente : quand on s'en va par le côté, il ne finit pas comme un mur */
      if (o.monte) for (let x = V.R + 2; x <= V.R + 92; x += 3) c.lineTo(x, Math.min(bas, g.butte.f(x)));
      else for (let k = 0; k <= 12; k++) c.lineTo(V.R + 8 + k * 11, sol(V.R + 8 + k * 11, 1, SOL, 11) + penteB(V, V.R + 8 + k * 11, 140));
      c.lineTo(V.R + (o.monte ? 92 : 140), bas);
      c.closePath();
      c.fill();
      if (o.monte) return;
      /* du grain, et des rides de lumière, sur la même courbe */
      tapisse(c, grain(), 0.42, 0.6, -d, SOL);
      for (let i = 0; i < 4; i++)
        for (const [dy, w, col] of [
          [0, 2.4 + i * 0.5, "rgba(12,40,120,.2)"],
          [-2.4, 1.6 + i * 0.3, `rgba(214,246,255,${0.36 - i * 0.06})`],
        ]) {
          c.beginPath();
          for (let x = V.L - 20; x <= V.R + 14; x += 14)
            c.lineTo(x, sol(x, 1, SOL, 11) + 9 + i * (9 + i * 3) + dy + Math.sin((x + d) * 0.09 + i * 2) * 2.2);
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke();
        }
    },
    plantes = (c) => {
      const L = objets(),
        pas = 124;
      for (let n = Math.floor((V.L - 70 + d) / pas); n * pas - d < V.R + 70; n++) {
        const e = L[((n % 3) + 3) % 3],
          x = n * pas - d + 26 * rnd(n + 7),
          s = 0.8 + 0.35 * rnd(n + 2);
        c.drawImage(e.im, x - (e.l * s) / 2, sol(x, 1, SOL, 11) + 9 - e.h * s, e.l * s, e.h * s);
      }
    };
  const ligne = (c, t, y, e) => {
      for (let i = V.L - 8; i <= V.R + 8; i += 10) c[i === V.L - 8 ? "moveTo" : "lineTo"](i, y + houle(i, t, e));
    },
    eauDe = (c, t, y, e) => {
      c.beginPath();
      ligne(c, t, y, e);
      c.lineTo(V.R + 9, H + 30);
      c.lineTo(V.L - 9, H + 30);
      c.closePath();
    };
  /* la lumière et le grain d'un mur, par-dessus sa couleur, dans le tracé en cours */
  const parois = (c, x, w, glace) => {
    if (SOLIDE) return;
    const g = c.createLinearGradient(x - w - 9, 0, x + w + 9, 0);
    g.addColorStop(0, "rgba(255,255,255,.5)");
    g.addColorStop(0.32, "rgba(255,255,255,.08)");
    g.addColorStop(1, glace ? "rgba(20,70,170,.42)" : "rgba(44,30,110,.46)");
    c.fillStyle = g;
    c.fill();
    tapisse(c, grain(), 0.36, glace ? 0.25 : 0.32, x - w, 0);
  };
  /* un pilier de glace, avec sa fenêtre : clair, comme de la vraie glace, et pas sombre comme le décor */
  const pilier = (c, m) => {
    for (const [a, b] of [
      [-V.BL * 0.4, m.y - DEMI],
      [m.y + DEMI, H + V.BL * 0.4],
    ]) {
      const w = 15,
        haut = a < 0;
      c.beginPath();
      c.moveTo(m.x - w - (haut ? 9 : 0), a);
      c.lineTo(m.x + w + (haut ? 9 : 0), a);
      c.lineTo(m.x + w + (haut ? 0 : 9), b);
      c.lineTo(m.x - w - (haut ? 0 : 9), b);
      c.closePath();
      P(c, "#8ccdf0", haut ? -40 : a, haut ? b : H + 40);
      parois(c, m.x, w, 1);
      c.lineCap = "round";
      c.lineWidth = 3;
      c.strokeStyle = "rgba(255,255,255,.3)";
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const y = lerp(a, b, (i + 0.5) / 9),
          s = i % 2 ? 1 : -1;
        c.moveTo(m.x - s * 9, y - 9);
        c.lineTo(m.x + s * 5, y + 7);
      }
      c.stroke();
      const y = haut ? b : a;
      c.beginPath();
      c.roundRect(m.x - w - 8, y - 8, w * 2 + 16, 16, 7);
      P(c, "#e6f7ff", y - 8, y + 8);
    }
  };
  /* une porte de pierre : deux blocs qui coulissent ensemble, une rune au-dessus du passage */
  const porte = (c, m, i) => {
    const w = 15,
      col = "#a9a4c8";
    for (const s of [-1, 1]) {
      const y = m.y + s * DEMI,
        a = s < 0 ? -V.BL * 0.4 : y,
        b = s < 0 ? y : H + V.BL * 0.4;
      c.beginPath();
      c.rect(m.x - w, a, w * 2, b - a);
      P(c, col, m.y - H * 0.5, m.y + H * 0.5);
      parois(c, m.x, w, 0);
      c.lineWidth = 2;
      c.strokeStyle = "rgba(40,34,84,.35)";
      c.beginPath();
      for (let k = 1; k < 9; k++) {
        const yk = y + s * k * 46 * q;
        c.moveTo(m.x - w + 2, yk);
        c.lineTo(m.x + w - 2, yk);
      }
      c.stroke();
      c.beginPath();
      c.roundRect(m.x - w - 8, y - 8, w * 2 + 16, 16, 5);
      P(c, "#d9d3ee", y - 8, y + 8);
      rond(c, m.x, y + s * 24, 4.6);
      c.fillStyle = i < passe ? "#ffe39a" : "rgba(60,52,110,.5)";
      c.fill();
    }
  };
  /* une canne : des tiges creuses liées ensemble, avec leurs nœuds, et une touffe au bord du passage */
  const canne = (c, m, t) => {
    const w = 15;
    for (const s of [-1, 1]) {
      const y = m.y + s * DEMI,
        a = s < 0 ? -V.BL * 0.4 : y,
        b = s < 0 ? y : H + V.BL * 0.4;
      c.beginPath();
      c.roundRect(m.x - w, a, w * 2, b - a, 6);
      P(c, "#9cc45f", a, b, { b: [m.x - w, a, w * 2, b - a] });
      c.lineWidth = 1.6;
      c.strokeStyle = "rgba(34,74,44,.34)";
      c.beginPath();
      for (const e of [-5, 5]) (c.moveTo(m.x + e, a), c.lineTo(m.x + e, b));
      c.stroke();
      for (let k = 1; k < 8; k++) {
        const yk = y + s * k * 58 * q;
        c.lineWidth = 7;
        c.lineCap = "round";
        c.strokeStyle = teinter("#6f9a48");
        c.beginPath();
        c.moveTo(m.x - w, yk);
        c.quadraticCurveTo(m.x, yk + 4, m.x + w, yk);
        c.stroke();
      }
      c.beginPath();
      c.roundRect(m.x - w - 8, y - 8, w * 2 + 16, 16, 7);
      P(c, "#ffe39a", y - 8, y + 8);
      for (const [e, l, r] of [
        [-1, 34, 0.9],
        [1, 30, 0.7],
        [-1, 24, 0.35],
      ]) {
        c.save();
        c.translate(m.x + e * w, y + s * 16);
        c.rotate(e * r + (CALME ? 0 : Math.sin(t * 1.1 + m.X + e) * 0.09));
        c.scale(1, s < 0 ? 1 : 1);
        c.beginPath();
        c.moveTo(-4, 0);
        c.quadraticCurveTo(-7, -l * 0.6, 0, -l);
        c.quadraticCurveTo(7, -l * 0.6, 4, 0);
        c.closePath();
        P(c, p.v, -l, 0);
        c.restore();
      }
    }
  };
  if (BANDE) g.prep = () => BANDE.avance();
  g.dessin = (c, t) => {
    if (SOLIDE) return; /* rien de fixe : à la fin, le dernier mur est derrière lui, et on contourne le fond par son bord (vues.js, tombe) */
    lointain(c, t);
    fond1(c);
    plantes(c);
    const m = mur();
    M.forEach((e, i) => {
      if (e.x < V.L - 40 || e.x > V.R + 40) return;
      const x = e.x;
      if (e === m && reb < 0.5 && !CALME) e.x += Math.sin(reb * 46) * 4 * (1 - reb * 2);
      if (o.portes) porte(c, e, i);
      else if (o.monte) canne(c, e, t);
      else pilier(c, e);
      e.x = x;
    });
    if (m && !B.on && m.x < V.R + 60) halo(c, m.x, m.y, 84 * q, "#ffe9a6", (0.55 + 0.1 * Math.sin(t * 3)) * cl((V.R + 60 - m.x) / 90));
    c.save();
    if (B.on) c.globalAlpha *= cl((H + 20 - W) / (0.16 * H));
    /* jusqu'où elle peut redescendre : ce qui est gagné reste gagné */
    if (o.monte && passe && !B.on && m) {
      c.setLineDash([2, 10]);
      c.lineCap = "round";
      c.lineWidth = 3;
      c.strokeStyle = "rgba(255,240,180,.6)";
      c.beginPath();
      c.moveTo(V.L, fond0);
      c.lineTo(V.R, fond0);
      c.stroke();
      c.setLineDash([]);
    }
    eauDe(c, t, W - 7, 1.4);
    c.fillStyle = "rgba(143,224,255,.2)";
    c.fill();
    eauDe(c, t, W, 0);
    const f = c.createLinearGradient(0, W, 0, H + 30);
    f.addColorStop(0, "rgba(110,215,245,.62)");
    f.addColorStop(0.8, "rgba(40,110,200,.32)");
    f.addColorStop(1, "rgba(40,110,200,0)");
    c.fillStyle = f;
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "rgba(255,255,255,.85)";
    c.beginPath();
    ligne(c, t, W, 0);
    c.stroke();
    c.restore();
    /* sa barque : une coquille de noix */
    if (!B.on || g.z.y > W - 90) {
      c.save();
      c.translate(BX, W + Math.sin(t * 2.1) * 2.4);
      c.rotate(g.z.r);
      c.beginPath();
      c.moveTo(-31 * q, -5);
      c.quadraticCurveTo(0, 21 * q, 31 * q, -5);
      c.closePath();
      P(c, "#e0a878", -6, 14);
      c.restore();
    }
    /* deux chevrons disent s'il faut monter ou descendre */
    if (!B.on && m && m.x < V.R + 10 && !juste(m)) {
      const s = Math.sign(m.y + HC - W),
        b = CALME ? 0.3 : (t * 1.1) % 1;
      c.lineCap = c.lineJoin = "round";
      for (let k = 0; k < 2; k++) {
        const y = W + s * (30 + k * 15 + b * 9);
        c.lineWidth = 5;
        c.strokeStyle = `rgba(255,255,255,${(1 - b) * (0.95 - k * 0.3)})`;
        c.beginPath();
        c.moveTo(BX + 42, y - s * 5);
        c.lineTo(BX + 52, y + s * 5);
        c.lineTo(BX + 62, y - s * 5);
        c.stroke();
      }
    }
    fx.dessin(c);
  };
  /* deux rebonds sur le même mur, et la main revient montrer */
  g.presse = () => nreb > 1 && !B.on;
  g.indice = (k) => {
    if (B.on) return null;
    const v = veut(),
      a = k > 0.12 && k < 0.84 ? 1 : 0,
      dy = (v - WV) / 1.15;
    return but ? { x: 330, y: but.y + (v - but.w) / 1.15, p: a } : { x: 330, y: lerp(H * 0.62 - dy / 2, H * 0.62 + dy / 2, doux((k - 0.18) / 0.5)), p: a };
  };
  return g;
};

/* ---------- la queue des bernard-l'ermite ----------
   Molle et ronde, d'un seul trait : L = sa ligne du milieu, du corps vers le bout, [x, y, demi-largeur]. Jamais de coupe droite.
   ENROULEE : quand il est nu, on la voit en entier, le bout roulé */
const ENROULEE = [
  [2, -15, 10],
  [14, -14.5, 10],
  [26, -13, 9.2],
  [37, -14, 8],
  [45.5, -21, 6.8],
  [46.5, -31.5, 5.7],
  [39.5, -38, 4.8],
  [31.8, -34, 4.1],
  [32.6, -27.6, 3.4],
];
/* de a vers b, elle part tout droit du corps et arrive dans la direction (dx, dy) */
function queueVers(a, b, dx, dy, w0, w1) {
  const n = ENROULEE.length - 1,
    l = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.45;
  return ENROULEE.map((_, i) => {
    const u = i / n,
      v = 1 - u,
      m = (k, c0, c1) => v * v * v * a[k] + 3 * v * v * u * c0 + 3 * v * u * u * c1 + u * u * u * b[k];
    return [m(0, a[0] + l * 1.15, b[0] - dx * l), m(1, a[1], b[1] - dy * l), lerp(w0, w1, Math.pow(u, 1.25))];
  });
}
const deformer = (A, B, k) => A.map((p, i) => p.map((v, j) => lerp(v, B[i][j], k)));
function queueMolle(c, L) {
  const n = L.length,
    G = [],
    D = [];
  let y0 = 1e9,
    y1 = -1e9;
  L.forEach(([x, y, w], i) => {
    const a = L[Math.max(0, i - 1)],
      b = L[Math.min(n - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      ux = (b[1] - a[1]) / l,
      uy = -(b[0] - a[0]) / l;
    G.push([x + ux * w, y + uy * w]);
    D.push([x - ux * w, y - uy * w]);
    y0 = Math.min(y0, y - w);
    y1 = Math.max(y1, y + w);
  });
  const [ex, ey, ew] = L[n - 1],
    a = Math.atan2(G[n - 1][1] - ey, G[n - 1][0] - ex),
    trace = () => {
      c.beginPath();
      c.moveTo(G[0][0], G[0][1]);
      for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(G[i][0], G[i][1], (G[i][0] + G[i + 1][0]) / 2, (G[i][1] + G[i + 1][1]) / 2);
      c.lineTo(G[n - 1][0], G[n - 1][1]);
      c.arc(ex, ey, ew, a, a + PI);
      for (let i = n - 2; i > 0; i--) c.quadraticCurveTo(D[i][0], D[i][1], (D[i][0] + D[i - 1][0]) / 2, (D[i][1] + D[i - 1][1]) / 2);
      c.lineTo(D[0][0], D[0][1]);
      c.closePath();
    };
  trace();
  if (doucF()) {
    const x = Math.min(...L.map((p) => p[0] - p[2])),
      l = Math.max(...L.map((p) => p[0] + p[2])) - x;
    peintF(c, "#ffb898", [x, y0, l, y1 - y0], { bas: "#e0705c", om: 0.4, bo: 1.6, n: 3 });
  } else P(c, "#ffb898", y0, y1);
  /* près du corps, elle en prend la couleur */
  c.save();
  trace();
  c.clip();
  const f = c.createLinearGradient(12, 0, 30, 0);
  f.addColorStop(0, al(teinter("#ff8f5e"), 0.75));
  f.addColorStop(1, al(teinter("#ff8f5e"), 0));
  c.fillStyle = f;
  c.fillRect(-20, y0 - 2, 50, y1 - y0 + 4);
  c.restore();
  /* ses plis, bombés vers le bout */
  c.lineCap = "round";
  c.lineWidth = 1.5;
  c.strokeStyle = al(teinter("#d9704a"), 0.45);
  c.beginPath();
  for (const i of [2, 3, 4, 5, 6]) {
    const g = G[i],
      d = D[i],
      p = L[i],
      q = L[i + 1],
      h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
      k = (p[2] * 0.55) / h;
    c.moveTo(lerp(p[0], g[0], 0.74), lerp(p[1], g[1], 0.74));
    c.quadraticCurveTo(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, lerp(p[0], d[0], 0.5), lerp(p[1], d[1], 0.5));
  }
  c.stroke();
}
/* La chaîne des coquilles : trois bernard-l'ermite, trois coquilles, personne n'a la sienne. On échange jusqu'à ce que chacun soit chez lui */
JEUX.coquilles = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 800, 0.72, 1),
    fx = FX(),
    /* o.quatre : un cousin de plus */
    Q4 = !!(o.quatre || o.feuilles),
    RA = (Q4 ? [22, 32, 43, 57] : [27, 41, 58]).map((r) => r * q),
    KO = (Q4 ? [0.7, 1.02, 1.36, 1.82] : [0.85, 1.3, 1.85]).map((k) => k * q),
    COL = Q4 ? ["#ffb3c1", "#ffe07a", "#8fe0c8", "#c3a8ff"] : ["#ffb3c1", "#8fe0c8", "#c3a8ff"],
    /* o.feuilles : chacun est posé sur une grande feuille. Une maison trop lourde la fait plier, une trop légère la laisse monter */
    FL = !!o.feuilles,
    B = FL
      ? [
          { x: 104, y: H * 0.8 },
          { x: 300, y: H * 0.79 },
          { x: 112, y: H * 0.56 },
          { x: 290, y: H * 0.55 },
        ].map((b) => ({ ...b, y0: b.y, vy: 0 }))
      : Q4
        ? [
            { x: 110, y: H * 0.87 },
            { x: 306, y: H * 0.83 },
            { x: 118, y: H * 0.63 },
            { x: 284, y: H * 0.58 },
          ]
        : [
            { x: 118, y: H * 0.86 },
            { x: 300, y: H * 0.78 },
            { x: 186, y: H * 0.58 },
          ],
    qui = FL ? [0, 3, 2, 1] : Q4 ? [3, 1, 0, 2] : [2, 0, 1] /* la taille de chaque crabe */,
    a = FL ? [3, 1, 0, 2] : Q4 ? [1, 2, 3, 0] : [0, 1, 2] /* la coquille qu'il porte */,
    MX = RA.length - 1 /* la plus grande : l'étoile est dedans */,
    ORD = B.map((_, n) => MX - n),
    g = {
      z: { x: FL ? 200 : 78, y: H * (FL ? 0.3 : 0.36), s: 1.35 * q, f: "n", r: 0 },
      star: { x: B[0].x, y: B[0].y - 56 * q, r: 16, vie: 0, voile: 1 },
      gagne: false,
    },
    S = BOND(g, 1.2, 0.62),
    PENCHE = -0.45,
    CP = Math.cos(PENCHE),
    SP = Math.sin(PENCHE),
    D = B.map(() => ({ x: 0, y: 0 }));
  let pris = -1,
    but = null,
    dep = null,
    choisi = -1,
    vol = null,
    joie = 0,
    sons = [];
  const loin = (n) => pris === n || Math.hypot(D[n].x, D[n].y) > 2.5,
    bien = (n) => a[n] === qui[n],
    enVol = (n) => vol && (vol.m === n || vol.n === n),
    /* où se pose la coquille : trop petite, elle coiffe juste le bout de sa queue ; à sa taille ou trop grande, elle est sur le rocher */
    pose = (n) => {
      const s = a[n],
        r = RA[s],
        k = KO[qui[n]];
      return s < qui[n]
        ? { x: B[n].x + k * 32 - (OUV.x * CP - OUV.y * SP) * r, y: B[n].y - k * 27 - (OUV.x * SP + OUV.y * CP) * r, r: PENCHE }
        : { x: B[n].x + r * 0.34, y: B[n].y - r * 0.88, r: 0 };
    },
    /* où se tient le crabe : sorti, collé à l'ouverture, ou perdu tout au fond */
    place = (n) => {
      const k = KO[qui[n]],
        s = a[n],
        r = RA[s],
        nu = loin(n) || enVol(n);
      if (nu || s < qui[n]) return { x: B[n].x - k * (nu ? 15 : 5), y: B[n].y, s: k, d: 0 };
      const e = pose(n),
        x = e.x + OUV.x * r;
      return s > qui[n] ? { x: x + r * 0.04, y: e.y + (OUV.y + OUV.b * 0.74) * r, s: k * 0.94, d: 1 } : { x: x - k * 9, y: B[n].y, s: k, d: 0 };
    },
    E = B.map((_, n) => ({ ...place(n), h: 0, l: 0, q: 1 })) /* q : sa queue, 0 = enroulée, 0,6 = devant l'ouverture, 1 = dedans */,
    echange = (m, n) => {
      const A = pose(m),
        C = pose(n),
        de = { x: A.x + D[m].x, y: A.y + D[m].y, r: A.r };
      for (const e of [m, n]) D[e].x = D[e].y = 0;
      [a[m], a[n]] = [a[n], a[m]];
      vol = { k: 0, m, n, de, C };
      choisi = -1;
      reagit(g, bien(m) || bien(n) ? "ok" : "oups", 1.1);
      Son.note(2 + a[m], 0.1);
      for (const e of [m, n]) if (bien(e)) sons.push({ t: 0.6, n: 4 + a[e], e });
    },
    cible = (d, sauf) => {
      let m = 104,
        n = -1;
      B.forEach((b, i) => {
        if (i === sauf) return;
        const l = Math.hypot(d.x - b.x, d.y - (b.y - 34));
        if (l < m) {
          m = l;
          n = i;
        }
      });
      return n;
    };
  const butte = (x) => H * 1.03 - 20 * Math.exp(-(((x - 200) / 150) ** 2)) + 5 * Math.sin(x * 0.023 + 1);
  /* une grande feuille ronde au bout de sa tige : elle suit ce qu'elle porte */
  const feuille = (c, n, t) => {
    const b = B[n],
      s = b.x < 200 ? -1 : 1,
      y = b.y + 6 * q,
      pli = (b.y - b.y0) / (60 * q),
      bas = H * 1.03,
      px = 200 + s * (36 + 26 * (n > 1 ? 0 : 1)) * q,
      w = 92 * q;
    c.lineCap = "round";
    for (const [l, col] of [
      [11 * q, "#3f7f4c"],
      [4 * q, "#a9dc7a"],
    ]) {
      c.lineWidth = l;
      c.strokeStyle = teinter(col);
      c.beginPath();
      c.moveTo(px, bas);
      c.bezierCurveTo(px - s * 10, lerp(bas, y, 0.5), px + s * 8, y + 80 * q, b.x + 6 * q, y + 12 * q);
      c.stroke();
    }
    c.save();
    c.translate(b.x + 8 * q, y + 8 * q);
    c.rotate(s * (0.03 + 0.12 * pli) + (CALME ? 0 : Math.sin(t * 1.1 + n * 1.7) * 0.02));
    c.scale(q, q);
    peau(c, "feuille", "#86c95e", [-98, -22, 196, 52], (c) => {
      c.beginPath();
      c.moveTo(-94, -6);
      c.bezierCurveTo(-60, -24, 60, -24, 94, -6);
      c.bezierCurveTo(70, 26, -70, 26, -94, -6);
      c.closePath();
      chair(c, "#86c95e", [-94, -20, 188, 44], {
        ly: 0.2,
        g: 0.5,
        f(c) {
          c.lineCap = "round";
          for (const [m, col] of [
            [3.4, "rgba(255,255,220,.4)"],
            [1.4, "rgba(30,90,50,.3)"],
          ]) {
            c.lineWidth = m;
            c.strokeStyle = col;
            c.beginPath();
            for (let i = -4; i <= 4; i++) {
              c.moveTo(i * 5, 20 - Math.abs(i));
              c.quadraticCurveTo(i * 16, 4, i * 23 + (m < 2 ? 5 : 0), -16 + Math.abs(i) * 1.5);
            }
            c.stroke();
          }
        },
      });
    });
    c.restore();
  };
  /* trois rochers qui montent du fond, le plus loin d'abord */
  g.fixe = (c) => {
    if (FL) return;
    /* dv : son pied penche, pour laisser de l'eau libre entre les roches */
    for (const [n, w, k, dv = 0] of Q4
      ? [
          [3, 64, 0.46, 24],
          [2, 50, 0.38, -20],
          [1, 60, 0.28],
          [0, 76, 0.2],
        ]
      : [
          [2, 62, 0.42, -64],
          [1, 66, 0.3, 22],
          [0, 74, 0.2],
        ]) {
      const b = B[n],
        x = b.x + 8,
        y = b.y + 14 * q,
        col = mix(p.r, p.t, k),
        bas = H + V.BL;
      c.beginPath();
      c.moveTo(x - w * q, y + 6);
      c.bezierCurveTo(x - w * 0.62 * q, y + 34 * q, x - (w * 0.5 - dv * 0.6) * q, y + 110 * q, x - (w * 0.46 - dv) * q, bas);
      c.lineTo(x + (w * 0.5 + dv) * q, bas);
      c.bezierCurveTo(x + (w * 0.46 + dv * 0.6) * q, y + 110 * q, x + w * 0.66 * q, y + 30 * q, x + w * q, y + 6);
      c.closePath();
      P(c, col, y, H + 26);
      rocher(c, x, b.y + 22 * q, 72 * q, 23 * q, mix(col, p.t, 0.12), b.x);
    }
  };
  g.av = () => qui.filter((_, n) => bien(n)).length;
  g.bas = (d) => {
    if (S.on || joie) return;
    if (vol) vol.k = 1;
    const n = cible(d, -1);
    if (n < 0) return;
    /* toucher l'un puis l'autre échange aussi */
    if (choisi >= 0 && choisi !== n) {
      but = null;
      echange(choisi, n);
      pris = -1;
      return;
    }
    pris = n;
    but = dep = d;
  };
  g.bouge = (d) => {
    if (pris < 0) return;
    but = d;
    const n = cible(d, pris);
    if (n >= 0 && Math.hypot(d.x - dep.x, d.y - dep.y) > 40 && Math.hypot(d.x - B[n].x, d.y - B[n].y + 34) < 52) {
      echange(pris, n);
      pris = -1;
      but = null;
    }
  };
  g.haut = () => {
    if (pris < 0) return;
    const n = cible(but, pris),
      l = Math.hypot(but.x - dep.x, but.y - dep.y);
    if (l > 24 && n >= 0) echange(pris, n);
    else if (l <= 24) choisi = choisi === pris ? -1 : pris;
    pris = -1;
    but = null;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    S.maj(dt);
    for (const s of sons) {
      s.t -= dt;
      if (s.t <= 0) {
        Son.note(s.n, 0.11);
        fx.pop(B[s.e].x, B[s.e].y - 40, 7, 70, 4);
      }
    }
    sons = sons.filter((s) => s.t > 0);
    if (FL)
      B.forEach((b, n) => {
        /* sa feuille plie sous le poids de trop, remonte quand on l'allège, et toutes se relèvent à la fin */
        const l = loin(n) || enVol(n) ? -16 : joie ? -26 : (a[n] - qui[n]) * (a[n] > qui[n] ? 23 : 17),
          y1 = b.y0 + l * q + (CALME ? 0 : Math.sin(t * 1.3 + n * 1.9) * 3);
        b.vy += ((y1 - b.y) * 46 - b.vy * 8.5) * dt;
        b.y += b.vy * dt;
      });
    B.forEach((_, n) => {
      const c0 = pose(n),
        m = n === pris && but,
        nu = loin(n) || enVol(n),
        L = place(n),
        e = E[n],
        /* la coquille monte au-dessus du doigt dès qu'on la tire : on la voit toujours */
        leve = m ? 38 * cl(Math.hypot(but.x - dep.x, but.y - dep.y) / 30) : 0;
      D[n].x = vers(D[n].x, m ? but.x - c0.x : 0, m ? 22 : 11, dt);
      D[n].y = vers(D[n].y, m ? but.y - 10 - leve - c0.y : 0, m ? 22 : 11, dt);
      for (const k of ["x", "y", "s", "d"]) e[k] = vers(e[k], L[k], nu ? 12 : 7.5, dt);
      e.h = vers(e.h, nu ? 0 : bien(n) ? 0.8 : 0.22, 8, dt);
      e.l = vers(e.l, nu ? 1 : 0, 10, dt);
      /* la coquille arrive : il tend sa queue. Elle est là : il la glisse dedans */
      const q1 = enVol(n) ? (vol.k > 0.2 ? 0.6 : 0) : loin(n) ? (n !== pris && Math.hypot(D[n].x, D[n].y) < 60 ? 0.6 : 0) : 1;
      e.q += cl(q1 - e.q, -4 * dt, 2.6 * dt);
    });
    if (vol) {
      vol.k += dt / 0.62;
      if (vol.k >= 1) vol = null;
    }
    if (!vol && !joie && qui.every((_, n) => bien(n))) joie = 0.001;
    if (joie) {
      joie += dt;
      const b = pose(qui.indexOf(MX));
      if (!S.on) {
        g.star.x = b.x;
        g.star.y = b.y - Math.max(0, joie - 0.8) * 90;
        g.star.vie = cl((joie - 0.8) * 2.4);
      }
      if (joie > 1.5) S.go(V);
    }
    if (!S.on) {
      g.z.y = H * (FL ? 0.3 : 0.36) + Math.sin(t * 1.7) * 4;
      g.z.f = joie ? "ok" : "n";
    }
  };
  const trait = (c, col, w) => {
      c.strokeStyle = teinter(col);
      c.lineWidth = w;
      c.lineCap = c.lineJoin = "round";
    },
    pince = (c, x, y, r, rot) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.beginPath();
      c.moveTo(0, r * 0.8);
      c.bezierCurveTo(-r * 1.25, r * 0.6, -r * 1.2, -r * 1.1, -r * 0.12, -r * 1.25);
      c.quadraticCurveTo(-r * 0.42, -r * 0.5, 0, -r * 0.16);
      c.quadraticCurveTo(r * 0.42, -r * 0.6, r * 0.3, -r * 1.2);
      c.bezierCurveTo(r * 1.2, -r * 0.9, r * 1.1, r * 0.5, 0, r * 0.8);
      c.closePath();
      P(c, "#ff7a4a", -r * 1.2, r * 0.8);
      c.restore();
    };
  /* sa queue, du corps jusqu'à l'ouverture de sa coquille, où qu'elle soit posée */
  const queue = (c, n, t, x, y) => {
    const e = E[n],
      c0 = pose(n),
      r = RA[a[n]],
      serre = a[n] < qui[n],
      co = Math.cos(c0.r),
      si = Math.sin(c0.r),
      ox = (c0.x + (OUV.x * co - OUV.y * si) * r - x) / e.s,
      oy = (c0.y + (OUV.x * si + OUV.y * co) * r - y) / e.s,
      A = [3, -15],
      /* devant l'ouverture, puis dedans */
      M = serre ? queueVers(A, [ox - co * 7, oy - si * 7], co, si, 10, 4.6) : queueVers(A, [11, -16], 1, 0, 9, 7),
      vt = CALME ? 0 : t;
    let L = M;
    if (e.q < 0.6) {
      const b = Math.sin(vt * 2.6 + n) * 0.05 * (1 - e.q);
      L = deformer(
        ENROULEE.map(([u, v, w], i) => [u + b * i * 2.4, v + b * i * 4, w]),
        M,
        doux(e.q / 0.6),
      );
    } else if (a[n] <= qui[n]) {
      const w = Math.min(6.4, (OUV.b * r * 0.7) / e.s),
        I = serre
          ? queueVers(A, [ox + co * r * (0.34 / e.s), oy + si * r * (0.34 / e.s)], co, si, 10, w * 0.8)
          : queueVers(A, [ox + 9, oy + 2], 1, 0, 10, 8);
      L = deformer(M, I, doux((e.q - 0.6) / 0.4));
    }
    c.save();
    c.translate(x, y);
    c.scale(e.s, e.s);
    c.lineJoin = "round";
    queueMolle(c, L);
    c.restore();
  };
  /* le corps : les pattes, la tête, les pinces devant */
  const corps = (c, n, t, x, y) => {
    const e = E[n],
      nu = e.l > 0.4,
      ok = bien(n) && !nu,
      perdu = !nu && a[n] > qui[n],
      serre = !nu && a[n] < qui[n],
      vt = CALME ? 0 : t,
      c0 = pose(n),
      ox = cl((c0.x + D[n].x - B[n].x) / 90, -1, 1),
      oy = cl((c0.y + D[n].y - B[n].y + 40) / 90, -1, 1);
    c.save();
    c.translate(x, y);
    c.scale(e.s, e.s);
    c.lineCap = c.lineJoin = "round";
    const pas = nu ? Math.sin(vt * 11) * 2.4 : 0;
    const D1 = doucF();
    trait(c, "#e8713f", 5);
    [-13, -3, 8].forEach((u, i) => {
      if (D1)
        return membreF(c, (d) => (c.moveTo(u, -11 + d), c.quadraticCurveTo(u - 6, -12 + d, u - 7 + (i % 2 ? -pas : pas) + d, 0)), 5, u, -12, u - 7, 0);
      c.beginPath();
      c.moveTo(u, -11);
      c.quadraticCurveTo(u - 6, -12, u - 7 + (i % 2 ? -pas : pas), 0);
      c.stroke();
    });
    const tronc = (c) => {
      c.beginPath();
      c.moveTo(-24, -14);
      c.bezierCurveTo(-25, -31, 14, -33, 17, -17);
      c.bezierCurveTo(17, -2, -23, 0, -24, -14);
      c.closePath();
    };
    if (D1)
      peau(c, "cousinF", "#ff8f5e", [-26, -31, 46, 32], (c) => {
        tronc(c);
        peintF(c, "#ff8f5e", [-24, -29, 41, 28], { bo: 1.6, f: (c) => halo(c, -8, -9, 15, "#ffd9b4", 0.34) });
      });
    else {
      tronc(c);
      P(c, "#ff8f5e", -29, 0, { b: [-24, -29, 41, 28] });
    }
    for (const u of [-1, 1]) {
      const bx = -9 + u * 7.4,
        by = -39 + Math.sin(vt * 2.1 + u + n) * 0.8 - e.l * 2;
      if (D1) {
        membreF(c, (d) => (c.moveTo(-8 + u * 5 + d, -24), c.quadraticCurveTo(-8 + u * 6 + d, -31, bx + d, by + 4)), 4, -8 + u * 5, -23, bx, by + 4);
        blancF(c, bx, by, 6.8);
      } else {
        trait(c, "#e8713f", 4);
        c.beginPath();
        c.moveTo(-8 + u * 5, -24);
        c.quadraticCurveTo(-8 + u * 6, -31, bx, by + 4);
        c.stroke();
        rond(c, bx, by, 6.8);
        c.fillStyle = "#fffdf6";
        c.fill();
      }
      if (ok) {
        c.lineWidth = 2.1;
        c.strokeStyle = "#1b2a49";
        c.beginPath();
        c.arc(bx, by + 1.8, 3.6, PI * 1.1, PI * 1.9);
        c.stroke();
      } else {
        const gx = nu ? ox * 2.6 : perdu ? Math.sin(vt * 1.6 + n) * 2.6 : 2.2,
          gy = nu ? oy * 2.6 : perdu ? 0.6 : -1.8;
        rond(c, bx + gx, by + gy, perdu ? 2.7 : 3.3);
        c.fillStyle = "#1b2a49";
        c.fill();
        rond(c, bx + gx + 1, by + gy - 1.1, 1.05);
        c.fillStyle = "#fff";
        c.fill();
      }
    }
    c.strokeStyle = "#5c2438";
    c.lineWidth = 2.2;
    if (ok) {
      c.beginPath();
      c.arc(-9, -17.5, 5, 0.25, PI - 0.25);
      c.stroke();
      c.fillStyle = "rgba(255,110,130,.5)";
      ell(c, -20, -16, 3, 2);
      c.fill();
      ell(c, 2, -16, 3, 2);
      c.fill();
    } else if (nu) {
      ell(c, -9, -14, 2.3, 2.9);
      c.fillStyle = "#5c2438";
      c.fill();
    } else {
      c.beginPath();
      c.moveTo(-14, -12.4);
      c.quadraticCurveTo(-9, serre ? -17.4 : -14.6, -4, -12.4);
      c.stroke();
    }
    const lev = ok && joie ? Math.abs(Math.sin(joie * 7 + n)) * 8 * cl(3 - joie) : 0;
    if (D1) {
      membreF(c, (d) => (c.moveTo(-18, -10 + d), c.quadraticCurveTo(-28, -6 + d, -30, -10 - lev + d)), 4.6, -17, -11, -30, -9 - lev);
      pinceF(c, -31, -14 - lev, 8.6, -0.35);
      membreF(c, (d) => (c.moveTo(4, -8 + d), c.quadraticCurveTo(2, -2 + d, -3, -4 - lev * 0.6 + d)), 4.6, 5, -9, -3, -4);
      pinceF(c, -4, -7 - lev * 0.6, 5.6, 0.25, 1);
      return c.restore();
    }
    trait(c, "#e8713f", 4.6);
    c.beginPath();
    c.moveTo(-18, -10);
    c.quadraticCurveTo(-28, -6, -30, -10 - lev);
    c.stroke();
    pince(c, -31, -14 - lev, 8.6, -0.35);
    c.beginPath();
    c.moveTo(4, -8);
    c.quadraticCurveTo(2, -2, -3, -4 - lev * 0.6);
    c.stroke();
    pince(c, -4, -7 - lev * 0.6, 5.6, 0.25);
    c.restore();
  };
  const clarte = (c, x, y, n) => {
    const r = RA[a[n]];
    halo(c, x, y, r * 1.9, bien(n) ? "#ffe9a6" : COL[a[n]], E[n].h);
    /* l'étoile est dans la grande : une lueur le dit */
    if (a[n] === MX && !joie) halo(c, x, y, r * 1.25, "#ffe49a", 0.8);
  };
  /* où est la coquille n en vol, et si elle est déjà près de lui */
  const enRoute = (n) => {
    const u = doux(vol.k),
      h = Math.sin(PI * u) * 64,
      p1 = pose(n),
      d = n === vol.n,
      de = d ? vol.de : vol.C;
    return {
      x: lerp(de.x, p1.x, u),
      y: lerp(de.y, p1.y, u) - h * (d ? 0.4 : 1),
      r: lerp(de.r, p1.r, u) + Math.sin(PI * u) * (d ? 0.3 : -0.3),
      pres: vol.k > 0.55,
    };
  };
  const tiree = (n) => {
    const c0 = pose(n),
      l = Math.hypot(D[n].x, D[n].y);
    return { x: c0.x + D[n].x, y: c0.y + D[n].y, r: c0.r + cl(D[n].x * 0.002, -0.2, 0.2), pres: l < RA[a[n]] * 0.75 };
  };
  const seule = (c, n, q) => {
    if (enVol(n)) halo(c, q.x, q.y, RA[a[n]] * 1.8, COL[a[n]], 0.5);
    else if (pris === n) halo(c, q.x, q.y, 78, "#ffffff", 0.6);
    else clarte(c, q.x, q.y, n);
    conque(c, q.x, q.y, RA[a[n]] * (pris === n ? 1.05 : 1), COL[a[n]], q.r, 1);
  };
  /* la coquille, sa queue qui y entre, puis lui devant. Seule la queue disparaît derrière le bord : elle est plus mince que l'ouverture */
  const bete = (c, n, t) => {
    const nu = loin(n) || enVol(n),
      e = E[n],
      serre = !nu && a[n] < qui[n],
      tr = serre && !CALME ? Math.sin(t * 16) * 1.1 : 0,
      y = e.y - (joie ? Math.abs(Math.sin(joie * 7 + n)) * 8 * cl(3 - joie) : 0);
    if (nu) {
      const q = enVol(n) ? enRoute(n) : tiree(n);
      if (q.pres) seule(c, n, q);
      queue(c, n, t, e.x, y);
      return corps(c, n, t, e.x, y);
    }
    const c0 = pose(n),
      r = RA[a[n]],
      px = c0.x + tr,
      py = c0.y - (e.y - y),
      dedans = () => {
        c.translate(px, py);
        c.rotate(c0.r);
        c.scale(r, r);
        c.beginPath();
        ouverture(c);
      },
      retour = () => {
        c.scale(1 / r, 1 / r);
        c.rotate(-c0.r);
        c.translate(-px, -py);
        c.clip();
      };
    clarte(c, px, py, n);
    if (choisi === n) {
      c.setLineDash([6, 7]);
      c.lineWidth = 3;
      c.strokeStyle = "#fff";
      rond(c, px, py, r + 9);
      c.stroke();
      c.setLineDash([]);
    }
    conque(c, px, py, r, COL[a[n]], c0.r, 1);
    c.save();
    if (e.q > 0.6) {
      const u = Math.cos(OUV.r) * OUV.b,
        w = Math.sin(OUV.r) * OUV.b;
      dedans();
      c.moveTo(OUV.x - w, OUV.y + u);
      c.lineTo(OUV.x - w, 9);
      c.lineTo(-12, 9);
      c.lineTo(-12, -9);
      c.lineTo(OUV.x + w, -9);
      c.lineTo(OUV.x + w, OUV.y - u);
      c.closePath();
      retour();
    }
    if (e.d < 0.5) queue(c, n, t, e.x + tr, y);
    c.restore();
    c.save();
    /* perdu dans une grande : il est tout au fond */
    if (e.d > 0.93) {
      dedans();
      c.rect(OUV.x - OUV.a * 0.9, OUV.y - OUV.b * 1.5, OUV.a * 1.7, OUV.b * 1.1);
      retour();
    }
    corps(c, n, t, e.x + tr, y);
    c.restore();
    /* l'ombre de la coquille sur ce qui y entre */
    c.save();
    dedans();
    c.clip();
    const f = c.createLinearGradient(OUV.x - OUV.a * 0.5, 0, OUV.x + OUV.a, 0);
    f.addColorStop(0, "rgba(28,16,48,0)");
    f.addColorStop(1, `rgba(28,16,48,${e.d > 0.5 ? 0.5 : 0.86})`);
    c.fillStyle = f;
    c.fillRect(-2, -2, 4, 4);
    c.restore();
  };
  g.dessin = (c, t) => {
    if (FL) {
      [2, 3, 0, 1].forEach((n) => (feuille(c, n, t), bete(c, n, t)));
      /* la butte d'où sortent les tiges : une herbe plus claire dessus, et en bas elle se perd dans l'eau */
      if (V.oy) {
        const y0 = H * 0.985,
          y1 = H + V.BL * 0.72,
          f = c.createLinearGradient(0, y0, 0, y1),
          e = mix(p.r, p.t, 0.12);
        f.addColorStop(0, e);
        f.addColorStop(0.3, mix(e, p.b, 0.4));
        f.addColorStop(1, al(mix(e, p.b, 0.8), 0));
        for (let j = 0; j < 30; j++) {
          const x = V.L + 4 + ((V.R - V.L) * j) / 29,
            h = 16 + 20 * rnd(j + 3),
            y = butte(x) + 5;
          c.beginPath();
          c.moveTo(x - 3.4, y);
          c.quadraticCurveTo(x - 2, y - h * 0.6, x + (rnd(j) - 0.5) * 16, y - h);
          c.quadraticCurveTo(x + 3, y - h * 0.5, x + 3.4, y);
          c.closePath();
          c.fillStyle = j % 3 ? mix(e, "#86b85e", 0.35) : mix(e, "#a9cf74", 0.5);
          c.fill();
        }
        c.fillStyle = f;
        c.beginPath();
        c.moveTo(V.L - 90, y1);
        for (let x = V.L - 90; x <= V.R + 90; x += x < V.L || x > V.R - 14 ? 7 : 14) c.lineTo(x, Math.min(y1, butte(x) + penteB(V, x)));
        c.lineTo(V.R + 90, y1);
        c.closePath();
        c.fill();
      }
    } else ORD.forEach((n) => bete(c, n, t));
    /* celles qui voyagent passent devant tout le monde */
    B.forEach((_, n) => {
      if (!loin(n) && !enVol(n)) return;
      const q = enVol(n) ? enRoute(n) : tiree(n);
      if (!q.pres) seule(c, n, q);
    });
    fx.dessin(c);
  };
  /* la plus grande d'abord : une bonne coquille après l'autre */
  g.indice = (k) => {
    if (joie) return null;
    const n = ORD.map((s) => qui.indexOf(s)).find((m) => !bien(m));
    if (n === undefined) return null;
    const A = pose(a.indexOf(qui[n])),
      C = pose(n),
      u = doux((k - 0.2) / 0.5);
    return { x: lerp(A.x, C.x, u), y: lerp(A.y, C.y, u) - Math.sin(u * PI) * 20, p: k > 0.12 && k < 0.8 ? 1 : 0 };
  };
  return g;
};

/* Le poulpe caméléon : glisser la perle jusqu'à la couleur du fond. Quand on ne le voit plus, il est content : il a bien joué à cache-cache */
/* o.nuances : la couleur de gauche à droite, et du plus clair au plus sombre de haut en bas. Une goutte au-dessus du doigt la montre */
JEUX.cameleon = (V, o = {}) => {
  const H = V.H,
    q = cl(H / 800, 0.72, 1),
    fx = FX(),
    ARC = ["#ff86ad", "#ffae66", "#ffe07a", "#76d49c", "#5fb6f5", "#b18bf2"],
    couleur = (v) => {
      const n = cl(v) * 5,
        i = Math.min(4, Math.floor(n));
      return mix(ARC[i], ARC[i + 1], n - i);
    },
    NU = !!o.nuances,
    /* o.lune : le poulpe a peur du bruit. La lune passe sur le corail, sa couleur glisse sans arrêt, et on la suit jusqu'à ce qu'il soit
       rassuré */
    LU = !!o.lune,
    NP2 = LU ? 2 : 3,
    GR = LU ? Gronde(V, { per: 3.6, pret: 1, fort: 0.55 }) : null,
    voie = (t, i) => 0.5 + 0.3 * Math.sin(t * 0.62 + i * 2.4) + 0.13 * Math.sin(t * 1.17 + i),
    BUT = LU ? [voie(0, 0), voie(0, 1)] : NU ? [0.55, 0.78, 0.12] : [0.62, 0.17, 0.92],
    BU2 = NU ? [0.18, 0.82, 0.68] : [0.5, 0.5, 0.5] /* 0 = tout clair, 1 = tout sombre */,
    nuance = (v, u) => {
      const h = couleur(v);
      return !NU ? h : u < 0.5 ? mix(h, "#ffffff", (0.5 - u) * 1.36) : mix(h, "#232a5e", (u - 0.5) * 1.3);
    },
    PO = [
      [200, 0.44],
      [150, 0.4],
      [250, 0.46],
    ],
    X0 = 48,
    LA = 304,
    YB = H * (NU ? 0.79 : 0.8),
    HN = 104 * q /* la hauteur du nuancier */,
    CY = H * (NU ? 0.425 : 0.44),
    R = 166 * q,
    g = { z: { x: 60, y: H * 0.2, s: 1.3 * q, f: "n", r: 0 }, star: { x: 330, y: H * 0.2, r: 16, vie: 0.35 }, gagne: false },
    B = BOND(g);
  /* là où on glisse le doigt : la phrase du conte n'y va pas */
  g.garde = [[X0 - 20, YB - (NU ? HN / 2 + 12 : 19) - 4, X0 + LA + 20, YB + (NU ? HN / 2 + 12 : 19) + 4]];
  let i = 0,
    v = 0.05,
    vv = 0.05,
    tient = 0,
    cache = 0,
    fd = BUT[0],
    f1 = BUT[0],
    pos = { x: PO[0][0], y: PO[0][1] * H },
    fin = 0,
    ap = 1,
    u1 = 0.5,
    uu = 0.5,
    gd = BU2[0],
    g1 = BU2[0],
    tenu = 0,
    go = 0,
    tl = 0,
    cou = 0 /* son courage, de 0 à 1 */,
    fri = 0;
  /* à quel point on est loin de la bonne couleur */
  const loin = () => (NU ? Math.hypot(vv - BUT[i], (uu - BU2[i]) * 0.6) : Math.abs(vv - BUT[i]));
  const met = (d) => {
    if (cache || fin) return;
    tenu = 1;
    v = cl((d.x - X0) / LA);
    if (NU) {
      u1 = cl((d.y - YB) / HN + 0.5);
      if (Math.abs(v - BUT[i]) < 0.065 && Math.abs(u1 - BU2[i]) < 0.13) {
        v = BUT[i];
        u1 = BU2[i];
      }
    } else if (!LU && Math.abs(v - BUT[i]) < 0.055) v = BUT[i];
  };
  g.av = () => (LU ? i * 20 + Math.floor(cou * 8) : i * 20 + Math.round(v * 10));
  g.bas = met;
  g.bouge = met;
  g.haut = () => {
    tenu = 0;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B.maj(dt);
    uu = vers(uu, u1, 12, dt);
    if (LU) {
      /* tant que personne n'a rien touché, elle attend presque */
      if (!cache && !fin) tl += dt * (cou > 0 || tenu ? 1 : 0.35);
      BUT[i] = voie(tl, i);
      GR.maj(dt, fin);
      fri = Math.max(0, fri - dt * 1.4);
      if (GR.touche(g, pos.x, pos.y)) fri = 1;
    }
    g1 = vers(g1, BU2[i], 4.5, dt);
    gd = vers(gd, g1, 4.5, dt);
    go = vers(go, tenu && !cache && !fin ? 1 : 0, 12, dt);
    ap = cache > 0.92 ? Math.max(0, ap - dt / 0.3) : Math.min(1, ap + dt / 0.55);
    vv = vers(vv, v, 12, dt);
    f1 = vers(f1, BUT[i], LU ? 14 : 4.5, dt);
    fd = vers(fd, f1, LU ? 14 : 4.5, dt);
    if (B.on) return;
    g.z.y = H * 0.2 + Math.sin(t * 1.7) * 3;
    g.star.vie = vers(g.star.vie, 0.35 + (fin ? 3 : i) * 0.22, 4, dt);
    if (fin) {
      fin += dt;
      if (fin > 0.9) B.go(V);
      return;
    }
    if (cache) {
      cache += dt;
      if (cache > 1.25) {
        cache = 0;
        ap = 0;
        cou = 0;
        if (i === NP2 - 1) {
          fin = 0.001;
          g.z.f = "ok";
        } else {
          i++;
          pos = { x: PO[i][0], y: PO[i][1] * H };
          g.z.f = "n";
        }
      }
      return;
    }
    if (LU) {
      /* caché, il reprend courage ; à découvert, il en perd un peu, jamais tout */
      const ok = loin() < 0.085;
      cou = ok ? Math.min(1, cou + dt / 3.4) : Math.max(0, cou - dt * 0.05);
      tient = cou >= 1 ? 1 : 0;
      g.z.f = ok ? "n" : fri > 0.4 ? "inquiet" : "n";
    } else tient = loin() < 0.03 ? tient + dt : 0;
    if (tient > 0.3) {
      tient = 0;
      cache = 0.001;
      g.z.f = "ok";
      Son.note(3 + i, 0.13);
      for (let n = 0; n < 3; n++) fx.pop(pos.x + (n - 1) * 40, pos.y, 4, 60, 4);
    }
  };
  if (LU) g.avant = g.glisse = GR.dessin.bind(GR);
  const poulpe = (c, t) => {
    const ec = LU ? Math.max(0, loin() - 0.05) : loin(),
      vis = fin ? 1 : cache ? Math.max(0, 1 - cache * 3) * 0.16 : cl(ec * 9, 0.16, 1),
      s = 2.5 * q * (0.55 + 0.45 * doux(ap)),
      col = teinter(fin ? "#ffb0c4" : nuance(vv, uu));
    c.save();
    c.globalAlpha *= doux(ap * 1.6);
    c.translate(pos.x + (LU && !CALME ? Math.sin(t * 40) * (0.8 + 3 * fri) * (1 - cou) : 0), pos.y + Math.sin(t * 1.6) * 3);
    c.scale(s, s);
    c.lineCap = "round";
    FAUNE.cameleon(c, col, vis, t);
    for (const e of [-6.6, 6.6]) oeilF(c, e, -3, 3.3, cache && cache < 1 ? 0 : 1);
    if ((ec < 0.16 && (!LU || cou > 0.45)) || cache || fin) sourire(c, 0, 4, 3.6);
    else {
      c.beginPath();
      c.moveTo(-3, 5);
      c.quadraticCurveTo(0, 3.4, 3, 5);
      c.lineWidth = 1.3;
      c.strokeStyle = "#1b2a49";
      c.stroke();
    }
    c.restore();
  };
  const nuancier = (c) => {
    const x = X0 + vv * LA,
      y = YB + (uu - 0.5) * HN,
      f = c.createLinearGradient(X0, 0, X0 + LA, 0),
      f2 = c.createLinearGradient(0, YB - HN / 2, 0, YB + HN / 2),
      col = teinter(nuance(vv, uu));
    ARC.forEach((h, n) => f.addColorStop(n / 5, teinter(h)));
    f2.addColorStop(0, "rgba(255,255,255,.68)");
    f2.addColorStop(0.5, "rgba(255,255,255,0)");
    f2.addColorStop(0.5, "rgba(35,42,94,0)");
    f2.addColorStop(1, "rgba(35,42,94,.65)");
    c.beginPath();
    c.roundRect(X0 - 16, YB - HN / 2 - 12, LA + 32, HN + 24, 22);
    c.fillStyle = f;
    c.fill();
    c.fillStyle = f2;
    c.fill();
    c.lineWidth = 3.4;
    c.strokeStyle = "rgba(255,255,255,.9)";
    c.stroke();
    halo(c, x, y, 52, "#ffffff", 0.6);
    rond(c, x, y, 21);
    c.fillStyle = "#fff";
    c.fill();
    rond(c, x, y, 15.5);
    c.fillStyle = col;
    c.fill();
    /* une goutte au-dessus du doigt : la couleur choisie reste visible */
    if (go > 0.03) {
      const yg = y - 62 * go,
        r = 25 * go;
      c.beginPath();
      c.moveTo(x, y - 20);
      c.quadraticCurveTo(x - r * 0.5, yg + r * 1.2, x - r * 0.88, yg + r * 0.5);
      c.arc(x, yg, r, PI * 0.84, PI * 0.16);
      c.quadraticCurveTo(x + r * 0.5, yg + r * 1.2, x, y - 20);
      c.fillStyle = "#fff";
      c.fill();
      rond(c, x, yg, Math.max(0.1, r - 4.5));
      c.fillStyle = col;
      c.fill();
    }
    fx.dessin(c);
  };
  g.dessin = (c, t) => {
    if (LU && !SOLIDE) halo(c, 200, CY, R * 1.5, "#eaf0ff", 0.4);
    blob(c, 200, CY, R, R * 0.98, 7, 12, 0.07);
    c.save();
    c.fillStyle = teinter(nuance(fd, gd));
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = "rgba(255,255,255,.55)";
    c.stroke();
    c.clip();
    c.fillStyle = "rgba(255,255,255,.17)";
    for (let n = 0; n < 46; n++) {
      rond(c, 200 + (((n * 67) % 100) / 100 - 0.5) * 2 * R, CY + (((n * 41) % 100) / 100 - 0.5) * 2 * R, (9 + (n % 3) * 5) * q);
      c.fill();
    }
    if (LU && !SOLIDE) {
      /* le rayon de lune passe dessus */
      const x = 200 + Math.sin(tl * 0.62 + i * 2.4) * R * 0.8;
      c.fillStyle = "rgba(255,255,255,.2)";
      c.beginPath();
      c.moveTo(x - 14, CY - R);
      c.lineTo(x + 30, CY - R);
      c.lineTo(x + 10, CY + R);
      c.lineTo(x - 62, CY + R);
      c.closePath();
      c.fill();
    }
    poulpe(c, t);
    c.restore();
    if (LU && !fin && !cache && cou > 0.01) rondPlein(c, pos.x, pos.y, 84 * q, cou, doux(ap) * cl(cou * 8));
    /* trouvé : le nuancier ne sert plus, il s'efface */
    const va = fin ? 1 - doux(fin / 0.6) : 1;
    if (va <= 0.01) return fx.dessin(c);
    c.save();
    c.globalAlpha = va;
    if (NU) {
      nuancier(c);
      return c.restore();
    }
    /* le bandeau de couleurs, et la perle qu'on glisse */
    const f = c.createLinearGradient(X0, 0, X0 + LA, 0),
      x = X0 + vv * LA,
      col = teinter(couleur(vv));
    ARC.forEach((h, n) => f.addColorStop(n / 5, teinter(h)));
    c.beginPath();
    c.roundRect(X0 - 16, YB - 15, LA + 32, 30, 15);
    c.fillStyle = f;
    c.fill();
    c.lineWidth = 3.4;
    c.strokeStyle = "rgba(255,255,255,.9)";
    c.stroke();
    halo(c, x, YB, 62, "#ffffff", 0.6);
    rond(c, x, YB, 23);
    c.fillStyle = "#fff";
    c.fill();
    rond(c, x, YB, 17);
    c.fillStyle = col;
    c.fill();
    c.restore();
    fx.dessin(c);
  };
  g.indice = (k) => {
    const w = doux((k - 0.18) / 0.5);
    return cache || fin
      ? null
      : {
          x: lerp(X0 + v * LA, X0 + BUT[i] * LA, w),
          y: NU ? YB + (lerp(u1, BU2[i], w) - 0.5) * HN : YB + 6,
          p: k > 0.12 && k < 0.86 ? 1 : 0,
        };
  };
  return g;
};

/* Les éclats à deux faces : dans le même tas, deux souvenirs. L'un se voit d'un côté, l'autre du côté opposé. Le dernier tas garde l'étoile */
const FIG_COQUILLE = {
    col: ["#ffb0c4", "#ffd0da", "#ff8fb0"],
    f: [
      [14, 62],
      ...Array.from({ length: 13 }, (_, i) => {
        const a = PI * 0.13 - (i * PI * 1.26) / 12,
          r = i % 2 ? 66 : 80;
        return [Math.cos(a) * r, Math.sin(a) * r + 6];
      }),
      [-14, 62],
    ],
  },
  FIG_FLOCON = {
    col: ["#bfe9ff", "#e6f8ff", "#8fc8f2"],
    f: Array.from({ length: 24 }, (_, i) => {
      const a = -PI / 2 + ((i >> 2) * TAU) / 6 + [0, 0.28, PI / 6, PI / 3 - 0.28][i % 4],
        r = [82, 54, 27, 54][i % 4];
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
  };
/* les images que Filou a cousues : un poisson et une méduse, avec leurs petits. Puis lui, et personne à côté */
const FIG_AMIS = {
    ...FIGURES[0],
    apres(c, t, a) {
      for (const [x, y, s, col] of [
        [-52, -74, 1.5, "#ffc76b"],
        [44, 72, 1.3, "#8cf0c0"],
        [-30, 78, 1.1, "#ffb0d0"],
      ])
        poisson(c, x + (1 - a) * -30, y + Math.sin(t * 2 + x) * 3, s * a, col, 0, t + x);
      oeilF(c, 40, -7, 6 * a);
    },
  },
  FIG_MEDUSE = {
    col: ["#c9b0ff", "#e2d2ff", "#a98cf0"],
    f: [
      [74, 6],
      [66, -34],
      [40, -64],
      [0, -76],
      [-40, -64],
      [-66, -34],
      [-74, 6],
      [-50, 10],
      [-54, 74],
      [-24, 14],
      [-16, 86],
      [0, 14],
      [16, 86],
      [24, 14],
      [54, 74],
      [50, 10],
    ],
    apres(c, t, a) {
      for (const [x, y, r, col] of [
        [-88, 52, 13, "#ffb0d8"],
        [90, 40, 15, "#9fd8ff"],
      ])
        meduse(c, x, y + Math.sin(t * 1.6 + x) * 4, r * a + 0.1, col, t + x);
      for (const s of [-1, 1]) oeilF(c, s * 20, -26, 6.4 * a);
    },
  },
  FIG_FILOU = {
    col: ["#8fd6c6", "#a9e6d6", "#6fbfb6", "#ff8a5a", "#ffa070", "#f07048"],
    /* les huit premiers côtés sont sa coquille */
    co: (i) => ((i >> 1) % 21 < 8 ? 0 : 3) + (i % 3),
    f: [
      [22, 44],
      [58, 34],
      [82, 8],
      [84, -26],
      [62, -54],
      [32, -62],
      [12, -46],
      [6, -28],
      [2, -40],
      [2, -74],
      [-14, -78],
      [-14, -38],
      [-22, -36],
      [-34, -76],
      [-50, -70],
      [-36, -22],
      [-54, -20],
      [-88, -30],
      [-96, 6],
      [-66, 22],
      [-40, 46],
    ],
    /* il regarde d'un côté, puis de l'autre, puis il baisse les yeux */
    d: 3.1,
    apres(c, t, a, k) {
      const r = k < 0.7 ? 0 : k < 1.4 ? -1 : k < 2.1 ? 1 : 0,
        b = k < 2.1 ? 0 : 1;
      for (const [x, y] of [
        [-7, -72],
        [-43, -68],
      ]) {
        rond(c, x, y, 12 * a);
        c.fillStyle = "#fffdf6";
        c.fill();
        rond(c, x + r * 4.5, y + 1 + b * 5, 5.4 * a);
        c.fillStyle = "#1b2a49";
        c.fill();
      }
      c.lineCap = "round";
      c.lineWidth = 3.2;
      c.strokeStyle = al("#5c2438", a);
      c.beginPath();
      c.moveTo(-32, 14 + 3 * b);
      c.quadraticCurveTo(-22, 14 - 5 * b, -12, 14 + 3 * b);
      c.stroke();
    },
  };
/* une figure coupée en morceaux, chacun à sa profondeur */
const enEclats = (F, g) => {
  const n = F.f.length,
    L = [],
    m = (i) => 0.5 + rnd((i % n) + g) * 0.16;
  for (let i = 0; i < n; i++) {
    const a = F.f[i],
      b = F.f[(i + 1) % n],
      A = [a[0] * m(i), a[1] * m(i)],
      B = [b[0] * m(i + 1), b[1] * m(i + 1)];
    L.push([a, b, B, A], [A, B, [0, 0]]);
  }
  return L.map((p, i) => {
    const cx = p.reduce((s, v) => s + v[0], 0) / p.length,
      cy = p.reduce((s, v) => s + v[1], 0) / p.length;
    let z = (rnd(i * 3 + g * 7) - 0.5) * 2;
    if (Math.abs(z) < 0.25) z = 0.4 * Math.sign(z || 1);
    return { p: p.map(([x, y]) => [x - cx, y - cy]), cx, cy, z, c: F.co ? F.co(i) : i % 3 };
  });
};
/* o.tissu : dans la laine de Filou, ce sont les images qu'il a cousues */
JEUX.eclats2 = (V, o = {}) => {
  const H = V.H,
    X = 200,
    Y = H * 0.43,
    fx = FX(),
    /* en laine, c'est la troisième fois : la main ne vient que si on n'y arrive pas */
    AI = o.tissu ? Rare({ vain: 5, calme: 5, long: 15 }) : null,
    TAS = (
      o.tissu
        ? [
            [
              { F: FIG_AMIS, b: [-0.66, -0.4] },
              { F: FIG_MEDUSE, b: [0.7, 0.36] },
            ],
            [
              { F: FIG_FILOU, b: [0.6, -0.5] },
              { F: FIGURES[2], b: [-0.66, 0.44], attend: 1 } /* elle ne vient qu'après lui */,
            ],
          ]
        : [
            [
              { F: FIG_COQUILLE, b: [0.66, -0.42] },
              { F: FIGURES[0], b: [-0.7, 0.34] },
            ],
            [
              { F: FIG_FLOCON, b: [-0.62, -0.48] },
              { F: FIGURES[2], b: [0.64, 0.46] },
            ],
          ]
    ).map((T2, t) => T2.map((e, i) => ({ ...e, L: enEclats(e.F, t * 2 + i + 5), ok: 0, a: e.attend ? 0 : 1 }))),
    g = { z: { x: 200, y: H * 0.8, s: 1.5, f: "n", r: 0 }, star: { x: X, y: Y, r: 17, vie: 0, voile: 1 }, gagne: false };
  let f = 0 /* le tas */,
    v = { x: 0.02, y: 0.05 },
    q = null,
    q0 = null,
    fin = 0,
    dur = 1.4,
    tu = null /* la figure qui vient d'être retrouvée */,
    ap = 1,
    hl = 0;
  const attend = (e) => e.attend && !e.ok && TAS[f].some((x) => x !== e && !x.ok),
    reste = () => TAS[f].filter((e) => !e.ok && !attend(e)),
    ec = (e) => Math.hypot(v.x - e.b[0], v.y - e.b[1]),
    proche = () => reste().sort((a, b) => ec(a) - ec(b))[0];
  g.av = () => f * 2 + TAS[f].filter((e) => e.ok).length;
  g.bas = (d) => {
    q = d;
    q0 = { x: v.x, y: v.y };
  };
  g.bouge = (d) => {
    if (q && fin <= 0) {
      v.x = cl(v.x + (d.x - q.x) / 150, -1.1, 1.1);
      v.y = cl(v.y + (d.y - q.y) / 170, -1.1, 1.1);
    }
    q = d;
  };
  g.haut = () => {
    if (AI && q && q0 && fin <= 0 && Math.hypot(v.x - q0.x, v.y - q0.y) > 0.15) AI.rate();
    q = null;
  };
  let tient = 0;
  g.maj = (dt, t) => {
    fx.maj(dt);
    hl = vers(hl, fin > 0.3 ? 1 : 0, 6, dt);
    if (AI) (fin > 0 ? AI.bien : AI.maj)(dt, q, ap >= 1);
    ap = Math.min(1, ap + dt / 0.6);
    g.z.y = H * 0.8 + Math.sin(t * 1.5) * 4;
    for (const e of TAS[f])
      e.a = vers(e.a, attend(e) || (e.attend && !e.ok && fin > 0) ? 0 : e.ok ? (e === tu && fin > 0.35 ? 1 : 0) : fin > 0 ? 0.16 : 1, 7, dt);
    if (fin > 0) {
      fin -= dt;
      /* devant l'image où Filou est seul, il ne saute pas de joie */
      g.z.f = tu && tu.F.d ? (dur - fin < 0.9 ? "oh" : "inquiet") : "ok";
      const der = f === TAS.length - 1 && !reste().length;
      if (der) g.star.vie = vers(g.star.vie, 1, 4, dt);
      if (fin > 0) return;
      if (der) {
        fin = 0.01;
        g.gagne = true;
      } else {
        tu = null;
        if (!reste().length) {
          f++;
          ap = 0;
        }
      }
      return;
    }
    /* tout près d'un bon endroit, la vue s'y pose d'elle-même, quel que soit le souvenir */
    const e = proche(),
      l = ec(e);
    if (l < 0.2) {
      v.x = vers(v.x, e.b[0], 5, dt);
      v.y = vers(v.y, e.b[1], 5, dt);
    }
    tient = l < 0.05 ? tient + dt : 0;
    if (tient > 0.12) {
      tient = 0;
      e.ok = 1;
      tu = e;
      fin = f === TAS.length - 1 && !reste().length && !e.F.d ? 1.1 : e.F.d || (e.F.apres ? 1.9 : 1.4);
      dur = fin;
      Son.note(2 + g.av() * 1.5, 0.14, 2);
      fx.pop(X, Y, 12, 130, 5);
    }
    g.z.f = "n";
    g.z.x = vers(g.z.x, 200 + v.x * 60, 4, dt);
  };
  g.dessin = (c, t) => {
    for (let i = 0; i < 26; i++) {
      const z = 0.3 + rnd(i) * 1.1;
      halo(c, X + (rnd(i + 4) - 0.5) * 420 + v.x * z * 60, Y + (rnd(i + 8) - 0.5) * 520 + v.y * z * 50, 5 * z + 3, "#ffffff", 0.4);
    }
    const P0 = tu || proche();
    if (P0) halo(c, X, Y, 170, P0.F.col[1], 0.12 + (1 - cl(ec(P0) / 0.9)) * 0.3 * doux(ap) + 0.4 * hl);
    for (const F of TAS[f]) {
      if (F.a < 0.02) continue;
      const ici = F === tu,
        dx = ici ? 0 : v.x - F.b[0],
        dy = ici ? 0 : v.y - F.b[1],
        l = Math.hypot(dx, dy),
        t1 = Math.max(0, dur - fin),
        saut = ici && fin > 0 && !CALME ? 1 + Math.sin(t1 * 6) * 0.05 * Math.exp(-t1 * 2) : 1;
      c.save();
      c.globalAlpha *= F.a;
      c.translate(X, Y);
      c.scale(1.25 * saut * (0.7 + 0.3 * F.a), 1.25 * saut * (0.7 + 0.3 * F.a));
      for (const s of F.L) {
        const m = 150 * s.z,
          vu = doux(ap * 1.8 - (Math.abs(s.z) - 0.25)),
          e = (1 + s.z * l * 0.26) * (0.4 + 0.6 * vu);
        if (vu < 0.02) continue;
        c.save();
        c.globalAlpha *= vu;
        c.translate(s.cx + dx * m, s.cy + dy * m);
        c.rotate(dx * s.z * 1.5);
        c.scale(e, e);
        facettes(c, s.p);
        P(c, F.F.col[s.c], -30, 30);
        c.restore();
      }
      if (ici && F.F.apres && fin > 0) F.F.apres(c, CALME ? 0 : t, doux(t1 * 2.6), t1);
      c.restore();
    }
    for (let i = 0; i < 4; i++) perle(c, X - 36 + i * 24, Y + 158, 6, i < g.av() ? "#ffe39a" : "#7f98bc");
    fx.dessin(c);
  };
  if (AI) g.demo = () => AI.cache();
  g.indice = (k) => {
    if (fin > 0) return null;
    const e = proche(),
      u = doux((k - 0.2) / 0.5),
      dx = (e.b[0] - v.x) * 150,
      dy = (e.b[1] - v.y) * 170,
      p = k > 0.14 && k < 0.84 ? 1 : 0;
    return q ? { x: q.x + cl(dx, -5, 5), y: q.y + cl(dy, -5, 5), p } : { x: X - dx * 0.4 + dx * u, y: Y + 60 - dy * 0.4 + dy * u, p };
  };
  return g;
};

/* un phoque assis, qui tient quelque chose sur son nez */
function phoque(c, x, y, s, t) {
  const r = CALME ? 0 : Math.sin(t * 1.3) * 0.02;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(r);
  if (ST !== "laine" && !SOLIDE) {
    phoqueF(c);
    c.restore();
    return;
  }
  c.lineCap = c.lineJoin = "round";
  /* la queue */
  c.beginPath();
  c.moveTo(112, 70);
  c.bezierCurveTo(140, 58, 166, 42, 178, 22);
  c.bezierCurveTo(190, 40, 186, 58, 176, 68);
  c.bezierCurveTo(192, 72, 200, 84, 200, 98);
  c.bezierCurveTo(176, 100, 140, 100, 108, 98);
  c.closePath();
  P(c, "#6d86b8", 22, 100);
  /* le corps, le cou et la tête d'un seul tenant */
  c.beginPath();
  c.moveTo(-70, -58);
  c.bezierCurveTo(-62, -84, -22, -92, 0, -70);
  c.bezierCurveTo(26, -42, 30, -20, 62, 6);
  c.bezierCurveTo(104, 34, 132, 58, 128, 84);
  c.bezierCurveTo(124, 104, 60, 106, 0, 104);
  c.bezierCurveTo(-40, 104, -58, 84, -52, 52);
  c.bezierCurveTo(-46, 18, -40, -4, -46, -22);
  c.bezierCurveTo(-66, -30, -78, -42, -70, -58);
  c.closePath();
  P(c, "#86a2d6", -90, 104, { b: [-70, -90, 200, 194] });
  /* le ventre clair */
  c.beginPath();
  c.moveTo(-36, -10);
  c.bezierCurveTo(-30, 30, -44, 60, -34, 90);
  c.bezierCurveTo(4, 104, 34, 84, 26, 44);
  c.bezierCurveTo(20, 14, -10, 2, -36, -10);
  c.closePath();
  c.fillStyle = "rgba(255,255,255,.3)";
  c.fill();
  /* la nageoire */
  c.beginPath();
  c.moveTo(10, 40);
  c.bezierCurveTo(36, 56, 34, 92, 2, 112);
  c.bezierCurveTo(-18, 116, -22, 102, -10, 88);
  c.bezierCurveTo(4, 72, 0, 54, 10, 40);
  c.closePath();
  P(c, "#6d86b8", 40, 114);
  /* le museau, les moustaches, l'œil fermé de fierté */
  ell(c, -62, -52, 19, 13, -0.35);
  P(c, "#a9c0ea", -66, -38);
  ell(c, -76, -62, 7, 5, -0.4);
  c.fillStyle = "#1b2a49";
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = "rgba(255,255,255,.75)";
  c.beginPath();
  for (const k of [-6, 0, 6]) {
    c.moveTo(-54, -48 + k * 0.6);
    c.quadraticCurveTo(-34, -44 + k, -20, -40 + k * 1.8);
  }
  c.stroke();
  c.lineWidth = 4;
  c.strokeStyle = "#1b2a49";
  c.beginPath();
  c.arc(-34, -62, 8, PI * 1.1, PI * 1.9);
  c.stroke();
  c.restore();
}
