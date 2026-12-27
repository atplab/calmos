/* Aventure, la première rencontre avec Filou, le bernard-l'ermite farceur.
   Deux niveaux avant, on l'aperçoit derrière une roche : ses yeux suivent Zeni, puis il se cache (coucou).
   Puis une petite scène sans mots avant sa première farce (SCENES.filou), en entier à chaque arrivée : c'est son choix du 24 décembre. Il est perché sur une
   corniche, bien plus haut que Zeni, qui lève les yeux. Un geste à la fois : il salue de haut, il échange sa coquille contre une
   bobine, il fait pendre son fil jusqu'à Zeni, qui y touche, et la laine descend de sa roche sur toute la mer. Puis il se sauve
   derrière sa roche. Déjà vue, un toucher la passe (laine.js). av:fi = le nombre de fois où on l'a vue, comme av:vu. */
/* f = le numéro de la farce : chacune a sa scène et son compte (av:fi, puis av:f2) */
const cleFarce = (f) => (f > 1 ? "av:f" + f : "av:fi"),
  FILOU_NEUF = (f) => (st.get(cleFarce(f), 0) | 0) <= Math.floor((st.get("av:z", 0) | 0) / TOUR),
  filouVu = (f) => st.set(cleFarce(f), Math.floor((st.get("av:z", 0) | 0) / TOUR) + 1),
  /* en repartant du niveau n (essai), les farces qui viennent redeviennent neuves */
  revoirFilou = (n) => NIVEAUX.forEach((v, i) => v.farce && i >= n && st.set(cleFarce(v.farce), 0));
/* dessiner derrière une roche : [x, y, a, b, graine], les mêmes nombres que rocher */
const derriere = (c, r, V, fn) => {
  c.save();
  c.beginPath();
  c.rect(V.L - 300, -300, V.R - V.L + 600, 300 + r[1]);
  c.clip();
  blob(c, ...r);
  c.rect(V.L - 300, -300, V.R - V.L + 600, V.H + 600);
  c.clip("evenodd");
  fn(c);
  c.restore();
};
const roche = (r, c, p) => rocher(c, r[0], r[1], r[2], r[3], mix(p.r, p.t, 0.22), r[4]);
/* vers quoi il regarde, dans son repère à lui */
const vise = (x, y, d, z) => {
  const dx = (z.x - x) * d,
    dy = z.y - y,
    l = Math.hypot(dx, dy) || 1;
  return [dx / l, cl(dy / l, -0.7, 0.7)];
};

/* il se cache dans le décor : d = 1 à droite, -1 à gauche. Jamais là où on joue */
function coucou(n, g, V) {
  const d = n.coucou,
    H = V.H,
    X = d > 0 ? V.R - 44 : V.L + 48,
    Y = H * 0.905,
    R = [X + d * 8, Y + 20, 70, 30, 4],
    { fixe, maj } = g,
    /* quand il pointe les yeux, et pendant combien de temps */
    VU = [
      [2.4, 3.2],
      [15, 2.6],
    ];
  let t = 0,
    k = 0;
  g.fixe = (c) => {
    if (fixe) fixe(c);
    roche(R, c, palDe(n));
  };
  g.maj = (dt, T) => {
    maj(dt, T);
    if (!g.ici) return;
    const t0 = t,
      on = !g.gagne && VU.some(([a, b]) => t > a && t < a + b);
    t += dt;
    for (const [a] of VU) if (t0 < a && t >= a && !g.gagne) [6, 7].forEach((q, i) => setTimeout(() => Son.note(q, 0.03, 0.3), i * 150));
    k = vers(k, on ? 1 : 0, on ? 4.5 : 13, dt);
  };
  g.cache = (c, T) => {
    if (k > 0.02)
      derriere(c, R, V, (c) => {
        const y = Y + lerp(98, 27, k);
        filou(c, X, y, 0.86, { t: T, dir: d, f: "n", regard: vise(X - 12 * d, y - 50, d, g.z) });
      });
  };
  return g;
}

