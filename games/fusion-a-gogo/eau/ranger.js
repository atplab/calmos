/* Réunir : la bulle (ou le moulin du verger) est pleine, une vague passe, et trois paires au plus se rejoignent, les plus petites d'abord.
   Le second objet est porté devant la pile jusqu'à son pareil, puis ils fusionnent. Il ne traverse ni la roche, ni une branche, ni une
   planche : sans chemin libre, la paire reste où elle est. Ces fusions-là ne remplissent pas la bulle. */
const TRAJET = 0.95; /* la durée d'un trajet */
const rangeur = (X) => {
  let R = null; /* { t, L: [{ A, B, t0, P: [x, y, cx, cy], u }] } */
  const libre = (x, y, r) => {
    for (const M of [PAROIS, OBST])
      for (const [x1, y1, x2, y2] of M) {
        const ux = x2 - x1,
          uy = y2 - y1,
          t = cl(((x - x1) * ux + (y - y1) * uy) / (ux * ux + uy * uy || 1));
        if (Math.hypot(x - x1 - ux * t, y - y1 - uy * t) < r) return false;
      }
    return true;
  };
  const point = ([x, y, cx, cy], A, u) => {
    const v = 1 - u;
    return [v * v * x + 2 * u * v * cx + u * u * A.x, v * v * y + 2 * u * v * cy + u * u * A.y];
  };
  /* une courbe douce, bombée vers l'espace libre ; la première qui passe */
  const chemin = (A, B) => {
    const mx = (A.x + B.x) / 2,
      my = (A.y + B.y) / 2,
      d = Math.hypot(A.x - B.x, A.y - B.y);
    for (const h of [0.35 * d + 26, 0.75 * d + 50, 0.12 * d, d + 100, -0.3 * d])
      for (const l of [0, 60, -60]) {
        const P = [B.x, B.y, cl(mx + l, 24 + B.R, 336 - B.R), my - MONDE.sens * h];
        let ok = 1;
        for (let i = 1; i < 24 && ok; i++) {
          const u = i / 24,
            [x, y] = point(P, A, u);
          ok = (y - X.yL()) * MONDE.sens > 40 && libre(x, y, B.R * (u < 0.12 || u > 0.88 ? 0.75 : 0.96));
        }
        if (ok) return P;
      }
    return null;
  };
  const paires = () => {
    const C = CORPS.filter((b) => b.k < 9 && b.fz === undefined && !b.part && !b.passe && !b.mort && !b.nait && b.age > 0.8),
      T = [],
      L = [],
      pris = new Set();
    for (const A of C)
      for (const B of C)
        if (A.id < B.id && A.k === B.k) T.push([A.k * 1000 + Math.hypot(A.x - B.x, A.y - B.y), A, B]);
    T.sort((a, b) => a[0] - b[0]);
    for (const [, p, q] of T) {
      /* un gros seulement s'il n'y a rien de plus petit */
      if (pris.has(p) || pris.has(q) || (p.k > 5 && L.length)) continue;
      /* c'est le plus dégagé des deux qui voyage */
      const [A, B] = (p.y - q.y) * MONDE.sens > 0 ? [p, q] : [q, p];
      const P = chemin(A, B);
      if (!P && !chemin(B, A)) continue;
      L.push(P ? { A, B } : { A: B, B: A });
      pris.add(p).add(q);
      if (L.length === 3) break;
    }
    return L;
  };
  const rend = (o) => {
    o.A.rg = o.B.rg = 0;
    o.B.passe = 0;
    if (CORPS.includes(o.B)) reveille(o.B), reveilleAutour(o.B.x, o.B.y, 50);
    o.fait = 1;
  };
  return {
    actif: () => !!R,
    lance() {
      const L = paires();
      if (!L.length) return 0;
      L.forEach((o, i) => ((o.t0 = 0.4 + i * 0.62), (o.A.rg = o.B.rg = 1)));
      R = { t: 0, L, n: 0 };
      return L.length;
    },
    avance(dt) {
      if (!R) return;
      const E = X.E();
      R.t += dt;
      for (const o of R.L) {
        if (o.fait || R.t < o.t0) continue;
        const { A, B } = o;
        if (E.fini || A.mort || B.mort || A.part || !CORPS.includes(A) || !CORPS.includes(B)) {
          rend(o);
          continue;
        }
        if (!o.P) {
          o.P = chemin(A, B);
          if (!o.P) {
            rend(o);
            continue;
          }
          B.passe = 1;
          CORPS.splice(CORPS.indexOf(B), 1);
          CORPS.push(B);
          reveilleAutour(B.x, B.y, 60);
          A.joie = B.joie = 1;
          Bruit.note(3 + R.n, 0.045);
        }
        const u = cl((R.t - o.t0) / TRAJET),
          d = Math.hypot(o.P[0] - A.x, o.P[1] - A.y),
          fin = 1 - cl(((A.R + B.R) * 0.5) / Math.max(d, 1), 0, 0.6), /* il s'arrête contre lui, pas dessus */
          [x, y] = point(o.P, A, doux(u) * fin);
        o.u = u;
        B.x = B.px = x;
        B.y = B.py = y;
        B.vx = B.vy = 0;
        B.dort = false;
        B.repos = 0;
        place(B);
        if (u >= 1) {
          rend(o);
          reveille(A);
          R.n++;
          X.fusionne(A, B, R.n);
        }
      }
      if (R.L.every((o) => o.fait)) R = null;
    },
    /* il voyage dans une bulle, ou dans un souffle de vent au verger ; son pareil luit un peu en l'attendant */
    dessous(c) {
      if (!R) return;
      for (const o of R.L) if (!o.fait) halo(c, o.A.x, o.A.y, o.A.R * 1.9, OBJ[o.A.k].lueur, 0.75 * cl(R.t * 3));
    },
    dessus(c, t, jardin) {
      if (!R) return;
      for (const { B, u, fait } of R.L) {
        if (fait || u === undefined) continue;
        const a = cl(Math.sin(u * PI) * 2.2),
          r = B.R + 6;
        if (!jardin) {
          bulle(c, B.x, B.y, r, a);
          continue;
        }
        c.lineCap = "round";
        for (let i = 0; i < 2; i++)
          for (let k = 0; k < 7; k++) {
            const w = t * 5 + i * PI - k * 0.2;
            c.beginPath();
            c.arc(B.x, B.y, r + 1 + k * 0.5, w - 0.22, w);
            c.lineWidth = 3.4 - k * 0.36;
            c.strokeStyle = `rgba(255,255,255,${0.8 * a * (1 - k / 7.5)})`;
            c.stroke();
          }
      }
    },
  };
};
