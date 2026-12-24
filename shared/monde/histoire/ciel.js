const skRGB = (e) => [1, 3, 5].map((t) => parseInt(e.slice(t, t + 2), 16));
const skHEX = (e) =>
  "#" +
  e
    .map((e) =>
      Math.max(0, Math.min(255, Math.round(e)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
const skS2L = (e) => ((e /= 255) <= 0.04045 ? e / 12.92 : Math.pow((e + 0.055) / 1.055, 2.4));
const skL2S = (e) => 255 * (e <= 0.0031308 ? 12.92 * e : 1.055 * Math.pow(e, 1 / 2.4) - 0.055);
function skDark(e) {
  const [t, a, s] = e.map(skS2L),
    n = Math.cbrt(0.4122214708 * t + 0.5363325363 * a + 0.0514459929 * s),
    o = Math.cbrt(0.2119034982 * t + 0.6806995451 * a + 0.1073969566 * s),
    i = Math.cbrt(0.0883024619 * t + 0.2817188376 * a + 0.6299787005 * s),
    r = 0.2104542553 * n + 0.793617785 * o - 0.0040720468 * i,
    l = 1.9779984951 * n - 2.428592205 * o + 0.4505937099 * i,
    c = 0.0259040371 * n + 0.7827717662 * o - 0.808675766 * i,
    d = Math.atan2(c, l),
    f = r - 0.19;
  let u = Math.max(0.06, Math.min(0.105, 3 * Math.hypot(l, c)));
  for (let e = 0; e < 60; e++) {
    const e = u * Math.cos(d),
      t = u * Math.sin(d),
      a = Math.pow(f + 0.3963377774 * e + 0.2158037573 * t, 3),
      s = Math.pow(f - 0.1055613458 * e - 0.0638541728 * t, 3),
      n = Math.pow(f - 0.0894841775 * e - 1.291485548 * t, 3),
      o = [
        4.0767416621 * a - 3.3077115913 * s + 0.2309699292 * n,
        -1.2684380046 * a + 2.6097574011 * s - 0.3413193965 * n,
        -0.0041960863 * a - 0.7034186147 * s + 1.707614701 * n,
      ];
    if (o.every((e) => e >= -0.001 && e <= 1.001)) return o.map(skL2S);
    u *= 0.95;
  }
  return e;
}
const XSKY = [
  ["#f1f4fb", "#e4ebf7"],
  ["#eef3fb", "#e0e9f6"],
  ["#ecf3fa", "#dce8f4"],
  ["#eaf2f9", "#d9e6f2"],
  ["#ebf0fa", "#dbe2f5"],
  ["#edeffa", "#dedff5"],
  ["#efeefa", "#e1ddf3"],
  ["#f0eff9", "#e2dff2"],
  ["#eef0fa", "#dde1f4"],
  ["#f1f1f9", "#e1e3f4"],
  ["#f5f2f7", "#e4e6f5"],
];
/* Encre de jour des textes posés sur le ciel : les derniers chapitres ont un ciel plus foncé, il faut une encre plus foncée
   pour rester lisible (4,5 au moins, --iko = onglets pas choisis). */
const skLum = (c) => 0.2126 * skS2L(c[0]) + 0.7152 * skS2L(c[1]) + 0.0722 * skS2L(c[2]);
const skEncre = (fonds, encres, op) => {
  const lit = (e) =>
    Math.min(
      ...fonds.map((f) => {
        const L = skLum(f),
          M = skLum(skRGB(e).map((x, i) => x * op + f[i] * (1 - op)));
        return (Math.max(L, M) + 0.05) / (Math.min(L, M) + 0.05);
      }),
    );
  return encres.find((e) => lit(e) >= 4.5) || encres[encres.length - 1];
};
let SKC = -1;
function skyChap(e) {
  let t = 0,
    a = !1,
    s = 0;
  try {
    const e = styRead();
    ((t = 0 | e.p), (s = 0 | e.xp), (a = sxOn()));
  } catch (e) {}
  const n = Math.min(XSKY.length - 1, Math.floor((30 * s) / XN()) >> 1),
    o = a ? -10 - n : sCh(t);
  if (o === SKC) return;
  SKC = o;
  const i = SKD.length - 1,
    r = skRGB(a ? XSKY[n][0] : SKD[Math.min(o + 1, i)]),
    l = skRGB(a ? XSKY[n][1] : SKD[o]),
    c = document.body,
    f = Math.min(skLum(r), skLum(l)) < 0.42,
    d = {
      "--sk-t": skHEX(r),
      "--sk-b": skHEX(l),
      "--dk-t": skHEX(skDark(r)),
      "--dk-b": skHEX(skDark(l)),
      "--iko": f ? "0.95" : "0.78",
      "--ikd": skEncre([r, l], ["#2c286b", "#1c1850", "#100d33", "#070518"], f ? 0.95 : 0.78),
      "--ikd2": skEncre([r, l], ["#54509c", "#3f3a86", "#2f2a72", "#1c1850", "#100d33"], 1),
    };
  e && (c.style.transition = "none");
  for (const e in d) c.style.setProperty(e, d[e]);
  e && (getComputedStyle(c).backgroundColor, (c.style.transition = ""));
}
(skyChap(!0),
  (act.delAcc = async () => {
    if (!DLA) return ((DLA = !0), othScreen());
    DLA = !1;
    let r = "err";
    try {
      r = await window.__fb.del();
    } catch (e) {}
    ("ok" === r
      ? (accOff(), st.set("sync:acc", !1), shToast("Ton compte et tes données en ligne sont supprimés."))
      : "recent" === r
        ? shToast("Pour ta sécurité, reconnecte-toi puis réessaie.")
        : shToast("Suppression impossible pour l’instant. Réessaie, ou écris-nous."),
      othScreen());
  }),
  (act.adOff = () => {
    (st.set("ads:c", !1), shToast("Consentement aux pubs retiré."), aboutScreen());
  }),
  (act.adPriv = async () => {
    const c = window.CalmosAds;
    let ok = !1;
    try {
      ok = c && c.privacyOptions && (await c.privacyOptions());
    } catch (e) {}
    ok || shToast("Aucun choix à modifier pour l’instant.");
  }),
  (act.adYes = () => {
    st.set("ads:c", !0);
    const e = document.getElementById("adc");
    (e && e.remove(), act.adWatch());
  }),
  (act.adNo = () => {
    const e = document.getElementById("adc");
    e && e.remove();
  }),
  (act.apTerms = () => {
    ((APT = !0), apR());
  }),
  (act.apTermsBack = () => {
    ((APT = !1), apR());
  }),
  (act.apSel = (e) => {
    ((APS = "calm" === e ? "calm" : "reg"), apR());
  }),
  (act.apSet = (e) => {
    st.set("app:wel2", 1);
    apMode("reg");
    const t = document.getElementById("apm");
    (t && t.remove(), playing || home());
  }),
  (act.apPref = (e) => {
    (apMode("reg"), prefScreen());
  }));
