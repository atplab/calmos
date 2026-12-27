/* Aventure, les pièces communes des jeux : anneaux, faisceaux, yeux, geste « garder le doigt posé »… */
/* ---------- morceaux partagés ---------- */
const _anl = new Map();
function anneau(c, x, y, r, w, a, g, col, vie = 0) {
  c.lineCap = "round";
  const A = a + g + w / 2 / r,
    B = a - g - w / 2 / r + TAU,
    e = teinter(col);
  if (ST === "laine") {
    /* le gros fil et ses mille petits poils : peints une seule fois, puis tournés */
    const m = r + w + 6,
      cle = [r, w, g.toFixed(3), e, K.toFixed(2)].join();
    let q = _anl.get(cle);
    if (!q) {
      if (_anl.size > 8) _anl.clear();
      q = toile(2 * m * K, 2 * m * K);
      const k = q.getContext("2d");
      k.scale(K, K);
      k.translate(m, m);
      k.lineCap = "round";
      k.beginPath();
      k.arc(0, 0, r, A - a, B - a);
      fil(k, e, w);
      _anl.set(cle, q);
    }
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.drawImage(q, -m, -m, 2 * m, 2 * m);
    c.restore();
  }
  const tr = (R, l, s) => {
    c.beginPath();
    c.arc(x, y, R, A, B);
    c.lineWidth = l;
    c.strokeStyle = s;
    c.stroke();
  };
  if (ST !== "laine") {
    tr(r, w + 2.4, "rgba(255,255,255,.8)");
    sansOmbre(c);
    tr(r, w - 1, e);
    tr(r + w * 0.16, w * 0.3, al(clair(e, 0.5), 0.55));
  }
  const n = Math.max(5, Math.round(r / 13));
  for (let i = 1; i < n; i++) {
    const q = lerp(A, B, i / n),
      u = x + Math.cos(q) * r,
      v = y + Math.sin(q) * r;
    if (vie > 0.05) halo(c, u, v, w * 0.75, "#ffe39a", vie * 0.8);
    rond(c, u, v, w * 0.11);
    c.fillStyle = mix(clair(col, 0.45), "#ffe39a", vie);
    c.fill();
  }
}
function faisceau(c, x, y, a, l, r0 = 14) {
  const w = 0.19;
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(r0, -5);
  c.lineTo(l, -Math.max(7, l * w * 0.8));
  c.quadraticCurveTo(l + 6, 0, l, Math.max(7, l * w * 0.8));
  c.lineTo(r0, 5);
  c.closePath();
  {
    const g = c.createLinearGradient(0, 0, l, 0);
    g.addColorStop(0, "rgba(255,238,170,.75)");
    g.addColorStop(1, "rgba(255,238,170,.22)");
    c.fillStyle = g;
  }
  c.fill();
  c.restore();
}
function onde(c, x0, x1, y0, A, l, col, w, bris = 0, t = 0) {
  c.beginPath();
  for (let x = x0; x <= x1; x += 3) {
    const k = cl((x - x0) / 26),
      y = y0 - Math.sin(((x - x0) * TAU) / l) * A * k - (bris ? Math.sin(x * 0.9 + t * 30) * bris : 0);
    c[x === x0 ? "moveTo" : "lineTo"](x, y);
  }
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = al(vif(col), 0.22);
  c.lineWidth = w * 3;
  c.stroke();
  c.strokeStyle = vif(col);
  c.lineWidth = w;
  c.stroke();
  sansOmbre(c);
}
function perle(c, x, y, r, col = "#fff4e4", tenue = 0) {
  halo(c, x, y, r * (2.6 + tenue), "#ffffff", 0.5 + tenue * 0.4);
  rond(c, x, y, r);
  c.fillStyle = vif(col);
  c.fill();
  sansOmbre(c);
  c.fillStyle = "rgba(255,255,255,.85)";
  ell(c, x - r * 0.3, y - r * 0.35, r * 0.28, r * 0.18, -0.6);
  c.fill();
}
const FX = () => {
  let l = [];
  return {
    pop(x, y, n = 8, v = 60, r = 5) {
      for (let i = 0; i < n; i++) {
        const a = rnd(x + i) * TAU,
          q = v * (0.4 + rnd(y + i * 3));
        l.push({
          x,
          y,
          vx: Math.cos(a) * q,
          vy: Math.sin(a) * q - 14,
          r: r * (0.4 + rnd(i * 5 + x) * 0.8),
          t: 0,
          d: 0.7 + rnd(i) * 0.7,
        });
      }
    },
    maj(dt) {
      for (const p of l) {
        p.t += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 1 - dt * 2;
        p.vy = p.vy * (1 - dt * 2) - 26 * dt;
      }
      l = l.filter((p) => p.t < p.d);
    },
    dessin(c) {
      if (SOLIDE) return;
      for (const p of l) bulle(c, p.x, p.y, p.r, 1 - p.t / p.d);
    },
  };
};
const yeux = (c, x, y, e, r, k = 1) => {
  for (const s of [-1, 1]) {
    if (k > 0.5) {
      rond(c, x + s * e, y, r);
      c.fillStyle = "#1b2a49";
      c.fill();
      rond(c, x + s * e + r * 0.35, y - r * 0.35, r * 0.34);
      c.fillStyle = "#fff";
      c.fill();
    } else {
      c.beginPath();
      c.arc(x + s * e, y - r * 0.4, r, 0.25, PI - 0.25);
      c.strokeStyle = "#1b2a49";
      c.lineWidth = r * 0.5;
      c.lineCap = "round";
      c.stroke();
    }
  }
};
const sourire = (c, x, y, w) => {
  c.beginPath();
  c.arc(x, y - w * 0.5, w, 0.5, PI - 0.5);
  c.strokeStyle = "#1b2a49";
  c.lineWidth = w * 0.28;
  c.lineCap = "round";
  c.stroke();
};

