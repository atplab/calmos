/* Le Gardien du Vacarme, au chapitre 10 : le plus long. Pareil pour tout le monde, on ne perd jamais.
   1. le bruit monte quoi qu'on fasse ; 2. ses cris, dont on se protège dans une bulle en gardant le doigt posé ; 3. le faux calme ;
   4. le tourbillon : il aspire toute la mer, on glisse pour nager à contre-courant ; 5. son plus gros cri, tout se referme, et à la
   dernière seconde la mer devient laine, puis Filou apparaît ; 6. la fin à deux ; 7. le géant : il ravale ses bruits et ne
   tient plus dans l'écran ; 8. le choeur (choeur.js) : les neuf gardiens apaisés reviennent aider ; et le joueur donne le dernier coup.
   Sa taille raconte tout le combat : à peine plus grand que Zeni, il grossit à chaque temps, puis rapetisse à chaque mot, et finit
   plus petit que Zeni, endormi. Il n'était pas méchant, juste rempli de bruit. */

/* ce que dit le conte pendant le combat */
const PAROLES = [
  T("C’est trop fort."),
  T("Il a mal, lui aussi. Enveloppe-le."),
  T("Tout le bruit de la mer entre en lui. Nage à contre-courant."),
  T("Il va crier. Abrite-toi dans ta bulle."),
  T("Il s’est tu."),
  T("Le bruit revient toujours, de plus en plus fort."),
  T("Filou !"),
  T("Cette fois, sa laine n’est pas une farce."),
  T("Il en a trop. Aide-le à le laisser sortir."),
  T("Mais il porte tout le bruit de la mer…"),
  T("La laine ne suffit plus."),
  T("On ne fait pas taire le bruit en criant plus fort."),
];
/* un bruit : une petite boule de pointes qui vibre. Sous la laine, c'est une pelote ; après, une bulle */
function bruit(c, o, t) {
  const v = CALME ? 0 : 1,
    x = o.x + Math.sin(t * 31 + o.s) * 1.3 * v,
    y = o.y + Math.cos(t * 27 + o.s) * 1.3 * v,
    r = o.r * Math.min(1, o.n * 3);
  if (ST === "laine") return boule(c, o.x, o.y, r * 0.92, o.s % 3, o.x * 0.02);
  if (o.tombe) return bulle(c, o.x, o.y, r * 0.8);
  halo(c, x, y, r * 2.3, "#ff6f8f", 0.55);
  c.beginPath();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + o.s + t * 0.9 * v,
      l = i % 2 ? r * 0.62 : r * (1.02 + 0.16 * Math.sin(t * 17 * v + i * 2 + o.s));
    c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * l, y + Math.sin(a) * l);
  }
  c.closePath();
  P(c, ["#ff6f7d", "#f0559a", "#ff8a5e"][o.s % 3], y - r, y + r);
  c.lineCap = "round";
  c.lineWidth = r * 0.15;
  c.strokeStyle = "rgba(70,10,50,.55)";
  c.beginPath();
  for (let i = 0; i <= 5; i++) c[i ? "lineTo" : "moveTo"](x - r * 0.38 + (i / 5) * r * 0.76, y + (i % 2 ? -1 : 1) * r * 0.14);
  c.stroke();
}

/* le gardien : tout en pointes et en pavillons quand il crie, tout rond quand il se tait. calme 0..1, cri 0..1 */
let _gv = null,
  _gw = null;
/* son corps en laine, sur une image : l à gauche et à droite, h en haut, b en bas. Il a trente-cinq ombres : il se peint par petits morceaux (Lent) */
function laineV(a, e, k, l, h, b, dort) {
  const w = Math.ceil(2 * l * k),
    H = Math.ceil((h + b) * k),
    v = _gw && _gw.im;
  _gw = laineN(v && v.width >= w && v.height >= H && v.width < w * 1.8 ? v : toile(w * 1.15, H * 1.15), a, e, k, l, h, dort);
}
function laineN(im, a, e, k, l, h, dort) {
  const o = im.getContext("2d");
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.clearRect(0, 0, im.width, im.height);
  o.setTransform(k, 0, 0, k, l * k, h * k);
  const g = { im, r: a, e, k, l, h };
  g.lent = new Lent(
    o,
    function* (o) {
      gardienPeint(o, 0, 0, a, 0.4, e / 10, 0, dort, 1, 1);
    },
    () => {
      const v = [K, ST];
      K = k;
      matiere("laine");
      return () => ((K = v[0]), matiere(v[1]));
    },
  );
  return g;
}
/* le géant en laine : il triple de taille en deux secondes, et il fallait huit grandes images pour le suivre, peintes en plein cri. Elles sont prêtes bien
   avant : lui, de plus en plus apaisé, puis trois tailles, chacune juste assez grande pour ce que l'écran en montre */
let _gp = [];
const GEANTS = [
  [118, 1],
  [118, 2],
  [118, 3],
  [171, 0],
  [241, 0],
  [340, 0],
];
function geantsPrets(q, k0, V, px) {
  const X = 200,
    Y = V.H * 0.43;
  if (_gp.length && (_gp.k0 !== k0 || _gp.q !== q)) geantsRends();
  _gp.k0 = k0;
  _gp.q = q;
  let g = _gp[_gp.length - 1];
  if (!g || !g.lent) {
    if (_gp.length >= GEANTS.length) return true;
    const [a0, e] = GEANTS[_gp.length],
      a = a0 * q,
      D = a * 1.9 + 14,
      z = 0.8,
      y = Y - Math.max(0, a * z - 122 * q) * 0.66,
      k = e || a0 > 300 ? k0 : Math.min(k0, 2.4) /* ces deux-là ne passent qu'un instant */,
      l = Math.min(D, (Math.max(X - V.L, V.R - X) + 24) / z),
      h = Math.min(D, (y + 60) / z);
    if (!px) return false;
    g = laineN(toile(2 * l * k, (h + Math.min(D, a * 1.42)) * k), a, e, k, l, h, 0);
    _gp.push(g);
    return false;
  }
  if (px && g.lent.donne(px)) {
    g.lent = null;
    tot(g.im);
  }
  return false;
}
function geantsRends() {
  for (const g of _gp) g.im.width = g.im.height = 1;
  _gp = [];
}
const imageV = (c, G, r, cri, px, py) => {
  const z = (r / G.r) * (1 + 0.025 * cri);
  c.drawImage(G.im, px - G.l * z, py - G.h * z, (G.im.width / G.k) * z, (G.im.height / G.k) * z);
};
function gardienVacarme(c, x, y, r, t, calme, cri, dort, V) {
  [x, y, r, calme, cri, MAINS, PLISSE] = raccord(0, [x, y, r, calme, cri, MAINS, PLISSE]);
  if (ST !== "laine") return gardienPeintR(c, x, y, r, t, calme, cri, dort);
  /* en laine : une image gardée, étirée d'un rien quand il grossit. Avant qu'elle ne soit plus nette, la suivante se peint à côté, un peu à chaque image,
     puis prend sa place ; seuls ses yeux et sa bouche se dessinent à chaque image. Géant, on ne garde que ce que l'écran montre */
  const v = CALME ? 0 : 1,
    e = Math.round(calme * 10),
    k0 = Math.min(K, 2.8),
    bon = (g) => g && g.e === e && r <= g.r * 1.13 && r >= g.r * 0.8 && g.k >= k0 * 0.8,
    loin = (g) => Math.abs(Math.log(r / g.r)) + Math.abs(e - g.e) * 0.03,
    P = !dort && _gp.find((g) => !g.lent && Math.abs(e - g.e) <= (g.r > 160 && !g.e ? 1 : 0) && r <= g.r * 1.13 && r >= g.r * 0.8 && g.k >= k0 * 0.8);
  if (P) {
    /* elle attendait son tour */
    if (_gv && _gv.im !== P.im) {
      if (!_gv.pr) _gw = _gv;
      _gv = { ...P, pr: 1 };
    }
  } else if (!bon(_gv)) {
    const vite = !_gv || r > _gv.r * 1.6 || r < _gv.r * 0.5 || Math.abs(e - _gv.e) > 4 || _gv.k < k0 * 0.6;
    if (!bon(_gw) && (!_gw || !_gw.lent || vite || r > _gw.r * 1.35 || r < _gw.r * 0.7)) {
      const monte = _gv && r > _gv.r * 1.02,
        a = r * (monte ? 1.2 : 0.97),
        D = a * 1.9 + 14,
        z = monte ? 1.23 : 1.1;
      laineV(a, e, k0, Math.min(D * 1.06, (Math.max(x - V.L, V.R - x) + 24) * z), Math.min(D * 1.06, (y + 60) * z), Math.min(D * 1.06, a * 1.42), dort);
    }
    if (_gw.lent && (vite ? _gw.lent.avance(1e9) : _gw.lent.donne(c.canvas.width * c.canvas.height * 0.4))) _gw.lent = null;
    if (!_gw.lent && (vite || loin(_gw) < loin(_gv))) [_gv, _gw] = [_gw, _gv && _gv.pr ? null : _gv];
  }
  const px = x + Math.sin(t * 33) * 2.6 * cri * v,
    py = y + Math.cos(t * 29) * 2.2 * cri * v;
  imageV(c, _gv, r, cri, px, py);
  c.save();
  c.translate(px, py);
  c.lineCap = c.lineJoin = "round";
  visageV(c, r, 1 - calme, calme, cri, dort);
  c.restore();
}
/* il se bouche les oreilles : tout ce bruit lui fait mal, à lui aussi. MAINS : de 0 (au repos) à 1 (sur les oreilles) ; PLISSE : il tressaille */
let MAINS = 0,
  PLISSE = 0;
/* ses yeux et sa bouche */
function visageV(c, r, h, calme, cri, dort) {
  const e = r * 0.36,
    ey = -r * 0.2,
    z = r * 0.21;
  c.strokeStyle = "#1c1748";
  c.lineWidth = r * 0.075;
  for (const s of [-1, 1]) {
    if (dort === 2 ? s < 0 : dort) {
      c.beginPath();
      c.arc(s * e, ey, z * 0.8, 0.3, PI - 0.3);
      c.stroke();
    } else if (cri > 0.3 || PLISSE > 0.25) {
      c.beginPath();
      c.moveTo(s * (e + z * 0.8), ey - z * 0.7);
      c.lineTo(s * (e - z * 0.7), ey);
      c.lineTo(s * (e + z * 0.8), ey + z * 0.7);
      c.stroke();
    } else {
      rond(c, s * e, ey, z);
      c.fillStyle = "#fff8ec";
      c.fill();
      rond(c, s * e, ey + z * 0.12, z * (0.42 + calme * 0.14));
      c.fillStyle = "#1c1748";
      c.fill();
      rond(c, s * e - z * 0.16, ey - z * 0.1, z * 0.14);
      c.fillStyle = "#fff";
      c.fill();
      /* des sourcils de quelqu'un qui a mal, jamais de colère */ c.beginPath();
      c.moveTo(s * (e + z * 1.05), ey - z * (1.25 - 0.27 * h));
      c.quadraticCurveTo(s * (e + z * 0.1), ey - z * (1.6 + 0.02 * h), s * (e - z * 0.75), ey - z * (1.55 + 0.17 * h));
      c.stroke();
    }
    ell(c, s * r * 0.62, r * 0.14, r * 0.13, r * 0.08);
    c.fillStyle = `rgba(255,150,170,${0.25 + calme * 0.4})`;
    c.fill();
  }
  if (cri > 0.04) {
    const o = 0.16 + cri * 0.3;
    ell(c, 0, r * 0.36, r * (0.24 + cri * 0.16), r * o);
    c.fillStyle = "#3a0f3e";
    c.fill();
    /* la langue : seulement ce qui tient dans la bouche, dessiné d'un trait (une découpe coûterait dix fois plus) */
    const A = r * (0.24 + cri * 0.16),
      a = r * 0.24,
      b = r * o * 0.6,
      y1 = r * 0.36,
      y2 = r * (0.36 + o * 0.75);
    c.beginPath();
    for (let i = 0; i <= 48; i++) {
      const w = -PI / 2 + (i / 24) * PI,
        haut = i <= 24,
        x = a * Math.sin(haut ? w : PI - w),
        e = b * Math.sqrt(Math.max(0, 1 - (x / a) ** 2)),
        fond = y1 + r * o * Math.sqrt(Math.max(0, 1 - (x / A) ** 2));
      c[i ? "lineTo" : "moveTo"](x, Math.min(haut ? y2 - e : y2 + e, fond));
    }
    c.closePath();
    c.fillStyle = "#ff7f95";
    c.fill();
  } else {
    c.beginPath();
    if (dort || calme > 0.6) c.arc(0, r * 0.2, r * 0.19, 0.4, PI - 0.4);
    else for (let i = 0; i <= 6; i++) c[i ? "lineTo" : "moveTo"](-r * 0.2 + (i / 6) * r * 0.4, r * 0.34 + (i % 2 ? -1 : 1) * r * 0.035);
    c.stroke();
  }
}
function gardienPeint(c, x, y, r, t, calme, cri, dort, fixe, sansVisage) {
  const v = CALME ? 0 : 1,
    h = 1 - calme,
    col = calme < 0.5 ? mix("#4a55c8", "#7f7fe0", calme * 2) : mix("#7f7fe0", "#8fc4f2", calme * 2 - 1),
    L = ST === "laine";
  c.save();
  fixe || c.translate(x + Math.sin(t * 33) * 2.6 * cri * v, y + Math.cos(t * 29) * 2.2 * cri * v);
  c.lineCap = c.lineJoin = "round";
  if (ST !== "laine") halo(c, 0, 0, r * 2.2, col, 0.55);
  /* deux pavillons, comme des trompes de coquillage */
  if (h > 0.02 || !L)
    for (const s of [-1, 1]) {
      const k = 0.35 + 0.65 * h,
        o = 1 + cri * 0.22;
      c.save();
      c.scale(s, 1);
      c.rotate(-0.34 - cri * 0.1);
      c.beginPath();
      c.moveTo(r * 0.66, -r * 0.2);
      c.quadraticCurveTo(r * 1.1, -r * 0.16, r * (0.95 + 0.55 * k), -r * 0.44 * o * k);
      c.lineTo(r * (0.95 + 0.55 * k), r * 0.44 * o * k);
      c.quadraticCurveTo(r * 1.1, r * 0.16, r * 0.66, r * 0.2);
      c.closePath();
      P(c, "#ffb27a", -r * 0.4, r * 0.4);
      ell(c, r * (0.95 + 0.55 * k), 0, r * 0.13 * k, r * 0.44 * o * k);
      P(c, "#a83f6e", -r * 0.4, r * 0.4, { o: 1 });
      c.restore();
    }
  const pointe = (i) => {
    const a = (i / 12) * TAU + 0.13,
      l = r * (1.04 + (0.24 + 0.1 * cri) * h + 0.05 * h * Math.sin(t * 13 * v + i * 2.4));
    c.moveTo(Math.cos(a - 0.24) * r * 0.9, Math.sin(a - 0.24) * r * 0.9);
    c.quadraticCurveTo(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * l, Math.sin(a) * l);
    c.quadraticCurveTo(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 0.24) * r * 0.9, Math.sin(a + 0.24) * r * 0.9);
    c.closePath();
  };
  /* en laine, une seule ombre pour les douze pointes */ if (L) {
    c.beginPath();
    for (let i = 0; i < 12; i++) pointe(i);
    ombre(c, 6, 4, 0.36);
    c.fillStyle = teinter(col);
    c.fill();
    sansOmbre(c);
  }
  for (let i = 0; i < 12; i++) {
    c.beginPath();
    pointe(i);
    P(c, i % 2 ? clair(col, 0.2) : fonce(col, 0.14), -r, r, L ? { so: 1 } : {});
  }
  rond(c, 0, 0, r);
  P(c, col, -r, r, { o: 4, b: [-r, -r, r * 2, r * 2], p: r / 6 });
  if (!sansVisage) visageV(c, r, h, calme, cri, dort);
  /* la laine de Filou : un cache-oreilles tout doux */
  if (L) {
    c.beginPath();
    c.arc(0, -r * 0.02, r * 1.05, PI * 1.03, PI * 1.97);
    brin(c, LAINES[0], r * 0.2);
    for (const s of [-1, 1]) boule(c, s * r * 1.04, r * 0.06, r * 0.36, s < 0 ? 0 : 1, s * 0.7);
  }
  c.restore();
}
function mainsVR(c, r, col, calme) {
  const u = doux(MAINS);
  /* posées sur ses oreilles, elles ne changent plus : deux images, assez fines pour le grand zoom */
  if (u > 0.97 && r <= 150 && ST !== "laine" && calme < 0.01 && mainsV(K)) {
    const z = r / 100;
    for (const [i, x] of [
      [0, -140],
      [1, 50],
    ])
      c.drawImage(_mv.im[i], x * z, -55 * z, 90 * z, 145 * z);
    return;
  }
  mainsVD(c, r, col, u, [-1, 1]);
}
let _mv = null;
function mainsV(k) {
  if (_mv && _mv.k === k) return true;
  const z = Math.min(k * 2 * 1.34, 7.5),
    im = [-1, 1].map((s, i) => {
      const e = toile(90 * z, 145 * z),
        q = e.getContext("2d");
      q.scale(z, z);
      q.translate(i ? -50 : 140, 55);
      q.lineCap = q.lineJoin = "round";
      mainsVD(q, 100, "#4a55c8", 1, [s]);
      return e;
    });
  _mv = { k, im };
  tot(...im);
  return true;
}
function mainsVD(c, r, col, u, cotes) {
  for (const s of cotes) {
    const x = s * r * lerp(0.86, 0.93, u),
      y = r * lerp(0.56, -0.13, u);
    c.beginPath();
    c.moveTo(s * r * 0.62, r * 0.7);
    c.quadraticCurveTo(s * r * lerp(0.98, 1.2, u), r * lerp(0.74, 0.42, u), x, y);
    const cb = teinter(clair(col, 0.12)),
      om = teinter("#231a66"),
      tr = (d) => {
        c.beginPath();
        c.moveTo(s * r * 0.62, r * 0.7 + d);
        c.quadraticCurveTo(s * r * lerp(0.98, 1.2, u), r * lerp(0.74, 0.42, u) + d, x, y + d);
      };
    ombreD(
      c,
      () => {
        c.beginPath();
        c.moveTo(s * r * 0.9, r * 0.44);
        c.quadraticCurveTo(s * r * lerp(0.96, 1.06, u), r * lerp(0.5, 0.2, u), x, y);
      },
      r * 0.27,
      om,
      0.14,
    );
    const ga = c.createLinearGradient(s * r * 0.62, r * 0.7, x, y);
    ga.addColorStop(0, al(mix(cb, om, 0.2), 0));
    ga.addColorStop(0.5, al(mix(cb, om, 0.16), 0.75));
    ga.addColorStop(1, mix(cb, om, 0.06));
    tr(0);
    c.lineCap = "round";
    c.lineWidth = r * 0.2;
    c.strokeStyle = ga;
    c.stroke();

    ombreD(c, () => ell(c, x, y, r * 0.2, r * 0.24), r * 0.09, om, 0.26);
    const gm = c.createRadialGradient(x - r * 0.05, y - r * 0.08, r * 0.01, x, y, r * 0.27);
    gm.addColorStop(0, clair(cb, 0.4));
    gm.addColorStop(0.5, clair(cb, 0.08));
    gm.addColorStop(1, mix(cb, om, 0.36));
    ell(c, x, y, r * 0.205, r * 0.245);
    c.fillStyle = gm;
    c.fill();
  }
}
/* les plis de sa peau, et la lumière qui monte dedans quand il crie */
function plisV(c, r, col, h, cri) {
  const z = r * 0.035 * h * (1 + cri);
  ombreD(
    c,
    () => {
      c.beginPath();
      for (let j = 0; j < 3; j++) {
        const R0 = r * (0.56 + j * 0.17),
          N = 2 * Math.round(15 + j * 4);
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * TAU + j,
            k = R0 + (i % 2 ? z : -z);
          c[i ? "lineTo" : "moveTo"](Math.cos(a) * k, r * 0.1 + Math.sin(a) * k);
        }
      }
    },
    r * 0.05,
    clair(teinter(col), 0.6),
    lerp(0.1, 0.13, h) * (r > 150 ? 0.7 : 1),
    r > 150 ? 6 : 3,
  );
  halo(c, 0, r * 0.4, r * 0.75, mix(clair(teinter(col), 0.5), "#ff9fc0", 0.8 * cri), 0.3 + 0.35 * cri);
  halo(c, 0, -r * 0.95, r * 0.8, clair(teinter(col), 0.7), 0.35);
}
/* gardés en deux images, la bouche fermée et grande ouverte : entre les deux, on passe de l'une à l'autre. C'est doux partout, une finesse moyenne suffit.
   Les tracer à chaque image, découpés dans son corps, était le plus lourd de tout le combat. Pareil pour son calme : cinq étapes (n = 0 à 4), et on passe
   de l'une à l'autre, au lieu d'en repeindre deux à chaque image dès qu'il se calme ou s'énerve */
