/* Aventure, l'écran : le choix des histoires (avec la barre du bas), la carte, les niveaux et la pause (en plein écran).
   - #av est posé dans #app par dayScreen(). La grande toile de la carte vit dans la carte de l'histoire pendant le choix ; quand
     on la touche, elle passe au premier plan sans que l'image bouge et grandit jusqu'à remplir l'écran. La barre du bas s'en va
     (data-av sur #nav), et revient quand on remonte choisir.
   - et = où on en est : « choix », « mer » (la carte), « niv » (un niveau).
   - Un petit bouton en haut à gauche : flèche sur la carte, pause dans un niveau. Le Retour du téléphone fait la même chose.
   - #avmer empile les couches : l'eau (mer.js), les décors déjà peints, la toile du niveau, et celle de la carte tout en haut.
     Pendant un passage, la carte porte Zeni et l'étoile d'un monde à l'autre : il n'y en a jamais deux.
   - Progrès : av:z = le tour x 1000 + les niveaux réussis (sauvé dès qu'un niveau est réussi). « Recommencer l'histoire »
     commence un tour de plus : le nombre grandit toujours, et la synchro (qui garde le plus grand) ne ramène jamais l'ancien.
     av:vu = le nombre de fois où l'introduction a été jouée, av:m = le plus loin où on est allé : une histoire ouverte le reste.
   L'histoire s'ouvre toute seule à OUVRE_LE (demandé le 27 déc. : le lundi 28 déc. 2026 à 10 h, heure de Toronto). Avant, l'écran
   d'avant reste (reconstruction.js) et rien ne l'annonce ; annonce.js suit l'heure quand l'app est déjà ouverte.
   OUVERTE = false referme l'histoire sans rien perdre. La page d'essai l'ouvre toujours, avec window.__aventureEssai.
   L'histoire de Noël garde son propre écran. */
const OUVERTE = true;
const OUVRE_LE = Date.UTC(2026, 11, 28, 15);
const ouverte = () => (OUVERTE && Date.now() >= OUVRE_LE) || !!window.__aventureEssai;
Object.defineProperty(window, "HISTOIRE_OUVERTE", { get: ouverte }); /* la visite guidée (ui/debut.js) en parle autrement */
const el = (i) => document.getElementById(i);
const VERSN = (k) => suite(NIVEAUX.slice(k - (k % 10), k - (k % 10) + 10));
const TOUR = 1000,
  lisZ = () => {
    const v = st.get("av:z", 0) | 0;
    return { tour: Math.floor(v / TOUR), n: Math.min(TOTAL, v % TOUR) };
  };
let DEPART = -1; /* la page d'essai : partir d'un niveau sans toucher au progrès */
let S = null; /* l'aventure en cours, tant que son écran est là */

/* change un texte sur place : la balise garde toujours son texte, jamais vide */
const ecris = (e, t) => {
  if (e.firstChild.data !== t) e.firstChild.data = t || " ";
};
function montre(e, t, ms, top, petit) {
  if (!e) return;
  e.style.top = top || "";
  ecris(e.firstElementChild, t);
  if (e.children[1]) ecris(e.children[1], petit);
  e.classList.add("avon");
  clearTimeout(e._t);
  e._t = setTimeout(() => e.classList.remove("avon"), ms);
}
const arc = (a, b, t, l, droit) => {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * ((a.x + b.x) / 2 + l) + t * t * b.x,
    y: droit ? lerp(a.y, b.y, t) : u * u * a.y + u * t * (a.y + b.y) + t * t * b.y,
  };
};

/* l'eau d'un passage : celle de la carte devient celle du niveau */
const entreDeux = (a, b, f) => {
  const pal = {};
  for (const q in b.pal) pal[q] = mix(a.pal[q], b.pal[q], f);
  return {
    ...a,
    pal,
    S: { x: lerp(a.S.x, b.S.x, f), y: lerp(a.S.y, b.S.y, f) },
    fond: lerp(a.fond, b.fond, f),
    surf: a.surf && { ...a.surf, n: a.surf.n * (1 - f) },
    L: [...a.L.map((q) => ({ ...q, a: q.a * (1 - f) })), ...b.L.map((q) => ({ ...q, a: q.a * f }))],
  };
};

class Aventure {
  constructor() {
    this.r0 = el("av");
    this.tel = el("avtel");
    this.mer = el("avmer");
    this.cv = el("avniv");
    Object.assign(this, lisZ());
    /* la = le niveau où en est ce voyage. Toucher une fleur le ramène là, et tout continue depuis elle ; le progrès (n) ne recule jamais */
    this.la = DEPART < 0 ? this.n : Math.min(this.n, DEPART);
    DEPART = -1;
    this.loin = Math.max(this.n, st.get("av:m", 0) | 0);
    this.vu = (st.get("av:vu", 0) | 0) > this.tour || this.n > 0;
    this.et = "choix";
    this.k = 0; /* 0 : la carte est dans la page, 1 : elle remplit l'écran */
    this.vit = 1;
    this.fondu = 1;
    this.arrets = [];
    this.mots = []; /* les phrases qui attendent */
    this.mot1 = null; /* celle qu'on lit */
    this.liste();
    this.eau = new Mer(this.mer.querySelector(".aveau"));
    this.carte = new Carte(this.mer.querySelector(".avhaut"), { fin: FINES[Finesse.n].f, n: this.n, rg: this.la, lieu: this.mer });
    this.carte.V.eco = FINES[Finesse.n].eco;
    this.niv = null;
    this.gestes();
    this.cadre();
  }
  liste() {
    el("avpage").innerHTML = pageAccueil(this.n, this.vu, this.loin);
  }
  /* tout ce qui dépend de la taille de l'écran, pendant le choix */
  cadre() {
    this.sortie();
    this.mesure();
    this.eau.taille(this.W, this.H, FINES[Finesse.n].eco);
    this.vise();
    this.range();
    fondAccueil(el("avfond"), this.W, this.H);
    petitesImages(el("avpage"));
    this.sale = 1;
  }
  taille() {
    const f = FINES[Finesse.n].f;
    if (this.et === "choix" && !this.carte.occupe) this.sortie();
    this.carte.o.fin = f;
    this.carte.taille();
    this.oublie();
    if (this.niv) {
      this.niv.o.fin = f;
      if (this.niv.taille() && this.et === "niv" && !this.niv.fini) ((this.niv.H0 = 0), this.reprend());
    }
    this.mesure();
    this.eau.taille(this.W, this.H, FINES[Finesse.n].eco);
    if (this.et === "choix" && !this.carte.occupe) this.cadre();
    else if (this.et === "mer" && !this.carte.occupe) this.carte.cam = { x: 200, y: this.carte.pour(this.carte.rg), z: 1 };
    this.kv = -1;
    this.sale = 1;
  }
  /* où se trouve la grande carte sur l'écran */
  mesure() {
    const a = this.tel.getBoundingClientRect(),
      b = (el("avgr") || this.tel).getBoundingClientRect();
    this.r = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
    this.W = a.width;
    this.H = a.height;
  }
  /* la toile entre dans la carte du choix (elle défile avec la page), puis en sort */
  range() {
    const m = this.mer,
      g = el("avgr");
    if (!g || m.parentNode === g) return;
    this.mesure();
    g.prepend(m);
    Object.assign(m.style, { clipPath: "none", left: -this.r.x + "px", top: -this.r.y + "px", width: this.W + "px", height: this.H + "px" });
    el("avcadre").style.display = "none";
  }
  sortie() {
    const m = this.mer;
    if (m.parentNode === this.tel) return;
    const y = this.r.y;
    this.mesure();
    this.tel.prepend(m);
    Object.assign(m.style, { left: "", top: "", width: "", height: "" });
    this.carte.cam.y -= (this.r.y - y) / this.carte.u;
    this.kv = -1;
  }
  /* dans la page, on voit Zeni là où il est rendu ; la toute première fois, il flotte encore à la surface, sous son étoile */
  vise() {
    const C = this.carte,
      u = C.u,
      milieu = (q) => (this.r.y + this.r.h * q) / u - C.H0 / 2,
      x = 200 + (this.W / 2 - this.r.x - this.r.w / 2) / u; /* sur un écran large, la carte n'est pas au milieu */
    this.haut = !this.vu;
    if (C.duo) {
      C.cam = { x, y: EAU0 - milieu(0.62), z: 1 };
      C.pose();
    } else if (this.haut) {
      C.cam = { x, y: EAU0 - milieu(0.46), z: 1 };
      C.sp = { x: 268, y: EAU0 - (this.r.h * 0.27) / u };
      C.zp = { x: 168, y: EAU0 - 6, r: 0.06 };
    } else C.cam = { x, y: PTS[Math.min(TOTAL - 1, C.rg)].y - 14 - milieu(0.4), z: 1 };
  }
  etat(e) {
    const a = this.et;
    this.et = this.r0.dataset.e = e;
    this.carte.libre = e === "mer";
    if ((a === "choix") !== (e === "choix")) plein(e !== "choix");
  }

