/* Les gestes du jardin (v2092, « Les 5 », sa demande du 23 déc. 2026) : facultatifs, un seul proposé à la fois, rien ne meurt.
   1. planter pour vrai : loupe.js (appelé par JD.planter) ;
   2. désherber : une algue pousse entre deux places, on tire doucement dessus jusqu'à ce que la racine lâche ;
   3. tailler : une plante en fleur a des feuilles fanées, on les coupe (loupe.js) ; 1 fois sur 3 (1 sur 2 pour une coquette), une bouture de couleur rare ;
   4. composter : algues et feuilles vont dans le gros coquillage de la barre ; 1 compost = 2 h de pousse en moins (ou des bulles
      2 h plus tôt si la plante est en fleur) ; on le glisse sur une plante, ou on touche le coquillage puis les plantes ;
   5. bouquet : 3 à 5 fleurs, pour l'aquarium ou un ami (bouquet.js) ; une fleur cueillie repousse en 24 h.
   État (clé jd) : ev = { t, n } : une algue ou une feuille fanée toutes les 4 h, 3 en attente au plus, montrées une par une ;
   pk = compost (l'ancien plancton, gardé tel quel) ; x.cu = fleur cueillie à ; bq = bouquet posé ; bqj = jour où il a été proposé. */
(() => {
  if (!window.COINJ || !window.CJL) return;
  const J = JD, D = JDD, F = D.F, G = COINJ.GESTE, H = 36e5, IV = 4 * H, MAXE = 3, MAXC = 99;
  const $1 = (q) => document.querySelector(q), jour = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const hash = (a, b) => {
    let h = 2166136261;
    for (const c of a + "|" + b) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    h ^= h >>> 15;
    return (Math.imul(h, 2246822519) >>> 0) / 4294967296;
  };
  const son = (f, d) => {
    try {
      sfx(f, d);
    } catch (e) {}
  };
  const pulse = (t) => {
    try {
      vib(t);
    } catch (e) {}
  };
  const pk = (s) => Math.max(0, +s.pk || 0);

  /* ---------- dessins ---------- */
  const svg = (d, vb = "0 0 48 48") => `<svg viewBox="${vb}" aria-hidden="true">${d}</svg>`;
  /* algue brune à arracher : base en (30, 78), racines dessous (visibles une fois arrachée) */
  /* longs filaments bruns qui se couchent, comme du fucus : lanières plates, nervure claire, petites vésicules au bout */
  const BRINS = [[-19, 34, -9, 3.4], [-12, 56, 8, 4], [14, 47, 9, 3.6], [21, 26, 7, 3], [-4, 74, -9, 4.4], [6, 63, 10, 4]];
  const ALGUE =
    `<g class="rac"><path d="M30 77c-3 5-8 6-11 11M30 77c-1 6-3 9-3 15M30 77c1 6 4 8 6 14M30 77c4 4 8 5 12 10M24 84l-5-1M36 84l5 0" stroke="#8a6a3a" stroke-width="2.200" fill="none" stroke-linecap="round"/></g><g class="bri">` +
    BRINS.map(([x, h, c, w], i) => {
      const a = 30 + x * 0.22, b = 30 + x, y = 78 - h, K = ["#6d6a2a", "#857b34", "#77702c"][i % 3], dx = Math.sign(c) * w;
      /* lanière : deux bords qui ondulent ensemble et se rejoignent en pointe */
      const bord = (o, r) => `${r ? "" : `M${F(a + o)} 79`}C${F(a + c + o)} ${F(78 - h * 0.34)} ${F(b - c + o)} ${F(78 - h * 0.64)} ${F(b + c * 0.3)} ${F(y)}`;
      const nerv = `M${F(a)} 78C${F(a + c)} ${F(78 - h * 0.34)} ${F(b - c)} ${F(78 - h * 0.64)} ${F(b + c * 0.3)} ${F(y + 3)}`;
      const f = [0.5, 0.78].map((u, q) => {
        const v = 1 - u, X = v * v * v * a + 3 * v * v * u * (a + c) + 3 * v * u * u * (b - c) + u * u * u * (b + c * 0.3), Y = v * v * v * 78 + 3 * v * v * u * (78 - h * 0.34) + 3 * v * u * u * (78 - h * 0.64) + u * u * u * y, o = (q ? 1 : -1) * Math.sign(c), l = h * 0.17;
        return `<path d="M${F(X)} ${F(Y)}q${F(o * l * 0.5)} ${F(-l * 0.9)} ${F(o * l)} ${F(-l)}q${F(-o * l * 0.1)} ${F(l * 0.8)} ${F(-o * l)} ${F(l * 1.25)}Z" fill="${K}"/><circle cx="${F(X + o * l * 0.82)}" cy="${F(Y - l * 0.72)}" r="${F(1.3 + l * 0.06)}" fill="#b5a850"/>`;
      }).join("");
      return `<path d="${bord(-w, 0)}C${F(b - c + w)} ${F(78 - h * 0.64)} ${F(a + c + w)} ${F(78 - h * 0.34)} ${F(a + w * 0.6)} 79Z" fill="${K}"/><path d="M${F(a + w * 0.2)} 79C${F(a + c + w * 0.4)} ${F(78 - h * 0.34)} ${F(b - c + w * 0.4)} ${F(78 - h * 0.64)} ${F(b + c * 0.3)} ${F(y)}C${F(b - c + w)} ${F(78 - h * 0.64)} ${F(a + c + w)} ${F(78 - h * 0.34)} ${F(a + w * 0.6)} 79Z" fill="#3f3b14" opacity=".32"/>${f}<path d="${nerv}" stroke="#c2b660" stroke-width="1.100" fill="none" stroke-linecap="round" opacity=".75"/>`;
    }).join("") +
    `</g>`;
  /* le gros coquillage : un bénitier entrouvert, plein de terreau et d'algues quand il y a du compost */
  const COQUILLE = (plein) =>
    svg(
      `<ellipse cx="24" cy="43.600" rx="19" ry="2.300" fill="#04202e" opacity=".28"/>` +
        `<g class="cjcv"><path d="M5 21.500C2.500 9.500 12 2 24 2S45.500 9.500 43 21.500c-3-3.200-5.200-.6-7.600-3.200-2.300 2.600-4.800-1-7.400.8-2.300-2.200-5.700-2.200-8 0-2.600-1.800-5.100 1.800-7.400-.8-2.400 2.600-4.600 0-7.600 3.200Z" fill="#f8dccb"/><path d="M24 2c12 0 21.500 7.500 19 19.500-3-3.200-5.200-.6-7.600-3.200-2.300 2.600-4.800-1-7.400.8C28.500 13 27.500 7 24 2Z" fill="#dba58c" opacity=".5"/><path d="M12.600 18.300C12 11.500 15 6 19.500 3M20 19.100C19 12 21 6 24 2.400M28 19.100C29 12 27 6 24 2.400M35.400 18.300C36 11.500 33 6 28.500 3" stroke="#b97a62" stroke-width="1.300" fill="none" stroke-linecap="round" opacity=".7"/><path d="M8.500 12c2-4 5-6.500 9-7.700" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round" opacity=".7"/></g>` +
        `<ellipse cx="24" cy="25.500" rx="18" ry="5" fill="#6b3f3a"/>` +
        (plein
          ? `<path d="M7.500 26c3-6 9-8.500 16.500-8.500S37.500 20 40.500 26c-4 3.500-29 3.500-33 0Z" fill="#4a3a22"/><path d="M11 24c3-3 7-4.500 11-4.500" stroke="#7a6236" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M27 20.500c1-5 5-7 9-6 0 4.500-4 7.500-9 6Z" fill="#5fae5c"/><path d="M28 20c2-2 4-3.500 7-4.700" stroke="#2f7a3c" stroke-width=".9" fill="none"/><path d="M20 21.500c-3-3.500-7-3.500-9.500-1.200 2 3 6 4 9.500 1.200Z" fill="#a8923e"/><circle cx="24" cy="23" r="1.500" fill="#d8b46a"/><circle cx="31.500" cy="24" r="1.200" fill="#8a7040"/>`
          : `<path d="M10 25.500c4-2 9-3 14-3s10 1 14 3" stroke="#a8685c" stroke-width="1.500" fill="none" stroke-linecap="round" opacity=".8"/>`) +
        `<path d="M4.500 25.500c2.800 2.700 4.800.6 7.200 2.800 2.400-2 4.700 1.300 7.300-.4 2.900 2 7.100 2 10 0 2.600 1.700 4.900-1.600 7.300.4 2.400-2.200 4.400-.1 7.200-2.800C43.500 36.500 35 43.500 24 43.500S4.500 36.500 4.500 25.500Z" fill="#fbe6d6"/><path d="M43.500 25.500C43.500 36.500 35 43.500 24 43.500c7-3.500 11-9 12.300-15.200 2.400-2.200 4.400-.1 7.200-2.800Z" fill="#dba58c" opacity=".6"/><path d="M11.700 28.300C13 35 17 40 22 43M19 27.900c.6 6 2.500 11.500 5 15.400M29 27.900c-.6 6-2.500 11.500-5 15.400M36.300 28.300C35 35 31 40 26 43" stroke="#c98a70" stroke-width="1.300" fill="none" stroke-linecap="round" opacity=".8"/><path d="M7.500 30.500c1 4 3 7 6 9.200" stroke="#fff" stroke-width="1.900" fill="none" stroke-linecap="round" opacity=".8"/>`,
    );
  const POIGNEE = svg(`<path d="M8 28c2-9 9-14 17-13 9 1 15 7 15 14 0 8-7 12-16 12S6 37 8 28Z" fill="#4a3a22"/><path d="M12 26c2-5 7-8 12-8" stroke="#7a6236" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 17c1-7 7-10 13-8 0 6-6 10-13 8Z" fill="#5fae5c"/><path d="M25 16c3-3 6-5 10-6" stroke="#2f7a3c" stroke-width="1.200" fill="none"/><circle cx="19" cy="33" r="2" fill="#d8b46a"/><circle cx="30" cy="30" r="1.700" fill="#8a7040"/>`);
  const ICI = svg(`<g transform="rotate(38 24 24)"><path d="M21.500 24Q17 13 22.500 3l3.500 2Q24 15 24 24Z" fill="#eef4f6" stroke="#8fa8b6" stroke-width="1"/><path d="M26.500 24Q31 13 25.500 3L22 5Q24 15 24 24Z" fill="#cfdde4" stroke="#8fa8b6" stroke-width="1"/><circle cx="16.500" cy="35" r="7" fill="none" stroke="#e0664e" stroke-width="4.200"/><circle cx="31.500" cy="35" r="7" fill="none" stroke="#e0664e" stroke-width="4.200"/><path d="M20.500 29.500 25 22M27.500 29.500 23 22" stroke="#c9523c" stroke-width="3.600" stroke-linecap="round"/><path d="M11.500 33a5.500 5.500 0 0 1 4-4M27 32a5.500 5.500 0 0 1 4-3" stroke="#ffb49e" stroke-width="1.600" fill="none" stroke-linecap="round"/><circle cx="24" cy="24" r="1.700" fill="#f2d27a"/></g>`);
  const ICALG = svg(ALGUE, "2 2 56 94").replace("<svg", '<svg class="cjia"');

  /* ---------- une chose à la fois ---------- */
  const FEUILLU = new Set(["ruban", "feuilles", "plume", "bulbe"]);
  /* ce qui attend : { g: "al" } une algue, { g: "fa", x } des feuilles fanées sur une plante, ou null */
  function attend(s, t) {
    const e = s.ev, P = J.G(s).p;
    if (!e || !P.length || t - e.t < IV) return null;
    if (e.n % 2) {
      const L = P.filter((x) => J.etape(x, t) >= 4 && FEUILLU.has(J.ES[x.e].tp));
      /* au hasard, mais une coquette a 3 fois plus de chances d'être choisie qu'une facile */
      const sort = (x) => -Math.log(1 - hash(x.sd + x.e, e.t)) / [1, 3, 2][J.ES[x.e].ca];
      if (L.length) return { g: "fa", x: L.reduce((a, b) => (sort(a) <= sort(b) ? a : b)) };
    }
    return { g: "al", id: e.t };
  }
  const suivant = (s, t) => {
    s.ev.t = Math.max(s.ev.t, t - MAXE * IV) + IV;
    s.ev.n = (s.ev.n || 0) + 1;
  };
  let memo = [0, null];
  const encours = () => (performance.now() - memo[0] < 40 ? memo[1] : ((memo = [performance.now(), attend(J.lire(), Date.now())]), memo[1]));
  const oublie = () => (memo = [0, null]);
  G.fanee = (x) => {
    const a = encours();
    return !!a && a.g === "fa" && a.x.k === x.k;
  };
  G.feuille = () => `<g class="cjfa"><g transform="translate(6 -1) scale(.44)">${CJL.FEUILLE}</g><g transform="translate(-6 -1) scale(-.38 .38)">${CJL.FEUILLE}</g></g>`;

  /* ---------- barre : le coquillage ---------- */
  const bouton = () => $1('.cjbar [data-a="jdco"]');
  let mode = null; /* null | { m: "co" } | { m: "bq", L: [places] } */
  function coquille(s) {
    const b = bouton(), n = pk(s);
    if (!b) return;
    const k = n + "|" + (mode && mode.m === "co" ? 1 : 0);
    if (b.dataset.k === k) return;
    b.dataset.k = k;
    b.classList.toggle("on", !!mode && mode.m === "co");
    b.querySelector(".aqob").innerHTML = COQUILLE(n > 0) + (n ? `<em class="cjn">${n}</em>` : "");
    b.setAttribute("aria-label", T("Compost : {n}", { n }));
  }
  /* un bout d'algue ou de feuille vole jusqu'au coquillage */
  function vole(html, x, y, w, h, fin) {
    const b = bouton();
    if (!b || COINJ.calme()) return fin && fin();
    const r = b.querySelector(".aqob").getBoundingClientRect(), v = document.createElement("i");
    v.className = "cjvo";
    v.style.width = w + "px";
    v.style.height = h + "px";
    v.innerHTML = html;
    document.body.appendChild(v);
    const X = r.left + r.width / 2 - w / 2, Y = r.top + r.height * 0.4 - h / 2, mx = (x + X) / 2, my = Math.min(y, Y) - 70;
    v.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${mx}px,${my}px) rotate(120deg) scale(.8)`, offset: 0.5 }, { transform: `translate(${X}px,${Y}px) rotate(260deg) scale(.22)`, opacity: 0.6 }], { duration: 680, easing: "ease-in-out" }).onfinish = () => {
      v.remove();
      b.classList.remove("miam");
      void b.offsetWidth;
      b.classList.add("miam");
      son(300, 0.05);
      setTimeout(() => son(420, 0.06), 70);
      fin && fin();
    };
  }

  /* ---------- désherber ---------- */
  let A = null, tire = 0; /* algue tenue ; heure du dernier geste (le clic qui suit est ignoré) */
  G.scene = (c, PL, s, t) => {
    if (!s.ev && J.G(s).p.length) {
      s.ev = { t: t - IV, n: 0 };
      J.ecrire(s);
      oublie();
    }
    coquille(s);
    cibles(c, s, t);
    if (A) return;
    const a = encours(), m = c.querySelector(".cjm"), id = a && a.g === "al" && J.mode() === null ? String(a.id) : "";
    if (m && m.dataset.id === id && m.dataset.w === PL.W.w + "," + PL.W.h) return;
    const neuf = !m || m.dataset.id !== id;
    m && m.remove();
    if (!id) return;
    /* entre deux places d'un même rang, là où les voisines sont le moins hautes */
    const R = [], pres = hash("ex", id) < 0.75; /* 3 fois sur 4, près d'une exigeante s'il y en a une */
    PL.P.forEach((p, k) => {
      const q = PL.P.map((o, i) => [o, i]).filter(([o]) => o.i === p.i && o.x > p.x).sort((u, v) => u[0].x - v[0].x)[0];
      if (!q) return;
      const V = J.G(s).p.filter((x) => x.k === k || x.k === q[1]), ex = V.filter((x) => J.ES[x.e].ca === 2).map((x) => x.k);
      R.push({ x: (p.x + q[0].x) / 2, y: p.y, i: p.i, sc: p.sc, ex, o: V.length + hash("al" + k, id) - (pres && ex.length ? 4 : 0) });
    });
    const p = R.sort((u, v) => u.o - v.o)[0], w = 60 * p.sc, h = 94 * p.sc;
    c.insertAdjacentHTML("beforeend", `<div class="cjm${neuf && !COINJ.calme() ? " ne" : ""}" data-id="${id}" data-w="${PL.W.w},${PL.W.h}" data-ex="${p.ex.join()}" data-a="cjm" role="button" tabindex="0" aria-label="${T("Une algue à arracher")}" style="left:${F(p.x - w / 2)}px;top:${F(p.y - 80 * p.sc)}px;width:${F(w)}px;height:${F(h)}px;z-index:${p.i * 100 + 56}">${svg(ALGUE, "0 0 60 94")}<i class="fis"></i></div>`);
  };
  const DT = 66; /* longueur à tirer avant que la racine lâche */
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (A || !COINJ.la() || !(e.target instanceof Element) || (e.pointerType === "mouse" && e.button)) return;
      const el = e.target.closest(".cjm");
      if (!el) return bas(e);
      if (mode) return;
      const c = $1("#tank > .cj").getBoundingClientRect();
      A = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, z: c.width / COINJ.plan().W.w || 1, sc: el.offsetWidth / 60, g: 0, pas: 0 };
      G.tient = 1;
      el.classList.add("tenue");
      el.classList.remove("ne");
      typeof AQ3 !== "undefined" && AQ3.lacher && AQ3.lacher();
      COINJ.carte();
    },
    !0,
  );
  document.addEventListener(
    "pointermove",
    (e) => {
      if (C && e.pointerId === C.id) return bouge(e);
      if (!A || e.pointerId !== A.id) return;
      const dx = (e.clientX - A.x0) / A.z, dy = (e.clientY - A.y0) / A.z, v = A.el.querySelector(".bri");
      A.dx = dx;
      A.dy = dy;
      if (A.lib) return void (A.el.style.transform = `translate(${F(dx)}px,${F(dy)}px)`);
      const u = Math.max(0, -dy) / (DT * A.sc), g = Math.min(1, u);
      A.g = g;
      v.style.transform = `skewX(${F(Math.max(-26, Math.min(26, (-dx / A.sc) * 0.36)))}deg) scale(${(1 - 0.16 * g).toFixed(3)},${(1 + 0.5 * g).toFixed(3)})`;
      A.el.style.setProperty("--g", g.toFixed(2));
      const p = Math.floor(g * 4);
      if (p > A.pas) (A.pas = p), son(130 + p * 24, 0.035), pulse(6 + p * 2);
      if (g >= 1) lache();
    },
    !0,
  );
  function lache() {
    A.lib = 1;
    A.el.classList.add("lib");
    A.el.querySelector(".bri").style.transform = "";
    A.el.style.transform = `translate(${F(A.dx)}px,${F(A.dy)}px)`;
    son(392, 0.07);
    setTimeout(() => son(587, 0.09), 60);
    pulse([14, 18, 26]);
  }
  const leve = (e) => {
    if (C && e.pointerId === C.id) return pose(e);
    if (!A || e.pointerId !== A.id) return;
    const a = A;
    A = null;
    G.tient = 0;
    tire = performance.now();
    a.el.classList.remove("tenue");
    if (a.lib) return arrachee(a.el);
    const v = a.el.querySelector(".bri"), de = v.style.transform;
    v.style.transform = "";
    a.el.style.setProperty("--g", 0);
    COINJ.calme() || v.animate([{ transform: de || "none" }, { transform: "scale(1.08,.9)" }, { transform: "scale(.97,1.05)" }, { transform: "none" }], { duration: 420, easing: "ease-out" });
    if (Math.hypot(a.dx || 0, a.dy || 0) < 8) consigne();
  };
  document.addEventListener("pointerup", leve, !0);
  document.addEventListener("pointercancel", leve, !0);
  const consigne = () => msg(T("Tire doucement l’algue vers le haut."));
  function arrachee(el) {
    const r = el.getBoundingClientRect(), s = J.lire(), t = Date.now(), a = attend(s, t);
    el.remove();
    if (!a || a.g !== "al") return;
    s.pk = Math.min(MAXC, pk(s) + 1);
    s.xp += 2;
    /* l'exigeante d'à côté est soignée du même coup */
    const M = (el.dataset.ex || "").split(",").filter(Boolean).map(Number).filter((k) => J.soigner(s, J.G(s).p.find((x) => x.k === k), t));
    suivant(s, t);
    J.ecrire(s);
    oublie();
    M.forEach(G.merci);
    msg(T("Bien arrachée : +1 compost."));
    vole(svg(ALGUE, "0 0 60 94"), r.left, r.top, r.width, r.height, apres);
  }
  const apres = () => setTimeout(() => COINJ.la() && COINJ.maj(), 350);
  /* au clavier : l'algue s'arrache toute seule */
  function clavier(el) {
    el.classList.add("lib");
    arrachee(el);
  }

  /* ---------- tailler ---------- */
  const RARES = ["nacre", "dore", "lumi"];
  function tailler(k) {
    const a = attend(J.lire(), Date.now());
    if (!a || a.g !== "fa" || a.x.k !== +k) return;
    COINJ.carte();
    CJL.tailler(a.x, +k, (n) => {
      if (!n) return;
      const s = J.lire(), t = Date.now(), b = attend(s, t);
      if (!b || b.g !== "fa") return;
      const id = s.ev.t, x = b.x;
      s.pk = Math.min(MAXC, pk(s) + n);
      s.xp += 3;
      let bt = null;
      J.soigner(s, x, t);
      if (hash("bt" + x.e, id) < (J.ES[x.e].ca === 1 ? 1 / 2 : 1 / 3)) {
        bt = { e: x.e, a: 0, c: RARES[Math.floor(hash("bc" + x.e, id) * 3)], sd: 1000 + Math.floor(hash("bs", id) * 9000) };
        s.r.push(bt);
      }
      suivant(s, t);
      J.ecrire(s);
      oublie();
      const p = $1(`#tank > .cj .cjp[data-k="${k}"]`), r = p && p.getBoundingClientRect();
      COINJ.maj();
      msg(T("Taillée : +{n} compost.", { n }));
      for (let i = 0; r && i < n; i++) setTimeout(() => vole(svg(CJL.FEUILLE, "-2 -72 104 82"), r.left + r.width / 2 - 20 + i * 14, r.bottom - 40, 40, 32, i === n - 1 ? apres : null), i * 130);
      bt && setTimeout(() => bouture(s.r.length - 1, bt), COINJ.calme() ? 200 : 1300);
    });
  }
  const CARTE = (art, t, s, b) => {
    const o = $1("#cjso");
    if (!o) return null;
    COINJ.carte();
    o.innerHTML = `<ul><li><span class="cjga">${art}</span><div><b>${t}</b><small>${s}</small></div>${b}</li></ul>`;
    o.hidden = !1;
    return o;
  };
  function bouture(i, x) {
    if (!COINJ.la() || mode || J.mode() !== null) return;
    const o = CARTE(J.mini(x.e, 2, x.c), T("Une bouture !"), T(J.nomP(x)) + T(", dans ton inventaire"), `<button data-a="cjbo" data-v="${i}">${T("Planter")}</button>`);
    if (!o) return;
    cadre(o.querySelector("svg"));
    o.classList.add("bou");
    son(880, 0.12);
    setTimeout(() => son(1174, 0.16), 120);
    pulse([10, 24, 14]);
  }
  const cadre = (v) => {
    const b = v && v.getBBox();
    b && b.width && v.setAttribute("viewBox", [b.x, b.y, b.width, b.height].map(F).join(" "));
  };

  /* ---------- composter ---------- */
  let C = null; /* poignée de compost tenue */
  const utile = (x, t) => (J.etape(x, t) < 4 ? !0 : J.nbRec(x, t) === 0);
  function cibles(c, s, t) {
    c = c || $1("#tank > .cj");
    if (!c) return;
    const co = (mode && mode.m === "co") || (C && C.go), bq = mode && mode.m === "bq";
    c.classList.toggle("choix", !!(co || bq));
    c.querySelectorAll(".cjp").forEach((e) => {
      const x = J.G(s).p.find((y) => y.k === +e.dataset.k);
      e.classList.toggle("cible", !!x && !!(co ? utile(x, t) : bq && (fleurie(x, t) || mode.L.includes(x.k))));
      e.classList.toggle("pris", !!bq && !!x && mode.L.includes(x.k));
    });
  }
  function donner(k) {
    const s = J.lire(), t = Date.now(), x = J.G(s).p.find((y) => y.k === +k), un = J.un();
    if (!x || !utile(x, t)) return !1;
    if (!pk(s) && !un) return finMode(), msg(T("Plus de compost : arrache une algue ou taille une plante.")), !1;
    const e0 = J.etape(x, t);
    un || (s.pk = pk(s) - 1);
    x.d = (x.d || 0) + 2 * H;
    x.b && (x.b -= 2 * H);
    s.xp += 1;
    J.soigner(s, x, t);
    J.ecrire(s);
    const e1 = J.etape(x, t);
    COINJ.maj();
    cibles(null, s, t);
    const v = $1(`#tank > .cj .cjp[data-k="${k}"] > svg > g`);
    if (v && !COINJ.calme()) {
      const g = v.style.transform;
      v.animate([{ transform: g }, { transform: g + " scale(1.12,.92)" }, { transform: g + " scale(.96,1.1)" }, { transform: g }], { duration: 460, easing: "ease-out" });
      paillettes(k);
    }
    son(494, 0.06);
    setTimeout(() => son(659, 0.08), 80);
    pulse(12);
    msg(e0 < 4 ? (e1 >= 4 ? T("{nom} est en fleur !", { nom: T(J.nomP(x)) }) : T("2 h plus vite ! Elle fleurit dans {t}.", { t: J.duree(J.floraison(x) - t) })) : T("Ses bulles arrivent 2 h plus tôt."));
    if (!pk(s) && !un) mode && mode.m === "co" && setTimeout(finMode, 500);
    return !0;
  }
  function paillettes(k) {
    const P = COINJ.plan().P[k], c = $1("#tank > .cj");
    if (!P || !c) return;
    for (let i = 0; i < 7; i++) {
      const b = document.createElement("i");
      b.className = "cjpa";
      b.style.left = F(P.x + (Math.random() - 0.5) * 50) + "px";
      b.style.top = F(P.y - 6) + "px";
      c.appendChild(b);
      b.animate([{ transform: "scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: `translate(${F((Math.random() - 0.5) * 26)}px,${F(-50 - Math.random() * 60)}px) scale(1) rotate(160deg)`, opacity: 0 }], { duration: 800 + Math.random() * 500, delay: i * 40, fill: "backwards" }).onfinish = () => b.remove();
    }
  }
  /* une exigeante contente : elle se redresse, avec des éclats */
  G.merci = (k) => {
    if (COINJ.calme()) return;
    const v = $1(`#tank > .cj .cjp[data-k="${k}"] > svg > g`), g = v && v.style.transform;
    v && v.animate([{ transform: g }, { transform: g + " scale(1.07,.95)" }, { transform: g + " scale(.97,1.07)" }, { transform: g }], { duration: 620, easing: "ease-in-out" });
    paillettes(k);
    son(784, 0.07);
    setTimeout(() => son(988, 0.09), 90);
  };
  function finMode(muet) {
    if (!mode) return;
    const bq = mode.m === "bq";
    mode = null;
    bq && fermeCarte();
    const s = J.lire();
    coquille(s);
    cibles(null, s, Date.now());
    COINJ.barre();
    muet || msg("");
  }
  /* depuis le coquillage : glisser une poignée de compost sur une plante */
  function bas(e) {
    const b = e.target.closest('.cjbar [data-a="jdco"]');
    if (!b || C || (mode && mode.m === "bq") || J.mode() !== null || (!pk(J.lire()) && !J.un())) return;
    C = { id: e.pointerId, x0: e.clientX, y0: e.clientY, go: 0, k: -1 };
  }
  function bouge(e) {
    if (!C.go) {
      if (Math.hypot(e.clientX - C.x0, e.clientY - C.y0) < 10) return;
      C.go = 1;
      C.el = document.createElement("i");
      C.el.className = "cjcg";
      C.el.innerHTML = POIGNEE;
      document.body.appendChild(C.el);
      COINJ.carte();
      cibles(null, J.lire(), Date.now());
      son(220, 0.05);
      pulse(10);
    }
    C.el.style.transform = `translate(${e.clientX}px,${e.clientY - 26}px)`;
    const c = $1("#tank > .cj"), r = c.getBoundingClientRect(), PL = COINJ.plan(), z = r.width / PL.W.w, x = (e.clientX - r.left) / z, y = (e.clientY - 20 - r.top) / z;
    let k = -1, d = 78 * PL.k;
    c.querySelectorAll(".cjp.cible").forEach((q) => {
      const P = PL.P[+q.dataset.k], v = Math.hypot(P.x - x, (P.y - 34 * PL.k - y) * 0.8);
      v < d && ((d = v), (k = +q.dataset.k));
    });
    if (k !== C.k) {
      C.k = k;
      c.querySelectorAll(".cjp").forEach((q) => q.classList.toggle("vise", +q.dataset.k === k));
    }
  }
  function pose(e) {
    const c = C;
    C = null;
    if (!c.go) return;
    const sw = (ev) => (ev.stopPropagation(), ev.preventDefault());
    addEventListener("click", sw, { capture: !0, once: !0 });
    setTimeout(() => removeEventListener("click", sw, !0), 350);
    c.el.remove();
    document.querySelectorAll("#tank > .cj .cjp.vise").forEach((q) => q.classList.remove("vise"));
    e.type === "pointerup" && c.k >= 0 && donner(c.k);
    cibles(null, J.lire(), Date.now());
  }

  /* ---------- bouquet : cueillir ---------- */
  const fleurie = (x, t) => J.etape(x, t) >= 4 && !J.cueillie(x, t);
  const fleurs = (s, t) => J.G(s).p.filter((x) => fleurie(x, t));
  const fermeCarte = () => {
    const o = $1("#cjso");
    o && ((o.hidden = !0), o.classList.remove("bou"));
  };
  const liste = () => {
    const s = J.lire();
    return mode.L.map((k) => J.G(s).p.find((x) => x.k === k)).filter(Boolean);
  };
  /* moins de 14 ans : pas de Social, donc on garde le bouquet pour soi */
  const enfant = () => {
    try {
      return "child" === JSON.parse(localStorage.getItem("calmos-family-v1") || "{}").band;
    } catch (e) {
      return !0;
    }
  };
  function carteBq() {
    const n = mode.L.length, ok = n >= 3;
    CARTE(BQJ.svg(liste()), T("Ton bouquet"), n < 3 ? (n === 2 ? T("Touche encore une plante en fleur.") : T("Touche {n} plantes en fleur.", { n: 3 - n })) : n < 5 ? T("{n} fleurs, 5 au plus.", { n }) : T("5 fleurs, il est plein."), `${enfant() ? "" : `<button class="sec" data-a="bqof"${ok ? "" : " disabled"}>${T("Offrir")}</button>`}<button data-a="bqpo"${ok ? "" : " disabled"}>${T("Garder")}</button>`);
  }
  function cueillir(k) {
    const s = J.lire(), t = Date.now(), x = J.G(s).p.find((y) => y.k === k), i = mode.L.indexOf(k);
    if (i >= 0) mode.L.splice(i, 1), son(330, 0.05);
    else {
      if (!x || !fleurie(x, t)) return msg(T(x && J.etape(x, t) >= 4 ? "Ses fleurs repoussent, reviens demain." : "Elle n’est pas encore en fleur."));
      if (mode.L.length >= 5) return msg(T("5 fleurs, il est plein."));
      mode.L.push(k);
      son(660 + mode.L.length * 70, 0.08);
      pulse(10);
    }
    cibles(null, s, t);
    carteBq();
  }
  /* le bouquet est fait : les fleurs cueillies repousseront en 24 h */
  function noter() {
    const s = J.lire(), t = Date.now(), L = [];
    mode.L.forEach((k) => {
      const x = J.G(s).p.find((y) => y.k === k);
      x && ((x.cu = t), L.push({ e: x.e, c: x.c }));
    });
    s.bqj = jour();
    s.xp += 5;
    J.ecrire(s);
    return L;
  }
  const code = () => BQJ.code(liste());

  /* ---------- le grand bouton ---------- */
  G.actif = () =>
    !mode ? null : mode.m === "co" ? { ic: COQUILLE(!0), t1: T("Terminer"), t2: T("touche une plante"), a: "cjfin" } : { ic: BQJ.svg([{ e: "rubis" }, { e: "laitue" }, { e: "anemone" }]), t1: T("Annuler"), t2: T("le bouquet"), a: "cjfin" };
  G.propose = (s, t) => {
    const a = attend(s, t);
    if (a && a.g === "al") return { ic: ICALG, t1: T("Désherber"), t2: T("une algue a poussé"), a: "jdher" };
    if (a) return { ic: ICI, t1: T("Tailler"), t2: T("des feuilles fanées"), a: "jdtai", v: a.x.k };
    const f = fleurs(s, t).length;
    if (f >= 3 && s.bqj !== jour()) return { ic: BQJ.svg([{ e: "rubis" }, { e: "laitue" }, { e: "anemone" }]), t1: T("Bouquet"), t2: T("{n} fleurs ouvertes", { n: f }), a: "jdbq" };
    if (pk(s) && J.G(s).p.some((x) => J.etape(x, t) < 4)) return { ic: COQUILLE(!0), t1: T("Composter"), t2: T("{n} en réserve", { n: pk(s) }), a: "jdco" };
    return null;
  };
  G.toucher = (k) => {
    if (mode) return mode.m === "co" ? donner(k) : cueillir(k), !0;
    const s = J.lire(), x = J.G(s).p.find((y) => y.k === k);
    if (x && G.fanee(x) && !J.nbRec(x)) return tailler(k), !0;
    return !1;
  };
  G.retour = () => {
    if (CJL.ouverte()) return CJL.fermer(), !0;
    if (mode) return finBq(), !0;
    return !1;
  };
  G.partir = () => {
    CJL.ouverte() && CJL.fermer();
    finMode(1);
    fermeCarte();
  };
  /* bouquet refusé ou annulé : il n'est plus proposé avant demain */
  const finBq = () => {
    if (mode && mode.m === "bq") {
      const s = J.lire();
      s.bqj = jour();
      J.ecrire(s);
    }
    finMode();
  };
  setTimeout(
    () =>
      Object.assign(act, {
        jdher() {
          const m = $1("#tank > .cj .cjm");
          consigne();
          if (m && !COINJ.calme()) m.animate([{ transform: "none" }, { transform: "translateY(-9px) scale(1.12)" }, { transform: "none" }, { transform: "translateY(-5px) scale(1.06)" }, { transform: "none" }], { duration: 900, easing: "ease-in-out" });
        },
        cjm() {
          if (performance.now() - tire < 600) return;
          const m = $1("#tank > .cj .cjm");
          m && clavier(m);
        },
        jdtai: tailler,
        jdco() {
          const s = J.lire();
          if (mode && mode.m === "co") return finMode();
          if (mode || J.mode() !== null) return;
          if (!pk(s) && !J.un()) return msg(T("Le coquillage est vide : les algues arrachées et les feuilles coupées y deviennent du compost."));
          if (!J.G(s).p.some((x) => utile(x, Date.now()))) return msg(T("Toutes tes plantes ont déjà ce qu’il leur faut."));
          COINJ.carte();
          mode = { m: "co" };
          coquille(s);
          cibles(null, s, Date.now());
          COINJ.barre();
          msg(T("Touche une plante : elle pousse 2 h plus vite."));
        },
        jdbq() {
          COINJ.carte();
          mode = { m: "bq", L: [] };
          cibles(null, J.lire(), Date.now());
          COINJ.barre();
          carteBq();
        },
        cjfin: finBq,
        cjbo(i) {
          fermeCarte();
          act.jdsd(i);
        },
        /* garder le bouquet : il va dans l'aquarium ouvert */
        bqpo() {
          if (!mode || mode.L.length < 3) return;
          const L = noter();
          finMode(1);
          BQJ.poser(L);
        },
        bqof() {
          if (!mode || mode.L.length < 3) return;
          BQJ.offrir(code(), () => (noter(), finMode(1), COINJ.maj()));
        },
      }),
    0,
  );
  /* une carte de bouture se ferme en touchant ailleurs */
  document.addEventListener("pointerdown", (e) => {
    const o = $1("#cjso.bou");
    o && !mode && !(e.target.closest && e.target.closest("#cjso")) && fermeCarte();
  });
})();