const _pl = new Map();
function plisG(n, gros, q) {
  const k = [n, gros, q].join();
  let I = _pl.get(k);
  if (I) {
    /* celle qui sert le moins part la première */
    _pl.delete(k);
    _pl.set(k, I);
    return I;
  }
  const v = _pl.size > 7 ? _pl.keys().next().value : null,
    vieux = v ? _pl.get(v) : null,
    d = 2 * q + 8,
    R = gros ? 200 : 100;
  if (v) _pl.delete(v);
  I = [0, 1].map((cri) => {
    const e = vieux && vieux[cri].width === d ? vieux[cri] : toile(d, d),
      o = e.getContext("2d");
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.clearRect(0, 0, d, d);
    o.setTransform(q / R, 0, 0, q / R, d / 2, d / 2);
    o.save();
    dansRond(o, 0, 0, R);
    plisV(o, R, teinteV(n / 4), 1 - n / 4, cri);
    o.restore();
    return e;
  });
  _pl.set(k, I);
  tot(...I);
  return I;
}
function plisI(c, r, calme, cri) {
  const m = c.getTransform(),
    q = r * Math.hypot(m.a, m.b) > 420 ? 460 : 280,
    n = Math.min(3, Math.floor(cl(calme) * 4)),
    w = cl(calme) * 4 - n,
    z = (r / q) * (2 * q + 8),
    a = c.globalAlpha,
    k = cl(cri);
  for (const [e, g] of [
    [n, 1 - w],
    [n + 1, w],
  ])
    for (const [i, f] of [
      [0, g * (1 - k)],
      [1, g * k],
    ])
      if (f > 0.02) {
        c.globalAlpha = a * f;
        c.drawImage(plisG(e, r > 150 ? 1 : 0, q)[i], -z / 2, -z / 2, z, z);
      }
  c.globalAlpha = a;
}
function gardienPeintR(c, x, y, r, t, calme, cri, dort, fixe, sansVisage) {
  const v = CALME ? 0 : 1,
    h = 1 - calme,
    col = calme < 0.5 ? mix("#4a55c8", "#7f7fe0", calme * 2) : mix("#7f7fe0", "#8fc4f2", calme * 2 - 1),
    L = ST === "laine";
  c.save();
  fixe || c.translate(x + Math.sin(t * 33) * 2.6 * cri * v, y + Math.cos(t * 29) * 2.2 * cri * v);
  c.lineCap = c.lineJoin = "round";
  if (ST !== "laine") halo(c, 0, 0, r * 2.2, mix(col, "#ffb8d6", 0.4 * cri), 0.55);
  /* deux pavillons, comme des trompes de coquillage */
  if (h > 0.02 || !L)
    for (const s of [-1, 1]) {
      const k = 0.35 + 0.65 * h,
        o = 1 + cri * 0.22;
      c.save();
      c.scale(s, 1);
      c.rotate(-0.34 - cri * 0.1);
      c.beginPath();
      c.moveTo(r * 0.66, -r * 0.2);
      c.quadraticCurveTo(r * 1.1, -r * 0.16, r * (0.95 + 0.55 * k), -r * 0.44 * o * k);
      c.lineTo(r * (0.95 + 0.55 * k), r * 0.44 * o * k);
      c.quadraticCurveTo(r * 1.1, r * 0.16, r * 0.66, r * 0.2);
      c.closePath();
      const X1 = r * (0.95 + 0.55 * k),
        O1 = r * 0.44 * o * k,
        pe = teinter("#ffb27a"),
        ro = teinter("#a83f6e");
      let gp = c.createLinearGradient(r * 0.62, 0, X1, 0);
      gp.addColorStop(0, mix(pe, ro, 0.62));
      gp.addColorStop(0.5, mix(pe, ro, 0.16));
      gp.addColorStop(1, clair(pe, 0.3));
      c.fillStyle = gp;
      c.fill();
      gp = c.createLinearGradient(0, -O1, 0, O1);
      gp.addColorStop(0, "rgba(255,250,235,.42)");
      gp.addColorStop(0.4, "rgba(255,250,235,0)");
      gp.addColorStop(0.6, "rgba(96,30,110,0)");
      gp.addColorStop(1, "rgba(96,30,110,.42)");
      c.fillStyle = gp;
      c.fill();
      ombreD(
        c,
        () => {
          c.beginPath();
          for (const u of [-0.6, -0.2, 0.2, 0.6]) {
            c.moveTo(r * 0.68, u * r * 0.16);
            c.quadraticCurveTo(r * 1.08, u * r * 0.2, X1, u * O1);
          }
        },
        r * 0.05,
        ro,
        0.26,
        3,
      );
      ell(c, X1, 0, r * 0.15 * k, O1 * 1.02);
      c.fillStyle = clair(pe, 0.4);
      c.fill();
      gp = c.createRadialGradient(X1 - r * 0.03, 0, 0, X1, 0, O1);
      gp.addColorStop(0, mix(teinter("#4a1650"), "#ff9a8a", 0.5 * cri));
      gp.addColorStop(0.55, mix(ro, "#ff9a8a", 0.4 * cri));
      gp.addColorStop(1, mix(ro, pe, 0.35));
      ell(c, X1, 0, r * 0.115 * k, O1 * 0.93);
      c.fillStyle = gp;
      c.fill();
      c.restore();
    }
  const pointe = (i) => {
    const a = (i / 12) * TAU + 0.13,
      l = r * (1.04 + (0.24 + 0.1 * cri) * h + 0.05 * h * Math.sin(t * 13 * v + i * 2.4));
    c.moveTo(Math.cos(a - 0.24) * r * 0.9, Math.sin(a - 0.24) * r * 0.9);
    c.quadraticCurveTo(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * l, Math.sin(a) * l);
    c.quadraticCurveTo(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 0.24) * r * 0.9, Math.sin(a + 0.24) * r * 0.9);
    c.closePath();
  };
  /* en laine, une seule ombre pour les douze pointes */ if (L) {
    c.beginPath();
    for (let i = 0; i < 12; i++) pointe(i);
    ombre(c, 6, 4, 0.36);
    c.fillStyle = teinter(col);
    c.fill();
    sansOmbre(c);
  }
  for (let i = 0; i < 2; i++) {
    c.beginPath();
    for (let j = i; j < 12; j += 2) pointe(j);
    const e = teinter(i % 2 ? clair(col, 0.16) : col),
      gp = c.createRadialGradient(0, 0, r * 0.88, 0, 0, r * (1.06 + (0.24 + 0.1 * cri) * h));
    gp.addColorStop(0, mix(e, teinter("#2a2288"), 0.3));
    gp.addColorStop(0.45, e);
    gp.addColorStop(1, mix(clair(e, 0.55), "#ffb8d6", 0.45 * h));
    c.fillStyle = gp;
    c.fill();
  }
  if (L || fixe || DEC || SOLIDE) peauV(c, r, col, calme, (c) => plisV(c, r, col, h, cri));
  else {
    corpsV(c, r, calme);
    plisI(c, r, calme, cri);
  }
  if (!sansVisage) visageV(c, r, h, calme, cri, dort);
  if (!L && MAINS > 0.01) mainsVR(c, r, col, calme);
  /* la laine de Filou : un cache-oreilles tout doux */
  if (L) {
    c.beginPath();
    c.arc(0, -r * 0.02, r * 1.05, PI * 1.03, PI * 1.97);
    brin(c, LAINES[0], r * 0.2);
    for (const s of [-1, 1]) boule(c, s * r * 1.04, r * 0.06, r * 0.36, s < 0 ? 0 : 1, s * 0.7);
  }
  c.restore();
}

/* le corps du Vacarme : sa peau, sa lumière, ses grains. C'est le plus lourd, et ça ne change qu'avec sa taille et son calme : une image
   gardée. Avant qu'elle perde sa finesse, la suivante se peint à côté, un peu à chaque image, puis prend sa place. Ses plis, ses
   pointes, ses trompes et son visage, eux, bougent toujours */
let _cv = null,
  _cw = null,
  _cp = null; /* celle du grand zoom, puis celle du géant : peintes pendant le combat, bien avant de servir */
function corpsNeuf(r, n, gros, q, o) {
  const d = Math.ceil(q * 2 + 12),
    im = o && o.width >= d && o.width < d * 1.7 ? o : toile(d * 1.08, d * 1.08),
    k = im.getContext("2d");
  k.setTransform(1, 0, 0, 1, 0, 0);
  k.clearRect(0, 0, im.width, im.height);
  k.setTransform(q / r, 0, 0, q / r, im.width / 2, im.height / 2);
  k.lineCap = k.lineJoin = "round";
  return {
    im,
    n,
    gros,
    px: q,
    lent: new Lent(
      k,
      function* (k) {
        peauV(k, r, teinteV(n), n);
      },
      () => {
        const v = K;
        return () => (K = v);
      },
    ),
  };
}
function corpsV(c, r, calme) {
  const m = c.getTransform(),
    n = Math.round(calme * 24) / 24,
    gros = r > 150 ? 1 : 0,
    px = Math.min(r * Math.hypot(m.a, m.b), 950),
    bon = (g, k) => g && g.n === n && g.gros === gros && px <= g.px * k && px > g.px * 0.6,
    neuf = () => (_cw = corpsNeuf(r, n, gros, Math.min(px * 1.2, 950), _cw && _cw.im));
  const pr = _cp && !_cp.lent ? _cp : null;
  let G = _cv;
  /* celle d'avance. Le géant surgit en changeant un peu de couleur : la sienne sert tout de suite, plutôt que d'en peindre trois en route */
  if (!bon(_cv, 1.04) && pr && (bon(pr, 1.04) || (gros && pr.gros && n - pr.n < 0.13 && px > pr.px * 0.6))) G = pr;
  else if (!bon(_cv, 1.04)) {
    if (!bon(_cw, 1.04)) neuf();
    if (!_cw.lent) [_cv, _cw] = [_cw, _cv]; /* elle est déjà prête */
    if (!bon(_cv, 1.04)) {
      /* en attendant, la plus proche des deux ; tout de suite, s'il n'y a rien à montrer */
      const L = (g) => (g ? Math.abs(Math.log(px / g.px)) + Math.abs(n - g.n) * 2 : 9),
        A = L(pr) < L(_cv) ? pr : _cv,
        vite = !A || px > A.px * 1.35 || Math.abs(n - A.n) > 0.2;
      if (vite ? (_cw.lent.avance(1e9), 1) : _cw.lent.donne(c.canvas.width * c.canvas.height * 0.3)) {
        _cw.lent = null;
        [_cv, _cw] = [_cw, _cv];
        G = _cv;
      } else G = A;
    } else G = _cv;
  }
  const z = (r / G.px) * G.im.width;
  c.drawImage(G.im, -z / 2, -z / 2, z, z);
}
/* le grand zoom et l'arrivée de la laine : ses deux corps sont prêts d'avance, rien ne se peint plus à ce moment-là. rz = sa taille au plus fort, k = le plus près
   de la caméra, rl = sa taille quand la laine arrive ; px = combien peindre cette fois (0 : seulement réserver la place) ; vrai quand tout est prêt */