  /* ---------- les phrases du conte ----------
     Une à la fois. Chacune reste le temps de la lire (outils.js, lire), et la suivante attend son tour. Leur temps est celui du jeu : en
     pause, il s'arrête. aide = une consigne : la suite du conte peut la remplacer */
  phrase(t, o = {}) {
    const q = { t, top: o.top || "", dr: o.dr || 0, r: o.d || lire(t), aide: o.aide ? 1 : 0 },
      p = this.mot1;
    if (p && p.aide && q.aide && p.t === t) return void (p.r = q.r);
    this.mots = this.mots.filter((m) => !m.aide);
    if (p && p.r > 0 && (!p.aide || q.aide)) return void this.mots.push(q);
    if (p) this.mots.unshift(q);
    else return this.ecritMot(q);
    this.efface();
  }
  ecritMot(q) {
    const e = el("avconte");
    this.mot1 = q;
    e.style.top = q.top;
    e.style.right = q.dr ? q.dr + "px" : "";
    ecris(
      e.firstElementChild,
      q.t
        .replace(/ ([!?:;»])/g, "\u00a0$1")
        .replace(/« /g, "«\u00a0")
        .replace(/(\S)-(\S)/g, "$1-\u2060$2"),
    ); /* « Aide-le » reste d'un seul morceau, et « ! » ne passe jamais seul à la ligne */
    e.classList.add("avon");
  }
  /* elle s'éteint avant que la suivante s'allume : à l'image, on ne voit jamais deux textes se remplacer d'un coup */
  efface() {
    el("avconte").classList.remove("avon");
    this.mot1 = { t: "", r: 0, vide: 0.42 };
  }
  lit(dt) {
    const p = this.mot1;
    if (!p) return;
    if (p.vide !== undefined) {
      if ((p.vide -= dt) > 0) return;
      this.mot1 = null;
      if (this.mots.length) this.ecritMot(this.mots.shift());
    } else if ((p.r -= dt) <= 0) this.efface();
  }
  reste() {
    return (this.mot1 ? Math.max(0, this.mot1.r) : 0) + this.mots.reduce((s, m) => s + m.r + 0.4, 0);
  }
  tais() {
    this.mots = [];
    if (this.mot1 && this.mot1.vide === undefined) this.efface();
  }
  /* ---------- à chaque image ---------- */
  maj(dt) {
    this.vit = vers(this.vit, this.arret ? 0 : 1, this.arret ? 5 : 7, dt);
    if (this.vit < 0.012 && this.arret) this.vit = 0;
    dt *= this.vit;
    this.lit(dt);
    const C = this.carte;
    if (this.et !== "niv" || this.fondu < 1) C.maj(dt);
    if (this.niv) {
      const g = this.et === "niv" && !this.arret && this.niv.g,
        q = this.niv.niv[this.niv.i];
      if (g && !g.gagne && !q.muet) BTPS.tic("av:" + (q.k + 1), dt); /* le temps joué (gains.js) ; l'adieu n'est pas un jeu */
      this.niv.maj(dt);
      this.descente(dt);
    }
    /* le bord de la carte grandit jusqu'à remplir l'écran */
    const k = this.k;
    if (this.kv !== k && this.mer.parentNode === this.tel) {
      this.kv = k;
      const r = this.r,
        q = 1 - k,
        f = el("avcadre").style;
      this.mer.style.clipPath =
        k >= 1 ? "none" : `inset(${r.y * q}px ${(this.W - r.x - r.w) * q}px ${(this.H - r.y - r.h) * q}px ${r.x * q}px round ${19 * q + 12 * k}px)`;
      f.left = r.x * q + "px";
      f.top = r.y * q + "px";
      f.width = lerp(r.w, this.W, k) + "px";
      f.height = lerp(r.h, this.H, k) + "px";
      f.opacity = cl(1 - k * 1.6);
      f.display = k >= 1 ? "none" : "";
    }
    const va = this.et === "mer" && !C.occupe && !this.attend;
    if (va !== this.va) {
      this.va = va;
      el("avgo").classList.toggle("avon", va);
      if (va) this.bouton();
    }
  }
  /* la musique suit la descente ; devant le gardien, elle se tend, puis se relâche à chaque phase gagnée */
  descente(dt) {
    const N = this.niv,
      g = N.g,
      k = N.niv[N.i].k;
    Son.prof = vers(Son.prof, cl((k % 10) / 9), 0.6, dt);
    if (g && g.tend !== undefined) return Son.tension(g.tend); /* on approche du dernier gardien : la musique se tend déjà un peu */
    if (!g || !NIVEAUX[k] || !NIVEAUX[k].gardien || N.niv[N.i].muet) return Son.tension(0);
    if (g.gagne) return;
    /* « temps:étape » : le battement retombe un peu à chaque étape, beaucoup à chaque temps, puis remonte moins haut */
    const [ph, et] = (g.phase || "0:0").split(":");
    if (ph + et !== this.ph) {
      if (this.ph !== undefined) Son.detend(ph === this.ph[0] ? 0.6 : 0.35);
      this.ph = ph + et;
    }
    Son.tension(0.2 + 0.8 * (g.monte || 0));
  }
  dessine() {
    if (this.vit === 0 && !this.sale) return;
    this.sale = 0;
    const C = this.carte,
      N = this.niv,
      f = N ? doux(this.fondu) : 0,
      carte = this.et !== "niv" || f < 1;
    if (N) {
      if (N.op !== f) N.voir(f);
      if (f > 0) N.dessine(carte);
    }
    if (carte) C.dessine(this.k === 0 ? this.r : null, f);
    if (carte || !N.tout) this.eau.peins(!carte ? N.mer : f > 0 ? entreDeux(C.mer, N.mer, f) : C.mer, carte ? C : N);
  }
  /* ce qui servira bientôt se peint d'avance, quelques coups de pinceau par image, pendant que rien ne presse : l'introduction
     prépare le niveau 1, la carte prépare le niveau proposé, un niveau prépare le suivant */
  prepare() {
    const C = this.carte;
    if (this.niv) {
      const N = this.niv;
      if (this.et !== "niv" || N.gl || N.fini || this.arret) this.pose0 = N.t;
      else if (N.t - (this.pose0 || 0) > 0.7) N.prepare(6);
      return;
    }
    if (this.et !== "mer" || this.attend || (C.occupe && !this.introduit) || !C.prepare(6)) return void (this.finit && C.prepare(6));
    const k = C.sel >= 0 ? C.sel : this.la;
    if (k >= JOUABLES || this.pret1(k).prepare(6)) C.loin();
  }
  /* le niveau k, prêt à montrer ou en train de se préparer */
  pret1(k, i) {
    const p = this.pr;
    if (p && p.k === k) return p.N;
    this.oublie();
    const L = VERSN(k);
    let N = null;
    N = new Plongeon(this.cv, {
      fin: FINES[Finesse.n].f,
      lieu: this.mer,
      i: i ?? L.indexOf(NIVEAUX[k]),
      niveaux: L,
      onNiveau: (i, q, ph) => N && this.niv === N && this.dit(i, q, ph),
      onMot: (m, g) => (
        (this.lue = m),
        this.phrase(m, { top: g.motY || g.motH, dr: g.motD ? g.motD * N.u : 0, d: g.gagne && g.lu ? lireLecon(m) : 0, aide: !g.motY })
      ),
      reste: () => (S === this ? this.reste() : 0),
      onFin: () => (N.niv[N.i].muet ? this.finale() : setTimeout(() => S === this && this.niv === N && this.sort(1), 500)),
    });
    N.V.eco = FINES[Finesse.n].eco;
    N.voir(0);
    this.pr = { k, N };
    return N;
  }
  oublie(sauf) {
    if (this.pr) this.pr.N.ferme(sauf);
    this.pr = null;
  }
  bouton() {
    const s = this.carte.sel,
      b = el("avgo"),
      re = s >= 0 && s < this.n,
      k = s >= 0 ? s : this.la,
      fin = k >= JOUABLES && k < TOTAL;
    b.classList.toggle("avbt", fin);
    if (k >= TOTAL) {
      /* tout est réussi : il reste la fin de l'histoire, à voir ou à revoir */
      ecris(b.firstElementChild, finVue() ? T("Revivre") : T("Continuer"));
      return ecris(b.lastElementChild, T("la fin de l’histoire"));
    }
    ecris(b.firstElementChild, re ? T("Rejouer") : this.n ? T("Continuer") : T("Commencer"));
    ecris(b.lastElementChild, fin ? T("La suite arrive bientôt") : re ? T("à partir du niveau {n}", { n: k + 1 }) : T("niveau {n}", { n: k + 1 }));
  }

