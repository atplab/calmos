/* Ricochets : mode Empilement. Empiler des pierres en équilibre sur la berge, tout doucement, sans chronomètre.
 *
 * La pile se dresse sur une grande pierre plate à demi enterrée (le socle), au bord de l'eau, dans le lieu affiché.
 * Des pierres du lieu (RC_LIEUX[i].pierres et le galet) attendent sur la plage, devant : on en prend une (toucher), on
 * la glisse au-dessus de la pile (elle suit le doigt de gauche à droite), on lâche : elle descend et se pose. On peut
 * aussi reprendre la pierre du haut de la pile. Lâcher la pose toujours sur la pile, même le doigt sous la pierre ; seul
 * un glissement vers le bas juste avant de lâcher (geste vif, ≈ 6 % de l'écran en 0,18 s) la repose sur la plage.
 *
 * Équilibre (modèle simple, dans le plan vertical face à la caméra) : chaque pierre a une demi-largeur le long de la
 * pile (corde de son contour, selon sa rotation), un profil d'épaisseur (lentille ou plaque : asp[0][2] « dalle »),
 * une masse (volume) et une « planéité » phi (dalle, effet plat, moins les bosses). Une pierre se pose au point le plus
 * haut où les deux surfaces se touchent (contact u) ; elle penche un peu du côté de son centre. Pour chaque étage j, le
 * centre de masse de tout ce qui est au-dessus doit rester au-dessus de la zone d'appui : |cm - u| < s, avec
 * s = min(largeurs) × (0,1 + 0,5 √(phi·phi')). Marge r = |cm - u| / s : r < 0,72 tient, de 0,72 à 1 la pile vacille
 * puis tient, r ≥ 1 : tout ce qui est au-dessus de l'étage bascule autour du bord d'appui, puis chaque pierre tombe
 * (corps libres, rebonds doux sur le sol, elles se couchent à plat). Une pierre qui tombe dans l'eau coule.
 * Les pierres tombées restent sur la plage : on peut les reprendre. Il y a toujours au moins 3 pierres libres.
 *
 * Fil d'équilibre (#rcFil) : quand on tient une pierre, un fil descend de son centre vers la pile ; un trait clair
 * montre la zone d'appui. Couleur : clair = elle tiendra, ambré = elle va vaciller, corail = elle va tomber.
 * Record : rc:emp = la plus haute pile qui a tenu (nombre de pierres, sans le socle) ; nouveau record : toast et
 * bulles (2 par pierre de plus, à partir de 3).
 * Rendu : RICO.pile = { n, e } (8 vec4 par pierre, voir FSE dans rendu.js). La pile n'a pas de plafond : rendu.js dessine
 * par carreaux et ne regarde, dans chacun, que les pierres qui y comptent. Seules les pierres couchées sur la plage sont
 * limitées (MAXSOL : les plus anciennes s'effacent doucement).
 * Caméra : accroupie face à la pile, elle recule et monte quand la pile grandit. Au-delà de HPRES (≈ 19 pierres), elle
 * monte près du sommet quand on tient une pierre (même cadrage qu'à HPRES), puis redescend et recule pour montrer la pile
 * et la plage. Au-delà de HLOIN, elle ne recule plus : la vue du bas garde la plage, le haut sort du cadre. Au retour vers
 * un autre mode, elle revient doucement à sa place.
 * Sons : RCA.evenement("prendre" | "poser" (force, note qui monte avec la pile) | "vacille" | "tombe" | "rendre" |
 * "plouf" | "record").
 * Tutoriels (tuto.js) : window.RCEMP = repères à l'écran et état.
 */
