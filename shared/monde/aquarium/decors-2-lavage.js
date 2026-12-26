/* Station de lavage (décor lavage, niveau 43) : un vrai poisson 3D du bassin passe entre les brosses.
   Demandé (déc. 2026) : la station est vide, elle est pour les poissons de l'aquarium.
   Le poisson vient à l'entrée (devant), traverse vers l'autre côté et ressort. Les brosses doivent passer DEVANT lui : les
   poissons 3D sont dans un canvas au-dessus des décors (.aq3f), donc une copie de l'avant de la station (AQD2.avant : piliers,
   brosses, toit) est posée au-dessus du canvas (.d2lav) le temps du passage. Un seul passage à la fois ; seulement les nageurs
   (AQ3.K.nageur), jamais en mode calme, en rangement ou sous une fenêtre ouverte.
   Tout seul : toutes les 35 à 70 s si un poisson est libre ; au toucher : le plus proche vient. */
(() => {
  if (!window.AQD2) return;
  const VB = [170, 116],
    /* repères dans le dessin : centre de l'ouverture (y), hauteur libre, bords des piliers */
    CY = 71,
    HO = 60,
    G0 = 28,
    D0 = 142;
  const pret = () => {
    const t = document.querySelector("#tank");
    return t && typeof AQ3 !== "undefined" && AQ3.monde && AQ3.K && AQ3.K.nageur && AQ3.anim && !document.hidden && !t.classList.contains("ed") && !t.classList.contains("a3sale") && !document.body.classList.contains("calm") && !t.closest(".gdn") && !document.querySelector("#aqsh.open") ? t : null;
  };
  const libre = (f) => f && f.g && f.g.parent && AQ3.K.nageur(f) && !f.vis && !f.mange && !(f.mode && f.mode !== "go") && !f.rest && !(f.pause > 0) && !(f.busy > 0) && !(f.roll > 0) && !(f.decoOn && f.decoOn());
  /* hauteur et longueur du poisson (unités du monde), mesurées une fois sur ses pièces pleines (ni lueurs ni étiquettes) */
  const taille = (f) => {
    if (f._lvT && f._lvS === f.sc) return f._lvT;
    const b = new THREE.Box3(), m = new THREE.Box3(), inv = new THREE.Matrix4();
    f.g.updateMatrixWorld(!0);
    inv.copy(f.g.matrixWorld).invert();
    f.g.traverse((o) => {
      if (!o.isMesh || !o.visible || !o.geometry) return;
      o.geometry.boundingBox || o.geometry.computeBoundingBox();
      m.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
      isFinite(m.min.x) && b.union(m);
    });
    const s = f.g.scale.x || 1;
    f._lvS = f.sc;
    return (f._lvT = b.isEmpty() ? { h: 0.8, l: 1.2 } : { h: (b.max.y - b.min.y) * s, l: (b.max.x - b.min.x) * s });
  };
  AQD2.viv = { pret, libre, taille }; /* partagés avec decors-2-hamac.js */
  let P = null;
  const fin = (ok) => {
    const p = P;
    if (!p) return;
    P = null;
    clearInterval(p.h);
    const f = p.f;
    f.lave = 0;
    f.mode === "sig" && (f.mode = null);
    p.el.classList.remove("lavon");
    if (p.av) (p.av.style.opacity = 0), setTimeout(() => p.av.remove(), 260);
    if (ok && f.g && f.g.parent) {
      f.joy = 1;
      f.wig = 0.8;
      f.boost = 0.6;
      AQ3.K.emote(f, Math.random() < 0.6 ? "star" : "heart");
      AQ3.K.burst(f.pos, 8);
      [1318.5, 1568, 2093].forEach((n, i) => AQD2.son.note(n, i * 0.09, 0.045));
    }
  };
  const passer = (el, f) => {
    const t = pret();
    if (P || !t || !el || !el.isConnected || !t.contains(el)) return 0;
    const r0 = el.getBoundingClientRect();
    if (r0.width < 60 || r0.right < 30 || r0.left > innerWidth - 30) return 0;
    const pt = (x, y, z) => {
      const r = el.getBoundingClientRect();
      return AQ3.monde(r.left + (x / VB[0]) * r.width, r.top + (y / VB[1]) * r.height, z);
    };
    /* profondeur : la plus proche où il tient sous le toit */
    const S = taille(f);
    let z = null;
    for (const q of [0.3, -0.4, -1.1, -1.8, -2.5, -3.2, -3.9]) {
      const h = pt(85, CY - HO / 2, q).distanceTo(pt(85, CY + HO / 2, q));
      if (S.h <= h * 0.94) { z = q; break; }
    }
    if (z === null) return 0;
    const ux = pt(1, CY, z).distanceTo(pt(0, CY, z)),
      marge = Math.min(60, (S.l * 0.55) / ux + 6),
      c = pt(85, CY, z),
      sens = f.pos.x <= c.x ? 1 : -1,
      X = sens > 0 ? [G0 - marge, D0 + marge] : [D0 + marge, G0 - marge];
    P = { f, el, t0: AQ3.K.G.value /* temps du bassin : juste même si l'appareil rame */, e: 0, h: 0, av: null };
    f.mode = "sig";
    f.rest = !1;
    f.deco = null;
    f.lave = 1; /* scene-3d.js : la nage libre a un plancher ; ici il descend jusqu'à l'ouverture */
    let nb = 0, u1 = 0;
    const pas = () => {
      if (!P) return;
      const T = AQ3.K.G.value - P.t0;
      if (!pret() || !el.isConnected || !f.g || !f.g.parent || f.vis || f.mode !== "sig" || (f.mange && P.e === 0) || T > 24) return fin(0);
      const A = pt(X[0], CY, z), B = pt(X[1], CY, z);
      if (P.e === 0) {
        f.tgt.copy(A);
        f.boost = Math.max(f.boost, 0.3);
        if (f.pos.distanceTo(A) < 0.36) {
          P.e = 1;
          /* copie de l'avant, au-dessus des poissons 3D */
          const av = el.cloneNode(!1);
          ["data-id", "data-a", "data-v", "role", "aria-label"].forEach((a) => av.removeAttribute(a));
          av.setAttribute("aria-hidden", "true");
          av.classList.remove("dtap");
          av.classList.add("d2lav", "lavon");
          av.innerHTML = AQD2.ici(el, AQD2.avant());
          el.after(av);
          P.av = av;
          el.classList.add("lavon");
        }
        return;
      }
      /* le décor a pu bouger (vue glissée) : la copie suit */
      P.av.style.cssText !== el.style.cssText && (P.av.style.cssText = el.style.cssText);
      f.mange = 0;
      const L = Math.abs(B.x - A.x) || 1, u = Math.max(0, Math.min(1, ((f.pos.x - A.x) * sens) / L));
      /* cible toujours un peu plus loin, à hauteur constante : il traverse droit */
      f.tgt.set(B.x + sens * 0.5, B.y, z);
      f.boost = u < 0.22 || u > 0.72 ? 0.3 : 0;
      if (u > 0.2 && u < 0.85) {
        nb++ % 3 === 0 && AQ3.K.burst(f.pos, 3);
        nb % 2 && AQD2.son.glisse(620 + (nb % 4) * 90, 860, 0.1, 0, 0.018, "sine");
        u1 < 0.45 && u >= 0.45 && (f.wig = 0.9);
        u1 < 0.7 && u >= 0.7 && (f.wig = 0.9);
      }
      u1 = u;
      u > 0.97 && fin(1);
    };
    P.h = setInterval(pas, 100);
    return 1;
  };
  const candidats = () => Object.values(AQ3.anim).filter(libre);
  /* toucher : le plus proche d'abord ; s'il ne tient pas sous le toit, le suivant */
  AQD2.laver = (el, id) => {
    if (P || !pret()) return 0;
    const r = el.getBoundingClientRect(), c = AQ3.monde(r.left + r.width / 2, r.top + r.height / 2, -1);
    if (!c) return 0;
    const L = id ? [AQ3.anim[id]].filter(Boolean) : candidats().sort((a, b) => a.pos.distanceTo(c) - b.pos.distanceTo(c));
    for (const f of L) if (passer(el, f)) return 1;
    return 0;
  };
  AQD2.lavage = () => P;
  const tour = () => {
    setTimeout(tour, 35000 + Math.random() * 35000);
    try {
      if (P || !pret()) return;
      const D = [...document.querySelectorAll('#tank .dc[data-id^="lavage"]')];
      if (!D.length) return;
      const L = candidats().sort(() => Math.random() - 0.5), el = D[Math.floor(Math.random() * D.length)];
      for (const f of L) if (passer(el, f)) return;
    } catch (x) {}
  };
  setTimeout(tour, 20000);
})();
