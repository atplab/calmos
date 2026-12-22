/* Course en ligne de Galacfish, retirée en v2049 (demandé : « retire le mode en ligne de galacfish, je voudrai le refaire plus tard »).
   Ce fichier n'est PAS dans l'appli : il garde le code de côté. Version complète et en place :
     git show d090e9f:games/galacfish/jeu.js   (v2048)
   Fonctionnement : 2 joueurs, 1 000 m, même graine et même monde ; un document par joueur, sc/<uid>_<uid>_r<uid>
   = { k: "gfr", id, seed, w, goal, st: ch|ok|run|end|fin|x, d, n, at, t, ft }. Le défi expire après 15 min.
   À revoir en la refaisant : « Annuler » n'arrivait pas au serveur (rcFresh vide RCS avant la fin de rcPut) ;
   1 écriture toutes les 1,1 s par joueur (jusqu'à 45 par course). Le air hockey et le billard
   passent en direct d'un téléphone à l'autre (AHNET, games/air-hockey/reseau.js) : presque aucune écriture. */

/* ---------- Réseau et fenêtre des défis (jeu.js, avant « let GFO ») ---------- */
const RCS = {};
const rcIds = () => Math.random().toString(36).slice(2, 10);
const rcGid = (o, u) => [SO.uid, o].sort().join("_") + "_r" + u;
function rcClean(r) {
  try {
    if (
      !r ||
      "object" != typeof r ||
      "gfr" !== r.k ||
      !/^[a-z0-9]{1,16}$/.test(r.id || "") ||
      !["ch", "ok", "run", "end", "fin", "x"].includes(r.st)
    )
      return null;
    const N = Number.isFinite;
    if (
      !N(r.d) ||
      r.d < 0 ||
      r.d > 6e3 ||
      !N(r.t) ||
      !N(r.at) ||
      !N(r.seed) ||
      r.seed < 1 ||
      r.seed > 1e9 ||
      !N(r.w) ||
      r.w < 0 ||
      r.w > 9 ||
      !N(r.goal) ||
      r.goal < 300 ||
      r.goal > 3e3
    )
      return null;
    if ("fin" === r.st && !N(r.ft)) return null;
    return r;
  } catch (e) {
    return null;
  }
}
async function rcPut(p) {
  const m = RCS.m;
  if (!m) return;
  Object.assign(m, p, { t: Date.now() });
  const d = await scrDb();
  if (!d) return;
  for (let i = 0; i < 3; i++) {
    try {
      await d.collection("sc").doc(RCS.gid).set(m);
      return;
    } catch (e) {
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
}
function rcOff() {
  try {
    RCS.un && RCS.un();
  } catch (e) {}
  ((RCS.un = null), clearInterval(RCS.iv), (RCS.iv = 0));
}
async function rcWatch() {
  rcOff();
  const d = await scrDb();
  if (!d) return;
  const id = RCS.id;
  ((RCS.un = d
    .collection("sc")
    .doc(RCS.gidO)
    .onSnapshot(
      (s) => {
        if (!s || !s.exists || RCS.id !== id) return;
        const r = rcClean(s.data());
        r && r.id === id && ((RCS.o = r), (RCS.ot = Date.now()), rcCheck());
      },
      () => {},
    )),
    clearInterval(RCS.iv),
    (RCS.iv = setInterval(rcCheck, 1e3)));
}
function rcStart() {
  ((GF.race = RCS), (GF.nx = 0), (GF.zn = 0), (RCS.md = 0), (RCS.done = 0), gfPlay());
}
function rcCheck() {
  const o = RCS.o,
    m = RCS.m;
  if (!m || !o) return;
  if (!RCS.go && "ch" === RCS.role && "ok" === o.st && "ch" === m.st) {
    ((RCS.go = 1), rcStart());
    return;
  }
  if (!RCS.go || RCS.done) return;
  const md = RCS.md | 0,
    stale = "run" === o.st && RCS.ot && Date.now() - RCS.ot > 25e3,
    oE = "end" === o.st || "fin" === o.st || "x" === o.st || stale,
    oF = "fin" === o.st,
    mE = "end" === m.st || "fin" === m.st,
    mF = "fin" === m.st;
  let r = null;
  (mF && oF
    ? (r = m.ft <= o.ft ? "w" : "l")
    : mF
      ? (r = "w")
      : oF
        ? (r = "l")
        : mE
          ? o.d > m.d
            ? (r = "l")
            : oE && (r = m.d > o.d ? "w" : m.d === o.d ? "t" : "l")
          : oE && md > o.d && (r = "w"),
    r && rcEnd(r));
}
function rcEnd(r) {
  if (RCS.done) return;
  ((RCS.done = r), GF.rcStop && GF.rcStop());
  let g = 0;
  if ("w" === r) {
    g = dmR("galac", 10);
    g > 0 && scrGain(g);
  }
  const o = RCS.o || { d: 0 },
    e = document.getElementById("gfov");
  (e &&
    ((e.innerHTML = `<div class="gfgo"><small>${"w" === r ? "Victoire !" : "t" === r ? "Égalité" : "Défaite"}</small><h2>${RCS.md | 0} m · ${o.d | 0} m</h2><p>Toi · ${esc(scrNm(RCS.opp))}</p>${"w" === r ? `<div class="gfgs"><div><b>+${g} 🫧</b><span>bulles gagnées</span></div></div>` : ""}<button class="btn" data-a="gfRcAgain">Revanche</button><button class="btn alt" data-a="gfQuit">Quitter</button></div>`),
    e.classList.add("on")),
    sfx("w" === r ? 880 : 200, 0.5),
    vib([30, 40, 30]));
}
function rcWaitUI() {
  const e = $("#gfrl");
  e &&
    (e.innerHTML = `<p class="note">Défi envoyé à <b>${esc(scrNm(RCS.opp))}</b>. La course démarre dès qu’il l’accepte (il doit ouvrir Galacfish).</p><button class="btn alt" data-a="gfRcX">Annuler</button>`);
}
async function rcList(n) {
  const e = $("#gfrl");
  if (!e) return;
  if ("ch" === RCS.role && RCS.id && !RCS.go && RCS.m && "ch" === RCS.m.st) return rcWaitUI();
  const a = st.get("soc:me", null);
  if (!(SO.uid && SO.got && a && a.code)) {
    ((e.innerHTML = `<p class="note">${"na" === SO.st ? "Connecte-toi dans l’onglet Social pour défier tes amis." : "Un instant…"}</p>`),
      "na" === SO.st || SO.col || "conn" === SO.st || socInit(),
      n < 8 && setTimeout(() => rcList(n + 1), 1500));
    return;
  }
  const F = Object.keys(a.fr || {}).filter((k) => a.fr[k] > 0 && SO.P[k]);
  if (!F.length) {
    e.innerHTML = '<p class="note">Ajoute un ami dans l’onglet Social pour le défier.</p>';
    return;
  }
  const d = await scrDb();
  if (!d) return;
  const now = Date.now(),
    rows = await Promise.all(
      F.slice(0, 10).map(async (k) => {
        let th = null,
          mi = null;
        try {
          const s = await d.collection("sc").doc(rcGid(k, k)).get();
          s.exists && (th = rcClean(s.data()));
        } catch (x) {}
        try {
          const s = await d.collection("sc").doc(rcGid(k, SO.uid)).get();
          s.exists && (mi = rcClean(s.data()));
        } catch (x) {}
        return {
          k,
          inv: th && "ch" === th.st && now - th.at < 9e5 && (!mi || mi.id !== th.id),
          sent: mi && "ch" === mi.st && now - mi.at < 9e5 && (!th || th.id !== mi.id),
        };
      }),
    ),
    el = $("#gfrl");
  el &&
    ((h) => {
      el.dataset.h !== h && ((el.dataset.h = h), (el.innerHTML = h));
    })(
      rows
        .map(({ k, inv, sent }) => {
          const ac = inv ? "gfRcAc" : sent ? "gfRcWt" : "gfRcCh";
          return `<div class="fr-i"><button class="fr-o" data-a="${ac}" data-v="${esc(k)}">${socAv(k)}<span class="fr-t"><b>${esc(scrNm(k))}</b><small>${inv ? "T’a défié !" : sent ? "Défi envoyé" : "Course de 1 000 m"}</small></span></button><div class="fr-b"><button class="sb${inv ? " buy" : ""}" data-a="${ac}" data-v="${esc(k)}">${inv ? "Relever" : sent ? "Attendre" : "Défier"}</button></div></div>`;
        })
        .join(""),
    );
}
function rcFresh() {
  for (const k of Object.keys(RCS)) delete RCS[k];
}
function rcBar() {
  const g = $("#gfw");
  g.classList.add("gfrace");
  const d = document.createElement("div");
  ((d.className = "gfrc"),
    (d.innerHTML = '<div id="gfrt"></div><div class="gfrb"><i id="gfro"></i><i id="gfrm"></i></div>'),
    g.appendChild(d));
}

/* ---------- Actions (dans le Object.assign(act, …) à la fin de jeu.js) ---------- */
      gfRc: () => {
        const p = $("#gflp");
        if (!p) return;
        if (!p.hidden && "r" === p.dataset.k) return void gfCls(p);
        ((p.dataset.k = "r"),
          (p.hidden = !1),
          p.classList.remove("out"),
          (p.innerHTML = '<h3>Course en ligne</h3><div id="gfrl"><p class="note">Un instant…</p></div>'),
          rcList(0));
      },
      gfRcCh: async (o) => {
        if (!SOK.test(o) || !SO.uid || !SO.got) return gToast("Connecte-toi d’abord dans l’onglet Social.");
        (rcOff(), rcFresh());
        const id = rcIds(),
          seed = 1 + Math.floor(999999998 * Math.random()),
          w = Math.floor(10 * Math.random());
        Object.assign(RCS, {
          id,
          seed,
          w,
          goal: 1e3,
          opp: o,
          role: "ch",
          gid: rcGid(o, SO.uid),
          gidO: rcGid(o, o),
          md: 0,
          m: {
            k: "gfr",
            id,
            seed,
            w,
            goal: 1e3,
            st: "ch",
            d: 0,
            n: scrNm(SO.uid),
            at: Date.now(),
            t: Date.now(),
          },
        });
        const p = $("#gflp");
        (p &&
          ((p.dataset.k = "r"),
          (p.hidden = !1),
          p.classList.remove("out"),
          (p.innerHTML = '<h3>Course en ligne</h3><div id="gfrl"></div>')),
          rcWaitUI(),
          await rcPut({}),
          socInv(o, "galac"),
          rcWatch());
      },
      gfRcWt: async (o) => {
        try {
          const d = await scrDb(),
            s = await d.collection("sc").doc(rcGid(o, SO.uid)).get(),
            m = s.exists && rcClean(s.data());
          if (!m || "ch" !== m.st) return act.gfRcCh(o);
          (rcOff(),
            rcFresh(),
            Object.assign(RCS, {
              id: m.id,
              seed: m.seed,
              w: m.w,
              goal: m.goal,
              opp: o,
              role: "ch",
              gid: rcGid(o, SO.uid),
              gidO: rcGid(o, o),
              md: 0,
              m,
            }),
            rcWaitUI(),
            rcWatch());
        } catch (e) {
          gToast("Connexion impossible pour l’instant.");
        }
      },
      gfRcAc: async (o) => {
        try {
          const d = await scrDb(),
            s = await d.collection("sc").doc(rcGid(o, o)).get(),
            h = s.exists && rcClean(s.data());
          if (!h || "ch" !== h.st || Date.now() - h.at > 9e5) return gToast("Ce défi a expiré.");
          (rcOff(),
            rcFresh(),
            Object.assign(RCS, {
              id: h.id,
              seed: h.seed,
              w: h.w,
              goal: h.goal,
              opp: o,
              role: "ac",
              gid: rcGid(o, SO.uid),
              gidO: rcGid(o, o),
              md: 0,
              go: 1,
              o: h,
              ot: Date.now(),
              m: {
                k: "gfr",
                id: h.id,
                seed: h.seed,
                w: h.w,
                goal: h.goal,
                st: "ok",
                d: 0,
                n: scrNm(SO.uid),
                at: Date.now(),
                t: Date.now(),
              },
            }),
            await rcPut({}),
            rcWatch(),
            rcStart());
        } catch (e) {
          gToast("Connexion impossible pour l’instant.");
        }
      },
      gfRcX: () => {
        (RCS.m && rcPut({ st: "x" }), rcOff(), rcFresh(), rcList(0));
      },
      gfRcAgain: () => {
        const o = RCS.opp;
        (gfStop(), gfHub(), o && setTimeout(() => act.gfRcCh(o), 150));
      },

/* ---------- Compte à rebours et barre de course (dans gfGame) ---------- */
  function rcCount(dt) {
    ((f.ph += dt), (S.cn -= dt));
    const n = Math.ceil(S.cn);
    if (n !== S.cl) {
      S.cl = n;
      if (n > 0)
        (($ov.innerHTML = `<div class="gfkt"><h2>${n}</h2><p>Course contre ${esc(scrNm(RC.opp))}<br>${RC.goal} m : le premier arrivé gagne.</p></div>`),
          sfx(500 + 80 * (3 - n), 0.2));
      else $ov.innerHTML = "";
    }
    if (S.cn <= 0) {
      ((S.st = "play"),
        $ov.classList.remove("on"),
        ($ov.innerHTML = ""),
        banner("Go !"),
        sfx(900, 0.4),
        (last = 0));
    }
  }
  function rcTick(dt) {
    const m = Math.floor(S.dist / 14);
    RCS.md = m;
    const o = RCS.o,
      od = o ? ("fin" === o.st ? RC.goal : o.d | 0) : 0,
      a = $("#gfrm"),
      b = $("#gfro"),
      t = $("#gfrt");
    (a && (a.style.left = Math.min(100, (100 * m) / RC.goal) + "%"),
      b && (b.style.left = Math.min(100, (100 * od) / RC.goal) + "%"),
      t && (t.textContent = "Toi " + m + " m · " + scrNm(RC.opp) + " " + od + " m"));
    if ("play" === S.st) {
      if (m >= RC.goal) {
        ((S.st = "won"),
          (ptr.on = 0),
          (RCS.md = RC.goal),
          rcPut({ st: "fin", d: RC.goal, ft: Date.now() }),
          rcCheck());
        return;
      }
      ((S.pt = (S.pt || 0) - dt), S.pt <= 0 && ((S.pt = 1.1), rcPut({ st: "run", d: m })));
    }
  }

/* ---------- Bouton du menu (gfHub, .gflside) ---------- */
<button class="gfl-i" style="--c:#ff9a6b" data-a="gfRc" aria-label="Course en ligne">${IC_MP}<span>Social</span></button>

/* ---------- Ouverture depuis une invitation (fin de gfHub) ---------- */
    GF.rcOpp &&
      (() => {
        const o = GF.rcOpp;
        ((GF.rcOpp = 0),
          setTimeout(() => {
            (act.gfRc(), RCS.m || setTimeout(() => act.gfRcAc(o), 400));
          }, 300));
      })());

/* ---------- Fin de course (dans over()) ---------- */
    if (RC) {
      ((S.st = "over"),
        ($cb.hidden = !0),
        RCS.done ||
          (($ov.innerHTML = `<div class="gfgo"><small>Ta course est terminée</small><h2>${RCS.md | 0} m</h2><p>En attente de ${esc(scrNm(RCS.opp))}…</p><button class="btn alt" data-a="gfQuit">Abandonner</button></div>`),
          $ov.classList.add("on")),
        rcCheck());
      return;
    }

/* ---------- Départ (fin de gfGame, après LB && …) ---------- */
    RC &&
      ((S.st = "count"),
      (S.cn = 3.4),
      (S.cl = 0),
      ($ov.innerHTML = ""),
      $ov.classList.add("on"),
      (GF.rcStop = () => {
        ((S.st = "over"), (ptr.on = 0), ($cb.hidden = !0));
      }),
      rcBar()),

/* ---------- Accroches courtes (gfGame) ---------- */
//  RC = GF.race || null ; monde : bi: RC ? RC.w : … ; graine : sd: RC ? RC.seed : … ; pas de boss : S.bNext = … || RC ? 1e12
//  dif() : RC ? Math.min(1, 0.15 + 0.03 * (S.ck | 0)) : … ; bonus seulement « bulle » (gfUnl) et dès le départ (RC || S.dist > 1500)
//  die() : RC && ((RCS.md = Math.floor(S.dist / 14)), rcPut({ st: "end", d: RCS.md }), rcCheck())
//  boucle : if ("count" === S.st) return void rcCount(dt); … RC && rcTick(dt)
//  pas de pause pendant une course (gfPause, visibilitychange) ; tuto.js : g.rc
//  Invitation : cvGo « galac » → GF.rcOpp = f ; act.open("galac"). Salon (carcache/jeu.js, rmGuestX) : attendre sc/<…>_r<hôte> puis gfRcAc.

/* ---------- Styles (apparence-2.css et apparence-3.css) ---------- */
/*
.gfrace .gfb {
  display: none;
}
.gfrc {
  position: absolute;
  left: 8%;
  right: 8%;
  top: calc(env(safe-area-inset-top, 0px) + 62px);
  z-index: 3;
  pointer-events: none;
  color: #fff;
  font:
    700 12px Inter,
    system-ui,
    sans-serif;
  text-shadow: 0 1px 4px rgba(0, 0, 30, 0.7);
  text-align: center;
}
.gfrb {
  position: relative;
  height: 8px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.25);
  margin-top: 6px;
}
.gfrb i {
  position: absolute;
  top: -3px;
  left: 0;
  width: 14px;
  height: 14px;
  margin-left: -7px;
  border-radius: 50%;
  border: 2px solid #fff;
  transition: left 0.4s linear;
}
#gfrm {
  background: #7b5cff;
  z-index: 2;
}
#gfro {
  background: #ff8ad8;
}
#gfrl {
  min-height: 150px;
}
*/

/* ---------- Salon : invité (carcache/jeu.js, rmGuestX) ; l’hôte passait par act.socPlay("galac:" + uid) ---------- */
/*
    } else if (g === "galac") {
      act.open("galac");
      rmPoll(
        async () => {
          const d = await scrDb();
          if (!d) return !1;
          const s = await d.collection("sc").doc(rcGid(o.u, o.u)).get(),
            h = s.exists && rcClean(s.data());
          if (h && h.st === "ch" && Date.now() - h.at < 9e5) {
            act.gfRcAc(o.u);
            return !0;
          }
          return !1;
        },
        800,
        50,
      );
*/

/* ---------- Textes anglais (shared/langues/en) ---------- */
/*
  "Course en ligne": "Online race",
  "Défi envoyé à": "Challenge sent to",
  "Ta course est terminée": "Your race is over",
  "Course contre": "Race against",
  "m : le premier arrivé gagne.": "m: the first to arrive wins.",
  "Connecte-toi dans l’onglet Social pour défier tes amis.": "Sign in in the Social tab to challenge your friends.",
  "T’a défié !": "Challenged you!",
  "Défi envoyé": "Challenge sent",
  "Course de 1 000 m": "1,000 m race",
  ". La course démarre dès qu’il l’accepte (il doit ouvrir Galacfish).": ". The race starts as soon as they accept (they must open Galacfish).",
  "Nage cosmique": "Cosmic swim",
  "Relever": "Pull up",
  "Attendre": "Wait",
  "Nage dans l’espace, évite les obstacles et ramasse un maximum de bulles. Celui qui va le plus loin gagne.": "Swim through space, avoid the obstacles and collect as many bubbles as you can. Whoever goes the farthest wins.",
  "Ce défi a expiré.": "This challenge expired.",
  "{n} m : le premier arrivé gagne.": "{n} m: first to arrive wins.",
*/
