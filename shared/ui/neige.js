const cv = $("#snow");
const x = cv.getContext("2d");
let W;
let H;
const P = [];
const rs = () => {
  ((W = cv.width = innerWidth), (H = cv.height = innerHeight));
};
(rs(), addEventListener("resize", rs));
for (let e = 0; e < 130; e++)
  P.push({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1 + 2.5 * Math.random(),
    v: 0.15 + 0.35 * Math.random(),
    d: 6 * Math.random(),
  });
let sOn = 0;
let sT = 0;
const snow = (e) => {
  // v1789 : sous l'aquarium 3D, Ricochets, l'aventure ou Port-Calmos (plein écran opaque), la neige ne se voit pas : on ne la dessine pas (Bienvenue et Âge non plus)
  if (!prefs().snow || document.hidden || document.querySelector(".aqfs:not(.gdn) .tank.g3on, #rcCv, body.nbjeu, body.dgOn, #av, .fw-bienvenue, .fw-age"))
    return (sOn && (x.clearRect(0, 0, W, H), (sOn = 0)), (sT = 0), setTimeout(snow, 300));
  // v1790 : 20 images/s au lieu de 30 (flocons et bulles lents : même rendu, moitié moins de travail)
  if (sT && e - sT < 48) return requestAnimationFrame(snow);
  {
    const ov = document.querySelector(".peg,.kzg"),
      tg = ov || document.body;
    cv.parentNode !== tg && (ov ? ov.prepend(cv) : document.body.insertBefore(cv, $("#app")));
  }
  const t = (sT && Math.min(4.5, (e - sT) / 16.67)) || 1;
  ((sT = e || 0),
    (sOn = 1),
    x.clearRect(0, 0, W, H),
    (x.fillStyle = `rgba(${Math.round(120 + 135 * (1 - GS))},${Math.round(110 + 145 * (1 - GS))},${Math.round(200 + 55 * (1 - GS))},${(0.5 + 0.2 * (1 - GS)).toFixed(2)})`),
    x.beginPath());
  const a = !!document.querySelector("#stg[data-x]");
  a && (x.fillStyle = `rgba(255,255,255,${(0.92 - 0.1 * GS).toFixed(2)})`);
  let s = 0;
  const xm = sxOn();
  for (let e = 0, n = a ? P.length : xm ? 45 : 18; e < n; e++) {
    const n = P[e];
    if (playing && ++s > 22) break;
    if (!a && !xm) {
      ((n.y -= 0.7 * n.v * t),
        (n.d += 0.004 * t),
        (n.x += 0.3 * Math.sin(n.d) * t),
        n.y < -14 && ((n.y = H + 14), (n.x = Math.random() * W)));
      const R = 1.8 * n.r,
        c = [Math.round(200 - 110 * GS), Math.round(235 - 85 * GS), Math.round(255 - 55 * GS)].join(",");
      (x.beginPath(),
        x.arc(n.x, n.y, R, 0, 7),
        (x.fillStyle = `rgba(${c},.03)`),
        x.fill(),
        (x.strokeStyle = `rgba(${c},${(0.15 + 0.07 * (1 - GS)).toFixed(2)})`),
        (x.lineWidth = 1),
        x.stroke(),
        x.beginPath(),
        x.arc(n.x - 0.35 * R, n.y - 0.35 * R, 0.2 * R + 0.3, 0, 7),
        (x.fillStyle = `rgba(255,255,255,${(0.22 + 0.1 * GS).toFixed(2)})`),
        x.fill());
      continue;
    }
    ((n.y += n.v * t),
      (n.d += 0.004 * t),
      (n.x += 0.25 * Math.sin(n.d) * t),
      n.y > H + 5 && ((n.y = -5), (n.x = Math.random() * W)),
      x.moveTo(n.x + (a ? 1.3 * n.r : n.r), n.y),
      x.arc(n.x, n.y, a ? 1.3 * n.r : n.r, 0, 7));
  }
  (x.fill(),
    a && ((x.strokeStyle = `rgba(110,130,190,${(0.55 * GS).toFixed(2)})`), (x.lineWidth = 1), x.stroke()),
    requestAnimationFrame(snow));
};