  /* ---------- du choix à la mer ---------- */
  /* toucher l'histoire : sa carte s'ouvre en grand, la barre s'en va, et on arrive près de Zeni */
  plonge() {
    if (this.et !== "choix" || this.k > 0) return;
    const C = this.carte;
    Son.init();
    Son.seule(0);
    this.sortie();
    this.etat("mer");
    if (!this.vu) return this.intro();
    Son.ploc();
    const x0 = C.cam.x,
      c0 = C.cam.y,
      c1 = C.duo ? camHaut(C.H0) : C.pour(C.rg),
      z0 = { ...C.zp };
    C.hum = "ok";
    C.anime(0.95, (k) => {
      this.k = doux(k);
      C.cam.x = lerp(x0, 200, this.k);
    });
    C.anime(
      1.35,
      (k) => {
        C.cam.y = lerp(c0, c1, doux(k));
        C.zp.y = z0.y - Math.sin(k * PI) * 22;
      },
      () => {
        C.hum = "";
        C.pose();
      },
    );
  }
  /* le tout premier départ : le ciel du soir, l'étoile qui tombe, Zeni qui la suit, et on arrive droit dans le premier niveau */
  intro() {
    const C = this.carte,
      x0 = C.cam.x,
      c0 = C.cam.y,
      H = C.H0,
      cs = EAU0 - H * 0.2,
      s0 = { ...C.sp },
      z0 = { ...C.zp },
      q = C.repos(0),
      pl = { x: 262, y: EAU0 + 34 },
      y1 = C.pour(0),
      h1 = { x: 292, y: cs - H * 0.36 },
      ici = () => S === this && this.introduit,
      dit = (t) => ici() && this.phrase(t, { top: "34%" });
    this.introduit = 1;
    this.haut = false;
    this.vu = true;
    st.set("av:vu", this.tour + 1);
    C.t0i = C.t;
    this.r0.dataset.intro = 1;
    /* 1. la carte s'ouvre, l'étoile monte briller tout en haut */
    C.anime(
      CALME ? 0.4 : 1.7,
      (k) => {
        this.k = doux(k / 0.6);
        C.cam.x = lerp(x0, 200, this.k);
        C.cam.y = lerp(c0, cs, doux(k));
        C.sp = { x: lerp(s0.x, h1.x, doux(k)), y: lerp(s0.y, h1.y, doux(k)) };
        C.hum = "n";
      },
      () => {
        if (!ici()) return;
        dit(T("Un soir, une étoile est tombée dans la mer."));
        let plouf = 0;
        /* 2. elle tombe, en laissant une traînée ; Zeni la regarde passer */
        C.anime(
          CALME ? 0.6 : 2.5,
          (k) => {
            const t = cl((k - 0.3) / 0.62),
              u = t * t;
            C.sp = arc(h1, pl, u, 34, 1);
            if (k > 0.3 && u < 1) for (let i = 0; i < 2; i++) C.traine();
            C.hum = k > 0.42 ? "oh" : "n";
            C.zp.y = z0.y - (u > 0.9 ? Math.sin(cl((k - 0.88) / 0.12) * PI) * 7 : 0);
            if (!plouf && C.sp.y > EAU0) {
              plouf = 1;
              C.gerbe = { x: C.sp.x, t: 0 };
              Son.ploc();
              Son.note(4, 0.08, 2);
            }
          },
          () => {
            if (!ici()) return;
            dit(T("Zeni l’a suivie."));
            this.r0.dataset.intro = 2;
            const s1 = { ...C.sp },
              z1 = { ...C.zp },
              c1 = C.cam.y;
            let plouf2 = 0;
            /* 3. un petit élan, puis il plonge à sa suite */
            C.anime(
              CALME ? 0.6 : 4.3,
              (k, dt) => {
                C.sp = arc(s1, q.s, doux(k * 1.22), 74, 1);
                const elan = Math.sin(cl(k / 0.16) * PI) * 26,
                  z = arc(z1, q.z, doux((k - 0.14) / 0.86), -70, 1),
                  vx = (z.x - C.zp.x) / Math.max(dt, 0.004);
                C.zp = { x: z.x, y: z.y - elan, r: vers(C.zp.r || 0, cl(vx * 0.0016, -0.4, 0.4), 6, dt), e: 0.05 * Math.sin(k * PI) };
                if (!plouf2 && k > 0.17) {
                  plouf2 = 1;
                  C.gerbe = { x: C.zp.x, t: 0 };
                  Son.ploc();
                }
                C.cam.y = lerp(c1, y1, doux((k - 0.12) / 0.88));
                C.hum = k < 0.06 ? "oh" : "ok";
                if (k < 0.8) C.traine();
              },
              () => {
                if (!ici()) return;
                C.pose();
                C.hum = "";
                C.anime(
                  0.55,
                  () => {},
                  () => ici() && this.finIntro(),
                );
              },
            );
          },
        );
      },
    );
  }
  /* on y arrive en regardant, ou d'un toucher */
  finIntro() {
    if (!this.introduit) return;
    this.introduit = 0;
    delete this.r0.dataset.intro;
    const C = this.carte;
    C.an = [];
    this.k = 1;
    this.maj(0);
    C.cam = { x: 200, y: C.pour(0), z: 1 };
    C.pose();
    this.tais();
    this.entre(0);
  }
  /* la flèche : la mer se replie dans sa carte, la barre revient */
  remonte() {
    const C = this.carte;
    if (C.occupe || this.et !== "mer") return;
    el("avpage").scrollTop = 0;
    this.tais();
    C.sel = -1;
    C.v = 0;
    /* on revient choisir : le voyage reprend là où l'histoire en est vraiment, et Zeni y retourne en nageant */
    if (this.la < this.n && finVue() && this.n >= TOTAL) {
      /* l'histoire est finie : on les retrouve tous les deux à la surface */
      this.la = C.rg = this.n;
      C.pose();
    } else if (this.la < this.n) {
      const h0 = C.rg,
        z = { ...C.zp },
        q = C.repos(this.n);
      this.la = C.rg = this.n;
      C.anime(
        1.1,
        (k) => {
          const u = doux(k);
          C.sp = auFil(lerp(h0, C.rg, u));
          C.zp = { x: lerp(z.x, q.z.x, u), y: lerp(z.y, q.z.y, u), r: 0 };
        },
        () => C.pose(),
      );
    }
    this.etat("choix");
    chip(); /* les bulles gagnées en route */
    majAccueil(el("avpage"), this.n, this.vu, this.loin);
    this.mesure();
    const c0 = C.cam.y;
    this.vise();
    const { x: x1, y: c1 } = C.cam;
    C.cam = { x: 200, y: c0, z: 1 };
    C.anime(
      0.8,
      (k) => {
        this.k = 1 - doux(k);
        C.cam.x = lerp(200, x1, doux(k));
        C.cam.y = lerp(c0, c1, doux(k));
      },
      () => {
        this.k = 0;
        this.maj(0);
        this.range();
      },
    );
  }

