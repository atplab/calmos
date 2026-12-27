/* Aventure, la matière « Lueurs » : une mer sombre où ce qui vit éclaire. Des rayons descendent de la surface, et l'eau
   change de couleur avec la profondeur. */
const O3 = (p) => p.o || [p.a2, p.a, p.b];
const sat = (h, k) => {
  const v = rgb(h),
    m = (v[0] + v[1] + v[2]) / 3;
  return `rgb(${v.map((q) => Math.round(cl(m + (q - m) * k, 0, 255))).join(",")})`;
};
const _cau = []; /* reflets de la surface */
/* un rayon, du haut vers le bas : [r, v, b, a] déjà multipliés par leur opacité */
const RL = 96,
  rayon = (col) => {
    const A = [
        [0, clair(col, 0.35), 0.95],
        [0.16, clair(col, 0.12), 0.7],
        [0.5, col, 0.3],
        [0.8, col, 0.09],
        [1, col, 0],
      ],
      D = new Float32Array((RL + 1) * 4);
    let j = 0;
    for (let i = 0; i <= RL; i++) {
      const u = i / RL;
      while (j < 3 && u > A[j + 1][0]) j++;
      const a = A[j],
        b = A[j + 1],
        k = (u - a[0]) / (b[0] - a[0]),
        x = rgb(a[1]),
        y = rgb(b[1]),
        o = lerp(a[2], b[2], k);
      for (let n = 0; n < 3; n++) D[i * 4 + n] = (lerp(x[n], y[n], k) / 255) * o;
      D[i * 4 + 3] = o;
    }
    return D;
  };
/* tous les rayons d'un coup : une colonne tous les 5 points, posée ensuite en une seule image étirée.
   Avant, c'était 240 bandes fondues une à une sur tout l'écran, les trois quarts du temps de chaque image. */
