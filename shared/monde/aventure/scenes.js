/* Aventure, les courtes scènes sans mots, juste avant un combat : ce qui fait mal au gardien. Quelques secondes, dans le même
   décor, au même endroit. Elles se rejouent à chaque arrivée : la première fois rien ne les passe, ensuite un toucher (av:sc). Ensuite le combat se lit
   comme une consolation. La clé est celle du jeu dans JEUX.
   Une scène donne : d (sa durée), z et star (Zeni et l'étoile), maj(dt, t, passe) où passe(x) est vrai une seule fois, à x secondes,
   et dessin(c, t). À la fin, chacun est exactement là où le combat commence : g est le jeu qui suit. */
const SCENES = {},
  /* les scènes déjà vues pendant ce tour de l'histoire */
  sceneVue = (j) => ((st.get("av:sc", 0) || {})[j] | 0) > Math.floor((st.get("av:z", 0) | 0) / TOUR),
  noteScene = (j) => st.set("av:sc", { ...(st.get("av:sc", 0) || {}), [j]: Math.floor((st.get("av:z", 0) | 0) / TOUR) + 1 }),
  part = (t, a, b) => cl((t - a) / (b - a));
function avecScene(n, g, V) {
  /* un doigt encore posé à la fin joue tout de suite. passe = un toucher la passe */
  if (!SCENES[n.jeu]) return g;
  const s = SCENES[n.jeu](V, g),
    passe = n.passe ?? sceneVue(n.jeu);
  let on = 1,
    t = 0,
    t0 = -1,
    mou = 0 /* le toucher qui vient de passer la scène */,
    p0 = null,
    mt = 0;
  const fin = () => {
    if (!on) return;
    on = 0;
    if (!n.finie) noteScene(n.jeu);
    if (s.prend) s.prend(); /* le combat reprend tout où elle l'a laissé */
    if (n.finie) n.finie(mou, s.cercle && s.cercle());
    /* le décor de la scène se fond dans le combat ; Zeni et l'étoile, eux, ne sont jamais deux : ils glissent d'une place à
       l'autre, avec leur visage et leur lumière du moment (vues.js, enchaine) */
    const z = S.z,
      e = S.star,
      k = S.cam ? S.cam.z : 1;
    Object.assign(g.z, { f: z.f, _f: z._f, _t: z._t, _v: z._v, _dr: z._dr || 0 });
    Object.assign(g.star, { va: e.va ?? e.vie, _t: e._t, _dr: e._dr || 0, h: e.h });
    g.fondu = {
      t: 0,
      passe: t < s.d,
      cam: S.cam,
      peins: (c, T) => s.dessin(c, t, T),
      avant: s.avant && ((c) => s.avant(c, t)),
      brume: s.brume ? s.brume() : null /* la scène a déjà commencé à la poser : le combat continue de là, sans la faire clignoter */,
      z: { ...versEcran(S.cam, { x: z.x, y: z.y }), s: z.s * k, r: z.r || 0 },
      e: { ...versEcran(S.cam, { x: e.x, y: e.y }), r: e.r * k, a: e.a ?? 1 },
    };
    if (!mou && p0 && g.bas) g.bas(p0);
  };
  const S = {
    scene1: g /* le combat qui attend derrière */,
    z: s.z,
    star: s.star,
    cam: s.cam || null,
    gagne: false,
    monte: 0,
    emT: 0,
    em: "",
    mot: "",
    multi: 0,
    indice: null,
    indices: null,
    demo: null,
    glisse: null /* ce que le combat pose devant lui (la brume du Doute) ne se voit pas pendant l'arrivée : la scène l'amène */,
    maj(dt) {
      /* elle attend que la caméra soit arrivée */
      if (!g.ici) return s.maj(0, 0, () => false);
      t0 = t;
      t += dt;
      s.maj(dt, t, (x) => t0 < x && t >= x);
      if (s.mot) ((S.mot = s.mot), (s.mot = ""));
      if (t >= s.d) fin();
    },
    dessin: (c, T) => s.dessin(c, t, T),
    avant: (c, T) => s.avant && s.avant(c, s.brume ? T : t),
    bas(d) {
      if (!passe || t <= 1) return void (p0 = d); /* les touchers qui pressaient la descente ne passent pas la scène */
      Son.touche(0.8);
      mou = 1;
      p0 = d;
      fin();
    },
    bouge: (d) => (p0 = d),
    haut: () => (p0 = null),
    ...(s.cercle ? { cercle: s.cercle } : {}),
  };
  /* le toucher qui passe la scène ne joue pas tout de suite. Mais un doigt qui reste posé, ou qui glisse, compte aussitôt */
  const prend = (d) => {
      mou = 0;
      if (g.bas) g.bas(d);
    },
    M = {
      bas: prend,
      haut: () => (mou = 0),
      bouge: (d) => Math.hypot(d.x - p0.x, d.y - p0.y) > 16 && prend(d),
      maj(dt, T) {
        mt += dt;
        if (mt > 0.55) prend(p0);
        g.maj(dt, T);
      },
    };
  return new Proxy(g, {
    get: (o, k) => (on && k in S ? S[k] : mou && k in M ? M[k] : o[k]),
    set: (o, k, v) => (((on && (k === "emT" || k === "em" || k === "mot") ? S : o)[k] = v), true),
  });
}
/* pendant une scène, Zeni regarde, son étoile à côté de lui ; puis elle va prendre sa place du combat, (sx, sy, sr) */
function regardent(g, vie = 0.35) {
  const x = g.z.x,
    y = g.z.y,
    { x: sx, y: sy, r: sr } = g.star,
    q = cl(g.z.s / 1.45, 0.74, 1.04),
    z = { x, y, s: g.z.s, f: "n", r: 0 },
    star = { x: x + 46 * q, y: y - 84 * q, r: 14 * q, vie: 0.8 };
  return {
    z,
    star,
    /* de a à b secondes ; arc = de combien elle contourne le gardien, pour ne pas passer sur son visage */
    va(t, a, b, arc = 0) {
      const u = doux(part(t, a, b));
      star.x = lerp(x + 46 * q, sx, u) + Math.sin(u * PI) * arc * q;
      star.y = lerp(y - 84 * q, sy, u) + (CALME ? 0 : Math.sin(t * 2.2) * 3 * (1 - u));
      star.r = lerp(14 * q, sr, u);
      star.vie = lerp(0.8, vie, u);
      z.y = y + (CALME ? 0 : Math.sin(t * 1.6) * 3 * (1 - u));
    },
  };
}