  /* ---------- un niveau ---------- */
  /* on s'approche, et le niveau apparaît autour de Zeni, qui nage jusqu'à sa place. et les suivants s'enchaînent.
     fleur = on part d'une fleur touchée : l'aventure reprend à ce niveau ; sec = sans détour */
  entre(k, fleur, sec, bl) {
    const C = this.carte;
    if ((C.occupe && !sec) || !NIVEAUX[k]) return;
    if (fleur || C.rg > k) C.rg = k;
    this.kn = this.la = k;
    this.tais();
    C.sel = -1;
    C.v = 0;
    /* bl : la boule de laine, juste après ce niveau (niveaux.js, suite) */
    const L = VERSN(k),
      i0 = (this.i0 = L.indexOf(NIVEAUX[k]) + (bl ? 1 : 0));
    this.ph = undefined;
    Son.prof = cl((k % 10) / 9);
    /* recommencer un niveau : son décor est déjà peint, on le garde */
    const av = this.niv,
      garde = av && av.S[av.i] && av.niv[av.i] === L[i0] && av.H0 === this.H ? av.S[av.i] : null;
    if (av) av.ferme(garde);
    this.niv = null;
    if (sec) this.oublie();
    const N = this.pret1(k, i0),
      s = N.s(i0),
      g = s.g;
    this.pr = null;
    N.H0 = this.H;
    N.entree = 1;
    if (garde) Object.assign(s, { im: garde.im, lent: garde.lent, iml: garde.iml, lentl: garde.lentl });
    N.fixe(s, 1);
    const arrive = () => {
      this.niv = N;
      N.entree = 0;
      this.fondu = 1;
      this.attend = 0;
      this.etat("niv");
      N.voir(1);
      C.cache(1);
      this.dit(i0, L[i0], "arrive");
      /* sa phrase du conte revient chaque fois qu'on y entre ; les consignes du niveau attendent qu'elle soit lue */
      this.conte(i0, L[i0], 0.5);
    };
    if (sec) return arrive();
    this.etat("mer");
    this.attend = 1;
    this.fondu = 0;
    this.niv = N;
    N.dessine(1);
    el("avnom").classList.remove("avon");
    Son.ploc();
    C.hum = "ok";
    /* tout part de ce qu'on voit ; la fleur choisie, ou Zeni, reste le centre du mouvement */
    const p = fleur ? { x: PTS[k].x, y: PTS[k].y - 26 } : { ...C.zp },
      a = C.ecran(p),
      bord = (q) => ({ x: q.x, y: cl(q.y, -90, C.H0 + 90) }),
      z0 = bord(C.ecran(C.zp)),
      e0 = bord(C.ecran(C.sp)),
      r0 = C.zp.r || 0,
      z1 = Math.max(1, g.z.s / 1.12),
      re = g.star.voile ? 17 : g.star.r;
    C.anime(
      1.15,
      (t) => {
        const u = doux(t),
          z = Math.pow(z1, u),
          m = this.fil(z0, g.z, u, 1);
        C.cam = { x: p.x - (lerp(a.x, g.z.x, u) - 200) / z, y: p.y - (lerp(a.y, g.z.y, u) - C.H0 / 2) / z, z };
        C.h = { z: lerp(1.12, g.z.s, u) / z, e: lerp(15, re, u) / z, vie: 1, fl: (1 - u) / z };
        C.zp = { ...C.monde(m), r: lerp(r0, g.z.r || 0, u) + m.r };
        C.sp = C.monde(this.fil(e0, g.star, doux(t * 1.1), -1));
        if (t < 0.85) C.traine();
        this.fondu = cl((t - 0.38) / 0.62);
      },
      () => {
        N.accueille(g.z.r || 0, C.hum);
        C.h = null;
        C.hum = "";
        C.tr = [];
        C.pose();
        arrive();
      },
    );
  }
  /* le niveau en cours, depuis son début, sans détour */
  reprend() {
    const N = this.niv,
      n = N.niv[N.i];
    this.entre(n.k, 0, 1, n !== NIVEAUX[n.k]);
  }
  /* le chemin de Zeni ou de l'étoile pendant un passage : une courbe douce, un peu penchée dans le sens du mouvement */
  fil(a, b, u, d) {
    const l = Math.hypot(b.x - a.x, b.y - a.y),
      e = Math.sin(u * PI) * Math.min(26, l * 0.09) * d;
    return { x: lerp(a.x, b.x, u) - e, y: lerp(a.y, b.y, u), r: CALME ? 0 : Math.sin(u * PI) * cl((b.x - a.x) * 0.0014, -0.22, 0.22) };
  }
  /* la phrase du conte d'un niveau, dans r secondes, là où il n'y a rien */
  conte(i, q, r) {
    if (!q.phrase) return;
    this.phrase(q.phrase, { top: this.niv.libre(i) + "px" });
    if (this.mot1 && this.mot1.t === q.phrase && !this.mots.length) {
      /* rien avant elle : elle attend un peu, le temps que le niveau d'avant s'en aille */
      el("avconte").classList.remove("avon");
      this.mots.push(this.mot1);
      this.mot1 = { t: "", r: 0, vide: r };
    } else if (this.mot1 && this.mot1.vide < r) this.mot1.vide = r;
  }
  /* la phrase du conte pendant qu'on descend, puis le nom du niveau quand on y est */
  dit(i, q, ph) {
    if (!q || !this.niv) return;
    const k = q.k;
    if (q.muet) {
      el("avnom").classList.remove("avon");
      return this.sauve(TOTAL);
    }
    if (!ph) {
      el("avnom").classList.remove("avon");
      this.fait(k);
      this.conte(i, q, 1.15);
    } else if (ph === "arrive")
      montre(el("avnom"), q.nom, 2800, "", q.sous || (q.gardien ? T("Gardien du chapitre {n}", { n: PTS[k].c + 1 }) : T("Niveau {n}", { n: k + 1 })));
    else if (ph === "gagne" && !q.boule) {
      this.sauve(k + 1);
      this.gagneBulles(k);
    }
  }
  /* comptées tout de suite (gains.js). Celles de la fin attendent : on les voit à la surface, une fois tout dit (final.js) */
  gagneBulles(k) {
    const q = paie(k);
    if (window.ctConte) ctConte.gagne(k); /* un gardien apaisé donne sa carte (cartes/conte.js) */
    if (k === TOTAL - 1) this.cent = q;
    else this.niv.offre(q);
  }
  fait(k) {
    this.kn = k;
    this.sauve(k);
  }
  /* ce qui est réussi est réussi, même si on s'arrête en route */
  sauve(k) {
    this.la = Math.max(this.la, k);
    if (k <= this.n) return;
    this.n = k;
    st.set("av:z", this.tour * TOUR + k);
    if (k > this.loin) st.set("av:m", (this.loin = k));
  }
  /* tout reprend au début, avec l'introduction */
  recommence() {
    st.set("av:m", this.loin);
    st.set("av:z", (this.tour + 1) * TOUR);
    dayScreen();
    if (S !== this) S.repart = 1;
  }
  /* la question avant de recommencer */
  demande(on) {
    const p = el("avdem");
    if (!!this.dem === !!on) return;
    this.dem = !!on;
    p.classList.toggle("avon", !!on);
    p.inert = !on;
    el("avpage").inert = !!on;
    prendRetour(!!on);
    if (on) p.querySelector("button").focus({ preventScroll: true });
  }
  /* on recule, et on revoit la carte. Les nouvelles fleurs s'ouvrent, puis l'étoile avance */
  sort(gagne) {
    const C = this.carte,
      N = this.niv;
    if (!N || this.attend) return;
    this.pause(0);
    if (gagne) this.fait(this.kn + 1);
    Son.tension(0);
    Son.silence();
    this.attend = 1;
    this.etat("mer");
    el("avnom").classList.remove("avon");
    this.tais();
    C.tete = Math.min(C.n, C.tete);
    if (N.gain) ((C.gain = N.gain.passe(N.vers())), (N.gain = null));
    if (N.niv[N.i] && N.niv[N.i].muet) {
      C.rg = this.la = TOTAL;
      C.n = C.tete = TOTAL;
      Son.seule(0);
    }
    C.pose();
    C.cache(0);
    this.sale = 1;
    const g = N.g || (N.S[N.i] && N.S[N.i].g),
      milieu = { x: 200, y: C.H0 / 2, s: 1.12 },
      m0 = g && g.cam,
      /* juste après une scène, ils n'ont pas encore rejoint leur place */
      vus = g && g.fondu && g.fondu.ici ? g.fondu.ici : g && { z: g.z, e: g.star },
      h = (g && g.star.h) || viveE(),
      a = g ? { ...versEcran(m0, vus.z), s: vus.z.s * (m0 ? m0.z : 1) } : milieu,
      e = g ? versEcran(m0, { ...vus.e, x: vus.e.x + h.dx, y: vus.e.y + h.dy }) : milieu,
      z1 = Math.max(1, (a.s || 1.12) / 1.12),
      z = { ...C.zp },
      y1 = C.pour(C.rg),
      fin = (q) => ({ x: q.x, y: q.y - (y1 - C.H0 / 2) }),
      p1 = fin(z),
      e1 = fin(C.sp);
    C.hum = gagne ? "ok" : "n";
    C.anime(
      1.1,
      (t) => {
        const u = doux(t),
          q = Math.pow(z1, 1 - u),
          m = this.fil(a, p1, u, 1);
        C.cam = { x: z.x - (lerp(a.x, p1.x, u) - 200) / q, y: z.y - (lerp(a.y, p1.y, u) - C.H0 / 2) / q, z: q };
        C.h = { z: lerp(a.s || 1.12, 1.12, u) / q, e: lerp(e.r || 15, 15, u) / q, vie: lerp(e.va ?? 1, 1, cl(u * 2)), fl: u / q };
        C.zp = { ...C.monde(m), r: lerp(a.r || 0, 0, u) + m.r };
        C.sp = C.monde(this.fil(e, e1, u, -1));
        this.fondu = 1 - cl(t / 0.62);
      },
      () => {
        N.voir(0);
        N.ferme();
        this.niv = null;
        this.fondu = 1;
        C.h = null;
        C.hum = "";
        C.pose();
        C.cam = { x: 200, y: y1, z: 1 };
        this.attend = 0;
        if (this.la > C.rg) this.avance(this.la);
      },
    );
  }
  avance(ap) {
    const C = this.carte,
      av = C.rg;
    if (ap % 10 === 0) return this.fete(ap / 10 - 1);
    C.rg = ap;
    C.n = Math.max(C.n, ap);
    const c0 = C.cam.y,
      c1 = C.pour(ap),
      q = C.repos(ap);
    C.hum = "ok";
    C.anime(
      cl(0.8 + (ap - av) * 0.45, 1, 3.4),
      (k, dt) => {
        const j = doux(k),
          h = lerp(av, ap, j);
        C.tete = Math.max(C.tete, h);
        C.sp = auFil(h);
        C.zp = { x: vers(C.zp.x, q.z.x, 4, dt), y: vers(C.zp.y, C.sp.y - 30, 7, dt), r: 0 };
        C.cam.y = lerp(c0, c1, j);
        C.traine();
      },
      () => {
        C.tete = Math.max(C.tete, ap);
        C.hum = "";
        const z = { ...C.zp };
        C.anime(0.4, (k) => (C.zp = { x: lerp(z.x, q.z.x, doux(k)), y: lerp(z.y, q.z.y, doux(k)), r: 0 }));
      },
    );
  }
  /* la fin d'un chapitre : on recule pour voir tout ce qu'on a allumé, les fleurs chantent une à une, puis l'étoile descend */
  fete(ch) {
    const C = this.carte,
      a = ch * 10,
      ap = a + 10,
      z1 = Math.min(0.78, C.H0 / (HC + 60)),
      c0 = C.cam.y,
      y1 = ch * HC + HC / 2 - 6,
      h0 = Math.min(C.rg, a + 9.4),
      t0 = C.tete;
    C.hum = "ok";
    C.rg = ap;
    C.n = Math.max(C.n, ap);
    C.fini = ch;
    this.r0.dataset.fete = 1;
    C.anime(
      1.7,
      (k) => {
        const u = doux(k);
        C.cam = { x: 200, y: lerp(c0, y1, u), z: lerp(1, z1, u) };
        const h = lerp(h0, a + 9.4, u);
        C.tete = Math.max(t0, h);
        C.sp = auFil(Math.min(a + 9, h));
      },
      () => {
        let i = 0;
        const P = C.repos(a + 9),
          Q = { ...C.zp };
        C.anime(
          3.3,
          (k) => {
            while (i < 10 && k * 3.3 > i * 0.21) {
              C.pul[a + i] = 1;
              Son.note(i, 0.085, 1.5);
              i++;
            }
            C.zp.y = lerp(Q.y, P.z.y, doux(k * 3)) - Math.abs(Math.sin(k * PI * 3)) * 16 * cl(3 - k * 3);
          },
          () => {
            /* on la lit, puis la mer continue ; un toucher continue plus tôt (surCarte) */
            /* celle qu'on vient de lire à la fin du combat ne se répète pas */
            const d = LECONS[ch] && LECONS[ch] !== this.lue ? lireLecon(LECONS[ch]) : 0,
              suite = () => ((this.lecon = null), this.passeAuSuivant(ch, ap, z1));
            if (!d) return suite();
            this.phrase(LECONS[ch], { top: "40%", d });
            const a = { t: 0, d, f: () => {}, fin: suite };
            C.an.push(a);
            this.lecon = a;
          },
        );
      },
    );
  }
  passeAuSuivant(ch, ap, z1) {
    const C = this.carte,
      y2 = C.pour(ap),
      q = C.repos(ap),
      y0 = C.cam.y;
    C.anime(
      3,
      (k, dt) => {
        const u = doux(k),
          h = lerp(ap - 1, ap, doux((k - 0.05) / 0.9));
        C.tete = Math.max(C.tete, h);
        C.sp = auFil(h);
        C.zp = { x: vers(C.zp.x, q.z.x, 3, dt), y: vers(C.zp.y, C.sp.y - 30, 5, dt), r: 0 };
        C.cam = { x: 200, y: lerp(y0, y2, u), z: lerp(z1, 1, u) };
        C.traine();
      },
      () => {
        C.tete = Math.max(C.tete, ap);
        C.hum = "";
        const z = { ...C.zp };
        C.anime(0.4, (k) => (C.zp = { x: lerp(z.x, q.z.x, k), y: lerp(z.y, q.z.y, k), r: 0 }));
        delete this.r0.dataset.fete;
        const suite = () => {
          if (S !== this || !OUVRE[ch + 1]) return;
          C.tait = { ch: ch + 1, t: C.t };
          this.phrase(OUVRE[ch + 1], { top: "56%" });
        };
        window.ctConte ? ctConte.montre(suite) : suite();
      },
    );
  }
  /* la mer ralentit jusqu'à s'arrêter, puis repart aussi doucement */
  pause(on) {
    on = !!on;
    const p = el("avpau");
    if (!!this.arret === on || (on && (this.et !== "niv" || !this.niv || this.niv.fini))) return;
    this.arret = on;
    if (on) {
      this.niv.haut();
      this.doigt = null;
    } else this.sale = 1;
    p.classList.toggle("avon", on);
    p.inert = !on;
    this.cv.inert = on;
    Son.pause(on);
    if (on) el("avrep").focus({ preventScroll: true });
  }
  /* la flèche, la pause et le Retour du téléphone ; vrai = c'est fait, l'app n'a rien d'autre à faire */
  recule() {
    if (this.dem) return (this.demande(0), true);
    if (this.et === "choix") return false;
    if (this.introduit) this.finIntro();
    else if (this.finit) this.coupeFin();
    else if (this.et === "niv") this.pause(!this.arret);
    else this.remonte();
    return true;
  }