/* la montée d'un gardien, de 0 (calme) à 1 (au plus fort) : maj(dt, but, g, t) la mène doucement vers « but », et en tire
   g.monte (le lieu, l'eau et la musique la suivent) et g.cam (la caméra s'approche, et respire au rythme du gardien) */
const Montee = (x, y, zoom = 0.085) => {
  let v = 0,
    b = 0;
  return {
    get v() {
      return v;
    },
    /* un battement du gardien, de 0 à 1 */
    get coup() {
      const u = b % 1;
      return CALME ? 0 : Math.exp(-u * 5) * (1 - Math.exp(-u * 40)) * v;
    },
    maj(dt, but, g, t) {
      v = vers(v, but, but > v ? 2.2 : 1.3, dt);
      b += dt * (0.8 + 1.5 * v);
      g.monte = v;
      g.cam =
        CALME || v < 0.004 ? null : { x, y, z: 1 + zoom * v + 0.006 * this.coup, dx: Math.sin(t * 31) * 0.9 * v * v, dy: Math.cos(t * 27) * 0.8 * v * v };
    },
  };
};
/* des filets de lumière qui tournent autour d'un gardien, plus longs et plus nombreux quand il s'emballe */
function tourbillon(c, x, y, r0, v, tr, col) {
  if (v < 0.03) return;
  c.save();
  c.lineCap = "round";
  for (let k = 0; k < 2; k++) {
    c.beginPath();
    for (let i = k; i < 6 + 16 * v; i += 2) {
      const r = r0 + rnd(i + 3) * 175,
        a = tr * (0.16 + rnd(i) * 0.14) * (i % 3 ? 1 : -1) + rnd(i + 9) * TAU,
        l = (0.1 + 0.42 * v) * (0.6 + rnd(i + 5) * 0.6);
      c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      c.arc(x, y, r, a, a + l);
    }
    c.strokeStyle = al(k ? "#fff0d8" : col, (k ? 0.42 : 0.62) * v);
    c.lineWidth = k ? 1.4 + v : 2.4 + 2 * v;
    c.stroke();
  }
  c.restore();
}
/* « garder le doigt posé » : quand on relâche trop vite, une main montre aussitôt le geste entier.
   Elle se pose, reste, un cercle se remplit autour d'elle, puis elle se lève. Au quatrième clic court, une phrase le dit aussi. */
