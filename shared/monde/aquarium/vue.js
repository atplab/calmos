/* Vue de l'aquarium (refonte étape 4, partie 2) : bassins plus grands que l'écran, deux niveaux de zoom, déplacement.
   - AQVUE.taille() = [largeur, hauteur] du bassin ouvert en écrans (Aquarium 1 = 1 × 1).
   - #tank (classe aqv) = le bassin entier, posé en translate + scale ; les calques collés à la vitre (canvas 3D, voile,
     vitre sale, ondes…) sont recalés sur la fenêtre visible par --fx/--fy et l'échelle inverse --fi, à taille constante
     (--vw/--vh = la fenêtre). La caméra 3D suit (AQ3.vue()).
   - Vue normale (s = 1) : un doigt déplace la vue (deux doigts pendant le nettoyage) ; en placement, la vue défile près
     des bords. Vue d'ensemble : tout le bassin, rien à toucher. Pincer ou toucher deux fois pour passer de l'une à l'autre.
   - Coin jardin (v2091) : un écran de plus à droite du bassin, en vue proche seulement (monde/jardin/coin.js). v.ox dépasse alors le
     bord droit de 0 à 1 écran ; au bord, on continue de glisser et la vue s'arrête sur l'aquarium ou sur le jardin, jamais entre
     les deux. Le jardin tient sur un écran : ni zoom ni défilement. La vue d'ensemble montre seulement l'aquarium.
   - Mouvements amortis ; en mode calme, fondu au lieu du mouvement. */
