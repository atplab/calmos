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
const sdBW = () => "nb" === st.get("sd:mode", "");
const sdInf = () => sdBW() || sdMo();
const SDCH = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30, 45, 60];
const sdChr = () => (sdBW() ? +st.get("sd:chr", 0) || 0 : 0);
const SDDF = { f: 46, n: 36, d: 28, e: 24 };
const sdDif = () => {
  const v = st.get("sd:dif", "a");
  return SDDF[v] ? v : "a";
};
