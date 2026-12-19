/* Déco de la semaine (Social, refonte « Le port des amis », étape 9) : décors communs à tous les joueurs, gagnés
   ensemble (shared/en-ligne/deco-semaine.js). Chaque décor est un vrai décor peint (outils AQPEINT.O), rangé dans
   « Spécial » (boutique et inventaire, catégorie « Déco de la semaine ») grâce au champ sem = semaine (samedi 10 h,
   heure de l'Est). Gagné si l'objectif (obj niveaux au total) est atteint et qu'on a fini au moins 1 niveau ; seuls
   ces joueurs peuvent en racheter (300 bulles, copies aqDup).
   corailae = Corail arc-en-ciel : coraux branchus aux bandes de l'arc-en-ciel sur un galet ;
              repos = il se balance et une lumière douce remonte ses couleurs, de la base aux pointes ;
              toucher = une vague de lumière monte vite, les pointes s'arrondissent, étincelles et bulles.
   Classes : dpr-* repos (bassin seulement, coupé en mode calme), dpt-* toucher (.dtap). */
(() => {
  if (typeof DECO === "undefined" || !window.AQPEINT || !AQPEINT.O) return;
  const { ton, ombre, blob } = AQPEINT,
    { f1, rng, path, ell, grain, sol, bulles, etinc, G, branche, boule } = AQPEINT.O;

  /* ---------- Corail arc-en-ciel ---------- */
  const corailae = () => {
    const R = rng(4127);
    /* une couleur par génération de branches : rose, orange, jaune, vert, bleu, violet */
    const T = ["#f0708e", "#f59a4c", "#f2cf52", "#6fcf8c", "#5aaee8", "#a17ae6"].map((c) => ton(c, -0.2)),
      segs = [[], [], [], [], [], []],
      bouts = [];
    let br = "";
    /* bandes de l'arc-en-ciel le long de chaque bras : la couleur suit la distance depuis la base (BANDE unités) */
    const BANDE = 8.5,
      coul = (dist) => Math.min(5, Math.floor(dist / BANDE));
    const trait = (x1, y1, x2, y2, w1, w2, d0) => {
      const l = Math.hypot(x2 - x1, y2 - y1) || 1,
        cuts = [0];
      /* un morceau par bande de couleur (coupé seulement aux changements de couleur : pas de bourrelets) */
      for (let k = Math.floor(d0 / BANDE) + 1; k * BANDE < d0 + l; k++) cuts.push((k * BANDE - d0) / l);
      cuts.push(1);
      for (let i = 0; i < cuts.length - 1; i++) {
        const u0 = cuts[i],
          u1 = cuts[i + 1],
          k = coul(d0 + l * (u0 + u1) * 0.5),
          w = w1 + (w2 - w1) * (u0 + u1) * 0.5,
          P = [x1 + (x2 - x1) * u0, y1 + (y2 - y1) * u0, x1 + (x2 - x1) * u1, y1 + (y2 - y1) * u1];
        br += branche(...P, w, T[k]).join("");
        segs[k].push([...P, w]);
      }
      return l;
    };
    const pousse = (x, y, a, l, w, d, d0) => {
      const c = Math.sin(a + Math.PI / 2) * l * 0.18,
        xm = x + Math.cos(a) * l * 0.5 + Math.cos(a + Math.PI / 2) * c * 0.3,
        ym = y + Math.sin(a) * l * 0.5,
        x2 = x + Math.cos(a) * l,
        y2 = y + Math.sin(a) * l;
      const l1 = trait(x, y, xm, ym, w, w * 0.92, d0),
        l2 = trait(xm, ym, x2, y2, w * 0.92, w * 0.84, d0 + l1);
      const dd = d0 + l1 + l2;
      if (d >= 3 || (d >= 2 && R() < 0.35)) return bouts.push([x2, y2, w * 0.84, coul(dd)]);
      const sp = 0.36 + R() * 0.1,
        b = a + (-Math.PI / 2 - a) * 0.35;
      pousse(x2, y2, b - sp, l * (0.74 + R() * 0.08), w * 0.78, d + 1, dd);
      pousse(x2, y2, b + sp, l * (0.74 + R() * 0.08), w * 0.78, d + 1, dd);
    };
    /* pied court qui sort du galet, puis trois bras (comme sur la maquette : un Y avec un bras au milieu) */
    const d0 = trait(55, 87, 55, 76, 8, 7.4, 0);
    pousse(55, 76, -Math.PI / 2 - 0.6, 17, 6.4, 1, d0);
    pousse(55, 76, -Math.PI / 2 + 0.04, 19, 6.2, 1, d0);
    pousse(55, 76, -Math.PI / 2 + 0.62, 17, 6.4, 1, d0);
    /* pointes arrondies (polypes) : petite boule claire de la couleur de la branche */
    const pointe = ([x, y, w, d], k = 1) => {
      const t = T[d],
        r = Math.max(1.5, w * 0.62) * k;
      return ombre(ell(x, y, r, r, 0, 16), t, { ho: 0.7 }) + `<circle cx="${f1(x - r * 0.35)}" cy="${f1(y - r * 0.38)}" r="${f1(r * 0.28)}" fill="#fff" fill-opacity=".7"/>`;
    };
    const boules = bouts.map((b, i) => `<g style="transform-origin:${f1(b[0])}px ${f1(b[1])}px;animation-delay:${f1(0.5 + b[3] * 0.08 + (i % 3) * 0.04)}s">${pointe(b)}</g>`).join("");
    /* petits polypes clairs le long des branches */
    let pol = "";
    segs.forEach((L, d) =>
      L.forEach(([x1, y1, x2, y2, w], i) => {
        for (let q = 0; q < 2; q++) {
          const u = 0.3 + q * 0.4,
            s = (R() < 0.5 ? -1 : 1) * w * 0.3;
          pol += `<circle cx="${f1(x1 + (x2 - x1) * u + s)}" cy="${f1(y1 + (y2 - y1) * u)}" r="${f1(Math.max(0.35, w * 0.11))}" fill="${T[d].h}" fill-opacity=".9"/>`;
        }
      }),
    );
    /* lumière qui remonte les couleurs : un trait clair par génération (repos lent, toucher rapide) */
    const lum = (cls, o, k) =>
      `<g class="${cls}">${segs
        .map(
          (L, d) =>
            `<g style="animation-delay:${f1(d * k)}s">${L.map(([x1, y1, x2, y2, w]) => `<path d="M${f1(x1 - w * 0.12)} ${f1(y1 - w * 0.1)}L${f1(x2 - w * 0.12)} ${f1(y2 - w * 0.1)}" stroke="#fffbea" stroke-opacity="${o}" stroke-width="${f1(w * 0.42)}" stroke-linecap="round" fill="none"/>`).join("")}</g>`,
        )
        .join("")}</g>`;
    /* galet gris-bleu sous le pied, petit caillou à côté */
    const Gt = ton("#8f9aa6", 0.02),
      GP = blob(55, 90, 17, 7, 2, 0.7),
      cai = blob(80, 94, 5.4, 3, 1, 0.6),
      Ct = ton("#b8a98a", 0.02);
    const etoiles = `<g class="dpt-s">${bouts
      .filter((_, i) => i % 3 === 0)
      .slice(0, 5)
      .map(([x, y], i) => `<g style="transform-origin:${f1(x)}px ${f1(y)}px;animation-delay:${f1(0.55 + i * 0.09)}s">${etinc(f1(x + 2), f1(y - 3), 2.4)}</g>`)
      .join("")}</g>`;
    return (
      sol(55, 30) +
      ombre(cai, Ct, { ho: 0.4 }) +
      G(
        "dpr-sw",
        55,
        86,
        br + pol + lum("dpr-xlu", 0.55, 0.38) + lum("dpt-xae", 0.85, 0.11) + `<g class="dpt-xbo">${boules}</g>`,
        "animation-duration:5.6s",
      ) +
      ombre(GP, Gt, { hk: 0.5, ho: 0.45 }) +
      grain(GP, Gt, 16, 9, 0.8) +
      path(ell(49, 85.6, 6, 1.2, -0.1), "#fff", 0.18) +
      etoiles +
      bulles("dpr-b", [[62, 30, 1.1, 2, -30, 0, 7]]) +
      bulles("dpt-b", [
        [50, 34, 1.6, -2, -28, 0.4],
        [64, 30, 1.2, 2, -32, 0.6],
      ])
    );
  };

  /* ==================== Fêtes 2026-2027 (une déco par semaine, choisies par Naka le 16 déc.) ==================== */
  const { voile, inter, rrect, algue, NEIGE, neige, flocon, etincs } = AQPEINT.O;
  /* confettis qui jaillissent au toucher (même mouvement que les bulles dpt-b) */
  const confettis = (L) =>
    `<g class="dpt-b">${L.map(
      ([x, y, c, dx, dy, dl, rot]) =>
        `<g style="--dx:${dx}px;--dy:${dy}px;animation-delay:${dl}s"><rect x="${f1(x - 1.3)}" y="${f1(y - 0.8)}" width="2.6" height="1.6" rx=".4" fill="${c}" transform="rotate(${rot} ${x} ${y})"/></g>`,
    ).join("")}</g>`;
  const COUL = ["#f08aa8", "#f5c45a", "#6fc4e8", "#9fd88a", "#b49bf0"];

  /* ---------- 19 déc. : Boule à neige de Zeni ----------
     repos = la neige tombe dans le verre, la fenêtre de la petite maison s'allume et s'éteint ;
     toucher = la boule tremble comme si on la secouait et la neige tourbillonne. */
  const xsneige = () => {
    const cx = 50,
      cy = 50,
      r = 30,
      O = ell(cx, cy, r, r, 0, 56),
      tw = ton("#9a6a4a"),
      to = ton("#e6c25a", -0.08),
      tn = NEIGE(),
      tm = ton("#e7b26a", -0.06),
      tt = ton("#c95b5b"),
      ts = ton("#3f8a5e");
    /* socle en bois tourné, bande dorée */
    const socle = ombre([[29, 96], [71, 96], [67, 81], [33, 81]], tw, { ho: 0.5 }) + ombre(rrect(31, 83, 38, 3.6, 1.6), to, { ho: 0.6 });
    /* scène dans le verre : eau plus profonde, tapis de neige, maison, sapin */
    const fond = path(O, ton("#5a86a6", 0.05).m, 0.55);
    const sol_ = inter(blob(50, 77, 31, 9, 2, 1, 40), O);
    const maison =
      ombre(rrect(39, 59, 15, 13, 1), tm, { ho: 0.5 }) +
      ombre([[37, 60.5], [46.5, 50.5], [56, 60.5]], tt, { ho: 0.5 }) +
      `<path d="M37 60.5L46.5 50.5L56 60.5" fill="none" stroke="${tn.b}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<rect x="44.6" y="66" width="4" height="6" rx=".6" fill="${tm.d}"/>` +
      `<rect class="dpr-fen" x="49.5" y="62" width="3.4" height="3.4" rx=".5" fill="#ffd77a"/>`;
    const sapin = ombre([[63, 50], [56.5, 63], [69.5, 63]], ts, { ho: 0.5 }) + ombre([[63, 56], [55, 71], [71, 71]], ts, { ho: 0.5 }) + `<rect x="62" y="71" width="2" height="2.6" fill="${tw.m}"/>`;
    const flo = neige([
      [36, 28, 0.8, 2, 40, 7, 0],
      [44, 24, 0.7, -2, 42, 8, 2.5],
      [55, 26, 0.9, 1.5, 40, 7.5, 5],
      [64, 30, 0.7, -1.5, 36, 6.5, 1.2],
      [40, 36, 0.6, 1, 30, 6, 3.6],
      [60, 38, 0.8, -1, 30, 7, 4.4],
      [50, 30, 0.6, 2, 36, 8, 6],
    ]);
    const tour = `<g class="dpt-xtb" style="transform-origin:${cx}px ${cy}px">${[
      [34, 46, 0.9],
      [42, 34, 0.8],
      [58, 30, 1],
      [68, 44, 0.8],
      [62, 60, 0.9],
      [38, 58, 0.7],
      [50, 40, 0.8],
      [46, 52, 0.7],
    ]
      .map(([x, y, rr]) => flocon(x, y, rr))
      .join("")}</g>`;
    const verre =
      `<defs><clipPath id="dsBnC"><circle cx="${cx}" cy="${cy}" r="${r - 0.6}"/></clipPath></defs>` +
      `<g clip-path="url(#dsBnC)">${fond}${ombre(sol_, tn, { ho: 0.6 })}${maison}${sapin}${flo}${tour}</g>` +
      path(O, "#dff1fb", 0.1) +
      voile(O, 0.16) +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#eaf7ff" stroke-opacity=".45" stroke-width="1.1"/>` +
      path(ell(38, 34, 8, 3, -0.75, 20), "#fff", 0.38) +
      `<circle cx="33" cy="41" r="1.3" fill="#fff" fill-opacity=".6"/>`;
    return (
      sol(50, 24) +
      socle +
      G("dpt-jel", 50, 82, verre) +
      etincs([
        [36, 30, 2.6, 0.25],
        [66, 36, 2.2, 0.4],
        [70, 62, 2, 0.55],
      ])
    );
  };

  /* ---------- 26 déc. : Horloge de minuit ----------
     repos = le balancier va et vient, il est minuit moins cinq ; toucher = les aiguilles passent à minuit
     et des confettis s'envolent. */
  const xhorloge = () => {
    const tb = ton("#8a5a3c"),
      to = ton("#e6c25a", -0.08),
      tc = ton("#f4ead2", -0.2),
      ta = ton("#3f9a73", 0.06),
      tk = ton("#2b2420", -0.1);
    const cx = 50,
      cy = 33;
    /* caisse en bois, fenêtre du balancier */
    const caisse = ombre(rrect(39, 44, 22, 52, 2.6), tb, { ho: 0.45 }) + ombre(rrect(36.5, 92, 27, 5, 1.4), tb, { ho: 0.4 });
    const fenetre = path(rrect(43.5, 52, 13, 34, 6.5), tk.b) + path(rrect(44.5, 53, 11, 32, 5.5), tk.m);
    const balancier = G(
      "dpr-bal",
      50,
      53,
      `<path d="M50 53V77" stroke="${to.m}" stroke-width="1.2"/>` + ombre(ell(50, 79.5, 4.2, 4.2, 0, 22), to, { ho: 0.75 }),
      "animation-duration:1.5s",
    );
    /* cadran : couronne dorée, heures en traits */
    let traits = "";
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2,
        l = k % 3 ? 1.4 : 2.6,
        s = Math.sin(a),
        c = -Math.cos(a);
      traits += `<path d="M${f1(cx + s * 12.6)} ${f1(cy + c * 12.6)}L${f1(cx + s * (12.6 - l))} ${f1(cy + c * (12.6 - l))}" stroke="${tc.d}" stroke-width="${k % 3 ? 0.7 : 1.1}" stroke-linecap="round"/>`;
    }
    const cadran =
      ombre(ell(cx, cy, 17, 17, 0, 44), to, { ho: 0.7 }) +
      ombre(ell(cx, cy, 14.2, 14.2, 0, 44), tc, { ho: 0.5 }) +
      traits;
    const aig = (a, l, w) => {
      const r = (a * Math.PI) / 180;
      return `<path d="M${cx} ${cy}L${f1(cx + Math.sin(r) * l)} ${f1(cy - Math.cos(r) * l)}" stroke="${tk.b}" stroke-width="${w}" stroke-linecap="round"/>`;
    };
    const aiguilles =
      G("dpt-xhh", cx, cy, aig(-8, 7.6, 1.8)) + G("dpt-xmh", cx, cy, aig(-30, 11, 1.1)) + `<circle cx="${cx}" cy="${cy}" r="1.3" fill="${to.m}"/>`;
    const fronton = ombre([[38, 22], [50, 13], [62, 22]], tb, { ho: 0.4 }) + ombre(ell(50, 13, 2.2, 2.2, 0, 16), to, { ho: 0.8 });
    /* algues autour */
    const alg = G("dpr-sw", 30, 97, algue(30, 97, 34, -4, 4.4, ta, 3), "animation-duration:4.2s") + G("dpr-sw", 71, 97, algue(71, 97, 26, 5, 4, ta, 7), "animation-duration:3.7s");
    return (
      sol(50, 22) +
      alg +
      fronton +
      caisse +
      fenetre +
      balancier +
      cadran +
      aiguilles +
      confettis(
        [-34, -18, -6, 8, 20, 34, -26, 28].map((dx, i) => [50 + dx * 0.15, 20, COUL[i % 5], dx, -22 - (i % 3) * 6, f1(0.3 + i * 0.05), i * 37]),
      ) +
      etincs([
        [cx, cy - 14, 2.4, 0.55],
        [cx + 15, cy - 6, 2, 0.7],
      ])
    );
  };

  /* ---------- 2 janv. : Galets 2027 ----------
     repos = les chiffres gravés s'éclairent l'un après l'autre ; toucher = les quatre brillent ensemble
     et des bulles montent. */
  const xgalets = () => {
    const G4 = [
      [22, 84, 11.5, 12, "#8f9aa6", "2", 0],
      [42, 82, 11, 14, "#a39788", "0", 1],
      [61, 83, 11.5, 13, "#8a96a3", "2", 2],
      [80, 85, 10.5, 11.5, "#9c9a90", "7", 3],
    ];
    let pierres = "",
      grav = "",
      lum = "",
      flash = "";
    G4.forEach(([x, y, rx, ry, c, n, i]) => {
      const t = ton(c, 0.02),
        P = blob(x, y, rx, ry, i * 1.7 + 1, 0.72, 48);
      pierres += ombre(P, t, { ho: 0.5 }) + grain(P, t, 10, 31 + i * 7, 0.8);
      const ty = y + 4.5;
      grav += `<text x="${f1(x + 0.5)}" y="${f1(ty + 0.5)}" text-anchor="middle" font-size="13" font-weight="800" fill="${t.d}" fill-opacity=".85">${n}</text>`;
      lum += `<g style="animation-delay:${f1(i * 0.6)}s"><text x="${x}" y="${f1(ty)}" text-anchor="middle" font-size="13" font-weight="800" fill="#ffe9a6">${n}</text></g>`;
      flash += `<g style="animation-delay:${f1(i * 0.08)}s"><text x="${x}" y="${f1(ty)}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff7d6">${n}</text></g>`;
    });
    const ta = ton("#4f9a6a", 0.08);
    return (
      sol(50, 42) +
      G("dpr-sw", 91, 97, algue(91, 97, 22, 3, 3.4, ta, 5), "animation-duration:3.9s") +
      pierres +
      grav +
      `<g class="dpr-xgl">${lum}</g><g class="dpt-xgl">${flash}</g>` +
      etincs([
        [22, 72, 2.4, 0.2],
        [42, 68, 2.6, 0.3],
        [61, 70, 2.4, 0.4],
        [80, 74, 2.2, 0.5],
      ]) +
      bulles("dpt-b", [
        [30, 70, 1.4, -3, -26, 0.35],
        [52, 66, 1.8, 2, -30, 0.5],
        [72, 70, 1.3, 3, -24, 0.62],
      ])
    );
  };

  /* ---------- 9 janv. : Bonhomme d'écume ----------
     boules d'écume pleines de petites bulles, chapeau-coquillage, écharpe d'algue, bras de corail.
     repos = il agite un bras, son écharpe flotte ; toucher = il s'écrase en sautillant, le chapeau saute,
     des bulles s'échappent. */
  const xbonecume = () => {
    const tn = NEIGE(),
      tc = ton("#e8836f", -0.04),
      ta = ton("#3f9a73", 0.02),
      tq = ton("#f0a7a0", -0.1),
      tz = ton("#f08a4a", -0.12),
      noir = "#2b3644";
    const ecume = (x, y, r, seed) => {
      const R = rng(seed);
      let o = ombre(ell(x, y, r, r * 0.96, 0, 44), tn, { ho: 0.75 });
      for (let i = 0; i < 9; i++) {
        const a = R() * Math.PI * 2,
          d = r * (0.25 + R() * 0.6),
          bx = x + Math.cos(a) * d,
          by = y + Math.sin(a) * d * 0.9,
          br = 0.8 + R() * 1.4;
        o += `<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(br)}" fill="none" stroke="${tn.d}" stroke-opacity=".35" stroke-width=".5"/><circle cx="${f1(bx - br * 0.35)}" cy="${f1(by - br * 0.35)}" r="${f1(br * 0.25)}" fill="#fff" fill-opacity=".7"/>`;
      }
      return o;
    };
    const bras = (x1, y1, x2, y2, tx, ty) => branche(x1, y1, x2, y2, 2.4, tc).join("") + branche(x1 + (x2 - x1) * 0.6, y1 + (y2 - y1) * 0.6, tx, ty, 1.6, tc).join("");
    const brasG = G("dpr-bon", 38, 54, bras(38, 54, 21, 42, 19, 48));
    const brasD = bras(62, 54, 79, 45, 81, 39);
    const corps = ecume(50, 79, 17, 11) + ecume(50, 56, 12.5, 23) + ecume(50, 38, 9.5, 37);
    const visage =
      `<circle cx="46.6" cy="36.6" r="1.2" fill="${noir}"/><circle cx="53.4" cy="36.6" r="1.2" fill="${noir}"/>` +
      ombre([[50, 39], [57.5, 41], [50, 42.4]], tz, { ho: 0.6 }) +
      `<path d="M46.5 44Q50 45.8 53.5 44" stroke="${noir}" stroke-width=".8" fill="none" stroke-linecap="round"/>`;
    const perles = [53, 59, 74, 82].map((y, i) => boule(50, y, i < 2 ? 1.3 : 1.5, "#e9eef2", -0.1)).join("");
    /* écharpe d'algue autour du cou, un bout qui flotte */
    const echarpe =
      ombre([[39.5, 46.5], [50, 49.5], [60.5, 46.5], [61, 50], [50, 53.5], [39, 50]], ta, { ho: 0.5 }) +
      G("dpr-sw2", 56, 50, algue(56, 50, -13, 4, 4.4, ta, 4), "animation-duration:3s");
    /* chapeau-coquillage (pétoncle) */
    let cotes = "";
    for (let k = -3; k <= 3; k++) cotes += `<path d="M50 31.2L${f1(50 + k * 2.6)} ${f1(23.4 + Math.abs(k) * 0.9)}" stroke="${tq.m}" stroke-width=".7"/>`;
    const chapeau = G(
      "dpt-xhat",
      50,
      31,
      ombre([[40.5, 31.4], ...Array.from({ length: 15 }, (_, i) => { const a = Math.PI + (i / 14) * Math.PI; return [50 + Math.cos(a) * 9.5, 31.4 + Math.sin(a) * 8.2]; }), [59.5, 31.4]], tq, { ho: 0.6 }) +
        cotes +
        ombre(rrect(47.6, 30.4, 4.8, 2.4, 1), tq, { ho: 0.5 }),
    );
    return (
      sol(50, 20) +
      G("dpt-jel", 50, 96, brasG + brasD + corps + perles + echarpe + visage + chapeau) +
      bulles("dpr-b", [[60, 30, 1, 2, -24, 0, 6]]) +
      bulles("dpt-b", [
        [40, 70, 1.6, -5, -30, 0.3],
        [60, 66, 1.3, 5, -28, 0.42],
        [50, 24, 1.5, 0, -22, 0.55],
      ])
    );
  };

  /* ---------- 6 févr. : Dragon de corail (Nouvel An chinois) ----------
     un dragon de danse fait d'anneaux de corail rouge et or ; repos = son corps ondule ;
     toucher = une vague rapide part de la queue jusqu'à la tête, des étincelles dorées. */
  const xdragon = () => {
    const tr = ton("#d8443c", -0.12),
      tg = ton("#e8a83d", -0.12),
      to = ton("#f2cf52", -0.14),
      noir = "#2b2420";
    const N = 7,
      seg = [];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1),
        x = 12 + u * 56,
        y = 64 + Math.sin(u * Math.PI * 1.6 + 0.4) * 6,
        r = 4.6 + u * 2.6;
      seg.push([x, y, r]);
    }
    /* anneaux de la queue vers la tête (chacun dans deux groupes : ondulation au repos, vague au toucher) */
    const corps = seg
      .map(([x, y, r], i) => {
        const t = i % 2 ? tg : tr,
          crete = ombre([[x - r * 0.5, y - r * 0.82], [x, y - r * 1.55], [x + r * 0.5, y - r * 0.82]], to, { ho: 0.6 });
        const ecaille = `<path d="M${f1(x - r * 0.55)} ${f1(y + r * 0.1)}Q${f1(x)} ${f1(y + r * 0.6)} ${f1(x + r * 0.55)} ${f1(y + r * 0.1)}" stroke="${t.d}" stroke-width=".6" fill="none"/>`;
        const patte = i === 2 || i === 4 ? branche(x, y + r * 0.6, x - 1.5, y + r + 4, 1.6, tr).join("") : "";
        return `<g style="animation-delay:-${f1(i * 0.32)}s"><g class="dpt-xw" style="animation-delay:${f1(i * 0.07)}s">${patte}${crete}${ombre(ell(x, y, r, r * 0.92, 0, 28), t, { ho: 0.6 })}${ecaille}</g></g>`;
      })
      .join("");
    const queue = ombre([[12, 64], [3, 56], [6, 63], [2, 69]], to, { ho: 0.6 });
    /* tête */
    const hx = 76,
      hy = 58;
    const tete =
      ombre([[hx + 9, hy - 6], [hx + 4, hy - 15], [hx + 6, hy - 6]], to, { ho: 0.6 }) +
      ombre([[hx + 1, hy - 6], [hx - 4, hy - 14], [hx - 1, hy - 5]], to, { ho: 0.6 }) +
      ombre(rrect(hx - 7, hy - 8, 22, 16, 6), tr, { ho: 0.6 }) +
      ombre(rrect(hx + 6, hy + 1, 11, 6, 2.6), tg, { ho: 0.5 }) +
      `<path d="M${hx + 7} ${hy + 4.2}H${hx + 16}" stroke="${noir}" stroke-width=".7" stroke-linecap="round"/>` +
      `<circle cx="${hx + 4}" cy="${hy - 2.5}" r="2.4" fill="#fff6d8"/><circle cx="${hx + 4.6}" cy="${hy - 2.4}" r="1.2" fill="${noir}"/>` +
      `<path d="M${hx + 15} ${hy + 1}Q${hx + 23} ${hy - 2} ${hx + 24} ${hy + 5}M${hx + 14} ${hy + 6}Q${hx + 20} ${hy + 9} ${hx + 19} ${hy + 15}" fill="none" stroke="${to.b}" stroke-width="1" stroke-linecap="round"/>` +
      ombre(blob(hx - 4, hy + 6, 4, 2.4, 1, 1, 16), to, { ho: 0.5 });
    return (
      sol(48, 34, 97) +
      `<g class="dpr-xwv">${corps}<g style="animation-delay:-${f1(N * 0.32)}s"><g class="dpt-xw" style="animation-delay:${f1(N * 0.07)}s">${tete}</g></g></g>` +
      queue +
      etincs([
        [24, 50, 2.4, 0.3],
        [46, 46, 2.6, 0.45],
        [70, 44, 2.4, 0.6],
        [90, 50, 2.2, 0.75],
      ])
    );
  };

  /* ---------- entrées DECO ---------- */
  const L = [
    ["corailae", "Corail arc-en-ciel", corailae, { sem: "2026-12-12", obj: 200, x: 50, w: 22, ar: 1.1, vb: "0 0 110 100" }],
    ["xsneige", "Boule à neige de Zeni", xsneige, { sem: "2026-12-19", obj: 350, x: 38, w: 24 }],
    ["xhorloge", "Horloge de minuit", xhorloge, { sem: "2026-12-26", obj: 350, x: 62, w: 28 }],
    ["xgalets", "Galets 2027", xgalets, { sem: "2027-01-02", obj: 350, x: 46, w: 28 }],
    ["xbonecume", "Bonhomme d’écume", xbonecume, { sem: "2027-01-09", obj: 350, x: 30, w: 20 }],
    ["xdragon", "Dragon de corail", xdragon, { sem: "2027-02-06", obj: 350, x: 56, w: 36 }],
  ];
  L.forEach(([id, n, fn, F]) => {
    if (DECO.some((d) => d.id === id)) return;
    try {
      DECO.push(Object.assign({ id, g: "sem", n, p: 300, p0: 0, svg: fn(), peint: 1 }, F));
      AQPEINT.fait && (AQPEINT.fait[id] = 1);
    } catch (x) {
      console.warn("déco de la semaine", id, x);
    }
  });
})();
