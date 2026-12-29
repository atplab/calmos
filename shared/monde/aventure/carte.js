/* Aventure, la carte : le même monde que le plongeon, vu d'un peu plus loin. Derrière l'étoile pousse un fil de lumière, et
   chaque niveau réussi y ouvre une fleur. Rien n'est caché derrière une liste : on glisse pour regarder, on touche une fleur
   pour rejouer. Plus bas que l'étoile, la mer garde ses secrets.
   Le décor de chaque chapitre est une couche à lui, peinte une fois (pose, vues.js) ; ici on ne repeint que ce qui vit. */
const HC = 960 /* la hauteur d'un chapitre */,
  EAU0 = -300; /* la surface */
const LIEU = [
  "corail",
  "courant",
  "meduses",
  "glace",
  "sable",
  "lagune",
  "encre",
  "recif",
  "plaine",
  "fosse",
]; /* le décor de chaque chapitre ; un seul de plus que les chapitres faits suffit */
/* sur la carte, la mer est celle des niveaux : la même eau, à la couleur du lieu qui porte le chapitre (au deuxième, le vert du récif) */
PALC.forEach((p, k) => {
  const { t, b, m, n } = MATIERES.lueurs.pal(palDe({ lieu: k === 1 ? "recif" : LIEU[k], k: k * 10 }));
  Object.assign(p, { t, b, m, n });
});
const PTS = [];
for (let c = 0; c < 10; c++)
  for (let i = 0; i < 10; i++) {
    const g = i === 9,
      y = c * HC + (g ? 772 : 178 + i * 64),
      x = g ? 200 : 200 + Math.sin(i * 0.92 + c * 2.1) * 70,
      s = i % 2 ? 1 : -1;
    PTS.push({ x, y, s, c, i, g, fx: g ? 200 : x + s * 44, fy: g ? c * HC + 868 : y - 10 });
  }
/* le fil passe par tous les points sans jamais faire d'angle */
const PAS = 12,
  FILP = [];
{
  const pente = (k) => {
    const a = PTS[Math.max(0, k - 1)],
      b = PTS[Math.min(TOTAL - 1, k + 1)];
    return (b.x - a.x) / (b.y - a.y);
  };
  for (let k = 0; k < TOTAL - 1; k++) {
    const a = PTS[k],
      b = PTS[k + 1],
      h = b.y - a.y,
      m0 = pente(k) * h,
      m1 = pente(k + 1) * h;
    for (let j = 0; j < PAS; j++) {
      const t = j / PAS,
        u = t * t,
        v = u * t;
      FILP.push({ x: (2 * v - 3 * u + 1) * a.x + (v - 2 * u + t) * m0 + (3 * u - 2 * v) * b.x + (v - u) * m1, y: lerp(a.y, b.y, t) });
    }
  }
  FILP.push(PTS[TOTAL - 1]);
}
const auFil = (h) => {
  const q = cl(h, 0, TOTAL - 1.01) * PAS,
    i = Math.floor(q),
    a = FILP[i],
    b = FILP[i + 1];
  return { x: lerp(a.x, b.x, q - i), y: lerp(a.y, b.y, q - i) };
};
const rebond = (t) => {
  const u = cl(t) - 1;
  return 1 + 2.7 * u * u * u + 1.7 * u * u;
};
const couleurDe = (k) => (NIVEAUX[k] || NIVEAUX[(k * 7) % 9]).col;
const TITRE = "Fraunces,Georgia,serif",
  TEXTE = '"Nunito Sans",system-ui,sans-serif';

/* une fleur de lumière, peinte une fois par couleur */
const _fl = new Map();
function fleur(col) {
  let t = _fl.get(col);
  if (t) return t;
  const S = 320;
  t = toile(S, S);
  const c = t.getContext("2d");
  c.scale(S / 100, S / 100);
  c.translate(50, 50);
  halo(c, 0, 0, 48, col, 0.5);
  c.scale(1, 0.88);
  const petales = (n, l, w, a, b, d) => {
    for (let i = 0; i < n; i++) {
      c.save();
      c.rotate((i / n) * TAU + d);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-w, -l * 0.35, -w * 0.92, -l * 0.9, 0, -l);
      c.bezierCurveTo(w * 0.92, -l * 0.9, w, -l * 0.35, 0, 0);
      const g = c.createLinearGradient(0, 0, 0, -l);
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      c.fillStyle = g;
      c.fill();
      c.restore();
    }
  };
  petales(9, 23, 8, fonce(col, 0.1), mix(col, "#ffffff", 0.22), 0.2);
  petales(7, 15.5, 6, mix(col, "#fff2c8", 0.45), mix(col, "#ffffff", 0.62), 0);
  rond(c, 0, 0, 4.6);
  c.fillStyle = "#fff6d2";
  c.fill();
  halo(c, 0, 0, 15, "#ffeeb0", 0.8);
  _fl.set(col, t);
  return t;
}
/* les gardiens, une fois apaisés ; avant, une silhouette dans la brume. La clé est le numéro du chapitre */
const GARDIENS = {
  /* il dort pour de bon, plus petit que Zeni, dans le premier silence de sa vie */
  9: {
    l: 150,
    h: 112,
    dessine: (c, t) => {
      const m = [MAINS, PLISSE],
        d = DEC;
      DEC = 1; /* une roche du décor : sans contour clair */
      rocher(c, 0, 58, 92, 20, PALC[9].r, 5);
      DEC = d;
      MAINS = PLISSE = 0;
      gardienPeintR(c, 0, 6 + Math.sin(t * 1.1) * 1.5, 38 + Math.sin(t * 1.1) * 0.8, 0, 1, 0, 1);
      [MAINS, PLISSE] = m;
    },
  },
  0: { l: 128, h: 128, dessine: (c, t) => gardienHate(c, 0, 0, 46, t, t * 0.12, 1) },
  1: { l: 120, h: 112, dessine: (c, t) => gardienDoute(c, 0, 0, { R: 48, k: 1 }, t) },
  2: { l: 150, h: 104, dessine: (c, t) => gardienRegret(c, 12, 2, 40, { k: 1, vi: 1, ro: 0 }, t) },
  3: {
    l: 150,
    h: 122,
    dessine: (c, t) => {
      gardienColere(c, 0, 44, 94, { k: 1, froid: 1, seul: 1 }, t, PAL.glace);
      /* il est posé sur sa roche */
      rocher(c, 2, 62, 98, 21, PALC[3].r, 6);
    },
  },
  4: { l: 132, h: 112, dessine: (c, t) => gardienPeur(c, 0, 0, 46, { k: 1, px: 0.3 }, t) },
  6: { l: 156, h: 124, dessine: (c, t) => gardienHonte(c, 0, -4, 34, { k: 1, vo: 1, h: [0, 0, 0, 0, 0, 0, 0, 0], px: 0.2 }, t) },
  /* depuis ce jour-là, Filou habite à côté d'elle, jusqu'au jour où il suit Zeni */
  7: {
    l: 176,
    h: 116,
    dessine: (c, t) => {
      gardienSolitude(c, -14, 11, 41, { k: 1, ov: 1.1, tr: 0, ri: 0, px: 0.6, py: 0.2, v: [1, 1, 1, 1, 1, 1, 1], vk: 0.3 }, t);
      if (t && !filouParti()) filou(c, 62, 40, 0.48, { t, f: "n", regard: [-0.9, -0.3] });
    },
  },
  /* son ancre est devenue une bouée, et elle flotte à côté de lui */
  8: {
    l: 176,
    h: 142,
    dessine: (c, t) => {
      gardienDecouragement(c, -16, 2, 40, { k: 1, l: 1, main: { x: 38, y: -26 + Math.sin(t * 2.1) * 4 }, ri: 0, px: 0.3, py: -0.1 }, t);
      c.save();
      c.translate(62, 34 + Math.sin(t * 1.1) * 4);
      c.rotate(0.16 + Math.sin(t * 0.8) * 0.06);
      c.scale(0.52, 0.52);
      ancreF(c, 1);
      c.restore();
    },
  },
  5: { l: 132, h: 132, dessine: (c, t) => gardienEnvie(c, 0, 8, 42, { k: 1, lum: 1, lr: 12.6, hr: 9, vit: 1, px: 0.4, py: -0.5 }, t) },
};
const _omb = {};
function silhouette(ch, col = "#31489c") {
  if (_omb[ch + col]) return _omb[ch + col];
  const g = GARDIENS[ch],
    k = 2,
    im = toile(g.l * 1.4 * k, g.h * 1.4 * k),
    c = im.getContext("2d");
  c.scale(k, k);
  c.translate(g.l * 0.7, g.h * 0.7);
  const K0 = K,
    ec = APART;
  K = k;
  APART = null;
  g.dessine(c, 0);
  APART = ec;
  K = K0;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = col;
  c.fillRect(0, 0, im.width, im.height);
  return (_omb[ch + col] = im);
}

