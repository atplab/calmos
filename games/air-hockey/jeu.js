// Air hockey : jeu (AH…ahActs), contrôles via Input
const AHN = 20;
const AHH = 1.7;
const AHR = 0.042;
const AHM = 0.072;
// maillet tenu par un joueur (plus gros, pour les gros pouces) ; le maillet de l'IA garde AHM
const AHMJ = 0.09;
const ahRB = () => ("lv" === AH.mode ? AHM : AHMJ);
/* Chute de la rondelle (début de partie et après un but) : AHDT secondes avant qu'elle soit jouable.
   r = temps restant : >1,25 invisible, 1,25→0,9 apparaît en hauteur, 0,9→0,65 plane, 0,65→0,25 tombe, puis rebondit. */
const AHDT = 1.5;
const ahDropR = (t) =>
  t
    ? "wait" === t.st
      ? AHDT
      : "cd" === t.st
        ? t.cd
        : "play" === t.st && t.pause > 0
          ? t.pause
          : 0
    : 0;
function ahDropH(r) {
  if (r <= 0) return 0;
  if (r < 0.25) return 0.16 * Math.sin(Math.PI * (1 - r / 0.25));
  if (r < 0.65) {
    const u = (0.65 - r) / 0.4;
    return 1 - u * u;
  }
  return 1 + 0.04 * Math.sin(r * 9);
}
const AHG = [0.32, 0.68];
const AHMAX = 3.4;
const AH = {
  mode: "",
  lv: 0,
  raf: 0,
  cv: null,
  x: null,
  W: 0,
  S: null,
  ptr: {},
  room: null,
  net: null,
  code: "",
  fr: "",
  role: "",
  last: 0,
  hp: null,
  hpT: 0,
  ended: !1,
  cd: 0,
  pt: 0,
  msg: "",
};
const ahTo = () => ("lv" === AH.mode ? 5 : 7);
const ahLvAI = (e) => (
  (e = Math.min(e, 30)),
  {
    spd: 0.85 + 0.13 * e,
    rx: Math.max(0.05, 0.32 - 0.014 * e),
    err: Math.max(0.01, 0.13 - 0.0062 * e),
    agg: Math.min(0.95, 0.35 + 0.032 * e),
  }
);
function ahMark(e, t) {
  const a = st.get("soc:me", null);
  a &&
    ((a.ah = { g: e, w: t || "", t: Date.now() }),
    st.set("soc:me", a),
    "function" == typeof socLater && socLater());
}
/* Table de Noël : imposée en mode Noël, achetable 450 bulles pour la garder à vie */
const ahXm = () =>
  xOnS() ||
  ("noel" === st.get("ah:skin", "") && st.get("ah:own", []).includes("noel"));
