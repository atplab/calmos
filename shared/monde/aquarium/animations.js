let AQS = null;
let AQG = {};
const aqLab = (e, t, a) => {
  if (window.aqGainShow) return;
  const s = e.getBoundingClientRect(),
    n = t.getBoundingClientRect(),
    o = document.createElement("span");
  ((o.className = "fp"),
    (o.textContent =
      "+" + (AQG[t.dataset.id] ?? fv(FISH.find((e) => e.id === t.dataset.id) || { p: 0 })) + " 🫧"),
    (o.style.left = n.left - s.left + n.width / 2 + "px"),
    (o.style.top = n.top - s.top + "px"),
    (o.style.animationDelay = (a || 0) + "s"),
    e.appendChild(o),
    setTimeout(() => o.remove(), 1900));
};
function aqStop() {
  AQS &&
    (cancelAnimationFrame(AQS.raf),
    AQS.P.forEach((e) => e.e.remove()),
    Object.values(AQS.F).forEach((e) => {
      ((e.el.style.transform = ""), e.el.classList.remove("rush"), e.fr && e.fr.classList.remove("x", "nom"));
    }),
    (AQS = null));
}
function aqFx(e, t) {
  const a = $("#tank");
  if (!a) return;
  const s = e.map((e) => a.querySelector('.fx[data-id="' + e + '"]')).filter(Boolean),
    n = a.getBoundingClientRect(),
    o = a.clientWidth,
    i = a.clientHeight;
  if (wRM) {
    for (let e = 0; e < 5; e++) {
      const e = document.createElement("i");
      ((e.className = "fd rm"),
        (e.style.transform =
          "translate(" + o * (0.3 + 0.4 * Math.random()) + "px," + i * (0.25 + 0.4 * Math.random()) + "px)"),
        a.appendChild(e),
        setTimeout(() => e.remove(), 3e3));
    }
    return void s.filter((a) => (t || e).includes(a.dataset.id)).forEach((e, t) => aqLab(a, e, 0.1 * t));
  }
  AQS && AQS.t !== a && aqStop();
  const r = AQS || (AQS = { t: a, P: [], F: {}, raf: 0, last: 0 }),
    l = s.length
      ? s.reduce((e, t) => {
          const a = t.getBoundingClientRect();
          return e + (a.left - n.left + a.width / 2);
        }, 0) /
        s.length /
        o
      : 0.5,
    c = Math.min(0.78, Math.max(0.22, l)),
    d = Math.min(0.3, 0.06 + 0.035 * s.length),
    f = Math.min(30, Math.max(4, 3 * s.length));
  for (let e = 0; e < f; e++) {
    const t = document.createElement("i");
    ((t.className = "fd"),
      a.appendChild(t),
      r.P.push({
        e: t,
        x: Math.max(0.04 * o, Math.min(0.96 * o, (c + (2 * Math.random() - 1) * d) * o)),
        y: -8,
        xs: 0,
        ph: 6 * Math.random(),
        wait: e * Math.min(0.11, 2 / f) + 0.3 * Math.random(),
        vy: i * (0.1 + 0.04 * Math.random()),
        state: 0,
        n: 0,
      }));
  }
  (s.forEach((a, s) => {
    const i = a.dataset.id;
    if (r.F[i]) return;
    const l = a.getBoundingClientRect(),
      c = a.querySelector(".fr"),
      d = a.querySelector(".fi"),
      f = parseFloat(getComputedStyle(a).animationDuration) || 20,
      u = Math.max(8, (0.94 * (o - l.width)) / f);
    r.F[i] = {
      el: a,
      fr: c,
      fi: d,
      px: l.left - n.left,
      py: l.top - n.top,
      fw: l.width,
      fh: l.height,
      mode: "rush",
      tg: null,
      eaten: 0,
      max: 3,
      dir: 1,
      face: 0,
      rt: 0,
      et: 0,
      lab: !(t || e).includes(i),
      fed: (t || e).includes(i),
      k: s,
      vmax: Math.max(125, Math.min(230, 9 * u)),
    };
  }),
    r.raf || (r.raf = requestAnimationFrame(aqStep)));
}
const AQW = {};
function aqWan(e, t, a, s, n) {
  const o = Math.random,
    i = e.id,
    r = AQW[i] || (AQW[i] = { n: 0 });
  if (!n && r.res) return ((r.f = e), (r.q = t), (r.k = s), r.res);
  ((r.f = e), (r.q = t), (r.k = s));
  const l = n ? ++r.n : 0,
    c = "hippo" === i || "meduse" === i,
    d = ("tortue" === i || "lune" === i || "meduse" === i || "hippo" === i ? 2.8 : 4.6) * (0.75 + 0.5 * o()),
    f = 96 - 15 * e.sz,
    u = 4 + Math.floor(5 * o()),
    h = [];
  const SA = ["raie", "raieaur", "tortue", "meduse", "hippo"].includes(i),
    Lo = SA ? -0.16 : -0.06,
    Hi = SA ? 1.16 : 1.06,
    DN = Math.max(30, 96 - 15 * e.sz),
    XL = -(2 + 15 * e.sz) / DN - 0.03,
    XR = 98 / DN + 0.03;
  let p = n ? n[0] : Lo + (Hi - Lo) * o(),
    m = n ? n[1] : 4 + 74 * o(),
    b = n ? n[2] : o();
  h.push([p, m, b]);
  for (let e = 1; e < u; e++) {
    let e = c ? p + 0.3 * (2 * o() - 1) : Lo + (Hi - Lo) * o(),
      t = c ? m + 34 * (2 * o() - 1) : 3 + 78 * o();
    (Math.abs(e - p) < 0.1 && (e += e < 0.5 ? 0.12 : -0.12),
      (p = Math.min(Hi, Math.max(Lo, e))),
      !c && o() < 0.14 && (p = o() < 0.5 ? XL : XR),
      (m = Math.min(80, Math.max(2, t))),
      (b = o()),
      h.push([p, m, b]));
  }
  const g = [0];
  for (let e = 1; e < h.length; e++) {
    const t = (h[e][0] - h[e - 1][0]) * f,
      a = 0.8 * (h[e][1] - h[e - 1][1]);
    g.push(g[e - 1] + Math.max(3.5, Math.hypot(t, a, 22 * (h[e][2] - h[e - 1][2])) / d));
  }
  const E = g[g.length - 1];
  let y = r.dir || 1,
    v = "",
    A = "";
  for (let e = 0; e < h.length; e++) {
    const t = ((g[e] / E) * 100).toFixed(2);
    if (
      ((A += `${t}%{translate:calc(var(--tx)*${h[e][0].toFixed(3)}) 0;top:${(h[e][1] + 16 * (h[e][2] - 0.5)).toFixed(1)}%;scale:${(0.78 + 0.9 * h[e][2]).toFixed(2)};--aqz:${h[e][2].toFixed(2)};animation-timing-function:ease-in-out}`),
      e < h.length - 1)
    ) {
      const a = (h[e + 1][0] - h[e][0]) * f;
      (Math.abs(a) > 1.5 && (y = a > 0 ? 1 : -1),
        (v += 0 === e ? `0%{transform:scaleX(${y})}` : `${t}%{transform:scaleX(${y})}`));
    }
  }
  ((v += `100%{transform:scaleX(${y})}`), (r.dir = y), (r.end = h[h.length - 1]));
  const S = `.tank .fx[data-id="${i}"]`,
    x = l ? "-" + l : "",
    M = n ? "0s" : -(o() * E * 0.9).toFixed(2) + "s";
  return (r.res = {
    D: +E.toFixed(2),
    dl: M,
    css: `@keyframes swx-${i}${x}{${A}}@keyframes flp-${i}${x}{${v}}${S}{animation:swx-${i}${x} ${E.toFixed(2)}s linear ${M} infinite}${S} .fi{animation:flp-${i}${x} ${E.toFixed(2)}s steps(1,end) ${M} infinite}@media(prefers-reduced-motion:reduce){${S},${S} .fi{animation:none}}`,
  });
}
document.addEventListener("animationiteration", (e) => {
  if (0 !== (e.animationName || "").indexOf("swx-") || e.target.className.indexOf("fx") < 0) return;
  const t = e.target,
    a = t.dataset.id,
    s = AQW[a],
    n = t.previousElementSibling;
  if (!s || !n || "STYLE" !== n.tagName) return;
  const E = s.end;
  E &&
    ((t.style.translate = "calc(var(--tx)*" + E[0].toFixed(3) + ") 0"),
    (t.style.top = (E[1] + 16 * (E[2] - 0.5)).toFixed(1) + "%"),
    (t.style.scale = (0.78 + 0.9 * E[2]).toFixed(2)));
  const o = aqWan(s.f, s.q, 0, s.k, s.end);
  ((n.textContent = o.css), t.style.setProperty("--d", o.D + "s"), t.style.setProperty("--dl", "0s"));
});
const aqNx = (e) => {
  const t = getComputedStyle(e),
    a = parseFloat(t.translate);
  return (parseFloat(t.left) || 0) + (a >= 0 || a < 0 ? (a / 100) * e.getBoundingClientRect().width : 0);
};
function aqDash(e) {
  if (wRM || !e || !e.isConnected || e._dsh) return;
  const t = e.getAnimations({ subtree: !0 }).filter((e) => /^(swx|flp)/.test(e.animationName)),
    a = t.find((e) => e.animationName.startsWith("swx"));
  if (!a) return;
  const s = a.effect.getComputedTiming(),
    n = +s.duration,
    o = +s.delay || 0,
    i = t.map((e) => +e.currentTime),
    r = +a.currentTime;
  if (!(n > 0 && isFinite(r))) return;
  const l = Math.floor((r - o) / n),
    c = Math.max(0, o + (l + 1) * n - r - 30),
    d = (a) => (
      t.forEach((e, t) => {
        e.currentTime = i[t] + a;
      }),
      aqNx(e)
    ),
    f = d(0),
    u = c + 0.6 * n;
  let h = -1,
    p = 0,
    m = 0;
  for (let e = 1; e <= 120; e++) {
    const t = (u * e) / 120,
      a = Math.abs(d(t) - f);
    if ((a > m && ((m = a), (p = t)), a >= 54)) {
      let a = (u * (e - 1)) / 120,
        s = t;
      for (let e = 0; e < 8; e++) {
        const e = (a + s) / 2;
        Math.abs(d(e) - f) >= 54 ? (s = e) : (a = e);
      }
      h = s;
      break;
    }
  }
  h < 0 && (h = p);
  const b = d(h);
  if (Math.abs(b - f) < 2) return void d(0);
  e._dsh = 1;
  const g = e.animate(
    [{ transform: "translateX(" + (f - b).toFixed(1) + "px)" }, { transform: "translateX(0px)" }],
    { duration: 760, easing: "cubic-bezier(.12,.8,.25,1)" },
  );
  g.onfinish = g.oncancel = () => {
    e._dsh = 0;
  };
}
const AQHK = [
  "On rate cent pour cent des tirs qu’on ne prend pas. Alors je tire, même dans l’océan.",
  "Garde la tête haute et la palette sur la glace : le reste suit.",
  "Un bon arrêt vaut un but. Un grand arrêt vaut une soirée entière.",
  "Ce n’est pas la rondelle qui fait l’équipe, c’est chaque passe qu’on se fait.",
  "Tombe, relève-toi, patine encore. C’est ça, le hockey. C’est ça, la vie.",
  "Le plus beau son du monde ? Une rondelle qui frappe le fond du filet.",
  "Respire, place-toi, fais confiance à tes réflexes : le filet est à toi.",
  "Les meilleures parties se gagnent dans le troisième tiers… et les meilleures journées aussi.",
  "Une patinoire gelée, des amis, une rondelle : l’hiver ne demande rien de plus.",
  "On ne compte pas les buts, on compte les sourires après la partie.",
];
function aqDash(e) {
  if (wRM || !e || !e.isConnected || e._dsh || e._qt) return;
  const t = e.querySelector(".fr"),
    a = e.querySelector(".fi");
  if (!a) return;
  const s = getComputedStyle(a).transform,
    n =
      ((s && "none" !== s && Math.sign(parseFloat(s.slice(s.indexOf("(") + 1)))) || 1) *
      (t && t.classList.contains("x") ? -1 : 1);
  e._dsh = 1;
  const o = e.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(" + 30 * n + "px)", offset: 0.3, easing: "ease-in-out" },
      { transform: "translateX(0)" },
    ],
    { duration: 850, easing: "ease-out" },
  );
  o.onfinish = o.oncancel = () => {
    e._dsh = 0;
  };
}
let aqQT = 0;
function aqQuoteSched() {
  (clearTimeout(aqQT),
    (aqQT = setTimeout(
      () => {
        try {
          aqQuoteGo();
        } catch (e) {}
        aqQuoteSched();
      },
      3e4 + 45e3 * Math.random(),
    )));
}
async function aqQuoteGo() {
  const e = document.querySelector("#tank");
  if (
    !e ||
    !e.isConnected ||
    document.hidden ||
    wRM ||
    e.classList.contains("ed") ||
    e.querySelector(".aqq") ||
    aqBusy > Date.now() ||
    (AQS && Object.values(AQS.F || {}).some((e) => "done" !== e.mode))
  )
    return;
  const t = [...e.querySelectorAll(".fx")].filter((e) => !e._dsh && e.querySelector(".fi svg"));
  if (!t.length) return;
  const a = t[Math.floor(Math.random() * t.length)],
    s = e.getBoundingClientRect(),
    n = a.getBoundingClientRect(),
    o = a.querySelector(".fr"),
    i = a.querySelector(".fi"),
    r = getComputedStyle(i).transform,
    l =
      ((r && "none" !== r && Math.sign(parseFloat(r.slice(r.indexOf("(") + 1)))) || 1) *
      (o && o.classList.contains("x") ? -1 : 1),
    c = Math.min(2.3, (0.3 * s.width) / n.width),
    d = s.width / 2 - (n.left - s.left + n.width / 2),
    f = 0.68 * s.height - (n.top - s.top + n.height / 2),
    u = document.createElement("div"),
    h = document.createElement("div"),
    p =
      ["hockey", "gardien"].includes(a.dataset.id) && Math.random() < 0.75
        ? AQHK[Math.floor(Math.random() * AQHK.length)]
        : window.AQCITE && AQCITE[a.dataset.id] && Math.random() < 0.7
          ? AQCITE[a.dataset.id][Math.floor(Math.random() * AQCITE[a.dataset.id].length)]
          : Q[Math.floor(Math.random() * Q.length)];
  ((u.className = "aqq"),
    (u.style.cssText = `left:${n.left - s.left}px;top:${n.top - s.top}px;width:${n.width}px;height:${n.height}px`),
    (u.innerHTML = `<div style="transform:scaleX(${l})">${a.querySelector(".fi svg").outerHTML}</div>`),
    (h.className = "aqb"),
    (h.textContent = p),
    p.length > 90 && (h.style.fontSize = "13px"));
  const m = n.height * c,
    b = 0.68 * s.height - m / 2;
  ((h.style.bottom = s.height - b + 12 + "px"),
    h.style.setProperty("--tl", l * n.width * c * 0.22 + "px"),
    e.appendChild(u),
    e.appendChild(h),
    window.AQCIT && AQCIT.orner(h, a.dataset.id),
    (a._qt = 1),
    (a.style.visibility = "hidden"));
  const g = () => e.isConnected && u.isConnected;
  try {
    if (
      (await u.animate([{ transform: "none" }, { transform: `translate(${d}px,${f}px) scale(${c})` }], {
        duration: 1100,
        easing: "cubic-bezier(.3,.8,.3,1)",
        fill: "forwards",
      }).finished,
      !g())
    )
      throw 0;
    if (
      (h.classList.add("on"),
      u.firstChild.animate([{ translate: "0 -3px" }, { translate: "0 3px" }], {
        duration: 1300,
        iterations: 1 / 0,
        direction: "alternate",
        easing: "ease-in-out",
      }),
      u.firstChild.firstChild.animate([{ scale: "1 1" }, { scale: "1.05 .96" }], {
        duration: 340,
        iterations: 14,
        direction: "alternate",
        easing: "ease-in-out",
      }),
      await new Promise((e) => setTimeout(e, 5e3)),
      !g())
    )
      throw 0;
    h.classList.remove("on");
    const t = n.left - s.left + n.width / 2,
      r = n.top - s.top + n.height / 2,
      l = u.getAnimations()[0];
    ((u.style.transform = `translate(${d}px,${f}px) scale(${c})`), l && l.cancel());
    const p = () => {
      const e = getComputedStyle(i).transform;
      return (
        ((e && "none" !== e && Math.sign(parseFloat(e.slice(e.indexOf("(") + 1)))) || 1) *
        (o && o.classList.contains("x") ? -1 : 1)
      );
    };
    await new Promise((s) => {
      const o = performance.now(),
        i = () => {
          if (!g()) return s();
          const l = Math.min(1, (performance.now() - o) / 1100),
            h = l < 0.5 ? 2 * l * l : 1 - Math.pow(-2 * l + 2, 2) / 2,
            m = a.getBoundingClientRect(),
            b = e.getBoundingClientRect(),
            E = m.left - b.left + m.width / 2 - t,
            y = m.top - b.top + m.height / 2 - r,
            v = m.width / n.width || 1,
            A = d + (E - d) * h,
            S = f + (y - f) * h,
            x = c + (v - c) * h;
          ((u.style.transform = `translate(${A}px,${S}px) scale(${x})`),
            l > 0.6 && (u.firstChild.style.transform = `scaleX(${p()})`),
            l < 1 ? requestAnimationFrame(i) : s());
        };
      requestAnimationFrame(i);
    });
  } catch (e) {}
  ((a.style.visibility = ""), (a._qt = 0), u.remove(), h.remove());
}
aqQuoteSched();
