/* Aventure, le gardien du chapitre 6 : l'Envie. Il a pris les lueurs des autres et ne voit plus la sienne. On les leur rend, on le
   dégonfle quand il les veut toutes, on retrouve sa couleur, puis on laisse grandir sa lueur, juste à sa taille. */
const TEINTES_ENVIE = ["#ff86b6", "#b79bff", "#8fb4ff", "#6fe6d8", "#8cf0a0", "#ffe36b", "#ffa94f", "#ff7a5a"],
  SA_TEINTE = 6 / 7,
  teinteEnvie = (h) => {
    const u = cl(h) * 7,
      i = Math.min(6, Math.floor(u));
    return mix(TEINTES_ENVIE[i], TEINTES_ENVIE[i + 1], Math.round((u - i) * 16) / 16);
  },
  /* où pend sa petite lampe */
  lampeEnvie = (X, Y, R, t) => ({ x: X + R * 0.7, y: Y - R * 1.42 + Math.sin(t * 1.8) * R * 0.045 });
/* son corps tout rond : la peau, le ventre clair, les écailles */
function corpsEnvie(c, R, q, col) {
  c.beginPath();
  c.moveTo(0, -R * 0.98);
  c.bezierCurveTo(R * 0.78, -R, R * 1.12, -R * 0.36, R * 1.06, R * 0.16);
  c.bezierCurveTo(R, R * 0.78, R * 0.5, R, 0, R);
  c.bezierCurveTo(-R * 0.5, R, -R, R * 0.78, -R * 1.06, R * 0.16);
  c.bezierCurveTo(-R * 1.12, -R * 0.36, -R * 0.78, -R, 0, -R * 0.98);
  c.closePath();
  chair(c, col, [-R * 1.08, -R, 2.16 * R, 2 * R], {
    ly: 0.34,
    g: 0.55,
    p: { o: 4, b: [-R, -R, 2 * R, 2 * R], p: 8 },
    f(c) {
      if (ST === "laine") {
        ell(c, 0, R * 0.56, R * 0.6, R * 0.36);
        c.fillStyle = al(clair(teinter(col), 0.4), 0.4);
        return c.fill();
      }
      /* le ventre clair, sans bord, puis des écailles qui s'effacent vers le visage */
      halo(c, 0, R * 0.66, R * 0.95, clair(teinter(col), 0.6), 0.6);
      c.lineWidth = 1.2 * q;
      c.strokeStyle = "rgba(255,255,255,.2)";
      c.beginPath();
      for (let j = 0; j < 9; j++)
        for (let i = -6; i <= 6; i++) {
          const x = (i + (j % 2) / 2) * 0.19,
            y = -0.82 + j * 0.19;
          if (Math.hypot(x * 1.05, y + 0.08) < 0.68) continue;
          c.moveTo((x - 0.085) * R, y * R);
          c.quadraticCurveTo(x * R, (y + 0.13) * R, (x + 0.085) * R, y * R);
        }
      c.stroke();
    },
  });
}
/* o.k = son calme, o.lum = sa lampe et son cœur (0 éteints, 1 allumés), o.lr et o.hr = leurs tailles, o.gf = gonflé, o.h = sa couleur,
   o.pl = la lueur vient d'atteindre sa bonne taille */