/* Le Doute : deux belles lumières, une de chaque côté. Il va vers l'une, puis vers l'autre, puis il hésite, de plus en plus vite.
   Il se dédouble pour aller aux deux, et elles s'éteignent : il reste tout seul dans sa brume */
SCENES.doute = (V, g) => {
  const X = 200,
    Y = V.H * 0.33,
    { D, q } = g.A,
    B = regardent(g, 0.2),
    { z, star } = B,
    E = [-1, 1].map((s) => ({ x: s < 0 ? Math.max(V.L + 34, X - 156 * q) : Math.min(V.R - 34, X + 156 * q), y: Y - 20 * q, l: 0 })),
    /* vers laquelle il va, et quand */
    AP = [
      [0.3, 0],
      [1.25, 1],
      [2.05, 0],
      [2.6, 1],
      [3.05, 0],
      [3.4, 1],
    ];
  let x = 0,
    k = 0.85 /* son calme */,
    sep = 0,
    a = 0,
    px = 0,
    br = 0;
  return {
    d: 6.3,
    z,
    star,
    maj(dt, t, passe) {
      AP.forEach(([b, d]) => passe(b) && Son.note(d ? 7 : 5, 0.08, 1));
      if (passe(4.55)) Son.note(2, 0.07, 1.2);
      if (passe(4.8)) Son.note(1, 0.08, 1.6);
      let c = -1;
      for (const [b, d] of AP) if (t > b + 0.12) c = d;
      E[0].l = vers(E[0].l, t < 0.3 || t > 4.55 ? 0 : c === 0 || t > 3.6 ? 1 : 0.55, 5, dt);
      E[1].l = vers(E[1].l, t < 1.25 || t > 4.8 ? 0 : c === 1 || t > 3.6 ? 1 : 0.55, 5, dt);
      x = vers(x, t > 3.6 || c < 0 ? 0 : (c ? 1 : -1) * (t < 1.4 ? 46 : t < 2.6 ? 34 : 20) * q, t > 2.6 ? 7 : 3, dt);
      px = vers(px, c < 0 ? 0 : c ? 1 : -1, 8, dt);
      k = vers(k, t < 1.4 ? 0.85 : t < 2.5 ? 0.62 : t < 3.5 ? 0.35 : 0, 2.6, dt);
      sep = vers(sep, t > 3.6 && t < 4.75 ? 0.72 : 0, 3.4, dt);
      a = vers(a, t > 3.6 && t < 5 ? 1 : 0, 5, dt);
      br = vers(br, t > 5 ? 1 : 0, 2.4, dt);
      z.f = t < 2.4 ? "n" : t < 4.6 ? "oh" : "oups";
      B.va(t, 4.7, 5.9);
      star.a = lerp(1, 0.5, doux(part(t, 4.7, 5.9)));
    },
    dessin(c, t, T) {
      for (const e of E)
        if (e.l > 0.02) {
          const p = 1 + (CALME ? 0 : 0.08 * Math.sin(t * 4 + e.x));
          halo(c, e.x, e.y, 82 * q * p, "#ffe6a8", 0.75 * e.l);
          lueur(c, e.x, e.y, 15 * q * p, "#ffe39a", e.l);
        }
      D.scene(c, CALME ? 0.6 : T, { k, sep, a, x, m: t < 3.5 ? { px, py: 0, div: 0, b: lerp(-0.35, 0.9, k) } : null });
    },
    brume: () => br,
    /* sa brume revient devant lui, comme au début du combat */
    avant(c, t) {
      if (br < 0.02) return;
      c.save();
      c.globalAlpha *= br;
      D.P[0].avant(c, t);
      c.restore();
    },
  };
};

