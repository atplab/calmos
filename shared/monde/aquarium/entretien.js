/* Entretien de l’aquarium : il se salit tous les 3 jours, on l’essuie en glissant le doigt (90 % des taches = propre).
   Le filtre et son minijeu de tuyaux ont été retirés (v2091, demandé). */
const AQST = { w: null, c: null, x: null, sx: null, n0: 1, done: false, down: false, last: 0, lx: 0, ly: 0 };

function aqRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function aqStainSync(old) {
  const w = $("#aqstw");
  if (!w) {
    AQST.w = null;
    return;
  }
  if (old && old !== w && old.dataset.on) w.replaceWith(old);
  const cur = $("#aqstw");
  if (cur.dataset.on) return;
  cur.dataset.on = "1";
  aqStainInit(cur);
}

function aqStainInit(wrap) {
  const r = wrap.getBoundingClientRect();
  if (r.width < 20 || r.height < 20) {
    delete wrap.dataset.on;
    return void requestAnimationFrame(() => wrap.isConnected && aqStainSync());
  }
  const cw = Math.round(r.width / 2),
    ch = Math.round(r.height / 2),
    U = Math.min(cw, ch),
    c = document.createElement("canvas");
  ((c.width = cw), (c.height = ch));
  const x = c.getContext("2d"),
    rnd = aqRng(Math.floor((aqRead().wc || 1) / 1000)),
    cols = ["62,118,48", "88,132,40", "104,88,52", "76,104,60", "120,110,60"];
  for (let i = 0; i < 17; i++) {
    const cx = rnd() * cw,
      cy = rnd() * ch,
      col = cols[Math.floor(rnd() * cols.length)],
      n = 3 + Math.floor(rnd() * 4);
    for (let j = 0; j < n; j++) {
      const px = cx + (rnd() - 0.5) * U * 0.24,
        py = cy + (rnd() - 0.5) * U * 0.24,
        rad = U * (0.07 + rnd() * 0.09),
        g = x.createRadialGradient(px, py, 0, px, py, rad);
      (g.addColorStop(0, `rgba(${col},.84)`), g.addColorStop(0.62, `rgba(${col},.66)`), g.addColorStop(1, `rgba(${col},0)`));
      ((x.fillStyle = g), x.beginPath(), x.arc(px, py, rad, 0, 6.2832), x.fill());
    }
  }
  for (let i = 0; i < 34; i++) {
    const px = rnd() * cw,
      py = rnd() * ch,
      rad = U * (0.02 + rnd() * 0.03);
    ((x.fillStyle = `rgba(${cols[i % cols.length]},.8)`), x.beginPath(), x.arc(px, py, rad, 0, 6.2832), x.fill());
  }
  const gw = 36,
    gh = Math.max(8, Math.round((gw * ch) / cw)),
    sm = document.createElement("canvas");
  ((sm.width = gw), (sm.height = gh));
  Object.assign(AQST, { w: wrap, c, x, sx: sm.getContext("2d", { willReadFrequently: true }), sm, gw, gh, cw, ch, U, done: false, down: false });
  wrap.innerHTML = "";
  wrap.appendChild(c);
  wrap.insertAdjacentHTML(
    "beforeend",
    '<div class="aqstp" id="aqstp">Glisse ton doigt pour nettoyer</div><div class="aqsp" id="aqsp">🧽</div>',
  );
  const sp = wrap.querySelector("#aqsp");
  {
    const d = Math.round(Math.max(20, U * 0.15) * 2 * 1.45);
    Object.assign(sp.style, { width: d + "px", height: d + "px", margin: -d / 2 + "px 0 0 " + -d / 2 + "px", fontSize: Math.round(d * 0.82) + "px", lineHeight: d + "px" });
  }
  ((sp.style.left = r.width / 2 + "px"), (sp.style.top = r.height / 2 + "px"));
  /* tout l’aquarium est sale, mais seule la zone entre les informations (haut) et les boutons (bas) compte */
  {
    let bot = 0,
      top = Infinity;
    [".aqhd", ".aqvg", ".aqst", ".gdst"].forEach((q) => {
      const el = document.querySelector(q),
        b = el && el.getBoundingClientRect();
      /* la rangée de vignettes compte aussi quand elle est cachée : elle peut revenir pendant le nettoyage */
      b && b.height && (bot = Math.max(bot, ".aqvg" === q ? el.offsetTop + el.offsetHeight : b.bottom));
    });
    document.querySelectorAll(".aqbar").forEach((el) => {
      const b = el.getBoundingClientRect();
      b.height && (top = Math.min(top, b.top));
    });
    const y0 = Math.max(0, bot - r.top + 8),
      y1 = isFinite(top) ? top - r.top - 6 : r.height;
    let g0 = Math.floor((y0 / r.height) * gh),
      g1 = Math.ceil((y1 / r.height) * gh);
    (g1 - g0 < 6 && ((g0 = 0), (g1 = gh)), (AQST.g0 = Math.max(0, g0)), (AQST.g1 = Math.min(gh, g1)));
    /* la consigne, elle, suit ce qui se voit (rappelée par AQVG.montrer) */
    AQST.stp = () => {
      const e = document.querySelector("#aqstp"),
        h = document.querySelector(".aqvg.cach") && document.querySelector(".aqhd");
      e && (e.style.top = Math.round(h ? Math.max(0, h.getBoundingClientRect().bottom - r.top) + 18 : y0 + 10) + "px");
    };
    AQST.stp();
  }
  AQST.n0 = Math.max(1, aqStainLeft());
  const pos = (e) => {
      const b = AQST.rb || wrap.getBoundingClientRect();
      return [((e.clientX - b.left) * cw) / b.width, ((e.clientY - b.top) * ch) / b.height];
    },
    wipe = (e) => {
      const [px, py] = pos(e),
        b = AQST.rb || wrap.getBoundingClientRect();
      ((sp.style.left = e.clientX - b.left + "px"), (sp.style.top = e.clientY - b.top + "px"), sp.classList.add("go"));
      x.globalCompositeOperation = "destination-out";
      x.lineCap = x.lineJoin = "round";
      x.strokeStyle = "#000";
      x.lineWidth = Math.max(20, U * 0.15);
      x.beginPath();
      x.moveTo(AQST.lx, AQST.ly);
      x.lineTo(px + 0.01, py);
      x.stroke();
      ((AQST.lx = px), (AQST.ly = py));
      const t = performance.now();
      if (t - AQST.last > 300) {
        AQST.last = t;
        aqStainCheck();
      }
    };
  (wrap.addEventListener("pointerdown", (e) => {
    if (AQST.done) return;
    AQST.down = true;
    AQST.rb = wrap.getBoundingClientRect();
    try {
      wrap.setPointerCapture(e.pointerId);
    } catch (_) {}
    [AQST.lx, AQST.ly] = pos(e);
    wipe(e);
    e.preventDefault();
  }),
    wrap.addEventListener("pointermove", (e) => {
      AQST.down && !AQST.done && (wipe(e), e.preventDefault());
    }));
  const up = () => {
    AQST.down && ((AQST.down = false), sp.classList.remove("go"), aqStainCheck());
  };
  (wrap.addEventListener("pointerup", up), wrap.addEventListener("pointercancel", up));
}