/* l'anneau autour de la main qui reste posée : il se remplit, puis il verdit et s'ouvre quand elle se lève */
const anneauTenu = (c, x, y, q, l) => {
  c.lineCap = "round";
  c.lineWidth = 9;
  c.strokeStyle = "rgba(20,24,74,.45)";
  rond(c, x, y, 52);
  c.stroke();
  c.lineWidth = 7;
  c.strokeStyle = l > 0 ? "#9ff2c4" : "#ffe08a";
  c.beginPath();
  c.arc(x, y, 52 + l, -PI / 2, -PI / 2 + TAU * Math.max(0.001, q));
  c.stroke();
};
/* une main d'aide qui reste posée de a à b, avec son anneau */
const tientK = (k, a, b) => ({ p: k > a && k < b ? 1 : 0, an: cl((k - a) / (b - a)), li: k >= b ? ((k - b) / (1 - b)) * 25 : 0 });
const Tenue = (mot, dur = 1.6) => {
  const A = 0.35,
    FIN = A + dur + 0.75;
  let d = 0,
    encore = false,
    courts = 0,
    tenu = 0,
    pos = null,
    tp = 0,
    pl = 0;
  return {
    get actif() {
      return d > 0;
    },
    get courts() {
      return courts;
    },
    montre() {
      if (d <= 0) d = 0.001;
      else encore = true;
    },
    bas(p) {
      pos = p || null;
      tenu = 0.0001;
    },
    bouge(p) {
      if (p) pos = p;
    },
    haut(court) {
      if (!tenu) return;
      tenu = 0;
      pos = null;
      if (court) {
        courts++;
        this.montre();
      } else courts = 0;
    },
    get duree() {
      return tenu;
    },
    mot: () => (courts >= 4 ? mot : ""),
    maj(dt) {
      tp = pl && tenu ? tp + dt : 0;
      if (tenu) {
        tenu += dt;
        if (tenu > 0.42) {
          d = 0;
          encore = false;
        }
      }
      if (d > 0) {
        d += dt;
        if (d > FIN) {
          d = encore ? 0.001 : 0;
          encore = false;
        }
      }
    },
    /* p : doigt posé, q : remplissage de 0 à 1, a : transparence */
    etat() {
      return {
        p: d > A && d < A + dur ? 1 : 0,
        q: cl((d - A) / dur),
        a: cl(Math.min(d * 5, (FIN - d) * 4)),
        lache: d > A + dur,
      };
    },
    main(c, x, y) {
      if (d <= 0) return;
      const e = this.etat();
      c.save();
      c.globalAlpha *= e.a;
      anneauTenu(c, x, y, e.q, e.lache ? (d - A - dur) * 34 : 0);
      doigt(c, x, y + (e.p ? 0 : 10), e.p, e.a);
      c.restore();
    },
    /* pendant qu'on maintient pour de vrai, le même cercle se remplit autour du doigt : plus large que lui, donc toujours visible.
       Plein, il devient vert et s'ouvre en ondes : on peut lâcher. trop : il vire à l'orange. */
    cercle(c, q, trop) {
      pl = q >= 1 ? 1 : 0;
      if (!tenu || !pos || pos.x == null) return;
      const r = 74,
        x = pos.x,
        y = pos.y,
        col = trop ? "#ff9f7c" : pl ? "#9ff2c4" : "#ffe08a",
        a = cl(tenu * 6);
      c.save();
      c.globalAlpha *= a;
      c.lineCap = "round";
      c.lineWidth = 13;
      c.strokeStyle = "rgba(20,24,74,.42)";
      rond(c, x, y, r);
      c.stroke();
      c.lineWidth = 8.5;
      c.strokeStyle = col;
      c.beginPath();
      c.arc(x, y, r, -PI / 2, -PI / 2 + TAU * cl(q, 0.001, 1));
      c.stroke();
      if (pl && !CALME)
        for (let i = 0; i < 2; i++) {
          const k = (tp * 0.95 + i * 0.5) % 1;
          if (tp < i * 0.5) continue;
          rond(c, x, y, r + 8 + k * 40);
          c.lineWidth = 5 * (1 - k);
          c.strokeStyle = al(col, 0.8 * (1 - k));
          c.stroke();
        }
      c.restore();
    },
  };
};
/* quelque chose qui arrive avec le niveau grandit au lieu de surgir */
const NAIT = (d = 0.45) => {
  let t0 = null;
  return (t) => {
    if (t0 === null) t0 = t;
    return doux((t - t0) / d);
  };
};
/* un rond qui se remplit autour du doigt : toujours plus large que lui, donc jamais caché dessous */
function rondPlein(c, x, y, r, q, a = 1, col = "#ffe08a") {
  if (a < 0.02) return;
  c.save();
  c.globalAlpha *= a;
  c.lineCap = "round";
  rond(c, x, y, r);
  c.lineWidth = 11;
  c.strokeStyle = "rgba(16,20,66,.62)";
  c.stroke();
  c.lineWidth = 1.6;
  c.strokeStyle = "rgba(255,255,255,.4)";
  rond(c, x, y, r + 6);
  c.stroke();
  if (q > 0.01) {
    c.lineWidth = 7;
    c.strokeStyle = col;
    c.beginPath();
    c.arc(x, y, r, -PI / 2, -PI / 2 + TAU * cl(q));
    c.stroke();
  }
  c.restore();
}
/* ---------- la lumière tranquille : le geste de « Chut », et celui qui rassure la Honte ----------
   Un seul geste : on l'amène devant quelqu'un, puis on ne la bouge plus. Elle est sous le doigt, et son rond se remplit autour de lui.
   Garder le doigt posé ou le lever, c'est pareil : elle reste où on l'a mise. */
