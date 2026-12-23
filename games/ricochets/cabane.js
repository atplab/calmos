/* Ricochets : mode Cabane. L'intérieur de la petite cabane du bord du lac, sans chronomètre ni objectif : on y range
 * ses pierres, on feuillette son carnet, on regarde le lac par la fenêtre.
 *
 * Image : une toile 2D peinte par le code (rien n'est chargé) posée sur le lac WebGL : murs en planches, grande fenêtre
 * à petits bois (les carreaux sont découpés : on y voit le vrai lac du lieu, à l'heure du jeu), rebord, deux étagères,
 * table avec le carnet, une tasse et un crayon, lanterne sur le rebord. Trois couches : fond (bois, meubles), pierres
 * (vignettes + ombres), lumière (jour qui entre par la fenêtre, lanterne le soir et la nuit) ; image = (fond + pierres)
 * × lumière, puis halos, carreaux découpés, reflets sur la vitre. Recomposée seulement quand la lumière change (heure),
 * quand une pierre bouge ou quand l'écran change de taille. Le lac n'est calculé que dans la fenêtre (RICO.cadre).
 * Pierres : chaque pierre de l'étagère est rendue une fois par le programme des pierres (RICO.vignette, même forme et
 * même matière que la pierre en main), éclairée comme par la fenêtre, puis peinte dans la pièce.
 *
 * Éléments (chacun a son mini-tutoriel dans tuto.js) :
 *   étagère  galet + les 20 pierres des lieux (RC_PIERRES), dans l'ordre des lieux ; une place vide garde la forme pâle
 *            de la pierre qui viendra. Toucher une pierre : sa fiche (lieu, niveau et date de la trouvaille, effet).
 *   poche    depuis la fiche, « Emporter pour les ricochets » : c'est elle qui vient dans la main en mode Ricochets
 *            (rc:reg.poche ; sa place reste vide) ; « La reposer » remet des pierres au hasard.
 *   carnet   sur la table : tes ricochets (records rc:rec, plus haute pile rc:emp), tes lieux (étoiles, niveaux, niveaux
 *            sans fin), tes pierres (journal rc:jrn) ; pages tournées par flèches ou balayage.
 *   fenêtre  la toucher : choisir le lac que l'on voit (les lieux finis, comme pour les Ricochets libres : rc:reg.libre).
 * Sons : RCA.evenement("cabane" | "etagere" | "reposer" | "poche" | "carnet" | "page" | "fenetre") ; l'ambiance du
 * dehors devient sourde (musique.js, mode "cabane").
 * Tutoriels : window.RCCAB = repères et état.
 */
