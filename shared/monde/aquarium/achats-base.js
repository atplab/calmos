const aqBuy0 = aqBuy;
((aqBuy = function (e) {
  if (/^f:/.test(e) && (FISH.find((t) => "f:" + t.id === e) || {}).pe && !UNL()) return;
  const [t, a] = e.split(":"),
    s = aqRead(),
    n = ("f" === t ? FISH : "d" === t ? DECO : WATER).find((e) => e.id === a);
  if (((mt = "m-aq"), n && aqHid(n, t, s))) return;
  const o = n && aqTL(n, t, s);
  if (o) return msg(window.AQXP ? AQXP.txt(n, o) + "." : "Se débloque avec l’aquarium " + o + ".");
  if (n && window.AQXP && AQXP.spe(n)) return msg("Offert au palier " + AQXP.spe(n) + ".");
  /* poissons qui s'achètent ensemble (AQGRP) */
  const g = "f" === t && aqGrN(a, s);
  if (g) return !UNL() && fl < g.p ? msg("Il te manque quelques bulles.") : aqNameOpen(n);
  aqBuy0(e);
}),
  (window.aqMedGl = (e) => {
    try {
      const t = aqRead(),
        a = t.f.meduse;
      if (!a) return;
      ((a.gl = Math.min(3, e)), (a.gt = Date.now()), aqSave(t), aqStatus());
    } catch (e) {}
  }),
  (window.aqMedEat = (e) => {
    try {
      const t = e.querySelector(".fi svg") || e.querySelector("svg");
      if (!t) return;
      const a = t.querySelector("g");
      if (!a) return;
      const s = a.querySelectorAll("path"),
        n = s[3] || s[s.length - 1];
      if (!n || t._mt) return;
      t._mt = 1;
      const o = "http://www.w3.org/2000/svg",
        i = document.createElementNS(o, "circle"),
        r = document.createElementNS(o, "path");
      (i.setAttribute("r", "3"),
        i.setAttribute("fill", "#f6c46a"),
        i.setAttribute("stroke", "#fff3cf"),
        i.setAttribute("stroke-width", "1"),
        r.setAttribute("fill", "none"),
        r.setAttribute("stroke", n.getAttribute("stroke")),
        r.setAttribute("stroke-width", "3"),
        r.setAttribute("stroke-linecap", "round"),
        (n.style.opacity = "0"),
        t.insertBefore(r, a.nextSibling),
        t.insertBefore(i, r.nextSibling),
        t.classList.remove("mgr"),
        t.getBoundingClientRect(),
        t.classList.add("mgr"));
      const l = [52, 24],
        c = [8, 27],
        d = [53, 25.5],
        f = 1500,
        u = performance.now(),
        h = (e) => (e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2),
        p = (e, t, a) => e + (t - e) * a,
        m = (e, t, a) => {
          const s = e - l[0],
            n = t - l[1],
            o = Math.hypot(s, n) || 1,
            i = -n / o,
            r = s / o;
          return `M${l[0]} ${l[1]}C${(l[0] + 0.33 * s + i * a).toFixed(1)} ${(l[1] + 0.33 * n + r * a).toFixed(1)} ${(l[0] + 0.66 * s - i * a).toFixed(1)} ${(l[1] + 0.66 * n - r * a).toFixed(1)} ${e.toFixed(1)} ${t.toFixed(1)}`;
        },
        b = (e) => {
          const a = Math.min(1, (e - u) / f);
          let s,
            o,
            l,
            g,
            E,
            y = 3;
          if (a < 0.2) {
            const e = h(a / 0.2);
            ((s = c[0]), (o = c[1]), (l = p(6, s, e)), (g = p(28, o, e)), (E = p(6, -3, e)));
          } else if (a < 0.72) {
            const e = h((a - 0.2) / 0.52);
            ((s = p(c[0], d[0] - 6, e)),
              (o = p(c[1], d[1] + 9, e) + 5 * Math.sin(e * Math.PI)),
              (l = s),
              (g = o),
              (E = p(-3, -9, e)));
          } else if (a < 0.84) {
            const e = h((a - 0.72) / 0.12);
            ((s = p(d[0] - 6, d[0], e)),
              (o = p(d[1] + 9, d[1], e)),
              (l = s),
              (g = o),
              (E = -9),
              (y = 3 * (1 - 0.5 * e)));
          } else {
            const e = h((a - 0.84) / 0.16);
            ((s = d[0]),
              (o = d[1]),
              (y = 1.5 * (1 - e)),
              (l = p(d[0] - 6, 6, e)),
              (g = p(d[1] + 9, 28, e)),
              (E = p(-9, 6, e)));
          }
          (r.setAttribute("d", m(l, g, E)),
            i.setAttribute("cx", s.toFixed(1)),
            i.setAttribute("cy", o.toFixed(1)),
            i.setAttribute("r", Math.max(0, y).toFixed(2)),
            a < 1
              ? requestAnimationFrame(b)
              : (i.remove(), r.remove(), (n.style.opacity = ""), t.classList.remove("mgr"), (t._mt = 0)));
        };
      requestAnimationFrame(b);
    } catch (e) {}
  }));