const Veilleuse = (x, y) => {
  const N = 46;
  let but = null,
    ax = x,
    ay = y,
    mv = 0,
    ap = 0,
    qv = 0,
    ok = 0;
  return {
    x,
    y,
    v: 0,
    l: 0,
    vu: 0 /* le joueur l'a déjà menée quelque part */,
    vise(d) {
      but = { x: d.x, y: d.y };
      this.vu = 1;
    },
    /* un doigt posé tremble toujours un peu : on compte qu'elle bouge seulement quand elle quitte vraiment sa place */
    get calme() {
      return mv <= 0;
    },
    maj(dt, montre = 1, pres = 0, q = 0) {
      const x0 = this.x,
        y0 = this.y;
      if (but) {
        const dx = but.x - this.x,
          dy = but.y - this.y,
          l = Math.hypot(dx, dy),
          m = Math.min(l * (1 - Math.exp(-16 * dt)), 900 * dt);
        if (l > 0.01) {
          this.x += (dx / l) * m;
          this.y += (dy / l) * m;
        }
      }
      this.v = vers(this.v, Math.hypot(this.x - x0, this.y - y0) / Math.max(dt, 0.001), 14, dt);
      this.l = vers(this.l, montre, 4, dt);
      mv = Math.max(0, mv - dt);
      if (Math.hypot(this.x - ax, this.y - ay) > 13) {
        ax = this.x;
        ay = this.y;
        mv = 0.22;
      }
      ok = Math.max(0, ok - dt / 0.7);
      /* pres : devant quelqu'un qui attend ; q : où en est son courage */
      ap = vers(ap, pres ? 1 : 0, 9, dt);
      qv = vers(qv, pres ? q : 0, pres ? 14 : 8, dt);
    },
    /* réussi : le rond s'ouvre en une onde verte */
    bravo() {
      ok = 1;
    },
    dessin(c, t) {
      if (this.l < 0.02) return;
      c.save();
      c.globalAlpha *= this.l;
      halo(c, this.x, this.y, 92, "#ffe39a", 0.55);
      lueur(c, this.x, this.y, 15, "#ffe39a", 1);
      if (ap < 0.98) {
        c.lineWidth = 2.4;
        c.strokeStyle = `rgba(255,240,196,${0.6 * (1 - ap)})`;
        rond(c, this.x, this.y, 26 + (CALME ? 0 : Math.sin(t * 2.4) * 2.5));
        c.stroke();
      }
      rondPlein(c, this.x, this.y, N, qv, ap);
      if (ok > 0) {
        c.lineWidth = 6 * ok;
        c.strokeStyle = `rgba(159,242,196,${ok})`;
        rond(c, this.x, this.y, N + (1 - ok) * 46);
        c.stroke();
      }
      c.restore();
    },
    /* le rond pointillé qui montre où la poser */
    place(c, x, y, t, a) {
      if (a < 0.02) return;
      c.save();
      c.globalAlpha *= a * this.l;
      halo(c, x, y, 62, "#ffe39a", 0.3);
      c.setLineDash([8, 8]);
      c.lineDashOffset = CALME ? 0 : -t * 10;
      c.lineWidth = 3.4;
      c.strokeStyle = "#ffe9b0";
      rond(c, x, y, 34 + (CALME ? 0 : Math.sin(t * 3) * 1.6));
      c.stroke();
      c.restore();
    },
    /* la main la prend, la mène jusqu'au rond, puis reste là pendant qu'il se remplit */
    montre(k, x, y) {
      const u = doux((k - 0.1) / 0.36);
      return { x: lerp(this.x, x, u), y: lerp(this.y, y, u), p: k > 0.07 && k < 0.93 ? 1 : 0, q: k > 0.46 ? cl((k - 0.5) / 0.38) : null };
    },
  };
};
/* ---------- autour des pierres ----------
   Une petite grille qui sait par où on passe. Les pierres sont pleines, un muret aussi (ses pierres se touchent), et les bords de
   l'écran. but(x, y) refait la carte des distances jusqu'à ce point, en contournant ; d(x, y) = ce qu'il reste de chemin.
   ROC : des ronds {x, y, r} ; LIE : des paires de ronds reliés, entre lesquels on ne passe pas ; m = la marge à garder */
