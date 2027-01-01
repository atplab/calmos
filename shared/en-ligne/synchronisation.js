const Sy = {
  state: "off",
  col: null,
  ref: null,
  me: "",
  uid: "",
  unsub: null,
  synced: !1,
  busy: !1,
  again: !1,
  pt: null,
  t10: null,
  at: 0,
  pv: null,
  in: "",
  err: "",
  done: "",
  cp: "",
};
/* aquariums 4 à 7 et Polaire (refonte étape 4) : champ synchronisé → clé locale */
const SYAQX = [
  ["a4", "aq4"],
  ["a5", "aq5"],
  ["a6", "aq6"],
  ["a7", "aq7"],
  ["ap", "aqpo"],
];
let quiet = !1;
const esc = (e) =>
  String(e).replace(/[&<>"]/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[e]);
const cnt = (e) => e.lv.reduce((e, t) => e + t.filter(Boolean).length, 0);
/* Niveaux par mode (déc. 2026) : la ligne lv d'un jeu = toujours sa clé de base (c:planetes = Fruits…),
   jamais le mode ouvert ; les autres modes voyagent à part dans lm (une chaîne de 0/1 par clé).
   Avant, lv suivait ckey() = mode ouvert : les niveaux d'un mode étaient recopiés dans un autre.
   Les documents sans v2 (anciennes versions) ne sont plus lus pour les jeux à modes. */
const LMV = ["planetes_e", "planetes_o", "planetes_n", "caches_c", "sudoku_nb", "sudoku_m"];
const LMJ = new Set(["planetes", "caches", "sudoku"]);
const lmRead = () =>
  Object.fromEntries(LMV.map((k) => [k, Array.from({ length: NLM }, (t, a) => !!st.get("c:" + k + ":" + a, !1))]));
/* Remise à 0 unique du mode Sous l'eau (niveaux recopiés par l'ancien bug), avant toute synchro */
(() => {
  try {
    if (st.get("mig:eau0", !1)) return;
    const re = /^(c|k):planetes_e:\d+$/;
    Object.keys(localStorage)
      .filter((k) => re.test(k))
      .forEach((k) => localStorage.removeItem(k));
    Object.keys(mem)
      .filter((k) => re.test(k))
      .forEach((k) => delete mem[k]);
    quiet = !0;
    st.set("mig:eau0", 1);
  } catch (e) {
  } finally {
    quiet = !1;
  }
})();
/* Remise à 0 unique des modes Orbite et Noël de Fusion (niveaux recopiés par l'ancien bug, à sa demande en v1943).
   mig:orbn0 = heure de la remise : les documents en ligne plus anciens ne rapportent plus ces deux modes. */
const LM0 = ["planetes_o", "planetes_n"];
(() => {
  try {
    if (st.get("mig:orbn0", 0)) return;
    const re = /^(c|k):planetes_[on]:\d+$/;
    Object.keys(localStorage)
      .filter((k) => re.test(k))
      .forEach((k) => localStorage.removeItem(k));
    Object.keys(mem)
      .filter((k) => re.test(k))
      .forEach((k) => delete mem[k]);
    quiet = !0;
    st.set("mig:orbn0", Date.now());
  } catch (e) {
  } finally {
    quiet = !1;
  }
})();
function readState() {
  return {
    ep: 15 & st.get("sync:ep", 0),
    fl: Math.max(0, Math.min(1e8, 0 | fl)),
    lv: G.map((e) =>
      Array.from(
        { length: NLM },
        (t, a) => (LMJ.has(e.id) || a < nl(e.id)) && !!st.get("c:" + e.id + ":" + a, !1),
      ),
    ),
    lm: lmRead(),
  };
}
const LSN = { match3: 20, memo: 20, maze: 20, cherche: 12, phrase: 20, caches: 20, tournade: 8, sudoku: 8 };
const PG = G.map((e, t) => (e.soon ? -1 : t)).filter((e) => e >= 0);
const PGO = PG.filter((e) => !["tournade", "maze"].includes(G[e].id));
const PGT = PG.filter((e) => "maze" !== G[e].id);
const FM = 4096;
const mkL = (e, t, a) => {
  const s = e.map(a),
    n = s.reduce((e, t) => e * t, 1) * t;
  return { pg: e, r: s, f: t, pm: n, dg: String(n - 1).length, tb: null, q: null };
};
const FST = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28,
  29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55,
  56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82,
  83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 105, 110, 116, 122, 128, 135, 141, 149,
  156, 164, 172, 181, 190, 200, 210, 221, 232, 244, 256, 269, 283, 297, 312, 328, 345, 362, 381, 400, 420,
  442, 464, 488, 512, 538, 566, 594, 624, 656, 689, 724, 761, 800, 840, 883, 928, 975, 1024, 1076, 1131, 1188,
  1249, 1312, 1379, 1449, 1522, 1599, 1681, 1766, 1856, 1950, 2049, 2153, 2262, 2377, 2497, 2624, 2757, 2897,
  3044, 3199, 3361, 3532, 3711, 3899, 4097, 4305, 4523, 4753, 4994, 5248, 5514, 5794, 6088, 6397, 6721, 7062,
  7421, 7797, 8193, 8609, 9046, 9505, 9987, 10494, 11027, 11586, 12174, 12792, 13441, 14124, 14840, 15594,
  16385, 17216, 18090, 19008, 19973, 20987, 22052, 23171, 24347, 25582, 26881, 28245, 29678, 31184, 32767,
];
const QS = (e) => {
  const t = e > 20 ? Math.ceil(e / 8) : e > 8 ? 3 : 2,
    a = [];
  for (let s = 0; s <= e; s += t) a.push(s);
  return (a[a.length - 1] !== e && a.push(e), a);
};
const LS = Object.assign(
  mkL(PG, FST.length, (e) => QS(Math.min(nlF(G[e].id), LSN[G[e].id] || 99)).length),
  { tb: FST, q: PG.map((e) => QS(Math.min(nlF(G[e].id), LSN[G[e].id] || 99))) },
);
const FZ = (e) => 1 + (["mots", "memo", "caches"].includes(G[e].id) ? 20 : 8);
const LT = mkL(PGT, 32768, FZ);
const LY = mkL(PGO, 32768, FZ);
const LM = mkL(PGO, FM, (e) => 1 + (["mots", "memo"].includes(G[e].id) ? 20 : 8));
const LO = mkL(PGO, FM, (e) => 1 + ("mots" === G[e].id ? 20 : 8));
const DG = LS.dg;
const LAY = [LO, LM, LY, LT, LS];
const MAXC = Math.max(...LAY.map((e) => e.dg + 1));
const VD = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VP = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const VI = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];
const vSum = (e, t) => [...e].reverse().reduce((e, a, s) => VD[e][VP[(s + t) % 8][+a]], 0);
function encode(e) {
  let t = 0;
  LS.pg.forEach((a, s) => {
    const n = e.lv[a].filter(Boolean).length,
      o = LS.q[s];
    let i = 0;
    for (; i + 1 < o.length && o[i + 1] <= n;) i++;
    t = t * LS.r[s] + i;
  });
  const a = Math.max(0, Math.min(32767, 0 | e.fl));
  let s = 0;
  for (; s + 1 < FST.length && FST[s + 1] <= a;) s++;
  t = t * LS.f + s;
  const n = String(t).padStart(DG, "0");
  return (n + VI[vSum(n, 1)]).replace(/(\d{4})(?=\d)/g, "$1 ");
}
function parseCode(e) {
  const t = String(e || "").replace(/[\s\-_.·]/g, "");
  if (!t) return { err: "Saisis ton code." };
  if (/\D/.test(t)) return { err: "Ce code ne ressemble pas à un code à " + (DG + 1) + " chiffres." };
  if (t.length < DG + 1) return { err: "Ce code est incomplet : il fait " + (DG + 1) + " chiffres." };
  if (t.length > MAXC) return { err: "Ce code est trop long : il fait " + (DG + 1) + " chiffres." };
  const a = LAY.find((e) => e.dg + 1 === t.length),
    s = +t.slice(0, a.dg);
  if (s >= a.pm || 0 !== vSum(t, 0)) return { err: "Ce code n’est pas valide. Vérifie les chiffres." };
  let n = Math.floor(s / a.f);
  const o = {};
  for (let e = a.pg.length - 1; e >= 0; e--)
    ((o[a.pg[e]] = a.q ? a.q[e][n % a.r[e]] : n % a.r[e]), (n = Math.floor(n / a.r[e])));
  const i = s % a.f;
  return {
    fl: a.tb ? a.tb[i] : i,
    lv: G.map((e, t) => Array.from({ length: NLM }, (e, a) => a < (o[t] || 0))),
  };
}
const nw = (e, t) => {
  const a = (e - t) & 15;
  return a > 0 && a < 8;
};
function merge(e, t) {
  const a = e.lv.map((e, a) => e.map((e, s) => e || !(!t.lv[a] || !t.lv[a][s])));
  return Object.assign({}, e, {
    fl: cnt(t) > cnt(e) ? t.fl : cnt(t) === cnt(e) ? Math.max(e.fl, t.fl) : e.fl,
    lv: a,
  });
}
const same = (e, t) => JSON.stringify([e.ep, e.fl, e.lv, e.lm || null]) === JSON.stringify([t.ep, t.fl, t.lv, t.lm || null]);
/* Fusion d'un aquarium entre les appareils du compte. Rien de ce que le joueur possède ou a réglé ne doit se perdre :
   poissons, décors et places (taille z et rotation r comprises), copies payées en bulles (dc, places « id#2 »),
   drapeaux de réserve vf / vd (inventaire-commun.js), et les objets que cet appareil ne connaît pas (pack pas encore
   rendu, version plus ancienne) sont gardés tels quels.
   Copies : dct = heure du dernier achat ou retrait, par décor ; le plus récent gagne, sinon le plus grand nombre.
   Un document sans dc (ancienne version de l'appli, qui l'effaçait) ne compte pas ; _anc = document d'une ancienne
   version : ses drapeaux vf / vd absents ne veulent rien dire. */
