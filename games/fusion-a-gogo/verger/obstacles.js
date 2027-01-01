/* Deux scènes du verger qui changent la forme du jeu : 33, une branche au milieu, qui plie sous le poids ; 34, une balançoire qui penche.
   OBST = leurs bords, en segments (../eau/physique.js) : les fruits s'y posent et en roulent. Rien ne bouge sans un fruit qui pèse dessus. */
const poseO = (P) => {
  OBST = [];
  for (let i = 1; i < P.length; i++) OBST.push([...P[i - 1], ...P[i]]);
};
/* la branche : s = le tronc d'où elle sort (1 à gauche, -1 à droite), y = son départ, l = sa longueur, a = combien elle plie */
const RAMEAU = { s: 1, y: 0, l: 158, a: 0, w: 0 };
const pointR = (u, d = 0) => {
  const R = RAMEAU,
    x = u * R.l,
    y = R.l * (-0.17 * u + R.a * u * u),
    m = Math.atan(-0.17 + 2 * R.a * u); /* sa pente ici : l'épaisseur se prend en travers */
  return [R.s > 0 ? 13 + x - d * Math.sin(m) : 347 - x + d * Math.sin(m), R.y + y + d * Math.cos(m)];
};
const gros = (u) => 8.4 - 4 * u; /* sa demi-épaisseur : grosse au tronc, fine au bout */
function tendR() {
  const P = [];
  for (let i = 0; i <= 8; i++) P.push(pointR(i / 8, -gros(i / 8)));
  P.push(pointR(1.03, 0));
  for (let i = 8; i >= 0; i--) P.push(pointR(i / 8, gros(i / 8)));
  poseO(P);
}
/* la balançoire : pendue à la grosse branche ; elle tourne autour de son nœud. h = du nœud à la planche, l = sa demi-largeur */
const NACELLE = { y: 0, h: 92, l: 64, a: 0, w: 0 };
const pointN = (x, y) => {
  const s = Math.sin(NACELLE.a),
    k = Math.cos(NACELLE.a);
  return [180 + x * k - y * s, NACELLE.y + x * s + y * k];
};
function tendN() {
  const { h, l } = NACELLE;
  poseO([pointN(-l + 3, h), pointN(l - 3, h), pointN(l, h + 4), pointN(l - 3, h + 9), pointN(-l + 3, h + 9), pointN(-l, h + 4), pointN(-l + 3, h)]);
}
/* où poser l'obstacle, quand l'écran change (../eau/scene.js) */
function poseObstacle(scene, cote) {
  OBST = [];
  if (scene === 33) (RAMEAU.s = cote), (RAMEAU.y = MONDE.sol - 128), tendR();
  if (scene === 34) (NACELLE.y = MONDE.sol - 218), tendN();
}
/* le poids d'un fruit, et s'il est posé */
const pese = (b) => (OBJ[b.k].r / 30) ** 2,
  poseB = (b) => !b.mort && (b.dort || b.colle > 0);
/* touche-t-il l'obstacle par en dessous ? alors l'obstacle s'arrête : il n'écrase personne */
const coince = (b, dessus) =>
  !dessus && b.B.some((q) => OBST.some(([x1, y1, x2, y2]) => {
    const ux = x2 - x1,
      uy = y2 - y1,
      t = cl(((q.x - x1) * ux + (q.y - y1) * uy) / (ux * ux + uy * uy));
    return Math.hypot(q.x - x1 - ux * t, q.y - y1 - uy * t) < q.r * b.ech + 1;
  }));

