const E = [
  "🌲",
  "🌙",
  "⛄",
  "🦊",
  "🔔",
  "🕯️",
  "🧣",
  "🦉",
  "🍄",
  "🦌",
  "🧤",
  "🐻",
  "🐧",
  "🦔",
  "🍵",
  "🏔️",
  "🪵",
  "🐿️",
];
const EX = ["🎄", "⭐", "🎁", "🔔", "🕯️", "🍪", "🧦", "🦌", "🎅", "❄️", "🥂", "🎆", "🍾", "🎶", "🧸", "🕛"];
const bk = (e) => `<button class="back" data-a="back" data-v="${e}">‹ Retour</button>`;
function lastCard() {
  const e = st.get("last", null),
    t = !e || e.daily || "melange" === e.g || (!G.some((t) => t.id === e.g) && "ana" !== e.g) ? null : e,
    a = t ? ALL.find((e) => e.id === t.g) : null;
  if (!a || gHid(a.id)) return "";
  const s = isX(t.g, t.lv);
  if (s !== sxOn()) return "";
  const n = t.done && (s ? t.lv < nl(t.g) + xnl(t.g) - 1 : t.lv < nl(t.g) - 1),
    o = s ? "Fêtes " + (xn(t.g, t.lv) + (n ? 1 : 0)) : "Niveau " + (t.lv + 1 + (n ? 1 : 0)),
    i = n ? "Continuer" : t.done ? "Niveaux" : "Reprendre";
  return `<section class="rc xl pt-${a.id}" style="--a:${a.a};--b:${a.b}" data-g="${a.ic}"><div class="rc-ic">${gSv(a)}</div><div class="rc-t"><small>Dernière partie</small><b>${a.n}</b><span>${o}</span></div><button class="rc-go" data-a="resume">${i}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></section>`;
}
function xmPend(id) {
  try {
    if (!sxOn()) return !1;
    if ("galac" === id) {
      const s = st.get("gf:st", {}) || {};
      for (let i = 101; i <= 120; i++) if (!(s[i] | 0)) return !0;
      return !1;
    }
    const a = nl(id);
    for (let i = 0; i < xnl(id); i++) if (!st.get(ckey(id) + ":" + (a + i), !1)) return !0;
    return !1;
  } catch (e) {
    return !1;
  }
}
