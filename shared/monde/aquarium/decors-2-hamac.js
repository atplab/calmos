/* Hamac à sieste (décor hamac, niveau 23) : vide au repos ; un vrai poisson 3D du bassin vient y dormir.
   Demandé (déc. 2026) : le dormeur doit être un poisson de l'aquarium, pas un dessin.
   Il arrive au-dessus, se couche dans la toile (tête sur le coussin), ferme les yeux, dort, se réveille et repart.
   Couché, il est placé à chaque image par f.couche (appelé par act, scene-3d.js) d'après un repère du dessin (.d2lit) : quand
   le hamac se balance ou qu'on le berce, il bouge avec lui. Une copie du devant de la toile (AQD2.toile, .d2lav) passe
   au-dessus du canvas 3D et suit la même matrice. Un seul dormeur à la fois ; nageurs qui tiennent dans la toile ; jamais en
   mode calme ni en rangement. Tout seul : toutes les 45 à 90 s ; au toucher : le plus proche vient, ou le dormeur est bercé. */
(() => {
  if (!window.AQD2 || !AQD2.viv) return;
  const { pret, libre, taille } = AQD2.viv,
    VB = [150, 96],
    LARG = 86,
    HAUT = 38;
  const lisse = (q) => q * q * (3 - 2 * q),
    tourne = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  let P = null;
  const fin = (ok) => {
    const p = P;
    if (!p) return;
    P = null;
    clearInterval(p.h);
    const f = p.f;
    f.couche = null;
    f.lave = 0;
    f.tap = p.tap;
    f.blink = 2;
    f.mode === "sig" && (f.mode = null);
    p.el.classList.remove("d2dodo");
    if (p.av) (p.av.style.opacity = 0), setTimeout(() => p.av.remove(), 260);
    if (ok && f.g && f.g.parent) (f.joy = 1), (f.wig = 0.7), AQ3.K.emote(f, "heart");
  };
  const nuit = () => {
    const t = document.querySelector("#tank");
    return !!t && t.dataset.ph === "night";
  };
  const inviter = (el, f) => {
    const t = pret();
    if (P || !t || !el || !el.isConnected || !t.contains(el)) return 0;
    const r0 = el.getBoundingClientRect(), lit = el.querySelector(".d2lit"), fixe = el.querySelector(".d2fix");
    if (!lit || !fixe || r0.width < 60 || r0.right < 30 || r0.left > innerWidth - 30) return 0;
    const pt = (x, y, z) => {
      const m = fixe.getScreenCTM(), p = new DOMPoint(x, y).matrixTransform(m);
      return AQ3.monde(p.x, p.y, z);
    };
    /* profondeur : la plus proche où il tient dans la toile */
    const S = taille(f);
    let z = null;
    for (const q of [0.3, -0.4, -1.1, -1.8, -2.5, -3.2, -3.9]) {
      const u = pt(75, 44, q).distanceTo(pt(85, 44, q)) / 10;
      if (S.h <= HAUT * u && S.l <= LARG * u) { z = q; break; }
    }
    if (z === null) return 0;
    const u = pt(75, 44, z).distanceTo(pt(85, 44, z)) / 10,
      demi = S.h / u / 2, /* demi-hauteur en unités du dessin */
      yLit = 53 - demi * 0.55, /* un peu plus de la moitié du corps dépasse de la toile */
      yHaut = 40 - demi - 6;
    lit.setAttribute("cy", yLit);
    P = { f, el, e: 0, t0: AQ3.K.G.value, h: 0, av: null, tap: f.tap, duree: nuit() ? 30 + Math.random() * 14 : 16 + Math.random() * 9 };
    const p = P;
    f.mode = "sig";
    f.rest = !1;
    f.deco = null;
    f.lave = 1;
    const ok = () => pret() && el.isConnected && f.g && f.g.parent && !f.vis && f.mode === "sig";
    /* couché : place, penche et ferme les yeux à chaque image */
    const coucher = (f, dt) => {
      if (!ok()) return fin(0), 0;
      const T = AQ3.K.G.value - p.t0, m = lit.getScreenCTM(), b = fixe.getScreenCTM();
      if (!m || !b) return 0;
      const rel = b.inverse().multiply(m);
      p.g && p.g.setAttribute("transform", `matrix(${[rel.a, rel.b, rel.c, rel.d, rel.e, rel.f].map((v) => v.toFixed(4)).join(" ")})`);
      const c = new DOMPoint(75, yLit + 0.5 * Math.sin(T * 1.5)).matrixTransform(m), L = AQ3.monde(c.x, c.y, z), H = pt(75, yHaut, z), ang = -Math.atan2(m.b, m.a);
      if (!L || !H) return 0;
      f.vel.set(0.001, 0, 0);
      f.bank = 0;
      f.yr = 0;
      if (p.e === 1) {
        const q = lisse(Math.min(1, T / 1.9));
        f.pos.lerpVectors(p.de, H, Math.min(1, q * 2.4));
        q > 0.4 && f.pos.lerpVectors(H, L, lisse((q - 0.4) / 0.6));
        f.yaw = tourne(p.yaw, 0, Math.min(1, q * 1.8));
        f.pitch = ang * q;
        if (T >= 1.9) (p.e = 2), (p.t0 += T), p.el.classList.add("d2dodo");
      } else if (p.e === 2) {
        f.pos.copy(L);
        f.yaw = 0;
        f.pitch = ang;
        f.joy = f.wig = 0;
        T > 0.5 && (f.blink = -0.07 + dt); /* paupières fermées (blinkUpd) */
        if (T > p.duree || f.mange) (p.e = 3), (p.t0 += T), (f.blink = 2), p.el.classList.remove("d2dodo");
      } else {
        const q = lisse(Math.min(1, T / 1.5));
        f.pos.lerpVectors(L, H, q);
        f.pitch = ang * (1 - q) + 0.22 * Math.sin(q * Math.PI);
        f.wig = 0.5;
        if (T >= 1.5) return fin(1), 0;
      }
      f.ty = f.yaw;
      return 0;
    };
    p.h = setInterval(() => {
      if (P !== p) return clearInterval(p.h);
      if (!ok() || (p.e === 0 && (f.mange || AQ3.K.G.value - p.t0 > 24))) return fin(0);
      if (p.e) return p.av.style.cssText !== el.style.cssText && (p.av.style.cssText = el.style.cssText);
      const H = pt(75, yHaut, z);
      f.tgt.copy(H);
      f.boost = Math.max(f.boost, 0.3);
      if (f.pos.distanceTo(H) > 0.42) return;
      const av = el.cloneNode(!1);
      ["data-id", "data-a", "data-v", "role", "aria-label"].forEach((a) => av.removeAttribute(a));
      av.setAttribute("aria-hidden", "true");
      av.classList.remove("dtap");
      av.classList.add("d2lav");
      av.innerHTML = `<g>${AQD2.ici(el, AQD2.toile())}</g>`;
      el.after(av);
      p.av = av;
      p.g = av.firstElementChild;
      p.de = f.pos.clone();
      p.yaw = f.yaw;
      p.e = 1;
      p.t0 = AQ3.K.G.value;
      /* le toucher pendant la sieste : on le berce au lieu de le réveiller */
      f.tap = () => bercer(el);
      f.couche = coucher;
    }, 100);
    return 1;
  };
  /* rejoue le bercement du décor (classe dtap, comme act.aqdc), avec la berceuse */
  const bercer = (el) => {
    el.classList.remove("dtap");
    el.getBoundingClientRect();
    el.classList.add("dtap");
    clearTimeout(el._dt);
    el._dt = setTimeout(() => el.classList.remove("dtap"), 2100);
    AQD2.toucher("hamac", el);
  };
  AQD2.dormir = (el, id) => {
    if (P) return P.e === 2 && P.el === el && (P.duree += 3), 0; /* bercé : il dort un peu plus longtemps */
    if (!pret()) return 0;
    const r = el.getBoundingClientRect(), c = AQ3.monde(r.left + r.width / 2, r.top + r.height / 2, -1);
    if (!c) return 0;
    const L = id ? [AQ3.anim[id]].filter(Boolean) : Object.values(AQ3.anim).filter(libre).sort((a, b) => a.pos.distanceTo(c) - b.pos.distanceTo(c));
    for (const f of L) if (inviter(el, f)) return 1;
    return 0;
  };
  AQD2.sieste = () => P;
  const tour = () => {
    setTimeout(tour, 45000 + Math.random() * 45000);
    try {
      if (P || !pret()) return;
      const D = [...document.querySelectorAll('#tank .dc[data-id^="hamac"]')];
      if (!D.length) return;
      const L = Object.values(AQ3.anim).filter(libre).sort(() => Math.random() - 0.5), el = D[Math.floor(Math.random() * D.length)];
      for (const f of L) if (inviter(el, f)) return;
    } catch (x) {}
  };
  setTimeout(tour, 12000);
})();
