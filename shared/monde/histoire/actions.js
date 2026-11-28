Object.assign(act, {
  sgo: sGo,
  sbook: bookOpen,
  bkp: () => BKG && BKG(-1),
  bkn: () => BKG && BKG(1),
  sfx: () => {
    (prMus(!1), document.body.classList.remove("bkon"));
    const e = $("#sfr");
    if (e) {
      const B = e.querySelector("#prb"),
        f = e.__fly;
      if (f && B && B.animate) {
        ((e.id = "sfrx"), (e.style.pointerEvents = "none"));
        e.querySelectorAll(".prp:not(.on)").forEach((x) => (x.style.visibility = "hidden"));
        const C = e.querySelector(".prc,.prcl2");
        e.querySelectorAll(".prc,.prcl2").forEach((x) =>
          x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }),
        );
        B.animate(
          [
            { transform: "none", opacity: 1 },
            { opacity: 1, offset: 0.7 },
            { transform: `translate(${f.dx}px,${f.dy}px) scale(${f.sc}) rotate(-4deg)`, opacity: 0 },
          ],
          { duration: 700, easing: "cubic-bezier(.5,0,.75,.4)", fill: "forwards" },
        );
        const an = e.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], {
          duration: 700,
          fill: "forwards",
        });
        const t = $("#nav"),
          z = () => {
            (e.remove(), t && ((t.hidden = !1), (t.style.visibility = "")));
          };
        ((an.onfinish = z), setTimeout(z, 900));
        return;
      }
      e.remove();
    }
    const t = $("#nav");
    t && ((t.hidden = !1), (t.style.visibility = ""));
  },
  bend: () => {
    ((sFrag = styRead().p), dayScreen());
  },
});