const RK = 0.24; /* leur biais */
function rayons(E, L, W, H, zz, C, t, camY) {
  const pas = W / 80,
    nx = Math.ceil((W + H * RK) / pas) + 2,
    ny = 72,
    h1 = H * 0.97;
  if (!E.ray || E.ray.width !== nx) {
    E.ray = document.createElement("canvas");
    E.ray.width = nx;
    E.ray.height = ny;
    E.rc = E.ray.getContext("2d", {
      willReadFrequently: true,
    });
    E.rd = E.rc.createImageData(nx, ny);
    E.rf = new Float32Array(nx * ny * 4);
  }
  const Q = E.rf,
    D = E.rd.data;
  Q.fill(0);
  for (let i = 0; i < 3; i++) {
    const lut = rayon(C[i]),
      dx = camY * 0.012 * (i + 1),
      kf = [0.62, 0.6, 0.4][i];
    for (let x = 0; x < nx; x++) {
      const u = (L + (x - 0.5) * pas) / zz + i * 137 + dx,
        a = cl(
          Math.pow(
            cl(0.5 + 0.34 * Math.sin(u * 0.021 + i * 2 + t * 0.13) + 0.26 * Math.sin(u * 0.052 - t * 0.19 + i * 3) + 0.12 * Math.sin(u * 0.117 + t * 0.3)),
            2.1,
          ) * kf,
        );
      if (a < 0.008) continue;
      const h = H * (0.62 + 0.34 * Math.sin(u * 0.017 + i * 1.7 + t * 0.07));
      for (let y = 0; y < ny; y++) {
        const v = (((y + 0.5) / ny) * h1) / h;
        if (v >= 1) break;
        const m = v * RL,
          b = m | 0,
          k = m - b,
          q = (y * nx + x) * 4;
        for (let n = 0; n < 4; n++) {
          const s = (lut[b * 4 + n] * (1 - k) + lut[b * 4 + 4 + n] * k) * a;
          Q[q + n] += s - s * Q[q + n];
        }
      }
    }
  }
  for (let q = 0; q < Q.length; q += 4) {
    const a = Q[q + 3];
    if (a <= 0.002) {
      D[q + 3] = 0;
      continue;
    }
    const k = 255 / a;
    D[q] = Q[q] * k;
    D[q + 1] = Q[q + 1] * k;
    D[q + 2] = Q[q + 2] * k;
    D[q + 3] = a * 255;
  }
  E.rc.putImageData(E.rd, 0, 0);
  E.w = pas * nx;
  E.x = L - pas;
  E.h = h1;
}
/* reflets de la surface : un motif d'eau qui se répète, calculé une seule fois */
const caustique = (n) => {
  if (_cau[n]) return _cau[n];
  const S = 150,
    q = toile(S, S),
    k = q.getContext("2d"),
    D = k.createImageData(S, S),
    T0 = [2.6, 5.4][n];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const px = (((x / S) * TAU) % TAU) - 250,
        py = (((y / S) * TAU) % TAU) - 250;
      let ix = px,
        iy = py,
        c = 1;
      for (let j = 0; j < 5; j++) {
        const t = T0 * (1 - 3.5 / (j + 1)),
          a = px + Math.cos(t - ix) + Math.sin(t + iy),
          b = py + Math.sin(t - iy) + Math.cos(t + ix);
        ix = a;
        iy = b;
        c += 1 / Math.hypot(px / (Math.sin(ix + t) / 0.005), py / (Math.cos(iy + t) / 0.005));
      }
      c = 1.17 - Math.pow(c / 5, 1.4);
      const i = (y * S + x) * 4;
      D.data[i] = D.data[i + 1] = D.data[i + 2] = 255;
      D.data[i + 3] = 255 * cl(Math.pow(Math.abs(c), 7) * 1.25);
    }
  k.putImageData(D, 0, 0);
  return (_cau[n] = q);
};
function reflets(E, W, h, col, t, dy) {
  const R = 3,
    w = Math.ceil(W / R),
    hh = Math.ceil(h / R);
  if (!E.ref || E.ref.width !== w || E.ref.height !== hh) E.ref = toile(w, hh);
  const k = E.ref.getContext("2d");
  k.setTransform(1, 0, 0, 1, 0, 0);
  k.globalCompositeOperation = "source-over";
  k.globalAlpha = 1;
  k.clearRect(0, 0, w, hh);
  k.globalAlpha = 0.8;
  for (const n of [0, 1]) {
    const sx = n ? 0.62 : 0.86,
      sy = n ? 0.3 : 0.42,
      S = 150,
      X = ((n ? -1 : 1) * t * 5) % (S * sx),
      Y = (t * (n ? 3 : 2) - dy * 0.1) % (S * sy);
    for (let y = Y - S * sy; y < hh; y += S * sy) for (let x = X - S * sx; x < w; x += S * sx) k.drawImage(caustique(n), x, y, S * sx + 0.5, S * sy + 0.5);
  }
  k.globalAlpha = 1;
  k.globalCompositeOperation = "destination-in";
  const g = k.createLinearGradient(0, 0, 0, hh);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.35, "rgba(0,0,0,.55)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  k.fillStyle = g;
  k.fillRect(0, 0, w, hh);
  k.globalCompositeOperation = "source-in";
  k.fillStyle = col;
  k.fillRect(0, 0, w, hh);
}
/* vers quelle nuit le décor s'enfonce : le bleu profond, sauf sur la carte, où chaque chapitre a la sienne (carte-decors.js).
   T = la teinte des choses, P = le bas d'une forme, M = les parois */
