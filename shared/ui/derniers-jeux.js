// Page Jeux : « Derniers jeux », « Favoris » et « En cours » sous trois onglets (déc. 2026).
// Derniers jeux : sauvegarde locale seulement (clé rj, jamais envoyée en ligne) : [{ g, lv, done }], le plus récent d’abord.
// Une vignette ouvre le lobby du jeu (act.open) ; le bouton ▶ reprend la partie en cours ou lance le niveau suivant (pour RJLOB,
// où l'on choisit d'abord quoi faire, il ouvre le lobby). Le fond est une petite scène du jeu (scenes-jeux.js).
const RJN = 6;
function rjList() {
  let e = st.get("rj", null);
  if (!Array.isArray(e)) {
    /* première fois : on part de l’ancienne « dernière partie » */
    const t = st.get("last", null);
    e = t && !t.daily && t.g && "melange" !== t.g ? [{ g: t.g, lv: t.lv | 0, done: t.done ? 1 : 0 }] : [];
    st.set("rj", e);
  }
  return e.filter((t) => t && "medit" !== t.g && ALL.some((a) => a.id === t.g)); // Détente n’est pas un jeu
}
function rjAdd(g, lv, done) {
  try {
    if (!g || "melange" === g || "medit" === g || !ALL.some((a) => a.id === g)) return;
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
  if (void 0 === e.lv || "quiz" === g || "demenage" === g) return { t: rjNiv(g), go: "new" };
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
    if ("matchalot" === g) return "Niv. " + Math.min(120, mlFaits().n + 1);
    if ("galac" === g || "neige" === g) {
      const t = st.get("galac" === g ? "gf:lv" : "nb:lv", 0) | 0;
      return t ? "Niv. " + t : "";
    }
    if ("quiz" === g || RJGO[g] || RJLOB.includes(g)) return "";
    const A = "sudoku" === g && sdBW() ? lvMA(g) : "sudoku" === g && sdMo() ? sdMA() : nl(g) >= 1e9 ? lvMA(g) : nl(g),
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
  solitaire: '.vzbig[data-a="soLv"],[data-a="soGo"]',
  billard: '[data-a="biGo"][data-v^="ai:"]',
  carcache: '[data-a="ccFree"]',
  canal: '[data-a="cnlGo"]',
};
const RJLOB = ["quiz", "peche", "wordle", "scrabble", "ricochets", "airhockey", "colorie", "medit", "demenage", "matchalot"];
/* les salons remplacent le bouton .rc-go du lobby par le leur : mots, réflexion, blocs, arcade */
const RJSAL = '.wlgo,.rfgo,.blf .vzbig,.arw .vzbig,.rc-go[data-a="play"]';
function rjNew(g) {
  if ("matchalot" === g && "function" == typeof mlOuvrir && !gHid(g)) return mlOuvrir({ jouer: 1 });
  act.open(g);
  if (RJLOB.includes(g)) return;
  const sel = RJGO[g] || RJSAL,
    essai = (k) =>
      setTimeout(() => {
        const b = [...document.querySelectorAll("#app " + sel.split(",").join(",#app "))].find((x) => !x.disabled && x.offsetParent);
        b ? b.click() : k && essai(0);
      }, k ? 60 : 320);
  essai(1);
}
/* une vignette : la petite scène du jeu, son nom, son niveau et ▶ (repris de la page d'avant) */
const RJPL =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4c0 .8.9 1.3 1.6.9l9.6-6.2c.6-.4.6-1.4 0-1.8L10.1 4.9c-.7-.4-1.6.1-1.6.9z"/></svg>';
function rjVig(e, i, on) {
  const g = e.g,
    a = PJ.jeu(g),
    c = PJ.estCat(g),
    n = c ? PJ.CATS[g].n : PJ.nom(g),
    v = !c && PJ.verrou(g),
    f = c || v ? { t: "", go: "" } : rjInfo(e);
  return `<div class="rjw${on ? " rj1" : ""}" role="listitem" style="--a:${a.a};--b:${a.b}"><button class="rjt" data-a="${v ? "gLk" : c ? "pjFav" : "pjO"}" data-v="${g}" aria-label="${n}${f.t ? ", " + f.t : ""} : ouvrir ${c ? "la catégorie" : "le jeu"}"><span class="rji">${PJ.scene(g, "rj" + i)}</span><b>${n}</b>${f.t ? `<span class="rjp">${f.t}</span>` : ""}</button>${c ? PJ.etoile(g, !0, n) : v ? "" : `<button class="rjg" data-a="rjp" data-v="${g}" aria-label="${"res" === f.go ? "Reprendre" : "next" === f.go ? "Niveau suivant" : "Jouer"} : ${n}">${RJPL}</button>`}</div>`;
}
function recentCards() {
  const E = (t) => ("function" == typeof esc ? esc(t) : String(t)),
    vide = (t) => `<p class="rjmp0">${t}</p>`,
    o = rjTab;
  let L = [],
    mp = [];
  try {
    L = rjList().filter((t) => !gHid(t.g)).slice(0, RJN);
  } catch (x) {}
  try {
    mp = window.mpList ? mpList() : [];
  } catch (x) {}
  rjAmis = JSON.stringify(mp);
  const me = mp.filter((t) => t.me).length;
  let pn = "";
  if ("m" === o)
    pn = mp.length
      ? `<div class="mpl rjmp">${mp.map((t) => `<button data-a="mpGo" data-v="${t.g}"><i>${t.ic}</i><span><b>${E(t.n)}</b><small>${E(t.w)}</small></span><em class="${t.me ? "" : "w"}">${t.me ? "À toi" : "En attente"}</em></button>`).join("")}</div>`
      : vide("Tes parties entre amis t’attendront ici.");
  else if ("f" === o) {
    /* favoris déjà enregistrés compris, même une catégorie ; le dernier ajouté d'abord */
    const F = favs()
        .filter((g) => PJ.jeu(g) && !gHid(g) && (!sxOn() || PJ.cat(g) || xmG(PJ.jeu(g))))
        .reverse(),
      R = rjList();
    pn = F.length
      ? `<div class="rjs" role="list">${F.map((g, i) => rjVig(R.find((t) => t.g === g) || { g }, i)).join("")}</div>`
      : vide("Appuie longtemps sur un jeu pour le retrouver ici.");
  } else
    pn = L.length
      ? `<div class="rjs" role="list">${L.map((t, i) => rjVig(t, i, !i)).join("")}</div>`
      : vide("Choisis un jeu : il t’attendra ici la prochaine fois.");
  const tab = (v, h) => `<button class="rjtb" role="tab" id="rjtb-${v}" aria-selected="${v === o}" aria-controls="rjpn" data-a="rjTab" data-v="${v}">${h}</button>`;
  /* les trois onglets vides : la section se resserre (nouveau joueur) ; dès qu'un seul est plein, la hauteur reste la même partout */
  const rien = !L.length && !mp.length && !favs().some((g) => PJ.jeu(g) && !gHid(g));
  return `<section class="rjsec${rien ? " rien" : ""}"><div class="rjtabs" role="tablist" aria-label="Tes jeux">${tab("r", "Derniers jeux")}${tab("f", "Favoris")}${tab("m", `En cours${me ? ` <b>${me}</b>` : ""}`)}</div><div id="rjpn" role="tabpanel" aria-labelledby="rjtb-${o}">${pn}</div></section>`;
}
/* l'onglet choisi reste le même jusqu'à la fermeture de l'app */
let rjTab = "r",
  rjAmis = "[]";
/* refait seulement cette section, sans perdre l'endroit où la rangée était rendue */
function rjRefaire() {
  const s = $("#app .rjsec"),
    c = s && s.querySelector(".rjs"),
    x = c ? c.scrollLeft : 0;
  if (!s) return;
  /* premier favori mis depuis un onglet encore vide : on ne s'agrandit pas sous le doigt, ce sera au prochain passage */
  const t = s.classList.contains("rien") && s.querySelector("#rjtb-" + rjTab + '[aria-selected="true"]');
  s.outerHTML = recentCards();
  t && $("#app #rjpn .rjmp0") && $("#app .rjsec").classList.add("rien");
  const n = $("#app .rjs");
  n && x && (n.scrollLeft = x);
}
/* une partie avec un ami change (elle arrive, c'est à toi, elle finit) : seule cette section se met à jour */
function rjMaj() {
  window.mpList && surAccueil() && JSON.stringify(mpList()) !== rjAmis && rjRefaire();
}
act.rjTab = (v) => {
  rjTab = "m" === v || "f" === v ? v : "r";
  const s = $("#app .rjsec");
  if (s) {
    s.outerHTML = recentCards();
    const b = document.getElementById("rjtb-" + rjTab);
    b && b.focus({ preventScroll: !0 });
  }
};
act.rjp = (g) => {
  PJ.entree = ""; // pas d'animation d'entrée de salle : on va droit à la partie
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