function ahSkSec() {
  const own = st.get("ah:own", []).includes("noel"),
    on = "noel" === st.get("ah:skin", ""),
    x = xOnS();
  return `<section class="rc ahsk" data-g="🎄"><div class="rc-ic">🎄</div><div class="rc-t"><small>Table</small><b>Table de Noël</b><span>${x ? "Active en mode Noël" + (own ? "" : " · achète-la pour la garder toute l’année") : own ? (on ? "Utilisée" : "Achetée") : "Guirlandes, houx et sucre d’orge"}</span></div>${x && own ? "" : `<button class="rc-go" data-a="ahSk">${own ? (on ? "Retirer" : "Utiliser") : "450 🫧"}</button>`}</section>`;
}
function ahHub() {
  (ahActs(), ahStop(), (cur = "airhockey"), nv("games"), theme("airhockey"));
  const e = st.get("ah:d", []),
    t = (() => {
      let k = 0;
      for (; e.includes(k);) k++;
      return k;
    })(),
    N = Math.max(20, 5 * Math.ceil((t + 6) / 5)),
    a = st.get("soc:me", null),
    s =
      a && a.fr
        ? Object.keys(a.fr)
            .filter((e) => a.fr[e] > 0 && SO.P[e])
            .sort((e, t) => scrNm(e).localeCompare(scrNm(t), "fr"))
        : [],
    n = ahInv(),
    o =
      window.claude && window.claude.use
        ? SO.uid
          ? ahOnPanel(s, n)
          : '<p class="note" style="margin:0">Active ton profil dans l’onglet Amis pour jouer en ligne.</p>'
        : '<p class="note" style="margin:0">Le jeu en ligne est offert dans l’app Claude.</p>',
    i = ALL.find((e) => "airhockey" === e.id) || {
      t: "Air hockey",
      s: "",
      ic: "🏒",
    },
    r = e.length,
    l = t,
    c =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    d =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  ((app.innerHTML = `<div class="top stk">${bk("home")}<div class="chip">🫧 ${FLX()}</div></div><section class="glass story pt-airhockey"><i>${gSv(i)}</i><h2>${i.t}</h2><p>Glisse ton maillet du bout du doigt et envoie la rondelle dans le but d’en face. Contre l’IA, le premier à 5 buts gagne. Dès certains niveaux, des obstacles apparaissent ; à deux ou en ligne, le premier à 7.</p></section>\n <div class="opts">${n.map((e) => `<section class="rc pt-airhockey" data-g="🏒"><div class="rc-ic">${socAv(e.id)}</div><div class="rc-t"><small>Invitation</small><b>${esc(e.nm)}</b><span>t’invite à une partie en ligne</span></div><button class="rc-go" data-a="ahJoin" data-v="${esc(e.g)}">Jouer${c}</button><button class="ahx" data-a="ahNo" data-v="${esc(e.g)}" aria-label="Refuser l’invitation de ${esc(e.nm)}">✕</button></section>`).join("")}\n <section class="rc rcx pt-airhockey" data-g="🏒"><div class="rc-ic">🏒</div><div class="rc-t"><small>${r ? "Continuer" : "Commencer"}</small><b>Niveau ${l + 1}</b><span>${r} gagné${r > 1 ? "s" : ""} · niveaux infinis · contre l’IA</span></div><button class="rc-go" data-a="ahLv" data-v="${l}">Jouer${c}</button></section>\n <section class="rc" data-g="⇅"><div class="rc-ic">👥</div><div class="rc-t"><small>Sur cet écran</small><b>À deux</b><span>Posez le téléphone à plat entre vous</span></div><button class="rc-go" data-a="ahLoc">Jouer${c}</button></section>\n <div class="dd pt-airhockey${AH.onOpen ? " open" : ""}" id="ahdd2"><button class="dd-h" data-a="ahOnT" aria-expanded="${!!AH.onOpen}" aria-controls="ahonl"><span><b>En ligne avec un ami</b><small>${n.length ? n.length + " invitation" + (n.length > 1 ? "s" : "") : "En direct, avec un ami ou un code"}</small></span>${d}</button><div class="dd-l" id="ahonl"><div class="dd-i soc-i">${o}</div></div></div>\n ${ahSkSec()}</div>`),
    window.scrollTo(0, 0));
}
/* Panneau « En ligne avec un ami » (v1873) : codes + amis, aux couleurs de la salle de jeux (en-ligne.css). */
function ahOnPanel(s, n) {
  const now = Date.now(),
    inv = new Set(n.map((e) => e.id)),
    on = (e) => {
      const p = SO.P[e] || {},
        r = p.pr || {};
      return (
        !(p.pv && 0 === p.pv.s) &&
        now - Math.max(+r.t || 0, (p.g && +p.g.t) || 0) < 17 * 6e4
      );
    },
    f = s.filter((e) => !inv.has(e)).sort((a, b) => on(b) - on(a)),
    row = (e, t, k, a, v, g) =>
      `<div class="ahon-r"><span class="ahon-av">${socAv(e)}</span><span class="ahon-t"><b>${esc(scrNm(e))}</b><small${k ? ' class="on"' : ""}>${t}</small></span><button class="ahon-go" data-a="${a}" data-v="${esc(v)}">${g}</button></div>`,
    l = [
      ...n.map((e) =>
        row(e.id, "t’invite à jouer", 1, "ahJoin", e.g, "Rejoindre"),
      ),
      ...f.map((e) =>
        row(
          e,
          on(e) ? "En ligne" : "Invite-le à jouer",
          on(e),
          "ahAsk",
          e,
          "Jouer",
        ),
      ),
    ];
  return `<div class="ahon"><p class="ahon-p">Joue en direct avec un ami : crée un code et partage-le, ou entre celui de ton ami.</p><div class="ahon-bt"><button class="ahon-b" data-a="ahCode">${JOUEURS} Créer un code</button><button class="ahon-b alt" data-a="ahCodeIn" aria-controls="ahcinf" aria-expanded="false">Entrer un code</button></div><div class="ahon-in" id="ahcinf" hidden><input id="ahcin" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="•••••" aria-label="Code de ton ami"><button class="ahon-go" data-a="ahCodeGo">Rejoindre</button></div>${l.length ? `<div class="ahon-l">${l.join("")}</div>` : '<p class="ahon-p ahon-v">Ajoute des amis dans l’onglet Amis pour les inviter d’un geste.</p>'}</div>`;
}
function ahMod(e) {
  const t = 1.7,
    a = t / 2,
    s = [],
    n = [],
    o = (e, t, a, n, o) =>
      s.push({
        x: e,
        y: t,
        r: a || 0.06,
        ax: n || 0,
        sp: o || 1.2,
        ph: 1.7 * s.length,
      }),
    i = (e, a) => {
      (n.push({ x: e, y: a, r: 0.05, w: "a" }),
        n.push({ x: 1 - e, y: t - a, r: 0.05, w: "b" }));
    };
  return (
    3 === e && o(0.5, a),
    4 === e && (o(0.3, a), o(0.7, a)),
    5 === e && i(0.14, 0.5),
    6 === e && o(0.5, a, 0.06, 0.25),
    7 === e && (o(0.5, 0.62), o(0.5, 1.08)),
    8 === e && i(0.5, 0.46),
    9 === e && (o(0.25, a), o(0.75, a), i(0.14, 0.5)),
    10 === e && (o(0.5, a - 0.2, 0.055, 0.2), o(0.5, 1.05, 0.055, 0.2, -1.2)),
    11 === e && (o(0.5, a, 0.085), i(0.14, 0.5)),
    12 === e && (o(0.3, 0.62), o(0.7, 0.62), o(0.3, 1.08), o(0.7, 1.08)),
    13 === e && (o(0.5, a, 0.06, 0.25), i(0.5, 0.46)),
    14 === e && (o(0.2, a, 0.05), o(0.5, a, 0.05), o(0.8, a, 0.05)),
    15 === e &&
      (o(0.5, 0.63, 0.055, 0.22),
      o(0.5, 1.07, 0.055, 0.22, -1.3),
      i(0.14, 0.5)),
    16 === e &&
      (o(0.28, 0.7), o(0.72, 0.7), o(0.28, 1), o(0.72, 1), i(0.5, 0.46)),
    17 === e &&
      (o(0.3, a, 0.05, 0.18),
      o(0.5, a, 0.05, 0.18, -1.1),
      o(0.7, a, 0.05, 0.18)),
    18 === e &&
      (o(0.25, 0.65),
      o(0.75, 0.65),
      o(0.25, t - 0.65),
      o(0.75, t - 0.65),
      o(0.5, a, 0.06, 0.22),
      i(0.14, 0.5)),
    19 === e &&
      (o(0.2, 0.7, 0.05, 0.12),
      o(0.8, 0.7, 0.05, 0.12, -1),
      o(0.2, 1, 0.05, 0.12),
      o(0.8, 1, 0.05, 0.12, -1),
      o(0.5, a, 0.07, 0.28),
      i(0.5, 0.46),
      i(0.12, 0.8)),
    e >= 20 && ahGen(e, o, i),
    { o: s, t: [] }
  );
}
function ahGen(e, o, i) {
  let h = (e * 2654435761) >>> 0;
  const R = () => {
      h = (h + 1831565813) >>> 0;
      let t = Math.imul(h ^ (h >>> 15), h | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    n = Math.min(8, 4 + Math.floor((e - 20) / 4)),
    P = [];
  for (let k = 0, g = 0; k < n && g < 80; g++) {
    const r = 0.045 + 0.03 * R(),
      x = 0.14 + 0.72 * R(),
      y = 0.55 + 0.6 * R();
    if (
      Math.hypot(x - 0.5, y - 0.51) < 0.2 ||
      Math.hypot(x - 0.5, y - 1.19) < 0.2 ||
      P.some((p) => Math.hypot(p[0] - x, p[1] - y) < 0.2)
    )
      continue;
    (P.push([x, y]), k++);
    const m = R() < 0.55 ? Math.min(0.08 + 0.2 * R(), x - 0.1, 0.9 - x) : 0;
    o(x, y, r, m, (0.8 + 0.9 * R()) * (R() < 0.5 ? -1 : 1));
  }
  for (let k = 0, c = 1 + Math.min(2, Math.floor((e - 20) / 8)); k < c; k++)
    i(0.1 + 0.26 * R(), 0.3 + 0.35 * R());
}
window.ahInv = () => {
  try {
    if (!SO.uid) return [];
    const e = st.get("ah:no", []),
      t = Date.now();
    return Object.entries(SO.P)
      .filter(
        ([a, s]) =>
          a !== SO.uid &&
          s &&
          s.ah &&
          s.ah.w === SO.uid &&
          s.ah.g &&
          t - (+s.ah.t || 0) < 33e4 && // la table ferme après 5 min (reseau.js)
          !e.includes(s.ah.g),
      )
      .map(([e, t]) => ({ id: e, g: t.ah.g, nm: scrNm(e) }));
  } catch (e) {
    return [];
  }
};
const ahOp = (e, t) => ({
  x: e.x + (e.ax ? Math.sin(t * e.sp + e.ph) * e.ax : 0),
  y: e.y,
});
function ahNewState() {
  return {
    p: { x: 0.5, y: 0.85, vx: 0, vy: 0 },
    a: { x: 0.5, y: 1.5, vx: 0, vy: 0, tx: 0.5, ty: 1.5 },
    b: { x: 0.5, y: 0.2, vx: 0, vy: 0, tx: 0.5, ty: 0.2 },
    s: [0, 0],
    st: "play",
    pause: 0,
    ai: { t: 0, tx: 0.5, ty: 0.2, mode: "home" },
    fl: 0,
    fls: 0,
  };
}
function ahScreen(e) {
  (ahActs(), ahStop(), (cur = "airhockey"), nv("games"), theme("airhockey"));
  const t =
    "lv" === AH.mode
      ? "Niveau " + (AH.lv + 1)
      : "loc" === AH.mode
        ? "À deux"
        : "En ligne";
  app.innerHTML = `<div class="ahs"><div class="top stk"><button class="back" data-a="ahBk">‹ Air hockey</button><b class="sott">${t}</b><div class="chip">🫧 ${FLX()}</div></div><div class="ahw" id="ahw"><canvas id="ahc" aria-label="Table d’air hockey"></canvas><div class="ahov" id="ahov" hidden></div></div><p class="m" id="m" role="status" aria-live="polite">${e ? esc(e) : ""}</p></div>`;
  const a = (AH.cv = $("#ahc"));
  ((AH.x = a.getContext("2d")),
    ahSize(),
    (AH.ptr = {}),
    // Contrôles via Input : toucher / glisser / lacher (aussi sur pointercancel) ; lostpointercapture reste direct.
    Input.sur("toucher", (q, { evt: e }) => ahPD(e), { cible: a }),
    Input.sur(["glisser", "survoler"], (q, { evt: e }) => ahPM(e), {
      cible: a,
    }),
    Input.sur("lacher", (q, { evt: e }) => ahPU(e), {
      cible: a,
      annulation: !0,
    }),
    a.addEventListener("lostpointercapture", ahPU),
    ahOrdi(),
    addEventListener("resize", ahSize),
    (AH.last = 0),
    (AH.raf = requestAnimationFrame(ahLoop)),
    window.scrollTo(0, 0));
}
function ahSize() {
  const e = AH.cv;
  if (!e || !e.isConnected) return;
  // table aussi large que l'écran (bord à bord) tant que la hauteur le permet ; sinon la plus grande possible
  const w = $("#ahw"),
    m = $("#m"),
    t = document.documentElement.clientWidth || innerWidth || 360,
    y = w ? w.getBoundingClientRect().top + (window.scrollY || 0) : 90,
    a = Math.max(260, innerHeight - SAB() - y - (m ? m.offsetHeight + 8 : 28));
  let s = t,
    n = 1.7 * s;
  n > a && ((n = a), (s = n / 1.7));
  w && w.classList.toggle("ahfull", s >= t - 1);
  const o = Math.min(2.5, devicePixelRatio || 1);
  ((e.style.width = s + "px"),
    (e.style.height = n + "px"),
    (e.width = Math.round(s * o)),
    (e.height = Math.round(n * o)),
    (AH.W = s),
    (AH.dpr = o));
}
const ahFlip = () => "net" === AH.mode && "g" === AH.role;
function ahPos(e) {
  const t = AH.cv.getBoundingClientRect();
  let a = (e.clientX - t.left) / t.width,
    s = ((e.clientY - t.top) / t.height) * 1.7;
  return (ahFlip() && ((a = 1 - a), (s = 1.7 - s)), { x: a, y: s });
}
function ahPD(e) {
  if (!AH.S) return;
  if ("loc" === AH.mode && Appareil.survole(e)) return;
  const t = ahPos(e);
  let a;
  if (
    ((a =
      "loc" === AH.mode
        ? t.y > 0.85
          ? "a"
          : "b"
        : "net" === AH.mode && "g" === AH.role
          ? "b"
          : "a"),
    !Object.values(AH.ptr).includes(a))
  ) {
    AH.ptr[e.pointerId] = a;
    try {
      AH.cv.setPointerCapture(e.pointerId);
    } catch (e) {}
    (ahAim(a, t), e.preventDefault());
  }
}
// Ordinateur : le maillet suit la souris sans appuyer. À deux, la souris joue en bas et les flèches (ou ZQSD) en haut.
let ahArr = [];
function ahOrdi() {
  (ahArr.forEach((f) => f()), (ahArr = []), (AH.kb = null));
  if (!Appareil.souris()) return;
  const moi = "net" === AH.mode && "g" === AH.role ? "b" : "a";
  ahArr.push(
    Input.sur(["glisser", "survoler"], (q, { evt: e }) => {
      AH.S &&
        AH.cv &&
        AH.cv.isConnected &&
        Appareil.survole(e) &&
        ahAim(moi, ahPos(e));
    }),
  );
  if ("loc" !== AH.mode) return;
  const tenu = (AH.kb = {});
  ahArr.push(
    Input.sur(
      ["bougerGauche", "bougerDroite", "monter", "descendre"],
      (a, i) => {
        if (!AH.cv || !AH.cv.isConnected) return;
        "relache" === i.phase
          ? delete tenu[a]
          : ((tenu[a] = 1), i.evt.preventDefault());
      },
      {
        sources: ["clavier"],
        relache: !0,
        touches: {
          KeyA: "bougerGauche",
          KeyD: "bougerDroite",
          KeyW: "monter",
          KeyS: "descendre",
        },
        actif: () => !!AH.cv && AH.cv.isConnected,
      },
    ),
  );
}
function ahClavier(s, dt) {
  const k = AH.kb;
  if (!k) return;
  const x = (k.bougerDroite ? 1 : 0) - (k.bougerGauche ? 1 : 0),
    y = (k.descendre ? 1 : 0) - (k.monter ? 1 : 0),
    n = Math.hypot(x, y) || 1;
  (x || y) &&
    ahAim("b", {
      x: s.b.tx + (1.5 * dt * x) / n,
      y: s.b.ty + (1.5 * dt * y) / n,
    });
}
function ahPM(e) {
  if ("loc" === AH.mode && Appareil.survole(e)) return;
  const t = AH.ptr[e.pointerId];
  t && (ahAim(t, ahPos(e)), e.preventDefault());
}
function ahPU(e) {
  delete AH.ptr[e.pointerId];
}
function ahAim(e, t) {
  const a = AH.S[e],
    m = "a" === e ? AHMJ : ahRB(),
    s = "a" === e ? 0.85 + m : m,
    n = "a" === e ? 1.7 - m : 0.85 - m;
  if (
    ((a.tx = Math.max(m, Math.min(1 - m, t.x))),
    (a.ty = Math.max(s, Math.min(n, t.y))),
    "net" === AH.mode && "g" === AH.role && AH.net)
  ) {
    const e = performance.now();
    e - AH.pt > 30 &&
      ((AH.pt = e),
      AH.net.envoyerEtat({ r: "g", m: [+a.tx.toFixed(4), +a.ty.toFixed(4)] }));
  }
}
function ahMove(e, t, a) {
  const s = e.tx - e.x,
    n = e.ty - e.y,
    o = Math.hypot(s, n),
    i = Math.min(o, a * t),
    r = o ? e.x + (s / o) * i : e.x,
    l = o ? e.y + (n / o) * i : e.y;
  ((e.px = e.x),
    (e.py = e.y),
    (e.vx = (r - e.x) / t),
    (e.vy = (l - e.y) / t),
    (e.x = r),
    (e.y = l));
}
// rondelle coincée entre un maillet et une bande : elle glisse le long de la bande au lieu de passer à travers
function ahBande(e, t, o) {
  for (let k = 0; k < 2; k++) {
    const g = e.x > AHG[0] && e.x < AHG[1],
      cx = Math.min(0.958, Math.max(AHR, e.x)),
      cy = g ? e.y : Math.min(1.658, Math.max(AHR, e.y));
    if (cx === e.x && cy === e.y) return;
    const bx = cx !== e.x;
    ((e.x = cx), (e.y = cy));
    if (bx) {
      const d = e.x - t.x,
        h = Math.sqrt(Math.max(0, o * o - d * d));
      ((e.y = t.y + (e.y >= t.y ? h : -h)), (e.vx = 0));
    } else {
      const d = e.y - t.y,
        h = Math.sqrt(Math.max(0, o * o - d * d));
      ((e.x = t.x + (e.x >= t.x ? h : -h)), (e.vy = 0));
    }
  }
}
function ahHit(e, t, R) {
  const a = e.x - t.x,
    s = e.y - t.y,
    n = Math.hypot(a, s),
    o = AHR + R;
  if (n >= o || 0 === n) return !1;
  const i = a / n,
    r = s / n;
  ((e.x = t.x + i * o), (e.y = t.y + r * o));
  ahBande(e, t, o);
  const l = (e.vx - t.vx) * i + (e.vy - t.vy) * r;
  l < 0 && ((e.vx -= 1.85 * l * i), (e.vy -= 1.85 * l * r));
  const c = Math.hypot(e.vx, e.vy);
  return (c > 3.4 && ((e.vx *= 3.4 / c), (e.vy *= 3.4 / c)), l < -0.3);
}
function ahFin(e, M) {
  [e.a, e.b].forEach(
    (m, k) => ((m.x = M[k][2]), (m.y = M[k][3]), (m.px = m.x), (m.py = m.y)),
  );
}
function ahStep(e, t) {
  const a = e.p;
  let n = 0;
  e.t = (e.t || 0) + t;
  const o = e.mod,
    // maillets déplacés par petits pas avec la rondelle (sinon un maillet rapide la traversait en une image)
    M = [e.a, e.b].map((m) => [m.px ?? m.x, m.py ?? m.y, m.x, m.y]),
    N = Math.min(
      16,
      Math.max(
        4,
        Math.ceil(
          Math.max(
            ...M.map((m) => Math.hypot(m[2] - m[0], m[3] - m[1])),
            Math.hypot(a.vx, a.vy) * t,
          ) / 0.03,
        ),
      ),
    ),
    s = t / N;
  for (let t = 0; t < N; t++) {
    [e.a, e.b].forEach((m, k) => {
      const f = (t + 1) / N;
      ((m.x = M[k][0] + (M[k][2] - M[k][0]) * f),
        (m.y = M[k][1] + (M[k][3] - M[k][1]) * f));
    });
    if (
      ((a.x += a.vx * s),
      (a.y += a.vy * s),
      a.x < AHR
        ? ((a.x = AHR), (a.vx = 0.9 * Math.abs(a.vx)), (n = 1))
        : a.x > 0.958 &&
          ((a.x = 0.958), (a.vx = 0.9 * -Math.abs(a.vx)), (n = 1)),
      a.x > AHG[0] && a.x < AHG[1])
    )
      for (const e of AHG)
        for (const t of [0, 1.7]) {
          const s = a.x - e,
            o = a.y - t,
            i = Math.hypot(s, o);
          if (i < AHR && i > 0) {
            const r = s / i,
              l = o / i,
              c = a.vx * r + a.vy * l;
            ((a.x = e + r * AHR),
              (a.y = t + l * AHR),
              c < 0 && ((a.vx -= 1.8 * c * r), (a.vy -= 1.8 * c * l)),
              (n = 1));
          }
        }
    else
      a.y < AHR
        ? ((a.y = AHR), (a.vy = 0.9 * Math.abs(a.vy)), (n = 1))
        : a.y > 1.658 &&
          ((a.y = 1.658), (a.vy = 0.9 * -Math.abs(a.vy)), (n = 1));
    if (o) {
      for (const t of o.o) {
        const s = ahOp(t, e.t),
          o = a.x - s.x,
          i = a.y - s.y,
          r = Math.hypot(o, i),
          l = AHR + t.r;
        if (r < l && r > 0) {
          const e = o / r,
            t = i / r,
            c = a.vx * e + a.vy * t;
          ((a.x = s.x + e * l),
            (a.y = s.y + t * l),
            c < 0 && ((a.vx -= 2 * c * e), (a.vy -= 2 * c * t)),
            (n = 1));
        }
      }
      for (const e of o.t)
        if (Math.hypot(a.x - e.x, a.y - e.y) < e.r + 0.4 * AHR)
          return "a" === e.w ? "A" : "B";
    }
    if (
      ((ahHit(a, e.a, AHMJ) || ahHit(a, e.b, ahRB())) && (n = 2), a.y < -0.0504)
    )
      return (ahFin(e, M), "a");
    if (a.y > 1.7504) return (ahFin(e, M), "b");
  }
  ahFin(e, M);
  {
    const q = Math.min(a.x - AHR, 0.958 - a.x),
      w = Math.min(a.y - AHR, 1.658 - a.y);
    if (
      q < 0.09 &&
      w < 0.09 &&
      Math.hypot(a.vx, a.vy) < 0.4 &&
      (a.x < AHG[0] || a.x > AHG[1])
    ) {
      if ((e.stk = (e.stk || 0) + t) > 0.4) {
        const d = Math.hypot(0.5 - a.x, 0.85 - a.y) || 1;
        ((a.vx = (1.7 * (0.5 - a.x)) / d + 0.4 * (Math.random() - 0.5)),
          (a.vy = (1.7 * (0.85 - a.y)) / d + 0.4 * (Math.random() - 0.5)),
          (e.stk = 0),
          sfx(300, 0.05));
      }
    } else e.stk = 0;
  }
  const i = Math.pow(0.992, 60 * t);
  return (
    (a.vx *= i),
    (a.vy *= i),
    2 === n
      ? sfx(520 + 80 * Math.random(), 0.04)
      : 1 === n && Math.hypot(a.vx, a.vy) > 0.6 && sfx(260, 0.03),
    ""
  );
}
function ahAI(e, t) {
  const a = ahLvAI(AH.lv),
    s = e.b,
    n = e.p,
    o = e.ai;
  if (((o.t -= t), o.t <= 0)) {
    o.t = a.rx * (0.7 + 0.6 * Math.random());
    const e = 2 * (Math.random() - 0.5) * a.err;
    if (n.y < 0.85 && (n.vy > -1.2 || n.y < s.y))
      if (n.y < s.y + 0.02)
        ((o.mode = "back"),
          (o.tx = n.x + (n.x < 0.5 ? 0.12 : -0.12)),
          (o.ty = Math.max(AHM, n.y - 0.16)));
      else {
        const t = 1.7,
          i = 0.5 + 3 * e - n.x,
          r = t - n.y,
          l = Math.hypot(i, r) || 1,
          c = i / l,
          d = r / l;
        Math.hypot(
          s.x - (n.x - c * (AHR + AHM)),
          s.y - (n.y - d * (AHR + AHM)),
        ) < 0.05 || Math.random() < 0.25 * a.agg
          ? ((o.mode = "hit"), (o.tx = n.x + 0.18 * c), (o.ty = n.y + 0.18 * d))
          : ((o.mode = "set"),
            (o.tx = n.x - c * (AHR + AHM) * 1.05),
            (o.ty = n.y - d * (AHR + AHM) * 1.05));
      }
    else {
      o.mode = "home";
      let t = n.x;
      if (n.vy < -0.1) {
        const e = (n.y - 0.22) / -n.vy;
        t = n.x + n.vx * e;
        for (let e = 0; e < 4; e++)
          t < AHR ? (t = 0.084 - t) : t > 0.958 && (t = 1.916 - t);
      }
      ((o.tx = 0.5 + (t - 0.5) * (0.45 + 0.4 * a.agg) + e),
        (o.ty = 0.17 + 0.3 * e));
    }
  }
  ((s.tx = Math.max(AHM, Math.min(0.928, o.tx))),
    (s.ty = Math.max(AHM, Math.min(0.778, o.ty))));
}
function ahGoal(e, t) {
  (("A" !== t && "B" !== t) ||
    ((e.s["A" === t ? 0 : 1] = ahTo() - 1), (t = t.toLowerCase())),
    e.s["a" === t ? 0 : 1]++,
    (e.fl = 1),
    (e.fls = "a" === t ? 1 : 0),
    sfx("a" === t ? 880 : 330, 0.22));
  try {
    vib(20);
  } catch (e) {}
  const a = e.p;
  ((a.vx = a.vy = 0),
    (a.x = 0.5),
    (a.y = "a" === t ? 0.51 : 1.19),
    (e.pause = AHDT),
    (e.s[0] >= ahTo() || e.s[1] >= ahTo()) &&
      ((e.st = "end"),
      (e.pause = 0),
      setTimeout(() => ahEnd(e.s[0] > e.s[1]), 700)));
}
function ahLoop(e) {
  const t = AH.cv;
  if (!t || !t.isConnected) return void ahStop();
  const a = Math.min(0.033, AH.last ? (e - AH.last) / 1e3 : 0.016);
  AH.last = e;
  const s = AH.S;
  if (s) {
    if ("net" === AH.mode && "g" === AH.role) {
      ahGuest(a);
      // Battement : la position du maillet part au moins 4 fois par seconde, même immobile.
      const e = performance.now();
      AH.net &&
        e - AH.pt > 250 &&
        ((AH.pt = e),
        AH.net.envoyerEtat({
          r: "g",
          m: [+s.b.tx.toFixed(4), +s.b.ty.toFixed(4)],
        }));
    } else {
      if ("play" === s.st || "cd" === s.st)
        if (
          (ahClavier(s, a),
          ahMove(s.a, a, 7),
          "lv" === AH.mode && ahAI(s, a),
          "lv" === AH.mode
            ? ahMove(s.b, a, ahLvAI(AH.lv).spd)
            : ahMove(s.b, a, 7),
          "cd" === s.st)
        )
          ((s.cd -= a), s.cd <= 0 && (s.st = "play"));
        else if (s.pause > 0) s.pause -= a;
        else {
          const e = ahStep(s, a);
          e && ahGoal(s, e);
        }
      if (
        (s.fl > 0 && (s.fl = Math.max(0, s.fl - 1.6 * a)),
        "net" === AH.mode && AH.net)
      ) {
        const e = performance.now();
        if (e - AH.pt > 30) {
          AH.pt = e;
          const t = (e) => +e.toFixed(4);
          AH.net.envoyerEtat({
            r: "h",
            g: AH.man,
            st: s.st,
            cd: +(s.cd || 0).toFixed(2),
            pz: +(s.pause || 0).toFixed(2),
            s: s.s,
            a: [t(s.a.x), t(s.a.y)],
            b: [t(s.b.x), t(s.b.y)],
            p: [t(s.p.x), t(s.p.y), t(s.p.vx), t(s.p.vy)],
            fl: +s.fl.toFixed(2),
            fs: s.fls,
          });
        }
        AH.hpT && e - AH.hpT > 6e3 && "end" !== s.st && ahLost();
      }
    }
    ahDraw();
  }
  AH.raf = requestAnimationFrame(ahLoop);
}
function ahGuest(e) {
  const t = AH.S,
    a = AH.hp;
  if (!a) return;
  const s = performance.now(),
    n = Math.min(0.12, (s - AH.hpT) / 1e3);
  ((t.s = a.s),
    (t.st = a.st),
    (t.cd = a.cd),
    (t.pause = a.pz || 0),
    (t.fl = a.fl),
    (t.fls = a.fs),
    (t.a.x = a.a[0]),
    (t.a.y = a.a[1]));
  const o = a.p[0] + a.p[2] * n,
    i = a.p[1] + a.p[3] * n;
  ((t.p.x += 0.6 * (o - t.p.x)),
    (t.p.y += 0.6 * (i - t.p.y)),
    Math.hypot(o - t.p.x, i - t.p.y) > 0.2 && ((t.p.x = o), (t.p.y = i)));
  const r = t.b;
  ((r.x += (r.tx - r.x) * Math.min(1, 20 * e)),
    (r.y += (r.ty - r.y) * Math.min(1, 20 * e)),
    s - AH.hpT > 6e3 && "end" !== t.st && ahLost(),
    "end" !== t.st ||
      AH.ended ||
      ((AH.ended = !0), setTimeout(() => ahEnd(t.s[1] > t.s[0]), 500)));
}
/* Décor de Noël de la table : flocon au centre, houx aux coins, petites boules */
function ahXDeco(e) {
  e.save();
  e.strokeStyle = "rgba(120,190,240,.55)";
  e.lineWidth = 0.006;
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3,
      c = Math.cos(a),
      s = Math.sin(a);
    (e.beginPath(),
      e.moveTo(0.5, 0.85),
      e.lineTo(0.5 + 0.11 * c, 0.85 + 0.11 * s),
      e.stroke());
    (e.beginPath(),
      e.moveTo(0.5 + 0.07 * c, 0.85 + 0.07 * s),
      e.lineTo(
        0.5 + 0.07 * c + 0.025 * Math.cos(a + 0.8),
        0.85 + 0.07 * s + 0.025 * Math.sin(a + 0.8),
      ),
      e.moveTo(0.5 + 0.07 * c, 0.85 + 0.07 * s),
      e.lineTo(
        0.5 + 0.07 * c + 0.025 * Math.cos(a - 0.8),
        0.85 + 0.07 * s + 0.025 * Math.sin(a - 0.8),
      ),
      e.stroke());
  }
  [
    [0.06, 0.06, 1, 1],
    [0.94, 0.06, -1, 1],
    [0.06, 1.64, 1, -1],
    [0.94, 1.64, -1, -1],
  ].forEach(([x, y, f, g]) => {
    e.fillStyle = "#2f9a4a";
    (e.beginPath(),
      e.ellipse(x + 0.035 * f, y, 0.04, 0.016, 0.5 * f * g, 0, 7),
      e.fill());
    (e.beginPath(),
      e.ellipse(x, y + 0.035 * g, 0.016, 0.04, 0.5 * f * g, 0, 7),
      e.fill());
    e.fillStyle = "#e8323e";
    [
      [0, 0],
      [0.013, 0.009],
      [-0.006, 0.014],
    ].forEach(
      ([a, b]) => (
        e.beginPath(),
        e.arc(x + a * f, y + b * g, 0.011, 0, 7),
        e.fill()
      ),
    );
  });
  const C = ["#ff4d4d", "#ffd24a", "#3ddc84", "#5ab8ff", "#ff8ad8"];
  for (let k = 0; k < 8; k++)
    [0.03, 0.97].forEach((x, j) => {
      e.fillStyle = C[(k + j * 2) % 5];
      (e.beginPath(), e.arc(x, 0.25 + k * 0.17, 0.009, 0, 7), e.fill());
    });
  e.restore();
}
function ahDraw() {
  const e = AH.x,
    t = AH.S,
    a = AH.dpr,
    s = AH.W * a,
    n = 1.7 * s,
    o = ahFlip();
  (e.setTransform(1, 0, 0, 1, 0, 0),
    e.clearRect(0, 0, s, n),
    e.setTransform(o ? -s : s, 0, 0, o ? -s : s, o ? s : 0, o ? n : 0));
  const i = e.createLinearGradient(0, 0, 0, 1.7),
    XM = ahXm();
  (i.addColorStop(0, "#dff3ff"),
    i.addColorStop(0.5, "#f4fbff"),
    i.addColorStop(1, "#dff3ff"),
    (e.fillStyle = i),
    e.beginPath(),
    e.roundRect(0, 0, 1, 1.7, 0.06),
    e.fill(),
    (e.fillStyle = "rgba(80,140,190,.16)"));
  for (let t = 0.06; t < 1.7; t += 0.07)
    for (let a = 0.06 + (Math.round(t / 0.07) % 2) * 0.035; a < 1; a += 0.07)
      (e.beginPath(), e.arc(a, t, 0.0045, 0, 7), e.fill());
  if (
    ((e.lineWidth = 0.008),
    (e.strokeStyle = "rgba(214,54,63,.55)"),
    e.beginPath(),
    e.moveTo(0, 0.85),
    e.lineTo(1, 0.85),
    e.stroke(),
    (e.strokeStyle = XM ? "rgba(40,140,80,.6)" : "rgba(60,110,200,.45)"),
    e.beginPath(),
    e.arc(0.5, 0.85, 0.16, 0, 7),
    e.stroke(),
    e.beginPath(),
    e.arc(0.5, 0, 0.2, 0, Math.PI),
    e.stroke(),
    e.beginPath(),
    e.arc(0.5, 1.7, 0.2, Math.PI, 2 * Math.PI),
    e.stroke(),
    t &&
      t.fl > 0 &&
      ((e.fillStyle = `rgba(${t.fls ? "255,210,90" : "120,170,255"},${0.35 * t.fl})`),
      e.fillRect(0, t.fls ? 0 : 0.85, 1, 0.85)),
    XM && ahXDeco(e),
    (e.lineWidth = 0.03),
    (e.strokeStyle = XM ? "#c8202a" : "#2c3e66"),
    (e.lineCap = "round"),
    e.beginPath(),
    e.moveTo(0, 0),
    e.lineTo(AHG[0], 0),
    e.moveTo(AHG[1], 0),
    e.lineTo(1, 0),
    e.moveTo(0, 1.7),
    e.lineTo(AHG[0], 1.7),
    e.moveTo(AHG[1], 1.7),
    e.lineTo(1, 1.7),
    e.moveTo(0, 0),
    e.lineTo(0, 1.7),
    e.moveTo(1, 0),
    e.lineTo(1, 1.7),
    e.stroke(),
    (e.fillStyle = "#16213d"),
    e.fillRect(AHG[0], -0.02, AHG[1] - AHG[0], 0.03),
    e.fillRect(AHG[0], 1.69, AHG[1] - AHG[0], 0.03),
    !t)
  )
    return;
  const r = (t, a, s, M) => {
    const k = M / AHM;
    ((e.fillStyle = "rgba(0,0,0,.15)"),
      e.beginPath(),
      e.arc(t.x + 0.008, t.y + 0.012, M, 0, 7),
      e.fill());
    const n = e.createRadialGradient(
      t.x - 0.02 * k,
      t.y - 0.02 * k,
      0.01,
      t.x,
      t.y,
      M,
    );
    (n.addColorStop(0, a),
      n.addColorStop(1, s),
      (e.fillStyle = n),
      e.beginPath(),
      e.arc(t.x, t.y, M, 0, 7),
      e.fill(),
      (e.fillStyle = s),
      e.beginPath(),
      e.arc(t.x, t.y, 0.0324 * k, 0, 7),
      e.fill(),
      (e.fillStyle = "rgba(255,255,255,.35)"),
      e.beginPath(),
      e.arc(t.x - 0.01 * k, t.y - 0.012 * k, 0.01584 * k, 0, 7),
      e.fill());
  };
  if (t.mod) {
    for (const a of t.mod.t) {
      const t = "a" === a.w;
      ((e.fillStyle = t ? "rgba(255,200,60,.35)" : "rgba(230,70,80,.3)"),
        e.beginPath(),
        e.arc(a.x, a.y, 1.5 * a.r, 0, 7),
        e.fill(),
        (e.fillStyle = t ? "#ffc83c" : "#e5464f"),
        e.beginPath(),
        e.arc(a.x, a.y, a.r, 0, 7),
        e.fill(),
        (e.strokeStyle = "#fff"),
        (e.lineWidth = 0.006),
        e.beginPath(),
        e.arc(a.x, a.y, 0.6 * a.r, 0, 7),
        e.stroke());
    }
    for (const a of t.mod.o) {
      const s = ahOp(a, t.t || 0);
      ((e.fillStyle = "rgba(0,0,0,.15)"),
        e.beginPath(),
        e.arc(s.x + 0.008, s.y + 0.012, a.r, 0, 7),
        e.fill());
      const n = e.createRadialGradient(
        s.x - 0.015,
        s.y - 0.015,
        0.005,
        s.x,
        s.y,
        a.r,
      );
      (n.addColorStop(0, "#8fa6d8"),
        n.addColorStop(1, "#34457a"),
        (e.fillStyle = n),
        e.beginPath(),
        e.arc(s.x, s.y, a.r, 0, 7),
        e.fill(),
        (e.strokeStyle = "#dff3ff"),
        (e.lineWidth = 0.007),
        e.beginPath(),
        e.arc(s.x, s.y, 0.55 * a.r, 0, 7),
        e.stroke());
    }
  }
  (XM
    ? r(t.b, "#8fe0a8", "#1f8a4a", ahRB())
    : r(t.b, "#7fb0ff", "#2f5fc4", ahRB()),
    r(t.a, "#ff8a8f", "#c9323d", AHMJ));
  const l = t.p,
    dr = ahDropR(t),
    dh = ahDropH(dr),
    dk = 1 + 0.9 * dh,
    da = dr > 1.25 ? 0 : dr > 0.9 ? (1.25 - dr) / 0.35 : 1;
  // atterrissage : petit choc sourd et anneau qui s'élargit
  if ((AH.dr || 0) > 0.25 && dr <= 0.25 && dr > 0) {
    sfx(150, 0.12);
    try {
      vib(12);
    } catch (e) {}
  }
  ((AH.dr = dr),
    dr > 0 &&
      dr < 0.25 &&
      ((e.strokeStyle = `rgba(60,110,200,${0.45 * (dr / 0.25)})`),
      (e.lineWidth = 0.006),
      e.beginPath(),
      e.arc(l.x, l.y, AHR * (1.2 + 1.8 * (1 - dr / 0.25)), 0, 7),
      e.stroke()),
    e.save(),
    (e.globalAlpha = da),
    (e.fillStyle = `rgba(0,0,0,${0.18 * (1 - 0.55 * Math.min(1, dh))})`),
    e.beginPath(),
    e.arc(
      l.x + 0.006 + 0.05 * dh,
      l.y + 0.009 + 0.07 * dh,
      AHR * (1 + 0.35 * dh),
      0,
      7,
    ),
    e.fill(),
    (e.fillStyle = "#22283a"),
    e.beginPath(),
    e.arc(l.x, l.y, AHR * dk, 0, 7),
    e.fill(),
    (e.strokeStyle = "#4b5470"),
    (e.lineWidth = 0.006 * dk),
    e.beginPath(),
    e.arc(l.x, l.y, 0.02604 * dk, 0, 7),
    e.stroke(),
    e.restore(),
    e.setTransform(1, 0, 0, 1, 0, 0),
    e.save(),
    (e.globalAlpha = 0.2),
    (e.fillStyle = "#16213d"),
    (e.font = `800 ${Math.round(0.17 * s)}px Fraunces,Georgia,serif`),
    (e.textAlign = "center"),
    (e.textBaseline = "middle"));
  {
    const a = o ? t.s[1] : t.s[0],
      i = o ? t.s[0] : t.s[1];
    (e.fillText(String(a), 0.86 * s, 0.6 * n),
      e.save(),
      e.translate(0.86 * s, 0.4 * n),
      "loc" === AH.mode && e.rotate(Math.PI),
      e.fillText(String(i), 0, 0),
      e.restore());
  }
  e.restore();
}
function ahOv(e) {
  const t = $("#ahov");
  if (t) {
    if (!e) return ((t.hidden = !0), void (t.innerHTML = ""));
    ((t.innerHTML = `<div class="glass ahbox">${e}</div>`), (t.hidden = !1));
  }
}
function ahEnd(e) {
  const t = AH.S;
  if (!t || !$("#ahov")) return;
  t.st = "end";
  let a = 0,
    s = "";
  if ("lv" === AH.mode) {
    if (e) {
      BTPS.verser("ah:" + AH.lv, "airhockey");
      const e = st.get("ah:d", []),
        t = !e.includes(AH.lv);
      (t && (e.push(AH.lv), st.set("ah:d", e)),
        (a = t ? Math.min(10, 2 + Math.floor(AH.lv / 5)) : 1));
    }
  } else "net" === AH.mode && e && (a = 2);
  if (((a = dmR("airhockey", a)), a)) {
    ((fl += a), st.set("fl", fl));
    const e = $(".chip");
    e && (e.textContent = "🫧 " + FLX());
  }
  ((s =
    "loc" === AH.mode
      ? `<h2>${t.s[0] > t.s[1] ? "Rouge" : "Bleu"} gagne !</h2><p class="note">${t.s[0]} à ${t.s[1]}</p><div class="chrow"><button class="btn" data-a="ahLoc">Rejouer</button><button class="btn alt" data-a="ahBk">Terminer</button></div>`
      : `<h2>${e ? "Victoire !" : "Défaite"}</h2><p class="note">${"g" === AH.role ? t.s[1] : t.s[0]} à ${"g" === AH.role ? t.s[0] : t.s[1]}${a ? ` · +${a} 🫧` : ""}</p>${"net" === AH.mode ? '<p class="note ahrev" aria-live="polite"></p>' : ""}<div class="chrow">${"net" === AH.mode && AH.net ? `<button class="btn" data-a="ahRev">Revanche</button>` : ""}${"lv" === AH.mode ? (e ? `<button class="btn" data-a="ahLv" data-v="${AH.lv + 1}">Niveau suivant</button>` : `<button class="btn" data-a="ahLv" data-v="${AH.lv}">Rejouer</button>`) : ""}<button class="btn alt" data-a="ahBk">Terminer</button></div>`),
    sfx(e ? 990 : 220, 0.3),
    ahOv(s),
    "net" === AH.mode && ahRevFin());
}
function ahLost() {
  AH.ended ||
    ((AH.ended = !0),
    AH.S && (AH.S.st = "end"),
    ahOv(
      '<h2>Connexion perdue</h2><p class="note">Ton ami n’est plus là.</p><div class="chrow"><button class="btn alt" data-a="ahBk">Terminer</button></div>',
    ),
    ahNetEnd());
}
function ahStop() {
  (cancelAnimationFrame(AH.raf),
    (AH.raf = 0),
    ahArr.forEach((f) => f()),
    (ahArr = []),
    removeEventListener("resize", ahSize),
    ("net" === AH.mode || AH.net) && ahNetEnd());
}
/* En ligne : WebRTC via AHR (games/air-hockey/reseau.js). Firestore ne sert qu'à se trouver. */
function ahNetEnd() {
  const e = AH.net;
  ahFinAttente();
  AH.ouv = 0;
  if (
    ((AH.net = null),
    clearTimeout(AH.revT),
    e ? e.fermer() : window.AHNET && AHNET.fermer(),
    "h" === AH.role && AH.code)
  ) {
    const e = st.get("soc:me", null);
    e && e.ah && e.ah.g === AH.code && ahMark("", "");
  }
}
const ahFini = () => AH.ended || (AH.S && "end" === AH.S.st);
/* d = diagnostic du lien (AHNET, v2050) : types d'adresses de chaque téléphone et étapes de la connexion */
const ahDiag = (d) =>
  d
    ? `<p class="note ahdiag" style="font-size:12px;opacity:.6">Détail : toi ${esc(d.moi)} · ami ${esc(d.ami)} · ${esc(d.ice || "-")}${d.turn ? " · relais" : ""}</p>`
    : "";
function ahNetMsg(r, d) {
  const m = {
    reseau: [
      "Connexion impossible",
      d && d.turn
        ? "Vos deux téléphones n’ont pas réussi à se relier, même par le relais. Réessaie dans un moment."
        : "Vos deux téléphones n’ont pas réussi à se relier directement sur ce réseau.",
    ],
    delai:
      "h" === AH.role
        ? ["Personne n’a rejoint", "L’invitation est annulée."]
        : ["Ton ami n’est plus là", "L’invitation a expiré."],
    annule: ["Invitation annulée", "Ton ami a quitté la table."],
    rtc: [
      "Jeu en ligne indisponible",
      "Le jeu en ligne n’est pas disponible sur cet appareil.",
    ],
  }[r] || [
    "Jeu en ligne indisponible",
    "Vérifie que vous êtes tous les deux connectés, puis réessaie.",
  ];
  return `<h2>${m[0]}</h2><p class="note">${m[1]}</p>${"reseau" === r ? ahDiag(d) : ""}<div class="chrow">${ahAmi() && "rtc" !== r ? `<button class="btn" data-a="ahAsk" data-v="${esc(AH.fr)}">${"h" === AH.role ? "Réinviter" : T("Inviter {n}", { n: esc(ahAmi()) })}</button>` : ""}<button class="btn alt" data-a="ahBk">Retour</button></div>`;
}
function ahNetFerme(c, r, d) {
  if (AH.code !== c) return;
  if (((AH.net = null), clearTimeout(AH.revT), ahFini()))
    return void ahRevMaj("Ton ami a quitté la table.");
  "perdu" === r ? ahLost() : (ahOv(ahNetMsg(r, d)), ahNetEnd());
}
/* Revanche : par le canal fiable, sans Firestore ; les deux doivent accepter, l'hôte relance. */
function ahCtl(c, m) {
  if (AH.code !== c || !m) return;
  "rev" === m.k && m.g === AH.man && ahFini()
    ? ((AH.revA = 1), "h" === AH.role && AH.revM ? ahRevGo() : ahRevMaj())
    : "go" === m.k && "g" === AH.role && m.g === AH.man + 1 && ahRevGo(m.g);
}
function ahRevMoi() {
  !AH.net ||
    AH.revM ||
    !ahFini() ||
    ((AH.revM = 1),
    AH.net.envoyerCtl({ k: "rev", g: AH.man }),
    "h" === AH.role && AH.revA ? ahRevGo() : ahRevMaj());
}
function ahRevGo(g) {
  (clearTimeout(AH.revT),
    (AH.man = "h" === AH.role ? AH.man + 1 : g),
    (AH.revM = AH.revA = 0),
    (AH.ended = !1),
    (AH.hp = null),
    (AH.hpT = performance.now()),
    (AH.S = ahNewState()),
    (AH.S.st = "cd"),
    (AH.S.cd = AHDT),
    "h" === AH.role && AH.net && AH.net.envoyerCtl({ k: "go", g: AH.man }),
    ahOv(""));
}
function ahRevMaj(x) {
  const p = $("#ahov .ahrev"),
    b = $('#ahov [data-a="ahRev"]');
  if (p) {
    if (x || !AH.net)
      return (
        b && b.remove(),
        void (p.textContent = x || "Ton ami a quitté la table.")
      );
    ((p.textContent = AH.revM
      ? "En attente de ton ami…"
      : AH.revA
        ? "Ton ami veut une revanche !"
        : ""),
      b && (b.disabled = !!AH.revM));
  }
}
function ahRevFin() {
  (clearTimeout(AH.revT),
    AH.net &&
      (AH.revT = setTimeout(() => {
        ahFini() && (ahNetEnd(), ahRevMaj("La table est fermée."));
      }, 12e4)),
    ahRevMaj());
}
function ahNetInit(c) {
  ((AH.mode = "net"),
    (AH.code = c),
    (AH.ended = !1),
    (AH.S = ahNewState()),
    (AH.S.st = "wait"),
    (AH.hp = null),
    (AH.hpT = 0),
    (AH.man = 0),
    (AH.revM = AH.revA = 0),
    (AH.inv = 0),
    (AH.net = null));
}
/* Code d'un ami (v1986) : 5 caractères affichés, document Firestore ahr/ah<code>. */
const ahCodeVu = (k) =>
  (/^ah[a-z0-9]{5}$/.test(k) ? k.slice(2) : k).toUpperCase();
/* Rendez-vous (v2295, signalé : « ça prend souvent 3 invitations »). Une invitation suffit : tant que la partie n'a pas
   commencé, un essai raté (réseau, ami revenu en arrière, appli passée en arrière-plan) ne ferme plus la table. L'hôte refait
   une offre sur le même code, l'invité l'attend. Deux amis qui s'invitent l'un l'autre se retrouvent à la même table.
   AH.att = on attend encore l'ami ; AH.tk = numéro de l'essai en cours (un essai plus ancien est ignoré et refermé) ;
   AH.es = essais, AH.rate = connexions ratées ; AH.sauf = offre déjà essayée ; AH.faits = codes déjà joués ou fermés. */
const AH_ESSAIS = 10,
  AH_RATES = 4,
  AH_DUREE = 6e5;
AH.faits = {};
const ahAmi = () => (AH.fr && SO.P[AH.fr] ? scrNm(AH.fr) : "");
// on attend f à notre table : son invitation n'a pas à s'afficher par-dessus (notifications-conversations.js)
window.ahAttend = (f) => !!AH.att && AH.fr === f;
/* dernière invitation de f dont la table est encore ouverte : { c, t } (aucune lecture Firebase : profil et discussion déjà suivis) */
function ahRecue(f) {
  const L = [],
    non = st.get("ah:no", []),
    ok = (c) => /^[a-z0-9]{4,24}$/.test(c || "") && !AH.faits[c] && !non.includes(c);
  try {
    const p = SO.P[f];
    p && p.ah && p.ah.w === SO.uid && ok(p.ah.g) && L.push({ c: p.ah.g, t: +p.ah.t || 0 });
    cvMsgs(f).forEach((x) => !x.me && "inv" === x.k && "airhockey" === x.g && ok(x.c) && "ok" === CVD.etat(f, x) && L.push({ c: x.c, t: x.t }));
  } catch (e) {}
  const x = L.sort((a, b) => b.t - a.t)[0];
  return x && Date.now() - x.t < CVD.TABLE ? x : null;
}
function ahMotAttente() {
  const nm = esc(ahAmi()),
    an = '<button class="btn alt" data-a="ahBk">Annuler</button>';
  if ("g" === AH.role)
    return `<h2>Connexion…</h2><p class="note">${AH.es && nm ? T("On réessaie. Demande à {n} de garder Calmos ouvert.", { n: nm }) : "On rejoint la table de ton ami."}</p><div class="chrow">${an}</div>`;
  if (!AH.fr)
    return `<h2>Ton code</h2><p class="ahcode">${esc(ahCodeVu(AH.code))}</p><p class="note">Donne ce code à ton ami. La partie commence dès qu’il l’entre.</p><div class="chrow"><button class="btn" data-a="ahShare">Partager</button>${an}</div>`;
  return AH.sal
    ? `<h2>C’est parti !</h2><p class="note">En attente de ${nm}…</p><div class="chrow">${an}</div>`
    : `<h2>Invitation envoyée</h2><p class="note">En attente de ${nm}…</p><div class="chrow"><button class="btn" data-a="ahRe">Réinviter</button>${an}</div>`;
}
// fin de l'attente (partie commencée, annulée ou ratée) : plus rien ne doit relancer un essai
function ahFinAttente() {
  AH.att = 0;
  AH.tk = (AH.tk || 0) + 1;
  clearInterval(AH.crI);
  clearTimeout(AH.esT);
}
function ahDebut(role, c, f) {
  (ahNetEnd(),
    (AH.role = role),
    ahNetInit(c),
    Object.assign(AH, { fr: f || "", att: 1, ouv: 0, es: 0, rate: 0, sauf: "", der: "", t0: Date.now(), ht: 0, crT: 0, sal: 0, auto: 0 }));
}
/* un essai de connexion ; promesse : vrai si l'offre (ou l'écoute) est en place */
async function ahLier() {
  const c = AH.code,
    h = "h" === AH.role,
    k = (AH.tk = (AH.tk || 0) + 1),
    ici = () => AH.code === c && AH.tk === k && "net" === AH.mode;
  let vif = 1; // l'essai de ce lien ; ouvert, il reste le bon jusqu'à la fin de la partie
  const la = () => vif && AH.code === c && "net" === AH.mode;
  AH.net = null;
  let n;
  try {
    n = await (h ? AHNET.creer : AHNET.rejoindre)({
      code: c,
      moi: SO.uid,
      ami: AH.fr,
      sauf: AH.sauf,
      // première fois : le temps que l'offre arrive ; ensuite, le temps que l'hôte en refasse une
      attente: AH.auto && !AH.es ? 6e3 : "annule" === AH.der ? 1e4 : AH.es ? 6e4 : /^rm/.test(c) ? 3e4 : 2e4,
      onOuvert: () => {
        if (!ici()) return;
        ahFinAttente();
        AH.ouv = 1;
        AH.faits[c] = 1;
        AH.hpT = performance.now();
        if (!h) return;
        "wait" === AH.S.st && ((AH.S.st = "cd"), (AH.S.cd = AHDT));
        ahOv("");
        AH.fr && !AH.sal && ahMark("", AH.fr);
      },
      onEtat: (m) => la() && (h ? ahEtatInvite(m) : ahEtatHote(m)),
      onCtl: (m) => la() && ahCtl(c, m),
      onFermer: (r, d, x) => {
        if (AH.ouv ? !la() : !ici()) return;
        vif = 0;
        AH.ouv ? ahNetFerme(c, r, d) : ahCoupe(r, d, x);
      },
    });
  } catch (x) {
    if (!ici()) return !1;
    if (x && "no-rtc" === x.message) return (ahOv(ahNetMsg("rtc")), ahNetEnd(), !1);
    ahCoupe("erreur");
    return !1;
  }
  if (!la() || (!AH.ouv && !ici())) return (n.fermer(), !1);
  AH.net = n;
  return !0;
}
/* l'essai s'est arrêté avant le début de la partie : on recommence, sauf si personne ne vient ou si rien ne passe */
function ahCoupe(r, d, n) {
  const c = AH.code,
    h = "h" === AH.role;
  AH.net = null;
  // « Jouer » m'avait mené à la table de l'ami, mais elle n'existe plus : c'est moi qui l'invite
  if (!h && AH.auto && ("delai" === r || "annule" === r)) {
    AH.faits[c] = 1;
    return void ahHost(AH.fr);
  }
  // il m'a réinvité entre-temps : sa nouvelle table m'attend
  const x = !h && AH.fr && "reseau" !== r && "relance" !== r && ahRecue(AH.fr);
  if (x && x.c !== c) {
    AH.faits[c] = 1;
    return void ahGuestJoin(x.c, AH.fr);
  }
  "reseau" === r && AH.rate++;
  !h && n && n.s && (AH.sauf = n.s);
  const der = AH.der;
  AH.der = r;
  if ("delai" === r || ++AH.es >= AH_ESSAIS || AH.rate >= AH_RATES || Date.now() - AH.t0 > AH_DUREE) {
    h || (AH.faits[c] = 1);
    return ahNetFerme(c, "delai" === r && "annule" === der ? "annule" : r, d);
  }
  ahOv(ahMotAttente());
  clearTimeout(AH.esT);
  const k = AH.tk;
  AH.esT = setTimeout(() => AH.att && AH.tk === k && ahLier(), "relance" === r ? 0 : "erreur" === r ? 3000 : h ? 300 : 500);
}
/* pendant que j'attends f, f m'a invité aussi : un seul des deux rejoint l'autre. Le plus petit identifiant garde sa table ;
   si f ne vient pas (ancienne version), il y va quand même après 12 s. */
function ahCroise() {
  if (!AH.att || "h" !== AH.role || !AH.fr || AH.sal || document.hidden) return;
  const x = ahRecue(AH.fr);
  if (!x || x.c === AH.code) return;
  AH.crT = AH.crT || Date.now();
  (SO.uid > AH.fr || (Date.now() - AH.crT > 12e3 && !(AH.net && AH.net.distant))) && ahGuestJoin(x.c, AH.fr, 1);
}
// appli revenue au premier plan : l'offre (ou la réponse) d'avant ne vaut plus rien
document.addEventListener("visibilitychange", () => {
  if (!AH.att) return;
  if (document.hidden) return void (AH.ht = Date.now());
  if (!AH.ht || Date.now() - AH.ht < 5e3) return;
  const n = AH.net;
  AH.net = null;
  AH.ht = 0;
  clearTimeout(AH.esT);
  "g" === AH.role && n && n.distant && (AH.sauf = n.s);
  AH.tk++;
  n && n.fermer();
  ahLier();
});
function ahEtatInvite(m) {
  if (!m || "g" !== m.r || !Array.isArray(m.m)) return;
  AH.hpT = performance.now();
  const x = +m.m[0],
    y = +m.m[1];
  isFinite(x) &&
    isFinite(y) &&
    ((AH.S.b.tx = Math.max(AHMJ, Math.min(1 - AHMJ, x))), (AH.S.b.ty = Math.max(AHMJ, Math.min(0.85 - AHMJ, y))));
}
function ahEtatHote(m) {
  !m ||
    "h" !== m.r ||
    m.g !== AH.man ||
    !Array.isArray(m.p) ||
    4 !== m.p.length ||
    !Array.isArray(m.a) ||
    !Array.isArray(m.s) ||
    (AH.hp || ahOv(""),
    (AH.hp = {
      s: [+m.s[0] || 0, +m.s[1] || 0],
      st: String(m.st || "play"),
      cd: +m.cd || 0,
      pz: +m.pz || 0,
      a: [+m.a[0], +m.a[1]],
      p: m.p.map(Number),
      fl: +m.fl || 0,
      fs: +m.fs || 0,
    }),
    (AH.hpT = performance.now()));
}
/* e = ami invité ("" : code à partager) ; c = code d'un salon (v2065) : l'ami arrive tout seul, pas d'invitation */
async function ahHost(e, c) {
  const t = c && /^[a-z0-9]{6,24}$/.test(c) ? c : "ah" + AHNET.code5(),
    sal = !!e && t === c,
    x = e && !sal && ahRecue(e);
  if (x) return ahGuestJoin(x.c, e, 1); // il m'a déjà invité : je le rejoins au lieu d'ouvrir une deuxième table
  ahDebut("h", t, e);
  AH.sal = sal;
  ahScreen("");
  // ahScreen arrête la partie d'avant (ahStop) : l'attente commence après
  AH.att = 1;
  ahOv(ahMotAttente());
  if (!AHNET.dispo()) return (ahOv(ahNetMsg("undefined" == typeof RTCPeerConnection ? "rtc" : "")), ahFinAttente());
  if (e && !sal) AH.crI = setInterval(ahCroise, 1000);
  const ok = await ahLier();
  ok && AH.code === t && "h" === AH.role && e && !sal && !AH.inv && ((AH.inv = 1), AH.ouv || ahMark(t, e), (INVR["airhockey:" + e] = Date.now()), socInv(e, "airhockey", t));
}
/* auto = « Jouer » sur un ami qui m'attendait déjà : si sa table n'existe plus, je l'invite */
async function ahGuestJoin(e, fr, auto) {
  const t = ahInv().find((t) => t.g === e);
  ahDebut("g", e, t ? t.id : fr && SOK.test(fr) ? fr : "");
  AH.auto = auto ? 1 : 0;
  ahScreen("");
  AH.att = 1;
  ahOv(ahMotAttente());
  if (!AHNET.dispo()) return (ahOv(ahNetMsg("undefined" == typeof RTCPeerConnection ? "rtc" : "")), ahFinAttente());
  await ahLier();
}
let ahAO = !1;
function ahActs() {
  ahAO ||
    ((ahAO = !0),
    Object.assign(act, {
      ahSk: () => {
        const own = st.get("ah:own", []).includes("noel");
        if (!own) {
          if (!UNL() && fl < 450)
            return gToast("Il te faut 450 🫧 pour la table de Noël.");
          if (!spend(450)) return;
          (st.set("ah:own", [...st.get("ah:own", []), "noel"]),
            st.set("ah:skin", "noel"),
            sfx(880, 0.3));
        } else
          st.set("ah:skin", "noel" === st.get("ah:skin", "") ? "" : "noel");
        ahHub();
      },
      ahBk: () => {
        (ahStop(), (AH.mode = ""), (AH.code = ""), (AH.S = null), ahHub());
      },
      ahLv: (e) => {
        ((AH.mode = "lv"),
          (AH.lv = +e),
          (AH.role = ""),
          (AH.S = ahNewState()),
          (AH.S.mod = ahMod(AH.lv)),
          (AH.S.st = "cd"),
          (AH.S.cd = AHDT),
          ahScreen(""));
      },
      ahLoc: () => {
        ((AH.mode = "loc"),
          (AH.role = ""),
          (AH.S = ahNewState()),
          (AH.S.st = "cd"),
          (AH.S.cd = AHDT),
          ahScreen(
            Appareil.souris()
              ? "Rouge, en bas : la souris. Bleu, en haut : les flèches du clavier."
              : "Rouge en bas, bleu en haut.",
          ));
      },
      ahAsk: (e, c) => {
        SO.P[e] && ahHost(e, c);
      },
      /* nouvelle table, nouvelle invitation ; s'il est déjà en train d'arriver sur celle-ci, on ne touche à rien */
      ahRe: () => {
        const f = AH.fr;
        if (!AH.att || !f) return;
        if (AH.net && AH.net.distant) return gToast("Il arrive…");
        if (Date.now() - (INVR["airhockey:" + f] || 0) < 8e3) return gToast("Invitation déjà envoyée : laisse-lui un petit moment.");
        ahHost(f);
      },
      ahRev: () => ahRevMoi(),
      ahCode: () => {
        ahHost("");
      },
      ahCodeIn: () => {
        const f = $("#ahcinf"),
          b = $('[data-a="ahCodeIn"]');
        f &&
          ((f.hidden = !f.hidden),
          b && b.setAttribute("aria-expanded", !f.hidden),
          f.hidden || $("#ahcin").focus());
      },
      ahCodeGo: () => {
        const v = (($("#ahcin") || {}).value || "")
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        /^[a-z0-9]{5}$/.test(v)
          ? ahGuestJoin("ah" + v)
          : /^[a-z0-9]{6,24}$/.test(v)
            ? ahGuestJoin(v)
            : gToast("Ce code ne semble pas complet.");
      },
      ahShare: () => {
        const k = ahCodeVu(AH.code),
          t = "Rejoins-moi à l’air hockey dans Calmos avec le code " + k;
        navigator.share
          ? navigator.share({ text: t }).catch(() => {})
          : navigator.clipboard &&
            navigator.clipboard.writeText(k).then(
              () => gToast("Code copié"),
              () => {},
            );
      },
      ahJoin: (e, fr) => {
        /^[a-z0-9]{4,24}$/.test(e) && ahGuestJoin(e, fr);
      },
      ahDd: () => {
        const e = $("#ahdd");
        ((lvOpen = e.classList.toggle("open")),
          e.querySelector(".dd-h").setAttribute("aria-expanded", lvOpen));
      },
      ahOnT: () => {
        const e = $("#ahdd2");
        ((AH.onOpen = e.classList.toggle("open")),
          e.querySelector(".dd-h").setAttribute("aria-expanded", AH.onOpen));
      },
      ahNo: (e) => {
        const t = st.get("ah:no", []);
        (t.push(e), st.set("ah:no", t.slice(-30)), ahHub());
      },
    }));
}

BTPS.suivre(() =>
  "lv" === AH.mode && !AH.ended && document.getElementById("ahc")
    ? "ah:" + AH.lv
    : "",
);