/* sa corniche : elle sort de la paroi de gauche, sous le bouton pause, plus haut que tout le jeu */
const filouOu = (V) => {
  const X = V.L + 72,
    Y = Math.max(V.H * 0.3, 204);
  return { X, Y, R: [V.L + 34, Y + 22, 102, 31, 4] };
};
SCENES.filou = (V, g) => {
  const H = V.H,
    { X, Y, R } = filouOu(V),
    q = cl(H / 780, 0.74, 1),
    bouge = CALME ? 0 : 1,
    z = { x: g.z.x, y: g.z.y, s: g.z.s, f: "n", r: 0 },
    E = { x: g.star.x, y: g.star.y, r: g.star.r },
    /* l'étoile est de l'autre côté : elle ne cache ni Filou ni son fil */
    star = { x: z.x + 58 * q, y: z.y - 70 * q, r: 14 * q, vie: 0.8 },
    /* où pend le bout du fil : à portée de Zeni */
    TX = z.x - 66 * q,
    TY = z.y - 58 * q,
    coin = Math.hypot(V.R - X, H - Y) + 60,
    joue = (L, v, d, e) => L.forEach((k, i) => setTimeout(() => Son.note(k, v, d), i * e)),
    fx = FX();
  let tt = 0,
    reb = 0; /* le bout du fil se balance quand il arrive, et quand Zeni y touche */
  const u = (a, b) => part(tt, a, b),
    d = (a, b) => doux(part(tt, a, b)),
    saut = (a, b, h) => Math.sin(u(a, b) * PI) * h;
  /* sa grosse pince, d'où part le fil */
  const main1 = () => ({ x: X + 45, y: Y - lerp(80, 40, d(9.05, 9.3)) });
  const s = {
    d: 14.8,
    z,
    star,
    mot: "",
    cercle() {
      if (tt < 11.05) return 0;
      if (tt >= 13.6) return 1;
      /* elle part de sa bobine et descend, sans se presser */
      return { x: X, y: Y - 34, r: lerp(20, coin, u(11.05, 13.5) ** 1.35) };
    },
    maj(dt, t, passe) {
      tt = t;
      fx.maj(dt);
      if (passe(0.55)) joue([6, 7], 0.04, 0.35, 170); /* un petit rire, derrière la roche */
      if (passe(2)) Son.note(4, 0.06, 0.6);
      if (passe(3)) joue([3, 5], 0.06, 0.35, 110);
      if (passe(3.55)) {
        Son.ploc();
        fx.pop(X, Y + 4, 7, 60, 4);
      }
      if (passe(4)) joue([5, 7, 5, 7], 0.055, 0.35, 170);
      if (passe(5.5)) joue([1, 2, 3], 0.05, 0.3, 150);
      if (passe(6.3)) Son.note(5, 0.06, 0.4);
      if (passe(7.35)) {
        joue([4, 7], 0.08, 0.6, 90);
        fx.pop(X - 10, Y - 40, 9, 80, 4);
      }
      if (passe(8.2)) joue([2, 4, 6], 0.05, 0.35, 90);
      if (passe(9.15)) joue([7, 6, 5], 0.05, 0.3, 120);
      if (passe(9.7)) {
        reb = 1;
        joue([1, 5], 0.09, 1.2, 100);
      }
      if (passe(10.75)) {
        reb = -1.3;
        Son.note(3, 0.07, 0.7);
        fx.pop(TX, TY, 9, 80, 4);
      }
      if (passe(11.05)) {
        Son.laine();
        g.motY = "44%";
        s.mot = T("Filou a changé de coquille, et la mer a changé avec lui.");
      }
      if (passe(11.6)) joue([4, 6, 4], 0.045, 0.3, 190);
      if (passe(13.7)) joue([6, 5, 7], 0.05, 0.35, 130);
      reb = vers(reb, 0, 1.6, dt);
      /* Zeni : il ne voit rien, il lève les yeux, il lui rend son salut, le fil le surprend, il y touche. Puis il s'inquiète en
         regardant sa mer changer, il frémit quand la laine passe sur lui, et il se décide. Jamais content de ce qui arrive */
      const va = d(10.05, 10.75) * (1 - d(12.9, 14.2)),
        peine = d(11.25, 11.8) * (1 - d(13.5, 14.2)),
        frisson = Math.sin(t * 38) * 1.5 * d(12, 12.4) * (1 - d(13, 13.5)) * bouge,
        bond = saut(2, 2.45, 20) + saut(4.4, 4.8, 15) + saut(5, 5.4, 15) + saut(10.5, 11, 16);
      z.x = lerp(g.z.x, TX + 35 * q, va) + 16 * q * peine * va + frisson;
      z.y = lerp(g.z.y, g.z.y - 16 * q, va) - bond * bouge + Math.sin(t * 1.6) * 3 * bouge;
      z.r = (0.1 * d(2, 2.3) * (1 - d(9.8, 10.1)) - 0.14 * d(10.1, 10.4) * (1 - d(10.95, 11.2)) + 0.1 * d(11, 11.3) * (1 - d(12.9, 13.4))) * bouge;
      z.f =
        t < 2
          ? "n"
          : t < 2.6
            ? "oh"
            : t < 4.3
              ? "haut"
              : t < 5.6
                ? "ok"
                : t < 9.2
                  ? "haut"
                  : t < 10.1
                    ? "oh"
                    : t < 10.75
                      ? "n"
                      : t < 11.45
                        ? "oh"
                        : t < 13.3
                          ? "inquiet"
                          : t < 13.8
                            ? "oups"
                            : "fort";
      /* l'étoile reste près de lui, puis elle va se faire enfermer par la vieille porte */
      const e = d(13, 14.7);
      star.x = lerp(z.x + (58 - 20 * peine) * q, E.x, e);
      star.y = lerp(z.y - (70 - 8 * peine) * q + Math.sin(t * 2.2) * 3 * bouge, E.y, e);
      star.r = lerp(14 * q, E.r, e);
      star.vie = lerp(0.8, 1, e) - 0.4 * peine;
    },
    dessin(c, t) {
      const T0 = CALME ? 0 : t;
      /* il avait caché une bobine derrière sa roche : elle monte dans son dos */
      const br = d(5.4, 6.1),
        bp = u(6.95, 7.4) /* il se glisse dedans */,
        cq = u(6.2, 6.85); /* sa coquille s'en va, par-dessus la roche */
      const lui = (c, x, y, o) => filou(c, x, y, 0.98, { t: T0, regard: t > 5.4 && t < 7.3 ? [-0.9, 0.2] : vise(x, y - 56, -1, z), ...o });
      if (t < 2.9) {
        /* caché : les yeux montent, il voit qu'on l'a vu, il replonge */
        const k = d(0.5, 1.15) * (1 - d(2.25, 2.45));
        if (k > 0.01) derriere(c, R, V, (c) => lui(c, X, Y + lerp(104, 34, k), { dir: -1, f: t > 2 ? "oh" : "n" }));
        return fx.dessin(c);
      }
      if (cq > 0 && cq < 1)
        derriere(c, R, V, (c) => {
          c.save();
          c.translate(X - 17 + cq * 74, Y - 34 - Math.sin(cq * PI) * 74 + cq * cq * 110);
          c.scale(-1, 1);
          c.rotate(0.2 - cq * 3);
          maison(c, "coquille", {});
          c.restore();
        });
      if (br > 0 && bp <= 0) {
        derriere(c, R, V, (c) => {
          c.translate(X - 40, Y - lerp(-60, 36, br));
          c.rotate((1 - br) * -1.6);
          maison(c, "bobine", {});
        });
      }
      /* il saute par-dessus la roche */
      const j = u(2.9, 3.5),
        ec = Math.exp(-Math.max(0, t - 3.5) * 7) * (t > 3.5 ? 1 : 0) * bouge /* il s'écrase un peu en touchant */,
        pa = u(13.95, 14.55) /* il se sauve : un petit bond, et il plonge derrière sa roche */,
        nu = t > 6.2 && t < 6.95,
        nouv = t >= 6.95,
        fier = t > 7.4 && t < 8.2 ? Math.sin((t - 7.4) * 11) * 0.09 * (1 - u(7.4, 8.2)) * bouge : 0,
        y = Y + (1 - j) * 90 - Math.sin(j * PI) * 66 - saut(6.2, 6.55, 26) - saut(6.95, 7.35, 34) - Math.sin(cl(pa * 1.6) * PI) * 26 + pa * pa * 124,
        bal = 26 * d(8.2, 8.65) * (1 - 0.35 * d(9.1, 9.7)),
        o = {
          marche: 0,
          /* fier de son coup, le sourire en coin : son grand rire, il le garde pour la fin de sa farce */
          f: t < 4 || (t > 5.4 && t < 7.35) || (t > 8.2 && t < 9.7) ? "n" : "malin",
          dir: t < 5.4 ? -1 : t < 7.3 ? -volte(t - 5.4) : volte(t - 7.3),
          coq: nouv ? "bobine" : "coquille",
          mai: nu ? 0.001 : nouv ? lerp(0.6, 1, d(6.95, 7.35)) : 1,
          roule: nouv ? (1 - d(6.95, 7.35)) * -1.6 : 0,
          bras: Math.max(d(3.8, 4.05) * (1 - d(5.2, 5.45)), d(7.4, 7.65) * (1 - 0.75 * d(9.05, 9.3)), d(11.4, 11.6)),
          salue: (t > 4 && t < 5.2) || (t > 13.3 && t < 13.75) ? bouge : 0,
          boule: bal,
          /* il se penche au bord pour ne rien manquer */
          rot: -fier + 0.09 * d(11.3, 11.8) * (1 - d(13.3, 13.8)),
        };
      c.save();
      if (ec > 0.01) {
        c.translate(X, Y);
        c.scale(1 + ec * 0.16, 1 - ec * 0.2);
        c.translate(-X, -Y);
      }
      if (j < 1) derriere2(c, j, (c) => lui(c, X, y, o));
      else if (pa > 0.3) derriere(c, R, V, (c) => pa < 1 && lui(c, X, y, o));
      else lui(c, X, y, o);
      c.restore();
      /* le fil : il le lance, la petite pelote tombe, puis elle se balance devant Zeni */
      const v = u(9.05, 9.75),
        al1 = 1 - u(12.2, 12.8);
      if (v > 0 && al1 > 0.02) {
        const m = main1(),
          ba = reb * Math.sin((t - (t < 10.75 ? 9.75 : 10.75)) * 6.5) * 26 * bouge + Math.sin(T0 * 1.7) * 3,
          ex = lerp(m.x, TX, 1 - (1 - v) ** 1.8) + (v < 1 ? 0 : ba),
          ey = lerp(m.y, TY, v * v) - Math.sin(v * PI) * 46 * q - (v < 1 ? 0 : Math.abs(ba) * 0.12),
          trace = (dx) => {
            /* il part de sa pince vers l'eau, puis il pend tout droit */
            c.moveTo(m.x, m.y + dx);
            c.bezierCurveTo(lerp(m.x, ex, 0.7) + dx, m.y - 10 * (1 - v), ex + dx - ba * 0.5, lerp(m.y, ey, 0.4), ex + dx, ey);
          };
        c.save();
        c.globalAlpha *= al1;
        long(c, trace, LAINES[0], 7);
        boule(c, ex, ey, 11, 0, v < 1 ? t * 9 : ba * 0.04);
        c.restore();
      }
      fx.dessin(c);
    },
  };
  /* au début de son saut il est encore derrière la roche ; dès qu'il est en haut, devant */
  const derriere2 = (c, j, fn) => (j < 0.45 ? derriere(c, R, V, fn) : fn(c));
  return s;
};

