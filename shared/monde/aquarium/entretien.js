/* Entretien de l’aquarium :
   1) l’aquarium se salit tous les 3 jours : on l’essuie en glissant le doigt (90 % des taches = propre) ;
   2) le filtre se change tous les 7 jours via un minijeu de tuyauterie (style Pipe Mania, mode infini). */

/* ---------- 1. Taches à essuyer ---------- */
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
  msg("✦ Aquarium tout propre !" + (aqMt(e).f <= 0 ? " Il faut encore changer le filtre." : aqHg(e).length ? " Tes poissons te redonnent des bulles !" : ""));
  setTimeout(() => {
    (w.remove(), (AQST.w = null), aqStatus());
  }, 750);
}

/* ---------- 2. Minijeu de tuyauterie du filtre (une seule partie par nettoyage) ---------- */
const PPD = { 1: [-1, 0, 4], 2: [0, 1, 8], 4: [1, 0, 1], 8: [0, -1, 2] };
const PPB = { s: 5, e: 3, t: 7, x: 15 };
const PPP = { s: "M50 0V100", e: "M50 0V50H100", t: "M50 0V100M50 50H100", x: "M50 0V100M0 50H100" };
const PPA = { 1: 0, 2: 90, 4: 180, 8: 270 };
const ppRot = (m, k) => {
  for (let i = 0; i < (k & 3); i++) m = ((m << 1) | (m >> 3)) & 15;
  return m;
};
const ppBit = (dy, dx) => (dy < 0 ? 1 : dx > 0 ? 2 : dy > 0 ? 4 : 8);
let PPG = null;
const PPS = { fixed: false };

function ppTile(c, r) {
  const W = innerWidth - 40,
    H = innerHeight - 220;
  return Math.max(34, Math.min(84, Math.floor(Math.min(W / c, H / (r + 2)))));
}

function ppDims(lv) {
  const T = [
    [3, 4],
    [3, 5],
    [4, 5],
    [4, 5],
    [4, 6],
    [5, 6],
    [5, 7],
  ];
  let [c, r] = T[Math.min(lv, T.length) - 1];
  while (ppTile(c, r) < 56 && (r > 3 || c > 3)) r > c + 1 ? r-- : c > 3 ? c-- : r--;
  return { c, r };
}

function ppGen(lv) {
  const { c, r } = ppDims(lv),
    rnd = Math.random,
    c0 = Math.floor(rnd() * c);
  let c1 = Math.floor(rnd() * c);
  if (c > 1 && c1 === c0) c1 = (c0 + 1 + Math.floor(rnd() * (c - 1))) % c;
  const manh = r + Math.abs(c1 - c0),
    al = [0, 2, 2, 4, 4, 6, 6, 8][Math.min(lv - 1, 7)],
    find = (lo, hi) => {
      const seen = new Set(),
        cur = [];
      let nodes = 0;
      const dfs = (y, x) => {
        if (++nodes > 3000 || cur.length >= hi) return false;
        (cur.push([y, x]), seen.add(y * c + x));
        if (y === r - 1 && x === c1) {
          if (cur.length >= lo) return true;
        } else
          for (const d of [1, 2, 4, 8].sort(() => rnd() - 0.5)) {
            const [dy, dx] = PPD[d],
              ny = y + dy,
              nx = x + dx;
            if (ny < 0 || ny >= r || nx < 0 || nx >= c || seen.has(ny * c + nx)) continue;
            if (dfs(ny, nx)) return true;
          }
        (cur.pop(), seen.delete(y * c + x));
        return false;
      };
      return dfs(0, c0) ? cur.slice() : null;
    };
  let path = null;
  for (let i = 0; i < 60 && !path; i++) path = find(manh, manh + al);
  if (!path) path = find(0, 1e9);
  const cells = Array.from({ length: r * c }, () => ({ type: null, k: 0, blk: false, sol: false })),
    onPath = new Set(path.map(([y, x]) => y * c + x)),
    tee = lv < 4 ? 0 : Math.min(0.2, 0.06 + (lv - 4) * 0.03),
    cross = lv < 6 ? 0 : 0.03,
    block = lv < 3 ? 0 : Math.min(0.12, 0.04 + (lv - 3) * 0.015);
  path.forEach(([y, x], i) => {
    const p = path[i - 1],
      n = path[i + 1],
      m = (p ? ppBit(p[0] - y, p[1] - x) : 1) | (n ? ppBit(n[0] - y, n[1] - x) : 4),
      q = rnd(),
      o = cells[y * c + x];
    o.sol = true;
    let M = m;
    if (q < tee) {
      const free = [1, 2, 4, 8].filter((b) => !(m & b));
      ((o.type = "t"), (M = m | free[Math.floor(rnd() * free.length)]));
    } else if (q < tee + cross) ((o.type = "x"), (M = 15));
    else o.type = m === 5 || m === 10 ? "s" : "e";
    let ks = 0;
    while (ppRot(PPB[o.type], ks) !== M && ks < 4) ks++;
    o.ks = ks % 4;
  });
  cells.forEach((o, i) => {
    if (onPath.has(i)) return;
    if (rnd() < block) o.blk = true;
    else {
      const w = rnd();
      o.type =
        lv < 4 ? (w < 0.5 ? "e" : w < 0.85 ? "s" : null) : w < 0.42 ? "e" : w < 0.72 ? "s" : w < 0.92 ? "t" : w < 0.95 ? "x" : null;
      o.k = Math.floor(rnd() * 4);
    }
  });
  cells.forEach((o) => o.sol && (o.k = (o.ks + 1 + Math.floor(rnd() * 3)) % 4));
  const g = { c, r, c0, c1, cells, lv, done: false, path };
  for (let guard = 0; guard < 30 && ppFlow(g).ok; guard++) {
    const [py, px] = path[1 + Math.floor(rnd() * (path.length - 2))];
    cells[py * c + px].k++;
  }
  return g;
}

