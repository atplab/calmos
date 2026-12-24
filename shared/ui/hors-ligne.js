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
  ));