const Contour = (V, ROC, LIE, m, hors) => {
  const C = 10,
    X0 = V.L,
    W = Math.ceil((V.R - V.L) / C),
    HH = Math.ceil(V.H / C),
    INF = 1e9,
    /* de combien on est loin de la pierre la plus proche */
    loin = (x, y) => {
      if (hors && hors(x, y)) return -1;
      let d = Math.min(x - V.L, V.R - x) + 4;
      for (const q of ROC) d = Math.min(d, Math.hypot(x - q.x, y - q.y) - q.r);
      for (const [a, b] of LIE) {
        const vx = b.x - a.x,
          vy = b.y - a.y,
          u = cl(((x - a.x) * vx + (y - a.y) * vy) / (vx * vx + vy * vy || 1));
        d = Math.min(d, Math.hypot(x - a.x - vx * u, y - a.y - vy * u) - Math.min(a.r, b.r) * 0.86);
      }
      return d;
    },
    P = new Float32Array(W * HH) /* le prix d'une case : plus cher près des pierres, pour passer au milieu */,
    D = new Float32Array(W * HH).fill(INF),
    TAS = [];
  for (let j = 0; j < HH; j++)
    for (let i = 0; i < W; i++) {
      const l = loin(X0 + (i + 0.5) * C, (j + 0.5) * C);
      P[j * W + i] = l < m ? 0 : l < m + 26 ? 1 + (1 - (l - m) / 26) * 1.4 : 1;
    }
  const cas = (x, y) => cl(Math.floor(y / C), 0, HH - 1) * W + cl(Math.floor((x - X0) / C), 0, W - 1);
  let bx = null,
    by = 0;
  return {
    loin,
    libre: (x, y) => loin(x, y) >= m,
    /* un trait droit qui ne coupe aucune pierre */
    clair(x0, y0, x1, y1) {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4));
      for (let k = 1; k <= n; k++) if (loin(lerp(x0, x1, k / n), lerp(y0, y1, k / n)) < m) return false;
      return true;
    },
    but(x, y) {
      if (bx !== null && Math.hypot(x - bx, y - by) < 5) return;
      bx = x;
      by = y;
      D.fill(INF);
      let s = cas(x, y);
      /* le doigt est sur une pierre : on vise la case libre la plus proche */
      if (!P[s]) {
        let e = INF;
        for (let k = 0; k < P.length; k++)
          if (P[k]) {
            const d = Math.hypot(X0 + ((k % W) + 0.5) * C - x, (Math.floor(k / W) + 0.5) * C - y);
            if (d < e) {
              e = d;
              s = k;
            }
          }
      }
      for (const t of TAS) if (t) t.length = 0;
      D[s] = 0;
      (TAS[0] = TAS[0] || []).push(s);
      for (let n = 0; n < TAS.length; n++) {
        const T0 = TAS[n];
        if (!T0) continue;
        for (let h = 0; h < T0.length; h++) {
          const k = T0[h],
            d = D[k];
          if (Math.floor(d) !== n) continue;
          const i = k % W;
          for (let a = -1; a < 2; a++)
            for (let b = -1; b < 2; b++) {
              if ((!a && !b) || i + a < 0 || i + a >= W) continue;
              const e = k + a + b * W;
              if (e < 0 || e >= P.length || !P[e]) continue;
              if (a && b && (!P[k + a] || !P[k + b * W])) continue; /* pas de coin coupé */
              const c = d + (a && b ? 1.414 : 1) * P[e];
              if (c < D[e] - 0.001) {
                D[e] = c;
                const z = Math.floor(c);
                (TAS[z] = TAS[z] || []).push(e);
              }
            }
        }
      }
    },
    /* un peu plus loin sur le chemin : de quoi montrer où aller */
    suite(x, y, l) {
      for (let k = 0; k < l / 7; k++) {
        let m = this.d(x, y),
          X = x,
          Y = y;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU,
            d = this.d(x + Math.cos(a) * 7, y + Math.sin(a) * 7);
          if (d < m) {
            m = d;
            X = x + Math.cos(a) * 7;
            Y = y + Math.sin(a) * 7;
          }
        }
        if (X === x && Y === y) break;
        x = X;
        y = Y;
      }
      return { x, y };
    },
    /* entre les cases, on mélange : la distance descend sans marches */
    d(x, y) {
      const u = (x - X0) / C - 0.5,
        v = y / C - 0.5,
        i = Math.floor(u),
        j = Math.floor(v);
      let s = 0,
        w = 0;
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]) {
        const I = i + a,
          J = j + b;
        if (I < 0 || J < 0 || I >= W || J >= HH || D[J * W + I] >= INF) continue;
        const q = (a ? u - i : 1 - u + i) * (b ? v - j : 1 - v + j) + 0.001;
        s += D[J * W + I] * q;
        w += q;
      }
      return w ? (s / w) * C : INF;
    },
  };
};
/* une pousse de corail vers (X, Y), en contournant : elle part du bout le plus près du but par le vrai chemin, et ne traverse rien.
   N = ses nœuds, add(x, y, pa, deco) en ajoute un ; brins = jusqu'à combien de nœuds elle fait encore de petites branches */
