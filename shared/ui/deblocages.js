const GAV = {
  galac: [2026, 10, 1],
  blocs: [2099, 0, 1],
  airhockey: [2026, 11, 4],
  demenage: [2026, 11, 12],
  planetes: [2026, 10, 1],
  neige: [2026, 11, 1],
  ricochets: [2026, 11, 3],
};
const gOpenAt = (e) => {
  const t = GAV[e];
  return t ? new Date(t[0], t[1], t[2]).getTime() : 0;
};
let KILL = [];
try {
  KILL = JSON.parse(localStorage.getItem("nds-kill") || "[]");
  Array.isArray(KILL) || (KILL = []);
} catch (e) {}
(() => {
  try {
    fetch("https://raw.githubusercontent.com/atplab/calmonos/main/kill.json?" + Date.now().toString(36), {
      cache: "no-store",
    })
      .then((e) => (e.ok ? e.json() : null))
      .then((e) => {
        if (!e || !Array.isArray(e.hide)) return;
        const t = e.hide.filter((e) => "string" == typeof e);
        if (JSON.stringify(t) === JSON.stringify(KILL)) return;
        KILL = t;
        try {
          localStorage.setItem("nds-kill", JSON.stringify(t));
        } catch (e) {}
        0;
      })
      .catch(() => {});
  } catch (e) {}
})();
// Jeux cachés le temps de les finir : "canal" (Bouchons au ponton, graphismes et lobby en cours)
const GCACHE = [];
function gHid0(e) {
  return GCACHE.includes(e) || KILL.includes(e) || (Date.now() < gOpenAt(e) && !UNL());
}
function gHid(e) {
  return (
    gHid0(e) ||
    (() => {
      try {
        return st.get("g:hide", []).includes(e);
      } catch (e) {
        return !1;
      }
    })()
  );
}
/* jeux déjà connus mais refaits : badge « Nouveau ! » sans la fenêtre « Nouveau jeu débloqué » ; le premier toucher l'enlève */
const GRENEW = ["quiz", "cherche"];
function gFresh() {
  const e0 = st.get("g:tap", []),
    e = Array.isArray(e0) ? e0 : [],
    t = Date.now();
  // Badge « Nouveau ! » réservé aux nouveautés actuelles (v2003, demandé) : Quiz et Regarde bien (Cherche et trouve)
  return [...GRENEW].filter(
    (a) =>
      t >= gOpenAt(a) &&
      (GSTEP[a] || 0) <= gStepNow() &&
      ALL.some((e) => e.id === a && !e.soon) &&
      !e.includes(a),
  );
}
function gUnlockCheck() {
  const e = gFresh();
  document.querySelectorAll(".tile[data-a=open]").forEach((t) => {
    const a = t.dataset.v;
    if (!e.includes(a)) return;
    (t.classList.add("nw"),
      (t.dataset.a = GRENEW.includes(a) ? "gRenew" : "gNew"),
      t.querySelector(".gnwb") || t.insertAdjacentHTML("beforeend", '<em class="gnwb">Nouveau !</em>'));
    const s = t.querySelector("small");
    s && (s.textContent = "");
  });
}
function gUnlockShow(e) {
  if ($("#gunl")) return;
  const t = [].concat(st.get("g:tap", []) || []),
    a = ALL.find((t) => t.id === e);
  if ((t.includes(e) || st.set("g:tap", [...t, e]), !a)) return;
  const s = document.createElement("div");
  ((s.id = "gunl"),
    (s.className = "gunl"),
    s.setAttribute("role", "dialog"),
    s.setAttribute("aria-modal", "true"),
    s.setAttribute("aria-label", "Nouveau jeu débloqué : " + a.n),
    (s.innerHTML = `<div class="gunb" style="--a:${a.a};--b:${a.b}"><div class="gunr" aria-hidden="true">${"<i></i>".repeat(12)}</div><small>Nouveau jeu débloqué !</small><div class="guni">${gSv(a)}</div><h2>${esc(a.n)}</h2><p>${esc(a.t || "")}</p><div class="chrow"><button class="btn" data-a="gUnlGo" data-v="${e}">Découvrir</button><button class="btn alt" data-a="gUnlX">Plus tard</button></div></div>`),
    document.body.appendChild(s));
  try {
    (sfx(660, 0.12),
      setTimeout(() => sfx(880, 0.12), 130),
      setTimeout(() => sfx(1175, 0.25), 260),
      vib([15, 30, 15]));
  } catch (e) {}
  setTimeout(() => {
    try {
      confetti(s.querySelector(".guni"));
    } catch (e) {}
  }, 350);
}
setTimeout(() =>
  Object.assign(act, {
    gUnlX: () => {
      const e = $("#gunl");
      e &&
        (e.classList.add("out"),
        setTimeout(() => {
          (e.remove(), null === cur && home());
        }, 300));
    },
    gNew: (e) => gUnlockShow(e),
    gRenew: (e) => {
      const t = [].concat(st.get("g:tap", []) || []);
      (t.includes(e) || st.set("g:tap", [...t, e]), act.open(e));
    },
    gUnlGo: (e) => {
      const t = $("#gunl");
      (t && t.remove(), act.open(e));
    },
  }),
);
const gStepNow = () => {
  try {
    return styRead().p || 0;
  } catch (e) {
    return 0;
  }
};
function gLock(e) {
  return (
    "peche" !== e &&
    !UNL() &&
    (GSTEP[e] || 0) > gStepNow() &&
    ![].concat(st.get("g:unl", [])).includes(e) &&
    ![].concat(st.get("g:tap", [])).includes(e)
  );
}
const xLvOn = () => xmasOn();
function gLockTiles() {
  document.querySelectorAll(".tile[data-a=open]").forEach((e) => {
    const t = e.dataset.v;
    if (!gLock(t)) return;
    (e.classList.add("lk"), (e.dataset.a = "gLk"));
    const a = e.querySelector("small");
    a && (a.textContent = "peche" === t ? "🔒 Aquarium niveau 2" : "🔒 Étape " + GSTEP[t]);
    const s = e.parentNode && e.parentNode.querySelector(".fv");
    s && s.remove();
  });
}
function gToast(e) {
  let t = $("#gtoast");
  (t && t.remove(),
    (t = document.createElement("div")),
    (t.id = "gtoast"),
    (t.className = "gtoast"),
    t.setAttribute("role", "status"),
    (t.textContent = e),
    document.body.appendChild(t),
    setTimeout(() => {
      (t.classList.add("out"), setTimeout(() => t.remove(), 400));
    }, 2600));
}
(setTimeout(() =>
  Object.assign(act, {
    gLk: (e) => {
      const t = ALL.find((t) => t.id === e),
        a = GSTEP[e] || 0;
      if ("peche" === e) return void gToast("La pêche se débloque quand ton aquarium atteint le niveau 2.");
      gToast(
        (t ? t.n : "Ce jeu") +
          " se débloque à l’étape " +
          a +
          " de l’histoire (tu es à l’étape " +
          gStepNow() +
          ").",
      );
      const s = $(`.tile[data-v="${e}"]`);
      s && (s.classList.remove("shk"), s.offsetWidth, s.classList.add("shk"));
    },
  }),
),
  setTimeout(() => {
    try {
      if (!st.get("g:unl0", !1)) {
        const e = st.get("g:unl", []);
        (Object.keys(GSTEP).forEach((t) => {
          gLock(t) || gHid(t) || e.includes(t) || e.push(t);
        }),
          st.set("g:unl", e),
          st.set("g:unl0", !0));
      }
    } catch (e) {}
  }, 0));
