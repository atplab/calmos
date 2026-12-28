// Flotter : la nouveauté de Belle-Étoile. Au plafond, n'importe quel meuble tient la tête en bas : on le lâche tout en haut (lieu, maison.js). D'autres flottent tout seuls :
// leur corde pend, on la tire jusqu'au plancher et ils ne partent plus. Rien ne presse et rien ne se rate. x : ce que la maison lui prête (maison.js), comme à bricole.js.
// L'état se garde avec la maison, dans « $ » : [ce qui est attaché, et de combien sa corde penche ; les étoiles raccrochées].
const flotte = (x) => {
  const { D, M, cam, signe, vit, tous, HT, BANDE } = x, SOLA = SOL + 4, V = tous.filter((o) => D.vole.includes(o.id)), PL = D.pluie || [];
  const E = { lie: {}, et: PL.map(() => 0) };
  let P0 = null, dit1 = 0;
  M.P.forEach((p) => ($(`[data-mur="${p.i}"] .pap`, x.vue).innerHTML = `<img alt="" src="${IU("e-mur-" + D.fr[p.i])}">`));

  /* ---------- les cordes : derrière les meubles ; la poignée, devant, pour qu'on la trouve toujours ---------- */
  const brin = (d) => `<path d="${d}" stroke="#4a2c3c" stroke-width="7" opacity=".16" transform="translate(3 3)"/><path d="${d}" stroke="#9c6f45" stroke-width="5.600"/><path d="${d}" stroke="#f0d7a8" stroke-width="3.400" stroke-dasharray="5 2.600"/>`;
  const C = new Map(V.map((o) => {
    const e = x.dans(`<div class="abs ombrec"></div><svg width="1" height="1" style="position:absolute;left:0;top:0;overflow:visible" fill="none" stroke-linecap="round" stroke-linejoin="round"></svg><img alt="" class="abs anneau" src="${IU("e-anneau")}">`, "abs rien corde", "left:0;top:0;width:0;height:0;z-index:19;opacity:0");
    const g = x.dans(`<svg viewBox="-24 -24 48 48" width="48" height="48"><circle r="13" fill="none" stroke="#6b4327" stroke-width="8"/><circle r="13" fill="none" stroke="#e0ab55" stroke-width="5.600"/><path d="M-9 -9A13 13 0 0 1 4 -12.400" fill="none" stroke="#fff3cf" stroke-width="2" stroke-linecap="round"/></svg>`, "abs rien poignee", "width:48px;height:48px;z-index:46;opacity:0"); o.el.classList.add("vole1");
    return [o, { o, e, g, dx: 0, x: 0, y: 0 }];
  }));
  /* la corde de l'objet, jusqu'au point (X, Y) : deux brins qui se rejoignent sous un grand meuble. mou : elle pend, sans rien au bout */
  const trace = (c, X, Y, mou) => {
    const o = c.o, y0 = c.oy - 9, s = $("svg", c.e); c.x = X; c.y = Y;
    if (o.w < 120) return void (s.innerHTML = brin(`M${c.ox} ${y0}Q${(c.ox + X) / 2 + (mou ? 10 : 0)} ${(y0 + Y) / 2} ${X} ${Y}`));
    const l = o.w * 0.3, kx = c.ox + (X - c.ox) * 0.5, ky = y0 + Math.min(44, (Y - y0) * 0.55), q = mou ? 8 : 0; s.innerHTML = brin(`M${c.ox - l} ${y0}Q${(c.ox - l + kx) / 2 - q} ${(y0 + ky) / 2 + q} ${kx} ${ky}`) + brin(`M${c.ox + l} ${y0}Q${(c.ox + l + kx) / 2 + q} ${(y0 + ky) / 2 + q} ${kx} ${ky}`) + brin(`M${kx} ${ky}Q${(kx + X) / 2 + q} ${(ky + Y) / 2} ${X} ${Y}`) + `<circle cx="${kx}" cy="${ky}" r="4.600" fill="#c98f55" stroke="#8a5c36" stroke-width="1.600"/>`;
  };
  const bute = (c, dx) => { const X = c.p.c * CW; return Math.max(X + 34, Math.min(X + CW - 34, c.ox + dx)); }, sol = (c) => c.p.r * CH + SOLA;
  const poignee = (c, vu) => { c.g.style.opacity = vu ? 1 : 0; c.g.style.transform = `translate(${c.x - 24}px,${c.y - 12}px)`; };
  /* la corde comme elle doit être, là où l'objet est posé */
  const dessine = (c) => {
    const lie = c.o.id in E.lie, a = $(".anneau", c.e), b = $(".ombrec", c.e); c.e.style.opacity = 1; b.style.transform = `translate(${c.ox - 50}px,${sol(c) - 8}px) scaleX(${(c.o.w * 0.8) / 100})`; a.style.opacity = lie ? 1 : 0; c.o.el.classList.toggle("lie", lie);
    if (lie) { const X = bute(c, E.lie[c.o.id]); trace(c, X, sol(c) - 9, 0); a.style.transform = `translate(${X - 20}px,${sol(c) - 26}px)`; poignee(c, 0); } else { trace(c, c.ox + 5, Math.min(sol(c) - 34, c.oy + 80), 1); poignee(c, 1); }
  };
  /* un objet vient de bouger (maison.js, pend) : sa corde s'efface, puis revient avec lui */
  const pend = (o, ms = 330) => {
    const c = C.get(o); if (!c) return; clearTimeout(c.t); c.la = o.mis && !!o.p; c.e.style.opacity = 0; c.g.style.opacity = 0; if (!c.la) return; [c.ox, c.oy, c.p] = [o.x, o.y, o.p];
    ms && !calme ? (c.t = setTimeout(() => vit() && c.la && dessine(c), ms)) : dessine(c);
  };
  const libre = (c) => c.la && !(c.o.id in E.lie), libres = () => V.some((o) => !(o.id in E.lie)) || E.et.some((q) => !q);
  const attache = async (c, X) => {
    c.va = 1; x.avant(); const dx = Math.max(-70, Math.min(70, X - c.ox)), x0 = c.x, y0 = c.y, x1 = bute(c, dx), y1 = sol(c) - 9, t0 = performance.now(), ms = calme ? 1 : 150 + Math.hypot(x1 - x0, y1 - y0) * 1.4;
    await new Promise((fin) => { const pas = (t) => { if (!vit() || !c.la) return fin(); const k = Math.min(1, Math.max(0, (t - t0) / ms)); trace(c, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k * k, 0); poignee(c, k < 1); k < 1 ? requestAnimationFrame(pas) : fin(); }; requestAnimationFrame(pas); });
    c.va = 0; if (!vit()) return; E.lie[c.o.id] = Math.round(dx); if (!c.la) return x.change(); dessine(c); toc(150); signe("etoile", x1, y1 - 6, 3); apprend("corde"); calme || $(".corps", c.o.el).animate([{ translate: "0 0" }, { translate: "0 9px" }, { translate: "0 -5px" }, { translate: "0 0" }], { duration: 520, easing: "ease-out" });
    x.change(); rappel();
  };
  /* tout est posé, mais il reste une corde ou une étoile quelque part */
  const rappel = () => { clearTimeout(rappel.t); rappel.t = setTimeout(() => {
    if (!vit() || x.occupe() || P0 || !libres() || tous.some((o) => !o.mis)) return; const c = [...C.values()].find((c) => libre(c) && c.p === cam.p) || [...C.values()].find(libre), k = E.et.findIndex((q, i) => !q && M.P[PL[i][0]] === cam.p), r = c || k >= 0 ? k : E.et.indexOf(0);
    if (c) { if (c.p !== cam.p) x.entre(c.p); zeni("Il reste une <b>corde</b> à attacher.", HT + 330, 4200); } else if (r >= 0) { const p = M.P[PL[r][0]]; if (p !== cam.p) x.entre(p); zeni("Il reste une <b>étoile</b> à raccrocher.", HT + 210, 4200); }
  }, 1500); };

  /* ---------- la pluie d'étoiles : tombées au plancher, elles éclairent la pièce une fois raccrochées ---------- */
  const noirs = PL.length ? M.P.map((p) => x.dans("", "abs rien noir", `left:${p.c * CW}px;top:${p.r * CH}px;width:${CW + 0.6}px;height:${CH}px;z-index:9;border-radius:${p.coins.map((c) => c + "px").join(" ")}`)) : [];
  const AS = PL.map(([p, sx], k) => { const w = 58, e = x.dans(`<i class="abs fila"></i><div class="flot" style="animation-delay:-${k * 0.7}s"><img alt="" draggable="false" src="${IU("e-astre")}" style="width:${w}px;height:${w}px"></div>`, "pose rien astre", `width:${w}px;height:${w}px;z-index:43`), a = { n: k, el: e, w, h: w, p: M.P[p], sx, haut: 70 + ((k * 37) % 46) }; return a; });
  const range1 = (a, ms = 0) => { const X = a.p.c * CW + a.sx, Y = a.p.r * CH + (E.et[a.n] ? a.haut + 30 : SOL + 20); a.el.classList.toggle("haute", !!E.et[a.n]); a.el.style.setProperty("--fa", a.haut - 24 + "px"); ms && !calme ? glisse(a, X, Y, 1, ms, E.et[a.n] ? "cubic-bezier(.3,.7,.3,1)" : "cubic-bezier(.5,0,.8,.6)") : (a.an && a.an.cancel(), pose(a, X, Y)); };
  const jour = () => noirs.forEach((n, i) => { const L = AS.filter((a) => a.p === M.P[i]); n.style.opacity = L.length ? 0.6 * (L.filter((a) => !E.et[a.n]).length / L.length) : 0; });
  const accroche = async (a, X) => {
    x.avant(); if (X !== undefined) a.sx = Math.max(40, Math.min(CW - 40, X - a.p.c * CW)); E.et[a.n] = 1; range1(a, 420); apprend("astre"); await attends(calme ? 5 : 380); if (!vit()) return; toc(120); signe("etoile", a.x, a.y, 4); jour(); x.change();
    const n = E.et.filter((q) => !q).length; if (!n) JEUX.notes([659.3, 784, 987.8, 1318.5]), zeni("Et voilà le <b>ciel</b> !", HT + 210, 2600); else if (!E.et.some((q, i) => !q && M.P[PL[i][0]] === cam.p)) zeni(n > 1 ? `Encore <b>${n} étoiles</b>, dans les autres pièces.` : "Encore <b>une étoile</b>, dans une autre pièce.", HT + 210, 3000); rappel();
  };

  /* ---------- le doigt, avant la maison : la poignée d'une corde, ou une étoile tombée ---------- */
  const monde = (X, Y) => [(X - cam.x) / cam.k, (Y - cam.y) / cam.k];
  const bas = (e, x0, y0, t) => {
    if (cam.loin || y0 > S.H - BANDE || x.fini()) return !!P0; if (P0) return true; if (t.closest("[data-photo],[data-e],[data-pil],[data-annule],[data-plan]")) return false;
    const [mx, my] = monde(x0, y0), c = [...C.values()].filter((c) => libre(c) && !c.va && c.p === cam.p && c.g.style.opacity === "1").map((c) => [Math.hypot(c.x - mx, c.y + 12 - my), c]).sort((a, b) => a[0] - b[0])[0], a = AS.filter((a) => !E.et[a.n] && a.p === cam.p).map((a) => [Math.hypot(a.x - mx, a.y - 29 - my), a]).sort((a, b) => a[0] - b[0])[0];
    const q = c && c[0] < 34 ? { c: c[1] } : a && a[0] < 36 ? { a: a[1] } : null; if (!q) return false;
    P0 = { id: e.pointerId, x: x0, y: y0, ...q }; scene.setPointerCapture(e.pointerId); zeni(""); x.ecarte(x0, y0); if (q.a) q.a.el.style.zIndex = 62; return true;
  };
  const bouge = (e, x1, y1) => {
    if (!P0) return false; if (e.pointerId !== P0.id) return true; if (!P0.va && Math.hypot(x1 - P0.x, y1 - P0.y) < 7) return true; P0.va = 1; const [mx, my] = monde(x1, y1);
    if (P0.c) { const c = P0.c, X = Math.max(c.p.c * CW + 24, Math.min(c.p.c * CW + CW - 24, mx)), Y = Math.max(c.oy + 14, Math.min(sol(c) - 9, my)); trace(c, X, Y, 0); poignee(c, 1); if (Y > sol(c) - 26) { const p = P0; P0 = null; attache(p.c, X); } return true; }
    const a = P0.a; a.an && a.an.cancel(); pose(a, Math.max(a.p.c * CW + 30, Math.min(a.p.c * CW + CW - 30, mx)), Math.max(a.p.r * CH + 70, Math.min(a.p.r * CH + SOL + 20, my + 6))); return true;
  };
  const leve = (e) => {
    if (!P0) return false; if (e.pointerId !== P0.id) return true; const p = P0; P0 = null; const ok = e.type === "pointerup";
    if (p.c) { const c = p.c; ok && (!p.va || c.y > sol(c) - 74) ? attache(c, p.va ? c.x : c.ox) : dessine(c); return true; }
    const a = p.a; a.el.style.zIndex = 43; ok && (!p.va || a.y - a.p.r * CH < 270) ? accroche(a, p.va ? a.x : undefined) : range1(a, 420); return true;
  };
  const tout = () => { C.forEach((c) => pend(c.o, 0)); AS.forEach((a) => range1(a)); jour(); };
  /* dans les autres pièces, rien ne bouge pour rien */
  const hud = () => { const f = !x.fini(), la = (p) => cam.loin || p === cam.p; C.forEach((c) => { c.g.style.visibility = cam.loin || !f || !la(c.p) ? "hidden" : ""; c.o.el.classList.toggle("dort1", !!c.p && !la(c.p)); }); AS.forEach((a) => a.el.classList.toggle("dort1", !la(a.p))); };
  return {
    bas, bouge, leve, touche: () => false, hud, tout, jour() {}, nus: () => [], ferme() {}, ouvre() {}, ouvert: () => false, tient: () => !!P0, piece() { if (P0) { const p = P0; P0 = null; p.c ? dessine(p.c) : range1(p.a, 300); } hud(); }, pend, libres,
    m: { fresque: (p) => D.fr[p.i] }, plie: () => [{ ...E.lie }, [...E.et]],
    remet(a) { E.lie = { ...((a && a[0]) || {}) }; E.et = PL.map((_, i) => (a && a[1] && a[1][i] ? 1 : 0)); tout(); },
    /* un mot, une seule fois : quand le premier objet arrive */
    pose1(o) { if (C.has(o) && !(o.id in E.lie) && !connait("corde")) zeni("Tire sa <b>corde</b> jusqu’au plancher.", HT + 330, 6000); else rappel(); },
    conseil: () => (connait("plafond") ? "" : dit1++ ? "" : "Ici, un meuble tient aussi au <b>plafond</b> : monte-le tout en haut."),
    depart: () => null,
    debut() { if (D.refait || PL.length) { const t = PL.length ? "Raccroche les <b>étoiles</b> au plafond." : D.dit; setTimeout(() => vit() && !P0 && !x.occupe() && libres() && zeni(t, HT + 210, 7000), 2900); return true; } return false; },
    manque(k) { const v = ENVIES[k]; return v.mur && !v.ok(x.m()) ? `<i class="ech"><img alt="" src="${IU("e-mur-" + v.mur)}"></i>` : null; },
    essai: { E, C, AS, attache, accroche, libres },
  };
};