function aqStainLeft() {
  const s = AQST;
  s.sx.clearRect(0, 0, s.gw, s.gh);
  s.sx.imageSmoothingQuality = "high";
  s.sx.drawImage(s.c, 0, 0, s.gw, s.gh);
  const d = s.sx.getImageData(0, 0, s.gw, s.gh).data;
  let n = 0;
  for (let y = s.g0; y < s.g1; y++) for (let x = 0; x < s.gw; x++) d[(y * s.gw + x) * 4 + 3] > 70 && n++;
  return n;
}

function aqStainCheck() {
  if (!AQST.w || AQST.done) return;
  const left = aqStainLeft();
  left <= AQST.n0 * 0.1 && aqStainDone();
}

function aqStainDone() {
  const s = AQST;
  if (s.done) return;
  s.done = true;
  const e = aqRead();
  ((e.wc = Date.now()), aqSave(e));
  const w = s.w;
  (w.classList.add("ok"), sfx(523, 0.25), setTimeout(() => sfx(659, 0.25), 140), setTimeout(() => sfx(784, 0.35), 280), vib([15, 30, 15]));
  mt = "m-aq";
  msg("✦ Aquarium tout propre !" + (aqHg(e).length ? " Tes poissons te redonnent des bulles !" : ""));
  setTimeout(() => {
    (w.remove(), (AQST.w = null), aqStatus());
  }, 750);
}

/* Chaque aquarium qui contient des poissons est sale (à essuyer) */
(() => {
  try {
    if (st.get("mig:aqsale2", 0)) return;
    const n = Date.now();
    ["aq", "aq2", "aq3"].forEach((k) => {
      const e = st.get(k, null);
      e && e.f && typeof e.f === "object" && Object.values(e.f).some((v) => v && v.on) && ((e.wc = Math.min(+e.wc || n, n - 4 * 864e5)), (e.at = n), st.set(k, e));
    });
    st.set("mig:aqsale2", 1);
  } catch (_) {}
})();
