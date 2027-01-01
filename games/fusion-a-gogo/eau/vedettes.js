/* Les personnages de Sous l'eau : une petite tortue de mer, un bernard-l'ermite, un petit crabe, une grand-mère poisson et ses petits.
   (La pieuvre est dans scenes.js, la raie et l'étoile dans objets.js : même style.)
   Chaque vedette tient à la place de Zeni : ses pieds vers y = 17, environ 36 de large.
   humeur : inquiet, peur, oh, ok (tout va bien), n
   Le style : la vraie forme de l'animal, de petits yeux à un seul reflet, un visage à lui, la lumière en haut à gauche,
   un ou deux détails fins posés sur le corps, et les membres peints avant lui (aucun joint) */
const TRAITV = "rgba(44,38,84,.84)";
const DOUX = { lx: 0.38, ly: 0.2, l: 0.42, om: 0.32, n: [], g: 0.13, r: 0.6, ep: 4 };
/* un petit œil ; k = 0 fermé (il dort ou cligne), "ok" = plissé de joie */
const petitOeil = (c, x, y, r, k = 1, rx = 0, ry = 0) => {
  if (k === "ok" || k < 0.5) {
    c.strokeStyle = TRAITV;
    c.lineWidth = r * 0.44;
    c.lineCap = "round";
    c.beginPath();
    if (k === "ok") c.arc(x, y + r * 0.45, r * 0.95, PI * 1.12, PI * 1.88);
    else c.arc(x, y - r * 0.2, r, 0.35, PI - 0.35);
    return c.stroke();
  }
  x += rx * r * 0.24;
  y += ry * r * 0.24;
  const g = c.createRadialGradient(x, y + r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "#5d52a6");
  g.addColorStop(0.6, "#2c2b66");
  g.addColorStop(1, "#1b1d48");
  rond(c, x, y, r);
  c.fillStyle = g;
  c.fill();
  rond(c, x + r * 0.3, y - r * 0.36, r * 0.32);
  c.fillStyle = "#fff";
  c.fill();
};
/* un trait souple : [x0, y0, cx, cy, x1, y1, …] */
const trait = (c, L, w, col = TRAITV) => {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  c.moveTo(L[0], L[1]);
  for (let i = 2; i < L.length; i += 4) c.quadraticCurveTo(L[i], L[i + 1], L[i + 2], L[i + 3]);
  c.stroke();
};
/* l'œil selon l'humeur */
const regard = (f, t, d = 0) => (f === "ok" ? "ok" : f === "c" || (t + d) % 4.3 < 0.13 ? 0 : 1);
const agrandi = (f) => (f === "peur" || f === "oh" ? 1.14 : 1);
/* les sourcils, plus hauts vers le milieu */
const sourcils = (c, f, L, r) => {
  if (f !== "inquiet" && f !== "peur") return;
  for (const [x, y, s] of L) trait(c, [x + s * r * 1.2, y - r * 1.5, x + s * r * 0.2, y - r * 2.1, x - s * r * 0.9, y - r * 2.1], r * 0.38, "rgba(44,38,84,.62)");
};
/* la bouche de face : w = sa demi-largeur */
const levre = (c, f, x, y, w) => {
  if (f === "ok") {
    c.fillStyle = "#7c3560";
    c.beginPath();
    c.moveTo(x - w, y - w * 0.16);
    c.quadraticCurveTo(x, y + w * 0.16, x + w, y - w * 0.16);
    c.bezierCurveTo(x + w * 0.8, y + w * 1.25, x - w * 0.8, y + w * 1.25, x - w, y - w * 0.16);
    c.fill();
  } else if (f === "oh") {
    c.fillStyle = "#7c3560";
    ell(c, x, y + w * 0.2, w * 0.4, w * 0.5);
    c.fill();
  } else if (f === "inquiet" || f === "peur") trait(c, [x - w * 0.7, y + w * 0.3, x, y - w * 0.22, x + w * 0.7, y + w * 0.3], w * 0.3);
  else trait(c, [x - w, y - w * 0.1, x, y + w * 0.62, x + w, y - w * 0.1], w * 0.3);
};
/* des taches douces : [x, y, rayon, aplatie, tournée] */
const grainsV = (c, L, col, a) => {
  c.fillStyle = al(col, a);
  for (const [x, y, r, q = 0.75, w = 0] of L) {
    ell(c, x, y, r, r * q, w);
    c.fill();
  }
};
/* une nageoire souple, plus pâle vers son bout, avec quelques rayons fins */
const voileV = (c, p, col, x0, y0, x1, y1, R, pied) => {
  c.beginPath();
  p(c);
  c.closePath();
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, pied || col);
  g.addColorStop(pied ? 0.34 : 0.1, col);
  g.addColorStop(0.65, clair(col, 0.2));
  g.addColorStop(1, clair(col, 0.44));
  c.fillStyle = c.strokeStyle = g;
  c.lineJoin = "round";
  c.lineWidth = 1.5;
  c.stroke();
  c.fill();
  c.save();
  c.clip();
  for (const r of R) trait(c, r, 0.55, al(fonce(col, 0.28), 0.42));
  c.restore();
};