function gardienEnvie(c, X, Y, R, o, t) {
  [X, Y, R, o] = raccord(0, [X, Y, R, o]);
  const q = R / 66,
    k = o.k,
    n = 1 - k,
    lum = o.lum,
    pl = o.pl || 0,
    gf = o.gf || 1,
    col = mix("#4f8f86", "#4fd0c0", Math.round(k * 24) / 24),
    dos = mix(col, "#1c5a70", 0.22),
    lp = lampeEnvie(X, Y, R, t),
    cc = "#ffa94f";
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.translate(X, Y + R * 0.3);
  c.scale(gf, gf);
  c.translate(-X, -Y - R * 0.3);
  halo(c, X, Y, R * (2.1 + 0.5 * pl), k > 0.5 ? "#ffe0b0" : "#4fae9a", 0.4 + 0.35 * k + 0.2 * pl);
  const soie = ST !== "laine" && !SOLIDE;
  if (soie) {
    /* ses nageoires en voile, et sa crête */
    const vif = teinter(col),
      bt = clair(vif, 0.5);
    for (const s of [-1, 1]) {
      const a = 0.24 * n + Math.sin(t * 2.4 + s) * 0.12;
      c.save();
      c.translate(X, Y);
      c.scale(s, 1);
      nageoire(c, [R * 0.82, -R * 0.12], [R * 0.84, R * 0.46], -0.62 + a, 0.95 + a, (u) => R * (0.72 - 0.2 * Math.abs(u - 0.35)), vif, bt, t * 2.8 + s, {
        lw: 1.5 * q,
        n: 8,
      });
      c.restore();
    }
    nageoire(c, [X - R * 0.78, Y - R * 0.5], [X - R * 0.02, Y - R * 0.92], -2.35, -1.75, (u) => R * (0.3 + 0.24 * Math.sin(u * 2.6)), vif, bt, t * 2, {
      lw: 1.4 * q,
      n: 7,
    });
  } else {
    /* ses nageoires et sa crête */
    for (const s of [-1, 1]) {
      c.save();
      c.translate(X + s * R * 0.86, Y + R * 0.2);
      c.rotate(s * (0.5 + Math.sin(t * 2.4 + s) * 0.14 + 0.4 * n));
      c.beginPath();
      c.moveTo(0, -R * 0.24);
      c.quadraticCurveTo(s * R * 0.72, -R * 0.5, s * R * 0.7, R * 0.02);
      c.quadraticCurveTo(s * R * 0.62, R * 0.42, 0, R * 0.26);
      c.closePath();
      P(c, dos, -R * 0.5, R * 0.4);
      c.lineWidth = 2.2 * q;
      c.strokeStyle = al(fonce(col, 0.4), 0.4);
      c.beginPath();
      for (const y of [-0.12, 0.08]) {
        c.moveTo(s * R * 0.2, y * R);
        c.quadraticCurveTo(s * R * 0.4, (y - 0.06) * R, s * R * 0.56, (y - 0.02) * R);
      }
      c.stroke();
      c.restore();
    }
    c.beginPath();
    c.moveTo(X - R * 0.2, Y - R * 0.9);
    c.quadraticCurveTo(X - R * 0.55, Y - R * 1.36, X - R * 0.72, Y - R * 0.98);
    c.quadraticCurveTo(X - R * 0.7, Y - R * 0.7, X - R * 0.5, Y - R * 0.6);
    c.closePath();
    P(c, dos, Y - R * 1.3, Y - R * 0.6);
  }
  /* son corps tout rond, et son ventre clair */
  c.save();
  c.translate(X, Y);
  c.save();
  c.scale(R / 66, R / 66);
  peau(c, "envie", col, [-72, -66, 144, 132], (c) => corpsEnvie(c, 66, 1, col));
  c.restore();
  if (!soie) {
    /* quelques écailles */
    c.lineWidth = 2 * q;
    c.strokeStyle = al(fonce(col, 0.45), 0.28);
    c.beginPath();
    for (const [x, y] of [
      [-0.78, 0.3],
      [-0.66, 0.5],
      [0.78, 0.3],
      [0.66, 0.5],
      [0.72, -0.42],
      [-0.74, -0.36],
    ]) {
      c.moveTo((x - 0.07) * R, y * R);
      c.quadraticCurveTo(x * R, (y + 0.1) * R, (x + 0.07) * R, y * R);
    }
    c.stroke();
  }
  visage(c, R, {
    e: 0.36,
    y: -0.2,
    r: 0.21,
    px: o.px || 0,
    py: o.py || 0,
    o: lerp(0.62, 1, cl(k * 1.6)),
    s: 0.8 * n,
    b: lerp(-0.7, 1, k),
    rire: Math.max(o.ri || 0, pl),
    j: k,
    my: 0.2,
    w: 0.2,
  });
  c.restore();
  /* sa lueur, dans son ventre, puis sa lampe au bout de sa tige */
  const hr = o.hr + (o.vit ? Math.sin(t * 2.6) * q * (0.6 + lum) : 0),
    hy = Y + R * 0.62;
  halo(c, X, hy, hr * 4.4, cc, 0.3 + 0.55 * lum);
  lueur(c, X, hy, hr * 1.12, mix("#c98450", "#ffb65a", 0.2 + 0.8 * lum), 0.2 + 0.8 * lum);
  c.beginPath();
  c.moveTo(X + R * 0.08, Y - R * 0.94);
  c.bezierCurveTo(X + R * 0.02, Y - R * 1.75, lp.x - 12 * q, lp.y - 34 * q, lp.x, lp.y - 9 * q);
  const tg = c.createLinearGradient(X, Y - R * 0.94, lp.x, lp.y - 20 * q);
  tg.addColorStop(0, teinter(col));
  tg.addColorStop(1, clair(teinter(col), 0.35));
  for (const [w, e] of soie
    ? [
        [6.4, tg],
        [1.6, "rgba(255,255,255,.28)"],
      ]
    : [
        [7.4, mix(teinter(dos), NUIT, 0.45)],
        [5, teinter(mix(col, "#1c5a70", 0.1))],
      ]) {
    c.lineWidth = w * q;
    c.strokeStyle = e;
    c.stroke();
  }
  rond(c, lp.x, lp.y - 7 * q, 4.6 * q);
  c.fillStyle = teinter(mix(col, "#1c5a70", 0.3));
  c.fill();
  lueur(c, lp.x, lp.y, o.lr * 1.1, mix("#5d7880", o.h === undefined ? cc : teinteEnvie(o.h), lum), lum);
  c.restore();
}

