const INFN = { g2048: 1, tetris: 1, planetes: 1, caches: 1, blocs: 1 };
const infKey = (e) =>
  "planetes" === e
    ? "orbite" === st.get("pl:mode", "")
      ? "o"
      : "eau" === st.get("pl:mode", "")
        ? "u"
        : "c"
    : "s";
const infKeyP = (e) =>
  "planetes" === e
    ? "p" + infKey(e)
    : "caches" === e
      ? "ca"
      : "blocs" === e
        ? "bl"
        : "galac" === e
          ? "gf"
          : "solitaire" === e
            ? "so"
            : "recif" === e
              ? "zr"
              : "bulles" === e
                ? "zb"
                : "garde" === e
                  ? "zg"
                  : "crabes" === e
                    ? "zc"
                    : "neige" === e
                      ? "nb"
                    : e;
const infTop = (e) => {
  let t = null;
  try {
    t = (st.get("inf:" + e, {}) || {})[infKey(e)];
  } catch (e) {}
  "number" == typeof t && (t = [{ s: t, t: 0 }]);
  const l = Array.isArray(t) ? t : [];
  try {
    const c = infKeyP(e),
      M = window.SO && SO.R && SO.R.hs && SO.R.hs.m && SO.R.hs.m[c];
    if (Array.isArray(M) && M.length) {
      const o = l.slice(),
        h = new Set(o.map((x) => x.s));
      M.forEach((v) => {
        v > 0 && !h.has(v) && (h.add(v), o.push({ s: v, t: 0 }));
      });
      o.sort((a, b) => b.s - a.s);
      return o.slice(0, 30);
    }
  } catch (x) {}
  return l;
};
const infBest = (e) => (infTop(e)[0] || { s: 0 }).s;
const infAll = () => {
  const e = {};
  return (
    [
      ["g2048", "g2048", "s"],
      ["tetris", "tetris", "s"],
      ["pc", "planetes", "c"],
      ["po", "planetes", "o"],
      ["gf", "galac", "s"],
      ["so", "solitaire", "s"],
      ["zr", "recif", "s"],
      ["zb", "bulles", "s"],
      ["zg", "garde", "s"],
      ["zc", "crabes", "s"],
      ["nb", "neige", "s"],
    ].forEach(([t, a, s]) => {
      let n = null;
      try {
        n = (st.get("inf:" + a, {}) || {})[s];
      } catch (e) {}
      "number" == typeof n && (n = [{ s: n }]);
      const o = Array.isArray(n) && n[0] ? n[0].s : 0;
      o > 0 && (e[t] = o);
    }),
    e
  );
};
const infAll5 = () => {
  const e = {};
  return (
    [
      ["g2048", "g2048", "s"],
      ["tetris", "tetris", "s"],
      ["pc", "planetes", "c"],
      ["po", "planetes", "o"],
      ["gf", "galac", "s"],
      ["so", "solitaire", "s"],
      ["zr", "recif", "s"],
      ["zb", "bulles", "s"],
      ["zg", "garde", "s"],
      ["zc", "crabes", "s"],
      ["nb", "neige", "s"],
    ].forEach(([t, a, s]) => {
      let n = null;
      try {
        n = (st.get("inf:" + a, {}) || {})[s];
      } catch (e) {}
      ("number" == typeof n && (n = [{ s: n }]),
        Array.isArray(n) &&
          n.length &&
          (e[t] = n
            .slice(0, 30)
            .map((e) => e.s)
            .filter((e) => e > 0)));
    }),
    e
  );
};
const infSave = (e, t) => {
  if (!(t > 0)) return !1;
  let a = !1;
  try {
    const s = Object.assign({}, st.get("inf:" + e, {}) || {}),
      n = infKey(e);
    let o = infTop(e).slice();
    ((a = !o.length || t > o[0].s),
      o.push({ s: t, t: Date.now() }),
      o.sort((e, t) => t.s - e.s),
      (s[n] = o.slice(0, 30)),
      st.set("inf:" + e, s));
  } catch (e) {}
  try {
    socMine();
  } catch (e) {}
  try {
    infLbSync();
  } catch (e) {}
  return a;
};
/* économie Firebase : un classement Global = 30 lectures. Gardé 15 min sur l'appareil (lb:c, jamais synchronisé) ;
   mon nouveau record y est mis à jour ici, sans relire. */
