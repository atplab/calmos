/* Cartes de tous les aquariums (v2081) : ouvertes seulement par « Voir » d'un aquarium dans le chemin des paliers (cle-de-zeni.js)
   depuis la v2082 ; la pancarte, elle, cache ou montre les vignettes (AQVG, pancarte.js). Sous la pancarte, une carte par aquarium (1 à 6 jusqu'au prochain à ouvrir, Polaire s'il est offert) avec son image, ses poissons, son palier ou son prix.
   Toucher une carte y va (AQJ.set) ; un aquarium verrouillé reste là et montre son palier.
   Aussi ici : AQMES.vignette(v), le décor de fond peint d'un thème (AQFOND) recomposé en 2D avec la caméra de la scène 3D
   (boutique, adoption, profil, clé de Zeni). */
(() => {
  if (!window.AQJ || !window.AQTHEMES) return;
  const J = AQJ, TH = AQTHEMES;
  const calme = () => document.body.classList.contains("calm");
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const css = (c, al = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(",")},${al})`;
  /* ---------- vignettes (décor de fond peint, recomposé une fois par thème) ---------- */
  const CACHE = {};
  const W0 = 480, H0 = 330;
  /* W1 × H1 : autre format (fonds en hauteur de cle-de-zeni.js), pas gardé en mémoire ici */
  function vignette(v, W1, H1) {
    if (!W1 && CACHE[v]) return CACHE[v];
    const c = document.createElement("canvas");
    c.width = W1 || W0;
    c.height = H1 || H0;
    const g = c.getContext("2d");
    if (v === "g" || v === "g2") jardin(g, v);
    else bassin(g, TH[v].id, c.width, c.height);
    return W1 ? c : (CACHE[v] = c);
  }
  function bassin(g, id, W0, H0) {
    if (id === "abysses") return AQGROTTE.vignette(g, W0, H0); /* la caverne a sa propre peinture (fonds-grotte.js) */
    if (AQECRAN.a(id)) return AQECRAN.vignette(id, g, W0, H0);
    const w = (typeof WATER !== "undefined" && WATER.find((x) => x.id === id)) || { c1: "#2f56a8", c2: "#0f2552" },
      c1 = hx(w.c1), c2 = hx(w.c2), wh = [255, 255, 255],
      top = mx(c1, wh, 0.42), mid = mx(c1, wh, 0.08), low = mx(c1, c2, 0.55), bot = mx(c2, c1, 0.15), fog = mx(c1, c2, 0.3);
    const gr = g.createLinearGradient(0, 0, 0, H0);
    gr.addColorStop(0, css(top));
    gr.addColorStop(0.35, css(mid));
    gr.addColorStop(0.75, css(low));
    gr.addColorStop(1, css(bot));
    g.fillStyle = gr;
    g.fillRect(0, 0, W0, H0);
    let F = null;
    try {
      F = window.AQFOND && AQFOND[id] ? AQFOND[id]({ eau: fog, haut: top, bas: c2 }) : null;
    } catch (x) {}
    /* caméra de la scène : (0, 2,2, 10) visant (0, -0,4, 0) ; sol posé à 30 % du bas de l'image (comme fit()) */
    const th = Math.atan2(2.6, 10), sn = Math.sin(th), cs = Math.cos(th),
      fov = (45 / Math.min(1.7, Math.sqrt(W0 / H0)) / 2) * (Math.PI / 180), tf = Math.tan(fov),
      pr = (y, z) => {
        const dy = y - 2.2, dz = z - 10, d = -dy * sn - dz * cs, yc = dy * cs - dz * sn;
        return { y: (H0 / 2) * (1 - yc / (d * tf)), u: H0 / 2 / (d * tf) };
      },
      n = -1 + 2 * 0.3, dz0 = -18.5, sy = 2.2 + (dz0 * (sn - n * cs)) / (cs + n * sn), off = sy + 2.45;
    if (F) {
      const pied = (k) => -2.55 - (F.sol || 0) * k + off;
      /* sol peint vu en perspective (macro du sol, x ±14, z -23…7, sinon la tuile), sous les toiles, comme dans la scène */
      let ys = H0 * 0.8;
      F.plans.forEach((P) => (ys = Math.min(ys, pr(pied(P.k || 1), P.z).y)));
      ys = Math.max(ys, H0 * 0.62);
      const Y = -2.45 + off - 2.2, M = F.macro;
      let T = null;
      if (F.tuile) {
        T = document.createElement("canvas");
        T.width = T.height = 128;
        T.getContext("2d").drawImage(F.tuile, 0, 0, 128, 128);
        g.save();
        g.fillStyle = g.createPattern(T, "repeat");
        g.fillRect(0, ys, W0, H0 - ys);
        g.restore();
      }
      if (M)
        for (let y = Math.floor(ys); y < H0; y++) {
          const nd = (1 - (2 * (y + 0.5)) / H0) * tf, dz = (-Y * (nd * sn + cs)) / (nd * cs - sn), z = 10 + dz;
          if (!(z > -23 && z < 7)) continue;
          const d = -Y * sn - dz * cs, u = H0 / 2 / (d * tf), sr = ((z + 23) / 30) * M.height;
          try {
            g.drawImage(M, 0, Math.min(M.height - 1, sr), M.width, 1, W0 / 2 - 14 * u, y, 28 * u, 1.2);
          } catch (x) {}
        }
      F.plans
        .slice()
        .sort((a, b) => a.z - b.z)
        .forEach((P) => {
          const k = P.k || 1, b = pr(pied(k), P.z), t = pr(pied(k) + P.h * k, P.z), ww = P.w * k * b.u;
          try {
            g.drawImage(P.c, W0 / 2 - ww / 2, t.y, ww, b.y - t.y);
          } catch (x) {}
        });
      const sf = g.createLinearGradient(0, ys, 0, H0);
      sf.addColorStop(0, css(fog, 0.25));
      sf.addColorStop(0.45, css(fog, 0.06));
      sf.addColorStop(1, css(bot, 0.2));
      g.fillStyle = sf;
      g.fillRect(0, ys, W0, H0 - ys);
    }
    /* lumière de surface */
    const lu = g.createRadialGradient(W0 * 0.3, -H0 * 0.1, 0, W0 * 0.3, -H0 * 0.1, H0 * 0.9);
    lu.addColorStop(0, "rgba(255,255,240,.32)");
    lu.addColorStop(1, "rgba(255,255,240,0)");
    g.fillStyle = lu;
    g.fillRect(0, 0, W0, H0);
  }
  function jardin(g, v) {
    const two = v === "g2", gr = g.createLinearGradient(0, 0, 0, H0);
    gr.addColorStop(0, two ? "#8fd8e6" : "#a6e0c4");
    gr.addColorStop(0.6, two ? "#2f8fae" : "#3d9a86");
    gr.addColorStop(1, two ? "#15506e" : "#1f5f55");
    g.fillStyle = gr;
    g.fillRect(0, 0, W0, H0);
    g.fillStyle = two ? "#e8d6b4" : "#d8cda8";
    g.beginPath();
    g.moveTo(0, H0 * 0.8);
    g.quadraticCurveTo(W0 * 0.5, H0 * 0.7, W0, H0 * 0.82);
    g.lineTo(W0, H0);
    g.lineTo(0, H0);
    g.fill();
    const cols = two ? ["#ff8fb4", "#ffb27a", "#c99bff", "#ffd27a"] : ["#6fc28f", "#8fd4a0", "#4fae7a", "#a8dc8a"];
    g.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const x = W0 * (0.08 + i * 0.105), h = H0 * (0.22 + ((i * 37) % 23) / 60), c = cols[i % 4];
      g.strokeStyle = c;
      g.lineWidth = two ? 9 : 7;
      g.beginPath();
      g.moveTo(x, H0 * 0.8);
      g.bezierCurveTo(x - 14, H0 * 0.8 - h * 0.4, x + 14, H0 * 0.8 - h * 0.7, x, H0 * 0.8 - h);
      g.stroke();
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, H0 * 0.8 - h, two ? 8 : 6, 0, Math.PI * 2);
      g.fill();
    }
  }

  /* ---------- données d'un aquarium ---------- */
  const infos = (v) => {
    const ok = !J.OK[v] || J.OK[v](), e = st.get(J.AKF(v), null);
    let nf = 0;
    try {
      nf = e && e.f ? aqOn(e).length : 0;
    } catch (x) {}
    let mf = TH[v].f;
    try {
      J.md() === v && (mf = aqMaxF());
    } catch (x) {}
    return { v, ok, n: J.NC[v], ici: J.md() === v, nf, mf, ach: !ok && J.dispo(v), niv: J.ACH.niv[v], px: J.ACH.prix[v] };
  };
  const carte = (r) => {
    const s = r.ok ? `${r.nf} / ${r.mf} ${T("poissons")}` : r.ach ? T("À acheter") : T("Palier {n}", { n: r.niv });
    return `<button class="aqca${r.ici ? " ici" : r.ok ? "" : r.ach ? " ach" : " lk"}" data-v="${r.v}">${aqImg(r.v)}${r.ici ? `<em>${T("Tu es ici")}</em>` : ""}${r.ok ? "" : aqVerrou(0, r.ach ? r.px : 0)}<span><b>${T(r.n)}</b><small>${s}</small></span></button>`;
  };

  /* ---------- cartes ---------- */
  let el = null, bk = null, fn = null;
  function ouvrir() {
    if (el) return fermer();
    /* depuis le chemin des paliers, on peut être ailleurs que dans le Bassin */
    document.querySelector(".aqfs .aqpan") || aquaScreen();
    const fs = document.querySelector(".aqfs");
    if (!fs || !fs.querySelector(".aqpan")) return;
    bk = window.__calmosBack;
    window.__calmosBack = fn = () => (fermer(), !0);
    el = document.createElement("div");
    el.className = "aqcs" + (calme() ? " clm" : "");
    el.innerHTML = `<div class="aqct" role="dialog" aria-label="Mes aquariums">${J.liste().map(infos).map(carte).join("")}</div>`;
    fs.appendChild(el);
    void el.offsetWidth;
    el.classList.add("on");
    el.addEventListener("click", (e) => {
      const c = e.target.closest(".aqca");
      if (!c) return e.target.closest(".aqct") ? void 0 : fermer();
      if (c.classList.contains("lk")) {
        c.classList.remove("shk");
        void c.offsetWidth;
        c.classList.add("shk");
        try {
          sfx(220, 0.12);
        } catch (x) {}
        return;
      }
      const v = c.dataset.v;
      fermer();
      J.set(v);
    });
    try {
      sfx(560, 0.08);
    } catch (x) {}
  }
  function fermer() {
    if (!el) return;
    const e = el;
    el = null;
    window.__calmosBack === fn && (window.__calmosBack = bk);
    e.classList.remove("on");
    setTimeout(() => e.remove(), 260);
  }
  window.AQMES = { ouvrir, fermer, vignette, prete: (v) => !!CACHE[v] };
  setTimeout(() => Object.assign(act, { aqmes: () => (el ? fermer() : AQVG.basculer()) }), 0);
  addEventListener("keydown", (e) => e.key === "Escape" && fermer());
  /* quitter l'aquarium ferme les cartes */
  new MutationObserver(() => el && !el.isConnected && fermer()).observe(document.getElementById("app") || document.body, { childList: !0 });
})();
