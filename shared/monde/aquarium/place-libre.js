/* Place libre dans l'Atlantide (v2154, signalé : « J'ai posé une ancre dans l'aquarium mais je ne la vois pas ») : la grande
   arche 3D est dessinée devant les décors. Un décor encore à sa place d'origine et caché par elle va tout seul à l'endroit
   dégagé le plus proche, sur le sable. Un décor déplacé par le joueur ne bouge que s'il est presque invisible (CACHE).
   AQ3.arche() (scene-3d.js) = contour de l'arche en % du bassin ; AQ3.surArche = appelé quand elle est posée. */
(() => {
  if (typeof AQ3 === "undefined" || typeof dpos !== "function" || typeof aquaRefresh !== "function") return;
  const N = 12, CACHE = 0.5;
  /* parties pleines de l'arche (en % de sa toile, un peu élargies : elle glisse un peu quand la vue bouge) */
  const PLEIN = [[4, 0, 96, 27], [7, 24, 36, 100], [64, 24, 93, 100]];
  /* part du décor cachée (0 à 1) ; A = [[x, b] haut gauche, haut droit, bas gauche, bas droit] */
  const cacheA = (A, x, b, w, h) => {
    const [hg, hd, bg] = A;
    let n = 0;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const py = b + ((j + 0.5) / N) * h, v = (hg[1] - py) / (hg[1] - bg[1]);
        if (v < 0 || v > 1) continue;
        const g = hg[0] + (bg[0] - hg[0]) * v, d = hd[0] + (A[3][0] - hd[0]) * v,
          u = ((x + ((i + 0.5) / N) * w - g) / (d - g)) * 100;
        PLEIN.some((r) => u >= r[0] && u <= r[2] && v * 100 >= r[1] && v * 100 <= r[3]) && n++;
      }
    return n / (N * N);
  };
  const commun = (a, b) =>
    Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.b + a.h, b.b + b.h) - Math.max(a.b, b.b)) / Math.min(a.w * a.h, b.w * b.h);
  /* vrai si au moins un décor a été replacé (et enregistré) */
  function degager() {
    if (!document.querySelector(".aqfs") || (typeof aqEd !== "undefined" && aqEd && typeof DR !== "undefined" && DR)) return !1;
    const e = aqRead();
    if (!e || e.w !== "atlantide" || !e.d) return !1;
    const A = AQ3.arche && AQ3.arche();
    if (!A) return !1;
    /* les décors sont remontés dans la page (marge du bas, apparence-4.css) : on la compte dans leur hauteur */
    const t1 = document.querySelector("#tank"), d1 = t1 && t1.querySelector(".dc:not(.ceil)"),
      mb = t1 && t1.clientHeight ? ((d1 ? parseFloat(getComputedStyle(d1).marginBottom) || 0 : 0.14 * innerHeight) / t1.clientHeight) * 100 : 0,
      cache = (x, b, w, h) => cacheA(A, x, b + mb, w, h);
    const L = aqDecList(e).map((t) => {
      const o = dpos(t, e), d = dpos(t, { p: {} }), p = (e.p || {})[t.id];
      return { t, x: o.x, b: o.b, w: dW(t, o.z), h: dH(t, o.z), o,
        base: !p || "number" != typeof p.x || (Math.abs(p.x - d.x) < 0.02 && Math.abs(p.b - d.b) < 0.02) };
    });
    const haut = 26 / aqTl()[1]; /* reste sur le sable */
    let ch = 0;
    L.forEach((D) => {
      if (D.t.fix || D.t.k || D.t.id.split("#")[0] === "arche") return;
      const c0 = cache(D.x, D.b, D.w, D.h);
      if (c0 < (D.base ? 0.12 : CACHE)) return;
      const b0 = Math.min(haut, Math.max(D.b, dpos(D.t, { p: {} }).b));
      let best = null;
      for (let b = b0; b <= haut; b += 2.5)
        for (let x = 5; x <= 95 - D.w; x += 1.5) {
          const R = { x, b, w: D.w, h: D.h }, c = cache(x, b, D.w, D.h);
          let s = 10 * c + 0.012 * Math.abs(x - D.x) + 0.02 * Math.abs(b - D.b);
          L.forEach((q) => q !== D && (s += 1.5 * commun(R, q)));
          if (c < c0 - 0.05 && (!best || s < best.s)) best = { s, x, b };
        }
      if (!best) return;
      D.x = best.x;
      D.b = best.b;
      e.p = e.p || {};
      e.p[D.t.id] = Object.assign({}, e.p[D.t.id], { x: +best.x.toFixed(2), b: +best.b.toFixed(2), z: D.o.z, r: D.o.r, t: Date.now() });
      ch = 1;
    });
    ch && aqSave(e);
    return !!ch;
  }
  const _r = aquaRefresh;
  aquaRefresh = function () {
    try {
      degager();
    } catch (x) {}
    return _r.apply(this, arguments);
  };
  let T = 0;
  AQ3.surArche = () => {
    clearTimeout(T);
    T = setTimeout(() => {
      try {
        degager() && _r();
      } catch (x) {}
    }, 0);
  };
})();
