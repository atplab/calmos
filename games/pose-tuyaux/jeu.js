// Pose les tuyaux (id « tuyaux ») : écran de jeu. pTuyaux(e) est appelé par start() (shared/ui/demarrage.js).
// Règles et chemins : regles.js ; niveaux : niveaux.js ; dessins et poissons du joueur : shared/salons/aide-les-poissons/dessins.js.
// Le joueur glisse les tuyaux du bas dans les cases (ou touche un tuyau, puis une case). Dès que le chemin d'un poisson est
// complet, il glisse à l'intérieur jusqu'au grand bassin commun : le tuyau est dessiné en deux fois, le fond derrière lui, puis les parois,
// le reflet et les bagues devant (.tuyv, un seul calque de taille fixe). Rien ne se perd : reprendre un tuyau ramène le poisson au départ.
// Anti-clignotement : tout ce qui bouge existe dès le départ avec will-change, et seuls transform et opacity changent.
const TUY = { id: "tuyaux", n: "Pose les tuyaux", ic: "", a: "#5fd3e4", b: "#1d6f96", t: "Aide les poissons", s: "Pose les tuyaux pour que chaque poisson rejoigne le grand bassin.", w: "Les poissons nagent ensemble dans le grand bassin.", sp: "" };
ALL.push(TUY);
/* style des tuyaux : un par aquarium, tous les 20 niveaux, puis on recommence */
const TUYST = (n) => ["verre", "marbre", "bambou"][Math.floor(n / 20) % 3];
const TUYOB = { verre: ["etoile", "coquillage", "oursins", "corail", "rocher"], marbre: ["amphores", "coquillage", "rocher", "etoile", "gorgone"], bambou: ["cairn", "grenouille", "bambous", "lotus", "rocher"] };
function pTuyaux(e) {
  const G = TuyauxRegles,
    { C, R } = G,
    Z = 58,
    NI = TuyauxNiveaux[lv] || TuyauxGen.creer(lv) || TuyauxNiveaux[30 + (lv % 30)], // après 60 : créé ici (generateur.js)
    N = G.lire(NI),
    st_ = TUYST(lv),
    calme = APLD.calme(),
    eq = APLD.equipe(lv, N.f.length),
    X = (c) => 15 + (c + 0.5) * Z, // centre d'une colonne et d'une ligne, en unités du plateau (320 × 492)
    Y = (l) => 64 + (l + 0.5) * Z,
    YD = 35,
    YA = 452, // milieu du grand bassin, en bas
    SH = 492,
    xy = (i) => [X(i % C), Y(Math.floor(i / C))],
    lecon = [0, 10, 20].includes(lv);
  let eau0 = null, // cases pleines au dernier dessin
    vague = 0;
  let U = 1,
    T0 = { ...N.fixes },
    miens = {},
    bac = { ...N.bac },
    hist = [],
    choix = "",
    fini = !1,
    jeton = 0;
  const etat = N.f.map(() => 0), // 0 = au départ, 1 = en route, 2 = arrivé
    but = N.f.map((q) => q[1]), // la colonne par laquelle chacun entre dans le grand bassin
    prises = new Set();
  if (e && e.t)
    for (const i in e.t) {
      const t = e.t[i];
      bac[t] > 0 && !T0[i] && !N.cour[i] && !N.obst.includes(+i) && ((miens[i] = t), bac[t]--);
    }
  const tuyaux = () => ({ ...T0, ...miens });
  snap = () => ({ t: miens });
  const nomP = (p) => (p.invite ? T(FISH.find((f) => f.id === p.id).n) : p.nom);

  /* petit message au-dessus du plateau : il s'efface tout seul */
  const dire = (t) => {
    msg(t);
    clearTimeout(dire.t);
    dire.t = setTimeout(() => {
      const m = app.querySelector(".tuym");
      m && m.textContent === t && (m.textContent = "");
    }, 3600);
  };

  /* ---------- page ---------- */
  mt = "m";
  $("#nav").hidden = !0;
  keep();
  const TX = (i, t, plein) => `<svg viewBox="0 0 ${Z} ${Z}" aria-hidden="true">${APLD.tuyau(Z / 2, Z / 2, Z, t, st_, plein)}</svg>`;
  const bouton = (a, t) => `<button class="apjg" data-a="${a}">${t}</button>`;
  const page = () => {
    app.innerHTML = `<div class="apj tuy${lecon ? " lec" : ""}" data-temps><div class="apjfd" aria-hidden="true">${APLD.fond()}</div><div class="top stk apjh">${bk("hub")}<button class="apjti" data-a="skip" aria-label="${T("Niveau {n} : toucher pour passer ce niveau", { n: lv + 1 })}"><b>${T(TUY.n)}</b><small>${T("Niveau {n}", { n: lv + 1 })}</small></button><div class="tr"><div class="chip">🫧 ${FLX()}</div></div></div><div class="skw" id="skw"></div><div class="tuyj"><div class="tuyi"><p class="tuym" id="m" role="status" aria-live="polite"></p>${N.perles.length ? `<div class="tuypc" role="img">${APLD.svg(20, 20, APLD.perle(10, 9, 8))}<b></b></div>` : ""}</div><div class="tuyp">${plateau()}</div><div class="tuyb"><div class="tuya">${G.TYPES.filter((t) => N.bac[t])
      .map((t) => `<button class="tuys" data-a="tuyP" data-v="${t}"><svg viewBox="-8 -8 74 74" aria-hidden="true">${APLD.tuyau(Z / 2, Z / 2, Z, t, st_, 0)}</svg><b></b></button>`)
      .join("")}</div><div class="apjgs">${bouton("tuyU", T("↶ Annuler").slice(2))}<button class="apjg hintb" data-a="hint" aria-label="${T("Indice : coûte {n} bulles", { n: PXI })}">${T("Indice")} <span>${PXI} 🫧</span></button>${bouton("tuyR", T("Effacer"))}</div></div><div class="tuyfl" aria-hidden="true"></div></div></div>`;
    cadre();
    /* chaque poisson nage dans son canevas ; plus grand pour un petit groupe, qui s'étire dans le tuyau */
    EAU.vide();
    NG = QA(".tuyn").map((s, a) => EAU.ajoute(s, eq[a].id, { boite: ["neon", "rasbora"].includes(eq[a].id) ? 124 : 88, ech: 54 / 56 }));
    dessiner();
    EAU.demarre();
  };
  /* tout ce qui ne bouge pas : cadre, cases, obstacles, courants, bénitiers, bassins */
  function plateau() {
    let s = `<defs><linearGradient id="cad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfe3ed"/></linearGradient><linearGradient id="pls" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4f5f8"/><stop offset="1" stop-color="#c3e2ec"/></linearGradient></defs><rect x="0" y="54" width="320" height="378" rx="26" fill="#0a3c56" opacity=".18"/><rect x="0" y="53" width="320" height="374" rx="26" fill="#86b0c5"/><rect x="0" y="49" width="320" height="374" rx="26" fill="url(#cad)"/><rect x="8" y="57" width="304" height="358" rx="19" fill="url(#pls)"/>`;
    for (let i = 0; i < C * R; i++) {
      const [x, y] = xy(i);
      s += `<rect x="${x - 25.5}" y="${y - 25.5}" width="51" height="51" rx="13" fill="#6fafc6" opacity=".3"/><rect x="${x - 25.5}" y="${y - 24}" width="51" height="49.5" rx="13" fill="#f6fdff" opacity=".55"/>`;
    }
    const ob = TUYOB[st_];
    N.obst.forEach((i, k) => {
      const [x, y] = xy(i);
      s += `<ellipse cx="${x}" cy="${y + 21}" rx="20" ry="4" fill="#0a3c56" opacity=".14"/>` + (APLD.decor(ob[(k + lv) % ob.length], x, y + 23, 45) || APLD.decor("rocher", x, y + 23, 45));
    });
    let fl = "";
    N.k.forEach(([i, l, d]) => {
      const [a, y] = xy(i),
        b = a + (d === "d" ? 1 : -1) * (l - 1) * Z,
        q = APLD.courant(Math.min(a, b), Math.max(a, b), y, d === "d" ? 1 : -1);
      s += q[0];
      fl += `<svg class="tuyk ${d}" viewBox="0 0 320 492" aria-hidden="true">${q[1]}</svg>`;
    });
    N.perles.forEach((i) => {
      const [x, y] = xy(i);
      s += `<ellipse cx="${x}" cy="${y + 20}" rx="21" ry="6" fill="#3d7f97" opacity=".3"/>` + APLD.decor("benitier", x, y + 24, 46);
    });
    let bs = "";
    N.f.forEach(([d]) => {
      bs += APLD.bassin(X(d), YD, 82, 52, st_);
    });
    /* en bas, un seul grand bassin pour tout le monde (demandé), ouvert sur toute la largeur : toutes les sorties sont bonnes */
    bs += APLD.grandBassin(8, 418, 304, 66, st_, [X(0) - 17, X(C - 1) + 17]);
    const cas = [...Array(C * R).keys()],
      mv = (i) => !N.fixes[i] && !N.cour[i] && !N.obst.includes(i),
      pos = (i) => `style="--x:${xy(i)[0]};--y:${xy(i)[1]}"`;
    return (
      APLD.svg(320, SH, s, "tuyo") +
      fl +
      '<div class="tuyv">' +
      cas.filter(mv).map((i) => `<i class="tuyq" data-i="${i}" ${pos(i)} hidden></i>`).join("") +
      cas.map((i) => `<span class="tuyt" data-i="${i}" ${pos(i)}></span>`).join("") +
      `</div><i class="tuyg"></i>` +
      N.perles.map((i) => `<span class="tuyl" data-i="${i}" ${pos(i)}>${APLD.svg(28, 28, APLD.perle(14, 13, 11))}</span>`).join("") +
      APLD.svg(320, SH, bs, "tuyo") +
      `<div class="tuycs">${cas.map((i) => (mv(i) ? `<button class="tuyc" data-a="tuyC" data-v="${i}" ${pos(i)}></button>` : "")).join("")}</div>` +
      eq
        .map(
          (p, k) =>
            `<button class="tuyf" data-a="tuyF" data-v="${k}" aria-label="${esc(nomP(p))}"><span class="tuyn"></span></button>`,
        )
        .join("") +
      `<div class="tuyv dv" aria-hidden="true"></div>` +
      N.f.map((q, k) => `<i class="tuyz" data-v="${k}" style="--x:${X(q[1])}">${APLD.svg(96, 64, RIDE)}</i><i class="tuyz g" data-v="${k}" style="--x:${X(q[1])}">${APLD.svg(96, 64, GOUTTES)}</i>`).join("") +
      eq.map((p, k) => `<span class="tuye" data-v="${k}" style="--x:${X(N.f[k][1])}">${esc(nomP(p))}</span>`).join("")
    );
  }
  /* ondes et gouttes à l'arrivée d'un poisson */
  const RIDE = `<ellipse cx="48" cy="38" rx="33" ry="17" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/><ellipse cx="48" cy="38" rx="22" ry="11" fill="none" stroke="#fff" stroke-width="2.2" opacity=".7"/>`,
    GOUTTES = [
      [48, 6, 3.4],
      [33, 11, 2.8],
      [63, 11, 2.8],
      [20, 20, 2.2],
      [76, 20, 2.2],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 0.6}" cy="${y + 0.7}" r="${r * 0.55}" fill="#a4dde8"/>`)
      .join("");
  let NG = []; // les poissons qui nagent (nage.js)
  const EAU = APLD.banc({ u: () => U, vivant: () => vivant() });
  const Q = (s) => app.querySelector(s),
    QA = (s) => [...app.querySelectorAll(s)],
    vivant = () => jeton === pTuyaux.j && !!Q(".tuy");
  /* taille : tout est en unités, --u = la valeur d'une unité en pixels */
  function cadre() {
    const r = Q(".tuy");
    if (!r) return;
    const W = innerWidth,
      H = r.clientHeight,
      h = 66,
      large = W > H * 1.15;
    r.classList.toggle("lar", large);
    U = large ? Math.min((H - h) / 516, W / 760, 1.5) : Math.min(W / 384, (H - h) / (lecon ? 740 : 696), 1.5);
    r.style.setProperty("--u", U.toFixed(4) + "px");
  }

  /* ---------- chemins ---------- */
  /* ceux qui sont partis gardent leur passage */
  const trajets = () => G.trajets(N, tuyaux(), etat);
  /* la case à remplir juste après le bout du tuyau */
  function bout(t, a) {
    if (t.ok) return -1;
    const libre = (i) => i >= 0 && !tuyaux()[i] && !N.cour[i] && !N.obst.includes(i);
    if (!t.l.length) return libre(N.f[a][0]) ? N.f[a][0] : -1;
    const [i, , s] = t.l[t.l.length - 1],
      k = N.cour[i];
    if (k) return [G.voisin(i, k.d), G.voisin(i, "b"), G.voisin(i, "h")].find((j) => libre(j) && N.sol[j]) ?? -1;
    const j = G.voisin(i, s);
    return libre(j) ? j : -1;
  }
  function dessiner() {
    const t = tuyaux(),
      tr = trajets(),
      eau = new Set(tr.flatMap((x) => x.l.map((q) => q[0]))),
      g = new Set(lv < 10 || lecon ? Object.keys(N.sol).map(Number).filter((i) => !t[i]) : tr.map(bout));
    /* l'eau arrive de case en case dans les tuyaux qui viennent de se raccorder */
    const neufs = calme || !eau0 ? [] : tr.map((x) => x.l.map((q) => q[0]).filter((i) => t[i] && !eau0.has(i))).sort((a, b) => b.length - a.length)[0] || [];
    eau0 = eau;
    vague++;
    const v0 = vague;
    QA(".tuyt").forEach((s) => {
      const i = +s.dataset.i,
        k = t[i] ? t[i] + (eau.has(i) ? 1 : 0) : "",
        met = () => s.dataset.k !== k && ((s.dataset.k = k), (s.innerHTML = k ? TX(i, t[i], eau.has(i)) : "")),
        n = neufs.indexOf(i);
      if (n < 0) return met();
      s.dataset.k !== t[i] + 0 && ((s.dataset.k = t[i] + 0), (s.innerHTML = TX(i, t[i], 0)));
      setTimeout(() => v0 === vague && vivant() && met(), 40 + 62 * n);
    });
    neufs.length && couler(tr.find((x) => x.l.some((q) => q[0] === neufs[0])).l.filter((q) => neufs.includes(q[0])));
    /* devant les poissons */
    const v = Q(".tuyv.dv"),
      kv = Object.keys(t).map((i) => i + t[i] + (eau.has(+i) ? 1 : 0)).join();
    v.dataset.k !== kv && ((v.dataset.k = kv), (v.innerHTML = APLD.svg(320, SH, Object.keys(t).map((i) => APLD.tuyau(...xy(+i), Z, t[i], st_, eau.has(+i), 1)).join(""))));
    /* perle prise dans un tuyau : au milieu de l'eau, même dans un coude */
    QA(".tuyl").forEach((s) => {
      const y = t[s.dataset.i] || "",
        v = (a, b) => 7.25 * [...y].reduce((n, c) => n + (c === a ? 1 : c === b ? -1 : 0), 0);
      s.style.setProperty("--dx", y ? v("d", "g") : 0);
      s.style.setProperty("--dy", y ? 6 + v("b", "h") : 0);
    });
    QA(".tuyq").forEach((s) => (s.hidden = !g.has(+s.dataset.i)));
    QA(".tuyc").forEach((s) => {
      const i = +s.dataset.v,
        l = T("ligne {l}, colonne {c}", { l: Math.floor(i / C) + 1, c: (i % C) + 1 });
      s.setAttribute("aria-label", (miens[i] ? T("Tuyau posé, toucher pour le reprendre") : N.perles.includes(i) ? T("Case avec une perle") : T("Case vide")) + ", " + l);
    });
    QA(".tuys").forEach((s) => {
      const k = s.dataset.v,
        n = bac[k] || 0;
      s.classList.toggle("vide", !n);
      s.classList.toggle("sel", choix === k && n > 0);
      s.querySelector("b").textContent = n;
      s.setAttribute("aria-label", T(TUYN[k]) + ", " + T("il en reste {n}", { n }));
    });
    const pc = Q(".tuypc");
    pc && ((pc.querySelector("b").textContent = prises.size + "/" + N.perles.length), pc.setAttribute("aria-label", T("{n} perles sur {m}", { n: prises.size, m: N.perles.length })));
    QA(".tuyf").forEach((f, a) => etat[a] !== 1 && placer(f, a));
  }
  /* une lueur court avec l'eau, dans le tuyau */
  function couler(l) {
    const e = Q(".tuyg"),
      D = { h: [0, -29], b: [0, 29], g: [-29, 0], d: [29, 0] },
      P = l.flatMap(([i, en, so]) => {
        const [x, y] = xy(i);
        return [
          [x + D[en][0], y + D[en][1]],
          [x + (D[en][0] + D[so][0]) / 4, y + (D[en][1] + D[so][1]) / 4],
          [x + D[so][0], y + D[so][1]],
        ];
      });
    e.an && e.an.cancel();
    e.an = e.animate(
      P.map(([x, y], k) => ({ transform: `translate(${(x * U).toFixed(1)}px,${(y * U).toFixed(1)}px) translate(-50%,-50%)`, opacity: k ? (k === P.length - 1 ? 0 : 1) : 0.2 })),
      { duration: 160 + 62 * l.length, easing: "linear" },
    );
  }
  /* le poisson entre dans son bassin : une onde et quelques gouttes */
  const eclabousse = (a) =>
    QA(`.tuyz[data-v="${a}"]`).forEach((e, g) =>
      e.animate(
        g
          ? [{ transform: "translate(-50%,-50%) translateY(26%) scale(.55)", opacity: 0 }, { transform: "translate(-50%,-50%) translateY(0) scale(1)", opacity: 1, offset: 0.4 }, { transform: "translate(-50%,-50%) translateY(20%) scale(1.12)", opacity: 0 }]
          : [{ transform: "translate(-50%,-50%) scale(.35)", opacity: 0.95 }, { transform: "translate(-50%,-50%) scale(1.15)", opacity: 0 }],
        { duration: g ? 720 : 950, easing: "ease-out" },
      ),
    );
  const pose = (x, y) => `translate(${(x * U).toFixed(2)}px,${(y * U).toFixed(2)}px) translate(-50%,-50%)`;
  /* taille d'un poisson dans le tuyau : il tient entre les parois */
  const mince = (n) => {
    const [h, l] = [n.f.debout ? "x" : "y", n.f.debout ? "y" : "x"].map((c) => Math.max(...n.e.M.map((m) => m[c + 1] - m[c + 0])) * n.ech);
    return Math.max(0.46, Math.min(0.94, 23.5 / h, (n.f.debout ? 34 : 54) / l));
  };
  const placer = (f, a) => {
    if (f.retour || (NG[a] && NG[a].bain)) return;
    f.style.transform = etat[a] === 2 ? pose(X(but[a]), YA) : pose(X(N.f[a][0]), YD);
  };
  /* arrivé : il nage avec les autres, en longeant le grand bassin, l'un derrière l'autre */
  const bain = { l: [], th: 0, t: 0 };
  function barbote(a) {
    const n = NG[a],
      f = QA(".tuyf")[a];
    if (calme || !n.e.pret || n.bain) return;
    if (!bain.l.length) {
      const u = Math.max(-1, Math.min(1, (n.xy[0] - 160) / 98));
      bain.th = n.but > 0 ? -Math.acos(u) : Math.acos(u);
      bain.t = 0;
    }
    n.bain = 1;
    bain.l.push(a);
    let vx = 34 * n.but,
      vy = 0;
    EAU.suit(n, (t, dt) => {
      const m = bain.l.length,
        k = bain.l.indexOf(a);
      k || ((bain.th += 0.27 * (dt / 1000)), (bain.t = t));
      const g = bain.th + (k * 6.283) / m,
        dx = 160 + 98 * Math.cos(g) - n.xy[0],
        dy = YA + 1 + 9 * Math.sin(g) - n.xy[1],
        d = Math.hypot(dx, dy) || 1,
        v = Math.min(70, d * 1.7),
        e = 1 - Math.exp(-dt / 280);
      vx += ((dx / d) * v - vx) * e;
      vy += ((dy / d) * v - vy) * e;
      n.xy = [n.xy[0] + (vx * dt) / 1000, n.xy[1] + (vy * dt) / 1000];
      /* le demi-tour se fait au bout du bassin */
      n.vers = d > 34 ? Math.sign(vx) || 1 : -Math.sin(g + 0.12) > 0 ? 1 : -1;
      f.style.transform = pose(...n.xy);
      return n.xy;
    });
  }
  function sortir(a) {
    const n = NG[a];
    if (!n || !n.bain) return;
    n.bain = n.vers = 0;
    bain.l = bain.l.filter((x) => x !== a);
    EAU.lache(n);
    n.but = 1;
    n.lac = n.vire = n.fil = n.h = n.mi = n.q = 0;
  }
  /* le trajet du poisson : il quitte son bassin en tournant, la tête d'abord, suit le tuyau, puis file dans le grand bassin */
  function chemin(a, l) {
    const P = [],
      D = { h: [0, -29], b: [0, 29], g: [-29, 0], d: [29, 0] },
      courbe = (q) => {
        for (let t = 0; t < 1; t += 0.05) {
          const u = 1 - t,
            c = (k) => u ** 3 * q[0][k] + 3 * u * u * t * q[1][k] + 3 * u * t * t * q[2][k] + t ** 3 * q[3][k];
          P.push([c(0), c(1)]);
        }
      };
    const xd = X(N.f[a][0]),
      xa = X(but[a]);
    courbe([[xd, YD], [xd + 21, YD - 1], [xd, YD + 9], [xd, 64]]);
    l.forEach(([i, en, so]) => {
      const [x, y] = xy(i),
        A = [x + D[en][0], y + D[en][1]],
        C_ = [x + D[so][0], y + D[so][1]];
      for (let t = 0; t < 1; t += 0.1) {
        const u = 1 - t;
        P.push([u * u * A[0] + 2 * u * t * x + t * t * C_[0], u * u * A[1] + 2 * u * t * y + t * t * C_[1] + (N.cour[i] ? 3 * Math.sin(t * 6.283) : 0)]);
      }
    });
    const s = xa < 160 || (xa === 160 && a % 2) ? 1 : -1;
    courbe([[xa, 412], [xa, 434], [xa + 10 * s, YA + 2], [xa + 34 * s, YA + 2]]);
    P.push([xa + 34 * s, YA + 2]);
    return EAU.route(P);
  }
  /* vitesse : il démarre doucement et ralentit avant d'arriver */
  const allure = (t, a = 0.2, b = 0.32) => {
    const v = 1 / (1 - a / 2 - b / 2);
    return t < a ? (v * t * t) / (2 * a) : t < 1 - b ? v * (t - a / 2) : 1 - (v * (1 - t) ** 2) / (2 * b);
  };
  /* fait nager le poisson a sur une route ; k = sa taille au milieu, vu(s) = appelé à chaque image avec le chemin parcouru */
  const nager = (a, r, D, k, vu, fin = 1) =>
    new Promise((fini_) => {
      const n = NG[a],
        f = QA(".tuyf")[a],
        M = n.e.M,
        /* un petit groupe avance à la file, chacun à son rythme */
        ec = n.f.banc && k < 1 ? ((M[0].x1 - M[0].x0) * n.ech + 5) * k : 0,
        S = r.L + ec * Math.max(0, M.length - 1),
        bord = (s, w) => EAU.doux(s / w) * EAU.doux((r.L - s) / w);
      let t0 = 0,
        s = 0,
        sc = 0;
      n.trace = (n, x, o) => {
        const cx = r.x(sc),
          cy = r.y(sc);
        M.forEach((m, j) => {
          const q = Math.max(0, Math.min(r.L, s - ec * j + (ec ? 1.6 * Math.sin(n.ph * 0.4 + j * 2) * bord(s - ec * j, 40) : 0))),
            la = bord(q, 58),
            w = bord(q, 34),
            z = n.ech * (1 + (k - 1) * w);
          EAU.pose(
            x,
            n.R,
            n.e,
            m,
            o + r.x(q) - cx + m.ox * n.ech * (1 - w),
            o + r.y(q) - cy + m.oy * n.ech * (1 - w),
            n.f.debout ? () => 0 : (v) => r.a(q + v * la),
            n.f.debout ? () => 1 : (v) => r.m(q + v * la),
            z,
            n.ph + j * 1.7,
            n.force,
          );
        });
      };
      EAU.suit(n, (t) => {
        t0 = t0 || t;
        const p = Math.min(1, (t - t0) / D),
          v = s;
        s = (S * allure(p * fin)) / allure(fin); // fin < 1 : il arrive avec encore un peu d'élan
        sc = Math.max(0, Math.min(r.L, s - (ec * (M.length - 1)) / 2));
        n.force += (EAU.doux((s - v) / 3.2) - n.force) * 0.12;
        n.xy = [r.x(sc), r.y(sc)];
        f.style.transform = pose(...n.xy);
        vu && vu(s);
        if (p < 1) return;
        EAU.lache(n);
        n.h = n.mi = n.q = 0;
        n.but = r.m(r.L) < 0 ? -1 : 1;
        n.lac = n.but < 0 ? Math.PI : 0;
        n.vire = n.fil = 0;
        fini_();
      });
    });
  /* le poisson glisse jusqu'à son bassin */
  async function glisser(a, l) {
    etat[a] = 1;
    but[a] = l[l.length - 1][0] % C;
    QA(`.tuyz[data-v="${a}"]`).forEach((z) => z.style.setProperty("--x", X(but[a])));
    sortir(a);
    const f = QA(".tuyf")[a],
      j = pTuyaux.j;
    sfx(520, 0.12);
    const perles = l.map((q) => q[0]).filter((i) => N.perles.includes(i) && !prises.has(i));
    if (calme || !NG[a].e.pret) {
      await fondu(f, () => (f.style.transform = pose(X(but[a]), YA)));
      perles.forEach((i) => ramasse(i, 0));
    } else {
      const r = chemin(a, l),
        /* où passe-t-il devant chaque perle ? */
        ou = (i) => {
          const [x, y] = xy(i);
          let m = 1e9,
            k = 0;
          for (let s = 0; s < r.L; s += 3) {
            const d = Math.hypot(r.x(s) - x, r.y(s) - y);
            d < m && ((m = d), (k = s));
          }
          return k;
        },
        P = perles.map((i) => [i, ou(i)]);
      let sec = 1; // pas encore dans l'eau du bassin
      await nager(a, r, Math.round(1000 + r.L * 4.9), mince(NG[a]), (s) => {
        sec && s >= r.L - 58 && ((sec = 0), eclabousse(a), sfx(300, 0.1));
        while (P.length && s >= P[0][1]) ramasse(P.shift()[0], 1);
      }, 0.92);
      if (j !== pTuyaux.j) return;
      P.splice(0).forEach(([i]) => ramasse(i, 1));
      barbote(a);
    }
    if (j !== pTuyaux.j || !vivant()) return;
    etat[a] = 2;
    sfx(660, 0.25);
    vib(15);
    etiquette(a);
    dire(T("{nom} est arrivé !", { nom: nomP(eq[a]) }));
    verifier();
  }
  const fondu = async (f, milieu) => {
    const a = f.animate({ opacity: [1, 0] }, { duration: 200, fill: "forwards" });
    await a.finished;
    milieu();
    const b = f.animate({ opacity: [0, 1] }, { duration: 260 });
    a.cancel();
    await b.finished;
  };
  function ramasse(i, vole) {
    if (prises.has(i)) return;
    prises.add(i);
    sfx(880, 0.18);
    const p = Q(`.tuyl[data-i="${i}"]`),
      pc = Q(".tuypc");
    if (p && pc && vole) {
      p.style.zIndex = 3; // elle passe devant les tuyaux en s'envolant
      const r = p.getBoundingClientRect(),
        q = pc.getBoundingClientRect();
      p.animate([{ transform: "translate(-50%,-50%)", opacity: 1 }, { transform: `translate(-50%,-50%) translate(${(q.left - r.left).toFixed(0)}px,${(q.top - r.top).toFixed(0)}px) scale(.7)`, opacity: 1, offset: 0.9 }, { transform: `translate(-50%,-50%) translate(${(q.left - r.left).toFixed(0)}px,${(q.top - r.top).toFixed(0)}px) scale(.6)`, opacity: 0 }], { duration: 800, easing: "cubic-bezier(.4,0,.3,1)" });
    }
    p && (p.style.opacity = 0);
    pc && ((pc.querySelector("b").textContent = prises.size + "/" + N.perles.length), pc.setAttribute("aria-label", T("{n} perles sur {m}", { n: prises.size, m: N.perles.length })));
  }
  function etiquette(a) {
    const b = QA(".tuye")[a];
    if (!b) return;
    b.style.setProperty("--y", etat[a] === 2 ? 392 : 78);
    b.style.setProperty("--x", etat[a] === 2 && NG[a].xy ? Math.max(52, Math.min(268, NG[a].xy[0])) : X(etat[a] === 2 ? but[a] : N.f[a][0]));
    QA(".tuye").forEach((x) => x !== b && x.classList.remove("on")); // un nom à la fois
    b.classList.add("on");
    clearTimeout(b.t);
    b.t = setTimeout(() => b.classList.remove("on"), 1900);
  }
  /* après chaque geste : qui part, qui revient, et la fin du niveau */
  function verifier() {
    if (fini || !vivant()) return;
    const tr = trajets();
    /* un chemin ouvert à nouveau : le poisson revient au départ, et sa perle à sa place */
    tr.forEach((t, a) => {
      if (etat[a] !== 2 || t.ok) return;
      etat[a] = 0;
      const f = QA(".tuyf")[a];
      f.retour = 1;
      fondu(f, () => {
        f.retour = 0;
        etat[a] || (sortir(a), placer(f, a));
      });
    });
    /* son chemin passe maintenant sur une perle : il refait le trajet pour la prendre */
    tr.forEach((t, a) => {
      if (etat[a] !== 2 || !t.l.some((q) => N.perles.includes(q[0]) && !prises.has(q[0]))) return;
      etat[a] = 1;
      const f = QA(".tuyf")[a];
      fondu(f, () => {
        etat[a] = 0;
        sortir(a);
        placer(f, a);
        etat[a] = 1;
      }).then(() => {
        etat[a] = 0;
        verifier();
      });
    });
    const gardees = new Set(tr.flatMap((t, a) => (t.ok && etat[a] ? t.l.map((q) => q[0]) : [])));
    [...prises].forEach((i) => {
      if (gardees.has(i)) return;
      prises.delete(i);
      const p = Q(`.tuyl[data-i="${i}"]`);
      p && ((p.style.opacity = 1), (p.style.zIndex = ""));
    });
    dessiner();
    tr.forEach((t, a) => t.ok && !etat[a] && glisser(a, t.l));
    if (etat.every((x) => x === 2)) {
      if (prises.size < N.perles.length) return dire(T("Il manque une perle : fais passer un poisson dessus."));
      fini = !0;
      TUY.w =
        eq.length > 1
          ? eq.length > 2
            ? T("{a}, {b} et {c} nagent ensemble dans le grand bassin.", { a: nomP(eq[0]), b: nomP(eq[1]), c: nomP(eq[2]) })
            : T("{a} et {b} nagent ensemble dans le grand bassin.", { a: nomP(eq[0]), b: nomP(eq[1]) })
          : T("{a} barbote dans le grand bassin.", { a: nomP(eq[0]) });
      TUY.w = esc(TUY.w);
      const j = pTuyaux.j;
      setTimeout(() => {
        if (j !== pTuyaux.j || !vivant()) return;
        const ids = eq.map((p) => p.id);
        win();
        /* les poissons dans le grand bassin, dans la bulle « Bien joué ! » */
        const g = document.querySelector("#app .vwb .big");
        g && g.insertAdjacentHTML("afterend", APLD.svg(ids.length * 58 + 44, 74, APLD.grandBassin(8, 9, ids.length * 58 + 28, 56, st_, null, 0.8) + ids.map((id, k) => APLD.poisson(id, 51 + k * 58, 37 + (k % 2 ? 4 : -3), 46)).join(""), "tuyvw"));
      }, 1700);
      return;
    }
    tr.some((t, a) => t.gene && !etat[a]) && dire(T("Un autre poisson passe déjà par là."));
  }

  /* ---------- gestes ---------- */
  const note = () => hist.push({ ...miens }) > 60 && hist.shift(),
    bouge = () => {
      keep();
      dessiner();
      verifier();
    },
    libre = (i) => i >= 0 && !N.fixes[i] && !N.cour[i] && !N.obst.includes(i),
    occupe = (i) => trajets().some((t, a) => etat[a] === 1 && t.ok && t.l.some((q) => q[0] === i)); // un poisson passe par là
  function poser(i, t, de = -1) {
    if (fini || !libre(i) || occupe(i) || (de < 0 && !bac[t]) || i === de) return !1;
    note();
    de >= 0 ? delete miens[de] : bac[t]--;
    miens[i] && bac[miens[i]]++;
    miens[i] = t;
    bac[t] || (choix = "");
    sfx(430, 0.12);
    vib(8);
    bouge();
    return !0;
  }
  function reprendre(i) {
    if (fini || !miens[i] || occupe(i)) return !1;
    note();
    bac[miens[i]]++;
    delete miens[i];
    sfx(300, 0.08);
    bouge();
    return !0;
  }
  const etablir = (m) => {
    miens = m;
    bac = { ...N.bac };
    Object.values(m).forEach((t) => bac[t]--);
    choix = "";
    bouge();
  };
  /* la case sous un point de l'écran (tolérante : la plus proche) */
  function caseSous(x, y) {
    const r = Q(".tuycs").getBoundingClientRect(),
      c = Math.floor((x - r.left) / (r.width / C)),
      l = Math.floor((y - r.top) / (r.height / R));
    return c < 0 || l < 0 || c >= C || l >= R ? -1 : l * C + c;
  }
  /* où poser en lâchant : la case sous la pièce, sinon une case libre juste à côté, ou dans la direction d'un geste vif */
  function pres(x, y, g) {
    const i = caseSous(x, y);
    if (libre(i)) return i;
    const z = Q(".tuycs").getBoundingClientRect().width / C,
      e = g.e.lire();
    for (const [dx, dy] of [...(e.vif ? [0.4, 0.8, 1.2, 1.6].map((k) => [e.x * k, e.y * k]) : []), [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) {
      const j = caseSous(x + dx * z, y + dy * z);
      if (libre(j) && j !== g.de) return j;
    }
    return g.vu >= 0 && g.vu !== g.de && libre(g.vu) && performance.now() - g.quand < 220 ? g.vu : i;
  }
  let g0 = null,
    dernier = 0;
  const fl = () => Q(".tuyfl"),
    HAUT = 34; // la pièce flotte un peu au-dessus du doigt, pour qu'on la voie
  const suivre = (x, y) => {
    const f = fl(),
      r = Q(".tuyj").getBoundingClientRect();
    f.style.transform = `translate(${x - r.left}px,${y - r.top}px) translate(-50%,-50%) rotate(-3deg)`;
  };
  const viser = (i) => QA(".tuyc").forEach((c) => c.classList.toggle("vise", +c.dataset.v === i));
  const saisir = (a, o) => {
    if (!vivant()) return stop();
    const ev = o.evt;
    if (a === "toucher") {
      if (fini || g0) return;
      const s = o.cible.closest && o.cible.closest(".tuys,.tuyc");
      if (!s || !app.contains(s)) return;
      const de = s.classList.contains("tuyc") ? +s.dataset.v : -1,
        t = de < 0 ? s.dataset.v : miens[de];
      if (!t || (de < 0 && !bac[t]) || (de >= 0 && occupe(de))) return;
      g0 = { x: o.x, y: o.y, t, de, id: ev.pointerId, h: o.source === "tactile" ? HAUT : 0, va: !1, vu: -1, e: APLD.elan() };
      g0.e.note(o.x, o.y);
    } else if (g0 && ev.pointerId === g0.id) {
      if (a === "glisser") {
        g0.e.note(o.x, o.y);
        if (!g0.va) {
          if (Math.hypot(o.x - g0.x, o.y - g0.y) < 7) return;
          g0.va = !0;
          fl().innerHTML = TX(0, g0.t, 0);
          fl().classList.add("on");
          const s = g0.de < 0 ? Q(`.tuys[data-v="${g0.t}"]`) : Q(`.tuyt[data-i="${g0.de}"]`);
          s && s.classList.add("pris");
        }
        suivre(o.x, o.y - g0.h);
        const i = caseSous(o.x, o.y - g0.h);
        viser(libre(i) ? i : -1);
        libre(i) && ((g0.vu = i), (g0.quand = performance.now()));
      } else {
        ev.type === "pointercancel" || saisir("glisser", o); // le point où le doigt se lève compte aussi
        const g = g0;
        g0 = null;
        if (!g.va) return;
        dernier = Date.now();
        fl().classList.remove("on");
        QA(".pris").forEach((s) => s.classList.remove("pris"));
        viser(-1);
        if (ev.type === "pointercancel") return;
        const i = pres(o.x, o.y - g.h, g);
        if (libre(i)) poser(i, g.t, g.de);
        else if (g.de >= 0) reprendre(g.de);
        else i >= 0 && dire(T("Cette case est déjà prise."));
      }
    }
  };
  const ARR = [],
    stop = () => ARR.splice(0).forEach((f) => f());
  jeton = pTuyaux.j = (pTuyaux.j || 0) + 1;
  pTuyaux.stop && pTuyaux.stop();
  pTuyaux.stop = stop;
  Object.assign(act, {
    tuyP: (t) => {
      if (fini || Date.now() - dernier < 350 || !bac[t]) return;
      choix = choix === t ? "" : t;
      sfx(480, 0.06);
      dessiner();
    },
    tuyC: (v) => {
      const i = +v;
      if (fini || Date.now() - dernier < 350) return;
      if (choix && miens[i] !== choix) poser(i, choix);
      else if (miens[i]) reprendre(i);
      else dire(T("Choisis d’abord un tuyau en bas."));
    },
    /* un poisson touché fait une pirouette et dit son nom */
    tuyF: (v) => {
      const a = +v,
        f = QA(".tuyf")[a];
      if (!f || etat[a] === 1) return;
      etiquette(a);
      sfx(740, 0.12);
      const n = NG[a];
      if (calme || (n.avance && !n.bain) || n.vire || !n.e.pret) return;
      const dans = n.bain,
        [x, y] = dans ? n.xy : [X(N.f[a][0]), YD],
        c = dans ? n.but : 1,
        P = [];
      for (let g = 0; g <= 360; g += 12) P.push([x + 13 * c * Math.sin((g * Math.PI) / 180), y - 13 * (1 - Math.cos((g * Math.PI) / 180))]);
      const j = pTuyaux.j;
      dans && sortir(a);
      nager(a, EAU.route(P), 1200, 1).then(() => j === pTuyaux.j && vivant() && (etat[a] === 2 && dans ? barbote(a) : dessiner()));
    },
    tuyU: () => {
      if (fini || !hist.length || etat.includes(1)) return;
      etablir(hist.pop());
    },
    tuyR: () => {
      if (fini || !Object.keys(miens).length || etat.includes(1)) return;
      note();
      etablir({});
    },
    hint: () => {
      if (fini || etat.includes(1)) return;
      /* la solution la plus proche de ce qui est déjà posé : un bon chemin commencé autrement est gardé */
      const accord = (z) => Object.keys(z).filter((q) => miens[q] === z[q]).length,
        sol = G.solutions(N, 30).l.map(G.lireT).reduce((z, q) => (accord(q) > accord(z) ? q : z), N.sol),
        ordre = G.trajets(N, { ...N.fixes, ...sol }).flatMap((t) => t.l.map((q) => q[0])),
        i = ordre.find((q) => sol[q] && miens[q] !== sol[q]);
      if (i === undefined || !spend(PXI)) return;
      const t = sol[i],
        m = { ...miens };
      delete m[i];
      if (Object.values(m).filter((x) => x === t).length >= N.bac[t]) {
        const k = Object.keys(m).find((q) => m[q] === t && sol[q] !== t);
        k && delete m[k];
      }
      m[i] = t;
      hist = [];
      sfx(600, 0.15);
      etablir(m);
      dire(T("Un tuyau est à sa place."));
      const s = Q(`.tuyc[data-v="${i}"]`);
      s && (s.classList.add("aide"), setTimeout(() => s.classList.remove("aide"), 1600));
    },
  });
  page();
  jeton = pTuyaux.j;
  ARR.push(
    Input.sur(["toucher"], saisir, { cible: Q(".tuyj") }),
    Input.sur(["glisser", "lacher"], saisir, { annulation: !0 }),
    Input.sur(["defaire"], () => vivant() && act.tuyU(), { sources: ["clavier"], touches: { z: "defaire", Z: "defaire" } }),
  );
  const rs = () => (vivant() ? (cadre(), dessiner()) : stop());
  addEventListener("resize", rs);
  const iv = setInterval(() => vivant() || stop(), 1200);
  ARR.push(() => removeEventListener("resize", rs), () => clearInterval(iv));
  /* invités : présentés une fois au début du niveau */
  const inv = eq.find((p) => p.invite);
  if (lv === TuyauxNiveaux.length && !e) dire(T("Les niveaux continuent, à l’infini !"));
  else inv && lv && !e && dire(T("Invité du jour : {nom}.", { nom: nomP(inv) }));
  // tutoriels (tuto.js)
  window.TUYTU = () =>
    vivant() && {
      lv,
      fini,
      poses: Object.keys(miens).length,
      justes: () => Object.keys(N.sol).filter((q) => miens[q] === N.sol[q]).length,
      mal: () => Object.keys(miens).some((q) => miens[q] !== N.sol[q]),
      /* la main va de la première pièce utile à sa case ; corriger (début de l'app) : une pièce mal posée va d'abord à sa vraie case, ou retourne en bas */
      geste: (corriger) => {
        const M = Object.keys(N.sol).filter((q) => miens[q] !== N.sol[q]),
          f = corriger ? Object.keys(miens).find((q) => miens[q] !== N.sol[q]) : undefined,
          i = f === undefined ? M[0] : M.find((q) => !miens[q] && N.sol[q] === miens[f]);
        if (f === undefined && i === undefined) return null;
        const s = f === undefined ? Q(`.tuys[data-v="${N.sol[i]}"]`) : Q(`.tuyc[data-v="${f}"]`),
          c = i === undefined ? Q(`.tuys[data-v="${miens[f]}"]`) : Q(`.tuyc[data-v="${i}"]`);
        if (!s || !c) return null;
        const p = s.getBoundingClientRect(),
          q = c.getBoundingClientRect();
        return [
          [p.left + p.width / 2, p.top + p.height / 2],
          [(p.left + p.width / 2 + q.left + q.width / 2) / 2 + 26, (p.top + q.top) / 2],
          [q.left + q.width / 2, q.top + q.height / 2],
        ];
      },
    };
  verifier();
}
const TUYN = { hb: "Tuyau droit, de haut en bas", gd: "Tuyau droit, de gauche à droite", hg: "Coude, haut et gauche", hd: "Coude, haut et droite", gb: "Coude, gauche et bas", db: "Coude, droite et bas" };
