/* Aventure, les jeux du chapitre 7 : trois nouveaux (le sonar, la perle, l'éclosion). Les six autres sont déjà venus, avec une
   nouvelle difficulté : leurs options sont dans niveaux.js (opt). */
/* une tache d'encre : pleine au milieu, perdue au bord */
function tache(c, x, y, r, a) {
  if (a < 0.01 || r < 1) return;
  const m = c.createRadialGradient(x, y, 0, x, y, r);
  m.addColorStop(0, `rgba(10,8,44,${a})`);
  m.addColorStop(0.55, `rgba(14,11,56,${a * 0.78})`);
  m.addColorStop(1, "rgba(14,11,56,0)");
  c.fillStyle = m;
  rond(c, x, y, r);
  c.fill();
}
/* Le sonar : dans le noir, chaque toucher lance un appel. Ce que l'onde touche se voit un instant ; Zeni nage vers le doigt.
   o.repond : le même noir, de l'autre côté, et quelqu'un répond à chaque appel. C'est Filou, assis à côté de l'étoile
   o.gronde : on descend. Le grondement couvre l'appel de Zeni, et le repousse vers le haut. Mais il se casse sur les roches : juste
   avant, derrière chacune, une poche d'eau calme s'éclaire, et Zeni y est à l'abri */