const LBMIN = 9e5;
const infLB = (() => {
  const o = {};
  try {
    const c = st.get("lb:c", null) || {};
    Object.keys(c).forEach((k) => c[k] && Array.isArray(c[k].r) && c[k].t > 0 && c[k].t <= Date.now() && Date.now() - c[k].t < LBMIN && (o[k] = c[k]));
  } catch (e) {}
  return o;
})();
const infLBg = () => {
  const o = {};
  Object.keys(infLB).forEach((k) => infLB[k].r && Date.now() - infLB[k].t < LBMIN && (o[k] = infLB[k]));
  st.set("lb:c", o);
};
/* ma ligne après l'envoi (s > 0) ou le retrait (s = 0) de mon score */
function infLBmoi(k, s, n) {
  const c = infLB[k],
    id = window.__fb && window.__fb.id;
  if (!c || !c.r || !id) return;
  const L = c.r.filter((e) => e && e.id !== id);
  s > 0 && L.push({ id, s: Math.floor(s), n });
  c.r = L.sort((a, b) => b.s - a.s).slice(0, 30);
  infLBg();
}
let infLBp = {};
let infLbBusy = !1;
const infLbOn = () => !!(window.__fb && window.__fb.lbPut && window.__fb.u);
async function infLbSync() {
  if (infLbOn() && !infLbBusy) {
    infLbBusy = !0;
    try {
      const e = "p" === infShr() ? infAll() : {},
        t = ((st.get("soc:me", null) || {}).name || "Joueur").slice(0, 24),
        a = Object.assign({}, st.get("inf:ls", {}) || {});
      for (const s of ["g2048", "tetris", "pc", "po", "gf", "so", "zr", "zb", "zg", "zc", "nb"]) {
        const n = e[s] ? e[s] + "|" + t : "";
        if (n !== (a[s] || ""))
          try {
            (n ? await window.__fb.lbPut(s, e[s], t) : await window.__fb.lbDel(s),
              (a[s] = n),
              infLBmoi(s, n ? e[s] : 0, t));
          } catch (e) {}
      }
      st.set("inf:ls", a);
    } catch (e) {}
    infLbBusy = !1;
    /* v1971 : même réglage pour la ligne du Mot du jour dans le classement Global */
    try {
      "function" == typeof wdGSync && wdGSync();
    } catch (e) {}
  }
}
const IC_MP =
  '<svg class="infic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.4-3.4 3-5.2 6-5.2s5.6 1.8 6 5.2"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.4.2 3.8 1.8 4 4.5"/></svg>';
const IC_PL =
  '<svg class="infic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="3.4" transform="rotate(-22 12 12)"/></svg>';
const IC_MD =
  '<svg class="infic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="M8.6 13.2 7 21l5-2.6 5 2.6-1.6-7.8"/></svg>';
const IC_LB =
  '<svg class="infic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="12" width="5" height="8" rx="1"/><rect x="9.5" y="5" width="5" height="15" rx="1"/><rect x="16" y="14" width="5" height="6" rx="1"/></svg>';
const infShr = () => {
  try {
    return st.get("inf:sh", "");
  } catch (e) {
    return "";
  }
};
function infDlg(e) {
  let t = $("#infd");
  if (!t) {
    if (((t = document.createElement("div")), (t.id = "infd"), e)) {
      const e = document.querySelector(".rcx-b");
      if (e) return ((t.className = "infin"), e.appendChild(t), t);
    }
    ((t.className = "infd"),
      t.setAttribute("role", "dialog"),
      t.setAttribute("aria-modal", "true"),
      document.body.appendChild(t));
  }
  return t;
}
function infAsk(e) {
  if ("" !== infShr() || $("#infd")) return;
  const t = infDlg();
  ((t.dataset.t = "ask"),
    (t.dataset.pg = e || ""),
    (t.innerHTML =
      '<div class="infb"><h2>Partager tes scores ?</h2><p>Tes records du mode infini peuvent apparaître dans les classements. Choisis qui peut les voir : tu pourras le changer plus tard dans les réglages.</p><button class="btn" data-a="infSh" data-v="p">Global (tout le monde)</button><button class="btn alt" data-a="infSh" data-v="f">Mes amis seulement</button><button class="btn alt" data-a="infSh" data-v="n">Ne pas partager</button></div>'));
}
function infRows(e, t) {
  const a = infKeyP(e),
    s = (st.get("soc:me", null) || {}).fr || {},
    n = [],
    o = infShr();
  if (
    (Object.entries(SO.P).forEach(([e, o]) => {
      const i = o && o.hs;
      e !== SO.uid &&
        i &&
        i.k &&
        i.k[a] &&
        ("w" === t
          ? "p" === i.v && n.push([e, i.k[a]])
          : ("p" === i.v || "f" === i.v) &&
            s[e] > 0 &&
            ((i.m && i.m[a]) || [i.k[a]]).forEach((t) => n.push([e, t])));
    }),
    SO.uid && ("w" === t ? "p" === o : "p" === o || "f" === o))
  )
    if ("w" === t) {
      const t = infBest(e);
      t > 0 && n.push([SO.uid, t]);
    } else
      infTop(e).forEach((e) => {
        e.s > 0 && n.push([SO.uid, e.s]);
      });
  return n.sort((e, t) => t[1] - e[1]).slice(0, 30);
}
function infList(e) {
  if (e.length <= 6) return `<ol class="infl">${e.join("")}</ol>`;
  const t = Math.ceil(e.length / 6);
  let a = "";
  for (let s = 0; s < t; s++) a += `<ol class="infl infp">${e.slice(6 * s, 6 * s + 6).join("")}</ol>`;
  return `<div class="infpg">${a}</div><div class="infdots">${[...Array(t).keys()].map((e) => `<button class="${e ? "" : "on"}" data-a="infPg" data-v="${e}" aria-label="Page ${e + 1}"></button>`).join("")}</div>`;
}
const infLbBtn = (e) =>
  document.querySelectorAll(".rcx-lb").forEach((t) => {
    (t.classList.toggle("on", e), t.setAttribute("aria-pressed", e));
  });