(() => {
  "use strict";
  const A = RICO.accroches,
    E = RICO.ecrans.empilement,
    PILE = RICO.pile,
    GR = 9.81,
    PSI0 = -1.25; // direction de la caméra vers la pile (yaw)
  const $id = (i) => document.getElementById(i);
  const sat = (x) => Math.max(0, Math.min(1, x)),
    lerp = (a, b, t) => a + (b - a) * t,
    lisse = (a, b, x) => {
      const t = sat((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    },
    borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const son = (n, f) => {
    try {
      RCA.evenement(n, f);
    } catch (e) {}
  };

  // ---------- quaternions [x, y, z, w] ----------
  const qMul = (a, b) => [
    a[3] * b[0] + b[3] * a[0] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] + b[3] * a[1] + a[2] * b[0] - a[0] * b[2],
    a[3] * b[2] + b[3] * a[2] + a[0] * b[1] - a[1] * b[0],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  const qAxe = (ax, an) => {
    const s = Math.sin(an / 2);
    return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(an / 2)];
  };
  const qNorm = (q) => {
    const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
    return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
  };
  const qLerp = (a, b, t) => {
    const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
    return qNorm(a.map((v, i) => v + (b[i] * s - v) * t));
  };
  const qRot = (q, v) => {
    const c1 = [
      q[1] * v[2] - q[2] * v[1] + q[3] * v[0],
      q[2] * v[0] - q[0] * v[2] + q[3] * v[1],
      q[0] * v[1] - q[1] * v[0] + q[3] * v[2],
    ];
    return [
      v[0] + 2 * (q[1] * c1[2] - q[2] * c1[1]),
      v[1] + 2 * (q[2] * c1[0] - q[0] * c1[2]),
      v[2] + 2 * (q[0] * c1[1] - q[1] * c1[0]),
    ];
  };
  const HAUT = [0, 1, 0];

  // ---------- repère de la pile ----------
  // S = pied de la pile (sur le sol), e = axe gauche → droite vu de la caméra, n = vers le lac
  // vue de chaque lieu : [direction de la caméra (yaw), x du pied de la pile] ; par défaut, le long de la rive
  const VUES = { crique: [-0.2, 0.6], fjord: [0.2, -0.6] };
  let PSI = PSI0;
  const R = { S: [0, 0, 0], e: [1, 0, 0], n: [0, 0, 1] };
  const orienter = (psi) => {
    PSI = psi;
    R.e = [Math.cos(psi), 0, -Math.sin(psi)];
    R.n = [Math.sin(psi), 0, Math.cos(psi)];
  };
  const monde = (x, y, z) => [R.S[0] + R.e[0] * x + R.n[0] * z, y, R.S[2] + R.e[2] * x + R.n[2] * z];
  // sol de la berge : même formule que pente() du shader
  const sol = (x, z) => {
    const L = RICO.lieuActuel(),
      P = L.pente,
      s = RICO.rive(x) - z;
    return s > 0 ? Math.min(s, P[1]) * P[0] : s * P[2] - s * s * P[3];
  };
  const solM = (p) => sol(p[0], p[2]);

  // ---------- pierres ----------
  let ID = 0;
  // profil d'épaisseur (comme pSdf : lentille, ou plaque à bord net)
  const prof = (t, dalle) => (t >= 1 ? 0 : lerp(Math.sqrt(1 - t * t), 1 - 0.5 * lisse(0.6, 1, t), dalle));
  function pierre(t, socle) {
    const d = RC_PIERRES[t] || RC_PIERRES.galet,
      asp = d.asp || RC_PIERRES.galet.asp,
      f = d.forme,
      k = socle ? 1 : 0.8 + Math.random() * 0.55,
      ef = d.effet || {};
    const rad = socle
      ? [0.21, 0.055, 0.175]
      : [0.088 * k * f[0], 0.032 * k * f[1] * (0.9 + Math.random() * 0.2), 0.072 * k * f[2]];
    return {
      id: ++ID,
      t,
      nom: d.n,
      col: socle ? [0.46, 0.45, 0.43] : d.col,
      asp: socle
        ? [
            [0.45, 7, 0.92, 0.05],
            [0.25, 0.18, 0.15, 0],
            [0.12, 0, 0, 0],
            [0.4, 0.39, 0.37],
          ]
        : asp,
      rad,
      graine: Math.random() * 50,
      yaw: Math.random() * 6.283,
      phi: socle ? 1 : sat(0.25 + 0.6 * asp[0][2] + 0.35 * (ef.plat || 0) - 0.3 * asp[0][3]),
      m: rad[0] * rad[1] * rad[2],
      etat: "sol", // sol | main | descend | pile | chute | repos | vol | coule
      p: [0, 0, 0],
      q: [0, 0, 0, 1],
      v: [0, 0, 0],
      w: [0, 0, 0],
      a: 1, // opacité (apparition, disparition)
      va: 0, // vitesse de l'opacité
      lueur: 0,
      x: 0, // pile : décalage le long de e
      y: 0, // pile : hauteur du centre (monde)
      rho: 0, // pile : roulis (le côté +e monte si rho > 0)
      u: 0, // pile : point de contact avec la pierre du dessous
      z: 0, // pile : petit décalage vers le lac (naturel)
      mouil: 0,
    };
  }
  // demi-largeur le long de la pile (corde du contour) selon la rotation de la pierre
  const larg = (s) => {
    const c = Math.cos(s.yaw),
      sn = Math.sin(s.yaw),
      ex = R.e[0] * c - R.e[2] * sn,
      ez = R.e[0] * sn + R.e[2] * c;
    return 1 / Math.sqrt((ex / s.rad[0]) ** 2 + (ez / s.rad[2]) ** 2);
  };
  // demi-épaisseur à la distance w du centre (le long de e)
  const ep = (s, w) => s.rad[1] * prof(Math.abs(w) / larg(s), s.asp[0][2]);
  const qYaw = (s) => qAxe(HAUT, s.yaw);
  const qPile = (s, extra) => qMul(qAxe(R.n, s.rho + (extra || 0)), qYaw(s));
  // demi-hauteur d'une pierre tournée (appui sur le sol)
  const demiH = (s) => {
    const X = qRot(s.q, [1, 0, 0]),
      Y = qRot(s.q, [0, 1, 0]),
      Z = qRot(s.q, [0, 0, 1]);
    return Math.hypot(s.rad[0] * X[1], s.rad[1] * Y[1], s.rad[2] * Z[1]);
  };

  // ---------- état ----------
  const EM = {
    pile: [], // [socle, pierre 1, …]
    libres: [], // pierres sur la plage, en train de tomber, de voler…
    tenue: null, // pierre en main
    g: null, // geste en cours
    lieu: 0,
    anim: null, // { k: "descend" | "vacille" | "bascule", … }
    hs: 0, // hauteur de la pile (lissée, pour la caméra)
    vue: 0, // grande pile : 0 = vue d'ensemble, 1 = près du sommet
    tPres: 0, // la caméra reste près du sommet jusqu'à cet instant (pierre qui vient de se poser)
    tHaut: 0, // grande pile qui tombe : la vue d'ensemble reste haute jusqu'à cet instant
    tSon: 0, // dernier son de pierre tombée
    tPlouf: 0,
    tombees: 0, // pierres tombées depuis l'ouverture
    retour: 0, // caméra qui revient (autre mode)
    camP: [0, 1.6, 0],
    cam0: [0, 1.6, 0],
    t: 0,
  };
  // toutes les pierres à dessiner (avec celle qui descend vers la pile : elle n'est pas encore dans la pile)
  const toutes = () =>
    EM.pile.concat(
      EM.libres,
      EM.tenue ? [EM.tenue] : [],
      EM.anim && EM.anim.k === "descend" ? [EM.anim.s] : [],
    );
  const MAXSOL = 22, // pierres couchées sur la plage, au plus
    HPRES = 1.2, // hauteur de pile (m) au-delà de laquelle la caméra monte près du sommet
    HLOIN = 6.5; // hauteur de pile (m) au-delà de laquelle la vue du bas ne recule plus
  const record = () => +RICO.sauve.get("empilement") || 0;

  // places de la plage (x le long de e, z vers le lac ; négatif = devant, vers la caméra) : choisies d'après ce que
  // verra la caméra au repos (le bas de l'écran, sans toucher le socle), recalculées si l'écran change de forme
  let PLACES = [],
    formeP = "";
  function places() {
    const [W, H] = RICO.taille(),
      f = W + "x" + H + ":" + EM.lieu;
    if (f === formeP && PLACES.length) return PLACES;
    formeP = f;
    PLACES = [];
    const C = camRepos(0),
      tan = Math.tan(((W / H < 1 ? 58 : 44) * Math.PI) / 360),
      cy = Math.cos(C.yaw),
      sy = Math.sin(C.yaw),
      cp = Math.cos(C.pitch),
      sp = Math.sin(C.pitch),
      F = [sy * cp, sp, cy * cp],
      Rr = [cy, 0, -sy],
      U = [-sp * sy, cp, -sp * cy];
    const proj = (p) => {
      const d = [p[0] - C.pos[0], p[1] - C.pos[1], p[2] - C.pos[2]],
        z = d[0] * F[0] + d[1] * F[1] + d[2] * F[2];
      if (z < 0.1) return null;
      return [
        W / 2 + ((d[0] * Rr[0] + d[2] * Rr[2]) / (z * tan)) * (H / 2),
        H / 2 - ((d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / (z * tan)) * (H / 2),
      ];
    };
    const so = proj(R.S),
      rs = so ? (0.24 / Math.hypot(R.S[0] - C.pos[0], R.S[2] - C.pos[2]) / tan) * (H / 2) : 0;
    // de plus en plus souple si l'écran est étroit (portrait) : plus près de la caméra, un peu rognées au bord
    for (const [dmin, bord, ecart] of [
      [0.72, 1.15, 0.2],
      [0.6, 0.85, 0.18],
      [0.5, 0.6, 0.16],
    ]) {
      const c = [];
      for (let x = -0.9; x <= 0.9; x += 0.04)
        for (let z = -0.9; z <= 0.3; z += 0.04) {
          const p = monde(x, 0, z);
          p[1] = solM(p);
          const e = proj(p);
          if (!e || RICO.rive(p[0]) - p[2] < 0.22 || Math.hypot(x, z) < 0.34) continue;
          const dc = Math.hypot(p[0] - C.pos[0], p[2] - C.pos[2]);
          // ni trop près de la caméra (elles cacheraient la pile), ni devant le socle, ni hors du cadre
          if (dc < dmin) continue;
          const rp = (0.1 / dc / tan) * (H / 2);
          if (so && Math.abs(e[0] - so[0]) < rs + rp * 0.6 && Math.abs(e[1] - so[1]) < rs * 0.42 + rp * 0.5)
            continue;
          if (e[0] < rp * bord || e[0] > W - rp * bord || e[1] < H * 0.58 || e[1] > H - rp * 0.6 * bord - 16)
            continue;
          c.push({
            x,
            z,
            k: Math.abs(e[0] - W / 2) / W + Math.abs(e[1] - H * 0.74) / H + Math.random() * 0.05,
          });
        }
      c.sort((a, b) => a.k - b.k);
      for (const q of c)
        if (PLACES.length < 10 && PLACES.every(([x, z]) => Math.hypot(x - q.x, z - q.z) > ecart))
          PLACES.push([q.x, q.z]);
      if (PLACES.length >= 4) break;
    }
    if (PLACES.length < 3)
      PLACES = PLACES.concat([
        [-0.1, -0.7],
        [0.1, -0.72],
        [0, -0.55],
      ]);
    return PLACES;
  }
  // place la plus dégagée (distance à la pierre la plus proche, moins sa taille)
  const degage = (x, z, sauf) =>
    toutes().reduce((m, s) => {
      if (s === sauf || s.etat === "coule" || s.va < 0) return m;
      return Math.min(m, Math.hypot(s.p[0] - x, s.p[2] - z) - Math.max(s.rad[0], s.rad[2]));
    }, 9);
  function placeLibre(sauf) {
    let b = null,
      bd = -9;
    for (const [x, z] of places()) {
      const p = monde(x, 0, z),
        d = degage(p[0], p[2], sauf);
      if (d > 0.1) return p;
      if (d > bd) ((bd = d), (b = p));
    }
    return b || monde(0, 0, -0.6);
  }
  // pose une pierre à plat sur le sol en p
  function coucher(s, p) {
    s.etat = "sol";
    s.q = qYaw(s);
    s.p = [p[0], solM(p) + s.rad[1] * 0.78, p[2]];
    s.v = [0, 0, 0];
    s.w = [0, 0, 0];
  }
  function nouvelleLibre(a0) {
    const L = RICO.lieuActuel(),
      types = ["galet", "galet"].concat(L.pierres || []),
      s = pierre(types[Math.floor(Math.random() * types.length)]);
    coucher(s, placeLibre(null));
    s.a = a0 == null ? 1 : a0;
    s.va = 1.6;
    EM.libres.push(s);
    return s;
  }
  // toujours au moins 3 pierres libres sur la plage, et pas plus de MAXSOL (grande pile tombée : les plus anciennes
  // s'effacent doucement)
  function reserve() {
    const c = EM.libres.filter((s) => s.etat === "sol" && s.va >= 0);
    if (c.length < 3) nouvelleLibre(0);
    else if (c.length > MAXSOL)
      c.sort((a, b) => b.id - a.id)
        .slice(MAXSOL)
        .forEach((s) => (s.va = -1.2));
  }

  // ---------- la pile : appui, hauteur, équilibre ----------
  // pierre s posée sur b, centre de s à x (le long de e) → { y, u, rho } ou null (elles ne se touchent pas)
  function contact(b, s, x) {
    const lb = larg(b),
      ls = larg(s),
      lo = Math.max(b.x - lb, x - ls),
      hi = Math.min(b.x + lb, x + ls);
    if (hi <= lo + 0.004) return null;
    const tb = Math.tan(b.rho);
    let rho = 0,
      y = -1e9,
      u = x;
    for (let pass = 0; pass < 2; pass++) {
      const ts = Math.tan(rho);
      y = -1e9;
      for (let i = 0; i <= 28; i++) {
        const w = lo + ((hi - lo) * i) / 28,
          v = b.y + ep(b, w - b.x) + (w - b.x) * tb + ep(s, w - x) - (w - x) * ts;
        if (v > y) ((y = v), (u = w));
      }
      rho = borne(0.5 * b.rho - (0.45 * (x - u)) / ls, -0.28, 0.28);
    }
    return { y, u, rho };
  }
  const appui = (j, P) =>
    Math.min(larg(P[j]), larg(P[j - 1])) * (0.1 + 0.5 * Math.sqrt(P[j].phi * P[j - 1].phi));
  // marge de chaque étage (r < 1 : tient) ; renvoie { r, j (étage le plus critique), f (plus bas étage qui cède) }
  function equilibre(P) {
    let M = 0,
      MX = 0,
      r = 0,
      j = 0,
      f = 0;
    for (let k = P.length - 1; k >= 1; k--) {
      M += P[k].m;
      MX += P[k].m * P[k].x;
      const rk = Math.abs(MX / M - P[k].u) / appui(k, P);
      if (rk > r) ((r = rk), (j = k));
      if (rk >= 1) f = k;
    }
    return { r, j, f };
  }
  const sommet = () => {
    const t = EM.pile[EM.pile.length - 1];
    return t ? t.y + t.rad[1] : R.S[1];
  };
  // où irait la pierre tenue si on la lâchait maintenant (et la marge de la pile)
  function essai(s, x) {
    const b = EM.pile[EM.pile.length - 1],
      c = contact(b, s, x);
    if (!c) return { c: null, r: 9, j: EM.pile.length, f: EM.pile.length };
    const t = Object.assign({}, s, { x, y: c.y, u: c.u, rho: c.rho });
    return Object.assign({ c }, equilibre(EM.pile.concat([t])));
  }

  // ---------- caméra ----------
  // accroupie face à la pile ; h = hauteur de la pile au-dessus du socle (m)
  function camRepos(h) {
    const [W, H] = RICO.taille(),
      pay = W / H > 1,
      D = (pay ? 1.1 : 1.4) + h * (pay ? 1.45 : 1.3),
      hc = (pay ? 0.36 : 0.46) + h * 0.7,
      ty = 0.1 + h * 0.62;
    return {
      pos: [R.S[0] - R.n[0] * D, R.S[1] + hc, R.S[2] - R.n[2] * D],
      yaw: PSI,
      pitch: Math.atan2(ty - hc, D) + (pay ? 0.1 : 0.07),
    };
  }
  // vue d'ensemble (rien en main) : comme camRepos, mais les pierres de la plage, devant, restent dans le cadre (surtout
  // en paysage) : la caméra se penche, et recule si le sommet ne tient plus
  function camLoin(h) {
    const [W, H] = RICO.taille(),
      demi = ((W / H < 1 ? 58 : 44) * Math.PI) / 360,
      C = camRepos(h),
      hc = C.pos[1] - R.S[1];
    let D = Math.hypot(C.pos[0] - R.S[0], C.pos[2] - R.S[2]);
    for (let i = 0; i < 40; i++, D *= 1.04) {
      const bas = demi * 0.9 - Math.atan2(hc, D - 0.7); // au-dessus, la plage sort du cadre
      if (C.pitch > bas) C.pitch = bas;
      if (Math.atan2(h + 0.1 - hc, D) - demi * 0.85 <= C.pitch) break;
    }
    C.pos[0] = R.S[0] - R.n[0] * D;
    C.pos[2] = R.S[2] - R.n[2] * D;
    return C;
  }
  function camCible(dt) {
    const top = sommet() + (EM.tenue ? 0.09 : 0),
      hs = Math.max(0, top - R.S[1] - 0.1, EM.t < EM.tHaut ? EM.hs : 0);
    EM.hs += (hs - EM.hs) * (1 - Math.exp(-dt * 1.5));
    // grande pile : près du sommet tant qu'une pierre est en main, descend ou vient de se poser
    const h = EM.hs,
      pres = EM.tenue || (EM.anim && EM.anim.k === "descend") || EM.t < EM.tPres;
    EM.vue = sat(EM.vue + (pres ? dt : -dt) / 0.45);
    const C = camLoin(Math.min(h, HLOIN));
    if (EM.vue > 0) {
      const S = camRepos(Math.min(h, HPRES)),
        k = lisse(0, 1, EM.vue);
      S.pos[1] += Math.max(0, h - HPRES);
      for (let i = 0; i < 3; i++) C.pos[i] = lerp(C.pos[i], S.pos[i], k);
      C.pitch = lerp(C.pitch, S.pitch, k);
    }
    E.cam.yaw = C.yaw;
    E.cam.pitch = C.pitch;
    return C.pos;
  }

  // ---------- entrées ----------
  const rayon = (x, y) => {
    const [W, H] = RICO.taille(),
      c = RICO.cam,
      m = c.m,
      ux = ((x - W / 2) / (H / 2)) * c.tan,
      uy = (-(y - H / 2) / (H / 2)) * c.tan,
      d = [m[0] * ux + m[3] * uy + m[6], m[1] * ux + m[4] * uy + m[7], m[2] * ux + m[5] * uy + m[8]],
      l = Math.hypot(d[0], d[1], d[2]);
    return { o: c.pos, d: d.map((v) => v / l) };
  };
  // x (le long de e) sous le doigt, dans le plan vertical de la pile
  const xDoigt = (x, y) => {
    const r = rayon(x, y),
      dn = r.d[0] * R.n[0] + r.d[2] * R.n[2];
    if (Math.abs(dn) < 1e-4) return 0;
    const t = ((R.S[0] - r.o[0]) * R.n[0] + (R.S[2] - r.o[2]) * R.n[2]) / dn,
      p = [r.o[0] + r.d[0] * t, r.o[2] + r.d[2] * t];
    return (p[0] - R.S[0]) * R.e[0] + (p[1] - R.S[2]) * R.e[2];
  };
  const ecran = (p) => RICO.ecran(p);
  const rayonEcran = (s) => {
    const c = RICO.cam,
      m = c.m,
      d = [s.p[0] - c.pos[0], s.p[1] - c.pos[1], s.p[2] - c.pos[2]],
      z = d[0] * m[6] + d[1] * m[7] + d[2] * m[8];
    return z > 0.05 ? (Math.max(s.rad[0], s.rad[2]) * (RICO.taille()[1] / 2)) / (z * c.tan) : 0;
  };
  const occupe = () => !!EM.anim && EM.anim.k !== "vacille";
  // pierres qu'on peut prendre : libres et posées, et la pierre du haut de la pile
  function prenables() {
    const l = EM.libres.filter((s) => s.etat === "sol" && s.a > 0.6 && s.va >= 0);
    if (EM.pile.length > 1 && !EM.anim) l.push(EM.pile[EM.pile.length - 1]);
    return l;
  }
  function chercher(x, y) {
    let b = null,
      bd = 1e9;
    for (const s of prenables()) {
      const e = ecran(s.p);
      if (!e) continue;
      const d = Math.hypot(e[0] - x, e[1] - y),
        r = Math.max(30, rayonEcran(s) * 1.35);
      if (d < r && d / r < bd) ((bd = d / r), (b = s));
    }
    return b;
  }
  function prendre(s) {
    const i = EM.libres.indexOf(s);
    if (i >= 0) EM.libres.splice(i, 1);
    else if (EM.pile[EM.pile.length - 1] === s && EM.pile.length > 1) {
      EM.pile.pop();
      s.q = qPile(s);
    } else return !1;
    s.de = s.etat === "pile" ? "pile" : "sol";
    s.etat = "main";
    s.lueur = 0;
    s.tombee = 0;
    s.x = borne(s.de === "pile" ? s.x : EM.pile[EM.pile.length - 1].x, -0.4, 0.4);
    s.t0 = EM.t;
    EM.tenue = s;
    son("prendre", s.de === "pile" ? 0.25 : 0.4);
    reserve();
    hud();
    return !0;
  }
  // repose la pierre tenue sur la plage (vol en arc)
  function rendre(s, retard) {
    const p = placeLibre(s);
    s.etat = "vol";
    s.de0 = s.p.slice();
    s.vers = p;
    s.tv = -(retard || 0);
    s.q0 = s.q.slice();
    if (EM.tenue === s) EM.tenue = null;
    EM.libres.includes(s) || EM.libres.push(s);
  }
  // glissement vers le bas juste avant de lâcher : sur les dernières 0,18 s, le doigt descend vite et franchement
  function versLeBas(g) {
    if (!g || !g.h || g.h.length < 2) return !1;
    const H = RICO.taille()[1],
      n = g.h[g.h.length - 1],
      t0 = n[0] - 180;
    let o = g.h[0];
    for (const e of g.h)
      if (e[0] >= t0) {
        o = e;
        break;
      }
    const dy = n[2] - o[2],
      dx = n[1] - o[1];
    return n[0] - o[0] > 20 && dy > H * 0.06 && dy > 1.5 * Math.abs(dx);
  }
  function lacher(bas) {
    const s = EM.tenue;
    if (!s) return;
    // lâchée en glissant vers le bas : elle retourne sur la plage (sinon elle se pose, où que soit le doigt)
    if (bas) {
      rendre(s);
      son("rendre", 0.4);
      return;
    }
    poser(s, s.x);
  }
  function poser(s, x) {
    const es = essai(s, x);
    EM.tenue = null;
    if (!es.c) {
      // elle ne touche pas la pile : elle tombe à côté
      EM.libres.push(s);
      libererCorps(s, [0, -0.2, 0], [0, 0, 0]);
      return;
    }
    s.etat = "descend";
    s.de0 = s.p.slice();
    s.x = x;
    s.y = es.c.y;
    s.u = es.c.u;
    s.rho = es.c.rho;
    s.z = (Math.random() - 0.5) * 0.012;
    s.q0 = s.q.slice();
    EM.anim = { k: "descend", s, t: 0 };
  }

  function brancher() {
    const cv = $id("rcCv");
    if (!cv) return;
    EM.arr = [
      Input.sur(
        ["toucher", "glisser", "lacher"],
        (a, info) => {
          if (RICO.etat.mode !== "empilement" || RICO.fondu()) return;
          if (a === "toucher") {
            if (EM.tenue) {
              EM.g = {
                x0: info.x,
                y0: info.y,
                x: info.x,
                y: info.y,
                t0: performance.now(),
                dx: EM.tenue.x - xDoigt(info.x, info.y),
              };
              return;
            }
            if (occupe()) return;
            const s = chercher(info.x, info.y);
            if (!s || !prendre(s)) return;
            EM.g = { x0: info.x, y0: info.y, x: info.x, y: info.y, t0: performance.now(), dx: 0, pris: 1 };
            return;
          }
          const g = EM.g;
          if (!g) return;
          if (a === "glisser") {
            g.x = info.x;
            g.y = info.y;
            g.bouge = g.bouge || Math.hypot(g.x - g.x0, g.y - g.y0) > 10;
            const t = performance.now();
            (g.h || (g.h = [])).push([t, g.x, g.y]);
            while (g.h.length > 2 && g.h[1][0] < t - 400) g.h.shift();
            return;
          }
          EM.g = null;
          // contact annulé (geste du système, tutoriel qui s'ouvre) : la pierre retourne sur la plage
          if (info.evt && /cancel/.test(info.evt.type))
            return EM.tenue && (rendre(EM.tenue), son("rendre", 0.3));
          if (info.x != null)
            ((g.x = info.x), (g.y = info.y), (g.h || (g.h = [])).push([performance.now(), g.x, g.y]));
          // un simple toucher : la pierre reste en main, au-dessus de la pile (on la place ensuite)
          if (!g.bouge && g.pris) return;
          lacher(versLeBas(g));
        },
        { cible: cv, annulation: !0 },
      ),
      Input.sur(
        ["bougerGauche", "bougerDroite", "sauter", "valider", "annuler"],
        (a) => {
          if (RICO.etat.mode !== "empilement" || RICO.fondu()) return;
          const s = EM.tenue;
          if (a === "bougerGauche" || a === "bougerDroite") {
            s && (s.x = borne(s.x + (a === "bougerGauche" ? -0.008 : 0.008), -0.45, 0.45));
          } else if (a === "annuler") s && (rendre(s), son("rendre", 0.4));
          else if (s) lacher(!1);
          else if (!occupe()) {
            const l = prenables().filter((x) => x.etat === "sol");
            l.length && prendre(l[0]);
          }
        },
        { sources: ["clavier"], actif: () => RICO.etat.mode === "empilement" && !!EM.tenue },
      ),
    ];
  }
  function debrancher() {
    (EM.arr || []).forEach((f) => f());
    EM.arr = [];
    EM.g = null;
  }

  // ---------- animation ----------
  // une pierre devient un corps libre (bascule finie, ou posée dans le vide)
  function libererCorps(s, v, w) {
    s.etat = "chute";
    s.v = v.slice();
    s.w = w.slice();
    s.bond = 0;
    s.tc = 0;
  }
  function basculer(f, r0) {
    // tout ce qui est au-dessus de l'étage f bascule autour du bord de l'appui
    const P = EM.pile,
      grp = P.slice(f);
    let M = 0,
      MX = 0,
      MY = 0;
    grp.forEach((s) => ((M += s.m), (MX += s.m * s.x), (MY += s.m * s.y)));
    const cm = MX / M,
      cote = cm >= P[f].u ? 1 : -1,
      px = P[f].u + cote * appui(f, P),
      b = P[f - 1],
      py = b.y + ep(b, px - b.x) + (px - b.x) * Math.tan(b.rho);
    EM.pile = P.slice(0, f);
    grp.forEach((s) => ((s.etat = "bascule"), (s.tombee = 1), EM.libres.push(s)));
    EM.anim = {
      k: "bascule",
      grp,
      px,
      py,
      cote,
      th: 0,
      w: 0.4 + 0.6 * sat(r0 - 1),
      l: Math.max(0.03, Math.hypot(MX / M - px, MY / M - py)),
      phi0: Math.atan2(Math.abs(cm - px) + 0.004, Math.max(0.01, MY / M - py)),
      t: 0,
    };
    EM.tombees += grp.length;
    EM.tPres = 0;
    EM.tHaut = EM.hs > HPRES ? EM.t + Math.min(2, 0.6 + 0.25 * EM.hs) : 0;
    son("vacille", 0.5);
  }
  // position et rotation d'une pierre de la pile tournée de a autour du pivot (px, py)
  function pivoter(s, px, py, a) {
    const dx = s.x - px,
      dy = s.y - py,
      c = Math.cos(a),
      sn = Math.sin(a),
      x = px + dx * c - dy * sn,
      y = py + dx * sn + dy * c;
    const p = monde(x, y, s.z);
    return { p, q: qPile(s, a) };
  }
  function etapeCorps(s, dt) {
    s.v[1] -= GR * dt;
    for (let i = 0; i < 3; i++) s.p[i] += s.v[i] * dt;
    const wl = Math.hypot(s.w[0], s.w[1], s.w[2]);
    if (wl > 1e-5) s.q = qNorm(qMul(qAxe([s.w[0] / wl, s.w[1] / wl, s.w[2] / wl], wl * dt), s.q));
    s.tc += dt;
    const g = solM(s.p),
      h = demiH(s) * 0.86;
    if (g < -0.02 && s.p[1] < 0) {
      // dans l'eau : elle coule
      s.etat = "coule";
      s.va = -0.9;
      s.v = [s.v[0] * 0.2, -0.35, s.v[2] * 0.2];
      RICO.onde(s.p[0], s.p[2], 0.7);
      if (EM.t < EM.tPlouf || EM.t - EM.tPlouf > 0.09) ((EM.tPlouf = EM.t), son("plouf", 0.5));
      return;
    }
    if (s.p[1] - h < g) {
      s.p[1] = g + h;
      if (s.v[1] < -0.5) {
        // une grande pile qui tombe reste douce : pas plus d'un choc toutes les 60 ms
        if (EM.t < EM.tSon || EM.t - EM.tSon > 0.06) ((EM.tSon = EM.t), son("tombe", sat(-s.v[1] / 3)));
        s.bond++;
      }
      s.v[1] = Math.max(0, -s.v[1] * (s.bond > 2 ? 0.1 : 0.24));
      s.v[0] *= 0.55;
      s.v[2] *= 0.55;
      s.w = s.w.map((x) => x * 0.5);
      if (Math.hypot(s.v[0], s.v[1], s.v[2]) < 0.35 || s.tc > 3) {
        // elle se couche à plat
        s.etat = "repos";
        s.q0 = s.q.slice();
        const X = qRot(s.q, [1, 0, 0]);
        s.yaw = Math.atan2(-X[2], X[0]);
        s.tr = 0;
      }
    }
  }
  function animer(dt) {
    EM.t += dt;
    const P = EM.pile,
      an = EM.anim;
    // pierre en main : elle suit le doigt au-dessus de la pile
    const s = EM.tenue;
    if (s) {
      if (EM.g && (EM.g.bouge || !EM.g.pris))
        s.x = borne(xDoigt(EM.g.x, EM.g.y) + (EM.g.dx || 0), -0.45, 0.45);
      const es = essai(s, s.x),
        y = (es.c ? es.c.y : sommet() + s.rad[1]) + 0.07 + 0.006 * Math.sin(EM.t * 2.2),
        cible = monde(s.x, y, 0),
        k = 1 - Math.exp(-dt * (EM.t - s.t0 < 0.4 ? 9 : 16));
      for (let i = 0; i < 3; i++) s.p[i] += (cible[i] - s.p[i]) * k;
      s.q = qLerp(s.q, qMul(qAxe(R.n, Math.sin(EM.t * 1.7) * 0.025), qYaw(s)), 1 - Math.exp(-dt * 6));
      EM.essai = es;
    } else EM.essai = null;
    if (an && an.k === "descend") {
      const d = an.s;
      an.t += dt;
      const u = sat(an.t / 0.34),
        e = u * u * (1.6 - 0.6 * u),
        fin = monde(d.x, d.y, d.z);
      for (let i = 0; i < 3; i++) d.p[i] = lerp(d.de0[i], fin[i], e);
      d.q = qLerp(d.q0, qPile(d), e);
      if (u >= 1) {
        d.etat = "pile";
        d.lueur = 1;
        d.fixe = 0;
        EM.tPres = EM.t + 0.35;
        P.push(d);
        const eq = equilibre(P);
        son("poser", 0.45 + 0.4 * sat(1 - eq.r));
        if (eq.f) basculer(eq.f, eq.r);
        else if (eq.r > 0.72) {
          EM.tPres = EM.t + 0.8;
          EM.anim = { k: "vacille", j: eq.j, a: 0.035 + (0.06 * (eq.r - 0.72)) / 0.28, t: 0, n: 0 };
          son("vacille", 0.4);
        } else ((EM.anim = null), compter());
      }
    } else if (an && an.k === "vacille") {
      an.t += dt;
      const ph = Math.floor(an.t * 3.4);
      if (ph > an.n && an.t < 1.6) ((an.n = ph), son("vacille", 0.25 * Math.exp(-an.t)));
      if (an.t > 2.4) ((EM.anim = null), compter());
    } else if (an && an.k === "bascule") {
      an.t += dt;
      an.w += (GR / an.l) * Math.sin(an.phi0 + an.th) * 0.85 * dt;
      an.th += an.w * dt;
      const a = -an.cote * an.th;
      an.grp.forEach((g) => {
        const r = pivoter(g, an.px, an.py, a);
        g.p = r.p;
        g.q = r.q;
      });
      if (an.th > 0.5 || an.t > 2) {
        // chaque pierre part de son côté
        const wa = -an.cote * an.w;
        an.grp.forEach((g, i) => {
          const lx = (g.x - an.px) * Math.cos(a) - (g.y - an.py) * Math.sin(a),
            ly = (g.x - an.px) * Math.sin(a) + (g.y - an.py) * Math.cos(a),
            ve = -wa * ly,
            vu = wa * lx,
            vz = (Math.random() - 0.5) * 0.25 + i * 0.02;
          const w = R.n.map((v) => v * wa * (0.8 + Math.random() * 0.5));
          w[1] += (Math.random() - 0.5) * 3;
          libererCorps(g, [R.e[0] * ve + R.n[0] * vz, vu, R.e[2] * ve + R.n[2] * vz], w);
        });
        EM.anim = null;
        hud();
      }
    }
    // pierres de la pile (avec le vacillement)
    const vac = EM.anim && EM.anim.k === "vacille" ? EM.anim : null;
    for (let k = 1; k < P.length; k++) {
      const d = P[k];
      if (vac && k >= vac.j) {
        const a = vac.a * Math.exp(-vac.t * 1.6) * Math.sin(vac.t * 11),
          b = P[vac.j - 1],
          px = P[vac.j].u,
          py = b.y + ep(b, px - b.x);
        const r = pivoter(d, px, py, a);
        d.p = r.p;
        d.q = r.q;
        d.fixe = 0;
      } else if (!d.fixe) {
        // une pierre posée ne bouge plus : calculée une seule fois
        d.p = monde(d.x, d.y, d.z);
        d.q = qPile(d);
        d.fixe = 1;
      }
      d.lueur = Math.max(0, d.lueur - dt * 1.4);
    }
    // pierres libres
    for (let i = EM.libres.length - 1; i >= 0; i--) {
      const l = EM.libres[i];
      l.a = sat(l.a + l.va * dt);
      if (l.va > 0 && l.a >= 1) l.va = 0;
      if (l.va < 0 && l.a <= 0) {
        EM.libres.splice(i, 1);
        continue;
      }
      if (l.etat === "chute") for (let k = 0; k < 4; k++) l.etat === "chute" && etapeCorps(l, dt / 4);
      else if (l.etat === "coule") {
        for (let k = 0; k < 3; k++) l.p[k] += l.v[k] * dt;
      } else if (l.etat === "repos") {
        l.tr += dt;
        const u = lisse(0, 0.5, l.tr),
          y = solM(l.p) + l.rad[1] * 0.78;
        l.q = qLerp(l.q0, qYaw(l), u);
        l.p[1] = lerp(l.p[1], y, u * 0.5);
        if (l.tr >= 0.5) coucher(l, l.p);
      } else if (l.etat === "vol") {
        l.tv += dt;
        const u = sat(l.tv / 0.5);
        if (l.tv < 0) continue;
        const e = u * u * (3 - 2 * u),
          y = solM(l.vers) + l.rad[1] * 0.78;
        l.p = [
          lerp(l.de0[0], l.vers[0], e),
          lerp(l.de0[1], y, e) + Math.sin(u * Math.PI) * 0.12,
          lerp(l.de0[2], l.vers[2], e),
        ];
        l.q = qLerp(l.q0, qYaw(l), e);
        if (u >= 1) {
          coucher(l, l.vers);
          son("rendre", 0.3);
        }
      }
    }
    // les pierres posées ne se chevauchent pas, et ne restent pas dans le socle
    const sl = EM.libres.filter((l) => l.etat === "sol" || l.etat === "repos"),
      so = P[0];
    if (so)
      for (const l of sl) {
        const dx = l.p[0] - so.p[0],
          dz = l.p[2] - so.p[2],
          d = Math.hypot(dx, dz) || 1e-3,
          m = so.rad[0] * 0.92 + Math.max(l.rad[0], l.rad[2]) * 0.75;
        if (d < m) {
          const k = ((m - d) / d) * Math.min(1, dt * 5);
          l.p[0] += dx * k;
          l.p[2] += dz * k;
          l.etat === "sol" && (l.p[1] = solM(l.p) + l.rad[1] * 0.78);
        }
      }
    for (let i = 0; i < sl.length; i++)
      for (let j = i + 1; j < sl.length; j++) {
        const a = sl[i],
          b = sl[j],
          sep = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]) < 1e-3,
          dx = sep ? R.e[0] * 1e-3 : b.p[0] - a.p[0],
          dz = sep ? R.e[2] * 1e-3 : b.p[2] - a.p[2],
          d = Math.hypot(dx, dz),
          m = (a.rad[0] + b.rad[0]) * 0.85;
        if (d < m) {
          const k = ((m - d) / d) * 0.5 * Math.min(1, dt * 6);
          a.p[0] -= dx * k;
          a.p[2] -= dz * k;
          b.p[0] += dx * k;
          b.p[2] += dz * k;
          a.p[1] = solM(a.p) + a.rad[1] * 0.78;
          b.p[1] = solM(b.p) + b.rad[1] * 0.78;
        }
      }
    reserve();
  }
  // la pile a tenu : record ?
  function compter() {
    const n = EM.pile.length - 1,
      r = record();
    hud();
    if (n <= r) return;
    RICO.sauve.set("empilement", n);
    if (n < 3) return;
    let gain = 2 * (n - Math.max(r, 2)),
      b = gain;
    try {
      b = typeof dmR === "function" ? dmR("ricochets", gain) : gain;
      if (b) {
        fl += b;
        st.set("fl", fl);
        typeof styGain === "function" && styGain(gain);
      }
    } catch (e) {}
    RICO.toast(`Nouveau record : <b>${n}</b> pierres${b ? ` · +${b} 🫧` : ""}`);
    son("record", 1);
  }

  // ---------- données pour le rendu ----------
  function remplir() {
    const L = toutes().filter((s) => s.a > 0.004);
    if (PILE.e.length < L.length * 32) PILE.e = new Float32Array(Math.ceil(L.length * 1.5) * 32);
    const e = PILE.e,
      n = L.length;
    for (let i = 0; i < n; i++) {
      const s = L[i],
        o = i * 32,
        A = s.asp;
      e.set(s.p, o);
      e[o + 3] = s.graine;
      e.set(s.q, o + 4);
      e.set(s.rad, o + 8);
      e[o + 11] = s.a;
      e.set(A[0], o + 12);
      e.set(A[1], o + 16);
      e.set(A[2], o + 20);
      e.set(s.col, o + 24);
      e[o + 27] = s.mouil;
      e.set(A[3], o + 28);
      e[o + 31] = s.lueur * 0.35;
    }
    PILE.n = n;
  }

  // ---------- fil d'équilibre ----------
  function fil() {
    const f = $id("rcFil");
    if (!f) return;
    const s = EM.tenue,
      es = EM.essai;
    if (!s || !es || !es.c || RICO.etat.mode !== "empilement") return f.classList.remove("on");
    const b = EM.pile[EM.pile.length - 1],
      a = ecran(s.p),
      top = b.y + ep(b, s.x - b.x) + (s.x - b.x) * Math.tan(b.rho),
      c = ecran(monde(s.x, top, 0)),
      sp = appui(EM.pile.length, EM.pile.concat([Object.assign({}, s, { x: s.x, u: es.c.u })])),
      ty = (x) => b.y + ep(b, x - b.x) + (x - b.x) * Math.tan(b.rho),
      g = ecran(monde(es.c.u - sp, ty(es.c.u - sp), 0)),
      d = ecran(monde(es.c.u + sp, ty(es.c.u + sp), 0));
    if (!a || !c || !g || !d) return f.classList.remove("on");
    const k = es.r >= 1 ? "tombe" : es.r > 0.72 ? "vacille" : "tient";
    f.dataset.k = k;
    f.classList.add("on");
    const r = (v) => Math.round(v * 10) / 10;
    f.innerHTML = `<svg viewBox="0 0 ${RICO.taille()[0]} ${RICO.taille()[1]}" aria-hidden="true"><path class="rcFz" d="M${r(g[0])} ${r(g[1])}L${r(d[0])} ${r(d[1])}"/><path class="rcFl" d="M${r(a[0])} ${r(a[1])}L${r(c[0])} ${r(c[1])}"/><circle class="rcFp" cx="${r(c[0])}" cy="${r(c[1])}" r="4.5"/></svg>`;
  }

  // ---------- interface ----------
  function hud() {
    const h = $id("rcEmpH");
    if (!h) return;
    const n = Math.max(0, EM.pile.length - 1),
      r = record();
    h.innerHTML = `<div class="rcObj"><b>${n}</b> pierre${n > 1 ? "s" : ""}<small>record : ${r}</small></div>${n ? `<button class="rcEmpD" data-a="rcEmpDefaire" aria-label="Défaire la pile"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button>` : ""}`;
  }
  function dom() {
    const L = $id("rcL");
    if (!L || $id("rcEmpH")) return;
    L.insertAdjacentHTML(
      "beforeend",
      `<div class="rcNvH rcEmpH" id="rcEmpH" aria-live="polite"></div><div class="rcFil" id="rcFil"></div><div class="rcAide rcEmpA" id="rcEmpA">Prends une pierre sur la plage</div>`,
    );
  }
  function aide() {
    const a = $id("rcEmpA");
    a &&
      a.classList.toggle(
        "on",
        RICO.etat.mode === "empilement" &&
          EM.pile.length <= 1 &&
          !EM.tenue &&
          !(window.TU && TU.busy()) &&
          EM.t > 1.5,
      );
  }

  // ---------- entrée et sortie du mode ----------
  function nouvellePile() {
    const L = RICO.lieuActuel(),
      v = VUES[L.cle] || [PSI0, -1.05],
      x = v[1],
      z = RICO.rive(x) - (v[2] || 0.42);
    orienter(v[0]);
    R.S = [x, sol(x, z), z];
    EM.lieu = L.id;
    formeP = "";
    EM.pile = [];
    EM.libres = [];
    EM.tenue = null;
    EM.anim = null;
    const so = pierre("socle", 1);
    so.yaw = -PSI + 0.2;
    so.x = 0;
    so.y = R.S[1] + so.rad[1] * 0.35;
    so.rho = 0;
    so.etat = "pile";
    so.p = monde(0, so.y, 0);
    so.q = qPile(so);
    EM.pile.push(so);
    for (let i = 0; i < 3; i++) nouvelleLibre(1);
    EM.hs = 0;
    EM.vue = 0;
    EM.tPres = EM.tHaut = 0;
  }
  E.nom = "Empilement";
  E.pret = 1;
  E.lancer = 0;
  E.cam = { yaw: PSI, pitch: -0.2 };
  E.panneau = () => "";
  E.entrer = () => {
    RICO.pilePrete();
    if (EM.lieu !== RICO.lieuActuel().id || EM.pile.length < 1) nouvellePile();
    // une pierre restée en main retourne sur la plage
    EM.tenue && rendre(EM.tenue);
    EM.retour = 0;
    EM.cam0 = RICO.cam.pos.slice();
    EM.k = 0;
    EM.t = 0;
    EM.tPres = EM.tHaut = 0;
    EM.vue = 0;
    document.body.classList.add("rcEmp");
    dom();
    hud();
    brancher();
  };
  E.sortir = () => {
    debrancher();
    EM.tenue && rendre(EM.tenue);
    EM.anim && EM.anim.k === "descend" && ((EM.anim.t = 1), animer(0));
    document.body.classList.remove("rcEmp");
    const f = $id("rcFil");
    f && f.classList.remove("on");
    EM.retour = 1;
    EM.camP = RICO.cam.pos.slice();
  };
  const imageAvant = A.image;
  A.image = (dt) => {
    imageAvant(dt);
    const cam = RICO.cam;
    if (RICO.etat.mode !== "empilement") {
      // retour de la caméra à sa place (celle des autres modes) ; les pierres s'effacent pendant le retour
      if (EM.retour > 0) {
        EM.retour = Math.max(0, EM.retour - dt / 1.3);
        const e = EM.retour * EM.retour * (3 - 2 * EM.retour);
        for (let i = 0; i < 3; i++) cam.pos[i] = lerp([0, 1.6, 0][i], EM.camP[i], e);
        RICO.matCam();
        animer(dt);
        remplir();
        for (let i = 0; i < PILE.n; i++) PILE.e[i * 32 + 11] *= EM.retour;
      } else PILE.n = 0;
      return;
    }
    if (RICO.fondu()) return (PILE.n = 0);
    animer(dt);
    const c = camCible(dt);
    EM.k = Math.min(1, (EM.k || 0) + dt / 1.6);
    const k = EM.k < 1 ? lisse(0, 1, EM.k) : 1;
    if (EM.k < 1) for (let i = 0; i < 3; i++) cam.pos[i] = lerp(EM.cam0[i], c[i], k);
    else for (let i = 0; i < 3; i++) cam.pos[i] += (c[i] - cam.pos[i]) * (1 - Math.exp(-dt * (EM.hs > HPRES ? 3.6 : 2.2)));
    RICO.matCam();
    remplir();
    fil();
    aide();
  };
  const chModeAvant = A.changerMode;
  A.changerMode = (m, a) => {
    chModeAvant(m, a);
    if (m !== "empilement") document.body.classList.remove("rcEmp");
  };
  const ouvrirAvant = A.ouvrir;
  A.ouvrir = () => {
    ouvrirAvant();
    EM.lieu = 0;
    EM.retour = 0;
    PILE.n = 0;
    debrancher();
  };
  act.rcEmpDefaire = () => {
    if (EM.anim || RICO.etat.mode !== "empilement") return;
    const P = EM.pile.splice(1);
    const pas = Math.min(0.14, 2.6 / P.length);
    P.reverse().forEach((s, i) => rendre(s, i * pas));
    son("rendre", 0.5);
    hud();
  };

  // repères pour le tutoriel
  window.RCEMP = {
    n: () => Math.max(0, EM.pile.length - 1),
    tient: () => !!EM.tenue,
    anim: () => (EM.anim ? EM.anim.k : null),
    tombees: () => EM.tombees,
    // caméra arrivée (les repères à l'écran sont justes) et pierres dessinées
    pret: () =>
      RICO.etat.mode === "empilement" &&
      EM.k >= 1 &&
      Math.abs(RICO.cam.yaw - E.cam.yaw) < 0.03 &&
      Math.abs(RICO.cam.pitch - E.cam.pitch) < 0.03 &&
      !RICO.fondu() &&
      RICO.pilePrete(),
    // position à l'écran de la k-ième pierre libre posée sur la plage
    libre: (k) => {
      const l = EM.libres.filter((s) => s.etat === "sol" && s.a > 0.9 && s.va >= 0);
      const s = l.sort((a, b) => (ecran(b.p) || [0, 0])[1] - (ecran(a.p) || [0, 0])[1])[k || 0];
      return s ? ecran(s.p) : null;
    },
    // au-dessus du centre de la pile (là où poser)
    dessus: (dx) => ecran(monde(dx || 0, sommet() + 0.09, 0)),
    sommet: () => (EM.pile.length > 1 ? ecran(EM.pile[EM.pile.length - 1].p) : null),
    // une pierre tombée, couchée sur la plage (sinon une pierre libre)
    tombee: () => {
      const s = EM.libres.find((l) => l.tombee && l.etat === "sol" && l.a > 0.9 && l.va >= 0 && ecran(l.p));
      return s ? ecran(s.p) : window.RCEMP.libre(0);
    },
    socle: () => ecran(EM.pile[0] ? EM.pile[0].p : R.S),
    fil: () => (EM.essai ? (EM.essai.r >= 1 ? "tombe" : EM.essai.r > 0.72 ? "vacille" : "tient") : null),
    // tests : pose la pierre tenue (ou une pierre libre) au décalage x (m)
    poser: (x) => {
      if (EM.anim) return !1;
      if (!EM.tenue) {
        const l = prenables().filter((s) => s.etat === "sol");
        if (!l.length || !prendre(l[0])) return !1;
      }
      EM.tenue.x = x || 0;
      poser(EM.tenue, EM.tenue.x);
      return !0;
    },
    etat: () => EM,
    essai: (x) => (EM.tenue ? essai(EM.tenue, x).r : null),
    vues: VUES,
    places: () => places(),
    refaire: () => {
      nouvellePile();
      EM.k = 0;
      EM.cam0 = RICO.cam.pos.slice();
    },
  };
})();