JEUX.sonar = (V, o = {}) => {
  const RE = !!o.repond,
    GO = !!o.gronde,
    mx = (x) => (RE ? 400 - x : x),
    H = V.H,
    p = o.pal,
    q = cl(H / 800, 0.75, 1),
    fx = FX(),
    GR = GO ? Gronde(V, { per: 3.9, pret: 2.2, fort: 1 }) : null,
    ROC = (
      GO
        ? [
            [204, 0.3, 50],
            [344, 0.44, 48],
            [70, 0.45, 46],
            [206, 0.565, 52],
            [338, 0.69, 46],
            [84, 0.71, 48],
          ]
        : [
            [214, 0.71, 54],
            [352, 0.585, 40],
            [92, 0.55, 56],
            [236, 0.43, 48],
            [76, 0.335, 42],
            [350, 0.315, 42],
          ]
    ).map(([x, y, r], i) => ({ x: mx(x), y: y * H, r: r * q, v: 0, a: 0, i })),
    /* il est assis sur la dernière roche */
    FI = { x: 58, y: H * 0.315 - 34 * q, v: 0, a: 0, k: 0, att: -1, va: 0 },
    /* des amis qui dorment dans le noir : l'appel les réveille, et ils gardent leur petite lumière */
    AMI = (
      GO
        ? [
            [330, 0.32, "#ffc76b", 0],
            [196, 0.435, "#a9c4ff", 1],
            [44, 0.575, "#8cf0c0", 0],
            [352, 0.81, "#ffb6dc", 1],
            [206, 0.72, "#ffd98a", 0],
          ]
        : [
            [44, 0.7, "#ffc76b", 0],
            [196, 0.565, "#ffb6dc", 1],
            [338, 0.475, "#8cf0c0", 0],
            [150, 0.385, "#a9c4ff", 1],
            [212, 0.285, "#ffd98a", 0],
          ]
    ).map(([x, y, col, m], i) => ({ x: mx(x), y: y * H, col, m, i, on: 0, l: 0 })),
    g = {
      z: { x: mx(78), y: H * (GO ? 0.24 : 0.84), s: 1.32, f: "n", r: 0 },
      star: { x: mx(326), y: H * (GO ? 0.555 : 0.745), r: 18, vie: 0, voile: 1 },
      gagne: false,
      presence: 1,
    },
    /* où l'étoile se cache d'abord, puis par où elle file */
    CAC = [mx(GO ? 104 : 326), H * (GO ? 0.575 : 0.745)],
    FUI = GO ? { x: 336, y: H * 0.565 } : { x: mx(RE ? 268 : 296), y: H * (RE ? 0.2 : 0.185) },
    /* o.gronde : effrayée par le bruit, elle file encore, de plus en plus bas */
    FUS = GO
      ? [
          { x: 52, y: H * 0.835 },
          { x: 286, y: H * 0.84 },
        ]
      : [],
    B2 = BOND(g, 0.6),
    D0 = { x: g.z.x, y: g.z.y },
    haut = Math.max(H * 0.12, 92);
  let O = [],
    but = null,
    tenu = 0,
    der = 9,
    ech = null,
    vu = 0,
    jr = 0,
    fait = 0,
    inv = 0,
    vz = 0,
    fuite = 0,
    deux = 0,
    bute = 0,
    kx = 0 /* ce que le bruit pousse encore */,
    ky = 0,
    poche = 0 /* les poches d'eau calme, qui s'éclairent quand le bruit arrive */,
    appels = 0,
    abrite = 0 /* combien de coups on a passés à l'abri */,
    cale = 0,
    lx = 0,
    ly = 0;
  const AB = GO ? Abris(GR, ROC, q) : null,
    AI = Rare({ vain: 9, calme: 5, long: 30 }),
    /* la poche la plus proche, s'il a le temps d'y aller */
    refuge = () => {
      const L = AB.L.map(AB.place)
        .filter((s) => libre(s.x, s.y) && s.x > 34 && s.x < 366)
        .map((s) => ({ s, d: Math.hypot(s.x - g.z.x, s.y - g.z.y) }))
        .filter((e) => e.d < 190 && droit(g.z, e.s))
        .sort((a, b) => a.d - b.d);
      return L.length ? L[0].s : null;
    };
  if (GO) {
    GR.trous = AB.trous;
    g.star.x = CAC[0];
    g.star.y = CAC[1];
  }
  const onde = () => {
      O.push({ x: g.z.x, y: g.z.y - 14, r: 20 });
      if (O.length > 7) O.shift();
      der = 0;
      appels++;
      Son.note(5, 0.1, 1.4);
    },
    borne = (x, y) => ({ x: cl(x, 30, 370), y: cl(y, haut, H * 0.9) }),
    libre = (x, y) =>
      ROC.every((e) => Math.hypot(e.x - x, e.y - y + 10) > e.r + 23) /* un peu plus près que la roche ne le laisse passer : il glisse le long */,
    droit = (a, b) => {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 9);
      for (let i = 1; i <= n; i++) if (!libre(lerp(a.x, b.x, i / n), lerp(a.y, b.y, i / n))) return 0;
      return 1;
    },
    /* la distance qui reste jusqu'à s, en contournant les roches, case par case : calculée une seule fois par endroit à atteindre */
    PX = 14,
    NX = 25,
    NY = Math.ceil((H * 0.9 - haut) / PX) + 1,
    CH = new Map(),
    champ = (s) => {
      const cle = Math.round(s.x) + ":" + Math.round(s.y / 12);
      if (CH.has(cle)) return CH.get(cle);
      const D = new Float32Array(NX * NY).fill(1e6);
      for (let j = 0; j < NY; j++)
        for (let i = 0; i < NX; i++) {
          const x = 30 + i * PX,
            y = haut + j * PX;
          if (!libre(x, y)) D[j * NX + i] = 2e6;
          else if (Math.hypot(x - s.x, y - s.y) < 48) D[j * NX + i] = Math.hypot(x - s.x, y - s.y);
        }
      for (let n = 0, ch = 1; ch && n < 80; n++) {
        ch = 0;
        for (let k0 = 0; k0 < D.length; k0++) {
          const k = n % 2 ? D.length - 1 - k0 : k0;
          if (D[k] >= 2e6) continue;
          const i = k % NX,
            j = (k / NX) | 0;
          for (let b = -1; b < 2; b++)
            for (let a = -1; a < 2; a++) {
              if (i + a < 0 || i + a >= NX || j + b < 0 || j + b >= NY) continue;
              const v = D[(j + b) * NX + i + a] + Math.hypot(a, b) * PX;
              if (v < D[k] - 0.01) {
                D[k] = v;
                ch = 1;
              }
            }
        }
      }
      CH.set(cle, D);
      return D;
    },
    /* de l'eau libre devant lui, sur le chemin qui mène à l'étoile : c'est là que la main touche */
    devant = () => {
      const s = vu ? g.star : fuite ? FUI : { x: 200, y: H * (GO ? 0.43 : 0.82) } /* tant qu'on ne l'a pas vue : vers le milieu */,
        z = { x: g.z.x, y: g.z.y },
        l = Math.hypot(s.x - z.x, s.y - z.y);
      if (l < 130 && droit(z, s)) {
        const m = Math.max(80, l) / (l || 1);
        return borne(z.x + (s.x - z.x) * m, z.y + (s.y - z.y) * m);
      }
      const D = champ(s);
      let i = cl(Math.round((z.x - 30) / PX), 0, NX - 1),
        j = cl(Math.round((z.y - haut) / PX), 0, NY - 1),
        loin = null;
      for (let n = 0; n < 10; n++) {
        let m = D[j * NX + i],
          q = null;
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) {
            const x = i + a,
              y = j + b;
            if (x >= 0 && x < NX && y >= 0 && y < NY && D[y * NX + x] < m) ((m = D[y * NX + x]), (q = [x, y]));
          }
        if (!q) break;
        [i, j] = q;
        const p = { x: 30 + i * PX, y: haut + j * PX };
        if (!loin || droit(z, p)) loin = p;
        else break;
      }
      return loin ? borne(loin.x, loin.y) : borne(z.x + 60, z.y - 90);
    };
  g.av = () => Math.round(g.z.x / 60) + ":" + Math.round(g.z.y / 60);
  g.fixe = (c) => {
    for (const e of ROC) rocher(c, e.x, e.y, e.r, e.r * 0.88, mix(p.r, p.t, 0.2), e.i + 3);
  };
  g.bas = (d) => {
    if (B2.on) return;
    onde();
    tenu = 0.001;
    const l = Math.hypot(d.x - g.z.x, d.y - g.z.y) || 1,
      m = l < 40 ? 0 : Math.min(l, 200) / l;
    but = m ? borne(g.z.x + (d.x - g.z.x) * m, g.z.y + (d.y - g.z.y) * m) : devant();
  };
  /* tant qu'on garde le doigt posé, il nage vers lui, et s'arrête juste au-dessus : on le voit toujours */
  g.bouge = (d) => {
    if (!tenu || B2.on) return;
    but = borne(d.x, d.y - 58 * cl((tenu - 0.15) * 4));
  };
  g.haut = () => {
    tenu = 0;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    der += dt;
    if (tenu) tenu += dt;
    inv = vers(inv, !B2.on && fait < 70 && !but ? 1 : 0, 7, dt);
    if (GO) GR.maj(dt, B2.on);
    AI.maj(dt, tenu || but, !B2.on);
    if (GO && !B2.on) {
      /* le bruit dessine tout ce qu'il touche ; l'étoile, elle, se cache, et l'appel qui part à ce moment-là se perd */
      for (const o of AB.L)
        if (GR.passe(o.e.x - o.ux * o.e.r, o.e.y - o.uy * o.e.r)) {
          /* il se casse sur la roche : on la devine, moins bien qu'avec un appel */
          o.e.v = Math.max(o.e.v, 0.5);
          fx.pop(o.e.x - o.ux * o.e.r * 0.9, o.e.y - o.uy * o.e.r * 0.8, 6, 90, 3);
        }
      if (GR.touche(g.star, g.star.x, g.star.y)) g.star.vie = Math.min(g.star.vie, 0.2);
      if (GR.touche(g.z, g.z.x, g.z.y - 10)) {
        for (const w of O) w.p = 1;
        if (AB.sur(g.z.x, g.z.y - 10)) {
          abrite++;
          reagit(g, "ok", 0.8);
          Son.note(6, 0.05, 0.9);
        } else {
          /* il le pousse un peu, loin du bruit */
          const l = Math.hypot(g.z.x - GR.X, g.z.y - GR.Y);
          kx = ((g.z.x - GR.X) / l) * 390 * q;
          ky = ((g.z.y - GR.Y) / l) * 390 * q;
          vz = 0;
          if (!tenu) but = null;
          reagit(g, "oups", 0.8);
        }
      }
      const da = GR.dans(g.z.x, g.z.y);
      poche = vers(poche, da < 1.5 || GR.force(g.z.x, g.z.y, 0.35) > 0 ? 1 : 0, da < 1.5 ? 5 : 3, dt);
      if (da < 0.8 && !AB.sur(g.z.x, g.z.y - 10) && !(g.emT > 0)) reagit(g, "peur", 0.2);
      O = O.filter((w) => !w.p || w.r < 150);
    }
    for (const w of O) {
      const a = w.r,
        passe = (e) => {
          const l = Math.hypot(e.x - w.x, e.y - w.y);
          return a < l && w.r + dt * 430 >= l;
        };
      for (const e of ROC) if (passe(e)) e.v = 1;
      for (const e of AMI)
        if (!e.on && a < 460 && passe(e)) {
          e.on = 1;
          Son.note(6 + (e.i % 3), 0.05, 1);
        }
      /* il l'entend : un instant après, il répond, un peu plus aigu */
      if (RE && !w.f && !B2.on && passe(FI)) {
        FI.v = 1;
        if (FI.att < 0) FI.att = 0.32;
      }
      if (passe(g.star)) {
        g.star.vie = 1;
        ech = { r: 0 };
        if (!vu) reagit(g, "oh", 0.9);
        vu++;
        Son.note(9, 0.07, 1.2);
      }
      w.r += dt * 430;
    }
    O = O.filter((w) => w.r < (w.f ? 620 : 1100));
    if (RE) {
      if (FI.att >= 0 && (FI.att -= dt) < 0) {
        O.push({ x: FI.x, y: FI.y - 20, r: 16, f: 1 });
        FI.v = 1;
        FI.att = -1;
        Son.note(8, 0.07, 1.2);
        setTimeout(() => Son.note(9, 0.05, 1), 140);
      }
      FI.v = Math.max(0, FI.v - dt * 0.5);
      FI.a = vers(FI.a, Math.max(FI.v, jr), 10, dt);
      FI.va = B2.on ? FI.va + dt : 0;
    }
    jr = vers(jr, B2.on ? 1 : 0, 3, dt);
    for (const e of ROC) {
      e.v = Math.max(0, e.v - dt * 0.42);
      e.a = vers(e.a, Math.max(e.v, jr * 0.4), 14, dt);
    }
    for (const e of AMI) e.l = vers(e.l, e.on, 4, dt);
    if (ech) {
      ech.r += dt * 90;
      if (ech.r > 90) ech = null;
    }
    if (B2.on) return;
    if (tenu && der > 1.25) onde();
    /* o.gronde : une fois vue, on devine toujours où elle est, même quand le bruit est passé */
    g.star.vie = Math.max(GO && vu ? 0.16 : 0, g.star.vie - dt * 0.36);
    if (kx || ky) {
      g.z.x += kx * dt;
      g.z.y = Math.max(haut, g.z.y + ky * dt);
      kx = vers(kx, 0, 5.5, dt);
      ky = vers(ky, 0, 5.5, dt);
      if (Math.hypot(kx, ky) < 6) kx = ky = 0;
    }
    if (but) {
      const dx = but.x - g.z.x,
        dy = but.y - g.z.y,
        l = Math.hypot(dx, dy) || 1,
        v = Math.min(GO ? (tenu > 0.3 ? 165 : 195) : tenu > 0.3 ? 175 : 230, l * 3.4);
      vz = vers(vz, v, 7, dt);
      g.z.x += (dx / l) * Math.min(l, vz * dt);
      g.z.y += (dy / l) * Math.min(l, vz * dt);
      g.z.r = vers(g.z.r, cl(dx * 0.004, -0.4, 0.4), 6, dt);
      if (l < 5 && !tenu) but = null;
      /* une roche l'empêche d'y aller : il n'insiste pas */
      cale = Math.hypot(g.z.x - lx, g.z.y - ly) < 34 * dt ? cale + dt : 0;
      if (cale > 0.45 && !tenu) but = null;
      lx = g.z.x;
      ly = g.z.y;
    } else {
      vz = vers(vz, 0, 7, dt);
      g.z.r = vers(g.z.r, 0, 4, dt);
      g.z.y += Math.cos(t * 1.7) * dt * 3;
    }
    /* une roche : il glisse le long, du côté qui mène à l'étoile */
    for (const e of ROC) {
      const x = g.z.x - e.x,
        y = g.z.y - 10 - e.y,
        l = Math.hypot(x, y) || 1,
        m = e.r + 32;
      if (l >= m) continue;
      const s = Math.sign(x * (g.star.y - e.y) - y * (g.star.x - e.x)) || 1,
        f = but && Math.hypot(but.x - g.z.x, but.y - g.z.y) > 14 ? 90 : 0;
      g.z.x = e.x + (x / l) * m - (y / l) * s * dt * f;
      g.z.y = e.y + (y / l) * m + 10 + (x / l) * s * dt * f;
      if (!bute) {
        reagit(g, "oups", 0.5);
        Son.rebond();
      }
      bute = 0.6;
      e.v = Math.max(e.v, 0.5);
    }
    g.z.x = cl(g.z.x, 30, 370);
    bute = Math.max(0, bute - dt);
    fait = Math.max(fait, Math.hypot(g.z.x - D0.x, g.z.y - D0.y));
    if (fuite && fuite < 1) {
      fuite = Math.min(1, fuite + dt / 1.1);
      const e = doux(fuite);
      g.star.x = lerp(CAC[0], FUI.x, e) + Math.sin(e * PI) * (GO ? (deux ? 26 : 0) : RE ? -56 : 56);
      g.star.y = lerp(CAC[1], FUI.y, e) - (GO && !deux ? Math.sin(e * PI) * 78 * q : 0);
      g.star.vie = cl(1.3 - fuite * 1.5);
      if (fuite >= 1) vu = 0;
      return;
    }
    if (!fuite && Math.hypot(g.z.x - g.star.x, g.z.y - 10 - g.star.y) < 96) {
      fuite = 0.001;
      AI.bien();
      reagit(g, "oh", 1.2);
      but = null;
      [6, 8, 10].forEach((n, i) => setTimeout(() => !g.gagne && Son.note(n, 0.06, 0.4), i * 90));
      fx.pop(g.star.x, g.star.y, 8, 80, 4);
      return;
    }
    if (fuite && FUS.length && Math.hypot(g.z.x - g.star.x, g.z.y - 10 - g.star.y) < 90) {
      deux = 1;
      fuite = 0.001;
      [CAC[0], CAC[1]] = [FUI.x, FUI.y];
      Object.assign(FUI, FUS.shift());
      AI.bien();
      reagit(g, "oh", 1.2);
      but = null;
      [8, 6, 5].forEach((n, i) => setTimeout(() => !g.gagne && Son.note(n, 0.06, 0.4), i * 90));
      fx.pop(g.star.x, g.star.y, 8, 80, 4);
      return;
    }
    if (fuite && Math.hypot(g.z.x - g.star.x, g.z.y - 10 - g.star.y) < 76) {
      g.star.vie = 1;
      for (const e of AMI) e.on = 1;
      Son.note(7, 0.12, 1.4);
      B2.go(V);
    }
  };
  if (GO) g.avant = g.glisse = GR.dessin.bind(GR);
  g.dessin = (c, t) => {
    const pr = cl(g.presence);
    if (!SOLIDE) {
      c.fillStyle = `rgba(3,6,30,${lerp(0.86, 0.2, jr) * pr})`;
      c.fillRect(V.L - V.ox - 2, -V.oy - 2, V.R - V.L + 4, H + 4);
      halo(c, g.z.x, g.z.y - 10, 124 * q, "#7fc8ff", 0.42 * pr);
    }
    if (GO) AB.dessin(c, poche * (1 - jr) * pr);
    /* celui qui répond : on ne voit que lui, un instant, et sa lumière */
    if (RE && FI.a > 0.02) {
      const u = cl((FI.va - 0.35) / 0.7);
      if (u < 1) {
        c.save();
        c.globalAlpha *= FI.a;
        if (!SOLIDE) halo(c, FI.x, FI.y - 26 * q, 90 * q, "#ffb45c", 0.6 * (1 - u));
        /* quand Zeni arrive, il sursaute et file par le bord */
        filou(c, FI.x - u * u * 150, FI.y - Math.sin(Math.min(1, u * 2) * PI) * 22, 0.86 * q, {
          t,
          dir: B2.on && FI.va > 0.3 ? 1 : -1,
          f: FI.va > 0.05 ? "oh" : "n",
          coq: "bobine",
          marche: u > 0 ? 1 : 0,
          bras: FI.v > 0.75 && !B2.on ? 1 : 0,
          regard: vise(FI.x, FI.y - 50, -1, g.z),
        });
        c.restore();
      }
    }
    /* les amis réveillés */
    for (const e of AMI) {
      if (e.l < 0.02) continue;
      const y = e.y + (CALME ? 0 : Math.sin(t * 1.3 + e.i * 2) * 4);
      c.save();
      c.globalAlpha *= e.l * (0.72 + 0.28 * jr);
      halo(c, e.x, y, 58 * q, e.col, 0.55);
      if (e.m) meduse(c, e.x, y, 14 * q, e.col, t + e.i);
      else poisson(c, e.x, y, 1.35 * q, e.col, e.x > 200 ? PI : 0, t + e.i);
      c.restore();
    }
    if (SOLIDE) return;
    c.lineCap = "round";
    /* l'appel : trois ronds qui s'éloignent */
    for (const w of O) {
      const a = cl(1 - w.r / (w.f ? 520 : 820)),
        cou = w.f ? "255,190,110" : "130,235,255";
      for (const [d, l, m] of [
        [0, 5, 0.8],
        [16, 2.4, 0.4],
        [30, 1.4, 0.25],
      ]) {
        if (w.r < d + 1) continue;
        rond(c, w.x, w.y, w.r - d);
        c.lineWidth = l;
        c.strokeStyle = `rgba(${cou},${a * m})`;
        c.stroke();
      }
    }
    /* les roches que l'onde vient de toucher */
    for (const e of ROC) {
      if (e.a < 0.02) continue;
      blob(c, e.x, e.y, e.r, e.r * 0.88, e.i + 3);
      c.fillStyle = `rgba(90,190,235,${e.a * 0.18})`;
      c.fill();
      c.lineWidth = 3.4;
      if (ST === "laine") c.setLineDash([11, 9]); /* cousues */
      c.strokeStyle = `rgba(160,242,255,${e.a})`;
      c.stroke();
      blob(c, e.x - e.r * 0.2, e.y - e.r * 0.2, e.r * 0.5, e.r * 0.3, e.i + 9);
      c.lineWidth = 1.8;
      c.strokeStyle = `rgba(160,242,255,${e.a * 0.5})`;
      c.stroke();
      c.setLineDash([]);
    }
    /* l'étoile répond */
    if (ech) {
      const u = ech.r / 90;
      rond(c, g.star.x, g.star.y, 14 + ech.r);
      c.lineWidth = 4 * (1 - u) + 0.6;
      c.strokeStyle = `rgba(255,232,160,${1 - u})`;
      c.stroke();
    }
    /* l'invitation : des pas de lumière, de Zeni vers un rond d'eau à toucher. En chemin, ils montrent où il va */
    const b = but && !B2.on ? but : inv > 0.02 ? devant() : null;
    if (b && !B2.on) {
      const a = (but ? 0.7 : 0.95 * inv) * pr,
        dx = b.x - g.z.x,
        dy = b.y - 8 - (g.z.y - 12),
        l = Math.hypot(dx, dy) || 1;
      if (l > 30) {
        const N = Math.floor((l - 34) / 16);
        for (let i = 1; i < N; i++) {
          const s = 30 + i * 16,
            k = 0.45 + 0.55 * Math.max(0, Math.sin(t * 4.5 - i * 0.8));
          rond(c, g.z.x + (dx / l) * s, g.z.y - 12 + (dy / l) * s, 3.4);
          c.fillStyle = `rgba(255,240,190,${a * (CALME ? 0.8 : k)})`;
          c.fill();
        }
        const u = CALME ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3.4);
        rond(c, b.x, b.y - 8, 7);
        c.fillStyle = `rgba(255,240,190,${a})`;
        c.fill();
        rond(c, b.x, b.y - 8, 15 + u * 7);
        c.lineWidth = 3;
        c.strokeStyle = `rgba(255,240,190,${a * (1 - u * 0.55)})`;
        c.stroke();
      }
    }
    fx.dessin(c);
  };
  /* le bruit arrive : les deux premières fois, la main montre où se mettre à l'abri, sans attendre */
  const cherche = () => GO && !B2.on && abrite < 2 && GR.dans(g.z.x, g.z.y) < 1.7 && !AB.sur(g.z.x, g.z.y - 10);
  if (GO) {
    g.presse = () => cherche() && !!refuge();
    /* pour les essais */
    g.roches = () => ROC;
    g.bruit = () => ({ dans: GR.dans(g.z.x, g.z.y), abri: !!AB.sur(g.z.x, g.z.y - 10), refuge: refuge(), devant: devant() });
  }
  /* la toute première fois, la main montre trois appels. Ensuite, il le sait déjà : elle ne vient que s'il ne touche plus rien, ou s'il ne
     trouve pas */
  g.demo = () => (GO || RE || appels > 2) && AI.cache() && !cherche();
  g.indice = (k) => {
    if (B2.on) return null;
    const s = cherche() && refuge(),
      b = s || (but && !tenu ? but : devant());
    /* un toucher court : c'est l'appel. (Gardé posé, le doigt l'emmène juste au-dessus de lui) */
    return { x: b.x, y: b.y - 8, p: k > 0.3 && k < 0.37 ? 1 : 0 };
  };
  return g;
};

