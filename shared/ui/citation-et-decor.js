function quote() {
  ((cur = "quote"), nv("soc"));
  let e = di % Q.length;
  const t = () => {
    app.innerHTML = `<div class="top stk">${bk("soc")}<div class="chip">🫧 ${FLX()}</div></div><section class="glass story rcpg"><h2>Le carnet du soir</h2><p class="big">«&nbsp;${Q[e]}&nbsp;»</p><button class="btn alt" data-a="nq">Une autre pensée</button></section>`;
  };
  ((act.nq = () => {
    ((e = (e + 1) % Q.length), t());
  }),
    t());
}
function s67() {
  const e = document.createElement("div");
  ((e.className = "s67"),
    e.setAttribute("aria-hidden", "true"),
    (e.innerHTML =
      '<b>6</b><b>7</b><i class="a">🙌</i><i class="b">🙌</i>' +
      Array.from(
        { length: 18 },
        (e, t) => '<u style="--a:' + 20 * t + "deg;--d:" + ((90 + 80 * Math.random()) | 0) + 'px"></u>',
      ).join("")),
    document.body.appendChild(e),
    [392, 523, 392, 523, 659].forEach((e, t) => setTimeout(() => sfx(e, 0.5), 150 * t)),
    vib([20, 40, 20, 40, 20]),
    setTimeout(() => e.remove(), 3400));
}
