/* Aventure, l'étoile vit. Elle attend Zeni, elle joue, elle a peur avec lui, et elle le rassure : du mouvement, de la lumière et
   deux notes, jamais un mot. Rien ici ne déplace sa vraie place dans un jeu, seulement son dessin, de quelques points.
   Et quelques indices discrets, pour qui regarde de près : de petits points sur ses bras, qui ondulent (outils.js, etoile). */
/* sa voix : deux ou trois notes, toujours les mêmes */
const VOIXE = {
    appel: [
      [6, 0],
      [8, 150],
    ],
    joie: [
      [6, 0],
      [8, 110],
      [10, 220],
    ],
    douce: [
      [8, 0],
      [6, 220],
    ],
    peur: [
      [5, 0],
      [4, 90],
    ],
  },
  parleE = (m, v) => VOIXE[m].forEach(([n, d]) => setTimeout(() => Son.note(n, v, 1.1), d));
/* elle parle peu : jamais deux fois en trois secondes */
let dernierE = -9;
function ditE(vue, m, v) {
  if (Math.abs(vue.t - dernierE) < 3) return;
  dernierE = vue.t;
  parleE(m, v);
}
/* ce qu'elle vit en ce moment. Ce qui se dessine : dx, dy (un écart), rot, sc (sa taille), b (ses bras ondulent), w (où en est
   l'ondulation), pt (les petits points), vie et plus (sa lumière). Le reste, de 1 à 0 : k = un signe, j = la joie, jo = elle joue,
   p = la peur, m = la lumière envoyée à Zeni, re = l'antenne qui l'accueille */
