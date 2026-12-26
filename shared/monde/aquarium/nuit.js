/* Nuit en couleur (v2043, demandé : « le mélange » des maquettes du 22 déc. 2026).
   1. Nuit bleue : le voile multiplie le décor au lieu de le recouvrir d'un bleu gris ; une teinte par monde. Il est peint dans
      l'eau 3D (scene-3d.js, voileN) : pas de couche de plus dans la page. Sans 3D, .skn fait la même chose (--n1 à --n4).
   2. Clair de lune : une toile fixe (lune, rayons, nappe sur le sable, plancton) peinte aussi dans l'eau 3D (luneN) ; la
      lumière de surface .aq3r est masquée la nuit.
   3. Lueurs vivantes : de petits points dessinés DANS le SVG des plantes et des coraux (classe .lu) : ils suivent la décoration
      quand elle ondule, quand on la déplace, l'agrandit ou la tourne.
   Rien n'est animé ici (mode calme inchangé), rien n'est dessiné le jour ; l'aube et le crépuscule fondent avec --sun.
   scene-3d.js appelle AQNUIT.maj (bassin branché, puis toutes les 15 images) et AQNUIT.pal (sable, lumières, fontaine). */
const AQNUIT = (() => {
  /* v : teintes du voile de haut en bas ; lune : lumière ; lu : lueurs ; sable : force r,v,b ; l : lumières des animaux ;
     kl : force de la lune ; d : on voit le disque de la lune */
  const P = {
    lagon: { v: ["#5a88c6", "#3068ac", "#264f8c", "#26467c"], lune: "220,235,255", lu: ["#7df0ff", "#ffd1f0", "#b8fff0"], sable: [0.86, 0.95, 1.12], l: ["#b4d2f6", "#e6f0ff", "#7fd0ff"], d: 1, grotte: 1 },
    atlantide: { v: ["#5b9fc4", "#29799f", "#1f5f8a", "#1f4d78"], lune: "205,238,255", lu: ["#7dffe0", "#9fe8ff", "#c8fff0"], sable: [0.8, 0.98, 1.1], l: ["#a8dcea", "#dff2ff", "#6fe0e0"], d: 1, grotte: 1 },
    zen: { v: ["#8d8fce", "#6a63ac", "#574f93", "#4a4482"], lune: "255,232,246", lu: ["#ffd9ee", "#ffe2a0", "#c8d4ff"], sable: [0.92, 0.86, 1.1], l: ["#c8c4f0", "#fff0f8", "#b79be0"], grotte: 1 },
    abysses: { v: ["#a48be0", "#8a76dc", "#8a74e0", "#9a86ea"], lune: "190,170,255", lu: ["#7af6e2", "#c79bff", "#ff9be6"], sable: [1.15, 0.42, 0.8], l: ["#a79af0", "#c8b8ff", "#56f0da"], kl: 0.55, grotte: 1 }, /* grotte : ni voile ni lune par-dessus, la nuit est dans le décor (fonds-grotte.js, fonds-ecran.js) */
    recif: { v: ["#6496dc", "#3565bc", "#304c9e", "#343f8a"], lune: "215,232,255", lu: ["#5ff2ff", "#ff9fd6", "#b6ff9f"], sable: [0.86, 0.9, 1.14], l: ["#b0ccf8", "#e8eeff", "#6fc8ff"], d: 1, grotte: 1 },
    etoiles: { v: ["#9a86dc", "#7f70d2", "#7a6cd0", "#8376d4"], lune: "232,214,255", lu: ["#ffe9b0", "#c0b4ff", "#ffb8ee"], sable: [1, 0.95, 1.15], l: ["#c0b2ff", "#f0e2ff", "#93a4ff"], kl: 0.45 },
    polaire: { v: ["#6a9aca", "#4274b0", "#345c88", "#325482"], lune: "225,242,255", lu: ["#a0fff0", "#c8dcff", "#d8b8ff"], sable: [0.78, 0.94, 1.14], l: ["#bcdcf6", "#eef6ff", "#9fe0ff"], d: 1 },
  };
  P.mangrove = { v: ["#a99ae0", "#7f78c8", "#6660ac", "#6e64a8"], lune: "255,226,200", lu: ["#ffe89a", "#d8ff9a", "#ffc29a"], sable: [0.9, 0.86, 1.1], l: ["#c8b8e8", "#ffe8d0", "#ffb09a"] };
  P.noel = P.polaire;
  const pal = (w) => P[w] || P.lagon;
  const L = 0.8, K = 1.25; /* force de la lune ; pixels de toile par pixel d'écran */

  /* eau sale, vue la nuit : les teintes de .aq3t (scene-3d.css) multipliées par le voile du monde */
  const fois = (a, h) => `rgb(${a.map((x, i) => Math.round((x * parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16)) / 255)).join()})`;
  const sale = (v) => [[150, 132, 84], [100, 84, 50]].map((c, i) => `--sn${i + 1}:${fois(c, v[i % 2 ? 3 : 1])}`).join(";");

  const css = document.createElement("style");
  css.textContent =
    Object.keys(P).map((k) => `.tank[data-w="${k}"]{${P[k].v.map((c, i) => `--n${i + 1}:${c}`).join(";")};${sale(P[k].v)}}`).join("") +
    `.dc .lu{display:none}.tank:not([data-ph="day"]) .dc .lu{display:inline;opacity:calc(1 - var(--sun,1))}` +
    /* Arche engloutie : les runes s'allument (leur pulsation d'origine continue) */
    `.tank:not([data-ph="day"]) .dc[data-id="arche"] .dpr-run path{stroke:#eafffa;stroke-width:1.3}.tank:not([data-ph="day"]) .dc[data-id="arche"] .dpr-run circle{fill:#7dffe0;fill-opacity:.5}`;
  document.head.appendChild(css);

  const rng = (a) => () => (a = (a * 16807) % 2147483647) / 2147483647;
  const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join();

  /* ---------- toile du clair de lune ---------- */
  function halo(g, x, y, R, c, a, sy = 1) {
    g.save();
    g.translate(x, y);
    g.scale(1, sy);
    const d = g.createRadialGradient(0, 0, 0, 0, 0, R);
    [[0, 1], [0.2, 0.62], [0.4, 0.32], [0.6, 0.14], [0.8, 0.04], [1, 0]].forEach(([p, k]) => d.addColorStop(p, `rgba(${c},${a * k})`));
    g.fillStyle = d;
    g.fillRect(-R, -R, 2 * R, 2 * R);
    g.restore();
  }
  function dessiner(cv, w, W, H, px) {
    const M = pal(w), k = L * (M.kl || 1), r = rng(7), mx = (W * px) / 100, S = Math.min(W, H * 0.62), s = px > 50 ? -1 : 1;
    cv.width = Math.round(W * K);
    cv.height = Math.round(H * K);
    const g = cv.getContext("2d");
    g.scale(K, K);
    halo(g, mx, -10, H * 0.52, M.lune, 0.3 * k + 0.06);
    halo(g, mx, 16, S * 0.34, M.lune, 0.34 * k);
    /* rayons : peints à 1/7 puis agrandis, leurs bords deviennent flous sans filtre */
    const q = 7, m = document.createElement("canvas");
    m.width = Math.ceil(W / q);
    m.height = Math.ceil(H / q);
    const h = m.getContext("2d");
    h.scale(1 / q, 1 / q);
    const n = Math.max(9, Math.round(W / 46));
    for (let i = 0; i < n; i++) {
      const x0 = mx + (i - (n - 1) / 2) * (S * 0.095) + (r() - 0.5) * 18, w0 = 9 + r() * 17, ln = H * (0.5 + r() * 0.3), a = (0.06 + r() * 0.09) * k,
        dx = (x0 - mx) * 0.22 + s * H * 0.1, d = h.createLinearGradient(0, 0, 0, ln);
      d.addColorStop(0, `rgba(${M.lune},${a})`);
      d.addColorStop(0.6, `rgba(${M.lune},${a * 0.5})`);
      d.addColorStop(1, `rgba(${M.lune},0)`);
      h.fillStyle = d;
      h.beginPath();
      h.moveTo(x0, -4);
      h.lineTo(x0 + w0, -4);
      h.lineTo(x0 + w0 * 2.5 + dx, ln);
      h.lineTo(x0 + dx, ln);
      h.fill();
    }
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(m, 0, 0, W, H);
    /* la lune, ronde et douce, vue à travers l'eau */
    if (M.d) {
      const R = S * 0.085, y = H * 0.17, d = g.createRadialGradient(mx, y, 0, mx, y, R);
      halo(g, mx, y, S * 0.26, M.lune, 0.4);
      [[0, 0.5], [0.45, 0.48], [0.62, 0.4], [0.76, 0.24], [0.88, 0.09], [1, 0]].forEach(([p, a]) => d.addColorStop(p, `rgba(${p < 0.5 ? "250,253,255" : M.lune},${a})`));
      g.fillStyle = d;
      g.beginPath();
      g.arc(mx, y, R, 0, 7);
      g.fill();
    }
    /* nappe de lune sur le sable */
    halo(g, mx + s * W * 0.16, H * 0.76, S * 0.62, M.lune, 0.26 * k, 0.36);
    /* plancton : un voile qui serpente, et quelques grains près du sable */
    const c = M.lu.map(rvb), nb = Math.round(Math.min(2.2, W / 412) * 30);
    for (let i = 0; i < nb; i++) {
      const p = r(), x = W * p, y = H * (0.44 + 0.1 * Math.sin(p * 5.2 + 1) + (r() + r() - 1) * 0.13), t = c[Math.floor(r() * 3)];
      if (r() < 0.22) {
        const z = 1 + r();
        halo(g, x, y, z * 5.5, t, 0.36);
        halo(g, x, y, z * 1.9, "255,255,255", 0.7);
      } else halo(g, x, y, 2.4 + r() * 2.6, t, 0.42 + r() * 0.24);
    }
    for (let i = 0; i < nb * 0.55; i++) halo(g, W * r(), H * (0.66 + r() * 0.32), 1.8 + r() * 2.2, c[0], 0.36 + r() * 0.28);
  }

  /* ---------- lueurs dans les plantes et les coraux ---------- */
  const LUIT = () => new Set((window.AQPLANTES || []).concat("algues", "oursins", "tubicoles", "phospho", "cristaux", "geode", "roseaulum", "corailae"));
  const MEM = {}; /* id de la décoration → [[n° de la forme, SVG de la lueur]], calculé une seule fois */
  let luit = null, defs = null, defsW = "";
  function degrades(w) {
    if (!defs) {
      defs = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      defs.setAttribute("width", 0);
      defs.setAttribute("height", 0);
      defs.setAttribute("aria-hidden", "true");
      defs.style.cssText = "position:absolute;pointer-events:none";
      document.body.appendChild(defs);
    }
    if (defsW === w) return;
    defsW = w;
    defs.innerHTML = pal(w).lu.map((c, i) => `<radialGradient id="aqlu${i}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".3" stop-color="${c}" stop-opacity=".34"/><stop offset=".65" stop-color="${c}" stop-opacity=".09"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("");
  }
  const formes = (s) => [...s.querySelectorAll("path,circle,ellipse")];
  function calculer(s, id) {
    const vb = s.viewBox.baseVal, u = Math.max(vb.width, vb.height) / 100, base = s.getScreenCTM(), out = [], pris = [];
    if (!base || !vb.width) return null; /* pas encore affiché : on réessaiera */
    const inv = base.inverse(), h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7), r = rng(h + 1);
    const vu = new Map();
    const visible = (e) => {
      for (let p = e; p && p !== s; p = p.parentNode) {
        if (!vu.has(p)) {
          const c = getComputedStyle(p);
          vu.set(p, !/^(defs|clipPath|mask|symbol|pattern)$/.test(p.nodeName) && c.display !== "none" && +c.opacity > 0.05 && !/\b(d2nuit|dpr-(xban|xpet|xmo|xsc|d2pla))\b/.test(p.getAttribute("class") || "")); /* ni lampes, ni petits poissons, pétales ou étincelles */
        }
        if (!vu.get(p)) return !1;
      }
      return !0;
    };
    const F = formes(s).map((e, i) => {
      try {
        if (!visible(e)) return null;
        const L = e.getTotalLength(), m = inv.multiply(e.getScreenCTM());
        if (!(L > 5 * u)) return null;
        /* le bout de la forme : son point le plus haut */
        let b = null;
        for (let k = 0; k <= 14; k++) {
          const p = e.getPointAtLength((L * k) / 14), q = p.matrixTransform(m);
          if (!b || q.y < b.q.y) b = { p, q };
        }
        /* ni l'ombre au sol, ni ce qui sort du cadre */
        if (b.q.y > vb.y + vb.height * 0.84 || b.q.y < vb.y - 4 * u || b.q.x < vb.x || b.q.x > vb.x + vb.width) return null;
        return { i, e, p: b.p, q: b.q, o: r() + ((b.q.y - vb.y) / vb.height) * 0.5 };
      } catch (x) {
        return null;
      }
    }).filter(Boolean).sort((a, b) => a.o - b.o);
    for (const f of F) {
      if (out.length >= 8) break;
      if (pris.some((q) => Math.hypot(q.x - f.q.x, q.y - f.q.y) < 13 * u)) continue;
      pris.push(f.q);
      const z = (0.75 + r() * 0.5) * u, tr = f.e.getAttribute("transform"), x = f.p.x.toFixed(1), y = f.p.y.toFixed(1), c = (h + (out.length % 3 === 2 ? 1 : 0)) % 3;
      out.push([f.i, `<g class="lu"${tr ? ` transform="${tr}"` : ""}><circle cx="${x}" cy="${y}" r="${(7.5 * z).toFixed(1)}" fill="url(#aqlu${c})"/><circle cx="${x}" cy="${y}" r="${(1.05 * z).toFixed(2)}" fill="#fff" fill-opacity=".9"/></g>`]);
    }
    return out;
  }
  function lueurs(t) {
    const N = t.querySelectorAll(".dc[data-id]:not(.lgo):not(.luok)");
    if (!N.length) return;
    luit = luit || LUIT();
    N.forEach((s) => {
      const id = s.dataset.id.split("#")[0];
      if (luit.has(id)) {
        /* dessin accordé au fond (accord-fonds.js) : son pied ajoute des formes, donc d'autres numéros */
        const k = s.querySelector('[clip-path*="#acf"]') ? id + "*" : id, m = MEM[k] || (MEM[k] = calculer(s, id));
        if (!m) return;
        const f = formes(s);
        m.forEach(([i, h]) => f[i] && f[i].insertAdjacentHTML("afterend", h));
      }
      s.classList.add("luok");
    });
  }

  /* t : bassin ; w : thème ; g : jour (1) → nuit (0) ; W × H : fenêtre. Rend la toile du clair de lune, que scene-3d.js pose
     dans l'eau 3D (cle change quand elle est redessinée). Ne fait rien le jour. */
  let cv = null, cle = "";
  function maj(t, w, g, W, H) {
    if (!t || g >= 1 || !W || !H) return null;
    /* la lune avance avec l'heure ; nuit forcée (thème sombre) : elle reste à droite */
    const m = parseFloat(t.style.getPropertyValue("--mx")) || 50, x = skyP() === "night" ? 60 : Math.round((22 + (m / 100) * 40) / 4) * 4, k = [w, W, H, x].join();
    degrades(w);
    lueurs(t);
    if (P[w] && P[w].grotte) return null;
    cv = cv || document.createElement("canvas");
    if (cle !== k) (cle = k), dessiner(cv, w, W, H, x);
    return { cv, cle };
  }
  return { pal, maj };
})();
