/* Vue de l'aquarium (refonte étape 4, partie 2) : bassins plus grands que l'écran, deux niveaux de zoom, déplacement.
   - AQVUE.taille() = [largeur, hauteur] du bassin ouvert en écrans (Aquarium 1 = 1 × 1).
   - #tank (classe aqv) = le bassin entier, posé en translate + scale ; les calques collés à la vitre (canvas 3D, voile,
     vitre sale, ondes…) sont recalés sur la fenêtre visible par --fx/--fy et l'échelle inverse --fi, à taille constante
     (--vw/--vh = la fenêtre). La caméra 3D suit (AQ3.vue()).
   - Vue normale (s = 1) : un doigt déplace la vue (deux doigts pendant le nettoyage) ; en placement, la vue défile près
     des bords. Vue d'ensemble : tout le bassin, rien à toucher. Pincer ou toucher deux fois pour passer de l'une à l'autre.
   - Jardin (v2166) : il est dans la coquille de Zeni (monde/jardin/coquille.js), plus à droite du bassin. Il couvre la vue, qui ne bouge
     pas dessous ; glisser au bord n'ouvre plus rien.
   - Ouverture (v2269) : tout le bassin, puis la vue s'approche (ENT). Les boutons restent là et rien n'est bloqué.
   - Mouvements amortis ; en mode calme, fondu au lieu du mouvement. */
