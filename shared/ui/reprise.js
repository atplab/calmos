function resume() {
  const e = st.get("last", null);
  if (!e || e.daily || "melange" === e.g || (!G.some((t) => t.id === e.g) && "ana" !== e.g)) return;
  const t = isX(e.g, e.lv);
  return t === sxOn()
    ? e.done
      ? (t ? e.lv < nl(e.g) + xnl(e.g) - 1 : e.lv < nl(e.g) - 1)
        ? start(e.g, !1, e.lv + 1)
        : hub(e.g)
      : void start(e.g, !1, e.lv, e.s)
    : void 0;
}
((act.skip = () => {
  const e = $("#skw");
  e &&
    (e.innerHTML =
      `<span>Passer ce niveau pour ${PXS} 🫧, sans récompense ?${cur && (nl(cur) < 1e9 || isX(cur, lv)) ? " Tu pourras y revenir plus tard." : ""}</span><div><button class="skp y" data-a="skipy">Passer</button><button class="skp" data-a="skipn">Rester</button></div>`);
}),
  (act.skipn = () => {
    const e = $("#skw");
    e && (e.innerHTML = "");
  }),
  (act.skipy = () => {
    const e = cur,
      t = lv;
    e &&
      !daily &&
      spend(PXS) &&
      (1e9 <= nl(e) && st.set("ski:" + e, st.get("ski:" + e, 0) + 1),
      st.set("k:" + ckey(e).slice(2) + ":" + t, !0),
      st.set("last", { g: e, daily: !1, lv: t, date: today, done: 1 }),
      "function" == typeof rjAdd && rjAdd(e, t, 1),
      (isX(e, t) ? t < nl(e) + xnl(e) - 1 : t < nl(e) - 1)
        ? (start(e, !1, t + 1), msg(nl(e) < 1e9 || isX(e, t) ? "Niveau passé, sans bulles : tu pourras y revenir." : "Niveau passé, sans bulles."))
        : hub(e));
  }));