const AQCH = new Set("f d p ws w at dc dct vf vd fc wc r lr lt rb xp ach pl pl2 _anc".split(" "));
function aqMerge(e, t) {
  const a = [e].concat(t || []).filter((e) => e && "object" == typeof e && e.f && "object" == typeof e.f);
  if (!a.length) return null;
  a.sort((e, t) => (+e.at || 0) - (+t.at || 0));
  const s = {},
    n = {},
    o = {},
    i = new Set(["nuit"]),
    ob = (e) => (e && "object" == typeof e && !Array.isArray(e) ? e : {}),
    idOk = (e) => /^[\w-]{1,40}$/.test(e);
  let r = "nuit",
    l = 0,
    c = 0,
    d = 0,
    f = 0;
  const LR = {},
    PL = {},
    PL2 = {},
    DC = {},
    DT = {},
    VF = {},
    VD = {};
  let LT = 0,
    RB = 0,
    XP = 0,
    aDC = 0,
    aV = 0,
    Q = 0;
  const EX = {};
  const ACH = {};
  for (const e of a)
    (Object.keys(e).forEach((k) => AQCH.has(k) || (EX[k] = e[k])),
      [
      ["pl", PL],
      ["pl2", PL2],
    ].forEach(([k, M]) => {
      const o = e[k];
      o &&
        "object" == typeof o &&
        Object.entries(o).forEach(([i, v]) => {
          v && "object" == typeof v && (!M[i] || (+v.t || 0) >= (+M[i].t || 0)) && (M[i] = v);
        });
    }),
      e.lr &&
        "object" == typeof e.lr &&
        Object.keys(e.lr).forEach((t) => {
          e.lr[t] && (LR[t] = 1);
        }),
      (LT = Math.max(LT, +e.lt || 0)),
      (RB = Math.max(RB, +e.rb || 0)),
      (XP = Math.max(XP, +e.xp || 0)),
      e.ach &&
        "object" == typeof e.ach &&
        Object.keys(e.ach).forEach((k) => {
          /^[bcdefh]$/.test(k) && e.ach[k] && (ACH[k] = 1);
        }),
      Object.entries(e.f).forEach(([e, t]) => {
        if (idOk(e) && t && "object" == typeof t) {
          const a = s[e],
            n = aqClN(t.n) || (a && a.n) || "";
          s[e] = { t: Math.max(+t.t || 0, a ? a.t : 0), on: t.on ? 1 : 0, ...(n ? { n: n } : {}) };
        }
      }),
      Object.entries(ob(e.d)).forEach(([e, t]) => {
        idOk(e) && (n[e] = t ? 1 : 0);
      }),
      (Q = e._anc),
      Object.entries(ob(e.p)).forEach(([e, t]) => {
        if (!/^[\w-]{1,40}(#\d{1,3})?$/.test(e) || !t || "number" != typeof t.x || "number" != typeof t.b) return;
        const a = o[e],
          s = +t.t || 0;
        if (a && s < a.t) return;
        const n = { x: t.x, b: t.b, t: s },
          m = a && (s === a.t || Q) ? a : {}; // une ancienne version perdait z et r : on garde ceux d'avant
        ["z", "r"].forEach((k) => {
          const v = "number" == typeof t[k] && isFinite(t[k]) ? t[k] : m[k];
          void 0 !== v && (n[k] = v);
        });
        o[e] = n;
      }),
      e.dc &&
        "object" == typeof e.dc &&
        ((aDC = 1),
        new Set(Object.keys(e.dc).concat(Object.keys(ob(e.dct)))).forEach((k) => {
          if (!idOk(k)) return;
          const v = Math.max(0, Math.min(999, Math.floor(+e.dc[k]) || 0)),
            t = +ob(e.dct)[k] || 0;
          if (e._anc) return void (v > (DC[k] || 0) && (DC[k] = v));
          (void 0 === DC[k] || t > (DT[k] || 0) || (t === (DT[k] || 0) && v > DC[k])) && (DC[k] = v);
          DT[k] = Math.max(DT[k] || 0, t);
        })),
      [
        ["vf", VF, e.f],
        ["vd", VD, ob(e.d)],
      ].forEach(([k, M, X]) => {
        const v = e[k];
        if (!v || "object" != typeof v) return;
        aV = 1;
        // le plus récent gagne ; à égalité, « réserve » gagne (une ancienne version perdait ces drapeaux)
        Object.keys(X).forEach((i) => {
          const at = +e.at || 0,
            m = M[i];
          (e._anc ? v[i] : !m || at > m.at || v[i]) && (M[i] = { at, on: v[i] ? 1 : 0 });
        });
      }),
      (Array.isArray(e.ws) ? e.ws : []).forEach((e) => {
        WATER.some((t) => t.id === e) && i.add(e);
      }),
      e.w && WATER.some((t) => t.id === e.w) && (r = e.w),
      (l = Math.max(l, +e.at || 0)),
      (c = Math.max(c, +e.fc || 0)),
      (d = Math.max(d, +e.wc || 0)),
      (f = Math.min(999, Math.max(0, +e.r || 0))));
  let u = 0;
  FISH.forEach((e) => {
    const t = s[e.id];
    t && t.on && ++u > MAXF && (t.on = 0);
  });
  const h = (e) => Object.fromEntries(Object.entries(e).sort(([e], [t]) => (e < t ? -1 : 1))),
    v = (M) => h(Object.fromEntries(Object.entries(M).filter(([, x]) => x.on).map(([k]) => [k, 1]))),
    x = {};
  if (aDC) {
    x.dc = h(Object.fromEntries(Object.entries(DC).filter(([, n]) => n > 0)));
    const z = Object.fromEntries(Object.entries(DT).filter(([, t]) => t > 0));
    Object.keys(z).length && (x.dct = h(z));
    // places des copies retirées : « id#n » au-delà du nombre de copies gardées
    Object.keys(o).forEach((k) => {
      const [m, j] = k.split("#");
      j && +j > (x.dc[m] || 0) && delete o[k];
    });
  }
  aV && ((x.vf = v(VF)), (x.vd = v(VD)));
  return {
    f: h(s),
    d: h(n),
    p: h(o),
    ws: [...i].sort(),
    w: i.has(r) ? r : "nuit",
    at: l,
    ...x,
    ...(c > 0 ? { fc: c } : {}),
    ...(d > 0 ? { wc: d } : {}),
    ...(f > 0 ? { r: f } : {}),
    ...(Object.keys(LR).length ? { lr: LR } : {}),
    ...(LT ? { lt: LT } : {}),
    ...(RB ? { rb: RB } : {}),
    ...(XP ? { xp: XP } : {}),
    ...(Object.keys(ACH).length ? { ach: ACH } : {}),
    ...(Object.keys(PL).length ? { pl: PL } : {}),
    ...(Object.keys(PL2).length ? { pl2: PL2 } : {}),
    ...EX,
  };
}
function fvMerge(e, t, tous) {
  const a = [e].concat(t || []).filter((e) => e && "object" == typeof e && Array.isArray(e.l));
  if (!a.length) return null;
  a.sort((e, t) => (+e.at || 0) - (+t.at || 0));
  const s = { at: a[a.length - 1].at, l: tous ? [].concat(...a.map((e) => e.l).reverse()) : a[a.length - 1].l };
  // tous : l'appareil rejoint le compte, on réunit les deux listes ; sinon la plus récente gagne
  // tous les favoris (salons, Pêche, Échecs… ne sont pas dans la liste G)
  return { at: +s.at || 0, l: s.l.filter((e, t, a) => "string" == typeof e && e.length < 40 && a.indexOf(e) === t) };
}
function applyState(e) {
  quiet = !0;
  try {
    // remise à zéro faite sur un autre appareil : même ménage qu'ici (reinitialiser.js)
    if (e.rep) rsVider(e.amis);
    (G.forEach((t, a) =>
      e.lv[a].forEach((e, a) => {
        e && st.set("c:" + t.id + ":" + a, !0);
      }),
    ),
      e.lm &&
        LMV.forEach((k) =>
          (e.lm[k] || []).forEach((v, a) => {
            v && st.set("c:" + k + ":" + a, !0);
          }),
        ),
      (fl = e.fl),
      (window.__flBrut = 1),
      st.set("fl", fl),
      (window.__flBrut = 0),
      st.set("sync:ep", e.ep),
      e.aq && st.set("aq", e.aq),
      e.a2 && st.set("aq2", e.a2),
      e.a3 && st.set("aq3", e.a3),
      SYAQX.forEach(([c, k]) => e[c] && st.set(k, e[c])),
      e.fav && st.set("fav", e.fav),
      e.wd && st.set("wd", e.wd),
      e.sty && st.set("sty", e.sty),
      e.pe && st.set("pe:seen", e.pe),
      e.ct && st.set("ct:e", e.ct));
  } finally {
    quiet = !1;
  }
  (chip(), $("#tank") && aqSyncRef(), wdRefresh());
  try {
    aqPlRefund();
  } catch (e) {}
}
function accText() {
  if (!st.get("sync:acc", !1))
    return "Désactivée. Active-la pour retrouver ta progression automatiquement sur tes appareils.";
  const e = Sy.at ? new Date(Sy.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "";
  return (
    {
      conn: "Connexion en cours…",
      ok: "Synchronisée" + (e ? " · " + e : "") + ". Visible par toi seul(e).",
      slow: "Pas de réponse pour l’instant : la progression reste ici et partira dès que possible.",
      na: "Connecte-toi (bouton ci-dessous) pour synchroniser ta progression sur tes appareils. En attendant, utilise le code.",
      err: "Synchro interrompue. Elle reprendra à la prochaine ouverture.",
      ro: "Ton accès est en lecture seule : la sauvegarde par compte demande le rôle Contributeur. Utilise le code.",
    }[Sy.state] || ""
  );
}
function sRefresh() {
  const e = $("#accs");
  e && (e.textContent = accText());
}
async function accInit() {
  if (!Sy.ref && "conn" !== Sy.state) {
    ((Sy.state = "conn"), sRefresh());
    try {
      const e = window.claude;
      if (!e || !e.use) return ((Sy.state = "na"), sRefresh());
      const [t, a] = await Promise.all([e.use("db"), e.use("user")]);
      if (!t || !a) return ((Sy.state = "na"), sRefresh());
      const s = await a.id();
      if (!s) return ((Sy.state = "na"), sRefresh());
      if (!st.get("sync:acc", !1)) return void (Sy.state = "off");
      Sy.uid = s;
      DVU.compte(s);
      st.set("sync:uid", s);
      let n = st.get("sync:dev", "");
      (n || ((n = Math.random().toString(36).slice(2, 10)), st.set("sync:dev", n)),
        (Sy.me = "p" + n),
        (Sy.col = t.collection("data/users/" + s)),
        (Sy.ref = Sy.col.doc(Sy.me)),
        (Sy.t10 = setTimeout(() => {
          Sy.synced || ((Sy.state = "slow"), sRefresh());
        }, 1e4)),
        (Sy.vu = null),
        /* meta : sans lui, Firestore ne dit rien quand rien n'a changé en ligne depuis la dernière ouverture (il rend
           seulement sa mémoire hors ligne, que onSnap ignore) ; la synchro ne démarrait plus et rien n'était envoyé. */
        (Sy.unsub = Sy.col.onSnapshot(
          onSnap,
          () => {
            (clearTimeout(Sy.t10),
              (Sy.unsub = null),
              (Sy.ref = null),
              (Sy.synced = !1),
              (Sy.state = "err"),
              sRefresh());
          },
          { meta: 1 },
        )));
    } catch (e) {
      ((Sy.state = "na"), sRefresh());
    }
  }
}
function accOff() {
  (clearTimeout(Sy.pt), clearTimeout(Sy.t10));
  try {
    Sy.unsub && Sy.unsub();
  } catch (e) {}
  ((Sy.unsub = null), (Sy.ref = null), (Sy.col = null), (Sy.synced = !1), (Sy.state = "off"));
}
/* Niveaux de tous les jeux et modes (c:/k: jeu:n), y compris au-delà de NLM (Casse-briques, modes de Fusion…) */
function lxRead() {
  const M = {},
    re = /^([ck]:[^:]+):(\d+)$/,
    K = new Set(Object.keys(mem));
  try {
    Object.keys(localStorage).forEach((k) => K.add(k));
  } catch (e) {}
  K.forEach((k) => {
    const m = re.exec(k);
    m && st.get(k, !1) && (M[m[1]] = M[m[1]] || []).push(+m[2]);
  });
  const o = {};
  for (const p in M) {
    const a = M[p].sort((x, y) => x - y),
      r = [];
    for (let i = 0; i < a.length; ) {
      let j = i;
      for (; j + 1 < a.length && a[j + 1] <= a[j] + 1; ) j++;
      (r.push(a[i] === a[j] ? "" + a[i] : a[i] + "-" + a[j]), (i = j + 1));
    }
    o[p] = r.join(",");
  }
  return o;
}
function lxApply(L) {
  let n = 0;
  L.forEach((x) => {
    x &&
      "object" == typeof x &&
      Object.entries(x).forEach(([p, v]) => {
        if (!/^[ck]:[^:]+$/.test(p) || "string" != typeof v) return;
        v.split(",").forEach((r) => {
          const [a, b] = r.split("-").map(Number);
          if (!(a >= 0)) return;
          const z = b >= a ? Math.min(b, a + 1e5) : a;
          for (let i = a; i <= z; i++) {
            const k = p + ":" + i;
            st.get(k, !1) || ("k" === p[0] && st.get("c" + p.slice(1) + ":" + i, !1)) || (st.set(k, !0), n++);
          }
        });
      });
  });
  return n;
}
function onSnap(e) {
  const t = e.metadata || {};
  if (t.fromCache || t.hasPendingWrites) return;
  (clearTimeout(Sy.t10), (Sy.state = "ok"), (Sy.at = Date.now()));
  // écho de mes propres envois : les autres appareils n'ont pas bougé, il n'y a rien à fusionner
  const vu = JSON.stringify(e.docs.filter((e) => e.id !== Sy.me).map((e) => [e.id, (e.data() || {}).at || 0]));
  if (Sy.synced && vu === Sy.vu) return sRefresh();
  Sy.vu = vu;
  let a = 15 & st.get("sync:ep", 0),
    moi = null;
  const s = [];
  e.docs.forEach((e) => {
    const t = e.data();
    t && "object" == typeof t && (e.id === Sy.me ? (moi = t) : s.push(t));
  });
  /* Remises à zéro (sync:ep). Une remise n'efface les autres appareils que si elle a été faite sur ce compte (sync:et,
     posé par rstGo). Un appareil qui rejoint le compte (aucun document à lui) ou une vieille remise jamais envoyée
     prend le numéro du compte : tout est réuni, rien n'est effacé, ni ici ni ailleurs. */
  const c0 = s.reduce((x, e) => (null === x || nw(15 & e.ep, x) ? 15 & e.ep : x), null),
    et = st.get("sync:et", 0),
    premier = !moi && s.length > 0;
  if (null !== c0 && c0 !== a && !(et && (1 === et || et === Sy.uid)) && (!moi || ((15 & moi.ep) !== a && nw(a, c0)))) {
    const o = s.filter((e) => (15 & e.ep) === c0);
    a = c0;
    quiet = !0;
    st.set("sync:ep", a);
    st.set("sync:gb", Math.max(0, ...o.map((e) => +e.gb || 0)));
    st.set("buy:b", Math.max(0, ...o.map((e) => +e.bb || 0)));
    st.set("sync:rz", rsRz(o));
    quiet = !1;
  }
  let n = a;
  s.forEach((e) => {
    nw(15 & e.ep, n) && (n = 15 & e.ep);
  });
  const o = s.filter((e) => (15 & e.ep) === n),
    i = o.reduce((e, t) => e + (+t.n || 0), 0),
    r = readState(),
    l = n !== a,
    c = G.map((g, t) =>
      Array.from(
        { length: NLM },
        (e, a) =>
          (!l && r.lv[t][a]) ||
          o.some(
            (s) =>
              "string" == typeof s.lv &&
              s.nl > a &&
              (s.v2 || !LMJ.has(g.id)) &&
              "1" === s.lv[t * s.nl + a],
          ),
      ),
    ),
    lm = Object.fromEntries(
      LMV.map((k) => [
        k,
        Array.from(
          { length: NLM },
          (e, a) =>
            (!l && r.lm[k][a]) ||
            o.some(
              (s) =>
                s.v2 &&
                s.lm &&
                "string" == typeof s.lm[k] &&
                "1" === s.lm[k][a] &&
                !(LM0.includes(k) && (+s.at || 0) < (+st.get("mig:orbn0", 0) || 0)),
            ),
        ),
      ]),
    );
  /* rz = [heure de la remise, 1 si les amis sont gardés] (absent : remise faite par une ancienne version, amis gardés) */
  const rz = l ? rsRz(o) : null,
    amis = !(rz && !rz[1]);
  if (l) {
    st.set("sync:gb", Math.max(0, ...o.map((e) => +e.gb || 0)));
    st.set("sync:g", 0);
    st.set("sync:b", 0);
    st.set("buy:b", Math.max(0, ...o.map((e) => +e.bb || 0)));
    st.set("sync:rz", rz);
    if (rz) {
      const me = st.get("soc:me", null);
      st.set("soc:rz", rz[0]);
      st.set("soc:rza", amis ? 1 : 0);
      st.set("soc:rzl", 1);
      me && st.set("soc:me", rsProfil(me, rz[0], amis));
    }
  }
  const d = Math.max(0, Math.min(1e8, l ? i + rsBulles() : r.fl + (i - st.get("sync:o", 0)))),
    // aquariums reçus ; « av » = document d'une version qui garde les copies et les drapeaux de réserve
    AQ = (c) => o.map((e) => (e.av || !e[c] || "object" != typeof e[c] ? e[c] : { ...e[c], _anc: 1 })),
    pareil = (x, k) => JSON.stringify(x) === JSON.stringify(aqMerge(st.get(k, null), [])),
    f = aqMerge(l ? null : st.get("aq", null), AQ("aq")),
    a2 = aqMerge(l ? null : st.get("aq2", null), AQ("a2")),
    a3 = aqMerge(l ? null : st.get("aq3", null), AQ("a3")),
    ax = Object.fromEntries(SYAQX.map(([c, k]) => [c, aqMerge(l ? null : st.get(k, null), AQ(c))])),
    u = fvMerge(
      l ? null : st.get("fav", null),
      o.map((e) => e.fv),
      premier,
    ),
    h = wdMerge(
      l ? null : st.get("wd", null),
      o.map((e) => e.wd),
    ),
    p = styMerge(
      l ? null : st.get("sty", null),
      o.map((e) => e.sty),
    ),
    pe = (() => {
      try {
        const q = l ? [] : st.get("pe:seen", []),
          a = Array.isArray(q) ? q.filter((e) => "string" == typeof e) : [],
          b = a.slice();
        o.forEach(
          (e) =>
            Array.isArray(e.pe) && e.pe.forEach((e) => "string" == typeof e && !b.includes(e) && b.push(e)),
        );
        return b.length > a.length ? b : null;
      } catch (e) {
        return null;
      }
    })(),
    ct = (() => {
      // Cartes à collectionner (ct:e) : fusion sans perte avec chaque appareil (CTT.fusionner, tirage.js).
      try {
        if (!window.CTT) return null;
        const loc = l ? null : st.get("ct:e", null);
        let r = loc ? CTT.propre(loc) : null;
        o.forEach((e) => e.ct && (r = r ? CTT.fusionner(r, e.ct) : CTT.propre(e.ct)));
        return r && !CTT.egal(r, loc) ? r : null;
      } catch (e) {
        return null;
      }
    })(),
    /* « déjà vu » reçus (deja-vu.js) : avant le reste, pour qu'un niveau d'aquarium annoncé ailleurs ne le soit plus ici.
       moi : à l'ouverture, ce que cet appareil avait vu avec ce compte avant d'en changer */
    vus = () => {
      quiet = !0;
      try {
        const L = o.concat(!Sy.synced && moi && (15 & moi.ep) === n ? [moi] : []);
        KX.apply(L.map((e) => KX.seul(e.kx))) && setTimeout(DVU.recu, 0);
      } catch (e) {
      } finally {
        quiet = !1;
      }
    },
    m = { ep: n, fl: d, lv: c, lm, rep: l, amis, aq: f, a2, a3, ...ax, fav: u, wd: h, sty: p, pe: pe, ct };
  l || vus(); // remise à zéro faite ailleurs : après le ménage, avec le reste (plus bas)
  ((!l &&
    same(m, r) &&
    pareil(f, "aq") &&
    pareil(a2, "aq2") &&
    pareil(a3, "aq3") &&
    SYAQX.every(([c, k]) => pareil(ax[c], k)) &&
    JSON.stringify(u) === JSON.stringify(st.get("fav", null)) &&
    JSON.stringify(h) === JSON.stringify(wdClean(st.get("wd", null))) &&
    JSON.stringify(p) === JSON.stringify(styClean(st.get("sty", null))) &&
    !pe &&
    !ct) ||
    applyState(m),
    (() => {
      quiet = !0;
      try {
        lxApply(o.map((e) => e.lx)) && (chip(), "function" == typeof wdRefresh && wdRefresh());
      } catch (e) {}
      try {
        KX.apply(o.map((e) => e.kx), premier) && chip();
      } catch (e) {
      } finally {
        quiet = !1;
      }
    })(),
    st.set("sync:o", i),
    socCredit());
  try {
    buyCredit();
  } catch (e) {}
  /* ouverture : ma fiche en ligne sert de « dernier envoi » ; push ne réécrit donc rien si rien n'a changé depuis */
  (Sy.synced ||
    ((Sy.synced = !0), moi && (Sy.lastK = syCle(moi)), push()),
    sRefresh());
  l && rsSuivi(n);
}
/* Un envoi = une écriture Firebase. App ouverte : au plus un toutes les 15 min, et seulement si quelque chose a changé ;
   sinon à la mise en arrière-plan ou à la fermeture (flushPush). App coupée net : rien n'est perdu, tout est dans
   l'appareil et part à l'ouverture suivante (onSnap). vite = achat, remise à zéro, code repris : tout de suite. */
const SYENV = 9e5;
/* contenu d'une fiche, sans son heure et sans tenir compte de l'ordre des clés (il change d'une ouverture à l'autre) */
const syCle = (e) =>
  JSON.stringify(Object.assign({}, e, { at: 0 }), (k, v) =>
    v && "object" == typeof v && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b) => (a[0] < b[0] ? -1 : 1))) : v,
  );