/* La perle : un coquillage garde l'étoile et attend sa perle. On fait pencher le plateau, la perle roule d'étage en étage, et il
   s'ouvre quand il l'a retrouvée. Quatre planchers ; à mi-chemin, un petit creux la retient jusqu'à ce qu'on penche assez */
/* o.deux : le coquillage en attend deux. Elles roulent en même temps, chacune sur son étage ; il garde la première, et il ne s'ouvre
   qu'avec la seconde */
/* o.saute : de petites bosses barrent les étages. À chaque grondement, tout saute : on penche, et la perle passe par-dessus */
JEUX.perle = (V, o = {}) => {
  const SA = !!o.saute,
    GR = SA ? Gronde(V, { per: 2.3, pret: 0.7, fort: 0.75 }) : null,
    BOS = [-12, 14, -14],
    H = V.H,
    p = o.pal,
    X = 200,
    Y = H * 0.44,
    BW = 126,
    BH = Math.min(232, H * 0.285),
    AM = 0.3 /* jusqu'où il penche */,
    r = 13,
    fx = FX(),
    NP = 4,
    YS = Array.from({ length: NP }, (_, i) => -BH + (2 * BH * (i + 1)) / (NP + 1) - 4),
    CO = { x: 74, y: BH - 23 },
    /* le coquillage : sa taille, sa charnière, et jusqu'où il s'ouvre sans toucher le plancher d'au-dessus */
    CR = cl(((2 * BH) / (NP + 1) - 10) / 2.55, 25, 31),
    CH = BH - CR - 1,
    CT = VU + Math.asin(cl(((2 * BH) / (NP + 1) - 12 - CR) / (1.72 * CR), 0.4, 0.97)),
    CX = { n: SA ? 9 : 2, x: -26, l: 27, h: 8 } /* le creux : sur quel plancher, où, sa demi-largeur, sa profondeur */,
    TR = 48 /* où finit un plancher */,
    MX = (BW + TR) / 2 + 3 /* le milieu du passage */,
    /* les planchers : l'un laisse passer à droite, le suivant à gauche ; puis les quatre bords */
    S = [
      ...YS.flatMap((y, i) => {
        const [a, b] = i % 2 ? [-TR, BW] : [-BW, TR];
        return i === CX.n
          ? [
              [a, y, CX.x - CX.l, y],
              [CX.x - CX.l, y, CX.x, y + CX.h],
              [CX.x, y + CX.h, CX.x + CX.l, y],
              [CX.x + CX.l, y, b, y],
            ]
          : [
              [a, y, b, y],
              ...(SA && i < 3
                ? [
                    [BOS[i] - 11, y, BOS[i], y - 17],
                    [BOS[i], y - 17, BOS[i] + 11, y],
                  ]
                : []),
            ];
      }),
      [-BW, BH, BW, BH],
      [-BW, -BH, -BW, BH],
      [BW, -BH, BW, BH],
      [-BW, -BH, BW, -BH],
    ],
    g = { z: { x: 200, y: H * 0.865, s: 1.5 * cl(H / 740, 0.78, 1), f: "n", r: 0 }, star: { x: X, y: Y, r: 13, vie: 0.35 }, gagne: false },
    neuve = (x, y, col) => ({ x, y, vx: 0, vy: 0, col, et: 0, tenu: 0, pousse: 0, dans: 0 }),
    B = [neuve(-84, YS[0] - 7 - r, "#fff6ea"), ...(o.deux ? [neuve(84, YS[1] - 7 - r, "#ffb9d8")] : [])];
  B.forEach((b, i) => (b.et = i));
  let a = 0,
    but = 0,
    q = null,
    ferme = 0,
    choc = 0,
    aide = 1,
    saut1 = 0 /* tout vient de sauter */,
    clap = 0; /* il se referme un instant sur la première */
  const etage = (b) => YS.filter((y) => b.y > y).length,
    /* celle qui a le plus de chemin à faire : c'est elle qu'on aide */
    derniere = () => B.filter((b) => !b.dans).sort((m, n) => etage(m) - etage(n))[0] || B[B.length - 1],
    /* de quel côté elle doit rouler */
    sensDe = (b) => (etage(b) < NP ? (etage(b) % 2 ? -1 : 1) : b.x < CO.x ? 1 : -1),
    sens = () => sensDe(derniere()),
    /* de combien il est ouvert : il bâille doucement, il claque sur la première perle, puis il s'ouvre en grand */
    ouvreDe = (t) =>
      ferme
        ? Math.max(cl(1 - ferme * 4.4), doux((ferme - 0.34) / 0.5))
        : 1 - (CALME ? 0 : 0.05 + 0.05 * Math.sin(t * 2.6)) - 0.95 * Math.sin(cl(clap * 1.4) * PI),
    monde = (x, y) => ({ x: X + Math.cos(a) * x - Math.sin(a) * y, y: Y + Math.sin(a) * x + Math.cos(a) * y });
  g.av = () => B.reduce((s, b) => s + (b.dans ? NP + 1 : etage(b)) + (b.tenu < 0 ? 0.5 : 0), 0);
  g.bas = (d) => {
    q = { x: d.x, y: d.y };
  };
  /* on tire le bord vers le bas, ou on glisse de côté : le plateau suit la main */
  g.bouge = (d) => {
    if (!q) return g.bas(d);
    const rx = q.x - X,
      ry = q.y - Y,
      l = Math.hypot(rx, ry),
      dx = d.x - q.x,
      dy = d.y - q.y;
    but = cl(but + (l < 62 || q.y > Y + BH + 40 ? dx / 150 : (rx * dy - ry * dx) / (l * Math.max(l, 110))) * 1.15, -AM, AM);
    q = { x: d.x, y: d.y };
  };
  g.haut = () => {
    q = null;
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    choc = Math.max(0, choc - dt * 3);
    if (!q) but = vers(but, 0, 1.3, dt);
    a = vers(a, g.gagne || ferme ? 0 : but, 12, dt);
    clap = Math.max(0, clap - dt / 0.7);
    const D = derniere();
    if (SA) {
      GR.maj(dt, ferme);
      saut1 = Math.max(0, saut1 - dt * 3.2);
      if (!ferme && GR.passe(X, Y)) saut1 = 1;
      /* chaque perle saute quand l'onde la touche, par-dessous, là où on la voit, plateau penché compris */
      for (const b of B) {
        const m = monde(b.x, b.y);
        if (!GR.touche(b, m.x, m.y + r - (CALME ? 0 : Math.sin(saut1 * PI) * 7)) || b.dans || ferme) continue;
        if (b.et < 3) {
          /* du côté où il penche ; tout droit, elle retombe où elle était */
          b.vy = -232;
          b.vx = b.vx * 0.4 + cl(a / (AM * 0.6), -1, 1) * 118;
        } else b.vy = Math.min(b.vy, -96); /* plus de bosse à passer : un tout petit bond */
        fx.pop(m.x, m.y + 10, 5, 60, 3);
        Son.note(3 + b.et, 0.08, 0.5);
      }
    }
    aide = vers(aide, (B.some((b) => b.et > 0 && b.tenu < 0.9) && !o.deux) || (o.deux && B[0].et > 1) || ferme ? 0 : 1, 4, dt);
    for (const b of B) {
      if (b.dans || ferme) {
        b.x = vers(b.x, CO.x + (o.deux ? (b === B[0] ? -10 : 10) : 0), 9, dt);
        b.y = vers(b.y, BH - 24, 9, dt);
        continue;
      }
      /* dans le creux : elle s'y pose, et n'en sort que si on penche assez du bon côté */
      if (b.tenu >= 0 && b.et === CX.n) {
        if (!b.tenu && Math.abs(b.x - CX.x) < 15 && b.y > YS[CX.n] - r - 12) {
          b.tenu = 0.001;
          Son.nacre();
        }
        if (b.tenu) {
          b.tenu += dt;
          b.x = vers(b.x, CX.x + Math.sin(a) * 16, 12, dt);
          b.y = vers(b.y, YS[CX.n] + CX.h - 7 - r - Math.abs(Math.sin(a)) * 4, 12, dt);
          b.vx = b.vy = 0;
          b.pousse = a * sensDe(b) > AM * 0.72 ? b.pousse + dt : 0;
          if (b.tenu > 0.35 && b.pousse > 0.16) {
            b.tenu = -1;
            b.vx = sensDe(b) * 95;
            b.vy = -70;
            Son.note(4, 0.11, 0.8);
            const m = monde(b.x, b.y);
            fx.pop(m.x, m.y, 7, 70, 4);
          }
        }
      }
      if (b.tenu > 0) continue;
      const n = 5,
        h = dt / n;
      for (let i = 0; i < n; i++) {
        b.vx += Math.sin(a) * 440 * h;
        b.vy += Math.cos(a) * 760 * h;
        b.vx *= 1 - 0.95 * h;
        b.x += b.vx * h;
        b.y += b.vy * h;
        for (const s of S) {
          const ux = s[2] - s[0],
            uy = s[3] - s[1],
            k = cl(((b.x - s[0]) * ux + (b.y - s[1]) * uy) / (ux * ux + uy * uy)),
            nx = b.x - (s[0] + ux * k),
            ny = b.y - (s[1] + uy * k),
            l = Math.hypot(nx, ny) || 1,
            m = r + 7;
          if (l >= m) continue;
          b.x += (nx / l) * (m - l);
          b.y += (ny / l) * (m - l);
          const v = (b.vx * nx + b.vy * ny) / l;
          if (v < 0) {
            if (v < -120 && choc <= 0) {
              choc = 1;
              Son.note(etage(b), 0.07, 0.4);
            }
            b.vx -= (1.18 * v * nx) / l;
            b.vy -= (1.18 * v * ny) / l;
          }
        }
      }
      if (etage(b) !== b.et) {
        b.et = etage(b);
        reagit(g, "ok", 1.2);
        Son.note(1 + b.et, 0.12);
        const m = monde(b.x, b.y);
        fx.pop(m.x, m.y, 6, 60, 4);
      }
      if (b.et === NP && Math.hypot(b.x - CO.x, b.y - (BH - 21)) < 19) {
        b.dans = 1;
        const m = monde(CO.x, CO.y);
        fx.pop(m.x, m.y - 10, 10, 90, 5);
        Son.note(6, 0.14);
        if (B.every((x) => x.dans)) ferme = 0.001;
        else {
          clap = 1;
          reagit(g, "ok", 1.4);
        }
      }
    }
    /* deux perles qui se rencontrent se poussent, sans se traverser */
    if (o.deux && !B[0].dans && !B[1].dans) {
      const [m, n] = B,
        dx = n.x - m.x,
        dy = n.y - m.y,
        l = Math.hypot(dx, dy) || 1;
      if (l < 2 * r) {
        const e = (2 * r - l) / 2,
          v = ((n.vx - m.vx) * dx + (n.vy - m.vy) * dy) / l,
          fm = m.tenu > 0 ? 0 : n.tenu > 0 ? 2 : 1;
        m.x -= (dx / l) * e * fm;
        m.y -= (dy / l) * e * fm;
        n.x += (dx / l) * e * (2 - fm);
        n.y += (dy / l) * e * (2 - fm);
        if (v < 0)
          for (const [b, s] of [
            [m, 1],
            [n, -1],
          ]) {
            b.vx += (s * v * 0.95 * dx) / l;
            b.vy += (s * v * 0.95 * dy) / l;
          }
      }
    }
    if (ferme) {
      ferme = Math.min(1, ferme + dt / 1.5);
      if (ferme >= 1 && !g.gagne) {
        g.gagne = true;
        g.long = 1.5;
        Son.note(8, 0.12, 1.4);
      }
    }
    const e = doux((ferme - 0.35) / 0.5),
      m = monde(CO.x, BH - 44),
      z1 = { x: X, y: Math.max(58, Y - BH - 38) };
    g.star.x = lerp(m.x, z1.x, e);
    g.star.y = lerp(m.y, z1.y, e) - Math.sin(e * PI) * 40;
    g.star.r = 11 + e * 7;
    g.star.vie = 0.4 + e * 0.6;
    g.star.a = ferme < 0.4 ? cl((CT * angleValve(ouvreDe(t)) - VU) * 5) : 1; /* refermé, il la cache */
    g.z.f = ferme ? "ok" : "n";
    g.z.x = vers(g.z.x, 200 + (D.x + Math.sin(a) * 40) * 0.5, 3, dt);
    g.z.r = vers(g.z.r, a * 0.6, 5, dt);
    g.z.y = H * 0.865 + Math.sin(t * 1.6) * 3;
  };
  g.dessin = (c, t) => {
    const cadre = (m, k = c) => {
        k.beginPath();
        k.roundRect(-BW - m, -BH - m, (BW + m) * 2, (BH + m) * 2, 34 + m);
      },
      vague = (s) => {
        const yo = -BH * 0.76;
        c.beginPath();
        if (s) c.moveTo(-320, 520);
        for (let x = -320; x <= 320; x += 16) c.lineTo(x, yo + Math.sin(x * 0.04 + t * 1.6) * 3);
        if (s) {
          c.lineTo(320, 520);
          c.closePath();
        }
      };
    c.save();
    c.translate(X, Y - (CALME ? 0 : Math.sin(saut1 * PI) * 7));
    c.rotate(a);
    /* le plateau : son cadre de nacre et son fond, peints une seule fois */
    const cle = [BW, BH, p.a, p.r, p.b, p.a2, o.deux ? 2 : 1, SA ? 1 : 0].join();
    peau(c, "plateau" + cle, mix(p.a, p.r, 0.35), [-BW - 19, -BH - 19, BW * 2 + 38, BH * 2 + 38], (c) => {
      cadre(19, c);
      nacre(c, mix(p.a, p.r, 0.35), [-BW - 19, -BH - 19, BW * 2 + 38, BH * 2 + 38]);
      cadre(3, c);
      c.fillStyle = mix("#141a5c", p.b, 0.4);
      c.fill();
      if (SOLIDE) return;
      const g = c.createRadialGradient(-30, -120, 10, 0, 0, 260);
      g.addColorStop(0, "rgba(120,180,255,.4)");
      g.addColorStop(0.6, "rgba(60,80,190,.05)");
      g.addColorStop(1, "rgba(6,8,50,.6)");
      c.fillStyle = g;
      c.fill();
      c.save();
      c.clip();
      grains(c, -BW - 3, -BH - 3, BW * 2 + 6, BH * 2 + 6, 0.7, 0.22);
      ombreD(c, () => cadre(3, c), 22, "#050836", 0.7, 5);
      c.restore();
    });
    /* l'eau du plateau reste toujours à plat : on voit tout de suite qu'il penche */
    c.save();
    cadre(3);
    c.clip();
    c.rotate(-a);
    vague(1);
    c.fillStyle = al(vif(mix(p.t, "#6fb0ff", 0.4)), 0.42);
    c.fill();
    vague(0);
    c.lineWidth = 2.6;
    c.strokeStyle = "rgba(255,255,255,.75)";
    c.stroke();
    c.restore();
    /* les planchers (peints une fois), et le chemin de la perle en petits points, jusqu'au coquillage */
    peau(c, "planchers" + cle, p.a2, [-BW - 24, YS[0] - 30, BW * 2 + 48, YS[YS.length - 1] - YS[0] + 70], (c) =>
      YS.forEach((y, i) => {
        const [x0, x1] = i % 2 ? [-TR, BW + 14] : [-BW - 14, TR];
        c.beginPath();
        if (i === CX.n) {
          const { x, l, h } = CX;
          c.moveTo(x0, y - 7);
          c.lineTo(x - l, y - 7);
          c.quadraticCurveTo(x - l * 0.5, y - 7, x - l * 0.34, y - 8 + h);
          c.quadraticCurveTo(x, y - 3 + h, x + l * 0.34, y - 8 + h);
          c.quadraticCurveTo(x + l * 0.5, y - 7, x + l, y - 7);
          c.lineTo(x1, y - 7);
          c.quadraticCurveTo(x1 + 8, y, x1, y + 7);
          c.lineTo(x + l, y + 7);
          c.quadraticCurveTo(x, y + 13 + h, x - l, y + 7);
          c.lineTo(x0, y + 7);
          c.closePath();
        } else c.roundRect(x0, y - 7, x1 - x0, 14, 7);
        plancheBois(c, p.a2, x0, x1, y);
        if (SA && i < 3) {
          /* la bosse : un petit coquillage en bonnet, posé sur le plancher */
          const x = BOS[i];
          c.beginPath();
          c.moveTo(x - 17, y - 5);
          c.quadraticCurveTo(x - 9, y - 8, x - 4, y - 21);
          c.quadraticCurveTo(x, y - 26, x + 4, y - 21);
          c.quadraticCurveTo(x + 9, y - 8, x + 17, y - 5);
          c.closePath();
          P(c, "#ff9fc0", y - 26, y - 4);
          c.lineWidth = 1.8;
          c.lineCap = "round";
          c.strokeStyle = "rgba(150,40,100,.4)";
          c.beginPath();
          for (const s of [-1, 0, 1]) {
            c.moveTo(x + s * 1.5, y - 20);
            c.quadraticCurveTo(x + s * 4, y - 12, x + s * 10, y - 7);
          }
          c.stroke();
        }
      }),
    );
    if (!ferme) {
      const w = r + 12,
        b = derniere(),
        et = b.et;
      c.setLineDash([1, 11]);
      c.lineDashOffset = CALME ? 0 : -t * 12;
      c.lineCap = "round";
      c.lineWidth = 3.4;
      c.strokeStyle = "rgba(255,244,214,.6)";
      c.beginPath();
      if (et < NP) {
        const s0 = et % 2 ? -1 : 1;
        c.moveTo(s0 > 0 ? Math.min(b.x + 22, MX - 20) : Math.max(b.x - 22, 20 - MX), YS[et] - w);
        for (let i = et; i < NP; i++) {
          const s = i % 2 ? -1 : 1,
            y = YS[i],
            y2 = i + 1 < NP ? YS[i + 1] : BH;
          c.lineTo(s * (MX - 20), y - w);
          c.quadraticCurveTo(s * MX, y - w, s * MX, y + 8);
          c.lineTo(s * MX, y2 - w - 14);
          c.quadraticCurveTo(s * MX, y2 - w, s * (MX - 16), y2 - w);
        }
      } else c.moveTo(b.x + (b.x < CO.x ? 22 : -22), BH - w);
      c.lineTo(CO.x + (et === NP && b.x > CO.x ? 40 : -40), BH - w);
      c.stroke();
      c.setLineDash([]);
    }
    /* le coquillage : ouvert, il attend ; il se referme sur la perle, puis s'ouvre en grand */
    const ou = ouvreDe(t);
    halo(c, CO.x, CO.y - 12, 78, "#ffe9a6", 0.75 + 0.15 * Math.sin(t * 3));
    c.save();
    c.translate(CO.x, CH);
    bivalve(c, {
      R: CR,
      th: CT * angleValve(ou),
      m: 7,
      t,
      col: "#ffb6d0",
      bas: "#ff9fc0",
      int: "#ffdce8",
      perle(c) {
        c.translate(-CO.x, -CH);
        if (!ferme) {
          /* sa place, vide : juste à la taille de la perle */
          c.setLineDash([4, 5]);
          c.lineWidth = 2.2;
          c.strokeStyle = "#d14f88";
          B.forEach((b, i) => {
            if (b.dans) return;
            rond(c, CO.x + (o.deux ? (i ? 10 : -10) : 0), BH - 25, o.deux ? 8.4 : r - 2);
            c.stroke();
          });
          c.setLineDash([]);
        }
        for (const b of B) if (b.dans) perle(c, b.x, b.y, o.deux ? r - 2.6 : r, b.col, 0.4);
        c.translate(CO.x, CH);
      },
    });
    c.restore();
    for (const b of B)
      if (!b.dans) {
        halo(c, b.x, b.y, 40, b.col, 0.5);
        perle(c, b.x, b.y, r, b.col, 0.4);
      }
    c.restore();
    /* au début, de quel côté le faire pencher : deux flèches qui descendent le long du bord */
    if (aide > 0.03) {
      const s = sens(),
        m = monde(s * (BW + 44), 0);
      c.lineCap = c.lineJoin = "round";
      for (let i = 0; i < 3; i++) {
        const k = CALME ? 0.5 : (t * 0.8 + i / 3) % 1,
          x = Math.min(V.R - 14, m.x) - s * k * k * 8,
          y = m.y - 40 + k * 84;
        c.lineWidth = 5;
        c.strokeStyle = `rgba(255,244,214,${0.95 * aide * Math.sin(k * PI)})`;
        c.beginPath();
        c.moveTo(x - 9, y - 7);
        c.lineTo(x, y + 3);
        c.lineTo(x + 9, y - 7);
        c.stroke();
      }
    }
    fx.dessin(c);
  };
  if (SA) g.avant = g.glisse = GR.dessin.bind(GR);
  /* la main prend le bord du plateau et le tire vers le bas, du côté où la perle doit rouler */
  g.indice = (k) => {
    if (ferme) return null;
    const s = sens();
    if (q) {
      const f0 = Math.atan2(q.y - Y, q.x - X),
        l = Math.hypot(q.x - X, q.y - Y),
        f1 = f0 + cl(0.42 * s - a, -0.05, 0.05);
      return { x: X + Math.cos(f1) * l, y: Y + Math.sin(f1) * l, p: k > 0.14 && k < 0.9 ? 1 : 0 };
    }
    const f = (s > 0 ? 0 : PI) + lerp(-0.12, 0.4, doux((k - 0.2) / 0.45)) * s;
    return { x: X + Math.cos(f) * (BW + 9), y: Y + Math.sin(f) * (BW + 9), p: k > 0.14 && k < 0.86 ? 1 : 0 };
  };
  return g;
};

