/* Aventure, le lointain de la marée : des pics de glace taillés dans la lumière, ou de vieilles colonnes debout dans la brume.
   Deux rangées, la plus lointaine plus pâle et plus lente. Chaque rangée est une longue bande qui se répète, peinte une seule fois,
   d'avance ; pendant qu'on joue, elle ne fait que glisser. */
class Lointain {
  constructor(V, H, p, colonnes) {
    Object.assign(this, { V, H, p, colonnes });
    const R = (r) => Math.min(V.k, r);
    /* k = sa vitesse, pas = la largeur d'un motif, n = combien avant de se répéter, a = sa force, z = une autre suite de hasards */
    this.L = colonnes
      ? [
          { k: 0.2, pas: 96, n: 6, w: 10, y: 0.56, m: 0.45, a: 0.4, z: 40, r: R(1.4) },
          { k: 0.32, pas: 118, n: 6, w: 17, y: 0.5, m: 0.3, a: 0.85, z: 0, r: R(2) },
        ]
      : [
          { k: 0.18, pas: 52, n: 12, y: 0.52, dy: 0.12, m: 0.2, a: 0.45, z: 30, r: R(1.4) },
          { k: 0.32, pas: 74, n: 9, y: 0.47, dy: 0.17, m: 0.36, a: 0.9, z: 0, r: R(2) },
        ];
    for (const b of this.L)
      Object.assign(b, { l: b.pas * b.n, h0: H * (colonnes ? b.y - 0.04 : b.y - 0.02), h: H * (colonnes ? 1 - b.y + 0.04 : 0.95 - b.y + 0.02), i: -1 });
  }
  /* un motif de plus ; vrai quand les deux bandes sont peintes */
  avance() {
    const b = this.L.find((b) => !b.ok);
    if (!b) return true;
    if (!b.im) b.im = toile(Math.ceil(b.l * b.r), Math.ceil(b.h * b.r));
    const c = b.im.getContext("2d"),
      H = this.H;
    c.setTransform(b.im.width / b.l, 0, 0, b.im.height / b.h, 0, (-b.h0 * b.im.height) / b.h);
    if (b.i <= b.n) {
      this.colonnes ? this.colonne(c, b, b.i) : this.pic(c, b, b.i);
      b.i++;
      return false;
    }
    /* le pied se perd dans l'eau */
    const f = c.createLinearGradient(0, H * (this.colonnes ? 0.62 : 0.6), 0, H * (this.colonnes ? 0.95 : 0.93));
    f.addColorStop(0, "#000");
    f.addColorStop(1, "rgba(0,0,0,0)");
    c.globalCompositeOperation = "destination-in";
    c.fillStyle = f;
    c.fillRect(0, b.h0, b.l, b.h);
    c.globalCompositeOperation = "source-over";
    b.ok = 1;
    return false;
  }
  dessine(c, d) {
    const V = this.V;
    for (const b of this.L) {
      if (!b.ok) while (!b.ok) this.avance();
      const a = c.globalAlpha;
      c.globalAlpha = a * b.a;
      /* posée sur un point entier de l'écran : deux bandes bout à bout, sans couture */
      let x = Math.floor((V.L + d * b.k) / b.l) * b.l - d * b.k;
      for (; x < V.R; x += b.l) {
        const x0 = Math.round(x * V.k) / V.k,
          x1 = Math.round((x + b.l) * V.k) / V.k;
        c.drawImage(b.im, x0, b.h0, x1 - x0, b.h);
      }
      c.globalAlpha = a;
    }
  }
  /* un pic : une face au soleil, une face dans l'ombre, des veines, un peu de givre au sommet */
  pic(q, b, n) {
    const { H, p } = this,
      { pas, z } = b,
      N = (i) => ((i % b.n) + b.n) % b.n,
      m = N(n),
      x = n * pas,
      x1 = x + pas,
      b0 = H * (0.72 + 0.05 * rnd(m + z)),
      b1 = H * (0.72 + 0.05 * rnd(N(n + 1) + z)),
      sx = x + pas * (0.36 + 0.2 * rnd(m + 9 + z)),
      sy = H * (b.y + b.dy * rnd(m + 4 + z)),
      e = mix(p.t, p.b, b.m),
      cx = sx + pas * 0.1 * (rnd(m + 2) - 0.2),
      face = (L, u, v) => {
        facettes(q, L);
        const g = q.createLinearGradient(0, sy, 0, H * 0.96);
        g.addColorStop(0, u);
        g.addColorStop(0.5, v);
        g.addColorStop(1, al(v, 0));
        q.fillStyle = g;
        q.fill();
      },
      tout = [
        [x, b0],
        [sx, sy],
        [x1, b1],
        [x1, H],
        [x, H],
      ];
    face(tout, mix(e, "#a8e0fb", 0.3), e);
    face(
      [
        [x, b0],
        [sx, sy],
        [cx - pas * 0.02, lerp(sy, b0, 0.55)],
        [cx - pas * 0.1, H],
        [x, H],
      ],
      mix(e, "#d6f4ff", 0.5),
      mix(e, "#a8e0fb", 0.22),
    );
    face(
      [
        [sx, sy],
        [x1, b1],
        [x1, H],
        [cx + pas * 0.16, H],
        [cx + pas * 0.06, lerp(sy, b1, 0.5)],
      ],
      mix(e, "#1c4ea8", 0.45),
      mix(e, "#1c4ea8", 0.22),
    );
    q.save();
    facettes(q, tout);
    q.clip();
    grains(q, x, sy, pas, H - sy, 0.45, 0.55);
    q.lineCap = "round";
    q.lineWidth = 1.1;
    q.strokeStyle = "rgba(230,250,255,.4)";
    q.beginPath();
    for (let i = 0; i < 4; i++) {
      const u = 0.18 + 0.2 * i,
        yy = lerp(sy, b0, u + 0.1),
        xx = sx + (rnd(m * 5 + i) - 0.5) * pas * 0.5 * u;
      q.moveTo(xx - 7, yy + 10);
      q.lineTo(xx, yy);
      q.lineTo(xx + 5, yy + 15);
    }
    q.stroke();
    const g = q.createLinearGradient(0, sy, 0, sy + 34);
    g.addColorStop(0, "rgba(255,255,255,.75)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    q.fillStyle = g;
    q.fillRect(x, sy, pas, 36);
    q.restore();
  }
  /* une colonne : son fût cannelé et son chapiteau, un peu d'algue qui pend. Une sur trois est brisée */
  colonne(q, b, n) {
    const { H, p } = this,
      { pas, z } = b,
      m = ((n % b.n) + b.n) % b.n,
      x = n * pas + 40,
      y = H * (b.y + 0.16 * rnd(m + 3 + z)),
      w = b.w + 8 * rnd(m) * (b.w / 17),
      e = mix(p.t, mix(p.b, p.a, 0.12), b.m + 0.12),
      g = q.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(0, clair(e, 0.24));
    g.addColorStop(0.3, clair(e, 0.1));
    g.addColorStop(1, mix(e, "#1a2a78", 0.45));
    q.fillStyle = g;
    q.beginPath();
    if (m % 3) q.rect(x - w, y, w * 2, H - y);
    else {
      q.moveTo(x - w, H);
      q.lineTo(x - w, y + 10);
      q.lineTo(x - w * 0.3, y - 2);
      q.lineTo(x + w * 0.2, y + 12);
      q.lineTo(x + w, y + 3);
      q.lineTo(x + w, H);
    }
    q.fill();
    q.save();
    q.clip();
    for (let i = 1; i < 5; i++) {
      const X = x - w + (i * w * 2) / 5;
      q.fillStyle = "rgba(14,28,96,.22)";
      q.fillRect(X - 1.2, y + 8, 2.4, H);
      q.fillStyle = "rgba(220,244,255,.2)";
      q.fillRect(X + 1.2, y + 8, 1.2, H);
    }
    grains(q, x - w, y, w * 2, H - y, 0.4, 0.7);
    q.restore();
    if (m % 3)
      for (const [dy, ex, h] of [
        [-11, 7, 7],
        [-4, 4, 5],
      ]) {
        q.beginPath();
        q.roundRect(x - w - ex, y + dy, w * 2 + ex * 2, h, 2.4);
        q.fillStyle = g;
        q.fill();
        q.fillStyle = "rgba(226,246,255,.42)";
        q.fillRect(x - w - ex + 2, y + dy, w * 2 + ex * 2 - 4, 1.4);
      }
    if (m % 2) {
      q.lineCap = "round";
      q.lineWidth = 2.6;
      q.strokeStyle = al(mix(e, "#4fc8a0", 0.45), 0.7);
      q.beginPath();
      for (let i = 0; i < 4; i++) {
        q.moveTo(x - w * 0.7 + i * 5, y - 2);
        q.quadraticCurveTo(x - w * 0.8 + i * 5, y + 14, x - w * 0.6 + i * 5, y + 18 + 16 * rnd(i + m));
      }
      q.stroke();
    }
  }
}
