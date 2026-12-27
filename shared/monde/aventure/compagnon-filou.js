/* Filou, après l'histoire (demandé le 25 déc. 2026). À la fin (final.js, av:fn), il devient un compagnon de « Ton Zeni » : son dessin
   vient d'ici (FILOU.svg), le même que dans l'aventure. Et quand il n'est pas le compagnon choisi, il passe parfois dans le bassin :
   il marche sur le sable, dit coucou, et laisse une pelote. On la déroule du doigt, et elle rend de 10 à 30 bulles.
   Une visite au plus par jour, et pas tous les jours : c'est une surprise. La première vient dès qu'on retourne au bassin après la fin.
   av:fj = le jour de son dernier cadeau ; av:fc = le nombre de ses cadeaux. Avant la fin, rien ne parle de lui. */
const amiFilou = () => (st.get("av:fn", 0) | 0) > 0,
  jourFilou = () => {
    const d = new Date();
    return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
  };
/* peindre hors de l'aventure, dans la matière de la mer, sans rien changer à ce qu'elle était en train de peindre */
const avecLaMer = (f) => {
  const e = [SOLIDE, DEC, EV, K, CALME, ST];
  if (ST !== "lueurs") matiere("lueurs");
  [SOLIDE, DEC, EV] = [0, 0, 0];
  CALME = document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion:reduce)").matches;
  try {
    return f();
  } finally {
    [SOLIDE, DEC, EV, K, CALME] = e;
    if (e[5] !== "lueurs") matiere(e[5]);
  }
};
let _photoFilou = "";
const FILOU = {
  a: amiFilou,
  /* debout, tourné vers Zeni ; [largeur, hauteur] = son cadre, pieds en bas */
  cadre: [66, 50],
  svg() {
    if (!_photoFilou)
      avecLaMer(() => {
        const [w, h] = FILOU.cadre,
          z = 7,
          im = toile(w * z, h * z),
          c = im.getContext("2d");
        c.scale(z, z);
        K = z;
        filou(c, 33.5, h - 1.6, 0.52, { dir: -1, f: "n", regard: [-0.6, 0.1] });
        _photoFilou = im.toDataURL("image/webp", 0.92);
      });
    return `<svg viewBox="0 0 ${FILOU.cadre.join(" ")}" aria-hidden="true"><image href="${_photoFilou}" width="${FILOU.cadre[0]}" height="${FILOU.cadre[1]}"/></svg>`;
  },
};
window.FILOU = FILOU;