function ppMask(g, y, x) {
  const o = g.cells[y * g.c + x];
  return o && o.type ? ppRot(PPB[o.type], o.k) : 0;
}

function ppFlow(g) {
  const wet = new Set(),
    q = [];
  if (ppMask(g, 0, g.c0) & 1) (q.push([0, g.c0]), wet.add(g.c0));
  while (q.length) {
    const [y, x] = q.shift(),
      m = ppMask(g, y, x);
    for (const d of [1, 2, 4, 8])
      if (m & d) {
        const [dy, dx, op] = PPD[d],
          ny = y + dy,
          nx = x + dx;
        if (ny < 0 || ny >= g.r || nx < 0 || nx >= g.c || wet.has(ny * g.c + nx)) continue;
        if (ppMask(g, ny, nx) & op) (wet.add(ny * g.c + nx), q.push([ny, nx]));
      }
  }
  return { wet, ok: wet.has((g.r - 1) * g.c + g.c1) && !!(ppMask(g, g.r - 1, g.c1) & 4) };
}

/* tuyau transparent d’aquarium : verre, eau à l’intérieur, raccords métalliques aux extrémités */
const ppCollar = (deg) =>
  `<g transform="rotate(${deg} 50 50)"><rect class="pc" x="24" y="0" width="52" height="12" rx="4"/><rect class="pcl" x="28" y="3" width="44" height="3" rx="1.5"/></g>`;