/* Sa deuxième farce : il revient sur sa corniche, debout sur une boule plus grosse que lui. Il court dessus pour la faire rouler, saute
   au dernier moment, change de coquille dans sa pirouette, et elle tombe à côté de Zeni. La laine part de là où elle a rebondi */
SCENES.filou2 = (V, g) => {
  const H = V.H,
    { X, Y, R } = filouOu(V),
    q = cl(H / 780, 0.74, 1),
    bouge = CALME ? 0 : 1,
    z = { x: g.z.x, y: g.z.y, s: g.z.s, f: "n", r: 0 },
    E = { x: g.star.x, y: g.star.y, r: g.star.r },
    star = { x: z.x + 58 * q, y: z.y - 70 * q, r: 14 * q, vie: 0.8 },
    RB = 47 /* la grosse boule */,
    X0 = V.L + 60 /* où elle attend, sur la roche */,
    BORD = R[0] + R[2] * 0.9,
    /* où elle rebondit : à gauche de Zeni, puis à droite, puis elle s'en va */
    IX = g.z.x - 92 * q,
    IY = g.z.y + 22 * q - RB,
    JX = g.z.x + 128 * q,
    coin = Math.max(Math.hypot(V.R - IX, IY), Math.hypot(IX - V.L, IY), Math.hypot(V.R - IX, H - IY)) + 60,
    joue = (L, v, d, e) => L.forEach((k, i) => setTimeout(() => Son.note(k, v, d), i * e)),
    fx = FX();
  let tt = 0;
  const u = (a, b) => part(tt, a, b),
    d = (a, b) => doux(part(tt, a, b)),
    saut = (a, b, h) => Math.sin(u(a, b) * PI) * h,
    haut = Y + 2 - RB;
  /* la boule : elle arrive en roulant, balance sous ses pattes, roule jusqu'au bord, tombe, rebondit par-dessus Zeni, et sort */
  const lieuBoule = () => {
    if (tt < 4.6) {
      const e = d(0.6, 1.7);
      return { x: lerp(V.L - 70, X0, e) + (tt > 2.4 && tt < 4.2 ? Math.sin((tt - 2.4) * 7) * 5 * bouge : 0), y: haut };
    }
    if (tt < 5.75) return { x: lerp(X0, BORD, u(4.6, 5.75) ** 1.5), y: haut };
    if (tt < 6.35) {
      const k = u(5.75, 6.35);
      return { x: lerp(BORD, IX, k), y: lerp(haut, IY, k * k) };
    }
    if (tt < 7.25) {
      const k = u(6.35, 7.25);
      return { x: lerp(IX, JX, k), y: IY - Math.sin(k * PI) * 150 * q };
    }
    const k = u(7.25, 8);
    return { x: lerp(JX, V.R + 90, k), y: IY - Math.sin(k * PI) * 66 * q };
  };
  return {
    d: 10.6,
    z,
    star,
    mot: "",
    cercle() {
      if (tt < 6.35) return 0;
      if (tt >= 9) return 1;
      return { x: IX, y: IY + RB * 0.6, r: lerp(20, coin, u(6.35, 8.9) ** 1.35) };
    },
    maj(dt, t, passe) {
      tt = t;
      fx.maj(dt);
      if (passe(0.5)) joue([0, 1, 0, 1], 0.05, 0.4, 230); /* elle roule, lourde */
      if (passe(1.75)) joue([6, 7], 0.045, 0.35, 150);
      if (passe(2.35)) {
        Son.boule(0.45);
        fx.pop(X0, haut - RB, 7, 60, 4);
      }
      if (passe(2.9)) joue([5, 7, 5], 0.05, 0.35, 170);
      if (passe(4.6)) joue([1, 0, 1, 0], 0.05, 0.35, 190);
      if (passe(5.35)) joue([3, 5, 7], 0.055, 0.35, 90);
      if (passe(5.75)) joue([5, 4, 3], 0.06, 0.5, 130);
      if (passe(6.35)) {
        Son.boule(0.7);
        Son.laine();
        fx.pop(IX, IY + RB, 14, 130, 6);
        g.motY = "44%";
        this.mot = T("Filou est revenu, avec une boule bien plus grosse.");
      }
      if (passe(7.25)) {
        Son.boule(0.45);
        fx.pop(JX, IY + RB, 8, 80, 4);
      }
      if (passe(9)) joue([6, 5, 7], 0.05, 0.35, 130);
      /* Zeni : un bruit lourd, il lève les yeux, la boule tombe juste à côté, il sursaute, la suit du regard, s'inquiète, puis se décide */
      const peine = d(7.4, 7.9) * (1 - d(9.2, 9.8)),
        frisson = Math.sin(t * 38) * 1.5 * (d(6.4, 6.5) * (1 - d(6.9, 7.2)) + d(7.9, 8.2) * (1 - d(8.7, 9.1))) * bouge,
        bond = saut(6.38, 6.95, 40) + saut(7.27, 7.6, 14) + saut(1, 1.3, 9);
      z.x = g.z.x + (30 * d(6.1, 6.5) * (1 - d(7.6, 8.6)) - 10 * d(7, 7.4) * (1 - d(8, 8.6))) * q * bouge + frisson;
      z.y = g.z.y - bond * bouge + Math.sin(t * 1.6) * 3 * bouge;
      z.r = (0.1 * d(1, 1.3) * (1 - d(6, 6.2)) + 0.16 * d(6.35, 6.5) * (1 - d(6.9, 7.3)) - 0.08 * d(7.2, 7.5) * (1 - d(8.4, 9))) * bouge;
      z.f = t < 0.9 ? "n" : t < 1.9 ? "oh" : t < 5.7 ? "haut" : t < 7.5 ? "oh" : t < 9 ? "inquiet" : t < 9.5 ? "oups" : "fort";
      const e = d(9, 10.5);
      star.x = lerp(z.x + (58 - 20 * peine) * q, E.x, e);
      star.y = lerp(z.y - (70 - 8 * peine) * q + Math.sin(t * 2.2) * 3 * bouge, E.y, e);
      star.r = lerp(14 * q, E.r, e);
      star.vie = lerp(0.8, 1, e) - 0.4 * peine;
    },
    dessin(c, t) {
      const T0 = CALME ? 0 : t,
        b = lieuBoule(),
        /* elle tourne autant qu'elle avance */
        tour = (b.x - X0) / RB + (t > 6.35 ? t * 2 : 0),
        ec = (Math.exp(-Math.abs(t - 6.4) * 16) + 0.7 * Math.exp(-Math.abs(t - 7.29) * 16)) * bouge;
      const lui = (c, x, y, o) => filou(c, x, y, 0.98, { t: T0, regard: vise(x, y - 56, o.dir || -1, t > 5.75 && t < 8 ? b : z), ...o });
      const peins = (c) => {
        if (b.x > V.R + 80) return;
        c.save();
        c.translate(b.x, b.y + RB);
        c.scale(1 + ec * 0.2, 1 - ec * 0.24);
        c.translate(0, -RB);
        boule(c, 0, 0, RB, 0, tour);
        c.restore();
      };
      const monte = d(1.7, 2.35) /* il surgit derrière elle et se perche dessus */,
        de = u(5.35, 6) /* la pirouette : il saute de la boule et retombe sur sa roche */,
        pa = u(9.35, 9.95) /* il se sauve derrière sa roche */,
        perche = haut - RB + 6;
      if (t < 1.7) return (peins(c), fx.dessin(c));
      const malin = t > 2.5 && !(t > 4.6 && t < 5.9),
        o = {
          dir: -1,
          f: malin ? "malin" : "n",
          coq: de > 0.5 ? "bobine" : "coquille",
          roule: de > 0 && de < 1 ? -de * TAU : 0,
          marche: t > 4.5 && t < 5.35 ? 1 : 0,
          bras: Math.max(d(2.6, 2.85) * (1 - d(3.9, 4.15)), d(8, 8.3)),
          salue: (t > 2.8 && t < 3.9) || (t > 8.9 && t < 9.3) ? bouge : 0,
          rot: t > 2.4 && t < 4.2 ? Math.sin((t - 2.4) * 7) * 0.05 * bouge : 0.1 * d(6.1, 6.5) * (1 - d(8.6, 9)),
        };
      /* où sont ses pattes */
      const saute = X0 + (BORD - X0) * part(5.35, 4.6, 5.75) ** 1.5,
        bx = t < 5.35 ? b.x : lerp(saute, X, de),
        by =
          t < 2.35
            ? lerp(Y + 60, perche, monte) - Math.sin(u(1.7, 2.35) * PI) * 34
            : t < 5.35
              ? perche
              : lerp(perche, Y, de * de) - Math.sin(de * PI) * 52;
      if (t < 2.05) {
        /* encore derrière elle */
        lui(c, bx, by, o);
        peins(c);
      } else if (t < 6) {
        peins(c);
        lui(c, bx, by, o);
      } else if (pa > 0) {
        if (pa < 1) {
          const y = Y - Math.sin(cl(pa * 1.6) * PI) * 26 + pa * pa * 124;
          if (pa > 0.3) derriere(c, R, V, (c) => lui(c, X, y, o));
          else lui(c, X, y, o);
        }
      } else {
        lui(c, bx, by, o);
        peins(c);
      }
      fx.dessin(c);
    },
  };
};

