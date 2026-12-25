/* Décors du Pack Pouponnière (déc. 2026, maquette validée : canevas « Calmos – Pack Pouponnière ») :
   quatre décors peints avec les outils AQPEINT.O, chacun utilisé par les QUATRE bébés (16 réactions, côté 3D
   dans especes-3d.js : decoBebe / f.deco(k, dur, PS)).
   berceau  = Berceau-coquillage : repos = la valve respire ; toucher = elle s'ouvre, bulles ; visite = sieste (« z »).
   mobile   = Mobile de bulles   : repos = il se balance ; toucher = il tinte ; visite = les bulles carillonnent.
   biberon  = Biberon de plancton : repos = le plancton flotte ; toucher = bulles à la tétine ; visite = le niveau baisse.
   toboggan = Toboggan de corail : repos = reflet qui glisse ; toucher = une perle dévale ; visite = éclaboussure en bas.
   Visites : toutes les 8–15 s (v1770, avant 22–40 s), un bébé libre (même en balade) va à un décor posé et y fait SA réaction (classe dvp sur le décor) ;
   une fois sur trois, si les 4 bébés sont là et libres, ils y vont ENSEMBLE (classe dvgrp : cœurs et étincelles).
   Pack (v1740, demandé) : 2,99 $ + 150 bulles, en vente le 19 déc. 2026 (PKS.pouponniere, play pack_pouponniere) ;
   bébés et décors portent pk « pouponniere » (bébés ajoutés à FISH si le pack est possédé ou en mode illimité).
   Cadeau : offert aux joueurs ACTUELS (cad:pou = 1, décidé par shared/core/cadeaux-anciens.js) dans une carte à
   l'ouverture de l'appli, à partir du 19 déc. ; cad:pou = 2 une fois offert.
   window.AQPOU = {visite(id, bebe), groupe(id), cadeau()} pour les tests.
   Classes : dpr-* repos, dpt-* toucher (.dtap), dpv-* visite (.dvp), dpg-* visite de groupe (.dvgrp). */
