// « Tes derniers jeux » (page Jeux) : carrousel des 6 derniers jeux ouverts, à la place de la carte « Dernière partie ».
// Sauvegarde locale seulement (clé rj, jamais envoyée en ligne) : [{ g, lv, done }], le plus récent d’abord.
// Une tuile ouvre le lobby du jeu (act.open) ; le bouton ▶ reprend la partie en cours ou lance le niveau suivant.
// Le fond de chaque tuile est une petite scène du jeu (shared/ui/scenes-jeux.js).
const RJN = 6;
function rjList() {
  let e = st.get("rj", null);
  if (!Array.isArray(e)) {
    /* première fois : on part de l’ancienne « dernière partie » */
    const t = st.get("last", null);
    e = t && !t.daily && t.g && "melange" !== t.g ? [{ g: t.g, lv: t.lv | 0, done: t.done ? 1 : 0 }] : [];
    st.set("rj", e);
  }
  return e.filter((t) => t && ALL.some((a) => a.id === t.g));
}
function rjAdd(g, lv, done) {
  try {
    if (!g || "melange" === g || !ALL.some((a) => a.id === g)) return;
    const e = rjList(),
      o = e.find((t) => t.g === g) || { g },
      n = { g };
    if (void 0 !== lv && e[0] && e[0].g === g && e[0].lv === (lv | 0) && (e[0].done | 0) === (done ? 1 : 0)) return;
    void 0 !== lv ? ((n.lv = lv | 0), (n.done = done ? 1 : 0)) : void 0 !== o.lv && ((n.lv = o.lv), (n.done = o.done | 0));
    st.set("rj", [n, ...e.filter((t) => t.g !== g)].slice(0, RJN));
  } catch (x) {}
}
/* niveau affiché et action du bouton ▶ : res = reprendre, next = niveau suivant, lv = refaire ce niveau, new = jouer depuis le lobby */
function rjInfo(e) {
  const g = e.g;
  if (void 0 === e.lv || "quiz" === g) return { t: rjNiv(g), go: "new" };
  const s = isX(g, e.lv),
    m = s ? nl(g) + xnl(g) : nl(g),
    n = e.done && e.lv < m - 1,
    t = s ? "Fêtes " + (xn(g, e.lv) + (n ? 1 : 0)) : rjNiv(g) || "Niv. " + (e.lv + 1 + (n ? 1 : 0));
  if (s !== sxOn()) return { t, go: "new" };
  if (n) return { t, go: "next" };
  if (e.done) return { t, go: "new" };
  return { t, go: st.get(rjKey(g, e.lv), null) ? "res" : "lv" };
}
/* niveau où le joueur est rendu, calculé comme dans le salon du jeu (premier niveau ni fini ni passé) */
function rjNiv(g) {
  try {
    if ("galac" === g || "neige" === g) {
      const t = st.get("galac" === g ? "gf:lv" : "nb:lv", 0) | 0;
      return t ? "Niv. " + t : "";
    }
    if ("quiz" === g || RJGO[g] || RJLOB.includes(g)) return "";
    const A = "sudoku" === g && sdBW() ? lvMA(g) : "sudoku" === g && sdMo() ? sdMA() : INF1[g] ? lvMA(g) : nl(g),
      k = ckey(g),
      f = (t) => st.get(k + ":" + t, !1),
      p = (t) => !f(t) && st.get("k:" + k.slice(2) + ":" + t, !1);
    let o = -1, i = -1;
    for (let t = 0; t < A && o < 0; t++) f(t) || (p(t) ? i < 0 && (i = t) : (o = t));
    return "Niv. " + ((o >= 0 ? o : i >= 0 ? i : A - 1) + 1);
  } catch (x) {
    return "";
  }
}
const rjKey = (g, lv) => "p:" + ("sudoku" === g && "function" == typeof sdBW && sdBW() ? "sudoku_nb" : g) + ":" + lv;
/* bouton « Jouer » principal du lobby de chaque jeu (sinon : celui des niveaux) */
const RJGO = {
  galac: '[data-a="gfStory"]',
  neige: '[data-a="nbGo"],[data-a="nbCl"]',
  chess: '[data-a="chStart"]',
  draughts: '[data-a="dmStart"]',
  hoho: '[data-a="unGo"]',
  solitaire: '[data-a="soGo"]',
  medit: '[data-a="znBGo"],[data-a="znGo"]',
  billard: '[data-a="biGo"][data-v^="ai:"]',
  carcache: '[data-a="ccFree"]',
  canal: '[data-a="cnlGo"]',
};
const RJLOB = ["quiz", "peche", "wordle", "scrabble", "ricochets", "airhockey", "colorie"];
function rjNew(g) {
  act.open(g);
  if (RJLOB.includes(g)) return;
  const sel = RJGO[g] || '.rc-go[data-a="play"]',
    essai = (k) =>
      setTimeout(() => {
        const b = [...document.querySelectorAll("#app " + sel.split(",").join(",#app "))].find((x) => !x.disabled && x.offsetParent);
        b ? b.click() : k && essai(0);
      }, k ? 60 : 320);
  essai(1);
}
function recentCards() {
  let e;
  try {
    e = rjList().filter((t) => !("function" == typeof gHid && gHid(t.g))).slice(0, RJN);
  } catch (x) {
    return "";
  }
  if (!e.length) return "";
  const tl = e
    .map((t, i) => {
      const a = ALL.find((x) => x.id === t.g),
        f = rjInfo(t);
      return `<div class="rjw${0 === i ? " rj1" : ""}" role="listitem" style="--a:${a.a};--b:${a.b}"><button class="rjt" data-a="open" data-v="${a.id}" aria-label="${a.n}${f.t ? ", " + f.t : ""} : ouvrir le jeu"><span class="rji">${gScene(a.id, "rj" + i)}</span><b>${a.n}</b>${f.t ? `<span class="rjp">${f.t}</span>` : ""}</button><button class="rjg" data-a="rjp" data-v="${a.id}" aria-label="${"res" === f.go ? "Reprendre" : "next" === f.go ? "Niveau suivant" : "Jouer"} : ${a.n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4c0 .8.9 1.3 1.6.9l9.6-6.2c.6-.4.6-1.4 0-1.8L10.1 4.9c-.7-.4-1.6.1-1.6.9z"/></svg></button></div>`;
    })
    .join("");
  let mp = [];
  try {
    mp = window.mpList ? mpList() : [];
  } catch (x) {}
  const me = mp.filter((t) => t.me).length,
    on = "m" === rjTab,
    E = (t) => ("function" == typeof esc ? esc(t) : String(t)),
    tab = (v, a, h) =>
      `<button class="rjtb" role="tab" id="rjtb-${v}" aria-selected="${a}" aria-controls="rjpn" data-a="rjTab" data-v="${v}">${h}</button>`,
    pn = on
      ? mp.length
        ? `<div class="mpl rjmp">${mp.map((t) => `<button data-a="mpGo" data-v="${t.g}"><i>${t.ic}</i><span><b>${E(t.n)}</b><small>${E(t.w)}</small></span><em class="${t.me ? "" : "w"}">${t.me ? "À toi" : "En attente"}</em></button>`).join("")}</div>`
        : '<p class="rjmp0">Aucune partie avec tes amis en ce moment. Lance une partie de Motuiles, d’Échecs ou de HoHo pour la retrouver ici.</p>'
      : `<div class="rjs" role="list">${tl}</div>`;
  return `<section class="rjsec"><div class="rjtabs" role="tablist" aria-label="Tes jeux">${tab("r", !on, "Tes derniers jeux")}${tab("m", on, `En cours${me ? ` <b>${me}</b>` : ""}`)}</div><div id="rjpn" role="tabpanel" aria-labelledby="rjtb-${on ? "m" : "r"}">${pn}</div></section>`;
}
/* onglets « Tes derniers jeux » / « En cours » : l'onglet choisi reste le même jusqu'à la fermeture de l'app */
let rjTab = "r";
act.rjTab = (v) => {
  rjTab = "m" === v ? "m" : "r";
  const s = document.querySelector(".rjsec");
  if (s) {
    s.outerHTML = recentCards();
    const b = document.getElementById("rjtb-" + rjTab);
    b && b.focus({ preventScroll: !0 });
  }
};
act.rjp = (g) => {
  const e = rjList().find((t) => t.g === g);
  if (!e) return rjNew(g);
  const f = rjInfo(e);
  return "next" === f.go
    ? start(g, !1, e.lv + 1)
    : "res" === f.go
      ? start(g, !1, e.lv, st.get(rjKey(g, e.lv), null))
      : "lv" === f.go
        ? start(g, !1, e.lv)
        : rjNew(g);
};
/* ouvrir un jeu le place en tête de la liste */
(() => {
  const o = act.open;
  act.open = function (e) {
    try {
      "string" == typeof e && !("function" == typeof gHid && gHid(e)) && !("function" == typeof gLock && gLock(e) && !sxOn()) && rjAdd(e);
    } catch (x) {}
    return o.apply(this, arguments);
  };
})();
