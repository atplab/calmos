(() => {
  if (!st.get("mig72", 0)) {
    st.set("mig72", 1);
    for (let e = 0; e < 10; e++) {
      const t = "c:mots:" + (40 + e),
        a = "c:mots:" + (60 + e),
        s = "k:mots:" + (40 + e);
      (st.get(t, !1) && (st.set(a, !0), st.set(t, null)),
        st.get(s, !1) && (st.set("k:mots:" + (60 + e), !0), st.set(s, null)));
    }
    for (let e = 0; e < 70; e++) st.set("p:mots:" + e, null);
  }
})();
