const SKY_A = [5.5, 8];
const SKY_B = [15.75, 16.75];
const smo = (e) => (e = Math.max(0, Math.min(1, e))) * e * (3 - 2 * e);
function skyP() {
  const e = prefs().sky;
  if ("sys" !== e) return e;
  try {
    const q = matchMedia("(prefers-color-scheme: dark)"),
      l = matchMedia("(prefers-color-scheme: light)");
    if (q.matches) return "night";
    if (l.matches) return "day";
  } catch (e) {}
  const t = document.documentElement.dataset.theme;
  return "dark" === t ? "night" : "light" === t ? "day" : "auto";
}
{
  const e = () => {
    try {
      "sys" === prefs().sky && skyBody();
    } catch (e) {}
  };
  try {
    window.__mqd = matchMedia("(prefers-color-scheme: dark)");
    window.__mqd.addEventListener ? window.__mqd.addEventListener("change", e) : window.__mqd.addListener(e);
  } catch (t) {}
  try {
    (document.addEventListener("visibilitychange", e), addEventListener("focus", e), setInterval(e, 15e3));
  } catch (t) {}
  try {
    new MutationObserver(e).observe(document.documentElement, {
      attributes: !0,
      attributeFilter: ["data-theme"],
    });
  } catch (t) {}
}
function aqSky(e = Date.now()) {
  const t = new Date(e),
    a = t.getHours() + t.getMinutes() / 60 + t.getSeconds() / 3600,
    s = skyP(),
    n =
      "day" === s
        ? 1
        : "night" === s || a < SKY_A[0] || a >= SKY_B[1]
          ? 0
          : a < SKY_A[1]
            ? smo((a - SKY_A[0]) / (SKY_A[1] - SKY_A[0]))
            : a < SKY_B[0]
              ? 1
              : 1 - smo((a - SKY_B[0]) / (SKY_B[1] - SKY_B[0])),
    o = "day" === s ? 0.5 : Math.max(0, Math.min(1, (a - SKY_A[0]) / (SKY_B[1] - SKY_A[0]))),
    i = "night" === s ? 0.5 : Math.min(1, ((a - SKY_B[0] + 24) % 24) / (24 - SKY_B[0] + SKY_A[1])),
    r = (e) => 4 + 24 * (1 - Math.sin(Math.PI * e));
  return {
    h: a,
    s: n,
    ph:
      "day" === s || "night" === s ? s : n >= 0.995 ? "day" : n <= 0.005 ? "night" : a < 12 ? "dawn" : "dusk",
    sx: 8 + 84 * o,
    sy: r(o),
    mx: 8 + 84 * i,
    my: r(i),
  };
}
const aqSkyV = (e) => ({
  "--sun": e.s.toFixed(3),
  "--wm": (4 * e.s * (1 - e.s)).toFixed(3),
  "--sx": e.sx.toFixed(1),
  "--sy": e.sy.toFixed(1),
  "--mx": e.mx.toFixed(1),
  "--my": e.my.toFixed(1),
});
let GS = 1;
/* Fond des pages (--gs : 1 = jour, 0 = nuit). Entre les deux, aucun texte ne se lit bien sur un fond moyen (vidéo de Naka à
   16 h 09) : le fond reste donc clair jusqu'au moment où les textes basculent (data-tx), passe d'un coup à une nuit encore
   un peu claire, puis s'assombrit doucement. Le bassin et la carte gardent leur vrai coucher de soleil (--sun). */
const skyFond = (s) => (s >= 0.5 ? 1 : 0.4 * s).toFixed(3);
function skyBody() {
  const e = aqSky(),
    t = document.body;
  ((GS = e.s),
    t.style.setProperty("--gs", skyFond(e.s)),
    (t.dataset.sky = e.ph),
    (t.dataset.tx = e.s >= 0.5 ? "d" : "n"));
  try {
    skyChap(!window.__skI && (window.__skI = 1));
  } catch (e) {}
}
const aqSkyStyle = (e) =>
  Object.entries(aqSkyV(aqSky(e)))
    .map(([e, t]) => e + ":" + t)
    .join(";");
/* v1792 : appelé chaque seconde par aqStatus → on ne touche au style et aux attributs du bassin que si la valeur change
   (une variable posée sur #tank fait recalculer tout ce qu'il contient) */
const aqVars = (e, t, a = Date.now()) => {
  const s = aqLv(t, a),
    n = aqSky(a),
    v = (k, x) => e.style.getPropertyValue(k) !== x && e.style.setProperty(k, x),
    d = (k, x) => e.dataset[k] !== x && (e.dataset[k] = x);
  (Object.entries(aqSkyV(n)).forEach(([t, a]) => v(t, a)),
    d("ph", n.ph),
    v("--dt", s.dt.toFixed(3)),
    d("late", s.late ? "1" : "0"),
    d("dirty", s.dt > 0.01 ? "1" : "0"));
};
function aqVortex() {
  let e = "",
    t = "";
  for (let t = 0; t < 3; t++) {
    let a = "";
    for (let e = 0; e <= 44; e++) {
      const s = e / 44,
        n = 4 + 44 * s,
        o = 2.0944 * t + 9.6 * s;
      a += (e ? "L" : "M") + (50 + n * Math.cos(o)).toFixed(1) + " " + (50 + n * Math.sin(o)).toFixed(1);
    }
    e += `<path d="${a}"/>`;
  }
  for (let e = 0; e < 16; e++)
    t += `<b class="aqm-sk" style="--k:${e};--r:${10 + (e % 5) * 4}"><i style="--dl:${(0.09 * e).toFixed(2)}s"></i></b>`;
  return `<div class="aqm-vx"><div class="aqm-vs"><svg viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">${e}</svg></div>${t}</div>`;
}
function aqPlay(e) {
  const t = $("#tank");
  if (!t || wRM) return void aquaRefresh();
  const a = "w" === e ? 4400 : 2800,
    s = (e, a) =>
      setTimeout(() => {
        t.isConnected && a();
      }, e),
    n = (e, t) => e.forEach((e, a) => setTimeout(() => sfx(e, 0.5), 1e3 * (t + 0.55 * a)));
  if (((aqBusy = Date.now() + a + 150), aqPanel(), aqStatus(), chip(), "w" === e)) {
    const e = document.createElement("div");
    ((e.className = "aqm-air go"),
      t.insertBefore(e, t.firstChild),
      t.classList.add("aqm-dr"),
      n([392, 330, 262], 0),
      n([330, 440, 587], 2.2),
      s(700, () => t.classList.add("aqm-dry")),
      s(1900, () => {
        ((t.style.transition = "none"), aqVars(t, aqRead()), t.offsetWidth, (t.style.transition = ""));
      }),
      s(2500, () => t.classList.remove("aqm-dry")),
      s(a, () => {
        (e.remove(), t.classList.remove("aqm-dr"));
      }));
  } else
    (t.insertAdjacentHTML("beforeend", aqVortex()),
      aqVars(t, aqRead()),
      n([294, 392, 494, 659], 0),
      s(a, () => t.querySelector(".aqm-vx") && t.querySelector(".aqm-vx").remove()));
  s(a + 150, () => {
    ((aqBusy = 0), aqStatus());
  });
}