  /* ---------- les gestes ---------- */
  gestes() {
    const opts = (cible, actif) => ({ cible, passive: false, annulation: true, actif }),
      G = ["toucher", "glisser", "lacher"];
    this.arrets.push(
      Input.sur(
        [...G, "defiler"],
        (a, i) => this.surCarte(a, i),
        opts(this.mer, () => S === this && this.et === "mer"),
      ),
      Input.sur(
        G,
        (a, i) => this.surNiveau(a, i),
        opts(this.cv, () => S === this && this.et === "niv"),
      ),
      /* au clavier, sur la carte : Entrée fait comme le gros bouton (Échap, c'est déjà le Retour, input/ordinateur.js) */
      Input.sur(
        ["valider"],
        (a, { evt: q, repeat }) => {
          const e = document.activeElement;
          if (repeat || (e && e !== document.body && e.id !== "avgr" && e.closest("button,a,input"))) return;
          q.preventDefault();
          if (el("avgo").classList.contains("avon")) act.avGo();
        },
        { sources: ["clavier"], actif: () => S === this && this.et === "mer" && !this.dem },
      ),
    );
  }
  /* sur la carte on glisse, et on touche une fleur pour la rejouer */
  surCarte(a, { evt: q, dy }) {
    if (this.et !== "mer") return;
    const C = this.carte;
    let d = this.tir;
    if (a === "toucher") {
      if (q.pointerType === "mouse" && q.button) return;
      pointeur(q.pointerType);
      if (this.introduit) return C.t0i > C.t - 0.5 ? undefined : this.finIntro();
      if (d) return;
      C.rect = this.mer.getBoundingClientRect();
      this.tir = { id: q.pointerId, y: q.clientY, y0: q.clientY, t: q.timeStamp, b: 0 };
      C.v = 0;
      if (!C.occupe) C.tir = 1;
      try {
        this.mer.setPointerCapture(q.pointerId);
      } catch (e) {}
      Son.init();
      if (this.lecon && this.lecon.t > 2.2) {
        this.lecon.t = this.lecon.d;
        this.tais();
      }
      C.rip.push({ ...C.pt(q), t: C.t });
    } else if (a === "defiler") {
      if (C.occupe) return;
      q.preventDefault();
      C.v = cl(C.v + dy * 3, -2600, 2600);
    } else if (!d || q.pointerId !== d.id) return;
    else if (a === "glisser") {
      const p = C.pt(q);
      C.trl.push({ x: C.cam.x + p.x - 200, y: C.cam.y + p.y - C.H0 / 2, t: 0 });
      if (C.trl.length > 24) C.trl.shift();
      if (C.occupe) return;
      const e = (q.clientY - d.y) / C.u,
        dt = Math.max(0.004, (q.timeStamp - d.t) / 1000),
        [h, b] = C.bornes();
      if (Math.abs(q.clientY - d.y0) > 8) d.b = 1;
      if (!d.b) return;
      C.cam.y -= e * (C.cam.y < h || C.cam.y > b ? 0.35 : 1);
      C.v = lerp(C.v, -e / dt, 0.4);
      d.y = q.clientY;
      d.t = q.timeStamp;
    } else {
      this.tir = null;
      C.tir = 0;
      if (q.timeStamp - d.t > 90) C.v = 0;
      C.v = cl(C.v, -2600, 2600);
      if (d.b || C.occupe || q.type !== "pointerup") return;
      const p = C.pt(q),
        e = C.surEtoile(p),
        k = e ? -1 : C.touche(p);
      if (e) C.repond();
      C.sel = k === C.sel ? -1 : k;
      if (C.sel >= 0) {
        C.pul[C.sel] = 1;
        Son.note(C.sel % 8, 0.09, 1.2);
        /* un nouveau départ : les scènes et les farces de la suite se rejouent */
        this.oublie();
      }
      this.bouton();
    }
  }
  /* dans un niveau : le dernier doigt posé joue ; chaque petit déplacement compte, même rapide */
  surNiveau(a, { evt: q }) {
    if (this.et !== "niv" || !this.niv || (this.arret && a !== "lacher")) return;
    const v = this.niv,
      D = (this.doigts = q.isPrimary && a === "toucher" ? new Map() : this.doigts || new Map());
    if (a === "toucher") {
      if (q.pointerType === "mouse" && q.button) return;
      pointeur(q.pointerType);
      if (q.cancelable) q.preventDefault();
      if (this.doigt != null) v.haut();
      this.doigt = q.pointerId;
      try {
        this.cv.setPointerCapture(q.pointerId);
      } catch (e) {}
      this.t0 = q.timeStamp;
      v.rect = this.cv.getBoundingClientRect();
      D.set(q.pointerId, { ...v.pt(q), id: q.pointerId });
      v.tous([...D.values()]);
      v.bas(v.pt(q));
      return;
    }
    if (a === "glisser" && D.has(q.pointerId)) D.set(q.pointerId, { ...v.pt(q), id: q.pointerId });
    if (a === "lacher") D.delete(q.pointerId);
    v.tous([...D.values()]);
    if (q.pointerId !== this.doigt) return;
    if (a === "glisser") {
      const L = q.getCoalescedEvents ? q.getCoalescedEvents() : [];
      for (const f of L.length ? L : [q]) {
        const p = v.pt(f);
        p.dt = Math.max(0.002, (f.timeStamp - this.t0) / 1000);
        this.t0 = f.timeStamp;
        v.bouge(p);
      }
    } else {
      this.doigt = null;
      v.haut();
    }
  }
}