function bourgeon(N, CH, X, Y, add, brins) {
  CH.but(X, Y);
  const L = N.filter((q) => !q.deco)
    .map((q) => [q, CH.d(q.x, q.y)])
    .sort((a, b) => a[1] - b[1]);
  if (!L.length || L[0][1] < 9) return null;
  let n = null,
    x = 0,
    y = 0;
  for (const [q, d0] of L.slice(0, 5)) {
    let m = 1e9;
    for (let i = 0; i < 16; i++) {
      const u = (i / 16) * TAU + Math.random() * 0.4,
        x1 = q.x + Math.cos(u) * 11,
        y1 = q.y + Math.sin(u) * 11,
        d = CH.d(x1, y1) + Math.random() * 5;
      if (d < m && d < d0 + 1 && CH.clair(q.x, q.y, x1, y1) && !N.some((e) => !e.deco && Math.hypot(e.x - x1, e.y - y1) < 6)) {
        m = d;
        n = q;
        x = x1;
        y = y1;
      }
    }
    if (n) break;
  }
  if (!n) return null;
  const tete = add(x, y, n);
  if (Math.random() < 0.3 && N.length < brins) {
    let d = tete,
      b = Math.atan2(y - n.y, x - n.x) + (Math.random() < 0.5 ? 1 : -1) * (0.8 + Math.random() * 0.4);
    for (let i = 0; i < 2 + Math.random() * 2; i++) {
      const x1 = d.x + Math.cos(b) * 9,
        y1 = d.y + Math.sin(b) * 9;
      if (CH.loin(x1, y1) < 4) break; /* une petite branche non plus ne traverse pas */
      d = add(x1, y1, d, 1);
      b += (Math.random() - 0.5) * 0.5 - Math.sign(Math.sin(b)) * 0.1;
    }
  }
  return tete;
}
/* ---------- glisser le long des branches ----------
   Zeni suit la tête d'un corail sans jamais sauter d'une branche à l'autre : il redescend jusqu'à la branche commune, puis remonte.
   Un nœud = { x, y, pa }. loin(x, y) = la distance à la pierre la plus proche : il se tient au-dessus du corail, ou de côté s'il n'y a pas la place */