/* Sa troisième farce : il essaie toutes ses maisons, une par une, et revient à sa bobine. Il jongle avec trois pelotes, les lance, et la
   dernière rebondit sur la tête de Zeni. La laine part de là où elle retombe. Avant de se cacher, il regarde un moment Zeni et
   l'étoile, serrés l'un contre l'autre, et il ne rit plus : au chapitre 8, on saura pourquoi */
SCENES.filou3 = (V, g) => {
  const H = V.H,
    { X, Y, R } = filouOu(V),
    q = cl(H / 780, 0.74, 1),
    bouge = CALME ? 0 : 1,
    z = { x: g.z.x, y: g.z.y, s: g.z.s, f: "n", r: 0 },
    E = { x: g.star.x, y: g.star.y, r: g.star.r },
    star = { x: z.x + 58 * q, y: z.y - 70 * q, r: 14 * q, vie: 0.8 },
    MAISONS = ["coquille", "lanterne", "encrier", "conque", "bobine"],
    ESSAI = [2.4, 3.35, 4.3, 5.25] /* quand il passe à la suivante */,
    LANCE = [7.3, 7.6, 7.95],
    VOL = 0.75,
    RB = 13,
    sol = (x) => (g.sol ? g.sol(x) : H * 0.9) - RB,
    TETE = { x: g.z.x + 4, y: g.z.y - 62 * q },
    IX = g.z.x + 84 * q,
    IY = sol(IX),
    TOMBE = LANCE[2] + VOL,
    PART = TOMBE + 0.55 /* la laine part */,
    /* où tombent les deux premières */
    BUT = [{ x: V.L + 74, y: sol(V.L + 74) }, { x: V.R - 62, y: sol(V.R - 62) }, TETE],
    coin = Math.max(Math.hypot(V.R - IX, IY), Math.hypot(IX - V.L, IY), Math.hypot(IX - V.L, H - IY)) + 60,
    joue = (L, v, d, e) => L.forEach((k, i) => setTimeout(() => Son.note(k, v, d), i * e)),
    fx = FX();
  let tt = 0;
  const u = (a, b) => part(tt, a, b),
    d = (a, b) => doux(part(tt, a, b)),
    saut = (a, b, h) => Math.sin(u(a, b) * PI) * h,
    /* les trois pelotes tournent au-dessus de lui */
    jongle = (i, t) => {
      const a = (t * 0.95 + i / 3) * TAU;
      return { x: X + 20 + Math.cos(a) * 27, y: Y - 122 + Math.sin(a) * 25 };
    },
    pelote = (i) => {
      if (tt < 6.1 + i * 0.16) return null;
      if (tt < LANCE[i]) {
        const p = jongle(i, CALME ? 6 : tt),
          k = d(6.1 + i * 0.16, 6.45 + i * 0.16);
        return { x: lerp(X + 6, p.x, k), y: lerp(Y - 50, p.y, k), s: k };
      }
      const a = jongle(i, CALME ? 6 : LANCE[i]),
        b = BUT[i],
        k = u(LANCE[i], LANCE[i] + VOL),
        x = lerp(a.x, b.x, k),
        y = lerp(a.y, b.y, k * k) - Math.sin(k * PI) * 40 * q;
      if (i < 2) {
        /* un petit rebond, puis elle ne bouge plus */
        const r = u(LANCE[i] + VOL, LANCE[i] + VOL + 0.5);
        return { x: x + (i ? -14 : 14) * doux(r), y: y - Math.sin(r * PI) * 26 * q, s: 1 };
      }
      const r = u(TOMBE, PART);
      return { x: lerp(x, IX, r), y: lerp(y, IY, r * r) - Math.sin(r * PI) * 46 * q, s: 1 };
    };
  return {
    d: 13.4,
    z,
    star,
    mot: "",
    cercle() {
      if (tt < PART) return 0;
      if (tt >= PART + 2.5) return 1;
      return { x: IX, y: IY, r: lerp(16, coin, u(PART, PART + 2.4) ** 1.35) };
    },
    maj(dt, t, passe) {
      tt = t;
      fx.maj(dt);
      if (passe(0.5)) joue([6, 7], 0.04, 0.35, 170);
      if (passe(1.75)) {
        Son.ploc();
        fx.pop(X, Y + 4, 7, 60, 4);
      }
      ESSAI.forEach((a, i) => {
        if (passe(a))
          joue(
            [
              [2, 5],
              [0, 2],
              [4, 6],
              [4, 7],
            ][i],
            0.06,
            0.45,
            90,
          );
        if (passe(a + 0.3)) fx.pop(X - 10, Y - 40, i > 2 ? 9 : 5, 70, 4);
      });
      if (passe(6.1)) joue([3, 5, 7, 3, 5, 7], 0.045, 0.3, 175);
      LANCE.forEach((a, i) => passe(a) && Son.note(6 - i, 0.06, 0.4));
      [0, 1].forEach((i) => {
        if (!passe(LANCE[i] + VOL)) return;
        Son.boule(0.45);
        fx.pop(BUT[i].x, BUT[i].y + RB, 6, 70, 4);
      });
      if (passe(TOMBE)) {
        Son.note(5, 0.08, 0.3);
        fx.pop(TETE.x, TETE.y, 6, 70, 4);
      }
      if (passe(PART)) {
        Son.laine();
        fx.pop(IX, IY + RB, 12, 110, 5);
        g.motY = "max(76px, 10%)"; /* au-dessus d'eux : ici, Zeni est au milieu de l'écran */
        this.mot = T("Filou est revenu à sa laine.");
      }
      if (passe(PART + 2.7)) Son.note(3, 0.045, 1.4);
      /* Zeni lève les yeux, s'amuse de le voir changer, sursaute à chaque pelote, en reçoit une sur la tête, puis s'inquiète */
      const peine = d(PART + 0.3, PART + 0.8) * (1 - d(12.3, 13)),
        frisson = Math.sin(t * 38) * 1.4 * d(PART + 0.8, PART + 1.1) * (1 - d(PART + 1.8, PART + 2.2)) * bouge,
        bosse = Math.exp(-Math.max(0, t - TOMBE) * 7) * (t > TOMBE ? 1 : 0),
        bond = saut(1.75, 2.1, 12) + saut(LANCE[0] + VOL, LANCE[0] + VOL + 0.26, 12) + saut(LANCE[1] + VOL, LANCE[1] + VOL + 0.26, 12);
      z.x = g.z.x + frisson;
      z.y = g.z.y - bond * bouge + bosse * 9 * q * bouge + Math.sin(t * 1.6) * 3 * bouge;
      z.r = (0.09 * d(1.6, 1.9) * (1 - d(LANCE[0], LANCE[0] + 0.3)) - 0.1 * d(PART, PART + 0.3) * (1 - d(11.6, 12.2))) * bouge;
      z.f =
        t < 1.1
          ? "n"
          : t < 2
            ? "oh"
            : t < 2.7
              ? "haut"
              : t < 5.9
                ? "ok"
                : t < LANCE[0] + VOL
                  ? "haut"
                  : t < TOMBE
                    ? "oh"
                    : t < PART + 0.15
                      ? "oups"
                      : t < PART + 0.7
                        ? "oh"
                        : t < 11.7
                          ? "inquiet"
                          : "fort";
      const e = d(12.1, 13.3);
      star.x = lerp(z.x + (58 - 24 * peine) * q, E.x, e);
      star.y = lerp(z.y - (70 - 26 * peine) * q + Math.sin(t * 2.2) * 3 * bouge, E.y, e);
      star.r = lerp(14 * q, E.r, e);
      star.vie = lerp(0.8, 1, e) - 0.35 * peine;
    },
    dessin(c, t) {
      const T0 = CALME ? 0 : t;
      let n = 0;
      while (n < 4 && t > ESSAI[n] + 0.16) n++;
      const lui = (c, x, y, o) =>
        filou(c, x, y, 0.98, { t: T0, regard: vise(x, y - 56, -1, t > PART + 2.4 ? { x: (z.x + star.x) / 2, y: (z.y + star.y) / 2 } : z), ...o });
      /* la maison qu'il vient de quitter s'envole derrière sa roche */
      ESSAI.forEach((a, i) => {
        const k = u(a + 0.12, a + 0.8);
        if (k <= 0 || k >= 1) return;
        derriere(c, R, V, (c) => {
          c.save();
          c.translate(X - 22 - k * 66, Y - 38 - Math.sin(k * PI) * 58 + k * k * 120);
          c.rotate(-0.2 - k * 3);
          c.scale(-0.96, 0.96);
          maison(c, MAISONS[i], {});
          c.restore();
        });
      });
      const j = u(1.15, 1.75),
        ec = Math.exp(-Math.max(0, t - 1.75) * 7) * (t > 1.75 ? 1 : 0) * bouge,
        de = t < 1.2 ? 0 : 1,
        k0 = d(0.45, 1.05),
        /* il s'en va sans bruit : il recule et disparaît derrière sa roche */
        pa = d(12.35, 13.05),
        ci = ESSAI.reduce((m, a) => (t > a && t < a + 0.7 ? t - a : m), -1),
        mai = ci < 0 ? 1 : ci < 0.16 ? 1 : lerp(0.45, 1, doux((ci - 0.16) / 0.3)),
        songe = d(PART + 2.4, PART + 3),
        y = Y + (1 - j) * 90 - Math.sin(j * PI) * 66 - (ci < 0 ? 0 : Math.sin(cl(ci / 0.5) * PI) * 26) + pa * 112,
        fier = ci >= 0.2 ? Math.sin((ci - 0.2) * 12) * 0.08 * bouge : 0;
      if (!de) return void (derriere(c, R, V, (c) => k0 > 0.01 && lui(c, X, Y + lerp(104, 34, k0), { dir: -1, f: "n" })), fx.dessin(c));
      const o = {
        dir: -1,
        f: songe > 0.4 ? "n" : ci >= 0 && ci < 0.3 ? "oh" : n === 2 && t < ESSAI[2] ? "oh" : t > ESSAI[3] || n === 0 ? "malin" : "n",
        coq: MAISONS[n],
        mai,
        roule: ci >= 0.16 ? (1 - doux((ci - 0.16) / 0.4)) * -1.2 : 0,
        bras: Math.max(d(2.65, 2.85) * (1 - d(3.1, 3.3)), d(6, 6.3)) * (1 - songe),
        salue: (t > 2.7 && t < 3.2) || (t > PART + 0.6 && t < PART + 1.8) ? bouge : 0,
        rot: -fier + 0.09 * d(LANCE[0], TOMBE) * (1 - songe * 0.4),
      };
      c.save();
      if (ec > 0.01) {
        c.translate(X, Y);
        c.scale(1 + ec * 0.16, 1 - ec * 0.2);
        c.translate(-X, -Y);
      }
      if (j < 0.45 || pa > 0) derriere(c, R, V, (c) => pa < 1 && lui(c, X, y, o));
      else lui(c, X, y, o);
      c.restore();
      const al1 = 1 - d(12.6, 13.2);
      if (al1 > 0.01) {
        c.save();
        c.globalAlpha *= al1;
        for (let i = 0; i < 3; i++) {
          const p = pelote(i);
          if (p) boule(c, p.x, p.y, RB * p.s, i, (p.x - X) / RB + (t < LANCE[i] ? T0 * 3 : 0));
        }
        c.restore();
      }
      fx.dessin(c);
    },
  };
};