function corpsPrets(rz, k, rl, k0, px) {
  const D = (rl * 1.9 + 14) * 1.06,
    la = (g) => g && !g.e && Math.abs(g.r - rl) < 1 && Math.abs(g.k - k0) < 0.01;
  if (!la(_gv) && !la(_gw)) laineV(rl, 0, k0, D, D, D, 0);
  mainsV(k / 2);
  for (const [n, q] of [
    [0, 280],
    [1, 280],
    [2, 280],
    [0, 460],
  ])
    plisG(n, 0, q);
  if (!corpsPret(rz, k, px)) return false;
  if (la(_gw) && _gw.lent) {
    if (px && _gw.lent.donne(px)) {
      _gw.lent = null;
      tot(_gw.im);
    }
    return false;
  }
  return true;
}
function corpsPret(r, k, px) {
  const q = Math.min(r * k, 950),
    gros = r > 150 ? 1 : 0;
  if (gros) plisG(0, 1, 460);
  if (!_cp || _cp.gros !== gros || Math.abs(_cp.px - q) > 2) _cp = corpsNeuf(r, 0, gros, q, _cp && _cp.im);
  if (!_cp.lent) return true;
  if (px && _cp.lent.donne(px)) {
    _cp.lent = null;
    tot(_cp.im);
  }
  return false;
}
function corpsRends() {
  TOT.length = 0;
  for (const g of [_cp, _gv, _gw]) if (g) g.im.width = g.im.height = 1; /* la mémoire revient tout de suite */
  if (_mv) for (const e of _mv.im) e.width = e.height = 1;
  for (const I of _pl.values()) for (const e of I) e.width = e.height = 1;
  _pl.clear();
  geantsRends();
  _cp = _gv = _gw = _mv = null;
}
const teinteV = (calme) => (calme < 0.5 ? mix("#4a55c8", "#7f7fe0", calme * 2) : mix("#7f7fe0", "#8fc4f2", calme * 2 - 1));
function peauV(c, r, col, calme, f) {
  rond(c, 0, 0, r);
  chair(c, col, [-r, -r, 2 * r, 2 * r], {
    ly: 0.34,
    l: lerp(0.24, 0.34, calme),
    om: 0.4,
    g: r > 150 ? 0 : 0.46,
    r: 0.3,
    n: [0.3, 0.27, 0.24, 0.21, 0.18, 0.15, 0.12, 0.09, 0.06, 0.03],
    f(c) {
      /* de tout près, sa peau reste nette : des nuages de lumière et des grains bien ronds */
      if (r > 150) {
        for (let i = 0; i < 26; i++)
          halo(
            c,
            (rnd(i * 3 + 1) * 2 - 1) * r,
            (rnd(i * 3 + 2) * 2 - 1) * r,
            r * (0.12 + 0.2 * rnd(i + 80)),
            i % 2 ? clair(teinter(col), 0.6) : teinter("#2f2590"),
            0.22,
          );
        for (let i = 0; i < 70; i++) {
          rond(c, (rnd(i + 300) * 2 - 1) * r, (rnd(i + 500) * 2 - 1) * r, r * (0.004 + 0.007 * rnd(i + 700)));
          c.fillStyle = "rgba(255,255,255,.3)";
          c.fill();
        }
      }
      if (f) f(c);
    },
  });
}

/* le tourbillon : cinq bras de lumière qui s'enroulent vers sa bouche, et ce que la mer perd en route */
function siphon(c, x, y, v, a, q, H) {
  const R = H * 0.7,
    g = c.createRadialGradient(x, y, 40 * q, x, y, R);
  g.addColorStop(0, "rgba(255,206,226,.95)");
  g.addColorStop(0.3, "rgba(196,170,255,.62)");
  g.addColorStop(0.7, "rgba(130,176,255,.3)");
  g.addColorStop(1, "rgba(120,170,255,0)");
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.globalAlpha *= cl(v * 1.3);
  const g0 = c.globalAlpha;
  /* le creux, tout noir au milieu */ const n = c.createRadialGradient(x, y, 20, x, y, R * 0.8);
  n.addColorStop(0, `rgba(8,4,38,${0.85 * cl(v)})`);
  n.addColorStop(0.45, `rgba(12,8,56,${0.5 * cl(v)})`);
  n.addColorStop(1, "rgba(12,8,56,0)");
  c.fillStyle = n;
  c.fillRect(x - R, y - R, 2 * R, 2 * R);
  /* six nappes d'eau qui s'enroulent, larges au bord, fines à la bouche */ const N = 40,
    pt = (k, u, l) => {
      const b = (k * TAU) / 6 + u * 3.3 + a * 0.62 + l * (0.1 + 0.26 * u),
        r = 30 * q + u * R;
      c.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r * 0.92);
    };
  c.fillStyle = c.strokeStyle = g;
  c.beginPath();
  for (let k = 0; k < 6; k++) {
    c.moveTo(x, y);
    for (let i = 0; i <= N; i++) pt(k, i / N, 0);
    for (let i = N; i >= 0; i--) pt(k, i / N, 1);
    c.closePath();
  }
  c.globalAlpha = g0 * 0.3;
  c.fill();
  /* des filets d'eau dans chaque nappe, jamais tous de la même longueur */ c.beginPath();
  for (let k = 0; k < 6; k++)
    for (const [l, u0, u1] of [
      [0.02, 0, 0.92],
      [0.3, 0.12, 0.7],
      [0.55, 0.3, 1],
      [0.85, 0.05, 0.6],
      [1.35, 0.35, 0.95],
    ]) {
      const b = (k * TAU) / 6 + u0 * 3.3 + a * 0.62 + l * (0.1 + 0.26 * u0),
        r = 30 * q + u0 * R;
      c.moveTo(x + Math.cos(b) * r, y + Math.sin(b) * r * 0.92);
      for (let i = 1; i <= 24; i++) pt(k, lerp(u0, u1, i / 24), l);
    }
  c.globalAlpha = g0 * 0.95;
  c.lineWidth = 2.6;
  c.stroke();
  c.globalAlpha = g0;
  for (let i = 0; i < 34; i++) {
    const k = (a * (0.09 + rnd(i) * 0.05) + rnd(i + 3)) % 1,
      r = lerp(R * 0.96, 30 * q, Math.pow(k, 1.25)),
      b = rnd(i + 7) * TAU + a * 0.5 + 3.2 * k * k,
      X = x + Math.cos(b) * r,
      Y = y + Math.sin(b) * r * 0.92,
      f = Math.min(1, k * 6, (1 - k) * 5) * cl(v * 1.4),
      s = (1.35 - 0.8 * k) * q;
    if (i % 3) bulle(c, X, Y, (3 + rnd(i + 5) * 6) * s, f * 0.9);
    else {
      c.save();
      c.globalAlpha = g0 * f;
      c.translate(X, Y);
      c.rotate(b + a);
      c.beginPath();
      c.moveTo(-17 * s, 0);
      c.quadraticCurveTo(0, -9 * s, 17 * s, 0);
      c.quadraticCurveTo(0, 6 * s, -17 * s, 0);
      c.closePath();
      c.fillStyle = i % 2 ? "#58c79a" : "#7fd8b8";
      c.fill();
      c.restore();
    }
  }
  c.restore();
}
/* l'écharpe qu'on enroule autour de lui, tour après tour */
function echarpe(c, x, y, r, n) {
  for (let i = 0; i < 3; i++) {
    const u = cl(n * 3 - i);
    if (u <= 0.02) continue;
    const h = r * (0.93 - 0.2 * i),
      w = Math.sqrt(1 - Math.min(0.82, (h / r) ** 2)) * r * 1.04,
      N = Math.ceil(12 * u);
    c.beginPath();
    for (let k = 0; k <= N; k++) {
      const a = (k / N) * u;
      c[k ? "lineTo" : "moveTo"](x - w + 2 * w * a, y + h - r * 0.1 + Math.sin(a * PI) * r * 0.13);
    }
    brin(c, LAINES[(i + 1) % LAINES.length], r * 0.19);
  }
}
/* un ami, tout autour de lui à la fin : il a retrouvé sa taille et sa voix */
function ami(c, e, t, X, Y, q, part = 0) {
  if (part >= 1) return;
  const u = doux(e.a),
    v = CALME ? 0 : 1,
    col = VOIXG[e.i],
    R = 41 * q * u;
  e.x = X + e.ca * (142 + 26 * part * v);
  e.y = Y + e.sa * 134 * q + Math.sin(t * 1.7 + e.i) * 4 * v - 30 * q * part * v;
  c.save();
  c.globalAlpha *= u * (1 - part);
  halo(c, e.x, e.y, 60 * q, col, 0.6);
  rond(c, e.x, e.y, R);
  c.lineWidth = 3;
  c.strokeStyle = al(col, 0.9);
  c.stroke();
  const k = v ? (t * 0.55 + e.i * 0.21) % 1 : 0.4;
  rond(c, e.x, e.y, R + k * 28 * q);
  c.lineWidth = 2.4 * (1 - k);
  c.strokeStyle = al(col, 0.7 * (1 - k));
  c.stroke();
  portraitG(c, e.i, e.x, e.y, 70 * q * u, Math.sin(t * 2.6 + e.i) * 0.09 * v);
  c.restore();
}