const Glisse = (n0, loin, h = 33, r = 25) => {
  let R = [n0],
    x = n0.x,
    y = n0.y,
    ox = 0,
    oy = -h,
    se = 1;
  return {
    /* une nouvelle tête : si elle prolonge la route, on l'ajoute ; sinon, on refait la route par la branche commune */
    vers(n) {
      const f = R[R.length - 1];
      if (n === f) return;
      if (n.pa === f) return void R.push(n);
      const a = R[0],
        S = new Set();
      for (let q = a; q; q = q.pa) S.add(q);
      const B = [];
      let m = n;
      for (; m && !S.has(m); m = m.pa) B.push(m);
      const A = [];
      for (let q = a; q && q !== m; q = q.pa) A.push(q);
      R = [...A, m, ...B.reverse()].filter(Boolean);
    },
    maj(dt) {
      let l = Math.hypot(R[0].x - x, R[0].y - y);
      for (let i = 1; i < R.length; i++) l += Math.hypot(R[i].x - R[i - 1].x, R[i].y - R[i - 1].y);
      let p = Math.min(l, cl(l * 4.2, 60, 900) * dt);
      while (p > 0) {
        const q = R[0],
          d = Math.hypot(q.x - x, q.y - y);
        if (d <= p) {
          x = q.x;
          y = q.y;
          p -= d;
          if (R.length < 2) break;
          R.shift();
        } else {
          x += ((q.x - x) / d) * p;
          y += ((q.y - y) / d) * p;
          break;
        }
      }
      let bx = 0,
        by = -h,
        be = -1e9;
      if (loin)
        for (let i = 0; i < 9; i++) {
          const a = -PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (PI / 4) * (x > 200 ? -1 : 1),
            e = Math.min(0, loin(x + Math.cos(a) * h, y + Math.sin(a) * h) - r) - Math.ceil(i / 2) * 1.5;
          if (e > be + 0.01) {
            be = e;
            bx = Math.cos(a) * h;
            by = Math.sin(a) * h;
          }
        }
      ox = vers(ox, bx, 9, dt);
      oy = vers(oy, by, 9, dt);
      /* quand il file dans un passage étroit, il se serre contre le corail plutôt que de mordre sur la pierre */
      let s = 1;
      if (loin) {
        const m = Math.min(r - 4, loin(x, y));
        while (s > 0.05 && loin(x + ox * s, y + oy * s) < m) s -= 0.1;
      }
      se = s < se ? vers(se, s, 40, dt) : vers(se, s, 6, dt);
      return { x: x + ox * se, y: y + oy * se, l };
    },
    get route() {
      return R;
    },
  };
};