/* ---------- ce qui touche au reste de l'app ---------- */
/* la barre du bas s'en va, le Retour du téléphone devient le nôtre */
let bk0 = null;
const retour = () => {
  if (typeof bkFen === "function" && bkFen()) return true; /* une fenêtre par-dessus se ferme d'abord */
  return !!S && S.recule();
};
function plein(on) {
  const n = el("nav");
  if (n) on ? (n.dataset.av = 1) : delete n.dataset.av;
  prendRetour(on);
}
function prendRetour(on) {
  if (on) {
    if (window.__calmosBack !== retour) ((bk0 = window.__calmosBack), (window.__calmosBack = retour));
  } else if (window.__calmosBack === retour) window.__calmosBack = bk0;
}
/* l'écran n'est plus là (un autre l'a remplacé) : tout s'arrête et tout est remis comme avant */
function quitte() {
  if (!S) return;
  S.arrets.forEach((f) => f());
  S.eau.ferme();
  S = null;
  plein(false);
  Son.ferme();
  if (window.ZNON === "aventure") {
    window.ZNON = false;
    apply();
  }
}
let der = 0,
  reste = 0 /* le temps d'une image sautée exprès */,
  tourne = 0;
function boucle(ms) {
  tourne = requestAnimationFrame(boucle);
  if (!S || !S.r0.isConnected) {
    cancelAnimationFrame(tourne);
    tourne = 0;
    return quitte();
  }
  const d = ms - der;
  der = ms;
  if (document.hidden || !S.pret) return;
  if (S.neuf) {
    S.neuf--;
    return Finesse.calme(d);
  }
  if (S.arret && S.vit === 0 && !S.sale) Finesse.calme(d);
  else {
    /* changer la finesse vide la toile : toujours juste avant de redessiner */
    Finesse.facile = S.et === "niv" && !!S.niv && S.niv.tout;
    Finesse.tenu = S.et === "niv" ? (S.niv ? S.niv.tenu() : 2) : S.et === "mer" && !S.carte.occupe && !S.vit ? 0 : 2;
    if (Finesse.image(d, ms)) finit(S);
    if (Finesse.saute(d)) return void (reste += d);
  }
  Son.maj();
  const s = S;
  s.maj(Math.min(0.05, (d + reste) / 1000 || 0.016));
  reste = 0;
  if (S !== s) return;
  s.dessine();
  s.prepare();
}
function finit(s) {
  const q = FINES[Finesse.n],
    p = window.devicePixelRatio || 1;
  for (const v of [s.carte, s.niv, s.pr && s.pr.N])
    if (v) {
      const a = Math.min(p, v.o.fin);
      v.V.eco = q.eco;
      v.o.fin = q.f;
      if (Math.min(p, q.f) !== a) {
        if (v === s.carte && s.et === "choix") continue; /* dans la page, la toile garde sa taille */
        v.taille();
      }
    }
  s.eau.taille(s.W, s.H, q.eco);
  s.sale = 1;
}
function ouvre() {
  quitte();
  CALME = document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion:reduce)").matches;
  const s = (S = new Aventure());
  /* la musique de l'aventure, et rien d'autre : le fond de l'app se tait, sauf si le joueur a mis la sienne */
  if (!window.ZNON && !(PLK && !PLPA)) {
    window.ZNON = "aventure";
    apply();
  }
  if (typeof AC !== "undefined" && AC) Son.init();
  Son.prof = 0;
  Son.ouvre();
  zeniPret().then(() => {
    if (S !== s) return;
    petitesImages(el("avpage"));
    s.pret = 1;
    s.neuf = Finesse.repos ? 1 : 9;
    if (s.repart) s.plonge();
    der = performance.now();
    if (!tourne) tourne = requestAnimationFrame(boucle);
  });
}
const ecranAvant = dayScreen;
dayScreen = function () {
  if (!ouverte() || sxOn()) return ecranAvant.apply(this, arguments);
  if (S && S.r0.isConnected && S.et !== "choix") return; /* quelque chose redessine l'écran pendant qu'on joue : on ne bouge pas */
  cur = null;
  origin = "day";
  nv("daily");
  mt = "m";
  sBusy = false;
  clearTimeout(sMT);
  xmMus(false);
  app.innerHTML = `<div id="av" data-e="choix"><canvas id="avfond" aria-hidden="true"></canvas><div class="avpage" id="avpage"></div>
<div id="avtel"><div id="avmer" role="img" aria-label="${T("La carte de l’aventure")}"><canvas class="aveau"></canvas><canvas id="avniv" aria-label="${T("Un niveau")}"></canvas>${'<canvas class="avd avdc" width="1" height="1"></canvas><canvas class="avd avdn" width="1" height="1"></canvas>'.repeat(3)}<div class="avlai"><div><i class="avlig"></i>${'<canvas class="avlm" width="1" height="1"></canvas>'.repeat(4)}${'<canvas class="avd avdl" width="1" height="1"></canvas>'.repeat(2)}</div></div><canvas class="avhaut"></canvas></div><div id="avcadre"></div><div id="avpasse" aria-hidden="true">${T("Touche pour passer")}</div><div id="avnom" aria-live="polite"><span> </span><small> </small></div><div id="avconte" aria-live="polite"><span> </span></div>
<button type="button" id="avgo" class="avj" data-a="avGo"><b> </b><span> </span></button>
<button type="button" id="avret" data-a="avRet" aria-label="${T("Retour")}"><svg viewBox="0 0 24 24" aria-hidden="true"><g class="fl"><path d="M20 12H5M11 5l-7 7 7 7"/></g><g class="pa"><path d="M8.5 5.5v13M15.5 5.5v13"/></g></svg></button>
<div id="avpau" class="avvoile" inert><div class="avpz" role="dialog" aria-label="${T("Pause")}"><b>${T("Pause")}</b><p>${T("La mer t’attend.")}</p><button type="button" class="avj" id="avrep" data-a="avRep">${T("Reprendre")}</button><button type="button" class="avbl" data-a="avRec">${T("Recommencer le niveau")}</button><button type="button" class="avbl" data-a="avSon" id="avson"></button><button type="button" class="avbl" data-a="avQui">${T("Quitter le niveau")}</button></div></div></div>
<div id="avdem" class="avvoile" inert><div class="avpz" role="alertdialog" aria-labelledby="avdemt" aria-describedby="avdemp"><b id="avdemt">${T("Recommencer l’histoire ?")}</b><p id="avdemp">${T("Tu repars de l’introduction et du niveau 1. Tes fleurs se referment, et tu les rouvriras une à une.")}</p><button type="button" class="avj" data-a="avDem" data-v="0">${T("Garder ma partie")}</button><button type="button" class="avbl" data-a="avOui">${T("Recommencer l’histoire")}</button></div></div>
<div id="avmot" role="status"><span> </span></div></div>`;
  sonDit();
  ouvre();
};
let sonGarde = { music: true, sfx: true };
/* dans la pause : le son de l'aventure (musique et notes ensemble), avec les réglages de l'app */
function sonDit() {
  const p = prefs(),
    on = !!(p.music || p.sfx),
    b = el("avson");
  if (!b) return;
  b.setAttribute("aria-pressed", on);
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.6L13 19V5L7.6 9.5z" fill="#ffd16a"/><path class="on" d="M16.5 9a4.6 4.6 0 0 1 0 6M19 6.6a8 8 0 0 1 0 10.8"/></svg><span>${on ? T("Son activé") : T("Son coupé")}</span>`;
}
Object.assign(act, {
  avOuvre: () => S && S.pret && S.plonge(),
  /* une histoire fermée : son cadenas remue */
  avClos: (v) => {
    const b = document.querySelectorAll("#av .clos")[v | 0];
    if (!b) return;
    b.classList.remove("non");
    void b.offsetWidth;
    b.classList.add("non");
  },
  avGo() {
    if (!S || !S.va) return;
    const s = S,
      C = s.carte,
      k = C.sel;
    if (k >= 0) return s.entre(k, 1);
    if (s.la >= TOTAL) return s.versFin();
    if (s.la >= JOUABLES) return;
    const c1 = C.pour(s.la);
    if (Math.abs(C.cam.y - c1) < 40) return s.entre(s.la);
    const c0 = C.cam.y;
    C.v = 0;
    C.anime(
      0.7,
      (t) => (C.cam.y = lerp(c0, c1, doux(t))),
      () => S === s && s.entre(s.la),
    );
  },
  avRet: () => S && S.recule(),
  avDem: (v) => S && S.pret && S.et === "choix" && S.demande(v !== "0"),
  avOui: () => S && S.dem && (S.demande(0), S.recommence()),
  avRep: () => S && S.pause(0),
  avRec() {
    if (!S || !S.niv) return;
    const s = S;
    s.pause(0);
    Son.silence();
    s.reprend();
  },
  avQui: () => S && S.sort(0),
  avSon() {
    /* on rend les réglages comme ils étaient */
    const p = prefs();
    if (p.music || p.sfx) {
      sonGarde = { music: p.music, sfx: p.sfx };
      p.music = p.sfx = false;
    } else Object.assign(p, sonGarde);
    savePrefs();
    apply();
    sonDit();
  },
});
/* le passage au mode Noël redessine cet écran, comme reconstruction.js le fait pour le sien */
setTimeout(() => {
  const o = act.xmTog;
  o &&
    (act.xmTog = function () {
      if (!el("av")) return o.apply(this, arguments);
      xmSnap();
      st.set("sty:s", "xm");
      try {
        skyChap();
      } catch (e) {}
      dayScreen();
    });
}, 0);
{
  let tr = 0;
  addEventListener("resize", () => {
    clearTimeout(tr);
    tr = setTimeout(() => S && S.taille(), 250);
  });
  document.addEventListener("visibilitychange", () => {
    Finesse.absent = 1;
    if (document.hidden && S && S.et === "niv") S.pause(1);
  });
}
/* pour la page d'essai seulement */
if (window.__aventureEssai)
  window.AVENTURE = {
    get S() {
      return S;
    },
    Son,
    Finesse,
    Mer,
    FINES,
    NIVEAUX,
    PTS,
    visages,
    /* la fenêtre qui annonce le mode, tout de suite */
    annonce: () => ANNONCE.montre(),
    /* une visite de Filou, tout de suite */
    visite() {
      if (!amiFilou()) st.set("av:fn", 1);
      return FILOU.visite();
    },
    /* droit à la fin de l'histoire : l'adieu, puis la remontée */
    fin() {
      const z = lisZ();
      st.set("av:z", z.tour * TOUR + TOTAL);
      st.set("av:vu", Math.max(z.tour + 1, st.get("av:vu", 0) | 0));
      if (S) S.et = "choix";
      dayScreen();
    },
    /* partir du niveau n, et continuer ; ce qui est déjà réussi le reste */
    part(n) {
      const z = lisZ();
      st.set("av:z", z.tour * TOUR + Math.max(z.n, n));
      st.set("av:vu", Math.max(z.tour + 1, st.get("av:vu", 0) | 0));
      revoirFilou(n);
      if (S) S.et = "choix";
      DEPART = n;
      dayScreen();
    },
    va(n, vu) {
      st.set("av:z", n);
      st.set("av:vu", n || vu ? 1 : 0);
      revoirFilou(n);
      if (S) S.et = "choix";
      dayScreen();
    },
  };
