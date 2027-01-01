/* repris tel quel de decor-cerisiers.js et monde-lac.js */
window.PEOUT = (() => {
  const PI2 = Math.PI * 2,
    borne = (x, a, b) => (x < a ? a : x > b ? b : x),
    mix = (a, b, t) => a + (b - a) * t,
    doux = (t) => ((t = borne(t, 0, 1)), t * t * (3 - 2 * t)),
    graine = (n) => () => ((n = (n * 16807) % 2147483647), n / 2147483647),
    al = (R, a, b) => a + R() * (b - a),
    un = (R, l) => l[Math.floor(R() * l.length)];
  const E = { W: 384, H: 780, u: 1, d: 1, t: 0, yw: 260, calme: matchMedia("(prefers-reduced-motion: reduce)").matches };

  const toile = (l, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(l)); c.height = Math.max(1, Math.round(h)); return c; };
  const calque = (l, h, k = E.d) => { const c = toile(l * k, h * k), x = c.getContext("2d"); x.scale(k, k); return { l, h, c, x }; };
  function image(src, l, h) {
    const o = { l, h, c: null };
    o.p = new Promise((ok) => {
      const im = new Image();
      im.onload = () => { const k = Math.min(3, E.d * 1.1); o.c = toile(l * k, h * k); o.c.getContext("2d").drawImage(im, 0, 0, o.c.width, o.c.height); ok(o); };
      im.onerror = () => ok(o);
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(src);
    });
    return o;
  }
  function halo(r, stops) {
    const c = toile(r * 2, r * 2), x = c.getContext("2d"), g = x.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(([o, s]) => g.addColorStop(o, s));
    x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2);
    return { l: r * 2, h: r * 2, c };
  }
  const pose = (x, o, px, py, s = 1, a = 1, r = 0, sy = s) => {
    if (!o || !o.c || a <= 0) return;
    x.save(); x.globalAlpha *= a; x.translate(px, py); r && x.rotate(r); x.scale(s, sy);
    x.drawImage(o.c, -o.l / 2, -o.h / 2, o.l, o.h); x.restore();
  };
  const grad = (x, y0, y1, l) => { const g = x.createLinearGradient(0, y0, 0, y1); l.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const flou = (o, k) => {
    const p = toile(o.c.width / k, o.c.height / k), q = p.getContext("2d");
    q.imageSmoothingQuality = "high"; q.drawImage(o.c, 0, 0, p.width, p.height);
    const c = toile(o.c.width, o.c.height), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(p, 0, 0, c.width, c.height);
    return { l: o.l, h: o.h, c };
  };

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    mel = (a, b, t) => { const p = hex(a), q = hex(b); return "#" + p.map((v, i) => Math.round(mix(v, q[i], t)).toString(16).padStart(2, "0")).join(""); };
  /* la nage : coupé en tranches, une onde grandit vers la queue */
  function nage(x, o, px, py, { s = 1, sens = 1, rot = 0, ph = 0, amp = 1, a = 1, sy = 1 } = {}) {
    if (!o || !o.c || a <= 0) return;
    const N = 14, L = o.l * s, H = o.h * s * sy, raide = 0.3;
    x.save(); x.globalAlpha *= a; x.translate(px, py); rot && x.rotate(rot);
    x.scale(Math.abs(sens) < 0.14 ? 0.14 * (sens < 0 ? -1 : 1) : sens, 1);
    const pli = (t) => { const q = Math.max(0, 1 - t - raide) / (1 - raide); return Math.sin(ph + t * 4.2) * q * q * amp * L * 0.085; };
    for (let i = 0, a0 = pli(0); i < N; i++) {
      const a1 = pli((i + 1) / N), x0 = -L / 2 + (L * i) / N, k = ((a1 - a0) * N) / L, c = a0 - k * x0;
      x.transform(1, k, 0, 1, 0, c);
      x.drawImage(o.c, (o.c.width * i) / N, 0, o.c.width / N, o.c.height, x0, -H / 2, L / N + 0.7, H);
      x.transform(1, -k, 0, 1, 0, -c);
      a0 = a1;
    }
    x.restore();
  }
  function etoile4(x, px, py, r, rot) { x.save(); x.translate(px, py); x.rotate(rot); x.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.36 : r, b = (i * Math.PI) / 4; x.lineTo(Math.cos(b) * q, Math.sin(b) * q); } x.fill(); x.restore(); }
  const DOIGT = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="78" viewBox="0 0 64 78"><path d="M24 12C24 5 34 5 34 12V34C35 29 43 30 43 36C45 32 52 33 52 39C54 36 60 38 60 43V56C60 68 52 75 40 75C28 75 23 70 18 61L8 45C5 39 12 34 17 39L24 46Z" fill="#fff" stroke="#6a3416" stroke-width="3.4" stroke-linejoin="round"/><path d="M34 34V44M43 37V45M52 41V47" stroke="#6a3416" stroke-width="2.4" stroke-linecap="round" opacity=".55"/></svg>`;
  return { E, PI2, borne, mix, doux, graine, al, un, toile, calque, image, halo, pose, grad, flou, mel, nage, etoile4, DOIGT };
})();