/* ---------- sa visite dans le bassin ---------- */
let VISITE = null;
class Visite {
  constructor(fs) {
    this.fs = fs;
    this.cv = document.createElement("canvas");
    this.cv.className = "fvc";
    this.cv.setAttribute("aria-hidden", "true");
    this.zo = document.createElement("button");
    this.zo.type = "button";
    this.zo.className = "fvz";
    this.zo.setAttribute("aria-label", T("Dérouler la pelote de Filou"));
    this.zo.hidden = true;
    this.zf = document.createElement("i");
    this.zf.className = "fvz";
    this.c = this.cv.getContext("2d");
    this.n = 10 + Math.floor(Math.random() * 21);
    this.t = this.t0 = 0;
    this.u = 0; /* laine déroulée, de 0 à 1 */
    this.fx = [];
    this.bu = [];
    this.L = [];
    this.saut = this.joie = this.rot = this.sil = 0;
    fs.append(this.cv, this.zf, this.zo);
    this.taille();
    this.x = this.W + 90 * this.s;
    const Z = this.zo;
    Z.onpointerdown = (e) => {
      if (this.et !== "pelote") return;
      e.preventDefault();
      this.d = { x: e.clientX, y: e.clientY };
      this.sil = 0;
      try {
        Z.setPointerCapture(e.pointerId);
      } catch (x) {}
      sfx(440, 0.12);
    };
    Z.onpointermove = (e) => {
      if (!this.d) return;
      const x = e.clientX,
        y = e.clientY;
      this.tire(Math.hypot(x - this.d.x, y - this.d.y));
      this.d = { x, y };
    };
    Z.onpointerup = Z.onpointercancel = () => (this.d = null);
    /* au clavier, ou avec un lecteur d'écran : elle se déroule toute seule */
    Z.onclick = (e) => e.detail === 0 && this.et === "pelote" && (this.seule = 1);
    this.zf.onclick = () => {
      if (this.saut > 0) return;
      this.saut = 1;
      this.joie = 1.4;
      sfx(620, 0.14);
    };
    this.et = "entre";
    let q = 0;
    const im = (t) => {
      if (VISITE !== this) return;
      const dt = Math.min(0.05, (t - (q || t)) / 1000);
      q = t;
      if (!this.reste()) return this.fin();
      this.maj(dt);
      if (VISITE === this) this.dessine();
      requestAnimationFrame(im);
    };
    requestAnimationFrame(im);
  }
  taille() {
    const W = (this.W = innerWidth),
      H = (this.H = innerHeight),
      p = Math.min(2, devicePixelRatio || 1);
    this.p = p;
    this.cv.width = W * p;
    this.cv.height = H * p;
    this.s = cl(Math.min(W, H * 0.62) / 412, 0.78, 1.35) * 0.92;
    /* il marche sur le sable, juste au-dessus de la barre */
    let b = H - 150;
    for (const e of this.fs.querySelectorAll(".aqbar")) {
      const r = e.getBoundingClientRect();
      if (r.height) b = Math.min(b, r.top);
    }
    this.sol = b - 18;
    this.xa = W * 0.68;
    this.xp = W * 0.34;
  }
  /* on a quitté le bassin, ou on y fait autre chose */
  reste() {
    if (!this.fs.isConnected) {
      /* le bassin a été redessiné : on y remonte */
      const f = document.querySelector(".aqfs");
      if (!f) return false;
      this.fs = f;
      f.append(this.cv, this.zf, this.zo);
    }
    if (this.W !== innerWidth || this.H !== innerHeight) this.taille();
    return libreFilou(this.fs);
  }
  fin() {
    if (VISITE === this) VISITE = null;
    this.cv.remove();
    this.zo.remove();
    this.zf.remove();
  }
  va(et) {
    this.et = et;
    this.t = this.t0 = 0;
  }
  tire(l) {
    if (this.et !== "pelote") return;
    /* une grande boucle ou de petits tours : c'est la longueur tirée qui compte */
    this.u = Math.min(1, this.u + Math.min(l, 90) / (1500 * this.s));
    this.rot -= l * 0.022;
  }
  donne() {
    const n = this.n,
      j = jourFilou();
    st.set("av:fj", Math.max(j, st.get("av:fj", 0) | 0));
    st.set("av:fc", (st.get("av:fc", 0) | 0) + 1);
    if (!UNL()) {
      fl += n;
      st.set("fl", fl);
    }
    vib([12, 40, 18]);
  }
  maj(dt) {
    const s = this.s,
      passe = (x) => this.t0 < x && this.t >= x,
      R0 = 27 * s;
    this.t0 = this.t;
    this.t += dt;
    this.saut = Math.max(0, this.saut - dt / 0.55);
    this.joie = Math.max(0, this.joie - dt);
    this.marche = 0;
    this.dit = Math.max(0, (this.dit || 0) - dt);
    const T1 = this.t;
    if (this.et === "entre") {
      const u = cl(T1 / 3.4);
      this.x = lerp(this.W + 90 * s, this.xa, 1 - (1 - u) ** 1.5);
      this.marche = u < 1 ? 1 - u * 0.5 : 0;
      this.main = 1;
      if (CALME || T1 > 3.7) {
        this.x = this.xa;
        this.va("lance");
      }
    } else if (this.et === "lance") {
      /* il la lâche : elle fait deux rebonds, et roule jusqu'au milieu */
      const a = { x: this.x - 47 * s, y: this.sol - 84 * s },
        u = cl(T1 / 1.25);
      this.main = 0;
      const h = u < 0.5 ? lerp(a.y, this.sol - R0, (u / 0.5) ** 2) : this.sol - R0 - Math.abs(Math.sin((u - 0.5) * TAU)) * 34 * s * (1 - u) * 1.6;
      this.b = { x: lerp(a.x, this.xp, 1 - (1 - u) ** 1.7), y: h };
      this.rot = -u * 7;
      if (passe(0.63) || passe(1.02)) sfx(230, 0.12);
      if (passe(1.3)) {
        this.dit = 3.4;
        this.salue = 1;
        this.joie = 3;
        sfx(520, 0.16);
        setTimeout(() => sfx(700, 0.2), 130);
      }
      if (T1 > 1.6) {
        const e = { x: this.b.x - 34 * s, y: this.b.y - 46 * s };
        this.L = Array.from({ length: 14 }, (_, i) => ({ x: lerp(this.b.x, e.x, i / 13), y: lerp(this.b.y - R0 * 0.6, e.y, i / 13) }));
        this.va("pelote");
      }
    } else if (this.et === "pelote") {
      this.sil += dt;
      if (this.seule) this.tire(420 * dt * s);
      if (this.d) this.sil = 0;
      this.salue = this.sil < 3 && T1 < 3 ? 1 : this.sil % 7 > 5.6 ? 1 : 0;
      this.corde(dt, R0);
      const k = Math.floor(this.u * this.n);
      while (this.bu.length < k) {
        const i = this.bu.length,
          a = -PI / 2 + (rnd(i + this.n) - 0.5) * 2.4;
        this.bu.push({
          x: this.b.x,
          y: this.b.y,
          vx: Math.cos(a) * 130 * s,
          vy: Math.sin(a) * 170 * s,
          r: (7 + 7 * rnd(i + 3)) * s,
          i,
          a: rnd(i) * 9,
          d: 0,
        });
        sfx(560 + 34 * (i % 9), 0.09);
      }
      if (this.u >= 1) {
        this.donne();
        this.va("vole");
        this.joie = 9;
        this.saut = 1;
        this.zo.hidden = true;
        this.d = null;
      } else if (this.sil > 45) {
        /* pas maintenant : il la reprend, et repassera plus tard */
        REPORT = Date.now() + 6e5;
        this.va("reprend");
      }
    } else if (this.et === "vole") {
      this.corde(dt, R0);
      const p = document.querySelector(".aqfs .chip"),
        r = p && p.getBoundingClientRect(),
        bx = r ? r.left + 18 : this.W - 40,
        by = r ? r.top + r.height / 2 : 34;
      let reste = 0;
      for (const o of this.bu) {
        const u = cl((T1 - 0.5 - o.i * 0.055) / 0.8);
        if (u <= 0) {
          reste++;
          continue;
        }
        if (o.x0 === undefined) [o.x0, o.y0] = [o.x, o.y];
        const k = u * u * (3 - 2 * u);
        o.x = lerp(o.x0, bx, k) + Math.sin(u * PI) * 46 * (o.i % 2 ? 1 : -1);
        o.y = lerp(o.y0, by, k);
        o.d = u;
        if (u >= 1 && !o.fini) {
          o.fini = 1;
          if (o.i % 3 === 0) sfx(640 + 22 * o.i, 0.07);
        }
        if (u < 1) reste++;
      }
      if (T1 > 1.6 && !reste && !this.dite) {
        this.dite = 1;
        chip();
        this.mot = T("{n} bulles pour toi !", { n: this.n });
        this.dit = 3.4;
      }
      if (this.saut <= 0 && T1 < 2.2) this.saut = 1;
      if (this.dite && this.dit <= 0) {
        this.b = null;
        this.L = [];
        this.va("part");
      }
    } else if (this.et === "reprend") {
      const u = cl(T1 / 0.9);
      this.b.x = lerp(this.b.x, this.x - 47 * s, u * 0.2);
      this.b.y = this.sol - R0 - Math.sin(u * PI) * 40 * s;
      this.zo.hidden = true;
      if (u >= 1) {
        this.main = 1;
        this.b = null;
        this.L = [];
        this.va("part");
      }
    } else {
      /* il traverse, et sort de l'autre côté */
      const v = Math.min(1, T1 / 0.7);
      this.marche = v;
      this.x -= 120 * s * v * dt * (this.main ? 1 : 1.15);
      this.salue = 0;
      if (T1 > 0.3 && T1 < 2) this.salue = 1;
      if (CALME) this.pale = cl(1 - T1 / 0.8);
      if (this.x < -110 * s || (CALME && T1 > 0.9)) this.fin();
    }
    /* les bulles sorties flottent un moment au-dessus */
    if (this.et === "pelote" || this.et === "vole")
      for (const o of this.bu) {
        if (o.x0 !== undefined) continue;
        const cx = this.b.x + Math.sin(o.a + o.i) * 74 * s,
          cy = this.sol - (150 + 70 * rnd(o.i + 9)) * s + Math.sin(this.t * 1.3 + o.a) * 9;
        o.vx += (cx - o.x) * 5 * dt;
        o.vy += (cy - o.y) * 5 * dt;
        o.vx *= Math.exp(-2.6 * dt);
        o.vy *= Math.exp(-2.6 * dt);
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.v = Math.min(1, (o.v || 0) + dt / 0.25);
      }
    /* les zones à toucher suivent ce qu'on voit */
    const z = this.zo,
      e = this.L[this.L.length - 1];
    if (this.et === "pelote" && !this.d && e) {
      const x0 = Math.min(this.b.x, e.x) - 46,
        y0 = Math.min(this.b.y, e.y) - 46;
      z.hidden = false;
      z.style.cssText = `left:${x0}px;top:${y0}px;width:${Math.abs(this.b.x - e.x) + 92}px;height:${Math.abs(this.b.y - e.y) + 92}px`;
    }
    this.zf.style.cssText = `left:${this.x - 46 * s}px;top:${this.sol - 84 * s}px;width:${100 * s}px;height:${84 * s}px`;
  }
  /* le brin : il part de la pelote, passe là où le doigt est passé, et retombe quand on le lâche */
  corde(dt, R0) {
    const L = this.L,
      s = this.s,
      n = L.length - 1;
    if (n < 2) return;
    const r = lerp(R0, 5 * s, this.u),
      e = L[n];
    this.b.y = this.sol - r;
    if (this.d) {
      e.x = vers(e.x, this.d.x, 22, dt);
      e.y = vers(e.y, this.d.y, 22, dt);
      /* elle roule un peu vers la main */
      this.b.x = cl(this.b.x + cl(e.x - this.b.x, -1, 1) * 26 * s * dt, 40 * s, this.xa - 78 * s);
    } else if (this.et === "vole" || this.sil > 0.2) e.y = Math.min(this.sol - 3, e.y + (this.u > 0.02 ? 120 * s * dt : 0));
    L[0].x = this.b.x - r * 0.3;
    L[0].y = this.b.y - r * 0.8;
    const lg = lerp(5, 15, cl(this.u * 3)) * s;
    for (let k = 0; k < 7; k++) {
      for (let i = 1; i < n; i++) {
        const a = L[i - 1],
          b = L[i + 1],
          q = L[i];
        q.x += ((a.x + b.x) / 2 - q.x) * 0.3;
        q.y += ((a.y + b.y) / 2 - q.y) * 0.3 + (this.u > 0.02 ? lg * 0.05 : 0);
        q.y = Math.min(q.y, this.sol - 2);
      }
    }
  }
  dessine() {
    const { c, p, W, H, s } = this;
    c.setTransform(p, 0, 0, p, 0, 0);
    c.clearRect(0, 0, W, H);
    avecLaMer(() => {
      K = p;
      const t = performance.now() / 1000,
        R0 = 27 * s;
      c.globalAlpha = this.pale ?? (CALME && this.et === "lance" ? cl(this.t / 0.4) : 1);
      /* leur ombre sur le sable */
      const ombre = (x, w, a) => {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
        g.addColorStop(0, `rgba(6,20,54,${a})`);
        g.addColorStop(1, "rgba(6,20,54,0)");
        c.save();
        c.translate(x, this.sol + 3 * s);
        c.scale(1, 0.2);
        c.fillStyle = g;
        rond(c, 0, 0, w);
        c.fill();
        c.restore();
      };
      const sa = Math.sin(cl(this.saut) * PI) * 26 * s;
      ombre(this.x + 6 * s, 62 * s, 0.42 * (1 - (sa / (26 * s)) * 0.5));
      if (this.b && this.u < 1) ombre(this.b.x, lerp(R0, 5, this.u) * 1.5, 0.36);
      filou(c, this.x, this.sol, s, {
        t,
        marche: this.marche || 0,
        saut: sa,
        f: this.joie > 0 ? "rit" : "n",
        bras: this.main || this.salue || this.et === "vole" ? 1 : 0.15,
        salue: this.salue && !this.main ? 1 : 0,
        boule: this.main ? 27 : 0,
        regard: this.et === "pelote" || this.et === "vole" ? [-0.75, 0.3] : [-0.5, 0.15],
      });
      if (this.b) {
        const r = lerp(R0, 5 * s, this.u),
          L = this.L,
          n = L.length - 1;
        if (n > 2) {
          c.save();
          if (this.et === "vole") c.globalAlpha *= cl(1.6 - this.t);
          long(
            c,
            (d) => {
              c.moveTo(L[0].x, L[0].y + d);
              for (let i = 1; i < n; i++) c.quadraticCurveTo(L[i].x, L[i].y + d, (L[i].x + L[i + 1].x) / 2, (L[i].y + L[i + 1].y) / 2 + d);
              c.lineTo(L[n].x, L[n].y + d);
            },
            LAINES[0],
            5 * s,
          );
          c.restore();
        }
        if (this.u < 1) {
          /* elle s'éclaire du dedans à mesure qu'elle s'ouvre */
          halo(c, this.b.x, this.b.y, r * 2.4 + 16 * s, "#fff0c0", 0.25 + 0.5 * this.u);
          boule(c, this.b.x, this.b.y, r, 0, this.rot);
        }
        /* la main montre quoi tirer, tant qu'on n'y touche pas */
        if (this.et === "pelote" && !this.d && this.sil > 1.2 && n > 2) {
          const k = ((this.sil - 1.2) % 2.4) / 2.4,
            e = L[n],
            m = doux(cl((k - 0.25) / 0.5));
          doigt(c, e.x - 62 * s * m, e.y - 58 * s * m, k > 0.18 && k < 0.8 ? 1 : 0, cl(k * 8) * cl((1 - k) * 8) * 0.95);
        }
      }
      for (const o of this.bu) if (o.d < 1) bulleF(c, o.x, o.y, o.r * lerp(1, 0.6, o.d) * (o.v || 0));
      if (this.dit > 0) {
        const a = cl(this.dit / 0.3) * cl((3.4 - this.dit) / 0.25),
          m = this.mot || T("Coucou !"),
          x = this.x - 30 * s,
          y = this.sol - 122 * s;
        c.save();
        c.globalAlpha *= a;
        c.translate(x, y + (1 - cl((3.4 - this.dit) / 0.25)) * 8);
        c.font = `800 ${Math.round(17 * s)}px ${TEXTE}`;
        const w = c.measureText(m).width / 2 + 15 * s,
          h = 18 * s;
        c.beginPath();
        c.roundRect ? c.roundRect(-w, -h, w * 2, h * 2, h) : c.rect(-w, -h, w * 2, h * 2);
        c.fillStyle = "#fffaf0";
        c.fill();
        c.beginPath();
        c.moveTo(4 * s, h - 3);
        c.quadraticCurveTo(8 * s, h + 9 * s, 17 * s, h + 12 * s);
        c.quadraticCurveTo(17 * s, h + 5 * s, 18 * s, h - 3);
        c.fill();
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = "#4e2410";
        c.fillText(m, 0, 1);
        c.restore();
      }
    });
  }
}
/* une bulle de Calmos : l'eau, un bord clair, un reflet */
function bulleF(c, x, y, r) {
  if (r < 1) return;
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, "rgba(255,255,255,.75)");
  g.addColorStop(0.45, "rgba(176,224,255,.42)");
  g.addColorStop(1, "rgba(96,178,240,.72)");
  rond(c, x, y, r);
  c.fillStyle = g;
  c.fill();
  c.lineWidth = Math.max(1, r * 0.11);
  c.strokeStyle = "rgba(235,250,255,.92)";
  c.stroke();
  rond(c, x - r * 0.36, y - r * 0.4, r * 0.2);
  c.fillStyle = "#fff";
  c.fill();
}
/* quand il peut venir : le bassin est ouvert, propre, et on n'y fait rien d'autre */
const libreFilou = (fs) =>
  !!fs &&
  !document.hidden &&
  !fs.classList.contains("gdn") &&
  !fs.querySelector("#aqstw,.tank.ed,.ddsel,.aqsh.open") &&
  !document.body.classList.contains("aqovw") &&
  !document.querySelector("dialog[open],.apmsfr,#zjo,#aqrb");
let REPORT = 0,
  depuisF = 0;
const chanceFilou = (j) => ((st.get("av:fc", 0) | 0) < 1 ? 4 : rnd(j * 0.73 + 2) < 0.55 ? 9 + 16 * rnd(j * 0.31) : 0);
FILOU.visite = () => {
  const fs = document.querySelector(".aqfs");
  if (VISITE || !libreFilou(fs)) return false;
  VISITE = new Visite(fs);
  return true;
};
setInterval(() => {
  const fs = document.querySelector(".aqfs");
  if (!fs) return void (depuisF = 0);
  if (VISITE || !ouverte() || !amiFilou() || ZJ.look().k === "filou" || !libreFilou(fs)) return void (depuisF = Date.now());
  const n = Date.now(),
    j = jourFilou(),
    a = chanceFilou(j);
  if (!depuisF) depuisF = n;
  if (!a || n < REPORT || (st.get("av:fj", 0) | 0) >= j) return;
  if (n - depuisF > a * 1000) FILOU.visite();
}, 1500);
