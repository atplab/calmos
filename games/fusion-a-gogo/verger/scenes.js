/* Le verger : ce qui se passe dans ses scènes. Même forme que AUTRES (../eau/scene.js) : 20 le hérisson, 21 les fleurs, 22 le hamac ;
   et ce que tout le verger partage : la branche, le panier (Garder), le moulin à vent (Réunir). */
/* huit boutons dans l'herbe, juste devant la pile : toujours en vue, jamais sous un fruit. Dans l'ordre où ils s'ouvrent, à partir de la
   vedette ; le dernier nombre est ce qu'ils boivent de lumière avant de fleurir (le premier vient vite) */
const FLEURS_V = () => [[158, 2.2], [202, 3.4], [114, 4.4], [246, 5.2], [70, 5.8], [290, 6.2], [26, 6.6], [334, 6.8]].map(([x, st], i) => [0, x, solV(x) + 27, st]);
const ENVIES_V = { 1: "une fraise", 2: "du raisin", 3: "une clémentine", 4: "un kaki", 5: "une pomme" };
const BONUS = "Bonus : fabrique {o} et gagne sa fleur.",
  OFFERTE = "Sa fleur va avec tous les fruits !";
Object.assign(AMIS, {
  /* un seul ami de passage au verger, le papillon. fleur = où il tient la fleur qu'il offre (ses pattes) : on la voit dès qu'il arrive, et il va lui-même la poser sur « Suivant » */
  /* la nuit, c'est un papillon de nuit ; en hiver, la mésange, qui ne part jamais */
  papillonN: { d: 1, s: 1.15, fleur: [0, 22], tige: [-1.6, 10, -1.4, 13, 0, 17], mot: BONUS, merci: OFFERTE },
  oiseau: { d: 1, s: 1.15, fleur: [27, 1], tige: [21, -7, 24, -4, 27, -1], mot: BONUS, merci: OFFERTE },
  papillon: { d: 1, s: 1.15, fleur: [0, 22], tige: [-1.6, 10, -1.4, 13, 0, 17], mot: BONUS, merci: OFFERTE },
});
/* un pétale qui vole : p = où il en est, a = son opacité */
const petaleV = (c, x, y, r, rot, a, col = "#ffc4da") => {
  c.save();
  c.globalAlpha *= a;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1, 0.55 + 0.4 * Math.sin(rot * 1.7));
  c.beginPath();
  c.moveTo(-r, 0);
  c.bezierCurveTo(-r * 0.4, -r * 0.9, r * 0.8, -r * 0.8, r, 0);
  c.bezierCurveTo(r * 0.8, r * 0.8, -r * 0.4, r * 0.9, -r, 0);
  c.fillStyle = col;
  c.fill();
  c.restore();
};

