function hub(e) {
  const t = (e) => ("ana" === e ? "mots" : e),
    a = app.dataset.hub || "",
    s = !!a && t(a) === t(e) && !!app.querySelector(".story.pt-" + a),
    n = ".story *,.opts>.rc *",
    o = (e) => (e.getAttribute("class") || "").replace(/\bchg\b/, "").trim(),
    i = (e) => (e.children.length ? null : e.textContent);
  let r = null;
  (s && (r = [...app.querySelectorAll(n)].map((e) => [e.tagName, o(e), i(e)])),
    (app.dataset.hub = e),
    app.classList.toggle("hsw", s));
  try {
    const e = ALL.find((e) => "caches" === e.id);
    e && (e.nox = caOn());
  } catch (e) {}
  const l = hub0(e);
  return (
    r &&
      [...app.querySelectorAll(n)].forEach((e, t) => {
        const a = r[t];
        !a || a[0] !== e.tagName || (a[1] === o(e) && a[2] === i(e)) || e.classList.add("chg");
      }),
    l
  );
}
function hub0(e) {
  if ("quiz" === e) return qzSalon();
  if ("ana" === e && !anaOn()) return hub("mots");
  ((cur = e), nv("games"), theme(e));
  const t = ALL.find((t) => t.id === e),
    a = nl(e),
    A = "sudoku" === e && sdBW() ? lvMA(e) : "sudoku" === e && sdMo() ? sdMA() : INF1[e] ? lvMA(e) : a,
    s = (st.get(dkey(e), !1), (t) => st.get(ckey(e) + ":" + t, !1)),
    n = (t) => !s(t) && st.get("k:" + ckey(e).slice(2) + ":" + t, !1),
    o = [...Array(A).keys()].findIndex((e) => !s(e) && !n(e)),
    i = [...Array(A).keys()].findIndex(n),
    r = [...Array(A).keys()].filter(n).length,
    l = o >= 0 ? o : i >= 0 ? i : a - 1,
    c = [...Array(A).keys()].filter((t) => st.get(ckey(e) + ":" + t, !1)).length,
    d = !1,
    X = sxOn() && !t.soon && !t.nox && !("sudoku" === e && sdBW()),
    f = (t) => st.get(ckey(e) + ":" + (a + t), !1),
    u = (t) => !f(t) && st.get("k:" + ckey(e).slice(2) + ":" + (a + t), !1),
    h = [...Array(xnl(e)).keys()].findIndex((e) => !f(e) && !u(e)),
    p = [...Array(xnl(e)).keys()].filter(f).length,
    m = [...Array(xnl(e)).keys()].findIndex(u),
    b = h >= 0 ? h : m >= 0 ? m : xnl(e) - 1,
    g = p + [...Array(xnl(e)).keys()].filter(u).length;
  app.innerHTML =
    `<div class="top stk">${bk("home")}<div class="chip">🫧 ${FLX()}</div></div><details class="glass story pt-${e} gdet"${!1 !== window.GDO ? " open" : ""}><summary><i>${gSv(t)}</i><h2>${"ana" === e || "mots" === e ? "Jeu de mots" : t.t}</h2><span class="gdc" aria-hidden="true"></span></summary><p>${"ana" === e ? ALL.find((e) => "mots" === e.id).s : t.s}</p></details>` +
    (t.soon
      ? '<p class="note">Ce jeu arrive dans la prochaine version de la maquette.</p>'
      : X
        ? `<div class="opts"><section class="rc xm" data-g="✦"><div class="rc-ic">${gSv(t)}</div><div class="rc-t"><small>Spécial Noël</small><b>Niveaux de fêtes</b><span>${p} / ${xnl(e)} terminés · tous rejouables</span></div><button class="rc-go" data-a="play" data-v="${a + (p >= xnl(e) ? 0 : b)}">${p >= xnl(e) ? "Rejouer" : g ? "Continuer" : "Commencer"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>${"sudoku" === e ? sdSeg() : ""}${"maze" === e ? mzSeg() : ""}</section><div class="dd xm open pt-${e}"><div class="dd-l" id="lvl"><div class="dd-i"><div class="lvg">${Array.from({ length: xnl(e) }, (e, t) => `<button class="lv ${f(t) ? "d" : t === b ? "nx" : "far"}" data-a="play" data-v="${a + t}" aria-label="Fêtes ${t + 1}${f(t) ? ", terminé" : ""}">${t + 1}</button>`).join("")}</div></div></div></div></div>`
        : `<div class="opts">${d && p < 10 ? `<section class="rc xm" data-g="✦"><div class="rc-ic">✦</div><div class="rc-t"><small>Spécial Noël</small><b>${h < 0 && m < 0 ? "Rejouer Fêtes 10" : "Fêtes " + (b + 1) + (h < 0 ? " (passé)" : "")}</b><span>${p} / 10 terminés</span></div><button class="rc-go" data-a="play" data-v="${a + b}" title="Jusqu’au 11 janvier">${h < 0 && m < 0 ? "Rejouer" : g ? "Continuer" : "Commencer"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></section>` : ""}<section class="rc rcx pt-${e}${"cuisine" === e ? " kzc" + ("arc" === st.get("kz:mode", "") ? " kzarc" : "") : ""}" data-g="${t.ic}"><div class="rc-ic">${gSv(t)}</div><div class="rc-t"><small>${c ? "Continuer" : "Commencer"}</small><b>${o >= 0 ? "Niveau " + (o + 1) : i >= 0 ? "Niveau " + (i + 1) + " (passé)" : "Rejouer le niveau " + A}</b><span>${("sudoku" === e && sdInf()) || INF1[e] ? (c ? c + " niveau" + (c > 1 ? "x" : "") + " terminé" + (c > 1 ? "s" : "") : "Aucun niveau terminé") : o >= 0 ? c + " sur " + a + " terminés" + (r ? " · " + r + " passé" + (r > 1 ? "s" : "") : "") : i >= 0 ? "Un niveau passé t’attend" : "Tous les niveaux sont terminés"}</span></div><button class="rc-go" data-a="play" data-v="${l}">Jouer<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>${INFN[e] || "mots" === e || "ana" === e ? infArea(e) : ""}${"sudoku" === e ? sdSeg() : ""}${"maze" === e ? mzSeg() : ""}${UNL() && (("sudoku" === e && sdInf()) || INF1[e]) ? '<div class="golv"><label>Aller au niveau <input id="golv" type="number" min="1" inputmode="numeric" placeholder="ex. 1203"></label><button class="rc-go" data-a="goLv">Jouer</button></div>' : ""}${"cuisine" === e ? kzModeArea() : ""}<div class="dd pt-${e}${lvOpen ? " open" : ""}"${("sudoku" === e && sdInf()) || INF1[e] ? ' style="display:none"' : ""}><button class="dd-h" data-a="dd" aria-expanded="${lvOpen}" aria-controls="lvl"><span><b>Choisir un niveau</b><small>${c} / ${a} terminés</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="dd-l" id="lvl"><div class="dd-i"><div class="lvg">${Array.from(
            { length: A },
            (e, t) => {
              const a = s(t),
                i = n(t);
              return `<button class="lv ${a ? "d" : i ? "sk" : t === o ? "nx" : "far"}" data-a="play" data-v="${t}" aria-label="Niveau ${t + 1}${a ? ", terminé" : i ? ", passé, à refaire pour les bulles" : ""}">${t + 1}</button>`;
            },
          ).join(
            "",
          )}</div></div></div></div></section>${"sudoku" === e && !sdBW() ? sdAlbum() : ""}${"demenage" === e ? '<section class="rc" data-g="📖"><div class="rc-ic">📖</div><div class="rc-t"><small>Le livre</small><b>Revoir l’histoire</b><span>Les pages que tu as déjà écrites</span></div><button class="rc-go" data-a="dbook">Ouvrir<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></section>' : ""}${d && p >= 10 ? `<section class="rc xm" data-g="✦"><div class="rc-ic">✦</div><div class="rc-t"><small>Spécial Noël</small><b>${h < 0 && m < 0 ? "Rejouer Fêtes 10" : "Fêtes " + (b + 1) + (h < 0 ? " (passé)" : "")}</b><span>${p} / 10 terminés</span></div><button class="rc-go" data-a="play" data-v="${a + b}" title="Jusqu’au 11 janvier">${h < 0 && m < 0 ? "Rejouer" : g ? "Continuer" : "Commencer"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></section>` : ""}</div>`);
}