/* une petite étoile de laine, comme un bonhomme de fil : k = ce qu'il en reste, de 1 (toute faite) à 0 (défaite) */
function etoileLaine(c, x, y, r, k, rot = 0) {
  const L = Array.from({ length: 11 }, (_, i) => {
    const a = rot - PI / 2 + (i * PI) / 5,
      q = i % 2 ? r * 0.52 : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
  });
  c.save();
  c.translate(x, y);
  c.lineJoin = "round";
  c.beginPath();
  L.forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p));
  c.closePath();
  c.globalAlpha *= cl(k * 1.6 - 0.6);
  c.fillStyle = "#ffd98a";
  c.fill();
  c.globalAlpha /= Math.max(0.001, cl(k * 1.6 - 0.6));
  c.globalAlpha = cl(c.globalAlpha);
  /* le fil fait le tour ; quand elle se défait, il repart par où il est venu */
  if (k > 0.02) {
    const n = 10 * k;
    c.beginPath();
    for (let i = 0; i <= n; i++) c[i ? "lineTo" : "moveTo"](...L[i]);
    const i = Math.min(9, Math.floor(n)),
      u = n - i;
    c.lineTo(lerp(L[i][0], L[i + 1][0], u), lerp(L[i][1], L[i + 1][1], u));
    fil(c, "#ffb648", r * 0.3, { plat: 1 });
  }
  c.restore();
}
/* Sa quatrième farce n'en est pas une. Sans se cacher, il regarde Zeni et l'étoile jouer ensemble. Il se fait une étoile de laine, il la
   fait danser autour de lui, et elle se défait. Alors il lance son fil, et la mer se referme sur eux : il voulait qu'ils restent */
