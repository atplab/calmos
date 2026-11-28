const sv = keep;
const chip = () => {
  const e = $(".chip");
  e && (e.textContent = "🫧 " + FLX());
};
const nk = (e) =>
  e
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
const GW = new Set(L.flat().concat(LB.split(" ")).map(nk));
const fits = (e, t) => {
  const a = [...t];
  for (const t of e) {
    const e = a.indexOf(t);
    if (e < 0) return !1;
    a.splice(e, 1);
  }
  return !0;
};
const rng = (e) => {
  let t = e >>> 0;
  return () => {
    t = (t + 1831565813) >>> 0;
    let e = t;
    return (
      (e = Math.imul(e ^ (e >>> 15), 1 | e)),
      (e ^= e + Math.imul(e ^ (e >>> 7), 61 | e)),
      ((e ^ (e >>> 14)) >>> 0) / 4294967296
    );
  };
};
