/* Aventure, le grand plongeon : un seul monde, la caméra glisse d'un niveau au suivant.
   Trois couches, pour ne jamais repeindre ce qui n'a pas bougé : l'eau (mer.js), le décor fixe de chaque lieu (peint une fois,
   il glisse tout seul), et par-dessus la toile du jeu, la seule repeinte à chaque image.
   Le décor dort (sombre) et s'éveille là où il y a de la lumière : l'étoile, Zeni, le doigt et sa traînée.
   Réussir un niveau allume tout le lieu d'un coup. */
/* au-dessus de la mer : le ciel du soir, la lune et les vagues ; y = la surface, à l'écran */
function surfaceMer(c, V, y, t) {
  const h = V.H;
  if (y < -300) return;
  const W = V.R - V.L;
  c.fillStyle = deg(c, y - h, y, ...MAT.ciel);
  c.fillRect(V.L, y - h * 1.2, W, h * 1.2);
  for (let i = 0; i < 26; i++) {
    rond(c, V.L + rnd(i) * W, y - h * 0.18 - rnd(i + 4) * h * 0.7, 0.8 + rnd(i + 2) * 1.2);
    c.fillStyle = `rgba(255,250,230,${0.4 + 0.4 * Math.sin(t + i)})`;
    c.fill();
  }
  halo(c, 92, y - h * 0.5, 110, "#fff3d8", 0.6);
  rond(c, 92, y - h * 0.5, 30);
  c.fillStyle = "#fff3dc";
  c.fill();
  sansOmbre(c);
  rond(c, 82, y - h * 0.5 - 6, 6);
  c.fillStyle = "rgba(230,200,170,.5)";
  c.fill();
  rond(c, 101, y - h * 0.5 + 9, 4);
  c.fill();
  const e = palS(PAL.corail);
  for (let k = 0; k < 3; k++) {
    c.beginPath();
    c.moveTo(V.L, y + 260);
    for (let x = V.L; x <= V.R + 14; x += 14) c.lineTo(x, y - 16 + k * 15 + Math.sin(x * 0.026 + t * 0.8 + k * 1.7) * 6);
    c.lineTo(V.R + 14, y + 260);
    c.closePath();
    {
      const q = mix(clair(e.t, EV ? 0.35 : 0.08), e.t, k / 2),
        g = c.createLinearGradient(0, y - 10, 0, y + 255);
      g.addColorStop(0, q);
      g.addColorStop(0.2, al(q, 0.62));
      g.addColorStop(0.55, al(q, 0.2));
      g.addColorStop(1, al(q, 0));
      c.fillStyle = g;
    }
    c.fill();
    sansOmbre(c);
  }
}
/* la caméra d'un jeu, g.cam : z = de combien elle s'approche autour de (x, y), dx et dy = un petit décalage */
const cadre = (c, m) => {
    c.translate(m.x + (m.dx || 0), m.y + (m.dy || 0));
    c.scale(m.z, m.z);
    c.translate(-m.x, -m.y);
  },
  /* du jeu vers l'écran, et de l'écran vers le jeu */
  versEcran = (m, p) => (m ? { ...p, x: m.x + (m.dx || 0) + (p.x - m.x) * m.z, y: m.y + (m.dy || 0) + (p.y - m.y) * m.z } : p),
  versJeu = (m, p) => (m ? { ...p, x: m.x + (p.x - (m.dx || 0) - m.x) / m.z, y: m.y + (p.y - (m.dy || 0) - m.y) / m.z } : p);
