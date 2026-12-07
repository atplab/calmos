const cfGive = () => {
  if (!st.get("cf:gift", !1)) return;
  const a = aqRead();
  if (a.f.cristalf) return;
  a.f.cristalf = { t: Date.now(), on: aqOn(a).length < aqMaxF() ? 1 : 0, n: "Poisson cristal" };
  aqSave(a);
  try {
    aquaRefresh();
  } catch (e) {}
};
(() => {
  try {
    if (!st.get("cf:chk", !1)) {
      st.set("cf:chk", 1);
      const ex =
        st.get("app:wel2", !1) ||
        Object.keys(localStorage).some((k) => /^(fl|sty|sty:i|fav|wd|ms|mc|last)$/.test(k));
      ex && st.set("cf:gift", 1);
    }
    cfGive();
  } catch (e) {}
})();