JEUX.envie = (V, o = {}) =>
  Garde(V, o, (A) => {
    const { H, q, g, fx } = A,
      X = 200,
      Y = H * 0.41,
      R = 66 * q,
      /* ses quatre voisins : gris sans leur lueur, vifs dès qu'on la leur rend */
      F1 = [
        [70, 0.215, "#ff86b6", 0],
        [330, 0.23, "#ffe36b", PI],
        [66, 0.62, "#8fb4ff", 0],
        [334, 0.605, "#8cf0a0", PI],
      ].map(([x, y, col, r], i) => ({ x, y: y * H, col, r, i, on: 0, l: 0, dx: 0 })),
      LU = F1.map((f, i) => ({ f, i, x: X, y: Y, p: 0, ok: 0, rs: null })),
      RA = [14 * q, 20 * q] /* la bonne taille de son cœur, puis de sa lampe */,
      TN = Tenue(T("Laisse l’anneau se remplir, puis lâche."), 1.6),
      TV = Tenue(T("Ne lâche pas : il se dégonfle."), 2);
    let bx = X,
      by = Y,
      pris = null,
      vol = 0,
      lum = 0,
      lrs = 12 * q,
      hrs = 6.5 * q,
      gf = 1,
      st = 0,
      sp = 0,
      h = 0.28,
      dx0 = null,
      tient = 0,
      env = 0,
      gli = 0,
      ra = 0,
      k3 = 0,
      eclat = 0,
      rc = 7 * q,
      rl = 7 * q,
      plt = 0,
      plein = 0,
      px = 0,
      py = 0;
    A.zy = H * 0.84;
    Object.assign(g.star, { x: 200, y: H * 0.11 });
    /* les lueurs volées pendent à son ventre ; avalées, elles tournent dedans */
    const garde = (e, t) => {
        const a = PI * (0.16 + e.i * 0.227);
        return { x: bx + Math.cos(a) * R * 1.02, y: by + Math.sin(a) * R * 0.92 + Math.sin(t * 2 + e.i) * 2 };
      },
      ventre = (e, t) => {
        const a = t * 1.7 + (e.i * TAU) / 4;
        return { x: bx + Math.cos(a) * R * 0.5 * gf, y: by + R * 0.2 * gf + Math.sin(a) * R * 0.36 * gf };
      },
      chez = (f) => ({ x: f.x + f.dx, y: f.y - 31 * q }),
      rendre = (e) => {
        e.ok = 1;
        e.p = 0;
        pris = null;
        e.f.on = 1;
        Son.note(1 + LU.filter((x) => x.ok).length, 0.11);
        fx.pop(e.f.x, e.f.y, 10, 90, 5);
        reagit(g, "ok", 0.9);
      },
      cible = () => (k3 ? lampeEnvie(bx, by, R, A.t) : { x: bx, y: by + R * 0.62 });
    return {
      forts: [0.6, 1, 0.42, 0.2],
      ton: ["#4b9a3c", "#0c3c2e"],
      dit: T("Il ne voyait que les lueurs des autres."),
      lecon: T("Sa lueur est petite, tiède, et bien à lui."),
      ou: { X, Y, R },
      /* pour sa courte scène d'avant : p dit où il en est, le reste est son dessin habituel */
      scene(c, t, p) {
        const a = [g.calme, lum, lrs, hrs, gf, h, px, py],
          f0 = F1.map((f) => [f.dx, f.l]),
          l0 = LU.map((e) => [e.x, e.y]);
        this.prend(p, t);
        g.calme = p.k;
        visage.m = p.m;
        try {
          this.corps(c, t);
        } finally {
          visage.m = null;
          [g.calme, lum, lrs, hrs, gf, h, px, py] = a;
          F1.forEach((f, i) => ([f.dx, f.l] = f0[i]));
          LU.forEach((e, i) => {
            [e.x, e.y] = l0[i];
            e.rs = null;
          });
        }
      },
      prend(p, t) {
        [lum, lrs, hrs, gf, h] = [p.lum, p.lr * q, 6.5 * q, p.gf, SA_TEINTE];
        F1.forEach((f, i) => {
          const u = p.f[i],
            e = LU[i],
            v = doux(u.v);
          f.dx = (f.x < 200 ? -1 : 1) * (1 - u.a) * 150;
          f.l = 1 - u.v;
          const b = garde(e, t),
            a = chez(f);
          e.x = lerp(a.x, b.x, v);
          e.y = lerp(a.y, b.y, v) - Math.sin(v * PI) * 26 * q;
          e.rs = lerp(10, 17, v) * Math.min(1, u.a * 3);
        });
      },
      P: [
        /* prendre une lueur, et la rendre à celui qui a sa couleur */
        {
          bas(d) {
            let m = 86,
              b = null;
            for (const e of LU) {
              const l = Math.hypot(e.x - d.x, e.y - d.y);
              if (!e.ok && l < m) {
                m = l;
                b = e;
              }
            }
            if (b) {
              pris = b;
              b.p = 1;
              Son.note(b.i, 0.07, 0.6);
            } else fx.pop(d.x, d.y, 3, 40, 3);
          },
          bouge(d) {
            if (!pris) this.bas(d);
          },
          haut() {
            if (!pris) return;
            const a = chez(pris.f);
            if (Math.hypot(pris.x - a.x, pris.y - a.y) < 84) rendre(pris);
            else {
              pris.p = 0;
              pris = null;
            }
          },
          maj(dt) {
            A.zf = pris ? "n" : "oups";
            if (pris && A.dg) {
              const a = chez(pris.f);
              pris.x = vers(pris.x, A.dg.x, 16, dt);
              pris.y = vers(pris.y, A.dg.y - 52, 16, dt);
              if (Math.hypot(pris.x - a.x, pris.y - a.y) < 38) rendre(pris);
            }
            const L = LU.filter((e) => e.ok);
            /* il en reprend une, deux fois */
            if (vol < 2 && L.length === 2 + vol && !pris) {
              const e = L[vol];
              vol++;
              A.sursaute(1);
              e.ok = 0;
              e.f.on = 0;
              Son.note(1, 0.09, 0.8);
              return (L.length - 1) / 4;
            }
            return L.length / 4;
          },
          indice(k) {
            const e = pris || LU.find((x) => !x.ok);
            if (!e) return null;
            const a = chez(e.f);
            return GLI(k, e.x, e.y + (pris ? 52 : 4), a.x, a.y + 52);
          },
        },
        /* le plus fort : il avale tout et se gonfle. On appuie, et les lueurs s'échappent une à une */
        {
          debut() {
            for (const e of LU) {
              e.ok = 0;
              e.f.on = 0;
              e.p = 0;
            }
            pris = null;
            TV.montre();
            g.mot = T("Il les voulait toutes.");
          },
          demo: () => TV.actif && A.tp > 1.3,
          tenue: TV,
          bas: (d) => TV.bas(d),
          bouge: (d) => TV.bouge(d),
          haut() {
            TV.haut(TV.duree < 0.3);
            if (TV.mot()) g.mot = TV.mot();
            Son.tenu("i", 0, 0);
          },
          lent: 1.6,
          maj(dt) {
            TV.maj(dt);
            const on = A.dg && TV.duree > 0 && A.tp > 0.9;
            sp = on ? sp + dt / 1.3 : Math.max(0, sp - dt * 0.2);
            Son.tenu("i", on ? 300 - (st + sp) * 38 : 0, on ? 0.035 : 0);
            if (sp >= 1) {
              sp = 0;
              const e = LU[st++];
              e.ok = 1;
              e.f.on = 1;
              Son.note(1 + st * 2, 0.12, 1.4);
              Son.ploc();
              fx.pop(e.x, e.y, 12, 130, 5);
              reagit(g, "ok", 0.8);
              if (st === 2) A.sursaute(0.8);
            }
            A.zf = on ? "souffle" : "oups";
            return (st + 0.9 * sp) / 4;
          },
          fini() {
            TV.haut(false);
            Son.tenu("i", 0, 0);
          },
          pause: 1.8,
          avant(c) {
            if (A.dg) TV.cercle(c, sp);
            else TV.main(c, bx + R * 0.5, by + R * 1.1);
          },
          indice: (k) => ({ x: bx + R * 0.5, y: by + R * 1.1, p: k > 0.1 && k < 0.95 ? 1 : 0 }),
        },
        /* chercher sa couleur à lui, celle de la petite lueur dans son ventre. Il envie encore une fois celle du voisin */
        {
          bas(d) {
            dx0 = d.x;
          },
          bouge(d) {
            if (dx0 === null || gli > 0) {
              dx0 = d.x;
              return;
            }
            h = cl(h + ((d.x - dx0) / 300) * (Math.abs(h - SA_TEINTE) < 0.13 ? 0.28 : 1));
            dx0 = d.x;
          },
          haut() {
            dx0 = null;
          },
          maj(dt) {
            const e = Math.abs(h - SA_TEINTE);
            if (e < 0.13) h = vers(h, SA_TEINTE, 8, dt);
            tient = e < 0.035 ? tient + dt : 0;
            A.zf = e < 0.1 ? "oh" : "n";
            if (gli > 0) {
              gli -= dt;
              h = vers(h, 0.07, 3.4, dt);
              tient = 0;
              A.zf = "oups";
              return 0.3;
            }
            if (tient > 0.45 && !env) {
              env = 1;
              gli = 1.5;
              A.sursaute(0.9);
              return 0.3;
            }
            return tient > 0.45 ? 1 : (env ? 0.4 : 0) + (env ? 0.55 : 0.4) * (1 - cl(e / 0.6));
          },
          fini() {
            h = SA_TEINTE;
          },
          dessin(c) {
            const y = H * 0.685,
              x0 = 62,
              x1 = 338,
              m = c.createLinearGradient(x0, 0, x1, 0),
              x = (1 - h) * (1 - h) * x0 + 2 * h * (1 - h) * 200 + h * h * x1,
              yy = y + 2 * h * (1 - h) * 34;
            TEINTES_ENVIE.forEach((e, i) => m.addColorStop(i / 7, e));
            c.lineCap = "round";
            c.beginPath();
            c.moveTo(x0, y);
            c.quadraticCurveTo(200, y + 34, x1, y);
            c.lineWidth = 17;
            c.strokeStyle = "rgba(6,20,50,.4)";
            c.stroke();
            c.lineWidth = 10;
            c.strokeStyle = m;
            c.stroke();
            halo(c, x, yy, 44, teinteEnvie(h), 0.8);
            rond(c, x, yy, 18);
            c.fillStyle = "#fffdf4";
            c.fill();
            rond(c, x, yy, 12.5);
            c.fillStyle = teinteEnvie(h);
            c.fill();
          },
          indice(k) {
            const s = Math.sign(SA_TEINTE - h) || 1,
              y = H * 0.76;
            if (A.dg) return { x: A.dg.x + s * Math.min(4, Math.abs(SA_TEINTE - h) * 300), y, p: k < 0.94 ? 1 : 0 };
            return GLI(k, 150, y, 270, y);
          },
        },
        /* laisser grandir son cœur, puis sa lampe : on lâche quand elle remplit son cercle */
        {
          debut() {
            rc = rl = 7 * q;
            TN.montre();
          },
          demo: () => TN.actif,
          tenue: TN,
          lent: 1.25,
          bas(d) {
            if (eclat || k3 > 1) return;
            ra = 1;
            plt = 0;
            TN.bas(d);
          },
          bouge: (d) => TN.bouge(d),
          haut() {
            const b = RA[Math.min(1, k3)],
              r = k3 ? rl : rc,
              bon = ra && r >= b * 0.86;
            TN.haut(!!ra && r < b * 0.6);
            if (TN.mot()) g.mot = TN.mot();
            if (!ra) return;
            ra = 0;
            if (!bon) return;
            const p = cible();
            fx.pop(p.x, p.y, 14, 120, 5);
            Son.note(4 + k3 * 2, 0.12, 1.3);
            reagit(g, "ok", 0.9);
            if (k3) rl = b;
            else rc = b;
            k3++;
          },
          /* pleine, la lueur attend longtemps à sa bonne taille ; elle ne devient trop grande que si on insiste */
          maj(dt) {
            TN.maj(dt);
            eclat = Math.max(0, eclat - dt);
            if (k3 > 1) return 1;
            const b = RA[k3];
            let r = k3 ? rl : rc;
            if (ra) {
              if (r < b) {
                r = Math.min(b, r + (b / 1.9) * dt);
                if (r >= b) {
                  const p = cible();
                  Son.note(5, 0.11, 0.9);
                  fx.pop(p.x, p.y, 8, 90, 4);
                }
              } else {
                plt += dt;
                if (plt > 3) r += b * 0.3 * dt;
              }
              Son.tenu("i", r < b || plt > 3 ? 170 + (r / b) * 130 : 0, 0.035);
              if (r > b * 1.45) {
                const p = cible();
                ra = 0;
                TN.haut(false);
                fx.pop(p.x, p.y, 14, 130, 4);
                Son.ploc();
                r = 7 * q;
                eclat = 0.5;
                g.mot = T("Trop grande, elle n’était plus à lui.");
              }
            } else {
              Son.tenu("i", 0, 0);
              r = Math.max(7 * q, r - dt * 3);
            }
            if (k3) rl = r;
            else rc = r;
            A.zf = !ra ? "n" : r >= b ? (plt > 3 ? "oups" : "ok") : "souffle";
            return (k3 + 0.8 * cl(r / b)) / 2;
          },
          fini() {
            Son.tenu("i", 0, 0);
            TN.haut(false);
          },
          avant(c) {
            if (k3 > 1) return;
            const p = cible(),
              b = RA[k3],
              r = k3 ? rl : rc,
              ok = r >= b * 0.98;
            if (!ok) c.setLineDash([5, 6]);
            c.lineWidth = ok ? 4 : 2.8;
            c.strokeStyle = ok ? "#ffe9a0" : "rgba(255,255,255,.9)";
            rond(c, p.x, p.y, b + 3);
            c.stroke();
            c.setLineDash([]);
            if (ra) TN.cercle(c, r / b, plt > 3);
            else TN.main(c, bx + R * 0.98, by + R * 0.7);
          },
          indice: (k) => ({ x: bx + R * 0.98, y: by + R * 0.7, p: k > 0.12 && k < 0.8 ? 1 : 0 }),
        },
      ],
      maj(dt, t) {
        gf = vers(gf, A.ph === 1 && !A.rep ? 1.12 + 0.5 * (1 - (st + sp) / 4) + 0.03 * Math.sin(t * 7) : 1, 3.2, dt);
        plein = vers(plein, A.ph === 3 && (g.gagne || k3 > 1 || (ra && (k3 ? rl : rc) >= RA[Math.min(1, k3)] * 0.99 && plt < 3.1)) ? 1 : 0, 7, dt);
        bx = X + Math.sin(t * 0.8) * 4;
        by = Y + Math.sin(t * 1.3) * 5;
        const fin = A.ph === 3 || g.gagne;
        lum = vers(lum, A.ph > 1 ? 1 : A.ph ? 0.5 : 0, 3, dt);
        lrs = vers(lrs, fin ? (k3 ? rl : 7 * q) : 12 * q, 14, dt);
        hrs = vers(hrs, fin ? rc : 6.5 * q, 14, dt);
        /* son regard file vers la lueur qu'on tient, puis vers la sienne */
        const r0 =
          A.ph === 0
            ? pris
              ? [(pris.x - bx) / 150, (pris.y - by) / 150]
              : [Math.sin(t * 0.9), 0.3 + 0.4 * Math.sin(t * 0.6)]
            : A.ph === 1
              ? [Math.sin(t * 2.4), 0.9]
              : A.ph === 2 || k3
                ? [0.5, -0.8]
                : [0, 0.8];
        px = vers(px, cl(r0[0], -1, 1), 9, dt);
        py = vers(py, cl(r0[1], -1, 1), 9, dt);
        for (const f of F1) {
          f.l = vers(f.l, f.on, 3, dt);
          f.dx = vers(f.dx, 0, 4, dt);
        }
        for (const e of LU) {
          const a = e.ok ? chez(e.f) : A.ph === 1 ? ventre(e, t) : garde(e, t);
          if (e.rs !== null) {
            e.rs = vers(e.rs, 17, 6, dt);
            if (Math.abs(e.rs - 17) < 0.3) e.rs = null;
          }
          if (e.p) continue;
          e.x = vers(e.x, a.x, 6, dt);
          e.y = vers(e.y, a.y, 6, dt);
        }
      },
      /* sa façon de monter : il aspire toutes les lumières autour de lui */
      monte(c, t, v) {
        c.lineCap = "round";
        c.lineWidth = 2.6;
        for (let i = 0; i < 24 * v; i++) {
          const k = (t * (0.35 + rnd(i) * 0.3) + rnd(i + 3)) % 1,
            a = rnd(i + 6) * TAU + k * 0.9,
            r = lerp(270, 66, k) * q,
            r2 = r + 26 * q * (0.4 + k);
          c.strokeStyle = al(TEINTES_ENVIE[i % 8], 0.75 * Math.sin(k * PI) * cl(24 * v - i));
          c.beginPath();
          c.moveTo(bx + Math.cos(a) * r, by + Math.sin(a) * r);
          c.lineTo(bx + Math.cos(a - 0.07) * r2, by + Math.sin(a - 0.07) * r2);
          c.stroke();
        }
      },
      cam(m, t, v) {
        m.y = by;
        m.z += (0.02 + 0.018 * Math.sin(t * 2.4)) * v;
      },
      corps(c, t) {
        F1.forEach((f, i) => {
          const [x, y, m] = raccord("f" + i, [f.x + f.dx, f.y, f.l]),
            d = Math.sin(t * (1 + m * 0.8) + i * 2) * (2 + 4 * m),
            u = Math.round(m * 12) / 12,
            s = f.r ? -1 : 1;
          if (m > 0.02) halo(c, x, y - 31 * q, 92 * q, f.col, 0.75 * m);
          /* celui qui attend la lueur qu'on tient */
          if (!f.on && pris && pris.f === f) {
            c.setLineDash([6, 7]);
            c.lineWidth = 3.4;
            c.strokeStyle = f.col;
            rond(c, x, y + d - 6, 44 * q + (CALME ? 0 : Math.sin(t * 5) * 3));
            c.stroke();
            c.setLineDash([]);
          }
          c.lineCap = "round";
          c.lineWidth = 3;
          c.strokeStyle = mix("#7d8aa0", f.col, u);
          c.beginPath();
          c.moveTo(x + s * 8 * q, y + d - 8 * q);
          c.quadraticCurveTo(x + s * 14 * q, y + d - 30 * q, x, y - 30 * q);
          c.stroke();
          poisson(c, x, y + d, 2.5 * q, mix("#77869c", f.col, Math.round(u * 6) / 6), f.r, t + i, espece(f.col));
        });
        gardienEnvie(
          c,
          bx,
          by,
          R,
          {
            k: Math.max(g.calme, plein * 0.9),
            lum,
            lr: lrs,
            hr: hrs,
            gf,
            h: A.ph === 1 && !A.rep ? (Math.sin(t * 2.2) + 1) / 2 : A.ph < 3 ? h : SA_TEINTE,
            pl: plein,
            ri: A.ri,
            vit: A.ph < 3 ? 1 : 0,
            px,
            py,
          },
          t,
        );
        for (const e of LU) {
          const [x, y, r] = raccord("l" + e.i, [e.x, e.y, (e.rs ?? (e.ok ? 10 : 17)) * q + (e.p ? 4 : 0)]);
          if (r > 0.5) lueur(c, x, y, r * 1.12, e.f.col, 1);
        }
      },
    };
  });

