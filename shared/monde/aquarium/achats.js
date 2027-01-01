/* Achat d'une première décoration : on passe tout de suite au placement. */
(() => {
  if (typeof aqBuy !== "function") return;
  const _b = aqBuy;
  aqBuy = function (e) {
    const [t, a] = String(e).split(":");
    if (t !== "d") return _b.apply(this, arguments);
    let had = 1;
    try {
      had = aqRead().d[a] !== undefined;
    } catch (x) {}
    /* un achat redessinait le bassin deux fois (ajout, puis mode placement) : une seule (v2281) */
    const _r = aquaRefresh;
    let du = 0, r;
    aquaRefresh = () => void (du = 1);
    try {
      r = _b.apply(this, arguments);
    } finally {
      aquaRefresh = _r;
    }
    let pose = 0;
    try {
      /* 0 = aquarium plein, la décoration est en réserve : rien à placer, le message de l'achat l'explique */
      pose = !had && 1 === aqRead().d[a];
    } catch (x) {}
    if (pose) {
      aqEd = !0;
      try {
        aqShut();
      } catch (x) {}
    }
    (pose || du) && aquaRefresh();
    if (pose) {
      const D = DECO.find((d) => d.id === a);
      mt = "m-aq";
      msg("Glisse «\u00a0" + (D ? D.n : "la décoration") + "\u00a0» où tu veux, puis termine.");
      setTimeout(() => {
        const el = document.querySelector('#tank .dc[data-id="' + a + '"]');
        el && el.classList.add("dnew");
      }, 80);
    }
    return r;
  };
})();
