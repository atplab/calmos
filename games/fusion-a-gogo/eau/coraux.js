/* Les coraux de la grotte : cinq familles, chacune sa silhouette. Tout est rond et doux, éclairé par le dedans : ni pointe, ni doigt,
   ni grappe de points. Endormis, ils gardent leur couleur, un peu bleutée ; réveillés, ils brillent. Ils sortent du gazon (planter). */
const tonC = (col, loin = 0) => {
  const d = DEC, /* DEC : la grotte dort */
    e = mix(sat(d ? mix(col, "#b48cff", 0.06) : clair(col, 0.05), 1.18), "#6a5ae0", loin);
  return { d, e, haut: clair(e, 0.5), lum: mix(clair(e, 0.78), "#fff3d0", 0.35), bas: mix(e, "#6a3cc0", 0.36), creux: mix(e, "#4a2a9c", 0.55), f: (d ? 0.42 : 0.75) * (1 - loin * 0.8) };
};
const CORAUX = {
  /* le candélabre : des branches épaisses qui se séparent deux fois, une lumière au bout de chacune */
  lustre(c, t, s) {
    const m = s % 2 ? 1 : -1,
      B = [
        /* départ, creux, arrivée, épaisseur */
        [0, 4, -2, -20, 1, -40, 12],
        [0, -24, -20, -30, -27, -50, 8.5],
        [1, -36, 20, -40, 25, -60, 8.5],
        [0, -38, -3, -58, -5, -84, 7.5],
        [-26, -46, -42, -52, -43, -68, 6],
        [-26, -46, -22, -62, -24, -76, 6],
        [24, -55, 42, -58, 43, -76, 6],
        [24, -56, 19, -74, 23, -92, 6],
      ];
    c.scale(m, 1);
    halo(c, 0, -62, 62, t.e, t.f * 0.5);
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-6, -30);
    c.quadraticCurveTo(-6.4, -8, -13, 6);
    c.lineTo(13, 6);
    c.quadraticCurveTo(6.4, -8, 6, -30);
    c.closePath();
    c.fillStyle = deg(c, -92, 6, t.haut, t.bas);
    c.fill();
    for (const [k, col] of [
      [1, deg(c, -92, 6, t.haut, t.bas)],
      [0.36, deg(c, -92, -6, al(t.lum, 0.8), al(t.haut, 0))],
    ])
      for (const [x, y, a, b, X, Y, w] of B) {
        c.beginPath();
        c.moveTo(x - (k < 1 ? 1.6 : 0), y);
        c.quadraticCurveTo(a - (k < 1 ? 1.6 : 0), b, X - (k < 1 ? 1 : 0), Y);
        c.lineWidth = w * k;
        c.strokeStyle = col;
        c.stroke();
      }
    /* au bout, une fleur de lumière */
    for (const [, , , , X, Y] of B.slice(3)) {
      halo(c, X, Y - 1, 21, t.haut, t.f);
      rond(c, X, Y - 1, 6.6);
      const g = c.createRadialGradient(X - 1.6, Y - 3, 0.5, X, Y - 1, 7);
      g.addColorStop(0, t.lum);
      g.addColorStop(0.55, mix(t.lum, t.haut, 0.6));
      g.addColorStop(1, t.haut);
      c.fillStyle = g;
      c.fill();
    }
  },
  /* les ombrelles : trois plateaux ronds, posés à des hauteurs différentes, éclairés par-dessous */
  ombrelles(c, t, s) {
    const m = s % 2 ? 1 : -1;
    c.scale(m, 1);
    halo(c, 0, -56, 62, t.e, t.f * 0.5);
    c.lineCap = "round";
    const L = [
      /* x, y, demi-largeur, épaisseur de la tige */
      [27, -52, 27, 7],
      [-29, -38, 24, 7],
      [-3, -84, 35, 9.5],
    ];
    c.strokeStyle = deg(c, -84, 6, t.e, t.bas);
    for (const [x, y, , w] of L) {
      c.beginPath();
      c.moveTo(x * 0.06, 6);
      c.bezierCurveTo(x * 0.1, y * 0.4, x, y * 0.35, x, y + 3);
      c.lineWidth = w;
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-4.8, -34);
    c.quadraticCurveTo(-5, -8, -13, 6);
    c.lineTo(13, 6);
    c.quadraticCurveTo(5, -8, 3.6, -34);
    c.closePath();
    c.fillStyle = c.strokeStyle;
    c.fill();
    for (const [x, y, w] of L) {
      c.save();
      c.translate(x, y);
      c.rotate(x * 0.004);
      /* le dessous luit */
      halo(c, 0, 4, w * 1.25, t.lum, t.f * 0.8);
      ell(c, 0, 0, w, w * 0.25);
      c.fillStyle = deg(c, -w * 0.1, w * 0.28, t.creux, mix(t.lum, t.haut, 0.35));
      c.fill();
      /* le dessus : un galet plat, tout doux */
      c.beginPath();
      c.moveTo(-w * 1.04, 1);
      c.bezierCurveTo(-w * 1.06, -w * 0.34, -w * 0.5, -w * 0.56, 0, -w * 0.56);
      c.bezierCurveTo(w * 0.5, -w * 0.56, w * 1.06, -w * 0.34, w * 1.04, 1);
      c.bezierCurveTo(w * 0.7, w * 0.2, -w * 0.7, w * 0.2, -w * 1.04, 1);
      c.closePath();
      const g = c.createRadialGradient(-w * 0.3, -w * 0.45, 1, 0, 0, w * 1.15);
      g.addColorStop(0, t.lum);
      g.addColorStop(0.3, t.haut);
      g.addColorStop(0.8, t.e);
      g.addColorStop(1, mix(t.e, t.bas, 0.5));
      c.fillStyle = g;
      c.fill();
      c.save();
      c.clip();
      /* deux anneaux pâles, comme ceux d'un arbre */
      for (const k of [0.78, 0.5]) {
        ell(c, 0, -w * 0.2, w * k, w * 0.27 * k + 1);
        c.lineWidth = 2;
        c.strokeStyle = al(t.lum, 0.34);
        c.stroke();
      }
      c.restore();
      c.restore();
    }
  },
  /* la rose : des feuilles froncées, rangées l'une devant l'autre */
  rose(c, t, s) {
    halo(c, 0, -30, 58, t.e, t.f * 0.5);
    for (const [x, y, w, h, n, k] of [
      [0, 2, 46, 62, 7, 0],
      [-20, 4, 34, 46, 5, 0.3],
      [21, 5, 33, 42, 5, 0.4],
      [1, 8, 30, 34, 5, 0.75],
    ]) {
      const p = (i, z = 1) => {
        const a = -PI + (i / n) * PI;
        return [x + Math.cos(a) * w * z, y - 6 + Math.sin(a) * h * z * (0.95 + 0.06 * Math.sin(i * 2.3 + s))];
      };
      c.beginPath();
      c.moveTo(x - 7, y + 4);
      c.quadraticCurveTo(x - w * 0.9, y + 2, ...p(0));
      for (let i = 0; i < n; i++) c.quadraticCurveTo(...p(i + 0.5, 1.2), ...p(i + 1));
      c.quadraticCurveTo(x + w * 0.9, y + 2, x + 7, y + 4);
      c.closePath();
      const g = c.createRadialGradient(x, y + 2, 2, x, y - 4, h * 1.12),
        u = mix(t.e, t.haut, k * 0.45);
      g.addColorStop(0, t.creux);
      g.addColorStop(0.5, mix(t.bas, u, 0.6));
      g.addColorStop(0.84, u);
      g.addColorStop(1, t.lum);
      c.fillStyle = g;
      c.fill();
      /* les plis */
      c.beginPath();
      for (let i = 1; i < n; i++) {
        const a = p(i, 0.45),
          b = p(i, 0.92);
        c.moveTo(...a);
        c.lineTo(...b);
      }
      c.lineCap = "round";
      c.lineWidth = 2.4;
      c.strokeStyle = al(t.bas, 0.42);
      c.stroke();
    }
  },
  /* les coupes : trois trompettes qui s'ouvrent, avec une lueur au fond */
  coupes(c, t, s) {
    const m = s % 2 ? 1 : -1;
    c.scale(m, 1);
    for (const [x0, x, h, w] of [
      [2, 6, 84, 21],
      [-5, -31, 56, 17],
      [7, 36, 48, 15],
    ]) {
      const mx = (x0 + x) / 2 + (x0 - x) * 0.18;
      halo(c, x, -h, w * 2.4, t.lum, t.f * 0.75);
      c.beginPath();
      c.moveTo(x0 - 7, 6);
      c.bezierCurveTo(mx - 6, -h * 0.3, x - w * 0.42, -h * 0.55, x - w, -h);
      c.lineTo(x + w, -h);
      c.bezierCurveTo(x + w * 0.42, -h * 0.55, mx + 7, -h * 0.3, x0 + 7, 6);
      c.closePath();
      const g = c.createLinearGradient(x - w, 0, x + w, 0);
      g.addColorStop(0, t.haut);
      g.addColorStop(0.45, t.e);
      g.addColorStop(1, t.bas);
      c.fillStyle = g;
      c.fill();
      c.fillStyle = deg(c, -h, 6, al(t.haut, 0.3), al(t.bas, 0.75));
      c.fill();
      /* l'ouverture : un bord rond, clair, et la lumière dedans */
      ell(c, x, -h, w * 1.06, w * 0.36);
      c.fillStyle = t.lum;
      c.fill();
      ell(c, x, -h + w * 0.05, w * 0.82, w * 0.24);
      c.fillStyle = deg(c, -h - w * 0.2, -h + w * 0.3, t.creux, mix(t.e, t.lum, 0.5));
      c.fill();
    }
  },
  /* le dôme : tout rond, avec des vallons qui serpentent */
  dome(c, t, s) {
    halo(c, 0, -24, 58, t.e, t.f * 0.5);
    c.beginPath();
    c.moveTo(-46, 6);
    c.bezierCurveTo(-54, -36, -26, -56, 2, -55);
    c.bezierCurveTo(32, -54, 53, -34, 46, 6);
    c.closePath();
    const g = c.createRadialGradient(-12, -40, 4, 0, -10, 66);
    g.addColorStop(0, t.haut);
    g.addColorStop(0.5, t.e);
    g.addColorStop(1, t.bas);
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    c.lineCap = "round";
    for (const [w, col] of [
      [6.5, al(t.bas, 0.42)],
      [2.6, al(t.lum, 0.62)],
    ]) {
      c.beginPath();
      for (const [y, x0, x1, q] of [
        [-42, -20, 22, 0],
        [-28, -40, 38, 1.7],
        [-12, -42, 44, 3.2],
      ])
        for (let x = x0; x <= x1; x += 3) c[x === x0 ? "moveTo" : "lineTo"](x, y + ((x / 46) ** 2) * 12 + Math.sin(x * 0.24 + q + s) * 4.4);
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
    c.restore();
  },
};
/* h = la hauteur d'un corail de 100 ; loin = 0 à 1, pour ceux qui restent derrière les objets */
function corailG(c, genre, x, y, h, col, s, loin = 0) {
  planter(c, x, y, h * 0.09, col, (c) => {
    c.scale(h / 100, h / 100);
    c.lineJoin = "round";
    CORAUX[genre](c, tonC(col, loin), s);
  }, { n: 0.55, large: genre === "dome" ? 4 : genre === "rose" ? 3 : 1 });
}
