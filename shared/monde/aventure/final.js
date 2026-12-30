/* Aventure, la fin de l'histoire. Après l'adieu (adieu.js), Zeni remonte tout seul à travers les dix chapitres : chaque gardien apaisé
   attend dans l'ombre, et s'allume quand il passe. En haut, il fait nuit ; l'étoile lui répond d'en bas, avec leurs deux notes. Puis un
   brin de laine tire doucement sur lui : Filou l'a suivi depuis le fond. Rien ne l'annonce avant ce brin.
   Tout se passe sur la carte, qui sait déjà peindre toute la mer. Un doigt posé le fait nager plus vite ; rien d'autre à faire.
   av:fn = 1 + le tour où elle a été vue, comme av:vu. Au premier, Filou devient un compagnon (compagnon-filou.js). */
const finVue = () => (st.get("av:fn", 0) | 0) > lisZ().tour,
  /* sur la carte, il n'est plus à côté de la Solitude : il est venu aider contre le Vacarme, puis il a suivi Zeni */
  filouParti = () => !!(S && S.finit) || finVue(),
  /* où ils se reposent à la fin, et d'où on les regarde */
  ZHAUT = { x: 168, y: EAU0 - 7 },
  FHAUT = { x: 268, y: EAU0 + 23 },
  camHaut = (H) => EAU0 - H * 0.16,
  /* la lueur de l'étoile, tout au fond ; sur un petit écran, un peu plus haut, pour ne pas être coupée */
  lueurFond = (H) => EAU0 + Math.min(250, H * 0.34 - 34);
/* ce qui passe devant eux */
function devantNuit(c, V, t, a = 1) {
  c.save();
  c.translate(0, EAU0);
  Nuit.devant(c, V, t, a);
  c.restore();
}
/* le brin, de la pince de Filou jusqu'à Zeni ; mou, il pend dans l'eau */
function brinEntre(c, a, b, mou) {
  long(
    c,
    (d) => {
      c.moveTo(a.x, a.y + d);
      c.bezierCurveTo(lerp(a.x, b.x, 0.34), lerp(a.y, b.y, 0.34) + mou + d, lerp(a.x, b.x, 0.66), lerp(a.y, b.y, 0.66) + mou + d, b.x, b.y + d);
    },
    LAINES[0],
    4.6,
  );
}
/* les dix gardiens apaisés, tout au fond (nuit-mer.js) */
const auFond = (c, t, a, C) => {
  c.save();
  c.translate(0, EAU0);
  Nuit.veillent(c, t, a, C.H0 * 0.34 - 88 / C.u, C.V.R - C.V.L > 640 ? 1 : 0);
  c.restore();
};
/* tous les deux, à la surface, portés par la même houle (nuit-mer.js) */
const dansFilou = (c, x, y, t, o) => {
  c.save();
  c.translate(x, y);
  c.rotate(penche(x, t) * 0.8);
  filou(c, 0, 0, 0.86, { t, coq: "bobine", ...o });
  c.restore();
};
function ensemble(c, C, t) {
  const f = { x: FHAUT.x, y: FHAUT.y + porte(FHAUT.x, t) };
  auFond(c, t, cl((EAU0 - C.cam.y + C.H0 / 2) / (C.H0 * 0.6)), C);
  halo(c, 214, lueurFond(C.H0) + 12, 74, "#ffdf9a", 0.42 + 0.16 * Math.sin(t * 1.4));
  brinEntre(c, { x: f.x - 34, y: f.y - 34 }, { x: C.zp.x + 13, y: C.zp.y - 12 + C.flot() }, 26);
  dansFilou(c, f.x, f.y, t, { f: "n", bras: 0.35, regard: [-0.6, -0.75] });
}

