function nv(e) {
  ("aqua" !== e &&
    ["#aqsh", "#aqbd"].forEach((e) => {
      const t = $(e);
      t && (t.classList.remove("open"), (t.style.visibility = "hidden"), (t.style.transition = "none"));
    }),
    (playing = !1),
    (wsG = null),
    theme(null),
    "undefined" != typeof bsMu && bsMu.set("aqua" === e),
    "undefined" != typeof xmMu && xmMu.aq("aqua" === e),
    prMus(!1),
    "set" !== e && ((rc = !1), (Sy.done = ""), (Sy.pv = null), (Sy.err = "")));
  const t = $("#nav");
  ((t.hidden = !1),
    t.querySelectorAll(":scope>button").forEach((t) => t.classList.toggle("on", t.dataset.v === e)));
  document.body.dataset.xt = e || "";
  try {
    xdecoBuild();
  } catch (e) {}
}
