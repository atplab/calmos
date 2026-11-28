(Input.sur(
  ["toucher", "glisser", "survoler", "lacher"],
  (a, i) => {
    const e = i.evt;
    "toucher" === a
      ? wsG && (wsG.all || (e.target.closest && e.target.closest(".sg,.mz-b"))) && wsG.down(e)
      : "lacher" !== a
        ? wsG && wsG.move(e)
        : "pointercancel" === e.type
          ? wsG && wsG.cancel(e)
          : wsG && wsG.up(e);
  },
  { cible: document, annulation: !0 },
),
  document.addEventListener(
    "touchstart",
    (e) => {
      wsG && wsG.ts && wsG.ts(e);
    },
    { passive: !1 },
  ),
  document.addEventListener(
    "touchmove",
    (e) => {
      wsG && wsG.tm && wsG.tm(e);
    },
    { passive: !1 },
  ),
  document.addEventListener("touchend", (e) => {
    wsG && wsG.te && wsG.te(e);
  }),
  document.addEventListener("touchcancel", (e) => {
    wsG && wsG.te && wsG.te(e);
  }),
  document.addEventListener("keydown", (e) => {
    if (!wsG || !wsG.key || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key],
      a = e.target;
    void 0 === t ||
      (a && ("INPUT" === a.tagName || "TEXTAREA" === a.tagName)) ||
      (e.preventDefault(), wsG.key(t));
  }),
  document.addEventListener(
    "click",
    (e) => {
      wsSw && ((wsSw = !1), e.stopPropagation(), e.preventDefault());
    },
    !0,
  ),
  document.addEventListener("click", (e) => {
    audio();
    const t = e.target.closest("[data-a]");
    t &&
      !t.disabled &&
      (apply(),
      sfx(
        t.classList.contains("kk") ? 420 : t.classList.contains("card") ? 740 : 520,
        t.classList.contains("kk") ? 0.08 : 0.25,
      ),
      vib(10),
      act[t.dataset.a] && act[t.dataset.a](t.dataset.v));
  }),
  document.addEventListener("input", (e) => {
    if ("vol" === e.target.dataset.r) {
      audio();
      const t = prefs();
      ((t.vol = +e.target.value), savePrefs(), ($("#vv").textContent = t.vol + " %"), apply());
    }
  }));