(() => {
  if (typeof DECO === "undefined" || !window.AQPEINT || !AQPEINT.O) return;
  const { ton, blob, ombre } = AQPEINT,
    { TAU, f1, path, ell, grain, sol, bulles, poussiere, G, rrect } = AQPEINT.O;
  const ln = (x1, y1, x2, y2, c, w, o = 1) =>
    `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}" fill="none"/>`;
  const crv = (d, c, w, o = 1, plus = "") =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${o}"${plus}/>`;
  const rep = (cls, x, y) => `<circle class="${cls}" cx="${x}" cy="${y}" r=".2" fill="none"/>`;
  const butte = (cx, y, rx, ry, k = 1) => {
    const P = blob(cx, y, rx, ry, k, 0);
    return path(P, "#d4c59a", 0.95) + path(blob(cx - rx * 0.15, y - ry * 0.35, rx * 0.6, ry * 0.4, k + 1, 0.5), "#e6d9b4", 0.8) + grain(P, { h: "#efe4c4", d: "#b9a97e" }, 12, 3 + k, 0.7);
  };
  const coeur = (x, y, s, c = "#ff8fb0") =>
    `<path d="M${f1(x)} ${f1(y + s * 0.9)}C${f1(x - s * 1.4)} ${f1(y)} ${f1(x - s * 0.7)} ${f1(y - s * 0.9)} ${f1(x)} ${f1(y - s * 0.25)}C${f1(x + s * 0.7)} ${f1(y - s * 0.9)} ${f1(x + s * 1.4)} ${f1(y)} ${f1(x)} ${f1(y + s * 0.9)}Z" fill="${c}"/>`;
  /* cœurs et étincelles de la visite de groupe (cachés sinon) */
  const fete = (L) =>
    `<g class="dpg">${L.map(([x, y, s, dl], i) => `<g style="animation-delay:${dl}s;transform-origin:${x}px ${y}px">${i % 2 ? coeur(x, y, s) : coeur(x, y, s, "#ffd36a")}</g>`).join("")}</g>`;
  const zzz = (x, y) =>
    `<g class="dpv-z" fill="#e8f6ff" font-family="Fredoka, Nunito, sans-serif" font-weight="700">${[0, 1, 2].map((i) => `<text x="${x + i * 4}" y="${y - i * 4}" font-size="${6 + i * 1.6}" style="animation-delay:${(i * 0.7).toFixed(1)}s">z</text>`).join("")}</g>`;

  /* ---------- Berceau-coquillage : grande valve dressée (éventail festonné), valve du bas en coupe,
     oreiller crème, petite perle ---------- */
  const berceau = () => {
    const C = ton("#ffb4cc", -0.12),
      Cd = ton("#ff98b8", -0.12),
      cx = 55,
      hy = 62,
      R = 34;
    let o = sol(cx, 44, 74);
    /* valve dressée : éventail de 200° à 340°, bord festonné */
    const V = [[cx, hy]];
    for (let i = 0; i <= 60; i++) {
      const a = Math.PI * (1.06 + 0.88 * (i / 60)),
        r = R * (1 + 0.035 * Math.cos(i * 1.3));
      V.push([cx + Math.cos(a) * r * 1.12, hy + Math.sin(a) * r]);
    }
    let v = ombre(V, C, { ho: 0.45 });
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (1.1 + 0.8 * (i / 8));
      v += ln(cx, hy - 2, cx + Math.cos(a) * R * 1.05, hy + Math.sin(a) * R * 0.95, Cd.m, 1.4, 0.55);
      v += ln(cx - 0.6, hy - 2.6, cx + Math.cos(a) * R * 1.02 - 0.6, hy + Math.sin(a) * R * 0.92 - 0.6, C.h, 0.5, 0.5);
    }
    o += G("dpr-xber", cx, hy, G("dpt-xber", cx, hy, G("dpv-xber", cx, hy, v)));
    /* oreiller et couverture */
    const Or = blob(cx - 4, hy - 4, 15, 5.4, 2, 0.9);
    o += ombre(Or, ton("#fbf4e8"), { ho: 0.6 });
    o += crv(`M${cx - 14} ${hy - 2}q6 -2.4 12 0`, "#e8dccb", 0.8, 0.8);
    /* valve du bas (coupe) */
    const B = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40,
        x = cx - 40 + 80 * t;
      B.push([x, hy - 2 + 2.4 * Math.sin(t * Math.PI * 9) * 0.25]);
    }
    for (let i = 40; i >= 0; i--) {
      const t = i / 40;
      B.push([cx - 38 + 76 * t, hy + 9 - 2 * Math.sin(t * Math.PI)]);
    }
    o += ombre(B, Cd, { ho: 0.5 });
    for (let i = 1; i < 9; i++) o += ln(cx - 36 + i * 8.6, hy, cx - 34 + i * 8.2, hy + 7.4, Cd.d, 0.9, 0.45);
    o += path(ell(cx + 26, hy - 4.6, 3, 3), ton("#f2eef6").h) + path(ell(cx + 25, hy - 5.6, 1, 0.8), "#fff", 0.9);
    o += zzz(cx + 8, hy - 30);
    o += bulles("dpt-b", [
      [cx - 6, hy - 14, 1.8, -2, -30, 0.1],
      [cx + 4, hy - 18, 1.4, 2, -34, 0.3],
      [cx - 1, hy - 20, 1.1, 0, -40, 0.5],
    ]);
    o += fete([
      [cx - 24, hy - 30, 2.6, 0],
      [cx + 20, hy - 34, 2.2, 0.4],
      [cx - 6, hy - 40, 2, 0.8],
      [cx + 30, hy - 20, 1.8, 1.2],
    ]);
    o += rep("pou", cx - 4, hy - 9);
    return o;
  };

  /* ---------- Mobile de bulles : branche de corail en potence, quatre bulles nacrées et une étoile
     suspendues à une barrette ---------- */
  const mobile = () => {
    const K = ton("#ff7f96", -0.12),
      cx = 50,
      ay = 16;
    let o = sol(22, 12, 96);
    /* potence de corail */
    o +=
      crv(`M20 96C18 70 24 44 18 26C16 18 22 10 32 10L50 10`, K.m, 5.2) +
      crv(`M20 96C18 70 24 44 18 26C16 18 22 10 32 10L50 10`, K.b, 3.6) +
      crv(`M19 90C17 66 22 44 16.6 27`, K.h, 1, 0.6) +
      crv(`M21 60q-7 -3 -8 -10`, K.b, 2.4) +
      crv(`M20 44q6 -2 8 -9`, K.b, 2);
    o += path(ell(18, 95, 9, 3), "#d4c59a");
    /* partie suspendue (se balance autour du crochet) */
    const fil = (x, y) => ln(x, ay, x, y, "#e8f2f6", 0.5, 0.8);
    const B = [
      [30, 46, 6.4],
      [44, 60, 8.2],
      [58, 50, 6],
      [70, 40, 5],
    ];
    let h = ln(50, 10, 50, ay, "#e8f2f6", 0.6) + ln(26, ay, 74, ay, ton("#cfb27a").b, 1.8) + ln(26, ay - 0.5, 74, ay - 0.5, ton("#cfb27a").h, 0.5, 0.7);
    B.forEach(([x, y, r], i) => {
      h += fil(x, y - r);
      h += G(
        "dpv-xmb",
        x,
        y - r,
        `<g style="animation-delay:${(i * 0.18).toFixed(2)}s;transform-origin:${x}px ${y - r}px" class="dpt-xmb">` +
          path(ell(x, y, r, r), "#cfeefa", 0.35) +
          `<circle cx="${x}" cy="${y}" r="${f1(r * 0.92)}" fill="none" stroke="#f2fbff" stroke-width="${f1(r * 0.14)}" stroke-opacity=".75"/>` +
          path(ell(x + r * 0.2, y + r * 0.25, r * 0.55, r * 0.4), ["#ffc8de", "#c8f0d8", "#fff0b8", "#d8d0ff"][i], 0.35) +
          path(ell(x - r * 0.38, y - r * 0.4, r * 0.28, r * 0.2, -0.5), "#fff", 0.85) +
          "</g>",
      );
    });
    /* étoile au bout */
    const S = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 2 : 4.4;
      S.push([36 + Math.cos(a) * r, 34 + Math.sin(a) * r]);
    }
    h += fil(36, 30) + ombre(S, ton("#ffd23a", -0.14), { ho: 0.6 });
    o += G("dpr-xmob", 50, 10, G("dpt-xmob", 50, 10, G("dpv-xmob", 50, 10, h)));
    o += fete([
      [34, 74, 2.4, 0],
      [62, 72, 2, 0.5],
      [48, 80, 2.2, 1],
    ]);
    o += rep("pou", 46, 76);
    return o;
  };

  /* ---------- Biberon de plancton : biberon debout dans le sable, eau verte pleine de plancton,
     bague corail, tétine pêche ---------- */
  const biberon = () => {
    const cx = 35,
      top = 28,
      bot = 92;
    let o = sol(cx, 22, 95);
    const Bt = rrect(cx - 15, top, 30, bot - top, 7);
    o += path(Bt, "#e8f6f2", 0.55);
    /* liquide (le niveau baisse pendant une visite) */
    let liq = path(rrect(cx - 13, top + 14, 26, bot - top - 16, 5.4), ton("#6ee08e", -0.12).b, 0.95) + path(rrect(cx - 13, top + 14, 26, 3, 1.4), ton("#6ee08e", -0.12).h, 0.8);
    o += G("dpv-xliq", cx, bot - 2, liq);
    /* plancton qui flotte */
    o += `<g class="dpr-xpla">${[
      [cx - 7, 56, 1.4],
      [cx + 5, 64, 1.1],
      [cx - 2, 74, 1.5],
      [cx + 8, 80, 1],
      [cx - 9, 84, 1.2],
      [cx + 2, 50, 0.9],
    ]
      .map(([x, y, r], i) => `<g style="animation-delay:${(i * 0.5).toFixed(1)}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? "#3e9e63" : "#f6e27a"}" fill-opacity=".85"/></g>`)
      .join("")}</g>`;
    o += path(Bt, "#ffffff", 0.12);
    o += crv(`M${cx - 11} ${top + 8}L${cx - 11} ${bot - 8}`, "#fff", 1.6, 0.5);
    for (let i = 0; i < 4; i++) o += ln(cx + 8, top + 22 + i * 12, cx + 12, top + 22 + i * 12, "#9cc7bc", 0.8, 0.8);
    /* bague et tétine */
    o += ombre(rrect(cx - 17, top - 8, 34, 10, 3), ton("#ff8a6a", -0.12), { ho: 0.5 });
    /* tétine : base pêche, côté droit plus sombre, reflet */
    const Tt = [
      [cx - 9, top - 8],
      [cx - 7, top - 15],
      [cx - 4, top - 17.6],
      [cx - 3.4, top - 23.6],
      [cx - 1.6, top - 27],
      [cx + 1.6, top - 27],
      [cx + 3.4, top - 23.6],
      [cx + 4, top - 17.6],
      [cx + 7, top - 15],
      [cx + 9, top - 8],
    ];
    const Tn = ton("#ffc8a8", -0.12);
    o += path(Tt, Tn.b) + path([[cx + 2, top - 26], [cx + 3.4, top - 23.6], [cx + 4, top - 17.6], [cx + 7, top - 15], [cx + 9, top - 8], [cx + 3, top - 8]], Tn.m, 0.7);
    o += path(ell(cx - 1.6, top - 22, 0.9, 2.6, 0.2), "#fff", 0.55) + path(ell(cx - 4.6, top - 12, 2.2, 1, -0.3), "#fff", 0.4);
    o += butte(cx, 94, 26, 4, 2);
    o += bulles("dpt-b", [
      [cx, top - 28, 1.6, -2, -24, 0.1],
      [cx + 2, top - 30, 1.2, 2, -30, 0.3],
      [cx - 1, top - 30, 0.9, 0, -34, 0.5],
    ]);
    o += bulles("dpv-b", [
      [cx + 3, top - 28, 1.3, 2, -22, 0.2],
      [cx - 2, top - 29, 1, -1, -28, 0.9],
    ]);
    o += fete([
      [cx - 18, top - 14, 2.2, 0],
      [cx + 19, top - 18, 2, 0.5],
      [cx, top - 38, 2.4, 1],
    ]);
    o += rep("pou", cx + 7, top - 24);
    return o;
  };

  /* ---------- Toboggan de corail : échelle de corail, plateforme, glissière rose qui finit sur le sable ---------- */
  const toboggan = () => {
    const P = ton("#ff6f8a", -0.14),
      L = ton("#ffc0a8", -0.1),
      d = "M32 22C58 22 66 30 74 46C82 62 90 74 108 78";
    let o = sol(64, 52, 86);
    /* échelle */
    o += ln(18, 22, 16, 86, L.m, 2.6) + ln(30, 22, 30, 86, L.m, 2.6) + ln(17.6, 22, 15.6, 86, L.h, 0.6, 0.6);
    for (let y = 32; y < 86; y += 10) o += ln(16.6, y, 30, y, L.b, 1.8);
    o += ombre(rrect(14, 18, 22, 6, 2), ton("#ff9e7a"), { ho: 0.5 });
    /* glissière : bord sombre, piste, reflet */
    o += crv(d, P.d, 13) + crv(d, P.b, 10) + crv(d, P.h, 3.2, 0.6, ` transform="translate(-.8 -2.2)"`);
    /* reflet qui glisse (repos) et perle qui dévale (toucher) : tirets animés le long de la piste */
    o += `<path class="dpr-xgl" d="${d}" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" stroke-opacity=".55" pathLength="100" stroke-dasharray="6 194"/>`;
    o += `<path class="dpt-xperle" d="${d}" stroke="#f4f0ff" stroke-width="4.6" stroke-linecap="round" fill="none" pathLength="100" stroke-dasharray=".01 200" stroke-dashoffset="2"/>`;
    /* pieds de corail */
    o += crv("M58 30L58 86", P.m, 2.4) + crv("M82 62L82 86", P.m, 2.4) + crv("M58 60q-6 -4 -7 -10M82 74q6 -3 7 -9", P.b, 1.8);
    o += butte(104, 86, 18, 4, 3) + butte(30, 87, 24, 3.4, 1);
    /* éclaboussure de sable en bas (visite) */
    o += `<g class="dpv-spl" fill="#e6d9b4">${[-5, -2, 2, 5].map((k, i) => `<g style="--dx:${k * 1.6}px;animation-delay:${(i * 0.06).toFixed(2)}s"><circle cx="${108 + k}" cy="80" r="${f1(1.2 - Math.abs(k) * 0.08)}"/></g>`).join("")}</g>`;
    o += poussiere(104, 84, 18);
    o += fete([
      [24, 10, 2.2, 0],
      [70, 26, 2, 0.4],
      [100, 62, 2.4, 0.8],
      [46, 14, 1.8, 1.2],
    ]);
    o += rep("pt1", 26, 14) + rep("pt2", 68, 34) + rep("pt3", 104, 72) + rep("pou", 26, 14);
    return o;
  };

  /* ---------- entrées DECO du pack ---------- */
  const L = [
    ["berceau", "Berceau-coquillage", berceau, { x: 20, w: 28, ar: 1.375, vb: "0 0 110 80" }],
    ["mobile", "Mobile de bulles", mobile, { x: 46, w: 21, ar: 0.9, vb: "0 0 90 100" }],
    ["biberon", "Biberon de plancton", biberon, { x: 66, w: 13, ar: 0.7, vb: "0 0 70 100" }],
    ["toboggan", "Toboggan de corail", toboggan, { x: 70, w: 31, ar: 1.333, vb: "0 0 120 90" }],
  ];
  typeof DECO_G !== "undefined" && !DECO_G.some((g) => g[0] === "pou") && DECO_G.push(["pou", "Pack Pouponnière"]);
  L.forEach(([id, n, fn, F]) => {
    if (DECO.some((d) => d.id === id)) return;
    try {
      DECO.push(Object.assign({ id, g: "pou", pk: "pouponniere", n, p: 0, pb: 120, svg: fn(), peint: 1 }, F));
      AQPEINT.fait && (AQPEINT.fait[id] = 1);
    } catch (x) {
      console.warn("décor pouponnière", id, x);
    }
  });

  /* ---------- le pack : bébés (catalogue NV de especes-3d.js), PKS, achat ---------- */
  const BEB = typeof AQ3 !== "undefined" && AQ3.bebes ? AQ3.bebes() : [];
  window.PKFISH = BEB;
  const injPou = () =>
    BEB.forEach((c) => {
      c.pk = c.pack = "pouponniere";
      const f = FISH.find((x) => x.id === c.id);
      f ? Object.assign(f, { pk: c.pk, pack: c.pack }) : (window.aqPkHas && aqPkHas("pouponniere")) || UNL() ? FISH.push(c) : 0;
    });
  try {
    injPou();
  } catch (x) {}
  if (window.PKS && !PKS.pouponniere)
    PKS.pouponniere = { n: "Pack Pouponnière", px: "2,99 $", fl: 300, f: BEB.map((c) => c.id), d: L.map((e) => e[0]), w: null, dt: new Date(2026, 11, 19, 10).getTime() }; /* en vente le 19 déc. 2026 (demandé) */
  if (window.aqPkGrant) {
    const _g = aqPkGrant;
    window.aqPkGrant = function (k) {
      "pouponniere" === k && (st.set("pk:pouponniere", 1), injPou(), st.set("pk:pouponniere", 0));
      return _g.apply(this, arguments);
    };
  }

  /* ---------- prix en bulles des objets de packs (v1741, demandé) : rachat des décors à l'infini une fois le
     pack possédé (aqDup), et valeur du pack affichée sur sa carte (somme des prix) ---------- */
  const PXB = {
    phoque: 610, bebeping: 520, beluga: 750, narval: 1100, pglace: 260, psapin: 220, pgrotte: 380,
    crabe: 280, crevette: 230, bernard: 310, homard: 430, casier: 320, coqvide: 240, merou: 300, seau: 200,
    bclown: 300, bglobe: 300, bhippo: 340, braie: 360, berceau: 280, mobile: 240, biberon: 200, toboggan: 320,
  };
  /* en plus dans la valeur affichée d'un pack (pas un objet) : l'aquarium Polaire */
  const PXP = { polaire: 1200 };
  window.AQPXP = PXP;
  const prix = (L) => L.forEach((x) => x && x.pk && PXB[x.id] && (x.p = PXB[x.id]));
  const prixTout = () => (prix(FISH), prix(DECO), prix(BEB));
  prixTout();
  window.AQPXB = PXB;
  if (window.aqPkGrant) {
    const _g2 = aqPkGrant;
    window.aqPkGrant = function () {
      const r = _g2.apply(this, arguments);
      prixTout();
      return r;
    };
  }

  /* ---------- cadeau aux joueurs actuels, à l'ouverture de l'appli (à partir du 19 déc.) ---------- */
  const cadeau = (force) => {
    if (document.querySelector(".pou-cad")) return;
    if (!force && 1 !== st.get("cad:pou", 0)) return;
    /* cad:pour = 1 : cadeau redonné par le compte (gifts.json, liste packs) : carte montrée même si le pack est déjà là */
    if (window.aqPkHas && aqPkHas("pouponniere") && !st.get("cad:pour", 0)) return void st.set("cad:pou", 2);
    /* pas par-dessus l'accueil, la fenêtre d'âge, un tutoriel ou une autre carte : on réessaie un peu plus tard */
    const gene = [...document.querySelectorAll("#famlock,.sfr,#apm,#apsc,#db,#gd.on,.aqnv,.clz-nv,.clz-vo,.clz")].some((e) => e.getClientRects().length) || (window.DEBUT && DEBUT.actif());
    if (!force && (gene || !surAccueil())) return void setTimeout(cadeau, gene ? 4000 : 1500); // jamais par-dessus une partie (v2086)
    const fs = (id) => {
      const f = BEB.find((x) => x.id === id);
      return f ? fishSVG(f) : "";
    };
    const d = DECO.find((x) => x.id === "berceau");
    const el = document.createElement("div");
    el.className = "pou-cad";
    el.innerHTML = `<div class="pou-cc" role="dialog" aria-label="Cadeau"><div class="pou-sc"><div class="pou-d">${d ? `<svg viewBox="${d.vb}" aria-hidden="true">${d.svg}</svg>` : ""}</div>${["bclown", "bglobe", "bhippo", "braie"].map((id, i) => `<div class="pou-f f${i}">${fs(id)}</div>`).join("")}</div><p class="pou-t">Un cadeau pour toi</p><h2>Pack Pouponnière</h2><p class="pou-m">Merci à tous pour votre soutien, l’application est désormais sur le Play Store !! 🤗 Le Pack Pouponnière est désormais dans votre inventaire.</p><p class="pou-inv">Trouvez-les dans l’inventaire</p><button class="pou-ok" data-a="pouCad" data-v="aq">Voir dans l’inventaire</button><button class="pou-plt" data-a="pouCad">Merci !</button></div>`;
    document.body.appendChild(el);
  };
  act.pouCad = (v) => {
    const el = document.querySelector(".pou-cad");
    try {
      window.aqPkGrant && aqPkGrant("pouponniere", 1);
    } catch (x) {}
    st.set("cad:pou", 2);
    st.set("cad:pour", 0);
    el && el.remove();
    try {
      "function" == typeof gToast && gToast("Pack Pouponnière ajouté à ton inventaire !");
    } catch (x) {}
    /* « Voir dans l'inventaire » : ouvre l'aquarium sur son inventaire (comme act.pkinv) */
    if ("aq" === v)
      try {
        $("#tank") ? aqTabTo("inv") : (aquaScreen(), setTimeout(() => aqTabTo("inv"), 60));
      } catch (x) {}
  };
  setTimeout(cadeau, 3500);

  /* ---------- visites : un bébé (ou les quatre ensemble) vient au décor et fait sa réaction ---------- */
  const BB = ["bclown", "bglobe", "bhippo", "braie"];
  const K = { berceau: "dodo", mobile: "mobile", biberon: "biberon", toboggan: "toboggan" };
  const DUR = { dodo: 8, mobile: 6, biberon: 6, toboggan: 5.5 };
  const libre = (f) => f && f.g && f.g.parent && !f.vis && !f.mange && !(f.mode && !["sig", "go", "hold"].includes(f.mode)) && !(f.mode && f.rest && Math.random() < 0.5) && !(f.decoOn && f.decoOn()) && !(f.pause > 0) && !(f.busy > 0);
  const occupe = () => {
    const t = document.querySelector("#tank");
    return !t || t.classList.contains("ed") || document.hidden || document.body.classList.contains("calm") || !!document.querySelector("#aqsh.open");
  };
  const decos = (id) => [...document.querySelectorAll(`#tank .dc[data-id="${id}"]`)].filter((e) => e.getBoundingClientRect().width > 30);
  const pt = (r, q) => {
    const e = r.querySelector(q),
      g = e && e.getBoundingClientRect();
    return g && AQ3.monde(g.left + g.width / 2, g.top + g.height / 2, -1.4);
  };
  let enCours = 0;
  /* envoie les bébés L au décor id ; dx = écart entre eux (groupe) */
  const aller = (id, L, grp) => {
    if (enCours || typeof AQ3 === "undefined" || !AQ3.monde || !AQ3.anim) return 0;
    const D = decos(id);
    if (!D.length || !L.length) return 0;
    const r = D[Math.floor(Math.random() * D.length)],
      k = K[id],
      P0 = pt(r, ".pou");
    if (!P0) return 0;
    const PS = "toboggan" === k ? [".pt1", ".pt2", ".pt3"].map((q) => pt(r, q)) : [];
    const B = AQ3.bornes();
    enCours = 1;
    const cls = grp ? ["dvp", "dvgrp"] : ["dvp"],
      arrives = new Set(),
      t0 = Date.now();
    L.forEach((f, i) => {
      const sc = f.sc || 1,
        c = P0.clone().add({ x: (i - (L.length - 1) / 2) * (grp && "toboggan" !== k ? 0.42 : 0) * sc * 2, y: 0.12 * sc, z: 0.25 });
      c.y = Math.max(c.y, B.y0 - 0.15);
      c.x = Math.max(-B.x, Math.min(B.x, c.x));
      f.mode = "sig";
      f.rest = !1;
      f.tgt.copy(c);
      f.boost = "bhippo" === f.id || f.spd < 0.2 ? 2.4 : 1.2;
      f._pou = c;
    });
    const go = (f, dl) =>
      setTimeout(() => {
        if (!f.g || !f.g.parent) return;
        f.mode = null;
        f.vel.set(0, 0, 0);
        f.deco(k, DUR[k], PS);
      }, dl);
    const fin = (d) =>
      setTimeout(() => {
        cls.forEach((c) => r.classList.remove(c));
        enCours = 0;
      }, d);
    const h = setInterval(() => {
      const tard = Date.now() - t0 > (grp ? 20000 : 30000);
      if (occupe() && !grp) return clearInterval(h), L.forEach((f) => "sig" === f.mode && (f.mode = null)), (enCours = 0);
      L.forEach((f) => {
        if (arrives.has(f)) return;
        if (f.pos.distanceTo(f._pou) < 0.22) arrives.add(f), (f.mode = null), f.vel.set(0, 0, 0), (f.pause = 30);
        else (f.mode !== "sig" && ((f.mode = "sig"), f.tgt.copy(f._pou))), (f.boost = Math.max(f.boost || 0, f.spd < 0.2 ? 2 : 0.6));
      });
      if (arrives.size < L.length && !tard) return;
      clearInterval(h);
      if (!arrives.size) return L.forEach((f) => (f.pause = 0)), (enCours = 0);
      const A = L.filter((f) => arrives.has(f));
      L.forEach((f) => arrives.has(f) || ((f.mode = null), (f.pause = 0)));
      cls.forEach((c) => r.classList.add(c));
      const pas = "toboggan" === k ? 1100 : 0;
      A.forEach((f, i) => ((f.pause = 0), go(f, i * pas)));
      grp && A.forEach((f, i) => setTimeout(() => AQ3.K && f.g && f.g.parent && AQ3.K.emote && AQ3.K.emote(f, i % 2 ? "heart" : "star"), 600 + i * 250));
      fin(DUR[k] * 1000 + (A.length - 1) * pas + 400);
    }, 100);
    return 1;
  };
  const presents = () => BB.map((b) => AQ3.anim[b]).filter(Boolean);
  const visite = (id, b, force) => {
    if ((!force && occupe()) || typeof AQ3 === "undefined" || !AQ3.anim) return 0;
    const ids = id ? [id] : Object.keys(K).filter((i) => decos(i).length);
    if (!ids.length) return 0;
    const d = ids[Math.floor(Math.random() * ids.length)],
      Lb = presents().filter((f) => (b ? f === AQ3.anim[b] : 1) && (force || libre(f)));
    if (!Lb.length) return 0;
    return aller(d, [Lb[Math.floor(Math.random() * Lb.length)]]);
  };
  const groupe = (id, force) => {
    if ((!force && occupe()) || typeof AQ3 === "undefined" || !AQ3.anim) return 0;
    const L = presents();
    if (L.length < 4 || (!force && !L.every(libre))) return 0;
    const ids = id ? [id] : Object.keys(K).filter((i) => decos(i).length);
    return ids.length ? aller(ids[Math.floor(Math.random() * ids.length)], L, 1) : 0;
  };
  const boucle = () => {
    setTimeout(boucle, 8000 + Math.random() * 7000);
    try {
      (Math.random() < 0.33 && groupe()) || visite();
    } catch (x) {}
  };
  setTimeout(boucle, 5000 + Math.random() * 4000);
  window.AQPOU = { visite: (id, b) => ((enCours = 0), visite(id, b, 1)), groupe: (id) => ((enCours = 0), groupe(id, 1)), cadeau: () => cadeau(1), redonner: () => (st.set("cad:pou", 1), st.set("cad:pour", 1), cadeau()) };
})();
