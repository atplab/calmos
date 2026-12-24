/* Social, refonte « Le port des amis » (maquettes E3 développé, déc. 2026) — étape 1 : accueil du port.
   - Scène : ciel selon l'heure (aube 5–8 h, jour 8–18 h, couchant 18–20 h, nuit 20–5 h ; réglage « Jour et nuit »
     = prefs().sky lu par skyP()), eau en dégradé doux, fond marin peint (outils AQPEINT), plancton et bulles.
   - Bande de bateaux : moi, amis en ligne, favoris (étoile = cvFv), les autres (plus récents d'abord), Zeni,
     « Ajouter un ami ». Barques peintes de la couleur du joueur (soc:me.bc, sinon couleur tirée de son uid).
     Lanterne allumée = en ligne ; étiquette verte = jeu en cours, jaune = place libre, grise = dernière visite ;
     pastille .ndot = messages non lus.
   - Présence légère : soc:me.pr = {g: jeu en cours, t: heure}, changement de jeu ou 15 min ; envoyée au plus toutes les 5 min avec la progression (socPlusTard, en ligne < 17 min)
     quand l'appli est visible (en ligne = moins de 12 min).
   - « Pour toi » : Mes amis (SO.vw = "amis" : ancienne liste en attendant l'étape 2), Défis (defis.js), Conversations (conversations-recentes.js, SO.vw = "cvs"),
     Créer un salon / Entrer un code (act.rmNewS / act.rmCodeS de Carcaché).
   - « ? » de l'en-tête = fiche « Lire un bateau » (PORT.aide()). */