(() => {
  if (typeof tankHTML !== "function") return;
  /* tailles des bassins (largeur × hauteur, en écrans) ; toujours carrées depuis v1784 ; hausse divisée par 2 en v2007 (demandé) */
  const TAILLES = { a: [1, 1], b: [1.1, 1.1], c: [1.2, 1.2], d: [1.3, 1.3], e: [1.4, 1.4], f: [1.5, 1.5], h: [1.6, 1.6], po: [1.25, 1.25] },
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
  /* coin jardin : bord droit du bassin (en écrans), part du jardin visible (0 à 1), jardin ouvert à ce moment-là */
  const bordD = () => (taille()[0] - 1) / 2,
    part = (v = S()) => (v.z || v.s < 0.999 ? 0 : Math.max(0, v.ox - bordD())),
    ouvertJ = () => !!(window.COINJ && document.querySelector("#tank > .cj") && !S().z && !(typeof aqEd !== "undefined" && aqEd));
  /* bornes : la fenêtre reste dans le bassin (centrée s'il est plus petit qu'elle) */
  function borner(v, F) {
    const [sx, sy] = taille(), hw = F.w / (2 * v.s), hh = F.h / (2 * v.s);
    const bx = (sx * F.w) / 2 - hw, by = (sy * F.h) / 2 - hh; /* demi-course autour du centre du bassin */
    let cx = v.ox * F.w, cy = ((sy - 1) / 2 - v.oy) * F.h; /* centre de la fenêtre / centre du bassin (px, y vers le bas) */
    const J = v.z || v.s < 0.999 || !window.COINJ ? 0 : F.w;
    cx = bx > 0 || J ? Math.max(-Math.max(0, bx), Math.min(Math.max(0, bx) + J, cx)) : 0;
    cy = by > 0 ? Math.max(-by, Math.min(by, cy)) : 0;
    v.ox = cx / F.w;
    v.oy = Math.min((sy - 1) / 2 - cy / F.h, (sy - 1) * (1 - Math.min(1, part(v)))); /* le jardin est au niveau du sable */
    return v;
  }
  const peutDefiler = () => {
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
    window.COINJ && COINJ.vue(part());
    typeof AQ3 !== "undefined" && AQ3.vue && AQ3.vue();
  }
  /* le bassin est rendu déjà calé (pas d'image de travers au rafraîchissement) */
  const _th = tankHTML;
  tankHTML = function (e) {
    const F = { w: innerWidth, h: innerHeight }, y = style(F);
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
  function vers(cible, ms = 480) {
    const v = S(), a = { ox: v.ox, oy: v.oy, s: v.s }, t0 = performance.now();
    cancelAnimationFrame(anim);
    if (calme()) {
      const t = $("#tank"), f = fenEl(t);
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
    if (v.z === z || part() > 0) return;
    const [, sy] = taille(), B = document.body;
    /* l'interface part et revient en fondu, tout ensemble ; un message déjà lu ne revient pas avec elle */
    B.classList.add("aqovt");
    clearTimeout(ovT);
    ovT = setTimeout(() => (B.classList.remove("aqovt"), S().z && sansMsg()), 700);
    z || sansMsg();
    if (z === 1) (v.n = { ox: v.ox, oy: v.oy }), (v.z = 1), vers({ ox: 0, oy: (sy - 1) / 2, s: sOv() });
    else (v.z = 0), vers(Object.assign({ s: 1 }, v.n || { ox: 0, oy: 0 }));
    try {
      sfx(z ? 520 : 660, 0.12);
    } catch (x) {}
  }
  const basculer = () => zoom(S().z ? 0 : 1);

  /* ---------- gestes ---------- */
  const P = new Map();
  let g = null, tap = null, inert = 0;
  const dansBassin = (e) => {
    const t = $("#tank");
    return t && e.target instanceof Element && t.contains(e.target) && !e.target.closest("button,a,input,.a3q,.aqb");
  };
  const bloquerClic = () => {
    const sw = (ev) => (ev.stopPropagation(), ev.preventDefault());
    addEventListener("click", sw, { capture: !0, once: !0 });
    setTimeout(() => removeEventListener("click", sw, !0), 500);
  };
  const lacher3D = () => typeof AQ3 !== "undefined" && AQ3.lacher && AQ3.lacher();
  /* la vue va plus vite que le doigt : on traverse le bassin d'un geste */
  const VITE = 2.3;
  function deplacer(dx, dy) {
    const v = S(), F = fen();
    if (part() > 0) return;
    v.ox = Math.min(v.ox - dx / (F.w * v.s), v.z ? 1e9 : bordD()); /* le bord du bassin arrête l'élan */
    v.oy += dy / (F.h * v.s);
    appliquer();
  }
  /* glisser d'un doigt : dans le bassin, puis au-delà du bord droit vers le jardin (à la vitesse du doigt, ou presque) */
  function glisser(dx, dy) {
    const v = S(), F = fen(), m = bordD();
    if (ouvertJ() && (v.ox > m + 1e-4 || (v.ox > m - 1e-4 && dx < 0))) {
      v.ox = Math.max(m, Math.min(m + 1, v.ox - (dx * 1.25) / F.w));
      appliquer();
    } else deplacer(dx * VITE, dy * VITE);
  }
  /* vers le jardin (1) ou l'aquarium (0) ; ms = 0 : tout de suite */
  function allerJ(j, ms) {
    const v = S(), m = bordD();
    cancelAnimationFrame(inert);
    if (j && v.z) v.z = 0; /* depuis la vue d'ensemble : on descend droit au jardin */
    if (j && !ouvertJ()) return;
    const c = { ox: j ? m + 1 : Math.min(v.ox, m), oy: j ? 0 : v.oy, s: 1 };
    if (ms === 0) return Object.assign(v, c), appliquer();
    if (Math.abs(c.ox - v.ox) > 1e-3) vers(c, ms || 260 + 420 * Math.min(1, Math.abs(c.ox - v.ox)));
  }
  /* au lâcher, entre les deux : on finit le chemin dans le sens du geste */
  const arreterJ = (vx) => {
    const k = part();
    if (k <= 0 || k >= 1) return !1;
    allerJ(Math.abs(vx) > 0.25 ? (vx < 0 ? 1 : 0) : k > 0.5 ? 1 : 0);
    return !0;
  };
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!dansBassin(e)) return;
      cancelAnimationFrame(inert);
      if (part() > 0 && part() < 1) cancelAnimationFrame(anim);
      P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), dc: !!e.target.closest(".dc.mv"), dd: !!(window.AQDD && AQDD.sur(e)), j: !!(window.COINJ && COINJ.sur(e)) });
      const ed = typeof aqEd !== "undefined" && aqEd;
      if (S().z === 1 && !P.get(e.pointerId).dd) {
        /* vue d'ensemble : rien à toucher, sauf les décors qu'on peut déplacer (v1786, demandé) */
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
      if (p.j && COINJ.tient()) return; /* une plante du jardin suit le doigt */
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
      if (ed || p.dd) {
        if (p.dc || (p.dd && AQDD.tient())) bord(e);
        return;
      }
      const ax = Math.abs(p.x - p.x0), ay = Math.abs(p.y - p.y0), auJ = part() > 0;
      /* bassin d'un seul écran : seulement un geste à l'horizontale, vers le jardin */
      if (!g && P.size === 1 && (peutDefiler() || (ouvertJ() && ax > ay * 1.2)) && (auJ || !$("#aqstw")) && Math.hypot(ax, ay) > 9) {
        g = { type: "glisse" };
        lacher3D();
        bloquerClic();
      }
      if (g && g.type === "glisse") glisser(dx, dy);
    },
    !0,
  );
  const fin = (e) => {
    const p = P.get(e.pointerId);
    if (!p) return;
    P.delete(e.pointerId);
    arretBord();
    let regle = 0;
    const court = performance.now() - p.t0 < 260 && Math.hypot(p.x - p.x0, p.y - p.y0) < 12;
    if (g && g.type === "glisse" && !calme()) {
      /* petit élan amorti, d'après la vitesse des 100 dernières ms (v1785) : avant, la dernière vitesse était gardée
         même si le doigt s'était arrêté avant d'être levé → la vue partait d'un coup jusqu'au bord (« téléportation ») */
      const h = p.h || [], n0 = performance.now(), d = h[h.length - 1];
      let vx = 0, vy = 0, V0 = 1;
      if (d && n0 - d[0] < 60) {
        const a = h.find((q) => d[0] - q[0] <= 100) || d, dt = d[0] - a[0];
        if (dt > 8) (vx = ((d[1] - a[1]) / dt) * VITE), (vy = ((d[2] - a[2]) / dt) * VITE);
      }
      if (arreterJ(vx / VITE)) (V0 = 0), (regle = 1);
      const V = V0 * Math.hypot(vx, vy), VMAX = 4.5; /* px/ms */
      V > VMAX && ((vx *= VMAX / V), (vy *= VMAX / V));
      let t0 = performance.now();
      const pas = (t) => {
        const dt = Math.min(40, Math.max(1, t - t0));
        t0 = t;
        const k = Math.exp(-dt / 280);
        vx *= k;
        vy *= k;
        if (Math.hypot(vx, vy) < 0.02) return;
        deplacer(vx * dt, vy * dt);
        inert = requestAnimationFrame(pas);
      };
      if (V > 0.05) inert = requestAnimationFrame(pas);
    }
    if (!g && court && e.type === "pointerup" && !(typeof aqEd !== "undefined" && aqEd)) {
      const n = performance.now();
      /* délai entre le 1er lâcher et le 2e appui (comme Android), pas entre les deux lâchers */
      if (tap && p.t0 - tap.t < 330 && Math.hypot(p.x - tap.x, p.y - tap.y) < 40) (tap = null), basculer();
      else tap = { t: n, x: p.x, y: p.y };
    }
    if (!P.size) g = null;
    /* geste interrompu, simple toucher pendant le trajet, mode calme : jamais entre les deux */
    if (!P.size && !regle) arreterJ(0);
  };
  document.addEventListener("pointerup", fin, !0);
  document.addEventListener("pointercancel", fin, !0);
  /* ordinateur : molette = déplacement, Ctrl + molette (ou pincement du pavé) = zoom */
  addEventListener(
    "wheel",
    (e) => {
      if (!dansBassin(e)) return;
      if (e.ctrlKey) return e.preventDefault(), Math.abs(e.deltaY) > 2 && zoom(e.deltaY > 0 ? 1 : 0);
      /* pavé tactile ou Maj + molette : au bord droit, on passe au jardin ; vers la gauche, on en revient */
      const hx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (Math.abs(hx) > 12 && Math.abs(hx) >= Math.abs(e.deltaX ? e.deltaY : 0)) {
        if (part() >= 1 && hx < 0) return e.preventDefault(), allerJ(0);
        if (!part() && hx > 0 && ouvertJ() && S().ox > bordD() - 1e-3) return e.preventDefault(), allerJ(1);
      }
      if (part() > 0) return e.preventDefault();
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

  window.AQVUE = { taille, fen, etat: () => S(), appliquer, zoom, basculer, TAILLES, jardin: () => part(), allerJ };
})();