function plusDeVerger(X, L) {
  const { c, etincelles } = X,
    gain = (k, n) => (0.7 + 0.28 * k + (n > 1 ? 0.35 : 0)) * X.E().ry * (1 + 0.35 * X.nuit()),
    ICI = () => [138, MONDE.H - 60]; /* la place de la vedette, entre le panier et le suivant */
  /* on touche la vedette, ou un bouton pas encore plein : deux fruits pareils s'illuminent, et une lueur part d'eux vers (tx, ty) */
  const DUREE_M = 2.8;
  const montre = (tx, ty, mot, k0) => {
    const E = X.E(),
      T = (k) => CORPS.filter((b) => b.k === k && !b.mort).sort((a, b) => a.y - b.y);
    let P = null;
    if (k0 >= 0) {
      const Q = T(k0);
      if (Q[0] && E.tenu === k0 && E.pret) P = [0, Q[0]];
      else if (Q[1]) P = [Q[0], Q[1]];
    }
    if (!P && E.pret && T(E.tenu)[0]) P = [0, T(E.tenu)[0]];
    for (let k = 0; !P && k < 8; k++) T(k)[1] && (P = T(k).slice(0, 2));
    E.mont = { t: E.t, P, x: tx, y: ty };
    Bruit.note(4, 0.035);
    X.dis(mot, 3.2);
  };
  const montreD = () => {
    const E = X.E(),
      m = E.mont,
      t = m && E.t - m.t;
    if (!m || t > DUREE_M || E.fini || !m.P) return;
    const a = cl(t * 5) * cl((DUREE_M - t) * 3),
      p = 0.5 + 0.5 * Math.sin(t * 7),
      [A, B] = m.P.map((b) => (b ? [b.x, b.y, b.R] : [E.x, X.yL(), OBJ[E.tenu].r]));
    if (m.P.some((b) => b && b.mort)) return void (E.mont = null);
    c.save();
    c.globalAlpha *= a;
    c.lineCap = "round";
    for (const [x, y, r] of [A, B]) {
      halo(c, x, y, r * 1.7 + p * 5, "#fff3a8", 0.5 + 0.25 * p);
      rond(c, x, y, r + 4 + p * 2.5);
      c.lineWidth = 3;
      c.strokeStyle = "#fff6bf";
      c.stroke();
    }
    c.restore();
    const u = cl((t - 0.7) / 1.1);
    if (u > 0 && u < 1) filante(B[0], B[1], m.x, m.y, doux(u), a);
  };
  /* une lumière qui file d'un fruit à un bouton */
  const filante = (x, y, X1, Y1, u, a = 1, z = 1) => {
    c.save();
    c.globalAlpha *= a;
    const P = (q) => [lerp(x, X1, q), lerp(y, Y1, q) - Math.sin(q * PI) * 18];
    for (let j = 8; j >= 0; j--) halo(c, ...P(Math.max(0, u - j * 0.035)), (20 - j * 1.8) * z, "#fff0a0", 0.95 - j * 0.1);
    rond(c, ...P(u), 5 * z);
    c.fillStyle = "#fffdf0";
    c.fill();
    c.restore();
  };
  const surVedette = (x, y) => Math.hypot(x - ICI()[0], (y - ICI()[1]) * 1.15) < 38;
  /* ---------- 20 : le hérisson fait ses provisions ; on fabrique le fruit qu'il imagine, il l'emporte sur son dos ---------- */
  const herisson = {
    neuve() {
      X.E().he = { K: (L.fruits || [2, 3, 4]).map((k, i) => ({ k, pris: 0, q: 0, i })), vol: null, porte: 0, saute: 0 };
    },
    ou: () => X.E().he.K.filter((s) => s.pris).length / X.E().he.K.length,
    veut: () => X.E().he.K.find((s) => !s.pris),
    garde: () => X.E().he.K.map((s) => (s.pris ? 1 : 0) + 2 * s.k),
    rends(v) {
      X.E().he.K.splice(v.length);
      X.E().he.K.forEach((s, i) => (v[i] & 1 && (s.pris = s.q = 1), v[i] > 1 && (s.k = v[i] >> 1)));
      return this.ou();
    },
    fusion(k, x, y) {
      const E = X.E(),
        h = E.he,
        s = this.veut();
      if (E.fini || !s) return;
      if ((k === s.k || (k > s.k && E.tard > 0)) && !h.vol && h.porte <= 0) {
        s.pris = 1;
        /* sa prochaine envie, pas encore montrée : un cran plus gros si on est très en avance, un cran plus petit si on traîne */
        const q = this.veut();
        /* on prend son temps : une envie de moins, parmi celles qu'il n'a pas encore montrées */
        if (E.lent > 0.2 && E.tard > 0.7 && h.K.filter((s) => !s.pris).length > 2) h.K.pop();
        if (q) q.k = cl(q.k + (E.tard > 0 ? -1 : E.hat > 0.16 ? 1 : 0), 2, 5);
        s.k = k;
        return (h.vol = { x, y, t: -0.35, s });
      } else if (E.nf === 1) X.unefois("lum", "Fabrique le fruit qu’il imagine.", 4.6);
    },
    avance(dt) {
      const E = X.E(),
        h = E.he;
      h.porte = Math.max(0, h.porte - dt);
      h.saute = Math.max(0, h.saute - dt);
      for (const s of h.K) if (s.pris && !(h.vol && h.vol.s === s)) s.q = Math.min(1, s.q + dt / 0.5);
      if (h.vol && (h.vol.t += dt / 0.9) >= 1) {
        const r = h.K.filter((q) => !q.pris).length,
          [x, y] = ICI();
        h.vol = null;
        h.saute = 0.8;
        etincelles(x - 8, y - 22, 14, "#ffe39a", 80);
        Bruit.fleur(h.K.length - r);
        X.fV.style.opacity = 1 - r / h.K.length;
        X.humeur(r ? "oh" : "ok", 2);
        if (r) (h.porte = 1.6), X.dis(r === 1 ? "Encore un, et son dos est plein !" : ["Hop, sur son dos !", "Miam ! Il en voudrait un autre."][r % 2], 3);
        else X.gagne();
      }
    },
    /* touché : il sautille, et montre deux fruits à fusionner pour lui */
    cherche: (x, y) =>
      surVedette(x, y) && (() => {
        const h = X.E().he,
          s = herisson.veut();
        h.saute = Math.max(h.saute, 0.8);
        s && !h.vol && montre(ICI()[0], ICI()[1] - 14, "Fabrique le fruit qu’il imagine.", s.k - 1);
      }),
    zeni() {
      const [x, y] = ICI();
      return [x + 20, y - 6, 0, 0];
    },
    fond() {},
    devant() {
      const E = X.E(),
        h = E.he,
        F = E.fini,
        s = this.veut(),
        [x0, y] = ICI(),
        z = 1.34,
        /* à la fin, il rentre chez lui à petits pas, son dîner sur le dos */
        x = x0 + (F > 1.4 ? 90 * doux((F - 1.4) / 3) : 0),
        saut = h.saute > 0 ? Math.abs(Math.sin(h.saute * 7)) * 6 : F > 1.4 && F < 4.4 ? Math.abs(Math.sin(F * 7)) * 3 : 0;
      X.ombre(x + 1, y + 17 * z, 34);
      c.save();
      c.translate(x, y - saut);
      c.scale(z, z);
      vedette(c, "herisson", 0, 0, 1, F || h.saute > 0 ? "ok" : E.zf === "oh" ? "oh" : "n", 0, E.t);
      for (const s of h.K) {
        if (!s.q) continue;
        const [a, b, r] = DOS[s.i % DOS.length],
          q = doux(s.q) * (1 + 0.25 * Math.sin(s.q * PI));
        dessineObjet(c, s.k, a, b, (8.6 / OBJ[s.k].r) * q, { ...REPOS, t: E.t + s.i, joie: F ? 1 : 0.4 }, r);
      }
      c.restore();
      if (s && !F && h.porte <= 0 && !h.vol) {
        const bx = x + 60,
          by = y - 38 + Math.sin(E.t * 1.6) * 1.2;
        c.fillStyle = "#fffdf4";
        for (const [a, b, r] of [[45, -6, 2.4], [50, -15, 3.6], [60, -38, 19]]) {
          rond(c, x + a, (r > 9 ? by : y + b), r);
          c.fill();
        }
        dessineObjet(c, s.k, bx, by + 1, 13 / OBJ[s.k].r, { ...REPOS, t: E.t, joie: 1 });
      }
      if (h.vol && h.vol.t > 0) X.lueur(h.vol, x - 8, y - 22, 8.6 * z);
    },
  };
  /* ---------- 21 : le pré en fleurs. Un seul bouton luit à la fois ; chaque fusion, où qu'elle soit, lui envoie sa lumière, et il gonfle.
     Plein, il s'ouvre, et la mésange vient aussitôt cueillir la fleur ; chez Zeni, elle va seule à la couronne. Rien à toucher.
     Elle prend sa place, déjà dessinée en transparence, dans la couronne ou dans le nid ---------- */
  const fleurR = (x, y, r, col, rot = 0, a = 1) => {
    c.save();
    c.globalAlpha *= a;
    c.translate(x, y);
    c.rotate(rot);
    for (let i = 0; i < 6; i++) {
      c.rotate(TAU / 6);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-r * 0.5, -r * 0.3, -r * 0.42, -r, 0, -r);
      c.bezierCurveTo(r * 0.42, -r, r * 0.5, -r * 0.3, 0, 0);
      c.fillStyle = deg(c, -r, 0, clair(col, 0.6), col);
      c.fill();
    }
    rond(c, 0, 0, r * 0.28);
    c.fillStyle = "#fffbe4";
    c.fill();
    c.restore();
  };
  const NID = 1.3; /* sa taille */
  const ECLOSE = 0.75; /* le temps de la voir s'ouvrir, puis elle est cueillie */
  const fleurs = {
    neuve() {
      const E = X.E();
      E.co = [];
      E.lum = [];
      E.saut = 0;
      E.mes = { chez: 1, x: 0, y: 0, s: 1, v: null, g: null };
    },
    ou: () => X.E().fleurs.reduce((a, f) => a + Math.min(1, f.n / f.st), 0) / X.E().fleurs.length,
    garde: () => X.E().fleurs.map((f) => (f.ouvre ? -1 : f.n)),
    rends(v) {
      const E = X.E();
      E.fleurs.forEach((f, i) => {
        if (v[i] < 0) (f.ouvre = f.o = f.pris = 1), (f.n = f.m = f.st), E.co.push({ f, age: 9, t: 1, q: 1 });
        else f.n = f.m = v[i];
      });
      return E.co.length / E.fleurs.length;
    },
    /* où va la fleur i */
    place(i) {
      const n = X.E().fleurs.length,
        u = (i - (n - 1) / 2) / ((n - 1) / 2);
      if (L.star) return [ICI()[0] + u * 27 * NID, ICI()[1] + 10 + (6 - u * u * 7) * NID, 6.6];
      const [x, y, r] = this.zeni(X.E().fini),
        a = u * 1.32 + r;
      return [x + Math.sin(a) * 27, y - 8 - Math.cos(a) * 18, 6.4];
    },
    /* le bouton qui luit : le premier qui n'est pas ouvert */
    cible: () => X.E().fleurs.find((f) => !f.ouvre) || null,
    fusion(k, x, y, n) {
      const E = X.E();
      if (!E.fini && this.cible()) E.lum.push({ x, y, t: 0, f: this.cible(), n: gain(k, n), z: cl(0.8 + k * 0.09, 0.8, 1.5) });
    },
    /* mûre : ouverte, et pas encore cueillie */
    mures: () => X.E().co.filter((g) => !g.q && !g.t && !g.vole && !g.f.pris && X.E().mes.g !== g),
    /* un bouton, la mésange, le nid ou Zeni qu'on touche montrent d'où vient la lumière */
    cherche(x, y) {
      const E = X.E(),
        c0 = this.cible(),
        dit = () => c0 && montre(c0.x, c0.y - 6, "Deux fruits pareils, et le bouton grandit !");
      /* une fleur ouverte : on s'en occupe déjà, et le toucher ne lance pas de fruit pour autant */
      if (E.co.some((g) => g.q < 1 && Math.hypot(x - g.f.x, y - g.f.y) < 25)) return () => (E.saut = 0.8);
      const f = E.fleurs.find((f) => !f.ouvre && Math.hypot(x - f.x, y - f.y + 5) < (f === c0 ? 25 : 14));
      if (f) return () => ((f.sec = 1), dit());
      if (surVedette(x, y) || (L.star && !E.mes.chez && Math.hypot(x - E.mes.x, y - E.mes.y) < 26))
        return () => {
          E.saut = 0.8;
          dit();
        };
      return null;
    },
    ouvre(f) {
      X.E().co.push({ f, age: 0, t: 0, q: 0 });
      etincelles(f.x, f.y, 16, f.col, 80);
    },
    pose(g) {
      const E = X.E();
      g.q = 0.001;
      const [x, y] = this.place(E.co.indexOf(g));
      Bruit.note(6, 0.05);
      etincelles(x, y, 9, g.f.col, 50);
      X.humeur("ok", 1.4);
      if (!E.fini && E.co.length === E.fleurs.length && E.co.every((g) => g.q)) X.gagne();
    },
    /* la mésange : vers (x, y), puis ce qu'elle fait en arrivant */
    va(x, y, fin, s, retour) {
      const m = X.E().mes;
      m.v = { x: m.x, y: m.y, X: x, Y: y, t: 0, d: cl(Math.hypot(x - m.x, y - m.y) / 300, 0.45, 1.15), fin };
      /* elle se retourne avant d'arriver, pour poser la fleur du bout du bec */
      if (Math.abs(x - m.x) > 8) m.s = x > m.x ? 1 : -1;
      m.v.s = s;
      m.v.retour = retour;
      m.chez = 0;
    },
    maison: () => [ICI()[0], ICI()[1] - 9],
    oiseau(dt) {
      const E = X.E(),
        m = E.mes;
      if (m.chez && !m.v) [m.x, m.y] = this.maison();
      /* elle rentrait au nid : une fleur qui s'ouvre passe avant */
      if (m.v && m.v.retour && this.mures().some((g) => g.age > ECLOSE)) m.v = null;
      if (m.v) {
        const v = m.v;
        v.t = Math.min(1, v.t + dt / v.d);
        const u = doux(v.t);
        m.x = lerp(v.x, v.X, u);
        m.y = lerp(v.y, v.Y, u) - Math.sin(u * PI) * 16;
        if (v.s && v.t > 0.8) m.s = v.s;
        if (v.t >= 1) (m.v = null), v.fin && v.fin();
        return;
      }
      if (E.fini) {
        if (!m.chez) this.va(...this.maison(), () => ((m.chez = 1), (m.s = 1)), 0, 1);
        return;
      }
      /* une fleur vient de s'ouvrir : elle va la chercher */
      const g = this.mures().find((g) => g.age > ECLOSE);
      if (g) {
        const f = g.f,
          s = f.x < 180 ? 1 : -1;
        return this.va(f.x + s * 26, f.y + 6, () => {
          m.s = -s;
          if (f.pris) return; /* cueillie entre-temps */
          m.g = g;
          g.t = 0.5;
          f.pris = 1;
          Bruit.note(4, 0.04);
          const [x, y] = this.place(E.co.indexOf(g));
          this.va(x + 30, y - 9, () => {
            m.g = null;
            this.pose(g);
          }, -1);
        });
      }
      if (!m.chez) this.va(...this.maison(), () => ((m.chez = 1), (m.s = 1)), 0, 1);
    },
    avance(dt) {
      const E = X.E();
      E.saut = Math.max(0, E.saut - dt);
      if (!E.fini && E.nf) X.unefois("lum", "Chaque fusion fait grandir le bouton.", 4.6);
      /* il s'est ouvert pendant que la lumière volait : elle va au suivant */
      for (const l of E.lum) if ((l.t += dt / 0.6) >= 1 && !E.fini) (l.f = l.f.ouvre ? this.cible() : l.f), l.f && X.eclaire(l.f, l.n);
      E.lum = E.lum.filter((l) => l.t < 1);
      for (const g of E.co) {
        g.age += dt;
        if (g.q) g.q = Math.min(1, g.q + dt / 0.5);
        else if (E.mes.g !== g) {
          /* chez Zeni, la fleur va seule à la couronne ; et si la mésange est déjà occupée, la suivante ne l'attend pas */
          if (!g.vole && !g.f.pris && (E.fini || g.age > (L.star ? 3.2 : ECLOSE))) (g.vole = g.f.pris = 1), (E.saut = 0.8);
          if (g.vole && (g.t += dt / 0.9) >= 1) this.pose(g);
        }
      }
      L.star && this.oiseau(dt);
    },
    zeni(F) {
      const [x, y] = ICI(),
        d = F ? Math.abs(Math.sin(F * 4)) * 9 * cl(4 - F) : Math.abs(Math.sin(X.E().saut * 7.85)) * 6;
      return [x, y - 1 - d, F ? Math.sin(F * 4) * 0.1 * cl(4 - F) : 0, 0];
    },
    mesange() {
      const E = X.E(),
        m = E.mes;
      c.save();
      c.translate(m.x, m.y + (m.chez ? -Math.abs(Math.sin(E.saut * 7.85)) * 7 : Math.sin(E.t * 2.6) * 2));
      c.scale(m.s, 1);
      if (m.g) fleurR(27, -3, 10, m.g.f.col, E.t * 0.4);
      vedette(c, "oiseau", 0, 0, 1.2, E.fini || E.zf === "ok" ? "ok" : "n", 0, E.t);
      c.restore();
    },
    fond() {
      const E = X.E(),
        f = !E.fini && this.cible();
      if (f) {
        /* le bouton qui boit la lumière luit, un peu plus à chaque fusion ; c'est lui-même qui grossit et s'entrouvre (fleurZ) */
        const e = f.m / f.st;
        halo(c, f.x, f.y - 7, 32 + 12 * e + 3 * Math.sin(E.t * 2.4) + 9 * f.sec, "#fff3b0", 0.95);
      }
    },
    devant() {
      const E = X.E(),
        F = E.fini,
        [x, y, r] = this.zeni(F),
        n = E.fleurs.length,
        m = E.mes,
        la = L.star && !m.chez;
      X.ombre(x, ICI()[1] + (L.star ? 27 : 20), L.star ? 40 : 22);
      if (L.star) this.nid();
      else X.unZeni(x, y, 1.3, r, F ? 0.4 : 0);
      /* les places : celles qui restent se voient en transparence */
      const N = Array.from({ length: n }, (_, i) => this.place(i));
      if (!L.star) {
        const P = N.flatMap(([a, b]) => [a, b + 1.5]);
        trait(c, P, 4, "#4f9a55");
        N.forEach(([a, b], i) => feuilleF(c, a, b + 1, 11, 4, i < n / 2 ? 2.6 : 0.5, i % 2 ? "#6cc060" : "#84d06a"));
      }
      N.forEach(([a, b, z], i) => {
        const g = E.co[i];
        if (!g || !g.q) {
          /* la fleur qui manque, comme un dessin à colorier */
          fleurR(a, b, z * 0.95, "#f3f0ff", i, L.star ? 0.5 : 0.62);
        }
      });
      E.co.forEach((g, i) => {
        if (!g.q) return;
        const [a, b, z] = N[i];
        fleurR(a, b, z * 1.12 * doux(g.q) * (1 + 0.35 * Math.sin(g.q * PI)), g.f.col, i);
      });
      if (la) this.mesange();
      /* ce que veut la vedette : une fleur */
      const f = !F && this.cible();
      if (f && (!L.star || m.chez)) {
        const bx = x + 52,
          by = ICI()[1] - 17 + Math.sin(E.t * 1.6) * 1.2;
        c.fillStyle = "#fffdf4";
        for (const [a, b, q] of [[bx - 19, by + 13, 2], [bx - 15, by + 7, 3], [bx, by, 13]]) rond(c, a, b, q), c.fill();
        fleurR(bx, by, 8.6, f.col, Math.sin(E.t) * 0.1);
      }
      /* les fleurs qui volent toutes seules */
      E.co.forEach((g, i) => {
        if (g.q || !g.vole) return;
        const u = doux(g.t),
          [a, b] = N[i];
        fleurR(lerp(g.f.x, a, u) + Math.sin(u * PI) * (g.f.x < a ? -14 : 14), lerp(g.f.y, b, u) - Math.sin(u * PI) * 22, lerp(15, 7, u), g.f.col, u * 5);
      });
      /* la lumière d'une fusion, jusqu'au bouton */
      for (const l of E.lum) filante(l.x, l.y, l.f.x, l.f.y - 6, doux(l.t), 1, l.z);
    },
    /* le nid de la mésange, vide quand elle est partie chercher une fleur */
    nid() {
      const [x, y0] = ICI(),
        E = X.E(),
        m = E.mes;
      c.save();
      c.translate(x, y0 + 10);
      c.scale(NID, NID);
      piece(c, "nid0", 50, "", [-36, -12, 72, 20], (c) => {
        ell(c, 0, 0, 31, 9);
        c.fillStyle = deg(c, -9, 9, "#5e4133", "#8a6248");
        c.fill();
      });
      c.restore();
      if (m.chez) this.mesange();
      c.save();
      c.translate(x, y0 + 10);
      c.scale(NID, NID);
      piece(c, "nid1", 50, "", [-38, -6, 76, 26], (c) => {
        c.beginPath();
        c.moveTo(-33, -2);
        c.bezierCurveTo(-20, 9, 20, 9, 33, -2);
        c.bezierCurveTo(33, 10, 20, 17, 0, 17);
        c.bezierCurveTo(-20, 17, -33, 10, -33, -2);
        c.closePath();
        c.fillStyle = deg(c, -2, 17, "#b98d5e", "#7d573c");
        c.fill();
        for (let i = 0; i < 46; i++) {
          const a = -31 + (i % 23) * 2.8,
            b = 3 + rnd(i) * 11 - (a / 33) ** 2 * 7;
          trait(c, [a - 6, b - 2, a, b + 1.6, a + 7, b - 1 - rnd(i * 3) * 2], 1.3, ["#d9b07a", "#a4754c", "#ecca94", "#8a5f42"][i % 4]);
        }
      });
      c.restore();
    },
  };
  /* ---------- 22 : la pile est dans un hamac ; chaque fusion le berce, et Zeni s'endort dessous ---------- */
  const hamac = {
    neuve() {
      X.E().ha = { but: 0, u: 0, s: 1 };
      HAMAC.a = HAMAC.w = 0;
      tendH();
    },
    ou: () => cl(X.E().ha.but / L.eveil),
    garde: () => X.E().ha.but,
    rends(v) {
      X.E().ha.but = v;
      return (X.E().ha.u = v / L.eveil);
    },
    fusion(k, x, y, n) {
      const E = X.E(),
        h = E.ha;
      if (E.fini) return;
      h.but = Math.min(L.eveil, h.but + gain(k, n));
      /* une petite poussée, toujours dans le sens où il va déjà */
      HAMAC.w += (Math.sign(HAMAC.w) || h.s) * 0.028;
      const u = this.ou();
      X.fV.style.opacity = u;
      if (E.nf === 1) X.unefois("lum", "Chaque fusion berce le hamac.", 4.2);
      if (u > 0.5) X.unefois("moitie", "Ses yeux se ferment…", 3);
      if (u > 0.84) X.unefois("bientot", "Chut… encore un tout petit peu.", 3);
      if (u >= 1) X.gagne();
    },
    avance(dt) {
      const E = X.E(),
        h = E.ha,
        a0 = HAMAC.a,
        m = CALME ? 0.02 : 0.062;
      h.u = vers(h.u, this.ou(), 1.4, dt);
      /* un balancier très lent, qu'un souffle entretient */
      HAMAC.w += (-2.1 * HAMAC.a - 0.22 * HAMAC.w + 0.02 * Math.sin(E.t * 1.45)) * dt;
      HAMAC.a = cl(HAMAC.a + HAMAC.w * dt, -m, m);
      if (Math.abs(HAMAC.a) === m) HAMAC.w *= 0.5;
      const d = HAMAC.a - a0,
        co = Math.cos(d),
        si = Math.sin(d);
      tendH();
      for (const b of CORPS) {
        if (!(b.dort || b.colle > 0)) continue;
        const dx = b.x - 180,
          dy = b.y - HAMAC.y,
          x = 180 + dx * co - dy * si,
          y = HAMAC.y + dx * si + dy * co;
        if (b.lx !== undefined) (b.lx += x - b.x), (b.ly += y - b.y), (b.la += d);
        b.px += x - b.x;
        b.py += y - b.y;
        b.x = x;
        b.y = y;
        b.a += d;
        place(b);
      }
    },
    cherche: (x, y) => surVedette(x, y) && (() => montre(180, HAMAC.y + HAMAC.h, "Chaque fusion berce le hamac.")),
    zeni() {
      const [x, y] = ICI();
      return [x + 6, y - 2, 0, 0];
    },
    /* derrière les fruits : les cordes, et l'autre bord de la toile */
    fond() {
      for (const s of [-1, 1]) {
        const [x, y] = pointH(s),
          X0 = 180 + s * 172,
          Y0 = HAMAC.y - 48;
        for (const d of [-5, 0, 5]) trait(c, [X0, Y0, (X0 + x) / 2 + s * 2, (Y0 + y) / 2 + 5 + d * 0.5, x, y + d], 1.7, "#e8cf9e");
        /* la corde fait deux tours sur le tronc */
        for (const d of [-3, 1.4, 5.8]) trait(c, [180 + s * 190, Y0 + d - 2, 180 + s * 174, Y0 + d + 4, 180 + s * 165, Y0 + d - 1], 4, d > 1 && d < 2 ? "#f1dcae" : "#d9bb85");
      }
      const P = [];
      for (let i = 0; i <= 24; i++) P.push(pointH(-1 + i / 12));
      c.beginPath();
      P.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y));
      for (let i = 24; i >= 0; i--) {
        const u = -1 + i / 12;
        c.lineTo(P[i][0], P[i][1] - 30 * (1 - u * u));
      }
      c.closePath();
      const g = c.createLinearGradient(0, HAMAC.y + HAMAC.h - 34, 0, HAMAC.y + HAMAC.h);
      g.addColorStop(0, "#d98a86");
      g.addColorStop(1, "#a85a78");
      c.fillStyle = g;
      c.fill();
      c.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = -1 + i / 12;
        c[i ? "lineTo" : "moveTo"](P[i][0], P[i][1] - 30 * (1 - u * u));
      }
      c.strokeStyle = "#f6c9a8";
      c.lineWidth = 2.6;
      c.stroke();
    },
    /* devant : l'épaisseur de la toile, ses rayures et ses franges, sous les fruits */
    devant() {
      const E = X.E(),
        N = 28,
        ep = (u) => 3 + 13 * (1 - u ** 4),
        P = [];
      for (let i = 0; i <= N; i++) P.push([...pointH(-1 + (2 * i) / N), -1 + (2 * i) / N]);
      /* les franges, qui traînent un peu derrière le mouvement */
      for (let i = 3; i < N - 2; i++) {
        const [x, y, u] = P[i],
          k = -HAMAC.w * 60 + Math.sin(E.t * 1.6 + i) * 0.8;
        trait(c, [x, y + ep(u) - 1, x + k * 0.4, y + ep(u) + 5, x + k, y + ep(u) + 10], 2.2, i % 2 ? "#fff1d6" : "#f6b58e");
      }
      const bande = (a, b, col) => {
        c.beginPath();
        P.forEach(([x, y, u], i) => c[i ? "lineTo" : "moveTo"](x, y + a * ep(u)));
        for (let i = N; i >= 0; i--) c.lineTo(P[i][0], P[i][1] + b * ep(P[i][2]));
        c.closePath();
        c.fillStyle = col;
        c.fill();
      };
      bande(-0.06, 1, "#f08a7c");
      bande(0.2, 0.36, "#fff1d6");
      bande(0.46, 0.7, "#ffc66e");
      bande(0.8, 1, "#d96a72");
      bande(-0.06, 0.08, "#ffc0a4");
      /* les anneaux de bois, à chaque bout */
      for (const s of [0, N]) {
        const [x, y] = P[s];
        rond(c, x, y + 1, 6);
        c.lineWidth = 3.4;
        c.strokeStyle = "#a8744e";
        c.stroke();
        c.lineWidth = 1.2;
        c.strokeStyle = "#e0b184";
        c.stroke();
      }
      /* Zeni, dessous, sur un lit de feuilles */
      const F = E.fini,
        u = F ? 1 : E.ha.u,
        [x, y] = this.zeni(),
        dort = u > 0.62;
      X.ombre(x, y + 22, 36);
      for (const [a, b, l, r] of [[-30, 21, 26, -0.16], [30, 21, 26, PI + 0.16], [-22, 24, 24, 0.12], [22, 24, 24, PI - 0.12], [-10, 25, 24, 0]]) feuilleF(c, x + a, y + b, l, 8, r, "#6cbf66");
      const f0 = E.zf;
      if (!F) E.zf = dort ? "c" : u > 0.3 && E.t % 6 < 1.1 ? "oh" : (E.t % 4.3) < 0.13 ? "c" : "n";
      c.save();
      c.translate(x, y + 18);
      c.scale(1 + 0.018 * Math.sin(E.t * 1.7) * u, 1 - 0.022 * Math.sin(E.t * 1.7) * u);
      X.heros(0, -18, 1.25, F ? "c" : E.zf, 0.1 * (F ? 1 : u));
      c.restore();
      if (!F) E.zf = f0;
      for (const [a, b, l, r] of [[-26, 24, 22, 0.3], [26, 24, 22, PI - 0.3], [-4, 27, 20, -0.1]]) feuilleF(c, x + a, y + b, l, 6.5, r, "#8ad06f");
      if (dort) {
        /* ses petits z */
        c.textAlign = "center";
        for (let i = 0; i < 3; i++) {
          const q = (E.t * 0.34 + i / 3) % 1;
          c.globalAlpha = Math.sin(q * PI) * 0.85 * cl((u - 0.62) * 8);
          c.font = `800 ${9 + q * 8}px Inter, system-ui, sans-serif`;
          c.fillStyle = "#fff";
          c.fillText("z", x + 24 + q * 16 + Math.sin(q * 6) * 3, y - 14 - q * 34);
        }
        c.globalAlpha = 1;
      }
      /* le soir, des lucioles */
      if (u > 0.5)
        for (let i = 0; i < 12; i++) {
          const a = cl((u - 0.5) * 2.4) * (0.4 + 0.6 * Math.max(0, Math.sin(E.t * 1.3 + i * 2.2)));
          halo(c, 30 + rnd(i + 4) * 300 + Math.sin(E.t * 0.5 + i * 2) * 14, lerp(HAMAC.y - 60, MONDE.H - 20, rnd(i * 3 + 1)) + Math.cos(E.t * 0.6 + i) * 10, 9, "#f6ff9e", a);
        }
    },
  };
  /* ---------- le panier : ce qu'on garde est posé dedans, sur un linge ---------- */
  const panier = (x, y, E) => {
    const k = E.reserve,
      q = k < 0 ? 0 : doux(cl((1 - E.rs) / 0.5)),
      b = 1 + 0.06 * Math.sin(cl(E.rs) * PI);
    halo(c, x, y - 2, 50, "#fff2c8", 0.42);
    c.save();
    c.translate(x, y + 24);
    c.scale(2 - b, b);
    c.translate(0, -24);
    /* l'anse, derrière */
    c.lineCap = "round";
    for (const [w, col] of [[6, "#8f6440"], [3, "#d8a970"]]) {
      c.beginPath();
      c.ellipse(0, 0, 27, 34, 0, PI * 1.06, PI * 1.94);
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
    piece(c, "panF", 50, "", [-36, -12, 72, 24], (c) => {
      ell(c, 0, 0, 32, 8.6);
      c.fillStyle = "#6f4a34";
      c.fill();
      /* le linge */
      c.beginPath();
      c.moveTo(-30, 0);
      c.bezierCurveTo(-22, -10, 22, -10, 30, 0);
      c.bezierCurveTo(20, 8, -20, 8, -30, 0);
      c.fillStyle = "#fff6ec";
      c.fill();
      halo(c, 0, 4, 20, "#d9a08a", 0.4);
    });
    if (k >= 0) {
      const i = 1 - q,
        dx = E.vient[0] - x,
        dy = E.vient[1] - y;
      dessineObjet(c, k, i * i * dx, i * i * dy + 2 * i * q * -90 - q * q * 8, lerp(16 / OBJ[k].r, 1, i * i), { ...REPOS, t: E.t });
    }
    piece(c, "panD", 50, "", [-36, -4, 72, 34], (c) => {
      c.beginPath();
      c.moveTo(-32, 0);
      c.bezierCurveTo(-22, 9, 22, 9, 32, 0);
      c.bezierCurveTo(31, 14, 27, 23, 22, 26);
      c.quadraticCurveTo(0, 30, -22, 26);
      c.bezierCurveTo(-27, 23, -31, 14, -32, 0);
      c.closePath();
      c.fillStyle = deg(c, 0, 28, "#dcae74", "#9c6b45");
      c.fill();
      c.save();
      c.clip();
      /* l'osier : des brins qui passent dessus, dessous */
      for (let r = 0; r < 5; r++)
        for (let i = -6; i < 7; i++) {
          const X0 = i * 7.4 + (r % 2) * 3.7,
            Y0 = 6.4 + r * 5 - Math.abs(X0 / 32) ** 2 * 5;
          trait(c, [X0 - 3.6, Y0 + 0.6, X0, Y0 - 2.6, X0 + 3.6, Y0 + 0.6], 3.3, r % 2 ? "#e9c08a" : "#c99560");
          trait(c, [X0 - 3.4, Y0 + 2.4, X0, Y0 - 0.4, X0 + 3.4, Y0 + 2.4], 0.9, "rgba(94,56,34,.4)");
        }
      c.restore();
      /* le bord tressé, et le linge qui retombe en trois pointes */
      trait(c, [-32, 0, 0, 13, 32, 0], 5, "#a9764c");
      trait(c, [-31, -0.8, 0, 11.6, 31, -0.8], 2.2, "#edca96");
      for (const [a, y0] of [[-13, 4.4], [0, 6], [13, 4.4]]) {
        c.beginPath();
        c.moveTo(a - 8, y0 - 3);
        c.quadraticCurveTo(a, y0 + 1, a + 8, y0 - 3);
        c.quadraticCurveTo(a + 3, y0 + 6, a, y0 + 10);
        c.quadraticCurveTo(a - 3, y0 + 6, a - 8, y0 - 3);
        c.fillStyle = "#fff6ec";
        c.fill();
        trait(c, [a - 5, y0, a, y0 + 3.4, a + 5, y0], 1.1, "#f08a8a");
      }
    });
    c.restore();
  };
  /* ---------- le moulin à vent : chaque chaîne colore ses ailes ; plein, il tourne tout seul ---------- */
  const AILES = ["#ff7a86", "#ffb14a", "#ffe06a", "#8fd86c", "#6cc9ec", "#b48af0"];
  const moulin = (x, y, E) => {
    const w = E.eau,
      pl = E.vague >= 1,
      p = pl ? 0.5 + 0.5 * Math.sin(E.t * 3) : 0,
      Y = y - 8;
    halo(c, x, Y, 40 + w * 14 + p * 9 + E.recu * 14, "#fff2b8", 0.24 + 0.24 * w + (pl ? 0.36 : 0) + 0.4 * E.recu);
    trait(c, [x, Y, x + 1, Y + 20, x, Y + 38], 5, "#9c6b45");
    trait(c, [x - 1, Y, x, Y + 20, x - 1, Y + 38], 1.6, "#dcae74");
    c.save();
    c.translate(x + Math.sin(E.non * 16) * 4 * E.non, Y);
    c.scale(1 + p * 0.06 + E.recu * 0.07, 1 + p * 0.06 + E.recu * 0.07);
    c.save();
    c.rotate(E.tour * 1.3 + 0.2);
    AILES.forEach((col, i) => {
      const on = doux(cl(w * 6 - i));
      c.save();
      c.rotate((i * TAU) / 6);
      /* l'aile et son pli */
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(4, -12, 6, -22, 0, -27);
      c.bezierCurveTo(12, -26, 19, -19, 17.5, -10);
      c.bezierCurveTo(14, -6, 6, -3, 0, 0);
      c.closePath();
      c.fillStyle = mix("#f3eee6", col, on);
      c.fill();
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(4, -12, 6, -22, 0, -27);
      c.bezierCurveTo(9, -20, 9, -10, 0, 0);
      c.closePath();
      c.fillStyle = mix("#d9d2cc", mix(col, "#7a3a78", 0.24), on);
      c.fill();
      c.restore();
    });
    c.restore();
    rond(c, 0, 0, 4.6);
    c.fillStyle = "#ffcf5a";
    c.fill();
    rond(c, -1.2, -1.4, 1.6);
    c.fillStyle = "#fff6d6";
    c.fill();
    c.lineCap = "round";
    c.lineWidth = 3.4;
    c.strokeStyle = "rgba(255,255,255,.34)";
    c.beginPath();
    c.arc(0, 0, 32, 0, TAU);
    c.stroke();
    if (w > 0.015) {
      c.strokeStyle = pl ? "#fff3c4" : "#ffd45e";
      c.beginPath();
      c.arc(0, 0, 32, -PI / 2, -PI / 2 + TAU * Math.min(1, w));
      c.stroke();
    }
    c.restore();
  };
  return {
    20: herisson,
    21: fleurs,
    22: hamac,
    ...suiteDuVerger(X, L, { gain, ICI, montre, filante }),
    surVedette,
    cherche: (x, y) => (X.E().fini ? null : X.quoi().cherche(x, y)),
    commandes() {
      montreD();
      const E = X.E(),
        { RES, VAG, SUI } = X.pos();
      panier(RES.x, RES.y, E);
      X.ecrit(window.T("Garder"), RES.x, RES.y + 41, 0.95);
      moulin(VAG.x, VAG.y, E);
      X.ecrit(window.T("Réunir"), VAG.x, VAG.y + 41, E.vague >= 1 || SAI.neige ? 1 : 0.7);
      if (!E.fini) {
        const k = E.suivant;
        /* le suivant attend sur une souche */
        ell(c, SUI.x, SUI.y + 19, 20, 6);
        c.fillStyle = "#8a6248";
        c.fill();
        c.beginPath();
        c.moveTo(SUI.x - 18, SUI.y + 16);
        c.lineTo(SUI.x - 19, SUI.y + 24);
        c.quadraticCurveTo(SUI.x, SUI.y + 31, SUI.x + 19, SUI.y + 24);
        c.lineTo(SUI.x + 18, SUI.y + 16);
        c.closePath();
        c.fillStyle = "#9a7152";
        c.fill();
        ell(c, SUI.x, SUI.y + 16, 18.4, 5.4);
        c.fillStyle = "#e6c594";
        c.fill();
        c.strokeStyle = "rgba(138,98,72,.6)";
        c.lineWidth = 1;
        ell(c, SUI.x, SUI.y + 16, 11, 3.1);
        c.stroke();
        const z = Math.min(0.72, 17 / OBJ[k].r);
        dessineObjet(c, k, SUI.x, SUI.y + 17 - OBJ[k].r * z * 0.92, z, { ...REPOS, t: E.t });
        X.ecrit(window.T("Suivant"), SUI.x, SUI.y + 41, SAI.neige ? 1 : 0.86);
      }
    },
    /* le rameau et le fruit qu'on va lâcher, d'un seul tenant : dès que l'autre est tombé, la tige remonte un peu, un bourgeon se forme au bout,
       puis tige et fruit grandissent ensemble. vol = [x, y, taille] : le fruit revient du panier, et la tige descend le chercher */
    pend(k, x, vol) {
      const E = X.E(),
        O = OBJ[k],
        p = 0.78, /* où la tige entre dans le fruit */
        y = BRANCHE.y - 6,
        court = y + 17,
        q = cl(E.ap / 0.2),
        v = E.ap >= 1 ? 1 : doux(cl((E.ap - 0.12) / 0.88)),
        ne = E.ap >= 1 ? 1 : cl((E.ap - 0.08) / 0.14), /* le bourgeon n'existe qu'une fois l'autre fruit parti */
        z = lerp(0.1, 1, v) * ne,
        T = lerp(lerp(E.bout ? X.yL() - E.bout * p : court, court, Math.sin((q * PI) / 2)), Math.max(court, X.yL() - O.r * p), v),
        a = cl((E.but - E.x) * 0.012, -0.3, 0.3),
        m = (y + T) / 2,
        d = 2.4 * cl((T - y) / 60);
      trait(c, [x - 1, y, x + d, m, x, T + 1], 2.8, "#7a5240");
      trait(c, [x - 1.6, y, x + d - 0.6, m, x - 0.6, T], 1, "#c79a6e");
      const V = SAI.tige || ["#6cc060", "#84d06a"];
      feuilleF(c, x + 1, y + 9, 13, 4.6, 0.5, V[0]);
      feuilleF(c, x, y + 7, 11, 4, 2.7, V[1]);
      /* le bourgeon, que le fruit recouvre en grossissant */
      if (v < 1 || vol) {
        ell(c, x, T + 2, 3.2 * ne, 4.4 * ne);
        c.fillStyle = "#8fcf6a";
        c.fill();
        feuilleF(c, x, T - 1, 6 * ne, 2.4 * ne, 0.7, "#5fae55");
        feuilleF(c, x, T - 1, 6 * ne, 2.4 * ne, 2.5, "#6cc060");
      }
      const o = { ...REPOS, t: E.t, ry: 1, vx: (E.but - E.x) * 8, k: 1 };
      if (z < 0.02 && !vol) return;
      if (vol) dessineObjet(c, k, vol[0], vol[1], vol[2], o, 0);
      else dessineObjet(c, k, x - Math.sin(a) * O.r * p * z, T + Math.cos(a) * O.r * p * z, z, o, a);
    },
    /* ce qui vole dans l'air, au fond : des pétales, des feuilles, des flocons ou des lucioles, selon la saison ; avec le vent, tout file de côté */
    air() {
      const E = X.E(),
        A = SAI.air,
        v = SAI.vol,
        V = L.eau ? 1 : 0, /* il y a du vent ; w = d'où, et combien */
        w = V ? E.cour : 0,
        W = cl(Math.abs(w) * 1.6),
        pe = (E.pente || 0) * Math.sign(w),
        h = MONDE.sol - BRANCHE.y;
      if (v === "luciole") {
        for (let i = 0; i < 12; i++) {
          const a = 0.35 + 0.6 * Math.max(0, Math.sin(E.t * 1.2 + i * 2.2));
          halo(c, 30 + rnd(i + 4) * 300 + Math.sin(E.t * 0.4 + i * 2) * 18, BRANCHE.y + 50 + rnd(i * 3 + 1) * h * 0.86 + Math.cos(E.t * 0.5 + i) * 12, 8, "#f2ff9e", a);
        }
        return;
      }
      const n = v === "flocon" ? 26 : V ? 20 : v === "feuille" ? 13 : 9;
      for (let i = 0; i < n; i++) {
        const q = (E.t * (0.022 + rnd(i + 5) * 0.02) * (v === "flocon" ? 1.5 : V ? 1.4 : 1) + rnd(i + 20)) % 1,
          x0 = rnd(i) * 320,
          x = V ? 14 + ((((x0 + (E.souffle || 0) * (46 + 22 * rnd(i + 2)) + Math.sin(E.t * 0.6 + i * 2) * 8) % 332) + 332) % 332) : 20 + x0 + Math.sin(E.t * 0.5 + i * 2) * 26,
          y = BRANCHE.y + 14 + q * h,
          a = V ? 0.9 * cl((x - 14) / 26) * cl((346 - x) / 26) * cl(Math.sin(q * PI) * 3) : 0.75 * Math.sin(q * PI),
          k = A[i % A.length];
        if (v === "flocon") {
          c.globalAlpha = a;
          rond(c, x, y, 1.6 + rnd(i + 9) * 1.8);
          c.fillStyle = "#ffffff";
          c.fill();
          c.globalAlpha = 1;
        } else if (v === "feuille") {
          c.globalAlpha = a;
          feuilleF(c, x, y, 11 + rnd(i + 9) * 4, 4.4, (V ? (E.souffle || 0) * 1.6 + E.t * 0.6 : E.t * 0.8) + i, k);
          c.globalAlpha = 1;
        } else petaleV(c, x, y, 3.6 + rnd(i + 9) * 1.6, (V ? (E.souffle || 0) * 1.6 + E.t * 0.6 : E.t * 0.8) + i, a, k);
      }
      /* le vent se voit : de longs filets clairs, avec une petite boucle au bout */
      if (V) {
        c.lineCap = "round";
        for (let i = 0; i < 5; i++) {
          const u = (E.t * (0.2 + 0.04 * (i % 3)) + rnd(i + 11)) % 1,
            x = lerp(-10, 380, w > 0 ? u : 1 - u),
            y = BRANCHE.y + 70 + ((i + 0.5) / 5) * h * 0.72,
            d = w > 0 ? -1 : 1;
          c.globalAlpha = 0.5 * Math.sin(u * PI) * W;
          c.strokeStyle = "#ffffff";
          c.lineWidth = 2.2;
          c.beginPath();
          for (let j = 16; j >= 0; j--) {
            const X0 = x + d * j * 5;
            X0 > 15 && X0 < 345 && c.lineTo(X0, y + pe * (X0 - 180) * 0.34 + Math.sin(X0 / 24 + i) * 4);
          }
          if (x > 20 && x < 340) for (let j = 0; j <= 10; j++) c.lineTo(x - d * Math.sin(j * 0.52) * 7, y + pe * (x - 180) * 0.34 + Math.sin(x / 24 + i) * 4 - 7 + Math.cos(j * 0.52) * 7);
          c.stroke();
        }
        c.globalAlpha = 1;
      }
    },
  };
}