(() => {
  const AP = window.AQPEINT,
    O = AP && AP.O;
  if (!O) return;
  const { f1, mix, path, ell, rng, inter, algue, branche, etoile5, sol, rrect } = O;
  const { ton, ombre, blob } = AP;
  const MIN = 60e3,
    EN_LIGNE = 17 * MIN;

  /* ---------- moment de la journée ---------- */
  function moment() {
    let s = "auto";
    try {
      s = skyP();
    } catch (e) {}
    if ("day" === s) return "jour";
    if ("night" === s) return "nuit";
    const d = new Date(),
      h = d.getHours() + d.getMinutes() / 60;
    return h >= 5 && h < 8 ? "aube" : h >= 8 && h < 18 ? "jour" : h >= 18 && h < 20 ? "couchant" : "nuit";
  }
  const CIEL = {
    aube: { b: ["#8fa6d8", "#d9a9c4", "#f5c3b0", "#fcdcc0"], astre: [262, 72, 16, "#fff0c8"], n: ["#fff4f0", "#f6dcdc", "#e9c6cf"] },
    jour: { b: ["#8fd3ec", "#a9dff1", "#c4eaf4", "#ddf4f4"], astre: [512, 36, 15, "#fff6cf"], n: ["#ffffff", "#e6f3f8", "#d3e7f0"] },
    couchant: { b: ["#4f5f9e", "#b0698f", "#ec8f6e", "#f7b678"], astre: [528, 78, 20, "#ffc27a"], n: ["#ffe2cf", "#f3b9a6", "#d9939a"] },
    nuit: { b: ["#13254f", "#1a3264", "#22407a", "#2c5288"], astre: [522, 32, 12, "#f4f0d8"], n: ["#5d76a8", "#4c6597", "#405886"] },
  };

  /* ---------- ciel (780 × 110, centré : 390 px visibles sur un téléphone) ---------- */
  const nuage = (cx, cy, w, C, R) => {
    const puffs = [];
    const n = 3 + Math.floor(R() * 2);
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) : 0.5,
        rx = w * (0.22 + 0.1 * Math.sin(u * Math.PI)) * (0.85 + R() * 0.3),
        x = cx - w / 2 + rx + u * (w - 2 * rx),
        ry = rx * (0.62 + 0.25 * Math.sin(u * Math.PI));
      puffs.push(blob(x, cy - ry * 0.35, rx, ry, R() * 6, 0.35, 30));
    }
    let o = puffs.map((P) => path(P, C[0])).join("");
    puffs.forEach((P) => {
      const xs = P.map((p) => p[0]),
        ys = P.map((p) => p[1]),
        x0 = Math.min(...xs),
        x1 = Math.max(...xs),
        y0 = Math.min(...ys),
        y1 = Math.max(...ys);
      const A = inter(P, ell((x0 + x1) / 2 + (x1 - x0) * 0.22, y1, (x1 - x0) * 0.55, (y1 - y0) * 0.5, 0, 24));
      A.length > 2 && (o += path(A, C[1]));
    });
    const B = inter(puffs[puffs.length >> 1], ell(cx + w * 0.12, cy + 2, w * 0.4, w * 0.12, 0, 24));
    B.length > 2 && (o += path(B, C[2]));
    const P0 = puffs[0],
      ys = P0.map((p) => p[1]),
      xs = P0.map((p) => p[0]);
    o += path(
      ell(Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * 0.42, Math.min(...ys) + 4, w * 0.1, 2.6, -0.15, 18),
      "#ffffff",
      0.55,
    );
    return o;
  };
  const vague = (y, a, p, f) => {
    let d = "M0 110L0 " + f1(y);
    for (let x = 0; x <= 780; x += 15) d += "L" + x + " " + f1(y + a * Math.sin(x / 60 + p) + a * 0.4 * Math.sin(x / 23 + f));
    return d + "L780 110Z";
  };
  const CC = {};
  function ciel(m) {
    if (CC[m]) return CC[m];
    const T = CIEL[m],
      R = rng(m.length * 97 + 11);
    let s = `<rect width="780" height="110" fill="${T.b[0]}"/>`;
    [
      [27, 2.4, 0.3, 1],
      [54, 2.2, 2.1, 0.4],
      [81, 2.4, 4, 2.2],
    ].forEach(([y, a, p, f], i) => (s += `<path d="${vague(y, a, p, f)}" fill="${T.b[i + 1]}"/>`));
    if ("nuit" === m) {
      const E = rng(7);
      let e = "";
      for (let i = 0; i < 46; i++) {
        const x = f1(E() * 780),
          y = f1(4 + E() * 70),
          r = f1(0.5 + E() * 1.1);
        e += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity="${f1(0.45 + E() * 0.5)}"/>`;
      }
      s += `<g>${e}</g>`;
    }
    const [ax, ay, ar, ac] = T.astre;
    s +=
      "nuit" === m
        ? `<circle cx="${ax}" cy="${ay}" r="${ar * 2}" fill="${ac}" fill-opacity=".1"/><circle cx="${ax}" cy="${ay}" r="${ar}" fill="${ac}"/><circle cx="${ax + ar * 0.45}" cy="${ay - ar * 0.2}" r="${ar * 0.86}" fill="${T.b[0]}"/>`
        : `<circle cx="${ax}" cy="${ay}" r="${ar * 1.7}" fill="${ac}" fill-opacity=".35"/><circle cx="${ax}" cy="${ay}" r="${ar * 1.3}" fill="${ac}" fill-opacity=".45"/><circle cx="${ax}" cy="${ay}" r="${ar}" fill="${ac}"/>`;
    [
      [250, 42, 56],
      [282, 36, 40],
      [470, 26, 50],
      [498, 22, 36],
      [690, 78, 40],
      [92, 76, 38],
      [148, 30, 34],
    ].forEach(([x, y, w]) => (s += nuage(x, y, w, T.n, R)));
    return (CC[m] = `<svg viewBox="0 0 780 110" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`);
  }

  /* ---------- fond marin peint (780 × 200, centré) ---------- */
  let FOND = "";
  function fond() {
    if (FOND) return FOND;
    const R = rng(4242);
    let s = "";
    /* reliefs lointains, fondus dans l'eau */
    let d = "M0 200L0 120";
    for (let x = 0; x <= 780; x += 12) d += "L" + x + " " + f1(128 - 14 * Math.sin(x / 70 + 1) - 8 * Math.sin(x / 31) - 10 * Math.max(0, Math.sin(x / 120 + 2)));
    s += `<path d="${d}L780 200Z" fill="#3c7d9c" fill-opacity=".45"/>`;
    d = "M0 200L0 150";
    for (let x = 0; x <= 780; x += 12) d += "L" + x + " " + f1(152 - 9 * Math.sin(x / 50 + 3) - 5 * Math.sin(x / 19));
    s += `<path d="${d}L780 200Z" fill="#3f8aa3" fill-opacity=".5"/>`;
    /* sable */
    const sab = ton("#efd6a2", -0.12),
      yS = (x) => 170 + 5 * Math.sin(x / 58) + 3 * Math.sin(x / 21 + 1);
    d = "M0 200L0 " + f1(yS(0));
    for (let x = 0; x <= 780; x += 10) d += "L" + x + " " + f1(yS(x));
    s += `<path d="${d}L780 200Z" fill="${sab.b}"/>`;
    d = "M0 200L0 " + f1(yS(0) + 10);
    for (let x = 0; x <= 780; x += 10) d += "L" + x + " " + f1(yS(x) + 10 + 3 * Math.sin(x / 37));
    s += `<path d="${d}L780 200Z" fill="${sab.m}" fill-opacity=".35"/>`;
    for (let i = 0; i < 22; i++) {
      const x = R() * 780,
        y = yS(x) + 6 + R() * 20,
        w = 10 + R() * 18;
      s += `<path d="M${f1(x - w)} ${f1(y)}Q${f1(x)} ${f1(y - 2.4)} ${f1(x + w)} ${f1(y)}" stroke="${sab.h}" stroke-width="1.1" fill="none" stroke-opacity=".6" stroke-linecap="round"/>`;
    }
    /* rochers */
    const roc = ton("#8f9aa6"),
      roc2 = ton("#7d8a99", 0.08);
    const rocher = (cx, rx, ry, k, t) => {
      const y = yS(cx) + ry * 0.35,
        P = blob(cx, y - ry * 0.5, rx, ry, k, 0.55, 40);
      return sol(cx, rx * 1.05, y + ry * 0.12) + ombre(P, t) + O.grain(P, t, 8, Math.round(k * 100), 1.2);
    };
    [
      [36, 26, 18, 1, roc],
      [70, 15, 11, 2.3, roc2],
      [338, 20, 13, 3.1, roc],
      [520, 30, 19, 4.2, roc2],
      [552, 14, 9, 5, roc],
      [722, 24, 16, 6.1, roc],
    ].forEach(([x, rx, ry, k, t]) => (s += rocher(x, rx, ry, k, t)));
    /* algues */
    const A1 = ton("#3f9a73", 0.1),
      A2 = ton("#58ad7a"),
      A3 = ton("#7cbd7c");
    const touffe = (x0, h, k) => {
      let o = "";
      [
        [-6, 0.8, -5, A1],
        [0, 1, 4, A2],
        [6, 0.7, 7, A3],
        [-2, 0.55, -8, A3],
      ].forEach(([dx, kh, pen, t], i) => (o += algue(x0 + dx, yS(x0 + dx) + 3, h * kh, pen, 7, t, k + i * 1.7)));
      return o;
    };
    [
      [96, 46, 1],
      [300, 38, 2],
      [470, 52, 3],
      [612, 40, 4],
      [756, 46, 5],
      [8, 34, 6],
    ].forEach(([x, h, k]) => (s += touffe(x, h, k)));
    /* corail branchu rose */
    const corail = (x0, h, c, k) => {
      const t = ton(c, -0.05),
        y0 = yS(x0) + 2;
      let o = sol(x0, 14, y0 + 1);
      const Rr = rng(k);
      const br = (x, y, a, l, w, n) => {
        const x2 = x + Math.cos(a) * l,
          y2 = y + Math.sin(a) * l;
        o += branche(x, y, x2, y2, w, t).join("");
        n > 0 &&
          [-0.42, 0.38].forEach((da) => br(x2, y2, a + da + (Rr() - 0.5) * 0.3, l * 0.72, w * 0.78, n - 1));
      };
      br(x0, y0, -Math.PI / 2, h * 0.38, 6, 3);
      return o;
    };
    s += corail(196, 58, "#f08aa8", 3) + corail(654, 46, "#f4a36c", 9);
    /* éventail (gorgone) */
    {
      const x0 = 412,
        y0 = yS(x0) + 2,
        t = ton("#e86f5a", 0.02);
      let o = sol(x0, 18, y0 + 1);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.2,
          l = 30 + 6 * Math.sin(i * 1.7);
        o += branche(x0, y0, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l, 2.6, t).join("");
      }
      s += o;
    }
    /* coquillages et étoiles de mer */
    const coq = (x, r, c) => {
      const y = yS(x) + 8,
        t = ton(c, -0.05),
        P = [];
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI + (i / 14) * Math.PI;
        P.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9]);
      }
      P.push([x + r * 0.25, y + r * 0.3], [x - r * 0.25, y + r * 0.3]);
      let o = sol(x, r, y + r * 0.3) + ombre(P, t);
      for (let i = 1; i < 6; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        o += `<path d="M${f1(x)} ${f1(y + r * 0.25)}L${f1(x + Math.cos(a) * r * 0.92)} ${f1(y + Math.sin(a) * r * 0.82)}" stroke="${t.d}" stroke-width=".8" stroke-opacity=".6"/>`;
      }
      return o;
    };
    s += coq(268, 7, "#f6c7b5") + coq(590, 6, "#f3dcc2") + coq(150, 5, "#efb9a0");
    s += etoile5(250, yS(250) + 14, 8, 3.4, ton("#f08a4a", -0.08), 0.3);
    s += etoile5(700, yS(700) + 12, 7, 3, ton("#e86f8a", -0.08), -0.2);
    /* petits galets */
    for (let i = 0; i < 18; i++) {
      const x = R() * 780,
        y = yS(x) + 10 + R() * 18,
        r = 1.6 + R() * 2.4;
      s += ombre(blob(x, y, r * 1.3, r, R() * 5, 0.6, 18), ton(R() < 0.5 ? "#a8a59a" : "#c5b9a0", -0.05), { hi: 0 });
    }
    return (FOND = `<svg viewBox="0 0 780 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`);
  }

  /* ---------- barque (100 × 50), d'après la maquette ---------- */
  const COQUE = [
    [8, 15],
    [16, 20],
    [50, 21.5],
    [82, 19],
    [93, 10],
    [91, 24],
    [83, 36],
    [68, 43],
    [32, 43],
    [17, 38],
    [10, 27],
  ];
  /* couleurs de barque (choix à l'étape « Modifier mon profil ») */
  const COUL = ["#c0547a", "#8a72e8", "#3fa7c9", "#4fb38a", "#e8a23c", "#d8643c", "#6b7fd6", "#b0a28a"];
  const BQ = {};
  function barque(c, lt) {
    const k = c + (lt ? 1 : 0);
    if (BQ[k]) return BQ[k];
    const t = ton(c, -0.04);
    let s = `<ellipse cx="50" cy="41" rx="46" ry="4" fill="#0e3550" fill-opacity=".25"/>`;
    s += `<path d="M16 21L16 3" stroke="#53524b" stroke-width="2.6" stroke-linecap="round"/><path d="M15.6 20.6L15.6 2.6" stroke="#6d5f4b" stroke-width="1.8" stroke-linecap="round"/>`;
    s += path(rrect(11.5, 3, 9, 9, 1.8, 4), "#c8a050");
    s += path(rrect(13, 4.5, 6, 6, 1.4, 4), lt ? "#fff1c2" : "#4b5866", 0.95);
    lt && (s += `<circle cx="16" cy="7.5" r="1.6" fill="#ffd46a"/>`);
    s += `<path d="M12 3h8" stroke="#40494e" stroke-width="1.6" stroke-linecap="round"/>`;
    s += ombre(COQUE, t, { box: [8, 15, 93, 43] });
    s += `<path d="M10 28Q50 31 92 26" stroke="${t.d}" stroke-width="1.3" fill="none" opacity=".55"/><path d="M14 34Q50 37 87 32" stroke="${t.d}" stroke-width="1.2" fill="none" opacity=".45"/><path d="M8 23Q50 26 93 21" stroke="${t.h}" stroke-width="1.2" fill="none" opacity=".6"/>`;
    s += `<path d="M4 17L12 21L50 22.5L88 20L97 13" stroke="#535450" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M5 16.2L12 20L50 21.4L88 19L96.4 12.4" stroke="#9d9c95" stroke-width="1" stroke-linecap="round" fill="none" opacity=".7"/>`;
    s += O.grain(COQUE, t, 18, c.length + parseInt(c.slice(1, 3), 16), 1);
    s += `<path d="M14 38Q50 44 86 37L84 41Q50 48 16 42Z" fill="#2aa7bd" fill-opacity=".55"/><path d="M6 39Q18 36 30 39T54 39T78 39T96 39" stroke="#eafcff" stroke-width="1.4" fill="none" opacity=".8"/>`;
    return (BQ[k] = `<svg class="pt-bq" viewBox="0 0 100 50" aria-hidden="true">${s}</svg>`);
  }
  const couleur = (uid, p) => {
    const c = p && p.bc;
    if (c && COUL.includes(c)) return c;
    let h = 0;
    for (const ch of String(uid || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return COUL[h % COUL.length];
  };

  /* ---------- présence légère ---------- */
  const jeuEnCours = () => {
    try {
      return "string" == typeof cur && /^[a-z0-9]{1,16}$/.test(cur) ? cur : "";
    } catch (e) {
      return "";
    }
  };
  function presence() {
    if (document.hidden || !SO.got || !SO.can) return;
    const m = st.get("soc:me", null);
    if (!m || !m.code || (m.pv && 0 === m.pv.s)) return; /* statut masqué : aucune présence publiée */
    const g = jeuEnCours(),
      p = m.pr || { g: "", t: 0 },
      now = Date.now();
    if (p.g === g && now - p.t < 15 * MIN) return;
    ((m.pr = { g, t: now }), st.set("soc:me", m), socPlusTard());
  }
  setInterval(presence, 30e3);
  document.addEventListener("visibilitychange", () => document.hidden || setTimeout(presence, 1500));

  /* ---------- lecture d'un ami ---------- */
  const nomJeu = (id) => {
    const g = "undefined" != typeof ALL && ALL.find((x) => x.id === id);
    return (g && (g.n || g.t)) || "";
  };
  const depuis = (t) => {
    if (!t) return "";
    const d = Date.now() - t;
    if (d < 60 * MIN) return Math.max(1, Math.round(d / MIN)) + " min";
    const a = new Date(t),
      n = new Date(),
      j = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
    if (j <= 0) return Math.round(d / 36e5) + " h";
    if (1 === j) return "hier";
    if (j < 7) return j + " j";
    if (j < 60) return Math.floor(j / 7) + " sem.";
    return "longtemps";
  };
  function etat(uid, p) {
    const now = Date.now(),
      pr = (p && p.pr) || {},
      masque = !!(p && p.pv && 0 === p.pv.s),
      der = masque ? 0 : Math.max(+pr.t || 0, (p && p.g && +p.g.t) || 0),
      on = der && now - der < EN_LIGNE,
      joue = on && pr.g && now - pr.t < EN_LIGNE ? nomJeu(pr.g) : "",
      libre =
        p &&
        ((p.ah && p.ah.w === SO.uid && p.ah.g && now - (+p.ah.t || 0) < CVD.TABLE) ||
          (p.un && p.un.g && now - (+p.un.t || 0) < 15 * MIN));
    return { der, on: !!on, joue, libre: !!libre, masque };
  }
  const nonLus = (f) => {
    try {
      return cvUnread(f) || 0;
    } catch (e) {
      return 0;
    }
  };
  const fav = (f) => {
    try {
      return cvFv(f);
    } catch (e) {
      return !1;
    }
  };

  /* ---------- avatar : photo, poisson choisi, sinon le Zeni du joueur (avatars.js), devant l'arrière-plan choisi ---------- */
  const ROUGE = () => ("undefined" != typeof FISH && FISH.find((x) => "rouge" === x.id)) || null;
  const EAU = { a: ["#5ad6dc", "#127897"], b: ["#3f9fd0", "#173f7a"], c: ["#6cc7b0", "#1d5c63"], d: ["#2b4f8a", "#0a1530"], e: ["#3fb6d6", "#0e4f86"], f: ["#5a4fb0", "#120d3a"], h: ["#d9764f", "#5a3050"], po: ["#9cd4f0", "#2d5f9a"] };
  function avatar(uid, p, cls = "", vf) {
    const a = avSorte(p && p.av);
    let v = vf || "a";
    if (!vf)
      try {
        v = pjFond(uid === SO.uid ? socSelf(p) : p) || "a";
      } catch (e) {}
    const w = EAU[v] || EAU.a;
    let int = "";
    if ("p" === a.k) int = `<img class="ph" src="${a.v}" alt="">`;
    else {
      try {
        const f = "f" === a.k && (("undefined" != typeof FISH && FISH.find((x) => x.id === a.v)) || ROUGE());
        int = "z" === a.k ? avZeni(avLook(uid, p)) : f ? fishSVG(f) : "";
      } catch (e) {}
    }
    return `<span class="pt-av${cls}" data-pv2="${v}" style="--w1:${w[0]};--w2:${w[1]}">${int}</span>`;
  }
  const NOMAQ = { a: "Lagon", b: "Atlantide", c: "Jardin zen", d: "Grotte abyssale", e: "Récif", f: "Aquarium des étoiles", h: "Mangrove", po: "Aquarium polaire" };
  function fondDe(p) {
    try {
      return pjFond(p) || "a";
    } catch (e) {
      return "a";
    }
  }

  /* ---------- bande des bateaux ---------- */
  const esc2 = (s) => esc(String(s || ""));
  function bateau({ act, v, nom, av, c, lt, pil, nd, fv, aria, d }) {
    return `<button class="pt-b" data-a="${act}"${v ? ` data-v="${esc2(v)}"` : ""} aria-label="${esc2(aria)}"><span class="pt-bb" style="animation-delay:${d}s">${lt ? '<span class="pt-lt"></span>' : ""}<span class="pt-avw">${av}${nd ? '<i class="ndot pt-nd"></i>' : ""}${fv ? '<i class="pt-fv" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></svg></i>' : ""}</span>${barque(c, lt)}</span><span class="pt-nm">${esc2(nom)}</span>${pil}</button>`;
  }
  const pil = (k, t) => `<span class="pt-pl ${k}">${esc2(t)}</span>`;
  function bande(me) {
    const P = SO.P,
      L = Object.entries(me.fr)
        .filter(([, x]) => x > 0)
        .map(([f]) => f)
        .filter((f) => P[f] && P[f].fr && P[f].fr[SO.uid] > 0)
        .map((f) => ({ f, p: P[f], e: etat(f, P[f]), fv: fav(f) }));
    const en = L.filter((x) => x.e.on).sort((a, b) => b.e.der - a.e.der),
      fa = L.filter((x) => !x.e.on && x.fv).sort((a, b) => b.e.der - a.e.der),
      au = L.filter((x) => !x.e.on && !x.fv).sort((a, b) => b.e.der - a.e.der);
    let i = 0;
    const dl = () => -((i++ * 1.3) % 4).toFixed(1);
    let h = bateau({
      act: "socMe",
      nom: "Moi",
      av: avatar(SO.uid, me),
      c: couleur(SO.uid, me),
      lt: 1,
      pil: pil("moi", "Profil"),
      aria: "Mon profil",
      d: dl(),
    });
    [...en, ...fa, ...au].forEach(({ f, p, e, fv }) => {
      const n = p.name || "Ami",
        tag = e.libre ? pil("libre", "Place libre") : e.joue ? pil("joue", e.joue) : e.on ? pil("gris", "en ligne") : pil("gris", depuis(e.der) || "—");
      h += bateau({
        act: "socProf",
        v: f,
        nom: n,
        av: avatar(f, p),
        c: couleur(f, p),
        lt: e.on,
        pil: tag,
        nd: nonLus(f) > 0,
        fv,
        aria: n + (e.on ? ", en ligne" : "") + (e.joue ? ", joue à " + e.joue : "") + (e.libre ? ", place libre" : ""),
        d: dl(),
      });
    });
    let zn = "";
    try {
      zn = znAv();
    } catch (e) {}
    h += bateau({
      act: "cvOpen",
      v: "zeni",
      nom: "Zeni",
      av: `<span class="pt-av zn">${zn}</span>`,
      c: "#3fa7c9",
      lt: 0,
      pil: pil("gris", "guide"),
      nd: nonLus("zeni") > 0,
      aria: "Zeni, ton guide",
      d: dl(),
    });
    h += `<button class="pt-b" data-a="ptAjout" aria-label="Ajouter un ami"><span class="pt-bb" style="animation-delay:${dl()}s"><span class="pt-avw"><span class="pt-av pt-plus">${IC.ajout}</span></span>${barque("#b0a28a", 0)}</span><span class="pt-nm">Ajouter</span>${pil("vert", "un ami")}</button>`;
    return h;
  }

  /* ---------- icônes (style barre de navigation : couleurs pleines, contour #4a2210) ---------- */
  const K = 'stroke="#4a2210" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
  const IC = {
    amis: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="15.8" cy="8" r="3.4" fill="#ff8fb1" ${K}/><path d="M10.8 19.5c0-3.6 2.3-5.8 5-5.8s5 2.2 5 5.8z" fill="#ffd16a" ${K}/><circle cx="8.4" cy="9" r="3.8" fill="#8fd3f0" ${K}/><path d="M2.6 21c0-4 2.6-6.3 5.8-6.3s5.8 2.3 5.8 6.3z" fill="#5fd0b4" ${K}/></svg>`,
    ajout: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.3" r="4" fill="#8fd3f0" ${K}/><path d="M2.5 20.5c0-3.8 2.9-6.3 6.5-6.3s6.5 2.5 6.5 6.3z" fill="#5fd0b4" ${K}/><circle cx="18" cy="8" r="4.2" fill="#ff8fb1" ${K}/><path d="M18 5.9v4.2M15.9 8h4.2" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    defi: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10v5a5 5 0 0 1-10 0z" fill="#ffd16a" ${K}/><path d="M7 5H4c0 3 1.4 4.6 3.2 5M17 5h3c0 3-1.4 4.6-3.2 5" fill="none" ${K}/><path d="M12 13.5v3.5" ${K}/><path d="M8 20.5h8l-1-3.5H9z" fill="#c98a3a" ${K}/><path d="M9 5.5v2.5" stroke="#fff6d8" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    cadenas: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#ffd16a" ${K}/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" ${K}/><circle cx="12" cy="15.5" r="1.4" fill="#4a2210"/></svg>`,
    salon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 7.5h9.6c2.6 0 4.4 2.2 4.8 5l.6 3.6c.3 2-1.6 3.4-3.2 2.2L16 16.2H8l-3 2.1c-1.6 1.2-3.5-.2-3.2-2.2l.6-3.6c.4-2.8 2.2-5 4.8-5z" fill="#8a72e8" ${K}/><path d="M7.5 10.4v3.6M5.7 12.2h3.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="15.8" cy="11" r="1.2" fill="#ff6b5a" stroke="#4a2210" stroke-width=".9"/><circle cx="18" cy="13.2" r="1.2" fill="#ffd16a" stroke="#4a2210" stroke-width=".9"/></svg>`,
    code: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.2 10.6h4c.5 3 1.5 4.7 2.9 6.4 1.1 1.4.3 3.5-1.5 3.5h-6.8c-1.8 0-2.6-2.1-1.5-3.5 1.4-1.7 2.4-3.4 2.9-6.4z" fill="#ff8fb1" ${K}/><circle cx="17.2" cy="7" r="3.9" fill="#ff8fb1" ${K}/><path d="M5 10.6h4c.5 3 1.5 4.7 2.9 6.4 1.1 1.4.3 3.5-1.5 3.5h-6.8c-1.8 0-2.6-2.1-1.5-3.5 1.4-1.7 2.4-3.4 2.9-6.4z" fill="#ffd16a" ${K}/><circle cx="7" cy="7" r="3.9" fill="#ffd16a" ${K}/></svg>`,
    deco: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c-.6-3.5-.4-6.4.6-9M12.4 13.5c1.8-1.8 3.4-2.4 5-2.2M11.6 15.5c-2-1.2-3.6-1.4-5.2-.8M12.8 11.6c.4-2.6 1.6-4.4 3.4-5.4M11.8 12.2c-1.2-2.4-2.8-3.6-4.8-3.8" fill="none" stroke="#4a2210" stroke-width="3.4" stroke-linecap="round"/><path d="M12 21c-.6-3.5-.4-6.4.6-9M12.4 13.5c1.8-1.8 3.4-2.4 5-2.2M11.6 15.5c-2-1.2-3.6-1.4-5.2-.8M12.8 11.6c.4-2.6 1.6-4.4 3.4-5.4M11.8 12.2c-1.2-2.4-2.8-3.6-4.8-3.8" fill="none" stroke="#ff8fb1" stroke-width="1.6" stroke-linecap="round"/><path d="M8 21h8" ${K}/></svg>`,
  };
  const ci = (svg, w = 38) => `<span class="pt-ci" style="width:${w}px;height:${w}px">${svg}</span>`;

  /* ---------- page ---------- */
  function scene(m, corps, cls = "") {
    return `<div class="port m-${m}${cls}" data-m="${m}"><div class="pt-ciel">${ciel(m)}<svg class="pt-surf" viewBox="0 0 390 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 9 Q20 4 40 9 T80 9 T120 9 T160 9 T200 9 T240 9 T280 9 T320 9 T360 9 T400 9" stroke="currentColor" stroke-width="2.2" fill="none" stroke-opacity=".85"/></svg></div><div class="pt-fond" aria-hidden="true"><div class="pt-pk"></div><div class="pt-bul"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="pt-mar">${fond()}</div></div>${corps}</div>`;
  }
  function pourToi(me) {
    return `<div class="pt-h2r"><h2 class="pt-h2">Pour toi</h2><button class="pt-btn tea pt-mes" data-a="ptAmis">${ci(IC.amis, 32)}Mes amis${((n) => (n ? `<i class="cr-n" aria-label="${T(n > 1 ? "{n} demandes" : "{n} demande", { n })}">${n}</i>` : ""))(TROUVE.recues(me).length)}</button></div>
<div class="pt-row">${window.DEFIS ? DEFIS.tuile() : `<div class="pt-btn soon pt-tl" aria-disabled="true">${ci(IC.defi, 32)}<span><b>Défis</b><small>bientôt</small></span></div>`}${window.CVR ? CVR.tuile(me) : ""}</div>
${window.DSEM ? DSEM.carte() : `<div class="pt-btn soon pt-deco" aria-disabled="true">${ci(IC.deco, 44)}<span><b>La déco de la semaine</b><small>bientôt</small></span></div>`}
<div class="pt-row"><button class="pt-btn vio pt-gr" data-a="rmNewS">${ci(IC.salon, 36)}Créer un salon</button><button class="pt-btn tea pt-gr" data-a="rmCodeS">${ci(IC.code, 36)}Entrer un code</button></div>`;
  }
  /* ---------- Mes amis (étape 2) : demandes, En ligne, Favoris, Amis, Ajouter un ami ---------- */
  function ligne(f, p, e, nd) {
    const n = p.name || "Ami",
      v = fondDe(p),
      t = e.libre
        ? (e.joue ? e.joue + " · " : "") + "place libre"
        : e.joue
          ? "Joue à " + e.joue
          : e.on
            ? "En ligne"
            : e.der
              ? "Dernière visite : " + (/^(hier|longtemps)$/.test(depuis(e.der)) ? depuis(e.der) : "il y a " + depuis(e.der)) + " · " + (NOMAQ[v] || "Lagon")
              : NOMAQ[v] || "Lagon";
    return `<div class="pt-rw"><button class="pt-rwb" data-a="socProf" data-v="${esc2(f)}" aria-label="Profil de ${esc2(n)}"><span class="pt-avw">${avatar(f, p, " m")}${e.on ? '<i class="pt-on" aria-hidden="true"></i>' : ""}</span><span class="pt-rt"><b>${esc2(n)}</b><small${e.on ? "" : ' class="mu"'}>${esc2(t)}</small></span>${nd ? '<span class="pt-ci pt-nci" aria-label="Messages non lus"><i class="ndot pt-nd"></i></span>' : ""}</button>${e.libre ? `<button class="pt-gal" data-a="ptRej" data-v="${esc2(f)}">Rejoindre</button>` : ""}</div>`;
  }
  function amis(me) {
    const P = SO.P,
      uid = SO.uid,
      peut = SO.can && SO.got && !!SO.col,
      L = Object.entries(me.fr)
        .filter(([, x]) => x > 0)
        .map(([f]) => f)
        .filter((f) => P[f] && P[f].fr && P[f].fr[uid] > 0)
        .map((f) => ({ f, p: P[f], e: etat(f, P[f]), fv: fav(f) })),
      att = Object.keys(me.fr).filter((f) => me.fr[f] > 0 && P[f] && !(P[f].fr && P[f].fr[uid] > 0)),
      dem = TROUVE.recues(me),
      tri = (a, b) => b.e.der - a.e.der,
      en = L.filter((x) => x.e.on).sort(tri),
      fa = L.filter((x) => !x.e.on && x.fv).sort(tri),
      au = L.filter((x) => !x.e.on && !x.fv).sort(tri),
      bloc = (t, l) => (l ? `<h2 class="pt-h2 pt-h2s">${t}</h2><div class="pt-gl">${l}</div>` : "");
    let zn = "";
    try {
      zn = znAv();
    } catch (e) {}
    const zeni = `<div class="pt-rw"><button class="pt-rwb" data-a="cvOpen" data-v="zeni" aria-label="Discuter avec Zeni"><span class="pt-avw"><span class="pt-av zn m">${zn}</span></span><span class="pt-rt"><b>Zeni</b><small class="mu">Ton guide · toujours là</small></span>${nonLus("zeni") > 0 ? '<span class="pt-ci pt-nci"><i class="ndot pt-nd"></i></span>' : ""}</button></div>`;
    let adm = "";
    try {
      znAdm() && (adm = `<div class="pt-rw"><button class="pt-rwb" data-a="avOpen"><span class="pt-avw"><span class="pt-av zn m">${zn}</span></span><span class="pt-rt"><b>Avis reçus</b><small class="mu">Messagerie des avis envoyés à Zeni</small></span></button></div>`);
    } catch (e) {}
    const ligneL = (l) => l.map((x) => ligne(x.f, x.p, x.e, nonLus(x.f) > 0)).join("");
    return (
      `<div class="pt-corps pt-amis">` +
      dem
        .map((f) => TROUVE.carte(f, peut))
        .join("") +
      bloc("En ligne", ligneL(en)) +
      bloc("Favoris", ligneL(fa)) +
      bloc("Amis", ligneL(au) + zeni + adm) +
      bloc("Demandes envoyées", att.map((f) => TROUVE.attente(f, P[f])).join("")) +
      (L.length || att.length ? "" : `<p class="pt-vide">Pas encore d'amis au port. Donne ton code à quelqu'un, ou saisis le sien ci-dessous.</p>`) +
      `<p class="m${SO.mse ? " err" : ""}" id="soc-ms" role="status" aria-live="polite">${esc2(SO.ms)}</p>` +
      `<div class="pt-h2r"><h2 class="pt-h2 pt-h2s">Ajouter un ami</h2><small class="pt-cpt">${L.length + att.length} / 30 amis</small></div>` +
      `<div class="pt-btn tea pt-add"><div class="pt-addl">${ci(IC.ajout, 34)}<input class="pt-in" id="soc-in" type="text" maxlength="14" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Code de ton ami" aria-label="Code de ton ami" value="${esc2(SO.in)}"><button class="pt-btn vio pt-addb" data-a="socAdd"${peut ? "" : " disabled"}>Ajouter</button></div><p class="m${SO.merr ? " err" : ""}" id="soc-m" role="status" aria-live="polite">${esc2(SO.m)}</p><div class="pt-moncode"><span>Mon code : <b id="soc-code">${esc2(socFmt(me.code))}</b></span><button class="pt-wh" id="soc-cp" data-a="socCp">Copier</button></div></div>` +
      `</div>`
    );
  }
  /* ---------- profil fusionné (étape 3) : fiche du bateau + profil, pour un ami et pour moi ---------- */
  const COQ = (n) =>
    CLEZD.coq(n).replace('class="aqxc"', `class="aqxc pt-coq" role="img" aria-label="Palier d'aquarium ${n}"`);
  const IC2 = {
    ecrire: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.5h10a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5h-.5v2.5l-3-2.5H9A2.5 2.5 0 0 1 6.5 11V6A2.5 2.5 0 0 1 9 3.5z" fill="#5fc0ec" ${K}/><path d="M4.5 9h9a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3.5 3v-3h-1a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z" fill="#fff1c9" ${K}/><circle cx="6.6" cy="13.5" r="1" fill="#4a2210"/><circle cx="9" cy="13.5" r="1" fill="#4a2210"/><circle cx="11.4" cy="13.5" r="1" fill="#4a2210"/></svg>`,
    aquarium: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.8" y="6" width="18.4" height="13" rx="2" fill="#5fc0ec"/><path d="M3 18.4c2.6-1.8 5.2-2 7.8-1.2s5.6.7 10.2-1V19H3z" fill="#f2c57c"/><path d="M6.5 17.6c-.8-2.4.8-3.6 0-6" stroke="#1f8a4c" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M10.5 12.6c1.5-2.2 3.8-2.8 5.8-1.4l2.1-1.3v5.4l-2.1-1.3c-2 1.4-4.3.8-5.8-1.4z" fill="#ff8a2a" stroke="#4a2210" stroke-width="1.2" stroke-linejoin="round"/><rect x="2.8" y="6" width="18.4" height="13" rx="2" fill="none" stroke="#4a2210" stroke-width="1.6"/><rect x="1.8" y="3.8" width="20.4" height="2.6" rx="1.2" fill="#a8652e" stroke="#4a2210" stroke-width="1.3"/></svg>`,
    etoile: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7z" fill="#ffd16a" ${K}/><path d="M10.2 8.6l1.2-2.6" stroke="#fff6d8" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    etoileV: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7z" fill="none" stroke="#123a63" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    points: `<svg viewBox="0 0 24 24" fill="#123a63" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>`,
    go: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    crayon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16z" fill="#ffd16a" ${K}/><path d="M14 7l3 3" ${K}/></svg>`,
  };
  const jeuDe = (id) => (window.pjJeu ? pjJeu(id) : "undefined" != typeof ALL && ALL.find((x) => x.id === id));
  const icJeu = (id) => {
    try {
      const g = jeuDe(id);
      return g ? gSv(g) : "";
    } catch (e) {
      return "";
    }
  };
  const niv = (j) => {
    if (window.pjLab) return pjLab(j, 1);
    const u = window.PJ_U && PJ_U[j[0]];
    return u ? j[1] + " " + u : j[1] + " niv.";
  };
  const POS = [
    [26, 34, 0.9],
    [58, 52, 0.75],
    [34, 64, 0.6],
    [62, 28, 0.55],
  ];
  const MOIS = (ms) => (ms > 1e12 ? "Amis depuis " + new Date(ms).toLocaleDateString("fr", { month: "long", year: "numeric" }) : "");
  function profil(e, me, a) {
    const moi = e === SO.uid,
      p = a || {},
      g = p.g || null,
      nom = moi ? me.name || "Moi" : p.name || "Ami",
      et = moi ? { on: !0, joue: "", libre: !1, der: Date.now() } : etat(e, p),
      J = ((g && g.j) || []).filter((j) => jeuDe(j[0])),
      Q = p.qs || [],
      nAm = Object.values(me.fr || {}).filter((x) => x > 0).length,
      fv = !moi && fav(e),
      u = moi ? 0 : nonLus(e);
    let h = "";
    /* en-tête */
    h += `<div class="pt-phd"><button class="pt-ret" data-a="socPb" aria-label="Retour">${RET}</button><span class="pt-phs">${"amis" === SO.vw ? "Mes amis" : "cvs" === SO.vw ? "Conversations" : "Social"}</span>`;
    if (moi) h += me.code && me.nt > 0 ? `<button class="pt-wh pt-cod" data-a="ptCode">Code ami · <b>${esc2(socFmt(me.code))}</b></button>` : "";
    else
      h += `<button class="pt-ib${fv ? " on" : ""}" data-a="cvFav" data-v="${esc2(e)}" aria-pressed="${fv}" aria-label="${fv ? "Retirer des favoris" : "Mettre " + esc2(nom) + " en favori"}">${fv ? IC2.etoile : IC2.etoileV}</button><span class="pt-mnw"><button class="pt-ib" data-a="pfMenu" aria-haspopup="menu" aria-expanded="${SO.pm === e}" aria-label="Plus d'options (retirer, signaler, bloquer)">${IC2.points}</button>${
        SO.pm === e
          ? `<div class="pt-mn pf2-mn" role="menu"><button role="menuitem" data-a="socRm" data-v="${esc2(e)}">${SO.rm === e ? "Confirmer le retrait" : "Retirer cet ami"}</button><button role="menuitem" data-a="cvRep" data-v="${esc2(e)}">Signaler</button><button role="menuitem" class="rg" data-a="cvBlk" data-v="${esc2(e)}">${(() => {
              try {
                return cvBk(e);
              } catch (x) {
                return !1;
              }
            })() ? "Débloquer" : "Bloquer"}</button></div>`
          : ""
      }</span>`;
    h += `</div>`;
    /* identité : grand bateau */
    h += `<div class="pt-id"><div class="pt-gb">${et.on ? '<span class="pt-lt pt-lt2"></span>' : ""}<span class="pt-gav">${avatar(e, moi ? me : p, " g")}${g && g.x ? COQ(g.x) : moi ? (() => {
      try {
        return COQ(AQXP.niveau().L);
      } catch (x) {
        return "";
      }
    })() : ""}</span>${barque(couleur(e, moi ? me : p), et.on)}<i class="pt-eau" style="top:${112 - 34 + 90 * 0.78}px"></i></div><h1 class="pt-nom">${esc2(nom)}</h1>`;
    if (moi) h += `<span class="pt-pil2">Mon profil · ${nAm} / 30 amis</span>`;
    else {
      h += `<div class="pt-pils">${et.on ? '<span class="pt-enl"><i></i>En ligne</span>' : `<span class="pt-pil2">${esc2(et.masque ? "Statut masqué" : et.der ? "Dernière visite : " + (/^(hier|longtemps)$/.test(depuis(et.der)) ? depuis(et.der) : "il y a " + depuis(et.der)) : "Pas encore venu au port")}</span>`}${et.joue ? `<span class="pt-wh pt-jo"><i>${icJeu((p.pr || {}).g)}</i>joue à ${esc2(et.joue)}</span>` : ""}</div>`;
      const dp = MOIS(Math.abs((me.fr || {})[e] || 0));
      dp && (h += `<small class="pt-dep">${dp}</small>`);
    }
    h += `</div>`;
    /* statistiques */
    h += g
      ? `<div class="pt-st"><div class="pt-btn ora pt-st2"><b>${g.n}</b><small>niveaux terminés</small></div><div class="pt-btn ver pt-st2"><b>${g.p}<span>/${"undefined" != typeof SMX ? SMX : 100}</span></b><small>étapes du conte</small></div></div>`
      : `<p class="pt-vide">Pas encore de progression : ${moi ? "elle apparaîtra dans un instant." : "ton ami doit ouvrir Calmos avec la dernière version."}</p>`;
    /* actions */
    if (moi) h += `<button class="pt-wh pt-mod" data-a="pfEd">${ci(IC2.crayon, 34)}Modifier mon profil</button><button class="pt-wh pt-mod pv-bt" data-a="pvOpen">${ci(IC.cadenas, 34)}Confidentialité</button>`;
    else
      h +=
        `<button class="pt-btn vio pt-big" data-a="socJe" data-v="${esc2(e)}"><span class="pt-duo">${avatar(SO.uid, me, " d")}${avatar(e, p, " d")}</span><span class="pt-bt">Jouer ensemble</span><span class="pt-go">${IC2.go}</span></button>` +
        `<div class="pt-row"><span class="pt-ndw"><button class="pt-btn tea pt-mid" data-a="cvOpen" data-v="${esc2(e)}">${ci(IC2.ecrire)}Écrire</button>${u ? '<i class="ndot pt-nd"></i>' : ""}</span><button class="pt-btn ora pt-mid" data-a="ptDefi" data-v="${esc2(e)}">${ci(IC.defi)}Défier</button></div>` +
        `<div class="pt-row">${window.VITRINE ? `<button class="pt-btn ver pt-mid" data-a="vtOpen" data-v="${esc2(e)}">${ci(IC2.aquarium, 32)}<span class="pt-sm">Son aquarium</span></button>` : `<div class="pt-btn soon pt-mid" aria-disabled="true">${ci(IC2.aquarium, 32)}<span class="pt-sm">Son aquarium · bientôt</span></div>`}<div class="pt-btn soon pt-mid" aria-disabled="true">${ci(IC.cadenas, 32)}<span class="pt-sm">Bouteille · bientôt</span></div></div>`;
    /* nouvelles (étape 7) : celles de l'ami, ou mes bravos reçus */
    window.NOUV && (h += NOUV.profil(e, moi, nom));
    /* ma part de la déco de la semaine (étape 9) */
    moi && window.DSEM && (h += DSEM.profil());
    /* jeux préférés */
    h += `<h2 class="pt-h2 pt-h2s">${moi ? "Mes" : "Ses"} jeux préférés</h2>`;
    if (!moi && p && p.pv && 0 === p.pv.j) h += `<p class="pt-vide">${esc2(nom)} garde ses jeux préférés pour lui.</p>`;
    else if (!J.length) h += `<p class="pt-vide">${g && !g.j && !moi ? "Ton ami doit mettre à jour Calmos pour afficher ses jeux." : "Aucun niveau terminé pour l'instant."}</p>`;
    else {
      const j1 = J[0];
      h += `<div class="pt-btn ora pt-j1"><span class="pt-rk r1">1</span><div class="pt-j1t"><b><i class="pt-gi">${icJeu(j1[0])}</i>${esc2(nomJeu(j1[0]))}</b><span class="pt-wh pt-niv">${esc2(niv(j1))}</span></div></div>`;
      const reste = J.slice(1, SO.ptop ? 10 : 3);
      reste.length &&
        (h += `<div class="pt-gl">${reste
          .map((j, i) => `<div class="pt-rw pt-rwj"><span class="pt-rk r${Math.min(4, i + 2)}">${i + 2}</span><i class="pt-gi">${icJeu(j[0])}</i><b>${esc2(nomJeu(j[0]))}</b><span class="pt-wh pt-niv">${esc2(niv(j))}</span></div>`)
          .join("")}</div>`);
      J.length > 3 && (h += `<button class="pt-lien" data-a="pfTop" aria-expanded="${!!SO.ptop}">${SO.ptop ? "Masquer" : J.length === 4 ? "Voir le suivant" : "Voir les " + (Math.min(10, J.length) - 3) + " suivants"}</button>`);
    }
    /* aquariums en hublots */
    h += `<div class="pt-h2r pt-h2l"><h2 class="pt-h2 pt-h2s">${moi ? "Mes" : "Ses"} aquariums</h2>${Q.length ? `<span class="pt-nb">${Q.length}</span>` : ""}</div>`;
    h += Q.length
      ? `<div class="pt-hbs">${Q.map((q) => {
          const w = EAU[q.v] || EAU.a,
            fi = q.f
              .slice(0, 4)
              .map((id, i) => {
                const F = "undefined" != typeof FISH && FISH.find((x) => x.id === id);
                try {
                  return F ? `<i class="pt-hfi" style="left:${POS[i][0]}%;top:${POS[i][1]}%;--s:${POS[i][2]}">${fishSVG(F)}</i>` : "";
                } catch (x) {
                  return "";
                }
              })
              .join("");
          return `<button class="pt-hbw" data-a="${moi ? "vtMoi" : "vtOpen"}" data-v="${moi ? q.v : esc2(e) + "|" + q.v}" aria-label="${moi ? "Ouvrir" : "Visiter"} ${esc2(NOMAQ[q.v] || "Aquarium")}"><span class="pt-hb"><span class="pt-hv" data-pv2="${q.v}" data-z="1" style="--w1:${w[0]};--w2:${w[1]}"></span>${fi}<i class="pt-hr"></i></span><b>${esc2(NOMAQ[q.v] || "Aquarium")}</b><span class="pt-wh pt-niv">${q.n} poisson${q.n > 1 ? "s" : ""}</span></button>`;
        }).join("")}</div>`
      : `<p class="pt-vide">${moi ? "Tes aquariums apparaîtront ici." : "Ton ami doit mettre à jour Calmos pour montrer ses aquariums."}</p>`;
    return `<div class="pt-corps pt-pf">${h}</div>`;
  }

  /* ---------- « Le port est calme » (moins de 14 ans, ou 14–17 ans sans accord parental) ---------- */
  const famille = () => {
    try {
      return window.CalmosFamily && CalmosFamily.get();
    } catch (e) {
      return null;
    }
  };
  const ferme = () => {
    const f = famille();
    return !!f && !CalmosFamily.socialAllowed();
  };
  function calme() {
    const f = famille() || {},
      ado = "teen" === f.band;
    let zn = "";
    try {
      zn = znAv();
    } catch (e) {}
    return `<div class="pt-bande pt-seul"><div class="pt-b" aria-hidden="true"><span class="pt-bb"><span class="pt-lt"></span><span class="pt-avw"><span class="pt-av zn">${zn}</span></span>${barque("#3fa7c9", 1)}</span></div></div><div class="pt-corps pt-calme"><h2>Le port est calme pour l'instant</h2><p>Les amis, les messages, les bouteilles et la déco de la semaine s'ouvrent à <b>14 ans</b>.</p>${ado ? `<div class="pt-gl pt-pad"><p><b>Tu as entre 14 et 17 ans ?</b></p><p class="mu">Un parent ou un tuteur peut autoriser le Social sur cet appareil.</p><button class="pt-gal pt-gal2" data-fam="parent">Demander l'accord d'un parent</button></div>` : ""}<div class="pt-dp pt-pad"><p><b>En attendant</b></p><p class="mu">Tous les jeux, ton aquarium et l'histoire restent ouverts.</p><div class="pt-row"><button class="pt-wh pt-wg" data-a="tab" data-v="games">Jeux</button><button class="pt-wh pt-wg" data-a="tab" data-v="aqua">Bassin</button></div></div></div>`;
  }

  function accueil(me) {
    return `<div class="pt-bande" role="list" aria-label="Mes amis au port">${bande(me)}</div><div class="pt-corps">${pourToi(me)}${window.NOUV ? NOUV.accueil() : ""}<button class="pt-wh pv-bt pv-ac" data-a="pvOpen">${ci(IC.cadenas, 30)}Confidentialité</button><p class="m${SO.mse ? " err" : ""}" id="soc-ms" role="status" aria-live="polite">${esc2(SO.ms)}</p></div>${pvSheet(me)}`;
  }



  /* ---------- Confidentialité : statut en ligne (s) et nouvelles dans le fil (n), me.pv = {s, n, t} ----------
     r = trouvable par son pseudo, éteint par défaut (v2083, trouver.js).
     Affichée d'office à la première arrivée sur Social (me.pv absent), puis via le bouton « Confidentialité »
     (accueil et mon profil). Brouillon SO.pvD, enregistré d'un coup. Masqué = rien n'est publié (social.js). */
  function pvSheet(me) {
    if (!me || (me.pv && !SO.pvO)) return "";
    const d = SO.pvD || (SO.pvD = { s: me.pv ? me.pv.s : 1, n: me.pv ? me.pv.n : 1, j: me.pv && 0 === me.pv.j ? 0 : 1, r: me.pv && 1 === me.pv.r ? 1 : 0 });
    const ligne = (k, t, s) =>
      `<button class="pv-r${d[k] ? " on" : ""}" role="switch" aria-checked="${d[k] ? "true" : "false"}" data-a="pvT" data-v="${k}"><span class="pv-tx"><b>${t}</b><small>${s}</small></span><i class="pv-sw" aria-hidden="true"></i></button>`;
    /* la feuille s'arrête au-dessus de la barre de navigation (sinon « Valider » passe dessous) */
    const nv = document.getElementById("nav"),
      bas = nv ? Math.max(0, Math.round(window.innerHeight - nv.getBoundingClientRect().top)) + 6 : 0;
    return `<div class="pv-ov" style="bottom:${bas}px" role="dialog" aria-modal="true" aria-labelledby="pv-t"><div class="pv-p pv-fx"><h2 id="pv-t">Ta confidentialité</h2><div class="pv-df"><p class="pv-i">Choisis qui voit quoi. Tu peux changer d'avis quand tu veux, avec le bouton « Confidentialité ».</p><h3 class="pv-q">Seuls tes amis le voient</h3>${ligne("s", "Mon statut en ligne", "Tes amis voient quand tu es en ligne, à quel jeu tu joues et ta dernière visite.")}${ligne("n", "Mes nouvelles dans le fil", "Ton niveau atteint et tes nouveaux animaux apparaissent dans « Quoi de neuf » chez tes amis.")}${ligne("j", "Mes jeux préférés", "Tes 10 jeux les plus joués, avec ton nombre de niveaux terminés, apparaissent sur ton profil.")}${TROUVE.adulte() ? `<h3 class="pv-q">Tous les joueurs adultes</h3>${ligne("r", "Me trouver par mon pseudo", "Un joueur qui écrit ton pseudo en entier voit ce pseudo et ton Zeni, et peut te demander en ami. Il ne peut pas t'écrire sans ton accord.")}` : ""}</div><div class="pv-ac2">${me.pv ? '<button class="pt-wh" data-a="pvX">Annuler</button>' : ""}<button class="pt-gal pt-gal2" data-a="pvOk">Valider</button></div></div></div>`;
  }
  Object.assign(act, {
    pvOpen: () => {
      const m = st.get("soc:me", null);
      ((SO.pvO = 1), (SO.pvD = { s: m && m.pv ? m.pv.s : 1, n: m && m.pv ? m.pv.n : 1, j: m && m.pv && 0 === m.pv.j ? 0 : 1, r: m && m.pv && 1 === m.pv.r ? 1 : 0 }), socRefresh());
    },
    pvX: () => ((SO.pvO = 0), (SO.pvD = null), socRefresh()),
    pvT: (k) => {
      SO.pvD && ("s" === k || "n" === k || "j" === k || "r" === k) && ((SO.pvD[k] = SO.pvD[k] ? 0 : 1), socRefresh());
    },
    pvOk: () => {
      const m = st.get("soc:me", null),
        d = SO.pvD;
      if (!m || !d) return;
      m.pv = { s: d.s ? 1 : 0, n: d.n ? 1 : 0, j: d.j ? 1 : 0, r: d.r && TROUVE.adulte() ? 1 : 0, t: Math.max(Date.now(), ((m.pv && +m.pv.t) || 0) + 1) };
      (m.pv.s || delete m.pr, m.pv.n || (m.nw = []));
      st.set("soc:me", m);
      ((SO.pvO = 0), (SO.pvD = null), socLater(), socRefresh());
      try {
        shToast("Confidentialité enregistrée ✓");
      } catch (e) {}
    },
  });

  /* ---------- Discussion (étape 5) : onglets Écrire, Autocollants, Défier, Cartes (bientôt) ---------- */
  const ICV = {
    msg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3.5h10a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5h-.5v2.5l-3-2.5H9A2.5 2.5 0 0 1 6.5 11V6A2.5 2.5 0 0 1 9 3.5z" fill="#5fc0ec" ${K}/><path d="M4.5 9h9a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-3.5 3v-3h-1a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z" fill="#fff1c9" ${K}/><circle cx="6.6" cy="13.5" r="1" fill="#4a2210"/><circle cx="9" cy="13.5" r="1" fill="#4a2210"/><circle cx="11.4" cy="13.5" r="1" fill="#4a2210"/></svg>`,
    stk: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h14a1.5 1.5 0 0 1 1.5 1.5v9.5l-6 6H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z" fill="#ff8fb1" ${K}/><path d="M20.5 14.5h-4.5a1.5 1.5 0 0 0-1.5 1.5v4.5z" fill="#ffd6e2" ${K}/><path d="M12 15.6s-4-2.4-4-5.2a2.2 2.2 0 0 1 4-1.3 2.2 2.2 0 0 1 4 1.3c0 2.8-4 5.2-4 5.2z" fill="#fff" ${K}/></svg>`,
    def: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 7.5h9.6c2.6 0 4.4 2.2 4.8 5l.6 3.6c.3 2-1.6 3.4-3.2 2.2L16 16.2H8l-3 2.1c-1.6 1.2-3.5-.2-3.2-2.2l.6-3.6c.4-2.8 2.2-5 4.8-5z" fill="#8a72e8" ${K}/><path d="M7.5 10.4v3.6M5.7 12.2h3.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="15.8" cy="11" r="1.2" fill="#ff6b5a" stroke="#4a2210" stroke-width=".9"/><circle cx="18" cy="13.2" r="1.2" fill="#ffd16a" stroke="#4a2210" stroke-width=".9"/></svg>`,
    crd: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="11" height="15" rx="2" fill="#b9a4ff" ${K} transform="rotate(-10 9 12.5)"/><rect x="9.5" y="4" width="11" height="15" rx="2" fill="#7fd8a5" ${K}/><path d="M15 8.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z" fill="#fff"/></svg>`,
    env: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5L21 4l-5.5 16.5-3.8-6.4z" fill="#5fc0ec" ${K}/><path d="M11.7 14.1L21 4" ${K}/></svg>`,
  };
  const JEUX2 = [
    ["carcache", "Carcaché"],
    ["chess", "Échecs"],
    ["scrabble", "Motuiles"],
    ["draughts", "Dames"],
    ["hoho", "HoHo"],
    ["airhockey", "Air hockey"],
    ["billard", "Billard"],
  ];
  const actif = (f) => SO.cv === f && f && "zeni" !== f && "__av" !== f && !!document.querySelector("#soc .port.v-cv");
  const jour = (t) => {
    const a = new Date(t),
      n = new Date(),
      j = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
    return j <= 0 ? "Aujourd'hui" : 1 === j ? "Hier" : a.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  };
  const heure = (t) => new Date(t).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  function liste(f) {
    const nm = cvNm(f),
      M = cvMsgs(f),
      S = CV.seen[f] || (CV.seen[f] = new Map()),
      N = performance.now();
    let q = 0,
      E = "", // états des défis : un défi qui expire fait redessiner la liste
      dj = "";
    const A = (x) => {
      const k = x.t + ":" + x.me;
      S.has(k) || S.set(k, N + 55 * Math.min(q++, 8));
      const el = N - S.get(k);
      return el > 650 ? "" : ` nw" style="--d:${Math.round(-el)}ms`;
    };
    const h = M.map((x) => {
      const j = jour(x.t);
      let o = j !== dj ? `<p class="pt-cvj"><span>${esc2(j)}</span></p>` : "";
      dj = j;
      if ("bqt" === x.k && window.BQJ) return o + BQJ.message(x, " pt-cs" + A(x), heure(x.t));
      if ("stk" === x.k) return o + `<div class="cvs pt-cs${x.me ? " me" : ""}${A(x)}">${stkSvg(x.s)}<small>${heure(x.t)}</small></div>`;
      if ("inv" === x.k) {
        /* v2084 : seul un défi encore jouable garde sa couleur et son bouton (defis-vivants.js) */
        const s = CVD.etat(f, x, 1),
          vit = "ok" === s,
          live = vit && x.me && cvLive(x.g, f);
        E += s[0];
        if (!vit)
          return o + `<div class="pt-cx${x.me ? " me" : ""}${A(x)}"><span class="pt-ci">${ICV.def}</span><p>${esc2(cvTxt(x, nm))}<small>${T(CVX[x.g] || CVD.MOT[s])} · ${heure(x.t)}</small></p></div>`;
        return (
          o +
          `<div class="pt-btn vio pt-ci2${x.me ? " me" : " pt-cok"}${A(x)}">${ci(ICV.def)}<p><b>${esc2(cvTxt(x, nm))}</b><small>${T(x.me ? (live ? "partie en cours" : "invitation envoyée") : "à toi de jouer")} · ${heure(x.t)}</small></p>${
            x.me ? (live ? `<button class="pt-wh" data-a="cvRes" data-v="${esc2(x.g)}">Revenir</button>` : "") : `<button class="pt-wh" data-a="cvGo" data-v="${esc2(cvGoV(x))}">Jouer</button>`
          }</div>`
        );
      }
      const code = !x.me && CVD.code(x),
        s = code ? CVD.etat(f, x, 1) : "";
      E += s[0] || "";
      return o + `<div class="pt-cm${x.me ? " me" : ""}${A(x)}"><p>${esc2(x.x)}</p>${"ok" === s ? `<button class="pt-wh" data-a="rmJoinMsg" data-v="${code}">Rejoindre le salon</button>` : s && "att" !== s ? '<small class="pt-csf">Salon fermé</small>' : ""}<small>${heure(x.t)}</small></div>`;
    }).join("");
    return {
      k: M.map((x) => x.t + ":" + x.me).join(",") + "|" + E + "|" + M.length,
      h: h || `<p class="pt-cvv">${T("Aucun message pour l'instant. Dis bonjour à {n} !", { n: esc2(nm) })}</p>`,
    };
  }
  function bas(f) {
    const nm = cvNm(f),
      P = SO.cvPn || "msg";
    let pn = "";
    if ("msg" === P)
      pn = `<div class="pt-cvf"><input class="pt-cvin" id="soc-cvin" type="text" maxlength="300" autocomplete="off" placeholder="Écris un message…" aria-label="Écrire à ${esc2(nm)}" value="${esc2(SO.cvIn || "")}" enterkeyhint="send"><button class="pt-gal pt-cvsend" data-a="cvSendB" aria-label="Envoyer">${ICV.env}</button></div>`;
    else if ("stk" === P)
      pn = `<div class="pt-cvsk">${Object.keys(STK)
        .map((k) => `<button class="pt-cvsb" data-a="stkSend" data-v="${k}" aria-label="Envoyer l'autocollant ${esc2(STK[k].t || STK[k].l)}">${stkSvg(k)}</button>`)
        .join("")}</div>`;
    else if ("def" === P)
      pn = `<small class="pt-cvt">Inviter ${esc2(nm)} à une partie</small><div class="pt-cvg">${JEUX2.map(([g, n]) => `<button class="pt-btn vio pt-cvgb" data-a="cvPg" data-v="${g}:${esc2(f)}">${n}</button>`).join("")}</div>${window.DEFIS ? DEFIS.bouton(f) : `<div class="pt-btn soon pt-cvds" aria-disabled="true">${ci(IC.defi, 32)}<span>Défi de score sur un niveau · bientôt</span></div>`}`;
    else pn = `<div class="pt-btn soon pt-cvds pt-cvcr" aria-disabled="true">${ci(IC.cadenas)}<p><b>Bouteilles de cartes · bientôt</b><small>Tu pourras envoyer une carte en double à ${esc2(nm)}.</small></p></div>`;
    const T = (k, t) => `<button role="tab" class="pt-cvtb${P === k ? " on" : ""}" aria-selected="${P === k}" data-a="ptCvT" data-v="${k}">${ci(ICV[k], 34)}${t}</button>`;
    return `${SO.cvErr ? `<p class="pt-mms err">${esc2(SO.cvErr)}</p>` : ""}<div class="pt-cvpn">${pn}</div><div class="pt-cvtabs" role="tablist">${T("msg", "Écrire")}${T("stk", "Autocollants")}${T("def", "Défier")}${T("crd", "Cartes")}</div>`;
  }
  function discussion(f, me) {
    const p = SO.P[f] || {},
      nm = cvNm(f),
      et = etat(f, p),
      fv = fav(f),
      L = liste(f),
      sta = et.on ? "En ligne" + (et.joue ? " · " + et.joue : "") : et.der ? (/^(hier|longtemps)$/.test(depuis(et.der)) ? "Vu " + depuis(et.der) : "Vu il y a " + depuis(et.der)) : "";
    return `<div class="pt-corps pt-cvc"><section class="cvw pt-cvw" data-f="${esc2(f)}"><div class="pt-cvh"><button class="pt-ret" data-a="cvBack" aria-label="Retour">${RET}</button><button class="pt-cvp" data-a="cvProf" data-v="${esc2(f)}" aria-label="Voir le profil de ${esc2(nm)}">${avatar(f, p, " m")}<span><b>${esc2(nm)}</b>${sta ? `<small${et.on ? ' class="on"' : ""}>${esc2(sta)}</small>` : ""}</span></button><button class="pt-ib${fv ? " on" : ""}" data-a="cvFav" data-v="${esc2(f)}" aria-pressed="${fv}" aria-label="${fv ? "Retirer " + esc2(nm) + " des favoris" : "Mettre " + esc2(nm) + " en favori"}">${fv ? IC2.etoile : IC2.etoileV}</button></div><i class="pt-eau" style="top:62px"></i><div class="cvl pt-cvl" id="cvl" data-k="${esc2(L.k)}">${L.h}</div><div class="cvbt pt-cvbt" id="cvbt">${bas(f)}</div></section></div>`;
  }
  const _cvList = window.cvList;
  window.cvList = cvList = function (f) {
    return actif(f) ? liste(f) : _cvList.apply(this, arguments);
  };
  const _cvBottom = window.cvBottom;
  window.cvBottom = cvBottom = function (f) {
    return actif(f) ? bas(f) : _cvBottom.apply(this, arguments);
  };
  const _cvOpen = act.cvOpen,
    _cvBack = act.cvBack,
    _stk = act.stkSend;
  Object.assign(act, {
    cvOpen: (f) => {
      const de = SO.pf;
      (_cvOpen(f), (SO.cvDe = de && de !== SO.uid ? de : ""));
    },
    cvBack: () => {
      const de = SO.cvDe;
      ((SO.cvDe = ""), de && SO.P[de] ? ((SO.cv = ""), (SO.pf = de), (SO.h = ""), socRefresh(), window.scrollTo(0, 0)) : _cvBack());
    },
    ptDefi: (f) => {
      (act.cvOpen(f), (SO.cvPn = "def"), (SO.h = ""), socRefresh(), cvScroll());
    },
    ptCvT: (k) => {
      ((SO.cvPn = k), (SO.cvPt = performance.now()), cvBot() || ((SO.h = ""), socRefresh()), cvScroll());
      "msg" === k &&
        setTimeout(() => {
          const i = document.getElementById("soc-cvin");
          i && i.focus();
        }, 60);
    },
    stkSend: (k) => {
      const garde = actif(SO.cv);
      (_stk(k), garde && ((SO.cvPn = "stk"), cvBot()));
    },
  });

  /* ---------- « Modifier mon profil » (étape 4) : brouillon SO.pe, enregistré d'un coup ---------- */
  const NOMC = { "#c0547a": "framboise", "#8a72e8": "mauve", "#3fa7c9": "bleu", "#4fb38a": "vert", "#e8a23c": "jaune", "#d8643c": "rouge", "#6b7fd6": "indigo", "#b0a28a": "bois" };
  const avDe = (m) => avSorte(m && m.av);
  function brouillon(me) {
    let pf = "a";
    try {
      pf = pjFond({ qs: pjAqs(), pf: me.pf });
    } catch (e) {}
    const av = avDe(me);
    return { nm: me.nt > 0 ? me.name || "" : "", av, ph: "p" === av.k ? av.v : "", tab: av.k, pf, bc: couleur(SO.uid, me) };
  }
  function modifier(me) {
    const d = SO.pe || (SO.pe = brouillon(me));
    let Q = [];
    try {
      Q = pjAqs();
    } catch (e) {}
    Q.some((q) => q.v === d.pf) || Q.unshift({ v: d.pf });
    let h = `<div class="pt-phd pt-mhd"><button class="pt-ret" data-a="pfEdX" aria-label="Retour à mon profil">${RET}</button><h1 class="pt-mti">Modifier mon profil</h1></div>`;
    /* aperçu */
    h += `<div class="pt-id"><div class="pt-gb pt-mgb"><span class="pt-gav">${avatar(SO.uid, { av: d.av }, " g pt-mav", d.pf)}</span>${barque(d.bc, 0)}<i class="pt-eau" style="top:${84 - 26 + 70 * 0.78}px"></i></div></div>`;
    /* pseudo */
    h += `<section class="pt-msec"><h2 class="pt-h2 pt-mh2"><label for="pt-nm">Mon pseudo</label></h2><input class="pt-min" id="pt-nm" type="text" maxlength="20" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${esc2(d.nm)}" placeholder="Ton pseudo"><small class="pt-mnote">20 caractères au plus · visible par tes amis</small></section>`;
    /* le Zeni du joueur (shared/ui/zeni-ecran.js) */
    h += `<section class="pt-msec"><h2 class="pt-h2 pt-mh2">Mon Zeni</h2><div class="pt-gl pt-mph"><span class="pt-mch pt-mzj" aria-hidden="true">${ZJ.cadre() ? qzGuy("").replace(/viewBox="[^"]+"/, `viewBox="${ZJ.cadre()}"`) : qzGuy("")}</span><div class="pt-mpb"><button class="pt-gal pt-mlab" data-a="zjO">Changer mon Zeni</button><small class="pt-mnote">Il t’accompagne dans les jeux et les histoires.</small></div></div></section>`;
    /* photo : mon Zeni (par défaut), Poisson ou Photo */
    const tab = (k, t) => `<button role="tab" class="pt-mtab${d.tab === k ? " on" : ""}" aria-selected="${d.tab === k}" data-a="ptMt" data-v="${k}">${t}</button>`;
    h += `<section class="pt-msec"><h2 class="pt-h2 pt-mh2">Ma photo</h2><div class="pt-mtabs" role="tablist">${tab("z", "Zeni")}${tab("f", "Poisson")}${tab("p", "Photo")}</div>`;
    if ("z" === d.tab) {
      const a = "z" === d.av.k,
        w = EAU[d.pf] || EAU.a;
      h += `<div class="pt-gl pt-mph"><button class="pt-mch${a ? " on" : ""}" style="--w1:${w[0]};--w2:${w[1]}" data-a="ptMz" aria-pressed="${a}" aria-label="Mon Zeni">${avZeni(ZJ.look())}</button><small class="pt-mnote">${ZJ.look().k ? "Ton Zeni et son ami. Si tu le changes, ta photo change aussi." : "Ton Zeni. Donne-lui un ami dans « Changer mon Zeni », il sera sur ta photo."}</small></div>`;
    } else if ("p" === d.tab) {
      const a = "p" === d.av.k;
      h += `<div class="pt-gl pt-mph">${d.ph ? `<button class="pt-mch${a ? " on" : ""}" data-a="ptMp" aria-pressed="${a}" aria-label="Ma photo"><img src="${d.ph}" alt=""></button>` : `<span class="pt-mch pt-mvid" aria-hidden="true">${IC2.crayon || ""}</span>`}<div class="pt-mpb"><label class="pt-gal pt-mlab" for="soc-ph" role="button">${d.ph ? "Choisir une autre photo" : "Choisir une photo"}</label><input type="file" id="soc-ph" accept="image/*" hidden><small class="pt-mnote">Une photo carrée, visible par tes amis.</small></div></div>`;
    } else {
      let f = [];
      try {
        const o = aqRead().f || {};
        f = FISH.filter((x) => o[x.id] && "rouge" !== x.id);
      } catch (e) {}
      const R = ROUGE(),
        L = (R ? [R] : []).concat(f),
        w = EAU[d.pf] || EAU.a;
      h += `<div class="pt-gl pt-mfi" role="group" aria-label="Poissons">${L.map((x) => {
        const on = "f" === d.av.k && d.av.v === x.id;
        let sv = "";
        try {
          sv = fishSVG(x);
        } catch (e) {}
        return `<button class="pt-mch${on ? " on" : ""}" style="--w1:${w[0]};--w2:${w[1]}" data-a="ptMf" data-v="${esc2(x.id)}" aria-pressed="${on}" aria-label="${esc2(x.n)}">${sv}</button>`;
      }).join("")}</div><small class="pt-mnote">Les poissons de tes aquariums. Le poisson rouge est celui de tout le monde.</small>`;
    }
    h += `</section>`;
    /* arrière-plan : vignette d'un aquarium débloqué */
    h += `<section class="pt-msec"><h2 class="pt-h2 pt-mh2">Arrière-plan</h2><div class="pt-mfd">${Q.map((q) => {
      const on = q.v === d.pf,
        w = EAU[q.v] || EAU.a;
      return `<button class="pt-mfb${on ? " on" : ""}" data-a="ptMd" data-v="${q.v}" aria-pressed="${on}"><span class="pt-hb pt-mhb"><span class="pt-hv" data-pv2="${q.v}" data-z="1" style="--w1:${w[0]};--w2:${w[1]}"></span><i class="pt-hr"></i></span>${esc2(COURTAQ[q.v] || NOMAQ[q.v] || "Aquarium")}</button>`;
    }).join("")}</div><small class="pt-mnote">Les aquariums que tu as débloqués, derrière ta photo.</small></section>`;
    /* barque */
    h += `<section class="pt-msec"><h2 class="pt-h2 pt-mh2">Ma barque</h2><div class="pt-mbq">${COUL.map((c) => `<button class="pt-mbb${c === d.bc ? " on" : ""}" data-a="ptMb" data-v="${c}" aria-pressed="${c === d.bc}" aria-label="Barque ${NOMC[c] || ""}">${barque(c, 0)}</button>`).join("")}</div></section>`;
    SO.ms && (h += `<p class="pt-mms${SO.mse ? " err" : ""}" role="status">${esc2(SO.ms)}</p>`);
    SO.can || (h += `<p class="pt-mms err" role="status">Connexion au port impossible pour l'instant : réessaie dans un moment.</p>`);
    h += `<div class="pt-mact"><button class="pt-wh pt-mann" data-a="pfEdX">Annuler</button><button class="pt-gal pt-mok" data-a="ptMok"${SO.can ? "" : " disabled"}>Enregistrer</button></div>`;
    return `<div class="pt-corps pt-pf pt-mod2">${h}</div>`;
  }
  const COURTAQ = { a: "Lagon", b: "Atlantide", c: "Zen", d: "Abysses", e: "Récif", f: "Étoiles", h: "Mangrove", po: "Polaire" };
  /* la photo choisie va dans le brouillon tant que l'éditeur est ouvert */
  const _setAv = window.socSetAv;
  window.socSetAv = socSetAv = function (k, v) {
    if (SO.ped && SO.pe && SO.pf === SO.uid) {
      "p" === k ? ((SO.pe.ph = v), (SO.pe.av = { k, v }), (SO.pe.tab = "p")) : (SO.pe.av = { k: k || "z", v: v || "" });
      return ((SO.ms = ""), (SO.mse = !1), socRefresh());
    }
    return _setAv.apply(this, arguments);
  };
  function enregistrer() {
    const m = st.get("soc:me", null),
      d = SO.pe;
    if (!m || !d || !SO.can) return;
    const nm = String(d.nm || "").replace(/\s+/g, " ").trim().slice(0, 20);
    if (!nm) return ((SO.ms = "Choisis un pseudo (20 caractères au plus)."), (SO.mse = !0), socRefresh());
    const now = Date.now(),
      t = (o) => Math.max(now, ((o && +o.t) || 0) + 1),
      a0 = avDe(m);
    nm !== m.name && ((m.name = nm), (m.nt = Math.max(now, (+m.nt || 0) + 1)));
    (a0.k !== d.av.k || a0.v !== d.av.v) && (m.av = { k: d.av.k, v: d.av.v, t: t(m.av) });
    let pf0 = "";
    try {
      pf0 = pjFond({ qs: pjAqs(), pf: m.pf });
    } catch (e) {}
    d.pf !== pf0 && (m.pf = { v: d.pf, t: t(m.pf) });
    COUL.includes(d.bc) && d.bc !== m.bc && (m.bc = d.bc);
    st.set("soc:me", m);
    ((SO.ped = 0), (SO.pe = null), (SO.ms = ""), (SO.mse = !1), (SO.h = ""), socLater(), socRefresh(), window.scrollTo(0, 0));
    try {
      shToast("Profil enregistré ✓");
    } catch (e) {}
  }
  Object.assign(act, {
    pfEd: () => {
      const m = st.get("soc:me", null);
      m && ((SO.ped = 1), (SO.pe = brouillon(m)), (SO.ms = ""), (SO.mse = !1), socRefresh(), window.scrollTo(0, 0));
    },
    pfEdX: () => {
      ((SO.ped = 0), (SO.pe = null), (SO.ms = ""), (SO.mse = !1), socRefresh(), window.scrollTo(0, 0));
    },
    ptMt: (k) => {
      SO.pe && ((SO.pe.tab = "p" === k || "f" === k ? k : "z"), socRefresh());
    },
    ptMz: () => {
      SO.pe && ((SO.pe.av = { k: "z", v: "" }), socRefresh());
    },
    ptMp: () => {
      SO.pe && SO.pe.ph && ((SO.pe.av = { k: "p", v: SO.pe.ph }), socRefresh());
    },
    ptMf: (v) => {
      if (!SO.pe) return;
      let ok = "rouge" === v;
      try {
        ok = ok || (FISH.some((x) => x.id === v) && !!aqRead().f[v]);
      } catch (e) {}
      ok && ((SO.pe.av = { k: "f", v }), socRefresh());
    },
    ptMd: (v) => {
      if (!SO.pe) return;
      let ok = !1;
      try {
        ok = pjAqs().some((q) => q.v === v);
      } catch (e) {}
      ok && ((SO.pe.pf = v), socRefresh());
    },
    ptMb: (c) => {
      SO.pe && COUL.includes(c) && ((SO.pe.bc = c), socRefresh());
    },
    ptMok: enregistrer,
  });
  document.addEventListener("input", (e) => {
    e.target && "pt-nm" === e.target.id && SO.pe && (SO.pe.nm = e.target.value);
  });
  document.addEventListener("keydown", (e) => {
    e.target && "pt-nm" === e.target.id && "Enter" === e.key && (e.preventDefault(), enregistrer());
  });

  /* ---------- branchement sur socBody / socScreen / socRefresh ---------- */
  const _body = window.socBody;
  window.socBody = socBody = function () {
    const m = moment();
    if (ferme()) return scene(m, calme(), " v-calme");
    if (SO.cv) {
      const me = st.get("soc:me", null);
      return "zeni" !== SO.cv && "__av" !== SO.cv && me && me.fr && me.fr[SO.cv] > 0 ? scene(m, discussion(SO.cv, me), " v-cv") : _body.apply(this, arguments);
    }
    if (SO.pf) {
      const me = st.get("soc:me", null);
      if (!me || !(SO.pf === SO.uid || me.fr[SO.pf] > 0)) return _body.apply(this, arguments);
      SO.pfVu !== SO.pf && ((SO.pfVu = SO.pf), (SO.pm = ""), (SO.ptop = !1), (SO.ped = 0), (SO.pe = null));
      if (SO.ped && SO.pf === SO.uid) return scene(m, modifier(me), " v-pf v-mod");
      return scene(m, profil(SO.pf, me, SO.pf === SO.uid ? socSelf(me) : SO.P[SO.pf]) + (SO.pf === SO.uid ? pvSheet(me) : ""), " v-pf");
    }
    const me = st.get("soc:me", null),
      pret = "na" !== SO.st && (SO.can || (me && me.code)) && SO.got && me && me.code && me.nt > 0;
    if (!pret) return scene(m, `<div class="pt-corps pt-att">${_body.apply(this, arguments)}</div>`);
    if ("defis" === SO.vw && window.DEFIS) return scene(m, DEFIS.page(me), " v-amis v-defis");
    if ("deco" === SO.vw && window.DSEM) return scene(m, DSEM.page(me), " v-amis v-deco");
    if ("cvs" === SO.vw && window.CVR) return scene(m, CVR.page(me), " v-amis v-cvs");
    return "amis" === SO.vw ? scene(m, amis(me), " v-amis") : scene(m, accueil(me));
  };
  const _scr = window.socScreen;
  window.socScreen = socScreen = function () {
    SO.vw = "";
    if (ferme()) {
      ((cur = null), (origin = "home"), nv("soc"), (mt = "m"), (SO.h = ""));
      app.innerHTML = `<header class="top"><h1>Social</h1><div class="tr"><div class="chip">🫧 ${FLX()}</div></div></header><div id="soc" class="soc"></div>`;
      return (socRefresh(), window.scrollTo(0, 0));
    }
    return _scr.apply(this, arguments);
  };
  /* en-tête : « Mes amis » avec un bouton retour vers le port */
  const RET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="#123a63" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function entete() {
    const h = document.querySelector("#app > header.top"),
      t = h && h.querySelector("h1");
    /* socRefresh passe aussi quand un profil arrive pendant qu'on est ailleurs : ne pas toucher au titre des autres pages */
    if (!t || !document.getElementById("soc")) return;
    const a = ["amis", "defis", "deco", "cvs"].includes(SO.vw) && !SO.cv && !SO.pf && !!document.querySelector("#soc .port.v-amis"),
      x = a ? ("defis" === SO.vw ? "Défis" : "deco" === SO.vw ? "La déco de la semaine" : "cvs" === SO.vw ? "Conversations" : "Mes amis") : "Social";
    t.textContent !== x && (t.textContent = x);
    let b = h.querySelector(".pt-ret");
    a && !b && ((b = document.createElement("button")), (b.className = "pt-ret"), (b.dataset.a = "ptPort"), b.setAttribute("aria-label", "Retour au port"), (b.innerHTML = RET), h.insertBefore(b, t));
    !a && b && b.remove();
    h.classList.toggle("pt-hamis", a);
    h.classList.toggle("pt-hdeco", a && "deco" === SO.vw);
    h.classList.toggle("pt-hpf", !!document.querySelector("#soc .port.v-pf, #soc .port.v-cv"));
  }
  /* peinture des arrière-plans d'avatar (vignette de l'aquarium), une par image, sans bloquer ;
     chaque peinture est gardée en cache (fond|taille|zoom) et recopiée tout de suite au rendu suivant :
     sinon chaque socRefresh remettait l'eau unie une image avant de repeindre (clignotement) */
  let file = [],
    tf = 0;
  const CVC = new Map();
  const cle = (el) => {
    const d = Math.min(2, window.devicePixelRatio || 1),
      w = Math.round(Math.max(40, el.getBoundingClientRect().width || 40) * d);
    return [el.dataset.pv2 + "|" + w + "|" + (el.dataset.z || ""), w];
  };
  const coller = (el, src, w) => {
    const c = document.createElement("canvas");
    c.width = c.height = w;
    try {
      c.getContext("2d").drawImage(src, 0, 0);
    } catch (e) {
      return !1;
    }
    (el.insertBefore(c, el.firstChild), (el.dataset.ok = 1));
    return !0;
  };
  /* recopie immédiate des fonds déjà peints ; renvoie ceux qui restent à peindre */
  const depuisCache = (L) =>
    L.filter((el) => {
      const [k, w] = cle(el),
        c = CVC.get(k);
      return !(c && coller(el, c, w));
    });
  const peindre = () => {
    tf = 0;
    const el = file.shift();
    if (el && el.isConnected && !el.dataset.ok && window.AQMES) {
      const [k, w] = cle(el);
      let src = CVC.get(k);
      if (src) coller(el, src, w);
      else {
        try {
          src = AQMES.vignette(el.dataset.pv2);
        } catch (e) {}
        if (src) {
          const c = document.createElement("canvas"),
            z = Math.max(w / src.width, w / src.height) * (el.dataset.z ? +el.dataset.z : 1.35),
            sw = w / z,
            sh = w / z;
          c.width = c.height = w;
          try {
            c.getContext("2d").drawImage(src, (src.width - sw) / 2, (src.height - sh) * 0.7, sw, sh, 0, 0, w, w);
            (CVC.size > 80 && CVC.clear(), CVC.set(k, c));
            coller(el, c, w);
          } catch (e) {}
        }
      }
    }
    file.length && (tf = requestAnimationFrame(peindre));
  };
  const calerNav = (p) => {
    const n = document.getElementById("nav");
    p.style.setProperty("--pnav", (n && !n.hidden ? n.offsetHeight : 0) + "px");
    /* le ciel descend jusqu'à la ligne d'eau des barques (78 % de leur hauteur) */
    const q = p.querySelector(".pt-eau") || p.querySelector(".pt-b"),
      a = document.getElementById("app");
    if (q && a) {
      /* position SANS les transformations : le repère est dans le grand bateau qui se balance (ptBob, ±4 px et ±2°) ;
         getBoundingClientRect donnait une hauteur différente à chaque socRefresh et le ciel sautait */
      let y = 0,
        e = q;
      for (;;) {
        const o = e.offsetParent;
        y += e.offsetTop;
        if (!o) break;
        const cs = getComputedStyle(o);
        if ("none" === cs.transform && "none" === cs.animationName) {
          y += o.getBoundingClientRect().top + o.clientTop - o.scrollTop;
          break;
        }
        e = o;
      }
      const h = Math.round(y + (q.classList.contains("pt-eau") ? 0 : 52) - a.getBoundingClientRect().top);
      h > 40 && p.style.getPropertyValue("--pciel") !== h + "px" && p.style.setProperty("--pciel", h + "px");
    }
  };
  const _ref = window.socRefresh;
  window.socRefresh = socRefresh = function () {
    const b = document.querySelector("#soc .pt-bande"),
      x = b ? b.scrollLeft : 0;
    const r = _ref.apply(this, arguments);
    entete();
    const p = document.querySelector("#soc .port");
    if (p) {
      calerNav(p);
      const b2 = p.querySelector(".pt-bande");
      b2 && b2 !== b && x && (b2.scrollLeft = x);
      file = depuisCache([...p.querySelectorAll("[data-pv2]:not([data-ok])")]);
      file.length && !tf && (tf = requestAnimationFrame(peindre));
    }
    return r;
  };
  /* le ciel et les étiquettes suivent l'heure */
  setInterval(() => {
    try {
      socOn() && !document.hidden && socRefresh();
    } catch (e) {}
  }, MIN);
  addEventListener("resize", () => {
    const p = document.querySelector("#soc .port");
    p && calerNav(p);
  });

  /* ---------- « Lire un bateau » ---------- */
  function aide() {
    if (document.getElementById("ptleg")) return;
    const ex = (lt, c, av, extra) => `<div class="pt-sw">${lt ? '<span class="pt-lt"></span>' : ""}<span class="pt-avw">${av}${extra || ""}</span>${barque(c, lt)}</div>`,
      r = ROUGE();
    let f = "";
    try {
      f = r ? fishSVG(r) : "";
    } catch (e) {}
    const av = (w) => `<span class="pt-av" style="--w1:${EAU[w][0]};--w2:${EAU[w][1]}">${f}</span>`,
      L = [
        [ex(1, "#c0547a", av("e")), "<b>Lanterne allumée</b> : l'ami est en ligne. Ordre de la bande : toi, les amis en ligne, puis les favoris, puis les autres."],
        [ex(1, "#8a72e8", av("a")) + pil("joue", "Sudoku"), "<b>Étiquette verte</b> : le jeu auquel il joue en ce moment."],
        [ex(1, "#3fa7c9", av("po")) + pil("libre", "Place libre"), "<b>Étiquette jaune</b> : une partie à plusieurs t'attend, tu peux la rejoindre."],
        [ex(0, "#4fb38a", av("c"), '<i class="ndot pt-nd"></i>'), "<b>Bulle turquoise</b> : des messages que tu n'as pas encore lus."],
        [
          ex(0, "#e8a23c", av("d"), '<i class="pt-fv" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></svg></i>'),
          "<b>Étoile</b> : un ami favori. Il reste juste après les amis en ligne. L'étoile se met dans sa fiche.",
        ],
        [ex(0, "#b0a28a", av("b")) + pil("gris", "hier"), "<b>Étiquette grise</b> : sa dernière visite. Zeni ferme la file, suivi de « Ajouter un ami »."],
      ];
    const d = document.createElement("div");
    ((d.id = "ptleg"),
      (d.className = "pt-leg"),
      d.setAttribute("role", "dialog"),
      d.setAttribute("aria-modal", "true"),
      d.setAttribute("aria-labelledby", "ptlegt"),
      (d.innerHTML = `<div class="pt-legc"><div class="pt-legh"><h2 id="ptlegt">Lire un bateau</h2><button class="pt-x" data-a="ptAideX" aria-label="Fermer">✕</button></div>${L.map(([a, b]) => `<div class="pt-ln"><div class="pt-lnv">${a}</div><p>${b}</p></div>`).join("")}<button class="pt-btn tea pt-ok" data-a="ptAideX">J'ai compris</button></div>`),
      d.addEventListener("click", (e) => e.target === d && fermer()),
      document.body.appendChild(d),
      requestAnimationFrame(() => d.classList.add("on")));
    ((d.__bk = window.__calmosBack), (window.__calmosBack = d.__fn = () => (fermer(), !0)));
    const b = d.querySelector(".pt-x");
    b && b.focus();
  }
  function fermer() {
    const d = document.getElementById("ptleg");
    if (!d) return;
    window.__calmosBack === d.__fn && (window.__calmosBack = d.__bk);
    (d.classList.remove("on"), setTimeout(() => d.remove(), 250));
  }
  document.addEventListener("keydown", (e) => "Escape" === e.key && document.getElementById("ptleg") && fermer());

  Object.assign(act, {
    ptAide: aide,
    ptAideX: fermer,
    ptAmis: () => {
      ((SO.vw = "amis"), (SO.h = ""), socRefresh(), window.scrollTo(0, 0));
    },
    ptPort: () => {
      ((SO.vw = ""), (SO.h = ""), socRefresh(), window.scrollTo(0, 0));
    },
    ptCode: async () => {
      const me = st.get("soc:me", null);
      if (!me || !me.code) return;
      let ok = !1;
      try {
        (await navigator.clipboard.writeText(socFmt(me.code)), (ok = !0));
      } catch (e) {}
      try {
        shToast(ok ? "Code ami copié ✓" : "Ton code ami : " + socFmt(me.code));
      } catch (e) {}
    },
    ptRej: (f) => {
      const p = SO.P[f],
        now = Date.now();
      if (!p) return;
      if (p.un && p.un.g && now - (+p.un.t || 0) < 15 * MIN && act.unOpen) return act.unOpen(p.un.g);
      act.open && act.open("airhockey");
    },
    ptAjout: () => {
      ((SO.vw = "amis"), (SO.h = ""), socRefresh());
      setTimeout(() => {
        const i = document.getElementById("soc-in");
        i && (i.scrollIntoView({ block: "center" }), i.focus({ preventScroll: !0 }));
      }, 60);
    },
  });
  window.PORT = { moment, ciel, fond, barque, couleur, etat, aide, COUL, ferme, avatar, ci, IC, IC2, depuis, esc2, icJeu, jeuDe, fondDe, NOMAQ, ICV, pvSheet };
})();