/* frotter : la main qui montre va et vient et laisse une trace de lumière ; un doigt posé sans bouger voit deux flèches de chaque côté de lui */
function Frotte() {
  const L = [];
  let im = 0,
    a = 0,
    p = null,
    d0 = null;
  return {
    /* k = le moment du geste (0 à 1), L1 = ce qui reste à caresser : elle frotte dessus, de l'un à l'autre */
    main(k, L1, am = 40) {
      if (!L1.length) return null;
      const n = Math.min(3, L1.length),
        u = cl((k - 0.12) / 0.76) * (n - 1),
        i = Math.min(n - 1, Math.floor(u)),
        A = L1[i],
        B = L1[Math.min(n - 1, i + 1)],
        w = (k - 0.1) * TAU * 3.4,
        q = { x: lerp(A.x, B.x, u - i) + Math.sin(w) * am, y: lerp(A.y, B.y, u - i) + Math.cos(w * 2) * 3 + 4, p: k > 0.08 && k < 0.92 ? 1 : 0 };
      if (q.p) L.push({ x: q.x, y: q.y, t: 0 });
      if (L.length > 40) L.shift();
      return q;
    },
    maj(dt, but) {
      for (const e of L) e.t += dt;
      while (L.length && L[0].t > 0.45) L.shift();
      im = but && d0 && Math.hypot(but.x - d0.x, but.y - d0.y) < 3 ? im + dt : 0;
      if (!but || im === 0) d0 = but && { x: but.x, y: but.y };
      if (but) p = { x: but.x, y: but.y };
      a = vers(a, im > 0.28 ? 1 : 0, 9, dt);
    },
    dessin(c, t) {
      c.lineCap = c.lineJoin = "round";
      for (let i = 1; i < L.length; i++) {
        const m = L[i - 1],
          n = L[i],
          k = 1 - n.t / 0.45;
        if (Math.hypot(m.x - n.x, m.y - n.y) > 70) continue;
        c.beginPath();
        c.moveTo(m.x, m.y);
        c.lineTo(n.x, n.y);
        c.lineWidth = 5 + 17 * k;
        c.strokeStyle = `rgba(255,240,196,${0.42 * k})`;
        c.stroke();
      }
      if (a < 0.02 || !p) return;
      const e = CALME ? 3 : 4 + 4 * Math.sin(t * 7);
      for (const s of [-1, 1])
        for (const [w, col] of [
          [10, "rgba(40,18,80,.45)"],
          [5.4, "#fff2c4"],
        ]) {
          c.beginPath();
          c.moveTo(p.x + s * (50 + e), p.y - 11);
          c.lineTo(p.x + s * (62 + e), p.y);
          c.lineTo(p.x + s * (50 + e), p.y + 11);
          c.lineWidth = w;
          c.globalAlpha = a;
          c.strokeStyle = col;
          c.stroke();
          c.globalAlpha = 1;
        }
    },
  };
}
/* « c'est ici » : un rond doré qui se détache de tout ce qu'il y a derrière, même clair */
function rondAppel(c, x, y, r, t, a = 1) {
  if (a < 0.02 || SOLIDE) return;
  const k = CALME ? 0.35 : (t * 0.9) % 1,
    b = CALME ? 0 : Math.sin(t * 4.2) * 2;
  c.save();
  c.globalAlpha *= a;
  halo(c, x, y, r * 1.5, "#ffe08a", 0.14);
  for (const [w, col] of [
    [11, "rgba(46,16,84,.5)"],
    [5.6, "#ffd75e"],
    [2, "#fffbe6"],
  ]) {
    rond(c, x, y, r + b);
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  }
  rond(c, x, y, r + b + k * 20);
  c.lineWidth = 3.4 * (1 - k);
  c.strokeStyle = `rgba(255,226,140,${0.8 * (1 - k)})`;
  c.stroke();
  c.restore();
}