Object.assign(Aventure.prototype, {
  /* depuis la carte : l'adieu, puis la suite */
  versFin() {
    if (this.et !== "mer" || this.attend || this.carte.occupe) return;
    this.entre(TOTAL - 1, 0, 0, 1);
  },
  finale() {
    const C = this.carte,
      N = this.niv,
      H = C.H0,
      G0 = (c) => c * HC + 868,
      fx = FX(),
      Y0 = G0(9) + 210;
    if (this.finit || !N) return;
    this.finit = 1;
    this.attend = 1;
    this.etat("mer");
    this.r0.dataset.fin = 1;
    el("avnom").classList.remove("avon");
    this.tais();
    Son.tension(0);
    Son.silence();
    Son.seule(1);
    this.tir = null;
    Object.assign(C, { n: TOTAL, rg: TOTAL, tete: TOTAL, sel: -1, v: 0, hum: "n", al: new Float32Array(10), nuit: 0, tr: [], trl: [] });
    C.ouv.fill(1);
    C.cache(0);
    C.h = { z: 1.24, e: 0, vie: 0, fl: 1 };
    C.zp = { x: 200, y: Y0 + H * 0.5, r: 0 };
    C.sp = C.zp;
    C.cam = { x: 200, y: Y0 - H * 0.1, z: 1 };
    this.sale = 1;
    /* par où il passe : le long du fil, et à côté de chaque gardien */
    const xFil = (y) => {
        if (y >= FILP[FILP.length - 1].y) return 200;
        if (y <= FILP[0].y) return lerp(200, FILP[0].x, cl((y + 60) / (FILP[0].y + 60)));
        let a = 0,
          b = FILP.length - 1;
        while (b - a > 1) {
          const m = (a + b) >> 1;
          FILP[m].y < y ? (a = m) : (b = m);
        }
        return lerp(FILP[a].x, FILP[b].x, (y - FILP[a].y) / (FILP[b].y - FILP[a].y || 1));
      },
      route = (y) => {
        let x = xFil(y);
        for (let k = 0; k < 10; k++) {
          const e = Math.exp(-(((y - G0(k) + 6) / 104) ** 2));
          if (e > 0.01) x = lerp(x, 200 + (k % 2 ? 1 : -1) * 116, e);
        }
        return x;
      };
    let v = 40,
      t = 0,
      en = 0 /* la surface */,
      y1 = 0,
      c1 = 0,
      content = 0,
      ts = 0,
      ts0 = 0,
      echo = 0 /* l'étoile brille, tout au fond */,
      ant = 0,
      tire = 0 /* le brin est tendu */,
      vu = 0 /* Filou sort de l'eau */,
      par = 0,
      bas2 = 0,
      saut = 0,
      fini = 0;
    const passe = (x) => ts0 < x && ts >= x,
      joue = (L, w, d, e) => L.forEach((n, i) => setTimeout(() => S === this && Son.note(n, w, d), i * e));
    const F0 = () => ({
      x: FHAUT.x + 16 * (1 - par) + 22 * (1 - vu),
      y: lerp(EAU0 + H * 0.34 + 96, FHAUT.y, vu) - Math.sin(cl(saut) * PI) * 26 + porte(FHAUT.x, C.t) * vu,
    });
    const attache = () => ({ x: C.zp.x + (C.zp.dx || 0) + 13, y: C.zp.y - 12 + C.flot() });
    /* ce qui passe derrière Zeni : l'étoile au loin, le brin, et Filou */
    C.sousEau = (c, T) => {
      if (en) auFond(c, T, doux((en - 0.5) * 2) * (1 - bas2) * (1 - 0.45 * echo), C);
      if (echo > 0.01) {
        const y = lueurFond(H);
        halo(c, 214, y, 60 + 60 * echo, "#ffdf9a", 0.75 * echo);
        for (const k of [0, 0.4]) {
          const u = 1 - echo - k * 0.3;
          if (u <= 0) continue;
          rond(c, 214, y, 20 + u * 190);
          c.lineWidth = 3 * echo;
          c.strokeStyle = `rgba(255,232,176,${0.5 * echo})`;
          c.stroke();
        }
      }
      if (ant > 0.01) {
        const a = attache();
        halo(c, a.x - 8, a.y - 30, 30 + 26 * ant, "#ffe7a0", 0.8 * ant);
      }
      if (ts > 10.2) {
        const f = F0(),
          bout = { x: f.x - 34, y: f.y - 34 }; /* tendu depuis le noir, sous l'image : on ne voit pas encore qui tire */
        /* il l'a déroulé tout le long du chemin : le brin monte avec lui, entier, et la caméra le suit jusqu'au fond. Rien ne le montre avant Filou */
        if (vu > 0.01 && ts < 25) {
          const souple = (y) => (route(Math.max(0, y - 60)) + 2 * route(Math.max(0, y)) + route(Math.max(0, y + 60))) / 4; /* du fil, pas un angle */
          const y0 = Math.max(EAU0 + 60, f.y + 22),
            y1 = C.cam.y + H / 2 + 60;
          c.save();
          c.globalAlpha *= lerp(0.25, 1, cl((vu - 0.45) / 0.5)) * (1 - doux((ts - 22.6) / 2.2)); /* il se perd dans la nuit */
          long(
            c,
            (d) => {
              c.moveTo(f.x + 20 + d, f.y - 8);
              for (let y = y0; y < y1; y += 22)
                c.lineTo(lerp(f.x + 20, souple(y) + 26, cl((y - y0) / 300)) + Math.sin(y * 0.02 + T * 0.8) * 9 * cl((y - y0) / 160) + d, y);
            },
            LAINES[0],
            4.2,
          );
          c.restore();
        }
        c.save();
        c.globalAlpha *= cl((ts - 10.2) / 0.5);
        brinEntre(c, bout, attache(), lerp(26, 2, tire));
        c.restore();
        if (vu > 0.01) {
          c.save();
          /* tant qu'il n'est pas sorti, l'eau le cache presque */
          c.globalAlpha *= lerp(0.25, 1, cl((vu - 0.45) / 0.5));
          dansFilou(c, f.x, f.y, T, {
            f: ts > 14 && ts < 16 ? "rit" : "n",
            bras: ts > 13.6 && ts < 16.4 ? 1 : 0.35,
            salue: ts > 13.9 && ts < 16.2 ? 1 : 0,
            regard: ts > 24.8 && ts < 28.2 ? [-0.62, 0.8] /* vers l'étoile, tout au fond */ : ts > 21.4 ? [-0.6, -0.75] : [-1, -0.1],
          });
          c.restore();
        }
      }
    };
    C.surEau = (c, T) => {
      if (en) devantNuit(c, C.V, T, doux(en));
      fx.dessin(c);
    };
    const acte = { t: 0, d: 1e9, fin: () => {} };
    acte.f = (_, dt) => {
      t += dt;
      fx.maj(dt);
      this.fondu = 1 - cl(t / 0.9);
      if (t > 0.95 && this.niv) {
        N.voir(0);
        N.ferme();
        this.niv = null;
        this.fondu = 1;
      }
      const z = C.zp;
      content = Math.max(0, content - dt);
      echo = Math.max(0, echo - dt / 1.9);
      ant = Math.max(0, ant - dt / 1.6);
      saut = Math.max(0, saut - dt / 0.6);
      if (!en) {
        /* ---------- la remontée ---------- */
        const ch = Math.floor((C.cam.y - H * 0.62) / HC),
          q = ch >= 0 && C.im.get(ch),
          pret = ch < 0 || (q && !q.lent),
          pres = Math.min(...Array.from({ length: 10 }, (_, k) => Math.abs(z.y - G0(k)))),
          loin = cl((9.5 * HC - z.y) / (5 * HC));
        v = vers(v, lerp(320, 500, loin) * lerp(0.62, 1, cl((pres - 60) / 200)) * (this.tir ? 1.75 : 1) * (pret ? 1 : 0.3), 1.6, dt);
        const y0 = z.y;
        z.y -= v * dt;
        const x = route(z.y),
          vx = (x - z.x) / Math.max(dt, 0.004);
        z.x = vers(z.x, x, 6, dt);
        z.r = vers(z.r || 0, cl(vx * 0.0012, -0.32, 0.32), 5, dt);
        C.cam.y = vers(C.cam.y, z.y - H * 0.13, 5, dt);
        for (let k = 0; k < 10; k++) {
          const g = G0(k);
          if (y0 >= g + 116 && z.y < g + 116) {
            /* il passe : le gardien s'allume, et donne sa note */
            C.al[k] = 0.001;
            C.pul[k * 10 + 9] = 1;
            Son.note(9 - k, 0.11, 2.6);
            Son.note(12 - k, 0.035, 2);
            content = 1.3;
          }
          if (C.al[k] > 0) C.al[k] = Math.min(1, C.al[k] + dt / 0.9);
        }
        for (let k = 0; k < TOTAL; k++) if (!PTS[k].g && y0 >= PTS[k].fy && z.y < PTS[k].fy) C.pul[k] = 1;
        C.hum = content > 0 ? (content > 0.25 ? "ok" : "n") : "n";
        C.nuit = cl((760 - C.cam.y) / 900);
        if (z.y < EAU0 + 300) {
          en = 0.0001;
          y1 = z.y;
          c1 = C.cam.y;
          C.x1 = z.x;
        }
        return;
      }
      if (en < 1) {
        /* il arrive en haut, de plus en plus lentement */
        en = Math.min(1, en + dt / 2.1);
        C.hl = doux(en);
        const u = 1 - (1 - en) ** 2.2;
        z.y = lerp(y1, ZHAUT.y, u) - Math.sin(cl((en - 0.8) / 0.2) * PI) * 9;
        z.x = lerp(C.x1, ZHAUT.x, doux(en));
        z.r = vers(z.r, 0, 3, dt);
        C.cam.y = lerp(c1, camHaut(H), doux(en));
        C.nuit = Math.max(C.nuit, en);
        C.hum = "n";
        if (en > 0.86 && !C.pl) {
          C.pl = 1;
          C.gerbe = { x: z.x, t: 0 };
          Son.ploc();
        }
        return;
      }
      /* ---------- la surface, la nuit ---------- */
      ts0 = ts;
      ts += dt;
      if (passe(0.9)) this.phrase(T("Là-haut, il faisait nuit."), { top: "11%" });
      if (passe(5)) {
        parleE("appel", 0.07);
        echo = 1;
      }
      if (passe(6.6)) {
        parleE("douce", 0.06);
        ant = 1;
      }
      /* ---------- le brin de laine ---------- */
      tire =
        ts < 10.6
          ? 0
          : ts < 13
            ? vers(tire, Math.max(Math.sin(cl((ts - 10.8) / 0.55) * PI), Math.sin(cl((ts - 11.9) / 0.75) * PI), ts > 12.3 ? 0.7 : 0), 14, dt)
            : vers(tire, 0, 2, dt);
      z.dx = CALME ? 0 : 9 * tire;
      if (passe(10.85)) Son.fil(0); /* on tire doucement sur le brin */
      if (passe(11.95)) Son.fil(2);
      if (passe(12.7)) for (let i = 0; i < 3; i++) setTimeout(() => S === this && fx.pop(290 + i * 9, EAU0 + 2, 4, 40, 3), i * 240);
      /* il remonte le long de son brin, une ombre d'abord, puis il sort de l'eau d'un coup */
      vu = ts < 12.5 ? 0 : ts < 13.75 ? 0.82 * doux((ts - 12.5) / 1.25) : vers(vu, 1, 9, dt);
      if (passe(13.75)) {
        saut = 1;
        C.gerbe = { x: FHAUT.x + 14, t: 0 };
        Son.ploc();
        joue([5, 7, 9], 0.08, 0.6, 110);
        /* c'est à ce moment-là, pas avant, qu'il devient son compagnon */
        this.neuf = !amiFilou();
        st.set("av:fn", Math.max(lisZ().tour + 1, st.get("av:fn", 0) | 0));
      }
      if (passe(14.5)) fx.pop(z.x + 6, z.y - 44, 9, 70, 4);
      par = vers(par, ts > 16 ? 1 : 0, 1.6, dt);
      if (passe(16.1)) this.phrase(T("Filou l’avait suivi depuis le fond, sans rien dire."), { top: "10%" });
      if (passe(23)) this.phrase(T("Zeni n’était plus tout seul."), { top: "11%" });
      /* la phrase est lue : Filou regarde vers le fond, l'étoile brille de joie, et l'antenne de Zeni lui répond, comme au premier appel */
      if (passe(25.3)) {
        parleE("joie", 0.09);
        echo = 1;
      }
      if (passe(26.9)) {
        parleE("douce", 0.08);
        ant = 1;
      }
      /* on regarde un peu dessous : son brin descend jusqu'au fond */
      bas2 = doux((ts - 15.2) / 1.5) * (1 - doux((ts - 20.2) / 2));
      C.cam.y = camHaut(H) + H * 0.36 * bas2;
      z.y = ZHAUT.y - (ts > 14.1 && ts < 14.9 ? Math.sin(((ts - 14.1) / 0.8) * PI) * 20 * (CALME ? 0 : 1) : 0);
      z.r = CALME ? 0 : vers(z.r, ts > 12.3 && ts < 15 ? 0.13 : ts > 25.4 && ts < 28.4 ? 0.1 : 0, ts > 20 ? 3 : 6, dt);
      C.hum =
        ts < 1
          ? "n"
          : ts < 4.9
            ? "haut"
            : ts < 6.4
              ? "oh"
              : ts < 9.6
                ? "c"
                : ts < 10.8
                  ? "haut"
                  : ts < 13.9
                    ? "oh"
                    : ts < 21.6
                      ? "ok"
                      : ts < 25.4
                        ? "haut"
                        : ts < 26.8
                          ? "oh"
                          : ts < 29.2
                            ? "c"
                            : "haut";
      if (passe(22.4)) Son.seule(0); /* la musique revient, très doucement */
      if (ts > 29.8 && !fini) {
        fini = 1;
        acte.t = acte.d;
      }
    };
    acte.fin = () => this.finitFin();
    C.an.push(acte);
  },
  /* tout est dit : ils restent là, et on peut continuer */
  finitFin() {
    const C = this.carte;
    if (!this.finit) return;
    this.finit = 0;
    this.attend = 0;
    Object.assign(C, { al: null, sousEau: null, surEau: null, h: null, hum: "", pl: 0 });
    this.la = this.n = TOTAL;
    delete this.r0.dataset.fin;
    C.pose();
    montre(el("avnom"), T("Fin"), 5200, "", this.neuf ? T("Filou devient un compagnon de Zeni") : "");
    this.neuf = 0;
    this.va = null;
    if (this.cent) {
      /* les dix gardiens, tout au fond, lui rendent chacun les siennes */
      const f = C.H0 * 0.34 - 88 / C.u,
        l = C.V.R - C.V.L > 640 ? 1 : 0;
      C.gain = new Gain(this.cent, (i) => {
        const p = Nuit.veilleur(i % 10, f, l);
        return { x: p.x, y: EAU0 + p.y };
      });
      this.cent = null;
    }
    if (window.ctConte) setTimeout(() => S === this && ctConte.montre(), 5600); /* une fois « Fin » effacé */
  },
  /* on s'en va avant la fin : elle reste à voir */
  coupeFin() {
    const C = this.carte;
    if (this.niv) {
      this.niv.voir(0);
      this.niv.ferme();
      this.niv = null;
    }
    this.fondu = 1;
    C.an = [];
    this.finit = 0;
    this.attend = 0;
    Object.assign(C, { al: null, sousEau: null, surEau: null, h: null, hum: "", pl: 0 });
    this.la = this.n = C.rg = TOTAL;
    delete this.r0.dataset.fin;
    this.tais();
    Son.silence();
    Son.seule(0);
    C.pose();
    C.cam = { x: 200, y: C.duo ? camHaut(C.H0) : C.pour(C.rg), z: 1 };
    this.va = null;
    this.remonte();
  },
});
