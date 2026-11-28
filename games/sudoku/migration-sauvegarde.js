(() => {
  try {
    const n = st.get("sd:inf", 0);
    if (n && !st.get("mig:sdm", 0)) {
      for (let t = 0; t < n; t++) st.set("c:sudoku_m:" + t, !0);
      st.set("mig:sdm", 1);
    }
  } catch (e) {}
})();