JEUX.vacarme = (V) => {
  const H = V.H,
    q = cl(H / 780, 0.7, 1),
    X = 200,
    Y = H * 0.43,
    ZY = H * 0.83,
    SY = Y - 128 * q,
    fx = FX(),
    TOURS = [8, 11, 9],
    DUR = 17,
    CRIS = [1.4, 5.4, 9.4, 13, 15.6];
  /* ses cris : a = il prend son souffle, v = quand partent les ondes, e = l'écho qui revient des deux côtés */
  const CY = [
      { a: 1.6, v: [0] },
      { a: 1.3, v: [0] },
      { a: 1.3, v: [0, 0.8] },
      { a: 1.4, v: [0], e: 1 },
      { a: 1.3, v: [0, 0.65, 1.3] },
      { a: 1.3, v: [0, 0.9], e: 1 },
      { a: 2.1, v: Array.from({ length: 11 }, (_, i) => i * 0.42), l: 1 },
    ],
    ZC = ZY - 26 * q,
    RB = 90 * q;
  const g = {
    z: { x: 200, y: ZY, s: 1.5, f: "n", r: 0, veille: 1 },
    star: { x: X, y: SY, r: 16, vie: 0.85 },
    gagne: false,
    ph: 0,
    T: 0,
    laine: 0,
    laineVient: 1 /* Filou arrivera avec sa laine : elle se peint d'avance, petit à petit, pendant le combat (vues.js, prepare) */,
    /* et lui aussi : ses deux corps du zoom, puis celui du géant */ devance: (px) =>
      g.ph === 0
        ? corpsPrets(134 * q, V.k * 2, 122 * q, Math.min(V.k, 2.8), px) && geantsPrets(q, Math.min(V.k, 2.8), V, px)
        : g.ph === 3 && !ch
          ? geantsPrets(q, Math.min(V.k, 2.8), V, px) && corpsPret(340 * q, V.k, px)
          : true,
    motH: "max(68px, 9%)",
    zo: 1,
    cam: null,
  };
  const ZM = CALME ? 1.12 : 1.95,
    FUITE = 8.4;
  let av = 0,
    a3 = 0,
    crs = 0,
    pe = 0,
    file = 0,
    pl = 0,
    deb = 0,
    hop = 0,
    couv = 0,
    tc = 0,
    touche = 0,
    br = 0.1,
    cri = 0,
    nc = 0,
    calme = 0,
    rg = 38 * q,
    B = [],
    L = [],
    AN = [],
    naitre = 0,
    doigt0 = null,
    tir = 0,
    n = 0,
    no = 0,
    pops = 0,
    zx = 200,
    tremble = 0,
    dit = 0,
    noir = 0,
    clair = 0,
    serre = 0,
    rd = 0,
    k = 0,
    rip = 0,
    gel = 0,
    eclat = 1,
    saute = 0,
    tic = 0,
    sc = 0,
    ts = 0,
    cy = 0,
    ct = 0,
    cn = 0,
    asp = 0,
    bu = 0,
    bh = 0,
    abs = 0,
    prot = 0,
    choc = 0,
    zc = 0,
    OD = [],
    dome = 0,
    dh = 0,
    creve = 0,
    rate = 0,
    tv = 0,
    ta = 0,
    vg = 0,
    vp = 0,
    plein = 0,
    nr = 0,
    nv = 0,
    na = 0,
    nagT = 0,
    nd = 0,
    nox = 0,
    noy = 0,
    big = 0,
    gy = Y,
    PO = [],
    ch = 0,
    cT = 0,
    nb = 0,
    cf = 0,
    pret = 0,
    coup = 0,
    rv = 1,
    ba = -PI / 2,
    CT = [],
    tenuF = 0,
    tn = 0,
    fn = 0,
    vuC = 0,
    xf = null,
    tour = 0,
    oc = 0,
    pose = 0,
    inc = 0,
    chau = 0;
  const RX = ZY - Y - 26 * q;
  /* de sa bouche à la place de Zeni */ const AM = Array.from({ length: 9 }, (_, i) => {
    const a = ((-90 + 40 * i) * PI) / 180;
    return { i, ca: Math.cos(a), sa: Math.sin(a), a: 0, x: 0, y: 0 };
  });
  /* chaque mot réussi le fait rapetisser, et un peu de son bruit s'échappe en bulles */ const TAILLES = [352, 302, 256, 214, 178, 146, 118, 94, 72, 54],
    CH = Choeur({
      V,
      H,
      q,
      fx,
      ZC,
      choc: (n) => {
        tremble = 1;
        g.sec = 0.8;
        cri = 0.3;
        eclat = 0.4;
        reagit(g, "ok", 0.7);
        for (let i = 0; i < 3; i++) {
          const s = tic++ * 37;
          B.push({ x: X + (rnd(s) - 0.5) * 120, y: gy + rg * 0.36, s, a: 0, R: rnd(s + 3), r: (12 + rnd(s + 5) * 9) * q, n: 1, tombe: 1, leve: 1 });
        }
      },
    });
  g.multi = 1;
  /* un toucher trop court : la main revient montrer qu'on le tient */
  g.presse = () => pret && !coup && tn > 0 && tn < 0.3;
  g.doigts = (l) => CH.doigts(l);
  let st0 = null,
    fl = 0,
    enf = 0,
    mn = 1,
    gx = X;
  g.sec = 0;
  g.monte = 0;
  g.lent = 1;
  g.centre = { x: V.R + 60, y: H * 0.84 };
  g.fi = { x: V.R + 120, y: H * 0.9, s: 1.12 * Math.max(0.82, q), o: { coq: "bobine", f: "n" } };
  const FX1 = 304;
  g.av = () => g.ph + ":" + n + ":" + pops + ":" + sc + cy + ":" + prot + ":" + vg + Math.floor(vp * 3) + ":" + rd + pret + Math.floor(tn * 9) + CH.av();
  /* la laine de Filou : son rond part de lui. rondL = dans la scène ; cercle = à l'écran, pour vues.js, qui a sa propre caméra */
  const rondL = () => (g.laine <= 0.004 || g.laine >= 0.999 ? null : { ...g.centre, r: Math.max(3, g.laine * coinR()) }),
    coinR = () =>
      Math.max(
        Math.hypot(g.centre.x - V.L, g.centre.y),
        Math.hypot(V.R - g.centre.x, g.centre.y),
        Math.hypot(g.centre.x - V.L, H - g.centre.y),
        Math.hypot(V.R - g.centre.x, H - g.centre.y),
      ) + 40;
  g.cercle = () => {
    const e = rondL();
    if (!e) return g.laine >= 0.999 ? 1 : 0;
    const m = g.cam;
    return m ? { ...versEcran(m, e), r: e.r * m.z } : e;
  };
  /* ce que la caméra voit : jamais plus loin que les bords de la scène */
  const cadreV = (t) => {
    const z = g.zo || 1,
      w = (V.R - V.L) / z,
      h = H / z,
      b = CALME ? 0 : cl((z - 1) * 2) * (g.ph === 1 ? 1.5 : 0) + 5 * (g.sec || 0),
      x = cl(200 - w / 2 + Math.sin(t * 37) * b, V.L, V.R - w),
      y = cl(H * 0.83 - 30 - h * 0.6 + Math.cos(t * 31) * b, 0, H - h);
    if (z < 1.002) return void (g.cam = null);
    const m = (g.cam = g.cam || { x: 200, y: H * 0.8 });
    m.z = z;
    m.dx = V.L - x * z - m.x + m.x * z;
    m.dy = -y * z - m.y + m.y * z;
  };
  const dire = (k, m) => {
    if (dit < k) {
      dit = k;
      g.mot = m;
    }
  };
  /* chaque toucher lance une lumière depuis Zeni. Elle va droit au bruit le plus proche ; à la fin, droit au gardien */
  const lance = (d) => {
    if (g.gagne) return;
    if (g.ph === 2) return Son.touche(0.45);
    /* le départ s'entend toujours ; l'arrivée a sa note à elle */ Son.touche(g.ph === 1 ? 1.15 : 1);
    const o0 = { x0: zx, y0: ZY - 74, t: 0 };
    saute = 1;
    if (g.ph === 3) {
      /* chaque toucher part vers le gardien et fait avancer la ligne, même pendant qu'il contre-attaque */
      if (Son.vol < 1) Son.baisse(1);
      const x = X + (rnd(tic++) - 0.5) * rg * 0.9;
      L.push({ ...o0, x, y: gy + rg * 0.12, d: 0.36, but: "g", s: tic % 3 });
      if (rd > 0) {
        const f = g.fi;
        L.push({
          x0: f.x - 48 * f.s,
          y0: f.y - 98 * f.s,
          t: -0.25,
          x: X + (rnd(tic + 7) - 0.3) * rg,
          y: gy + rg * 0.2,
          d: 0.42,
          but: "pelote",
          s: tic % 3,
        });
        f.o.lance = 1;
      }
      return;
    }
    let b = null,
      m = 78;
    for (const o of B) {
      if (o.vise) continue;
      const l = Math.hypot(o.x - d.x, o.y - d.y);
      if (l < m) {
        m = l;
        b = o;
      }
    }
    if (b) b.vise = 1;
    const surG = !b && Math.hypot(d.x - X, d.y - Y) < rg * 1.3;
    L.push({ ...o0, x: surG ? X + (d.x - X) * 0.7 : d.x, y: surG ? Y + rg * 0.7 : d.y, d: 0.24, but: b || (surG ? "mur" : null) });
    if (L.length > 24) {
      const a = L.shift();
      if (a.but && a.but.vise) a.but.vise = 0;
    }
  };
  g.bas = (d) => {
    touche = 1;
    pose = 1;
    doigt0 = d;
    tir = 0.42;
    if (ch) return CH.fini ? 0 : CH.bas(d);
    if (g.ph === 0 && sc) {
      if (sc === 2) {
        fx.pop(d.x, d.y, 4, 50, 3);
        Son.touche(0.8);
      }
      if (sc === 3) {
        nv = Math.min(420, nv + 100);
        nagT = 0.4;
      }
      return;
    }
    lance(d);
  };
  g.bouge = (d) => {
    const o = doigt0;
    doigt0 = d;
    if (ch) return CH.bouge(d);
    if (!o || g.ph || sc !== 3 || plein) return;
    /* nager : ce qui s'éloigne de sa bouche compte en entier, le reste un peu */
    const dx = d.x - o.x,
      dy = d.y - o.y,
      s = dx * Math.sin(na) + dy * Math.cos(na),
      e = Math.max(0, s) + 0.3 * Math.abs(dx * Math.cos(na) - dy * Math.sin(na));
    if (e < 0.5) return;
    nv = Math.min(430, nv + e * 3.4);
    nagT = 0.55;
    nd += e;
    if (nd > 120) {
      nd = 0;
      Son.note(2 + (tic++ % 5), 0.085, 0.7);
      fx.pop(g.z.x, g.z.y - 40, 4, 60, 4);
    }
  };
  /* à la fin, on ne le frappe pas : les neuf lumières font cercle autour de lui, et tant que le joueur le tient, elles entrent en lui une à une.
     Lâcher met en attente, rien ne se perd. Le doigt resté posé depuis le dernier mot ne compte qu'une fois le cercle vu */
  const LU = Array.from({ length: 9 }, () => 0),
    TENIR = 3.1;
  const offre = (dt) => {
    const tient = pret && pose && !coup;
    tenuF = vers(tenuF, tient ? 1 : 0, tient ? 5 : 8, dt);
    if (tient) {
      tn = Math.min(1, tn + dt / TENIR);
      Son.tenu("i", 190 + tn * 150, 0.026 * tenuF);
    } else if (pret) Son.tenu("i", 0, 0);
    tour += CALME ? 0 : dt * (0.35 + 0.9 * tenuF);
    LU.forEach((v, i) => {
      if (tn * 9 < i + 0.8 || v >= 1) return;
      LU[i] = Math.min(1, v + dt / 0.5);
      if (LU[i] < 1) return;
      Son.note(1 + i, 0.12, 1.8);
      tremble = Math.max(tremble, 0.35);
      fx.pop(X, gy, 5, 60, 4);
    });
    const e = LU.reduce((a, v) => a + (v >= 1), 0);
    calme = 0.45 + 0.05 * e;
    if (e > 8 && !coup) {
      coup = 1;
      saute = 1;
      cf = 1;
      Son.tenu("i", 0, 0);
    }
    if (coup && (fn += dt) > 0.7) apaiseV();
  };
  /* apaisé : il s'endort près d'eux. Un toucher ne coupe plus cette scène : les amis d'abord, puis ils s'effacent doucement (vues.js, g.pa) */
  const apaiseV = () => {
    g.ph = 4;
    g.T = 0;
    g.gagne = true;
    g.long = 8;
    g.passe = 7;
    g.pa = 0;
    gel = 0.55;
    eclat = 0;
    calme = 1;
    tremble = 1;
    fx.pop(X, gy, 16, 130, 7);
    Son.note(8, 0.13, 2.4);
    g.motY = "max(68px, 9%)";
    g.lu = 1;
    dire(7, PAROLES[11]);
  };
  /* en lâchant, les cris arrêtés par la bulle repartent en lumière */
  g.haut = () => {
    pose = 0;
    doigt0 = null;
    if (ch) return CH.fini ? 0 : CH.haut();
    if (g.ph === 0 && sc === 1 && abs) {
      for (let i = 0; i < Math.min(3, abs); i++)
        L.push({ x0: zx, y0: ZC - 50 * q, t: -0.12 * i, x: X + (i - 1) * 16, y: Y + rg * 0.5, d: 0.42, but: "mur" });
    }
    abs = 0;
  };
  /* un cri : une grosse onde part de lui et fonce sur Zeni ; l'écho revient des deux bords */
  /* ce qui arrête ses cris : la bulle de Zeni, le dôme de laine de Filou, puis les lumières des amis. Un seul bord sert au dessin, au choc et aux ondes : elles le touchent toujours exactement */
  const mur = () =>
    g.ph === 3
      ? ch
        ? nb > 0 && !CH.fini && !pret
          ? { x: 214, y: ZC + 40 * q, rx: 182, ry: 124 * q, c: 1 }
          : null
        : dome > 0.3
          ? { x: 214, y: ZC + 52 * q, rx: 176 * (1 + 0.03 * dh), ry: 170 * q * (1 + 0.03 * dh) }
          : null
      : bu > 0.03
        ? { x: zx, y: ZC, rx: RB * (0.5 + 0.5 * bu), ry: RB * (0.5 + 0.5 * bu), b: 1 }
        : null;
  const bord = (m, a) => {
    const e = Math.cos(a) / m.rx,
      f = Math.sin(a) / m.ry,
      l = 1 / Math.sqrt(e * e + f * f);
    if (!m.b || bh <= 0) return l;
    const d = ang(a - ba);
    /* elle s'enfonce là où le cri la frappe */ return (
      l * (1 - bh * (0.02 + 0.11 * Math.exp(-d * d * 2.6) - 0.03 * Math.exp(-(Math.abs(d) - 1.5) * (Math.abs(d) - 1.5) * 4)))
    );
  };
  /* ce que l'écran montre, avec un peu de marge : [gauche, haut, droite, bas] */
  let VI = null;
  const voit = (c) => {
    const m = c.getTransform(),
      p = 24;
    return Math.abs(m.b) + Math.abs(m.c) > 1e-6
      ? null
      : [-m.e / m.a - p, -m.f / m.d - p, (c.canvas.width - m.e) / m.a + p, (c.canvas.height - m.f) / m.d + p];
  };
  const horsVue = (a, b) =>
    VI && ((a[0] < VI[0] && b[0] < VI[0]) || (a[0] > VI[2] && b[0] > VI[2]) || (a[1] < VI[1] && b[1] < VI[1]) || (a[1] > VI[3] && b[1] > VI[3]));
  const tourMur = (c, m, k = 0) => {
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * TAU,
        l = bord(m, a) + k;
      c[i ? "lineTo" : "moveTo"](m.x + Math.cos(a) * l, m.y + Math.sin(a) * l);
    }
    c.closePath();
  };
  /* une onde qui rencontre ce bord : elle s'écrase dessus, glisse le long, puis reste brisée derrière. trait(a) la peint, a = sa force */
  const onde1 = (c, o, r, amp, N, m, trait) => {
    let D = 0,
      dir = o.dir || 0,
      u = -1,
      ga = o.ga || 0;
    if (m) {
      D = Math.hypot(m.x - o.x, m.y - o.y);
      dir = Math.atan2(m.y - o.y, m.x - o.x);
      const b = bord(m, dir + PI);
      u = (r + amp * 0.7 - (D - b)) / b;
      if (u > 0 && u < 3) {
        const w = Math.asin(Math.min(0.97, m.rx / D));
        if (u > 1) {
          ga = Math.max(ga, w * 0.98);
          o.dir = dir;
          o.ga = ga;
        }
      }
    }
    const h = u > 0 ? cl(1.2 - u * 1.1) : 0,
      hors = [],
      colle = [];
    let ou = -1,
      px = 0,
      py = 0;
    const pose = (x, y, dd) => {
      const l = dd ? colle : hors;
      if (ou !== dd) {
        if (ou >= 0) {
          if (dd) hors.push([x, y, 0]);
          l.push([px, py, 1]);
          if (m) CT.push([x, y, cl(1.6 - u * 0.8)]);
        }
        l.push([x, y, ou < 0 ? 1 : 0]);
        ou = dd;
      } else l.push([x, y, 0]);
      px = x;
      py = y;
    };
    let ax = 0,
      ay = 0,
      ai = 0;
    for (let i = 0; i <= N; i++) {
      const b = (i / N) * TAU + 0.03,
        R = r + (amp ? (i % 2 ? amp : -amp) : 0),
        x = o.x + Math.cos(b) * R,
        y = o.y + Math.sin(b) * R,
        pres = m && u > -0.6 && (i ? Math.min(Math.hypot(x - m.x, y - m.y), Math.hypot(ax - m.x, ay - m.y)) < Math.max(m.rx, m.ry) + 70 : 0),
        n = i && pres ? 5 : 1;
      for (let j = 1; j <= n; j++) {
        let X1 = i ? lerp(ax, x, j / n) : x,
          Y1 = i ? lerp(ay, y, j / n) : y,
          dd = 0;
        const bb = Math.atan2(Y1 - o.y, X1 - o.x);
        if (m) {
          const l = Math.hypot(X1 - m.x, Y1 - m.y),
            a = Math.atan2(Y1 - m.y, X1 - m.x),
            B1 = bord(m, a),
            e = l - B1;
          dd = e < 0 ? 1 : 0;
          if (e < 40) {
            const l2 = B1 + 0.5 * (e + Math.sqrt(e * e + 30)) + (amp && dd ? 5 * h * Math.abs(((j / n + (i % 2)) % 2) - 1) : 0);
            X1 = m.x + Math.cos(a) * l2;
            Y1 = m.y + Math.sin(a) * l2;
          }
        }
        if (ga && Math.abs(ang(bb - dir)) < ga && (!m || u > 1)) dd = 2;
        pose(X1, Y1, dd === 2 ? 1 : dd);
      }
      ax = x;
      ay = y;
    }
    /* seuls les bouts qu'on voit se tracent. En pointillé (amp = 0), chaque bout reprend le pointillé où il en était : rien ne saute */
    const passe = (l, f, k) => {
      let n = 0,
        s = 0,
        ici = 0;
      c.beginPath();
      for (let i = 0; i < l.length; i++) {
        const b = l[i];
        if (b[2]) {
          s = ici = 0;
          continue;
        }
        const a = l[i - 1];
        if (!a) continue;
        if (horsVue(a, b)) ici = 0;
        else {
          if (!ici) {
            if (!amp && n) {
              trait(f, k);
              c.beginPath();
            }
            if (!amp) c.lineDashOffset = s;
            c.moveTo(a[0], a[1]);
            ici = 1;
          }
          c.lineTo(b[0], b[1]);
          n++;
        }
        if (!amp) s += Math.hypot(b[0] - a[0], b[1] - a[1]);
      }
      if (n) trait(f, k);
      if (!amp) c.lineDashOffset = 0;
    };
    if (hors.length > 1) {
      passe(hors, 1, 0);
    }
    if (h > 0.02 && colle.length > 1) {
      passe(colle, h, 1);
    }
  };
  /* les ondes ne passent jamais sous le bord : ce qui les arrête reste net */
  const dehors = (c, m) => {
    if (!m) return;
    c.beginPath();
    c.rect(V.L - 90, -90, V.R - V.L + 180, H + 180);
    tourMur(c, m, m.b ? 0 : -3);
    c.clip("evenodd");
  };
  const crie = (e, f = 1, mal = br) => {
    const v = ((ZC - Y) / 0.82) * f;
    cri = 1.15;
    g.sec = 1;
    OD.push({ x: X, y: Y + rg * 0.3, r: rg, v, s: tic++ });
    if (e)
      for (const s of [-1, 1]) {
        const x = s < 0 ? V.L - 30 : V.R + 30,
          y = ZC - 90 * q;
        OD.push({ x, y, r: -v * 0.75, v, s: tic++, e: 1 });
      }
    Son.criV(0.7 * f, mal);
  };
  const final = () => {
    Son.baisse(1);
    g.ph = 1;
    g.T = 0;
    cri = 1.3;
    g.sec = 1.5;
    crie(0, 0.9, 2); /* le plus gros : sa voix se casse */
    OD.push({ x: X, y: Y + rg * 0.3, r: rg - 90, v: (ZC - Y) / 0.95, s: tic++ }, { x: X, y: Y + rg * 0.3, r: rg - 190, v: (ZC - Y) / 0.95, s: tic++ });
    AN.push(0, -0.2, -0.4, -0.6);
    dire(2, PAROLES[0]);
  };
  /* pour la page : commencer directement à un temps du combat (1 ses cris, 2 le faux calme, 3 le tourbillon, 4 tout se referme, 5 la fin à deux, 6 le géant, 7 le choeur) */
  g.va = (n) => {
    touche = 1;
    tc = DUR;
    nc = 9;
    br = 0.8;
    B = [];
    if (n === 1) {
      sc = 1;
      ts = 1;
      dit = 1;
    } else if (n === 2) {
      sc = 1;
      ts = 9;
      cy = 6;
      prot = 1;
      dit = 1.3;
    } else if (n === 3) {
      sc = 2;
      ts = 6.2;
      dit = 1.5;
      br = 0;
    } else if (n === 4) {
      sc = 3;
      dit = 1.8;
      vg = 3;
      plein = 0.3;
      nr = RX;
      asp = 0.9;
    } else {
      dit = n === 5 ? 4.4 : 5.2;
      g.ph = 3;
      g.T = 0;
      g.laine = 1;
      br = 0;
      no = 2;
      couv = 2;
      zx = 124;
      Object.assign(g.fi, { vu: 1, x: FX1 });
      Object.assign(g.fi.o, { bras: 1, boule: 26, f: "n" });
      if (n === 5) dire(4.5, PAROLES[1]);
      if (n === 6) {
        k = TOURS[0];
        dit = 4.6;
      }
      if (n === 7) {
        rd = 2;
        k = TOURS[2] - 1;
        file = 1;
        rg = 340 * q;
        g.laine = 0.6;
      }
    }
  };
  /* il aspire toute la mer : trois bourrasques, chacune plus forte. Nager les fait passer plus vite, mais elles passent toujours */
  const tourb = (dt) => {
    nagT = Math.max(0, nagT - dt);
    dire(1.7, PAROLES[2]);
    ta += dt * (CALME ? 0.5 : 1.1 + 3.4 * tv);
    if (plein) {
      /* plein à craquer : une demi-seconde où plus rien ne bouge */ plein += dt;
      asp = vers(asp, 0, 10, dt);
      tv = vers(tv, 0, 7, dt);
      nr = vers(nr, RX, 2, dt);
      na = vers(na, 0, 4, dt);
      if (plein > 0.8) final();
      return;
    }
    tv = vers(tv, 0.6 + 0.16 * vg + 0.22 * Math.sin(cl((vp - 0.2) / 0.5) * PI), 2.4, dt);
    asp = vers(asp, 0.72 + 0.13 * vg, 3, dt);
    br = vers(br, 0.3 + 0.13 * vg, 2, dt);
    vp += dt / (nagT > 0 ? 5 : 11);
    nv = Math.max(0, nv - (nv * 3.6 + 20) * dt);
    const gu = Math.sin(cl((vp - 0.2) / 0.5) * PI);
    /* au milieu de chaque bourrasque, il tire plus fort que n'importe quel nageur, puis il reprend son souffle */ nr = cl(
      nr + (nv * 0.62 - (52 + 22 * vg) * doux(ts / 1.4) * (1 + 2.7 * gu)) * dt,
      150 * q,
      RX,
    );
    g.sec = Math.max(g.sec, CALME ? 0 : 0.55 * gu);
    na = vers(na, Math.sin(ts * (1.1 + 0.25 * vg)) * (0.2 + 0.62 * (1 - nr / RX)) * tv * 1.25, 4, dt);
    g.sec = Math.max(g.sec, CALME ? 0 : 0.1 + 0.1 * vg);
    if (vp >= 1) {
      vp = 0;
      vg++;
      g.sec = 0.9;
      cri = 0.28;
      Son.note(0, 0.11, 1.4);
      Son.ploc();
      fx.pop(X, Y + rg * 0.4, 16, 170, 6);
      if (vg === 3) {
        plein = 0.001;
        Son.baisse(0.3);
      }
    }
  };
  /* les deux temps du milieu : ses cris, puis le faux calme */
  const scene = (dt) => {
    ts += dt;
    if (sc === 1) {
      /* il ravale tous ses bruits, puis il crie : à chaque fois un souffle qu'on voit venir */
      if (ts < 2.1) {
        asp = vers(asp, 0.5, 3, dt);
        br = vers(br, 0.45, 2, dt);
        return;
      }
      if (cy === 0) dire(1.2, PAROLES[3]);
      const C = CY[cy];
      ct += dt;
      const u = ct / C.a,
        der = C.v[C.v.length - 1];
      asp = u < 1 ? doux(u) : vers(asp, 0, 14, dt);
      br = vers(br, u < 1 ? 0.42 : ct < C.a + der + 0.5 ? 0.86 + 0.02 * cy : 0.55, u < 1 ? 3 : 6, dt);
      while (cn < C.v.length && ct > C.a + C.v[cn]) {
        cn++;
        crie(C.e, 1 + 0.03 * cy);
      }
      if (C.l && u >= 1 && ct < C.a + der) {
        cri = Math.max(cri, 0.95);
        g.sec = Math.max(g.sec, 0.55);
      }
      if (ct > C.a + der + (C.e ? 2.5 : 1.9)) {
        cy++;
        ct = 0;
        cn = 0;
        if (cy >= CY.length) {
          sc = 2;
          ts = 0;
          OD = [];
          bu *= 0.6;
        }
      }
      return;
    }
    if (sc === 3) return tourb(dt);
    /* il se tait, et tout respire : la lumière revient, Zeni se réjouit. Puis un œil s'ouvre */
    const a = ts - dt,
      passe = (x) => a < x && ts >= x;
    br = vers(br, 0, 3, dt);
    cri = ts < 6.6 ? Math.min(cri, Math.max(0, 0.5 - ts)) : cri;
    if (passe(0.05)) Son.baisse(0.22);
    if (passe(1.1)) dire(1.5, PAROLES[4]);
    if (passe(2.2)) {
      hop = 1;
      [4, 6, 8].forEach((k, i) => setTimeout(() => g.ph === 0 && Son.note(k, 0.07, 1), i * 150));
      fx.pop(zx, ZC - 70 * q, 8, 90, 4);
    }
    if (passe(3.5)) hop = 1;
    if (passe(4.6)) hop = 1;
    if (passe(5.7)) Son.note(0, 0.06, 1);
    if (ts > 6.5) {
      asp = Math.min(1, (ts - 6.5) / 1.7);
      if (passe(7.6)) Son.baisse(1);
    } else asp = vers(asp, 0, 6, dt);
    if (ts > 7.9) {
      sc = 3;
      ts = 0;
      nr = RX;
      na = 0;
    }
  };
  g.maj = (dt, t) => {
    /* le dernier coup se joue au ralenti */ if (gel > 0) {
      gel -= dt;
      dt *= 0.3;
    }
    eclat = Math.min(1, eclat + dt / 0.9);
    saute = Math.max(0, saute - dt * 4.5);
    if (chau < 9) portraitDe(chau++);
    /* les portraits des amis, un par image, bien avant qu'ils arrivent */ fx.maj(dt);
    g.T += dt;
    tremble = Math.max(0, tremble - dt * 3);
    cri = Math.max(0, cri - dt * (g.ph === 1 ? 0.12 : sc === 1 ? 1.1 : 0.62));
    g.sec = Math.max(0, g.sec - dt * 1.7);
    bh = Math.max(0, bh - dt * 2.6);
    choc = Math.max(0, choc - dt * 1.05);
    if (doigt0 && !g.gagne && !ch && !(g.ph === 0 && sc)) {
      tir -= dt;
      if (tir <= 0) {
        tir = 0.42;
        lance(doigt0);
      }
    }
    if (g.ph === 0 && sc) scene(dt);
    else if (g.ph === 0) {
      /* l'heure du bruit avance toute seule : ni bien ni mal joué */
      tc += dt * (touche ? 1 : 0.4);
      br = vers(br, 0.1 + 0.8 * doux(tc / DUR), 3, dt);
      if (nc < CRIS.length && tc > CRIS[nc]) {
        nc++;
        cri = 1;
        AN.push(0, -0.22, -0.44);
        Son.criV(0.5, br);
        naitre = -0.5 * nc;
      }
      if (tc > 6) dire(1, PAROLES[5]);
      if (tc > DUR) {
        sc = 1;
        ts = 0;
        for (const o of B) o.av = 1;
        for (const b of L) if (b.but && b.but.x) b.but = null;
      }
    } else if (g.ph === 1) {
      asp = vers(asp, 0, 14, dt);
      br = vers(br, 1, 5, dt);
      cri = Math.max(cri, 0.8);
      if (g.T % (g.T < 3 ? 0.9 : 0.62) < dt) AN.push(0, -0.2);
      /* la caméra serre Zeni, l'image reste claire, et rien n'annonce la suite */ if (g.T > FUITE) {
        g.ph = 2;
        g.T = 0;
      }
    } else if (g.ph === 2) {
      /* la mer devient laine d'abord, venue de hors de l'écran ; le bruit s'étouffe ; Filou n'apparaît qu'après le silence */
      const T = g.T,
        f = g.fi,
        F0 = 3.3,
        e = (T - F0) / 1;
      g.laine = doux(T / 1.7);
      if (no < 1) {
        no = 1;
        Son.laine();
      }
      cri = Math.min(cri, 1 - cl(g.laine * 3));
      br = Math.min(br, 1 - g.laine);
      if (T > 1.6 && no < 2) {
        no = 2;
        Son.baisse(0.03);
      }
      f.vu = e > 0 ? 1 : 0;
      f.x = lerp(V.R + 120, FX1, doux(e));
      f.o.marche = e < 1 ? 1 : 0;
      f.o.f = "n";
      f.o.bras = cl((e - 0.9) / 0.25);
      f.o.saut = Math.sin(cl((e - 0.95) / 0.45) * PI) * 34;
      f.o.boule = 26 * cl((e - 0.9) / 0.3);
      if (e > 0.55 && dit < 3) {
        Son.baisse(0.5);
        dire(3, PAROLES[6]);
        [5, 6, 7].forEach((k, i) => setTimeout(() => Son.note(k, 0.06, 0.4), i * 120));
      }
      if (e > 2.9) {
        dire(4, PAROLES[7]);
        /* le son est revenu en entier avant le premier toucher de la fin */ Son.baisse(1);
      }
      if (e > 4.7) {
        g.ph = 3;
        g.T = 0;
        dire(4.5, PAROLES[1]);
      }
    } else if (g.ph === 3 && ch) {
      /* le choeur : la laine cède, il est plus grand que jamais, et les amis arrivent */
      const f = g.fi.o;
      cT += dt;
      g.laine = vers(g.laine, 0, 2.2, dt);
      g.centre.x = vers(g.centre.x, g.fi.x - 10, 3, dt);
      g.centre.y = vers(g.centre.y, g.fi.y - 90 * q, 3, dt);
      if (g.laine < 0.006) g.laine = 0;
      if (g.laine < 0.25) f.coq = "coquille";
      f.boule = 0;
      f.lance = 0;
      dome = vers(dome, 0, 5, dt);
      f.f = nb || cT > 3 ? "rit" : "oh";
      f.bras = vers(f.bras, nb > 7 || tremble > 0.3 ? 1 : 0.35, 6, dt);
      f.saut = Math.sin(cl(tremble) * PI) * 12;
      if (cT > 1.1) CH.maj(dt, t);
      nb = CH.nb;
      calme = 0.05 * nb;
      br = 0.6 * (1 - nb / 9) * cl(1 - g.laine * 1.6);
      /* il crie de plus en plus vite, et ses ondes se cassent sur les lumières déjà gagnées */ if (!CH.fini && cT > 0.6 && cT % (2.7 - 0.14 * nb) < dt) {
        cri = 1;
        g.sec = 0.9;
        OD.push({ x: X, y: gy + rg * 0.3, r: rg * 0.7, v: (ZC - Y) / 0.8, s: tic++, e: 1 });
      }
      /* toutes les lumières font cercle autour de lui ; puis on attend le joueur, sans jamais le faire à sa place */
      if (CH.fini) {
        const c0 = cf;
        cf = Math.min(1, cf + dt / 1.7);
        CH.reunis = doux(cf * 3);
        if (cf >= 1 && c0 < 1) [4, 6, 8].forEach((k, i) => setTimeout(() => Son.note(k, 0.09, 1.4), i * 110));
        if (cf >= 1 && !pret && (vuC += dt) > 1.3) pret = 1;
        offre(dt);
      }
    } else if (g.ph === 3) {
      /* trois assauts. Après le premier, il ravale ses bruits et devient géant ; chaque toucher en fait ressortir un et le dégonfle ; au dernier la laine se déchire */
      const f = g.fi.o,
        crie3 = rip > 0.9 && rip < 3.7;
      f.boule = Math.max(0, (f.boule || 0) - dt * 40);
      f.lance = Math.max(0, (f.lance || 0) - dt * 3.4);
      /* la ligne se remplit jusqu'au bout, brille, se vide, et les touchers faits pendant ce temps la remplissent aussitôt */ pl = Math.max(0, pl - dt);
      deb -= dt;
      if (!pl && file && deb <= 0 && k < TOURS[rd] && rip < 0.9) {
        file--;
        k++;
        deb = 0.1;
      }
      if (rip > 0.9) file = Math.min(file, 3); /* pendant qu'il crie, on se protège ; trois touchers restent en réserve */
      if (rip > 0) {
        const r0 = rip;
        rip -= dt;
        asp = vers(asp, rip > 3.7 ? 1 : 0, 6, dt);
        if (crie3) {
          cri = Math.max(cri, 0.85);
          if (g.T % 0.5 < dt) AN.push(0);
        }
        if (r0 >= 3.7 && rip < 3.7) g.motH = "64%";
        dire(5.5, PAROLES[8]);
        /* il crie encore : Filou lève un dôme de laine au-dessus d'eux deux */ for (const x of [3.6, 2.7, 2, 1.3])
          if (r0 >= x && rip < x) {
            OD.push({ x: X, y: gy + rg * 0.3, r: rg * 0.8, v: (ZC - Y) / 0.8, s: tic++ });
            g.sec = 0.7 + 0.3 * big;
          }
      } else asp = vers(asp, 0, 6, dt);
      dome = vers(dome, rip > 0.35 && rip < 4 ? 1 : 0, rip > 0.35 ? 7 : 4, dt);
      f.f = rip > 2.6 ? "oh" : tremble > 0 ? "rit" : "n";
      f.bras = 0.9 + 0.35 * Math.sin(f.lance * PI);
      f.saut = Math.sin(cl(tremble) * PI) * 10 + Math.sin(f.lance * PI) * 12;
      const C0 = [0, 0, 0],
        C1 = [0.3, 0.1, 0];
      calme = lerp(C0[rd], C1[rd], k / TOURS[rd]);
      const u = rd === 2 ? k / TOURS[2] : 1;
      g.laine = vers(g.laine, rd === 2 ? lerp(0.64, 0.42, u) : 1, rd === 2 && k ? 5 : 1.5, dt);
      if (g.laine > 0.996) g.laine = 1;
      br = rd === 2 ? 0.85 * cl((1 - g.laine) / 0.3) : 0;
      if (k >= TOURS[rd]) {
        pl = 0.7;
        Son.note(0, 0.09, 1.4);
        Son.note(1, 0.06, 1.4);
        if (rd === 0) {
          /* il ravale toutes les pelotes tombées autour d'eux */ rd = 1;
          k = 0;
          rip = 5.3;
          reagit(g, "oh", 0.45);
          g.motH = "64%";
          dire(5, PAROLES[9]);
          while (B.length < 9) {
            const s = Math.floor(rnd(B.length + 4) * 900);
            B.push({
              x: lerp(30, 370, rnd(s)),
              y: H * (0.885 + 0.07 * rnd(s + 2)),
              s,
              a: 0,
              R: rnd(s + 3),
              r: (13 + rnd(s + 5) * 8) * q,
              n: 1,
              tombe: 1,
              sol: H * (0.885 + 0.07 * rnd(s + 2)),
            });
          }
          B.forEach((o, i) => {
            o.gob = -0.13 * i - 0.15;
            o.gx = o.x;
          });
        } else if (rd === 1) {
          rd = 2;
          k = 0;
          rip = 3.4;
          cri = 1;
          reagit(g, "oh", 0.45);
          g.motH = "64%";
          dire(6, PAROLES[10]);
        } else {
          /* ses touchers ne suffisent plus */ ch = 1;
          cT = 0;
          file = 0;
          rv = 0;
          cri = 1;
          g.sec = 1;
          doigt0 = null;
        }
      }
    } else {
      const T = g.T;
      g.laine = 0;
      br = 0;
      const f = g.fi.o;
      f.f = "rit";
      f.salue = 1;
      f.bras = 1;
      f.boule = 0;
      f.saut = T < 2.6 ? Math.abs(Math.sin(T * 5)) * 12 * (CALME ? 0 : 1) : 0;
      f.coq = "coquille";
      st0 = st0 || { x: g.star.x, y: g.star.y };
      {
        const u = doux((T - 0.4) / 1.6);
        g.star.x = lerp(st0.x, zx + 46, u);
        g.star.y = lerp(st0.y, ZY - 104, u) - Math.sin(u * PI) * 70 * q;
        g.star.r = lerp(13, 19, u);
      }
      for (const e of AM) if (T > 3.1 + e.i * 0.13) e.a = Math.min(1, e.a + dt / 0.8);
      /* tous vus, ils s'en vont l'un après l'autre, sans rien couper */
      if (T > 8.4 || g.quitte) {
        g.pa = Math.min(1, g.pa + dt / 1.9);
        /* Filou les salue et s'en va : l'adieu n'est qu'entre Zeni et l'étoile */
        xf = xf ?? g.fi.x;
        g.fi.x = lerp(xf, V.R + 130, Math.pow(cl(g.pa * 1.15 - 0.1), 1.6));
        f.saut = CALME ? 0 : Math.abs(Math.sin(g.pa * 13)) * 9 * cl(g.pa * 5);
        if (g.pa > 0.3) f.bras = 0.3;
      }
    }
    noir =
      g.ph === 1 && g.T > 3
        ? Math.min(1, noir + dt / 2)
        : g.ph === 2
          ? Math.min(noir, 1 - g.laine)
          : g.ph > 2
            ? 0
            : noir; /* les murs avancent sans s'arrêter ; ils finissent de se refermer juste quand la laine atteint Zeni */
    const Ts = g.ph === 1 ? g.T : g.ph === 2 ? FUITE + g.T : 0;
    serre = Ts ? Math.pow(cl((Ts - 0.8) / (FUITE - 0.15)), 1.3) : 0;
    /* la caméra s'approche de Zeni, de plus en plus serrée ; sous la laine elle attend sa surprise, puis recule doucement avant Filou */
    clair = vers(clair, g.ph === 1 || g.ph === 2 ? 1 : 0, 1.1, dt);
    g.zo =
      1 +
      (ZM - 1) * (g.ph === 1 ? Math.pow(cl((g.T - 0.3) / (FUITE - 0.3)), 1.5) : g.ph === 2 ? 1 - doux((g.T - 1.2) / 2) : 0) +
      (zc = vers(
        zc,
        CALME || g.ph > 1
          ? 0
          : g.ph === 1
            ? 0.03
            : sc === 3
              ? 0.055 + 0.02 * vg
              : sc === 1
                ? 0.03 + 0.04 * asp + 0.045 * cl(g.sec)
                : sc === 2
                  ? 0.06 * asp
                  : 0,
        5,
        dt,
      ));
    /* les ondes : elles se cassent sur la bulle, ou elles bousculent Zeni sans jamais lui faire perdre */
    bu = vers(bu, doigt0 && ((g.ph === 0 && sc === 1) || (g.ph === 1 && g.T < 1.9)) ? 1 : 0, doigt0 ? 13 : 7, dt);
    if (g.ph === 1 && !creve && bu > 0.5 && g.T > 1.75) {
      creve = 1;
      bu = 0;
      choc = 1;
      Son.ploc();
      fx.pop(zx, ZC, 26, 230, 7);
    }
    for (const o of OD) {
      o.r += o.v * dt;
      if (o.f) continue;
      const m = mur(),
        am = m && Math.atan2(o.y - m.y, o.x - m.x);
      if (g.ph === 3) {
        if (!m) {
          if (o.r > Math.hypot(o.x - zx, o.y - ZC) - 34 * q) o.f = 1;
        } else if (o.r + 5 > Math.hypot(o.x - m.x, o.y - m.y) - bord(m, am)) {
          o.f = 1;
          dh = 1;
          Son.note(2 + (o.s % 3), 0.08, 0.7);
          for (const d of [-0.5, 0, 0.5]) {
            const l = bord(m, am + d);
            fx.pop(m.x + Math.cos(am + d) * l, m.y + Math.sin(am + d) * l, 4, 70, 4);
          }
        }
        continue;
      }
      if (m && bu > 0.3 && o.r + 6 > Math.hypot(o.x - m.x, o.y - m.y) - bord(m, am)) {
        o.f = 1;
        ba = am;
        bh = 1;
        abs++;
        prot++;
        rate = 0;
        Son.note(4 + (prot % 4), 0.1, 0.9);
        for (const d of [-0.5, 0, 0.5]) {
          const l = bord(m, am + d);
          fx.pop(m.x + Math.cos(am + d) * l, m.y + Math.sin(am + d) * l, 5, 110, 4);
        }
      } else if (o.r > Math.hypot(o.x - zx, o.y - ZC) - 34 * q) {
        o.f = 1;
        choc = 1;
        rate++;
        g.sec = Math.max(g.sec, 0.8);
        Son.note(1, 0.07, 0.5);
      }
    }
    OD = OD.filter((o) => o.r < H * 1.25 && !(g.ph === 2 && g.laine > 0.3));
    dh = Math.max(0, dh - dt * 2.4);
    {
      const m =
        g.ph === 0
          ? sc === 0
            ? 0.12 + 0.42 * doux(tc / DUR) + 0.12 * cri
            : sc === 1
              ? 0.42 + 0.055 * cy + 0.2 * Math.max(asp * 0.6, cl(cri))
              : sc === 3
                ? plein
                  ? 0.3
                  : 0.62 + 0.13 * vg
                : 0.35 * asp
          : g.ph === 1
            ? 1
            : ch
              ? CH.fini
                ? 0.1
                : 0.72 + 0.03 * nb
              : g.ph === 3
                ? 0.36 + 0.24 * rd + 0.3 * cl(rip)
                : 0;
      g.monte = vers(g.monte, cl(m), g.ph === 1 ? 4 : 2.2, dt);
      g.phase = g.ph === 1 ? "0:2" : g.ph === 0 ? "0:" + (sc > 1 ? 2 : 0) : g.ph + ":" + (ch ? (CH.fini ? 4 : 3) : rd);
      g.lent = g.ph === 0 && sc === 1 ? 1.5 : 1;
    }
    /* la place de Zeni dans le tourbillon ; ensuite il revient chez lui */ if (g.ph === 0 && sc === 3) {
      nox = Math.sin(na) * nr;
      noy = Math.cos(na) * nr - RX;
    } else {
      nox = vers(nox, 0, 5, dt);
      noy = vers(noy, 0, 5, dt);
    }
    /* géant, il monte et dépasse de partout : on ne voit plus que ses yeux et sa bouche */ inc = vers(inc, ch ? 1 : 0, 2.2, dt);
    gy = Y - Math.max(0, rg - 122 * q) * (0.66 - 0.17 * inc); /* il se penche pour écouter, et le mot tient au-dessus de ses yeux */
    if (g.ph === 4) {
      const u = doux((g.T - 1.5) / 2.2);
      gx = X + 14 * u;
      gy = lerp(gy, ZY - 2 * q, u) - Math.sin(u * PI) * 14 * q;
    }
    big = cl((rg / q - 135) / 170);
    rv = vers(rv, ch ? 0 : 1, 5, dt); /* avec les amis, l'anneau, c'est leur cercle */
    g.fi.s = 1.12 * Math.max(0.82, q) * (1 - 0.24 * big);
    /* l'étoile a peur, elle aussi : quand il grossit trop, elle quitte sa place, vient se serrer contre Zeni, et ne le quitte plus */ if (
      (g.ph === 0 && sc === 3 && ts > 0.6) ||
      (g.ph > 0 && g.ph < 4)
    ) {
      const T = CALME ? 0 : Math.sin(t * 23) * 1.4 * big;
      g.star.x = vers(g.star.x, g.z.x - 47 * (1 - 0.2 * big) + T, 3.4, dt);
      g.star.y = vers(g.star.y, g.z.y - 46 * q, 3.4, dt);
      g.star.r = vers(g.star.r, 13, 4, dt);
    }

    for (const o of PO) {
      o.vy += 460 * q * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
    }
    PO = PO.filter((o) => o.y < H + 40);
    /* chaque gardien revenu ajoute sa voix, dans l'accord du moment : le vacarme devient une musique */ if (ch) {
      const fd = g.ph === 4 ? cl(1 - (g.T - 2) / 3.4) : 1;
      for (let j = 0; j < nb; j++) {
        const o = [1, 1, 1, 1, 2, 2, 2, 2, 1][j];
        Son.tenu("a" + j, Son.acc[Son.k][j % 4] * 2 * o * (j === 8 ? 1.5 : 1), (0.015 * fd) / Math.sqrt(o));
      }
    }
    /* les bruits tournent autour de Zeni sans jamais le toucher */
    if (g.ph < 2 && (g.ph || !sc || cy === 6)) {
      naitre += dt * lerp(1.6, 9, br);
      const max = g.ph ? 17 : sc ? 7 : Math.round(lerp(3, 17, br));
      if (cri > 0.15 || tc > 3)
        while (naitre >= 1 && B.length < max) {
          naitre--;
          const s = Math.floor(Math.random() * 997);
          B.push({ x: X, y: Y + rg * 0.4, s, a: PI * (1.08 + 0.84 * rnd(s)), R: rnd(s + 3), r: (13 + rnd(s + 5) * 8) * q, n: 0 });
        }
      naitre = Math.min(naitre, 1.5);
    }
    const w = CALME ? 0.1 : 0.32;
    for (const o of B) {
      o.n += dt;
      if (o.av) {
        /* ravalé */ o.va = (o.va || 0) + dt;
        const u = Math.min(1, o.va / (0.8 + o.R * 0.8));
        o.x = lerp(o.x, X, u * u * 0.3);
        o.y = lerp(o.y, Y + rg * 0.36, u * u * 0.3);
        o.r = Math.max(3, o.r - dt * 12 * u);
        if (u >= 1) o.y = -99;
        continue;
      }
      if (o.leve || (sc === 2 && g.ph === 0)) {
        /* dans le silence, chaque bruit devient une bulle et s'envole */ o.tombe = 1;
        o.y -= (40 + o.R * 60) * dt;
        o.x += Math.sin(o.n * 3 + o.s) * 14 * dt;
        continue;
      }
      if (o.gob !== undefined) {
        o.gob += dt;
        if (o.gob > 0) {
          const u = Math.min(1, o.gob / 0.6),
            w = u * u;
          o.x = lerp(o.gx, X, w) + Math.sin(u * PI) * (o.gx < X ? -34 : 34) * q;
          o.y = lerp(o.sol, gy + rg * 0.36, w);
          o.r *= 1 - 0.6 * dt;
          if (u >= 1) {
            o.y = -99;
            tremble = Math.max(tremble, 0.5);
            rg += 4 * q;
            Son.note(5 - (tic++ % 5), 0.085, 0.5);
          }
        }
        continue;
      }
      if (o.tombe) {
        o.vy = Math.min(150, (o.vy || 0) + 190 * dt);
        if (g.ph === 4 && g.laine < 0.98) {
          o.vy = -60 - o.r * 2;
          o.y += o.vy * dt;
          continue;
        }
        o.y = Math.min(o.sol, o.y + o.vy * dt);
        continue;
      }
      if (g.ph === 2) {
        if (Math.hypot(o.x - g.centre.x, o.y - g.centre.y) < g.laine * coinR()) {
          o.tombe = 1;
          o.sol = H * (0.885 + 0.07 * o.R);
        }
        continue;
      }
      const R = (lerp(205, 96 - 14 * noir, br) * q + o.R * 74 * q) * (1 - 0.5 * serre),
        a = o.a + Math.sin(t * w + o.s) * 0.5 * (1 - 0.6 * serre) + (o.a - 1.5 * PI) * 0.55 * serre;
      o.x = vers(o.x, zx + Math.cos(a) * Math.min(R * 1.1, (Math.cos(a) < 0 ? zx - 34 : 366 - zx) - 52 * br), 1.7 + 2 * serre, dt);
      o.y = vers(o.y, ZY - 34 + Math.sin(a) * R, 1.7 + 2 * serre, dt);
    }
    B = B.filter((o) => o.y > -40);
    for (const b of L) {
      b.t += dt / b.d;
      if (b.t < 0) continue;
      if (b.t < 1) {
        if (b.but && b.but.x !== undefined) {
          b.x = b.but.x;
          b.y = b.but.y;
        }
        continue;
      }
      b.fin = 1;
      if (b.but === "g") {
        n++;
        file++;
        tremble = 1;
        Son.note(1 + rd * 2 + Math.min(k + file, TOURS[rd]), 0.13, 1.6);
        fx.pop(b.x, gy + rg * 0.12, 9, 90 + rd * 30, 5);
        if (big > 0.2 && PO.length < 12) {
          const m = tic++ % 2 ? 1 : -1;
          PO.push({
            x: X + m * rg * 0.3,
            y: gy + rg * 0.2,
            vx: m * (110 + rnd(tic) * 190),
            vy: -(170 + rnd(tic + 3) * 190),
            r: (13 + rnd(tic + 5) * 7) * q,
            s: tic,
            n: 1,
            tombe: 1,
          });
        }
      } else if (b.but === "pelote") {
        tremble = Math.max(tremble, 0.7);
        fx.pop(b.x, b.y, 4, 60, 4);
      } else if (b.but === "mur") {
        fl = 1;
        enf = Math.min(16, enf + 1.1);
        fx.pop(b.x, b.y, 5, 80, 3);
        Son.note(1 + (tic++ % 3), 0.085, 0.6);
      } else if (b.but === "ec") {
        fl = Math.max(fl, 0.7);
        enf = Math.min(16, enf + 0.45);
      } else if (b.but) {
        if (!sc && L.length < 16)
          for (const m of [-1, 1]) L.push({ x0: b.x, y0: b.y, t: -0.1 - 0.12 * (m > 0), x: X + m * rg * 0.5, y: Y + rg * 0.2, d: 0.6, but: "ec", m });
        pops++;
        Son.note(4 + (pops % 4), 0.11, 0.9);
        fx.pop(b.x, b.y, 7, 70, 4);
        B = B.filter((o) => o !== b.but);
      } else fx.pop(b.x, b.y, 3, 40, 3);
    }
    L = L.filter((b) => !b.fin);
    AN = AN.map((a) => a + dt / 1.5).filter((a) => a < 1);
    if (g.ph === 2) AN = AN.filter(() => g.laine < 0.3);
    {
      const u = rg / (70 * q),
        T =
          g.ph === 0
            ? sc === 0
              ? lerp(38, 62, doux(tc / DUR)) + enf
              : sc === 1
                ? (62 + 3.4 * cy + enf * Math.max(0, 1 - cy / 6)) * (1 + 0.16 * asp)
                : sc === 2
                  ? 80 + 6 * asp
                  : 88 + 13 * vg + 3 * Math.sin(ts * 9) * tv
            : g.ph === 1
              ? 128
              : g.ph === 2
                ? 122
                : g.ph === 4
                  ? g.T < 0.5
                    ? 54
                    : 22
                  : ch
                    ? TAILLES[nb] - 14 * tn
                    : rd === 0
                      ? 122 - (16 * k) / TOURS[0]
                      : rd === 1
                        ? rip > 3.7
                          ? 112 + 52 * (5.3 - rip)
                          : rip > 0.9
                            ? 330
                            : 330 - (36 * k) / TOURS[1]
                        : rip > 0.9
                          ? 352
                          : 352 - (12 * k) / TOURS[2];
      fl = Math.max(0, fl - dt * 3);
      mn = vers(mn, g.ph === 4 || (g.ph === 0 && sc === 2 && ts > 0.4 && ts < 6.6) ? 0 : ch ? cl(1.1 - nb / 5) : 1, 5, dt);
      rg = vers(
        rg,
        (T + (5 * cl(cri) + 4 * Math.sin(fl * PI) - 4 * cl(tremble) * (g.ph > 2 ? 1 : 0)) * u) * q,
        g.ph < 2 ? 2.4 : g.ph === 4 ? 2 : rip > 0 ? 3 : ch ? 4.5 : 6,
        dt,
      );
    }
    g.calme = vers(g.calme || 0, g.ph === 0 && sc === 2 && ts > 0.4 && ts < 6.4 ? 0.8 : calme, 3, dt);
    a3 = vers(a3, g.ph >= 3 ? 1 : 0, 5, dt);
    oc = vers(oc, g.ph === 3 && ch && cf > 0 ? 1 : 0, g.ph === 3 ? 6 : 2.2, dt);
    av = vers(av, g.ph === 4 || pl > 0.34 ? 1 : pl > 0 ? 0 : k / TOURS[rd], pl > 0 || g.ph === 4 ? 18 : 15, dt);
    /* la bouche s'ouvre vite, mais elle s'ouvre */ crs = vers(crs, Math.max(cl(cri), asp * 0.24), 15, dt);
    zx = vers(
      zx,
      g.ph > 2 || (g.ph === 2 && g.T > 3.3) ? 124 : 200,
      2.2,
      dt,
    ); /* Zeni réagit au bruit : inquiet, puis il a peur, tremble, recule et se tasse. La laine le surprend, puis le soulage */
    const D0 = Math.hypot(zx - g.centre.x, ZY - g.centre.y),
      couvert = g.ph === 2 && g.laine * coinR() > D0,
      peur = (pe = vers(
        pe,
        g.ph === 0 && sc === 1
          ? 0.62 + 0.4 * asp + 0.5 * choc - 0.45 * bu
          : g.ph === 0 && sc === 2
            ? cl((ts - 6.3) * 2)
            : g.ph === 0 && sc === 3
              ? 0.45 + 0.5 * (1 - nr / RX)
              : g.ph < 2
                ? Math.max(0, br * 1.15 - 0.15) + 0.12 * serre
                : g.ph === 2 && !couvert
                  ? 1
                  : 0,
        7,
        dt,
      )),
      rec = g.ph < 2 ? crs * 0.8 : g.ph === 3 && !ch ? crs * cl(rip * 3) : 0,
      tas = cl(peur) * 0.09 + rec * 0.05,
      vb = CALME ? 0 : Math.sin(t * 41) * (0.6 + 2 * peur) * cl(peur * 2.4 - 0.7);
    g.z.x = zx + nox + vb - (g.ph === 3 ? rec * 12 : 0);
    g.z.s = 1.5 * (1 - 0.16 * cl(-noy / (RX - 158 * q))) * (1 - 0.26 * big);
    g.z.sx = 1 + tas * 0.7;
    g.z.sy = 1 - tas;
    hop = Math.max(0, hop - dt / 0.5);
    if (g.ph === 2 && ((couvert && couv < 1) || (g.T > 3.7 && couv < 2))) {
      couv++;
      hop = 1;
    }
    /* un sursaut quand la laine le recouvre, un autre quand Filou arrive */ g.z.y =
      ZY +
      cl(peur) * 14 +
      rec * 8 +
      Math.sin(t * 1.7) * 3 * (1 - cl(peur)) -
      Math.sin(saute * PI) * (g.ph === 3 ? 13 : 5) -
      Math.sin(hop * PI) * 15 +
      Math.sin(cl(choc) * PI) * 20 * q +
      noy;
    g.z.r =
      (g.ph === 0 && sc === 3 ? -na * 0.55 + (nagT > 0 ? 0 : 0.1 * Math.sin(ts * 7)) : 0) +
      (CALME ? 0 : Math.sin(t * 15) * 0.24 * choc * choc) +
      (CALME ? 0 : Math.sin(t * 6.3) * 0.05 * cl(peur * 1.6 - 0.6)) -
      (g.ph === 3 ? rec * 0.12 : 0);
    g.z.f =
      g.ph === 0 && sc === 1
        ? choc > 0.3
          ? "peur"
          : bu > 0.4
            ? "fort"
            : asp > 0.35 || cri > 0.2
              ? "peur"
              : "oups"
        : g.ph === 0 && sc === 2
          ? ts < 1.2
            ? "oh"
            : ts < 2.1
              ? "n"
              : ts < 5.8
                ? "ok"
                : ts < 6.6
                  ? "oh"
                  : "peur"
          : g.ph === 0 && sc === 3
            ? nagT > 0
              ? "fort"
              : "peur"
            : g.ph === 0
              ? br > 0.42 || (nc > 1 && cri > 0.4)
                ? "peur"
                : cri > 0.72
                  ? "oh"
                  : br > 0.2
                    ? "oups"
                    : "n"
              : g.ph === 1
                ? "peur"
                : g.ph === 2
                  ? !couvert
                    ? "peur"
                    : g.T < 6
                      ? "oh"
                      : "n"
                  : ch && g.ph === 3
                    ? cT < 1.2
                      ? "peur"
                      : cT < 1.9
                        ? "oh"
                        : cf > 0 && !pret
                          ? "ok"
                          : "fort"
                    : g.ph === 3
                      ? rip > 2.4
                        ? "peur"
                        : "fort"
                      : g.T < 0.5
                        ? "oh"
                        : "ok";
    if (g.ph < 4)
      g.star.vie = vers(
        g.star.vie,
        g.ph < 2 ? Math.max(g.ph || sc === 3 ? 0.34 : 0, lerp(0.85, 0.02, cl(br * 1.05))) : g.ph === 2 ? 0.34 : ch ? 0.3 + 0.07 * nb : 0.34 + calme * 0.66,
        2.4,
        dt,
      );
    else g.star.vie = 1;
    Son.bourdon(g.ph < 2 ? Math.max(0.001, br) : br, cri, (1 + 0.4 * serre) * (g.ph === 0 && sc === 2 ? Math.max(0, 1 - ts * 2, asp * 0.8) : 1), asp);
    cadreV(t);
  };
  g.dessin = (c, t) => {
    const Lx = V.L - 30,
      W = V.R - V.L + 60,
      base = ST !== "laine";
    if (base && br > 0.02) {
      const z = g.z,
        R = lerp(900, 270, br),
        v = c.createRadialGradient(z.x, z.y - 40, 40, z.x, z.y - 40, R);
      v.addColorStop(0, "rgba(9,4,34,0)");
      v.addColorStop(1, `rgba(9,4,34,${0.86 * br * (1 - 0.88 * clair)})`);
      c.fillStyle = v;
      c.fillRect(Lx, -30, W, H + 60);
      /* une lueur douce autour de Zeni : on voit bien sa peur */ if (clair > 0.02) halo(c, z.x, z.y - 24, 190, "#7f98ff", 0.42 * clair * br);
      /* le bruit se referme des deux côtés */
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? V.L : V.R,
          e = lerp(lerp(-46, Math.min(74, (V.R - V.L) * 0.16), doux(br)), (V.R - V.L) / 2 - 60, serre);
        c.beginPath();
        c.moveTo(x0 + s * 60, -30);
        for (let i = 0; i <= 26; i++)
          c.lineTo(x0 - s * (e + (i % 2 ? 26 : 0) * (0.6 + 0.4 * rnd(i)) + (CALME ? 0 : Math.sin(t * 11 + i * 1.9) * 4 * br)), -20 + (i / 26) * (H + 40));
        c.lineTo(x0 + s * 60, H + 30);
        c.closePath();
        c.fillStyle = al("#1c0c46", 0.82);
        c.fill();
        c.lineWidth = 3;
        c.lineJoin = "round";
        c.strokeStyle = al("#ff6f8f", 0.2 + 0.6 * br);
        c.stroke();
      }
    }
    if (big > 0.04) {
      /* son ombre tombe sur tout le monde */ c.fillStyle = `rgba(22,12,66,${0.3 * cl(big)})`;
      c.fillRect(Lx, -30, W, H + 60);
    }
    if (base && tv > 0.02) siphon(c, X, Y + rg * 0.36, tv, ta, q, H);
    CT = [];
    VI = voit(c);
    const MU = base || g.ph > 1 ? mur() : null,
      /* découper toute l'image coûte cher : seulement quand une onde arrive vraiment jusqu'à ce bord */ arrive = (o, r) => {
        const d = Math.hypot(MU.x - o.x, MU.y - o.y),
          m = Math.max(MU.rx, MU.ry) + 26;
        return r > d - m && r < d + m;
      };
    /* ses petits anneaux et les grosses ondes de ses cris : ils s'écrasent sur le bord de la bulle et s'y brisent */
    if (base && (OD.length || AN.length)) {
      c.save();
      if (MU && (OD.some((o) => arrive(o, o.r)) || AN.some((a) => a >= 0 && arrive({ x: X, y: gy + rg * 0.3 }, rg + a * H * 0.62)))) dehors(c, MU);
      c.lineJoin = "round";
      c.lineCap = "round";
      for (const a of AN) {
        if (a < 0 || a > 0.98) continue;
        const k = CT.length;
        onde1(c, { x: X, y: gy + rg * 0.3 }, rg + a * H * 0.62, 7 * (0.4 + a), 72, MU, (f) => {
          c.lineWidth = 4 * (1 - a) + 0.6;
          c.strokeStyle = al("#ffc0d0", 0.6 * (1 - a) * f);
          c.stroke();
        });
        CT.length = k;
      }
      for (const o of OD) {
        const al0 = cl(1.25 - o.r / (H * 0.95)) * (o.e ? 0.75 : 1),
          N = 2 * Math.round(cl(o.r / 5.4, 12, 60));
        if (o.r < 6 || al0 < 0.12) continue;
        onde1(c, o, o.r, 9, N, MU, (f, k) => {
          for (const [w, col, a] of OD.length > 3
            ? [
                [13, "#ff6f92", 0.42],
                [3.4, "#fff0f4", 0.95],
              ]
            : [
                [20, "#ff5f86", 0.2],
                [9, "#ff86a4", 0.6],
                [3, "#fff0f4", 0.95],
              ]) {
            c.lineWidth = w * (k ? 0.8 : 1);
            c.strokeStyle = al(k ? mix(col, "#ffe9b0", 0.5) : col, a * al0 * f);
            c.stroke();
          }
        });
      }
      c.restore();
    }
    /* il prend son souffle : tout file vers sa bouche */
    if (asp > 0.03) {
      c.lineCap = "round";
      for (let i = 0; i < 30; i++) {
        const k = CALME ? 0.4 : (t * (0.9 + rnd(i) * 0.6) + rnd(i + 3)) % 1,
          a = rnd(i + 6) * TAU,
          r = lerp(300, 40, k * k) * q,
          l = (14 + 40 * k) * q,
          x = X + Math.cos(a) * r,
          y = gy + rg * 0.36 + Math.sin(a) * r;
        c.lineWidth = 1.4 + 2 * k;
        c.strokeStyle = al(base ? "#ffd0dc" : "#fff6e8", 0.75 * asp * Math.sin(k * PI));
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        c.stroke();
      }
    }
    /* en laine, les cris ne sont plus que des points de couture : ils glissent le long du dôme, rien à découper */
    if (!base) {
      for (const o of OD) {
        const al0 = cl(1.5 - (o.r - 60) / (H * 0.42));
        if (al0 <= 0.012 || o.r < 6) continue;
        onde1(c, o, o.r, 0, 64, MU, (f) => couture(c, "#ffffff", 5, 0.85 * al0 * f, 14, 10));
      }
      for (const a of AN)
        if (a >= 0 && a < 0.985)
          onde1(c, { x: X, y: gy + rg * 0.3 }, rg + a * H * 0.42, 0, 64, MU, (f) => couture(c, "#ffffff", 2.6 * (1 - a) + 0.4, 0.75 * (1 - a) * f, 9, 8));
    }
    if (g.ph === 3 && dome > 0.03) {
      /* le dôme de laine : une fois tendu, c'est une image gardée, qui gonfle d'un rien quand un cri le frappe */ c.save();
      c.globalAlpha *= cl(dome * 2);
      const arcs = (c, r, d) => {
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.ellipse(0, 0, (172 - i * 13) * r, (166 - i * 13) * q * r, 0, PI, PI + PI * d);
          brin(c, LAINES[i % LAINES.length], 12);
        }
      };
      c.translate(214, ZC + 52 * q);
      if (dome > 0.985 && !base) {
        c.scale(1 + 0.03 * dh, 1 + 0.03 * dh);
        garde(c, "dome" + q.toFixed(3), [-190, -186 * q, 380, 200 * q + 6], (c) => arcs(c, 1, 1));
      } else arcs(c, 1 + 0.03 * dh, doux(dome));
      c.restore();
    }
    /* la ligne à remplir : autour de lui, ou autour de sa bouche quand il est géant */ const ligne = () => {
      if (g.ph === 3 || (g.ph === 4 && eclat < 1)) {
        const e = CALME ? 0.5 : (t * 0.7) % 1,
          R = Math.min(rg * (1.35 + 0.2 * a3), 152 * q),
          yl = gy + rg * 0.36 * cl(big * 1.6);
        c.save();
        c.globalAlpha *= a3 * rv * (g.ph === 4 ? 1 - eclat : 1);
        c.setLineDash([7, 8]);
        c.lineWidth = 2.8;
        rond(c, X, yl, R + e * 10);
        c.strokeStyle = `rgba(255,255,255,${0.75 * (1 - Math.abs(e * 2 - 1) * 0.6)})`;
        c.stroke();
        c.setLineDash([]);
        if (av > 0.01) {
          c.beginPath();
          c.arc(X, yl, R, -PI / 2, -PI / 2 + av * TAU);
          c.lineCap = "round";
          {
            const b = g.ph === 4 ? 1 : cl((pl - 0.34) / 0.36);
            if (b > 0) {
              c.lineWidth = 16 * b;
              c.strokeStyle = al("#ffe9b0", 0.45 * b);
              c.stroke();
            }
            c.lineWidth = 6 + 2 * b;
          }
          c.strokeStyle = "#ffe39a";
          c.stroke();
        }
        c.restore();
      }
    };
    if (rg < 118 * q) ligne();
    /* pendant que la laine s'étend, les deux mondes se dessinent : chacun saute ce que l'autre cache */
    const Q = rondL(),
      vu = (x, y, r1, r2) => {
        if (!Q) return true;
        const d = Math.hypot(x - Q.x, y - Q.y);
        return base ? d + r1 > Q.r - 18 : d - r2 < Q.r + 18;
      };
    MAINS = mn;
    PLISSE = fl;
    if (vu(X, gy, rg * 2.3, rg * 1.9))
      gardienVacarme(c, gx, gy, rg, t, g.calme || 0, crs, g.ph === 4 || (g.ph === 0 && sc === 2 && ts > 0.5 && ts < 6.5 ? (ts > 5.7 ? 2 : 1) : 0), V);
    if (!base && ((g.ph === 3 && rd === 0) || rip > 3.7)) echarpe(c, X, gy, rg, rd ? 1 : k / TOURS[0]);
    if (rg >= 118 * q) ligne();
    if (g.ph === 3 && cT < 1) {
      c.save();
      c.globalAlpha *= a3 * (1 - cT);
      for (let i = 0; i < 3; i++) perle(c, X - 26 + i * 26, Math.min(gy + rg * 1.55 + 32 * q, ZC - 142 * q), 7, i < rd || ch ? "#ffe39a" : "#7f98ac");
      c.restore();
    }
    if (eclat < 1) {
      rond(c, X, gy, rg + eclat * H * 0.5);
      c.lineWidth = 10 * (1 - eclat) + 0.5;
      c.strokeStyle = al("#fff0c0", 0.8 * (1 - eclat));
      c.stroke();
    }
    for (const o of B) if (vu(o.x, o.y, o.r * 2.5, o.r * 1.7)) bruit(c, o, t);
    for (const o of PO) if (vu(o.x, o.y, o.r * 2.5, o.r * 1.7)) bruit(c, o, t);
    if (base && ch && MU && dh > 0.02) {
      const f = 0.35 + 0.65 * (nb / 9);
      c.save();
      c.lineCap = "round";
      for (const [w, a] of [
        [26, 0.16],
        [10, 0.3],
        [2.6, 0.9],
      ]) {
        c.beginPath();
        c.ellipse(MU.x, MU.y, MU.rx, MU.ry, 0, PI * 1.02, PI * 1.98);
        c.lineWidth = w;
        c.strokeStyle = al("#ffe9b0", a * dh * f);
        c.stroke();
      }
      for (let j = 0; j < nb; j++) {
        const e = CH.lum(j);
        halo(c, e.x, e.y, 34 * q, "#fff3cf", 0.8 * dh);
      }
      c.restore();
    }
    if (base && ch && g.ph === 3 && cT > 1) CH.dessin(c, t);
    if (g.ph === 4) for (const e of AM) if (e.a > 0) ami(c, e, t, X, Y, q, doux(g.pa * 1.8 - e.i * 0.1));
    for (const b of L) {
      if (b.but === "ec") {
        if (b.t < 0) continue;
        const u = b.t * b.t,
          x = lerp(b.x0, b.x, u) + Math.sin(u * PI) * 30 * b.m,
          y = lerp(b.y0, b.y, u);
        halo(c, x, y, 13 * q, "#ff9db4", 0.8);
        rond(c, x, y, 3.4 * q);
        c.fillStyle = "#ffe1e8";
        c.fill();
        continue;
      }
      /* en laine, Zeni ne tire plus : il lance le fil qui va l'envelopper */ if (b.but === "g" && !base) {
        const u = b.t,
          x = lerp(b.x0, b.x, u),
          y = lerp(b.y0, b.y, u) - Math.sin(u * PI) * 40;
        c.beginPath();
        c.moveTo(b.x0, b.y0);
        c.quadraticCurveTo(lerp(b.x0, x, 0.5) - 26, lerp(b.y0, y, 0.5), x, y);
        c.lineCap = "round";
        c.lineWidth = 5;
        c.strokeStyle = LAINES[(b.s || 0) % LAINES.length];
        c.stroke();
        boule(c, x, y, 13, b.s || 0, u * 7);
        continue;
      }
      if (b.but === "fin") {
        for (let i = 0; i < 9; i++) {
          const u = doux((b.t - i * 0.045) / 0.64),
            a = PI * 0.75 + (i / 8) * PI * 1.5,
            x1 = X + Math.cos(a) * rg * 1.02,
            y1 = gy + Math.sin(a) * rg * 1.02,
            m = Math.sin(u * PI) * (i % 2 ? 1 : -1) * (30 + 9 * i);
          lueur(c, lerp(b.x0, x1, u) + m, lerp(b.y0, y1, u), 9 * q, VOIXG[i]);
        }
        continue;
      }
      if (b.but === "pelote") {
        if (b.t < 0) continue;
        const u = b.t;
        boule(c, lerp(b.x0, b.x, u), lerp(b.y0, b.y, u) - Math.sin(u * PI) * 60, 12, b.s, u * 7);
        continue;
      }
      const k = b.t,
        P0 = (u) => {
          const m = Math.sin(u * PI) * (b.but === "g" ? 44 : 10);
          return [lerp(b.x0, b.x, u) - m, lerp(b.y0, b.y, u)];
        },
        f = g.ph === 1 ? cl(1.5 - k * (1.2 + 0.7 * noir)) : 1;
      for (let i = 4; i >= 0; i--) {
        const [x, y] = P0(Math.max(0, k - i * 0.07));
        halo(c, x, y, (20 - i * 3) * (b.but === "g" ? 1.4 : 1), "#fff0b8", (0.95 - i * 0.18) * f);
        if (!i) {
          rond(c, x, y, b.but === "g" ? 7 : 5);
          c.fillStyle = al("#fffbe8", f);
          c.fill();
        }
      }
    }
    fx.dessin(c);
  };
  /* la bulle, devant Zeni ; avant chaque cri, son contour en pointillé montre où elle se formera */
  g.avant = (c, t) => {
    avantV(c, t);
    const f = g.fi;
    if (f.vu) filou(c, f.x, f.y, f.s, { t, ...f.o });
  };
  const avantV = (c, t) => {
    if (oc > 0.01) {
      /* les neuf lumières, en cercle autour de lui : l'anneau se remplit tant qu'on le tient, et chacune entre à son tour */
      const R = 104 * q,
        y = Y,
        b = CALME ? 0 : Math.sin(t * 3.2) * (1 - tenuF);
      c.save();
      c.globalAlpha *= oc;
      halo(c, X, y, R * 1.5, "#ffe7a8", 0.16 + 0.34 * tn + 0.12 * tenuF);
      c.lineCap = "round";
      c.setLineDash([3, 9]);
      c.lineWidth = 3;
      rond(c, X, y, R + (pret ? 3 * b * q : 0));
      c.strokeStyle = "rgba(255,255,255,.6)";
      c.stroke();
      c.setLineDash([]);
      if (tn > 0.005)
        for (const [w, a] of [
          [15, 0.22],
          [6, 1],
        ]) {
          c.beginPath();
          c.arc(X, y, R, -PI / 2, -PI / 2 + Math.min(1, tn) * TAU);
          c.lineWidth = w * q;
          c.strokeStyle = al("#ffe39a", a);
          c.stroke();
        }
      c.restore();
      for (let i = 0; i < 9; i++) {
        const l = LU[i];
        if (l >= 1) continue;
        const e = CH.lum(i),
          u = doux(cl(cf * 1.5 - i * 0.055)),
          a = -PI / 2 + ((i + 0.5) * TAU) / 9 + tour + l * 1.7 * (CALME ? 0 : 1),
          k = R * (1 - doux(l)),
          x1 = lerp(e.x, X + Math.cos(a) * k, u),
          y1 = lerp(e.y, y + Math.sin(a) * k, u) - Math.sin(u * PI) * 26 * q;
        lueur(c, x1, y1, (8 + 2.5 * u) * q * (1 - 0.45 * l), VOIXG[i]);
      }
    }
    if (g.ph > 1) return;
    const cib = g.ph === 0 && sc === 1 && !doigt0 ? cl(asp * 2) * (ts > 2 ? 1 : 0) : 0;
    if (cib > 0.03) {
      c.save();
      c.setLineDash([9, 10]);
      c.lineDashOffset = CALME ? 0 : -t * 22;
      c.lineWidth = 3;
      rond(c, zx, ZC, RB * (1 + 0.03 * Math.sin(t * 5)));
      c.strokeStyle = `rgba(255,255,255,${0.75 * cib})`;
      c.stroke();
      c.restore();
    }
    if (bu < 0.03) return;
    const mb = mur(),
      r = mb.rx * (1 - 0.02 * bh),
      m = c.createRadialGradient(zx, ZC, r * 0.55, zx, ZC, r);
    m.addColorStop(0, "rgba(190,232,255,0)");
    m.addColorStop(0.8, `rgba(190,232,255,${0.16 * bu})`);
    m.addColorStop(1, `rgba(214,242,255,${0.42 * bu})`);
    halo(c, zx, ZC, r * 1.5, mix("#9fdcff", "#ffe39a", bh), (0.35 + 0.4 * bh) * bu);
    c.beginPath();
    tourMur(c, mb);
    c.lineJoin = "round";
    c.fillStyle = m;
    c.fill();
    c.lineWidth = 3 + 4 * bh;
    c.strokeStyle = al(mix("#e8f8ff", "#ffe9b0", bh), 0.9 * bu);
    c.stroke();
    c.lineCap = "round";
    c.lineWidth = 6 * q;
    c.strokeStyle = `rgba(255,255,255,${0.85 * bu})`;
    c.beginPath();
    c.arc(zx, ZC, r * 0.84, PI * 1.12, PI * 1.36);
    c.stroke();
    c.beginPath();
    c.arc(zx, ZC, r * 0.84, PI * 1.43, PI * 1.47);
    c.stroke();
    for (const [x, y, a] of CT)
      if (a > 0.05) {
        halo(c, x, y, 26 * q, "#ffe9b0", 0.9 * a * bu);
        rond(c, x, y, 3.2 * q);
        c.fillStyle = `rgba(255,255,255,${0.9 * a * bu})`;
        c.fill();
      }
    /* les cris arrêtés tournent dedans, en petites lumières */ for (let i = 0; i < Math.min(6, abs); i++) {
      const a = (CALME ? 0 : t * 2.2) + (i * TAU) / Math.min(6, abs);
      lueur(c, zx + Math.cos(a) * r * 0.86, ZC + Math.sin(a) * r * 0.86, 4.5 * q, "#ffe39a");
    }
  };
  /* la main montre toucher, ou garder le doigt posé pendant ses cris */
  g.indice = (k) => {
    if (ch) {
      if (coup) return null;
      if (pret) return { x: X + 34 * q, y: Y + 52 * q, ...tientK(k, 0.14, 0.9) };
      return CH.indice(k);
    }
    if (g.ph === 0 && sc === 3) return plein ? null : GLI(k, 268, ZY - 170 * q, 268, ZY - 6 * q);
    if (g.ph === 3) return { x: X + 6, y: Y + 10, p: (k > 0.22 && k < 0.36) || (k > 0.58 && k < 0.72) ? 1 : 0 };
    if (g.ph || sc === 2) return null;
    /* elle ne revient pas tant qu'on tient la bulle, ni quand on a compris */ if (sc === 1)
      return doigt0 || (prot && rate < 2) ? null : { x: zx + 74 * q, y: ZC + 34 * q, ...tientK(k, 0.16, 0.9) };
    let b = null;
    for (const o of B) if (o.n > 0.8 && (!b || o.s < b.s)) b = o;
    return b && { x: b.x, y: b.y, p: k > 0.42 && k < 0.62 ? 1 : 0 };
  };
  /* « Reste » se tient à deux mains */
  g.indices = (k) => (ch && !coup && !pret ? CH.indices(k) : null);
  return g;
};

