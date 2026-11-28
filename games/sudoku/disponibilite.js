const sdDOk = () => !0;
const sdAllC = (() => {
  let t = 0,
    v = !1;
  return () => {
    const n = Date.now();
    if (n - t < 400) return v;
    t = n;
    v = [...Array(80).keys()].every((e) => st.get("c:sudoku:" + e, !1) || st.get("k:sudoku:" + e, !1));
    return v;
  };
})();
const sdLeg = () => !!(st.get("c:sudoku_m:0", !1) || st.get("k:sudoku_m:0", !1) || st.get("sd:inf", 0) > 0);
const sdMOk = () => sdAllC();
const sdMo = () => sdAllC();
const sdMN = () => 1e9;
const sdMA = () => {
  let e = 20;
  for (
    ;
    [...Array(10).keys()].some(
      (t) => st.get("c:sudoku_m:" + (e - 10 + t), !1) || st.get("k:sudoku_m:" + (e - 10 + t), !1),
    );
  )
    e += 10;
  return e;
};