(() => {
  "use strict";
  const A = RICO.accroches,
    E = RICO.ecrans.cabane;
  const $id = (i) => document.getElementById(i);
  const sat = (x) => Math.max(0, Math.min(1, x)),
    lerp = (a, b, t) => a + (b - a) * t,
    borne = (x, a, b) => Math.max(a, Math.min(b, x)),
    lisse = (a, b, x) => {
      const t = sat((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
  const son = (n, f) => {
    try {
      RCA.evenement(n, f);
    } catch (e) {}
  };
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const calme = () => {
    try {
      return !!(window.CALM && CALM()) || matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {
      return !1;
    }
  };
  const alea = (g) => {
    let a = g >>> 0 || 1;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const rgb = (c, a) =>
    `rgba(${Math.round(borne(c[0], 0, 255))},${Math.round(borne(c[1], 0, 255))},${Math.round(borne(c[2], 0, 255))},${a == null ? 1 : a})`;
  const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
  // rectangle arrondi (navigateurs sans roundRect : rectangle simple)
  const arrondi = (x, X, Y, w, h, r) => (x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h));

  // ---------- pierres ----------
  const ORDRE = [
    "galet",
    ...Object.keys(RC_PIERRES)
      .filter((t) => RC_PIERRES[t].lieu)
      .sort((a, b) => RC_PIERRES[a].lieu - RC_PIERRES[b].lieu),
  ];
  const inv = () => RICO.sauve.get("inventaire") || {};
  const possede = (t) => t === "galet" || !!inv()[t];
  const reg = () => RICO.sauve.get("reglages");
  const poche = () => {
    const p = reg().poche;
    return p && RC_PIERRES[p] && possede(p) ? p : null;
  };
  const lieuDe = (id) => RC_LIEUX.find((L) => L.id === id);
  const nivPierre = (t) => RC_NIVEAUX.find((v) => v.pierre === t);
  const trouvaille = (t) => (RICO.sauve.get("journal") || []).find((j) => j.t === t);
  const lieux = () => {
    try {
      return RCNIV.mondesLibres();
    } catch (e) {
      return [1];
    }
  };
  // les 8 nombres d'une pierre pour le programme des pierres (posée à plat vers (0, 1, 0))
  function donnees(t, i) {
    const d = RC_PIERRES[t] || RC_PIERRES.galet,
      asp = d.asp || RC_PIERRES.galet.asp,
      f = d.forme,
      a = 0.35 + ((i * 0.61) % 1) * 0.9,
      e = new Float32Array(32);
    e.set([0, 1, 0, 3.7 + i * 5.3], 0);
    e.set([0, Math.sin(a / 2), 0, Math.cos(a / 2)], 4);
    e.set([0.088 * f[0], 0.032 * f[1], 0.072 * f[2], 1], 8);
    e.set(asp[0], 12);
    e.set(asp[1], 16);
    e.set(asp[2], 20);
    e.set([d.col[0], d.col[1], d.col[2], 0], 24);
    e.set([asp[3][0], asp[3][1], asp[3][2], 0], 28);
    return e;
  }
  // vue des vignettes : un peu au-dessus, lumière de la fenêtre (en haut, devant, à gauche)
  const VUE = {
    pitch: -0.42,
    dist: 1,
    tan: 0.078,
    sun: [-0.45, 0.8, -0.5],
    amb: [0.36, 0.36, 0.38],
    expo: 1.08,
  };
  // vignette : canvas + bas de la pierre (fraction de la hauteur) + largeur occupée
  function mesurer(cv) {
    const w = cv.width,
      h = cv.height,
      d = cv.getContext("2d").getImageData(0, 0, w, h).data;
    let bas = 0,
      x0 = w,
      x1 = 0,
      haut = h;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (d[(y * w + x) * 4 + 3] > 100) {
          bas = y;
          haut = Math.min(haut, y);
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
        }
    return { cv, bas: (bas + 1) / h, haut: haut / h, l: Math.max(1, x1 - x0) / w, cx: (x0 + x1) / 2 / w };
  }
  // silhouette d'une pierre (place vide) : la forme seule, d'une couleur
  function silhouette(cv, c) {
    const s = document.createElement("canvas");
    s.width = cv.width;
    s.height = cv.height;
    const x = s.getContext("2d");
    x.drawImage(cv, 0, 0);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = c;
    x.fillRect(0, 0, s.width, s.height);
    return s;
  }

  // ---------- état ----------
  const C = {
    on: 0, // dans la cabane (après le fondu d'entrée)
    t: 0, // temps depuis l'entrée
    P: null, // plan (disposition)
    S: 1, // échelle des toiles (px par px CSS)
    fond: null,
    pier: null,
    lum: null,
    img: null,
    spr: {}, // vignettes : type → mesure
    file: [],
    cle: "", // lumière de la dernière composition
    sale: 1, // pierres à repeindre
    fiche: null,
    carnet: -1, // page ouverte (-1 = fermé)
    lampe: 0,
    taille: "",
  };

  // ---------- disposition ----------
  function plan(W, H) {
    const h = $id("rcHaut"),
      top = Math.max(110, (h ? h.offsetHeight : 110) + 26),
      pay = W / H >= 1.15;
    if (!pay) {
      const tab = Math.round(H - Math.max(92, H * 0.105)),
        row = borne((tab - top) * 0.155, 78, 112),
        sB = tab - 20,
        sA = sB - row,
        sill = sA - row,
        wx = Math.round(W * 0.085),
        ww = W - 2 * wx;
      return {
        pay,
        W,
        H,
        top,
        tab,
        row,
        win: [wx, top, ww, sill - 22 - top],
        sill: { y: sill, dp: 18, x0: wx - 16, x1: wx + ww + 16 },
        etag: [
          { y: sA, x0: 4, x1: W - 4 },
          { y: sB, x0: 4, x1: W - 4 },
        ],
        rangs: [
          { y: sill - 6, x0: wx + 6, x1: wx + ww * 0.78, n: 5 },
          { y: sA, x0: 10, x1: W - 10, n: 8 },
          { y: sB, x0: 10, x1: W - 10, n: 8 },
        ],
        lampe: [wx + ww * 0.89, sill - 6],
        carnet: [W * 0.07, tab + (H - tab) * 0.2, Math.min(W * 0.46, 210), (H - tab) * 0.56],
        tasse: [W * 0.8, tab + (H - tab) * 0.46],
      };
    }
    const tab = Math.round(H - Math.max(78, H * 0.15)),
      sill = tab - 26,
      wx = Math.round(W * 0.05),
      ww = Math.round(W * 0.5),
      row = (sill - top - 6) / 3,
      x0 = Math.round(W * 0.6),
      x1 = W - 18;
    return {
      pay,
      W,
      H,
      top,
      tab,
      row,
      win: [wx, top, ww, sill - 22 - top],
      sill: { y: sill, dp: 18, x0: wx - 16, x1: wx + ww + 16 },
      etag: [
        { y: sill - 2 * row, x0: x0 - 10, x1: x1 + 10 },
        { y: sill - row, x0: x0 - 10, x1: x1 + 10 },
        { y: sill, x0: x0 - 10, x1: x1 + 10 },
      ],
      rangs: [
        { y: sill - 2 * row, x0, x1, n: 7 },
        { y: sill - row, x0, x1, n: 7 },
        { y: sill, x0, x1, n: 7 },
      ],
      lampe: [wx + ww * 0.86, sill - 6],
      carnet: [W * 0.12, tab + (H - tab) * 0.22, Math.min(W * 0.17, 200), (H - tab) * 0.56],
      tasse: [W * 0.47, tab + (H - tab) * 0.45],
    };
  }
  // places des pierres : [x du centre, y du bas, largeur]
  function places(P) {
    const o = [];
    P.rangs.forEach((r) => {
      const sw = (r.x1 - r.x0) / r.n;
      for (let i = 0; i < r.n; i++) o.push([r.x0 + sw * (i + 0.5), r.y, sw]);
    });
    return o.slice(0, ORDRE.length);
  }
  const largeurPierre = (P, sw) => Math.min(sw * 1.12, P.row * 0.85);

  // ---------- peinture du fond ----------
  const BOIS = [150, 108, 70],
    CHENE = [126, 86, 54],
    NOYER = [112, 74, 46],
    CREME = [228, 220, 202];
  // planches (verticales ou horizontales) avec veines, nœuds et joints
  function planches(x, r, R, base, vert, large, varie) {
    const [X, Y, Wd, Hd] = R,
      L = vert ? Wd : Hd,
      n = Math.max(1, Math.round(L / large));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * L,
        b = ((k + 1) / n) * L,
        kk = 0.84 + r() * 0.26,
        ch = (r() - 0.5) * 0.06,
        c = mix(base, [base[0] * kk * (1 + ch), base[1] * kk, base[2] * kk * (1 - ch)], varie),
        rx = vert ? X + a : X,
        ry = vert ? Y : Y + a,
        rw = vert ? b - a : Wd,
        rh = vert ? Hd : b - a;
      x.fillStyle = rgb(c);
      x.fillRect(rx, ry, rw + 0.5, rh + 0.5);
      // lumière douce le long de la planche (légèrement bombée)
      const g = vert ? x.createLinearGradient(rx, 0, rx + rw, 0) : x.createLinearGradient(0, ry, 0, ry + rh);
      g.addColorStop(0, "rgba(255,240,210,.05)");
      g.addColorStop(0.5, "rgba(255,240,210,.0)");
      g.addColorStop(1, "rgba(30,15,5,.12)");
      x.fillStyle = g;
      x.fillRect(rx, ry, rw, rh);
      // veines
      const nv = Math.round((vert ? rw : rh) / 3.2),
        len = vert ? rh : rw,
        ph = r() * 9;
      for (let i = 0; i < nv; i++) {
        const u = (i + r() * 0.8) / nv,
          am = 0.6 + r() * 2.2,
          fq = 0.008 + r() * 0.02,
          fq2 = 0.05 + r() * 0.08;
        x.strokeStyle =
          r() < 0.6 ? `rgba(60,32,14,${0.07 + r() * 0.14})` : `rgba(255,228,180,${0.03 + r() * 0.06})`;
        x.lineWidth = 0.5 + r() * 1.3;
        x.beginPath();
        for (let s = 0; s <= len; s += 6) {
          const off = Math.sin(s * fq + ph + i * 0.7) * am + Math.sin(s * fq2 + i) * 0.4,
            px = vert ? rx + u * rw + off : rx + s,
            py = vert ? ry + s : ry + u * rh + off;
          s ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
      // un nœud de temps en temps
      if (r() < 0.55) {
        const kx = vert ? rx + rw * (0.25 + r() * 0.5) : rx + rw * r(),
          ky = vert ? ry + rh * r() : ry + rh * (0.25 + r() * 0.5),
          kr = 2.5 + r() * 4.5,
          e1 = vert ? 1 : 2.4,
          e2 = vert ? 2.4 : 1;
        const gk = x.createRadialGradient(kx, ky, 0, kx, ky, kr * 1.4);
        gk.addColorStop(0, "rgba(55,28,12,.75)");
        gk.addColorStop(0.5, "rgba(80,44,20,.35)");
        gk.addColorStop(1, "rgba(80,44,20,0)");
        x.fillStyle = gk;
        x.beginPath();
        x.ellipse(kx, ky, kr * e1 * 0.8, kr * e2 * 0.8, 0, 0, 7);
        x.fill();
        for (let j = 1; j < 5; j++) {
          x.strokeStyle = `rgba(70,36,16,${0.16 - j * 0.025})`;
          x.lineWidth = 0.8;
          x.beginPath();
          x.ellipse(kx, ky, kr * e1 * (0.6 + j * 0.45), kr * e2 * (0.6 + j * 0.45), 0, 0, 7);
          x.stroke();
        }
      }
      // joint entre deux planches
      if (k) {
        x.fillStyle = "rgba(28,14,6,.55)";
        vert ? x.fillRect(rx - 0.8, ry, 1.6, rh) : x.fillRect(rx, ry - 0.8, rw, 1.6);
        x.fillStyle = "rgba(255,232,190,.12)";
        vert ? x.fillRect(rx + 0.8, ry, 1, rh) : x.fillRect(rx, ry + 0.8, rw, 1);
      }
    }
  }
  // peinture usée (crème) sur bois : couleur, petites usures sur les arêtes
  function peint(x, r, R, c, usure) {
    const [X, Y, Wd, Hd] = R;
    x.fillStyle = rgb(c);
    x.fillRect(X, Y, Wd, Hd);
    for (let i = 0; i < (Wd * Hd) / 90; i++) {
      x.fillStyle = r() < 0.5 ? "rgba(90,70,50,.035)" : "rgba(255,255,250,.05)";
      x.fillRect(X + r() * Wd, Y + r() * Hd, 1 + r() * 6, 0.6 + r() * 1.4);
    }
    if (usure)
      for (let i = 0; i < (Wd + Hd) / 9; i++) {
        const bord = r() < 0.5,
          px = bord ? X + r() * Wd : X + (r() < 0.5 ? 0 : Wd - 2),
          py = bord ? Y + (r() < 0.5 ? 0 : Hd - 2) : Y + r() * Hd;
        x.fillStyle = `rgba(140,98,60,${0.25 + r() * 0.35})`;
        x.fillRect(px, py, 1 + r() * 4, 1 + r() * 2);
      }
  }
  function biseau(x, R, ep, clair, sombre) {
    const [X, Y, Wd, Hd] = R;
    x.fillStyle = clair;
    x.fillRect(X, Y, Wd, ep);
    x.fillRect(X, Y, ep, Hd);
    x.fillStyle = sombre;
    x.fillRect(X, Y + Hd - ep, Wd, ep);
    x.fillRect(X + Wd - ep, Y, ep, Hd);
  }
  // carreaux de la fenêtre (rectangles découpés)
  function carreaux(P) {
    const [X, Y, Wd, Hd] = P.win,
      ft = borne(Math.min(P.W, P.H) * 0.03, 9, 18),
      mb = ft * 0.5,
      nc = P.pay ? 3 : 2,
      nr = P.pay ? 2 : 3,
      ix = X + ft,
      iy = Y + ft,
      iw = Wd - 2 * ft,
      ih = Hd - 2 * ft,
      cw = (iw - (nc - 1) * mb) / nc,
      ch = (ih - (nr - 1) * mb) / nr,
      o = [];
    for (let j = 0; j < nr; j++)
      for (let i = 0; i < nc; i++) o.push([ix + i * (cw + mb), iy + j * (ch + mb), cw, ch]);
    return { o, ft, mb, nc, nr, cw, ch, ix, iy, iw, ih };
  }
  function peindreFond(P, S) {
    const cv = document.createElement("canvas");
    cv.width = Math.round(P.W * S);
    cv.height = Math.round(P.H * S);
    const x = cv.getContext("2d"),
      r = alea(4242);
    x.scale(S, S);
    const { W, H } = P;
    // murs
    planches(x, r, [0, 0, W, P.tab], BOIS, 1, borne(W / 6.5, 46, 92), 1);
    // assombri en haut (plafond) et en bas (derrière la table)
    let g = x.createLinearGradient(0, 0, 0, P.tab);
    g.addColorStop(0, "rgba(40,22,10,.35)");
    g.addColorStop(0.15, "rgba(40,22,10,0)");
    g.addColorStop(0.9, "rgba(40,22,10,0)");
    g.addColorStop(1, "rgba(40,22,10,.3)");
    x.fillStyle = g;
    x.fillRect(0, 0, W, P.tab);
    // fenêtre : chambranle crème, petits bois, rebord
    const [X, Y, Wd, Hd] = P.win,
      K = carreaux(P),
      ch = K.ft * 1.35;
    x.fillStyle = "rgba(25,12,4,.28)";
    x.fillRect(X - ch - 3, Y - ch + 2, Wd + 2 * ch + 8, Hd + 2 * ch + 4);
    peint(x, r, [X - ch, Y - ch, Wd + 2 * ch, Hd + 2 * ch], CREME, 1);
    biseau(x, [X - ch, Y - ch, Wd + 2 * ch, Hd + 2 * ch], 2, "rgba(255,255,250,.35)", "rgba(80,60,40,.22)");
    // feuillure (profondeur du mur) : les côtés de l'ouverture
    x.fillStyle = rgb(mix(CREME, [150, 135, 110], 0.4));
    x.fillRect(X, Y, Wd, Hd);
    g = x.createLinearGradient(X, Y, X, Y + Hd);
    g.addColorStop(0, "rgba(60,45,30,.25)");
    g.addColorStop(1, "rgba(255,250,235,.1)");
    x.fillStyle = g;
    x.fillRect(X, Y, Wd, Hd);
    // dormant et petits bois
    peint(
      x,
      r,
      [K.ix - K.ft * 0.55, K.iy - K.ft * 0.55, K.iw + K.ft * 1.1, K.ih + K.ft * 1.1],
      mix(CREME, [255, 255, 255], 0.2),
      0,
    );
    K.o.forEach((c) => {
      x.fillStyle = "rgba(70,55,40,.35)";
      x.fillRect(c[0] - 1.5, c[1] - 1.5, c[2] + 3, c[3] + 3);
      biseau(
        x,
        [c[0] - 1.5, c[1] - 1.5, c[2] + 3, c[3] + 3],
        1.5,
        "rgba(80,60,40,.3)",
        "rgba(255,255,250,.5)",
      );
    });
    // crémone (poignée) au milieu
    if (K.nc === 2 || K.nc === 3) {
      const mx = K.ix + K.cw + K.mb / 2,
        my = Y + Hd * 0.52;
      x.fillStyle = "rgba(60,48,30,.5)";
      x.fillRect(mx - 1.5, my - 16, 4, 32);
      g = x.createLinearGradient(mx - 3, 0, mx + 3, 0);
      g.addColorStop(0, "#8a6a32");
      g.addColorStop(0.5, "#e2c27a");
      g.addColorStop(1, "#7a5a26");
      x.fillStyle = g;
      x.fillRect(mx - 2.5, my - 15, 4, 30);
      x.beginPath();
      x.ellipse(mx - 0.5, my, 4, 5, 0, 0, 7);
      x.fill();
    }
    // rebord de la fenêtre (dessus vu d'un peu haut, puis chant)
    // le dessus est profond : il avance devant le bas du chambranle, les pierres sont posées dessus
    const sy = P.sill.y,
      dp = P.sill.dp,
      th = 11;
    x.fillStyle = "rgba(25,12,4,.3)";
    x.fillRect(P.sill.x0 - 2, sy + th - 1, P.sill.x1 - P.sill.x0 + 4, 10);
    peint(x, r, [P.sill.x0, sy - dp, P.sill.x1 - P.sill.x0, dp], mix(CREME, [255, 255, 250], 0.25), 0);
    peint(x, r, [P.sill.x0, sy, P.sill.x1 - P.sill.x0, th], mix(CREME, [150, 130, 105], 0.35), 1);
    x.fillStyle = "rgba(255,255,250,.45)";
    x.fillRect(P.sill.x0, sy, P.sill.x1 - P.sill.x0, 1.2);
    // étagères : planche (dessus, chant), deux consoles, ombre sur le mur
    P.etag.forEach((e, k) => {
      const w = e.x1 - e.x0;
      g = x.createLinearGradient(0, e.y + th, 0, e.y + th + 26);
      g.addColorStop(0, "rgba(25,12,4,.42)");
      g.addColorStop(1, "rgba(25,12,4,0)");
      x.fillStyle = g;
      x.fillRect(e.x0 + 4, e.y + th, w - 8, 26);
      [0.12, 0.88].forEach((u) => {
        const cx = e.x0 + w * u;
        x.fillStyle = rgb(CHENE.map((v) => v * 0.8));
        x.beginPath();
        x.moveTo(cx - 3, e.y + th);
        x.lineTo(cx + 3, e.y + th);
        x.lineTo(cx + 3, e.y + th + 22);
        x.lineTo(cx - 3, e.y + th + 6);
        x.closePath();
        x.fill();
        x.fillStyle = "rgba(25,12,4,.25)";
        x.fillRect(cx + 3, e.y + th + 2, 4, 20);
      });
      planches(
        x,
        alea(77 + k),
        [e.x0, e.y - dp, w, dp],
        CHENE.map((v) => v * 1.12),
        0,
        40,
        0.2,
      );
      planches(
        x,
        alea(91 + k),
        [e.x0, e.y, w, th],
        CHENE.map((v) => v * 0.82),
        0,
        40,
        0.2,
      );
      x.fillStyle = "rgba(255,230,190,.25)";
      x.fillRect(e.x0, e.y, w, 1);
      x.fillStyle = "rgba(20,10,4,.4)";
      x.fillRect(e.x0, e.y + th - 1, w, 1);
    });
    // table (plateau vu de haut, planches horizontales) et son bord
    planches(x, alea(313), [0, P.tab, W, H - P.tab], NOYER, 0, borne((H - P.tab) / 3, 22, 40), 0.6);
    x.fillStyle = "rgba(255,226,180,.18)";
    x.fillRect(0, P.tab, W, 1.5);
    x.fillStyle = "rgba(20,10,4,.5)";
    x.fillRect(0, P.tab - 3, W, 3);
    g = x.createLinearGradient(0, P.tab, 0, H);
    g.addColorStop(0, "rgba(20,10,4,.25)");
    g.addColorStop(0.2, "rgba(20,10,4,0)");
    g.addColorStop(1, "rgba(20,10,4,.3)");
    x.fillStyle = g;
    x.fillRect(0, P.tab, W, H - P.tab);
    peindreCarnet(x, r, P);
    tasse(x, P);
    return cv;
  }
  // le carnet fermé, posé un peu de travers, et un crayon
  function peindreCarnet(x, r, P) {
    const [cx, cy, cw, chh] = P.carnet;
    x.save();
    x.translate(cx + cw / 2, cy + chh / 2);
    x.rotate(-0.05);
    const w = cw,
      h = chh,
      rr = Math.min(8, h * 0.12);
    // ombre
    x.fillStyle = "rgba(15,6,2,.45)";
    x.beginPath();
    arrondi(x, -w / 2 + 4, -h / 2 + 6, w, h, rr);
    x.fill();
    // tranche des pages (à droite et en bas)
    x.fillStyle = "#e9dcc0";
    x.beginPath();
    arrondi(x, -w / 2 + 2, -h / 2 + 3, w, h, rr);
    x.fill();
    x.strokeStyle = "rgba(150,130,100,.5)";
    x.lineWidth = 0.6;
    for (let i = 1; i < 5; i++) {
      x.beginPath();
      x.moveTo(-w / 2 + 6, h / 2 + 3 - i * 0.9);
      x.lineTo(w / 2 + 1, h / 2 + 3 - i * 0.9);
      x.stroke();
    }
    // couverture
    const g = x.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    g.addColorStop(0, "#3f6a60");
    g.addColorStop(1, "#24423b");
    x.fillStyle = g;
    x.beginPath();
    arrondi(x, -w / 2, -h / 2, w, h, rr);
    x.fill();
    for (let i = 0; i < (w * h) / 30; i++) {
      x.fillStyle = r() < 0.5 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.04)";
      x.fillRect(-w / 2 + r() * w, -h / 2 + r() * h, 1.2, 1.2);
    }
    x.strokeStyle = "rgba(255,255,255,.12)";
    x.lineWidth = 1;
    x.beginPath();
    arrondi(x, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8, rr * 0.6);
    x.stroke();
    // motif gravé : une pierre et ses ricochets
    x.strokeStyle = "rgba(205,225,210,.45)";
    x.lineWidth = 1.3;
    const s = Math.min(w, h) * 0.2;
    x.beginPath();
    x.ellipse(-s * 1.2, s * 0.35, s * 0.32, s * 0.16, 0, 0, 7);
    x.moveTo(-s * 0.8, s * 0.2);
    x.quadraticCurveTo(-s * 0.4, -s * 0.5, 0, s * 0.2);
    x.quadraticCurveTo(s * 0.3, -s * 0.25, s * 0.6, s * 0.2);
    x.quadraticCurveTo(s * 0.8, -s * 0.05, s * 1, s * 0.2);
    x.stroke();
    // élastique
    x.fillStyle = "rgba(20,20,18,.85)";
    x.fillRect(w * 0.3, -h / 2 - 1, 3, h + 2);
    x.restore();
    // crayon, à côté
    x.save();
    const L = Math.min(cw * 0.6, 100);
    x.translate(cx + cw + 14, cy + chh * 0.62);
    x.rotate(-0.22);
    x.fillStyle = "rgba(15,6,2,.4)";
    x.fillRect(2, 3, L, 5);
    x.fillStyle = "#d9a23a";
    x.fillRect(0, 0, L * 0.86, 5);
    x.fillStyle = "rgba(255,255,255,.25)";
    x.fillRect(0, 0.6, L * 0.86, 1.2);
    x.fillStyle = "#e9c99a";
    x.beginPath();
    x.moveTo(L * 0.86, 0);
    x.lineTo(L, 2.5);
    x.lineTo(L * 0.86, 5);
    x.fill();
    x.fillStyle = "#333";
    x.beginPath();
    x.moveTo(L * 0.96, 1.9);
    x.lineTo(L, 2.5);
    x.lineTo(L * 0.96, 3.1);
    x.fill();
    x.restore();
  }
  // une tasse (céramique crème, filet bleu)
  function tasse(x, P) {
    const [tx, ty] = P.tasse,
      s = borne(Math.min(P.W, P.H) * 0.06, 20, 34);
    x.fillStyle = "rgba(15,6,2,.4)";
    x.beginPath();
    x.ellipse(tx + s * 0.25, ty + s * 0.95, s * 0.75, s * 0.22, 0, 0, 7);
    x.fill();
    // anse
    x.strokeStyle = "#d8cfbc";
    x.lineWidth = s * 0.14;
    x.beginPath();
    x.ellipse(tx + s * 0.62, ty + s * 0.4, s * 0.25, s * 0.28, 0, -1.4, 1.4);
    x.stroke();
    const g = x.createLinearGradient(tx - s * 0.55, 0, tx + s * 0.55, 0);
    g.addColorStop(0, "#b9b1a2");
    g.addColorStop(0.35, "#efe8da");
    g.addColorStop(1, "#a59d8e");
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(tx - s * 0.55, ty);
    x.lineTo(tx - s * 0.48, ty + s * 0.85);
    x.ellipse(tx, ty + s * 0.85, s * 0.48, s * 0.12, 0, Math.PI, 0, !0);
    x.lineTo(tx + s * 0.55, ty);
    x.fill();
    x.fillStyle = "rgba(60,100,140,.8)";
    x.fillRect(tx - s * 0.53, ty + s * 0.18, s * 1.06, s * 0.08);
    x.fillStyle = "#ddd4c3";
    x.beginPath();
    x.ellipse(tx, ty, s * 0.55, s * 0.15, 0, 0, 7);
    x.fill();
    x.fillStyle = "#6b4226";
    x.beginPath();
    x.ellipse(tx, ty + s * 0.02, s * 0.46, s * 0.11, 0, 0, 7);
    x.fill();
  }
  // lanterne sur le rebord (le verre et la flamme : dans la lumière)
  function lanterne(x, P) {
    const [lx, ly] = P.lampe,
      s = borne(P.row * 0.36, 26, 40);
    x.fillStyle = "rgba(15,6,2,.35)";
    x.beginPath();
    x.ellipse(lx + 3, ly - 3, s * 0.5, s * 0.12, 0, 0, 7);
    x.fill();
    const laiton = (y0, y1, l) => {
      const g = x.createLinearGradient(lx - l, 0, lx + l, 0);
      g.addColorStop(0, "#6e5326");
      g.addColorStop(0.4, "#d9b866");
      g.addColorStop(1, "#5e4520");
      x.fillStyle = g;
      x.fillRect(lx - l, y0, 2 * l, y1 - y0);
    };
    laiton(ly - s * 0.25, ly - 3, s * 0.42);
    laiton(ly - s * 1.45, ly - s * 1.33, s * 0.38);
    // verre
    const gv = x.createLinearGradient(lx - s * 0.34, 0, lx + s * 0.34, 0);
    gv.addColorStop(0, "rgba(120,110,90,.55)");
    gv.addColorStop(0.3, "rgba(235,228,205,.55)");
    gv.addColorStop(0.7, "rgba(150,140,120,.45)");
    gv.addColorStop(1, "rgba(90,80,65,.6)");
    x.fillStyle = gv;
    x.beginPath();
    x.moveTo(lx - s * 0.3, ly - s * 0.25);
    x.bezierCurveTo(lx - s * 0.46, ly - s * 0.6, lx - s * 0.4, ly - s * 1.1, lx - s * 0.26, ly - s * 1.33);
    x.lineTo(lx + s * 0.26, ly - s * 1.33);
    x.bezierCurveTo(lx + s * 0.4, ly - s * 1.1, lx + s * 0.46, ly - s * 0.6, lx + s * 0.3, ly - s * 0.25);
    x.fill();
    x.fillStyle = "rgba(255,255,250,.5)";
    x.fillRect(lx - s * 0.22, ly - s * 1.1, 1.5, s * 0.6);
    // mèche
    x.fillStyle = "#3a2a18";
    x.fillRect(lx - 1.2, ly - s * 0.45, 2.4, s * 0.14);
    // anse
    x.strokeStyle = "#8a6a30";
    x.lineWidth = 1.6;
    x.beginPath();
    x.arc(lx, ly - s * 1.45, s * 0.28, Math.PI, 0);
    x.stroke();
  }
  // ---------- pierres de l'étagère ----------
  function peindrePierres(P, S) {
    const cv = C.pier || document.createElement("canvas");
    cv.width = Math.round(P.W * S);
    cv.height = Math.round(P.H * S);
    const x = cv.getContext("2d");
    x.setTransform(S, 0, 0, S, 0, 0);
    x.clearRect(0, 0, P.W, P.H);
    const pc = poche();
    places(P).forEach(([cx, by, sw], i) => {
      const t = ORDRE[i],
        m = C.spr[t];
      if (!m) return;
      const lw = largeurPierre(P, sw),
        lh = lw * (m.cv.height / m.cv.width),
        dx = cx - lw * m.cx,
        dy = by - 4 - lh * m.bas;
      if (!possede(t) || t === pc) {
        // place vide : la forme pâle de la pierre (une trace dans la poussière)
        x.globalAlpha = t === pc ? 0.12 : 0.16;
        x.drawImage(m.sil || (m.sil = silhouette(m.cv, "#2a180a")), dx, dy, lw, lh);
        x.globalAlpha = 1;
        return;
      }
      // ombre de contact
      const ow = lw * m.l * 0.5,
        g = x.createRadialGradient(cx, by - 3, 0, cx, by - 3, ow);
      g.addColorStop(0, "rgba(15,6,2,.55)");
      g.addColorStop(0.6, "rgba(15,6,2,.22)");
      g.addColorStop(1, "rgba(15,6,2,0)");
      x.fillStyle = g;
      x.save();
      x.translate(cx, by - 3);
      x.scale(1, 0.22);
      x.translate(-cx, -(by - 3));
      x.beginPath();
      x.arc(cx, by - 3, ow, 0, 7);
      x.fill();
      x.restore();
      x.drawImage(m.cv, dx, dy, lw, lh);
    });
    // la lanterne est avec les pierres : posée sur le rebord, elle passe devant la vitre
    lanterne(x, P);
    C.pier = cv;
    C.sale = 0;
  }

  // ---------- lumière ----------
  function lumiere() {
    const c = RICO.ciel() || {},
      e = c.e || 0,
      dl = lisse(-7, 16, e),
      hor = c.hor || [0.7, 0.75, 0.8],
      sun = c.sunC || [1, 1, 1],
      lampe = C.lampe,
      // couleur du jour qui entre (ciel près de l'horizon, un peu de soleil)
      jr = mix(hor, sun, 0.3).map((v) => Math.min(1.25, v)),
      nm = Math.max(jr[0], jr[1], jr[2], 0.01),
      jn = jr.map((v) => v / nm);
    return { dl, jn, lampe, nuit: c.nuit || 0 };
  }
  const cleLum = (l) =>
    [Math.round(l.dl * 40), l.jn.map((v) => Math.round(v * 30)).join(","), l.lampe].join("|");
  function peindreLum(P, S, l) {
    const cv = C.lum || document.createElement("canvas");
    cv.width = Math.round(P.W * S);
    cv.height = Math.round(P.H * S);
    const x = cv.getContext("2d");
    x.setTransform(S, 0, 0, S, 0, 0);
    const { W, H } = P,
      [X, Y, Wd, Hd] = P.win,
      nuitC = [0.15, 0.16, 0.22],
      base = mix(
        nuitC,
        l.jn.map((v) => v * 0.5),
        l.dl,
      );
    x.globalCompositeOperation = "source-over";
    x.fillStyle = rgb(base.map((v) => v * 255));
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "lighter";
    // le jour qui entre par la fenêtre : large tache douce, plus forte près du rebord et de la fenêtre
    const cx = X + Wd / 2,
      cy = Y + Hd * 0.85,
      R = Math.max(W, H) * 0.95,
      k = 0.62 * l.dl;
    let g = x.createRadialGradient(cx, cy, 0, cx, cy, R);
    g.addColorStop(0, rgb(l.jn.map((v) => v * 255 * k)));
    g.addColorStop(0.35, rgb(l.jn.map((v) => v * 255 * k * 0.55)));
    g.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    // lumière directe sur le rebord, juste sous la vitre
    g = x.createLinearGradient(0, P.sill.y - 12, 0, P.sill.y + 30);
    g.addColorStop(0, rgb(l.jn.map((v) => v * 255 * 0.25 * l.dl)));
    g.addColorStop(1, "rgba(0,0,0,1)");
    x.fillStyle = g;
    x.fillRect(P.sill.x0, P.sill.y - 12, P.sill.x1 - P.sill.x0, 42);
    // la lanterne
    if (l.lampe) {
      const [lx, ly] = P.lampe,
        s = borne(P.row * 0.36, 26, 40),
        fy = ly - s * 0.62,
        RL = Math.max(W, H) * 0.7;
      g = x.createRadialGradient(lx, fy, 0, lx, fy, RL);
      const f = (a) => rgb([255 * a, 168 * a, 92 * a]);
      g.addColorStop(0, f(0.95));
      g.addColorStop(0.08, f(0.6));
      g.addColorStop(0.3, f(0.26));
      g.addColorStop(0.65, f(0.08));
      g.addColorStop(1, "rgba(0,0,0,1)");
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    }
    // coins plus sombres
    x.globalCompositeOperation = "multiply";
    g = x.createRadialGradient(
      W / 2,
      H * 0.48,
      Math.min(W, H) * 0.3,
      W / 2,
      H * 0.48,
      Math.hypot(W, H) * 0.62,
    );
    g.addColorStop(0, "#fff");
    g.addColorStop(1, "#9a9a9a");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "source-over";
    C.lum = cv;
  }
  function composer(force) {
    const P = C.P,
      S = C.S,
      l = lumiere(),
      cle = cleLum(l);
    if (!force && cle === C.cle && !C.sale) return;
    C.sale && peindrePierres(P, S);
    peindreLum(P, S, l);
    C.cle = cle;
    const cv = C.img;
    if (!cv) return;
    if (cv.width !== Math.round(P.W * S) || cv.height !== Math.round(P.H * S)) {
      cv.width = Math.round(P.W * S);
      cv.height = Math.round(P.H * S);
    }
    const x = cv.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = "source-over";
    x.globalAlpha = 1;
    x.drawImage(C.fond, 0, 0);
    x.drawImage(C.pier, 0, 0);
    x.globalCompositeOperation = "multiply";
    x.drawImage(C.lum, 0, 0);
    x.setTransform(S, 0, 0, S, 0, 0);
    // halos : le jour sur le chambranle, la flamme de la lanterne
    x.globalCompositeOperation = "lighter";
    const [X, Y, Wd, Hd] = P.win;
    if (l.dl > 0.05) {
      const g = x.createLinearGradient(0, Y - 20, 0, Y + Hd + 20);
      g.addColorStop(0, rgb(l.jn.map((v) => v * 40 * l.dl)));
      g.addColorStop(1, rgb(l.jn.map((v) => v * 70 * l.dl)));
      x.fillStyle = g;
      x.globalAlpha = 0.6;
      // jusqu'au fond du rebord seulement : le rebord (et ce qui est posé dessus) reste devant le chambranle
      x.fillRect(X - 6, Y - 6, Wd + 12, Math.min(Hd + 12, P.sill.y - P.sill.dp - (Y - 6)));
      x.globalAlpha = 1;
    }
    // carreaux : on découpe, le lac apparaît derrière
    x.globalCompositeOperation = "destination-out";
    const K = carreaux(P);
    x.fillStyle = "#000";
    K.o.forEach((c) => x.fillRect(c[0], c[1], c[2], c[3]));
    // vitre : léger reflet en biais ; la nuit, la pièce et la lanterne s'y reflètent
    x.globalCompositeOperation = "source-over";
    K.o.forEach((c, i) => {
      const g = x.createLinearGradient(c[0], c[1], c[0] + c[2], c[1] + c[3]);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.42, "rgba(255,255,255,0)");
      g.addColorStop(0.5, `rgba(255,255,255,${(0.05 + 0.03 * (i % 2)) * (0.3 + 0.7 * l.dl)})`);
      g.addColorStop(0.58, "rgba(255,255,255,0)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.fillRect(c[0], c[1], c[2], c[3]);
    });
    const nuit = 1 - l.dl;
    if (nuit > 0.05) {
      x.globalAlpha = 0.35 * nuit;
      K.o.forEach((c) => {
        const g = x.createLinearGradient(0, c[1], 0, c[1] + c[3]);
        g.addColorStop(0, "rgba(40,30,22,.2)");
        g.addColorStop(1, "rgba(90,60,36,.45)");
        x.fillStyle = g;
        x.fillRect(c[0], c[1], c[2], c[3]);
      });
      if (l.lampe) {
        // la flamme reflétée dans le carreau le plus proche
        const [lx, ly] = P.lampe,
          s = borne(P.row * 0.36, 26, 40),
          rx = X + Wd - (lx - X) * 0.18 - Wd * 0.18,
          ry = ly - s * 2.2;
        const g = x.createRadialGradient(rx, ry, 0, rx, ry, s * 0.9);
        g.addColorStop(0, "rgba(255,210,140,.9)");
        g.addColorStop(1, "rgba(255,170,90,0)");
        x.fillStyle = g;
        x.save();
        x.beginPath();
        K.o.forEach((c) => x.rect(c[0], c[1], c[2], c[3]));
        x.clip();
        x.fillRect(rx - s, ry - s, 2 * s, 2 * s);
        x.restore();
      }
      x.globalAlpha = 1;
    }
    // les pierres et la lanterne du rebord passent DEVANT la vitre : on les repose, éclairées, sur les carreaux
    const pl = C.pl || (C.pl = document.createElement("canvas"));
    if (pl.width !== cv.width || pl.height !== cv.height) ((pl.width = cv.width), (pl.height = cv.height));
    const y = pl.getContext("2d");
    y.globalCompositeOperation = "copy";
    y.drawImage(C.pier, 0, 0);
    y.globalCompositeOperation = "multiply";
    y.drawImage(C.lum, 0, 0);
    y.globalCompositeOperation = "destination-in";
    y.drawImage(C.pier, 0, 0);
    x.globalCompositeOperation = "source-over";
    x.save();
    x.beginPath();
    // toute la fenêtre jusqu'au fond du rebord : carreaux, petits bois et chambranle (halo, reflets) ne voilent rien
    x.rect(X - 24, Y - 24, Wd + 48, P.sill.y - P.sill.dp - (Y - 24));
    x.clip();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(pl, 0, 0);
    x.restore();
    // halo de la flamme, par-dessus tout
    x.globalCompositeOperation = "lighter";
    if (l.lampe) {
      const [lx, ly] = P.lampe,
        s = borne(P.row * 0.36, 26, 40),
        fy = ly - s * 0.62;
      let g = x.createRadialGradient(lx, fy, 0, lx, fy, s * 1.1);
      g.addColorStop(0, "rgba(255,214,140,.9)");
      g.addColorStop(0.25, "rgba(255,170,80,.35)");
      g.addColorStop(1, "rgba(255,140,60,0)");
      x.fillStyle = g;
      x.fillRect(lx - s * 1.2, fy - s * 1.2, s * 2.4, s * 2.4);
      // flamme
      g = x.createRadialGradient(lx, fy, 0, lx, fy, s * 0.16);
      g.addColorStop(0, "rgba(255,250,225,1)");
      g.addColorStop(0.6, "rgba(255,200,110,.9)");
      g.addColorStop(1, "rgba(255,150,60,0)");
      x.fillStyle = g;
      x.beginPath();
      x.ellipse(lx, fy, s * 0.09, s * 0.2, 0, 0, 7);
      x.fill();
    }
    x.globalCompositeOperation = "source-over";
    x.setTransform(1, 0, 0, 1, 0, 0);
    const lu = $id("rcCabLu");
    if (lu) {
      const [lx, ly] = P.lampe,
        s = borne(P.row * 0.36, 26, 40);
      lu.style.left = lx + "px";
      lu.style.top = ly - s * 0.62 + "px";
      lu.classList.toggle("on", !!l.lampe);
    }
  }

  // ---------- interface ----------
  function dom() {
    const l = $id("rcL");
    if (!l || $id("rcCab")) return;
    l.insertAdjacentHTML(
      "beforeend",
      `<div class="rcCab" id="rcCab" aria-label="La cabane"><div class="rcCabV" id="rcCabV" aria-hidden="true"></div><canvas class="rcCabCv" id="rcCabCv" aria-hidden="true"></canvas><div class="rcCabLu" id="rcCabLu" aria-hidden="true"></div><div class="rcCabZ" id="rcCabZ"></div><div class="rcCabF" id="rcCabF" aria-live="polite"></div><div class="rcCabN" id="rcCabN"></div></div>`,
    );
    C.img = $id("rcCabCv");
  }
  // zones touchables : pierres, fenêtre, carnet
  function zones() {
    const z = $id("rcCabZ"),
      P = C.P;
    if (!z || !P) return;
    const pc = poche(),
      [X, Y, Wd, Hd] = P.win,
      [cx, cy, cw, ch] = P.carnet;
    z.innerHTML =
      `<button class="rcCabFen" id="rcCabFen" data-a="rcCabFen" style="left:${X}px;top:${Y}px;width:${Wd}px;height:${Hd}px" aria-label="La fenêtre : choisir le lac"></button><button class="rcCabCar" id="rcCabCar" data-a="rcCabCarnet" style="left:${cx - 6}px;top:${cy - 6}px;width:${cw + 12}px;height:${ch + 12}px" aria-label="Le carnet"></button>` +
      places(P)
        .map(([x, y, sw], i) => {
          const t = ORDRE[i],
            p = possede(t),
            n = p ? RC_PIERRES[t].n + (t === pc ? " (dans ta poche)" : "") : "Place vide";
          return `<button class="rcCabP${p ? " ok" : ""}${t === pc ? " po" : ""}" data-a="rcCabP" data-v="${t}" style="left:${x - sw / 2}px;top:${y - P.row * 0.64}px;width:${sw}px;height:${P.row * 0.68}px" aria-label="${esc(n)}"></button>`;
        })
        .join("");
    const v = $id("rcCabV");
    v && Object.assign(v.style, { left: X + "px", top: Y + "px", width: Wd + "px", height: Hd + "px" });
  }
  function installer() {
    const [W, H] = RICO.taille(),
      P = plan(W, H),
      cle = [W, H, P.top].join("x");
    if (cle === C.taille && C.fond) return;
    C.taille = cle;
    C.P = P;
    C.S = Math.min(Math.min(2, window.devicePixelRatio || 1), Math.sqrt(1.7e6 / (W * H)));
    C.fond = peindreFond(P, C.S);
    C.sale = 1;
    // vignettes à la bonne taille (refaites si l'écran change beaucoup)
    const sw = places(P)[1][2],
      px = Math.round(largeurPierre(P, sw) * Math.min(2, window.devicePixelRatio || 1));
    if (!C.px || Math.abs(px - C.px) > C.px * 0.3) {
      C.px = px;
      C.spr = {};
      C.file = ORDRE.slice();
    }
    zones();
    composer(1);
    if (C.on) RICO.cadre(cadre());
  }
  const cadre = () => {
    const [X, Y, Wd, Hd] = C.P.win;
    return [X - 2, Y - 2, Wd + 4, Hd + 4];
  };
  // vignettes : quelques-unes par image (le programme des pierres doit être prêt)
  function vignettes() {
    if (!C.file.length || !RICO.pilePrete()) return;
    for (let k = 0; k < 3 && C.file.length; k++) {
      const t = C.file[0],
        i = ORDRE.indexOf(t),
        cv = RICO.vignette(donnees(t, i), C.px, Math.round(C.px * 0.75), VUE);
      if (!cv) return;
      C.file.shift();
      C.spr[t] = mesurer(cv);
    }
    if (!C.file.length) ((C.sale = 1), composer(1));
  }

  // ---------- fiche d'une pierre ----------
  const CRIT = [
    ["Rebonds", (e) => 0.5 + 0.5 * (e.plat || 0)],
    ["Distance", (e) => 0.5 + 0.5 * (e.lourd || 0)],
    ["Flotte", (e) => e.flotte || 0],
  ];
  const dateFr = (d) => {
    try {
      return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
    } catch (e) {
      return "";
    }
  };
  function fiche(t) {
    const f = $id("rcCabF");
    if (!f || !RC_PIERRES[t]) return;
    const P = RC_PIERRES[t],
      p = possede(t),
      pc = poche(),
      L = P.lieu ? lieuDe(P.lieu) : null,
      j = trouvaille(t),
      v = nivPierre(t),
      e = P.effet || {};
    let txt = "",
      bas = "";
    if (!p) {
      txt = `<p class="rcCabFl">Pas encore trouvée</p><p>${v ? `Elle t’attend au niveau ${v.n} : ${esc(lieuDe(v.lieu).nom)}.` : "Elle t’attend quelque part au bord de l’eau."}</p>`;
      bas = `<button class="rcRet" data-a="rcCabFerme">Fermer</button>`;
    } else {
      const ou = t === "galet" ? "Toujours avec toi" : L ? esc(L.nom) : "",
        quand = j ? ` · niveau ${(nivPierre(t) || {}).n || ""}, le ${dateFr(j.d)}` : "",
        barres = CRIT.filter(([n, fn]) => n !== "Flotte" || fn(e) > 0)
          .map(
            ([n, fn]) =>
              `<li><span>${n}</span><b class="rcJg"><u style="width:${Math.max(4, Math.round(fn(e) * 100))}%"></u></b></li>`,
          )
          .join("");
      txt = `<p class="rcCabFl">${ou}${quand}</p><p>${esc(P.txt || "")}</p><ul class="rcFiL">${barres}</ul>`;
      bas =
        t === pc
          ? `<p class="rcCabFp">Elle est dans ta poche : tu la lances en mode Ricochets.</p><div class="rcCabFb"><button class="rcRet rcCabPo" data-a="rcCabRanger">La reposer ici</button><button class="rcRet" data-a="rcCabFerme">Fermer</button></div>`
          : `<div class="rcCabFb"><button class="rcRet rcCabPo" data-a="rcCabPoche" data-v="${t}">Emporter pour les ricochets</button><button class="rcRet" data-a="rcCabFerme">Fermer</button></div>`;
    }
    f.innerHTML = `<div class="rcCabFc"><canvas class="rcCabFs" id="rcCabFs" aria-hidden="true"></canvas><h2>${esc(P.n)}</h2>${txt}${bas}</div>`;
    f.classList.add("on");
    f.dataset.t = t;
    C.fiche = t;
    // grande vignette (rendue maintenant, ou la petite agrandie en attendant)
    const cv = $id("rcCabFs"),
      dpr = Math.min(2, window.devicePixelRatio || 1),
      w = Math.round(220 * dpr),
      h = Math.round(150 * dpr);
    cv.width = w;
    cv.height = h;
    const x = cv.getContext("2d");
    const g = p && RICO.vignette(donnees(t, ORDRE.indexOf(t)), w, h, { ...VUE, tan: 0.075 }),
      m = C.spr[t];
    if (g) x.drawImage(g, 0, 0);
    else if (m)
      x.drawImage(p ? m.cv : m.sil || silhouette(m.cv, "#2a180a"), w * 0.1, h * 0.05, w * 0.8, h * 0.8);
    if (!p) {
      x.globalCompositeOperation = "source-in";
      x.fillStyle = "rgba(253,246,228,.22)";
      x.fillRect(0, 0, w, h);
    }
  }
  function fermerFiche() {
    const f = $id("rcCabF");
    f && f.classList.remove("on");
    C.fiche = null;
  }

  // ---------- carnet ----------
  const etoiles = (l) => {
    const s = RICO.sauve.get("niveaux") || {};
    return RC_NIVEAUX.filter((v) => v.lieu === l).reduce(
      (o, v) => ((o.e += s[v.id] || 0), (o.n += s[v.id] ? 1 : 0), o),
      { e: 0, n: 0 },
    );
  };
  function pages() {
    const r = RICO.sauve.get("records") || {},
      emp = RICO.sauve.get("empilement") || 0,
      inf = st.get("rc:inf", {}) || {},
      jr = (RICO.sauve.get("journal") || []).slice().reverse(),
      nb = ORDRE.filter(possede).length;
    const ligne = (k, v) => `<li><span>${k}</span><b>${v}</b></li>`;
    const p1 = `<h3>Mes ricochets</h3><ul class="rcCnL">${ligne("Le plus de rebonds", r.r ? r.r : "—")}${ligne("Le plus loin", r.d ? r.d + " m" : "—")}${ligne("Ricochets lancés", r.n || 0)}${ligne("Ma plus haute pile", emp ? emp + " pierre" + (emp > 1 ? "s" : "") : "—")}</ul><svg class="rcCnD" viewBox="0 0 200 60" aria-hidden="true"><ellipse cx="18" cy="44" rx="9" ry="4"/><path d="M28 42q16-30 32 0q12-20 24 0q9-13 18 0q6-8 12 0q4-5 8 0"/><path d="M60 46q-8 4-16 0M84 46q-6 3-12 0M102 46q-5 2-9 0" opacity=".5"/></svg>`;
    const p2 = `<h3>Mes lieux</h3><ul class="rcCnLi">${RC_LIEUX.map((L) => {
      const s = etoiles(L.id),
        vu = L.id === 1 || s.n > 0 || etoiles(L.id - 1).n === 10;
      return `<li class="${vu ? "" : "rcCnX"}"><span class="rcCnV"><svg viewBox="0 0 100 100" aria-hidden="true">${L.vignette}</svg></span><span class="rcCnN">${vu ? esc(L.nom) : "…"}</span><em>${vu ? `${s.n}/10 · ★ ${s.e}${inf[L.id] ? ` · ∞ ${inf[L.id]}` : ""}` : ""}</em></li>`;
    }).join("")}</ul>`;
    const suite = ORDRE.find((t) => !possede(t)),
      vs = suite && nivPierre(suite);
    const p3 = `<h3>Mes pierres</h3><p class="rcCnT">${nb} pierre${nb > 1 ? "s" : ""} sur ${ORDRE.length} sur l’étagère.</p><ul class="rcCnJ">${
      jr.length
        ? jr
            .slice(0, 9)
            .map((j) => {
              const P = RC_PIERRES[j.t] || RC_PIERRES.galet,
                L = lieuDe(j.l);
              return `<li><i style="--p:rgb(${P.col.map((v) => Math.round(v * 255)).join(",")})"></i><span><b>${esc(P.n)}</b>${L ? " · " + esc(L.court) : ""}</span><em>${dateFr(j.d)}</em></li>`;
            })
            .join("")
        : `<li class="rcCnVide">Pas encore de pierre trouvée.</li>`
    }</ul>${vs ? `<p class="rcCnS">La prochaine t’attend au niveau ${vs.n} : ${esc(lieuDe(vs.lieu).nom)}.</p>` : ""}`;
    return [p1, p2, p3];
  }
  function carnet(k) {
    const n = $id("rcCabN");
    if (!n) return;
    const P = pages(),
      deux = C.P && C.P.pay,
      pas = deux ? 2 : 1;
    k = borne(k, 0, Math.ceil(P.length / pas) * pas - pas);
    k -= k % pas;
    const ouvre = C.carnet < 0;
    C.carnet = k;
    const pg = (i) =>
      `<div class="rcCnP">${P[i] || '<svg class="rcCnD rcCnD2" viewBox="0 0 200 120" aria-hidden="true"><path d="M30 90q40-36 80-14t60-10"/><ellipse cx="60" cy="96" rx="10" ry="4"/><ellipse cx="140" cy="98" rx="7" ry="3"/></svg>'}<small>${i + 1}</small></div>`;
    n.innerHTML = `<div class="rcCnB${deux ? " rcCn2" : ""}" role="dialog" aria-label="Mon carnet">${pg(k)}${deux ? pg(k + 1) : ""}<div class="rcCnNav"><button class="rcCnA" data-a="rcCabPage" data-v="-1" aria-label="Page précédente"${k ? "" : " disabled"}>‹</button><span>${Math.floor(k / pas) + 1} / ${Math.ceil(P.length / pas)}</span><button class="rcCnA rcCnS2" data-a="rcCabPage" data-v="1" aria-label="Page suivante"${k + pas < P.length ? "" : " disabled"}>›</button><button class="rcCnF" data-a="rcCabCarnet" aria-label="Fermer le carnet">Fermer</button></div></div>`;
    n.classList.add("on");
    ouvre ? son("carnet", 1) : son("page", 0.6);
  }
  function fermerCarnet() {
    const n = $id("rcCabN");
    if (n && n.classList.contains("on")) {
      n.classList.remove("on");
      son("carnet", 0.5);
    }
    C.carnet = -1;
  }

  // ---------- fenêtre : choisir le lac ----------
  function fenetre() {
    const p = $id("rcPan"),
      L = lieux();
    if (!p) return;
    if (L.length < 2) {
      RICO.toast("D’autres lacs viendront à ta fenêtre");
      return;
    }
    const ici = RICO.lieuActuel().id;
    p.innerHTML = `<div class="rcCarte rcLibs rcCabS"><h2>Par la fenêtre</h2><p>Quel lac veux-tu voir ? C’est aussi là que tu feras tes ricochets.</p><div class="rcLbG">${L.map(
      (id) => {
        const Li = lieuDe(id);
        return `<button class="rcLbI${id === ici ? " on" : ""}" data-a="rcCabVue" data-v="${id}" aria-label="${esc(Li.nom)}"><span class="rcVg"><svg viewBox="0 0 100 100" aria-hidden="true">${Li.vignette}</svg></span><b>${esc(Li.court)}</b></button>`;
      },
    ).join("")}</div><button class="rcRet" data-a="rcCabFen">Fermer</button></div>`;
    p.classList.add("on");
    son("fenetre", 0.5);
  }
  const fermerChoix = () => {
    const p = $id("rcPan");
    p && p.querySelector(".rcCabS") && (p.classList.remove("on"), (p.innerHTML = ""));
  };

  // ---------- caméra : depuis la cabane, un peu en hauteur, regard vers le lac ----------
  const CAMP = [0, 2.15, -1.2];
  function camCabane() {
    const P = C.P,
      cam = RICO.cam,
      [, H] = RICO.taille(),
      hy = P.win[1] + P.win[3] * 0.4,
      pitch = -Math.atan(((H / 2 - hy) / (H / 2)) * cam.tan);
    E.cam.yaw = 0;
    E.cam.pitch = pitch;
    cam.yaw = 0;
    cam.pitch = pitch;
    for (let i = 0; i < 3; i++) cam.pos[i] = CAMP[i];
    RICO.matCam();
  }

  // ---------- mode ----------
  E.nom = "Cabane";
  E.pret = 1;
  E.lancer = 0;
  E.cam = { yaw: 0, pitch: -0.1 };
  E.panneau = () => "";
  let entree = 0,
    yaw0 = 0,
    pitch0 = 0;
  E.entrer = () => {
    dom();
    RICO.pilePrete();
    C.t = 0;
    C.on = 0;
    entree = 1;
    // pendant le fondu d'entrée, la caméra ne bouge pas
    yaw0 = RICO.cam.yaw;
    pitch0 = RICO.cam.pitch;
    E.cam.yaw = yaw0;
    E.cam.pitch = pitch0;
    C.taille = "";
    installer();
    const v = $id("rcCabV");
    v && v.classList.add("on");
    const c = $id("rcCab");
    c && (void c.offsetWidth, c.classList.add("on"));
    document.body.classList.add("rcCabOn");
    brancher();
    son("cabane", 0.6);
  };
  E.sortir = () => {
    fermerFiche();
    C.carnet >= 0 && fermerCarnet();
    fermerChoix();
    // le lac redevient entier, la caméra retourne au bord de l'eau (sous la toile, encore opaque)
    const v = $id("rcCabV");
    v && v.classList.add("on");
    RICO.cadre(null);
    const cam = RICO.cam;
    cam.pos[0] = 0;
    cam.pos[1] = 1.6;
    cam.pos[2] = 0;
    C.on = 0;
    entree = 0;
    const c = $id("rcCab");
    c && c.classList.remove("on");
    document.body.classList.remove("rcCabOn");
    debrancher();
  };
  let lumT = 0;
  const imageAvant = A.image;
  A.image = (dt) => {
    imageAvant(dt);
    if (RICO.etat.mode !== "cabane") return;
    C.t += dt;
    vignettes();
    if (entree && C.t > 0.6) {
      // la toile couvre l'écran : on se place dans la cabane, puis la vitre s'éclaircit
      entree = 0;
      C.on = 1;
      camCabane();
      RICO.cadre(cadre());
      const v = $id("rcCabV");
      v && setTimeout(() => v.classList.remove("on"), 60);
    }
    if (C.on) camCabane();
    lumT += dt;
    if (lumT > 0.5) {
      lumT = 0;
      const c = RICO.ciel() || {},
        lp = (c.nuit || 0) > 0.3 || (c.e || 0) < 2 ? 1 : 0;
      C.lampe = lp;
      installer();
      composer(0);
    }
  };
  const chModeAvant = A.changerMode;
  A.changerMode = (m, a) => {
    chModeAvant(m, a);
    if (a === "cabane") {
      // on ressort : la caméra reprend tout de suite la vue du nouveau mode
      const c = RICO.ecrans[m] && RICO.ecrans[m].cam,
        cam = RICO.cam;
      c && ((cam.yaw = c.yaw), (cam.pitch = c.pitch), RICO.matCam());
      // la pierre de la poche vient en main
      m === "libre" && RICO.phase() === "main" && RICO.nouvelleMain();
    }
  };
  const ouvrirAvant = A.ouvrir;
  A.ouvrir = () => {
    ouvrirAvant();
    RICO.cadre(null);
    C.on = 0;
    entree = 0;
    C.fond = null;
    C.taille = "";
    C.spr = {};
    C.px = 0;
    C.carnet = -1;
    C.fiche = null;
    debrancher();
    document.body.classList.remove("rcCabOn");
  };
  // la pierre de la poche, en mode Ricochets
  const prochAvant = A.prochainePierre;
  A.prochainePierre = () => prochAvant() || (RICO.etat.mode === "libre" ? poche() : null);

  Object.assign(act, {
    rcCabP: (t) => {
      if (RICO.etat.mode !== "cabane" || !RC_PIERRES[t]) return;
      if (C.fiche === t) return fermerFiche();
      son(possede(t) && t !== poche() ? "etagere" : "page", possede(t) ? 0.6 : 0.2);
      fiche(t);
    },
    rcCabFerme: () => {
      if (C.fiche && possede(C.fiche)) son("reposer", 0.4);
      fermerFiche();
    },
    rcCabPoche: (t) => {
      if (!possede(t)) return;
      const r = reg();
      r.poche = t;
      RICO.sauve.set("reglages", r);
      son("poche", 1);
      C.sale = 1;
      composer(1);
      zones();
      fiche(t);
      RICO.toast(`Dans ta poche : <b>${esc(RC_PIERRES[t].n)}</b>`);
    },
    rcCabRanger: () => {
      const t = poche(),
        r = reg();
      delete r.poche;
      RICO.sauve.set("reglages", r);
      son("reposer", 0.8);
      C.sale = 1;
      composer(1);
      zones();
      t ? fiche(t) : fermerFiche();
    },
    rcCabCarnet: () => {
      if (RICO.etat.mode !== "cabane") return;
      fermerFiche();
      C.carnet >= 0 ? fermerCarnet() : carnet(0);
    },
    rcCabPage: (d) => C.carnet >= 0 && carnet(C.carnet + (+d || 0) * (C.P && C.P.pay ? 2 : 1)),
    rcCabFen: () => {
      if (RICO.etat.mode !== "cabane") return;
      const p = $id("rcPan");
      if (p && p.querySelector(".rcCabS")) return fermerChoix();
      fermerFiche();
      fenetre();
    },
    rcCabVue: (v) => {
      const id = +v;
      fermerChoix();
      if (!lieux().includes(id) || RICO.etat.mode !== "cabane" || id === RICO.lieuActuel().id) return;
      const r = reg();
      r.libre = id;
      RICO.sauve.set("reglages", r);
      son("fenetre", 1);
      RICO.lieu(id, { obj: 0 });
    },
  });
  // balayer le carnet : tourner les pages ; Échap : fermer ce qui est ouvert (abonnés seulement dans la cabane)
  let ARR = [];
  function brancher() {
    debrancher();
    ARR.push(
      Input.sur(
        ["balayer"],
        (a, info) => {
          if (C.carnet < 0 || !info.cible || !info.cible.closest || !info.cible.closest("#rcCabN")) return;
          info.direction === "gauche" ? act.rcCabPage(1) : info.direction === "droite" && act.rcCabPage(-1);
        },
        { cible: document },
      ),
      Input.sur(["annuler"], () => {
        if (RICO.etat.mode !== "cabane" || !$id("rcCab")) return;
        if (C.carnet >= 0) fermerCarnet();
        else if (C.fiche) fermerFiche();
        else fermerChoix();
      }, { actif: () => RICO.etat.mode === "cabane" && !!$id("rcCab") && (C.carnet >= 0 || !!C.fiche || !!document.querySelector("#rcPan .rcCabS")) }),
    );
  }
  function debrancher() {
    ARR.forEach((f) => f());
    ARR = [];
  }

  // repères pour le tutoriel
  window.RCCAB = {
    pret: () => RICO.etat.mode === "cabane" && C.on && !RICO.fondu() && C.t > 1.2 && !C.file.length,
    fiche: () => C.fiche,
    carnet: () => C.carnet,
    choix: () => !!document.querySelector("#rcPan.on .rcCabS"),
    poche,
    lieux,
    possede: () => ORDRE.filter(possede),
    // tests
    etat: () => C,
    plan: () => C.P,
    places: () => (C.P ? places(C.P) : []),
    ordre: ORDRE,
  };
})();