/* la boule de laine posée près d'une fleur pèse autant que dix images : deux brins à la fois, et la fleur ne l'attend pas */
const laineEnPlus = () => {
  for (let i = 0; i < 2 && !_bou[0]; i++) boulesPretes();
  if (!_bou[0]) APART.manque = 1;
};
class Carte extends Vue {
  /* o.n = niveaux réussis ; rg = le niveau où Zeni attend : le même, ou plus haut quand on a repris l'aventure à une fleur */
  constructor(cv, o) {
    super(cv, o);
    this.n = this.tete = o.n;
    this.rg = o.rg ?? o.n;
    this.im = new Map();
    this.ouv = Array.from({ length: TOTAL }, (_, k) => (k < o.n ? 1 : 0));
    this.pul = new Float32Array(TOTAL);
    this.trl = [];
    this.tr = [];
    this.an = [];
    this.sel = -1;
    this.v = 0;
    this.cam = { x: 200, y: this.pour(this.rg), z: 1 };
    this.pose();
  }
  pour(n) {
    return PTS[Math.min(TOTAL - 1, n)].y + this.V.H * 0.05;
  }
  /* Zeni attend à côté de son étoile, du côté où il y a de la place */
  repos(n) {
    const p = PTS[Math.min(TOTAL - 1, n)],
      d = p.x >= 200 ? -1 : 1;
    return { s: { x: p.x, y: p.y }, z: { x: p.x + d * 56, y: p.y - 30 } };
  }
  /* l'histoire est finie : Zeni et Filou se reposent à la surface, la nuit ; l'étoile est chez elle, tout au fond */
  get duo() {
    return !this.al && finVue() && this.rg >= TOTAL;
  }
  pose() {
    const q = this.repos(this.rg);
    this.sp = { ...q.s };
    this.zp = this.duo ? { ...ZHAUT, r: 0 } : { ...q.z, r: 0 };
  }
  /* un mouvement : f(k) de 0 à 1 pendant d secondes, puis fin() */
  anime(d, f, fin) {
    this.an.push({ t: 0, d: CALME ? 0.01 : d, f, fin });
  }
  get occupe() {
    return this.an.length > 0;
  }
  taille() {
    const V = this.V;
    if (this.L0 !== undefined) {
      V.L = this.L0;
      V.R = this.R0;
    }
    const r = super.taille();
    this.L0 = V.L;
    this.R0 = V.R;
    this.H0 = V.H;
    this.k0 = V.k;
    if (this.im && r) this.ferme();
    this.coinT = null;
    return r;
  }
  /* le décor d'un chapitre, peint une fois ; on n'en garde que quelques-uns. vite = tout de suite, sinon petit à petit */
  decorDe(ch, vite) {
    let q = this.im.get(ch);
    if (!q) {
      const L = this.L0,
        R = this.R0,
        ks = Math.min(this.kd, 2.2, Math.sqrt(5.4e6 / ((R - L + 220) * (HC + 240))));
      /* trois décors au plus. On rend le plus loin, jamais un qu'on voit : il clignotait, effacé puis repeint sans arrêt */
      const h = this.H0 / 2 / this.cam.z,
        rendre = [...this.im.keys()].filter((x) => !this.proche(x, this.cam.y - h, this.cam.y + h)).sort((x, y) => this.ecart(y) - this.ecart(x));
      while (this.im.size > 2 && rendre.length) {
        const x = rendre.shift();
        rends(this.im.get(x).im);
        this.im.delete(x);
      }
      const t = emprunte(this.o.lieu, "avdc", (R - L + 220) * ks, (HC + 240) * ks, (R - L + 220) * this.u, (HC + 240) * this.u);
      t.classList.toggle("avdessus", ch % 2 === 1);
      q = { im: t, lent: null, a: 0, t: this.t };
      q.lent = new Lent(
        t.getContext("2d"),
        (c) => this.peinsDecor(c, ch, ks),
        () => {
          const v = [K, EV, DEC, PROF];
          K = ks;
          EV = DEC = 1;
          PROF = PROFS[ch];
          return () => ([K, EV, DEC, PROF] = v);
        },
      );
      this.im.set(ch, q);
    }
    if (vite && q.lent) {
      q.lent.avance(1e9);
      q.lent = null;
    }
    q.vu = this.t;
    return q;
  }
  *peinsDecor(c, ch, ks) {
    const L = this.L0,
      R = this.R0,
      V2 = { ...this.V, carte: 1, L, R, H: HC, BL: 120, BX: 110, ouv: { g: 0, d: 0 }, k: ks };
    c.scale(ks, ks);
    c.translate(110 - L, 120);
    yield* DECORS[ch](c, V2, PALC[ch], graine(ch), ch);
    /* en haut et en bas, il se fond dans ses voisins. Un chapitre sur deux est posé par-dessus les autres et s'efface sur toute la
       jointure ; celui de dessous reste plein plus longtemps : on passe de l'un à l'autre sans trou, sans bord coupé */
    const [e0, e1] = ch % 2 ? [118, HC - 118] : [-24, HC + 16];
    c.globalCompositeOperation = "destination-out";
    for (const [a, b] of [
      [-120, e0],
      [HC + 120, e1],
    ]) {
      const g = c.createLinearGradient(0, a, 0, b);
      g.addColorStop(0, "#000");
      g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g;
      c.fillRect(L - 112, Math.min(a, b) - 2, R - L + 224, Math.abs(a - b) + 2);
    }
  }
  /* on voit déjà un bout de ce chapitre ? marge = un peu avant qu'il arrive */
  proche(ch, haut, bas, marge = 0) {
    const y0 = ch * HC;
    return y0 - 120 <= bas + marge && y0 + HC + 120 >= haut - marge && y0 - 120 <= auFil(this.tete).y + 620;
  }
  /* on regarde un peu devant, dans le sens où l'on va : le chapitre qui arrive passe avant celui qu'on quitte */
  ecart(ch) {
    return Math.abs(ch * HC + HC / 2 - this.cam.y - (this.al ? -430 : cl(this.v * 0.6, -430, 430)));
  }
  /* le chapitre voisin se peint avant qu'on y arrive, n coups de pinceau à la fois ; vrai quand il ne reste rien */
  prepare(n) {
    const y = this.cam.y,
      h = this.H0 / 2;
    if (this.al && !this.gardiensPrets()) return false;
    /* les trois plus proches, pas un de plus : c'est tout ce qu'on garde */
    const L = LIEU.map((_, ch) => ch)
      .filter((ch) => this.proche(ch, y - h, y + h, this.H0 * 1.4))
      .sort((a, b) => this.ecart(a) - this.ecart(b))
      .slice(0, 3);
    for (const ch of L) {
      const q = this.decorDe(ch);
      if (!q.lent) continue;
      this.peinsUnPeu(q, 1);
      return false;
    }
    if ((this.al || this.duo) && !Nuit.prete(this.V)) return false;
    if (Math.abs(this.v) < 30 && !boulesPretes()) return false; /* de grandes toiles : pas pendant qu'on défile */
    for (const ch of L) if (!this.chauffe(ch, this.im.get(ch))) return false;
    return true;
  }
  /* f = 1 : un chapitre se peint en une seconde, à peu près, une petite surface à chaque image. On le voit déjà : plus vite, tant que l'image a le temps */
  peinsUnPeu(q, f) {
    const t = performance.now();
    do {
      if (q.lent.donne(q.im.width * q.im.height * 0.085)) return void (q.lent = null);
    } while (--f > 0 && performance.now() - t < 3.5);
  }
  /* un geste très vif fait entrer dix choses neuves dans la même image, et un gardien est fait de huit peaux. Ce qui n'a jamais été peint se prépare à l'écart,
     une ou deux peaux par image, puis entre en fondu ; le reste entre tout de suite. Ce qu'on voit déjà ne s'efface jamais. f(c) = le dessiner seul.
     Rend sa force, de 0 (pas encore) à 1 */
  entre(ch, cle, f, z) {
    let v = this.vus.get(ch);
    if (!v) this.vus.set(ch, (v = new Map()));
    const e = v.get(cle);
    if (e > -1e9) return cl((this.t - e) / 0.22 + 0.15);
    if (!this.large && !this.pret(ch + cle)) {
      if (this.pris || !this.tranche(ch + cle, f, z)) {
        v.set(cle, -1e9); /* elle attend */
        return 0;
      }
    }
    v.set(cle, e === undefined ? -1e8 : this.t);
    return e === undefined ? 1 : 0.15;
  }
  /* le chemin d'abord : la prochaine fleur ou le prochain gardien, un peu avant d'arriver à l'écran */
  devance(haut, bas) {
    for (let k = 0; k < TOTAL; k++) {
      const p = PTS[k],
        ch = p.c;
      if (p.fy < haut || p.fy > bas || this.pret(p.g ? ch + "g" : ch + "f" + k)) continue;
      const e = this.choses(ch).find((e) => e[0] === (p.g ? ch + "g" : ch + "f" + k));
      if (e) return void this.tranche(...e);
    }
  }
  pret(cle) {
    if (this.prK !== this.k0) ((this.prK = this.k0), (this.prets = new Set()));
    return this.prets.has(cle);
  }
  /* à l'écart, une ou deux peaux neuves ; vrai quand il ne manque plus rien. z : un rien plus grand que sur la carte, pour ce qui respire */
  tranche(cle, f, z = 1) {
    const c = (Vue.coin = Vue.coin || toile(300, 300)).getContext("2d"),
      n = TOILES.n,
      k = K,
      d = DEC;
    c.setTransform(this.k0 * z, 0, 0, this.k0 * z, 0, 0);
    K = this.k0;
    DEC = 0;
    c.save();
    /* le décor s'est peint dans cette image, ou elle traîne : une seule */
    const es = (this.es = this.es || new Map()),
      ne = es.get(cle) || 0;
    es.set(cle, ne + 1);
    APART = { n: (this.lourd ? 1 : 2) + (ne >> 3), manque: 0 };
    f(c);
    const ok = !APART.manque;
    APART = null;
    c.restore();
    c.globalAlpha = 1;
    K = k;
    DEC = d;
    if (TOILES.n > n) this.pris = 1;
    if (ok && this.pret(cle) === false) this.prets.add(cle);
    return ok;
  }
  /* la remontée : chaque gardien endormi et son ombre se peignaient à l'instant où il entrait dans l'écran. Les dix sont prêts pendant le silence du début,
     un petit morceau toutes les quatre images */
  gardiensPrets() {
    const i = (this.gp = (this.gp ?? -1) + 1);
    if (i % 4 || i > 79) return i > 79;
    const j = i >> 2,
      ch = 9 - (j >> 1);
    if (!GARDIENS[ch]) return false;
    if (j % 2) tot(silhouette(ch, "#141a52"));
    else {
      const c = (Vue.coin = Vue.coin || toile(300, 300)).getContext("2d"),
        k = K,
        d = DEC;
      c.setTransform(this.k0, 0, 0, this.k0, 0, 0);
      K = this.k0;
      DEC = 0;
      c.save();
      c.translate(200, 200);
      GARDIENS[ch].dessine(c, 0);
      c.restore();
      c.globalAlpha = 1;
      K = k;
      DEC = d;
    }
    return false;
  }
  /* les choses d'un chapitre, chacune avec de quoi la dessiner seule : ce qui bouge, les amis, les fleurs, puis le gardien */
  choses(ch) {
    if (!this.ch1) this.ch1 = [];
    if (this.ch1[ch]) return this.ch1[ch];
    const V = { ...this.V, L: this.L0, R: this.R0, H: HC, BL: 120 },
      T = () => (CALME ? 0 : this.t),
      L = [];
    if (VIES[ch]) {
      let n = 0;
      const c = (Vue.coin = Vue.coin || toile(300, 300)).getContext("2d");
      c.save();
      VIES[ch](c, V, PALC[ch], 0, () => (n++, false), ch);
      c.restore();
      for (let i = 1; i <= n; i++) L.push([ch + "v" + i, (c) => this.vit(c, ch, V, T(), -1e4, 1e4, i), 1.02]);
    }
    for (const m of placesDe(ch, V).ami) L.push([ch + "a" + m.k, (c) => this.vit(c, ch, V, T(), -1e4, 1e4, m), 1.03]);
    for (let i = 0; i < 9; i++) if (!PTS[ch * 10 + i].g) L.push([ch + "f" + (ch * 10 + i), (c) => this.fleurs(c, -1e9, 1e9, T(), ch * 10 + i), 1]);
    if (NIVEAUX.slice(ch * 10, ch * 10 + 10).some((n) => n.boule))
      L.push([ch + "b" + (ch * 10 + NIVEAUX.slice(ch * 10, ch * 10 + 10).findIndex((n) => n.boule)), laineEnPlus, 1]);
    if (GARDIENS[ch]) L.push([ch + "g", (c) => this.gardiens(c, -1e9, 1e9, T(), ch), 1.03]);
    return (this.ch1[ch] = L);
  }
  /* elles se préparent à l'écart, un petit morceau par image ; vrai quand il ne reste rien */
  chauffe(ch, q) {
    if (!q || q.lent) return true;
    const e = this.choses(ch).find((e) => !this.pret(e[0]));
    if (!e) return true;
    if (!this.pris) this.tranche(...e);
    return false;
  }
  /* quand la carte et le niveau sont prêts et qu'on ne défile pas : le reste de la carte, un rien par image (les dix gardiens, les fleurs, puis les animaux des
     autres chapitres). Un grand coup de doigt ne trouve presque plus rien à peindre */
  loin() {
    if (this.tir || this.occupe || this.pris || Math.abs(this.v) > 30) return;
    /* les dix gardiens d'abord : ce sont les plus longs à peindre */
    if (this.loK !== this.k0)
      ((this.loK = this.k0), (this.lo = LIEU.map((_, ch) => this.choses(ch).at(-1)).concat(LIEU.flatMap((_, ch) => this.choses(ch)))));
    while (this.lo.length && this.pret(this.lo[0][0])) this.lo.shift();
    if (this.lo.length) this.tranche(...this.lo[0]);
  }
  ferme() {
    for (const q of this.im.values()) rends(q.im);
    this.im.clear();
    this.ch1 = this.prK = this.loK = null; /* une autre taille : tout se prépare de nouveau */
  }
  /* la carte se cache derrière un niveau, et revient */
  cache(on) {
    this.cv.style.visibility = on ? "hidden" : "visible";
    if (on) for (const q of this.im.values()) range(q.im);
  }
  bornes() {
    return [this.duo ? camHaut(this.H0) : EAU0 + this.H0 * 0.36, this.pour(this.n) + 330];
  }
  maj(dt) {
    this.t += dt;
    if (this.gain && this.gain.maj(dt)) this.gain = null; /* les bulles d'un gardien (ecran.js, sort) et de la fin (final.js) */
    this.vt = cl((this.vt || 0) + (this.libre && !this.al && (this.gain || !this.occupe) ? dt / 0.6 : -dt / 0.3));
    for (const a of [...this.an]) {
      a.t += dt;
      const k = cl(a.t / a.d);
      a.f(k, dt);
      if (k >= 1) {
        const i = this.an.indexOf(a);
        if (i >= 0) this.an.splice(i, 1);
        if (a.fin) a.fin();
      }
    }
    if (!this.occupe && !this.tir && this.libre) {
      this.cam.y += this.v * dt;
      this.v *= Math.exp(-3.2 * dt);
      const [a, b] = this.bornes();
      if (this.cam.y < a) this.cam.y = vers(this.cam.y, a, 9, dt);
      if (this.cam.y > b) this.cam.y = vers(this.cam.y, b, 9, dt);
    }
    for (let k = 0; k < TOTAL; k++) {
      if (this.pul[k] > 0) this.pul[k] = Math.max(0, this.pul[k] - dt / 1.5);
      const o = k < this.tete - 0.35 ? 1 : 0;
      if (this.ouv[k] !== o) this.ouv[k] = o ? Math.min(1, this.ouv[k] + dt / 0.7) : 0;
    }
    if (this.gerbe) this.gerbe.t += dt;
    for (const p of this.tr) p.t += dt;
    this.tr = this.tr.filter((p) => p.t < 1.4);
    for (const p of this.trl) p.t += dt;
    this.trl = this.trl.filter((p) => p.t < 1.6);
  }
  /* une étincelle derrière l'étoile quand elle file */
  traine() {
    if (!CALME) this.tr.push({ x: this.sp.x + (Math.random() - 0.5) * 12, y: this.sp.y + (Math.random() - 0.5) * 12, t: 0, r: 2 + Math.random() * 5 });
  }
  /* coupe = ne peindre que ce rectangle (la carte pendant le choix) ; f = combien le niveau l'a déjà remplacée. Zeni et son
     étoile, eux, restent entiers : ils passent d'un monde à l'autre */
  dessine(coupe, f = 0) {
    const V = this.V,
      c = this.c,
      { L0, R0, H0, k0 } = this,
      C = this.cam,
      z = C.z,
      W = R0 - L0,
      haut = C.y - H0 / 2 / z,
      gauche = C.x - W / 2 / z,
      T = CALME ? 0 : this.t;
    EV = 1;
    ZL.length = 0;
    const base = () => {
        V.L = L0;
        V.R = R0;
        V.H = H0;
        V.k = K = k0;
        c.setTransform(k0, 0, 0, k0, -L0 * k0, 0);
      },
      monde = () => {
        V.L = gauche;
        V.R = gauche + W / z;
        V.H = H0 / z;
        V.k = K = k0 * z;
        c.setTransform(k0 * z, 0, 0, k0 * z, -gauche * k0 * z, -haut * k0 * z);
      },
      ecran = (p) => ({ x: L0 + (p.x - gauche) * z, y: (p.y - haut) * z });
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.save();
    if (coupe) {
      const e = V.pw / this.rect.width,
        q = [(coupe.x - 3) * e, (coupe.y - 3) * e, (coupe.w + 6) * e, (coupe.h + 6) * e].map(Math.round);
      c.clearRect(...q);
      c.beginPath();
      c.rect(...q);
      c.clip();
    } else c.clearRect(0, 0, V.pw, V.ph);
    base();
    /* l'eau : la couleur de l'endroit, fondue avec celle du suivant */
    const u = C.y / HC - 0.5,
      a = Math.floor(u),
      m = LIEU.length - 1,
      kk = doux((u - a - 0.28) / 0.44),
      pa = PALC[cl(a, 0, m)],
      pb = PALC[cl(a + 1, 0, m)],
      p = {};
    for (const q of ["t", "b", "a", "a2", "m", "n"]) p[q] = pa[q] === pb[q] ? pa[q] : mix(pa[q], pb[q], kk);
    /* du rose au vert en passant par le bleu, jamais par le gris */
    if (a === 7 && kk > 0 && kk < 1) ((p.t = mix(p.t, "#3f6cb0", 3 * kk * (1 - kk))), (p.b = mix(p.b, "#0f2158", 3 * kk * (1 - kk))));
    const se = ecran(this.sp),
      ze = ecran(this.zp);
    this.mer = {
      V: { L: L0, R: R0, H: H0, eco: V.eco },
      pal: p,
      S: se,
      camX: 0,
      camY: haut,
      fond: haut / (H0 * 9),
      t: this.t,
      L: [{ ...(this.al ? ze : se), r: 105, a: 1 }, { ...ze, r: 88, a: 1 }, ...this.trl.map((q) => ({ ...ecran(q), r: 62, a: 1 - q.t / 1.6 }))],
    };
    const nu = this.al ? this.nuit || 0 : this.duo ? cl((EAU0 + 1500 - haut) / 900) : 0;
    if (haut < EAU0 + 60 && nu <= 0.01) surfaceMer(c, V, EAU0 - haut, T);
    if (nu > 0.01 && haut < EAU0 + 90) this.mer.surf = { y: EAU0 - haut, n: 1, t: T };
    if (nu > 0.01) Nuit.fond(c, V, EAU0 - haut, T, nu);
    monde();
    const bas = haut + H0 / z,
      yn = auFil(this.tete).y,
      /* on défile, ou on vient de défiler : un chapitre entier peint dans une seule image se sent sous le doigt */
      vif = this.libre && !this.occupe && (this.tir || Math.abs(this.v) > 30) ? ((this.fil0 = this.t), 1) : this.t - (this.fil0 ?? -9) < 1.5,
      /* rien n'est encore peint à l'écran (la carte s'ouvre) : tout de suite, d'un coup. En défilant, jamais : il se peint en quelques images et apparaît en douceur */
      seul = !(vif && this.im.size) && !LIEU.some((_, ch) => this.proche(ch, haut, bas) && this.im.get(ch) && !this.im.get(ch).lent);
    /* à l'ouverture et pendant la remontée, tout entre à la fois, comme prévu */
    this.vus = this.vus || new Map();
    this.pris = this.lourd = 0;
    this.large = seul || this.al || this.duo;
    if (!this.large) this.devance(haut - 480, bas + 480);
    for (let ch = 0; ch <= m; ch++) {
      const y0 = ch * HC;
      if (!this.proche(ch, haut, bas)) {
        const q = this.im.get(ch);
        if (q) range(q.im);
        this.vus.delete(ch);
        continue;
      }
      const D = this.decorDe(ch, seul),
        q = D.im;
      /* un geste très vif arrive avant que ce chapitre soit peint : on ne retient pas l'image, il se finit et apparaît en douceur */
      if (D.lent) ((this.lourd = 1), this.peinsUnPeu(D, 4));
      if (seul) D.a = 1;
      else if (!D.lent) D.a = Math.min(1, D.a + Math.min(0.05, this.t - D.t) * 3.4);
      D.t = this.t;
      const op = (1 - f) * doux(D.a);
      pose(q, (L0 - 110 - gauche) * z * this.u, (y0 - 120 - haut) * z * this.u, z);
      if (q._o !== op) q.style.opacity = q._o = op;
      DEC = 0;
      c.save();
      c.translate(0, y0);
      this.vit(c, ch, { ...V, L: L0, R: R0, H: HC, BL: 120 }, T, haut - y0, bas - y0);
      c.restore();
    }
    /* plus bas que l'étoile, la mer s'assombrit */
    if (bas > yn + 90) {
      const g = c.createLinearGradient(0, yn + 90, 0, yn + 560);
      g.addColorStop(0, "rgba(5,9,44,0)");
      g.addColorStop(0.55, "rgba(5,9,44,.6)");
      g.addColorStop(1, "rgba(5,9,44,.9)");
      c.fillStyle = g;
      c.fillRect(gauche - 2, yn + 90, W / z + 4, bas - yn - 88);
    }
    if (this.gerbe) this.eclabousse(c);
    this.fil(c, haut, bas);
    this.titres(c, haut, bas, yn); /* devant le fil : il passe derrière le nom du chapitre */
    this.fleurs(c, haut, bas, T);
    this.gardiens(c, haut, bas, T);
    for (const q of this.tr) halo(c, q.x, q.y, q.r * 2.4 * (1 - q.t / 1.4), "#ffe49a", 0.9);
    if (f > 0) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = `rgba(0,0,0,${f})`;
      c.fillRect(0, 0, V.pw, V.ph);
      c.globalCompositeOperation = "source-over";
      monde();
    }
    /* h = leur taille et leur lumière pendant un passage */
    const h = this.h || { z: 1.12, e: 15, vie: 1, fl: 1 },
      fl = this.flot() * h.fl,
      m0 = this.hum || "n";
    this.he = this.he || viveE();
    this.he.w = this.t * 1.6;
    this.he.b = CALME ? 0 : 0.045;
    if (this.duo && !this.h) {
      if (this.sp.y < bas + 60) this.chezElle(c, T);
      if (haut < EAU0 + 200) ensemble(c, this, T);
    } else if (!this.al) etoile(c, this.sp.x, this.sp.y + fl * 0.6, h.e, this.t, h.vie, 1, this.he);
    if (this.sousEau) this.sousEau(c, T);
    zeni(
      c,
      this.zp.x + (this.zp.dx || 0),
      this.zp.y + fl,
      h.z,
      m0 === "n" && !CALME && (this.t + 1.7) % 4.1 < 0.12 ? "c" : m0,
      (this.zp.r || 0) + penche(this.zp.x, T) * 0.8 * this.houleux(),
      1,
      1 + (this.zp.e || 0),
    );
    if (this.surEau) this.surEau(c, T);
    else if (this.duo && !this.h && haut < EAU0 + 200) devantNuit(c, V, T);
    base();
    if (this.gain) {
      const z = this.ecran({ x: this.zp.x, y: this.zp.y + fl - 8 });
      this.gain.dessine(c, (p) => this.ecran(p), z);
    }
    if (!coupe && (this.vt > 0 || this.gain)) {
      const q = this.gain && this.gain.compte();
      this.coinT = this.coinT || placeTotal(V, this.u);
      totalBulles(c, this.coinT, Math.max(this.vt, q ? q.a : 0), q);
    }
    this.ronds(c);
    this.fin();
    c.restore();
  }
  /* ce qui bouge dans un chapitre, puis les amis rencontrés : au large derrière, les autres sur leur corniche */
  /* seul : rien que cet ami-là, ou rien que la i-ème chose qui bouge */
  vit(c, ch, V, T, y0, y1, seul) {
    let i = 0;
    const voit = (y, h) => (i++, y > y0 - h && y < y1 + h),
      vient = (y, h) => {
        if (!voit(y, h)) return false;
        const j = i;
        return this.entre(ch, "v" + j, (c) => this.vit(c, ch, V, T, -1e4, 1e4, j), 1.02) > 0;
      },
      celle = () => ++i === seul,
      Q = placesDe(ch, V).ami,
      ami = (m) => {
        const A = AMIS[m.k],
          o = this.ouv[m.k];
        if (seul !== undefined && seul !== m) return;
        if (o <= 0 || !voit(m.y, 90)) return;
        const n = seul === undefined ? this.entre(ch, "a" + m.k, (c) => this.vit(c, ch, V, T, -1e4, 1e4, m), 1.03) : 1;
        if (!n) return;
        const s = m.s * rebond(o),
          b = CALME || A.loin || A.racine ? 0 : Math.sin(T * 1.6 + m.k) * 0.018;
        c.save();
        c.globalAlpha *= (A.loin ? cl(o) * 0.8 : cl(o * 2)) * n;
        c.translate(m.x, m.y - Math.sin(cl(this.pul[m.k]) * PI) * 9);
        c.scale(s * (1 - b), s * (1 + b));
        A.f(c, T + m.k, m);
        c.restore();
      };
    for (const m of Q) if (AMIS[m.k].loin) ami(m);
    i = 0;
    if (VIES[ch] && typeof seul !== "object") VIES[ch](c, V, PALC[ch], T, seul === undefined ? vient : celle, ch);
    for (const m of Q) if (!AMIS[m.k].loin) ami(m);
  }
  /* après la fin, l'étoile est chez elle, au fond de la carte. On la touche : leurs deux notes, et un éclat de lumière */
  chezElle(c, T) {
    const x = this.sp.x,
      y = this.sp.y + 4,
      r = this.rep ? (this.t - this.rep) / 1.9 : 1,
      e = r < 1 ? Math.min(1, r * 9) * (1 - doux((r - 0.25) / 0.75)) : 0;
    if (e > 0.01) {
      halo(c, x, y, 62 + 54 * e, "#ffdf9a", 0.85 * e);
      if (!CALME)
        for (const k of [0, 0.16]) {
          const u = cl((r - k) / 0.8);
          if (u <= 0 || u >= 1) continue;
          rond(c, x, y, 20 + doux(u) * 74);
          c.lineWidth = 3.4 * (1 - u);
          c.strokeStyle = `rgba(255,236,184,${0.75 * (1 - u)})`;
          c.stroke();
        }
    }
    const v = CALME ? 0 : e;
    merE(
      c,
      x,
      y - 7 * Math.sin(cl(r * 3) * PI) * v,
      17 * (1 + 0.16 * v),
      "#ffab6e",
      0.32 * Math.sin(r * 21) * v,
      0.8 + 0.2 * Math.sin(T * 1.4) * (1 - e) + 0.2 * e,
    );
  }
  /* p = un point de l'écran : est-ce elle qu'on touche ? Plus large qu'elle, mais jamais à la place d'une fleur ou d'un gardien plus proche */
  surEtoile(p) {
    if (!this.duo) return false;
    const { x, y } = this.monde(p),
      d = Math.hypot(this.sp.x - x, this.sp.y + 4 - y);
    return d < 48 && !PTS.some((q) => Math.hypot(q.fx - x, q.fy - y) < d - 6);
  }
  repond() {
    if (this.rep && this.t - this.rep < 0.6) return;
    this.rep = this.t;
    parleE("appel", 0.08);
  }
  /* à la surface, la nuit, c'est la houle qui les porte (nuit-mer.js). De 0 à 1 */
  houleux() {
    return this.al ? this.hl || 0 : this.duo && !this.h ? 1 : 0;
  }
  /* ils flottent un peu */
  flot() {
    return CALME ? 0 : lerp(Math.sin(this.t * 1.7) * 4, porte(this.zp.x, this.t), this.houleux());
  }
  /* un point de l'écran, dans le monde de la carte ; et l'inverse */
  monde(p) {
    const { x, y, z } = this.cam;
    return { x: x + (p.x - 200) / z, y: y + (p.y - this.H0 / 2) / z };
  }
  ecran(p) {
    const { x, y, z } = this.cam;
    return { x: 200 + (p.x - x) * z, y: this.H0 / 2 + (p.y - y) * z };
  }
  /* l'eau qui saute quand l'étoile, puis Zeni, entrent dans la mer */
  eclabousse(c) {
    const g = this.gerbe,
      k = g.t / 1.1;
    if (k >= 1) return void (this.gerbe = null);
    for (let i = 0; i < 11; i++) {
      const a = -PI * (0.16 + 0.068 * i),
        v = 60 + rnd(i) * 62,
        x = g.x + Math.cos(a) * v * k * 1.05,
        y = EAU0 + Math.sin(a) * v * k * 1.7 + 150 * k * k;
      if (y < EAU0 + 8) {
        rond(c, x, y, (2.6 + rnd(i + 4) * 2.4) * (1 - k * 0.6));
        c.fillStyle = `rgba(226,246,255,${0.9 * (1 - k)})`;
        c.fill();
      }
    }
    for (const q of [0, 0.22]) {
      const u = cl((k - q) / (1 - q));
      if (u <= 0) continue;
      ell(c, g.x, EAU0 + 3, 16 + u * 84, 3 + u * 9);
      c.lineWidth = 2.6 * (1 - u);
      c.strokeStyle = `rgba(236,250,255,${1 - u})`;
      c.stroke();
    }
  }
  titres(c, haut, bas, yn) {
    if (this.al) return; /* pendant la remontée, rien à lire */
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    for (let ch = 0; ch < 10; ch++) {
      const y = ch * HC + 62;
      if (y < haut - 60 || y > bas + 60) continue;
      const loin = cl(1 - (y - yn - 150) / 420, 0.16, 1) * (this.cam.z < 1 ? 1 : cl((y - haut - 48) / 50));
      /* pendant qu'une phrase du conte passe à cet endroit, le titre lui laisse la place */
      const q = this.tait,
        cede = q && q.ch === ch ? cl((this.t - q.t) / 0.4) * cl((q.t + 5.6 - this.t) / 0.7) : 0,
        voit = loin * (1 - cede);
      if (voit < 0.02) continue;
      c.globalAlpha = voit;
      halo(c, 200, y - 6, 170, "#0a1450", 0.5);
      const fini = this.fini === ch;
      c.font = `800 15px ${TEXTE}`;
      c.fillStyle = fini ? "#ffe08a" : "#cfe8ff";
      c.fillText(T(fini ? "Chapitre {n} terminé" : "Chapitre {n}", { n: ch + 1 }), 200, y - 26);
      let s = 28;
      c.font = `600 ${s}px ${TITRE}`;
      const m = c.measureText(CHAPITRES[ch]).width;
      if (m > 300) c.font = `600 ${(s *= 300 / m)}px ${TITRE}`;
      c.fillStyle = "#fff";
      c.fillText(CHAPITRES[ch], 200, y + 4);
      c.globalAlpha = 1;
    }
  }
  fil(c, haut, bas) {
    const q1 = cl(this.tete, 0, TOTAL - 1) * PAS;
    if (q1 < 0.5) return;
    c.lineCap = c.lineJoin = "round";
    const trace = () => {
      c.beginPath();
      let d = 0;
      for (let i = 0; i <= Math.floor(q1); i++) {
        const p = FILP[i];
        if (p.y < haut - 60) continue;
        if (p.y > bas + 60) break;
        d ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y);
        d = 1;
      }
      const e = auFil(this.tete);
      if (d && e.y < bas + 60) {
        c.lineTo(e.x, e.y);
        /* tout est réussi : il descend jusqu'au dernier gardien */
        if (this.tete >= TOTAL) c.quadraticCurveTo(e.x + (e.x - auFil(TOTAL - 1.4).x) * 0.5, e.y + 30, 200, e.y + 66);
      }
    };
    /* un peu d'ombre sous lui : on le suit aussi bien sur la glace et le sable que dans l'eau sombre */
    trace();
    c.lineWidth = 9;
    c.strokeStyle = "rgba(16,30,84,.17)";
    c.stroke();
    c.lineWidth = 5;
    c.strokeStyle = "rgba(16,30,84,.26)";
    c.stroke();
    c.save();
    c.globalCompositeOperation = "screen";
    trace();
    c.lineWidth = 13;
    c.strokeStyle = "rgba(255,214,130,.13)";
    c.stroke();
    c.lineWidth = 6;
    c.strokeStyle = "rgba(255,226,160,.2)";
    c.stroke();
    c.restore();
    trace();
    c.lineWidth = 2.3;
    c.strokeStyle = "#ffedbc";
    c.stroke();
  }
  fleurs(c, haut, bas, T, seul) {
    for (let k = seul ?? 0; k <= (seul ?? TOTAL - 1); k++) {
      const p = PTS[k];
      if (p.g || p.y < haut - 60 || p.y > bas + 60) continue;
      const col = couleurDe(k),
        o = this.ouv[k],
        x = p.fx + Math.sin(T * 0.8 + k * 1.3) * 2.2,
        y = p.fy + Math.cos(T * 0.7 + k) * 1.8;
      const n = seul === undefined ? this.entre(p.c, "f" + k, (c) => this.fleurs(c, -1e9, 1e9, T, k)) : 1;
      if (!n) continue;
      if (o > 0) {
        c.globalAlpha = n;
        /* dans une eau claire, un peu d'ombre la détache du fond */
        const om = OMBRE[p.c];
        if (om) halo(c, x, y + 2, 34, om, 0.62 * o);
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.quadraticCurveTo(p.x + p.s * 20, p.y + 8, lerp(p.x, x, o), lerp(p.y, y, o));
        c.lineWidth = 1.9;
        c.strokeStyle = "#ffe7ae";
        c.stroke();
        const pu = this.pul[k],
          r = 33 * rebond(o) * (1 + 0.035 * Math.sin(T * 1.6 + k * 2) + Math.sin(cl(pu) * PI) * 0.42) * (this.sel === k ? 1.28 : 1);
        if (pu > 0) halo(c, x, y, 70 * Math.sin(cl(pu) * PI), col, 0.75);
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(T * 0.6 + k * 1.7) * 0.07 + (1 - o) * -0.9);
        c.drawImage(fleur(col), -r, -r, r * 2, r * 2);
        c.restore();
        /* Filou est passé par ici : sa boule est restée près de la fleur, son brin autour */
        if (k < NIVEAUX.length && NIVEAUX[k].boule) {
          const bx = x + p.s * 25,
            by = y + 21,
            q = cl(o);
          c.lineCap = "round";
          for (const [w, s] of [
            [3.4, LAINES[0]],
            [1.2, "rgba(255,255,255,.5)"],
          ]) {
            c.beginPath();
            c.moveTo(bx, by);
            c.bezierCurveTo(x + p.s * 6, y + 40, x - p.s * 34, y + 26, x - p.s * 27, y + 2);
            c.quadraticCurveTo(x - p.s * 24, y - 12, x - p.s * 34, y - 16);
            c.lineWidth = w * q;
            c.strokeStyle = s;
            if (w < 2) c.setLineDash([2, 3]);
            c.stroke();
          }
          c.setLineDash([]);
          const nb = seul === undefined ? this.entre(p.c, "b" + k, laineEnPlus) : 0;
          if (nb) {
            c.globalAlpha *= nb;
            boule(c, bx, by, 10.5 * q, 0, 0.4);
          }
        }
        c.globalAlpha = 1;
      } else if (k >= this.tete) {
        /* un bouton fermé : on devine la suite, sans la dire */
        const d = cl(1 - (k - this.tete) / 7.5) * n;
        if (d <= 0.02) continue;
        c.globalAlpha = d * 0.85;
        halo(c, x, y - 3, 23, "#8fd8ff", 0.36);
        c.beginPath();
        c.moveTo(x, y - 14);
        c.bezierCurveTo(x + 10, y - 5, x + 8, y + 9, x, y + 9.5);
        c.bezierCurveTo(x - 8, y + 9, x - 10, y - 5, x, y - 14);
        c.fillStyle = mix(col, "#2b4aa8", 0.62);
        c.fill();
        c.beginPath();
        c.moveTo(x, y - 11);
        c.quadraticCurveTo(x + 3.4, y - 1, x, y + 6.5);
        c.lineWidth = 1.2;
        c.strokeStyle = "rgba(214,240,255,.5)";
        c.stroke();
        c.globalAlpha = 1;
      }
    }
    if (seul === undefined && this.sel >= 0 && !PTS[this.sel].g) this.nom(c, NIVEAUX[this.sel].nom, PTS[this.sel].fx, PTS[this.sel].fy + 52);
  }
  nom(c, t, x, y) {
    c.font = `600 19px ${TITRE}`;
    c.textAlign = "center";
    const w = c.measureText(t).width / 2 + 8;
    x = cl(x, this.L0 + w + 6, this.R0 - w - 6);
    c.lineWidth = 6;
    c.lineJoin = "round";
    c.strokeStyle = "rgba(8,16,62,.72)";
    c.strokeText(t, x, y);
    c.fillStyle = "#fff";
    c.fillText(t, x, y);
  }
  gardiens(c, haut, bas, T, seul) {
    for (const ch in GARDIENS) {
      if (seul !== undefined && +ch !== seul) continue;
      const k = ch * 10 + 9,
        p = PTS[k],
        G = GARDIENS[ch],
        o = this.ouv[k];
      if (p.fy < haut - 130 || p.fy > bas + 130) continue;
      const n = seul === undefined ? this.entre(+ch, "g", (c) => this.gardiens(c, -1e9, 1e9, T, +ch), 1.03) : 1;
      if (!n) continue;
      const y = p.fy + Math.sin(T * 1.1 + +ch) * 2.5;
      if (o < 1) {
        c.globalAlpha = cl(1 - (k - this.tete) / 11, 0.12, 1) * (1 - o) * 0.9 * n;
        halo(c, 200, y, G.l * 0.8, "#7fa8ff", 0.35);
        c.drawImage(silhouette(ch), 200 - G.l * 0.7, y - G.h * 0.7, G.l * 1.4, G.h * 1.4);
        c.globalAlpha = 1;
      }
      if (o > 0) {
        /* al : pendant la remontée, il attend dans l'ombre et s'allume quand Zeni passe (final.js) */
        const lu = this.al ? this.al[ch] : 1,
          pu = Math.sin(cl(this.pul[k]) * PI),
          r = 0.012 * Math.sin(T * 1.5 + +ch);
        halo(c, 200, y, G.l * (0.86 + pu * 0.3 + (this.al ? 0.34 * lu : 0)), "#ffe9b4", (0.36 + pu * 0.4 + (this.al ? 0.3 : 0)) * o * lu * n);
        c.save();
        c.globalAlpha = o * n;
        c.translate(200, y);
        c.scale(1 - r + pu * 0.05, 1 + r + pu * 0.05);
        G.dessine(c, T * lu || (this.al ? 0 : T));
        if (lu < 0.99) {
          c.globalAlpha = 0.86 * (1 - lu);
          c.drawImage(silhouette(ch, "#141a52"), -G.l * 0.7, -G.h * 0.7, G.l * 1.4, G.h * 1.4);
        }
        c.restore();
        if (seul === undefined && this.sel === k) this.nom(c, NIVEAUX[k].nom, 200, y + G.h / 2 + 26);
      }
    }
  }
  /* quelle fleur sous le doigt ? Celle qui reste à ouvrir compte aussi quand Zeni est ailleurs : c'est le chemin du retour */
  touche(q) {
    const x = this.cam.x + (q.x - 200),
      y = this.cam.y + q.y - this.H0 / 2;
    let b = -1,
      m = 42;
    for (let k = 0; k < Math.min(this.n + (this.rg < this.n ? 1 : 0), JOUABLES); k++) {
      const p = PTS[k],
        d = Math.hypot(p.fx - x, p.fy - y) - (p.g ? 34 : 0);
      if (d < m) {
        m = d;
        b = k;
      }
    }
    return b;
  }
}