const ppTube = (d, dirs, hub) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="pg" d="${d}"/><path class="pi" d="${d}"/><path class="pw" d="${d}"/><path class="ph" d="${d}" transform="translate(-7 -7)"/>${hub ? '<circle class="pj" cx="50" cy="50" r="21"/><circle class="pb" cx="50" cy="50" r="6"/>' : ""}${dirs.map((b) => ppCollar(PPA[b])).join("")}</svg>`;
const ppPiece = (type) => ppTube(PPP[type], [1, 2, 4, 8].filter((b) => PPB[type] & b), "s" !== type);
const ppSponge =
  '<rect x="30" y="58" width="40" height="30" rx="9" fill="#ffd76a" stroke="#e0a93a" stroke-width="2"/><circle cx="41" cy="68" r="3" fill="#e0a93a"/><circle cx="55" cy="66" r="2.4" fill="#e0a93a"/><circle cx="60" cy="78" r="3.2" fill="#e0a93a"/><circle cx="43" cy="80" r="2.2" fill="#e0a93a"/>';
const ppIn =
  ppTube("M50 54V100", [], false).replace("</svg>", `${ppCollar(180)}<rect class="pbox" x="20" y="4" width="60" height="50" rx="14"/><path class="pbar" d="M32 18h36M32 28h36M32 38h36"/></svg>`);
const ppOut = ppTube("M50 0V46", [], false).replace(
  "</svg>",
  `${ppCollar(0)}<rect class="pbox" x="20" y="46" width="60" height="50" rx="14"/>${ppSponge.replace(/y="58"/, 'y="54"')}</svg>`,
);

function ppRender() {
  const g = PPG,
    ov = $("#aqpp");
  if (!g || !ov) return;
  const t = ppTile(g.c, g.r),
    bd = $("#aqpp-bd");
  bd.dataset.clean = "";
  bd.style.cssText = `--c:${g.c};--r:${g.r};--t:${t}px`;
  let h = `<div class="pt io w" style="grid-row:1;grid-column:${g.c0 + 1}">${ppIn}</div>`;
  g.cells.forEach((o, i) => {
    const y = Math.floor(i / g.c) + 2,
      x = (i % g.c) + 1;
    h += o.blk
      ? `<div class="pt blk" style="grid-row:${y};grid-column:${x}"><span>🪨</span></div>`
      : o.type
        ? `<button class="pt" data-i="${i}" style="grid-row:${y};grid-column:${x};--k:${o.k}" aria-label="Tuyau">${ppPiece(o.type)}</button>`
        : `<div class="pt em" style="grid-row:${y};grid-column:${x}"></div>`;
  });
  h += `<div class="pt io" id="aqpp-out" style="grid-row:${g.r + 2};grid-column:${g.c1 + 1}">${ppOut}</div>`;
  bd.innerHTML = h;
  $("#aqpp-lv").textContent = "Niveau " + g.lv;
  $("#aqpp-h").textContent = "Touche les tuyaux pour les tourner : l’eau sale doit rejoindre le filtre.";
  $("#aqpp-end").hidden = true;
  ppWet();
}

function ppWet() {
  const g = PPG,
    f = ppFlow(g);
  document.querySelectorAll("#aqpp-bd .pt[data-i]").forEach((e) => e.classList.toggle("w", f.wet.has(+e.dataset.i)));
  const o = $("#aqpp-out");
  return (o && o.classList.toggle("w", f.ok), f.ok);
}

function ppWin() {
  const g = PPG;
  if (g.done) return;
  g.done = true;
  $("#aqpp-bd").dataset.clean = "1";
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => sfx(f, 0.3), 120 * i));
  vib([20, 40, 20]);
  try {
    st.set("aqpl", g.lv + 1);
  } catch (_) {}
  if (!PPS.fixed) {
    PPS.fixed = true;
    const e = aqRead();
    ((e.fc = Date.now()), aqSave(e));
  }
  $("#aqpp-h").textContent = "Filtre changé ! L’eau ressort toute propre ✨";
  $("#aqpp-end").hidden = false;
  const x = $(".aqpp-x");
  x && (x.hidden = true);
}

function aqPipeOpen() {
  if ($("#aqpp")) return;
  PPS.fixed = false;
  const lv = Math.max(1, Math.min(8, +st.get("aqpl", 1) || 1));
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="aqpp" id="aqpp" role="dialog" aria-label="Changer le filtre"><div class="aqpp-bub" aria-hidden="true">${"<i></i>".repeat(8)}</div><div class="aqpp-hd"><div><b>🧽 Change le filtre</b><small id="aqpp-lv"></small></div><button class="aqpp-x" data-pp="x">Plus tard</button></div><p class="aqpp-h" id="aqpp-h"></p><div class="aqpp-board" id="aqpp-bd"></div><div class="aqpp-end" id="aqpp-end" hidden><button class="aqpp-b" data-pp="x">Terminer</button></div></div>`,
  );
  $("#aqpp").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-pp]"),
      t = ev.target.closest(".pt[data-i]");
    if (b) aqPipeClose();
    else if (t && PPG && !PPG.done) {
      const o = PPG.cells[+t.dataset.i];
      (o.k++, t.style.setProperty("--k", o.k), sfx(330 + (o.k % 4) * 40, 0.08), vib(8));
      ppWet() && ppWin();
    }
  });
  addEventListener("resize", ppResize);
  PPG = ppGen(lv);
  ppRender();
}

function ppResize() {
  const bd = $("#aqpp-bd");
  bd && PPG && bd.style.setProperty("--t", ppTile(PPG.c, PPG.r) + "px");
}

function aqPipeClose() {
  const ov = $("#aqpp");
  (ov && ov.remove(), removeEventListener("resize", ppResize), (PPG = null));
  try {
    $("#tank") ? aquaRefresh() : aqStatus();
  } catch (_) {}
}

/* Tous les aquariums sales et filtre à nettoyer dès maintenant (une seule fois) */
(() => {
  try {
    if (st.get("mig:aqfiltre1", 0)) return;
    const n = Date.now();
    ["aq", "aq2", "aq3"].forEach((k) => {
      const e = st.get(k, null);
      e && e.f && typeof e.f === "object" && ((e.fc = Math.min(+e.fc || n, n - 8 * 864e5)), (e.wc = Math.min(+e.wc || n, n - 4 * 864e5)), (e.at = n), st.set(k, e));
    });
    st.set("mig:aqfiltre1", 1);
  } catch (_) {}
})();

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