function infBoard(e, t) {
  const G = e,
    SF = (v) =>
      G === "solitaire"
        ? ((x) => Math.floor(x / 60) + ":" + String(x % 60).padStart(2, "0"))(Math.max(0, 1e5 - v))
        : v,
    a = infDlg(!0),
    s = st.get("soc:me", null) || {},
    U = "galac" === e ? " m" : "solitaire" === e ? "" : " pts";
  if ("ask" === a.dataset.t) return;
  const n = a.dataset.g === e && a.dataset.t === t;
  ((a.dataset.g = e), (a.dataset.t = t), n || (a.dataset.n = "0"));
  const o = {
      g2048: "2048",
      tetris: "Tèconta",
      planetes: "Planètes · " + ({ o: "Orbite", u: "Sous l’eau" }[infKey(e)] || "Classique"),
      blocs: "Enligne-bloc · Mode infini",
      caches: "Mots cachés · Cascade",
      galac: "Galacfish · Mode infini",
      solitaire: "Solitaire · Mode rapide",
      recif: "Récif appétissant · Mode Rank",
      bulles: "Attaque marine · Protéger Zeni",
      garde: "Attaque marine · Garde du Lagon",
      crabes: "Crabes Farceurs · Mode Rank",
      neige: "Boule de neige · Mode Rank",
    }[e],
    i = [
      ["m", "Mes scores", IC_MD],
      ["a", "Amis", IC_MP],
      ["w", "Global", IC_PL],
    ]
      .map(
        ([a, s, n]) =>
          `<button class="${a === t ? "on" : ""}" data-a="infTab" data-v="${e}:${a}">${n}${s}</button>`,
      )
      .join("");
  let r = "";
  if ("m" === t) {
    const t = ("galac" === e && !gfRkOn() ? [] : infTop(e)).slice(0, 5),
      lk = "galac" === e && !gfRkOn();
    r = t.length
      ? `${infList(t.map((e, t) => `<li><i>${t + 1}</i><span>${e.t ? new Date(e.t).toLocaleDateString("fr", { day: "numeric", month: "short" }) : "—"}</span><b>${SF(e.s)}${U}</b></li>`))}`
      : lk
        ? '<p class="note">🔒 Termine le mode histoire (niveau 100) pour débloquer l’affichage de tes scores.</p>'
        : `<p class="note">Aucun score pour l’instant : lance une partie${G === "solitaire" ? " rapide" : " infinie"}.</p>`;
  } else if ("w" === t && window.__fb && window.__fb.lbTop) {
    infLbSync();
    const t = infKeyP(e),
      a = infLB[t];
    window.__fb.u
      ? !a || Date.now() - a.t > (a.r ? LBMIN : 6e4)
        ? ((r = '<p class="note">Chargement du classement…</p>'),
          infLBp[t] ||
            ((infLBp[t] = 1),
            window.__fb
              .lbTop(t)
              .then(
                (e) => {
                  infLB[t] = { t: Date.now(), r: e };
                  infLBg();
                },
                () => {
                  infLB[t] = { t: Date.now(), r: null };
                },
              )
              .finally(() => {
                infLBp[t] = 0;
                const a = $("#infd");
                a && a.dataset.g === e && "w" === a.dataset.t && infBoard(e, "w");
              })))
        : (r = a.r
            ? a.r.length
              ? `${infList(
                  a.r.map((e, t) => {
                    let a = 0;
                    for (const t of e.id) a = (31 * a + t.charCodeAt(0)) % 360;
                    return `<li class="${e.id === SO.uid ? "me" : ""}"><i>${t + 1}</i><span class="fr-av em" style="--h:${a}" aria-hidden="true">${esc((e.n || "?")[0])}</span><span>${esc(e.n || "Joueur")}</span><b>${SF(e.s)}${U}</b></li>`;
                  }),
                )}`
              : '<p class="note">Aucun score public pour l’instant.</p>'
            : '<p class="note">Classement indisponible pour l’instant.</p>')
      : (r = '<p class="note">Connecte-toi (menu du compte) pour voir le classement mondial.</p>');
  } else if (window.claude && window.claude.use && "na" !== SO.st)
    if (SO.got) {
      const a = infRows(e, t);
      r = a.length
        ? `${infList(a.map(([e, t], a) => `<li class="${e === SO.uid ? "me" : ""}"><i>${a + 1}</i>${socAv(e)}<span>${esc(e === SO.uid ? s.name || "Moi" : (SO.P[e] && SO.P[e].name) || "Ami")}</span><b>${SF(t)}${U}</b></li>`))}`
        : `<p class="note">${"a" === t ? "Aucun score d’ami à afficher pour l’instant." : "Aucun score public pour l’instant."}</p>`;
    } else {
      (SO.col || "conn" === SO.st || socInit(), (r = '<p class="note">Chargement du classement…</p>'));
      const s = +a.dataset.n + 1;
      ((a.dataset.n = s),
        s < 10 &&
          setTimeout(() => {
            const a = $("#infd");
            a && a.dataset.g === e && a.dataset.t === t && infBoard(e, t);
          }, 1200));
    }
  else r = '<p class="note">Les classements sont offerts dans l’app Claude, connecté(e).</p>';
  (infShr(),
    (a.innerHTML = `<div class="infb"><button class="infx" data-a="infX" aria-label="Fermer">×</button><h2>${o}</h2><div class="plseg infs">${i}</div>${r}</div>`));
  const l = a.querySelector(".infpg");
  l &&
    l.addEventListener("scroll", () => {
      const e = Math.round(l.scrollLeft / (l.clientWidth || 1));
      a.querySelectorAll(".infdots button").forEach((t, a) => t.classList.toggle("on", a === e));
    });
}
Object.assign(act, {
  infBd: (e) => {
    const t = $("#infd");
    if (t && t.classList.contains("infin") && t.dataset.g === e) return gfInfOut(t);
    (t && "ask" !== t.dataset.t && t.remove(), infBoard(e, "m"), infLbBtn(!0));
  },
  infPg: (e) => {
    const t = $("#infd .infpg");
    t && t.scrollTo({ left: +e * t.clientWidth, behavior: "smooth" });
  },
  infTab: (e) => {
    const [t, a] = e.split(":");
    infBoard(t, a);
  },
  infX: () => {
    gfInfOut($("#infd"));
  },
  infSh: (e) => {
    if (!/^[pfn]$/.test(e)) return;
    try {
      (st.set("inf:sh", e), socMine());
    } catch (e) {}
    try {
      infLbSync();
    } catch (e) {}
    const t = $("#infd");
    if (t)
      if ("ask" === t.dataset.t) {
        const e = t.dataset.pg;
        (t.remove(), e && act.infGo(e));
      } else infBoard(t.dataset.g, t.dataset.t);
  },
  infSet: (e) => {
    if (/^[pfn]$/.test(e)) {
      try {
        (st.set("inf:sh", e), socMine());
      } catch (e) {}
      try {
        infLbSync();
      } catch (e) {}
      prefScreen();
    }
  },
});
const infDone = (e) => {
  let t = 0;
  try {
    for (let a = 0, N = nl(e) >= 1e9 ? lvMA(e) : nl(e); a < N; a++) st.get(ckey(e) + ":" + a, !1) && t++;
  } catch (e) {}
  return t;
};
const infOk = (e) => UNL() || "blocs" === e || "planetes" === e || infDone(e) >= 10;
function infCard(e) {
  if ("caches" === e) return "";
  const t = infBest(e);
  return infOk(e)
    ? `<section class="rc plmode" data-g="∞"><div class="rc-t"><small>Mode infini</small><b>Sans fin</b><span>${"planetes" === e ? "Avec le mode choisi ci-dessus. " : ""}${t ? "Record : " + t + " pts" : "Pas encore de record"}</span></div><div class="infbt"><button class="btn" data-a="infGo" data-v="${e}">Jouer</button><button class="btn alt" data-a="infBd" data-v="${e}">${IC_LB}Classement</button></div></section>`
    : `<section class="rc plmode" data-g="🔒"><div class="rc-t"><small>Mode infini</small><b>Verrouillé</b><span>Termine 10 niveaux pour le débloquer (${infDone(e)} / 10).</span></div></section>`;
}
