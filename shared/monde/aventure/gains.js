/* Aventure, les bulles gagnées, les mêmes que partout dans l'app (fl).
   - Le temps joué : une bulle toutes les 5 secondes, avec les règles des autres jeux (core/bulles-temps.js, clé av:<niveau>). Ni la
     carte, ni la pause, ni un passage ne comptent. Elles attendent, d'un essai à l'autre, que le niveau soit réussi.
   - Un niveau réussi : 5 la première fois ; un gardien : 50 ; le dernier, donc la fin de l'histoire : 100. Refait : une seule.
   - av:b = la liste des niveaux déjà payés. « Recommencer l'histoire » n'y touche pas, et la synchro réunit les listes.
   Tout est compté à l'instant de la réussite (paie). Ce qu'on voit ensuite n'est que leur chemin : on peut quitter quand on veut. */
const paie = (k) => {
  const l = st.get("av:b", null),
    L = Array.isArray(l) ? l : [],
    neuf = !L.includes(k + 1),
    gros = neuf && (k === TOTAL - 1 || !!NIVEAUX[k].gardien),
    n = (!neuf ? 1 : k === TOTAL - 1 ? 100 : NIVEAUX[k].gardien ? 50 : 5) + BTPS.prendre("av", k + 1),
    de = fl;
  if (neuf) st.set("av:b", [...L, k + 1]);
  if (!UNL()) {
    fl += n;
    st.set("fl", fl);
  }
  return { n, de, fort: gros };
};
/* leur chemin : elles sortent du décor, montent, et rejoignent Zeni. Après un niveau, à peine quelques petites bulles presque
   transparentes, comme celles de la mer : rien à lire, rien qui détourne les yeux. Après un gardien et à la fin (fort), un peu plus.
   source(i, N) = d'où part la bulle i sur N ; chacune en vaut plusieurs */
class Gain {
  constructor({ n, de, fort }, source) {
    this.fort = fort;
    this.n = n;
    this.de = de;
    this.t = 0;
    this.la = 0; /* combien sont arrivées */
    this.tf = 0;
    this.pops = [];
    const N = Math.min(n, !fort ? 5 : CALME ? 7 : 16),
      e = fort ? 1.05 : 0.7; /* le temps qu'elles mettent toutes à sortir */
    this.L = Array.from({ length: N }, (_, i) => {
      const p = source(i, N);
      return {
        x: p.x,
        y: p.y,
        d: 0.12 + (e * i) / N + 0.1 * rnd(i * 5.7 + n),
        T: (fort ? 1.05 : 1.35) + 0.4 * rnd(i * 3.1 + 2),
        r: fort ? 6.5 + 5 * rnd(i * 7.3 + 4) : 4.4 + 3 * rnd(i * 7.3 + 4),
        s: (i % 2 ? 1 : -1) * (14 + 34 * rnd(i * 2.3 + 1)),
        h: 34 + 46 * rnd(i * 4.9),
        fini: 0,
      };
    });
  }
  /* vrai quand tout est fini */
  maj(dt) {
    this.t += dt;
    for (const b of this.L)
      if (!b.fini && this.t >= b.d + b.T) {
        b.fini = 1;
        this.la++;
        this.pops.push({ t: 0, a: b.s });
      }
    for (const p of this.pops) p.t += dt;
    this.pops = this.pops.filter((p) => p.t < 0.5);
    if (this.la === this.L.length) this.tf += dt;
    return this.tf > (this.fort ? 2.1 : 0);
  }
  /* on quitte le niveau pendant qu'elles montent : la carte les reprend là où elles sont à l'écran */
  passe(ou) {
    for (const b of this.L) Object.assign(b, ou(b));
    this.ecran = 1;
    return this;
  }
  /* ou(p) = du monde à l'écran ; z = Zeni, à l'écran */
  dessine(c, ou, z) {
    if (this.ecran) ou = (p) => p;
    for (const b of this.L) {
      const u = (this.t - b.d) / b.T;
      if (u <= 0 || u >= 1) continue;
      const p = ou(b),
        k = u * u * (3 - 2 * u),
        v = 1 - k,
        /* elle monte d'abord tout droit, puis elle se penche vers lui */
        x1 = p.x + b.s,
        y1 = Math.min(p.y, z.y) - b.h * (p.y > z.y ? 0.5 : 1),
        o = CALME ? 0 : Math.sin(this.t * 5 + b.s) * 2.4 * Math.sin(u * PI);
      bulle(
        c,
        v * v * p.x + 2 * v * k * x1 + k * k * z.x + o,
        v * v * p.y + 2 * v * k * y1 + k * k * z.y,
        b.r * doux(u / 0.2) * lerp(1, 0.6, cl((u - 0.72) / 0.28)),
        (this.fort ? 0.72 : 0.5) * cl(u / 0.16) * cl((1 - u) / 0.16),
      );
    }
    if (this.fort) for (const p of this.pops) halo(c, z.x + p.a * 0.3, z.y - 4, 16 + 30 * p.t, "#dff6ff", 0.3 * (1 - p.t / 0.5));
  }
  /* où en est le compte, et sa lumière (seulement un gardien et la fin) */
  compte() {
    return {
      n: this.de + Math.round((this.n * this.la) / this.L.length),
      plus: this.n,
      a: this.fort ? doux((this.t - 0.2) / 0.4) * (1 - doux((this.tf - 1.5) / 0.55)) : 0,
      r: CALME ? 0 : Math.max(0, ...this.pops.map((p) => 1 - p.t / 0.3)),
    };
  }
}
/* le total de bulles : une petite bulle et son chiffre. Toujours là, discret, sur la carte ; dans un niveau, seulement quand un gardien
   s'apaise, avec ce qu'on vient de gagner. q = le compte en cours (Gain), a = sa lumière */
const totalBulles = (c, P0, a, q) => {
  if (a <= 0.01) return;
  const t = UNL() ? "∞" : String(q ? q.n : fl),
    ecrit = (s, x, y, col) => {
      c.lineWidth = 3.4;
      c.strokeStyle = "rgba(8,24,66,.5)";
      c.strokeText(s, x, y);
      c.fillStyle = col;
      c.fillText(s, x, y);
    },
    { x, y } = P0,
    a0 = c.globalAlpha;
  c.save();
  c.globalAlpha = a0 * a * 0.85;
  c.lineJoin = "round";
  c.textAlign = "right";
  c.textBaseline = "middle";
  c.font = `800 15px ${TEXTE}`;
  const w = c.measureText(t).width,
    r = 8 + (q ? 1.5 * q.r : 0);
  ecrit(t, x, y + 1, "#fff");
  rond(c, x - w - 12, y, r);
  c.fillStyle = "rgba(150,215,255,.4)";
  c.fill();
  bulle(c, x - w - 12, y, r);
  if (q && q.a > 0.01) {
    c.globalAlpha = a0 * q.a * 0.85;
    c.font = `800 12px ${TEXTE}`;
    ecrit("+" + q.plus, x, y + 18, "#ffe9a8");
  }
  c.restore();
};
/* où l'écrire : à droite, à la hauteur du bouton de pause (et à gauche du bouton de la page d'essai) */
const placeTotal = (V, u) => {
  const b = document.getElementById("avret"),
    a = document.getElementById("avtel"),
    r = b && a && b.getBoundingClientRect();
  return { x: V.R - (document.getElementById("essb") ? 92 : 18), y: r ? (r.top + r.height / 2 - a.getBoundingClientRect().top) / u : 30 };
};
