// « Tes derniers jeux » (page Jeux) : carrousel des 10 derniers jeux ouverts, à la place de la carte « Dernière partie ».
// Sauvegarde locale seulement (clé rj, jamais envoyée en ligne) : [{ g, lv, done }], le plus récent d’abord.
// Une tuile ouvre le lobby du jeu (act.open) ; le bouton ▶ reprend la partie en cours ou lance le niveau suivant.
// Le fond de chaque tuile est une petite scène du jeu (shared/ui/scenes-jeux.js).
const RJN = 10;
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
/* niveau affiché et action du bouton ▶ pour une entrée */
function rjInfo(e) {
  const g = e.g;
  if (void 0 === e.lv || "quiz" === g) {
    const t = "galac" === g ? st.get("gf:lv", 0) : "neige" === g ? st.get("nb:lv", 0) : 0;
    return { t: t ? "Niv. " + (t | 0) : "", go: null };
  }
  const s = isX(g, e.lv),
    m = s ? nl(g) + xnl(g) : nl(g),
    n = e.done && e.lv < m - 1,
    t = s ? "Fêtes " + (xn(g, e.lv) + (n ? 1 : 0)) : "Niv. " + (e.lv + 1 + (n ? 1 : 0));
  if (s !== sxOn()) return { t, go: null };
  if (n) return { t, go: "next" };
  const k = "p:" + ("sudoku" === g && "function" == typeof sdBW && sdBW() ? "sudoku_nb" : g) + ":" + e.lv;
  return { t, go: !e.done && st.get(k, null) ? "res" : null };
}
function recentCards() {
  let e;
  try {
    e = rjList().filter((t) => !("function" == typeof gHid && gHid(t.g)));
  } catch (x) {
    return "";
  }
  if (!e.length) return "";
  const tl = e
    .map((t, i) => {
      const a = ALL.find((x) => x.id === t.g),
        f = rjInfo(t);
      return `<div class="rjw${0 === i ? " rj1" : ""}" role="listitem"><button class="rjt" data-a="open" data-v="${a.id}" style="--a:${a.a};--b:${a.b}" aria-label="${a.n}${f.t ? ", " + f.t : ""} : ouvrir le jeu"><span class="rji">${gScene(a.id, "rj" + i)}</span><span class="rjl">${gSv(a)}</span><b>${a.n}</b>${f.t ? `<span class="rjp">${f.t}</span>` : ""}</button>${f.go ? `<button class="rjg" data-a="rjp" data-v="${a.id}" aria-label="${"next" === f.go ? "Niveau suivant" : "Reprendre"} : ${a.n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg></button>` : ""}</div>`;
    })
    .join("");
  return `<h2 class="s rjh"><span>Tes derniers jeux</span></h2><div class="rjs" role="list">${tl}</div>`;
}
act.rjp = (g) => {
  const e = rjList().find((t) => t.g === g);
  if (!e) return;
  const f = rjInfo(e);
  if ("next" === f.go) return start(g, !1, e.lv + 1);
  if ("res" === f.go) {
    const k = "p:" + ("sudoku" === g && "function" == typeof sdBW && sdBW() ? "sudoku_nb" : g) + ":" + e.lv;
    return start(g, !1, e.lv, st.get(k, null));
  }
  act.open(g);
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
