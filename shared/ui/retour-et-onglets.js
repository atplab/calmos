{
  const e = act.back;
  act.back = (t) => ("day" === t && "book" === cur ? bookClose() : e(t));
}
{
  const e = act.back;
  act.back = (t) => ("mots" === t && "ana" === cur ? hub("mots") : e(t));
}
{
  const e = act.tab,
    t = ["aqua", "games", "daily", "soc", "set"],
    a = 170,
    s = "cubic-bezier(.37,0,.63,1)",
    n = document.documentElement,
    o = (e) => {
      const t = [...e.children];
      return t.some((e) => "stg" === e.id) ? t.filter((e) => "fixed" === getComputedStyle(e).position) : [e];
    },
    i = (e, t, n, i, r, l) =>
      o(e).map((o) =>
        o === e
          ? o.animate(
              [
                { transform: `translateX(${t}px)`, opacity: i },
                { transform: `translateX(${n}px)`, opacity: r },
              ],
              { duration: a, easing: s, fill: l },
            )
          : o.animate(
              [
                { translate: `${t}px 0`, opacity: i },
                { translate: `${n}px 0`, opacity: r },
              ],
              { duration: a, easing: s, fill: l },
            ),
      );
  act.tab = (s) => {
    const B = document.body;
    const o = $("#nav>button.on"),
      r = o ? t.indexOf(o.dataset.v) : -1,
      l = t.indexOf(s);
    if (
      r < 0 ||
      l < 0 ||
      r === l ||
      wRM ||
      "daily" === s ||
      B.classList.contains("calm") ||
      !document.body.animate
    )
      return e(s);
    const R = e(s);
    return (app.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 140, easing: "ease-out" }), R);
    const c = l > r ? 1 : -1,
      d = Math.round(Math.min(innerWidth * 0.22, 84)),
      f = bkGhost(!1);
    (n.classList.add("tsl"), e(s));
    const u = () => {
        (f.remove(), document.querySelector(".bkg") || n.classList.remove("tsl"));
      },
      h = i(f, 0, -c * d, 1, 0, "forwards")[0];
    (h && ((h.onfinish = u), (h.oncancel = u)), setTimeout(u, a + 500), i(app, c * d, 0, 0, 1, "backwards"));
  };
}
