document.addEventListener("click", (e) => {
  const t = e.target.closest && e.target.closest(".chip");
  !t || t.dataset.a || t.closest("#shpo") || ((t.textContent || "").trim().startsWith("🫧") && shopOpen());
});
const offl = () => "undefined" != typeof navigator && !1 === navigator.onLine;
function netUI() {
  const e = offl();
  document.body.classList.toggle("offl", e);
  let t = document.getElementById("offp");
  t && t.remove();
}
(addEventListener("offline", netUI),
  addEventListener("online", () => {
    netUI();
    try {
      st.get("sync:acc", !1) && (Sy.ref ? push() : accInit());
    } catch (e) {}
    try {
      "function" == typeof socLater && socLater();
    } catch (e) {}
  }),
  setTimeout(netUI, 0),
  document.addEventListener(
    "click",
    (e) => {
      offl() &&
        e.target.closest &&
        e.target.closest('[data-a="tab"][data-v="soc"],[data-a="shopBuy"],[data-net]') &&
        (e.preventDefault(),
        e.stopPropagation(),
        shToast("Hors ligne : cette fonction a besoin d’Internet."));
    },
    !0,
  ),
  (act.gCat = (e) => {
    const t = document.getElementById("gc-" + e);
    if (!t) return;
    document
      .querySelectorAll("#navcw .gcats button")
      .forEach((b) => b.classList.toggle("on", b.dataset.v === e));
    const S = document.scrollingElement || document.documentElement,
      y0 = S.scrollTop,
      y = Math.max(0, Math.min(S.scrollHeight - innerHeight, t.getBoundingClientRect().top + y0 - 16));
    ((window.__gcLock = Date.now() + 1100),
      setTimeout(() => {
        ((window.__gcLock = 0), gCatOn());
      }, 1150));
    try {
      window.scrollTo({ top: y, behavior: "smooth" });
    } catch (e) {
      S.scrollTop = y;
    }
    (clearTimeout(window.__gcT),
      (window.__gcT = setTimeout(() => {
        Math.abs(S.scrollTop - y0) < 3 && Math.abs(y - y0) > 3 && ((S.scrollTop = y), window.scrollTo(0, y));
      }, 380)));
  }));