/* L'Envie : sa petite lampe s'allume, il est content. D'autres passent, plus vifs. La sienne lui paraît toute petite, elle s'éteint,
   et il prend les leurs */
SCENES.envie = (V, g) => {
  const D = g.A.D,
    B = regardent(g, 0.3),
    { z, star } = B,
    EN = [1.35, 1.85, 2.25, 2.6] /* quand chacun arrive */,
    VO = [4.15, 4.4, 4.62, 4.8] /* quand il prend sa lueur */,
    f = [0, 1, 2, 3].map(() => ({ a: 0, v: 0 })),
    RG = [
      [-1, -0.9],
      [1, -0.9],
      [-1, 0.9],
      [1, 0.9],
    ];
  let k = 0.8,
    lum = 0,
    lr = 9,
    gf = 1,
    px = 0.5,
    py = -0.8,
    b = 0.6,
    s = 0,
    t1 = 0;
  const etat = () => ({ k, lum, lr, gf, f, m: t1 < 6.2 ? { px, py, b, s, o: lerp(0.66, 1, k), j: k } : null });
  return {
    d: 6.7,
    z,
    star,
    maj(dt, t, passe) {
      t1 = t;
      if (passe(0.45)) Son.note(4, 0.08, 1.3);
      EN.forEach((a, i) => passe(a) && Son.note([6, 7, 8, 9][i], 0.06, 0.8));
      if (passe(3.7)) Son.note(1, 0.07, 1.4);
      VO.forEach((a, i) => {
        if (passe(a + 0.6)) Son.note(3 - i, 0.07, 0.5);
        f[i].v = part(t, a, a + 0.75);
        f[i].a = doux(part(t, EN[i], EN[i] + 0.7));
      });
      lum = vers(lum, t < 0.45 ? 0 : t < 1.6 ? 0.85 : t < 2.7 ? 0.55 : t < 3.7 ? 0.3 : 0, t > 3.7 ? 6 : 4, dt);
      lr = vers(lr, t < 1.6 ? 13 : t < 3.7 ? 9 : 12, 3, dt);
      gf = 1 + 0.07 * Math.sin(part(t, 4.6, 5.6) * PI);
      let c = 0;
      EN.forEach((a, i) => t > a + 0.1 && (c = i));
      /* il regarde sa lampe, puis chacun des autres, puis sa lampe encore : elle lui paraît si petite */
      const la = t < 1.4 || (t > 3 && t < 3.95) || (t > 5.6 && t < 6.3);
      px = vers(px, la ? 0.55 : t < 3 ? RG[c][0] : t < 5.6 ? Math.sin(t * 4) : 0, 9, dt);
      py = vers(py, la ? -0.85 : t < 3 ? RG[c][1] : 0.4, 9, dt);
      b = vers(b, t < 1.5 ? 1 : t < 2.4 ? 0.1 : -0.75, 5, dt);
      s = vers(s, t < 2 ? 0 : 0.8, 5, dt);
      k = vers(k, t < 1.6 ? 0.85 : t < 3 ? 0.6 : t < 4.2 ? 0.35 : 0, 2.6, dt);
      z.f = t < 2.6 ? "ok" : t < 4.2 ? "n" : "oups";
      B.va(t, 4.9, 6.4, 118);
    },
    prend: () => D.prend(etat(), g.A.t || 0),
    dessin(c, t, T1) {
      D.scene(c, CALME ? 0.6 : T1, etat());
    },
  };
};