function schedulePush(vite) {
  if (!(Sy.ref && Sy.synced)) return;
  const n = Date.now();
  Sy.p0 || (Sy.p0 = n);
  vite && (Sy.vite = !0);
  clearTimeout(Sy.pt);
  Sy.pt = setTimeout(push, Sy.vite ? 500 : Math.max(0, Sy.p0 + SYENV - n));
}
function flushPush() {
  return Sy.pt && Sy.p0 ? (clearTimeout(Sy.pt), push()) : null;
}
document.addEventListener("visibilitychange", () => document.hidden && flushPush());
addEventListener("pagehide", flushPush);
async function push() {
  clearTimeout(Sy.pt);
  Sy.pt = 0;
  Sy.p0 = 0;
  Sy.vite = !1;
  if (!Sy.ref || !Sy.synced) return;
  if (Sy.busy) return void (Sy.again = !0);
  Sy.busy = !0;
  const e = readState(),
    t = {
      ep: e.ep,
      nl: NLM,
      lv: e.lv
        .flat()
        .map((e) => (e ? 1 : 0))
        .join(""),
      v2: 1,
      av: 1,
      lm: Object.fromEntries(Object.entries(e.lm).map(([k, v]) => [k, v.map((x) => (x ? 1 : 0)).join("")])),
      n:
        e.fl -
        (+st.get("sync:b", 0) || 0) -
        st.get("sync:o", 0) -
        st.get("sync:g", 0) -
        (+st.get("buy:c", 0) || 0),
      at: Date.now(),
    },
    a = +st.get("sync:gb", 0) || 0;
  a > 0 && (t.gb = a);
  const s = +st.get("buy:b", 0) || 0;
  s > 0 && (t.bb = s);
  const z = st.get("sync:rz", null);
  Array.isArray(z) && (t.rz = z);
  const n = st.get("aq", null),
    o = st.get("fav", null),
    i = wdClean(st.get("wd", null));
  n && (t.aq = n);
  {
    const x = st.get("aq2", null),
      y = st.get("aq3", null);
    (x && x.f && (t.a2 = x), y && y.f && (t.a3 = y));
    SYAQX.forEach(([c, k]) => {
      const z = st.get(k, null);
      z && z.f && (t[c] = z);
    });
  }
  (o && (t.fv = o), i && (t.wd = i));
  try {
    t.lx = lxRead();
  } catch (e) {}
  try {
    t.kx = KX.read(); // tutoriels, progrès propres aux jeux, achats, records (synchro-cles.js)
  } catch (e) {}
  const r = styClean(st.get("sty", null));
  r && (t.sty = r);
  try {
    const q = st.get("pe:seen", []);
    // almanach entier : la limite de 300 (v2165) coupait les derniers poissons pêchés, donc le dernier monde
    Array.isArray(q) && q.length && (t.pe = q.filter((e) => "string" == typeof e).slice(0, 5000));
  } catch (e) {}
  try {
    const c = window.CTT && CTT.propre(st.get("ct:e", null));
    c && (c.b.length || c.o.length || Object.keys(c.n).length) && (t.ct = c);
  } catch (e) {}
  const k = syCle(t);
  const remise = () => st.get("sync:et", 0) && t.ep === (15 & st.get("sync:ep", 0)) && st.set("sync:et", 0); // remise à zéro envoyée
  if (k === Sy.lastK && Sy.state === "ok")
    return void (remise(), (Sy.busy = !1), Sy.again && ((Sy.again = !1), push()));
  try {
    (await Sy.ref.set(t), (Sy.at = Date.now()), (Sy.state = "ok"), (Sy.lastK = k));
    remise();
  } catch (e) {
    Sy.state = e && "invalid_argument" === e.code ? "ro" : "err";
  }
  ((Sy.busy = !1), sRefresh(), Sy.again && ((Sy.again = !1), push()));
}
function syncHTML() {
  const e = st.get("sync:acc", !1),
    t = Sy.pv;
  let a = "";
  if (t) {
    const { R: e, L: s, M: n } = t,
      o = same(n, s),
      i = o
        ? "Cet appareil a déjà tout : rien à changer."
        : cnt(e) > cnt(s)
          ? "Ce code est le plus avancé : ses bulles sont reprises, tes niveaux terminés sont gardés."
          : cnt(e) === cnt(s)
            ? "Même avancement : tu gardes le plus de bulles, et les niveaux du code sont ajoutés."
            : "Cet appareil est plus avancé : tes bulles restent, les niveaux du code sont ajoutés.";
    a = `<div class="syv"><b>Le code</b><span>${cnt(e)} niveaux · ${e.fl} 🫧</span><b>Cet appareil</b><span>${cnt(s)} niveaux · ${s.fl} 🫧</span><i class="sep"></i><b>Après la reprise</b><span>${cnt(n)} niveaux · ${n.fl} 🫧</span><p>${i}</p></div>${o ? "" : '<button class="btn" data-a="syOk">Reprendre cette progression</button>'}<button class="btn alt" data-a="syNo">${o ? "Fermer" : "Annuler"}</button>`;
  } else a = '<button class="btn alt" data-a="syChk">Vérifier le code</button>';
  return `<h2 class="s">Sauvegarde</h2><section class="glass play sy"><p class="note">Ta sauvegarde suit ton compte : connecte-toi sur un autre appareil pour retrouver tes niveaux et tes bulles.</p><button class="tg ${e ? "on" : ""}" role="switch" aria-checked="${e}" data-a="syAcc"><span>Synchroniser avec mon compte</span><i></i></button><p class="note" id="accs" style="margin-top:8px">${accText()}</p>${window.__fb ? `<button class="btn alt" data-a="${window.__fb.u ? "fbOut" : "fbIn"}">${window.__fb.u ? "Me déconnecter (" + esc(window.__fb.u) + ")" : "Se connecter ou créer un compte"}</button>` : ""}</section>`;
}
((onSet = (e) => {
  if (quiet) return;
  KX.touch(e);
  (/^(fl|c:|k:|aq$|aq2$|aq3$|aq4$|aq5$|aq6$|aq7$|aqpo$|fav$|wd$|sty$|pe:seen$|ct:e$)/.test(e) || kxType(e)) && schedulePush();
}),
  Object.assign(act, {
    fbIn: () => window.__fb && window.__fb.open(),
    fbOut: async () => {
      // la progression pas encore envoyée part avant la déconnexion (3 s au plus)
      try {
        const e = !offl() && flushPush();
        e && (await Promise.race([e, new Promise((e) => setTimeout(e, 3e3))]));
      } catch (e) {}
      window.__fb && window.__fb.out();
    },
    syAcc: () => {
      const e = !st.get("sync:acc", !1);
      (st.set("sync:acc", e),
        e
          ? (accInit(), window.__fb && window.__fb.ready && !window.__fb.u && window.__fb.open())
          : (flushPush(), accOff()),
        prefScreen());
    },
    syCp: async () => {
      const e = encode(readState());
      let t = !1;
      try {
        (await navigator.clipboard.writeText(e), (t = !0));
      } catch (e) {}
      if (!t)
        try {
          const e = document.createRange();
          e.selectNodeContents($("#code"));
          const t = getSelection();
          (t.removeAllRanges(), t.addRange(e));
        } catch (e) {}
      const a = $("#cpb");
      a &&
        ((a.textContent = t ? "Copié ✓" : "Code sélectionné : copie-le"),
        setTimeout(() => {
          const e = $("#cpb");
          e && (e.textContent = "Copier le code");
        }, 2200));
    },
    syChk: () => {
      Sy.done = "";
      const e = parseCode(Sy.in);
      if (e.err) return ((Sy.err = e.err), (Sy.pv = null), prefScreen());
      Sy.err = "";
      const t = readState();
      ((Sy.pv = { R: e, L: t, M: merge(t, e) }), prefScreen());
    },
    syOk: () => {
      const e = Sy.pv;
      e &&
        (applyState(e.M),
        schedulePush(1),
        (Sy.pv = null),
        (Sy.in = ""),
        (Sy.err = ""),
        (Sy.done = "Progression reprise ✓"),
        prefScreen());
    },
    syNo: () => {
      ((Sy.pv = null), (Sy.err = ""), (Sy.done = ""), prefScreen());
    },
  }),
  document.addEventListener("input", (e) => {
    if ("ci" === e.target.id && ((Sy.in = e.target.value), Sy.err)) {
      Sy.err = "";
      const e = $(".sy .m.err");
      e && e.remove();
    }
  }),
  document.addEventListener("keydown", (e) => {
    "Enter" === e.key && "ci" === e.target.id && (e.preventDefault(), act.syChk());
  }),
  (window.__fbDone = () => {
    (st.set("sync:acc", !0), location.reload());
  }),
  (window.__fbOut = () => {
    (st.set("sync:acc", !1), accOff(), location.reload());
  }),
  st.get("sync:acc", !1) && setTimeout(accInit, 0));
