/* Mangrove, la nuit : des lucioles s'allument entre les racines (calque du bassin, posé par tankHTML ; --aqs = jour 1 → nuit 0).
   Coupées en mode calme : elles restent allumées, sans bouger. */
(() => {
  if (typeof tankHTML !== "function") return;
  let S = "";
  const html = () => {
    if (S) return S;
    let a = 7, h = "";
    const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 34; i++) {
      const bas = i < 25, x = bas ? (r() < 0.5 ? r() * 42 : 58 + r() * 42) : r() * 100, y = bas ? 38 + r() * 34 : 12 + r() * 30;
      h += `<i style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--s:${(2.4 + r() * 3).toFixed(1)}px;--d:${(3 + r() * 4).toFixed(1)}s;--l:${(-r() * 7).toFixed(1)}s;--x:${((r() - 0.5) * 34).toFixed(0)}px;--y:${((r() - 0.5) * 30).toFixed(0)}px"></i>`;
    }
    return (S = `<div class="aqluc" aria-hidden="true">${h}</div>`);
  };
  const _th = tankHTML;
  tankHTML = function () {
    const h = _th.apply(this, arguments);
    if (!window.AQCAP || AQCAP().id !== "mangrove" || !(document.querySelector(".aqfs") || window.__aqin)) return h;
    return h.replace(/(<div[^>]*id="tank"[^>]*>)/, "$1" + html());
  };
})();
