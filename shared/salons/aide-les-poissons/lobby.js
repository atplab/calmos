// Lobby « Aide les poissons » (catégorie de la page Jeux, id « aidepoissons ») : trois jeux dans des bulles.
// Une grande bulle montre le jeu choisi ; toucher une petite bulle du haut l'échange avec la grande.
// Un seul dessin par jeu : il grandit ou rétrécit avec sa bulle, sans fondu, et ses poissons ne s'arrêtent jamais (demandé).
// Anti-clignotement : tout existe dès l'ouverture avec will-change ; l'échange ne change que transform et opacity.
// Un jeu = une ligne dans JEUX, un dessin dans bulles(), et sa page de collection (Mes tuyaux, Mon étagère, Mon carnet).
(() => {
  const ID = "aidepoissons",
    D = window.APLD;
  const CAT = { id: ID, n: "Aide les poissons", ic: "", a: "#4fb3cc", b: "#1c5f7c", t: "Les jeux de l’aquarium", s: "Pose les tuyaux, Réunis les familles et Bons voisins.", sp: "" };
  const JEUX = [
    { id: "tuyaux", n: "Pose les tuyaux", c: "Mes tuyaux", lv: "tx:lv" },
    { id: "familles", n: "Réunis les familles", c: "Mon étagère", lv: "fm:lv" },
    { id: "voisins", n: "Bons voisins", c: "Mon carnet", lv: "vn:lv" },
  ];
  window.APLG = JEUX.map((j) => j.id); // les jeux de la catégorie, pour la page Jeux (PJ.CATS)
  /* catégorie de la page Jeux ; sa place d’origine est dans PJ.CATS. Joueur qui a rangé ses jeux : elle arrive en premier */
  try {
    GD.unshift(CAT);
    ALL.push(CAT);
    GUNL.unshift(ID);
    const o = st.get("g:ord", []);
    o.length && !o.includes(ID) && st.set("g:ord", [ID, ...o]);
  } catch (e) {}

  /* ---------- progression ---------- */
  let choisi = 0; // le jeu de la grande bulle
  const ID_ = () => JEUX[choisi].id,
    NB = () => nl(ID_()),
    fait = (n) => !!st.get("c:" + ID_() + ":" + n, !1),
    passe = (n) => !!st.get("k:" + ID_() + ":" + n, !1);
  /* premier niveau ni fini ni passé (sinon le premier passé, sinon le premier) ; tx:lv, fm:lv et vn:lv suivent le compte sur les autres appareils */
  function progres() {
    const kl = JEUX[choisi].lv;
    const m = Math.min(NB(), st.get(kl, 0) | 0);
    let k = 0;
    for (let i = 0; i < m; i++) fait(i) || passe(i) || st.set("c:" + ID_() + ":" + i, !0);
    while (k < NB() && (fait(k) || passe(k))) k++;
    k > m && st.set(kl, k);
    return k;
  }
  /* les niveaux ne finissent jamais (INF1, shared/core/nombre-niveaux.js) : il y a toujours un suivant */
  const prochain = () => (window.DEBUT && DEBUT.petit() === ID_() ? 0 : progres()), // début de l'app : son petit niveau (shared/ui/debut.js)
    NE = 60; // niveaux écrits d'avance ; après, chaque jeu les crée (generateur.js)

  /* ---------- dessins des trois bulles (352 × 352) ---------- */
  const en = (d, x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${d}</g>`,
    COUL = [
      ["#b9f0f5", "#459fc9"],
      ["#b5dcfa", "#4a80c2"],
      ["#c0f0d6", "#3c9a92"],
    ],
    CH_T = "M20 82H232C318 82 306 168 232 172H190";
  function bulles() {
    const S = D.svg,
      poi = (f, w, c, flip = 0) => `<div class="poi ${c}" style="width:${w}px;height:${w}px">${S(w, w, D.poisson(f, w / 2, w / 2, w, { flip }))}</div>`,
      [tuy, bag] = D.serpent(CH_T, 42, "verre", [
        [92, 82, 0],
        [208, 82, 0],
        [290, 124, 82],
        [222, 172, 0],
      ], CH_T.replace("H190", "H209"));
    const fixe = [
      en(tuy + D.bassin(136, 172, 122, 72), -16, 2),
      en([28, 146, 264].map((x, i) => D.bocal(x, 24, i === 0)).join(""), 26, 54, 0.78),
      en(D.decor("gorgone", 284, 268, 88), -16, -48),
    ];
    const pile = (cx, L, c) =>
        `<div class="poi pile ${c}" style="width:60px;height:110px;left:${26 + cx * 0.78 - 30}px;top:${54 + 156 * 0.78 - 92}px">${S(60, 110, L.map((f, i) => D.poisson(f, 30, 92 - i * 28, 44)).join(""))}</div>`,
      nage = (f, x, y, w, flip, hx, hy, c) =>
        `<div class="poi nage ${c}" style="width:${w}px;height:${w}px;left:${x - 16 - w / 2}px;top:${y - 48 - w / 2}px">${S(w, w, D.poisson(f, w / 2, w / 2, w, { flip }))}<div class="coe" style="left:${hx + w / 2 - 14}px;top:${hy + w / 2 - 14}px">${S(28, 28, D.coeur(14, 14, 13))}</div></div>`;
    const vif = [
      poi("clown", 60, "glis") + poi("papillon", 52, "glis") + poi("chirurgien", 58, "glis") + S(352, 352, en(bag, -16, 2), "dessus"),
      pile(74, ["clown", "clown", "clown"], "p0") + pile(192, ["chirurgien", "chirurgien"], "p1") + pile(310, ["papillon"], "p2") + poi("chirurgien", 44, "saut", 1),
      `<div class="poi algue" style="width:96px;height:96px;left:40px;top:124px">${S(96, 96, D.decor("algues", 48, 96, 96))}</div>` + nage("clown", 142, 132, 74, 0, 38, -28, "n0") + nage("chirurgien", 250, 158, 68, 1, 34, -28, "n1") + nage("mandarin", 188, 204, 58, 0, 34, -22, "n2"),
    ];
    const eau = (i) =>
        `<defs><radialGradient id="eb" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="${COUL[i][0]}"/><stop offset="1" stop-color="${COUL[i][1]}"/></radialGradient></defs><circle cx="176" cy="183" r="172" fill="#08304a" opacity=".22"/><circle cx="176" cy="176" r="172" fill="url(#eb)"/>`,
      verre = `<circle cx="176" cy="176" r="171" fill="none" stroke="#e9fbff" stroke-width="4.5"/><path d="M38.4 121A147.9 147.9 0 0 1 117.5 40.1" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="148.5" cy="28" r="4" fill="#fff" opacity=".85"/>`;
    return JEUX.map(
      (j, i) =>
        `<button class="adlb" data-a="adlB" data-v="${i}"><span class="afl">${S(352, 352, eau(i))}<span class="dans"><span class="acad">${S(352, 352, fixe[i])}<span class="vif">${vif[i]}</span></span></span>${S(352, 352, verre, "verre")}</span></button>`,
    ).join("");
  }

  /* ---------- la page ---------- */
  let cotes = [1, 2],
    occupe = !1,
    suite = null,
    boucles = [];
  const Q = (s) => app.querySelector(s),
    QA = (s) => [...app.querySelectorAll(s)],
    vivant = () => !!Q(".adl:not(.adlc)");
  const ROND = `<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#fff6f2"/><path d="M13 20h13m-6-6l6 6-6 6" stroke="#b84a5a" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const FLECHE = `<svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true"><path d="M22 9H2M9 2L2 9l7 7" fill="none" stroke="#143a59" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const zeni = () => {
    try {
      return ZJ.h(GUYSVG).replace(/<g class="gtl">.*?<\/g>/s, "");
    } catch (e) {
      return "";
    }
  };
  function ouvrir(i = 0) {
    arreter();
    choisi = i;
    cotes = [0, 1, 2].filter((k) => k !== i);
    occupe = !1;
    suite = null;
    cur = JEUX[i].id;
    nv("games");
    theme(null, !1, cur); // la musique du jeu choisi, sans ses couleurs
    $("#nav").hidden = !0;
    const S = D.svg,
      b1 = S(24, 24, D.bulle(12, 12, 11)),
      b2 = S(18, 18, D.bulle(9, 9, 7.5)),
      niv = (k) => {
        choisi = k;
        const q = prochain();
        q >= NE && k && (k > 1 ? VoisinsGen : FamillesGen).preparer(q);
        choisi = i;
        return T("Niveau {n}", { n: q + 1 });
      },
      tx = (c, h) => `<div class="tx ${c}">${h}</div>`;
    app.innerHTML = `<div class="adl"><div class="adlfd" aria-hidden="true"></div><div class="adls">${D.recif()}<div class="mo" style="left:14px;top:620px">${b1}</div><div class="mo" style="left:352px;top:640px;animation-duration:16s;animation-delay:-6s">${b2}</div><div class="mo" style="left:46px;top:660px;animation-duration:19s;animation-delay:-11s">${b2}</div><div class="mo" style="left:330px;top:680px;animation-duration:15s;animation-delay:-12s">${b1}</div><div class="al" style="left:-15px;top:658px">${S(90, 90, D.decor("algues", 45, 90, 78))}</div><div style="left:314px;top:664px">${S(80, 80, D.decor("corail", 40, 80, 70))}</div><button class="pi" data-a="adlX" style="left:16px;top:14px;width:60px" aria-label="${T("Retour à la page Jeux")}">${FLECHE}</button><h1 class="pi ti">${T(CAT.n)}</h1><div class="pi bu">${D.svg(18, 18, D.bulle(9, 9, 7.5))}${FLX()}</div>${bulles()}${JEUX.map((j, k) => tx("nom", `<b>${T(j.n)}</b><span>${niv(k)}</span>`)).join("")}${[0, 1].map((c) => JEUX.map((j) => tx("lab l" + c, T(j.n))).join("")).join("")}<div class="zeni" aria-hidden="true"><div><svg width="64" height="74" viewBox="-29 -46 58 68" overflow="visible">${zeni()}</svg></div></div><button class="adlj" data-a="adlGo"><span class="on">${T("Jouer")}</span>${ROND}</button><button class="pi ba col" data-a="adlCol">${JEUX.map((j) => `<span>${T(j.c)}</span>`).join("")}</button><button class="pi ba reg" data-a="adlRg">${T("Règles")}</button></div><p class="adlm" id="m" role="status" aria-live="polite"></p></div>`;
    window.scrollTo(0, 0);
    cadre();
    animer();
    poser();
    textes();
    vie();
    addEventListener("resize", cadre);
  }
  /* la scène garde ses 384 × 783 points : on l'agrandit d'un bloc, au milieu */
  function cadre() {
    const r = Q(".adl:not(.adlc)");
    if (!r) return removeEventListener("resize", cadre);
    const w = innerWidth,
      h = r.clientHeight,
      k = Math.min(w / 384, h / 783, 1.3);
    Q(".adls").style.transform = `translate(${(w - 384 * k) / 2}px,${Math.max(0, (h - 783 * k) / 2)}px) scale(${k})`;
  }
  /* places : la grande au milieu, deux petites en haut ; en petit, le dessin est recentré (centre x, y, taille) */
  const PL = { c: [0, 0, 1], 0: [-94, -288, 0.349], 1: [94, -288, 0.349] },
    CAD = [
      [151, 138, 1.24],
      [176, 124, 1.1],
      [182, 136, 1.12],
    ],
    GR = "translate(0px,0px) scale(1)",
    cad = (i) => `translate(${176 - CAD[i][0] * CAD[i][2]}px,${178 - CAD[i][1] * CAD[i][2]}px) scale(${CAD[i][2]})`,
    tr = ([x, y, s]) => `translate(${x}px,${y}px) scale(${s})`;
  const poser = () =>
    QA(".adlb").forEach((b, i) => {
      const j = cotes.indexOf(i),
        g = j < 0;
      b.style.transform = tr(PL[g ? "c" : j]);
      b.style.zIndex = g ? 2 : 1;
      b.querySelector(".acad").style.transform = g ? GR : cad(i);
      b.setAttribute("aria-label", T(g ? "Jouer à {n}" : "Voir {n}", { n: T(JEUX[i].n) }));
    });
  const textes = () => {
    const on = (L, k) => L.forEach((e, i) => e.classList.toggle("on", i === k));
    on(QA(".nom"), choisi);
    [0, 1].forEach((c) => on(QA(".l" + c), cotes[c]));
    on(QA(".col span"), choisi);
  };
  const vie = () => {
    const c = D.calme();
    Q(".adl").classList.toggle("doux", c);
    boucles.forEach((a) => (c ? a.pause() : a.play()));
  };
  const courbe = (de, a, c) =>
    [...Array(25)].map((e, n) => {
      const t = n / 24,
        u = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
        v = 1 - u;
      return { transform: tr([v * v * de[0] + 2 * v * u * c[0] + u * u * a[0], v * v * de[1] + 2 * v * u * c[1] + u * u * a[1], de[2] + (a[2] - de[2]) * u]) };
    });
  const recadre = (a, b) => [{ transform: a, easing: "cubic-bezier(.65,0,.35,1)" }, { transform: b }];
  async function change(i) {
    if (occupe) return void (suite = i);
    if (i === choisi) return;
    occupe = !0;
    const B = QA(".adlb"),
      j = cotes.indexOf(i),
      s = j ? 1 : -1,
      avant = choisi,
      E = B[i],
      O = B[avant],
      o = { duration: 1150, fill: "both" };
    choisi = i;
    cur = ID_();
    cotes[j] = avant;
    sfx(560, 0.06);
    window.APLM && APLM.theme(xmAll() ? null : cur); // sans theme() : rien d'autre ne change pendant l'échange
    E.style.zIndex = 3;
    textes();
    try {
      if (D.calme()) {
        /* mode calme : un simple fondu, sans trajet */
        const v = [E, O].map((e) => e.animate({ opacity: [1, 0] }, { duration: 220, fill: "both" }));
        await Promise.all(v.map((a) => a.finished));
        poser();
        const w = [E, O].map((e) => e.animate({ opacity: [0, 1] }, { duration: 260 }));
        v.forEach((a) => a.cancel());
        await Promise.all(w.map((a) => a.finished));
      } else {
        const A = [
          E.animate(courbe(PL[j], PL.c, [-s * 10, -190]), o),
          O.animate(courbe(PL.c, PL[j], [s * 70, -60]), o),
          E.querySelector(".acad").animate(recadre(cad(i), GR), o),
          O.querySelector(".acad").animate(recadre(GR, cad(avant)), o),
        ];
        await Promise.all(A.map((a) => a.finished));
        poser();
        A.forEach((a) => a.cancel());
      }
    } catch (e) {}
    occupe = !1;
    if (!vivant()) return;
    if (suite !== null) {
      const q = suite;
      suite = null;
      change(q);
    }
  }
  /* les poissons glissent dans le tuyau puis barbotent ; un autre saute d'un bocal à l'autre */
  function animer() {
    const ligne = (d) => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      return p;
    };
    boucles = [];
    {
      const p = ligne("M58 82H232C318 82 306 168 232 172H136"),
        L = p.getTotalLength(),
        K = [];
      for (let n = 0; n <= 80; n++) {
        const t = n / 80,
          u = 1 - (1 - t) ** 1.35,
          q = p.getPointAtLength(u * L),
          a = p.getPointAtLength(Math.max(0, u * L - 2)),
          b = p.getPointAtLength(Math.min(L, u * L + 2));
        let g = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        g < -1 && (g += 360);
        const r = Math.min(1, Math.max(0, (g - 55) / 70));
        K.push({ offset: t * 0.56, transform: `translate(${q.x - 16}px,${q.y + 2}px) translate(-50%,-50%) rotate(${g}deg) scaleY(${Math.cos(r * Math.PI)})`, opacity: Math.min(1, t * 9) });
      }
      [
        [0.62, -5, 2, 3, 1],
        [0.69, 4, -2, -3, 1],
        [0.76, -3, 2, 2, 1],
        [0.82, 0, 0, 0, 1],
        [0.87, -3, 0, 0, 0],
        [1, -3, 0, 0, 0],
      ].forEach(([o, x, y, r, op]) => K.push({ offset: o, transform: `translate(${120 + x}px,${174 + y}px) translate(-50%,-50%) rotate(${180 + r}deg) scaleY(-1)`, opacity: op, easing: "ease-in-out" }));
      QA(".glis").forEach((e, n) => {
        const a = e.animate(K, { duration: 18000, iterations: Infinity });
        a.currentTime = [3600, 9600, 14400][n];
        boucles.push(a);
      });
    }
    {
      const p = ligne("M310 120C310 30 304 -16 251 -16S192 20 192 84"),
        L = p.getTotalLength(),
        P = (x, y, r, op, o, z) => ({ offset: o, transform: `translate(${26 + x * 0.78}px,${54 + y * 0.78}px) translate(-50%,-50%) rotate(${r}deg)`, opacity: op, easing: z || "linear" }),
        K = [P(310, 120, 0, 0, 0, "ease-in-out"), P(310, 120, 0, 1, 0.07, "ease-in-out"), P(310, 124, 0, 1, 0.17, "ease-in-out"), P(310, 120, 0, 1, 0.27)];
      for (let n = 1; n <= 40; n++) {
        const t = n / 40,
          u = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2,
          q = p.getPointAtLength(u * L);
        K.push(P(q.x, q.y, 26 * Math.sin(Math.PI * 2 * u) * (u < 0.5 ? 1 : 0.8), 1, 0.27 + t * 0.27));
      }
      K.push(P(192, 89, 0, 1, 0.62, "ease-in-out"), P(192, 83, 0, 1, 0.74, "ease-in-out"), P(192, 86, 0, 1, 0.88, "ease-in-out"), P(192, 86, 0, 0, 0.95), P(310, 120, 0, 0, 1));
      const a = Q(".saut").animate(K, { duration: 9500, iterations: Infinity });
      a.currentTime = 1200;
      boucles.push(a);
    }
  }
  const arreter = () => {
    boucles.forEach((a) => a.cancel());
    boucles = [];
    removeEventListener("resize", cadre);
  };

  /* ---------- Mes tuyaux : un tuyau par aquarium, avec le choix des niveaux ---------- */
  const AQ = [
    ["Lagon", "verre", "gb", "#bfeaf2"],
    ["Atlantide", "marbre", "gd", "#ccd9e0"],
    ["Jardin zen", "bambou", "hd", "#d5e4bf"],
  ];
  const VERROU = () => `<small class="ver"><svg width="20" height="26" viewBox="0 0 20 26" aria-hidden="true"><rect y="9" width="20" height="16" rx="4" fill="#53708a"/><path d="M4 10V6a6 6 0 0 1 12 0v4" stroke="#53708a" stroke-width="3" fill="none"/></svg>${T("Pas encore ouvert")}</small>`;
  function collection() {
    arreter();
    cur = ID_();
    if (choisi) return choisi > 1 ? carnet() : etagere();
    const p = progres();
    app.innerHTML = `<div class="adl adlc"><div class="adlfd" aria-hidden="true">${D.recif()}</div><div class="adlt"><button class="pi" data-a="adlB0" aria-label="${T("Retour")}">${FLECHE}</button><div class="pi ti"><b>${T("Mes tuyaux")}</b><small>${T("Pose les tuyaux")}</small></div><div class="pi bu">${D.svg(18, 18, D.bulle(9, 9, 7.5))}${FLX()}</div></div><div class="adlq">${AQ.map(([n, s, t, c], i) => {
      const k = [...Array(20).keys()].filter((q) => fait(i * 20 + q)).length,
        ok = p >= i * 20;
      return `<button class="adlk" data-a="adlN" data-v="${i}"${ok ? "" : " disabled"}><i style="background:${c}"><svg viewBox="-10 -10 78 78" aria-hidden="true">${D.tuyau(29, 29, 58, t, s, 1)}</svg></i><span><b>${T(n)}</b><small>${T("Niveaux {a} à {b}", { a: i * 20 + 1, b: i * 20 + 20 })}</small>${
        ok
          ? `<em><u style="width:${k * 5}%"></u></em><strong>${T("{n} sur {m}", { n: k, m: 20 })}</strong>`
          : VERROU()
      }</span></button>`;
    }).join("")}${large(p)}</div><button class="adlj" data-a="adlGo"><span class="on">${T("Jouer")}</span>${ROND}</button></div>`;
    window.scrollTo(0, 0);
  }
  /* après les 3 aquariums : « Au large », sans fin, avec les trois tuyaux à tour de rôle */
  function large(p) {
    const ok = p >= NE;
    return `<button class="adlk" data-a="adlN" data-v="${Math.max(3, Math.floor(p / 20))}"${ok ? "" : " disabled"}><i style="background:#c4dcf0"><svg viewBox="-10 -10 78 78" aria-hidden="true"><g transform="translate(-8 -8) scale(.62)">${D.unique(D.tuyau(29, 29, 58, "db", "verre", 1))}</g><g transform="translate(28 -8) scale(.62)">${D.unique(D.tuyau(29, 29, 58, "gb", "marbre", 1))}</g><g transform="translate(-8 28) scale(.62)">${D.unique(D.tuyau(29, 29, 58, "hd", "bambou", 1))}</g><g transform="translate(28 28) scale(.62)">${D.unique(D.tuyau(29, 29, 58, "hg", "verre", 1))}</g></svg></i><span><b>${T("Au large")}</b><small>${T("Niveaux {a} et plus", { a: NE + 1 })}</small>${ok ? `<strong>${T("{n} niveaux finis", { n: [...Array(p - NE).keys()].filter((q) => fait(NE + q)).length })}</strong>` : VERROU()}</span></button>`;
  }
  /* boutons des pages de 20 niveaux (étagère et carnet) : toutes, sur une rangée qui glisse, ouverte sur la page en cours */
  const pages = (p) =>
    `<div class="adln">${[...Array(Math.max(3, Math.floor(p / 20) + 1)).keys()].map((i) => `<button class="pi${i === Math.floor(p / 20) ? " ici" : ""}" data-a="adlN" data-v="${i}"${p >= i * 20 ? "" : " disabled"} aria-label="${T("Niveaux {a} à {b}", { a: i * 20 + 1, b: i * 20 + 20 })}">${i * 20 + 1} · ${i * 20 + 20}</button>`).join("")}</div>`;
  const montrerIci = () => {
    const r = Q(".adln"),
      b = r && r.querySelector(".ici");
    b && (r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2);
  };
  /* ---------- Mon étagère : une famille de plus tous les 2 niveaux ---------- */
  function etagere() {
    const p = progres(),
      n = FMYET.filter((_, i) => fait(2 * i + 1)).length;
    app.innerHTML = `<div class="adl adlc adle"><div class="adlfd" aria-hidden="true">${D.recif()}</div><div class="adlt"><button class="pi" data-a="adlB0" aria-label="${T("Retour")}">${FLECHE}</button><div class="pi ti"><b>${T("Mon étagère")}</b><small>${T("{n} familles sur {m}", { n, m: FMYET.length })}</small></div><div class="pi bu">${D.svg(18, 18, D.bulle(9, 9, 7.5))}${FLX()}</div></div>${pages(p)}<div class="adle1">${FMYET.map((id, i) => {
      const ok = fait(2 * i + 1),
        f = FISH.find((x) => x.id === id);
      return `<div class="adlep"><svg viewBox="-4 -26 92 158" role="img" aria-label="${T(ok ? "Bocal fermé" : "Bocal vide")}">${D.unique(FMYPOT(id, ok))}</svg><b>${ok ? T(f.n) : T("Niveau {n}", { n: 2 * i + 2 })}</b></div>`;
    }).join("")}</div><button class="adlj" data-a="adlGo"><span class="on">${T("Jouer")}</span>${ROND}</button></div>`;
    montrerIci();
    window.scrollTo(0, 0);
  }
  /* ---------- Mon carnet : une espèce de plus tous les 2 niveaux, avec son envie ---------- */
  function carnet() {
    const L = VoisinsEnvies.CARNET,
      n = L.filter((_, i) => fait(2 * i + 1)).length;
    app.innerHTML = `<div class="adl adlc adle"><div class="adlfd" aria-hidden="true">${D.recif()}</div><div class="adlt"><button class="pi" data-a="adlB0" aria-label="${T("Retour")}">${FLECHE}</button><div class="pi ti"><b>${T("Mon carnet")}</b><small>${T("{n} poissons sur {m}", { n, m: L.length })}</small></div><div class="pi bu">${D.svg(18, 18, D.bulle(9, 9, 7.5))}${FLX()}</div></div>${pages(progres())}<div class="adlr1">${L.map((id, i) => {
      const ok = fait(2 * i + 1),
        f = FISH.find((x) => x.id === id);
      return `<div class="adlrp${ok ? "" : " ver"}"><svg viewBox="0 0 150 108" role="img" aria-label="${T(ok ? "Rencontré" : "Pas encore rencontré")}">${D.unique(VSNPAGE(id, ok))}</svg>${ok ? `<b>${T(f.n)}</b><small>${T(VSNENV[VoisinsEnvies.de(id)])}</small>` : `<b>${T("Niveau {n}", { n: 2 * i + 2 })}</b>`}</div>`;
    }).join("")}</div><button class="adlj" data-a="adlGo"><span class="on">${T("Jouer")}</span>${ROND}</button></div>`;
    montrerIci();
    window.scrollTo(0, 0);
  }
  /* une page de 20 niveaux ; les flèches mènent aux autres pages déjà ouvertes */
  function niveaux(i) {
    const p = progres(),
      der = Math.floor(p / 20),
      nom = T("Niveaux {a} à {b}", { a: i * 20 + 1, b: i * 20 + 20 }),
      vieux = document.getElementById("adlv"),
      d = vieux || document.createElement("div"),
      fl = (q, t, c) => `<button class="adlfv" data-p="${q}"${q < 0 || q > der ? " disabled" : ""} aria-label="${T(t)}"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="${c}" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    d.className = "adlv";
    d.id = "adlv";
    d.innerHTML = `<div class="adlvf" role="dialog" aria-modal="true" aria-label="${T("Choisis un niveau")}"><div class="adlvt">${fl(i - 1, "Niveaux d’avant", "M15 5l-7 7 7 7")}<div><h2>${choisi || i > 2 ? nom : T(AQ[i][0])}</h2><p>${choisi || i > 2 ? T("Choisis un niveau") : nom}</p></div>${fl(i + 1, "Niveaux d’après", "M9 5l7 7-7 7")}</div><div class="adlg">${[...Array(20).keys()]
      .map((q) => {
        const n = i * 20 + q,
          f = fait(n);
        return `<button data-a="play" data-v="${n}" class="${f ? "f" : n === p ? "n" : ""}"${f || n <= p ? "" : " disabled"} aria-label="${T("Niveau {n}", { n: n + 1 })}${f ? ", " + T("fini") : ""}">${n + 1}</button>`;
      })
      .join("")}</div><button class="adlo">${T("Fermer")}</button></div>`;
    if (vieux) return void d.querySelector(".adlfv:not(:disabled)")?.focus({ preventScroll: !0 });
    d.addEventListener("click", (e) => {
      const a = e.target.closest(".adlfv");
      if (a) return a.disabled ? void 0 : niveaux(+a.dataset.p);
      (e.target === d || e.target.closest(".adlo,[data-a=play]")) && setTimeout(() => d.remove(), 0);
    });
    document.body.appendChild(d);
    d.querySelector(".n,.f,.adlo").focus({ preventScroll: !0 });
  }

  /* ---------- branchements ---------- */
  const _hub = hub;
  hub = function (e) {
    const i = JEUX.findIndex((j) => j.id === e);
    return i >= 0 ? ouvrir(i) : _hub.apply(this, arguments);
  };
  setTimeout(() => {
    Object.assign(act, {
      adlB: (v) => (+v === choisi ? act.adlGo() : change(+v)),
      adlB0: () => ouvrir(choisi),
      adlX: () => (arreter(), home()),
      adlGo: () => ((cur = ID_()), act.play(prochain())),
      adlCol: collection,
      adlN: (v) => niveaux(+v),
      adlRg: () => rulesOpen(JEUX[choisi].id, Q(".reg")),
    });
    const _o = act.open;
    act.open = function (e) {
      return e === ID ? ouvrir(0) : _o.apply(this, arguments);
    };
  }, 80);
  Input.sur(["annuler"], () => { const d = document.getElementById("adlv"); d && d.remove(); }, { sources: ["clavier"], actif: () => !!document.getElementById("adlv") });

  /* ---------- images : tuile de la page Jeux, icône du jeu (seulement des poissons du début :
     les autres espèces sont ajoutées plus loin dans la page) ---------- */
  try {
    const bac = `<g transform="rotate(-7 32 34)"><rect x="4" y="9" width="58" height="42" rx="4" fill="#eafcff"/><rect x="5.500" y="13" width="55" height="36.500" rx="3" fill="#8fe0ea"/><rect x="5.500" y="30" width="55" height="19.500" rx="3" fill="#5cc3d8"/>${D.decor("algues", 15, 49, 15)}${D.decor("corail", 52, 49, 15)}${D.poisson("clown", 36, 24, 25)}${D.poisson("neon", 31, 40, 21, { flip: 1 })}${D.bulle(49, 18, 2)}${D.bulle(51.500, 23, 1.300)}<rect x="4" y="9" width="58" height="42" rx="4" fill="none" stroke="#fff" stroke-width="1.600" opacity=".9"/><path d="M9 17v24" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".6"/></g>`;
    GIL[ID] = D.unique(bac);
    GIL.tuyaux = D.unique(`<g transform="translate(3 3)">${D.tuyau(29, 29, 58, "hd", "verre", 1)}</g>`);
  } catch (e) {}
  GSC.tuyaux = (p) =>
    `<defs><linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f0f3"/><stop offset="1" stop-color="#3a97b4"/></linearGradient></defs><rect width="96" height="112" fill="url(#${p}b)"/><rect x="8" y="10" width="80" height="92" rx="8" fill="#fff" opacity=".7"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${13 + (i % 3) * 24}" y="${18 + Math.floor(i / 3) * 26}" width="22" height="22" rx="5" fill="#a9d6e2" opacity=".6"/>`).join("")}`;
  try {
    RJGO.tuyaux = RJGO.familles = RJGO.voisins = '[data-a="adlGo"]';
  } catch (e) {}
  try {
    GIL.familles = D.unique(`<g transform="translate(12 13) scale(.44)">${FMYPOT("clown", 1)}</g>`);
  } catch (e) {}
  GSC.familles = (p) =>
    `<defs><linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f0f3"/><stop offset="1" stop-color="#3a86b4"/></linearGradient></defs><rect width="96" height="112" fill="url(#${p}b)"/>${[10, 38, 66].map((x) => `<rect x="${x + 3}" y="32" width="14" height="6" rx="2" fill="#fff" opacity=".85"/><rect x="${x}" y="38" width="20" height="46" rx="6" fill="#8be3ee" stroke="#fff" stroke-width="1.5" opacity=".8"/>`).join("")}<rect x="4" y="85" width="88" height="6" rx="3" fill="#f2f9fc"/>`;
  try {
    GIL.voisins = D.unique(`<rect x="3" y="3" width="58" height="58" rx="14" fill="#5cc3d8"/><rect x="3" y="3" width="58" height="25" rx="14" fill="#fff" opacity=".16"/>${D.decor("algues", 17, 57, 30)}${D.poisson("clown", 38, 36, 38)}${D.coeur(50, 15, 8)}`);
  } catch (e) {}
  GSC.voisins = (p) =>
    `<defs><linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f0f3"/><stop offset="1" stop-color="#3a97b4"/></linearGradient></defs><rect width="96" height="112" fill="url(#${p}b)"/><rect x="9" y="16" width="78" height="80" rx="11" fill="#ee9384"/><rect x="13" y="20" width="70" height="72" rx="8" fill="#1c6f93"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${16 + (i % 3) * 22}" y="${23 + Math.floor(i / 3) * 22.5}" width="20" height="20.5" rx="5" fill="${i === 1 ? "#8ff0d8" : "#5cc3d8"}"/>`).join("")}`;
  window.APL = { ouvrir, progres: (i = 0) => { const c = choisi; choisi = i; const k = progres(); choisi = c; return k; } };
})();