SCENES.filou4 = (V, g) => {
  const H = V.H,
    { X, Y, R } = filouOu(V),
    q = cl(H / 780, 0.74, 1),
    bouge = CALME ? 0 : 1,
    z = { x: g.z.x, y: g.z.y, s: g.z.s, f: "ok", r: 0 },
    E = { x: g.star.x, y: g.star.y, r: g.star.r },
    star = { x: z.x + 58 * q, y: z.y - 70 * q, r: 14 * q, vie: 1 },
    PART = 10.1 /* la laine part */,
    coin = Math.hypot(V.R - X, H - Y) + 60,
    joue = (L, v, d, e) => L.forEach((k, i) => setTimeout(() => Son.note(k, v, d), i * e)),
    fx = FX();
  let tt = 0;
  const u = (a, b) => part(tt, a, b),
    d = (a, b) => doux(part(tt, a, b)),
    /* elle passe et repasse par-dessus sa tête, jamais derrière lui, puis elle se pose contre lui */
    ronde = (t) => {
      const w = 0.9 + t * 1.75 * bouge,
        k = d(6.9, 8);
      return {
        x: g.z.x + lerp(Math.sin(w) * 88, 47, k) * q,
        y: g.z.y - lerp(48 + 74 * Math.cos(w) ** 2, 66, k) * q,
      };
    },
    /* la sienne : au bout de son fil, elle tourne autour de lui */
    sienne = (t) => {
      const k = d(4.7, 5.2),
        a = -2.4 + Math.max(0, t - 4.9) * 2.5 * bouge,
        to = d(6.9, 7.7);
      return {
        x: lerp(X + 46, X + Math.cos(a) * 66, k),
        y: lerp(Y - 84, Y - 66 + Math.sin(a) * 40, k) + to * to * 70,
        k: d(3.6, 4.7) * (1 - d(6.5, 7.5)),
      };
    };
  return {
    d: 14.4,
    z,
    star,
    mot: "",
    cercle() {
      if (tt < PART) return 0;
      if (tt >= PART + 2.7) return 1;
      return { x: X + 40, y: Y - 60, r: lerp(16, coin, u(PART, PART + 2.6) ** 1.35) };
    },
    maj(dt, t, passe) {
      tt = t;
      fx.maj(dt);
      [0.3, 1.1, 1.9, 2.7].forEach(
        (a, i) =>
          passe(a) &&
          joue(
            [
              [4, 6],
              [5, 7],
              [4, 6],
              [7, 5],
            ][i],
            0.045,
            0.5,
            150,
          ),
      );
      if (passe(3.6)) joue([1, 2, 3, 4, 5], 0.05, 0.35, 190);
      if (passe(4.75)) {
        joue([5, 7], 0.07, 0.6, 110);
        fx.pop(X + 46, Y - 84, 7, 60, 4);
      }
      if (passe(5.5)) joue([4, 6, 4, 6], 0.045, 0.4, 210);
      if (passe(6.6)) joue([5, 4, 3, 2], 0.055, 0.5, 220);
      if (passe(7.7)) Son.note(1, 0.06, 1.6);
      if (passe(PART)) {
        Son.laine();
        fx.pop(X + 40, Y - 60, 8, 70, 4);
        g.motY = "44%";
        this.mot = T("Filou voulait juste qu’ils restent.");
      }
      if (passe(12.9)) Son.note(2, 0.045, 1.6);
      /* Zeni joue. Il ne le remarque qu'au moment où la mer change : il lève les yeux, surpris, puis il le regarde partir */
      const saute = (1 - d(6.6, 7.2)) * Math.abs(Math.sin(t * 3.1)) * 12,
        e = d(13.1, 14.3),
        r = ronde(t);
      z.x = g.z.x + Math.sin(t * 1.55) * 7 * (1 - d(6.6, 7.4)) * bouge;
      z.y = g.z.y - saute * bouge + Math.sin(t * 1.6) * 3 * bouge;
      z.r = Math.sin(t * 1.75) * 0.08 * (1 - d(6.6, 7.4)) * bouge;
      z.f = t < 7.2 ? "ok" : t < PART + 0.35 ? "n" : t < PART + 1.1 ? "oh" : t < 12 ? "haut" : t < 13.6 ? "inquiet" : "fort";
      star.x = lerp(r.x, E.x, e);
      star.y = lerp(r.y, E.y, e);
      star.r = lerp(14 * q, E.r, e);
      star.vie = 1 - 0.35 * d(PART + 0.4, PART + 1) * (1 - e);
    },
    dessin(c, t) {
      const T0 = CALME ? 0 : t,
        s = sienne(t),
        joie = d(4.9, 5.3) * (1 - d(6.5, 6.8)),
        pa = d(13, 13.8),
        jet = d(9.5, PART) * (1 - d(PART + 2.2, PART + 2.8)),
        vers1 =
          t > 4.7 && t < 7.6
            ? s
            : t < 3.6 || (t > 8 && t < 9.4)
              ? { x: (z.x + star.x) / 2, y: (z.y + star.y) / 2 }
              : t < 4.7
                ? { x: X + 46, y: Y - 84 }
                : z,
        dir = t < 4.9 ? -1 : -1,
        pince = { x: X + 45 * 0.98, y: Y - lerp(24, 80, Math.max(d(3.3, 3.7) * (1 - d(7.4, 8)), jet)) };
      if (s.k > 0.01) {
        /* le fil qui la tient */
        long(
          c,
          (o) => {
            c.moveTo(pince.x, pince.y + o);
            c.quadraticCurveTo((pince.x + s.x) / 2, Math.max(pince.y, s.y) + 16 + o, s.x, s.y + o);
          },
          "#ffb648",
          4.6,
        );
        halo(c, s.x, s.y, 34, "#ffd98a", 0.5 * s.k * joie);
        etoileLaine(c, s.x, s.y, 20, s.k, Math.sin(T0 * 3) * 0.2 * joie);
      }
      /* ce qui en reste tombe de sa pince : un bout de fil */
      const reste = d(6.6, 7.6);
      if (reste > 0.02 && t < PART + 0.4) {
        const m = { x: X + 46, y: Y - lerp(80, 24, d(7.4, 8)) };
        long(
          c,
          (o) => {
            c.moveTo(m.x, m.y + o);
            c.quadraticCurveTo(m.x + 9 + Math.sin(T0 * 1.4) * 3, m.y + 20 * reste + o, m.x + 2 + Math.sin(T0 * 1.4) * 5, m.y + 46 * reste + o);
          },
          "#ffb648",
          4.6,
        );
      }
      /* il lance son fil au-dessus de l'eau */
      if (jet > 0.02 && t > 9.5) {
        const v = u(9.5, PART + 0.9),
          ex = lerp(pince.x, X + 250, v),
          ey = lerp(pince.y, Y + 120, v * v) - Math.sin(v * PI) * 60;
        c.save();
        c.globalAlpha *= 1 - u(PART + 0.6, PART + 1.3);
        long(
          c,
          (o) => {
            c.moveTo(pince.x, pince.y + o);
            c.bezierCurveTo(lerp(pince.x, ex, 0.4), pince.y - 50 * (1 - v) + o, lerp(pince.x, ex, 0.8), ey - 30 + o, ex, ey + o);
          },
          LAINES[0],
          7,
        );
        c.restore();
      }
      const peins = (c) =>
        filou(c, X, Y - Math.abs(Math.sin(t * 4.4)) * 9 * joie * bouge + pa * 112, 0.98, {
          t: T0,
          dir,
          coq: "bobine",
          f: t < 1.1 ? "n" : joie > 0.4 ? "rit" : t > 6.6 && t < 7.5 ? "oh" : t > 7.5 && t < 9.4 ? "triste" : t > PART + 0.9 ? "triste" : "n",
          regard: vise(X, Y - 56, dir, vers1),
          bras: Math.max(d(3.3, 3.7) * (1 - d(7.4, 8)), jet),
          /* il se penche pour mieux les voir, il se balance comme eux */
          rot: (0.08 * d(1.2, 1.8) * (1 - d(3.2, 3.6)) + Math.sin(t * 3.1) * 0.05 * d(1.8, 2.3) * (1 - d(3.1, 3.5)) + 0.05 * d(7.8, 8.6)) * bouge,
        });
      if (pa > 0) derriere(c, R, V, (c) => pa < 1 && peins(c));
      else peins(c);
      fx.dessin(c);
    },
  };
};
