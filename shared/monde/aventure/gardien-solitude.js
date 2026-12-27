/* Aventure, le gardien du chapitre 8 : la Solitude. Une huître rose qui garde sa perle pour elle. On la caresse, on l'ouvre à deux avec
   Filou, on le retient quand le courant veut l'emporter, puis on tourne la perle vers chacun : personne n'y voit la même personne. */
/* son corps, tout doux, au creux de la coquille */
function corpsSol(c, col) {
  ell(c, 0, 0, 82, 80);
  chair(c, col, [-82, -80, 164, 160], { ly: 0.3, l: 0.5, om: 0.3, g: 0.45 });
}
/* où l'on caresse sa coquille : sa place sur le bombé (d'un côté à l'autre, de la charnière au bord) */
const TACHES_SOL = [
    [0.29, 0.86],
    [0.385, 0.73],
    [0.5, 0.71],
    [0.615, 0.73],
    [0.71, 0.86],
    [0.425, 0.92],
    [0.575, 0.92],
  ],
  /* l'angle de sa coquille, selon de combien elle est ouverte */
  angleSol = (ov) => Math.min(1.56, 1.4 * Math.pow(Math.max(0, ov), 1.25)),
  PERLE_SOL = 0.13; /* la perle est posée devant elle, un peu sous la charnière (en parts de R) */
/* o.k = son calme, o.ov = de combien elle est ouverte, o.tr elle tremble, o.ri elle rit, o.px o.py son regard, o.v = ses taches allumées,
   o.vk = leur force, o.pen = elle se penche vers la perle ; miroir(c, x, y, r) dessine ce qu'on y voit. (X, Y) = sa charnière */
function gardienSolitude(c, X, Y, R, o, t, miroir) {
  [X, Y, R, o] = raccord(0, [X, Y, R, o]);
  const q = R / 96,
    k = o.k,
    kk = Math.round(k * 16) / 16,
    ov = o.ov,
    pen = o.pen || 0,
    col = mix("#a985b0", "#ff9fc4", kk),
    bas = mix("#8a6aa6", "#f48fb8", kk),
    cc = mix("#a07fb4", "#ffd3e2", kk),
    /* elle tremble sur sa charnière */
    th = angleSol(ov) + (CALME ? 0 : Math.sin(t * 26) * 0.022 * (o.tr || 0)),
    ot = cl(ov * 1.55 - 0.5);
  halo(c, X, Y, R * 2.2, mix("#8f86d8", "#ffd6e6", kk), 0.4 + 0.4 * k);
  c.save();
  c.translate(X, Y);
  bivalve(c, {
    R,
    th,
    t,
    col,
    bas,
    int: mix("#b48ac4", "#ffc0d8", kk),
    soie: mix("#c7a2e6", "#ffc4da", kk),
    vk: cl(ov * 2.4 - 0.5),
    /* son corps, son visage, au creux de la coquille */
    dedans(c) {
      /* ce qu'on a réchauffé brille encore au travers */
      if (th > VU)
        TACHES_SOL.forEach(([u, r], i) => {
          const p = ptValve(u, r, th);
          halo(c, p[0] * R, p[1] * R, 34 * q, "#ffe9a6", 0.5 * o.v[i] * cl((th - VU) * 3));
        });
      halo(c, 0, R * 0.1, R * 1.1, "#ffc8dc", 0.65 * cl(ov * 1.4 - 0.2));
      const h0 = lerp(0.14, -0.93, ot) * R + pen * 7 * q,
        h1 = 0.72 * R;
      c.save();
      c.translate(0, (h0 + h1) / 2);
      c.scale((R * 0.79) / 82, (h1 - h0) / 160);
      peau(c, "corpssol", cc, [-82, -80, 164, 160], (c) => corpsSol(c, cc));
      c.restore();
      c.save();
      c.translate(0, lerp(0.49, -0.42, ot) * R + pen * 11 * q);
      c.scale(1 + 0.05 * pen, 1 + 0.05 * pen);
      visage(c, R * 0.66, {
        e: 0.44,
        y: -0.12,
        r: 0.21 + 0.02 * pen,
        px: lerp(o.px || 0, 0, pen),
        py: lerp(o.py || 0, 1, pen),
        o: lerp(0.55, 1, cl(k * 1.5)),
        s: 1 - k,
        b: lerp(-0.7, 1, k),
        rire: o.ri || 0,
        j: 0.35 + 0.65 * k,
        my: 0.16,
        w: 0.16,
      });
      c.restore();
    },
    /* la perle, et ce qu'on y voit */
    perle(c) {
      if (ov < 0.5 || SOLIDE) return;
      const m = cl((ov - 0.5) * 2.4),
        a = cl(m * 2.5),
        u = 36 * q * lerp(0.62, 1, m),
        y = lerp(0.34, PERLE_SOL, m) * R; /* elle monte du fond, sous son sourire */
      c.save();
      c.globalAlpha *= a;
      halo(c, 0, y, u * 2.6, "#fff0f6", 0.6);
      const f = c.createRadialGradient(-u * 0.3, y - u * 0.4, u * 0.1, 0, y, u);
      f.addColorStop(0, "#ffffff");
      f.addColorStop(0.5, "#ffeaf4");
      f.addColorStop(0.84, "#d9ccf6");
      f.addColorStop(1, "#b6a2e2");
      rond(c, 0, y, u);
      c.fillStyle = f;
      c.fill();
      if (miroir) miroir(c, 0, y, u);
      ell(c, -u * 0.42, y - u * 0.56, u * 0.24, u * 0.12, -0.6);
      c.fillStyle = "rgba(255,255,255,.9)";
      c.fill();
      c.restore();
    },
    /* les taches qu'on allume */
    sur(c) {
      const vk = o.vk * cl((VU - th) / 0.05);
      if (vk < 0.02) return;
      TACHES_SOL.forEach(([u, r], i) => {
        const v = o.v[i],
          [x, y] = ptValve(u, r, th),
          a = CALME ? 0.4 : Math.max(0, Math.sin(t * 2 - i * 0.8)) ** 3;
        halo(c, x * R, y * R, 40 * q, "#ffe9a6", v * 0.95 * vk);
        if (v < 0.98 && vk > 0.6) {
          rond(c, x * R, y * R, (12 + 5 * a) * q);
          c.lineWidth = 2;
          c.strokeStyle = `rgba(255,240,210,${(0.2 + 0.4 * a) * (1 - v)})`;
          c.stroke();
        }
        rond(c, x * R, y * R, (7.5 + v * 3) * q);
        c.fillStyle = al(mix("#7f4f92", "#fff2c0", Math.round(v * 10) / 10), (0.5 + 0.5 * v) * vk);
        c.fill();
      });
    },
  });
  c.restore();
}

