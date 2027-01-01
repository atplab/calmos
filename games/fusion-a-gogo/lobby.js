// Fusion à gogo : lobby immersif (style Galacfish) + décor plein écran en jeu
const PLMDS = [
  ["eau", "Sous l’eau", "Les trésors marins remontent vers la surface.", 15],
  ["", "Fruits", "Un verger, ses amis, et une saison tous les dix niveaux.", 0],
  ["orbite", "Planètes", "Les planètes sont attirées vers le centre.", 35],
  ["noel", "Noël", "Les décorations de Noël tombent au fond du bocal.", 0],
];
function plPal(md) {
  return "orbite" === md ? PLCL : "eau" === md ? PLWC : "noel" === md ? PLXC : PLFC;
}
function plOrb(V, x, y, r, k, md, al) {
  const S = plSpr(k, md, r),
    d = 2.9 * r;
  V.save();
  V.globalAlpha = al == null ? 1 : al;
  V.drawImage(S, x - d / 2, y - d / 2, d, d);
  V.restore();
}
function plMy(V, x, y, r, ts, id) {
  const hu = (ts / 9 + 67 * (id || 0)) % 360,
    g = V.createRadialGradient(x - 0.3 * r, y - 0.3 * r, 0.1 * r, x, y, r);
  g.addColorStop(0, "hsl(" + hu + ",95%,82%)");
  g.addColorStop(1, "hsl(" + ((hu + 50) % 360) + ",75%,42%)");
  V.fillStyle = g;
  V.beginPath();
  V.arc(x, y, r, 0, 7);
  V.fill();
  V.fillStyle = "#fff";
  V.font = "800 " + Math.round(1.1 * r) + "px sans-serif";
  V.textAlign = "center";
  V.textBaseline = "middle";
  V.fillText("?", x, y + 0.05 * r);
}
/* Décor animé : md = "" (fruits), "eau", "orbite" ; o.jar = bocal du lobby ; o.dim = assombri (en jeu) */
function plScn(cv, md, o) {
  o = o || {};
  const V = cv.getContext("2d"),
    R = (a) => {
      const x = Math.sin(a * 9301 + 49297) * 233280;
      return x - Math.floor(x);
    },
    F = [],
    ST = [];
  for (let i = 0; i < (o.dim ? 0 : 11); i++)
    F.push({ x: R(i + 1), y: R(i + 31), k: Math.floor(R(i + 7) * 7), s: 0.4 + 0.6 * R(i + 13), p: 6.3 * R(i + 5) });
  for (let i = 0; i < 90; i++) ST.push({ x: R(i + 101), y: R(i + 201), z: R(i + 301) });
  let W = 0,
    H = 0,
    D = 1,
    J = null;
  const fit = () => {
      D = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth || innerWidth;
      H = cv.clientHeight || innerHeight;
      cv.width = Math.round(W * D);
      cv.height = Math.round(H * D);
      o.jar && (J = jar());
    },
    jar = () => {
      const top = (o.top || 130) + 10,
        bot = H - (o.bot || 190),
        h = Math.max(160, bot - top),
        w = Math.min(W * 0.62, h * 0.78, 300),
        cx = W / 2,
        S = w / 318,
        ks = "orbite" === md ? [6, 5, 4, 3, 3, 2, 1, 1, 0] : [7, 6, 5, 4, 3, 2, 2, 1, 0],
        it = ks.map((k, i) => ({
          k: k,
          r: PLR[k] * S * ("orbite" === md ? 0.84 : 1),
          x: cx + (R(i + 71) - 0.5) * w * 0.5,
          y: top + h * (0.2 + 0.6 * R(i + 91)),
          j: 4 === i,
        })),
        orb = "orbite" === md,
        cy = top + h / 2,
        rad = Math.min(w, h) / 2;
      for (let n = 0; n < 260; n++) {
        for (const q of it) {
          orb
            ? ((q.x += (cx - q.x) * 0.06), (q.y += (cy - q.y) * 0.06))
            : (q.y += "eau" === md ? -4 : 4);
          if (orb) {
            const d = Math.hypot(q.x - cx, q.y - cy);
            d > rad - q.r && ((q.x = cx + ((q.x - cx) * (rad - q.r)) / d), (q.y = cy + ((q.y - cy) * (rad - q.r)) / d));
          } else
            ((q.x = Math.max(cx - w / 2 + q.r, Math.min(cx + w / 2 - q.r, q.x))),
              (q.y = Math.max(top + q.r, Math.min(top + h - q.r, q.y))));
        }
        for (let a = 0; a < it.length; a++)
          for (let b = a + 1; b < it.length; b++) {
            const A = it[a],
              B = it[b],
              dx = B.x - A.x,
              dy = B.y - A.y,
              d = Math.hypot(dx, dy) || 0.01,
              ov = A.r + B.r - d;
            ov > 0 && ((A.x -= (dx / d) * ov * 0.5), (A.y -= (dy / d) * ov * 0.5), (B.x += (dx / d) * ov * 0.5), (B.y += (dy / d) * ov * 0.5));
          }
      }
      return { cx: cx, cy: cy, w: w, h: h, top: top, rad: rad, it: it };
    },
    bg = (ts) => {
      let g = V.createLinearGradient(0, 0, 0, H);
      if ("eau" === md) {
        [
          [0, "#43c6ef"],
          [0.45, "#1784cc"],
          [1, "#08306e"],
        ].forEach((s) => g.addColorStop(s[0], s[1]));
        V.fillStyle = g;
        V.fillRect(0, 0, W, H);
        V.save();
        for (let i = 0; i < 5; i++) {
          const x = W * (0.12 + 0.2 * i) + 30 * Math.sin(ts / 2600 + i),
            gr = V.createLinearGradient(0, 0, 0, H * 0.8);
          gr.addColorStop(0, "rgba(255,255,255,.2)");
          gr.addColorStop(1, "rgba(255,255,255,0)");
          V.fillStyle = gr;
          V.beginPath();
          V.moveTo(x - 14, 0);
          V.lineTo(x + 18, 0);
          V.lineTo(x + 90, H * 0.8);
          V.lineTo(x + 10, H * 0.8);
          V.fill();
        }
        V.strokeStyle = "rgba(4,40,70,.55)";
        V.lineCap = "round";
        for (let i = 0; i < 9; i++) {
          const x = W * R(i + 501),
            hh = 50 + 90 * R(i + 601);
          V.lineWidth = 5 + 4 * R(i + 701);
          V.beginPath();
          V.moveTo(x, H + 4);
          for (let y = 0; y < hh; y += 8) V.lineTo(x + 7 * Math.sin(ts / 900 + y / 18 + i), H - y);
          V.stroke();
        }
        V.restore();
        V.strokeStyle = "rgba(255,255,255,.45)";
        V.lineWidth = 1;
        for (let i = 0; i < 18; i++) {
          const y = H - ((ts / (16 + 10 * R(i + 801)) + H * R(i + 901)) % (H + 20)),
            x = W * R(i + 851) + 6 * Math.sin(ts / 500 + i);
          V.beginPath();
          V.arc(x, y, 2 + 3 * R(i + 951), 0, 7);
          V.stroke();
        }
      } else if ("orbite" === md) {
        [
          [0, "#0a0724"],
          [0.55, "#1b1250"],
          [1, "#2c0f4a"],
        ].forEach((s) => g.addColorStop(s[0], s[1]));
        V.fillStyle = g;
        V.fillRect(0, 0, W, H);
        [
          [0.2, 0.3, "rgba(120,80,255,.16)"],
          [0.8, 0.62, "rgba(255,90,170,.12)"],
          [0.5, 0.85, "rgba(60,160,255,.12)"],
        ].forEach((n) => {
          const gr = V.createRadialGradient(W * n[0], H * n[1], 4, W * n[0], H * n[1], 0.6 * Math.max(W, H) * 0.5);
          gr.addColorStop(0, n[2]);
          gr.addColorStop(1, "rgba(0,0,0,0)");
          V.fillStyle = gr;
          V.fillRect(0, 0, W, H);
        });
        for (const s of ST) {
          V.fillStyle = "rgba(255,255,255," + (0.25 + 0.6 * Math.abs(Math.sin(ts / (700 + 900 * s.z) + 9 * s.x))) + ")";
          V.fillRect(s.x * W, s.y * H, 1 + s.z * 1.6, 1 + s.z * 1.6);
        }
      } else {
        [
          [0, "#1c1442"],
          [0.5, "#4a2f70"],
          [0.82, "#b8667a"],
          [1, "#f0a27f"],
        ].forEach((s) => g.addColorStop(s[0], s[1]));
        V.fillStyle = g;
        V.fillRect(0, 0, W, H);
        const mx = W * 0.8,
          my = H * 0.12,
          mg = V.createRadialGradient(mx, my, 4, mx, my, 70);
        mg.addColorStop(0, "rgba(255,240,210,.9)");
        mg.addColorStop(0.25, "rgba(255,230,200,.35)");
        mg.addColorStop(1, "rgba(255,230,200,0)");
        V.fillStyle = mg;
        V.beginPath();
        V.arc(mx, my, 70, 0, 7);
        V.fill();
        for (const s of ST.slice(0, 40)) {
          V.fillStyle = "rgba(255,255,255," + 0.4 * Math.abs(Math.sin(ts / 900 + 9 * s.x)) + ")";
          V.fillRect(s.x * W, s.y * H * 0.45, 1.4, 1.4);
        }
        [
          [0.86, "#3a2558", 0.0],
          [0.92, "#24183f", 2.0],
        ].forEach((L) => {
          V.fillStyle = L[1];
          V.beginPath();
          V.moveTo(0, H);
          for (let x = 0; x <= W; x += 12) V.lineTo(x, H * L[0] + 18 * Math.sin(x / 70 + L[2]) + 10 * Math.sin(x / 31));
          V.lineTo(W, H);
          V.fill();
        });
        for (let i = 0; i < 14; i++) {
          const x = W * R(i + 1001) + 20 * Math.sin(ts / 1700 + i),
            y = H * (0.55 + 0.4 * R(i + 1101)) + 14 * Math.cos(ts / 1300 + i),
            a = 0.5 + 0.5 * Math.sin(ts / 400 + 3 * i);
          V.fillStyle = "rgba(255,230,140," + 0.8 * a + ")";
          V.shadowColor = "#ffd36b";
          V.shadowBlur = 8;
          V.beginPath();
          V.arc(x, y, 1.8, 0, 7);
          V.fill();
        }
        V.shadowBlur = 0;
      }
    },
    flt = (ts) => {
      for (const f of F) {
        const sz = (o.jar ? 9 : 7) + 12 * f.s;
        let x = f.x * W + 16 * Math.sin(ts / 2400 + f.p),
          y;
        if ("eau" === md) y = H + 30 - ((ts * 0.012 * f.s + f.y * (H + 60)) % (H + 60));
        else if ("orbite" === md) {
          const a = ts / (9e3 / f.s) + f.p;
          ((x = W / 2 + Math.cos(a) * W * (0.3 + 0.3 * f.y)), (y = H / 2 + Math.sin(a) * H * (0.2 + 0.25 * f.x)));
        } else y = ((ts * 0.01 * f.s + f.y * (H + 60)) % (H + 60)) - 30;
        plOrb(V, x, y, sz, f.k, md, o.dim ? 0.35 : 0.55);
      }
    },
    jd = (ts) => {
      const j = J,
        orb = "orbite" === md;
      V.save();
      if (orb) {
        const gr = V.createRadialGradient(j.cx, j.cy, 10, j.cx, j.cy, j.rad);
        gr.addColorStop(0, "rgba(255,220,180,.18)");
        gr.addColorStop(1, "rgba(120,140,255,.08)");
        V.fillStyle = gr;
        V.beginPath();
        V.arc(j.cx, j.cy, j.rad + 4, 0, 7);
        V.fill();
        V.strokeStyle = "rgba(210,230,255,.7)";
        V.lineWidth = 3;
        V.stroke();
      } else {
        const x0 = j.cx - j.w / 2 - 6,
          y0 = j.top - 16,
          w = j.w + 12,
          h = j.h + 22;
        V.fillStyle = "eau" === md ? "rgba(10,50,110,.35)" : "rgba(10,12,40,.35)";
        V.beginPath();
        V.roundRect ? V.roundRect(x0, y0, w, h, 26) : V.rect(x0, y0, w, h);
        V.fill();
        V.strokeStyle = "rgba(220,236,255,.7)";
        V.lineWidth = 3;
        V.stroke();
        V.fillStyle = "rgba(255,255,255,.12)";
        V.fillRect(x0 + 12, y0 + 20, 8, h - 40);
      }
      V.restore();
      const rot = orb ? ts / 4e3 : 0;
      for (const q of j.it) {
        const dx = q.x - j.cx,
          dy = q.y - j.cy,
          x = j.cx + dx * Math.cos(rot) - dy * Math.sin(rot),
          y = j.cy + dx * Math.sin(rot) + dy * Math.cos(rot) + 2 * Math.sin(ts / 700 + q.x);
        q.j ? plJk(V, x, y, q.r, ts, orb ? "o" : "eau" === md ? "e" : "f", Math.sin(ts / 1500) * 0.3) : plOrb(V, x, y, q.r, q.k, md);
      }
    };
  fit();
  const ro = () => fit();
  addEventListener("resize", ro);
  const loop = (ts) => {
    if (!cv.isConnected || (o.alive && !o.alive())) return (removeEventListener("resize", ro), cv.isConnected && cv.remove());
    (cv.clientWidth !== W || cv.clientHeight !== H) && fit();
    V.setTransform(D, 0, 0, D, 0, 0);
    bg(ts);
    flt(ts);
    o.dim && ((V.fillStyle = "rgba(4,6,24,.32)"), V.fillRect(0, 0, W, H));
    J && jd(ts);
    requestAnimationFrame(loop);
  };
  // Première image dessinée tout de suite (sinon le fond clair de la page apparaît une image : flash)
  try {
    (V.setTransform(D, 0, 0, D, 0, 0), bg(performance.now()), flt(performance.now()), o.dim && ((V.fillStyle = "rgba(4,6,24,.32)"), V.fillRect(0, 0, W, H)), J && jd(performance.now()));
  } catch (e) {}
  requestAnimationFrame(loop);
}
/* Décor derrière la partie */
function plBg(md) {
  const o = $("#plbgc");
  o && o.remove();
  const c = document.createElement("canvas");
  c.id = "plbgc";
  c.className = "plbgc";
  document.body.appendChild(c);
  plScn(c, md, { dim: 1, alive: () => !!document.querySelector(".pg-planetes") });
}
function plLvInfo() {
  const e = "planetes",
    eau = nl(e) >= 1e9, // Sous l'eau et Fruits : sans fin
    cle = "eau" === plMd() ? "fge:n" : "fgv:n",
    s = (t) => st.get(ckey(e) + ":" + t, !1) || (eau && t >= NLM && t < st.get(cle, 0)),
    n = (t) => !s(t) && st.get("k:" + ckey(e).slice(2) + ":" + t, !1),
    A = (() => {
      /* on montre 60 niveaux, puis dix de plus que les derniers joués */
      if (!eau) return nl(e);
      let a = 60;
      while ([...Array(10).keys()].some((t) => s(a - 10 + t) || n(a - 10 + t))) a += 10;
      return a;
    })(),
    K = [...Array(A).keys()],
    o = K.findIndex((t) => !s(t) && !n(t)),
    i = K.findIndex(n);
  return { A: A, T: eau ? "" : "/" + A, s: s, n: n, o: o, l: o >= 0 ? o : i >= 0 ? i : A - 1, c: K.filter(s).length };
}
function plHub() {
  const md = plMd(),
    L = plLvInfo(),
    io = infOk("planetes"),
    ib = infBest("planetes"),
    M = PLMDS.find((m) => m[0] === md),
    I = (d) => `<svg class="infic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,
    tab = (m) => {
      const ok = plUnl(m[0]),
        [f, w] = plCn(),
        n = f + w;
      return `<button class="${m[0] === md ? "on" : ""}${ok ? "" : " lk"}" data-a="plMode" data-v="${m[0]}"><i class="plti plti-${m[0] || "f"}"></i><b>${m[1]}</b>${ok ? "" : `<small>🔒 ${Math.min(n, m[3])}/${m[3]}</small>`}</button>`;
    };
  ((cur = "planetes"), nv("games"), theme("planetes"), ($("#nav").hidden = !0), (app.dataset.hub = "planetes"));
  app.innerHTML = `<div class="gfw plw" id="plw" data-m="${md || "f"}"><canvas id="plsc" aria-hidden="true"></canvas>
 <div class="gflt">${bk("home")}<div class="gflw plttl"><b>Fusion à gogo</b><small>${T("Mode {x}", { x: T(M[1]) })}</small></div><div class="chip">🫧 ${FLX()}</div></div>
 <div class="pltabs">${PLMDS.filter((m) => ("noel" === m[0]) === sxOn()).map(tab).join("")}</div>
 <p class="pltag">${window.FGE && L.c && ("eau" === md ? !st.get("fge:vu", 0) : !md && !st.get("fgv:vu", 0)) ? "Tous les niveaux sont refaits, rejoue-les !" : M[2]}</p>
 <div class="gflc"><button class="gfl-p gfl-big" data-a="play" data-v="${L.l}">${L.o >= 0 || L.n(L.l) ? "Jouer le niveau " + (L.l + 1) : "Rejouer le niveau " + L.A}</button><button class="gfl-b gfl-n" data-a="plLv" aria-label="Choisir un niveau"><b>Niveau ${L.l + 1} ▾</b><small><i>✓</i> ${L.c}${L.T}</small></button></div>
 <div class="gflside plsl"><button class="gfl-i" style="--c:#ff8ad8" data-a="rulesGo" aria-label="Règles">${I("M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5V5.5M9 8h7M9 12h5")}<span>Règles</span></button><button class="gfl-i" style="--c:#ffd86b" data-a="infBd" data-v="planetes" aria-label="Classement">${IC_LB}<span>Top</span></button></div>
 <div class="gflside"><button class="gfl-i" style="--c:#8affc1" data-a="plCtl" aria-label="Changer les contrôles">${I(plTap() ? "M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z" : "M5 12h14M15 8l4 4-4 4M9 8l-4 4 4 4")}<span>${plTap() ? "Toucher" : "Glisser"}</span></button><button class="gfl-i" style="--c:#b69cff" data-a="${io ? "infGo" : "plInfLk"}" data-v="planetes" aria-label="Mode infini">${I("M5 12c0-2.5 2-4 4-4 4 0 6 8 10 8 2 0 4-1.5 4-4s-2-4-4-4c-4 0-6 8-10 8-2 0-4-1.5-4-4z")}<span>${io ? (ib ? ib + " pts" : "Infini") : "🔒 Infini"}</span></button><button class="gfl-i" style="--c:#7fe0ff" data-a="plObj" aria-label="Objets spéciaux">${I("M12 3l2.6 5.6 6 .7-4.5 4 1.3 6L12 16.3 6.6 19.3l1.3-6-4.5-4 6-.7z")}<span>Objets</span></button></div>
 <div class="gflp" id="gflp" hidden></div></div>`;
  scrollTo(0, 0);
  const w = $("#plw");
  plScn($("#plsc"), md, { jar: 1, top: 170, bot: 200, alive: () => app.contains(w) });
  w.addEventListener("pointerdown", (e) => {
    const p = $("#gflp");
    p && !p.hidden && !e.target.closest("#gflp,[data-a=plLv],[data-a=plObj]") && plCls();
  });
}
function plCls() {
  const p = $("#gflp");
  p && !p.hidden && (p.classList.add("out"), setTimeout(() => ((p.hidden = !0), p.classList.remove("out")), 230));
}
function plPanel(k, h) {
  const p = $("#gflp");
  if (!p) return null;
  if (!p.hidden && p.dataset.k === k) return (plCls(), null);
  ((p.dataset.k = k), (p.hidden = !1), p.classList.remove("out"), (p.innerHTML = h));
  return p;
}
((act.plLv = () => {
  const L = plLvInfo(),
    sc = window.FGE && ["eau", ""].includes(plMd()) ? FGE.N : 0, // Sous l'eau et Fruits : chaque niveau montre sa scène
    p = plPanel(
      "l",
      `<h3>Choisir un niveau <small>✓ ${L.c}${L.T}</small><button class="gfx" data-a="plLvX" aria-label="Fermer">✕</button></h3><div class="gflg">${[...Array(L.A).keys()].map((t) => `<button class="lv ${t < sc ? "fgv " : ""}${L.s(t) ? "d" : L.n(t) ? "sk" : t === L.o ? "nx" : "far"}" style="--i:${t}" data-a="play" data-v="${t}" aria-label="Niveau ${t + 1}">${t < sc ? `<canvas data-n="${t}" aria-hidden="true"></canvas><b>${t + 1}</b>` : t + 1}</button>`).join("")}</div>`,
    );
  if (!p) return;
  sc && FGE.vignettes(p.querySelectorAll(".fgv canvas"), 0, "" === plMd() ? 1 : 0);
  const c = p.querySelector(".nx") || [...p.querySelectorAll(".lv.d")].pop();
  c && (p.scrollTop = Math.max(0, c.offsetTop - p.clientHeight / 2 + 30));
}),
  (act.plLvX = () => plCls()),
  (act.plInfLk = () => msg("Mode infini : termine 10 niveaux (" + infDone("planetes") + " / 10).")),
  (act.plObj = () => {
    if (["eau", ""].includes(plMd()) && window.FGE) {
      /* les surprises des scènes (eau/scene.js), avec leurs vrais dessins */
      const v = "" === plMd() ? 1 : 0,
        r = v ? [
        ["papillon", "Le papillon", "Fabrique ce qu’il montre dans sa bulle : il te laisse sa fleur."],
        ["fleur", "La fleur", "Elle va avec n’importe quel fruit."],
        ["glacon", "Le glaçon", "Deux fusions, et il fond : son fruit est libre."],
        ["abeille", "Les abeilles", "De temps en temps, elles font grandir un fruit."],
        ["nuage", "Le nuage", "Quand il pleut, les fruits mouillés grandissent."],
      ] : [
        ["ami", "Ami de passage", "Fabrique ce qu’il montre dans sa bulle : il te laisse une étoile."],
        ["etoile", "Étoile de mer", "Elle va avec n’importe quel objet."],
        ["cadeau", "Bulle cadeau", "Lance un objet dessus pour l’ouvrir."],
        ["huitre", "Huître", "Fusionne à côté : elle s’ouvre et donne ce qu’elle garde."],
        ["raie", "Raie", "Quand elle passe, tout se mélange doucement."],
      ];
      const p = plPanel(
        "o",
        `<h3>Surprises<button class="gfx" data-a="plLvX" aria-label="Fermer">✕</button></h3><div class="plobj">${r.map((x) => `<div><canvas data-o="${x[0]}" width="144" height="144"></canvas><p><b>${x[1]}</b><span>${x[2]}</span></p></div>`).join("")}</div>`,
      );
      return void (p && p.querySelectorAll("canvas[data-o]").forEach((c) => FGE.surprise(c, v)));
    }
    const md = plMd(),
      f = PLSPN["orbite" === md ? "o" : "eau" === md ? "e" : "noel" === md ? "n" : "f"],
      r = [
        ["j", f[0], "Unique en son genre : fusionne avec n’importe quel objet."],
        ["m", f[1], "eau" === md ? "Ses couleurs changent sans arrêt : la surprise se dévoile en remontant." : "Ses couleurs changent sans arrêt : la surprise se dévoile en tombant."],
        ["g", f[2], "Points bonus. Seulement dans les niveaux où il faut faire un score."],
        ["b", f[3], "Repousse tout autour à l’impact."],
      ];
    plPanel(
      "o",
      `<h3>Objets spéciaux<button class="gfx" data-a="plLvX" aria-label="Fermer">✕</button></h3><div class="plobj">${r.map((x) => `<div><canvas data-o="${x[0]}" width="96" height="96"></canvas><p><b>${x[1]}</b><span>${x[2]}</span></p></div>`).join("")}</div>`,
    );
    const go = (ts) => {
      const cs = document.querySelectorAll("#gflp[data-k=o] canvas[data-o]");
      if (!cs.length || $("#gflp").hidden) return;
      cs.forEach((c) => {
        const V = c.getContext("2d"),
          k = c.dataset.o,
          mm = "orbite" === md ? "o" : "eau" === md ? "e" : "f";
        (V.setTransform(1, 0, 0, 1, 0, 0), V.clearRect(0, 0, 96, 96), V.setTransform(2, 0, 0, 2, 0, 0));
        "j" === k
          ? plJk(V, 24, 25, 15, ts, mm, Math.sin(ts / 1500) * 0.3)
          : "m" === k
            ? plMy(V, 24, 24, 16, ts, 3)
            : (plOrb(V, 24, 24, 16, 4, md),
              "g" === k
                ? ((V.strokeStyle = "#ffd34a"),
                  (V.lineWidth = 2.5),
                  V.beginPath(),
                  V.arc(24, 24, 15, 0, 7),
                  V.stroke(),
                  (V.fillStyle = "rgba(255,235,140," + (0.3 + 0.25 * Math.sin(ts / 260)) + ")"),
                  V.beginPath(),
                  V.arc(24, 24, 16, 0, 7),
                  V.fill(),
                  (V.fillStyle = "#fff6c0"),
                  (V.font = "700 12px sans-serif"),
                  (V.textAlign = "center"),
                  (V.textBaseline = "middle"),
                  V.fillText("✦", 24, 25))
                : "noel" === md
                  ? (V.save(), V.translate(24, 24), plPet(V, 16, ts), V.restore())
                  : ((V.fillStyle = "rgba(18,18,40,.88)"),
                  V.beginPath(),
                  V.arc(24, 24, 16, 0, 7),
                  V.fill(),
                  (V.font = "18px sans-serif"),
                  (V.textAlign = "center"),
                  (V.textBaseline = "middle"),
                  V.fillText("💣", 24, 25)));
      });
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }));
(() => {
  const _h = hub;
  hub = function (e) {
    return "planetes" === e ? plHub() : _h.apply(this, arguments);
  };
})();

/* bascule des contrôles tactiles (glisser / toucher pour placer) */
act.plCtl = () => {
  st.set("pl:tap", plTap() ? 0 : 1);
  // Mise à jour du bouton sur place (sans redessiner le lobby, qui faisait clignoter l'écran en noir)
  const b = document.querySelector('[data-a="plCtl"]');
  if (b) {
    const t = plTap(),
      sv = b.querySelector("svg"),
      sp = b.querySelector("span");
    sp && (sp.textContent = t ? "Toucher" : "Glisser");
    sv && (sv.outerHTML = `<svg class="infic" viewBox="0 0 24 24" aria-hidden="true"><path d="${t ? "M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z" : "M5 12h14M15 8l4 4-4 4M9 8l-4 4 4 4"}"/></svg>`);
  } else plHub();
  gToast(plTap() ? "Contrôles : l’objet se place là où tu touches" : "Contrôles : glisse depuis n’importe où pour déplacer l’objet");
};
