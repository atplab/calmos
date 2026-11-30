let DR = null;
(document.addEventListener("pointerdown", (e) => {
  const t = e.target.closest && e.target.closest(".tank.ed .dc.mv");
  if (!t || DR) return;
  const a = t.closest(".tank").getBoundingClientRect(),
    s = t.getBoundingClientRect();
  a.height && (AQR = a.width / a.height);
  DR = { ...((p) => ({ z: p.z, rt: p.r }))(dpos(dget(t.dataset.id), aqRead())), d: t, r: a, id: t.dataset.id, gx: e.clientX - s.left, gy: s.bottom - e.clientY };
  try {
    t.setPointerCapture(e.pointerId);
  } catch (e) {}
  (t.classList.add("drag"), e.preventDefault());
}),
  document.addEventListener("pointermove", (e) => {
    if (!DR || window.__aqPinch) return;
    const t = dget(DR.id),
      a = dcl(
        t,
        ((e.clientX - DR.gx - DR.r.left) / DR.r.width) * 100,
        ((DR.r.bottom - e.clientY - DR.gy - (parseFloat(getComputedStyle(DR.d).marginBottom) || 0)) /
          DR.r.height) *
          100,
        DR.z,
      );
    ((DR.x = a.x), (DR.b = a.b), (DR.d.style.left = a.x + "%"), "ceil" !== t.k && (DR.d.style.bottom = a.b + "%"));
  }));
const drEnd = () => {
  if (!DR) return;
  const e = DR;
  if (((DR = null), e.d.classList.remove("drag"), void 0 === e.x)) return;
  const t = aqRead();
  ((t.p[e.id] = { x: +e.x.toFixed(2), b: +e.b.toFixed(2), t: Date.now(), z: e.z, r: e.rt }), aqSave(t), aqPanel());
};
function aqRemT() {
  const e = aqRead();
  return "";
}
function aquaRemind() {
  const e = aqRemT();
  return e
    ? `<button class="glass item rem" id="aq-rem" style="--a:#6fc3e8;--b:#2a6f9a" data-a="${aqMt(aqRead()).late ? "aqcare" : "tab"}" data-v="aqua"><i>${fishSVG(FISH[0])}</i><span><b>${e}</b></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`
    : "";
}
function aqRemSync() {
  const e = aqRemT(),
    t = $("#aq-rem");
  if (!e && t) t.remove();
  else if (e && !t) {
    const e = $("header.top");
    e && e.insertAdjacentHTML("afterend", aquaRemind());
  } else if (e && t) {
    const a = t.querySelector("b");
    a && a.textContent !== e && (t.outerHTML = aquaRemind());
  }
}
(document.addEventListener("pointerup", drEnd),
  document.addEventListener("pointercancel", drEnd),
  document.addEventListener("keydown", (e) => {
    const t = e.target.closest && e.target.closest(".tank.ed .dc.mv"),
      a = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, 2], ArrowDown: [0, -2] }[e.key];
    if (!t || !a) return;
    e.preventDefault();
    const s = aqRead(),
      n = dget(t.dataset.id),
      o = dpos(n, s),
      i = dcl(n, o.x + a[0], o.b + a[1], o.z);
    ((s.p[n.id] = { x: +i.x.toFixed(2), b: +i.b.toFixed(2), t: Date.now(), z: o.z, r: o.r }),
      aqSave(s),
      aqPanel(),
      (t.style.left = i.x + "%"),
      (t.style.bottom = i.b + "%"));
  }),
  setInterval(() => {
    const e = $("#nav>.on"),
      t = e && e.dataset.v;
    "aqua" === t && $("#aqs")
      ? aqStatus()
      : (aqDot(aqAlert()), "daily" === t && aqRemSync(), "soc" === t && SO.dy !== socDay() && socRefresh());
  }, 1e3));