const viveE = (w = 0) => ({
  dx: 0,
  dy: 0,
  rot: 0,
  sc: 1,
  b: 0.045,
  w,
  pt: 0.34,
  vie: 1,
  plus: 0,
  k: 0,
  j: 0,
  jo: 0,
  p: 0,
  m: null,
  re: 0,
  ar: 0 /* elle arrive : son mouvement commence en douceur */,
  tp: 0 /* depuis combien de temps elle a peur */,
  dm: 0 /* avant de renvoyer une lumière */,
  cal: 0 /* depuis combien de temps rien ne bouge */,
  nb: 0 /* les signes déjà faits */,
  da: 0.7 /* avant son bonjour */,
  jeu: 3.5 /* avant de jouer */,
  ok: 0,
});
function vitEtoile(vue, g, de) {
  const e = g.star,
    z = g.z,
    h = e.h || (e.h = viveE());
  if (!(de > 0)) return h;
  const nette = (e.va ?? e.vie ?? 1) * (e.voile ? 1 : (e.a ?? 1)),
    la = nette > 0.1,
    X = z.x - e.x,
    Y = z.y - 34 * (z.s || 1) - e.y,
    l = Math.hypot(X, Y) || 1,
    v1 = CALME ? 0 : 1,
    ici = g.ici,
    f = z._v,
    gard = g.monte !== undefined;
  /* elle a peur avec lui : elle se serre, tremble, et penche vers lui. Puis elle s'habitue */
  const peur = !la || g.gagne ? 0 : Math.max(f === "peur" || f === "oups" ? 1 : 0, gard && !g.scene1 ? cl((g.monte - 0.5) * 2) : 0);
  if (peur > 0.4) {
    if (!h.tp && ici) ditE(vue, "peur", 0.035);
    h.tp += de;
  } else if (h.tp) {
    if (h.tp > 0.6 && h.dm <= 0) h.m = { t: 0 };
    h.tp = 0;
  }
  h.p = vers(h.p, peur * (h.tp < 1.6 ? 1 : 0.55), 5, de);
  /* elle le rassure : une petite lumière part d'elle et vient se poser sur son antenne */
  h.dm = Math.max(0, h.dm - de);
  if (h.tp > 4.5 && h.dm <= 0 && !h.m) h.m = { t: 0 };
  if (h.m) {
    if (!h.m.t) h.dm = 9;
    h.m.t += de / cl(l / 380, 0.55, 1.35);
    if (h.m.t >= 1) {
      h.m = null;
      h.re = 1;
      if (la) ditE(vue, "douce", 0.035);
    }
  }
  h.re = Math.max(0, h.re - de / 1.1);
  /* elle l'attend : bonjour à l'arrivée, puis un petit signe s'il tarde. Trois fois, pas plus */
  if (la && ici && !g.gagne) {
    if (h.da > 0) {
      h.da -= de;
      if (h.da <= 0 && h.p < 0.3) {
        h.k = 1;
        if (!gard) ditE(vue, "appel", 0.04);
      }
    }
    h.cal = vue.dgt ? 0 : h.cal + de;
    if (h.cal > 6.5 && h.nb < 3 && h.p < 0.3 && !g.scene1) {
      h.nb++;
      h.cal = -2.5 * h.nb;
      h.k = 1;
      ditE(vue, "appel", 0.045);
      if (h.nb > 1 && !h.m) h.m = { t: 0 };
    }
  }
  /* elle est contente avec lui */
  const ok = (g.emT > 0 && g.em === "ok") || f === "ok" || g.gagne ? 1 : 0;
  if (ok && !h.ok && la && h.j <= 0) h.j = 1;
  h.ok = ok;
  /* et toute seule, elle joue */
  if (la && h.p < 0.1 && h.k <= 0 && h.j <= 0) h.jeu -= de;
  if (h.jeu <= 0) {
    h.jo = 1;
    h.jeu = 4 + 3.5 * rnd(Math.floor(vue.t));
  }
  h.j = Math.max(0, h.j - de / 0.85);
  h.k = Math.max(0, h.k - de / 0.95);
  h.jo = Math.max(0, h.jo - de / 1.7);
  h.w += de * (1.6 + 5 * h.j + 4 * h.k);
  h.ar = vers(h.ar, 1, 3, de);
  /* le mouvement de tout ça */
  const t = vue.t,
    a = doux(1 - h.jo) * TAU,
    vif1 = Math.max(h.j, h.k),
    pe = cl((l - 60) / 60) * (3 + 11 * h.p) * h.ar; /* elle penche vers lui, sauf quand elle est déjà contre lui */
  h.dx = h.dy = 0;
  if (la) {
    h.dx = (X / l) * pe + v1 * ((h.jo > 0 ? Math.sin(a) * 15 : 0) + Math.sin(t * 33) * 1.8 * (e.rassure ? 0 : h.p));
    h.dy =
      (Y / l) * pe +
      v1 *
        ((h.jo > 0 ? (Math.cos(a) - 1) * 9 : 0) +
          Math.cos(t * 29) * 1.4 * (e.rassure ? 0 : h.p) -
          Math.abs(Math.sin(h.k * TAU)) * 15 -
          Math.sin(h.j * PI) * 13);
  }
  if (e.fixe) h.dx = h.dy = 0; /* une scène la mène elle-même */
  h.rot = v1 * ((h.j > 0 && !e.fixe ? doux(1 - h.j) * TAU : 0) + Math.sin(h.k * PI * 5) * 0.42 * h.k);
  /* rassure : cette fois elle ne se serre pas, elle brille plus fort pour lui */
  const co = e.rassure ? h.p : 0;
  h.br = co;
  h.sc = 1 - 0.2 * (h.p - co) + 0.16 * co + 0.2 * Math.sin(h.j * PI) + 0.12 * Math.sin(h.k * PI);
  h.vie = 1 - 0.3 * (h.p - co);
  h.plus = 0.32 * Math.sin(vif1 * PI); /* même éteinte, elle fait un petit signe de lumière */
  h.b = v1 * (0.045 + 0.08 * vif1);
  h.pt = 0.34 + 0.4 * Math.sin(vif1 * PI);
  return h;
}
/* pendant qu'elle nage d'un niveau au suivant : elle finit son geste en douceur */
function nageE(h, dt) {
  h.rot = vers(h.rot > PI ? h.rot - TAU : h.rot, 0, 6, dt);
  h.b = vers(h.b, CALME ? 0 : 0.06, 5, dt);
  h.pt = vers(h.pt, 0.34, 5, dt);
  h.w += dt * 3.4;
}
/* la petite lumière qu'elle lui envoie, et l'antenne qui l'accueille */
function lumiereE(c, g) {
  const h = g.star.h,
    z = g.z,
    s = z.s || 1;
  if (!h || (!h.m && h.re <= 0)) return;
  const x1 = z.x + 4.5 * s,
    y1 = z.y - 37 * s;
  if (h.m) {
    const x0 = g.star.x + h.dx,
      y0 = g.star.y + h.dy,
      k = Math.min(60, Math.hypot(x1 - x0, y1 - y0) * 0.2) * (x0 > x1 ? 1 : -1);
    for (let i = 5; i >= 0; i--) {
      const u = doux(h.m.t - i * 0.035);
      if (u <= 0) continue;
      const w = Math.sin(u * PI),
        x = lerp(x0, x1, u) + w * k,
        y = lerp(y0, y1, u) + w * 10;
      if (i) halo(c, x, y, 13 - i * 1.7, "#ffe9b0", 0.55);
      else {
        halo(c, x, y, 18, "#ffe39a", 0.8);
        rond(c, x, y, 4.4);
        c.fillStyle = "#fffbe8";
        c.fill();
      }
    }
  }
  if (h.re > 0) {
    const u = doux(1 - h.re);
    halo(c, x1, y1, 26 + 34 * u, "#ffe9b0", 0.85 * h.re);
    rond(c, x1, y1, 8 + 22 * u);
    c.lineWidth = 2.4 * h.re;
    c.strokeStyle = `rgba(255,240,200,${0.8 * h.re})`;
    c.stroke();
  }
}