JEUX.solitude = (V, o = {}) =>
  Garde(V, o, (A) => {
    const { H, q, g, fx } = A,
      X = 200,
      R = 92 * q,
      SY = Math.max(H * 0.165, 124 * q, 120) /* l'étoile : sous les phrases, juste au-dessus d'elle grande ouverte */,
      Y = Math.max(H * 0.395, SY + 24 + R * 1.58),
      FR = Frotte(),
      CY = Math.min(H * 0.84, H - 92),
      ZY = H * 0.68,
      FY = H * 0.7,
      /* les deux coquillages, sous les pouces : celui de Zeni, celui de Filou */
      C = [
        { x: 82, y: CY, col: "#ffe0a0", l: 0, t: 0, m: 0, i: 0 },
        { x: 318, y: CY, col: "#ff9f7a", l: 0, t: 0, m: 0, i: 1 },
      ],
      TA = TACHES_SOL.map(([u, r]) => ({ u, r, l: 0, v: 0 })),
      /* où est une tache en ce moment : elle suit la coquille */
      ou1 = (e) => {
        const p = ptValve(e.u, e.r, angleSol(ov));
        return { x: X + p[0] * R, y: Y + p[1] * R };
      },
      PE = () => ({ x: X, y: Y + R * PERLE_SOL }),
      /* vers qui on tourne la perle : Zeni, Filou, elle */
      CI = [
        { x: 66, y: ZY, l: 0 },
        { x: 318, y: FY - 30 * q, l: 0 },
        { x: X, y: Y - R * 0.46, l: 0 },
      ];
    let ou = 0 /* de combien on l'a ouverte, à deux */,
      ov = 0.2 /* de combien on la voit ouverte */,
      but = null,
      bu = 0.4,
      clac = 0,
      seul = 0,
      cran = 0,
      fi = 0 /* Filou approche */,
      an = PI / 2,
      av = PI / 2,
      vi = -1 /* vers qui la perle est tournée */,
      saute = 0 /* un pouce resté posé du moment d'avant ne choisit personne */,
      pen = 0,
      ap = [0, 0, 0],
      fa = -1,
      fb = -1,
      fo = 0,
      fp = 0,
      po = 0,
      np = 0,
      li = 0 /* le lien */,
      em = 0 /* le courant l'emporte */,
      vk = 1,
      px = 0,
      py = 0;
    Object.assign(g.z, { x: 66, y: ZY });
    A.zx = 66;
    A.zy = ZY;
    Object.assign(g.star, { x: 200, y: SY + 46 * q });
    const filX = () => lerp(V.R + 60, 318, doux(fi)) + em * 62 + (em > 0.05 && !CALME ? Math.sin(A.t * 23) * 2 * em : 0),
      moy = () => TA.reduce((s, e) => s + e.l, 0) / TA.length,
      /* une tache à la fois, la plus proche : chacune prend son temps */
      passe = (d, l) => {
        let m = 48 * q,
          r = null;
        for (const e of TA) {
          if (e.l >= 1) continue;
          const p = ou1(e),
            n = Math.hypot(d.x - p.x, d.y - p.y);
          if (n < m) ((m = n), (r = e));
        }
        if (!r || A.sur > 0.25) return;
        const n = Math.min(l, bu, 1 - r.l);
        bu -= n;
        r.l += n;
        if (r.l > 0.995) {
          r.l = 1;
          Son.note(TA.filter((f) => f.l >= 1).length, 0.09, 1.2);
          const p = ou1(r);
          fx.pop(p.x, p.y, 5, 50, 3);
        }
      },
      /* ceux qu'on tient s'allument ; vrai quand les deux le sont */
      pouces = (dt) => {
        const L = A.L || [];
        for (const e of C) {
          /* à la souris, tenir l'un tient l'autre */
          const on = L.some((d) => d.y > H * 0.56 && (d.x < 200 === (e.i === 0) || (SEULE && L.length === 1)));
          if (on && !e.t) {
            Son.note(e.i * 2, 0.1, 0.8);
            fx.pop(e.x, e.y, 5, 60, 4);
          }
          e.t = on ? 1 : 0;
          e.l = on ? vers(e.l, 1, 12, dt) : Math.max(0, e.l - dt * 0.55);
        }
        const a = C[0].l > 0.5,
          b = C[1].l > 0.5;
        seul = a !== b ? seul + dt : 0;
        return a && b;
      },
      coques = (c, t) => {
        for (const e of C) {
          const s = e.i ? 1 : -1,
            ap = !e.t ? 0.5 + 0.5 * Math.sin(t * 3.4) : 0;
          halo(c, e.x, e.y, 84, e.col, 0.3 + e.m * 0.6 + ap * 0.25);
          c.lineCap = "round";
          c.setLineDash([1, 11]);
          c.lineDashOffset = CALME ? 0 : -t * 36 * (e.l > 0.5 ? 1 : 0.2);
          c.lineWidth = 4;
          c.strokeStyle = al(e.col, 0.3 + 0.6 * e.m);
          c.beginPath();
          c.moveTo(e.x, e.y - 40);
          c.quadraticCurveTo(e.x - s * 4, e.y - 60, e.i ? filX() : g.z.x, (e.i ? FY : g.z.y) + 34 * q);
          c.stroke();
          c.setLineDash([]);
          coquille(c, e.x, e.y + 8 + e.m * 4, 37, mix(mix(e.col, "#7f86c0", 0.42), e.col, Math.round(e.m * 8) / 8), 0);
          if (e.l > 0.04) rondPlein(c, e.x, e.y + 2, 54, e.l, cl(e.l * 2), e.col);
          if (ap) {
            rond(c, e.x, e.y + 2, 48 + ap * 8);
            c.lineWidth = 3;
            c.strokeStyle = `rgba(255,255,255,${(0.75 - ap * 0.45) * (e.l > 0.5 ? 0.4 : 1)})`;
            c.stroke();
          }
        }
        if (seul > 0.8) {
          const e = C[C[0].l > 0.5 ? 1 : 0];
          doigt(c, e.x, e.y + 4, CALME ? 1 : cl(0.5 + Math.sin(t * 4)), cl((seul - 0.8) * 3));
        }
      },
      deuxMains = (k) => {
        const p = k > 0.2 && k < 0.92 ? 1 : 0,
          e = cl(1 - doux(k / 0.2)) * 50;
        return C.map((d) => ({ x: d.x + (d.i ? e : -e), y: d.y + 4 + e, s: d.i ? 1 : -1, p }));
      },
      /* où est chacun pour la perle : Filou bouge */
      cible = (i) => (i === 1 ? { x: filX(), y: CI[1].y } : CI[i]),
      /* on touche quelqu'un, ou on tire de la perle vers lui : c'est lui qu'elle montre, tout de suite */
      choisit = (d) => {
        const p = PE(),
          l = Math.hypot(d.x - p.x, d.y - p.y);
        let m = 1,
          n = -1;
        for (let i = 0; i < 3; i++) {
          const s = cible(i),
            a = l < 42 * q && i === 2 ? 9 : Math.hypot(d.x - s.x, d.y - s.y) / (124 * q),
            b = l < 30 * q ? 9 : Math.abs(ang(Math.atan2(s.y - p.y, s.x - p.x) - Math.atan2(d.y - p.y, d.x - p.x))) / 0.6,
            k = Math.min(a, b);
          if (k < m) ((m = k), (n = i));
        }
        if (n < 0 || n === vi) return;
        vi = n;
        fp = 1;
        Son.note(2 + n * 2, 0.08, 0.6);
      },
      /* c'est son tour à elle : les deux autres se sont vus */
      tour = () => A.ph === 3 && !A.rep && !g.gagne && CI[0].l >= 1 && CI[1].l >= 1 && CI[2].l < 1,
      /* ce qu'on voit dans la perle : 0 Zeni, 1 Filou, 2 elle, 3 tous les trois */
      miroir = (c, x, y, u) => {
        if (fb < 0 || fo < 0.02) return;
        c.save();
        c.globalAlpha *= fo;
        c.save();
        rond(c, x, y, u * 0.95);
        c.clip();
        const f = c.createLinearGradient(0, y - u, 0, y + u);
        f.addColorStop(0, "#cfe6ff");
        f.addColorStop(1, "#ffd4e6");
        c.fillStyle = f;
        c.fillRect(x - u, y - u, u * 2, u * 2);
        const T3 = fb === 3;
        /* chaque nouvelle image arrive d'un petit bond */
        c.translate(x, y);
        c.scale(1 + 0.16 * fp, 1 + 0.16 * fp);
        c.translate(-x, -y);
        if (fb === 0 || T3) zeni(c, x - (T3 ? u * 0.42 : 0), y + u * 0.16, (T3 ? 0.52 : 0.86) * q, "ok", 0);
        if (fb === 1 || T3) filou(c, x + (T3 ? u * 0.4 : 3), y + u * (T3 ? 0.62 : 0.72), (T3 ? 0.42 : 0.66) * q, { t: A.t, f: "rit" });
        if (fb === 2 || T3) {
          c.save();
          c.translate(x, y - (T3 ? u * 0.48 : 0));
          const r = u * (T3 ? 0.36 : 0.76);
          rond(c, 0, 0, r);
          c.fillStyle = "#ffc4d8";
          c.fill();
          const m = visage.m;
          visage.m = null;
          visage(c, r * 0.96, { b: 1, rire: 1, j: 1 });
          visage.m = m;
          c.restore();
        }
        c.restore();
        c.lineWidth = 3;
        c.strokeStyle = "rgba(255,255,255,.9)";
        rond(c, x, y, u);
        c.stroke();
        c.restore();
      };
    return {
      forts: [0.5, 0.74, 1, 0.2],
      ton: ["#3e63b8", "#0b1a50"],
      dit: T("Il gardait sa perle pour lui tout seul."),
      lecon: T("« Il n’y a pas deux petits bonhommes comme toi. »"),
      fe: [48, 58],
      ou: { X, Y, R },
      /* pour sa courte scène d'avant : p.ov = de combien elle est ouverte, p.m = son visage */
      scene(c, t, p) {
        const a = [ov, fi, g.calme];
        ov = p.ov;
        fi = 0;
        g.calme = p.k;
        visage.m = p.m;
        try {
          this.corps(c, t);
        } finally {
          visage.m = null;
          [ov, fi, g.calme] = a;
        }
      },
      prend(p) {
        ov = p.ov;
      },
      fixe(c) {
        const col = mix(o.pal.r, o.pal.t, 0.22);
        rocher(c, X, Y + R * 1.02, 142 * q, 36 * q, col, 5);
        corail(c, X - 116 * q, Y + R * 0.86, 40 * q, o.pal.a2, 3);
        rocher(c, 62, ZY + 60 * q, 74, 25, col, 3);
        rocher(c, 334, FY + 28 * q, 74, 25, col, 7);
        anemone(c, 372, FY + 8 * q, 11, "#c9a6ff", 0, 2);
      },
      P: [
        /* la caresser. Deux fois, elle se referme d'un coup, et des lumières s'éteignent */
        {
          /* poser le doigt ne suffit pas : c'est la caresse qui compte */
          bas(d) {
            but = d;
          },
          bouge(d) {
            if (but) {
              const l = Math.hypot(d.x - but.x, d.y - but.y),
                n = Math.max(1, Math.ceil(l / 14));
              for (let i = 1; i <= n; i++) passe({ x: lerp(but.x, d.x, i / n), y: lerp(but.y, d.y, i / n) }, l / n / 70);
            }
            but = d;
          },
          haut() {
            but = null;
          },
          maj(dt) {
            bu = Math.min(0.4, bu + dt / 0.44);
            FR.maj(dt, but);
            A.zf = A.sur > 0 ? "oups" : "n";
            const m = moy();
            if (clac < 2 && m > [0.55, 0.84][clac]) {
              clac++;
              A.sursaute(1.1);
              Son.note(1, 0.1, 0.5);
              TA.forEach((e, i) => {
                if (clac > 1 ? i % 3 === 0 : i % 2 === 0) e.l = 0;
              });
            }
            return clac > 1 && m >= 0.999 ? 1 : Math.min(0.97, (clac * 0.8 + m) / 2.6);
          },
          pause: 1.9,
          fini() {
            but = null;
          },
          presse: () => A.tp > 0.4 && clac < 1 && moy() < 0.08,
          dessin(c, t) {
            FR.dessin(c, t);
          },
          indice(k) {
            return FR.main(
              k,
              [0, 1, 2, 3, 4, 6, 5]
                .map((i) => TA[i])
                .filter((e) => e.l < 1)
                .map(ou1),
              36 * q,
            );
          },
        },
        /* l'ouvrir à deux : Zeni d'un côté, Filou de l'autre. Trois fois, elle tire pour se refermer */
        {
          doigts: 1,
          debut() {
            g.mot = T("Filou aussi était tout seul.");
          },
          maj(dt) {
            const d2 = pouces(dt);
            if (po > 0) {
              po -= dt;
              ou = Math.max(0, ou - dt * 0.5);
            } else ou = d2 ? Math.min(1, ou + dt / 3.1) : Math.max(0, ou - dt * 0.3);
            if (np < 3 && ou > [0.34, 0.62, 0.88][np]) {
              np++;
              po = 0.5;
              A.sursaute(0.9);
            }
            const k = Math.floor(ou * 4);
            if (k > cran) Son.note(2 + k, 0.11);
            cran = k;
            A.zf = d2 ? "fort" : seul > 1.2 ? "inquiet" : "n";
            return ou;
          },
          fini() {
            seul = 0;
            fx.pop(X, Y, 14, 130, 6);
          },
          pause: 1.7,
          dessin(c, t) {
            coques(c, t);
          },
          indices: deuxMains,
        },
        /* le plus fort : un courant glacé veut emporter Filou. Les deux pouces gardent le lien */
        {
          doigts: 1,
          debut() {
            g.mot = T("Le courant l’emportait !");
            cran = 0;
          },
          maj(dt) {
            const d2 = pouces(dt);
            if (d2) {
              li = Math.min(1, li + dt / 8.2);
              em = vers(em, 0.14 * A.M.v, 2.2, dt);
            } else {
              em = Math.min(1, em + dt * 0.3);
              li = Math.max(0, li - dt * 0.03);
            }
            const k = Math.floor(li * 3);
            if (k > cran) {
              cran = k;
              if (k < 3) A.sursaute(0.9);
              Son.note(2 + k * 2, 0.12, 1.4);
            }
            A.zf = d2 ? "fort" : "oups";
            return li;
          },
          fini() {
            seul = 0;
            em = 0;
            g.mot = T("Filou est resté.");
            fx.pop(filX(), FY, 14, 130, 6);
          },
          pause: 2.6,
          dessin(c, t) {
            coques(c, t);
            /* le fil de lumière entre Zeni et Filou */
            const a = { x: g.z.x + 26 * q, y: g.z.y - 4 },
              b = { x: filX() - 26 * q, y: FY - 24 * q },
              f = Math.min(C[0].l, C[1].l),
              T0 = CALME ? 0 : t;
            c.lineCap = "round";
            for (const [w, m] of [
              [15, 0.16],
              [7, 0.3],
              [2.8, 0.95],
            ]) {
              c.beginPath();
              for (let i = 0; i <= 26; i++) {
                const u = i / 26;
                c[i ? "lineTo" : "moveTo"](
                  lerp(a.x, b.x, u),
                  lerp(a.y, b.y, u) + Math.sin(u * PI) * (26 - 22 * li) + Math.sin(u * 13 - T0 * 9) * 7 * Math.sin(u * PI) * (1.3 - f),
                );
              }
              c.lineWidth = w * (0.5 + 0.7 * li + 0.3 * f);
              c.strokeStyle = al("#ffe9a6", m * (0.35 + 0.65 * f));
              c.stroke();
            }
          },
          indices: deuxMains,
        },
        /* tourner la perle vers chacun : personne n'y voit la même personne */
        {
          debut() {
            but = null;
            saute = A.dg ? 1 : 0;
            g.mot = T("Tourne la perle vers chacun.");
          },
          bas(d) {
            if (saute) return;
            but = d;
            choisit(d);
          },
          bouge(d) {
            if (saute) return;
            but = d;
            choisit(d);
          },
          haut() {
            but = null;
            saute = 0;
          },
          presse: () => A.tp > 0.6 && vi < 0,
          /* tournée vers quelqu'un, elle y reste : pas besoin de tenir */
          maj(dt) {
            const p = PE(),
              s = vi >= 0 ? cible(vi) : null,
              e = CI[vi];
            if (s) an = Math.atan2(s.y - p.y, s.x - p.x);
            av += ang(an - av) * cl(dt * 11);
            fa = vi;
            if (e && e.l < 1) {
              e.l = Math.min(1, e.l + dt / 1.3);
              if (e.l >= 1) {
                Son.note(3 + CI.filter((f) => f.l >= 1).length, 0.12, 1.4);
                reagit(g, vi ? "oh" : "ok", 1);
                fx.pop(s.x, s.y, 9, 80, 4);
                if (tour()) g.mot = T("C’était son tour.");
              }
            }
            A.zf = CI[0].l >= 1 ? "ok" : "n";
            return CI.reduce((s, e) => s + (e.l >= 1 ? 1 : e.l * 0.6), 0) / 3;
          },
          fini() {
            fa = 3;
          },
          pause: 2,
          dessin(c, t) {
            const p = PE();
            c.save();
            c.globalAlpha *= vi >= 0 ? 1 : 0.35;
            faisceau(c, p.x, p.y, av, (vi === 2 ? 120 : 270) * q, 34 * q);
            c.restore();
            CI.forEach((e, i) => {
              const s = cible(i),
                r = (i === 2 ? 60 : 50) * q;
              rondAppel(c, s.x, s.y + (i === 2 ? 11 * q * pen : 0), r, t + i * 0.4, ap[i]);
              if (e.l > 0.03 && e.l < 1) rondPlein(c, s.x, s.y, r + 6, e.l);
            });
          },
          indice(k) {
            const i = CI.findIndex((f) => f.l < 1);
            if (i < 0) return null;
            const s = cible(i),
              u = doux((k - 0.05) / 0.3);
            return { x: s.x + (1 - u) * (i === 1 ? -26 : 26), y: s.y + 8 + (1 - u) * 46, p: k > 0.4 && k < 0.8 ? 1 : 0 };
          },
        },
      ],
      maj(dt, t) {
        if (g.gagne) fa = 3;
        else g.star.y = SY + 46 * q * (1 - cl(ov * 1.7 - 0.5)); /* tant qu'elle est fermée, l'étoile descend : la phrase reste lisible */
        /* la bonne image, tout de suite */
        if (fa >= 0) {
          if (fb < 0) fo = 0.4;
          fb = fa;
        }
        fo = vers(fo, fa >= 0 ? 1 : 0, 14, dt);
        fp = vers(fp, 0, 9, dt);
        pen = vers(pen, tour() ? 1 : 0, 4, dt);
        /* Zeni et Filou d'abord ; puis c'est son tour, et cela se voit */
        ap = ap.map((v, i) => vers(v, A.ph === 3 && !A.rep && !g.gagne && CI[i].l <= 0 && (i < 2 || tour()) ? 1 : 0, 6, dt));
        for (const e of TA) e.v = vers(e.v, e.l, 8, dt);
        for (const e of C) e.m = vers(e.m, A.rep ? 0 : e.l, 10, dt);
        vk = vers(vk, A.ph === 0 ? 1 : 0.35, 3, dt);
        const m = moy(),
          v0 =
            A.ph === 0 && !A.rep
              ? A.sur > 0
                ? 0.02
                : 0.2 + 0.1 * m
              : A.ph === 0
                ? 0.36
                : A.ph === 1
                  ? 0.36 + 0.76 * ou
                  : A.ph === 2 && !A.rep
                    ? 0.5 + 0.4 * li
                    : 1.12;
        ov = vers(ov, v0, A.sur > 0 && !A.ph ? 14 : 5, dt);
        /* il épie d'abord de loin, puis il ose */
        fi = vers(fi, A.ph === 0 && !A.rep ? 0.2 * cl(A.tp - 1.2) + 0.12 * m : 1, A.ph || A.rep ? 1.8 : 1.4, dt);
        A.zy = ZY - ((A.ph === 1 || A.ph === 2) && !A.rep && C[0].l > 0.5 ? 7 : 0);
        /* elle regarde qui vient : la main, puis l'un, puis l'autre, puis Filou qui s'éloigne, puis sa perle */
        const r =
          A.ph === 0
            ? but
              ? [cl((but.x - X) / 120, -1, 1), -0.1]
              : [0, 0.5]
            : A.ph === 1
              ? [Math.sin(t * 0.9) * 0.8, 0.2]
              : A.ph === 2
                ? [0.9, 0.4]
                : fa === 0
                  ? [-0.9, 0.5]
                  : fa === 1
                    ? [0.9, 0.5]
                    : [0, 0.7];
        px = vers(px, r[0], 7, dt);
        py = vers(py, r[1], 7, dt);
      },
      /* sa façon de monter : tout s'éloigne, et un courant froid passe entre eux */
      monte(c, t, v) {
        c.lineCap = "round";
        const W = V.R - V.L;
        for (let i = 0; i < 30 * v; i++) {
          const s = 150 + rnd(i) * 260,
            x = V.L - 80 + ((t * s + rnd(i + 2) * 900) % (W + 160)),
            y = H * (0.12 + 0.8 * rnd(i + 5)) + Math.sin(x * 0.012 + i) * 12,
            l = (24 + s * 0.16) * (0.5 + 0.7 * v);
          c.lineWidth = 1.4 + rnd(i + 7) * 2;
          c.strokeStyle = `rgba(205,232,255,${0.5 * cl(30 * v - i)})`;
          c.beginPath();
          c.moveTo(x - l, y - Math.sin(x * 0.012 + i) * 2);
          c.lineTo(x, y);
          c.stroke();
        }
      },
      cam(m, t, v) {
        m.z = 1 - 0.065 * v;
        m.y = H * 0.5;
      },
      corps(c, t) {
        const ph2 = A.ph === 1 || A.ph === 2;
        gardienSolitude(
          c,
          X,
          Y + Math.sin(t * 1.1) * 2,
          R,
          {
            k: g.calme,
            ov,
            tr: (A.ph === 1 && (seul > 0.05 || po > 0)) || (A.ph === 2 && !A.rep) || A.sur > 0 ? 1 : 0,
            ri: A.ri,
            px,
            py,
            v: TA.map((e) => e.v),
            vk,
            pen,
          },
          t,
          miroir,
        );
        if (fi < 0.01) return;
        const va = fi > 0.05 && fi < 0.97 && (A.ph || A.rep),
          joie = g.gagne || (A.ph === 3 && CI[1].l >= 1) || (A.ph === 2 && A.rep);
        filou(c, filX(), FY + 20 * q - (ph2 && C[1].l > 0.5 ? 6 : 0) - (joie && !CALME ? Math.abs(Math.sin(t * 5)) * 5 : 0), 0.92 * q, {
          t,
          f: joie ? "rit" : A.ph === 0 || (A.ph === 2 && em > 0.25) ? "oh" : A.ph === 1 && ou < 0.3 ? "triste" : "n",
          marche: va || (A.ph === 2 && !A.rep) ? 1 : 0,
          bras: g.gagne ? 1 : ph2 ? C[1].l : fi > 0.9 ? 0.3 : 0,
          salue: g.gagne ? 1 : 0,
          regard: A.ph === 3 ? [-0.9, -0.5] : [-0.95, -0.25],
        });
      },
    };
  });