const PROF0 = { T: ["#141a5c", 0.5], P: ["#10134e", 0.72], M: ["#070c38", 0.3], W: ["#070d3a", 0.3] };
let PROF = PROF0;
MATIERES.lueurs = {
  pal(p) {
    const o = O3(p),
      m = sat(mix(o[1], p.t, 0.45), 1.3);
    return {
      t: mix(sat(p.t, 1.2), mix(o[2], "#1a2a9a", 0.35), 0.52),
      b: mix(sat(p.b, 1.15), "#080f42", 0.62),
      r: mix(o[2], "#0b1246", 0.42),
      m,
      n: sat(mix(o[0], "#8feaff", 0.72), 1.3),
      a: p.a,
      a2: p.a2,
      v: p.v,
    };
  },
  ciel: ["#1b2a78", "#e08aa6"],
  /* la teinte d'une couleur : le décor (DEC) s'enfonce dans le bleu, ce qui se joue reste clair */
  T: (h) => (DEC ? mix(sat(h, 1.15), ...PROF.T) : mix(sat(h, 1.1), "#ffffff", 0.05)),
  /* remplir le tracé en cours */
  P(c, col, y0, y1, o) {
    const e = teinter(col);
    c.fillStyle = y0 !== y1 ? deg(c, y0, y1, DEC ? e : clair(e, 0.2), DEC ? mix(e, ...PROF.P) : mix(e, "#10134e", 0.3)) : e;
    c.fill();
    if (o.nr || DEC) return;
    c.lineWidth = 1.4;
    c.strokeStyle = al(clair(col, 0.7), 0.7);
    c.stroke();
  },
  paroi(c, col, i, B) {
    const g = c.createLinearGradient(B.bord, 0, B.bord + B.d * B.w * 1.5, 0);
    g.addColorStop(0, mix(col, ...PROF.W));
    g.addColorStop(1, mix(col, "#7fd8ff", [0.1, 0.07, 0.04][i]));
    c.fillStyle = g;
    c.fill();
  },
  mur: (pal, i) => mix(mix(pal.t, pal.m, 0.22), mix(pal.b, ...PROF.M), [0.4, 0.72, 0.98][i]),
  /* une eau peinte une seule fois, dans une petite image ou au fond de la page ; celle qui bouge est dans mer.js */
  eau(c, V, p, t, camY, S) {
    this.fond(c, V, p, t, camY, S, {});
  },
  fond(c, V, p, t, camY, S, E, fd = 1 - 0.35 * cl(camY / (V.H * 9))) {
    const { L, R, H } = V,
      W = R - L,
      z = W / 400,
      zz = Math.max(0.45, Math.min(1, z)),
      g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mix(p.t, p.n, 0.2));
    g.addColorStop(0.35, p.t);
    g.addColorStop(1, p.b);
    c.fillStyle = g;
    c.fillRect(L, 0, W, H);
    halo(c, S.x, S.y, 350 * zz, p.m, 0.5);
    /* des reliefs au loin, de plus en plus pâles : la profondeur */
    for (let i = 0; i < 2; i++) {
      const per = H * 1.7,
        y0 = (((H * (0.62 + i * 0.3) - camY * (0.07 + i * 0.07)) % per) + per) % per,
        f = (x) => y0 + (Math.sin((x * 0.0105) / zz + i * 2.4) * 34 + Math.sin((x * 0.026) / zz + i * 5) * 14 + Math.sin((x * 0.07) / zz + i) * 4) * zz,
        e = mix(p.t, p.b, 0.45 + i * 0.35);
      c.beginPath();
      c.moveTo(L, H + 400);
      for (let x = L; x <= R + 10; x += 10 * zz) c.lineTo(x, f(x));
      c.lineTo(R + 10, H + 400);
      c.closePath();
      const q = c.createLinearGradient(0, y0 - 46 * zz, 0, y0 + 260 * zz);
      q.addColorStop(0, al(e, 0.72));
      q.addColorStop(0.4, al(e, 0.34));
      q.addColorStop(1, al(e, 0));
      c.fillStyle = q;
      c.fill();
    }
    /* les rayons tombent de la surface, un peu de biais */
    rayons(E, L, W, H, zz, [p.n, p.m, "#9fe9ff"], t, camY);
    if (!V.mini) reflets(E, W, H * 0.42, clair(p.n, 0.35), t, camY);
    c.save();
    c.globalCompositeOperation = "screen";
    c.imageSmoothingEnabled = true;
    c.globalAlpha = fd;
    c.transform(1, 0, -RK, 1, 0, 0);
    c.drawImage(E.ray, E.x, -6, E.w, E.h);
    c.transform(1, 0, RK, 1, 0, 0);
    if (!V.mini) {
      c.globalAlpha = 0.5 * fd;
      c.drawImage(E.ref, L, 0, W, H * 0.42);
    }
    c.restore();
  },
  brins(c, S, B, col) {
    c.lineCap = "round";
    const e = teinter(col);
    for (const s of S) {
      c.strokeStyle = DEC ? mix(e, PROF.P[0], 0.22) : fonce(e, 0.22);
      c.lineWidth = s[4];
      c.beginPath();
      c.moveTo(s[0], s[1]);
      c.lineTo(s[2], s[3]);
      c.stroke();
    }
    c.strokeStyle = al(clair(col, 0.35), 0.5);
    for (const s of S) {
      const o = -s[4] * 0.16;
      c.lineWidth = Math.max(0.7, s[4] * 0.18);
      c.beginPath();
      c.moveTo(s[0] + o, s[1] + o);
      c.lineTo(s[2] + o, s[3] + o);
      c.stroke();
    }
    for (const s of B) {
      halo(c, s[0], s[1], Math.max(7, s[2] * 4), col, 0.85);
      rond(c, s[0], s[1], s[2] * 0.44);
      c.fillStyle = clair(col, 0.72);
      c.fill();
    }
  },
};
matiere("lueurs");
