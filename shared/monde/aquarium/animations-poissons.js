const AQMO = {
  zo_galaxie: [48.3, 25.5],
  zo_ananas: [71.6, 25.2],
  zo_urano: [75.2, 7.7],
  zo_trompette: [76.7, 14.2],
  zo_pieuvre: [43.8, 23.6],
  zo_savon: [76, 30.8],
  zo_fleurdelise: [75.2, 23.0],
  zo_dragonf: [73.5, 22.4],
  zo_bettagal: [74.3, 23.8],
  zo_regalec: [77.4, 17.6],
  zo_cachalot: [79.7, 27.7],
  zv_sapin: [75, 26.5],
  zv_rouge: [76, 27],
  zv_neon: [79, 25.5],
  zv_danio: [80, 25.5],
  zv_cardinal: [79, 25.6],
  zv_platy: [75, 27.4],
  zv_molly: [77, 27.4],
  zv_betta: [78, 25.6],
  zv_gourami: [73, 27.6],
  zv_globe: [67, 29.4],
  zv_ange: [72, 25.6],
  zv_clown: [75, 27.6],
  zv_hippo: [77, 9],
  zv_discus: [70, 26.4],
  zv_manta: [83, 25.4],
  zv_lune: [72, 28.6],
  zv_tortue: [83, 29],
  zv_hockey: [73, 25.5],
  zv_etoile: [80, 25.5],
  zv_etoile2d: [80, 25.5],
  zv_gardien: [73, 25.5],
  zv_meduse: [8, 27],
  zv_royal: [78, 25.6],
  zv_noel: [74, 25.6],
  z_neon: [77, 26],
  z_danio: [79, 25.5],
  z_cardinal: [78, 25.5],
  z_platy: [74, 27],
  z_molly: [77, 27],
  z_betta: [77, 25],
  z_gourami: [72, 27],
  z_globe: [66, 29],
  z_ange: [70, 25],
  z_clown: [74, 27],
  z_hippo: [76, 9],
  z_discus: [69, 26],
  z_manta: [83, 25],
  z_lune: [70, 28],
  z_tortue: [83, 29],
  z_hockey: [67, 25],
  z_gardien: [67, 25],
  z_meduse: [8, 27],
  z_royal: [76, 24],
  z_noel: [71, 26],
  rouge2: [73, 30],
  lumignon: [61, 30],
  std: [67, 25],
  tall: [59, 27],
  round: [65, 25],
  long: [71, 24],
  neon: [76, 25],
  danio: [78, 25],
  cardinal: [77, 25],
  betta: [76, 26],
  gourami: [70, 26],
  globe: [64, 25],
  hippo: [72, 8],
  manta: [83, 25],
  tortue: [83, 29],
  meduse: [8, 27],
  veil: [71, 24],
};
((window.aqMouth = (e, t) => {
  try {
    const a = FISH.find((t) => t.id === e.dataset.id),
      s = AQMO[a && a.sh] || AQMO.std,
      n = (e.querySelector(".fi svg") || e.querySelector("svg")).getScreenCTM();
    if (!n) return null;
    const o = new DOMPoint(s[0], s[1]).matrixTransform(n),
      i = t.getBoundingClientRect();
    return { x: o.x - i.left - t.clientLeft, y: o.y - i.top - t.clientTop };
  } catch (e) {
    return null;
  }
}),
  (act.aqlvt = () => {
    ((window.AQLV = !window.AQLV), aqStatus());
  }),
  (window.aqAnc = (e, t, a) => {
    try {
      const s = (e.querySelector(".fi svg") || e.querySelector("svg")).getScreenCTM();
      if (!s) return null;
      const n = new DOMPoint(a[0], a[1]).matrixTransform(s),
        o = t.getBoundingClientRect();
      return { x: n.x - o.left - t.clientLeft, y: n.y - o.top - t.clientTop };
    } catch (e) {
      return null;
    }
  }),
  (window.aqRink = function (e, t) {
    const a = $("#tank");
    if (!a) return !1;
    const s = e && a.querySelector(".fx[data-id=hockey]"),
      n = t && a.querySelector(".fx[data-id=gardien]");
    if (((t = !!n), !(e = !!s) && !t)) return !1;
    AQS && AQS.t !== a && aqStop();
    const o = AQS || (AQS = { t: a, P: [], F: {}, raf: 0, last: 0 });
    if ((e && o.F.hockey && "done" !== o.F.hockey.mode) || (t && o.F.gardien && "done" !== o.F.gardien.mode))
      return !0;
    const i = a.clientWidth,
      r = a.clientHeight,
      l = a.getBoundingClientRect(),
      c = (e, t) => {
        const a = e.getBoundingClientRect();
        return (o.F[t] = {
          el: e,
          fr: e.querySelector(".fr"),
          fi: e.querySelector(".fi"),
          px: a.left - l.left,
          py: a.top - l.top,
          fw: a.width,
          fh: a.height,
          mode: "hk",
          tg: null,
          eaten: 99,
          max: 0,
          dir: 1,
          face: 0,
          rt: 0,
          et: 0,
          lab: !0,
          k: 0,
          vmax: 240,
        });
      },
      d = e ? c(s, "hockey") : null,
      f = t ? c(n, "gardien") : null,
      u = d || f,
      h = Math.round(0.8 * r - 0.09 * u.fh - 2 - 0.035 * r),
      p = e ? (d.px + d.fw / 2 < i / 2 ? 1 : -1) : f.px + f.fw / 2 < i / 2 ? -1 : 1,
      m = Math.round(Math.min(78, Math.max(54, 0.16 * i))),
      b = Math.round(0.7 * m),
      g = p > 0 ? i - m - 24 : 24;
    (d && ((d.dir = p), s.classList.add("hkon"), (s.style.animationPlayState = "paused")),
      f && ((f.dir = -p), n.classList.add("gkon"), (n.style.animationPlayState = "paused")));
    const E = document.createElement("div");
    ((E.className = "hkg" + (p < 0 ? " l" : "")),
      (E.style.cssText = `width:${m}px;height:${b}px;left:${g}px;top:${h - b + 4}px`),
      (E.innerHTML =
        '<svg viewBox="0 0 70 50" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="hkm" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0L6 6M6 0L0 6" stroke="#fff" stroke-width=".8" opacity=".75"/></pattern></defs><g class="hkn"><path d="M6 6H40Q62 10 66 48H6Z" fill="url(#hkm)"/><path d="M6 6H40Q62 10 66 48" fill="rgba(255,255,255,.12)"/></g><path d="M6 48V6H40Q62 10 66 48" fill="none" stroke="#d6363f" stroke-width="3.4" stroke-linejoin="round"/><path d="M3 48H68" stroke="#d6363f" stroke-width="3" stroke-linecap="round"/></svg>'),
      a.appendChild(E));
    let y = !1;
    E.animate(
      [
        { transform: `translateY(${-(h + 30)}px) rotate(${-6 * p}deg)`, easing: "cubic-bezier(.45,0,.9,.6)" },
        { transform: "translateY(0) rotate(0)", offset: 0.78, easing: "ease-out" },
        { transform: "translateY(-7px) rotate(1deg)", offset: 0.9, easing: "ease-in" },
        { transform: "translateY(0)" },
      ],
      { duration: 1500 },
    ).onfinish = () => {
      y = !0;
    };
    const v = [];
    if (e) {
      const e = f ? 0.8 * f.fw + 46 : 0,
        t = p > 0 ? Math.max(0.1 * i, d.fw + 10) : g + m + 34 + e,
        s = p > 0 ? g - 40 - e : Math.min(0.9 * i, i - d.fw - 10);
      for (let e = 0; e < 3; e++) {
        const n = document.createElement("i");
        n.className = "hkp";
        const o = t + (s - t) * ((e + 0.5) / 3 + 0.18 * (Math.random() - 0.5));
        a.appendChild(n);
        const i = { e: n, x: o, y: h, ok: !1, done: !1 };
        (v.push(i),
          (n.style.transform = `translate(${o.toFixed(1)}px,${h}px)`),
          (n.animate(
            [
              {
                transform: `translate(${o.toFixed(1)}px,-14px) rotate(0)`,
                easing: "cubic-bezier(.4,0,.85,.7)",
              },
              {
                transform: `translate(${(o + 6).toFixed(1)}px,${0.5 * h}px) rotate(${200 * p}deg)`,
                offset: 0.5,
              },
              {
                transform: `translate(${o.toFixed(1)}px,${h}px) rotate(360deg)`,
                offset: 0.85,
                easing: "ease-out",
              },
              { transform: `translate(${o.toFixed(1)}px,${h - 4}px) rotate(360deg)`, offset: 0.93 },
              { transform: `translate(${o.toFixed(1)}px,${h}px) rotate(360deg)` },
            ],
            { duration: 1500, delay: 250 + 380 * e, fill: "backwards" },
          ).onfinish = () => {
            i.ok = !0;
          }));
      }
    }
    const A = [79, 51],
      S = p > 0 ? g + 4 - (f ? 0.8 * f.fw : 0) : g + m - 4 + (f ? 0.8 * f.fw : 0);
    let x = e ? "wait" : "solo",
      M = "go",
      L = 0,
      T = null,
      k = 0,
      w = performance.now(),
      R = 0,
      C = 0;
    const O = (e, t) => {
        const s = document.createElement("div");
        ((s.className = "hkt" + (t ? " " + t : "")),
          (s.textContent = e),
          (s.style.left = g + m / 2 + "px"),
          (s.style.top = h - b - 8 + "px"),
          a.appendChild(s),
          setTimeout(() => s.remove(), 1100));
      },
      I = (e, t) => {
        (e.classList.remove(t),
          e.offsetWidth,
          e.classList.add(t),
          setTimeout(() => e.classList.remove(t), 700));
      },
      N = (e) => {
        C++;
        const t = E.querySelector(".hkn");
        (t &&
          t.animate(
            [
              { transform: "none" },
              { transform: `translateX(${3 * p}px) scaleX(1.05)` },
              { transform: `translateX(${-1 * p}px)` },
              { transform: "none" },
            ],
            { duration: 420, easing: "ease-out" },
          ),
          O("But !"),
          sfx(820 + 80 * C, 0.18));
        try {
          vib(12);
        } catch (e) {}
        e.e.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 500,
          delay: 350,
          fill: "forwards",
        }).onfinish = () => e.e.remove();
      },
      P = (e, t, a) => {
        (e.classList.remove(...a),
          (e.style.animationPlayState = ""),
          t && "hk" === t.mode && ((t.bk = 0), (t.mode = "back")));
      },
      U = () => {
        ((x = "end"),
          s && s.classList.remove("hks"),
          setTimeout(
            () => {
              (s && P(s, d, ["hkon"]),
                n && P(n, f, ["gkon", "gks", "gkm"]),
                o.raf || AQS !== o || (o.raf = requestAnimationFrame(aqStep)),
                (E.animate(
                  [
                    { opacity: 1, transform: "none" },
                    { opacity: 0, transform: "translateY(14px)" },
                  ],
                  { duration: 800, delay: 900, fill: "forwards" },
                ).onfinish = () => E.remove()),
                v.forEach((e) => {
                  e.done || e.e.remove();
                }));
            },
            e ? 900 : 300,
          ));
      },
      q = () => {
        (E.remove(),
          v.forEach((e) => e.e.remove()),
          s && P(s, d, ["hkon", "hks"]),
          n && P(n, f, ["gkon", "gks", "gkm"]),
          AQS !== o || o.raf || (o.raf = requestAnimationFrame(aqStep)));
      };
    setTimeout(() => {
      "end" !== x && ((x = "end"), q());
    }, 26e3);
    const D = (e, t, s, n, o) => {
        const i = aqAnc(t, a, A);
        if (!i) return 99;
        const r = s - i.x,
          l = n - i.y,
          c = Math.hypot(r, l);
        e.rt += o;
        const d = e.vmax * Math.min(1, 0.3 + e.rt / 0.5);
        if (c >= 2.5) {
          const t = Math.min(c, d * o);
          ((e.px += (r / c) * t), (e.py += (l / c) * t));
        }
        return c;
      },
      H = (e) => {
        if (!a.isConnected || AQS !== o || (d && "hk" !== d.mode) || (f && "hk" !== f.mode))
          "end" !== x && ((x = "end"), q());
        else {
          try {
            const i = Math.min(0.05, R ? (e - R) / 1e3 : 0.016);
            if (
              ((R = e),
              e - w > 22e3 && "end" !== x && U(),
              f &&
                "end" !== x &&
                ((f.dir = -p),
                "go" === M
                  ? y && D(f, n, S, h - 1, i) < 2.5 && ((M = "guard"), (L = e))
                  : D(f, n, S, h - 1 + 1.5 * Math.sin(e / 380), i)),
              "solo" === x)
            )
              "guard" === M &&
                e - L > 5e3 &&
                !Object.entries(o.F).some(
                  ([e, t]) => "hockey" !== e && "gardien" !== e && "done" !== t.mode && "back" !== t.mode,
                ) &&
                U();
            else if ("wait" === x) {
              const e = v.filter((e) => e.ok && !e.done);
              if (e.length) {
                const t = aqAnc(s, a, A) || { x: d.px, y: d.py };
                (e.sort((e, a) => Math.hypot(e.x - t.x, e.y - t.y) - Math.hypot(a.x - t.x, a.y - t.y)),
                  (T = e[0]),
                  (x = "go"),
                  (d.rt = 0));
              } else v.every((e) => e.done) && U();
            } else
              "go" === x
                ? ((d.dir = p),
                  D(d, s, T.x - 5 * p, h - 1, i) < 2.5 &&
                    (!t || "guard" === M) &&
                    ((x = "shoot"),
                    (k = 0),
                    s.classList.remove("hks"),
                    s.offsetWidth,
                    s.classList.add("hks")))
                : "shoot" === x
                  ? ((k += i),
                    k >= 0.28 &&
                      !T.done &&
                      ((T.done = !0),
                      ((e) => {
                        const s = p > 0 ? g + 0.62 * m : g + 0.38 * m;
                        if (!t) {
                          const t = Math.max(320, (Math.abs(s - e.x) / 380) * 1e3);
                          return void (e.e.animate(
                            [
                              { transform: `translate(${e.x.toFixed(1)}px,${h}px)` },
                              {
                                transform: `translate(${(s - 4 * p).toFixed(1)}px,${h - 2}px)`,
                                offset: 0.92,
                              },
                              { transform: `translate(${s.toFixed(1)}px,${h}px)` },
                            ],
                            { duration: t, easing: "cubic-bezier(.15,.7,.35,1)", fill: "forwards" },
                          ).onfinish = () => N(e));
                        }
                        const o = (aqAnc(n, a, A) || { x: S }).x;
                        if (Math.random() < 0.5) {
                          const t = o - 6 * p,
                            a = Math.max(260, Math.abs(t - e.x) / 0.42);
                          (setTimeout(() => I(n, "gks"), Math.max(0, a - 160)),
                            (e.e.animate(
                              [
                                { transform: `translate(${e.x.toFixed(1)}px,${h}px)` },
                                { transform: `translate(${t.toFixed(1)}px,${h}px)` },
                              ],
                              { duration: a, easing: "linear", fill: "forwards" },
                            ).onfinish = () => {
                              (O("Arrêt !", "sv"), sfx(300, 0.16));
                              try {
                                vib(8);
                              } catch (e) {}
                              const a = t - p * (38 + 20 * Math.random());
                              e.e.animate(
                                [
                                  { transform: `translate(${t.toFixed(1)}px,${h}px) rotate(0)` },
                                  {
                                    transform: `translate(${((t + a) / 2).toFixed(1)}px,${h - 12}px) rotate(${-180 * p}deg)`,
                                    offset: 0.4,
                                  },
                                  { transform: `translate(${a.toFixed(1)}px,${h}px) rotate(${-300 * p}deg)` },
                                ],
                                { duration: 650, easing: "ease-out", fill: "forwards" },
                              ).onfinish = () =>
                                (e.e.animate([{ opacity: 1 }, { opacity: 0 }], {
                                  duration: 450,
                                  delay: 250,
                                  fill: "forwards",
                                }).onfinish = () => e.e.remove());
                            }));
                        } else {
                          const t = Math.max(340, Math.abs(s - e.x) / 0.42),
                            a = Math.abs(o - e.x) / Math.abs(s - e.x);
                          (setTimeout(() => I(n, "gkm"), Math.max(0, t * a - 260)),
                            (e.e.animate(
                              [
                                { transform: `translate(${e.x.toFixed(1)}px,${h}px)` },
                                { transform: `translate(${s.toFixed(1)}px,${h}px)` },
                              ],
                              { duration: t, easing: "linear", fill: "forwards" },
                            ).onfinish = () => N(e)));
                        }
                      })(T)),
                    k >= 0.62 && (s.classList.remove("hks"), (T = null), (x = t ? "pause" : "wait"), (k = 0)))
                  : "pause" === x && ((k += i), k > 1.3 && (x = "wait"));
          } catch (e) {
            return ((x = "end"), void q());
          }
          "end" !== x && requestAnimationFrame(H);
        }
      };
    return (requestAnimationFrame(H), o.raf || (o.raf = requestAnimationFrame(aqStep)), !0);
  }),
  (window.aqHockey = () => aqRink(!0, !1)));
