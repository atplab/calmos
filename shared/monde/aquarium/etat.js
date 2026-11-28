const FILT = 3456e5;
const WAT = 6048e5;
const aqMt = (e, t = Date.now()) => {
  const a = Math.min(e.fc, t) + FILT - t,
    s = Math.min(e.wc, t) + WAT - t;
  return { f: a, w: s, late: a <= 0 || s <= 0 };
};
function aqSave(e) {
  ((e.at = Date.now()), st.set("aq", e));
  try {
    SO.col && SO.got && SO.can && socLater();
  } catch (e) {}
}
const FNM = [
  "Bulle",
  "Nacre",
  "Écume",
  "Perle",
  "Lune",
  "Brume",
  "Coquille",
  "Marée",
  "Opale",
  "Onde",
  "Étoile",
  "Flocon",
  "Givre",
  "Lagune",
  "Corail",
  "Azur",
  "Saphir",
  "Plume",
  "Nuage",
  "Rosée",
  "Velours",
  "Ambre",
  "Cannelle",
  "Pépin",
  "Noisette",
  "Biscotte",
  "Mochi",
  "Praline",
  "Câlin",
  "Douceur",
  "Pâquerette",
  "Dragée",
  "Sirop",
  "Mirabelle",
  "Clémentine",
  "Violette",
  "Cerise",
  "Myrtille",
  "Châtaigne",
  "Réglisse",
  "Nougat",
  "Caramel",
  "Zéphyr",
  "Aurore",
  "Galet",
  "Sable",
  "Mousse",
  "Pistache",
];
const aqClN = (e) =>
  String(null == e ? "" : e)
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 16);
function aqNames(e) {
  const t = {},
    a = new Set();
  return (
    FISH.forEach((s) => {
      const n = e.f[s.id],
        o = n && aqClN(n.n);
      o && ((t[s.id] = o), a.add(o.toLowerCase()));
    }),
    FISH.forEach((s) => {
      if (!e.f[s.id] || t[s.id]) return;
      let n = hs(s.id) % FNM.length,
        o = 0;
      for (; a.has(FNM[n].toLowerCase()) && o++ < FNM.length;) n = (n + 1) % FNM.length;
      ((t[s.id] = FNM[n]), a.add(FNM[n].toLowerCase()));
    }),
    t
  );
}
function aqRnd(e, t) {
  const a = new Set(Object.values(aqNames(e)).map((e) => e.toLowerCase()));
  t && a.add(String(t).toLowerCase());
  const s = FNM.filter((e) => !a.has(e.toLowerCase())),
    n = s.length ? s : FNM;
  return n[Math.floor(Math.random() * n.length)];
}
const aqOn = (e) => FISH.filter((t) => e.f[t.id] && e.f[t.id].on);
const aqHg = (e, t = Date.now()) => (aqMt(e, t).late ? [] : aqOn(e).filter((a) => t - e.f[a.id].t >= HR));
const aqM = (e) => 1e3 + DECO.reduce((t, a) => t + (e.d && 1 === e.d[a.id] ? a.p : 0), 0);
const aqGain = (e, t) => {
  let a = Math.min(999, Math.max(0, +e.r || 0));
  const s = aqM(e);
  return {
    g: t.map((e) => {
      a += fv(e) * s;
      const t = Math.floor(a / 1e3);
      return ((a -= 1e3 * t), t);
    }),
    r: a,
  };
};
const frN = (e) => String(Math.round(1e3 * e) / 1e3).replace(".", ",");
const aqHungry = () => aqHg(aqRead()).length;
const aqAlert = () => {
  const e = aqRead(),
    t = Date.now();
  return aqHg(e, t).length + (aqMt(e, t).late && aqOn(e).length ? 1 : 0);
};
const aqLateMsg = (e, t) => {
  const a = aqMt(e, t);
  return (
    (a.f <= 0 && a.w <= 0
      ? "Nettoie le filtre et change l’eau"
      : a.f <= 0
        ? "Nettoie le filtre"
        : "Change l’eau") + " : sans entretien, les poissons ne donnent plus de bulles."
  );
};
let aqBusy = 0;
const aqLv = (e, t = Date.now()) => {
  const a = aqMt(e, t),
    s = 1 - a.w / WAT;
  return {
    dt: Math.max(0, Math.min(1, 1 - a.f / FILT)),
    gr: a.w <= 0 ? 1 : Math.max(0, Math.min(1, (s - 0.6) / 0.4)),
    late: a.late,
  };
};
