function aqSnd(k) {
  try {
    if (!AC || !mg || !prefs().sfx) return;
    "suspended" === AC.state && AC.resume();
    const n = AC.currentTime,
      N = (d) => {
        const b = AC.createBuffer(1, Math.ceil(AC.sampleRate * d), AC.sampleRate),
          a = b.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = 2 * Math.random() - 1;
        const s = AC.createBufferSource();
        return ((s.buffer = b), s);
      },
      G = (v, t0, d) => {
        const g = AC.createGain();
        return (
          g.gain.setValueAtTime(v, t0),
          g.gain.exponentialRampToValueAtTime(0.001, t0 + d),
          g.connect(mg),
          g
        );
      };
    if ("up" === k) {
      const o = AC.createOscillator(),
        g = G(0.055, n, 1.1);
      ((o.type = "sine"),
        o.frequency.setValueAtTime(350, n),
        o.frequency.exponentialRampToValueAtTime(1900, n + 1.05),
        o.connect(g),
        o.start(n),
        o.stop(n + 1.15));
      const r = N(1.1),
        f = AC.createBiquadFilter();
      ((f.type = "bandpass"),
        (f.frequency.value = 3000),
        r.connect(f),
        f.connect(G(0.07, n, 1.1)),
        r.start(n));
    } else {
      const r = N(1.4),
        f = AC.createBiquadFilter();
      ((f.type = "lowpass"),
        f.frequency.setValueAtTime(5000, n),
        f.frequency.exponentialRampToValueAtTime(300, n + 1.2),
        r.connect(f),
        f.connect(G(0.14, n, 1.3)),
        r.start(n));
      const o = AC.createOscillator();
      (o.frequency.setValueAtTime(110, n),
        o.frequency.exponentialRampToValueAtTime(35, n + 0.5),
        o.connect(G(0.155, n, 0.6)),
        o.start(n),
        o.stop(n + 0.7));
      for (let i = 0; i < 26; i++) {
        const t = n + 0.25 + Math.random() * 1.7,
          c = N(0.05),
          h = AC.createBiquadFilter();
        ((h.type = "highpass"),
          (h.frequency.value = 2500 + 3e3 * Math.random()),
          c.connect(h),
          h.connect(G(0.025 + 0.032 * Math.random(), t, 0.05)),
          c.start(t));
      }
    }
  } catch (e) {}
}
function aqFw() {
  const T = document.getElementById("tank");
  if (!T || document.getElementById("aqfw")) return;
  const c = document.createElement("canvas");
  c.id = "aqfw";
  c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:40";
  T.appendChild(c);
  const r = Math.min(2, devicePixelRatio || 1),
    W = (c.width = Math.max(10, T.clientWidth * r)),
    H = (c.height = Math.max(10, T.clientHeight * r)),
    x = c.getContext("2d"),
    o = document.createElement("canvas"),
    fs = Math.min(0.36 * W, 0.2 * H * 1.6);
  ((o.width = W), (o.height = Math.ceil(1.3 * fs)));
  const q = o.getContext("2d");
  ((q.font = "900 " + fs + "px Inter,Arial,sans-serif"),
    (q.textAlign = "center"),
    (q.textBaseline = "middle"),
    (q.fillStyle = "#fff"),
    q.fillText("2027", W / 2, o.height / 2));
  const D = q.getImageData(0, 0, W, o.height).data,
    PT = [],
    st = Math.max(4, Math.round(fs / 22));
  for (let y = 0; y < o.height; y += st)
    for (let X = 0; X < W; X += st) D[4 * (y * W + X) + 3] > 128 && PT.push([X - W / 2, y - o.height / 2]);
  const bx = W / 2, // au milieu : ailleurs, « 2027 » sortait du bassin (v2264)
    by = H * 0.34,
    P = PT.map((p) => ({
      tx: p[0],
      ty: p[1],
      k: ["255,214,90", "255,255,255", "255,138,200", "120,210,255"][(Math.random() * 4) | 0],
      ph: 6.28 * Math.random(),
    })),
    S = [];
  for (let i = 0; i < 46; i++) {
    const a = (6.283 * i) / 46,
      s = (0.25 + 0.55 * Math.random()) * H * 0.5;
    S.push({
      x: 0,
      y: 0,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      k: ["255,200,90", "255,140,140", "140,220,255"][i % 3],
    });
  }
  const t0 = performance.now(),
    RT = 1100,
    BT = 1000,
    HT = 1900,
    FT = 1200;
  aqSnd("up");
  let ex = 0;
  const L = (n) => {
    const e = n - t0;
    if (e > RT + BT + HT + FT || !c.isConnected) return void c.remove();
    x.clearRect(0, 0, W, H);
    if (e < RT) {
      const u = e / RT,
        yy = H - (H - by) * (1 - Math.pow(1 - u, 2)),
        xx = bx + Math.sin(u * 9) * W * 0.012;
      for (let i = 0; i < 14; i++) {
        const f = Math.max(0, u - i * 0.012),
          y2 = H - (H - by) * (1 - Math.pow(1 - f, 2));
        ((x.fillStyle = "rgba(255," + (200 - 8 * i) + ",120," + (0.7 - 0.05 * i).toFixed(2) + ")"),
          x.beginPath(),
          x.arc(xx + (Math.random() - 0.5) * 3 * r, y2, (3.4 - 0.18 * i) * r, 0, 6.283),
          x.fill());
      }
      ((x.fillStyle = "#fff"), x.beginPath(), x.arc(xx, yy, 3.6 * r, 0, 6.283), x.fill());
    } else {
      ex || ((ex = 1), aqSnd("bang"));
      const u = Math.min(1, (e - RT) / BT),
        E = 1 - Math.pow(1 - u, 3),
        f = e < RT + BT + HT ? 1 : Math.max(0, 1 - (e - RT - BT - HT) / FT),
        dr = e > RT + BT + HT ? ((e - RT - BT - HT) / FT) * H * 0.05 : 0;
      if (u < 0.6) {
        ((x.fillStyle = "rgba(255,244,200," + (0.9 - 1.4 * u).toFixed(2) + ")"),
          x.beginPath(),
          x.arc(bx, by, (10 + 90 * u) * r, 0, 6.283),
          x.fill());
      }
      for (const s of S) {
        const d = Math.min(1, (e - RT) / 900);
        ((x.fillStyle = "rgba(" + s.k + "," + (0.9 * (1 - d) * f).toFixed(2) + ")"),
          x.beginPath(),
          x.arc(bx + s.vx * d, by + s.vy * d + d * d * H * 0.1, 2.2 * r * (1 - 0.6 * d), 0, 6.283),
          x.fill());
      }
      for (const p of P) {
        const tw = 0.75 + 0.25 * Math.sin(p.ph + e / 110);
        ((x.fillStyle = "rgba(" + p.k + "," + (f * tw).toFixed(2) + ")"),
          x.beginPath(),
          x.arc(bx + p.tx * E, by + p.ty * E + dr, Math.max(1.4, st * 0.34) * r * (0.5 + 0.5 * E), 0, 6.283),
          x.fill());
      }
    }
    requestAnimationFrame(L);
  };
  requestAnimationFrame(L);
}