/* La Solitude : un banc de poissons passe en jouant. Elle s'ouvre, elle leur montre sa perle. Le dernier hésite, puis il suit les autres.
   Personne ne l'a vue. Elle se referme */
SCENES.solitude = (V, g) => {
  const { D, q } = g.A,
    { X, Y, R } = D.ou,
    H = V.H,
    B = regardent(g, 0.3),
    { z, star } = B,
    PY = H * 0.55,
    N = Array.from({ length: 9 }, (_, i) => ({
      d: 0.35 + i * 0.13,
      y: (rnd(i + 2) - 0.5) * 74 * q,
      e: 1.35 + 0.5 * rnd(i),
      c: ["#ffcf6b", "#8cf0c0", "#ff9fc4"][i % 3],
      f: rnd(i + 4) * 6,
    })),
    der = (t) => {
      const u = t - 2.45;
      return u < 0
        ? null
        : u < 0.95
          ? lerp(V.L - 30, X - 92 * q, doux(u / 0.95))
          : u < 1.7
            ? X - 92 * q
            : lerp(X - 92 * q, V.R + 60, Math.pow((u - 1.7) / 1, 1.6));
    };
  let ov = 0.9,
    px = -0.2,
    b = 0.1,
    s = 0.6,
    k = 0.4,
    pa = 1;
  return {
    d: 6.7,
    z,
    star,
    maj(dt, t, passe) {
      const vu = t > 0.7 && t < 2.6,
        dx = der(t),
        la = dx !== null && dx < V.R;
      [5, 7, 6, 8].forEach((n, i) => passe(0.8 + i * 0.19) && Son.note(n, 0.05, 0.5));
      if (passe(1)) Son.note(4, 0.07, 1.4);
      if (passe(3.4)) Son.note(6, 0.07, 1);
      if (passe(4.8)) Son.note(1, 0.08, 1.8);
      /* elle baisse les yeux avant de se refermer */
      ov = vers(ov, t < 0.8 ? 0.9 : t < 4.6 ? 1.12 : 0.2, t > 4.6 ? 2.4 : 4, dt);
      pa = vers(pa, t > 4.35 ? 0.04 : 1, 7, dt);
      px = vers(px, vu ? lerp(-1, 1, part(t, 0.8, 2.3)) : la ? cl((dx - X) / (90 * q), -1, 1) : t < 4.7 ? 1 : 0, 6, dt);
      b = vers(b, t > 0.9 && t < 2.3 ? 0.8 : t > 3.2 && t < 4.2 ? 1 : t < 0.9 ? 0.1 : -0.7, 5, dt);
      s = vers(s, t > 0.9 && t < 2.3 ? 0.2 : t > 3.2 && t < 4.2 ? 0.35 : 1, 5, dt);
      k = vers(k, t < 4.3 ? 0.6 : 0, 3, dt);
      z.f = t < 4 ? "n" : "oups";
      B.va(t, 4.9, 6.4, -96);
    },
    prend: () => D.prend({ ov }),
    dessin(c, t, T1) {
      D.scene(c, CALME ? 0.6 : T1, { ov, k, m: { px, py: t > 4.2 ? 0.9 : 0.45, b, s, o: pa } });
      for (const e of N) {
        const u = (t - e.d) / 1.75;
        if (u <= 0 || u >= 1) continue;
        poisson(c, lerp(V.L - 30, V.R + 40, u), PY + e.y + Math.sin(u * 13 + e.f) * 11, e.e, e.c, Math.cos(u * 13 + e.f) * 0.22, t * 1.6 + e.f);
      }
      const x = der(t);
      if (x !== null && x < V.R + 50) poisson(c, x, PY - 18 * q + Math.sin(t * 5) * 4, 1.3, "#8fd8ff", t > 3.4 && t < 4.15 ? -0.35 : 0, t * 1.4);
      if (t > 5) {
        const u = cl((t - 5) / 1.4);
        bulle(c, X + 26 * q + Math.sin(u * 7) * 6, Y - R * 0.2 - u * 130 * q, 7 * q, Math.sin(u * PI));
      }
    },
  };
};