function obstaclesDuVerger(X, L, { jauge, montre, filante, saute }) {
  const { c, etincelles } = X,
    ICI = () => [150, MONDE.H - 58],
    vedetteIci = (F) => {
      const E = X.E(),
        [x, y] = ICI(),
        d = F ? Math.abs(Math.sin(F * 4)) * 9 * cl(4.4 - F) : saute();
      X.ombre(x, MONDE.H - 38, 24);
      SAI.neige && halo(c, x, y - d, 44, "#7fa8e0", 0.6);
      X.unZeni(x, y - d, L.star ? 1.1 : 1.24, F ? Math.sin(F * 4) * 0.1 * cl(4 - F) : 0, F ? 0.4 : 0);
    },
    COL = ["#ff9fc6", "#ffd27a", "#c9b0ff", "#ffb09a", "#fff0f6"],
    /* une fleur à cinq pétales ; q = combien elle est ouverte. Fermée, c'est un petit bouton vert */
    fleur = (x, y, r, q, i, luit) => {
      if (luit) halo(c, x, y, r * 2.3, "#fff3b0", 0.7 + 0.25 * Math.sin(X.E().t * 2.6));
      c.save();
      c.translate(x, y);
      c.rotate(i * 1.3);
      const z = q > 0 ? 0.42 + 0.58 * doux(q) + 0.2 * Math.sin(q * PI) : 0.4;
      for (let j = 0; j < 5; j++) {
        c.rotate(TAU / 5);
        ell(c, 0, -r * 0.55 * z, r * 0.4 * z, r * 0.56 * z);
        c.fillStyle = q > 0 ? COL[i % COL.length] : "#a9d982";
        c.fill();
      }
      rond(c, 0, 0, r * 0.3 * z);
      c.fillStyle = q > 0 ? "#fff3b8" : "#7dbb62";
      c.fill();
      c.restore();
    },
    /* n boutons qui s'ouvrent l'un après l'autre : ou(i) = leur place */
    enFleurs = (n, ou, mot) => ({
      ...jauge({
        mot,
        vol: 0.75,
        cible: (E) => ou(Math.min(n - 1, E.fl.n)),
        neuve: (E) => (E.fl = { n: 0, q: Array(n).fill(0) }),
        rends(E) {
          E.fl.n = Math.floor((E.jg.n / L.eveil) * n + 1e-6);
          E.fl.q = E.fl.q.map((_, i) => (i < E.fl.n ? 1 : 0));
        },
        recoit(l, E) {
          const a = Math.floor(cl(E.jg.n / L.eveil) * n + 1e-6);
          while (E.fl.n < a) {
            const [x, y] = ou(E.fl.n++);
            etincelles(x, y, 12, "#ffd4e6", 70);
            Bruit.fleur(E.fl.n % 7);
            X.humeur("ok", 1.4);
            if (n - E.fl.n === 2) X.unefois("deux", "Encore deux fleurs !", 2.6);
          }
        },
        avance(dt, E) {
          E.fl.q = E.fl.q.map((q, i) => (i < E.fl.n ? Math.min(1, q + dt / 0.6) : q));
          bouge(dt, E);
        },
      }),
      fleurs(r) {
        const E = X.E();
        for (let i = 0; i < n; i++) fleur(...ou(i), r, E.fl.q[i], i, i === E.fl.n && !E.fini);
      },
      lumieres() {
        const E = X.E();
        for (const l of E.jg.V) filante(l.x, l.y, ...ou(Math.min(n - 1, E.fl.n)), doux(l.t), 1, l.z * 0.8);
      },
    });
  /* ce qui bouge, avec la scène */
  const bouge = (dt, E) => (X.scene === 33 ? plie(dt, E) : penche(dt, E));

  /* ---------- 33 : la branche. Légère, elle tient les fruits comme une étagère ; trop chargée, elle plie, et ils roulent doucement ---------- */
  const plie = (dt) => {
    const R = RAMEAU;
    let p = 0,
      arret = 0;
    for (const b of CORPS) {
      const u = (R.s > 0 ? b.x - 13 : 347 - b.x) / R.l,
        dessus = u < 1.04 && b.y < pointR(cl(u))[1];
      if (dessus && poseB(b)) p += pese(b) * cl(u) * 1.15;
      else if (!dessus && u < 1.15 && coince(b, 0)) arret = 1;
    }
    let but = 0.4 * (1 - Math.exp(-p / 2.9)) + (CALME ? 0 : 0.004 * Math.sin(X.E().t * 1.1));
    if (arret && but > R.a) but = R.a;
    const a0 = R.a;
    R.w += (7 * (but - R.a) - 5.2 * R.w) * dt;
    R.w = cl(R.w, -0.4, 0.4);
    if (Math.abs(but - R.a) < 0.006 && Math.abs(R.w) < 0.02) return void (R.w = 0); /* elle s'est posée : ses fruits peuvent dormir */
    R.a += R.w * dt;
    tendR();
    const v = R.a - a0;
    for (const b of CORPS) {
      const u = (R.s > 0 ? b.x - 13 : 347 - b.x) / R.l;
      if (u > 1.1 || b.y > pointR(cl(u))[1]) continue;
      if (b.dort) reveille(b);
      /* ce qui est posé la suit : il ne tombe pas, il ne saute pas */
      if (b.colle > 0 && u < 1) {
        const d = v * u * u * R.l;
        b.y += d;
        b.py += d;
        if (b.ly !== undefined) b.ly += d;
        place(b);
      }
    }
  };
  const NR = 9,
    rameau = {
      ...enFleurs(NR, (i) => pointR(0.13 + (i / (NR - 1)) * 0.84, 0.5), "Chaque fusion ouvre une fleur de la branche."),
      cherche: (x, y) => {
        const E = X.E(),
          u = (RAMEAU.s > 0 ? x - 13 : 347 - x) / RAMEAU.l,
          pres = u > 0 && u < 1.05 && Math.abs(y - pointR(u)[1]) < 15 && !CORPS.some((b) => Math.hypot(b.x - x, b.y - y) < b.R * 0.8);
        return pres || Math.hypot(x - ICI()[0], y - ICI()[1]) < 34 ? () => ((E.saut = 0.8), montre(...pointR(0.13 + (Math.min(NR - 1, E.fl.n) / (NR - 1)) * 0.84), "Chaque fusion ouvre une fleur de la branche.")) : null;
      },
      zeni: () => [...ICI(), 0, 0],
      fond() {
        /* le bois : il sort du tronc, d'un seul tenant */
        const K = SAI.tronc || ["#7a5240", "#b98d66", "#7a5240"],
          s = RAMEAU.s,
          P = [];
        c.beginPath();
        const y0 = RAMEAU.y;
        c.moveTo(180 - s * 184, y0 - 26);
        c.quadraticCurveTo(180 - s * 168, y0 - 12, ...pointR(0.05, -gros(0.05)));
        for (let i = 1; i <= 16; i++) c.lineTo(...pointR(0.05 + (i / 16) * 0.95, -gros(i / 16)));
        c.quadraticCurveTo(...pointR(1.05, 0), ...pointR(1, gros(1)));
        for (let i = 15; i >= 0; i--) c.lineTo(...pointR(0.05 + (i / 16) * 0.95, gros(i / 16)));
        c.quadraticCurveTo(180 - s * 170, y0 + 13, 180 - s * 184, y0 + 34);
        c.closePath();
        c.fillStyle = deg(c, y0 - 34, y0 + 40, K[1], K[0]);
        c.fill();
        for (let i = 0; i <= 12; i++) P.push(...pointR(0.04 + (i / 12) * 0.84, -gros(i / 12) * 0.42));
        trait(c, P, 1.7, "rgba(255,232,196,.38)");
        P.length = 0;
        for (let i = 0; i <= 12; i++) P.push(...pointR(0.02 + (i / 12) * 0.8, gros(i / 12) * 0.5));
        trait(c, P, 1.3, "rgba(70,40,34,.28)");
        /* quelques feuilles dessous et au bout, de la couleur de la saison */
        const F = SAI.tige || ["#67bb5e", "#7fcb68"];
        for (const [u, a, l] of [[0.2, 0.9, 15], [0.42, 1.2, 13], [0.62, 0.8, 15], [0.82, 1.1, 13], [1, 0.35, 19], [1, -0.35, 16]]) {
          const [x, y] = pointR(u, u === 1 ? 0 : gros(u) - 1);
          feuilleF(c, x, y, l, 5, s > 0 ? a : PI - a, F[Math.round(u * 10) % 2]);
        }
        if (SAI.neige) {
          P.length = 0;
          for (let i = 0; i <= 12; i++) P.push(...pointR(0.03 + (i / 12) * 0.95, -gros(i / 12) - 0.4));
          trait(c, P, 3.4, "#ffffff");
        }
      },
      devant() {
        this.fleurs(8.4);
        vedetteIci(X.E().fini);
        this.lumieres();
      },
    };

  /* ---------- 34 : la balançoire. Une planche pendue par deux cordes : elle penche du côté où l'on pose, et ce qui est trop au bord roule ---------- */
  const penche = (dt) => {
    const N = NACELLE,
      MP = 5; /* le poids de la planche : elle revient toujours */
    let T = 0,
      M = MP,
      arret = 0;
    const S = [];
    for (const b of CORPS) {
      const s = Math.sin(-N.a),
        k = Math.cos(-N.a),
        dx = b.x - 180,
        dy = b.y - N.y,
        x = dx * k - dy * s,
        y = dx * s + dy * k; /* vu de la planche */
      if (Math.abs(x) < N.l + 3 && y < N.h && y > -34) {
        if (poseB(b)) (T += pese(b) * dx), (M += pese(b)), S.push(b);
      } else if (Math.abs(x) < N.l + b.R + 4 && coince(b, 0)) arret = 1;
    }
    const a0 = N.a,
      f = 3.4 * (T / (M * N.h) - (N.a * MP) / M);
    N.w += (f - 1.5 * N.w + (CALME ? 0 : 0.012 * Math.sin(X.E().t * 1.7))) * dt;
    if (arret) N.w *= Math.max(0, 1 - 14 * dt);
    N.w = cl(N.w, -0.42, 0.42);
    let a = cl(N.a + N.w * dt, -0.3, 0.3);
    if (Math.abs(a) === 0.3) N.w *= 0.4;
    if (Math.abs(N.w) < 0.004 && Math.abs(f) < 0.03) return;
    N.a = a;
    tendN();
    const d = a - a0,
      co = Math.cos(d),
      si = Math.sin(d);
    for (const b of S) {
      const dx = b.x - 180,
        dy = b.y - N.y,
        x = 180 + dx * co - dy * si,
        y = N.y + dx * si + dy * co;
      if (b.dort && Math.abs(a) > 0.1) reveille(b);
      if (b.lx !== undefined) (b.lx += x - b.x), (b.ly += y - b.y), (b.la += d);
      b.px += x - b.x;
      b.py += y - b.y;
      b.x = x;
      b.y = y;
      b.a += d;
      place(b);
    }
    for (const b of CORPS) if (b.dort && Math.abs(d) > 1e-4 && !S.includes(b) && Math.abs(b.x - 180) < N.l + b.R + 8 && b.y < N.y + N.h + b.R + 16 && coince(b, 0)) reveille(b);
  };
  const NN = 10, /* du bas vers le nœud, une corde puis l'autre */
    placeN = (i) => {
      const s = i % 2 ? 1 : -1,
        q = (Math.floor(i / 2) + 0.7) / (NN / 2 + 0.6);
      return pointN(s * (NACELLE.l - 9) * (1 - q), NACELLE.h * (1 - q));
    },
    balancoire = {
      ...enFleurs(NN, placeN, "Chaque fusion fait fleurir les cordes."),
      cherche: (x, y) => {
        const E = X.E(),
          pres = Math.abs(x - 180) < NACELLE.l && Math.abs(y - NACELLE.y - NACELLE.h - 4) < 12 && !CORPS.some((b) => Math.hypot(b.x - x, b.y - y) < b.R * 0.8);
        return pres || Math.hypot(x - ICI()[0], y - ICI()[1]) < 34 ? () => ((E.saut = 0.8), montre(...placeN(Math.min(NN - 1, E.fl.n)), "Chaque fusion fait fleurir les cordes.")) : null;
      },
      zeni: () => [...ICI(), 0, 0],
      fond() {
        const { h, l } = NACELLE,
          y0 = NACELLE.y,
          corde = (P, w = 3.6) => {
            trait(c, P, w, "#b98d5e");
            trait(c, P, w * 0.45, "#efd3a0");
          };
        /* la grande corde : deux tours sur la grosse branche, puis le nœud d'où partent les deux autres */
        corde([180, BRANCHE.y - 4, 180, (BRANCHE.y + y0) / 2, 180, y0]);
        for (const d of [-5, 0]) trait(c, [180 + d - 1, BRANCHE.y - 12, 180 + d + 3, BRANCHE.y - 4, 180 + d + 4, BRANCHE.y + 4], 3.6, d ? "#d9bb85" : "#efd3a0");
        for (const s of [-1, 1]) corde([180, y0, ...pointN((s * (l - 9)) / 2, h / 2), ...pointN(s * (l - 9), h)], 3.2);
        rond(c, 180, y0, 5);
        c.fillStyle = "#c99f68";
        c.fill();
        trait(c, [176.6, y0 - 1.6, 180, y0 + 0.6, 183.4, y0 - 1.6], 1.5, "#f3dcae");
        /* la planche, et sous elle le bout noué de chaque corde */
        c.save();
        c.translate(180, y0);
        c.rotate(NACELLE.a);
        for (const s of [-1, 1]) {
          trait(c, [s * (l - 9), h + 8, s * (l - 9), h + 10, s * (l - 9), h + 13], 3.2, "#b98d5e");
          rond(c, s * (l - 9), h + 12.4, 3.4);
          c.fillStyle = "#d9bb85";
          c.fill();
        }
        c.beginPath();
        c.roundRect(-l, h - 0.6, 2 * l, 10, 4);
        c.fillStyle = deg(c, h, h + 10, "#dcae74", "#9c6b45");
        c.fill();
        trait(c, [-l + 6, h + 2.6, 0, h + 2.2, l - 6, h + 2.6], 1.5, "rgba(255,240,206,.6)");
        trait(c, [-l + 16, h + 6.4, -4, h + 6, l - 24, h + 6.6], 0.9, "rgba(90,54,36,.35)");
        for (const s of [-1, 1]) trait(c, [s * (l - 9) - 3, h + 0.6, s * (l - 9), h + 5, s * (l - 9) + 3, h + 9], 2.6, "#efd3a0");
        c.restore();
        if (SAI.neige) trait(c, [...pointN(-l + 5, h - 1), ...pointN(0, h - 1.4), ...pointN(l - 5, h - 1)], 2.6, "#ffffff");
        this.fleurs(8.2);
      },
      devant() {
        vedetteIci(X.E().fini);
        this.lumieres();
      },
    };
  const vrai = (o, R) => ({ ...o, neuve() {
    R.a = R.w = 0;
    X.scene === 33 ? tendR() : tendN();
    o.neuve.call(this);
  } });
  return { 33: vrai(rameau, RAMEAU), 34: vrai(balancoire, NACELLE) };
}
