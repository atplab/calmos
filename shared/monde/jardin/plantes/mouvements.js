/* Jardin, vie des plantes (v2095) : images au repos, geste et son propres à chaque plante.
   - Au repos, chaque plante est une image (le dessin SVG en data:, gardé en mémoire) : un seul élément par plante, peint une fois, puis
     balancé par la carte graphique ; 15 plantes restent légères même si les dessins sont détaillés.
   - Touchée, elle redevient un vrai dessin le temps de son geste (mouvements.css, classe g-<plante>), puis reprend son image.
   - JPV.z / JPV.H : échelle et hauteur d'une plante adulte, pour que toutes tiennent dans leur place. */
window.JPV = (() => {
  if (!window.JPL) return null;
  const { E } = JPL, { F } = JPL.U;
  /* boîte du dessin par étape (1 à 4), halos de nuit compris : [gauche, haut, droite, bas] */
  const BO = { anubias: [[-25,-40,20,10],[-52,-68,50,10],[-76,-96,76,10],[-78,-109,79,10]], cabomba: [[-17,-58,21,10],[-32,-96,32,10],[-42,-133,42,11],[-47,-157,49,10]], plumerose: [[-17,-50,17,10],[-31,-83,29,11],[-43,-117,45,10],[-52,-137,62,10]], fougere: [[-29,-43,20,10],[-50,-75,47,17],[-70,-106,73,23],[-72,-110,76,24]], posidonie: [[-19,-50,18,10],[-24,-86,34,10],[-51,-121,66,10],[-53,-126,69,10]], lilas: [[-22,-57,21,10],[-38,-97,38,10],[-52,-137,51,10],[-54,-141,53,10]], anemone: [[-28,-36,29,10],[-46,-59,46,11],[-64,-83,65,11],[-67,-86,67,11]], anemonelune: [[-24,-39,22,10],[-41,-67,39,10],[-57,-94,57,10],[-60,-120,59,10]], gorgone: [[-29,-51,29,10],[-57,-86,56,11],[-81,-123,81,10],[-90,-133,90,10]], arcenciel: [[-34,-55,33,10],[-49,-99,47,10],[-76,-140,74,10],[-88,-160,86,10]], table: [[-34,-32,28,10],[-55,-51,54,10],[-76,-94,74,11],[-80,-109,78,11]], tube: [[-22,-58,20,11],[-39,-91,38,11],[-54,-124,53,10],[-57,-127,55,11]], champi: [[-25,-30,22,10],[-53,-70,48,10],[-74,-98,67,11],[-77,-102,70,11]], champilune: [[-21,-55,21,10],[-48,-94,48,10],[-76,-133,70,11],[-79,-138,72,11]], kelp: [[-40,-78,43,10],[-70,-126,52,10],[-89,-175,88,10],[-91,-190,91,10]], kelpgeant: [[-28,-89,25,10],[-41,-144,45,11],[-53,-196,58,11],[-58,-205,60,10]], laminaire: [[-23,-55,23,10],[-68,-94,70,11],[-97,-138,98,10],[-101,-142,102,10]], rubis: [[-32,-41,19,11],[-52,-68,54,20],[-73,-93,72,28],[-88,-108,90,29]], laitue: [[-30,-52,19,11],[-58,-85,55,18],[-81,-130,79,26],[-84,-132,83,25]], raisin: [[-19,-53,19,10],[-31,-85,39,10],[-53,-118,54,10],[-55,-125,56,10]], lotus: [[-24,-19,26,10],[-50,-51,50,10],[-70,-107,70,10],[-72,-135,73,10]], bonsai: [[-21,-44,21,10],[-40,-75,44,10],[-59,-105,61,11],[-65,-122,68,11]], lanterne: [[-18,-58,25,10],[-52,-93,32,10],[-77,-135,77,10],[-80,-141,80,10]], paon: [[-39,-65,39,10],[-78,-105,77,15],[-110,-150,107,24],[-118,-161,115,25]] };
  const z = (e) => E[e].z, H = (e) => E[e].HT * E[e].z;
  const boite = (e, et) => (et ? BO[e][et - 1] : [-18, -28, 18, 8]);

  /* ---------- image ---------- */
  const LUIT = { champi: 1, champilune: 1, anemonelune: 1, lotus: 1, bonsai: 1, lanterne: 1, paon: 1 };
  const JOUR = ".j-hal,.j-lum{opacity:0}.dort .j-pd{transform:rotate(var(--r)) translateY(1.5px)}.dort .j-ten{transform:scale(.86)}";
  const M = new Map();
  const uri = (s) => "data:image/svg+xml," + s.replace(/"/g, "'").replace(/%/g, "%25").replace(/#/g, "%23");
  const envelopper = (B, css, g, cls = "") => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${B[0]} ${B[1]} ${B[2] - B[0]} ${B[3] - B[1]}" width="${B[2] - B[0]}" height="${B[3] - B[1]}"><style>${css}</style><g class="${cls}">${g}</g></svg>`);
  /* o : pal, seed, nu, nuit, lumi (couleur rare lumineuse) → { u, l, B, tips } ; l = la lueur seule, qui respire la nuit (le jour aussi pour les plantes de la clé) */
  function image(e, et, o = {}) {
    const k = [e, et, o.pal ? o.pal[0] + o.pal[1] : "", o.seed, o.nu ? 1 : 0, o.nuit ? 1 : 0, o.lumi ? 1 : 0].join("|");
    let i = M.get(k);
    if (i) return M.delete(k), M.set(k, i), i;
    const tips = [], B = boite(e, et), g = JPL.dessin(e, et, { pal: o.pal, seed: o.seed, nu: o.nu, tips }), lu = et > 1 && (o.nuit ? LUIT[e] : E[e].cle);
    const css = o.nuit ? `.j-hal{opacity:.85}.j-lum{opacity:${lu ? 0.6 : 0.95}}` + (o.lumi ? "svg{filter:brightness(1.06) drop-shadow(0 0 5px #6ff6ea)}" : LUIT[e] ? "" : "svg{filter:brightness(.87) saturate(.95)}") : JOUR;
    i = { u: envelopper(B, css, g, o.nuit ? "" : "dort"), l: lu ? envelopper(B, "svg *{visibility:hidden}.j-lum,.j-lum *{visibility:visible}", g) : "", B, tips, k };
    M.set(k, i);
    M.size > 90 && M.delete(M.keys().next().value);
    return i;
  }
  /* pose les images dans les repères <i class="cjpl" data-im> ; une copie d'une image déjà lue s'affiche sans attendre */
  function monter(c) {
    c.querySelectorAll("i[data-im]").forEach((r) => {
      const o = M.get(r.dataset.im), q = r.dataset.lu ? "il" : "iu";
      if (!o) return;
      if (!o[q]) (o[q] = new Image()), (o[q].alt = ""), (o[q].decoding = "sync"), (o[q].src = r.dataset.lu ? o.l : o.u);
      const v = o[q].cloneNode();
      v.className = r.className;
      v.style.cssText = r.style.cssText;
      v.draggable = !1;
      r.replaceWith(v);
    });
  }
  /* vignette (boutique, inventaire, fiche, cartes) : la plante cadrée, pied à y = 0 */
  function mini(e, et, pal, vb = "-60 -150 120 160") {
    const o = image(e, et, { pal, seed: 77 }), A = boite(e, 4), s = Math.min(0.98, 106 / (A[2] - A[0]), 122 / -A[1]) * (et ? 1 : 1.6), B = o.B, m = (A[0] + A[2]) / 2;
    return `<svg viewBox="${vb}" aria-hidden="true"><image href="${o.u}" x="${F((B[0] - (et ? m : 0)) * s)}" y="${F(B[1] * s)}" width="${F((B[2] - B[0]) * s)}" height="${F((B[3] - B[1]) * s)}"/></svg>`;
  }

  /* ---------- son : dans le contexte audio de l'app, avec son volume et son réglage ---------- */
  let S = null, der = 0;
  const son = (f) => {
    try {
      if (!prefs().sfx) return;
      audio();
      if (!AC || !mg) return;
      if (!S || S.ac !== AC) S = { ac: AC, s: PLSONS(AC, mg) };
      f(S.s, AC.currentTime + 0.03);
    } catch (e) {}
  };

  /* ---------- geste ---------- */
  /* durée du geste, en ms */
  const DU = { rubis: 3500, laitue: 2900, raisin: 1900, champi: 2900, anubias: 3700, cabomba: 1700, plumerose: 3500, fougere: 3400, posidonie: 4300, lilas: 2000, tube: 3200, anemone: 3700, anemonelune: 5200, gorgone: 3000, arcenciel: 2500, table: 5200, champilune: 3800, kelp: 3300, kelpgeant: 3900, laminaire: 2300, lotus: 4700, bonsai: 3700, lanterne: 4300, paon: 4300 };
  const $$ = (s, e) => [...e.querySelectorAll(s)];
  /* raisin : la perle touchée bondit, ses voisines un peu ; puis chaque grappe répond, de gauche à droite */
  function perles(v, u) {
    const saut = (k, f, x, d) => k.animate([{ transform: "none" }, { transform: `translate(${F(x * f)}px,${F(-6 * f)}px)`, offset: 0.25 }, { transform: `translate(0,${F(1.8 * f)}px)`, offset: 0.52 }, { transform: `translate(0,${F(-1.1 * f)}px)`, offset: 0.76 }, { transform: "none" }], { duration: 620, delay: d, easing: "ease-out" });
    $$(".j-pg", v).forEach((g, i, G) => {
      const c = $$("circle", g);
      c.forEach((k, j) => { const q = j / (c.length || 1), d = Math.abs(q - u); saut(k, Math.max(0.25, 1 - d * 1.4), (j % 2 ? 1 : -1) * 0.8, i * 150 + d * 260); });
      son((o, t) => o.perle(t + i * 0.15, (u + i / G.length) % 1, i ? 0.7 : 1));
    });
    $$(".j-pfl", v).length && son((o, t) => o.grelot(t + 0.95));
  }
  /* une seule plante parle à la fois, et jamais deux fois en rafale ; rend vrai si elle se tait */
  function parler(x) {
    const n = performance.now(), muet = n - der < 350;
    if (muet) return !0;
    der = n;
    if (!x.et) son((o, t) => o.perle(t, 0.2, 0.6));
    else if (x.e !== "raisin") son((o, t) => (x.e === "champi" ? (x.nuit ? o.lueur(t) : o.baille(t)) : x.e === "rubis" ? (o.rubis(t), o.rouvre(t + 1.75)) : o[x.e](t)));
    return !1;
  }
  /* dans une fiche : toucher le dessin (la vignette de mini) montre aussi le geste de la plante, avant même de l'acheter */
  function essai(sv, e, pal, calme) {
    const im = sv && sv.querySelector("image"), muet = im && parler({ e, et: 4 });
    if (!im || sv.querySelector(".gev")) return;
    if (calme) return e === "raisin" && !muet && son((o, t) => o.perle(t, 0.7, 1));
    const B = boite(e, 4), s = im.width.baseVal.value / (B[2] - B[0]), g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "gev g-" + e);
    g.setAttribute("transform", `translate(${F(im.x.baseVal.value - B[0] * s)} 0) scale(${s.toFixed(3)})`);
    g.innerHTML = JPL.dessin(e, 4, { pal, seed: 77 });
    sv.append(g);
    im.style.visibility = "hidden";
    void sv.getBoundingClientRect();
    g.classList.add("on");
    e === "raisin" && perles(g, 0.7);
    setTimeout(() => ((im.style.visibility = ""), g.remove()), DU[e]);
  }
  /* el : la plante dans le jardin (.cjp) ; x : { e, et, pal, seed, nu, nuit, lumi, s : échelle, u : hauteur touchée de 0 à 1 } */
  function geste(el, x, calme) {
    const et = x.et, muet = parler(x);
    if (calme || !et) return et && x.e === "raisin" && !muet && son((o, t) => o.perle(t, x.u, 1));
    const im = $$(".cjpl", el), a = el.querySelector(".gev");
    a && a.remove();
    clearTimeout(el._gt);
    const v = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    v.setAttribute("class", "gev g-" + x.e + (x.nuit ? " nuit" : "") + (x.lumi ? " lumi" : ""));
    v.setAttribute("style", x.style);
    v.innerHTML = `<g transform="scale(${x.s.toFixed(3)})">${JPL.dessin(x.e, et, x)}</g>`;
    el.insertBefore(v, el.querySelector(".cjov"));
    /* même balancement que l'image, au même instant : on ne voit pas l'échange */
    try {
      const b = im[0].getAnimations()[0], w = v.getAnimations()[0];
      b && w && (w.currentTime = b.currentTime);
    } catch (e) {}
    im.forEach((i) => (i.style.visibility = "hidden"));
    void v.getBoundingClientRect();
    v.classList.add("on");
    x.e === "raisin" && perles(v, x.u);
    el._gt = setTimeout(() => {
      im.forEach((i) => (i.style.visibility = ""));
      requestAnimationFrame(() => requestAnimationFrame(() => v.remove()));
    }, DU[x.e]);
  }
  return { z, H, boite, image, monter, mini, geste, essai, son, DU };
})();
