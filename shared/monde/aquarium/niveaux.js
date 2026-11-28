setInterval(aqLit, 140);
const AQT = [
  [830, 530],
  [2150, 1200],
];
const AQR3 = [5, 10];
const aqWinter = () => UNL() || Date.now() >= new Date(2027, 0, 10).getTime();
const aqFC = (e) =>
  e.lk || e.ev ? "ev" : ["hippo", "raie", "tortue", "meduse", "raieaur"].includes(e.id) ? "mar" : "fish";
const AQFG = [
  ["fish", "Poissons"],
  ["mar", "Animaux marins"],
  ["ev", "Événements"],
];
function aqSpent(e) {
  let t = 0,
    a = 0;
  return (
    FISH.forEach((a) => {
      e && e.f && e.f[a.id] && (t += +a.p || 0);
    }),
    DECO.forEach((t) => {
      e && e.d && void 0 !== e.d[t.id] && (a += +t.p || 0);
    }),
    { f: t, d: a }
  );
}
function aqTier(e) {
  if (UNL()) return 3;
  const t = aqSpent(e);
  let a = 1;
  for (const [e, s] of AQT) {
    if (!(t.f >= e && t.d >= s)) break;
    a++;
  }
  return a;
}
function aqNeed(e, t) {
  if (!e || UNL() || e.lk) return 0;
  if ("f" === t) {
    if (["hippo", "discus", "raie", "lune", "tortue", "hockey", "gardien"].includes(e.id)) return 2;
    if ("royal" === e.id) return 3;
    if ("meduse" === e.id) return Date.now() < new Date(2026, 10, 16).getTime() ? 0 : 3;
  }
  return 0;
}
const aqTL = (e, t, a) => {
  const s = aqNeed(e, t);
  return s && aqTier(a || aqRead()) < s ? s : 0;
};
const aqHid = (e, t, a) =>
  "d" === t && (("winter" === e.g && !aqWinter()) || e.ch) && void 0 === (a || aqRead()).d[e.id];
function aqRewards(e) {
  const t = aqSpent(e),
    a = e.lr || {};
  let s = 0,
    n = !1;
  if (
    ([
      [0, 0, t.f],
      [0, 1, t.d],
      [1, 0, t.f],
      [1, 1, t.d],
    ].forEach(([e, t, o]) => {
      const i = e ? AQT[e - 1][t] : 0,
        r = AQT[e][t];
      [1, 2].forEach((l) => {
        const c = e + "" + t + l;
        !a[c] && o >= i + ((r - i) * l) / 3 && ((a[c] = 1), (n = !0), UNL() || (s += AQR3[l - 1]));
      });
    }),
    n)
  ) {
    const t = e.lt || 1,
      n = aqTier(e);
    if (((e.lr = a), (e.lt = n), aqSave(e), s)) {
      ((fl += s), st.set("fl", fl));
      const e = document.querySelector(".aqhd .chip");
      e && (e.textContent = "🫧 " + FLX());
    }
    if (((mt = "m-aq"), n > t))
      msg(
        "✦ Aquarium " +
          n +
          " débloqué ! De nouveaux poissons t’attendent à la boutique." +
          (s ? " +" + s + " 🫧" : ""),
      );
    else if (s) {
      const e = "✦ Palier atteint : +" + s + " 🫧";
      (msg(e),
        setTimeout(() => {
          const t = $("#m-aq");
          t && t.textContent === e && (t.textContent = "");
        }, 5e3));
    }
    (s || n > t) && (sfx(880, 0.3), setTimeout(() => sfx(1175, 0.4), 140));
  }
}
function aqLvHTML(e) {
  const t = aqTier(e),
    a = aqSpent(e),
    s = t > AQT.length,
    n = AQT[Math.min(t, AQT.length) - 1],
    o = t > 1 ? AQT[Math.min(t, AQT.length) - 2] : [0, 0],
    i = (e, t, a) => {
      const i = o[a],
        r = n[a],
        l = s ? 1 : Math.max(0, Math.min(1, (t - i) / (r - i)));
      return `<div class="aqlb"><i>${e}</i><div class="aqlt"><span style="width:${(100 * l).toFixed(1)}%"></span><em style="left:33.3%" class="${l >= 1 / 3 ? "ok" : ""}"></em><em style="left:66.6%" class="${l >= 2 / 3 ? "ok" : ""}"></em></div><small>${s ? "max" : t + " 🫧"}</small></div>`;
    };
  return `<b class="aqln">Aquarium ${Math.min(t, 3)}${s ? " · niveau max" : ""}</b>${i("🐟", a.f, 0)}${i("🪸", a.d, 1)}`;
}
const aqStatus0 = aqStatus;