/* L'éclosion : écarter deux doigts sur la grande fleur, ou un seul, du cœur vers le bord. Elle s'ouvre couronne après couronne.
   o.paire : deux fleurs. Laissée seule un moment, chacune se referme doucement ; quand les deux sont ouvertes, elles le restent */
/* o.lune : la fleur de lune, plus grande, ne s'ouvre que dans le silence. Quand le grondement passe, on garde les doigts posés : elle tient.
   Lâchée, elle se referme d'une couronne */
JEUX.eclosion = (V, o = {}) => {
  const H = V.H,
    p = o.pal,
    q = cl(H / 760, 0.78, 1),
    fx = FX(),
    PA = !!o.paire,
    LU = !!o.lune,
    GR = LU ? Gronde(V, { per: 3.9, pret: 1.6, fort: 0.8 }) : null,
    AI = LU ? Rare({ vain: 3, calme: 5, long: 30 }) : null,
    NC = LU ? 5 : 3,
    neuve = (x, y, e, px, py, col, tige) => ({ x, y: y * H, e: e * q, px, py: py * H, col, tige, u: 0, vo: 0, et: 0, fr: 0, cr: 0.2, seule: 9 }),
    ROSE = ["#b85a9c", "#e077b4", "#ffa8d2"],
    FL = PA
      ? [
          neuve(134, 0.29, 0.7, 52, 0.93, ["#5a62c8", "#8a8cf0", "#bfc2ff"], [40, 0.72, 74, 0.5]),
          neuve(266, 0.53, 0.7, 330, 0.94, ROSE, [352, 0.82, 296, 0.72]),
        ]
      : [neuve(200, 0.4, LU ? 1.04 : 1, 262, 0.94, LU ? ["#5f6fd6", "#7f90ec", "#a3b3f9", "#cdd7ff", "#f4f6ff"] : ROSE, [278, 0.8, 188, 0.7])];
  let prec = 0,
    nb = 0,
    fini = 0,
    L0 = [],
    br = 0 /* le bruit, sur elle, de 1 à 0 */,
    cr = 0 /* elle se crispe : le bruit arrive, puis il est là */,
    ref = 0 /* l'écart des doigts quand le bruit l'a touchée */,
    puni = 0 /* le dernier coup qui a refermé une couronne */,
    bons = 0 /* combien de coups on a passés sans bouger */,
    kf = 0.5 /* où en était la main qui montre, quand le bruit est arrivé */,
    ici = null; /* la fleur sous les doigts */
  const g = {
      z: { x: 92, y: H * 0.83, s: 1.4, f: "n", r: 0 },
      star: { x: FL[0].x, y: FL[0].y, r: 7, vie: 0, voile: 1 },
      gagne: false,
      multi: 1,
    },
    B2 = BOND(g, 0.85, 0.78),
    moy = () => FL.reduce((s, f) => s + f.u, 0) / (NC * FL.length);
  if (PA) g.z.x = 176;
  g.av = () => Math.floor(moy() * 18);
  /* o.lune : on a bougé pendant le bruit, ou lâché. La dernière couronne se referme, une seule par coup, jamais tout */
  const referme = (f) => {
    if (puni === GR.n || f.u >= NC - 0.02) return;
    puni = GR.n;
    f.et = Math.max(0, f.et - 1);
    f.u = Math.min(f.u, f.et + 0.35);
    f.fr = 1;
    AI.rate();
    reagit(g, "oups", 0.9);
    Son.note(1, 0.06, 0.6);
  };
  g.bas = () => {
    if (!ici || fini || br > 0.15) return;
    ici.fr = 1;
    ici.u = Math.min(NC, ici.u + 0.02);
  };
  g.doigts = (L) => {
    L0 = L;
    if (B2.on || fini) return;
    if (!L.length) {
      nb = 0;
      ici = null;
      return;
    }
    const deux = L.length > 1,
      mx = deux ? (L[0].x + L[1].x) / 2 : L[0].x,
      my = deux ? (L[0].y + L[1].y) / 2 : L[0].y;
    /* la plus proche au moment où l'on pose les doigts ; ensuite on reste sur elle */
    if (nb !== L.length || !ici) ici = [...FL].sort((a, b) => Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my))[0];
    const f = ici,
      d = deux ? Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y) : Math.hypot(L[0].x - f.x, L[0].y - f.y);
    if (LU && br > 0.15) {
      /* pendant le bruit, on ne bouge plus. Un doigt qui tremble n'est pas puni, ni un geste qui finissait juste */
      ref = nb !== L.length || br > 0.88 ? d : Math.min(ref, d);
      if (d - ref > 20) referme(f);
    }
    if (nb === L.length) {
      const v = cl(d - prec, 0, 90),
        m = br > 0.15 ? 0 : Math.min(v / (deux ? 200 : 130) / (PA ? 0.8 : 1), f.cr); /* chaque couronne prend son temps, même avec un geste très rapide */
      f.cr -= m;
      f.u = Math.min(NC, f.u + m);
      if (v > 1) {
        f.fr = Math.max(f.fr, 0.4);
        f.seule = 0;
      }
    }
    nb = L.length;
    prec = d;
    if (Math.floor(f.u + 1e-6) > f.et) {
      f.et = Math.floor(f.u + 1e-6);
      Son.note(2 + f.et * 2 - (PA && f === FL[1] ? 1 : 0), 0.13);
      fx.pop(f.x, f.y, 12, 150 * f.e, 5);
      reagit(g, "ok", 0.9);
      if (LU) AI.bien();
    }
  };
  g.fixe = (c) => {
    for (const f of FL) rocher(c, f.px, f.py + 16, 82 * q * (PA ? 0.8 : 1), 26, mix(p.r, p.t, 0.24), 4);
  };
  /* la tige : elle sort de sa roche, et porte deux feuilles */
  const tige = (c, t, f) => {
    const b = CALME ? 0 : Math.sin(t * 0.9 + f.x) * 4,
      [ax, ay, bx, by] = f.tige;
    c.lineCap = "round";
    const pt = (u) => {
      const v = 1 - u;
      return [
        v * v * v * f.px + 3 * v * v * u * (ax + b) + 3 * v * u * u * (bx + b) + u * u * u * f.x,
        v * v * v * (f.py + 4) + 3 * v * v * u * ay * H + 3 * v * u * u * by * H + u * u * u * (f.y + 30 * f.e),
      ];
    };
    for (const [w, col, dx] of [
      [13, fonce(teinter("#3f9a70"), 0.25), 0],
      [6, clair(teinter("#3f9a70"), 0.14), -2],
    ]) {
      c.beginPath();
      c.moveTo(f.px + dx, f.py + 4);
      c.bezierCurveTo(ax + b + dx, ay * H, bx + b + dx, by * H, f.x + dx, f.y + 30 * f.e);
      c.lineWidth = w * f.e;
      c.strokeStyle = col;
      c.stroke();
    }
    for (const [u, s, a] of [
      [0.42, 1, -0.5],
      [0.56, -1, 0.35],
    ]) {
      const [x, y] = pt(u);
      c.save();
      c.translate(x, y);
      c.rotate(a + (CALME ? 0 : Math.sin(t * 1.1 + x) * 0.06));
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(s * 30 * f.e, -24 * f.e, s * 66 * f.e, -4 * f.e);
      c.quadraticCurveTo(s * 30 * f.e, 16 * f.e, 0, 0);
      c.closePath();
      P(c, "#4fae7c", -20, 14, { b: [Math.min(0, s * 66), -24, 66, 40] });
      c.restore();
    }
  };
  g.maj = (dt, t) => {
    fx.maj(dt);
    B2.maj(dt);
    if (LU && fini) GR.maj(dt, 1);
    if (LU && !fini) {
      GR.maj(dt);
      const f = FL[0];
      const b0 = br;
      if (GR.passe(f.x, f.y)) {
        br = 1;
        f.fr = 1;
        if (L0.length) Son.note(4, 0.06, 0.9);
        else if (f.et) referme(f); /* personne ne la tient */
      }
      br = Math.max(0, br - dt / 1.05);
      cr = vers(cr, br > 0.15 ? 1 : cl(1 - (GR.dans(f.x, f.y) - 0.15) / 0.9), br > 0.15 ? 14 : 8, dt);
      if (b0 > 0.15 && br <= 0.15 && L0.length && puni !== GR.n) {
        /* on l'a tenue sans bouger : elle se détend */
        bons++;
        f.cr = 0.2;
        fx.pop(f.x, f.y, 6, 90 * f.e, 4);
        reagit(g, "ok", 0.6);
      }
      AI.maj(dt, L0.length, 1);
    }
    for (const f of FL) {
      f.fr = Math.max(0, f.fr - dt * 1.6);
      f.cr = Math.min(0.2, f.cr + dt / (PA ? 0.68 : LU ? 1.5 : 1.9 + f.et * 0.4));
      f.seule += dt;
      if (!fini) {
        if (PA) {
          /* elle attend l'autre, puis elle se referme, tout doucement */
          if (f.seule > 1.1) f.u = Math.max(0, f.u - dt * 0.16);
          if (f.u < f.et - 0.5) f.et = Math.floor(f.u);
        } else if (!L0.length) f.u = Math.max(f.et, f.u - dt * 0.12); /* laissée seule, elle hésite, jamais plus bas que la couronne déjà ouverte */
      }
      f.vo = vers(f.vo, f.u, 9, dt);
    }
    if (B2.on) return;
    const k = Math.min(...FL.map((f) => f.vo)) / NC;
    g.star.vie = cl(k * 1.1 - 0.08);
    g.star.r = lerp(7, PA ? 18 : 21, cl(k));
    g.z.y = H * 0.83 + Math.sin(t * 1.7) * 3;
    g.z.f = k > 0.86 ? "ok" : cr > 0.5 ? "oh" : "n";
    if (FL.every((f) => f.u >= NC * (PA ? 0.9 : 1)) || fini) {
      if (!fini && PA) {
        for (const f of FL) f.u = NC;
        [5, 7, 9].forEach((n, i) => setTimeout(() => Son.note(n, 0.08, 1.4), i * 110));
      }
      fini += dt;
      if (fini > (PA ? 1 : 0.7)) B2.go(V);
    }
  };
  const fleur = (c, t, f) => {
    const n0 = CALME ? 0 : 1,
      /* crispée : tous ses pétales rentrent un peu, et tremblent */
      b = n0 * (Math.sin(t * 1.4 + f.x) * 0.02 + Math.sin(t * 24) * (0.02 * f.fr + 0.022 * cr)) - 0.17 * cr;
    if (!SOLIDE) halo(c, f.x, f.y, (90 + f.vo * 62) * f.e, "#ffe9a6", 0.35 + f.vo * 0.2);
    for (let n = 0; n < NC; n++) {
      const v = Math.max(-0.12, doux(cl(f.vo - n * 0.75, 0, 1.4) / 1.4) + b),
        m = 9 - n,
        L1 = (152 - n * (LU ? 23 : 30)) * f.e;
      for (let i = 0; i < m; i++) {
        const l = lerp(L1 * 0.46, L1, v),
          w = lerp(19, 38 - n * 4, v) * f.e,
          k = lerp(0.15, 0.62, v);
        c.save();
        c.translate(f.x, f.y);
        c.rotate(((i + n * 0.5) / m) * TAU + n * 0.2);
        c.beginPath();
        c.moveTo(0, 4);
        c.bezierCurveTo(-w * 0.7, -l * 0.2, -w * 1.25, -l * k - l * 0.25, -w * 0.42, -l * 0.95);
        c.quadraticCurveTo(0, -l * 1.05, w * 0.42, -l * 0.95);
        c.bezierCurveTo(w * 1.25, -l * k - l * 0.25, w * 0.7, -l * 0.2, 0, 4);
        c.closePath();
        P(c, i % 2 ? mix(f.col[n], "#ffffff", 0.07) : f.col[n], -l, 0, { b: [-w, -l, w * 2, l] });
        c.strokeStyle = "rgba(255,255,255,.28)";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, -l * 0.18);
        c.lineTo(0, -l * 0.7);
        c.stroke();
        c.restore();
      }
    }
    if (SOLIDE) return;
    halo(c, f.x, f.y, (34 + f.vo * 20) * f.e, "#fff3c0", 0.5 + f.vo * 0.16);
    rond(c, f.x, f.y, lerp(24, 13, f.vo / NC) * f.e);
    c.fillStyle = teinter("#ffd36b");
    c.fill();
  };
  g.dessin = (c, t) => {
    for (const f of FL) tige(c, t, f);
    if (PA && !SOLIDE) {
      /* de l'une à l'autre, des grains de lumière : plus elles sont ouvertes toutes les deux, plus il y en a */
      const [a, b] = FL,
        k = Math.min(a.vo, b.vo) / NC;
      for (let i = 0; i < 14; i++) {
        const s = ((CALME ? 0 : t * 0.12) + i / 14) % 1,
          x = lerp(a.x, b.x, s) + Math.sin(s * PI) * 58,
          y = lerp(a.y, b.y, s) - Math.sin(s * PI) * 18;
        halo(c, x, y, 8 + 9 * k, "#ffe9a6", Math.sin(s * PI) * (0.14 + 0.86 * k));
      }
    }
    for (const f of FL) fleur(c, t, f);
    if (SOLIDE) return;
    if (LU && !fini) {
      /* où en est chaque couronne, tout autour ; et pendant le bruit, un anneau si on la tient */
      const f = FL[0],
        r = 176 * q * f.e;
      for (let i = 0; i < NC; i++) perle(c, 200 + (i - (NC - 1) / 2) * 24, Math.max(74, f.y - r - 8), 5.6, f.u > i + 0.98 ? "#ffe39a" : "#93a4d8");
    }
    /* le fil entre les deux doigts : on voit qu'on écarte quelque chose */
    if (L0.length > 1 && !B2.on) {
      c.lineCap = "round";
      c.setLineDash([3, 10]);
      c.lineWidth = 3;
      c.strokeStyle = "rgba(255,255,255,.6)";
      c.beginPath();
      c.moveTo(L0[0].x, L0[0].y);
      c.lineTo(L0[1].x, L0[1].y);
      c.stroke();
      c.setLineDash([]);
    }
    fx.dessin(c);
  };
  if (LU) {
    /* un rond autour de chaque doigt : quand le bruit est là, on les laisse où ils sont, et le rond se remplit */
    g.avant = g.glisse = (c) => {
      GR.dessin(c);
      if (SOLIDE || fini || !L0.length || puni === GR.n) return;
      const a = cl((cr - 0.45) * 2.2);
      for (const d of L0) rondPlein(c, d.x, d.y, 44, br > 0.15 ? cl((1 - br) / 0.85) : 0, a);
    };
    /* le geste est connu : après deux coups passés sans bouger, la main ne revient que si on n'y arrive pas */
    g.demo = () => bons > 1 && AI.cache();
    /* pour les essais : dans combien de secondes le bruit sera sur elle, 0 quand il y est */
    g.bruit = () => (br > 0.15 ? 0 : GR.dans(FL[0].x, FL[0].y));
  }
  /* la main montre une fleur jusqu'au bout, puis l'autre */
  let mo = FL[0];
  g.indices = (k) => {
    if (mo.u >= NC * 0.97 || (mo.seule > 3 && FL.some((f) => f.u < mo.u - 0.8))) mo = [...FL].sort((a, b) => a.u - b.u)[0];
    if (LU) {
      /* pendant le bruit, les mains restent posées, sans bouger, et leur rond se remplit */
      if (br > 0.15 || cr > 0.72)
        return ecarte(cl(kf, 0.3, 0.7), mo.x, mo.y + 34 * mo.e, fini).map((q) => ({ ...q, q: br > 0.15 ? cl((1 - br) / 0.85) : 0 }));
      kf = k;
    }
    return ecarte(k, mo.x, mo.y + 34 * mo.e, fini, PA ? 0.8 : 1);
  };
  return g;
};
/* deux doigts qui s'écartent, pour montrer le geste */
const ecarte = (k, x, y, rien, e = 1) => {
  if (rien) return [];
  const u = doux((k - 0.24) / 0.46),
    d = (24 + u * 92) * e,
    p = k > 0.14 && k < 0.84 ? 1 : 0;
  return [
    { x: x - d, y: y + d * 0.3, s: -1, p },
    { x: x + d, y: y + d * 0.3, s: 1, p },
  ];
};