/* une couche déjà peinte : la carte graphique la déplace et l'agrandit toute seule */
function pose(e, x, y, z) {
  const f = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)` + (z === 1 ? "" : ` scale(${z.toFixed(4)})`);
  if (e._f !== f) e.style.transform = e._f = f;
  if (!e._la) {
    e._la = 1;
    e.classList.add("avla");
  }
}
const range = (e) => {
  if (e && e._la) {
    e._la = 0;
    e.classList.remove("avla");
    e.style.opacity = e._o = 1;
  }
};
/* les toiles des décors sont dans la page depuis le début, et resservent : en ajouter ou en enlever une pendant qu'on joue ferait
   recalculer toute la page (les :has() de l'app), 50 ms d'un coup. Pareil pour les textes, qu'on change sur place, et pour les
   classes, qui portent des noms à nous (av…) */
function emprunte(lieu, genre, w, h, cw, ch) {
  let e = [...lieu.children].find((q) => !q._pris && q.classList.contains(genre));
  if (!e) {
    e = document.createElement("canvas");
    e.className = "avd " + genre;
    lieu.append(e);
  }
  e._pris = 1;
  e._f = "";
  e._o = 1;
  e.width = Math.max(1, Math.round(w));
  e.height = Math.max(1, Math.round(h));
  Object.assign(e.style, { width: cw + "px", height: ch + "px", opacity: 1, transform: "none", visibility: "visible" });
  return e;
}
function rends(e) {
  if (!e) return;
  range(e);
  e._pris = 0;
  e.width = e.height = 1;
  e.style.visibility = "hidden";
}
class Vue {
  constructor(cv, o = {}) {
    this.cv = cv;
    this.c = cv.getContext("2d");
    this.o = o;
    this.t = 0;
    this.rip = [];
    this.V = {
      H: 800,
      L: 0,
      R: 400,
      BL: 280,
      ox: 0,
      oy: 0,
      k: 1,
      pw: 1,
      ph: 1,
    };
    this.der = 9;
    this.taille();
  }
  taille() {
    const r = this.cv.getBoundingClientRect(),
      w = this.o.w || r.width || 400,
      h = this.o.h || r.height || 800,
      p = window.devicePixelRatio || 1,
      /* netteté : 2,7 points par pixel au plus, jamais moins de 2 ; un très grand écran ne demande pas plus de travail qu'un téléphone */
      d1 = Math.min(p, 2.7, Math.max(2, Math.sqrt(5e6 / (w * h)))),
      d = Math.min(d1, this.o.fin || 2.7),
      u = Math.min(w / 400, h / 600),
      V = this.V,
      H0 = V.H,
      u0 = this.u ?? u;
    this.cv.width = Math.round(w * d);
    this.cv.height = Math.round(h * d);
    this.u = u;
    this.rect = r;
    V.k = u * d;
    this.kd = u * d1; /* le décor est peint une fois : il garde toujours toute sa netteté */
    V.pw = this.cv.width;
    V.ph = this.cv.height;
    V.H = h / u;
    V.L = 200 - w / u / 2;
    V.R = 200 + w / u / 2;
    V.BL = V.H * 0.3;
    V.BX = 96;
    return Math.abs(V.H - H0) > 4 || this.u !== u0;
  }
  /* un niveau prêt à jouer, avec son décor fixe */
  cree(n) {
    const p = palDe(n),
      g0 = JEUX[n.jeu](this.V, {
        pal: p,
        ...(n.opt || {}),
      }),
      g = n.laine && !g0.cercle ? enLaine(n, g0, this.V) : n.coucou ? coucou(n, g0, this.V) : avecScene(n, g0, this.V);
    g.lieu = n.lieu;
    return {
      n,
      g,
      p,
      im: null,
      s0: {
        ...g.star,
      },
      ouv: this.ouvert
        ? this.ouvert(n)
        : {
            g: 0,
            d: 0,
          },
    };
  }
  /* le décor fixe d'un niveau : une toile à lui, posée sous le jeu et peinte une seule fois. Ensuite elle ne fait que glisser,
     elle ne coûte plus rien. d'un coup = tout de suite ; sinon il se peint petit à petit (avance) */
  fixe(s, vite, la) {
    /* la : le même lieu, en laine, sur une toile à part (laine.js) */
    const im = la ? "iml" : "im",
      lent = la ? "lentl" : "lent";
    if (!s[im]) {
      const V = this.V,
        ks = Math.min(this.kd, 2.7),
        l = V.R - V.L + 2 * V.BX,
        h = V.H + 2 * V.BL,
        t = emprunte(la ? MerLaine.de(this.o.lieu).d : this.o.lieu, la ? "avdl" : "avdn", l * ks, h * ks, l * this.u, h * this.u);
      s[im] = t;
      s[lent] = new Lent(
        t.getContext("2d"),
        (c) => this.peinsFixe(c, s, ks),
        () => {
          const q = [K, EV, DEC, V.ouv];
          K = ks;
          EV = DEC = 1;
          V.ouv = s.ouv;
          if (la) matiere("laine");
          return () => (([K, EV, DEC, V.ouv] = q), la && matiere("lueurs"));
        },
      );
    }
    if (vite && s[lent]) {
      s[lent].avance(1e9);
      s[lent] = null;
    }
    return s[im];
  }
  *peinsFixe(c, s, ks) {
    const V = this.V;
    c.scale(ks, ks);
    c.translate(V.BX - V.L, V.BL);
    if (!s.n.defile) yield* LIEUX[s.n.lieu](c, V, palS(s.p), s.n.lieu.length * 1.3 + 1);
    if (s.g.fixe) s.g.fixe(c);
    yield;
    /* au tout premier niveau, les parois sortent doucement de la brume au lieu d'être coupées net */
    if (this.niv && s.n === this.niv[0]) {
      c.globalCompositeOperation = "destination-out";
      const h = V.BL * 0.96,
        g = c.createLinearGradient(0, -V.BL, 0, -V.BL + h);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(0.25, "rgba(0,0,0,1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(V.L - V.BX - 2, -V.BL - 2, V.R - V.L + 2 * V.BX + 4, h + 2);
    }
    const bo = this.niv ? this.tombe(this.niv.indexOf(s.n) - 1) : 0;
    /* on y descend le long d'une butte : on voit d'où partent ses parois. Du côté de la butte, la paroi en sort par une épaule ronde ;
       en face, elle a un vrai sommet. Rien ne s'efface */
    if (bo) {
      c.globalCompositeOperation = "destination-out";
      const pres = (x) => -V.BL + 78 + 96 * (1 - Math.sqrt(1 - cl((x + 22) / 138) ** 2)),
        face = (x) => -V.BL + 12 + 120 * (1 - Math.sqrt(1 - cl((x + 40) / 156) ** 2)),
        [g, d] = bo > 0 ? [pres, face] : [face, pres];
      c.beginPath();
      c.moveTo(V.L - V.BX - 2, -V.BL - 2);
      for (let x = -V.BX - 2; x <= 116; x += 3) c.lineTo(V.L + x, g(x));
      for (let x = 116; x >= -V.BX - 2; x -= 3) c.lineTo(V.R - x, d(x));
      c.lineTo(V.R + V.BX + 2, -V.BL - 2);
      c.fill();
    } /* en haut de chaque lieu, les parois se fondent dans celles du lieu d'avant : pas de coupure pendant la descente */ else if (
      this.niv &&
      s.n.vers === "b" &&
      this.niv.length > 1
    ) {
      c.globalCompositeOperation = "destination-out";
      const g = c.createLinearGradient(0, -V.BL, 0, -V.BL + 130);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(V.L - V.BX - 2, -V.BL - 2, V.R - V.L + 2 * V.BX + 4, 132);
    }
    /* et en bas aussi, pour qu'un lieu sans parois ne commence pas par une ligne droite. Pas une butte : elle continue (butte) */
    {
      const j = this.niv ? this.niv.indexOf(s.n) : -1,
        a = j >= 0 && this.niv[j + 1];
      if (a && a.vers === "b" && !this.tombe(j)) {
        c.globalCompositeOperation = "destination-out";
        const y = V.H + V.BL,
          g = c.createLinearGradient(0, y - 130, 0, y);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(0,0,0,1)");
        c.fillStyle = g;
        c.fillRect(V.L - V.BX - 2, y - 130, V.R - V.L + 2 * V.BX + 4, 134);
      }
    }
  }
  /* n coups de pinceau de plus ; vrai quand le lieu est prêt */
  avance(s, n) {
    if (!s) return true;
    if (!s.im) this.fixe(s);
    else if (s.lent && s.lent.avance(n)) s.lent = null;
    if (!s.lent && s.g.prep && !s.g.prep(n)) return false; /* le jeu aussi a des choses à peindre d'avance */
    if (s.lent || !s.n.laine) return !s.lent;
    /* en laine : le lieu, puis la mer */
    if (!s.iml) this.fixe(s, 0, 1);
    else if (s.lentl && s.lentl.avance(n)) s.lentl = null;
    return !s.lentl && MerLaine.de(this.o.lieu).avance(this, this.merLaine(s), n);
  }
  /* une farce, c'est une seule mer en laine : sa couleur est entre celles de ses niveaux, et ne change pas d'un niveau à l'autre */
  merLaine(s) {
    if (s.pl) return s.pl;
    const N = this.niv,
      i = N.indexOf(s.n);
    let a = i,
      b = i;
    while (a > 0 && N[a - 1].laine) a--;
    while (b + 1 < N.length && N[b + 1].laine) b++;
    const L = [...new Set(N.slice(Math.max(0, a), b + 1).map((n) => n.lieu))].map((l) => PAL[l]);
    s.pl = { ...(L[0] || s.p) };
    L.slice(1).forEach((p, k) => ["t", "b", "r", "a"].forEach((e) => (s.pl[e] = mix(s.pl[e], p[e], 1 / (k + 2)))));
    return s.pl;
  }
  /* le lieu à sa place (la : celui en laine) */
  decor(s, la) {
    const V = this.V,
      e = this.fixe(s, 1, la),
      u = this.u,
      op = la ? 1 : this.op;
    const m = this.gl ? null : s.g.cam;
    if (m) pose(e, (m.x + (m.dx || 0) - V.L + V.ox + (V.L - V.BX - m.x) * m.z) * u, (m.y + (m.dy || 0) + V.oy + (-V.BL - m.y) * m.z) * u, m.z);
    else pose(e, (V.ox - V.BX) * u, (V.oy - V.BL) * u, 1);
    if (e._o !== op) e.style.opacity = e._o = op;
  }
  /* ce qui bouge dedans */
  vit(s) {
    const V = this.V,
      m = this.gl ? null : s.g.cam;
    K = V.k;
    /* le lieu s'emballe avec le jeu (g.monte, de 0 à 1) : ses plantes et ses bulles vont plus vite, sans jamais sauter */
    s.tv = (s.tv || 0) + cl(this.t - (s.t0 ?? this.t), 0, 0.1) * (1 + 2.5 * (s.g.monte || 0));
    s.t0 = this.t;
    const f = VIVANT[s.n.lieu];
    if (m) cadre(this.c, m);
    if (s.g.cache) s.g.cache(this.c, this.t); /* quelqu'un se cache là, derrière les plantes */
    if (!f) return;
    f.call(VIVANT, this.c, V, s.p, CALME ? 0 : s.tv);
  }
  heros(g) {
    const c = this.c,
      z = g.z,
      e0 = g.star,
      de = cl(this.t - (e0._t ?? this.t), 0, 0.1);
    e0._t = this.t; /* elle s'allume et s'éteint en douceur, jamais d'un coup */
    e0.va = e0.va === undefined ? e0.vie : vers(e0.va, e0.vie, 8, de);
    e0._dr = vers(e0._dr || 0, 0, 3, de);
    const h = vitEtoile(this, g, de);
    if (h.br > 0.02) {
      halo(c, e0.x + h.dx, e0.y + h.dy, e0.r * (5.4 + 2.6 * h.br), "#ffe39a", 0.8 * h.br);
      halo(c, e0.x + h.dx, e0.y + h.dy, e0.r * 3, "#fff6d0", 0.7 * h.br);
    }
    etoile(
      c,
      e0.x + h.dx,
      e0.y + h.dy,
      Math.max(2, (e0.r + e0._dr) * h.sc),
      this.t,
      Math.min(1, e0.va * h.vie + h.plus),
      e0.voile ? e0.va : (e0.a ?? 1),
      h,
    ); /* son visage : la réaction du moment, sinon l'humeur du jeu ; il cligne des yeux, et change d'expression d'un petit rebond */
    let f = g.emT > 0 ? g.em : z.f;
    if (z._f && z._f !== f && this.t - z._t < 0.18) f = z._f;
    if (z._f !== f) {
      z._t = z._f ? this.t : -9;
      z._f = f;
    }
    const e = (this.t - z._t) / 0.26,
      p = CALME || e >= 1 ? 0 : Math.sin(e * PI) * 0.055;
    if (f === "n" && !CALME && !z.veille /* en plein danger, il ne cligne pas */ && (this.t + 1.7) % 4.1 < 0.12) f = "c";
    z._v = f;
    z._dr = vers(z._dr || 0, 0, 6, de);
    zeni(c, z.x, z.y, z.s, f, (z.r || 0) + z._dr, (z.sx || 1) * (1 - p * 0.6), (z.sy || 1) * (1 + p));
    lumiereE(c, g);
  }
  /* deux toiles à part, pour passer d'une scène au combat : faites d'avance (chauffe), rendues juste après */
  coins() {
    const V = this.V;
    this.co = this.co || [toile(1, 1), toile(1, 1)];
    for (const q of this.co) if (q.width !== V.pw || q.height !== V.ph) ((q.width = V.pw), (q.height = V.ph));
    return this.co;
  }
  /* juste après une courte scène, regardée ou passée : ses décors se fondent dans ceux du combat, et le gardien, toujours seul, glisse de
     sa place et de sa pose à celles du combat (outils.js, raccord). Un seul Zeni aussi, une seule étoile, qui vont de leur place de la
     scène à celle du combat */
  enchaine(s, sans) {
    const c = this.c,
      V = this.V,
      g = s.g,
      fo = g.fondu,
      [A, B] = this.coins(),
      a = doux(fo.t / (fo.passe ? 0.45 : 0.6)) /* le combat remplace la scène */,
      v = 1 - a,
      sur = (q, m, peins) => {
        const k = q.getContext("2d");
        k.setTransform(1, 0, 0, 1, 0, 0);
        k.globalAlpha = 1;
        k.globalCompositeOperation = "source-over";
        k.clearRect(0, 0, V.pw, V.ph);
        k.setTransform(V.k, 0, 0, V.k, -V.L * V.k, 0);
        k.save();
        if (m) cadre(k, m);
        peins(k);
        k.restore();
        k.setTransform(1, 0, 0, 1, 0, 0);
        return k;
      },
      voir1 = (f, o) => {
        if (!f || o <= 0) return;
        c.save();
        c.globalAlpha *= o;
        f(c, this.t);
        c.restore();
      };
    if (!fo.de) {
      /* où la scène l'a laissé */
      fo.de = new Map();
      RACC = { note: fo.de };
      sur(A, fo.cam, (k) => fo.peins(k, this.t));
      fo.vm = RACC.vm;
      RACC = null;
    }
    const M = new Map(),
      r = { de: fo.de, u: doux(fo.t / 0.95), M, vm: fo.vm };
    RACC = r.u < 1 ? r : null;
    if (a >= 1) g.dessin(c, this.t);
    else if (!fo.de.size) {
      /* pas de gardien (Filou) : l'image de la scène, gardée telle quelle, s'efface devant le jeu */
      sur(B, g.cam, (k) => g.dessin(k, this.t));
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = cl(fo.t / 0.2);
      c.drawImage(B, 0, 0);
      c.globalAlpha = v;
      c.drawImage(A, 0, 0);
      c.restore();
    } else {
      sur(B, g.cam, (k) => g.dessin(k, this.t));
      RACC = { ...r, force: M };
      const k = sur(A, fo.cam || g.cam, (k) => fo.peins(k, this.t)); /* la même caméra pour les deux */
      /* un vrai mélange des deux images : l'une par-dessus l'autre, leurs ombres s'ajoutaient et tout s'assombrissait un instant */
      k.globalCompositeOperation = "destination-in";
      k.fillStyle = `rgba(0,0,0,${v})`;
      k.fillRect(0, 0, V.pw, V.ph);
      k.globalCompositeOperation = "lighter";
      k.globalAlpha = a;
      k.drawImage(B, 0, 0);
      k.globalCompositeOperation = "source-over";
      k.globalAlpha = 1;
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(A, 0, 0);
      c.restore();
    }
    RACC = null;
    if (sans) return;
    const z = g.z,
      e = g.star,
      z1 = { x: z.x, y: z.y, s: z.s, r: z.r },
      e1 = { x: e.x, y: e.y, r: e.r, a: e.a },
      k = g.cam ? g.cam.z : 1,
      za = versJeu(g.cam, fo.z),
      ea = versJeu(g.cam, fo.e),
      u = doux(fo.t / 0.85),
      w = doux(fo.t / 1.25),
      /* si elle doit monter loin, elle contourne le gardien au lieu de lui passer sur le visage */
      loin = ea.y - e.y > V.H * 0.3 ? Math.sin(w * PI) * 112 : 0;
    Object.assign(z, { x: lerp(za.x, z.x, u), y: lerp(za.y, z.y, u), s: lerp(fo.z.s / k, z.s, u), r: lerp(fo.z.r, z.r || 0, u) });
    Object.assign(e, { x: lerp(ea.x, e.x, w) + loin, y: lerp(ea.y, e.y, w), r: lerp(fo.e.r / k, e.r, w), a: lerp(fo.e.a, e.a ?? 1, w) });
    fo.ici = { z: { ...z }, e: { ...e } }; /* où on les voit, si on s'en va maintenant (ecran.js, sort) */
    this.heros(g);
    Object.assign(z, z1);
    Object.assign(e, e1);
    if (fo.brume !== null) return voir1(g.avant, lerp(fo.brume, 1, doux(fo.t / 0.7)));
    voir1(g.avant, a);
    voir1(fo.avant, v);
  }
  joue(s, sans) {
    const c = this.c;
    if (s.g.fondu) return this.enchaine(s, sans);
    s.g.dessin(c, this.t);
    if (!sans) this.devant(s);
  }
  devant(s) {
    this.heros(s.g);
    if (s.g.avant) s.g.avant(this.c, this.t);
  }
  ronds(c) {
    this.rip = this.rip.filter((q) => this.t - q.t < 0.62);
    for (const q of this.rip) {
      const k = (this.t - q.t) / 0.62,
        r = 14 + doux(k) * 46,
        a = 1 - k;
      rond(c, q.x, q.y, r);
      c.lineWidth = 3.4 * a;
      c.strokeStyle = `rgba(255,246,216,${a})`;
      c.stroke();
      halo(c, q.x, q.y, 40, "#fff0c0", a * 0.7);
    }
  }
  debut() {
    ZL.length = 0;
    const V = this.V,
      c = this.c;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, V.pw, V.ph);
    c.setTransform(V.k, 0, 0, V.k, -V.L * V.k, 0);
    K = V.k;
    V.ox = V.oy = 0;
  }
  fin() {
    const c = this.c,
      I = TOT.shift();
    if (I) {
      c.save();
      c.globalAlpha = 0.004;
      c.drawImage(I, I.width >> 1, I.height >> 1, 1, 1, 0, 0, 1, 1);
      c.restore();
    }
    voile(c, this.V.pw, this.V.ph);
  }
  /* un doigt posé, même immobile, est un geste en cours : la main ne revient qu'après six secondes sans que rien n'avance */
  tient(g, dt) {
    const a = this.dgt && g.av ? g.av() : null;
    if (a === null || a !== this.avT) {
      this.avT = a;
      this.fige = 0;
    } else this.fige += dt;
    if (this.dgt && this.fige < 6) this.der = Math.min(this.der, 1.9);
  }
  /* la main qui montre le geste : elle arrive et repart en fondu, même quand le joueur l'interrompt */
  aide(g, dt) {
    this.der += dt;
    const m =
      this.guide && this.guide.g === g
        ? this.guide
        : (this.guide = {
            g,
            a: 0,
            L: [],
          });
    let L = null,
      a = 0;
    this.tient(g, dt);
    if (g.presse && !this.dgt && g.presse()) this.der = Math.max(this.der, 1.8); /* un geste qu'on n'a pas encore fait se montre sans attendre */
    if (g.demo && g.demo()) this.der = Math.min(this.der, 1.2);
    else if (g.tenue && !g.gagne && !this.dgt && this.der >= 2.4)
      g.tenue.montre(); /* un geste qui se tient se montre en entier, avec son anneau qui se remplit */
    else if ((g.indice || g.indices) && !g.gagne && this.der >= 2.4) {
      const le = g.lent || 1 /* un geste plus long se montre plus lentement */,
        c = (this.der - 2.4) % (0.8 + 2.6 * le),
        k = c / (2.6 * le);
      if (k <= 1) {
        a = Math.min(1, k * 6, (1 - k) * 6);
        const I = g.indices && g.indices(k) /* deux mains */,
          q = I ? null : g.indice && g.indice(k);
        /* une seule souris : un seul geste à montrer, l'autre côté suit */
        L = I ? (SEULE ? [{ ...I[I.length - 1], s: 1 }] : I) : q ? [q] : null;
      }
    }
    if (L && L.length) {
      m.a = a;
      m.L = L;
    } else m.a = Math.max(0, m.a - dt * 7);
    if (m.a > 0.01)
      for (const q0 of m.L) {
        const q = versEcran(g.cam, q0),
          c = this.c;
        if (q0.an != null) {
          c.save();
          c.globalAlpha *= m.a;
          anneauTenu(c, q.x, q.y, q0.an, q0.li);
          c.restore();
        }
        if (q0.q != null) rondPlein(c, q.x, q.y, 46, q0.q, m.a); /* rester là, et le rond se remplit */
        if (q0.s < 0) {
          /* la main gauche : la même, en miroir */
          c.save();
          c.translate(q.x, 0);
          c.scale(-1, 1);
          doigt(c, 0, q.y, q0.p, m.a);
          c.restore();
        } else doigt(c, q.x, q.y, q0.p, m.a);
      }
  }
  pt(e) {
    const r = this.rect;
    return {
      x: this.V.L + (e.clientX - r.left) / this.u,
      y: (e.clientY - r.top) / this.u,
    };
  }
  bas(p) {}
  bouge(p) {}
  haut() {}
}

/* ---------- 1. Le grand plongeon ---------- */
class Plongeon extends Vue {
  constructor(cv, o) {
    super(cv, o);
    this.niv = o.niveaux;
    this.depart(o.i || 0);
  }
  depart(i) {
    this.S = [];
    this.vieux = []; /* les décors qu'on a quittés, à jeter quand rien ne presse */
    this.op = 0;
    this.i = i;
    const V = this.V;
    let x = 0,
      y = 0;
    this.pos = this.niv.map((n, k) => {
      if (k) {
        /* assez de côté pour que la butte qu'on contourne sorte toute seule de l'écran */
        const d = this.tombe(k - 1);
        if (n.vers === "b") ((y += V.H + V.BL * 2 - (d ? 70 : 130)), (x += d * Math.max((V.R - V.L) * 1.12, V.R - V.L + 108)));
        else if (n.vers !== "ici") ((x += (n.vers === "d" ? 1 : -1) * (V.R - V.L) * 1.12), (y += V.H * 0.16));
      }
      return {
        x,
        y,
      };
    });
    this.gl = null;
    this.cam = { ...this.pos[i] };
    this.att = 0;
    this.annonce(i);
    this.der = 1.4;
    this.tr = [];
    this.trl = [];
    this.flash = [];
    this.dgt = this.pris = null;
    this.lr = null;
  }
  /* ---------- la laine de Filou (laine.js) ----------
     lr = le rond de laine à l'écran : r = 0, il n'y en a pas ; plein, il couvre tout. Chaque niveau dit jusqu'où elle va (cercle) ;
     ici, elle s'étend ou se retire toujours en douceur */
  coin(x, y) {
    const V = this.V;
    return Math.max(Math.hypot(x - V.L, y), Math.hypot(V.R - x, y), Math.hypot(x - V.L, V.H - y), Math.hypot(V.R - x, V.H - y)) + 40;
  }
  majLaine(dt) {
    const gl = this.gl,
      i = gl && gl.t < 0.22 && gl.de >= 0 ? gl.de : gl ? gl.a : this.i,
      s = this.S[i],
      T = !s || !s.n.laine ? 0 : s.g.cercle(),
      P0 = this.pos[i],
      q = this.lr;
    if (!q) {
      this.lr = { x: 200, y: 0, r: T ? 1e4 : 0, plein: T ? 1 : 0 };
      if (T && T !== 1) Object.assign(this.lr, { x: T.x, y: T.y, r: T.r, plein: 0 });
      return;
    }
    if ((T === 0 && !q.r) || (T === 1 && q.plein)) return;
    let but;
    if (T.r !== undefined) {
      q.x = T.x + P0.x - this.cam.x;
      q.y = T.y + P0.y - this.cam.y;
      but = T.r;
    } else {
      /* sans lieu à elle, elle part de l'étoile, ou s'y retire */
      if (!q.r || q.plein) {
        q.x = P0.x - this.cam.x + s.g.star.x;
        q.y = P0.y - this.cam.y + s.g.star.y;
      }
      but = T ? 1e4 : 0;
    }
    const co = this.coin(q.x, q.y),
      pas = (dt * co) / 0.42;
    if (q.plein) q.r = co;
    q.r += cl(Math.min(but, co) - q.r, -pas, pas);
    q.plein = q.r >= co - 0.5 && T === 1 ? 1 : 0;
    if (q.r < 2 && !T) q.r = 0;
  }
  /* ce lieu a un fond qui prend toute la largeur (sable, dune, prairie, marée) : pour descendre, on va jusqu'au bout du banc de sable et on
     plonge le long de son bord. 1 = à droite, -1 = à gauche (n.bord), 0 = rien de tout ça. On ne traverse jamais le sol */
  tombe(i) {
    const n = this.niv[i],
      a = this.niv[i + 1];
    return n && a && a.vers === "b" && (/^(sable|large|plaine)$/.test(n.lieu) || n.defile) ? n.bord || 1 : 0;
  }
  /* pas de paroi du côté où passe la caméra */
  ouvert(n) {
    const i = this.niv.indexOf(n),
      a = this.niv[i + 1],
      d = i ? n.vers : "";
    return {
      g: d === "d" || (a && a.vers === "g") || this.tombe(i) < 0,
      d: d === "g" || (a && a.vers === "d") || this.tombe(i) > 0,
    };
  }
  annonce(i, ph) {
    if (this.o.onNiveau) this.o.onNiveau(i, this.niv[i], ph);
  }
  s(i) {
    return i >= 0 && i < this.niv.length ? (this.S[i] = this.S[i] || this.cree(this.niv[i])) : null;
  }
  maj(dt) {
    this.t += dt;
    const s = this.s(this.i),
      gl = this.gl,
      fo = s.g.fondu;
    if (fo) {
      fo.t += dt;
      if (fo.t > 1.3) {
        s.g.fondu = null;
        for (const q of this.co || []) q.width = q.height = 1;
      }
    }
    if (gl) {
      if (gl.h) nageE(gl.h, dt);
      gl.t += (dt / gl.d) * (gl.vite ? 2.1 : 1);
      const b = this.s(gl.a),
        a = this.s(gl.de);
      if (a) a.g.maj(dt, this.t);
      b.g.maj(dt, this.t);
      const q = doux((gl.t - 0.08) / 0.86),
        P1 = this.pos[gl.a];
      if (gl.suit) this.cam = gl.suit(gl.t);
      else {
        this.cam.x = lerp(gl.c0.x, P1.x, q);
        this.cam.y = lerp(gl.c0.y, P1.y, q);
      }
      /* le long du chemin libre. Aux deux bouts, il rejoint l'endroit exact où ils sont */
      const suit = (r, p, q2, t, v = t ** 3) => {
          const o = r.en(t),
            A = r.L[0],
            B = r.L[r.L.length - 1],
            u = (1 - t) ** 3;
          return { x: o.x + (p.x - A.x) * u + (q2.x - B.x) * v, y: o.y + (p.y - A.y) * u + (q2.y - B.y) * v };
        },
        S1 = {
          x: P1.x + b.g.star.x,
          y: P1.y + b.g.star.y,
        },
        Z1 = {
          x: P1.x + b.g.z.x,
          y: P1.y + b.g.z.y,
        };
      const o = this.sp;
      /* la caméra ne l'attend pas : sur un long détour, il avance assez pour rester à l'écran */
      const V = this.V,
        vu = (q) => (gl.cote ? q.x - this.cam.x > V.L + 74 && q.x - this.cam.x < V.R - 74 : q.y - this.cam.y > 56 && q.y - this.cam.y < V.H - 30);
      this.sp = gl.suit ? suit(gl.ch.e, gl.s0, S1, doux(gl.t / 0.93), doux((gl.t - 0.78) / 0.22)) : suit(gl.ch.e, gl.s0, S1, doux(gl.t * 1.16));
      /* ils restent entiers à l'écran du début à la fin, sauf l'étoile quand elle part devant, tout à la fin. m, n = où ça commence à les retenir */
      const dans = (v, a, b, m, n) =>
          v < a + m ? a + m - n * (1 - Math.exp((v - a - m) / n)) : v > b - m ? b - m + n * (1 - Math.exp((b - m - v) / n)) : v,
        reste = (q, m, n, f) => {
          const w = doux(gl.t / 0.12) * (1 - doux((gl.t - f) / 0.1));
          q.x = lerp(q.x, this.cam.x + dans(q.x - this.cam.x, V.L, V.R, m, n), w);
          q.y = lerp(q.y, this.cam.y + dans(q.y - this.cam.y, 0, V.H, m, n), w);
        };
      reste(this.sp, gl.suit ? 62 : 44, gl.suit ? 40 : 24, gl.suit ? 0.78 : 0.86);
      const z = this.zp || gl.z0;
      let u = doux(gl.suit ? (gl.t - 0.07) / 0.93 : (gl.t - 0.1) / 0.9);
      if (gl.uz) u = Math.max(u, gl.uz);
      this.zp = suit(gl.ch.z, gl.z0, Z1, u);
      /* il presse le pas, puis se calme : jamais d'à-coup */
      gl.vz = Math.max(0, (gl.vz || 0) + (gl.suit || vu(this.zp) ? -0.05 : 0.07) * dt);
      if (gl.vz) this.zp = suit(gl.ch.z, gl.z0, Z1, (gl.uz = Math.min(1, u + gl.vz * dt * 6)));
      reste(this.zp, gl.suit ? 70 : 54, gl.suit ? 32 : 18, 0.88);
      const v = {
        x: (this.zp.x - z.x) / dt,
        y: (this.zp.y - z.y) / dt,
      };
      this.zr = vers(this.zr || 0, cl(v.x * 0.0011, -0.5, 0.5), 5, dt);
      if (o && !CALME) {
        this.tr.push({
          x: this.sp.x + (Math.random() - 0.5) * 12,
          y: this.sp.y + (Math.random() - 0.5) * 12,
          t: 0,
          r: 2 + Math.random() * 5,
        });
      }
      if (gl.t >= 1) {
        const zr1 = this.zr || 0,
          h1 = gl.h;
        this.gl = null;
        this.i = gl.a;
        this.sp = this.zp = null;
        this.zr = 0;
        this.der = 1.4;
        if (gl.de >= 0) {
          const v = this.S[gl.de];
          if (gl.ici && v) ((b.tv = v.tv), (b.t0 = v.t0)); /* ses plantes continuent leur geste */
          for (const e of v ? [v.im, v.iml] : []) if (e) (range(e), this.vieux.push(e));
          this.S[gl.de] = null;
        }
        this.annonce(this.i, "arrive");
        const q = this.accueille(zr1);
        if (h1) q.star.h = viveE(h1.w);
        this.mot = "";
        if (this.dgt && !q.silence && q.bas) {
          q.bas({
            ...this.dgt,
            x: this.dgt.x,
            y: this.dgt.y,
          });
          this.pris = q;
        }
      }
    } else {
      /* une seule fête par niveau (s.fete), et plus rien ne tourne ni ne sonne derrière l'écran de fin (this.fini) */
      if (!this.fini) {
        if (s.g.multi) s.g.doigts((this.L || []).map((p) => versJeu(s.g.cam, p)));
        if (!this.entree) s.g.ici = 1; /* tant qu'on arrive de la carte, rien ne commence : on ne verrait pas le début */
        if (s.g.emT > 0) s.g.emT -= dt;
        s.g.maj(dt, this.t);
        if (s.g.mot && s.g.mot !== this.mot) {
          this.mot = s.g.mot;
          this.o.onMot && this.o.onMot(this.mot, s.g);
        }
        if (s.g.gagne) {
          if (!s.fete) {
            s.fete = 1;
            this.att = 0;
            if (!s.n.muet) Son.gagne(s.n);
            this.annonce(this.i, "gagne");
            if (!s.n.muet) this.eclaire(s);
          }
          this.att += dt;
          this.pense(1);
          /* la leçon d'un gardien reste le temps de la lire. Un toucher continue, une fois passés les derniers gestes du combat */
          if (!(s.g.pa < 1) && (this.lu || (this.att > (s.g.long || 1.15) && !(s.g.lu && this.o.reste && this.o.reste() > 0.15)))) this.suivant();
        }
      }
    }
    this.majLaine(dt);
    if (this.gain && this.gain.maj(dt)) this.gain = null;
    if (s.g.fondu && !s.g.fondu.t) this.der = Math.min(this.der, 0.9); /* la main d'aide attend le combat */
    if (this.dgt) this.sillage(this.dgt);
    for (const p of this.trl) p.t += dt;
    this.trl = this.trl.filter((p) => p.t < 2.4);
    for (const q of this.flash) q.r += dt * (260 + q.r * 1.7);
    if (this.flash.length > 2) this.flash.shift();
    for (const p of this.tr) p.t += dt;
    this.tr = this.tr.filter((p) => p.t < 1.3);
  }
  /* du monde à l'écran, avec la caméra du jeu s'il en a une */
  vers() {
    const m = this.gl ? null : this.s(this.i).g.cam,
      P = m ? this.pos[this.i] : this.cam;
    return (p) => versEcran(m, { x: p.x - P.x, y: p.y - P.y });
  }
  /* les bulles du niveau réussi : elles sortent du sol, là où il est à cet endroit */
  offre(q) {
    const s = this.s(this.i),
      V = this.V,
      P0 = this.pos[this.i],
      f = s.g.sol || solDe(s.n.lieu, V).y,
      l = V.R - V.L - 44;
    this.gain = new Gain(q, (i, N) => {
      const x = V.L + 22 + l * ((i * 0.618 + 0.2 * rnd(i + N)) % 1);
      return { x: P0.x + x, y: P0.y + Math.min(f(x), V.H + 8) };
    });
    this.gain.p = placeTotal(V, this.u);
  }
  eclaire(s) {
    const P0 = this.pos[this.i];
    this.flash.push({
      x: P0.x + s.g.star.x,
      y: P0.y + s.g.star.y,
      r: 20,
    });
  }
  /* pendant la fête, on cherche par où descendre sans rien traverser : une petite étape par image. Sans argument, tout de suite */
  pense(n) {
    if (this.idee || this.i + 1 >= this.niv.length) return;
    const q = (this.cherche = this.cherche && this.cherche.i === this.i ? this.cherche : { i: this.i, suite: this.chemins(this.i) });
    do {
      const r = q.suite.next();
      if (r.done) {
        this.idee = r.value;
        this.cherche = null;
        return;
      }
    } while (!n);
  }
  *chemins(i) {
    const V = this.V,
      a = this.s(i),
      b = this.s(i + 1),
      A = this.pos[i],
      B = this.pos[i + 1],
      cote = Math.abs(B.x - A.x) > 1,
      o = [V.ox, V.oy],
      E = new Eau(
        Math.min(A.x, B.x) + Math.max(V.L, cote ? -1e4 : -120),
        Math.max(A.x, B.x) + Math.min(V.R, cote ? 1e4 : 520),
        Math.min(A.y, B.y),
        Math.max(A.y, B.y) + V.H,
      );
    for (const [q, P0] of [
      [a, A],
      [b, B],
    ]) {
      E.peins(pleinDe.roche(V, q.g), P0.x, P0.y);
      yield;
      V.ox = V.oy = 0;
      E.peins(pleinDe.jeu(q.g, this.t), P0.x, P0.y);
      [V.ox, V.oy] = o;
      yield;
    }
    const bord = this.tombe(i);
    if (bord) {
      /* le banc de sable, avec son bord qui descend, et les parois du lieu d'en bas */
      const s1 = a.n.lieu.length * 1.3 + 1,
        F = a.n.defile
          ? [a.g.sol]
          : [a.g.sol, ...[0, 1, 2].map((k) => (a.n.lieu === "plaine" ? rang(V, RANGS[k][0], s1) : dunes(V, k, s1)))].filter(Boolean),
        haut = (x) => Math.min(...F.map((f) => f(cl(x, V.L, V.R)))) + penteB(V, x, 92) - 24,
        m = 22; /* le bord aussi se contourne d'un peu plus loin */
      E.peins(
        (c) => {
          c.fillStyle = "#456";
          c.beginPath();
          const bas = B.y - A.y + V.H;
          c.moveTo(V.L - 100 - m, bas);
          for (let x = V.L - 100; x <= V.R + 100; x += 5) c.lineTo(x < V.L ? x - m : x > V.R ? x + m : x, haut(x));
          c.lineTo(V.R + 100 + m, bas);
          c.fill();
        },
        A.x,
        A.y,
      );
      if (b.n.lieu !== "large" && !b.n.defile)
        /* au large, pas de parois */
        E.peins(
          (c) => {
            c.fillStyle = "#456";
            c.fillRect(V.L - 130, 90 - V.BL, 130 + 34, V.H + V.BL);
            c.fillRect(V.R - 34, 90 - V.BL, 130 + 34, V.H + V.BL);
          },
          B.x,
          B.y,
        );
    }
    E.lis();
    yield;
    const en = (P0, p) => ({ x: P0.x + p.x, y: P0.y + p.y }),
      /* les parois : une seule à éviter de chaque côté, jamais celle qu'on franchit */
      bo = [Math.min(A.x, B.x) + Math.max(V.L + 44, -80), Math.max(A.x, B.x) + Math.min(V.R - 44, 480)],
      /* une étoile qui attend plus loin que l'écran nage avec lui, et ne part devant qu'à la fin */
      e1 = bord ? (b.g.porte ? b.g.porte() : { x: cl(b.g.star.x, V.L + 60, V.R - 60), y: cl(b.g.star.y, 90, V.H - 60) }) : b.g.star,
      e = yield* E.route(en(A, a.g.star), en(B, e1), 24, bo);
    yield;
    return { e, z: yield* E.route(en(A, a.g.z), en(B, b.g.z), 40, bo) };
  }
  /* la place de la phrase du conte dans le niveau i : la bande la plus vide, sans Zeni, ni l'étoile, ni le nom du niveau, le plus haut
     possible. En points de l'écran, depuis le haut */
  libre(i) {
    const s = this.s(i),
      V = this.V,
      H = V.H,
      u = this.u,
      L = (V.R - V.L) * u;
    if (s.haut !== undefined) return s.haut;
    const petit = H * u <= 620,
      lg = (petit ? 0.475 : 0.47) * (petit ? 21 : 26) /* une lettre */,
      lar = Math.min(L - 52, 620),
      n = Math.max(1, Math.ceil(((s.n.phrase || "").length * lg * 1.12) / lar)),
      h = (n * (petit ? 25.6 : 31.7) + 8) / u,
      w = Math.min(lar, ((s.n.phrase || "").length * lg * 1.16) / n) / u / 2 + 6,
      E = new Eau(V.L, V.R, 0, H),
      o = [V.ox, V.oy],
      g = s.g;
    V.ox = V.oy = 0;
    if (!s.n.defile) E.peins(g.fixe ? (c) => g.fixe(c) : () => {});
    E.peins(pleinDe.jeu(g, this.t));
    [V.ox, V.oy] = o;
    const { n: nx, m, p } = E,
      D = E.c.getImageData(0, 0, nx * 2, m * 2).data,
      plein = (x0, x1, y0, y1) => {
        let a = 0,
          b = 0;
        for (let y = Math.max(0, Math.floor((y0 / p) * 2)); y < Math.min(m * 2, (y1 / p) * 2); y++)
          for (let x = Math.max(0, Math.floor(((x0 - V.L) / p) * 2)); x < Math.min(nx * 2, ((x1 - V.L) / p) * 2); x++) {
            const i = (y * nx * 2 + x) * 4;
            b++;
            /* une chose claire cache des lettres blanches bien plus qu'une algue sombre */
            if (D[i + 3] > 120) a += 0.5 + 1.1 * cl((0.3 * D[i] + 0.59 * D[i + 1] + 0.11 * D[i + 2] - 60) / 130);
          }
        return b ? a / b : 0;
      },
      touche = (x, y, a, b, y0) => {
        const dx = Math.max(0, w + a - Math.abs(x - 200)),
          dy = Math.max(0, Math.min(y0 + h, y + b) - Math.max(y0, y - b));
        return dx > 0 && dy > 0 ? Math.min(1, dx / 24) * Math.min(1, dy / 22) : 0;
      },
      z = g.z,
      e = g.star,
      /* un nom long prend deux lignes en haut */
      long = (s.n.nom.length * (petit ? 8.6 : 10.6)) / (L - (petit ? 136 : 160)) > 1,
      bas = ((petit ? 58 : 68) + (long ? (petit ? 20 : 25) : 0)) / u;
    /* Filou et sa grosse boule, en haut à gauche (deuxième farce) : la phrase passe sous sa corniche */
    const garde = [...(g.garde || []), ...(s.n.farce === 2 ? [[V.L, 0, 240, filouOu(V).Y + 60]] : [])];
    let mieux = 1e9;
    for (let y = bas; y < H - h - 18 / u; y += 7) {
      const c =
        130 * plein(200 - w, 200 + w, y - 3, y + h) +
        90 * touche(z.x, z.y - 12 * z.s, 24 * z.s, 40 * z.s, y) +
        (e.voile || e.a === 0 ? 0 : 60 * touche(e.x, e.y, e.r + 8, e.r + 10, y)) +
        9 * (y / H) +
        garde.reduce((s, r) => s + 220 * cl((Math.min(y + h, r[3]) - Math.max(y, r[1])) / 20), 0);
      if (c < mieux - 0.4) ((mieux = c), (s.haut = y * u));
    }
    return s.haut;
  }
  /* la caméra les accompagne : elle suit leurs deux chemins, arrondis, sans jamais les perdre de vue */
  escorte(ch) {
    const A = { ...this.cam },
      B = this.pos[this.i + 1],
      N = 80,
      ligne = (r) => {
        const a = r.L[0],
          b = r.L[r.L.length - 1];
        let q = Array.from({ length: N + 1 }, (_, i) => {
          const u = i / N,
            p = r.en(u);
          return { x: p.x - lerp(a.x - A.x, b.x - B.x, u), y: p.y - lerp(a.y - A.y, b.y - B.y, u) };
        });
        for (let t = 0; t < 160; t++)
          q = q.map((o, i) => (i && i < N ? { x: (q[i - 1].x + q[i + 1].x + 2 * o.x) / 4, y: (q[i - 1].y + q[i + 1].y + 2 * o.y) / 4 } : o));
        return (u) => {
          const k = cl(u) * N,
            i = Math.min(N - 1, k | 0);
          return { x: lerp(q[i].x, q[i + 1].x, k - i), y: lerp(q[i].y, q[i + 1].y, k - i) };
        };
      },
      e = ligne(ch.e),
      z = ligne(ch.z);
    return (t) => {
      const p = e(doux(t / 0.93)),
        q = z(doux((t - 0.07) / 0.93));
      return { x: q.x, y: (p.y + q.y) / 2 };
    };
  }
  suivant() {
    this.lu = 0;
    if (this.gl || this.fini) return;
    this.att = 0;
    const s = this.s(this.i),
      P0 = this.pos[this.i],
      h = s.g.star.h || viveE();
    Son.silence();
    this.pense();
    const ch = this.idee;
    this.idee = null;
    if (this.i + 1 >= this.niv.length) {
      this.fini = true;
      this.haut();
      this.o.onFin && this.o.onFin();
      return;
    }
    this.gl = {
      t: 0,
      d: this.niv[this.i + 1].vers === "ici" ? 1.9 : this.tombe(this.i) ? 2.9 * cl(ch.z.long / 1250, 1, 1.25) : 2.9,
      ici: this.niv[this.i + 1].vers === "ici",
      de: this.i,
      a: this.i + 1,
      c0: {
        ...this.cam,
      },
      z0: {
        x: P0.x + s.g.z.x,
        y: P0.y + s.g.z.y,
      },
      s0: {
        x: P0.x + s.g.star.x + h.dx,
        y: P0.y + s.g.star.y + h.dy,
      },
      r0: s.g.star.r * h.sc,
      h /* l'étoile finit son geste en nageant */,
      t0: s.g.z.s,
      v0: s.g.star.va ?? 1,
      ch /* leurs chemins (chemin.js) */,
      cote: Math.abs(this.pos[this.i + 1].x - P0.x) > 1,
      suit: this.tombe(this.i) && this.escorte(ch) /* le long du bord du banc de sable, la caméra les suit */,
      bul: s.g.bul || 0,
    };
    /* dès cette image, c'est la glissade qui les porte : sinon ils disparaissent un instant */
    this.zp = { ...this.gl.z0 };
    this.sp = { ...this.gl.s0 };
    this.zr = s.g.z.r || 0;
    this.annonce(this.i + 1);
  }
  palette(n) {
    let h = palDe(this.niv[n]);
    const g = this.S[n] && this.S[n].g;
    /* l'eau prend la couleur de l'émotion quand un gardien s'emballe (g.ton), et la rend quand il se calme */
    if (g && g.ton && g.monte > 0.02) {
      const v = Math.round(g.monte * 30) / 30,
        [a, b] = g.ton;
      h = {
        ...h,
        t: mix(h.t, a, 0.7 * v),
        b: mix(h.b, b, 0.7 * v),
        o: [mix(h.o[0], clair(a, 0.45), 0.72 * v), mix(h.o[1], a, 0.85 * v), mix(h.o[2], b, 0.8 * v)],
      };
    }
    if (this.niv[n].lieu !== "hate") return h;
    const x = g && g.calme ? cl((g.calme - 0.15 - 0.32 * (g.monte || 0)) / 0.8) : 0,
      m = PAL.calme;
    const via = (a, v, b) => (x < 0.5 ? mix(a, v, x * 2) : mix(v, b, x * 2 - 1)); /* du rouge au bleu en passant par le violet, jamais par le gris */
    return {
      t: via(h.t, "#9066cc", m.t),
      b: via(h.b, "#37348e", m.b),
      r: h.r,
      a: via(h.a, "#d68ae0", m.a),
      a2: h.a2,
      v: h.v,
      o: h.o.map((q, i) => via(q, ["#f3d3f2", "#a47ae0", "#2a2072"][i], m.o[i])),
    };
  }
  /* les lieux à l'écran ; les autres se cachent */
  passe(X) {
    const V = this.V,
      w = this.lr,
      vu = (X.vu = []);
    for (const q of X.L) {
      /* au même endroit : le lieu d'avant reste là jusqu'au bout, puis celui-ci, pareil, prend sa place */
      if (this.gl && this.gl.ici && q === X.b) continue;
      const P0 = this.pos[q === X.b ? X.ib : X.ia];
      V.ox = P0.x - this.cam.x;
      V.oy = P0.y - this.cam.y;
      if (Math.abs(V.oy) > V.H + V.BL || Math.abs(V.ox) > (V.R - V.L) * 1.12 + V.BX) continue;
      vu.push([q, V.ox, V.oy]);
      if (!w.plein) this.decor(q);
      if (w.r) this.decor(q, 1);
    }
    for (const q of this.S) {
      const la = q && vu.some((v) => v[0] === q);
      if (q && (!la || w.plein)) range(q.im);
      if (q && (!la || !w.r)) range(q.iml);
    }
    if (w.r) {
      const M = MerLaine.de(this.o.lieu);
      M.avance(this, this.merLaine(X.L[X.L.length - 1]), 1e9);
      M.pose(this, w, this.op);
    } else if (this.o.lieu._laine) this.o.lieu._laine.pose(this, w, 0);
  }
  /* la butte qu'on longe en descendant continue sous son décor, pleine, jusqu'à sortir de l'écran : elle ne s'efface jamais */
  butte(X) {
    const gl = this.gl,
      d = gl && gl.de >= 0 ? this.tombe(gl.de) : 0;
    if (!d) return;
    const V = this.V,
      c = this.c,
      a = X.a,
      P0 = this.pos[gl.de],
      B = a.g.butte || BUTTES[a.n.lieu](V, palS(a.p), a.n.lieu.length * 1.3 + 1),
      haut = V.H + V.BL - 3,
      bas = this.cam.y - P0.y + V.H + 4,
      en = (u) => (d > 0 ? V.R + u : V.L - u),
      y1 = B.f(en(B.l));
    if (bas < haut) return;
    c.save();
    c.translate(P0.x - this.cam.x, P0.y - this.cam.y);
    c.beginPath();
    c.moveTo(en(-(V.R - V.L) - 100), haut);
    for (let u = 0, v = 0; u <= B.l; u += 1) {
      const y = B.f(en(u));
      if (y >= haut && !v++) c.lineTo(en(u), haut);
      if (y >= haut) c.lineTo(en(u), Math.min(bas, y));
    }
    /* une paroi à peine ondulée */
    for (let y = y1; y < bas; y += 14) c.lineTo(en(B.l - 3 + (4 * Math.sin(y * 0.019 + 2) + 3 * Math.sin(y * 0.043) + 3) * doux((y - y1) / 150)), y);
    c.lineTo(en(B.l), bas);
    c.lineTo(en(-(V.R - V.L) - 100), bas);
    c.closePath();
    if (B.plein) ((c.fillStyle = B.plein), c.fill());
    else {
      const q = [K, EV, DEC];
      EV = DEC = 1;
      P(c, B.col, B.y, V.H + V.BL * 0.6, { nr: 1, plat: 1 });
      [K, EV, DEC] = q;
    }
    c.restore();
  }
  /* ce qui bouge dans les lieux, puis les jeux, dans la matière du moment. sans = sans Zeni ni l'étoile */
  monde(X, sans) {
    const V = this.V,
      c = this.c,
      gl = this.gl;
    EV = 1;
    DEC = ST === "laine" ? 0 : 1;
    this.butte(X);
    for (const [q, x, y] of X.vu) {
      V.ox = x;
      V.oy = y;
      c.save();
      c.translate(x, y);
      this.vit(q);
      c.restore();
    }
    DEC = 0;
    for (const q of this.flash) {
      const a = cl(1 - q.r / (V.H * 1.25));
      if (a <= 0) continue;
      const x = q.x - this.cam.x,
        y = q.y - this.cam.y;
      for (let i = 0; i < 3; i++) {
        rond(c, x, y, Math.max(0, q.r * (1 - i * 0.07)));
        c.lineWidth = (5 - i * 1.6) * a + 0.5;
        c.strokeStyle = al("#fff0c0", a * (0.8 - i * 0.22));
        c.stroke();
      }
    }
    for (const q of X.L) {
      if (q.g.hors || !this.place(X, q) || (gl && gl.ici && q === X.b)) continue;
      K = V.k;
      c.save();
      c.translate(V.ox, V.oy);
      if ("part" in q.g) q.g.part = gl && q === X.a ? gl.t : 0; /* où en est la glissade qui le quitte */
      if ("presence" in q.g) q.g.presence = gl ? (q === X.b ? doux((gl.t - 0.35) / 0.6) : 1 - doux(gl.t / 0.5)) : 1;
      if (gl) {
        q.g.dessin(c, this.t);
        if (q.g.glisse) q.g.glisse(c, this.t);
      } else {
        if (q.g.cam) cadre(c, q.g.cam);
        this.joue(q, sans);
      }
      c.restore();
    }
    V.ox = V.oy = 0;
  }
  /* où est ce niveau à l'écran ; faux s'il n'y est pas */
  place(X, q) {
    const V = this.V,
      P0 = this.pos[q === X.b ? X.ib : X.ia];
    V.ox = P0.x - this.cam.x;
    V.oy = P0.y - this.cam.y;
    return Math.abs(V.oy) <= V.H + V.BL && Math.abs(V.ox) <= (V.R - V.L) * 1.1;
  }
  /* l'eau de ce niveau, pour mer.js */
  eau(X) {
    const A = palS(this.palette(X.ia)),
      B = X.ia === X.ib ? A : palS(this.palette(X.ib)),
      k = X.k,
      pal = {};
    for (const q of ["t", "b", "m", "n"]) pal[q] = A[q] === B[q] ? A[q] : mix(A[q], B[q], k);
    return { V: this.V, pal, S: X.S, camX: this.cam.x, camY: this.cam.y, fond: this.cam.y / (this.V.H * 9), t: this.t, L: this.eveils };
  }
  /* les couches de ce niveau, de 0 (invisibles) à 1 */
  voir(a) {
    this.op = a;
    this.cv.style.visibility = a > 0 ? "visible" : "hidden";
    this.cv.style.opacity = a;
    for (const q of this.S) if (q && q.im && q.im._la) q.im.style.opacity = q.im._o = a;
  }
  /* pendant qu'on joue, le lieu d'après se prépare, une petite chose par image ; vrai quand il ne reste rien */
  prepare(n) {
    const v = this.vieux.pop();
    if (v) return (rends(v), false);
    const k = this.op < 1 ? this.i : this.i + 1,
      M = this.o.lieu._laine;
    /* la farce est finie : sa mer rend sa mémoire */
    if (M && M.cle && !this.lr?.r && !this.S[this.i]?.g.laineVient && !this.niv.slice(this.i).some((n) => n.laine)) return (M.vide(), false);
    if (this.op >= 1 && this.S[this.i] && this.S[this.i].g.laineVient && !this.laineLa(this.S[this.i])) return false;
    if (k >= this.niv.length) return true;
    if (!this.S[k]) return (this.s(k), false);
    const q = this.S[k];
    if (!this.avance(q, n)) return false;
    if ((q.chaud || 0) > (q.n.laine ? 4 + CHAUFFE_LAINE.length : 2)) return true;
    this.chauffe(q);
    return false;
  }
  /* la laine arrive en plein combat : le lieu en laine, la mer, les boules et Filou se peignent d'avance, une petite surface par image */
  laineLa(s) {
    if (s.pl2) return s.g.devance ? s.g.devance(this.V.pw * this.V.ph * 0.06) : true;
    const px = this.V.pw * this.V.ph * 0.06;
    if (!s.pl0) return ((s.pl0 = 1), s.g.devance && s.g.devance(0), false);
    if (!s.iml) return (this.fixe(s, 0, 1), false);
    if (s.lentl) {
      if (s.lentl.donne(px)) s.lentl = null;
      return false;
    }
    if (!MerLaine.de(this.o.lieu).avance(this, this.merLaine(s), 6, px) || !boulesPretes()) return false;
    const i = (s.ch2 = (s.ch2 ?? -1) + 1),
      V = this.V,
      c = (Vue.coin = Vue.coin || toile(300, 300)).getContext("2d");
    if (i >= CHAUFFE_LAINE.length) return !s.g.devance || s.g.devance(px) ? (s.pl2 = true) : false;
    c.setTransform(V.k, 0, 0, V.k, -V.L * V.k, 0);
    K = V.k;
    c.save();
    matiere("laine");
    CHAUFFE_LAINE[i](c);
    matiere("lueurs");
    c.restore();
    return false;
  }
  /* dessiner une fois à l'écart ce qu'on verra bientôt : ses images et ses couleurs seront déjà prêtes */
  chauffe(q) {
    q.chaud = (q.chaud || 0) + 1;
    if (this.op < 1 && q.chaud < 4) {
      if (q.chaud > 1) this.dessine(1);
      return;
    }
    const V = this.V,
      c = (Vue.coin = Vue.coin || toile(300, 300)).getContext("2d"),
      f = VIVANT[q.n.lieu];
    c.setTransform(V.k, 0, 0, V.k, -V.L * V.k, 0);
    K = V.k;
    if (q.chaud > 2) {
      if (!q.n.laine) return;
      /* la même chose en laine, puis Filou, son fil et ses boules */
      const k = q.chaud - 5;
      matiere("laine");
      if (k < 0) {
        if (f) f.call(VIVANT, c, V, q.p, 0);
        q.g.dessin(c, 0);
      } else if (CHAUFFE_LAINE[k]) CHAUFFE_LAINE[k](c);
      return matiere("lueurs");
    }
    if (q.chaud === 1 && f) f.call(VIVANT, c, V, q.p, 0);
    if (q.chaud === 2) {
      q.g.dessin(c, 0);
      /* derrière une scène, il y a un combat */
      if (q.g.scene1) q.g.scene1.dessin(this.coins()[1].getContext("2d"), 0);
    }
  }
  /* sauf = un niveau dont on garde les décors, pour le recommencer */
  ferme(sauf) {
    for (const q of this.S) if (q && q !== sauf) for (const e of [q.im, q.iml]) if (e) rends(e);
    for (const v of this.vieux.splice(0)) rends(v);
    const M = this.o.lieu._laine;
    if (M && !(sauf && sauf.n.laine)) M.vide();
    if (this.S.some((q) => q && q !== sauf && q.g && q.g.devance)) corpsRends();
    this.S = [];
  }
  /* Zeni et l'étoile arrivent d'ailleurs (le niveau d'avant ou la carte) : ils prennent leur place sans sursaut */
  accueille(zr, visage) {
    const q = this.s(this.i).g;
    q.star.va = 1;
    q.star._t = this.t;
    q.star._dr = (q.star.voile ? 17 : q.star.r) - q.star.r;
    q.emT = 0;
    q.z._dr = zr - (q.z.r || 0);
    if (visage) {
      q.z._f = visage;
      q.z._t = this.t;
    }
    return q;
  }
  /* sans = sans Zeni ni l'étoile : c'est la carte qui les porte pendant le passage */
  dessine(sans) {
    this.debut();
    const V = this.V,
      c = this.c,
      gl = this.gl,
      s = this.s(this.i),
      X = {
        k: 1,
      };
    if (gl) {
      X.a = gl.de >= 0 ? this.s(gl.de) : this.s(0);
      X.b = this.s(gl.a);
      X.k = doux((gl.t - 0.08) / 0.86);
      X.ia = Math.max(0, gl.de);
      X.ib = gl.a;
    } else {
      X.a = X.b = s;
      X.ia = X.ib = this.i;
    }
    X.L = X.a === X.b ? [X.a] : [X.a, X.b];
    const PC = this.pos[this.i],
      st =
        gl && this.sp
          ? {
              x: this.sp.x - this.cam.x,
              y: this.sp.y - this.cam.y,
            }
          : {
              x: PC.x - this.cam.x + s.g.star.x,
              y: PC.y - this.cam.y + s.g.star.y,
            };
    X.S = {
      ...st,
    };
    X.S.nu = lerp(X.a.g.nu || 0, X.b.g.nu || 0, X.k); /* nu = 1 : le jeu a déjà son soleil, le décor retire le sien */
    {
      const z =
        gl && this.zp
          ? {
              x: this.zp.x - this.cam.x,
              y: this.zp.y - this.cam.y,
            }
          : {
              x: PC.x - this.cam.x + s.g.z.x,
              y: PC.y - this.cam.y + s.g.z.y,
            };
      this.eveils = [
        {
          x: st.x,
          y: st.y,
          r: 105,
          a: 0.4 + 0.6 * (gl ? 1 : (s.g.star.va ?? s.g.star.vie)),
        },
        {
          x: z.x,
          y: z.y,
          r: 88,
          a: 1,
        },
        ...this.trl.map((q) => ({
          x: q.x - this.cam.x,
          y: q.y - this.cam.y,
          r: 62,
          a: 1 - q.t / 2.4,
        })),
        ...this.flash.map((q) => ({
          x: q.x - this.cam.x,
          y: q.y - this.cam.y,
          r: q.r,
          a: cl(1.2 - q.r / V.H),
        })),
      ];
    }
    if (!this.lr) this.majLaine(0);
    this.passe(X);
    this.mer = this.eau(X);
    const w = this.lr;
    this.tout = w.plein; /* la mer d'eau est entièrement cachée (ecran.js) */
    if (!w.r) this.monde(X, sans);
    else if (w.plein) {
      matiere("laine");
      this.monde(X, sans);
      matiere("lueurs");
    } else {
      /* à cheval : le niveau normal partout, puis le même en laine dans le rond. Zeni et l'étoile, une seule fois, par-dessus */
      this.monde(X, 1);
      c.save();
      dansRond(c, w.x, w.y, w.r);
      c.clearRect(V.L - 2, -2, V.R - V.L + 4, V.H + 4);
      matiere("laine");
      this.monde(X, 1);
      c.restore();
      bordLaine(c, w, this.t);
      matiere("lueurs");
      if (!gl && !sans && this.place(X, s)) {
        c.save();
        c.translate(V.ox, V.oy);
        if (s.g.cam) cadre(c, s.g.cam);
        this.devant(s);
        c.restore();
      }
      V.ox = V.oy = 0;
    }
    /* la traînée de l'étoile finit de s'éteindre même quand la glissade est finie */
    for (const q of this.tr) {
      halo(c, q.x - this.cam.x, q.y - this.cam.y, q.r * 2.4 * (1 - q.t / 1.3), "#ffe49a", 0.9);
    }
    if (gl && this.sp) {
      const b = X.b.g,
        u = doux(gl.t),
        tz = lerp(gl.t0 ?? 1.5, b.z.s, u),
        x = this.zp.x - this.cam.x,
        y = this.zp.y - this.cam.y + Math.sin(this.t * 3) * 3 * Math.sin(cl(gl.t) * PI);
      etoile(
        c,
        this.sp.x - this.cam.x,
        this.sp.y - this.cam.y,
        lerp(gl.r0 ?? 17, b.star.voile ? 17 : b.star.r, u),
        this.t,
        lerp(gl.v0 ?? 1, 1, cl(gl.t * 8)),
        1,
        gl.h,
      );
      zeni(
        c,
        x,
        y,
        tz,
        (this.humeur && this.humeur(gl)) ||
          (gl.de >= 0 && X.a.g.hum) /* le visage qu'il garde en route */ ||
          (gl.t < 0.3 && gl.de >= 0 ? "ok" : (this.t + 1.7) % 4.1 < 0.12 ? "c" : "n"),
        this.zr,
      );
      if (gl.bul && gl.t < 0.12) {
        const e = gl.t / 0.12;
        bulle(c, x, y, gl.bul * (1 + e * 0.3), 1 - e);
      }
    } else if (!this.fini && !sans) this.aide(s.g, 1 / 60);
    if (this.gain && !sans) {
      const ici = this.vers(),
        z = ici(gl && this.zp ? this.zp : { x: PC.x + s.g.z.x, y: PC.y + s.g.z.y });
      if (w.plein) matiere("laine");
      this.gain.dessine(c, ici, { x: z.x, y: z.y - 8 });
      matiere("lueurs");
      const q = this.gain.compte();
      totalBulles(c, this.gain.p, q.a, q);
    }
    this.ronds(c);
    this.fin();
  }
  get g() {
    return this.gl || this.fini ? null : this.s(this.i).g;
  }
  /* chaque toucher répond : un rond de lumière tout de suite ; pendant une glissade, il l'accélère et il est gardé pour le jeu qui arrive */
  bas(p) {
    this.der = 0;
    this.dgt = p;
    this.rip.push({
      x: p.x,
      y: p.y,
      t: this.t,
    });
    this.sillage(p);
    const g = this.g;
    if (!g) {
      if (this.gl) this.gl.vite = 1;
      return;
    }
    const n0 = Son.nb;
    if (g.gagne && g.lu && this.att > (g.passe || 2.8) && !this.fini) {
      this.lu = g.quitte = 1; /* g.pa : la scène finit doucement avant de partir */
      Son.touche(0.8);
    }
    if (!g.gagne) {
      this.insiste(g);
      if (g.bas) {
        g.bas(versJeu(g.cam, p));
        this.pris = g;
      }
    }
    /* devant un gardien, aucun toucher ne reste muet */
    if (g.monte !== undefined && Son.nb === n0) Son.touche();
  }
  /* peut-on refaire la toile maintenant ? 2 : non, une grande scène ; 1 : pas tant qu'un doigt joue ; 0 : oui (finesse.js) */
  tenu() {
    const s = !this.gl && !this.fini && this.S[this.i];
    return !s || !s.g || s.n.gardien || s.n.muet || s.n.farce || s.g.gagne || this.lr?.r ? 2 : this.dgt || this.der < 0.8 ? 1 : 0;
  }
  /* tous les doigts posés, pour les jeux à deux pouces */
  tous(L) {
    this.L = L;
    if (L.length) this.der = 0;
  }
  /* quatre touchers sans que rien n'avance : la main revient montrer le geste dès qu'on lâche */
  insiste(g) {
    const a = g.av ? g.av() : 0;
    if (this.avG !== g || this.av0 !== a) {
      this.avG = g;
      this.av0 = a;
      this.vain = 0;
    }
    this.vain++;
  }
  bouge(p) {
    if (!this.dgt) return;
    this.dgt = p;
    this.sillage(p);
    this.der = 0;
    const g = this.g;
    if (!g || g.gagne) return;
    if (this.pris !== g) {
      if (g.bas) g.bas(versJeu(g.cam, p));
      this.pris = g;
    }
    if (g.bouge) g.bouge(versJeu(g.cam, p));
  }
  haut() {
    const g = this.g;
    if (g && this.pris === g && g.haut) g.haut();
    this.dgt = this.pris = null;
    this.der = this.vain >= 4 && this.avG === g ? 1.7 : 0;
  }
  sillage(p) {
    const x = p.x + this.cam.x,
      y = p.y + this.cam.y,
      d = this.trl[this.trl.length - 1];
    if (!d || Math.hypot(d.x - x, d.y - y) > 26 || d.t > 0.4) {
      this.trl.push({
        x,
        y,
        t: 0,
      });
      if (this.trl.length > 40) this.trl.shift();
    } else {
      d.t = 0;
    }
  }
}