/* ---- les poissons : la grand-mère et ses petits. Tourné vers la droite, autour de (0, 0) ---- */
function poissonV(c, col, nag, f, t, o = {}) {
  const ok = f === "ok",
    b = Math.sin(t * (ok ? 6 : 3.4));
  c.save();
  c.translate(-14, 0);
  c.scale(1 - 0.13 * Math.abs(b), 1);
  c.rotate(b * 0.09);
  peau(c, "pvQueue" + col, nag, [-17, -15, 20, 30], (c) => {
    c.translate(14, 0);
    voileV(c, (c) => {
      c.moveTo(-12, -3);
      c.bezierCurveTo(-18, -5, -23, -12, -29, -12.6);
      c.bezierCurveTo(-28, -7, -25, -4, -24.6, 0);
      c.bezierCurveTo(-25, 4, -27, 8, -27.6, 12.4);
      c.bezierCurveTo(-22, 11, -18, 5, -12, 3);
    }, nag, -13, 0, -28, 0, [[-14, -1.4, -20, -5, -27, -11], [-14, -0.7, -20, -3, -25.4, -6.4], [-14, 0, -19, 0, -23.4, 0], [-14, 0.7, -20, 3, -25, 6], [-14, 1.4, -20, 5, -26, 10.8]], clair(col, 0.04));
  });
  c.restore();
  peau(c, "pvCorps" + (o.vieux ? 1 : o.bandes ? 2 : 0), col, [-18, -21, 37, 40], (c) => {
    voileV(c, (c) => {
      c.moveTo(8, -6.6);
      c.bezierCurveTo(5, -16, -3, -19, -11, -15.6);
      c.bezierCurveTo(-11, -11, -12, -8, -13, -3);
    }, nag, 0, -8, -5, -18, [[5, -8, 2, -12, 0, -15.6], [1.4, -8, -2, -12, -4, -16.2], [-2.4, -8, -6, -11, -7.6, -15.4], [-6, -7, -8.6, -10, -10, -13.6]]);
    voileV(c, (c) => {
      c.moveTo(0, 8);
      c.bezierCurveTo(-3, 14, -8, 16, -13, 14);
      c.bezierCurveTo(-12, 10, -12, 7, -12, 3);
    }, nag, -5, 8, -10, 15, [[-3, 9, -5, 12, -7.4, 14], [-7, 8, -9, 11, -11, 13.4]]);
    c.beginPath();
    c.moveTo(17, 1);
    c.bezierCurveTo(15.6, -7.6, 5, -11.6, -4, -9.8);
    c.bezierCurveTo(-10, -8.4, -13, -4.4, -16, -2.8);
    c.bezierCurveTo(-17.4, -1, -17.4, 1, -16, 2.8);
    c.bezierCurveTo(-13, 5, -8, 10, -1, 10.6);
    c.bezierCurveTo(8, 11.2, 16, 8, 17, 1);
    c.closePath();
    chair(c, col, [-16, -10, 33, 20], { ...DOUX, om: 0.3 });
    c.save();
    c.clip();
    halo(c, 4, 10, 15, "#fff6de", o.bandes ? 0.35 : 0.75);
    if (o.bandes)
      for (const [x, b, w] of [[2.4, 3, 4.6], [-9, 2, 3.4]]) {
        trait(c, [x, -14, x + b, 0, x - 0.4, 14], w + 1.3, "rgba(120,50,60,.4)");
        trait(c, [x, -14, x + b, 0, x - 0.4, 14], w, "#fffaf2");
      }
    c.lineWidth = 3.4;
    c.strokeStyle = al(nag, 0.34);
    c.beginPath();
    c.arc(16, 0, 14.4, PI * 0.7, PI * 1.3);
    c.stroke();
    c.restore();
    halo(c, 9.6, 4.4, 3.4, "#ff8fb0", 0.3);
  });
  c.save();
  c.translate(0.6, 3.6);
  c.rotate(-0.1 + b * (ok ? 0.26 : 0.15));
  peau(c, "pvCote", nag, [-13, -5, 17, 12], (c) =>
    voileV(c, (c) => {
      c.moveTo(1.8, 0);
      c.bezierCurveTo(1.4, -3, -8, -2, -11, 3.6);
      c.bezierCurveTo(-7, 6, 1, 4.6, 1.8, 0);
    }, nag, 0, 0, -10, 3.6, [[0.2, -0.2, -4, -0.6, -9, 2.8], [0.2, 0.3, -4, 1.4, -7.6, 4.1], [0.2, 0.9, -2.6, 2.4, -4.4, 4.4]]));
  c.restore();
  /* de profil : un œil, une petite bouche au bout du nez */
  const r = (o.vieux ? 2.2 : 2.8) * agrandi(f);
  petitOeil(c, 9.4, -2.2, r, regard(f, t));
  if (f === "inquiet" || f === "peur") {
    if (!o.vieux) trait(c, [6.8, -5.2, 9, -7, 11.8, -6.4], 0.8, "rgba(44,38,84,.6)");
    trait(c, [15.8, 4, 14.2, 3, 12.4, 5], 0.9);
  } else if (f === "oh") {
    c.fillStyle = "#7c3560";
    ell(c, 14.6, 4, 1.1, 1.4);
    c.fill();
  } else if (ok) {
    c.fillStyle = "#7c3560";
    c.beginPath();
    c.moveTo(16.2, 2.6);
    c.quadraticCurveTo(14, 4, 10.8, 3.4);
    c.bezierCurveTo(11.2, 6.6, 14.8, 6.8, 16.2, 2.6);
    c.fill();
  } else trait(c, [15.7, 3.3, 14.2, 5.1, 12, 4.4], 0.9);
  if (o.vieux) {
    /* ses lunettes : le verre, la branche, et le pont qui passe derrière le nez */
    c.strokeStyle = "#9c6230";
    c.lineWidth = 0.8;
    rond(c, 9.4, -1.9, 3.9);
    c.fillStyle = "rgba(255,255,255,.16)";
    c.fill();
    c.stroke();
    trait(c, [5.5, -2.2, 2.5, -3.2, 0.1, -2.4], 0.8, "#9c6230");
    trait(c, [13.3, -2.2, 14, -2.9, 14.7, -2.5], 0.8, "#9c6230");
    /* un sourcil tout blanc */
    const h = f === "inquiet" || f === "peur" ? 0.7 : 0;
    trait(c, [7.2, -7 + h, 9.4, -8.6, 11.6, -6.8 - h], 1.2, "rgba(255,252,240,.95)");
  }
}
/* un petit poisson du banc : d = 1 vers la droite, -1 vers la gauche ; a = il monte ou descend un peu */
const NAG = { "#ffb45c": "#f2805a", "#ff8fae": "#e87fae", "#ffd86a": "#f2a24e" };
function petitV(c, x, y, s, col, d, a, t, f = "n") {
  halo(c, x, y, 16 * s, col, 0.28);
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(d * s * 0.5, s * 0.5);
  poissonV(c, col, NAG[col] || fonce(col, 0.12), f, t * 2);
  c.restore();
}

