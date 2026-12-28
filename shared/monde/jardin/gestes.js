/* Les gestes du jardin (v2092, « Les 5 », sa demande du 23 déc. 2026) : facultatifs, un seul proposé à la fois, rien ne meurt.
   1. planter pour vrai : loupe.js (appelé par JD.planter) ;
   2. désherber : une algue pousse entre deux places, on tire doucement dessus jusqu'à ce que la racine lâche ;
   3. tailler : une plante en fleur a des feuilles fanées, on les coupe (loupe.js) ; une bulle par feuille, et rien d'autre (son idée du 26 déc. : ni bouture ni compost, v2168) ;
   4. composter (v2140, son idée du 25 déc.) : les algues arrachées vont dans le gros coquillage de la barre. Sur une plante en fleur, chaque
      compost change un peu sa couleur, jusqu'à sa couleur rare qu'elle garde pour toujours (JD.nbCo, JD.cible, JD.palette). Sur une plante
      qui pousse, il fait gagner 6 h (2 h aux plantes d'avant la v2137, qui poussent 3 fois plus vite). On touche le coquillage puis une
      plante, doigt gardé = il coule ; ou on glisse une poignée depuis le coquillage. Une perle de l'hippocampe (visiteurs.js, pe) choisit une
      autre couleur rare, même pour une plante déjà rare ;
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
  /* perle : nacrée, dorée ou lumineuse ; un dégradé par dessin (un dégradé pris dans un dessin caché ne marche pas) */
  const TP = { nacre: ["#fff", "#fbe9f8", "#d9c4f0", "#9d86c8", "#ffd9ea"], dore: ["#fffbe6", "#ffe48c", "#eeb52e", "#a36c0c", "#fff3b0"], lumi: ["#f4fffd", "#b4fff2", "#45dfd6", "#0f8f98", "#d8fff8"] };
  let NP = 0;
  const PERLE = (c) => {
    const [a, b, d, e, f] = TP[c], g = "cjpe" + ++NP;
    return svg(`<defs><radialGradient id="${g}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".3" stop-color="${b}"/><stop offset=".72" stop-color="${d}"/><stop offset="1" stop-color="${e}"/></radialGradient><radialGradient id="${g}h"><stop offset=".4" stop-color="${d}" stop-opacity=".75"/><stop offset="1" stop-color="${d}" stop-opacity="0"/></radialGradient></defs><circle class="cjhl" cx="24" cy="24" r="22.700" fill="url(#${g}h)"/><circle cx="24" cy="24" r="13" fill="url(#${g})"/><path d="M17.500 32.600A10.700 10.700 0 0 0 33.900 27.900" stroke="${f}" stroke-width="1.700" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="19.300" cy="18.500" rx="3.600" ry="2.500" fill="#fff" transform="rotate(-35 19.300 18.500)"/>`);
  };
  const RARES = ["nacre", "dore", "lumi"];
  const perles = (s) => RARES.filter((c) => s.pe && s.pe[c] > 0);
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
  let mode = null; /* null | { m: "co" } | { m: "pe", c: couleur de la perle } | { m: "bq", L: [places] } */
  function coquille(s) {
    const b = bouton(), n = pk(s);
    if (!b) return;
    const pe = perles(s), k = n + "|" + (mode && mode.m === "co" ? 1 : 0) + "|" + pe.join();
    if (b.dataset.k === k) return;
    b.dataset.k = k;
    b.classList.toggle("on", !!mode && mode.m === "co");
    b.querySelector(".aqob").innerHTML = COQUILLE(n > 0) + (pe.length ? `<i class="cjpq">${PERLE(pe[0])}</i>` : "") + (n ? `<em class="cjn">${n}</em>` : "");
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
      /* le doigt part avant que ça coule : c'est un glissement de la vue */
      if (Hd && e.pointerId === Hd.id && !Hd.a && Math.hypot(e.clientX - Hd.x0, e.clientY - Hd.y0) > 14) clearTimeout(Hd.tm);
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
    if (Hd && e.pointerId === Hd.id) {
      const h = Hd;
      Hd = null;
      clearTimeout(h.tm);
      h.fini = 1;
      h.a && ((G.tient = 0), e.type === "pointerup" && avale(), occupe || carteCo(h.pl));
      return;
    }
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
  function tailler(k) {
    const a = attend(J.lire(), Date.now());
    if (!a || a.g !== "fa" || a.x.k !== +k) return;
    COINJ.carte();
    CJL.tailler(a.x, +k, (n) => {
      if (!n) return;
      const s = J.lire(), t = Date.now(), b = attend(s, t);
      if (!b || b.g !== "fa") return;
      s.xp += 3;
      J.soigner(s, b.x, t);
      suivant(s, t);
      J.ecrire(s);
      J.un() || ((fl += n), st.set("fl", fl));
      oublie();
      const p = $1(`#tank > .cj .cjp[data-k="${k}"]`), r = p && p.getBoundingClientRect();
      COINJ.maj();
      msg("+" + n + " 🫧");
      r && monter(n, r);
      setTimeout(() => typeof chip === "function" && chip(), COINJ.calme() ? 0 : 1100);
      apres();
    });
  }
  /* une bulle par feuille coupée : elles partent de la plante et montent jusqu'au compteur, comme à la récolte */
  function monter(n, r) {
    const h = $1(".aqfs .aqhd .chip"), c = h && h.getBoundingClientRect();
    if (!c || COINJ.calme()) return;
    for (let i = 0; i < n; i++) {
      const o = document.createElement("i"), x = r.left + r.width * (0.5 + (i - (n - 1) / 2) * 0.3), y = r.top + r.height * 0.55;
      o.className = "cjv";
      document.body.appendChild(o);
      o.animate([{ transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0 }, { transform: `translate(${x + (i % 2 ? 16 : -16)}px,${y - 74}px) scale(1.15)`, opacity: 1, offset: 0.42 }, { transform: `translate(${c.left + 18}px,${c.top + c.height / 2}px) scale(.7)`, opacity: 0.6 }], { duration: 1000 + i * 130, easing: "ease-in-out", fill: "both" }).onfinish = () => o.remove();
      setTimeout(() => son(620 + i * 110, 0.12), 120 + i * 80);
    }
  }
  const CARTE = (art, t, s, b) => {
    const o = $1("#cjso");
    if (!o) return null;
    COINJ.carte();
    o.innerHTML = `<ul><li><span class="cjga">${art}</span><div><b>${t}</b><small>${s}</small></div>${b}</li></ul>`;
    o.hidden = !1;
    return o;
  };
  const cadre = (v) => {
    const b = v && v.getBBox();
    b && b.width && v.setAttribute("viewBox", [b.x, b.y, b.width, b.height].map(F).join(" "));
  };

  /* ---------- composter ---------- */
  let C = null, /* poignée de compost tenue */
    Hd = null, /* doigt gardé sur une plante */
    occupe = 0; /* une couleur rare arrive : on la laisse faire */
  const fleur = (x, t) => J.etape(x, t) >= 4, utile = (x, t) => !fleur(x, t) || !J.rare(x);
  /* le Kelp doré est déjà doré : la perle dorée ne lui va pas */
  const prend = (x, t, c) => fleur(x, t) && J.cible(x) !== c && x.c !== c && !(x.e === "kelp" && c === "dore");
  const PAST = { nacre: "#c79be6", dore: "#eeb32a", lumi: "#22c9c4" };
  function cibles(c, s, t) {
    c = c || $1("#tank > .cj");
    if (!c) return;
    const co = (mode && mode.m === "co") || (C && C.go), pe = mode && mode.m === "pe" ? mode.c : null, bq = mode && mode.m === "bq", P = J.G(s).p, B = {};
    c.classList.toggle("choix", !!(co || pe || bq));
    c.classList.toggle("coul", !!(co || pe));
    pe && c.style.setProperty("--pe", J.VAR[pe].pal[1]);
    c.classList.toggle("perle", !!pe);
    c.querySelectorAll(".cjp").forEach((e) => {
      const x = P.find((y) => y.k === +e.dataset.k), v = !!x && !!(co ? utile(x, t) : pe ? prend(x, t, pe) : bq && (fleurie(x, t) || mode.L.includes(x.k)));
      e.classList.toggle("cible", v);
      e.classList.toggle("pris", !!bq && !!x && mode.L.includes(x.k));
      if (v && !bq && fleur(x, t)) B[x.k] = x;
    });
    /* pastille au pied : les composts qu'il reste à verser, et l'anneau qui se remplit de la couleur qui arrive */
    c.querySelectorAll(".cjnb").forEach((e) => B[e.dataset.k] || e.remove());
    const PM = Math.max(...COINJ.plan().P.map((p) => p.i));
    for (const k in B) {
      const x = B[k], N = J.nbCo(x.e), p = COINJ.plan().P[k];
      let e = c.querySelector(`.cjnb[data-k="${k}"]`);
      if (!e) c.insertAdjacentHTML("beforeend", `<em class="cjnb" data-k="${k}" aria-hidden="true"><b></b></em>`), (e = c.lastElementChild);
      /* rang de devant : un peu plus haut, la barre est juste dessous */
      e.style.cssText = `left:${F(p.x)}px;top:${F(p.y + (p.i === PM ? -1 : 5))}px;--p:${pe ? 100 : F((100 * (x.n || 0)) / N)}%;--c:${PAST[pe || J.cible(x)]}`;
      e.firstChild.textContent = pe && J.rare(x) ? N : N - (x.n || 0);
    }
  }
  /* petits éléments d'un instant, posés dans le jardin */
  const pop = (cls, css, k, o) => {
    const c = $1("#tank > .cj"), i = document.createElement("i");
    i.className = cls;
    i.style.cssText = css;
    c.appendChild(i);
    i.animate(k, o).onfinish = () => i.remove();
    return i;
  };
  function miettes(k, n) {
    if (COINJ.calme()) return;
    const P = COINJ.plan().P[k];
    for (let i = 0; i < n; i++) {
      const dx = (Math.random() - 0.5) * 46 * P.sc, h = (54 + Math.random() * 26) * P.sc * 1.2;
      pop("cjmi", `left:${F(P.x + dx - 3)}px;top:${F(P.y - 2 + Math.random() * 7)}px;--c:${["#4a3a22", "#6b5230", "#5fae5c", "#8a7040", "#7a6236", "#d8b46a"][i % 6]}`, [{ transform: `translate(${F(-dx * 0.6)}px,${F(-h)}px) rotate(0)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(0,0) rotate(${200 + i * 40}deg)`, opacity: 1, offset: 0.7 }, { transform: "translate(0,1px) scale(.7) rotate(260deg)", opacity: 0 }], { duration: 620 + Math.random() * 260, delay: i * 28, easing: "cubic-bezier(.4,.1,.7,1)", fill: "backwards" });
    }
  }
  const secoue = (k, f = 1, ms = 460) => COINJ.calme() || document.querySelectorAll(`#tank > .cj .cjp[data-k="${k}"] .cjpl`).forEach((v) => v.animate([{ scale: "1 1" }, { scale: `${1 + 0.07 * f} ${1 - 0.05 * f}` }, { scale: `${1 - 0.03 * f} ${1 + 0.06 * f}` }, { scale: "1 1" }], { duration: ms, easing: "ease-out" }));
  const GAM = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
  /* un compost de plus ; vite = il coule, le doigt est resté dessus */
  function donner(k, vite) {
    const s = J.lire(), t = Date.now(), x = J.G(s).p.find((y) => y.k === +k), un = J.un();
    if (!x || occupe || !utile(x, t)) return !1;
    if (!pk(s) && !un) return finMode(), msg(T("Plus de compost : il en vient avec chaque algue arrachée.")), !1;
    un || (s.pk = pk(s) - 1);
    s.xp += 1;
    const pousse = !fleur(x, t), N = J.nbCo(x.e);
    if (pousse) x.d = (x.d || 0) + Math.min((x.l ? 6 : 2) * H, Math.max(0, J.floraison(x) - t));
    else x.n = (x.n || 0) + 1;
    const fini = !pousse && x.n >= N;
    /* la couleur rare est là pour toujours, même si on part avant la fin du spectacle */
    if (fini) (x.c = J.cible(x)), delete x.n, delete x.v;
    J.soigner(s, x, t);
    J.ecrire(s);
    miettes(k, vite ? 3 : 7);
    pulse(8);
    if (fini) return arrive(+k), !1;
    if (pousse) {
      const e1 = J.etape(x, t);
      COINJ.maj();
      cibles(null, s, t);
      secoue(k, vite ? 0.5 : 1);
      paillettes(k);
      son(494, 0.06);
      vite || setTimeout(() => son(659, 0.08), 80);
      carteCo(+k, vite);
      if (e1 >= 4) return msg(T("{nom} est en fleur !", { nom: T(J.nomP(x)) })), !1;
    } else {
      COINJ.peindre(k, vite ? 260 : 620);
      secoue(k, vite ? 0.5 : 1);
      const f = GAM[Math.min(9, Math.floor((x.n / N) * 10))];
      son(f, 0.1);
      vite || setTimeout(() => son(f * 1.5, 0.12), 70);
      carteCo(+k, vite);
    }
    return !0;
  }
  const attends = (ms) => new Promise((r) => setTimeout(r, COINJ.calme() ? Math.min(ms, 120) : ms));
  const ETOILE = "M7 0C7.8 5 9 6.200 14 7 9 7.800 7.800 9 7 14 6.200 9 5 7.800 0 7 5 6.200 6.200 5 7 0Z";
  /* le dernier compost : la plante se ramasse, la couleur monte, puis elle fait son geste */
  async function arrive(k) {
    occupe = 1;
    arret();
    try {
      let s = J.lire(), x = J.G(s).p.find((y) => y.k === k);
      const P = COINJ.plan().P[k], ht = JPV.H(x.e) * 1.05 * P.sc, p = J.VAR[x.c].pal;
      coquille(s);
      cibles(null, s, Date.now());
      COINJ.barre();
      carteCo(null);
      COINJ.calme() || document.querySelectorAll(`#tank > .cj .cjp[data-k="${k}"] .cjpl`).forEach((v) => v.animate([{ scale: "1 1" }, { scale: "1.07 .9" }], { duration: 420, easing: "ease-in-out", fill: "forwards" }));
      son(196, 0.3);
      await attends(420);
      if (!COINJ.la() || !$1("#tank > .cj")) return;
      const R = Math.max(74, ht * 0.85);
      if (!COINJ.calme()) pop("cjha", `--c:${p[1]};left:${F(P.x - R)}px;top:${F(P.y - ht * 0.5 - R)}px;width:${F(2 * R)}px;height:${F(2 * R)}px;z-index:${P.i * 100 + 19}`, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.85, transform: "scale(1)", offset: 0.4 }, { opacity: 0, transform: "scale(1.2)" }], { duration: 2300, easing: "ease-out" });
      COINJ.peindre(k, 1300);
      secoue(k, 1.3, 900);
      [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => son(f, 0.3), i * 130));
      pulse([12, 40, 18, 40, 30]);
      if (!COINJ.calme())
        for (let i = 0; i < 14; i++) {
          const a = (i / 14 - 0.5) * 2, z = 0.5 + Math.random() * 0.75;
          pop("cjet", `left:${F(P.x + a * 40 * P.sc - 7)}px;top:${F(P.y - ht * (0.15 + Math.random() * 0.65) - 7)}px`, [{ transform: "scale(0)", opacity: 0 }, { transform: `translate(${F(a * 10)}px,-12px) scale(${z}) rotate(40deg)`, opacity: 1, offset: 0.35 }, { transform: `translate(${F(a * 22)}px,${F(-34 - Math.random() * 26)}px) scale(0) rotate(120deg)`, opacity: 0 }], { duration: 1300 + Math.random() * 700, delay: 220 + ((i * 5) % 14) * 55, fill: "backwards", easing: "ease-out" }).innerHTML = svg(`<path d="${ETOILE}" fill="${i % 3 ? p[0] : "#fff"}" stroke="${p[2]}" stroke-width=".5" stroke-opacity=".5"/>`, "0 0 14 14");
        }
      msg(T(J.MASC.has(x.e) ? "{nom} ! Il garde cette couleur pour toujours." : "{nom} ! Elle garde cette couleur pour toujours.", { nom: T(J.nomP(x)) }));
      await attends(1500);
      if (!COINJ.la() || !$1("#tank > .cj")) return;
      s = J.lire();
      COINJ.geste(k);
      if (mode && mode.m === "co" && (!J.G(s).p.some((y) => utile(y, Date.now())) || (!pk(s) && !J.un() && !perles(s).length))) finMode(1);
    } finally {
      occupe = 0;
      COINJ.la() && cibles(null, J.lire(), Date.now());
    }
  }
  /* carte du haut : ce qui se passe, sans cacher les plantes de devant */
  function carteCo(k, vite) {
    const a = $1(".aqfs");
    let o = $1("#cjht");
    if (!mode || mode.m === "bq" || !a) return o && o.remove();
    if (!o) a.insertAdjacentHTML("beforeend", `<div class="aqso cjso cjht" id="cjht" role="status"></div>`), (o = $1("#cjht"));
    const s = J.lire(), t = Date.now(), x = k != null && J.G(s).p.find((y) => y.k === k), n = pk(s);
    const li = (art, b, p, plus = "", i = "") => (o.innerHTML = `<ul><li><span class="cjga">${art}</span><div><b>${b}</b><small>${p}</small>${i}</div>${plus}</li></ul>`);
    if (x) {
      const N = J.nbCo(x.e), m = J.MASC.has(x.e) ? "m" : "f", c = J.cible(x), r = N - (x.n || 0), b = x.c ? J.VAR[x.c].pal : JPL.E[x.e].pal;
      const f = fleur(x, t), u = f ? (x.n || 0) / N : J.frac(x, t), g = f ? `;--g:linear-gradient(90deg,${[0, 0.25, 0.5, 0.75, 1].map((q) => JCO.gamme(b, J.VAR[c].pal, q)[1]).join()})` : "";
      const dit = !f ? T("Fleurit dans {t}", { t: J.duree(J.floraison(x) - t) }) : T(r > 1 ? BUT[c][m] : BUT1[c][m], { n: r });
      /* pendant que ça coule, seuls le compte et la jauge changent ; le dessin suit quand le doigt se lève */
      if (vite && o.dataset.k === "" + k) return (o.querySelector("small").textContent = dit), void o.querySelector(".cjjg").style.setProperty("--p", u.toFixed(3));
      li(J.mini(x.e, Math.max(1, J.etape(x, t)), J.palette(x)), T(J.nomP(x)), dit, "", `<i class="cjjg" style="--p:${u.toFixed(3)}${g}"></i>`);
      o.dataset.k = k;
      return cadre(o.querySelector("svg"));
    }
    o.dataset.k = "";
    if (mode.m === "pe") li(PERLE(mode.c), T(NOMP[mode.c]), T("Touche la plante qui prendra cette couleur."), `<button class="sec" data-a="cjfin">${T("Plus tard")}</button>`);
    else li(COQUILLE(n > 0), T(n > 1 ? "{n} composts" : "{n} compost", { n }), T(typeof Appareil !== "undefined" && Appareil.souris() ? "Clique sur une plante. Garde le bouton enfoncé pour en verser plusieurs." : "Touche une plante. Garde le doigt dessus pour en verser plusieurs."), perles(s).map((c) => `<button class="cjpb" data-a="cjper" data-v="${c}" aria-label="${T(NOMP[c])}">${PERLE(c)}${s.pe[c] > 1 ? `<em class="cjn">${s.pe[c]}</em>` : ""}</button>`).join(""));
  }
  const NOMP = { nacre: "Perle nacrée", dore: "Perle dorée", lumi: "Perle lumineuse" };
  const BUT = { nacre: { f: "Encore {n} composts et elle sera nacrée", m: "Encore {n} composts et il sera nacré" }, dore: { f: "Encore {n} composts et elle sera dorée", m: "Encore {n} composts et il sera doré" }, lumi: { f: "Encore {n} composts et elle sera lumineuse", m: "Encore {n} composts et il sera lumineux" } };
  const BUT1 = { nacre: { f: "Encore 1 compost et elle sera nacrée", m: "Encore 1 compost et il sera nacré" }, dore: { f: "Encore 1 compost et elle sera dorée", m: "Encore 1 compost et il sera doré" }, lumi: { f: "Encore 1 compost et elle sera lumineuse", m: "Encore 1 compost et il sera lumineux" } };
  const DEVIENT = { nacre: { f: "{nom} deviendra nacrée.", m: "{nom} deviendra nacré." }, dore: { f: "{nom} deviendra dorée.", m: "{nom} deviendra doré." }, lumi: { f: "{nom} deviendra lumineuse.", m: "{nom} deviendra lumineux." } };
  /* perle posée sur une plante : elle choisit sa couleur rare. de = d'où elle part (repère du jardin) */
  let depart = null;
  function choisirPerle(c, de) {
    const s = J.lire();
    COINJ.carte();
    if (!J.G(s).p.some((x) => prend(x, Date.now(), c))) return carteCo(null), msg(T("Ta perle t’attend avec le compost, pour une plante en fleur."));
    mode = { m: "pe", c };
    depart = de || null;
    msg("");
    coquille(s);
    cibles(null, s, Date.now());
    COINJ.barre();
    carteCo(null);
  }
  async function perler(k) {
    let s = J.lire(), x = J.G(s).p.find((y) => y.k === k);
    const c = mode.c, t = Date.now();
    if (occupe || !x || !prend(x, t, c) || !(s.pe && s.pe[c] > 0)) return;
    /* une plante déjà rare repart de sa couleur d'aujourd'hui ; les composts déjà versés restent versés */
    J.rare(x) && delete x.n;
    x.v = c;
    s.pe[c]--;
    s.xp++;
    J.ecrire(s);
    occupe = 1;
    try {
      const P = COINJ.plan().P[k], b = bouton().getBoundingClientRect(), R = $1("#tank > .cj").getBoundingClientRect(), z = R.width / COINJ.plan().W.w || 1, de = depart || { x: (b.left - R.left + b.width / 2) / z, y: (b.top - R.top) / z };
      depart = null;
      carteCo(null);
      son(587, 0.2);
      if (!COINJ.calme()) {
        const e = pop("cjpv", "", [{ transform: `translate(${F(de.x - 17)}px,${F(de.y - 17)}px)` }, { transform: `translate(${F((de.x + P.x) / 2 - 17)}px,${F(Math.min(de.y, P.y) - 100)}px) scale(1.15)`, offset: 0.5 }, { transform: `translate(${F(P.x - 17)}px,${F(P.y - 24)}px) scale(.6)`, opacity: 1, offset: 0.94 }, { transform: `translate(${F(P.x - 17)}px,${F(P.y - 18)}px) scale(.2)`, opacity: 0 }], { duration: 900, easing: "ease-in-out", fill: "both" });
        e.innerHTML = PERLE(c);
        await attends(900);
      }
      if (!COINJ.la() || !$1("#tank > .cj")) return;
      secoue(k, 1.1, 700);
      paillettes(k);
      [440, 659, 880].forEach((f, i) => setTimeout(() => son(f, 0.2), i * 100));
      pulse(14);
      msg(T(DEVIENT[c][J.MASC.has(x.e) ? "m" : "f"], { nom: T(J.ES[x.e].n) }));
      mode = { m: "co" };
    } finally {
      occupe = 0;
    }
    s = J.lire();
    coquille(s);
    COINJ.maj();
    cibles(null, s, Date.now());
    carteCo(k);
  }
  function paillettes(k) {
    const P = COINJ.plan().P[k], c = $1("#tank > .cj");
    if (!P || !c || COINJ.calme()) return;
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
    const bq = mode.m === "bq", pe = mode.m === "pe";
    mode = null;
    depart = null;
    arret();
    carteCo(null);
    bq && fermeCarte();
    const s = J.lire();
    coquille(s);
    cibles(null, s, Date.now());
    COINJ.barre();
    muet || msg(pe ? T("Ta perle t’attend avec le compost.") : "");
  }
  /* le compost coule de plus en plus vite, tant que le doigt reste */
  function coule(o, k, ms = 210) {
    o.pl = k;
    clearTimeout(o.tm);
    o.fini = 0;
    o.tm = setTimeout(function f() {
      o.a = 1;
      G.tient = 1;
      if (o.fini || !donner(k, 1)) return;
      ms = Math.max(110, ms * 0.94);
      o.tm = setTimeout(f, ms);
    }, 380);
  }
  function arret() {
    [Hd, C].forEach((o) => o && (clearTimeout(o.tm), (o.fini = 1)));
  }
  /* le clic qui suit un doigt gardé ou un glissé ne compte pas */
  function avale() {
    const f = (v) => (v.stopPropagation(), v.preventDefault());
    addEventListener("click", f, { capture: !0, once: !0 });
    setTimeout(() => removeEventListener("click", f, !0), 350);
  }
  /* depuis le coquillage : glisser une poignée de compost sur une plante */
  function bas(e) {
    const p = mode && mode.m === "co" && !Hd && e.target.closest("#tank > .cj .cjp.cible");
    if (p) return (Hd = { id: e.pointerId, x0: e.clientX, y0: e.clientY }), coule(Hd, +p.dataset.k);
    const b = e.target.closest('.cjbar [data-a="jdco"]');
    if (!b || C || (mode && mode.m !== "co") || J.mode() !== null || (!pk(J.lire()) && !J.un())) return;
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
      mode || ouvrirCo();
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
      C.a = 0;
      clearTimeout(C.tm);
      k >= 0 && coule(C, k);
      c.querySelectorAll(".cjp").forEach((q) => q.classList.toggle("vise", +q.dataset.k === k));
    }
  }
  function pose(e) {
    const c = C;
    C = null;
    clearTimeout(c.tm);
    c.fini = 1;
    if (!c.go) return;
    G.tient = 0;
    avale();
    c.el.remove();
    document.querySelectorAll("#tank > .cj .cjp.vise").forEach((q) => q.classList.remove("vise"));
    e.type === "pointerup" && c.k >= 0 && !c.a && donner(c.k);
    c.a && !occupe && carteCo(c.pl);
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
    !mode ? null : mode.m === "pe" ? { ic: PERLE(mode.c), q: mode.c, t1: T("Terminer"), t2: T("touche une plante"), a: "cjfin" } : mode.m === "co" ? { ic: COQUILLE(!0), t1: T("Terminer"), t2: T("touche une plante"), a: "cjfin" } : { ic: BQJ.svg([{ e: "rubis" }, { e: "laitue" }, { e: "anemone" }]), t1: T("Annuler"), t2: T("le bouquet"), a: "cjfin" };
  G.propose = (s, t) => {
    const a = attend(s, t);
    if (a && a.g === "al") return { ic: ICALG, t1: T("Désherber"), t2: T("une algue a poussé"), a: "jdher" };
    if (a) return { ic: ICI, t1: T("Tailler"), t2: T("des feuilles fanées"), a: "jdtai", v: a.x.k };
    const f = fleurs(s, t).length;
    if (f >= 3 && s.bqj !== jour()) return { ic: BQJ.svg([{ e: "rubis" }, { e: "laitue" }, { e: "anemone" }]), t1: T("Bouquet"), t2: T("{n} fleurs ouvertes", { n: f }), a: "jdbq" };
    if (pk(s) && J.G(s).p.some((x) => utile(x, t))) return { ic: COQUILLE(!0), t1: T("Composter"), t2: T("{n} en réserve", { n: pk(s) }), a: "jdco" };
    return null;
  };
  G.toucher = (k) => {
    if (mode) return mode.m === "co" ? donner(k) : mode.m === "pe" ? perler(k) : cueillir(k), !0;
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
  function ouvrirCo() {
    const s = J.lire();
    COINJ.carte();
    mode = { m: "co" };
    msg("");
    coquille(s);
    cibles(null, s, Date.now());
    COINJ.barre();
    carteCo(null);
  }
  /* pour visiteurs.js */
  window.CJC = { mode: () => mode, occupe: () => occupe, finMode, choisirPerle, PERLE, CARTE, svg, pop, son, pulse, attends, RARES };
  setTimeout(
    () =>
      Object.assign(act, {
        cjper: (c) => occupe || choisirPerle(c),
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
          if (occupe) return;
          if (mode && mode.m === "co") return finMode();
          if ((mode && mode.m === "bq") || J.mode() !== null) return;
          if (!pk(s) && !J.un() && !perles(s).length) return msg(T("Le coquillage est vide : les algues arrachées y deviennent du compost."));
          if (!perles(s).length && !J.G(s).p.some((x) => utile(x, Date.now()))) return msg(T(J.G(s).p.length ? "Toutes tes plantes ont déjà leur couleur rare." : "Plante d’abord une graine : le compost sert à tes plantes."));
          ouvrirCo();
        },
        jdbq() {
          COINJ.carte();
          mode = { m: "bq", L: [] };
          cibles(null, J.lire(), Date.now());
          COINJ.barre();
          carteBq();
        },
        cjfin: () => occupe || finBq(),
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
