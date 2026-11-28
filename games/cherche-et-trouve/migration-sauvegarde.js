try {
  30 !== CHART.length ||
    window.__chfix ||
    ((window.__chfix = 1),
    ([CHART[11], CHART[19]] = [CHART[19], CHART[11]]),
    CHART.splice(20, 0, ...CHN30),
    CHU.forEach((e) => {
      11 === e.ar && (e.ar = 19);
    }));
} catch (e) {}
try {
  if (!st.get("chm30", 0)) {
    st.set("chm30", 1);
    for (let e = 9; e >= 0; e--) {
      const t = 20 + e,
        a = 30 + e;
      for (const e of ["c:cherche:", "k:cherche:", "p:cherche:"]) {
        const s = st.get(e + t, void 0);
        null != s && !1 !== s && "" !== s && (st.set(e + a, s), st.set(e + t, "p:cherche:" === e && null));
      }
    }
  }
} catch (e) {}
try {
  if (!st.get("chm35", 0)) {
    st.set("chm35", 1);
    for (let e = 9; e >= 0; e--) {
      const t = 30 + e,
        a = 35 + e;
      for (const e of ["c:cherche:", "k:cherche:", "p:cherche:"]) {
        const s = st.get(e + t, void 0);
        null != s && !1 !== s && "" !== s && (st.set(e + a, s), st.set(e + t, "p:cherche:" === e && null));
      }
    }
  }
} catch (e) {}
