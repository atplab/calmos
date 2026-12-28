/* Compost et couleurs rares (v2140, son idée du 25 déc. 2026) : la couleur d'une plante en fleur glisse du naturel à la couleur rare.
   JCO.gamme(base, but, t) : les 4 couleurs de la plante, t de 0 à 1. Le mélange tourne sur la roue des teintes (OKLCh, chemin le plus
   court) pour ne jamais passer par le gris. */
window.JCO = (() => {
  const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), srgb = (v) => Math.round(255 * Math.max(0, Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));
  const lab = (h) => {
    if (h.length < 7) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const hex = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return "#" + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => srgb(v).toString(16).padStart(2, "0")).join("");
  };
  const mel = (a, b, t) => {
    const A = lab(a), B = lab(b), ca = Math.hypot(A[1], A[2]), cb = Math.hypot(B[1], B[2]);
    let ha = Math.atan2(A[2], A[1]), hb = Math.atan2(B[2], B[1]);
    /* un blanc n'a pas de teinte : il prend celle de l'autre */
    if (ca < 0.025) ha = hb;
    if (cb < 0.025) hb = ha;
    let d = hb - ha;
    d > Math.PI ? (d -= 2 * Math.PI) : d < -Math.PI && (d += 2 * Math.PI);
    const c = ca + (cb - ca) * t, h = ha + d * t;
    return hex([A[0] + (B[0] - A[0]) * t, c * Math.cos(h), c * Math.sin(h)]);
  };
  const M = new Map();
  const gamme = (base, but, t) => {
    if (t <= 0) return base;
    if (t >= 1) return but;
    const k = base + "|" + but + "|" + t.toFixed(3);
    let g = M.get(k);
    if (!g) M.size > 300 && M.clear(), M.set(k, (g = base.map((c, i) => mel(c, but[i], t))));
    return g;
  };
  return { gamme };
})();
