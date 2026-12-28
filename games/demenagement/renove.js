// Rénover : la nouveauté de Val-Atlante. Avant d'ouvrir les cartons, on frotte les algues qui couvrent les murs, on trouve ce qu'elles cachaient, et on recolle la
// statue cassée, du bas vers le haut. Rien ne presse et rien ne se rate ; ce qui est fait reste fait. x : ce que la maison lui prête (maison.js), comme à bricole.js.
// L'état se garde avec la maison, dans « $ » : [pièces encore sales, morceaux recollés, choses trouvées, rénovation finie].
const renove = (x) => {
  const { D, M, vue, main, HT, BANDE, cam, signe, vit, tous } = x, Q = D.reno, HS = 344, NX = 12, NY = 10, PX = CW / NX, PY = HS / NY, BR = 40, KC = 1.5, yB = S.H - BANDE / 2 + 5, GR = 1.55; // GR : la statue est plus grande le temps de la recoller
  const E = { sale: M.P.map((p) => (Q.sales.includes(p.i) ? 1 : 0)), mis: [], vus: [], fin: Q.sales.length || Q.statue ? 0 : 1 };
  let ouvert = false, P0 = null, moi = 0, bouge1 = 0;
  const zeniR = (t, ms = 4200) => zeni(t, HT + (ST && !reste().length ? 170 : 300), ms), reste = () => Q.sales.filter((i) => E.sale[i]), salle = () => E.sale[cam.p.i];
  M.P.forEach((p) => ($(`[data-mur="${p.i}"] .pap`, vue).innerHTML = `<img alt="" src="${IU("t-mur-" + D.fr[p.i])}">`));

  const CACHEES = NX * Math.max(0, Math.floor((122 - HT) / PY)); // sur un petit écran, le haut du mur est derrière la phrase : il ne compte pas
  /* ---------- les algues : une image, puis la même dans une toile qu'on efface au doigt ---------- */
  const A = M.P.map((p, k) => (Q.sales.includes(p.i) ? { p, f: Uint8Array.from({ length: NX * NY }, (_, q) => (q < CACHEES ? 1 : 0)), n: CACHEES, e: x.dans(`<img alt="" src="${IU("t-sale-" + (k % 2))}">`, "abs rien algues", `left:${p.c * CW}px;top:${p.r * CH}px;width:${CW + 0.6}px;height:${HS}px;z-index:46;border-radius:${p.coins[0]}px ${p.coins[1]}px 0 0`) } : null));
  const toileA = async (a) => {
    if (!a || a.g || a.va) return; a.va = 1; const im = new Image(); im.src = await CAL.avoir("t-sale-" + (M.P.indexOf(a.p) % 2)); await im.decode(); if (!a.e.isConnected || !E.sale[a.p.i]) return;
    const c = document.createElement("canvas"); c.width = CW * KC; c.height = HS * KC; const g = c.getContext("2d"); g.drawImage(im, 0, 0, c.width, c.height); g.scale(KC, KC); g.globalCompositeOperation = "destination-out"; g.lineCap = g.lineJoin = "round"; a.g = g; a.e.replaceChildren(c);
  };
  const ote = (a, doux) => { if (!a || !a.e) return; const e = a.e; a.e = null; const fin = () => { e.querySelectorAll("canvas").forEach((c) => (c.width = c.height = 0)); e.remove(); }; if (!doux || calme) return fin(); e.style.transition = "opacity .55s"; e.style.opacity = 0; setTimeout(fin, 600); };
  /* un coup d'éponge, dans la pièce : le bord reste doux ; f se souvient des endroits propres */
  const frotte = (a, x0, y0, x1, y1) => {
    if (!a.g) return; const g = a.g; for (const [w, o] of [[BR * 2.3, 0.3], [BR * 1.9, 0.6], [BR * 1.5, 1]]) { g.globalAlpha = o; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1 + 0.01); g.stroke(); }
    const L = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 14)); for (let s = 0; s <= L; s++) { const X = x0 + ((x1 - x0) * s) / L, Y = y0 + ((y1 - y0) * s) / L; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; if (!a.f[k] && Math.hypot((i + 0.5) * PX - X, (j + 0.5) * PY - Y) < BR + 2) (a.f[k] = 1), a.n++; } }
    for (const c of CA) if (c.p === a.p.i && !c.vu) { let n = 0, t = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (Math.abs((i + 0.5) * PX - c.x) < c.w * 0.5 + 12 && Math.abs((j + 0.5) * PY - (c.y - c.h / 2)) < c.h * 0.5 + 12) t++, (n += a.f[j * NX + i]); if (t && n / t > 0.74) trouve(c); }
    if (a.n > NX * NY * 0.8) propre(a);
  };

  /* ---------- la statue : son socle attend dans sa pièce, le reste est en morceaux ---------- */
  const ST = Q.statue ? (() => {
    const [id, n, p, sx] = Q.statue, cle = `st_${id}${n}`, d = MEUBLES[cle], q = CASSE(id, n), o = tous.find((t) => t.id === cle), im = (t, st = "") => `<img alt="" src="${IU(d.i)}" style="position:absolute;left:0;top:0;width:100%;height:100%;-webkit-clip-path:${tourDe(t)};clip-path:${tourDe(t)};${st}">`;
    const e = x.dans(`<img alt="" src="${IU(d.i)}" style="position:absolute;left:0;top:0;width:100%;height:100%;opacity:.2">${im(q.socle)}<div class="colles"></div>`, "abs rien statue", `left:${M.P[p].c * CW + sx - d.w / 2}px;top:${M.P[p].r * CH + SOL + 6 - d.ht}px;width:${d.w}px;height:${d.ht}px;z-index:22;transform-origin:50% 100%;transition:transform .6s cubic-bezier(.3,1.2,.5,1)`);
    return { id: cle, d, q, o, e, im, p: M.P[p], sx, SX: Math.max((d.w * GR) / 2 + 10, Math.min(CW - (d.w * GR) / 2 - 10, sx)), n: q.F.length };
  })() : null;
  const entiere = () => !ST || E.mis.length === ST.n, boite = (t) => { const X = t.map((a) => Math.max(0, Math.min(1, a[0]))), Y = t.map((a) => Math.max(0, Math.min(1, a[1]))), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), e = Math.max(...Y); return [a, b, c, e]; };
  const morceaux = ST ? ST.q.F.map((f, k) => { const [a, b, c, h] = boite(f.tour), w = ST.d.w, ht = ST.d.ht, e = main.appendChild(el(ST.im(f.tour, "filter:drop-shadow(0 2px 2px rgba(30,60,60,.35))"), "abs morceau", `left:0;top:0;width:${w}px;height:${ht}px;transform-origin:0 0;opacity:0;pointer-events:none;z-index:41`)); e.dataset.morceau = k; return { k, f, e, cx: ((a + b) / 2) * w, cy: ((c + h) / 2) * ht, w: (b - a) * w, h: (h - c) * ht, X: 192, Y: yB, z: 1 }; }) : [];
  const ordre = ST ? (() => { const r = hasard(ST.n * 131 + D.n), L = morceaux.map((m) => m.k); return L.map((k) => [r(), k]).sort((a, b) => a[0] - b[0]).map((a) => a[1]); })() : []; // rangés n'importe comment dans la bande
  const va = (m, X, Y, z, ms = 0) => { m.X = X; m.Y = Y; m.z = z; m.e.style.transition = ms && !calme ? `transform ${ms}ms cubic-bezier(.3,.8,.3,1),opacity .3s` : "opacity .3s"; m.e.style.transform = `translate(${X - m.cx * z}px,${Y - m.cy * z}px) scale(${z})`; };
  const colle = () => { if (ST) $(".colles", ST.e).innerHTML = neuf(E.mis.map((k) => ST.im(ST.q.F[k].tour)).join("") + JOINTS(ST.d.i, E.mis.flatMap((k) => ST.q.F[k].joints))); };
  const cible = (m) => [ST.SX + (m.cx - ST.d.w / 2) * GR, HT + SOL + 6 + (m.cy - ST.d.ht) * GR]; // à l'écran, sa pièce ouverte
  const tient1 = (m) => ST.q.F.every((f, k) => k === m.k || f.et !== m.f.et + 1 || E.mis.includes(k)); // l'étage d'en dessous est entier
  const atelier = () => ouvert && ST && !reste().length && !entiere();
  const range1 = (ms = 380) => { const L = ordre.map((k) => morceaux[k]).filter((m) => !E.mis.includes(m.k)), w = Math.min(104, 372 / Math.max(1, L.length)), la = atelier() && !cam.loin; morceaux.forEach((m) => { const vu = la && !E.mis.includes(m.k); m.e.style.opacity = vu ? 1 : 0; }); L.forEach((m, i) => { if (P0 && P0.m === m) return; va(m, 192 + (i - (L.length - 1) / 2) * w, yB, Math.min(GR, (w - 14) / m.w, 72 / m.h), ms); }); };

  /* ---------- ce que les algues cachent : les objets perdus, et parfois les morceaux de la statue ---------- */
  const CA = [...(Q.caches || []).map(([id, p, cx, y]) => ({ id, p, x: cx, y, w: MEUBLES[id].w * 1.1, h: MEUBLES[id].ht * 1.1, o: tous.find((t) => t.id === id) })), ...(Q.tas || []).map(([p, cx, y], k) => ({ m: k, id: "m" + k, p, x: cx, y, w: morceaux[k].w, h: morceaux[k].h }))];
  for (const c of CA) { const p = M.P[c.p], d = c.o && c.o.d; c.e = x.dans(`<i class="eclat"></i>${d ? `<div class="corps">${img(d.i)}</div>` : `<div class="corps" style="position:absolute;width:${ST.d.w}px;height:${ST.d.ht}px;left:${c.w / 2 - morceaux[c.m].cx}px;top:${c.h / 2 - morceaux[c.m].cy}px">${ST.im(ST.q.F[c.m].tour)}</div>`}`, "abs rien cache", `left:${p.c * CW + c.x - c.w / 2}px;top:${p.r * CH + c.y - c.h}px;width:${c.w}px;height:${c.h}px;z-index:44`); }
  const trouve = (c, muet) => {
    if (c.vu) return; c.vu = 1; E.vus.push(c.id); if (muet) return c.e && (c.e.style.opacity = 0);
    c.e.classList.add("trouve"); c.e.style.zIndex = 47; calme || c.e.lastChild.animate([{ scale: "1" }, { scale: "1.45", offset: 0.35 }, { scale: "1.2" }], { duration: 620, easing: "ease-out", fill: "forwards" }); const p = M.P[c.p]; signe("etoile", p.c * CW + c.x, p.r * CH + c.y - c.h, 5); toc(70); apprend("cache");
    if (!c.o) { const n = CA.filter((q) => !q.o && !q.vu).length; zeniR(n ? `Un <b>morceau de la statue</b> ! Encore ${n}.` : "Et le <b>dernier morceau</b> !", 3200); } else { const n = CA.filter((q) => q.o && !q.vu).length; zeniR(TR("Tu as trouvé <b>{x}</b> !", { x: TR(c.o.d.n) }) + (n ? TR(` Encore ${n}.`) : ""), 3600); JEUX.notes([784, 987.8, 1174.7]); }
  };
  const ramasse = (c) => { if (!c.e || c.pris) return; c.pris = 1; const e = c.e; e.style.transition = "transform .7s cubic-bezier(.5,.1,.6,1),opacity .7s"; e.style.transform = `translate(${192 - c.x}px,${CH - c.y + 40}px) scale(.5)`; e.style.opacity = 0; };

  /* ---------- l'éponge, dans la bande, puis sous le doigt ---------- */
  const ep = main.appendChild(el(img("t-eponge"), "pose eponge", "width:104px;height:78px;opacity:0;pointer-events:none;transition:opacity .3s;z-index:56;filter:drop-shadow(0 6px 5px rgba(20,50,50,.35))")), EP = { el: ep, w: 104, h: 78 }; pose(EP, 192, yB + 38);
  let demo = 0; const montreE = () => { /* la première fois, l'éponge montre le geste d'elle-même */ if (calme || demo || !vit() || !ouvert || !salle() || P0 || cam.loin) return; demo = 1; const a = ep.animate([[0, 0], [-90, -250], [80, -285], [-80, -330], [90, -370], [0, -330], [0, 0]].map(([a, b]) => ({ translate: `${a}px ${b}px` })), { duration: 3000, easing: "ease-in-out" }); a.onfinish = a.oncancel = () => { demo = 0; }; ep.demo = a; };
  const essuie = (x1, y1, neuf1) => { // l'éponge suit le doigt ; elle n'efface que dans une pièce sale
    const a = A[cam.p.i], Y = y1 - (P0.souris ? 0 : 16); pose(EP, x1, Y + 39); if (!a || !a.e || !E.sale[a.p.i]) return; const ry = Y - HT, px = P0.px ?? x1, py = P0.py ?? ry; P0.px = x1; P0.py = ry; if (ry > HS + 40 && py > HS + 40) return; bouge1 = performance.now(); frotte(a, neuf1 ? x1 : px, neuf1 ? ry : py, x1, ry);
    P0.l = (P0.l || 0) + Math.hypot(x1 - px, ry - py); if (P0.l > 46 && ry < HS) (P0.l = 0), signe("bulle", a.p.c * CW + x1 + (Math.random() - 0.5) * 50, a.p.r * CH + ry + 14, 1);
  };
  const commence = () => { scene.classList.add("frotte"); x.ecarte(P0.x, P0.y); }; // les flèches s'effacent et l'habitant s'écarte pendant qu'on frotte
  const rentreE = () => glisse(EP, 192, yB + 38, 1, 360);

  const propre = async (a) => {
    const i = a.p.i, n = ++moi; if (!E.sale[i]) return; E.sale[i] = 0; ote(a, 1); const cach = CA.filter((c) => c.p === i), tard = cach.filter((c) => !c.vu); tard.forEach((c) => trouve(c)); if (P0) P0.mort = 1; rentreE();
    toc(150); signe("etoile", a.p.c * CW + 192, a.p.r * CH + 170, 6); apprend("frotter"); x.change(); hud(); if (!cach.length) zeniR("Comme neuve !", 1500);
    await attends(cach.length ? 1900 : 1150); if (!vit() || n !== moi) return; cach.forEach(ramasse); if (cach.length) await attends(520); if (vit() && n === moi) suite();
  };
  const plusPres = (L) => L.reduce((a, b) => { const d = (i) => Math.abs(M.P[i].c - cam.p.c) + Math.abs(M.P[i].r - cam.p.r); return d(b) < d(a) ? b : a; });
  const suite = () => {
    P0 = null; const L = reste();
    if (L.length) { x.entre(M.P[plusPres(L)]); return setTimeout(() => vit() && ouvert && salle() && !P0 && zeniR(L.length > 1 ? `Encore <b>${L.length} pièces</b>.` : "Et la <b>dernière pièce</b> !", 2600), 700); }
    if (!entiere()) { x.entre(ST.p); return void setTimeout(() => vit() && atelier() && zeniR(connait("statue") ? "Recolle la <b>statue</b>." : "Recolle la <b>statue</b>, en partant du bas.", 5200), 700); }
    finit();
  };
  const finit = () => { ouvert = false; E.fin = 1; CA.forEach((c) => { c.vu = 1; if (c.o) c.o.trouve = c.o.vu = true; if (c.e) c.e.style.opacity = 0; }); if (ST && !ST.o.mis) pose1(); x.change(); hud(); x.suite(); };
  /* recollée, la statue devient un objet comme les autres : on pourra la changer de place */
  const pose1 = () => { const p = ST.p, l = x.lieu(ST.o, p.c * CW + ST.sx, p.r * CH + SOL + 6, p) || { p, x: p.c * CW + ST.sx, y: p.r * CH + SOL + 6, sur: null }; ST.o.trouve = ST.o.vu = true; x.installe(ST.o, l); ST.e.style.opacity = 0; };
  const colleM = async (m) => {
    E.mis.push(m.k); const [X, Y] = cible(m); va(m, X, Y, GR, 170); toc(130); await attends(calme ? 10 : 180); if (!vit()) return; colle(); m.e.style.opacity = 0; range1(); const p = ST.p; signe("etoile", p.c * CW + X, p.r * CH + Y - HT, 3); apprend("statue");
    if (!entiere()) return x.garde(); const n = ++moi; await attends(500); if (!vit() || n !== moi) return; ST.e.style.transform = "none"; signe("coeur", p.c * CW + ST.SX, p.r * CH + SOL - ST.d.ht * 1.4, 5); JEUX.notes([523.3, 659.3, 784]); zeniR("La voilà <b>comme avant</b> !", 2200); await attends(1500); if (vit() && n === moi) finit();
  };

  const hud = () => {
    const f = !cam.loin && !x.fini(); ep.style.opacity = f && ouvert && reste().length ? 1 : 0; main.classList.toggle("range2", ouvert); x.cartons(!ouvert); range1();
    if (ST && !E.fin) ST.e.style.transform = atelier() && cam.p === ST.p && !cam.loin ? `translateX(${ST.SX - ST.sx}px) scale(${GR})` : "none"; if (ST && E.fin) ST.e.style.opacity = 0;
  };
  /* on hésite : quelques étincelles là où il reste des algues, ou le morceau qui va ensuite */
  const guet = veille(() => {
    if (!ouvert || P0 || cam.loin || x.occupe()) return false; const a = A[cam.p.i];
    if (salle() && a) { if (a.n <= CACHEES && !connait("frotter")) return montreE(); const L = [...a.f.keys()].filter((k) => !a.f[k]); for (let q = 0; q < 3 && L.length; q++) { const k = L.splice(Math.floor(Math.random() * L.length), 1)[0]; signe("etoile", a.p.c * CW + ((k % NX) + 0.5) * PX, a.p.r * CH + (Math.floor(k / NX) + 0.8) * PY, 1); } return; }
    if (reste().length) return void suite(); if (atelier()) { const m = morceaux.find((q) => !E.mis.includes(q.k) && tient1(q)); if (cam.p !== ST.p) return void suite(); if (m && !calme) m.e.animate([{ filter: "brightness(1)" }, { filter: "brightness(1.35) drop-shadow(0 0 8px #ffe38f)" }, { filter: "brightness(1)" }], { duration: 900, iterations: 3 }); }
  }, 7000);

  /* le doigt, avant la maison : rend vrai quand le geste est pour nous. Une pièce propre, ou le bas d'une pièce : on glisse de pièce en pièce, comme partout */
  const bas = (e, x0, y0, t) => {
    if (!ouvert || cam.loin) return false; if (P0) return true; guet.va(); const fl = reste().length && salle() && t.closest("[data-f]"); /* une flèche posée sur les algues : un toucher la suit, un geste frotte */ if (!fl && t.closest("[data-f],[data-plan],[data-photo],[data-e],[data-pil]") && y0 < S.H - BANDE) return false;
    const la = y0 > S.H - BANDE, prend = (p) => { P0 = { id: e.pointerId, x: x0, y: y0, souris: e.pointerType === "mouse", ...p }; scene.setPointerCapture(e.pointerId); return true; };
    if (reste().length) { ep.demo && ep.demo.cancel(); if (la) return prend({ s: 1, bande: 1 }); if (!salle() || y0 - HT > HS + 14 || (estSouris(e) && (x0 < 0 || x0 > CW))) return false; zeni(""); if (fl) return prend({ s: 1, fl: fl.f }); prend({ s: 1, va: 1 }); commence(); EP.an && EP.an.cancel(); essuie(x0, y0, 1); return true; }
    if (atelier()) { if (cam.p !== ST.p) return la ? (x.entre(ST.p), true) : false; const m = morceaux.filter((q) => !E.mis.includes(q.k)).map((q) => [Math.hypot(q.X - x0, (q.Y - y0) * 0.8), q]).sort((a, b) => a[0] - b[0])[0]; if (m && (la || m[0] < 40)) { zeni(""); prend({ m: m[1] }); m[1].e.style.zIndex = 57; va(m[1], x0, y0 - (P0.souris ? 0 : 52), GR, 130); P0.t = performance.now(); return true; } }
    return la;
  };
  const bouge = (e, x1, y1) => {
    if (!P0) return false; if (e.pointerId !== P0.id || P0.mort) return true; guet.va();
    if (P0.s) { if (P0.bande && y1 > S.H - BANDE - 6 && !P0.va) return pose(EP, x1, y1 + 24), true; if (P0.fl && !P0.va && Math.hypot(x1 - P0.x, y1 - P0.y) < 12) return true; if (!P0.va) { P0.va = 1; commence(); zeni(""); if (P0.bande && !salle()) return x.entre(M.P[plusPres(reste())]), (P0.mort = 1), rentreE(), true; } const deb = P0.px === undefined; essuie(x1, y1, deb); return true; }
    if (P0.m) { const m = P0.m, d = 130 - (performance.now() - P0.t); va(m, x1, y1 - (P0.souris ? 0 : 52), GR, d > 16 ? d : 0); const [X, Y] = cible(m), pres = Math.hypot(m.X - X, m.Y - Y) < 46 && tient1(m); m.e.style.filter = pres ? "brightness(1.12) drop-shadow(0 0 7px #ffe38f)" : ""; return true; }
    return true;
  };
  const leve = (e) => {
    if (!P0) return false; if (e.pointerId !== P0.id) return true; const p = P0; P0 = null; guet.va(); scene.classList.remove("frotte"); if (p.mort) return true;
    if (p.s && p.fl && !p.va) { const q = M.P.find((q) => q.c === cam.p.c + p.fl[0] && q.r === cam.p.r + p.fl[1]); return q && e.type === "pointerup" && x.entre(q), true; } if (p.s) { if (p.bande && !p.va && e.type === "pointerup") salle() ? montreE() : x.entre(M.P[plusPres(reste())]); rentreE(); return true; }
    const m = p.m, [X, Y] = cible(m), d = Math.hypot(m.X - X, m.Y - Y); m.e.style.zIndex = 41; m.e.style.filter = "";
    if (e.type === "pointerup" && d < 62 && tient1(m)) { colleM(m); return true; }
    if (e.type === "pointerup" && m.Y < S.H - BANDE - 20) { guet.rate(2); zeniR(d < 90 && !tient1(m) ? "D’abord les morceaux <b>du dessous</b>." : "Pas tout à fait là.", 1900); }
    range1(); return true;
  };
  const tout = () => { A.forEach((a) => a && (E.sale[a.p.i] ? toileA(a).catch(() => { a.va = 0; }) : ote(a))); CA.forEach((c) => { if (E.vus.includes(c.id) || !E.sale[c.p]) (c.vu = 1), (c.e.style.opacity = 0), E.vus.includes(c.id) || E.vus.push(c.id); if (E.fin && c.o) c.o.trouve = true; }); if (ST && E.fin && ST.o) ST.o.trouve = true; colle(); ouvert = !E.fin; };
  return {
    seul: 1, bas, bouge, leve, touche: () => false, hud, tout, jour() {}, nus: () => reste().map((i) => M.P[i]), ferme() {}, ouvre() {}, ouvert: () => ouvert, tient: () => !!P0, piece() { if (P0 && P0.s) (P0.mort = 1), rentreE(); hud(); },
    m: { fresque: (p) => D.fr[p.i] }, plie: () => [[...E.sale], [...E.mis], [...E.vus], E.fin],
    remet(a) { if (!a) return; if (E.fin) return; /* « Annuler » ne resalit rien */ E.sale = M.P.map((p) => (a[0][p.i] ? 1 : 0)); E.mis = a[1].filter((k) => k < morceaux.length); E.vus = [...a[2]]; E.fin = a[3] | 0; tout(); hud(); },
    /* la pièce où l'on arrive : la première à frotter, sinon celle de la statue */
    depart: () => (E.fin ? null : reste().length ? M.P[reste()[0]] : ST ? ST.p : null),
    debut() { if (E.fin) return false; const p = this.depart(); if (!p || (!reste().length && entiere())) { finit(); return true; } if (cam.p !== p) x.entre(p); hud(); connait("frotter") || setTimeout(montreE, 1100); setTimeout(() => vit() && ouvert && !P0 && !E.fin && zeniR(D.refait ? D.dit : !reste().length ? "Recolle la <b>statue</b>, en partant du bas." : connait("frotter") ? CA.length && !connait("cache") ? "Les algues <b>cachent</b> quelque chose…" : "" : "Frotte les <b>algues</b> avec l’éponge.", 7000), 2900); return true; },
    manque(k) { const v = ENVIES[k]; return v.mur && !v.ok(x.m()) ? `<i class="ech"><img alt="" src="${IU("t-mur-" + v.mur)}"></i>` : null; },
    essai: { E, A, CA, ST, morceaux, cible, NX, NY, HS, GR, propre, suite },
  };
};
