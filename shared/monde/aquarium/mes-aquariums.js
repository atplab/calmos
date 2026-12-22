/* Écran « Mes aquariums » (refonte étape 4, partie 4) : carrousel de tous les bassins.
   - Liste verticale, deux cartes par écran : une carte par aquarium (1 à 6, Polaire s'il est offert) puis les deux
     jardins ; toucher une carte ouvre ce bassin.
   - Vignette = le décor de fond peint du thème (AQFOND) recomposé en 2D, avec la même caméra que la scène 3D.
   - Aquarium verrouillé : vignette en silhouette, cadenas et palier d'ouverture.
   - Ouvert depuis le bouton en tête des onglets (jardins.js) ou le nom de l'aquarium ; AQJ.set change d'aquarium.
   - Mode calme : simple fondu. */
(() => {
  if (!window.AQJ || !window.AQTHEMES) return;
  const J = AQJ, TH = AQTHEMES;
  const calme = () => document.body.classList.contains("calm");
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mx = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const css = (c, al = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(",")},${al})`;
  const NIV = { d: 30, e: 40, f: 50 };
  const TXT = {
    a: "Eau claire et sable blanc corallien",
    b: "Ruines englouties · une arche que les poissons traversent",
    c: "Koï et bambous · pont de bois, pluie douce",
    d: "Eau sombre · les animaux brillent",
    e: "Corail tropical · bancs de poissons",
    f: "Ciel étoilé · sable de poussière d’étoile",
    po: "Sous la banquise · offert avec le Pack Polaire",
    g: "Des plantes à faire pousser et à récolter",
    g2: "Coraux et plantes du lagon",
  };
  const fr = (n) => String(n).replace(".", ",");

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

  /* ---------- données d'un bassin ---------- */
  const etat = (v) => {
    const e = st.get(J.AKF(v), null);
    return e && e.f && typeof e.f === "object" ? e : { f: {}, d: {} };
  };
  const infos = (v) => {
    const ok = !J.OK[v] || J.OK[v](), gd = v === "g" || v === "g2", T = TH[v], e = etat(v);
    const r = { v, ok, gd, n: J.NM[v], num: J.NUM[v], ici: J.md() === v };
    if (gd) {
      const o = e.p || {};
      r.pl = Object.keys(o).length;
      return r;
    }
    let nf = 0, nd = 0, h = 0;
    try {
      nf = aqOn(e).length;
      nd = aqDecN(e);
      (window.AQHARM[T.id] || []).forEach((id) => {
        e.d && e.d[id] === 1 && h++;
        h += (e.dc && e.dc[id]) || 0;
      });
    } catch (x) {}
    const tl = (window.AQVUE && AQVUE.TAILLES[v]) || [1, 1];
    Object.assign(r, { nf, nd, mf: T.f, mdc: T.d, h: Math.min(20, h), tl, niv: (J.ACH && J.ACH.niv[v]) || NIV[v] });
    r.ach = !ok && !!(J.dispo && J.dispo(v));
    r.px = J.ACH && J.ACH.prix[v];
    return r;
  };
  const liste = () =>
    J.MD.filter((v) => v !== "g" && v !== "g2" && (v !== "po" || J.OK.po())).map(infos);

  /* ---------- écran ---------- */
  const IC = {
    l: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    f: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12c2.5-4.5 7-6 11.5-3.2L19.5 6v12l-5-2.8C10 18 5.5 16.5 3 12z"/></svg>',
    d: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-9M12 12c0-3.5 2.5-6 6-6 0 3.5-2.5 6-6 6zM12 15c0-3-2.2-5-5.5-5 0 3 2.2 5 5.5 5z"/></svg>',
    s: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    h: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z"/></svg>',
  };
  const carte = (r) => {
    const tag = r.gd ? "Jardin" : r.v === "po" ? "Pack Polaire" : "Aquarium " + r.num;
    let bas;
    const PX = (n) => n.toLocaleString("fr-FR") + " 🫧";
    if (r.ach) bas = `<p class="aqm-lk aqm-ach">${IC.s}<span>Palier ${r.niv} atteint · <b>${PX(r.px)}</b></span></p>`;
    else if (!r.ok)
      bas = `<p class="aqm-lk">${IC.l}<span>${r.niv ? (r.px ? "À acheter dès le <b>palier " + r.niv + "</b>" : "S’ouvre au <b>palier " + r.niv + "</b>") : r.v === "g2" ? "S’ouvre en décorant l’aquarium 1" : "Pas encore ouvert"}</span></p>`;
    else if (r.gd) bas = `<p class="aqm-st"><span>${IC.d}<b>${r.pl}</b> plante${r.pl > 1 ? "s" : ""}</span></p>`;
    else
      bas = `<p class="aqm-st"><span>${IC.f}<b>${r.nf}<i>/${r.mf}</i></b></span><span>${IC.d}<b>${r.nd}<i>/${r.mdc}</i></b></span><span class="${r.h ? "on" : ""}">${IC.h}<b>+${r.h} %</b></span></p>`;
    return `<article class="aqm-c${r.ok ? "" : r.ach ? " lk ach" : " lk"}${r.ici ? " ici" : ""}${r.gd ? " gd" : ""}" data-v="${r.v}" aria-label="${r.n}${r.ok ? "" : " (verrouillé)"}">
      <div class="aqm-v"><canvas width="${W0}" height="${H0}" aria-hidden="true"></canvas>${r.ok ? "" : `<div class="aqm-sil${r.ach ? " ach" : ""}">${r.ach ? IC.s : IC.l}${r.ach ? `<b>${PX(r.px)}</b>` : r.niv ? `<b>Palier ${r.niv}</b>` : ""}</div>`}${r.ici ? '<em class="aqm-ici">Tu es ici</em>' : ""}${!r.gd ? `<em class="aqm-tl">${fr(r.tl[0])} × ${fr(r.tl[1])}</em>` : ""}</div>
      <div class="aqm-i"><div class="aqm-r"><div><small>${tag}</small><h3>${r.n}</h3></div><span class="aqm-o${r.ach ? " ach" : ""}">${r.ici ? "Ici" : r.ok ? "Ouvrir" : r.ach ? "Acheter" : IC.l}</span></div><p class="aqm-t">${TXT[r.v] || ""}</p>${bas}</div></article>`;
  };
  let el = null, bk = null;
  function ouvrir() {
    if (el) return;
    bk = window.__calmosBack;
    window.__calmosBack = () => (fermer(), !0);
    const L = liste();
    el = document.createElement("div");
    el.className = "aqmes" + (calme() ? " clm" : "");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Mes aquariums");
    el.innerHTML = `<div class="aqm-h"><h2>Mes aquariums</h2><button class="aqm-x" type="button" aria-label="Fermer">×</button></div><div class="aqm-car">${L.map(carte).join("")}</div>`;
    document.body.appendChild(el);
    const car = el.querySelector(".aqm-car"), cs = [...car.children];
    /* vignettes : une par image pour ne pas bloquer l'ouverture */
    cs.forEach((c, i) =>
      setTimeout(() => {
        const cv = c.querySelector("canvas");
        cv && cv.getContext("2d").drawImage(vignette(c.dataset.v), 0, 0);
        c.classList.add("pr");
      }, 30 + i * 40),
    );
    /* l'aquarium ouvert en haut de la liste (sauf en fin de liste) */
    const i0 = Math.max(0, cs.findIndex((c) => c.classList.contains("ici")));
    requestAnimationFrame(() => {
      car.scrollTop = cs[i0].offsetTop - car.offsetTop - 4;
      el && el.classList.add("on");
    });
    /* un toucher sur une carte ouvre l'aquarium (navigation rapide) */
    el.addEventListener("click", (e) => {
      const t = e.target;
      if (t.closest(".aqm-x") || t === el) return fermer();
      const c = t.closest(".aqm-c");
      if (!c) return;
      if (c.classList.contains("ici")) return fermer();
      if (c.classList.contains("ach")) {
        fermer();
        setTimeout(() => J.set(c.dataset.v), calme() ? 0 : 60);
        return;
      }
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
      c.classList.add("go");
      setTimeout(() => {
        fermer();
        setTimeout(() => J.set(v), calme() ? 0 : 60);
      }, calme() ? 0 : 140);
    });
    try {
      sfx(560, 0.08);
    } catch (x) {}
  }
  function fermer() {
    if (!el) return;
    const e = el;
    el = null;
    window.__calmosBack = bk;
    e.classList.remove("on");
    setTimeout(() => e.remove(), 320);
  }
  window.AQMES = { ouvrir, fermer, vignette };
  setTimeout(() => Object.assign(act, { aqmes: ouvrir }), 0);
  /* toucher le nom de l'aquarium ouvre aussi l'écran */
  document.addEventListener("click", (e) => {
    const t = e.target;
    t instanceof Element && t.closest(".aqfs .aqh1") && !document.body.classList.contains("aqovw") && ouvrir();
  });
  /* retour Android / Échap : ferme l'écran */
  addEventListener("keydown", (e) => e.key === "Escape" && el && fermer());
  /* quitter l'aquarium ferme l'écran */
  new MutationObserver(() => el && !document.querySelector(".aqfs") && fermer()).observe(document.getElementById("app") || document.body, { childList: !0 });
})();