/* Avant le combat : on le voit d'abord seul, tout petit, et tout le bruit de la mer qui lui tombe dessus. Il voit Zeni, il essaie de
   parler, et c'est un cri qui sort. L'écho lui revient, et il se bouche les oreilles */
/* ce qu'on voit de lui avant de le rencontrer (à la fin du 99, au début du 100) : son ombre, projetée sur la paroi par la lumière de son cri. Immense, pleine de
   pointes, avec deux bras levés comme des cornes. En vrai, il est tout petit, et il se bouche les oreilles. a = de 0 à 1 */
const NOIR_FOND = 0.62; /* le noir de ces deux niveaux */
/* l'ombre du Vacarme sur la paroi du fond : au bout du 99 et au début du 100, la même, à la même place. Il est tout petit, juste à son pied.
   u = de 0 (immense) à 1 (elle est rentrée derrière lui) ; r et y = les siens */
const OMBRE_V = {
  a: 0.42 /* ce qu'on en voit entre deux cris */,
  q: (H) => cl(H / 780, 0.7, 1),
  r: (H) => 25 * OMBRE_V.q(H),
  y: (H) => H * 0.43,
  R: (H, u, r) => lerp(112 * OMBRE_V.q(H), r * 1.05, u),
  Y: (H, u, r, y) => y - (OMBRE_V.R(H, u, r) - r * 1.05) * 1.3,
  dessin(c, H, u, a, t, sil = 1, r = OMBRE_V.r(H), y = OMBRE_V.y(H)) {
    ombreVacarme(c, 200, OMBRE_V.Y(H, u, r, y), OMBRE_V.R(H, u, r), a, t, sil);
  },
};
let _ov = null;
/* sil = sa silhouette, de 0 à 1 : à 0, on ne voit que la lueur du cri */
function ombreVacarme(c, x, y, r, a, t, sil = 1) {
  if (a < 0.02 || SOLIDE) return;
  const R = 190,
    D = R * 1.75;
  if (!_ov) {
    _ov = toile(D * 2, D * 2);
    const o = _ov.getContext("2d");
    o.translate(D, D);
    o.fillStyle = o.strokeStyle = "#0a0424";
    o.lineCap = "round";
    rond(o, 0, 0, R);
    o.fill();
    for (let i = 0; i < 12; i++) {
      const b = (i / 12) * TAU + 0.13,
        l = R * 1.36;
      o.beginPath();
      o.moveTo(Math.cos(b - 0.24) * R * 0.9, Math.sin(b - 0.24) * R * 0.9);
      o.quadraticCurveTo(Math.cos(b) * R, Math.sin(b) * R, Math.cos(b) * l, Math.sin(b) * l);
      o.quadraticCurveTo(Math.cos(b) * R, Math.sin(b) * R, Math.cos(b + 0.24) * R * 0.9, Math.sin(b + 0.24) * R * 0.9);
      o.fill();
    }
    for (const s of [-1, 1]) {
      /* ses pavillons, puis ses bras jusqu'aux oreilles */
      o.save();
      o.scale(s, 1);
      o.rotate(-0.44);
      o.beginPath();
      o.moveTo(R * 0.66, -R * 0.2);
      o.quadraticCurveTo(R * 1.1, -R * 0.16, R * 1.5, -R * 0.54);
      o.lineTo(R * 1.5, R * 0.54);
      o.quadraticCurveTo(R * 1.1, R * 0.16, R * 0.66, R * 0.2);
      o.fill();
      o.restore();
      o.lineWidth = R * 0.24;
      o.beginPath();
      o.moveTo(s * R * 0.62, R * 0.7);
      o.quadraticCurveTo(s * R * 1.24, R * 0.42, s * R * 0.95, -R * 0.13);
      o.stroke();
    }
  }
  const v = CALME ? 0 : a,
    px = x + Math.sin(t * 33) * 2.4 * v,
    py = y + Math.cos(t * 29) * 2 * v,
    k = (r / R) * (1 + 0.03 * a);
  halo(c, x, y, r * 2.5, "#ff6f92", 0.62 * a);
  if (sil < 0.01) return;
  c.save();
  c.globalAlpha *= cl(a * 1.25) * 0.9 * sil;
  c.drawImage(_ov, px - D * k, py - D * k, 2 * D * k, 2 * D * k);
  c.restore();
}
SCENES.vacarme = (V) => {
  const H = V.H,
    q = OMBRE_V.q(H),
    X = 200,
    Y = H * 0.43,
    ZY = H * 0.83,
    v1 = CALME ? 0 : 1,
    fx = FX(),
    z = { x: X, y: ZY, s: 1.5, f: "n", r: 0, veille: 1 },
    star = { x: 252, y: ZY - 96 * q, r: 14, vie: 0.85 };
  let r = 25 * q,
    y = Y,
    m = 1,
    pl = 0,
    cri = 0,
    bo = 0,
    dort = 0,
    hop = 0;
  const VE = [
      [0.1, 0.9],
      [0.55, 1.35],
      [0.95, 1.7],
    ],
    OS = [],
    RE = [],
    cam = { z: 1, x: X, y: Y, dx: 0, dy: 0 },
    /* d'abord, le noir et l'ombre immense, sur la paroi, comme à la fin du niveau 99. L'étoile s'éclaire et s'avance : au pied de l'ombre, il y a
       quelqu'un de tout petit, et l'ombre rentre dans celui qui la fait */
    D0 = 2.8;
  let cr = 0,
    om = OMBRE_V.a;
  /* rond en zigzag : le bruit */
  const zig = (c, R, a, col, w) => {
    const N = 2 * Math.round(cl(R / 6, 10, 50));
    c.beginPath();
    for (let i = 0; i <= N; i++) {
      const b = (i / N) * TAU,
        k = R + (i % 2 ? 6 : -6);
      c[i ? "lineTo" : "moveTo"](X + Math.cos(b) * k, y + Math.sin(b) * k);
    }
    c.lineJoin = "round";
    c.lineWidth = w;
    c.strokeStyle = al(col, a);
    c.stroke();
  };
  return {
    d: 6.4 + D0,
    prend: () => (_ov = null) /* on ne la reverra plus : elle rend sa mémoire */,
    z,
    star,
    cam,
    maj(dt, t0, passe0) {
      const t = t0 - D0,
        passe = (x) => passe0(x + D0);
      if (passe0(0.2) || passe0(1.15)) {
        cr = 1;
        OS.push(0);
        Son.criV(0.75);
      }
      if (passe0(1.7)) Son.note(6, 0.05, 1.4);
      cr = Math.max(0, cr - dt / 1.2);
      om = vers(om, OMBRE_V.a + (1 - OMBRE_V.a) * cr, CALME ? 3 : 8, dt);
      /* on s'approche de lui, sans couper ; puis on recule, et Zeni est là */ cam.z = 1 + 0.8 * doux(part(t, 0.05, 1)) * (1 - doux(part(t, 1.7, 2.7)));
      fx.maj(dt);
      pl = Math.max(0, pl - dt * 2.6);
      cri = Math.max(0, cri - dt * 0.75);
      hop = Math.max(0, hop - dt / 0.45);
      /* tout le bruit de la mer lui tombe dessus */ for (const [, b] of VE)
        if (passe(b)) {
          pl = 1;
          r += 1.6 * q;
          Son.note(b > 1.5 ? 1 : 0, 0.09, 0.6);
        }
      /* il voit Zeni, il baisse les mains, il essaie de parler */ m = vers(m, t > 2 && t < 4.75 ? 0 : 1, t < 4 ? 4 : 9, dt);
      y = Y + 16 * q * doux(part(t, 2.7, 3.2)) * (1 - doux(part(t, 4.7, 5.2)));
      bo = t > 2.95 && t < 3.55 ? 0.16 + 0.06 * Math.sin(t * 22) * v1 : 0;
      if (passe(2.6)) {
        hop = 1;
        Son.note(5, 0.08, 0.9);
      }
      if (passe(3)) Son.essaieV();
      if (passe(3.6)) {
        cri = 1.15;
        r += 3 * q;
        Son.criV(1);
        for (let i = 0; i < 3; i++) OS.push(-60 * i);
      }
      for (let i = 0; i < OS.length; i++) OS[i] += dt * 560 * q;
      /* l'écho lui revient, et il se bouche les oreilles */ if (passe(4.3)) RE.push(1, 1.22);
      for (let i = 0; i < RE.length; i++) RE[i] -= dt / 0.62;
      if (passe(4.92) || passe(5.06)) {
        pl = 1;
        r += 4 * q;
        Son.note(0, 0.1, 0.8);
      }
      r = Math.min(r, 38 * q);
      const ch = Math.max(0, 1 - Math.abs(t - 4) / 0.45) * (t > 3.7 ? 1 : 0);
      z.y = ZY - Math.sin(hop * PI) * 16 + ch * 14 * q + Math.sin(t * 1.7) * 3;
      z.x = X + (t > 3.8 && t < 5 ? Math.sin(t * 41) * 1.6 * v1 : 0);
      z.f = t0 < 0.4 ? "inquiet" : t0 < 1.7 ? "peur" : t < 0.2 ? "oh" : t < 1.9 ? "inquiet" : t < 3.6 ? "ok" : t < 5 ? "peur" : "oups";
      z.r = t > 2.2 && t < 3 ? Math.sin(t * 9) * 0.08 * v1 : 0;
      /* l'étoile s'approche, curieuse ; le cri la chasse tout en haut */ const e = doux(part(t, 2.4, 3.4)),
        u = doux(part(t, 3.75, 5.4));
      /* devant l'ombre, elle est contre Zeni ; puis elle s'éclaire, et elle s'avance vers lui */
      const w = doux(part(t0, 1.2, D0));
      star.x = lerp(lerp(lerp(234, 268, w), 236, e), X, u) + Math.sin(u * PI) * 40;
      star.y = lerp(lerp(lerp(ZY - 58 * q, Y + 150 * q, w), Y + 74 * q, e), Y - 128 * q, u) + Math.sin(t * 2.4) * 3 * v1;
      star.r = lerp(14, 16, u);
      star.vie = t > 3.7 && t < 5 ? 0.35 : lerp(0.8, 1, cl(w * 2)) - 0.15 * e;
    },
    dessin(c, t0, T) {
      const t = t0 - D0,
        /* l'ombre rentre en lui à mesure que la lumière approche */
        u0 = doux(part(t0, 1.6, 2.75)),
        n0 = 1 - doux(part(t0, 1.5, D0 + 0.4)),
        lu = doux(part(t0, 0.9, 2)); /* la lumière de l'étoile */
      if (n0 > 0.01 && !SOLIDE) {
        const R = lerp(150, 900, 1 - n0),
          f = c.createRadialGradient(star.x, star.y, R * 0.2, star.x, star.y, R);
        f.addColorStop(0, `rgba(10,5,38,${lerp(1, 0.25, lu) * NOIR_FOND * n0})`);
        f.addColorStop(1, `rgba(10,5,38,${NOIR_FOND * n0})`);
        c.fillStyle = f;
        c.fillRect(V.L - 90, -90, V.R - V.L + 180, H + 180);
        halo(c, star.x, star.y, lerp(120, 330, lu) * q, "#fff0b4", 0.75 * Math.sin(cl(lu * 0.8 + 0.12) * PI) * cl(n0 * 1.5));
      }
      if (u0 < 1) OMBRE_V.dessin(c, H, u0, (t0 ? om : OMBRE_V.a) * cl((1 - u0) * 2.2), T ?? t0, 1, r, y);
      for (const [a, b] of VE) {
        const u = part(t, a, b);
        if (u > 0 && u < 1) {
          zig(c, lerp(300 * q, r * 1.15, u * u), 0.95 * u, "#ffb3c4", 3);
          zig(c, lerp(360 * q, r * 1.15, u * u), 0.55 * u, "#ffb3c4", 2);
        }
      }
      for (const R of OS)
        if (R > r && R < H) {
          zig(c, R, 0.6 * cl(1.2 - R / (H * 0.7)), "#ff86a4", 8);
          zig(c, R, 0.95 * cl(1.2 - R / (H * 0.7)), "#fff0f4", 2.6);
        }
      for (const u of RE) if (u > 0 && u < 1) zig(c, lerp(r, 290 * q, u), 0.8 * (1 - u * 0.6), "#ffb3c4", 3);
      if (t0 < 1.45) return;
      MAINS = m;
      PLISSE = Math.max(pl, m > 0.7 && t < 2 ? 0.3 : 0);
      c.save();
      c.globalAlpha *= doux(part(t0, 1.45, 1.95));
      gardienVacarme(c, X + Math.sin(t * 37) * 1.3 * v1 * (m > 0.6 ? 1 : 0), y, r, t, 0, Math.max(bo, cl(cri)), 0, V);
      c.restore();
      fx.dessin(c);
    },
  };
};