/* une pince : deux doigts ronds et courbes, ouverte vers le haut, autour de (0, 0), 6 de rayon */
const pinceV = (c, col, x, y, r, rot, s) => {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale((s * r) / 6, r / 6);
  peau(c, "pinceV", col, [-8, -13, 17, 21], (c) => {
    c.beginPath();
    c.moveTo(-1.6, 6);
    c.bezierCurveTo(-7, 5, -8, -2, -5.2, -6.6);
    c.bezierCurveTo(-3.8, -9, -1.6, -11, 0.4, -11.2);
    c.bezierCurveTo(1.4, -11.2, 1.4, -10, 0.8, -9.2);
    c.bezierCurveTo(-0.8, -7, -1.4, -5, -0.8, -2.6);
    c.bezierCurveTo(1, -3, 3, -5, 3.6, -8.2);
    c.bezierCurveTo(4, -9.4, 5.4, -9.2, 5.8, -8);
    c.bezierCurveTo(7.4, -3.4, 6, 4.4, 1.8, 6);
    c.closePath();
    chair(c, col, [-7, -11, 14, 17], { ...DOUX, om: 0.26 });
  });
  c.restore();
};
/* une patte fine en deux segments, du corps vers le sol */
const patteV = (c, col, x0, y0, x1, y1, x2, y2, w) => {
  membre(c, [...courbe(x0, y0, lerp(x0, x1, 0.4), y0, lerp(x0, x1, 0.8), y1 - 0.6, x1, y1, 5), ...courbe(x1, y1, x1 + (x2 - x1) * 0.5, y1 + 0.8, x2, lerp(y1, y2, 0.6), x2, y2, 5).slice(1)], w, w * 0.34, col, { om: 0.2, l: 0.1 });
};