(() => {
  if (typeof tankHTML !== "function") return;
  /* tailles des bassins (largeur × hauteur, en écrans) ; toujours carrées depuis v1784 ; hausse divisée par 2 en v2007, puis
     réduites le 1er janv. 2027 (« même le 1,4x est gros », « on le voit jamais au complet »). Quatre marches choisies par lui : 1, 1,1, 1,2
     et 1,3, jamais plus (volcan et abysses : 1,3) ; Polaire : la marche la plus proche */
  const TAILLES = { a: [1, 1], b: [1.1, 1.1], c: [1.1, 1.1], d: [1.2, 1.2], e: [1.2, 1.2], f: [1.3, 1.3], h: [1.3, 1.3], po: [1.1, 1.1] },
    /* hauteurs d'avant la v2269 : les décors posés restent enregistrés dans cette mesure (aqHaut, ecran.js) */
    AVANT = { b: 1.1, c: 1.2, d: 1.3, e: 1.4, f: 1.5, h: 1.6, po: 1.25 },
    ETATS = {},
    calme = () => document.body.classList.contains("calm");
  const mode = () => (typeof window.AQMD === "function" ? AQMD() : "a"),
    taille = () => TAILLES[mode()] || [1, 1],
    st0 = () => ({ ox: 0, oy: 0, s: 1, z: 0, n: null }),
    S = () => ETATS[mode()] || (ETATS[mode()] = st0());
  const fenEl = (t) => (t && t.closest(".aqfs")) || (t && t.parentElement);
  function fen(t) {
    const e = fenEl(t || $("#tank"));
    return e && e.clientWidth ? { w: e.clientWidth, h: e.clientHeight } : { w: innerWidth, h: innerHeight };
  }
  const sOv = () => {
    const [sx, sy] = taille();
    /* vue d'ensemble = le bassin entier à l'écran (v1783, demandé) : bandes d'eau autour s'il est plus large que haut */
    return Math.min(1, 1 / sx, 1 / sy);
  };
  /* bornes : la fenêtre reste dans le bassin (centrée s'il est plus petit qu'elle) */
  function borner(v, F) {
    const [sx, sy] = taille(), hw = F.w / (2 * v.s), hh = F.h / (2 * v.s);
    const bx = (sx * F.w) / 2 - hw, by = (sy * F.h) / 2 - hh; /* demi-course autour du centre du bassin */
    let cx = v.ox * F.w, cy = ((sy - 1) / 2 - v.oy) * F.h; /* centre de la fenêtre / centre du bassin (px, y vers le bas) */
    cx = bx > 0 ? Math.max(-bx, Math.min(bx, cx)) : 0;
    cy = by > 0 ? Math.max(-by, Math.min(by, cy)) : 0;
    v.ox = cx / F.w;
    v.oy = (sy - 1) / 2 - cy / F.h;
    return v;
  }
  const peutDefiler = () => {
    if (ENT) return !0;
    const [sx, sy] = taille(), s = S().s;
    return sx * s > 1.001 || sy * s > 1.001;
  };
  /* style du bassin pour l'état courant */
  function style(F) {
    const [sx, sy] = taille(), v = borner(S(), F), W = sx * F.w, H = sy * F.h,
      wcx = W / 2 + v.ox * F.w, wcy = H - F.h / 2 - v.oy * F.h,
      tx = F.w / 2 - v.s * wcx, ty = F.h / 2 - v.s * wcy;
    return {
      css: `left:0;top:0;right:auto;bottom:auto;width:${W}px;height:${H}px;transform-origin:0 0;transform:translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${v.s.toFixed(4)});--fx:${(-tx / v.s).toFixed(1)}px;--fy:${(-ty / v.s).toFixed(1)}px;--fi:${(1 / +v.s.toFixed(4)).toFixed(6)};--vw:${F.w}px;--vh:${F.h}px;`,
      ratio: W / H,
    };
  }
  function appliquer() {
    const t = $("#tank");
    if (!t) return;
    const F = fen(t), y = style(F);
    t.classList.add("aqv");
    t.style.cssText = t.style.cssText.replace(/left:[^;]*;top:[^;]*;right:auto;bottom:auto;width:[^;]*;height:[^;]*;transform-origin:[^;]*;transform:[^;]*;--fx:[^;]*;--fy:[^;]*;--fi:[^;]*;--vw:[^;]*;--vh:[^;]*;/, "") + y.css;
    t.classList.toggle("aqov", S().z === 1);
    document.body.classList.toggle("aqovw", S().z === 1 && !!t.closest(".aqfs"));
    typeof AQ3 !== "undefined" && AQ3.vue && AQ3.vue();
  }
  /* le bassin est rendu déjà calé (pas d'image de travers au rafraîchissement) */
  const _th = tankHTML;
  /* taille de la fenêtre gardée d'une fois à l'autre : la relire ici faisait calculer toute la page juste avant de la changer (v2281) */
  let FW = null;
  addEventListener("resize", () => (FW = null));
  tankHTML = function (e) {
    (FW && FW.w && FW.h) || (FW = { w: innerWidth, h: innerHeight });
    const F = FW, y = style(F);
    AQR = y.ratio;
    const h = _th.apply(this, arguments);
    return h.replace('id="tank" style="', 'id="tank" style="' + y.css).replace('class="tank', 'class="tank aqv' + (S().z === 1 ? " aqov" : ""));
  };
  let vu = null;
  setInterval(() => {
    const t = $("#tank");
    if (t && t !== vu) {
      vu = t;
      const [sx, sy] = taille(), sz = sx + "x" + sy;
      if (t.dataset.vt !== sz) (t.dataset.vt = sz), typeof AQ3 !== "undefined" && AQ3.refit && AQ3.refit();
      appliquer();
    }
  }, 120);
  addEventListener("resize", () => setTimeout(appliquer, 60));

  /* ---------- transitions amorties ---------- */
  let anim = 0;
  const lisse = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  function vers(cible, ms = 480, voile) {
    const v = S(), a = { ox: v.ox, oy: v.oy, s: v.s }, t0 = performance.now();
    cancelAnimationFrame(anim);
    if (calme()) {
      const t = $("#tank"), f = voile || fenEl(t);
      f && (f.style.transition = "opacity .22s", (f.style.opacity = 0));
      setTimeout(() => {
        Object.assign(v, cible);
        appliquer();
        f && (f.style.opacity = "");
        setTimeout(() => f && (f.style.transition = ""), 260);
      }, 230);
      return;
    }
    const pas = (n) => {
      const k = Math.min(1, (n - t0) / ms), e = lisse(k);
      v.ox = a.ox + (cible.ox - a.ox) * e;
      v.oy = a.oy + (cible.oy - a.oy) * e;
      v.s = a.s + (cible.s - a.s) * e;
      appliquer();
      if (k < 1) anim = requestAnimationFrame(pas);
    };
    anim = requestAnimationFrame(pas);
  }
  let ovT = 0;
  const sansMsg = () => {
    const m = $("#m-aq");
    m && (m.textContent = "");
  };
  function zoom(z) {
    const v = S();
    if (v.z === z) return;
    const [, sy] = taille(), B = document.body, but = ENT && ENT.n;
    ENT = null; /* la vue repart d'où elle en est */
    /* l'interface part et revient en fondu, tout ensemble ; un message déjà lu ne revient pas avec elle */
    B.classList.add("aqovt");
    clearTimeout(ovT);
    ovT = setTimeout(() => (B.classList.remove("aqovt"), S().z && sansMsg()), 700);
    z || sansMsg();
    if (z === 1) (v.n = but || { ox: v.ox, oy: v.oy }), (v.z = 1), vers({ ox: 0, oy: (sy - 1) / 2, s: sOv() });
    else (v.z = 0), vers(Object.assign({ s: 1 }, v.n || { ox: 0, oy: 0 }));
    try {
      sfx(z ? 520 : 660, 0.12);
    } catch (x) {}
  }
  const basculer = () => zoom(S().z ? 0 : 1);

  /* ---------- ouverture (v2269, demandé le 1er janv. 2027) : on voit tout le bassin, puis on s'approche doucement ----------
     ENT = { v : état du bassin, m : aquarium, n : place d'arrivée (là où il l'avait laissé), h : heure de la dernière image, t : temps passé
     (une image en retard compte pour 100 ms au plus : pas de saut si le téléphone cale), vu : décor visible, go : départ }.
     À l'ouverture et en changeant d'aquarium. Les boutons restent à l'écran ; un toucher fait approcher tout de suite et agit comme
     d'habitude. Même mouvement que le retour de la vue d'ensemble : aucun calque créé ni redimensionné (règle de la v2085). */
  const TOUT = 1400, APPROCHE = 1600, VITEFAIT = 700;
  let ENT = null, mEnt = null;
  function finEntree() {
    ENT && Object.assign(ENT.v, ENT.n, { s: 1 });
    ENT = null;
  }
  function entrer() {
    finEntree();
    const v = S(), s = sOv();
    if (v.z || s > 0.999) return;
    ENT = { v, m: mode(), n: { ox: v.ox, oy: v.oy }, h: 0, t: 0, t0: performance.now() };
    Object.assign(v, { ox: 0, oy: (taille()[1] - 1) / 2, s });
    requestAnimationFrame(tour);
  }
  function approcher(ms) {
    if (!ENT || ENT.go) return;
    /* décor pas encore là (photo ou eau du thème à l'écran) : on s'approchera dès qu'il apparaît (v2281) */
    if (!ENT.vu) return void (ENT.vite = 1);
    const { v, n } = ENT;
    if (calme()) return (ENT = null), vers({ ...n, s: 1 }, 0, $("#tank"));
    Object.assign(ENT, { go: 1, t: 0, ms, a: { ox: v.ox, oy: v.oy, s: v.s } });
  }
  function tour(n) {
    const t = $("#tank"), e = ENT;
    if (!e) return;
    /* écran quitté, autre aquarium, jardin ouvert par-dessus : la vue normale tout de suite */
    if (!t || mode() !== e.m || t.closest(".aujardin")) return finEntree(), t && appliquer();
    const dt = e.h ? Math.min(100, n - e.h) : 0;
    e.h = n;
    if (!e.go) {
      if (e.vu) ((e.t += dt) > TOUT && approcher(APPROCHE)) || (e.vite && e.t > 500 && approcher(VITEFAIT)); /* 500 ms : la fin du fondu */
      else e.vu = t.classList.contains("g3on") || !t.classList.contains("g3") || n - e.t0 > 4000;
      if (!ENT) return;
    } else {
      e.t += dt;
      const k = Math.min(1, e.t / e.ms), q = lisse(k);
      e.v.ox = e.a.ox + (e.n.ox - e.a.ox) * q;
      e.v.oy = e.a.oy + (e.n.oy - e.a.oy) * q;
      e.v.s = e.a.s + (1 - e.a.s) * q;
      if (k === 1) ENT = null;
      appliquer();
      if (k === 1) return;
    }
    requestAnimationFrame(tour);
  }
  document.addEventListener("pointerdown", () => approcher(VITEFAIT), !0);
  const ouvre = () => {
    const m = mode();
    ($("#tank") && m === mEnt) || entrer();
    mEnt = m;
  };
  const _as = aquaScreen;
  aquaScreen = function () {
    ouvre();
    return _as.apply(this, arguments);
  };
  const _ar = aquaRefresh; /* changer d'aquarium passe par ici (jardins.js) */
  aquaRefresh = function () {
    $("#tank") && ouvre();
    return _ar.apply(this, arguments);
  };

  /* ---------- gestes ---------- */
  const P = new Map();
  let g = null, tap = null, inert = 0;
  const dansBassin = (e) => {
    const t = $("#tank");
    return t && e.target instanceof Element && t.contains(e.target) && !e.target.closest("button,a,input,.a3q,.aqb,.cj,.cjplg");
  };
  const bloquerClic = () => {
    const sw = (ev) => (ev.stopPropagation(), ev.preventDefault());
    addEventListener("click", sw, { capture: !0, once: !0 });
    setTimeout(() => removeEventListener("click", sw, !0), 500);
  };
  const lacher3D = () => typeof AQ3 !== "undefined" && AQ3.lacher && AQ3.lacher();
  /* v2139 (demandé : « en un léger bougement de doigt on passe de tout en bas à tout en haut ») : la vue suit le doigt, à peine plus
     vite (avant : 2,3 fois), avec un élan court : ELAN en ms, amorti à 60 % de la vitesse du doigt, VMAX en px/ms */
  const VITE = 1.2, ELAN = 160, AMORTI = 0.6, VMAX = 1.2;
  function deplacer(dx, dy) {
    const F = fen(), v = ENT ? ENT.n : S();
    if (ENT) {
      /* le doigt glisse pendant l'ouverture : il déplace l'endroit où la vue arrive */
      approcher(VITEFAIT);
      if (ENT) {
        const b = borner({ ox: v.ox - dx / F.w, oy: v.oy + dy / F.h, s: 1 }, F);
        return (v.ox = b.ox), void (v.oy = b.oy);
      }
    }
    v.ox -= dx / (F.w * v.s);
    v.oy += dy / (F.h * v.s);
    appliquer();
  }
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!dansBassin(e)) return;
      cancelAnimationFrame(inert);
      P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), dc: !!e.target.closest(".dc.mv"), dd: !!(window.AQDD && AQDD.sur(e)) });
      const ed = typeof aqEd !== "undefined" && aqEd;
      /* un animal sous le doigt ou la souris : il répond, dans les deux vues (demandé, 31 déc. 2026), et deux touchers sur lui ne changent pas de vue */
      P.get(e.pointerId).an = !ed && typeof AQ3 !== "undefined" && !!AQ3.sous && !!AQ3.sous(e);
      if (S().z === 1 && !P.get(e.pointerId).dd && !P.get(e.pointerId).an) {
        /* vue d'ensemble : rien d'autre à toucher, sauf les décors qu'on peut déplacer (v1786, demandé) */
        e.stopPropagation();
        bloquerClic();
      }
      if (P.size === 2 && !ed && !(window.AQDD && AQDD.tient())) {
        const [a, b] = [...P.values()];
        lacher3D();
        g = { type: "pince", d0: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, fait: 0 };
        e.stopPropagation();
        bloquerClic();
      }
    },
    !0,
  );
  document.addEventListener(
    "pointermove",
    (e) => {
      const p = P.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      /* historique des 120 dernières ms pour l'élan (vitesse réelle, en px/ms) */
      const tn = performance.now();
      (p.h = p.h || []).push([tn, p.x, p.y]);
      while (p.h.length > 2 && tn - p.h[0][0] > 120) p.h.shift();
      const ed = typeof aqEd !== "undefined" && aqEd;
      if (g && g.type === "pince" && P.size >= 2) {
        const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (!g.fait && d / g.d0 < 0.78 && S().z === 0) (g.fait = 1), zoom(1);
        else if (!g.fait && d / g.d0 > 1.28 && S().z === 1) (g.fait = 1), zoom(0);
        else if (!g.fait && peutDefiler()) deplacer((mx - g.mx) * VITE, (my - g.my) * VITE);
        g.mx = mx;
        g.my = my;
        return;
      }
      if (ed || (p.dd && AQDD.tient())) {
        if (p.dc || (p.dd && AQDD.glisse())) bord(e);
        return;
      }
      if (!g && P.size === 1 && peutDefiler() && !$("#aqstw") && Math.hypot(p.x - p.x0, p.y - p.y0) > 9) {
        g = { type: "glisse" };
        lacher3D();
        bloquerClic();
      }
      if (g && g.type === "glisse") deplacer(dx * VITE, dy * VITE);
    },
    !0,
  );
  const fin = (e) => {
    const p = P.get(e.pointerId);
    if (!p) return;
    P.delete(e.pointerId);
    arretBord();
    const court = performance.now() - p.t0 < 260 && Math.hypot(p.x - p.x0, p.y - p.y0) < 12;
    if (g && g.type === "glisse" && !calme()) {
      /* petit élan amorti, d'après la vitesse des 100 dernières ms (v1785) : avant, la dernière vitesse était gardée
         même si le doigt s'était arrêté avant d'être levé → la vue partait d'un coup jusqu'au bord (« téléportation ») */
      const h = p.h || [], n0 = performance.now(), d = h[h.length - 1];
      let vx = 0, vy = 0;
      if (d && n0 - d[0] < 60) {
        const a = h.find((q) => d[0] - q[0] <= 100) || d, dt = d[0] - a[0];
        if (dt > 8) (vx = (d[1] - a[1]) / dt), (vy = (d[2] - a[2]) / dt);
      }
      vx *= VITE * AMORTI;
      vy *= VITE * AMORTI;
      const V = Math.hypot(vx, vy); /* px/ms */
      V > VMAX && ((vx *= VMAX / V), (vy *= VMAX / V));
      let t0 = performance.now();
      const pas = (t) => {
        const dt = Math.min(40, Math.max(1, t - t0));
        t0 = t;
        const k = Math.exp(-dt / ELAN);
        vx *= k;
        vy *= k;
        if (Math.hypot(vx, vy) < 0.02) return;
        deplacer(vx * dt, vy * dt);
        inert = requestAnimationFrame(pas);
      };
      if (V > 0.05) inert = requestAnimationFrame(pas);
    }
    if (p.an) tap = null;
    else if (!g && court && e.type === "pointerup" && !(typeof aqEd !== "undefined" && aqEd)) {
      const n = performance.now();
      /* délai entre le 1er lâcher et le 2e appui (comme Android), pas entre les deux lâchers */
      if (tap && p.t0 - tap.t < 330 && Math.hypot(p.x - tap.x, p.y - tap.y) < 40) (tap = null), basculer();
      else tap = { t: n, x: p.x, y: p.y };
    }
    if (!P.size) g = null;
  };
  document.addEventListener("pointerup", fin, !0);
  document.addEventListener("pointercancel", fin, !0);
  /* ordinateur : molette = déplacement, Ctrl + molette (ou pincement du pavé) = zoom */
  addEventListener(
    "wheel",
    (e) => {
      if (!dansBassin(e)) return;
      if (e.ctrlKey) return e.preventDefault(), Math.abs(e.deltaY) > 2 && zoom(e.deltaY > 0 ? 1 : 0);
      if (peutDefiler()) e.preventDefault(), deplacer(-e.deltaX * 1.5, -e.deltaY * 1.5);
    },
    { passive: !1 },
  );

  /* ---------- placement : la vue défile toute seule près des bords ---------- */
  let bordR = 0, dernier = null;
  function bord(e) {
    dernier = { x: e.clientX, y: e.clientY, id: e.pointerId };
    if (bordR || !peutDefiler()) return;
    let tb = 0;
    // v1791 : vitesse en temps réel (16 px toutes les 1/120 s, rythme d'avant à 120 Hz), plus par image
    const pas = (t) => {
      bordR = 0;
      const k = tb ? Math.min(4, (t - tb) / (1000 / 120)) : 1;
      tb = t;
      if (!dernier || !P.has(dernier.id)) return;
      const F = fen(), m = 0.1, kx = dernier.x / F.w, ky = dernier.y / F.h,
        vx = kx < m ? (m - kx) / m : kx > 1 - m ? -(kx - 1 + m) / m : 0,
        vy = ky < m ? (m - ky) / m : ky > 1 - m ? -(ky - 1 + m) / m : 0;
      if (!vx && !vy) return;
      const v = S(), a = { ox: v.ox, oy: v.oy };
      deplacer(vx * 16 * k, vy * 16 * k);
      if (v.ox !== a.ox || v.oy !== a.oy)
        /* le décor tenu suit le doigt pendant que la vue défile */
        document.dispatchEvent(new PointerEvent("pointermove", { clientX: dernier.x, clientY: dernier.y, pointerId: dernier.id, bubbles: !0, pointerType: "touch", isPrimary: !0 }));
      bordR = requestAnimationFrame(pas);
    };
    bordR = requestAnimationFrame(pas);
  }
  const arretBord = () => (cancelAnimationFrame(bordR), (bordR = 0));

  const css = document.createElement("style");
  css.textContent = `/* v2022 : clignotement en glissant. Le bassin (#tank) et les calques collés à la vitre ont chacun leur couche :
   glisser ne fait que déplacer des images déjà dessinées. Avant, chaque mouvement redessinait tout le bassin (plus
   grand que l'écran) et le téléphone affichait des morceaux pas encore redessinés, plus clairs ou décalés. */
.tank.aqv{will-change:transform}
.tank.aqv.g3{overflow:visible;background:transparent}
.aqfs:has(.tank.aqv){background:#0d3552;overflow:hidden}
.tank.aqv>.aq3,.tank.aqv>.aq3t,.tank.aqv>.a3l,.tank.aqv>.a3fen,.tank.aqv>.aqm-haze,.tank.aqv>.aqstw,.tank.aqv>.sky,.tank.aqv>.rays,.tank.aqv>.skn{inset:auto;left:0!important;top:0!important;translate:var(--fx,0px) var(--fy,0px);scale:var(--fi,1);transform-origin:0 0;will-change:translate,scale;width:var(--vw,100%)!important;height:var(--vh,100%)!important;right:auto!important;bottom:auto!important}
.tank>.a3fen{position:absolute;inset:0;z-index:7;pointer-events:none}
.a3fen>.a3q{pointer-events:auto}
.tank.aqov .pl,.tank.aqov .dc.lgo{pointer-events:none}
/* v2085 : clignotement au retour de la vue d'ensemble (vidéo du 23 déc.). Deux causes, même règle : pendant et à la fin d'une
   animation, aucun calque ne doit être créé, supprimé ni changer de taille, sinon le téléphone montre un trou quelques images.
   1. les voiles collés à la vitre changeaient de largeur et de hauteur à chaque image (bande bleue) → taille fixe, échelle inverse ;
   2. la barre de navigation perdait son calque à la fin de sa transition (elle disparaissait 3 images) → calque gardé au Bassin. */
.aqfs>:is(.aqhd,.aqvg,.aqst,.m,.aqbar,.aqedb){will-change:opacity}
body.aqovt .aqfs>:is(.aqhd,.aqvg,.aqst,.m,.aqbar,.aqedb){transition:opacity .35s ease}
body.aqovw .aqfs>:not(.tank):not(script):not(style){opacity:0;pointer-events:none}
body.aqovw .aqhd,body.aqovw .aqbar{opacity:0!important;pointer-events:none!important}
body.aqovw .aqvg button{pointer-events:none}
/* vue d'ensemble : la barre de navigation descend et disparaît (double toucher ou pincer pour revenir) */
#nav{transition:transform .35s ease,opacity .35s ease}
body:has(.aqfs) #nav{will-change:transform,opacity}
body.aqovw #nav{transform:translateY(110%)!important;opacity:0;pointer-events:none}
body.calm.aqovw #nav{transform:none!important}
/* tous les gestes du bassin sont gérés ici (glisser, pincer, déplacer un décor) : sans ça, le téléphone
   prend le geste pour un défilement et annule le glisser (pointercancel) après deux mouvements */
.aqfs .tank.aqv{touch-action:none;-webkit-tap-highlight-color:transparent}
.aqfs .tank.aqv *{-webkit-tap-highlight-color:transparent}
/* appui long dans l'aquarium : pas de sélection de texte ni de menu Copier */
.aqfs{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.aqfs input,.aqfs textarea,.aqfs [contenteditable]{-webkit-user-select:text;user-select:text}`;
  document.head.appendChild(css);

  window.AQVUE = { taille, avant: () => AVANT[mode()] || taille()[1], fen, etat: () => S(), appliquer, zoom, basculer, TAILLES };
})();