/* La Hâte : ses amis jouent, il veut les rejoindre. Il court, il arrive toujours quand ils sont déjà partis, et il ne sait
   plus s'arrêter */
SCENES.gardien = (V, g) => {
  const X = 200,
    H = V.H,
    Y = H * 0.37,
    q = cl(H / 780, 0.74, 1),
    v1 = CALME ? 0 : 1,
    B = regardent(g),
    { z, star } = B,
    /* le chemin des trois poissons : [seconde, x, y] */
    P = [
      [0, X + 40, Y - 4],
      [1.05, X + 40, Y - 4],
      [1.5, 318, Y - 60 * q],
      [2.1, 306, Y - 40 * q],
      [2.6, 78, Y + 66 * q],
      [3.05, 92, Y + 52 * q],
      [3.5, 330, Y + 30 * q],
      [3.75, 322, Y + 20 * q],
      [4.35, V.R + 90, Y - 120 * q],
      [9, V.R + 90, Y - 120 * q],
    ],
    /* son tic-tac, de plus en plus pressé */
    TIC = [1.1, 1.65, 2.15, 2.6, 3, 3.35, 3.65, 3.9, 4.12, 4.32, 4.5, 4.66, 4.82],
    COUL = ["#ffcf6b", "#8cf0c0", "#ff9fc4"],
    ou = (t) => {
      let i = 0;
      while (P[i + 1][0] < t) i++;
      const [a, x0, y0] = P[i],
        [b, x1, y1] = P[i + 1],
        u = doux(part(t, a, b));
      return [lerp(x0, x1, u), lerp(y0, y1, u), x1 - x0];
    };
  let x = X - 40,
    y = Y,
    k = 0.8 /* son calme */,
    r = 40,
    tr = 0,
    v = 0;
  return {
    d: 6,
    z,
    star,
    maj(dt, t, passe) {
      [0.2, 0.5, 0.8].forEach((a, i) => passe(a) && Son.note(5 + i, 0.06, 0.7));
      TIC.forEach((a, i) => passe(a) && Son.note(i % 2 ? 1 : 3, 0.05 + 0.003 * i, 0.18));
      if (passe(5)) Son.note(0, 0.09, 1.2);
      /* il suit leur trace avec un temps de retard, de plus en plus vite ; puis il revient, tout seul */
      const a = ou(Math.max(0, t - 0.5)),
        suit = t > 1 && t < 4.1;
      x = vers(x, suit ? a[0] : t < 1 ? X - 40 : X, t < 4.1 ? 5 : 3, dt);
      y = vers(y, suit ? a[1] : Y, t < 4.1 ? 5 : 3, dt);
      k = vers(k, t < 1 ? 0.8 : t < 2.2 ? 0.6 : t < 3.3 ? 0.42 : 0, 2.2, dt);
      r = vers(r, t < 2.2 ? 40 : t < 3.6 ? 48 : 60, 2, dt);
      v = vers(v, t > 4.1 ? 0.55 : t > 1.2 ? 0.2 : 0, 2.5, dt);
      tr += dt * (0.6 + 7 * (1 - k)) * v1;
      z.f = t < 1.2 ? "ok" : t < 3.2 ? "n" : t < 4.4 ? "oh" : "oups";
      B.va(t, 4.4, 5.9, 118);
      z.x = 200 + (x - X) * 0.12;
    },
    dessin(c, t, T) {
      tourbillon(c, x, y, r + 24, v, tr, "#ff9a6a");
      const [fx, fy, d] = ou(t);
      if (t > 1 && t < 4.4)
        for (let i = 1; i < 4; i++) {
          const e = ou(Math.max(0, t - 0.5 - i * 0.09));
          halo(c, lerp(x, e[0], 0.5), lerp(y, e[1], 0.5), r * (1.1 - i * 0.2), "#ff9a6a", 0.16);
        }
      for (let i = 0; i < 3; i++) {
        const w = t * 5 + i * 2.1,
          e = t < 1 ? 1 : 0.7,
          dos = t < 1 ? Math.sin(w) > 0 : d < 0;
        poisson(c, fx + Math.cos(w) * 26 * e, fy + Math.sin(w) * 20 * e, 1.5, COUL[i], dos ? PI : 0, t * 1.6 + i);
      }
      gardienHate(c, x, y, r, T * v1, tr, k);
    },
  };
};