const VEDETTES = {
  /* de face, vue un peu d'en haut : la tête devant, les deux grandes nageoires qui partent des épaules et s'ouvrent,
     les deux petites qui dépassent derrière la carapace */
  tortue(c, f, t) {
    const P = "#93d49c",
      ok = f === "ok" ? 1 : 0,
      k = Math.sin(t * (ok ? 5.5 : 2.2));
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      /* la petite, derrière */
      c.save();
      c.translate(9.4, -9.6);
      c.rotate(-0.5 - k * 0.1);
      peau(c, "toArr", fonce(P, 0.06), [-5, -5, 18, 11], (c) => {
        c.beginPath();
        c.moveTo(-3, -2.4);
        c.bezierCurveTo(2, -4, 7.6, -3.2, 10, 0.2);
        c.bezierCurveTo(10.8, 1.8, 9.4, 2.8, 7.8, 2.8);
        c.bezierCurveTo(4, 3.4, 0, 3.2, -3, 2.4);
        c.closePath();
        chair(c, fonce(P, 0.06), [-3, -4, 14, 8], DOUX);
      });
      c.restore();
      /* la grande, devant : large à l'épaule, en faux, effilée vers l'arrière */
      c.save();
      c.translate(8.6, 1.4);
      c.rotate(0.2 - ok * 0.5 + k * (ok ? 0.2 : 0.11));
      c.scale(0.8, 0.86);
      peau(c, "toAv", P, [-7, -8, 29, 20], (c) => {
        c.beginPath();
        c.moveTo(-4, -3.4);
        c.bezierCurveTo(2, -5.6, 9, -6, 13.6, -2.6);
        c.bezierCurveTo(17, 0, 18.8, 4.4, 19, 8);
        c.bezierCurveTo(19, 9.6, 17.6, 9.8, 16.6, 8.8);
        c.bezierCurveTo(13.4, 5.4, 9, 4.2, 4, 4);
        c.bezierCurveTo(0, 4, -2.6, 4, -4, 3.4);
        c.closePath();
        chair(c, P, [-4, -6, 23, 16], DOUX);
        c.save();
        c.clip();
        grainsV(c, [[5, -2.2, 1.7, 0.75, 0.1], [9.4, -1.8, 1.5, 0.75, 0.4], [13, 0.8, 1.4, 0.75, 0.8], [15.8, 4.2, 1.1, 0.75, 1], [7, 1.4, 1], [11, 2.4, 0.9]], "#4a9a76", 0.4);
        c.restore();
      });
      c.restore();
      c.restore();
    }
    peau(c, "toCoque", "#cf9358", [-18, -19, 36, 28], (c) => {
      /* le cou, qui sort de sous la carapace */
      c.beginPath();
      c.moveTo(0, -15.6);
      c.bezierCurveTo(9.6, -15.6, 15.6, -10, 15.2, -3.6);
      c.bezierCurveTo(14.8, 3, 7.6, 6.4, 0, 6.4);
      c.bezierCurveTo(-7.6, 6.4, -14.8, 3, -15.2, -3.6);
      c.bezierCurveTo(-15.6, -10, -9.6, -15.6, 0, -15.6);
      c.closePath();
      chair(c, "#cf9358", [-15, -16, 30, 22], { ...DOUX, l: 0.4, om: 0.38 });
      c.save();
      c.clip();
      c.strokeStyle = "rgba(255,226,170,.62)";
      c.lineWidth = 2.8;
      c.stroke();
      c.lineJoin = c.lineCap = "round";
      c.lineWidth = 0.8;
      c.strokeStyle = "rgba(108,62,40,.46)";
      c.beginPath();
      c.moveTo(-4, -12.4);
      c.lineTo(4, -12.4);
      c.lineTo(6.2, -7.4);
      c.lineTo(4, -2.2);
      c.lineTo(-4, -2.2);
      c.lineTo(-6.2, -7.4);
      c.closePath();
      for (const s of [-1, 1])
        for (const L of [[4, -12.4, 6.4, -18], [6.2, -7.4, 18, -9], [4, -2.2, 14, 7]]) {
          c.moveTo(L[0] * s, L[1]);
          c.quadraticCurveTo(((L[0] + L[2]) / 2) * s, (L[1] + L[3]) / 2 - 0.5, L[2] * s, L[3]);
        }
      c.stroke();
      c.restore();
    });
    /* le cou et la tête, bien détachés des nageoires */
    const h = ok * -0.8 + k * 0.3;
    c.save();
    c.translate(0, h);
    peau(c, "toTete", P, [-9, -1, 18, 20], (c) => {
      c.beginPath();
      c.moveTo(0, 1.6);
      c.bezierCurveTo(3.4, 1.6, 4.6, 3, 5.6, 4.8);
      c.bezierCurveTo(8.4, 8, 8.2, 12.6, 5.2, 15);
      c.bezierCurveTo(2.6, 16.8, -2.6, 16.8, -5.2, 15);
      c.bezierCurveTo(-8.2, 12.6, -8.4, 8, -5.6, 4.8);
      c.bezierCurveTo(-4.6, 3, -3.4, 1.6, 0, 1.6);
      c.closePath();
      chair(c, clair(P, 0.08), [-8, 0, 16, 17], { ...DOUX, om: 0.24 });
      c.save();
      c.clip();
      grainsV(c, [[0, 4.2, 2.1, 0.7], [-3.5, 5.4, 1.2, 0.8, 0.5], [3.5, 5.4, 1.2, 0.8, -0.5]], "#4a9a76", 0.34);
      c.restore();
    });
    const r = 1.8 * agrandi(f);
    for (const s of [-1, 1]) petitOeil(c, s * 4.7, 9.2, r, regard(f, t));
    sourcils(c, f, [[-4.7, 9.4, -1], [4.7, 9.4, 1]], 1.7);
    levre(c, f, 0, 12.9, 2.3);
    c.restore();
  },
  /* sa coquille en spirale, qui monte en pointe, et lui qui en sort : une grande pince, une petite, ses yeux sur des tiges */
  hermite(c, f, t) {
    const P = "#f79a80",
      B = "#93aef0",
      ok = f === "ok" ? 1 : 0,
      peur = f === "peur" ? 1 : 0,
      b = Math.sin(t * (ok ? 6 : 2));
    if (COQUE.k >= 0) {
      /* il essaie une autre maison : l'objet à la place de sa coquille */
      c.save();
      c.translate(8, -8);
      c.rotate(0.2);
      dessineObjet(c, COQUE.k, 0, 0, 17.5 / OBJ[COQUE.k].r, { ...REPOS, t });
      c.restore();
    } else
      peau(c, "beCoque", B, [-16, -25, 40, 45], (c) => {
      /* les tours, du plus petit au plus grand : chacun recouvre le bas du précédent */
      for (const [x, y, a, h, w] of [[15.4, -19.4, 2.6, 2.2, 0.5], [13.2, -16, 4.8, 3.6, 0.5], [10.6, -11.4, 8, 5.8, 0.46], [7.4, -5.2, 11.6, 8.4, 0.42], [3, 3.6, 15.6, 12.2, 0.34]]) {
        ell(c, x, y, a, h, w);
        chair(c, B, [x - a, y - h, 2 * a, 2 * h], { ...DOUX, om: 0.4, l: 0.5, ly: 0.12 });
        c.save();
        c.clip();
        c.strokeStyle = "rgba(255,236,214,.5)";
        c.lineWidth = h * 0.2;
        ell(c, x - 0.6, y + h * 0.36, a * 1.02, h * 0.92, w);
        c.stroke();
        c.restore();
      }
      /* l'ouverture, avec sa lèvre claire */
      ell(c, -3.4, 7.8, 10.6, 8.2, 0.16);
      c.fillStyle = clair(B, 0.56);
      c.fill();
      ell(c, -3.4, 8.2, 9.2, 7, 0.16);
      const g = c.createLinearGradient(0, 0, 0, 16);
      g.addColorStop(0, "#39468f");
      g.addColorStop(1, "#6479c4");
      c.fillStyle = g;
      c.fill();
    });
    c.save();
    c.translate(-1.6 * ok + peur * 1.4, 0.6 - ok * 0.6 + peur);
    /* ses pattes : elles sortent toutes de l'ouverture */
    patteV(c, fonce(P, 0.04), 0, 11, 6.4, 10.6, 8.4, 17, 3);
    patteV(c, fonce(P, 0.04), -1, 12, 2, 12.8, 2.8, 17.4, 3);
    patteV(c, P, -7, 11, -13.6, 10.6, -16.4, 17, 3.2);
    patteV(c, P, -6, 12, -8.8, 12.8, -9.6, 17.4, 3.2);
    /* les antennes */
    for (const [s, x] of [[-1, -7], [1, -2.6]]) trait(c, [x, 2, x + s * 2 - 1, -6, x + s * 6 - 2 + b * 0.8, -10 - ok], 0.55, al(fonce(P, 0.16), 0.85));
    /* les tiges des yeux, puis la tête */
    const L = [[-7.8, -0.6], [-1.6, -0.9]];
    for (const [x, y] of L) membre(c, courbe(lerp(x, -4.7, 0.35), 6, lerp(x, -4.7, 0.2), 4, x, y + 3, x, y + 0.2, 5), 2.8, 4.8, P, { om: 0.06, l: 0.1, p: 2 });
    peau(c, "beTete", P, [-13, 1, 17, 16], (c) => {
      c.beginPath();
      c.moveTo(-4.7, 2.6);
      c.bezierCurveTo(1, 2.6, 2.6, 6, 2.2, 9.4);
      c.bezierCurveTo(1.8, 13, -1.6, 14.8, -4.7, 14.8);
      c.bezierCurveTo(-7.8, 14.8, -11.2, 13, -11.6, 9.4);
      c.bezierCurveTo(-12, 6, -10.4, 2.6, -4.7, 2.6);
      c.closePath();
      chair(c, P, [-12, 2, 15, 13], { ...DOUX, om: 0.24 });
    });
    const r = 2.1 * agrandi(f);
    for (const [x, y] of L) petitOeil(c, x, y, r, regard(f, t));
    sourcils(c, f, [[L[0][0], L[0][1], -1], [L[1][0], L[1][1], 1]], 1.8);
    levre(c, f, -4.7, 8.2, 2.1);
    /* la petite pince, puis la grande */
    const u = ok ? -5 + b : 0;
    membre(c, courbe(0, 10.4, 4, 11.4, 6, 10, 6.4, 7.4 + u * 0.8, 6), 3, 2.6, P, { om: 0.12, l: 0.08 });
    pinceV(c, P, 6.6, 5.6 + u * 0.8, 3.2, 0.2, -1);
    membre(c, courbe(-9.4, 10.6, -13, 12, -15.4, 10, -15.2, 6.4 + u, 6), 3.8, 3.2, P, { om: 0.12, l: 0.08 });
    pinceV(c, P, -15.2, 3.6 + u, 5, -0.18 + b * 0.04, 1);
    c.restore();
  },
  /* sa carapace large, ses huit pattes articulées, ses yeux dressés */
  crabe(c, f, t) {
    const P = "#f47a68",
      ok = f === "ok" ? 1 : 0,
      b = Math.sin(t * (ok ? 6 : 2.4));
    for (const s of [-1, 1]) {
      for (const [x0, x1, y1, x2, y2] of [[9, 19, 4.6, 22.6, 11.4], [8, 17.4, 7.4, 20, 14.6], [6.6, 14.4, 10, 16, 16.6], [5, 10.4, 11.8, 11, 17.2]]) patteV(c, fonce(P, 0.03), s * x0, 7, s * (x1 + b * 0.3), y1, s * x2, y2, 3.2);
      const y = -6.6 - ok * 3.4 + b * s * 0.8,
        x = s * (17.4 - ok * 0.6);
      membre(c, courbe(s * 10, 3.4, s * 16, 4.4, s * 20, 1, x + s * 0.6, y + 3, 7), 4, 3.4, P, { om: 0.14, l: 0.08 });
      pinceV(c, P, x, y, s < 0 ? 6 : 5.2, s * (-0.1 + b * 0.05), -s);
      /* la tige de l'œil */
      membre(c, courbe(s * 4.4, 1, s * 4.6, -1, s * 5, -2, s * 5, -4.4, 5), 3, 5.4, P, { om: 0.06, l: 0.1, p: 2 });
    }
    peau(c, "crCorps", P, [-17, -5, 34, 22], (c) => {
      c.beginPath();
      c.moveTo(0, -2.2);
      c.bezierCurveTo(7, -2.6, 13, -1, 14.8, 2.6);
      c.bezierCurveTo(15.8, 5.6, 12, 11, 7.4, 13);
      c.bezierCurveTo(3, 14.6, -3, 14.6, -7.4, 13);
      c.bezierCurveTo(-12, 11, -15.8, 5.6, -14.8, 2.6);
      c.bezierCurveTo(-13, -1, -7, -2.6, 0, -2.2);
      c.closePath();
      chair(c, P, [-15, -3, 30, 17], { ...DOUX, om: 0.3 });
      c.save();
      c.clip();
      /* le bord du ventre, plus pâle, et trois creux doux sur la carapace */
      halo(c, 0, 16, 13, "#ffe6d2", 0.75);
      grainsV(c, [[-9.6, 2.4, 1.5, 0.7, -0.4], [9.6, 2.4, 1.5, 0.7, 0.4], [-11.4, 5.4, 0.9], [11.4, 5.4, 0.9]], "#c24a56", 0.26);
      c.restore();
    });
    const r = 2.3 * agrandi(f);
    for (const s of [-1, 1]) petitOeil(c, s * 5, -4.6, r, regard(f, t));
    sourcils(c, f, [[-5, -4.8, -1], [5, -4.8, 1]], 1.9);
    levre(c, f, 0, 3.6, 2.8);
  },
  /* un petit poisson-clown : orange, deux bandes blanches bordées d'ombre */
  clown(c, f, t) {
    c.save();
    c.translate(-1, 2 + Math.sin(t * 1.8) * 0.8);
    c.scale(1.08, 1.08);
    poissonV(c, "#ff9a4e", "#ff7a48", f, t, { bandes: 1 });
    c.restore();
  },
  /* de profil, tourné vers la gauche : le museau fin, la petite couronne, le ventre rond, la nageoire du dos, la queue enroulée */
  hippocampe(c, f, t) {
    const P = "#f7c25c",
      N = "#f58fa6",
      ok = f === "ok" ? 1 : 0,
      b = Math.sin(t * (ok ? 5 : 2)),
      q = 0.05 * b;
    /* la queue : elle part du ventre et s'enroule vers l'avant */
    const L = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      if (u < 0.36) {
        const v = u / 0.36;
        L.push([lerp(4.4, 5.6, v) + Math.sin(v * PI) * 1.6, lerp(3, 14, v)]);
      } else {
        const v = (u - 0.36) / 0.64,
          a = v * (4.9 + ok * 0.5) + q,
          r = lerp(6.4, 2.1, v);
        L.push([-0.8 + Math.cos(a) * r, 14.2 + Math.sin(a) * r]);
      }
    }
    /* la nageoire du dos bat vite et doucement */
    c.save();
    c.translate(6.4, -3);
    c.rotate(0.1 + Math.sin(t * 9) * 0.07);
    peau(c, "hiDos", N, [-4, -9, 15, 17], (c) =>
      voileV(c, (c) => {
        c.moveTo(-1, -5.6);
        c.bezierCurveTo(4, -8, 8.6, -5, 8.8, 0);
        c.bezierCurveTo(8.6, 4, 4, 5.4, -1.6, 4.6);
      }, N, -1, 0, 8.6, 0, [[0, -3.6, 4, -4.6, 7.4, -3.4], [0, -1, 4, -1.4, 8.2, -0.6], [0, 1.8, 4, 2.4, 7.6, 2.2]]));
    c.restore();
    membre(c, L, 9.8, 1.7, P, { om: 0.1, l: 0.1, p: 0.8 });
    peau(c, "hiCorps", P, [-19, -31, 34, 42], (c) => {
      c.beginPath();
      /* front, couronne, nuque, dos, ventre, gorge, museau */
      c.moveTo(-7.6, -21);
      c.bezierCurveTo(-6, -24.6, -3.6, -25.6, -2.4, -25.8);
      c.bezierCurveTo(-3, -28.6, -1.2, -29.6, -0.2, -27.4);
      c.bezierCurveTo(0.6, -30.2, 3, -29.8, 2.6, -26.8);
      c.bezierCurveTo(4.6, -28.6, 6.2, -27, 4.6, -24.8);
      c.bezierCurveTo(8, -22.4, 8.2, -18, 6.4, -14.6);
      c.bezierCurveTo(9.4, -9.6, 10.6, -2, 8.8, 4.4);
      c.bezierCurveTo(7.8, 8, 3, 9, 0.4, 6);
      c.bezierCurveTo(-4.6, 3, -7.4, -3, -5, -8.4);
      c.bezierCurveTo(-4.2, -10.2, -3.4, -11.2, -3.6, -12.8);
      c.bezierCurveTo(-5.4, -13, -7, -13.8, -8, -14.6);
      c.bezierCurveTo(-10.4, -13.4, -13.4, -12.8, -15.6, -12.9);
      c.bezierCurveTo(-17.4, -13.2, -17.6, -16.6, -15.8, -17);
      c.bezierCurveTo(-12.8, -17.4, -9.4, -18.2, -7.6, -21);
      c.closePath();
      chair(c, P, [-16, -30, 26, 38], { ...DOUX, om: 0.1 });
      c.save();
      c.clip();
      halo(c, -5.4, 0, 9, "#fff3d0", 0.85);
      halo(c, 11, -5, 9, fonce(P, 0.22), 0.3);
      /* les anneaux de son ventre */
      for (let i = 0; i < 5; i++) trait(c, [-7 + i * 0.5, -8 + i * 3.2, -1, -6 + i * 3.2, 4.4, -8.4 + i * 3], 0.7, "rgba(196,120,40,.4)");
      grainsV(c, [[3.6, -21, 1, 0.8], [6, -17.6, 0.8], [5.4, -11, 1.1, 0.8], [7.6, -6, 0.9]], "#d98a34", 0.4);
      c.restore();
      halo(c, -4.6, -14.6, 3.4, "#ff8fb0", 0.34);
    });
    /* sa petite nageoire de joue */
    c.save();
    c.translate(2.4, -14);
    c.rotate(0.3 + Math.sin(t * 8 + 1) * 0.12);
    peau(c, "hiJoue", N, [-2, -3, 9, 8], (c) => voileV(c, (c) => {
      c.moveTo(-0.6, -1.4);
      c.bezierCurveTo(2.4, -2.6, 5, -0.8, 5.2, 1.6);
      c.bezierCurveTo(3.6, 3.2, 0.6, 2.8, -0.6, 1.2);
    }, N, -0.6, 0, 5, 1.4, [[0, 0, 2.4, -0.4, 4.4, 0.8]]));
    c.restore();
    petitOeil(c, -3, -20, 2.3 * agrandi(f), regard(f, t));
    if (f === "inquiet" || f === "peur") trait(c, [-5.8, -23.6, -3.6, -25, -1.2, -24], 0.8, "rgba(44,38,84,.6)");
    /* la bouche, au bout du museau */
    if (f === "ok") trait(c, [-15.8, -14.4, -14, -13.1, -12, -14.1], 0.9);
    else if (f === "oh" || f === "peur") {
      c.fillStyle = "#7c3560";
      ell(c, -16, -14.9, 0.8, 1.2);
      c.fill();
    } else trait(c, [-16, -14.3, -14.8, -13.7, -13.4, -14.2], 0.8);
  },
  /* elle regarde vers la gauche, d'où arrivent les petits */
  grandmere(c, f, t) {
    c.save();
    c.translate(-3, Math.sin(t * 1.5) * 1.1 + 2);
    c.scale(-0.94, 0.94);
    poissonV(c, "#ffc470", "#f58fa6", f, t * 0.7, { vieux: 1 });
    c.restore();
  },
};
function vedette(c, qui, x, y, s, f, r, t) {
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(s, s);
  VEDETTES[qui](c, f, t);
  /* contente : de petites étincelles autour */
  if (f === "ok")
    for (let i = 0; i < 3; i++) {
      const a = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.1);
      c.fillStyle = al("#ffe28a", a);
      branches(c, [-24, 25, 26][i], [-15, -17, 4][i], 3.4 * a + 0.6, 0.36, 0, 4);
      c.fill();
    }
  c.restore();
}
